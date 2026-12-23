"use strict";

const atlRoot = "#project-2029";
const atlPages = [
  ["dashboard", "Study dashboard"], ["curriculum", "Skill tracks"], ["roadmap", "Phase plan"],
  ["labs", "Engineering labs"], ["interviews", "Mock interviews"],
  ["projects", "Projects"], ["radar", "Engineering Radar"]
];
const atlLink = (path, label, cls = "") => `<a class="${cls}" href="${esc(atlRoot+(path?"/"+path:""))}">${esc(label)}</a>`;
const atlLesson = (id, label = byId[id].title) => `<a href="#lesson/${id}">${esc(label)}</a>`;
const atlTrack = id => atlTracks.find(track => track.id === id);
const atlList = items => `<ul>${items.map(item => `<li>${item}</li>`).join("")}</ul>`;
const atlPanel = (title, body) => `<article class="panel"><h2>${esc(title)}</h2>${body}</article>`;
const atlStat = (value, label) => `<div class="stat"><b>${esc(value)}</b><span>${esc(label)}</span></div>`;
const atlOptions = (values, selected) => values.map(([id, label]) =>
  `<option value="${esc(id)}"${id === selected ? " selected" : ""}>${esc(label)}</option>`).join("");
const atlPlans = {
  busy: "Spend five minutes recalling the idea, then trace one example.",
  normal: "Work through the explanation and trace, then try its quiz without notes.",
  intensive: "Implement the exercise, test a failure case, and save your reasoning."
};

function atlDashboard() {
  const data = atlData();
  const now = Date.now();
  const phase = atlPhaseIndex();
  const next = atlNext(phase, now);
  const due = atlDue(now);
  const study = learningPlan(state, "atlassian");
  const result = atlScore(atlIds);
  const dsa = atlDsa();
  const weekly = (data.sessions ?? []).filter(entry => entry.at > now - 7 * 86400000 && entry.at <= now);
  const ranked = atlTracks.map(track => ({track, ...atlScore(track.lessons)})).sort((a, b) => b.points - a.points);
  const demonstrated = ranked.filter(item => item.foundation || item.evidence).slice(0, 3);
  const weak = [...ranked].reverse().filter(item => item.points < 100).slice(0, 3);
  const readiness = ranked => atlList(ranked.map(item => atlLink("curriculum/" + item.track.id, item.track.title) + " · " + item.points + "/100"));
  const mode = atlModes[data.mode] ?? atlModes.normal;
  const plan = atlPlans[data.mode] ?? atlPlans.normal;
  return `<div class="atl-stats">
    ${atlStat(atlPercent(result.foundation, atlIds.length) + "%", "Mapped lessons with engineering evidence")}
    ${atlStat(result.foundation + " / " + atlIds.length, "Evidence in all four areas")}
    ${atlStat(result.advanced + " / " + atlIds.length, "Engineering evidence plus advanced practice")}
    ${atlStat(dsa.solved + " / " + dsa.available, "Coding drills marked solved")}
  </div>
  <div class="atl-grid">
    ${atlPanel("Today’s study", `<p>${esc(atlPhases[phase][0])} · ${esc(atlPhases[phase][1])} · ${mode.minimum}–${mode.maximum} minutes</p>
      ${next ? `<p><strong>${esc(next.reason)}</strong></p><button id="atl-next" class="solid-btn lime">${esc(byId[next.id].title)}</button>` : "<p>All mapped lessons in this phase are mastered.</p>"}
      ${next && !next.review && !next.retention ? `<p>${plan}</p>` : ""}
      ${due.length ? `<p>${due.length} due for revision. Start with the oldest scheduled item.</p>` : "<p>No scheduled reviews due.</p>"}
      <p>${atlLink("roadmap", "Adjust phase or study mode")}</p>`)}
    ${atlPanel("Study time", `<p><strong>${weekly.reduce((sum, entry) => sum + entry.minutes, 0)} min</strong> logged over the last seven days</p>
      <form id="atl-log" class="atl-inline"><label>Minutes studied <input name="minutes" type="number" min="1" max="1440" required></label><button class="outline-btn">Log time</button></form>`)}
    ${atlPanel("Interview readiness evidence", `<p><strong>${study.skillCount-study.blockers.length} / ${study.skillCount}</strong> priority topics have current evidence. ${study.mockReady?"A recent Atlassian practice case met the rubric.":"A recent Atlassian practice case is still needed."}</p>
      <p>${atlLink("company/atlassian", "Atlassian skill gaps")} · ${atlLink("interviews", (data.attempts?.length ?? 0) + " submitted mock attempts")}</p>`)}
    ${atlPanel("Areas to strengthen", readiness(weak))}
    ${atlPanel("Strongest demonstrated areas", demonstrated.length ? readiness(demonstrated) : "<p>Complete mastery checks with evidence to see your strongest areas.</p>")}
    ${atlPanel("Portfolio progress", atlProjectRows() + `<p>${atlLink("projects", "Open portfolio projects")}</p>`)}
  </div>`;
}

