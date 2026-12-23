// Render the pinned Snip frontend and capture screenshot fixtures with real DOM bounds.
// The original JavaScript runs against a disposable, loopback-only fixture server.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import vm from 'node:vm';

const browserPath = process.argv[2];
const projectBuilds = process.argv[3];
if (!browserPath || !globalThis.WebSocket) throw new Error('Usage: node tools/capture-snip-ui.mjs <chrome-or-edge-path> (Node 22+)');
const root = new URL('../dist/labs/',import.meta.url);
const source = vm.runInNewContext(await fs.readFile(new URL('snip-source.js',root),'utf8')+'\nsnipSource;');
const frontend = 'src/main/resources/static';
const assets = new Map([
  ['/', ['index.html','text/html']],
  ['/css/style.css', ['css/style.css','text/css']],
  ['/js/main.js', ['js/main.js','application/javascript']]
].map(([route,[file,type]]) => [route, {
  type:type+'; charset=utf-8',
  text:source.files.find(item => item.path===frontend+'/'+file).lines.join('\n')
}]));

const now = '2026-01-01T10:00:00';
const destination = 'https://example.org/docs';
const links = new Map();
let releaseCreation;
let releaseAnalytics;
let selectedProject;
const contentTypes={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.json':'application/json'};
async function classroomFrontend(request,response,target) {
  if(request.method==='POST' && target.pathname==='/api/predict/image'){
    request.resume();
    response.writeHead(200,{'Content-Type':'application/json'});
    response.end(JSON.stringify({verdict:'CLEAN',static_verdict:'CLEAN',dynamic_verdict:'CLEAN',details:['Classroom fixture · two clear example labels.']}));
    return;
  }
  if(request.method==='POST' && target.pathname==='/api/explain/image'){
    request.resume();
    response.writeHead(200,{'Content-Type':'application/json'});
    response.end(JSON.stringify({verdict:'CLEAN',confidence:78,method:'Grad-CAM',findings:['Classroom fixture. No inference was run for this capture.']}));
    return;
  }
  if(request.method!=='GET' || target.pathname.startsWith('/api/')){response.writeHead(404).end();return;}
  const root=path.resolve(projectBuilds,selectedProject,'frontend',selectedProject==='mood'?'build':'dist');
  const requested=path.resolve(root,'.'+target.pathname);
  const type=contentTypes[path.extname(requested)];
  if(requested!==root && !requested.startsWith(root+path.sep)){response.writeHead(404).end();return;}
  try{
    const bytes=await fs.readFile(type?requested:path.join(root,'index.html'));
    response.writeHead(200,{'Content-Type':type || 'text/html'});
    response.end(bytes);
  }catch{response.writeHead(404).end();}
}
const server = http.createServer(async (request,response) => {
  const target = new URL(request.url,'http://127.0.0.1');
  if(projectBuilds) return classroomFrontend(request,response,target);
  const asset = assets.get(target.pathname);
  if (request.method==='GET' && asset) {
    response.writeHead(200,{'Content-Type':asset.type});
    response.end(asset.text);
    return;
  }
  if (request.method==='POST' && target.pathname==='/api/shorten') {
    let body = '';
    for await (const chunk of request) body += chunk.toString();
    const {originalUrl,customAlias,expiry=null} = JSON.parse(body);
    const code = customAlias || 'ba';
    links.set(code,{originalUrl,createdAt:now,expiresAt:expiry,clickCount:1});
    await new Promise(resolve => { releaseCreation = resolve; });
    releaseCreation = undefined;
    response.writeHead(201,{'Content-Type':'application/json'});
    response.end(JSON.stringify({shortUrl:'http://localhost:8080/'+code,createdAt:now,expiry}));
    return;
  }
  const analytics = /^\/api\/analytics\/([a-zA-Z0-9]+)$/.exec(target.pathname);
  if (request.method==='GET' && analytics && links.has(analytics[1])) {
    await new Promise(resolve => { releaseAnalytics = resolve; });
    releaseAnalytics = undefined;
    response.writeHead(200,{'Content-Type':'application/json'});
    response.end(JSON.stringify(links.get(analytics[1])));
    return;
  }
  response.writeHead(404);
  response.end();
});

const tmp = await fs.realpath(os.tmpdir());
const profile = await fs.mkdtemp(path.join(tmp,'groundwork-snip-capture-'));
const profileResolved = await fs.realpath(profile);
const shots = new URL('screens/',root);
let chrome;
let socket;
let sequence = 0;
const pending = new Map();

function browserPort(child) {
  return new Promise((resolve,reject) => {
    let output = '';
    const timeout = setTimeout(() => reject(new Error('Chromium did not start: '+output.slice(-500))),15000);
    child.stderr.on('data', bytes => {
      output += bytes.toString();
      const match = /DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/.exec(output);
      if (match) { clearTimeout(timeout); resolve(match[1]); }
    });
    for (const event of ['exit','error']) child.once(event, () => {
      clearTimeout(timeout);
      reject(new Error('Chromium stopped: '+output.slice(-500)));
    });
  });
}

function command(method,params) {
  return new Promise((resolve,reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('Browser command timed out: '+method)); },10000);
    pending.set(id,{resolve,reject,timer});
    socket.send(JSON.stringify({id,method,params}));
  });
}

