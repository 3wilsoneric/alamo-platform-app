// A bounded navigation overlay: preserve the exact serving Platform UI and all server files.
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync, brotliCompressSync } from 'node:zlib';
const base = process.env.FLEET_DIRECTOR_BASE_IMAGE;
if (!/^pipelineprodacra6qdvl6ebenac\.azurecr\.io\/alamo-platform@sha256:[a-f0-9]{64}$/.test(base ?? '')) throw Error('Pin the current Platform image.');
const root = path.resolve('generated/fleet-director-release'), overlay = path.join(root,'overlay/dist');
await mkdir(root,{recursive:true});
const cid=execFileSync('docker',['create','--platform','linux/amd64',base],{encoding:'utf8'}).trim();
try { execFileSync('docker',['cp',`${cid}:/app/dist`,path.join(root,'baseline')]); }
finally { execFileSync('docker',['rm',cid]); }
const baseline=path.join(root,'baseline'), index=await readFile(path.join(baseline,'index.html'),'utf8');
const oldName=index.match(/src="\/assets\/(index-[\w-]+\.js)"/)?.[1];
if(!oldName) throw Error('Serving entry changed.');
const original=await readFile(path.join(baseline,'assets',oldName),'utf8');
const before='(0,K.jsx)(kc,{to:`/executive/licensing`,label:`Licensing`}),null';
const after='(0,K.jsx)(kc,{to:`/executive/licensing`,label:`Licensing`}),(0,K.jsx)(`a`,{href:`/fleet?workspace=executive`,className:`executive-director-header__link`,children:`Fleet`}),null';
if(original.split(before).length!==2)throw Error('Executive header changed; review source and serving bundle before patching.');
const updated=original.replace(before,after), hash=s=>createHash('sha256').update(s).digest('hex');
const nextName=`index-fleet-director-${hash(updated).slice(0,12)}.js`, changed=[];
async function stage(relative,bytes){const p=path.join(overlay,relative);await mkdir(path.dirname(p),{recursive:true});await writeFile(p,bytes);await writeFile(p+'.gz',gzipSync(bytes));await writeFile(p+'.br',brotliCompressSync(bytes));changed.push(relative);}
await stage('assets/'+nextName,updated);
async function entries(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory()){if(!['assets','poc','fleet'].includes(entry.name))await entries(file);}else if(entry.name.endsWith('.html')){const text=await readFile(file,'utf8');if(text.includes('/assets/'+oldName))await stage(path.relative(baseline,file),text.replaceAll('/assets/'+oldName,'/assets/'+nextName));}}}
await entries(baseline);
await writeFile(path.join(root,'Dockerfile'),`FROM ${base}\nCOPY --chown=node:node overlay/ /app/\n`);
await writeFile(path.join(root,'receipt.json'),JSON.stringify({base,oldName,nextName,before:hash(original),after:hash(updated),changed},null,2));
console.log(JSON.stringify({root,changed}));
