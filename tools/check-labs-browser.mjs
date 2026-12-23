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
const startServer = (port='0') => spawn(process.execPath,[fileURLToPath(new URL('./serve.mjs',import.meta.url))],{
  env:{...process.env,PORT:port,GROUNDWORK_DISABLE_SYNC:'1'}, windowsHide:true
});
let server = startServer();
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
  async function until(expression, attempts=60) {
    for(let attempt=0;attempt<attempts;attempt++){
      if(await evaluate(expression)) return;
      await delay(80);
    }
    throw new Error('Page did not reach: '+expression+' at '+await evaluate('location.href'));
  }
  const select = selector=>`document.querySelector(${JSON.stringify(selector)})`;
  const click = selector=>evaluate(`${select(selector)}.click()`);
  const text = selector=>evaluate(`${select(selector)}?.textContent`);
  const setValue = (selector,value)=>evaluate(`(() => {const el=${select(selector)};el.value=${JSON.stringify(value)};el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const typeInput = (selector,value)=>evaluate(`(() => {const el=${select(selector)};el.value=${JSON.stringify(value)};el.dispatchEvent(new Event('input',{bubbles:true}));})()`);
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
  await until('document.querySelector("#workspaceTitle")');
  await click('[data-view="labs"]');
  await until('document.querySelector("#retryLabs")');
  await click('[data-view="study"]');
  await until('document.querySelector("#notes")');
  await cdp('Network.setBlockedURLs',{urls:[]});
  const legacy = {current:'runtime',notes:{runtime:'Legacy browser note'}};
  await evaluate(`localStorage.setItem("groundwork-java17-v2",${JSON.stringify(JSON.stringify(legacy))})`);
  await cdp('Page.reload');
  await until('document.querySelector("#notes")?.value==="Legacy browser note"');
  await click('#saveLesson');
  await click('.tab[data-view="project-2029"]');
  await until('document.querySelectorAll("[data-career-company]").length===9');
  await typeInput('#careerSearch','OpenAI');
  assert.equal(await evaluate('document.querySelectorAll("[data-career-company]:not([hidden])").length'),1);
  await typeInput('#careerSearch','');
  await click('[data-career-company="atlassian"] h3 a');
  await until('document.querySelector("#companyCurriculum") && location.hash==="#project-2029/company/atlassian"');
  await click('#companyCurriculum > summary');
  await setValue('#careerTopic','15');
  await click('[data-career-lesson="prod-redis-keys"] h3 a');
  await until('location.hash==="#lesson/prod-redis-keys/from/atlassian" && document.querySelector("#completeLesson")');
  await click('#completeLesson');
  assert.equal(await evaluate('document.querySelector("#completeLesson").getAttribute("aria-pressed")'),'true');
  await evaluate('location.hash="#project-atlassian-2029/companies/intuit"');
  await until('location.hash==="#project-2029/company/intuit"&&document.querySelector("#careerCompletion")');
  await click('#companyCurriculum > summary');
  await setValue('#careerCompletion','complete');
  assert.match(await text('[data-career-lesson="prod-redis-keys"] .career-status'),/Completed/);
  await evaluate('location.hash="#lesson/test-junit"');
  await until('location.hash==="#lesson/test-junit"&&document.querySelector("#completeLesson")?.getAttribute("aria-pressed")==="false"');
  await click('#completeLesson');
  await evaluate('location.hash="#project-2029/company/openai"');
  await until('document.querySelector("#companyCurriculum")');
  const stopped=once(server,'exit');
  server.kill();
  await stopped;
  server=startServer(port);
  assert.equal(await capturePort(server,'stdout',/127\.0\.0\.1:(\d+)/),port);
  await cdp('Page.reload');
  await until('document.querySelector("#careerCompletion")');
  await click('#companyCurriculum > summary');
  await setValue('#careerCompletion','complete');
  assert.match(await text('[data-career-lesson="test-junit"] .career-status'),/Completed/);
  assert.match(await text('[data-career-lesson="prod-redis-keys"] .career-status'),/Completed/);
  assert.equal(await evaluate('state.atlassian2029.lastCompany'),'openai');
  await evaluate('state.lessonCompletion["test-junit"]=Date.now()-86400000-100;save()');
  await click('[data-career-lesson="test-junit"] a[href="#review/company/openai/card/test-junit"]');
  await until('document.querySelector("#reviewAttempt")');
  await typeInput('#reviewAttempt','I can describe setup but forgot the difference between the two assertions.');
  await click('#revealCard');
  await click('[data-rating="0"]');
  assert.ok(await evaluate('lessonCompleted(state,"test-junit") && state.reviews["test-junit"].attempts.at(-1).rating===0 && state.reviews["test-junit"].due>Date.now()'));
  assert.ok(await evaluate('!learningReviewEligible(state,"test-junit",Date.now())'));
  await evaluate(`state.reviews["test-junit"].due=Date.now()-100;save();location.hash="#review/scheduled";`);
  await until('document.querySelector("[data-recall-queue=test-junit]")');
  assert.equal(await evaluate('document.querySelectorAll("[data-recall-queue=test-junit]").length'),1);
  assert.match(await text('[data-recall-queue="test-junit"]'),/Atlassian.*Intuit.*OpenAI/);
  await evaluate(`state.reviews["test-junit"].due=Date.now()+86400000;save();location.hash="#project-2029/interviews/dsa/atlassian";`);
  await until('document.querySelector("#atl-mock-start button")');
  await click('#atl-mock-start button');
  await typeInput('#atl-mock-response','Atlassian-specific draft.');
  await evaluate('location.hash="#project-2029/interviews/dsa/intuit"');
  await until('document.querySelector("#atl-mock-start button")');
  await click('#atl-mock-start button');
  await typeInput('#atl-mock-response','Separate Intuit draft.');
  await evaluate('location.hash="#project-2029/interviews/dsa/atlassian"');
  await until('document.querySelector("#atl-mock-response")?.value==="Atlassian-specific draft."');
  await evaluate('location.hash="#project-2029/company/atlassian"');
  await until('document.querySelector("#careerCaseResult")');
  await evaluate('document.querySelector("#careerCaseEvidence").closest("details").open=true');
  await typeInput('#careerCaseResult','Replay the update twice and verify one audit entry.');
  await evaluate('document.querySelector("#careerCaseEvidence").requestSubmit()');
  assert.ok(await evaluate('state.atlassian2029.companyCases.atlassian.text.startsWith("Replay") && !state.atlassian2029.companyCases.intuit'));
  await cdp('Emulation.setDeviceMetricsOverride',{width:360,height:820,deviceScaleFactor:1,mobile:true});
  assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  await click('.career-breadcrumb a[href="#project-2029"]');
  await until('document.querySelectorAll("[data-career-company]").length===9');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  await cdp('Emulation.setDeviceMetricsOverride',{width:1360,height:920,deviceScaleFactor:1,mobile:false});
  await click('[data-view="home"]');
  await until('document.querySelector("#workspaceTitle")');
  await click('[data-workspace-list="saved"]');
  assert.ok(await evaluate('document.querySelector("#workspaceLessonList a[href=\\\"#lesson/runtime\\\"]")'));
  await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"k",ctrlKey:true,bubbles:true,cancelable:true}))');
  await until('document.querySelector("#siteSearch")?.open');
  await click('[data-search-kind="lesson"]');
  await evaluate(`(() => {
    const input = document.querySelector("#siteSearchInput");
    input.value = "Raft election";
    input.dispatchEvent(new Event("input",{bubbles:true}));
    input.focus();
    input.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true}));
  })()`);
  await until('location.hash==="#lesson/atl-raft-quorum" && document.querySelector("#atl-evidence-form")');
  await click('.jump a[href$="/mastery"]');
  await until('location.hash==="#lesson/atl-raft-quorum/mastery"');
  await cdp('Page.reload');
  await until('document.activeElement?.id==="mastery"');
  await evaluate('location.hash="#project-atlassian-2029/interviews"');
  await until('document.querySelector(".atl-content")?.textContent.includes("Mock history")');
  await cdp('Emulation.setDeviceMetricsOverride',{width:360,height:780,deviceScaleFactor:1,mobile:true});
  assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
  await click('[data-view="home"]');
  await until('document.querySelector("#workspaceTitle")');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
  assert.ok(await evaluate('(() => {const tabs=document.querySelector(".tabs"); return tabs.scrollWidth<=tabs.clientWidth+1;})()'));
  await click('#siteSearchOpen');
  await click('[data-search-kind="question"]');
  await typeInput('#siteSearchInput','Raft');
  await until('document.querySelector("#siteSearchResults a[href=\\"#interview/iq-16-unique-2\\"]")');
  assert.doesNotMatch(await text('#siteSearchResults'),/pull request draft/i);
  await click('#siteSearchResults a[href="#interview/iq-16-unique-2"]');
  await until('document.activeElement?.id==="iqPrompt"');
  assert.match(await text('#iqPrompt'),/five-member cluster/);
  assert.ok(await evaluate('(() => {const r=document.querySelector("#iqPrompt").getBoundingClientRect();return r.top>0 && r.bottom<=innerHeight;})()'));
  await click('#iqReveal');
  assert.equal(await evaluate('document.activeElement.id'),'iqReveal');
  await click('.tab[data-view="interview"]');
  await until('document.querySelector("#iqNextPage")?.disabled===false');
  assert.equal(await evaluate('document.querySelectorAll("#iqList [data-iq-question]").length'),32);
  await click('#iqNextPage');
  assert.match(await text('.iq-position'),/QUESTION 33 /);
  await click('#siteSearchOpen');
  await click('[data-search-kind="lesson"]');
  await typeInput('#siteSearchInput','atomic deduplication');
  await until('document.querySelector("#siteSearchResults a[href=\\"#lesson/prod-event-reliability\\"]")');
  await click('#siteSearchClose');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1360,height:920,deviceScaleFactor:1,mobile:false});
  await evaluate(`(() => {
    state.reviews["sql-select"]={due:Date.now()-5000};
    save();
    location.hash="#project-atlassian-2029";
  })()`);
  await until('document.querySelector("#atl-next")?.textContent===byId["sql-select"].title');
  const resumeBeforeRecall = await evaluate('state.current');
  await click('#atl-next');
  await until('location.hash==="#review/scheduled/sql-select" && document.activeElement?.id==="reviewPrompt"');
  assert.equal(await evaluate('state.current'),resumeBeforeRecall);
  assert.equal(await evaluate('Boolean(state.visited["sql-select"])'),false);
  await cdp('Page.reload');
  await until('document.activeElement?.id==="reviewPrompt" && reviewIds[reviewIndex]==="sql-select"');
  await click('#reviewStudyAnswer');
  assert.equal(await evaluate('document.querySelectorAll("[data-rating]").length'),0);
  await evaluate('location.hash="#review/card/sql-select"');
  await until('document.activeElement?.id==="reviewPrompt"&&document.querySelector("#reviewAttempt")');
  await typeInput('#reviewAttempt','SELECT returns the columns for the rows that match the filter.');
  await click('#revealCard');
  assert.equal(await evaluate('document.querySelectorAll("[data-rating]").length'),0);
  await evaluate('state.reviews["sql-select"].viewedAt=Date.now()-2*86400000;state.reviews["sql-select"].due=Date.now()-100;save();');
  await cdp('Page.reload');
  await until('document.activeElement?.id==="reviewPrompt"&&document.querySelector("#reviewAttempt")');
  await typeInput('#reviewAttempt','SELECT returns the columns for the rows that match the filter.');
  await click('#revealCard');
  assert.equal(await evaluate('document.activeElement.id'),'reviewAnswer');
  await click('[data-rating="3"]');
  assert.equal(await evaluate('document.activeElement.id'),'reviewPrompt');
  await evaluate('location.hash="#project-atlassian-2029/interviews/dsa"');
  await until('document.querySelector("#atl-mock-start button")');
  await click('#atl-mock-start button');
  await typeInput('#atl-mock-response','Saved practice draft');
  await click('#atl-mock-discard');
  await until('document.activeElement?.closest("#atl-mock-start") && atlData().mock===null');
  await click('[data-view="labs"]');
  await until('document.querySelector(".labs-catalog")');
  await click('.labs-project-card a[href$="/snip/overview"]');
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
  await route('#labs/moodtracker/website/open');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/mood-landing.png")');
  await click('[data-hotspot="today"]');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/mood-today.png")');
  await click('[data-hotspot="log"]');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/mood-mood.png")');
  await click('[data-hotspot="tag"]');
  await until('document.querySelector(".labs-website-trace .labs-tag")?.textContent==="Browser storage"');
  await click('.labs-website-trace [data-action="next"]');
  assert.match(await text('.labs-website-step'),/localStorage\.setItem/);
  await click('.labs-website-step .labs-ref');
  await until('document.querySelector(".labs-code-header")?.textContent.includes("CoachContext.tsx")');
  await route('#labs/stegoguard/website/open');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/stego-dashboard.png")');
  await click('[data-hotspot="analyze"]');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/stego-analyze.png")');
  await click('[data-hotspot="file"]');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/stego-selected.png")');
  await click('[data-hotspot="submit"]');
  await until('document.querySelector(".labs-website-trace .labs-tag")?.textContent==="POST /api/predict/image"');
  for(let i=0;i<4;i++) await click('.labs-website-trace [data-action="next"]');
  await until('document.querySelector(".labs-website-image img")?.getAttribute("src").endsWith("/stego-result.png")');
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
  await until('document.querySelector("[data-project=snip]")');
  await click('[data-project="snip"]');
  await until(`document.querySelector('.project-brief a[href^="#labs"]')`);
  await click('.project-brief a[href^="#labs"]');
  await until('document.querySelector(".labs-roadmap")');
  await route('#labs/snip/mastery');
  await until('document.querySelector("[data-control=import]")');
  await cdp('Page.reload');
  await until('document.querySelector("[data-control=import]")');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("groundwork-labs-v1:snip")).topics["service.36"].note'),'Restored fixture note');
  await click('[data-view="progress"]');
  await until('document.querySelector("#progressBackupFile")');
  const courseExport = await evaluate(`(async () => {
    let captured;
    const takeBlob=URL.createObjectURL;
    const activate=HTMLAnchorElement.prototype.click;
    try {
      URL.createObjectURL=blob=>{captured=blob;return takeBlob(blob);};
      HTMLAnchorElement.prototype.click=()=>{};
      document.querySelector("#exportProgress").click();
    } finally {
      URL.createObjectURL=takeBlob;
      HTMLAnchorElement.prototype.click=activate;
    }
    return readProgressBackup(JSON.parse(await captured.text()));
  })()`);
  assert.ok(courseExport.progress.lessonCompletion['prod-redis-keys']);
  assert.ok(courseExport.progress.atlassian2029.companyCases.atlassian);
  assert.ok(courseExport.progress.atlassian2029.companyMocks['intuit:dsa']);
  const courseBackupPath = path.join(profile,'groundwork-course-test.json');
  const courseBackup = {
    format: 'groundwork-progress-v1', theme: null,
    progress: {
      current: 'runtime', notes: {runtime: 'Restored course note'},
      savedLessons: {runtime: true}, recentLessons: ['runtime'], lessonCompletion: {runtime: 1},
      reviews: {runtime: {viewedAt: 1, studiedAt: 1}},
      atlassian2029: {
        mode: 'busy', lastCompany: 'intuit', evidence: {runtime: {'0': 'Verified with a Java test'}},
        attempts: [{id:'fixture',round:'dsa',response:'Practice answer',mode:'AI-free',submittedAt:1,score:0}]
      }
    }
  };
  const chooseCourseBackup = async backup => {
    await fs.writeFile(courseBackupPath,JSON.stringify(backup));
    const {root} = await cdp('DOM.getDocument');
    const {nodeId} = await cdp('DOM.querySelector',{nodeId:root.nodeId,selector:'#progressBackupFile'});
    await cdp('DOM.setFileInputFiles',{nodeId,files:[courseBackupPath]});
  };
  await chooseCourseBackup({...courseBackup,progress:{...courseBackup.progress,notes:[]}});
  await until('document.querySelector("#progressBackupStatus")?.textContent.includes("Unsupported progress field")');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("groundwork-java17-v2")).notes.runtime'),'Legacy browser note');
  const invalidScoreBackup=structuredClone(courseBackup);
  invalidScoreBackup.progress.atlassian2029.attempts[0].score='invalid';
  await chooseCourseBackup(invalidScoreBackup);
  await until('document.querySelector("#progressBackupStatus")?.textContent.includes("Unsupported progress field: atlassian2029")');
  assert.equal(await evaluate('document.querySelector("#progressBackupConfirm").hidden'),true);
  await chooseCourseBackup(courseBackup);
  await until('document.querySelector("#progressBackupConfirm")?.hidden===false');
  await click('#restoreProgress');
  await until('document.querySelector("#progressBackupFile") && JSON.parse(localStorage.getItem("groundwork-java17-v2"))?.notes.runtime==="Restored course note"');
  assert.ok(await evaluate('lessonCompleted(state,"runtime") && state.atlassian2029.lastCompany==="intuit"'));
  const firstRestore=await evaluate('localStorage.getItem(progressKey(STORE))');
  await chooseCourseBackup(courseBackup);
  await until('document.querySelector("#progressBackupConfirm")?.hidden===false');
  const beforeRepeatedRestore=await evaluate('performance.timeOrigin');
  await click('#restoreProgress');
  await until(`performance.timeOrigin!==${beforeRepeatedRestore} && document.querySelector("#progressBackupFile")`);
  assert.equal(await evaluate('localStorage.getItem(progressKey(STORE))'),firstRestore);
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("groundwork-labs-v1:snip")).topics["service.36"].note'),'Restored fixture note');
  await click('[data-view="study"]');
  await until('document.querySelector("#notes")?.value==="Restored course note"');
  assert.match(await text('#atl-evidence-count'),/1\/4/);
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await route('#labs/snip/source/browser/47');
  await until('document.querySelector("[data-code-line][aria-current]")?.dataset.codeLine==="47"');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  const beforeTheme = await evaluate('document.documentElement.dataset.theme');
  await click('#themeToggle');
  assert.equal(await evaluate('document.documentElement.dataset.theme'),beforeTheme==='dark' ? 'light' : 'dark');
  if (beforeTheme==='dark') await click('#themeToggle');
  await click('#offlineDownload');
  try {
    await until('["Ready for offline study","Download failed. Check your connection and try again."].includes(document.querySelector("#offlineStatus")?.textContent)',250);
  } catch (error) {
    const status=await evaluate(`(async()=>{
      const registration=await navigator.serviceWorker.getRegistration();
      const entries=await Promise.all((await caches.keys()).map(async key=>[key,(await (await caches.open(key)).keys()).length]));
      return {text:document.querySelector('#offlineStatus')?.textContent,
        active:registration?.active?.state,installing:registration?.installing?.state,entries};
    })()`);
    throw new Error('Offline setup stalled: '+JSON.stringify(status),{cause:error});
  }
  assert.equal(await text('#offlineStatus'),'Ready for offline study');
  await until('navigator.serviceWorker.controller');
  await cdp('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  const beforeOffline = await evaluate('performance.timeOrigin');
  await cdp('Page.reload');
  await until(`performance.timeOrigin!==${beforeOffline} && document.querySelector("[data-code-line][aria-current]")?.dataset.codeLine==="47"`);
  await route('#labs/snip/website/open');
  await until('document.querySelector(".labs-website-image img")?.naturalWidth===820');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));
  await route('#labs/moodtracker/website/open');
  await until('document.querySelector(".labs-website-image img")?.naturalWidth===1050');
  await route('#labs/stegoguard/website/open');
  await until('document.querySelector(".labs-website-image img")?.naturalWidth===1050');
  await evaluate('location.hash="#home"');
  await until('document.querySelector("#workspaceTitle")');
  await click('#siteSearchOpen');
  await until('document.querySelector("#siteSearch")?.open');
  await evaluate(`(() => {
    const input = document.querySelector("#siteSearchInput");
    input.value = "Java";
    input.dispatchEvent(new Event("input",{bubbles:true}));
  })()`);
  await until('document.querySelector("#siteSearchMore")?.hidden===false');
  await click('#siteSearchMore');
  assert.ok(await evaluate('document.querySelectorAll("#siteSearchResults a").length>12'));
  assert.equal(failures.length,0,JSON.stringify(failures));
  console.log('PASS: study dashboard, shared Project 2029 progress, isolated company practice, server restart, backup round-trip, Labs, mobile, dark mode and offline routes.');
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
