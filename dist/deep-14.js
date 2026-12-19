Object.assign(deepNotes,{
"j14-memory":{
memory:"Volatile = see the latest coordinated signal; atomic = complete one update indivisibly; lock = protect a whole agreement. Ask which promise the operation needs.",
important:"A happens-before relationship is a formal ordering and visibility guarantee, not a claim that every read always fetches directly from physical RAM. Safe publication and invariant protection are separate duties.",
tip:"Draw two read/modify/write timelines for count++ before choosing a solution. For single-variable counters use the appropriate atomic operation; for several related fields define a shared invariant and synchronize as one unit.",
avoid:"Do not select volatile alone for compound updates or separate AtomicInteger fields for multi-field transactional invariants.",
debug:"A request counter is volatile int. Two worker threads increment it one million times each; the final count varies and is less than expected. A colleague suggests adding Thread.sleep between increments. Diagnose and fix it.",
fix:"The increment is read, then add, then write; volatile does not make that sequence indivisible. Replace it with AtomicInteger.incrementAndGet or synchronize every read/write with the same lock, join both workers before reading, and add a repeatable concurrency test. Sleeping only changes scheduling."
},
"j14-locks":{
memory:"Ask: which lock, which invariant, which order, which release? Treat acquiring a lock like borrowing a key: always return it in finally.",
important:"One JVM's monitor or ReentrantLock protects cooperating threads of that JVM only. Use a transactional persistence boundary for a business invariant that spans service replicas.",
tip:"Document stable ordering of locks by unique account ID, use finally after each successful acquisition, and avoid network waits within a critical section.",
avoid:"Avoid multiple granular locks if correctness can be expressed more simply by one lock. Avoid holding locks while waiting for unrelated remote work.",
debug:"Two transfers each lock the source account and then the destination account; concurrent A→B and B→A hang. A thread dump shows each thread owning one account lock and waiting for the other.",
fix:"Acquire account locks in one stable global order regardless of transfer direction and release in reverse order. For a same-account operation define a no-op or handle it explicitly. Verify with concurrent opposite-direction tests; for cross-process transfers enforce database transactions instead."
},
"j14-executors":{
memory:"Pool = how many work now; queue = how many wait; rejection = what happens when both are full; shutdown = how work ends.",
important:"The Future only represents a task result; caller timeout and actual task interruption/cancellation are separate. Define task resource cleanup and interruption behavior explicitly.",
tip:"Instrument queue delay separately from execution time, and test overload with blocked tasks and a bounded queue before deploying. Catch rejection at a boundary that can return a clear response.",
avoid:"Avoid unbounded work queues, blocking wait on child jobs submitted to the same exhausted pool, and allocating a fresh unbounded executor for every HTTP request.",
debug:"A fixed pool with one worker runs a parent job that submits a child job to the same executor and calls child.get(). The parent never finishes, although CPU usage is low.",
fix:"The parent holds the only available worker while waiting for work that can never start. Perform the child operation directly, compose asynchronously without holding a worker, or design a justified independent execution resource. Add task deadlines and cancellation. Increasing worker count alone merely moves the risk."
},
"j14-futures":{
memory:"Apply maps one value. Compose chains one future. Combine merges two. Handle observes both outcomes; exceptionally handles failure.",
important:"Non-async continuations are not guaranteed to run on a new thread. An async stage without a supplied executor may use the shared common pool. Neither a future timeout nor cancellation automatically aborts all external work.",
tip:"Sketch dependencies first, start independent calls together, and define a deadline and fallback policy for every required input. Provide blocking I/O with an appropriate execution strategy.",
avoid:"Avoid blocking event-loop threads with join, accidental nested asynchronous stages, unbounded fan-out, and exception recovery that disguises a failed business transaction.",
debug:"A future uses thenApply(id -> fetchUserAsync(id)). Later code treats the result as a User and cannot compile because it is CompletableFuture<CompletableFuture<User>>.",
fix:"Use thenCompose(id -> fetchUserAsync(id)) to flatten the dependent asynchronous result. Preserve the underlying failure contract, propagate deadline handling, and avoid retrieving the result by blocking on the nested futures inside a scarce worker."
},
"j14-concurrent-collections":{
memory:"Concurrent collection = safe documented operations, not safe arbitrary combinations. One key/update? merge. One bounded mailbox? BlockingQueue. One resource permit? Semaphore.",
important:"ConcurrentHashMap forbids null keys and values. Weakly consistent iteration is not a point-in-time snapshot, and map-wide size observations can change during traversal.",
tip:"Use atomic per-key operations for counters and caches; keep callbacks short, test overload on bounded queues, and always release acquired permits in finally.",
avoid:"Avoid check-then-act sequences on a concurrent map, large frequent copies with CopyOnWriteArrayList, and using size() followed by a mutation to enforce strict limits.",
debug:"A ConcurrentHashMap counter uses getOrDefault(k,0), adds one, then put(k,newCount). The map doesn't corrupt, but endpoint counts are underreported.",
fix:"Replace the compound sequence with merge(k,1,Integer::sum) or compute; another thread could interleave between get and put. For very hot approximate counters consider a documented adder strategy. Test concurrent increments and read the final total after joining."
},
"j14-virtual-threads":{
memory:"Cheap waiting, not cheap computing. Virtual thread = task; carrier = platform worker; semaphore = scarce-resource gate.",
important:"Java 21 finalizes virtual threads; pinning behavior is version-specific. When blocked in a synchronized region or certain native operations on JDK 21, a virtual thread cannot unmount. Later JDK changes should be checked separately.",
tip:"Add an explicit connection timeout and use a bounded pool or semaphore for the downstream API. Measure p95 latency, throughput and errors under a representative workload rather than measuring Thread creation alone.",
avoid:"Avoid virtual-thread pools used as a cap on expensive resources, and do not expect more virtual threads to help already saturated CPU-only algorithms.",
debug:"After switching a Java 21 API to virtual thread per request, database timeouts increased. It now sends ten times as many simultaneous queries to a fixed 20-connection pool.",
fix:"The thread model removed one bottleneck but not downstream capacity; finite connections now produce long waits. Add admission limits, request/query deadlines and overload handling; measure pool wait time. Keep virtual-thread-per-task if justified, limiting the scarce resource explicitly."
},
"j14-java17":{
memory:"Records = values; sealed = known direct alternatives; instanceof pattern = match and bind.",
important:"Records were finalized in Java 16 and sealed types in Java 17. Record fields are final but referenced mutable objects remain mutable. Consider defensive copies and validation.",
tip:"Test equals/hashCode and defensive ownership of data components. Build using javac --release 17 or corresponding Maven configuration when deployment requires Java 17 compatibility.",
avoid:"Avoid using records as a blanket replacement for mutable entities with identity and lifecycle. Do not seal a hierarchy whose contract explicitly requires third-party extension.",
debug:"record Book(String title, List<String> tags) is placed in a HashSet. A caller still holds the tags list and adds a new tag; lookup becomes unreliable.",
fix:"Hash-based collection keys need stable equality/hashCode-relevant state. Copy tags using List.copyOf(tags) in a compact record constructor and ensure elements themselves are immutable or defensively owned. Do not mutate a value used as a key."
},
"j14-java21":{
memory:"Sealed chooses a finite domain; switch chooses a case; record pattern unpacks its data; case null decides what missing means.",
important:"Pattern switch and record patterns are final in Java 21, not final Java 17. Sequenced collections standardize encounter-order first/last and reverse-view operations; encounter order doesn't mean sorted.",
tip:"Use javac --release 21, make null handling explicit where meaningful, and include specific cases before more general dominant patterns. Test how adding a permitted subtype affects compilation.",
avoid:"Avoid type switches where standard polymorphism places behavior more cleanly inside extensible domain objects. Do not ship Java 21 code to a Java 17 runtime.",
debug:"A sealed Result gains Pending(String id), but a switch expression handles only Approved and Declined with no default. The compiler refuses to build.",
fix:"Add a meaningful case Pending(String id), plus any needed null behavior. Exhaustiveness is doing its job: do not silence the new business requirement with a meaningless default. Recompile all consumers and test the new variant."
},
"j14-debugging":{
memory:"Reproduce → observe → hypothesize → narrow → fix → regression test. Repeat with one intentional change rather than randomly editing code.",
important:"A stack trace is evidence of where a call failed; the original cause may appear in a nested cause chain. Debuggers and watch expressions can perturb timing or even change state if they evaluate mutating methods.",
tip:"Start with the smallest failing input; set a conditional breakpoint at the first relevant application frame. Preserve useful structured context and correlation IDs while excluding sensitive values.",
avoid:"Avoid catching all exceptions and blindly returning success, dumping secrets or full request bodies into logs, and pausing a live service with a debugger without approval.",
debug:"An API's broad catch(Exception) returns 200 with an empty array for every failure. Users see missing data and logs contain only 'Error'. Why is the real problem hidden?",
fix:"Narrow exception handling to defined cases, return appropriate error statuses and a safe correlation ID, and log the relevant failure context and cause with redaction. Reproduce the original request and test expected success and each failure boundary."
},
"j14-jvm-diagnostics":{
memory:"Thread dump = who is waiting or running now. Heap dump = what objects are still reachable. JFR = what happened over time.",
important:"Heap dumps may include credentials, tokens or personal data and can pause or consume substantial storage. Restrict them to a disposable JVM or carefully authorized environments with secure handling.",
tip:"Gather lightweight metrics first. Compare repeated thread snapshots; collect a small JFR recording under a representative workload; make one justified change and compare p95, errors, throughput and resource usage.",
avoid:"Avoid triggering expensive diagnostics on production without impact analysis, and do not conclude memory leak or deadlock from a single arbitrary sample.",
debug:"A server's heap usage rises from 500 MB to 1.5 GB before GC and falls near 500 MB afterward. Someone proposes doubling the heap because this looks like a leak.",
fix:"A sawtooth pattern can be ordinary allocation followed by collection. Compare post-GC occupancy over time and workload. Investigate retained object/reference growth only if evidence supports it; use an appropriately controlled JFR recording or authorized heap analysis. Do not change memory limits blindly."
}
});
