// Parts 8–12: precision notes, memory anchors, safe troubleshooting practice.
Object.assign(deepNotes,{
"jpa-jdbc":{
 memory:"JDBC = conversation kit: DataSource lends a phone, Connection holds the call, PreparedStatement asks, ResultSet listens.",
 important:"A ResultSet starts before its first row; next() both advances the cursor and reports whether a row exists. A pooled connection is returned on close, so closing it is still essential. getInt() returns 0 for SQL NULL; use wasNull() or getObject(column, Integer.class) when absence matters.",
 tip:"Use typed placeholders and try-with-resources. Log the query name, elapsed duration and row count rather than credentials, bound PII, or raw connection URLs.",
 debug:"A local books query returns one row, but title = rs.getString(\"title\") immediately throws a cursor-position exception. Diagnose and repair it, including what should happen if zero rows match.",
 fix:"Call rs.next() before accessing columns. If false, return Optional.empty() or the documented absence value; otherwise read the column, then close all resources. Test one matching id and one nonexistent id."
},
"jpa-orm":{
 memory:"JPA writes the rules, Hibernate plays by them, JDBC transports the SQL, PostgreSQL keeps the score.",
 important:"The specification, provider and repository abstraction are separate layers. JPQL uses Java entity names and persistent attribute names, whereas native SQL uses database schemas, tables and columns. Loading data through an ORM still executes real SQL and may create managed objects with deferred associations.",
 tip:"Start with one entity and SQL logging in a disposable dev environment. Learn how to predict and count emitted statements before introducing relationships or repository abstractions.",
 debug:"A Book entity maps to table library_books. A repository declares @Query(\"select b from library_books b where b.title = :title\") and startup fails. Restore the query without changing the entity mapping.",
 fix:"The query is JPQL by default, so use select b from Book b where b.title = :title (assuming the entity name Book). Alternatively mark a valid table-oriented SQL query native explicitly. Boot the dev app and verify an existing title is found."
},
"jpa-entity":{
 memory:"Identity is a library barcode; title is the label, validation is the librarian, a database constraint is the locked gate.",
 important:"A generated identifier may remain null before persist and assignment timing depends on the strategy. An assigned id is not proof of commit. A Java @Column annotation alone does not guarantee the real production schema was changed, and NULL in a UNIQUE column has database-dependent semantics.",
 tip:"Maintain Flyway or Liquibase migrations and validate mappings against them. Add an integration test for each critical key or constraint instead of assuming ORM metadata enforced it.",
 debug:"Two newly constructed Book instances compare equal because equals compares only their null generated id. Adding both to a HashSet leaves one object. Repair the equality strategy without breaking collection membership after persistence.",
 fix:"Do not equate two distinct instances merely because both ids are null. If there is a stable immutable domain key, use it consistently for equality and hashCode; otherwise design entity equality with generated-id lifecycle and stable hash behavior, or do not put transient entities in hash-based collections. Test two transients and persistence transitions."
},
"jpa-repo":{
 memory:"Repository = a librarian's request form, not the whole library's business policy.",
 important:"Spring Data parses derived names against entity properties at startup; a typo may fail application initialization. save may persist a new object or merge an existing one, returning the managed instance. Merge does not necessarily make the passed detached instance managed. A repository method with a single Optional return still expects at most one result.",
 tip:"Use a service transaction for work spanning multiple repository operations. Keep database unique constraints aligned with single-result lookup assumptions.",
 debug:"findByIsbn returns Optional<Book>, but two rows in a disposable DB share the same ISBN and the call fails. Make the method match the real domain contract.",
 fix:"If ISBN identifies one edition, identify and resolve duplicates and enforce a database UNIQUE constraint via migration, then retain Optional. If duplicates are valid, return a collection and adapt caller handling. Verify zero, one and multiple matches according to the contract."
},
"jpa-context":{
 memory:"Managed entities are items on a checkout desk; detached entities have left the desk; the clerk only sees changes to items still on the desk.",
 important:"A persistence context tracks identity and snapshots, so managed changes can be detected and flushed without another save. Flush synchronizes SQL but doesn't commit; rollback may undo flushed modifications. A bulk JPQL update changes the database directly and can leave previously managed objects stale.",
 tip:"When testing a write, flush then clear the EntityManager and read again to avoid proving only the first-level cache. Keep transaction lifetimes short and intentional.",
 debug:"A test loads a Book, runs a bulk UPDATE to change its title, then calls findById again in the same context; the old title is returned. Explain and fix the stale read.",
 fix:"The persistence context can hold the previously loaded object. Flush prior pending edits appropriately, execute the bulk change, then clear or refresh the affected entity before reading. Verify the title after a new database read; don't clear blindly if there are unsaved changes."
},
"jpa-relations":{
 memory:"The foreign key is the actual address label; the inverse collection is the address book.",
 important:"The owning side controls the stored FK or join table. In a bidirectional one-to-many association, the many-to-one side commonly owns the foreign key while mappedBy makes the collection inverse. Cascade propagates entity operations, not database ownership; orphanRemoval and foreign-key ON DELETE actions are distinct mechanisms.",
 tip:"Use addChild/removeChild domain methods that update both Java references; choose cascade only for true lifecycle ownership. Test the database foreign key after clearing the context.",
 debug:"Author.books.add(book) runs, but Book.author stays null and persisting violates a non-null author_id. Restore both sides without adding an unrelated cascade rule.",
 fix:"Set book.author = author on the owning side and add it to author.books, ideally through one helper method. Persist the related entities according to their lifecycle, flush, clear and check the FK value."
},
"jpa-fetch":{
 memory:"N+1 is fetching one class register, then calling roll number by roll number.",
 important:"EAGER is a request for data availability, not a promise to use one SQL join. LAZY defers a load; reading a detached lazy collection may fail. Fetch-joining multiple to-many collections can multiply rows, and applying offset pagination over such joins may not provide efficient page semantics.",
 tip:"Measure SQL count for a realistic number of rows, not one-row dev fixtures. Use projections, entity graphs, fetch joins, or batch fetching based on the result and page shape.",
 debug:"GET /books runs one book query and 20 author queries. Changing an association to EAGER does not reduce measured SQL count. Find a query-specific fix and demonstrate the new count.",
 fix:"Load only the data required for the API in a targeted JPQL DTO projection or use a fetch join for the to-one author relationship. Verify output equality and SQL statement count for 1 and 20 entries; paginate appropriately for collections."
},
"jpa-tx":{
 memory:"Flush sends a shopping cart to the cashier; commit pays; rollback cancels the purchase.",
 important:"Spring's usual proxy-based @Transactional interception applies when a call passes through the proxy; invoking a transactional method from another method on the same instance can bypass that boundary. By default unchecked exceptions and Error trigger rollback; checked exceptions do not unless configured. Catching a failure and continuing can also undermine intended rollback.",
 tip:"Place the full business use case in a properly invoked service transaction. Assert final durable database state after success and after injected failures, not only controller responses.",
 debug:"A transfer method debits account A, then catches a RuntimeException from crediting B and returns success. In a local DB, A is reduced and B unchanged. Repair the service's success/rollback contract.",
 fix:"If the credit fails, propagate a suitable exception out through the transaction boundary (or intentionally mark rollback-only and signal failure). Do not report success. Test a forced second-step exception and verify both balances remain unchanged after rollback."
},
"jpa-locks":{
 memory:"An optimistic version is a receipt number: only the writer holding the latest receipt can replace that row.",
 important:"Optimistic locking generally detects a stale update at flush or commit rather than on every setter. Locks deal with races, while constraints protect invariants even when another writer bypasses normal service code. A retry after a stale write must begin a fresh transaction, reload and re-check the business rule.",
 tip:"Use two independent database connections or test transactions to reproduce a race. Log conflict counts and keep retries bounded; translate an exhausted conflict to an appropriate API response.",
 debug:"Two requests read available=1 from the same edition and both decrement to 0. Both report a loan. Design a repair that guarantees exactly one successful borrow.",
 fix:"Use an atomic conditional UPDATE with WHERE available > 0, check affected-row count, and insert the loan in the same transaction; or use version checking with correct conflict handling and re-read. Run synchronized concurrent requests and assert one loan and available=0."
},
"jpa-production":{
 memory:"A page must have an address, an index is a sorted catalog, a pool is a limited checkout desk.",
 important:"Offset pagination requires deterministic ORDER BY; ties need a unique tiebreaker such as id. Large offsets may scan/discard many rows and inserts can shift boundaries. Keyset pagination resumes after the last ordered key, but not every random page is directly addressable. Indexes speed selected access patterns at write/storage cost, and increasing pool size can overload the DB.",
 tip:"Measure the actual SQL plan with EXPLAIN; use ANALYZE cautiously on disposable data for execution measurements. Track pool wait and connection usage; evolve schema through versioned migrations.",
 debug:"Page 1 and page 2 are queried using ORDER BY created_at DESC; several records have identical timestamps and appear on both pages. Correct the ordering, then explain whether it solves shifts caused by new inserts.",
 fix:"Order by created_at DESC, id DESC for a deterministic total order. For sequential traversal under concurrent inserts, consider a matching composite cursor predicate based on both last values. Test tied timestamps and insertions between page requests."
},
"test-purpose":{
 memory:"A test is a prediction with a measuring device, not a demonstration that code ran.",
 important:"A useful test specifies behavior independent of implementation details. If the assertion is vacuous or absent, even a broken method can pass. Confidence comes from choosing meaningful positive, negative and integration scenarios; it is not a mathematical proof of correctness.",
 tip:"For each bug, first reproduce it with a failing test, then fix the bug and watch that test turn green. Preserve it as regression protection.",
 debug:"A withdraw test calls wallet.withdraw(100) but has no assertion. A defective method that always returns true also passes. Define and implement behavior assertions for a starting balance of 50.",
 fix:"Assert the documented rejection result or exception, and assert that the balance remains 50. Add a successful withdrawal with balance 150 to verify the balance becomes 50. Mutate the implementation temporarily to confirm the tests fail."
},
"test-junit":{
 memory:"Arrange the puzzle, Act once, Assert the answer. Reset the table before the next puzzle.",
 important:"Default JUnit Jupiter creates a fresh test instance per method, but static fields and databases remain shared. assertSame checks object identity, assertEquals checks equality; expected and actual order helps diagnostics. assertThrows returns the thrown exception, enabling message or code checks where the contract requires them.",
 tip:"Use descriptive names, independent fixtures and deterministic assertions. Inject a fixed Clock for time tests instead of sleeping or depending on wall time.",
 debug:"A test increments static int count in addsOne; startsFresh expects count=0. It passes alone yet fails if addsOne executes first. Restore isolation without imposing method ordering.",
 fix:"Remove unnecessary static state and initialize a new fixture per test, or reset intentional shared state in setup/cleanup. Run each test alone and the full suite in different execution orders."
},
"test-cases":{
 memory:"Test one example from each island, then stand exactly on the bridges between islands.",
 important:"Partition inputs by distinct behavior, then target transitions: just below, equal to and just above a boundary. Also test combinations of conditions, null/missing values, invalid representations and critical state sequences. A suite with one test per condition can still miss a bad interaction between conditions.",
 tip:"Make a decision table before writing parameterized tests. For a three-book limit, include counts 2, 3 and invalid inputs; for permissions, cover valid membership and stock availability together.",
 debug:"Borrowing is allowed only if active && count < 3. Existing tests cover active/1 and inactive/1, but active/3 is accepted due to count <= 3. Add the missing parameterized rows and predict all expected results.",
 fix:"Add active/2→true, active/3→false, active/4→false and inactive/2→false alongside the existing tests, with invalid counts handled as specified. Correct <= to <; run all cases from a clean fixture."
},
"test-mockito":{
 memory:"A mock is a recording actor; a stub reads a scripted answer; a fake acts as a simplified real system.",
 important:"Mockito verify establishes interactions, while assertions test returned values or state. An unstubbed method may return a default value, so a test might pass via an unintended path. Excessively specifying internal call order makes harmless implementation changes break tests.",
 tip:"Stub the minimum dependency behavior needed, assert observable outputs and verify only interactions that are part of a real constraint, such as no save for invalid input.",
 debug:"A mock of BookRepository is used in a lookup test, but findById is never stubbed; the service takes the empty-Optional branch. The test claims to cover a successful lookup. Repair the setup and prove the right branch executes.",
 fix:"Stub when(repo.findById(7L)).thenReturn(Optional.of(book)); assert the actual mapped result and verify the specific lookup if relevant. Add a separate absence case with Optional.empty() and check its distinct contract."
},
"test-service":{
 memory:"A service is a gatekeeper: reject bad requests before touching the vault.",
 important:"Tests of service behavior need both results and side-effect boundaries. A failed request should not persist partial changes or publish events. An isolated mock cannot prove a real SQL transaction rolls back; use an integration test for atomicity or lock behavior.",
 tip:"Test invalid inputs, missing entities, duplicate business keys and collaborator failures. Verify no mutation only when non-mutation is a contract, not for every incidental method call.",
 debug:"An invalid-title create request correctly throws, but repo.save(book) ran before validation. A mock test checks only assertThrows and passes. Strengthen it and fix the ordering.",
 fix:"Verify repo.save was never called for invalid input, then validate before performing any persistent side effect. Add a passing success test and an integration failure test when durable atomicity is required."
},
"test-mvc":{
 memory:"MockMvc checks the front door sign, not whether the warehouse behind it is built correctly.",
 important:"@WebMvcTest focuses on the web slice and may need mocked controller collaborators and appropriate security configuration. A successful direct Java controller call does not prove request binding, validation, JSON serialization or HTTP exception mapping. Test status, content type and essential body fields.",
 tip:"Keep endpoint contract tests separate from domain logic tests. Send real JSON with a matching Content-Type, and include malformed JSON and missing mandatory fields where meaningful.",
 debug:"POST /books with JSON missing its required title returns 201. The controller method accepts @RequestBody BookRequest but does not trigger bean validation. Add a contract test and repair it.",
 fix:"Use validation constraints on the request DTO, ensure the validation dependency exists, and add @Valid or appropriate validation at the MVC boundary. Assert invalid title returns 400 and that the service is not called; retain a valid 201 test."
},
"test-jpa":{
 memory:"Flush puts SQL on the conveyor belt; clear removes your clipboard so you must read the warehouse again.",
 important:"Data JPA slice tests commonly roll back their transaction. They can test constraints and mapping, but a managed entity can mask missing SQL or incorrect mapping unless you force synchronization and reload. An embedded DB can behave differently from PostgreSQL for dialect, constraints, JSON data or locking.",
 tip:"Use the production database engine in a disposable local Testcontainers environment for dialect-specific checks. Flush and clear before assertions that must verify database persistence.",
 debug:"A mapping test sets book.title and immediately finds the same object from the repository; it passes even though a column mapping is wrong and persistence never flushed. Strengthen the test.",
 fix:"Persist the entity, call EntityManager.flush() to run SQL, clear the context, reload and assert values. Run against the intended database dialect; an invalid column should now produce a real integration failure."
},
"test-integration":{
 memory:"A full rehearsal uses the actual stage doors, cables and lighting, not just cardboard props.",
 important:"A real database container should be reused according to the test lifecycle rather than rely on arbitrary delays. Container running does not imply the database is ready. Full integration tests need controlled fixture setup and cleanup; HTTP requests may execute in different transactions from the test harness.",
 tip:"Use container readiness and dynamic connection information, run migrations, and reset fixtures per test. Never aim tests at a production datasource or disable safeguards just to make CI green.",
 debug:"An HTTP integration test inserts a row then relies on @Transactional on the test method for cleanup, but the next test sees that row after sending a real HTTP request to a random-port server. Explain and fix cleanup.",
 fix:"Server request handling runs in a separate transaction, so rollback of the test method does not undo that committed row. Use explicit cleanup, per-test schemas/fixtures or isolated DB lifecycle; verify tests pass independently and as a suite."
},
"test-security":{
 memory:"A ticket proves identity; the seat number proves permission. Both checks must happen.",
 important:"Authentication and authorization are different. Test unauthenticated, authenticated with insufficient role or ownership, and allowed access. A status-only test may miss a leaked body or unintended mutation. Browser CSRF behavior differs from stateless bearer-token flows; preserve the application's actual security model in tests.",
 tip:"Test ownership with two distinct local users and separate records. Include denied read and write checks, and never disable security filters solely to get 200 in a security regression test.",
 debug:"A logged-in reader can GET /loans/{id} for another reader by changing the id. A test with only their own id passes. Write a negative-path assertion that demonstrates the missing ownership rule.",
 fix:"Apply resource-level authorization using authenticated principal and ownership (or explicit authorized role), not only authentication. Test owned id, other user's id, nonexistent id and no principal; verify denied responses reveal no confidential record data."
},
"test-quality":{
 memory:"Coverage counts streets visited; it doesn't prove you checked every house.",
 important:"Line coverage reports execution, not correct assertions. Branch coverage reveals some missed decisions but not all state combinations. Flaky tests often involve uncontrolled timing, concurrency, external dependencies or shared data; blind retries may hide defects.",
 tip:"Investigate a failing CI test by collecting the failure, seed, clocks and environment difference. Reproduce locally using the same JDK and database test setup; use a fixed Clock or controlled synchronization where appropriate.",
 debug:"A test creates a token with an expiry 50 ms later, sleeps 60 ms then expects expiration. It sporadically fails under CI scheduling. Replace timing assumptions without weakening expiration coverage.",
 fix:"Inject a Clock into the expiry logic and advance a controlled fake/fixed time between creation and validation. Test immediately before, at and after the documented expiry boundary without Thread.sleep or arbitrary retry loops."
},
"docker-basics":{
 memory:"Image = packaged recipe and ingredients; container = a meal being prepared from one copy; VM = a whole separate kitchen.",
 important:"Containers isolate processes, filesystem views and resources but generally share a kernel with their compatible host environment. External state, host architecture and runtime configuration can still differ. A process exiting normally can stop the entire container; containers aren't guaranteed always-running miniature machines.",
 tip:"Inspect image OS and architecture, container exit status and application logs before assuming Docker is broken. Prefer small trusted base images and least privilege.",
 debug:"docker run --rm hello-world prints a message, then docker ps shows nothing. A student concludes Docker failed. Identify evidence proving success and explain where the image went.",
 fix:"The single process completed and --rm removed its stopped container. Check successful output/exit status and docker image ls to see the cached image if it was retained. Use a dedicated long-running service to rehearse docker ps."
},
"docker-image":{
 memory:"Layers are recipe stages; tags are sticky labels; digests are fingerprints.",
 important:"Docker build context is the set of files the builder may use, not the entire computer. Secrets copied during an intermediate layer can remain recoverable even if deleted in a later instruction. Multi-stage builds reduce runtime artifacts but do not automatically make an image secure or reproducible.",
 tip:"Use .dockerignore for local files and secrets, pin required dependencies, scan images, and use appropriate build secret mounts rather than copying credential files.",
 debug:"A Dockerfile runs COPY target/app.jar /app/app.jar, but the build fails after .dockerignore excludes target. The goal is a build from source that doesn't depend on a laptop's previous Maven output.",
 fix:"Compile inside a build stage using a compatible Maven/JDK image and copy only the resulting executable artifact into the runtime stage with COPY --from=build. Test a clean checkout with no target directory."
},
"docker-container":{
 memory:"The host port is your street address; the container port is the apartment door.",
 important:"A published port maps host network access to the container port, which must correspond to an app listening on a suitable interface. EXPOSE merely documents intended ports. A running container can still have an unhealthy application or a blocked dependency. Stop signals the main process and may force termination after a grace period.",
 tip:"Bind disposable dev service ports to 127.0.0.1 when not needed externally, inspect mappings, and verify actual health with a request that exercises readiness.",
 debug:"A container runs the app on port 8080, but docker run -p 8081:8081 ... returns connection refused at localhost:8081. Repair the mapping and verify health without opening the dev service to the network.",
 fix:"Publish 127.0.0.1:8081:8080, ensure the app listens at 8080 inside the container and its bind address permits container network requests. Check docker port, logs and curl localhost:8081/actuator/health if configured."
},
"docker-storage":{
 memory:"Container writable files are a vacation notebook; a volume is the durable home shelf.",
 important:"Mounted paths hide the image's existing content at that location. A named volume can survive container recreation but is not by itself a backup or cross-host replication solution. Bind mounts depend on host paths and permissions. Never treat a secret embedded in an image or committed configuration as private.",
 tip:"Use a named volume for a disposable DB, verify backup/restore separately, and document cleanup commands before running them. Avoid deleting volumes as a default troubleshooting action.",
 debug:"A local PostgreSQL container stores data in its writable layer only. After recreation, the example books are gone. Design persistence, then simulate replacement safely using new disposable containers.",
 fix:"Mount a named volume at the correct database data path for the chosen image/version. Recreate only the container with the same volume, retaining data. Insert and verify a test row before and after replacement; practice deletion only on a clearly disposable test volume."
},
"docker-network":{
 memory:"Inside Compose, the service name is the contact name; localhost always points back to yourself.",
 important:"Containers attached to the same user-defined network can typically resolve each other by service name. The host published port is for clients outside that network; peers generally contact the service's internal listener port. A container's IP can change after recreation, so hardcoded addresses are brittle.",
 tip:"Use service names in app datasource configuration, keep database ports unexposed when unnecessary, inspect network membership and compare DNS versus TCP connection failures.",
 debug:"Spring Boot in container app connects to jdbc:postgresql://localhost:5432/books, while PostgreSQL runs as db on the same Compose network. The app's connection fails. Fix the address without publishing PostgreSQL.",
 fix:"Set jdbc:postgresql://db:5432/books, using the DB service name and internal listener port. Verify service resolution/network and the matching credentials; distinguish DNS failure, connection refusal, and authentication failures."
},
"docker-compose":{
 memory:"Compose is the orchestra schedule: startup tells players to enter, readiness tells them when they can play.",
 important:"Container startup ordering alone does not prove a service is usable; a database may still be initializing. Health checks and appropriate dependency conditions can gate startup, yet the app still needs runtime handling of connection loss. Compose project names affect namespacing of resources and local bind mounts can conflict.",
 tip:"Use a database-specific health check, bounded retry/backoff where appropriate, and local-only config. Inspect the resolved Compose configuration and service logs.",
 debug:"docker compose up starts db before app, but app exits because db rejects connections during initialization. A depends_on list is already present. Improve initialization without a fixed sleep.",
 fix:"Define a suitable PostgreSQL readiness healthcheck and configure app's dependency to wait for the db's healthy condition when supported by Compose. Make app reconnect or fail/restart predictably on later outage. Test on fresh disposable volumes."
},
"ci-pipeline":{
 memory:"CI is a checkpoint every commit passes through, not a robot that promises correctness.",
 important:"A CI job runs in its own runner environment. The checkout and build tools must be configured, and working directories/caches must match actual project layout. A green job doesn't mean deploy succeeded; code may not have been tested if a step was skipped or a failure was tolerated.",
 tip:"Run the same Maven wrapper commands locally and in CI. Protect required status checks and examine job logs rather than trusting the badge. Avoid leaking secrets to untrusted workflow code.",
 debug:"A build workflow executes Maven tests from repo root, but the Spring project lives in backend/ with its own pom.xml and wrapper. The job reports a missing POM. Fix the job's directory and verify actual tests run.",
 fix:"Set working-directory: backend for the appropriate run step/defaults and invoke the wrapper there (using its platform-appropriate command). Ensure required test steps fail on failure. Push a disposable branch with one deliberate failing test and verify CI fails."
},
"ci-artifacts":{
 memory:"Build once, stamp the parcel with its fingerprint, send the exact same parcel to each destination.",
 important:"An image tag can be reassigned, whereas a digest identifies immutable content. Rebuilding from the same Git commit at release time can introduce different dependency/base-image inputs. Promoting the tested artifact minimizes that divergence; release configuration and schema changes still require compatibility planning.",
 tip:"Record commit SHA and artifact digest, verify the tested release was promoted, and rehearse rollback on disposable data. Keep migrations backwards-compatible when rolling deployments overlap.",
 debug:"Staging passes a build tagged latest. Another push overwrites latest before production deploy, causing prod to run untested code. Establish auditable promotion.",
 fix:"Capture the digest or unique immutable release identifier produced by the tested build; deploy that reference in both environments. Verify the running digest and release metadata, then deploy a later version separately. Never rely on mutable latest alone."
},
"cloud-deploy":{
 memory:"A URL tells users where the front door is; the reverse proxy opens it; the process does the work; the DB stores records.",
 important:"Deployment includes compute, networking, process lifecycle, secrets, storage, domain/TLS and logs; a public endpoint is not a database backup. Application binding, reverse proxy routing and firewall policy are different reasons for unreachable services. Readiness and liveness answer different questions.",
 tip:"Run smoke checks from inside the service environment and from an intended client boundary. Store credentials in appropriate environment/secret management and check cost limits before trying cloud resources.",
 debug:"An app works at curl http://localhost:8080 on a disposable server, but the intended public route gives 502. Identify which layer to inspect rather than changing DB credentials blindly.",
 fix:"Check reverse proxy target/port/protocol, process readiness, bind address and allowed internal connectivity. Verify proxy logs and local upstream curl from the proxy environment; repair the mismatched route and repeat an external smoke check without broadening unrelated access."
},
"cloud-observe":{
 memory:"Logs tell what; metrics tell how much; traces tell where a request went.",
 important:"An aggregate error rate can hide one failed route; isolate status, method and route using bounded-cardinality dimensions. Request IDs help correlate logs but are not secrets or user identifiers. A single trace illustrates one path, not overall reliability. Redact sensitive data and keep telemetry proportional.",
 tip:"Record request duration, outcomes and correlation IDs with structured logs. Compare traffic, errors, saturation and latency before/after releases; use sample traces for slow requests.",
 debug:"API p95 latency rises, and average CPU is low. Logs simply say 'request failed'. Propose telemetry that distinguishes slow database calls, cache misses and external calls without logging passwords or tokens.",
 fix:"Add timing and outcome metrics for each dependency, bounded route-level metrics, structured redacted logs and linked traces with spans. Compare p95 and saturation by dependency, reproduce a slow mock/database call locally, and verify the trace identifies it."
},
"sd-requirements":{
 memory:"Requirements are the destination before the road map: clarify where, when and what success looks like.",
 important:"Functional requirements specify observable capabilities; quality requirements specify measured properties or bounds. An architecture without scope and assumptions cannot be judged good or bad. Availability, durability and consistency have different failure models; make business invariants explicit.",
 tip:"Start a design interview with core use cases, omitted scope, read/write traffic, consistency needs and measurable latency or availability targets. Identify authoritative data.",
 debug:"A proposed design for a URL shortener includes five microservices but no requirement on link uniqueness or expiration. Two users receive the same link. Rewrite requirements with measurable or verifiable invariants before changing architecture.",
 fix:"Define unique active identifiers (with collision handling), redirect semantics, expiry behavior, traffic assumptions and durability needs. Specify tests for duplicate keys, valid and expired redirects. Choose components only after these constraints are stated."
},
"sd-estimation":{
 memory:"Rate × duration = count; count × bytes = storage. Always write the units beside the number.",
 important:"Daily averages obscure burstiness; peak QPS and concurrency matter separately. Estimate storage including replication, indexes and overhead rather than payload alone. Latency is not throughput, and tail percentiles cannot generally be averaged to obtain an overall percentile.",
 tip:"Calculate rough orders of magnitude first, state assumptions and vary them. Use decimal GB versus binary GiB consistently and note retention horizons.",
 debug:"A service receives 864,000 requests/day. Someone says average traffic is 864,000 QPS and allocates resources accordingly. Correct the estimate, then estimate average simultaneous in-flight requests at 200 ms latency under stable load.",
 fix:"Divide by 86,400 s/day: average 10 requests/s. At mean 0.2 s over a stable observation interval, Little's law gives about two average in-flight requests. Separately estimate peak factor and tail latency instead of provisioning solely for average."
},
"sd-scaling":{
 memory:"Vertical = larger checkout desk; horizontal = more desks; load balancer = queue director.",
 important:"Horizontal scaling of a stateful app requires deliberate state placement; adding processes won't share local sessions or memory. A database or downstream dependency can remain the bottleneck, and connection pools multiplied across replicas may overwhelm it. Health checks influence routing but do not guarantee a request succeeds.",
 tip:"Measure the bottleneck, use stateless replicas where possible, configure readiness, and verify session behavior and database concurrency during rolling changes.",
 debug:"Two replicas store login sessions in process memory. The next request sometimes returns 401 depending on which replica receives it. Restore consistent session behavior without simply doubling memory.",
 fix:"Move shared session state to an appropriate shared session store or use validated stateless authentication designed for the app. Sticky routing can mitigate in some cases but doesn't preserve state during failover. Test alternating replica requests and a replica restart."
},
"sd-cache":{
 memory:"Cache = convenient copy; database = source of truth; expiry only limits how long the copy may live.",
 important:"Cache-aside reads cache, then data store on miss and fills cache. A write to a cache before authoritative DB commit can expose data that never committed. TTL bounds some stale-cache cases but does not establish strict consistency, especially with concurrent fills or races. Cache stampedes can overwhelm the source store.",
 tip:"Design invalidation and stale-data tolerance explicitly. Populate only after a valid read or commit, test concurrent misses, and consider request coalescing plus jittered TTL where appropriate.",
 debug:"An update tries to overwrite a short link: it writes Redis first, then DB insertion fails on a UNIQUE constraint. The old link now redirects to the rejected target. Repair ordering and test the collision.",
 fix:"Make authoritative SQL validation and commit succeed before cache mutation/invalidation, addressing concurrent stale-fill races according to the consistency requirement. On DB failure do not publish rejected mapping. Simulate an existing code collision and verify the original destination remains unchanged across cache hits and misses."
},
"sd-data":{
 memory:"Replicas copy the same library; shards split its shelves among buildings; partitions divide a data set logically.",
 important:"Replication may improve read scaling or availability but is not the same as independent backup. Asynchronous replicas can lag; read-your-writes may require a primary or session-aware policy. Sharding introduces routing, hot-key distribution and cross-shard query/transaction complexity; not every partition is distributed.",
 tip:"Choose a shard key based on query patterns and load distribution; monitor skew and lag. Test failure recovery rather than assuming replicated copies are current.",
 debug:"After creating a link on the primary DB, an immediate read routed to a replica returns 404; a later read succeeds. Explain the missing guarantee and propose a targeted read policy.",
 fix:"The asynchronous replica may be behind. Route reads requiring read-your-writes to the primary or use a verified consistency mechanism for the session. Test immediate reads and artificial replica lag while preserving less-critical replica reads."
},
"sd-queue":{
 memory:"A queue is an order ticket; a worker does the job; acknowledgment tells the dispatcher it can move on.",
 important:"At-least-once delivery means duplicates are possible when processing succeeds but acknowledgment does not. A retry policy must classify persistent and transient failures, bound retries and avoid overwhelming a downstream dependency. Queue depth and message age together can reveal backpressure.",
 tip:"Store an idempotency/event key or otherwise make side effects safe to repeat; acknowledge after the durable business effect. Add controlled dead-letter handling and track lag/age.",
 debug:"A message worker creates an invoice, crashes before acknowledging, then creates a second invoice after redelivery. Keep durable creation and at-least-once handling without duplicate invoices.",
 fix:"Use a unique event/invoice idempotency key in the authoritative database, enforce it atomically with invoice creation, and acknowledge after commit. Redeliver the same key before/after a forced crash and verify one invoice."
},
"sd-consistency":{
 memory:"When two branches cannot call each other, one can say 'wait' or both can risk giving conflicting answers.",
 important:"CAP concerns behavior during network partitions: a partition-tolerant distributed system cannot guarantee both the specified consistency and availability under the partition for every operation. Eventual consistency means replicas converge under assumptions; it does not define a fixed delay. CAP consistency is not the same as the C in ACID.",
 tip:"State the operation's correctness requirement and user-visible behavior during communication failure. Simulate unavailable replicas locally and observe whether reads fail, wait or serve stale data.",
 debug:"An inventory system accepts a purchase independently on both network-partitioned replicas, each seeing stock=1. The strict business requirement is at most one successful sale. Explain the trade-off and redesign the affected write path.",
 fix:"Enforce a single authoritative or consensus-coordinated write for strict stock decrement, rejecting or delaying writes when coordination cannot complete. This sacrifices availability of some writes during partitions. Test isolated replicas and confirm no oversell."
},
"sd-resilience":{
 memory:"Timeout = stop waiting; retry = try again carefully; circuit breaker = stop calling a failing dependency temporarily.",
 important:"Retrying an unknown outcome can duplicate a side effect; a timeout doesn't prove a server failed to complete. Exponential backoff and jitter reduce synchronized retry storms but require a finite budget. Circuit breakers limit calls based on observed failures; fallback behavior must not silently corrupt state.",
 tip:"Set deadlines, classify transient versus permanent errors, and use idempotency keys for safe retries of mutations. Monitor timeout and retry rates separately.",
 debug:"A payment-like demo endpoint commits an order but returns too late. The client automatically retries POST with a new identifier and creates two orders. Fix retry behavior and test a response-loss scenario.",
 fix:"Reuse a stable idempotency key for the same logical operation, persist it atomically with the result and return the existing result on retry. Apply bounded, selective retries with deadlines; simulate a successful commit whose response is lost."
},
"sd-services":{
 memory:"A module is a room in one house; a microservice is a separate house with its own doors and bills.",
 important:"A modular monolith can enforce clear domain and ownership boundaries without remote-call overhead. Microservices add deployment/networking, idempotency, monitoring and cross-service consistency complexity. Shared database tables can tightly couple independently deployed services; splitting code is not sufficient to split ownership.",
 tip:"Start by identifying bounded capabilities and their data ownership. Extract a service only if independent deployment, scaling or team boundaries justify the operational cost.",
 debug:"A team splits one app into three services, all updating the same order status table and calling each other synchronously on every request. Changes still require coordinated deploys. Identify the boundary problem and repair direction.",
 fix:"Clarify which component owns order state and exposes explicit contracts. Consider a modular monolith first if deployment isolation doesn't help. If extracting, migrate ownership deliberately, use compatible interfaces/events and test retries, partial failure and independent rollout."
},
"sd-snip":{
 memory:"Snip's redirect is a fast read of a truth-preserving key-to-destination mapping.",
 important:"Short identifiers require uniqueness, not merely low probability of collision. Custom aliases and generated codes should share deliberate namespace and collision rules. A cache hit must honor the link's expiry semantics, and click analytics should not change whether a valid redirect succeeds unless explicitly required.",
 tip:"Enforce an actual DB unique constraint, test concurrent creates and expiry boundaries, and keep analytics work outside the critical redirect path or use a durable handoff where needed.",
 debug:"Two local create calls allocate the same code; one transaction rolls back, but Redis contains the failed destination. Additionally, click logging downtime returns 500 for valid links. Design two failure-path tests before changing the code.",
 fix:"Reserve/insert the code in the authoritative DB with collision handling before publishing cache state; cache only confirmed mappings and define invalidation behavior. Decouple analytics from redirect success where allowed. Verify concurrent collisions preserve the winner and analytics failure doesn't stop valid redirects."
},
"dsa-complexity":{
 memory:"Big O describes how work grows as input grows, not how loud the CPU fan gets today.",
 important:"A loop nested inside another may still be linear if the inner index only advances globally. Multiplying loops is valid when each outer step independently repeats the inner work. Time and auxiliary space are separate; returned output size may impose unavoidable additional space. State assumptions about average and worst-case hash lookup.",
 tip:"Count the dominant operations using small n values, then derive an upper bound; do not infer complexity solely from stopwatch timings.",
 debug:"int i=0,j=0; while(i<n){while(j<n && a[j]<=b[i]) j++; i++;} Someone labels this O(n²) due to nested while loops. Given two length-n sorted arrays, count total increments.",
 fix:"i increases n times and j increases at most n times globally. Each condition has constant cost, so total time is O(n) under valid array indexing. Contrast with resetting j=0 each outer iteration, which may take O(n²)."
},
"dsa-arrays-hash":{
 memory:"Prefix sums are running receipts; a hash map remembers what came before instead of re-reading the notebook.",
 important:"For subarray sum k, previous prefix differences find contiguous ranges: count prior prefix sum current-k before recording current. Initialize frequency of prefix zero to one for ranges starting at index zero. Hash-map average performance depends on implementation and keys; accumulating large sums or counts may require long.",
 tip:"Write the invariant for your map (what keys represent, whether they include current index). For string problems decide if Java UTF-16 char units or Unicode code points match the contract.",
 debug:"A subarray-sum algorithm starts its prefix frequency map empty. Input [3], k=3 incorrectly returns 0. Fix it and test [0,0], k=0 as well.",
 fix:"Seed frequency 0→1 for the empty prefix. For each value update the running sum, add existing count of sum-k, then increment current frequency. Expected results: [3] gives 1; [0,0] gives 3 nonempty subarrays."
},
"dsa-pointers-window":{
 memory:"Two pointers move borders; a sliding window moves a frame while maintaining what is inside.",
 important:"Variable-size window decisions rely on a monotonic property. For shortest subarray with sum at least a positive target, nonnegative values allow shrinking/growing based on sum. Negative values break that inference. Window length with inclusive endpoints is right-left+1; maintain counts on both entry and exit.",
 tip:"State precisely which indexes are inside the current window and whether the maintained frequency/sum matches it. Test an empty input, a single item and duplicate boundary items.",
 debug:"A positive-sum sliding-window algorithm is used on [1,-1,5], target 5, and returns length 3. The true answer is 1. Explain why this implementation misses the valid window and choose a correct general technique.",
 fix:"Negative numbers violate the monotonic shrink condition: dropping 1 produces sum 4 so the loop stops before dropping -1. For arbitrary integer shortest subarray sum at least k use prefix sums and a monotonic deque (or brute force for learning). Test negative, positive and no-solution cases."
},
"dsa-search-sort":{
 memory:"Binary search is not guessing a midpoint; it is throwing away a half you proved impossible.",
 important:"Choose and document either closed [lo,hi] or half-open [lo,hi) intervals. Each iteration must strictly shrink the range. Sorting first changes the cost of a single lookup and can lose original index information. Binary search on answer requires a monotonic feasibility predicate.",
 tip:"Use midpoint lo+(hi-lo)/2 for nonnegative bounded array indices, verify boundary invariants, and use lower-bound style to handle duplicates predictably.",
 debug:"A search uses lo=0, hi=n-1, while(lo<=hi), then sets lo=mid whenever a[mid]<target. For [1,3] and target=3 it never finishes. Identify the progress bug.",
 fix:"For the closed interval, remove the already tested midpoint: lo=mid+1 if the target can only be right, hi=mid-1 if only left. Check n=0, n=1, absent targets at both extremes and duplicates if first occurrence is required."
},
"dsa-linear":{
 memory:"Stack = last plate first; queue = first customer first; linked nodes = address cards, not contiguous boxes.",
 important:"Removing or adding at the ends of a typical deque is efficient, but indexed access behaves differently from ArrayList. Java ArrayDeque does not permit null; its poll/peek family returns null for absence while remove/pop/get methods may throw. Linked-list operations need traversal when only an index is known.",
 tip:"Choose Deque for normal stack and queue behavior; use an explicit dummy/sentinel node where it simplifies linked-list boundary cases. Save next before reassigning links.",
 debug:"A linked-list reverse loop sets curr.next=prev, then curr=curr.next. Given 1→2→3, it loses the remaining nodes. Repair pointer update order without allocating new nodes.",
 fix:"Before changing curr.next save Node next=curr.next; rewire curr.next=prev; advance prev=curr and curr=next. Return prev. Test null, a one-node list and 1→2→3 becoming 3→2→1."
},
"dsa-recursion":{
 memory:"A recursive call leaves a bookmark on its page; a base case closes the last book; backtracking erases choices before trying the next.",
 important:"A valid recursion needs a reachable base condition and a decreasing/progressing state. Call stack space follows maximum depth, not total calls. Mutable path state can be corrupted by missing undo steps or by storing the same list reference in every result.",
 tip:"Trace a tiny call tree with inputs, choice, recursive call and undo. Copy a completed mutable path when saving it, and prefer an explicit stack if depth may be very large in Java.",
 debug:"Generating subsets stores ans.add(path) at a leaf, then removes choices while backtracking. At the end many results are empty or identical. Restore correct independent results for [1,2].",
 fix:"Save new ArrayList<>(path) at each leaf so the result captures current contents rather than the mutable shared list. Make add/remove symmetrical. Check that exactly [],[1],[2],[1,2] appear for distinct input."
},
"dsa-trees-heaps":{
 memory:"A BST orders descendants by ranges; a heap promises only who is at the top.",
 important:"A valid BST must obey ancestor bounds, not just compare each node to its immediate children. In Java PriorityQueue, iteration is not sorted; peek/poll access the extremum according to comparator. Recursive traversal stack can grow to O(n) in a skewed tree.",
 tip:"Use explicit lower/upper bounds in validation, state the duplicate-key rule, and use Integer.compare instead of value subtraction in comparators to avoid overflow.",
 debug:"A BST validator checks each parent against its direct left/right child. It accepts root 10 with left child 5 and 5's right child 12. Explain why and repair.",
 fix:"12 lies in the entire left subtree of 10 so violates the ancestor upper bound. Pass open lower/upper bounds recursively (or validate strict inorder order with defined duplicate policy); use wide bounds or nullable limits for extreme int values."
},
"dsa-graphs":{
 memory:"BFS spreads like ripples; DFS explores a corridor; Dijkstra chooses the cheapest known next landing.",
 important:"BFS gives shortest path lengths for unweighted/equal-weight edges, while Dijkstra assumes nonnegative edge weights. In BFS, marking visited when enqueueing avoids repeated frontier entries. Directed edges, disconnected components and cycles change which traversal initialization and invariants are valid.",
 tip:"Model vertices and edges explicitly; state whether edges are directed/weighted. For shortest paths track predecessor nodes if an actual path is required, and define unreachable output.",
 debug:"Graph edges A→B cost 20, A→C cost 1, C→B cost 1. A BFS implementation picks the one-edge route A→B as cheapest. Choose an algorithm and show its expected result.",
 fix:"Because costs differ, fewest edges need not mean minimum total cost. Use Dijkstra with nonnegative weights, relax C then B; output distance 2 and path A→C→B. Test unreachable nodes and reject/handle negative weights via a suitable alternative."
},
"dsa-greedy":{
 memory:"A greedy choice is a promise that one safe local decision cannot make the best future impossible.",
 important:"A greedy solution needs a proof (often exchange argument or invariant), not merely a sorted loop. Interval scheduling by earliest finish maximizes count of non-overlapping intervals under its assumptions. Changing the objective, such as giving jobs different profits, can invalidate that greedy choice.",
 tip:"Search for a small counterexample to each candidate rule before coding. Define whether end==start counts as non-overlap and use a consistent comparator.",
 debug:"For intervals [0,100], [1,2], [2,3], selecting earliest start first picks only [0,100]. Maximize the number of non-overlapping intervals, allowing touching endpoints.",
 fix:"Choose earliest finish first, then take each interval whose start >= previous finish. This picks [1,2] and [2,3] (2 intervals). Explain replacing the first compatible interval by an earlier-finishing one cannot reduce remaining choices."
},
"dsa-dp":{
 memory:"DP is a notebook of solved smaller questions; the recurrence tells which older pages can answer the next one.",
 important:"A DP state must capture all information needed for future decisions without unnecessary history. Specify base cases, transition, dependency order and final answer separately. In 0/1 subset sum, forward one-dimensional updates can reuse the current item repeatedly; descending sums preserve the previous-item states.",
 tip:"Start by writing the slow recursion, name the state, identify repeated subproblems, then memoize or tabulate. Trace a tiny table and distinguish unreachable states from value zero.",
 debug:"0/1 subset sum fills dp[0]=true and for item 2 loops s from 2 to 4 with dp[s] |= dp[s-2]. Given only [2], target 4, it returns true. Repair update order and explain why.",
 fix:"Iterate s from target down to item value so dp[s-item] still represents previous items; dp[4] cannot use the current 2 twice. Test [2],4→false; [2,2],4→true; and target 0→true."
}
});

