backendPart(9,[
{title:"How to test",desc:"Reason about behavior, assertions and edge cases",topics:[
BT("test-purpose","What is a test? Manual versus automated testing","How do engineers know a change really works?",
"Imagine checking your homework with an answer sheet. Doing one example yourself is manual testing. An automated test is an extra little program that repeats an input, observes the result and compares it with the expected answer. If the result changes unexpectedly, it tells you. Tests are evidence, not a certificate that nothing can go wrong.",
"BookVault's maximum title length is 200. Manually typing one correct title proves little. Write tests for a normal title, blank, null, exact limit and above limit. Each time you edit code Maven reruns the tests and reports which behavior broke.",
"A test has setup (Arrange), exercise (Act) and verification (Assert). Unit tests check small behavior in isolation; integration tests check multiple real components, e.g. ORM/DB; end-to-end tests exercise a complete system. Tests should be deterministic, independent and behavior-focused. The conventional test location is src/test/java; Maven test phase runs tests configured by its plugins.",
"Use a balanced suite: many fast behavior tests, targeted integration tests for real contracts and a few important end-to-end smoke paths. Testing implementation details creates brittle tests that fail on harmless refactoring. A passing suite cannot guarantee unseen paths are correct. Reproduce defects with a failing test before fixing them.",
`import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class TitleTest {
  static String clean(String title) {
    if (title == null || title.isBlank())
      throw new IllegalArgumentException("Title required");
    return title.strip();
  }
  @Test void normalTitle() {
    String actual = clean("  Never Lie  ");
    assertEquals("Never Lie", actual);
  }
  @Test void blankTitle() {
    assertThrows(IllegalArgumentException.class, () -> clean(" "));
  }
}`,
[BF("Arrange","Choose the input and expected value.",9,0,["INPUT","  Never Lie  "],["EXPECTED","Never Lie"],["TEST","ready"]),BF("Act","Call clean like ordinary Java.",10,1,["METHOD","clean()"],["RULE","strip"],["ACTUAL","Never Lie"]),BF("Assert","JUnit compares expected and actual; equal means this assertion passes.",11,2,["EXPECTED","Never Lie"],["ACTUAL","Never Lie"],["RESULT","PASS"]),BF("Negative case","A blank title must throw; test passes only for expected exception type.",14,2,["INPUT","blank"],["METHOD","throws"],["ASSERT","PASS"])],
BQ("Which three stages represent AAA?","Arrange, Act, Assert","Accept, Authorize, Archive","Allocate, Add, Append","API, Action, Artifact","AAA separates setup, exercise and verification."),
BQ("Do passing tests guarantee no bug exists?","No, they cover only exercised conditions and assertions","Yes always","Only tests with 100% coverage guarantee","Manual tests always guarantee","A suite supplies evidence, not certainty."),
["Explain automated testing, unit/integration/end-to-end and AAA.","Tests exercise behavior and assert outcomes. Unit isolates small behavior, integration combines real boundaries, end-to-end checks full flows. AAA keeps tests readable."],
"Create TitleTest under src/test/java in BookVault. Add spring-boot-starter-test if not present. Run ./mvnw test (Windows mvnw.cmd test). Break clean intentionally; read failure and repair.",
"Two tests pass when logic is correct; an intentional incorrect implementation causes a clear failure. See target/surefire-reports.",
"Tests should verify the intended behavior, not simply execute code without meaningful assertions.","https://junit.org/junit5/docs/current/user-guide/","test"),
BT("test-junit","JUnit 5 tests, assertions and lifecycle","What does @Test actually do?",
"A teacher runs your worksheet questions one at a time. @Test marks each question for the test runner. Before each question, you can reset the page. Assertions compare your answer to the expected answer; a failure points to the question and difference.",
"In BookVault, one test checks a valid title, another empty title, another verifies illegal inputs. @BeforeEach prepares a fresh test object or fixture. assertEquals checks value equality; assertTrue checks a condition; assertThrows verifies a failing path.",
"JUnit Jupiter provides @Test, @BeforeEach, @AfterEach, @BeforeAll and assertion APIs. With default per-method test instance lifecycle, each test gets a new instance; beforeAll normally static. assertEquals(expected, actual), assertThrows(type, executable), assertAll and assertTimeout serve distinct use cases. Use descriptive method names and pure fixtures.",
"Assertions should test observable results, exceptions and invariants. Test order must not be required; cleanup shared resources to prevent contamination. Avoid depending on real clocks, random values, global state or network calls in unit tests. Inject Clock or controlled collaborators. Parameterized tests can eliminate copy/paste while still naming cases clearly.",
`import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
class ReadingCounterTest {
  int count;
  @BeforeEach void reset() { count = 0; }
  @Test void addsOne() {
    count++;
    assertEquals(1, count);
  }
  @Test void startsFresh() {
    assertEquals(0, count);
  }
  @Test void invalidNumber() {
    assertThrows(NumberFormatException.class,
        () -> Integer.parseInt("bad"));
  }
}`,
[BF("Discover","JUnit finds marked test methods and lifecycle callbacks.",6,0,["RUNNER","discover @Test"],["TEST CLASS","3 tests"],["FIXTURE","new instance"]),BF("Setup","BeforeEach resets state for addsOne.",5,1,["FIXTURE","count=0"],["TEST","increments"],["ACTUAL","1"]),BF("Verify","assertEquals compares expected 1 to actual 1.",8,2,["EXPECTED","1"],["ACTUAL","1"],["RESULT","PASS"]),BF("Independent test","startsFresh gets setup again; it must not depend on previous method.",11,2,["SETUP","count=0"],["ASSERT","0"],["RESULT","PASS"])],
BQ("What does @BeforeEach execute?","Before each test invocation","Once per Maven install","Only after failed tests","On every web request","It prepares each test."),
BQ("Which assertion verifies an expected exception?","assertThrows","assertNotNull","assertEquals only","@GetMapping","assertThrows runs an executable and checks exception type."),
["Explain test discovery, lifecycle and assertions.","JUnit finds tests, creates fixture according to lifecycle, runs setup, test and cleanup. Assertions verify outcomes; test independence matters."],
"Copy ReadingCounterTest, remove reset and discuss the default per-method instance. Then deliberately make count static, observe order dependence and restore independent setup.",
"All independent tests pass; with shared state assumptions the suite can become order-dependent. Avoid relying on a particular order.",
"@Test does not make a test meaningful automatically; an assertion must encode a real requirement.","https://junit.org/junit5/docs/current/user-guide/","test"),
BT("test-cases","Edge cases, parameterized tests & test design","How do you decide what to test rather than guess?",
"Imagine a rule: children under 12 get a discount. Testing only age 7 misses the exact boundary. Try 11, 12, 13, impossible ages and missing data. Boundary values are where rules change. Good tests choose representatives from different groups of behavior.",
"BookVault lets a reader borrow at most three books. Test zero loans, two loans, exactly three, invalid negative count and overflow risk if the domain requires it. A parameterized test runs the same assertion with many values.",
"Equivalence partitioning groups inputs with expected similar behavior (valid/invalid/empty); boundary-value analysis targets transitions. Parameterized tests use @ValueSource, @CsvSource or @MethodSource under JUnit Jupiter params support. Test happy path, error paths and domain invariants; document expected behavior before coding. Avoid testing impossible invalid states unless they can cross a boundary.",
"Use a decision table for multiple conditions (membership valid, available, limit). For stateful behavior test sequences and invariants, not just single calls. Random/property-style testing can supplement concrete examples with reproducible seeds and shrinking. Avoid thousands of redundant samples that add runtime without more coverage.",
`import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.*;
class BorrowLimitTest {
  static boolean canBorrow(int already) {
    return already >= 0 && already < 3;
  }
  @ParameterizedTest
  @CsvSource({"0,true","2,true","3,false","4,false","-1,false"})
  void borrowingBoundary(int count, boolean expected) {
    assertEquals(expected, canBorrow(count));
  }
}`,
[BF("Pick partitions","Count below limit, at/above limit, invalid negative.",9,0,["VALID","0,2"],["BOUNDARY","3,4"],["INVALID","-1"]),BF("Invoke one case","JUnit supplies count=2 and expected=true.",10,1,["INPUT","2"],["RULE","2 < 3"],["EXPECTED","true"]),BF("Check boundary","For count=3, result must be false.",11,2,["INPUT","3"],["RULE","3 < 3 false"],["RESULT","PASS"]),BF("Repeat cases","Each parameter row is an independent test invocation.",9,2,["CASES","5"],["SUITE","5 invocations"],["SUMMARY","all pass"])],
BQ("Which pair best tests a maximum of three loans?","2 and 3","0 and 1 only","100 only","A random title","2 is just below and 3 at limit."),
BQ("What does @CsvSource provide?","Arguments for repeated test invocations","A production database","HTTP responses","Docker volumes","CSV entries feed parameterized test method."),
["Explain boundary-value and equivalence partition testing.","Choose representative classes and values immediately around rule changes; parameterized tests avoid duplicate setup while retaining meaningful assertions."],
"Add tests for title min/max length, whitespace-only, Unicode content, and missing/null as applicable. Build a decision table for reader plus availability plus limit.",
"Each row should represent a meaningful requirement, and an intentional off-by-one bug should be caught by the boundary case.",
"More test count alone is not better; cover behavior and failure modes.","https://junit.org/junit5/docs/current/user-guide/#writing-tests-parameterized-tests","test")
]},
{title:"Unit tests and mocks",desc:"Isolate collaborators and verify behavior",topics:[
BT("test-mockito","Mocks, stubs, fakes & Mockito","How do you test a service without a real database?",
"Imagine rehearsing a restaurant order with a pretend kitchen. You control whether the kitchen says 'food ready' or 'out of ingredients' and see how the waiter behaves. A test double substitutes a real collaborator. A stub returns predetermined results, a fake has simple working behavior, and a mock can let you verify interactions.",
"BookVault's service calls BookFinder by ID. Instead of starting PostgreSQL, Mockito creates a mock repository; stub find behavior to return a title, then call service and verify returned result and expected interaction.",
"Mockito.mock creates a double. when(...).thenReturn(...) stubs a return; when(...).thenThrow(...) simulates errors; verify(mock).method(args) checks interaction. Define explicit dependencies via constructor rather than relying on hidden field injection. Avoid mocking the class under test. @ExtendWith(MockitoExtension.class) integrates Mockito with JUnit 5; mock construction alone doesn't require Spring.",
"Mocks model a contract, not the real implementation. A stubbed repository will not detect invalid JPQL, schema constraints, real transactions or SQL behavior. Use targeted integration tests for those. Over-verifying call counts/order makes harmless refactors fragile; verify essential interactions or observable absence of side effects. Use fakes when simpler and more realistic than many stubbings.",
`import java.util.Optional;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;
interface BookFinder { Optional<String> title(long id); }
class LookupService {
  final BookFinder finder;
  LookupService(BookFinder finder) { this.finder = finder; }
  String find(long id) { return finder.title(id).orElse("Missing"); }
}
class LookupTest {
  @Test void returnsFoundTitle() {
    BookFinder finder = mock(BookFinder.class);
    when(finder.title(42L)).thenReturn(Optional.of("Never Lie"));
    var service = new LookupService(finder);
    assertEquals("Never Lie", service.find(42L));
    verify(finder).title(42L);
  }
}`,
[BF("Create double","Mockito makes a mock BookFinder; real DB is not started.",13,0,["TEST","mock(BookFinder)"],["MOCK","ready"],["DATABASE","not used"]),BF("Stub contract","Tell fake collaborator what to return for ID 42.",14,1,["INPUT","42"],["STUB","Optional Never Lie"],["SERVICE","constructed"]),BF("Act","Real LookupService invokes fake collaborator.",16,1,["SERVICE","find(42)"],["MOCK","returns title"],["ACTUAL","Never Lie"]),BF("Verify","Assert returned title, verify expected lookup occurred.",17,2,["ASSERT","title equal"],["VERIFY","finder.title(42)"],["RESULT","PASS"])],
BQ("What is mocked here?","The collaborator BookFinder","The real method under test","The test runner","PostgreSQL engine itself","We exercise real service and substitute collaborator."),
BQ("Does Mockito prove actual SQL works?","No","Yes because method returns a title","Yes if verify called once","Only if @Test annotation","Mock behavior isn't actual DB execution."),
["Define mock/stub/fake and Mockito verify.","A double replaces a collaborator. Stubbing controls outcomes, verify checks important interactions, a fake uses simple behavior. Real boundary tests remain necessary."],
"Add missing-ID behavior (Optional.empty), database exception behavior if service has policy, and verify correct result. Try replacing finder with a lambda fake to see difference.",
"Service tests run without database or Spring context. Include both success and failure, with intentional wrong stubbing causing useful failure.",
"Do not mock every class or test only that a mock returns its own stubbed value.","https://javadoc.io/doc/org.mockito/mockito-core/latest/org/mockito/Mockito.html","test"),
BT("test-service","Service-layer tests and failure paths","How do you prove a service does not save invalid data?",
"Imagine a cashier whose job is to reject an invalid order before sending it to the kitchen. Testing only accepted orders misses the important refusal. A good service test verifies the rule and that the forbidden side effect never occurred.",
"BookVault must reject a blank title before creating a book. A service unit test supplies an input, checks exception, and verifies no repository save was performed. Valid title should be cleaned and passed to store. This is easier with constructor injection.",
"Test the real service plus mock dependency. Use assertThrows for expected domain failure; verifyNoInteractions or verify(..., never()) for forbidden writes. ArgumentCaptor may inspect the meaningful fields passed to a dependency. Prefer asserting returned domain state when possible. Simulate collaborator failures to check explicit policy; do not swallow unexpected exceptions as success.",
"Normal unit tests do not activate Spring proxies, so @Transactional/@PreAuthorize behavior is not actually enforced. Test those boundaries separately with integration/security tests. Verify only meaningful behavior, not private methods. For clocks and identifiers, inject deterministic providers. A unit test shouldn't call network services or real disk unless intentionally integration test.",
`import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
interface TitleStore { String save(String title); }
class TitleService {
  final TitleStore store;
  TitleService(TitleStore store) { this.store=store; }
  String add(String title) {
    if(title==null || title.isBlank()) throw new IllegalArgumentException();
    return store.save(title.strip());
  }
}
class TitleServiceTest {
  @Test void rejectsBlankBeforeSaving() {
    TitleStore store=mock(TitleStore.class);
    var service=new TitleService(store);
    assertThrows(IllegalArgumentException.class, () -> service.add(" "));
    verifyNoInteractions(store);
  }
  @Test void savesTrimmed() {
    TitleStore store=mock(TitleStore.class);
    when(store.save("Never Lie")).thenReturn("Never Lie");
    assertEquals("Never Lie",new TitleService(store).add(" Never Lie "));
    verify(store).save("Never Lie");
  }
}`,
[BF("Invalid input","Create real service with fake store.",15,0,["INPUT","blank"],["SERVICE","real rule"],["STORE","mock"]),BF("Reject early","Rule throws before any persistence call.",17,1,["SERVICE","IllegalArgumentException"],["ASSERT","expected error"],["STORE","0 calls"]),BF("Assert no write","Verify mock was untouched.",18,2,["VERIFY","no interactions"],["SIDE EFFECT","none"],["RESULT","PASS"]),BF("Valid branch","Trim title, save and check outcome.",24,2,["INPUT"," Never Lie "],["STORE","save Never Lie"],["RESULT","PASS"])],
BQ("Why verifyNoInteractions for invalid input?","Prove prohibited write wasn't attempted","Make all SQL fast","Ensure method never ran","Disable validation","This tests absence of side effects."),
BQ("Does new TitleService(mock) exercise Spring's @Transactional proxy?","No","Yes always","Only on weekends","It commits the mock DB","A manually constructed service is not the Spring proxy."),
["Explain service unit test for invalid/valid cases.","Arrange real service + test double, call domain rule, assert return/error, verify meaningful prohibited or expected interactions. Integration tests cover framework behavior."],
"Replace service validation with wrong condition, observe negative test failure, repair. Add collaborator failure test and define propagation policy.",
"Negative tests catch incomplete business rules, valid tests check meaningful persistence interaction without booting Spring.",
"Don't test a mock instead of the actual business service.","https://javadoc.io/doc/org.mockito/mockito-core/latest/org/mockito/Mockito.html","test")
]},
{title:"Testing real integration",desc:"MVC, database, containers, security and CI",topics:[
BT("test-mvc","Controller testing with MockMvc & @WebMvcTest","Can you test the HTTP contract without opening port 8080?",
"Imagine testing the receptionist at a mock front desk: send the same form a real person would, but you don't need to open the whole hospital. MockMvc simulates MVC HTTP request processing within the app context, so you can test status, JSON and validation.",
"BookVault's GET /demo/book/42 should return JSON id and title. A controller slice test starts only the MVC-related context, not all database and service layers. A mock service supplies the data. Test invalid path and error status as well as successful JSON.",
"@WebMvcTest targets controllers and web-layer infrastructure; MockMvc performs requests through DispatcherServlet without a running HTTP server. Spring Framework 6.2 @MockitoBean replaces/injects mock beans in test context (Boot 3.5). Use get/post, contentType and andExpect status/header/jsonPath. Security filters may be part of slice; with Spring Security active use test credentials and CSRF as appropriate rather than disabling them silently.",
"Slice tests catch routing, converter and validation problems; they do not exercise actual network, DB or service rules. Full integration tests check wiring. Use stable JSON paths rather than fragile formatting/order of object properties. With security configuration imports decide explicitly what is tested. A 400 may occur before controller, so verify forbidden service calls were not made.",
`// Same package as DemoReadController and its service.
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@WebMvcTest(DemoReadController.class)
class ReadControllerTest {
  @Autowired MockMvc mvc;
  @MockitoBean BookLookup lookup;
  @Test void returnsBook() throws Exception {
    when(lookup.get(42L)).thenReturn(new BookView(42,"Never Lie"));
    mvc.perform(get("/demo/book/42"))
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.title").value("Never Lie"));
  }
}
// Implement controller with injected BookLookup.get(long).
// If security is active, add authenticated test user/config as needed.`,
[BF("Slice","MVC application context starts for specified controller.",10,0,["WEB MVC","controller slice"],["SERVICE","mock"],["DB","not started"]),BF("Simulate GET","MockMvc dispatches request through MVC infrastructure.",16,1,["MOCK REQUEST","/demo/book/42"],["DISPATCH","controller"],["MOCK SERVICE","returns BookView"]),BF("Convert","Response converter produces JSON and status.",17,2,["CONTROLLER","BookView"],["JSON","title Never Lie"],["STATUS","200"]),BF("Assert contract","Test verifies status and JSON property.",18,2,["EXPECTED","200 + title"],["ACTUAL","matches"],["RESULT","PASS"])],
BQ("Does MockMvc require an actual server port?","No","Yes always","Only PostgreSQL port","Only Docker port","MockMvc simulates MVC in process."),
BQ("What is mocked in this slice?","BookLookup collaborator","DispatcherServlet always","All validation","The expected JSON assertion","Mocked service substitutes dependency while MVC behavior is real."),
["Explain @WebMvcTest, MockMvc and @MockitoBean.","Controller slice configures MVC infra; MockMvc performs in-process requests; MockitoBean replaces collaborator to isolate HTTP-layer behavior. Verify status, body, binding/security."],
"Implement a small DemoReadController with GET /demo/book/{id} delegating to BookLookup. Add test and appropriate security test user if enabled. Test invalid ID conversion and missing behavior separately.",
"Expected status/body pass on correct route. Change path or JSON field and observe failure. This is not a true network test.",
"Never disable security filters by default just because a controller test gets 401/403.","https://docs.spring.io/spring-boot/3.5/reference/testing/spring-boot-applications.html","test"),
BT("test-jpa","Repository testing with @DataJpaTest","How do you verify generated SQL and mappings?",
"Think of testing whether a library shelf's filing system really works. A pretend store can't prove the real drawer exists or that duplicate ISBNs are rejected. A repository integration test loads persistence infrastructure and exercises a real database.",
"BookVault saves Book with ISBN and searches by title. A @DataJpaTest slice configures JPA repositories and EntityManager, with test transaction behavior. An in-memory DB might be convenient, but PostgreSQL-specific SQL or constraints should be tested against PostgreSQL.",
"@DataJpaTest targets JPA infrastructure and repositories, commonly uses transactional rollback by default, and may replace DataSource with an available embedded database. Control replacement with AutoConfigureTestDatabase when using actual test PostgreSQL. Save a record, flush and clear EntityManager before reread to avoid first-level-cache false positives. Verify generated constraints, query method behavior and edge cases.",
"Rollback-based tests can hide commit-time failures or mask application transaction configuration. Flush to observe constraints, and include tests that genuinely commit when needed. Embedded DB semantics differ from production dialect (SQL functions, query planner, timezone, constraints). Avoid real production data; use disposable test database and migrations.",
`import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import jakarta.persistence.EntityManager;
import static org.junit.jupiter.api.Assertions.*;
@DataJpaTest
class BookRepositoryTest {
  @Autowired BookRepository books;
  @Autowired EntityManager em;
  @Test void readsPersistedBook() {
    Book b = books.save(new Book("Never Lie","TEST-ISBN"));
    em.flush();
    Long id = b.getId();
    em.clear();
    assertEquals("Never Lie", books.findById(id).orElseThrow().getTitle());
  }
}`,
[BF("Create context","JPA slice sets up test database and repositories.",6,0,["TEST CONTEXT","JPA slice"],["DB","test instance"],["TX","test transaction"]),BF("Insert and flush","Save then flush synchronizes SQL with DB.",11,1,["REPO","save"],["EM","flush"],["DB","INSERT row"]),BF("Clear and read","Clear persistence context to require loading from DB.",13,2,["EM","clear managed cache"],["REPO","findById"],["DB","SELECT row"]),BF("Verify and cleanup","Assert persisted title; rollback test tx when configured.",14,2,["ACTUAL","Never Lie"],["ASSERT","equal"],["CLEANUP","rollback"])],
BQ("Why flush and clear before reading?","Force synchronization then avoid reading same cached entity","Delete all rows","Disable database constraints","Avoid Java imports","It tests persisted mapping rather than only context identity."),
BQ("Why test PostgreSQL-specific behavior against PostgreSQL?","Embedded dialect can differ","H2 is identical in all behavior","Mockito executes PostgreSQL","All DBs have same locking","Production-like database catches dialect-specific differences."),
["What is @DataJpaTest and what can it hide?","JPA-focused integration slice exercises real mappings and queries. Default transaction rollback/context cache may hide commit/DB-specific errors; flush/clear and production-like DB tests help."],
"Add H2 only for a simple local test or use actual PostgreSQL test container next. Run repository test. Add duplicate ISBN test and force flush to surface constraint violation.",
"Correct mapping reads persisted data; a wrong query/constraint fails. Do not use production schema/data for test.",
"A passing repository mock cannot substitute for a real mapping/query test.","https://docs.spring.io/spring-boot/3.5/reference/testing/spring-boot-applications.html","database"),
BT("test-integration","Full integration tests & Testcontainers","How do you test that all your layers connect correctly?",
"Imagine a full school drill: not just the alarm button, but the alarm, staff, exits and reporting work together. Integration tests connect real pieces. A test container is a temporary real database in its own container, so you don't depend on a teammate's local database setup.",
"BookVault starts a temporary PostgreSQL container, applies migrations, runs Spring context and uses real repository. Test creates a book via service or HTTP, reads persisted data, and checks behavior. Tests can start and stop their own resources; Docker must be available.",
"@SpringBootTest loads the application context; webEnvironment RANDOM_PORT starts an actual server if desired. Testcontainers JUnit integration manages declared containers. Boot's @ServiceConnection with spring-boot-testcontainers can supply connection details for supported typed containers. Add PostgreSQL Testcontainers module and junit-jupiter module. Use an appropriate image tag matching your target; let migrations initialize schema, not production DB.",
"Container tests have startup overhead and require Docker runtime; group meaningful integration cases and keep unit tests fast. Be explicit about transaction boundaries when calling actual HTTP: test-method transactions don't automatically wrap server-thread work. Clean DB state independently, isolate resources/ports and avoid parallel interference. Pin container image/tag and test against production-like version.",
`import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.testcontainers.junit.jupiter.*;
import org.testcontainers.containers.PostgreSQLContainer;
import org.springframework.beans.factory.annotation.Autowired;
import static org.junit.jupiter.api.Assertions.*;
@Testcontainers
@SpringBootTest
class CatalogIntegrationTest {
  @Container @ServiceConnection
  static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:16");
  @Autowired BookRepository books;
  @Test void storesRealBook() {
    Book saved=books.save(new Book("The Silent Patient","IT-1"));
    assertTrue(books.findById(saved.getId()).isPresent());
    books.deleteById(saved.getId()); // explicit cleanup for this simple demo
  }
}`,
[BF("Start DB","Testcontainers starts disposable PostgreSQL and waits for readiness.",11,0,["TEST","start container"],["POSTGRES","temporary DB"],["CONNECTION","resolved"]),BF("Load app","SpringBootTest starts complete application context using container details.",9,1,["SERVICE CONNECTION","datasource info"],["SPRING","beans + migrations"],["REPO","real"]),BF("Exercise boundary","Repository uses real driver/database, not mock.",14,2,["JAVA","save Book"],["JPA/JDBC","execute SQL"],["DB","row exists"]),BF("Verify cleanup","Test confirms retrieval and cleans test data; container lifecycle removes DB.",15,2,["ASSERT","present"],["CLEANUP","delete"],["CONTAINER","stop"])],
BQ("What must be available for typical Testcontainers tests?","A supported reachable container runtime","A production DB password","A web browser only","No actual runtime","It launches real container dependencies."),
BQ("Why use RANDOM_PORT in HTTP integration tests?","Avoid collisions and exercise a real server","Always disable security","Mock the network completely","Avoid HTTP entirely","A real random port lets HTTP tests connect without fixed port conflict."),
["Explain integration testing with Testcontainers.","Use disposable real dependencies under test lifecycle, supply app connection settings, apply migrations and verify behavior across layers; clean data and bound cost."],
"Install/enable Docker locally. Add spring-boot-testcontainers, junit-jupiter and PostgreSQL Testcontainers modules using Boot-managed compatible versions. Run test and observe container startup and migration. Use separate test config.",
"The test uses temporary PostgreSQL and no production records. If Docker is unavailable, run unit tests and explicitly report integration tests skipped/not run.",
"Do not assume a test transaction spans a real HTTP server thread.","https://docs.spring.io/spring-boot/3.5/reference/testing/testcontainers.html","container"),
BT("test-security","Security and negative-path tests","How do you prove an API rejects the wrong user?",
"Imagine a teacher checking not only that an authorized student enters an exam room, but also that a stranger is stopped. A security test verifies both allowed and denied cases. A login working once doesn't prove data is protected.",
"BookVault tests anonymous access to protected /books (401), reader viewing their own history (200) and another reader trying same record (403 or policy-specific 404). For a session-protected POST, test missing versus valid CSRF token. A user with USER role cannot access ADMIN route.",
"Spring Security test support integrates with MockMvc. @WithMockUser creates a test authentication context for method tests; MockMvc post processors such as user(...) and csrf() supply request-authentication/CSRF data. Use actual configuration and service ownership policy; JWT resource server tests may use jwt() to simulate authenticated principal but require separate tests for signature/claim validation with a trusted test issuer/key.",
"Test privilege boundaries, invalid/missing credentials, object ownership, denied write side effects and safe error schemas. A mock principal does not prove authentication mechanism works. Avoid testing with live secrets. Security tests must cover layered checks, and verify denied requests never modify DB. Don't rely on CORS tests as authorization tests.",
`// Requires spring-security-test; test your real configured route rules.
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@WebMvcTest(ValidController.class)
class SecurityMvcTest {
  @Autowired MockMvc mvc;
  @Test void missingCsrfIsRejected() throws Exception {
    mvc.perform(post("/demo/validate").with(user("reader"))
      .contentType("application/json").content("{\\"title\\":\\"Book\\"}"))
      .andExpect(status().isForbidden());
  }
  @Test void csrfAllowsValidRequest() throws Exception {
    mvc.perform(post("/demo/validate").with(user("reader")).with(csrf())
      .contentType("application/json").content("{\\"title\\":\\"Book\\"}"))
      .andExpect(status().isOk());
  }
}`,
[BF("Unauthenticated/denied","Choose real filter policy for endpoint and missing credential/token case.",13,0,["REQUEST","protected write"],["AUTH","test reader"],["CSRF","missing"]),BF("Filter rejects","With CSRF enabled, missing token rejects before controller.",15,2,["FILTER","CSRF check"],["CONTROLLER","not invoked"],["STATUS","403"]),BF("Supply valid test token","Add csrf() post processor and mock reader identity.",18,1,["AUTH","reader"],["CSRF","test valid"],["CONTROLLER","validation"]),BF("Assert outcome","Valid request meets intended policy; test status and forbidden side effects.",20,2,["RESPONSE","200"],["ASSERT","isOk"],["TEST","PASS"])],
BQ("Does @WithMockUser verify real username/password authentication?","No, it supplies test authentication","Yes, database password is checked","It generates a real signed JWT","It disables every filter","Mock authentication isolates authorization/context behavior."),
BQ("What should a denied write test also verify?","No unauthorized state change","Only response color","A longer response time","That auth was disabled","No side effects is part of security contract."),
["How do security tests cover authentication and access?","Exercise real policies with anonymous, allowed and forbidden identities; verify no denied mutation. Test real credential verification separately from simulated principals."],
"Run ValidController security tests with matching CSRF-enabled config and test dependency. Add authorization cases for reader/admin and owner/other reader. Test malformed and expired credential in a separate authentication integration test.",
"Missing CSRF gives 403 under described policy; valid request succeeds. Configure actual endpoint security and don't weaken it for tests.",
"Mock identities are useful for authorization, not proof of credential validation.","https://docs.spring.io/spring-security/reference/6.5/servlet/test/mockmvc/index.html","security"),
BT("test-quality","Test quality, TDD, coverage & debugging","What do you do when a test fails in CI?",
"Imagine an alarm that tells you a window is open but doesn't tell you why. A test failure is a signal. Read expected versus actual, reproduce, isolate and fix the underlying problem. Test-driven development is a cycle: first a failing test for the rule, then just enough code to pass, then improve design without changing behavior.",
"BookVault once allowed duplicate loan requests. Add a test that reproduces duplicate creation before fixing it. After implementation, the test checks one loan exists. Add an integration test for concurrent database uniqueness. Coverage helps locate unexecuted code, but a line executed without assertion proves little.",
"Maven test runs configured unit tests, verify can run configured integration tests (e.g. Failsafe when configured). Reports in target/surefire-reports describe failures. JaCoCo measures executed instructions/branches via instrumentation, not correctness. TDD red/green/refactor emphasizes one behavior at a time. Flaky tests pass/fail without meaningful code changes, often because timing, shared state, order or external I/O are uncontrolled.",
"Debug failures by preserving exact failing input, stack trace, environment and seed; avoid simply rerunning or adding sleeps. Use deterministic clocks and synchronization/latches for concurrency tests. Mutation testing can reveal weak assertions by checking whether small intentional code changes are caught. Keep fast suite and meaningful integration checks in CI; gate releases on relevant risk and results, not coverage vanity.",
`# Terminal, from project root
./mvnw test -Dtest=BorrowLimitTest
./mvnw test
./mvnw verify
# Reports: target/surefire-reports/
# If integration tests are configured with Failsafe:
# target/failsafe-reports/
# Test cycle: red -> green -> refactor`,
[BF("Red","A newly authored behavior test fails before fix.",2,0,["TEST","expected limit false"],["CODE","returns true"],["RESULT","FAIL"]),BF("Green","Implement only needed behavior to make failing case pass.",2,1,["RULE","count < 3"],["TEST","rerun"],["RESULT","PASS"]),BF("Refactor","Improve design without changing observable behavior; rerun suite.",3,2,["CODE","cleaner"],["SUITE","all checks"],["RESULT","PASS"]),BF("CI gate","CI reports failures to reviewers; fix flaky cause rather than hiding it.",4,2,["COMMIT","push"],["CI","verify"],["REPORT","pass/fail"])],
BQ("Does 100% line coverage guarantee correct code?","No","Yes always","Only for Docker","Only if tests use mocks","Coverage measures execution, not correctness of assertions."),
BQ("What is red-green-refactor?","Failing test, passing implementation, behavior-preserving cleanup","Disable test, deploy, delete","Compile, commit, clone","Authentication, authorization, logout","TDD cycle starts with failed evidence."),
["How do you design reliable tests and investigate failures?","State expected behavior, cover boundaries, reproduce and inspect failure, control nondeterminism, combine unit/integration checks, and treat coverage as a guide."],
"Choose a bug in your BookVault starter (or deliberately introduce one). Write minimal failing test; fix and run test + verify. Record failure cause in README. Identify one integration path requiring PostgreSQL.",
"The regression remains caught if broken again. Report tests actually run; never claim a skipped integration test passed.",
"Flaky tests should be investigated; adding arbitrary sleeps or ignoring failing tests hides defects.","https://maven.apache.org/surefire/maven-surefire-plugin/","test")
]}
]);
