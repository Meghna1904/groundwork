"use strict";

addPart({
  number: 16, title: "Project Atlassian 2029 extensions", short: "Atlassian 2029", tag: "ENGINEERING PRACTICE",
  label: "Java 17 · teaching example", refLabel: "Technical reference",
  desc: "Practice evaluating uncertain outputs and reasoning about partial failures.",
  footer: "Use Java 17. The playback illustrates a controlled example. It does not run the program or contact any service."
}, [{
  title: "Model outputs and evidence", desc: "Validate a model's suggestions using evidence and testable application rules.",
  topics: [BT(
    "atl-ai-output", "Structured model outputs & verification",
    "How do you turn a model’s incident diagnosis into a suggestion your backend can safely display?",
    "A language model predicts pieces of text from the prompt and its context. In an incident, free-form text is hard to handle reliably. Ask for named fields such as a summary and evidence IDs so the application can read and check each part.",
    "An incident reviewer gives you a form with a diagnosis and its supporting ticket numbers. A complete form can still contain the wrong numbers. The on-call engineer checks that the tickets exist, belong to the incident and support the claim.",
    "Have the model return a structured object, parse it with a strict decoder, and validate the decoded values. Collect evidence server-side from records already authorized for the active incident. Supply stable IDs and bounded excerpts. Allow a typed abstention when the model lacks evidence. The Java step below receives an already decoded object and validates its fields and IDs against the authorized evidence set. It returns a shape-and-reference decision only. A human or explicit evaluation rubric still checks that the cited records support the diagnosis.",
    "Use provider-enforced schema output when supported and handle refusal, timeout, and truncated responses separately. Client-side validation still handles business rules. A repair retry may help malformed output but adds latency and cost. Use a bounded retry policy and preserve an unavailable state for suggestions. A deterministic alert rule can be cheaper and clearer for fixed threshold checks. Use structured model output for bounded, ambiguous interpretation with a review path; keep actions behind an independent authorization and approval boundary.",
    `import java.util.List;
import java.util.Set;
record Diagnosis(String summary, List<String> citations) {}
class EvidenceGate {
  static boolean reviewable(Diagnosis draft, Set<String> allowedIds) {
    if (draft == null || draft.summary() == null ||
        draft.summary().isBlank() || draft.summary().length() > 500) return false;
    var ids = draft.citations();
    if (ids == null || ids.isEmpty() || ids.size() > 5) return false;
    return ids.stream().allMatch(id -> id != null && allowedIds.contains(id));
  }
}`,
    [
      BF("Define the input boundary", "Line 3 describes a decoded proposal. Parse failures and provider refusals are handled before this method.", 3, 0, ["Incident", "Queue latency"], ["Allowed evidence", "m-12, t-8"], ["Draft", "summary + citations"]),
      BF("Check summary", "Lines 6–7 reject missing, blank and oversized summaries before inspecting references.", 6, 1, ["Summary", "Pool contention might contribute"], ["Length", "Within 500"], ["Result", "Continue"]),
      BF("Bound review effort", "Lines 8–9 require one to five citations. An unsupported diagnosis can be represented separately as abstention.", 9, 1, ["Citations", "m-12, t-99"], ["Count", "2"], ["Result", "Continue"]),
      BF("Verify references", "Line 10 requires every reference to be in the evidence set for this incident. The unknown t-99 causes rejection.", 10, 2, ["Allowed", "m-12, t-8"], ["Proposed", "m-12, t-99"], ["Result", "Rejected"]),
      BF("Send for review", "A result with m-12 and t-8 is reviewable. The reviewer still checks what the two records actually say.", 10, 2, ["Allowed", "m-12, t-8"], ["Proposed", "m-12, t-8"], ["Result", "Reviewable"])
    ],
    BQ("A draft has a valid summary but cites an ID outside the incident. What does the method return?", "false", "true", "It repairs the ID", "It fetches the record", "Membership is checked against the server-provided allowed set."),
    BQ("What does a true result establish?", "The draft passed shape and reference checks", "The root cause is proven", "The action is authorized", "The model is calibrated", "A real reference can still be irrelevant or contradict the claim."),
    ["How do parsing, reference validation and evidence review differ?", "Parsing produces fields. Reference validation checks that their cited records belong to the authorized evidence set. Evidence review checks whether those records support the proposal."],
    "Implement TryAgain, Abstain and Reviewable outcomes around the gate. Write tests for decoder failure, refusal, a null list element, an unauthorized ID, a contradictory but authorized excerpt, and a valid abstention. Use a deterministic fake model with no API calls.",
    "A draft citing m-12 only passes for an allowed set containing m-12. An empty list or unknown ID fails. A passing draft with contradictory evidence should fail human or rubric-based review.",
    "A successful schema parse does not verify a diagnosis or authorize a corrective action.",
    "https://docs.spring.io/spring-ai/reference/api/structured-output-converter.html", "workbench"
  )]
}, {
  title: "Consensus under partial failure", desc: "Trace why election majorities protect authority under partitions.",
  topics: [BT(
    "atl-raft-quorum", "Raft election quorums under partition",
    "Why can three reachable peers elect a leader in a five-node cluster while two cannot?",
    "A single leader coordinates writes, but a broken network can make healthy servers look offline. An election needs enough votes to make overlapping groups agree on who can act in one election term.",
    "Five team members each get one vote per round. Any winning group must include three members. Two winning groups must share someone, and that person already used their vote in that round.",
    "Raft servers track a term and a vote persisted for that term before responding. A candidate requests votes after an election timeout. A voter also checks the candidate’s last log term and index, in that order, against its own. A candidate wins a majority of the configured membership, including its own vote. Randomized timeouts help retry split votes. When a server learns a higher term, it updates its term and becomes a follower.",
    "A leader with two reachable nodes in a five-node group can still think it leads until it hears a higher term; it cannot commit a new current-term entry with only two replicas. Reads need their own leadership/freshness safeguards. A third-party coordinator or a managed database can be preferable to implementing consensus. A static quorum calculator illustrates voting arithmetic; actual Raft also handles log replication, persistence, term changes and membership transitions.",
    `class ElectionMath {
  static int majority(int membership) {
    if (membership < 1) throw new IllegalArgumentException("empty membership");
    return membership / 2 + 1;
  }
  static boolean elected(int membership, int eligibleVotes) {
    int needed = majority(membership);
    if (eligibleVotes < 0 || eligibleVotes > membership)
      throw new IllegalArgumentException("invalid vote count");
    return eligibleVotes >= needed;
  }
}`,
    [
      BF("Work out the requirement", "Lines 2–4 calculate the majority from configured members, independent of reachability.", 4, 0, ["Membership", "A B C D E"], ["Majority", "3"], ["Term", "7"]),
      BF("Network splits 2 / 3", "A and B can communicate with each other. C, D and E form the other group. Keep the denominator at five.", 7, 0, ["A’s side", "A B"], ["C’s side", "C D E"], ["Needed", "3"]),
      BF("Two votes fall short", "Even if A receives both votes on its side, two is less than three.", 10, 1, ["Candidate", "A"], ["Eligible votes", "2"], ["Elected?", "No"]),
      BF("Three eligible votes win", "If C, D and E grant C a vote in this term and the log check passes, C reaches a majority.", 10, 2, ["Candidate", "C"], ["Eligible votes", "3"], ["Elected?", "Yes"]),
      BF("Partition heals", "The older-term servers learn the higher term and follow. A new election alone does not commit an entry.", 10, 0, ["Connectivity", "Restored"], ["Authority", "Highest known term"], ["Write evidence", "Separate replication step"])
    ],
    BQ("A five-member group can reach only two members, including its candidate. What number of votes is required?", "3", "2", "1", "5", "Count a majority of configured membership, even when peers are unreachable."),
    BQ("What prevents disjoint majorities in one term?", "Majorities intersect and each voter votes at most once per term", "Every server hears every request", "The oldest server always wins", "Two votes are sufficient after partition", "Both majority sets must share a voter."),
    ["Explain a 2/3 partition and why the 2 side cannot confirm a new write.", "Both sides use a quorum of three. The minority cannot achieve majority replication. The majority can elect an eligible candidate and commit a current-term entry once it reaches the appropriate replication threshold."],
    "Write tests for memberships one, four and five. Model a 2/3 partition with term-tagged unique voters and compare a grant from the current term with a delayed response from an older one. Prove old votes cannot change the new term’s count.",
    "elected(5, 2) is false and elected(5, 3) is true. elected(4, 2) is false. The math assumes distinct, eligible votes all from one term.",
    "Recomputing the quorum from heartbeats or counting duplicate responses can make a minority appear authoritative.",
    "https://raft.github.io/raft.pdf", "workbench"
  )]
}]);

