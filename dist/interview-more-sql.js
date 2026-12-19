iqExpand(2,"highest",`
sql-relations¦What is a candidate key?¦A minimal set of attributes uniquely identifying a row. A table may have several candidate keys; one can be selected as its primary key.
sql-relations¦What differentiates a primary key and a UNIQUE constraint?¦Both enforce uniqueness; a primary key also requires non-null columns and identifies the table's designated key. Null behavior differs by database and unique-constraint options.
sql-relations¦What is referential integrity?¦Foreign keys ensure referenced values exist or satisfy permitted null behavior. Actions on referenced rows may reject, cascade or modify dependent values.
sql-types¦What distinguishes VARCHAR and CHAR?¦VARCHAR stores varying-length text up to its limit; CHAR is fixed-length and often padded. Exact storage/comparison behavior depends on the database.
sql-types¦Why use NUMERIC rather than FLOAT for monetary amounts?¦NUMERIC supports exact decimal values to its defined precision and scale, whereas floating-point approximations can introduce rounding discrepancies.
sql-types¦What does NOT NULL actually enforce?¦It disallows SQL NULL in the column. It does not prohibit empty strings, zero or invalid domain values; use additional constraints.
sql-crud¦What is the difference between DDL and DML?¦DDL defines or changes database structures such as tables. DML retrieves or modifies rows using statements such as INSERT, UPDATE and DELETE; terminology for SELECT varies.
sql-crud¦What happens when UPDATE has no WHERE clause?¦It applies to all qualifying table rows, usually all rows. Use a transaction and verify the selection before executing broad updates.
sql-select¦Why are WHERE and ORDER BY separate clauses?¦WHERE filters rows according to a condition; ORDER BY defines result order. Without ORDER BY, row order is not guaranteed.
sql-select¦How can you SELECT only unique combinations of two columns?¦SELECT DISTINCT col1, col2 FROM t; removes duplicate result pairs, not independently duplicate values in each column.
sql-aggregate¦What is the difference between COUNT(*) and COUNT(column)?¦COUNT(*) counts input rows; COUNT(column) counts non-null values of that expression, which matters after outer joins.
sql-aggregate¦How does AVG handle NULL values?¦AVG ignores NULL inputs and returns NULL if no non-null values exist. Treating missing values as zero changes the business meaning.
sql-joins¦What is a self join?¦A table is joined to itself using distinct aliases, useful for comparing rows or representing employee-manager relationships.
sql-subquery¦Explain UNION versus UNION ALL.¦UNION eliminates duplicate rows across compatible query results. UNION ALL retains duplicates and typically avoids duplicate-elimination work.
sql-subquery¦What is the difference between a correlated and uncorrelated subquery?¦Correlated subqueries refer to outer-row values. Uncorrelated subqueries are independent. An optimizer may transform either; correlation does not mandate a physical nested loop.
sql-windows¦How does a window aggregate differ from an ordinary GROUP BY result?¦A window aggregate calculates over related rows while preserving their individual identities. GROUP BY normally collapses each group into a resulting row.
sql-normalize¦What are insertion, update and deletion anomalies?¦Duplicated facts can force unrelated data entry, require synchronized updates or disappear when another fact is deleted. Normalization separates independent facts.
sql-indexes¦What is the cost of adding an index?¦Indexes consume storage and add write/maintenance work. They can speed suitable reads and constraints; evaluate using actual workload and execution plans.
sql-acid¦What does rollback do?¦It cancels uncommitted transactional changes and releases transaction resources. It does not generally undo an already committed transaction or external side effects.
sql-isolation¦What is a dirty read?¦Reading another transaction's uncommitted changes. If that transaction rolls back, the reader observed a value that never became committed.
`);
iqExpand(2,"common",`
sql-relations¦Can a foreign key reference a non-primary-key column?¦It can reference an appropriate unique candidate key supported by the database, not arbitrary duplicate values.
sql-relations¦How do you represent a many-to-many relationship?¦Create a junction table with foreign keys to both entities and a key or uniqueness constraint on their combination, plus relationship attributes if needed.
sql-types¦Why name a constraint explicitly?¦Meaningful constraint names clarify error messages, migration operations and debugging; the enforcement rule does not depend on the name.
sql-types¦What is a DEFAULT value used for?¦It supplies a value when insertion omits a column or explicitly requests DEFAULT. An explicit NULL is not generally replaced by the default.
sql-crud¦Why specify target columns in an INSERT statement?¦It makes the mapping explicit, supports omitted defaults and reduces breakage when table column order or schema changes.
sql-select¦What is SQL's three-valued logic?¦Predicates can evaluate true, false or unknown. WHERE keeps only rows where the condition is true, and NULL often produces unknown.
sql-select¦What does BETWEEN do?¦BETWEEN a AND b tests inclusive endpoints in ordinary comparisons. NULL may yield unknown; date-time endpoint choices require care.
sql-select¦How do you implement case-insensitive pattern matching in PostgreSQL?¦ILIKE performs case-insensitive matching under applicable collation behavior. LIKE uses percent for any sequence and underscore for one character.
sql-aggregate¦What is conditional aggregation?¦Use an aggregate over a CASE expression or PostgreSQL FILTER clause, e.g. COUNT(*) FILTER (WHERE status='paid'), to summarize subsets in a group.
sql-joins¦What is a Cartesian product?¦CROSS JOIN yields every pair of left and right rows: m times n combinations. An accidental missing predicate can produce the same expansion.
sql-subquery¦What is an EXISTS predicate?¦It tests whether a subquery returns at least one row. Selected column values do not matter for the ordinary existence test.
sql-cte¦When should you use WITH to define a CTE?¦Use a named intermediate query to improve readability, recursion or deliberate optimization behavior. Materialization and inlining vary by database and version.
sql-windows¦Can a window function be used directly in WHERE?¦Generally no, because WHERE precedes window evaluation. Use an outer query or CTE to filter calculated window results.
sql-normalize¦What is a functional dependency?¦X determines Y when rows with the same X values must have the same Y values. It describes a business rule, not just an observed sample.
sql-indexes¦How does a composite index differ from separate single-column indexes?¦A composite index orders keys together, supporting certain combined filters/orderings. Separate indexes may be combined but do not inherently supply that composite order.
sql-explain¦What is a sequential scan?¦It reads table rows/pages directly rather than locating them through an index. It can be efficient when much of the table is needed.
sql-acid¦What is autocommit?¦A client typically runs each statement in its own transaction unless an explicit transaction is begun. A multi-step operation needs a defined transaction boundary.
sql-isolation¦What is a non-repeatable read?¦A transaction reads a row twice and observes different committed values because another transaction modified it between reads, when the isolation mode permits.
sql-locks¦What is a row-level lock?¦It constrains conflicting operations on specific rows rather than necessarily locking an entire table. Locks and visibility semantics depend on the operation and database.
sql-practical¦Why pool database connections?¦Established connections can be reused to reduce connection setup and bound concurrency. A pool must be sized and monitored; leaked connections exhaust it.
`);
iqExpand(2,"medium",`
sql-relations¦When would you use a composite primary key?¦When the business identity is naturally a combination, such as order_id and line_number. Consider key width, references and whether an alternate surrogate is useful.
sql-types¦How do SQL DATE, TIMESTAMP and TIMESTAMP WITH TIME ZONE differ in PostgreSQL?¦DATE stores a calendar date. Timestamp without zone stores a local date-time. timestamptz represents an instant rendered in the session time zone.
sql-crud¦What does INSERT RETURNING provide in PostgreSQL?¦It returns values from inserted rows, such as generated identifiers, without requiring a separate lookup that could be ambiguous under concurrency.
sql-select¦How should null sorting be specified explicitly?¦Use ORDER BY column NULLS FIRST or NULLS LAST in PostgreSQL. A deterministic tie-breaker is necessary when several rows compare equally.
sql-aggregate¦Why can't SELECT name, COUNT(*) FROM t work without grouping name?¦The aggregate produces a single group; an arbitrary name within it has no defined value. Group name or otherwise specify an aggregation.
sql-aggregate¦What is GROUPING SETS used for?¦It calculates aggregates across multiple grouping combinations in one query, such as per-category and grand-total results; ROLLUP/CUBE express common patterns.
sql-joins¦How does a semi-join differ from an inner join?¦A semi-join returns matching left rows once per left occurrence regardless of matching right multiplicity; EXISTS expresses this logic.
sql-subquery¦How does INTERSECT differ from INNER JOIN?¦INTERSECT returns common result rows from compatible expressions, usually deduplicated. INNER JOIN pairs rows using a condition and can return columns from both relations.
sql-cte¦What stops a recursive CTE?¦The recursive term must stop generating new qualifying rows, or use suitable cycle safeguards. UNION can eliminate duplicates; UNION ALL may repeat them.
sql-windows¦What is the meaning of PARTITION BY in a window expression?¦It splits the query rows into independent logical groups for window computation while preserving individual result rows.
sql-windows¦What is a window frame?¦It identifies the subset of the current partition considered by frame-sensitive functions, based on ROWS, RANGE or GROUPS boundaries around the current row.
sql-normalize¦Explain partial and transitive dependencies in normalization.¦Partial dependencies on part of a composite key violate 2NF; certain transitive non-key dependencies violate 3NF. Decompose based on actual functional dependencies.
sql-indexes¦Can an index speed ORDER BY even when the query has no WHERE clause?¦A compatible ordered index may produce the needed order without a separate sort. The planner weighs traversal costs and table access against a scan plus sort.
sql-indexes¦What is an expression index?¦It indexes a computed expression rather than just a raw column, e.g. lower(email). Queries must use compatible expressions and the index must justify maintenance costs.
sql-explain¦What are estimated rows versus actual rows in EXPLAIN ANALYZE?¦Estimated rows are planner cardinality predictions; actual rows reflect runtime execution per loop. Large errors can produce poor join or scan decisions.
sql-explain¦What is a hash join?¦It typically builds a hash table from one input by join keys and probes with the other, useful for equality joins. Memory limits and skew affect cost.
sql-acid¦What is a SAVEPOINT?¦It marks a position within a transaction, allowing rollback of subsequent changes while retaining earlier transactional work if permitted.
sql-isolation¦What is a phantom read?¦Re-running a predicate query may return a changed set of matching rows because of concurrent inserts/deletes or updates under insufficient isolation.
sql-locks¦What is optimistic concurrency control?¦Perform operations assuming conflicts are uncommon and validate at update or commit, often via a version predicate. On conflict, retry or report failure.
sql-practical¦Why can migration scripts fail on a live large table even if tested locally?¦Production scale, long-running transactions, locks, disk growth and old application versions differ. Plan compatible changes, timeouts and monitoring.
`);
iqExpand(2,"underrated",`
sql-relations¦Why not put comma-separated foreign-key IDs into one text column?¦It undermines referential integrity and querying, creates parsing issues and prevents simple constraints. Use a relation with one association per row.
sql-types¦Why is NULL not equal to the empty string?¦NULL means missing or unknown; empty string is a known value with length zero. Standard comparisons to NULL yield unknown; database-specific exceptions exist.
sql-types¦Why can unique users still have multiple NULL email addresses?¦Many SQL uniqueness constraints treat NULL values as distinct by default. PostgreSQL supports NULLS NOT DISTINCT when the intended rule differs.
sql-crud¦How do bound query parameters help prevent SQL injection?¦They separate values from SQL syntax. They do not substitute arbitrary identifiers or clauses; dynamic identifiers require validated allowlists or proper identifier construction.
sql-crud¦What makes an affected-row count useful in an update?¦It indicates how many rows the predicate matched/updated under database semantics. For versioned updates, zero may indicate a conflict or absent row.
sql-select¦Why is LIMIT 10 without ORDER BY unreliable for pages?¦The database can choose different execution orders. Specify a stable unique ordering; otherwise overlapping or missing rows can appear across requests.
sql-select¦Why might LIKE with a leading wildcard be slow?¦A pattern such as %abc usually cannot use a simple B-tree prefix range. Consider appropriate full-text or trigram indexes after measuring.
sql-aggregate¦Why does SUM(amount) return NULL for no matching rows?¦SQL aggregate rules typically return NULL for empty inputs except COUNT. Use COALESCE(SUM(amount),0) only when zero is the intended business meaning.
sql-joins¦Why can SELECT DISTINCT hide a defective join without fixing it?¦Deduplication removes identical output rows, but the relationship may still generate spurious combinations or inflated aggregates. Correct the join predicate and grain.
sql-subquery¦Why is NOT IN dangerous when a subquery may return NULL?¦A comparison against NULL can produce unknown and exclude rows unexpectedly. NOT EXISTS with an appropriate correlation is usually clearer for anti-matching.
sql-cte¦Why is a CTE not necessarily a performance optimization?¦It is a logical query construct. The optimizer may inline or materialize it based on rules; inspect the plan rather than assuming faster execution.
sql-windows¦Why specify a tie-breaker for ROW_NUMBER?¦Without a total ordering, rows with equal sort keys may receive arbitrary relative row numbers. Add a stable unique key for reproducibility.
sql-normalize¦Why can an email address be a poor permanent primary key?¦Emails can change, vary in normalization and sometimes be reused. A stable surrogate key with a separate domain uniqueness rule may be simpler.
sql-indexes¦Does an index on every column improve overall performance?¦No. It increases storage and write amplification and may not help combined predicates. Remove unused redundant indexes after measuring workload impact.
sql-explain¦Why are EXPLAIN cost units not milliseconds?¦They are relative planner estimates based on configured cost parameters. Actual timing requires measurement; costs compare candidate plans in the same context.
sql-acid¦Why is a database commit not equivalent to sending an email?¦The database transaction does not atomically commit an external email system. Use patterns like an outbox and retry-safe delivery to coordinate side effects.
sql-isolation¦Why can transactions still need retries at strong isolation?¦Serializable execution may abort a transaction when concurrent behavior would violate serializability. Retry the entire transaction with bounded policy.
sql-locks¦Why should transactions avoid waiting for user input?¦Long transactions retain locks, snapshots and pooled connections, increasing blocking and cleanup pressure. Keep transactional work short and deliberate.
sql-practical¦Why does increasing a connection pool indefinitely hurt throughput?¦It can overload database CPU, memory and locks, causing more queueing and context switching. Size pools against measured concurrency and database capacity.
sql-practical¦Why should migration history live in source control?¦It provides reproducibility, ordering, review and consistent upgrades across environments; do not silently edit already-applied migration history.
`);
iqExpand(2,"unique",`
sql-relations¦Design tables for students enrolling in courses with grades.¦Use student and course tables with primary keys; enrollment references both and stores grade, with a composite key or unique student-course constraint.
sql-types¦A product price must be positive, known and expressed in cents. What constraints do you choose?¦Use an integer minor-unit amount with NOT NULL and CHECK(price_cents > 0), plus a currency model if supporting multiple currencies.
sql-crud¦You accidentally update all users inside an uncommitted transaction. What next?¦Roll back before committing, verify restored state, inspect the intended predicate in a SELECT, and retry only the correct update.
sql-select¦How would you find orders made in December 2026 using a timestamp range?¦Use created_at >= start of 2026-12-01 and created_at < start of 2027-01-01 in the intended time zone, avoiding end-of-day precision bugs.
sql-select¦How do you retrieve the next ten orders after (created_at,id) without OFFSET?¦Use a lexicographic predicate on the same ordered unique pair, e.g. (created_at,id) > ($1,$2), then ORDER BY created_at,id LIMIT 10.
sql-aggregate¦Find customers with at least three paid orders.¦Filter orders to paid status, group by customer_id and use HAVING COUNT(*) >= 3; join customer details afterward if needed.
sql-aggregate¦How do you calculate the percentage of paid orders safely?¦Divide a decimal paid count by NULLIF(COUNT(*),0), multiply by 100, and decide explicitly how an empty dataset should be represented.
sql-joins¦Find orders whose customer record is missing in an imported unconstrained staging table.¦LEFT JOIN staging_orders to customers on customer_id and filter absent customer primary keys. Investigate invalid references before loading constrained tables.
sql-subquery¦How do you find products never purchased without falling into the NULL trap?¦SELECT from products with NOT EXISTS (SELECT 1 FROM order_items WHERE product_id = products.id). Index the correlation key as appropriate.
sql-cte¦An employee hierarchy may contain cycles. How would you protect a recursive query?¦Track visited employee IDs in the recursion path, avoid revisiting them, or use a supported CYCLE clause; enforce integrity where possible.
sql-windows¦How do you get the most recent order per customer while preserving full row data?¦Use ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC,id DESC) in a CTE and select rows numbered one.
sql-windows¦How do you compare a day's sales with the previous available day?¦Aggregate one row per day, then use LAG(total) OVER (ORDER BY day). Generate missing calendar days first if zero-sales days matter.
sql-normalize¦A table repeats product name and current price for every order. Which facts should be separate?¦Keep current product attributes on product, but store historical purchased price on the order line. Historical snapshots are not redundant current facts.
sql-indexes¦A query filters status and orders by created_at. What index might help?¦An index on (status,created_at) can support equality on status and ordered range retrieval. Check selectivity, LIMIT and plan before adding it.
sql-explain¦A plan estimates ten rows but returns a million. How would you investigate?¦Check statistics freshness, data skew and correlated columns. Consider ANALYZE, extended statistics where supported, schema/query changes and actual plan comparisons.
sql-acid¦A transfer debits one account and crashes before crediting the other. How should the database operation be structured?¦Put both changes and invariant checks in one transaction. Commit only after both succeed; use locking or atomic predicates to handle concurrent transfers.
sql-isolation¦Two users reserve the last seat at the same time. How do you avoid overselling?¦Use a unique reservation constraint or atomic conditional update in a transaction; handle conflicts and verify affected rows before confirming success.
sql-locks¦Two transfer transactions deadlock on account rows. How do you reduce recurrence?¦Lock accounts in a stable order and keep transactions short. Handle database deadlock errors by rolling back and retrying the whole operation responsibly.
sql-practical¦A short-code generator hits a UNIQUE constraint despite checking first. Why?¦Concurrent transactions can both pass the precheck. Let the database enforce uniqueness and retry generation or handle conflict with a defined policy.
sql-practical¦You need to add a mandatory field without breaking an old application instance. How do you deploy?¦Add a compatible nullable/defaulted column, deploy dual-compatible code, backfill and validate, then enforce NOT NULL once all writers populate it.
`);
iqExpand(2,"new",`
sql-relations¦What is a PostgreSQL identity column?¦GENERATED ... AS IDENTITY uses an associated sequence for generated values. It does not automatically imply uniqueness; declare a primary key or unique constraint.
sql-types¦What does a stored generated column do?¦The database derives its value from an allowed expression when rows are written, avoiding manual synchronization of that computed fact.
sql-types¦How does PostgreSQL JSONB indexing differ from parsing arbitrary text JSON?¦JSONB stores a decomposed representation supporting operators and suitable GIN indexes. Text content alone generally needs parsing and lacks those native index semantics.
sql-crud¦What is the purpose of SQL MERGE?¦It conditionally inserts, updates or deletes target rows based on source matching rules. Check database/version support and concurrent behavior; it is not equivalent to all UPSERT guarantees.
sql-select¦What is a lateral join useful for?¦A LATERAL subquery can refer to preceding FROM items, enabling per-parent computations such as a limited ordered list of related rows.
sql-aggregate¦What is PostgreSQL's aggregate FILTER clause?¦It restricts the input rows for a specific aggregate without filtering all other aggregates in the same group.
sql-joins¦How can a materialized view differ from an ordinary view?¦A normal view represents a stored query evaluated when used; a materialized view stores query results that need refreshing and can have their own indexes.
sql-subquery¦What is an array ANY predicate in PostgreSQL?¦value = ANY(array_expression) tests whether an element comparison is true, subject to NULL/empty-array semantics; it can represent a bound list.
sql-cte¦What does WITH RECURSIVE enable beyond simple hierarchy traversal?¦It iteratively evaluates an anchor and recursive term, supporting paths, graph reachability and generated sequences with explicit termination logic.
sql-windows¦What is NTILE useful for?¦It assigns rows ordered within a partition into a requested number of buckets with sizes as balanced as possible, useful for approximate quantile grouping.
sql-normalize¦What is range partitioning?¦It divides a logical table into partitions by value ranges, such as monthly timestamps. Pruning can skip irrelevant partitions and simplify lifecycle management.
sql-indexes¦What is a BRIN index useful for?¦Block range indexes summarize values for groups of physical blocks. They can help huge tables with naturally correlated physical ordering while remaining compact.
sql-indexes¦Why might a PostgreSQL index-only scan still visit the heap?¦Indexes do not always prove row visibility for a snapshot. The visibility map can eliminate heap checks for all-visible pages; other pages require verification.
sql-indexes¦What does a GIN index support?¦GIN stores inverted associations from components to rows, useful for selected JSONB, arrays and full-text search operators. Check operator classes and write costs.
sql-explain¦What are extended statistics in PostgreSQL?¦They capture selected relationships among columns, such as dependencies or multivariate distinctness, helping estimate correlated predicates more accurately.
sql-acid¦What is an inbox pattern for event consumers?¦Record processed event identifiers with unique constraints and apply local business effects in the same transaction, making duplicate delivery safe under the defined contract.
sql-isolation¦What is a database snapshot in logical replication?¦Initial copy and change streaming establish a consistent starting point and then apply applicable committed changes, subject to replication configuration.
sql-locks¦What is an advisory lock?¦An application-defined lock keyed by values rather than automatic row conflicts. All participants must honor the protocol; session and transaction scopes differ.
sql-practical¦What is PgBouncer transaction pooling?¦It shares server connections across client transactions, returning them to the pool afterward. Session-scoped state and prepared-statement compatibility require configuration awareness.
sql-practical¦What is change data capture (CDC)?¦It captures changes from database logs or other mechanisms and publishes them to downstream consumers. Plan ordering, duplicates, schema evolution and recovery.
`);
