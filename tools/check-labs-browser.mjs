// Run with Node 22+ and the path to a local Chromium or Chrome executable.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';

const browserPath = process.argv[2];
if (!browserPath || !globalThis.WebSocket) throw new Error('Usage: node tools/check-labs-browser.mjs <chrome-path> (Node 22+)');
const tmp = await fs.realpath(os.tmpdir());
const profile = await fs.mkdtemp(path.join(tmp,'groundwork-labs-check-'));
const server = spawn(process.execPath,[fileURLToPath(new URL('./serve.mjs',import.meta.url))],{
  env:{...process.env,PORT:'0'}, windowsHide:true
});
let chrome;
let socket;

function capturePort(child,stream,pattern) {
  let output = '';
  return new Promise((resolve,reject)=>{
    const deadline=setTimeout(()=>reject(new Error('Service did not start: '+output.slice(-800))),15000);
    child[stream].on('data',bytes=>{
      output+=bytes.toString();
      const match=pattern.exec(output);
      if(match){clearTimeout(deadline);resolve(match[1]);}
    });
    child.on('error',error=>{clearTimeout(deadline);reject(error);});
    child.on('exit',code=>{clearTimeout(deadline);reject(new Error('Service exited '+code+': '+output.slice(-800)));});
  });
}

try {
  const port = await capturePort(server,'stdout',/127\.0\.0\.1:(\d+)/);
  chrome = spawn(browserPath,['--headless=new','--disable-gpu','--disable-background-networking',
    '--disable-extensions','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true});
  const browserPort = await capturePort(chrome,'stderr',/127\.0\.0\.1:(\d+)/);
  const targets = await (await fetch('http://127.0.0.1:'+browserPort+'/json/list')).json();
  const page = targets.find(target=>target.type==='page' && target.url==='about:blank');
  assert.ok(page,'No isolated browser test tab was found.');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await once(socket,'open');
  const pending = new Map(), failures = [];
  let sequence = 0;
  socket.addEventListener('message',event=>{
    const message=JSON.parse(event.data);
    if (message.method==='Runtime.exceptionThrown') failures.push(message.params.exceptionDetails);
    if (message.method==='Page.javascriptDialogOpening') void cdp('Page.handleJavaScriptDialog',{accept:true});
    if (pending.has(message.id)) {
      const {resolve,reject,timer}=pending.get(message.id);
      pending.delete(message.id);
      clearTimeout(timer);
      if(message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
  });
  function cdp(method,params) {
    return new Promise((resolve,reject)=>{
      const id=++sequence;
      const timer=setTimeout(()=>{pending.delete(id);reject(new Error('Browser command timed out: '+method));},10000);
      pending.set(id,{resolve,reject,timer});
      socket.send(JSON.stringify({id,method,params}));
    });
  }
  async function evaluate(expression) {
    const {result,exceptionDetails}=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
    if(exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
    return result.value;
  }
  async function until(expression) {
    for(let attempt=0;attempt<60;attempt++){
      if(await evaluate(expression)) return;
      await delay(80);
    }
    throw new Error('Page did not reach: '+expression+' at '+await evaluate('location.href'));
  }
  const select = selector=>`document.querySelector(${JSON.stringify(selector)})`;
  const click = selector=>evaluate(`${select(selector)}.click()`);
  const text = selector=>evaluate(`${select(selector)}?.textContent`);
  const setValue = (selector,value)=>evaluate(`(() => {const el=${select(selector)};el.value=${JSON.stringify(value)};el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const route = async hash=>{
    await evaluate('location.hash='+JSON.stringify(hash));
    await until(`location.hash===${JSON.stringify(hash)} && document.querySelector('.labs-content')`);
  };
  const base = 'http://127.0.0.1:'+port+'/';
  await cdp('Runtime.enable');
  await cdp('Page.enable');
  await cdp('DOM.enable');
  await cdp('Network.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1360,height:920,deviceScaleFactor:1,mobile:false});
  await cdp('Network.setBlockedURLs',{urls:['*/labs/labs-ui.js']});
  await cdp('Page.navigate',{url:base});
  await until('document.querySelector("#notes")');
  await click('[data-view="labs"]');
  await until('document.querySelector("#retryLabs")');
  await click('[data-view="study"]');
  await until('document.querySelector("#notes")');
  await cdp('Network.setBlockedURLs',{urls:[]});
  const legacy = {
    current:'runtime',
    notes:{runtime:'Legacy browser note'},
    checks:{runtime:[true]},
    masteryV2:{runtime:{0:true}},
    projectDone:{'snip:0':true},
    dsaSolved:{'dsa-arrays-hash-1':true}
  };
  await evaluate(`localStorage.setItem("groundwork-java17-v2",${JSON.stringify(JSON.stringify(legacy))})`);
  await cdp('Page.reload');
  await until('document.querySelector("#notes")?.value==="Legacy browser note"');
  await click('[data-view="labs"]');
  await until('document.querySelector(".labs-catalog")');
  await click('.labs-project-card a');
  await until('document.querySelector(".labs-roadmap")');
  assert.match(await text('.labs-hero'),/Snip/);
  await click('.labs-hero-actions [href$="/website/open"]');
  await until('document.querySelector(".labs-website-image img")?.naturalWidth===820');
  assert.match(await text('.labs-website-step'),/GET \//);
  await click('[data-hotspot="url"]');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/filled.png")');
  await click('[data-hotspot="shorten"]');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/sending.png")');
  assert.match(await text('.labs-website-step'),/POST \/api\/shorten/);
  for (let i=0;i<8;i++) await click('.labs-website-trace [data-action="next"]');
  assert.match(await text('.labs-website-step h3'),/displays the short link/);
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/created.png")');
  await click('[data-hotspot="follow"]');
  await until('document.querySelector(".labs-website-trace h2")?.textContent==="Open the generated short link"');
  await click('.labs-website-trace [data-action="next"]');
  assert.match(await text('.labs-website-step'),/GET url:ba/);
  await click('[data-hotspot="analyticsInput"]');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/analytics-ready.png")');
  await click('[data-hotspot="track"]');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/analytics-sending.png")');
  for (let i=0;i<3;i++) await click('.labs-website-trace [data-action="next"]');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/analytics-result.png")');
  assert.match(await text('.labs-website-step'),/Total Clicks: 1/);
  await route('#labs/snip/flows/create');
  await until('document.querySelector(".labs-flow-detail h2")?.textContent==="Send JSON"');
  await click('[data-action="next"]');
  assert.equal(await text('.labs-flow-detail h2'),'Validate and charge the client');
  await click('[data-action="play"]');
  await until('document.querySelector(".labs-flow-detail h2")?.textContent==="Enter the service transaction"');
  await click('[data-action="play"]');
  await click('.labs-flow-detail .labs-ref');
  await until('document.querySelector("[data-code-line][aria-current]")?.dataset.codeLine==="37"');
  await click('[data-action="read"]');
  await click('.labs-mastery-details summary');
  await click('[data-check="0"]');
  await setValue('[data-note]','Transaction begins here');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("groundwork-labs-v1:snip")).topics["service.36"].note'),'Transaction begins here');
  await route('#labs/snip/lesson/persistence');
  await until(`document.querySelector('[href="#lesson/jpa-tx"]')`);
  await click('[href="#lesson/jpa-tx"]');
  await until('active==="jpa-tx" && view==="study"');
  assert.match(await text('#main h1'),/Transactional/);
  await route('#labs/snip/playground');
  await until('document.querySelector("[data-form=simulate]")');
  await click('[data-form="simulate"] button');
  assert.match(await text('.labs-sim-results [role="status"]'),/HTTP 201[\s\S]*\/ba/);
  await setValue('[data-control="sim-route"]','redirect');
  await setValue('[name="code"]','ba');
  await click('[data-form="simulate"] button');
  assert.match(await text('.labs-sim-results [role="status"]'),/HTTP 302[\s\S]*Location/);
  await setValue('[data-control="sim-route"]','analytics');
  await click('[data-form="simulate"] button');
  assert.match(await text('.labs-sim-results [role="status"]'),/"clickCount": 1/);
  await click('[data-form="experiment"] button');
  assert.ok(await evaluate('[...document.querySelectorAll(".labs-panel [role=status]")].some(node=>node.textContent==="Code ba")'));
  await route('#labs/snip/debug');
  await until('document.querySelector("[data-form=challenge]")');
  await click('[data-form="challenge"] [value="ba"]');
  await click('[data-form="challenge"] button');
  assert.match(await text('.labs-feedback'),/^Correct/);
  await route('#labs/snip/rebuild');
  await until('document.querySelector("[data-action=hint]")');
  await click('[data-action="hint"]');
  await click('[data-action="solution"]');
  assert.match(await text('.labs-feedback'),/Compare your implementation/);
  await click('[data-action="milestone"]');
  await route('#labs/snip/interview');
  await until('document.querySelector("[data-control=question]")?.options.length===154');
  await click('[data-action="mock"]');
  await setValue('[name="answer"]','Shorten a destination URL, store the code in PostgreSQL, and return a 302 with Location on GET.');
  await click('[data-form="assess"] button');
  assert.match(await text('.labs-interview-answer'),/Technical answer/);
  assert.match(await text('.labs-feedback'),/Source terms you mentioned/);
  await click('[data-action="question-next"]');
  await until('document.querySelector(".labs-counter")?.textContent.includes("Question 2")');
  await route('#labs/snip/revision');
  await until('document.querySelector("[data-action=reveal-card]")');
  await click('[data-action="reveal-card"]');
  await click('[data-action="rate-card"][data-value="3"]');
  assert.ok(await evaluate('JSON.parse(localStorage.getItem("groundwork-labs-v1:snip")).reviews.startup.due>Date.now()'));
  await click('[data-view="progress"]');
  await until('document.querySelector(".labs-dashboard-row")');
  await click('.labs-dashboard-row');
  await until('document.querySelector("[data-control=import]")');
  await cdp('Page.setDownloadBehavior',{behavior:'allow',downloadPath:profile});
  await click('[data-action="export"]');
  const exportPath = path.join(profile,'groundwork-labs-snip-progress.json');
  let exported;
  for (let attempt=0;attempt<60 && !exported;attempt++) {
    try { exported = JSON.parse(await fs.readFile(exportPath,'utf8')); }
    catch(error) { if (error.code!=='ENOENT') throw error; await delay(80); }
  }
  assert.equal(exported?.project,'snip');
  assert.equal(exported.progress.topics['service.36'].note,'Transaction begins here');
  const backup = await evaluate('JSON.parse(localStorage.getItem("groundwork-labs-v1:snip"))');
  backup.topics['service.36'].note = 'Restored fixture note';
  const version = await evaluate('labsProjects[0].source.commit');
  const backupPath = path.join(profile,'fixture-backup.json');
  await fs.writeFile(backupPath,JSON.stringify({format:'groundwork-labs-progress-v1',source:version,project:'snip',progress:backup}));
  const {root:{nodeId}} = await cdp('DOM.getDocument');
  const input = await cdp('DOM.querySelector',{nodeId,selector:'[data-control=import]'});
  await cdp('DOM.setFileInputFiles',{nodeId:input.nodeId,files:[backupPath]});
  await until('document.querySelector(".labs-feedback")?.textContent==="Project progress restored."');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("groundwork-java17-v2")).notes.runtime'),'Legacy browser note');
  await click('[data-view="projects"]');
  await click('[data-project="snip"]');
  await until(`document.querySelector('.project-brief a[href^="#labs"]')`);
  await click('.project-brief a[href^="#labs"]');
  await until('document.querySelector(".labs-roadmap")');
  await route('#labs/snip/mastery');
  await until('document.querySelector("[data-control=import]")');
  await cdp('Page.reload');
  await until('document.querySelector("[data-control=import]")');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("groundwork-labs-v1:snip")).topics["service.36"].note'),'Restored fixture note');
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await route('#labs/snip/source/browser/47');
  await until('document.querySelector("[data-code-line][aria-current]")?.dataset.codeLine==="47"');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  const beforeTheme = await evaluate('document.documentElement.dataset.theme');
  await click('#themeToggle');
  assert.equal(await evaluate('document.documentElement.dataset.theme'),beforeTheme==='dark' ? 'light' : 'dark');
  if (beforeTheme==='dark') await click('#themeToggle');
  await click('#offlineDownload');
  await until('document.querySelector("#offlineStatus")?.textContent==="Ready for offline study"');
  await until('navigator.serviceWorker.controller');
  await cdp('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  const beforeOffline = await evaluate('performance.timeOrigin');
  await cdp('Page.reload');
  await until(`performance.timeOrigin!==${beforeOffline} && document.querySelector("[data-code-line][aria-current]")?.dataset.codeLine==="47"`);
  await route('#labs/snip/website/open');
  await until('document.querySelector(".labs-website-image img")?.naturalWidth===820');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  // The new navigation and its assets must also work in the downloaded course.
  const project = '#project-atlassian-2029';
  const projectRoute = async (path, selector) => {
    const hash = project + path;
    await evaluate('location.hash=' + JSON.stringify(hash));
    await until(`location.hash===${JSON.stringify(hash)} && ${select(selector)}`);
  };
  await click('[data-view="atlassian"]');
  await until('document.querySelector(".atl-hero")');
  assert.match(await text('.atl-hero'), /Project Atlassian 2029/);
  assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  await projectRoute('/companies/atlassian', '.atl-content .atl-grid');
  assert.match(await text('.atl-content'), /60-minute systems design/);
  await projectRoute('/roadmap', '#atl-mode');
  await setValue('#atl-mode', 'busy');
  await projectRoute('', '#atl-log');
  assert.match(await text('.atl-content'), /20–30 minutes/);
  await setValue('#atl-log input', '25');
  await click('#atl-log button');
  assert.match(await text('.atl-content'), /25 min/);
  await projectRoute('/labs', '#atl-lab-controls');
  for (const action of ['strategy', 'commit', 'crash', 'commit', 'ack']) {
    await click('[data-lab-action="' + action + '"]');
  }
  assert.match(await text('#atl-lab-controls [role=status]'), /broker records the offset/);
  await projectRoute('/labs/quorum', '#atl-quorum');
  await click('#atl-quorum button');
  assert.match(await text('#atl-votes'), /2 \/ 3 required votes/);
  await setValue('#atl-quorum [name="side"]', 'right');
  await click('#atl-quorum button');
  assert.match(await text('#atl-votes'), /3 \/ 3 required votes. Elected/);
  await setValue('#atl-quorum [name="log"]', 'stale');
  await click('#atl-quorum button');
  assert.match(await text('#atl-votes'), /1 \/ 3 required votes/);
  await projectRoute('/interviews/review', '#atl-mock-start');
  assert.doesNotMatch(await text('.atl-content'), /Changing anyMatch to allMatch/);
  await click('#atl-mock-start button');
  await evaluate(`(() => {
    const answer = document.querySelector('#atl-mock-response');
    answer.value = 'A mixed citation list passes. Require a nonempty list containing only permitted IDs.';
    answer.dispatchEvent(new Event('input', {bubbles:true}));
  })()`);
  await click('#atl-mock-submit button');
  assert.match(await text('.atl-content'), /Compare against the rubric/);
  assert.match(await text('.atl-content'), /Changing anyMatch to allMatch/);
  await setValue('[data-mock-score]', '3');
  await projectRoute('/interviews', '.atl-content details');
  assert.match(await text('.atl-content summary'), /3\/4/);
  await evaluate('location.hash="#lesson/atl-ai-output"');
  await until('document.querySelector("#atl-evidence-form") && active==="atl-ai-output"');
  await click('#nextStep');
  assert.match(await text('#frameTitle'), /Check summary/);
  await setValue('#atl-evidence-form textarea', 'I reviewed an empty-list regression with a failing test.');
  await click('#atl-evidence-form button');
  assert.match(await text('#atl-evidence-count'), /1\/4/);
  await cdp('Page.reload');
  await until('document.querySelector("#atl-evidence-form") && active==="atl-ai-output"');
  assert.match(await evaluate('document.querySelector("#atl-evidence-form textarea").value'), /empty-list regression/);
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("groundwork-java17-v2")).notes.runtime'), 'Legacy browser note');
  assert.ok(await evaluate(`(() => {
    const saved = JSON.parse(localStorage.getItem("groundwork-java17-v2"));
    return saved.checks.runtime[0] && saved.masteryV2.runtime[0] && saved.projectDone["snip:0"] && saved.dsaSolved["dsa-arrays-hash-1"];
  })()`));
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("groundwork-labs-v1:snip")).topics["service.36"].note'), 'Restored fixture note');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  console.log('PASS: Atlassian mobile and offline navigation, verified company guidance, study modes and logs, simulation, mock answer gate and history, lesson trace and saved evidence.');
  await evaluate('location.hash="#lesson/dsa-arrays-hash"');
  await until('document.querySelector("#dsa-prefix-walkthrough")');
  assert.match(await text('[data-prefix-output]'), /= 9/);
  await setValue('[data-prefix-right]', '0');
  assert.match(await text('[data-prefix-output]'), /bounds are reversed/);
  await projectRoute('/interviews', '.atl-content details');
  assert.equal(await evaluate('document.querySelectorAll(".atl-content .atl-grid a").length'), 10);
  await projectRoute('/radar', '#atl-radar');
  await setValue('#atl-radar [name="title"]', 'Fixture curriculum change');
  await setValue('#atl-radar [name="url"]', 'https://www.atlassian.com/company/careers');
  await setValue('#atl-radar [name="published"]', '2026-01-01');
  await setValue('#atl-radar [name="reason"]', 'Practice evidence review.');
  await click('#atl-radar button');
  assert.match(await text('.atl-entry-list'), /Fixture curriculum change/);
  const atlTheme = await evaluate('document.documentElement.dataset.theme');
  await click('#themeToggle');
  assert.notEqual(await evaluate('document.documentElement.dataset.theme'), atlTheme);
  assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  assert.equal(failures.length,0,JSON.stringify(failures));
  console.log('PASS: legacy progress, screenshot clicks and their execution traces, Labs flows, source and mastery, prerequisite links, simulator, debugging, rebuild, interview, revision, backup, mobile, dark mode and offline screenshots.');
} finally {
  socket?.close();
  for (const child of [chrome,server].filter(Boolean)) {
    if (child.exitCode===null && child.signalCode===null && child.pid) {
      child.kill();
      await once(child,'exit');
    }
  }
  const resolved = await fs.realpath(profile);
  if (path.dirname(resolved)===tmp && path.basename(resolved).startsWith('groundwork-labs-check-')) {
    await fs.rm(resolved,{recursive:true,force:true,maxRetries:5}).catch(()=>{});
  }
}
