// Part 15: production practice. Snapshots are curated traces, not live infrastructure.
function PF(title,note,line,active,edges,...boxes){
 const f=BF(title,note,line,active,...boxes);
 const positions=boxes.length===4?[[190,125],[710,125],[190,360],[710,360]]:[[150,235],[450,235],[750,235]];
 f.workbench={type:"network",nodes:boxes.map(([label,detail],i)=>["n"+i,label,detail,...positions[i]]),edges:edges.map(([a,b,label])=>["n"+a,"n"+b,label]),focus:["n"+active]};
 return f;
}
backendPart(15,[
{title:"Redis beyond a diagram",desc:"Use Redis safely and measure the cache rather than trusting it blindly",topics:[
BT("prod-redis-keys","Redis from zero: keys, values and expiration","What is the difference between a database record and a short-lived Redis entry?",
"Imagine the library's main catalogue is kept safely in an office, but today’s most frequently requested titles are written on a whiteboard at the reception desk. Searching the board is fast. When an old note is erased, the original catalogue still exists. Redis is a networked, in-memory data store that can keep quickly accessible entries; it is not magically faster for every workload, and it is not merely a Java HashMap.",
"For Snip, redirect links are usually read far more often than created. The database stores short code, destination, status and expiry; Redis may keep frequently used code-to-destination entries. A request can avoid a database trip when the entry is still valid.",
"Each Redis entry is addressed by a key, commonly named with a prefix such as snip:link:abc. Strings hold text or bytes, hashes map fields, lists maintain sequence, sets store unique members, and sorted sets order members by score. GET returns an absent response for a missing string. SET can attach an expiration in one operation; TTL shows remaining seconds, -1 means no expiry, -2 means the key is absent. INCR increments an integer string atomically and preserves its existing expiry. Choose the structure by operations, not by habit. A key can have a different type than another key; GET on a hash causes WRONGTYPE.",
"Redis memory limits, eviction settings, persistence and replicas influence whether a key survives. TTL is a freshness boundary, not a guarantee of availability until that time. A SET that overwrites a key discards its prior TTL unless KEEPTTL or a new expiration is specified. RDB snapshots and AOF logs are persistence choices with differing failure windows and performance costs. Redis can be used as durable storage only after explicit reliability analysis; here PostgreSQL remains the authoritative source. Use a disposable Redis container bound to localhost, not a publicly exposed unprotected service.",
`# Start a disposable Redis 7.4 instance
docker run --rm --name learning-redis -p 127.0.0.1:6379:6379 redis:7.4
# In a second terminal:
docker exec -it learning-redis redis-cli
SET snip:link:abc https://example.com EX 60
GET snip:link:abc
TTL snip:link:abc
HSET snip:meta:abc owner alice hits 0
HINCRBY snip:meta:abc hits 1
SADD snip:tags:abc java backend java
SMEMBERS snip:tags:abc
SET snip:views:abc 0 EX 30
INCR snip:views:abc
DEL snip:link:abc
GET snip:link:abc
# Exit CLI; stop container afterwards with docker stop learning-redis`,
[PF("Redis starts empty","The server listens on loopback. No link key exists yet.",4,1,[[0,1,"connect"]],["CLIENT","redis-cli"],["REDIS","no keys"],["DB","authoritative links"]),
PF("Write a string with TTL","SET assigns URL and expiry atomically. The key may expire or be evicted later.",5,1,[[0,1,"SET EX"]],["CLIENT","write abc"],["REDIS","abc → URL; TTL 60s"],["DB","unchanged"]),
PF("Increment a separate counter","INCR returns 1 and the counter keeps its 30-second expiry.",13,1,[[0,1,"INCR"]],["CLIENT","view counter"],["REDIS","views = 1"],["DB","unchanged"]),
PF("Delete and observe a miss","DEL invalidates only that cache key. A subsequent GET has no string.",15,1,[[0,1,"GET"]],["CLIENT","result nil"],["REDIS","abc absent"],["DB","catalogue intact"])],
BQ("Which command writes a value with a 60-second expiry in one operation?","SET key value EX 60","SET key value then rely on default TTL","GET key EX 60","INCR key 60","SET with EX attaches a seconds-based TTL atomically."),
BQ("What does Redis TTL return for a key that exists with no expiration?","-1","-2","0 forever","The value's byte count","-1 means permanent until deletion/eviction; -2 means missing."),
["Explain Redis strings, hashes, sets and TTL to a new intern.","A string is one value, hash is a field map, set contains unique members. TTL controls expiration. All are networked server-side data; choose by query and mutation requirements."],
"Start a fresh local container and execute commands 5–15 one at a time. Predict values first. Compare TTL before and after INCR; set an unrelated short-lived key EX 3 and wait. Stop the container when finished.",
"GET returns URL; HINCRBY returns 1; SADD reports 2 newly inserted distinct members; INCR returns 1, counter TTL survives; deleted or expired GET returns nil.",
"Do not run unprotected Redis on a public interface. Do not make a cache the only storage of information the business cannot lose.","https://redis.io/docs/latest/develop/using-commands/keyspace/","workbench"),
BT("prod-cache-aside","Implement cache-aside in Snip","How does a redirect use Redis without trusting stale or rejected database changes?",
"Imagine a receptionist checks a nearby notebook before walking upstairs to the official record room. If the notebook is missing a name, she checks the record room and copies the answer. A correction is made in the official catalogue first; only after the correction succeeds should the notebook be changed. Otherwise the notebook could describe a correction that never actually happened.",
"Snip receives GET /abc. Redis has key snip:link:abc? If yes, parse the cached data and verify business expiry. If no, query PostgreSQL, then store only an active committed destination with a bounded TTL. A failed create/update must never replace a good redirect destination in Redis.",
"Cache-aside means application code explicitly reads the cache, falls back to its database, and may populate Redis after a miss. The database owns the truth. Use Spring Data Redis StringRedisTemplate with a predictable key prefix. Store only public redirect data in this lab. On updates, delete the affected key after a successful commit; Spring's transactional event listener AFTER_COMMIT is one mechanism. Cache duration must not exceed business link expiry. If Redis is unavailable, a read may fall back to DB under a bounded timeout and controlled load; log and count the fallback. A failed database transaction must not emit cache changes.",
"Deleting after commit fixes a major rollback risk but is not strict coherence: a reader can fetch old DB data before commit and populate the cache after invalidation. Use a versioned cache policy with consistency checks or avoid caching paths needing strict read-after-write. A crash between commit and invalidation leaves stale entries until TTL; reliable outbox/CDC can improve invalidation delivery. TTL with jitter, per-key request coalescing, and carefully bounded fallback help when hot keys expire together. Never cache a uniqueness-conflicting candidate before PostgreSQL has accepted it. A cache miss is not the same as a 404; a Redis error is not the same as no mapping.",
`// Spring Boot 3.5: spring-boot-starter-data-redis, web and JPA
// spring.data.redis.host=localhost ; port=6379
// SnipLinkRepo.findActiveDestination(code) returns null on absence
String redirectTarget(String code) {
    String key = "snip:link:" + code;
    try {
        String hit = redis.opsForValue().get(key);
        if (hit != null) return hit; // lab assumes non-expiring links
    } catch (DataAccessException unavailable) { /* metric + fallback */ }
    String target = repo.findActiveDestination(code);
    if (target == null) return null;
    try {
        redis.opsForValue().set(key, target, Duration.ofSeconds(60));
    } catch (DataAccessException unavailable) { /* metric */ }
    return target;
}
@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void invalidate(LinkChanged change) {
    redis.delete("snip:link:" + change.code());
}
// LinkChanged must be published inside successful update transaction;
// real expiry requires TTL capped by remaining validity.`,
[PF("First request misses","App checks Redis, receives nil, then queries the authoritative DB.",7,1,[[0,1,"GET"],[0,2,"lookup on miss"]],["APP","GET /abc"],["REDIS","abc absent"],["POSTGRES","abc → URL A"]),
PF("Fill only a valid mapping","The committed mapping is returned and stored for at most 60s in this non-expiring-link demo.",13,1,[[2,0,"URL A"],[0,1,"SET EX"]],["APP","returns URL A"],["REDIS","abc → URL A"],["POSTGRES","URL A"]),
PF("Next request hits cache","App returns the cached destination without a database query in this happy path.",8,1,[[0,1,"GET"],[1,0,"URL A"]],["APP","redirect"],["REDIS","hit: URL A"],["POSTGRES","not queried"]),
PF("Successful DB update invalidates","Only after the DB commit does the transactional listener remove the old key; next miss reloads URL B.",18,2,[[0,2,"commit B"],[0,1,"DEL after commit"]],["APP","LinkChanged"],["REDIS","abc absent"],["POSTGRES","abc → URL B"])],
BQ("A destination update rolls back. What should happen to its existing cached redirect?","It must not be overwritten with the rejected destination","Cache the rejected destination anyway","Remove the database row","Disable transactions","Publish cache changes only following successful business commit."),
BQ("A cache-aside GET returns no value. What is the next step?","Query the source of truth","Immediately return 404 unconditionally","Create a random destination","Flush every Redis key","Redis absence alone does not tell whether the record exists."),
["Trace the cache-aside hit, miss, rollback and update cases.","Hit returns valid cached data. Miss loads committed DB state and may populate with bounded TTL. Failed update must not publish a cache mutation. Successful update invalidates after commit; races need explicit consistency policy."],
"Integrate the skeleton in a disposable Snip variant, define collaborators, imports and event publication, and create a non-expiring link. Record DB query counts for two reads. Update the link and deliberately roll back another update. Shut down Redis, test the fallback, and restore it.",
"Second read normally hits cache; after a commit and invalidation the next read loads the new URL; a rolled-back update never changes destination. Redis failure falls back without converting every request to 404. Concurrent update/read remains an explicit design test.",
"An AFTER_COMMIT listener by itself is not a durable outbox and cannot promise perfect agreement across crashes or races.","https://docs.spring.io/spring-data/redis/reference/redis/template.html","workbench"),
BT("prod-redis-atomic","Atomic Redis operations, rate limits and eviction","How can many application instances safely share a fast counter or short lease?",
"A school gives every student at most five tickets per minute. Two assistants using separate paper tally sheets may each hand out five tickets to the same student. Both assistants need one shared tally with a rule that increments safely even if both ask at the same time. A short lease is a temporary permission slip, not permanent ownership.",
"Snip might rate-limit link creation using a per-user counter per minute, or a queue worker might use a lease to reduce duplicate computation. Both services may run several Java instances, so a shared Redis operation can coordinate them without a per-process synchronized block.",
"Individual commands such as INCR are atomic on a Redis server. Doing INCR followed by EXPIRE in separate network requests has a crash window; a small Lua script may perform both on the first increment without interleaving other clients' commands. Use a time-bucket key with a fixed-window request limit; return the count and allow if count <= threshold. A simple lease uses SET key token NX PX duration and releases only if its random owner token still matches, through an atomic compare-and-delete script. Never use ordinary DEL without ownership verification. TTL is different from memory eviction: maxmemory and policies such as allkeys-lru or noeviction decide what happens under memory pressure.",
"A fixed window allows bursts around a boundary. A sliding window or token bucket can smooth traffic at additional complexity. Limit key cardinality, choose authenticated identity carefully, and decide fail-open/fail-closed for service outages and business harm. Lua script execution is atomic with respect to other clients but not a transactional rollback mechanism if it errors after a write; keep scripts short and validate inputs. A lease can expire while an old owner is still working; failover can lose locks. Use DB constraints, idempotency and fencing tokens checked by the protected resource for actual correctness. Test latency and evicted_keys; don't co-locate expendable cache entries and correctness-critical state under the same eviction assumptions.",
`# redis-cli: fixed bucket (this hard-coded bucket is for one lab)
EVAL "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n" 1 rl:alice:bucket123
# repeat same EVAL six times; app accepts counts 1–5 only
TTL rl:alice:bucket123
# Acquire a demo lease; in production token must be unique per attempt
SET lease:abc unique-owner-token NX PX 5000
SET lease:abc another-token NX PX 5000
# Owner release: the second token cannot remove the first token's lease
EVAL "if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) else return 0 end" 1 lease:abc another-token
EVAL "if redis.call('GET',KEYS[1])==ARGV[1] then return redis.call('DEL',KEYS[1]) else return 0 end" 1 lease:abc unique-owner-token
INFO stats
INFO memory`,
[PF("First shared tally","First INCR creates the key and sets a TTL inside one script.",2,1,[[0,1,"EVAL"],[2,1,"same key"]],["APP A","request 1"],["REDIS","count 1, TTL 60s"],["APP B","concurrent clients"]),
PF("Cross request limit","After six increments for this bucket the application rejects further requests under its rule.",3,0,[[0,1,"count?"],[1,0,"6"]],["APP A","reject > 5"],["REDIS","count 6"],["APP B","same user bucket"]),
PF("Lease held by unique token","SET NX succeeds only if the key does not exist. The other owner sees nil before expiry.",7,1,[[0,1,"NX token A"],[2,1,"NX token B"]],["WORKER A","owner A"],["REDIS","token A; TTL 5s"],["WORKER B","not acquired"]),
PF("Safe release checks ownership","A compare-and-delete script refuses token B. Token A can remove its own live lease.",10,1,[[2,1,"compare B"],[0,1,"compare A + DEL"]],["WORKER A","release only A"],["REDIS","absent after A"],["WORKER B","no right to release"])],
BQ("Why combine the first INCR and expiry in a Lua script?","Avoid a crash gap that leaves a permanent counter","To make Redis store data in PostgreSQL","To allow each app its own counter","To replace authorization","A single script prevents interleaving other commands and removes the two-command client crash window."),
BQ("What happens if a lease expires while worker A is still modifying the protected resource?","Worker B can acquire it; the resource needs its own correctness guard","Worker A automatically stops","Redis rolls back the worker's database transaction","The lease never expires","A lease does not cancel an old worker or fence it from external writes."),
["Describe Redis atomicity, TTL, eviction and lease limitations.","Commands execute atomically per server; scripts group operations. TTL governs expiry while eviction handles configured memory pressure. Fixed-window counters have boundary bursts; lease expiration and failover require independent correctness guards."],
"In your local disposable Redis, run the counter snippet repeatedly within 60s and check TTL. Acquire lease immediately, try the other token and attempt non-owner release before the five seconds pass (increase PX to 30000 for manual work). Review INFO stats and memory. No production settings changes.",
"Counts 1–6 are monotonic; counts >5 are rejected by app policy, key has TTL; second lease acquisition before expiry returns nil; non-owner release returns 0; owner release returns 1 if its lease still exists.",
"Do not claim that Redis leasing alone prevents duplicate external writes or that a key is guaranteed to remain until its TTL.","https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/","workbench")
]},
{title:"Kafka and event-driven services",desc:"Understand a durable log, run a basic event pipeline, then design recovery",topics:[
BT("prod-kafka-log","Kafka from zero: brokers, topics, partitions and offsets","How can independent applications learn that something happened without calling each other?",
"A classroom announcement board keeps a numbered history: Alice returned a book at position 0, Bob borrowed one at position 1. Students read the history at different speeds and keep track of their place. Unlike someone handing out a single paper and then throwing it away, this board keeps notices for a configured time so readers can catch up.",
"In Snip, a redirect request can return quickly while a separate analytics consumer learns about link clicks. A click event has an ID, short code, timestamp and limited non-sensitive details. Other applications could read the same event stream for aggregated analytics. A failed analytics consumer need not change the redirect path's business behavior.",
"A Kafka deployment runs brokers that host partitions of topics. A producer writes records with a key, value, timestamp and optional headers; a consumer fetches records. A partition is an ordered append-only log, and its offset identifies that position within that partition. Offsets are not global sequence numbers. Partition keys help route related events together; the usual key-to-partition mapping can change if partition count changes. Replication maintains leader/follower copies across brokers in suitable deployments; a single broker lab does not demonstrate redundancy. Retention or compaction policies remove eligible records, not successful consumer reads.",
"Ordering is per partition, not across an entire topic. The partition count constrains consumer group parallelism and determines routing distribution; hot keys can create skew. Replication factor, min.insync.replicas and producer acknowledgements trade throughput and availability for durability. An event stream is useful where replay or many independent downstream consumers matter, but not every small app needs Kafka. Secure production clients with authentication/TLS and restrict topic permissions. Never include secrets or unnecessary personal data in events.",
`# Local-only Kafka, version-pinned learning broker
docker run -d --name learning-kafka -p 127.0.0.1:9092:9092 apache/kafka:4.0.0
# wait until startup; run in a terminal
docker exec learning-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic link-clicks --partitions 3 --replication-factor 1
docker exec learning-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic link-clicks
docker exec -it learning-kafka /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic link-clicks --property parse.key=true --property key.separator=:
# Type these in producer then exit with Ctrl+C:
abc:e1
xyz:e2
abc:e3
docker exec -it learning-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic link-clicks --from-beginning --property print.key=true --property print.partition=true --property print.offset=true
# Ctrl+C exits consumer; keep broker for later labs`,
[PF("A topic is split","A newly created link-clicks topic has three empty partitions, each with its own offsets.",4,1,[[0,1,"create"],[1,2,"describe"]],["PRODUCER","ready"],["TOPIC","p0 / p1 / p2"],["CONSUMER","no records yet"]),
PF("First click lands in one partition","Producer appends e1 for key abc. Illustrative partition assignment p1; actual assignment depends on partitioner.",8,1,[[0,1,"abc:e1"]],["PRODUCER","abc:e1"],["PARTITION 1","offset 0: e1"],["CONSUMER","can fetch"]),
PF("Same key usually stays together","With unchanged ordinary key partition routing, abc:e3 goes to the same partition after e1. Other keys may use other partitions.",10,1,[[0,1,"abc:e3"],[0,2,"xyz:e2"]],["PRODUCER","e2, e3"],["PARTITION 1","0:e1 · 1:e3"],["OTHER PARTITION","possibly 0:e2"]),
PF("Reading does not erase","Consumers can fetch retained records from the beginning independently; p1 maintains event append order.",11,2,[[1,2,"fetch"],[2,1,"next position"]],["PRODUCER","done"],["TOPIC","events retained"],["CONSUMER","p1: e1 → e3"])],
BQ("Kafka offset 7 identifies what?","A log position within one partition","The seventh event across every topic","A duration in milliseconds","A consumer group","Offsets are scoped to topic-partitions."),
BQ("Does successful consumption immediately delete the event for everyone?","No, retention and compaction policies determine eligible deletion","Yes, on every fetch","Only with two producers","Only if Java receives it","Consumers keep positions; they do not destructively read the log."),
["Define topic, partition, broker and offset, then explain ordering.","Brokers host replicated topic-partitions. Topics group streams; each partition is an ordered log. An offset is a position within that partition. Kafka has no general global ordering across partitions."],
"Run the local broker, create three partitions, produce abc:e1, xyz:e2, abc:e3, and print partition and offset from the consumer. Inspect the actual assignment. Repeat a fresh --from-beginning consumer; compare outputs before stopping it.",
"Topic describes three partitions with replication factor 1. Three records are read in partition order; the two abc keys should normally share a partition with unchanged routing. Across partitions, output interleaving may differ.",
"A single-broker development setup has no broker-failure redundancy. Its CLI example is intentionally not a production deployment.","https://kafka.apache.org/40/documentation/","workbench"),
BT("prod-kafka-groups","Consumer groups, offsets and rebalancing","Why do two workers sometimes receive different events and sometimes both receive the same events?",
"Picture three checkout lanes with numbered task lists. Two assistants employed by the same team split the lanes so they don't both work the same queue. A separate audit team reads the full lists independently. If one checkout assistant goes home, the other assistant takes the unassigned lanes and resumes from the team’s saved progress.",
"One Snip analytics group may have two replicas calculating view totals. A second fraud detection group (separate group ID) wants to examine those same clicks. The analytics workers share partitions within their group, while fraud detection has its own offsets and assignment.",
"A consumer group coordinates one active assignee per partition within that group, in normal stable group assignment. A worker can own many partitions; if there are more workers than partitions, some are idle. A committed offset represents the next read position per group and partition. If a worker leaves or a new worker arrives, partition assignments may change in a rebalance. The replacement starts from committed offsets, subject to retention and reset behavior. Process before offset commit to permit retry; committing before business effects risks loss. Kafka records may be delivered more than once as processing and commits are separate.",
"Consumer lag estimates log-end position minus committed offset, but lag is not itself latency and may be affected by committed batch progress. A long processing operation can exceed max.poll.interval.ms and trigger reassignment. Tune max.poll.records, polling and processing strategy; never blindly raise timeouts. If parallel processing inside a partition, commit only offsets that cover fully completed prior records. A poison event should not block an entire partition indefinitely. Operations need lag, processing time, errors, retry count and rebalances. Exactly-once in Kafka's transactional record workflows is not blanket exactly-once for database/email side effects.",
`# Use Part 15's link-clicks topic. Open terminal A:
docker exec -it learning-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic link-clicks --group analytics-lab --from-beginning
# Terminal B: same group ID
docker exec -it learning-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic link-clicks --group analytics-lab --from-beginning
# Terminal C: independent group ID
docker exec -it learning-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic link-clicks --group audit-lab --from-beginning
# After sending fresh events with both analytics workers connected:
docker exec learning-kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group analytics-lab
# Stop one analytics consumer and repeat describe after rebalance.
# Produce fresh messages to exercise assigned partitions.`,
[PF("One group member reads all","Analytics A owns three partition assignments after initial join.",2,2,[[1,2,"p0,p1,p2"]],["PRODUCER","clicks"],["BROKER","p0 / p1 / p2"],["ANALYTICS A","all partitions"]),
PF("Same group divides work","B joins analytics. The coordinator reassigns partitions; allocation shown is illustrative.",4,2,[[0,2,"p0,p1"],[0,3,"p2"]],["BROKER","3 partitions"],["GROUP","analytics-lab"],["A","owns p0,p1"],["B","owns p2"]),
PF("Second group sees same stream","Audit separately receives assigned partitions and keeps its own offsets.",6,3,[[0,2,"analytics"],[0,3,"audit"]],["BROKER","3 logs"],["PRODUCER","new click"],["ANALYTICS","shared offsets"],["AUDIT","independent offsets"]),
PF("Failure resumes committed position","B leaves. Its partition can move to A, which resumes at saved group offset and may see uncommitted records again.",9,2,[[0,2,"p0,p1,p2"],[1,2,"resume offset"]],["BROKER","partition p2"],["GROUP STATE","next committed"],["A","takes p2"],["B","left"])],
BQ("A topic has three partitions and five healthy members of the same group. How many can have nonempty assignments at once?","At most three","Five always","One only","Fifteen","One partition can have at most one active assignee in that group."),
BQ("Can two independent consumer groups read the same retained record?","Yes, each maintains its own progress","No, the first group destroys it","Only if they share a group ID","No, the broker limits it to one group","Independent group IDs track independent offsets."),
["Explain what a rebalance is and why duplicate processing can occur.","Assignment changes as members come/go. A replacement reads starting from the saved committed position. If a previous member completed effects but did not commit the offset, it can see the record again."],
"Open the three group consumers. Wait for assignments, produce new records with several keys. Explain why the group output may be uneven. Run describe before/after stopping one analytics consumer and identify the position and lag columns.",
"A and B divide the partitions once stable; audit receives independently. After one analytics worker leaves, its assignments transfer. Previously consumed/committed events may not reappear without an explicit reset or fresh group.",
"FROM-BEGINNING only changes the initial offset where an applicable committed position is absent; it does not forcibly rewind an existing group.","https://kafka.apache.org/documentation/#consumerconfigs","workbench"),
BT("prod-spring-kafka","Spring Kafka laboratory: publish and consume a click event","How do producer, broker and Java listener fit into a runnable application?",
"Suppose the librarian drops a stamped card into a shared tray and a separate worker reads it later. The librarian does not call the worker every time. In Spring, KafkaTemplate is the object sending the card; a listener method is the worker's entry point.",
"Implement a disposable Java 17 / Spring Boot 3.5 application next to Snip. A POST request creates a small event string for a click, publishes with the short code as key, and returns after broker acknowledgement for this demonstration. A listener in group analytics-lab-java logs each event without changing redirect behavior.",
"Create a Maven Java 17 project with Spring Web and Spring for Apache Kafka from Initializr; use Boot's managed groupId org.springframework.kafka, artifactId spring-kafka dependency, without hand-picking incompatible versions. Tell the app the local bootstrap server and explicitly configure string producer/consumer serializers. KafkaTemplate.send returns a CompletableFuture in modern Spring Kafka; completion indicates its send succeeded or failed according to configuration. A @KafkaListener method is invoked by a configured listener container. The snippet uses a bounded future.get only to demonstrate acknowledgement; don't place synchronous Kafka acknowledgement on a latency-critical redirect path without design justification.",
"Actual event contracts should use a structured versioned schema and unique event ID; never encode raw personal data or secrets in logs. Producer acknowledgements are not proof of downstream processing. Handle send exceptions and interruptions appropriately; a timeout can leave publication outcome ambiguous. In production a database state change and Kafka write form a dual-write problem: transactional outbox is one solution, not a thread trying each action in sequence. Choose producer durability settings and retry strategy; set a sensible consumer error handler, track lag and avoid logging payloads indiscriminately.",
`// application.properties: spring.kafka.bootstrap-servers=localhost:9092
// spring.kafka.consumer.auto-offset-reset=earliest
// Spring Boot 3.5 manages Spring Kafka 3.x; use String serializers/deserializers
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.web.bind.annotation.*;
import org.springframework.stereotype.Component;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
@RestController
class ClickPublisher {
    private final KafkaTemplate<String,String> kafka;
    ClickPublisher(KafkaTemplate<String,String> kafka) { this.kafka = kafka; }
    @PostMapping("/click/{code}")
    String publish(@PathVariable String code) throws Exception {
        String id = UUID.randomUUID().toString();
        kafka.send("link-clicks", code, id + "|" + code).get(5, TimeUnit.SECONDS);
        return id;
    }
}
@Component
class ClickConsumer {
    @KafkaListener(topics = "link-clicks", groupId = "analytics-lab-java")
    public void onClick(String payload) {
        System.out.println("Demo click: " + payload);
    }
}`,
[PF("HTTP call builds an event","The controller makes an event ID and associates the link code with the record key.",16,0,[[0,1,"prepare"]],["CONTROLLER","id=c1; key=abc"],["KAFKA TEMPLATE","record"],["BROKER","link-clicks"]),
PF("Publish and acknowledge","This lab waits up to 5 seconds for the producer's send result; no acknowledgement means ambiguous/error outcome, not assured delivery.",17,2,[[0,1,"send()"],[1,2,"produce"],[2,1,"ack"]],["CONTROLLER","pending"],["TEMPLATE","future"],["BROKER","appended c1"]),
PF("Independent consumer receives","Listener container polls and dispatches to onClick after assignment.",23,2,[[0,1,"fetch"],[1,2,"dispatch"]],["BROKER","record c1"],["CONTAINER","poll"],["LISTENER","onClick(c1)"]),
PF("Observe and process","For the lab, listener logs the event; real processing must manage transactional effects and offsets.",25,2,[[0,1,"event"],[1,2,"log"]],["BROKER","retained c1"],["LISTENER","processed c1"],["APP LOG","Demo click: …"])],
BQ("Does KafkaTemplate.send completion mean a listener finished its business action?","No, producer send and consumer effects are separate","Yes, every consumer has finished","Only for string keys","Only if the HTTP request returns 200","A producer result reports the send, not downstream processing."),
BQ("When a send times out, what can be true?","The broker may have accepted the record even though the app did not observe success","The broker always deleted the topic","The event definitely never reached the broker","The HTTP request becomes a DB transaction","Failure to observe the acknowledgement can be ambiguous."),
["Trace a Spring Kafka event from POST request to listener.","Build keyed serialized record, send through KafkaTemplate, broker appends and acknowledges, consumer group polls assigned partition, Spring listener receives value, effects and offset commits follow separate rules."],
"Create the local project and topic; add the shown classes under the application's package. In application.properties add spring.kafka.producer.key-serializer=org.apache.kafka.common.serialization.StringSerializer, spring.kafka.producer.value-serializer=org.apache.kafka.common.serialization.StringSerializer, spring.kafka.consumer.key-deserializer=org.apache.kafka.common.serialization.StringDeserializer, and spring.kafka.consumer.value-deserializer=org.apache.kafka.common.serialization.StringDeserializer, plus bootstrap/offset properties. Run Maven wrapper, send curl -X POST http://localhost:8080/click/abc (curl.exe on Windows if needed), and check returned ID and console. Stop Kafka for one request; restore and test again.",
"A UUID is returned after the broker accepts the send; the listener eventually logs the event. Prior console-test strings may also appear with earliest reset. With stopped broker the request fails or times out rather than claiming success.",
"This is a learning endpoint with synchronous acknowledgement and no authentication or schema validation; it is not a production click ingestion design.","https://docs.spring.io/spring-kafka/reference/kafka/sending-messages.html","workbench"),
BT("prod-event-reliability","Delivery guarantees, idempotency, outbox and dead-letter handling","How do we avoid a repeated event charging or counting twice when failures happen?",
"Imagine making a photo of a receipt, then trying to write the same purchase into your expense book. The internet goes down halfway through and the receipt arrives again. The receipt has its own number; your expense book can ask whether that number has already been recorded. Then it ignores duplicates rather than counting every delivery as a new purchase.",
"A Snip click event e1 should increment a link's aggregate once, even if an analytics worker crashes after committing the database update but before committing its Kafka offset. A link-created event should also not disappear if the API commits a new link and then crashes before publishing the event.",
"At-most-once can lose work if progress is acknowledged before effects finish. At-least-once permits retry and therefore duplicates. Make effects idempotent: in PostgreSQL use a processed_events table with event_id as primary key and INSERT ON CONFLICT DO NOTHING in the same database transaction as the counter UPDATE. Check the insert count, apply effect only for a successful first insert, and commit before Kafka progress is acknowledged. For DB-to-Kafka changes, write an outbox row and the business change in the same transaction; an independent relay publishes pending rows and tracks delivery. A relay can crash after send but before marking sent, so consumers still need deduplication. Bounded retry handles transient faults; quarantine poison records to a dead-letter topic with an alert and safe replay workflow.",
"Kafka transactions can atomically publish records and commit consumed offsets within supported Kafka workflows; they do not automatically make a separate database, email or HTTP action exactly-once. Treat event IDs, schema versions, business idempotency keys and source event identity as contracts. Dedup records need retention aligned to possible replay horizons. A publish retry can return success despite a previous ambiguous send. For production, outbox ordering, relay recovery, claim coordination, backpressure and DLQ redrive ownership all need testing. Never put secrets/full private payload into dead-letter logs, and do not silently drop records if dead-letter publishing itself fails.",
`-- PostgreSQL lab: run setup in disposable database
CREATE TABLE processed_events(id text PRIMARY KEY);
CREATE TABLE link_stats(code text PRIMARY KEY, clicks bigint NOT NULL);
INSERT INTO link_stats VALUES ('abc',0);
-- Worker operation for event e1 (one transaction)
BEGIN;
WITH first_seen AS (
  INSERT INTO processed_events VALUES ('e1')
  ON CONFLICT DO NOTHING RETURNING id
)
UPDATE link_stats SET clicks=clicks+1
WHERE code='abc' AND EXISTS (SELECT 1 FROM first_seen);
COMMIT;
SELECT * FROM link_stats;
-- Repeat BEGIN ... COMMIT unchanged to simulate redelivery
-- In real worker: if link_stats row is unexpectedly missing, rollback.
-- Offset acknowledgement only after database commit.`,
[PF("First delivery","Consumer receives event e1 and attempts registration guarded by the primary key.",7,1,[[0,1,"event e1"],[1,2,"INSERT"]],["KAFKA","event e1"],["WORKER","transaction begins"],["POSTGRES","no e1; clicks=0"]),
PF("Commit registration and effect together","e1 register succeeds, effect increments under the same transaction, commit makes both durable.",13,2,[[0,1,"process"],[1,2,"COMMIT"]],["KAFKA","e1 uncommitted offset"],["WORKER","first_seen=true"],["POSTGRES","e1 exists; clicks=1"]),
PF("Crash before offset commit","Broker may deliver e1 again when another worker resumes. Database effect remains.",15,0,[[0,1,"redeliver e1"]],["KAFKA","e1 again"],["WORKER","new attempt"],["POSTGRES","clicks=1"]),
PF("Duplicate does not apply effect","ON CONFLICT returns no inserted row, WHERE EXISTS false, no extra increment.",11,2,[[0,1,"e1"],[1,2,"insert conflict"]],["KAFKA","retry accepted"],["WORKER","first_seen empty"],["POSTGRES","clicks remains 1"])],
BQ("A worker commits a DB increment and crashes before offset commit. Which protection prevents double increment on retry?","A unique event ID recorded atomically with the increment","Generating a fresh event ID each retry","Committing offset before DB update","Increasing Kafka partitions","Atomic registration and effect make the duplicate harmless."),
BQ("What does the transactional outbox solve?","Atomic persistence of a business change and a publishable event in one DB transaction","Automatic exactly-once writes across arbitrary remote systems","Eliminating all Kafka consumers","Never needing cleanup","The relay publishes later; duplicates remain possible."),
["Explain why at-least-once delivery requires idempotent effects and how an outbox helps.","Retries can re-deliver records. Apply a unique-event decision and effect together. Persist business state and outbox within one DB transaction; relay retries and consumers deduplicate."],
"Create the tables. Execute the e1 transaction twice, then modify both references to e2 and execute once. Test a rollback before commit; inspect both tables. Draw an outbox table with event_id, payload and published_at. Describe crash before publish, after publish and before marking published.",
"After e1 twice clicks=1, after e2 clicks=2. The rollback changes neither processed_events nor stats. Outbox relay retry does not imply one broker record; each event ID has one business effect when dedup and effect share a transaction.",
"Never commit a dedup marker in one transaction and the business effect in another; a crash between them can cause permanent loss.","https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html","workbench")
]},
{title:"Team delivery and production practice",desc:"Turn engineering concepts into testable changes, review and safe releases",topics:[
BT("prod-observe","Redis and Kafka troubleshooting with evidence","How do you debug a slow redirect or stale analytics without guessing?",
"If school lunch suddenly takes twenty minutes, blaming the cook without looking is a bad plan. Find the first place work piles up: orders waiting to be taken, food not ready, or payments moving slowly. An engineer checks individual stages instead of immediately restarting everything.",
"Snip shows the redirect p95 latency increased; click analytics is behind. The API log has a request ID, Redis operations report hit/miss/errors, a DB timer reports query time, Kafka lag rises or falls independently. Use separate timelines because the redirect and analytics paths have different symptoms.",
"Begin with user impact and time window. Compare latency distributions and error rates with previous periods. Measure cache hit rate from application counters, Redis command latency/errors/memory/evictions, database query latency and connection saturation. Kafka group describe exposes offsets and lag; track processing rate, failed events, retries/dead-letter counts and rebalance frequency alongside it. Correlate a sample request trace across app, Redis and DB; an event ID can correlate publish and consume logs. Observe from a read-only permission where possible. Collect one piece of evidence, form a hypothesis, propose a reversible test and compare the result.",
"A cache hit ratio can improve while tail latency worsens if slow misses become very expensive. Lag growth may reflect publisher bursts rather than consumer failure: compare incoming and completed rates. Avoid KEYS * or massive payload inspection on production Redis; use bounded diagnostic tools subject to access policy. Slow log captures command execution time, not full end-to-end network latency; do not confuse it with request time. Monitor saturation rather than relying only on averages. Test locally with disposable data, and production mitigation needs authorization and rollback. Never restart a broker or delete consumer offsets as an unreviewed first diagnostic.",
`# Read-only checks against LOCAL lab services
docker exec learning-redis redis-cli INFO stats
docker exec learning-redis redis-cli INFO memory
docker exec learning-redis redis-cli SLOWLOG GET 5
docker exec learning-kafka /opt/kafka/bin/kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group analytics-lab-java
# Client-side sample (real service should report histograms)
curl -s -o /dev/null -w "%{http_code} %{time_total}\\n" http://localhost:8080/abc
# Compare app logs, cache counters, DB timer and consumer lag.
# Windows: use curl.exe; redirect endpoint must be running.
# Record a timestamp, observed symptom, hypothesis and next test.`,
[PF("Start with symptom","Compare redirect response time and success rate with a baseline; analytics lag is a separate question.",7,0,[[0,1,"redirect"],[0,2,"publish path"]],["API","p95 changed"],["REDIS/DB","lookup path"],["KAFKA","lag changed?"]),
PF("Check cache and database","Hit/miss and eviction counters suggest a cache problem only when combined with DB timing and app errors.",2,1,[[0,1,"hits / misses"],[0,2,"query timer"]],["API","request traces"],["REDIS","errors/evictions"],["DATABASE","query latency"]),
PF("Check processing rate","Compare Kafka end and committed positions. Growing lag is a signal, not a diagnosis.",5,2,[[0,1,"produce rate"],[1,2,"consume rate"]],["PUBLISHER","incoming clicks"],["BROKER","log end"],["CONSUMER","committed progress"]),
PF("Test one explanation","Document evidence, reproduce with lab traffic and verify the fix against baseline.",10,2,[[0,1,"hypothesis"],[1,2,"test / compare"]],["BASELINE","known healthy"],["EXPERIMENT","one change"],["RESULT","measure again"])],
BQ("A consumer group lag grows rapidly. What should you check first?","Incoming rate, processing rate, errors and rebalances together","Delete all offsets","Assume exactly one sensor failed","Immediately restart every broker","Lag alone does not locate the cause."),
BQ("Redis SLOWLOG execution duration tells you what?","Server-side command execution time for sampled slow commands","Full browser-to-database latency","Every network wait and queue in the app","Kafka consumer group lag","End-to-end latency also includes network and app scheduling/processing."),
["Explain a diagnosis sequence for latency or lag.","Define user impact, compare baseline and trends, break the request path into stages, correlate samples and metrics, test one plausible hypothesis, mitigate reversibly and verify; avoid destructive fixes without authorization."],
"Collect the listed metrics against disposable local services. Stop the listener only (not Kafka), send several events, describe group lag, start listener and measure catch-up. Separately run redirect requests before/after shutting down local Redis with fallback. Note time and evidence, then restore all services.",
"Kafka lag can rise while the consumer is stopped and fall after recovery; redirect may slow during Redis failure while DB remains reachable. Record actual observed results rather than assuming exact timings.",
"Do not treat diagnostic commands or a single metric as proof of a fault; do not run invasive production commands without authorization.","https://redis.io/docs/latest/commands/slowlog-get/","workbench"),
BT("prod-sdlc","Software development lifecycle from issue to verified feature","What really happens between being assigned a task and delivering it to users?",
"Building a bicycle starts with deciding what it needs to do, sketching the design, assembling it, checking brakes and steering, and only then giving it to the rider. If something breaks afterward, you repair it. Writing code is one part of a bigger process that includes understanding problems and protecting users from defects.",
"A product manager asks Snip to support link expiration. The team agrees who can set expiry, what happens at exact expiration, how legacy links work and how to measure success. As a capstone, take this process through a real Snip change integrating Redis cache-aside and Kafka-backed analytics. The engineer designs a DB migration, API change, cache behavior and test cases. A reviewed change is deployed with a rollback/forward-fix plan and monitored after release.",
"SDLC describes a lifecycle, not a single mandatory waterfall sequence. Clarify and discover requirements and acceptance criteria; design interfaces, persistence, risks and failure behavior; implement small understandable changes; verify with automated tests and review; release through a reproducible pipeline; monitor, support and evolve. Requirements may change as feedback arrives. Record an issue with a concrete behavior and testable acceptance criteria, link pull requests to it, and update API/schema docs where required. Include nonfunctional requirements such as access control, observability, latency and backward compatibility. Definition of done is a shared quality bar; it is not identical to one feature's acceptance criteria.",
"Large changes may require an RFC/ADR, migration plan, data validation, phased rollout and compatibility windows. Database schema changes that must support old and new service instances need careful expansion/backfill/contraction; destructive rollbacks may be unsafe. Keep secrets out of issue and Git history. Choose testing layers based on risk: fast unit tests, real database/Redis/Kafka integration as appropriate, and targeted acceptance tests. A passing CI proves that specified checks passed, not that all risks disappear. Track deployment health and ownership for incidents; learning continues after release.",
`# Local branch in a disposable practice repository
git switch -c feature/link-expiry
# Issue: expire a link at or after expiresAt (UTC)
# Acceptance: before expiry returns redirect, at/after expiry returns 404
# Acceptance: legacy null expiresAt continues to work
# Design: DB migration, Java service boundary, cache TTL <= remaining validity
# Implement change and write tests for boundary and legacy records.
./mvnw test
git status
git diff
git add src
git commit -m "Enforce redirect expiration with boundary tests"
# Open a pull request on your practice GitHub repo only after review
# CI, human review, explicit rollout plan and post-deploy verification`,
[PF("Requirement becomes testable","Issue defines behavior including time boundary and unaffected legacy links.",4,0,[[0,1,"clarify"],[1,2,"agree tests"]],["ISSUE","why + acceptance"],["DESIGN","expiry semantics"],["TEST PLAN","before/at/after"]),
PF("Design before implementation","Consider schema, code and Redis entry validity together before introducing expiry.",6,1,[[0,1,"requirements"],[1,2,"implementation"]],["ISSUE","UTC boundary"],["DESIGN","DB + Java + TTL"],["CODE","small change"]),
PF("Evidence before merge","Run tests, review diff and commit only intended code; CI and human review are separate checks.",11,1,[[0,1,"test"],[1,2,"review"]],["BRANCH","expiry code"],["CI","boundary tests"],["PR","reviewable diff"]),
PF("Release and learn","Release an identified artifact, verify real behavior and metrics, record feedback/rollback criteria.",13,2,[[0,1,"deploy"],[1,2,"observe"]],["ARTIFACT","versioned build"],["RELEASE","controlled rollout"],["OBSERVE","behavior + feedback"])],
BQ("Which acceptance criterion is strongest?","At or after expiresAt UTC the redirect returns 404; null expiry remains active","Add expiry feature ASAP","Make code perfect","Change three files","A behavior at an explicit boundary is independently testable."),
BQ("Does a passing CI run replace release planning?","No, compatibility, rollout and verification risks still need review","Yes, if all tests are green","Only if branch has one commit","Always skip production monitoring","CI is evidence of checks, not a guarantee."),
["Walk through SDLC for one Spring Boot feature.","Clarify requirements and risks, design interfaces/schema, implement and test, review and integrate, release safely, observe live behavior, improve. Steps can repeat as feedback arrives."],
"Write a link-expiry issue for your existing Snip or a practice repo. Include acceptance criteria, migration order, rollout, review and monitoring. Capstone: use PostgreSQL authority, Redis TTL/invalidation and a versioned keyed click event with stable event ID. Implement DB uniqueness, expiry, cache-after-commit discipline, a Kafka consumer with atomic deduplication and analytics freshness. Build 8 failure tests: duplicate alias, rollback, expiry boundary, Redis down/evicted, Kafka outage or ambiguous send, consumer pause, duplicate event, delayed invalidation. Preserve correct redirect semantics, bound cache fallback and decide whether click capture must be durable. Produce a one-page ADR, failure matrix, CI evidence and reviewed PR draft; no production modifications. If not yet ready, finish the prior Redis/Kafka lessons first.",
"A teammate can implement from your issue, verify boundaries, explain migration compatibility and monitor after release. Capstone evidence includes stable redirect on local Redis outage, correct DB alias/expiry semantics, unchanged count on duplicate event, visible analytics delay, reproducible tests, versioned release plan and documented limits. Single-broker local tests do not prove production availability.",
"Do not confuse coding with the entire job; do not claim production resilience from a single-broker local demo. This integration assignment requires your own local application, schema and fixtures, not a paste-ready project.","https://docs.github.com/en/get-started/using-github/github-flow","workbench"),
BT("prod-agile","Agile, Scrum and Kanban for an engineering team","What do sprints, stories, stand-ups, reviews and workflow boards mean in actual work?",
"Think of a group science project. Instead of spending six months without showing anyone, the group arranges small experiments, shows results, receives feedback and changes its plan. A workflow board helps people see where each task is, rather than simply making everyone busy.",
"Your first Cognizant development project may use a work tracker and regular team coordination. A feature ticket could have acceptance criteria and a priority. You pick work considering the team's plan, share blockers, submit a PR and let another engineer review. Not every team uses Scrum, and the same company can use varied methods.",
"Agile promotes delivering valuable working increments and adapting using feedback. Scrum is one specific framework: a self-managing Scrum Team includes Product Owner, Scrum Master and Developers. Its Sprints are fixed-length events of one month or less; Sprint Planning establishes why, what and how; Daily Scrum lets Developers inspect progress toward Sprint Goal and adapt their plan; Sprint Review inspects outcome with stakeholders; Retrospective improves quality and effectiveness. Product Backlog orders work toward Product Goal, Sprint Backlog is the Developers' plan with Sprint Goal, Increment must meet Definition of Done. Kanban emphasizes visualizing flow, limiting work in progress and improving flow; it can work alongside Scrum.",
"Story points are optional estimation techniques, not units of time or individual productivity scores. Velocity is a team's historical planning signal if it chooses to use it, not a cross-team performance ranking. Flow metrics such as WIP, throughput, cycle time and work item age can reveal bottlenecks. A Daily Scrum is not a status report demanded by a manager. A Sprint Review is not an approval gate required before release: release can happen earlier when appropriate. A stakeholder request may lead to backlog refinement; adapt plans without undermining the Sprint Goal. Surface dependencies, risks and blocked items early rather than concealing them.",
`# Example task flow, not a mandatory Scrum board
Product Goal: reliable redirect expiration
Sprint Goal: reject expired links safely
Ready:    [SNP-21 expiry behavior, SNP-22 cache TTL]
Doing:    [SNP-21]
Review:   []
Done:     []
# WIP policy: max 2 items in Doing + Review
Developers inspect progress toward Sprint Goal
# move SNP-21 after implementation and tests
Doing:    []
Review:   [SNP-21]
# after review + Definition of Done met
Done:     [SNP-21]
Sprint Review: demonstrate actual increment and get feedback
Retrospective: identify one improvement and next experiment`,
[PF("Make work visible","The team chooses a Sprint Goal and a plan; the product backlog still contains further opportunities.",3,0,[[0,1,"choose items"],[1,2,"goal"]],["BACKLOG","SNP-21 · SNP-22"],["SPRINT PLAN","expiry goal"],["TEAM","shared focus"]),
PF("Work in progress","One item in Doing; WIP policy limits too many partially completed tasks.",5,1,[[0,1,"pull"]],["READY","SNP-22"],["DOING","SNP-21"],["REVIEW","empty"]),
PF("Review and finish","Move to Done only when the shared quality criteria are met, not merely when coding ends.",13,2,[[0,1,"tests + PR"],[1,2,"DoD met"]],["DOING","empty"],["REVIEW","SNP-21"],["DONE","SNP-21"]),
PF("Inspect outcome and adapt","Review inspects increment with stakeholders; retrospective targets process improvement.",15,2,[[0,1,"inspect product"],[1,2,"adapt"]],["INCREMENT","working expiry"],["REVIEW","feedback"],["RETRO","one improvement"])],
BQ("What is the primary purpose of Daily Scrum?","Developers inspect progress toward the Sprint Goal and adapt their plan","Manager scores individual hours","Only Product Owner assigns all tasks","Approve all releases","It is a short inspect-and-adapt event for Developers."),
BQ("Can an Increment be released before the Sprint Review?","Yes, releases can occur when appropriate; Review is not an approval gate","No, release is forbidden before review","Only if no tests were run","Only if one developer works alone","An Increment must meet the Definition of Done; review is inspection and adaptation."),
["Explain Agile versus Scrum versus Kanban.","Agile emphasizes feedback and value. Scrum gives accountabilities, timeboxed events, artifacts and commitments. Kanban focuses on flow, WIP and continuous improvement. Teams can combine approaches."],
"Run a miniature one-week learning sprint for Snip. Define Product/Sprint Goal, 3 concrete items, WIP limit and Definition of Done. Simulate a blocker and review; write what you change, what feedback the demo reveals and one retrospective action.",
"Each task has acceptance criteria and a visible owner/plan; WIP limit exposes bottleneck, Done requires shared quality checks. The review captures product feedback and retrospective identifies a process experiment.",
"Don't confuse ceremonies or story points with actual value delivered. Not every Agile team uses Scrum.","https://scrumguides.org/scrum-guide.html","workbench")
]}
]);
