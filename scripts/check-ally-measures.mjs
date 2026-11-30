import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { DAY_MEASURES, readDayMeasures, computeDayMeasures, compileDayMeasureQueries, isDayMeasureRequest, planDayMeasures } from '../server/ally-measures.mjs';
import { authorizePlatformReportSource } from '../server/ally-report-source-grants.mjs';
import { createPlatformReportSources } from '../server/ally-report-source.mjs';
import { EVERYAGENT_TENANT } from '../shared/everyagent-identity.mjs';

const scope = { communityIds: [], from: '2026-01-01', through: '2026-11-24' };
const all = ['337', '342', '343', '344', '345'];
// 337: A in 06-01..06-26 (discharged 06-26), B from 06-25 open, C 06-10..06-20; 344: D from 05-01 open.
const episodes = [
  { facility_id: '337', admit_date: '2026-06-01', discharge_date: '2026-06-26' },
  { facility_id: '337', admit_date: '2026-06-25', discharge_date: null },
  { facility_id: '337', admit_date: '2026-06-10', discharge_date: '2026-06-20' },
  { facility_id: '344', admit_date: '2026-05-01', discharge_date: null }];

test('census on a date follows the day rule (admission day counts, discharge day does not)', () => {
  const plan = planDayMeasures({ metrics: ['census'], dimensions: ['community'], date: '2026-06-25' }, scope, all);
  const rows = computeDayMeasures(plan, episodes);
  assert.deepEqual(rows.filter(r => r.census).map(r => [r.facility_id, r.census]), [['337', 2], ['344', 1]]);
  const after = computeDayMeasures(planDayMeasures({ metrics: ['census'], date: '2026-06-26' }, scope, all), episodes);
  assert.equal(after[0].census, 2, 'A leaves on its discharge day; B and D remain');
});

test('period measures: admissions, discharges, resident-days, average census, completed-stay length, incident rate', () => {
  const plan = planDayMeasures({ metrics: ['admissions', 'discharges', 'resident_days', 'average_census', 'completed_stay_los_median', 'incidents_per_1000_resident_days'], filters: [{ dimension: 'community', op: 'in', values: ['337'] }], from: '2026-06-01', through: '2026-06-30' }, scope, all);
  const [row] = computeDayMeasures(plan, episodes, [{ facility_id: '337', incident_date: '2026-06-12', incidents: 3 }]);
  assert.equal(row.admissions, 3); assert.equal(row.discharges, 2);
  assert.equal(row.resident_days, 25 + 6 + 10, 'A 06-01..06-25 (25), B 06-25..06-30 (6), C 06-10..06-19 (10)');
  assert.equal(row.average_census, 1.4); assert.equal(row.completed_stay_los_median, 17.5, 'stays of 25 and 10 days');
  assert.equal(row.incidents_per_1000_resident_days, Math.round(3 / 41 * 1000 * 100) / 100);
});

test('day and week grains bucket the period; month bounds expand to whole months', () => {
  const days = planDayMeasures({ metrics: ['census'], timeGrain: 'day', from: '2026-06-24', through: '2026-06-26' }, scope, all);
  assert.deepEqual(computeDayMeasures(days, episodes).map(r => [r.period, r.census]), [['2026-06-24', 2], ['2026-06-25', 3], ['2026-06-26', 2]]);
  const weeks = planDayMeasures({ metrics: ['admissions'], timeGrain: 'week', from: '2026-06-01', through: '2026-06-14' }, scope, all);
  assert.deepEqual(weeks.buckets.map(b => b.period), ['2026-06-01–2026-06-07', '2026-06-08–2026-06-14']);
  const month = planDayMeasures({ metrics: ['admissions'], from: '2026-06', through: '2026-06' }, scope, all);
  assert.equal(month.from, '2026-06-01'); assert.equal(month.through, '2026-06-30');
});

