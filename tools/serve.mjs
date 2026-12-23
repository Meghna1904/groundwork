// Serve the manifest-listed course and optional same-origin sync API.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';

try{process.loadEnvFile(fileURLToPath(new URL('../.env.local',import.meta.url)));}
catch(error){if(error.code!=='ENOENT')throw error;}

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};
const host='127.0.0.1',port=Number(process.env.PORT||4173);
const manifest=JSON.parse(await fs.readFile(new URL('../SOURCE-MANIFEST.json',import.meta.url),'utf8'));
const allowed=new Set(Object.keys(manifest.files).filter(name=>name.startsWith('dist/')).map(name=>name.slice(5)));
const server=http.createServer(async(req,res)=>{
  if(req.url?.startsWith('/api/')){
    try{
      const {handleGroundworkApi}=await import('../server/web.mjs');
      const target=new URL(req.url,'http://'+req.headers.host);
      const options={method:req.method,headers:req.headers};
      if(!['GET','HEAD'].includes(req.method)){
        options.body=Readable.toWeb(req);
        options.duplex='half';
      }
      const response=await handleGroundworkApi(new Request(target,options));
      for(const [name,value] of response.headers)if(name!=='set-cookie')res.setHeader(name,value);
      const cookies=response.headers.getSetCookie();
      if(cookies.length)res.setHeader('Set-Cookie',cookies);
      res.writeHead(response.status);
      res.end(Buffer.from(await response.arrayBuffer()));
    }catch{res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end('{"error":"Sync is temporarily unavailable."}');}
    return;
  }
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  try{
    let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)||'index.html';
    if(!allowed.has(name)){res.writeHead(404);res.end('Not found');return;}
    const bytes=await fs.readFile(path.join(root,name));
    res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream','Content-Length':bytes.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    res.end(req.method==='HEAD'?undefined:bytes);
  }catch{res.writeHead(404);res.end('Not found');}
});
server.listen(port,host,()=>console.log('Groundwork is running at http://'+host+':'+server.address().port+'/'));
