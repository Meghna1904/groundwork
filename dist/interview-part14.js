iqLessonBank(14,`
@j14-memory
How does the Java Memory Model define concurrency correctness?¦It constrains observable shared-memory reads and writes using program order, synchronization actions and happens-before relations, not a requirement to flush every CPU cache on each access.
What is a data race under Java's memory model?¦Conflicting accesses to the same variable by different threads, at least one a write, without happens-before ordering between those accesses.
How can a volatile flag safely publish prior writes?¦Ordinary writes before a volatile write become visible through the happens-before chain to a thread that subsequently reads that volatile field and then reads the published data.
Why is count++ unsafe even when int reads and writes are individually atomic?¦Increment consists of reading, calculating and writing; overlapping increments can read the same old value and drop one update.
What does AtomicInteger.compareAndSet expect?¦It atomically tests whether the current value equals the expected one and sets a new value only if so; it reports success or failure.
What visibility guarantee does a successful Thread.join provide?¦Actions of the joined thread happen-before the joining thread's actions after the successful join.
How does Thread.start contribute to safe publication?¦Actions preceding the start call happen-before actions in the started thread, so state initialized before start is visible to that worker.
What is a safe way to publish a constructed immutable object?¦Construct it without leaking this, then share it via appropriate synchronization such as a volatile reference, class initialization, a lock or a concurrent collection.
What distinguishes a volatile reference from a thread-safe referent?¦Volatile provides ordering and visibility for reference accesses, not automatic mutual exclusion for mutable methods or fields inside the referred object.
When can LongAdder outperform AtomicLong?¦Under substantial update contention it can spread increments across internal cells; sum is not an atomic snapshot during concurrent mutation.
Why can't two atomic counters guarantee an invariant such as a+b=100?¦Each update protects only one variable; another thread can observe the interval between them unless the combined state is coordinated.
What does a failed compare-and-set tell the calling thread?¦The atomic update did not occur because the observed value did not match the expected one at that attempt; the caller may re-read and retry according to its algorithm.
How can the ABA problem affect optimistic reference updates?¦A location can change from A to B and back to A, deceiving a CAS into treating it as unchanged; stamped references can include a version.
What distinction matters between final field semantics and an object leaking from its constructor?¦Correct construction gives special visibility guarantees for final fields after discovery of the object; publishing this prematurely can undermine those guarantees.
Why is testing an unsynchronized counter once not proof that it is safe?¦One execution may avoid problematic schedules; correctness must follow from synchronization guarantees across all permitted schedules.
@j14-locks
How does ReentrantLock differ from intrinsic monitor locking?¦Both support reentrancy and mutual exclusion; ReentrantLock additionally supports explicit unlock, interruptible or timed acquisition and conditions.
What is reentrancy in a Java lock?¦A thread already holding the lock can acquire it again; the lock is released fully only when its acquisition count returns to zero.
Why should code call unlock in finally?¦After successful acquisition, exceptional paths and early returns must release the lock to avoid indefinite blocking of other callers.
How does global lock ordering prevent circular wait?¦All code acquires distinct locks in one consistent total order; waiting dependencies cannot form a cycle progressing strictly upward.
How do deadlock, livelock and starvation differ?¦Deadlock is cyclic blocking, livelock is activity without progress, and starvation is indefinite denial of progress to a particular task while others progress.
What does tryLock with a timeout provide?¦A bounded wait for lock acquisition, after which the thread can choose a fallback or fail; it does not guarantee eventual success.
Why should the predicate around Condition.await be checked in a loop?¦Wakeups can be spurious or the predicate may become false again before reacquiring the lock.
Why can a fair lock have lower throughput?¦Fairness favors waiting acquisition requests and can add scheduling/context-switch overhead; fairness does not guarantee fair OS thread scheduling.
What do you gain from using separate locks for unrelated invariants?¦They can improve concurrency by permitting independent operations simultaneously, at the cost of more complex coordination and potential ordering bugs.
How would you debug a suspected intrinsic-monitor deadlock in a local JVM?¦Collect a thread dump and inspect stacks, owned monitors and blockers for a cyclic dependency instead of relying on logs alone.
Why does changing lock objects between methods defeat mutual exclusion?¦Protection requires competing calls to acquire the same intended lock; distinct monitors do not serialize each other.
What risk arises when holding a local lock across a slow HTTP call?¦The external latency makes the critical section long, blocks unrelated competing operations, and can increase tail latency or enable deadlock if callbacks acquire locks.
How would you choose a ReentrantReadWriteLock instead of one exclusive lock?¦Consider it for a genuinely read-heavy workload where concurrent readers help and contention measurements justify it; writers still require exclusivity and complexity rises.
Why would a Spring singleton's ReentrantLock fail to protect an invariant across two deployed service instances?¦Each process has its own object and lock; a transactional database or distributed coordination with appropriate failure semantics must enforce cross-instance invariants.
What makes lockInterruptibly useful in a cancellable workflow?¦A waiting thread can respond to interruption while trying to acquire the lock, enabling cooperative cancellation.
@j14-executors
What are the responsibilities of ExecutorService beyond starting threads manually?¦It abstracts task submission, scheduling policy, result handles, controlled lifecycle and resource management.
When should you use Callable instead of Runnable?¦Use Callable when the task returns a value or may throw a checked exception; Runnable represents a void operation.
What does Future.get report when its task threw an exception?¦It throws ExecutionException with the task failure as its cause, rather than silently returning a result.
What happens if a ThreadPoolExecutor's core threads are busy, queue is full, and maximum pool size is reached?¦Its RejectedExecutionHandler is invoked, which may throw, run in caller or take another configured action.
Does Future.cancel(true) guarantee a running task stops immediately?¦No. It requests interruption where applicable; the task must take part in cooperative cancellation and may not respond promptly.
How do shutdown and shutdownNow differ?¦shutdown rejects new work but permits accepted tasks to finish; shutdownNow attempts to stop running tasks, halts processing waiting tasks and returns those that never began.
Why might Executors.newFixedThreadPool cause excessive memory use under overload?¦It uses an unbounded work queue by default, so sustained submission faster than processing can accumulate tasks.
How can a task submitted to its own single-thread pool cause an indefinite wait?¦The sole worker submits a second task then waits for it; the nested task cannot run until that worker returns.
What does ThreadPoolExecutor.AbortPolicy do?¦Rejected tasks cause RejectedExecutionException, signaling overload explicitly to the caller.
How would you choose an initial pool size for CPU-heavy jobs?¦Estimate from available CPU capacity and measured work; excess CPU workers may add contention and context switches rather than improve throughput.
Why does CallerRunsPolicy sometimes provide a form of backpressure?¦The submitting thread runs rejected work when the executor is active, slowing further submissions; appropriateness depends on what that thread must do.
Why are queue wait time and task execution time separate metrics?¦Queue wait captures overload before work begins; execution time captures processing duration, so their sum better explains user latency.
What is an ExecutorCompletionService useful for?¦It provides completed Future results in completion order, allowing processing of fast tasks without waiting on earlier slower submissions.
How can you make a task respond correctly when InterruptedException is caught and cannot be propagated?¦Restore the interrupt flag with Thread.currentThread().interrupt(), finish or clean up promptly according to contract.
What does a rejected background task mean for API acknowledgment design?¦Do not report success for work the system did not accept; either return a clear retry/overload response or persist the task durably before acknowledging.
@j14-futures
How do supplyAsync and runAsync differ?¦supplyAsync obtains a value from a Supplier; runAsync runs a Runnable and produces a CompletableFuture<Void>.
Why is thenCompose preferable to thenApply when the next operation returns a future?¦It flattens the resulting asynchronous stage instead of creating a nested future.
When would you use thenCombine?¦When the next computation needs successful outcomes from two separate futures, often started independently.
What does allOf return and how do you get constituent values?¦It returns a CompletableFuture<Void> that tracks group completion; access each original future after successful completion to obtain its result.
How does handle differ from exceptionally?¦handle can transform success or failure; exceptionally is invoked for failure recovery while successful outcomes pass through.
What is the difference between CompletableFuture.join and get on exceptional completion?¦join normally throws unchecked CompletionException; get uses checked ExecutionException and also reports interruption with InterruptedException.
Why might non-async thenApply unexpectedly run on an I/O completion thread?¦A non-async dependent action may run in the thread completing the prior future or another thread invoking a completion method; it is not assigned a guaranteed separate executor.
Which executor typically runs async CompletableFuture stages without an explicit executor?¦The common ForkJoinPool, except documented circumstances such as insufficient common-pool parallelism.
Why avoid heavy blocking remote calls in the common pool?¦They can occupy workers intended for compute tasks and interfere with other users of the shared pool.
Does orTimeout automatically interrupt a remote operation?¦No. It completes the relevant future exceptionally; underlying client work needs explicit timeout and cooperative cancellation support.
What does whenComplete help with compared to a recovery handler?¦It observes success/failure for effects such as metrics or logging while ordinarily preserving the outcome; if its action fails it can affect the stage.
How would you combine price and inventory futures while allowing an inventory fallback?¦Apply an explicitly authorized recovery to the inventory stage and then combine; preserve failures if a fallback violates the contract.
Why should asynchronous workflows preserve operation or request IDs?¦Completion work may run on different threads, so explicit context propagation links logs and traces to the original request.
What is the difference between complete and completeExceptionally?¦They attempt to set a not-yet-completed future to a value or exception, respectively, and return whether that call succeeded.
Why can unbounded fan-out of asynchronous futures be harmful?¦It can exceed connection pools, overload downstream services, grow memory use and push latency up even without creating platform threads per call.
@j14-concurrent-collections
Why isn't ConcurrentHashMap.get followed by put an atomic increment?¦The map operations are individually synchronized according to their contract, but another writer can interleave between them; use merge or compute.
What happens if you use a null key or value in ConcurrentHashMap?¦Null keys and values are not supported; insertion throws NullPointerException.
Can ConcurrentHashMap iterators throw ConcurrentModificationException when another thread updates the map?¦They are weakly consistent and are designed not to throw that exception due to concurrent updates; they are not a frozen snapshot.
What is a BlockingQueue used for?¦It connects producers and consumers with thread-safe enqueue/dequeue operations and optional waiting for capacity or data.
How do put and offer with a timeout differ?¦put waits for available capacity indefinitely unless interrupted, while timed offer reports failure after the specified wait if capacity remains unavailable.
What guarantee does CountDownLatch provide after await returns successfully?¦Prior actions in threads before calling countDown happen-before actions after a successful await associated with the countdown.
How does CountDownLatch differ from CyclicBarrier?¦The latch releases waiters once its count reaches zero and cannot reset; the barrier allows participants to rendezvous at successive phases.
Why might a CopyOnWriteArrayList be suitable for a listener registry?¦Iterators see snapshots and reads are cheap; rare updates can afford copying the backing array.
How can Semaphore limit concurrent calls to a payment provider?¦Acquire a permit before a call and release it in finally after successful acquisition; permit count caps simultaneous protected work within that scope.
Why doesn't a concurrent collection make mutable values stored in it safe to mutate?¦It governs collection operations, not external object's methods or multi-object invariants.
What happens when a periodic ScheduledExecutorService task throws uncaught RuntimeException?¦Further planned executions of that periodic task are suppressed and its future records failure.
What is the difference between scheduleAtFixedRate and scheduleWithFixedDelay?¦Fixed rate targets successive planned start times; fixed delay waits a prescribed interval after each execution completes.
How would you check for overload on a bounded job queue?¦Measure depth, wait duration, rejection rate and consumption rate; choose explicit timed offer or rejection handling rather than spinning.
Why should a computeIfAbsent mapping function avoid remote calls or recursive map updates?¦A lengthy or problematic callback can block competing updates to the affected region, fail or risk invalid recursion; keep it short and side-effect-conscious.
When does a snapshot-oriented concurrent list become an inefficient choice?¦When writes are frequent or lists large, copying on each mutation can dominate memory and CPU.
@j14-virtual-threads
Which JDK release finalized virtual threads?¦Java 21, via JEP 444; they were previewed in earlier releases.
How does a virtual thread differ from a platform thread?¦The Java runtime schedules virtual threads onto carrier platform threads, whereas platform threads are tied to OS thread scheduling.
Which workload benefits most from virtual threads?¦High-concurrency tasks with substantial blocking or waiting, provided downstream resources are appropriately bounded.
What does unmounting a virtual thread mean?¦The virtual thread suspends execution and releases its carrier for another virtual thread; it can later resume on a carrier.
Why aren't virtual threads typically pooled to cap CPU or database demand?¦Use one per task, limiting expensive external resources with a separate semaphore, connection pool or admission limit.
How do you start an explicitly virtual thread in Java 21?¦Thread.ofVirtual().start(task), or submit a task to Executors.newVirtualThreadPerTaskExecutor().
Does a virtual thread make shared mutable objects inherently safe?¦No. The normal Java Memory Model and synchronization requirements still apply.
What is carrier pinning in Java 21?¦A virtual thread blocks while unable to unmount from its carrier, for example in a synchronized region or some native calls, limiting available carriers.
How should you check whether a task is executing as a virtual thread?¦Thread.currentThread().isVirtual() in Java 21.
Why can excessive ThreadLocal state be costly with virtual threads?¦Per-thread values scale with the number of concurrent virtual threads; numerous large values can consume significant memory.
How can a database pool remain a bottleneck after replacing platform threads?¦Database connections and server capacity remain finite; more concurrent waiters don't create more useful database throughput.
Why is a benchmark of one simple sleeping task not evidence of higher throughput under real load?¦It ignores resource contention, downstream limits, CPU work, allocations and realistic latency distributions.
How can JDK 21 diagnose many virtual threads in a running process?¦Use an appropriate jcmd Thread.dump_to_file dump and JFR/metrics as needed; traditional stack dumps are more oriented to platform threads.
Are scoped values and structured concurrency final Java 21 features?¦No, they are preview features in JDK 21 and require preview flags; virtual threads are final.
How would you bound concurrent calls while preserving virtual thread per task?¦Keep a per-task executor and use a semaphore, bounded client pool or admission control around the scarce operation; define timeouts and overload behavior.
@j14-java17
What methods and fields are implied by declaring a Java record?¦Private final component fields, component accessors, a canonical constructor and component-based equals, hashCode and toString unless valid explicit implementations are supplied.
Are records always deeply immutable?¦No. Components are final references but referenced objects can be mutable; validate and defensively copy as needed.
What is a compact record constructor used for?¦Validating or normalizing component parameters before the compiler assigns fields, without repeating boilerplate component field assignments.
What does the sealed keyword restrict?¦Which direct classes/interfaces may extend or implement the marked type.
Which modifiers can a permitted direct subtype of a sealed class use?¦It must be final, sealed or non-sealed as appropriate; records are implicitly final.
What became permanent in Java 16 and is usable in Java 17?¦Records and pattern matching for instanceof, among other features.
How does instanceof pattern matching remove a manual cast?¦A successful type pattern binds the matched object to a typed variable with scope determined by control flow.
Can a record extend a regular custom superclass?¦No. It extends java.lang.Record and is implicitly final; it may implement interfaces.
What does a record accessor for component customerId look like by default?¦customerId(), not automatically getCustomerId().
How might a List component compromise a DTO intended to be immutable?¦Callers can modify the shared list unless its contents/structure are appropriately owned or defensively copied.
Why should record equals behavior with array components be checked carefully?¦Array equality is reference-based unless explicitly handled; records use component equality behavior, not automatic deep array comparisons.
Why might records not work well as standard Hibernate entities?¦They are final and have record construction and component semantics that conflict with common mutable entity and proxy requirements; DTO projections are a natural alternative.
How can a permitted non-sealed subtype affect a sealed hierarchy?¦It permits further descendants of that subtype, reopening that branch while the original direct subtype restriction remains.
What is flow scoping for pattern variables?¦The variable is usable where the compiler can establish that the type pattern matched, not necessarily throughout the enclosing block.
Why use javac --release 17 even when installed JDK is newer?¦It restricts compilation to the language, bytecode and relevant API surface of the target release to avoid accidental newer dependencies.
@j14-java21
What two pattern features became permanent in Java 21?¦Record patterns and pattern matching for switch, finalized by JEP 440 and JEP 441.
How does a record pattern unpack a typed record?¦It matches the record type and binds or matches each component using component patterns.
What does an exhaustive switch expression mean?¦The compiler can establish that all possible selector values required by exhaustiveness rules are handled, so every valid normal path yields an outcome.
How does sealed typing help a pattern-switch expression avoid a default?¦Known permitted alternatives can be covered explicitly so the compiler can prove exhaustiveness.
How do you make a type-pattern switch treat null as an ordinary business case?¦Include case null with an explicit appropriate action; otherwise null is generally rejected at runtime.
Why can a case Object o appearing before case String s fail compilation?¦The earlier general pattern dominates the later more specific pattern, making it unreachable under the applicable rules.
What does the when keyword do in a Java 21 guarded case?¦It adds a boolean condition to a matching pattern, so that case applies only when the pattern and guard succeed.
How does a record pattern differ from merely matching a record's type?¦A record pattern matches the shape and extracts component patterns directly; type matching alone binds the whole record.
What is a SequencedCollection introduced in Java 21?¦A collection with defined encounter order and standardized first/last and reversed-view operations.
Does SequencedMap mean keys are sorted?¦No. It defines encounter order, which may instead follow insertion, access or another implementation-defined ordering policy.
What should you remember about reversed on sequenced collections?¦It generally produces a reverse-order view, not an independent copy; supported changes may be reflected both ways.
Which Java 21 features are not final: string templates, virtual threads, or record patterns?¦String templates were preview in Java 21; virtual threads and record patterns were finalized.
How does adding a permitted result variant affect a previously exhaustive switch?¦Recompiling consumers can reveal missing coverage; binary evolution or separately compiled classes need care because assumptions can become inconsistent.
How can pattern switch and conventional polymorphism complement one another?¦Use patterns to process closed data variants and polymorphic methods for behavior that belongs naturally to extensible objects; choose by design.
Why is --enable-preview unnecessary for record patterns on JDK 21?¦They became permanent in that release; ordinary javac --release 21 can compile the feature.
@j14-debugging
What is the first step when a Java bug is reported?¦Reproduce the behavior from known inputs and expected versus actual results, ideally with a minimal failing test.
How do you interpret the first relevant application frame in a stack trace?¦It identifies a call location where an exception arose or propagated; inspect it with the actual cause chain and input.
What is the difference between stepping into, over and out of a call?¦Into follows the callee; over executes the statement without stepping inside; out resumes until returning to the caller.
What is a conditional breakpoint?¦A pause point activated only when a predicate evaluates true, reducing irrelevant stops in repeated code paths.
Why is a swallowed exception dangerous?¦It can hide failed operations and cause incorrect responses or corrupted invariants while making the cause difficult to diagnose.
What does a nested Caused by section help identify?¦A wrapped underlying exception; inspect the originating cause while retaining the calling context.
How do suppressed exceptions differ from primary causes?¦They can record secondary failures such as closing a resource when another exception already occurred; they are not necessarily the original cause.
How can an IDE watch expression make debugging misleading?¦An evaluated method might mutate state, consume a stream, trigger a lazy query or otherwise alter the observed execution.
Which cases should a regression test for division by zero include?¦The original invalid denominator, expected validation behavior, nearby valid inputs, and edge cases defined by requirements.
Why are trace or correlation IDs useful in concurrent logs?¦They link events from different threads or services to the same logical request despite interleaving.
What data should a developer avoid capturing in debug logs?¦Passwords, tokens, private keys, sensitive personal information and unrestricted request payloads; use minimal redacted context.
Why can stepping through a race condition make it disappear?¦The debugger alters scheduling and timing; use synchronization-based reproductions and evidence from controlled concurrent tests.
How should a production 500 response and server diagnostic log differ?¦Clients receive a safe error contract and correlation ID; authorized logs retain useful exception context without leaking private data.
What is a good response when an exception only occurs under peak load?¦Collect workload, timing and resource evidence, narrow the failure, build a representative load reproduction, and test a specific hypothesis.
How would you explain a bug fix to a reviewer?¦Describe the failing case, the retained invariant, the observed cause, minimal correction, tests demonstrating the repair and residual risks.
@j14-jvm-diagnostics
What problem does jcmd -l solve?¦It discovers accessible local JVM process identifiers and launch descriptors so diagnostics can be targeted correctly.
When would you take a Java thread dump?¦To inspect blocked or waiting requests, possible deadlocks, thread pool saturation or surprising active stacks.
What is an important difference between heap dump and class histogram?¦A heap dump captures objects and references for retention analysis; a histogram aggregates object counts and shallow bytes by class.
What does Java Flight Recorder provide that a single thread dump cannot?¦Time-correlated runtime event samples and activity over an interval, including execution, allocations, locks and GC.
Why should multiple thread snapshots be compared?¦One stack is momentary; repeated similar blocked or hot stack patterns support a diagnosis of sustained behavior.
What can RUNNABLE mean in a Java thread dump aside from executing application code now?¦A thread can be runnable at JVM level yet waiting in native operations or for OS scheduling.
How would you investigate high latency alongside low CPU and long database connection wait?¦Inspect thread stacks, pool utilization, queue latency and database timing to test whether connection contention is limiting completion.
Why might a rising heap graph alone not demonstrate a memory leak?¦Allocation and reclamation are normal; compare retained usage after appropriate GC and inspect reference paths under similar workload.
What does a retaining path in a heap analysis identify?¦A chain of references that keeps an object reachable from a GC root, useful for locating accidental long-lived retention.
Why can heap dumps be hazardous in a live production process?¦They may pause the process, consume storage and contain sensitive object contents; follow authorized diagnostic procedures.
What is a sensible local JFR workflow?¦Start a short recording with jcmd JFR.start, reproduce the workload, inspect the resulting file with jfr summary or JMC, then compare baseline.
How can queue latency and allocation profiles guide different optimization decisions?¦Queue latency supports capacity or contention analysis; allocation profiles show object creation hotspots and possible GC pressure.
What does p95 instead of average response time tell you?¦95% of observed requests have latency at or below that percentile; it exposes slower-tail behavior that the average can conceal.
Why should thread dump analysis of Java 21 virtual threads use an appropriate dump command?¦Legacy dumps are oriented toward platform threads and aren't designed to enumerate massive virtual-thread sets; Thread.dump_to_file offers a suitable representation.
How do you verify that a JVM tuning change actually improved the service?¦Compare controlled before/after workloads, throughput, error rates, latency percentiles, resource usage and correctness, not one favorable sample.
`);