function atlPhaseIndex() {
  const chosen = atlData().phase;
  if (Number.isInteger(chosen) && atlPhases[chosen]) return chosen;
  const calendar = atlCalendarPhase(new Date());
  const unfinished = atlPhases.slice(0, calendar + 1).findIndex(phase => phase[5].some(id => !mastered(id) && !atlApplied(id)));
  return unfinished === -1 ? calendar : unfinished;
}

function atlRoadmap() {
  return `<div class="panel atl-grid">
    <div><h2>Study settings</h2><p>The adaptive phase follows unfinished milestones up to the suggested calendar phase. Override it whenever your priorities change.</p></div>
    <div class="atl-form">
      <label for="atl-phase">Current phase</label>
      <select id="atl-phase">${atlOptions([["auto", "Adaptive recommendation"], ...atlPhases.map((phase, i) => [String(i), phase[0]])], String(atlData().phase ?? "auto"))}</select>
      <label for="atl-mode">Study mode</label>
      <select id="atl-mode">${atlOptions(Object.entries(atlModes).map(([id, mode]) => [id, mode.label]), atlData().mode ?? "normal")}</select>
    </div>
  </div>
  <div class="atl-grid">${atlPhases.map(([date, title, , goal, tracks, lessons], i) => {
    const active = atlPhaseIndex() === i;
    const count = lessons.filter(id => mastered(id) || atlApplied(id)).length;
    return atlPanel(title, `<p class="micro">${esc(date)}${active ? " · Current phase" : ""}</p><p>${count} / ${lessons.length} lesson milestones demonstrated · DSA target ${goal} cumulative</p><p>${tracks.map(id => atlLink("curriculum/" + id, atlTrack(id).title)).join(" · ")}</p>`);
  }).join("")}</div>
  <article class="panel"><h2>Plan today’s session</h2><ul>
    <li>Busy (20–30 min) · work through one scheduled recall or trace one example and predict the next state.</li>
    <li>Normal (45–60 min) · take today’s recommended lesson, attempt its quiz and record one uncertainty.</li>
    <li>Intensive (90–120 min) · implement the challenge, run tests and write a short review of the trade-offs.</li>
  </ul><p>Missed days add no study tasks. Existing recall dates still apply.</p></article>`;
}

function atlCurriculum(id) {
  const track = atlTrack(id);
  if (!track) return `<h2>Skill dependency map</h2><p>Open a track to see its linked Groundwork lessons, readiness and prerequisites.</p>
    <div class="atl-grid">${atlTracks.map(item => atlPanel(item.title,
      `<p>${item.lessons.filter(mastered).length} / ${item.lessons.length} linked lessons mastered</p>
      <p>${item.prerequisites.length ? "Build on " + item.prerequisites.map(dep => atlLink("curriculum/" + dep, atlTrack(dep).title)).join(", ") : "Foundation track"}</p>
      ${atlLink("curriculum/" + item.id, "Open track", "outline-btn")}`)).join("")}</div>`;
  return `${atlLink("curriculum", "All tracks")}<h2>${esc(track.title)}</h2>
    <article class="panel"><h3>Curriculum still to develop</h3><p>${esc(track.next)}</p>
    <p>${track.prerequisites.length ? "Build on " + track.prerequisites.map(dep => atlLink("curriculum/" + dep, atlTrack(dep).title)).join(", ") : "Foundation track"}</p></article>
    <div class="part-progress-list">${track.lessons.map(lesson => {
      const deps = atlPrerequisites[lesson] ?? [];
      return `<article class="part-progress-row"><div class="part-progress-title"><b>${atlLesson(lesson)}</b>
        ${deps.length ? `<small>Prerequisites ${deps.map(dep => atlLesson(dep)).join(" · ")}</small>` : ""}</div>
        <span class="small">${doneCount(lesson)}/8 · ${atlAdvanced(lesson)}/4</span></article>`;
    }).join("")}</div>`;
}

