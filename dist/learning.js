"use strict";

const LEARNING_DAY=86400000;
const LEARNING_INTERVALS=[1,3,7,14,30,60,90];
const learningSteps={
 explain:["Explain the mechanism","State how it works, predict one outcome and describe when it fails."],
 implement:["Implement and verify","Link a commit or describe the implementation, the test you ran and its actual result."],
 debug:["Reproduce and fix a failure","Record the symptom, its cause and a repeatable check that confirms the fix."]
};

// Only map dependencies that the reference lesson covers. Learners can still browse freely.
const learningPrerequisites={
 ...atlPrerequisites,
 methods:["types"], objects:["methods"], inheritance:["objects"], contracts:["objects"],
 exceptions:["methods"], collections:["objects","contracts"], gc:["memory"],
 threads:["methods"], concurrency:["threads"],
 "sql-acid":["sql-select"], "sql-indexes":["sql-select"], "sql-isolation":["sql-acid"],
 "git-github":["git-branches"], "net-http":["net-transport"], "net-debug":["net-http"],
 "spring-mvc":["spring-backend","net-http"], "api-dto":["api-rest"], "api-validation":["api-dto"],
 "security-chain":["security-basics","spring-mvc"], "jpa-jdbc":["sql-select"],
 "test-cases":["test-junit"], "test-security":["security-chain","test-junit"],
 "ci-pipeline":["test-junit","git-branches"], "sd-data":["sql-indexes","sd-requirements"],
 "dsa-pointers-window":["dsa-arrays-hash"], "design-uml":["objects"],
 "prod-cache-aside":["prod-redis-keys","sql-select"],
 "prod-kafka-groups":["prod-kafka-log"], "prod-spring-kafka":["prod-kafka-groups","spring-backend"],
 "prod-event-reliability":["prod-kafka-groups","sql-acid"]
};

const corePractice=["runtime","methods","collections","sql-select","net-http","test-junit"];

function lessonCompleted(data,id){
 const recorded=data.lessonCompletion?.[id];
 if(recorded===false)return false;
 return Number.isFinite(recorded)||data.quiz?.[id]===true||masteryFlags(id,data).every(Boolean);
}

function learningReviewDate(data,id){
 const scheduled=data.reviews?.[id]?.due;
 if(Number.isFinite(scheduled))return scheduled;
 const explained=data.lessonEvidence?.[id]?.explain?.at;
 if(!lessonCompleted(data,id))return explained!=null&&data.quiz?.[id]?explained+LEARNING_DAY:null;
 const completed=data.lessonCompletion?.[id];
 // Older quiz passes have no completion timestamp. Keep them eligible without inventing one.
 return Number.isFinite(completed)?completed+LEARNING_DAY:
  Number.isFinite(explained)&&data.quiz?.[id]?explained+LEARNING_DAY:0;
}

function learningStatus(data,id,now=Date.now()){
 const record=data.lessonEvidence?.[id]??{};
 const understood=Boolean(data.quiz?.[id]&&record.explain);
 const implemented=Boolean(record.implement)||projectTracks.some(project=>project.stages.some((stage,index)=>
  stage.links?.includes(id)&&Boolean(data.projectEvidence?.[project.id+":"+index])));
 const debugged=Boolean(record.debug);
 const due=learningReviewDate(data,id);
 const recall=data.reviews?.[id];
 const flags=masteryFlags(id,data);
 const score=flags.filter(Boolean).length;
 const completed=lessonCompleted(data,id);
 const needsReview=recall?.attempted===true&&recall.rating<=1;
 const retained=!needsReview&&Boolean(flags[7]||understood&&recall?.attempted===true&&Number.isFinite(recall.retainedAt)&&
  recall.retainedAt-record.explain.at>=7*LEARNING_DAY&&recall.retainedAt<=now);
 const evidenceComplete=understood&&implemented&&debugged&&retained;
 return {
  opened:Boolean(data.visited?.[id]),completed,understood,implemented,debugged,retained,
  evidenceComplete,needsReview,score,due,lastStudied:data.lessonActivity?.[id]??null,
  lastReviewed:Math.max(recall?.last??0,recall?.studiedAt??0)||null,
  stale:due!=null&&due<=now,mastered:score===8
 };
}

