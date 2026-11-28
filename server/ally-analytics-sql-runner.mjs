// Child entry for Ally's governed analytics SQL. Platform spawns one locked-down
// process per query (Node permission model, empty environment, small heap, a
// wall-clock kill), so a runaway query can never block Platform's own requests.
//
// Two modes, one JSON payload on stdin, one JSON reply on stdout:
//   build: create the published analytics database file from host-supplied rows
//          (tables are named base_<table>; only the host can address them).
//   query: open that file read-only, expose each authorized table as a TEMP view
//          restricted to the caller's communities, columns and dates, then run
//          exactly one model-authored SELECT/WITH statement against the views.
//
// Node's permission model does not govern SQLite's own file I/O, so the lexical
// gate below is the file and schema boundary (no ATTACH, PRAGMA, base_/sqlite_
// names or schema qualifiers) and runs in the host as well as here.
const MAX_ROWS = 2000, MAX_RESULT_BYTES = 256 * 1024, SQLITE_HEAP_BYTES = 256 * 1024 * 1024;
const DENIED_WORDS = new Set(['attach', 'detach', 'pragma', 'vacuum', 'insert', 'update', 'delete', 'into', 'create', 'drop', 'alter',
  'reindex', 'analyze', 'begin', 'commit', 'rollback', 'savepoint', 'release', 'transaction', 'main', 'temp', 'temporary',
  'current_date', 'current_time', 'current_timestamp']);
// Functions that reach files or extensions, or that make results depend on time or chance.
const DENIED_FUNCTIONS = new Set(['load_extension', 'readfile', 'writefile', 'edit', 'fts3_tokenizer', 'random', 'randomblob',
  'changes', 'total_changes', 'last_insert_rowid']);
const CLOCK_FUNCTIONS = new Set(['date', 'time', 'datetime', 'julianday', 'unixepoch', 'strftime', 'timediff']);
const HIDDEN_NAME = /^(?:base_|sqlite_|pragma_)/i;

/** @param {string} message */
const reject = message => { throw Object.assign(Error(message), { code: 'SQL_REJECTED' }); };

/**
 * Conservative allowlist: one SELECT or WITH statement over the published
 * views; no file, schema, write, transaction, extension, clock or randomness
 * constructs. Words inside string literals are data, but a string that names a
 * hidden object is rejected (SQLite accepts 'name' as a table name).
 * @param {unknown} sql
 */
export function validateAnalyticsSql(sql) {
  if (typeof sql !== 'string' || !sql.trim()) reject('Provide one SELECT query.');
  const text = /** @type {string} */ (sql);
  if (text.length > 8000) reject('Keep the query under 8,000 characters.');
  /** @type {{kind:'word'|'quoted'|'string'|'punct', value:string}[]} */
  const tokens = [];
  let i = 0, ended = false;
  while (i < text.length) {
    const c = /** @type {string} */ (text[i]);
    if (/\s/.test(c)) { i++; continue; }
    if (c === '-' && text[i + 1] === '-') { const end = text.indexOf('\n', i); i = end < 0 ? text.length : end + 1; continue; }
    if (c === '/' && text[i + 1] === '*') { const end = text.indexOf('*/', i + 2); if (end < 0) reject('Close the SQL comment.'); i = end + 2; continue; }
    if (ended) reject('Run exactly one SELECT statement.');
    if (c === ';') { ended = true; i++; continue; }
    if (c === "'" || c === '"' || c === '`' || c === '[') {
      const close = c === '[' ? ']' : c;
      let value = '', j = i + 1;
      for (;;) {
        if (j >= text.length) reject('Close the quoted SQL text.');
        if (text[j] === close) { if (close !== ']' && text[j + 1] === close) { value += close; j += 2; continue; } break; }
        value += text[j++];
      }
      tokens.push({ kind: c === "'" ? 'string' : 'quoted', value });
      i = j + 1; continue;
    }
    const word = /^[A-Za-z_][A-Za-z0-9_$]*/.exec(text.slice(i, i + 200));
    if (word) { tokens.push({ kind: 'word', value: word[0].toLowerCase() }); i += word[0].length; continue; }
    tokens.push({ kind: 'punct', value: c }); i++;
  }
  const first = tokens[0];
  if (!first || first.kind !== 'word' || !['select', 'with'].includes(first.value)) reject('Only a single SELECT or WITH query is allowed.');
  tokens.forEach((token, index) => {
    const name = token.value.toLowerCase().trim();
    if (token.kind === 'word' && DENIED_WORDS.has(name)) reject(`SQL keyword ${name.toUpperCase()} is not allowed; the published tables are read-only views.`);
    if (token.kind !== 'punct' && HIDDEN_NAME.test(name)) reject('Query the published table names listed in the catalog.');
    if ((token.kind === 'word' || token.kind === 'quoted') && DENIED_FUNCTIONS.has(name)) reject(`SQL function ${name} is not allowed.`);
    if (token.kind === 'string' && name === 'now') reject("The current time is unavailable; use explicit dates instead of 'now'.");
    if (token.kind === 'word' && CLOCK_FUNCTIONS.has(name) && tokens[index + 1]?.value === '(') {
      const next = tokens[index + 2], after = tokens[index + 3];
      if (next?.value === ')' || name === 'strftime' && next?.kind === 'string' && after?.value === ')') reject('The current time is unavailable; pass explicit dates.');
    }
  });
  return text;
}

