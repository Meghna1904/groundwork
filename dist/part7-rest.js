backendPart(7,[
{title:"Build a web API",desc:"Requests, contracts, validation and errors",topics:[
BT("api-rest","API, resource, JSON and REST","How do two applications talk without sharing a screen?",
"Think of a library counter. You ask for book number 42, not for the librarian's entire filing cabinet. An API is a contract that lets software ask for something in an agreed form. A REST-style HTTP API represents things as resources (books, users, loans), addresses them by URI, and exchanges representations such as JSON.",
"In BookVault, a phone sends GET /books/42. The server responds with a status, headers and JSON describing book 42. POST /books submits a new title. The phone does not know how Java stores the book or which database is used.",
"An HTTP API has method, URI, request headers/body and response status/headers/body. REST is an architectural style with client/server separation, stateless requests, cacheability when appropriate, layered components and a uniform interface. Not every JSON API fulfills all REST constraints. JSON objects contain name/value pairs, arrays contain ordered elements; the API defines types and required fields.",
"Design the contract before exposing persistence. Use nouns/resource collections and consistent URI patterns, rather than coupling URLs to implementation methods. Stateless means each request carries enough context (e.g. credential) for processing, not that servers cannot store data. Document pagination, errors, media types and compatibility; clients may exist long after today.",
`# Local example requests (shell)
curl -i -H "Accept: application/json" http://localhost:8080/books/42
curl -i -X POST http://localhost:8080/books -H "Content-Type: application/json" -d '{"title":"Never Lie"}'
# Example response representation:
# HTTP/1.1 201 Created
# Location: /books/43
# {"id":43,"title":"Never Lie"}`,
[BF("Name resource","A client wants the resource identified by /books/42.",2,0,["CLIENT","GET"],["URI","/books/42"],["SERVER","resource lookup"]),BF("Request representation","Client can request JSON using Accept; request content is distinct from response content.",2,1,["METHOD","GET"],["ACCEPT","application/json"],["APP","find book"]),BF("Response","Server returns status and JSON, not a direct database connection.",5,2,["APP","Book 42"],["JSON","id, title"],["CLIENT","200 OK"]),BF("Create","POST submits a new resource; Location can point at the created URI.",3,2,["CLIENT","POST /books"],["BODY","title"],["RESPONSE","201 + Location"])],
BQ("What is a resource URI?","An identifier/address such as /books/42","An SQL password","A Java constructor only","A CSS rule","A URI identifies a resource."),
BQ("What does REST statelessness mean?","Requests carry needed interaction context","Server stores no data","No authentication is allowed","Only GET is valid","The server need not retain client conversation state for each request."),
["Explain API, JSON, resource, representation and REST.","API is a software contract; REST-style HTTP uses resource identifiers and standard method semantics, while JSON is one representation format. Requests have enough context to process independently."],
"Write a paper contract for GET /books/{id}, POST /books and GET /books?limit=10. For each list input, output, status and error.",
"Compare actual requests in Postman or curl against your contract; mark sample outputs as examples until implemented.",
"REST is not synonymous with HTTP or JSON, and URIs should not simply reveal internal Java method names.","https://www.rfc-editor.org/rfc/rfc9110","request"),
BT("api-methods","Methods, status codes, idempotency & URI design","When should an API return 201 instead of 200?",
"Suppose you request a borrowed book list: just looking doesn't change anything. Adding a book creates something new. Replacing the title with the same title twice leaves the same intended result. HTTP methods describe intent, and status codes tell the client what happened.",
"BookVault GET /books/5 retrieves a record. POST /books creates a new resource and returns 201 plus Location. PUT /books/5 sets a full representation under this API contract; PATCH changes selected fields. DELETE /books/5 removes it and can return 204. A repeated DELETE can return 404 and still be idempotent.",
"Safe methods (GET, HEAD, OPTIONS as defined) are intended to be read-only. Idempotent methods have the same intended effect when repeated; PUT and DELETE are generally idempotent by HTTP semantics, POST/PATCH not automatically. Common codes: 200 success, 201 created, 204 no content, 400 bad request, 401 authentication missing/invalid, 403 forbidden, 404 absent, 409 conflict, 422 semantically invalid content when contract uses it; 500 unexpected server failure.",
"Idempotency is about intended effects, not identical responses. Retrying a payment-like POST after a timeout can duplicate work; design a server-side idempotency key with appropriate storage, payload matching and expiry. Use 429 for rate limits and bounded retries where safe. A 204 must not contain response content. Document status choices consistently.",
`import java.net.URI;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@RestController
class CreateController {
  @PostMapping("/books")
  ResponseEntity<BookView> create(@RequestBody AddBook in) {
    // Demo only: next part uses repository-generated ID.
    BookView book = new BookView(43, in.title());
    return ResponseEntity.created(URI.create("/books/" + book.id()))
        .body(book);
  }
  @DeleteMapping("/books/{id}")
  ResponseEntity<Void> delete(@PathVariable long id) {
    // Invoke actual deletion in real implementation.
    return ResponseEntity.noContent().build();
  }
}`,
[BF("POST","Client asks to create a resource.",5,0,["CLIENT","POST /books"],["CONTROLLER","create"],["STATE","new request"]),BF("Create result","In a real service repository allocates a durable ID; demo uses 43.",8,1,["REQUEST","book title"],["BOOK","id 43"],["SERVER","created"]),BF("Response contract","201 and Location identify created resource.",9,2,["STATUS","201 Created"],["LOCATION","/books/43"],["BODY","BookView"]),BF("Delete","After a real delete, return 204 with no content.",15,2,["DELETE","/books/43"],["STATE","absent"],["RESPONSE","204"])],
BQ("Which status indicates creation?","201","404","500","204 with a JSON body","201 communicates created resource."),
BQ("Does a second DELETE returning 404 make it non-idempotent?","No, intended resource effect is same","Yes, codes must match","DELETE is read-only","It must return 500","Idempotency concerns effect, not identical responses."),
["How do method safety, idempotency and status codes relate?","GET reads; POST processes/creates; PUT and DELETE have idempotent intended effects; PATCH depends on semantics. Use explicit status/Location and error contracts."],
"Replace your demo create mapping with a single controller, wire BookService, return actual ID in Location, and define deletion status for absent IDs. Test 201 and 204 with curl -i.",
"Inspect status line and headers, not only JSON. 204 has no body. Avoid hardcoded ID beyond this illustration.",
"Don't put state-changing operations behind GET. It may be prefetched or cached.","https://www.rfc-editor.org/rfc/rfc9110","request"),
BT("api-dto","Request binding, DTOs & JSON serialization","How does JSON become a Java object?",
"Think of a delivery form: a box says name, title, email. A scanner fills your Java form from matching fields. Deserialization means reading JSON into a Java type; serialization means turning Java values into JSON. DTOs are your public forms, not your whole database cabinet.",
"POST /books receives a CreateBookRequest containing title and author. A response includes id and title but never a user's password hash or private internal notes. The same Book data can have separate list and detail views.",
"Spring MVC selects message converters based on content type and target type; Jackson commonly maps JSON to records or Java beans. @RequestBody binds the request, @PathVariable and @RequestParam bind URI elements. Define DTO types explicitly, handle optional/missing/null fields deliberately, and choose exact data types for money/time. Map from domain/entity to API response inside your application's boundary.",
"Serialization can accidentally traverse lazy relationships, leak fields or recurse through bidirectional graphs. Avoid returning entities directly; map whitelisted properties. For API evolution add compatible fields conservatively, don't silently change type or meaning, and document unknown-field behavior. Client validation is convenience, server validation remains authority.",
`import org.springframework.web.bind.annotation.*;
record CreateBookRequest(String title, String author) {}
record BookResponse(long id, String title, String author) {}
@RestController
class DtoDemoController {
  @PostMapping("/demo/books")
  BookResponse create(@RequestBody CreateBookRequest r) {
    return new BookResponse(1, r.title(), r.author());
  }
  @GetMapping("/demo/books")
  String list(@RequestParam(defaultValue="10") int limit) {
    return "Limit: " + limit;
  }
}`,
[BF("Read headers","Request Content-Type determines how to read its content.",6,0,["HTTP","application/json"],["BODY","title + author"],["CONVERTER","select"]),BF("Bind request","JSON fields are mapped into a typed CreateBookRequest.",6,1,["JSON","title: Never Lie"],["JACKSON","deserialize"],["DTO","title, author"]),BF("Map response","Controller creates a public response with chosen fields.",7,2,["DOMAIN","internal data"],["MAPPER","id/title/author"],["DTO","BookResponse"]),BF("Serialize","The converter emits the public DTO as JSON.",7,2,["RECORD","BookResponse"],["CONVERTER","serialize"],["CLIENT","JSON body"])],
BQ("Which annotation binds a JSON request body?","@RequestBody","@RequestParam","@Bean","@Id","RequestBody delegates to message conversion."),
BQ("Why use an explicit response DTO?","Select safe public fields and stable contract","Always eliminate the database","Prevent all attacks","Generate a JWT","DTOs prevent accidental coupling/exposure when mapped deliberately."),
["Explain serialization, deserialization and DTO boundaries.","Serialization writes Java values into a representation, deserialization reads one into typed values. DTOs define external data contract and avoid exposing internals."],
"POST title and author to /demo/books; then set Content-Type incorrectly and observe failure. GET /demo/books?limit=5. Add a response-only field and discuss compatibility.",
"Valid JSON maps to a DTO; invalid format may fail before the handler. GET returns Limit: 5. Never include private data in response by accident.",
"JSON binding is not business validation; successful deserialization doesn't prove an input is valid.","https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestbody.html","request"),
BT("api-validation","Validation, exceptions & consistent error responses","How do you explain mistakes to an API consumer?",
"Imagine a school form requiring your name. A blank name must be rejected with a clear reason, not a crash. Validation checks whether incoming data follows basic rules. Business validation checks whether the operation makes sense (for example, a loan cannot exceed a borrowing limit).",
"BookVault requires a nonblank title up to 200 characters. Invalid JSON or invalid fields return 400 with a safe explanation. A missing book returns 404; a conflicting ISBN might return 409. Internal stack traces stay in logs, not the response.",
"Add spring-boot-starter-validation for Jakarta validation. Put @NotBlank and @Size on request DTO components and @Valid on the @RequestBody parameter. Spring raises binding/validation exceptions. @RestControllerAdvice and @ExceptionHandler can map domain failures to controlled status and structured ProblemDetail. Validate cross-field rules and authorization separately. Use 400/422 according to a consistently documented contract.",
"Never catch every Exception and return 200: clients lose ability to handle failure, and transactions may be affected. Avoid leaking SQL statements, stack traces, or user existence unnecessarily. Distinguish expected errors from bugs, log with correlation ID and safe context. Database constraints remain essential under concurrent requests; API validation alone cannot prevent races.",
`import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
record ValidBook(@NotBlank @Size(max=200) String title) {}
@RestController
class ValidController {
  @PostMapping("/demo/validate")
  ValidBook add(@Valid @RequestBody ValidBook body) { return body; }
}
class BookMissing extends RuntimeException {}
@RestControllerAdvice
class ApiErrors {
  @ExceptionHandler(BookMissing.class)
  ProblemDetail missing() {
    return ProblemDetail.forStatusAndDetail(
        HttpStatus.NOT_FOUND, "Book not found");
  }
}`,
[BF("Input arrives","A title consisting only of spaces deserializes into a String.",9,0,["CLIENT","title: spaces"],["DTO","ValidBook"],["VALIDATION","pending"]),BF("Validate","@NotBlank fails; normal handler logic does not run.",9,1,["DTO","blank title"],["VALIDATOR","reject"],["SERVICE","not called"]),BF("Return failure","Framework maps validation failure to a client error; advice can customize structure.",13,2,["ERROR","invalid field"],["MAPPER","safe details"],["CLIENT","400"]),BF("Valid input","Nonblank title under max length can enter handler; deeper business checks still apply.",9,2,["DTO","Never Lie"],["VALIDATION","pass"],["HANDLER","continues"])],
BQ("What does @Valid trigger at the request boundary?","Configured bean validation","Encryption","Automatic SQL commit","Git branch checks","It triggers validation of constrained request objects."),
BQ("What status is appropriate for BookMissing here?","404","200","500 always","201","Advice maps known missing resource to 404."),
["How do validation and exception handling work?","Deserialize then validate shape/constraints; service enforces business rules. Map domain failures to appropriate safe status and error body; preserve unexpected failures for diagnosis."],
"Add validation starter. Test blank, missing, 201-character and normal titles. Add BookMissing to GET handler to test 404. Inspect status and response shape.",
"Valid request returns the DTO; wrong values are rejected. A 404 is mapped safely. Default validation details can vary by configuration.",
"Never return your Java exception stack trace to the public API consumer.","https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html","test")
]},
{title:"Authentication and access",desc:"Identity, password storage, sessions and token security",topics:[
BT("security-basics","Authentication versus authorization","Are you who you say you are, and may you do this?",
"At a college entrance, showing an ID proves who you are. It doesn't automatically allow you into the professor's office. Authentication checks your identity; authorization checks your permissions. Both are required to protect private information.",
"In BookVault, a logged-in reader can view their own reading history, while an administrator may manage catalog entries. User A must not access User B's private record just by changing /readers/5 to /readers/6. A user identity and requested object ownership must meet policy.",
"Authentication establishes a principal and authorities using a credential such as session cookie, bearer token or another supported mechanism. Authorization makes decisions for a route, action and data object. The filter chain may reject requests before MVC. Method/service-level checks protect object-specific rules. 401 generally means authentication is missing/invalid; 403 means an authenticated or otherwise understood request is forbidden under policy.",
"Do not rely on hidden buttons, client-side roles or untrusted userId parameters. Derive current identity from a verified security context. Use least privilege, deny-by-default, enforce ownership at data-access boundaries, and test horizontal and vertical escalation cases. Do not reveal confidential object existence unless contract/policy permits it.",
`// Illustrative service-level ownership check
import org.springframework.security.access.AccessDeniedException;
record ReadingRecord(long ownerId, String title) {}
class ReadingPolicy {
  ReadingRecord checkOwner(long authenticatedId, ReadingRecord item) {
    if (item.ownerId() != authenticatedId) {
      throw new AccessDeniedException("Forbidden");
    }
    return item;
  }
}`,
[BF("Anonymous","No trusted principal is established; a protected route rejects.",5,0,["REQUEST","no credential"],["AUTHENTICATION","missing"],["RESULT","401 / challenge"]),BF("Identify","A valid credential establishes identity of reader 7.",5,1,["CREDENTIAL","verified"],["PRINCIPAL","reader 7"],["POLICY","check owner"]),BF("Authorize owner","Record belongs to 7, so operation is allowed.",6,2,["PRINCIPAL","7"],["RECORD","owner 7"],["RESULT","allowed"]),BF("Deny other owner","Record belongs to 9; same valid identity is not sufficient.",7,2,["PRINCIPAL","7"],["RECORD","owner 9"],["RESULT","403"])],
BQ("What does authentication prove?","The caller's identity under the mechanism","The caller may perform every action","That record belongs to user","All API data is safe","Identity and access decisions are separate."),
BQ("What should stop unauthorized access to someone else's reading record?","Server-side object ownership policy","Hide link in UI","Trust userId supplied by client","HTTP GET alone","Verify identity and permission against requested resource."),
["Explain authentication, authorization, principal and ownership.","Authentication establishes identity; authorization checks policies and object access using verified identity, not client assertions."],
"Write a unit test of checkOwner for same/different owner IDs. Explain why authenticatedId must come from verified security context in actual web code.",
"Owner case returns the record, different owner throws. No database query should return unauthorized private data to the caller.",
"Having a valid token is not blanket permission to access all users' resources.","https://docs.spring.io/spring-security/reference/6.5/servlet/authentication/architecture.html","security"),
BT("security-chain","Spring Security filter chain from zero","Where does security run before your controller?",
"Imagine a building's entry checkpoints: verify pass, then decide which room you can enter. A filter chain is a series of checks that runs around a web request before application logic. Spring Security supplies filters for context, credentials, protection and authorization.",
"Add Spring Security to BookVault. /hello can remain public, but /books requires login. This local learning example uses two in-memory users and HTTP Basic only for local tests. Production requires HTTPS and a proper identity/credential strategy; do not publish these demo credentials.",
"Add spring-boot-starter-security. Register SecurityFilterChain using HttpSecurity: authorize routes, choose authentication mechanism, keep CSRF policy appropriate to client/credential model, and build. AuthenticationManager/provider authenticates credentials, SecurityContext holds identity. Filters may short-circuit with an authentication entry point or access denied handler. Matchers' order is important: specific routes before broad anyRequest.",
"Security configuration must deny by default and enforce data ownership separately. Multiple chains can use securityMatcher; the first matching chain handles a request. Do not accidentally leave unprotected endpoints outside all chains. HTTP Basic uses Base64 not encryption, and browser-cached credentials can have CSRF implications. Preserve CSRF protection in this session-capable demo.",
`import org.springframework.context.annotation.*;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
@Configuration
class SecurityConfig {
  @Bean PasswordEncoder encoder() { return new BCryptPasswordEncoder(); }
  @Bean InMemoryUserDetailsManager users(PasswordEncoder e) {
    return new InMemoryUserDetailsManager(User.withUsername("reader")
        .password(e.encode("local-demo-only")).roles("USER").build());
  }
  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a
      .requestMatchers("/hello").permitAll()
      .anyRequest().authenticated())
      .httpBasic(Customizer.withDefaults()).build();
  }
}`,
[BF("Incoming HTTP","Request enters the servlet security filter chain before controller.",17,0,["CLIENT","GET /books/42"],["FILTER CHAIN","inspect"],["MVC","waiting"]),BF("Authenticate","HTTP Basic credentials are checked by configured provider using encoded password.",13,1,["HEADER","Basic credentials"],["AUTH MANAGER","verify"],["CONTEXT","reader"]),BF("Authorize","Route rule requires authenticated identity.",19,2,["CONTEXT","reader"],["RULE","authenticated"],["MVC","allowed"]),BF("Failure path","Missing or invalid credential triggers authentication response; controller isn't invoked.",19,2,["CONTEXT","none"],["SECURITY","reject"],["CLIENT","401"])],
BQ("Which Spring component defines route security rules here?","SecurityFilterChain","BookRepository","ObjectMapper","EntityManager","SecurityFilterChain is built from HttpSecurity."),
BQ("When is the protected controller invoked?","After filters allow the request","Before any security checks","Even after a rejected credential","Only after SQL execution","Filters can stop unauthorized requests."),
["Walk through Spring Security servlet authentication and authorization.","A filter chain checks context and credentials, establishes authenticated principal via provider, applies authorization rules and passes approved requests to MVC."],
"Add security starter and demo config. GET /hello anonymously; GET /books/42 without credential and with curl -u reader:local-demo-only. Test locally only.",
"Public endpoint works. Protected GET without credentials challenges; valid demo reader succeeds. CSRF remains enabled, so state-changing requests need appropriate handling.",
"Do not disable security or CSRF merely to make a test pass. Local demo user/password is not production account provisioning.","https://docs.spring.io/spring-security/reference/6.5/servlet/architecture.html","security"),
BT("security-password","Password hashing, sessions & logout","Why should the database never store plain-text passwords?",
"A school locker doesn't need a note with your actual secret combination taped to the front. A password hash is a one-way verification value: when you log in, the server checks whether your input matches without retrieving the original password. Slow password hashing with unique salts makes stolen verification data harder to guess.",
"In BookVault registration, encode the password with a suitable PasswordEncoder and store only the encoded output. On login the server checks the supplied password. A session-based login creates a server-side session and issues a session identifier in a cookie. Logging out invalidates authentication/session according to the application's policy.",
"Use an adaptive password hash supported by the framework, such as BCrypt or Argon2, configured and benchmarked for appropriate cost. Encoders store salts and parameters with the hash. Never encrypt passwords reversibly for ordinary login or log them. Secure cookies use HttpOnly, Secure and appropriate SameSite, scope and rotation. Set session expiration, invalidation and fixation protections.",
"Rate limit login attempts, manage password recovery via time-limited single-use tokens and authenticated channels, and avoid user-enumeration responses. A session ID is a bearer credential, so treat it as secret and rotate on authentication. Plain hashing with SHA-256 is too fast for passwords. If using session authentication, preserve CSRF defenses on modifying requests. Consider encoder migration for legacy hashes.",
`import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
class PasswordDemo {
  public static void main(String[] args) {
    var encoder = new BCryptPasswordEncoder();
    String stored = encoder.encode("local-demo-only");
    System.out.println(encoder.matches("local-demo-only", stored));
    System.out.println(encoder.matches("wrong", stored));
    // Never log actual user passwords or hashes in production.
  }
}`,
[BF("Registration","A password arrives over secure transport in production.",5,0,["INPUT","password (secret)"],["ENCODER","generate salt"],["DB","no record"]),BF("Store hash","BCrypt creates a salted, costed encoded result; store that instead.",5,1,["ENCODER","BCrypt"],["OUTPUT","encoded value"],["DB","hash only"]),BF("Login check","matches verifies submitted password against stored hash.",6,2,["INPUT","candidate"],["ENCODER","matches"],["RESULT","true / false"]),BF("Session","After successful authentication a session-based app establishes identity and session cookie.",6,1,["SESSION","reader 7"],["COOKIE","opaque ID"],["CLIENT","authenticated"])],
BQ("What should be stored for normal password verification?","Adaptive salted encoded password","Plain text","Reversible password ciphertext","Unsalted SHA-256 only","Use framework-supported slow password-hashing scheme."),
BQ("What does matches do?","Verifies candidate against encoded value","Decrypts original password","Generates a permanent session by itself","Hashes cookies","It verifies without retrieving original password."),
["Why hash passwords and how does session authentication work?","Store adaptive salted verification data, validate candidate through encoder. A session identifier references server-side authenticated context; protect, expire and revoke sessions."],
"Run PasswordDemo locally in project with Security dependency. Encode same sample twice; compare results without logging real secrets. Verify true and false cases.",
"Different encoded hashes can still match same password due to salts. Demo prints true and false.",
"Never implement your own password hashing or store user credentials in Git.","https://docs.spring.io/spring-security/reference/6.5/features/authentication/password-storage.html","security"),
BT("security-jwt","JWT, OAuth 2.0 and OpenID Connect","What is a token and why should your backend verify it?",
"Imagine a theme park wristband with the park's tamper-resistant stamp, expiry time and permitted rides. A bearer token is an electronic credential. A signed JWT contains claims and a signature, but its payload is usually readable. A resource server verifies the stamp and rules before accepting it.",
"BookVault's login can be handled by a trusted identity provider. The client sends Authorization: Bearer <access-token> to the API. The API verifies issuer, signature, validity period and audience according to its configuration, then checks scopes and ownership before returning reading history.",
"OAuth 2.0 is authorization/delegated access; OpenID Connect adds identity authentication information through ID tokens. Access tokens authorize resource requests; ID tokens are not generally meant to authorize API access. JWTs use header, payload and signature compact segments for common signed formats. A resource server can use Spring Security OAuth2 Resource Server with a trusted issuer/JWK configuration. Do not just Base64-decode and trust claims.",
"Tokens are bearer credentials; theft generally allows use until expiry or revocation mechanisms apply. Enforce allowed algorithms, issuer/audience/time constraints, token type and permissions. Key rotation/JWK discovery need correct trust/configuration. Access tokens may be opaque rather than JWT; choose centralized introspection or verification by contract. Keep short lifetimes, protect tokens and use established identity providers/SDKs instead of designing a login protocol.",
`// Dependencies: security + oauth2-resource-server starter
import org.springframework.context.annotation.*;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
@Configuration
class TokenConfig {
  // Alternative to the previous Basic demo config.
  @Bean SecurityFilterChain tokenApi(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a
      .requestMatchers("/hello").permitAll()
      .anyRequest().authenticated())
      .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
      .build();
  }
}
# application.properties: set YOUR trusted issuer and expected audience.
# spring.security.oauth2.resourceserver.jwt.issuer-uri=https://issuer.example
# spring.security.oauth2.resourceserver.jwt.audiences=bookvault`,
[BF("Obtain credential","A trusted identity/authorization provider issues an applicable access token; client does not invent its own claims.",12,0,["PROVIDER","issue token"],["CLIENT","access token"],["API","waiting"]),BF("Present bearer","Client sends token to protected API over HTTPS.",12,1,["CLIENT","Authorization"],["FILTER","bearer token"],["DECODER","verify"]),BF("Validate","Signature, issuer, times and configured audience are checked; invalid token rejected.",12,2,["JWT","claims + signature"],["VALIDATION","trusted key + claims"],["CONTEXT","verified principal"]),BF("Authorize","API still checks permissions/resource ownership; success requires both.",11,2,["PRINCIPAL","reader"],["POLICY","scope + ownership"],["RESULT","allow / deny"])],
BQ("Does JWT signature mean its payload is encrypted?","No, common signed JWT payloads are readable","Yes always","Only if JSON","Only if expired","Signing protects integrity/authenticity, not confidentiality."),
BQ("Which token normally calls a resource API?","An access token intended for that API","Any ID token","Unsigned JSON","Password hash","The API validates access-token audience and claims according to policy."),
["Explain JWT, OAuth2, OIDC and resource server validation.","JWT is a token format. OAuth supports delegated access; OIDC adds identity. Resource server validates credential and checks authorization; signatures are not encryption."],
"Use paper first: draw provider, browser and resource API; label authorization code flow and access token. Configure a real trusted issuer in a separate local experiment only if you have one; never use the example domain as real infrastructure.",
"The snippet is an alternative configuration skeleton, not a complete login server. With a valid configured issuer/audience, invalid or expired tokens should fail. Do not turn off validation to make a demo work.",
"A decoded token is not a verified token, and authentication doesn't replace authorization.","https://docs.spring.io/spring-security/reference/6.5/servlet/oauth2/resource-server/jwt.html","security")
]},
{title:"Protect the real API",desc:"Browser boundaries, retries and practical security",topics:[
BT("security-web","CORS, CSRF & browser security boundaries","Why can Postman work while the browser blocks an API?",
"Imagine two school classrooms controlled by different teachers. A student in one classroom cannot read the other teacher's register without permission. The browser enforces origin rules. CORS tells it when a different origin may read eligible responses. CSRF is different: it tricks a browser into sending an unwanted action using credentials the browser sends automatically.",
"BookVault UI at localhost:5173 calls API at localhost:8080: different ports mean different origins. For some requests the browser sends OPTIONS preflight asking if the method/headers are allowed. A logged-in user with a session cookie needs CSRF protection for state-changing requests; another site should not be able to submit an unwanted loan.",
"An origin consists of scheme, host and port. Configure a narrow allowed-origin policy; when credentials are enabled, avoid wildcard origins. CORS isn't server-side authorization: nonbrowser callers can still make requests. CSRF defenses use suitable anti-CSRF tokens and other mechanisms according to credential model. Session/cookie authentication requires correct CSRF protection; bearer-only APIs may use a different policy if no ambient browser credential is accepted.",
"Do not indiscriminately disable CSRF, allow all origins or assume JSON automatically prevents every attack. CORS preflight must be processed appropriately before authentication that would reject it. XSS can abuse credentials in the application's own origin, so encode output and apply defense-in-depth. Enforce server-side authentication/ownership regardless of browser policy.",
`// Local MVC CORS configuration; integrate with Spring Security cors().
import org.springframework.context.annotation.*;
import org.springframework.web.servlet.config.annotation.*;
@Configuration
class CorsConfig implements WebMvcConfigurer {
  public void addCorsMappings(CorsRegistry r) {
    r.addMapping("/books/**")
      .allowedOrigins("http://localhost:5173")
      .allowedMethods("GET","POST")
      .allowedHeaders("Content-Type","Authorization");
  }
}
// For a SecurityFilterChain use .cors(Customizer.withDefaults())
// Keep CSRF enabled for cookie-based authentication.`,
[BF("Cross origin","Browser at port 5173 asks API at different origin 8080.",7,0,["BROWSER","localhost:5173"],["ORIGIN CHECK","different"],["API","localhost:8080"]),BF("Preflight","When required, browser issues OPTIONS with origin and requested method/header.",8,1,["OPTIONS","requested POST"],["CORS","check allowed origin"],["API","allow metadata"]),BF("Actual request","CORS success allows browser to proceed/read if response permits; API still authenticates.",9,2,["POST","JSON"],["SECURITY","verify identity"],["CONTROLLER","allowed only by policy"]),BF("CSRF protection","Cookie-based modifying request lacking valid token may be denied separately.",12,1,["COOKIE","ambient credential"],["CSRF","token missing"],["RESULT","403 (typical)"])],
BQ("Does CORS authenticate a caller?","No, it is a browser response-access policy","Yes always","It hashes passwords","It authorizes every origin","Nonbrowser clients are not constrained by browser CORS."),
BQ("Why retain CSRF defense for cookie sessions?","Browsers may automatically send credentials on unwanted requests","Cookies never send across sites","TLS prevents all CSRF","CORS alone authorizes mutation","CSRF protects against unwanted credential-bearing browser actions."),
["Explain origin, preflight, CORS and CSRF.","Origin is scheme/host/port. CORS supplies browser policy; preflight checks relevant non-simple requests. CSRF protects state changes from ambient credentials; both differ from auth."],
"Run UI on local port 5173 and inspect browser Network tab for a permitted origin. Compare a request from another origin and Postman. Explain preflight and actual request independently.",
"Observe browser enforcement, not assumed API downtime. Session-protected POST without necessary CSRF token may be rejected even with correct CORS.",
"Never solve every 403 by disabling CSRF or making CORS globally permissive.","https://docs.spring.io/spring-security/reference/6.5/servlet/exploits/csrf.html","security"),
BT("api-reliable","Idempotency, pagination, rate limits & secure API design","What happens if a phone retries an action after a timeout?",
"Imagine ordering a book online and losing the confirmation page. Pressing Pay again should not charge you twice. A request may succeed even if its answer is lost. An idempotency key is a unique receipt number used to recognize retries of the same operation.",
"BookVault creates a loan with client-provided idempotency key. Persist key, authenticated user, request fingerprint and result under a unique constraint, in the same transaction as the loan when possible. A retry with same key and same payload returns the original result; mismatched reuse returns conflict. A large book list uses bounded pages rather than downloading every row.",
"Enforce limits on request size, pagination size, field lengths and rates. Offset pagination is simple but can drift; stable keyset/cursor pagination helps changing large lists. Use query parameters for filtering and a unique tie-breaker for ordering. Rate limiting protects capacity and returns 429 with suitable retry guidance. Use bounded retries/backoff and overall deadlines; distinguish safe operations from uncertain state changes.",
"Idempotency must be race-safe on the server, not merely a local map check. Tie the deduplication scope to identity/endpoint and define retention. Validate payload before storing, redact tokens, check authorization on each retry and avoid exposing other users' receipt. Replay and concurrent clients can otherwise bypass safeguards. For external side effects use durable outbox or provider idempotency where appropriate.",
`// Sketch: database constraint and API boundary
// In a real transaction: user_id + request_key unique
// INSERT receipt(user_id, request_key, fingerprint, result_id)
// VALUES (...) ON CONFLICT (user_id, request_key) ...
import org.springframework.web.bind.annotation.*;
@RestController
class LoanDemo {
  @PostMapping("/demo/loans")
  String create(@RequestHeader("Idempotency-Key") String key) {
    if (key.isBlank()) throw new IllegalArgumentException("Key required");
    return "Illustration: persist receipt + loan atomically";
  }
}`,
[BF("First request","Client picks unique key for intended loan.",8,0,["CLIENT","key K1"],["SERVER","create loan"],["DB","unique key absent"]),BF("Commit","In real design, loan and receipt R1 commit together.",4,1,["TX","loan + receipt"],["DB","K1 → R1"],["RESPONSE","lost"]),BF("Retry","Response lost, client retries same operation with same key.",8,1,["CLIENT","same K1"],["DB","existing receipt"],["RESULT","same R1"]),BF("Different payload","Reusing K1 with different input conflicts; no second loan.",9,2,["REQUEST","K1 + changed input"],["FINGERPRINT","mismatch"],["RESPONSE","409"])],
BQ("What protects against two concurrent first requests with the same key?","Database uniqueness/atomic transactional design","A UI spinner only","Thread.sleep","Returning HTTP 200","Concurrency demands an atomic server-side guarantee."),
BQ("What does 429 mean?","Too many requests under a rate policy","Invalid JDK","Database always down","Created","429 signals rate limiting and may include retry guidance."),
["Explain timeout ambiguity, idempotency and rate limits.","A timeout doesn't prove failure; durable identity-scoped keys and atomic records deduplicate uncertain operations. Bounded pages/rates/deadlines protect capacity."],
"Draw two concurrent requests of the same key, one different payload, and a replay after server restart. Write expected status and results. In Part 8 implement the unique key transaction using SQL/JPA.",
"Only one real loan should exist for matching retries; the shown controller is a contract sketch, not a complete deduplication implementation.",
"Do not claim an in-memory idempotency cache prevents duplicates across restarts or multiple instances.","https://www.rfc-editor.org/rfc/rfc9110","database")
]}
]);
