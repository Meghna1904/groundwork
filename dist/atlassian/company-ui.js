"use strict";

const careerRoot="#project-2029";
const companyHref=id=>careerRoot+"/company/"+encodeURIComponent(id);
const careerRoundHref=(company,round)=>careerRoot+"/interviews/"+round+"/"+company.id;
const careerLogo=company=>`<span class="career-logo" aria-hidden="true"><svg viewBox="0 0 100 100"><use href="atlassian/company-logos.svg#${company.id}"></use></svg></span>`;
const careerDate=value=>value===null||value===undefined?"—":new Date(value).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
const careerEffort=minutes=>minutes>=60?`~${Math.ceil(minutes/60)} hr`:`~${minutes} min`;

function careerResources(){
 const pages=[["dashboard","Study dashboard"],["roadmap","Phase plan"],["curriculum","Skill tracks"],["labs","Engineering labs"],
  ["interviews","Shared mock rounds"],["projects","Portfolio projects"],["radar","Engineering radar"]];
 return `<details class="career-resources"><summary>Shared preparation resources</summary>
  <nav class="atl-nav" aria-label="Shared preparation resources">${pages.map(([route,name])=>atlLink(route,name)).join("")}</nav></details>`;
}

function renderCompanySelection(){
 const ordered=[...projectCompanies];
 const last=atlData().lastCompany;
 if(projectCompany(last))ordered.sort((a,b)=>Number(b.id===last)-Number(a.id===last));
 const now=Date.now();
 $("#main").innerHTML=`<div class="atl career">
  <header class="career-hero"><h1>Project 2029</h1><p>Choose a company. Build the same engineering foundations across every path, then practise for your target role.</p></header>
  <section aria-labelledby="careerCompanies"><div class="career-section-head">
   <h2 id="careerCompanies">Choose a company</h2>
   <div class="career-filters">
    <label>Search <input id="careerSearch" type="search" placeholder="Company or role"></label>
    <label>Focus <select id="careerFamily"><option value="">All focuses</option>${[...new Set(ordered.map(item=>item.family))].map(family=>`<option>${esc(family)}</option>`).join("")}</select></label>
   </div>
  </div>
  <p id="careerCount" class="small career-count" role="status"></p>
  <div class="career-companies">${ordered.map(company=>{
   const roadmap=companyRoadmap(company,state,now);
   return `<article class="career-company" data-career-company="${company.id}" style="--company-color:${company.color}">
    <div class="career-company-title">${careerLogo(company)}<div><h3><a href="${companyHref(company.id)}">${esc(company.name)}</a></h3><p class="small">${esc(company.roles.join(" · "))}</p></div></div>
    <div class="career-company-progress"><span>Preparation</span><strong>${roadmap.readiness.score}%</strong>
     <meter min="0" max="100" value="${roadmap.readiness.score}" aria-label="${esc(company.name)} preparation"></meter>
    </div>
    <dl><div><dt>Lessons complete</dt><dd>${roadmap.finished}/${roadmap.ids.length}</dd></div><div><dt>Reviews due</dt><dd>${roadmap.due.length}</dd></div><div><dt>Effort left</dt><dd>${careerEffort(roadmap.remaining)}</dd></div></dl>
    <a href="${companyHref(company.id)}" class="${company.id===last?"solid-btn lime":"outline-btn"}">${company.id===last||roadmap.finished?"Continue preparation":"Open preparation"} <span aria-hidden="true">→</span></a>
   </article>`;
  }).join("")}</div>
  <p class="small career-estimate">Effort is estimated from unfinished lessons, due recall and outstanding timed cases.</p>
  </section>${careerResources()}</div>`;
 const search=$("#careerSearch"),family=$("#careerFamily");
 function filter(){
  const terms=searchWords(search.value);
  let count=0;
  for(const company of ordered){
   const match=(!family.value||family.value===company.family)&&terms.every(word=>normalizeSearch([company.name,company.domain,...company.roles].join(" ")).includes(word));
   $(`[data-career-company="${company.id}"]`).hidden=!match;
   if(match)count++;
  }
  $("#careerCount").textContent=count===0?"No companies match your filters.":count===1?"1 company":count+" companies";
 }
 search.addEventListener("input",filter);
 family.addEventListener("change",filter);
 filter();
}