/** @param {string} name */
export const quoteIdentifier = name => `"${String(name).replaceAll('"', '""')}"`;
/** @param {unknown} value */
const sqlLiteral = value => value === null || value === undefined ? 'NULL' : typeof value === 'number' && Number.isFinite(value) ? String(value) : `'${String(value).replaceAll("'", "''")}'`;
/** @param {unknown} value */
const output = value => value instanceof Uint8Array ? Buffer.from(value).toString('hex').toUpperCase()
  : typeof value === 'bigint' ? Number(value)
  : typeof value === 'number' && !Number.isFinite(value) ? String(value) : value;
/** @param {unknown} value @param {string} type */
const cell = (value, type) => value === null || value === undefined ? null
  : typeof value === 'boolean' ? (type === 'TEXT' ? String(value) : Number(value))
  : typeof value === 'number' ? (type === 'TEXT' ? String(value) : value)
  : typeof value === 'string' ? value : JSON.stringify(value);

/** @param {string} moduleId */
async function openSqlite(moduleId) {
  try { return await import(moduleId); }
  catch { throw Object.assign(Error(`Analytics SQL is unavailable on Node ${process.version} (no node:sqlite).`), { code: 'SQL_UNAVAILABLE' }); }
}

/**
 * @param {{path:string, tables:{name:string, columns:{name:string,type:string}[], rows:unknown[][]}[], moduleId?:string}} payload
 */
export async function buildDatabase(payload) {
  const sqlite = await openSqlite(payload.moduleId ?? 'node:sqlite');
  const db = new sqlite.DatabaseSync(payload.path, { allowExtension: false });
  try {
    db.exec('PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; PRAGMA trusted_schema=OFF;');
    db.exec('BEGIN');
    for (const table of payload.tables) {
      if (!/^[a-z][a-z0-9_]{0,60}$/.test(table.name) || !table.columns.length) reject('Invalid analytics table.');
      db.exec(`CREATE TABLE ${quoteIdentifier(`base_${table.name}`)} (${table.columns.map(c => `${quoteIdentifier(c.name)} ${['INTEGER', 'REAL', 'TEXT'].includes(c.type) ? c.type : 'TEXT'}`).join(', ')})`);
      if (!table.rows.length) continue;
      const insert = db.prepare(`INSERT INTO ${quoteIdentifier(`base_${table.name}`)} VALUES (${table.columns.map(() => '?').join(', ')})`);
      for (const row of table.rows) insert.run(...table.columns.map((c, index) => cell(row[index], c.type)));
    }
    db.exec('COMMIT');
  } finally { db.close(); }
  return { built: payload.tables.map(t => ({ name: t.name, rows: t.rows.length })) };
}

/**
 * @typedef {{name:string, columns:string[], facilityColumn:string|null, date:{kind:'day'|'month'|'overlap', column:string, end?:string}|null}} ViewGrant
 * @param {{path:string, sql:string, views:ViewGrant[], communities:string[], from:string, through:string, moduleId?:string}} payload
 */
