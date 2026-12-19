backendPart(11,[
{title:"Think before you build",desc:"Requirements, estimates and the simplest architecture",topics:[
BT("sd-requirements","System design from absolute zero","How do you decide what a backend should look like?",
"Imagine designing a school library. Before buying shelves or hiring librarians, find out how many students visit, what they need to do, how quickly they need help and what happens if a book goes missing. System design is the same idea for software: decide how parts work together to meet people's needs. There is no single perfect diagram.",
"Snip, your URL shortener, must let someone create a short link and open it later. That's a functional requirement: what it does. Redirects should be fast, service should be available and a short code must not point at two different links. Those are non-functional requirements or correctness constraints. Start with one Java API and PostgreSQL. Add more components only when evidence justifies them.",
"Separate functional requirements, quality attributes and invariants. Clarify clients, request shapes, data model, traffic, retention and failure expectations. Select measurable service-level indicators: redirect p95 latency, percentage of eligible requests served successfully and correctness of mapping. Sketch client → API → DB, label the read and write paths and confirm requirements. Use a unique primary key for short code and handle collisions transactionally.",
"Requirements conflict. Faster reads via caching can increase staleness risk; higher redundancy costs money and introduces replication lag. State assumptions, choose a correctness boundary and make trade-offs explicit. Write architecture decision records (context, choice, alternatives, consequences), measure with a small benchmark, then revisit. Don't promise 100% uptime or exact latency without defining measurement conditions.",
`// Illustrative contract before implementing an architecture
record CreateLink(String destination) {}
record LinkView(String code, String destination) {}
interface LinkService {
    LinkView create(CreateLink request);
    java.util.Optional<LinkView> resolve(String code);
}
// API: POST /links  -> 201 + created code
// API: GET /{code}  -> redirect or 404
// DB invariant: code is unique; destination stays valid
// Measure: eligible redirect p95, success rate, collisions
// Start: client -> Java API -> PostgreSQL`,
[BF("Clarify goal","Define what users can do before choosing technology.",1,0,["USER","Create and open links"],["FUNCTIONAL","POST + redirect"],["INVARIANT","unique code"]),BF("Pick a target","Set measurable goals and explicit assumptions, not guarantees.",9,1,["TRAFFIC","read-heavy"],["SLI","redirect p95"],["CORRECTNESS","exact mapping"]),BF("Simple design","A single service with a relational database may satisfy initial needs.",10,1,["CLIENT","HTTP"],["JAVA API","validate + resolve"],["DB","code → URL"]),BF("Evaluate failure","A slow DB or API crash affects availability; measure before adding components.",10,2,["CLIENT","waiting"],["API","timeout"],["DB","slow or unavailable"])],
BQ("Which is a functional requirement?","A user can create a short link","99.9% availability target","p95 under 100 ms","Retain 30 days of logs","Functional requirements describe system behavior."),
BQ("When should you add Redis to a design?","When a measured or credible read bottleneck justifies the cache and its trade-offs","Every backend must start with Redis","Only because an interview diagram has Redis","To replace unique constraints","A cache addresses a specific performance problem, with a consistency cost."),
["Explain how to begin any system design interview.","Clarify behavior and invariants, estimate load, design a minimal system, trace important operations, identify bottlenecks, choose mitigations and explain trade-offs."],
"Write five functional requirements and five quality/correctness requirements for Snip. Draw the minimal architecture and trace create and resolve separately. Give each important constraint a measurable test.",
"A diagram with three core components and labelled write/read arrows is enough to begin; the unique code constraint and error behavior are explicit.",
"System design is not naming as many technologies as possible. A simple correct system beats a complex fragile one.","https://learn.microsoft.com/en-us/azure/architecture/guide/design-principles/","service"),
BT("sd-estimation","Traffic, storage and latency estimates","How large does the system actually need to be?",
"Imagine a cafeteria serving 86,400 students over 24 hours. If arrivals were perfectly even, that's one student a second. But lunchtime could be ten times busier. Engineers estimate average and peak work to size systems; they don't pretend every day is uniform.",
"Suppose Snip serves 8.64 million redirects/day and 86,400 creates/day. That's 100 redirects/second and one create/second on average. If peak is 10 times average, plan for 1,000 reads/second and 10 writes/second as an initial assumption. At 500 bytes per stored mapping, a year's new rows total about 15.8 GB of raw decimal data before indexes, backups and overhead.",
"Requests per second = operations / seconds. Compare reads and writes independently; multiply by a justified peak factor or use measured distributions. Compute storage as rows × average bytes × retention; bandwidth as bytes/response × requests/sec. Distinguish average latency from p95/p99 tails. Little's law L = λW for a stable system under consistent boundaries: 1,000 req/s × 0.1 s suggests roughly 100 concurrent requests in that boundary.",
"Estimates guide experiments, not exact server counts. Load test with representative payloads, realistic hot keys, slow queries and concurrency; measure p95, errors, saturation and throughput. A six-month traffic forecast is uncertain; document headroom and cost. Don't add storage figures for replication and indexes as if they were universal multipliers. Use measured size and retention.",
`class Sizing {
  public static void main(String[] args) {
    double reads = 8_640_000 / 86_400.0;
    double writes = 86_400 / 86_400.0;
    double peak = reads * 10;
    double gb = 86_400L * 365 * 500 / 1e9;
    double inflight = peak * 0.1;
    System.out.printf("avg %.0f reads/s, %.0f writes/s%n", reads, writes);
    System.out.printf("peak %.0f/s, %.2f GB/year, concurrent %.0f%n", peak, gb, inflight);
  }
}`,
[BF("Average","Divide daily actions by 86,400 seconds.",3,0,["REDIRECTS","8.64M per day"],["SECONDS","86,400"],["AVERAGE","100 reads/s"]),BF("Peak","Assume 10× average for the exercise; verify against observations.",5,2,["AVG","100/s"],["PEAK FACTOR","10"],["PEAK","1,000/s"]),BF("Storage","One write/s gives 86,400 rows/day; raw year is 15.768 GB.",6,2,["WRITES","86,400/day"],["BYTES / ROW","500"],["RAW YEAR","15.77 GB"]),BF("Concurrency","For a stable measured boundary use rate × mean response time.",7,2,["RATE","1,000/s"],["MEAN","0.1 s"],["IN FLIGHT","about 100"])],
BQ("8.64 million requests/day averages approximately?","100 requests/s","1 request/s","10,000 requests/s","86,400 requests/s","Divide 8,640,000 by 86,400."),
BQ("Is p95 latency the same as the average?","No, it is a percentile; about 95% of measured requests are at or below it","Yes always","It is maximum latency","It measures only errors","Tail percentiles expose slower experiences hidden by averages."),
["Explain QPS, throughput, p95 and capacity estimation.","QPS counts requests per time; throughput is completed work rate, latency is duration; p95 measures tail threshold. Estimate averages and peak, size storage and bandwidth, then validate with load tests."],
"Run Sizing.java, change daily redirects to 86.4 million and peak multiplier to 5. Compute 365 days of storage for 2 KB/row. Record assumptions and actual results.",
"Original output: avg 100 reads/s, 1 writes/s; peak 1000/s, 15.77 GB/year, concurrent 100. Changed traffic gives average 1000 reads/s and peak 5000/s.",
"Peak factor is not a law; 10× is a teaching assumption. Storage raw figures omit overhead and replicas.","https://learn.microsoft.com/en-us/azure/architecture/framework/performance-efficiency/","capacity")
]},
{title:"Scale the request path",desc:"Servers, traffic routing, cache and web behavior",topics:[
BT("sd-scaling","Vertical and horizontal scaling, load balancing","What if a single server is too busy?",
"One librarian can handle only so many students. Buy the librarian a faster computer (vertical scaling) or employ more librarians at separate desks (horizontal scaling). A receptionist sends each student to an available desk. That receptionist is like a load balancer. More desks only help if they can work independently and the shared book cabinet isn't the bottleneck.",
"Snip starts on one app server. With two stateless Spring Boot instances behind a load balancer, requests can go to either. Both read the same PostgreSQL source of truth. If an instance fails readiness, stop sending it new traffic and let healthy instances handle the remaining load.",
"A load balancer routes requests across suitable instances using strategies such as round robin (each in order), least connections or weighted distribution. Health/readiness checks determine candidate targets. Vertical scaling increases a machine's CPU/RAM; horizontal scaling increases instances. Keep per-request state local and shared durable state in an appropriate store; avoid relying on instance-local sessions unless deliberate affinity or session management exists.",
"Scaling application instances doesn't automatically scale a bottlenecked database. Compute total DB connection demand = instance count × pool limit; check actual DB capacity and backpressure. Autoscaling needs useful signals, warmup and cooldown; sudden loads can exceed capacity before new instances are ready. Use availability zones when warranted, and measure even traffic distribution and error rates. Remove an instance gracefully and ensure deployment does not cut active requests unexpectedly.",
`import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
class RoundRobin {
  private final List<String> healthy = List.of("app-A", "app-B");
  private final AtomicInteger next = new AtomicInteger();
  String route() {
    return healthy.get(Math.floorMod(next.getAndIncrement(), healthy.size()));
  }
  public static void main(String[] args) {
    var router = new RoundRobin();
    for (int i = 0; i < 4; i++) System.out.println(router.route());
  }
}`,
[BF("Single service","One busy node accepts all work.",4,1,["CLIENTS","incoming requests"],["ROUTER","one target"],["APP A","all traffic"],["APP B","not running"]),BF("Two targets","Requests alternate; issue 1 reaches A.",7,2,["CLIENTS","request #1"],["ROUTER","round robin"],["APP A","handles #1"],["APP B","ready"]),BF("Next request","Request #2 reaches B with both targets healthy.",7,3,["CLIENTS","request #2"],["ROUTER","round robin"],["APP A","ready"],["APP B","handles #2"]),BF("Unhealthy target","Real balancers exclude failed targets; this simplified Java snippet assumes a fixed healthy list.",4,3,["CLIENTS","request #3"],["ROUTER","exclude A"],["APP A","unready"],["APP B","handles #3"])],
BQ("What is horizontal scaling?","Add more instances","Add more RAM to the same server","Create a larger SQL field","Change HTTP status","Horizontal scaling spreads work across instances."),
BQ("Two app servers each hold a user's cart only in memory. What problem arises?","Requests may go to the other server and see missing state","Database automatically duplicates it","The cart always follows the request","No problem with a load balancer","Externalize shared state or explicitly manage affinity/session state."),
["Explain stateless horizontal scaling and health-based load balancing.","Replicate stateless request handlers, route through a load balancer to healthy instances and use shared authoritative storage. Monitor dependencies, connection limits and traffic distribution."],
"Run RoundRobin.java. Trace eight requests to two nodes on paper. Simulate one node becoming unhealthy by changing the healthy list to one node; discuss what a production router must detect dynamically.",
"app-A, app-B, app-A, app-B. A real load balancer also handles concurrency, readiness, failures and routing policies.",
"Adding a hundred replicas can overload the same database; scale the bottleneck, not the diagram.","https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/load-balancing-overview","balance"),
BT("sd-cache","Caching, TTL, eviction and invalidation","How do you answer repeat requests without querying the database every time?",
"The librarian keeps the most frequently requested books on a desk. If the book is there, hand it over immediately (cache hit). If not, fetch it from the shelf and place a copy on the desk (cache miss). The shelf remains the authoritative source. If the desk copy becomes outdated, replace or discard it.",
"Snip resolves a short code. On cache hit, Redis returns destination quickly. On miss, read the committed mapping in PostgreSQL, cache it with an expiry policy and redirect. Updating a destination or expiry complicates cache consistency. A rejected create must never overwrite an existing code's cached destination.",
"In cache-aside, code first looks up a key, otherwise reads DB and fills cache. TTL caps a cached entry's lifetime, not guaranteed freshness. Eviction removes entries under memory pressure according to policy. Calculate expected hit rate and DB load: at 1,000 reads/s and 90% hits, roughly 100 reads/s miss (not including refresh or failures). Use namespaces, bounded payloads and timeouts. On writes, commit authoritative data first, then invalidate/update cache with a carefully designed strategy.",
"Concurrent readers/writers can refill a stale version after invalidation; after-commit invalidation alone is not a linearizability guarantee. Choose appropriate consistency, versioning, TTL and failure-handling. Avoid cache stampedes via single-flight coalescing, jittered expiration or controlled refresh. Protect the DB when cache fails. Negative caching should use bounded TTL and avoid hiding newly created links. Measure hit ratio, eviction rate, age and origin latency.",
`// Illustrative cache-aside method; repository is authoritative.
Optional<LinkView> resolve(String code) {
    String key = "link:" + code;
    LinkView cached = cache.get(key);   // null on miss
    if (cached != null) return Optional.of(cached);
    Optional<LinkView> row = repository.findActive(code);
    row.ifPresent(link ->
        cache.put(key, link, Duration.ofSeconds(60)));
    return row;
}
// On writes: commit DB update first, then invalidate safely.
// This minimal snippet omits cache errors/races and expiry rules.`,
[BF("Cache miss","Code abc has no cached value. Query authoritative database.",4,1,["API","GET abc"],["CACHE","MISS"],["DB","abc → /books"]),BF("Fill","Return committed mapping and store temporary copy if appropriate.",7,1,["API","returns /books"],["CACHE","abc → /books, TTL 60s"],["DB","abc → /books"]),BF("Cache hit","Next read can use unexpired compatible cache state; DB not queried.",4,1,["API","GET abc"],["CACHE","HIT: /books"],["DB","idle"]),BF("Invalidate","After a DB update, invalidate old copy; concurrent refills still need design.",10,1,["API","change destination"],["CACHE","invalidate abc"],["DB","abc → /new"])],
BQ("What is a cache miss?","Requested entry is missing or not usable, so fallback is needed","DB row definitely does not exist","A request is automatically authenticated","All cache storage is full","A miss may occur for an existing row that was not cached."),
BQ("Does a TTL guarantee immediate freshness after an update?","No; an entry can be stale until invalidated or expired","Yes in all systems","Only when HTTP uses TLS","Only if cache keys are numeric","TTL limits lifetime, not real-time agreement with DB."),
["Explain cache-aside and its failure modes.","Read cache first, fall back to authoritative DB and fill on miss. Writes commit before cache effects; stale refill, stampedes, invalidation lag, hot keys and outages require conscious policy."],
"Add or model a cache-aside lookup in a disposable Snip project. Measure DB queries on repeated reads, expire/invalidate cache, simulate cache failure, then test a duplicate short-code create. Ensure a rejected write does not alter resolved destination.",
"A hit reduces DB reads, misses load source, and failed writes never silently change existing redirects. Document tolerated stale reads and overflow behavior.",
"Caching is not a source of truth by default; never populate a new mapping before its DB transaction succeeds.","https://learn.microsoft.com/en-us/azure/architecture/best-practices/caching","cache")
]},
{title:"Scaling data and asynchronous work",desc:"Replication, partitioning, queues and consistency",topics:[
BT("sd-data","Replication, read replicas, partitioning and sharding","When one database is not enough, what are the options?",
"Imagine a library has a main catalogue and a photocopy in another room. Replication copies the same information for redundancy or extra reading capacity. Partitioning divides information into sections; sharding puts different sections on different database machines. A copy and a division solve different problems.",
"Snip's write goes to its primary PostgreSQL database. A read replica can serve some lookups, but a recently created link may be invisible until replication catches up. If a single database eventually cannot handle write or storage volume, short codes can map deterministically to shards, each responsible for a subset. Don't shard before measuring.",
"Primary-replica replication copies changes (often from transaction log) to replicas; asynchronous replicas can lag. Synchronous configuration trades latency/availability for stronger commit durability according to acknowledgement policy. Partitioning splits a logical table into parts, possibly within one DB. Sharding distributes partitions across independent nodes. Pick stable partition key and routing; hash spreads many distinct keys but can still leave hot items, range supports ordered queries but can hotspot.",
"Replication helps some failures and read workload; it is not backup, does not guarantee failover safety, and does not inherently increase primary write capacity. Handle replication lag, read-your-writes, quorum/fencing and recovery. Sharding complicates multi-shard joins, transactions, unique constraints, data movement and backups. Prefer query/index tuning, connection management, replicas where suitable and simpler partitioning before distributed sharding.",
`class ShardExample {
    static int shard(String code, int count) {
        if (count <= 0) throw new IllegalArgumentException();
        return Math.floorMod(code.hashCode(), count);
    }
    public static void main(String[] args) {
        for (String code : new String[]{"a", "b", "c", "d"})
            System.out.println(code + " => shard " + shard(code, 2));
    }
}
// Hash modulo is a simple illustration; resizing changes many routes.
// Production needs migration/routing coordination.`,
[BF("Write primary","Create link on primary; replicas receive change stream.",1,0,["DB PRIMARY","abc committed"],["REPLICA","lagging"],["READ CLIENT","may see old"]),BF("Replica catches up","Read replica sees update when log is replayed.",1,1,["DB PRIMARY","abc → /books"],["REPLICA","abc → /books"],["READ CLIENT","visible"]),BF("Split by key","Shards own different subsets, rather than copying full dataset.",4,1,["ROUTER","hash(code) mod 2"],["DB SHARD 0","b, d"],["DB SHARD 1","a, c"]),BF("Trade-off","One key routes easily; query spanning shards may need fan-out.",7,2,["ROUTER","all links"],["SHARD 0","b, d"],["SHARD 1","a, c"])],
BQ("Which technique copies the same logical records?","Replication","Sharding","Hashing into buckets only","Removing indexes","Replication duplicates data for availability/read capacity."),
BQ("Why might reading from a replica immediately after create fail?","Replication lag","SQL cannot read IDs","GET commits before POST","All replicas must be offline","A replica may not yet have applied the primary's write."),
["Explain replication versus sharding.","Replication creates copies, often with lag and failover concerns. Sharding distributes distinct key ranges or hashes across nodes, requiring routing and cross-shard coordination."],
"Run ShardExample and trace key ownership with 2 then 3 shards. On paper, write a new link on the primary, delay replication and resolve via replica. Explain how primary reads after create can satisfy read-your-writes.",
"a and c route to shard 1; b and d to shard 0 with two shards. A different shard count can remap keys. A stale replica may return not found even though primary committed.",
"A replica is not a backup. Bad writes may replicate, and failover can lose unreplicated changes.","https://www.postgresql.org/docs/17/warm-standby.html","database"),
BT("sd-queue","Message queues, events, workers and backpressure","What if doing everything during one request is too slow?",
"At a restaurant, a waiter writes orders on tickets and puts them in a queue. The customer doesn't have to stand in the kitchen. Cooks take tickets when ready. A message queue buffers work so a sender doesn't need every downstream task to finish immediately. If more orders keep arriving than cooks can handle, the pile grows.",
"In Snip, redirecting is the urgent action; recording analytics may be handled later. The service can publish a click event to a durable broker with event ID, then workers process and update analytics. The system must decide what happens if publishing fails, how to handle duplicates and whether some analytics loss is acceptable.",
"A producer sends messages; broker stores/routes them; consumer handles messages and acknowledges based on protocol. At-least-once delivery can repeat messages; use durable deduplication and idempotent effects. Acknowledgement before work risks loss; after work risks duplicate execution if the worker crashes before ack. Use retries with limits, dead-letter handling, queue length and oldest-message age. Backpressure bounds queue/work intake when capacity is insufficient.",
"Exactly-once is scoped to specific operations and technology guarantees, not universal end-to-end side effects. A transactional outbox can persist a business change and event record together, with a relay that may send duplicates. A durable consumer can record event ID and apply DB mutation in the same transaction. Ordering commonly holds only per partition/key. Decide event schema compatibility, retention, privacy and failure recovery. Compare sync call versus async queue by UX and correctness requirements.",
`-- PostgreSQL consumer transaction for click analytics
BEGIN;
WITH first_delivery AS (
  INSERT INTO processed_events(event_id)
  VALUES ('evt-123')
  ON CONFLICT DO NOTHING
  RETURNING event_id
)
UPDATE link_stats SET clicks = clicks + 1
WHERE code = 'abc' AND EXISTS (SELECT 1 FROM first_delivery);
COMMIT;
-- Acknowledge broker only after a successful commit.
-- event_id is unique; assume the link_stats row already exists.`,
[BF("Producer enqueues","Redirect path produces event evt-123; broker holds work.",1,1,["PRODUCER","evt-123"],["QUEUE","[123, 124, 125]"],["WORKER","waiting"]),BF("Worker consumes","Worker receives evt-123 and applies effect in its DB transaction.",4,2,["PRODUCER","continues"],["QUEUE","123 delivered"],["WORKER","record event + count"]),BF("Crash before ACK","DB committed, but broker may redeliver unacknowledged event.",10,1,["PRODUCER","continues"],["QUEUE","123 redelivered"],["WORKER","previous commit"]),BF("Deduplicate","Unique event ID prevents applying duplicate count; acknowledge successful transaction.",5,2,["PRODUCER","continues"],["QUEUE","123 acknowledged"],["WORKER","no second increment"])],
BQ("Why use a queue for click analytics?","Decouple fast redirects from background processing and smooth bursts","A queue guarantees unlimited processing","A queue prevents every failure","A queue always gives immediate consistency","Queues buffer and decouple, but consumers still need capacity."),
BQ("At-least-once delivery means?","A message can be delivered more than once","Every message always arrives exactly once","Messages must arrive in reverse order","Consumers never fail","Duplicates are expected; implement idempotent effects."),
["Explain producer, broker, consumer, ack, retry and idempotency.","Producer enqueues work, a broker buffers/routes, consumer handles and acknowledges. Redelivery can follow crashes. Use bounded retries, deduplication, dead-letter handling and monitoring."],
"Create two toy tables: processed_events(event_id text primary key) and link_stats(code text primary key, clicks integer). Insert abc with zero clicks. Run the SQL transaction twice with evt-123 then once with evt-124.",
"After first commit clicks=1, duplicate remains 1, a distinct event makes clicks=2. Confirm both records with SELECT. In real code validate that the target exists and roll back failed effects.",
"An asynchronous queue does not magically improve throughput if its consumers are slower than sustained input.","https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling","queue"),
BT("sd-consistency","Consistency, partitions and CAP trade-offs","What happens when two servers cannot talk to each other?",
"Imagine two library branches each has the same catalogue. A cable breaks between them. If one sees a book loan and the other doesn't, they must choose: wait until they agree, or keep answering even if one answer could be old. Distributed systems face messages that arrive late, get lost or are temporarily impossible to send.",
"Two copies of a short-link mapping disagree during a network partition. If Snip promises a globally consistent update, an isolated side may need to reject or delay reads/writes rather than answer with contradictory values. For click analytics, delayed totals may be acceptable as long as they converge under normal recovery.",
"The CAP theorem concerns consistency (a single-copy, linearizable view), availability (every request to a non-failing node receives a response under the model), and tolerance of network partitions. During a partition, a distributed system cannot guarantee both consistency and availability in that sense. Eventual consistency means replicas converge if updates stop and communication succeeds, under the system's conflict resolution rules. Different operations may make different choices.",
"CAP is not simply 'choose any two' under all healthy conditions. Networks can partition; the consistency/availability trade-off matters during partition, while latency/consistency trade-offs also exist normally. Define read-your-writes, monotonic reads or linearizability as necessary. Quorums are not magic: overlapping read/write sets alone do not guarantee correct linearizable behavior without suitable protocol assumptions. Decide conflict handling, version metadata, timeouts and what users see during uncertainty.",
`// Pseudocode: an illustrative decision on a partition
if (cannotContactRequiredAuthority) {
    if (operationRequiresStrongConsistency) {
        return unavailable(); // don't invent an answer
    }
    return staleReadWithExplicitAge(); // only if contract allows
}
return readFromAuthority();
// For writes, use a suitable coordination protocol instead
// of letting two isolated nodes independently own the same key.`,
[BF("Agreement","Both copies contain the same version before network trouble.",7,0,["NODE A","abc v1"],["NETWORK","healthy"],["NODE B","abc v1"]),BF("Partition","Communication stops; one side may not observe changes.",1,1,["NODE A","abc v2 (authority)"],["NETWORK","partition"],["NODE B","abc v1"]),BF("Strong contract","B cannot safely obtain authority; reject or delay operation.",3,2,["NODE A","v2"],["NETWORK","still partitioned"],["NODE B","unavailable"]),BF("Weaker contract","For a read where stale data is explicitly acceptable, answer v1 with age; convergence after recovery depends on protocol.",5,2,["NODE A","v2"],["NETWORK","still partitioned"],["NODE B","v1, stale"])],
BQ("During a network partition, CAP implies what?","Cannot guarantee both linearizable consistency and availability","All databases lose all data","Consistency and availability always coexist","Sharding is illegal","The formal limitation concerns consistency and availability under partitions."),
BQ("Does eventual consistency mean a specific maximum stale age?","No, a bound needs an additional guarantee","Yes, exactly 1 second","Yes, exactly one retry","No data can ever be read","Eventual convergence does not by itself specify delay."),
["Explain CAP accurately with a real scenario.","Partitions may prevent coordination. A strong single-copy view may require rejecting requests on isolated nodes; availability may allow stale/conflicting responses. Pick semantics per use case and describe convergence and failure."],
"Draw two replica nodes with version 1. Cut the connection, update the authority to v2 and decide how the other node answers redirect, administrative edit and analytics query. Write three different contracts.",
"Explicitly distinguish unavailable, stale but accepted, and authoritative responses. Explain recovery and avoid contradictory unique mappings.",
"Do not label every database simply CP or AP without explaining operation, topology, configuration and failure assumptions.","https://learn.microsoft.com/en-us/azure/architecture/microservices/design/data-considerations","consistency")
]},
{title:"Build resilient systems",desc:"Failures, service boundaries and an end-to-end capstone",topics:[
BT("sd-resilience","Timeouts, retries, circuit breakers and rate limits","How do you prevent one slow service from breaking everything?",
"Imagine a waiter phones a kitchen that is not answering. Waiting forever blocks the waiter. Try again after a short pause only if safe, but if the kitchen keeps failing, stop calling for a while. A circuit breaker is like a sign saying temporarily closed. Rate limits prevent too many customers arriving at once; backpressure tells callers or producers to slow down.",
"Snip depends on PostgreSQL and Redis. A Redis timeout should not make every HTTP thread wait indefinitely. If Redis is repeatedly unavailable, a bounded fallback to DB may work only within DB capacity. A slow analytics writer must not block all redirects. Protect the important read path with deadlines, isolation and measured limits.",
"Timeout bounds individual wait; end-to-end deadline budgets the entire operation. Retry transient failures only under safety policy, with backoff, jitter and attempt/deadline bounds. Circuit breaker states closed (normal), open (fail fast), half-open (probe). Bulkheads isolate resources; rate limits cap admitted work; backpressure responds to downstream capacity. A token bucket refills permits over time and permits bounded bursts.",
"Retries multiply traffic under failure, especially across layers. Use a retry budget and coordinate deadlines. Mutating retries require a stable idempotency contract. For a cache outage, protect DB with bounded concurrency/admission; never simply route infinite misses to the origin. Define degraded behavior, monitor error/breaker/saturation metrics, and rehearse recovery. A circuit breaker doesn't fix root causes; half-open probes should not immediately flood a recovering dependency.",
`// Pseudocode illustrating bounded retries, not a library.
deadline = now() + 500_ms;
for (attempt = 1; attempt <= 3; attempt++) {
    if (now() >= deadline) failFast();
    try { return safeRead(timeout = remaining(deadline)); }
    catch (TransientFailure error) {
        if (attempt == 3 || !canRetryWithin(deadline)) throw error;
        sleep(boundedBackoffWithJitter(attempt, deadline));
    }
}
// Never blindly retry a write with unknown outcome.`,
[BF("Healthy request","Dependency handles requests while breaker closed.",5,1,["CALLER","read"],["BREAKER","CLOSED"],["DB","success"]),BF("Timeout","A dependency grows slow; bound waiting and retry only safely.",4,2,["CALLER","deadline"],["BREAKER","failures accumulating"],["DB","timeout"]),BF("Open breaker","Stop calling unhealthy dependency; return failure or an explicitly safe fallback.",3,1,["CALLER","new request"],["BREAKER","OPEN"],["DB","protected"]),BF("Probe recovery","After a cooldown, limited half-open probes check recovery; success closes.",5,2,["CALLER","probe"],["BREAKER","HALF-OPEN"],["DB","healthy again"])],
BQ("Why add jitter to retry delays?","Reduce coordinated bursts of retries","Make errors invisible","Guarantee all writes succeed","Remove all timeouts","Randomized delays spread retry attempts."),
BQ("What should you do when a dependency persistently fails?","Bound calls and fail fast or use a safe fallback","Retry forever","Disable authentication","Always open more connections","Persistent retries can trigger cascading overload."),
["Explain timeout, retry, circuit breaker and bulkhead.","Timeout bounds wait, retry handles transient faults safely, breaker stops repeated failure calls, bulkhead limits blast radius. Deadlines, admission and observability prevent overload."],
"On paper, trace a 500 ms budget through gateway → API → DB. Suppose DB fails after 150 ms and backoff is 50 ms. Decide remaining budget and maximum retries. Simulate 100 concurrent requests and a Redis outage.",
"Remaining budget after first failure plus backoff is about 300 ms, excluding other work; avoid further calls exceeding deadline. Fallback is deliberately limited, not unlimited.",
"Retries are additional load, not free reliability. Do not repeat writes blindly or permit cascading failures.","https://docs.aws.amazon.com/wellarchitected/latest/framework/rel04.html","service"),
BT("sd-services","Monoliths, modular monoliths and microservices","Should every backend be split into many services?",
"Think of a small shop with one building versus a mall of independent stores. One building is simpler to manage. A modular shop has separate departments with clear boundaries even though they're in one building. Independent stores have their own operations but must coordinate deliveries and opening hours. Software works similarly.",
"Snip can start as a modular monolith: link creation, redirects and analytics modules within one Spring deployment. A separately scalable analytics worker may be justified when clicks grow. Splitting link creation and redirect prematurely adds network dependency and data consistency decisions without necessarily improving the product.",
"A monolith is one deployable unit; modular monolith keeps internal well-defined interfaces. Microservices are independently deployable services organized around business capabilities, often owning data. Remote communication adds serialization, auth, network latency, timeouts, versioning and partial failure. Choose boundaries by domain cohesion, scaling needs, ownership and release independence. API contracts and observability become essential.",
"Distributed transactions and cross-service invariants are harder than local database transactions. A saga coordinates local transactions and compensations, which may not perfectly reverse externally visible actions. Outbox avoids inconsistent business-write/event-record dual writes when stored atomically. Design eventual consistency and idempotent consumers. Start with a well-structured monolith; extract a service only when justified and when you can operate it reliably.",
`// Internal port: implementation may initially be local.
record ClickEvent(String eventId, String code) {}
interface AnalyticsPort {
    void record(ClickEvent event);
}
class RedirectUseCase {
    private final AnalyticsPort analytics;
    RedirectUseCase(AnalyticsPort analytics) {
        this.analytics = analytics;
    }
    void onResolved(String code) {
        analytics.record(new ClickEvent(java.util.UUID.randomUUID().toString(), code));
    }
}
// Extraction changes delivery/failure semantics; define them explicitly.`,
[BF("Modular monolith","One app process has separate internal responsibilities.",3,1,["CLIENT","redirect"],["APP","link + analytics modules"],["DB","one data store"]),BF("Port boundary","Redirect code depends on an interface, not implementation.",4,1,["REDIRECT","onResolved"],["PORT","AnalyticsPort"],["MODULE","local implementation"]),BF("Extract worker","If justified, analytics moves behind broker with separately scaled worker.",10,2,["REDIRECT","publish click"],["BROKER","event"],["ANALYTICS","worker + own DB"]),BF("Own failure","Worker outage may delay analytics; durable design and backpressure decide behavior.",10,2,["REDIRECT","policy-defined behavior"],["BROKER","backlog"],["ANALYTICS","unavailable"])],
BQ("Which is a modular monolith?","One deployable app with carefully separated internal modules","One database row","Many independent services by definition","Any system using Docker","Modularity concerns internal boundaries; deployment may still be one unit."),
BQ("Does extracting a service eliminate failure modes?","No; network and distributed data failures are added","Yes always","Yes if every service uses Java","Yes with REST","Independent deployment introduces communication and operations trade-offs."),
["Compare monolith, modular monolith and microservices.","Monolith deploys as one; modular monolith has explicit internal boundaries; microservices deploy independently, typically own data, and add network/operational/consistency tradeoffs. Choose based on real needs."],
"Draw three possible Snip architectures. For each list deployment units, database ownership, failure behavior, expected team size and operational complexity. Identify which component you'd extract first and why.",
"A minimal modular monolith is credible initially; a queue-backed analytics worker is a plausible independent boundary if measured work justifies it.",
"Microservices do not guarantee clean architecture or scalability. Do not split classes into network services just to follow a trend.","https://learn.microsoft.com/en-us/azure/architecture/microservices/design/data-considerations","service"),
BT("sd-snip","Capstone: design Snip from 1 user to many","Can you defend a real URL shortener design in an interview?",
"Imagine a tiny address-book service that hands you a short label for a long address. When someone brings the label back, it quickly looks up the original address. Start with one librarian and an accurate book of labels. Later, open more desks, keep popular labels nearby and let a separate clerk count visits.",
"Use your Snip project: POST /links accepts a valid destination and creates a unique code; GET /{code} returns an appropriate redirect for an active link; expired/missing links return 404 or documented 410. PostgreSQL is authoritative; Redis accelerates reads; an optional durable queue can process click events. Load balancer routes to stateless app instances. Use a uniqueness constraint and a collision handling strategy rather than a read-before-write check alone.",
"Specify code-generation strategy (random code or allocated ID with encoding, with collision risk and abuse/privacy trade-offs); validate destination scheme and policy; use database uniqueness for concurrent creates. Create path: generate final code, insert in transaction, retry collision only in a new successful transaction, perform cache effects after commit. Resolve path: check cache, validate expiry, DB fallback, redirect if valid and publish analytics under explicit durability policy. Add indexes, bounded pools, telemetry, backup/restore and rate-limit abusive clients. Redirect status/cache headers must match link mutability and browser caching expectations.",
"Analyze read-heavy traffic, hot keys, stale cache, malicious destinations, retries and outage scenarios. A DB commit following failed cache invalidation needs a consistency policy; a rejected collision must not change redirect. Analytics event duplication requires idempotency; eventual counts may lag. Decide RPO/RTO and SLO based on business. Avoid sharding until data and write bottlenecks justify. Rehearse a 20-minute design interview: requirements, estimates, API/data model, minimal diagram, bottlenecks, alternatives and verification.",
`-- Minimal PostgreSQL schema for design discussion
CREATE TABLE links (
  code varchar(24) PRIMARY KEY,
  destination text NOT NULL,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- Atomically try a generated code; inspect returned row
INSERT INTO links(code,destination)
VALUES ('Ab3k','https://example.com/book')
ON CONFLICT (code) DO NOTHING RETURNING code;
-- No row? Retry with another generated code (bounded).
SELECT destination FROM links
WHERE code = 'Ab3k' AND (expires_at IS NULL OR expires_at > now());`,
[BF("Create / unique","Client submits a destination; DB uniqueness decides whether generated code commits.",9,2,["CLIENT","POST /links"],["JAVA","generate Ab3k"],["DB","INSERT unique"]),BF("Collision","Existing Ab3k remains authoritative; choose another code without touching its cache.",10,2,["CLIENT","new destination"],["JAVA","retry another code"],["DB","Ab3k unchanged"]),BF("Redirect","Cache hit or authoritative DB miss path resolves active link and returns redirect.",13,2,["CLIENT","GET /Ab3k"],["CACHE","lookup / miss"],["DB","active mapping"],["RESPONSE","redirect"]),BF("Analytics","A click event is processed outside the critical read path according to product contract.",13,2,["REDIRECT","respond quickly"],["QUEUE","click event"],["WORKER","dedup + count"])],
BQ("What protects Snip from concurrent duplicate short codes?","Database unique/primary key constraint and collision handling","Check if code exists only in Java memory","Cache it before the insert","Assume random codes never collide","DB constraint is authoritative even during concurrent inserts."),
BQ("When is it safe to claim Snip scales to a target traffic load?","After representative testing and evidence under defined assumptions","When Redis is installed","When the diagram has three servers","When the API compiles","Capacity depends on measured behavior, bottlenecks and workload."),
["Walk me through designing a URL shortener end to end.","Clarify create/resolve/expiry and SLO, estimate read-heavy load, design HTTP API and unique code table, transaction-safe creation, cache-aside resolution, optional analytics queue, scale/read replicas by measured bottleneck, explain outages and data consistency."],
"Create a one-page Snip design and implement the unique insert in a temporary database. Try inserting Ab3k twice using different destinations; verify the second returns no row and cannot change the first. Design tests for expired links, cache failures, collisions, concurrent requests and duplicated clicks. Then explain two upgrade options without notes.",
"The first insert returns Ab3k, the duplicate returns zero rows and SELECT gives original destination. Final design includes success, collision, miss, dependency failure and expiration paths, with measured or explicitly assumed capacity.",
"Do not claim benchmark results, strong consistency or delivery guarantees that your implementation has not demonstrated.","https://learn.microsoft.com/en-us/azure/architecture/patterns/","service")
]}
]);