test('requests are validated, scoped and compiled to read-only history queries', () => {
  assert.throws(() => planDayMeasures({ metrics: ['census'], date: '2025-12-31' }, scope, all), /period_outside_scope/);
  assert.throws(() => planDayMeasures({ metrics: ['beds'] }, scope, all), /unknown_metric/);
  assert.throws(() => planDayMeasures({ metrics: ['census'], filters: [{ dimension: 'community', op: 'in', values: ['999'] }] }, scope, ['337']), /community_not_authorized/);
  const plan = planDayMeasures({ metrics: ['incidents'], date: '2026-06-25' }, scope, ['337']);
  const { episodes: e, incidents } = compileDayMeasureQueries(plan);
  assert.match(e, /^SELECT .* FROM alamohealth\.gold\.v_tool_resident_episode_history WHERE/); assert.match(incidents, /v_tool_incident_detail_history .* IN \('337'\)/);
  assert(!/(INSERT|UPDATE|DELETE|DROP|CREATE)/i.test(e + incidents));
  assert.equal(isDayMeasureRequest({ metrics: ['admissions'], from: '2026-06' }), false); assert.equal(isDayMeasureRequest({ metrics: ['census'] }), true);
});

const clientId = randomUUID(), principalId = randomUUID(), user = randomUUID();
const registry = slices => ({ version: 1, grants: [{ id: 'measures-pilot', clientId, principalId, subjectId: user, communityIds: all, capabilities: ['measures'], slices, detail: false,
  expiresAt: new Date(Date.now() + 86_400_000).toISOString(), revoked: false }] });
const step = input => ({ subjectId: user, scope, step: { id: 'source-1', capability: 'measures', input } });

test('measures need the history slices granted; incidents also need incident history', () => {
  const identity = { tenantId: EVERYAGENT_TENANT, clientId, principalId };
  assert.ok(authorizePlatformReportSource(identity, step({ metrics: ['census'], date: '2026-06-25' }), registry(['resident_episode_history'])));
  assert.throws(() => authorizePlatformReportSource(identity, step({ metrics: ['incidents'], date: '2026-06-25' }), registry(['resident_episode_history'])), /unavailable/);
  assert.throws(() => authorizePlatformReportSource(identity, step({ metrics: ['census'] }), registry([])), /unavailable/);
});

test('the measures capability returns governed rows, a dataset and a correctable note for bad input', async () => {
  let executed = 0;
  const sources = createPlatformReportSources({ measureData: async plan => { executed++; return { version: 'ally-measures-v1', measures: [], period: {}, dimensions: plan.dimensions,
    columns: [{ key: 'period', type: 'string' }, { key: 'census', type: 'number', metric: 'census' }], rows: [{ period: '2026-06-25', census: 509 }], returnedRows: 1, coverage: 'complete', notes: ['Computed live.'] }; } });
  const authorization = { grant: { detail: false, capabilities: ['measures'], slices: ['resident_episode_history'] }, communities: all, receipt: { revision: 'r' } };
  const value = await sources.read(step({ metrics: ['census'], date: '2026-06-25' }), authorization);
  assert.equal(value.status, 'verified'); assert.equal(JSON.parse(value.answer).rows[0].census, 509); assert.equal(value.period, '2026-06-25–2026-06-25'); assert(value.dataset);
  const bad = await sources.read(step({ metrics: ['census'], date: '2025-01-01' }), authorization);
  assert.equal(bad.status, 'unavailable'); assert.match(bad.note, /period_outside_scope/); assert.equal(executed, 1);
});

