"use strict";
const $=s=>document.querySelector(s);
const esc=x=>String(x??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
function labsFeature(){try{return GroundworkLabs;}catch{return null;}}
const STORE="groundwork-java17-v2";
let state={current:"runtime",checks:{},quiz:{},quizAnswers:{},notes:{},reviews:{},visited:{},interviews:{},interviewSaved:{},visualSeen:{},teachDepth:{},dsaSolved:{},masteryV2:{},masteryReady:{},masteryFollowups:{},masteryRetention:{},projectDone:{},projectNotes:{}};
try{const saved=JSON.parse(localStorage.getItem(STORE));if(saved&&typeof saved==="object"){state={...state,...saved};if(!byId[state.current])state.current="runtime";}}catch{}
function save(){try{localStorage.setItem(STORE,JSON.stringify(state));}catch{}}
function doneCount(id){return masteryFlags(id).filter(Boolean).length;}
const mastered=id=>doneCount(id)===8;
const masterTotal=()=>lessons.filter(l=>mastered(l.id)).length;
let view="study",active=state.current,step=0,playTimer=null,choices=[null,null],revealed=false;
let reviewMode="due",reviewPart=0,reviewIds=[],reviewIndex=0,reviewRevealed=false,reviewedSession=new Set();
let toastTimer;
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2000);}
function stopPlay(){if(playTimer){clearInterval(playTimer);playTimer=null;}}
function formatDate(d){return new Date(d).toLocaleDateString(undefined,{month:"short",day:"numeric"});}
function due(id){return !state.reviews[id]||state.reviews[id].due<=Date.now();}
function courseProgress(){
 const count=masterTotal();
 $("#topCount").textContent=count+" / "+lessons.length+" mastered";
 $("#topBar").style.width=(count/lessons.length*100)+"%";
 document.querySelectorAll(".tab").forEach(b=>{b.classList.toggle("active",b.dataset.view===view);b.setAttribute("aria-current",b.dataset.view===view?"page":"false");});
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
function closeMenu(){ $("#side").classList.remove("open");$("#scrim").hidden=true;$("#menuToggle").setAttribute("aria-expanded","false");}
$("#menuToggle").addEventListener("click",()=>{const open=$("#side").classList.toggle("open");$("#scrim").hidden=!open;$("#menuToggle").setAttribute("aria-expanded",String(open));});
$("#scrim").addEventListener("click",closeMenu);
$("#search").addEventListener("input",updateSidebar);
$("#partSelect").innerHTML=parts.map(p=>'<option value="'+p.number+'">'+partName(p)+" · "+esc(p.short)+'</option>').join("");
$("#partSelect").addEventListener("change",()=>{const p=parts.find(p=>p.number===Number($("#partSelect").value));if(p){$("#search").value="";openLesson(state.lastByPart?.[p.number]&&p.ids.includes(state.lastByPart[p.number])?state.lastByPart[p.number]:firstUnmastered(p));$("#side").scrollTop=0;}});
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{
 if(b.dataset.view==="atlassian"&&location.hash!==atlRoot){location.hash=atlRoot;return;}
 if(b.dataset.view==="labs"&&view!=="labs"){location.hash="labs";return;}
 setView(b.dataset.view);
}));
$("#brandLink").addEventListener("click",e=>{e.preventDefault();setView("roadmap");});
function setView(v,scroll=true){stopPlay();closeMenu();const labs=labsFeature();labs?.leave();atlLeave();view=v;document.body.classList.toggle("labs-view",v==="labs");
 document.body.classList.toggle("atlassian-view",v==="atlassian");
 if((v!=="labs"&&/^#labs(?:\/|$)/.test(location.hash))||(v!=="atlassian"&&/^#project-atlassian-2029(?:\/|$)/.test(location.hash))||(v!=="study"&&location.hash.startsWith("#lesson/")))history.replaceState(null,"",location.pathname+location.search);
 if(v!=="study"||!visualParts.has(partOf(active).number))document.body.classList.remove("vl-focus");
 if(v==="study")renderLesson();else if(v==="review"){reviewedSession=new Set();reviewIndex=0;reviewRevealed=false;reviewPart=currentPart().number;buildReviewList();renderReview();}else if(v==="roadmap")renderRoadmap();else if(v==="interview")renderInterview();else if(v==="projects")renderProjects();else if(v==="atlassian")atlRender();else if(v==="labs"){if(labs)labs.mount();else renderLabsUnavailable();}else renderProgress();
 updateSidebar();if(scroll)window.scrollTo({top:0,behavior:"instant"});
 if(v==="atlassian")document.querySelector('[data-view="atlassian"]').scrollIntoView({block:"nearest",inline:"nearest"});
}
function renderLabsUnavailable(){
 $("#main").innerHTML='<section class="panel"><h1>Groundwork Labs couldn’t load</h1><p>Reload this page. If you’re running Groundwork locally and just updated it, restart the local server first.</p><button class="outline-btn" id="retryLabs">Reload Labs</button></section>';
 $("#retryLabs").addEventListener("click",()=>location.reload());
}
function openLesson(id){
 if(!byId[id])return;stopPlay();const changedPart=partOf(active).number!==partOf(id).number;active=id;state.current=id;state.lastByPart={...state.lastByPart,[partOf(id).number]:id};state.visited[id]=true;save();if(changedPart){$("#search").value="";$("#side").scrollTop=0;}step=0;choices=[null,null];revealed=false;
 setView("study");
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
 state.visited[l.id]=true;state.lastByPart={...state.lastByPart,[p.number]:l.id};save();
 $("#main").innerHTML=`
 <div class="crumb"><span>${partName(p)}</span><i>/</i><span>${esc(unit.title)}</span><i>/</i><strong>Lesson ${idx+1} of ${p.ids.length}</strong></div>
 <div class="lesson-head"><div><div class="meta"><span class="pill green">${esc(p.short)}</span><span class="pill">Lesson ${String(idx+1).padStart(2,"0")}</span></div><h1>${esc(l.title)}</h1><div class="question">${esc(l.question)}</div></div><div class="lesson-check" aria-label="Lesson mastery"><strong id="lessonScore">${doneCount(l.id)}/8</strong><span>checkpoints</span><div class="track"><div id="lessonBar" style="width:${doneCount(l.id)*12.5}%"></div></div></div></div>
 
 <nav class="jump" aria-label="Lesson sections"><a href="#lab">Visual lab</a><a href="#concepts">Learning levels</a><a href="#deep-notes">Memory &amp; pitfalls</a><a href="#practice">Test yourself</a>${p.number===12?'<a href="#dsa-drills">Coding drills</a>':""}<a href="#mastery">Mastery checklist</a>${interviewQuestions.some(q=>q.lesson===l.id)?'<button id="lessonInterview" class="jump-interview">Interview questions · '+interviewQuestions.filter(q=>q.lesson===l.id).length+'</button>':""}</nav>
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
 <section id="mastery"><div class="section-header"><div><h2>Mastery checklist</h2><p class="section-title-desc">Earn all eight checkpoints, including a recall test after seven days. This is self-assessed; verify your code locally.</p></div></div><div class="mastery-grid"><article class="panel"><div id="checklist"></div></article><article class="panel notes"><span class="micro">Your notes</span><h3>What clicked?</h3><p>Write your own explanation or note a doubt. Notes are saved on this browser.</p><textarea id="notes" placeholder="Explain it in your own words…">${esc(state.notes[l.id]||"")}</textarea><p id="notesStatus" aria-live="polite">Saved locally as you type.</p></article></div></section>
 ${atlEvidenceMarkup(l)}
 <div class="reference">Reference and further reading: <a href="${esc(l.ref)}" target="_blank" rel="noopener noreferrer">${esc(p.refLabel)}</a></div>
 <div class="lesson-nav">${prev?'<button data-nav="'+prev.id+'"><small>Previous lesson</small><strong>'+esc(prev.title)+'</strong></button>':"<div></div>"}${next?'<button class="next" data-nav="'+next.id+'"><small>'+(partOf(next.id).number!==p.number?partName(partOf(next.id))+" · Next part":"Next lesson")+'</small><strong>'+esc(next.title)+'</strong></button>':'<button id="finishCourse" class="next end"><small>Course review</small><strong>Review your mastery</strong></button>'}</div>`;
 $("#copyCode").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(l.code);toast("Code copied");}catch{const ta=document.createElement("textarea");ta.value=l.code;ta.style.position="fixed";ta.style.opacity="0";document.body.append(ta);ta.select();try{if(document.execCommand("copy"))toast("Code copied");else toast("Select and copy the code manually.");}catch{toast("Select and copy the code manually.");}ta.remove();}});
 $("#prevStep").addEventListener("click",()=>{stopPlay();step=Math.max(0,step-1);renderFrame();});
 $("#nextStep").addEventListener("click",()=>{stopPlay();step=Math.min(l.frames.length-1,step+1);renderFrame();});
 $("#resetStep").addEventListener("click",()=>{stopPlay();step=0;renderFrame();});
 $("#autoStep").addEventListener("click",()=>{if(playTimer){stopPlay();renderFrame();return;}if(step===l.frames.length-1)step=0;playTimer=setInterval(()=>{if(step<l.frames.length-1)step++;if(step===l.frames.length-1)stopPlay();renderFrame();},2400);renderFrame();});
 $("#revealRecall").addEventListener("click",()=>{revealed=!revealed;$("#recallAnswer").hidden=!revealed;$("#revealRecall").textContent=revealed?"Hide answer":"Reveal model answer";});
 if($("#lessonInterview"))$("#lessonInterview").addEventListener("click",()=>openInterviewForLesson(l.id));
 $("#notes").addEventListener("input",e=>{state.notes[l.id]=e.target.value;save();});
 document.querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",()=>openLesson(b.dataset.nav)));
 if($("#finishCourse"))$("#finishCourse").addEventListener("click",()=>setView("progress"));
 bindDeepNotes(l);atlBindEvidence(l.id);bindDsaPractice(l);bindDepth(l);bindVisualLab();renderFrame();renderQuiz();renderChecklist();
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
 $("#quizQuestions").querySelectorAll("[data-option]").forEach(b=>b.addEventListener("click",()=>{const j=Number(b.dataset.question),i=Number(b.dataset.option);choices[j]=i;if(i===qs[j][2]){const arr=[...(state.quizAnswers[l.id]||[false,false])];arr[j]=true;state.quizAnswers[l.id]=arr;state.quiz[l.id]=arr.every(Boolean);save();}renderQuiz();renderChecklist();updateSidebar();}));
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
 $("#main").innerHTML='<section class="hero roadmap-hero"><div><div class="micro">Your curriculum</div><h1>Think like an engineer.</h1><p>'+parts.length+' connected parts. Learn each concept, trace how it works, build or test it yourself, then recall it without notes.</p><div class="iq-hero-actions"><button id="continueRoadmap" class="solid-btn lime">Continue current lesson</button><button id="roadmapProjects" class="outline-btn">Build projects</button><button id="roadmapInterview" class="outline-btn iq-hero-btn">Interview bank · '+interviewQuestions.length+'</button></div></div><div class="hero-number">'+parts.length+'<small>COURSE PARTS</small></div></section><div class="stat-trio"><div class="stat"><b>'+lessons.length+'</b><span>Lessons</span></div><div class="stat"><b>'+lessons.length*2+'</b><span>Concept questions</span></div><div class="stat"><b>'+m+'</b><span>Mastered</span></div></div><div class="section-header"><div><h2>Study roadmap</h2><p class="section-title-desc">Choose any part. Your notes and checkpoints remain saved.</p></div></div><div class="course-grid">'+partCards()+'</div>';
 $("#continueRoadmap").addEventListener("click",()=>openLesson(active));$("#roadmapProjects").addEventListener("click",()=>setView("projects"));$("#roadmapInterview").addEventListener("click",()=>{iqFilters={part:0,category:"all",status:"all",search:"",lesson:""};iqReset();setView("interview");});bindPartButtons();
}
let progressPart=0;
function renderProgress(){
 const m=masterTotal(),visited=lessons.filter(l=>state.visited[l.id]).length,passed=lessons.filter(l=>state.quiz[l.id]).length,allChecks=lessons.reduce((n,l)=>n+doneCount(l.id),0);
 const p=parts.find(p=>p.number===progressPart)||currentPart();
 $("#main").innerHTML='<section class="hero"><div><div class="micro">Engineering mastery</div><h1>Your engineering foundation.</h1><p>Mastery requires all eight skills, including independent practice, three follow-ups and delayed recall. Reading alone does not count.</p></div><div class="hero-number">'+Math.round(m/lessons.length*100)+'%<small>COURSE MASTERED</small></div></section><div class="stat-trio"><div class="stat"><b>'+m+' / '+lessons.length+'</b><span>Lessons mastered</span></div><div class="stat"><b>'+allChecks+' / '+lessons.length*8+'</b><span>Checkpoints</span></div><div class="stat"><b>'+passed+'</b><span>Lesson quizzes passed</span></div></div><div class="section-header"><div><h2>Progress by part</h2><p class="section-title-desc">'+visited+' lessons opened · '+(lessons.length-visited)+' yet to open</p></div><button id="resume" class="solid-btn lime">Resume study</button></div><div class="part-progress-list">'+parts.map(x=>{const c=x.ids.filter(mastered).length;return '<button class="part-progress-row '+(x.number===p.number?"active":"")+'" data-progress-part="'+x.number+'"><span class="part-progress-number">'+String(x.number).padStart(2,"0")+'</span><span class="part-progress-title"><b>'+esc(x.title)+'</b><span class="track"><span style="display:block;background:#7ca04e;width:'+(100*c/x.ids.length)+'%;height:100%"></span></span></span><span class="small">'+c+'/'+x.ids.length+'</span></button>';}).join("")+'</div><div class="section-header"><div><h2>'+esc(p.title)+'</h2><p class="section-title-desc">Lesson checkpoints</p></div></div><div class="progress-panels">'+p.groups.map(u=>{const c=u.ids.filter(mastered).length;return '<article class="panel"><div class="unit-summary"><h3>'+esc(u.title)+'</h3><span class="small">'+c+'/'+u.ids.length+'</span></div><div class="track"><div style="width:'+100*c/u.ids.length+'%"></div></div><div class="unit-progress">'+u.ids.map(id=>'<div class="progress-row"><span class="lesson-status '+(mastered(id)?"mastered":doneCount(id)?"partial":"")+'">'+(mastered(id)?"✓":doneCount(id)||"·")+'</span><span class="text">'+esc(byId[id].title)+'</span><span class="subtle">'+doneCount(id)+'/8</span><button data-open="'+id+'">Study</button></div>').join("")+'</div></article>';}).join("")+'</div>'+retentionPanelMarkup()+'<div class="section-header"><h2>Keep it fresh.</h2><button id="toReview" class="solid-btn">Practice recall</button></div><p class="small">Your progress, notes and recall scheduling are stored in this browser, not synced between devices.</p>';
 const labs=labsFeature();
 if(labs)$("#main").insertAdjacentHTML("beforeend",labs.dashboard());
 $("#resume").addEventListener("click",()=>openLesson(active));bindRetentionPanel();$("#toReview").addEventListener("click",()=>setView("review"));
 document.querySelectorAll("[data-progress-part]").forEach(b=>b.addEventListener("click",()=>{progressPart=Number(b.dataset.progressPart);renderProgress();}));
 document.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>openLesson(b.dataset.open)));
}
function buildReviewList(){
 reviewIds=lessons.filter(l=>(!reviewPart||partOf(l.id).number===reviewPart)&&(reviewMode==="all"||due(l.id))).map(l=>l.id).filter(id=>!reviewedSession.has(id));
 reviewIndex=Math.min(reviewIndex,Math.max(0,reviewIds.length-1));
}
function renderReview(){
 const scope=lessons.filter(l=>!reviewPart||partOf(l.id).number===reviewPart);
 const dueCount=scope.filter(l=>due(l.id)).length;
 const learned=scope.filter(l=>state.reviews[l.id]).length;
 const id=reviewIds[reviewIndex],l=byId[id];
 $("#main").innerHTML='<section class="hero"><div><div class="micro">Active recall</div><h1>Could you explain it in your sleep?</h1><p>Say the answer out loud first, then reveal the model answer. Rate your confidence honestly to schedule your next review.</p></div><div class="hero-number">'+dueCount+'<small>CARDS DUE</small></div></section><div class="stat-trio"><div class="stat"><b>'+scope.length+'</b><span>Total flashcards</span></div><div class="stat"><b>'+learned+'</b><span>Previously reviewed</span></div><div class="stat"><b>'+reviewedSession.size+'</b><span>Reviewed this session</span></div></div><div class="review-controls"><label class="review-scope">Subject <select id="reviewPart" aria-label="Recall subject"><option value="0">All parts</option>'+parts.map(p=>'<option value="'+p.number+'" '+(reviewPart===p.number?"selected":"")+'>'+partName(p)+' · '+esc(p.short)+'</option>').join("")+'</select></label><div class="segment" aria-label="Recall filter"><button data-mode="due" class="'+(reviewMode==="due"?"active":"")+'">Due now</button><button data-mode="all" class="'+(reviewMode==="all"?"active":"")+'">All cards</button></div><button id="shuffle" class="outline-btn" '+(!l?"disabled":"")+'>Shuffle</button></div>'+
 (l?'<article class="review-card"><div class="review-card-top"><span class="micro">'+esc(l.title)+'</span><span class="small">'+(reviewIndex+1)+' / '+reviewIds.length+'</span></div><div class="review-content"><span class="micro">Explain aloud</span><h2>'+esc(l.recall[0])+'</h2>'+(reviewRevealed?'<div class="answer">'+esc(l.recall[1])+'</div>':'<button id="revealCard" class="solid-btn lime">Reveal answer</button>')+'</div>'+(reviewRevealed?'<div class="review-ratings"><button data-rating="0">Again<span>In 10 minutes</span></button><button data-rating="1">Hard<span>Tomorrow</span></button><button data-rating="3">Good<span>In 3 days</span></button><button data-rating="7">Easy<span>In 7 days</span></button></div>':'')+'</article><div class="review-nav"><button class="outline-btn" id="cardPrev" '+(reviewIndex===0?"disabled":"")+'>Previous</button><button class="outline-btn" id="cardLesson">Study lesson</button><button class="outline-btn" id="cardNext" '+(reviewIndex===reviewIds.length-1?"disabled":"")+'>Next card</button></div>':'<div class="empty"><h3>Nothing left in this session.</h3><p>Return later for due cards or restart to continue reviewing.</p><button id="restartReview" class="solid-btn lime" style="margin-top:15px">Start another session</button></div>');
 $("#reviewPart").value=String(reviewPart);$("#reviewPart").addEventListener("change",e=>{reviewPart=Number(e.target.value);reviewIndex=0;reviewRevealed=false;reviewedSession=new Set();buildReviewList();renderReview();});
 document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{reviewMode=b.dataset.mode;reviewIndex=0;reviewRevealed=false;reviewedSession=new Set();buildReviewList();renderReview();}));
 $("#shuffle").addEventListener("click",()=>{for(let i=reviewIds.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[reviewIds[i],reviewIds[j]]=[reviewIds[j],reviewIds[i]];}reviewIndex=0;reviewRevealed=false;renderReview();});
 if(!l){$("#restartReview").addEventListener("click",()=>{reviewedSession=new Set();reviewMode="all";reviewIndex=0;reviewRevealed=false;buildReviewList();renderReview();});return;}
 if($("#revealCard"))$("#revealCard").addEventListener("click",()=>{reviewRevealed=true;renderReview();});
 document.querySelectorAll("[data-rating]").forEach(b=>b.addEventListener("click",()=>{const n=+b.dataset.rating,ms=n===0?600000:n*86400000;state.reviews[id]={due:Date.now()+ms,last:Date.now(),rating:n};save();reviewedSession.add(id);reviewRevealed=false;buildReviewList();renderReview();toast(n===0?"Review again in 10 minutes":"Next review: "+formatDate(state.reviews[id].due));}));
 $("#cardPrev").addEventListener("click",()=>{reviewIndex=Math.max(0,reviewIndex-1);reviewRevealed=false;renderReview();});
 $("#cardNext").addEventListener("click",()=>{reviewIndex=Math.min(reviewIds.length-1,reviewIndex+1);reviewRevealed=false;renderReview();});
 $("#cardLesson").addEventListener("click",()=>openLesson(id));
}
function routeStudyHash(initial=false){
 const hash=location.hash;
 if(/^#project-atlassian-2029(?:\/|$)/.test(hash)){setView("atlassian",!initial);return;}
 if(/^#labs(?:\/|$)/.test(hash)){
  const isSamePage=view==="labs"&&(/^#labs\/[^/]+\/source\//.test(hash)&&$(".labs-code-lines"));
  setView("labs",!isSamePage);
  return;
 }
 if(hash.startsWith("#lesson/")){
  try{const id=decodeURIComponent(hash.slice(8));if(byId[id]){openLesson(id);return;}}catch{}
 }
 if(initial||view==="labs"||view==="atlassian")setView("study",!initial);
}
window.addEventListener("hashchange",()=>routeStudyHash());
routeStudyHash(true);
