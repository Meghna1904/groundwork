// Verify the archived source files and script/style links; no dependencies required.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'SOURCE-MANIFEST.json'),'utf8'));
const files=Object.keys(manifest.files);
let count=0;
for(const name of files){
  const actual=createHash('sha256').update(fs.readFileSync(path.join(root,name))).digest('hex');
  if(actual!==manifest.files[name])throw new Error('Source has changed: '+name);
  if(name.endsWith('.js')){
    const result=spawnSync(process.execPath,['--check',path.join(root,name)],{stdio:'inherit'});
    if(result.status!==0)throw new Error('Syntax check failed: '+name);
  }
  count++;
}
const html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
for(const [,name] of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g)){
  if(!files.includes('dist/'+name))throw new Error('Missing referenced asset: '+name);
}
const webManifest=JSON.parse(fs.readFileSync(path.join(root,'dist/manifest.webmanifest'),'utf8'));
for(const {src} of webManifest.icons){
  if(!files.includes('dist/'+src))throw new Error('Missing app icon: '+src);
}
console.log('PASS: '+count+' files with matching SHA-256 hashes, valid JavaScript syntax and local asset references.');
await import('./check-labs.mjs');

await import('./check-atlassian.mjs');
