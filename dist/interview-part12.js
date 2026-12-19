iqLessonBank(12,`
@dsa-complexity
How do you determine an algorithm's time complexity from its loops?¦Count how many times the relevant operations execute as input grows; sequential loops add and nested loops depend on their actual bounds.
Why is binary search logarithmic in input length?¦Each comparison discards about half the remaining candidates; after k reductions roughly n/2^k remain.
What is auxiliary space in an algorithm?¦Extra memory used beyond the input and typically the required output, including temporary structures and recursion frames.
How many comparisons does enumerating all distinct unordered pairs require?¦n(n−1)/2, which grows as Θ(n²). Use long arithmetic when computing large counts.
How does amortized cost differ from worst-case cost per operation?¦Amortized cost averages the total over an operation sequence; a single operation can still be expensive.
What is the difference between Big O and Big Theta?¦Big O is an asymptotic upper bound; Theta gives both upper and lower bounds of the same growth order.
What happens to Θ(n²) work when input size doubles?¦For large n it grows by roughly four times, assuming the same dominant operation and workload.
When is an O(n) solution preferable to an O(log n) solution?¦A linear operation may be cheaper for small data or when the logarithmic approach requires preprocessing; compare full workload and constants.
Why must recursive calls count toward space complexity?¦Each live call holds frame data until returning, so maximum simultaneous depth adds memory.
How do you analyze a loop where i starts at 1 and multiplies by 3?¦After k iterations i=3^k, so reaching n takes Θ(log n) iterations.
How would you choose between repeated scanning and a precomputed lookup?¦Compare build cost, query count, update cost, memory, and latency. Many static queries may repay preprocessing.
Why can measuring one small input mislead your Big O analysis?¦Constant factors, runtime warm-up, caching and allocation can dominate at small scale; theoretical growth and benchmark both matter.
What is output-sensitive runtime?¦Runtime expressed in terms of input size and amount of produced output, useful for enumeration tasks.
What does pseudo-polynomial complexity mean in subset sum?¦O(nT) depends on target magnitudes T, not just the bit length of numbers, so it can be exponential in the encoded input length.
How should Java microbenchmarks avoid JVM warm-up bias?¦Use a tool such as JMH, with warm-up, forks, representative inputs and prevention of dead-code elimination; do not infer asymptotic cost from a single run.
@dsa-arrays-hash
How can a hash map solve unsorted Two Sum in one pass?¦For each x, check whether target−x appeared earlier, then store x and its index. Expected O(n) time and O(n) auxiliary space.¦What if the input is sorted?¦Use two pointers for O(n) time and O(1) auxiliary space if returning current indices is sufficient.
Why use an array prefix sum rather than repeatedly adding a range?¦Preprocessing takes O(n) time and storage, then each static range sum takes O(1) by subtraction.
How do you find a duplicate in an unsorted array with a hash set?¦Insert each value; if insertion fails because it already exists, a duplicate has been found. Expected O(n) time.
Why must Two Sum look up its complement before inserting current index?¦It avoids accidentally pairing an element with itself, including when target is twice its value.
How do you count occurrences of values during a scan?¦Use a HashMap and increment with getOrDefault or merge; when domain is small and dense, indexed counts may be simpler.
What formula returns the sum of inclusive indices l through r using a leading-zero prefix array?¦prefix[r+1]−prefix[l].
How can prefix sums count subarrays equal to a target even with negative values?¦At current prefix p, add the count of earlier p−target prefixes to the answer, then increment p's count.
What extra memory does a prefix sum array require?¦O(n) entries; it avoids repeated query computation but must be rebuilt or otherwise maintained after updates.
When should you prefer a frequency array over a map?¦When the key range is small, known and dense enough to allocate, enabling direct indexing.
How do Java int overflow and subtraction affect Two Sum?¦Computing target−x in int can wrap and match the wrong value. Widen the arithmetic and check range or use long keys.
Why is Java char iteration insufficient for some text algorithms?¦A char is a UTF-16 code unit; supplementary characters use two units. Use code points when the problem defines characters that way.
How can two arrays with duplicates be compared as multisets?¦Count occurrences from one and subtract occurrences from the other, ensuring all counts and lengths match.
Why can prefix-sum frequency maps require a count for prefix zero before the scan?¦Subarrays starting at index zero use the empty prefix; initialize its count to one.
What if a hash-based algorithm's key is a mutable object?¦Mutating fields used by equals or hashCode after insertion may make lookups fail. Prefer stable keys.
Which data structure improves repeated range-sum queries when point updates are frequent?¦Fenwick trees or segment trees support logarithmic updates and queries, unlike a static prefix sum.
@dsa-pointers-window
When can two pointers find a pair in sorted data?¦Monotonic order allows ruling out one boundary based on whether the current sum is below or above target.
What distinguishes sliding window from general two pointers?¦A sliding window maintains information about a contiguous interval; two pointers also solve noncontiguous pair and partition problems.
How does a fixed-size window avoid recomputing the sum each time?¦Subtract the item leaving on the left and add the new item on the right.
Why does a standard minimum-positive-sum sliding window fail on arbitrary negative numbers?¦Adding or removing an item may change the sum in the wrong direction; the monotonic reasoning no longer holds.
How do you shrink a sliding window for longest substring without repeats?¦Advance left until the repeated character no longer violates the constraint, updating counts or last-seen positions.
What is the time complexity of a window whose boundaries each move forward at most n times?¦O(n), assuming updates to window state take constant or expected constant work.
How can you remove duplicates from a sorted array in place?¦Use a read pointer to inspect items and a write pointer to place each newly distinct value into the retained prefix.
How does the last-seen index method avoid moving a substring's left boundary backward?¦Set left=max(left,lastSeen[c]+1) before updating lastSeen[c].
What data structure tracks maximum of each fixed-size window in linear time?¦A monotonic deque stores candidate indices in decreasing value order, expiring indices outside the window.
Why are index-based window boundaries often safer than storing values?¦Indices distinguish duplicates, reveal window length and specify exactly which entries expire.
How do you reason about a sliding-window invariant?¦State what information represents the current interval and which constraint must hold before recording an answer.
Can a window solve a subsequence problem directly?¦Not generally: windows are contiguous, while subsequences may skip positions.
How would you handle a window containing counts of several required characters?¦Track deficits or satisfied requirements, expand until all are met, then shrink while valid to test shorter windows.
How does monotonicity help decide whether a variable-size window is valid?¦When boundary movement changes feasibility predictably, discarded candidates cannot become necessary later; otherwise choose a different pattern.
Why is a monotonic deque O(n) even though one insertion can remove many items?¦Each index enters once and is removed at most once, so total operations are linear.
@dsa-search-sort
What must be true before binary search can be applied?¦The search domain must be ordered or have a monotonic predicate so a comparison can safely eliminate part of it.
How do merge sort and quicksort differ on worst-case time?¦Merge sort is O(n log n); ordinary quicksort can be O(n²) with poor pivots, though expected time is O(n log n) with suitable randomization.
Why use low+(high−low)/2 to choose the middle array index?¦It avoids overflow from low+high under nonnegative valid index bounds.
What is a stable sorting algorithm?¦Equal-key elements preserve their original relative order.
What is a binary-search lower bound?¦The first position whose value is at least a target; if no such element exists, return n.
How do closed and half-open binary search intervals differ?¦Closed [lo,hi] includes both endpoints; half-open [lo,hi) excludes hi. Invariants and termination updates must match the representation.
Why is comparison sorting bounded below by Ω(n log n) in the general worst case?¦A decision tree must distinguish n! possible permutations; its height is at least log₂(n!).
When is counting sort useful?¦For integer keys in a small known range, its O(n+k) time and storage for range k can beat comparison sorting.
How can you find the minimum feasible answer using binary search?¦Define a monotone false-to-true feasibility predicate, then locate its first true point over a bounded domain.
Why do many sorting implementations use an insertion-sort cutoff?¦For small nearly sorted runs, insertion sort has low overhead and good locality.
How can duplicates cause nontermination in incorrectly written binary search?¦If an update leaves the same interval when mid equals a boundary, no progress occurs. Choose updates that strictly shrink it.
What does the merge step of merge sort maintain?¦The output prefix is sorted and contains the smallest consumed items from the two ordered runs.
Why use Integer.compare(a,b) rather than a−b in a comparator?¦Subtracting extreme ints can overflow and violate comparison order.
What can go wrong when applying binary search on floating-point values?¦Rounding may make mid equal an endpoint; use a precision tolerance or bounded iterations and reason about numerical error.
How does randomized pivot selection reduce quicksort's risk?¦It makes consistently unbalanced partitions unlikely independently of a fixed adversarial input order, while worst-case remains possible.
@dsa-linear
What is the distinction between a stack and a queue in algorithms?¦Stack is last-in-first-out; queue is first-in-first-out. The order determines which pending item is processed next.
How do you reverse a singly linked list iteratively?¦Save curr.next, redirect curr.next toward prev, then advance prev and curr; return prev after curr becomes null.
What is the purpose of slow and fast pointers in cycle detection?¦They move at different speeds, so in a finite cycle the fast pointer eventually meets slow; null proves absence of a cycle.
Why choose ArrayDeque rather than legacy Stack for stack algorithms in Java?¦It provides efficient deque operations and is generally preferred when synchronization is unnecessary; null entries are forbidden.
How do you implement a queue using two stacks?¦Push to an input stack; when output is empty, transfer all input to output, reversing order. Pop from output.
Why is reversing a singly linked list unsafe without first saving next?¦Changing curr.next can disconnect the remaining unprocessed suffix and lose access to it.
How does bracket validation use a stack?¦Push each opener; on closer, require matching top and pop it. End with an empty stack.
Which operations does a circular-array queue need to handle correctly?¦Enqueue, dequeue, wraparound and full/empty distinction using size or a reserved slot.
What is a monotonic stack?¦A stack whose stored keys maintain monotone order, allowing new items to resolve previous candidates.
How can you find the middle of a linked list in one traversal?¦Advance slow by one and fast by two; when fast reaches the end, slow is at a middle node.
What is the amortized cost per item for two-stack queue operations?¦O(1) amortized because each item is pushed into input, transferred once and popped once.¦Can a particular dequeue still cost O(n)?¦Yes, when it transfers all items from input to an empty output stack.
Why can ArrayList.remove(0) make BFS inefficient?¦Removing the first element shifts later entries, turning repeated dequeues into potentially quadratic work.
How can Floyd's cycle algorithm find the entry to the cycle?¦After a meeting, reset one pointer to head and move both one step until they meet at the entry.
What is an intrusive linked list trade-off?¦Embedding links in stored objects can eliminate wrapper allocations but couples object representation to membership and complicates ownership.
Why are contiguous primitive arrays often faster than linked nodes despite similar Big O?¦Spatial locality, fewer allocations and less pointer chasing can improve cache behavior and reduce overhead.
@dsa-recursion
What is a base case in recursive problem solving?¦A condition that returns directly and stops recursion, such as reaching an empty input.
How do recursion and backtracking differ?¦Recursion calls a smaller subproblem; backtracking explores choices, restores state and tries alternatives after each branch.
Why must a recursive call make progress toward a base case?¦Otherwise it can recurse indefinitely until stack exhaustion.
How do you generate all subsets of n distinct values?¦At every index, branch on include or exclude; copy the path at depth n. There are 2^n subsets.
Why do you copy a mutable path before adding it to backtracking results?¦Later add/remove operations would mutate the same referenced list, corrupting stored answers.
How does a recursion tree help estimate time?¦Count branches, depth, nodes and local work at each call; include output construction.
What is pruning in backtracking?¦Skipping branches that cannot lead to a valid or better solution, using a proven condition.¦Can a negative remaining sum always be pruned?¦Only when future choices cannot increase the remaining target, such as when all candidates are positive.
Why should recursion on a large linked list or skewed tree be used cautiously in Java?¦Java does not guarantee tail-call elimination, so depth may exceed the thread's stack limit.
How do you avoid duplicate permutations when the input contains repeated values?¦Sort values and skip choosing an equal unused predecessor at the same recursion level, or use counts of distinct values.
How does memoization change repeated recursive subproblems?¦It stores already computed results by complete state key, avoiding recomputation of identical states.
Why can a prune based only on current sum be wrong if negative candidates are allowed?¦A future negative item could reduce an apparently excessive sum; pruning requires assumptions about feasible remaining changes.
How can recursive algorithms be rewritten without call-stack depth risk?¦Use an explicit stack that records frames or pending nodes and tracks the state needed to resume work.
What determines whether a backtracking state is safe to memoize?¦All information that affects future choices and results must be part of the key; the partial path may matter.
How do you explain the unavoidable cost of enumerating all subsets?¦There are 2^n outputs and total element occurrences are n·2^(n−1), so materializing full lists requires exponential work and storage.
Why distinguish lazy enumeration from materializing every solution?¦A lazy iterator can process one solution at a time with less retained output memory, but cannot remove the total work if all solutions are consumed.
@dsa-trees-heaps
What is a binary tree versus a binary search tree?¦A binary tree has at most two children per node; a BST additionally satisfies subtree key-order rules.
How do preorder, inorder and postorder traversals order node visits?¦Preorder visits node then left/right; inorder left/node/right; postorder left/right/node.
What is the basic purpose of a binary heap in algorithms?¦It maintains efficient access to the extreme item according to a priority; it is not a globally sorted array.
How do you get the k largest values with a min-heap?¦Keep at most k values, removing the smallest whenever size exceeds k. O(n log k) time and O(k) heap space.
What is the time complexity of search in a balanced BST versus a skewed BST?¦O(log n) for logarithmic height; O(n) when height is linear.
Why is validating only each node's immediate children insufficient for BST validation?¦A descendant can violate a remote ancestor bound despite satisfying its parent; propagate global bounds.
How can level-order traversal be implemented?¦Use a queue: enqueue root, dequeue and process one node, then enqueue its children.
What is the complexity of bottom-up heap construction?¦O(n) because most nodes are near leaves and require little sift-down work.
Why is the java.util.PriorityQueue iterator not a sorted traversal?¦Heap order only guarantees the root is minimal by comparator. Poll repeatedly for priority order.
How do you compute diameter of a binary tree in linear time?¦Compute subtree heights once and track maximum left height plus right height, defining diameter in edges.
Which tree traversal is useful to release or calculate child-dependent resources?¦Postorder, because children are processed before parents.
How can you check whether two BST nodes satisfy an ancestor constraint without parent pointers?¦Traverse from root using the BST ordering; for lowest common ancestor, split at the first node where target directions diverge or match.
What changes when a BST permits duplicates?¦The policy for placing and comparing equal keys must be explicit, and bounds or stored counts must follow it.
How do order-statistic trees support kth-smallest queries?¦Augment nodes with subtree sizes to decide whether the ranked item is left, current or right in O(height).
Why can Dijkstra's priority queue need stale-entry checks in Java?¦PriorityQueue lacks a convenient decrease-key operation; push improved distances, and skip polled entries not equal to current best distance.
@dsa-graphs
What is the main difference between BFS and DFS?¦BFS explores distance layers with a queue; DFS pursues a path deeply first using a stack or recursion.
Why does BFS find shortest paths in an unweighted graph?¦It processes vertices in nondecreasing number of edges from source, so first discovery yields a shortest distance.¦When would BFS stop being correct?¦If edges have differing costs, distance in edge count may not minimize total weight. For nonnegative weights use Dijkstra.
What is an adjacency list and its space complexity?¦Each vertex stores its neighbors; total storage O(V+E), counting both directions for an undirected edge.
When should a visited vertex be marked in BFS?¦On enqueue, to prevent duplicate enqueues and maintain one discovery.
How is a topological ordering related to directed cycles?¦An ordering puts every edge u→v with u before v; it exists exactly for a directed acyclic graph.
What is the complexity of DFS on an adjacency-list graph?¦O(V+E) time for a full traversal and O(V) traversal memory excluding adjacency storage.
How do you find disconnected components using graph traversal?¦Loop over all vertices and start a traversal at each unvisited one; count new starts for undirected connected components.
Why does DFS not necessarily find the shortest unweighted route?¦A deep path may reach the target before a shorter path on another branch is explored.
How does Kahn's topological sorting algorithm detect a cycle?¦If fewer than V vertices are removed from the zero-indegree queue, remaining vertices cannot be ordered due to a directed cycle.
How can you reconstruct the path found by BFS?¦Record a predecessor on each vertex's first discovery; follow predecessors backward from target to source and reverse.
What graph representation is preferable for dense graph edge-existence checks?¦An adjacency matrix supports O(1) edge test but uses O(V²) space; adjacency lists are usually better for sparse graphs.
How do cycle detection rules differ between undirected and directed DFS?¦In undirected simple graphs ignore the parent edge; in directed graphs detect an edge to a currently active recursion node, not any previously visited node.
What is multi-source BFS?¦Initialize the queue with every source at distance zero; it finds distance to the nearest source in an unweighted graph.
When are 0–1 BFS and Dijkstra preferable to ordinary BFS?¦0–1 BFS uses a deque for weights 0 or 1; Dijkstra handles general nonnegative weights. Ordinary BFS assumes equal edge costs.
What is a strongly connected component?¦A maximal group of directed vertices that can each reach every other; Tarjan or Kosaraju finds these in linear graph time.
@dsa-greedy
What defines a greedy algorithm?¦It commits to a locally chosen option at each step, without exploring all future choices. Correctness must be justified.
Why does choosing earliest-ending compatible intervals maximize the count?¦An exchange argument replaces an optimal solution's first interval with the earliest finishing one without reducing future options.
What makes a greedy approach different from dynamic programming?¦Greedy makes one justified local choice; DP compares possibilities across reusable states.
How does greedy Jump Game determine reachability?¦Maintain maximum reachable index and update only from indices within that reachable prefix; crossing an unreachable index means failure.
Why does greedy coin change fail for arbitrary denominations?¦Largest coin first may force extra coins; with denominations 1,3,4 and amount 6, 4+1+1 loses to 3+3.
How does sorting help solve the unweighted interval scheduling problem?¦Sort by finishing time, then choose intervals that start at or after the previous selected end.
What is the activity-selection time complexity including sorting?¦O(n log n) for sorting and O(n) for the subsequent scan.
How does the interval endpoint convention affect overlap logic?¦Half-open intervals allow next.start=last.end; closed intervals meeting at that endpoint overlap.
What is the greedy approach for merging overlapping intervals?¦Sort by start and extend the current interval's end while overlapping; otherwise emit it and start another.
What is a counterexample to picking the shortest-duration interval first?¦Intervals [0,3), [3,6), [2,4) allow two with earliest finish; the shortest one blocks both.
Why should a scheduling interview clarify whether every booking has equal value?¦Earliest-finish is correct for maximum count; maximizing weights can require weighted interval scheduling DP.
How do you use an exchange argument to prove greedy correctness?¦Show an optimal solution can be modified to include the greedy choice without worsening it, then apply the reasoning to the remainder.
What is the difference between feasibility and optimality in greedy proofs?¦Feasibility shows chosen items satisfy constraints; optimality shows no valid alternative has a better objective.
How does a fractional knapsack change the greedy argument compared with 0/1 knapsack?¦Fractional items allow taking the highest value-per-weight parts first; indivisible items break that argument.
How can you solve deadline scheduling for maximizing the number of completed equal-reward tasks?¦Sort by deadline, accumulate durations, and remove the longest task using a max-heap whenever the total exceeds the current deadline.
@dsa-dp
What are the usual two properties that make DP useful?¦Optimal substructure or composable subproblem results, and overlapping subproblems that benefit from reuse.
What is top-down versus bottom-up dynamic programming?¦Top-down recursion memoizes visited states; bottom-up initializes bases and fills states in dependency order.
What does a DP state describe?¦A precisely defined subproblem with all information needed to determine its result.
How do you derive House Robber recurrence for nonnegative amounts?¦dp[i] for the first i houses equals max(dp[i−1], dp[i−2]+a[i−1]); bases dp[0]=0 and dp[1]=a[0] for n≥1.¦How would you handle an empty array?¦Return zero before accessing the first element.
How does climbing stairs lead to the Fibonacci-like recurrence?¦Every path ends with a one-step or two-step jump, so ways[n]=ways[n−1]+ways[n−2] with appropriate bases.
How can a 1D DP table sometimes become O(1) space?¦When every next state depends only on a bounded number of prior states, retain only those values.
Why does 0/1 subset sum update target sums in descending order?¦It ensures reads come from states before processing the current item, so each item is used at most once.
How do you calculate complexity of a DP solution?¦Count possible evaluated states and multiply by transition work per state; include state-key and memory costs.
What is the distinction between a DP base case and transition?¦Base cases define smallest states or empty inputs; transitions express larger answers from valid smaller states.
How do you reconstruct an optimal choice sequence from a DP table?¦Store parent or choice information, or compare transitions against computed states and walk backward.
Why must impossible minimum-cost states not default to zero?¦Zero would incorrectly look cheaper than feasible states; use an infinity sentinel and guard arithmetic.
How does a longest increasing subsequence solution use binary search?¦Maintain smallest possible ending value for each length; replace first tail ≥ current value for strict LIS. The tails length is the answer, not necessarily the reconstructed subsequence.
What does changing loop order do in unbounded coin-change counting?¦Items outermost typically count combinations; sums outermost typically count ordered sequences. The state definition and allowed reuse decide correctness.
What is bitset DP for nonnegative subset sums?¦Represent possible sums as bits and combine reachable sums with a shifted copy by each item weight, effectively performing many transitions word-wise.
When should you avoid DP even if repeated subproblems exist?¦If state space is too large or unnecessary, use a proven greedy solution, meet-in-the-middle, graph formulation, or another approach that better fits constraints.
`);