function careerLessonRow(id,entry,band,company){
 const progress=entry.mastered?"Mastered":entry.completed?"Completed":entry.opened?"In progress":"Not started";
 const review=entry.needsReview?"Needs review":entry.stale?"Recall due":entry.due!=null?"Scheduled":"Unscheduled";
 const title=byId[id].title;
 const difficulty=careerLessonDifficulty(id);
 return `<li class="career-lesson" data-career-lesson="${id}">
  <div><h3><a href="${lessonHash(id,"",company)}">${esc(title)}</a></h3>
   <p class="small">${esc(partOf(id).short)} · ${difficulty} · ${companyBands.find(([key])=>key===band)[1]}</p>
   <p class="small">Studied ${careerDate(entry.lastStudied)} · Reviewed ${careerDate(entry.lastReviewed)} · Next recall ${entry.due===0?"Due now":careerDate(entry.due)}</p>
  </div>
  <div class="career-row-end"><span><strong class="career-status">${progress}</strong> · ${entry.score}/8 mastery</span>
   <span class="small">${review}${entry.retained&&entry.stale?" · retention needs a refresh":""}</span>
   ${entry.completed||entry.due!==null?`<span class="career-row-actions"><a href="${companyReviewHash(company,"study",id)}" aria-label="Review ${esc(title)}">Review</a><a href="${companyReviewHash(company,"card",id)}" aria-label="Recall test for ${esc(title)}">Recall test</a></span>`:""}
  </div>
 </li>`;
}

function careerLessonDifficulty(id){
 const part=partOf(id).number;
 return part<=5?"Foundation":part<=10?"Applied":"Advanced";
}

function careerCompanyLearning(roadmap){
 const ids=roadmap.ids;
 const topics=[...new Set(ids.map(id=>partOf(id)))].sort((a,b)=>a.number-b.number);
 return `<details class="career-curriculum" id="companyCurriculum"><summary>Browse the learning sequence · ${roadmap.finished}/${ids.length} complete</summary>
  <div class="career-filters career-curriculum-filters">
   <label>Completion <select id="careerCompletion"><option value="unfinished">Unfinished</option><option value="">All lessons</option><option value="complete">Completed</option><option value="started">In progress</option><option value="new">Not started</option></select></label>
   <label>Priority <select id="careerPriority"><option value="">Any priority</option>${companyBands.map(([id,label])=>`<option value="${id}">${label}</option>`).join("")}</select></label>
   <label>Difficulty <select id="careerDifficulty"><option value="">Any difficulty</option><option>Foundation</option><option>Applied</option><option>Advanced</option></select></label>
   <label>Topic <select id="careerTopic"><option value="">Any topic</option>${topics.map(part=>`<option value="${part.number}">${esc(part.short)}</option>`).join("")}</select></label>
   <label>Mastery <select id="careerMastery"><option value="">Any status</option><option value="mastered">Mastered</option><option value="stale">Recall due</option><option value="needsReview">Needs review</option></select></label>
  </div>
  <p class="small career-count" id="careerLessonCount" role="status"></p>
  <ol class="career-lesson-list" id="careerLessonList"></ol>
  <button class="outline-btn" id="careerMore" type="button" hidden>Show more lessons</button>
 </details>`;
}

const careerCurriculumViews=new Map();
function bindCareerCurriculum(company,roadmap){
 const controls=$("#companyCurriculum");
 const pageSize=12;
 const saved=careerCurriculumViews.get(company.id)??{limit:pageSize,open:false,filters:{}};
 careerCurriculumViews.set(company.id,saved);
 controls.open=saved.open;
 const selects=[...controls.querySelectorAll("select")];
 for(const field of selects)if(Object.hasOwn(saved.filters,field.id))field.value=saved.filters[field.id];
 controls.addEventListener("toggle",()=>{saved.open=controls.open;});
 function filter(){
  const completion=$("#careerCompletion").value,priority=$("#careerPriority").value,difficulty=$("#careerDifficulty").value,
   topic=$("#careerTopic").value,mastery=$("#careerMastery").value;
  const matched=roadmap.ids.filter(id=>{
   const item=roadmap.progress.get(id);
   const completionMatches={unfinished:!item.completed,complete:item.completed,started:item.opened&&!item.completed,new:!item.opened&&!item.completed};
   return (!completion||completionMatches[completion])&&(!priority||companyLessonBand(company,id)===priority)&&
    (!difficulty||careerLessonDifficulty(id)===difficulty)&&(!topic||partOf(id).number===Number(topic))&&(!mastery||item[mastery]);
  });
  const shown=matched.slice(0,saved.limit);
  $("#careerLessonList").innerHTML=shown.map(id=>careerLessonRow(id,roadmap.progress.get(id),companyLessonBand(company,id),company)).join("");
  $("#careerLessonCount").textContent=shown.length?`Showing ${shown.length} of ${matched.length} lessons.`:"No lessons match these filters.";
  $("#careerMore").hidden=shown.length>=matched.length;
 }
 controls.addEventListener("change",()=>{saved.limit=pageSize;saved.filters=Object.fromEntries(selects.map(field=>[field.id,field.value]));filter();});
 $("#careerMore").addEventListener("click",()=>{
  const firstNew=saved.limit;
  saved.limit+=pageSize;
  filter();
  $("#careerLessonList").children[firstNew]?.querySelector("a")?.focus();
 });
 filter();
}