function learningReviewEligible(data,id,now){
 const review=data.reviews?.[id];
 const due=learningReviewDate(data,id);
 const cooldown=review?.rating===0&&review.viewedAt<=review.last?600000:LEARNING_DAY;
 return (due==null||due<=now)&&(review?.viewedAt==null||now-review.viewedAt>=cooldown);
}

function learningReviewRecord(previous,rating,now,explainedAt){
 const interval=previous?.interval??1;
 const step=Math.max(0,LEARNING_INTERVALS.findLastIndex(value=>value<=interval));
 const advance=rating===1?Math.max(0,step-1):previous?.rating===0&&rating===3?0:
  Math.min(LEARNING_INTERVALS.length-1,step+(rating===7?2:1));
 const days=rating===0?0:LEARNING_INTERVALS[advance];
 const priorExposure=previous?.viewedAt??null;
 const retainedAt=rating>=3&&explainedAt!=null&&now-explainedAt>=7*LEARNING_DAY&&
  (priorExposure==null||now-priorExposure>=LEARNING_DAY)
  ?now:rating>=3?previous?.retainedAt??null:null;
 const attempts=previous?.attempts??(Number.isFinite(previous?.last)&&Number.isFinite(previous?.rating)?
  [{at:previous.last,rating:previous.rating}]:[]);
 return {last:now,due:now+(days?days*LEARNING_DAY:600000),rating,interval:days,retainedAt,viewedAt:now,
  ...(previous?.studiedAt!=null?{studiedAt:previous.studiedAt}:{}),attempted:true,
  attempts:[...attempts,{at:now,rating}].slice(-20)};
}

function recordAnswerExposure(id,now=Date.now(),defer=true){
 const due=learningReviewDate(state,id);
 const previous=state.reviews[id];
 state.reviews[id]={...previous,viewedAt:now,...(defer?{studiedAt:now}:{})};
 if(defer&&due!=null)state.reviews[id].due=Math.max(due,now+LEARNING_DAY);
 save();
}

function learningReviewQueue(data,now=Date.now()){
 return lessons.flatMap(lesson=>{
  const date=learningReviewDate(data,lesson.id);
  return date!=null&&date<=now?[{id:lesson.id,date}]:[];
 }).sort((a,b)=>a.date-b.date);
}

function learningMissingPrerequisite(id,status){
 for(const prior of learningPrerequisites[id]??[]){
  const deeper=learningMissingPrerequisite(prior,status);
  if(deeper||!status(prior).understood)return deeper??prior;
 }
 return null;
}

function learningPlan(data,target="",current=data.current,now=Date.now()){
 const status=id=>learningStatus(data,id,now);
 const priorities=Object.hasOwn(companyPractice,target)?companyPractice[target]:corePractice;
 const due=learningReviewQueue(data,now);
 const blockers=[];
 for(const id of priorities){
  const entry=status(id);
  const step=!entry.understood?"explain":!entry.implemented?"implement":!entry.debugged?"debug":
   !entry.retained||entry.stale?"retain":!entry.mastered?"mastery":null;
  if(step)blockers.push({id,step});
 }
 const targetAttempts=(data.atlassian2029?.attempts??[]).filter(attempt=>
  target?attempt.company===target&&attempt.round==="hld":!attempt.company);
 const mockReady=targetAttempts.some(attempt=>attempt.mode==="AI-free"&&attempt.score>=3&&attempt.submittedAt<=now&&now-attempt.submittedAt<=30*LEARNING_DAY);
 const goals=target?[...priorities,current]:[current,...priorities];
 const next=learningNext(data,goals,now);
 return {next,due,blockers,mockReady,skillCount:priorities.length,targetAttempts};
}

