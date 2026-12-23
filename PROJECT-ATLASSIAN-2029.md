# Project Atlassian 2029 implementation progress

## Phase 0 · Repository audit

Baseline is `Meghna1904/groundwork` at `d4d2cb1`. The tracked `dist/` directory is the editable application. It is a static, dependency-free SPA with classic scripts, ordered in `dist/index.html`, and hash navigation. Parts register lessons by stable ID through `addPart`; lesson data, deeper notes, visual traces, and interview questions are separate datasets. The baseline check passed (86 manifest assets and Snip model checks).

The existing course has 15 parts, 174 lessons, 2,250 interview prompts, 30 Java coding drills, and five six-stage project tracks. Snip Labs adds 12 project lessons and 154 prompts. Its source is pinned to a reviewed Snip commit. There is no server-side application or database. Vercel serves `dist/`; `tools/serve.mjs` serves manifest-listed assets for local use. The service worker caches scripts/styles from HTML and Snip media from its own manifest.

### Reuse and curriculum gaps

| Track | Existing coverage to reuse | Remaining depth and authoring priority |
|---|---|---|
| Advanced Java | Parts 1 and 14, especially JMM, futures, executors, virtual threads and JVM diagnostics | Later stable releases, reflection and annotation mechanics, profiling and memory leak investigations |
| DSA | Part 12, 30 drills with hints and 150 interview prompts | Complete worked solutions and execution traces for existing drills first, then extend to 250 distinct problems including strings, tries, union find, LFU, Bloom filters and consistent hashing |
| CS fundamentals | Parts 3–5, Java runtime and memory | CPU caches and storage I/O under load, modern HTTP/QUIC and WebSockets, backend investigation labs |
| Software engineering and LLD | Part 13, library project | Domain modeling, APIs as contracts, compatibility, ADRs and interactive design alternatives |
| Spring/backend | Parts 6–8 and Snip request walk-through | OAuth/OIDC, gRPC, WebSockets, multi-tenancy, background work, gateways and overload control |
| Databases | Parts 2 and 8, production Redis lessons, Snip SQL | MVCC and B-tree simulations, replication and failover, backup restore, search, document and vector storage |
| Distributed systems | Part 11 fundamentals and Part 15 Kafka, idempotency/outbox and Redis | Consensus and failure models, event ordering, retry/backpressure, lease fencing, scheduling and cross-service consistency |
| System design | Part 11 including Snip; project design exercises | Progressive 30-case library with constraints, quantified workloads and failure follow-ups |
| Cloud and DevOps | Part 10, CI workflows and selected project tasks | Kubernetes, Terraform, AWS boundaries, additional rollout strategies and infrastructure cost |
| SRE | Actuator, cloud/production observability and Snip | OpenTelemetry, Prometheus and Grafana, SLOs and error budgets, realistic incident evidence and recovery drills |
| Security | Part 7 and security testing | Defensive code review/repair, tenant isolation, supply-chain controls, threat modeling and secure AI integration |
| Verification | Part 9, security and integration tests | Property-based, mutation, contract, load and failure-injection testing with meaningful oracles |
| AI-native backend | Backend, search/storage and verification prerequisites | New sequence from tokens and outputs through RAG, tools/MCP, bounded agents, evaluation, privacy and recovery |
| AI coding agents | Git, tests, refactoring, review and SDLC | New evidence-first review and independent implementation exercises, permissions and benchmark validation |
| Debugging | Lesson debugging exercises, JVM diagnostics and Snip failure workbench | Dedicated evidence-driven cases spanning application, database and distributed systems |
| Performance | DSA complexity, query plans, pooling, JVM diagnostics and Snip | Measurement methods, percentile interpretation, reproducible benchmarks and regressions |
| Product/ownership | Agile, SDLC, operational and design lessons | Product outcomes, ownership evidence, stakeholder communication and STAR practice |
| Professional/open source | Part 3, Snip source explorer and Part 15 delivery | Realistic issue-to-PR exercises, design proposals and portfolio narrative |

### Compatibility anchors

- Reuse Study, Recall, Progress, Interview and Labs. The main store key is `groundwork-java17-v2`. Existing quiz, check, note, recall, DSA and project IDs are durable. Foundational mastery uses `masteryV2`, gated quizzes, three follow-ups and delayed retention. Snip uses `groundwork-labs-v1:snip`; theme uses `groundwork-color-theme`.
- Add project data as an optional namespace in the existing main store. Read evidence from existing records. Keep storage keys, hashes, lesson and question IDs, project milestones and all original assets compatible. A different preview or deployment origin has separate browser storage.
- Reuse typography, panels, theme tokens, lesson playback, quiz, debug notes and recall. Add only interactions necessary for the project. Bump the offline cache and refresh manifest hashes for deployable changes.

## Sequencing

1. Audit and map course IDs to the new tracks. Establish prerequisites and connect navigation, dashboard, roadmap and evidence without migrating existing records.
2. Publish small, complete lesson slices. Build on existing Java, database and Kafka lessons; deepen the original material where it already owns a topic. Use original questions with solutions written by hand.
3. Extend executable teaching traces and evidence-first labs, then add the remaining timed interview rounds and company-specific cases. Establish verified current recruiting evidence from dated official sources independently of future practice formats.
4. Extend Snip through its existing course and project milestones, followed by the distributed workflow engine, Mini Jira and AI Incident Investigator. Publish architecture, contracts, migrations, failure probes and measured benchmarks per milestone.
5. Recheck desktop/mobile, dark mode, direct links, offline loading and preservation of seeded historical progress after every increment.

