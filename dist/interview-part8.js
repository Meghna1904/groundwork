iqLessonBank(8,`
@jpa-jdbc
What is JDBC?¦Standard Java API for connecting to relational databases and executing SQL.
What is a JDBC Connection?¦Session-like resource communicating with database and controlling transactions.
What is PreparedStatement?¦SQL statement with bindable parameters, suitable for safe value binding.
What is ResultSet?¦Cursor over query results.
Why use try-with-resources with JDBC?¦Ensure connections, statements and results are closed even on exceptions.
What is a DataSource?¦Factory for connections, often backed by a connection pool.
How does executeQuery differ from executeUpdate?¦Query returns result rows; update returns affected-row count for qualifying statements.
What is auto-commit mode?¦Each SQL statement is committed as its own transaction under JDBC auto-commit rules.
Why avoid building SQL from user input?¦String interpolation can cause injection and incorrect escaping; bind values, whitelist identifiers.
Does close always physically close pooled connection?¦Pool wrapper may return connection to pool instead.
A borrowed connection is not returned. What happens?¦Pool eventually exhausts and new requests wait or fail.
Query returns no rows but code calls getString immediately. What is wrong?¦Call next and check whether a row exists before reading columns.
What is JDBC batch execution?¦Send a set of operations together to reduce overhead where driver supports it.
What is HikariCP?¦A JDBC connection pool implementation commonly used by Boot.
Why configure pool size to DB capacity?¦Too many concurrent DB connections can overload DB instead of improving throughput.
@jpa-orm
What is ORM?¦Object-relational mapping between Java object structures and relational tables/rows.
What is JPA?¦Jakarta Persistence specification defining persistence APIs and mappings.
What is Hibernate ORM?¦An implementation of Jakarta Persistence with additional features.
How does Spring Data JPA differ from Hibernate?¦Spring Data provides repository abstractions; Hibernate implements persistence and executes ORM work.
What is entity mapping?¦Metadata connecting fields/properties and relationships to database columns/tables.
What is EntityManager?¦JPA API supervising persistence context, lifecycle operations and queries.
Does ORM eliminate SQL?¦No; SQL still runs underneath and engineers must understand its behavior.
What is persistence context?¦Unit managing entity identities and changes.
What is impedance mismatch?¦Objects and relational data have different identity, relationship and lifecycle models.
Why inspect generated SQL?¦Find unexpected queries, inefficient joins and actual database behavior.
An ORM query performs poorly although Java code is tiny. How diagnose?¦Look at generated SQL, bind patterns, execution plan, row counts and fetch strategy.
Why might plain JDBC outperform ORM for a simple bulk report?¦Direct SQL can avoid entity hydration and unnecessary bookkeeping.
What is JPQL?¦Query language operating on entities and their mapped attributes.
What is a native query?¦A SQL query sent to database using its dialect/features.
What is Jakarta namespace change?¦Modern Jakarta Persistence imports jakarta.persistence rather than older javax.persistence API packages.
@jpa-entity
What is @Entity?¦Marks a persistent entity class.
What is @Id?¦Identifies the entity's primary key property or field.
What does @GeneratedValue do?¦Configures generation strategy for entity identifier.
Why does JPA expect a no-arg constructor?¦Provider needs supported construction mechanism for managed entities.
What is @Table?¦Overrides or specifies table mapping.
What is @Column?¦Configures column mapping metadata including name and some schema generation characteristics.
What is field access?¦Provider accesses mapped fields directly when mapping uses field access.
How does property access differ?¦Provider accesses persistent JavaBean properties through accessors.
Does @Column(nullable=false) always validate Java input?¦No; mapping/schema constraint is not a replacement for Bean Validation.
Why be careful with equals/hashCode on generated IDs?¦ID may be absent before persist and may change hash behavior in collections.
Two entities share a manually assigned primary key. What can fail?¦Database uniqueness or persistence-context identity consistency.
An entity class includes lazy collections in toString. What trouble?¦Can unintentionally initialize relationships or fail outside context.
What is @Embeddable?¦Reusable value type mapped as part of an owning entity.
What is @EmbeddedId?¦Composite identifier represented by an embeddable object.
Why use optimistic version separate from primary key?¦Entity identity remains stable; version detects concurrent modifications.
@jpa-repo
What is JpaRepository?¦Spring Data JPA repository abstraction adding CRUD, pagination and JPA-related operations.
What is findById return type?¦Optional of entity in standard CrudRepository API.
What is a derived query method?¦Repository method name parsed into query criteria.
What does save do conceptually?¦Delegates persist or merge based on entity-new detection.
When use @Query?¦Specify a JPQL or native query beyond derived-method clarity.
What is @Param?¦Names a method parameter for binding in declared queries.
What is Pageable?¦Pagination/sorting request abstraction.
What is Page versus Slice?¦Page includes total information commonly requiring count; Slice indicates neighboring availability without full total.
Why use projection?¦Return only needed properties instead of hydrating full entities.
Why not assume save instantly commits?¦Flush and transaction completion control actual database timing.
A method named findByTitleTypo fails on startup. Why?¦Derived method references unmapped property.
A bulk update leaves loaded objects stale. What should you consider?¦Flush/clear context appropriately and refresh state; bulk operations can bypass managed entities.
What is Specification?¦Composable predicate abstraction for JPA Criteria queries.
What is a streaming repository result concern?¦Keep resources/transaction open as required and close stream.
What does @Modifying indicate?¦Declared query modifies data rather than returning select results.
@jpa-context
What are JPA entity states?¦New/transient, managed, detached and removed.
What happens on persist?¦Makes a new entity managed and schedules persistence according to provider/transaction.
What is dirty checking?¦Detect changes in managed state and synchronize them during flush.
What is flush?¦Synchronizing persistence-context changes to database statements, not necessarily committing transaction.
What is detach?¦Remove entity from current persistence-context management.
What does merge return?¦Managed instance containing merged state; original detached instance need not become managed.
What is first-level cache?¦Identity map within persistence context.
What is refresh?¦Reload managed state from database, overwriting pending in-memory state as applicable.
Why can find return the same object twice?¦Context maintains identity for a given entity type/identifier.
Why can unexpected SQL run before commit?¦Automatic flush may be required before a query or due to provider behavior.
A managed entity field changes without save. Why is DB updated?¦Dirty checking synchronizes the managed change on flush.
A detached object's property changes after transaction. Does it persist automatically?¦No; reattach/merge or load and update within a suitable context.
What is second-level cache?¦Optional provider-level cache spanning persistence contexts with configured consistency semantics.
When is clearing a persistence context useful?¦Bulk operations or batching to release managed state and avoid stale cached entities.
What is flush mode AUTO?¦Provider synchronizes when necessary for query consistency and transaction completion.
@jpa-relations
What is a foreign key?¦Database constraint referencing key in another or same table.
What is @ManyToOne?¦Mapping where many instances reference one related entity.
How does @OneToMany map a collection?¦One owning or inverse association relates parent to multiple children.
What does mappedBy mean?¦Names relationship property on owning side that controls mapping.
What is @JoinColumn?¦Specifies association column used for join, often a foreign key.
What is cascade?¦Propagates selected entity operations across association.
What is orphanRemoval?¦Removal of child from relationship triggers deletion for applicable ownership mappings.
What does @ManyToMany commonly use?¦A join table containing keys for both sides.
Why update both sides of bidirectional relationships in memory?¦Keep object model coherent; owning side determines persisted relationship.
Why avoid CascadeType.ALL indiscriminately?¦It may propagate deletes or other operations not appropriate to shared entities.
A Loan points at Book and Reader. Where do FKs go?¦Loan table typically holds both referenced IDs.
Deleting a reader unexpectedly removes shared books. What examine?¦Cascade REMOVE, orphanRemoval mapping and domain ownership decisions.
Why model many-to-many association as a separate entity?¦Attach attributes such as date, role or status and control lifecycle.
What is a join fetch?¦Query instructing fetch of an association alongside root entity.
When should foreign-key constraint exist even with ORM relationship?¦To ensure integrity regardless of application write path.
@jpa-fetch
What is lazy loading?¦Defer retrieval of related state until needed, with provider/context constraints.
What is eager fetching?¦Require related association to be loaded as part of obtaining entity, provider chooses SQL.
What is N+1 query problem?¦One root query followed by repeated association queries for N items.
What is LazyInitializationException?¦Hibernate cannot initialize lazy state without appropriate open session/context.
How can JOIN FETCH help?¦Explicitly retrieves selected relationships in query, potentially avoiding repeated selects.
What is an entity graph?¦Defines attributes to fetch for an operation without changing general mapping.
What is batch fetching?¦Retrieve several lazy associations or proxies in one grouped operation.
Why prefer use-case fetch plans?¦Different endpoints need different relationships; global eager loading can overfetch.
Can eager mappings still cause N+1?¦Yes, provider may use multiple selects.
Why not keep transactions open through entire response serialization?¦Longer resource occupancy and unexpected lazy queries complicate performance.
List endpoint loads 100 authors individually after books query. What fix?¦Design fetch join/entity graph/projection and inspect SQL counts.
A fetch join of two large collections returns huge result. Why?¦Multiplication of rows across joins may increase memory and network cost.
What is Hibernate multiple bag fetch restriction?¦Certain simultaneous bag collection fetch joins cannot be represented safely by Hibernate.
Why can pagination with collection fetch join be problematic?¦SQL row limits may not correspond to unique root entities; use two-step or projection design.
What is OSIV?¦Open Session/EntityManager in View pattern retains persistence context during web request; can hide extra queries.
@jpa-tx
What is a transaction?¦A unit of database work with commit or rollback semantics.
What is @Transactional?¦Declares transaction behavior applied by configured Spring transaction infrastructure.
Where should service transactions typically be placed?¦At use-case boundary encompassing related database changes.
When does Spring roll back by default?¦On unchecked exceptions and Errors by default, subject to configuration and context.
What is propagation REQUIRED?¦Join existing transaction or create one if absent.
What is isolation?¦Rules governing visibility and interference between concurrent transactions.
What is readOnly on @Transactional?¦Hint to transaction infrastructure/provider; not universal enforcement against writes.
How does rollback differ from flush?¦Rollback undoes uncommitted transaction effects; flush sends changes to DB.
Why avoid long network calls in DB transactions?¦Hold connections/locks longer and tie availability to remote latency.
Why can caught exceptions lead to surprising commit behavior?¦If failure doesn't propagate or mark rollback, interceptor may see normal return; some transactions become rollback-only.
A service saves book then loan insertion fails. What should happen?¦Both roll back if same transaction and rollback rules apply.
A transaction annotation is on self-called method. What inspect?¦Proxy boundary; self-invocation can bypass transactional interception.
What is REQUIRES_NEW propagation?¦Suspend existing transaction and start independent transaction where supported.
What is UnexpectedRollbackException?¦Outer operation attempts commit after transaction marked rollback-only.
Can database transaction rollback undo an external email?¦No; use designed side-effect coordination such as transactional outbox.
@jpa-locks
What is a lost update?¦One concurrent update overwrites another based on stale state.
What is optimistic locking?¦Detect concurrent modifications, commonly with version predicate; fail conflicting update.
What is pessimistic locking?¦Acquire database lock to coordinate concurrent access before completing work.
What does @Version provide?¦Version metadata used by provider to detect optimistic concurrency conflicts.
What is deadlock?¦Transactions wait cyclically for resources, requiring resolution.
What is isolation level READ COMMITTED?¦Statements read committed data under database-specific snapshot/locking semantics.
What is a unique constraint race?¦Concurrent requests pass pre-check but one insert violates database uniqueness.
What is compare-and-set update?¦Update row only if expected prior state/version matches.
Why not synchronize service method to prevent all DB races?¦Multiple processes and direct DB writers do not share JVM monitor.
Why keep pessimistic locks short?¦Reduce blocking, contention and deadlock exposure.
Two users attempt final available copy. How protect invariant?¦Use conditional atomic update, optimistic version with retry or appropriate row locking and transaction.
A transaction fails optimistic locking. Should retry automatically?¦Only when operation is safe to retry and business logic re-evaluates fresh state.
What is SELECT FOR UPDATE?¦Database query locking selected rows for coordinated modification according to DB semantics.
What is write skew?¦Concurrent transactions update different rows after reading shared invariant, potentially violating it.
What is serializable isolation?¦Ensures committed results equivalent to some serial transaction execution, possibly aborting conflicts.
@jpa-production
Why use database migrations?¦Version-controlled, repeatable schema evolution across environments.
What is Flyway?¦Database migration tool that applies and tracks managed migrations.
Why avoid ddl-auto=update in production?¦Unreviewed automatic changes lack explicit migration control and may not cover intended evolution safely.
What is an index?¦Data structure reducing lookup/order work for some queries at write/storage cost.
What does EXPLAIN show?¦Query execution plan estimates; ANALYZE variant actually runs and measures query.
What is connection pool exhaustion?¦All connections in use; further requests wait or time out.
What is schema validation?¦Check expected mappings against DB schema rather than mutating it.
Why bound result sizes?¦Limit database work, network payload and Java memory.
Why avoid logging SQL bind values indiscriminately?¦They may include sensitive data.
Why test migrations on production-like schemas?¦Expose dialect, data size, constraint and compatibility problems.
A migration adds NOT NULL to existing column with nulls. How plan?¦Add/backfill safely, verify data, enforce constraint in suitable staged migration.
Queries become slow after data grows. What examine?¦Plan, statistics, indexes, cardinality, locks and request patterns.
What is expand-and-contract migration?¦Introduce compatible schema, migrate application/data, then remove obsolete schema after old readers/writers gone.
What is transactional outbox?¦Record event atomically alongside business data, then relay with retry/deduplication.
What is migration checksum validation?¦Detect applied versioned migrations whose content changed unexpectedly.
`);
