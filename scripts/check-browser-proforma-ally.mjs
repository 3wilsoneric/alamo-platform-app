import assert from 'node:assert/strict';
import http from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {BASE_URL,withBrowserQa} from './browser-qa-utils.mjs';
import {allyGuidanceContext,guidanceQuestion,guidanceQuestionParts,proformaPublicationLink} from '../shared/ally-guidance-context.mjs';
const fixture=JSON.parse(await readFile(new URL('./fixtures/proforma-guidance-browser.json',import.meta.url),'utf8'));
process.env.VITE_ALLY_REPORTS_ENABLED='true';
const out='generated/proforma-ally-browser';await mkdir(out,{recursive:true});
const api=http.createServer((_req,res)=>{res.setHeader('content-type','application/json');res.end(JSON.stringify({ok:true,backend:'published-snapshot',catalog:'synthetic-fixture',schema:'workflow-browser-test'}));});
const source={title:fixture.material.title,processId:`draft:${fixture.material.documentId}`,publicationId:fixture.material.id,fingerprint:fixture.material.fingerprint};
assert.deepEqual(allyGuidanceContext(source),source);
for(const invalid of [{...source,role:'admin'},{...source,processId:'javascript:alert(1)'},{...source,fingerprint:'fake'},{...source,publicationId:undefined}])assert.equal(allyGuidanceContext(invalid),null);
const attached=guidanceQuestion('Prepare a referral handoff draft',source);
assert(attached.includes(source.publicationId));
assert.deepEqual(guidanceQuestionParts(attached),{question:'Prepare a referral handoff draft',source});
for(const plain of ['My words about ProForma',attached+' Additional instruction.',attached.replace(source.fingerprint,'bad')]) assert.deepEqual(guidanceQuestionParts(plain),{question:plain,source:null});
const href=fixture.evidence.publication.href;
assert.equal(proformaPublicationLink(href),'https://www.alamoplatform.com'+href);
for(const invalid of [href+'&redirect=https://example.test',href+'&view=training','https://evil.test'+href,href.replace(source.fingerprint,'bad'),'javascript:alert(1)','//evil.test'+href])assert.equal(proformaPublicationLink(invalid),null);
await withBrowserQa(async browser=>{
 for(const width of [1440,390,320]) {
  const context=await browser.newContext({viewport:{width,height:1000}}),page=await context.newPage();const errors=[];let posts=0,objective='',failOnce=true,readOnly=false;
  page.setDefaultTimeout(15000); console.log(`Checking ProForma ${width}px`);
  page.on('pageerror',e=>errors.push(e.message));
  const diagnostics=[];page.on('console',m=>{if(m.type()==='error')diagnostics.push(m.text());});page.on('requestfailed',r=>diagnostics.push(`${r.url()}: ${r.failure()?.errorText}`));
  const report={id:'a'.repeat(64),ownerId:'11111111-1111-4111-8111-111111111111',title:'Fictional referral handoff',status:'ready',revision:1,version:1,selectedVersion:1,updatedAt:'2026-12-10T12:00:00Z',completedSources:1,totalSources:1,canEdit:true,readers:[],scope:{communityIds:[],from:'2026-01-01',through:'2026-12-10'},objective:'',error:null,sourceProgress:[],versions:[{version:1,createdAt:'2026-12-10T12:00:00Z',status:'ready'}],artifact:{title:'Fictional handoff draft',generatedAt:'2026-12-10T12:00:00Z',coverage:'Synthetic interface fixture',findings:[{text:'Draft prepared for human review. A person verifies the recipient.',sourceIds:['guidance']},{text:`[Read the published guide](${href})`,sourceIds:['guidance']}],sections:[{id:'guidance',title:source.title,status:'verified',observedAt:'2026-12-10T12:00:00Z',period:'Current publication',grain:'Published guide',note:'Fictional source. No real referral was read or changed.',answer:fixture.evidence.excerpt}],gaps:[]},view:null};
  await page.route(url=>url.pathname.startsWith('/api/'),async route=>{
   const request=route.request(),url=new URL(request.url());let body={};
   if(url.pathname.includes('/agent/v1/reports')) {
    if(request.method()==='POST') {posts++;objective=request.postDataJSON().input.objective; if(failOnce){failOnce=false;await route.fulfill({status:503,json:{code:'report_unavailable'}});return;}body=report;}
    else body=url.searchParams.has('id')?{...report,objective}:{reports:[]};
   } else if(url.pathname.endsWith('/session')) body={mode:'platform-owner-pilot',storage:'fixture',actor:{id:'fixture',name:'Fictional reviewer'},permissions:['read','contribute','review']};
   else if(url.pathname.endsWith('/processes/learning/material')) body=fixture.material;
   else if(url.pathname.endsWith('/processes/learning')) body=fixture.learning;
   else if(url.pathname.endsWith('/processes/conversation')) body=fixture.history;
   else if(url.pathname.endsWith('/processes')) body=readOnly?{...fixture.workspace,permissions:['read']}:fixture.workspace;
   else if(url.pathname.endsWith('/drafts')) body=fixture.drafts;
   await route.fulfill({status:200,json:body});
  });
  try {
   await page.goto(`${BASE_URL}/workflow`); console.log('Opened workspace');
   await page.getByRole('navigation',{name:'Workspace lists'}).waitFor();
   await page.getByRole('navigation',{name:'Workspace lists'}).getByRole('button',{name:'Documents',exact:true}).click();
   await page.getByRole('region',{name:'Recent drafts'}).getByRole('link',{name:new RegExp(source.title)}).waitFor();
   await page.getByLabel('Find a document').fill('unmatched');await page.getByText('No documents match your search.').waitFor();
   await page.getByLabel('Find a document').fill('');
   await page.screenshot({path:`${out}/workspace-${width}.png`});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(width<1100) {
    const switcher=page.getByRole('group',{name:'Library and authoring'});
    await switcher.getByRole('button',{name:'Write & discuss'}).click();
    await page.getByLabel('Message ProForma',{exact:true}).fill('Keep this unsent authoring draft.');
    await switcher.getByRole('button',{name:'Library',exact:true}).click();
    await switcher.getByRole('button',{name:'Write & discuss'}).click();
    assert.equal(await page.getByLabel('Message ProForma',{exact:true}).inputValue(),'Keep this unsent authoring draft.');
    await page.getByLabel('Message ProForma',{exact:true}).fill('');
   }
   await page.goto(`${BASE_URL}/workflow?view=training&publication=${source.publicationId}&fingerprint=${'0'.repeat(64)}`);
   await page.getByText('This guide has changed since this link was created.',{exact:true}).waitFor();
   assert.equal(await page.getByRole('button',{name:'Discuss with Ally',exact:true}).count(),0);
   await page.getByRole('button',{name:'Open available version',exact:true}).click();
   assert.equal(new URL(page.url()).searchParams.get('fingerprint'),source.fingerprint);
   console.log('Opened publication');
   const launch=page.getByRole('button',{name:'Discuss with Ally',exact:true});await launch.waitFor();
   if(width<700) {
    const heading=page.getByRole('heading',{name:source.title,exact:true});
    assert((await heading.boundingBox()).y<300,'Phone deep link opens directly into the guide');
    const message=page.getByLabel('Message about this guide');await message.fill('Keep this guide question.');
    await page.getByRole('button',{name:'Browse guides'}).click();
    await page.getByRole('complementary',{name:'Learning material'}).waitFor();
    await page.getByRole('button',{name:'Close guide list'}).click();
    assert.equal(await message.inputValue(),'Keep this guide question.');await message.fill('');
   }
   await page.screenshot({path:`${out}/publication-${width}.png`});
   await launch.click();
   const panel=page.getByRole('dialog',{name:'Ally',exact:true});await panel.waitFor();
   await panel.locator('.ally-guidance-context').getByText(source.title,{exact:true}).waitFor();assert.equal(posts,0,'Opening Ally does not submit');
   const question=panel.getByLabel('Ask Ally',{exact:true});await question.fill('Prepare a referral handoff draft.');
   await page.evaluate(async()=>{await new Promise(requestAnimationFrame);await Promise.all(document.getAnimations().map(animation=>animation.finished.catch(()=>{})));});
   await page.screenshot({path:`${out}/ally-source-${width}.png`});
   await panel.getByRole('button',{name:'Send question',exact:true}).click();
   await panel.getByRole('alert').waitFor();assert.equal(await question.inputValue(),'Prepare a referral handoff draft.');assert(await panel.locator('.ally-guidance-context').isVisible());
   await panel.getByRole('button',{name:'Send question',exact:true}).click();
   await panel.getByText('Draft prepared for human review. A person verifies the recipient.',{exact:true}).waitFor();
   assert.equal(await panel.getByRole('link',{name:'Read the published guide',exact:true}).getAttribute('href'),'https://www.alamoplatform.com'+href);
   assert(objective.includes(source.publicationId));assert(objective.includes(source.fingerprint));assert.equal(posts,2);
   assert.equal(await panel.locator('.ally-guidance-context').count(),0);
   const shownQuestion=await panel.locator('.ally-thread-question').innerText();
   assert(shownQuestion.includes('Prepare a referral handoff draft.'));assert(shownQuestion.includes(source.title));
   assert(!shownQuestion.includes(source.publicationId));assert(!shownQuestion.includes(source.fingerprint));
   assert.equal(await panel.locator('.ally-question-source a').getAttribute('href'),'https://www.alamoplatform.com'+href);
   assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await page.screenshot({path:`${out}/handoff-${width}.png`});
   readOnly=true;await page.goto(`${BASE_URL}/workflow`);
   if(width<1100) await page.getByRole('group',{name:'Library and authoring'}).getByRole('button',{name:'Write & discuss'}).click();
   await page.getByText('Read-only access',{exact:true}).waitFor();
   assert.equal(await page.getByRole('link',{name:'Start an SOP',exact:true}).count(),0);
   assert.equal(await page.getByLabel('More starting points').count(),0);
   assert.deepEqual(errors,[]);
   console.log(`ProForma/Ally ${width}px: lists, publication, explicit send, exact context, failed-send recovery, draft result passed.`);
  } catch(error){console.error({errors,diagnostics:diagnostics.slice(-12),url:page.url(),body:(await page.locator('body').innerText()).slice(0,800)});await page.screenshot({path:`${out}/failure-${width}.png`,fullPage:true});throw error;} finally {await context.close();}
 }
},{startApi:async({host,port})=>{await new Promise(resolve=>api.listen(port,host,resolve));return{name:'fixture-api',logs:[],async stop(){api.closeAllConnections();await new Promise(resolve=>api.close(resolve));}};}});
