import {createExecutiveReportStore} from '@alamo/agent-runtime/server/executive-report-store.mjs';
import {createExecutiveReportService} from '@alamo/agent-runtime/server/executive-report-service.mjs';
import {directorAllyGrants} from '../../server/director-ally-policy.mjs';
import {authorizePlatformReportSource} from '../../server/ally-report-source-grants.mjs';
import {createPlatformReportSources} from '../../server/ally-report-source.mjs';
import {readAllyPlatformData} from '../../server/ally-data-source.mjs';
import {EVERYAGENT_TENANT} from '../../shared/everyagent-identity.mjs';
import {ALAMO_EXECUTIVE_DIRECTOR_ROLES} from '../../shared/executive-director-access.mjs';

export const subjects=Object.keys(ALAMO_EXECUTIVE_DIRECTOR_ROLES).map((id,index)=>({id:`11111111-1111-4111-8111-11111111111${index}`,communityId:id,role:ALAMO_EXECUTIVE_DIRECTOR_ROLES[id]}));
const clientId='22222222-2222-4222-8222-222222222222',principalId='33333333-3333-4333-8333-333333333333';
export const authFor=subject=>({authenticated:true,mode:'entra-delegated',claims:{tid:EVERYAGENT_TENANT,oid:subject}});
export const testScope=communityId=>({communityIds:[communityId],from:'2026-11-01',through:'2026-11-30'});
export function directorFixture(localRoot) {
 const registry={version:1,grants:subjects.flatMap(subject=>directorAllyGrants({subjectId:subject.id,roles:[subject.role],workloads:[{clientId,principalId,kind:'api'},{clientId:'44444444-4444-4444-8444-444444444444',principalId:'55555555-5555-4555-8555-555555555555',kind:'worker'}],expiresAt:'2099-01-01T00:00:00Z'}))};
 const identity={tenantId:EVERYAGENT_TENANT,clientId,principalId};
 const published={generatedAt:'2026-12-01T10:00:00Z',toolContext:{manifest:[{slice_name:'census_monthly_by_community',grain:'community month',row_count:10,fields:['facility_id','month','census'],generated_at:'2026-12-01T10:00:00Z'}],tables:{census_monthly_by_community:subjects.flatMap((s,i)=>[{facility_id:s.communityId,month:'2026-11',census:40+i},{facility_id:s.communityId,month:'2026-10',census:39+i}])}}};
 const sources=createPlatformReportSources({summary:async()=>published,snapshot:async()=>null,analytics:{describe:async()=>({asOfDate:'2026-11-30',generatedAt:'2026-12-01T10:00:00Z',tables:[]})},data:(input,options)=>readAllyPlatformData(input,{...options,query:async()=>{throw Error('Fixture must not query a warehouse');}})});
 const authorize=(subjectId,scope,step)=>authorizePlatformReportSource(identity,{subjectId,scope,step},registry);
 const reads=[];
 const source={authorize:async(subject,scope,step)=>authorize(subject,scope,step).receipt,
  catalog:async(subject,scope)=>sources.catalog(authorize(subject,scope)),
  read:async(subjectId,scope,step)=>{const authorization=authorize(subjectId,scope,step);reads.push({subjectId,scope,step});const value=await sources.read({subjectId,scope,step},authorization);
   // Explicit series fixture: the source has a date column after its community id.
   if(value.dataset)value.dataset.shape="series";return value;}};
 let trend=false;
 const model={plan:async()=>({plan:{steps:[{capability:'platform-data',input:{slice:'census_monthly_by_community',operation:'rows'}}],gaps:[]}}),
  synthesize:async()=>({findings:[{text:'Published census for this community.',sourceIds:['source-1']}],views:{version:'1.0',blocks:[{id:'census',componentId:trend?'trend':'table',datasetId:'source-1'}]}})};
 const store=createExecutiveReportStore({azure:false,localRoot});
 const service=createExecutiveReportService({store,source,model,allowedSubjects:subjects.map(s=>s.id)});
 return {registry,identity,source,sources,reads,service,store,setTrend:()=>{trend=true}};
}
