backendPart(8,[
{title:"From Java to a database",desc:"SQL driver, persistence and mapping",topics:[
BT("jpa-jdbc","JDBC, drivers, connection and SQL","How does Java speak to PostgreSQL?",
"Think of a tourist speaking Malayalam to someone who speaks another language. A translator connects them. JDBC is Java's common database access API; a database-specific driver translates those calls into the backend's database protocol. A Connection is like an open conversation, a PreparedStatement is a reusable question with blanks, and a ResultSet is the table of answers.",
"BookVault asks PostgreSQL for a title by book ID. The SQL and the ID are supplied separately. The driver sends the query, PostgreSQL executes it, and Java reads the result. Finally the connection and statement are closed (or returned to their pool).",
"Use a DataSource to obtain connections; a connection carries transaction context. PreparedStatement parameter placeholders bind values via typed setters. executeQuery returns rows for SELECT; executeUpdate reports affected rows for mutations. Use try-with-resources for Connection, PreparedStatement and ResultSet. A driver is a required dependency; Boot can configure pooled DataSource using the JDBC URL and credentials.",
"Parameterized values prevent SQL injection when used properly, not arbitrary identifiers/clauses assembled from user input. Explicit transaction boundaries group multiple changes; autocommit usually commits each statement. Connection pools cap concurrent database work and reuse established connections. Measure pool wait, database time and query plans. Never hardcode real credentials or log them.",
`import javax.sql.DataSource;
import java.sql.*;
class JdbcCatalog {
  private final DataSource ds;
  JdbcCatalog(DataSource ds) { this.ds = ds; }
  String findTitle(long id) throws SQLException {
    String sql = "SELECT title FROM books WHERE id = ?";
    try (Connection c = ds.getConnection();
         PreparedStatement ps = c.prepareStatement(sql)) {
      ps.setLong(1, id);
      try (ResultSet r = ps.executeQuery()) {
        return r.next() ? r.getString("title") : null;
      }
    }
  }
}`,
[BF("Get connection","The DataSource supplies an available connection to PostgreSQL.",7,0,["JAVA","findTitle(42)"],["POOL","borrow connection"],["DB","connected"]),BF("Bind values","SQL stays a template and 42 is bound as a value.",9,1,["SQL","WHERE id = ?"],["PARAMETER","42"],["DRIVER","send"]),BF("Execute","Database selects matching rows and driver exposes cursor.",10,2,["DATABASE","execute SELECT"],["RESULT SET","row: Never Lie"],["JAVA","r.next()"]),BF("Release","Return string, close resources; pooled connection is returned.",11,2,["RESULT","Never Lie"],["STATEMENT","close"],["POOL","connection returned"])],
BQ("Which JDBC type supplies query rows?","ResultSet","EntityManagerFactory","Docker image","RestController","ResultSet provides row traversal."),
BQ("Why use placeholders?","Separate SQL syntax from bound values","Encrypt data by default","Always make every query fast","Avoid a transaction","Bound values prevent values from being interpreted as SQL syntax."),
["Explain JDBC, driver, DataSource, Connection and PreparedStatement.","JDBC API uses vendor driver; DataSource obtains connection, prepared statements bind parameters, execute and expose result sets; resources must be closed and transactions defined."],
"Create a local books(id bigint primary key,title varchar(200)) table with one row. Add JDBC and PostgreSQL driver dependencies and configure a local DataSource. Invoke JdbcCatalog for existing/missing ID.",
"An existing title returns the String; absent row returns null in this demo. Try-with-resources closes resources on normal and error paths.",
"JDBC is not a database or ORM. PreparedStatement parameters cannot replace arbitrary SQL table/column names.","https://docs.spring.io/spring-framework/reference/data-access/jdbc.html","database"),
BT("jpa-orm","ORM, JPA, Hibernate and Spring Data JPA","Why does Java need an object-to-table mapping?",
"Imagine you organize books in your mind as objects with title and author, while the library uses rectangular rows in a register. ORM is a translator between those two ways of representing data. JPA is the standard set of rules for object persistence. Hibernate is a commonly used implementation. Spring Data JPA builds convenient repositories on top.",
"BookVault contains Book objects in Java. PostgreSQL stores rows with id, title, author. Instead of manually mapping a ResultSet for every query, an ORM uses metadata to load Book objects and write changes. SQL still happens underneath; it does not disappear.",
"Jakarta Persistence (JPA) defines mapping annotations, EntityManager and persistence context/queries. Hibernate implements those contracts and emits SQL using JDBC. Spring Data JPA supplies repository abstractions and query derivation, backed by JPA. Boot configures DataSource, EntityManagerFactory and transaction infrastructure when appropriate starters/settings are present.",
"Object relationships and relational sets differ: identity, joins, lazy loading, batching, transaction isolation and N+1 must be considered. ORM optimizes developer productivity, not necessarily every query. For specialized reporting prefer explicit projections/SQL when appropriate. Use Hibernate SQL logs and database execution plans to learn what happens. Choose Jakarta annotations with Boot 3, not legacy javax.persistence.",
`// pom.xml dependencies in Spring Boot 3.5 project
// spring-boot-starter-data-jpa + org.postgresql:postgresql
import jakarta.persistence.*;
@Entity
@Table(name="books")
class Book {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
  private Long id;
  @Column(nullable=false, length=200)
  private String title;
  protected Book() {}
  Book(String title) { this.title = title; }
  Long getId() { return id; }
  String getTitle() { return title; }
}`,
[BF("Object","Java creates a Book with title and no generated ID yet.",11,0,["JAVA","Book: Never Lie"],["JPA","mapping metadata"],["DB","no row"]),BF("Map","Hibernate uses annotations to identify table and columns.",4,1,["ENTITY","Book"],["MAPPING","books(id,title)"],["JDBC","SQL parameters"]),BF("Insert","On persist/flush as needed, JDBC sends an INSERT to DB; identity generation obtains ID.",6,2,["HIBERNATE","INSERT"],["POSTGRES","row id=1"],["ENTITY","id=1"]),BF("Load","A query reads rows and ORM builds or resolves managed objects.",13,2,["DB","SELECT row"],["HIBERNATE","map row"],["JAVA","Book #1"])],
BQ("Which is the persistence specification?","JPA (Jakarta Persistence)","Docker","Maven","Spring MVC","JPA defines standard persistence interfaces and annotations."),
BQ("Which layer still executes database SQL?","JDBC driver/database under ORM","DTO itself","HTML","Git","ORM generates or uses SQL and communicates through JDBC."),
["Distinguish JDBC, JPA, Hibernate and Spring Data JPA.","JDBC is low-level DB access; JPA standardizes object persistence; Hibernate implements it; Spring Data JPA provides convenient repositories on top."],
"Add JPA/PostgreSQL dependencies and Book class. Draw its fields as table columns. Use a local PostgreSQL DB; in the next lessons configure schema and repository.",
"Book class describes object mapping, but creating new Book alone does not insert into database. Observe generated SQL only once persistence executes.",
"ORM is not a replacement for knowing SQL, constraints or indexes.","https://docs.spring.io/spring-data/jpa/reference/jpa.html","database"),
BT("jpa-entity","Entity mapping, ID generation & schema rules","When does a Java object become a database row?",
"Imagine each library book has an inventory tag. Two copies can have the same title, but each has a unique tag. An entity is a Java type representing a persistent identity. Its primary key is the tag. The fields map to columns; the database schema enforces important rules.",
"BookVault uses books(id, title, isbn), with one primary key and unique ISBN if each row represents an edition. @Entity and @Id tell JPA the mapping. A new object has no ID with a generated key until persistence obtains it. Domain rules determine whether ISBN is required or optional.",
"Use Jakarta @Entity with public/protected no-arg constructor and a valid ID mapping. @Table and @Column configure table/column names, nullable and length metadata. Generation strategies depend on database/schema; IDENTITY retrieves database-generated identities, SEQUENCE uses sequences. @Column metadata is not Java validation; database constraints should be managed in actual migrations. Don't put mutable equality fields or generated IDs in a hash-based collection before considering identity/lifecycle.",
"Entities participate in persistence context and may be proxied, so avoid relying on concrete-class identity or blindly generating equals/hashCode. Model business uniqueness separately from row identity. Prefer migrations over schema auto-update in production. A numeric generated ID is not proof of chronological ordering or authorization. Enforce invariants in domain logic and constraints.",
`import jakarta.persistence.*;
@Entity @Table(name="books")
class Book {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
  private Long id;
  @Column(nullable=false, length=200)
  private String title;
  @Column(unique=true, length=20)
  private String isbn;
  protected Book() {}
  Book(String title, String isbn) {
    if (title == null || title.isBlank()) throw new IllegalArgumentException();
    this.title = title; this.isbn = isbn;
  }
  public Long getId() { return id; }
  public String getTitle() { return title; }
}`,
[BF("Transient","Constructor creates a normal Java object with no generated key yet.",11,0,["OBJECT","title=Never Lie"],["ID","null"],["DB","no row"]),BF("Persist","JPA makes the instance managed; generated key may require insert.",5,1,["ENTITY MANAGER","persist"],["ENTITY","managed"],["SQL","INSERT"]),BF("DB enforces","Database allocates identity and applies schema constraints.",7,2,["TABLE","id PK"],["ISBN","UNIQUE"],["ROW","id 1"]),BF("Identity","Entity now has generated ID when obtained; DB transaction must still commit.",15,2,["BOOK","id=1"],["CONTEXT","managed"],["TX","pending commit"])],
BQ("What identifies an entity row?","Its persistent ID","Always its title","Object's toString","A controller URL only","@Id maps persistent identity."),
BQ("Does @Column(nullable=false) alone check Java request bodies?","No, use input/domain validation and actual DB constraints","Yes, all request JSON is checked","It encrypts fields","It validates email","Column metadata maps persistence; validation is separate."),
["Explain entity, ID, generation and actual schema constraints.","Entity maps persistent identity to data. JPA generates or obtains IDs under a strategy; ensure actual database constraints via migrations and enforce domain rules."],
"Create Book with generated ID and ISBN. Use migration lesson later to create schema. Persist two records with same ISBN intentionally in a local transaction; observe constraint behavior.",
"New Book starts with null ID; persisted ID is assigned. Duplicate nonnull ISBN is rejected if schema has unique constraint. Roll back failed transaction.",
"@Entity is not a Spring singleton component; each row can map to its own entity.","https://jakarta.ee/specifications/persistence/3.1/","database")
]},
{title:"Repositories and persistence context",desc:"CRUD, lifecycle, relationships and query performance",topics:[
BT("jpa-repo","Spring Data repositories and query methods","How does an interface save records without its own implementation?",
"Imagine filling a standard library request form instead of writing out filing instructions every time. A repository is an abstraction for storing and retrieving entities. Spring Data generates a repository implementation/proxy for common operations. The method name can describe a query.",
"BookVault needs save(book), findById(42), deleteById and findByTitleContainingIgnoreCase. JpaRepository supplies basic operations. You declare special find methods and Spring derives queries from property names or uses @Query.",
"Extend JpaRepository<Book,Long>, where Book is the entity type and Long its ID type. save typically uses persist for new entities or merge for existing ones according to newness detection. findById returns Optional. Derived queries interpret names relative to entity attributes. JPQL queries target entity names and fields; native SQL targets tables. Named parameter binding avoids string concatenation.",
"Repositories are not a universal business layer: a multi-step transaction generally belongs in a service. Avoid unbounded findAll for growing tables. Query methods must match intended cardinality and stable sorting. save doesn't necessarily mean SQL executes immediately or commits; check entity state and transaction. @Modifying updates can bypass managed-state tracking and need transaction/context care.",
`import java.util.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
interface BookRepository extends JpaRepository<Book,Long> {
  List<Book> findByTitleContainingIgnoreCase(String text);
  Optional<Book> findByIsbn(String isbn);
  @Query("select b from Book b where b.title = :title")
  List<Book> byExactTitle(@Param("title") String title);
}
// Service example:
// Book saved = repository.save(new Book("Never Lie","ISBN-demo"));
// Optional<Book> existing = repository.findById(saved.getId());`,
[BF("Declare repository","Spring Data reads entity and ID type, then creates implementation/proxy.",4,0,["INTERFACE","BookRepository"],["SPRING DATA","build proxy"],["JPA","Book"]),BF("Save","Proxy delegates persistence work to JPA transaction infrastructure.",11,1,["SERVICE","save(book)"],["REPO","persist/merge"],["DB","INSERT/UPDATE"]),BF("Query method","Spring parses method name to form query by title.",5,1,["METHOD","findByTitleContaining"],["JPA","derive query"],["SQL","LIKE pattern"]),BF("Return","Matching rows are mapped to Book objects.",8,2,["DB","matching rows"],["ORM","hydrate"],["LIST","Book objects"])],
BQ("What does JpaRepository<Book, Long> specify?","Entity and ID types","Database URL and password","Two HTTP methods","Return status codes","Generic parameters describe domain entity and key."),
BQ("Why prefer Optional from findById?","Absence is explicit","It guarantees a row exists","It encrypts the entity","It prevents all errors","Optional expresses potentially missing value."),
["Explain repository proxy, derived query and JPQL versus SQL.","Spring Data creates implementation for repository interfaces; names or @Query define query behavior. JPQL uses entities, SQL uses relational schema. Transactions and generated SQL matter."],
"Add repository interface under scanned package. Configure local database. Save a book and find it by ID and title via a service. Inspect SQL. Try absent ID.",
"With schema and DB configured, a book is retrieved; absent ID gives Optional.empty. Verify using SQL in PostgreSQL as well.",
"save is not a promise that a method's surrounding transaction has committed.","https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html","database"),
BT("jpa-context","Persistence context, dirty checking & entity states","Why can changing a field update SQL without calling save?",
"A library assistant keeps a list of books currently being handled. If a librarian changes a book's title on the assistant's desk, the assistant notices and updates the register before finishing. A persistence context manages entity instances and tracks their identity/state. A normal Java object outside the desk is not automatically tracked.",
"BookVault loads Book 42 inside a transaction, renames its title and returns. Hibernate typically detects the changed managed entity at flush and issues an UPDATE; there is no need to manually call save for that managed instance. A detached entity loaded in an earlier closed context is different.",
"States: new/transient (not associated), managed (associated with context), detached (has identity but not managed by current context), removed (scheduled removal). EntityManager persist associates new entity, find resolves managed identity, merge copies detached state to a managed instance and returns it, remove schedules deletion of managed entity. Flush synchronizes pending state with database; commit finalizes transaction if successful.",
"First-level cache is per persistence context, not application-wide cache. Flush may happen before some queries or commit; it is not commit. A failed flush often marks transaction rollback-only; don't continue using it as if healthy. Bulk JPQL updates bypass usual per-entity tracking and can leave stale entities. Be careful with detached updates and optimistic locking.",
`import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
@Service
class RenameService {
  private final BookRepository books;
  RenameService(BookRepository books) { this.books = books; }
  @Transactional
  void rename(long id, String title) {
    Book b = books.findById(id).orElseThrow();
    b.rename(title); // add a validated rename method to Book
    // managed: dirty checking can flush UPDATE later
  }
}`,
[BF("Find","Transaction and context load Book 42 and record original state.",8,0,["DB","title=Old"],["CONTEXT","Book #42"],["STATE","managed"]),BF("Mutate","Java setter/domain operation changes managed entity field.",9,1,["ENTITY","title=New"],["SNAPSHOT","old title"],["DB","may still be Old"]),BF("Flush","ORM detects change and issues UPDATE at synchronization.",10,2,["CONTEXT","dirty"],["SQL","UPDATE books"],["DB","uncommitted New"]),BF("Commit","Transaction commits successfully; after context closes entity may be detached.",10,2,["TX","commit"],["DB","New durable"],["ENTITY","detached later"])],
BQ("Does flush itself commit a transaction?","No","Yes always","Only if it uses GET","It deletes all rows","Flush synchronizes pending changes; commit finalizes."),
BQ("What does EntityManager.merge return?","A managed instance containing copied state","Always the original detached object","A JDBC ResultSet","A boolean","Use returned managed instance rather than assuming input becomes managed."),
["Explain managed/detached/transient state and dirty checking.","Persistence context tracks managed identity and changes. Flush writes SQL; successful commit finalizes. Detached mutations are not automatically tracked; merge copies state."],
"Add a validated rename method to Book. Call public service from another bean in a transaction; inspect SQL before/at commit. Try changing a detached object afterwards.",
"Managed change inside transaction can update DB without explicit save. Detached mutation alone does not. Confirm with SELECT after commit.",
"Calling save everywhere isn't required for managed objects; mutation outside transaction isn't durable automatically.","https://docs.jboss.org/hibernate/orm/6.6/userguide/html_single/Hibernate_User_Guide.html","database"),
BT("jpa-relations","One-to-many, many-to-one, owning side & cascades","How do relationships in Java map to foreign keys?",
"One author can write many books; each edition in this simplified example points to one author. The database stores an author_id foreign key in each book row. In Java you might have Author object with a list of Books and each Book has Author. The map must say which side controls the database relationship.",
"In BookVault, Author Mia has two books. Adding a book means setting book.author to Mia; merely adding to a non-owning mappedBy list may not change the foreign key. A helper method keeps both sides consistent. Use a join table for many-to-many only when the relationship really has no independent business fields.",
"@ManyToOne with @JoinColumn identifies the side holding FK. @OneToMany(mappedBy='author') is inverse and names mapped Java attribute. Cascade means selected entity operations propagate (e.g. PERSIST); orphanRemoval can delete removed dependent children. Choose according to aggregate ownership and constraints, not because convenient. Set both sides in memory for consistency.",
"Relationships aren't free: traversal may issue queries and cascade deletes can remove unexpected data. Prefer explicit fetch plan and DTOs. Collection equals/hashCode helpers and generated IDs require care. A many-to-many relation with attributes such as borrowedAt should become Loan/Enrollment entity rather than hiding it in a join association. Avoid CascadeType.ALL on shared author-like references without understanding deletion.",
`import jakarta.persistence.*;
import java.util.*;
@Entity class Author {
  @Id @GeneratedValue Long id;
  @OneToMany(mappedBy="author", cascade=CascadeType.PERSIST)
  List<Edition> books = new ArrayList<>();
  protected Author() {}
  void add(Edition b) { books.add(b); b.author = this; }
}
@Entity class Edition {
  @Id @GeneratedValue Long id;
  @ManyToOne(fetch=FetchType.LAZY, optional=false)
  @JoinColumn(name="author_id", nullable=false)
  Author author;
  protected Edition() {}
}`,
[BF("Create objects","Author and Edition are distinct Java instances.",3,0,["AUTHOR","Mia"],["EDITION","Book 1"],["RELATION","none"]),BF("Connect both sides","add updates the inverse list and the owning Edition.author.",8,1,["AUTHOR.books","Book 1"],["EDITION.author","Mia"],["FK","pending"]),BF("Persist cascade","Persisting author can cascade persist to its editions under selected mapping.",5,2,["CONTEXT","persist Author"],["CASCADE","PERSIST Edition"],["SQL","INSERT both"]),BF("Foreign key","Edition's owning field determines author_id on insert.",13,2,["AUTHORS","id=10"],["EDITIONS","id=1, author_id=10"],["DB","FK valid"])],
BQ("Which side owns this foreign key mapping?","Edition.author","Author.books mappedBy","Both independently","The DTO","JoinColumn is on Edition.author."),
BQ("Does CascadeType.PERSIST mean delete propagation?","No","Yes always","It creates a join table","It disables constraints","PERSIST propagates persistence operation only."),
["Explain owning side, mappedBy, cascade and orphan removal.","Owner determines relationship SQL. mappedBy marks inverse. Cascades propagate selected operations; orphanRemoval deletes children removed from appropriate owning aggregate associations."],
"Make Author and Edition entities in a separate example package. Add two editions through helper. Persist Author in a transaction, then query edition.author_id. Compare changes if only inverse list was updated.",
"Both editions point to same author FK when owner set. Use schema and FK rules to verify. Do not cascade deletion of shared objects blindly.",
"Cascade and fetch strategy are independent; they solve different problems.","https://jakarta.ee/specifications/persistence/3.1/","relation"),
BT("jpa-fetch","Lazy loading, eager loading and the N+1 problem","Why can reading ten books cause eleven SQL queries?",
"Think of a restaurant with ten orders. The waiter first gets a list of orders, then makes a separate kitchen trip for each order's details. That is one trip plus ten extra trips. Lazy loading delays fetching related objects until needed; eager loading requests data sooner. Neither automatically guarantees the best SQL.",
"BookVault lists 20 books and their authors. Loading books uses one query; accessing each lazy author can trigger many extra SELECTs (some may be reused for shared authors). When a context is closed, accessing an uninitialized proxy can fail. Fetch the required representation intentionally.",
"JPA defines fetch semantics; lazy is often a provider hint, eager a requirement to fetch, not a guarantee of a single joined SQL. Use JPQL fetch join, entity graph, projections or batch fetching as appropriate. DTO projection retrieves fields needed by the API. Inspect SQL count and execution plan. A join fetch on to-many associations can multiply rows and complicate pagination.",
"Don't solve lazy initialization failures by setting everything EAGER or keeping context open indefinitely just to serialize. Define transaction/read boundary, fetch data needed, map DTO there. Avoid collection fetch joins with naive paging; use two-phase query (IDs then fetch details) or suitable projections. Test against realistic data sizes; first-level cache may hide N+1 in tiny tests.",
`// Repository for Edition, assuming Author has a name field.
import org.springframework.data.jpa.repository.*;
import java.util.*;
interface EditionRepository extends JpaRepository<Edition,Long> {
  @Query("select e from Edition e join fetch e.author")
  List<Edition> findWithAuthors();
  @EntityGraph(attributePaths="author")
  List<Edition> findByIdIn(Collection<Long> ids);
}`,
[BF("Load parents","SELECT editions loads parent records; author association may remain uninitialized.",5,0,["SQL #1","SELECT editions"],["EDITION 1","author proxy"],["EDITION N","author proxy"]),BF("Repeated fetch","Accessing distinct author associations may cause extra queries, producing 1+N pattern.",5,1,["EDITION 1","SELECT author 1"],["EDITION 2","SELECT author 2"],["COUNT","1+N potentially"]),BF("Fetch deliberately","Fetch join requests edition plus author in a query.",5,2,["QUERY","join fetch e.author"],["DB","joined rows"],["ORM","author loaded"]),BF("Return DTO","Map only fields required by response, without accidental traversal.",5,2,["CONTEXT","loaded fields"],["MAPPER","edition + author"],["CLIENT","bounded DTO"])],
BQ("Why can lazy access produce N+1?","Separate related lookups per parent","It prevents SQL","All entities are cached forever","It automatically joins every table","Deferred accessing can trigger extra related SELECTs."),
BQ("What does join fetch help control?","Association fetching for a query","Password hashing","Schema migrations","HTTP redirect","A fetch join explicitly requests association data."),
["Explain N+1, lazy/eager and a correct mitigation.","Query parent list then trigger many associated selects. Fetch plan or projection retrieves required data; inspect SQL, map DTO in context and avoid arbitrary eager fetching."],
"Create three editions with different authors; enable SQL logging locally and compare findAll plus author access against findWithAuthors. Count actual statements; explain shared-author variation.",
"Fetch join can reduce the repeated related queries for this relationship; actual count depends on context/cache/mapping. Don't assume every eager query is efficient.",
"LAZY isn't 'never load'; EAGER isn't 'one SQL query'.","https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html","relation")
]},
{title:"Correctness and production data",desc:"Transactions, query boundaries and schema evolution",topics:[
BT("jpa-tx","@Transactional, ACID & rollback in Spring","How do you keep multiple database changes all-or-nothing?",
"Imagine shifting a library book from Available to Borrowed and recording who borrowed it. Doing only half gives confusing records. A transaction groups steps so they succeed together or fail together. Spring's @Transactional asks the transaction infrastructure to manage the boundary around a method call.",
"BookVault's loan creation inserts a Loan and marks a book unavailable. If marking the book fails, the loan must roll back. Wrap the use case in a service transaction; it is not enough to mark each repository write individually.",
"Spring transaction interceptor opens or joins a transaction via transaction manager around eligible proxy invocation. Default REQUIRED joins an existing transaction or starts one. Runtime exceptions and Errors normally trigger rollback; checked exceptions require configured rollback rules when appropriate. Commit flushes pending JPA changes. Transactional boundaries are thread/context dependent and typically do not automatically extend to newly created asynchronous tasks.",
"Self-invocation bypasses ordinary proxy interception. Catching and suppressing an exception can prevent intended rollback or leave a rollback-only transaction. REQUIRES_NEW starts separate transaction and may use extra connection capacity; avoid unnecessary nested transactions. Isolation and locking still matter for concurrent transfers; a transaction alone is not always serializable. Keep network calls outside long DB locks; use outbox for external messaging.",
`import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
@Service
class LoanService {
  private final BookRepository books;
  LoanService(BookRepository books) { this.books = books; }
  @Transactional
  public void borrow(long id) {
    Book b = books.findById(id).orElseThrow();
    b.markBorrowed(); // domain method; availability field from migration
    // loanRepository.save(new Loan(b, authenticatedReader));
    // If runtime exception propagates, DB changes roll back.
  }
}`,
[BF("Enter proxy","Call from controller crosses service proxy; transaction starts or joins.",7,0,["CALLER","borrow(42)"],["PROXY","begin TX"],["DB","transaction open"]),BF("Modify","Read Book and mutate managed state; loan insert belongs to same use case.",9,1,["BOOK","available → borrowed"],["LOAN","insert (concept)"],["TX","pending"]),BF("Success branch","Flush and commit: both changes visible together when successful.",11,2,["DB","book + loan"],["TRANSACTION","COMMIT"],["CLIENT","success"]),BF("Failure branch","If a runtime exception escapes before commit, roll back all participating DB changes.",12,2,["ERROR","runtime failure"],["TRANSACTION","ROLLBACK"],["DB","previous state"])],
BQ("Where is an atomic multi-repository transaction usually declared?","Service use-case boundary","Random DTO","CSS","Each HTTP request always automatically","The service groups related work."),
BQ("Which exception normally triggers default rollback?","A propagating RuntimeException","All caught exceptions always","A successful return","Only JSON strings","Default rules cover unchecked exceptions and Errors."),
["Explain transaction interceptor, rollback rules, propagation and self-invocation.","Proxy applies transaction boundary; REQUIRED joins/starts; unchecked errors normally roll back. A self-call bypasses normal proxy and catching failures changes behavior."],
"Add availability field/method and migration in your local project; create a Loan entity/repository. Trigger an intentional RuntimeException after insert in public borrow. Inspect database after response.",
"Both updates should roll back on failure when transaction truly encloses them; successful case commits. Verify DB state, not just logs.",
"A DB transaction cannot automatically undo emails, external HTTP calls or side effects in other systems.","https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html","database"),
BT("jpa-locks","Concurrency, optimistic locks & database constraints","Can two people borrow the last available book?",
"Two students reach for the final library copy. If each reads 'available' before either marks it borrowed, both may think they succeeded. Concurrency control is an agreement about who may change a record and how conflicts are detected. A transaction is necessary, but not always sufficient.",
"BookVault uses a @Version field on Book. Two requests read version 3. One update sets borrowed and increments to version 4. The other tries to update version 3 and finds no matching row, causing an optimistic locking failure. An alternative is a conditional UPDATE or a pessimistic lock for justified contention.",
"Optimistic locking uses a version attribute in update conditions; conflicts must be handled by rolling back/retrying the entire operation as appropriate or returning conflict. Pessimistic write locking holds suitable database locks until transaction end under DB behavior. A conditional UPDATE ... WHERE available=true and affected row count can atomically claim availability. Unique and check constraints enforce invariant rules under concurrency.",
"Choose based on expected contention and correctness. Retrying with fresh state can be safe only for appropriately designed operations; don't repeat an external charge blindly. Lock rows in consistent order, use bounded retries, and keep transactions short. Isolation levels, phantom predicates, stale reads and deadlocks need database-specific reasoning. A Java synchronized block cannot coordinate multiple app instances.",
`// Inside Book entity (with corresponding migrated columns):
// @Version private Long version;
// @Column(nullable=false) private boolean available = true;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
interface ClaimRepository extends JpaRepository<Book,Long> {
  @Modifying(clearAutomatically=true)
  @Query("update Book b set b.available=false where b.id=:id and b.available=true")
  int claim(@Param("id") long id);
}
// Execute claim inside a service @Transactional method.
// Check returned count == 1, else reject conflict.
// Bulk update bypasses normal version updates: choose one consistent strategy.`,
[BF("Concurrent read","Two transactions observe available=true at version 3.",2,0,["T1","v3 available"],["BOOK","v3"],["T2","v3 available"]),BF("First update","T1's version-checked update succeeds, changes version and commits.",2,1,["T1","WHERE version=3"],["BOOK","v4 borrowed"],["T2","still v3"]),BF("Detect conflict","T2's update from stale version matches zero rows, triggering conflict.",2,2,["T2","WHERE version=3"],["DB","0 matching"],["OUTCOME","rollback"]),BF("Alternative claim","Atomic conditional SQL can return 1 for first claimant, 0 for later claimant.",8,2,["T1","claim → 1"],["BOOK","available=false"],["T2","claim → 0"])],
BQ("What does @Version help detect?","Updates using stale entity versions","Missing Docker image","Expired password","Any possible deadlock automatically","Optimistic locking detects conflicting modifications."),
BQ("Why is synchronized not sufficient across two servers?","Each JVM has its own monitor","It locks the SQL DB globally","It changes isolation level","It prevents any lost update universally","Database coordination is necessary across processes."),
["How would you prevent double borrowing?","Enforce atomic business rule using DB conditional update, optimistic version conflict, or suitable pessimistic locking, with transaction and correct conflict handling."],
"Draw two database sessions. On a disposable local DB run UPDATE books SET available=false WHERE id=42 AND available=true from competing transactions; observe affected-row counts. Compare JPA @Version strategy separately.",
"First successful claim reports one row, subsequent attempt reports zero once state no longer available. With @Version conflicts produce an optimistic-locking failure.",
"Bulk JPQL update bypasses normal version increment/dirty checking; don't casually mix with ordinary entity updates.","https://docs.spring.io/spring-data/jpa/reference/jpa/locking.html","database"),
BT("jpa-production","Pagination, indexes, migrations & connection pooling","How do you keep a growing database healthy?",
"Imagine the library grows from ten books to a million. You wouldn't print every record on one piece of paper. Pagination asks for a small chunk. Indexes are a sorted catalog. Migrations are numbered renovation plans that change the schema safely. A connection pool is a limited set of open desks.",
"BookVault lists books 20 at a time with a stable sort. A migration creates books and unique ISBN. Use Flyway (or another migration tool) to apply tracked schema changes. Configure a pooled DataSource and validate mapping against migrated schema. Real credentials come from environment/secret store.",
"Spring Data Pageable describes page/size/sort. Page usually needs a count query; Slice can avoid total count. Apply an upper limit, stable tie-breaker and keyset pagination when appropriate. HikariCP is commonly auto-configured as pool with JDBC/JPA starters. Migrations run versioned SQL with history (e.g. Flyway V1__create_books.sql); PostgreSQL support may require the matching Flyway PostgreSQL module. Set ddl-auto=validate rather than auto-update for managed schema.",
"Indexes trade write overhead/storage for access paths; use EXPLAIN for actual workload and avoid blindly indexing every column. Query count and pool contention grow under traffic; more connections can overload DB. Plan backward-compatible expand/backfill/contract migrations, review locks, backup and recovery. Never expose database port or credentials broadly. Start with explicit limits and measure.",
`-- src/main/resources/db/migration/V1__create_books.sql
CREATE TABLE books (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  isbn VARCHAR(20) UNIQUE
);
CREATE INDEX books_title_id_idx ON books(title,id);
# application.properties (separate file)
spring.datasource.url=jdbc:postgresql://localhost:5432/bookvault
spring.datasource.username=\${DB_USER}
spring.datasource.password=\${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=validate
# Java service:
# books.findAll(PageRequest.of(0,20,Sort.by("title","id")))`,
[BF("Migrate","Flyway applies versioned SQL to create schema and records migration history.",2,0,["V1 SQL","create books"],["MIGRATION","apply"],["DB","schema exists"]),BF("Connect","Boot configures available DataSource from external settings.",8,1,["APP","DataSource"],["POOL","bounded connections"],["DB","bookvault"]),BF("Page","Request selects a stable 20-row page via order title,id.",13,1,["CLIENT","page=0 size=20"],["REPOSITORY","ordered query"],["DB","bounded rows"]),BF("Measure","Index may help order/filters; measure plan and pool use.",6,2,["SQL PLAN","EXPLAIN"],["INDEX","title,id"],["METRICS","latency, pool wait"])],
BQ("Why use stable sort plus ID?","Deterministic order among equal titles","Always zero queries","Never creates duplicates under every concurrency scenario","Removes DB constraints","A unique tie-breaker gives deterministic ordering."),
BQ("Why avoid ddl-auto=update as production migration strategy?","Changes need reviewed reproducible schema history","Hibernate cannot access SQL","Migrations remove all data","It always creates no tables","Versioned migrations provide predictability and review."),
["Explain pagination, pool, migrations and index tradeoffs.","Bound list sizes and order deterministically, measure indexes, reuse bounded DB connections, and manage reviewed schema evolution independently of entity mapping."],
"Install PostgreSQL locally or use disposable Docker DB in Part 10. Configure Flyway core and DB module with Boot dependency management. Add V1, provide env credentials, use validate. Insert sample books; compare page result and SELECT. Never use a production DB for exercises.",
"Migration creates schema once and subsequent start validates it. GET a bounded page; database rows survive app restart. Actual SQL/plan depends on data.",
"Hibernate doesn't replace migrations, backup policy, constraints or capacity planning.","https://docs.spring.io/spring-boot/3.5/how-to/data-initialization.html","database")
]}
]);
