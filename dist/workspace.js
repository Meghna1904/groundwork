"use strict";

function recentLessonIds(){
 const recent=Array.isArray(state.recentLessons)?state.recentLessons:[];
 const visited=Object.keys(state.visited).reverse();
 return [...new Set([...recent,...(state.visited[active]?[active]:[]),...visited])]
  .filter(id=>Object.hasOwn(byId,id));
}

function workspaceLesson(id){
 const part=partOf(id);
 return `<li><a class="workspace-row" href="${lessonHash(id)}">
  <span><span class="workspace-row-meta">${esc(partName(part)+" · "+part.short)}</span><strong>${esc(byId[id].title)}</strong></span>
  <span class="workspace-row-end"><span class="workspace-row-meta">${doneCount(id)}/8</span><span aria-hidden="true">↗</span></span>
 </a></li>`;
}

function renderWorkspace(){
 const part=partOf(active);
 const finished=masterTotal();
 const recent=recentLessonIds().slice(0,4);
 const saved=lessons.filter(item=>state.savedLessons?.[item.id]).map(item=>item.id);
 const target=state.learningTarget??"";
 const plan=learningPlan(state,target,active);
 const dueCards=plan.due;
 const upcoming=lessons.reduce((earliest,item)=>{
  const date=learningReviewDate(state,item.id);
  return date>Date.now()?Math.min(earliest,date):earliest;
 },Infinity);
 const revise=interviewQuestions.filter(question=>state.interviews[question.id]==="revise").length;
 const partLinks=[
  ["#roadmap","Course roadmap",`${parts.length} parts · ${lessons.length} lessons`],
  ["#projects","Guided builds",`${projectTracks.length} projects with testable milestones`],
  ["#labs","Groundwork Labs","Source walkthroughs and interactive experiments"],
  ["#project-2029","Project 2029","Company paths, shared skills and mock interviews"]
 ];
 const recallDetail=dueCards.length?`Oldest due · ${byId[dueCards[0].id].title}`:
  upcoming===Infinity?"Your first explanation starts a recall schedule.":`Next scheduled review ${formatDate(upcoming)}`;
 const next=plan.next;
 const labels={explain:"Explain and test your understanding",implement:"Implement it and run a test",debug:"Reproduce and fix a failure",retain:"Retrieve it from memory",mastery:"Finish the mastery checks"};
 const company=projectCompany(target),companyName=company?.name??"General engineering";
 const missingRound=company?Object.entries(companyReadiness(company,state).mock).find(([,score])=>score<.75)?.[0]:null;
 $("#main").innerHTML=`<div class="workspace">
  <section class="workspace-hero" aria-labelledby="workspaceTitle">
   <div class="workspace-intro">
    <span class="workspace-eyebrow">Engineering mastery</span>
    <h1 id="workspaceTitle">Your study workspace</h1>
    <p>Choose a task, capture what you can demonstrate, and return when it’s time to recall.</p>
    <a class="workspace-curriculum-link" href="${lessonHash(active)}">${state.visited[active]?"Resume last lesson":"Open the first lesson"} <span aria-hidden="true">↗</span></a>
   </div>
   <article class="workspace-resume">
    <span class="workspace-eyebrow">What to study today</span>
    <div class="workspace-resume-lesson">
     <span>${esc(next?labels[next.step]:partName(part)+" · "+part.short)}</span>
     <h2>${esc(next?byId[next.id].title:dueCards.length?"Start your due recall":"Practice in a guided project")}</h2>
    </div>
    ${next?.unlocks?`<p class="workspace-next-reason">Builds toward ${esc(byId[next.unlocks].title)}.</p>`:""}
    <a href="${next?learningActionHref(next.id,next.step):dueCards.length?"#review/scheduled":"#projects"}" class="workspace-primary">${next?"Start recommended task":dueCards.length?"Start review":"Explore projects"} <span aria-hidden="true">→</span></a>
   </article>
  </section>
  <dl class="workspace-stats" aria-label="Course at a glance">
   <div><dt>Lessons opened</dt><dd>${lessons.filter(item=>state.visited[item.id]).length}<span> / ${lessons.length}</span></dd></div>
   <div><dt>Mastered</dt><dd>${finished}</dd></div>
   <div><dt>Scheduled recall due</dt><dd>${dueCards.length}</dd></div>
  </dl>
  <div class="workspace-desk">
   <section class="workspace-panel" aria-labelledby="workspacePractice">
    <h2 id="workspacePractice">What to revise</h2>
    <ul class="workspace-list">
     <li><a class="workspace-row" href="${dueCards.length?"#review/scheduled/"+encodeURIComponent(dueCards[0].id):"#review"}"><span><strong>${dueCards.length?`${dueCards.length} due for recall`:"Recall practice"}</strong><span class="workspace-row-meta">${esc(recallDetail)}</span></span><span aria-hidden="true">↗</span></a></li>
     ${revise?`<li><a class="workspace-row" href="#interview/revise"><span><strong>${revise} interview ${revise===1?"question":"questions"} to revisit</strong><span class="workspace-row-meta">Based on your practice ratings</span></span><span aria-hidden="true">↗</span></a></li>`:""}
    </ul>
   </section>
   <section class="workspace-panel" aria-labelledby="workspaceBlockers">
    <div class="workspace-section-head"><h2 id="workspaceBlockers">What’s blocking readiness</h2><label class="small">Target <select id="learningTarget" aria-label="Interview target"><option value="">General engineering</option>${projectCompanies.map(({id,name})=>`<option value="${esc(id)}"${id===target?" selected":""}>${esc(name)}</option>`).join("")}</select></label></div>
    <ul class="workspace-list">
     ${plan.blockers.slice(0,2).map(({id,step})=>`<li><a class="workspace-row" href="${learningActionHref(id,step)}"><span><strong>${esc(byId[id].title)}</strong><span class="workspace-row-meta">${esc(labels[step])}</span></span><span aria-hidden="true">↗</span></a></li>`).join("")}
     ${(company?missingRound:!plan.mockReady)?`<li><a class="workspace-row" href="${company?careerRoundHref(company,missingRound):"#project-2029/interviews"}"><span><strong>${esc(companyName)} mock practice</strong><span class="workspace-row-meta">${missingRound?esc(companyMockKinds[missingRound])+" · ":""}Aim for 3 of 4 rubric points without AI</span></span><span aria-hidden="true">↗</span></a></li>`:""}
    </ul>
    <p class="small">${plan.skillCount-plan.blockers.length} of ${plan.skillCount} priority topics have current evidence. ${company?`<a href="${companyHref(company.id)}">Open company roadmap</a>`:`<a href="#progress">Review your evidence</a>`}</p>
   </section>
  </div>
  <div class="workspace-desk">
   <section class="workspace-panel" aria-labelledby="workspaceRecent">
    <div class="workspace-section-head"><h2 id="workspaceRecent">Your lessons</h2>
     <div class="workspace-lesson-tabs" aria-label="Choose a lesson list">
      <button type="button" data-workspace-list="recent" aria-pressed="true">Recent</button>
      <button type="button" data-workspace-list="saved" aria-pressed="false">Saved${saved.length?` (${saved.length})`:""}</button>
     </div>
    </div>
    <div id="workspaceLessonList"></div>
   </section>
   <section class="workspace-panel"><h2>Apply what you’re learning</h2><ul class="workspace-list"><li><a class="workspace-row" href="#projects"><span><strong>Guided projects</strong><span class="workspace-row-meta">Run an acceptance test and record what happened</span></span><span aria-hidden="true">↗</span></a></li><li><a class="workspace-row" href="#labs"><span><strong>Groundwork Labs</strong><span class="workspace-row-meta">Trace how a project works and practice diagnosing a failure</span></span><span aria-hidden="true">↗</span></a></li></ul></section>
  </div>
  <section class="workspace-explore" aria-labelledby="workspaceExplore">
   <h2 id="workspaceExplore">Explore Groundwork</h2>
   <div class="workspace-destinations">${partLinks.map(([href,title,detail])=>`<a href="${href}"><strong>${title}</strong><span>${detail}</span><i aria-hidden="true">↗</i></a>`).join("")}</div>
  </section>
 </div>`;
 const renderList=kind=>{
  const items=kind==="saved"?saved:recent;
  $("#workspaceLessonList").innerHTML=items.length?
   `<ul class="workspace-list">${items.map(workspaceLesson).join("")}</ul>`:
   `<p class="workspace-empty">${kind==="saved"?"Use Save lesson on any lesson to keep it here.":"Lessons appear here after you open them."}</p>`;
 };
 renderList("recent");
 $("#learningTarget").addEventListener("change",event=>{
  state.learningTarget=event.target.value;
  save();
  renderWorkspace();
  $("#learningTarget").focus({preventScroll:true});
 });
 document.querySelectorAll("[data-workspace-list]").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll("[data-workspace-list]").forEach(tab=>tab.setAttribute("aria-pressed",String(tab===button)));
  renderList(button.dataset.workspaceList);
 }));
}

function normalizeSearch(value){
 return String(value??"").toLocaleLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu,"");
}

function searchWords(value){
 return normalizeSearch(value).trim().split(/\s+/).filter(Boolean);
}

function searchTokens(value){
 return normalizeSearch(value).match(/[\p{L}\p{N}]+[+#]*/gu)??[];
}

function workspaceSearchTokens(value){
 const separated=value.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu,"$1 $2");
 return [...new Set([...searchTokens(value),...searchTokens(separated)])];
}

function workspaceIndex(){
 const categories=[
  ["lesson",lessons.map(lesson=>{
   const part=partOf(lesson.id);
   const notes=deepNotes[lesson.id];
   const detail=[lesson.question,lesson.summary,...lesson.sections.flat(),
    lesson.teach?.engineer,lesson.teach?.advanced,notes?.important,notes?.memory,notes?.tip].join(" ");
   return {title:lesson.title,context:partName(part)+" · "+part.short,detail,href:lessonHash(lesson.id)};
  })],
  ["question",interviewQuestions.map(question=>({
   title:question.question,context:partOf(question.lesson).short,detail:byId[question.lesson].title,href:"#interview/"+question.id
  }))],
  ["project",[
   ...projectTracks.map(project=>({title:project.name,context:"Guided project",detail:project.stack+" "+project.goal,href:"#projects/"+project.id})),
   ...labsProjects.map(project=>({title:project.title,context:"Groundwork Labs",detail:project.subtitle,href:"#labs/"+project.id})),
   {title:"Project 2029",context:"Career preparation",detail:"Company roadmaps, Java backend, distributed systems and mock interviews",href:"#project-2029"},
   ...projectCompanies.map(company=>({title:company.name,context:"Company preparation",detail:company.domain,href:companyHref(company.id)}))
  ]]
 ];
 return categories.flatMap(([kind,items])=>items.map(item=>({
  ...item,kind,searchTitle:normalizeSearch(item.title),
  titleTokens:workspaceSearchTokens(item.title),
  contextTokens:workspaceSearchTokens([item.context,item.detail].join(" "))
 })));
}

function rankWorkspaceResults(entries,words,kind){
 const phrase=words.join(" ");
 const partial=(tokens,word)=>word.length>1&&tokens.some(token=>
  token.startsWith(word)||(word.length>3&&word.endsWith("s")&&word.slice(0,-1)===token));
 return entries.filter(entry=>kind==="all"||entry.kind===kind)
  .flatMap(entry=>{
   const weights=words.map(word=>{
    if(entry.titleTokens.includes(word))return 10;
    if(entry.contextTokens.includes(word))return 5;
    if(partial(entry.titleTokens,word))return 3;
    return partial(entry.contextTokens,word)?1:0;
   });
   if(weights.includes(0))return [];
   const phraseBonus=entry.searchTitle===phrase?16:entry.searchTitle.startsWith(phrase)?8:0;
   return [{entry,score:phraseBonus+weights.reduce((total,weight)=>total+weight,0)}];
  })
  .sort((a,b)=>b.score-a.score)
  .map(result=>result.entry);
}

function bindWorkspaceSearch(){
 const dialog=$("#siteSearch"),input=$("#siteSearchInput"),list=$("#siteSearchResults");
 const filters=$("#siteSearchFilters"),status=$("#siteSearchStatus");
 const more=$("#siteSearchMore");
 const kinds=[["all","All"],["lesson","Lessons"],["question","Questions"],["project","Projects & labs"]];
 let entries;
 let filter="all";
 let limit=12;
 filters.innerHTML=kinds.map(([key,label])=>`<button type="button" data-search-kind="${key}" aria-pressed="${key==="all"}">${label}</button>`).join("");

 function renderResults(focusNewResult){
  const words=searchTokens(input.value);
  if(words.length&&!entries)entries=workspaceIndex();
  const matches=words.length?rankWorkspaceResults(entries,words,filter):[];
  const shown=matches.slice(0,limit);
  status.textContent=!words.length?"Search by topic, title, or project name.":
   !matches.length?"No results. Try another term or select All.":
   matches.length>shown.length?`Showing ${shown.length} of ${matches.length} matches`:
   `${matches.length} ${matches.length===1?"match":"matches"}`;
  list.innerHTML=shown.map(item=>`<li><a href="${item.href}"><span><strong>${esc(item.title)}</strong><small>${esc(item.context)}</small></span><span class="search-result-kind">${kinds.find(([key])=>key===item.kind)[1]}</span></a></li>`).join("");
  more.hidden=shown.length===matches.length;
  if(focusNewResult===undefined)list.scrollTop=0;
  else list.querySelectorAll("a")[focusNewResult]?.focus();
 }

 function openSearch(){
  if(dialog.open)return;
  closeMenu(true);
  limit=12;
  renderResults();
  dialog.showModal();
  input.select();
 }

 $("#siteSearchOpen").addEventListener("click",openSearch);
 $("#siteSearchClose").addEventListener("click",()=>dialog.close());
 dialog.addEventListener("click",event=>{
  if(event.target!==dialog)return;
  const rectangle=dialog.getBoundingClientRect();
  if(event.clientX<rectangle.left||event.clientX>rectangle.right||event.clientY<rectangle.top||event.clientY>rectangle.bottom)dialog.close();
 });
 input.addEventListener("input",()=>{
  limit=12;
  renderResults();
 });
 more.addEventListener("click",()=>{
  const firstNew=limit;
  limit+=12;
  renderResults(firstNew);
 });
 filters.addEventListener("click",event=>{
  const button=event.target.closest("[data-search-kind]");
  if(!button)return;
  filter=button.dataset.searchKind;
  limit=12;
  filters.querySelectorAll("button").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
  renderResults();
 });
 list.addEventListener("click",event=>{
  const link=event.target.closest("a");
  if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  dialog.close();
  if(location.hash===link.hash)routeStudyHash();
 });
 dialog.addEventListener("keydown",event=>{
  const links=[...list.querySelectorAll("a")];
  const current=links.indexOf(document.activeElement);
  if(!links.length||document.activeElement!==input&&current<0)return;
  if(event.key==="ArrowDown"||event.key==="ArrowUp"){
   event.preventDefault();
   const next=event.key==="ArrowDown"?(current+1)%links.length:current<0?links.length-1:current-1;
   (links[next]??input).focus();
  }
  if(event.key==="Enter"&&document.activeElement===input){
   event.preventDefault();
   links[0].click();
  }
 });
 document.addEventListener("keydown",event=>{
  if((event.ctrlKey||event.metaKey)&&!event.altKey&&event.key.toLowerCase()==="k"){
   event.preventDefault();
   openSearch();
  }
 });
}

function progressBackupMarkup(){
 const recovered=storedProgress(progressKey("groundwork-recovered-drafts"));
 return `<section class="panel progress-backup" aria-labelledby="progressBackupTitle">
  <h2 id="progressBackupTitle">Progress backup</h2>
  <p>Save or restore your course history, notes, guided builds and Project 2029 practice. Backups are private JSON files. Labs have a backup control on each project’s mastery page.</p>
  <div class="progress-backup-actions">
   <button class="outline-btn" id="exportProgress" type="button">Download backup</button>
   <button class="outline-btn" id="chooseProgress" type="button">Choose backup</button>
   ${Array.isArray(recovered)&&recovered.length?'<button class="outline-btn" id="exportRecovered" type="button">Download recovered edits</button>':""}
   <input id="progressBackupFile" type="file" accept=".json,application/json" hidden>
  </div>
  <div class="progress-backup-confirm" id="progressBackupConfirm" hidden>
   <strong>Replace this browser’s course progress?</strong>
   <p class="small">Download a backup of your current progress first if you want to keep it.</p>
   <div class="progress-backup-actions">
    <button class="solid-btn lime" id="restoreProgress" type="button">Restore backup</button>
    <button class="outline-btn" id="cancelProgressRestore" type="button">Cancel</button>
   </div>
  </div>
  <p class="small" id="progressBackupStatus" role="status"></p>
 </section>`;
}

function readProgressBackup(value){
 const record=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
 const text=value=>typeof value==="string";
 const flag=value=>typeof value==="boolean";
 const number=value=>Number.isFinite(value)&&value>=0;
 const list=(value,valid)=>Array.isArray(value)&&value.every(valid);
 const map=(value,valid)=>record(value)&&Object.entries(value).every(([key,item])=>
  !["__proto__","prototype","constructor"].includes(key)&&valid(item,key));
 const lesson=value=>text(value)&&Object.hasOwn(byId,value);
 const evidence=value=>record(value)&&text(value.text)&&value.text.trim().length>=24&&number(value.at);
 const round=value=>text(value)&&Object.hasOwn(atlMockRounds,value);
 const atlPractice=value=>record(value)&&round(value.round)&&text(value.response)&&text(value.mode)&&
  (value.company==null||value.company===""||Boolean(projectCompany(value.company)));
 const mock=value=>atlPractice(value)&&number(value.started)&&number(value.duration);
 const fields={
  current:lesson,
  checks:value=>map(value,item=>list(item,entry=>flag(entry)||entry===0||entry===1)),
  quiz:value=>map(value,flag),
  quizAnswers:value=>map(value,item=>list(item,flag)),
  notes:value=>map(value,text),
  reviews:value=>map(value,item=>record(item)&&(number(item.due)||item.due===undefined&&number(item.viewedAt))&&
   (item.viewedAt==null||number(item.viewedAt))&&(item.studiedAt===undefined||number(item.studiedAt))&&
   (item.attempts===undefined||list(item.attempts,attempt=>record(attempt)&&number(attempt.at)&&[0,1,3,7].includes(attempt.rating)))),
  visited:value=>map(value,flag),
  interviews:value=>map(value,item=>["unpracticed","revise","confident"].includes(item)),
  interviewActivity:value=>map(value,item=>record(item)&&number(item.last)&&number(item.attempts)),
  interviewSaved:value=>map(value,flag),
  visualSeen:value=>map(value,item=>list(item,number)),
  teachDepth:value=>map(value,text),
  dsaSolved:value=>map(value,flag),
  masteryV2:value=>map(value,item=>map(item,flag)),
  masteryReady:value=>map(value,number),
  masteryFollowups:value=>map(value,item=>record(item)&&list(item.ids,text)&&new Set(item.ids).size===item.ids.length&&list(item.passed,text)),
  masteryRetention:value=>map(value,number),
  projectDone:value=>map(value,flag),
  projectNotes:value=>map(value,text),
  lastByPart:value=>map(value,lesson),
  debugNotes:value=>map(value,text),
  savedLessons:value=>map(value,flag),
  recentLessons:value=>list(value,lesson),
  lessonActivity:value=>map(value,number),
  lessonCompletion:value=>map(value,item=>item===false||number(item)),
  learningTarget:value=>value===""||Object.hasOwn(companyPractice,value),
  lessonEvidence:value=>map(value,item=>map(item,evidence)),
  projectEvidence:value=>map(value,evidence),
  atlassian2029:value=>map(value,(item)=>item!==undefined)&&
   (value.phase===undefined||Number.isInteger(value.phase)&&value.phase>=0&&value.phase<atlPhases.length)&&
   (value.mode===undefined||Object.hasOwn(atlModes,value.mode))&&
   (value.sessions===undefined||list(value.sessions,item=>record(item)&&number(item.at)&&number(item.minutes)))&&
   (value.evidence===undefined||map(value.evidence,item=>map(item,text)))&&
   (value.lastCompany===undefined||Boolean(projectCompany(value.lastCompany)))&&
   (value.lastCompanyAt===undefined||number(value.lastCompanyAt))&&
   (value.mock==null||mock(value.mock))&&
   (value.companyMocks===undefined||map(value.companyMocks,(item,key)=>{
    const [company,round,extra]=key.split(":");
    return extra===undefined&&atlScopedCompany(round,company)===company&&Boolean(company)&&
     (item===null||mock(item)&&item.company===company&&item.round===round);
   }))&&
   (value.companyCases===undefined||map(value.companyCases,(item,key)=>Boolean(projectCompany(key))&&(item===null||evidence(item))))&&
   (value.attempts===undefined||list(value.attempts,item=>atlPractice(item)&&text(item.id)&&number(item.submittedAt)&&
    (item.score==null||atlValidMockScore(item.score))))&&
   (value.radar===undefined||list(value.radar,item=>record(item)&&number(item.recorded)&&safeWorkspaceUrl(item.url)))
 };
 if(!record(value)||value.format!=="groundwork-progress-v1"||!record(value.progress)||
    ![null,"light","dark"].includes(value.theme)||!lesson(value.progress.current)){
  throw new Error("Choose a Groundwork course backup.");
 }
 for(const [key,item] of Object.entries(value.progress)){
  if(!Object.hasOwn(fields,key)||!fields[key](item))throw new Error("Unsupported progress field: "+key);
 }
 return value;
}

function safeWorkspaceUrl(value){
 if(typeof value!=="string")return null;
 try{
  const url=new URL(value);
  return ["https:","http:"].includes(url.protocol)&&!url.username&&!url.password?url.href:null;
 }catch{return null;}
}

function bindProgressBackup(){
 const input=$("#progressBackupFile"),confirmPanel=$("#progressBackupConfirm"),status=$("#progressBackupStatus");
 const themeKey="groundwork-color-theme";
 let pending=null;
 let selection=0;

 function downloadBackup(prefix,backup){
  const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:"application/json"}));
  const link=document.createElement("a");
  link.href=url;
  link.download=`${prefix}-${backup.exportedAt.slice(0,10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 }

 $("#exportProgress").addEventListener("click",()=>{
  try{
   downloadBackup("groundwork-progress",{format:"groundwork-progress-v1",exportedAt:new Date().toISOString(),progress:state,theme:localStorage.getItem(themeKey)});
   status.textContent="Your backup download started.";
  }catch{status.textContent="Could not create a backup in this browser.";}
 });
 $("#exportRecovered")?.addEventListener("click",()=>{
  downloadBackup("groundwork-previous",{format:"groundwork-recovered-edits",exportedAt:new Date().toISOString(),edits:storedProgress(progressKey("groundwork-recovered-drafts"))});
  status.textContent="Recovered copies are ready in your downloads.";
 });
 $("#chooseProgress").addEventListener("click",()=>input.click());
 input.addEventListener("change",async()=>{
  const file=input.files[0];
  if(!file)return;
  const request=++selection;
  pending=null;
  confirmPanel.hidden=true;
  input.value="";
  try{
   if(file.size>15*1024*1024)throw new Error("This backup exceeds 15 MB.");
   const backup=readProgressBackup(JSON.parse(await file.text()));
   if(request!==selection||!input.isConnected)return;
   pending=backup;
   status.textContent="Backup ready to restore.";
   confirmPanel.hidden=false;
   $("#cancelProgressRestore").focus();
  }catch(error){
   if(request===selection)status.textContent=error instanceof SyntaxError?"The file is not valid JSON.":error.message;
  }
 });
 $("#cancelProgressRestore").addEventListener("click",()=>{
  pending=null;
  confirmPanel.hidden=true;
  status.textContent="Restore canceled.";
  $("#chooseProgress").focus();
 });
 $("#restoreProgress").addEventListener("click",()=>{
  if(!pending)return;
  try{
   localStorage.setItem(progressKey(STORE),JSON.stringify(pending.progress));
  }catch{
   status.textContent="The browser could not save the backup. Current progress was preserved.";
   return;
  }
  try{
   if(pending.theme===null)localStorage.removeItem(themeKey);
   else localStorage.setItem(themeKey,pending.theme);
  }catch{toast("Course progress restored. The theme could not be saved.");}
  location.reload();
 });
}