// Explicit limits of applicability, matched to the same lesson IDs.
for(const [id,avoid] of Object.entries({
"jpa-jdbc":"Do not expose raw connections throughout the web layer or construct SQL identifiers from arbitrary input. For routine entity CRUD, use a higher-level repository if it preserves the needed control; for dynamic sorting, allowlist identifiers separately because placeholders bind values only.",
"jpa-orm":"Do not assume an entity graph is the right shape for every read. Reporting, bulk changes and engine-specific functions may be clearer with vetted SQL or projections, especially when loading entire graphs causes excessive queries.",
"jpa-entity":"Do not model every incoming JSON message or response as a persistent entity. Use DTOs to separate external contracts from database lifecycle and avoid accidentally exposing internal columns.",
"jpa-repo":"Do not bury a multi-step business rule or workflow in a derived query name. Move orchestration to a transactional service; use a projection or explicit query if a large multi-join read is clearer that way.",
"jpa-context":"Do not rely on dirty checking after the context is closed or an entity has been detached, and do not keep a transaction open while a user decides what to do. Reload current state in a fresh short transaction.",
"jpa-relations":"Do not use CascadeType.ALL or orphanRemoval on shared entities just to fix persistence exceptions. Removing one borrow record must not delete a shared reader or edition used elsewhere.",
"jpa-fetch":"Do not make all associations EAGER to eliminate LazyInitializationException. Tailor the query and transaction to the requested result; avoid fetch-joining a large to-many collection for a paginated list without understanding paging correctness.",
"jpa-tx":"Do not use one long database transaction to cover unbounded network calls or human interaction, and do not expect a database rollback to undo an already sent email. Use separate durable coordination or an outbox when appropriate.",
"jpa-locks":"Do not use optimistic retries indefinitely on a heavily contested row; conflict rates may make a single atomic conditional update or a different coordination design better. Never retry without rechecking the business condition.",
"jpa-production":"Do not index every column or enlarge the connection pool simply to chase latency. Indexes add write/storage cost, and excess active queries may saturate the database. Profile the workload and test changes.",
"test-purpose":"Do not make an entire system integration test for every pure helper function; fast isolated tests are cheaper there. Conversely, mocks alone cannot establish real database, network or authorization behavior.",
"test-junit":"Do not call tests manually from one another or enforce order to hide shared-state coupling. Use setup/fixture helpers; reserve intentional ordered or shared lifecycle tests for clearly justified scenarios.",
"test-cases":"Do not treat thousands of arbitrary samples as a substitute for boundary and state-transition reasoning. Exhaustive combinations may be prohibitively expensive; prioritize risk and representative partitions.",
"test-mockito":"Do not mock a value object or every internal method solely to produce a passing verification. Prefer real simple data objects and isolate external/expensive boundaries only when testing their integration is not the goal.",
"test-service":"Do not conclude real transaction rollback, lock handling or SQL constraints are correct from a repository mock. Use targeted integration coverage to test durable side effects.",
"test-mvc":"Do not infer business correctness or repository mappings from @WebMvcTest alone. Use focused service and data tests as well, and a small end-to-end smoke path for wiring.",
"test-jpa":"Do not trust an embedded database to prove database-specific locking, migrations or syntax for PostgreSQL. Use the actual engine locally when these details constitute the contract.",
"test-integration":"Do not start a whole database container and HTTP server for every arithmetic or pure-domain assertion; favor targeted tests to keep feedback fast. Use full application tests for important wiring and real boundaries.",
"test-security":"Do not remove the security filter chain or substitute an always-authorized fake when verifying access enforcement; that bypasses precisely the behavior the test needs to examine.",
"test-quality":"Do not pursue coverage percentage by asserting trivial getters or retrying nondeterministic failures indefinitely. Improve confidence in risky behavior, then fix the source of flakiness.",
"docker-basics":"Do not treat containers as complete VM replacements when workloads require a different kernel, specialized host facilities or stronger isolation guarantees. Sharing a kernel is part of their model.",
"docker-image":"Do not rebuild images merely to vary secrets or environment-specific runtime values. Supply appropriate configuration at runtime, and avoid embedding credentials into image layers.",
"docker-container":"Do not use docker commit of a manually modified development container as your usual reproducible release process. Keep the source Dockerfile, dependency inputs and versioned image in the normal build workflow.",
"docker-storage":"Do not put the only copy of important data in a container writable layer or treat a local named volume as a complete disaster-recovery plan. Arrange verified backups and restoration before destructive cleanup.",
"docker-network":"Do not publish every container port or hardcode changing container IPs merely to connect peer services. Internal networking and name-based discovery normally suffice.",
"docker-compose":"Do not assume a one-host Compose file provides automatic multi-host high availability, safe rolling deployment or off-host data replication by itself. Choose production orchestration based on requirements.",
"ci-pipeline":"Do not make CI replace local testing; short feedback loops matter. Do not run unreviewed workflows with privileged secrets solely because they make builds easier.",
"ci-artifacts":"Do not promote a mutable latest tag as evidence the exact tested artifact was deployed. Also do not assume app rollback is safe if the current database schema is incompatible with the old app.",
"cloud-deploy":"Do not run a publicly exposed production app using a developer workstation's process, local disk or committed secret configuration. Start with privacy-preserving local deployment unless real exposure is required.",
"cloud-observe":"Do not indiscriminately log bodies, tokens or personal data to diagnose issues, and don't tag every request id into metrics. Redacted logs and bounded metric dimensions are safer and more useful.",
"sd-requirements":"Do not optimize for presumed scale before confirming actual use cases and correctness requirements. A feature nobody needs should not determine architecture complexity.",
"sd-estimation":"Do not provision solely from average QPS or claim a latency percentile from daily request count. Account for burstiness, measured latency and resource-specific limits.",
"sd-scaling":"Do not add more application servers when the measured constraint is a database lock or one saturated dependency. More replicas may exacerbate that bottleneck.",
"sd-cache":"Do not use cached data as authoritative for decisions that require immediate correctness, such as decrementing inventory or irreversible authorization changes, unless your protocol provides the needed consistency.",
"sd-data":"Do not introduce sharding for a small dataset with healthy single-database performance; routing, operations and cross-shard consistency have significant complexity. Replicas do not fix all write bottlenecks.",
"sd-queue":"Do not queue tasks whose result is required immediately to complete the user operation unless the product explicitly supports asynchronous status or a safe handoff. Do not use unbounded retries.",
"sd-consistency":"Do not generalize CAP into a slogan for every datastore request. The formal tradeoff arises under partitions; consistency choices need the specific correctness and availability requirements.",
"sd-resilience":"Do not automatically retry all status errors or non-idempotent mutations. Retrying validation failures wastes capacity and an ambiguous successful write may be duplicated.",
"sd-services":"Do not introduce microservices merely to look advanced. A single team with a tightly coupled domain may gain more from a modular monolith and clear internal boundaries.",
"sd-snip":"Do not generate a short code and treat probability as a uniqueness guarantee. Do not make optional analytics or slow processing part of redirect success unless required.",
"dsa-complexity":"Do not prefer an asymptotically faster algorithm solely because of its Big O for tiny fixed inputs; setup, memory and constant factors matter. State which variable and workload assumptions your bound uses.",
"dsa-arrays-hash":"Do not use a full hash map automatically if key order is important or data is already sorted and a two-pointer method needs less auxiliary space. Handle valid negative values and overflow in sum problems.",
"dsa-pointers-window":"Do not use the standard shrinking positive-sum sliding window with unrestricted negative numbers. Prove the monotone condition or choose a different approach.",
"dsa-search-sort":"Do not apply binary search to arbitrary unsorted or non-monotone predicates. Do not sort solely for one lookup if a scan is sufficient; preserve original positions when the output needs them.",
"dsa-linear":"Do not use a singly linked list for frequent arbitrary indexed lookups or expect ArrayDeque to provide random access. Choose the structure for the required operations.",
"dsa-recursion":"Do not use unrestricted call depth for enormous skewed inputs when Java can overflow its stack; use an explicit work stack or iteration. Avoid repeated exponential recursion when memoization is possible.",
"dsa-trees-heaps":"Do not treat a heap as a fully sorted ordered set; use it when extremum selection is required, not arbitrary ordered iteration/search. A plain unbalanced BST may degenerate.",
"dsa-graphs":"Do not use BFS for minimum weighted cost unless weights make it valid, or Dijkstra with negative edges. Check graph properties and constraints before choosing an algorithm.",
"dsa-greedy":"Do not select jobs by earliest finish when the objective is weighted profit; that exchange argument applies to maximizing unweighted count. Consider weighted interval DP instead.",
"dsa-dp":"Do not reach for DP when subproblems do not overlap or a proven greedy solution is simpler. Check state count and constraints: a pseudo-polynomial table may be impractical for huge targets."
})) deepNotes[id].avoid=avoid;
