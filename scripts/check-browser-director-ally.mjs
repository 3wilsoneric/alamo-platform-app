import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, realpath, writeFile } from 'node:fs/promises';
import { dashboardResponse } from './fixtures/executive-community.mjs';
import { buildExecutiveDirectorIncidentsResponse } from '../server/executive-director-incidents.mjs';
import { LIC624_FORM_DEFINITION, LIC624_INCIDENT_TYPE_FIELDS, LIC624_NOTIFICATION_FIELDS } from '../shared/lic624-contracts.mjs';
let ui = null;
let origin = process.env.DIRECTOR_PREVIEW_ORIGIN;
if (!origin && process.env.DIRECTOR_RELEASE_ROOT) {
 const {startDirectorReleasePreview}=await import('./director-release-preview.mjs');
 ui=await startDirectorReleasePreview(process.env.DIRECTOR_RELEASE_ROOT);origin=ui.origin;
} else if (!origin) {
 const { createServer } = await import('vite');
 ui = await createServer({ server: { host:'127.0.0.1',port:0, fs:{allow:[process.cwd(),await realpath('node_modules')]} }, define: { 'import.meta.env.VITE_E2E_AUTH_BYPASS':JSON.stringify('true') } });
 await ui.listen();
 origin = ui.resolvedUrls.local[0].replace(/\/$/,'');
}
const directory='generated/director-dashboard-20261205';await mkdir(directory,{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const errors=[], requests=[];let denied=false, missing=false;
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',message=>{if(message.type()==='error' && !message.text().includes('403 (Forbidden)'))errors.push(message.text());});
 await page.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url());
  assert.equal(url.origin,origin,'This fixture must never call production or a model');
  if(!url.pathname.startsWith('/api/'))return route.continue();
  requests.push(url.pathname);assert.equal(request.method(),'GET');
  let body={};
  if(url.pathname.endsWith('/executive-director/dashboard')){
   assert.equal(url.searchParams.get('facilityId'),'337','URL parameters cannot change director scope');
   if(denied)return route.fulfill({status:403,contentType:'application/json',body:JSON.stringify({error:'Community access unavailable.'})});
   body=structuredClone(dashboardResponse);
   if(missing){body.dashboard.census=[];body.dashboard.medication=null;body.dashboard.incidentTrend=[];body.dashboard.admissions.status='unavailable';body.dashboard.admissions.cards=[];}
  } else if(url.pathname.endsWith('/executive-director/incidents'))body=buildExecutiveDirectorIncidentsResponse({snapshot:{generated_at:dashboardResponse.dashboard.generatedAt},reportsSummary:{toolContext:{tables:{incident_detail_history:dashboardResponse.dashboard.incidentDetails.map(d=>({id:d.id,facility_id:'337',resident_id:d.residentId,client_name:d.residentName,incident_date:d.date,category:d.category,location:d.location,injury_occurred:d.injuryOccurred,emergency_services_notified:d.policeCalled,sentinel_event:false,email_body:d.response}))}}}},{facilityId:'337'});
  else if(url.pathname.endsWith('/executive-director/bootstrap'))body={version:'executive-director-workspace-v1',facility:dashboardResponse.facility,dashboard:dashboardResponse.dashboard,intake:{summary:{total:0,drafts:0,ocrRequired:0,needsReview:0,readyToFile:0,filed:0,failed:0},submissions:[]},form:{...LIC624_FORM_DEFINITION,incidentTypes:LIC624_INCIDENT_TYPE_FIELDS.map(({key,label})=>({key,label})),notifications:LIC624_NOTIFICATION_FIELDS}};
  else if(url.pathname.endsWith('/licensing-intake/submissions'))body={version:'executive-director-intake-catalog-v1',facilityId:'337',submissions:[],filteredTotal:0,nextCursor:null};
  else if(url.pathname.includes('presentation'))body={allowed:false};
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
 });
 await page.goto(origin+'/executive/dashboard?facilityId=342');
 await page.locator('[data-daily-operating-summary=true]').waitFor({timeout:10000}).catch(async error=>{throw new Error(`${error.message}\n${JSON.stringify(errors)}\n${(await page.locator('body').innerText()).slice(0,1500)}`);});
 const launch=page.getByRole('button',{name:'Open community Ally'}),panel=page.getByRole('dialog',{name:'Community Ally'});
 assert.equal(await launch.evaluate(el=>document.activeElement===el),false,'Opening the page must not steal focus');
 await launch.click();await panel.locator('[data-director-ally-report=brief]').waitFor();
 assert.match(await panel.innerText(),/San Pablo/);
 assert.match(await panel.locator('.director-ally-brief').innerText(),/153[\s\S]*95[\s\S]*10,333[\s\S]*4/);
 assert.match(await panel.innerText(),/Oct 8/,'Retain the actual source date');
 assert.equal(await panel.locator('input,textarea').count(),0,'Do not offer a fake free-form AI input');
 assert.equal(await panel.getByRole('link',{name:'Fleet',exact:true}).getAttribute('href'),'/fleet?workspace=executive');
 await panel.getByRole('button',{name:'Census trend',exact:true}).click();
 await panel.getByRole('group',{name:'Community census from Ally'}).waitFor();
 await page.evaluate(()=>window.addEventListener('platform:director-navigation',event=>event.preventDefault(),{once:true}));
 await panel.getByRole('button',{name:'Census history',exact:true}).click();
 assert.equal(await panel.isVisible(),true,'Canceled navigation must keep Ally open');
 assert.equal(await page.locator('[data-executive-community-detail-modal=census]').count(),0);
 await panel.getByRole('button',{name:'Census history',exact:true}).click();
 const census=page.locator('[data-executive-community-detail-modal=census]');await census.waitFor();
 assert.equal(await panel.isVisible(),false);
 assert.equal(new URL(page.url()).searchParams.has('detail'),false,'Consume navigation once so refresh cannot reopen a closed detail');
 await page.getByRole('button',{name:/Close Census detail/}).click();await census.waitFor({state:'hidden'});
 await launch.click();await panel.getByRole('button',{name:'Incident activity',exact:true}).click();
 await panel.getByRole('button',{name:'Open client records',exact:true}).click();
 await page.locator('[data-executive-community-workspace=incidents]').waitFor();
 await page.getByRole('button',{name:'Back to overview',exact:true}).click();
 await launch.click();await panel.getByRole('button',{name:'New clients',exact:true}).click();
 const clients=panel.locator('.director-ally-clients');await clients.waitFor();assert.equal(await clients.locator('li').count(),4);
 const firstName=(await clients.locator('strong').first().innerText());
 await clients.locator('button').first().click();
 const admissions=page.locator('[data-executive-community-detail-modal=admissions]');await admissions.waitFor();assert.match(await admissions.innerText(),new RegExp(firstName));
 await page.getByRole('button',{name:/Close admissions detail/i}).click();
 await launch.click();await panel.getByRole('button',{name:'Community brief',exact:true}).click();
 await panel.locator('[data-director-ally-report=brief]').waitFor();
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:`${directory}/ally.png`,animations:'disabled'});
 await page.keyboard.press('Escape');await panel.waitFor({state:'hidden'});
 assert.equal(await launch.evaluate(el=>document.activeElement===el),true,'Escape returns focus to Ally');
 await page.screenshot({path:`${directory}/dashboard.png`,fullPage:true,animations:'disabled'});
 const sizes=[{width:1098,height:800},{width:768,height:1024},{width:390,height:844},{width:320,height:640}];
 for(const size of sizes){
  await page.setViewportSize(size);await launch.click();await panel.locator('[data-director-ally-report]').waitFor();
  await panel.getByRole('button',{name:'Census trend',exact:true}).click();
  const layout=await panel.evaluate(el=>{const b=el.getBoundingClientRect();return {left:b.left,right:b.right,bottom:b.bottom,height:innerHeight,width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,controls:[...el.querySelectorAll('button,a')].filter(e=>e.getClientRects().length).map(e=>({label:e.getAttribute('aria-label')||e.textContent?.trim(),w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}))};});
  assert.ok(layout.left>=0&&layout.right<=size.width+1&&layout.bottom<=size.height+1,JSON.stringify(layout));
  assert.ok(layout.overflow<=1,JSON.stringify(layout));
  assert.ok(layout.controls.every(c=>c.w>=43&&c.h>=43),JSON.stringify(layout.controls));
  await page.screenshot({path:`${directory}/ally-${size.width}.png`});
  await panel.getByRole('button',{name:'Close Ally'}).click();
 }
 await page.setViewportSize({width:1440,height:1000});
 missing=true;await launch.click();await panel.getByRole('button',{name:'Community brief'}).click();await panel.getByRole('button',{name:'Refresh community data'}).click();
 await page.waitForFunction(()=>document.querySelector('.director-ally-brief')?.textContent.includes('Pipeline unavailable'));
 const unavailable=await panel.locator('.director-ally-brief').innerText();assert.equal((unavailable.match(/—/g)||[]).length,4,'Missing data must not become zero');
 denied=true;await panel.getByRole('button',{name:'Refresh community data'}).click();await panel.getByRole('alert').waitFor();
 assert.equal(await panel.locator('[data-director-ally-report]').count(),0,'A denied refresh must remove retained report content');
 denied=false;missing=false;await panel.getByRole('button',{name:'Try again'}).click();await panel.locator('[data-director-ally-report]').waitFor();
 await panel.getByRole('button',{name:'Licensing',exact:true}).click();assert.equal(new URL(page.url()).pathname,'/executive/licensing');assert.equal(await panel.isVisible(),false);
 await page.locator('[data-licensing-register=true]').getByRole('heading',{name:'No reports yet',exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'New LIC 624',exact:true}).isEnabled(),true);
 assert.equal(requests.some(p=>p.startsWith('/api/agent')||p.includes('/reports')),false);
 assert.deepEqual(errors,[]);
 await writeFile(`${directory}/ally-check.json`,JSON.stringify({passed:true,checks:['source-scoped reads','direct brief values','census and incident charts','drilldown navigation','new-client selection','one-use detail links','focus return','1098/768/390/320 fit and touch targets','unavailable is not zero','denied refresh clears content','retry','no model calls or new grants']},null,2));
 console.log('PASS: director Ally quick views, scope, navigation, disclosure, focus, failure states and responsive controls');
} finally {await browser.close();await ui?.close();}