## Phase 1 · Curriculum structure, dashboard and progress

- Completed the 18-track course map, track dependency graph and selected lesson prerequisites. Shared lessons appear by reference and count once in overall progress. The dashboard shows the current phase, a next lesson or scheduled recall, partial coverage and logged study time over the last seven days.
- Added the eight suggested phases and three study modes. The adaptive phase stays with unmet core milestones when the calendar advances. The recommendation favors the oldest scheduled review and then prerequisites. The application stores study sessions when the learner logs them.
- Preserved the original 8/8 mastery gates and added four written advanced checks to mapped lessons. Advanced mastery requires both checklists. The interview evidence score is 60% foundational mastery and 40% recorded advanced checks. Both parts reflect learner evidence and self-assessment.
- Files changed: `dist/app.js`, `dist/index.html`, `dist/atlassian/atlassian.css`, `dist/atlassian/curriculum.js`, `dist/atlassian/model.js`, `dist/atlassian/ui.js`, `dist/sw.js`, `SOURCE-MANIFEST.json`, `README.md`, `tools/serve.mjs`.
- Verification: course and asset checks, acyclic lesson/track dependencies, valid references, phase/prerequisite ordering, due recall, exact DSA counts, legacy storage fixtures, dark mode, a narrow mobile viewport and offline reload.
- Limitations: time logging and evidence assessment are manual. Readiness reflects mapped published lessons. Dates are suggestions. Browser storage stays local to the origin. Track and phase coverage will expand as new lessons ship.

## Phase 2 · First authored curriculum and laboratory slice

- Added two complete-format lesson increments for election quorums and structured model output. Each uses the original Study renderer, line-linked execution states, quizzes, recall, a debugging prompt, an implementation challenge and three original interview questions with follow-ups.
- Expanded the existing static range totals drill in place with a brute-force baseline, Java prefix sums, complexity analysis, selectable bounds, edge cases and a follow-up about range minimum queries.
- Extended the existing event-reliability lesson with a simulated duplicate-delivery lab. Commit the database, crash before offset acknowledgement, and compare a plain increment with atomic deduplication. Added a separate three-, five- or seven-member Raft election simulator with configurable partitions and candidate log freshness.
- Files changed: `dist/atlassian/lessons.js`, `dist/atlassian/model.js`, `dist/atlassian/ui.js`, `dist/atlassian/atlassian.css`, `dist/dsa-practice.js`, `dist/interview-ui.js`, `SOURCE-MANIFEST.json`.
- Verification: original mastery and lesson identifiers remained intact. Scenario fixtures cover duplicate commits, partition majority and stale log refusal. Java examples passed boundary assertions on the available JDK 21 source launcher. Java 17 execution was unavailable. The simulations model selected behaviors and operate in the browser without live services.

## Phase 3 · Mock interviews, company preparation and radar

- Added all ten timed round types with one authored scenario each, AI-permitted and AI-free instructions, optional hints, draft persistence, post-submission model feedback, follow-ups, rubrics and self-scored history.
- Added nine domain-based practice pages with official careers links, interview guide links where verified, practice design briefs, portfolio recommendations, original mock combinations and readiness by relevant track. Current Atlassian interview guidance was checked against its official engineering handbook on December 22, 2026. Future-oriented exercises are original.
- Added five Engineering Radar classifications with a manual, dated URL and curriculum-change log. Portfolio pages reuse Snip Labs and the original project tracks. Mini Jira and AI Incident Investigator are scoped as planned projects.
- Files changed: `dist/index.html`, `dist/atlassian/mock-rounds.js`, `dist/atlassian/curriculum.js`, `dist/atlassian/model.js`, `dist/atlassian/ui.js`, `SOURCE-MANIFEST.json`. Regression checks in `tools/check-atlassian.mjs`, `tools/check.mjs` and `tools/check-labs-browser.mjs`.
- Verification: 10 round configurations and company references, timed draft and submission flow with answer gating, persisted scoring, official Atlassian guide, radar form and offline navigation. Snip’s source explorer, simulations, screenshots, backups and original notes/checklists were covered by the browser regression suite.
- Limitations: mock modes use learner-managed AI tools and self-assessment. The radar does not fetch sources. Verified current hiring descriptions are limited to the Atlassian handbook. Some company pages have official careers links only.

## Remaining implementation

1. Continue authoring and verifying deep lessons against the gap table. Expand the 30 existing DSA drills with worked solutions and add the remaining problems in topic batches. The existing legacy question banks remain available alongside six new original questions.
2. Author and validate 30 progressive design cases and additional labs for JVM/concurrency, transaction isolation, B-trees, networking, Kafka ordering, cache invalidation, overload, RAG and controlled AI workflows.
3. Expand the original interviews with more scenarios and follow-ups, and add dated official role-level recruiting evidence where available.
4. Extend the Snip and queue projects with incremental architecture, contracts, testing, failure and benchmark deliverables. Then build the guided Mini Jira and AI Incident Investigator project curricula.
