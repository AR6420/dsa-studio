// Unit: heaps  (binary-heap, heapify, heap-patterns)
(function () {
  const { util } = DSA;

  /* ---------- shared helpers (pure, local to this file) ---------- */
  const LT = (x, y) => x < y; // min-heap order
  const GT = (x, y) => x > y; // max-heap order

  // Build the tree view model of a heap stored in an array (ids: pfx + index).
  function treeOf(a, pfx, lab) {
    lab = lab || ((x) => String(x));
    const mk = (i) => {
      if (i >= a.length) return null;
      const n = { id: pfx + i, label: lab(a[i]) };
      const l = mk(2 * i + 1), r = mk(2 * i + 2);
      if (l || r) { n.left = l; n.right = r; }
      return n;
    };
    return mk(0);
  }
  function treeView(a, st, label, pfx, lab) {
    pfx = pfx || 'n';
    const states = {};
    for (const k in st) if (+k < a.length) states[pfx + k] = st[k];
    const notes = {};
    for (let i = 0; i < a.length; i++) notes[pfx + i] = '' + i;
    return { kind: 'tree', label, root: treeOf(a, pfx, lab), states, notes };
  }
  function arrView(a, st, label, lab) {
    const states = {};
    for (const k in st) if (+k < a.length) states[k] = st[k];
    return { kind: 'array', label, items: lab ? a.map(lab) : a.slice(), states };
  }
  function heapViews(a, st, name) {
    return [treeView(a, st, name + ' (tree view)'), arrView(a, st, name + ' (array storage)')];
  }

  // Silent push / pop (no frames) for heaps of arbitrary items.
  function hpush(a, x, less) {
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (less(a[i], a[p])) { [a[i], a[p]] = [a[p], a[i]]; i = p; } else break;
    }
    return i;
  }
  function hpop(a, less) {
    const top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let s = i;
        if (l < a.length && less(a[l], a[s])) s = l;
        if (r < a.length && less(a[r], a[s])) s = r;
        if (s === i) break;
        [a[i], a[s]] = [a[s], a[i]]; i = s;
      }
    }
    return top;
  }

  // Generator: sift element at i up. V(states) builds the views. kind = 'min' | 'max'.
  function* siftUp(a, i, L, V, kind, stat) {
    const less = kind === 'min' ? LT : GT;
    const word = kind === 'min' ? 'smaller' : 'larger';
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (stat) stat.cmp++;
      yield { line: L.cmp, msg: `Compare ${a[i]} with its parent ${a[p]}.`, vars: { i, parent: p }, views: V({ [i]: 'compare', [p]: 'compare' }) };
      if (less(a[i], a[p])) {
        [a[i], a[p]] = [a[p], a[i]];
        if (stat) stat.swap++;
        yield { line: L.swap, msg: `${a[p]} is ${word} than its parent, so swap: ${a[p]} moves up.`, vars: { i: p }, views: V({ [i]: 'swap', [p]: 'swap' }) };
        i = p;
      } else {
        yield { line: L.stop, msg: `${a[i]} is not ${word} than ${a[p]}. It stays here.`, vars: { i }, views: V({ [i]: 'done', [p]: 'done' }) };
        return i;
      }
    }
    yield { line: L.stop, msg: `${a[i]} reached the top. Stop.`, vars: { i }, views: V({ [i]: 'done' }) };
    return i;
  }

  // Generator: sift element at i down inside a[0..n-1].
  function* siftDown(a, i, n, L, V, kind, stat) {
    const less = kind === 'min' ? LT : GT;
    const word = kind === 'min' ? 'smallest' : 'largest';
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      if (l >= n) {
        yield { line: L.leaf || L.stop, msg: `${a[i]} has no children left. It stays here.`, vars: { i, size: n }, views: V({ [i]: 'done' }) };
        return i;
      }
      let s = i;
      const st = { [i]: 'current', [l]: 'compare' };
      if (stat) stat.cmp++;
      if (less(a[l], a[s])) s = l;
      if (r < n) { st[r] = 'compare'; if (stat) stat.cmp++; if (less(a[r], a[s])) s = r; }
      const kids = r < n ? `children ${a[l]} and ${a[r]}` : `its only child ${a[l]}`;
      yield { line: L.cmp, msg: `Look at ${a[i]} and ${kids}. The ${word} is ${a[s]}.`, vars: { i, left: l, right: r < n ? r : '-', pick: s }, views: V(st) };
      if (s === i) {
        yield { line: L.stop, msg: `${a[i]} already beats its children. Stop.`, vars: { i }, views: V({ [i]: 'done' }) };
        return i;
      }
      [a[i], a[s]] = [a[s], a[i]];
      if (stat) stat.swap++;
      yield { line: L.swap, msg: `Swap: ${a[s]} sinks down, ${a[i]} (the ${word}) rises.`, vars: { i: s }, views: V({ [i]: 'swap', [s]: 'swap' }) };
      i = s;
    }
  }

  /* =====================================================================
     TOPIC 1: BINARY HEAP
     ===================================================================== */
  DSA.topic({
    id: 'binary-heap',
    title: 'Binary Heap',
    level: 'intermediate',
    minutes: 50,
    summary: 'A complete binary tree stored in an array where every parent beats its children: peek the min/max in O(1), insert and extract in O(log n).',
    tags: ['heap', 'priority queue', 'binary heap', 'sift up', 'sift down'],
    prereqs: ['binary-tree-basics', 'arrays-basics'],


    glance: {
      idea: 'A tree packed into an array where every parent beats its children, so the <b>smallest (or biggest)</b> item is always on top. Add or remove in O(log n) by moving one item up or down one path.',
      analogy: 'a tournament bracket where the winner sits at the top: change one player and only the games on their path get replayed.',
      steps: [
        '<b>Peek</b>: read <code>A[0]</code>. O(1).',
        '<b>Insert</b>: put x at the end, then swap it upward while it beats its parent (sift up).',
        '<b>Extract</b>: save <code>A[0]</code>, move the last item to the top, then swap it downward with its <b>smaller</b> child until it fits (sift down).',
        'Index math (0-based): children <code>2i+1</code>, <code>2i+2</code>; parent <code>(i-1)/2</code>.',
      ],
      when: [
        '"Give me the smallest / largest / most urgent <b>again and again</b> while items keep arriving."',
        'Priority queue, scheduling, "k largest", Dijkstra, merge k sorted lists, median of a stream.',
        'You only need the best item, not a fully sorted list.',
      ],
      gotchas: [
        'Sift down must swap with the <b>smaller</b> child (min-heap), not just any child.',
        'Check the right child exists before reading it (<code>r &lt; size</code>).',
        'Extract on an empty heap, or a heap of size 1.',
        'A heap is not sorted, and searching for a value is still O(n).',
      ],
    },
    story: [
      { title: 'Who is next?', html: `<p class="big">You keep needing the smallest item, over and over.</p><div class="eg">ER patients arrive all day.\nThe doctor always takes the most urgent one.</div><p>Sorting after every arrival is slow. A <dfn title="a tree stored in an array, with the smallest item on top">heap</dfn> keeps just the best item ready.</p>` },
      { title: 'The one rule', html: `<p>In a <b>min-heap</b>, every parent is <b>smaller</b> than its children. So the smallest item must be at the very top.</p><div class="eg">      1\n    /   \\\n   3     2\n  / \\\n 7   4</div><p>Siblings (3 and 2) can be in any order. Only parent vs child matters.</p>` },
      { title: 'A tree inside an array', html: `<p>Fill the tree row by row, left to right. Write it as a plain list.</p><div class="eg">list:  [1, 3, 2, 7, 4]\nindex:  0  1  2  3  4\nchildren of i: 2i+1 and 2i+2\nparent of i:   (i-1)/2, rounded down</div><p>No pointers needed. Index 4 has parent (4-1)/2 = 1 (3/2 rounds down to 1).</p>` },
      { title: 'Insert: add at the end, float up', html: `<p>Put the new item in the next free slot. If it is smaller than its parent, swap. Repeat.</p><div class="eg">[2, 5, 3]  insert 1\n[2, 5, 3, 1]   1 &lt; parent 5: swap\n[2, 1, 3, 5]   1 &lt; parent 2: swap\n[1, 2, 3, 5]   at the top: done</div>` },
      { title: 'Extract: take the top, sink down', html: `<p>Remove the top. Move the <b>last</b> item up to fill the gap. Then swap it down with its <b>smaller</b> child until it fits.</p><div class="eg">[1, 3, 2, 7, 4]  take 1\n[4, 3, 2, 7]     last (4) goes on top\n[2, 3, 4, 7]     swap with smaller child 2</div><p>Smaller child, so the other child is still bigger than its new parent.</p>` },
      { title: 'Why it is fast', html: `<p>The tree is short: <b>log n</b> is how many times you can halve n before reaching 1. Each operation walks just one path down or up.</p><div class="eg">1,000,000 items ≈ 20 levels\n= at most about 20 swaps</div><p>Peek is instant. Insert and extract take <b>O(log n)</b> steps, meaning "about 20, not 1,000,000". Press Play and watch an item float up or sink down.</p>` },
    ],

    lesson: [
      {
        h: 'The problem a heap solves',
        html: `<p>Imagine an emergency room. Patients arrive at random times, each with a severity score. The doctor always wants the <b>most severe patient next</b>. You need two operations, over and over: <i>add a patient</i> and <i>remove the most urgent one</i>. This abstract data type is a <b>priority queue</b>.</p>
        <p>Compare the obvious options for n items:</p>
        <table><tr><th>Structure</th><th>insert</th><th>find-min</th><th>extract-min</th></tr>
        <tr><td>Unsorted array</td><td>O(1)</td><td>O(n)</td><td>O(n)</td></tr>
        <tr><td>Sorted array</td><td>O(n) shifting</td><td>O(1)</td><td>O(1) if sorted descending, popped from the end</td></tr>
        <tr><td>Balanced BST</td><td>O(log n)</td><td>O(log n)</td><td>O(log n)</td></tr>
        <tr><td><b>Binary heap</b></td><td><b>O(log n)</b></td><td><b>O(1)</b></td><td><b>O(log n)</b></td></tr></table>
        <p>A heap gives up the ability to keep <i>everything</i> sorted (a BST does that) and keeps only what the priority queue needs: the best element is always at the top. That weaker promise is cheaper to maintain, uses a plain array with no pointers, and is very fast in practice.</p>
        <div class="callout"><b>Heap vs priority queue.</b> "Priority queue" is the interface (insert, peek, extract). "Binary heap" is the most common implementation. Python's <code>heapq</code>, Java's <code>PriorityQueue</code> and C++'s <code>std::priority_queue</code> are all binary heaps underneath.</div>`,
      },
      {
        h: 'Two rules: shape and order',
        html: `<p>A binary heap is a binary tree obeying two rules at once.</p>
        <ol><li><b>Shape property</b>: the tree is <i>complete</i>. Every level is full except possibly the last, and the last level is filled from left to right with no gaps.</li>
        <li><b>Heap-order property</b>: in a <b>min-heap</b> every node is <code>&lt;=</code> its children (so the root is the minimum). In a <b>max-heap</b> every node is <code>&gt;=</code> its children (so the root is the maximum).</li></ol>
        <p>Notice what the order property does <i>not</i> say. Siblings are in no particular order, and a node on one level may be larger than a node on the level below in another branch. Only ancestor-to-descendant order is promised. In the min-heap <code>[1, 5, 2, 9, 6, 4, 3]</code> the value 5 (level 1) is bigger than 4 (level 2) because they sit on different branches.</p>
        <p>The shape rule is what makes the next idea possible: a complete tree has no holes, so it can be stored in a plain array with <b>no pointers at all</b>.</p>`,
      },
      {
        h: 'Array layout and index arithmetic',
        html: `<p>Read the tree level by level, left to right, and write the values into an array. For a node at 0-based index <code>i</code>:</p>
        <table><tr><th>Relation</th><th>Index</th></tr>
        <tr><td>left child</td><td><code>2i + 1</code></td></tr>
        <tr><td>right child</td><td><code>2i + 2</code></td></tr>
        <tr><td>parent</td><td><code>(i - 1) / 2</code> (integer division)</td></tr></table>
        <p>Example: the heap <code>[1, 3, 2, 7, 4, 5]</code> is the tree with 1 at the root; 3 and 2 as its children; 7 and 4 under 3; 5 under 2. Index 4 (value 4) has parent <code>(4-1)/2 = 1</code> (value 3). Index 2 (value 2) has children at 5 and 6, but only index 5 exists (value 5), so node 2 has just a left child.</p>
        <p class="muted">Many textbooks use 1-based indexing where the children of i are 2i and 2i+1 and the parent is i/2. Same idea, different offset. Pick one convention and never mix them: off-by-one errors here are the most common heap bug.</p>
        <p>Because the tree is complete, the height is exactly <code>floor(log2 n)</code> edges. That is the source of every O(log n) bound below: no operation ever walks more than one root-to-leaf path.</p>`,
      },
      {
        h: 'Insert: append, then sift up',
        html: `<p>To keep the <i>shape</i> property, a new value must go in the first free slot: the end of the array. That may break the <i>order</i> property, but only along one path: between the new node and its ancestors. Repair it by <b>sifting up</b> (also called bubble-up, percolate-up or swim):</p>
        <ol><li>Append <code>x</code>; let <code>i</code> be its index.</li>
        <li>While <code>i &gt; 0</code> and <code>A[i] &lt; A[parent(i)]</code> (min-heap): swap with the parent and move <code>i</code> up.</li>
        <li>Stop when the parent is no larger, or at the root.</li></ol>
        <p><b>Worked example.</b> Min-heap <code>[2, 5, 3, 9, 6, 4]</code>, insert 1.</p>
        <table><tr><th>Step</th><th>Array</th><th>What happens</th></tr>
        <tr><td>append</td><td>[2,5,3,9,6,4,<b>1</b>]</td><td>1 sits at index 6, parent index 2 holds 3</td></tr>
        <tr><td>1 &lt; 3</td><td>[2,5,<b>1</b>,9,6,4,3]</td><td>swap; now at index 2, parent index 0 holds 2</td></tr>
        <tr><td>1 &lt; 2</td><td>[<b>1</b>,5,2,9,6,4,3]</td><td>swap; reached the root, stop</td></tr></table>
        <p>At most one swap per level, so O(log n). If the new value is already large, it stays put and insert is O(1). On average, random inserts move up only about 2 levels (most of the nodes live near the bottom).</p>`,
      },
      {
        h: 'Extract-min: swap the last into the root, then sift down',
        html: `<p>The minimum is the root, but removing it leaves a hole at the top. Shifting everything would be O(n). The trick: <b>move the last array element into the root</b>. The shape stays complete (the array just got one shorter), but the root is now probably too big. Repair by <b>sifting down</b>:</p>
        <ol><li>Let <code>i = 0</code>.</li>
        <li>Find the smallest among <code>A[i]</code>, its left child and its right child (children may not exist).</li>
        <li>If <code>A[i]</code> is already the smallest, stop. Otherwise swap with that smallest child and continue from there.</li></ol>
        <p><b>Worked example.</b> Min-heap <code>[1, 3, 2, 7, 4, 5]</code>, extract-min returns 1.</p>
        <table><tr><th>Step</th><th>Array</th><th>What happens</th></tr>
        <tr><td>move last to root</td><td>[<b>5</b>,3,2,7,4]</td><td>size is now 5</td></tr>
        <tr><td>children 3, 2</td><td>[<b>2</b>,3,<b>5</b>,7,4]</td><td>2 is the smaller child: swap with it, not with 3</td></tr>
        <tr><td>index 2 has no children</td><td>[2,3,5,7,4]</td><td>stop</td></tr></table>
        <div class="callout warn"><b>Why the smaller child?</b> If you swapped with the larger child (3 vs 2: say you picked 3), the other child 2 would end up as a child of 3, but 2 &lt; 3 breaks the min-heap rule. Swapping with the smaller child guarantees the new parent is &lt;= the other child as well. In a max-heap it is the <i>larger</i> child.</div>`,
      },
      {
        h: 'Why it is correct (the invariant)',
        html: `<p><b>Sift-up invariant.</b> At each step, every parent-child pair in the array is ordered <i>except possibly</i> the pair (i, parent(i)). Also, the value at <code>i</code>'s old parent position is still &lt;= everything in the subtree of the node that moved down, because the swapped-down value was a valid heap ancestor of that subtree. When the pair finally passes or the root is reached, no violation is left.</p>
        <p><b>Sift-down invariant.</b> The only possible violation is between node <code>i</code> and its children; both child subtrees are valid heaps. After swapping with the smaller child c, the other child subtree is untouched and its root is &gt;= c (since c was the smaller), so the pair (c, sibling) is fine. The violation can now only be between the demoted value and its new children, so the problem shrinks by one level each step. The loop ends at a leaf at the latest, after at most <code>floor(log2 n)</code> swaps.</p>
        <p><b>Edge cases and common bugs.</b></p>
        <ul><li>Extract on an empty heap: check first and raise or return a sentinel.</li>
        <li>Extract when size is 1: remove the last and do not try to place it at the root of an empty array.</li>
        <li>Node with only a left child: always test <code>right &lt; size</code> before reading the right child.</li>
        <li>Sifting down must compare against the <i>current size</i>, not the original array length.</li>
        <li>Duplicates are fine: with <code>&lt;</code> rather than <code>&lt;=</code> you simply stop earlier.</li></ul>`,
      },
      {
        h: 'Variants, limits and how to spot a heap in interviews',
        html: `<ul><li><b>Max-heap</b>: flip every comparison. Python's <code>heapq</code> only has a min-heap, so push <code>-x</code> (or tuples <code>(-priority, item)</code>) to simulate a max-heap.</li>
        <li><b>Decrease-key / delete arbitrary element</b>: a plain heap cannot find an element in less than O(n). Dijkstra's algorithm sidesteps this by <i>lazy deletion</i>: push a new entry and ignore stale ones when they pop out.</li>
        <li><b>d-ary heap</b>: each node has d children; shallower tree (faster sift-up) but a costlier sift-down.</li>
        <li><b>Pairing / Fibonacci heaps</b> have better theoretical decrease-key; rarely used in interviews.</li>
        <li><b>Not a search structure</b>: finding an arbitrary value is O(n). If you need sorted iteration or predecessor queries, use a balanced BST.</li></ul>
        <p><b>Interview signals.</b> Reach for a heap when you read: "k largest / smallest", "kth element", "repeatedly take the best / cheapest / earliest", "merge k sorted things", "schedule by priority", "median of a stream", "next event in a simulation", or "shortest path with weights". If the statement asks for the single maximum once, a loop is enough; a heap pays off when the "best remaining" is asked <i>many times while the data changes</i>.</p>`,
      },
    ],
    takeaways: [
      'A binary heap is a <b>complete</b> binary tree with the <b>heap-order</b> property, stored in an array: children of i at 2i+1 and 2i+2, parent at (i-1)/2.',
      '<b>peek</b> is O(1); <b>insert</b> (append + sift up) and <b>extract</b> (last to root + sift down) are O(log n) because the height is floor(log2 n).',
      'Sift down swaps with the <b>smaller</b> child in a min-heap (larger in a max-heap).',
      'A heap is <i>not</i> sorted and cannot search quickly: finding an arbitrary value is O(n).',
      'Python <code>heapq</code> is a min-heap; negate values for a max-heap.',
    ],

    pseudocode: [
      'insert(x):',
      '  A.append(x); i = last index',
      '  while i > 0 and A[i] < A[(i-1)/2]:     // smaller than parent?',
      '    swap(A[i], A[(i-1)/2])',
      '    i = (i-1)/2',
      'extractMin():',
      '  if A is empty: error "empty heap"',
      '  min = A[0]; A[0] = A.removeLast(); i = 0',
      '  while 2i+1 < size:                      // i has at least a left child',
      '    s = index of smallest of A[i], A[2i+1], A[2i+2]',
      '    if s == i: break                      // heap property restored',
      '    swap(A[i], A[s]); i = s',
      '  return min',
      'peek(): return A[0]                       // O(1)',
    ],

    code: {
      python: `
class MinHeap:
    """Binary min-heap stored in a Python list (0-based)."""

    def __init__(self):
        self.a = []

    def __len__(self):
        return len(self.a)

    def peek(self):
        if not self.a:
            raise IndexError("peek from empty heap")
        return self.a[0]

    def push(self, x):
        a = self.a
        a.append(x)                      # shape: fill next free slot
        i = len(a) - 1
        while i > 0:                     # order: sift up
            p = (i - 1) // 2
            if a[i] < a[p]:
                a[i], a[p] = a[p], a[i]
                i = p
            else:
                break

    def pop(self):
        a = self.a
        if not a:
            raise IndexError("pop from empty heap")
        top = a[0]
        last = a.pop()                   # shrink first
        if a:                            # size was > 1: put last at root
            a[0] = last
            i, n = 0, len(a)
            while True:                  # sift down
                l, r, s = 2 * i + 1, 2 * i + 2, i
                if l < n and a[l] < a[s]:
                    s = l
                if r < n and a[r] < a[s]:
                    s = r
                if s == i:
                    break
                a[i], a[s] = a[s], a[i]
                i = s
        return top


h = MinHeap()
for x in [5, 3, 8, 1, 9, 2]:
    h.push(x)
assert h.peek() == 1
out = [h.pop() for _ in range(len(h))]
assert out == [1, 2, 3, 5, 8, 9]       # extracting everything yields sorted order
print("sorted by popping:", out)
`,
      java: `
import java.util.Arrays;

public class MinHeap {
    private int[] a = new int[16];
    private int size = 0;

    public int peek() {
        if (size == 0) throw new IllegalStateException("empty heap");
        return a[0];
    }

    public void push(int x) {
        if (size == a.length) a = Arrays.copyOf(a, size * 2);   // grow
        a[size] = x;
        int i = size++;
        while (i > 0) {                       // sift up
            int p = (i - 1) / 2;
            if (a[i] < a[p]) { int t = a[i]; a[i] = a[p]; a[p] = t; i = p; }
            else break;
        }
    }

    public int pop() {
        if (size == 0) throw new IllegalStateException("empty heap");
        int top = a[0];
        a[0] = a[--size];                     // last element goes to the root
        int i = 0;
        while (2 * i + 1 < size) {            // sift down
            int l = 2 * i + 1, r = l + 1, s = i;
            if (a[l] < a[s]) s = l;
            if (r < size && a[r] < a[s]) s = r;
            if (s == i) break;
            int t = a[i]; a[i] = a[s]; a[s] = t;
            i = s;
        }
        return top;
    }

    public static void main(String[] args) {
        MinHeap h = new MinHeap();
        for (int x : new int[]{5, 3, 8, 1, 9, 2}) h.push(x);
        StringBuilder sb = new StringBuilder();
        while (h.size > 0) sb.append(h.pop()).append(' ');
        System.out.println(sb);               // 1 2 3 5 8 9
    }
}
`,
      cpp: `
#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

struct MinHeap {
    vector<int> a;

    int peek() const {
        if (a.empty()) throw runtime_error("empty heap");
        return a[0];
    }

    void push(int x) {
        a.push_back(x);
        int i = (int)a.size() - 1;
        while (i > 0) {                       // sift up
            int p = (i - 1) / 2;
            if (a[i] < a[p]) { swap(a[i], a[p]); i = p; }
            else break;
        }
    }

    int pop() {
        if (a.empty()) throw runtime_error("empty heap");
        int top = a[0];
        a[0] = a.back();                      // last goes to the root
        a.pop_back();
        int n = (int)a.size(), i = 0;
        while (2 * i + 1 < n) {               // sift down
            int l = 2 * i + 1, r = l + 1, s = i;
            if (a[l] < a[s]) s = l;
            if (r < n && a[r] < a[s]) s = r;
            if (s == i) break;
            swap(a[i], a[s]);
            i = s;
        }
        return top;
    }
};

int main() {
    MinHeap h;
    for (int x : {5, 3, 8, 1, 9, 2}) h.push(x);
    while (!h.a.empty()) cout << h.pop() << ' ';   // 1 2 3 5 8 9
    cout << endl;
    // In real code: priority_queue<int, vector<int>, greater<int>> pq;
}
`,
    },

    complexity: [
      { label: 'peek (min/max)', time: 'O(1)', space: 'O(1)' },
      { label: 'insert', time: 'O(log n)', space: 'O(1)', note: 'O(1) on average for random data; amortised O(1) array growth' },
      { label: 'extract-min / max', time: 'O(log n)', space: 'O(1)', note: 'one swap per level on the way down' },
      { label: 'search arbitrary value', time: 'O(n)', space: 'O(1)', note: 'heap order does not help searching' },
      { label: 'build from n items (inserts)', time: 'O(n log n)', space: 'O(n)', note: 'bottom-up heapify does it in O(n), see next topic' },
    ],
    complexityNote: '<p>The height of a complete tree with n nodes is <code>floor(log2 n)</code>, and each operation touches at most one node per level. Draining a heap (n extracts) costs O(n log n), which is exactly heap sort.</p>',

    viz: [
      {
        title: 'Min-Heap Playground',
        legend: { current: 'item being placed', compare: 'items being compared', swap: 'items just swapped', done: 'settled in place', found: 'the top (min)' },
        mode: 'ds',
        inputs: [{ name: 'init', label: 'Initial values (inserted one by one)', type: 'numbers', default: '5, 3, 8, 1, 9, 2' }],
        init: ({ init }) => {
          const a = [];
          for (const x of init.slice(0, 15)) hpush(a, x, LT);
          return { a };
        },
        render: (s) => ({
          msg: s.a.length ? `${s.a.length} item(s). The top is the smallest: <b>${s.a[0]}</b>.` : 'The heap is empty. Insert a value.',
          vars: { size: s.a.length },
          views: heapViews(s.a, {}, 'Min-heap'),
        }),
        ops: [
          {
            label: 'Insert', arg: { type: 'number', default: '4', label: 'value' },
            run: function* (s, x) {
              if (s.a.length >= 15) throw new Error('Playground limit: 15 items.');
              const a = s.a;
              const V = (st) => heapViews(a, st, 'Min-heap');
              yield { line: 1, msg: `Insert ${x}: it goes in the first free slot at the end.`, vars: { x, size: a.length }, views: V({}) };
              a.push(x);
              let i = a.length - 1;
              yield { line: 2, msg: `${x} added at the end. Now check it against its parent.`, vars: { i }, views: V({ [i]: 'current' }) };
              yield* siftUp(a, i, { cmp: 3, swap: [4, 5], stop: 3 }, V, 'min');
            },
          },
          {
            label: 'Extract min',
            run: function* (s) {
              const a = s.a;
              const V = (st) => heapViews(a, st, 'Min-heap');
              if (!a.length) { yield { line: 7, msg: '<b>Empty heap</b>: nothing to extract.', views: V({}) }; return; }
              yield { line: [6, 7], msg: `The smallest is the top, <b>${a[0]}</b>. Take it out.`, vars: { min: a[0], size: a.length }, views: V({ 0: 'found' }) };
              const min = a[0];
              if (a.length === 1) {
                a.pop();
                yield { line: 8, msg: `It was the only element. The heap is now empty. Returned ${min}.`, vars: { returned: min }, views: V({}) };
                return;
              }
              const last = a.pop();
              a[0] = last;
              yield { line: 8, msg: `Move the last item (${last}) to the top to fill the gap. It is probably too big there.`, vars: { min, i: 0 }, views: V({ 0: 'current' }) };
              yield* siftDown(a, 0, a.length, { cmp: [9, 10], stop: 11, swap: 12, leaf: 9 }, V, 'min');
              yield { line: 13, msg: `Returned ${min}. New smallest: ${a[0]}.`, vars: { returned: min }, views: V({ 0: 'found' }) };
            },
          },
          {
            label: 'Peek',
            run: function* (s) {
              const a = s.a;
              const V = (st) => heapViews(a, st, 'Min-heap');
              if (!a.length) { yield { line: 14, msg: 'Empty heap: nothing to peek.', views: V({}) }; return; }
              yield { line: 14, msg: `Peek just reads the top: <b>${a[0]}</b>. Instant.`, vars: { returned: a[0] }, views: V({ 0: 'found' }) };
            },
          },
        ],
      },
      {
        title: 'Insert All, Then Extract All',
        legend: { current: 'item being placed', compare: 'items being compared', swap: 'items just swapped', done: 'settled in place', found: 'the top (min)' },
        inputs: [{ name: 'arr', label: 'Values (max 12)', type: 'numbers', default: '7, 3, 9, 1, 6, 2' }],
        presets: [
          { label: 'Descending (worst for insert)', values: { arr: '9, 8, 7, 6, 5, 4, 3, 2' } },
          { label: 'Ascending (best for insert)', values: { arr: '1, 2, 3, 4, 5, 6, 7, 8' } },
          { label: 'Duplicates', values: { arr: '4, 2, 4, 2, 3, 3' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(5, 9), 1, 30).join(', ') }),
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 12) throw new Error('Enter between 1 and 12 numbers.');
          const a = [], out = [];
          const V = (st) => [...heapViews(a, st, 'Min-heap'), arrView(out, {}, 'Extracted so far (should be sorted)')];
          yield { line: 1, msg: `Plan: insert all ${arr.length} values, then take the smallest out ${arr.length} times. They will come out sorted.`, vars: { n: arr.length }, views: V({}) };
          for (const x of arr) {
            a.push(x);
            const i = a.length - 1;
            yield { line: 2, msg: `Insert ${x} at the end.`, vars: { x }, views: V({ [i]: 'current' }) };
            yield* siftUp(a, i, { cmp: 3, swap: [4, 5], stop: 3 }, V, 'min');
          }
          yield { line: 14, msg: `Heap built. ${a[0]} is the smallest. Now take everything out.`, vars: { min: a[0] }, views: V({ 0: 'found' }) };
          while (a.length) {
            const min = a[0];
            if (a.length === 1) { a.pop(); out.push(min); yield { line: 8, msg: `Last element ${min} extracted.`, vars: { returned: min }, views: V({}) }; break; }
            const last = a.pop();
            a[0] = last;
            out.push(min);
            yield { line: [6, 8], msg: `Take ${min}; move the last item ${last} to the top.`, vars: { returned: min }, views: V({ 0: 'current' }) };
            yield* siftDown(a, 0, a.length, { cmp: [9, 10], stop: 11, swap: 12, leaf: 9 }, V, 'min');
          }
          yield { line: 13, msg: `Done. Order out: ${out.join(', ')}. Sorted! This is heap sort.`, vars: { sorted: out.join(' ') }, views: V({}) };
        },
      },
    ],

    quiz: [
      { q: 'In a 0-based array heap, what is the index of the parent of the node at index 5?', options: ['1', '2', '3', '4'], answer: 1, explain: 'parent(i) = (i - 1) / 2 with integer division: (5 - 1) / 2 = 2.' },
      { q: 'Min-heap A = [2, 5, 3, 9, 6, 4]. You insert 1. What is the array afterwards?', options: ['[2, 5, 3, 9, 6, 4, 1]', '[1, 2, 5, 9, 6, 4, 3]', '[1, 5, 3, 9, 6, 4, 2]', '[1, 5, 2, 9, 6, 4, 3]'], answer: 3, explain: '1 is appended at index 6, swaps with its parent 3 at index 2, then with its parent 2 at index 0. Result [1, 5, 2, 9, 6, 4, 3].' },
      { q: 'Min-heap A = [1, 3, 2, 7, 4, 5]. After one extract-min, what is the array?', options: ['[2, 3, 5, 7, 4]', '[3, 2, 5, 7, 4]', '[2, 3, 7, 5, 4]', '[5, 3, 2, 7, 4]'], answer: 0, explain: 'Move last (5) to the root: [5,3,2,7,4]. The smaller child of 5 is 2 (index 2), so swap: [2,3,5,7,4]. Index 2 has no children left.' },
      { q: 'What is the time complexity of peek (reading the minimum) on a binary min-heap?', options: ['O(log n)', 'O(n)', 'O(1)', 'O(n log n)'], answer: 2, explain: 'The minimum is always stored at index 0, so no search or restructuring is needed.' },
      { q: 'In a min-heap sift-down, which child do you swap the node with?', options: ['The left child always', 'The larger child', 'A random child', 'The smaller child'], answer: 3, explain: 'Swapping with the smaller child makes it the new parent of its sibling, which keeps parent &lt;= sibling. Swapping with the larger child would break that.' },
      { q: 'How long does it take to find whether a given value x is present in a binary heap of n items (no extra structures)?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'], answer: 0, explain: 'Heap order only relates ancestors and descendants. You cannot discard half of the array, so you may have to scan everything.' },
      { q: 'A heap holds n = 1000 items. What is the maximum number of swaps a single insert can perform?', options: ['500', '10', '9', '999'], answer: 2, explain: 'The height is floor(log2 1000) = 9 edges (2^9 = 512 &lt;= 1000 &lt; 1024), so at most 9 swaps up the path to the root.' },
      { q: 'Python heapq provides which kind of heap, and how do you get a max-heap from it?', options: ['A max-heap; negate values for min', 'A min-heap; push negated values for max', 'Both, selected by a flag', 'A balanced BST'], answer: 1, explain: 'heapq is a min-heap on a list. For max-heap behaviour push -x (or (-priority, item)) and negate again when popping.' },
    ],

    problems: [
      { title: 'Last Stone Weight', url: 'https://leetcode.com/problems/last-stone-weight/', difficulty: 'Easy', note: 'Max-heap: smash the two heaviest, push the difference back.' },
      { title: 'Kth Largest Element in a Stream', url: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/', difficulty: 'Easy', note: 'Keep a min-heap of size k; its root is the answer.' },
      { title: 'Kth Largest Element in an Array', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', difficulty: 'Medium', note: 'Min-heap of size k, O(n log k).' },
      { title: 'Design Twitter', url: 'https://leetcode.com/problems/design-twitter/', difficulty: 'Medium', note: 'Merge recent tweets of followees with a heap.' },
      { title: 'Task Scheduler', url: 'https://leetcode.com/problems/task-scheduler/', difficulty: 'Medium', note: 'Max-heap of remaining counts plus a cooldown queue.' },
      { title: 'Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/', difficulty: 'Medium', note: 'Implement it with your own heap (heap sort) instead of the library sort.' },
    ],
  });

  /* =====================================================================
     TOPIC 2: HEAPIFY (BUILD HEAP IN O(n))
     ===================================================================== */
  const heapifyPseudo = [
    'buildHeap(A):                           // min-heap',
    '  n = len(A)',
    '  for i = n/2 - 1 down to 0:            // last internal node .. root',
    '    siftDown(A, i, n)',
    'siftDown(A, i, n):',
    '  while 2i+1 < n:                       // i has a child',
    '    s = i; l = 2i+1; r = 2i+2',
    '    if l < n and A[l] < A[s]: s = l',
    '    if r < n and A[r] < A[s]: s = r',
    '    if s == i: break                    // already in place',
    '    swap(A[i], A[s]); i = s',
  ];

  DSA.topic({
    id: 'heapify',
    title: 'Build Heap (Heapify) in O(n)',
    level: 'intermediate',
    minutes: 45,
    summary: 'Turn an arbitrary array into a heap in place by sifting down every internal node from the bottom up: O(n), not O(n log n).',
    tags: ['heapify', 'build heap', 'sift down', 'in-place', 'analysis'],
    prereqs: ['binary-heap'],


    glance: {
      idea: 'Turn any array into a heap <b>in place</b> by sifting down every non-leaf node, last one first. That costs <b>O(n)</b>, faster than n inserts at O(n log n).',
      analogy: 'tidying a pyramid from the bottom: fix the small groups first, so each bigger group only needs its top person corrected.',
      steps: [
        'Find the last non-leaf node: index <code>n/2 - 1</code>.',
        'Sift that node down so its subtree becomes a heap.',
        'Move one index left and repeat, all the way to index 0.',
        'Both child subtrees of a node are already heaps by the time you reach it.',
      ],
      when: [
        'All the data is known up front, and you want a heap fast.',
        'First phase of heap sort; <code>heapq.heapify</code>; "kth smallest in O(n + k log n)".',
        'Interview question: "why is build-heap O(n), not O(n log n)?"',
      ],
      gotchas: [
        'Go bottom to top. Top to bottom breaks the "children are heaps" rule.',
        'Start at <code>n/2 - 1</code>, not <code>n/2</code>, or you skip a node.',
        'C++ with unsigned loop variable: <code>-1</code> wraps around.',
        'Result is a valid heap, but its layout may differ from repeated insert.',
      ],
    },
    story: [
      { title: 'Messy list, make it a heap', html: `<p class="big">You already have all the numbers. Arrange them into a heap.</p><div class="eg">[9, 4, 7, 1, 8, 2, 6, 3, 5]</div><p>Inserting one by one works, but there is a faster way.</p>` },
      { title: 'Leaves are already fine', html: `<p>A node with no children is a tiny valid heap. In an array of n items, the <dfn title="nodes with no children">leaves</dfn> are the last half.</p><div class="eg">n = 9 → indexes 4..8 are leaves\nonly indexes 0..3 need fixing</div>` },
      { title: 'Fix from the bottom up', html: `<p>Start at the last non-leaf, index <code>n/2 - 1</code>. Sink it down into place (swap it with its smaller child, as in the last topic). Then go one step left. End at the root.</p><p>Why this order? When you fix a node, <b>everything below it is already a heap</b>. That is what sinking needs.</p>` },
      { title: 'A tiny trace', html: `<div class="eg">[5, 3, 8, 1, 2]\ni=1: 3 vs kids 1,2 → swap with 1\n     [5, 1, 8, 3, 2]\ni=0: 5 vs kids 1,8 → swap with 1\n     [1, 5, 8, 3, 2]\n     5 vs kids 3,2 → swap with 2\n     [1, 2, 8, 3, 5]  done</div>` },
      { title: 'Why only O(n)', html: `<p>Half the nodes are leaves and move <b>0</b> steps. A quarter move at most 1. Only the root can go all the way down.</p><div class="eg">n=1000: about 500 do nothing,\n250 do ≤1 step, 125 do ≤2 ...</div><p>Total is about n steps. Most nodes are near the bottom, where sinking is cheap.</p>` },
      { title: 'Remember it', html: `<p class="big">Last non-leaf → root, sink each one.</p><p>Use it when you have all the data at once. If data keeps arriving, insert instead. Try the second tab to see the swap counts race.</p>` },
    ],

    lesson: [
      {
        h: 'The goal: an array becomes a heap',
        html: `<p>You are given n numbers in an arbitrary order and you want them arranged as a heap. The obvious method is to start with an empty heap and insert the numbers one at a time: n inserts, each O(log n), so <b>O(n log n)</b>. It works, but it allocates a second structure and it is slower than necessary.</p>
        <p>There is a smarter method, <b>heapify</b> (also called build-heap, Floyd's algorithm): rearrange the array <i>in place</i> in only <b>O(n)</b> time. That is asymptotically as fast as merely reading the input. It matters in three places:</p>
        <ul><li>Heap sort starts with a build-heap step.</li>
        <li>"Top-K of an existing array" and "merge/schedule everything in this list" problems often begin with <code>heapq.heapify(list)</code>.</li>
        <li>It is a classic interview analysis question: "why is build-heap O(n) and not O(n log n)?"</li></ul>`,
      },
      {
        h: 'The idea: fix small heaps first, then bigger ones',
        html: `<p>Look at the array as a complete tree. A <b>leaf</b> is already a valid heap of one node. Now go one level up: a node whose two children are valid heaps is a valid heap too, <i>provided you fix the node itself</i>, and the fix is exactly the <b>sift-down</b> from the previous topic. So process the nodes in this order:</p>
        <ol><li>Start at the last internal node, index <code>n/2 - 1</code> (all nodes at indices <code>&gt;= n/2</code> are leaves).</li>
        <li>Run <code>siftDown(i)</code>.</li>
        <li>Move to <code>i - 1</code>, and so on down to the root at index 0.</li></ol>
        <p>Going from right to left, bottom to top guarantees that when you reach node i, <b>both of its child subtrees are already heaps</b>. That is precisely the precondition of sift-down. Going left-to-right from the root would break it, because the children would not yet be fixed.</p>
        <p><b>Why n/2 - 1?</b> The last node has index n-1; its parent is <code>(n-2)/2 = n/2 - 1</code> (integer division). Everything after that index has no children inside the array.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Build a min-heap from <code>[9, 4, 7, 1, 8, 2, 6, 3, 5]</code> (n = 9, so the last internal node is index 3).</p>
        <table><tr><th>i</th><th>Node</th><th>Action</th><th>Array after</th></tr>
        <tr><td>3</td><td>1</td><td>children 3 (idx 7), 5 (idx 8); 1 is smallest, stay</td><td>[9,4,7,1,8,2,6,3,5]</td></tr>
        <tr><td>2</td><td>7</td><td>children 2, 6: swap with 2</td><td>[9,4,2,1,8,7,6,3,5]</td></tr>
        <tr><td>1</td><td>4</td><td>children 1, 8: swap with 1; then children 3, 5 of idx 3: 4 &gt; 3, swap</td><td>[9,1,2,3,8,7,6,4,5]</td></tr>
        <tr><td>0</td><td>9</td><td>children 1, 2: swap with 1 (idx 1); children 3, 8: swap with 3 (idx 3); children 4, 5: swap with 4 (idx 7), leaf</td><td>[1,3,2,4,8,7,6,9,5]</td></tr></table>
        <p>Check: 1 has children 3, 2; 3 has children 4, 8; 2 has children 7, 6; 4 has children 9, 5. Every parent is &lt;= both children: a valid min-heap. Try it in the visualizer and watch how the dark "done" region grows from the bottom right toward the root.</p>`,
      },
      {
        h: 'Why it is O(n) and not O(n log n)',
        html: `<p>A single sift-down costs at most the <i>height of the node</i>, not the height of the whole tree. Count the work level by level for a perfect tree with n nodes:</p>
        <table><tr><th>Height h of node</th><th>How many nodes</th><th>Max swaps each</th></tr>
        <tr><td>0 (leaves)</td><td>about n/2</td><td>0 (we skip them)</td></tr>
        <tr><td>1</td><td>about n/4</td><td>1</td></tr>
        <tr><td>2</td><td>about n/8</td><td>2</td></tr>
        <tr><td>h</td><td>about n/2<sup>h+1</sup></td><td>h</td></tr></table>
        <p>Total work is at most <code>sum over h of (n / 2^(h+1)) * h = (n/2) * sum h/2^h</code>. The series <code>sum h/2^h</code> for h = 0, 1, 2, ... converges to 2, so the total is at most <b>n</b> swaps (and about 2n comparisons, since each step compares with two children). Linear.</p>
        <p>The intuition: <b>most nodes are near the bottom, where sift-down is cheap</b>. Half the nodes are leaves and do nothing; a quarter move at most one step. Only the single root can travel the full log n.</p>
        <p>Compare with repeated insertion: sift-<i>up</i> cost depends on depth, and half of the nodes <i>are at the bottom</i>, where depth (and so potential travel) is largest. The same level-by-level count gives <code>n/2 * log n</code> in the worst case, hence Theta(n log n). The second visualizer tab plots both counts on a descending (worst-case) input so you can see the gap grow.</p>`,
      },
      {
        h: 'Edge cases, bugs and variants',
        html: `<ul><li><b>n = 0 or 1</b>: <code>n/2 - 1</code> is <code>-1</code>, so the loop does nothing (a heap of 0 or 1 items is already valid). Check that your loop bound handles <code>-1</code> (in C++ use <code>int</code>, not <code>size_t</code>, or the countdown wraps around).</li>
        <li><b>Wrong loop start</b>: starting at <code>n - 1</code> works but wastes time sifting leaves; starting at <code>n/2</code> skips the last internal node <code>n/2 - 1</code> (when n is even it has only a left child), so the heap can stay broken.</li>
        <li><b>Sift-down must use n</b>, the heap size, not the array length, which matters for heap sort where the heap shrinks in place.</li>
        <li><b>Max-heap</b>: flip the comparisons. Python's <code>heapq.heapify</code> builds a min-heap; for a max-heap negate the values first.</li>
        <li><b>Not unique</b>: many valid heaps exist for the same data; the result depends on the algorithm, so do not compare against an exact expected layout unless the algorithm is fixed.</li>
        <li><b>Insert-based vs Floyd</b>: both produce a valid heap, but usually different arrays.</li></ul>
        <p><b>When to use it in interviews.</b> If you already have all the data up front, say <code>heapify(nums)</code> and then pop k times: O(n + k log n), better than inserting everything one by one. If the data streams in, you must insert. When asked for "Kth smallest in O(n + k log n)", this is the intended trick.</p>
        <div class="callout"><b>Heap sort preview.</b> Build a max-heap in O(n), then repeatedly swap the root with the last element, shrink the heap by one and sift down. That is O(n log n) total, in place, with no extra memory. You will meet it in the sorting unit.</div>`,
      },
    ],
    takeaways: [
      'Bottom-up heapify: for i from <code>n/2 - 1</code> down to 0, <code>siftDown(i)</code>. In place, no extra array.',
      'Order matters: when you process node i, both child subtrees must already be heaps.',
      'It is <b>O(n)</b> because the sum of node heights is about n: most nodes are near the leaves and move very little.',
      'Repeated insertion builds a heap in O(n log n); heapify is strictly better when all data is known up front.',
      'The result is a valid heap, but not the only one: layouts differ between methods.',
    ],

    pseudocode: heapifyPseudo,

    code: {
      python: `
def sift_down(a, i, n):
    """Restore min-heap order below index i, inside a[0:n]."""
    while 2 * i + 1 < n:
        s, l, r = i, 2 * i + 1, 2 * i + 2
        if l < n and a[l] < a[s]:
            s = l
        if r < n and a[r] < a[s]:
            s = r
        if s == i:
            break
        a[i], a[s] = a[s], a[i]
        i = s


def build_heap(a):
    """In-place bottom-up heapify, O(n)."""
    n = len(a)
    for i in range(n // 2 - 1, -1, -1):   # last internal node down to root
        sift_down(a, i, n)


def is_min_heap(a):
    return all(a[(i - 1) // 2] <= a[i] for i in range(1, len(a)))


arr = [9, 4, 7, 1, 8, 2, 6, 3, 5]
build_heap(arr)
print(arr)
assert is_min_heap(arr) and arr[0] == 1

import heapq                               # the library does the same thing
b = [9, 4, 7, 1, 8, 2, 6, 3, 5]
heapq.heapify(b)
assert is_min_heap(b) and sorted(b) == sorted(arr)
for t in ([], [1], [2, 1], [3, 3, 3]):     # edge cases
    x = list(t); build_heap(x); assert is_min_heap(x)
`,
      java: `
import java.util.Arrays;

public class Heapify {
    static void siftDown(int[] a, int i, int n) {
        while (2 * i + 1 < n) {
            int l = 2 * i + 1, r = l + 1, s = i;
            if (a[l] < a[s]) s = l;
            if (r < n && a[r] < a[s]) s = r;
            if (s == i) break;
            int t = a[i]; a[i] = a[s]; a[s] = t;
            i = s;
        }
    }

    static void buildHeap(int[] a) {
        int n = a.length;
        for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);   // bottom-up
    }

    public static void main(String[] args) {
        int[] a = {9, 4, 7, 1, 8, 2, 6, 3, 5};
        buildHeap(a);
        System.out.println(Arrays.toString(a));   // a[0] is the minimum
        // Library: new PriorityQueue<>(collection) also heapifies in O(n).
    }
}
`,
      cpp: `
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

void siftDown(vector<int>& a, int i, int n) {
    while (2 * i + 1 < n) {
        int l = 2 * i + 1, r = l + 1, s = i;
        if (a[l] < a[s]) s = l;
        if (r < n && a[r] < a[s]) s = r;
        if (s == i) break;
        swap(a[i], a[s]);
        i = s;
    }
}

void buildHeap(vector<int>& a) {
    int n = (int)a.size();                      // int, so n/2-1 may be -1
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);
}

int main() {
    vector<int> a = {9, 4, 7, 1, 8, 2, 6, 3, 5};
    buildHeap(a);
    for (int x : a) cout << x << ' ';
    cout << endl;                               // a[0] is the minimum
    // STL: make_heap(v.begin(), v.end(), greater<int>()) is also O(n).
}
`,
    },

    complexity: [
      { label: 'buildHeap (bottom-up)', time: 'O(n)', space: 'O(1)', note: 'in place; at most ~n swaps and ~2n comparisons' },
      { label: 'build by n inserts', time: 'O(n log n)', space: 'O(n)', note: 'worst case on sorted-opposite input' },
      { label: 'single siftDown at height h', time: 'O(h)', space: 'O(1)' },
    ],
    complexityNote: '<p>Total = sum over heights h of (nodes at height h) * h &lt;= n * sum h/2^(h+1) = n. The key fact: the series sum of h / 2^h converges (to 2), so the per-level cost shrinks as fast as the number of nodes grows.</p>',

    viz: [
      {
        title: 'Bottom-up Heapify',
        legend: { current: 'node being sunk', compare: 'its children, being compared', swap: 'items just swapped', done: 'already a valid heap', found: 'final top (min)' },
        inputs: [{ name: 'arr', label: 'Array (max 15)', type: 'numbers', default: '9, 4, 7, 1, 8, 2, 6, 3, 5' }],
        presets: [
          { label: 'Descending (max work)', values: { arr: '9, 8, 7, 6, 5, 4, 3, 2, 1' } },
          { label: 'Already a heap', values: { arr: '1, 2, 3, 4, 5, 6, 7' } },
          { label: 'All equal', values: { arr: '5, 5, 5, 5, 5' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(7, 12), 1, 40).join(', ') }),
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 15) throw new Error('Enter between 1 and 15 numbers.');
          const a = arr.slice(), n = a.length;
          const stat = { cmp: 0, swap: 0 };
          let first = Math.floor(n / 2); // indices >= first are "done" (valid heaps) so far
          const V = (st) => {
            const m = {};
            for (let j = first; j < n; j++) m[j] = 'done';
            Object.assign(m, st);
            return heapViews(a, m, 'Array as tree');
          };
          const vars = (extra) => Object.assign({ comparisons: stat.cmp, swaps: stat.swap }, extra);
          yield { line: [1, 2], msg: `${n} items. Items ${first}..${n - 1} are leaves, already fine (done). Fix the other ${first}, last to first.`, vars: vars({ n }), views: V({}) };
          for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            yield { line: 3, msg: `Next: ${a[i]}. Everything below it is fixed, so sink it into place.`, vars: vars({ i }), views: V({ [i]: 'current' }) };
            yield* siftDown(a, i, n, { cmp: [6, 7, 8, 9], stop: 10, swap: 11, leaf: 6 }, (st) => { return V(Object.assign({}, st)); }, 'min', stat);
            first = i; // subtree rooted at i is now a valid heap
            yield { line: 4, msg: `The part from here down is now a valid heap.`, vars: vars({ i }), views: V({}) };
          }
          yield { line: 3, msg: `Done. Smallest ${a[0]} is on top. ${stat.swap} swaps in total, about ${(stat.swap / n).toFixed(2)} per item.`, vars: vars({ n }), views: V({ 0: 'found' }) };
        },
      },
      {
        title: 'Cost: Heapify vs Repeated Insert',
        legend: { done: 'heapify: swaps grow in a straight line', swap: 'repeated insert: swaps curve upward' },
        inputs: [{ name: 'n', label: 'Max size n (10 - 512)', type: 'number', default: '128' }],
        presets: [{ label: 'n = 32', values: { n: '32' } }, { label: 'n = 512', values: { n: '512' } }],
        random: () => ({ n: String(util.randInt(40, 400)) }),
        run: function* ({ n }) {
          if (!(n >= 10 && n <= 512)) throw new Error('n must be between 10 and 512.');
          const N = Math.floor(n);
          const step = Math.max(1, Math.floor(N / 32));
          const ins = [], hep = [], lin = [];
          for (let m = step; m <= N; m += step) {
            // descending input is the worst case for min-heap insertion
            const a = [];
            const st1 = { cmp: 0, swap: 0 };
            for (let k = m; k >= 1; k--) {
              a.push(k);
              let i = a.length - 1;
              while (i > 0) { const p = (i - 1) >> 1; if (a[i] < a[p]) { [a[i], a[p]] = [a[p], a[i]]; st1.swap++; i = p; } else break; }
            }
            const b = [];
            for (let k = m; k >= 1; k--) b.push(k);
            let sw = 0;
            for (let i0 = (m >> 1) - 1; i0 >= 0; i0--) {
              let i = i0;
              for (;;) {
                const l = 2 * i + 1, r = l + 1; let s = i;
                if (l < m && b[l] < b[s]) s = l;
                if (r < m && b[r] < b[s]) s = r;
                if (s === i) break;
                [b[i], b[s]] = [b[s], b[i]]; sw++; i = s;
              }
            }
            ins.push([m, st1.swap]); hep.push([m, sw]); lin.push([m, m]);
          }
          const last = ins.length - 1;
          const plot = (series) => [{ kind: 'plot', label: 'Swaps vs input size', xLabel: 'n', yLabel: 'swaps', series }];
          const ref = { name: 'y = n (reference)', points: lin };
          yield { line: 3, msg: `Heapify at size ${hep[last][0]}: only <b>${hep[last][1]}</b> swaps, always under the line y = n. Straight line.`, vars: { n: hep[last][0], heapifySwaps: hep[last][1] }, views: plot([{ name: 'bottom-up heapify', points: hep }, ref]) };
          yield { line: 1, msg: `Repeated insert at size ${ins[last][0]}: <b>${ins[last][1]}</b> swaps. The curve bends upward.`, vars: { n: ins[last][0], insertSwaps: ins[last][1] }, views: plot([{ name: 'repeated insert', points: ins }, ref]) };
          yield { line: 3, msg: `Side by side: ${ins[last][1]} vs ${hep[last][1]} swaps. The gap grows with n.`, vars: { n: ins[last][0], insertSwaps: ins[last][1], heapifySwaps: hep[last][1] }, views: plot([{ name: 'repeated insert', points: ins }, { name: 'bottom-up heapify', points: hep }, ref]) };
        },
      },
    ],

    quiz: [
      { q: 'What is the time complexity of bottom-up build-heap on n elements?', options: ['O(n log n)', 'O(n)', 'O(log n)', 'O(n^2)'], answer: 1, explain: 'Most nodes are near the leaves and sift down very little; the sum of node heights is about n.' },
      { q: 'In a 0-based array of n = 10 elements, which index is the last internal (non-leaf) node?', options: ['5', '9', '3', '4'], answer: 3, explain: 'Last node is index 9 with parent (9-1)/2 = 4 = n/2 - 1. Index 5 and above are leaves.' },
      { q: 'Build a min-heap from [5, 3, 8, 1, 2] with bottom-up heapify. Final array?', options: ['[1, 2, 8, 3, 5]', '[1, 3, 8, 5, 2]', '[1, 2, 3, 5, 8]', '[1, 5, 8, 3, 2]'], answer: 0, explain: 'i=1: 3 has children 1, 2 -> swap with 1: [5,1,8,3,2]. i=0: 5 vs children 1, 8 -> swap with 1: [1,5,8,3,2]; at idx 1, 5 vs children 3, 2 -> swap with 2: [1,2,8,3,5].' },
      { q: 'Why does the sum of sift-down costs over all nodes stay linear?', options: ['Sift-down is O(1) for every node', 'Leaves are skipped and every internal node moves at most one level', 'Most nodes have small height, so most sift-downs are very short', 'The array is already partly sorted'], answer: 2, explain: 'About n/2 nodes have height 0, n/4 have height 1, and so on. Sum of h * n / 2^(h+1) converges to about n.' },
      { q: 'What is the worst-case time to build a heap by inserting n elements one by one?', options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(n log n)'], answer: 3, explain: 'Each insert may sift up through log n levels; on a descending array about n/2 inserts do ~log n swaps each.' },
      { q: 'Why does heapify process indices from n/2 - 1 down to 0 instead of 0 up?', options: ['Both subtrees of node i must already be heaps before sifting i down', 'Going upward is faster in hardware', 'The root must be fixed last for stability', 'Leaves must be sifted last'], answer: 0, explain: 'Sift-down assumes both child subtrees are valid heaps. Processing right-to-left and bottom-up guarantees this.' },
      { q: 'In a perfect binary heap with 15 nodes, at most how many swaps can one sift-down from the root perform?', options: ['1', '2', '3', '4'], answer: 2, explain: '15 nodes means 4 levels, i.e. height 3 edges. The value can sink at most from the root to a leaf: 3 swaps.' },
      { q: 'What does Python heapq.heapify(lst) do?', options: ['Returns a new sorted list in O(n log n)', 'Rearranges lst in place into a min-heap in O(n)', 'Rearranges lst in place into a max-heap in O(log n)', 'Returns a new heap in O(n)'], answer: 1, explain: 'It transforms the list in place into a min-heap using bottom-up sifting, in linear time. The list is not sorted, only heap-ordered.' },
    ],

    problems: [
      { title: 'Kth Largest Element in an Array', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', difficulty: 'Medium', note: 'Heapify the negated values (max-heap), pop k-1 times: O(n + k log n).' },
      { title: 'Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/', difficulty: 'Medium', note: 'Heap sort: build a max-heap, then repeatedly move the root to the end.' },
      { title: 'Last Stone Weight', url: 'https://leetcode.com/problems/last-stone-weight/', difficulty: 'Easy', note: 'Heapify the stones (negated) in O(n).' },
      { title: 'K Closest Points to Origin', url: 'https://leetcode.com/problems/k-closest-points-to-origin/', difficulty: 'Medium', note: 'Heapify by distance and pop k times.' },
      { title: 'Minimum Cost to Connect Sticks', url: 'https://leetcode.com/problems/minimum-cost-to-connect-sticks/', difficulty: 'Medium', note: 'Heapify the sticks, then always merge the two smallest (Huffman-style).' },
      { title: 'Furthest Building You Can Reach', url: 'https://leetcode.com/problems/furthest-building-you-can-reach/', difficulty: 'Medium', note: 'Min-heap of the largest climbs that get ladders.' },
    ],
  });

  /* =====================================================================
     TOPIC 3: HEAP PATTERNS
     ===================================================================== */
  const topKPseudo = [
    'topKLargest(nums, k):',
    '  heap = empty MIN-heap                    // holds the k largest so far',
    '  for x in nums:',
    '    if size(heap) < k: push(heap, x)       // still filling up',
    '    else if x > heap.min: replace root with x; siftDown   // x beats the weakest',
    '    else: skip x                           // cannot be in the top k',
    '  return heap                              // root = kth largest',
  ];
  const medianPseudo = [
    'addNum(x):                                 // lo = max-heap, hi = min-heap',
    '  push x into lo',
    '  move lo.max into hi                      // keeps every lo value <= every hi value',
    '  if size(hi) > size(lo): move hi.min into lo   // keep sizes balanced',
    'median():',
    '  if size(lo) > size(hi): return lo.max    // odd count',
    '  else: return (lo.max + hi.min) / 2       // even count',
  ];
  const mergePseudo = [
    'mergeK(lists):',
    '  heap = [(L[0], i, 0) for each non-empty list L = lists[i]]',
    '  while heap not empty:',
    '    (v, i, j) = pop min of heap; out.append(v)',
    '    if j + 1 < len(lists[i]): push (lists[i][j+1], i, j+1)',
    '  return out',
  ];

  DSA.topic({
    id: 'heap-patterns',
    title: 'Heap Patterns: Top-K, K-way Merge, Median',
    level: 'intermediate',
    minutes: 60,
    summary: 'Three interview staples: a size-k heap for top-K, a heap of list heads for k-way merge, and two heaps (max + min) for a running median.',
    tags: ['heap', 'top-k', 'k-way merge', 'median', 'two heaps', 'priority queue'],
    prereqs: ['binary-heap', 'heapify'],


    glance: {
      idea: 'Three heap tricks: <b>Top-K</b> (size-k heap of the opposite kind), <b>K-way merge</b> (heap of each list\'s front item), <b>running median</b> (max-heap lower half + min-heap upper half).',
      analogy: 'a bouncer with a guest list of size k: a newcomer gets in only by beating the weakest guest, who then leaves.',
      steps: [
        '<b>Top-K largest</b>: keep a <b>min</b>-heap of size k; if x &gt; top, replace the top with x. The top is the kth largest. O(n log k), O(k) space.',
        '<b>K-way merge</b>: push <code>(value, list id, index)</code> of each list\'s head; pop the min, then push that list\'s next item. O(N log k).',
        '<b>Median</b>: push x to <code>lo</code> (max-heap), move lo\'s max to <code>hi</code> (min-heap), if hi is bigger move hi\'s min back. O(log n) per add.',
        'Median = top of <code>lo</code> if odd count, else average of both tops. O(1).',
      ],
      when: [
        '"k largest / smallest / most frequent / closest", "kth element of a stream" → Top-K.',
        '"merge k sorted lists", "kth smallest in a sorted matrix", "smallest range" → K-way merge.',
        '"median of a stream", "balance two halves" → two heaps.',
      ],
      gotchas: [
        'k largest needs a <b>min</b>-heap (opposite kind), not a max-heap.',
        'Python ties: put a list id in the tuple so it never compares nodes or dicts.',
        'Python has only a min-heap: push negatives for a max-heap, negate on the way out.',
        'k = 0 or k &gt; n: decide what to return.',
      ],
    },
    story: [
      { title: 'Three jobs, one tool', html: `<p class="big">Most heap problems are one of three shapes.</p><ul><li><b>Top-K</b>: the k biggest of many numbers</li><li><b>Merge</b>: combine k sorted lists</li><li><b>Median</b>: the middle value of a stream</li></ul><p>A <dfn title="numbers that keep arriving one at a time, so you cannot sort them all first">stream</dfn> is numbers that keep arriving.</p>` },
      { title: 'Top-K: guard the weakest', html: `<p>To keep the <b>k largest</b>, hold k numbers in a <b>min</b>-heap. Its top is the <i>weakest</i> keeper.</p><div class="eg">k=3, stream 4 1 7 3 8 5\nfirst 3 fill it: {1,4,7}\n3 beats 1 → {3,4,7}\n8 beats 3 → {4,7,8}\n5 beats 4 → {5,7,8}</div><p>Top = 5 = the 3rd largest.</p>` },
      { title: 'Top-K cost', html: `<p>Each number costs one small fix in a heap of size k, about log k steps.</p><div class="eg">1,000,000 numbers, k = 10\n≈ 1,000,000 × 3 steps</div><p>With n numbers in total, cost is <b>O(n log k)</b>: about n × log k steps. It only stores k items, so it works on live streams.</p>` },
      { title: 'Merge k sorted lists', html: `<p>Each list is already sorted, so only its <b>front</b> item can be the next output. Keep those fronts in a min-heap.</p><div class="eg">[1,4] [2,5] [3]\nheap {1,2,3} → out 1\nadd 4 → heap {4,2,3} → out 2 ...</div><p>Pop the smallest, then add the next item from the same list.</p>` },
      { title: 'Median: two halves', html: `<p>The <b>median</b> is the middle value. Split the numbers into a small half and a big half. You only need the two numbers where the halves meet.</p><ul><li><code>lo</code>: max-heap, small half (top = its biggest)</li><li><code>hi</code>: min-heap, big half (top = its smallest)</li></ul><div class="eg">1 2 | 5 8    lo top 2, hi top 5\nmedian of 1 2 5 8 = (2+5)/2 = 3.5</div><p>Keep sizes equal, or lo one bigger. Odd count: median is lo's top.</p>` },
      { title: 'Pick the pattern', html: `<p class="big">Many "best right now" queries on changing data → heap.</p><ul><li>"k biggest" → size-k min-heap</li><li>"merge sorted" → heap of fronts</li><li>"middle value" → two heaps</li></ul><p>Play each tab and watch the heaps change.</p>` },
    ],

    lesson: [
      {
        h: 'How to recognise a heap problem',
        html: `<p>Almost every heap interview problem is one of three patterns. Learn the trigger phrase for each and the code almost writes itself.</p>
        <table><tr><th>Pattern</th><th>Trigger phrases</th><th>Heap used</th><th>Cost</th></tr>
        <tr><td><b>Top-K</b></td><td>"k largest / smallest / most frequent / closest"</td><td>size-k heap of the <i>opposite</i> kind</td><td>O(n log k)</td></tr>
        <tr><td><b>K-way merge</b></td><td>"merge k sorted lists/arrays", "smallest range", "kth smallest in a sorted matrix"</td><td>min-heap of the current head of each list</td><td>O(N log k)</td></tr>
        <tr><td><b>Two heaps / median</b></td><td>"median of a stream", "sliding window median", "balance two halves"</td><td>max-heap (lower half) + min-heap (upper half)</td><td>O(log n) per add, O(1) median</td></tr></table>
        <p>A fourth family, "repeatedly pick the best available item" (task scheduling, Huffman coding, Dijkstra, meeting rooms), uses the plain priority queue from the first topic. The common thread: you need the extreme element <i>many times while the set keeps changing</i>.</p>`,
      },
      {
        h: 'Pattern 1: Top-K with a size-k heap',
        html: `<p><b>Goal:</b> the k largest numbers from n. Sorting is O(n log n). With a heap you can do better when k is small, and, crucially, it works on a <i>stream</i> you cannot store.</p>
        <p><b>Counter-intuitive rule:</b> to keep the k <i>largest</i>, use a <b>min-heap</b> of size k. The root is the weakest member of the current top-k, so it is the one to compare against and evict.</p>
        <ol><li>Push the first k numbers.</li>
        <li>For each later x: if <code>x &gt; heap.min</code>, replace the root by x and sift down (pop + push in one step). Otherwise discard x.</li>
        <li>At the end the heap holds the k largest; the root is the <b>kth largest</b>.</li></ol>
        <p><b>Trace</b> for <code>[4, 1, 7, 3, 8, 5]</code>, k = 3:</p>
        <table><tr><th>x</th><th>Heap (as set)</th><th>Why</th></tr>
        <tr><td>4, 1, 7</td><td>{1, 4, 7}</td><td>filling up, root 1</td></tr>
        <tr><td>3</td><td>{3, 4, 7}</td><td>3 &gt; 1: evict 1</td></tr>
        <tr><td>8</td><td>{4, 7, 8}</td><td>8 &gt; 3: evict 3</td></tr>
        <tr><td>5</td><td>{5, 7, 8}</td><td>5 &gt; 4: evict 4</td></tr></table>
        <p>The 3rd largest is the root, 5. Cost: n elements, each at worst one O(log k) sift: <b>O(n log k)</b> time, <b>O(k)</b> space. For "k smallest" flip it: a max-heap of size k. For "k most frequent", count with a hash map first, then run the same pattern on <code>(count, value)</code> pairs. For "k closest points", key by squared distance (no square root needed).</p>
        <div class="callout"><b>Why not a max-heap of everything?</b> Heapify all n and pop k times is O(n + k log n): also fine when all data is in memory and k is small, but it needs O(n) space and does not work on streams. The size-k min-heap uses O(k) space and is the standard answer.</div>`,
      },
      {
        h: 'Pattern 2: K-way merge',
        html: `<p>You have k sorted lists and want one sorted output. Merging two lists uses two pointers. For k lists, comparing all k heads every time costs O(k) per output element. Instead keep the k current heads in a <b>min-heap</b>:</p>
        <ol><li>Push <code>(first value, list id, index 0)</code> for each non-empty list.</li>
        <li>Pop the smallest entry: that is the next output value. </li>
        <li>If its list has a next element, push that element. Repeat until the heap is empty.</li></ol>
        <p>The heap never holds more than k entries, so each of the N total elements costs O(log k): total <b>O(N log k)</b>, space O(k) besides the output. The invariant: the heap contains exactly the smallest not-yet-output element of every list, so the heap minimum is the global minimum of all remaining data (each list is sorted, so nothing smaller can hide behind a head).</p>
        <p><b>Ties:</b> include the list id (or a counter) in the tuple so that comparing equal values never falls through to comparing unorderable payloads such as linked-list nodes. This is the number-one Python bug here.</p>
        <p><b>Same shape, different disguise:</b> "kth smallest element in a sorted matrix" (rows are the lists, stop after k pops), "smallest range covering one element from each list" (also track the current maximum), "merge k sorted linked lists", "find K pairs with smallest sums" (heads are pairs <code>(i, j)</code> with neighbours <code>(i, j+1)</code>).</p>`,
      },
      {
        h: 'Pattern 3: Running median with two heaps',
        html: `<p>The median splits the data into a lower half and an upper half. You do not need either half sorted, only their <i>boundary elements</i>: the largest of the lower half and the smallest of the upper half. That is exactly what a heap exposes.</p>
        <ul><li><code>lo</code>: a <b>max-heap</b> with the smaller half (its top is the largest of the small numbers).</li>
        <li><code>hi</code>: a <b>min-heap</b> with the larger half (its top is the smallest of the large numbers).</li></ul>
        <p>Invariants: (1) every value in <code>lo</code> is &lt;= every value in <code>hi</code>; (2) <code>size(lo) == size(hi)</code> or <code>size(lo) == size(hi) + 1</code>. Then the median is <code>lo.max</code> when the count is odd, and <code>(lo.max + hi.min) / 2</code> when it is even: O(1).</p>
        <p><b>Add x</b> with a simple three-step recipe that preserves both invariants without case analysis: push x into <code>lo</code>; move <code>lo</code>'s maximum to <code>hi</code> (this fixes the value order, because x might belong in the upper half); if <code>hi</code> became bigger than <code>lo</code>, move <code>hi</code>'s minimum back to <code>lo</code> (this fixes the sizes). Each add is 2-3 heap operations: O(log n).</p>
        <p><b>Trace</b> for the stream 5, 2, 8, 1: after 5: lo {5}, hi {} median 5. After 2: push into lo gives {5,2}; move the max 5 to hi, leaving lo {2}, hi {5}. Sizes 1 vs 1 are fine: median (2+5)/2 = 3.5. After 8: lo {2,8} then move 8 to hi gives hi {5,8}, lo {2}; hi bigger, so move 5 back: lo {2,5}, hi {8}, median 5. After 1: lo {2,5,1}, move 5 to hi: lo {2,1}, hi {5,8}; sizes equal, median (2+5)/2 = 3.5.</p>
        <p><b>Variants:</b> sliding window median (needs deletion: use lazy deletion with a hash map of pending removals, or a sorted container); "IPO" / maximise capital (max-heap of profits among affordable projects plus a min-heap sorted by capital); "find median from data stream" is the canonical problem.</p>`,
      },
      {
        h: 'Edge cases, bugs and how to choose',
        html: `<ul><li><b>Wrong heap type for top-K</b>: k largest needs a <i>min</i>-heap; beginners reach for a max-heap and end up storing everything.</li>
        <li><b>k &gt; n</b> or <b>k = 0</b>: return all elements, or an empty result; decide and state it.</li>
        <li><b>Ties in order</b>: tuples <code>(priority, tiebreak, payload)</code>. In Python, comparing two dicts or nodes raises <code>TypeError</code>.</li>
        <li><b>Max-heap in Python</b>: push negatives, and remember to negate on the way out.</li>
        <li><b>Stale entries</b>: when a priority can change (Dijkstra), push the new value and skip outdated entries when they surface (lazy deletion).</li>
        <li><b>Integer overflow</b> in the median: use <code>lo + (hi - lo) / 2</code> or 64-bit/doubles in Java and C++.</li>
        <li><b>Heap vs sort vs quickselect</b>: sorting is simplest (n log n); a size-k heap is best for streams and small k (n log k); quickselect gives O(n) average for one-shot kth element but mutates the array and has no streaming mode.</li></ul>
        <p><b>Decision checklist:</b> one extreme once? loop. Many extremes with changing data? heap. Everything sorted at once, or range / predecessor queries? sort or balanced BST. A fixed set of sorted sources? k-way merge. Both halves of the data matter around a middle? two heaps.</p>`,
      },
    ],
    takeaways: [
      '<b>Top-K largest</b>: min-heap of size k; evict the root when a bigger element arrives. O(n log k) time, O(k) space; the root is the kth largest.',
      '<b>K-way merge</b>: min-heap of the current head of each list, store <code>(value, list id, index)</code>. O(N log k).',
      '<b>Running median</b>: max-heap for the lower half, min-heap for the upper half, sizes differ by at most one. Add in O(log n), median in O(1).',
      'Use a tie-breaker in heap tuples; simulate max-heaps in Python with negative keys.',
      'Heaps shine when you need the extreme element repeatedly <i>and</i> the data keeps changing or streams in.',
    ],

    pseudocode: topKPseudo,

    code: {
      python: `
import heapq


def top_k_largest(nums, k):
    """k largest values using a size-k MIN-heap: O(n log k)."""
    heap = []
    for x in nums:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif heap and x > heap[0]:           # heap empty only when k == 0
            heapq.heapreplace(heap, x)       # pop root + push x, one sift
    return sorted(heap, reverse=True)


def merge_k_sorted(lists):
    """Merge k sorted lists with a heap of (value, list id, index): O(N log k)."""
    heap = [(L[0], i, 0) for i, L in enumerate(lists) if L]
    heapq.heapify(heap)
    out = []
    while heap:
        v, i, j = heapq.heappop(heap)
        out.append(v)
        if j + 1 < len(lists[i]):
            heapq.heappush(heap, (lists[i][j + 1], i, j + 1))
    return out


class MedianFinder:
    """Two heaps: lo = max-heap (stored negated), hi = min-heap."""

    def __init__(self):
        self.lo, self.hi = [], []

    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))   # fix value order
        if len(self.hi) > len(self.lo):                    # fix sizes
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def median(self):
        if len(self.lo) > len(self.hi):
            return float(-self.lo[0])
        return (-self.lo[0] + self.hi[0]) / 2


assert top_k_largest([4, 1, 7, 3, 8, 5], 3) == [8, 7, 5]
assert merge_k_sorted([[1, 4, 7], [2, 5, 9], [3, 6, 8, 10]]) == [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
m = MedianFinder()
res = []
for x in [5, 2, 8, 1]:
    m.add(x)
    res.append(m.median())
assert res == [5.0, 3.5, 5.0, 3.5]
print("all patterns ok", res)
`,
      java: `
import java.util.*;

public class HeapPatterns {
    // Top-K largest: min-heap of size k.
    static List<Integer> topKLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();      // min-heap
        for (int x : nums) {
            if (heap.size() < k) heap.offer(x);
            else if (!heap.isEmpty() && x > heap.peek()) { heap.poll(); heap.offer(x); }
        }
        List<Integer> res = new ArrayList<>(heap);
        res.sort(Collections.reverseOrder());
        return res;
    }

    // K-way merge: heap entries are {value, listId, index}.
    static List<Integer> mergeK(List<int[]> lists) {
        PriorityQueue<int[]> heap = new PriorityQueue<>((p, q) -> p[0] != q[0] ? Integer.compare(p[0], q[0]) : Integer.compare(p[1], q[1]));
        for (int i = 0; i < lists.size(); i++)
            if (lists.get(i).length > 0) heap.offer(new int[]{lists.get(i)[0], i, 0});
        List<Integer> out = new ArrayList<>();
        while (!heap.isEmpty()) {
            int[] t = heap.poll();
            out.add(t[0]);
            int[] L = lists.get(t[1]);
            if (t[2] + 1 < L.length) heap.offer(new int[]{L[t[2] + 1], t[1], t[2] + 1});
        }
        return out;
    }

    // Running median: lo = max-heap (lower half), hi = min-heap (upper half).
    static class MedianFinder {
        PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder());
        PriorityQueue<Integer> hi = new PriorityQueue<>();
        void add(int x) {
            lo.offer(x);
            hi.offer(lo.poll());
            if (hi.size() > lo.size()) lo.offer(hi.poll());
        }
        double median() {
            return lo.size() > hi.size() ? lo.peek() : (lo.peek() + (double) hi.peek()) / 2.0;
        }
    }

    public static void main(String[] args) {
        System.out.println(topKLargest(new int[]{4, 1, 7, 3, 8, 5}, 3));        // [8, 7, 5]
        List<int[]> ls = Arrays.asList(new int[]{1, 4, 7}, new int[]{2, 5, 9}, new int[]{3, 6, 8, 10});
        System.out.println(mergeK(ls));
        MedianFinder m = new MedianFinder();
        for (int x : new int[]{5, 2, 8, 1}) { m.add(x); System.out.print(m.median() + " "); }
        System.out.println();                                                  // 5.0 3.5 5.0 3.5
    }
}
`,
      cpp: `
#include <algorithm>
#include <functional>
#include <iostream>
#include <queue>
#include <tuple>
#include <vector>
using namespace std;

// Top-K largest: min-heap of size k.
vector<int> topKLargest(const vector<int>& nums, size_t k) {
    priority_queue<int, vector<int>, greater<int>> heap;       // min-heap
    for (int x : nums) {
        if (heap.size() < k) heap.push(x);
        else if (!heap.empty() && x > heap.top()) { heap.pop(); heap.push(x); }
    }
    vector<int> res;
    while (!heap.empty()) { res.push_back(heap.top()); heap.pop(); }
    reverse(res.begin(), res.end());                            // descending
    return res;
}

// K-way merge: tuples (value, listId, index).
vector<int> mergeK(const vector<vector<int>>& lists) {
    using T = tuple<int, int, int>;
    priority_queue<T, vector<T>, greater<T>> heap;
    for (int i = 0; i < (int)lists.size(); i++)
        if (!lists[i].empty()) heap.emplace(lists[i][0], i, 0);
    vector<int> out;
    while (!heap.empty()) {
        auto [v, i, j] = heap.top(); heap.pop();
        out.push_back(v);
        if (j + 1 < (int)lists[i].size()) heap.emplace(lists[i][j + 1], i, j + 1);
    }
    return out;
}

// Running median: lo = max-heap, hi = min-heap.
struct MedianFinder {
    priority_queue<int> lo;
    priority_queue<int, vector<int>, greater<int>> hi;
    void add(int x) {
        lo.push(x);
        hi.push(lo.top()); lo.pop();
        if (hi.size() > lo.size()) { lo.push(hi.top()); hi.pop(); }
    }
    double median() const {
        return lo.size() > hi.size() ? lo.top() : (lo.top() + (double)hi.top()) / 2.0;
    }
};

int main() {
    for (int x : topKLargest({4, 1, 7, 3, 8, 5}, 3)) cout << x << ' ';   // 8 7 5
    cout << endl;
    for (int x : mergeK({{1, 4, 7}, {2, 5, 9}, {3, 6, 8, 10}})) cout << x << ' ';
    cout << endl;
    MedianFinder m;
    for (int x : {5, 2, 8, 1}) { m.add(x); cout << m.median() << ' '; }  // 5 3.5 5 3.5
    cout << endl;
}
`,
    },

    complexity: [
      { label: 'Top-K (size-k heap)', time: 'O(n log k)', space: 'O(k)', note: 'works on streams; sorting would be O(n log n)' },
      { label: 'Top-K (heapify + k pops)', time: 'O(n + k log n)', space: 'O(n)', note: 'good when all data fits in memory and k is small' },
      { label: 'K-way merge of N total elements', time: 'O(N log k)', space: 'O(k)', note: 'plus O(N) for the output' },
      { label: 'Running median: add', time: 'O(log n)', space: 'O(n)', note: '2-3 heap operations' },
      { label: 'Running median: query', time: 'O(1)', space: 'O(1)', note: 'read the two tops' },
    ],
    complexityNote: '<p>The size of the heap, not the size of the input, sets the log factor: k for top-K and k-way merge. That is why a size-k heap beats sorting whenever k is much smaller than n.</p>',

    viz: [
      {
        title: 'Top-K Largest (size-k min-heap)',
        legend: { current: 'number just read / placed', compare: 'items being compared', swap: 'number skipped / swapped', done: 'processed / settled', dim: 'not read yet', found: 'the top, or a number that got in' },
        inputs: [
          { name: 'arr', label: 'Stream (max 14)', type: 'numbers', default: '4, 1, 7, 3, 8, 5, 9, 2' },
          { name: 'k', label: 'k (1 - 8)', type: 'number', default: '3' },
        ],
        presets: [
          { label: 'Ascending stream (always replaces)', values: { arr: '1, 2, 3, 4, 5, 6, 7, 8', k: '3' } },
          { label: 'Descending stream (never replaces)', values: { arr: '9, 8, 7, 6, 5, 4, 3, 2', k: '3' } },
          { label: 'k = 1 (maximum)', values: { arr: '4, 1, 7, 3, 8, 5', k: '1' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(8, 12), 1, 50).join(', '), k: String(util.randInt(2, 4)) }),
        pseudocode: topKPseudo,
        run: function* ({ arr, k }) {
          if (arr.length < 1 || arr.length > 14) throw new Error('Enter between 1 and 14 numbers.');
          if (!Number.isInteger(k) || k < 1 || k > 8) throw new Error('k must be an integer between 1 and 8.');
          const heap = [];
          let idx = -1;
          const ord = (m) => m + (m % 100 >= 11 && m % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][m % 10] || 'th');
          const stream = (cur) => {
            const states = {};
            for (let j = 0; j < arr.length; j++) states[j] = j < idx ? 'done' : 'dim';
            if (cur) states[idx] = cur;
            return { kind: 'array', label: 'Input stream', items: arr, states, pointers: idx >= 0 ? { x: idx } : {} };
          };
          const V = (st, cur) => [stream(cur), ...heapViews(heap, st, `Min-heap of size at most ${k}`)];
          yield { line: [1, 2], msg: `Keep the ${k} biggest so far in a <b>min-heap</b>. Its top is the weakest of them, the one to beat.`, vars: { k }, views: V({}) };
          for (idx = 0; idx < arr.length; idx++) {
            const x = arr[idx];
            yield { line: 3, msg: `Next number: ${x}.`, vars: { x, size: heap.length, k }, views: V({}, 'current') };
            if (heap.length < k) {
              heap.push(x);
              yield { line: 4, msg: `Room left (${heap.length - 1} of ${k}), so add ${x}.`, vars: { x }, views: V({ [heap.length - 1]: 'current' }, 'current') };
              yield* siftUp(heap, heap.length - 1, { cmp: 4, swap: 4, stop: 4 }, (st) => V(st, 'current'), 'min');
            } else if (x > heap[0]) {
              const old = heap[0];
              heap[0] = x;
              yield { line: 5, msg: `${x} beats the weakest (${old}). Swap ${old} out, put ${x} in.`, vars: { x, evicted: old }, views: V({ 0: 'current' }, 'found') };
              yield* siftDown(heap, 0, heap.length, { cmp: 5, swap: 5, stop: 5 }, (st) => V(st, 'found'), 'min');
            } else {
              yield { line: 6, msg: `${x} does not beat ${heap[0]}. Skip it.`, vars: { x, kthLargest: heap[0] }, views: V({ 0: 'compare' }, 'swap') };
            }
          }
          idx = arr.length;
          const res = heap.slice().sort((p, q) => q - p);
          yield { line: 7, msg: `Done. Biggest ${Math.min(k, arr.length)}: ${res.join(', ')}. The top, <b>${heap[0]}</b>, is the ${ord(Math.min(k, arr.length))} largest${k > arr.length ? ' (fewer than k items came)' : ''}.`, vars: { topK: res.join(' '), root: heap[0] }, views: V({ 0: 'found' }) };
        },
      },
      {
        title: 'Running Median (two heaps)',
        legend: { current: 'number just read / placed', swap: 'item just moved across', done: 'already processed', dim: 'not read yet', found: 'the median value(s)' },
        inputs: [{ name: 'arr', label: 'Stream (max 14)', type: 'numbers', default: '5, 2, 8, 1, 9, 4, 7' }],
        presets: [
          { label: 'Increasing', values: { arr: '1, 2, 3, 4, 5, 6, 7' } },
          { label: 'Decreasing', values: { arr: '7, 6, 5, 4, 3, 2, 1' } },
          { label: 'Duplicates', values: { arr: '3, 3, 3, 1, 1, 5' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(6, 10), 1, 30).join(', ') }),
        pseudocode: medianPseudo,
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 14) throw new Error('Enter between 1 and 14 numbers.');
          const lo = [], hi = [], meds = [];
          let idx = -1;
          const V = (sl, sh) => {
            const stream = { kind: 'array', label: 'Stream', items: arr, states: Object.fromEntries(arr.map((_, j) => [j, j < idx ? 'done' : j === idx ? 'current' : 'dim'])), pointers: idx >= 0 ? { x: idx } : {} };
            return [
              stream,
              treeView(lo, sl || {}, 'lo: MAX-heap (lower half)', 'l'),
              treeView(hi, sh || {}, 'hi: MIN-heap (upper half)', 'h'),
              { kind: 'array', label: 'Medians so far', items: meds.slice() },
            ];
          };
          const med = () => (lo.length > hi.length ? lo[0] : (lo[0] + hi[0]) / 2);
          yield { line: 1, msg: 'Small half in a max-heap <code>lo</code>, big half in a min-heap <code>hi</code>. Their tops are the middle values.', vars: {}, views: V() };
          for (idx = 0; idx < arr.length; idx++) {
            const x = arr[idx];
            const px = hpush(lo, x, GT);
            yield { line: 2, msg: `New number ${x}: drop it into <code>lo</code> first.`, vars: { x, lo: lo.length, hi: hi.length }, views: V({ [px]: 'current' }) };
            const m = hpop(lo, GT);
            const pm = hpush(hi, m, LT);
            yield { line: 3, msg: `Move the biggest of <code>lo</code> (${m}) to <code>hi</code>. Now the small half stays small.`, vars: { moved: m, lo: lo.length, hi: hi.length }, views: V({}, { [pm]: 'swap' }) };
            if (hi.length > lo.length) {
              const m2 = hpop(hi, LT);
              const p2 = hpush(lo, m2, GT);
              yield { line: 4, msg: `<code>hi</code> got too big. Move its smallest (${m2}) back to <code>lo</code>.`, vars: { moved: m2, lo: lo.length, hi: hi.length }, views: V({ [p2]: 'swap' }) };
            } else {
              yield { line: 4, msg: `Sizes are balanced (${lo.length} and ${hi.length}). Nothing to move.`, vars: { lo: lo.length, hi: hi.length }, views: V() };
            }
            const md = med();
            meds.push(md);
            const odd = lo.length > hi.length;
            yield { line: odd ? 6 : 7, msg: odd ? `Odd count: median is the top of <code>lo</code> = <b>${md}</b>.` : `Even count: median = (${lo[0]} + ${hi[0]}) / 2 = <b>${md}</b>.`, vars: { median: md }, views: V({ 0: 'found' }, odd ? {} : { 0: 'found' }) };
          }
          yield { line: 5, msg: `Done. Final median ${meds[meds.length - 1]}.`, vars: { median: meds[meds.length - 1] }, views: V() };
        },
      },
      {
        title: 'K-way Merge',
        legend: { done: 'already in the output', frontier: 'waiting in the heap', current: 'just taken out' },
        inputs: [{ name: 'lists', label: 'Sorted lists separated by | (max 5 lists, 16 numbers)', type: 'text', default: '1 4 7 | 2 5 9 | 3 6 8 10' }],
        presets: [
          { label: 'Equal values across lists', values: { lists: '1 3 5 | 1 3 5 | 1 3 5' } },
          { label: 'One empty list', values: { lists: '2 4 6 | | 1 3 5' } },
          { label: 'One list dominates', values: { lists: '1 2 3 4 5 6 | 7 | 8' } },
        ],
        random: () => {
          const k = util.randInt(2, 4);
          const ls = [];
          for (let i = 0; i < k; i++) ls.push(util.randArray(util.randInt(2, 4), 1, 30).sort((a, b) => a - b).join(' '));
          return { lists: ls.join(' | ') };
        },
        pseudocode: mergePseudo,
        run: function* ({ lists: raw }) {
          const lists = String(raw).split('|').map((p) => p.trim().split(/[\s,]+/).filter((t) => t !== '').map(Number));
          if (lists.length < 1 || lists.length > 5) throw new Error('Use between 1 and 5 lists separated by |.');
          let total = 0;
          for (const L of lists) {
            for (let j = 0; j < L.length; j++) {
              if (!Number.isFinite(L[j])) throw new Error('Lists may only contain numbers.');
              if (j > 0 && L[j] < L[j - 1]) throw new Error('Each list must be sorted ascending: ' + L.join(' '));
            }
            total += L.length;
          }
          if (total < 1 || total > 16) throw new Error('Use between 1 and 16 numbers in total.');
          const width = Math.max(...lists.map((L) => L.length), 1);
          const heap = [], out = [];
          const less = (p, q) => (p[0] !== q[0] ? p[0] < q[0] : p[1] < q[1]);
          const consumed = new Set(), inHeap = new Set();
          const key = (i, j) => i + ',' + j;
          const V = (cur) => {
            const states = {};
            consumed.forEach((c) => { states[c] = 'done'; });
            inHeap.forEach((c) => { states[c] = 'frontier'; });
            if (cur) states[cur] = 'current';
            return [
              { kind: 'grid', label: 'Input lists (one per row): done = output, frontier = in the heap', cells: lists.map((L) => Array.from({ length: width }, (_, j) => (j < L.length ? L[j] : ''))), rowLabels: lists.map((_, i) => 'L' + (i + 1)), states },
              treeView(heap, {}, 'Min-heap of heads: value (list)', 'm', (e) => `${e[0]} (L${e[1] + 1})`),
              { kind: 'array', label: 'Output', items: out.slice() },
            ];
          };
          yield { line: 1, msg: `Merge ${lists.length} sorted lists. The heap holds just the front item of each list.`, vars: { k: lists.length, N: total }, views: V() };
          lists.forEach((L, i) => { if (L.length) { hpush(heap, [L[0], i, 0], less); inHeap.add(key(i, 0)); } });
          yield { line: 2, msg: `Add each list's first item. The top, ${heap.length ? heap[0][0] : '-'}, is the smallest overall.`, vars: { heapSize: heap.length }, views: V() };
          while (heap.length) {
            const [v, i, j] = hpop(heap, less);
            inHeap.delete(key(i, j));
            out.push(v);
            yield { line: 4, msg: `Take the smallest, <b>${v}</b> (from L${i + 1}), into the output.`, vars: { v, list: 'L' + (i + 1), out: out.length }, views: V(key(i, j)) };
            consumed.add(key(i, j));
            if (j + 1 < lists[i].length) {
              hpush(heap, [lists[i][j + 1], i, j + 1], less);
              inHeap.add(key(i, j + 1));
              yield { line: 5, msg: `L${i + 1} has a next item, ${lists[i][j + 1]}. Add it to the heap.`, vars: { pushed: lists[i][j + 1], heapSize: heap.length }, views: V() };
            } else {
              yield { line: 5, msg: `L${i + 1} is used up. Nothing to add.`, vars: { heapSize: heap.length }, views: V() };
            }
          }
          yield { line: 6, msg: `Done. Merged: ${out.join(', ')}.`, vars: { N: total }, views: V() };
        },
      },
    ],

    quiz: [
      { q: 'To find the k LARGEST elements of a stream, which heap do you keep?', options: ['A min-heap of size k', 'A max-heap of size k', 'A max-heap holding all n elements', 'A min-heap holding all n elements'], answer: 0, explain: 'The root of a min-heap is the smallest of the current k candidates, exactly the element that a bigger newcomer must evict.' },
      { q: 'What is the time complexity of the size-k heap method for top-K over n items?', options: ['O(n log n)', 'O(k log n)', 'O(n)', 'O(n log k)'], answer: 3, explain: 'Each of the n items costs at most one O(log k) sift in a heap of size k.' },
      { q: 'nums = [4, 1, 7, 3, 8, 5], k = 3, size-k min-heap. After processing all numbers, what is the root (the 3rd largest)?', options: ['4', '5', '7', '8'], answer: 1, explain: 'Heap evolves {1,4,7} -> {3,4,7} -> {4,7,8} -> {5,7,8}. The root is 5, the third largest overall.' },
      { q: 'In the two-heap running-median technique, what do the two heaps store?', options: ['Two min-heaps with odd and even positions', 'A max-heap of the lower half and a min-heap of the upper half', 'A min-heap of the lower half and a max-heap of the upper half', 'One max-heap and one sorted list'], answer: 1, explain: 'We need the largest of the small half and the smallest of the large half, which are the tops of a max-heap and a min-heap respectively.' },
      { q: 'After adding 5, 2, 8, 1 to a running-median structure, what is the median?', options: ['2', '3', '3.5', '5'], answer: 2, explain: 'Sorted data is 1, 2, 5, 8. Even count, so the median is (2 + 5) / 2 = 3.5.' },
      { q: 'Merging k sorted lists with N total elements using a heap of list heads costs?', options: ['O(N log k)', 'O(N k)', 'O(N log N)', 'O(k log N)'], answer: 0, explain: 'The heap holds at most k entries, so each of the N pops/pushes costs O(log k).' },
      { q: 'Python heapq has only a min-heap. How do you use it as a max-heap of numbers?', options: ['Call heapq.maxheap()', 'Pass reverse=True to heappush', 'Push negated values and negate on pop', 'Sort the list after every push'], answer: 2, explain: 'Negating reverses the order, so the smallest negative is the largest original value.' },
      { q: 'Size-k min-heap holds the current top-k. A new value x arrives with x less than the root. What do you do?', options: ['Replace the root with x anyway', 'Ignore x, since it cannot be in the top k', 'Pop twice and push x', 'Push x and let the heap grow to k + 1'], answer: 1, explain: 'The heap already holds k values that are all at least the root, and x is smaller, so x cannot be among the k largest.' },
    ],

    problems: [
      { title: 'Kth Largest Element in a Stream', url: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/', difficulty: 'Easy', note: 'Size-k min-heap; the root is the answer after every add.' },
      { title: 'Kth Largest Element in an Array', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', difficulty: 'Medium', note: 'Size-k min-heap (or quickselect).' },
      { title: 'Top K Frequent Elements', url: 'https://leetcode.com/problems/top-k-frequent-elements/', difficulty: 'Medium', note: 'Count with a hash map, then size-k heap on (count, value).' },
      { title: 'K Closest Points to Origin', url: 'https://leetcode.com/problems/k-closest-points-to-origin/', difficulty: 'Medium', note: 'Max-heap of size k keyed by squared distance.' },
      { title: 'Kth Smallest Element in a Sorted Matrix', url: 'https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/', difficulty: 'Medium', note: 'Rows are the sorted lists: pop k times.' },
      { title: 'Merge k Sorted Lists', url: 'https://leetcode.com/problems/merge-k-sorted-lists/', difficulty: 'Hard', note: 'Heap of (value, list id, node) to avoid comparing nodes.' },
      { title: 'Find Median from Data Stream', url: 'https://leetcode.com/problems/find-median-from-data-stream/', difficulty: 'Hard', note: 'Max-heap lower half + min-heap upper half.' },
      { title: 'Smallest Range Covering Elements from K Lists', url: 'https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/', difficulty: 'Hard', note: 'K-way merge heap while tracking the current maximum.' },
    ],
  });
})();
