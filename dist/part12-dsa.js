// A frame includes a concrete algorithm snapshot, code line and reasoning note.
function DF(title,note,line,active,diagram,...items){const f=BF(title,note,line,active,...items);f.dsa=diagram;return f;}
const DREF="https://algs4.cs.princeton.edu/home/";
backendPart(12,[
{title:"Problem-solving foundations",desc:"Analyze growth, state and choose a pattern",topics:[
BT("dsa-complexity","Complexity, Big O & problem-solving method","How do you predict an algorithm's cost before running it?",
"Think of finding a particular book. If you inspect every book one by one, doubling the shelf doubles the work. If books are sorted, you can repeatedly look in the middle and discard half. If you compare every pair of books, doubling the shelf makes roughly four times as many pairs. Big O describes how work grows as input grows, not the exact seconds a computer takes.",
"In a Java interview, an array might contain 100,000 integers. Comparing all unordered pairs means nearly five billion comparisons. A single pass needs about 100,000 visits. A hash map may let you trade memory for speed. Before coding, ask about size, value range, sortedness, duplicates and whether you may modify the input.",
"Use n for input size. O(1) means bounded work independent of n; O(log n) halves a search region; O(n) scans once; O(n log n) commonly appears in comparison sorting; O(n²) often arises from pair enumeration. Big O is an asymptotic upper bound; tight bound is Θ when established. Independent loops add costs; nested loops may multiply but bounds matter. Auxiliary space excludes input and usually excludes required output; recursion uses stack frames.",
"Analyze worst-case, average and amortized cost separately. A resizable array append is amortized O(1), but a particular growth operation is O(n). Hashing often gives expected O(1) get/put under good distribution, not an unconditional worst-case guarantee. A loop with i doubling is logarithmic even when written inside one loop. Avoid ignoring numeric overflow, lower bounds, allocation, locality and actual workload. A useful proof counts iterations or operations and states assumptions.",
`static long pairChecks(int n) {
    long checks = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            checks++;
    return checks;
}
// n = 8: 28 checks; n = 16: 120 checks.
// Formula: (long)n * (n - 1) / 2
// Compare single pass (n) and repeated halving (log n).
// Avoid running a pair loop merely to estimate a large count.`,
[DF("Count n=8","Count exact unordered pairs: 8×7/2 = 28. Binary search worst-case at most four probes.",4,2,{type:"bars",labels:["Single pass","Binary search","All pairs"],values:[8,4,28],unit:"operations",max:120},["INPUT","n = 8"],["SCAN / SEARCH","8 / ≤4"],["PAIRS","28"]),
DF("Double to 16","Doubling input doubles linear visits, adds one possible binary probe and grows pair checks approximately fourfold.",4,2,{type:"bars",labels:["Single pass","Binary search","All pairs"],values:[16,5,120],unit:"operations",max:120},["INPUT","n = 16"],["SCAN / SEARCH","16 / ≤5"],["PAIRS","120"]),
DF("Reason about growth","For n=32 the pair count is 496; time grows quadratically even though constants differ.",5,2,{type:"bars",labels:["Single pass","Binary search","All pairs"],values:[32,6,496],unit:"operations",max:496},["INPUT","n = 32"],["SCAN / SEARCH","32 / ≤6"],["PAIRS","496"]),
DF("Choose a better pattern","If a problem only needs a pair matching a target, hashing can avoid enumerating every pair under suitable assumptions.",9,1,{type:"bars",labels:["Brute force pairs","Single hash scan"],values:[496,32],unit:"candidate checks / visits",max:496},["BRUTE FORCE","O(n²)"],["HASHING","expected O(n)"],["TRADE-OFF","O(n) storage"])],
BQ("A loop starts at 1 and doubles i until i ≥ n, without overflow. Its growth?","O(log n)","O(n²)","O(n) always","O(2ⁿ) merely because i doubles","After k steps i=2^k."),
BQ("Two consecutive full array loops represent what time complexity?","O(n)","O(n²)","O(log n)","O(1)","n+n=2n, and constants are ignored."),
["Explain Big O and why time and space must be considered.","Describe growth not wall time; count operations, distinguish expected/worst/amortized where relevant, include auxiliary structures and recursion stack."],
"Write a simple Java class with pairChecks. Predict results for n=0,1,8,16 before running. Compare with long arithmetic formula, and explain why nested loops can have different bounds.",
"Counts: 0, 0, 28, 120. The exact pair count is n(n−1)/2 and the growth is Θ(n²).",
"Big O is not the number of seconds; O(n) may beat O(log n) for a particular tiny input, but growth matters at scale.",DREF,"dsa"),
BT("dsa-arrays-hash","Arrays, strings, hashing and prefix sums","How can extra memory save repeated scanning?",
"An array is a row of numbered lockers: you can go directly to locker 3 without searching the first three. A string is a sequence of characters or code units. A hash map is like a dictionary assigning keys to stored answers. A prefix sum is a running total: instead of adding the same section repeatedly, subtract two totals.",
"If asked to find two indices whose values add to a target, a brute force checks every pair. While scanning, store numbers already seen and their indices; for current x, look for target−x. In spend or reading analytics, precompute prefix totals so a date range sum can be obtained with a subtraction. Prefix sums support repeated static range queries; hashing can count frequencies or locate seen values.",
"Array access by index is O(1) and contiguous primitive values are efficient. Inserting into the middle requires shifting. Java String is immutable and uses UTF-16 code units at the API level; char iteration is not always Unicode code-point iteration. HashMap maps key to value with expected O(1) basic operations under appropriate hashing. For Two Sum, lookup before insert prevents reusing current index. For prefix, define prefix[0]=0, prefix[i+1]=prefix[i]+a[i]; sum(l..r) = prefix[r+1]−prefix[l]. Use long for large totals.",
"Choose HashSet for membership, HashMap for counts or indices, arrays for bounded integer domain, sorting for order. Define duplicate semantics and overflow (cast before arithmetic). A prefix plus frequency map counts target-sum subarrays even with negatives: each end prefix s contributes the number of prior prefixes equal to s−k; seed frequency 0:1. For many updates, immutable prefix array loses efficiency; consider Fenwick/segment tree later. Avoid mutating keys used in hashed collections.",
`static int[] twoSum(int[] nums, int target) {
    java.util.Map<Long,Integer> seen = new java.util.HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        long need = (long)target - nums[i];
        Integer j = seen.get(need);
        if (j != null) return new int[]{j, i};
        seen.put((long)nums[i], i);
    }
    return new int[0];
}
// nums = [3, 8, 4, 7], target = 11
// Return two distinct indices, e.g. [0, 1].`,
[DF("Start","No number has been stored. Need 11 minus current value.",2,1,{type:"array",cells:[3,8,4,7],focus:[0],pointers:{0:"i"},caption:"seen = {}"},["TARGET","11"],["CURRENT","i=0, x=3"],["MAP","{}"]),
DF("Lookup then insert","For 3, need 8; map is empty, so store 3 → 0.",7,2,{type:"array",cells:[3,8,4,7],focus:[0],pointers:{0:"stored"},caption:"seen = {3 → 0}"},["NEED","8"],["MISS","no previous 8"],["MAP","{3: 0}"]),
DF("Found complement","At index 1, x=8; need 3. Map already contains index 0.",5,1,{type:"array",cells:[3,8,4,7],focus:[0,1],pointers:{0:"j",1:"i"},caption:"3 + 8 = 11"},["NEED","3"],["HIT","index 0"],["CURRENT","index 1"]),
DF("Return indices","The pair uses two distinct positions and no further scan is needed.",6,2,{type:"array",cells:[3,8,4,7],focus:[0,1],pointers:{0:"0",1:"1"},caption:"return [0, 1]"},["VALUE PAIR","3, 8"],["INDEX PAIR","0, 1"],["OUTPUT","[0, 1]"])],
BQ("Why check the map before inserting current value?","To avoid using the same element twice","To guarantee sorted output","Because Java maps require sorting","To prevent any duplicate value","The saved index must refer to a previous element."),
BQ("Given prefix=[0,2,5,9], sum of original indices 1 through 2?","7","9","4","5","prefix[3]−prefix[1]=9−2=7."),
["When would you use a HashMap versus an array or prefix sums?","Hash maps support membership/frequency/index lookups, arrays direct indexed storage, prefix sums repeated static contiguous sums. Choose based on constraints and required operations."],
"Implement twoSum. Test [3,3] target 6, [1] target 2, negative numbers and no valid pair. Then implement long[] prefix with prefix[0]=0; verify range sum on [2,3,4].",
"[3,3] returns [0,1]; singleton and no solution return an empty array. prefix=[0,2,5,9], indices 1..2 sum to 7.",
"Hashing trades extra space for time; do not claim it is worst-case O(1) regardless of collisions.","https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/HashMap.html","dsa"),
BT("dsa-pointers-window","Two pointers & sliding windows","How do you search a contiguous region without restarting every time?",
"Imagine two fingers on the ends of a sorted row. If their sum is too small, move the left finger to a larger value. If too large move the right finger smaller. Sliding window is like moving a picture frame along a row: add the new object entering and remove the old one leaving. It saves work by reusing what was already counted.",
"In a three-day reading streak, find the maximum total pages in any consecutive three days. You don't need to sum each full window again. For a variable-length substring with no repeated characters, keep a frequency map and shrink the left side until valid. A sorted pair problem has a different reason: ordering lets you exclude candidates safely.",
"Two-pointer methods rely on a property that justifies moving one pointer. Sorted pair sum: a[left]+a[right] below target rules out all pairs with this left, since even the largest available right fails. Fixed window: initialize first k values; at r≥k add a[r] and subtract a[r−k]. Variable window: expand and shrink to maintain a monotonic validity constraint. Every index moves at most n times in standard forward-only patterns, yielding O(n) time, not O(n²) merely because there is a nested while.",
"Prove the pointer/window invariant. Sliding window for minimum positive-sum target works because sums don't decrease when expanding; arbitrary negatives break that monotonic property. For exact subarray sum with negatives use prefix-map instead. Noncontiguous subsequences are not windows. Track frequency counts carefully, remove zero keys when map size controls validity, use long sums and handle invalid k. For max in each window, a monotonic deque tracks candidate indices in amortized O(n).",
`static long maxWindowSum(int[] a, int k) {
    if (k <= 0 || k > a.length) throw new IllegalArgumentException();
    long sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    long best = sum;
    for (int r = k; r < a.length; r++) {
        sum += (long)a[r] - a[r-k];
        best = Math.max(best, sum);
    }
    return best;
}
// [2,1,5,1,3,2], k=3 -> 9`,
[DF("First window","Sum indices 0..2 once: 2+1+5=8.",4,1,{type:"array",cells:[2,1,5,1,3,2],range:[0,2],pointers:{0:"L",2:"R"},caption:"sum = 8   •   best = 8"},["WINDOW","[2,1,5]"],["SUM","8"],["BEST","8"]),
DF("Slide one","Remove 2, add 1; 8−2+1=7. Keep best 8.",7,1,{type:"array",cells:[2,1,5,1,3,2],range:[1,3],pointers:{1:"L",3:"R"},caption:"sum = 7   •   best = 8"},["WINDOW","[1,5,1]"],["SUM","7"],["BEST","8"]),
DF("Improve best","Remove 1, add 3. New sum=9; update best.",8,2,{type:"array",cells:[2,1,5,1,3,2],range:[2,4],pointers:{2:"L",4:"R"},caption:"sum = 9   •   best = 9"},["WINDOW","[5,1,3]"],["SUM","9"],["BEST","9"]),
DF("Last window","Remove 5, add 2. Sum=6; return 9 after processing all valid windows.",10,2,{type:"array",cells:[2,1,5,1,3,2],range:[3,5],pointers:{3:"L",5:"R"},caption:"sum = 6   •   return 9"},["WINDOW","[1,3,2]"],["SUM","6"],["BEST","9"])],
BQ("Why does fixed sliding window avoid O(nk) repeated work?","Reuse sum by adding entering and subtracting leaving value","Sort every window","Ignore leaving elements","Use recursion for each window","Each slide makes constant work."),
BQ("Can the common variable-window minimum length sum algorithm assume negative numbers behave like positives?","No, sum is no longer monotonic under expansion or contraction","Yes always","Only if array is sorted alphabetically","Yes if k is large","Validity may change unpredictably with negatives."),
["Explain two pointers and fixed versus variable sliding windows.","State ordering or validity property, movement invariant and why each pointer moves at most n times. Fixed size slides; variable size shrinks until constraint holds."],
"Copy maxWindowSum; test all-negative values, k=1, k=n and invalid k. Implement sorted two-sum separately using long sum and two pointers. Explain the exclusion argument.",
"Example result 9; all-negative arrays require initializing best to the first window, not zero. Sorted two-sum moves left if sum too small and right if too large.",
"A sliding window is contiguous. A subsequence may skip elements, so blindly sliding is not a valid solution.",DREF,"dsa")
]},
{title:"Search and linear structures",desc:"Binary search, sort, linked lists, stacks and queues",topics:[
BT("dsa-search-sort","Binary search, sorting and searching an answer","How do you eliminate half the possibilities safely?",
"Imagine guessing a number between 1 and 100. Guess 50; if told higher, the lower half is irrelevant. Repeat. That only works because the feedback has a consistent order. Sorting arranges data so searching and merging are easier. Binary search is not just finding a value; it also finds a boundary between false and true answers.",
"A sorted catalogue of IDs supports fast exact lookup. Find first item with price at least 100 using lower bound. For scheduling problems, if a capacity of C works, larger capacity may also work; search over possible capacities when that feasibility test is monotonic. Use sorting first when its cost is worth the later simplification.",
"Maintain inclusive [lo,hi] containing target if present. Mid = lo+(hi−lo)/2 avoids addition overflow for nonnegative array indices; compare, discard mid and impossible half, terminate when lo>hi. For first true, use half-open [lo,hi) and update hi=mid on true, lo=mid+1 otherwise. In Java Arrays.sort sorts primitives and objects using different implementations; object-array sorts have stable contract. Merge sort merges sorted halves in O(n log n) time, usually O(n) extra array storage. Quicksort partition-based average O(n log n), worst O(n²) without suitable safeguards.",
"Write the invariant and boundary semantics first: exact search may return any match, lower bound first >= target, upper bound first > target. Searching an answer requires proof of monotonic feasibility; bounds must contain the answer. When searching large long ranges, consider overflow in midpoint calculation and feasibility totals. Stable sorts preserve equal-key order; in-place does not imply stable. For bounded keys, counting sort can avoid comparison-sort lower bounds at space cost. Test duplicates, missing target and empty input.",
`static int binarySearch(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
// a=[2,4,7,9,13,18,25], target=13 -> index 4.`,
[DF("Probe middle","Sorted array, lo=0 hi=6 mid=3. 9 < 13, so discard indices 0..3.",6,1,{type:"array",cells:[2,4,7,9,13,18,25],range:[0,6],focus:[3],pointers:{0:"lo",3:"mid",6:"hi"},caption:"9 < target 13"},["LO / HI","0 / 6"],["MID","3 → 9"],["DECISION","lo = 4"]),
DF("Narrow region","lo=4 hi=6 mid=5. 18 > 13, discard indices 5..6.",7,1,{type:"array",cells:[2,4,7,9,13,18,25],range:[4,6],focus:[5],pointers:{4:"lo",5:"mid",6:"hi"},caption:"18 > target 13"},["LO / HI","4 / 6"],["MID","5 → 18"],["DECISION","hi = 4"]),
DF("One candidate","lo=hi=4, mid=4. The interval has one element.",4,1,{type:"array",cells:[2,4,7,9,13,18,25],range:[4,4],focus:[4],pointers:{4:"lo,mid,hi"},caption:"13 = target"},["LO / HI","4 / 4"],["MID","4 → 13"],["COMPARE","equal"]),
DF("Return index","The match is found; array remains unchanged.",5,2,{type:"array",cells:[2,4,7,9,13,18,25],focus:[4],pointers:{4:"found"},caption:"return 4"},["MATCH","13"],["PROBES","3"],["OUTPUT","4"])],
BQ("What must be true for ordinary binary search?","The searched values are sorted under the comparison order","The array has exactly 10 elements","All values are unique","The array is stored as a linked list","Ordering justifies eliminating half."),
BQ("What does a stable sort preserve?","Relative order of equal-key items","Always the original array order","Unsortedness","Constant-time execution","Only equal-key relative order is guaranteed."),
["Explain exact search, lower bound and binary search on answer.","Define invariant and sorted or monotonic property, use safe midpoint, shrink every iteration, distinguish any match from first feasible position."],
"Run binarySearch with missing value, empty array and duplicates. Implement lowerBound for first >= target; then write merge sort and verify sorted output on [5,1,4,1,3].",
"Target 13 returns 4; missing returns −1. lowerBound([2,4,4,9],4) returns 1. Merge sort returns [1,1,3,4,5].",
"Do not binary-search arbitrary data or feasibility predicates. A monotonic condition is the reason it works.","https://algs4.cs.princeton.edu/21elementary/","dsa"),
BT("dsa-linear","Linked lists, stacks, queues and deques","When should you use a chain instead of a row?",
"An array is a numbered shelf. A linked list is a treasure hunt: each card points at the next. To reach the fifth card you follow links. A stack is a pile of plates (last added, first removed); a queue is a line at a shop (first in, first out). A deque allows access at both ends.",
"In a backend, use a queue for jobs awaiting processing and a stack for nested parsing or undo. A linked list reversal teaches reference manipulation: you must save the remaining chain before changing where the current node points. ArrayDeque is often a practical Java stack or queue. LRU caching uses keyed lookup plus recency ordering, not just slow list searches.",
"A singly linked node stores a value and next reference. Access by index is O(n). Insertion/deletion after a known node is O(1), but finding it may cost O(n). Reverse with prev=null, curr=head; save next, set curr.next=prev, advance prev=curr, curr=next. Stack operations push/pop/peek; queue offer/poll/peek. ArrayDeque gives amortized efficient end operations and rejects null. Fast/slow pointers detect cycles; a doubly linked list has prev and next pointers.",
"Check null/singleton and avoid losing nodes or introducing cycles. For valid parentheses, push open bracket, pop/check matching close and require empty stack at end. A monotonic stack stores candidates in monotonic order; each index pushed and popped at most once, making many next-greater problems linear. A monotonic deque yields max/min of windows. For LRU, use HashMap plus doubly linked list or access-order LinkedHashMap, consider thread safety and capacity policy.",
`static class Node {
    int val; Node next;
    Node(int val) { this.val = val; }
}
static Node reverse(Node head) {
    Node prev = null, curr = head;
    while (curr != null) {
        Node next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}
// 1 -> 2 -> 3 -> null becomes 3 -> 2 -> 1 -> null.`,
[DF("Original chain","prev=null, curr points to 1. Save next before overwriting.",8,1,{type:"chain",cells:[1,2,3],links:[[0,1],[1,2]],pointers:{0:"curr"},caption:"prev = null"},["PREV","null"],["CURR","1"],["NEXT","2"]),
DF("Reverse first link","Set 1.next=null, advance prev=1 curr=2. Original remaining chain still reachable.",9,1,{type:"chain",cells:[1,2,3],links:[[1,2]],pointers:{0:"prev",1:"curr"},caption:"1 → null   |   2 → 3"},["PREV","1"],["CURR","2"],["NEXT","3"]),
DF("Reverse second link","Save 3, set 2.next=1, advance prev=2 curr=3.",9,1,{type:"chain",cells:[1,2,3],links:[[1,0]],pointers:{1:"prev",2:"curr"},caption:"2 → 1 → null   |   3"},["PREV","2"],["CURR","3"],["NEXT","null"]),
DF("Return new head","Set 3.next=2, curr=null; prev=3 is new head.",13,2,{type:"chain",cells:[1,2,3],links:[[1,0],[2,1]],pointers:{2:"head"},caption:"3 → 2 → 1 → null"},["PREV","3"],["CURR","null"],["RESULT","3,2,1"])],
BQ("Why save curr.next first during reversal?","Otherwise the unprocessed chain may be lost","To sort the values","To duplicate all nodes","Because Java cannot assign references","After changing curr.next the original next reference is needed."),
BQ("Which Java collection is a practical stack and queue?","ArrayDeque","HashSet","TreeMap only","String","Deque supports efficient end operations; do not push null."),
["Compare array, linked list, stack, queue and deque.","Array direct access, linked list chain, stack LIFO, queue FIFO, deque both ends. Explain operations, costs and why choice depends on workload."],
"Create 1→2→3 and reverse. Test null and one node. Implement matching parentheses using ArrayDeque<Character>, then implement next greater element with a monotonic stack.",
"Reversal yields 3→2→1. Matching parentheses accepts ()[]{} and rejects ([)]. Next greater for [2,1,4,3] is [4,4,-1,-1].",
"List insertion is O(1) only after you already know the relevant link/node; accessing by index still costs O(n).","https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/ArrayDeque.html","dsa")
]},
{title:"Recursion and connected data",desc:"Backtracking, trees, heaps and graphs",topics:[
BT("dsa-recursion","Recursion and backtracking without fear","What happens when a method calls itself?",
"Imagine nesting smaller boxes until one is empty. Each time you open a box, you remember where to return. Recursion uses this idea: call the same problem on a smaller piece, stop at a base case, then return. Backtracking is like exploring a maze: choose a path, explore it, come back and undo the choice before trying another.",
"Generate possible filter combinations or solve a small puzzle. For every array element, choose include or exclude. For [1,2], the complete solution set has four subsets. A path list represents choices along the current branch; results must copy that path, because later undo changes it.",
"A recursive algorithm needs a progress measure and terminating base case. Each call has its own stack frame but reference arguments may share mutable objects. Backtracking typically performs choose → recurse → unchoose, then explores alternative choices. Subsets recurrence: f(i,path) explores include and exclude at index i; at i==n copy path. With n unique elements there are 2^n subsets, total explicit output size Θ(n·2^n) since each element occurs in half the subsets.",
"Separate enumeration from decision and optimization. Prune only when a proof says no valid solution can extend the current path, not when it looks unlikely. For duplicates, sort and skip equivalent branch choices at the same depth. Memoization can avoid repeated subproblems when result depends solely on a compact state; backtracking with arbitrary path can require more state. Java recursion depth can overflow the finite stack; use iterative DFS where depth is uncontrolled. Avoid storing shared path references in results.",
`static void subsets(int[] a, int i,
        java.util.List<Integer> path,
        java.util.List<java.util.List<Integer>> out) {
    if (i == a.length) {
        out.add(new java.util.ArrayList<>(path));
        return;
    }
    path.add(a[i]);
    subsets(a, i + 1, path, out);
    path.remove(path.size() - 1);
    subsets(a, i + 1, path, out);
}
// Call with [1,2], i=0 and empty ArrayLists.
// Outputs [1,2], [1], [2], [].`,
[DF("Choose 1","Start i=0; append 1; recurse to next element.",8,1,{type:"graph",nodes:[["root","[]",450,82],["a","[1]",250,190],["b","[]",650,190],["ab","[1,2]",140,320],["a0","[1]",350,320],["b1","[2]",550,320],["b0","[]",760,320]],edges:[["root","a"],["root","b"],["a","ab"],["a","a0"],["b","b1"],["b","b0"]],visited:["root","a"],focus:["a"],caption:"choose a[0] = 1"},["INDEX","0 → 1"],["PATH","[1]"],["OUTPUT","[]"]),
DF("Choose 2 and base case","Append 2; i=2 reaches array length. Copy [1,2] to results.",5,2,{type:"graph",nodes:[["root","[]",450,82],["a","[1]",250,190],["b","[]",650,190],["ab","[1,2]",140,320],["a0","[1]",350,320],["b1","[2]",550,320],["b0","[]",760,320]],edges:[["root","a"],["root","b"],["a","ab"],["a","a0"],["b","b1"],["b","b0"]],visited:["root","a","ab"],focus:["ab"],caption:"leaf: copy [1,2]"},["INDEX","2"],["PATH","[1,2]"],["OUTPUT","[[1,2]]"]),
DF("Undo 2 and exclude it","Return to path [1]. Exclude 2 reaches another leaf; copy [1].",11,2,{type:"graph",nodes:[["root","[]",450,82],["a","[1]",250,190],["b","[]",650,190],["ab","[1,2]",140,320],["a0","[1]",350,320],["b1","[2]",550,320],["b0","[]",760,320]],edges:[["root","a"],["root","b"],["a","ab"],["a","a0"],["b","b1"],["b","b0"]],visited:["root","a","ab","a0"],focus:["a0"],caption:"undo 2; explore exclude"},["INDEX","2"],["PATH","[1]"],["OUTPUT","[[1,2],[1]]"]),
DF("Undo 1, explore other half","Backtrack to [], process include/exclude 2; final four results contain independent copies.",11,2,{type:"graph",nodes:[["root","[]",450,82],["a","[1]",250,190],["b","[]",650,190],["ab","[1,2]",140,320],["a0","[1]",350,320],["b1","[2]",550,320],["b0","[]",760,320]],edges:[["root","a"],["root","b"],["a","ab"],["a","a0"],["b","b1"],["b","b0"]],visited:["root","a","ab","a0","b","b1","b0"],focus:["b0"],caption:"all 4 leaves explored"},["PATH","[]"],["LEAVES","4"],["OUTPUT","[[1,2],[1],[2],[]]"])],
BQ("What prevents recursion from calling forever?","A reachable base case and progress toward it","Calling itself twice","Using a HashMap in all cases","Returning void","Both stop condition and progress are necessary."),
BQ("Why copy path into the result at a leaf?","Later backtracking mutates the same list","Java arrays are always immutable","To sort results","To avoid all recursion","A snapshot avoids aliasing of mutable path."),
["Explain recursion, base case, call stack and backtracking.","Each frame solves smaller state and eventually reaches base case. Backtracking chooses, recurses and undoes; copied outputs preserve leaf state. State and branching determine costs."],
"Run subsets for [], [1], [1,2,3]; predict count and order first. Modify it to generate permutations with a boolean used[]; never store mutable path directly.",
"Counts 1, 2, 8. Three distinct values yield 6 permutations. Path must be empty again after the complete call.",
"Memoization is not just a visited set for every recursive search; cache by complete state only when subproblem results are reusable.",DREF,"dsa"),
BT("dsa-trees-heaps","Trees, BSTs, traversals and heaps","How do you organise hierarchical data and priorities?",
"A tree is a family chart with a root and branches. A binary tree node has at most two children. A search tree places smaller keys on one side and larger on the other under an ordering rule. A min-heap is a priority structure: smallest item stays on top, but the other items aren't globally sorted.",
"When building comments with replies, hierarchical folders, or nested menu structures, a tree is natural. Level-order traversal visits the root, then its children, then grandchildren. A priority queue can schedule tasks by urgency or find k largest numbers by keeping a heap of size k.",
"Tree vocabulary: root, edge, parent, child, leaf, depth, height. DFS orders are preorder (node,left,right), inorder (left,node,right), postorder (left,right,node); BFS uses queue by levels. BST inorder yields keys in sorted order under its duplicate policy. BST search O(h) where h is height; balanced h=O(log n), skewed O(n). Java PriorityQueue is a min-heap under natural order; peek O(1), offer/poll O(log n), remove(Object) linear. Heap shape is complete, and parent priority is no greater than children.",
"Measure stack space O(h) for recursive tree traversal and queue peak O(width) for BFS. Check balanced vs complete vs full; not interchangeable. To get k largest in O(n log k), maintain min-heap of at most k; heap iteration itself is not sorted. Use comparator safe for extreme ints via Integer.compare, not subtraction. Build heap bottom-up in O(n), whereas repeated inserts worst-case O(n log n). For BSTs define duplicates and avoid default min/max sentinel overflow in bounds validation.",
`static class TreeNode {
    int val; TreeNode left, right;
    TreeNode(int val) { this.val = val; }
}
static java.util.List<Integer> levelOrder(TreeNode root) {
    var order = new java.util.ArrayList<Integer>();
    if (root == null) return order;
    java.util.Deque<TreeNode> q = new java.util.ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        TreeNode node = q.poll();
        order.add(node.val);
        if (node.left != null) q.offer(node.left);
        if (node.right != null) q.offer(node.right);
    }
    return order;
}`,
[DF("Enqueue root","Start with node 4; do not enqueue null.",9,1,{type:"graph",nodes:[["4","4",450,84],["2","2",270,207],["6","6",630,207],["1","1",150,331],["3","3",375,331],["7","7",750,331]],edges:[["4","2"],["4","6"],["2","1"],["2","3"],["6","7"]],focus:["4"],visited:[],caption:"queue [4]   •   output []"},["QUEUE","[4]"],["VISITED","[]"],["NEXT","4"]),
DF("Process root","Poll 4, append to output, enqueue children 2 then 6.",14,1,{type:"graph",nodes:[["4","4",450,84],["2","2",270,207],["6","6",630,207],["1","1",150,331],["3","3",375,331],["7","7",750,331]],edges:[["4","2"],["4","6"],["2","1"],["2","3"],["6","7"]],focus:["2","6"],visited:["4"],caption:"queue [2,6]   •   output [4]"},["QUEUE","[2,6]"],["OUTPUT","[4]"],["POLL NEXT","2"]),
DF("Process next level","Poll 2 then 6; enqueue their children without changing FIFO order.",14,1,{type:"graph",nodes:[["4","4",450,84],["2","2",270,207],["6","6",630,207],["1","1",150,331],["3","3",375,331],["7","7",750,331]],edges:[["4","2"],["4","6"],["2","1"],["2","3"],["6","7"]],focus:["1","3","7"],visited:["4","2","6"],caption:"queue [1,3,7]   •   output [4,2,6]"},["QUEUE","[1,3,7]"],["OUTPUT","[4,2,6]"],["LEVEL","leaves"]),
DF("Finish leaves","Poll 1,3,7; no children added. Empty queue terminates.",16,2,{type:"graph",nodes:[["4","4",450,84],["2","2",270,207],["6","6",630,207],["1","1",150,331],["3","3",375,331],["7","7",750,331]],edges:[["4","2"],["4","6"],["2","1"],["2","3"],["6","7"]],focus:[],visited:["4","2","6","1","3","7"],caption:"output [4,2,6,1,3,7]"},["QUEUE","[]"],["OUTPUT","[4,2,6,1,3,7]"],["DONE","6 nodes"])],
BQ("What structure is typically used for level-order traversal?","FIFO queue","LIFO stack alone","HashMap with no ordering","Sorted linked list","FIFO processes nodes by discovery level."),
BQ("Is a heap iterator guaranteed to return sorted order?","No, only head ordering is guaranteed","Yes always","Only when values are negative","Yes for all PriorityQueue implementations","Poll repeatedly for priority order, or sort separately."),
["Explain tree traversals, BST ordering and heap versus BST.","DFS orders and BFS level order, BST search cost O(height), heap maintains priority top rather than total order. Explain appropriate Java collections."],
"Build the shown tree, check level-order result, then implement inorder and maximum depth. Use PriorityQueue<Integer> to maintain the three largest values from [8,3,10,4,9,1].",
"Level order [4,2,6,1,3,7]; inorder [1,2,3,4,6,7]. Maximum depth counted in nodes =3. Top three values 10,9,8 (heap head 8).",
"A binary tree is not necessarily a binary search tree, and a heap is not a sorted tree.","https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/PriorityQueue.html","dsa"),
BT("dsa-graphs","Graphs, BFS, DFS and shortest paths","How do algorithms navigate a network of connected things?",
"Think of towns connected by roads. Each town is a vertex and each road is an edge. A graph may have cycles and disconnected groups, unlike a rooted tree. BFS explores nearby towns first, like ripples in water. DFS follows one road as far as possible before backtracking.",
"Course prerequisites form a directed graph; services form dependency graphs; a maze is a grid graph. If every road costs one step, BFS finds minimum number of steps from a start. If roads have nonnegative weights, Dijkstra uses a priority queue to expand the current least-distance candidate. DFS is useful for reachability and cycle reasoning.",
"Represent a graph with adjacency list O(V+E) storage for a sparse graph, or adjacency matrix O(V²). Undirected edge stored in both endpoint lists. For BFS set dist[start]=0, mark discovered when enqueuing, then each unvisited neighbor gets dist[u]+1. With adjacency lists, whole reachable traversal O(V+E). DFS uses recursion or explicit stack; mark visited to avoid cycles. Topological order exists only for DAGs; Kahn algorithm removes zero-indegree vertices and detects cycles if fewer than V processed.",
"Choose correct shortest path algorithm: BFS unit weights, Dijkstra nonnegative weights, Bellman-Ford for negative edge weights with reachable negative-cycle detection (finite shortest distances may not exist). Don't use a global visited flag blindly instead of distance relaxation in weighted algorithms. Use long for large distances and guard INF overflow. For grid BFS, bounds check neighbors, use correct movement model, and avoid enqueuing the same cell repeatedly. Separate directed cycle detection (recursion color/stack) from undirected parent-aware DFS.",
`static int[] bfs(java.util.List<java.util.List<Integer>> g, int start) {
    int[] dist = new int[g.size()];
    java.util.Arrays.fill(dist, -1);
    var q = new java.util.ArrayDeque<Integer>();
    dist[start] = 0;
    q.offer(start);
    while (!q.isEmpty()) {
        int u = q.poll();
        for (int v : g.get(u)) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.offer(v);
            }
        }
    }
    return dist;
}
// undirected edges: 0-1,0-2,1-3,2-3,3-4; vertex 5 isolated.`,
[DF("Start vertex","dist[0]=0, enqueue 0. All other distances begin −1.",6,1,{type:"graph",nodes:[["0","0",145,210],["1","1",352,115],["2","2",352,325],["3","3",583,210],["4","4",765,210],["5","5",765,375]],edges:[["0","1"],["0","2"],["1","3"],["2","3"],["3","4"]],visited:["0"],focus:["0"],caption:"queue [0]   •   d=[0,-1,-1,-1,-1,-1]"},["QUEUE","[0]"],["DIST","0,-1,-1,-1,-1,-1"],["VISITED","0"]),
DF("Discover neighbors","Poll 0, visit 1 and 2 exactly once, distance=1.",11,1,{type:"graph",nodes:[["0","0",145,210],["1","1",352,115],["2","2",352,325],["3","3",583,210],["4","4",765,210],["5","5",765,375]],edges:[["0","1"],["0","2"],["1","3"],["2","3"],["3","4"]],visited:["0","1","2"],focus:["1","2"],caption:"queue [1,2]   •   d=[0,1,1,-1,-1,-1]"},["QUEUE","[1,2]"],["DIST","0,1,1,-1,-1,-1"],["DISCOVERED","1,2"]),
DF("Avoid repeated vertices","Poll 1 adds 3 at distance 2; poll 2 sees already discovered 3, so no duplicate.",10,1,{type:"graph",nodes:[["0","0",145,210],["1","1",352,115],["2","2",352,325],["3","3",583,210],["4","4",765,210],["5","5",765,375]],edges:[["0","1"],["0","2"],["1","3"],["2","3"],["3","4"]],visited:["0","1","2","3"],focus:["3"],caption:"queue [3]   •   d=[0,1,1,2,-1,-1]"},["QUEUE","[3]"],["DIST","0,1,1,2,-1,-1"],["MARK","3 once"]),
DF("Finish reachable component","Poll 3 discovers 4; poll 4 adds nothing. Vertex 5 remains unreachable.",16,2,{type:"graph",nodes:[["0","0",145,210],["1","1",352,115],["2","2",352,325],["3","3",583,210],["4","4",765,210],["5","5",765,375]],edges:[["0","1"],["0","2"],["1","3"],["2","3"],["3","4"]],visited:["0","1","2","3","4"],focus:["5"],caption:"queue []   •   d=[0,1,1,2,3,-1]"},["QUEUE","[]"],["DIST","0,1,1,2,3,-1"],["UNREACHABLE","5"])],
BQ("Which algorithm finds shortest paths by edge count in an unweighted graph?","BFS","DFS always","Merge sort","Binary search","FIFO BFS explores distance layers in order."),
BQ("Why mark a vertex discovered on enqueue?","Prevent repeated enqueues from different neighbors","To guarantee graph has no cycles","To destroy edges","To sort all vertices","The same neighbor may be discovered through several parents."),
["Explain graph representation and BFS vs DFS, Dijkstra and topological sort.","Adjacency lists suit sparse graphs; BFS queue unit shortest path, DFS stack reachability, Dijkstra nonnegative weights, topo requires DAG. Discuss complexity and visited/distance state."],
"Build adjacency lists for the exact six-vertex graph; run bfs from 0. Implement DFS components; then solve a 3×3 grid shortest route with blocked cells. Identify when Dijkstra rather than BFS is required.",
"Distance from 0 is [0,1,1,2,3,-1]. Two components in the shown undirected graph. Grid answer depends on chosen obstacles; test unreachable.",
"DFS does not generally compute shortest paths. In directed graphs, a previously visited vertex is not automatically evidence of a cycle.","https://algs4.cs.princeton.edu/41graph/","dsa")
]},
{title:"Optimization patterns",desc:"Greedy choices and dynamic programming",topics:[
BT("dsa-greedy","Greedy algorithms and interval scheduling","Can you make the best local choice and still win globally?",
"Imagine choosing the largest number of study sessions from a timetable. If you finish one very early, you leave more room for the rest. A greedy algorithm repeatedly makes a local choice with no backtracking. It is only correct if that choice can be justified for the specific problem.",
"For one meeting room, maximize the number of non-overlapping meetings. Sort by earliest end time, choose the first compatible meeting, repeat. Picking earliest start may occupy the room for the whole day. For weighted meetings where each meeting has a different value, earliest finish does not necessarily maximize total value; dynamic programming may be needed.",
"Treat intervals as half-open [start,end), so touching endpoints are compatible. Sort by end using a safe comparator. Maintain lastEnd for latest chosen meeting; accept start>=lastEnd. Greedy proof via exchange: if an optimal solution's first meeting ends later than greedy's earliest-ending meeting, replace it with greedy meeting without reducing remaining compatible meetings. Induct on remaining intervals. O(n log n) for sorting and O(n) scan, plus output/storage and sorting implications.",
"Greedy needs a correctness argument (exchange, staying ahead or cut property), not a pattern name. Fractional knapsack can take divisible items by value/weight; 0/1 knapsack cannot generally use that same heuristic. Minimum coins greedy only works for certain denominations, e.g. [1,3,4] target 6 greedy 4+1+1 versus 3+3. Weighted interval scheduling requires a different state and recurrence. Sorting can mutate input; define interval validity and tie behavior.",
`record Meeting(int start, int end) {}
static java.util.List<Meeting> schedule(Meeting[] meetings) {
    java.util.Arrays.sort(meetings,
        java.util.Comparator.comparingInt(Meeting::end));
    var chosen = new java.util.ArrayList<Meeting>();
    int lastEnd = Integer.MIN_VALUE;
    for (Meeting m : meetings) {
        if (m.start() >= lastEnd) {
            chosen.add(m);
            lastEnd = m.end();
        }
    }
    return chosen;
}
// Assume valid start < end and half-open intervals.`,
[DF("Sorted by end","Intervals A=[1,3), B=[2,5), C=[4,6), D=[6,8). Choose earliest end.",4,0,{type:"intervals",intervals:[["A",1,3],["B",2,5],["C",4,6],["D",6,8]],chosen:[],rejected:[],focus:"A",caption:"sort by finishing time"},["ORDER","A,B,C,D"],["CHOSEN","[]"],["LAST END","−∞"]),
DF("Accept A","A ends at 3; choosing it leaves the most possible room for remaining intervals.",9,1,{type:"intervals",intervals:[["A",1,3],["B",2,5],["C",4,6],["D",6,8]],chosen:["A"],rejected:[],focus:"A",caption:"lastEnd = 3"},["CANDIDATE","A"],["CHOSEN","A"],["LAST END","3"]),
DF("Reject B; accept C","B starts at 2<3, incompatible. C starts at 4≥3, accept and update lastEnd=6.",8,1,{type:"intervals",intervals:[["A",1,3],["B",2,5],["C",4,6],["D",6,8]],chosen:["A","C"],rejected:["B"],focus:"C",caption:"B overlaps A; C fits"},["REJECTED","B"],["CHOSEN","A,C"],["LAST END","6"]),
DF("Accept D","D starts at 6, touching C's exclusive end is allowed. Return three meetings.",13,2,{type:"intervals",intervals:[["A",1,3],["B",2,5],["C",4,6],["D",6,8]],chosen:["A","C","D"],rejected:["B"],focus:"D",caption:"chosen A,C,D"},["CANDIDATE","D"],["CHOSEN","A,C,D"],["COUNT","3"])],
BQ("Which greedy choice maximizes the number of compatible unweighted meetings?","Earliest finishing compatible interval","Longest meeting first","Highest start time always","Random interval","Earliest finish leaves maximum remaining room; exchange proof."),
BQ("Does a correct greedy strategy for unweighted meetings necessarily maximize total weighted value?","No","Yes always","Only if using a stack","Yes if Java sort is stable","Weights change the objective; an alternative recurrence is needed."),
["Explain greedy choice and why interval scheduling works.","Greedy commits local choice. Earliest finish is exchange-safe for maximizing count of compatible half-open intervals. Counterexamples rule out unjustified greedy strategies."],
"Run schedule on [1,3),[2,5),[4,6),[6,8). Construct a case where earliest start loses. Compare greedy coin choice for denominations [1,3,4] target 6 against optimum.",
"Selected [1,3),[4,6),[6,8): three. Greedy coins 4+1+1 (3); optimum 3+3 (2).",
"An algorithm that makes a locally best-looking decision is not automatically correct. Explain why the choice preserves optimality.",DREF,"dsa"),
BT("dsa-dp","Dynamic programming from recursion to tabulation","How do you stop recomputing the same smaller problems?",
"Imagine counting ways to climb stairs. To reach stair 5, you came from 4 or 3. Instead of asking the same stair question repeatedly, write each solved answer in a notebook. Dynamic programming stores reusable results of overlapping subproblems. The important part is defining what each notebook entry means.",
"House Robber: given money in houses along a street, choose houses with no adjacent pair and maximize sum. For the first i houses, either skip the last house or take it plus the best of the first i−2. In a real engineering analogy, optimizing non-overlapping choices with constraints often needs retained subproblem results rather than a single greedy choice.",
"Define dp[i] = maximum value from first i houses (choosing none is allowed). Base dp[0]=0, dp[1]=max(0,a[0]). Recurrence dp[i]=max(dp[i−1],dp[i−2]+a[i−1]). Top-down memoization computes states via recursion and caches; bottom-up tabulation computes in dependency order. O(n) time and O(n) auxiliary array; reduce to O(1) extra space with two previous values when no reconstruction needed. For knapsack state dp[i][c], include item only if weight<=c, use previous row so each item used once.",
"Always state the state, transition, base, iteration order and final answer. Distinguish overlapping subproblems with optimal substructure from independent divide-and-conquer. 0/1 knapsack one-dimensional capacities iterate backward to avoid using same item twice; unbounded knapsack often iterates forward. DP over amount can be pseudo-polynomial in numeric target. For impossible states use explicit sentinel and guard arithmetic. Recover choices via parent decisions or walking table; compression may lose reconstruction. Check constraints before allocating n×m arrays.",
`static long rob(int[] a) {
    int n = a.length;
    long[] dp = new long[n + 1];
    if (n == 0) return 0;
    dp[1] = Math.max(0, a[0]);
    for (int i = 2; i <= n; i++) {
        long skip = dp[i - 1];
        long take = dp[i - 2] + a[i - 1];
        dp[i] = Math.max(skip, take);
    }
    return dp[n];
}
// a=[2,7,9,3,1] -> 12 (2 + 9 + 1).`,
[DF("Base states","dp[0]=0; first house only earns max(0,2)=2.",5,1,{type:"table",rowLabel:"dp[i]",cells:[0,2,"?","?","?","?"],focus:[0,1],pointers:{1:"base"},caption:"dp[i] = best for first i houses"},["HOUSES","[2,7,9,3,1]"],["DP","0,2,?,?,?,?"],["NEXT","i=2"]),
DF("House 2","Skip = dp[1]=2; take=dp[0]+7=7. dp[2]=7.",9,2,{type:"table",rowLabel:"dp[i]",cells:[0,2,7,"?","?","?"],focus:[0,1,2],pointers:{2:"write"},caption:"max(2,0+7) = 7"},["SKIP","2"],["TAKE","7"],["DP[2]","7"]),
DF("House 3","Skip = 7; take=2+9=11. dp[3]=11.",9,2,{type:"table",rowLabel:"dp[i]",cells:[0,2,7,11,"?","?"],focus:[1,2,3],pointers:{3:"write"},caption:"max(7,2+9) = 11"},["SKIP","7"],["TAKE","11"],["DP[3]","11"]),
DF("House 4","Skip=11; take=7+3=10. Keep prior best 11.",9,2,{type:"table",rowLabel:"dp[i]",cells:[0,2,7,11,11,"?"],focus:[2,3,4],pointers:{4:"write"},caption:"max(11,7+3) = 11"},["SKIP","11"],["TAKE","10"],["DP[4]","11"]),
DF("House 5","Skip=11; take=11+1=12. Return dp[5]=12.",11,2,{type:"table",rowLabel:"dp[i]",cells:[0,2,7,11,11,12],focus:[3,4,5],pointers:{5:"answer"},caption:"max(11,11+1) = 12"},["SKIP","11"],["TAKE","12"],["OUTPUT","12"])],
BQ("Which dp state correctly represents house robber?","Best total from first i houses under adjacency rule","Value stored only at house i","Always largest house value","All arrays sorted","State describes subproblem with constraint."),
BQ("Why iterate 0/1 knapsack 1D capacities descending?","Avoid reusing the current item multiple times in the same iteration","Because amounts must be sorted","To guarantee constant time","To force unreachable states to zero","Descending ensures reads come from previous item state."),
["Explain memoization versus tabulation, recurrence and space optimization.","Define state and dependencies; memo caches reachable recursive states, tabulation computes in order. Explain base cases, recurrence, answer, complexity and reconstruction tradeoffs."],
"Derive House Robber recurrence without notes. Trace [2,7,9,3,1], test [], [5], [−4,−2] with choosing none allowed. Solve climbing stairs, minimum cost climbing stairs and 0/1 subset sum on paper before coding.",
"House robber returns 12, 0, 5, 0 respectively. Explain why dp[n] answers exactly first n houses. Then convert to two previous values while preserving recurrence.",
"Do not memorize recurrence without defining state and proving it. A forward loop for 0/1 knapsack can accidentally reuse an item.",DREF,"dsa")
]}
]);