function atlProjectRows() {
  return atlList([["snip", "Snip"], ["queue", "Distributed Task Queue"]].map(([id, title]) => {
    const project = projectTracks.find(item => item.id === id);
    return `${title} · ${projectCount(project)}/${project.stages.length} existing milestones`;
  }));
}

function atlProjects() {
  return `<div class="atl-grid">
    ${atlPanel("Snip 2.0", `<p>Start from the existing Snip course. Record redirect latency, cache hit rate and increments per unique click before changing the design.</p><p><a href="#labs/snip">Open Snip Labs</a> · <a href="#labs/snip/mastery">Open Snip mastery</a></p>`)}
    ${atlPanel("Distributed Workflow Engine", `<p>Build on the existing Distributed Task Queue. First specify idempotent submission and retry behavior, then model dependency and worker recovery.</p><button class="outline-btn" id="atl-original-projects">Open task queue project</button>`)}
    ${atlPanel("Mini Jira", `<p>Planned. Define tenant-scoped issue and permission contracts before adding search, notifications and a versioned change stream.</p><p>${atlLink("companies/atlassian", "Practice the Jira design brief")}</p>`)}
    ${atlPanel("AI Incident Investigator", `<p>Planned. Start with read-only, fixture-backed evidence and reviewed suggestions. Model human approval as an independent transition.</p><p>${atlLesson("atl-ai-output")}</p>`)}
    </div><div class="panel"><h2>Existing project progress</h2>${atlProjectRows()}${labsFeature()?.dashboard() ?? ""}</div>`;
}

let atlLabRun = {atomic: false, delivery: 1, count: 0, seen: false, committed: false, acknowledged: false, message: "The broker delivers click-7."};

function atlLabTransition(action) {
  const run = atlLabRun;
  if (action === "reset" || action === "strategy") {
    atlLabRun = {atomic: action === "strategy" ? !run.atomic : run.atomic, delivery: 1, count: 0, seen: false, committed: false, acknowledged: false, message: "The broker delivers click-7."};
  } else if (action === "commit" && !run.committed && !run.acknowledged) {
    const duplicate = run.atomic && run.seen;
    if (!duplicate) run.count++;
    if (run.atomic) run.seen = true;
    run.committed = true;
    run.message = duplicate ? "The durable event ID already exists. No second increment is applied." : "The database increment commits. The broker offset is still pending.";
  } else if (action === "crash" && !run.acknowledged) {
    run.committed = false;
    run.delivery++;
    run.message = "The consumer restarts. The broker redelivers click-7 because its offset was pending. The database retains committed effects.";
  } else if (action === "ack" && run.committed && !run.acknowledged) {
    run.acknowledged = true;
    run.message = "The broker records the offset. This consumer group can advance.";
  }
}

