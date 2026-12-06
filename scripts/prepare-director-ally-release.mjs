// Reuse the verified serving module's React, auth, transport and report renderer.
// This overlay changes only the director helper, preserving independent releases.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {gzipSync,brotliCompressSync} from 'node:zlib';
import ts from 'typescript';
const out=path.resolve('generated/director-ally-release-20261205');
const base='pipelineprodacra6qdvl6ebenac.azurecr.io/alamo-platform@sha256:6b7fb10f31277f6844aeea39f2707ebe31ead7f016ab101681fa5e66c39344f5';
const run=(cmd,args)=>execFileSync(cmd,args,{encoding:'utf8',maxBuffer:32*1024*1024});
const current=()=>run('az',['containerapp','show','-n','alamo-platform-prod-web','-g','alamo-data-rg','--query','properties.template.containers[0].image','-o','tsv']).trim();
assert.equal(current(),base,'Reconcile a newer production release first.');
const sha=b=>createHash('sha256').update(b).digest('hex');await mkdir(out,{recursive:true});
await rm(path.join(out,'baseline'),{recursive:true,force:true});
const id=run('docker',['create','--platform','linux/amd64',base]).trim();
try{run('docker',['cp',`${id}:/app/dist`,path.join(out,'baseline')]);}finally{run('docker',['rm',id]);}
const baseline=path.join(out,'baseline'),html=await readFile(path.join(baseline,'index.html'),'utf8');assert.equal(sha(html),sha(run('curl',['-fsSL','https://www.alamoplatform.com/'])));
const oldName=html.match(/src="\/assets\/([^" ]+)"/)?.[1];assert.equal(oldName,'index-director-dashboard-0d4511dc82ff.js');
const original=await readFile(path.join(baseline,'assets',oldName),'utf8');assert.equal(sha(original),sha(run('curl',['-fsSL',`https://www.alamoplatform.com/assets/${oldName}`])));
const sourceHashes={},files={};const source=async file=>{const text=await readFile(file,'utf8');sourceHashes[file]=sha(text);return text;};
function compile(text){const parsed=ts.createSourceFile('s.tsx',text,99,true,ts.ScriptKind.TSX);const clean=parsed.statements.filter(n=>!ts.isImportDeclaration(n)&&!ts.isInterfaceDeclaration(n)&&!ts.isTypeAliasDeclaration(n)).map(n=>n.getText(parsed)).join('\n').replace(/export default function /g,'function ');const result=ts.transpileModule(clean,{compilerOptions:{target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.React,jsxFactory:'G.createElement',jsxFragmentFactory:'G.Fragment',module:ts.ModuleKind.None},reportDiagnostics:true});assert.equal(result.diagnostics.length,0);return result.outputText;}
const parsed=ts.createSourceFile('live.js',original,99,true,ts.ScriptKind.JS);
const owners=parsed.statements.filter(n=>ts.isVariableStatement(n)&&n.getText(parsed).startsWith('const DirectorDashboardRelease='));assert.equal(owners.length,1);
let target;function visit(n){if(ts.isFunctionDeclaration(n)&&n.name?.text==='ExecutiveDirectorAlly'){assert(!target);target=n;}ts.forEachChild(n,visit);}visit(owners[0]);assert(target);
const bindings=`const {useEffect,useMemo,useRef,useState}=G;
const useMsal=i,useLocation=Rn,useEveryAgentAccess=Xs,usePlatformOwnerAccess=As,getAccountExecutiveDirectorAccess=Dc,isE2EAuthBypassEnabled=Ri;
const createAgentTransport=ic,createReportClient=Pl,reportRunning=Ml,reportStatus=Nl,useReportHistory=Il,reportParticipants=ac,formatDisplayDate=Al,ALAMO_FACILITIES=bc;
const ReportView=tu,AgentConversationHome=al,agentChatConfigured=tc,OPEN_ALLY_EVENT=sc,AllyMark=lc,useAllyTransition=cl;
const ArrowUp=ie,ArrowDown=D,History=qe,Pencil=P,X=Xe,Download=We,RefreshCw=x,Share2=et,Square=Ce,Maximize2=fe,Minimize2=le,MoreHorizontal=we;`;
let text=await source('src/features/agent/reports/ExecutiveAlly.tsx');assert.equal(text.split("import('./printReport')").length,2);assert(original.includes('printReport-Gdgx920O.js'));text=text.replace("import('./printReport')","import('./printReport-Gdgx920O.js')");
const viewSource=await source('src/features/agent/reports/ReportView.tsx');
const viewTree=ts.createSourceFile('view.tsx',viewSource,99,true,ts.ScriptKind.TSX);
const dataView=viewTree.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='DataView');assert(dataView);
const compiled=bindings+'\nconst reportColumnLabel=Vl,displayValue=Hl,SourceTable=Jl,ReportCalendar=$l;\n'+compile(dataView.getText(viewTree))+compile(text)+compile(await source('src/features/executive/components/ExecutiveDirectorAlly.tsx'));
const addition=`const DirectorAllyRelease=(()=>{${compiled}\nreturn {Ally:ExecutiveDirectorAlly,DataView};})();\n`;
let bundle=original.slice(0,target.getStart(parsed))+'function ExecutiveDirectorAlly(){return G.createElement(DirectorAllyRelease.Ally); }'+original.slice(target.end);
assert.equal(bundle.split('const DirectorDashboardRelease=').length,2);bundle=bundle.replace('const DirectorDashboardRelease=',addition+'const DirectorDashboardRelease=');
const oldDataView=parsed.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='eu');assert(oldDataView?.getText(parsed).includes('ally-report-trend-plot'));
assert.equal(bundle.split(oldDataView.getText(parsed)).length,2);
bundle=bundle.replace(oldDataView.getText(parsed),'function eu(props){return G.createElement(DirectorAllyRelease.DataView,props); }');
assert.equal(ts.createSourceFile('candidate.js',bundle,99,true,ts.ScriptKind.JS).parseDiagnostics.length,0);
const newName=`index-director-ally-${sha(bundle).slice(0,12)}.js`;
await rm(path.join(out,'overlay'),{recursive:true,force:true});
async function stage(relative,text){const dest=path.join(out,'overlay/dist',relative);await mkdir(path.dirname(dest),{recursive:true});for(const [suffix,bytes] of [['',Buffer.from(text)],['.gz',gzipSync(text)],['.br',brotliCompressSync(text)]]){await writeFile(dest+suffix,bytes);files[`dist/${relative}${suffix}`]=sha(bytes);}}
await stage(`assets/${newName}`,bundle);
let css='';for(const file of ['src/features/executive/executiveCommunity.css','src/features/executive/executiveHeader.css','src/features/executive/executiveDirectorAlly.css'])css+='\n'+await source(file);
const oldCssName='assets/director-dashboard-dc827c280769.css',cssName=`assets/director-dashboard-${sha(css).slice(0,12)}.css`;assert(html.includes(oldCssName));await stage(cssName,css);
for(const file of ['index.html','admissions/index.html','chat/index.html']){let page=await readFile(path.join(baseline,file),'utf8');assert(page.includes(oldName)&&page.includes(oldCssName));page=page.replace(oldName,newName).replace(oldCssName,cssName);await stage(file,page);}
assert.equal(current(),base);
await writeFile(path.join(out,'Dockerfile'),`FROM ${base}\nCOPY --chown=node:node overlay/ /app/\n`);await writeFile(path.join(out,'.dockerignore'),'*\n!Dockerfile\n!overlay/\n!overlay/**\n');
await writeFile(path.join(out,'receipt.json'),JSON.stringify({base,rollback:base,oldName,newName,oldCssName,cssName,sourceHashes,files,sourceCommit:run('git',['rev-parse','HEAD']).trim(),boundary:'Director report UI and verified time-axis rendering fix. Existing portfolio helper, engine, source authorization, runtime settings, dependencies and memberships are unchanged.'},null,2));
console.log(JSON.stringify({out,newName,cssName,files:Object.keys(files).length}));
