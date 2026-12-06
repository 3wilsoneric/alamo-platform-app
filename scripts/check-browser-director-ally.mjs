import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,mkdtemp,rm,realpath,writeFile} from 'node:fs/promises';
import {buildExecutiveDirectorIncidentsResponse} from '../server/executive-director-incidents.mjs';
import {dashboardResponse} from './fixtures/executive-community.mjs';
import {directorFixture,subjects,authFor} from './fixtures/director-ally.mjs';
let ui,origin;
if(process.env.DIRECTOR_RELEASE_ROOT){const {startDirectorReleasePreview}=await import('./director-release-preview.mjs');ui=await startDirectorReleasePreview(process.env.DIRECTOR_RELEASE_ROOT);origin=ui.origin;}
else {const {createServer}=await import('vite');ui=await createServer({server:{host:'127.0.0.1',port:0,fs:{allow:[process.cwd(),await realpath('node_modules')]}},define:{'import.meta.env.VITE_E2E_AUTH_BYPASS':JSON.stringify('true'),'import.meta.env.VITE_ALAMOAGENT_API_ORIGIN':'undefined','import.meta.env.VITE_ALAMOAGENT_SCOPE':'undefined'}});await ui.listen();origin=ui.resolvedUrls.local[0].replace(/\/$/,'');}
const directory='generated/director-agent-20261205';await mkdir(directory,{recursive:true});
const root=await mkdtemp('/tmp/director-browser-'),fixture=directorFixture(root),auth=authFor(subjects[0].id);
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});const errors=[],commands=[];let hold=false,loseResponse=true;
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',async route=>{
  const req=route.request(),url=new URL(req.url());assert.equal(url.origin,origin,'Synthetic browser must not call production');
  if(url.pathname.startsWith('/api/agent/v1/reports')){
   try{
    let result;
    if(req.method()==='POST'){
     const body=req.postDataJSON();commands.push(body);
     if(body.input.scope)assert.deepEqual(body.input.scope.communityIds,['337'],'Tampered page scope never reaches Ally');
     result=await fixture.service[body.operation](auth,body.input);
     if(loseResponse){loseResponse=false;return route.abort();}
    }else if(url.searchParams.has('id')){
     const id=url.searchParams.get('id');if(!hold)for(let i=0;i<3;i++)await fixture.service.advance({ownerId:subjects[0].id,id});
     result=await fixture.service.get(auth,url.searchParams.get('ownerId'),id,url.searchParams.has('version')?Number(url.searchParams.get('version')):null);
    }else result={reports:await fixture.service.list(auth)};
    return route.fulfill({json:result});
   }catch(error){return route.fulfill({status:error.statusCode??503,json:{code:error.code??'report_unavailable'}});}
  }
  if(url.pathname.startsWith('/api/')){
   const body=url.pathname.endsWith('/executive-director/dashboard')?dashboardResponse:url.pathname.endsWith('/executive-director/incidents')?buildExecutiveDirectorIncidentsResponse({snapshot:{generated_at:dashboardResponse.dashboard.generatedAt},reportsSummary:{toolContext:{tables:{incident_detail_history:[]}}}},{facilityId:'337'}):url.pathname.includes('presentation')?{allowed:false}:{};
   return route.fulfill({json:body});
  }
  return route.continue();
 });
 await page.goto(origin+'/executive/dashboard?facilityId=345');
 const launch=page.getByRole('button',{name:'Open community Ally'}),panel=page.getByRole('dialog',{name:'Community Ally'});
 await launch.click();await panel.getByRole('textbox',{name:'Ask Ally',exact:true}).waitFor();
 assert.equal(await panel.getByRole('combobox',{name:'Community'}).count(),0);
 assert.equal(await panel.getByText('All communities',{exact:true}).count(),0);
 await panel.getByRole('button',{name:'How has census changed this month?'}).click();
 assert.equal(await panel.getByRole('textbox',{name:'Ask Ally',exact:true}).inputValue(),'How has census changed this month?');
 await panel.getByRole('button',{name:'Send question'}).click();await panel.getByRole('alert').waitFor();
 await panel.getByRole('button',{name:'Send question'}).click();await panel.getByText('Published census for this community.',{exact:true}).waitFor();
 assert.equal((await fixture.service.list(auth)).length,1,'Retry never duplicates a question');
 assert.deepEqual(commands[0].input,commands[1].input,'Retry keeps its command identity');
 fixture.setTrend();
 await panel.getByRole('textbox',{name:'Follow-up question'}).fill('Build a report from that.');
 await panel.getByRole('button',{name:'Send question'}).click();
 await page.waitForFunction(()=>document.querySelectorAll('.ally-thread-answer article').length>=2);
 assert.match(await panel.locator('.ally-report-trend-labels').last().innerText(),/October 2026[\s\S]*November 2026/,'A trend uses dates, never a repeated community label');
 await panel.getByRole('button',{name:'Open report',exact:true}).last().click();
 await panel.getByRole('complementary',{name:'Expanded report'}).waitFor();
 assert.equal(await panel.getByRole('button',{name:'Share report',exact:true}).count(),0);
 assert.equal(await panel.getByRole('button',{name:'Guidance chats',exact:true}).count(),0);
 await panel.getByRole('button',{name:'Close report',exact:true}).click();
 await page.screenshot({path:`${directory}/report.png`});
 await panel.getByRole('button',{name:'Close Ally'}).click();await panel.waitFor({state:'hidden'});
 assert.equal(await launch.evaluate(el=>el===document.activeElement),true);
 await launch.click();await panel.getByRole('textbox',{name:'Follow-up question'}).waitFor();
 await panel.getByRole('button',{name:'New chat'}).click();await panel.getByLabel('Saved conversations',{exact:true}).click();
 await panel.getByRole('navigation',{name:'Saved reports'}).getByRole('button',{name:'Build a report from that.'}).click();
 await panel.getByRole('textbox',{name:'Follow-up question'}).waitFor();
 for(const size of [{width:1440,height:1000},{width:1098,height:800},{width:768,height:1024}]){
  await page.setViewportSize(size);
  await page.waitForFunction(()=>{const el=document.querySelector('.executive-ally-panel[open]');if(!el)return false;const r=el.getBoundingClientRect();return r.right<=innerWidth+1&&r.bottom<=innerHeight+1;},null,{timeout:3000});
  const geometry=await panel.evaluate(el=>({width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,box:el.getBoundingClientRect().toJSON(),small:[...el.querySelectorAll('button,summary,input,select')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&e.getBoundingClientRect().height<43).map(e=>e.outerHTML)}));
  assert(geometry.overflow<=1,JSON.stringify(geometry));assert(geometry.box.right<=size.width+1&&geometry.box.bottom<=size.height+1,JSON.stringify(geometry));assert.deepEqual(geometry.small,[]);
  await page.screenshot({path:`${directory}/report-${size.width}.png`});
 }
 fixture.registry.grants.filter(g=>g.subjectId===subjects[0].id).forEach(g=>g.revoked=true);
 await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await panel.getByRole('alert').waitFor();
 assert.equal(await panel.getByText('Published census for this community.',{exact:true}).count(),0,'Revoked report disappears');
 assert.equal(await panel.locator('.ally-conversation-thread article').count(),0);
 assert.deepEqual(errors,[]);
 await writeFile(`${directory}/browser.json`,JSON.stringify({passed:true,realModel:false,checks:['question to report','follow-up','lost acknowledgement retry','saved history','fixed community despite URL','expanded report','44px controls at desktop/tablet','revocation clears content','no portfolio or share controls']}));
 console.log('PASS: director question, source-backed report, follow-up, history, retry, layout and revocation browser flow.');
}finally{await browser.close();await ui.close();await rm(root,{recursive:true,force:true});}