function atlLab() {
  const run = atlLabRun;
  return `<p>${atlLink("labs/quorum", "Open the Raft election simulator")}</p><section class="panel"><h2>Duplicate click investigation</h2><p>Snip’s analytics consumer commits a click count before advancing its broker offset. Predict the count after a crash, then compare how two database strategies behave.</p>
    <p>Prerequisite ${atlLesson("prod-event-reliability")}</p>
    <div id="atl-lab-controls"><button class="outline-btn" data-lab-action="strategy">Switch to ${run.atomic ? "plain increment" : "atomic deduplication"}</button>
      <p>Database strategy · ${run.atomic ? "Insert event ID and increment in one transaction" : "Increment without a durable event ID"}</p>
      <div class="atl-stats">
      ${atlStat(run.delivery, "Delivery attempt for click-7")}
      ${atlStat(run.count, "Database counter")}
      ${atlStat(run.seen ? "click-7" : "None", "Recorded event ID")}
      ${atlStat(run.acknowledged ? "Committed" : "Pending", "Broker offset")}
      </div>
      <div class="atl-inline">
        <button class="solid-btn lime" data-lab-action="commit" ${run.committed || run.acknowledged ? "disabled" : ""}>Commit database</button>
        <button class="outline-btn" data-lab-action="crash" ${run.acknowledged ? "disabled" : ""}>Crash and redeliver</button>
        <button class="outline-btn" data-lab-action="ack" ${!run.committed || run.acknowledged ? "disabled" : ""}>Commit offset</button>
        <button class="outline-btn" data-lab-action="reset">Reset</button>
      </div>
      <p role="status">${esc(run.message)}</p>
    </div>
    <details><summary>Compare with the expected result</summary><p>Commit the database, crash, then commit again. With no durable ID, the second delivery increments the count to two. With atomic deduplication, both the ID and first increment survive the crash. The second delivery becomes a no-op and may advance the offset.</p><p>Test against a real database by rolling back between recording the ID and applying the effect. Both rows must roll back together.</p></details>
    <p>${atlLink("interviews/debugging", "Practice with incident evidence")}</p>
  </section>`;
}

function atlQuorum() {
  return `${atlLink("labs", "Back to duplicate delivery")}
    <section class="panel">
      <h2>Raft partition simulator</h2>
      <p>Split the configured members, choose which side starts an election, and compare the vote count with the majority. Every reachable follower has an up-to-date log. Each experiment starts a fresh term with no prior votes.</p>
      <p>Prerequisite ${atlLesson("atl-raft-quorum")}</p>
      <form id="atl-quorum" class="atl-inline">
        <label>Membership <select name="membership"><option>3</option><option selected>5</option><option>7</option></select></label>
        <label>Left partition <select name="split"></select></label>
        <label>Candidate <select name="side"><option value="left">Left side</option><option value="right">Right side</option></select></label>
        <label>Candidate’s log <select name="log"><option value="fresh">Up to date</option><option value="stale">Stale</option></select></label>
        <button class="solid-btn lime">Request votes</button>
      </form>
      <p id="atl-partitions"></p><p id="atl-votes" role="status">Pick a candidate and predict whether it can win.</p>
      <details><summary>Connect it to production</summary><p>A fresh candidate on the majority side can get votes while the minority waits. A stale candidate can lose even on the connected majority side. In a real cluster, check term changes and last log term/index as well as network reachability. An election does not by itself commit a write.</p></details>
    </section>`;
}

function atlBindQuorum() {
  const form = $("#atl-quorum");
  if (!form) return;
  const {membership, split, side, log} = form.elements;
  function resetResult() {
    const left = Number(split.value);
    $("#atl-partitions").textContent = "Left: " + left + " members · Right: " + (Number(membership.value) - left) + " members";
    $("#atl-votes").textContent = "Predict the winner before requesting votes.";
  }
  function updateSizes() {
    const size = Number(membership.value);
    split.innerHTML = atlOptions(Array.from({length: size - 1}, (_, i) => [i + 1, i + 1]), Math.floor(size / 2));
  }
  updateSizes();
  resetResult();
  form.addEventListener("change", event => {
    if (event.target === membership) updateSizes();
    resetResult();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const result = atlElection(Number(membership.value), Number(split.value), log.value === "stale", side.value === "left");
    $("#atl-votes").textContent = `${result.votes} / ${result.majority} required votes. ${result.elected ? "Elected." : "No leader elected by this candidate."} ${log.value === "stale" && result.reachable > 1 ? "Reachable followers rejected the stale log." : ""}`;
  });
}

let atlTimer = null;
function atlLeave() {
  clearInterval(atlTimer);
  atlTimer = null;
}

