// A project is completed only when you verify every explicit milestone yourself.
const projectTracks=[
 {id:"library",name:"Library Management System",difficulty:"Beginner",stack:"Java 17 · OOP · Collections · JUnit",goal:"Build a command-line library that lends and returns books, tracks copies and prevents impossible state. Start without Spring or a database.",
 useCase:"A librarian adds books, registers members, searches the catalogue and loans available copies. A loan closes only when an existing borrowed copy is returned.",
 requirements:["Give each book copy and member a unique ID; distinguish a book title from a physical copy.","Reject unknown members, unknown copies, borrowed copies and duplicate returns.","Show available copies and each member’s active loans in a useful order.","Keep business decisions separate from menu input/output. Do not use a database until the in-memory version is correct."],
 models:["Book: isbn, title, author","BookCopy: copyId, book, status","Member: memberId, name","Loan: loanId, copyId, memberId, borrowedAt, returnedAt"],
 architecture:["Console menu","Library service","Catalogue + loan repositories","In-memory maps"],
 starter:`// Java 17 – starter contract, not implementation
record BookCopy(String id, String isbn) {}
interface Library {
  void lend(String memberId, String copyId);
  void giveBack(String memberId, String copyId);
  List<BookCopy> availableCopies();
}
// Define Member, Loan and repository classes.
// Decide which object owns the loan invariant.`,
 hint:"Separate the use-case service from storage. Use a Map keyed by ID, represent active loan status in one authoritative place, and inject Clock for deterministic date tests. Model a physical copy independently of title. Choose interfaces only when there is a genuine boundary.",
 stages:[
 {name:"Specify rules and class relationships",task:"Write 6 user stories including rejection paths; draw the classes, cardinalities and responsibilities. Decide who owns loan rules.",test:"Trace two copies of one ISBN held by two members; neither title nor copy ID gets confused.",links:["objects","encapsulation","contracts","collections"]},
 {name:"Build the in-memory catalogue",task:"Implement add, find, list and search. Identity must be immutable; use a map lookup.",test:"Duplicate ID rejected; same title with different copies allowed; empty search returns an empty list.",links:["hashing","generics","strings"]},
 {name:"Implement lending and returns",task:"Create the lending service and date-based Loan record. Validate every precondition before mutation.",test:"Second borrow of the same copy fails; wrong member cannot return; double return cannot reopen a loan.",links:["exceptions","encapsulation","methods"]},
 {name:"Apply SOLID and clean code",task:"Split input/output, domain rules and storage. Refactor one change without editing unrelated logic; justify each abstraction.",test:"Switch console input to a test caller without changing loan rules; existing tests still pass.",linkPart:13},
 {name:"Test the failure paths",task:"Write JUnit tests for lending, copy identity, wrong user, repeated returns and zero stock. Use Clock for dates.",test:"Intentionally break the duplicate check; watch the test fail, then repair it.",links:["test-junit","test-cases","test-quality"]},
 {name:"Deliver a maintainable Git project",task:"Commit small changes, open a practice review, write README with build/run commands, example session and known limitations.",test:"A fresh clone can build and run tests using the README alone. Explain why no database was needed.",links:["git-model","git-github","git-tools"]}
 ], defense:["Why distinguish Book and BookCopy?","Which rule should be enforced inside the domain, not the UI?","How would you add reservations without introducing a god class?"]},
 {id:"expense",name:"Expense Tracker API",difficulty:"Beginner to intermediate",stack:"Spring Boot · PostgreSQL · JPA · REST · JUnit",goal:"Build a personal expense service with correct monetary arithmetic, query filters and a reproducible database.",
 useCase:"A user records an expense, categorizes it, edits it, and asks how much was spent in a given month. One user's records must never appear in another user's results.",
 requirements:["Use BigDecimal and a specified currency; do not represent amounts with double. Amount must be positive.","Expose create, list/filter, update, delete and monthly summary endpoints. Validate inputs.","Scope all queries by owner. Keep IDs, dates, category and amounts consistent; return clear error responses.","Use pagination with a deterministic sort. Use local disposable PostgreSQL and migrations."],
 models:["users(id, username)","categories(id, user_id, name)","expenses(id, user_id, category_id, amount NUMERIC, currency, spent_on DATE)","Indexes: expenses(user_id, spent_on, id)"],
 architecture:["HTTP client","Controller + validation","Expense service","JPA repository","PostgreSQL"],
 starter:`POST /api/expenses
{ "categoryId": 3, "amount": "125.50",
  "currency": "INR", "spentOn": "2026-12-18" }

GET /api/expenses?month=2026-12&page=0&size=20
GET /api/expenses/summary?month=2026-12
// Derive owner from authenticated principal when added.`,
 hint:"Choose a precise DTO and use @Valid; model the amount with suitable database precision/scale. Enforce ownership in the query, not by trusting the request. A monthly date interval is [first day, first day of next month). Aggregate in SQL and return a zero total when no rows match.",
 stages:[
 {name:"Generate and run one endpoint",task:"Create a Maven Spring Boot Java 17 app with Spring Web, validation and tests. Commit the generated runnable baseline.",test:"A GET health or hello request returns 200; mvnw test passes on a clean clone.",links:["spring-project","spring-mvc","api-rest"]},
 {name:"Design schema and migration",task:"Use PostgreSQL, create users/categories/expenses with foreign keys, constraints and relevant indexes. Insert sample rows.",test:"0 or negative expense rejected; invalid foreign key rejected; correct amount saved exactly.",links:["sql-types","sql-normalize","jpa-entity","jpa-production"]},
 {name:"Create validated CRUD endpoints",task:"Use controller/service/repository and request/response DTOs; add consistent errors. Avoid exposing JPA entities directly.",test:"Invalid amount yields 400; absent ID 404; valid POST persists the returned row.",links:["spring-layers","api-dto","api-validation","jpa-repo"]},
 {name:"Implement summaries and pagination",task:"Write date range filters and grouped category sums. Enforce owner scope and stable ordering.",test:"December includes Dec 31 and excludes Jan 1; page boundaries consistent with identical dates; owners isolated.",links:["sql-aggregate","sql-select","jpa-production","api-reliable"]},
 {name:"Add identity and access checks",task:"Connect a local Spring Security identity; avoid storing plain-text passwords. Connect owner to the principal.",test:"Unauthenticated caller cannot read; one user cannot retrieve or modify another user's expense.",links:["security-basics","security-password","test-security"]},
 {name:"Test, containerize and document",task:"Build repository/service/API tests including error cases; Compose app and DB; document environment and sample curl/Postman requests.",test:"CI runs tests; data survives app restart; no secrets in Git; test totals match database results.",links:["test-integration","docker-compose","ci-pipeline"]}
 ],defense:["Why BigDecimal, and where should rounding be specified?","How do you prevent cross-user access?","What query/index design supports a monthly summary?"]},
 {id:"commerce",name:"E-commerce Backend",difficulty:"Intermediate",stack:"Spring Boot · Security · Transactions · PostgreSQL · Tests",goal:"Implement checkout correctness, inventory and order management without real payments or full storefront complexity.",
 useCase:"A customer creates an order for in-stock products using mock payment authorization. Two customers may attempt to purchase the last remaining item at the same time.",
 requirements:["Use product IDs, quantities and server-calculated prices. Never trust a price sent by a client.","Store order item price snapshots; existing orders must not change when catalogue prices change.","Maintain stock ≥ 0 under concurrency. Keep transaction boundaries explicit; use idempotency keys for retryable order requests.","Use test-only payment simulation. Protect administrative operations and enforce order ownership."],
 models:["products(id, name, price, stock, version)","orders(id, customer_id, status, idempotency_key, total)","order_items(order_id, product_id, quantity, unit_price)","payments(order_id, test_reference, status)"],
 architecture:["Customer API","Checkout service","Transaction + inventory guard","Order DB","Fake payment adapter"],
 starter:`POST /api/orders
Idempotency-Key: test-order-42
{ "items": [{ "productId": 10, "quantity": 1 }] }

GET /api/orders/{id}
PATCH /api/admin/products/{id}/stock
// Only simulation: no real card or payment information.`,
 hint:"A local database transaction can reserve stock with a conditional update (stock >= requested quantity) and persist the order. Treat an external payment outcome separately with an explicit state machine and idempotency; do not keep a database lock across network calls.",
 stages:[
 {name:"Model checkout invariants and states",task:"Write stock, ownership and order-state invariants. Design pending, confirmed, failed/cancelled transitions and rejection cases.",test:"Impossible transitions and quantity zero are rejected; price snapshot preserved.",links:["encapsulation","sql-types","sd-requirements"],linkPart:13},
 {name:"Build catalogue, roles and cart validation",task:"Implement product endpoints, admin-only mutations and customer request DTO.",test:"Non-admin stock change returns 403; client-supplied price ignored; invalid item rejected.",links:["api-validation","security-basics","security-chain"]},
 {name:"Persist orders and protect stock",task:"Use a transaction, check sufficient stock atomically and write order and items. Choose optimistic or conditional update and explain conflict behavior.",test:"Two simultaneous orders for final unit result in at most one success; even if transaction rolls back, stock stays correct.",links:["sql-isolation","sql-locks","jpa-tx","jpa-locks"]},
 {name:"Add simulated payment and idempotency",task:"Define mock payment interface and retry-safe state transitions. Persist request key with unique scope and compare repeated payload.",test:"Same key and payload returns same order; changed payload rejected; simulated timeout doesn't double charge or deduct.",links:["api-reliable","api-methods","sd-resilience"]},
 {name:"Thorough integration and negative tests",task:"Test database rollback, contention, ownership, failed authorization, idempotency and order totals.",test:"A forced failed insert leaves stock unchanged; invalid role can't see another order.",links:["test-security","test-integration","test-service"]},
 {name:"Ship a safe local release",task:"Automate tests in CI, document test data and endpoints, give demo with mock provider and explain rollback.",test:"A fresh test container runs checkout; failure logs do not expose secrets; README lists intentionally unsupported features.",links:["ci-pipeline","cloud-observe","ci-artifacts"]}
 ],defense:["Where is the stock invariant enforced under concurrent requests?","Why not hold a database transaction open during remote payment?","What happens when the same checkout request arrives twice?"]},
 {id:"snip",name:"Snip URL Shortener",difficulty:"Intermediate to advanced",stack:"Spring Boot · PostgreSQL · Redis · System design",goal:"Improve your existing URL shortener (or build a disposable practice version) to prove correctness during alias collision, expiry and cache failure.",
 useCase:"A user creates a short URL with optional custom alias and expiry. Redirects are fast while the stored destination remains authoritative.",
 requirements:["Unique alias enforced in PostgreSQL. A rejected duplicate must never alter an existing redirect.","Cache only committed valid mappings. Respect expiry in both cache and database reads.","Validate redirect scheme; rate-limit appropriately; no secrets or user data in logs.","Trace cached and uncached paths, and discuss acceptable stale behavior explicitly. Analytics may be asynchronous."],
 models:["links(code UNIQUE, destination, created_at, expires_at, owner_id)","Redis key link:{code} → destination + expiry metadata","analytics event with stable ID and code","Optional outbox for reliable event publication"],
 architecture:["Client","Redirect API","Redis fast lookup","PostgreSQL authority","Analytics worker"],
 starter:`POST /api/links
{ "destination": "https://example.com",
  "alias": "demo", "expiresAt": null }

GET /r/demo
// Expected HTTP redirect to committed destination only.
// Collision: reject without mutating existing alias.`,
 hint:"Use database uniqueness as the final authority. Generate or validate the final code before insert; on conflict reject or retry generation. Cache only after commit and include expiry; handle Redis unavailability by reading authoritative DB under a bounded timeout. Invalidation alone cannot guarantee global zero-staleness for concurrent changes.",
 stages:[
 {name:"Audit existing behavior and design contract",task:"Write clear collision, expiry, authorization, cache consistency and analytics requirements. Draw current data flow.",test:"Show expected results for missing, expired, duplicate and valid aliases; identify the source of truth.",links:["sd-requirements","sd-snip","api-reliable"]},
 {name:"Enforce link creation and collision safety",task:"Ensure final alias uniqueness using database constraints in a transaction. Avoid cache write before transaction success.",test:"Run concurrent same-alias creation; one succeeds and the other cannot alter redirect target.",links:["sql-types","sql-locks","jpa-tx","jpa-locks"]},
 {name:"Implement and test cache-aside",task:"On read check Redis, otherwise DB then populate cache after valid lookup. Apply TTL no later than link expiry; specify invalidation behavior.",test:"Cache hit and miss return same committed target; failed duplicate creates no bad cache; expired link not redirected.",links:["sd-cache","sd-snip"],linkPart:15},
 {name:"Make failures observable and bounded",task:"Measure redirect latency, errors and cache hit ratio. Simulate cache unavailable and DB timeout with disposable services.",test:"Redis failure doesn't hang request; DB failure does not redirect to an unverified destination; no sensitive URL query logged.",links:["net-debug","sd-resilience","cloud-observe"]},
 {name:"Decouple analytics safely",task:"Create stable click event IDs, publish asynchronous records using a chosen reliability contract; test duplicate handling.",test:"A duplicate event is deduplicated or documented as at-least-once approximate counting; redirect remains correct.",links:["sd-queue","sd-consistency"],linkPart:15},
 {name:"Benchmark and defend design",task:"Compare hit/miss latency locally with warm-up and repeatable test workload; measure distribution and failure cases; document limitations.",test:"Show p50/p95 under same workload and configuration; demonstrate two correctness regressions with tests.",links:["sd-estimation","test-integration","ci-pipeline"]}
 ],defense:["Why must Redis not override committed PostgreSQL truth?","What races remain around cache invalidation?","How would you scale redirect reads safely without inventing a benchmark?"]},
 {id:"queue",name:"Distributed Task Queue",difficulty:"Advanced",stack:"Spring Boot · Kafka · Workers · PostgreSQL · Resilience",goal:"Build or upgrade your task queue with explicit delivery and retry semantics, concurrency control and observable failures.",
 useCase:"A client submits a job, receives an ID and checks its status. One or more workers execute jobs; transient failures retry safely and permanent failures are isolated.",
 requirements:["Use stable job IDs and persist job status. Design pending/running/succeeded/failed states.","Define at-least-once delivery with idempotent processing. Do not assert end-to-end exactly-once external effects.","Use bounded attempts, backoff and a dead-letter strategy. Workers should shut down safely and not lose resumable tasks.","Observe queue age, attempts, failed jobs, duplicate handling and status transition rules; never store real secrets in job payloads."],
 models:["jobs(id, state, payload, attempts, next_attempt_at, updated_at)","outbox(id, job_id, event_type, payload, published_at)","processed_event(event_id UNIQUE)","Kafka topic jobs; dead-letter topic for exhausted retries"],
 architecture:["Job API","DB + outbox","Kafka topic","Worker group","Job state + retry / DLT"],
 starter:`POST /api/jobs
Idempotency-Key: demo-job-01
{ "kind": "GENERATE_REPORT", "payload": { "reportId": 12 } }

202 Accepted
{ "jobId": "generated-id", "status": "PENDING" }

GET /api/jobs/{id}`,
 hint:"An outbox makes job creation and event intent atomic in a database; relay publication may still be repeated. On worker completion use a deduplication record or stable idempotency key for the effect, then acknowledge only according to the processing contract. Retry only transient failure types with bounded exponential backoff and jitter.",
 stages:[
 {name:"Specify delivery semantics and job states",task:"Draw the state machine, list transient/permanent failures and define whether status is eventual. Give a unique stable idempotency key.",test:"Repeated submit cannot create unauthorized duplicate jobs; invalid transitions rejected.",links:["sd-queue","api-reliable","sd-consistency"]},
 {name:"Implement persistence and event publication",task:"Persist job and outbox together; relay independently, publish with job ID as key. Use actual local broker only after simple in-memory trace.",test:"Crash before commit produces no job or event; crash after commit can retry relay; duplicate publish safe for consumer.",links:["sql-acid","jpa-tx"],linkPart:15},
 {name:"Create workers and idempotent processing",task:"Build a worker consumer group; commit progress only at the intended point. Use a stable deduplication guard for processing and design a safe external-effect boundary.",test:"Deliver the same event twice; simulate a consumer restart; job effect remains consistent.",links:["concurrency","test-integration"],linkPart:15},
 {name:"Add bounded retry and dead-letter handling",task:"Classify retryable errors, implement bounded backoff using configured attempt policy, and preserve enough diagnostic context for replay.",test:"Transient failure then success; permanent failure reaches DLT; repeated failure cannot spin indefinitely.",links:["sd-resilience","sd-queue"],linkPart:15},
 {name:"Load and failure testing",task:"Run two local workers with controlled test jobs. Monitor queue age and rate; stop one worker, restart, simulate slow dependency and verify shutdown.",test:"No invalid state transitions; progress eventually resumes within documented bounds; no unchecked concurrency races.",links:["test-integration","cloud-observe","sd-estimation"],linkPart:14},
 {name:"Release and explain operational playbook",task:"Create Compose config, CI tests, metrics notes, dead-letter replay procedure and rollback/recovery checklist. Record failure scenarios in README.",test:"Fresh clone can run a small end-to-end demo; document what remains unsafe at scale and how to improve.",links:["docker-compose","ci-pipeline","cloud-observe"],linkPart:15}
 ],defense:["Where is the atomic boundary between accepting a job and publishing an event?","Why is broker exactly-once not automatically exactly-once external effects?","When should failed work be retried versus sent to a dead-letter topic?"]}
];
let selectedProject="library";
function projectStageKey(p,i){return p.id+":"+i;}
function projectCount(p){return p.stages.filter((_,i)=>state.projectDone?.[projectStageKey(p,i)]).length;}
function renderProjects(){
 const p=projectTracks.find(x=>x.id===selectedProject)||projectTracks[0],done=projectCount(p),total=projectTracks.reduce((n,x)=>n+x.stages.length,0),allDone=projectTracks.reduce((n,x)=>n+projectCount(x),0);
 const list=xs=>'<ul>'+xs.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>';
 $("#main").innerHTML='<section class="hero project-hero"><div><h1>Guided projects</h1><p>Build a backend project in your own repository. Each milestone includes an implementation task and an acceptance test.</p><div class="iq-hero-actions"><a class="outline-btn" href="#project-2029">Project 2029 ↗</a></div></div><div class="hero-number">'+allDone+' / '+total+'<small>MILESTONES MARKED COMPLETE</small></div></section>'+
 '<div class="project-picker" aria-label="Choose a project">'+projectTracks.map(x=>'<button data-project="'+x.id+'" aria-pressed="'+(x.id===p.id)+'" class="project-select '+(x.id===p.id?"selected":"")+'"><span class="micro">'+esc(x.difficulty)+'</span><strong>'+esc(x.name)+'</strong><span>'+projectCount(x)+'/'+x.stages.length+' marked complete</span><div class="track"><div style="width:'+100*projectCount(x)/x.stages.length+'%"></div></div></button>').join("")+'</div>'+
 '<section class="project-detail"><div class="section-header"><div><span class="micro">'+esc(p.stack)+'</span><h2>'+esc(p.name)+'</h2><p class="section-title-desc">'+esc(p.goal)+'</p></div><span class="pill">'+done+'/'+p.stages.length+' complete</span></div>'+
 '<article class="panel project-brief"><h3>Real-world scenario</h3><p>'+esc(p.useCase)+'</p><h3>Scope and acceptance criteria</h3>'+list(p.requirements)+(labsFeature()?.projectLink(p.id)||"")+'</article>'+
 '<div class="project-design-grid"><article class="panel"><h3>Proposed architecture</h3><div class="project-flow">'+p.architecture.map((x,i)=>'<div class="project-component"><span class="project-node">'+esc(x)+'</span></div>').join("")+'</div><p class="small">Illustrative dependency or request path; not a mandatory final design.</p></article>'+
 '<article class="panel"><h3>Starter domain / data model</h3>'+list(p.models)+'</article></div>'+
 '<article class="panel project-starter"><h3>Starter contract</h3><pre><code>'+esc(p.starter)+'</code></pre><details><summary>Reveal architecture hint (after planning your own solution)</summary><p>'+esc(p.hint)+'</p></details></article>'+
 '<section class="project-milestones"><div class="section-header"><div><h2>Build and verify</h2><p class="section-title-desc">Check a milestone only after its acceptance test passes independently.</p></div></div>'+p.stages.map((m,i)=>{
 const key=projectStageKey(p,i),finished=!!state.projectDone?.[key],evidence=state.projectEvidence?.[key];
 const links=(m.links||[]).filter(id=>byId[id]);
 return '<article class="panel project-stage '+(finished?'done':'')+'"><div class="project-stage-head"><span class="project-stage-number">'+(i+1)+'</span><div><h3>'+esc(m.name)+'</h3><span class="small">'+(evidence?'Test evidence recorded':finished?'Marked complete':'Open')+'</span></div><label class="stage-check"><input type="checkbox" data-project-check="'+i+'" '+(finished?'checked':'')+'> Mark complete</label></div><p>'+esc(m.task)+'</p><div class="project-acceptance"><strong>Acceptance test</strong><p>'+esc(m.test)+'</p></div><details class="project-stage-evidence"><summary>Record acceptance test evidence</summary><form class="atl-form" data-project-evidence="'+i+'"><label>What passed? Include the test command or repeatable steps and actual result.<textarea name="result" rows="3" maxlength="1600">'+esc(evidence?.text)+'</textarea></label><button class="outline-btn" type="submit">Save test result</button><span class="small" role="status"></span></form></details><div class="project-lesson-links">'+links.map(id=>'<button class="outline-btn" data-project-lesson="'+id+'">'+esc(byId[id].title)+'</button>').join("")+(m.linkPart?'<button class="outline-btn" data-project-part="'+m.linkPart+'">Study '+esc(partName(parts.find(a=>a.number===m.linkPart)))+'</button>':"")+'</div></article>';
 }).join("")+'</section>'+
 '<div class="project-design-grid"><article class="panel"><h3>Defend your design in an interview</h3>'+list(p.defense)+'<p class="small">Explain each answer aloud, justify alternatives and show actual test evidence.</p></article><article class="panel project-notes"><h3>Project log</h3><p class="small">Write your repo link, design decisions, test results and next task. Saved in this browser.</p><textarea id="projectLog" placeholder="Repo, decisions, evidence…">'+esc(state.projectNotes?.[p.id]||"")+'</textarea></article></div>'+
 '<div class="panel"><h3>Delivery checklist</h3>'+list(["A README with requirements, installation, local configuration and example usage.","Test evidence for normal and failure paths; clear instructions for running it from a fresh clone.","A diagram and a short design decisions log, including trade-offs and known limitations.","Small meaningful commits, no committed secrets, and a reproducible local demonstration."])+'<p class="small">The website guides your implementation; it does not create, execute or grade the repository.</p></div></section>';
 $("#main").querySelectorAll("[data-project]").forEach(b=>b.addEventListener("click",()=>{
  if(selectedProject!==b.dataset.project){
   selectedProject=b.dataset.project;
   history.pushState(null,"",viewHash("projects"));
   renderProjects();
   $(`[data-project="${selectedProject}"]`).focus({preventScroll:true});
  }
 }));
 $("#main").querySelectorAll("[data-project-check]").forEach(b=>b.addEventListener("change",()=>{const i=Number(b.dataset.projectCheck);state.projectDone[projectStageKey(p,i)]=b.checked;save();renderProjects();document.querySelectorAll("[data-project-check]")[i]?.focus({preventScroll:true});}));
 $("#main").querySelectorAll("[data-project-evidence]").forEach(form=>form.addEventListener("submit",event=>{
  event.preventDefault();
  const result=form.elements.result.value.trim(),status=form.querySelector('[role="status"]');
  if(result&&result.length<24){status.textContent="Include a repeatable test and its actual result.";form.elements.result.focus();return;}
  const key=projectStageKey(p,Number(form.dataset.projectEvidence));
  if(result)state.projectEvidence[key]={text:result,at:Date.now()};
  else delete state.projectEvidence[key];
  save();
  form.closest("article").querySelector(".project-stage-head .small").textContent=result?"Test evidence recorded":state.projectDone[key]?"Marked complete":"Open";
  status.textContent=result?"Acceptance evidence saved.":"Acceptance evidence cleared.";
 }));
 $("#main").querySelectorAll("[data-project-lesson]").forEach(b=>b.addEventListener("click",()=>openLesson(b.dataset.projectLesson)));
 $("#main").querySelectorAll("[data-project-part]").forEach(b=>b.addEventListener("click",()=>{const pt=parts.find(x=>x.number===Number(b.dataset.projectPart));if(pt)openLesson(firstUnmastered(pt));}));
 $("#projectLog").addEventListener("input",e=>{state.projectNotes[p.id]=e.target.value;save();});
}
