iqLessonBank(7,`
@api-rest
What is an API?¦A contract that lets software components communicate.
What is REST?¦An architectural style emphasizing resources, uniform interface, stateless requests and other constraints.
What is an HTTP resource?¦An identifiable concept such as a specific book represented at a URI.
What is a request body?¦Optional representation sent with HTTP request.
What is a response representation?¦Data describing a resource or result, such as JSON.
What does stateless REST mean?¦Each request includes necessary context; server needn't retain client conversation state.
What does Content-Type mean?¦Media type of the message body.
How is Accept different from Content-Type?¦Accept specifies desired response formats, Content-Type describes sent representation.
Is every JSON HTTP API RESTful?¦No; REST is a set of architecture constraints, not a serialization format.
Why choose resource nouns in URLs?¦They express resources independently from HTTP method behavior.
How would you model loans for a reader?¦Choose resource paths such as /readers/42/loans; use links and identifiers based on domain.
A browser requests XML but server only offers JSON. What can happen?¦Server may return 406 if it cannot produce an acceptable representation.
What is HATEOAS?¦Hypermedia controls in representations guide valid state transitions.
What is a uniform interface?¦Consistent resource identification, manipulation through representations, self-descriptive messages and hypermedia.
What does API versioning protect?¦Existing clients from incompatible contract changes when evolution cannot be backward-compatible.
@api-methods
Which methods are normally safe?¦GET, HEAD, OPTIONS and TRACE have safe defined semantics.
What does idempotency mean?¦Repeating the same request has the same intended effect as one request.
How do POST and PUT differ?¦POST submits processing to the target; PUT replaces or creates the target representation with idempotent semantics.
When use PATCH?¦Apply partial modification according to a patch format; idempotency depends on operation.
What is HTTP 201?¦Created, commonly with a Location header identifying new resource.
What is 204?¦Successful response with no content.
What is 409?¦Conflict with current resource state, such as a duplicate unique identifier.
What does 405 indicate?¦Method is not allowed for the target resource.
Why should GET not delete data?¦Safe semantics permit caching, prefetching and retries without intended mutation.
Should DELETE always return the same status on retry?¦No; idempotency is about effect, not identical responses.
A POST times out after server saves row. What prevents duplicate creation?¦Idempotency key plus durable deduplication and transaction semantics.
How represent changing just a title?¦PATCH with supported field patch format and validation; PUT if replacing complete representation.
What is conditional HTTP request?¦Use validators such as If-Match/If-None-Match to constrain behavior.
What is 412 Precondition Failed?¦An explicit request precondition evaluated false.
When might 202 Accepted be appropriate?¦Asynchronous work accepted but not completed; provide status tracking if appropriate.
@api-dto
What is a REST DTO?¦Dedicated object defining what crosses the API boundary.
Why use separate request and response DTOs?¦Input permissions and output visibility differ.
What is JSON serialization?¦Converting Java values into JSON representation.
How does @RequestBody work?¦Message converter deserializes request body to handler argument.
What happens when JSON structure cannot deserialize?¦Typically request binding fails and Spring returns 400 under default MVC handling.
Do Java records work as DTOs?¦Yes; immutable-style components provide compact data carriers with supported serialization.
How does a mapper help?¦Explicitly translates domain or entity fields to/from DTO.
What is an API contract?¦Documented request shape, response shape, status and semantics clients rely on.
What is over-posting?¦Client supplies fields it should not be allowed to mutate.
Why avoid including passwordHash in response DTO?¦It exposes sensitive credential-derived material.
A client sends ownerId for a book not owned by them. What do you do?¦Derive identity from authenticated principal and enforce authorization on target.
A field is renamed in code and breaks clients. How avoid?¦Preserve JSON contract via mapping or a compatible versioned transition.
What is backward-compatible schema evolution?¦Add changes clients can tolerate while retaining previously promised semantics.
What is OpenAPI?¦Machine-readable language for documenting HTTP API contracts.
Can exposing an entity trigger unexpected DB queries?¦Yes, serialization can access lazy relationships and cause extra fetches or failures.
@api-validation
What is Bean Validation?¦Declarative constraints applied to objects, properties or parameters by a validator.
What does @Valid do?¦Requests cascaded validation in supported contexts such as request-body binding.
What is @NotBlank?¦Requires non-null character sequence containing a non-whitespace character.
How do @NotNull and @NotEmpty differ?¦NotNull rejects null; NotEmpty also rejects empty supported values.
What is @Size?¦Constrains length or size; null is normally valid unless separate null constraint.
What is @RestControllerAdvice?¦Shared logic for controller methods including standardized exception responses.
What should a validation error response contain?¦Appropriate status, stable message/code and safe field-specific details.
Why distinguish validation and business rules?¦Syntactic constraints differ from stateful authorization or domain invariants.
Does Bean Validation replace database constraints?¦No; DB constraints protect against concurrency and alternate write paths.
Why not expose exception stack traces to users?¦Leaks internals, potentially sensitive data and unreliable details.
Two valid requests race to create the same unique book. What handles it?¦Database unique constraint plus conflict handling, not validation alone.
A null nested object bypasses field validation. What is needed?¦Apply @NotNull when mandatory and @Valid for nested constraints.
What is Problem Details?¦Standard HTTP error response structure with fields such as type, title, status and detail.
What are validation groups?¦Select constraint subsets for particular validation contexts.
What is fail-fast validation tradeoff?¦Stops early but supplies fewer errors; provider configuration and client UX matter.
@security-basics
What is authentication?¦Establishing the identity associated with a request.
What is authorization?¦Deciding whether identity may perform an action on a resource.
How does 401 differ from 403?¦401 indicates missing/invalid credentials with authentication challenge where applicable; 403 rejects access.
What is a principal?¦Authenticated identity represented in security context.
Why use least privilege?¦Limit access to what a role or operation actually requires.
What is defense in depth?¦Layered complementary security controls.
What is role-based access control?¦Grant permissions based on assigned roles.
What is object-level authorization?¦Check access to the actual resource instance, not only endpoint role.
Why does authentication not grant all access?¦Identity alone doesn't prove permission for every object or action.
Why validate input from authenticated users?¦Authenticated accounts can still send invalid or malicious input.
A reader accesses another reader's private loan by changing ID. What failed?¦Object-level authorization; validate owner or permission server-side.
Admin UI hides a delete button for ordinary users. Is that sufficient?¦No; backend must enforce authorization independently.
What is attribute-based access control?¦Access decisions evaluate attributes of subject, object, action and context.
What is a trust boundary?¦Point where data or identity crosses between domains with different trust assumptions.
What is a security default-deny policy?¦Deny access unless an explicit rule permits it.
@security-chain
What is SecurityFilterChain?¦Ordered security filters and matching configuration applied to HTTP requests.
What is Spring SecurityContext?¦Holder of authentication information for use by security decisions.
How does filter differ from MVC interceptor?¦Servlet filter runs around servlet processing; interceptor operates at MVC handler level.
What does authorizeHttpRequests configure?¦HTTP request authorization rules.
What does requestMatchers permitAll do?¦Allows matched requests without required authentication subject to other security controls.
What does authenticated() require?¦An authenticated user according to configured security.
How is hasRole different from hasAuthority?¦hasRole conventionally checks ROLE_-prefixed authority; hasAuthority checks exact value.
What is an AuthenticationProvider?¦Mechanism processing supported authentication token types.
Why does a controller breakpoint never trigger for 403?¦Security filters can deny before MVC handler invocation.
What is method-level authorization?¦Permission checks applied at method boundary, often via annotations.
A rule permitting all requests precedes admin restriction. Why problematic?¦Matcher ordering may allow earlier rule to take effect before specific restriction.
Your API returns security filter errors not controller advice. What inspect?¦Authentication entry point and access-denied handler configuration.
What is an AuthenticationEntryPoint?¦Starts authentication or emits appropriate unauthenticated response.
What is @PreAuthorize?¦Method-security expression evaluated before invocation when method security is enabled.
Why can separate filter chains require careful ordering?¦First matching chain applies; broad early matcher may shadow specific chains.
@security-password
Why hash passwords?¦Store one-way credential verification material instead of recoverable plaintext.
What is a salt?¦Unique random input reducing reuse of precomputed hashes across password records.
What is a password encoder?¦Component encoding passwords and verifying candidates against stored encodings.
Why use BCrypt or another suitable adaptive password hashing algorithm?¦They intentionally make password guessing computationally expensive.
Is encryption equivalent to password hashing?¦No; encryption is reversible with key while password hashing is designed for verification.
What does matches(raw, encoded) do?¦Verifies a candidate against stored encoding using encoder rules.
Why do equal passwords have different encoded hashes?¦Random unique salts lead to different outputs.
How should a password reset work?¦Use short-lived, single-use verified reset process and replace password encoding.
Why not log failed login passwords?¦Logs could expose credentials and create another sensitive store.
Why avoid general fast hashes alone?¦Fast computation enables high-volume offline guessing.
A legacy user has an outdated password hash. What can you do?¦After successful verification, migrate to current encoding with suitable policy.
Login endpoints receive repeated guessing. What controls help?¦Rate limits, MFA, monitoring, credential protection and appropriate lockout policy.
What is DelegatingPasswordEncoder?¦Selects encoding/verification algorithm by stored identifier and enables migration.
What is a pepper?¦Additional secret protected outside stored hashes, requiring careful lifecycle and rotation.
Why benchmark password hashing work factor?¦Balance resistance to guessing against legitimate latency and server capacity.
@security-jwt
What is a JWT?¦Compact token format representing claims; common signed JWTs are not encrypted.
What are the three parts of a signed JWT?¦Encoded header, payload and signature.
What does signature verification establish?¦Integrity and authenticity relative to trusted key and correct verification policy.
What is the exp claim?¦Token expiration time after which acceptance is prohibited subject to controlled clock skew.
What is the issuer claim?¦Identifier of token issuer, which must match expected trusted issuer.
What is audience claim?¦Intended recipient(s) against which resource service validates token.
Why not store secrets in JWT payload?¦Signed JWT payload is readable by whoever possesses token.
What is a bearer token?¦Token whose possession grants associated access; protect it in transit and storage.
Why should server validate each token?¦Do not trust unverified claims or expired/wrong-issuer/wrong-audience credentials.
Does signing a token automatically revoke it?¦No; revocation requires design such as short expiry, rotation or server-side state.
A valid token meant for service A is sent to B. What check stops it?¦Validate audience and appropriate issuer, signature and authorization.
A user logs out but access token is still valid. What should design consider?¦Short expiry and relevant revocation/refresh-session policy.
What is JWKS?¦JSON Web Key Set publication for public verification keys.
What is OAuth 2.0 versus OpenID Connect?¦OAuth delegates access; OIDC adds identity/authentication layer.
What is key rotation concern?¦Overlap verification of legitimate unexpired tokens with protected signing-key lifecycle and compromise response.
@security-web
What is CORS?¦Browser-enforced cross-origin response access policy using server-provided headers.
What is CSRF?¦Tricking browser into an unwanted state-changing request using automatically attached credentials.
What is XSS?¦Untrusted content executes as script in a victim's browser.
What does SameSite cookie attribute influence?¦When browser sends cookies on cross-site requests.
What does HttpOnly do?¦Prevents ordinary client-side script from reading the cookie directly.
What does Secure cookie flag do?¦Restricts cookie transmission to secure contexts as defined by browser rules.
What is a CORS preflight?¦OPTIONS request that checks whether specified cross-origin method/headers are permitted.
Does CORS authenticate clients?¦No; non-browser clients are not constrained by browser CORS enforcement.
Why not disable CSRF blindly for APIs?¦Cookie-based or other automatically attached credentials can remain vulnerable.
What does HTTPS protect?¦Confidentiality and integrity in transit plus authenticated endpoint under correct TLS validation.
A frontend gets a CORS error but curl succeeds. Why?¦Browser enforces cross-origin policy; curl does not.
A page inserts user HTML directly. What controls help?¦Context-appropriate escaping/sanitization and restrictive content security policy among defenses.
What is CSP?¦Content Security Policy limits resource and script behaviors, reducing some injection impact.
What is HSTS?¦Browser directive to require HTTPS for future requests to a host within policy.
What is BOLA?¦Broken object-level authorization; an API fails to enforce access to individual resource instances.
@api-reliable
What is a timeout?¦A bound on how long a caller waits for an operation.
Why use bounded retries?¦Recover transient failures without infinite load or latency.
What is exponential backoff?¦Increase delay after failures to reduce repeated pressure.
What does jitter add to retry delay?¦Random variation reduces synchronized retry bursts.
What is pagination?¦Returning bounded subsets of a collection to limit work and payload.
What is rate limiting?¦Control request frequency or consumption per defined identity or scope.
What is a circuit breaker?¦Stop repeatedly calling a failing dependency temporarily to allow recovery.
What is 429?¦Too Many Requests; may include Retry-After.
Why can retrying POST be unsafe?¦Previous attempt may already have applied a side effect.
Why should clients set connection/read deadlines?¦Bound resource occupancy and tail latency during dependency trouble.
A downstream service slows and thread pool saturates. How mitigate?¦Set deadlines, bound concurrency, isolate pools, reduce retries and apply backpressure.
A large page produces huge DB scans. How improve?¦Limit page size, use appropriate index/order and consider keyset pagination.
What is keyset pagination?¦Use last seen ordering key as cursor rather than offset traversal.
What is a retry budget?¦Limit retries relative to request volume to avoid amplifying overload.
What is an idempotency key contract?¦Persist request identity/result consistently so compatible duplicate attempts don't repeat side effects.
`);
