iqLessonBank(9,`
@test-purpose
What is automated testing?¦Code that invokes behavior and checks expected outcomes repeatably.
What is a unit test?¦Fast focused test of small behavior generally without external infrastructure.
What is integration testing?¦Verify collaborating components or external boundaries work together.
What is end-to-end testing?¦Exercise complete system flow from user-facing entry to relevant outcome.
What does Arrange Act Assert mean?¦Prepare fixtures, exercise behavior, compare actual outcome with expectation.
What is a regression test?¦Test guarding against reintroduction of a known defect or behavior change.
What is a smoke test?¦Small suite verifying essential system functions are available.
What is a negative test?¦Checks rejection, error or boundary behavior for unsuitable input.
Why test observable behavior over implementation details?¦Refactoring should not break tests when contract stays correct.
Can a passing suite prove software has no bugs?¦No; only covered cases and assertions provide evidence.
A bug occurs in production but tests pass. What first?¦Reproduce with a failing test representing known conditions, then fix and verify.
A test has no assertion. Is it useful?¦Only if execution/non-throwing is explicitly the requirement; meaningful outcomes should be asserted.
What is the testing pyramid?¦Guideline favoring many fast focused tests and fewer broad expensive tests.
What is shift-left testing?¦Move verification earlier in development to shorten defect feedback.
What is characterization testing?¦Document existing behavior with tests before changing unfamiliar code.
@test-junit
What is JUnit Jupiter?¦JUnit 5 programming/extension model for writing Java tests.
What does @Test indicate?¦Method is a test discovered by the compatible engine.
What is @BeforeEach?¦Lifecycle method invoked before each test invocation.
What is @AfterEach for?¦Cleanup after each test invocation.
What does assertEquals compare?¦Expected and actual values with suitable overload/equality semantics.
How does assertThrows work?¦Executes code, verifies throwable is compatible with expected type, returns it.
What is @BeforeAll?¦Runs once before tests in class/container under lifecycle rules.
What does assertAll do?¦Groups executable assertions so multiple failures can be reported.
Why should tests not depend on order?¦Independent tests run reliably alone or in different schedules.
Why prefer fixed Clock in time-sensitive unit tests?¦Eliminate unpredictable real-time boundaries and sleep requirements.
Two tests share a static counter and fail intermittently. How fix?¦Reset or remove shared mutable fixture; create isolated state.
A test catches exception without failing if none thrown. What replace it with?¦assertThrows with the expected exception class and assertions about result as needed.
What is JUnit test instance lifecycle PER_METHOD?¦Default creates separate test class instance for each test method invocation.
What is assertTimeout versus assertTimeoutPreemptively?¦Both check deadline; preemptive variant runs separately and may interrupt, with context side effects.
What is a JUnit extension?¦Reusable integration hooking test lifecycle, parameter resolution or other engine mechanisms.
@test-cases
What is boundary-value analysis?¦Pick cases immediately around transitions and limits.
What is equivalence partitioning?¦Group inputs expected to behave similarly and choose representatives.
Why use parameterized tests?¦Apply same test logic to several meaningful input/expected combinations.
What is @CsvSource?¦Supplies CSV argument rows to parameterized tests.
What is @ValueSource?¦Supplies literal values of supported types to repeated test invocations.
What is @MethodSource?¦Supplies argument data through factory method.
What is a decision table?¦Matrix of input conditions and expected actions.
What is a happy path?¦Typical successful valid behavior.
Why include empty and null inputs separately?¦They have different meaning and may trigger different rules.
What is an off-by-one bug?¦Boundary error such as allowing one too many elements.
A max-length rule is 200. Which lengths matter?¦199, 200 and 201 plus relevant empty/null/valid cases.
Borrow rule depends on membership, copy and limit. How cover interactions?¦Use decision table with meaningful combinations and expected results.
What is property-based testing?¦Generate inputs to check general invariants rather than only examples.
What is shrinking in property testing?¦Reduce failing generated input toward a smaller counterexample.
What is pairwise testing?¦Select combinations covering pairs of factor values to reduce combinatorial explosion, without guaranteeing all interactions.
@test-mockito
What is a test double?¦Replacement collaborator used to control or observe behavior during test.
What is a stub?¦Double returning configured responses.
What is a mock?¦Double enabling controlled behavior and interaction verification.
What is a fake?¦Simplified working implementation, such as in-memory repository.
What does when(...).thenReturn(...) do?¦Configures expected return of matching mocked invocation.
What does verify(mock) do?¦Checks a requested invocation occurred according to verification mode.
What does @Mock create?¦Mockito-managed mock when annotation support is initialized.
What is a spy?¦Partial double wrapping real object behavior unless stubbed.
Why not mock method under test?¦You would test configured answer rather than implementation.
Why use constructor injection in tests?¦Make dependency substitution explicit without starting container.
A mocked repository returns valid data but SQL fails in app. Why?¦Unit test did not exercise actual query/database; add integration test.
A test verifies every repository call count but harmless refactor fails. Improve?¦Assert outcomes and only interactions relevant to behavior.
What is ArgumentCaptor?¦Captures mock-call arguments for assertions.
What is strict stubbing?¦Mockito flags unused or mismatched stubbings to reduce misleading fixtures.
Why can when(spy.method()) be problematic?¦It may invoke real method during stubbing; doReturn style can avoid that.
@test-service
What should a service unit test verify?¦Domain outcomes and necessary collaborator interactions.
What is a test fixture?¦Prepared state and dependencies needed for test.
How test missing data?¦Stub repository empty result and assert defined business exception or response.
How check no save on invalid input?¦Assert rejection plus verify no prohibited persistence interaction.
Why test service without web server?¦Isolate business decisions and keep feedback fast.
What makes a method deterministic?¦Same inputs and controlled dependencies yield same observable behavior.
What is exception translation?¦Convert low-level failures into meaningful domain/application errors.
What is an interaction assertion?¦Verify relevant collaborator invocation or absence of side effect.
Why avoid using real production services in unit tests?¦Uncontrolled network behavior, credentials, cost and destructive effects.
How should you instantiate service under test?¦Create actual service with explicitly supplied collaborators.
A service computes time-based expiry. How test exact expiration?¦Inject Clock and set fixed instants around boundary.
Repository returns duplicate entity but test only checks non-null. What missing?¦Assert specific value, identity, error and relevant invariant.
What is dependency failure simulation?¦Configure collaborator to throw or time out and test documented behavior.
What is contract test for repository port?¦Shared behavioral expectations run against relevant implementations.
What does mutation testing reveal?¦Whether tests detect deliberately introduced behavioral changes.
@test-mvc
What is MockMvc?¦Spring MVC request/response testing without a real HTTP server socket.
What is @WebMvcTest?¦Test slice focused on MVC infrastructure and selected controllers.
How test JSON response content?¦Use status, content type and jsonPath or suitable body assertions.
What does status().isOk() assert?¦Response status is 200.
What is @SpringBootTest?¦Loads Boot application context; optional web-environment modes.
What is @MockitoBean?¦Spring test bean override mechanism using Mockito mock for target bean.
What does MockMvc perform do?¦Build and execute simulated MVC request through configured infrastructure.
How test validation?¦Send invalid input and assert expected status and error contract.
Why mock service in controller slice?¦Test HTTP mapping, serialization and validation independently of DB/use-case implementation.
Does MockMvc verify deployed DNS and TLS?¦No; no external server/network path is exercised.
Controller test returns 401 before handler. What inspect?¦Security filters and test credentials/configuration.
Endpoint response status passes but private field leaks. What add?¦Assert allowed response schema and absence of sensitive fields.
What is standaloneSetup?¦Build MockMvc around specified controllers with explicitly configured MVC infrastructure.
What is WebTestClient?¦Client-style testing API for web endpoints, applicable to reactive and supported MVC setups.
Why test error contracts?¦Client behavior depends on stable status and safe machine-readable errors.
@test-jpa
What is @DataJpaTest?¦Boot slice configuring JPA/repository test infrastructure.
Why test derived repository queries?¦Ensure mapping and actual result/filter semantics work against DB.
What does test transaction rollback provide?¦Common isolation/cleanup by reverting test changes at completion.
Why call flush explicitly in repository test?¦Force deferred SQL and expose constraints before rollback.
What is EntityManager.clear useful for in tests?¦Force reload instead of satisfying read from managed cached entity.
What does embedded database replacement mean?¦Test configuration may select embedded DB instead of configured database under slice rules.
Why use real PostgreSQL when production uses PostgreSQL?¦Dialect, constraints, types and transaction semantics may differ from in-memory alternatives.
What is TestEntityManager?¦Boot test utility wrapping common entity manager operations for JPA tests.
Why not only test against mocks?¦Mock does not exercise SQL, schema or ORM loading behavior.
Why verify unique constraints by flushing?¦Violation may only surface when ORM emits INSERT/UPDATE.
Unit test passes but relationship missing in DB. How test?¦Persist owning side, flush/clear and reload association from real DB.
Query works on H2 but not PostgreSQL. Fix test design?¦Use target database engine in integration suite.
What is transactional test false positive?¦One open context hides lazy loading or visibility issue that appears after real transaction ends.
What is fixture isolation for DB tests?¦Ensure each test begins with controlled data and does not leak state across cases.
What is a migration integration test?¦Apply versioned schema changes against representative DB and verify compatibility.
@test-integration
What is Testcontainers?¦Library running disposable containerized dependencies for automated integration tests.
What is @Container?¦JUnit integration field marking lifecycle-managed test container.
What is @Testcontainers?¦Activates supported JUnit extension managing containers.
How expose container's randomly mapped port to Spring test?¦Use connection details or dynamic properties rather than hardcoded port.
What is @DynamicPropertySource?¦Register dynamically supplied test properties from static supported method.
What is @ServiceConnection?¦Boot Testcontainers integration derives connection details from supported container.
Why use explicit database image version?¦Match expected DB behavior and improve reproducibility.
How does RANDOM_PORT mode work?¦Start real test server on available port to avoid fixed conflicts.
Why still have unit tests if integration is realistic?¦Integration tests cost more and isolate failures less precisely.
What is an integration test's startup cost?¦Time to launch containers/context and initialize dependencies.
Parallel builds both bind host port 5432. What solution?¦Use random host port mapping and retrieve actual endpoint.
A DB container starts but migrations fail. What inspect?¦Container logs, connection settings, credentials, migration error and dialect.
What is container wait strategy?¦Condition determining when dependency is sufficiently ready for use.
What is a context cache in Spring tests?¦Reuse compatible test ApplicationContexts to reduce startup overhead.
Why avoid sharing mutable test containers without cleanup?¦Cross-test state can cause order dependence and false results.
@test-security
What is an authentication test?¦Verify missing, invalid and valid identities produce correct outcomes.
What is an authorization test?¦Verify identity is permitted or denied for specific operation/resource.
What is @WithMockUser?¦Populate test security context with synthetic user.
What does with(csrf()) do in MockMvc?¦Attach valid test CSRF token for applicable requests.
What does with(user(...)) simulate?¦Request associated with a test authentication principal.
Why test wrong user ID, not only wrong role?¦Object-level permission differs between users sharing role.
What is test coverage for 401 and 403?¦Tests distinguish unauthenticated and unauthorized behavior under configured security.
How test unauthenticated route?¦Send request without credentials and check configured response.
Why test security with filters enabled?¦Controller-only execution can bypass actual request security constraints.
Does a mock user test validate password encoder?¦No, it bypasses actual credential verification.
POST returns 403 even as admin. What inspect?¦CSRF and authorization configuration plus request credentials.
A loan owner test verifies 200 for owner but not other users. What missing?¦Negative cross-user/object authorization cases.
What is JWT decoder mocking tradeoff?¦Useful for authorization tests, but separate real validation tests needed for signing/claims.
Why test invalid token expiry/audience?¦Signature alone does not establish token suitability.
What is security regression testing?¦Repeat tests for previously fixed security behavior and access boundaries.
@test-quality
What is code coverage?¦Measurement of code elements exercised by tests.
What is branch coverage?¦Measurement of executed decision outcomes.
What is flaky test?¦A test that changes result without relevant code/behavior change.
What is continuous test feedback?¦Running suitable automated tests on changes and reporting results.
What is test isolation?¦Cases do not unexpectedly influence others through shared resources.
What is a deterministic fixture?¦Controlled data/state producing predictable execution.
Why review assertions rather than coverage alone?¦Executed code can be incorrectly verified or not verified at all.
Why avoid arbitrary sleep in async tests?¦Timing assumptions introduce flakiness and slow test suites; wait for meaningful condition.
What does red-green-refactor mean?¦Failing test, minimal passing change, then safe refactoring.
What is a test report?¦Recorded outcomes, durations and failure details from execution.
CI tests fail only intermittently. How investigate?¦Capture logs/seeds, check shared state, order, clocks, dependencies and parallelism.
Coverage rises but escaped defects remain. How improve?¦Test critical invariants, boundaries, integrations and representative failure modes.
What is mutation score?¦Proportion of generated mutations detected by tests under tool's rules.
What is contract testing between services?¦Verify provider/consumer agree on communicated behavior and schema.
What is a quality gate?¦Policy requiring defined checks before merging or release, not proof of zero defects.
`);