async function evaluate(expression) {
  const reply = await command('Runtime.evaluate',{expression,returnByValue:true,userGesture:true,awaitPromise:true});
  if (reply.exceptionDetails) throw new Error(reply.exceptionDetails.exception?.description || reply.exceptionDetails.text);
  return reply.result.value;
}

async function until(expression) {
  for (let i=0;i<80;i++) {
    if (await evaluate(expression)) return;
    await delay(50);
  }
  throw new Error('Page did not reach '+expression);
}

const selectors = {
  url:'#originalUrl', shorten:'#submit-btn', options:'#advanced-toggle', alias:'#customAlias',
  expiry:'#expiry', follow:'#shortUrlDisplay', copy:'#copy-btn', analyticsInput:'#analyticsCode',
  track:'#analytics-form button'
};
const frames = {};
const width = 820;
const fixtureViewport = height => command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
const input = (selector,value) => evaluate(`document.querySelector(${JSON.stringify(selector)}).value=${JSON.stringify(value)}`);
async function capture(id) {
  await fixtureViewport(535);
  const height = await evaluate('document.documentElement.scrollHeight');
  await fixtureViewport(height);
  await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))');
  const bounds = await evaluate(`(() => {
    const nodes = Object.entries(${JSON.stringify(selectors)});
    const boxes = {};
    for (const [key, selector] of nodes) {
      const node = document.querySelector(selector);
      const {x,y,width,height} = node.getBoundingClientRect();
      if (width && height && !node.disabled) boxes[key] = [x,y+scrollY,width,height].map(n => Math.round(n*10)/10);
    }
    return {height:document.documentElement.scrollHeight,boxes};
  })()`);
  const asset = 'labs/screens/'+id+'.png';
  const screenshot = await command('Page.captureScreenshot',{
    format:'png',captureBeyondViewport:false
  });
  await fs.writeFile(new URL(id+'.png',shots),Buffer.from(screenshot.data,'base64'));
  frames[id] = {asset,width,...bounds};
}

const visible = selector => `document.querySelector(${JSON.stringify(selector)})?.getClientRects().length`;
const hiddenToast = '!document.querySelector(".toast.show")';
async function prepare() {
  await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
  await until('document.readyState==="complete" && document.querySelector(".toast")');
}
async function submit(sending,created) {
  await click(selectors.shorten);
  await until('document.querySelector("#submit-btn")?.disabled');
  for (let i=0;i<80 && !releaseCreation;i++) await delay(50);
  assert.ok(releaseCreation,'The Snip frontend did not send POST /api/shorten.');
  await capture(sending);
  releaseCreation();
  await until(visible('#result-box'));
  await until(hiddenToast);
  await capture(created);
}

