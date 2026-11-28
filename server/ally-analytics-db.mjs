// Ally's governed analytics database (fast path). Platform keeps owning the
// data: once per publication it writes the published tool tables into one
// read-only SQLite file inside this container, and every Ally query runs in a
// fresh locked-down child process that sees only the caller's authorized
// tables, columns, communities and dates as views. No data leaves Platform
// except the bounded query result, exactly like any other source read.
//
// Rows come from the complete published snapshot when it holds every row, and
// from the governed warehouse view otherwise (one bounded read per table per
// publication, off the request path). Medication tables are excluded.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ALAMO_FACILITIES } from '../shared/community-names.mjs';
import { buildDailyCensusRows, DAILY_CENSUS_DEFINITION } from '../shared/daily-census.mjs';
import { ANALYST_SOURCES } from './ally-analyst-catalog.mjs';
import { listAllyPlatformDataSources } from './ally-data-source.mjs';
import { queryDatabricks } from './databricks.mjs';
import { readPlatformSnapshot } from './platform-snapshot.mjs';
import { validateAnalyticsSql } from './ally-analytics-sql-runner.mjs';

// Resolved beside this module (also beside the bundled release file, which ships the runner).
const RUNNER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ally-analytics-sql-runner.mjs');
export const ANALYTICS_LIMITS = Object.freeze({ queryTimeoutMs: 8000, buildTimeoutMs: 180_000, heapMb: 384, maxStdoutBytes: 2 * 1024 * 1024, recheckMs: 5 * 60_000 });
// Medication data is out of scope for now; narrative text stays with the
// record readers (it is not needed to count, join or trend).
const EXCLUDED_TABLE = /^(?:mar_|medication_)/;
const EXCLUDED_COLUMN = /^(?:note_text|note|what_staff_saw|assistance_given|narrative.*|.*_narrative|medication_month|compliance_pct)$/i;
const FACILITY_FIELDS = ['facility_id', 'Facility', 'facility', 'FacilityID'];
const CANONICAL_NAMES = Object.freeze({ facility_id: 'Facility', facility_name: 'Facility_Name', resident_id: 'Res_Number', category: 'Incident_Category', id: 'Unique_ID', incident_date: 'Incident_Date_parsed' });
export const DERIVED_CENSUS = 'census_daily_by_community';
const EPISODES = 'resident_episode_history';
const DAY = /^20\d{2}-\d{2}-\d{2}$/;

// Warehouse drivers return DATE/TIMESTAMP as Date objects and big numbers as
// bigint. Store dates as ISO text (a calendar date when it is midnight UTC) so
// SQL comparisons with 'YYYY-MM-DD' literals work, exactly like published rows.
/** @param {unknown} value */
export function normalizeCell(value) {
  if (value instanceof Date) {
    if (!Number.isFinite(value.getTime())) return null;
    const iso = value.toISOString();
    return iso.endsWith('T00:00:00.000Z') ? iso.slice(0, 10) : iso;
  }
  if (typeof value === 'bigint') return Number(value);
  if (value && typeof value === 'object') return JSON.stringify(value);
  return value;
}
/** @param {Record<string, unknown>} row */
const normalizeRow = row => Object.fromEntries(Object.entries(row).map(([key, value]) => [key, normalizeCell(value)]));
/** @param {unknown} value */
const kindOf = value => value === null || value === undefined || value === '' ? null
  : typeof value === 'boolean' ? 'INTEGER'
  : typeof value === 'number' ? (Number.isSafeInteger(value) ? 'INTEGER' : 'REAL')
  : 'TEXT';