function atlRound(id, companyId) {
  if(!Object.hasOwn(atlMockRounds,id))return null;
  const company=Object.hasOwn(companyMockKinds,id)?projectCompany(companyId):null;
  if(!company)return atlMockRounds[id];
  const {name,domain,design,project}=company;
  if(id==="dsa"||id==="ownership"){
    const coding=id==="dsa";
    const shared=atlMockRounds[id];
    return {...shared,title:name+" "+(coding?"coding challenge":"behavioural case"),
      prompt:coding?company.coding:company.behaviour,
      evidence:coding?"State the input contract and give a worked example. Include a failure case and the complexity of your proposed solution.":
        "Use one genuine example. Explain what you personally did and identify the evidence for the outcome.",
      ...(coding?{
        hint:"Write down the invariant that must hold after every input or event. Work a small failing case before optimizing.",
        followup:"Which input would distinguish your solution from an implementation that handles only the common case?",
        rubric:["State the contract and clarify order, duplicates and invalid input.","Give a correct algorithm and justify the invariant.","Trace a normal case and a boundary or failure case.","Give time and space costs and compare one alternative."],
        feedback:"Check the boundary example against each branch of your algorithm. An efficiency claim should follow from the work done per input."
      }:{})};
  }
  return {...atlMockRounds.hld,title:name+" system design case",prompt:design,
    evidence:"Domain · "+domain+"\nUse "+project+" as a comparison if you have built it. State one measurable requirement and one hard constraint before drawing components.",
    hint:"Choose a business invariant and trace how it survives a failure or duplicate request.",
    followup:"How would you demonstrate the invariant in a repeatable test?",
    rubric:[
      "Name the core actors, measurable constraints and one invariant for "+domain.toLowerCase()+".",
      "Describe the request or event flow, ownership of state and one contract.",
      "Explain a plausible failure, recovery sequence and a trade-off.",
      "Propose an acceptance test that can fail and a production signal to monitor."
    ],
    feedback:"Check whether the proposed test can distinguish the correct design from a broken one. Compare at least one plausible alternative."};
}

function atlScopedCompany(round,companyId){
  return Object.hasOwn(companyMockKinds,round)&&projectCompany(companyId)?companyId:"";
}
function atlMockSession(round,company){
  const legacy=atlData().mock;
  if(!company)return legacy?.company?null:legacy;
  const key=company+":"+round;
  const drafts=atlData().companyMocks??{};
  return Object.hasOwn(drafts,key)?drafts[key]:legacy?.company===company&&legacy.round===round?legacy:null;
}
function atlMockPatch(round,company,record){
  return company?{companyMocks:{...atlData().companyMocks,[company+":"+round]:record}}:{mock:record};
}

