// Part 14: Advanced Java. Java 17 baseline; two labs explicitly use Java 21.
function J14F(title,note,line,active,items,edges){
 const f=BF(title,note,line,active,...items);
 const xy=items.length===4?[[220,125],[680,125],[220,350],[680,350]]:[[150,245],[450,245],[750,245]];
 f.workbench={type:"network",nodes:items.map(([label,detail],i)=>["j"+i,label,detail,xy[i][0],xy[i][1]]),edges:edges.map(([a,b,label])=>["j"+a,"j"+b,label]),focus:["j"+active]};
 return f;
}
const JMMREF="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html";
const JUCREF="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html";
const JL17REF="https://docs.oracle.com/en/java/javase/17/language/java-language-changes-release.html";
const JL21REF="https://docs.oracle.com/en/java/javase/21/language/java-language-changes-release.html";
backendPart(14,[
{title:"Shared state and synchronization",desc:"Understand precisely why concurrent programs can fail and how to make them correct",topics:[
BT("j14-memory","Java Memory Model, happens-before & atomics","If one thread changes a number, what guarantees that others see the right result?",
"Imagine two cashiers sharing a scoreboard with the number 10. Each reads 10, adds one, then writes 11. They both worked, but the board increased only once! The problem is that reading, adding, and writing are three actions, not one. Visibility means another cashier sees the updated value; atomicity means an operation cannot be observed half-finished. You need the right guarantee for the job, not just a faster cashier.",
"A web service counts successful requests. A plain counter can lose increments because request threads overlap. An AtomicInteger supplies an indivisible increment: every request contributes once. A separate volatile stop flag is useful when one thread asks a worker loop to finish, because the worker can observe the change.",
"The Java Memory Model defines which reads and writes are allowed across threads. A happens-before relationship establishes ordering and visibility: examples include program order within a thread, an unlock followed by a later lock on the same monitor, a volatile write followed by a subsequent read of that field, Thread.start and successful Thread.join. Volatile does not make count++ atomic. AtomicInteger.incrementAndGet atomically updates one integer, so two increments cannot overwrite each other. Immutable objects plus safe publication reduce shared-state risks.",
"Data races permit surprising observations because compilers and CPUs can reorder operations within the model. Reason from documented synchronization guarantees, not presumed cache behavior. A volatile reference does not make the referenced object's mutable fields thread-safe. CAS-based algorithms attempt an update only if the current value matches an expected value; retries are possible under contention. An atomic variable is insufficient for invariants spanning multiple fields. Bundle multi-field mutations behind one lock or use immutable snapshots with a coordinated atomic replacement.",
`import java.util.concurrent.atomic.AtomicInteger;
class CounterLab {
  public static void main(String[] args) throws InterruptedException {
    AtomicInteger count = new AtomicInteger();
    Runnable add = () -> {
      for (int i=0; i<100_000; i++)
        count.incrementAndGet();
    };
    Thread a = new Thread(add);
    Thread b = new Thread(add);
    a.start(); b.start();
    a.join(); b.join();
    System.out.println(count.get());
  }
}`,
[
J14F("Same starting value","The atomic counter starts at zero. Both threads receive a reference to the same object.",4,1,[["Thread A","Not started"],["AtomicInteger","0"],["Thread B","Not started"]],[[0,1,"shared reference"],[2,1,"shared reference"]]),
J14F("One update completes","An example schedule: A's increment completes first; count changes from 0 to 1.",7,0,[["Thread A","Increment completed"],["AtomicInteger","1"],["Thread B","Ready"]],[[0,1,"atomic +1"]]),
J14F("Second update completes","B increments the current value to 2; no lost update. Further interleavings may vary.",7,2,[["Thread A","Next iteration"],["AtomicInteger","2"],["Thread B","Increment completed"]],[[2,1,"atomic +1"]]),
J14F("Join establishes visibility","The main thread joins both workers. Only then does it print the completed count.",13,2,[["Thread A","100,000 updates"],["Thread B","100,000 updates"],["Main thread","200000"]],[[0,2,"join"],[1,2,"join"]])
],
BQ("What does volatile int count guarantee for count++?","Visibility and ordering of accesses, not atomic increment","Always atomic increment","Mutual exclusion","No visibility","The increment includes a read, calculation and write."),
BQ("Why join both threads before printing?","Wait for completion and establish visibility","Force the threads to run sequentially","Convert int to AtomicInteger","Clear the heap","A successful join synchronizes with termination."),
["Explain visibility versus atomicity using a lost update.","Visibility answers which write another thread can observe; atomicity answers whether an update can be split or overwritten by a competing update."],
"Compile CounterLab.java with Java 17, run repeatedly, then replace AtomicInteger and its operations with a shared static int and count++. Compare results without assuming a race must fail every time. Restore the atomic counter.",
"AtomicInteger version prints 200000 every run; plain counter may print less, and a lucky correct run is not proof of safety.","Volatile is not a universal replacement for locks or atomic read-modify-write operations.",JMMREF,"workbench"),
BT("j14-locks","Locks, conditions & deadlock prevention","How do several threads safely update related values without locking forever?",
"Two friends move money between two piggy banks. If both grab one piggy bank and refuse to release it until the other becomes available, they are stuck. A lock is permission to enter a protected area. Lock both piggy banks in the same order so one person can finish before the other starts. Always release acquired permission, even if something goes wrong.",
"A transfer service must not subtract from one account and then fail to credit the other while another operation observes the temporary state. Within one JVM, acquiring a single lock around both updates protects the invariant. In distributed deployments, the database transaction or another coordination mechanism must enforce cross-instance correctness.",
"A synchronized block acquires an object's monitor. ReentrantLock offers explicit acquisition and release plus timed or interruptible acquisition and Condition objects. Protect reads and writes with the same lock and release in finally. For multiple locks, assign a stable global order, then acquire in that order and release in reverse. Deadlock means cyclic waiting; starvation means a thread waits indefinitely while others continue; livelock means threads actively react without progress. Conditions require rechecking shared predicates in a loop because wakeups do not guarantee the predicate is true.",
"Keep critical sections short, avoid unrelated blocking I/O while holding locks, and prefer a simpler single lock when correctness outweighs throughput. ReentrantLock fairness can reduce barging but may decrease throughput. tryLock with timeout prevents waiting forever but requires recovery and can still cause starvation. Establish lock order across every code path; locking only part of an invariant does not make the invariant atomic. Local JVM locks cannot synchronize replicas or roll back database operations.",
`import java.util.concurrent.locks.ReentrantLock;
class Wallets {
  private final ReentrantLock lock = new ReentrantLock();
  private int a=100, b=50;
  boolean move(int cents) {
    if (cents <= 0) throw new IllegalArgumentException();
    lock.lock();
    try {
      if (a < cents) return false;
      a -= cents;
      b += cents;
      return true;
    } finally { lock.unlock(); }
  }
  int total() {
    lock.lock();
    try { return a+b; } finally { lock.unlock(); }
  }
}`,
[
J14F("Before transfer","Both balances belong to one Wallets instance. The invariant is total=150.",4,1,[["Wallet A","100"],["Transfer lock","Available"],["Wallet B","50"]],[[0,1,"protected"],[1,2,"protected"]]),
J14F("Acquire first","A move(30) call takes the lock. A concurrent total() cannot enter.",7,1,[["Wallet A","100"],["Transfer lock","Held by move"],["Wallet B","50"]],[[0,1,"protected"],[1,2,"protected"]]),
J14F("Tentative state","The debit briefly changes A to 70. No other protected operation can see this incomplete transfer.",10,0,[["Wallet A","70"],["Transfer lock","Held by move"],["Wallet B","50"]],[[0,1,"debit complete"],[1,2,"credit pending"]]),
J14F("Release after credit","Credit B to 80; the finally block releases the lock on success or failure.",13,2,[["Wallet A","70"],["Transfer lock","Released"],["Wallet B","80"]],[[0,1,"total=150"],[1,2,"total=150"]])
],
BQ("Where should unlock normally go after successful lock acquisition?","finally block","After return","In catch only","Before all shared writes","finally executes for normally returning and throwing paths."),
BQ("What reduces deadlock risk with two distinct locks?","Consistent global lock ordering","Reverse order randomly","Keep locks during network calls","Make fields volatile","A universal order avoids circular acquisition."),
["Why not use an atomic integer for each bank balance?","Separate atomic updates do not make a two-account transfer atomic. Protect the invariant together, or use transactional persistence."],
"Create two threads calling move(1) 100 times each on one Wallets object. Join them and call total(). Draw a separate example of opposing lock orders and propose a consistent order; do not intentionally hang your IDE.",
"Only 100 positive transfers can succeed with initial A=100; all completed transfers preserve total=150.","Leaving a lock held during a thrown exception can stall all later users of the lock.","https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html","workbench")
]},
{title:"Task orchestration",desc:"Control work, resource limits, results and failures",topics:[
BT("j14-executors","Thread pools, executors & Future","Why not create a new platform thread for every incoming background job?",
"Think of a bakery with two ovens. Twenty cakes can wait, but only two bake at a time. Creating twenty new ovens costs a lot; scheduling cakes on two reusable ovens is usually better. A thread pool reuses workers. A Future is a ticket that lets you collect a result when the cake is done. A full waiting room means the bakery must reject or delay new orders instead of growing infinitely.",
"Your thumbnail-processing API receives many jobs. Give image resizing a bounded executor, choose a worker limit based on measured CPU and workload, and decide how to respond when the queue fills. Never let unbounded requests consume all application memory.",
"ExecutorService accepts Runnable tasks and Callable tasks that produce values. submit returns a Future; get waits and can report timeout, interruption or task failure wrapped in ExecutionException. ThreadPoolExecutor allows core size, maximum size, queue capacity and rejection behavior. With a bounded queue and fixed two-worker pool, work first fills workers then queues; once workers and queue are full, the chosen policy runs. shutdown rejects new work but lets accepted tasks finish. shutdownNow requests interruption and returns queued tasks that never started.",
"CPU-bound work generally needs concurrency near available CPU cores; I/O-bound work depends on wait time and downstream limits. Measure, rather than set one magical pool size. Executors.newFixedThreadPool has an unbounded queue by default; that may hide overload until memory and latency suffer. Bound queues and rate-limit, handle rejection deliberately, expose queue size and task latency, and honor interrupts. A Future timeout stops the caller from waiting, not necessarily the underlying job. Avoid waiting on work submitted to the same fully occupied bounded executor.",
`import java.util.concurrent.*;
class PoolLab {
  public static void main(String[] args) throws Exception {
    ExecutorService pool = new ThreadPoolExecutor(
        2,2,0,TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(4),
        new ThreadPoolExecutor.AbortPolicy());
    try {
      Future<Integer> a = pool.submit(() -> 12*2);
      Future<Integer> b = pool.submit(() -> 3*7);
      System.out.println(a.get()+b.get());
    } finally { pool.shutdown(); }
  }
}`,
[
J14F("Pool capacity","A bounded executor permits two active workers and four queued jobs.",6,1,[["Caller","Submitting tasks"],["Pool","2 workers"],["Queue","0 of 4 waiting"]],[[0,1,"submit"],[1,2,"queue if busy"]]),
J14F("Submit first job","The first Callable is accepted; Future A represents its eventual outcome.",9,1,[["Caller","Future A"],["Worker 1","12 × 2"],["Worker 2","Idle"]],[[0,1,"submit A"]]),
J14F("Second independent job","B may run on the second worker. Execution order is not promised.",10,2,[["Caller","A and B"],["Worker 1","24"],["Worker 2","3 × 7 → 21"]],[[0,1,"get A"],[0,2,"get B"]]),
J14F("Collect and shut down","get waits if necessary; the sum is 45. finally stops accepting new jobs.",12,0,[["Caller","45"],["Pool","shutdown"],["Future results","24 + 21"]],[[2,0,"completed"],[0,1,"shutdown"]])
],
BQ("Which queue is explicitly bounded in this code?","ArrayBlockingQueue with capacity 4","Any LinkedBlockingQueue","Future objects","The worker stack","ArrayBlockingQueue's constructor sets the capacity."),
BQ("Future.get(1, SECONDS) times out. What is guaranteed?","The caller stops waiting and sees TimeoutException","The task has stopped","The executor shuts down","The result must be null","Cancellation is a separate operation and interruption is cooperative."),
["Explain why pool size and queue size are separate controls.","Workers bound simultaneous work; the queue bounds pending work. Together with rejection behavior they control overload and memory."],
"Run PoolLab on Java 17. Submit six tasks that wait on a CountDownLatch, then submit a seventh while all six remain accepted. Catch RejectedExecutionException. In finally release the latch before shutdown.",
"The arithmetic lab prints 45. With two blocked workers and four queued tasks, the next submission is rejected until capacity returns.","A thread pool is not itself backpressure: an unbounded queue can still grow under sustained overload.","https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html","workbench"),
BT("j14-futures","CompletableFuture & asynchronous pipelines","How can a service compose independent remote operations and handle failure?",
"Imagine ordering a pizza and a drink from different shops. You can order both at once, then collect both before serving dinner. Once you know which pizza you got, you can choose the right sauce. A CompletableFuture represents one eventual outcome; you attach dependent actions instead of manually checking whether each order has completed.",
"A product endpoint needs inventory and price from different services. Start independent calls concurrently under a deliberately chosen execution strategy. Combine the results only when both are available. If an essential result fails, fail clearly; a fallback is acceptable only when the product requirements allow stale or missing data.",
"supplyAsync starts value-producing work. thenApply transforms a successful value; thenCompose flattens an asynchronous dependent operation; thenCombine merges independently computed outcomes. allOf awaits a group but returns CompletableFuture<Void>; retrieve individual results after success. exceptionally provides a recovery value, handle sees success or failure, and whenComplete observes the outcome. join waits and typically reports exceptional completion with CompletionException; get uses checked exceptions. Async variants without an explicit executor normally use the common ForkJoinPool.",
"A continuation without Async may execute in the thread completing the previous stage or another caller of a completion method. Do not block an event-loop or scarce worker with join. Use explicit executors for blocking tasks, configure connect/read timeouts in clients, and propagate request deadlines. orTimeout completes a future exceptionally but does not promise interruption of its underlying operation. Distinguish fallback from masking failures; make logs and metrics distinguish stale or default results. In production, every downstream call requires limits and cancellation semantics.",
`import java.util.concurrent.*;
class AsyncLab {
  public static void main(String[] args) {
    ExecutorService io=Executors.newFixedThreadPool(2);
    try {
      CompletableFuture<Integer> price =
          CompletableFuture.supplyAsync(() -> 499, io);
      CompletableFuture<Integer> qty =
          CompletableFuture.supplyAsync(() -> 3, io);
      CompletableFuture<Integer> total =
          price.thenCombine(qty, (p,q) -> p*q);
      System.out.println(total.join());
    } finally { io.shutdown(); }
  }
}`,
[
J14F("Independent computations","Two futures start on the supplied executor; either may finish first.",9,0,[["Price future","Pending"],["Quantity future","Pending"],["Combined future","Waiting"]],[[0,2,"input"],[1,2,"input"]]),
J14F("One completes","Price returns 499 in this illustrative schedule; quantity is not finished yet.",7,0,[["Price future","499"],["Quantity future","Pending"],["Combined future","Waiting"]],[[0,2,"499"],[1,2,"pending"]]),
J14F("Both ready","Quantity returns 3. thenCombine can now run the multiplication.",11,2,[["Price future","499"],["Quantity future","3"],["Combined future","499 × 3"]],[[0,2,"499"],[1,2,"3"]]),
J14F("Read completion","join returns 1497; if a required input failed the combined future would instead fail.",12,2,[["Price future","Success"],["Quantity future","Success"],["Combined future","1497"]],[[0,2,"ready"],[1,2,"ready"]])
],
BQ("What prevents nested CompletableFuture<CompletableFuture<T>> for dependent async work?","thenCompose","thenApply alone","Thread.sleep","whenComplete","Compose flattens the asynchronous stage."),
BQ("Which statement about orTimeout is true?","It can complete the future exceptionally without stopping the underlying task","It always kills the worker thread","It always retries the task","It converts every failure into null","Client timeouts and interruption must be handled separately."),
["Compare thenApply, thenCompose and thenCombine.","Map one outcome, chain a dependent asynchronous outcome, and merge two independent outcomes, respectively."],
"Run the class; replace quantity supplier with one that throws IllegalStateException. Observe the failure from join. Then intentionally use exceptionally to choose an explicit fallback quantity and document its meaning.",
"The successful total is 1497; without recovery, a failed quantity fails the total; with an explicit fallback it can succeed with that alternative.","Async does not inherently mean parallel execution, faster results or automatic cancellation.","https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html","workbench"),
BT("j14-concurrent-collections","Concurrent collections, coordination & scheduled jobs","How do many threads share data structures without racing?",
"Several children add tally marks to a class chart at once. A basic pencil chart is easy to accidentally overwrite; a coordinated chart updates its marks one at a time for each category. A blocking queue is like a mailbox: a worker waits when there are no letters and producers can wait when the box is full. Coordination tools let threads collaborate without endless checking.",
"An API collects request counts by endpoint in a ConcurrentHashMap. Workers update a particular endpoint without protecting the entire map with their own large lock. A bounded BlockingQueue can hand off jobs to a processing worker. A ScheduledExecutorService can periodically emit noncritical metrics, with explicit failure handling.",
"ConcurrentHashMap supports thread-safe operations and atomic per-key compound actions such as compute or merge. It disallows null keys and values. A check-then-act sequence using containsKey then put is still not atomic. Iteration is weakly consistent rather than a frozen snapshot. BlockingQueue.put and take wait for capacity and items; offer with timeout instead permits a bounded wait. CountDownLatch is a one-use countdown; CyclicBarrier lets a group rendezvous repeatedly; Semaphore limits concurrent access to permits. ScheduledExecutorService supports delayed work, fixed-rate scheduling, and fixed-delay scheduling; an exception escaping a recurring task suppresses further executions.",
"Concurrent collections protect their own structure, not arbitrary mutable values stored inside. Multi-key or multi-object transactions need further coordination. Do not rely on transient size() observations for business correctness. Keep compute callbacks short and avoid expensive remote operations inside them. CopyOnWriteArrayList suits read-heavy collections with few updates at the cost of copies. Choose blocking queue capacity and explicit overload strategy. A periodic task that takes too long will not overlap itself on the scheduled executor; scheduling delay matters. Record errors rather than silently swallowing them.",
`import java.util.concurrent.*;
class MetricsLab {
  public static void main(String[] args) throws Exception {
    var hits = new ConcurrentHashMap<String,Integer>();
    var start = new CountDownLatch(1);
    Runnable record = () -> {
      try { start.await(); }
      catch (InterruptedException e) {
        Thread.currentThread().interrupt(); return;
      }
      for(int i=0;i<1000;i++)
        hits.merge("/books", 1, Integer::sum);
    };
    Thread a=new Thread(record), b=new Thread(record);
    a.start(); b.start(); start.countDown();
    a.join(); b.join();
    System.out.println(hits.get("/books"));
  }
}`,
[
J14F("Gate closed","Both threads wait for the latch countdown.",7,1,[["Thread A","Waiting"],["Start latch","Count = 1"],["Thread B","Waiting"]],[[0,1,"await"],[2,1,"await"]]),
J14F("Release both","countDown reaches zero and releases waiting threads.",15,1,[["Thread A","Runnable"],["Start latch","Count = 0"],["Thread B","Runnable"]],[[1,0,"release"],[1,2,"release"]]),
J14F("Merge a shared key","One possible ordering: A updates /books to 1, then B updates it to 2. Each merge atomically changes that key.",12,1,[["Thread A","merge +1"],["ConcurrentHashMap","/books → 2"],["Thread B","merge +1"]],[[0,1,"atomic merge"],[2,1,"atomic merge"]]),
J14F("Read after joins","Both threads complete. Main reads the full count.",17,2,[["Thread A","1000 increments"],["Thread B","1000 increments"],["Main","/books: 2000"]],[[0,2,"join"],[1,2,"join"]])
],
BQ("How do you atomically increment the same map key?","merge(key,1,Integer::sum)","get then put","containsKey then put","Read size and add one","merge atomically computes the update for the key."),
BQ("What happens if a recurring scheduled task throws an uncaught exception?","Further executions are suppressed","It retries immediately forever","The JVM always exits","It creates a second scheduler","The scheduler reports exceptional completion and stops that recurrence."),
["What can ConcurrentHashMap protect, and what can it not?","Individual map operations and documented compound per-key updates are safe; external mutable state and cross-key business invariants require their own coordination."],
"Run MetricsLab, then replace merge with hits.put(key,hits.getOrDefault(key,0)+1). Repeat. Separately create ArrayBlockingQueue<Integer>(2), put two values and test a timed offer for a third without taking any.",
"The merge version yields 2000; separate get/put can lose updates. Timed offer returns false if the queue remains full.","Thread-safe methods do not automatically make a sequence of methods atomic.","https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html","workbench")
]},
{title:"Modern Java",desc:"Know Java 17 and 21 language and runtime features, including what is stable",topics:[
BT("j14-virtual-threads","Java 21 virtual threads & blocking I/O","Can thousands of waiting requests use fewer expensive operating-system threads?",
"Imagine one delivery counter serving many customers who spend most of their time waiting for orders to be prepared. When customer A must wait, the clerk can help B instead of standing beside A doing nothing. Virtual threads let Java represent many independent tasks with fewer carrier threads. When a supported blocking operation waits, the runtime can unmount that virtual thread and make the carrier available to others.",
"An HTTP service makes slow remote calls and spends little CPU time per request. With Java 21, a virtual-thread-per-task executor may let it use ordinary blocking-style code while supporting more simultaneous waiting requests. It still needs a finite connection pool, timeouts, and an overload strategy; creating more concurrent requests does not magically increase a database's capacity.",
"Virtual threads became permanent in Java 21, unlike the earlier preview. They are Java Thread instances scheduled by the Java runtime onto platform thread carriers. Thread.ofVirtual().start or Executors.newVirtualThreadPerTaskExecutor creates them. They reduce thread-management overhead for workloads with many blocking tasks, not CPU-bound latency. In Java 21 specifically, blocking while holding a synchronized monitor or inside certain native/foreign calls can pin a virtual thread to its carrier, reducing scalability. Do not pool virtual threads to limit scarce resources: use a semaphore or a bounded downstream connection pool.",
"Java versions matter: later JDKs can change implementation details including monitor pinning, so reproduce on your deployed JDK. Virtual threads are cheap but not free: millions of thread locals or queued requests still consume memory. Blocking inside long synchronized sections remains a design smell. Bound expensive calls, measure tail latency and memory, and ensure frameworks or clients support the chosen concurrency model. Structured concurrency and scoped values are preview features in JDK 21; this lesson uses neither. Never assume Java 17 will compile virtual-thread APIs.",
`// Requires JDK 21; javac --release 21 VirtualLab.java
import java.util.concurrent.*;
class VirtualLab {
  public static void main(String[] args) throws Exception {
    try (var tasks=Executors.newVirtualThreadPerTaskExecutor()) {
      var a=tasks.submit(() -> {
        Thread.sleep(100); return "A";
      });
      var b=tasks.submit(() -> {
        Thread.sleep(100); return "B";
      });
      System.out.println(a.get()+b.get());
    }
  }
}`,
[
J14F("Create per-task executor","Java 21 executor creates virtual threads for submitted tasks.",5,1,[["Task A","Ready"],["Runtime scheduler","Carrier available"],["Task B","Ready"]],[[0,1,"schedule"],[2,1,"schedule"]]),
J14F("A waits","Illustrative schedule: A calls sleep and can unmount its carrier.",7,0,[["Virtual A","Sleeping"],["Carrier","Available"],["Virtual B","Ready"]],[[0,1,"unmount"]]),
J14F("B can run","Another ready virtual thread can mount a free carrier and begin its own operation. No fixed schedule is promised.",10,2,[["Virtual A","Waiting"],["Carrier","Runs B"],["Virtual B","Executing"]],[[1,2,"mount"]]),
J14F("Collect both outcomes","After both complete, get reads their values. Order of printing follows get order, not completion order.",12,1,[["Future A","A"],["Main","AB"],["Future B","B"]],[[0,1,"get"],[2,1,"get"]])
],
BQ("In which Java version did virtual threads become permanent?","Java 21","Java 8","Java 11","Java 17","JEP 444 finalized virtual threads in JDK 21."),
BQ("What is a good use case for virtual threads?","Many tasks spending time in blocking I/O","Making one CPU-bound calculation use fewer instructions","Removing database limits","Eliminating all shared-state bugs","Virtual threads mainly improve scalability for concurrent waiting tasks."),
["Do virtual threads eliminate executors and limits?","They change the cost of representing concurrent tasks, not downstream capacity, memory or business invariants. Bound external resources separately."],
"Use JDK 21; compile with javac --release 21 VirtualLab.java and run. Print Thread.currentThread().isVirtual() in each supplier. Then compile with --release 17 to see the API difference.",
"Both suppliers run in virtual threads and the program prints AB. The Java 17 target rejects the virtual-thread executor API.","A virtual thread is not an asynchronous result, a faster CPU or unlimited downstream capacity.","https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html","workbench"),
BT("j14-java17","Modern Java 17: records, sealed hierarchies & instanceof patterns","Can the language help you model data clearly and restrict invalid alternatives?",
"Imagine a school library card. It has a fixed student name and ID. You mostly care about those values, not the identity of its plastic holder. A Java record is a compact way to describe a data carrier. A sealed interface is like a menu with a fixed set of allowed meal choices: you control which types can implement it. Pattern matching for instanceof means you ask whether an object is a certain type and get a typed variable if the answer is yes.",
"Use a record for an immutable-style DTO carrying product ID and quantity. Use a sealed interface for a closed set of payment outcomes, such as Approved and Declined. A record automatically expresses the components and value-based methods but it still needs validation and careful ownership of any mutable components.",
"Records were finalized in Java 16 and are stable in Java 17. They declare components, accessor methods named after components, a canonical constructor, equals, hashCode and toString. A compact constructor can validate or normalize component values. Record component fields are final, not deeply immutable. Records are implicitly final but may implement interfaces. Sealed classes/interfaces became permanent in Java 17; permitted direct subtypes must obey final, sealed or non-sealed requirements (subject to implicit modifiers such as records). Pattern matching for instanceof finalized in Java 16, and pattern variables have flow-sensitive scope.",
"Records can improve clarity but are not always suitable as JPA entities, mutable domain objects, or objects that require subclass proxies. Avoid mutable collection components without defensive copying. Equality of record components follows their equality behavior; arrays compare by identity by default. Sealed classes support disciplined closed domains, but a permitted non-sealed subtype reopens part of the hierarchy. Compile with the project's supported release rather than assuming every new JDK feature is available to users on older Java.",
`class Modern17 {
  sealed interface Result permits Approved, Declined {}
  record Approved(String id) implements Result {}
  record Declined(String reason) implements Result {}
  static String describe(Result r) {
    if (r instanceof Approved a) return "OK " + a.id();
    if (r instanceof Declined d) return "NO " + d.reason();
    throw new IllegalArgumentException("Unknown result");
  }
  public static void main(String[] args) {
    Result r = new Approved("B42");
    System.out.println(describe(r));
  }
}`,
[
J14F("Closed type hierarchy","The sealed Result interface explicitly permits Approved and Declined.",2,1,[["Approved","record(String id)"],["Result","sealed interface"],["Declined","record(String reason)"]],[[0,1,"implements"],[2,1,"implements"]]),
J14F("Create a record","Approved B42 is constructed using its generated canonical constructor.",11,0,[["Approved","id = B42"],["Reference r","Result"],["Declined","Not selected"]],[[1,0,"points to"]]),
J14F("Match subtype","instanceof finds Approved and binds a to the typed record. No manual cast is needed.",6,1,[["Result r","Approved B42"],["Pattern a","Approved"],["Accessor","id() → B42"]],[[0,1,"match"],[1,2,"read"]]),
J14F("Print description","The returned message is OK B42.",12,2,[["Approved","B42"],["describe()","OK B42"],["Console","OK B42"]],[[0,1,"parameter"],[1,2,"print"]])
],
BQ("Which is stable in Java 17?","Sealed classes","Record patterns","Pattern matching for switch without preview","Virtual threads","Sealed classes finalized in Java 17."),
BQ("A record contains List<String>. Does final mean the list contents cannot change?","No; the reference is final, not necessarily its contents","Yes always","Only if it is public","Records cannot contain lists","Use defensive copies to prevent unwanted mutation."),
["What do records and sealed interfaces contribute to a closed domain?","Records model concise data carriers, while sealed interfaces restrict direct implementations. Together they define a controlled family of result values."],
"Compile Modern17.java with javac --release 17. Compare two Approved(\"B42\") instances with equals, then try adding an unpermitted class implementing Result. Create a record containing a List and demonstrate defensive List.copyOf in a compact constructor.",
"The example prints OK B42, equivalent records compare equal, and the unpermitted direct subtype is rejected by the compiler.","Record does not guarantee deep immutability, and sealed does not imply all permitted descendants are final.",JL17REF,"workbench"),
BT("j14-java21","Java 21: switch patterns, record patterns & sequenced collections","How does modern Java safely describe every case in a closed type hierarchy?",
"Imagine sorting a parcel by opening it and seeing what is inside. If it is a letter, you read its address; if it is a box, you read its weight. A record pattern lets you unpack a record while matching its shape. A pattern switch chooses the relevant branch instead of making you repeatedly check types and cast. The compiler can check that a closed menu has a branch for each allowed choice.",
"Your payment service sends one of two typed results. In Java 21 a switch expression can unpack each record and generate a user-facing response. When another permitted variant is added later, recompiling the consumer reveals an incomplete switch. SequencedCollection also gives collections with encounter order explicit first/last operations.",
"Pattern matching for switch and record patterns are permanent in Java 21 (JEPs 441 and 440). A record pattern such as Approved(String id) destructures components. A switch expression with a sealed selector can be exhaustive without default if permitted alternatives are covered. Case dominance matters: an overly general branch before a more specific one can be rejected. Handle null with case null if meaningful; absent explicit null handling, switching a null selector throws NullPointerException. Java 21 also introduces SequencedCollection, SequencedSet and SequencedMap, with standardized encounter-order operations and reversed views.",
"Use type switches for data-oriented modeling, but do not replace behavior-rich polymorphism mechanically. Exhaustiveness is a compile-time property of known types; separately compiled classes can still create runtime mismatch under incompatible evolution. A reversed sequenced collection view is not necessarily a copy; supported updates can reflect into the underlying collection. A sequenced collection need not be sorted. In Java 21, string templates, structured concurrency and scoped values are preview features; do not treat them as stable in this lab.",
`// Requires Java 21
class Modern21 {
  sealed interface Result permits Approved, Declined {}
  record Approved(String id) implements Result {}
  record Declined(String reason) implements Result {}
  static String describe(Result r) {
    return switch (r) {
      case Approved(String id) -> "OK " + id;
      case Declined(String reason) -> "NO " + reason;
      case null -> "Missing result";
    };
  }
  public static void main(String[] args) {
    System.out.println(describe(new Declined("Limit")));
  }
}`,
[
J14F("Closed domain","Two permitted record types define the possible non-null results.",3,1,[["Approved","id"],["Result","sealed"],["Declined","reason"]],[[0,1,"implements"],[2,1,"implements"]]),
J14F("Select record type","The selector receives Declined with component reason=Limit.",14,1,[["Approved case","No match"],["Result","Declined Limit"],["Declined case","Match"]],[[1,2,"match"]]),
J14F("Destructure component","The record pattern binds reason directly; no cast or explicit accessor call.",9,2,[["Selector","Declined Limit"],["Pattern","Declined(String reason)"],["Bound reason","Limit"]],[[0,1,"match"],[1,2,"extract"]]),
J14F("Return the result","The switch expression produces NO Limit, which main prints.",14,2,[["Pattern","Matched"],["Expression","NO Limit"],["Console","NO Limit"]],[[0,1,"evaluate"],[1,2,"print"]])
],
BQ("Which stable feature enables case Declined(String reason) in Java 21?","Record patterns and pattern switch","String templates","Virtual machine annotations","Java 8 lambda syntax","JEPs 440 and 441 finalized the required patterns."),
BQ("What happens if you remove the Declined branch and keep no default?","The expression is not exhaustive, so compilation fails","It automatically returns null","It chooses Approved","It prints reason by reflection","All possible non-null Result variants need coverage."),
["Explain the benefit of exhaustive switch with a sealed type.","The compiler checks that closed alternatives are covered, making missing cases easier to catch during compilation."],
"Run the code with JDK 21 and javac --release 21. Remove Declined's branch and recompile; restore it. In a separate snippet create a LinkedHashSet, call getFirst and reversed(), then demonstrate encounter order rather than alphabetical sorting.",
"Original code prints NO Limit; missing variant causes a compile error; insertion order is visible at both ends of a sequenced set.","Record patterns and type-pattern switch are not standard Java 17 features; Java 17 switch patterns required preview.",JL21REF,"workbench")
]},
{title:"Debug and diagnose",desc:"Learn to trace real failures and measure JVM behavior rather than guessing",topics:[
BT("j14-debugging","Debugging, stack traces, breakpoints & useful logs","How do you investigate a program that compiles but gives the wrong answer?",
"Suppose you made a cake and it tastes wrong. Do not randomly throw in more sugar. Follow the recipe backward, check which measurement was wrong, and repeat with just one change. Debugging is the same: reproduce the failure, observe the facts, find the smallest wrong decision, fix that decision, then prove the original and related cases work.",
"A controller returns an HTTP 500 when a discount request has quantity zero. Read the request identifier and stack trace, reproduce with a small test, then check the first relevant application frame. The error may be invalid input rather than a broken database. A specific validation error should be handled at the expected boundary; unexpected exceptions need enough diagnostic context without exposing secrets or internal details to clients.",
"An exception stack trace reports the chain of calls active when the exception was thrown. The top application frame often highlights the failing expression; nested Caused by chains show wrapped root causes, and suppressed exceptions may matter too. A breakpoint pauses execution at a selected line, step into follows a call, step over executes it without descending, and step out resumes until the caller. Inspect local variables and watches; a conditional breakpoint triggers only when a predicate matches. Pair a reproducible input with a failing unit test, identify the violated invariant, then rerun after correcting it.",
"Debugger pauses can perturb timing and hide concurrency failures; reproduce them with barriers, controlled schedules or targeted logging. Use structured logs with request IDs, operation names, elapsed time and a relevant exception cause. Do not log passwords, access tokens or full personal records. A debugger watch that calls a mutating method can alter the program. Avoid using breakpoints in live production unless authorized and risk-assessed. Fix the cause, not the symptom; write regression tests covering zero, boundaries and invalid values.",
`class DebugLab {
  static int average(int total, int count) {
    return total / count;
  }
  static int report() {
    return average(200, 0);
  }
  public static void main(String[] args) {
    System.out.println(report());
  }
}`,
[
J14F("Program entry","main calls report to compute an average; report supplies an invalid denominator.",9,0,[["main()","Calls report"],["report()","total=200; count=0"],["average()","Awaiting arguments"]],[[0,1,"call"],[1,2,"call"]]),
J14F("Inspect the variables","Pause at line 3. The local variables show total=200 and count=0.",3,2,[["main()","Suspended caller"],["report()","average(200,0)"],["average()","200 / 0"]],[[0,1,"active call"],[1,2,"active call"]]),
J14F("Observe exception","Integer division by zero throws ArithmeticException. The stack records average, report and main.",3,2,[["main()","Frame 3"],["report()","Frame 2"],["average()","ArithmeticException"]],[[2,1,"unwind"],[1,0,"unwind"]]),
J14F("Correct the boundary","Decide the business meaning of zero count. Reject it explicitly or handle an empty result before dividing, then test that decision.",6,1,[["Caller","Invalid count=0"],["report()","Validate input"],["average()","Only valid count"]],[[0,1,"input"],[1,2,"valid only"]])
],
BQ("Where should you begin investigating this stack trace?","average(), at division by zero","Any random database query","The last package name only","The JVM installer","The failing expression is in the application frame average."),
BQ("What is the best evidence a bug was corrected?","A failing reproduction now passes along with regression cases","The debugger no longer displays variables","A try-catch silently ignores everything","The application compiles","Compilation does not establish runtime behavior."),
["Describe a disciplined debugging loop.","Reproduce, narrow the failure, inspect relevant state and call path, state and test a hypothesis, fix the incorrect behavior, and add regression evidence."],
"Run the program and read its exact stack trace. Set a breakpoint on return total / count; inspect total and count; step out only after fixing the issue. Add explicit IllegalArgumentException for count<=0. Write assertions for average(200,2)=100 and rejected count zero. Choose whether truncation is acceptable.",
"Original throws ArithmeticException: / by zero. Corrected code reports a deliberate validation error for zero; valid input still returns 100.","Do not silence exceptions by catching Exception and returning a success value or null without a defined contract.","https://docs.oracle.com/en/java/javase/21/troubleshoot/","workbench"),
BT("j14-jvm-diagnostics","JVM diagnostics: thread dumps, heap & Flight Recorder","What should you inspect when a Java service is slow, blocked or consuming memory?",
"Imagine a hospital emergency desk. If patients are stuck, you check whether doctors are busy, blocked waiting for a room, or whether the waiting area is growing. For a Java process, a thread dump lists thread activity and call stacks at a moment in time, a heap snapshot shows retained objects, and a recording describes activity across time. Each instrument answers a different question.",
"Your service suddenly shows high response latency. CPU is low while requests pile up. A thread dump may show repeated stacks waiting for a database connection; queue length and connection-pool metrics can confirm a capacity problem. If heap usage keeps increasing after GC, compare retained object patterns and allocation/GC evidence rather than immediately raising the memory limit.",
"Use jcmd -l to list local JVMs under the relevant account. jcmd PID Thread.print gives platform-thread stack information; repeated snapshots reveal whether the same stacks are stuck. On JDK 21, Thread.dump_to_file supports a more suitable dump format for large sets of virtual threads. GC.class_histogram reports instance counts and shallow class sizes; GC.heap_dump writes a heap snapshot for retained-object/reference analysis. Java Flight Recorder collects configurable runtime events such as allocation samples, execution samples, GC activity, and monitor contention; inspect a short recording with Java Mission Control or jfr tools.",
"First establish timeline, scope, recent changes and measurable symptoms. Collect the smallest safe diagnostic needed: heap dumps can be large, expensive and contain sensitive data, and histograms can pause an application. Use disposable processes or approved production procedures; protect files and avoid capturing real customer secrets. High CPU might indicate hot loops or GC; low CPU with large queues might indicate blocking, not idle capacity. RUNNABLE thread state can include native waits. Correlate several snapshots and metrics; one stack or sample is not proof of a cause. Preserve baseline and rerun the same load after a fix.",
`// Only on a local disposable JVM. Substitute its actual PID.
jcmd -l
jcmd PID Thread.print
jcmd PID GC.class_histogram
jcmd PID JFR.start name=lesson settings=profile duration=30s filename=lesson.jfr
jfr summary lesson.jfr
// Optional local snapshot; may be costly or contain data.
jcmd PID GC.heap_dump local-lesson.hprof
// For a Java 21 virtual-thread-oriented dump:
jcmd PID Thread.dump_to_file -format=json local-threads.json`,
[
J14F("Observe symptoms","First use basic metrics to characterize an example service: slow calls, low CPU, growing request wait.",2,0,[["Service","High latency"],["CPU","Low utilization"],["Queue","Growing"]],[[0,1,"compare"],[0,2,"compare"]]),
J14F("Capture thread evidence","Use Thread.print for relevant platform thread stacks. Multiple samples may show persistent pool acquisition waits.",3,1,[["Application","Slow requests"],["Thread dump","Repeated wait stacks"],["Connection pool","Potential bottleneck"]],[[0,1,"capture"],[1,2,"investigate"]]),
J14F("Check heap and runtime activity","Class histogram suggests object populations; a JFR recording supplies time-based runtime evidence.",5,1,[["Class histogram","Counts / bytes"],["JFR","30s event recording"],["Hypothesis","Wait bottleneck?"]],[[0,2,"evidence"],[1,2,"evidence"]]),
J14F("Verify under same workload","After fixing an identified bottleneck, compare baseline and new latency, queue growth, and error rate.",6,2,[["Before","Slow / queue growing"],["Controlled fix","One justified change"],["After","Measure and compare"]],[[0,1,"baseline"],[1,2,"retest"]])
],
BQ("Which tool records events over a time interval rather than a single snapshot?","Java Flight Recorder","Thread.print","A heap dump alone","javac","JFR records configurable JVM runtime events."),
BQ("Heap class histogram shows many byte arrays. What can you conclude?","There are many instances or shallow bytes; retention cause requires more evidence","This proves a memory leak","Every byte array is a password","Increase heap and ignore it","Histogram counts alone cannot identify the retaining reference chain."),
["Differentiate a thread dump, heap dump and JFR.","A thread dump reveals thread states and stacks at a point; a heap dump captures object data/references; JFR records selected JVM events over time."],
"Run a disposable local Java program that sleeps for two minutes. Find its PID via jcmd -l, inspect thread output and start a 30-second JFR recording. Use jfr summary once the file has been written. Delete the disposable output after review.",
"Thread dump includes the local process's stacks, likely a sleeping main thread. JFR produces lesson.jfr with an event summary; exact sample counts and thread states vary.","A single thread dump or high allocation rate does not prove deadlock or memory leak; collect evidence and know diagnostic cost.","https://docs.oracle.com/en/java/javase/21/troubleshoot/diagnostic-tools.html","workbench")
]}
]);
