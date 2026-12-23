// A zero-dependency local development server. Only dist/ is served.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.png':'image/png'};
const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||4173);
const manifest=JSON.parse(await fs.readFile(new URL('../SOURCE-MANIFEST.json',import.meta.url),'utf8'));
const allowed=new Set(Object.keys(manifest.files).filter(name=>name.startsWith('dist/')).map(name=>name.slice(5)));
const server=http.createServer(async(req,res)=>{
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
