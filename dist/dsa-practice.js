// Independent Java coding prompts. Hints stay hidden until requested.
const dsaDrills={
"dsa-complexity":[
["Easy","Count unordered pairs","Given a non-negative int n, return the number of distinct pairs i < j without enumerating them. Return long.","n = 100000 → 4999950000","n = 0 → 0; n = 1 → 0","An element at index i can pair with n−1−i later elements. Sum that arithmetic series; widen before multiplication."],
["Easy","Count doubling steps","Given positive int n, count the iterations of a loop that starts i=1 and doubles i while i<n. Avoid overflow.","n = 17 → 5","n = 1 → 0; n = 2147483647 → 31","Use long for the loop counter. Each iteration doubles the previous value."],
["Medium","Two duplicate detectors","Implement brute-force and hash-based methods to check whether any integer occurs twice. Explain worst-case versus expected costs.","[1,2,3,2] → true","[] → false; [4,5] → false","For the second method, a Set remembers values you already saw. add returns false for an existing value."]],
"dsa-arrays-hash":[
["Easy","Static range totals","Build a long prefix sum array supporting inclusive range queries in O(1) after O(n) preprocessing.","[3,-2,7,4], l=1,r=3 → 9","l=0,r=0 → 3","Give the prefix array a leading zero, so you subtract prefix[l] from prefix[r+1]."],
["Easy","First unique lowercase letter","Return the index of the first non-repeating character in a string containing only a–z, or −1.","leetcode → 0; loveleetcode → 2","aabb → −1; empty → −1","Count 26 characters, then make a second pass in original order."],
["Medium","Count subarrays with sum k","Count all nonempty contiguous subarrays whose sum is k. Values may be negative; return long.","[1,−1,0], k=0 → 3","[0,0,0], k=0 → 6","Keep counts of earlier prefix sums. A previous prefix equal to current−k gives one valid subarray per occurrence."]],
"dsa-pointers-window":[
["Easy","Two Sum on sorted input","Return two distinct zero-based indices whose values sum to target in ascending sorted int array, or [−1,−1]. Use constant auxiliary space.","[1,2,4,7,11], target=9 → [1,3]","[2,2], target=4 → [0,1]","Begin at opposite ends. If sum is too small, only advancing the left pointer can help; widen the sum."],
["Medium","Longest distinct substring","For an ASCII string, return the length of its longest contiguous substring with no repeated character.","abcabcbb → 3","abba → 2; empty → 0","Shrink the left edge while the new character is already inside; track counts or most recent indices."],
["Medium","Smallest positive-sum window","For strictly positive integers and positive target, return the minimum length of a contiguous subarray with sum ≥ target; return 0 if absent.","[2,3,1,2,4,3], 7 → 2","[1,1], 3 → 0","Positive numbers let you expand to reach the target and shrink while the constraint remains satisfied."]],
"dsa-search-sort":[
["Easy","Lower bound with duplicates","In a sorted int array, return the first index with value ≥ target, or the length if absent.","[1,2,2,4], target=2 → 1","[], target=4 → 0; [1], target=9 → 1","Maintain a half-open search interval; when a[mid] ≥ target, retain mid as a candidate."],
["Medium","Stable merge sort","Implement merge sort on int[]; return a sorted array without changing the input. Explain how to retain order of equal elements in a record variant.","[5,1,3,1] → [1,1,3,5]","[] → []; [2] → [2]","Split recursively, merge two ordered runs into an auxiliary array; take the left item first on equal keys."],
["Hard","Minimum shipping capacity","Weights are positive and ordered; find minimum daily capacity that ships them in at most d days. You cannot split or reorder packages.","[1,2,3,4,5], d=3 → 6","[8], d=1 → 8","Binary search capacity between max weight and sum. Feasibility checks greedily fill each day; use long if totals can be large."]],
"dsa-linear":[
["Easy","Validate bracket nesting","Given only (,),[,],{,}, return whether brackets close in matching last-open-first-closed order.","([]{}) → true; ([)] → false","empty → true; ) → false","Push openers on an ArrayDeque; for a closer, check and pop the matching opener."],
["Medium","Detect linked-list cycle","Given head of a singly linked list, return whether following next pointers loops forever. O(1) auxiliary space.","1→2→3→2 → true","null → false; 1→null → false","Move one reference once and one twice; if the fast reference reaches null there is no cycle."],
["Medium","Next greater element","For each integer in an array, return the next strictly greater value to its right, or −1.","[2,1,2,4,3] → [4,2,4,−1,−1]","[5,5] → [−1,−1]","Use a stack of unresolved indices. When a larger value arrives, pop indices it answers."]],
"dsa-recursion":[
["Medium","Permutations","Return all permutations of an array of distinct integers, with no duplicates.","[1,2,3] → 6 sequences","[] → [[]]","Keep a path and used flags; append a choice, recurse, then restore both."],
["Medium","Combination sum","Given distinct positive candidates and non-negative target, return unique combinations whose sum is target. A candidate may be reused.","[2,3,6,7], 7 → [[2,2,3],[7]]","[4], 3 → []; target=0 → [[]]","Maintain a starting index so reordered choices do not create duplicates; prune when the remaining sum is negative."],
["Medium","Generate balanced parentheses","Generate every correctly balanced string of n pairs of parentheses exactly once.","n=3 → 5 strings","n=0 → [empty string]","Track how many opens and closes remain. Never close more than you have opened."]],
"dsa-trees-heaps":[
["Easy","Binary tree maximum depth","Return the maximum number of nodes on a path from root to leaf; empty tree has depth 0.","root 1 with children 2,3 and 2's left child 4 → 3","null → 0; single node → 1","Combine results from both subtrees with 1 + max."],
["Medium","Validate a strict BST","Return whether every node satisfies the global strict binary search tree order. Duplicates are disallowed.","root 5, right 7 with left 4 → false","root Integer.MIN_VALUE → true","Pass lower and upper bounds down the tree; long sentinels encompass all int values."],
["Medium","Top k largest items","Return the k largest integers (duplicates included) from an unsorted array, in any order; 1≤k≤n.","[3,2,1,5,6,4], k=2 → {5,6}","[7,7,1], k=2 → {7,7}","A min-heap of at most k elements retains the largest candidates; discard the smallest when size exceeds k."]],
"dsa-graphs":[
["Medium","Shortest path in a grid","For a rectangular grid of 0=open and 1=blocked, find minimum 4-neighbor steps from top-left to bottom-right or −1.","[[0,0,1],[1,0,0],[0,0,0]] → 4","[[0]] → 0; [[1]] → −1","BFS on cells; mark visited on enqueue and count edges by distance."],
["Medium","Count connected components","Given n numbered vertices and undirected edge pairs, count components including isolated vertices.","n=5, edges [[0,1],[1,2],[3,4]] → 2","n=3, edges=[] → 3","Start BFS or DFS from each still-unvisited vertex; each new start finds exactly one component."],
["Hard","Course scheduling","Given n courses and directed prerequisite edges u→v, return a valid completion order or empty if a cycle exists.","n=4, [[0,1],[0,2],[1,3],[2,3]] → [0,1,2,3] (one valid order)","n=2, [[0,1],[1,0]] → []","Track incoming-edge counts, remove zero-indegree courses, decrement their neighbors." ]],
"dsa-greedy":[
["Medium","Maximum compatible bookings","Return number of maximum mutually compatible half-open intervals [start,end), with start<end.","[[1,4],[2,3],[3,5],[5,7]] → 3","[] → 0; [[0,1],[1,2]] → 2","Sort by earliest finishing time; choose an interval exactly when its start ≥ last selected end."],
["Medium","Reach the last index","Given a nonempty array of non-negative maximum jump lengths, return whether you can reach the final index from index 0.","[2,3,1,1,4] → true","[3,2,1,0,4] → false; [0] → true","Maintain the farthest reachable index. Do not extend it using an index you cannot reach."],
["Medium","Minimum balloon arrows","Each balloon spans a closed interval [start,end]. An arrow at x bursts all intervals containing x. Return minimum arrows.","[[10,16],[2,8],[1,6],[7,12]] → 2","[[1,2],[2,3]] → 1; [] → 0","Sort by end. A shot at the earliest end covers every later interval that starts at or before that point."]],
"dsa-dp":[
["Easy","Climbing stairs","Count ways to reach stair n using jumps of 1 or 2. n is in [0,90]; use long.","n=5 → 8","n=0 → 1; n=1 → 1","The last jump comes from n−1 or n−2. The empty path counts as one way."],
["Medium","Minimum cost staircase","Given non-negative costs of steps, you may start at index 0 or 1, pay the step's cost when you leave it, and move 1 or 2 positions. Return minimum cost to reach beyond the array (length≥2).","[10,15,20] → 15","[1,100,1,1,1,100,1,1,100,1] → 6","Define dp[i] as minimum cost to reach position i; dp[0] and dp[1] are 0. Choose the cheaper previous paid step."],
["Medium","Subset sum","Given non-negative integers and target≥0, decide whether some subset (each index at most once) sums to target.","[3,34,4,12,5,2], target=9 → true","[2], target=4 → false; target=0 → true","Use a boolean DP over reachable sums. Iterate sums downward for each item to prevent reusing it in the same iteration."]]
};
function dsaPracticeMarkup(l){
 const items=dsaDrills[l.id]||[],done=state.dsaSolved||{};
 const n=items.filter((_,i)=>done[l.id+"-"+(i+1)]).length,total=Object.entries(dsaDrills).reduce((s,[id,a])=>s+a.filter((_,i)=>done[id+"-"+(i+1)]).length,0);
 return '<section id="dsa-drills"><div class="section-header"><div><h2>Java coding drills</h2><p class="section-title-desc">Attempt on paper, implement in Java, then test independently. Hints are hidden.</p></div><span id="dsaDrillCount" class="micro">'+n+'/3 solved · '+total+'/30 in Part 12</span></div><div class="dsa-practice-list">'+items.map(([level,title,prompt,example,edge,hint],i)=>{const id=l.id+"-"+(i+1);return '<article class="panel dsa-practice-card"><div class="dsa-practice-top"><span class="micro">'+esc(level)+'</span><label class="dsa-solved-label"><input type="checkbox" data-dsa-solved="'+id+'" '+(done[id]?"checked":"")+'> Solved independently</label></div><h3>'+esc(title)+'</h3><p>'+esc(prompt)+'</p><div class="dsa-test"><strong>Example</strong><code>'+esc(example)+'</code><strong>Edge case</strong><code>'+esc(edge)+'</code></div><details><summary>Reveal hint</summary><p>'+esc(hint)+'</p></details>'+(id==="dsa-arrays-hash-1"?prefixSumWalkthrough():"")+'</article>'}).join("")+'</div></section>';
}
function bindDsaPractice(l){
 const box=document.querySelector("#dsa-drills");if(!box)return;
 bindPrefixSumWalkthrough(box);
 box.querySelectorAll("[data-dsa-solved]").forEach(el=>el.addEventListener("change",()=>{state.dsaSolved={...(state.dsaSolved||{}),[el.dataset.dsaSolved]:el.checked};save();const total=Object.values(state.dsaSolved).filter(Boolean).length;const local=Array.from(box.querySelectorAll("[data-dsa-solved]")).filter(e=>e.checked).length;document.querySelector("#dsaDrillCount").textContent=local+"/3 solved · "+total+"/30 in Part 12";}));
}

