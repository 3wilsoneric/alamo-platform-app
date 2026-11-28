// Ally governed analytics SQL (fast path): the published database, scoped views,
// the SQL gate, the runaway-query kill and the Ally source capability.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createAllyAnalytics } from '../server/ally-analytics-db.mjs';
import { validateAnalyticsSql } from '../server/ally-analytics-sql-runner.mjs';
import { computeDayMeasures, planDayMeasures } from '../server/ally-measures.mjs';
import { reportAggregateFields } from '../server/ally-report-source-grants.mjs';
import { createPlatformReportSources } from '../server/ally-report-source.mjs';

const all = ['337', '342', '343', '344', '345'];
const episodes = [
  { episode_id: 'e1', Facility: '337', Res_Number: 'R1', admit_date: '2026-06-01', discharge_date: '2026-06-26' },
  { episode_id: 'e2', Facility: '337', Res_Number: 'R2', admit_date: '2026-06-25', discharge_date: null },
  { episode_id: 'e3', Facility: '337', Res_Number: 'R3', admit_date: '2026-06-10', discharge_date: '2026-06-20' },
  { episode_id: 'e4', Facility: '344', Res_Number: 'R4', admit_date: '2026-05-01', discharge_date: null }];
const incidents = [
  { Facility: '337', Res_Number: 'R1', Incident_Date_parsed: '2026-06-12', Incident_Category: 'Fall', What_Staff_Saw: 'PRIVATE NARRATIVE' },
  { Facility: '344', Res_Number: 'R4', Incident_Date_parsed: '2026-07-02', Incident_Category: 'Behavior', What_Staff_Saw: 'PRIVATE NARRATIVE' }];
const notes = [ // The publication holds 1 of 3 rows: the full view comes from the warehouse.
  { Facility: '337', Res_Number: 'R1', note_date: '2026-06-02', note_type: 'Progress Note', note_text: 'PRIVATE NOTE' }];
const warehouseNotes = [...notes,
  { Facility: '337', Res_Number: 'R2', note_date: '2026-06-28', note_type: 'Progress Note' },
  { Facility: '344', Res_Number: 'R4', note_date: '2026-06-03', note_type: 'Incident Note' }];
const manifest = [
  { slice_name: 'resident_episode_history', grain: 'admission episode', fields: Object.keys(episodes[0]), row_count: episodes.length, as_of_date: '2026-07-31', generated_at: '2026-08-01T00:00:00Z' },
  { slice_name: 'incident_detail_history', grain: 'incident', fields: Object.keys(incidents[0]), row_count: incidents.length, generated_at: '2026-08-01T00:00:00Z' },
  { slice_name: 'notes_summary', grain: 'note', fields: Object.keys(notes[0]), row_count: 3, generated_at: '2026-08-01T00:00:00Z' },
  { slice_name: 'mar_monthly_by_community_medication', grain: 'medication month', fields: ['facility_id', 'month_bucket', 'given'], row_count: 1 }];
const snapshot = { generatedAt: '2026-08-01T00:00:00Z', reportsSummary: { generatedAt: '2026-08-01T00:00:00Z', toolContext: { manifest,
  tables: { resident_episode_history: episodes, incident_detail_history: incidents, notes_summary: notes, mar_monthly_by_community_medication: [{ facility_id: '337', month_bucket: '2026-06', given: 9 }] } } } };
const fullGrant = { communities: all, slices: manifest.map(m => m.slice_name), detail: true };
const year = { from: '2026-01-01', through: '2026-12-31' };

async function analytics(t, options = {}) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'ally-analytics-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const warehouse = [];
  const db = createAllyAnalytics({ dir, load: async () => snapshot, execute: async sql => { warehouse.push(sql); return warehouseNotes.map(({ note_text: _t, ...row }) => row); }, ...options });
  await db.ensure();
  return { db, warehouse };
}
const query = (db, sql, grant = fullGrant, scope = year) => db.query(grant, reportAggregateFields, scope, sql);

