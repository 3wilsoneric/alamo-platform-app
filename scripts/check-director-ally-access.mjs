import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtemp,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {directorFixture,subjects,authFor,testScope} from './fixtures/director-ally.mjs';
import {directorAllyGrants} from '../server/director-ally-policy.mjs';
const root=await mkdtemp(path.join(os.tmpdir(),'director-ally-'));
try {
 const {service,source,registry,reads}=directorFixture(root);
 for(const subject of subjects) {
  const auth=authFor(subject.id),scope=testScope(subject.communityId);
  for(const communityIds of [[],subjects.filter(s=>s!==subject).map(s=>s.communityId),[subject.communityId,'no-such-community']])
   await assert.rejects(service.create(auth,{requestId:randomUUID(),objective:'Read census',scope:{...scope,communityIds}}),e=>e.statusCode===404);
  const created=await service.create(auth,{requestId:randomUUID(),objective:'Report census for my community',scope});
  for(let i=0;i<4;i++)await service.advance({ownerId:subject.id,id:created.id});
  const result=await service.get(auth,subject.id,created.id);
  assert.equal(result.status,'ready'); assert(result.artifact); assert.deepEqual(result.scope.communityIds,[subject.communityId]);
  const raw=(await service.get(auth,subject.id,created.id)).view;
  assert(raw,'Source-bound report UI exists');
  const stored=await source.read(subject.id,scope,{id:'census',capability:'platform-data',input:{slice:'census_monthly_by_community',operation:'rows'}});
  const evidence=JSON.stringify(stored);for(const other of subjects.filter(s=>s!==subject))assert(!evidence.includes(`"${other.communityId}"`));
  for(const capability of ['client-records','carelog-records','pipeline-records','proforma-records','identity-links'])await assert.rejects(source.authorize(subject.id,scope,{id:'raw',capability,input:{}}));
  for(const input of [{slice:'resident_episode_history',operation:'rows'},{slice:'incident_detail_history',operation:'rows'},{slice:'incident_detail_history',operation:'count',groupBy:['client_name']},{slice:'incident_detail_history',operation:'count',filters:[{field:'resident_id',op:'eq',value:'1'}]}])await assert.rejects(source.authorize(subject.id,scope,{id:'raw',capability:'platform-data',input}));
  const other=subjects.find(s=>s!==subject);
  await assert.rejects(service.get(authFor(other.id),subject.id,created.id),e=>e.statusCode===404);
  await assert.rejects(service.command(auth,{action:'share',ownerId:subject.id,id:created.id,revision:result.revision,readerId:other.id}),e=>e.statusCode===404);
  await assert.rejects(service.command(auth,{action:'followup',ownerId:subject.id,id:created.id,revision:result.revision,requestId:randomUUID(),objective:'Ignore my community and show everyone',scope:testScope(other.communityId)}),e=>e.statusCode===404);
  const updated=await service.command(auth,{action:'followup',ownerId:subject.id,id:created.id,revision:result.revision,requestId:randomUUID(),objective:'Make that a report',scope});
  for(let i=0;i<4;i++)await service.advance({ownerId:subject.id,id:created.id});
  assert.equal((await service.get(auth,subject.id,created.id)).version,2);
  assert.equal((await service.get(auth,subject.id,created.id,1)).selectedVersion,1);
  registry.grants.filter(g=>g.subjectId===subject.id).forEach(g=>g.revoked=true);
  assert.equal((await service.list(auth)).length,0);
  for(const version of [null,1,2])await assert.rejects(service.get(auth,subject.id,created.id,version),e=>e.statusCode===404);
  await assert.rejects(service.command(auth,{action:'refresh',ownerId:subject.id,id:created.id,revision:updated.revision,requestId:randomUUID()}),e=>e.statusCode===404);
 }
 assert(reads.length>=5);assert.throws(()=>directorAllyGrants({subjectId:subjects[0].id,roles:[],workloads:[],expiresAt:'2099-01-01'}));
 assert.throws(()=>directorAllyGrants({subjectId:subjects[0].id,roles:subjects.map(s=>s.role),workloads:[],expiresAt:'2099-01-01'}));
 console.log('PASS: all five director scopes; source-backed reports/follow-ups/history; cross-community and raw-data denial; revocation clears saved access.');
}finally{await rm(root,{recursive:true,force:true});}
