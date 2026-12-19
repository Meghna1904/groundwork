Object.assign(deepNotes, {
  "os-kernel": {
    "memory": "User mode asks; kernel mode checks and acts. A system call is the guarded service counter, not an all-access pass.",
    "important": "Do not equate EVERY Java library call with a syscall. Adding two integers, checking a cached value or processing an in-memory array may do all its work in user space. A buffered stream may satisfy several reads before calling the kernel. A context transition also does not necessarily mean another thread runs; a syscall can return to the same thread immediately.",
    "tip": "When a file operation fails, inspect its exception or errno and operating-system permissions before assuming disk failure. Compare a normal local file with a deliberately nonexistent file.",
    "debug": "On a local empty directory, open an absent file for reading, then try to read using the returned invalid descriptor in POSIX-style pseudocode. What must the program check before continuing?",
    "fix": "Check the result of open first: an unsuccessful POSIX open returns -1 and sets errno; do not issue read using it. Create the expected file or handle the error explicitly. In Java, catch the appropriate IOException and use try-with-resources when opening succeeds.",
    "avoid": "Do not model every library function or context switch as a syscall; use the system-call model only at a protected OS-service boundary."
  },
  "os-processes": {
    "memory": "A process owns the apartment; threads are the roommates with separate desks but shared kitchen.",
    "important": "Separate stacks do not automatically make data private: a stack reference may point to a shared heap object. Conversely, two JVM processes have separate ordinary object heaps even when they run the same class. A process can deliberately share mapped pages, but ordinary Java static fields do not synchronize across processes.",
    "tip": "To debug suspected cross-instance sharing, log process ID and thread name along with a safe request ID. Never assume two replicas share in-memory counters or locks.",
    "debug": "Run two local Java processes with static int count = 0. Each increments count on one request. You expect to see the global count advance from 1 to 2, but both print 1. Diagnose and design a correct shared counter.",
    "fix": "Each process owns its own static storage. Use an explicit shared authoritative store with atomic update semantics, e.g. a database UPDATE count=count+1, if a global count is required. Confirm the two processes now observe the shared result.",
    "avoid": "Do not choose threads when strong failure isolation or independent deployment is essential without additional safeguards. Do not apply process-isolated memory assumptions to deliberately shared regions."
  },
  "os-context": {
    "memory": "Ready is waiting for a CPU seat; blocked is waiting for an event ticket; running is sitting in the seat.",
    "important": "A context switch is switching execution identities; a mode switch is changing privilege level. They are distinct. A timer interrupt can trigger scheduling, but the handler might return to the same thread. A blocked thread may become ready after I/O finishes yet still wait behind other runnable work.",
    "tip": "Diagnose slow work using both CPU utilization and thread states. A high number of blocked or waiting threads with low CPU can indicate waiting on dependencies rather than shortage of CPU cores.",
    "debug": "One CPU, A running and B ready. A waits on a local socket read; B runs for 5 ms; socket data arrives; B still holds the CPU. A diagram claims A is necessarily running immediately now. Repair the state transitions.",
    "fix": "A transitions running to blocked, B moves ready to running, then completion moves A blocked to ready. At a subsequent scheduling point A may be selected, restoring its saved context. Arrival of data does not guarantee immediate execution.",
    "avoid": "Do not infer a deadlock just because a task is blocked, or assume that raising the runnable thread count increases throughput for a fixed CPU-bound workload."
  },
  "os-scheduling": {
    "memory": "Response = first start; turnaround = finish; waiting = all ready-queue intervals added together.",
    "important": "Compare algorithms under stated assumptions. For jobs with no I/O and known CPU bursts, waiting = turnaround minus burst. That shortcut fails if jobs spend substantial time blocked for I/O: blocked time is not ready-queue waiting. Throughput and average latency can improve while worst-case latency gets worse.",
    "tip": "Draw a Gantt chart with labeled arrival and finish times before computing metrics. Include switch overhead only when the problem explicitly specifies it.",
    "debug": "A arrives at 0 and needs CPU 4; B arrives at 1 and needs CPU 1. Round robin quantum 2, no overhead, A runs 0–2, B 2–3, A 3–5. Someone calculates A's waiting as 0 because A started immediately. Find all response, waiting and turnaround times.",
    "fix": "A response=0, waits ready from 2–3=1, turnaround=5. B response=2−1=1, waits 1, turnaround=3−1=2. Check A turnaround=4 CPU+1 waiting and B=1 CPU+1 waiting.",
    "avoid": "Do not apply SJF optimality to unknown future bursts or arbitrary arrival and preemption constraints. The textbook metrics model ignores I/O unless explicitly included."
  },
  "os-races": {
    "memory": "One shared counter, one guard. Protect the entire transaction, not just individual touches.",
    "important": "Check-then-act is another compound race: both threads can see balance >= amount before either subtracts. Making a field volatile helps visibility and ordering but does not make its read-modify-write expression indivisible. An atomic operation helps a single counter, but multi-field invariants may require a lock or different design.",
    "tip": "Use a barrier or latch to deliberately coordinate two threads during a local concurrency test rather than relying on sleep and a lucky race. Test final invariants after joining both threads.",
    "debug": "Two threads each execute if (stock > 0) { stock--; buy(); } when stock=1. The shop sometimes records two purchases. Where is the atomic boundary, and what invariant should the test assert?",
    "fix": "Protect check and decrement together under one lock, or use a correct compare-and-set loop that decrements only from a positive value. Perform each purchase only after successful reservation. Assert one success, remaining stock zero, and no negative values.",
    "avoid": "Do not add a lock around only one access if other operations share the same invariant. Avoid coarse locks around slow remote calls, and use atomics only for invariants they actually protect."
  },
  "os-semaphore": {
    "memory": "A mutex is a single key; a semaphore is a stack of tickets; a condition variable is a bell that says check again.",
    "important": "Acquisition order matters: if a consumer locks the queue and waits for an item while the producer needs that lock to enqueue, both can block. With a bounded buffer, wait for a slot or item before the short queue-mutation lock. Permits account for resources, not necessarily ownership, and must be returned on every applicable success/failure path.",
    "tip": "Prefer a tested bounded BlockingQueue in actual Java code. For a separate semaphore protecting a scarce resource, use a finally block after successful acquisition to release precisely one permit.",
    "debug": "Consumer: lock(); items.acquire(); dequeue(); unlock(). Queue is empty. Producer: slots.acquire(); lock(); enqueue(); unlock(); items.release(). Nothing moves. Repair ordering without allowing two mutations at once.",
    "fix": "Consumer must acquire an item before queue lock; producer acquires a slot before the lock, inserts and then releases an item. Consumer removes and releases a slot. Use finally around locking/releasing and test an initially empty buffer with a producer and consumer.",
    "avoid": "Do not use a semaphore as an automatic substitute for ownership-based locking of compound shared state. Prefer a standard queue implementation when its semantics match."
  },
  "os-deadlock": {
    "memory": "Coffman four: Exclusive, Hold, No force, Circle. Break at least one necessary condition.",
    "important": "A thread dump can display lock ownership and waiting edges. A cycle between owners of mutually exclusive monitors is clear evidence, unlike a thread waiting for an ordinary network response. A fair lock may reduce some starvation but cannot prevent inconsistent lock order. Timeout/retry without backoff can replace deadlock with livelock.",
    "tip": "Give locks a global acquisition order using stable immutable resource IDs. Where possible, acquire no lock around remote I/O or callbacks.",
    "debug": "A transfer method synchronizes on source then destination. Two local transfers A→B and B→A both hang. Draw the two ownership and wait edges and change only the ordering policy.",
    "fix": "Order locks consistently by stable distinct account IDs, regardless of transfer direction, and lock same-account transfers carefully. Both operations now compete for the same first lock, so circular wait from this pair is prevented. Add a repeated concurrent test with a bounded completion timeout.",
    "avoid": "Do not treat every long wait, starvation or livelock as a circular lock deadlock. Do not try random lock ordering as prevention."
  },
  "os-virtual": {
    "memory": "Address = page number plus offset; translate only the page number.",
    "important": "For 4 KiB pages, 4096=2^12, so the lowest 12 bits are the offset. A TLB miss is not a page fault: a valid resident page can simply lack a cached translation. A protection violation can occur even if a physical frame exists. Mapping permissions and physical location are separate concerns.",
    "tip": "When practicing address translation, write the page size in hex, split virtual addresses into page number and offset, then verify the result by division and remainder.",
    "debug": "Page size=4096, virtual address 0x21AB, VPN 2 maps to PFN 7. A toy translator returns 0x7AB. Compute the correct physical address and explain its error.",
    "fix": "Offset is 0x1AB (first hex digit selects page, lower three hex digits offset). Frame base 7×0x1000=0x7000; physical address 0x71AB. The translator accidentally dropped one of the offset digits.",
    "avoid": "Do not assume virtual memory implies swap, or that converting VPN to PFN is enough to authorize access to a protected page."
  },
  "os-paging": {
    "memory": "FIFO remembers arrival; LRU remembers last use; a fault is a request to repair or reject a translation.",
    "important": "Copy-on-write can intentionally cause a write fault on a currently resident read-only mapping; after checking that the write is permitted under copy-on-write rules, the OS gives the writer a private page. Fault counts are not equal to disk reads. Major versus minor faults can help separate storage access from in-memory mapping work on Linux.",
    "tip": "To compare replacement policies, update insertion order only on an insertion for FIFO; update recency on every hit for LRU. Track a separate fault counter.",
    "debug": "Three empty frames, stream 1,2,3,1,4,2. A FIFO simulator moves 1 to the newest position on a hit. List its intended eviction and correct FIFO fault total.",
    "fix": "FIFO ignores hits when maintaining arrival order: after 1,2,3,1 frames retain insertion order 1,2,3. Access 4 evicts 1; 2 is still present. Four faults total. Moving 1 on hit models recency, not FIFO.",
    "avoid": "Do not infer disk I/O from every page fault or model a real production replacement policy as exact FIFO or LRU without evidence."
  },
  "os-memory": {
    "memory": "Stack is a pile of call cards; heap is a shared object warehouse; RSS measures resident pages, not live objects.",
    "important": "Different memory failures need different evidence. A Java StackOverflowError often reflects deep recursive call depth, while an OutOfMemoryError can describe heap, metaspace or native allocation problems. The maximum configured heap is not the process's total memory ceiling. Managed runtimes can reserve virtual address space before pages become resident.",
    "tip": "For a local Java service, compare heap used/committed/max with process resident memory, allocation rate and thread count. Measure trends after full workload cycles, not a single screenshot.",
    "debug": "A demo's small recursive method calls itself with the same n forever and fails although JVM heap has free space. Another engineer proposes only increasing -Xmx. Explain the more direct fix.",
    "fix": "The call depth grows until stack space is exhausted. Add a valid terminating condition and ensure the argument progresses toward it, or use an iterative algorithm for large depth. Test boundary inputs and avoid masking incorrect recursion with larger heap.",
    "avoid": "Do not use heap statistics alone to diagnose process memory growth or exhaustion, and do not enlarge heap to cure nonterminating recursion."
  },
  "os-files": {
    "memory": "Name points to inode; descriptor points to open description; neither is the file contents itself.",
    "important": "Two independent open calls can have separate file offsets, while duplicated descriptors usually share the offset. File size, disk usage and directory listing can disagree after unlinking an open file. Buffered writes might not persist after power failure; an application must choose a durability contract and the relevant filesystem guarantees.",
    "tip": "Use try-with-resources for Java file streams. On Linux local environments, inspect your process's /proc/PID/fd or lsof if available to spot steadily increasing open descriptors.",
    "debug": "Create a temporary log owned by your local test process and keep its stream open. Remove only the pathname in this disposable directory; space does not immediately return. Why, and what safe verification can you perform?",
    "fix": "The open stream retains an open-file reference even after unlink removes the directory entry. Close the stream and verify that the file's storage can be reclaimed when there are no other links or handles. Real log rotation should coordinate reopening/closing files, not manually purge active files.",
    "avoid": "Do not treat file path names, descriptors and durable storage as interchangeable; avoid assuming a successful write or close guarantees persistence after sudden system failure."
  },
  "os-io": {
    "memory": "Blocking waits; nonblocking asks now; readiness means try; completion means finished.",
    "important": "Readable does not imply the full application message has arrived. A socket may supply part of a message, return end-of-stream or become unavailable before a new operation. TCP requires application-level framing. Asynchronous operations and event-loop readiness are different contracts, and slow CPU work can block others on a single event loop.",
    "tip": "Give every I/O operation suitable deadlines; keep blocking database calls and expensive computations off an event-loop executor unless its runtime explicitly supports safe offloading.",
    "debug": "A nonblocking event loop calls read repeatedly after receiving a would-block result, never waiting again. With no client traffic CPU reaches 100%. Repair waiting behavior while preserving partial messages.",
    "fix": "Wait for readiness using selector/poll/epoll rather than spinning. Attempt reads on ready descriptors, buffer incomplete frames, and return to waiting when no further bytes are available. For edge-triggered readiness, follow its drain/rearm contract.",
    "avoid": "Do not choose a single event loop for blocking or intensive CPU work without offloading. Blocking I/O with bounded workers can be simpler for small workloads."
  },
  "net-layers": {
    "memory": "Each layer wraps an envelope: HTTP message → transport segment/stream → IP packet → local link frame.",
    "important": "The layers describe responsibilities, not the exact layout of every byte in every implementation. A router normally replaces link headers at each routed hop while forwarding an IP packet subject to routing and possible address translation. A proxy can terminate an application or transport connection and start another. IP itself does not promise reliable delivery.",
    "tip": "When drawing a packet journey, label which addresses are names, IPs, ports or MACs, and which devices need each one. Use a local capture only on traffic you own.",
    "debug": "A diagram claims a remote server's HTTP port is inside an Ethernet MAC address and its IP changes at every switch. Correct the diagram for a basic Ethernet/IP/TCP network with no NAT.",
    "fix": "Ports identify transport endpoints, IP addresses identify network endpoints, and MAC addresses address link frames. Ordinary switches forward local frames; routers choose next hops and rebuild link headers. Without network translation, source and destination IP addresses normally remain the same.",
    "avoid": "Do not force every implementation into seven exact OSI layers or assume that routers, proxies and tunnels preserve all header identities."
  },
  "net-ip": {
    "memory": "CIDR slash tells how many network bits stay fixed; longest matching route wins.",
    "important": "For IPv4 /27, 5 host bits mean 32 addresses, typically 30 ordinary usable addresses after network and broadcast. Blocks advance in steps of 32. Do not infer the mask from decimal digits or address class. A /31 point-to-point link has special semantics, and IPv6 has no IPv4-style broadcast address.",
    "tip": "Check subnet membership by bitwise AND of each IPv4 address and mask. Compare the resulting network prefixes, not merely their first three octets.",
    "debug": "A workstation is 192.0.2.33/27. It attempts direct delivery to 192.0.2.70 because both begin 192.0.2. Find its actual network, normal broadcast and whether destination is local.",
    "fix": "/27 uses blocks of 32: .33 belongs to .32–.63, with network .32 and broadcast .63. .70 belongs to .64–.95, so the ordinary route is through a router if configured. Verify against the host route table.",
    "avoid": "Do not use the typical network-and-broadcast subtraction rule for special /31 or /32 IPv4 contexts, or apply IPv4 broadcast arithmetic to IPv6."
  },
  "net-link": {
    "memory": "ARP maps local IPv4 neighbors; IP routes across networks. Resolve the next hop, not a faraway machine.",
    "important": "A stale neighbor cache is different from a DNS cache; the former resolves a local L3 address to link-layer information, the latter resolves names to records. Many interfaces use different link-layer mechanisms, and IPv6 Neighbor Discovery uses ICMPv6 rather than ARP. A MAC address is not proof of a user's application identity.",
    "tip": "In your own local network, inspect read-only neighbor information with ip neigh (Linux) or arp -a; compare the listed gateway to the routing table.",
    "debug": "A remote API host resolves successfully. A local laptop's gateway ARP mapping is unresolved. Someone keeps clearing browser cache. Which layer actually prevents delivery, and what local checks distinguish it?",
    "fix": "Investigate the link to the next hop: interface link status, local IP/mask, gateway configured on the local subnet, and neighbor resolution. DNS success does not establish a reachable Ethernet next hop. Check the actual gateway and route without modifying other devices.",
    "avoid": "Do not use ARP to resolve Internet hosts beyond the local link or as identity verification. IPv6 neighbor resolution is a different protocol."
  },
  "net-routing": {
    "memory": "Route decides where next; NAT rewrites addresses/ports where configured; firewall decides policy.",
    "important": "Private IPv4 addresses are not normally globally routed, but private addressing alone is not an authentication or access-control policy. Typical outbound NAT maintains mappings for return packets; unsolicited inbound flows need an applicable mapping or different routing/policy. IPv6 can use globally routable addresses without NAT, while firewalls still matter.",
    "tip": "For your own service, inspect the listening interface and relevant host/container routing before changing firewall rules. Never expose a private database just to make localhost tests pass.",
    "debug": "A lab API binds only to 127.0.0.1 on machine A. Machine B on the same lab network uses A's LAN IP:8080 and gets connection refused. An engineer blames NAT and opens router ports. Fix the local issue safely.",
    "fix": "Loopback listening is reachable only within A's network namespace. For intentional LAN testing, bind to an appropriate local interface and permit only the needed local source/port through host policy. Test localhost and the lab address; a public router port forward is unnecessary.",
    "avoid": "Do not rely on NAT to enforce identity-based permissions, or assume every reachable IP is globally routable. Public port forwarding is not a cure for a loopback-only listener."
  },
  "net-transport": {
    "memory": "TCP is an ordered byte stream; UDP is independent datagrams. Ports identify transport endpoints.",
    "important": "TCP reliability does not provide application transaction guarantees; receiving a TCP acknowledgement is not proof a database commit succeeded. UDP preserves datagram boundaries but delivery, duplication and order are not guaranteed by UDP. Applications built above either transport may implement extra semantics, such as QUIC providing reliable streams over UDP.",
    "tip": "Choose based on the application protocol and requirements, not a claim that UDP is always faster. Define framing, timeouts and retry behavior explicitly.",
    "debug": "A local TCP client sends 'HELLO' followed by 'WORLD', and the server assumes one read equals one send. It sometimes receives 'HELLOWORLD' or only 'HE'. Why and how can it recover?",
    "fix": "TCP exposes bytes without preserving write boundaries. Define fixed lengths, delimiters or length-prefixed messages; accumulate bytes and parse complete frames, retaining leftovers. Test fragmented and coalesced writes.",
    "avoid": "Do not use raw UDP when the app requires ordered reliable delivery unless the higher protocol supplies it. Do not equate TCP success with a committed business transaction."
  },
  "net-tcp": {
    "memory": "SYN opens, SYN-ACK replies, ACK confirms. Sequence numbers count bytes; cumulative ACK points to the next expected byte.",
    "important": "The handshake creates transport state, not application login state or TLS trust. Congestion control adjusts sending to perceived network conditions; receiver flow control limits sending according to advertised receive window. Retransmission can fill a lost range but an application-level timeout can happen before the transport finishes recovery.",
    "tip": "Use read-only connection diagnostics for a local server. Distinguish connecting forever, immediate refusal and an application read timeout before debugging a controller.",
    "debug": "After connecting, client sends three payload bytes numbered 1000,1001,1002. Receiver has all three consecutively. A teaching trace ACKs 1002. Correct it, and explain what ACK does not prove.",
    "fix": "The cumulative ACK should be 1003, the next expected byte. That indicates transport receipt of preceding bytes, not that a server application processed or persisted them. The application still needs an appropriate response/result protocol.",
    "avoid": "Do not rely on TCP sequence/ACK data for application login or durable transaction confirmation. The handshake establishes transport state only."
  },
  "net-sockets": {
    "memory": "One listening doorway, many accepted conversations. A TCP connection is identified by its endpoint pair.",
    "important": "A listening socket waits for incoming connections; an accepted socket has its own established connection state. Many established connections may share the server's listening port while differing in peer address/port. Closing the accepted connection does not normally close the listener. Inside containers, localhost means the local network namespace.",
    "tip": "Check local listeners using ss -ltn or equivalent OS tools, then inspect app startup logs and container port mappings. Bind lab services narrowly unless broader access is explicitly needed.",
    "debug": "A Java server accepts one local connection, calls serverSocket.close() immediately, then services the accepted socket. The current client works but next client cannot connect. Repair the lifecycle.",
    "fix": "Keep the ServerSocket open inside the accept loop and close each accepted client Socket when its conversation ends. Use bounded worker resources and clean shutdown. Open two successive local test clients and confirm both succeed.",
    "avoid": "Do not use an unbounded thread per connection for workloads with many idle or slow clients without accounting for resources. Never bind broadly just to fix a local test."
  },
  "net-dns": {
    "memory": "Resolver is the librarian; referrals point to shelves; TTL says how long an answer can be reused.",
    "important": "A DNS name may map to multiple addresses or none. NXDOMAIN means a name was reported nonexistent; a timeout means no answer arrived and does not show nonexistence. Negative results may be cached under applicable policy. A cached old answer may remain at some resolvers after an authoritative update, and clients can cache independently.",
    "tip": "When permitted, use dig/nslookup for name/record checks; then confirm connection, hostname validation and HTTP separately. Compare answers in a controlled test rather than repeatedly flushing global caches.",
    "debug": "You update a hostname in a disposable DNS zone from old IP to new IP with a previously published TTL of 300 seconds. One resolver still returns the old IP 60 seconds later. Is failure proven, and how do you verify?",
    "fix": "Not necessarily; the resolver may legitimately reuse a still-fresh cached answer. Check the authoritative record separately, inspect remaining TTL, and wait for relevant caches to expire. Reducing TTL after the change does not retrospectively shorten old cached entries.",
    "avoid": "Do not conclude application health from successful resolution, or assume a hostname has one permanent IP. A cached DNS result is not inherently incorrect before expiry."
  },
  "net-http": {
    "memory": "Method + target ask; status answers; headers describe; optional body carries a representation.",
    "important": "HTTP/2 uses multiplexed streams but TCP loss can temporarily delay other streams because TCP presents ordered bytes. HTTP/3 uses QUIC stream ordering and integrated TLS. HTTP content is representation data: JSON, HTML, image, text or none. Do not infer protocol or semantics just from the port number.",
    "tip": "Use curl -i on a local endpoint to inspect status and content type; browser DevTools also reports protocol, response headers and timings. Compare Accept and Content-Type instead of conflating them.",
    "debug": "A test sends POST /books with JSON bytes but Content-Type: text/plain while the endpoint consumes application/json. The server returns 415. A colleague changes Accept only. How should the request be repaired?",
    "fix": "Set Content-Type: application/json and send valid JSON matching the contract. Accept is the requested response representation, not the body format. Verify the response status and content type independently.",
    "avoid": "Do not assume only JSON can be valid HTTP content or that HTTP/1.1 framing applies unchanged to HTTP/2 and HTTP/3."
  },
  "net-methods": {
    "memory": "Safe = asks to read; idempotent = repeat intended state effect; neither promises identical response bytes.",
    "important": "A GET request can have incidental logging or metrics side effects while still being safe by HTTP semantics. Creating orders behind GET, however, violates intended safe semantics. A PUT representation replacement must be implemented correctly to make repeat requests idempotent. A retry decision also depends on deadlines, error type and ambiguous outcomes.",
    "tip": "Write a table per endpoint with method, intended state transition, retry behavior and status. Test two identical requests and confirm persistent state, not just response text.",
    "debug": "A local GET /orders/create?item=7 makes an order each time. Browser prefetch triggers a duplicate. Redesign the method and duplicate-handling contract.",
    "fix": "Use a state-changing POST /orders requiring authorization and validation. For retry-safe creation, use a scoped idempotency key and durable atomic deduplication/result handling. GET reads data only. Verify browser reload does not create an additional order.",
    "avoid": "Do not place intentional writes in safe methods or automatically retry POST/PATCH merely because the server might accept them; first establish safe retry semantics."
  },
  "net-headers": {
    "memory": "Accept is what I want; Content-Type is what I send; ETag is a version label, not permission.",
    "important": "Caches must distinguish the variant selected by relevant request headers and must respect cache restrictions for user-specific content. Vary can identify headers that influence a representation. Cookie flags reduce specific exposure risks, but HttpOnly does not prevent a script running in the same origin from issuing authenticated requests. A session cookie remains a sensitive credential.",
    "tip": "Do not log Authorization, Cookie or Set-Cookie values. For private endpoints choose deliberate cache directives such as no-store when storage itself is unacceptable.",
    "debug": "A local shared cache uses only URL as key for /me and stores authenticated JSON. User B receives A's representation. What must you change and verify?",
    "fix": "Do not use a shared cache for private personalized responses by default. Use suitable private/no-store policy as required, authenticate each request, and only cache with a carefully designed user-scoped key where justified. Test two disposable users and verify no cross-user response reuse.",
    "avoid": "Do not share-cache personalized authenticated content unless explicitly safe and correctly scoped. Do not treat ETags or cookie flags as authentication or object permissions."
  },
  "net-tls": {
    "memory": "Certificate says who; handshake proves key possession; traffic keys protect data. HTTPS is not a permission system.",
    "important": "Encryption without authenticating the intended server cannot defend against an active impersonator. The certificate's subject alternative names must match the requested host under validation rules. The same certificate may validly cover several names, and the chain must reach an appropriate trust anchor. A valid certificate says nothing about object ownership rules inside the API.",
    "tip": "Do not use insecure TLS bypass flags to make a regular environment work. In a local lab, install and trust a dedicated development certificate authority only within intended tooling, or use a valid certificate for the test hostname.",
    "debug": "Your controlled HTTPS service presents a certificate for test.example but you request api.example and the client reports hostname mismatch. It still connects when verification is disabled. What is the safe repair?",
    "fix": "Use the proper intended service hostname with its correctly configured certificate or obtain a valid certificate covering the actual hostname. Verify trust chain and validity. Keep hostname and certificate verification enabled; turning verification off removes an important authenticity check.",
    "avoid": "Do not disable certificate or hostname verification as a fix for a deployment. TLS protects transport but does not make application access control optional."
  },
  "net-proxies": {
    "memory": "Forward proxy speaks for clients; reverse proxy speaks for servers; balancer selects eligible upstreams.",
    "important": "Load balancing can be connection-level or request-level and the algorithm's visible distribution can vary with keepalive, long-lived sessions and load. Readiness for routing is distinct from liveness of a process. An upstream connection may have its own TLS policy even if the edge terminates client TLS.",
    "tip": "Log a correlation ID on each hop; configure trusted proxy metadata only for known proxies. Test instance failure and graceful drain in a disposable two-instance deployment.",
    "debug": "Local edge health checks /ready on A and B. A is still running but its required dependency has failed. The proxy only checks whether the TCP port opens and sends half the traffic to A. Improve the checks without assuming every dependency must always be in readiness.",
    "fix": "Define application readiness around ability to accept the traffic safely; expose a deliberate readiness check and configure the proxy to remove unready nodes. Keep liveness separate, avoid overly broad dependency checks, and confirm traffic drains/rejoins correctly.",
    "avoid": "Do not add balancing/CDN layers to a trivial local app merely for complexity. Do not trust arbitrary caller-supplied forwarded headers or assume all traffic can be cacheable."
  },
  "net-debug": {
    "memory": "Name → route/connect → TLS → HTTP → application → database. Measure the first failing boundary.",
    "important": "Curl timing fields like time_namelookup, time_connect, time_appconnect, time_starttransfer and time_total are cumulative times from start; subtract adjacent applicable values to estimate phases. A high time-to-first-byte may include queueing, transit and upstream work, not just database time. Averages can hide slow tail requests.",
    "tip": "For your local app, run curl with timing output and correlate one request ID with service durations. Compare p50 and p95 over several repetitions; do not remove timeouts solely to hide a latency problem.",
    "debug": "A local HTTPS trace shows DNS 20 ms, connect 50 ms, appconnect 90 ms, starttransfer 270 ms, total 295 ms. A report adds them to 725 ms. Repair the calculation and identify the largest phase.",
    "fix": "The fields are cumulative: DNS=20, TCP phase=30, TLS phase=40, wait after TLS to first byte=180, transfer=25, total=295 ms. Investigate the 180-ms period by measuring proxy, app and dependency timing with one request ID.",
    "avoid": "Do not infer the whole root cause from a single successful ping or from a high time-to-first-byte alone; separate the measured phases before optimizing."
  },
  "spring-backend": {
    "memory": "Frontend asks; backend decides; storage remembers. Spring supplies infrastructure, not your business decisions.",
    "important": "A successful build only says compilation/package succeeded. A running process might still not be listening on the intended interface, and a successful HTTP response might be generated by a stub rather than performing actual persistence. Learn the boundaries from process to controller to service to database. Boot starts and configures infrastructure; Spring Framework supplies core abstractions.",
    "tip": "Start with one local GET endpoint. Validate startup log, listening port, curl response and then the real state change. Add one dependency or layer at a time and commit after each working step.",
    "debug": "The IDE displays a successful Maven build, but curl localhost:8080/hello fails before HTTP. The beginner immediately changes @GetMapping. What must be checked first?",
    "fix": "Confirm an application process actually started via the main method or Maven Boot goal, read its startup exception/log and actual port/listener, and then retry locally. Only after a connection succeeds should you debug controller mapping.",
    "avoid": "Do not introduce a full Spring server for simple independent Java algorithms that need no web or infrastructure. Running a server does not replace domain design."
  },
  "spring-project": {
    "memory": "POM describes; Maven resolves and builds; the wrapper chooses the tool version; the classpath supplies dependencies.",
    "important": "Dependency management establishes versions; dependencies must actually be declared to become project dependencies. Compile, test and runtime scopes differ. Transitive dependencies can introduce older libraries; a successful IDE run may differ from a clean command-line build if the environment/classpath is not reproducible.",
    "tip": "Commit the Maven wrapper and POM. Run the wrapper's test and package commands from the project root, then inspect dependency:tree when resolving version conflicts. Keep secrets in environment or external config, not the POM.",
    "debug": "A BookVault test compiles in one IDE but a clean Maven wrapper build reports that a third-party class cannot be found. The class was added manually to one IDE project. Repair reproducibility.",
    "fix": "Identify the appropriate official artifact and declare it with the intended Maven scope and a compatible managed version. Reimport, run a clean wrapper test/package on a clean checkout, and avoid manually attaching unexplained JARs.",
    "avoid": "Do not choose inappropriate dependency scopes just to make IDE compilation pass, or add arbitrary JARs manually instead of declaring and resolving dependencies."
  },
  "spring-ioc": {
    "memory": "IoC: framework owns construction. DI: a managed object receives what it needs rather than searching for it.",
    "important": "A Java object can be constructed normally without being a Spring bean; annotations alone do not magically enroll objects created by new. The application context manages bean definitions, creation, dependency resolution and lifecycle. Classpath scanning must include packages containing components, or beans need explicit registration. That distinction also makes plain unit construction possible.",
    "tip": "Keep your @SpringBootApplication entry point in a parent package of components or explicitly configure scanning. Use ordinary constructor injection so domain behavior can also be exercised without a running container.",
    "debug": "A developer calls new LoanService() in a controller after marking LoanService @Service; its injected repository is null. Explain and repair the boundary.",
    "fix": "The manually created object was never wired by Spring. Inject the managed LoanService into the controller through a constructor and keep its repository as a constructor dependency. Verify wiring by running the context and unit-test the service using an explicit fake.",
    "avoid": "Do not make every value object a Spring bean. Plain short-lived domain objects can be constructed directly; use the container where wiring and lifecycle matter."
  },
  "spring-di": {
    "memory": "Ask for a capability by type; let the container supply an implementation; name the choice when the type is ambiguous.",
    "important": "A dependency graph must be satisfiable. Constructor injection highlights required dependencies and allows final references, but two managed implementations of the same type need a selection rule. @Qualifier narrows candidates; @Primary can provide a default, but an explicit qualifier can make a business choice visible. Constructor cycles usually signal confused responsibilities.",
    "tip": "Avoid services that look up beans from the context at runtime just to hide a dependency. When a cycle appears, draw the graph, extract a shared service/port or reconsider which layer owns the action.",
    "debug": "PaymentService constructor accepts Notifier. Both EmailNotifier and SmsNotifier are discovered as beans. Startup reports ambiguity. The product requires email specifically for receipts. Repair without deleting SMS support.",
    "fix": "Mark the receipt constructor parameter with the relevant @Qualifier or define a dedicated receipt-notification abstraction. Test the selected bean and container startup. @Primary is sensible for general defaults but should not obscure the explicit receipt requirement.",
    "avoid": "Do not use a service locator to hide hard dependencies or rely on a candidate-selection annotation to mask unclear ownership between components."
  },
  "spring-scopes": {
    "memory": "Singleton is one bean per context, not one request and not one thread. A scope answers how long and for whom.",
    "important": "Spring's default singleton scope means multiple requests normally call the same object concurrently. Stateless singleton services can safely hold immutable dependencies; mutable request fields create races. Prototype beans obtained by injecting into a singleton at construction are not recreated on every call automatically. Scoped proxies/providers can defer resolution when genuinely needed.",
    "tip": "Keep request data in method arguments/local variables, persisted state or appropriate scoped objects. Add a concurrency test for any service with mutable fields and inspect lifecycle behavior rather than assuming scope grants thread safety.",
    "debug": "Singleton ReceiptService writes userId to an instance field and later reads it while constructing receipts. Concurrent requests A and B sometimes receive the wrong user's receipt. Move only what must be per call.",
    "fix": "Make userId a local variable/argument and pass it explicitly to helper methods; keep shared dependencies immutable where practical. Use proper authorization and test two simultaneous calls with distinct users. Adding volatile alone would not isolate the requests.",
    "avoid": "Do not use mutable singleton fields for request-local state. Do not switch everything to prototype scope to avoid reasoning about concurrency and lifecycles."
  },
  "spring-config": {
    "memory": "Auto-config is conditional suggestions; your deliberate configuration can override or replace parts of them.",
    "important": "Boot decides many defaults based on conditions such as classpath, properties and existing bean definitions. Adding a starter can bring behavior, but absence or presence of a custom bean may change the result. Configuration properties can be sourced from multiple locations with precedence. A profile selects configuration, not a security boundary: production identity/secrets require appropriate separate handling.",
    "tip": "For a local failed or surprising startup, inspect the first actionable cause and condition evaluation report where supported. Record the active profile and effective non-secret settings. Never print all environment variables.",
    "debug": "A local property says server.port=8080 but the service starts on 8082 when a launch argument supplies --server.port=8082. The engineer assumes the file was ignored accidentally. What should be checked?",
    "fix": "Find the effective property sources and precedence; command-line arguments can override application configuration under normal Boot behavior. Remove or intentionally change the override and verify the startup port. Do not duplicate contradictory settings.",
    "avoid": "Do not override broad auto-configuration unnecessarily; first inspect the actual conditional behavior. Profiles alone are not an isolation or security guarantee."
  },
  "spring-mvc": {
    "memory": "DispatcherServlet receives, finds a handler, invokes it, chooses conversion, returns the result.",
    "important": "A mapping has more conditions than its URL, including HTTP method and possibly consuming/producing media types. Successful route selection does not prove argument binding, validation or service execution succeeded. A RestController typically writes returned objects through an HTTP message converter, while a plain Controller may return a view name unless ResponseBody applies.",
    "tip": "First test a minimal route. Use curl -i with the exact method/path/headers, and inspect status and logs. Diagnose 404, 405 and 415 as different handler/contract boundaries before changing the database.",
    "debug": "A local app defines @GetMapping(\"/books\") and no POST mapping. curl -X POST /books gives 405. The developer changes the database schema. Correct the client or controller contract.",
    "fix": "405 means the target method is not supported for the resource. If listing, use GET. If creating a book, define POST /books with body validation, service logic and documented create response. Test each independently rather than modifying persistence to repair routing.",
    "avoid": "Do not use Servlet-stack MVC assumptions for a reactive WebFlux pipeline unchanged, or modify service/database code to repair an invalid method or media type."
  },
  "spring-layers": {
    "memory": "Controller translates; service decides; repository persists; DTO is the public contract.",
    "important": "A service is a useful transaction and invariants boundary because one application operation may need several repository calls. Avoid forcing every controller through a pass-through layer that adds no meaning, but do not let web or persistence details leak everywhere. Entities model persistence identity and relationships; response DTOs intentionally expose a smaller stable contract.",
    "tip": "Build a use case as a vertical slice from route to service through repository. Make service rules easy to unit-test without HTTP, then integration-test storage and HTTP contract separately.",
    "debug": "LoanController queries the repository, checks available copies and saves them in separate uncontrolled steps while another request may borrow the same copy. It returns the full internal Loan entity. Redesign the boundary.",
    "fix": "Move the use case and concurrency-safe reservation invariant into an appropriately transactional service, using atomic/locking/version constraints where needed. Return a whitelisted LoanResponse DTO. Keep controller focused on transport, and test concurrent borrowing plus response privacy.",
    "avoid": "Do not add layers as pure ceremonial pass-throughs when they contribute no boundary; conversely, avoid collapsing permission/persistence/business rules into controllers."
  },
  "spring-aop": {
    "memory": "A proxy is the wrapper around the method call; calls that do not cross the wrapper may not receive its advice.",
    "important": "Proxy-based AOP is useful for cross-cutting behavior such as transactions, metrics and access checks, but not all Java calls are interceptable by a chosen proxy method. Self-invocation generally bypasses proxy advice. Final methods/classes constrain subclass proxies. JDK interface proxies and subclass proxies have different type and interception implications.",
    "tip": "When an annotation appears ineffective, verify the call path reaches a managed proxied bean and the method can be advised. Keep core business invariants explicit rather than depending on mysterious aspects.",
    "debug": "A managed service calls this.saveInTransaction() from another method of the same service; an expected proxy-based @Transactional boundary is not active. Repair the design without manually instantiating the bean.",
    "fix": "Move the transactional operation to a separate appropriately managed service and call it through injection, or make a suitable externally invoked service boundary transactional. Integration-test rollback with an intentionally failed second write in a disposable database.",
    "avoid": "Do not rely on proxy-based advice for calls that do not cross a proxy or for noninterceptable methods; avoid aspects for ordinary domain logic."
  },
  "spring-actuator": {
    "memory": "A running process is alive; ready means safe to receive work; metrics measure; logs narrate.",
    "important": "Health checks indicate selected observations and do not prove all features work end-to-end. An app can listen while a necessary database is unreachable. Readiness and liveness should be designed deliberately; unnecessarily coupling liveness to transient dependency outages can cause restart loops. Actuator endpoint exposure and authorization require their own configuration.",
    "tip": "Keep sensitive actuator endpoints restricted. Test one representative business request, health/readiness behavior and structured logs with a request ID. Keep credentials, session IDs and personal data out of logs.",
    "debug": "Local /actuator/health is UP but POST /books returns a service error. An engineer reports success solely because the process health endpoint is green. What evidence is missing?",
    "fix": "Check whether that health group covers the dependency/operation, then run a real smoke test against POST and check persistence. Inspect sanitized logs, metrics and errors. Configure meaningful readiness/health indicators without assuming a green generic health check proves all workflows.",
    "avoid": "Do not assume public actuator exposure is safe. Do not tie liveness to every transient upstream problem or treat health alone as an end-to-end smoke test."
  },
  "api-rest": {
    "memory": "A resource is a thing; URI locates it; method expresses intent; representation shows it.",
    "important": "A public API is a long-lived agreement with independently deployed clients. Changing fields' types, meanings or status behavior may break them even if the new code works internally. Resource modeling need not map one-to-one with database tables: a summary or a domain action can have a sensible API contract. Stateless requests can still use durable data.",
    "tip": "Before implementing a route, write an example request/response, failure cases and authorization rule. Use a consumer-facing contract rather than printing raw Java objects as ad-hoc JSON.",
    "debug": "A route /executeFindAllBooks() returns a Java class string representation and the client expects structured book JSON. Refactor to a coherent read resource contract.",
    "fix": "Define GET /books with a documented JSON representation, e.g. a bounded list of id/title response DTOs and a consistent status. Do not expose internal method names or persistence details. Test media type and parse the response as JSON.",
    "avoid": "Do not force all domain operations into literal CRUD or expose storage schema as an API just to call it REST. Other styles may better match specialized streaming or RPC use cases."
  },
  "api-methods": {
    "memory": "201 created; 204 no content; 401 identity problem; 403 permission problem. Repeated effect is separate from repeated response.",
    "important": "Successful status codes still communicate different outcomes: 202 means accepted for processing but not necessarily finished; 201 indicates creation, and Location can identify the created resource. A 204 response cannot include content. PUT/PATCH semantics and conditional update policies should be intentionally documented rather than chosen purely by convention.",
    "tip": "Write contract tests for success, absent resource, invalid input, authorization and conflict. Include status, Location and body expectations; don't just check if a request is 2xx.",
    "debug": "A controller returns status 204 with a JSON body {success:true}; the client tries to parse that body and fails. The intended result is deletion without content. Choose a valid fix.",
    "fix": "Return 204 with no response body and have the client avoid JSON parsing for that response, or use an appropriate 200 response if a representation is required by the changed contract. Test status and actual body presence.",
    "avoid": "Do not send bodies with 204. Do not choose methods based on aesthetic URI preferences alone or treat all success codes as identical outcomes."
  },
  "api-dto": {
    "memory": "Input DTO is a form; output DTO is the receipt; entity is the private filing cabinet.",
    "important": "Do not bind writable requests directly to objects with privileged properties. A client should not be able to set ownerId, role, balance or a generated ID just by including JSON fields. Missing and explicit null can mean different things for a PATCH contract; a plain DTO/field assignment may collapse that distinction. Serialization should whitelist public fields.",
    "tip": "Make form and response DTOs different types when their responsibilities differ. Add contract tests for unexpected fields, missing required values and accidental exposure of internal values.",
    "debug": "POST /users binds JSON directly to UserEntity; the entity contains a role field the user is not allowed to choose. A local test payload includes role ADMIN. Repair the input model and verify behavior safely.",
    "fix": "Use a registration DTO containing only allowed inputs, derive role under server policy, and map whitelisted fields explicitly. Also enforce authorization independent of binding. Verify requests cannot assign elevated roles and responses do not reveal sensitive stored fields.",
    "avoid": "Do not reuse persistence entities as public input/output objects when they expose writable or private fields. A PATCH DTO also needs deliberate omitted-versus-null semantics."
  },
  "api-validation": {
    "memory": "Parse first, validate shape, validate business, enforce storage invariants. Every layer has a different job.",
    "important": "Bean validation handles constraints on data such as required lengths or formats. Domain checks such as available inventory can depend on current state and may require a transaction. A pre-check for existing ISBN is not a race-safe uniqueness guarantee: another request can insert after the check. Database constraints and controlled conflict handling protect invariants.",
    "tip": "Check the documented boundary for each error, including syntactically malformed JSON, wrong field type, blank value, duplicate key and missing record. Return safe client errors without exposing stack traces.",
    "debug": "Two locally concurrent requests both pass an application-level existsByIsbn check, then save duplicates. The DTO has @NotBlank and @Size. Why did validation not prevent it?",
    "fix": "Only shape was validated and the check raced. Enforce ISBN uniqueness with a database constraint and handle the resulting conflict consistently, or use an atomic design. Keep the early check only as convenience. Test concurrent duplicate attempts and verify at most one row.",
    "avoid": "Do not use request validation as a replacement for object authorization, domain invariants or database constraints. Never hide unrelated internal bugs as generic successful responses."
  },
  "security-basics": {
    "memory": "Authentication says WHO; authorization says MAY; ownership says WHICH specific object.",
    "important": "Route authorization such as reader-role permission does not imply access to every reader's data. Object-specific authorization must use identity derived from verified credentials and the requested operation/resource, not a body parameter or hidden button. Tests should cover unauthenticated requests, authenticated but forbidden requests, and cross-object access with a permitted role.",
    "tip": "Write a permission matrix for BookVault readers/users/admins, then test the combinations using two disposable reader accounts. Do not reveal private data just because identifiers are hard to guess.",
    "debug": "An authenticated user may access their own /loans/{id}, but the server loads any loan by id and checks only hasRole(READER). A local change of id returns another account's record. Identify the missing constraint.",
    "fix": "Filter/restrict the query by verified principal's allowed ownership or perform an explicit policy check before returning the object. Deny unauthorized objects according to policy. Test both accounts' own and cross-account loans; never trust a caller-supplied identity.",
    "avoid": "Do not rely on route role checks, hidden UI controls, hard-to-guess IDs or authentication alone to authorize a particular user's data."
  },
  "security-chain": {
    "memory": "The filter chain sits before the controller; authenticate, authorize, then the business logic checks access to the specific object.",
    "important": "A SecurityFilterChain selection rule chooses a chain for a request; authorization rules inside that chain determine what it permits. Specific matching should not leave uncovered endpoints. A 401 challenge may originate before the controller, and CSRF-related denial can be separate from credential failure. Basic authentication encodes credentials; it needs protected transport outside local learning.",
    "tip": "Keep a default restrictive chain and test public, protected and modifying routes independently. For browser sessions preserve appropriate CSRF handling, and write negative tests instead of disabling filters to achieve green.",
    "debug": "In a disposable two-user Spring app, /admin/** is protected but an earlier broad permitAll matcher matches every request. An unauthenticated admin-route test succeeds. Fix the authorization order.",
    "fix": "Place specific admin authorization rules before the catch-all, and make the catch-all restrictive. Check chain selection covers the route and run both unauthenticated and nonadmin tests before verifying authorized access. Keep object-level checks separately.",
    "avoid": "Do not add broad permitAll rules or disable security filters to make protected routes work. Matcher and authentication behavior must reflect the intended client and threat model."
  },
  "security-password": {
    "memory": "Hash + salt + adaptive cost is verification, not reversible encryption. A session identifier is a secret key to an active login.",
    "important": "Two secure encodings of the same password may differ because salts are designed to vary; verification uses the encoder's matches procedure. Password encodings store needed algorithm/salt/cost metadata. Fast general-purpose hashes are poor password storage. Never expose encoded hashes in API output; session expiration/revocation and password reset remain separate responsibilities.",
    "tip": "Use a supported PasswordEncoder with measured cost suitable for your environment and a planned migration path; rate-limit authentication attempts, invalidate sessions correctly and store only synthetic test passwords in local demos.",
    "debug": "A local registration test calls encode('demo') twice and compares string equality to check login. It fails, and a developer proposes fixed salts. Repair the verification method.",
    "fix": "Store the first encoded result and call encoder.matches('demo', storedHash). Separate hashes may intentionally differ. Verify a wrong password fails. Do not force identical encodings or log/store real plain-text passwords.",
    "avoid": "Do not use plain SHA-256, reversible encryption, hardcoded secrets or fixed salts for ordinary password storage. Use established passwordless mechanisms if passwords are unnecessary."
  },
  "security-jwt": {
    "memory": "Decode is read; verify is trust; authorize is decide. Access token targets an API, ID token describes authentication.",
    "important": "A signed token is commonly readable and should not carry unnecessary private data. Validation must be based on a trusted signing-key configuration and allowed algorithms, issuer, time and intended audience; the server must not blindly trust values supplied to select its trust configuration. A valid access token may still lack required scope or object permission. OAuth and JWT are not synonyms; access tokens can be opaque.",
    "tip": "Use established resource-server and identity-provider libraries. For local tests, use sanctioned synthetic tokens from a controlled issuer and assert rejection of expired, wrongly issued or wrong-audience tokens. Never paste real access tokens into diagnostic websites.",
    "debug": "A mock API Base64-decodes the middle token segment and accepts claims without checking a signature. It treats a user role read from this payload as trusted. What is missing and how should acceptance be tested?",
    "fix": "Configure a real resource-server validator using trusted issuer/keys and required issuer, audience, time and algorithm constraints; authorize scopes and objects only afterward. A decoded payload is merely input. Test valid and invalid signed synthetic tokens and denied permissions.",
    "avoid": "Do not use JWT just because it is modern; server-controlled sessions or opaque tokens can be more suitable. Never treat decode as verify or use an ID token as a generic API access token."
  },
  "security-web": {
    "memory": "CORS controls which browser origins may read; CSRF prevents unauthorized use of ambient credentials; XSS executes within one's own origin.",
    "important": "CORS is enforced primarily by the browser; it does not authenticate a caller or stop all cross-origin requests from being sent. Cookies sent automatically can enable CSRF even when a malicious origin cannot read the response. A credentialed CORS policy must be narrow, and session-backed modifying requests still need suitable CSRF defenses. XSS defenses and server authorization solve distinct risks.",
    "tip": "Use explicit frontend origins and correct preflight handling, maintain CSRF protection for session credentials, and test allowed/disallowed origins and missing/valid CSRF tokens in a controlled app. Never broadly weaken policy because Postman succeeds.",
    "debug": "A local UI at localhost:5173 reads a public local API but a session-backed POST receives 403. Browser shows the origin is allowed. A developer proposes wildcard CORS and disabling CSRF. Diagnose separately.",
    "fix": "Determine whether authentication, authorization or a CSRF token is missing by inspecting local test logs and actual request status. Configure the intended origin, retain suitable CSRF handling and send the token with the legitimate session request. Test rejection when the required defense is absent.",
    "avoid": "Do not use permissive CORS as authentication or assume blocked browser reads prevent state-changing CSRF. Never blanket-disable CSRF when ambient credentials are accepted."
  },
  "api-reliable": {
    "memory": "Retries repeat requests; idempotency remembers effects; a cursor remembers position; limits protect resources.",
    "important": "A deduplication table needs an identity/operation scope, payload fingerprint, durable result state and a retention policy. A unique constraint helps serialize same-key contenders, but code must define behavior when the original is in progress or failed. An external side effect cannot be made atomic merely by database rollback. Cursor pagination needs stable ordering and a unique tie-breaker; it does not automatically create snapshot consistency.",
    "tip": "Add concurrent idempotency tests, bounded payload/page-size tests, and repeated-key tests across a local restart. Instrument duplicate/conflict rates and use bounded retry policies.",
    "debug": "Two server replicas each use their own in-memory map of idempotency keys. The same account sends the same key/payload once to each replica before either responds; two loan rows appear. Repair durable coordination.",
    "fix": "Scope the key to authenticated user/operation, enforce a database uniqueness rule, and coordinate loan creation plus stored result in an appropriate transaction. Define original-in-progress, same-payload, conflicting-payload and expiry rules. Run two concurrent requests against distinct local instances and verify one loan.",
    "avoid": "Do not promise exactly-once side effects based on an in-memory map or infinite retry; for read-only operations avoid unnecessary dedup storage, and use specific durable semantics for mutations."
  }
});