test('the database holds governed tables: no medication tables, no narrative text, full rows from the warehouse when the publication is capped', async t => {
  const { db, warehouse } = await analytics(t);
  const described = await db.describe(fullGrant, reportAggregateFields);
  const names = described.tables.map(table => table.name).sort();
  assert.deepEqual(names, ['census_daily_by_community', 'communities', 'incident_detail_history', 'notes_summary', 'resident_episode_history']);
  const columns = described.tables.flatMap(table => table.columns.map(c => c.name));
  assert(!columns.includes('What_Staff_Saw') && !columns.includes('note_text'));
  assert.equal(warehouse.length, 1); assert.match(warehouse[0], /v_tool_notes_summary/); assert(!/note_text/.test(warehouse[0]));
  const counted = await query(db, 'SELECT COUNT(*) AS notes FROM notes_summary');
  assert.deepEqual(counted.rows, [[3]], 'all warehouse rows, not the capped publication');
});

test('warehouse dates (Date objects) are stored as ISO dates so date filters work', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'ally-analytics-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  // The publication holds no episode rows, so the governed view is read and returns driver Date objects.
  const capped = structuredClone(snapshot); capped.reportsSummary.toolContext.tables.resident_episode_history = [];
  const asDate = value => value === null ? null : new Date(`${value}T00:00:00Z`);
  const db = createAllyAnalytics({ dir, load: async () => capped, execute: async sql => /v_tool_resident_episode_history/.test(sql)
    ? episodes.map(e => ({ ...e, admit_date: asDate(e.admit_date), discharge_date: asDate(e.discharge_date) })) : warehouseNotes });
  await db.ensure();
  const june = await query(db, "SELECT COUNT(*) AS admissions FROM resident_episode_history WHERE admit_date >= '2026-06-01' AND admit_date < '2026-07-01'");
  assert.deepEqual(june.rows, [[3]]);
  const discharged = await query(db, "SELECT COUNT(*) FROM resident_episode_history WHERE discharge_date BETWEEN '2026-06-01' AND '2026-06-30'");
  assert.deepEqual(discharged.rows, [[2]]);
  const census = await query(db, "SELECT SUM(census) FROM census_daily_by_community WHERE census_date = '2026-06-25'");
  assert.deepEqual(census.rows, [[3]], 'derived census also reads normalized dates');
});

test('a published table whose rows name a column differently from its manifest still loads and filters by community', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'ally-analytics-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const renamed = structuredClone(snapshot);
  renamed.reportsSummary.toolContext.tables.resident_episode_history = episodes.map(({ Facility, Res_Number, ...rest }) => ({ facility_id: Facility, resident_id: Res_Number, ...rest }));
  const db = createAllyAnalytics({ dir, load: async () => renamed, execute: async () => warehouseNotes });
  await db.ensure();
  // The renamed key is restored to the declared name, so joins share one key.
  const june = await query(db, "SELECT Facility, COUNT(*) AS admissions FROM resident_episode_history WHERE admit_date BETWEEN '2026-06-01' AND '2026-06-30' GROUP BY 1");
  assert.deepEqual(june.rows, [['337', 3]]);
  const joined = await query(db, 'SELECT COUNT(*) FROM resident_episode_history e JOIN incident_detail_history i ON i.Facility = e.Facility AND i.Res_Number = e.Res_Number');
  assert.equal(joined.rows[0][0], 2);
  const one = await query(db, 'SELECT COUNT(*) FROM resident_episode_history', { ...fullGrant, communities: ['344'] });
  assert.deepEqual(one.rows, [[1]], 'community filter uses the column the rows carry');
});

test('daily census in SQL equals the governed measure for every community and day', async t => {
  const { db } = await analytics(t);
  for (const date of ['2026-06-01', '2026-06-20', '2026-06-25', '2026-06-26', '2026-07-31']) {
    const expected = computeDayMeasures(planDayMeasures({ metrics: ['census'], dimensions: ['community'], date }, { from: '2026-01-01', through: '2026-12-31' }, all),
      episodes.map(e => ({ facility_id: e.Facility, admit_date: e.admit_date, discharge_date: e.discharge_date })));
    const result = await query(db, `SELECT Facility, census FROM census_daily_by_community WHERE census_date = '${date}' ORDER BY Facility`);
    assert.deepEqual(Object.fromEntries(result.rows), Object.fromEntries(expected.map(r => [r.facility_id, r.census])), date);
  }
});