/** Column types inferred from every row; mixed numeric widens to REAL, anything else to TEXT. @param {string[]} fields @param {Record<string, unknown>[]} rows */
export function inferColumns(fields, rows) {
  return fields.map(name => {
    let type = null;
    for (const row of rows) {
      const kind = kindOf(row[name]);
      if (!kind || kind === type || type === 'TEXT') continue;
      type = !type ? kind : (type === 'INTEGER' && kind === 'REAL') || (type === 'REAL' && kind === 'INTEGER') ? 'REAL' : 'TEXT';
    }
    return { name, type: type ?? 'TEXT' };
  });
}
/** @param {string[]} fields */
const facilityColumn = fields => FACILITY_FIELDS.find(field => fields.includes(field)) ?? null;
/** @param {string} id @param {string[]} fields */
function dateRule(id, fields) {
  if (id === EPISODES && fields.includes('admit_date') && fields.includes('discharge_date')) return { kind: 'overlap', column: 'admit_date', end: 'discharge_date' };
  const column = ANALYST_SOURCES[id]?.dateField;
  if (!column || !fields.includes(column)) return null;
  return { kind: /month/i.test(column) ? 'month' : 'day', column };
}

/** Node flags for the locked-down child. @param {{write?:string|undefined}} [options] */
export function analyticsSandboxArgs({ write } = {}) {
  const flags = process.allowedNodeEnvironmentFlags;
  const permission = flags.has('--permission') ? '--permission' : flags.has('--experimental-permission') ? '--experimental-permission' : null;
  if (!permission) return null;
  return [permission, `--allow-fs-read=${RUNNER}`, ...(write ? [`--allow-fs-write=${write}`] : []), `--max-old-space-size=${ANALYTICS_LIMITS.heapMb}`,
    '--no-addons', '--disallow-code-generation-from-strings',
    ...(flags.has('--experimental-sqlite') ? ['--experimental-sqlite'] : []), ...(flags.has('--disable-warning') ? ['--disable-warning=ExperimentalWarning'] : [])];
}

/** Run one payload through the child; resolves its reply, never crashes the host.
 * @param {'build'|'query'} mode @param {any} payload @param {{timeoutMs:number, write?:string}} options @returns {Promise<any>} */
function runChild(mode, payload, { timeoutMs, write }) {
  const args = analyticsSandboxArgs({ write });
  if (!args) return Promise.reject(Error('Analytics SQL is unavailable: this Node runtime has no permission model.'));
  return new Promise((resolve, reject) => {
    let child;
    try { child = spawn(process.execPath, [...args, RUNNER, '--run', mode], { stdio: ['pipe', 'pipe', 'pipe'], env: {}, windowsHide: true }); }
    catch { reject(Error('Analytics SQL could not start.')); return; }
    const out = []; let bytes = 0, stderr = '', settled = false;
    const finish = (/** @type {Error|null} */ error, /** @type {any} */ value) => {
      if (settled) return; settled = true; clearTimeout(timer);
      if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
      error ? reject(error) : resolve(value);
    };
    const timer = setTimeout(() => finish(Object.assign(Error('The query exceeded its time limit. Aggregate or filter sooner.'), { statusCode: 422, code: 'query_timeout' }), null), timeoutMs);
    child.on('error', () => finish(Error('Analytics SQL could not start.'), null));
    child.stdin.on('error', () => {});
    child.stderr.on('data', chunk => { if (stderr.length < 2000) stderr += chunk; });
    child.stdout.on('data', chunk => { bytes += chunk.length; out.push(chunk); if (bytes > ANALYTICS_LIMITS.maxStdoutBytes) finish(Error('The query result is too large.'), null); });
    child.on('close', (code, signal) => {
      if (settled) return;
      try { finish(null, JSON.parse(Buffer.concat(out).toString('utf8'))); }
      catch { finish(Error(/heap|memory/i.test(stderr) ? 'The query exceeded its memory limit. Aggregate or filter sooner.' : `Analytics SQL stopped unexpectedly (${signal ?? code}).`), null); }
    });
    child.stdin.end(JSON.stringify(payload));
  });
}

/**
 * @param {{ load?: (tableNames: string[]) => Promise<any>, execute?: (sql:string) => Promise<any[]>, dir?: string, now?: () => number, run?: typeof runChild, queryTimeoutMs?: number }} [options]
 */