Object.assign(deepNotes, {
  "atl-ai-output": {
    memory: "Parse → verify references → review the claim → authorize separately.",
    important: "Evidence IDs must be resolved within the incident and tenant scope before the model runs and checked again on output.",
    tip: "Track parse failures, unsupported citation rates and the precision of diagnoses verified by responders. Avoid logging private evidence excerpts.",
    avoid: "A deterministic rule is easier to verify for fixed thresholds or business invariants. Do not interpret display eligibility as permission to act.",
    debug: "An AI-generated validator uses ids.stream().anyMatch(allowedIds::contains). The trace for incident inc-11 shows allowed=[m-12,t-8], draft=[m-12,t-99], decision=reviewable. The dashboard shows unrecognized-citation reports rising after release. Identify why the test with a single good ID passed. Design a regression test and explain how you would measure claim quality.",
    fix: "Require a non-empty bounded list and check every ID. Test a mixed valid/invalid case and an all-invalid case. Independently label whether valid citations support each claim. Keep the approval decision outside the validator."
  },
  "atl-raft-quorum": {
    memory: "Count the cluster you configured, and count each vote once per term.",
    important: "The sample only checks the threshold. Raft must also validate log freshness and retain term/vote across restarts.",
    tip: "Group election logs by term and configured membership. Correlate quorum failures with replication lag and client write errors.",
    avoid: "Do not use a reachability-based election or consensus as a replacement for application-level idempotency.",
    debug: "Term 12, five configured nodes. Logs: A reachable=[A,B], votes=[A,B], promoted=true. C reachable=[C,D,E], votes=[C,D,E], promoted=true. Trace: writes hit A and C during the same second. The implementation calls elected(reachable.size(), granted.size()). Identify the invalid assumption and propose a partition test. What else would you inspect before claiming writes committed on both sides?",
    fix: "Use configured membership. With five configured nodes, A has two of three needed votes and C has three. Test mixed terms, repeated votes, and stale logs independently. Inspect replication and commit indices before concluding that either write was committed."
  }
});

