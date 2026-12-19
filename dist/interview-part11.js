iqLessonBank(11,`
@sd-requirements
What is system design?¦Reasoning about components, interfaces, data flow and trade-offs to satisfy system requirements.
How do you start a system design interview?¦Clarify functional requirements, quality attributes, constraints and assumptions before drawing architecture.¦What should your first diagram contain?¦The minimum client, API and authoritative storage needed for success and error paths. Add components only for explicit needs.
What is a functional requirement?¦Behavior the system must provide, such as creating a short URL.
What is a non-functional requirement?¦A quality attribute such as latency, availability, capacity or maintainability.
What is a system invariant?¦A correctness condition that must remain true across valid operations, such as unique short codes.
What is an API contract in design?¦Defined inputs, outputs, statuses, authorization and behavior clients can depend on.
What is a bottleneck?¦Resource or dependency limiting end-to-end throughput or latency.
What is an SLI?¦Measured indicator of service behavior such as successful redirect ratio.
Why should architecture start simple?¦Complexity introduces cost, operational burden and failure modes; measure before adding components.
Why distinguish constraints from preferences?¦Correctness/security constraints may be mandatory, while performance/technology preferences can be traded off.
A requirement says the app must be fast. How make this useful?¦Clarify workload, latency percentile, target window and acceptable error or degradation.
A user demands no stale mapping. What changes?¦Design authoritative reads or coordinated consistency; cache behavior must respect the stronger contract.
What is an architecture decision record?¦A lightweight record of context, selected decision, alternatives and consequences.
What is an SLO versus an SLA?¦SLO defines target service behavior; SLA is an agreement typically including consequences of failing commitments.
What is a quality-attribute scenario?¦A concrete stimulus, context, expected response and measurable response criteria.
@sd-estimation
How calculate average requests per second from daily count?¦Divide daily requests by 86,400 seconds.
What is throughput versus latency?¦Throughput counts completed work per unit time; latency measures duration of individual operation.
What is peak traffic?¦Highest relevant demand over an explicitly defined time window, estimated or measured.
What is p99 latency?¦Approximately 99 percent of observed latencies are at or below the percentile value.
How estimate raw annual storage?¦Rows per day times days retained times mean bytes per row.
What is read-to-write ratio?¦Relative frequency of reads to writes for defined workload.
How estimate network bandwidth?¦Multiply operation rate by average transferred bytes, adding protocol and workload details as needed.
What is Little's law?¦In a stable system, average number in a boundary equals arrival rate times average time in that boundary.
Why cannot average traffic alone size a system?¦Bursts and hot keys can exceed service capacity even if average looks modest.
What does resource saturation mean?¦Demand approaches/exceeds available capacity, often introducing queues and errors.
A service gets 864,000 reads/day and 20x peak. What estimates?¦Average 10 reads/second; assumed peak 200/second.¦How many requests could be in flight at peak if mean latency is 100 ms?¦Roughly 20 in a stable matching boundary: 200 per second times 0.1 seconds.
A system handles 500 req/s with mean 0.2 s inside stable boundary. Estimate in flight?¦About 100 concurrent requests by Little's law.
What is headroom?¦Reserved capacity beyond normal demand to absorb growth, spikes or failures.
What is load testing versus stress testing?¦Load testing examines expected workload; stress testing pushes beyond normal limits to find failure behavior.
Why does tail latency grow near saturation?¦Waiting queues increase and occasional slow operations amplify user-visible delays.
@sd-scaling
What is vertical scaling?¦Increase capacity of the same node, for example CPU or RAM.
When does horizontal scaling help more than increasing CPU on one node?¦When independent work can be distributed and the bottleneck is capacity of one node rather than a shared dependency.
Where should the load balancer sit in a replicated HTTP backend?¦Between client-facing entry and app instances; route to healthy eligible targets and avoid relying on instance-local state.
What is round-robin routing?¦Distribute successive requests across targets in a repeating order.
Why are stateless services easier to scale?¦Requests can be handled by any compatible instance without requiring previous instance-local session state.
What is least-connections routing?¦Prefer eligible target with fewer active connections under balancer's algorithm.
What is a health check?¦Probe indicating a target's configured health or readiness.
What is session affinity?¦Routing related client requests to the same target, with failure and balancing trade-offs.
Why manage database pool size when scaling app instances?¦Total connections grow with instance count and may overwhelm the database.¦Ten instances each allow 30 connections; DB safely supports 120. What would you do?¦Reduce total pool limits, control concurrency, account for other clients and verify DB saturation instead of assuming all 300 connections are safe.
How does autoscaling differ from load balancing?¦Autoscaling changes available capacity; load balancing distributes traffic.
An app instance is down but load balancer still uses it. What inspect?¦Health checks, target state, timeouts and removal grace configuration.
Why may adding app servers make SQL slower?¦They can raise concurrent connections, queries and contention against unchanged DB capacity.
What is connection draining?¦Stop new traffic to retiring instance while allowing bounded existing work to finish.
What is weighted routing?¦Assign different target weights to control traffic distribution.
What is a cold start?¦Initial setup or warmup delay before new process or instance handles work effectively.
@sd-cache
What is caching in system design?¦Store reusable calculated or retrieved data to reduce latency or origin work.
What are cache hit and cache miss?¦Hit supplies usable cached value; miss requires lookup or recomputation elsewhere.
What is cache-aside?¦Application reads cache, loads authoritative data on miss and populates cache as appropriate.
What is cache TTL?¦Expiry lifetime configured for cached entry.
What is cache eviction?¦Removal of cache items to satisfy capacity or policy, not necessarily expiration.
What is a cache hit ratio?¦Hits divided by cache lookup attempts under defined measurements.
What is write-through caching?¦Write operation updates backing store through or alongside cache according to system's consistency contract.
What is write-behind caching?¦Updates buffered and written to backing storage later, introducing durability/consistency risks.
Why can after-commit invalidation still race?¦A concurrent miss may read pre-update state and repopulate cache after invalidation.¦What then?¦Select a freshness contract, coordinate invalidation with versions or appropriate locking/ordering, bound TTL and test the race; authoritative reads when strict consistency is needed.
Why must cache origin fallback be bounded?¦Broad cache outage can send more traffic to DB than it can handle.
A 90% cache hit rate at 2,000 reads/s gives what miss rate?¦About 200 reads/s miss, excluding refreshes, errors and other work.
A newly created link is hidden by a cached not-found. What do you change?¦Invalidate negative entry on creation or bound its TTL and design freshness policy.
What is cache stampede?¦Many requests miss the same expired/hot key and simultaneously overload origin.
What is request coalescing or single flight?¦Combine concurrent work for same key so one loader supplies multiple waiting requests.
What is cache penetration?¦Repeated lookups for nonexistent or otherwise uncached keys cause repeated origin work; consider validation and bounded negative caching.
@sd-data
What is database replication?¦Maintain copies of data at additional database nodes for availability, durability or read capacity.
How does sharding differ from replication?¦Sharding divides distinct data subsets across nodes; replication makes copies.
What is a read replica?¦Copy used to serve suitable read queries, with replication and consistency limitations.
What is replication lag?¦Delay between changes becoming committed at source and visible on replica.
What is a partition key?¦Data attribute used to assign a record to a partition or shard.
What is vertical partitioning?¦Divide attributes or related data structures into separate tables/stores according to use case.
What is horizontal database partitioning?¦Divide rows into subsets based on partitioning rule.
What is a hot shard?¦Partition disproportionately receiving traffic or storing data, limiting distribution benefits.
Why is a replica not a backup?¦Accidental deletion, corruption or malicious changes may replicate; separate recoverable historical copies are needed.
Why is sharding operationally expensive?¦Routing, multi-shard transactions, global uniqueness, balancing, backups and migrations become harder.
A read replica gives 404 immediately after create. What mitigation?¦Read from primary for freshness-sensitive request, route by replication position, or explicitly tolerate lag.¦Does synchronous replication guarantee every replica is current?¦Not necessarily; confirmation policy determines which replicas acknowledged and whether it covers replay or just durability.
A time-based range shard gets all new writes. What problem?¦Newest range becomes hotspot; reconsider partition strategy based on workload.
What is consistent hashing?¦Key assignment technique limiting remapping during membership changes compared with simple modulo mapping.
What is replication failover fencing?¦Prevent former primary or stale leader from continuing writes after role transfer.
What is read-your-writes consistency?¦A client sees its own successful writes in later related reads according to defined guarantee.
@sd-queue
What is asynchronous messaging?¦Components exchange messages without requiring receiver's work to finish in sender's synchronous call.
What is a message broker?¦Middleware accepting, storing and routing messages according to delivery protocol.
What are producers and consumers?¦Producer creates messages; consumer receives and processes them.
What is an acknowledgement?¦Protocol signal indicating message processing/delivery status as defined by broker/consumer contract.
What is at-least-once delivery?¦Message should eventually be delivered under guarantees, but duplicates can occur.
What is dead-letter handling?¦Isolate repeatedly unprocessable messages for inspection or controlled replay.
What is consumer lag?¦How far consumer progress is behind produced messages, measured by offsets or age.
Why are idempotent consumers needed?¦Redelivery can otherwise apply the same business effect multiple times.
Can queue buffering sustain unlimited traffic?¦No; backlog grows if sustained arrival rate exceeds processing capacity.
How does a queue differ from a synchronous REST request?¦Queue supports deferred handling and buffering; sync caller waits for a response within deadline.
Worker commits DB then crashes before acknowledgement. What follows?¦Broker may redeliver; durable deduplication must avoid duplicate effects.¦Where is the deduplication key saved?¦Use a durable uniqueness record and actual business effect in the same local transaction whenever possible.
A queue backlog grows all evening. What measure/adjust?¦Inspect arrival/service rates, oldest age, errors, worker capacity and downstream bottlenecks; apply admission policy.
What is a transactional outbox?¦Persist business change and event record in one local transaction, then reliably relay with duplicate handling.
What is poison message?¦Message repeatedly fails processing due to malformed, incompatible or unrecoverable content.
What is a competing-consumer pattern?¦Multiple worker instances process messages from shared work source for scalable throughput.
@sd-consistency
What does CAP theorem say?¦Under a network partition, a distributed system cannot guarantee both linearizable consistency and availability as formally defined.
What is network partition?¦Communication failures split nodes so messages cannot reliably pass between groups.
What is eventual consistency?¦Replicas converge if updates stop and communication and conflict resolution succeed.
What is linearizability?¦Operations appear atomic in a single real-time-respecting order.
What is strong consistency in an interview?¦Clarify exact model; often means linearizable single-copy behavior, not merely eventual convergence.
What is stale read?¦Read observing an older value than a relevant recent update.
What is a quorum?¦Sufficient subset of participants/replicas under coordination protocol's rules.
What is split brain?¦Multiple separated nodes behave as conflicting authorities or leaders.
Why is CAP not simply choose any two?¦Trade-off between availability and consistency is specifically constrained during partitions; ordinary operation has other latency/cost trade-offs.
Does ACID consistency mean CAP consistency?¦No; ACID concerns invariant-preserving transactions, CAP concerns distributed single-copy behavior.
Two replicas disagree during partition and correct balance is mandatory. What response?¦Require suitable authority/coordination; reject or delay instead of returning an unsafe value.¦Can an analytics read use a different rule?¦Yes, if the analytics contract tolerates stale data and has clear convergence/recovery rules.
An analytics count is stale for a minute. Is it always wrong?¦Depends on contract; eventual or bounded-staleness counter may be acceptable for analytics.
What is causal consistency?¦Enforce visibility ordering of causally related operations; unrelated operations can be observed differently.
What is monotonic read guarantee?¦Later reads by same client do not move backward to older versions under defined session semantics.
What is a conflict-free replicated data type?¦Data type with mathematically specified merge/operation behavior enabling convergence under its assumptions.
@sd-resilience
Why set separate connect and request timeouts?¦Bound both connection establishment and time waiting for completed operation; enforce an overall deadline as well.
Explain closed, open and half-open circuit-breaker states.¦Closed permits calls, open fails fast temporarily, half-open permits bounded probes to evaluate recovery.
What is a retry policy?¦Rules for when, how often and how long to retry safe transient failures.
What is exponential backoff with jitter?¦Increase pauses after failures with random variation to spread retries.
What is a rate limiter?¦Admission mechanism restricting operations over time or quota.
What is a bulkhead pattern?¦Isolate resource pools or failure domains so one issue affects fewer components.
What is backpressure?¦Mechanism limiting or signalling upstream work when downstream cannot keep up.
What is graceful degradation?¦Preserve important system capabilities while reducing non-critical functionality within specified contract.
Why can retries cause cascading failures?¦Each retry adds load; layer-by-layer retries multiply work against already struggling dependencies.
Why set a request deadline across multiple services?¦Budget entire operation rather than independently waiting full timeout at every hop.
A POST times out after possibly committing. How avoid repeated effect?¦Use durable idempotency identity and resolve original result instead of blindly replaying mutation.¦What if the same key arrives with a different request body?¦Compare the original request identity/payload and reject incompatible reuse according to the published contract.
Cache fails; fallback overloads DB. How protect service?¦Bound fallback concurrency, rate limit, use safe degradation and monitor error/saturation.
What is a token bucket?¦Refill permits at configured rate up to capacity, allowing bounded bursts.
What is retry budget?¦Limit total retry volume relative to requests/capacity to avoid amplifying failure.
What is load shedding?¦Reject or deprioritize work intentionally when overloaded to protect system stability.
@sd-services
What is a monolithic architecture?¦Application deployed as one unit, potentially with multiple internal modules.
What advantage does a modular monolith have over an unstructured monolith?¦Explicit domain boundaries constrain coupling while preserving local calls and one deployment.
What is a microservice?¦Independently deployable service responsible for defined business capability and contract.
What is service ownership?¦Defined responsibility for behavior, data, operation and evolution of a service.
Why do microservices add complexity?¦Network calls, independent deployment, distributed consistency, observability and operational overhead.
What is a bounded context?¦Boundary within which domain terms/model have coherent meaning.
What is asynchronous event-driven architecture?¦Components publish/react to events rather than requiring direct synchronous coordination for all work.
What is service discovery?¦Mechanism locating currently available service endpoints.
Why avoid one shared database schema across independently deployed services?¦Tight coupling of schemas and write access can undermine ownership and independent evolution.
When is monolith better than microservices?¦When team, scale and deployment needs are satisfied by a simpler deployment and local transactions.¦When would you extract analytics?¦When separate workload scaling, releases or isolation provide measurable value greater than new messaging, observability and data costs.
A notification service goes down. What should registration do?¦Follow requirements: persist account and reliable event if notification can be asynchronous, or explicitly report appropriate failure.
Two services need changes to one invariant. What assess first?¦Domain boundary and whether a local owner/transaction can hold invariant; avoid unnecessary distributed coordination.
What is a saga?¦Sequence of local transactions with explicit orchestration/choreography and compensation where possible.
What is strangler-fig migration?¦Gradually replace defined capabilities behind routing/adapters rather than risky whole-system cutover.
What is an anti-corruption layer?¦Adapter translating between domain models to avoid coupling one context to another's assumptions.
@sd-snip
How design a short URL service minimally?¦HTTP API, unique code-to-destination table and resolve route; define expiration and error semantics.
How guarantee code uniqueness under simultaneous creation?¦Use authoritative unique constraint and handle conflicts transactionally.
Why is a URL shortener typically read-heavy?¦A created link can be resolved many times; verify workload rather than assume exact ratio.
How should a shortener handle expired links?¦Check expiry against authoritative policy and respond with documented missing/expired status; cache must respect expiry.
What redirect codes could a shortener use?¦Choose appropriate 3xx semantics such as temporary 302/307 or permanent 301/308 depending on mutability and client contract.
Where should click analytics be processed?¦Often in a background worker if contract allows delay, with reliable publishing and deduplication where required.
What is code-space capacity for alphabet size 62 and length 6?¦62 to power 6, about 56.8 billion strings; random collisions can occur before exhaustion.
Why not rely only on checking whether a code exists first?¦Concurrent transactions can pass pre-check; unique constraint arbitrates actual insert.
What security requirements matter for public link creation?¦URL scheme and destination policy, abuse controls, permission/expiry, resource limits and safe logging.
Why can redirect caching by browsers complicate link edits?¦Clients may reuse old permanent/cached redirects without asking origin; align cache controls with mutability.
A collision insert fails after Redis already contains proposed value. What fix?¦Never mutate existing cached mapping on failed transaction; write DB first and coordinate cache effects after successful commit.¦What test proves this invariant?¦Create code A for URL X, force a duplicate A for URL Y and verify repeated resolution (cache hits and misses) still maps A to X.
A very popular link becomes a hot key. What investigate?¦Cache hit ratio, key-specific load, expiry stampede, DB fallback and network capacity; consider controlled local caching/coalescing.
What are RPO and RTO?¦Recovery point objective limits tolerated data loss; recovery time objective targets restoration duration.
How do you validate an architecture before interview claims?¦Implement and test critical invariants, benchmark stated workload, inject failures and report measurements with assumptions.
What is a design review's most valuable output?¦Documented trade-offs, unresolved risks, validation plan and evidence that proposed design satisfies requirements.
`);
