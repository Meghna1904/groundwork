// Eight-point, evidence-based self-assessment. Old checkboxes stay in state as historical records,
// but are not treated as proof of the more demanding new criteria.
const MASTERY_DAYS=7,MASTERY_WAIT=MASTERY_DAYS*86400000;
const masteryTitles=[
 "Explain it to a 10-year-old",
 "Explain the technical implementation to an engineer",
 "Write the code without looking at notes",
 "Predict the output and identify edge cases",
 "Debug an intentionally broken implementation",
 "Answer three unexpected follow-up questions",
 "Explain when not to use the concept",
 "Recall it independently seven days later"
];
const masteryDescriptions=[
 "Use a familiar real-life example and describe the idea without jargon.",
 "Name the contract, mechanism, what changes in memory or data, and a limitation.",
 "Implement the hands-on exercise in your own project, run it and explain every step. For conceptual lessons, complete the applicable design or command lab.",
 "Pass both concept questions first; then trace a new example and validate edge cases independently.",
 "Attempt the lesson’s debugging scenario, verify your diagnosis and repair locally or on paper before revealing the explanation.",
 "Draw three fresh questions from the interview bank and rate your answers before moving on.",
 "Describe a wrong-fit scenario, its failure mode, and a better alternative.",
 "After the first seven skills, wait at least seven days and complete a new no-notes recall check."
];
function followupPass(id,data=state){
 const attempt=data.masteryFollowups?.[id];
 return Array.isArray(attempt?.ids)&&attempt.ids.length===3&&new Set(attempt.ids).size===3&&
  Array.isArray(attempt.passed)&&attempt.ids.every(id=>attempt.passed.includes(id)&&interviewQuestions.some(question=>question.id===id));
}
function masteryFirstSeven(id,data=state){
 const flags=data.masteryV2?.[id]||{};
 return [!!flags[0],!!flags[1],!!flags[2],!!flags[3]&&data.quiz?.[id]===true,!!flags[4],followupPass(id,data),!!flags[6]];
}
function masteryFlags(id,data=state){
 const first=masteryFirstSeven(id,data);
 const ready=data.masteryReady?.[id],ret=data.masteryRetention?.[id];
 const delayed=first.every(Boolean)&&!!ready&&!!ret&&ret>=ready+MASTERY_WAIT;
 return [...first,delayed];
}
function syncMasteryGate(id,now=Date.now()){
 state.masteryReady=state.masteryReady||{};state.masteryRetention=state.masteryRetention||{};
 if(masteryFirstSeven(id).every(Boolean)){
  if(!state.masteryReady[id])state.masteryReady[id]=now;
 }else{
  delete state.masteryReady[id];delete state.masteryRetention[id];
 }
}
function masteryDueDate(id){return state.masteryReady?.[id]?state.masteryReady[id]+MASTERY_WAIT:null}
let openedMasteryFollowups=new Set(),retentionRevealed=new Set();
function followupSet(id){
 const own=interviewQuestions.filter(q=>q.lesson===id);
 const previous=new Set(state.masteryFollowups?.[id]?.ids||[]);
 const bank=own.length>=3?own:[...own,...interviewQuestions.filter(q=>q.part===partOf(id).number&&q.lesson!==id)];
 // Prefer multiple categories, then fill without duplicates.
 const fresh=bank.filter(q=>!previous.has(q.id));
 const shuffled=[...(fresh.length>=3?fresh:bank)];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
 const chosen=[],cats=new Set();
 for(const q of shuffled){if(chosen.length===3)break;if(!cats.has(q.category)){chosen.push(q);cats.add(q.category);}}
 for(const q of shuffled){if(chosen.length===3)break;if(!chosen.includes(q))chosen.push(q);}
 return chosen.map(q=>q.id);
}
function followupMarkup(id){
 const f=state.masteryFollowups?.[id];
 if(!f?.ids?.length)return '<p class="small">No question set started yet. Answer aloud before revealing the model answers.</p><button id="masteryStartFollowups" class="outline-btn">Draw three questions</button>';
 return '<div class="followup-questions">'+f.ids.map((qid,i)=>{
  const q=interviewQuestions.find(x=>x.id===qid);if(!q)return "";
  const key=id+":"+qid,shown=openedMasteryFollowups.has(key),passed=f.passed?.includes(qid);
  return '<article class="followup-question"><p class="micro">Question '+(i+1)+' · '+esc(interviewCategories.find(c=>c.id===q.category)?.label||"Interview")+'</p><h4>'+esc(q.question)+'</h4>'+
   (shown?'<div class="answer">'+esc(q.answer)+(q.followup?'<p><strong>Additional follow-up:</strong> '+esc(q.followup)+'</p><p>'+esc(q.followAnswer)+'</p>':"")+'</div><button data-follow-pass="'+qid+'" class="'+(passed?"solid-btn lime":"outline-btn")+'">'+(passed?"✓ Answered independently":"I answered independently")+'</button>':'<button data-follow-reveal="'+qid+'" class="outline-btn">'+(passed?"Review model answer":"Compare model answer")+'</button>')+'</article>';
 }).join("")+'</div><div class="followup-bottom"><span class="small">'+(f.passed||[]).length+' / 3 answered independently</span><button id="masteryNewFollowups" class="outline-btn">Draw a new set</button></div><p class="small">A new set replaces the current follow-up result and restarts any pending seven-day mastery interval.</p>';
}
function delayedMarkup(l){
 const id=l.id,ready=masteryDueDate(id),done=masteryFlags(id)[7],isDue=ready&&Date.now()>=ready;
 if(!ready)return '<p class="small">Complete checkpoints 1–7 to start your seven-day waiting period.</p>';
 if(done)return '<p class="small">Delayed recall completed on '+esc(formatDate(state.masteryRetention[id]))+'. Keep practising in Recall.</p>';
 if(!isDue)return '<div class="retention-wait"><strong>Recall unlocks '+esc(new Date(ready).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}))+'</strong><p>You can continue studying other topics. Return after seven days.</p></div>';
 return '<div class="retention-test"><p class="micro">7-day recall check · No notes</p><h4>'+esc(l.recall[0])+'</h4>'+(retentionRevealed.has(id)?'<div class="answer">'+esc(l.recall[1])+'</div><button id="masteryPassRetention" class="solid-btn lime">I recalled it independently</button><button id="masteryRetryRetention" class="outline-btn">I need another week</button>':'<button id="masteryRevealRetention" class="outline-btn">Compare your answer</button>')+'</div>';
}
function renderChecklist(persist=true){
 const l=byId[active],id=l.id;
 if(persist){syncMasteryGate(id);save();}
 const flags=masteryFlags(id),manual=state.masteryV2[id]||{},n=flags.filter(Boolean).length,legacy=(state.checks[id]||[]).filter(Boolean).length;
 $("#lessonScore").textContent=n+"/8";$("#lessonBar").style.width=n*12.5+"%";
 $("#checklist").innerHTML='<div class="master-summary"><h3 style="margin:0">'+(n===8?"Self-checks complete":"Practice checklist")+'</h3><span>'+n+' / 8</span></div><div class="track" style="margin-bottom:14px"><div style="width:'+n*12.5+'%"></div></div>'+
 (legacy?'<p class="legacy-note">Your earlier '+legacy+' self-check'+(legacy===1?'':'s')+' and quiz history are retained. Re-confirm the new, stricter criteria to earn 8/8.</p>':"")+
 '<div class="checklist-list">'+masteryTitles.map((t,i)=>{
  const done=flags[i],auto=i===5||i===7,blocked=i===3&&!state.quiz[id];
  const input=auto?'<span class="auto-indicator '+(done?"yes":"")+'">'+(done?"✓":i+1)+'</span>':'<input type="checkbox" data-check8="'+i+'" '+(manual[i]&&(!blocked)?"checked":"")+' '+(blocked?"disabled":"")+'>';
  return '<div class="mastery-step '+(done?"completed":"")+'">'+(auto?'<div class="checklist-item auto '+(done?"completed":"")+'">'+input+'<div><b>'+esc(t)+'</b><span>'+esc(masteryDescriptions[i])+'</span></div></div>':'<label class="checklist-item '+(done?"completed":"")+'">'+input+'<div><b>'+esc(t)+'</b><span>'+esc(masteryDescriptions[i])+(blocked?' <strong>Pass the two concept questions to unlock.</strong>':"")+'</span></div></label>')+
  (i===4?'<p class="mastery-action"><a href="'+lessonHash(id,"debug-challenge")+'">Open the debugging challenge</a></p>':i===5?'<div class="mastery-subpanel">'+followupMarkup(id)+'</div>':i===7?'<div class="mastery-subpanel">'+delayedMarkup(l)+'</div>':"")+'</div>';
 }).join("")+'</div><p class="small mastery-disclaimer">This is an honest self-assessment, not a compiler or examination certificate. The timer and two quiz gates are automated; explanation and coding quality must be verified by you.</p>';
 function refresh(){syncMasteryGate(id);save();renderChecklist();updateSidebar();if(doneCount(id)===8)toast("All eight self-checks completed.");}
 $("#checklist").querySelectorAll("[data-check8]").forEach(box=>box.addEventListener("change",()=>{state.masteryV2[id]={...(state.masteryV2[id]||{}),[Number(box.dataset.check8)]:box.checked};refresh();}));
 function draw(){for(const key of openedMasteryFollowups)if(key.startsWith(id+":"))openedMasteryFollowups.delete(key);retentionRevealed.delete(id);state.masteryFollowups[id]={ids:followupSet(id),passed:[]};refresh();}
 $("#masteryStartFollowups")?.addEventListener("click",draw);$("#masteryNewFollowups")?.addEventListener("click",draw);
 $("#checklist").querySelectorAll("[data-follow-reveal]").forEach(b=>b.addEventListener("click",()=>{openedMasteryFollowups.add(id+":"+b.dataset.followReveal);renderChecklist();}));
 $("#checklist").querySelectorAll("[data-follow-pass]").forEach(b=>b.addEventListener("click",()=>{const q=b.dataset.followPass;const values=new Set(state.masteryFollowups[id].passed||[]);if(values.has(q))values.delete(q);else values.add(q);state.masteryFollowups[id].passed=[...values];refresh();}));
 $("#masteryRevealRetention")?.addEventListener("click",()=>{retentionRevealed.add(id);renderChecklist();});
 $("#masteryPassRetention")?.addEventListener("click",()=>{if(masteryDueDate(id)&&Date.now()>=masteryDueDate(id)&&masteryFirstSeven(id).every(Boolean)){state.masteryRetention[id]=Date.now();refresh();}});
 $("#masteryRetryRetention")?.addEventListener("click",()=>{state.masteryReady[id]=Date.now();delete state.masteryRetention[id];retentionRevealed.delete(id);refresh();});
}
function retentionPanelMarkup(){
 const waiting=lessons.filter(l=>masteryDueDate(l.id)&&!masteryFlags(l.id)[7]).sort((a,b)=>masteryDueDate(a.id)-masteryDueDate(b.id));
 const due=waiting.filter(l=>masteryDueDate(l.id)<=Date.now());
 return '<section id="retentionQueue"><div class="section-header"><div><h2>Seven-day retention</h2><p class="section-title-desc">'+due.length+' due · '+(waiting.length-due.length)+' waiting</p></div></div>'+
 (waiting.length?'<div class="panel retention-queue">'+waiting.map(l=>'<button class="progress-row retention-row" data-retention="'+esc(l.id)+'"><span class="text"><b>'+esc(l.title)+'</b><small>'+esc(partName(partOf(l.id)))+'</small></span><span>'+(masteryDueDate(l.id)<=Date.now()?"Due now":'Unlocks '+esc(formatDate(masteryDueDate(l.id))))+'</span><span class="small">Open lesson</span></button>').join("")+'</div>':'<div class="panel"><p>Complete the first seven mastery criteria in any lesson to schedule a delayed recall check here.</p></div>')+'</section>';
}
function bindRetentionPanel(){document.querySelectorAll("[data-retention]").forEach(b=>b.addEventListener("click",()=>{openLesson(b.dataset.retention);document.querySelector("#mastery")?.scrollIntoView({block:"start"});}));}
