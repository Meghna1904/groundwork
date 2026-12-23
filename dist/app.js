"use strict";
const $=s=>document.querySelector(s);
const esc=x=>String(x??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
function labsFeature(){try{return GroundworkLabs;}catch{return null;}}
const STORE="groundwork-java17-v2";
const emptyCourseState={current:"runtime",checks:{},quiz:{},quizAnswers:{},notes:{},reviews:{},visited:{},interviews:{},interviewActivity:{},interviewSaved:{},visualSeen:{},teachDepth:{},dsaSolved:{},masteryV2:{},masteryReady:{},masteryFollowups:{},masteryRetention:{},projectDone:{},projectNotes:{},savedLessons:{},recentLessons:[],lessonActivity:{},lessonCompletion:{},lessonEvidence:{},projectEvidence:{},learningTarget:"",atlassian2029:{},lastByPart:{},debugNotes:{}};
let state=readLocalCourse(emptyCourseState);
let persistedCourse=structuredClone(state);
function save(){
 try{
  const local=readLocalCourse(emptyCourseState);
  const merged=sameProgress(local,persistedCourse)?{value:state,conflicts:[]}:mergeProgress(persistedCourse,state,local);
  const drafts=merged.conflicts.filter(item=>item.path.some(key=>["notes","projectNotes","debugNotes","lessonEvidence"].includes(key)));
  archiveProgressDrafts(drafts);
  localStorage.setItem(progressKey(STORE),JSON.stringify(merged.value));
  state=merged.value;
  persistedCourse=structuredClone(state);
  StudySync.schedule(true);
  return true;
 }catch{toast("Progress could not be saved in this browser.");return false;}
}
function reloadCourseProgress(){
 const stored=readLocalCourse(emptyCourseState);
 const previous=state;
 const merged=mergeProgress(persistedCourse,state,stored);
 try{archiveProgressDrafts(merged.conflicts);}catch{}
 state=merged.value;
 persistedCourse=structuredClone(stored);
 for(const [selector,map,key] of [["#notes","notes",active],["#debugNotes","debugNotes",active],["#projectLog","projectNotes",selectedProject]]){
  const field=$(selector);
  if(field&&field.value===(previous[map]?.[key]??""))field.value=state[map]?.[key]??"";
 }
 if(view==="study"){
  updateLessonCompletion(active);
  updateSavedLesson(active);
  updateLearningEvidenceStatus(active);
  if(!$("#checklist").contains(document.activeElement)&&!sameProgress(masteryFlags(active,previous),masteryFlags(active))){
   renderChecklist(false);
  }
  updateSidebar();
 }
 if(view==="project-2029")refreshCareerProjection();
 if(!$("#main").contains(document.activeElement)&&!sameProgress(previous,state)){
  if(view==="home")renderWorkspace();
  if(view==="progress"&&$("#progressBackupConfirm").hidden)renderProgress();
 }
 if(view!=="study"){active=state.current;courseProgress();}
}
function doneCount(id){return masteryFlags(id).filter(Boolean).length;}
const mastered=id=>learningStatus(state,id).mastered;
const masterTotal=()=>lessons.filter(l=>mastered(l.id)).length;
let view="home",active=state.current,step=0,playTimer=null,choices=[null,null],revealed=false,lessonCompany=null;
let reviewMode="due",reviewPart=0,reviewCompany=null,reviewIds=[],reviewIndex=0,reviewRevealed=false,reviewAttempt="",reviewEligible=false,reviewPriorExposure=null,reviewOpenedAt=null,reviewedSession=new Set();
let toastTimer;
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2000);}
function stopPlay(){if(playTimer){clearInterval(playTimer);playTimer=null;}}
function formatDate(d){return new Date(d).toLocaleDateString(undefined,{month:"short",day:"numeric"});}
function due(id){const date=learningReviewDate(state,id);return date==null||date<=Date.now();}
function courseProgress(){
 $(".tab[data-view=study]").href=lessonHash(active);
 document.querySelectorAll(".tab").forEach(tab=>{
  const current=tab.dataset.view===view;
  tab.classList.toggle("active",current);
  if(current)tab.setAttribute("aria-current","page");
  else tab.removeAttribute("aria-current");
 });
}
function currentPart(){return partOf(active);}
function partName(p){return "Part "+String(p.number).padStart(2,"0");}
function firstUnmastered(p){return p.ids.find(id=>!mastered(id))||p.ids[0];}
function updateSidebar(){
 const q=$("#search").value.trim().toLowerCase(),p=currentPart();
 $("#partLabel").textContent=partName(p).toUpperCase();
 $("#partTag").textContent=p.tag;
 $("#partTitle").textContent=p.title;
 $("#partSummary").textContent=p.ids.filter(mastered).length+" / "+p.ids.length+" lessons mastered";
 $("#partSelect").value=String(p.number);
 $("#curriculum").innerHTML=(q?units:p.groups).map((u,i)=>{
 const ls=u.ids.map(id=>byId[id]).filter(l=>!q||[l.title,l.question,l.summary,...l.sections.flat(),deepNotes[l.id]?.important,deepNotes[l.id]?.memory,deepNotes[l.id]?.tip].join(" ").toLowerCase().includes(q));
 if(!ls.length)return "";
 return '<section class="unit"><div class="unit-title"><span>'+esc(q?partName(partOf(u.ids[0]))+" · "+u.title:u.title)+'</span><span class="unit-num">'+u.ids.filter(mastered).length+'/'+u.ids.length+'</span></div>'+ls.map(l=>{const n=doneCount(l.id);return '<button class="lesson-item '+(view==="study"&&l.id===active?"active":"")+'" data-lesson="'+l.id+'" '+(view==="study"&&l.id===active?'aria-current="page"':'')+'><span class="lesson-status '+(n===8?"mastered":n>0?"partial":"")+'" aria-label="'+(n===8?"Mastered":n+" checkpoints")+'">'+(n===8?"✓":n>0?n:"·")+'</span><span>'+esc(l.title)+'</span></button>';}).join("")+'</section>';
 }).join("")||'<div class="empty">No matching lessons.</div>';
 $("#curriculum").querySelectorAll("[data-lesson]").forEach(b=>b.addEventListener("click",()=>openLesson(b.dataset.lesson)));
 courseProgress();
}
function closeMenu(restoreFocus=false){
 const wasOpen=$("#side").classList.contains("open");
 $("#side").classList.remove("open");
 $("#scrim").hidden=true;
 $("#main").inert=false;
 $("#menuToggle").setAttribute("aria-expanded","false");
 $("#menuToggle").setAttribute("aria-label","Open curriculum");
 if(restoreFocus&&wasOpen)$("#menuToggle").focus();
}
$("#menuToggle").addEventListener("click",()=>{
 if($("#side").classList.contains("open"))return closeMenu(true);
 $("#side").classList.add("open");
 $("#scrim").hidden=false;
 $("#main").inert=true;
 $("#menuToggle").setAttribute("aria-expanded","true");
 $("#menuToggle").setAttribute("aria-label","Close curriculum");
 $("#partSelect").focus();
});
$("#scrim").addEventListener("click",()=>closeMenu(true));
window.matchMedia("(max-width: 900px)").addEventListener("change",()=>closeMenu());
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"&&!$("#siteSearch").open)closeMenu(true);
});
$("#search").addEventListener("input",updateSidebar);
$("#partSelect").innerHTML=parts.map(p=>'<option value="'+p.number+'">'+partName(p)+" · "+esc(p.short)+'</option>').join("");
$("#partSelect").addEventListener("change",()=>{const p=parts.find(p=>p.number===Number($("#partSelect").value));if(p){$("#search").value="";openLesson(state.lastByPart?.[p.number]&&p.ids.includes(state.lastByPart[p.number])?state.lastByPart[p.number]:firstUnmastered(p));$("#side").scrollTop=0;}});
$(".skip-link").addEventListener("click",event=>{
 event.preventDefault();
 closeMenu();
 $("#main").focus();
});
function viewHash(v){
 if(v==="study")return lessonHash(active);
 if(v==="review"&&reviewCompany)return companyReviewHash(reviewCompany,reviewMode);
 if(v==="review"&&reviewMode!=="due")return "#review/"+reviewMode;
 if(v==="interview"&&iqFilters.lesson)return "#interview/lesson/"+iqFilters.lesson;
 if(v==="projects")return "#projects/"+selectedProject;
 return "#"+v;
}
function setView(v,scroll=true,hash=viewHash(v)){
 stopPlay();
 closeMenu();
 const labs=labsFeature();
 labs?.leave();
 atlLeave();
 if(hash&&location.hash!==hash)history.pushState(null,"",hash);
 view=v;
 document.body.dataset.view=v;
 document.body.classList.toggle("labs-view",v==="labs");
 if(v!=="study"||!visualParts.has(partOf(active).number))document.body.classList.remove("vl-focus");
 const renderers={
  home:renderWorkspace,
  study:renderLesson,
  roadmap:renderRoadmap,
  interview:renderInterview,
  projects:renderProjects,
  progress:renderProgress,
  "project-2029":atlRender,
  labs:()=>labs?labs.mount():renderLabsUnavailable(),
  review:renderReviewSession
 };
 renderers[v]();
 document.title=v==="study"?byId[active].title+" · Groundwork":
  v==="home"?"Groundwork · Engineering Mastery":
  (v==="project-2029"?"Project 2029":document.querySelector(`.tab[data-view="${v}"]`).textContent)+" · Groundwork";
 if(v==="study")updateSidebar();
 else courseProgress();
 if(scroll){
  $("#main").focus({preventScroll:true});
  window.scrollTo({top:0,behavior:"instant"});
 }
}
function renderLabsUnavailable(){
 $("#main").innerHTML='<section class="panel"><h1>Groundwork Labs couldn’t load</h1><p>Reload the page to try again.</p><button class="outline-btn" id="retryLabs">Reload Labs</button></section>';
 $("#retryLabs").addEventListener("click",()=>location.reload());
}
function lessonHash(id,section="",company=null){
 return "#lesson/"+encodeURIComponent(id)+(section?"/"+encodeURIComponent(section):"")+(company?"/from/"+company.id:"");
}
function openLesson(id,section="",fromRoute=false,scroll=true){
 if(!Object.hasOwn(byId,id))return;
 const changedPart=partOf(active).number!==partOf(id).number;
 const changedLesson=view!=="study"||active!==id;
 active=id;
 if(changedPart){
  $("#search").value="";
  $("#side").scrollTop=0;
 }
 if(changedLesson||!section){
  step=0;
  choices=[null,null];
  revealed=false;
  setView("study",scroll&&!section,fromRoute?null:lessonHash(id,section,lessonCompany));
 }else if(!fromRoute&&location.hash!==lessonHash(id,section,lessonCompany)){
  history.pushState(null,"",lessonHash(id,section,lessonCompany));
 }
 if(section){
  const target=document.getElementById(section);
  if(target&&$("#main").contains(target)){
   if(section==="learning-evidence")target.querySelector("details").open=true;
   if(!target.hasAttribute("tabindex"))target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({block:"start",behavior:"instant"});
  }
 }
}
function highlight(str){
 // Tokenize independently, escape all content before inserting markup.
 const tokens=/(\/\/.*$|--.*$|#.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:public|private|protected|static|final|class|interface|extends|implements|void|int|long|boolean|char|double|float|byte|short|return|new|if|else|for|while|try|catch|finally|throw|throws|synchronized|abstract|null|true|false|this|super|SELECT|FROM|WHERE|ORDER|BY|GROUP|HAVING|LIMIT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|REFERENCES|NOT|NULL|CHECK|UNIQUE|DEFAULT|JOIN|INNER|LEFT|RIGHT|FULL|ON|WITH|RECURSIVE|UNION|ALL|OVER|PARTITION|ROWS|BEGIN|COMMIT|ROLLBACK|EXPLAIN|ANALYZE|RETURNING|CONFLICT|git|chmod|mkdir|cd|grep|export)\b|\b\d+(?:\.\d+)?\b|\b(?:String|Object|Integer|Number|List|Set|Map|ArrayList|HashMap|HashSet|Thread|Runnable|Exception|IllegalArgumentException|NumberFormatException|StringBuilder|Counter|Account|Engine|Animal|Dog|Sender|EmailSender|Car|Wallet)\b)/g;
 let html="",i=0;
 for(const m of str.matchAll(tokens)){html+=esc(str.slice(i,m.index));const t=m[0],cls=(t.startsWith("//")||t.startsWith("--")||t.startsWith("#"))?"comment":t.startsWith('"')||t.startsWith("'")?"str":/^\d/.test(t)?"num":/^[A-Z]/.test(t)?"type":"kw";html+='<span class="'+cls+'">'+esc(t)+'</span>';i=m.index+t.length;}
 return html+esc(str.slice(i));
}
function backendSetup(p){
 const guide=backendStart[p.number];
 return guide?`<details class="setup-guide" open><summary>Before you start: tools and practical setup</summary><p><strong>You'll need:</strong> ${esc(guide.tools)}</p><ol>${guide.steps.map(s=>"<li>"+esc(s)+"</li>").join("")}</ol><p>${esc(guide.idea)} <a href="${esc(guide.link)}" target="_blank" rel="noopener noreferrer">Official starting point ↗</a></p></details>`:"";
}
function depthMarkup(l){
 return `<section id="concepts" class="depth-card"><div class="depth-title"><div><span class="micro">Learn from scratch</span><h2>Build your understanding</h2></div><span class="depth-path">Beginner → Engineer → Advanced</span></div>
 <div class="depth-tabs" aria-label="Explanation level">${backendLevels.map((lev,i)=>'<button class="depth-tab" data-depth="'+lev.id+'" aria-pressed="false"><span class="depth-num">'+(i+1)+'</span><span><strong>'+lev.label+'</strong><small>'+esc(lev.desc)+'</small></span></button>').join("")}</div>
 <div id="depthContent" aria-live="polite"></div></section>`;
}
function bindDepth(l){
 if(!$("#depthContent"))return;
 const levels=backendLevels.map(x=>x.id);
 let mode=levels.includes(state.teachDepth?.[l.id])?state.teachDepth[l.id]:"beginner";
 const render=()=>{const i=levels.indexOf(mode);
 document.querySelectorAll("[data-depth]").forEach(b=>{b.classList.toggle("active",b.dataset.depth===mode);b.setAttribute("aria-pressed",String(b.dataset.depth===mode));});
 const titles={beginner:"Imagine it like this",engineer:"How it actually works",advanced:"Think beyond the happy path"};
 const d=deepNotes[l.id]||{},lessonPart=partOf(l.id).number;
 let body="";
 if(l.teach){
  body='<article class="depth-explanation"><h3>'+titles[mode]+'</h3><p>'+esc(l.teach[mode])+'</p></article>';
  if(mode==="beginner")body+='<article class="depth-example"><span class="micro">Real-life application</span><p>'+esc(l.teach.example)+'</p></article>';
 }else if(mode==="beginner"){
  body='<article class="depth-explanation"><h3>Start with the mental model</h3><p>'+esc(l.summary)+'</p></article><article class="depth-example"><span class="micro">Memory cue</span><p>'+esc(d.memory||l.summary)+'</p></article>';
 }else if(mode==="engineer"){
  body='<div class="depth-original">'+l.sections.map(([h,p])=>'<article class="depth-explanation"><h3>'+esc(h)+'</h3><p>'+esc(p)+'</p></article>').join("")+'</div>';
 }else {
  body='<article class="depth-explanation"><h3>The important distinction</h3><p>'+esc(d.important||l.pitfall)+'</p></article><article class="depth-example"><span class="micro">Decision boundary</span><p>'+esc(d.avoid||l.pitfall)+'</p></article>';
 }
 if(mode==="advanced")body+='<aside class="pitfall"><span class="warn-icon">!</span><div><strong>Watch out</strong><span>'+esc(l.pitfall)+'</span></div></aside>';
 $("#depthContent").innerHTML=body+'<div class="depth-actions"><a class="outline-btn" href="#lab">Explore the animated walkthrough</a>'+(i<2?'<button id="deeper" class="solid-btn lime">Next level: '+backendLevels[i+1].label+'</button>':'<a class="solid-btn lime" href="#practice">Test your understanding</a>')+'</div>';
 linkLessonSections($("#depthContent"),l.id);
 if($("#deeper"))$("#deeper").addEventListener("click",()=>choose(levels[i+1]));
 };
 function choose(id){mode=id;state.teachDepth={...state.teachDepth,[l.id]:id};save();render();}
 document.querySelectorAll("[data-depth]").forEach(b=>b.addEventListener("click",()=>choose(b.dataset.depth)));
 render();
}
function renderLesson(){
 const l=byId[active]; if(!l)return;
 const p=partOf(l.id),idx=p.ids.indexOf(l.id),unit=p.groups.find(u=>u.ids.includes(l.id)),globalIdx=lessons.indexOf(l);
 const prev=lessons[globalIdx-1],next=lessons[globalIdx+1];
 state.current=l.id;
 state.visited[l.id]=true;
 state.lessonActivity[l.id]=Date.now();
 state.lastByPart={...state.lastByPart,[p.number]:l.id};
 state.recentLessons=[l.id,...recentLessonIds().filter(id=>id!==l.id)].slice(0,8);
 save();
 $("#main").innerHTML=`
 ${lessonCompany?`<nav class="career-breadcrumb" aria-label="Preparation path"><a href="${companyHref(lessonCompany.id)}">Back to ${esc(lessonCompany.name)} preparation</a></nav>`:""}
 <div class="crumb"><span>${partName(p)}</span><i>/</i><span>${esc(unit.title)}</span><i>/</i><strong>Lesson ${idx+1} of ${p.ids.length}</strong></div>
 <div class="lesson-head"><div><div class="meta"><span class="pill green">${esc(p.short)}</span><span class="pill">Lesson ${String(idx+1).padStart(2,"0")}</span></div><h1>${esc(l.title)}</h1><div class="question">${esc(l.question)}</div></div><div class="lesson-check" aria-label="Lesson self-checks"><strong id="lessonScore">${doneCount(l.id)}/8</strong><span>self-checks</span><div class="track"><div id="lessonBar" style="width:${doneCount(l.id)*12.5}%"></div></div></div></div>
 <div class="lesson-tools"><button type="button" class="outline-btn" id="saveLesson" aria-pressed="${Boolean(state.savedLessons?.[l.id])}">${state.savedLessons?.[l.id]?"★ Saved lesson":"☆ Save lesson"}</button>
 <button type="button" class="outline-btn" id="completeLesson" aria-pressed="${lessonCompleted(state,l.id)}">${lessonCompleted(state,l.id)?"✓ Completed":"Mark complete"}</button></div>
 <nav class="jump" aria-label="Lesson sections"><a href="#concepts">Learn</a><a href="#lab">Visual lab</a><a href="#deep-notes">Memory &amp; pitfalls</a><a href="#practice">Test yourself</a>${p.number===12?'<a href="#dsa-drills">Coding drills</a>':""}<a href="#learning-evidence">Record evidence</a><a href="#mastery">Self-checks</a>${interviewQuestions.some(q=>q.lesson===l.id)?'<button id="lessonInterview" class="jump-interview">Interview questions · '+interviewQuestions.filter(q=>q.lesson===l.id).length+'</button>':""}</nav>
 ${depthMarkup(l)}
 ${l.teach&&idx===0?backendSetup(p):""}
 ${visualParts.has(p.number)?visualLabMarkup(l,p):` <section id="lab" class="lab" aria-label="Animated code trace">
   <div class="lab-title"><span class="lab-icon">⌘</span><strong>Visual lab</strong><span class="micro">Step through execution</span></div>
   <div class="lab-grid">
     <div class="code-pane"><div class="window-bar"><span class="window-dot"></span><span class="window-dot"></span><span class="window-dot"></span><span class="filename">${esc(p.label)}</span><button id="copyCode" class="copy">Copy code</button></div><div class="code-list" id="codeList">${l.code.split("\n").map((line,i)=>'<div class="code-line" data-line="'+(i+1)+'"><span class="line-no">'+(i+1)+'</span><span class="code-text">'+highlight(line)+'</span></div>').join("")}</div><div class="code-footer">${esc(p.footer)}</div></div>
     <div class="visual-pane"><div class="step-top"><span class="step-label">EXECUTION TRACE</span><span class="step-count" id="frameCount"></span></div><h3 class="step-title" id="frameTitle"></h3><div class="diagram" id="diagram" aria-live="polite"></div><p id="traceNote" class="trace-note"></p><div class="lab-controls"><button class="control" id="prevStep">Previous</button><button class="control primary" id="nextStep">Next step</button><button class="control play" id="autoStep">▶ Play</button><button class="control" id="resetStep">Reset</button></div><div class="timeline" id="timeline" aria-label="Trace steps"></div></div>
   </div>
 </section>
`}
 ${l.teach?`<section class="depth-verify"><div class="section-header"><div><h2>What should happen?</h2><p class="section-title-desc">Check the result when you try the code in your project.</p></div></div><article class="panel"><p>${esc(l.teach.expected)}</p></article><aside class="pitfall"><span class="warn-icon">!</span><div><strong>Common misconception</strong><span>${esc(l.pitfall)}</span></div></aside></section>`:`<aside class="pitfall"><span class="warn-icon">!</span><div><strong>Common misconception</strong><span>${esc(l.pitfall)}</span></div></aside>`}
 ${deepNotesMarkup(l)}
 <section id="practice"><div class="section-header"><div><h2>Practice without notes.</h2><p class="section-title-desc">Predict first. Reveal only after you attempt an answer.</p></div></div>
 <div class="practice-grid"><article class="panel"><span class="micro">Code prediction / concept checks</span><div id="quizProgress" class="small" style="margin-top:7px"></div><div id="quizQuestions"></div></article>
 <article class="panel"><span class="micro">Interview recall</span><h3>${esc(l.recall[0])}</h3><p>Say your explanation aloud. Include what it is, why it matters, and how it works.</p><button class="outline-btn recall-action" id="revealRecall">${revealed?"Hide answer":"Reveal model answer"}</button><div class="answer" id="recallAnswer" ${revealed?"":"hidden"}>${esc(l.recall[1])}</div></article>
 <article class="panel exercise"><div><span class="micro">Hands-on challenge</span><h3>Implement it yourself</h3><p>${esc(l.exercise)}</p></div><span class="icon-block">&lt;/&gt;</span></article></div>
 </section>
 ${p.number===12?dsaPracticeMarkup(l):""}
 ${learningEvidenceMarkup(l.id)}
 <section id="mastery"><div class="section-header"><div><h2>Lesson self-checks</h2><p class="section-title-desc">Use these prompts while you study. Record implementation, debugging and recall evidence when you can reproduce the results.</p></div></div><div class="mastery-grid"><article class="panel"><div id="checklist"></div></article><article class="panel notes"><h3><label for="notes">Lesson notes</label></h3><p>Write your own explanation or note a doubt.</p><textarea id="notes" placeholder="Explain it in your own words…">${esc(state.notes[l.id]||"")}</textarea><p id="notesStatus" aria-live="polite">Saved locally as you type.</p></article></div></section>
 <div class="reference">Reference and further reading: <a href="${esc(l.ref)}" target="_blank" rel="noopener noreferrer">${esc(p.refLabel)}</a></div>
 <div class="lesson-nav">${prev?'<button data-nav="'+prev.id+'"><small>Previous lesson</small><strong>'+esc(prev.title)+'</strong></button>':"<div></div>"}${next?'<button class="next" data-nav="'+next.id+'"><small>'+(partOf(next.id).number!==p.number?partName(partOf(next.id))+" · Next part":"Next lesson")+'</small><strong>'+esc(next.title)+'</strong></button>':'<button id="finishCourse" class="next end"><small>Course review</small><strong>Review your mastery</strong></button>'}</div>`;
 $("#copyCode").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(l.code);toast("Code copied");}catch{const ta=document.createElement("textarea");ta.value=l.code;ta.style.position="fixed";ta.style.opacity="0";document.body.append(ta);ta.select();try{if(document.execCommand("copy"))toast("Code copied");else toast("Select and copy the code manually.");}catch{toast("Select and copy the code manually.");}ta.remove();}});
 $("#prevStep").addEventListener("click",()=>{stopPlay();step=Math.max(0,step-1);renderFrame();});
 $("#nextStep").addEventListener("click",()=>{stopPlay();step=Math.min(l.frames.length-1,step+1);renderFrame();});
 $("#resetStep").addEventListener("click",()=>{stopPlay();step=0;renderFrame();});
 $("#autoStep").addEventListener("click",()=>{if(playTimer){stopPlay();renderFrame();return;}if(step===l.frames.length-1)step=0;playTimer=setInterval(()=>{if(step<l.frames.length-1)step++;if(step===l.frames.length-1)stopPlay();renderFrame();},2400);renderFrame();});
 $("#revealRecall").addEventListener("click",()=>{revealed=!revealed;if(revealed)recordAnswerExposure(l.id);$("#recallAnswer").hidden=!revealed;$("#revealRecall").textContent=revealed?"Hide answer":"Reveal model answer";});
 if($("#lessonInterview"))$("#lessonInterview").addEventListener("click",()=>openInterviewForLesson(l.id));
 $("#notes").addEventListener("input",e=>{state.notes[l.id]=e.target.value;save();});
 $("#saveLesson").addEventListener("click",()=>{
  const saved=!state.savedLessons?.[l.id];
  state.savedLessons={...state.savedLessons,[l.id]:saved};
  save();
  updateSavedLesson(l.id);
 });
 $("#completeLesson").addEventListener("click",()=>{
  const completed=!lessonCompleted(state,l.id);
  state.lessonCompletion[l.id]=completed?Date.now():false;
  if(save()){
   updateLessonCompletion(l.id);
   toast(completed?"Lesson marked complete":"Lesson completion cleared");
  }
 });
 document.querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",()=>openLesson(b.dataset.nav)));
 if($("#finishCourse"))$("#finishCourse").addEventListener("click",()=>setView("progress"));
 bindDeepNotes(l);bindDsaPractice(l);bindDepth(l);bindVisualLab();renderFrame();renderQuiz();renderChecklist();bindLearningEvidence(l.id);
 linkLessonSections($("#main"),l.id);
 const evidence=atlEvidenceMarkup(l);
 if(evidence){
  $("#mastery").insertAdjacentHTML("beforeend",`<details class="atl-evidence-details"${p.number===16?" open":""}><summary>Project 2029 evidence</summary>${evidence}</details>`);
  atlBindEvidence(l.id);
 }
}
function updateLessonCompletion(id){
 const button=$("#completeLesson");
 if(!button)return;
 const completed=lessonCompleted(state,id);
 button.setAttribute("aria-pressed",String(completed));
 button.textContent=completed?"✓ Completed":"Mark complete";
}
function updateSavedLesson(id){
 const button=$("#saveLesson"),saved=Boolean(state.savedLessons?.[id]);
 if(!button)return;
 button.setAttribute("aria-pressed",String(saved));
 button.textContent=saved?"★ Saved lesson":"☆ Save lesson";
}
function formatVisualValue(value,label){
 const text=String(value);
 if(text.startsWith("TABLE\n")){
   const [head,...rows]=text.slice(6).split("\n").map(r=>r.split("|"));
   return '<div class="mini-table-wrap"><table class="mini-table"><thead><tr>'+head.map(v=>'<th>'+esc(v)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 }
 if(label==="CPU TIMELINE"){
   return '<div class="cpu-timeline">'+text.split("|").map((v,i)=>'<span class="cpu-seg seg-'+(v.charCodeAt(0)%3)+'">'+esc(v)+'</span>').join("")+'</div>';
 }
 // Render concrete data structures as cells rather than a string of punctuation.
 if(/^\[[^\[\]\n]*\]$/.test(text)){
   const items=text.slice(1,-1).trim().split(/,\s*/).filter(Boolean);
   if(items.length)return '<span class="value-cells">'+items.map((x,i)=>'<span class="value-cell"><span>'+esc(x)+'</span><small>'+i+'</small></span>').join("")+'</span>';
 }
 if(/^(BUCKET|MAP)$/.test(label)&&text.includes(":")){
   return '<span class="entry-list">'+text.split("\n").map(row=>{const [key,...rest]=row.split(":");return '<span class="entry"><b>'+esc(key.trim())+'</b><span class="entry-link">›</span><span>'+esc(rest.join(":").trim())+'</span></span>';}).join("")+'</span>';
 }
 if(text.includes("\n")&&/^(STACK|MAIN frame|change frame|PRIVATE STATE|HEAP|OBJECT)/i.test(label)){
   return '<span class="stack-cells">'+text.split("\n").map(row=>'<span>'+esc(row)+'</span>').join("")+'</span>';
 }
 return esc(text);
}
function renderFrame(){
 const l=byId[active],f=l.frames[step];if(!$("#diagram"))return;
 $("#frameCount").textContent=(step+1)+" / "+l.frames.length;
 $("#frameTitle").textContent=f.title;
 $("#traceNote").textContent=f.note;
 if($("#vlCanvas"))drawVisualFrame(l,f);else{
 $("#diagram").dataset.count=f.boxes.length;
 $("#diagram").dataset.lesson=l.id;
 $("#diagram").dataset.part=String(partOf(l.id).number);
 $("#diagram").innerHTML=f.boxes.map((b,i)=>'<div class="node '+esc(b.type)+(i===f.active?" selected":"")+(String(b.value).startsWith("TABLE\n")?" table-node":"")+'" style="animation-delay:'+i*35+'ms"><div class="node-label">'+esc(b.label)+'</div><div class="node-value">'+formatVisualValue(b.value,b.label)+'</div></div>').join("");
 }
 document.querySelectorAll("[data-line]").forEach(el=>el.classList.toggle("active",Number(el.dataset.line)===f.line));
 const codeLine=document.querySelector(".code-line.active"),codeList=$("#codeList");
 if(codeLine&&codeList&&codeLine.offsetTop-codeList.offsetTop>codeList.clientHeight){codeList.scrollTop=Math.max(0,codeLine.offsetTop-codeList.offsetTop-codeList.clientHeight/2);}
 $("#prevStep").disabled=step===0;
 $("#nextStep").disabled=step===l.frames.length-1;
 $("#autoStep").textContent=playTimer?"Ⅱ Pause":"▶ Play";
 if(!$("#vlCanvas")){
 $("#timeline").innerHTML=l.frames.map((x,i)=>'<button type="button" class="'+(i<step?"done":i===step?"current":"")+'" aria-label="Step '+(i+1)+': '+esc(x.title)+'" '+(i===step?'aria-current="step"':'')+' data-step="'+i+'"></button>').join("");
 $("#timeline").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{stopPlay();step=Number(b.dataset.step);renderFrame();}));
 }
}
function renderQuiz(){
 const l=byId[active],qs=[l.predict,secondQuiz[l.id]],passed=state.quizAnswers[l.id]||[false,false];
 $("#quizProgress").textContent=passed.filter(Boolean).length+" / 2 questions passed";
 $("#quizQuestions").innerHTML=qs.map(([q,options,correct,explanation],j)=>'<div class="quiz-question '+(j?"second":"")+'"><h3>'+esc(q)+'</h3><div class="quiz-options">'+options.map((t,i)=>'<button type="button" class="option '+(choices[j]!==null&&i===correct?"correct":choices[j]===i?"wrong":"")+'" data-question="'+j+'" data-option="'+i+'" '+(choices[j]!==null?"disabled":"")+'><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(t)+'</span></button>').join("")+'</div><div aria-live="polite">'+(choices[j]===null?"":'<div class="feedback '+(choices[j]===correct?"":"bad")+'"><strong>'+(choices[j]===correct?"Correct.":"Not quite.")+'</strong> '+esc(explanation)+'</div><button class="outline-btn" data-retry="'+j+'" style="margin-top:10px">Try again</button>')+'</div></div>').join("");
 $("#quizQuestions").querySelectorAll("[data-option]").forEach(b=>b.addEventListener("click",()=>{
  const question=Number(b.dataset.question),option=Number(b.dataset.option);
  choices[question]=option;
  if(option===qs[question][2]){
   const completed=lessonCompleted(state,l.id);
   const answers=[...(state.quizAnswers[l.id]||[false,false])];
   answers[question]=true;
   state.quizAnswers[l.id]=answers;
   state.quiz[l.id]=answers.every(Boolean);
   if(!completed&&state.quiz[l.id]&&state.lessonCompletion[l.id]!==false)state.lessonCompletion[l.id]=Date.now();
   save();
  }
  renderQuiz();renderChecklist();updateLearningEvidenceStatus(l.id);updateLessonCompletion(l.id);updateSidebar();
 }));
 $("#quizQuestions").querySelectorAll("[data-retry]").forEach(b=>b.addEventListener("click",()=>{choices[Number(b.dataset.retry)]=null;renderQuiz();}));
}
function partCards(){
 return parts.map(p=>{const c=p.ids.filter(mastered).length,percent=Math.round(c/p.ids.length*100);return '<article class="course-card part-'+p.number+'"><div class="course-card-top"><span class="course-number">'+String(p.number).padStart(2,"0")+'</span><span class="course-label">'+esc(p.tag)+'</span></div><h3>'+esc(p.title)+'</h3><p>'+esc(p.desc)+'</p><div class="course-topics">'+p.groups.map(g=>'<span>'+esc(g.title)+'</span>').join("")+'</div><div class="course-progress-line"><strong>'+c+' / '+p.ids.length+' mastered</strong><span>'+percent+'%</span></div><div class="track"><div style="width:'+percent+'%"></div></div><button class="solid-btn course-continue" data-part="'+p.number+'">'+(c===p.ids.length?"Review part":p.ids.some(id=>state.visited[id])?"Continue part":"Start part")+'</button></article>';}).join("");
}
function bindPartButtons(){
 document.querySelectorAll("[data-part]").forEach(b=>b.addEventListener("click",()=>{const p=parts.find(p=>p.number===Number(b.dataset.part));if(p)openLesson(state.lastByPart?.[p.number]&&p.ids.includes(state.lastByPart[p.number])?state.lastByPart[p.number]:firstUnmastered(p));}));
}
function renderRoadmap(){
 const m=masterTotal();
 $("#main").innerHTML='<section class="hero roadmap-hero"><div><h1>Engineering roadmap</h1><p>Work through Java, computer science, backend development and production systems at your own pace.</p><div class="iq-hero-actions"><button id="continueRoadmap" class="solid-btn lime">Continue current lesson</button><button id="roadmapProjects" class="outline-btn">Build projects</button><button id="roadmapInterview" class="outline-btn iq-hero-btn">Interview bank · '+interviewQuestions.length.toLocaleString()+'</button></div></div><div class="hero-number">'+parts.length+'<small>COURSE PARTS</small></div></section><div class="stat-trio"><div class="stat"><b>'+lessons.length+'</b><span>Lessons</span></div><div class="stat"><b>'+lessons.length*2+'</b><span>Concept questions</span></div><div class="stat"><b>'+m+'</b><span>Mastered</span></div></div><div class="section-header"><h2>Course parts</h2><label class="roadmap-filter"><span class="search-icon" aria-hidden="true"></span><input id="roadmapFilter" type="search" placeholder="Find a course part" aria-label="Filter course parts"></label></div><p class="small roadmap-count" id="roadmapCount" aria-live="polite">'+parts.length+' parts</p><div class="course-grid">'+partCards()+'</div>';
 $("#continueRoadmap").addEventListener("click",()=>openLesson(active));$("#roadmapProjects").addEventListener("click",()=>setView("projects"));$("#roadmapInterview").addEventListener("click",()=>{iqFilters={part:0,category:"all",status:"all",search:"",lesson:""};iqReset();setView("interview");});bindPartButtons();
 const cards=[...document.querySelectorAll(".course-card")];
 $("#roadmapFilter").addEventListener("input",event=>{
  const words=searchWords(event.target.value);
  let matches=0;
  cards.forEach((card,index)=>{
   const part=parts[index];
   const content=normalizeSearch([part.title,part.short,part.tag,part.desc,...part.ids.map(id=>byId[id].title)].join(" "));
   card.hidden=!words.every(word=>content.includes(word));
   if(!card.hidden)matches++;
  });
  $("#roadmapCount").textContent=matches?matches+(matches===1?" part":" parts"):"No parts match. Try a broader topic.";
 });
}
let progressPart=0;
function renderProgress(){
 const p=parts.find(p=>p.number===progressPart)||currentPart();
 const evidence=Object.fromEntries(lessons.map(lesson=>[lesson.id,learningStatus(state,lesson.id)]));
 const dimensions=[["opened","Opened"],["completed","Completed"],["understood","Understanding"],["implemented","Implementation"],["debugged","Debugging"],["retained","Seven-day retention"],["mastered","Mastered"]];
 const counts=Object.values(evidence);
 $("#main").innerHTML=`<section class="hero"><div><h1>Engineering progress</h1><p>Track what you’ve studied and what you can explain, build, debug and recall.</p></div></section>
 <div class="stat-trio">${dimensions.map(([key,label])=>`<div class="stat"><b>${counts.filter(item=>item[key]).length}</b><span>${label}</span></div>`).join("")}</div>
 <div class="section-header"><div><h2>Progress by part</h2><p class="section-title-desc">Counts show mastered lessons.</p></div><button id="resume" class="solid-btn lime">Resume study</button></div>
 <div class="part-progress-list">${parts.map(part=>{
  const count=part.ids.filter(id=>evidence[id].mastered).length;
  return `<button class="part-progress-row ${part===p?"active":""}" aria-pressed="${part===p}" data-progress-part="${part.number}"><span class="part-progress-number">${String(part.number).padStart(2,"0")}</span><span class="part-progress-title"><b>${esc(part.title)}</b><span class="track"><span style="display:block;background:#7ca04e;height:100%;width:${100*count/part.ids.length}%"></span></span></span><span class="small">${count}/${part.ids.length}</span></button>`;
 }).join("")}</div>
 <div class="section-header"><h2>${esc(p.title)}</h2></div>
 <div class="progress-panels">${p.groups.map(unit=>`<article class="panel"><div class="unit-summary"><h3>${esc(unit.title)}</h3></div><div class="unit-progress">${unit.ids.map(id=>{
  return `<div class="progress-row"><span class="text">${esc(byId[id].title)}</span><span class="subtle">${evidence[id].score}/8</span><button data-open="${id}">Study</button></div>`;
 }).join("")}</div></article>`).join("")}</div>
 ${retentionPanelMarkup()}
 <div class="section-header"><h2>Recall practice</h2><button id="toReview" class="solid-btn">Practice recall</button></div>
 <p class="small">Progress stays on this device when you study offline. Use Sync to carry it to your phone.</p>`;
 const labs=labsFeature();
 $("#main .stat-trio").insertAdjacentHTML("afterend",progressBackupMarkup());
 bindProgressBackup();
 if(labs)$("#main").insertAdjacentHTML("beforeend",labs.dashboard());
 $("#resume").addEventListener("click",()=>openLesson(active));bindRetentionPanel();$("#toReview").addEventListener("click",()=>setView("review"));
 document.querySelectorAll("[data-progress-part]").forEach(b=>b.addEventListener("click",()=>{progressPart=Number(b.dataset.progressPart);renderProgress();$(`[data-progress-part="${progressPart}"]`).focus({preventScroll:true});}));
 document.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>openLesson(b.dataset.open)));
}
function recallScope(){
 const companyIds=reviewCompany?new Set(companyLessonIds(reviewCompany)):null;
 return lessons.filter(l=>(!companyIds||companyIds.has(l.id))&&(!reviewPart||partOf(l.id).number===reviewPart));
}
function companyReviewHash(company,mode="scheduled",id=""){
 return "#review/company/"+company.id+(mode==="scheduled"?"":"/"+mode)+(id?"/"+encodeURIComponent(id):"");
}
function buildReviewList(){
 reviewIds=recallScope().filter(l=>
  reviewMode==="all"||due(l.id)&&(reviewMode!=="scheduled"||learningReviewDate(state,l.id)!=null))
  .map(l=>l.id).filter(id=>!reviewedSession.has(id));
 if(reviewMode==="scheduled")reviewIds.sort((a,b)=>learningReviewDate(state,a)-learningReviewDate(state,b));
 reviewIndex=Math.min(reviewIndex,Math.max(0,reviewIds.length-1));
}
function renderReviewSession(){
 reviewedSession=new Set();
 reviewIndex=0;
 reviewRevealed=false;
 reviewAttempt="";
 const segments=location.hash.split("/");
 const [mode,target]=reviewCompany?segments.slice(3):segments.slice(1);
 reviewPart=reviewMode==="scheduled"||mode==="card"||mode==="study"?0:currentPart().number;
 buildReviewList();
 reviewIndex=Math.max(0,reviewIds.findIndex(id=>encodeURIComponent(id)===target));
 if(mode==="study"&&reviewIds[reviewIndex]&&encodeURIComponent(reviewIds[reviewIndex])===target){
  recordAnswerExposure(reviewIds[reviewIndex]);
  reviewEligible=false;
  reviewRevealed=true;
 }
 renderReview();
}
function focusReviewCard(){
 const prompt=$("#reviewPrompt");
 prompt.focus({preventScroll:true});
 prompt.closest("article, .empty").scrollIntoView({block:"start",behavior:"instant"});
}
function renderReview(){
 const scope=recallScope();
 const dueCount=scope.filter(l=>learningReviewDate(state,l.id)!=null&&due(l.id)).length;
 const learned=scope.filter(l=>state.reviews[l.id]?.last!=null).length;
 const id=reviewIds[reviewIndex],l=byId[id];
 const companies=l?careerCompaniesFor(id):[];
 $("#main").innerHTML='<section class="hero"><div><h1>Recall practice</h1><p>Answer aloud, reveal the model answer, then rate your confidence to schedule your next review.</p></div><div class="hero-number">'+dueCount+'<small>SCHEDULED &amp; DUE</small></div></section><div class="stat-trio"><div class="stat"><b>'+scope.length+'</b><span>Total flashcards</span></div><div class="stat"><b>'+learned+'</b><span>Previously reviewed</span></div><div class="stat"><b>'+reviewedSession.size+'</b><span>Reviewed this session</span></div></div><div class="review-controls"><label class="review-scope">Subject <select id="reviewPart" aria-label="Recall subject"><option value="0">All parts</option>'+parts.map(p=>'<option value="'+p.number+'" '+(reviewPart===p.number?"selected":"")+'>'+partName(p)+' · '+esc(p.short)+'</option>').join("")+'</select></label><div class="segment" aria-label="Recall filter">'+[["due","New & due"],["scheduled","Scheduled only"],["all","All cards"]].map(([mode,label])=>'<button data-mode="'+mode+'" aria-pressed="'+(reviewMode===mode)+'" class="'+(reviewMode===mode?"active":"")+'">'+label+'</button>').join("")+'</div><button id="shuffle" class="outline-btn" '+(!l?"disabled":"")+'>Shuffle</button></div>'+
 (reviewCompany?`<p class="small career-recall-scope"><a href="${companyHref(reviewCompany.id)}">Back to ${esc(reviewCompany.name)} preparation</a> · Company recall queue</p>`:"")+
 (l?`<article class="review-card"><div class="review-card-top"><span class="micro">${esc(l.title)}</span><span class="small">${reviewIndex+1} / ${reviewIds.length}</span></div>
 <div class="review-content"><h2 id="reviewPrompt" tabindex="-1">${esc(l.recall[0])}</h2>
 ${companies.length?`<details class="review-company-paths"><summary>Used in ${companies.length} company ${companies.length===1?"path":"paths"}</summary><p>${companies.map(company=>`<a href="${companyHref(company.id)}">${esc(company.name)}</a>`).join(" · ")}</p></details>`:""}
 ${reviewRevealed?`<div class="answer" id="reviewAnswer" tabindex="-1">${esc(l.recall[1])}</div>
 ${reviewAttempt?`<details><summary>Your attempt</summary><p>${esc(reviewAttempt)}</p></details>`:'<p class="small">Answer viewed. Try this card from memory on your next pass.</p>'}`:
 `<form id="reviewAttemptForm" class="atl-form"><label>Answer from memory <textarea id="reviewAttempt" rows="3" minlength="12" maxlength="1600" required></textarea></label>
 <div class="progress-backup-actions"><button id="revealCard" class="solid-btn lime" type="submit">Check my recall</button><button id="reviewStudyAnswer" class="outline-btn" type="button">Study the answer</button></div></form>`}
 ${reviewRevealed&&reviewAttempt&&!reviewEligible?'<p class="small">This warm-up did not reschedule the card. Rate an independent attempt once the card is due and enough time has passed since viewing the answer.</p>':""}
 </div>${reviewRevealed&&reviewAttempt&&reviewEligible?`<div class="review-ratings">${[[0,"Again"],[1,"Hard"],[3,"Good"],[7,"Easy"]].map(([rating,label])=>`<button data-rating="${rating}">${label}<span>${rating===0?"In 10 minutes":formatDate(learningReviewRecord(state.reviews[id],rating,Date.now()).due)}</span></button>`).join("")}</div>`:""}</article>
 <div class="review-nav"><button class="outline-btn" id="cardPrev" ${reviewIndex===0?"disabled":""}>Previous</button><button class="outline-btn" id="cardLesson">Study lesson</button><button class="outline-btn" id="cardNext" ${reviewIndex===reviewIds.length-1?"disabled":""}>Next card</button></div>`:'<div class="empty"><h2 id="reviewPrompt" tabindex="-1">Nothing left in this session</h2><p>Return when a scheduled card is due or practice from the full deck.</p><button id="restartReview" class="solid-btn lime" style="margin-top:15px">Practice all cards</button></div>')+
 reviewQueueMarkup(scope);
 $("#reviewPart").value=String(reviewPart);$("#reviewPart").addEventListener("change",e=>{
  reviewPart=Number(e.target.value);reviewIndex=0;reviewRevealed=false;reviewedSession=new Set();
  buildReviewList();renderReview();$("#reviewPart").focus({preventScroll:true});
 });
 document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{
  reviewMode=b.dataset.mode;
  history.replaceState(null,"",viewHash("review"));
  reviewIndex=0;reviewRevealed=false;reviewedSession=new Set();buildReviewList();renderReview();
  $(`[data-mode="${reviewMode}"]`).focus({preventScroll:true});
 }));
 $("#shuffle").addEventListener("click",()=>{for(let i=reviewIds.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[reviewIds[i],reviewIds[j]]=[reviewIds[j],reviewIds[i]];}reviewIndex=0;reviewRevealed=false;renderReview();focusReviewCard();});
 if(!l){$("#restartReview").addEventListener("click",()=>{reviewedSession=new Set();reviewMode="all";history.replaceState(null,"",viewHash("review"));reviewIndex=0;reviewRevealed=false;buildReviewList();renderReview();$("#revealCard")?.focus();});return;}
 $("#reviewAttemptForm")?.addEventListener("submit",event=>{
  event.preventDefault();
  const input=$("#reviewAttempt");
  const text=input.value.trim();
  if(text.length<12){input.setCustomValidity("Enter your attempt before checking the answer.");input.reportValidity();return;}
  const now=Date.now();
  reviewEligible=learningReviewEligible(state,id,now);
  reviewPriorExposure=state.reviews[id]?.viewedAt??null;
  reviewOpenedAt=now;
  recordAnswerExposure(id,now,false);
  reviewAttempt=text;reviewRevealed=true;renderReview();$("#reviewAnswer").focus();
 });
 $("#reviewAttempt")?.addEventListener("input",event=>event.target.setCustomValidity(""));
 $("#reviewStudyAnswer")?.addEventListener("click",()=>{recordAnswerExposure(id);reviewEligible=false;reviewAttempt="";reviewRevealed=true;renderReview();$("#reviewAnswer").focus();});
 document.querySelectorAll("[data-rating]").forEach(b=>b.addEventListener("click",()=>{
  const rating=Number(b.dataset.rating),now=Date.now();
  reloadCourseProgress();
  if(state.reviews[id]?.viewedAt!==reviewOpenedAt||(state.reviews[id]?.last??0)>=reviewOpenedAt){
   reviewEligible=false;renderReview();
   toast("This review changed in another window.");
   return;
  }
  state.reviews[id]=learningReviewRecord({...state.reviews[id],viewedAt:reviewPriorExposure},rating,now,state.lessonEvidence[id]?.explain?.at);
  save();
  reviewedSession.add(id);reviewRevealed=false;buildReviewList();renderReview();focusReviewCard();
  toast(rating===0?"Review again in 10 minutes":"Next review: "+formatDate(state.reviews[id].due));
 }));
 $("#cardPrev").addEventListener("click",()=>{reviewIndex--;reviewRevealed=false;renderReview();focusReviewCard();});
 $("#cardNext").addEventListener("click",()=>{reviewIndex++;reviewRevealed=false;renderReview();focusReviewCard();});
 $("#cardLesson").addEventListener("click",()=>{lessonCompany=reviewCompany;openLesson(id);});
}
function reviewQueueMarkup(scope){
 const ids=new Set(scope.map(lesson=>lesson.id));
 const queue=learningReviewQueue(state).filter(item=>ids.has(item.id)&&!reviewedSession.has(item.id));
 if(!queue.length)return "";
 return `<details class="panel career-recall-list"><summary>Due queue · ${queue.length} ${queue.length===1?"lesson":"lessons"}</summary>
 <ul>${queue.map(({id})=>{
  const companies=careerCompaniesFor(id);
  return `<li data-recall-queue="${id}"><a href="${reviewCompany?companyReviewHash(reviewCompany,"card",id):"#review/card/"+id}">${esc(byId[id].title)}</a>${companies.length?`<span class="small"> · ${esc(companies.map(company=>company.name).join(", "))}</span>`:""}</li>`;
 }).join("")}</ul></details>`;
}
const workspaceViews=new Set(["home","roadmap","study","review","interview","projects","labs","progress","project-2029"]);
const lessonSections=new Set(["lab","concepts","deep-notes","practice","mastery","learning-evidence","debug-challenge","dsa-drills"]);
function linkLessonSections(container,id){
 container.querySelectorAll('a[href^="#"]').forEach(link=>{
  const section=link.getAttribute("href").slice(1);
  if(lessonSections.has(section))link.setAttribute("href",lessonHash(id,section,lessonCompany));
 });
}
function routeStudyHash(initial=false){
 const careerPath=project2029Path(location.hash);
 if(careerPath&&careerPath!==location.hash)history.replaceState(null,"",careerPath);
 let segments;
 try{segments=location.hash.slice(1).split("/").map(decodeURIComponent);}
 catch{segments=[];}
 const [destination,item,section,scope,companyId]=segments;
 lessonCompany=destination==="lesson"?projectCompany(section==="from"?scope:scope==="from"?companyId:null):null;
 if(destination==="lesson"&&Object.hasOwn(byId,item))
  return openLesson(item,lessonSections.has(section)?section:"",true,!initial);
 if(destination==="study"){
  history.replaceState(null,"",lessonHash(active));
  return openLesson(active,"",true,!initial);
 }
 // Retain existing bookmarks to lesson sections.
 if(lessonSections.has(destination))return openLesson(active,destination,true,!initial);
 let focusPractice;
 reviewCompany=null;
 if(destination==="review"){
  reviewCompany=item==="company"?projectCompany(section):null;
  const mode=reviewCompany?scope??"scheduled":item;
  reviewMode=["card","study","all"].includes(mode)?"all":mode==="scheduled"?"scheduled":"due";
  if(reviewMode==="scheduled"||mode==="card"||mode==="study")focusPractice=focusReviewCard;
 }
 if(destination==="project-2029"&&item==="company"&&projectCompany(section)&&atlData().lastCompany!==section){
  atlSave({lastCompany:section,lastCompanyAt:Date.now()});
 }
 if(destination==="interview"){
  const id=item==="lesson"&&Object.hasOwn(byId,section)?section:"";
  const question=interviewQuestions.find(entry=>entry.id===item);
  iqFilters={part:question?.part||(id?partOf(id).number:0),category:"all",status:item==="revise"?"revise":"all",search:"",lesson:id};
  iqReset(question?.id);
  if(question||id||item==="revise")focusPractice=focusInterviewPrompt;
 }
 if(destination==="projects")selectedProject=projectTracks.find(project=>project.id===item)?.id||projectTracks[0].id;
 const pinpoint=view==="labs"&&destination==="labs"&&section==="source"&&$(".labs-code-lines");
 setView(workspaceViews.has(destination)?destination:"home",!initial&&!pinpoint&&!focusPractice,null);
 focusPractice?.();
}
$("#main").addEventListener("click",event=>{
 if(view!=="study"||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const anchor=event.target.closest('a[href^="#"]');
 if(anchor?.hash===location.hash&&anchor.hash.startsWith(lessonHash(active)+"/")){
  event.preventDefault();
  routeStudyHash();
 }
});
bindWorkspaceSearch();
window.addEventListener("hashchange",()=>routeStudyHash());
routeStudyHash(true);
StudySync.start();