function prefixSumWalkthrough() {
 const code = `class RangeTotals {
  private final long[] prefix;

  RangeTotals(int[] values) {
    prefix = new long[values.length + 1];
    for (int i = 0; i < values.length; i++) {
      prefix[i + 1] = prefix[i] + values[i];
    }
  }

  long sum(int left, int right) {
    if (left < 0 || left > right || right >= prefix.length - 1) {
      throw new IndexOutOfBoundsException("invalid inclusive range");
    }
    return prefix[right + 1] - prefix[left];
  }
}`;
 return `<details id="dsa-prefix-walkthrough"><summary>Compare approaches and trace the Java solution</summary>
  <h4>Recognize the pattern</h4><p>The array stays fixed while many range sums reuse the same entries. Addition lets us remove a smaller prefix from a larger one. Negative numbers work because subtraction cancels the earlier elements exactly.</p>
  <h4>Start with direct summation</h4><p>Validate the bounds, start a long accumulator at zero and add each value from left to right. That costs O(right − left + 1) time per query and O(1) auxiliary space. Use it when there are few queries or when updates make rebuilding an index expensive.</p>
  <h4>Build a prefix table</h4><p>Construct the table once in O(n) time and O(n) space. Each query reads two entries in O(1) time. If positions are updated often and range queries remain frequent, consider a Fenwick tree with O(log n) operations.</p>
  <pre class="atl-walkthrough-code">${esc(code)}</pre>
  <ol><li>The extra slot holds the empty prefix at index 0. Each loop iteration extends the previous prefix by one value.</li>
  <li>The guard rejects reversed and out-of-bounds ranges, including any query on an empty array.</li>
  <li>Subtract the total before left from the total through right. Use long from the first addition to handle totals beyond the int range.</li></ol>
  <h4>Trace [3, −2, 7, 4]</h4>
  <label>Inclusive left <select data-prefix-left>${[0,1,2,3].map(i => `<option ${i===1?"selected":""}>${i}</option>`).join("")}</select></label>
  <label>Inclusive right <select data-prefix-right>${[0,1,2,3].map(i => `<option ${i===3?"selected":""}>${i}</option>`).join("")}</select></label>
  <p data-prefix-output role="status"></p>
  <h4>Test the boundary</h4><p>Check a one-element range, an all-negative array, two Integer.MAX_VALUE values, and a range on an empty array. Compare every legal range in a random small array against direct summation.</p>
  <h4>Interview follow-up</h4><p>Can a pair of prefix minima answer arbitrary range minimum queries? Construct two arrays whose prefix minima match but whose smallest value after index 0 differs. What extra information would a segment tree preserve?</p>
 </details>`;
}

function bindPrefixSumWalkthrough(root) {
 const trace = root.querySelector("#dsa-prefix-walkthrough");
 if (!trace) return;
 const left = trace.querySelector("[data-prefix-left]");
 const right = trace.querySelector("[data-prefix-right]");
 const result = trace.querySelector("[data-prefix-output]");
 const prefix = [3,-2,7,4].reduce((values, value) => [...values, values.at(-1) + value], [0]);
 const render = () => {
   const a = Number(left.value), b = Number(right.value);
   result.textContent = a > b ? "The bounds are reversed. The implementation rejects this query." :
     `Prefix table [${prefix.join(", ")}]. Read prefix[${b + 1}] and prefix[${a}]. ${prefix[b + 1]} − (${prefix[a]}) = ${prefix[b + 1] - prefix[a]}.`;
 };
 trace.addEventListener("change", render);
 render();
}
