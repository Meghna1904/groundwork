"use strict";

// Rows map inclusive upstream line ranges to behavior and a design consequence.
const snipJava = 'src/main/java/com/urlshortener/';
const snipTests = 'src/test/java/com/urlshortener/';
const snipCode = {
  boot: [snipJava+'UrlShortenerApplication.java','startup',[
    [7,9,'Bootstrap configuration','Spring Boot scans the application package and children, and enables auto-configuration. EnableCaching registers annotation-driven caching infrastructure.','Removing EnableCaching alone leaves the explicit StringRedisTemplate operations in place.'],
    [11,14,'Start the process','The JVM calls static main with command-line arguments. SpringApplication.run starts the context and embedded HTTP server from this class.','Moving the entry point outside the package tree can change which beans get discovered.']
  ]],
  controller: [snipJava+'controller/UrlController.java','api',[
    [16,22,'Register and wire the API','Spring detects a REST controller at /api. Lombok generates the constructor for the final service and limiter fields.','An explicit constructor would make the same two dependencies visible without generated code.'],
    [24,25,'Bind and validate POST JSON','MVC deserializes JSON into UrlShortenRequest and applies Valid before entering the method. The servlet request carries connection metadata.','Removing Valid skips DTO constraints. Malformed JSON can fail earlier during binding.'],
    [26,30,'Charge the remote address','getRemoteAddr supplies the limiter key. tryConsume(1) attempts to take a token. If it fails, the controller returns a 429 text body without creating anything.','Behind a proxy the address can represent multiple clients. An identity policy must account for the trusted proxy boundary.'],
    [32,34,'Create and serialize the result','The controller sends the validated DTO to UrlService. On success MVC serializes the response DTO under status 201.','The code has no Location header for creation. Clients receive shortUrl in the body.'],
    [36,40,'Read analytics','MVC extracts the path segment, calls getAnalytics and serializes its DTO under 200. A missing row throws a mapped domain exception.','The endpoint has no account or ownership check in this snapshot.']
  ]],
  redirect: [snipJava+'controller/RedirectController.java','redirects',[
    [14,18,'Wire the redirect controller','Spring discovers a separate root controller and passes it UrlService via the generated constructor.','Keeping this separate leaves the JSON endpoints grouped under /api.'],
    [20,23,'Capture a code','The root route matches one alphanumeric path segment. MVC binds it as a String, then the service resolves its destination.','The dot in /index.html excludes that path. Broadening the mapping risks overlap with other paths.'],
    [25,29,'Return a temporary redirect','URI.create parses the stored destination. ResponseEntity returns 302 Found and a Location header with no response body. The client may make a separate request to that destination.','A permanent redirect may be reused without returning to Snip for later visits. URI parsing can throw for malformed stored values.']
  ]],
  request: [snipJava+'dto/UrlShortenRequest.java','api',[
    [9,13,'Validate the required destination','Lombok Data generates accessors. NotBlank requires a value and Pattern checks a lowercase HTTP or HTTPS prefix.','Parse and validate host and URI structure when required. Prefix matching alone accepts more than valid URLs.'],
    [15,16,'Allow an optional alphanumeric alias','Pattern accepts null. A supplied empty string fails the one-or-more-letter-or-digit check.','DTO validation does not enforce the entity’s 20-character limit.'],
    [18,19,'Read optional wall-clock expiry','JSON binds to LocalDateTime, which has no offset. This field has no future constraint.','An explicit offset or Instant supports consistent comparisons across time zones.']
  ]],
  created: [snipJava+'dto/UrlShortenResponse.java','creation',[
    [8,10,'Define a creation response','Builder supports named assembly in the service. Data supplies accessors for serialization.','An immutable record could express the same wire contract.'],
    [11,14,'Expose a link and timestamps','The DTO exposes shortUrl, optional expiry and createdAt. It omits persistence-only ID and counter state.','Renaming expiry changes the public response contract.']
  ]],
  analytics: [snipJava+'dto/AnalyticsResponse.java','analytics',[
    [8,10,'Define an analytics projection','The service builds this response separately from the JPA row. MVC serializes its accessors.','A separate projection lets persistence change without changing JSON shape.'],
    [11,15,'Expose metadata and count','The payload includes originalUrl, createdAt, expiresAt and clickCount. The web panel renders clicks and creation date.','Public response fields can be narrowed if the product needs analytics privacy.']
  ]],
  conflict: [snipJava+'exception/AliasAlreadyExistsException.java','errors',[
    [3,7,'Represent a known alias conflict','The unchecked exception delegates its message to RuntimeException. The service throws it during the alias precheck and MVC maps it to 409.','A later database constraint failure is distinct from this domain exception.']
  ]],
  missing: [snipJava+'exception/UrlNotFoundException.java','errors',[
    [3,7,'Represent a missing or expired short link','The constructor passes the message to RuntimeException. Redirect supplies distinct messages for missing and expired rows, both mapped to 404.','Separate domain error types would let each outcome select its own policy.']
  ]],
  errors: [snipJava+'exception/GlobalExceptionHandler.java','errors',[
    [12,13,'Centralize MVC exception mapping','RestControllerAdvice applies handlers across controllers and writes return values into HTTP response bodies.','Local handlers are an alternative if endpoints deliberately need different policies.'],
    [15,18,'Produce 404 text','The handler maps UrlNotFoundException to 404 and sends its message in the body.','Changing the body shape affects consumers that expect text.'],
    [20,23,'Produce 409 text','The handler maps AliasAlreadyExistsException to Conflict, using the exception message.','This handler does not catch database constraint exceptions.'],
    [25,32,'Produce 400 field errors','getBindingResult yields field errors. The lambda stores each default message under its field name. HashMap retains one value per key and MVC writes the returned map as JSON.','A list can preserve repeated violations for the same field. A standard error shape would simplify the browser parser.']
  ]],
  entity: [snipJava+'model/Url.java','persistence',[
    [11,19,'Map Java objects to urls','Entity and Table configure the mapping and a unique code index. Lombok adds accessors, constructors and builder. JPA can instantiate through the no-argument constructor.','Versioned migrations make physical column names and constraints verifiable outside application startup.'],
    [21,23,'Generate the identity in PostgreSQL','Id marks the primary key. IDENTITY gets a Long identifier during insert. The automatic short code later uses that ID.','A sequence can allocate an ID before insert and avoid a shared placeholder.'],
    [25,29,'Constrain the URL and code','The destination and code are required, limited to 2048 and 20 characters respectively. The code is unique, including across aliases and generated codes.','Mirror length restrictions in the DTO. Database constraints still arbitrate overlapping writes.'],
    [31,35,'Store creation and optional expiry','createdAt is required. Null expiresAt signifies no business expiry, while both fields use LocalDateTime.','Using a consistent injected clock and offset-aware values improves reproducibility.'],
    [36,39,'Default the click counter','Builder.Default preserves a zero initializer when a builder caller omits clickCount. The database column is required.','Integer has finite range. A larger type and an atomic update address different failure modes.']
  ]],
  repo: [snipJava+'repository/UrlRepository.java','persistence',[
    [9,12,'Derive the persistence operations','Spring Data implements JpaRepository<Url, Long> and derives a query from findByShortCode. Optional carries one match or absence.','A modifying query can implement an atomic click update. Direct SQL makes queries explicit and requires additional mapping.']
  ]],
  limiter: [snipJava+'service/RateLimiterService.java','limits',[
    [12,14,'Hold buckets in JVM memory','A Spring service owns a ConcurrentHashMap from client key to Bucket. Concurrent map operations protect shared access in one process.','Entries have no eviction. Replicas and process restarts have independent bucket state.'],
    [16,18,'Create a bucket lazily','computeIfAbsent uses the supplied key to reuse a bucket, or creates one by calling this::newBucket. The parameter name apiKey refers to the IP at the call site.','Separate get and put calls can let requests obtain different new buckets for one key.'],
    [20,31,'Configure capacity and refill','The factory constructs a bucket with capacity 10 and greedy refill of 10 per minute. The controller consumes one token per validated creation attempt.','The rate and burst size can be tuned independently. A shared quota across instances changes where this state lives.']
  ]],
  contract: [snipJava+'service/UrlService.java','startup',[
    [7,11,'Declare the use-case contract','Controllers call this interface for creation, destination lookup and analytics. Spring supplies UrlServiceImpl in the deployed implementation.','A single implementation can use a concrete class. An interface supplies an explicit substitution boundary.']
  ]],
  service: [snipJava+'service/UrlServiceImpl.java','creation',[
    [22,29,'Wire the orchestration service','Service marks a managed bean. Lombok generates its constructor from repository, encoder and Redis dependencies and an unused Slf4j logger field. implements connects the class to the service interface.','Constructor dependencies are replaceable in service tests.'],
    [31,34,'Read domain configuration and namespace keys','Value injects app.shortener.domain. CACHE_PREFIX scopes destination entries as url:<code>.','Constructor-bound validation could check the base URL before serving requests. A prefix by itself provides no access control.'],
    [36,43,'Enter the transaction and precheck an alias','The controller calls through the Spring-managed transaction boundary. For a nonempty alias, findByShortCode returns an Optional and ifPresent throws the domain conflict only when a row exists.','The precheck can improve errors for existing rows. The unique constraint must still arbitrate concurrent inserts.'],
    [45,51,'Construct a pending row in memory','A builder copies the destination and expiry, records the local clock, initializes clicks, and sets a PENDING code. This block only allocates and fills a Java object.','A shared placeholder in a unique namespace can create contention and interact with a real alias.'],
    [53,55,'Save to obtain an identity','The new entity is saved and its return value is retained. Identity generation typically requires an insert to retrieve the database-generated ID.','Preallocation can give the application an ID before inserting a non-placeholder code.'],
    [56,60,'Pick the final code','A supplied alias is used directly. Otherwise Base62Encoder turns the generated identity into a case-sensitive string. setShortCode mutates the entity.','Aliases and automatic codes share the same uniqueness constraint. A namespace policy or retry policy can make collisions explicit.'],
    [62,64,'Save the final code and publish a cache entry','The second save updates the entity state. Hibernate may defer SQL synchronization. cacheUrl writes Redis inside the service call before the outer JPA commit completes.','Redis is not enlisted in that JPA transaction. After-commit publication can avoid publishing before commit.'],
    [66,71,'Construct the response','The builder includes timestamps and directly concatenates the configured domain with the code. After successful transaction completion, the controller receives this DTO.','Validate the domain and path separator to prevent returning an unintended URL.'],
    [73,80,'Resolve a Redis cache hit','The transactional resolver requests the key from Redis. A nonempty value skips the destination row lookup and expiry comparison, calls incrementClick in PostgreSQL, then returns the string.','A hit still depends on PostgreSQL for the counter. A Redis transport error does not enter the ordinary miss branch.'],
    [82,87,'Check the database on a miss','findByShortCode returns a row or triggers the missing-link exception. Explicit expiry strictly before LocalDateTime.now throws an expired-link exception.','An injected clock lets tests specify the precise equality boundary.'],
    [89,93,'Warm Redis and count the miss','After checking expiry, cacheUrl writes the destination and incrementClick invokes the repository again. The method returns the destination from the first lookup.','Reuse of the loaded entity can eliminate a lookup. A database-side update separately addresses concurrency.'],
    [95,106,'Read analytics without changing counts','The service fetches the code’s row and maps originalUrl, creation, expiry and clickCount into a DTO. It checks existence but does not compare expiry.','Set and test a retention policy independently from redirect expiration.'],
    [108,113,'Update the counter with a read-modify-write','The helper looks up the row. If present, it unboxes the Integer, adds one, stores the result and calls save inside the caller’s transaction.','Two transactions can read the same value. Atomic SQL increment or optimistic versioning with retry can preserve both changes.'],
    [115,125,'Write a destination with a finite TTL','Duration measures remaining whole seconds. Positive values become TTLs. An indefinite link gets seven days of cache lifetime. The Redis value is only the destination.','Cache expiry controls where the next lookup happens. It does not delete the corresponding row.']
  ]],
  encoder: [snipJava+'util/Base62Encoder.java','base62',[
    [5,10,'Declare a stateless component with a fixed alphabet','Spring registers the helper. The alphabet order defines the character at each digit index, and the array length supplies the base.','Changing the alphabet changes encodings. Redirects still look up the stored string as a key.'],
    [12,15,'Handle zero explicitly','The first character is a, and String.valueOf converts a char to String. The positive-input loop cannot emit zero’s digits by itself.','Zero needs separate handling with this loop shape.'],
    [16,22,'Extract digits in reverse order','Remainder chooses the least-significant digit, integer division reduces the remaining quotient, and reversing the StringBuilder produces the final code. For 62, indices 0 and 1 become ba.','Validate nonnegative inputs if using the helper outside generated IDs. Negative values currently produce an empty string.'],
    [24,33,'Decode by multiplying and adding','The loop looks up each character, shifts the accumulator by multiplying by 62 and adds the digit. Live redirects do not call decode.','Unknown characters give index -1, and long arithmetic can overflow. Checked input and arithmetic are alternatives.']
  ]]
};