function atlMock(id, companyId) {
  const company=atlScopedCompany(id,companyId);
  const round=atlRound(id,company);
  const attempts = atlData().attempts ?? [];
  if (!round) return `<div class="atl-grid">${atlRoundOrder.map(key => {
    const item = atlMockRounds[key];
    return atlPanel(item.title, `<p>${item.minutes} minutes · original practice</p>${atlLink("interviews/" + key, "Open round", "outline-btn")}`);
  }).join("")}</div>
    <section class="panel"><h2>Mock history</h2>${attempts.length ? attempts.slice().reverse().map(entry => `<details><summary>${esc(atlRound(entry.round,entry.company)?.title ?? entry.round)} · ${esc(formatDate(entry.submittedAt))} · ${esc(entry.mode)} · ${atlValidMockScore(entry.score) ? entry.score + "/4" : "Awaiting self-score"}</summary>
      <p class="atl-response">${esc(entry.response)}</p>${atlOptionsForScore(entry)}<p>${esc(atlRound(entry.round,entry.company)?.feedback)}</p></details>`).join("") : "<p>Submitted attempts will appear here.</p>"}</section>`;
  const session = atlMockSession(id,company);
  const current = session?.round === id&&(session.company??"")===company ? session : null;
  const result = attempts.find(entry => entry.id === current?.submitted);
  return `${company?atlLink("company/"+company,"Back to "+projectCompany(company).name+" preparation"):atlLink("interviews", "All rounds and mock history")}
    <section class="panel"><h2>${esc(round.title)}</h2><p>Original exercise · ${round.minutes} minutes</p><p>${esc(round.prompt)}</p><pre>${esc(round.evidence)}</pre>
    ${result ? `<h3>Your answer</h3><p class="atl-response">${esc(result.response)}</p><h3>Compare against the rubric</h3>${atlList(round.rubric.map(esc))}
       <p>${esc(round.feedback)}</p><p><strong>Follow-up</strong> ${esc(round.followup)}</p>
       <p>Next practice ${atlLesson(round.lesson)}</p>${atlOptionsForScore(result)}
       <button class="outline-btn" id="atl-mock-restart">Start another attempt</button>`
     : current ? `<p><strong id="atl-time" role="timer"></strong> · ${esc(current.mode)}</p>
       <form id="atl-mock-submit" class="atl-form"><label for="atl-mock-response">Your attempt</label>
       <textarea id="atl-mock-response" required maxlength="12000" rows="8">${esc(current.response ?? "")}</textarea>
       <button class="solid-btn lime">Submit and see feedback</button></form>
       <button class="outline-btn" id="atl-mock-discard" type="button">Discard attempt</button>
       <details><summary>Request a hint</summary><p>${esc(round.hint)}</p></details>`
     : session && !session.submitted ? `<p>You have an active attempt.</p>${atlLink("interviews/" + session.round+(session.company?"/"+session.company:""), "Resume active round", "outline-btn")}`
     : `<form id="atl-mock-start" class="atl-form"><label for="atl-mock-mode">Mode</label>
       <select id="atl-mock-mode"><option>AI-free</option><option>AI-permitted</option></select>
       <p>In AI-free mode, work independently. In AI-permitted mode, use your own tool, record its suggestions and explain how you verified them.</p>
       <button class="solid-btn lime">Start timed attempt</button></form>`}
     </section>`;
}

function atlOptionsForScore(entry) {
  return `<label>Rubric points met <select data-mock-score="${esc(entry.id)}">${atlOptions([["", "Awaiting self-score"], ...[0,1,2,3,4].map(n => [String(n), n + " / 4"])], atlValidMockScore(entry.score) ? String(entry.score) : "")}</select></label>`;
}

function atlBindMock(id, companyId) {
  const company=atlScopedCompany(id,companyId);
  const saveDraft=record=>atlSave(atlMockPatch(id,company,record));
  $("#atl-mock-start")?.addEventListener("submit", event => {
    event.preventDefault();
    const mode=$("#atl-mock-mode").value;
    reloadCourseProgress();
    const existing=atlMockSession(id,company);
    if(existing&&!existing.submitted){atlRender();return;}
    const round=atlRound(id,company);
    const attemptId=Array.from(crypto.getRandomValues(new Uint32Array(4)),value=>value.toString(16).padStart(8,"0")).join("");
    saveDraft({round:id,company,mode,attemptId,started:Date.now(),response:"",duration:round.minutes*60000});
    atlRender();
    $("#atl-mock-response").focus();
  });
  const current = atlMockSession(id,company);
  const answer = $("#atl-mock-response");
  if (answer) {
    const activeDraft=()=>{
      reloadCourseProgress();
      const latest=atlMockSession(id,company);
      if(latest&&!latest.submitted&&latest.round===id&&latest.started===current.started&&latest.attemptId===current.attemptId)return latest;
      atlRender();
      toast("This attempt changed in another window.");
      return null;
    };
    const deadline = current.started + current.duration;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      $("#atl-time").textContent = seconds ? Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") + " remaining" : "Time expired";
      answer.readOnly = seconds === 0;
    };
    tick();
    atlTimer = setInterval(tick, 1000);
    answer.addEventListener("input", () => {
      const latest=activeDraft();
      if(!latest)return;
      if (Date.now() < deadline) saveDraft({...latest,response:answer.value});
      else answer.value=latest.response??"";
    });
    $("#atl-mock-submit").addEventListener("submit", event => {
      event.preventDefault();
      const latest=activeDraft();
      if(!latest)return;
      const response = (latest.response??"").trim();
      if (!response) return toast("Enter an attempt before submitting.");
      const submittedAt = Date.now();
      const entry={id:latest.attemptId??[company,id,latest.started].filter(Boolean).join("-"),round:id,company,response,mode:latest.mode,submittedAt,score:null};
      const attempts=atlData().attempts??[];
      if(attempts.some(attempt=>attempt.id===entry.id)){atlRender();return;}
      atlSave({...atlMockPatch(id,company,{...latest,response,submitted:entry.id}),attempts:[...attempts,entry]});
      atlRender();
    });
    $("#atl-mock-discard").addEventListener("click", () => {
      if (answer.value.trim() && !confirm("Discard this attempt and delete its saved draft?")) return;
      if(!activeDraft())return;
      saveDraft(null);
      atlRender();
      $("#atl-mock-start button").focus();
    });
  }
  $("#atl-mock-restart")?.addEventListener("click",()=>{
    reloadCourseProgress();
    if(atlMockSession(id,company)?.submitted===current?.submitted)saveDraft(null);
    atlRender();
  });
  document.querySelectorAll("[data-mock-score]").forEach(select => select.addEventListener("change", () => {
    const attempts = (atlData().attempts ?? []).map(entry => entry.id === select.dataset.mockScore ?
      {...entry, score: select.value === "" ? null : Number(select.value)} : entry);
    atlSave({attempts});
    const summary = select.closest("details")?.querySelector("summary");
    if (summary) summary.textContent = summary.textContent.replace(/[^·]+$/, select.value === "" ? " Awaiting self-score" : " " + select.value + "/4");
  }));
}

