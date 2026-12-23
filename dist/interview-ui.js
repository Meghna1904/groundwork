// Interview practice is separate from lesson mastery and uses the existing local store.
let iqFilters={part:0,category:"all",status:"all",search:"",lesson:""};
let iqSelected=null,iqReveal=false,iqFollowReveal=false,iqMatches=[];
const iqCategory=c=>interviewCategories.find(x=>x.id===c);
const iqStatus=id=>state.interviews[id]||"unpracticed";
const iqStatusLabel=id=>({unpracticed:"Not practiced",revise:"Needs revision",confident:"Confident"})[iqStatus(id)]||"Not practiced";
function iqReset(id=null){iqSelected=id;iqReveal=false;iqFollowReveal=false;}
function openInterviewForLesson(id){
 iqFilters={part:partOf(id).number,category:"all",status:"all",search:"",lesson:id};
 iqReset();setView("interview");
}
function iqScope(){
 return interviewQuestions.filter(q=>(!iqFilters.part||q.part===iqFilters.part)&&(!iqFilters.lesson||q.lesson===iqFilters.lesson)).sort((a,b)=>a.part-b.part||interviewCategories.findIndex(c=>c.id===a.category)-interviewCategories.findIndex(c=>c.id===b.category)||Number(a.id.split("-").at(-1))-Number(b.id.split("-").at(-1)));
}
function iqFiltered(){
 const query=iqFilters.search.trim().toLowerCase();
 return iqScope().filter(q=>(iqFilters.category==="all"||q.category===iqFilters.category)&&(iqFilters.status==="all"||(iqFilters.status==="saved"?state.interviewSaved[q.id]:iqStatus(q.id)===iqFilters.status))&&(!query||[q.question,q.followup,q.answer,byId[q.lesson].title,iqCategory(q.category).label].join(" ").toLowerCase().includes(query)));
}
function renderInterview(){
 $("#main").innerHTML=`
 <section class="hero iq-hero"><div><div class="micro">Interview preparation</div><h1>Know it. Explain it. Defend it.</h1><p>Practise from memory, compare with the model answer, and rate your confidence. Original Project Atlassian 2029 questions include follow-ups.</p></div><div class="hero-number">${interviewQuestions.length}<small>INTERVIEW QUESTIONS</small></div></section>
 <div class="stat-trio" id="iqStats"></div>
 <section class="iq-controls" aria-label="Interview filters">
   <div class="iq-filter-row">
    <label>Subject<select id="iqPart"><option value="0">All parts</option>${parts.map(p=>'<option value="'+p.number+'">'+partName(p)+' · '+esc(p.short)+'</option>').join("")}</select></label>
    <label>Practice status<select id="iqStatus"><option value="all">All questions</option><option value="unpracticed">Not practiced</option><option value="revise">Needs revision</option><option value="confident">Confident</option><option value="saved">Bookmarked</option></select></label>
    <label class="iq-search">Search questions<input id="iqSearch" type="search" placeholder="e.g. deadlock, TLS, HashMap" value="${esc(iqFilters.search)}"></label>
   </div>
   <div id="iqLessonFilter"></div><div class="iq-categories" id="iqCategories" aria-label="Question category"></div>
   <p class="iq-category-desc" id="iqCategoryDesc"></p>
   <details class="iq-method"><summary>How categories are chosen</summary><p>“Highest asked,” “Common,” and “Medium asked” are editorial preparation priorities, not measured employer interview frequency. “Underrated” covers overlooked fundamentals; “Unique &amp; scenario” tests judgment; “New knowledge” introduces useful modern or additional concepts, not necessarily newly released features.</p></details>
 </section>
 <div class="iq-section-top"><div><h2>Practice desk</h2><p class="small" id="iqCount" aria-live="polite"></p></div><button class="outline-btn" id="iqShuffle">Random question</button></div>
 <div class="iq-grid"><aside class="iq-queue" aria-label="Matching interview questions"><div class="iq-queue-label">QUESTION LIST <span id="iqQueueCount"></span></div><div id="iqList" class="iq-list"></div></aside><div id="iqDesk" class="iq-desk"></div></div>
 <p class="small iq-local">Confidence and bookmarks are saved in this browser. They do not change your course lesson mastery.</p>`;
 $("#iqPart").value=String(iqFilters.part);$("#iqStatus").value=iqFilters.status;
 $("#iqPart").addEventListener("change",e=>{iqFilters.part=Number(e.target.value);iqFilters.lesson="";iqReset();updateInterviewResults();});
 $("#iqStatus").addEventListener("change",e=>{iqFilters.status=e.target.value;iqReset();updateInterviewResults();});
 $("#iqSearch").addEventListener("input",e=>{iqFilters.search=e.target.value;iqReset();updateInterviewResults();});
 $("#iqShuffle").addEventListener("click",()=>{if(!iqMatches.length)return;const others=iqMatches.filter(q=>q.id!==iqSelected);const chosen=(others.length?others:iqMatches);iqReset(chosen[Math.floor(Math.random()*chosen.length)].id);updateInterviewResults(true);});
 updateInterviewResults();
}
function iqRenderStats(){
 const confident=interviewQuestions.filter(q=>iqStatus(q.id)==="confident").length;
 const revise=interviewQuestions.filter(q=>iqStatus(q.id)==="revise").length;
 const saved=interviewQuestions.filter(q=>state.interviewSaved[q.id]).length;
 $("#iqStats").innerHTML='<div class="stat"><b>'+confident+' / '+interviewQuestions.length+'</b><span>Confident</span></div><div class="stat"><b>'+revise+'</b><span>Needs revision</span></div><div class="stat"><b>'+saved+'</b><span>Bookmarked</span></div>';
}
function iqRenderCategories(){
 const scope=iqScope();
 const all=[{id:"all",label:"All categories"},...interviewCategories];
 $("#iqCategories").innerHTML=all.map(c=>'<button class="iq-category '+(iqFilters.category===c.id?"active":"")+'" data-iq-category="'+c.id+'" aria-pressed="'+(iqFilters.category===c.id)+'"><span>'+esc(c.label)+'</span><b>'+scope.filter(q=>c.id==="all"||q.category===c.id).length+'</b></button>').join("");
 $("#iqCategories").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{iqFilters.category=b.dataset.iqCategory;iqReset();updateInterviewResults();}));
 $("#iqCategoryDesc").textContent=iqFilters.category==="all"?"Start with Highest asked, then work through the deeper categories.":iqCategory(iqFilters.category).description;
 $("#iqLessonFilter").innerHTML=iqFilters.lesson?'<div class="iq-lesson-filter">Lesson: <strong>'+esc(byId[iqFilters.lesson].title)+'</strong><button class="outline-btn" id="iqClearLesson">Clear lesson filter</button></div>':"";
 if($("#iqClearLesson"))$("#iqClearLesson").addEventListener("click",()=>{iqFilters.lesson="";iqReset();updateInterviewResults();});
}
function updateInterviewResults(reposition=false){
 iqMatches=iqFiltered();
 if(!iqMatches.some(q=>q.id===iqSelected))iqReset(iqMatches[0]?.id||null);
 iqRenderStats();iqRenderCategories();
 $("#iqCount").textContent=iqMatches.length+" matching question"+(iqMatches.length===1?"":"s");
 $("#iqQueueCount").textContent=iqMatches.length;$("#iqShuffle").disabled=!iqMatches.length;
 const list=$("#iqList"),oldScroll=list.scrollTop;
 list.innerHTML=iqMatches.length?iqMatches.map((q,i)=>'<button class="iq-item '+(q.id===iqSelected?"selected":"")+'" data-iq-question="'+q.id+'" aria-current="'+(q.id===iqSelected?"true":"false")+'"><span class="iq-item-top"><span>'+String(i+1).padStart(2,"0")+' · '+esc(parts.find(p=>p.number===q.part).short)+'</span><span class="iq-item-status '+iqStatus(q.id)+'">'+(state.interviewSaved[q.id]?"★ ":"")+esc(iqStatusLabel(q.id))+'</span></span><strong>'+esc(q.question)+'</strong><span class="iq-item-category">'+esc(iqCategory(q.category).label)+'</span></button>').join(""):'<p class="iq-no-items">No matches. Change a filter.</p>';
 list.scrollTop=oldScroll;
 list.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{iqReset(b.dataset.iqQuestion);updateInterviewResults();if(window.matchMedia("(max-width: 850px)").matches)$("#iqDesk").scrollIntoView({block:"start",behavior:"smooth"});}));
 if(reposition){const selected=list.querySelector(".selected");if(selected){const offset=selected.offsetTop-list.offsetTop;list.scrollTop=Math.max(0,offset-8);}}
 renderInterviewDesk();
}
function iqPick(idx){if(!iqMatches[idx])return;iqReset(iqMatches[idx].id);updateInterviewResults(true);}
function renderInterviewDesk(){
 const idx=iqMatches.findIndex(q=>q.id===iqSelected),q=iqMatches[idx];
 if(!q){$("#iqDesk").innerHTML='<article class="panel iq-empty"><h3>No questions match.</h3><p>Try another category, subject or practice status.</p><button id="iqResetFilters" class="solid-btn lime">Clear all filters</button></article>';$("#iqResetFilters").addEventListener("click",()=>{iqFilters={part:0,category:"all",status:"all",search:"",lesson:""};iqReset();renderInterview();});return;}
 const category=iqCategory(q.category),part=parts.find(p=>p.number===q.part),saved=!!state.interviewSaved[q.id],st=iqStatus(q.id);
 $("#iqDesk").innerHTML=`
 <article class="iq-card">
   <div class="iq-card-top"><div class="iq-meta"><span class="iq-badge iq-${q.category}">${esc(category.label)}</span><span class="small">${partName(part)} · ${esc(part.short)}${q.sourceKind === "original" ? " · Original practice" : ""}</span></div><button class="outline-btn iq-bookmark ${saved?"saved":""}" id="iqBookmark" aria-pressed="${saved}">${saved?"★ Bookmarked":"☆ Bookmark"}</button></div>
   <p class="iq-position">QUESTION ${idx+1} OF ${iqMatches.length} <span class="iq-item-status ${st}">${esc(iqStatusLabel(q.id))}</span></p>
   <h2>${esc(q.question)}</h2>
   <p class="iq-instruction">Answer aloud from memory. Explain the why, not just the definition.</p>
   <button id="iqReveal" class="solid-btn ${iqReveal?"":"lime"}" aria-expanded="${iqReveal}">${iqReveal?"Hide model answer":"Reveal model answer"}</button>
   ${iqReveal?'<div class="iq-answer"><span class="micro">Model answer</span><p>'+esc(q.answer)+'</p></div>'+(q.followup?'<div class="iq-follow"><div class="micro">Interviewer follow-up</div><h3>'+esc(q.followup)+'</h3><button class="outline-btn" id="iqRevealFollow" aria-expanded="'+iqFollowReveal+'">'+(iqFollowReveal?"Hide follow-up answer":"Reveal follow-up answer")+'</button>'+(iqFollowReveal?'<div class="iq-answer"><span class="micro">Follow-up answer</span><p>'+esc(q.followAnswer)+'</p></div>':"")+'</div>':"")+'<div class="iq-rating"><div><h3>Could you explain '+(q.followup?'both':'this')+' without notes?</h3><p class="small">Rate your recall honestly.</p></div><div class="iq-ratings"><button data-iq-rate="revise" class="outline-btn '+(st==="revise"?"chosen":"")+'" aria-pressed="'+(st==="revise")+'">Needs revision</button><button data-iq-rate="confident" class="solid-btn lime '+(st==="confident"?"chosen":"")+'" aria-pressed="'+(st==="confident")+'">Confident</button></div></div>':""}
   <div class="iq-reference"><button class="outline-btn" id="iqStudy">Study: ${esc(byId[q.lesson].title)}</button><a href="${esc(q.ref)}" target="_blank" rel="noopener noreferrer">Reference / further reading</a></div>
 </article>
 <div class="iq-navigation"><button class="outline-btn" id="iqPrev" ${idx===0?"disabled":""}>Previous question</button><button class="solid-btn" id="iqNext" ${idx===iqMatches.length-1?"disabled":""}>Next question</button></div>`;
 $("#iqBookmark").addEventListener("click",()=>{if(saved)delete state.interviewSaved[q.id];else state.interviewSaved[q.id]=true;save();updateInterviewResults();toast(saved?"Bookmark removed":"Question bookmarked");});
 $("#iqReveal").addEventListener("click",()=>{iqReveal=!iqReveal;if(!iqReveal)iqFollowReveal=false;renderInterviewDesk();});
 if($("#iqRevealFollow"))$("#iqRevealFollow").addEventListener("click",()=>{iqFollowReveal=!iqFollowReveal;renderInterviewDesk();});
 $("#iqDesk").querySelectorAll("[data-iq-rate]").forEach(b=>b.addEventListener("click",()=>{state.interviews[q.id]=b.dataset.iqRate;save();updateInterviewResults();toast(b.dataset.iqRate==="confident"?"Marked confident":"Added to revision");}));
 $("#iqStudy").addEventListener("click",()=>openLesson(q.lesson));
 $("#iqPrev").addEventListener("click",()=>iqPick(idx-1));$("#iqNext").addEventListener("click",()=>iqPick(idx+1));
}