Object.assign(snipCode, {
  config: ['src/main/resources/application.yml','ops',[
    [1,5,'Name the Spring application','Spring loads this classpath YAML during startup. spring.application.name gives the app a logical name.','External configuration can override defaults.'],
    [6,10,'Resolve the JDBC datasource','The URL prefers SPRING_DATASOURCE_URL, with a JDBC URL assembled from Render host, port and database as fallback. PostgreSQL supplies the JDBC driver. The snapshot removes credential defaults.','Supply credentials through runtime configuration and verify the URL uses the expected JDBC scheme.'],
    [12,20,'Configure Hibernate and SQL printing','ddl-auto update asks Hibernate to adapt the schema. The show and format flags print SQL. The dialect shapes generated SQL.','Reviewable migrations are preferable when production schema changes must be explicit and reversible.'],
    [22,27,'Configure the Redis connection','Spring Data Redis reads endpoint and authentication settings used by StringRedisTemplate.','Redis and PostgreSQL have separate startup, failure and data lifecycles.'],
    [29,34,'Set listener and advertised URL','The app listens on port 8080 by default. app.shortener.domain independently controls the shortUrl prefix.','A deployment’s public address is different from its internal socket address.']
  ]],
  html: ['src/main/resources/static/index.html','browser',[
    [1,9,'Configure the document','The doctype enables standards mode. The head sets encoding and viewport and requests local CSS and an external Inter stylesheet.','Self-hosting would remove the third-party font request. Groundwork displays the source as text.'],
    [10,21,'Declare the decorative backdrop and heading','The browser builds shape elements and the main heading. CSS animates the backdrop.','Keep decorative nodes independent from the app’s interactive state.'],
    [23,44,'Declare creation inputs','The form includes a required URL, an optional alphanumeric alias and a local datetime. IDs are selectors for main.js. Advanced options start hidden.','A button with aria-expanded would expose toggle state and keyboard behavior.'],
    [46,53,'Prepare the hidden result','A link receives the created URL and a button copies it. The script enables the panel on a successful response.','Changing IDs requires updating the matching script selectors.'],
    [55,76,'Declare analytics controls','A separate form receives the short code and a hidden panel holds count and date values.','The small page uses DOM properties for visible state. A component model could help if independent views grow.'],
    [78,80,'Load the DOM behavior','The browser requests the script from the same static root. It registers startup work for DOMContentLoaded.','Deferred scripts or modules can also coordinate execution with parsed markup.']
  ]],
  browser: ['src/main/resources/static/js/main.js','browser',[
    [1,9,'Read DOM references','The DOMContentLoaded callback selects form and result elements by ID. Event handlers close over these references.','Missing markup would return null and break listener registration or later operations.'],
    [11,22,'Create and display a toast','The toast text is inserted with textContent. CSS reads the type and show classes. A timeout clears the visible class.','A previous timer can hide a newer toast. Cancel stale timers and expose status through an accessible live region.'],
    [24,31,'Toggle the advanced controls','A click switches the inline display value between none and grid and updates the static label markup.','A semantic button with aria-expanded would also support keyboard use.'],
    [33,45,'Collect a creation request','The handler stops native navigation, disables submit, reads inputs, and adds optional JSON fields only when present. It appends seconds to the local date-time.','The date-time payload has no zone. Cross-zone behavior needs an explicit API policy.'],
    [47,56,'Send JSON and parse mixed responses','fetch makes a same-origin POST. response.text consumes the body once, then JSON.parse handles structured bodies and its catch wraps text as a message.','A uniform error envelope removes this mixed parsing requirement.'],
    [58,67,'Show the link and reset fields','Successful responses populate link text and href, reveal the result, show a toast and clear inputs.','Check the success body shape if the API can return a different successful response.'],
    [68,81,'Handle errors and restore submit','The UI selects a general message or originalUrl field error. Rejected requests reach catch. finally restores text and enables submission.','Add display handling for customAlias errors and distinguish transport failures from server errors.'],
    [83,94,'Copy the displayed URL','The clipboard promise triggers success UI and a later button reset.','Handle rejection when clipboard permission or the browsing context does not permit writing.'],
    [96,105,'Read and normalize analytics input','The handler trims the input, strips one trailing slash and takes the final path segment. It disables the analytics button during the request.','A URL parser and explicit code validation can make query, fragment and trailing-slash behavior predictable.'],
    [107,118,'Fetch and render analytics','An HTTP success produces JSON. The script displays clickCount and formats createdAt in the browser’s locale.','The server response includes other fields. Define timestamp zone semantics before relying on localized displays.'],
    [120,132,'Handle analytics failures','Non-success responses show a missing-code toast and hide the result. Rejected requests show a network toast. finally reenables the form.','A 404, 5xx and network failure are actionable in different ways.']
  ]],
  css: ['src/main/resources/static/css/style.css','browser',[
    [1,29,'Set shared tokens and baseline styles','Custom properties hold colors and blur tokens. Universal and body rules set box sizing, spacing, typography and canvas size.','Scope resets when native control styling is useful.'],
    [31,79,'Animate the fixed backdrop','Absolutely positioned shapes live in a fixed backdrop. Per-shape values stagger their float animation, whose keyframes move them using transforms.','Reduced-motion styles and less blur can improve accessibility and rendering cost.'],
    [81,108,'Constrain content and set hero typography','The container limits width. Heading styles control alignment, size, letter spacing and accent color.','Fluid text sizing reduces viewport pressure without changing markup.'],
    [110,125,'Style the translucent cards','Shared panel rules set spacing, border, translucency and backdrop blur. Hover styles respond to pointer position.','Provide enough contrast when transparency or blur is unavailable.'],
    [127,149,'Arrange inputs and expose focus','Flex places the field beside the button. Attribute selectors style the input types and focus adds a ring.','Visible focus supports keyboard learners.'],
    [151,170,'Style the button states','The base uses a gradient and padding. Hover adds depth and active state shifts position.','Disabled styling can make pending requests clearer.'],
    [172,209,'Lay out optional fields','The toggle and grid style the additional controls. fadeIn animates their appearance.','Semantic markup and motion preferences can complement these classes.'],
    [211,254,'Format the result link and copy button','The row aligns link and button. Ellipsis truncates displayed text, and the copy button overrides the default gradient.','A narrow display needs space for the copy control and a way to inspect the full link.'],
    [256,297,'Style analytics metrics','Grid, stat cards and type rules visually separate click count and date.','A single-column layout may be useful at high zoom.'],
    [299,325,'Animate toast visibility','A fixed toast moves and fades via the show class, with different success and error border colors.','Visual styling alone does not announce status to a screen reader.'],
    [327,332,'Adapt form grids to mobile','The media query stacks the main flex group and switches advanced options to one grid column.','Test zoom and long content in addition to the default narrow layout.']
  ]],
  pom: ['pom.xml','ops',[
    [1,19,'Declare coordinates and toolchain','The POM inherits dependency and plugin management from Spring Boot 3.2.4 and sets Java 17. SNAPSHOT is the build version.','Pin builds and update versions deliberately. The description is branding.'],
    [21,37,'Select web and data dependencies','Web adds MVC and the server stack. Data JPA supports entity persistence. The PostgreSQL driver is scoped to runtime.','Direct JDBC is an alternative with more explicit SQL and mapping.'],
    [38,53,'Select Redis, Validation and Lombok','These dependencies provide Redis templates, Bean Validation support and build-time boilerplate generation. Lombok is optional for consumers.','Explicit constructors and records can reduce annotation processor reliance.'],
    [54,66,'Include rate limiting and testing','Bucket4j core is pinned at 8.10.1 and the Spring test starter is used only in tests.','Pinning allows reproducibility and requires deliberate upgrades.'],
    [68,84,'Package the executable artifact','The Spring Boot Maven plugin packages the runtime JAR and excludes Lombok from it.','The JAR and its tests can be built independently. The Dockerfile skips test execution.']
  ]],
  docker: ['Dockerfile','ops',[
    [1,7,'Build on a Maven JDK image','The first stage copies POM and sources and creates a JAR with test execution skipped.','Ensure a pipeline or local verification actually runs the tests. The Dockerfile alone supplies no proof.'],
    [9,17,'Run on a Java 17 JRE image','The runtime stage copies just the built artifact and invokes java -jar.','A pinned digest, fixed artifact path and non-root runtime identity can make deployment easier to control.']
  ]],
  compose: ['docker-compose.yml','ops',[
    [1,8,'Build and expose the app','Compose builds the app from the current context and maps host 8080 to container 8080.','Services can communicate by DNS without publishing each port to the host.'],
    [9,19,'Configure dependencies for the app','The app uses service DNS for PostgreSQL and Redis. depends_on supplies startup ordering. Restart controls what Compose does after process exit.','Ordering alone does not prove databases are ready. Add health checks if startup needs a readiness dependency.'],
    [21,32,'Run PostgreSQL with local persistence','The image initializes the database with configured values. Port 5432 is published and a named volume holds data across container replacement.','Manage production access, migrations and backups explicitly.'],
    [34,43,'Run Redis with authentication configuration','Compose publishes Redis 6379 and starts Redis with a password option. The final section declares the PostgreSQL data volume. Literal credentials are replaced by environment references.','Limit network access to storage where only app services require it.']
  ]],
  render: ['render.yaml','ops',[
    [1,9,'Declare the Docker web service','The blueprint gives the service its type, plan, region and PORT setting.','Validate the actual listener and platform health policy when deploying.'],
    [10,29,'Connect managed database properties','Host, port, database, user and password are injected from the named managed database into environment variables.','Keep property names aligned with Spring configuration when moving between environments.'],
    [30,42,'Connect Redis and set the public domain','The blueprint references Redis host and port and supplies APP_SHORTENER_DOMAIN. The published snapshot uses a reserved example domain.','Verify the public base URL and both data connections separately.'],
    [44,55,'Describe backing services','PostgreSQL and Redis have named services with plan and region choices and Redis network allowlist settings.','A deployment blueprint describes intended resources. It does not establish actual capacity or availability.']
  ]],
  readme: ['README.md','startup',[
    [1,1,'Identify the repository','The committed README contains the project name. The POM, configuration and source supply the implementation evidence used in this course.','Add API contracts and explicit setup guidance if maintaining the upstream README.']
  ]],
  webtest: [snipTests+'controller/UrlControllerIntegrationTest.java','tests',[
    [30,45,'Load an MVC test slice','WebMvcTest loads two controllers and MockMvc drives them without a real HTTP server. UrlService and the limiter are replaced by mocks.','A full integration environment is needed to exercise real stores and proxies.'],
    [47,53,'Provide a test bucket','Setup creates a bucket of capacity 100 and stubs the limiter method. The name unlimitedBucket is descriptive.','Use a controlled depleted bucket for a 429 assertion.'],
    [55,71,'Verify the creation HTTP contract','The test writes a DTO as JSON and stubs a successful service. It asserts 201 and shortUrl.','This tests routing and serialization, while database writes are outside the slice.'],
    [73,83,'Verify request validation','An invalid originalUrl yields 400 with a field error in JSON.','Additional cases can cover malformed JSON, missing input and alias length.'],
    [85,92,'Verify 302 and Location','The mock service returns a destination. MockMvc asserts the status and header without fetching the destination.','Service tests separately examine storage behavior.'],
    [94,109,'Verify analytics JSON','The service stub returns originalUrl and clicks and the test asserts status and those fields.','This does not exercise date display in the browser.'],
    [111,120,'Verify the missing analytics status','The service throws the domain exception. MVC advice produces a 404.','Assert body format if clients depend on it.']
  ]],
  servicetest: [snipTests+'service/UrlServiceImplTest.java','tests',[
    [30,51,'Inject test doubles','Mockito provides repository, encoder and Redis mocks. ReflectionTestUtils supplies the domain normally injected by Spring.','Direct calls in this unit test omit the transaction proxy.'],
    [53,70,'Check generated code creation','The mocks supply ID 1 and code b. The test asserts returned URL, two save calls and a seven-day Redis write.','A mock save does not prove ID generation, uniqueness or commit timing.'],
    [72,85,'Check custom alias selection','The repository reports no existing alias, echoes the saved entity, and allows the test to assert myalias in the response.','Also verifying encoder non-use would pin that branch more tightly.'],
    [87,96,'Check known alias conflict','An occupied alias is represented by Optional.of. The assertion checks the domain exception.','A real concurrent uniqueness failure is a separate case.'],
    [98,112,'Check counter update on a cache hit','The mock cache supplies the target and the mock repository supplies a counter row. The test checks the updated count and save call.','Real concurrent stores can behave differently from object mutation in a mock test.'],
    [114,133,'Check cache miss and warming','Redis returns null, the repository returns a row, and assertions check the destination, increment, save and some cache write.','The broad matcher does not assert the specific TTL of that write.'],
    [135,157,'Check analytics presence and absence','One stubbed row supplies the expected projection and an empty Optional exercises the missing path.','Test how expired metadata should be handled if product requirements change.'],
    [159,173,'Check expiry after a miss','With Redis empty and a row expired yesterday, getOriginalUrl throws UrlNotFoundException.','A fixed Clock would support precise boundary tests.']
  ]],
  encodertest: [snipTests+'util/Base62EncoderTest.java','tests',[
    [6,18,'Test a round trip','The test constructs the pure encoder, encodes 100000, decodes and checks equality.','A round trip can pass with a wrong but consistently shared alphabet.'],
    [20,24,'Pin the zero code','The test asserts the exact zero symbol a and decodes it to zero.','Boundary cases such as 61 and 62 can pin the digit transition.'],
    [26,35,'Test a larger ID','The test round-trips 999999999999 and checks its encoded string is shorter than the decimal representation.','Invalid digits, negative numbers and overflow are outside these assertions.']
  ]]
});

