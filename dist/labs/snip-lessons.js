"use strict";

const snipLessons = [
  {id:'startup', title:'Java, Maven and Spring startup', needs:[], foundation:['runtime','spring-project','spring-di'],
    beginner:'A class is a plan for an object. A method is an action. Think of startup as opening a workshop: Maven packages the tools, the JVM opens the doors and Spring assigns the tools to each worker.',
    intermediate:'The JVM starts main. SpringApplication builds a context of beans and injects dependencies into the final fields populated by Lombok-generated constructors. Spring MVC registers handlers and serves the static front page.',
    advanced:'Auto-configuration depends on classpath and properties. The main class is above controllers, services and components in the package tree. A transaction proxy can wrap the managed service. The tests that construct that service through Mockito bypass this lifecycle.',
    example:'interface Encoder { String encode(long id); }\nclass Worker {\n    private final Encoder encoder;\n    Worker(Encoder encoder) { this.encoder = encoder; }\n    String code() { return encoder.encode(62); }\n}',
    pitfall:'An annotation supplies metadata. The framework or build tooling must interpret it. Use constructor injection when a dependency is required. Avoid hiding required collaborators in global objects.',
    refs:[['boot',7],['service',22],['contract',7],['pom',18]], recall:['Who starts the web server and wires UrlService?','The JVM calls main, then SpringApplication creates the managed context and embedded server. The context injects the UrlService implementation into controllers.']},
  {id:'browser', title:'HTML, CSS and the browser event loop', needs:['startup'], foundation:['net-http','api-rest'],
    beginner:'HTML is the form on a counter. CSS is how the counter is laid out. JavaScript is the clerk who reacts when you submit the form, waits on the back office and writes down the answer.',
    intermediate:'main.js captures DOM nodes by ID after DOMContentLoaded. An async submit handler prevents the browser’s native form navigation and changes DOM properties around a fetch promise. CSS controls layout and transitions.',
    advanced:'DOM properties and disabled buttons carry the current UI state. Messages are written with textContent. The last toast timer can race a newer toast, and client-side validation is a usability layer while the server remains the trust boundary.',
    example:'const form = document.querySelector("form");\nform.addEventListener("submit", async event => {\n  event.preventDefault();\n  const response = await fetch("/status");\n  document.querySelector("output").textContent = String(response.status);\n});',
    pitfall:'fetch can resolve with HTTP 404 or 500. Check response.ok before treating it as success. Plain DOM event handlers fit a small page with a few forms. Consider a component state model if interactions become harder to coordinate.',
    refs:[['html',24],['browser',34],['browser',77],['css',327]], recall:['Where is Snip’s frontend state stored?','Mostly in DOM properties such as input values, disabled flags, class names and display styles. There is no separate frontend state store.']},
  {id:'api', title:'HTTP, JSON, MVC and validation', needs:['browser'], foundation:['api-methods','spring-mvc','api-dto','api-validation'],
    beginner:'A request is a letter with an address and instructions. The method says what to do. JSON is the form inside the letter. A response status is the receipt.',
    intermediate:'POST /api/shorten binds JSON to UrlShortenRequest. Bean Validation checks fields before the route body runs. A valid request proceeds to the limiter and service, which can produce a 201 DTO response.',
    advanced:'Separate transport decoding, constraint validation and domain invariants. A valid JSON string with an HTTP scheme prefix still needs semantic URL checks if the product requires a valid absolute destination. Concurrent uniqueness belongs in the database.',
    example:'@RestController\nclass PingController {\n    @GetMapping("/ping")\n    ResponseEntity<String> ping() { return ResponseEntity.ok("pong"); }\n}',
    pitfall:'HTML form rules and Bean Validation solve different problems. Use DTO constraints for input shape. Use database constraints for invariants that must survive concurrent writers.',
    refs:[['controller',24],['request',11],['errors',25],['created',11]], recall:['What happens before shortenUrl consumes a rate-limit token?','MVC binds the request JSON and validates the DTO. Binding or validation failure can prevent the method body from running.']},
  {id:'base62', title:'Numbers, strings and Base62', needs:['startup'], foundation:['methods'],
    beginner:'Just as decimal uses ten symbols, Snip has an alphabet of 62. Imagine adding more labels to each slot on an odometer so it needs fewer slots for the same count.',
    intermediate:'The remainder of ID divided by 62 selects the last digit. Integer division drops that digit. Repeat, then reverse. With the repository alphabet, 0 is a, 61 is 9 and 62 is ba.',
    advanced:'The alphabet and ordering are part of the encoding. The digit count grows logarithmically. Decode folds left and can overflow a long or accept an invalid digit as -1. Generated codes are identifiers, never proof of ownership.',
    example:'long n = 62;\nint lastDigit = (int) (n % 62);  // 0\nlong remaining = n / 62;         // 1',
    pitfall:'Base62 changes representation. Use it for compact identifiers in URLs. Treat authentication and visibility as separate product requirements.',
    refs:[['encoder',8],['encoder',12],['encoder',24],['encodertest',20]], recall:['Why does Base62Encoder reverse the builder?','Remainder yields digits from least significant to most significant. Reversal emits the conventional most-significant-first code.']},
  {id:'persistence', title:'PostgreSQL, JPA and transaction boundaries', needs:['startup'], foundation:['jpa-entity','jpa-repo','jpa-context','jpa-tx','jpa-locks'],
    beginner:'A Java Url is the card on your desk, and the database row is the library’s copy. A transaction groups changes as one unit so the library does not keep only half the planned update.',
    intermediate:'Url is mapped to urls. JpaRepository supplies save and derives findByShortCode from the field name. IDENTITY obtains the ID from the database. Spring wraps the service call in a transaction, and Hibernate synchronizes managed entities.',
    advanced:'An identifying insert and later tracked change have separate timing from commit. The unique index is the correctness boundary for codes. A JPA transaction does not give Redis rollback semantics. Row updates, isolation and constraint timing depend on the real store.',
    example:'interface BookRepository extends JpaRepository<Book, Long> {\n    Optional<Book> findByTitle(String title);\n}',
    pitfall:'Calling save does not imply commit. Use a transaction to group related database writes, and study locks or atomic updates when overlapping writes must preserve correctness.',
    refs:[['entity',21],['repo',10],['service',37],['service',63]], recall:['Where should concurrent uniqueness be guaranteed?','At the unique database constraint. A service-level lookup can improve a message, but two requests can both observe absence before either writes.']},
  {id:'creation', title:'Create links, aliases and expiry', needs:['api','base62','persistence'], foundation:['spring-layers','jpa-tx','api-reliable'],
    beginner:'Like a coat check, Snip records where your coat went and hands you a shorter label. You can request your own label if the database has no matching one.',
    intermediate:'The service prechecks an alias, creates a PENDING row, saves for the identity, chooses the alias or Base62, saves again, writes Redis and returns the short URL and timestamps.',
    advanced:'PENDING occupies a shared unique namespace. Row synchronization and cache publication have different lifetimes. A Redis failure can interrupt the method, while a later PostgreSQL failure can leave a previously written cache key.',
    example:'String code = customAlias == null ? encoder.encode(id) : customAlias;\nString shortUrl = baseUrl + code;',
    pitfall:'Distinct numeric IDs ensure distinct encodings for the fixed alphabet, while custom aliases can still overlap those strings. Choose a collision policy and verify it against real unique constraints.',
    refs:[['service',39],['service',54],['service',56],['service',63]], recall:['Why does Snip save before it encodes the ID?','The entity uses database-generated identity. The first save obtains it; the service can then encode it or choose the supplied alias.']},
  {id:'redirects', title:'Resolve, cache and redirect', needs:['creation'], foundation:['api-methods','sd-cache','sd-consistency'],
    beginner:'The cache is a sticky note on the desk. Snip can find the address there quickly. It still visits the ledger to record the click.',
    intermediate:'GET /{shortCode} checks Redis. A miss loads the row, checks expiry and warms Redis. Successful resolution increments clicks and returns the stored target. The controller responds with 302 and Location.',
    advanced:'The cache-hit branch does not recheck expiresAt in the row. Whole-second TTLs approximate business expiry. Redis failure differs from a missing key. A 302 instructs the client to do another request and leaves subsequent destination behavior outside Snip.',
    example:'return ResponseEntity.status(302)\n    .location(URI.create("https://example.org/docs"))\n    .build();',
    pitfall:'Cache lifetime and link lifetime differ. Use caching when measured load and latency justify the consistency and failure-handling work it adds.',
    refs:[['redirect',21],['service',76],['service',85],['service',115]], recall:['Does a Redis hit avoid the database?','It skips the database destination lookup, then reads and saves the database counter through incrementClick.']},
  {id:'analytics', title:'Read analytics and preserve counts', needs:['redirects'], foundation:['jpa-locks','jpa-context','sd-data'],
    beginner:'A scoreboard can miss a point when two people read the same number and both write the same next number. The database can perform the increment in one operation.',
    intermediate:'getAnalytics reads the Url row directly and builds a DTO. The browser shows the count and locally formatted creation date. Redirect increments use a read, Java addition and save.',
    advanced:'Two transactions can read clickCount = 7 and both write 8. A version check can detect a conflicting update. An atomic UPDATE can increment in the database. Asynchronous aggregation adds a lag and needs retry semantics.',
    example:'UPDATE urls SET click_count = click_count + 1\nWHERE short_code = ?;',
    pitfall:'The tracked count is an application-side redirect measure. It does not prove the destination loaded. Use separate product metrics if you need delivery or conversion data.',
    refs:[['controller',36],['service',96],['service',108],['browser',113]], recall:['Why can two successful redirects yield one additional click?','Both can read the same old counter and save old + 1. A transaction alone does not force the increment to occur atomically.']},
  {id:'limits', title:'Rate limiting and service boundaries', needs:['api'], foundation:['security-web','sd-scaling','sd-resilience'],
    beginner:'A basket holds ten tokens. One is spent each time you use the creation desk. The basket refills gradually so a short burst can fit inside the quota.',
    intermediate:'Bucket4j tracks tokens. A ConcurrentHashMap lazily creates a bucket for the servlet remote address. This check is in the creation controller only. An empty bucket returns 429.',
    advanced:'The map’s lifetime and quota are process-local. Reverse proxies influence address identity. Multiple replicas and unbounded key retention complicate a global quota. This project has no authentication, roles or background cleanup.',
    example:'if (!bucket.tryConsume(1)) {\n    return ResponseEntity.status(429).body("Try again later");\n}',
    pitfall:'A rate limiter controls request volume. Add an identity and authorization policy separately if product requirements include accounts or protected analytics.',
    refs:[['controller',26],['limiter',14],['limiter',22],['controller',36]], recall:['Which route consumes a token in this snapshot?','Only POST /api/shorten, after request binding and validation. Redirect and analytics bypass this check.']},
  {id:'errors', title:'Follow exceptions to HTTP responses', needs:['api','redirects'], foundation:['api-validation','api-reliable'],
    beginner:'An exception is a report that a step could not complete. The controller advice translates a few known reports into messages a caller understands.',
    intermediate:'GlobalExceptionHandler turns UrlNotFoundException into 404 text, AliasAlreadyExistsException into 409 text, and Bean Validation field failures into 400 JSON. The limiter returns 429 directly.',
    advanced:'The handlers are narrow. Database constraint violations, malformed URI parsing errors and Redis outages do not all reach one of these domain mappings. A uniform error contract can preserve stable machine-readable reasons while hiding internals.',
    example:'@ExceptionHandler(LinkMissing.class)\nResponseEntity<String> missing(LinkMissing ex) {\n    return ResponseEntity.status(404).body("Link unavailable");\n}',
    pitfall:'Use exceptions for exceptional domain outcomes at the service boundary. Measure and report unexpected failures separately from expected 4xx responses.',
    refs:[['errors',15],['errors',20],['errors',25],['controller',29]], recall:['Why does the frontend try to parse the creation response as JSON and then fall back?','Success and validation can return JSON. Alias conflict and rate limiting return text, so the fallback wraps that text as a message.']},
  {id:'tests', title:'Read the test pyramid from the code', needs:['creation','analytics','errors'], foundation:['test-junit','test-mockito','test-mvc','test-integration'],
    beginner:'Test a gear on the workbench, then test how it fits into the machine. Different tests answer different questions.',
    intermediate:'Base62EncoderTest exercises a pure class. UrlServiceImplTest substitutes stores and encoder through Mockito. UrlControllerIntegrationTest uses MockMvc and mocked services to exercise routing, validation and response shapes.',
    advanced:'The MVC name says integration, but its annotation configures a slice. No checked-in test in this commit starts actual PostgreSQL and Redis. Real store tests expose unique constraints, TTL behavior and transaction boundaries that mocks cannot reproduce.',
    example:'@Test void encodesZero() {\n    assertEquals("a", new Base62Encoder().encode(0));\n}',
    pitfall:'A mock verifies behavior at the stub boundary. Use deterministic unit tests for logic, MVC slices for HTTP contracts, and backing-store tests for integration semantics.',
    refs:[['encodertest',20],['servicetest',30],['webtest',30],['webtest',85]], recall:['What does the controller redirect test prove?','With a service stub that returns a target, the MVC route replies with 302 and a Location header. It does not exercise Redis or real click updates.']},
  {id:'ops', title:'Package, configure and deploy', needs:['startup','persistence','redirects'], foundation:['spring-config','docker-image','docker-compose','cloud-deploy','cloud-observe'],
    beginner:'A container packages a known set of tools and a startup command. Configuration is the address book you hand the package when it arrives.',
    intermediate:'Maven packages an executable JAR. Docker builds it in a Maven image, then uses a Java 17 runtime image. Compose connects app, PostgreSQL and Redis locally. The Render blueprint wires hosted services with environment values.',
    advanced:'Application startup ordering and data readiness are different. The snapshot enables Hibernate schema update and SQL printing, and the Docker build skips test execution. Think through migration review, rollback, telemetry and separate store health.',
    example:'FROM eclipse-temurin:17-jre-alpine\nCOPY app.jar /app.jar\nENTRYPOINT ["java", "-jar", "/app.jar"]',
    pitfall:'A running process does not establish database or Redis readiness. Keep environment-specific configuration outside versioned source. Use secret references and check endpoint health before routing traffic.',
    refs:[['docker',7],['compose',16],['config',7],['render',11]], recall:['Why are there two Docker stages?','Maven and the JDK build the application in the first stage. The JAR is copied to a smaller Java runtime environment for execution.']}
];

