// Test-only loopback server. Never packaged: sign-in is bypassed in memory so
// browser suites can exercise the pinned production code with invented records.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
export async function startDirectorReleasePreview(root, port=0) {
 const directory=path.resolve(root),receipt=JSON.parse(await readFile(path.join(directory,'receipt.json')));
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
 const server=createServer(async(req,res)=>{
  try {
   let name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\//,'');
   if(!path.extname(name))name='index.html';
   assert(!name.split('/').includes('..'));
   let bytes;try{bytes=await readFile(path.join(directory,'overlay/dist',name));}catch{bytes=await readFile(path.join(directory,'baseline',name));}
   if(receipt.files['dist/'+name])assert.equal(createHash('sha256').update(bytes).digest('hex'),receipt.files['dist/'+name]);
   if(name==='assets/'+receipt.newName){
    const source=bytes.toString(),guard='Ri=[`localhost`,`127.0.0.1`,`::1`].includes(window.location.hostname)&&!1';
    assert.equal(source.split(guard).length,2);
    assert.equal(source.split('export{tu as t};').length,2);
    let fixture=source.replace(guard,guard.slice(0,-1)+'0').replace('export{tu as t};','export{tu as t,G as __qaReact,ut as __qaReactDOM,RT as __qaLicensingBatch};');
    if(source.includes('const DirectorAllyRelease=')){
      const local='rc=nc(window.location.hostname)&&!1';
      if(fixture.split(local).length!==2||fixture.split('function ic(e){let t=$s,').length!==2)throw Error('Agent fixture boundary changed');
      fixture=fixture.replace(local,'rc=nc(window.location.hostname)&&!0').replace('function ic(e){let t=$s,','function ic(e){let t=window.location.origin,');
    }
    bytes=Buffer.from(fixture);
   }
   res.writeHead(200,{'content-type':types[path.extname(name)]??'application/octet-stream','cache-control':'no-store'});res.end(bytes);
  }catch(error){res.writeHead(404);res.end('Fixture resource unavailable');console.error(error.message);}
 });
 await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve));
 return {origin:`http://127.0.0.1:${server.address().port}`,close:()=>new Promise(resolve=>server.close(resolve))};
}