export function createAllyAnalytics({
  load = (/** @type {string[]} */ tableNames) => readPlatformSnapshot({ tableNames }),
  execute = sql => queryDatabricks(sql),
  dir = path.join(os.tmpdir(), 'ally-analytics'),
  now = Date.now,
  run = runChild,
  queryTimeoutMs = ANALYTICS_LIMITS.queryTimeoutMs
} = {}) {
  /** @type {{revision:string, path:string, tables:any[], asOfDate:string|null, generatedAt:string|null} | null} */
  let current = null;
  /** @type {Promise<any> | null} */
  let building = null;
  let checkedAt = 0;

  async function tableRows(source, tables, fields) {
    const published = tables?.[source.id];
    if (Array.isArray(published) && published.length === source.sourceRows) return published.map(normalizeRow);
    // The publication holds a capped sample; read the governed view once per publication.
    const list = fields.map(f => `\`${f.replaceAll('`', '')}\``).join(', ');
    const rows = await execute(`SELECT ${list} FROM alamohealth.gold.v_tool_${source.id}`);
    if (!Array.isArray(rows) || rows.some(row => !row || typeof row !== 'object')) throw Error(`The governed ${source.id} view returned an invalid result.`);
    return rows.map(normalizeRow);
  }

  async function build(snapshot, revision) {
    const summary = snapshot.reportsSummary;
    const tables = summary.toolContext?.tables ?? {};
    const sources = listAllyPlatformDataSources(summary).filter(s => !EXCLUDED_TABLE.test(s.id) && facilityColumn(s.fields));
    const built = [];
    for (const source of sources) {
      const declared = source.fields.filter(field => !EXCLUDED_COLUMN.test(field));
      let rows;
      try { rows = await tableRows(source, tables, declared); }
      catch (error) { console.warn(`Ally analytics skipped ${source.id}:`, error instanceof Error ? error.message : error); continue; }
      // The compact publication renames common keys (Facility -> facility_id,
      // Res_Number -> resident_id, ...). Restore the declared name so every table
      // shares one join key; other columns keep the names the rows carry.
      const keys = new Set(rows.flatMap(row => Object.keys(row)));
      const renames = Object.entries(CANONICAL_NAMES).filter(([from, to]) => keys.has(from) && !keys.has(to) && declared.includes(to));
      if (renames.length) rows = rows.map(row => { const next = { ...row }; for (const [from, to] of renames) { next[to] = next[from]; delete next[from]; } return next; });
      // Columns are the names the rows actually carry; the declared order comes first.
      const present = new Set(rows.flatMap(row => Object.keys(row)));
      const fields = [...declared.filter(field => present.has(field)), ...[...present].filter(field => !declared.includes(field) && !EXCLUDED_COLUMN.test(field))];
      const missing = declared.filter(field => !present.has(field));
      if (rows.length && missing.length) console.warn(`Ally analytics ${source.id}: rows lack declared columns ${missing.join(', ')}; using row columns ${fields.join(', ')}`);
      const facility = facilityColumn(fields);
      if (!facility || (rows.length && !rows.some(row => row[facility] !== null && row[facility] !== undefined && row[facility] !== ''))) {
        console.warn(`Ally analytics skipped ${source.id}: no populated community column.`); continue;
      }
      const columns = inferColumns(fields, rows);
      built.push({ id: source.id, grain: source.grain ?? null, columns, rows, sourceRows: rows.length, asOfDate: source.asOfDate, generatedAt: source.generatedAt,
        minPeriod: source.minPeriod, maxPeriod: source.maxPeriod, facilityColumn: facility, date: dateRule(source.id, fields) });
    }
    // Canonical daily census, derived with the same rule as Platform's measures.
    const episodes = built.find(t => t.id === EPISODES);
    if (episodes && !built.some(t => t.id === DERIVED_CENSUS)) {
      const through = [episodes.asOfDate, ...episodes.rows.map(r => String(r.admit_date ?? '').slice(0, 10))].filter(v => DAY.test(String(v))).sort().at(-1);
      const earliest = episodes.rows.map(r => String(r.admit_date ?? '').slice(0, 10)).filter(v => DAY.test(v)).sort()[0];
      if (through && earliest) {
        const from = earliest > `${Number(through.slice(0, 4)) - 4}${through.slice(4)}` ? earliest : `${Number(through.slice(0, 4)) - 4}${through.slice(4)}`;
        const rows = buildDailyCensusRows(episodes.rows, { from, through, facilityIds: ALAMO_FACILITIES.map(f => f.facilityId) })
          .map(r => ({ Facility: r.Facility, Facility_Name: ALAMO_FACILITIES.find(f => f.facilityId === r.Facility)?.shortName ?? r.Facility, census_date: r.census_date, census: r.census }));
        built.push({ id: DERIVED_CENSUS, grain: 'community day', columns: inferColumns(['Facility', 'Facility_Name', 'census_date', 'census'], rows), rows, sourceRows: rows.length,
          asOfDate: through, generatedAt: episodes.generatedAt, minPeriod: from, maxPeriod: through, facilityColumn: 'Facility', date: { kind: 'day', column: 'census_date' }, derived: DAILY_CENSUS_DEFINITION });
      }
    }
    const communities = ALAMO_FACILITIES.map(f => ({ Facility: f.facilityId, Facility_Name: f.shortName, community_name: f.communityName, city: f.city ?? null }));
    built.push({ id: 'communities', grain: 'community', columns: inferColumns(['Facility', 'Facility_Name', 'community_name', 'city'], communities), rows: communities, sourceRows: communities.length,
      asOfDate: null, generatedAt: null, minPeriod: null, maxPeriod: null, facilityColumn: 'Facility', date: null });
    await mkdir(dir, { recursive: true, mode: 0o700 });
    const file = path.join(dir, `analytics-${revision.slice(0, 24)}.sqlite`);
    await rm(file, { force: true });
    const reply = await run('build', { path: file, tables: built.map(t => ({ name: t.id, columns: t.columns, rows: t.rows.map(r => t.columns.map(c => r[c.name] ?? null)) })) },
      { timeoutMs: ANALYTICS_LIMITS.buildTimeoutMs, write: dir });
    if (!reply || reply.error) throw Error(`Analytics database build failed: ${reply?.message ?? 'no reply'}`);
    const asOfDate = episodes?.asOfDate ?? built.map(t => t.asOfDate).filter(Boolean).sort().at(-1) ?? null;
    return { revision, path: file, asOfDate, generatedAt: snapshot.generatedAt ?? summary.generatedAt ?? null,
      tables: built.map(({ rows: _rows, ...table }) => table) };
  }

  /** The current database; rebuilt in the background when the publication changes. */
  async function ensure() {
    if (current && now() - checkedAt < ANALYTICS_LIMITS.recheckMs) return current;
    if (building) return current ?? building;
    building = (async () => {
      try {
        const head = await load([]);
        if (!head?.reportsSummary) throw Error('No published Platform data is available.');
        const wanted = listAllyPlatformDataSources(head.reportsSummary).filter(s => !EXCLUDED_TABLE.test(s.id) && facilityColumn(s.fields)).map(s => s.id);
        const snapshot = head;
        const manifest = snapshot.reportsSummary.toolContext?.manifest ?? [];
        const revision = createHash('sha256').update(JSON.stringify([snapshot.generatedAt ?? snapshot.reportsSummary.generatedAt ?? null,
          manifest.map((/** @type {any} */ m) => [m.slice_name, m.row_count, m.generated_at])])).digest('hex');
        checkedAt = now();
        if (current?.revision === revision) return current;
        // Hydrate only the tables this database uses (never the medication shards).
        const next = await build(await load(wanted), revision);
        const previous = current;
        current = next;
        if (previous && previous.path !== next.path) {
          // Queries already running keep their open file handle; remove older files.
          for (const name of await readdir(dir).catch(() => [])) if (name.startsWith('analytics-') && path.join(dir, name) !== next.path) await rm(path.join(dir, name), { force: true }).catch(() => {});
        }
        return current;
      } finally { building = null; }
    })();
    return current ?? building;
  }

  /** @param {{communities:string[], slices:string[], detail:boolean}} grant @param {(fields:string[]) => string[]} aggregateFields */
  function viewsFor(database, grant, aggregateFields) {
    const slices = new Set(grant.slices);
    return database.tables.filter(t => t.id === 'communities' || slices.has(t.id) || (t.id === DERIVED_CENSUS && (slices.has(EPISODES) || slices.has(DERIVED_CENSUS))))
      .map(t => {
        const names = t.columns.map((/** @type {{name:string}} */ c) => c.name);
        const allowed = grant.detail || t.id === DERIVED_CENSUS || t.id === 'communities' ? names : aggregateFields(names);
        return { table: t, view: { name: t.id, columns: names.filter((/** @type {string} */ n) => allowed.includes(n)), facilityColumn: t.facilityColumn, date: t.date } };
      }).filter(v => v.view.columns.length);
  }

  return {
    ensure,
    /** Authorized table descriptions for the catalog. */
    async describe(grant, aggregateFields) {
      // Never hold a catalog request for a first build: start it and report warming.
      if (!current) { ensure().catch(error => console.warn('Ally analytics build failed:', error instanceof Error ? error.message : error)); throw Error('The analytics tables are being prepared.'); }
      const database = current;
      if (now() - checkedAt >= ANALYTICS_LIMITS.recheckMs) ensure().catch(error => console.warn('Ally analytics refresh failed:', error instanceof Error ? error.message : error));
      return { revision: database.revision, asOfDate: database.asOfDate, generatedAt: database.generatedAt,
        tables: viewsFor(database, grant, aggregateFields).map(({ table, view }) => ({
          name: view.name, grain: table.grain, rows: table.sourceRows,
          columns: table.columns.filter((/** @type {{name:string}} */ c) => view.columns.includes(c.name)),
          facilityColumn: view.facilityColumn, dateColumn: view.date?.column ?? null, dateFilter: view.date?.kind ?? null,
          period: table.minPeriod || table.maxPeriod ? { from: table.minPeriod ?? null, through: table.maxPeriod ?? null } : null,
          meaning: table.id === DERIVED_CENSUS ? `Canonical daily census per community and day (${table.derived})` : table.id === 'communities' ? 'Community names and ids (Facility).' : ANALYST_SOURCES[table.id]?.meaning ?? null })) };
    },
    /** @param {{communities:string[], slices:string[], detail:boolean}} grant @param {(fields:string[]) => string[]} aggregateFields @param {{from:string, through:string}} scope @param {string} sql */
    async query(grant, aggregateFields, scope, sql) {
      try { validateAnalyticsSql(sql); }
      catch (error) { throw Object.assign(Error(error instanceof Error ? error.message : 'Invalid query.'), { statusCode: 400, code: 'query_invalid' }); }
      const database = current ?? await ensure();
      if (now() - checkedAt >= ANALYTICS_LIMITS.recheckMs) ensure().catch(error => console.warn('Ally analytics refresh failed:', error instanceof Error ? error.message : error));
      const views = viewsFor(database, grant, aggregateFields);
      const reply = await run('query', { path: database.path, sql, views: views.map(v => v.view), communities: grant.communities, from: scope.from, through: scope.through },
        { timeoutMs: queryTimeoutMs });
      if (!reply || typeof reply !== 'object') throw Error('Analytics SQL returned no result.');
      if (reply.error === 'unavailable') throw Error(reply.message);
      if (reply.error) throw Object.assign(Error(`SQL ${reply.error === 'rejected' ? 'rejected' : 'failed'}: ${reply.message}`), { statusCode: 400, code: 'query_invalid' });
      return { ...reply, revision: database.revision, asOfDate: database.asOfDate, generatedAt: database.generatedAt,
        tables: views.map(v => v.view.name).filter(name => new RegExp(`\\b${name}\\b`, 'i').test(sql)) };
    }
  };
}