export async function runQuery(payload) {
  const sql = validateAnalyticsSql(payload.sql);
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(payload.from) || !/^20\d{2}-\d{2}-\d{2}$/.test(payload.through)) reject('Invalid query period.');
  const sqlite = await openSqlite(payload.moduleId ?? 'node:sqlite');
  const db = new sqlite.DatabaseSync(payload.path, { readOnly: true, allowExtension: false });
  try {
    const probe = db.prepare('SELECT 1');
    if (typeof probe.setReturnArrays !== 'function' || typeof probe.columns !== 'function' || typeof probe.iterate !== 'function')
      throw Object.assign(Error(`Analytics SQL needs a newer node:sqlite than Node ${process.version} provides.`), { code: 'SQL_UNAVAILABLE' });
    db.exec(`PRAGMA hard_heap_limit=${SQLITE_HEAP_BYTES}; PRAGMA temp_store=MEMORY; PRAGMA trusted_schema=OFF;`);
    const communities = payload.communities.map(sqlLiteral).join(', ');
    // Only authorized tables exist under their public names; each is a view of
    // the hidden base table limited to the caller's communities, columns and dates.
    for (const view of payload.views) {
      if (!/^[a-z][a-z0-9_]{0,60}$/.test(view.name) || !view.columns.length) reject('Invalid analytics view.');
      const where = [];
      if (view.facilityColumn) where.push(communities ? `CAST(${quoteIdentifier(view.facilityColumn)} AS TEXT) IN (${communities})` : '0');
      if (view.date?.kind === 'day') where.push(`substr(${quoteIdentifier(view.date.column)}, 1, 10) BETWEEN ${sqlLiteral(payload.from)} AND ${sqlLiteral(payload.through)}`);
      if (view.date?.kind === 'month') where.push(`substr(${quoteIdentifier(view.date.column)}, 1, 7) BETWEEN ${sqlLiteral(payload.from.slice(0, 7))} AND ${sqlLiteral(payload.through.slice(0, 7))}`);
      if (view.date?.kind === 'overlap' && view.date.end) where.push(`substr(${quoteIdentifier(view.date.column)}, 1, 10) <= ${sqlLiteral(payload.through)} AND (${quoteIdentifier(view.date.end)} IS NULL OR substr(${quoteIdentifier(view.date.end)}, 1, 10) >= ${sqlLiteral(payload.from)})`);
      db.exec(`CREATE TEMP VIEW ${quoteIdentifier(view.name)} AS SELECT ${view.columns.map(quoteIdentifier).join(', ')} FROM main.${quoteIdentifier(`base_${view.name}`)}${where.length ? ` WHERE ${where.join(' AND ')}` : ''}`);
    }
    db.exec('PRAGMA query_only=1');
    const statement = db.prepare(sql);
    statement.setReturnArrays(true);
    const columns = statement.columns().map(/** @param {{name:string}} column */ column => column.name);
    if (!columns.length) reject('The query must return columns.');
    const rows = [];
    let rowCount = 0, bytes = Buffer.byteLength(JSON.stringify(columns)), truncated = false;
    for (const raw of statement.iterate()) {
      rowCount++;
      if (truncated) continue;
      const row = /** @type {unknown[]} */ (raw).map(output), size = Buffer.byteLength(JSON.stringify(row)) + 1;
      if (rows.length >= MAX_ROWS || bytes + size > MAX_RESULT_BYTES) { truncated = true; continue; }
      rows.push(row); bytes += size;
    }
    return { columns, rows, rowCount, truncated };
  } finally { db.close(); }
}

async function main() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  let reply;
  try {
    const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    reply = process.argv[3] === 'build' ? await buildDatabase(payload) : await runQuery(payload);
  } catch (error) {
    const err = /** @type {{code?:string, message?:string}} */ (error);
    reply = { error: err?.code === 'SQL_REJECTED' ? 'rejected' : err?.code === 'SQL_UNAVAILABLE' ? 'unavailable' : 'failed', message: String(err?.message ?? 'SQL failed.').slice(0, 300) };
  }
  process.stdout.write(JSON.stringify(reply));
}

// The host passes --run <mode>; importing this module (for validation) has no side effects.
if (process.argv[2] === '--run') await main();