function atlRadarMarkup() {
  const entries = (atlData().radar ?? []).filter(entry => safeWorkspaceUrl(entry.url));
  return `<p>Review this log about every six months against dated job descriptions, official interview guides and engineering publications. Add sources and decisions manually.</p>
    <div class="atl-grid">${atlRadar.map(([category, title, reason, lesson]) => atlPanel(category, `<h3>${esc(title)}</h3><p>${esc(reason)}</p><p>${atlLesson(lesson)}</p>`)).join("")}</div>
    <article class="panel"><h2>Curriculum review log</h2>
    <form id="atl-radar" class="atl-form">
      <label>Skill or technology <input name="title" required maxlength="120"></label>
      <label>Classification <select name="category">${atlOptions(atlRadar.map(([category]) => [category, category]))}</select></label>
      <label>Source URL <input name="url" type="url" required maxlength="1000"></label>
      <label>Source publication date <input name="published" type="date" required></label>
      <label>Reason and proposed change <textarea name="reason" required maxlength="2000"></textarea></label>
      <button class="solid-btn lime">Record curriculum review</button>
    </form>
    <div class="atl-entry-list">${entries.slice().reverse().map(entry => `<div><h3>${esc(entry.title)}</h3><p>${esc(entry.category)} · Source published ${esc(entry.published)} · Reviewed ${esc(formatDate(entry.recorded))}</p>
      <p class="atl-response">${esc(entry.reason)}</p><a href="${esc(safeWorkspaceUrl(entry.url))}" rel="noopener noreferrer" target="_blank">Open source</a></div>`).join("")}</div>
    </article>`;
}

function atlEvidenceMarkup(lesson) {
  const id = lesson.id;
  if (!atlIds.includes(id)) return "";
  const prerequisites = atlPrerequisites[id] ?? [];
  return `<section class="panel atl-evidence" id="atl-evidence">
    <h2>Advanced engineering mastery</h2><p>Save what you demonstrated for each check. Include a reproducible result, a reasoning trace, or a reference to your own implementation.</p>
    ${prerequisites.length ? `<p>Prerequisites ${prerequisites.map(dep => atlLesson(dep)).join(" · ")}</p>` : ""}
    ${id === "prod-event-reliability" ? `<p>${atlLink("labs", "Investigate duplicate click delivery")}</p>` : ""}
    ${id === "atl-raft-quorum" ? `<p>${atlLink("labs/quorum", "Simulate a partition")}</p>` : ""}
    ${id === "atl-ai-output" ? `<p>${atlLink("interviews/review", "Practice an AI-generated code review")}</p>` : ""}
    <form id="atl-evidence-form" class="atl-form">${atlChecks.map((label, i) =>
      `<label>${i + 9}. ${esc(label)}<textarea name="check${i}" rows="2" maxlength="2500">${esc(atlEvidence(id)[i])}</textarea></label>`).join("")}
    <button class="outline-btn">Save engineering evidence</button><p class="small" id="atl-evidence-count" role="status">${atlAdvanced(id)}/4 advanced checks with evidence</p></form>
    </section>`;
}