function careerReadinessMarkup(readiness){
 const weakest=[...readiness.dimensions].sort((a,b)=>a[2]-b[2]).slice(0,2).filter(([, ,fraction])=>fraction<1);
 return `<details class="career-readiness">
  <summary>Readiness breakdown · ${readiness.score}%</summary>
  <p>Preparation progress on this path. Recent, scored AI-free mocks count for 30 days.</p>
  ${weakest.length?`<p>Focus next on ${esc(weakest.map(item=>item[0].toLowerCase()).join(" and "))}.</p>`:""}
  <dl>${readiness.dimensions.map(([label,weight,value,description])=>`<div><dt><strong>${esc(label)}</strong> <b>${(value*weight).toFixed(1)} / ${weight}</b></dt><dd>${esc(description)}</dd></div>`).join("")}</dl>
 </details>`;
}

function renderCompanyRoadmap(id){
 const company=projectCompany(id);
 if(!company)return renderCompanySelection();
 const roadmap=companyRoadmap(company,state);
 const project=projectTracks.find(track=>track.id===company.build);
 const caseEvidence=atlData().companyCases?.[id];
 const next=roadmap.next;
 $("#main").innerHTML=`<div class="atl career">
  <nav class="career-breadcrumb" aria-label="Breadcrumb"><a href="${careerRoot}">Project 2029</a><span aria-hidden="true">/</span><span aria-current="page">${esc(company.name)}</span></nav>
  <header class="career-hero career-company-hero" style="--company-color:${company.color}">
   <div class="career-company-title">${careerLogo(company)}<div><h1>${esc(company.name)} preparation</h1><p>${esc(company.roles.join(" · "))}</p></div></div>
   <p>${esc(company.domain)}.</p>
   <div class="career-header-actions"><button class="outline-btn" type="button" id="careerSetTarget" aria-pressed="${state.learningTarget===id}" ${state.learningTarget===id?"disabled":""}>${state.learningTarget===id?"Current study target":"Use as study target"}</button>
    <span>${roadmap.finished}/${roadmap.ids.length} complete · ${roadmap.due.length} due</span></div>
  </header>
  <div class="career-roadmap">
   <section class="career-next" aria-labelledby="careerContinue"><h2 id="careerContinue">Continue Learning</h2>
    ${roadmap.resume?`<p>Pick up ${esc(byId[roadmap.resume].title)}.</p><a class="solid-btn lime" href="${lessonHash(roadmap.resume,"",company)}">Resume lesson</a>`:
    next?`<p>Begin with ${esc(byId[next.id].title)}.</p><a class="solid-btn lime" href="${learningActionHref(next.id,next.step,company)}">Start recommended lesson</a>`:
    '<p>Continue with review and company practice.</p>'}
   </section>
   <section aria-labelledby="careerReview"><div class="career-section-head"><h2 id="careerReview">Review Due</h2>
    ${roadmap.due.length?`<a href="#review/company/${id}">Open due queue (${roadmap.due.length})</a>`:""}</div>
    ${roadmap.due.length?`<ul class="career-lesson-list">${roadmap.due.slice(0,3).map(({id})=>careerLessonRow(id,roadmap.progress.get(id),companyLessonBand(company,id),company)).join("")}</ul>`:"<p>No recall cards are due for this company.</p>"}
   </section>
   <section aria-labelledby="careerNext"><h2 id="careerNext">Up Next</h2>
    ${next?`<p>${esc(next.unlocks?"Prerequisite for "+byId[next.unlocks].title:learningSteps[next.step][0])} · <a href="${learningActionHref(next.id,next.step,company)}">${esc(byId[next.id].title)}</a>.</p>`:
    "<p>The priority lessons have explanation, implementation and debugging evidence. Use the recall queue to maintain them.</p>"}
    ${careerCompanyLearning(roadmap)}
   </section>
   <section aria-labelledby="careerPractice"><h2 id="careerPractice">Company Practice</h2>
    <div class="career-case-list">${Object.entries(companyMockKinds).map(([round,label])=>`<details><summary>${label}</summary>
      <p>${esc(atlRound(round,id).prompt)}</p><a class="outline-btn" href="${careerRoundHref(company,round)}">Open timed practice</a></details>`).join("")}
     <details><summary>Practical project · ${esc(company.project)}</summary><p>${esc(company.design)}</p>
      <p>Use the ${esc(project.name)} milestones as a starting point. Record an acceptance test that verifies the company case’s key constraint.</p>
      <a class="outline-btn" href="#projects/${project.id}">Open guided build</a>
      <form class="atl-form" id="careerCaseEvidence"><label>Acceptance test and observed result
       <textarea id="careerCaseResult" rows="3" minlength="24" maxlength="1600">${esc(caseEvidence?.text)}</textarea></label>
       <button class="outline-btn" type="submit">Save project evidence</button>
       <p id="careerCaseStatus" class="small" role="status">${caseEvidence?"Evidence recorded "+careerDate(caseEvidence.at)+".":""}</p>
      </form></details>
     <details><summary>Hiring guidance and 2028–2029 practice forecast</summary>
      <h3>Verified hiring information</h3><p>${esc(company.verified)}</p>
      <p class="small">Checked <time datetime="${projectSourcesChecked}">${careerDate(projectSourcesChecked+"T00:00:00")}</time> · <a href="${company.guide}" target="_blank" rel="noopener noreferrer">Official guidance</a> · <a href="${company.careers}" target="_blank" rel="noopener noreferrer">Role listings</a></p>
      <h3>2028–2029 practice forecast</h3><p>${esc(company.forecast)} This is a Groundwork practice recommendation. Confirm the current process with your recruiter.</p>
      <h3>Preparation focus</h3><p>${esc(company.domain)}. Prioritize ${company.priority.map(lesson=>`<a href="${lessonHash(lesson,"",company)}">${esc(byId[lesson].title)}</a>`).join(", ")}.</p>
      <p>Additional shared rounds · ${company.rounds.map(round=>atlLink("interviews/"+round,atlMockRounds[round].title)).join(" · ")}</p>
     </details>
    </div>
    ${careerReadinessMarkup(roadmap.readiness)}
   </section>
  </div>${careerResources()}</div>`;
 bindCareerCurriculum(company,roadmap);
 $("#careerCaseEvidence").addEventListener("submit",event=>{
  event.preventDefault();
  const field=$("#careerCaseResult");
  const text=field.value.trim();
  if(text&&text.length<24){$("#careerCaseStatus").textContent="Describe the test and its result in at least 24 characters.";return;}
  if(!atlSave({companyCases:{...atlData().companyCases,[id]:text?{text,at:Date.now()}:null}}))return;
  refreshCareerProjection();
  $("#careerCaseStatus").textContent=text?"Project evidence saved.":"Project evidence cleared.";
 });
 $("#careerSetTarget").addEventListener("click",event=>{
  state.learningTarget=id;
  if(save()){
   event.currentTarget.textContent="Current study target";
   event.currentTarget.disabled=true;
   event.currentTarget.setAttribute("aria-pressed","true");
  }
 });
}

function refreshCareerProjection(){
 const [,section,id]=location.hash.split("/");
 if(section&&section!=="company")return;
 const old=$("#main .career");
 if(!old)return;
 const active=document.activeElement?.id;
 const values=[...old.querySelectorAll("input[id],select[id]")].map(field=>[field.id,field.value]);
 const open=[...old.querySelectorAll("details")].map(detail=>detail.open);
 if(section==="company")renderCompanyRoadmap(id);
 else renderCompanySelection();
 for(const [key,value] of values){
  const field=document.getElementById(key);
  if(field)field.value=value;
 }
 $("#careerSearch")?.dispatchEvent(new Event("input"));
 $("#main .career").querySelectorAll("details").forEach((detail,index)=>{detail.open=Boolean(open[index]);});
 if(active)document.getElementById(active)?.focus({preventScroll:true});
}
