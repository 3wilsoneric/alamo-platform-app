// Compile only the reviewed director components into the pinned serving module.
// Preserve the existing React root, identity, API readers and unrelated releases.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {gzipSync,brotliCompressSync} from 'node:zlib';
import ts from 'typescript';
import postcss from 'postcss';

const out=path.resolve('generated/director-dashboard-release-20261205');
const base=process.env.DIRECTOR_DASHBOARD_BASE_IMAGE;
assert.equal(base,'pipelineprodacra6qdvl6ebenac.azurecr.io/alamo-platform@sha256:e39a8c95302f6e58b1bca7f429da65e601039e72cafca552af6a6daf0dd86666','Re-review the native component bindings for a different image.');
const run=(command,args)=>execFileSync(command,args,{encoding:'utf8',maxBuffer:32*1024*1024});
const current=()=>run('az',['containerapp','show','-n','alamo-platform-prod-web','-g','alamo-data-rg','--query','properties.template.containers[0].image','-o','tsv']).trim();
assert.equal(current(),base,'Production changed.');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
await mkdir(out,{recursive:true});
await rm(path.join(out,'baseline'),{recursive:true,force:true});
const id=run('docker',['create','--platform','linux/amd64',base]).trim();
try{run('docker',['cp',`${id}:/app/dist`,path.join(out,'baseline')]);}finally{run('docker',['rm',id]);}
const baseline=path.join(out,'baseline');
const html=await readFile(path.join(baseline,'index.html'),'utf8');
assert.equal(sha(html),sha(run('curl',['-fsSL','https://www.alamoplatform.com/'])));
const oldName=html.match(/src="\/assets\/([^" ]+)"/)?.[1];
assert.equal(oldName,'index-fleet-director-fa4f6a98fe0a.js');
const original=await readFile(path.join(baseline,'assets',oldName),'utf8');
assert.equal(sha(original),sha(run('curl',['-fsSL',`https://www.alamoplatform.com/assets/${oldName}`])));
const tree=ts.createSourceFile('serving.js',original,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
const fn=name=>{const matches=tree.statements.filter(n=>ts.isFunctionDeclaration(n)&&n.name?.text===name);assert.equal(matches.length,1,name);return matches[0];};
const once=(text,before,after)=>{assert.equal(text.split(before).length,2,`Changed boundary: ${before.slice(0,80)}`);return text.replace(before,after);};
const owners={Oc:'data-executive-director-header',DE:'data-executive-community-dashboard',QT:'Client incident history could not be loaded.',au:'Refreshing your sign-in',qT:'Discard unsaved changes to this report?',uf:'/api/platform/executive-director/dashboard',Dc:'primaryFacilityId',cl:'data-ally-flight',lc:'p-ally-mark',Vn:'isDataRoute',iE:'executive-community-dialog-title',aE:'executive-community-workspace-title'};
for(const [name,marker] of Object.entries(owners))assert(fn(name).getText(tree).includes(marker),name);
const sourceHashes={};
async function source(file){const text=await readFile(file,'utf8');sourceHashes[file]=sha(text);return text;}
function compile(text){
 const parsed=ts.createSourceFile('source.tsx',text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 const clean=parsed.statements.filter(n=>!ts.isImportDeclaration(n)&&!ts.isTypeAliasDeclaration(n)&&!ts.isInterfaceDeclaration(n)).map(n=>n.getText(parsed)).join('\n').replace(/export default function /g,'function ').replace(/export function /g,'function ');
 const result=ts.transpileModule(clean,{compilerOptions:{target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.React,jsxFactory:'G.createElement',jsxFragmentFactory:'G.Fragment',module:ts.ModuleKind.None},reportDiagnostics:true});
 assert.equal(result.diagnostics?.length??0,0);assert(!result.outputText.includes('exports.'));return result.outputText;
}
// These two approved Lucide paths were not needed by the previous bundle.
async function icon(component,file){
 const raw=await source(`node_modules/lucide-react/dist/esm/icons/${file}.js`);
 const ast=ts.createSourceFile('icon.js',raw,99,true,ts.ScriptKind.JS);
 const declaration=ast.statements.filter(ts.isVariableStatement).flatMap(n=>[...n.declarationList.declarations]).find(n=>n.name.getText(ast)==='__iconNode');
 assert(declaration?.initializer,component);
 return `function ${component}({size=24,strokeWidth=2,...props}){return G.createElement('svg',{xmlns:'http://www.w3.org/2000/svg',width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true,...props},${declaration.initializer.getText(ast)}.map(([tag,attrs])=>G.createElement(tag,attrs)));}`;
}
const bindings=`const {useCallback,useEffect,useLayoutEffect,useRef,useState}=G;
const useMsal=i,useSearchParams=vi,useNavigate=Vn,Link=ui,NavLink=di;
const getAccountExecutiveDirectorAccess=Dc,isE2EAuthBypassEnabled=Ri;
const fetchExecutiveDirectorCommunityDashboard=uf,fetchExecutiveDirectorIncidents=pf;
const formatMonthLabel=gl,formatExecutiveDate=Sf,formatExecutiveNumber=xf,impendingAdmissionCards=eE,formatImpendingAdmissionDate=tE;
const ProgressModal=Dy,ExecutiveCommunityDetailModal=iE,ExecutiveCommunityWorkspace=aE,ExecutiveTrendChart=ZT,ExecutiveReferralStatusPill=wE;
const PlatformUserIdentity=Ts,PlatformWordmark=ca,usePresentationAccess=Rs,AllyMark=lc,openAlly=cc,OPEN_ALLY_EVENT=sc,useAllyTransition=cl;
const ArrowRight=g,Bell=k,ClipboardList=at,Pill=je,UsersRound=ke,RefreshCw=x,TrendingUp=Qe,X=Xe,Search=V;`;
let compiled=bindings+await icon('LayoutList','layout-list')+await icon('Monitor','monitor');
for(const file of ['src/features/executive/components/ExecutiveDirectorHeader.tsx','src/features/executive/components/ExecutiveIncidentClients.tsx','src/features/executive/pages/ExecutiveDirectorDashboardPage.tsx','src/features/executive/components/ExecutiveDirectorAlly.tsx']){
 compiled+='\n'+compile((await source(file)).replaceAll('import.meta.env.VITE_WORKFORCE_DEMO === "true"','false'));
}
const component=`const DirectorDashboardRelease=(()=>{${compiled}\nreturn {Header:ExecutiveDirectorHeader,Page:ExecutiveDirectorDashboardPage,Clients:ExecutiveIncidentClients,Ally:ExecutiveDirectorAlly};})();\n`;
const changes=[];
for(const [name,member] of [['Oc','Header'],['DE','Page'],['QT','Clients']]){const node=fn(name);changes.push({start:node.getStart(tree),end:node.end,text:`function ${name}(props){return G.createElement(DirectorDashboardRelease.${member},props);}`});}
const shell=fn('au');let shellText=shell.getText(tree);
shellText=once(shellText,'if(S&&!v.restrictedToAdmissions&&!y.restrictedToExecutive){','if(a)return G.createElement(G.Fragment,null,I,G.createElement(DirectorDashboardRelease.Ally,{key:w}));if(S&&!v.restrictedToAdmissions&&!y.restrictedToExecutive){');
shellText=once(shellText,'${a?`bg-[#f4f6f5]`:`bg-white`}','bg-white');
changes.push({start:shell.getStart(tree),end:shell.end,text:shellText});
// Mirror the canonical unsaved-edit guard for Ally's programmatic navigation.
await source('src/features/executive/pages/ExecutiveDirectorPage.tsx');
const licensing=fn('qT');let licensingText=licensing.getText(tree);
licensingText=once(licensingText,'return document.addEventListener(`click`,e,!0),()=>document.removeEventListener(`click`,e,!0)','const allyNav=event=>{const path=event.detail?.path;if(!path||new URL(path,window.location.href).pathname===window.location.pathname)return;if(!s.current&&!he&&(!de||window.confirm(`Discard unsaved changes to this report?`)))return;event.preventDefault();if(s.current||he)ue(UT)};return document.addEventListener(`click`,e,!0),window.addEventListener(`platform:director-navigation`,allyNav),()=>{document.removeEventListener(`click`,e,!0);window.removeEventListener(`platform:director-navigation`,allyNav)}');
changes.push({start:licensing.getStart(tree),end:licensing.end,text:licensingText});
let bundle=original;
for(const change of changes.sort((a,b)=>b.start-a.start))bundle=bundle.slice(0,change.start)+change.text+bundle.slice(change.end);
// Initialize the native component owner before the single existing app bootstrap.
bundle=once(bundle,'async function qj(){',component+'async function qj(){');
const parsed=ts.createSourceFile('candidate.js',bundle,99,true,ts.ScriptKind.JS);assert.equal(parsed.parseDiagnostics.length,0);
const newName=`index-director-dashboard-${sha(bundle).slice(0,12)}.js`;
const files={};await rm(path.join(out,'overlay'),{recursive:true,force:true});
async function stage(relative,text){const target=path.join(out,'overlay/dist',relative);await mkdir(path.dirname(target),{recursive:true});for(const [suffix,bytes] of [['',Buffer.from(text)],['.gz',gzipSync(text)],['.br',brotliCompressSync(text)]]){await writeFile(target+suffix,bytes);files[`dist/${relative}${suffix}`]=sha(bytes);}}
await stage(`assets/${newName}`,bundle);
let css='';for(const file of ['src/features/executive/executiveCommunity.css','src/features/executive/executiveHeader.css','src/features/executive/executiveDirectorAlly.css'])css+='\n'+await source(file);
const cssName=`assets/director-dashboard-${sha(css).slice(0,12)}.css`;await stage(cssName,css);
// Remove the prior versions of these two owned stylesheets; merely layering
// additions would retain deleted gradients, grid spans and obsolete selectors.
const oldCssName=html.match(/href="\/assets\/(index-[^" ]+\.css)"/)?.[1];assert(oldCssName);
const normalize=s=>s.replace(/\s|["']/g,'');
const owned=new Set();
for(const file of ['src/features/executive/executiveCommunity.css','src/features/executive/executiveHeader.css'])postcss.parse(run('git',['show',`38a147a:${file}`])).walkRules(rule=>postcss.list.comma(rule.selector).forEach(s=>owned.add(normalize(s))));
const mainCss=postcss.parse(await readFile(path.join(baseline,'assets',oldCssName),'utf8'));
let removedSelectors=0;
mainCss.walkRules(rule=>{const selectors=postcss.list.comma(rule.selector),keep=selectors.filter(s=>!owned.has(normalize(s)));removedSelectors+=selectors.length-keep.length;if(!keep.length)rule.remove();else if(keep.length!==selectors.length)rule.selector=keep.join(',');});
mainCss.walkAtRules(rule=>{if(rule.nodes&&!rule.nodes.length)rule.remove();});
assert(removedSelectors>100,'Old director stylesheet boundary changed.');
const mainText=mainCss.toString(),newCssName=`index-director-base-${sha(mainText).slice(0,12)}.css`;await stage(`assets/${newCssName}`,mainText);
for(const file of ['index.html','admissions/index.html','chat/index.html']){let page=await readFile(path.join(baseline,file),'utf8');page=once(page,`/assets/${oldName}`,`/assets/${newName}`);page=once(page,`/assets/${oldCssName}`,`/assets/${newCssName}`);page=once(page,'</head>',`<link rel="stylesheet" href="/${cssName}" /></head>`);await stage(file,page);}
await source('src/shared/layout/ProtectedAppShell.tsx');
assert.equal(current(),base,'Production changed during preparation.');
await writeFile(path.join(out,'Dockerfile'),`FROM ${base}\nCOPY --chown=node:node overlay/ /app/\n`);
await writeFile(path.join(out,'.dockerignore'),'*\n!Dockerfile\n!overlay/\n!overlay/**\n');
await writeFile(path.join(out,'receipt.json'),JSON.stringify({base,rollback:base,sourceCommit:run('git',['rev-parse','HEAD']).trim(),sourceHashes,oldName,newName,cssName,oldCssName,newCssName,removedSelectors,originalHash:sha(original),candidateHash:sha(bundle),files,changedFunctions:changes.map(c=>({originalHash:sha(original.slice(c.start,c.end)),replacementHash:sha(c.text),start:c.start,end:c.end})),boundary:'Only the director native components, their CSS, Licensing navigation guard and three HTML references. Existing React/auth/API owners, other app components and all server files remain.'},null,2));
console.log(JSON.stringify({out,newName,cssName,files:Object.keys(files).length}));