const snipActors = {
  jvm:['Java / Maven', ['pom',18]],
  spring:['Spring Boot', ['boot',11]],
  browser:['Browser DOM', ['browser',34]],
  mvc:['Spring MVC', ['controller',24]],
  service:['UrlService', ['service',38]],
  limiter:['Bucket4j', ['limiter',22]],
  encoder:['Base62', ['encoder',12]],
  db:['PostgreSQL', ['entity',11]],
  redis:['Redis', ['service',115]],
  advice:['Error advice', ['errors',12]],
  target:['Destination', ['redirect',25]]
};

// Each transition includes the input/output state displayed during playback.
const snipFlows = [
  {id:'startup', title:'Application startup', steps:[
    ['jvm','spring','Start the JVM','java -jar app.jar','The JVM calls main, which hands the configuration class and arguments to Spring.', ['boot',11]],
    ['spring','service','Build the context','UrlRepository, Base62Encoder, StringRedisTemplate','Spring discovers and constructs the service, repositories and controllers through auto-configuration and scanning.', ['service',22]],
    ['spring','db','Configure the datasource','PostgreSQL JDBC URL from configuration','Hibernate uses the PostgreSQL mapping and schema update settings.', ['config',6]],
    ['spring','mvc','Register HTTP handlers','POST /api/shorten, GET /api/analytics/{shortCode}, GET /{shortCode}','The embedded server dispatches requests through Spring MVC.', ['controller',16]],
    ['mvc','browser','Serve the static frontend','GET / → index.html','The static HTML loads CSS and JavaScript. DOMContentLoaded binds browser event handlers.', ['html',78]]
  ]},
  {id:'create', title:'Create a generated link', steps:[
    ['browser','mvc','Send JSON','POST /api/shorten · {"originalUrl":"https://example.org/docs"}','The browser disables submit and serializes the form.', ['browser',43]],
    ['mvc','limiter','Validate and charge the client','address → bucket → consume 1','The request DTO passes validation before the controller consumes a token.', ['controller',25]],
    ['mvc','service','Enter the service transaction','originalUrl = https://example.org/docs','No alias is present, so the alias precheck is skipped.', ['service',37]],
    ['service','db','Save and obtain the identity','{id:62, shortCode:"PENDING", clickCount:0}','The example database assigns identity 62 on the first save.', ['service',54]],
    ['service','encoder','Choose the code','62 → ba','Remainder and division extract digits, then reversal yields ba.', ['encoder',16]],
    ['service','db','Save the final code','shortCode = ba','The managed row holds the new code. Hibernate can defer the SQL update until synchronization.', ['service',63]],
    ['service','redis','Cache before commit','url:ba → https://example.org/docs · TTL 7 days','There is no explicit expiry in this example. Redis publication is separate from PostgreSQL commit.', ['service',123]],
    ['mvc','browser','Return the link','201 · {"shortUrl":"http://localhost:8080/ba","expiry":null,"createdAt":"2026-01-01T10:00:00"}','After the transaction succeeds, the controller sends JSON and the browser shows the link.', ['controller',33]]
  ]},
  {id:'alias', title:'Create a link with alias and expiry', steps:[
    ['browser','mvc','Send optional fields','{"customAlias":"Docs","expiry":"2026-01-01T10:01:00"}','Along with originalUrl, the form includes an alphanumeric alias and local date-time.', ['browser',43]],
    ['mvc','limiter','Validate and charge','Docs matches the alias pattern → consume 1','DTO binding and validation finish first.', ['request',15]],
    ['service','db','Check availability','findByShortCode("Docs") → empty','A matching row would throw AliasAlreadyExistsException.', ['service',39]],
    ['service','db','Save and replace PENDING','{id:62, shortCode:"Docs", expiresAt:"2026-01-01T10:01:00"}','The service obtains an ID and chooses the alias rather than encoding the ID.', ['service',56]],
    ['service','redis','Use the remaining TTL','url:Docs · 60 seconds if the clock is 10:00:00','The cache writer computes remaining whole seconds and only writes for a positive result.', ['service',117]],
    ['mvc','browser','Return 201','http://localhost:8080/Docs','The response includes the chosen alias in shortUrl and the supplied expiry.', ['service',66]]
  ]},
  {id:'hit', title:'Redirect from a Redis hit', steps:[
    ['browser','mvc','Request the short path','GET /ba','Spring matches the alphanumeric code at the root.', ['redirect',21]],
    ['service','redis','Look up the target','GET url:ba → https://example.org/docs','A nonempty string takes the cache-hit branch.', ['service',76]],
    ['service','db','Record a click','clickCount 0 → 1','incrementClick reads the row and saves its updated count in the redirect transaction.', ['service',108]],
    ['mvc','browser','Send the redirect','302 Found · Location: https://example.org/docs','The response directs the client to another URL.', ['redirect',25]],
    ['browser','target','Follow Location','GET https://example.org/docs','The destination receives a separate request from the client.', ['redirect',27]]
  ]},
  {id:'miss', title:'Redirect from a Redis miss', steps:[
    ['browser','mvc','Request the short path','GET /ba','The controller passes the captured code to UrlService.', ['redirect',22]],
    ['service','redis','Check the cache','GET url:ba → null','The miss proceeds to the database lookup.', ['service',76]],
    ['service','db','Resolve a valid database row','{shortCode:"ba", expiresAt:null, clickCount:3}','The service checks presence and business expiry.', ['service',82]],
    ['service','redis','Warm the cache','SET url:ba → https://example.org/docs · TTL 7 days','cacheUrl attaches a finite TTL even for an indefinite link.', ['service',123]],
    ['service','db','Record a click','second findByShortCode → clickCount 4','The counter helper queries the row again.', ['service',108]],
    ['mvc','browser','Return 302 and Location','Location: https://example.org/docs','The controller builds the redirect from the stored URL.', ['redirect',27]]
  ]},
  {id:'analytics', title:'Read analytics', steps:[
    ['browser','mvc','Request analytics','GET /api/analytics/ba','The page normalizes input to its final slash-separated segment.', ['browser',99]],
    ['mvc','service','Bind the code','shortCode = ba','The controller delegates directly to getAnalytics.', ['controller',36]],
    ['service','db','Read the saved row','clickCount = 4 · createdAt = 2026-01-01T10:00:00','The DTO is built from PostgreSQL. This path does not update the count or use Redis.', ['service',96]],
    ['mvc','browser','Render the JSON','200 · Total Clicks: 4','The browser fills the count and formats the creation date in its locale.', ['browser',110]]
  ]},
  {id:'expired', title:'Reject an expired link', steps:[
    ['browser','mvc','Request a short link','GET /ba','The alphanumeric route enters the redirect service.', ['redirect',21]],
    ['service','redis','Observe a miss','GET url:ba → null','Without a cached value the service reads PostgreSQL.', ['service',76]],
    ['service','db','Reject the expired row','expiresAt < now → UrlNotFoundException','The redirect does not reach the click helper or create a new cache entry.', ['service',85]],
    ['advice','browser','Send the domain error','404 · Short URL has expired','Advice maps the exception to a text body.', ['errors',15]]
  ]},
  {id:'validation', title:'Reject invalid input', steps:[
    ['browser','mvc','Send an invalid API request','POST /api/shorten · {"originalUrl":"docs"}','An API client can send a payload independently of the HTML form checks.', ['request',11]],
    ['mvc','advice','Reject during validation','originalUrl → URL must start with http or https','MVC raises MethodArgumentNotValidException before calling the controller method.', ['errors',25]],
    ['advice','browser','Return field errors','400 · {"originalUrl":"URL must start with http or https"}','The field errors map becomes the response body.', ['errors',30]]
  ]},
  {id:'limit', title:'Reject a depleted creation bucket', steps:[
    ['browser','mvc','Submit a valid destination','POST /api/shorten','The DTO passes the Bean Validation checks.', ['controller',25]],
    ['mvc','limiter','Attempt to spend a token','remaining tokens = 0 → false','The controller uses the bucket attached to the servlet remote address.', ['controller',26]],
    ['mvc','browser','Return a throttling response','429 · Rate limit exceeded. Try again later.','The service is not invoked, so no row or cache entry is written.', ['controller',29]]
  ]},
  {id:'conflict', title:'Reject an existing alias', steps:[
    ['browser','mvc','Submit a chosen alias','POST /api/shorten · customAlias = Docs','The alias has valid syntax and the bucket allows the request.', ['controller',28]],
    ['service','db','Find the existing code','Optional<Url> is present','The service throws AliasAlreadyExistsException before building a new row.', ['service',40]],
    ['advice','browser','Return the conflict','409 · Alias \'Docs\' already exists','The handler returns the domain exception’s text.', ['errors',20]]
  ]},
  {id:'encode', title:'Walk through Base62 encoding', steps:[
    ['service','encoder','Enter the encoder','input = 62, base = 62','The generated-code branch passes the row ID. The zero branch is skipped.', ['encoder',12]],
    ['encoder','encoder','Extract the least-significant digit','62 % 62 = 0 → append a · quotient 1','The builder holds a and the loop continues with input = 1.', ['encoder',18]],
    ['encoder','encoder','Extract the next digit','1 % 62 = 1 → append b · quotient 0','The builder now holds ab. An input of zero ends the while loop.', ['encoder',19]],
    ['encoder','service','Put digits in display order','reverse(ab) → ba','The returned String is stored as the code by the creation service.', ['encoder',21]]
  ]},
  {id:'count', title:'Model two overlapping click updates', steps:[
    ['service','db','First transaction reads','T1 observes clickCount = 7','This is a modeled interleaving of two successful redirects. The helper first reads the row.', ['service',109]],
    ['service','db','Second transaction reads','T2 also observes clickCount = 7','The query alone does not reserve the next count. Both Java objects hold the same old value.', ['service',109]],
    ['service','db','First transaction saves','T1 sets 8 and commits','The stored value becomes 8. The Java expression assigned an absolute number.', ['service',110]],
    ['service','db','Second transaction saves its computed value','T2 also sets 8 · final count can be 8','Without an atomic increment or a version check, the second update can overwrite the first result. Check the real database to confirm this interleaving.', ['entity',38]]
  ]}
];
