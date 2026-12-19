// Part 13: original design exercises for Java 17; frames are illustrative snapshots.
// A network carries both the relationships and the current state of each collaborator.
function P13F(title,note,line,nodes,edges,focus){
 const items=nodes.map(([id,label,detail])=>[label,detail]);
 const active=Math.max(0,nodes.findIndex(n=>n[0]===focus[0]));
 const f=BF(title,note,line,active,...items);
 f.workbench={type:"network",nodes,edges,focus};
 return f;
}
const P13J="https://dev.java/learn/language/oop/classes/";
const P13R="https://martinfowler.com/books/refactoring.html";
const P13P="https://refactoring.guru/design-patterns/catalog";
const P13U="https://www.omg.org/spec/UML/2.5.1/";
const P13N=(a,b,c,d)=>[
 ["a",a[0],a[1],145,160],["b",b[0],b[1],450,160],
 ["c",c[0],c[1],755,160],...(d?[["d",d[0],d[1],450,365]]:[])
];
const P13E=(...links)=>links.map(([u,v,label])=>[u,v,label]);

backendPart(13,[
{title:"Principles before patterns",desc:"Design software that remains understandable when requirements change",topics:[
BT("design-srp","Clean code and single responsibility (SRP)","How do we keep a program understandable as requirements expand?",
"Imagine one person in a library who must issue books, repair the building, and run payroll. If payroll rules change, that person is interrupted even while lending books. Software is similar: when one class has several unrelated reasons to change, edits can accidentally break other jobs. Give each class one coherent purpose and let the pieces cooperate. Clean code makes the intended purpose obvious, rather than forcing a future reader to decode every line.",
"BookVault can calculate late fees, persist a loan, and notify a member. Instead of doing all three in one giant method, make the fee rule a function, persistence a repository and the notification a separate collaborator. Then a change to the fee schedule is primarily a change to the fee policy.",
"SRP asks a module to address one responsibility or one cohesive family of changes, not one line or one method. A calculation should be independently testable with boundary inputs. Prefer expressive names, short cohesive methods, explicit data flow, a consistent error contract, and validation near the domain invariant. Separate core decisions from I/O because failure, retries and test strategies differ. In the example the calculator returns the result without side effects, while the store and sender are explicit collaborators.",
"High cohesion means members contribute to the same purpose; low coupling means one component can evolve without needless dependencies on another. Too many tiny classes can make simple behavior hard to follow, so separate based on real change pressure, not every operation. A repository or sender can fail; decide what the caller is promised and whether a notification belongs after an authoritative write. Extracting methods alone does not resolve a mixed responsibility. Before a change to an existing system, pin the current public behavior with characterization tests.",
`record Loan(String member, long daysLate) {}
interface LoanStore { void save(Loan loan, long fee); }
interface ReceiptSender { void send(String member, long fee); }
class FeeCalculator {
    long fee(long daysLate) {
        return Math.multiplyExact(Math.max(0L, daysLate), 5L);
    }
}
class ReturnService {
    private final FeeCalculator fees = new FeeCalculator();
    private final LoanStore store;
    private final ReceiptSender sender;
    ReturnService(LoanStore store, ReceiptSender sender) {
        this.store = store; this.sender = sender;
    }
    long complete(Loan loan) {
        long fee = fees.fee(loan.daysLate());
        store.save(loan, fee);
        sender.send(loan.member(), fee);
        return fee;
    }
}`,
[
P13F("A return arrives","The service receives a two-day-late loan; it coordinates rather than inventing all three rules.",15,P13N(["Fee calculator","Ready"],["Return service","Loan: 2 days late"],["Loan store","Not written"],["Receipt sender","Not sent"]),P13E(["b","a","calculate"],["b","c","save"],["b","d","notify"]),["b"]),
P13F("Calculate a fee","The calculation returns 10 and has no database or network side effect.",16,P13N(["Fee calculator","2 × 5 = 10"],["Return service","Fee = 10"],["Loan store","Not written"],["Receipt sender","Not sent"]),P13E(["b","a","calculate"],["b","c","save"],["b","d","notify"]),["a","b"]),
P13F("Persist the return","The service passes the loan and calculated fee to storage; a repository test can observe the result.",17,P13N(["Fee calculator","Fee = 10"],["Return service","Saving"],["Loan store","Loan + fee = 10"],["Receipt sender","Not sent"]),P13E(["b","a","calculate"],["b","c","save"],["b","d","notify"]),["b","c"]),
P13F("Notify and return","Only after save returns does the teaching example send a receipt; service returns 10.",18,P13N(["Fee calculator","Fee = 10"],["Return service","Returns 10"],["Loan store","Saved"],["Receipt sender","Member: fee 10"]),P13E(["b","a","calculate"],["b","c","save"],["b","d","notify"]),["b","d"])
],BQ("Which change best demonstrates SRP?","Move independent fee rules out of persistence code.","Create one method per class regardless of purpose.","Place every database operation in a controller.","Rename all classes to Service.","Separate reasons to change, not arbitrary line counts."),
BQ("What is the strongest advantage of the pure calculation?","Its behavior can be tested without database or email dependencies.","It guarantees no overflow for arbitrary inputs.","It ensures every write is transactional.","It removes all application complexity.","Side-effect-free logic can be tested directly."),
["Explain cohesion, coupling and SRP with the return example.","The fee calculator owns the fee rule, store owns persistence, sender owns communication, and service coordinates; new fee rules need not modify persistence."],
"Implement a recording LoanStore and ReceiptSender in a test. Check daysLate = −1, 0 and 2; verify store and sender receive 0, 0 and 10. Add a deliberately failing store and observe whether the sender runs. Decide what to do if the sender itself fails after the write.",
"Fee amounts are 0, 0, 10; when store.save throws, sender.send is not called. A successful save followed by a sender failure is not rolled back by this plain Java example.",
"SRP is not one method per class. Small useful abstractions should correspond to coherent reasons for change.",P13R,"workbench"),
BT("design-ocp-lsp","Open/closed and Liskov substitution","How can we add behavior without breaking existing callers?",
"Imagine a charger whose socket accepts an agreed type of plug. A new charger can work without rebuilding the socket, but it must actually supply the promised electricity. If it fits yet provides no power, it breaks the expectation. Open/closed means introducing planned kinds of behavior through an extension point; substitution means a replacement keeps the contract the caller relied on.",
"In a checkout, customers receive different discount rules. A new student discount can implement an interface while the checkout service remains unchanged. Every discount must still produce a valid discount for a valid subtotal. A discount rule that returns a negative discount or more than the subtotal violates the contract.",
"OCP means the part that is stable is not rewritten for each expected variation. Here a function depends on Discount rather than PremiumDiscount. LSP is behavioral: code that accepts the parent type must remain correct when a subtype replaces it. The replacement must preserve the specified preconditions, postconditions, invariants and observable error behavior. The example declares a valid subtotal as nonnegative and constrains a discount to [0, subtotal]. The quote method checks the invariant at the boundary.",
"An interface alone is not enough: all implementations need contract tests. An extension can be wrong even if it compiles. Do not use inheritance merely because two types look related; prefer composition when the relationship is only reuse. Open/closed applies to anticipated axes of variation, not every possible future requirement. A tiny switch can be clearer when the set is closed and stable; add indirection once variation justifies it. Currency uses integer minor units here; real billing needs currency, rounding, tax and refund rules.",
`interface Discount { long amount(long subtotal); }
class Standard implements Discount {
    public long amount(long subtotal) { return 0; }
}
class Member implements Discount {
    public long amount(long subtotal) { return subtotal / 10; }
}
class Pricing { static long quote(long subtotal, Discount rule) {
    if (subtotal < 0) throw new IllegalArgumentException();
    long discount = rule.amount(subtotal);
    if (discount < 0 || discount > subtotal)
        throw new IllegalStateException("Broken discount contract");
    return subtotal - discount;
} }`,
[
P13F("Depend on a contract","The checkout sees Discount, not a list of customer categories.",8,P13N(["Checkout","Subtotal 1000"],["Discount contract","0 ≤ fee cut ≤ 1000"],["Member rule","10% discount"],["Standard rule","No discount"]),P13E(["a","b","calls"],["c","b","implements"],["d","b","implements"]),["a","b"]),
P13F("Substitute Member","Member computes 100; quote accepts it and retains a total of 900.",10,P13N(["Checkout","quote(1000, member)"],["Discount contract","Valid cut: 100"],["Member rule","Returns 100"],["Standard rule","Not used"]),P13E(["a","b","calls"],["c","b","implements"],["d","b","implements"]),["b","c"]),
P13F("Check the invariant","The discount check rejects any 1100 result for subtotal 1000, even from a compiled implementation.",11,P13N(["Checkout","Validates result"],["Discount contract","Max 1000"],["Member rule","100 is valid"],["Standard rule","Another valid rule"]),P13E(["a","b","validates"],["c","b","implements"],["d","b","implements"]),["a","b"]),
P13F("Return the quote","The service returns 900; replacing Member with Standard will return 1000, without editing quote.",13,P13N(["Checkout","Returns 900"],["Discount contract","Satisfied"],["Member rule","100 cut"],["Standard rule","0 cut if selected"]),P13E(["a","b","calls"],["c","b","implements"],["d","b","implements"]),["a"])
],BQ("Which replacement violates the discount contract?","Returns 1200 for subtotal 1000.","Returns 0 for subtotal 1000.","Returns 100 for subtotal 1000.","Returns 1000 for subtotal 1000.","The discount must not exceed the subtotal."),
BQ("Why might a simple switch initially be acceptable?","There may be a tiny fixed set of cases with no extension pressure.","OCP bans interfaces.","Subclasses can never be tested.","Every switch is automatically extensible.","Use an extension point where it earns its cost."),
["Compare OCP and LSP in your own words.","OCP enables planned extension without continuously editing a stable caller; LSP requires each replacement to honor the observable contract."],
"Add a Student class applying one quarter of a valid subtotal and check Pricing.quote(1000, student) returns 750. Create a deliberately broken Discount returning subtotal + 1; verify the quote rejects it. Write a shared contract test for all valid rules.",
"Standard 1000, Member 900, Student 750; the broken rule throws IllegalStateException. Changing the chosen rule doesn't alter quote's implementation.",
"OCP doesn't mean modifying code is forbidden. LSP is more than having matching Java method signatures.",P13J,"workbench"),
BT("design-isp-dip","Interface segregation and dependency inversion","Who should a service depend on, and how large should a contract be?",
"Picture a receipt machine that only needs to print. A huge remote with thirty buttons forces it to pretend it can scan, fax and play music as well. A small remote with only the print button fits its actual needs. Also, a phone can use any compatible charger, not just the one made by a particular shop. Small contracts and interchangeable collaborators make software easier to use and modify.",
"A BookVault reminder policy needs only the ability to send a message. If it directly constructs an SMTP client, a unit test needs to simulate email infrastructure. Instead depend on a small ReminderChannel port. The application can provide an email adapter in production and a recorder in tests.",
"ISP says dependent clients should not be forced to depend on operations they don't need. DIP says high-level policy and low-level details should meet at abstractions; the application's stable requirements inform that abstraction. Constructor injection is a technique for supplying collaborators; it is useful but not identical to DIP. Here the reminder service accepts a channel interface. A caller wires a concrete implementation, or a fake during tests. The service never constructs SMTP infrastructure or calls its vendor-specific API.",
"Abstractions should have meaningful behavioral contracts rather than simply mirroring vendor APIs. A broad interface creates needless coupling; many tiny interfaces can be noisy if every client needs all operations. A composition root is allowed to know concrete classes and construct them. Avoid exposing raw retries, vendor error codes and connection details as business decisions unless required; adapt them deliberately. Spring can perform wiring but does not automatically make a poor interface design clean. Consider whether a trivial deterministic value object actually needs an interface.",
`interface ReminderChannel {
    void send(String destination, String message);
}
class Reminder {
    private final ReminderChannel channel;
    Reminder(ReminderChannel channel) {
        this.channel = java.util.Objects.requireNonNull(channel);
    }
    void remind(String address, String title) {
        channel.send(address, "Return: " + title);
    }
}
// Wiring for a local test:
// var seen = new java.util.ArrayList<String>();
// ReminderChannel capture = (to, msg) -> seen.add(to + ": " + msg);
// new Reminder(capture).remind("member", "Dune");`,
[
P13F("Choose a small port","Reminder requires send only; it doesn't need an interface with unsupported vendor methods.",1,P13N(["Reminder","Policy"],["ReminderChannel","send(to, message)"],["Email adapter","Production option"],["Recorder","Test option"]),P13E(["a","b","depends"],["c","b","implements"],["d","b","implements"]),["a","b"]),
P13F("Wire a dependency","The caller supplies a recorder; the constructor stores the non-null dependency.",7,P13N(["Reminder","Capture injected"],["ReminderChannel","Contract"],["Email adapter","Not selected"],["Recorder","Empty list"]),P13E(["a","b","uses"],["c","b","implements"],["d","b","implements"]),["a","d"]),
P13F("Invoke behavior","remind constructs the domain message and calls send through the interface.",10,P13N(["Reminder","Return: Dune"],["ReminderChannel","send"],["Email adapter","Unused"],["Recorder","Capturing message"]),P13E(["a","b","send"],["c","b","implements"],["d","b","implements"]),["a","b","d"]),
P13F("Verify without I/O","The list records one message; no mail server is involved.",15,P13N(["Reminder","Completed"],["ReminderChannel","Call delivered"],["Email adapter","No network"],["Recorder","member: Return: Dune"]),P13E(["a","b","uses"],["c","b","implements"],["d","b","implements"]),["d"])
],BQ("Which dependency is best for Reminder?","A minimal ReminderChannel interface meaningful to its caller.","An entire mail vendor SDK throughout business code.","All channel types as fields.","A private hard-coded SMTP connection.","The domain depends on the behavior it needs."),
BQ("Does using a Spring bean guarantee DIP?","No; implementation detail can still leak into business policy.","Yes, all classes with annotations meet DIP.","Yes, instanceof checks are impossible.","Only when the bean is singleton.","Injection is a mechanism; inversion is a design relationship."),
["Explain ISP, DIP and constructor injection without confusing them.","ISP makes the caller's contract focused; DIP places policy against an abstraction rather than infrastructure details; constructor injection supplies the collaborator."],
"Put Reminder in a practice Java class, use the recording lambda shown, assert its collected list contains one message. Create ConsoleChannel and swap it without editing Reminder. Model an unwanted fax operation and explain why it should not live on ReminderChannel.",
"The recorder contains member: Return: Dune; replacing it with the console implementation needs only a wiring change.",
"Don't introduce an interface solely because a class exists; use meaningful boundaries where clients differ or substitutions are useful.",P13J,"workbench")
]},
{title:"Patterns as practical tools",desc:"Learn when creation, composition, switching and notification patterns solve an actual problem",topics:[
BT("design-creational","Creational patterns: factory and builder","How can construction rules stay separate from callers?",
"At a restaurant, you don't build the oven before ordering food. You choose a dish, and a kitchen makes the right object. That is like a factory. At a sandwich counter, you pick bread, filling and extras one step at a time, then the worker checks the final order. That resembles a builder. Both address object construction instead of the object's later business behavior.",
"BookVault imports multiple file formats and needs an importer appropriate to the format, so construction belongs in a small factory. A search request has required text and optional limit and sorting settings, so named builder methods can make the call more readable and enforce validity at build time.",
"A factory method in ordinary code centralizes selection and creation. The GoF Factory Method pattern is more specific: creation is a method deferred to subclasses; a static switch-based factory is often called a simple factory. Builder separates incremental configuration from final creation. Return validated objects with sensible defaults; avoid partially constructed objects escaping. In this snippet SearchSpec is an immutable record, validates in its canonical constructor and offers a nested builder for readable defaults. Place the types in a Java class or separate files.",
"Factories are valuable when creation varies or requires configuration or lifecycle control. A factory that grows with dozens of unrelated decisions may become a registry of providers. Builders are especially useful when arguments are numerous or optional, but a two-argument constructor can be clearer for a small object. Immutable data is safer for reuse, though referenced mutable objects still need defensive copies. A builder is typically mutable and should not be shared across threads without explicit design. Never rely on the builder alone for invariants if another construction path remains public.",
`interface Importer { String parse(String input); }
class CsvImporter implements Importer {
    public String parse(String s) { return s.trim(); }
}
class Importers { static Importer importer(String kind) {
    if ("csv".equalsIgnoreCase(kind)) return new CsvImporter();
    throw new IllegalArgumentException("Unsupported format");
} }
record SearchSpec(String text, int limit) {
    SearchSpec {
        java.util.Objects.requireNonNull(text);
        if (limit < 1 || limit > 100) throw new IllegalArgumentException();
    }
    static class Builder {
        private final String text;
        private int limit = 20;
        Builder(String text) { this.text = text; }
        Builder limit(int n) { limit = n; return this; }
        SearchSpec build() { return new SearchSpec(text, limit); }
    }
}`,
[
P13F("Tell a factory what you need","The importer factory accepts a format identifier.",5,P13N(["Caller","kind=csv"],["Factory","Select by kind"],["CsvImporter","Not constructed"]),P13E(["a","b","requests"],["b","c","creates"]),["a","b"]),
P13F("Construct the selected type","The factory returns a usable CsvImporter as Importer; unsupported formats fail.",6,P13N(["Caller","Importer reference"],["Factory","csv branch"],["CsvImporter","Ready"]),P13E(["a","b","requests"],["b","c","creates"]),["b","c"]),
P13F("Collect builder options","new Builder(\"Java\").limit(5) holds the required search text and chosen optional limit.",18,P13N(["Caller","Search Java"],["Builder","text=Java, limit=5"],["SearchSpec","Not built"]),P13E(["a","b","sets"],["b","c","builds"]),["a","b"]),
P13F("Validate and build","build creates the record; the constructor checks its legal limit.",19,P13N(["Caller","Gets SearchSpec"],["Builder","Build called"],["SearchSpec","Java, 5"]),P13E(["a","b","calls"],["b","c","constructs"]),["b","c"])
],BQ("Why validate in the record constructor as well as using a builder?","Other callers may construct SearchSpec directly.","Records prohibit constructors.","Builders cannot hold optional values.","Validation must always call a database.","The invariant applies to all objects."),
BQ("Which pattern fits many optional construction settings?","Builder","Observer","State","Adapter","A builder accumulates named configuration before final construction."),
["Contrast simple factory, Factory Method and builder.","Simple factory selects a concrete instance; Factory Method lets an extensible creation method determine the instance; builder collects construction inputs and creates a complete valid object."],
"Add JsonImporter (for this lab, return input unchanged rather than implementing a JSON parser). Check the factory returns it for json and rejects xml. Build SearchSpec with default and custom limit, and assert building limit 0 throws.",
"Default limit 20, overriding to 5 returns 5, invalid 0 throws; CsvImporter trims, JsonImporter returns input unchanged.",
"Neither pattern is a reason to build a factory or builder for every class; use them when construction behavior is genuinely variable or complex.",P13P,"workbench"),
BT("design-strategy-template","Strategy and template method","How do we switch one business algorithm while retaining the flow?",
"Imagine different ways to travel to college. Car, bus or cycling each calculate cost differently, yet your goal is the same. Strategy means choosing one method of accomplishing that goal. In contrast, a school assignment template tells everyone to write a title, body and conclusion, but permits students to fill the body differently. Template Method keeps the workflow and lets selected steps vary.",
"BookVault can choose shipping calculation based on delivery type. The checkout needn't know each formula. Later a report generator can enforce load-data, format-data and save-data steps, while subclasses supply the report-specific formatting.",
"Strategy encapsulates a replaceable algorithm behind a contract, commonly passed by composition or a Java functional interface. Constructor or method injection can select the rule. Template Method usually uses inheritance: a final or stable workflow method calls abstract or overridable hooks. The template remains the owner of order and invariants. The provided shipping strategy calculates in integer minor units. The report template is separate and shows fixed algorithm order.",
"Prefer strategy when behavior changes independently or at runtime; it avoids fragile inheritance but needs a clear contract and configuration. Templates can be appropriate for stable skeletal workflows, provided hooks can't violate invariants. Be careful with callbacks from constructors and shared subclass state; don't call overridable hooks during construction. A report's read and write failure behavior must be explicit. Functional interfaces are useful for stateless strategies, but lambdas capturing mutable state have thread-safety implications. Don't create many class files when simple functions are enough.",
`@FunctionalInterface
interface Shipping { long price(long weightGrams); }
class Checkout {
    long shipping(long grams, Shipping rule) {
        if (grams < 0) throw new IllegalArgumentException();
        return rule.price(grams);
    }
}
class ShippingOptions { static Shipping standard = grams -> 40L + grams / 100;
// Choose a different strategy at the call site:
static Shipping express = grams -> 90L + grams / 50; }
abstract class Report {
    final String generate() {
        return "Book report: " + body();
    }
    protected abstract String body();
}
class CountReport extends Report {
    protected String body() { return "3 books"; }
}`,
[
P13F("The caller supplies a strategy","Checkout receives 1000 grams and standard shipping.",4,P13N(["Checkout","1000 g"],["Shipping","price(grams)"],["Standard","40 + g / 100"],["Express","90 + g / 50"]),P13E(["a","b","uses"],["c","b","implements"],["d","b","implements"]),["a","c"]),
P13F("Run the chosen algorithm","Standard calculates 40+10=50; checkout does not inspect its internals.",8,P13N(["Checkout","Returns 50"],["Shipping","price(1000)"],["Standard","50"],["Express","Unused"]),P13E(["a","b","calls"],["c","b","implements"],["d","b","implements"]),["b","c"]),
P13F("Swap the algorithm","Express can be passed instead; its quote is 90+20=110.",10,P13N(["Checkout","Returns 110"],["Shipping","Same contract"],["Standard","Not used"],["Express","110"]),P13E(["a","b","calls"],["c","b","implements"],["d","b","implements"]),["b","d"]),
P13F("Template owns sequence","Report.generate controls the prefix and calls body(), which CountReport supplies.",13,P13N(["Caller","generate()"],["Report template","Book report: + body()"],["CountReport","3 books"]),P13E(["a","b","calls"],["b","c","hook body()"]),["b","c"])
],BQ("What makes Strategy different from Template Method?","Strategy selects a collaborating algorithm; Template Method fixes a workflow and varies hooks.","Strategy requires subclassing.","Template Method relies on changing class names.","Both always need a factory.","They vary behavior through different mechanisms."),
BQ("When can a Java lambda implement Shipping?","When Shipping has a single abstract method and the lambda matches its type.","Only if Shipping extends a concrete class.","Only if a new annotation is added to Checkout.","Only if it has two abstract methods.","Shipping is a functional interface."),
["Explain how strategy respects OCP and contrast template method.","The checkout stays stable while new Shipping implementations provide calculations. Template Method keeps the flow under the superclass and subclasses vary explicit hooks."],
"Move the strategy variables into a test method and call checkout.shipping(1000, standard) and with express. Add a pickup strategy returning 0. Define a second Report subclass whose body returns 7 overdue books; verify the common prefix remains.",
"Standard = 50, express = 110, pickup = 0; report strings begin with Book report: followed by the subclass body.",
"Do not conflate a strategy with arbitrary conditionals; the value is substitutable behavior, not eliminating every if statement.",P13P,"workbench"),
BT("design-adapter-decorator","Adapter and decorator","How do we integrate mismatched components or add behavior around them?",
"Suppose a plug has a different shape than the socket. An adapter translates it so the two can work together. Now imagine putting a protective cover around a phone: the phone still behaves like a phone, but the cover adds an extra feature. A decorator keeps the same interface while adding behavior around another object.",
"A legacy membership API exposes addBook(long id) while BookVault's domain calls save(Book). An adapter maps between the domain's contract and the external API. A decorator adds local logging around another repository without rewriting that repository or its clients.",
"An adapter translates between incompatible contracts, often using composition. It may convert data shapes, units, exceptions or result semantics, not just rename a method. A decorator implements the same interface as its delegate, wraps it, and adds behavior before or after forwarding. Several decorators can be stacked in an explicit order. In the example the adapter turns Book into its ID for a legacy service; the logging decorator wraps the adapter and logs only after a successful delegated call.",
"Adapters ought to keep external data formats and errors at the infrastructure boundary, but translating a complex semantic mismatch can be lossy; document it. Decorators are useful for logging, metrics and caching when all callers need the same wrapper semantics. Order matters: a retry wrapper outside a telemetry wrapper measures each attempt, while metrics outside retry measure the overall operation. A decorator must not break the delegate's promised contract or cause unsafe retries. For database writes, verify whether retries can duplicate effects before wrapping them.",
`record Book(long id, String title) {}
interface BookStore { void save(Book book); }
class LegacyCatalog {
    void addBook(long id) { System.out.println("Stored " + id); }
}
class CatalogAdapter implements BookStore {
    private final LegacyCatalog legacy;
    CatalogAdapter(LegacyCatalog legacy) { this.legacy = legacy; }
    public void save(Book book) { legacy.addBook(book.id()); }
}
class LoggingStore implements BookStore {
    private final BookStore next;
    LoggingStore(BookStore next) { this.next = next; }
    public void save(Book book) {
        next.save(book);
        System.out.println("Saved " + book.id());
    }
}`,
[
P13F("Wire the wrapper and adapter","Client sees BookStore; LoggingStore wraps CatalogAdapter.",13,P13N(["Caller","BookStore.save(Book)"],["LoggingStore","Decorator"],["CatalogAdapter","BookStore adapter"],["LegacyCatalog","addBook(id)"]),P13E(["a","b","save"],["b","c","delegates"],["c","d","translates"]),["a","b"]),
P13F("Pass the same contract through","Book id=42 flows through the decorator with the original object.",15,P13N(["Caller","Book(42, Java)"],["LoggingStore","next.save(book)"],["CatalogAdapter","Received Book"],["LegacyCatalog","Waiting"]),P13E(["a","b","save"],["b","c","delegates"],["c","d","translates"]),["b","c"]),
P13F("Adapt the input","CatalogAdapter extracts 42 and calls the incompatible legacy method.",9,P13N(["Caller","Waiting"],["LoggingStore","Delegating"],["CatalogAdapter","Extract id=42"],["LegacyCatalog","Stored 42"]),P13E(["a","b","save"],["b","c","delegates"],["c","d","addBook(42)"]),["c","d"]),
P13F("Add behavior after success","Only after the adapter returns does LoggingStore print Saved 42.",16,P13N(["Caller","Returns"],["LoggingStore","Saved 42"],["CatalogAdapter","Success"],["LegacyCatalog","Stored 42"]),P13E(["a","b","save"],["b","c","delegates"],["c","d","translates"]),["b"])
],BQ("Which wrapper translates BookStore.save(Book) into addBook(id)?","CatalogAdapter","LoggingStore","The calling controller","The record constructor","The adapter bridges incompatible contracts."),
BQ("What can change when decorators are reordered?","Observable behavior such as the number of measured attempts.","Only the class name.","Nothing by definition.","The Java compiler's version.","Wrapper position defines which calls and failures it observes."),
["Compare adapter and decorator using the store example.","The adapter makes a legacy API satisfy BookStore; the decorator keeps BookStore and adds behavior around the adapted call."],
"Construct new LoggingStore(new CatalogAdapter(new LegacyCatalog())) and save Book(42, \"Java\"). Capture the printed output. Then create a failing delegate and verify the post-success log isn't printed.",
"Success prints Stored 42 then Saved 42; if next.save throws, the second line isn't printed. The toy legacy API saves only the ID, not the title.",
"Don't present an adapter as lossless if the adapted API cannot honor the domain's required semantics. This legacy example intentionally exposes that limitation.",P13P,"workbench"),
BT("design-observer-state","Observer and state-dependent behavior","How can objects react to changes and enforce allowed transitions?",
"Think of a school notice board. A teacher posts an update and several students who asked to hear about it receive the news. That is observer. Now think of a traffic signal: red, green and amber permit different actions, and the signal changes according to rules. State-dependent behavior means what an object can do depends on its current state.",
"In BookVault, a returned book can notify a waitlist listener without the return service knowing each recipient. A loan has transitions such as ACTIVE to RETURNED. Returning the same loan again must be rejected or explicitly treated as an idempotent operation; the choice is a domain contract.",
"Observer is a publisher/subscriber relationship: listeners register, and the publisher notifies them of a change. The example invokes local consumers synchronously and copies the listener list before iterating, which simplifies callback mutation in the same thread, not thread safety. State-dependent logic models legal transitions and rejects invalid operations. A small enum plus a guard is enough here. The State pattern proper separates behavior into state-specific objects when state behavior grows complex.",
"Treat observer delivery behavior as part of the contract. A synchronous observer that throws can interrupt following listeners; asynchronous delivery needs queues, retry and duplicate-handling semantics. In-process listeners are not durable distributed messaging. Snapshot iteration avoids concurrent modification caused by callbacks on one thread; it does not give safe concurrent registration. State transitions should enforce invariants in the aggregate and use a transaction or conditional update for persistent concurrent writes. Don't hide state changes behind unrestricted setters.",
`enum LoanStatus { ACTIVE, RETURNED }
class LoanLifecycle {
    private LoanStatus status = LoanStatus.ACTIVE;
    private final java.util.List<java.util.function.Consumer<LoanStatus>>
        listeners = new java.util.ArrayList<>();
    void listen(java.util.function.Consumer<LoanStatus> listener) {
        listeners.add(listener);
    }
    void giveBack() {
        if (status != LoanStatus.ACTIVE)
            throw new IllegalStateException("Not an active loan");
        status = LoanStatus.RETURNED;
        for (var listener : java.util.List.copyOf(listeners))
            listener.accept(status);
    }
    LoanStatus status() { return status; }
}`,
[
P13F("Register interested listeners","The loan starts ACTIVE; waitlist and history listeners are registered.",7,P13N(["Loan","ACTIVE"],["Publisher","Two local listeners"],["Waitlist","Subscribed"],["History","Subscribed"]),P13E(["a","b","state event"],["b","c","notify"],["b","d","notify"]),["b"]),
P13F("Check legal transition","giveBack verifies ACTIVE; invalid starting status would fail.",10,P13N(["Loan","ACTIVE → RETURNED allowed"],["Publisher","No event yet"],["Waitlist","Waiting"],["History","Waiting"]),P13E(["a","b","state event"],["b","c","notify"],["b","d","notify"]),["a"]),
P13F("Change and notify","Status becomes RETURNED; listeners are called sequentially using a snapshot.",14,P13N(["Loan","RETURNED"],["Publisher","Broadcast RETURNED"],["Waitlist","Received"],["History","Received"]),P13E(["a","b","state event"],["b","c","notify"],["b","d","notify"]),["a","b","c","d"]),
P13F("Reject a repeat transition","Another giveBack call finds RETURNED and throws without sending again.",11,P13N(["Loan","RETURNED"],["Publisher","No new event"],["Waitlist","One event"],["History","One event"]),P13E(["a","b","blocked"],["b","c","notify"],["b","d","notify"]),["a"])
],BQ("Does an in-process observer guarantee durable event delivery?","No, a crash can lose the notification.","Yes, Java automatically persists listeners.","Yes, if status is an enum.","Only when a lambda is used.","Local callbacks are not persistent messages."),
BQ("Why check status before doing a return?","To enforce the domain's legal state transition.","To convert the loan to a String.","To eliminate every exception.","To prevent a new listener being added.","The operation must preserve state invariants."),
["Contrast observer, a state machine and the State pattern.","Observer notifies subscribers; a state machine defines states, events and lawful transitions; State pattern uses substitutable state objects when behavior varies by state."],
"Register two recording callbacks, call giveBack once, and verify each received RETURNED. Call giveBack again and verify no second event occurs. Add a first listener that throws; observe the loan is already RETURNED and later listeners may not be called. Describe an outbox-based production alternative.",
"Both normal listeners receive one event; second giveBack throws. Listener failure is deliberately not recovered in this toy implementation.",
"Do not claim a local observer is asynchronous, thread-safe or crash-resilient by default.",P13P,"workbench")
]},
{title:"From requirements to low-level design",desc:"Model object relationships, protect invariants and evolve working software",topics:[
BT("design-uml","UML, class relationships and sequence diagrams","How do we communicate an object's structure and the order of calls?",
"A floor plan shows rooms and their connections without showing everyone walking around. A security-camera replay shows the order people move between rooms. In software, a class diagram describes structure, such as which objects reference or implement others. A sequence diagram describes interactions over time. Each answers a different question.",
"A teammate asks how a library checkout works. Show Member, Loan, Book and LoanService in a class diagram. Then show the checkout sequence: Controller calls LoanService, which checks the book, creates a loan, stores it and returns a receipt. This lets a teammate challenge missing checks before code is written.",
"UML class diagrams use associations and multiplicities to describe related objects; generalization models inheritance, and realization models interface implementation. Composition is a strong whole/part relationship with ownership, not just the fact that Java stores a reference. Sequence diagrams display participants with lifelines; messages proceed downward with optional alternative/loop fragments. Modeling a workflow does not prove its correctness, but makes contracts and responsibilities reviewable. The example associates a Loan with Book and Member, and a service with a repository.",
"Model only the details the team needs to reason about; a diagram that mirrors every getter soon becomes stale. Distinguish cardinality from implementation: many loans over historical time doesn't mean multiple ACTIVE loans per copy at the same time. Use a unique constraint, aggregate invariant or transaction to establish that rule. A class diagram does not describe persistence mappings or thread synchronization by itself. A sequence diagram's synchronous arrow doesn't promise commit or delivery. Include alternative failure paths such as not-found and duplicate loan, not only success.",
`record BookCopy(long id, String title) {}
record Member(long id, String name) {}
record Loan(long id, BookCopy copy, Member member) {}
interface LoanRepository {
    void save(Loan loan);
}
class CheckoutService {
    private final LoanRepository repo;
    CheckoutService(LoanRepository repo) { this.repo = repo; }
    // Assume the caller has validated eligibility and availability.
    Loan checkout(long loanId, BookCopy copy, Member member) {
        Loan loan = new Loan(loanId, copy, member);
        repo.save(loan);
        return loan;
    }
}`,
[
P13F("Model the static relationship","A Loan holds one BookCopy and one Member reference; these can each appear in many historical loans.",3,P13N(["BookCopy","id, title"],["Loan","id, copy, member"],["Member","id, name"]),P13E(["b","a","1 copy"],["b","c","1 member"]),["b"]),
P13F("Identify service dependency","CheckoutService depends on a LoanRepository interface, supplied externally.",9,P13N(["Controller","Calls checkout"],["CheckoutService","Coordinates"],["LoanRepository","save(Loan)"],["Loan","Domain object"]),P13E(["a","b","checkout"],["b","c","save"],["b","d","new"]),["b","c"]),
P13F("Trace the sequence: create","After assumed eligibility checks, checkout constructs a Loan; this is a temporal step, not just a class relationship.",12,P13N(["Controller","Checkout call"],["CheckoutService","Creating"],["LoanRepository","Not yet called"],["Loan","Assigned copy + member"]),P13E(["a","b","checkout"],["b","c","save"],["b","d","new"]),["b","d"]),
P13F("Trace the sequence: store","The repository saves the loan before the service returns its result.",13,P13N(["Controller","Receives Loan"],["CheckoutService","Return after save"],["LoanRepository","Saved Loan"],["Loan","Same object"]),P13E(["a","b","checkout"],["b","c","save"],["b","d","returns"]),["b","c"])
],BQ("What primarily distinguishes a sequence diagram from a class diagram?","It shows ordered messages between participants.","It always includes SQL indexes.","It is only for subclasses.","It guarantees the code compiles.","The diagram's focus is behavior over time."),
BQ("Does a multiplicity marker alone enforce loan eligibility?","No, business rules need executable enforcement.","Yes, UML is automatically a database.","Yes, the Java compiler reads all diagrams.","Only if the diagram is colorful.","Structure is a model, not a transaction."),
["Explain association, interface realization, composition and a sequence diagram.","Association describes a relation, realization implements an interface, composition models ownership; sequence shows messages across lifelines in time."],
"Draw a class diagram of BookCopy, Member, Loan, CheckoutService and LoanRepository. Mark the loan-to-copy and loan-to-member multiplicity as one per Loan; explain historical many-to-one. Draw a separate sequence for success and another branch for unavailable book. Implement a fake repo and verify a successful checkout creates a stored loan.",
"The fake records a single loan on success; the separate availability design must prevent concurrent duplicate active loans. This teaching service assumes checks and is not a full checkout implementation.",
"Do not mistake a field reference for UML composition or a successful sequence for proof that races and transactional failures are solved.",P13U,"workbench"),
BT("design-lld","Low-level design: requirements, invariants and boundaries","How should we design a small working domain before choosing patterns?",
"Imagine designing a very small parking lot. You first ask which vehicles fit, how tickets are created, and whether a spot can be booked twice. Drawing fancy objects before deciding the rules is like building a door that opens the wrong way. Low-level design (LLD) describes classes, their contracts, the important state and how they work together to satisfy a concrete use case.",
"For a library reservation, the simplest requirement is that a single copy cannot have two active reservations simultaneously. A ReservationBook holds active reservations, an application service can call it, and storage can be behind a repository once persistence is needed. The following standalone domain model is intentionally in-memory.",
"Start with actors, use cases, constraints and acceptance examples. Identify domain entities by identity and lifecycle, value objects by meaningful values, services by workflows spanning objects, and interfaces by boundaries. Define operations and invariants before implementation. The in-memory book below maps copy IDs to holder IDs, checks for duplicates, and requires the holder to release its reservation. The entire check and update are inside synchronized for this single shared instance. It returns different results for full and mismatched-holder cases.",
"LLD must also account for concurrent use, persistence, idempotency, and failure recovery when requirements demand them. This synchronized Java object protects one process only. A multi-instance backend needs an authoritative store with a unique constraint on active copy reservations and transaction or equivalent conditional writes; a process lock cannot guarantee system-wide uniqueness. Decide whether retrying a successful request should return the original reservation or conflict. Separate domain rules from HTTP error codes. Test wrong-holder release, duplicate reserve and concurrent requests. Don't create a new framework before implementing the simplest behavior.",
`class ReservationBook {
    private final java.util.Map<Long,Long> active =
        new java.util.HashMap<>();
    synchronized boolean reserve(long copyId, long memberId) {
        if (active.containsKey(copyId)) return false;
        active.put(copyId, memberId);
        return true;
    }
    synchronized boolean release(long copyId, long memberId) {
        return active.remove(copyId, memberId);
    }
    synchronized boolean isReserved(long copyId) {
        return active.containsKey(copyId);
    }
}`,
[
P13F("Define the invariant","One copy may have at most one active holder, regardless of which controller calls reserve.",4,P13N(["Member 10","Requests copy 42"],["ReservationBook","Check availability"],["Active map","Empty"],["Member 20","Also wants copy 42"]),P13E(["a","b","reserve"],["d","b","reserve"],["b","c","checks"]),["a","b"]),
P13F("Reserve for the first member","The synchronized operation sees no entry and inserts 42→10 before returning true.",6,P13N(["Member 10","True"],["ReservationBook","Reservation created"],["Active map","42 → 10"],["Member 20","Waiting"]),P13E(["a","b","reserve"],["d","b","reserve"],["b","c","put"]),["b","c"]),
P13F("Reject a duplicate","When member 20 enters later, the occupied map causes reserve to return false.",5,P13N(["Member 10","Holder"],["ReservationBook","Duplicate rejected"],["Active map","42 → 10"],["Member 20","False"]),P13E(["a","b","reserve"],["d","b","reserve"],["b","c","containsKey"]),["b","d"]),
P13F("Release only the holder's reservation","release(42,10) matches the stored pair; the copy becomes free.",10,P13N(["Member 10","Release true"],["ReservationBook","Release complete"],["Active map","Empty"],["Member 20","Can retry"]),P13E(["a","b","release"],["d","b","reserve"],["b","c","remove matching"]),["a","b","c"])
],BQ("What does synchronized protect here?","Operations on the same instance in the same Java process.","All independent ReservationBook instances globally.","The database across microservices automatically.","Every network retry.","The lock's scope is one shared instance."),
BQ("What is the main low-level invariant?","At most one active holder per copy.","Every member must reserve three copies.","All books must have the same ID.","Controller and store must use one class.","The map's chosen key models the exclusivity rule."),
["Walk through an LLD interview for a reservation system.","Clarify actors, operations, constraints and scope; define the active reservation invariant; model entities and boundaries; trace success and failure; address races and persistence; test."],
"Reserve (42,10), then (42,20). Try release with member 20 and then member 10. Verify availability; reserve again for 20. Add a test starting two threads that reserve one fresh ID on one shared object, assert exactly one true result after joining. Explain the database-backed equivalent.",
"Expected true, false, false, true; a second reserve after release succeeds. When exactly two callers reserve the same fresh copy on the shared instance, exactly one succeeds.",
"The in-memory map is illustrative; synchronization is not a replacement for a distributed invariant backed by an authoritative store.",P13J,"workbench"),
BT("design-refactor","Refactoring, testing and design trade-offs","How can we improve code without accidentally changing business behavior?",
"Imagine sorting a messy cupboard into labelled drawers without throwing away or adding anything. Next time you need a spoon, the route is clearer, but the utensils themselves haven't changed. Refactoring is like that: make the design easier to understand or change while keeping the agreed behavior. Cleaning becomes safer when you can check that every item is still there.",
"In a price calculator, a long total method validates input, computes a subtotal, applies a discount and rounds the result. Separate calculations and intention-revealing methods allow future maintainers to see the formula. Characterization tests capture today's behavior before a teammate reshapes it.",
"Start by identifying observable behavior: output, exceptions and meaningful side effects. Write or run tests that capture representative and boundary cases. Make a small change, run tests and repeat. In the example original and refactored totals keep the same validation, exact integer multiplication and truncation order. A method extraction is safe only if it preserves semantics, including exception behavior and arithmetic. Use a meaningful name such as membershipDiscount rather than tmp. Use constants only where they clarify domain rules.",
"Refactoring is not a rewrite or bug fix; those may be necessary but should be separately identified. Tests guard observed behaviors but aren't a mathematical proof of all inputs, so use careful review and property tests when appropriate. A public API may have clients relying on timing, side effects or errors; a seemingly internal transformation can change those. Check allocation, call counts and I/O when performance or operational behavior matters. Avoid speculative frameworks; judge duplication by shared knowledge and change pressure rather than every repeated token. Commit small coherent steps that can be reviewed and reverted.",
`class PriceRefactor { static long totalBefore(int quantity, long unit, boolean member) {
    if (quantity < 0 || unit < 0) throw new IllegalArgumentException();
    long subtotal = Math.multiplyExact(quantity, unit);
    return subtotal - (member ? subtotal / 10 : 0);
}
static long membershipDiscount(long subtotal, boolean member) {
    return member ? subtotal / 10 : 0;
}
static long totalAfter(int quantity, long unit, boolean member) {
    if (quantity < 0 || unit < 0) throw new IllegalArgumentException();
    long subtotal = Math.multiplyExact(quantity, unit);
    return subtotal - membershipDiscount(subtotal, member);
}
} // Compare both on representative and boundary inputs.`,
[
P13F("Pin present behavior","Before editing, characterize two quantities at 75 per item with membership: 150−15=135.",4,P13N(["Input","2 × 75, member"],["Original method","Subtotal 150"],["Test oracle","Expected 135"],["Refactored method","Not yet checked"]),P13E(["a","b","calculate"],["b","c","assert"],["a","d","compare"]),["b","c"]),
P13F("Extract the policy method","membershipDiscount expresses the same integer discount calculation without touching input validation.",7,P13N(["Input","Subtotal 150"],["Original method","Inline cut: 15"],["Test oracle","Still expects 135"],["Refactored method","Named cut: 15"]),P13E(["a","b","calculate"],["b","c","assert"],["a","d","compare"]),["d"]),
P13F("Run the same checks","totalAfter delegates to the extracted method while preserving the calculation order.",12,P13N(["Input","2 × 75, member"],["Original method","135"],["Test oracle","Both 135"],["Refactored method","135"]),P13E(["a","b","calculate"],["b","c","assert"],["a","d","calculate"],["d","c","assert"]),["c","d"]),
P13F("Check negative input and overflow","The validation and multiplyExact remain in both methods; matching exceptions are part of the contract too.",10,P13N(["Input","Negative quantity"],["Original method","IllegalArgumentException"],["Test oracle","Matching error"],["Refactored method","IllegalArgumentException"]),P13E(["a","b","calculate"],["b","c","assert"],["a","d","calculate"],["d","c","assert"]),["c"])
],BQ("Which change is a behavior-preserving refactoring?","Extract the discount formula without changing rounding.","Change member discount from 10% to 20%.","Silently accept negative prices.","Send an additional email on checkout.","The extraction changes structure but retains the contract."),
BQ("Why run tests after each small extraction?","To detect regressions near the change that introduced them.","To guarantee all code is optimal.","To remove the need for reviewing exceptions.","To prove every possible input by testing two examples.","Frequent tests reduce the scope of investigating regressions."),
["Explain refactoring, characterization tests and over-engineering.","Refactoring improves structure while preserving agreed behavior. Characterization tests pin observed behavior before changing it. Excess abstractions can cost more readability and maintenance than they save."],
"Compare totalBefore and totalAfter across quantities 0, 1, 2, 11; prices 0, 75, 101; both membership values. Verify negative input and large multiplication overflow produce the same exception categories. Then review a small method in your own Java project, add a characterization test, extract one responsibility and rerun.",
"All matching inputs yield equal totals; negative values yield IllegalArgumentException and sufficiently large products yield ArithmeticException for both. The public calculation need not change.",
"Don't call a feature change a refactor. Don't use design patterns to make a tiny method more complex without a meaningful reason.",P13R,"workbench")
]}
]);
