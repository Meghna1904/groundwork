Object.assign(deepNotes,{
"design-srp":{
 memory:"One actor, one coherent change: when the fee policy changes, storage and receipts should not need edits.",
 important:"The three collaborators do not magically become one atomic operation. Saving and delivering a receipt may require separate transaction and durable notification guarantees.",
 tip:"Mark every line in a confusing method with its responsibility. Look for groups that share a business reason to change; extract those, not random line counts.",
 avoid:"Do not split a tiny cohesive calculation into many classes merely to claim SRP. Extra navigation can be worse than readable direct code.",
 debug:"A developer wraps store.save and sender.send in a single catch and returns fee even if store.save threw. The UI reports success, but the loan was never recorded. Why does the test pass if it checks only fee?",
 fix:"Do not return success after failed authoritative persistence. Assert that the fake store recorded the loan, test propagated/store-specific failure, and ensure sender isn't called after a failed save. If sender failure occurs after a real committed save, manage its outcome explicitly instead of pretending to undo the database."
},
"design-ocp-lsp":{
 memory:"O = open the extension socket; L = the plug must still behave according to its contract.",
 important:"A valid Java type does not prove valid behavior. Every rule must respect valid inputs, valid outputs, exceptional cases and other promised effects.",
 tip:"Write one reusable contract test suite and run it against every strategy. Include zero, max values and dangerous replacements.",
 avoid:"When a decision table is tiny and closed, a clear exhaustive switch can beat a premature plugin system; use OCP for real extension pressure.",
 debug:"The new VIP Discount returns subtotal + 1. It compiles, but quote(1000, vip) now throws. A teammate suggests deleting the invariant check to avoid exceptions.",
 fix:"Keep the check. Fix VIP to meet the valid range contract, test it through quote and add a parameterized shared contract test. Removing a guard merely hides behavioral incompatibility and permits negative totals."
},
"design-isp-dip":{
 memory:"Small plug, not giant appliance: give policy the operation it needs, then plug in the implementation outside the class.",
 important:"Constructor injection is a means of wiring; dependency inversion is about stable policy owning meaningful abstraction. Spring annotations alone can't guarantee good architecture.",
 tip:"Ask whether a unit test can run without a vendor SDK, DB or email account. If not, inspect your boundary and separate the adapter, then write an integration test for it.",
 avoid:"Avoid interface-per-class dogma for simple local algorithms or immutable data; every abstraction has a cost when reading, changing and wiring code.",
 debug:"A Reminder unit test starts sending actual emails because its constructor creates new EmailClient. Replacing a Spring mock does nothing to this manually constructed object.",
 fix:"Depend on ReminderChannel, inject the real adapter in application wiring and a recording lambda or fake in the unit test. Stop making a fresh mail client inside Reminder. Confirm the test does not create a real network dependency."
},
"design-creational":{
 memory:"Factory chooses which thing; builder supplies how the chosen thing should be assembled.",
 important:"Validate invariants at the object boundary, including any ordinary constructor. A builder is mutable and does not make the object's references deeply immutable by itself.",
 tip:"Compare factory, constructor and builder call sites side by side. Choose what expresses the domain most clearly, and separately document resource lifetime.",
 avoid:"Do not use a builder with three compulsory options and no ambiguity solely because it is a popular pattern.",
 debug:"Two calls reuse one SearchSpec builder. The first gets SearchSpec('Java',5), then a second call sets 50. The bug report says the first search suddenly uses 50.",
 fix:"Ensure build creates a new immutable snapshot rather than returning the builder or a shared mutable result. Validate each snapshot and copy any mutable collections at construction. Do not share a mutable builder between threads without an explicit design."
},
"design-strategy-template":{
 memory:"Strategy chooses the recipe; Template Method fixes recipe order and changes chosen steps.",
 important:"Switching behavior without recompiling the caller requires compatible contracts and deliberate wiring; captured mutable state can make a lambda unsafe across threads.",
 tip:"Create one strategy test first; test a second behavior with no change to the checkout. For templates, record hook calls to prove the invariant order.",
 avoid:"Avoid inheritance-based templates when subclasses routinely override or skip the supposedly stable workflow; this is a sign of wrong abstraction.",
 debug:"Two shipping implementations disagree on units: Standard thinks weight is grams, Express thinks kilograms. For 1000 grams the express quote diverges wildly, though both compile.",
 fix:"Document a single unit in the contract, ideally use a Weight value object or parameter name identifying grams, and convert at external boundaries. Write shared tests at zero, 1000 grams and boundary values; correct each implementation."
},
"design-adapter-decorator":{
 memory:"Adapter changes the plug shape. Decorator keeps the plug shape and adds a feature.",
 important:"Adapter translations can drop information. A decorator must preserve the underlying contract and explicitly choose its position relative to retry, logging and metrics.",
 tip:"Draw the nested call stack and return sequence before combining decorators. Test successful and exceptional delegation to verify you measure and log the intended operation.",
 avoid:"Avoid wrapping unsafe writes with blind retry or hiding loss of required data behind an adapter that merely compiles.",
 debug:"A MetricsStore wraps RetryStore. Dashboard shows one failed attempt although three calls reached the database before success. Why might the metric actually show one overall request?",
 fix:"Clarify whether the measured quantity is logical request count or physical attempts. Place a per-attempt metric inside RetryStore, and a request-level metric outside it if both are needed. Use clear names so one request is not confused with three attempts."
},
"design-observer-state":{
 memory:"Observer = notify the listeners. State = what actions are legal now.",
 important:"Synchronous callbacks can throw after the state changed. List snapshotting is not multi-thread safety and process-local observer callbacks are not durable messages.",
 tip:"List every permitted transition in a small table before adding behavior. Test denied transitions and callbacks that fail, not only successful transitions.",
 avoid:"Don't introduce state classes for an enum with two straightforward guarded actions. Don't use local callbacks in place of durable event delivery if loss is unacceptable.",
 debug:"A loan is RETURNED but History has no entry. A Waitlist callback threw before History's callback ran. Retrying giveBack now throws because the loan is already returned.",
 fix:"Decide the real guarantee: isolation of independent local callbacks may suffice for optional notification, but required history/events should be persisted atomically with the authoritative transition (for example, transactional outbox), then delivered and retried with duplicate-aware consumers. Don't roll back state blindly in memory."
},
"design-uml":{
 memory:"Class diagram is the building blueprint; sequence diagram is a replay of who talks to whom.",
 important:"UML shows intended structure and interaction, not enforced persistence or atomicity. A Java field does not automatically mean UML composition.",
 tip:"Draw only the relevant participants, contracts and cardinalities first, then a success and failure sequence. Label transaction and network boundaries when they matter.",
 avoid:"Avoid giant exhaustive diagrams of all framework getters and generated classes; they'll be expensive to maintain and hide the design question.",
 debug:"Class diagram links Loan to BookTitle and labels one active loan per title. Readers complain that a library owning five copies can only loan one. The database schema matches the diagram.",
 fix:"Model BookTitle (bibliographic identity) separately from physical BookCopy (borrowable identity). Associate each Loan with exactly one copy and enforce exclusivity on the copy ID under the active-state rule. Change schema and tests according to the clarified requirement."
},
"design-lld":{
 memory:"Requirements → invariant → contracts → state → test → storage/failures. Patterns come after the rule.",
 important:"A synchronized map protects only one shared JVM instance. Multi-node systems need an authoritative durable uniqueness mechanism and explicit repeat-request behavior.",
 tip:"Always simulate a competing client. State what happens if a request repeats after success, a response is lost or a wrong owner attempts a release.",
 avoid:"Do not start with global microservices, registries and elaborate patterns for a small local object before you know why the requirement needs them.",
 debug:"Two backend instances each have a ReservationBook map. Two requests for copy 42 return true. The engineer says both reserve methods are synchronized.",
 fix:"The monitors and maps belong to separate JVMs. Put the reservation in a shared authoritative database and enforce a unique active-copy constraint or atomic conditional write. Test simultaneous transactions and map conflicts to the documented response; no process-local lock solves this."
},
"design-refactor":{
 memory:"Same promised behavior, cleaner structure. Test, small change, test again.",
 important:"Refactors must preserve meaningful errors, arithmetic rounding/overflow, call ordering and required side effects, not merely a couple of output examples.",
 tip:"Pin behavior first with characterization tests, then commit one understandable structural edit at a time. Compare old and new across boundary inputs.",
 avoid:"Don't extract shared code whose business rules evolve independently or introduce a design pattern without identifying a concrete change/maintenance problem.",
 debug:"Original total uses subtotal - subtotal/10 for members. Refactor changes it to subtotal*9/10. Both return 135 for subtotal 150, but differ for 101.",
 fix:"At 101 the original yields 91 (101−10) while the refactor yields 90 (909/10 truncated); multiplication also changes overflow risk. Preserve the subtraction and integer rounding order as required, add the 101 boundary test, and treat any intended rounding change as a separate feature."
}
});