test('measures evidence passes the real Ally evidence validator (dataset shape included)', async () => {
  const { validateReportEvidence } = await import('@alamo/agent-runtime/shared/executive-report-contracts.mjs');
  const { readDayMeasures } = await import('../server/ally-measures.mjs');
  const rows = [{ facility_id: '337', admit_date: '2026-06-01', discharge_date: null }, { facility_id: '344', admit_date: '2026-06-20', discharge_date: null }];
  const sources = createPlatformReportSources({ measureData: plan => readDayMeasures(plan, { load:async()=>null, execute: async sql => sql.includes('incident') ? [] : rows }) });
  const authorization = { grant: { detail: false, capabilities: ['measures'], slices: ['resident_episode_history'] }, communities: all, receipt: { revision: 'a'.repeat(64) } };
  for (const input of [{ metrics: ['census'], date: '2026-06-25' }, { metrics: ['census', 'admissions'], dimensions: ['community'], timeGrain: 'day', from: '2026-06-24', through: '2026-06-26' }]) {
    const s = { id: 'source-1', capability: 'measures', input };
    const value = await sources.read({ subjectId: user, scope, step: s }, authorization);
    assert.equal(value.status, 'verified');
    assert.doesNotThrow(() => validateReportEvidence(value, s, scope), JSON.stringify(value.dataset?.columns));
    assert(!value.dataset.columns.some(c=>['facility_id','days'].includes(c.key)),'internal identifiers and repeated duration do not become report columns');
    assert.equal(value.dataset.columns.some(c=>c.key==='period'),input.timeGrain==='day','period is a displayed dimension only when it varies');
    const original=JSON.parse(value.answer);assert(original.rows.every(row=>Object.hasOwn(row,'days')&&Object.hasOwn(row,'period')),'original evidence stays intact');
    for(const row of value.dataset.rows)assert.deepEqual(Object.keys(row),value.dataset.columns.map(c=>c.key),'only declared display columns are serialized to the renderer');
  }
});

test('every measure and grain uses complete fresh publication inputs with exact warehouse parity', async () => {
  const incidentRows=[{facility_id:'337',incident_date:'2026-06-12',incidents:1},{facility_id:'344',incident_date:'2026-06-13',incidents:1}];
  const tables={resident_episode_history:episodes,incident_detail_history:incidentRows};
  const manifest=Object.entries(tables).map(([slice_name,rows])=>({slice_name,fields:Object.keys(rows[0]),row_count:rows.length,as_of_date:'2026-07-01',generated_at:'2026-07-01T08:00:00Z'}));
  const published={reportsSummary:{toolContext:{manifest,tables}}};
  const now=()=>Date.parse('2026-07-01T09:00:00Z');
  let loaded;
  for(const metric of Object.keys(DAY_MEASURES)) for(const timeGrain of ['none','day','week','month']) for(const dimensions of [[],['community']]) {
    const plan=planDayMeasures({metrics:[metric],dimensions,timeGrain,from:'2026-06-01',through:'2026-06-30'},scope,['337']);
    const result=await readDayMeasures(plan,{now,load:async names=>{loaded=names;return published;},execute:async()=>{throw Error('No warehouse query allowed.');}});
    assert.deepEqual(result.rows,computeDayMeasures(plan,episodes.filter(r=>r.facility_id==='337'),incidentRows.filter(r=>r.facility_id==='337')),metric+' '+timeGrain);
    assert.deepEqual(loaded,plan.slices,'only required shards, no database warm-up');
    assert.equal(result.publication.asOfDate,'2026-07-01');
    if(dimensions.length) assert(result.rows.every(r=>r.facility_id==='337'));
  }
  const plan=planDayMeasures({metrics:['census'],date:'2026-06-25'},scope,all);
  for(const mutate of [
    p=>{p.reportsSummary.toolContext.tables.resident_episode_history=episodes.slice(0,1);},
    p=>{p.reportsSummary.toolContext.manifest[0].generated_at='2026-06-20T00:00:00Z';},
    p=>{p.reportsSummary.toolContext.manifest[0].as_of_date='2026-06-24';},
    p=>{p.reportsSummary.toolContext.tables.resident_episode_history=episodes.map(({admit_date,...r})=>r);},
    p=>{p.reportsSummary.toolContext.manifest[0].generated_at='2026-07-03T00:00:00Z';}
  ]) {
    const altered=structuredClone(published);mutate(altered);let live=0;
    const result=await readDayMeasures(plan,{now,load:async()=>altered,execute:async()=>{live++;return episodes;}});
    assert.equal(live,1,'incomplete/stale/uncovered inputs use the live source');
    assert.equal(result.publication,undefined);
    assert.deepEqual(result.rows,computeDayMeasures(plan,episodes));
    await assert.rejects(readDayMeasures(plan,{now,snapshotOnly:true,load:async()=>altered,execute:async()=>assert.fail('Preparation must never wait for the warehouse')}),/published measure is unavailable/);
  }
  const empty=structuredClone(published);empty.reportsSummary.toolContext.tables.resident_episode_history=[];empty.reportsSummary.toolContext.manifest[0].row_count=0;
  const zero=await readDayMeasures(plan,{now,load:async()=>empty,execute:async()=>{throw Error('valid zero should not query');}});
  assert.equal(zero.rows[0].census,0);assert(zero.publication);
});

