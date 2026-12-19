Object.assign(deepNotes,{
 "prod-redis-keys": {
  memory:"A shared whiteboard: key is the label, value is the note, TTL is the erase timer.",
  important:"TTL -1 means a present key has no expiry; TTL -2 means the key is absent. A plain SET overwrite can remove an existing TTL.",
  tip:"Practice SET key value EX 5, TTL, GET, INCR, then compare behavior when overwriting with SET. Observe instead of guessing.",
  avoid:"Don't use an expendable Redis cache as sole storage for durable mappings or expose an unauthenticated Redis server publicly.",
  debug:"A counter was initialized with expiration but Redis now reports TTL -1. The service uses SET counter newValue on every change. What broke?",
  fix:"Plain SET replaces the value and clears its previous TTL. Use INCR for an integer increment, or an explicit expiration / KEEPTTL when the intended operation is overwrite. Test key expiry and fallback."
 },
 "prod-cache-aside": {
  memory:"Check notebook, check catalogue, refill notebook. Correct the official catalogue before erasing the note.",
  important:"Post-commit invalidation prevents rejected transactions polluting the cache, but races and invalidation delivery failures still exist.",
  tip:"In Snip, test a conflicting alias while the valid alias is already cached; verify PostgreSQL and redirect both retain the valid destination.",
  avoid:"Don't rely on cache-aside without further consistency controls for authorization or revocation paths requiring immediate authoritative correctness.",
  debug:"An existing abc redirect changes after a failed duplicate-code creation. The service did redis.set before saveAndFlush and DB commit. Why is the old link now broken?",
  fix:"Allocate/validate the final code and enforce authoritative DB uniqueness. Never update cache until the DB commit succeeds. On a successful write invalidate after commit, handle invalidation failure, and address concurrent stale-fill races with bounded TTL or stronger coherence."
 },
 "prod-redis-atomic": {
  memory:"One shared tally, and a lease is a temporary permission slip—not everlasting ownership.",
  important:"Redis Lua executes atomically with respect to other commands, but script execution errors do not roll back prior writes. Expiring a lease does not stop its old owner.",
  tip:"Repeat two request increments and inspect TTL. Use a unique token and an atomic compare-before-delete to avoid deleting a newer holder's lease.",
  avoid:"Don't use a simple lease alone for correctness-critical external modifications; enforce resource-side invariants or fencing.",
  debug:"Worker A acquires a 5s lease, pauses 7s, B gets the lease, and A calls DEL lease. Why can two workers now overlap?",
  fix:"A's lease expired and plain DEL removed B's current lease. Use unique tokens and atomically compare then delete. Also use fencing/transactional constraints or idempotent effects at the actual protected resource."
 },
 "prod-kafka-log": {
  memory:"Kafka is a collection of numbered classroom announcement boards; each partition has its own numbering.",
  important:"Ordering is per partition. Acknowledged consumption doesn't immediately erase records; retention and compaction have their own rules.",
  tip:"Print partition/key/offset for two equal keys and a different one using a local producer and consumer, then replay with a fresh consumer group.",
  avoid:"Don't add Kafka to a small synchronous feature purely to use trendy technology; account for broker management, contracts and failure modes.",
  debug:"An analytics job sorts all events using only offsets and then treats them as globally ordered. Different partitions both contain offset 7. What should change?",
  fix:"Identify each record with topic, partition and offset. Preserve per-entity order by appropriate stable key routing and design explicit ordering/version policy for across-partition work. Offsets alone are not global order or business timestamp."
 },
 "prod-kafka-groups": {
  memory:"Teams share checkout lanes; each team owns its own bookmarks.",
  important:"Within one stable consumer group a partition has at most one active assignee. A crash before offset commit can cause replay even if external effects succeeded.",
  tip:"Start two consumers in one group and one in another. Describe the same group before/after stopping a member and observe assignment and positions.",
  avoid:"Don't scale consumer instances far above partition count expecting throughput to increase without bound.",
  debug:"The team scaled analytics from 4 to 10 healthy consumers on a four-partition topic. Six workers are idle and the manager thinks they crashed. Explain the evidence.",
  fix:"Each partition can be actively assigned to one member per group. The maximum useful concurrent assignees on that topic is four. Inspect assignment/lag; only repartition after considering key routing, ordering and workload."
 },
 "prod-spring-kafka": {
  memory:"KafkaTemplate puts a stamped card onto a tray; listener picks up cards and acts later.",
  important:"Producer send acknowledgement is separate from downstream completion; a timeout may be ambiguous about whether the record reached Kafka.",
  tip:"Keep event IDs stable across retries; with a test topic, compare HTTP result, broker retention and listener log independently.",
  avoid:"Don't require an analytics listener's completion on a critical redirect endpoint unless that is genuinely the business requirement.",
  debug:"The POST timed out, but the click event appears in the listener log. A developer says retry with a new UUID because the first publish surely failed.",
  fix:"The send result may have been unobserved despite broker acceptance. Retrying with a new event identity risks a duplicate business effect. Preserve logical event identity and implement idempotent effects plus a defined send/recovery policy."
 },
 "prod-event-reliability": {
  memory:"Stamp the receipt with its number and count it in the same operation; second delivery is not a second purchase.",
  important:"Kafka transactions can coordinate Kafka effects/offsets, not arbitrary external effects. DB dedup marker and effect need a shared transaction.",
  tip:"Force failure after DB commit before acknowledging progress: redeliver the same event ID and verify exactly one increment in the intended DB transaction.",
  avoid:"Don't drop a poison event silently or commit a marker separately from the business effect.",
  debug:"A consumer inserts e1 into processed_events, commits, then its counter update throws. On retry, INSERT conflicts so it skips the counter. How is data lost?",
  fix:"The dedup gate and effect were not one atomic unit. Insert event ID and increment in the same database transaction, rolling both back on any failure. Commit consumer progress after successful DB commit."
 },
 "prod-observe": {
  memory:"Find the lunch-line stage that is slow; don't blame the entire school kitchen.",
  important:"Kafka lag measures offset distance, not exact event age; Redis SLOWLOG is command execution duration, not HTTP latency.",
  tip:"Use a timestamped table with user symptom, metric evidence, hypothesis, one reversible test and result. Compare before/after rather than reading a dashboard once.",
  avoid:"Don't delete consumer offsets, flush caches, inspect sensitive payloads or restart shared brokers as a first diagnostic.",
  debug:"Redirect p95 doubles, Redis cache hit ratio stays high, and one teammate immediately blames Kafka. What would you inspect first?",
  fix:"Redirect is a distinct path. Compare hit/miss/timeout latency distributions and DB query/pool timing, correlate slow request traces and resource saturation. Check Kafka metrics separately unless redirect actually waits for publication."
 },
 "prod-sdlc": {
  memory:"A bicycle needs requirements, design, safe assembly, brakes tested, delivery and servicing.",
  important:"CI green means given checks passed; release compatibility, review, data migration and monitoring still require reasoning.",
  tip:"Write a concrete boundary test before code: before expiresAt -> redirect, equal or after -> not found, null expiry -> unchanged.",
  avoid:"Don't publish a production change until you have reviewed risks, verified the actual tests and obtained appropriate authorization.",
  debug:"A schema migration drops the old link URL field before every instance is upgraded; rolling deployment produces HTTP 500 on old app instances. What is wrong?",
  fix:"Old and new schema consumers coexist during deployment. Plan an expand-backfill-switch-contract migration preserving previous interfaces until rollout and verified migration finish; define a recovery plan and integration checks."
 },
 "prod-agile": {
  memory:"Ship a small science experiment, show the result, learn and adjust the plan.",
  important:"Sprint Review inspects product outcome, Retrospective improves effectiveness, and Daily Scrum adapts Developers' plan toward the Sprint Goal.",
  tip:"Track a one-week Snip mini-sprint with one measurable goal, a strict WIP limit and one retrospective action you can actually verify.",
  avoid:"Don't use individual story points or cross-team velocity ranks as productivity scores; they can incentivize gaming rather than value.",
  debug:"Everyone on a team starts two tickets. Ten items are In Progress, nothing is Done and management wants more standups. What change could help?",
  fix:"Visualize the blocked stages, reduce WIP, collaborate to finish existing items, inspect cycle age/blockers and adapt the plan. Use the next review/retrospective to assess actual flow improvements, not ceremony count."
 }
});