function atlBindEvidence(id) {
  $("#atl-evidence-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const evidence = Object.fromEntries(atlChecks.map((_, i) => [i, String(form.get("check" + i)).trim()]));
    atlSave({evidence: {...atlData().evidence, [id]: evidence}});
    $("#atl-evidence-count").textContent = atlAdvanced(id) + "/4 advanced checks with evidence saved";
  });
}

function atlRender() {
  atlLeave();
  const [, area = "", item, company] = location.hash.split("/");
  if(area==="company")return renderCompanyRoadmap(item);
  const route=atlPages.find(([id])=>id===area);
  if(!route)return renderCompanySelection();
  const [page,label]=route;
  const bodies = {
    dashboard: atlDashboard, curriculum: atlCurriculum, roadmap: atlRoadmap, labs: item => item === "quorum" ? atlQuorum() : atlLab(),
    interviews: atlMock, projects: atlProjects, radar: atlRadarMarkup
  };
  const scoped=page==="interviews"?projectCompany(atlScopedCompany(item,company)):null;
  $("#main").innerHTML = `<div class="atl">
    <nav class="career-breadcrumb" aria-label="Breadcrumb">${atlLink("","Project 2029")}<span aria-hidden="true">/</span>
    ${scoped?atlLink("company/"+scoped.id,scoped.name)+'<span aria-hidden="true">/</span>':""}<span aria-current="page">${esc(label)}</span></nav>
    <header class="career-hero"><h1>${esc(label)}</h1></header>
    <section class="atl-content" aria-label="${esc(label)}">${bodies[page](item,company)}</section>
    ${careerResources()}
  </div>`;
  $("#atl-log")?.addEventListener("submit", event => {
    event.preventDefault();
    const minutes = Number(new FormData(event.currentTarget).get("minutes"));
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) return;
    atlSave({sessions: [...(atlData().sessions ?? []), {minutes, at: Date.now()}]});
    atlRender();
    $("#atl-log input").focus();
  });
  $("#atl-next")?.addEventListener("click", () => {
    const next = atlNext(atlPhaseIndex(), Date.now());
    if (!next) return atlRender();
    if (next.review) {
      location.hash = "#review/scheduled/" + encodeURIComponent(next.id);
      return;
    }
    openLesson(next.id,next.retention?"mastery":state.visited[next.id]?"learning-evidence":"");
  });
  $("#atl-mode")?.addEventListener("change", event => atlSave({mode: event.target.value}));
  $("#atl-phase")?.addEventListener("change", event => {
    atlSave({phase: event.target.value === "auto" ? undefined : Number(event.target.value)});
    atlRender();
    $("#atl-phase").focus();
  });
  $("#atl-original-projects")?.addEventListener("click", () => {selectedProject = "queue"; setView("projects");});
  $("#atl-lab-controls")?.addEventListener("click", event => {
    const action = event.target.dataset.labAction;
    if (!action) return;
    atlLabTransition(action);
    atlRender();
    (document.querySelector(`[data-lab-action="${action}"]:not(:disabled)`) ?? document.querySelector('[data-lab-action="reset"]')).focus();
  });
  if (page === "labs") atlBindQuorum();
  if (page === "interviews") atlBindMock(item,company);
  $("#atl-radar")?.addEventListener("submit", event => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const url = safeWorkspaceUrl(fields.url);
    if (!url) return toast("Enter a valid HTTP or HTTPS source URL.");
    if (!fields.title.trim() || !fields.reason.trim()) return toast("Enter a skill and a reason.");
    atlSave({radar: [...(atlData().radar ?? []), {...fields, url, recorded: Date.now()}]});
    atlRender();
    $("#atl-radar input").focus();
  });
}