test('one period result reconciles movement and ranks communities with the total last', () => {
  const plan=planDayMeasures({metrics:['opening_census','admissions','discharges','net_change','census','reconciliation_difference'],dimensions:['community'],from:'2026-06-01',through:'2026-06-30',includeTotal:true,sort:{metric:'net_change',direction:'desc'}},scope,all);
  const rows=computeDayMeasures(plan,episodes);
  assert.equal(rows.length,6);
  assert.equal(rows[0].facility_id,'337');
  assert.deepEqual(rows[0],{community:'San Pablo',facility_id:'337',period:'2026-06-01–2026-06-30',days:30,opening_census:0,admissions:3,discharges:2,net_change:1,census:1,reconciliation_difference:0});
  const total=rows.at(-1);
  assert.equal(total.community,'Total');assert.equal(total.facility_id,null);
  assert.deepEqual([total.opening_census,total.admissions,total.discharges,total.net_change,total.census,total.reconciliation_difference],[1,3,2,1,2,0]);
  assert(rows.every(r=>r.reconciliation_difference===0));
});
test('portfolio totals recompute nonadditive measures and respect filters and row limits', () => {
  const request={metrics:['average_census','completed_stay_los_average','completed_stay_los_median'],dimensions:['community'],from:'2026-06-01',through:'2026-06-30',includeTotal:true};
  const records=[...episodes,{facility_id:'344',admit_date:'2026-05-01',discharge_date:'2026-06-30'}];
  const total=computeDayMeasures(planDayMeasures(request,scope,all),records).at(-1);
  assert.equal(total.completed_stay_los_median,25);
  assert.equal(total.completed_stay_los_average,31.7);
  const filtered=computeDayMeasures(planDayMeasures({...request,filters:[{dimension:'community',op:'in',values:['337']}]},scope,all),records);
  assert.equal(filtered.at(-1).completed_stay_los_median,17.5);
  assert.throws(()=>planDayMeasures({...request,limit:5},scope,all),/too_many_rows/);
  assert.throws(()=>planDayMeasures({...request,includeTotal:'yes'},scope,all),/total_invalid/);
  assert.throws(()=>planDayMeasures({...request,sort:{metric:'admissions',direction:'desc'}},scope,all),/sort_invalid/);
});
test('opening balance handles period boundaries, same-day episodes and repeated stays', () => {
  const records=[{facility_id:'337',admit_date:'2026-05-01',discharge_date:'2026-06-01'},
    {facility_id:'337',admit_date:'2026-06-01',discharge_date:'2026-06-01'},
    {facility_id:'337',admit_date:'2026-06-02',discharge_date:null},
    {facility_id:'337',admit_date:'2026-05-01',discharge_date:'2026-05-31'}];
  const rows=computeDayMeasures(planDayMeasures({metrics:['opening_census','admissions','discharges','census','reconciliation_difference'],from:'2026-06-01',through:'2026-06-02',timeGrain:'day'},scope,['337']),records);
  assert.deepEqual(rows.map(r=>[r.opening_census,r.admissions,r.discharges,r.census,r.reconciliation_difference]),[[1,1,2,0,0],[0,1,0,1,0]]);
});
