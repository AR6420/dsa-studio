// Unit: sorting-b  (quick-sort, heap-sort, counting-sort, radix-sort)
(function () {
  const { util } = DSA;

  /* ------------------------------------------------------------------ */
  /* QUICK SORT                                                          */
  /* ------------------------------------------------------------------ */
  DSA.topic({
    id: 'quick-sort',
    title: 'Quick Sort',
    level: 'intermediate',
    minutes: 50,
    summary: 'Pick a pivot, partition the array into smaller-than-pivot and larger-than-pivot parts, then recurse on each part. The workhorse in-place O(n log n) sort.',
    tags: ['sorting', 'divide and conquer', 'comparison sort', 'in-place', 'unstable', 'partition', 'quickselect'],
    prereqs: ['merge-sort', 'recursion'],

    glance: {
      idea: 'Pick one number (the <b>pivot</b>), shove smaller numbers to its left and bigger ones to its right. The pivot is now in its final spot. Repeat on each side.',
      analogy: 'sorting a class by height: pick one kid, everyone shorter stands on the left, everyone taller on the right, then each group repeats the trick.',
      steps: [
        'If the part has 0 or 1 items, stop: it is already sorted.',
        'Choose the <b>pivot</b> (here: the last item).',
        '<b>Partition</b>: sweep through, moving every item smaller than the pivot to the front.',
        'Swap the pivot into the spot just after the small items. It is now in its final place.',
        'Run quick sort on the left part and on the right part.',
      ],
      when: [
        'You need a fast <dfn title="Uses no extra array, just a few variables (plus the recursion stack)">in-place</dfn> sort and do not care about <dfn title="Equal items keep their original order">stability</dfn>.',
        '"k-th smallest / largest" with no full sort: <b>quickselect</b> (recurse into one side only, expected O(n)).',
        'Split items into two groups by a yes/no test (Move Zeroes) or three groups (Sort Colors): that is one partition pass.',
      ],
      gotchas: [
        'Sorted (or all-equal) input with a last-element pivot gives O(n²). Use a random or median-of-3 pivot.',
        'Not stable: swaps can jump an item over equal ones.',
        'Recursion depth can reach n in the worst case. Recurse on the smaller side and loop on the larger to keep it O(log n).',
        'Duplicates: plain Lomuto degrades on many equal keys. Use 3-way partition.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Sort a list by splitting it around one chosen number.</p><div class="eg">7 2 9 4 3 8 1 5   →   1 2 3 4 5 7 8 9</div><p>The trick: it is easy to sort a list once the small numbers are on one side and the big numbers on the other.</p>` },
      { title: 'Pick a pivot, split around it', html: `<p>Pick one number: the <dfn title="the number everything else is compared against">pivot</dfn>. Smaller ones go left, bigger ones go right.</p><div class="eg">5 1 4 2 <b>3</b>   (pivot = 3)
1 2 <b>3</b> 5 4</div><p>The 3 is now in its <b>final</b> place. It will never move again.</p>` },
      { title: 'How the split works', html: `<p>Keep a marker <code>i</code> = where the next small item goes. Scan; when an item is smaller than the pivot, swap it to <code>i</code> and move <code>i</code> right.</p><div class="eg">5 1 4 2 | 3     i=0
5 is big: skip. 1 is small: swap with i → 1 5 4 2   i=1
4 is big: skip. 2 is small: swap with i → 1 2 4 5   i=2
put pivot at i      → 1 2 <b>3</b> 5 4</div>` },
      { title: 'Repeat on both sides', html: `<p>Now sort <code>1 2</code> and <code>5 4</code> the same way. Each is a smaller version of the same problem. A part with 0 or 1 items is already sorted, so we stop there.</p><p>This "solve smaller copies of yourself" idea is <dfn title="a function that calls itself on a smaller input">recursion</dfn>.</p>` },
      { title: 'The bad case', html: `<p>If the pivot is always the smallest or biggest, one side is empty and the work barely shrinks:</p><div class="eg">1 2 3 4 5, pivot = 5 (last)
→ left side: 1 2 3 4, right side: empty</div><p>Already-sorted input does exactly this with a last-item pivot. Fix: pick a <b>random</b> pivot, or the median of three (the middle value of the first, middle and last items).</p>` },
      { title: 'How fast is it?', html: `<p>Good pivots halve the list each time. The number of halvings is about <i>log n</i> (10 for 1,000 items), so the total is about <b>n log n</b> steps.</p><div class="eg">1,000 items ≈ 10,000 steps
bad pivots: ≈ 1,000,000 (n²)</div><p>In practice it is among the fastest sorts. Press <b>Play</b> and watch the pivot (marked) land in its final place.</p>` },
    ],

    lesson: [
      {
        h: 'The idea: partition, then recurse',
        html: `<p>Merge sort does its hard work <i>after</i> the recursive calls (the merge). Quick sort flips this: it does the hard work <i>before</i> recursing. It picks one element, the <b>pivot</b>, and rearranges the array so that:</p>
        <ul><li>everything to the <b>left</b> of the pivot is <code>&lt;</code> (or <code>&le;</code>) the pivot,</li>
        <li>everything to the <b>right</b> of the pivot is <code>&ge;</code> the pivot,</li>
        <li>the pivot itself sits in its <b>final sorted position</b>.</li></ul>
        <p>That rearrangement is called <b>partitioning</b>. After it, the pivot never moves again, and the two sides are completely independent sub-problems: sort the left part, sort the right part. There is nothing to combine afterwards, because the left part is already entirely smaller than the right part. When a part has 0 or 1 elements it is trivially sorted (the base case).</p>
        <div class="callout">One-sentence summary: <b>"Put one element in its final place, split the rest around it, repeat."</b></div>`,
      },
      {
        h: 'Lomuto partition, step by step',
        html: `<p>The simplest partition scheme (Lomuto) uses the last element as the pivot and keeps a boundary index <code>i</code>: everything in <code>A[lo..i-1]</code> is known to be <code>&lt; pivot</code>. A scanner <code>j</code> walks from <code>lo</code> to <code>hi-1</code>; whenever <code>A[j] &lt; pivot</code> we swap it to position <code>i</code> and grow the boundary. At the end we swap the pivot into position <code>i</code>.</p>
        <p>Partition <code>[3, 8, 2, 5, 1, 4]</code> with pivot <code>4</code> (the last element):</p>
        <table><tr><th>j</th><th>A[j]</th><th>Action</th><th>Array</th><th>i</th></tr>
        <tr><td>0</td><td>3</td><td>3 &lt; 4: swap A[0],A[0]</td><td><code>[3, 8, 2, 5, 1, 4]</code></td><td>1</td></tr>
        <tr><td>1</td><td>8</td><td>8 &ge; 4: skip</td><td><code>[3, 8, 2, 5, 1, 4]</code></td><td>1</td></tr>
        <tr><td>2</td><td>2</td><td>2 &lt; 4: swap A[1],A[2]</td><td><code>[3, 2, 8, 5, 1, 4]</code></td><td>2</td></tr>
        <tr><td>3</td><td>5</td><td>skip</td><td><code>[3, 2, 8, 5, 1, 4]</code></td><td>2</td></tr>
        <tr><td>4</td><td>1</td><td>1 &lt; 4: swap A[2],A[4]</td><td><code>[3, 2, 1, 5, 8, 4]</code></td><td>3</td></tr>
        <tr><td>end</td><td>-</td><td>swap pivot A[5] with A[3]</td><td><code>[3, 2, 1, <b>4</b>, 8, 5]</code></td><td>returns 3</td></tr></table>
        <p>Now <code>4</code> is at index 3, its final position. Recurse on <code>[3,2,1]</code> and <code>[8,5]</code>.</p>`,
      },
      {
        h: 'Why it is correct (the invariant)',
        html: `<p>During the scan, three zones always hold, for the current <code>i</code> and <code>j</code>:</p>
        <ul><li><code>A[lo .. i-1]</code> are all <code>&lt; pivot</code>,</li>
        <li><code>A[i .. j-1]</code> are all <code>&ge; pivot</code>,</li>
        <li><code>A[j .. hi-1]</code> are not yet examined, and <code>A[hi]</code> is the pivot.</li></ul>
        <p>Examining <code>A[j]</code>: if it is <code>&ge; pivot</code> it simply extends the middle zone (just advance <code>j</code>). If it is <code>&lt; pivot</code>, swapping it with <code>A[i]</code> (the first element of the middle zone, which is <code>&ge; pivot</code>) puts a small element at the end of the left zone and moves a big element to the end of the middle zone. Both invariants survive. When the scan ends there is no unexamined zone, so swapping the pivot with <code>A[i]</code> puts a <code>&ge;</code> element at the end (still correct) and the pivot between the two zones. By induction on the size of the range, each recursive call sorts its part, and since all of the left is <code>&le;</code> pivot <code>&le;</code> all of the right, the whole range is sorted.</p>`,
      },
      {
        h: 'Running time: why the pivot decides everything',
        html: `<p>Partitioning a range of size <code>m</code> costs <code>m - 1</code> comparisons, i.e. <code>O(m)</code>. The total cost depends on how <i>balanced</i> the split is:</p>
        <ul><li><b>Best / average case, O(n log n):</b> if the pivot lands near the middle, we get <code>T(n) = 2T(n/2) + O(n)</code>, the same recurrence as merge sort. Even a consistently lopsided 10%/90% split gives depth <code>log<sub>10/9</sub> n</code> and stays <code>O(n log n)</code>. The average over all permutations (or over random pivots) is about <code>1.39 n log<sub>2</sub> n</code> comparisons.</li>
        <li><b>Worst case, O(n&sup2;):</b> if the pivot is always the smallest or largest element, one side is empty: <code>T(n) = T(n-1) + O(n)</code>. With "last element as pivot" this happens on <b>already sorted</b> or <b>reverse sorted</b> input, which is a very common input in practice!</li></ul>
        <p>The fix is a better pivot choice: a <b>random</b> pivot (swap a random element into position <code>hi</code> first), or <b>median-of-three</b> (median of first, middle, last). A random pivot makes the worst case astronomically unlikely for <i>every</i> input, so no adversary can pick a bad input in advance. Try the "Sorted" preset in the visualizer with <code>pivot = last</code>, then with <code>pivot = median</code>, and compare the number of frames.</p>
        <div class="callout warn"><b>Duplicates:</b> with the Lomuto scheme above, an array of all equal values sends everything to the right side (nothing is strictly smaller), giving O(n&sup2;). Real libraries use <b>3-way partitioning</b> (less / equal / greater, as in the Dutch national flag problem) or Hoare's two-pointer scheme which splits equal keys evenly.</div>`,
      },
      {
        h: 'Space, stability and in-place behaviour',
        html: `<p>Quick sort needs no auxiliary array: partitioning swaps elements inside the array, so it is <b>in-place</b>. The only extra memory is the <b>recursion stack</b>: <code>O(log n)</code> on average, but <code>O(n)</code> in the worst case if you recurse blindly on a degenerate split. A standard trick bounds the stack to <code>O(log n)</code> always: <b>recurse into the smaller part and loop on the larger part</b> (tail-call elimination). Each recursive call then halves the problem size at least.</p>
        <p>Quick sort is <b>not stable</b>. The long-distance swap <code>swap(A[i], A[j])</code> can jump an element over equal elements: sorting <code>[2a, 2b, 1]</code> by value with pivot <code>1</code> swaps <code>2a</code> with <code>1</code>, giving <code>[1, 2b, 2a]</code>, where the two 2s changed relative order. If you need stability, use merge sort (or sort pairs <code>(key, original_index)</code>).</p>`,
      },
      {
        h: 'Variants and a free bonus: Quickselect',
        html: `<ul><li><b>Hoare partition:</b> two pointers move toward each other from both ends and swap out-of-place pairs. About 3x fewer swaps than Lomuto, but trickier to get right (off-by-one errors are very common).</li>
        <li><b>3-way quick sort:</b> maintain <code>lt</code>, <code>i</code>, <code>gt</code> pointers so that equal keys form a middle block that is never touched again. O(n) on arrays with few distinct keys.</li>
        <li><b>Introsort:</b> quick sort that switches to heap sort when recursion depth exceeds <code>2 log n</code>, guaranteeing O(n log n). C++ <code>std::sort</code> does this (plus insertion sort on tiny ranges).</li>
        <li><b>Quickselect:</b> to find the <code>k</code>-th smallest element you only need to recurse into the <i>one</i> side that contains index <code>k</code>. Expected time <code>n + n/2 + n/4 + ... = O(n)</code>. This is the answer to "Kth Largest Element in an Array".</li></ul>
        <p>Practical note: quick sort is usually the fastest comparison sort on arrays because the inner loop is tiny and scans memory sequentially (cache friendly).</p>`,
      },
      {
        h: 'Common bugs and how to recognise it in interviews',
        html: `<ul><li>Recursing on <code>(lo, p)</code> instead of <code>(lo, p-1)</code>: the pivot is already placed, and including it can loop forever on a 2-element range.</li>
        <li>Forgetting the base case <code>lo &gt;= hi</code>, causing infinite recursion on empty ranges.</li>
        <li>Choosing a fixed pivot and being hit by sorted input (TLE on judges!).</li>
        <li>Using <code>&le;</code> and <code>&lt;</code> inconsistently in Hoare partitioning.</li></ul>
        <p><b>Spot it when:</b> the problem asks for the k-th largest/smallest (quickselect), asks you to partition by a predicate (move all zeros, sort colors, even before odd: these are one partition call), or demands in-place sorting without stability. The words "in-place" and "average O(n log n)" point to quick sort; "stable" or "guaranteed worst case" point away from it.</p>`,
      },
    ],
    takeaways: [
      'Partition places the pivot in its <b>final</b> position, then the two sides are sorted independently, with no merge step.',
      'Average O(n log n); worst case O(n&sup2;) when pivots are consistently extreme (sorted input + last-element pivot). Use random or median-of-three pivots.',
      'In-place with O(log n) expected stack; recurse into the smaller side to cap the stack at O(log n).',
      '<b>Not stable.</b> Plain Lomuto is also slow on many duplicates; use 3-way partition.',
      'Quickselect (recurse on one side only) finds the k-th smallest in expected O(n).',
    ],

    pseudocode: [
      'procedure quickSort(A, lo, hi)',
      '  if lo >= hi then return           // 0 or 1 element',
      '  p ← partition(A, lo, hi)',
      '  quickSort(A, lo, p-1)',
      '  quickSort(A, p+1, hi)',
      '',
      'procedure partition(A, lo, hi)      // Lomuto',
      '  pivot ← A[hi]',
      '  i ← lo',
      '  for j ← lo to hi-1',
      '    if A[j] < pivot then',
      '      swap A[i], A[j]',
      '      i ← i + 1',
      '  swap A[i], A[hi]                  // pivot to final place',
      '  return i',
    ],

    code: {
      python: `
import random

def quick_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return a
    p = partition(a, lo, hi)
    quick_sort(a, lo, p - 1)
    quick_sort(a, p + 1, hi)
    return a

def partition(a, lo, hi):
    # random pivot defends against sorted input; move it to the end
    r = random.randint(lo, hi)
    a[r], a[hi] = a[hi], a[r]
    pivot = a[hi]
    i = lo                      # a[lo..i-1] < pivot
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]   # pivot lands in final position
    return i

def quickselect(a, k):
    """k-th smallest (0-based) in expected O(n); destroys order of a."""
    lo, hi = 0, len(a) - 1
    while True:
        p = partition(a, lo, hi)
        if p == k:
            return a[p]
        if p < k:
            lo = p + 1
        else:
            hi = p - 1

data = [3, 8, 2, 5, 1, 4]
assert quick_sort(data[:]) == [1, 2, 3, 4, 5, 8]
assert quick_sort([]) == []
assert quick_sort([5, 5, 5, 1, 5]) == [1, 5, 5, 5, 5]
assert quickselect(data[:], 2) == 3
print(quick_sort(data[:]))  # [1, 2, 3, 4, 5, 8]
`,
      java: `
import java.util.*;

public class QuickSort {
    static final Random RNG = new Random();

    static void quickSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = partition(a, lo, hi);
        quickSort(a, lo, p - 1);
        quickSort(a, p + 1, hi);
    }

    static int partition(int[] a, int lo, int hi) {
        int r = lo + RNG.nextInt(hi - lo + 1);   // random pivot
        swap(a, r, hi);
        int pivot = a[hi];
        int i = lo;                               // a[lo..i-1] < pivot
        for (int j = lo; j < hi; j++) {
            if (a[j] < pivot) swap(a, i++, j);
        }
        swap(a, i, hi);                           // pivot to final place
        return i;
    }

    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    public static void main(String[] args) {
        int[] a = {3, 8, 2, 5, 1, 4};
        quickSort(a, 0, a.length - 1);
        System.out.println(Arrays.toString(a));   // [1, 2, 3, 4, 5, 8]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int partitionRange(vector<int>& a, int lo, int hi) {
    int r = lo + rand() % (hi - lo + 1);   // random pivot
    swap(a[r], a[hi]);
    int pivot = a[hi];
    int i = lo;                             // a[lo..i-1] < pivot
    for (int j = lo; j < hi; j++) {
        if (a[j] < pivot) swap(a[i++], a[j]);
    }
    swap(a[i], a[hi]);                      // pivot to final place
    return i;
}

void quickSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partitionRange(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}

int main() {
    vector<int> a = {3, 8, 2, 5, 1, 4};
    quickSort(a, 0, (int)a.size() - 1);
    for (int x : a) cout << x << " ";       // 1 2 3 4 5 8
    cout << endl;
}
`,
    },

    complexity: [
      { label: 'Best', time: 'O(n log n)', space: 'O(log n)', note: 'pivot always near the median' },
      { label: 'Average', time: 'O(n log n)', space: 'O(log n)', note: '~1.39 n log2 n comparisons' },
      { label: 'Worst', time: 'O(n²)', space: 'O(n)', note: 'pivot always min/max; stack O(log n) if you recurse on the smaller side first' },
    ],
    complexityNote: '<p>Stable: <b>no</b>. In-place: yes (apart from the recursion stack). Quickselect: expected O(n), worst O(n&sup2;).</p>',

    viz: [
      {
        title: 'Quick Sort (Lomuto)',
        inputs: [
          { name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '7, 2, 9, 4, 3, 8, 1, 5' },
          { name: 'pivot', label: 'Pivot rule: last or median', type: 'string', default: 'last' },
        ],
        presets: [
          { label: 'Sorted + last pivot (worst)', values: { arr: '1, 2, 3, 4, 5, 6, 7, 8', pivot: 'last' } },
          { label: 'Sorted + median pivot', values: { arr: '1, 2, 3, 4, 5, 6, 7, 8', pivot: 'median' } },
          { label: 'Duplicates', values: { arr: '4, 2, 4, 4, 1, 2, 4', pivot: 'last' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(6, 10), 1, 40).join(', '), pivot: Math.random() < 0.5 ? 'last' : 'median' }),
        legend: { dim: 'outside the part being sorted', current: 'where the next small item goes (i)', compare: 'item being tested (j)', swap: 'being swapped', pivot: 'the pivot', done: 'in its final place' },
        run: function* ({ arr, pivot }) {
          if (arr.length < 1 || arr.length > 14) throw new Error('Use 1 to 14 numbers.');
          const mode = String(pivot || 'last').trim().toLowerCase();
          if (mode !== 'last' && mode !== 'median') throw new Error('Pivot rule must be "last" or "median".');
          const a = arr.slice();
          const n = a.length;
          const done = {};
          const stack = [];
          const view = (lo, hi, states, pointers) => {
            const st = {};
            if (lo <= hi) for (let k = 0; k < n; k++) if (k < lo || k > hi) st[k] = 'dim';
            Object.assign(st, done, states);
            return [
              { kind: 'array', items: a, style: 'bars', states: st, pointers },
              { kind: 'stack', items: stack.slice(), label: 'Call stack (bottom → top)' },
            ];
          };
          function* qs(lo, hi) {
            stack.push(`qs(${lo},${hi})`);
            if (lo >= hi) {
              if (lo === hi) done[lo] = 'done';
              yield { line: 2, msg: lo === hi ? `Only one item here (index ${lo}), so it is already in place.` : `Nothing in this part. Go back.`, vars: { lo, hi }, views: view(lo, hi, {}) };
              stack.pop();
              return;
            }
            yield { line: 3, msg: `Sort indexes ${lo} to ${hi}: pick a pivot and split around it.`, vars: { lo, hi }, views: view(lo, hi, {}) };
            if (mode === 'median') {
              const mid = (lo + hi) >> 1;
              const m = [lo, mid, hi].sort((x, y) => a[x] - a[y] || x - y)[1];
              if (m !== hi) {
                yield { line: 8, msg: `Middle value of ${a[lo]}, ${a[mid]}, ${a[hi]} is ${a[m]}. Move it to the end to be the pivot.`, vars: { lo, hi }, views: view(lo, hi, { [m]: 'swap', [hi]: 'swap' }) };
                [a[m], a[hi]] = [a[hi], a[m]];
              }
            }
            const pv = a[hi];
            yield { line: 8, msg: `Pivot = ${pv}. Check each item; i marks where the next smaller item goes.`, vars: { lo, hi, pivot: pv }, views: view(lo, hi, { [hi]: 'pivot' }, { pivot: hi }) };
            let i = lo;
            for (let j = lo; j < hi; j++) {
              yield { line: 11, msg: `Is ${a[j]} smaller than the pivot ${pv}? ${a[j] < pv ? 'Yes.' : 'No, leave it on the right.'}`, vars: { lo, hi, pivot: pv, i, j }, views: view(lo, hi, { [hi]: 'pivot', [i]: 'current', [j]: 'compare' }, { i, j, pivot: hi }) };
              if (a[j] < pv) {
                if (i !== j) [a[i], a[j]] = [a[j], a[i]];
                yield { line: [12, 13], msg: i !== j ? `Swap ${a[i]} and ${a[j]} so the small one goes left. i moves to ${i + 1}.` : `${a[j]} is already in the right spot. i moves to ${i + 1}.`, vars: { lo, hi, pivot: pv, i: i + 1, j }, views: view(lo, hi, { [hi]: 'pivot', [i]: 'swap', [j]: 'swap' }, { i, j, pivot: hi }) };
                i++;
              }
            }
            [a[i], a[hi]] = [a[hi], a[i]];
            done[i] = 'done';
            yield { line: 14, msg: `Put the pivot ${pv} at index ${i}. Smaller items are on its left, the rest on its right. ${pv} is final.`, vars: { lo, hi, p: i }, views: view(lo, hi, {}, { p: i }) };
            const p = i;
            yield { line: 4, msg: `Now sort the left part (indexes ${lo} to ${p - 1}).`, vars: { lo, hi, p }, views: view(lo, hi, {}) };
            yield* qs(lo, p - 1);
            yield { line: 5, msg: `Left part done. Now sort the right part (indexes ${p + 1} to ${hi}).`, vars: { lo, hi, p }, views: view(lo, hi, {}) };
            yield* qs(p + 1, hi);
            stack.pop();
          }
          yield* qs(0, n - 1);
          for (let k = 0; k < n; k++) done[k] = 'done';
          yield { line: 1, msg: `Sorted: [${a.join(', ')}]`, vars: { n }, views: view(0, -1, {}) };
        },
      },
    ],

    quiz: [
      { q: 'Lomuto partition of <code>[3, 8, 2, 5, 1, 4]</code> with pivot = last element (4). What is the array after partition and what index does it return?', options: ['[3, 8, 2, 5, 1, 4], index 5', '[1, 2, 3, 4, 8, 5], index 3', '[3, 2, 1, 4, 8, 5], index 3', '[3, 2, 1, 4, 5, 8], index 3'], answer: 2, explain: 'Scan: 3&lt;4 (swap with itself, i=1), 8 skip, 2&lt;4 swap A[1],A[2] → [3,2,8,5,1,4] (i=2), 5 skip, 1&lt;4 swap A[2],A[4] → [3,2,1,5,8,4] (i=3). Finally swap pivot with A[3] → [3,2,1,4,8,5], return 3.' },
      { q: 'Which input makes quick sort (last element as pivot, Lomuto) hit its worst case?', options: ['A random permutation', 'An already sorted array', 'An array with n/2 distinct values', 'An array of length 2'], answer: 1, explain: 'On sorted input the last element is the maximum, so every partition puts all other elements on the left: T(n)=T(n-1)+O(n)=O(n²).' },
      { q: 'What is the <i>expected</i> auxiliary space of quick sort with random pivots (recursion included)?', options: ['O(1)', 'O(n)', 'O(n log n)', 'O(log n)'], answer: 3, explain: 'No extra array, but the recursion stack has expected depth O(log n). It is O(1) only if you eliminate recursion entirely, which needs an explicit stack.' },
      { q: 'Is quick sort stable?', options: ['No: partition swaps can move an element across equal elements', 'Yes, always', 'Yes, if you use random pivots', 'Yes, if you use Hoare partition'], answer: 0, explain: 'Swapping A[i] with a far-away A[j] can reorder equal keys. Neither pivot choice nor the partition scheme fixes this.' },
      { q: 'How can you guarantee the recursion stack never exceeds O(log n) frames?', options: ['Use a random pivot', 'Use insertion sort for small ranges', 'Recurse on the smaller part and loop on the larger part', 'Sort the array first'], answer: 2, explain: 'The smaller part has at most half the elements, so recursive depth is at most log2 n. The larger part is handled by the loop (tail-call elimination). A random pivot only makes deep recursion unlikely, not impossible.' },
      { q: 'What is the running time of the Lomuto quick sort above on an array of n <i>equal</i> elements?', options: ['O(n)', 'O(n²)', 'O(n log n)', 'O(log n)'], answer: 1, explain: 'No element is strictly less than the pivot, so i never moves and the pivot ends at index lo; the split is always 0 / n-1, giving O(n²). 3-way partitioning fixes this.' },
      { q: 'Quickselect finds the k-th smallest element by recursing into only the side containing index k. Its expected time is…', options: ['O(n)', 'O(n log n)', 'O(k log n)', 'O(n²)'], answer: 0, explain: 'Expected work is n + n/2 + n/4 + ... &le; 2n, a geometric series. (Worst case is still O(n²).)' },
    ],

    problems: [
      { title: 'Sort Colors', url: 'https://leetcode.com/problems/sort-colors/', difficulty: 'Medium', note: 'Three-way partition (Dutch national flag) with lt / i / gt pointers.' },
      { title: 'Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/', difficulty: 'Medium', note: 'Implement quick sort with a random pivot (naive pivots TLE on sorted tests) or merge sort.' },
      { title: 'Kth Largest Element in an Array', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', difficulty: 'Medium', note: 'Quickselect: expected O(n); compare with a size-k heap.' },
      { title: 'Move Zeroes', url: 'https://leetcode.com/problems/move-zeroes/', difficulty: 'Easy', note: 'A single partition pass using predicate "x != 0".' },
      { title: 'Top K Frequent Elements', url: 'https://leetcode.com/problems/top-k-frequent-elements/', difficulty: 'Medium', note: 'Quickselect on frequencies or bucket sort.' },
      { title: 'Wiggle Sort II', url: 'https://leetcode.com/problems/wiggle-sort-ii/', difficulty: 'Medium', note: 'Find the median with quickselect, then interleave.' },
      { title: 'Largest Number', url: 'https://leetcode.com/problems/largest-number/', difficulty: 'Medium', note: 'Sort with a custom comparator: a before b if a+b > b+a as strings.' },
    ],
  });

  /* ------------------------------------------------------------------ */
  /* HEAP SORT                                                           */
  /* ------------------------------------------------------------------ */
  DSA.topic({
    id: 'heap-sort',
    title: 'Heap Sort',
    level: 'intermediate',
    minutes: 45,
    summary: 'Build a max-heap inside the array, then repeatedly swap the maximum to the end and repair the heap: guaranteed O(n log n), in place.',
    tags: ['sorting', 'heap', 'comparison sort', 'in-place', 'unstable', 'selection'],
    prereqs: ['selection-sort', 'big-o'],

    glance: {
      idea: 'Turn the array into a <b>max-heap</b> (biggest value on top), then repeatedly swap the top with the last item and shrink the heap. Biggest values fill the end first.',
      analogy: 'a tournament bracket where the champion always sits at the top: crown the champion, put them at the back of the line, re-run the bracket for the rest.',
      steps: [
        '<b>Build</b> a max-heap: for each parent from the last one down to index 0, <b>sift it down</b>.',
        'Swap the root (biggest) with the last heap item. That item is now final.',
        'Shrink the heap by one.',
        '<b>Sift down</b> the new root: swap it with its larger child until both children are smaller.',
        'Repeat steps 2-4 until the heap has one item.',
      ],
      when: [
        'You need <b>guaranteed</b> O(n log n) with O(1) extra space (no bad inputs).',
        'You only need the top k items: a heap does it without a full sort.',
        'Problems that repeatedly need "the current largest/smallest" (priority queue, merge k lists).',
      ],
      gotchas: [
        'Children of index <code>i</code> are <code>2i+1</code> and <code>2i+2</code>; parent is <code>(i-1)/2</code> (integer division).',
        'Sift down with the <b>larger</b> child, not the smaller one.',
        'Build starts at <code>n/2 - 1</code>, not n-1 (leaves are already heaps).',
        'Not stable, and slower than quick sort in practice (poor cache use).',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Always grab the biggest, and put it at the back.</p><p>If the biggest value were always easy to find, sorting would be easy: take it, take the next biggest, and so on. A <b>heap</b> makes "find the biggest" instant.</p>` },
      { title: 'What is a heap?', html: `<p>A <dfn title="a tree where every parent is at least as big as its children">max-heap</dfn> is a tree where every parent is ≥ its children, so the <b>biggest is on top</b>.</p><div class="eg">      <b>9</b>
     /   \\
    5     7
   / \\
  1   4</div><p>It is stored in a plain array: <code>[9, 5, 7, 1, 4]</code>.</p>` },
      { title: 'Tree in an array', html: `<p>No pointers needed. For the item at index <code>i</code>:</p><div class="eg">left child  = 2i + 1
right child = 2i + 2
index 1 (5) → children at 3 and 4 (1 and 4)</div><p>The tree picture and the array are the same data.</p>` },
      { title: 'Sift down: fix a bad top', html: `<p>If a small number sits on top, <b>swap it with its bigger child</b>, and repeat until it fits (check it again against its new children).</p><div class="eg">  2          9
 / \\   →    / \\
9   7      2   7     (9 was the bigger child)</div><p>Building a heap = sift down every parent, from the bottom up.</p>` },
      { title: 'Now sort', html: `<p>Repeat: swap the top (biggest) with the <b>last</b> heap slot, shrink the heap by one, sift the new top down.</p><div class="eg">[9 5 7 1 4] → swap 9,4 → [4 5 7 1 | <b>9</b>]
sift 4 down       → [7 5 4 1 | <b>9</b>]</div><p>The sorted part grows from the right.</p>` },
      { title: 'How fast is it?', html: `<p>n times we sift down, at most about <b>log n</b> levels (10 for 1,000 items): <b>n log n</b> steps, <b>always</b>.</p><div class="eg">1,000 items ≈ 10,000 steps</div><p>No extra array needed. Press <b>Play</b>: the array and its tree are shown together.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: selection sort with a smarter "find the max"',
        html: `<p>Selection sort repeatedly finds the largest remaining element and puts it at the end, but finding the maximum costs <code>O(n)</code> each time, giving <code>O(n&sup2;)</code>. Heap sort keeps exactly the same plan, <b>"largest to the back, shrink the unsorted part"</b>, but organises the unsorted part as a <b>max-heap</b>, a structure whose maximum is always at index 0 and that can be repaired after removing it in only <code>O(log n)</code>. Total: <code>n</code> removals x <code>O(log n)</code> = <code>O(n log n)</code>.</p>
        <p>The clever part is that the heap lives <b>inside the same array</b>, so no extra memory is needed.</p>`,
      },
      {
        h: 'The heap-in-an-array layout',
        html: `<p>A <b>binary max-heap</b> is a complete binary tree where every parent is <code>&ge;</code> both of its children (the <i>heap property</i>). "Complete" means all levels are full except possibly the last, which is filled left to right. That shape lets us store the tree in an array with no pointers. Using 0-based indices:</p>
        <ul><li>left child of <code>i</code> = <code>2i + 1</code></li>
        <li>right child of <code>i</code> = <code>2i + 2</code></li>
        <li>parent of <code>i</code> = <code>(i - 1) / 2</code> (integer division)</li></ul>
        <p>Example: the array <code>[10, 5, 3, 4, 1]</code> is the tree with root 10, children 5 and 3, and 5's children 4 and 1. Note it is <i>not</i> sorted: the heap property only relates parents to children, not siblings. The visualizer shows the array and the tree side by side so you can watch both.</p>`,
      },
      {
        h: 'Sift down: the one operation that does everything',
        html: `<p><code>siftDown(i, size)</code> repairs a heap in which only node <code>i</code> may be violating the property (its children's subtrees are already valid heaps). Compare <code>A[i]</code> with its children, find the largest of the three; if a child is larger, swap with the <b>larger</b> child and continue from that child's position. Stop when <code>A[i]</code> is at least as large as both children or has no children. Each step moves down one level, so the cost is at most the tree height, <code>log<sub>2</sub> n</code>.</p>
        <div class="callout warn">Swap with the <b>larger</b> child. If you swapped with the smaller one, the larger child would end up as a child of a smaller parent and the heap property would break.</div>`,
      },
      {
        h: 'The two phases',
        html: `<p><b>Phase 1, build the heap.</b> Walk <code>i</code> from the last non-leaf node (<code>n/2 - 1</code>) down to <code>0</code>, calling <code>siftDown(i, n)</code>. Leaves are already one-element heaps, so we skip them. Going bottom-up guarantees that when we fix node <code>i</code>, both its subtrees are already heaps. Surprisingly this phase takes only <code>O(n)</code>, not <code>O(n log n)</code>: most nodes are near the bottom and sift down only a level or two (about n/2 nodes cost 0, n/4 cost 1, n/8 cost 2, ... and the sum <code>&sum; k / 2<sup>k</sup></code> converges to a constant times n).</p>
        <p><b>Phase 2, sort.</b> For <code>end = n-1</code> down to <code>1</code>: swap <code>A[0]</code> (the max) with <code>A[end]</code>; now <code>A[end]</code> is in its final position, so shrink the heap to size <code>end</code>; the new root probably violates the property, so <code>siftDown(0, end)</code>. After the loop, the array is ascending.</p>
        <p>Worked example on <code>[4, 10, 3, 5, 1]</code>:</p>
        <table><tr><th>Step</th><th>Array</th><th>Note</th></tr>
        <tr><td>build: i=1</td><td><code>[4, 10, 3, 5, 1]</code></td><td>10 &ge; 5, 1: fine</td></tr>
        <tr><td>build: i=0</td><td><code>[10, 5, 3, 4, 1]</code></td><td>4 sinks: swap with 10, then with 5</td></tr>
        <tr><td>extract: swap 10 &#8596; 1</td><td><code>[1, 5, 3, 4 | <b>10</b>]</code></td><td>heap size now 4</td></tr>
        <tr><td>sift root</td><td><code>[5, 4, 3, 1 | <b>10</b>]</code></td><td>1 sinks past 5, then 4</td></tr>
        <tr><td>extract: swap 5 &#8596; 1</td><td><code>[1, 4, 3 | <b>5, 10</b>]</code></td><td></td></tr>
        <tr><td>sift root</td><td><code>[4, 1, 3 | <b>5, 10</b>]</code></td><td></td></tr>
        <tr><td>extract, sift ...</td><td><code>[1, 3, 4, 5, 10]</code></td><td>sorted</td></tr></table>`,
      },
      {
        h: 'Why it is correct',
        html: `<p>Invariant of phase 2: at the start of each iteration, <code>A[0..end]</code> is a valid max-heap and <code>A[end+1..n-1]</code> contains the <code>n-end-1</code> largest elements in sorted order. The root of a max-heap is the maximum of the heap, so swapping it to <code>A[end]</code> places the next-largest element correctly. The sifted-down root restores the heap property because both of its subtrees were untouched valid heaps. When <code>end</code> reaches 0 the single remaining element is the minimum and everything is in order.</p>`,
      },
      {
        h: 'Strengths, weaknesses, and when to use it',
        html: `<ul><li><b>Guaranteed O(n log n)</b> in best, average, <i>and</i> worst case: no bad inputs, unlike quick sort. This is why introsort falls back to it.</li>
        <li><b>O(1) extra space</b>: truly in-place, unlike merge sort.</li>
        <li><b>Not stable</b>: the swap of the root with the last element jumps over many equal elements.</li>
        <li><b>Poor cache behaviour</b>: sift down jumps between index <code>i</code> and <code>2i+1</code>, far apart in memory. In practice it is typically 2-3x slower than a well-tuned quick sort.</li>
        <li>Not adaptive: nearly-sorted input is not faster (building the heap scrambles it).</li></ul>
        <p><b>In interviews</b> you rarely write heap sort itself; you use the <i>heap</i>. "k-th largest", "top-k", "merge k sorted lists", and "running median" all use a priority queue. Knowing the array layout and <code>siftDown</code> lets you implement one from scratch when asked. Choose heap sort when you need an in-place sort with a hard O(n log n) guarantee and don't care about stability.</p>`,
      },
    ],
    takeaways: [
      'Heap sort = build a max-heap (O(n)), then n times: swap root with the last heap element, shrink heap, sift down (O(log n) each).',
      'Array layout (0-based): children of i are 2i+1 and 2i+2; parent is (i-1)/2.',
      'O(n log n) in all cases, O(1) extra space, but <b>not stable</b> and cache-unfriendly.',
      'Always swap with the <b>larger</b> child while sifting down.',
      'Leaves need no sifting, so the build loop starts at n/2 - 1.',
    ],

    pseudocode: [
      'procedure heapSort(A)',
      '  n ← length(A)',
      '  for i ← n/2 - 1 down to 0          // build max-heap',
      '    siftDown(A, i, n)',
      '  for end ← n-1 down to 1            // extract max repeatedly',
      '    swap A[0], A[end]                // max to its final place',
      '    siftDown(A, 0, end)',
      '',
      'procedure siftDown(A, i, size)',
      '  loop',
      '    l ← 2i+1;  r ← 2i+2;  largest ← i',
      '    if l < size and A[l] > A[largest] then largest ← l',
      '    if r < size and A[r] > A[largest] then largest ← r',
      '    if largest = i then return       // heap property holds',
      '    swap A[i], A[largest];  i ← largest',
    ],

    code: {
      python: `
def heap_sort(a):
    n = len(a)

    def sift_down(i, size):
        while True:
            l, r, largest = 2 * i + 1, 2 * i + 2, i
            if l < size and a[l] > a[largest]:
                largest = l
            if r < size and a[r] > a[largest]:
                largest = r
            if largest == i:
                return
            a[i], a[largest] = a[largest], a[i]
            i = largest

    for i in range(n // 2 - 1, -1, -1):     # build max-heap in O(n)
        sift_down(i, n)
    for end in range(n - 1, 0, -1):         # move max to the back
        a[0], a[end] = a[end], a[0]
        sift_down(0, end)                   # heap is now a[0..end-1]
    return a

assert heap_sort([4, 10, 3, 5, 1]) == [1, 3, 4, 5, 10]
assert heap_sort([]) == []
assert heap_sort([2, 2, 1, 2]) == [1, 2, 2, 2]
print(heap_sort([9, 4, 7, 1, 8, 2]))  # [1, 2, 4, 7, 8, 9]
`,
      java: `
import java.util.*;

public class HeapSort {
    static void siftDown(int[] a, int i, int size) {
        while (true) {
            int l = 2 * i + 1, r = 2 * i + 2, largest = i;
            if (l < size && a[l] > a[largest]) largest = l;
            if (r < size && a[r] > a[largest]) largest = r;
            if (largest == i) return;
            int t = a[i]; a[i] = a[largest]; a[largest] = t;
            i = largest;
        }
    }

    static void heapSort(int[] a) {
        int n = a.length;
        for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);   // build heap
        for (int end = n - 1; end > 0; end--) {
            int t = a[0]; a[0] = a[end]; a[end] = t;             // max to the back
            siftDown(a, 0, end);
        }
    }

    public static void main(String[] args) {
        int[] a = {4, 10, 3, 5, 1};
        heapSort(a);
        System.out.println(Arrays.toString(a));   // [1, 3, 4, 5, 10]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

void siftDown(vector<int>& a, int i, int size) {
    while (true) {
        int l = 2 * i + 1, r = 2 * i + 2, largest = i;
        if (l < size && a[l] > a[largest]) largest = l;
        if (r < size && a[r] > a[largest]) largest = r;
        if (largest == i) return;
        swap(a[i], a[largest]);
        i = largest;
    }
}

void heapSort(vector<int>& a) {
    int n = a.size();
    for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);   // build heap
    for (int end = n - 1; end > 0; end--) {
        swap(a[0], a[end]);                                   // max to the back
        siftDown(a, 0, end);
    }
}

int main() {
    vector<int> a = {4, 10, 3, 5, 1};
    heapSort(a);
    for (int x : a) cout << x << " ";   // 1 3 4 5 10
    cout << endl;
}
`,
    },

    complexity: [
      { label: 'Build heap', time: 'O(n)', space: 'O(1)', note: 'bottom-up sift down; most nodes are near the leaves' },
      { label: 'Best', time: 'O(n log n)', space: 'O(1)', note: 'not adaptive (O(n) only if all keys are equal)' },
      { label: 'Average', time: 'O(n log n)', space: 'O(1)' },
      { label: 'Worst', time: 'O(n log n)', space: 'O(1)', note: 'guaranteed, no bad inputs' },
    ],
    complexityNote: '<p>Stable: <b>no</b>. In-place: <b>yes</b>. The extraction phase does n-1 sift-downs, each at most log<sub>2</sub> n levels: the dominant cost.</p>',

    viz: [
      {
        title: 'Heap Sort (array + tree)',
        inputs: [{ name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '4, 10, 3, 5, 1, 8, 7' }],
        presets: [
          { label: 'Sorted', values: { arr: '1, 2, 3, 4, 5, 6, 7' } },
          { label: 'Reversed', values: { arr: '9, 8, 7, 6, 5, 4, 3, 2' } },
          { label: 'Duplicates', values: { arr: '3, 1, 3, 2, 1, 3' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(6, 10), 1, 50).join(', ') }),
        legend: { current: 'node being fixed', compare: 'its children', swap: 'being swapped', found: 'in the right spot / the top', done: 'sorted, final place' },
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 15) throw new Error('Use 1 to 15 numbers.');
          const a = arr.slice();
          const n = a.length;
          let size = n;
          const done = {};
          const mkNode = (i) => {
            if (i >= size) return null;
            const node = { id: 'n' + i, label: String(a[i]) };
            const l = mkNode(2 * i + 1), r = mkNode(2 * i + 2);
            if (l || r) { node.left = l; node.right = r; }
            return node;
          };
          const view = (states, pointers) => {
            const ts = {};
            for (const k of Object.keys(states)) if (+k < size) ts['n' + k] = states[k];
            return [
              { kind: 'array', items: a, style: 'bars', states: Object.assign({}, done, states), pointers, ranges: size > 0 ? [{ from: 0, to: size - 1, label: 'heap' }] : [] },
              { kind: 'tree', root: mkNode(0), states: ts, label: 'Heap as a binary tree (size ' + size + ')' },
            ];
          };
          function* sift(i0) {
            let i = i0;
            while (true) {
              const l = 2 * i + 1, r = 2 * i + 2;
              let m = i;
              const st = { [i]: 'current' };
              if (l < size) st[l] = 'compare';
              if (r < size) st[r] = 'compare';
              yield { line: 11, msg: `Node ${i} holds ${a[i]}. Its children: ${l < size ? a[l] : 'none'}${r < size ? ', ' + a[r] : ''}.`, vars: { i, l, r, size }, views: view(st, { i }) };
              if (l < size && a[l] > a[m]) m = l;
              if (r < size && a[r] > a[m]) m = r;
              if (m === i) {
                yield { line: 14, msg: `${a[i]} is at least as big as its children, so it fits here. Stop.`, vars: { i, size }, views: view({ [i]: 'found' }, { i }) };
                return;
              }
              yield { line: [12, 13], msg: `Biggest of the three is ${a[m]}, bigger than ${a[i]}. Swap them.`, vars: { i, largest: m, size }, views: view({ [i]: 'swap', [m]: 'swap' }, { i }) };
              [a[i], a[m]] = [a[m], a[i]];
              yield { line: 15, msg: `Swapped. The small value sank to index ${m}. Keep checking from there.`, vars: { i: m, size }, views: view({ [m]: 'current' }, { i: m }) };
              i = m;
            }
          }
          yield { line: 2, msg: `${n} items. Step 1: build a max-heap (every parent at least as big as its children). Start at the last parent, index ${Math.floor(n / 2) - 1}.`, vars: { n }, views: view({}) };
          for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            yield { line: [3, 4], msg: `Fix node ${i} (value ${a[i]}): sink it down if it is too small.`, vars: { i, n }, views: view({ [i]: 'current' }, { i }) };
            yield* sift(i);
          }
          yield { line: 5, msg: `Heap ready: the biggest value ${a[0]} is on top. Step 2: keep moving the top to the end.`, vars: { n }, views: view({ 0: 'found' }) };
          for (let end = n - 1; end >= 1; end--) {
            yield { line: [5, 6], msg: `Swap the top ${a[0]} with the last heap item ${a[end]}. ${a[0]} is the biggest left, so it is final.`, vars: { end, size }, views: view({ 0: 'swap', [end]: 'swap' }) };
            [a[0], a[end]] = [a[end], a[0]];
            done[end] = 'done';
            size = end;
            yield { line: 7, msg: `Heap shrinks to ${size} items. The new top ${a[0]} may be too small, so sink it.`, vars: { end, size }, views: view({ 0: 'current' }, { end }) };
            yield* sift(0);
          }
          done[0] = 'done';
          size = 0;
          yield { line: 1, msg: `Sorted: [${a.join(', ')}]`, vars: { n }, views: view({}) };
        },
      },
    ],

    quiz: [
      { q: 'In a 0-indexed array heap, which indices are the children of the node at index 3?', options: ['6 and 7', '7 and 8', '3 and 4', '5 and 6'], answer: 1, explain: 'Left child = 2*3+1 = 7, right child = 2*3+2 = 8.' },
      { q: 'Building a max-heap from <code>[4, 10, 3, 5, 1]</code> with the bottom-up sift-down procedure gives…', options: ['[10, 5, 3, 4, 1]', '[10, 4, 3, 5, 1]', '[10, 5, 4, 3, 1]', '[1, 3, 4, 5, 10]'], answer: 0, explain: 'i=1: 10 beats its children 5,1: no change. i=0: 4 has children 10 and 3; swap with larger (10) → [10,4,3,5,1]; then 4 at index 1 has children 5 and 1; swap with 5 → [10,5,3,4,1].' },
      { q: 'What is the time complexity of the <i>build-heap</i> phase (bottom-up)?', options: ['O(log n)', 'O(n log n)', 'O(n²)', 'O(n)'], answer: 3, explain: 'Most nodes are near the leaves and sift down only a few levels: sum over levels of (n/2^(h+1))·h = O(n).' },
      { q: 'Heap sort on <code>[10, 5, 3, 4, 1]</code> (already a max-heap): what is the array after the first extraction step (swap root to the end, shrink, sift down)?', options: ['[1, 5, 3, 4, 10]', '[5, 4, 3, 1, 10]', '[5, 1, 3, 4, 10]', '[4, 5, 3, 1, 10]'], answer: 1, explain: 'Swap 10 with 1 → [1,5,3,4 | 10]. Sift 1: children 5,3 → swap with 5 → [5,1,3,4]; 1 at index 1 has child 4 (index 3) → swap → [5,4,3,1 | 10].' },
      { q: 'Which statement about heap sort is TRUE?', options: ['It is stable', 'Its worst case is O(n²)', 'It needs O(n) auxiliary memory', 'It is in-place with guaranteed O(n log n) time'], answer: 3, explain: 'The heap lives inside the input array (O(1) extra), and every phase is bounded regardless of input. It is not stable.' },
      { q: 'During sift down, with both children larger than the current node, you should swap with…', options: ['The larger child', 'The smaller child', 'The left child always', 'The parent'], answer: 0, explain: 'Swapping with the larger child keeps the new parent &ge; both children. Swapping with the smaller one would leave a larger child under a smaller parent.' },
      { q: 'Why is heap sort often slower than quick sort in practice despite the better worst case?', options: ['It does more comparisons asymptotically', 'It uses recursion', 'Sift down jumps around memory (poor cache locality)', 'It needs an extra array'], answer: 2, explain: 'Accesses at i and 2i+1 are far apart for large arrays, causing cache misses; quick sort scans memory sequentially.' },
    ],

    problems: [
      { title: 'Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/', difficulty: 'Medium', note: 'Implement heap sort to get a worst-case-safe O(n log n).' },
      { title: 'Last Stone Weight', url: 'https://leetcode.com/problems/last-stone-weight/', difficulty: 'Easy', note: 'Repeatedly extract the two largest: a max-heap simulation.' },
      { title: 'Kth Largest Element in an Array', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', difficulty: 'Medium', note: 'Keep a min-heap of size k, or compare with quickselect.' },
      { title: 'Top K Frequent Elements', url: 'https://leetcode.com/problems/top-k-frequent-elements/', difficulty: 'Medium', note: 'Count, then heap of size k keyed by frequency.' },
      { title: 'Merge k Sorted Lists', url: 'https://leetcode.com/problems/merge-k-sorted-lists/', difficulty: 'Hard', note: 'Min-heap holding the current head of each list.' },
      { title: 'Heap Sort (GfG)', url: 'https://www.geeksforgeeks.org/problems/heap-sort/1', difficulty: 'Medium', note: 'Implement buildHeap and heapify yourself.' },
    ],
  });

  /* ------------------------------------------------------------------ */
  /* COUNTING SORT                                                       */
  /* ------------------------------------------------------------------ */
  DSA.topic({
    id: 'counting-sort',
    title: 'Counting Sort',
    level: 'beginner',
    minutes: 35,
    summary: 'Sort small integers without comparing them: count occurrences, turn counts into positions with prefix sums, and place each element directly.',
    tags: ['sorting', 'non-comparison sort', 'stable', 'prefix sums', 'integers'],
    prereqs: ['arrays-basics', 'big-o'],

    glance: {
      idea: 'Do not compare at all. <b>Count</b> how many times each value appears, then write the values out in order. Linear time when the value range is small.',
      analogy: 'sorting a pile of coloured cards by dropping each into its colour tray, then reading the trays in order.',
      steps: [
        'Make a <code>count</code> list with one slot per possible value, all 0.',
        'Scan the input: for each value <code>x</code>, do <code>count[x]++</code>.',
        'Turn counts into <b>running totals</b>: <code>count[v] += count[v-1]</code>. Now <code>count[v]</code> = where value v\'s block ends.',
        'Scan the input <b>right to left</b>: <code>count[x]--</code>, write x to <code>out[count[x]]</code>.',
        'Copy <code>out</code> back into the array.',
      ],
      when: [
        'Integers in a small known range (grades 0-100, ages, digits, letters).',
        'Sorting <b>by a small key</b> while keeping equal items in order (stable), e.g. as radix sort\'s inner step.',
        'Frequency questions: "how many of each?" is the same counting pass.',
      ],
      gotchas: [
        'Cost is O(n + k), k = number of possible values: if k is huge (10⁹), it is worse than a normal sort and wastes memory.',
        'Negative numbers: shift by the minimum so indexes start at 0.',
        'Fill <code>out</code> right to left, or equal items lose their order (not stable).',
        'Needs an extra output array: not in-place.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Sort small whole numbers without comparing anything.</p><div class="eg">3 1 3 0 1   →   0 1 1 3 3</div><p>If you know the numbers are only between 0 and, say, 9, there is a much simpler way than comparing.</p>` },
      { title: 'Count each value', html: `<p>Make one slot per possible value, and tally:</p><div class="eg">input: 3 1 3 0 1
value:  0 1 2 3
count:  1 2 0 2</div><p>Read: one 0, two 1s, no 2s, two 3s.</p>` },
      { title: 'Read the tallies out', html: `<p>Walk the slots in order and write each value as many times as its count:</p><div class="eg">0 ×1, 1 ×2, 3 ×2  →  0 1 1 3 3</div><p>Sorted! No comparison needed. This works for plain numbers.</p>` },
      { title: 'Keeping order for records', html: `<p>If items carry extra data (name + score), equal scores should stay in the original order (<dfn title="equal items keep their original order">stable</dfn>). Do this:</p><div class="eg">running total: count = 1 3 3 5
→ value v's block ends just before slot count[v]
go right → left: count[v]-1, write there
items 3 1 3 0 1 land in slots 3 1 4 0 2</div><p>Going right to left makes later duplicates land later.</p>` },
      { title: 'The catch', html: `<p>Cost is <b>n + k</b>, where <i>k</i> is the size of the value range.</p><div class="eg">1,000 numbers in 0..100   → fast
5 numbers in 0..1,000,000,000 → absurd</div><p>Great for a small range, terrible for a huge one. It needs an extra array too.</p>` },
      { title: 'Remember it in one line', html: `<p class="big">“Tally each value, then write the tallies back in order.”</p><p>Press <b>Play</b> and watch the count row fill up, then the output row.</p>` },
    ],

    lesson: [
      {
        h: 'Breaking the O(n log n) barrier',
        html: `<p>Every algorithm so far (bubble, insertion, merge, quick, heap) decides order by <b>comparing two elements</b>. A classic argument shows that any comparison-based sort needs at least <code>log<sub>2</sub>(n!) &asymp; n log<sub>2</sub> n</code> comparisons in the worst case: there are <code>n!</code> possible orderings and each comparison gives only one bit of information.</p>
        <p>Counting sort sidesteps the bound by <b>never comparing elements</b>. Instead it uses the value itself as an array index. If you know all values are integers in a small range <code>0..k</code>, you can simply count how many times each value occurs, then write the values out in order. The cost is <code>O(n + k)</code>: linear in the input size when <code>k</code> is not much bigger than <code>n</code>.</p>`,
      },
      {
        h: 'The simple version: count and rewrite',
        html: `<p>For plain integers (no attached data) the whole algorithm is:</p>
        <ol><li>Create <code>count[0..k]</code> filled with zeros.</li>
        <li>For each <code>x</code> in the input, do <code>count[x]++</code>.</li>
        <li>For <code>v = 0..k</code>, write <code>v</code> into the output <code>count[v]</code> times.</li></ol>
        <p>Sort <code>[2, 5, 3, 0, 2, 3, 0, 3]</code> (k = 5): counts are <code>[2, 0, 2, 3, 0, 1]</code>, so the output is two 0s, no 1s, two 2s, three 3s, no 4s, one 5: <code>[0, 0, 2, 2, 3, 3, 3, 5]</code>.</p>
        <p>This works for bare numbers but loses the identity of elements. If you are sorting <i>records</i> by an integer key (students by grade, say) you must move the whole record and, usually, keep ties in their original order. That needs the stable version.</p>`,
      },
      {
        h: 'The stable version with prefix sums',
        html: `<p>Turn the counts into <b>ending positions</b> by taking prefix sums: after <code>count[v] += count[v-1]</code> for every <code>v</code>, <code>count[v]</code> equals the number of elements <code>&le; v</code>, which is exactly one past the last output slot for value <code>v</code>. Then walk the input <b>from right to left</b>: decrement <code>count[x]</code> and put the element into <code>out[count[x]]</code>.</p>
        <p>For <code>[2, 5, 3, 0, 2, 3, 0, 3]</code>:</p>
        <table><tr><th>value</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>
        <tr><td>count</td><td>2</td><td>0</td><td>2</td><td>3</td><td>0</td><td>1</td></tr>
        <tr><td>prefix</td><td>2</td><td>2</td><td>4</td><td>7</td><td>7</td><td>8</td></tr></table>
        <p>The last <code>3</code> in the input (index 7) goes to <code>out[--count[3]] = out[6]</code>; the previous <code>3</code> goes to slot 5, the first <code>3</code> to slot 4. Because we scan right-to-left and fill each value's block from its end backwards, equal elements keep their original relative order, so the sort is <b>stable</b>. Scan left-to-right and the order of equal elements would be reversed.</p>
        <div class="callout"><b>Why stability matters:</b> radix sort (next topic) runs counting sort once per digit and relies on each pass preserving the order produced by the previous pass.</div>`,
      },
      {
        h: 'Why it is correct',
        html: `<p>After the prefix step, <code>count[v]</code> is the number of elements <code>&le; v</code>. All elements with value less than <code>v</code> must come before any element equal to <code>v</code>, so the block of <code>v</code>'s occupies output positions <code>count[v-1] .. count[v]-1</code>. The right-to-left placement fills that block from its last slot to its first, giving each occurrence a unique slot. Distinct blocks do not overlap, every slot is filled exactly once, and blocks appear in increasing value order. So the output is sorted, and since occurrences are placed in reverse input order from the back, it is stable.</p>`,
      },
      {
        h: 'Edge cases, limits and variants',
        html: `<ul><li><b>Negative numbers:</b> subtract the minimum so values become <code>0..max-min</code>, sort, and (if rewriting values) add it back. Allocate <code>k = max - min + 1</code> slots.</li>
        <li><b>Large range:</b> if <code>k</code> is huge compared with <code>n</code> (e.g. 10 numbers up to 10<sup>9</sup>) the count array costs more than a comparison sort. Rule of thumb: use counting sort when <code>k = O(n)</code>.</li>
        <li><b>Only integers (or things mappable to small integers):</b> characters (<code>k = 26</code> or 256), ages, grades, digits. It does not work on arbitrary floats or long strings directly.</li>
        <li><b>Space:</b> <code>O(n + k)</code>: the count array plus the output array. Not in-place.</li>
        <li><b>Related tricks:</b> frequency arrays for anagram checks, "sort by frequency", and the <i>pigeonhole</i> approach of Dutch-flag problems like Sort Colors (k = 3) are all counting sort in disguise.</li></ul>
        <p><b>Recognise it in interviews:</b> whenever the statement says "values are between 0 and k" (with k small), "sort characters", "heights/ages/scores", or constraints like <code>1 &le; a[i] &le; 100</code> with huge n: a count array turns <code>O(n log n)</code> into <code>O(n)</code>.</p>`,
      },
    ],
    takeaways: [
      'Counting sort never compares elements: it uses values as array indices, giving O(n + k) time.',
      'Prefix sums turn counts into end positions; placing from <b>right to left</b> makes it stable.',
      'Needs integer-like keys in a small range k; with negatives, shift by the minimum.',
      'Space is O(n + k), so it is not in-place. Bad when k is much larger than n.',
      'It is the building block of radix sort.',
    ],

    pseudocode: [
      'procedure countingSort(A, k)          // values in 0..k',
      '  count[0..k] ← 0',
      '  for each x in A: count[x] ← count[x] + 1',
      '  for v ← 1 to k: count[v] ← count[v] + count[v-1]   // prefix sums = end positions',
      '  for i ← n-1 down to 0              // right to left keeps it stable',
      '    count[A[i]] ← count[A[i]] - 1;  out[count[A[i]]] ← A[i]',
      '  copy out back into A',
    ],

    code: {
      python: `
def counting_sort(a):
    if not a:
        return []
    lo, hi = min(a), max(a)             # shift so negatives work too
    k = hi - lo + 1
    count = [0] * k
    for x in a:
        count[x - lo] += 1
    for v in range(1, k):               # prefix sums: count[v] = # elements <= v
        count[v] += count[v - 1]
    out = [0] * len(a)
    for x in reversed(a):               # right to left => stable
        count[x - lo] -= 1
        out[count[x - lo]] = x
    return out

assert counting_sort([2, 5, 3, 0, 2, 3, 0, 3]) == [0, 0, 2, 2, 3, 3, 3, 5]
assert counting_sort([-3, 4, -3, 0]) == [-3, -3, 0, 4]
assert counting_sort([]) == []
print(counting_sort([4, 1, 3, 1, 0]))  # [0, 1, 1, 3, 4]
`,
      java: `
import java.util.*;

public class CountingSort {
    static int[] countingSort(int[] a) {
        if (a.length == 0) return a;
        int lo = Arrays.stream(a).min().getAsInt();
        int hi = Arrays.stream(a).max().getAsInt();
        int k = hi - lo + 1;
        int[] count = new int[k];
        for (int x : a) count[x - lo]++;
        for (int v = 1; v < k; v++) count[v] += count[v - 1];   // prefix sums
        int[] out = new int[a.length];
        for (int i = a.length - 1; i >= 0; i--) {               // right to left: stable
            out[--count[a[i] - lo]] = a[i];
        }
        return out;
    }

    public static void main(String[] args) {
        int[] a = {2, 5, 3, 0, 2, 3, 0, 3};
        System.out.println(Arrays.toString(countingSort(a)));   // [0, 0, 2, 2, 3, 3, 3, 5]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

vector<int> countingSort(const vector<int>& a) {
    if (a.empty()) return {};
    int lo = *min_element(a.begin(), a.end());
    int hi = *max_element(a.begin(), a.end());
    int k = hi - lo + 1;
    vector<int> count(k, 0), out(a.size());
    for (int x : a) count[x - lo]++;
    for (int v = 1; v < k; v++) count[v] += count[v - 1];      // prefix sums
    for (int i = (int)a.size() - 1; i >= 0; i--) {             // right to left: stable
        out[--count[a[i] - lo]] = a[i];
    }
    return out;
}

int main() {
    vector<int> a = {2, 5, 3, 0, 2, 3, 0, 3};
    for (int x : countingSort(a)) cout << x << " ";            // 0 0 2 2 3 3 3 5
    cout << endl;
}
`,
    },

    complexity: [
      { label: 'Best', time: 'O(n + k)', space: 'O(n + k)', note: 'k = size of the value range' },
      { label: 'Average', time: 'O(n + k)', space: 'O(n + k)' },
      { label: 'Worst', time: 'O(n + k)', space: 'O(n + k)', note: 'count array + output array' },
    ],
    complexityNote: '<p>Stable: <b>yes</b> (with right-to-left placement). In-place: no. Linear only while k = O(n); with k = 10<sup>9</sup> it is far worse than a comparison sort.</p>',

    viz: [
      {
        title: 'Counting Sort',
        inputs: [{ name: 'arr', label: 'Array of integers 0..15', type: 'numbers', default: '4, 2, 2, 8, 3, 3, 1' }],
        presets: [
          { label: 'Textbook', values: { arr: '2, 5, 3, 0, 2, 3, 0, 3' } },
          { label: 'Many duplicates', values: { arr: '1, 3, 1, 3, 1, 2, 2, 3, 1' } },
          { label: 'Sparse range', values: { arr: '0, 12, 0, 12, 6' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(6, 10), 0, util.randInt(4, 9)).join(', ') }),
        legend: { current: 'item or slot being used', compare: 'previous slot added in', swap: 'slot being written', found: 'already placed', done: 'sorted' },
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 14) throw new Error('Use 1 to 14 numbers.');
          if (arr.some((x) => !Number.isInteger(x) || x < 0 || x > 15)) throw new Error('Counting sort demo: use integers between 0 and 15.');
          const a = arr.slice();
          const n = a.length;
          const k = Math.max(...a);
          const count = new Array(k + 1).fill(0);
          const out = new Array(n).fill(null);
          const view = (aSt, cSt, oSt, cLabel) => [
            { kind: 'array', items: a, states: aSt, label: 'Input A' },
            { kind: 'array', items: count, states: cSt, label: cLabel || 'count[v] (index = value v)' },
            { kind: 'array', items: out, states: oSt, label: 'Output' },
          ];
          yield { line: 2, msg: `Biggest value is ${k}, so make a tally list count[0..${k}], all zeros.`, vars: { n, k }, views: view({}, {}, {}) };
          for (let i = 0; i < n; i++) {
            count[a[i]]++;
            yield { line: 3, msg: `Read ${a[i]}: its tally count[${a[i]}] goes up to ${count[a[i]]}.`, vars: { i, x: a[i] }, views: view({ [i]: 'current' }, { [a[i]]: 'current' }, {}) };
          }
          yield { line: 3, msg: `Tally done: count[v] = how many times v appears.`, vars: { n, k }, views: view({}, {}, {}) };
          for (let v = 1; v <= k; v++) {
            count[v] += count[v - 1];
            yield { line: 4, msg: `Running total: count[${v}] = ${count[v]} items are ${v} or smaller. So value ${v} ends just before slot ${count[v]}.`, vars: { v }, views: view({}, { [v]: 'current', [v - 1]: 'compare' }, {}, 'count[v] (prefix sums)') };
          }
          const placed = {};
          for (let i = n - 1; i >= 0; i--) {
            const x = a[i];
            count[x]--;
            out[count[x]] = x;
            placed[count[x]] = 'found';
            yield { line: [5, 6], msg: `Going right to left: take ${x}. count[${x}] drops to ${count[x]}, so write ${x} at Output[${count[x]}]. Right to left keeps equal items in order.`, vars: { i, x, pos: count[x] }, views: view({ [i]: 'current' }, { [x]: 'swap' }, Object.assign({}, placed, { [count[x]]: 'swap' }), 'count[v] (next free slot per value)') };
          }
          for (let i = 0; i < n; i++) a[i] = out[i];
          const all = {};
          util.mark(all, 0, n - 1, 'done');
          yield { line: 7, msg: `Copy Output back into A. Sorted: [${a.join(', ')}]`, vars: { n }, views: view(all, {}, all) };
        },
      },
    ],

    quiz: [
      { q: 'What is the time complexity of counting sort on n integers in the range 0..k?', options: ['O(n log n)', 'O(n + k)', 'O(n · k)', 'O(k log k)'], answer: 1, explain: 'One pass over the input, one pass over the count array, one pass to place: O(n) + O(k) + O(n).' },
      { q: 'Why does the placement loop run from right to left?', options: ['To make it faster', 'To save memory', 'It is required for correctness of the counts', 'To keep equal elements in their original order (stability)'], answer: 3, explain: 'With end-position prefix sums, we fill each value\'s block from its last slot backwards. Processing the input right to left therefore puts the later equal element in the later slot.' },
      { q: 'For input <code>[2, 5, 3, 0, 2, 3, 0, 3]</code> (k = 5), what is <code>count[3]</code> after the prefix-sum step?', options: ['7', '3', '4', '8'], answer: 0, explain: 'Counts are [2,0,2,3,0,1]; prefix sums are [2,2,4,7,7,8]. count[3] = 7 = number of elements &le; 3.' },
      { q: 'When is counting sort a poor choice?', options: ['The input has many duplicates', 'The input is sorted already', 'The values are letters a-z', 'The range k is enormous compared to n, e.g. 10 numbers up to 10⁹'], answer: 3, explain: 'Time and memory are O(n + k); a count array of a billion entries dwarfs n log n for 10 elements.' },
      { q: 'How do you adapt counting sort to arrays containing negative numbers?', options: ['It is impossible', 'Take absolute values', 'Shift every value by the minimum so indices start at 0', 'Sort negatives with another algorithm only'], answer: 2, explain: 'Index x - min lies in 0..max-min; allocate max-min+1 counters and shift back (or place the original values) when writing output.' },
      { q: 'Counting sort beats the Ω(n log n) lower bound because…', options: ['It is a comparison sort with a faster pivot', 'It never compares elements; the lower bound only applies to comparison sorts', 'It uses parallelism', 'The lower bound is wrong for small n'], answer: 1, explain: 'The n log n bound counts comparisons (decision-tree depth). Counting sort uses values as indices, so it is outside that model, at the price of needing small integer keys.' },
      { q: 'Counting sort\'s auxiliary space is…', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n + k)'], answer: 3, explain: 'The count array has k+1 entries and the output array has n entries.' },
    ],

    problems: [
      { title: 'Height Checker', url: 'https://leetcode.com/problems/height-checker/', difficulty: 'Easy', note: 'Heights are at most 100: counting sort, then compare with the original.' },
      { title: 'Sort Colors', url: 'https://leetcode.com/problems/sort-colors/', difficulty: 'Medium', note: 'k = 3: count the 0s, 1s and 2s, or do it in one pass with three pointers.' },
      { title: 'Relative Sort Array', url: 'https://leetcode.com/problems/relative-sort-array/', difficulty: 'Easy', note: 'Count occurrences, emit in the order of arr2, then the rest ascending.' },
      { title: 'Sort Characters By Frequency', url: 'https://leetcode.com/problems/sort-characters-by-frequency/', difficulty: 'Medium', note: 'Frequency table plus buckets indexed by count.' },
      { title: 'H-Index', url: 'https://leetcode.com/problems/h-index/', difficulty: 'Medium', note: 'Counting sort with values capped at n gives O(n).' },
      { title: 'Maximum Gap', url: 'https://leetcode.com/problems/maximum-gap/', difficulty: 'Hard', note: 'Linear time needed: radix sort or the bucket (pigeonhole) idea.' },
    ],
  });

  /* ------------------------------------------------------------------ */
  /* RADIX SORT                                                          */
  /* ------------------------------------------------------------------ */
  DSA.topic({
    id: 'radix-sort',
    title: 'Radix Sort',
    level: 'intermediate',
    minutes: 40,
    summary: 'Sort integers digit by digit, least significant first, using a stable bucket/counting pass per digit.',
    tags: ['sorting', 'non-comparison sort', 'stable', 'LSD', 'digits', 'buckets'],
    prereqs: ['counting-sort'],

    glance: {
      idea: 'Sort numbers <b>one digit at a time</b>, from the last digit to the first, using a <dfn title="Equal items keep their original order">stable</dfn> sort each time. After the last digit, everything is in order.',
      analogy: 'sorting a deck of cards: first deal into piles by suit, collect, then deal by number. Each pass keeps the earlier order among ties.',
      steps: [
        'Find the biggest number to know how many digits (passes) are needed.',
        'Start with the units (last) digit.',
        'Drop each number into bucket 0-9 by its current digit, in input order.',
        'Collect buckets 0 to 9, front to back, into a new list.',
        'Move to the next digit (tens, hundreds, ...) and repeat from step 3.',
      ],
      when: [
        'Many integers (or fixed-length strings) with a limited number of digits.',
        'You want near-linear O(d·n) (d = digits) and values are too spread out for plain counting sort.',
        'Sorting fixed-width keys: phone numbers, IP addresses, zip codes.',
      ],
      gotchas: [
        'Each digit pass <b>must be stable</b>, otherwise earlier digits\' work is destroyed.',
        'Go least-significant digit first (LSD), not most-significant.',
        'Negatives need special handling (sort separately or offset).',
        'Passes = digits of the max value; huge numbers mean many passes.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Sort numbers by looking at one digit at a time.</p><div class="eg">53 21 35 12   →   12 21 35 53</div><p>No comparing whole numbers. Just peek at a single digit and drop it in a bucket.</p>` },
      { title: 'Start with the last digit', html: `<p>Make 10 buckets (0 to 9). Put each number in the bucket of its <b>last digit</b>, then collect the buckets in order:</p><div class="eg">53→3  21→1  35→5  12→2
buckets: 1:[21] 2:[12] 3:[53] 5:[35]
collect: 21 12 53 35</div>` },
      { title: 'Then the next digit', html: `<p>Do it again with the <b>tens</b> digit:</p><div class="eg">21→2  12→1  53→5  35→3
buckets: 1:[12] 2:[21] 3:[35] 5:[53]
collect: 12 21 35 53  ✓</div><p>Sorted after the pass on the front digit.</p>` },
      { title: 'Why it works: stability', html: `<p>Each pass must keep ties in the order they arrived: <dfn title="equal items keep their original order">stable</dfn>. That order came from the <i>previous</i> digit.</p><div class="eg">12 and 15 share tens digit 1.
The units pass put 12 before 15,
so the tens pass keeps 12 before 15.</div><p>Last digit sets the first tie-break, the top digit has the final say.</p>` },
      { title: 'How fast is it?', html: `<p>One pass per digit, each pass about <i>n</i> + 10 steps:</p><div class="eg">1,000 numbers with 3 digits
≈ 3 × (1,000 + 10) ≈ 3,000 steps</div><p>Close to linear when numbers have few digits. It needs extra space for the buckets.</p>` },
      { title: 'Remember it in one line', html: `<p class="big">“Bucket by the last digit, collect, repeat for each digit up to the front.”</p><p>Press <b>Play</b> and watch numbers drop into the digit buckets.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: sorting a deck of cards, or mail by ZIP code',
        html: `<p>Counting sort is great for a small range but useless for numbers up to 10<sup>9</sup>. Radix sort extends the idea: instead of one pass over a huge range, make <b>several passes over a tiny range</b>, one per digit. Each decimal digit has only 10 possible values, so every pass is a cheap bucket/counting sort with <code>k = 10</code>.</p>
        <p><b>LSD radix sort</b> (least significant digit first) works like this: sort the whole list by the units digit, then (stably!) by the tens digit, then by the hundreds, and so on until the most significant digit. After the last pass the list is fully sorted. It feels backwards (why start with the least important digit?) but it is exactly right, as the next section shows.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Sort <code>[170, 45, 75, 90, 802, 24, 2, 66]</code>. The maximum is 802, so 3 passes are needed.</p>
        <table><tr><th>Pass</th><th>Sort by digit</th><th>Result</th></tr>
        <tr><td>0</td><td>(input)</td><td><code>170, 45, 75, 90, 802, 24, 2, 66</code></td></tr>
        <tr><td>1</td><td>units</td><td><code>170, 90, 802, 2, 24, 45, 75, 66</code></td></tr>
        <tr><td>2</td><td>tens</td><td><code>802, 2, 24, 45, 66, 170, 75, 90</code></td></tr>
        <tr><td>3</td><td>hundreds</td><td><code>2, 24, 45, 66, 75, 90, 170, 802</code></td></tr></table>
        <p>Look at pass 2: <code>170</code> and <code>75</code> both have tens digit 7. Pass 2 keeps them in the order pass 1 left them (<code>170</code> before <code>75</code>), because the sort is stable. That order was decided by the units digit (0 &lt; 5), which is the correct tie-break for the tens digit. In pass 3, numbers with a hundreds digit of 0 (2, 24, 45, 66, 75, 90) stay in their pass-2 order, which is already ascending. Numbers like <code>2</code> and <code>75</code> are treated as <code>002</code> and <code>075</code>: missing high digits are zeros.</p>`,
      },
      {
        h: 'Why LSD works: stability is the whole trick',
        html: `<p><b>Claim:</b> after pass <code>d</code>, the array is sorted by the last <code>d</code> digits (treating each number as a string of digits). <b>Proof by induction:</b> after pass 1 it is sorted by the units digit. Suppose it is sorted by the last <code>d-1</code> digits. Pass <code>d</code> sorts by digit <code>d</code>. For two numbers with <i>different</i> digit <code>d</code>, the sort puts them in the right order. For two numbers with the <i>same</i> digit <code>d</code>, a <b>stable</b> sort keeps them in their previous relative order, which by hypothesis is sorted by the lower digits. So the array is sorted by the last <code>d</code> digits. After the final pass it is sorted by all digits.</p>
        <div class="callout warn">The per-digit sort <b>must be stable</b>. If you used an unstable sort (or scanned counting sort left-to-right with end positions), earlier passes' work would be scrambled and the result would be wrong. This is why counting sort's stability matters.</div>`,
      },
      {
        h: 'How a pass is implemented',
        html: `<p>Two common ways to do one pass for digit <code>exp</code> (1, 10, 100, ...), where the digit of <code>x</code> is <code>(x / exp) % 10</code>:</p>
        <ul><li><b>Buckets (the visualizer):</b> make 10 queues. Walk the array left to right, appending each number to the bucket for its digit. Then read the buckets 0 through 9 in order, each from front to back, writing them back into the array. Appending and reading in order is automatically stable.</li>
        <li><b>Counting sort on the digit (the code tabs):</b> count digits, prefix-sum, place right to left. Uses one output array of size n and a count array of size 10; no linked buckets needed.</li></ul>
        <p>Number of passes = number of digits of the maximum value, <code>d = floor(log<sub>10</sub>(max)) + 1</code>.</p>`,
      },
      {
        h: 'Complexity, base choice, negatives and limits',
        html: `<p>Each pass costs <code>O(n + b)</code> where <code>b</code> is the base (10 here), and there are <code>d</code> passes, so total <code>O(d &middot; (n + b))</code>, with <code>O(n + b)</code> extra space. For 32-bit integers with base 256 you need only 4 passes: effectively linear. Choosing a larger base means fewer passes but a bigger count array; a base near <code>n</code> gives <code>O(n log<sub>n</sub> max)</code>.</p>
        <p>It is only "faster than n log n" when <code>d</code> is small. With <code>d ~ log(max)</code> and max around <code>n&sup2;</code>, radix is about as slow as a comparison sort, plus bigger constants and memory traffic.</p>
        <ul><li><b>Negative numbers:</b> sort the negatives and non-negatives separately (negatives by absolute value, then reversed and negated), or add an offset of <code>-min</code> first.</li>
        <li><b>Strings of equal length</b> (fixed-width keys such as dates, phone numbers, IPv4) fit naturally: each character is a digit with base 256.</li>
        <li><b>MSD radix sort</b> starts from the most significant digit and recurses into each bucket; it can stop early and handles variable-length strings (like a trie), but is more complex and not as simple to make stable and iterative.</li></ul>
        <p><b>Interview signals:</b> "sort integers in O(n)", values fit in a fixed number of digits/bytes, "Maximum Gap" (linear time required), sorting large arrays of 32-bit ints. If the problem allows comparing only (arbitrary objects with a comparator), radix does not apply.</p>`,
      },
    ],
    takeaways: [
      'LSD radix sort: stable-sort by each digit from least to most significant; passes = digits of the max value.',
      '<b>Stability of the per-digit sort is essential</b>: it preserves the order established by lower digits.',
      'Time O(d·(n + b)), space O(n + b). Great for fixed-width integers/strings, poor when numbers have many digits.',
      'Negatives need a shift by the minimum (or separate handling); missing high digits count as 0.',
      'It is non-comparison, so the Ω(n log n) lower bound does not apply.',
    ],

    pseudocode: [
      'procedure radixSort(A)               // non-negative integers, base 10',
      '  m ← max(A)',
      '  for exp ← 1; m / exp ≥ 1; exp ← exp × 10',
      '    for each x in A (left → right): append x to bucket[(x / exp) mod 10]',
      '    A ← bucket[0] ++ bucket[1] ++ ... ++ bucket[9]      // stable collect',
      '  return A',
    ],

    code: {
      python: `
def radix_sort(a):
    if not a:
        return []
    a = a[:]
    m = max(a)
    exp = 1
    while m // exp > 0:                       # one pass per decimal digit
        out = [0] * len(a)
        count = [0] * 10
        for x in a:
            count[(x // exp) % 10] += 1
        for d in range(1, 10):
            count[d] += count[d - 1]          # end positions
        for x in reversed(a):                 # right to left => stable
            d = (x // exp) % 10
            count[d] -= 1
            out[count[d]] = x
        a = out
        exp *= 10
    return a

assert radix_sort([170, 45, 75, 90, 802, 24, 2, 66]) == [2, 24, 45, 66, 75, 90, 170, 802]
assert radix_sort([]) == []
assert radix_sort([0, 0, 5]) == [0, 0, 5]
print(radix_sort([329, 457, 657, 839, 436, 720, 355]))  # [329, 355, 436, 457, 657, 720, 839]
`,
      java: `
import java.util.*;

public class RadixSort {
    static void radixSort(int[] a) {          // non-negative ints
        if (a.length == 0) return;
        int m = Arrays.stream(a).max().getAsInt();
        for (long exp = 1; m / exp > 0; exp *= 10) {
            int[] out = new int[a.length];
            int[] count = new int[10];
            for (int x : a) count[(int) ((x / exp) % 10)]++;
            for (int d = 1; d < 10; d++) count[d] += count[d - 1];
            for (int i = a.length - 1; i >= 0; i--) {          // right to left: stable
                int d = (int) ((a[i] / exp) % 10);
                out[--count[d]] = a[i];
            }
            System.arraycopy(out, 0, a, 0, a.length);
        }
    }

    public static void main(String[] args) {
        int[] a = {170, 45, 75, 90, 802, 24, 2, 66};
        radixSort(a);
        System.out.println(Arrays.toString(a));   // [2, 24, 45, 66, 75, 90, 170, 802]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

void radixSort(vector<int>& a) {            // non-negative ints
    if (a.empty()) return;
    int m = *max_element(a.begin(), a.end());
    for (long long exp = 1; m / exp > 0; exp *= 10) {
        vector<int> out(a.size());
        int count[10] = {0};
        for (int x : a) count[(x / exp) % 10]++;
        for (int d = 1; d < 10; d++) count[d] += count[d - 1];
        for (int i = (int)a.size() - 1; i >= 0; i--) {         // right to left: stable
            int d = (a[i] / exp) % 10;
            out[--count[d]] = a[i];
        }
        a = out;
    }
}

int main() {
    vector<int> a = {170, 45, 75, 90, 802, 24, 2, 66};
    radixSort(a);
    for (int x : a) cout << x << " ";       // 2 24 45 66 75 90 170 802
    cout << endl;
}
`,
    },

    complexity: [
      { label: 'Best', time: 'O(d·(n + b))', space: 'O(n + b)', note: 'd = digits of max value, b = base (10)' },
      { label: 'Average', time: 'O(d·(n + b))', space: 'O(n + b)' },
      { label: 'Worst', time: 'O(d·(n + b))', space: 'O(n + b)', note: 'linear when d is a constant' },
    ],
    complexityNote: '<p>Stable: <b>yes</b>. In-place: no. For 32-bit ints with base 256, d = 4 passes: effectively O(n).</p>',

    viz: [
      {
        title: 'LSD Radix Sort (buckets)',
        inputs: [{ name: 'arr', label: 'Non-negative integers (max 9999)', type: 'numbers', default: '170, 45, 75, 90, 802, 24, 2, 66' }],
        presets: [
          { label: 'Textbook', values: { arr: '170, 45, 75, 90, 802, 24, 2, 66' } },
          { label: 'Same digit counts', values: { arr: '329, 457, 657, 839, 436, 720, 355' } },
          { label: 'Already sorted', values: { arr: '3, 14, 15, 92, 653' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(6, 9), 0, 999).join(', ') }),
        legend: { current: 'number being sorted', found: 'bucket or items just collected', done: 'sorted' },
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 10) throw new Error('Use 1 to 10 numbers.');
          if (arr.some((x) => !Number.isInteger(x) || x < 0 || x > 9999)) throw new Error('Radix demo: use integers between 0 and 9999.');
          let a = arr.slice();
          const n = a.length;
          const m = Math.max(...a);
          const names = { 1: 'units', 10: 'tens', 100: 'hundreds', 1000: 'thousands' };
          yield { line: 2, msg: `Biggest is ${m}, with ${String(m).length} digit(s), so ${m === 0 ? 0 : String(m).length} pass(es): one per digit, last digit first.${m === 0 ? ' All zeros: already sorted.' : ''}`, vars: { m }, views: [{ kind: 'array', items: a, label: 'A' }] };
          for (let exp = 1; m / exp >= 1; exp *= 10) {
            const buckets = Array.from({ length: 10 }, () => []);
            yield { line: 3, msg: `Pass on the ${names[exp]} digit. Sort by that one digit only.`, vars: { exp }, views: [{ kind: 'array', items: a, label: 'A' }, { kind: 'hash', buckets: buckets, label: 'Buckets by digit' }] };
            for (let i = 0; i < n; i++) {
              const d = Math.floor(a[i] / exp) % 10;
              buckets[d].push(a[i]);
              yield { line: 4, msg: `${a[i]} has ${names[exp]} digit ${d}: drop it in bucket ${d}, behind any earlier ones.`, vars: { exp, i, digit: d }, views: [{ kind: 'array', items: a, states: { [i]: 'current' }, label: 'A' }, { kind: 'hash', buckets: buckets, states: { [d + ':' + (buckets[d].length - 1)]: 'current' }, label: 'Buckets by digit' }] };
            }
            const out = [];
            for (let d = 0; d < 10; d++) {
              if (!buckets[d].length) continue;
              const from = out.length;
              for (const x of buckets[d]) out.push(x);
              const st = {};
              util.mark(st, from, out.length - 1, 'found');
              yield { line: 5, msg: `Pick up bucket ${d}, front to back: ${buckets[d].join(', ')}.`, vars: { exp, bucket: d }, views: [{ kind: 'array', items: out.concat(new Array(n - out.length).fill(null)), states: st, label: 'A (being rebuilt)' }, { kind: 'hash', buckets: buckets, states: { [String(d)]: 'found' }, label: 'Buckets by digit' }] };
            }
            a = out;
            yield { line: 5, msg: `Pass done. The list is now ordered by the digits handled so far: [${a.join(', ')}].`, vars: { exp }, views: [{ kind: 'array', items: a, label: 'A' }] };
          }
          const all = {};
          util.mark(all, 0, n - 1, 'done');
          yield { line: 6, msg: `All digits done. Sorted: [${a.join(', ')}]`, vars: { n }, views: [{ kind: 'array', items: a, states: all, label: 'A' }] };
        },
      },
    ],

    quiz: [
      { q: 'Why must the per-digit sort in LSD radix sort be stable?', options: ['To save memory', 'So that ties on the current digit keep the order created by the lower digits', 'Because buckets must be sorted internally', 'It does not have to be stable'], answer: 1, explain: 'After sorting by lower digits, numbers sharing the current digit must remain in that order; a stable pass preserves it, an unstable one destroys it.' },
      { q: 'What is the array after the <i>first</i> (units-digit) pass of LSD radix sort on <code>[170, 45, 75, 90, 802, 24, 2, 66]</code>?', options: ['[2, 24, 45, 66, 75, 90, 170, 802]', '[802, 2, 24, 45, 66, 170, 75, 90]', '[170, 90, 802, 2, 24, 45, 75, 66]', '[170, 90, 2, 802, 24, 45, 75, 66]'], answer: 2, explain: 'Units digits: 170→0, 90→0, 802→2, 2→2, 24→4, 45→5, 75→5, 66→6. Stable order within each digit: 170,90 | 802,2 | 24 | 45,75 | 66.' },
      { q: 'How many passes does LSD radix sort (base 10) need for the array <code>[3, 802, 45]</code>?', options: ['1', '3', '10', '802'], answer: 1, explain: 'Passes = number of digits of the maximum value; 802 has 3 digits.' },
      { q: 'What is the time complexity of radix sort with d digits, base b, and n numbers?', options: ['O(d · (n + b))', 'O(n log n)', 'O(n · b)', 'O(d + n)'], answer: 0, explain: 'Each of the d passes is a counting/bucket sort costing O(n + b).' },
      { q: 'The array after the units pass is <code>[170, 90, 802, 2, 24, 45, 75, 66]</code>. What is it after the tens pass?', options: ['[2, 802, 24, 45, 66, 170, 75, 90]', '[802, 2, 24, 45, 66, 75, 170, 90]', '[802, 2, 24, 45, 66, 170, 75, 90]', '[2, 24, 45, 66, 75, 90, 170, 802]'], answer: 2, explain: 'Tens digits: 170→7, 90→9, 802→0, 2→0, 24→2, 45→4, 75→7, 66→6. Buckets: 0: 802,2; 2: 24; 4: 45; 6: 66; 7: 170,75 (170 came first, stable); 9: 90.' },
      { q: 'Which is NOT a good fit for radix sort?', options: ['Fixed-width 32-bit integers', 'Sorting dates written as YYYYMMDD', 'Sorting arbitrary objects given only a comparison function', 'Fixed-length strings'], answer: 2, explain: 'Radix sort needs keys that decompose into digits/characters. With only a comparator there are no digits to bucket on.' },
      { q: 'What is the auxiliary space of LSD radix sort with base b on n numbers?', options: ['O(1)', 'O(n · d)', 'O(log n)', 'O(n + b)'], answer: 3, explain: 'One output array of size n and one count/bucket structure of size b, reused for every pass.' },
    ],

    problems: [
      { title: 'Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/', difficulty: 'Medium', note: 'Offset the values by +50000 and radix sort in base 256 or 10.' },
      { title: 'Maximum Gap', url: 'https://leetcode.com/problems/maximum-gap/', difficulty: 'Hard', note: 'Linear time is required: radix sort, then scan adjacent differences.' },
      { title: 'Largest Number', url: 'https://leetcode.com/problems/largest-number/', difficulty: 'Medium', note: 'Not radix, but a good contrast: ordering defined by a custom comparator.' },
      { title: 'Sort Colors', url: 'https://leetcode.com/problems/sort-colors/', difficulty: 'Medium', note: 'One-digit radix = counting sort with k = 3.' },
      { title: 'Radix Sort (GfG)', url: 'https://www.geeksforgeeks.org/problems/radix-sort/1', difficulty: 'Medium', note: 'Implement the digit-by-digit stable pass.' },
      { title: 'Relative Sort Array', url: 'https://leetcode.com/problems/relative-sort-array/', difficulty: 'Easy', note: 'Counting-sort style frequency array on bounded values.' },
    ],
  });
})();
