"use strict";

function atlData() {
  return state.atlassian2029 ?? {};
}

function atlSave(patch) {
  state.atlassian2029 = {...atlData(), ...patch};
  save();
}

const atlPercent = (actual, total) => total ? Math.round(100 * actual / total) : 0;
const atlEvidence = id => atlData().evidence?.[id] ?? {};
const atlAdvanced = id => atlChecks.filter((_, index) => atlEvidence(id)[index]?.trim()).length;
const atlApplied = id => state.quiz[id] && state.masteryV2[id]?.[2];
const atlIds = [...new Set(atlTracks.flatMap(track => track.lessons))];

function atlDue(now) {
  return atlIds.flatMap(id => {
    const recall = state.reviews[id]?.due ?? Infinity;
    const retention = mastered(id) ? Infinity : masteryDueDate(id) ?? Infinity;
    const deadline = Math.min(recall, retention);
    return deadline <= now ? [{id, deadline, retention: retention <= recall}] : [];
  }).sort((a, b) => a.deadline - b.deadline);
}

function atlNext(phaseIndex, now) {
  const due = atlDue(now)[0];
  if (due) return {id: due.id, reason: due.retention ? "Seven-day mastery recall" : "Scheduled recall", review: !due.retention, retention: due.retention};
  const phase = atlPhases[phaseIndex];
  const candidates = [...new Set([...phase[5], ...atlTracks.filter(track => phase[4].includes(track.id)).flatMap(track => track.lessons)])];
  const goal = candidates.find(id => !mastered(id) && !atlApplied(id)) ?? candidates.find(id => !mastered(id));
  if (!goal) return null;
  function firstGap(id) {
    const missing = (atlPrerequisites[id] ?? []).find(dep => !mastered(dep) && !atlApplied(dep));
    return missing ? firstGap(missing) : id;
  }
  const id = firstGap(goal);
  return {id, reason: id === goal ? "Continue this phase" : "Prerequisite for " + byId[goal].title};
}

function atlCalendarPhase(date) {
  const month = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");
  return Math.max(0, atlPhases.findLastIndex(phase => phase[2] <= month));
}

function atlScore(ids) {
  const foundation = ids.filter(mastered).length;
  const evidence = ids.reduce((sum, id) => sum + atlAdvanced(id), 0);
  const advanced = ids.filter(id => mastered(id) && atlAdvanced(id) === atlChecks.length).length;
  return {foundation, evidence, advanced, points: ids.length ? Math.round((60 * foundation + 40 * evidence / atlChecks.length) / ids.length) : 0};
}

function atlDsa() {
  return Object.entries(dsaDrills).reduce((totals, [id, drills]) => ({
    available: totals.available + drills.length,
    solved: totals.solved + drills.filter((_, index) => state.dsaSolved?.[id + "-" + (index + 1)]).length
  }), {available: 0, solved: 0});
}

const atlMockRounds = {
  debugging: {
    title: "Production debugging", minutes: 25, lesson: "prod-event-reliability",
    prompt: "The analytics counter for Snip doubled after a rolling deploy. Broker delivery is at least once. Propose a diagnosis and a repair. Include a rollback or containment step, a regression test, and a metric that would verify recovery.",
    evidence: "12:00:02 event=click-7 attempt=1 db=committed offset=not-committed\n12:00:03 consumer=terminated during deploy\n12:00:09 event=click-7 attempt=2 db=committed offset=committed\nMetric: unique event IDs steady; DB counter increments per unique ID rose from 1.00 to 1.92.",
    hint: "Compare the database commit boundary with the broker acknowledgement boundary.",
    followup: "What changes if the effect is an external HTTP call with its own idempotency support?",
    rubric: [
      "Use the trace to locate redelivery after a database commit and before offset commit.",
      "Put a unique event ID and the counter update in one transaction. Acknowledge only after commit.",
      "Simulate the crash boundary and assert one business effect despite two deliveries. Include a rollback or safe pause.",
      "Measure duplicate attempts and effects per ID after rollout. Explain how to reconcile historical overcounts."
    ],
    feedback: "Correlation by event ID rules out a simple input traffic increase. Pausing consumption can contain double counting while adding lag. The repair must make the business effect atomic with deduplication; changing acknowledgement order alone risks data loss."
  },
  review: {
    title: "AI-generated code review", minutes: 20, lesson: "atl-ai-output",
    prompt: "Review an AI-generated Java evidence gate for an incident assistant. The caller passes server-authorized evidence IDs for this incident. Explain which apparently plausible drafts pass incorrectly, then propose tests and a release gate.",
    evidence: "boolean safe(Diagnosis draft, Set<String> allowed) {\n  return draft.citations().stream().anyMatch(allowed::contains);\n}\nExample: allowed={m-12,t-8}, draft.citations=[m-12,t-99].",
    hint: "Try a citation list that mixes an allowed reference with a reference from outside the incident.",
    followup: "How would you catch a well-formed draft whose citations exist but contradict its diagnosis?",
    rubric: [
      "Explain that anyMatch permits mixed references and identify the failure with the given input.",
      "Validate summary and bounded nonempty citations. Check every ID against the server-authorized set.",
      "Propose focused tests including null, empty and mixed references, plus a valid candidate.",
      "Require evidence-support review and independent authorization for sensitive actions. Include a release or monitoring check."
    ],
    feedback: "Changing anyMatch to allMatch alone introduces vacuous success for an empty list. Passing the reference gate makes a suggestion eligible for review, while approval and evidence quality have separate criteria."
  }
};

const atlRadar = [
  ["Evergreen fundamentals", "Database transaction invariants", "Start from atomicity, consistency and recovery evidence.", "sql-acid"],
  ["Essential current skills", "Observability with service-level signals", "Correlate logs, metrics and traces for a production symptom.", "prod-observe"],
  ["Emerging engineering skills", "Evaluation of generated outputs", "Check references and evidence across releases.", "atl-ai-output"],
  ["Experimental technologies", "Autonomous incident remediation", "Investigate human approval and safe recovery before considering adoption.", "test-security"],
  ["Low-priority trends", "Framework-specific agent memorization", "Study transferable evaluation, state and permission concepts first.", "atl-ai-output"]
];

function atlElection(membership, leftSize, stale, leftCandidate) {
  const majority = Math.floor(membership / 2) + 1;
  const reachable = leftCandidate ? leftSize : membership - leftSize;
  // The candidate grants itself one vote. All reachable followers in this
  // scenario have up-to-date logs and reject a stale candidate.
  const votes = stale ? 1 : reachable;
  return {majority, reachable, votes, elected: votes >= majority};
}