iqAdd(16, "unique", [
  ["atl-ai-output", "A valid diagnosis cites a metric with the wrong time range. How do you handle it?", "Reject the claim during evidence review or mark it unsupported. Confirm the evidence belongs to the incident time window.", "How would you test it?", "Use the same metric name with contradictory values in two fixture windows and check the reviewer flags the wrong range."],
  ["atl-raft-quorum", "Can a five-member cluster continue committing after two nodes fail?", "Yes, if the three remaining nodes can communicate and form the appropriate majority.", "What if the three nodes are isolated from each other?", "No connected group can reach three, so distributed writes requiring a majority wait or fail."]
]);
iqAdd(16, "underrated", [
  ["atl-ai-output", "How would you handle a model timeout in an operational dashboard?", "Preserve the raw incident evidence and show an unavailable suggestion, with bounded retries outside the critical path.", "What would you instrument?", "Timeout rate, retry counts, end-to-end latency and downstream review acceptance split by model and prompt version."],
  ["atl-raft-quorum", "Why must a voter persist its vote before acknowledging it?", "A crash and restart could otherwise forget the vote and grant a second vote in the same term.", "Can a rejected candidate count the same peer twice after a retry?", "No. Count unique peer IDs for the current term."]
]);
iqAdd(16, "new", [
  ["atl-ai-output", "Why does a structured abstention matter?", "It gives the application an explicit result when evidence is incomplete instead of encouraging a fabricated diagnosis.", "When should the API report unavailable instead?", "When the system failed to obtain a usable response, for example because of a provider timeout."],
  ["atl-raft-quorum", "A candidate has three votes, but one response is from a prior term. What can it conclude?", "It has only two current-term votes. In a five-member group it has not reached a majority.", "What if a valid response reports a higher term?", "Update the local term and stop acting as a candidate in the older term."]
]);

for (const question of interviewQuestions.filter(question => question.part === 16)) {
  question.sourceKind = "original";
}