for (const [id, [path, lesson, ranges]] of Object.entries(snipCode)) {
  Object.assign(snipSource.files.find(file => file.path === path), {id, lesson, ranges});
}

// Extra function detail alongside each span's implementation and trade-off notes.
const snipBlockContext = {
  'boot.11': ['JVM entry point', 'SpringApplication.run, auto-configuration and component scanning', 'The command-line argument array and the application configuration class', 'A running application context and embedded web server', 'The managed app cannot start through java -jar without an entry point. Moving the entry class can alter scanning.', 'Container startup is convenient for the checked-in executable JAR. No original rationale is recorded.'],
  'controller.24': ['Spring MVC POST /api/shorten', 'MVC message converters and Bean Validation before invoking shortenUrl', 'JSON mapped to UrlShortenRequest, plus servlet request metadata', 'A validated Java request and servlet reference for the controller body', 'Removing Valid permits bad DTO fields into the controller. Removing RequestBody changes argument resolution.', 'Keeping HTTP binding in controllers makes service logic callable without HTTP. The code shows that boundary.'],
  'controller.26': ['UrlController.shortenUrl after validation', 'HttpServletRequest.getRemoteAddr, resolveBucket and Bucket.tryConsume', 'Remote address and the process-local token count', 'A decremented bucket or a 429 response, with no call to create on rejection', 'Moving the check before validation would change the quota accounting for invalid requests.', 'The inline check is visible and route-specific. A filter or interceptor would centralize it if the policy covered more routes.'],
  'redirect.25': ['RedirectController.redirect after service resolution', 'URI.create, HttpHeaders.setLocation and the ResponseEntity constructor', 'The stored destination string', '302 Found with Location and no response body', 'Without Location the client has no destination to follow. A 301 can alter future client behavior and counting.', 'The source comment identifies 302 as a redirect. The repository does not document its choice over other status codes.'],
  'service.36': ['UrlController.shortenUrl through the Spring transaction boundary', 'UrlRepository.findByShortCode, Optional.ifPresent and AliasAlreadyExistsException', 'A validated request with optional customAlias', 'Continue creation or raise a known domain conflict before the first save', 'With the lookup removed, the unique index still protects the code. Conflict handling can shift to a persistence exception.', 'An early user-readable conflict is a plausible reason for the precheck. The source does not record a rationale.'],
  'service.53': ['UrlServiceImpl.shortenUrl after building the Url in memory', 'JpaRepository.save, JPA provider and PostgreSQL identity generation', 'A transient Url with a null ID and PENDING code', 'An entity with an assigned ID, still inside the outer transaction', 'Encoding before this save would have no database identity to use. Preallocating an ID changes that ordering.', 'The source comment explicitly states that the first save is for generating the ID.'],
  'service.56': ['UrlServiceImpl.shortenUrl after identity generation', 'Url.setShortCode and Base62Encoder.encode on the automatic path', 'Optional alias and the assigned long ID', 'A mutated Url entity holding the final code in memory', 'Without this branch a row could retain PENDING. Changing the alphabet changes newly generated codes.', 'Using the ID makes the generated path deterministic. No collision policy for alias overlap is documented.'],
  'service.62': ['UrlServiceImpl.shortenUrl after final code selection', 'UrlRepository.save and the private cacheUrl helper', 'A managed Url with final shortCode, destination and optional expiry', 'A pending PostgreSQL change and, when TTL allows, an independently visible Redis entry', 'Removing the cache call makes first lookup depend on a miss and refill. Removing the second save is a separate change that depends on JPA dirty checking.', 'The comment records saving the final code. The reason for cache publication before commit is undocumented.'],
  'service.73': ['RedirectController.redirect through UrlService', 'StringRedisTemplate.opsForValue().get and incrementClick on a hit', 'A code such as ba and its Redis key url:ba', 'A cached String on hit, storage lookup on miss, or a propagated Redis exception', 'Removing the lookup makes all redirects take the repository path. Removing incrementClick changes analytics even on hits.', 'Caching is present to reuse destinations. The implementation still does database counter work, so performance gains need measurement.'],
  'service.82': ['UrlServiceImpl.getOriginalUrl on a miss or empty value', 'UrlRepository.findByShortCode, Optional.orElseThrow, LocalDateTime.now and isBefore', 'The requested code and a database row with optional expiry', 'A valid Url in memory or a missing/expired domain exception', 'Removing the expiry comparison would let an expired row resolve on a miss. Changing strict isBefore changes the equality case.', 'The code makes a distinction between business expiry and cache lifetime. It does not document the equality policy.'],
  'service.95': ['UrlController.getAnalytics', 'UrlRepository.findByShortCode and the AnalyticsResponse builder', 'A short code from the path and one PostgreSQL row', 'A projection with destination, creation, expiry and count, or a missing-code exception', 'Adding redirect expiry validation here changes whether a learner can inspect expired-link metadata.', 'Serving stored metadata separately is an observed boundary. No analytics retention rule is documented.'],
  'service.108': ['UrlServiceImpl.getOriginalUrl on both successful resolution branches', 'UrlRepository.findByShortCode, Url.getClickCount, Url.setClickCount and save', 'A code whose matching row may exist, with a prior Integer count', 'A new Java count and a pending row change if found', 'Removing this call makes redirects stop recording visits. A column-level increment changes the concurrency guarantee.', 'The helper consolidates both paths. The code does not establish that the counter update is atomic.'],
  'service.115': ['UrlServiceImpl.shortenUrl and the successful redirect miss path', 'Duration.between, LocalDateTime.now and StringRedisTemplate.set', 'A Url entity containing destination, code and nullable expiry', 'A Redis string and TTL, or no Redis write for nonpositive whole-second duration', 'An indefinite TTL changes eviction behavior. Removing the expiry-specific branch can leave stale destinations eligible on hits.', 'The comment documents the seven-day default. It does not identify how that value was chosen.'],
  'encoder.16': ['UrlServiceImpl.shortenUrl for generated codes and Base62EncoderTest', 'StringBuilder.append, indexed alphabet access, integer division and reverse', 'A positive long ID and the fixed alphabet', 'A character string with most-significant digit first', 'Removing reverse swaps the digit significance, except for a single-digit representation. For ID 62 the output would become ab.', 'Iterative division is a direct implementation of positional encoding. The project does not document why this particular alphabet order was chosen.'],
  'encoder.24': ['Base62EncoderTest. Live HTTP handlers look up stored strings.', 'String.charAt and String.indexOf', 'A code string from the same ordered alphabet', 'A long accumulated in memory', 'An unknown character contributes -1. Removing the multiplication would lose digit positions. A validated parser could reject unknown symbols and overflow.', 'The test uses decode to round-trip values. There is no live decode route in this snapshot.'],
  'limiter.16': ['UrlController.shortenUrl', 'ConcurrentHashMap.computeIfAbsent and RateLimiterService.newBucket', 'The caller’s remote address as a String key', 'An existing or newly created Bucket in this JVM', 'Creating a bucket for each call would reset the quota. Sharing a quota across instances requires moving this state.', 'The comment documents the rate’s intent for creation. A cross-instance quota is outside the implementation.'],
  'browser.47': ['The shorten form submit listener', 'window.fetch, Response.text and JSON.parse', 'An originalUrl plus optional alias and expiry serialized to JSON', 'A Response and a parsed DTO or text wrapped as a message', 'Using Response.json directly would reject the text returned for known 409 and 429 outcomes. Removing the JSON header can break conversion.', 'The fallback addresses the observed mixed body formats. A common error schema would simplify parsing.']
};