test('each query sees only authorized communities, tables, columns and dates', async t => {
  const { db } = await analytics(t);
  const one = await query(db, 'SELECT DISTINCT Facility FROM resident_episode_history', { ...fullGrant, communities: ['344'] });
  assert.deepEqual(one.rows, [['344']]);
  // Episodes overlap the period: e4 (open since May) is in a June-only scope; e3 is not in July.
  const july = await query(db, 'SELECT episode_id FROM resident_episode_history ORDER BY 1', fullGrant, { from: '2026-07-01', through: '2026-07-31' });
  assert.deepEqual(july.rows.flat(), ['e2', 'e4']);
  const incidentsJune = await query(db, 'SELECT COUNT(*) FROM incident_detail_history', fullGrant, { from: '2026-06-01', through: '2026-06-30' });
  assert.deepEqual(incidentsJune.rows, [[1]]);
  await assert.rejects(query(db, 'SELECT * FROM notes_summary', { ...fullGrant, slices: ['resident_episode_history'] }), /no such table/);
  // Aggregate-only assignments get aggregate fields only.
  await assert.rejects(query(db, 'SELECT Res_Number FROM resident_episode_history', { ...fullGrant, detail: false }), /no such column/);
});

test('the SQL gate allows one read-only query and blocks hidden tables, schema, files, writes and the clock', async t => {
  const { db } = await analytics(t);
  for (const sql of ['SELECT * FROM base_resident_episode_history', "SELECT * FROM 'base_notes_summary'", 'SELECT * FROM sqlite_temp_master', 'SELECT * FROM main.base_notes_summary',
    "ATTACH DATABASE '/tmp/x' AS y", 'SELECT 1; DELETE FROM x', 'PRAGMA table_info(x)', 'SELECT date()', "SELECT date('now')", 'SELECT load_extension(1)', 'INSERT INTO t VALUES (1)'])
    await assert.rejects(query(db, sql), error => /** @type {any} */ (error).statusCode === 400, sql);
  assert.equal(validateAnalyticsSql("WITH x AS (SELECT 1 AS a) SELECT replace('a','a','b'), a FROM x"), "WITH x AS (SELECT 1 AS a) SELECT replace('a','a','b'), a FROM x");
});

test('a runaway query is killed at its time limit without affecting the host', async t => {
  const { db } = await analytics(t, { queryTimeoutMs: 600 });
  const started = Date.now();
  await assert.rejects(query(db, 'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT COUNT(*) FROM n'), error => /** @type {any} */ (error).code === 'query_timeout');
  assert(Date.now() - started < 3000);
  assert.deepEqual((await query(db, 'SELECT COUNT(*) FROM communities')).rows, [[5]], 'the next query runs normally');
});

test('the analytics-sql capability returns bindable, bounded evidence with its data card', async t => {
  const { db } = await analytics(t);
  const sources = createPlatformReportSources({ analytics: db, snapshot: async () => snapshot, summary: async () => snapshot.reportsSummary, now: () => Date.parse('2026-08-01T12:00:00Z') });
  const authorization = { communities: all, grant: { capabilities: ['analytics-sql'], slices: fullGrant.slices, detail: true }, receipt: { revision: 'grant-1' } };
  const [entry] = await sources.catalog(authorization);
  assert.equal(entry.id, 'analytics-sql');
  assert(entry.dataCard.tables.some(table => table.name === 'census_daily_by_community' && table.columns.some(c => c.name === 'census')));
  const evidence = await sources.read({ step: { id: 'source-1', capability: 'analytics-sql', input: { sql: "SELECT SUM(census) AS census FROM census_daily_by_community WHERE census_date = '2026-06-25'", title: 'Census June 25' } }, scope: { communityIds: [], ...year } }, authorization);
  assert.equal(evidence.status, 'verified'); assert.equal(evidence.requiresDetail, true);
  assert.deepEqual(JSON.parse(evidence.answer).rows, [{ census: 3 }]);
  const invalid = await sources.read({ step: { id: 'source-2', capability: 'analytics-sql', input: { sql: 'SELECT nope FROM census_daily_by_community' } }, scope: { communityIds: [], ...year } }, authorization);
  assert.equal(invalid.status, 'unavailable'); assert.match(invalid.note, /Query needs correction: SQL failed: no such column/);
  const many = await sources.read({ step: { id: 'source-3', capability: 'analytics-sql', input: { sql: 'SELECT * FROM census_daily_by_community' } }, scope: { communityIds: [], ...year } }, authorization);
  const shown = JSON.parse(many.answer);
  assert.equal(shown.truncated, true); assert.equal(many.coverage, 'partial'); assert(Buffer.byteLength(many.answer) < 6000, 'the analyst sees the whole result');
});
