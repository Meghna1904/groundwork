backendPart(6,[
{title:"Start from zero",desc:"What a backend is, project setup and dependencies",topics:[
BT("spring-backend","What is a backend and why Spring?","What happens when a user presses Save in an app?",
"Imagine a restaurant: the phone screen is the menu and waiter; the kitchen is the backend. The waiter receives an order, the kitchen checks ingredients and prepares it, and a storeroom holds information. A backend is a program running on a server that accepts requests, applies rules, stores or retrieves data, and sends answers. Spring is a toolkit for building that kitchen; Spring Boot helps set it up quickly.",
"In BookVault, when Meghna taps Add Book, the frontend sends a request containing a title. A Java controller receives it, a service checks it, and a repository talks to storage. The browser receives success or an error. The frontend doesn't directly edit the database.",
"Traditional Java main starts a program. A web application needs a server listening on a port, HTTP request routing, object creation, serialization and configuration. Spring Framework supplies infrastructure such as dependency injection and MVC. Spring Boot adds opinionated defaults, starter dependency sets and an embedded-server launch. You still write the domain rules. A REST controller annotation routes an HTTP request and converts a return value to a response body.",
"Boot does not turn every application into microservices. Start with a single deployable modular monolith. Distinguish your domain, the HTTP adapter and storage. Keep domain rules independent of HTTP and database implementation so tests and future changes don't require a full server. Embedded Tomcat is a server inside your JVM, not your entire application.",
`// BookVaultApplication.java (same package)
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
@SpringBootApplication
public class BookVaultApplication {
  public static void main(String[] args) {
    SpringApplication.run(BookVaultApplication.class, args);
  }
}
@RestController
class HelloController {
  @GetMapping("/hello")
  public String hello() { return "Hello Meghna"; }
}`,
[BF("User asks","A browser sends an HTTP GET request. The backend has not produced an answer yet.",11,0,["BROWSER","GET /hello"],["SERVER","port 8080"],["CONTROLLER","waiting"]),BF("Route request","The embedded server accepts the connection. Spring MVC selects the matching handler.",12,1,["REQUEST","/hello"],["MVC","route matched"],["HANDLER","hello()"]),BF("Run Java","Your Java method returns a String. Boot didn't invent this business logic.",13,2,["MVC","invoke"],["METHOD","hello()"],["RETURN","Hello Meghna"]),BF("Return response","Spring writes the body to an HTTP response, usually with status 200 when successful.",13,2,["SERVER","200 OK"],["BODY","Hello Meghna"],["BROWSER","renders text"])],
BQ("Which part checks business rules?","Backend service","HTML color","TCP port itself","Browser menu only","A service is the natural home for domain rules."),
BQ("What does Spring Boot provide?","Convenient setup and auto-configuration","Automatically written business logic","A replacement for Java","A database in every app","Boot configures infrastructure and dependencies; you supply behavior."),
["Explain frontend, backend, Spring and Spring Boot.","Frontend is the interface; backend receives requests, applies rules and handles data. Spring supplies application infrastructure; Boot simplifies wiring and launching it."],
"On start.spring.io choose Maven, Java, Spring Boot 3.5.x if offered, Java 17 and Spring Web. Generate, unzip and open the project. Add HelloController to the same package; run mvnw spring-boot:run (use mvnw.cmd on Windows). Visit localhost:8080/hello.",
"Expect HTTP 200 with Hello Meghna; stop with Ctrl+C. If port 8080 is occupied, stop the other local server or choose a free server.port. Inspect the startup log.",
"Spring Boot isn't a different language, and an API is not the database.","https://docs.spring.io/spring-boot/3.5/reference/using/index.html","service"),
BT("spring-project","Project structure, Maven & dependencies","Why do Java engineers need Maven when javac already exists?",
"Picture assembling a Lego set. Your instructions say which pieces the set needs, and the store supplies the exact pieces. Maven is the organizer: it downloads libraries, compiles your files, runs tests and packages the project. The pom.xml is the recipe. A dependency is a reusable library instead of implementing everything yourself.",
"Your BookVault needs Spring Web to handle requests. Later it needs Spring Data JPA and PostgreSQL. The starter is a bundle of coordinated libraries; you list it rather than chasing dozens of JAR files. The Maven wrapper provides a consistent Maven launch for teammates.",
"GroupId identifies an organization, artifactId a project, version a particular release. Maven follows a lifecycle (compile, test, package, verify). Source defaults to src/main/java, resources to src/main/resources, tests to src/test/java. The Spring Boot parent/BOM manages many compatible dependency versions; the Boot Maven plugin can create an executable archive. Do not mix Boot 3's Jakarta namespace with old javax.persistence dependencies.",
"Dependencies can be transitive: A depends on B, which brings C. A BOM controls compatible versions but doesn't include every library automatically. Maven's dependency tree exposes selected versions and conflicts. Pin the project baseline, use a wrapper, upgrade intentionally, and confirm builds from a clean checkout. Never commit target/ or secrets.",
`<!-- pom.xml excerpt inside a Boot 3.5 project -->
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
  </dependency>
</dependencies>
# Terminal (Windows: mvnw.cmd)
./mvnw clean verify
./mvnw dependency:tree`,
[BF("Read recipe","Maven reads pom.xml, parent and dependency management.",2,0,["POM","web + test"],["MAVEN","resolve"],["REPOSITORY","libraries"]),BF("Resolve dependencies","The Web starter pulls compatible framework/server dependencies; the test starter has test scope.",5,1,["STARTER","Spring Web"],["LIBRARIES","MVC + Tomcat"],["TEST","JUnit, Mockito"]),BF("Compile and test","Maven compiles application code, then test code, and runs tests in the lifecycle.",14,1,["SRC","Java + config"],["MAVEN","compile/test"],["RESULT","classes + tests"]),BF("Package","The package phase creates the JAR. verify includes configured verification checks.",14,2,["CLASSES","compiled"],["PLUGIN","package"],["JAR","target/*.jar"])],
BQ("Where does POM declare dependencies?","pom.xml","application.log","target/","a database row","pom.xml configures the Maven project."),
BQ("Which scope makes a library available to tests but not the normal runtime?","test","port","main","HTTP","The test scope restricts the dependency to test-related classpaths."),
["Explain Maven, starters, transitive dependencies and a BOM.","Maven builds and resolves dependencies; starters collect related dependencies, transitive ones come indirectly, and a BOM manages compatible versions."],
"Open BookVault's pom.xml. Run dependency:tree and identify Spring MVC, Tomcat, and JUnit. Run clean verify and inspect target. Delete target and rebuild.",
"Build succeeds, tests run and target contains the packaged application. Do not edit downloaded libraries or target artifacts.",
"Maven is a build/dependency manager, not the JVM or web server.","https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html","build"),
BT("spring-ioc","Inversion of Control & the Spring container","Who creates objects in a Spring application?",
"Imagine you run a school canteen. Instead of every student buying a stove, a kitchen provides the shared cooking equipment and the staff. Normally your code calls new to build everything. In Spring, you describe which objects you want managed and the container creates and connects them. This reversal is Inversion of Control (IoC). A managed object is called a bean.",
"BookService needs a CatalogStore. Instead of creating a particular database implementation inside BookService, a container gives it a store. For tomorrow's tests you can supply an in-memory store without editing business rules.",
"The ApplicationContext is a bean factory plus application services. At startup it reads configuration and component metadata, resolves dependencies, constructs eligible beans and applies lifecycle/post-processing. @Component marks a scan candidate; @Service is a specialized component stereotype. @Configuration with @Bean explicitly registers object creation. Component scanning starts from the application package by default.",
"Not every object is a bean (DTOs, entities and short-lived domain objects are usually created normally). Bean definitions are metadata; instances are runtime objects. The container can return proxies for intercepting methods, so identity and concrete class assumptions may be wrong. Avoid hidden lookups through ApplicationContext in normal domain code: dependencies should be visible in constructors.",
`import org.springframework.stereotype.*;
interface CatalogStore { String firstTitle(); }
@Component
class MemoryCatalog implements CatalogStore {
  public String firstTitle() { return "The Silent Patient"; }
}
@Service
class BookService {
  private final CatalogStore store;
  BookService(CatalogStore store) { this.store = store; }
  String firstTitle() { return store.firstTitle(); }
}`,
[BF("Scan","Spring discovers MemoryCatalog and BookService from component scanning.",3,0,["PACKAGE","components"],["CONTEXT","definitions"],["BEANS","not created"]),BF("Create dependency","The container instantiates MemoryCatalog as a managed bean.",4,1,["CONTEXT","create"],["CatalogStore","MemoryCatalog"],["SERVICE","waiting"]),BF("Inject dependency","The container calls BookService's constructor with the existing store bean.",9,2,["STORE","bean #A"],["CONTAINER","resolve constructor"],["SERVICE","bean #B"]),BF("Use service","BookService delegates to the injected interface.",10,1,["SERVICE","#B"],["STORE","#A"],["TITLE","The Silent Patient"])],
BQ("Which object manages Spring beans?","ApplicationContext","HTTP client","Javac alone","PostgreSQL","The application context manages beans and their wiring."),
BQ("Which object is generally not a Spring singleton bean?","A newly received request DTO","A @Service component","A @Component scanner result","An object returned by a singleton @Bean method","Request data is normally made per request rather than globally managed."),
["Define IoC, bean, container and dependency injection.","IoC hands object creation/wiring to Spring. A bean is an object managed by its context; injection supplies collaborators instead of constructing them internally."],
"Add the interface, MemoryCatalog and BookService inside your root package. Add a controller whose constructor asks for BookService and calls firstTitle. Then create a unit test with a fake CatalogStore.",
"The endpoint returns The Silent Patient. Replacing the collaborator in a plain unit test changes the result without starting Spring.",
"Don't annotate every class. DTOs and entities are not automatically global beans.","https://docs.spring.io/spring-framework/reference/core/beans/introduction.html","bean")
]},
{title:"Wiring and configuration",desc:"Make objects configurable, testable and predictable",topics:[
BT("spring-di","Dependency injection: constructors, interfaces & qualifiers","What if two beans implement the same interface?",
"Imagine asking the school office for a pen. If there are two kinds and you don't say which one, the office needs a rule. Dependency injection means a class says what it needs and someone else hands it the thing. A constructor is a clear shopping list: the object cannot be made without its required dependency.",
"BookVault can send reading reminders by email or console. ReminderService asks for a Notifier. When both are registered, Spring needs an explicit choice: @Qualifier names the intended one, or a sensible @Primary marks a default.",
"Spring resolves dependencies by type, then applies qualifiers and other candidate rules. Since a class with a single constructor can receive implicit injection, @Autowired is often unnecessary there. Constructor injection makes required dependencies final and enables plain unit tests. Setter injection can represent optional, changeable dependencies. Field injection hides dependencies and complicates manual construction.",
"Multiple candidates without disambiguation may cause NoUniqueBeanDefinitionException during startup. A constructor dependency cycle cannot generally be satisfied: refactor the dependency direction instead of hiding the cycle with lazy injection. Use a List<Notifier> when all implementations are intentionally required, e.g., a notification fan-out, and handle failures and order explicitly.",
`import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.*;
interface Notifier { void send(String text); }
@Component("emailNotifier")
class EmailNotifier implements Notifier {
  public void send(String text) { System.out.println("Email: " + text); }
}
@Component("consoleNotifier")
class ConsoleNotifier implements Notifier {
  public void send(String text) { System.out.println(text); }
}
@Service
class ReminderService {
  private final Notifier notifier;
  ReminderService(@Qualifier("emailNotifier") Notifier notifier) {
    this.notifier = notifier;
  }
  void remind() { notifier.send("Read today"); }
}`,
[BF("Declare requirement","ReminderService asks for a Notifier rather than constructing one.",15,0,["SERVICE","needs Notifier"],["CANDIDATES","Email, Console"],["CHOICE","pending"]),BF("Ambiguity","Two implementations match the same type. Without a rule, creation can fail.",9,1,["CONTEXT","two candidates"],["EMAIL","matches"],["CONSOLE","matches"]),BF("Select qualifier","The qualifier restricts the candidate to emailNotifier.",15,2,["QUALIFIER","emailNotifier"],["CONTAINER","resolve"],["SERVICE","EmailNotifier"]),BF("Invoke","The injected bean handles the reminder. Service is unaware of delivery mechanics.",18,2,["REMINDER","Read today"],["EMAIL","send"],["CONSOLE","Email: Read today"])],
BQ("Which approach makes required dependencies explicit?","Constructor injection","Global static fields","Field lookup from context","Every service calling new","Constructor requirements are visible and testable."),
BQ("What resolves two same-type candidates deliberately?","@Qualifier","@GetMapping","@Entity","@Test","Qualifier narrows candidate matching."),
["How do you resolve multiple implementations and why constructor injection?","Inject an interface through the constructor, select with qualifier or primary, and keep requirements explicit. Refactor circular dependencies."],
"Remove the qualifier and try startup, then restore it. Construct ReminderService with a lambda Notifier that records messages in a list; call remind.",
"Startup with a qualifier succeeds. With both beans and no unambiguous choice, startup should fail with a dependency error. The fake records Read today.",
"@Autowired is not necessary on a sole constructor. A qualifier is about wiring, not business-level authorization.","https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html","bean"),
BT("spring-scopes","Bean scopes, lifecycle & thread safety","Does one Spring bean mean one object for every request?",
"Imagine a library desk: one librarian may help many students, but each student has a separate book slip. The librarian is shared, while slips belong to individual requests. Spring's default singleton scope creates one bean instance per bean definition in a context, not one object for all Java programs.",
"A BookService singleton receives simultaneous API calls. Local variables inside a method hold request-specific data; storing the current reader in a mutable service field can leak across requests. Keep services stateless. A request-scoped component can hold request-related state when truly needed.",
"Common scopes include singleton (default), prototype (new instance when requested), request and session in web contexts. Initialization occurs after construction and dependency wiring; @PostConstruct may initialize local resources, @PreDestroy supports managed shutdown. For a prototype, the container does not manage destruction after providing it. Injecting a prototype directly into singleton usually resolves it once; providers enable per-use retrieval.",
"Singleton scope is a lifetime constraint, not a lock. Concurrent methods need immutable or properly synchronized state. Avoid expensive network calls at initialization without timeouts and clear failure policy. Use scoped proxies/providers when a shorter-lived bean must be accessed by a longer-lived one. Shut down managed resources gracefully.",
`import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.springframework.stereotype.Service;
@Service
class ReadingService {
  @PostConstruct
  void initialize() { System.out.println("Ready"); }
  String greeting(String user) {
    String result = "Hello " + user; // local per call
    return result;
  }
  @PreDestroy
  void close() { System.out.println("Stopping"); }
}`,
[BF("Instantiate","Context creates the singleton service bean.",5,0,["CONTEXT","create"],["SERVICE","#S"],["REQUESTS","none"]),BF("Initialize","After injection, Spring runs the initialization callback.",6,1,["BEAN","#S"],["CALLBACK","initialize()"],["LOG","Ready"]),BF("Two requests","Two threads share the service, but each invocation has its own result variable.",9,1,["REQ A","Mia"],["SERVICE","#S stateless"],["REQ B","Leo"]),BF("Close context","On normal managed shutdown the destroy callback runs.",13,2,["CONTEXT","closing"],["SERVICE","#S"],["LOG","Stopping"])],
BQ("What is the default scope of a Spring component?","Singleton per context/definition","One per HTTP request","One per method call","One per JVM globally","Singleton scope is context/definition-specific."),
BQ("What prevents a singleton service from leaking user data?","Use request-local variables or safely scoped state","Store current user in a public field","Disable HTTP","Add @Service twice","Singletons are shared; avoid unsafely shared mutable state."),
["Explain bean lifecycle and scope versus thread safety.","Container creates and wires beans, runs applicable callbacks, and shuts managed beans down. Scope controls lifetime; it does not provide synchronization."],
"Add ReadingService and route two names through it. Observe Ready once on startup and Stopping on normal shutdown. Explain what would break if result became a shared field.",
"Different greetings remain independent; lifecycle logs occur for the shared service. The code doesn't need a synchronized greeting because it uses no shared mutable state.",
"Singleton does not imply thread-safe or exactly one object across all application contexts.","https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html","bean"),
BT("spring-config","Auto-configuration, annotations & external settings","How does Boot know what to configure?",
"Think about buying a new phone: common settings are preselected, but you can change them. Boot detects the libraries you include and sets up helpful defaults only when conditions match. You keep control: configuration says what port, database location and service settings you want.",
"In BookVault, adding Spring Web enables HTTP infrastructure; setting server.port makes the local server run on a different port. A dev configuration might use a local database, while production takes its URL and credentials from secure external settings, not committed code.",
"@SpringBootApplication combines configuration, component scan and auto-configuration enabling. Boot's conditional configuration examines classpath, bean presence and properties. User-provided beans can cause many defaults to back off. application.properties/YAML supplies externalized settings. @ConfigurationProperties binds structured values; @Value can inject a single property. Profiles activate environment-specific configuration.",
"Configuration has precedence: command-line args and environment variables can override files under Boot's rules. Never depend solely on profiles for access control. Bind typed properties, validate required values and fail early. Inspect the condition evaluation report (--debug) when an expected configuration doesn't activate; never blindly disable auto-config just to suppress a startup exception.",
`# src/main/resources/application.properties
server.port=8081
bookvault.max-books=100
# Java: typed configuration class (Java file)
# @ConfigurationProperties(prefix="bookvault")
# record BookSettings(int maxBooks) {}
# Register with @ConfigurationPropertiesScan
# or @EnableConfigurationProperties(BookSettings.class)
# Terminal: override port for one local run
./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8082`,
[BF("Classpath","Spring Web on classpath enables relevant servlet auto-configuration.",2,0,["STARTER","web"],["BOOT","evaluate condition"],["SERVER","candidate"]),BF("Read defaults","Config file supplies port 8081 and max-books=100.",3,1,["FILE","8081"],["ENVIRONMENT","merge settings"],["SERVER","8081"]),BF("Override property","A command-line setting overrides the file port for this run.",9,1,["FILE","8081"],["CLI","8082"],["EFFECTIVE","8082"]),BF("Launch","The server listens using the effective property.",9,2,["BOOT","start"],["SERVER","8082"],["CLIENT","GET :8082/hello"])],
BQ("What does auto-configuration depend on?","Classpath, beans and conditions","Frontend colors","You manually adding every servlet","Database row count","Conditional defaults depend on runtime context."),
BQ("What will the last shown run use as its port?","8082","8081 always","80 always","100","The command-line property overrides file port in this example."),
["Describe Boot auto-configuration and configuration precedence.","Boot imports conditional infrastructure based on classpath, properties and existing beans. External config supplies values; higher-priority sources can override defaults."],
"Set server.port=8081, start and visit :8081/hello. Run the override with 8082. Add a dev profile file with another harmless setting and activate it explicitly.",
"Server startup logs the selected port. The same Java code works with different environment settings.",
"Auto-configuration isn't magic code generation. Inspect conditions and effective config rather than guessing.","https://docs.spring.io/spring-boot/3.5/reference/features/external-config.html","service")
]},
{title:"Building real applications",desc:"MVC, layers, cross-cutting behavior and a running project",topics:[
BT("spring-mvc","Spring MVC and the first controller","Who decides which Java method runs for an HTTP request?",
"Imagine a receptionist who reads the room number on a slip and sends it to the correct teacher. DispatcherServlet is the central entry point for Spring MVC requests. A controller is a teacher assigned to a particular room (route). The return value becomes a response.",
"In BookVault, GET /books/42 means 'show book 42'. Spring MVC matches a method with a path variable, converts the value to long, calls your handler and serializes the returned BookView record as JSON when a suitable message converter is configured.",
"The servlet container receives HTTP; DispatcherServlet dispatches via handler mappings and handler adapters. @RestController combines @Controller and response-body behavior. @GetMapping declares an HTTP method/path. @PathVariable reads a segment; @RequestParam reads query parameters; @RequestBody deserializes content. ResponseEntity explicitly controls status, headers and body.",
"Controller responsibility is HTTP translation. Handle validation and exception mapping at the boundary, but keep rules in services. Avoid returning managed JPA entities directly, mixing response status with internal errors, or running long blocking tasks on a constrained thread pool. Consider request-size limits and timeouts before production.",
`import org.springframework.web.bind.annotation.*;
record BookView(long id, String title) {}
@RestController
@RequestMapping("/books")
class BookController {
  @GetMapping("/{id}")
  BookView get(@PathVariable long id) {
    return new BookView(id, "Never Lie");
  }
}`,
[BF("Receive HTTP","The browser requests GET /books/42.",5,0,["CLIENT","GET /books/42"],["MVC","find mapping"],["HANDLER","unselected"]),BF("Match route","The request method and pattern match; id is converted to long 42.",6,1,["PATH","/books/42"],["VARIABLE","id = 42"],["METHOD","get(42)"]),BF("Return DTO","Handler returns a plain Java record rather than building JSON manually.",7,2,["CONTROLLER","get(42)"],["JAVA RECORD","42, Never Lie"],["CONVERTER","serialize"]),BF("Send JSON","A message converter writes the JSON representation to the response.",7,2,["CONVERTER","JSON"],["STATUS","200"],["BODY","{id:42,title:Never Lie}"])],
BQ("Which annotation extracts 42 from /books/42?","@PathVariable","@PostConstruct","@Entity","@Bean","PathVariable binds the path placeholder."),
BQ("What does @RestController usually change about return values?","They are written as response bodies via conversion","They must be SQL statements","Only HTML view names are allowed","It creates a new HTTP server per method","ResponseBody semantics write returned content instead of treating strings as view names."),
["Explain request lifecycle from socket to controller and response.","Container receives HTTP; DispatcherServlet chooses a handler, binds inputs, calls controller/service, then converts return values or maps exceptions to an HTTP response."],
"Add BookController in the root package. Visit /books/42 and /books/abc. Observe the JSON and invalid numeric path behavior.",
"42 returns a JSON record; abc cannot convert to long and should result in a client error. The example is deliberately hardcoded until the repository lesson.",
"REST controller is not the application domain; avoid putting all CRUD rules inside endpoint methods.","https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods.html","request"),
BT("spring-layers","Controller, service, repository & DTO boundaries","Where does every piece of Java backend code belong?",
"Think of a hospital: reception collects a patient's information, the doctor decides treatment, and records staff retrieve files. A controller handles communication, service makes decisions, repository retrieves/stores data, and DTO is the little form you pass between systems. Each has a job.",
"BookVault's add endpoint translates JSON to AddBook; BookService checks title and creates a Book; a repository handles storage. If storage switches from memory to PostgreSQL, the service needs only its repository contract. Separate Java records for requests and responses avoid exposing persistence details.",
"Layering helps separate changes. Inject services into controllers and repositories into services via interfaces where meaningful. A data transfer object carries values crossing the HTTP boundary; domain object models behavior or state. Repository abstraction handles persistence. Here a simple concurrent collection is an educational substitute, not durable storage.",
"Layers are not law: avoid unnecessary pass-through classes for trivial features, but keep trust boundaries and invariants explicit. A transaction belongs around an operation that must be atomic, usually service use cases. Validate client shape at boundary and invariants in the domain/service. Prevent persistence entities, secrets and internal identifiers from becoming public inadvertently.",
`import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;
record AddBook(String title) {}
record BookView(long id, String title) {}
@Repository
class BookStore {
  private final Map<Long,BookView> books = new ConcurrentHashMap<>();
  private final AtomicLong ids = new AtomicLong();
  BookView add(String title) {
    var book = new BookView(ids.incrementAndGet(), title);
    books.put(book.id(), book);
    return book;
  }
}
@Service
class BookService {
  private final BookStore store;
  BookService(BookStore store) { this.store = store; }
  BookView add(AddBook input) {
    if (input.title() == null || input.title().isBlank())
      throw new IllegalArgumentException("Title required");
    return store.add(input.title().strip());
  }
}
@RestController
class AddBookController {
  private final BookService service;
  AddBookController(BookService service) { this.service = service; }
  @PostMapping("/books")
  BookView add(@RequestBody AddBook input) { return service.add(input); }
}`,
[BF("Accept form","Controller binds a JSON body to AddBook.",33,0,["CLIENT","{title: Never Lie}"],["CONTROLLER","request DTO"],["SERVICE","waiting"]),BF("Check rule","Service checks title is nonblank and strips surrounding whitespace.",24,1,["DTO","Never Lie"],["SERVICE","validate"],["STORE","waiting"]),BF("Persist demo","In-memory store assigns an ID and inserts into its map.",14,2,["SERVICE","add title"],["STORE","generate ID"],["MAP","1 → Never Lie"]),BF("Respond","A BookView DTO moves back through controller and is serialized.",33,2,["STORE","BookView"],["CONTROLLER","JSON converter"],["CLIENT","id=1, title=Never Lie"])],
BQ("Where should durable storage access ordinarily live?","Repository/adapter","HTML template","DTO field","Controller URL","Repositories abstract access to data."),
BQ("Why return BookView instead of exposing every entity field?","Control the external contract","Automatically secure all requests","Avoid having to use HTTP","Prevent Java compilation","DTOs decouple external data from internal representation."),
["Explain the layer responsibilities and DTO.","Controller translates HTTP; service applies business rules; repository handles data; DTO makes input/output explicit. Dependencies should generally flow inward toward rules."],
"Replace the earlier demo controller or use a new package/project to avoid duplicate routes/records. Add the excerpt classes in suitable files, POST a JSON title using Postman or curl. Then try a blank title.",
"Valid title returns a DTO with a generated ID (this teaching POST returns 200; Part 7 improves to 201). Blank title fails; Part 7 adds explicit validation/error mapping. Restart resets memory.",
"Calling a repository directly from every controller may couple HTTP behavior to persistence and scatter rules.","https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html","request"),
BT("spring-aop","AOP, proxies & cross-cutting concerns","How can Spring add behavior around a method without rewriting it?",
"Imagine entering a scientific laboratory: a guard checks your entry and records your exit, but the scientist still performs the experiment. A proxy acts like the guard around a Java method. Aspect-oriented programming separates concerns that repeat across many business methods, such as timing, authorization or transactions.",
"BookVault needs to measure methods that save books. Instead of adding a stopwatch everywhere, an around advice can record an elapsed duration before/after the service call. Transactions also commonly work by intercepting calls through a Spring proxy.",
"Spring AOP commonly creates proxies of Spring-managed beans. A pointcut chooses eligible join points (Spring AOP focuses on method execution); advice runs before, after or around invocation. @Aspect plus AOP support can declare advice. Around advice must call proceed to execute the target when intended, preserve return values/exceptions, and handle cleanup in finally.",
"Proxy-based interception typically requires calls to travel through the proxy. Internal self-invocation (this.other()) bypasses normal proxy interception, a common reason @Transactional settings don't take effect. Final/private methods differ by proxy mechanism; avoid relying on implementation quirks. AOP is not an excuse to hide essential domain control flow. Keep advice small and test failure paths.",
`// Add spring-boot-starter-aop for this aspect.
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;
@Aspect @Component
class TimingAspect {
  @Around("execution(* com.example.bookvault.BookService.*(..))")
  Object time(ProceedingJoinPoint p) throws Throwable {
    long start = System.nanoTime();
    try { return p.proceed(); }
    finally {
      System.out.println("ns=" + (System.nanoTime()-start));
    }
  }
}`,
[BF("Call proxy","Caller holds an injected proxy rather than calling the raw target.",6,0,["CALLER","add()"],["PROXY","matches pointcut"],["TARGET","waiting"]),BF("Before","Around advice stores start time.",8,1,["PROXY","start time"],["ADVICE","proceed()"],["TARGET","not called yet"]),BF("Execute","proceed calls the target service method and preserves its outcome.",9,2,["ADVICE","proceed"],["TARGET","business rule"],["RESULT","BookView or error"]),BF("After","finally calculates duration even when method throws; original result or failure propagates.",11,1,["TARGET","complete"],["ADVICE","log duration"],["CALLER","result/error"])],
BQ("What executes target code in around advice?","proceed()","@Entity","Thread.sleep","return null always","proceed continues the invocation chain."),
BQ("Why can internal this.method() calls bypass Spring AOP?","They do not pass through the proxy","Java cannot call its own methods","HTTP serialization intercepts them","AOP requires SQL","Proxy-based interception applies when a call passes through proxy."),
["Explain aspect, advice, pointcut and proxy caveat.","Pointcut selects method executions; advice surrounds them via proxy, preserving semantics. Self-invocation may bypass proxy-based interception."],
"Add the starter and adapt the package in pointcut to your application. Invoke add through the controller and inspect elapsed log. Throw an error; verify log still appears and error is not swallowed.",
"Both successful and failing calls through the proxy produce timing logs. The code does not log request bodies or secrets.",
"An annotation is metadata; it does not guarantee behavior if the relevant infrastructure/proxy is absent.","https://docs.spring.io/spring-framework/reference/core/aop/proxying.html","security"),
BT("spring-actuator","Starter project checkpoint, logging & Actuator","How can you tell a backend has really started and is healthy?",
"Imagine opening a bakery in the morning. Turning on the lights (process running) doesn't mean the ovens and ingredients are ready (application healthy). Logs are the bakery diary, and a health endpoint is a short status board. You need both a visible signal and proof the actual operation works.",
"BookVault's local application starts, responds to /hello and returns a JSON result. With the Actuator starter, /actuator/health exposes basic health status. Logs show startup, endpoint outcome or error context. Never log passwords, authorization headers or complete private payloads.",
"Add spring-boot-starter-actuator; health endpoint aggregates available health indicators, and configured exposure/access controls determine reachability. Use SLF4J parameterized logging through your chosen logging implementation. Server starts only when the application context is created; inspect startup failures including wrong dependencies, unresolved beans, invalid properties or port conflicts.",
"Health checks differ: liveness indicates whether process should be restarted; readiness determines whether it should receive traffic. Avoid restart loops caused by dependency health incorrectly used as liveness. Monitor business request latency/error rate in addition to health. Limit management endpoint exposure and use appropriate authentication/network controls; configuration inspection endpoints can reveal sensitive data.",
`<!-- Add in pom.xml dependencies -->
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
# application.properties (local learning)
management.endpoints.web.exposure.include=health
# Terminal
./mvnw clean verify
./mvnw spring-boot:run
curl http://localhost:8080/actuator/health`,
[BF("Build","Dependencies and tests must resolve before launching.",9,0,["MAVEN","verify"],["JAR","build output"],["STATUS","tests pass"]),BF("Start context","Spring creates beans, resolves config and opens the web server.",10,1,["BOOT","initialize"],["SERVER","8080"],["LOG","started"]),BF("Check health","Actuator health route reports status according to indicators.",11,2,["CLIENT","GET /actuator/health"],["ACTUATOR","indicators"],["STATUS","UP (example)"]),BF("Verify feature","Send a real endpoint request; health alone isn't enough.",11,2,["CLIENT","GET /hello"],["APP","response"],["RESULT","Hello Meghna"])],
BQ("What does health UP alone prove?","Configured health checks passed at that moment","Every possible API works","No security bugs","All tests always pass","Health is a limited signal."),
BQ("Which information should not be logged?","Passwords and bearer tokens","Request correlation ID","HTTP status","Safe timing metric","Secrets must not be written to logs."),
["What are logging, health checks, readiness and liveness?","Logs capture events, health checks expose state, readiness controls receiving traffic, liveness indicates restart need. Validate business behavior separately."],
"Finish the starter BookVault project: app starts, GET /hello, a valid POST, a failing blank title, and /actuator/health. Keep a README of commands and observed output.",
"Record the exact output and failure; do not mark mastered until you can explain why each layer exists. Set server port back to 8080 if changed.",
"Exposing every actuator endpoint publicly can reveal confidential configuration. Enable only necessary ones with proper controls.","https://docs.spring.io/spring-boot/3.5/reference/actuator/endpoints.html","test")
]}
]);
