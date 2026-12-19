iqLessonBank(6,`
@spring-backend
What is a backend?¦Server-side software handles business rules, persistence, integrations and responses to clients.
What does Spring Boot simplify?¦It supplies opinionated dependency management, auto-configuration and application startup conventions for Spring applications.
What is Spring Framework versus Spring Boot?¦Framework supplies core container, MVC and other infrastructure; Boot builds on it with defaults and tooling.
Why use Java for server code?¦Static typing, libraries, mature JVM tooling and concurrency support make it practical; architecture still matters.
What is a web server in Boot?¦An embedded server such as Tomcat accepts HTTP and dispatches requests to the application.
Does every Boot app need HTTP?¦No. Batch, CLI and messaging applications can use Boot without a web server.
How does embedded server differ from an external server?¦Embedded server starts in the application process; external deployment hosts the application in separately managed server infrastructure.
What is a service boundary?¦A component or process exposes a contract and hides implementation details.
Can Boot replace knowledge of HTTP and SQL?¦No. Its abstractions still depend on underlying protocol and database semantics.
What is business logic?¦Domain decisions and invariants independent of serialization or transport concerns.
Why avoid starting with microservices?¦Separate processes introduce network failures, deployment complexity and consistency costs before needed.
A request succeeds but no row is stored; which layers would you inspect?¦Check controller mapping, service behavior, repository call, transaction commit and database logs.
Two developers need an identical build. What should they share?¦Source, wrapper, dependency versions, configuration contract and reproducible build instructions.
What is a modular monolith?¦One deployable application with clearly defined internal module boundaries.
How does Boot differ from a full application server?¦Boot can run standalone with embedded dependencies; a traditional server may provide a wider managed runtime.
@spring-project
What is a Maven POM?¦XML project model defining coordinates, dependencies, plugins and build configuration.
What is Spring Initializr?¦A generator for a Boot project with selected language, build tool and dependencies.
Why use the Maven wrapper?¦It downloads and runs the configured Maven distribution, reducing developer version differences.
What is a starter dependency?¦A curated dependency descriptor bringing related libraries for a particular capability.
What does @SpringBootApplication combine?¦Configuration, auto-configuration and component scanning annotations.
What does SpringApplication.run do?¦Bootstraps an application context, loads configuration and starts application infrastructure.
Where does Maven put compiled and packaged output?¦Usually in target under the project root.
What does mvn package do?¦Executes lifecycle phases through package, including tests by default and artifact creation.
Why can a missing web starter cause no HTTP endpoint?¦The servlet stack and embedded server auto-configuration may be absent.
Why place the main class in a root package?¦Default component scan searches its package and descendants.
An app reports port already in use. What do you check?¦Identify the process binding the port or configure a different server port; don't terminate unknown processes.
A jar opens but lacks dependencies. What did you miss?¦Check Boot repackage plugin and executable artifact rather than plain Maven library jar.
What is a dependency management BOM?¦A list of compatible dependency versions imported into dependency management.
What does the condition evaluation report show?¦Reasons auto-configurations matched or did not match available classes, properties and beans.
Why inspect dependency:tree?¦Find resolved versions, transitive dependencies and conflict paths.
@spring-ioc
Define inversion of control.¦Framework manages construction, wiring and lifecycle rather than application manually controlling all objects.
What is a Spring bean?¦An object managed by the Spring container.
What is ApplicationContext?¦Spring container API exposing managed beans, resources, events and environment features.
How do @Component and @Bean differ?¦Component registers scanned classes; Bean describes an object returned by a configuration method.
Why is an ordinary new object not automatically a bean?¦Container must register and manage it to supply injection and lifecycle infrastructure.
What is component scanning?¦Discover eligible classes in configured packages and register bean definitions.
What is a bean definition?¦Metadata describing how container should construct and configure a bean.
When does a singleton bean normally initialize?¦During context refresh unless lazy or otherwise deferred.
Can a bean be created by an external factory?¦Yes, a configuration method or other supported bean registration mechanism can delegate to one.
Why avoid using getBean everywhere?¦Service locator hides dependencies and complicates testing compared with explicit injection.
A class has @Service but isn't found. Why?¦It may lie outside scanning scope, be excluded or belong to a different context.
Two beans are created with identical types. Is this illegal?¦No; injection by type may be ambiguous unless qualified or otherwise resolved.
What is a BeanPostProcessor?¦Container extension that can inspect or transform bean instances around initialization.
What is @ConditionalOnMissingBean for?¦Boot auto-configuration can provide a default only when a matching bean is absent.
What is lazy bean initialization's tradeoff?¦Faster initial startup can defer configuration errors and latency to first use.
@spring-di
What is dependency injection?¦A collaborator is supplied to an object rather than constructed or located by that object.
Why prefer constructor injection for required dependencies?¦Makes requirements explicit, supports immutability and enables straightforward unit tests.
How does Spring resolve constructor dependencies?¦It matches registered candidates by type and applicable qualifier/primary rules.
What is @Qualifier?¦Metadata restricting eligible candidates for a dependency.
What is @Primary?¦Preference among compatible candidates when one bean must be selected.
Can one constructor omit @Autowired?¦Yes, a single constructor on a bean is eligible without the annotation.
What is setter injection useful for?¦Genuinely optional or configurable collaborators, not hiding required dependencies.
What is dependency inversion principle?¦High-level policy depends on abstractions rather than concrete low-level implementations.
Why avoid field injection?¦Required dependencies are less explicit and manual construction for tests is awkward.
Is injecting interfaces always necessary?¦No. Prefer meaningful abstractions where variation or decoupling warrants them.
A service has circular constructor dependencies. What should you do?¦Redesign responsibility boundaries or mediator; avoid using lazy proxies merely to conceal cycles.
How would you replace an email provider in tests?¦Inject its interface and pass a fake/mock to the service constructor.
What is ObjectProvider?¦Allows programmatic optional, lazy or multiple candidate access through container.
How can a collection of beans be injected?¦Inject a typed List or Map so Spring supplies matching beans.
Where does @Order matter?¦Ordering eligible collections or ordered infrastructure, not general singleton initialization order.
@spring-scopes
What is Spring singleton scope?¦One shared bean instance per bean definition per container.
How does prototype scope differ?¦The container creates a new instance when requested; it does not manage full destruction lifecycle.
What is request scope?¦One bean instance per HTTP request within a supported web context.
Is a singleton Spring bean thread-safe?¦No; shared mutable state requires safe concurrency design.
Why prefer stateless service beans?¦Request state stays local, reducing races between concurrent calls.
What is session scope?¦One bean instance associated with a web session.
What does @PostConstruct do?¦Lifecycle callback after dependency injection on supported managed beans.
What does @PreDestroy do?¦Cleanup callback on managed destruction, with scope-specific limitations.
Why doesn't prototype injection into a singleton create a new bean on every method call?¦Dependency is resolved when singleton constructed; use a provider or scoped proxy for fresh retrieval.
Can two contexts have singleton objects of the same class?¦Yes, Spring singleton scope is container-local.
A shared service stores current user's name in a field. Why is that dangerous?¦Concurrent requests may overwrite state and leak user data.
What if an HTTP-scoped bean is injected into a singleton?¦Usually inject through scoped proxy/provider so access resolves within active scope.
What is a scoped proxy?¦A proxy delegates calls to the current object resolved for the active scope.
Does prototype destruction happen automatically?¦Not generally; client must handle cleanup after container creates it.
When can a ThreadLocal leak occur in a server?¦If thread-pool workers retain per-request state because cleanup is missing.
@spring-config
What is externalized configuration?¦Separating environment-specific settings from application binaries.
What are Spring profiles?¦Named activation conditions for beans and configuration documents.
What is application.properties?¦Conventional Boot configuration file containing key-value settings.
What is @Value used for?¦Injecting specific property values or supported expressions into components.
Why prefer @ConfigurationProperties for related settings?¦Structured type-safe binding, validation and clearer configuration ownership.
How can environment variables configure Spring Boot?¦A process-provided named value that may override an application setting according to property precedence.
Why separate dev and prod config?¦Database addresses, secrets and operational limits differ without changing business code.
What causes a missing required placeholder?¦No applicable configuration source supplies a required value.
Should production passwords be in application.yml?¦No; inject through appropriately protected runtime configuration or secret manager.
How can config values be validated early?¦Bind typed properties and apply validation constraints at startup.
A config says port 8080 but app listens on 9090. Why?¦A higher-precedence property source may override the file.
Your app fails to start after a profile change. How debug?¦Check active profiles, effective settings, condition report and required dependencies.
What is relaxed binding?¦Boot supports compatible forms of property names across configuration sources.
What is a configuration metadata processor?¦Generates property metadata to assist tooling and discovery.
What is config import?¦Spring Boot can import additional configuration sources using spring.config.import.
@spring-mvc
What is Spring MVC?¦Servlet-based web framework using controller mappings, argument resolution and response handling.
What is DispatcherServlet?¦Front controller coordinating handler selection, invocation and response handling.
What does @RestController mean?¦Controller whose handler return values are written to the response body by default.
What is @GetMapping?¦Shortcut for matching HTTP GET requests to a controller method.
What is @PathVariable?¦Binds a URI template value to a handler parameter.
What is @RequestParam?¦Binds request parameters, commonly query parameters, to handler arguments.
What converts a Java object to JSON?¦An HTTP message converter such as Jackson-based JSON conversion.
What is ResponseEntity?¦Represents response status, headers and body.
What causes HTTP 404 before reaching a service?¦No route matches the path or the requested resource is deliberately not found.
Why should controller logic be thin?¦Separates transport adaptation from reusable business rules.
GET works but POST receives 405. Why?¦Path may match, but no mapping supports that HTTP method.
A route returns a Java object but client sees bad JSON. What inspect?¦Message converter, DTO fields, serialization settings, content negotiation and response headers.
What is HandlerInterceptor?¦MVC hook around handler processing, distinct from servlet filters.
What is content negotiation?¦Selecting response representation based on request capabilities and server support.
What is @ControllerAdvice useful for?¦Shared controller concerns such as global exception handling and binding.
@spring-layers
What is a controller's responsibility?¦Translate HTTP input/output and delegate application use cases.
What belongs in a service?¦Business decisions, use-case orchestration and often transaction boundaries.
What belongs in a repository?¦Persistence access through a storage abstraction.
Why separate layers?¦Clear responsibilities improve testing, changes and reasoning.
What is a DTO?¦An explicitly shaped data transfer object separating API contract from internal domain/persistence objects.
How does a controller call a service?¦Typically constructor injection of a service dependency.
How does a service call a repository?¦Through an injected persistence abstraction rather than mixing SQL with HTTP handling.
What is a domain invariant?¦A rule that must hold for valid business state.
Why not return entities directly?¦Can expose internal fields, lazy relationships and unstable schema-coupled API shapes.
Is every method required to use all three layers?¦No; use appropriate boundaries without adding empty wrappers mechanically.
A controller contains duplicate borrowing-limit rules. How refactor?¦Put the invariant into domain/service logic and reuse it across entry points.
A product wants to change JSON format without altering tables. What helps?¦DTO and mapping layer decouple transport from persistence representation.
What is a hexagonal architecture port?¦An interface representing an application boundary to or from external adapters.
What is a transaction script?¦A use-case style that implements business logic procedurally inside a transaction.
What makes a service too large?¦Unrelated responsibilities, unclear domain boundaries and difficult isolated testing.
@spring-aop
What is AOP?¦Aspect-oriented programming separates cross-cutting behavior such as transactions or auditing from target logic.
What is a Spring AOP proxy?¦An intermediary wrapping a target bean and applying advice to eligible method calls.
What is an aspect?¦A modular collection of cross-cutting advice and matching pointcuts.
What is a pointcut?¦Predicate selecting join points for advice.
What is advice?¦Behavior run before, after, around or on exceptions at a matched join point.
What join points does proxy-based Spring AOP support?¦Method execution join points on proxied objects.
Why can self-invocation bypass advice?¦Call on this does not cross the external proxy boundary.
What is around advice?¦Advice that controls invocation of the target and can act before or after it.
Can AOP intercept every private or final method?¦No; proxy strategy and method visibility/finality restrict interception.
Why avoid AOP for every business rule?¦Hidden control flow makes critical business behavior hard to discover and test.
A @Transactional method calls another annotated method internally; what may fail?¦Self-invocation can prevent the inner method's transaction advice from taking effect.
A latency aspect logs an exception then suppresses it. Why questionable?¦It changes business semantics; preserve failures unless explicitly designed otherwise.
What is a JDK dynamic proxy?¦Java runtime-generated proxy implementing interfaces.
What is a class-based proxy?¦A subclass proxy relying on overridable methods, with restrictions on final classes/methods.
What is AspectJ weaving versus Spring AOP?¦Weaving modifies bytecode/execution join points; default Spring AOP intercepts through proxies.
@spring-actuator
What is Spring Boot Actuator?¦Production-oriented endpoints and integration hooks for monitoring and management.
What does a health endpoint report?¦Health indicator aggregate, with status/details according to configuration.
What is a health indicator?¦Component contributing a named health result.
Does UP guarantee every request will succeed?¦No; it reports configured health checks at a moment.
What is the difference between health and metrics?¦Health summarizes condition; metrics record measurements and trends.
What is the purpose of /actuator/info?¦Exposes configured application information.
Why restrict management endpoints?¦They may reveal internals or provide privileged operations.
How does Actuator integrate with Micrometer?¦Micrometer records meters and exports via configured registry integrations.
What is a meter tag?¦A dimension for grouping measurements; avoid unbounded values.
What is readiness versus liveness?¦Readiness decides traffic eligibility; liveness assesses whether restart may be needed.
Health is UP but DB query latency spikes. What should you inspect?¦Latency metrics, pool utilization, DB plans/locks and request traces.
A public user sees internal health details. What is wrong?¦Restrict exposure, details and authorization according to deployment policy.
What is an observation in Micrometer?¦An instrumented operation that can produce metrics and tracing data through handlers.
What causes high-cardinality metric costs?¦Unbounded tag values such as request IDs create many time series.
Should liveness fail whenever external DB goes down?¦Often no; cascading restarts can worsen outage. Evaluate readiness and dependency-specific behavior.
`);