async function captureAdditional() {
  const metadata={};
  const selectors={
    mood:{
      onboard:'.landing-primary-button',today:'.landing-secondary-button',
      log:'.flow-checkin',tag:'.coach-tag-button:not(.is-active)',
      plan:'a[href="/plan"]',history:'a[href="/history"]'
    },
    stego:{analyze:'a[href="/analyze"]',xai:'a[href="/explain"]',file:'.file-drop-area',submit:'button[type="submit"]'}
  };
  async function open(route,ready){
    await command('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+route});
    await until(`location.pathname===${JSON.stringify(route)} && Boolean(document.querySelector(${JSON.stringify(ready)}))`);
  }
  async function snap(name){
    const dimensions={width:1050,height:['today','result','explained'].includes(name)?960:760};
    await command('Emulation.setDeviceMetricsOverride',{...dimensions,deviceScaleFactor:1,mobile:false});
    await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
    await evaluate('Promise.allSettled(document.getAnimations().filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished)).then(()=>true)');
    const boxes=await evaluate(`(() => {
      const boxes={};
      for(const [key,selector] of Object.entries(${JSON.stringify(selectors[selectedProject])})){
        for(const node of document.querySelectorAll(selector)){
          const {x,y,width,height}=node.getBoundingClientRect();
          if(width>0 && height>0 && x>=0 && y>=0 && x+width<=innerWidth && y+height<=innerHeight && !node.disabled){
            boxes[key]=[x,y,width,height].map(n=>Math.round(n*10)/10); break;
          }
        }
      }
      return boxes;
    })()`);
    const id=selectedProject+'-'+name;
    const screenshot=await command('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await fs.writeFile(new URL(id+'.png',shots),Buffer.from(screenshot.data,'base64'));
    metadata[selectedProject].frames[name]={asset:'labs/screens/'+id+'.png',...dimensions,boxes};
  }
  for(const [project,commit] of Object.entries({mood:'6ce4c31344550eddb98263724bdb8a30511af333',stego:'d66c6cf0b9ec6ce028ae185754e07ca13701a9c0'})){
    selectedProject=project;
    metadata[project]={commit,frames:{}};
    if(project==='mood'){
      await open('/','.landing-primary-button'); await snap('landing');
      await open('/onboarding','.onboarding-actions button'); await snap('onboarding');
      await open('/dashboard','.flow-checkin'); await snap('today');
      await open('/mood-cycle','.coach-tag-button'); await snap('mood');
      await click(selectors.mood.tag); await snap('mood-selected');
      await open('/plan','.plan-page'); await snap('plan');
      await open('/history','main h1'); await snap('history');
      continue;
    }
    const seedFile=()=>evaluate(`(() => {
      const png=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0ioAAAAASUVORK5CYII='),c=>c.charCodeAt(0));
      const dt=new DataTransfer();
      dt.items.add(new File([png],'lab-fixture.png',{type:'image/png'}));
      const input=document.querySelector('input[type=file]');
      input.files=dt.files;
      input.dispatchEvent(new Event('change',{bubbles:true}));
      return true;
    })()`);
    await open('/','a[href="/analyze"]'); await snap('dashboard');
    await open('/analyze','input[type=file]'); await snap('analyze');
    await seedFile(); await until('!document.querySelector("button[type=submit]").disabled'); await snap('selected');
    await click(selectors.stego.submit);
    await until('document.body.innerText.includes("Classroom fixture")'); await snap('result');
    await open('/explain','input[type=file]'); await seedFile(); await snap('explain');
    await click(selectors.stego.submit);
    await until('document.body.innerText.includes("78") || document.body.innerText.includes("Classroom fixture")');
    await snap('explained');
  }
  await fs.writeFile(new URL('project-screens.js',root),'// Generated screenshot frames for the additional Labs courses.\nconst extraLabScreens = '+JSON.stringify(metadata,null,2)+';\n');
  const media=Object.values(metadata).flatMap(project=>Object.values(project.frames).map(frame=>frame.asset));
  await fs.writeFile(new URL('project-offline-media.json',root),JSON.stringify(media,null,2)+'\n');
  console.log('Captured '+media.length+' MoodTracker and StegoGuard frontend states.');
}

try {
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  chrome = spawn(browserPath,['--headless=new','--disable-gpu','--disable-background-networking',
    '--disable-extensions','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true});
  const port = await browserPort(chrome);
  const targets = await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  const tab = targets.find(target => target.type==='page' && target.url==='about:blank');
  assert.ok(tab);
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await once(socket,'open');
  socket.addEventListener('message',event => {
    const {id,result,error} = JSON.parse(event.data);
    const entry = pending.get(id);
    if (!entry) return;
    pending.delete(id);
    clearTimeout(entry.timer);
    if (error) entry.reject(new Error(error.message));
    else entry.resolve(result);
  });
  await command('Page.enable');
  await command('Network.enable');
  await command('Network.setBlockedURLs',{urls:['https://*','http://localhost:*']});
  await fixtureViewport(535);
  await command('Emulation.setTimezoneOverride',{timezoneId:'UTC'});
  // Freeze decorative movement and use a test clipboard. The checked-in HTML and JS are served verbatim.
  await command('Page.addScriptToEvaluateOnNewDocument',{source:`
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.fixtureClipboard=value;}}});
    document.addEventListener('DOMContentLoaded',()=>{
      const sheet=document.createElement('style');
      sheet.textContent='.shape{animation-play-state:paused}.glass-panel:hover{transform:none}.toast{transition:none}';
      document.head.append(sheet);
    });`});
  await fs.mkdir(shots,{recursive:true});
  if(projectBuilds){
    await captureAdditional();
  }else{

  await prepare();
  await capture('home');
  await input(selectors.url,destination);
  await capture('filled');
  await submit('sending','created');
  await click(selectors.copy);
  await until('window.fixtureClipboard==="http://localhost:8080/ba" && document.querySelector("#copy-btn").textContent==="Copied!"');
  await capture('copied');
  await until('document.querySelector("#copy-btn").textContent==="Copy"');
  await until(hiddenToast);
  await input(selectors.analyticsInput,'ba');
  await capture('analytics-ready');
  await click(selectors.track);
  await until('document.querySelector("#analytics-form button")?.disabled');
  for (let i=0;i<80 && !releaseAnalytics;i++) await delay(50);
  assert.ok(releaseAnalytics,'The Snip frontend did not send the analytics request.');
  await capture('analytics-sending');
  releaseAnalytics();
  await until(visible('#analytics-result'));
  await until(hiddenToast);
  await capture('analytics-result');

  await prepare();
  await click(selectors.options);
  await input(selectors.url,destination);
  await input(selectors.alias,'Docs');
  await input(selectors.expiry,'2026-01-01T10:01');
  await capture('advanced');
  await submit('sending-alias','created-alias');
  await click(selectors.copy);
  await until('window.fixtureClipboard==="http://localhost:8080/Docs"');
  await capture('copied-alias');

  const metadata = {commit:source.commit, frames};
  await fs.writeFile(new URL('snip-screen-assets.js',root),'// Generated by tools/capture-snip-ui.mjs.\nconst snipScreenAssets = '+JSON.stringify(metadata,null,2)+';\n');
  await fs.writeFile(new URL('snip-offline-media.json',root),JSON.stringify(Object.values(frames).map(frame=>frame.asset),null,2)+'\n');
  console.log('Captured '+Object.keys(frames).length+' Snip states from '+source.commit.slice(0,12)+'.');
  }
  const media = [];
  for (const name of ['snip-offline-media.json','project-offline-media.json']) {
    try { media.push(...JSON.parse(await fs.readFile(new URL(name,root),'utf8'))); }
    catch (error) { if (error.code!=='ENOENT') throw error; }
  }
  await fs.writeFile(new URL('offline-media.json',root),JSON.stringify(media,null,2)+'\n');
} finally {
  socket?.close();
  releaseCreation?.();
  releaseAnalytics?.();
  server.close();
  if (chrome?.pid && chrome.exitCode===null && chrome.signalCode===null) {
    chrome.kill();
    await once(chrome,'exit');
  }
  if (path.dirname(profileResolved)===tmp && path.basename(profileResolved).startsWith('groundwork-snip-capture-')) {
    await fs.rm(profileResolved,{recursive:true,force:true,maxRetries:5}).catch(()=>{});
  }
}
