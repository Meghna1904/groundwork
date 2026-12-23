"use strict";

Object.assign(atlMockRounds, {
  dsa: {
    title: "DSA and problem-solving", minutes: 35, lesson: "dsa-arrays-hash",
    prompt: "Find the shortest nonempty contiguous range of a Java int array whose sum is at least long target. Return its length, or −1 if it does not exist. Values can be negative. Give a baseline, improve it, and dry-run both.",
    evidence: "[2,-1,2,4], target=5 → 2\n[2,-5,6], target=6 → 1\n[], target=0 → -1",
    hint: "Represent a range as a difference of prefix totals. Think about which earlier starts can never beat a later start.",
    followup: "What assumption lets you simplify the algorithm to an ordinary sliding window?",
    rubric: [
      "Derive the O(n²) baseline using a running long sum for every start.",
      "Maintain a deque of increasing prefix totals. Explain why a later index with an equal or lower prefix dominates an earlier index.",
      "At each prefix, remove qualifying fronts while improving the answer, then remove dominated backs before adding the current index. Check nonempty ranges.",
      "Explain O(n) time and O(n) space and test negative inputs, empty input, and int overflow."
    ],
    feedback: "Qualifying fronts cannot yield a shorter answer at later ends. Keeping a larger prefix with an earlier index also cannot help future ends. A sliding window that assumes all numbers are positive may miss an optimal range when shrinking can increase the sum."
  },
  java: {
    title: "Java coding and concurrency", minutes: 35, lesson: "j14-memory",
    prompt: "A bounded cache issues a database load on each miss. Guarantee at most one in-flight load per key in one process, while independent keys proceed concurrently. Design the Java API and state transitions for success, failure, cancellation and expiry.",
    evidence: "T1: get(k) → miss; T2: get(k) → miss; T3: get(other) → miss.\nEach load is blocking I/O and can fail. A caller timeout must not invalidate a result other callers are waiting on.",
    hint: "Separate publishing a shared promise from performing the I/O. Which caller wins the right to load?",
    followup: "What changes when the service scales from one process to six?",
    rubric: [
      "Atomically register a per-key future or equivalent owner, then perform I/O outside map remapping or a global lock.",
      "Have waiters observe the same future while isolating caller cancellation and timeout from the shared load.",
      "Complete exceptionally and remove only the matching failed entry. Address bounded executor and cache capacity, and define expiry behavior.",
      "Use synchronization primitives to force overlapping calls in a test. Check same-key coalescing, different-key concurrency and retry after failure."
    ],
    feedback: "A get-then-put pair leaves a race. If an old owner finishes after a replacement starts, conditional removal avoids deleting the replacement. Single-process coalescing reduces load within an instance only."
  },
  lld: {
    title: "Low-level design", minutes: 35, lesson: "design-lld",
    prompt: "Design the issue status transition model for a Jira-style backend. Projects may configure permitted transitions. Users have roles, and auditors need an immutable record of permitted transitions. Show Java interfaces, invariants and one worked request.",
    evidence: "Example config: Open → In Progress → Done; reopening requires the Project Lead role.\nTwo requests may update the same issue concurrently. Existing audit records must remain readable when workflows change.",
    hint: "Model a transition as a domain operation with a rule lookup. Decide which validations belong inside the commit boundary.",
    followup: "How would you evolve a workflow definition while open issues still reference its previous version?",
    rubric: [
      "Name the issue, workflow, transition and audit concepts and make domain invariants explicit.",
      "Define a role-aware policy boundary and show how tenant context reaches authorization and persistence.",
      "Use an optimistic version check or equivalent locking and capture audit history with the state change.",
      "Compare two valid designs such as table-driven rules and explicit state objects. Explain which testing and change costs drive your choice."
    ],
    feedback: "Versioned workflow rules keep old decisions explainable. A domain method can validate an allowed transition, but mutable concurrent state still needs storage-level protection. State objects can clarify complex behavior while table-driven rules adapt to tenant configuration."
  },
  hld: {
    title: "High-level system design", minutes: 45, lesson: "sd-estimation",
    prompt: "Design a Jira issue search service. Clarify scope, estimate load, and trace issue update, query, tenant revocation, and index recovery. Give an architecture suitable for an initial release and identify what changes with growth.",
    evidence: "10 million issues, ~2 KiB of indexed content per issue; 200 writes/s sustained; 5,000 searches/s peak. p95 query latency target 300 ms. The tenant can revoke a user’s project access at any time.",
    hint: "Treat relevance and permissions as distinct responsibilities and explain the consequences of stale search metadata.",
    followup: "How would you build and cut over to a replacement search index without silently losing concurrent updates?",
    rubric: [
      "Quantify roughly 20 GB of raw issue content before index overhead and replication. Define the consistency and latency requirements.",
      "Separate authoritative writes from search projection and explain event publication, ordering and replay choices.",
      "Check tenant and authorization boundaries when permissions change. Cover how security filtering interacts with pagination.",
      "Propose observability, an index rebuild and cutover with an explicit catch-up point. State the trade-offs of an alternative such as database full text search."
    ],
    feedback: "A fast index can serve stale projections while access decisions still need an explicit freshness policy. Versioned updates and rebuild checkpoints make out-of-order updates and cutover testable."
  },
  codebase: {
    title: "Unfamiliar codebase comprehension", minutes: 30, lesson: "jpa-tx",
    prompt: "Review the excerpt before modifying the service. Trace who owns each side effect, list what you would inspect in the repository, and explain what can happen when the transaction rolls back.",
    evidence: "@Transactional\nvoid changeStatus(Id id, Status next) {\n  Issue issue = repo.get(id);\n  issue.move(next);\n  events.publishEvent(new StatusChanged(id, next));\n  audit.append(id, next);\n}\nAssume events are published through Spring. The audit implementation and listener annotations are not shown.",
    hint: "Follow the event to each listener and distinguish database work within this transaction from external side effects.",
    followup: "How would your reasoning change if a listener enqueued a durable event row in the same transaction?",
    rubric: [
      "Identify assumptions about proxies, persistence, rollback and listener configuration, using concrete files or searches to resolve them.",
      "Distinguish ordinary synchronous listeners from after-commit or asynchronous behavior.",
      "Draw successful and rolled-back traces showing the audit store and any external notification effects.",
      "Design an integration test that forces failure around audit and proves the required change to transaction or outbox behavior."
    ],
    feedback: "A sound review names the missing facts before prescribing a fix. After-commit avoids acting on a rolled-back update, while a durable outbox provides recoverable handoff after a successful commit."
  },
  assisted: {
    title: "AI-assisted implementation", minutes: 35, lesson: "api-reliable",
    prompt: "Specify and implement the core of a controller-independent idempotent job submission service. In AI-permitted mode, give your tool the contract and record one suggested change you corrected. In AI-free mode, record one design alternative you rejected.",
    evidence: "submit(tenant, key, request) returns a job ID. Repeating the same request under the same key returns the same ID. Using the same key for a different request returns a conflict. Concurrent submissions are expected.",
    hint: "Specify the uniqueness constraint and transactional boundary before writing or asking for the implementation.",
    followup: "How do you reason about canonical request comparison when the payload schema evolves?",
    rubric: [
      "Write a contract covering tenant scope, request identity, concurrent attempts and conflict handling.",
      "Use an atomic database uniqueness decision and create the authoritative job consistently with the idempotency record.",
      "Cover repeat, conflict, concurrent equal requests, cross-tenant reuse and rollback in your test design.",
      "Explain how you reviewed the implementation and prove where the checks execute. Document any help used."
    ],
    feedback: "The request fingerprint needs a stable, versioned canonical form. A test that submits sequentially cannot prove concurrent callers receive the same job ID."
  },
  security: {
    title: "Defensive security review", minutes: 25, lesson: "test-security",
    prompt: "Review this generated controller for tenant isolation. Identify which checks should be enforced by the service and repository. Propose a safe replacement and authorization regression tests using fixture tenants.",
    evidence: "GET /tenants/{tenantId}/issues/{issueId}\nThe caller is authenticated. The controller calls issueRepository.findById(issueId) and returns the entity via a response serializer. The repository API has a scoped lookup available.",
    hint: "Identify where tenant membership is derived and checked, then trace which identifier reaches the persistence query.",
    followup: "Which cached decisions or objects need tenant scope and invalidation after permission changes?",
    rubric: [
      "Identify missing authorization for the requested tenant and missing ownership scoping in the issue query.",
      "Use trusted caller context plus explicit permissions and a tenant-scoped repository lookup. Return controlled DTO fields.",
      "Write defensive tests for authorized fixtures, a different tenant, loss of membership and failure-safe handling.",
      "Explain cache and audit behavior without exposing private record existence or sensitive data."
    ],
    feedback: "Authentication establishes identity. The authorization decision must bind that identity to tenant and resource scope on the server, with a scoped persistence query and defensive tests."
  },
  ownership: {
    title: "Engineering ownership and behavioural", minutes: 20, lesson: "prod-sdlc",
    prompt: "Tell a Situation–Task–Action–Result story about an engineering change you owned. Use a real example from work, school, or your portfolio. Describe the customer impact, a decision you personally made, trade-offs, and how you verified the outcome.",
    evidence: "Assume the interviewer asks which parts were yours, how you discovered the issue, and what you would change next time. If you lack a measured business result, report the evidence you actually collected.",
    hint: "Anchor the story in one verifiable decision and one result. Name your collaborators and describe your own contribution precisely.",
    followup: "How would you communicate the same outcome to a product manager and an on-call engineer?",
    rubric: [
      "State the stakes, stakeholders and your role without relying on unexplained project context.",
      "Explain options, the decision criteria and what you personally did.",
      "Provide a measured or otherwise verifiable result with known limitations.",
      "Reflect on the operational follow-through and what you learned or changed."
    ],
    feedback: "Concrete ownership is visible in how you discovered the need, involved others, verified the impact and supported the change after implementation."
  }
});

const atlRoundOrder = ["dsa", "java", "lld", "hld", "codebase", "debugging", "review", "assisted", "security", "ownership"];
const atlCompanyRounds = {
  atlassian: ["lld", "hld", "ownership"], intuit: ["assisted", "debugging", "ownership"],
  microsoft: ["hld", "security", "codebase"], google: ["dsa", "hld", "java"],
  uber: ["hld", "debugging", "java"], salesforce: ["security", "lld", "ownership"],
  adobe: ["codebase", "lld", "assisted"], amazon: ["hld", "debugging", "ownership"],
  openai: ["review", "assisted", "debugging"]
};
