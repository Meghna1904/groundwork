iqLessonBank(15,`
@prod-redis-keys
What does Redis store in its keyspace?¦Keys address values with specific data types such as strings, hashes, sets, lists or sorted sets; key names are independent of the value's structure.
What does a Redis key expiration mean?¦The key becomes unavailable after its timeout; expiry is distinct from eviction under memory pressure.
What makes Redis useful for frequently read temporary state?¦Memory-oriented data structures and efficient server-side operations can reduce expensive trips to another storage system, subject to network and workload.
How do Redis hashes differ from string keys?¦A hash offers named fields within one key, whereas a string is one value; hashes allow field-specific operations.
Which Redis command increments a numeric string atomically?¦INCR; it returns the new integer value and creates an absent key starting from zero before incrementing.
What does TTL -2 versus -1 communicate?¦-2 indicates no such key; -1 indicates a key without a timeout.
What happens to an expiry when a Redis string is incremented?¦INCR mutates the existing value and preserves a prior expiry, if present.
How can SET accidentally make a temporary key permanent?¦Overwriting a key with plain SET clears its old TTL; use an intended expiration or KEEPTTL if necessary.
How would you distinguish an unordered set and sorted set for rankings?¦A set manages unique members; a sorted set associates members with scores so rank and range-by-score queries are supported.
Why use a prefix such as snip:link: for keys?¦Namespacing minimizes collisions, improves operational identification and makes scoped cleanup/diagnostics easier.
A request for a link key gets nil from Redis. Does that prove the link never existed?¦No. It may expire, be evicted or not have been cached; consult authoritative storage.
You call GET against a hash key and receive WRONGTYPE. What do you do?¦Check the key's intended type and use HGET/HGETALL as appropriate; verify namespacing and writers rather than blindly deleting data.
What is the difference between Redis persistence and TTL?¦Persistence concerns recovering stored state across restart; TTL controls the lifetime of a particular key.
When would an RDB snapshot versus AOF log be considered?¦Choose considering recovery point, write and storage costs; snapshots capture periodic state while AOF logs writes with configured durability behavior.
Why should local Redis examples bind to 127.0.0.1?¦It limits the exposed network surface of an unprotected learning server; production also needs ACL/TLS/network policy.
@prod-cache-aside
Describe a cache-aside lookup for a short URL.¦Read Redis, then on miss query authoritative DB, verify eligibility and optionally cache committed data with bounded TTL.
Why should a Redis cache not own unique short-code correctness?¦Concurrent creates need an authoritative unique DB constraint and transactions; a cache may be stale, evicted or miss entries.
How do you avoid caching a rejected database update?¦Mutate the cache after successful DB commit, not during a transaction that might roll back; an after-commit event is one approach.
Why invalidate rather than update a cache entry directly on commit?¦Deletion lets next read reload authoritative state and simplifies representation, though races and invalidation failure are still possible.
How does a Redis hot-key expiry produce a cache stampede, and which mitigation is appropriate?¦Many requests miss the same hot entry and simultaneously load the underlying DB; coalescing, TTL variation and capacity limits help.
Why should a cache TTL be capped by link expiry?¦A cached redirect must not remain eligible beyond the business validity window; a TTL alone may not be enough for strict semantics.
How do Redis timeout and cache miss differ in app behavior?¦Miss is a normal absence; timeout indicates infrastructure trouble and needs separate metrics, bounded retries or controlled fallback.
What is a write-through cache and how does it differ from cache-aside?¦A write-through layer updates data on writes through that layer. Cache-aside lets application code explicitly load/populate on reads and manage write invalidation.
Can an after-commit cache deletion fail?¦Yes, network failure or process crash can leave a stale entry. TTL, durable invalidation via outbox/CDC and consistency policy reduce risk.
Why can a reader repopulate stale data after post-commit invalidation?¦It may read the old DB version before the commit, then SET that old value after the invalidator deletes the key.
Cache is down and the database is approaching saturation. Will unlimited fallback help?¦No; fallback may overload the DB. Use deadlines, load bounds, circuit breaking or graceful degradation appropriate to the operation.
A cache entry contains a destination but its link has been revoked. Which system decides eligibility?¦Authoritative business policy must win; use freshness/version validation or bypass caching where revocation needs immediate enforcement.
How can negative caching be useful and risky?¦A short-lived explicit absence marker reduces repeated misses but can hide a newly created entity until invalidated or expired.
How do you distinguish cached absence from Redis key absence?¦Use an explicit sentinel or typed result for known absence with bounded TTL; ordinary nil denotes no cached value.
What is TTL jitter intended to prevent?¦Adding bounded variation spreads expirations over time and reduces synchronized load spikes.
@prod-redis-atomic
What is Redis atomicity for a single command?¦Other commands do not interleave inside an individual server-side execution; this does not make independent client requests atomic together.
Why is writing INCR then EXPIRE in two client statements risky?¦The process may crash after increment and before first expiry, leaving a counter indefinitely.
How can Lua combine a counter and its initial expiration?¦Execute INCR and conditional EXPIRE in one short server-side script, then enforce the returned count threshold in the application.
What is a fixed-window request limiter?¦Count requests per identity and time bucket, accept within a fixed threshold and reject beyond it.
Why can a fixed window let a burst through near a boundary?¦An identity may use nearly a whole quota at the end of one window and another at the beginning of the next.
How does SET NX PX establish a short lease?¦NX writes only if no key exists, PX sets an expiry in milliseconds; store a unique token to identify that acquisition.
Why compare an ownership token before releasing a Redis lease?¦The old lease may have expired and a new worker may own the key; ordinary DEL could remove the new owner's lease.
What does noeviction mean when Redis reaches maxmemory?¦Redis does not evict keys for that policy; commands requiring allocation can fail rather than reclaiming key memory.
Why is an allkeys LRU-style policy risky for lease or deduplication keys?¦It may remove correctness-related keys under pressure. Expendable cache and coordination state have different availability/correctness requirements.
Are Redis scripts equivalent to full database transactions with rollback?¦No. They avoid command interleaving while running, but prior writes in a script can remain after a later runtime error.
A lease holder pauses for 10 seconds but its TTL is five seconds. What can occur?¦Another holder can acquire independently; the old worker can resume, so the actual protected resource must reject stale operations.
A limiter's Redis instance fails. Should every request be allowed?¦Depends on the security and business requirements: design an explicit fail-open, fail-closed or bounded local fallback policy and monitor it.
What is a fencing token in lease-based coordination?¦A monotonically ordered token checked by the resource to reject older holders, so expiring a lease alone doesn't imply safe external writes.
What is the difference between expiration and LRU eviction?¦Expiration removes a key by its TTL; LRU-style eviction selects eligible keys by recency approximation under memory pressure.
Why should a production rate limiter avoid unbounded identity-key cardinality?¦Attacker-controlled or numerous identities can create large memory usage; enforce trusted identities, TTLs, budgets and monitoring.
@prod-kafka-log
What is a Kafka broker?¦A running server that hosts topic partition replicas and serves produce/fetch requests as part of a cluster.
How is a Kafka topic organized?¦It is a named stream split into ordered partitions, each holding its own append-only log with offsets.
What is a record key used for in Kafka?¦It can guide partition routing, help maintain per-entity ordering under stable routing and serve semantic identity for compaction where configured.
What is an offset within a Kafka partition?¦A log position scoped to that topic-partition, not a global ID or a guarantee of contiguous business event sequence.
How does Kafka differ from a destructive-read queue?¦Consumers can read retained records independently and track progress; deletion is controlled by retention/compaction rather than each read.
Why are multiple partitions used?¦They distribute logs and allow concurrent work across brokers and consumers, trading off global ordering guarantees.
Why does Kafka not promise total ordering across topic partitions?¦Each partition append log is ordered independently; simultaneous events across distinct partitions have no shared sequence.
What does replication factor one mean for the local Kafka lab?¦Each partition has one replica, so broker loss has no redundant replica in the lab.
What is a topic retention policy?¦A configured time/size or compaction policy governing when stored records can be removed.
How does log compaction differ from regular time-based deletion?¦Compaction is intended to retain latest keyed values for eligible records rather than deleting solely by age, with practical cleanup timing and tombstone rules.
Two clicks with the same key suddenly arrive in different partitions after repartitioning. Why?¦The key-to-partition mapping can change when partition count or partitioning logic changes; design explicit migration/order handling.
Would you use Kafka to store a frequently mutated bank account row?¦Kafka is an event log, not a direct generic row database; a materialized state/query store and appropriate transaction correctness are still required.
What is a hot partition?¦A single partition handling disproportionate key traffic, limiting throughput despite other partitions being underutilized.
Why does a producer acknowledgement setting matter?¦It determines what responses the producer waits for and affects acknowledged durability/availability tradeoffs with replication configuration.
When is Kafka likely more complexity than benefit?¦A small synchronous operation with no replay, high-throughput or independent consumer need may be simpler with ordinary transactions or a modest task queue.
@prod-kafka-groups
How does a consumer group distribute topic work?¦Members normally receive disjoint active assignments of partitions; each consumer may handle multiple partitions.
What happens when a second group subscribes to a topic already consumed by another?¦It consumes with its own position and assignment, independently of the first group's reads.
What does a committed consumer offset represent?¦Progress for a group/topic/partition indicating the next intended read position after acknowledged processing.
What is a Kafka consumer rebalance?¦A group membership/subscription change results in partition assignment changes according to the coordinator and assignment protocol.
What limits active consumer parallelism in a one-topic group?¦Partition count; extra healthy consumers may be idle when there are more members than partitions.
Define consumer lag and what it does not measure.¦It estimates log-end offset minus committed offset; it is not an exact measurement of event age or end-to-end latency.
Why can increased partition counts affect application logic?¦It changes assignment/parallelism and ordinary key hashing may route future events differently, potentially disrupting entity order assumptions.
What is max.poll.interval.ms relevant to?¦It bounds allowed delay between poll calls under normal group membership rules, so long processing can lead to reassignment.
Why should a consumer avoid acknowledging later offsets while earlier effects remain unfinished?¦The saved progress can skip incomplete previous records after restart, resulting in loss of unprocessed effects.
What causes lag if incoming traffic rises while processing throughput stays fixed?¦Publish rate exceeds completed processing; pending records and usually lag grow even without an error.
You see idle group members after scaling to ten with only four partitions. Is the broker necessarily broken?¦No. At most four members can hold nonempty assignments in a stable group on that topic.
After a rebalance a consumer reads a record already applied in DB. Why?¦The previous consumer applied the effect without successfully committing next progress; design idempotent effects.
When does from-beginning affect consumption?¦It selects earliest available offset when the relevant initial committed offset is absent/reset; it is not an unconditional rewind of an existing consumer group.
Why should a team monitor rebalance frequency along with lag?¦Frequent assignment changes can interrupt processing and reduce effective throughput; repeated failures or poll delays may contribute.
How could increasing max.poll.records create a new reliability problem?¦Larger batches can take longer than poll interval and increase work at risk of redelivery, excessive memory or latency.
@prod-spring-kafka
What does KafkaTemplate abstract in Spring Kafka?¦Producer access and useful send APIs that publish records and expose asynchronous send results.
What does @KafkaListener declare?¦A Spring-managed consumer listener method invoked by configured listener containers for records from topics or partitions.
Why configure StringSerializer/StringDeserializer in a string-event lab?¦Both endpoints need an agreed wire conversion between Java strings and record bytes.
What does Kafka bootstrap.servers specify?¦Initial broker endpoint(s) clients contact to discover cluster metadata; it is not a list of all topics.
What does completing a KafkaTemplate.send future mean?¦The producer observed completion under configured acknowledgement semantics, not that all downstream effects finished.
What should happen when a send fails asynchronously?¦Handle exception using the application's retry/error policy, preserving stable event identity and avoiding unsupported success claims.
Why avoid blocking redirect HTTP on Kafka send in a latency-sensitive production flow?¦It couples redirect latency/availability to Kafka. Choose event durability policy, async/outbox or bounded failure path based on requirements.
How do Boot dependency management and Spring Kafka help version selection?¦The chosen Boot baseline provides a compatible dependency version set so the project avoids arbitrary mismatched client/framework releases.
Why assign a fresh stable event ID at creation rather than in every retry?¦Consumers require a consistent identity to detect redelivery or multiple publishes representing the same logical event.
What could make a listener throw a deserialization error before business logic?¦ producer format and consumer deserializer/schema disagree, or payload malformed; handle with compatible configuration and recovery.
The POST request times out but analytics later logs the record. Is this possible?¦Yes; the broker might accept the send even if the publisher didn't observe success or response timing lapsed.
A listener receives old CLI test payloads in the new analytics group. Why?¦The group's initial offset may be earliest and old records remain retained, so use isolated topics or compatible validation.
How can trace IDs differ from event IDs?¦Trace IDs correlate request execution, while event IDs identify logical events for dedup/replay; preserve appropriate metadata without leaking sensitive values.
Why not log every event payload verbatim?¦It can contain personal data/secrets, amplify costs and expose users; use minimal structured metadata and redaction.
Why is the controller taking Exception as a demonstration but not ideal API design?¦A production service should distinguish timeouts, interruption, ambiguous outcomes and failures, respond with mapped statuses, log safely and follow retry policy.
@prod-event-reliability
What is at-least-once event handling?¦Processing can be retried so duplicates are possible; effect design must tolerate redelivery while avoiding premature acknowledgement.
How is at-most-once behavior different?¦Work is accepted without guaranteed retry of every effect; a crash after progress advancement can lose effects.
What does idempotent business handling mean?¦Repeating the same logical operation has no additional unintended business effect under defined identity and state.
What is the transactional outbox pattern for Kafka publication?¦Write the business state change and an event row atomically in one database transaction; a relay publishes committed rows later.
Why does an outbox relay not eliminate duplicate records?¦It can publish successfully and crash before marking delivery; a retry can send the same event again, requiring consumer idempotency.
How does a primary key on processed_events help?¦An INSERT conflict provides a race-safe first-seen gate when registration and side effect commit together.
Why should offset acknowledgement follow durable DB business commit?¦Acknowledging before DB work is committed can prevent replay after failure, causing lost downstream effects.
What is a poison record?¦A record that consistently cannot be processed under current logic/schema; bounded retries and quarantine/recovery isolate repeated failure.
What is a dead-letter topic used for?¦It retains problematic records and metadata for authorized diagnosis and controlled redrive after a retry policy is exhausted.
Why is Kafka exactly-once processing not universal exactly-once external effects?¦Kafka can coordinate its own records/offsets transactions, but arbitrary external DB/email/HTTP actions are not automatically in that transaction.
A processed-events insert commits but counter update runs in a later transaction and fails. What risk arises?¦Duplicate retry sees the marker and skips a missing effect; registration and effect require one atomic transaction or an equivalent state protocol.
You replay a year of events but dedup markers expired after a week. What could happen?¦Old duplicates can be treated as new and mutate aggregates; marker lifetime and replay policy must be aligned.
How should an event contract change across application versions?¦Use versioned schema and compatible evolution, support transition windows and validate old consumers before publishing incompatible fields.
What must happen if dead-letter publication fails?¦Do not silently mark the original successful; alert and preserve recovery according to explicit failure/offset policy.
Why is producer idempotence insufficient for a repeated email side effect?¦It controls certain producer retry duplicates within Kafka, not repeated business actions by consumer or external providers.
@prod-observe
How can cache hit rate be measured in a backend?¦Count successful cache hits and total defined cache lookup attempts over a window; track miss and error separately, clarify the denominator.
Which evidence helps identify a hot or unhealthy Redis cache?¦Memory utilization, eviction/expiry trends, hit/miss/error counters, server-side latency and app-level timing together.
What is the first step diagnosing slow production redirects?¦Determine time window, user-visible impact, status and latency distributions; compare baseline before changing infrastructure.
How is p95 latency different from average latency?¦p95 measures a percentile boundary; 95% of samples are at or below it, revealing slow tails hidden by averages.
What are Redis SLOWLOG entries useful for?¦They identify slow server-side command execution above configured thresholds; correlate with request timing, not as complete latency measurement.
What should a consumer lag dashboard include besides offset distance?¦Incoming/completed rates, record-age/processing duration, errors, retries, rebalances and group health.
What is the benefit of a request or correlation ID?¦It links related logs and spans across the request path without requiring logging full sensitive data.
Why should business impact be separated between redirects and analytics?¦Analytics can be eventually consistent while redirect availability is core; degradation and alerts should reflect distinct user promises.
How could a high cache hit rate mask latency problems?¦A small number of very slow misses or network errors can worsen tail latency despite favorable aggregate hit proportion.
Why is an app's cache timeout distinct from server-side SLOWLOG execution?¦Client timing includes network, queueing and waiting; the slow log measures selected server execution only.
Kafka lag grows during a marketing traffic burst but consumers report no errors. What's the next hypothesis?¦Check if publishing rate outstrips consumer processing capacity and examine partition skew before diagnosing an outage.
Redis eviction counters rise after a change in workload. How would you investigate?¦Inspect memory limit/policy, key cardinality/size and cache miss/database load in the same time range; test changes safely.
Why not use KEYS * casually on a shared production Redis instance?¦Large key scans can cause expensive server work; use bounded diagnostic methods such as SCAN appropriately and obtain permission.
What should an incident hypothesis include?¦A specific cause tied to observed evidence, predicted changes from a reversible test, and how to measure its effect.
Why is deleting consumer group offsets a poor first troubleshooting step?¦It can cause replay or lost progress depending on reset behavior; inspect existing state and plan authorized recovery first.
@prod-sdlc
What is the SDLC and why is coding only one phase?¦It encompasses understanding needs, design, implementation, verification, release, support and improvement; coding addresses only part of delivering value.
What makes a requirement testable?¦Specific observable behavior, inputs, boundaries and expected outputs define whether the outcome succeeds.
What is an acceptance criterion?¦A feature-specific observable condition agreed as necessary for acceptance, distinct from broad shared engineering quality expectations.
What does an architecture decision record capture?¦A decision, context, alternatives, consequences and relevant assumptions so later engineers understand the reasoning.
Why perform a code review before merging?¦Peers inspect correctness, maintainability, risks and compatibility, propose changes and share knowledge; tests complement review.
What is a reproducible release artifact?¦A versioned build whose source and build inputs are traceable, allowing the team to deploy and verify a defined result.
Why must migration planning consider old and new application versions?¦During rollout multiple versions may coexist; incompatible/destructive schema changes can fail older code or rollback.
What is an expand-backfill-contract approach?¦Add backward-compatible schema, move/update data incrementally, switch usage, then remove obsolete structure after transition.
How do functional and nonfunctional requirements differ in a ticket?¦Functional specifies behavior; nonfunctional covers qualities like latency, security, availability and maintainability.
Why is a rollback plan useful but sometimes insufficient for DB changes?¦Some data transformations are irreversible; compatible migrations or reviewed forward fixes may be needed rather than destructive rollback.
A task passes unit tests but integration fails against PostgreSQL. Is the task done?¦Not if required integration behavior fails. Identify environment, schema or mapping discrepancy and satisfy the shared quality checks.
An issue says make redirects faster. What clarification should you ask?¦Current baseline, target percentile and workload, correctness limitations, measurement method and acceptable resource/complexity costs.
Why should sensitive production payloads never be pasted into a shared issue?¦They may expose user data or secrets beyond authorized access; include redacted minimal evidence following security policy.
What is traceability between an issue and PR useful for?¦It connects implementation/tests to purpose and acceptance criteria, easing review, auditing and future debugging.
How can monitoring after release inform SDLC improvement?¦Observed errors, latency and user feedback can reveal gaps in assumptions and guide fixes, tests or next requirements.
@prod-agile
What is Agile software development in practice?¦Use short feedback loops, deliver working value, collaborate and adapt plans rather than treating a fixed initial plan as unquestionable.
What are Scrum's three accountabilities?¦Product Owner, Scrum Master and Developers within a self-managing Scrum Team.
What is the purpose of a Sprint Goal?¦A single objective gives coherence to Sprint work and helps Developers adapt the plan while preserving why the Sprint matters.
What is the product backlog?¦An ordered evolving list of work needed to improve the product, committed toward a Product Goal.
Who creates and adapts the Sprint Backlog?¦Developers create their plan for the Sprint and adapt it as they learn, guided by the Sprint Goal.
What happens during Sprint Planning?¦The Scrum Team considers why the Sprint is valuable, what can be done, and how the selected work will be carried out.
How is a Sprint Review different from a Retrospective?¦Review inspects product results with stakeholders and adapts direction; retrospective improves team's quality and effectiveness.
What is Definition of Done?¦A shared formal description of the quality state required for an Increment, separate from feature acceptance criteria.
What is Kanban's work-in-progress concept?¦Limit unfinished items to avoid excessive multitasking and expose flow bottlenecks.
Why should the daily team meeting focus on progress rather than activity reports?¦A Daily Scrum supports inspection and adaptation toward Sprint Goal; surfacing blockers and planning work is more valuable than merely recounting hours.
Should velocity be used to rank two different Scrum teams?¦No. Estimation scales and work differ; misuse drives gaming and undermines valuable outcomes.
A stakeholder asks for extra work halfway through the Sprint. How should a self-managing team respond?¦Discuss with Product Owner, understand urgency, adjust the plan without endangering Sprint Goal when possible, or place it in backlog.
What is cycle time in a flow-based team?¦Elapsed time for a work item from defined start to finish; document the boundaries so data is comparable.
Can Kanban and Scrum practices be combined?¦Yes, visualizing and managing flow can augment Scrum's events and commitments; one is not inherently an alternative ban on the other.
What is the difference between a release and a Sprint Review?¦A release makes an Increment available; a review inspects product progress and informs next direction. A release can occur before review.
`);