function learningNext(data,goals,now){
 const status=id=>learningStatus(data,id,now);
 for(const goal of new Set(goals)){
  if(!Object.hasOwn(byId,goal))continue;
  const own=status(goal);
  const step=!own.understood?"explain":!own.implemented?"implement":!own.debugged?"debug":null;
  if(!step)continue;
  const prior=learningMissingPrerequisite(goal,status);
  return prior?{id:prior,step:"explain",unlocks:goal}:{id:goal,step};
 }
 return null;
}

function learningActionHref(id,step,company=null){
 if(step==="retain")return company?companyReviewHash(company,"card",id):"#review/card/"+encodeURIComponent(id);
 if(step==="mastery")return lessonHash(id,"mastery",company);
 if(step==="explain"&&!state.visited[id])return lessonHash(id,"",company);
 return lessonHash(id,"learning-evidence",company);
}

function learningEvidenceMarkup(id){
 const evidence=learningStatus(state,id);
 const prior=(learningPrerequisites[id]??[]).filter(lesson=>!learningStatus(state,lesson).understood);
 return `<section class="panel learning-evidence" id="learning-evidence">
  <h2>Engineering evidence</h2>
  <p>Record what you demonstrated. These are your own reports, supported by a test, trace or reasoned explanation.</p>
  <ul class="learning-status" aria-label="Evidence by skill">
   ${[["Understanding","understood"],["Implementation","implemented"],["Debugging","debugged"],["Seven-day retention","retained"]].map(([label,key])=>`<li>${esc(label)} <strong data-learning-status="${key}">${evidence[key]?"Recorded":"Open"}</strong></li>`).join("")}
  </ul>
  ${prior.length?`<p>Build on ${prior.map(lesson=>`<a href="${lessonHash(lesson)}">${esc(byId[lesson].title)}</a>`).join(", ")}.</p>`:""}
  <details><summary>Record or edit evidence</summary>
   <form class="atl-form" id="lessonEvidenceForm">
    ${Object.entries(learningSteps).map(([key,[title,help]])=>`<label>${esc(title)}<span class="small">${esc(help)}</span><textarea name="${key}" rows="3" maxlength="1600">${esc(state.lessonEvidence?.[id]?.[key]?.text)}</textarea></label>`).join("")}
    <button class="outline-btn" type="submit">Save evidence</button>
   </form>
  </details>
  <p class="small" id="learningEvidenceStatus" role="status">${evidence.understood?"Recall is scheduled from your first explanation or latest attempt.":"Understanding combines your explanation with both concept checks."}</p>
 </section>`;
}

function updateLearningEvidenceStatus(id){
 const status=learningStatus(state,id);
 for(const flag of document.querySelectorAll("[data-learning-status]"))flag.textContent=status[flag.dataset.learningStatus]?"Recorded":"Open";
 const message=$("#learningEvidenceStatus");
 if(message&&status.understood)message.textContent="Recall is scheduled from your first explanation or latest attempt.";
}

function bindLearningEvidence(id){
 $("#lessonEvidenceForm").addEventListener("submit",event=>{
  event.preventDefault();
  const values=new FormData(event.currentTarget);
  const now=Date.now(),original=state.lessonEvidence?.[id]??{},next={};
  for(const kind of Object.keys(learningSteps)){
   const text=String(values.get(kind)).trim();
   if(text&&text.length<24){
    $("#learningEvidenceStatus").textContent="Give a concrete result or explanation of at least 24 characters.";
    event.currentTarget.elements[kind].focus();
    return;
   }
   if(text)next[kind]={text,at:original[kind]?.text===text?original[kind].at:now};
  }
  state.lessonEvidence={...state.lessonEvidence,[id]:next};
  if(original.explain?.text!==next.explain?.text&&state.reviews[id]?.retainedAt){
   state.reviews[id]={...state.reviews[id],retainedAt:null};
  }
  save();
  const panel=$("#learning-evidence");
  panel.outerHTML=learningEvidenceMarkup(id);
  bindLearningEvidence(id);
  $("#learning-evidence details").open=true;
  $("#lessonEvidenceForm button").focus({preventScroll:true});
  $("#learningEvidenceStatus").textContent="Evidence saved.";
  updateSidebar();
 });
}
