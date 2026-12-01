// Unit: searching  (linear-search, binary-search, binary-search-variants, binary-search-answer)
(function () {
  const { util } = DSA;

  // shared array view helper for range-narrowing searches
  const rangeView = (a, lo, hi, mid, midState, extra) => {
    const st = {};
    for (let i = 0; i < a.length; i++) if (i < lo || i > hi) st[i] = 'dim';
    if (mid != null && mid >= 0 && mid < a.length) st[mid] = midState || 'compare';
    const pointers = { lo, hi };
    if (mid != null) pointers.mid = mid;
    return [Object.assign({
      kind: 'array', items: a, states: st, pointers,
      ranges: lo <= hi ? [{ from: lo, to: hi, state: 'frontier', label: 'search space' }] : [],
    }, extra || {})];
  };

  /* ===================================================================== */
  DSA.topic({
    id: 'linear-search',
    title: 'Linear Search',
    level: 'beginner',
    minutes: 30,
    summary: 'Scan elements one by one until you find the target or run out of elements: the universal fallback that needs no ordering.',
    tags: ['searching', 'array', 'brute force', 'sentinel'],
    prereqs: ['big-o', 'arrays-basics'],

    glance: {
      idea: 'Check items <b>one by one</b> from the start until you hit the target or run out. It needs no order, so it works on anything.',
      analogy: 'looking for one name on a messy, unsorted guest list: you read down from the top until you spot it.',
      steps: [
        'Start at index 0.',
        'If the item equals the target, return its index and stop.',
        'Otherwise move to the next index.',
        'If you pass the last item, return -1 (not found).',
      ],
      when: [
        'The data is <b>unsorted</b> and you search it only once.',
        'The list is tiny (about 20 items or fewer).',
        'You can only walk forward: linked list, stream, file.',
        '"Find first / count / any" with no sorted guarantee.',
      ],
      gotchas: [
        'Empty array: the loop never runs, so return -1 without reading <code>A[0]</code>.',
        'Duplicates: returning early gives the <i>first</i> match; to get all, never return early.',
        'Returning the value with -1 as "missing" breaks if -1 is real data. Return the index.',
        'Searching many times? Sort + binary search, or use a hash set.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Is this number in the list? Where?</p><div class="eg">list:   4  9  7  1  3
find 7  →  index 2</div><p>An <dfn title="a numbered row of boxes; the first box is number 0">array</dfn> is a row of boxes. Each box has an <b>index</b>: 0, 1, 2, ...</p>` },
      { title: 'The plan: just look', html: `<p>The list is in random order, so there is no shortcut. Open the boxes <b>one at a time</b>, left to right.</p><div class="eg">find 7 in  4 9 7 1 3
4 ? no
9 ? no
7 ? YES → stop, answer is index 2</div>` },
      { title: 'When it is not there', html: `<p>If you reach the end without a match, the number is not in the list. Return <b>-1</b>, because no real index is -1.</p><div class="eg">find 5 in  4 9 7 1 3
checked all 5 boxes, no match → -1</div>` },
      { title: 'Duplicates', html: `<p>If 7 appears twice, we stop at the <b>first</b> one.</p><div class="eg">4 9 7 1 7 3
        ↑ stop here (index 2)</div><p>Want every match? Keep scanning and write down each index.</p>` },
      { title: 'How slow is it?', html: `<p>Worst case you open <b>every</b> box: <i>n</i> boxes means <i>n</i> checks.</p><div class="eg">10 items         ≈ 10 checks
1,000,000 items  ≈ 1,000,000 checks</div><p>That is called <dfn title="cost grows in a straight line with the number of items">O(n)</dfn>. Fine once, painful if you repeat it a lot.</p>` },
      { title: 'Remember it', html: `<p class="big">“No order? Check every item until you find it.”</p><p>Press <b>Play</b> and watch the pointer walk right. Gray boxes are ruled out.</p>` },
    ],

    lesson: [
      {
        h: 'The idea',
        html: `<p>Linear search is what you do when you look for a name on a printed list with no order: start at the top, check each entry, stop when you find it. In code, you walk the array from index <code>0</code> to <code>n-1</code>, compare <code>A[i]</code> with the <code>target</code>, and return the index at the first match. If the loop finishes without a match, you return a sentinel such as <code>-1</code> (or <code>None</code>, or <code>end()</code> in C++) meaning "not present".</p>
        <p>It is the simplest search there is, and it has one very important property: <b>it makes no assumption about the data</b>. The array can be unsorted, contain duplicates, hold objects, or be a linked list where random access is impossible. Every other search algorithm in this unit trades that generality for speed by demanding extra structure (sortedness, monotonicity). Linear search is the baseline they must beat.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Search for <code>target = 7</code> in <code>A = [4, 9, 7, 1, 7, 3]</code>:</p>
        <table><tr><th>i</th><th>A[i]</th><th>A[i] == 7 ?</th><th>action</th></tr>
        <tr><td>0</td><td>4</td><td>no</td><td>continue</td></tr>
        <tr><td>1</td><td>9</td><td>no</td><td>continue</td></tr>
        <tr><td>2</td><td>7</td><td><b>yes</b></td><td>return 2 (stop; the second 7 is never visited)</td></tr></table>
        <p>Now search for <code>target = 5</code>. Every one of the 6 positions is checked, none matches, and we return <code>-1</code>. That is the <b>worst case</b>: exactly <code>n</code> comparisons. The best case is 1 comparison (target at index 0). On average, if the target is present and equally likely to be anywhere, you inspect about <code>(n+1)/2</code> elements. All of these are <code>O(n)</code> except the best case.</p>`,
      },
      {
        h: 'Why it is correct (invariant)',
        html: `<p>State a loop invariant: <i>at the start of iteration <code>i</code>, the target does not occur in <code>A[0..i-1]</code></i>. Before the first iteration the range is empty, so the invariant holds trivially. If <code>A[i] != target</code> the invariant extends to <code>A[0..i]</code>. If it equals the target we return <code>i</code>, which is a correct answer and, because everything before it was ruled out, the <b>first</b> occurrence. When the loop ends with <code>i = n</code>, the invariant says the target is absent from <code>A[0..n-1]</code>, so returning <code>-1</code> is correct.</p>
        <p>This "everything I have discarded is guaranteed not to contain the answer" pattern is exactly what binary search will reuse, only with a much more aggressive way of discarding.</p>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul>
        <li><b>Empty array.</b> The loop body never runs; return "not found". Make sure you do not read <code>A[0]</code> before the loop.</li>
        <li><b>Duplicates.</b> Decide what you want: first occurrence (return immediately), last occurrence (loop from the right, or keep overwriting the answer), or all occurrences (collect indices, never return early).</li>
        <li><b>Ambiguous return value.</b> Returning <code>-1</code> is fine for indices, but if your function returns the <i>value</i> and values can be negative, <code>-1</code> is a legitimate answer. Return the index, a boolean, or an optional instead.</li>
        <li><b>Comparing the wrong thing.</b> In Java, compare strings with <code>.equals</code>, not <code>==</code>. In floating point, compare with a tolerance, not exact equality.</li>
        <li><b>Early exit forgotten.</b> A loop that keeps scanning after finding the answer is still correct but wastes time, and if you overwrite a result variable you accidentally return the <i>last</i> match.</li>
        </ul>`,
      },
      {
        h: 'Variants worth knowing',
        html: `<p><b>Sentinel linear search.</b> The standard loop does two checks per element: "is <code>i &lt; n</code>?" and "is <code>A[i] == target</code>?". If you temporarily write the target into the last slot, the match check is guaranteed to succeed eventually, so you can drop the bounds check from the inner loop. Afterwards you restore the original last element and decide whether the hit was real (<code>i &lt; n-1</code>, or <code>A[n-1] == target</code>). It is still <code>O(n)</code>; it only trims the constant. Useful to know, rarely worth it in modern code.</p>
        <p><b>Search from both ends</b> (two pointers), <b>find all matches</b>, <b>find min or max</b> (same scan with a running best), <b>find the first element satisfying a predicate</b> (<code>find_if</code>, <code>next(x for x in ...)</code>), and <b>move-to-front / transposition heuristics</b> for self-organising lists (frequently searched items migrate toward the front so the average cost drops).</p>
        <div class="callout">Generalisation: "scan until a condition holds" is linear search with a predicate instead of equality. Checking membership in a Python list (<code>x in lst</code>), <code>list.index</code>, Java's <code>indexOf</code> and C++'s <code>std::find</code> are all linear search under the hood.</div>`,
      },
      {
        h: 'When to use it, and how to spot it',
        html: `<p>Use linear search when the data is <b>unsorted and you search once</b> (sorting first costs <code>O(n log n)</code>, more than one scan), when <b>n is tiny</b> (below roughly 10-30 elements a scan beats fancier methods thanks to cache behaviour and no overhead), or when the structure only supports sequential access (linked lists, streams, files).</p>
        <p>If you will search the same data many times, pay once to prepare it: sort it and use binary search (<code>O(log n)</code> per query), or build a hash set (<code>O(1)</code> average per query). That trade-off, preprocessing cost against per-query cost, appears constantly in interviews.</p>
        <p>In an interview, a problem that says "find the first / any / count of ... in an array" with no sorted guarantee is a linear scan at heart. The real question is usually whether you can do it in <b>one pass with O(1) extra space</b>, or whether the intended trick is a hash map to avoid a nested scan (Two Sum is the classic: brute force is two nested linear searches, <code>O(n^2)</code>; with a hash map it becomes one scan, <code>O(n)</code>).</p>`,
      },
    ],
    takeaways: [
      'Linear search checks elements in order: <code>O(n)</code> worst and average, <code>O(1)</code> best, <code>O(1)</code> extra space.',
      'It needs <b>no</b> sorting or structure, so it works on arrays, linked lists and streams.',
      'Invariant: before iteration <code>i</code>, the target is not in <code>A[0..i-1]</code>.',
      'Decide up front: first match, last match, or all matches. Return an index, not a value that could collide with <code>-1</code>.',
      'Searching many times? Sort + binary search or a hash set beats repeated scans.',
    ],

    pseudocode: [
      'procedure linearSearch(A, target)',
      '  for i ← 0 to n-1',
      '    if A[i] == target then',
      '      return i',
      '  return -1            // checked everything: not present',
    ],

    code: {
      python: `
def linear_search(a, target):
    """Return the index of the first occurrence of target, or -1."""
    for i, x in enumerate(a):
        if x == target:
            return i
    return -1


def find_all(a, target):
    """Return every index where target occurs (no early return)."""
    return [i for i, x in enumerate(a) if x == target]


a = [4, 9, 7, 1, 7, 3]
assert linear_search(a, 7) == 2
assert linear_search(a, 5) == -1
assert linear_search([], 1) == -1
assert find_all(a, 7) == [2, 4]
print(linear_search(a, 7), find_all(a, 7))  # 2 [2, 4]
`,
      java: `
import java.util.*;

public class LinearSearch {
    // Returns the index of the first occurrence of target, or -1.
    static int linearSearch(int[] a, int target) {
        for (int i = 0; i < a.length; i++) {
            if (a[i] == target) return i;
        }
        return -1;
    }

    // Collects every index where target occurs.
    static List<Integer> findAll(int[] a, int target) {
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < a.length; i++) {
            if (a[i] == target) res.add(i);
        }
        return res;
    }

    public static void main(String[] args) {
        int[] a = {4, 9, 7, 1, 7, 3};
        System.out.println(linearSearch(a, 7));   // 2
        System.out.println(linearSearch(a, 5));   // -1
        System.out.println(findAll(a, 7));        // [2, 4]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// Returns the index of the first occurrence of target, or -1.
int linearSearch(const vector<int>& a, int target) {
    for (int i = 0; i < (int)a.size(); i++) {
        if (a[i] == target) return i;
    }
    return -1;
}

// Collects every index where target occurs.
vector<int> findAll(const vector<int>& a, int target) {
    vector<int> res;
    for (int i = 0; i < (int)a.size(); i++)
        if (a[i] == target) res.push_back(i);
    return res;
}

int main() {
    vector<int> a = {4, 9, 7, 1, 7, 3};
    cout << linearSearch(a, 7) << "\\n";  // 2
    cout << linearSearch(a, 5) << "\\n";  // -1
    for (int i : findAll(a, 7)) cout << i << " ";  // 2 4
    cout << "\\n";
    return 0;
}
`,
    },

    complexity: [
      { label: 'Best', time: 'O(1)', space: 'O(1)', note: 'target is the first element' },
      { label: 'Average', time: 'O(n)', space: 'O(1)', note: 'about n/2 comparisons if present' },
      { label: 'Worst', time: 'O(n)', space: 'O(1)', note: 'target last or absent: n comparisons' },
    ],
    complexityNote: '<p>Works on unsorted data. For repeated queries, sort once (<code>O(n log n)</code>) and use binary search, or build a hash set. Break-even: if you search more than about <code>log n</code> times, preprocessing wins.</p>',

    viz: [
      {
        title: 'Find first match',
        legend: { compare: 'the box being checked now', visited: 'checked, not the target', found: 'the target' },
        inputs: [
          { name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '4, 9, 7, 1, 7, 3, 8' },
          { name: 'target', label: 'Target', type: 'number', default: '7' },
        ],
        presets: [
          { label: 'Found early', values: { arr: '7, 2, 9, 4, 1, 6', target: '7' } },
          { label: 'Found at end', values: { arr: '2, 9, 4, 1, 6, 7', target: '7' } },
          { label: 'Not present', values: { arr: '2, 9, 4, 1, 6, 8', target: '5' } },
        ],
        random: () => {
          const arr = util.randArray(util.randInt(6, 10), 1, 20);
          return { arr: arr.join(', '), target: String(Math.random() < 0.7 ? arr[util.randInt(0, arr.length - 1)] : util.randInt(1, 20)) };
        },
        run: function* ({ arr, target }) {
          if (arr.length < 1 || arr.length > 20) throw new Error('Use 1 to 20 numbers.');
          const a = arr.slice();
          const n = a.length;
          const view = (states, pointers) => [{ kind: 'array', items: a, states, pointers }];
          yield { line: 1, msg: `Look for <b>${target}</b> in ${n} numbers. No order, so check one by one.`, vars: { n, target }, views: view({}) };
          const seen = {};
          for (let i = 0; i < n; i++) {
            yield { line: [2, 3], msg: `Compare A[${i}] = ${a[i]} with target ${target}.`, vars: { i, 'A[i]': a[i], target }, views: view(Object.assign({}, seen, { [i]: 'compare' }), { i }) };
            if (a[i] === target) {
              yield { line: 4, msg: `Match! The answer is index <b>${i}</b>. Stop here.`, vars: { i, result: i }, views: view(Object.assign({}, seen, { [i]: 'found' }), { i }) };
              return;
            }
            seen[i] = 'visited';
            yield { line: 2, msg: `${a[i]} is not ${target}. Next box.`, vars: { i, target }, views: view(seen, { i }) };
          }
          yield { line: 5, msg: `Checked all ${n} numbers, no match. Answer: <b>-1</b> (not found).`, vars: { n, result: -1 }, views: view(seen) };
        },
      },
      {
        title: 'Find all matches',
        legend: { compare: 'the box being checked now', visited: 'checked, no match', found: 'a match, saved to the list' },
        pseudocode: [
          'procedure findAll(A, target)',
          '  positions ← []',
          '  for i ← 0 to n-1',
          '    if A[i] == target then',
          '      positions.append(i)',
          '  return positions       // always scans the whole array',
        ],
        inputs: [
          { name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '3, 5, 3, 8, 3, 1, 5' },
          { name: 'target', label: 'Target', type: 'number', default: '3' },
        ],
        presets: [
          { label: 'Many hits', values: { arr: '2, 2, 5, 2, 2, 9', target: '2' } },
          { label: 'No hits', values: { arr: '2, 4, 6, 8', target: '5' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(7, 11), 1, 6).join(', '), target: String(util.randInt(1, 6)) }),
        run: function* ({ arr, target }) {
          if (arr.length < 1 || arr.length > 20) throw new Error('Use 1 to 20 numbers.');
          const a = arr.slice();
          const n = a.length;
          const pos = [];
          const view = (states, pointers) => [
            { kind: 'array', items: a, states, pointers },
            { kind: 'text', html: `positions = <code>[${pos.join(', ')}]</code> &nbsp; count = <b>${pos.length}</b>` },
          ];
          const st = {};
          yield { line: 2, msg: `Collect <b>every</b> index holding ${target}. No stopping early.`, vars: { target, count: 0 }, views: view(st) };
          for (let i = 0; i < n; i++) {
            yield { line: [3, 4], msg: `Compare A[${i}] = ${a[i]} with ${target}.`, vars: { i, count: pos.length }, views: view(Object.assign({}, st, { [i]: 'compare' }), { i }) };
            if (a[i] === target) {
              pos.push(i);
              st[i] = 'found';
              yield { line: 5, msg: `Match at ${i}. Save it and keep going.`, vars: { i, count: pos.length }, views: view(st, { i }) };
            } else st[i] = 'visited';
          }
          yield { line: 6, msg: pos.length ? `Done. ${target} occurs ${pos.length} time(s) at [${pos.join(', ')}].` : `Done. ${target} does not occur.`, vars: { count: pos.length }, views: view(st) };
        },
      },
    ],

    quiz: [
      { q: 'What is the worst-case number of comparisons of linear search on an array of n elements?', options: ['1', 'n', 'log n', 'n²'], answer: 1, explain: 'If the target is last or absent, every one of the n elements is compared exactly once.' },
      { q: 'Which precondition does linear search need?', options: ['The array must be sorted ascending', 'The array must have no duplicates', 'None: it works on any sequence', 'The array length must be a power of two'], answer: 2, explain: 'Linear search only ever asks "is this element the target?", so order and uniqueness are irrelevant.' },
      { q: 'You will run 1,000,000 membership queries against a fixed unsorted array of 10,000 numbers. What is the best plan?', options: ['Linear search each time', 'Bubble-sort for each query', 'Search from the back', 'Build a hash set once, then answer each query in O(1) average'], answer: 3, explain: 'Repeated queries justify preprocessing: a hash set costs O(n) once, then each query is O(1) on average, versus O(n) each for a scan.' },
      { q: 'For <code>A = [4, 9, 7, 1, 7, 3]</code> and target 7, how many elements does a first-match linear search examine?', options: ['2', '3', '5', '6'], answer: 1, explain: 'It checks indices 0 (4), 1 (9), 2 (7) and returns at index 2, which is 3 elements.' },
      { q: 'A function returns the <i>value</i> found and uses <code>-1</code> for "not found". What goes wrong?', options: ['If -1 is a legal element value, the caller cannot tell "found -1" from "not found"', 'Nothing, it is always fine', 'It runs in O(n²)', 'It cannot find the first element'], answer: 0, explain: 'The sentinel collides with real data. Return an index (never negative when valid), a boolean or an optional.' },
      { q: 'What does the sentinel trick change?', options: ['Time drops to O(log n)', 'It removes the per-iteration bounds check, trimming the constant factor only', 'It lets you search unsorted data', 'It makes the search stable'], answer: 1, explain: 'Placing the target in the last slot guarantees the scan stops, so the "i &lt; n" check can be dropped. Still O(n).' },
      { q: 'Average comparisons when the target is present and equally likely at any of n positions?', options: ['about n/2', 'about n', 'about log₂ n', 'exactly 1'], answer: 0, explain: 'The mean of 1, 2, ..., n is (n+1)/2, which is Θ(n).' },
      { q: 'To count how many times x occurs in an unsorted array, which is the best approach for a single query?', options: ['Sort then binary search', 'Recursion on halves', 'One linear scan with a counter', 'Two nested loops'], answer: 2, explain: 'One pass in O(n) time and O(1) space is optimal for a single query on unsorted data, since every element may matter.' },
    ],

    problems: [
      { title: 'Two Sum', url: 'https://leetcode.com/problems/two-sum/', difficulty: 'Easy', note: 'Brute force is a linear search inside a loop; a hash map removes the inner scan.' },
      { title: 'Contains Duplicate', url: 'https://leetcode.com/problems/contains-duplicate/', difficulty: 'Easy', note: 'One pass plus a set; compare with the O(n²) double scan.' },
      { title: 'Search Insert Position', url: 'https://leetcode.com/problems/search-insert-position/', difficulty: 'Easy', note: 'Do it with a scan first, then upgrade to O(log n).' },
      { title: 'Find the Index of the First Occurrence in a String', url: 'https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/', difficulty: 'Easy', note: 'Linear search generalised to patterns: try every start position.' },
      { title: 'Majority Element', url: 'https://leetcode.com/problems/majority-element/', difficulty: 'Easy', note: 'Boyer-Moore voting: a clever single linear pass in O(1) space.' },
      { title: 'Find All Numbers Disappeared in an Array', url: 'https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/', difficulty: 'Easy', note: 'Mark visited values in place during a single scan.' },
      { title: 'Find First and Last Position of Element in Sorted Array', url: 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/', difficulty: 'Medium', note: 'Two linear scans work but cost O(n); revisit with binary search in the next topics.' },
    ],
  });

  /* ===================================================================== */
  DSA.topic({
    id: 'binary-search',
    title: 'Binary Search',
    level: 'beginner',
    minutes: 45,
    summary: 'On a sorted array, compare with the middle element and throw away half the candidates each step: O(log n).',
    tags: ['searching', 'divide and conquer', 'sorted array', 'log n'],
    prereqs: ['linear-search', 'big-o'],

    glance: {
      idea: 'On a <b>sorted</b> array, look at the middle. Too small? Throw away the left half. Too big? Throw away the right half. Repeat.',
      analogy: 'guessing a number from 1 to 100: you say 50, hear "higher", and 50 numbers vanish with one guess.',
      steps: [
        'Set <code>lo = 0</code> and <code>hi = n-1</code>: the part still possible.',
        'While <code>lo &lt;= hi</code>, take <code>mid = lo + (hi - lo) / 2</code>.',
        'If <code>A[mid]</code> equals the target, return <code>mid</code>.',
        'If <code>A[mid]</code> is smaller, go right: <code>lo = mid + 1</code>.',
        'If it is bigger, go left: <code>hi = mid - 1</code>.',
        'Window empty? Return -1.',
      ],
      when: [
        'Sorted array (or sorted-like) and a target to find.',
        'The problem demands <b>O(log n)</b>.',
        'A huge range (10^9) where one cheap test tells you "go left or right".',
      ],
      gotchas: [
        'Unsorted input gives garbage. Sort first.',
        '<code>(lo+hi)/2</code> can overflow; use <code>lo + (hi-lo)/2</code>.',
        'Use <code>mid+1</code> / <code>mid-1</code>. Writing <code>lo = mid</code> can loop forever.',
        'With duplicates it returns <i>some</i> match, not necessarily the first.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Find a number in a <b>sorted</b> list, fast.</p><div class="eg">2 5 8 12 16 23 38 56 72 91
find 23  →  index 5</div><p>Sorted means smallest to biggest. That order is the whole trick.</p>` },
      { title: 'The guessing game', html: `<p>I pick a number from 1 to 100. You guess 50. I say "higher".</p><div class="eg">guess 50 → higher  (1..50 gone)
guess 75 → lower   (75..100 gone)</div><p>Each answer wipes out <b>half</b> of the options.</p>` },
      { title: 'Do it on the array', html: `<p>Keep a <b>window</b>, the part still in play, from <code>lo</code> (left end) to <code>hi</code> (right end). Peek at the <b>middle</b>.</p><div class="eg">find 23 in  2 5 8 12 [16] 23 38 56 72 91
middle = 16 → too small
everything left of 16 is smaller still → drop it</div>` },
      { title: 'Shrink until found', html: `<p>Repeat on the half that is left.</p><div class="eg">window: 23 38 56 72 91 → middle 56 (too big)
window: 23 38         → middle 23 → FOUND</div><p>3 peeks instead of up to 10.</p>` },
      { title: 'When it is missing', html: `<p>If the window becomes <b>empty</b> (<code>lo</code> passes <code>hi</code>), nothing is left to check. The target is not there: return -1.</p>` },
      { title: 'How fast?', html: `<p>Each step halves the window, so you need about <b>log₂ n</b> steps. (<dfn title="how many times you can halve n before reaching 1">log₂ n</dfn>: for 8 items, 8 → 4 → 2 → 1 is 3 halvings.)</p><div class="eg">1,000 items          ≈ 10 steps
1,000,000,000 items  ≈ 30 steps</div><p>Linear search could take a billion. Press <b>Play</b> and watch the window shrink.</p>` },
    ],

    lesson: [
      {
        h: 'The idea: guess the middle',
        html: `<p>Think of the number-guessing game: "I picked a number from 1 to 100." If you guess 50 and are told "higher", you have eliminated 50 numbers with one question. Guess 75, hear "lower", and 25 more are gone. After about 7 guesses (<code>2^7 = 128 &gt; 100</code>) you must have it. Binary search is that strategy applied to a <b>sorted</b> array.</p>
        <p>Keep a window <code>[lo, hi]</code> of indices that might still contain the target. Look at the middle element. If it equals the target, done. If it is smaller than the target, then everything at or left of <code>mid</code> is also too small (the array is sorted), so discard the left half: <code>lo = mid + 1</code>. If it is larger, discard the right half: <code>hi = mid - 1</code>. The window halves every step, so at most about <code>log2(n) + 1</code> probes are needed. For a billion elements that is about 30 comparisons, versus up to a billion for linear search.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Find <code>target = 23</code> in <code>A = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]</code> (n = 10, indices 0..9):</p>
        <table><tr><th>step</th><th>lo</th><th>hi</th><th>mid</th><th>A[mid]</th><th>decision</th></tr>
        <tr><td>1</td><td>0</td><td>9</td><td>4</td><td>16</td><td>16 &lt; 23, so lo = 5</td></tr>
        <tr><td>2</td><td>5</td><td>9</td><td>7</td><td>56</td><td>56 &gt; 23, so hi = 6</td></tr>
        <tr><td>3</td><td>5</td><td>6</td><td>5</td><td>23</td><td><b>equal, return 5</b></td></tr></table>
        <p>Three probes instead of up to ten. If the target were 24 instead, step 3 would see <code>23 &lt; 24</code>, set <code>lo = 6</code>, probe index 6 (38), set <code>hi = 5</code>, and the loop condition <code>lo &lt;= hi</code> (6 &lt;= 5) fails: return <code>-1</code>. The window became empty, which is the proof of absence.</p>`,
      },
      {
        h: 'Why it is correct (the invariant)',
        html: `<p>The invariant is: <b>if the target is anywhere in the array, it lies in <code>A[lo..hi]</code></b>. Initially <code>lo = 0, hi = n-1</code>, which covers everything. Each branch preserves it: when <code>A[mid] &lt; target</code>, sortedness gives <code>A[0..mid] &lt;= A[mid] &lt; target</code>, so the target cannot be in those cells and moving <code>lo</code> to <code>mid+1</code> loses nothing; the other branch is symmetric. The window strictly shrinks each iteration (we always move past <code>mid</code>), so the loop terminates. When it exits with <code>lo &gt; hi</code> the window is empty, so by the invariant the target is not in the array.</p>
        <p>Always reason about binary search through its invariant. Almost every bug is a violation of it: a boundary that skips a candidate, or one that never shrinks the window (infinite loop).</p>`,
      },
      {
        h: 'Common bugs and edge cases',
        html: `<ul>
        <li><b>Overflow.</b> <code>(lo + hi) / 2</code> can overflow a 32-bit int when both are near <code>2^30</code> or larger. Write <code>mid = lo + (hi - lo) / 2</code>. (Java's <code>Arrays.binarySearch</code> had exactly this bug for nearly a decade.) Python ints do not overflow, but keep the habit.</li>
        <li><b>Off-by-one on the loop.</b> With a closed window <code>[lo, hi]</code> use <code>while lo &lt;= hi</code>, <code>hi = n-1</code>, and update with <code>mid+1</code> / <code>mid-1</code>. With a half-open window <code>[lo, hi)</code> use <code>while lo &lt; hi</code>, <code>hi = n</code>, and <code>hi = mid</code>. Mixing the two styles is the number one source of infinite loops.</li>
        <li><b>Unsorted input.</b> The algorithm silently returns garbage. Sort first, or use a different tool.</li>
        <li><b>Empty array.</b> <code>hi = -1</code>, so the loop never runs and you return <code>-1</code>. Good, as long as you never read <code>A[0]</code>.</li>
        <li><b>Duplicates.</b> Plain binary search returns <i>some</i> index of the target, not necessarily the first or last. Use the lower/upper-bound variants (next topic) when that matters.</li>
        <li><b>Comparisons on floats or custom comparators.</b> Make sure the ordering used to sort is the same one used to search.</li>
        </ul>
        <div class="callout warn">If you ever write <code>lo = mid</code> together with <code>mid = (lo+hi)/2</code> in a closed window, the loop can spin forever (<code>lo=3, hi=4</code>, mid = 3, lo stays 3). Either use <code>lo = mid+1</code>, or round mid up when you move <code>lo = mid</code>.</div>`,
      },
      {
        h: 'Variants: recursive form and library tools',
        html: `<p><b>Recursive.</b> <code>search(lo, hi)</code> returns <code>-1</code> if <code>lo &gt; hi</code>, otherwise probes <code>mid</code> and recurses on one half. It uses <code>O(log n)</code> stack; the iterative form uses <code>O(1)</code>, so prefer iterative in practice.</p>
        <p><b>Library functions.</b> Python: <code>bisect.bisect_left / bisect_right</code>. Java: <code>Arrays.binarySearch</code> (returns <code>-(insertion point) - 1</code> if absent), <code>Collections.binarySearch</code>. C++: <code>std::binary_search</code> (bool), <code>std::lower_bound</code>, <code>std::upper_bound</code>. In contests and interviews you are usually expected to write the loop yourself, but know these exist.</p>
        <p><b>Beyond arrays.</b> Binary search needs <i>random access</i> and a <i>monotone</i> property, not literally an array. It works on any index range where a yes/no question flips from "no" to "yes" exactly once. The last two topics of this unit exploit that heavily.</p>`,
      },
      {
        h: 'Recognising it in interviews',
        html: `<p>Reach for binary search when you see: a <b>sorted</b> (or rotated-sorted) array; a requirement of <code>O(log n)</code>; "find the smallest / largest value such that ..."; a huge search space (up to 10^9 or 10^18) with a cheap check; or a monotone function. Ask yourself: <i>"If I test one position, can I discard half the possibilities?"</i> If yes, it is binary search.</p>
        <p>Also remember the cost model: if the input is not sorted and you only search once, sorting first (<code>O(n log n)</code>) is worse than a linear scan (<code>O(n)</code>). Binary search pays off when the data is already sorted or when you query many times.</p>`,
      },
    ],
    takeaways: [
      'Needs a <b>sorted</b> array (or a monotone predicate). Each probe discards half: <code>O(log n)</code> time, <code>O(1)</code> space iteratively.',
      'Invariant: if the target exists, it lies in <code>A[lo..hi]</code>. Closed window: <code>while lo &lt;= hi</code>, <code>mid+1</code>/<code>mid-1</code>.',
      'Compute <code>mid = lo + (hi - lo) / 2</code> to avoid integer overflow.',
      'Plain binary search returns <i>an</i> occurrence among duplicates; use lower/upper bound for first/last.',
      'About 30 probes cover a billion elements; 60 cover 10^18.',
    ],

    pseudocode: [
      'procedure binarySearch(A, target)      // A sorted ascending',
      '  lo ← 0 ; hi ← n-1',
      '  while lo <= hi',
      '    mid ← lo + (hi - lo) / 2',
      '    if A[mid] == target then return mid',
      '    else if A[mid] < target then lo ← mid + 1    // target must be right',
      '    else hi ← mid - 1                              // target must be left',
      '  return -1                                        // window empty',
    ],

    code: {
      python: `
def binary_search(a, target):
    """a must be sorted ascending. Return an index of target, or -1."""
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2      # overflow-safe habit
        if a[mid] == target:
            return mid
        elif a[mid] < target:
            lo = mid + 1               # discard left half including mid
        else:
            hi = mid - 1               # discard right half including mid
    return -1


a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
assert binary_search(a, 23) == 5
assert binary_search(a, 2) == 0
assert binary_search(a, 91) == 9
assert binary_search(a, 24) == -1
assert binary_search([], 3) == -1
assert all(binary_search(a, x) == i for i, x in enumerate(a))
print(binary_search(a, 23))  # 5
`,
      java: `
public class BinarySearch {
    // a must be sorted ascending. Returns an index of target, or -1.
    static int binarySearch(int[] a, int target) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;   // avoids int overflow
            if (a[mid] == target) return mid;
            else if (a[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] a = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
        System.out.println(binarySearch(a, 23));  // 5
        System.out.println(binarySearch(a, 24));  // -1
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// a must be sorted ascending. Returns an index of target, or -1.
int binarySearch(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;   // avoids int overflow
        if (a[mid] == target) return mid;
        else if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int main() {
    vector<int> a = {2, 5, 8, 12, 16, 23, 38, 56, 72, 91};
    cout << binarySearch(a, 23) << "\\n";  // 5
    cout << binarySearch(a, 24) << "\\n";  // -1
    return 0;
}
`,
    },

    complexity: [
      { label: 'Best', time: 'O(1)', space: 'O(1)', note: 'target is the first middle element' },
      { label: 'Average', time: 'O(log n)', space: 'O(1)' },
      { label: 'Worst', time: 'O(log n)', space: 'O(1)', note: 'about floor(log2 n) + 1 probes; recursive form uses O(log n) stack' },
    ],
    complexityNote: '<p>Recurrence: <code>T(n) = T(n/2) + O(1)</code>, which solves to <code>O(log n)</code>. Requires O(1) random access, so binary search on a linked list is <i>not</i> O(log n).</p>',

    viz: [
      {
        title: 'Binary search',
        legend: { frontier: 'still possible (search space)', dim: 'thrown away', compare: 'the middle being checked', found: 'the target' },
        inputs: [
          { name: 'arr', label: 'Array (will be sorted)', type: 'numbers', default: '23, 5, 91, 12, 2, 56, 38, 8, 16, 72' },
          { name: 'target', label: 'Target', type: 'number', default: '23' },
        ],
        presets: [
          { label: 'Found', values: { arr: '2, 5, 8, 12, 16, 23, 38, 56, 72, 91', target: '23' } },
          { label: 'Not present', values: { arr: '2, 5, 8, 12, 16, 23, 38, 56, 72, 91', target: '24' } },
          { label: 'Smaller than all', values: { arr: '10, 20, 30, 40, 50, 60, 70', target: '3' } },
          { label: 'Last element', values: { arr: '1, 3, 5, 7, 9, 11, 13, 15', target: '15' } },
        ],
        random: () => {
          const arr = util.randDistinct(util.randInt(8, 14), 1, 60).sort((x, y) => x - y);
          return { arr: arr.join(', '), target: String(Math.random() < 0.6 ? arr[util.randInt(0, arr.length - 1)] : util.randInt(1, 60)) };
        },
        run: function* ({ arr, target }) {
          if (arr.length < 1 || arr.length > 24) throw new Error('Use 1 to 24 numbers.');
          const a = arr.slice().sort((x, y) => x - y);
          const wasSorted = a.every((v, i) => v === arr[i]);
          const n = a.length;
          let lo = 0, hi = n - 1, probes = 0;
          yield { line: 2, msg: `${wasSorted ? 'Already sorted.' : 'Sorted first (needed).'} Look for <b>${target}</b>. Window: whole array, 0 to ${n - 1}.`, vars: { n, target, lo, hi }, views: rangeView(a, lo, hi, null) };
          while (lo <= hi) {
            yield { line: 3, msg: `${hi - lo + 1} cell(s) left (${lo} to ${hi}). The target could be in there.`, vars: { lo, hi, probes }, views: rangeView(a, lo, hi, null) };
            const mid = lo + Math.floor((hi - lo) / 2);
            probes++;
            yield { line: 4, msg: `Peek at the middle: index <b>${mid}</b> holds ${a[mid]}. (peek #${probes})`, vars: { lo, hi, mid, 'A[mid]': a[mid], target, probes }, views: rangeView(a, lo, hi, mid, 'compare') };
            if (a[mid] === target) {
              yield { line: 5, msg: `${a[mid]} is the target! Found at index <b>${mid}</b> after ${probes} peek(s).`, vars: { lo, hi, mid, result: mid, probes }, views: rangeView(a, lo, hi, mid, 'found') };
              return;
            } else if (a[mid] < target) {
              yield { line: 6, msg: `${a[mid]} is too small, so everything left of it is too. Go right: lo = ${mid + 1}.`, vars: { lo, hi, mid, 'A[mid]': a[mid], target }, views: rangeView(a, mid + 1, hi, mid, 'compare') };
              lo = mid + 1;
            } else {
              yield { line: 7, msg: `${a[mid]} is too big, so everything right of it is too. Go left: hi = ${mid - 1}.`, vars: { lo, hi, mid, 'A[mid]': a[mid], target }, views: rangeView(a, lo, mid - 1, mid, 'compare') };
              hi = mid - 1;
            }
          }
          yield { line: 8, msg: `Nothing left to check, so ${target} is not here. Answer: <b>-1</b> (${probes} peeks).`, vars: { lo, hi, result: -1, probes }, views: rangeView(a, lo, hi, null) };
        },
      },
      {
        title: 'Probes: linear vs binary',
        legend: { special: 'no cell colours; read the plot lines' },
        pseudocode: [
          'worst-case probes for n sorted elements:',
          '  linear search  → n',
          '  binary search  → floor(log2 n) + 1',
        ],
        inputs: [{ name: 'n', label: 'Largest n to plot', type: 'number', default: '1000' }],
        presets: [
          { label: 'n = 100', values: { n: '100' } },
          { label: 'n = 1,000,000', values: { n: '1000000' } },
        ],
        random: () => ({ n: String(util.randInt(50, 5000)) }),
        run: function* ({ n }) {
          if (!Number.isInteger(n) || n < 2 || n > 1e9) throw new Error('Use an integer n between 2 and 1,000,000,000.');
          const lg = (x) => Math.floor(Math.log2(x)) + 1;
          const sizes = [];
          for (let s = 1; s < n; s *= 2) sizes.push(s);
          sizes.push(n);
          const mk = (m) => {
            const xs = sizes.slice(0, m + 1);
            return [
              { kind: 'plot', series: [{ name: 'linear', points: xs.map((x) => [x, x]) }, { name: 'binary', points: xs.map((x) => [x, lg(x)]) }], xLabel: 'n', yLabel: 'worst-case probes', yMax: n, label: 'Probes vs n' },
            ];
          };
          for (let m = 0; m < sizes.length; m++) {
            const s = sizes[m];
            yield {
              line: m === 0 ? 1 : 2,
              msg: `n = ${s}: linear needs up to <b>${s}</b> checks, binary only <b>${lg(s)}</b>${m ? '. Doubling n adds just ONE.' : '.'}`,
              vars: { n: s, linear: s, binary: lg(s) },
              views: mk(m).concat([{ kind: 'kv', data: { n: s, 'linear worst': s, 'binary worst': lg(s), 'speed-up': Math.round(s / lg(s)) + 'x' }, label: 'At this n' }]),
            };
          }
        },
      },
    ],

    quiz: [
      { q: 'What must be true of the array for binary search to be correct?', options: ['It is sorted', 'It has distinct elements', 'Its length is a power of two', 'It contains only integers'], answer: 0, explain: 'Discarding half after one comparison is only valid because sortedness tells us all elements on one side are on the wrong side of the target.' },
      { q: 'Searching <code>[2, 5, 8, 12, 16, 23, 38, 56, 72, 91]</code> for 56 with the closed-window version (mid = lo + (hi-lo)/2), which index is probed FIRST?', options: ['5', '4', '9', '3'], answer: 1, explain: 'lo = 0, hi = 9, mid = 0 + 9/2 = 4 (integer division), and A[4] = 16.' },
      { q: 'With the same array and target 56, what are (lo, hi) after the first step?', options: ['(0, 3)', '(4, 9)', '(5, 9)', '(0, 4)'], answer: 2, explain: 'A[4] = 16 &lt; 56 so lo = mid + 1 = 5; hi stays 9.' },
      { q: 'What is the worst-case number of probes for n = 1,000,000?', options: ['about 20', 'about 1000', 'about 500,000', 'exactly 1,000,000'], answer: 0, explain: 'floor(log2 1,000,000) + 1 = 19 + 1 = 20.' },
      { q: 'Why write <code>mid = lo + (hi - lo) / 2</code> instead of <code>(lo + hi) / 2</code>?', options: ['It is faster', 'lo + hi can overflow a 32-bit integer for huge arrays', 'It rounds up', 'It works on unsorted arrays'], answer: 1, explain: 'If lo and hi are both near 2^30 or more, their sum exceeds the int range. hi - lo never overflows.' },
      { q: 'In the closed-window loop <code>while lo &lt;= hi</code>, what happens if you mistakenly write <code>lo = mid</code> instead of <code>lo = mid + 1</code>?', options: ['Slightly slower but correct', 'It finds the first duplicate', 'It returns -1 immediately', 'It can loop forever, e.g. lo=3, hi=4 gives mid=3 and lo stays 3'], answer: 3, explain: 'The window must strictly shrink. With lo = mid and floor division, a 2-element window never shrinks when A[mid] &lt; target.' },
      { q: 'Binary search on a <i>linked list</i> (probing the middle by walking) is...', options: ['O(log n) still', 'O(1)', 'No better than O(n), since reaching the middle costs O(n)', 'Impossible to write'], answer: 2, explain: 'The O(log n) bound assumes O(1) random access. Walking to the middle costs O(n) each time.' },
      { q: 'Array has duplicates: <code>[1, 2, 2, 2, 3]</code>, target 2. What does plain binary search return?', options: ['Always index 1 (the first 2)', 'Always index 3 (the last 2)', 'It returns -1', 'Some index of a 2; here index 2, which one depends on the probe order'], answer: 3, explain: 'The first probe is mid = 2, A[2] = 2, so it returns 2 immediately. For first/last occurrence you need the lower/upper-bound variants.' },
    ],

    problems: [
      { title: 'Binary Search', url: 'https://leetcode.com/problems/binary-search/', difficulty: 'Easy', note: 'The pure template. Write it from memory until you never hesitate.' },
      { title: 'Search Insert Position', url: 'https://leetcode.com/problems/search-insert-position/', difficulty: 'Easy', note: 'What is the final value of lo when the target is absent?' },
      { title: 'Sqrt(x)', url: 'https://leetcode.com/problems/sqrtx/', difficulty: 'Easy', note: 'Binary search on the answer; watch out for mid*mid overflow.' },
      { title: 'Guess Number Higher or Lower', url: 'https://leetcode.com/problems/guess-number-higher-or-lower/', difficulty: 'Easy', note: 'The number-guessing game from the lesson, verbatim.' },
      { title: 'First Bad Version', url: 'https://leetcode.com/problems/first-bad-version/', difficulty: 'Easy', note: 'Predicate flips false to true once: find the boundary.' },
      { title: 'Search a 2D Matrix', url: 'https://leetcode.com/problems/search-a-2d-matrix/', difficulty: 'Medium', note: 'Treat the matrix as one flattened sorted array: index k maps to row k//m, col k%m.' },
      { title: 'Median of Two Sorted Arrays', url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', difficulty: 'Hard', note: 'Binary search on a partition of the smaller array. Come back after the variants topic.' },
    ],
  });

  /* ===================================================================== */
  DSA.topic({
    id: 'binary-search-variants',
    title: 'Binary Search Variants (Bounds, Rotated Arrays)',
    level: 'intermediate',
    minutes: 50,
    summary: 'First/last occurrence via lower and upper bound, insertion points, and searching a rotated sorted array by finding the sorted half.',
    tags: ['searching', 'lower bound', 'upper bound', 'rotated array', 'binary search'],
    prereqs: ['binary-search'],

    glance: {
      idea: 'Binary search finds the spot where a yes/no test <b>flips once</b>. Lower bound = first index with <code>A[i] &gt;= x</code>; upper bound = first with <code>A[i] &gt; x</code>.',
      analogy: 'a row of light switches, all off then all on: you hunt for the first one that is on.',
      steps: [
        'Use a half-open window: <code>lo = 0</code>, <code>hi = n</code>.',
        'While <code>lo &lt; hi</code>, take <code>mid = lo + (hi - lo) / 2</code>.',
        'Test fails at mid (<code>A[mid] &lt; x</code>; use <code>&lt;=</code> for upper)? Go right: <code>lo = mid + 1</code>.',
        'Test passes? mid may be the answer, so keep it: <code>hi = mid</code>.',
        'Return <code>lo</code>. Count of x = upper - lower.',
        'Rotated, distinct values: if <code>A[lo] &lt;= A[mid]</code> left is sorted; target in <code>[A[lo], A[mid])</code> gives <code>hi = mid-1</code>, else <code>lo = mid+1</code>. Else mirror on the right.',
      ],
      when: [
        '"First / last occurrence", "count of x", "insert position" in a sorted array.',
        'Sorted array that was rotated, with O(log n) required.',
        'Floor / ceiling: largest <code>&lt;= x</code>, smallest <code>&gt;= x</code>.',
      ],
      gotchas: [
        'Half-open means <code>hi = n</code> and <code>hi = mid</code>. Do not mix with <code>mid - 1</code>.',
        'Answer can be <code>n</code> (past the end). Check the index before reading <code>A[i]</code>.',
        'Rotated search assumes distinct values. Duplicates can push it to O(n).',
      ],
    },
    story: [
      { title: 'The problem with duplicates', html: `<p class="big">Plain binary search stops at <i>any</i> match.</p><div class="eg">1 2 2 2 5 7    find 2
could return index 1, 2 or 3</div><p>But often you need the <b>first</b> 2, the <b>last</b> 2, or how many 2s there are.</p>` },
      { title: 'Think "where does it flip?"', html: `<p>Ask "is <code>A[i] &gt;= 2</code>?" for each box:</p><div class="eg">value:  1    2    2    2    5    7
answer: no   YES  YES  YES  YES  YES</div><p>It is <b>no, no, ... YES, YES</b>: it flips once. The first YES is the <dfn title="first index whose value is >= x">lower bound</dfn>.</p>` },
      { title: 'Two bounds give everything', html: `<p>Upper bound = first index with <code>A[i] &gt; 2</code>.</p><div class="eg">1 2 2 2 5 7
  ↑     ↑
  1     4   (lower = 1, upper = 4)
count of 2s = 4 - 1 = 3</div><p>Not present? Both bounds match, count is 0, and that index is where it would be inserted.</p>` },
      { title: 'How the search runs', html: `<p>Keep a window <code>[lo, hi)</code>: <code>lo</code> is in it, <code>hi</code> is just <i>past</i> it. Start with <code>hi = n</code>, one past the last box, since the answer can be "at the end".</p><div class="eg">test fails at mid → lo = mid + 1
test passes at mid → hi = mid  (mid might be the answer)</div><p>Stop when <code>lo == hi</code>. That is the flip point.</p>` },
      { title: 'Rotated arrays', html: `<p>A sorted list cut and swapped: <code>16 23 38 56 | 2 5 8 12</code>. Trick: <b>one half around mid is always sorted</b>.</p><div class="eg">mid = 56, left half 16..56 is sorted
target 5 not in 16..56 → go right</div>` },
      { title: 'Remember it', html: `<p class="big">“Find where a yes/no test flips; in a rotated array, trust the sorted half.”</p><p>Try both tabs: watch lower and upper bound, then the rotated search.</p>` },
    ],

    lesson: [
      {
        h: 'Why plain binary search is not enough',
        html: `<p>The classic version stops at <i>any</i> match. Real problems ask sharper questions: "where is the <b>first</b> 5?", "how many 5s are there?", "where would 5 be inserted to keep the array sorted?", "what is the smallest element that is at least 5?". All of them reduce to one primitive, the <b>boundary of a monotone predicate</b>.</p>
        <p>Take a sorted array and a value <code>x</code>. Define the predicate <code>P(i) = (A[i] &gt;= x)</code>. Over the indices <code>0..n-1</code> it reads <code>false, false, ..., false, true, true, ..., true</code>: it flips exactly once. The index of the first <code>true</code> is the <b>lower bound</b> (<code>n</code> if none is true). Replace the predicate by <code>A[i] &gt; x</code> and you get the <b>upper bound</b>. Binary search is simply "find where a monotone predicate flips".</p>`,
      },
      {
        h: 'Lower bound, upper bound and what you can build from them',
        html: `<p>Use a <b>half-open window</b> <code>[lo, hi)</code> with <code>lo = 0, hi = n</code> (note: <code>hi = n</code>, one past the end, because the answer can be "insert at the end").</p>
        <ul>
        <li><b>lower_bound(x)</b>: first index with <code>A[i] &gt;= x</code>. Loop <code>while lo &lt; hi</code>; if <code>A[mid] &lt; x</code> the answer is right of mid: <code>lo = mid+1</code>; else mid could be the answer: <code>hi = mid</code>.</li>
        <li><b>upper_bound(x)</b>: first index with <code>A[i] &gt; x</code>. Identical, but the "go right" test is <code>A[mid] &lt;= x</code>.</li>
        </ul>
        <p>From these two, everything follows:</p>
        <table><tr><th>Question</th><th>Answer</th></tr>
        <tr><td>First occurrence of x</td><td><code>i = lower_bound(x)</code>, valid if <code>i &lt; n and A[i] == x</code></td></tr>
        <tr><td>Last occurrence of x</td><td><code>upper_bound(x) - 1</code>, valid if that index is &gt;= 0 and holds x</td></tr>
        <tr><td>Count of x</td><td><code>upper_bound(x) - lower_bound(x)</code></td></tr>
        <tr><td>Insert position (before equals)</td><td><code>lower_bound(x)</code></td></tr>
        <tr><td>Smallest element &gt;= x (ceiling)</td><td><code>A[lower_bound(x)]</code> if in range</td></tr>
        <tr><td>Largest element &lt;= x (floor)</td><td><code>A[upper_bound(x) - 1]</code> if index &gt;= 0</td></tr>
        <tr><td>Number of elements &lt; x</td><td><code>lower_bound(x)</code></td></tr></table>`,
      },
      {
        h: 'Worked example',
        html: `<p>Let <code>A = [1, 2, 2, 2, 5, 7]</code> (n = 6), <code>x = 2</code>.</p>
        <p><b>lower_bound(2)</b>: lo=0, hi=6, mid=3, A[3]=2 is not &lt; 2, so hi=3. lo=0, hi=3, mid=1, A[1]=2 not &lt; 2, hi=1. lo=0, hi=1, mid=0, A[0]=1 &lt; 2, lo=1. Now lo=hi=1: answer <b>1</b>, the first 2.</p>
        <p><b>upper_bound(2)</b>: lo=0, hi=6, mid=3, A[3]=2 &lt;= 2, lo=4. mid=5, A[5]=7 &gt; 2, hi=5. mid=4, A[4]=5 &gt; 2, hi=4. lo=hi=4: answer <b>4</b>, the first element greater than 2.</p>
        <p>So first occurrence = 1, last = 4 - 1 = 3, count = 4 - 1 = <b>3</b>. For <code>x = 3</code> (absent): both bounds equal 4, count 0, and 4 is exactly where 3 would be inserted.</p>`,
      },
      {
        h: 'Why the half-open loop is safe',
        html: `<p>Invariant: <i>every index left of <code>lo</code> fails the predicate; every index at or right of <code>hi</code> satisfies it (or <code>hi = n</code>)</i>. So the answer, the first index satisfying the predicate, is always in <code>[lo, hi]</code>. If the predicate holds at <code>mid</code>, <code>mid</code> may itself be the answer, so we keep it: <code>hi = mid</code>. If it fails at <code>mid</code>, the answer is strictly right: <code>lo = mid+1</code>. Because <code>mid &lt; hi</code> (floor division and <code>lo &lt; hi</code>), both moves shrink the window, so the loop terminates with <code>lo == hi</code>, the boundary.</p>
        <div class="callout warn">Do not mix this template with <code>hi = n - 1</code> or with <code>lo = mid</code>. Pick one template, memorise it, and adapt only the predicate. Most boundary bugs come from improvising the pointer updates per problem.</div>`,
      },
      {
        h: 'Searching a rotated sorted array',
        html: `<p>A sorted array of <b>distinct</b> values rotated at an unknown pivot looks like <code>[16, 23, 38, 56, 2, 5, 8, 12]</code>. It is not globally sorted, but it is two sorted runs glued together. The key observation: <b>at any <code>mid</code>, at least one of <code>[lo, mid]</code> or <code>[mid, hi]</code> is fully sorted</b>.</p>
        <ul>
        <li>If <code>A[lo] &lt;= A[mid]</code>, the left half is sorted. If <code>A[lo] &lt;= target &lt; A[mid]</code> the target must be in it: <code>hi = mid-1</code>. Otherwise it can only be in the right half: <code>lo = mid+1</code>.</li>
        <li>Else the right half is sorted. If <code>A[mid] &lt; target &lt;= A[hi]</code> go right (<code>lo = mid+1</code>), else go left (<code>hi = mid-1</code>).</li>
        </ul>
        <p>The sorted half lets you answer "is the target inside you?" with two comparisons; if not, it must be in the other half, which may be messy but is still a smaller instance of the same problem. Still <code>O(log n)</code>.</p>
        <p><b>Finding the rotation point (minimum)</b>: compare <code>A[mid]</code> with <code>A[hi]</code>. If <code>A[mid] &gt; A[hi]</code> the minimum is right of mid (<code>lo = mid+1</code>); else it is at mid or left (<code>hi = mid</code>). Once you have the pivot, you can also run two ordinary binary searches.</p>
        <p><b>Duplicates break the guarantee.</b> With <code>[2, 2, 2, 3, 2]</code> and <code>A[lo] == A[mid] == A[hi]</code> you cannot tell which half is sorted; the standard fix is to shrink <code>lo++</code> (and/or <code>hi--</code>), degrading to <code>O(n)</code> in the worst case.</p>`,
      },
      {
        h: 'Other variants and how to recognise them',
        html: `<ul>
        <li><b>Peak element / mountain array.</b> Compare <code>A[mid]</code> with <code>A[mid+1]</code>: if rising the peak is right, else left. The "predicate" is <i>is the slope going down?</i></li>
        <li><b>Search in a 2D sorted matrix</b> by flattening index, or stair-case search from a corner (<code>O(m+n)</code>).</li>
        <li><b>Unknown-size / infinite arrays.</b> Double the right bound (1, 2, 4, 8, ...) until you overshoot, then binary search the last window: <code>O(log p)</code> where p is the target position.</li>
        <li><b>Floor/ceiling, nearest element, k closest elements.</b> Bounds plus a final neighbour comparison.</li>
        <li><b>Single non-duplicate in a sorted array of pairs.</b> Binary search on the parity of the index.</li>
        </ul>
        <p>Interview tell: "sorted" + "first/last/count/insert", or "almost sorted" (rotated, mountain, bitonic) + "<code>O(log n)</code> required". Define the predicate that flips once, then apply the half-open template.</p>`,
      },
    ],
    takeaways: [
      'Binary search finds the <b>boundary</b> where a monotone predicate flips from false to true.',
      '<code>lower_bound</code>: first i with <code>A[i] &gt;= x</code>; <code>upper_bound</code>: first i with <code>A[i] &gt; x</code>. Count = upper - lower.',
      'Half-open template: <code>lo=0, hi=n; while lo&lt;hi; if fail then lo=mid+1 else hi=mid</code>. Return <code>lo</code>.',
      'Rotated array: at least one half around mid is sorted; test whether the target lies inside that half.',
      'Duplicates in a rotated array can force <code>O(n)</code> because the sorted half is ambiguous.',
    ],

    pseudocode: [
      'procedure bound(A, x, upper)     // lower: first i with A[i] >= x ; upper: first i with A[i] > x',
      '  lo ← 0 ; hi ← n                // half-open [lo, hi)',
      '  while lo < hi',
      '    mid ← lo + (hi - lo) / 2',
      '    if A[mid] < x (or A[mid] <= x when upper) then lo ← mid + 1',
      '    else hi ← mid                // mid might be the answer; keep it',
      '  return lo',
    ],

    code: {
      python: `
def lower_bound(a, x):
    """First index i with a[i] >= x (len(a) if none)."""
    lo, hi = 0, len(a)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo


def upper_bound(a, x):
    """First index i with a[i] > x (len(a) if none)."""
    lo, hi = 0, len(a)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if a[mid] <= x:
            lo = mid + 1
        else:
            hi = mid
    return lo


def search_rotated(a, target):
    """a: distinct values, sorted then rotated. Return index or -1."""
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if a[mid] == target:
            return mid
        if a[lo] <= a[mid]:                     # left half [lo..mid] is sorted
            if a[lo] <= target < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:                                   # right half [mid..hi] is sorted
            if a[mid] < target <= a[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1


import bisect
a = [1, 2, 2, 2, 5, 7]
for x in range(0, 9):
    assert lower_bound(a, x) == bisect.bisect_left(a, x)
    assert upper_bound(a, x) == bisect.bisect_right(a, x)
assert upper_bound(a, 2) - lower_bound(a, 2) == 3
r = [16, 23, 38, 56, 2, 5, 8, 12]
assert all(search_rotated(r, v) == i for i, v in enumerate(r))
assert search_rotated(r, 99) == -1
print(lower_bound(a, 2), upper_bound(a, 2), search_rotated(r, 5))  # 1 4 5
`,
      java: `
public class BinarySearchVariants {
    // First index i with a[i] >= x (a.length if none).
    static int lowerBound(int[] a, int x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] < x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    // First index i with a[i] > x (a.length if none).
    static int upperBound(int[] a, int x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] <= x) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    // Distinct values, sorted then rotated. Returns index or -1.
    static int searchRotated(int[] a, int target) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == target) return mid;
            if (a[lo] <= a[mid]) {                    // left half sorted
                if (a[lo] <= target && target < a[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {                                  // right half sorted
                if (a[mid] < target && target <= a[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 2, 2, 5, 7};
        System.out.println(lowerBound(a, 2) + " " + upperBound(a, 2));  // 1 4
        int[] r = {16, 23, 38, 56, 2, 5, 8, 12};
        System.out.println(searchRotated(r, 5));   // 5
        System.out.println(searchRotated(r, 99));  // -1
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// First index i with a[i] >= x (a.size() if none). Same as std::lower_bound.
int lowerBound(const vector<int>& a, int x) {
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

// First index i with a[i] > x. Same as std::upper_bound.
int upperBound(const vector<int>& a, int x) {
    int lo = 0, hi = a.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] <= x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

// Distinct values, sorted then rotated. Returns index or -1.
int searchRotated(const vector<int>& a, int target) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[lo] <= a[mid]) {                    // left half sorted
            if (a[lo] <= target && target < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                                  // right half sorted
            if (a[mid] < target && target <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}

int main() {
    vector<int> a = {1, 2, 2, 2, 5, 7};
    cout << lowerBound(a, 2) << " " << upperBound(a, 2) << "\\n";  // 1 4
    vector<int> r = {16, 23, 38, 56, 2, 5, 8, 12};
    cout << searchRotated(r, 5) << "\\n";   // 5
    cout << searchRotated(r, 99) << "\\n";  // -1
    return 0;
}
`,
    },

    complexity: [
      { label: 'Lower / upper bound', time: 'O(log n)', space: 'O(1)', note: 'always about log2(n) iterations' },
      { label: 'Rotated search (distinct)', time: 'O(log n)', space: 'O(1)' },
      { label: 'Rotated search (duplicates)', time: 'O(n)', space: 'O(1)', note: 'worst case, e.g. [2,2,2,2,3,2,2]: cannot tell which half is sorted' },
    ],
    complexityNote: '<p>Count of a value in a sorted array: two binary searches, <code>O(log n)</code>, versus <code>O(n)</code> for a scan.</p>',

    viz: [
      {
        title: 'Lower and upper bound',
        legend: { frontier: 'window still being searched', visited: 'fails the test (left of lo)', dim: 'passes the test (right of hi)', compare: 'the middle being tested', found: 'a passing spot, or the final answer' },
        inputs: [
          { name: 'arr', label: 'Sorted array (will be sorted)', type: 'numbers', default: '1, 2, 2, 2, 5, 7, 9' },
          { name: 'x', label: 'x', type: 'number', default: '2' },
        ],
        presets: [
          { label: 'Duplicates', values: { arr: '1, 2, 2, 2, 5, 7, 9', x: '2' } },
          { label: 'Absent (insert spot)', values: { arr: '1, 2, 2, 2, 5, 7, 9', x: '4' } },
          { label: 'Larger than all', values: { arr: '1, 3, 5, 7', x: '10' } },
          { label: 'All equal', values: { arr: '4, 4, 4, 4, 4, 4', x: '4' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(8, 13), 1, 8).sort((p, q) => p - q).join(', '), x: String(util.randInt(1, 8)) }),
        pseudocode: [
          'procedure bound(A, x, upper)     // lower: first i with A[i] >= x ; upper: first i with A[i] > x',
          '  lo ← 0 ; hi ← n                // half-open [lo, hi)',
          '  while lo < hi',
          '    mid ← lo + (hi - lo) / 2',
          '    if A[mid] < x (or A[mid] <= x when upper) then lo ← mid + 1',
          '    else hi ← mid                // mid might be the answer; keep it',
          '  return lo',
        ],
        run: function* ({ arr, x }) {
          if (arr.length < 1 || arr.length > 20) throw new Error('Use 1 to 20 numbers.');
          const a = arr.slice().sort((p, q) => p - q);
          const n = a.length;
          const res = {};
          for (const upper of [false, true]) {
            const name = upper ? 'upper_bound' : 'lower_bound';
            const test = upper ? '&lt;=' : '&lt;';
            const goRight = (v) => (upper ? v <= x : v < x);
            let lo = 0, hi = n;
            // half-open window [lo, hi): highlight lo..hi-1
            const view = (lo, hi, mid, ms) => {
              const st = {};
              for (let i = 0; i < n; i++) if (i < lo || i >= hi) st[i] = i < lo ? 'visited' : 'dim';
              if (mid != null) st[mid] = ms || 'compare';
              return [{
                kind: 'array', items: a, states: st, pointers: { lo, hi, ...(mid != null ? { mid } : {}) },
                ranges: lo < hi ? [{ from: lo, to: hi - 1, state: 'frontier', label: 'window [lo, hi)' }] : [],
              }, { kind: 'text', html: Object.keys(res).map((k) => `${k}(${x}) = <b>${res[k]}</b>`).join(' &nbsp; ') || '&nbsp;' }];
            };
            yield { line: 2, msg: `<b>${name}(${x})</b>: find the first index where A[i] ${upper ? '&gt;' : '&gt;='} ${x}. hi = n, since the answer may be just past the end.`, vars: { x, lo, hi }, views: view(lo, hi, null) };
            while (lo < hi) {
              const mid = lo + Math.floor((hi - lo) / 2);
              yield { line: [3, 4], msg: `Check the middle: index ${mid} holds ${a[mid]}.`, vars: { lo, hi, mid, 'A[mid]': a[mid], x }, views: view(lo, hi, mid) };
              if (goRight(a[mid])) {
                yield { line: 5, msg: `${a[mid]} ${test} ${x} is true: mid and all left of it fail. Go right: lo = ${mid + 1}.`, vars: { lo, hi, mid, 'A[mid]': a[mid], x }, views: view(mid + 1, hi, mid) };
                lo = mid + 1;
              } else {
                yield { line: 6, msg: `${a[mid]} ${test} ${x} is false: mid passes and might be the answer. Keep it: hi = ${mid}.`, vars: { lo, hi, mid, 'A[mid]': a[mid], x }, views: view(lo, mid, mid, 'found') };
                hi = mid;
              }
            }
            res[name] = lo;
            yield { line: 7, msg: `lo = hi = ${lo}: <b>${name}(${x}) = ${lo}</b>${lo < n ? ` (A[${lo}] = ${a[lo]})` : ' (past the end: nothing passes)'}.`, vars: { lo, hi, result: lo }, views: view(lo, hi, lo < n ? lo : null, 'found') };
          }
          const cnt = res.upper_bound - res.lower_bound;
          const st = {};
          for (let i = res.lower_bound; i < res.upper_bound; i++) st[i] = 'found';
          yield {
            line: 7,
            msg: cnt > 0
              ? `Count of ${x} = ${res.upper_bound} - ${res.lower_bound} = <b>${cnt}</b>. First at index ${res.lower_bound}, last at ${res.upper_bound - 1}.`
              : `Both bounds are ${res.lower_bound}, so count = 0: ${x} is missing. It would be inserted at index ${res.lower_bound}.`,
            vars: { lower: res.lower_bound, upper: res.upper_bound, count: cnt },
            views: [{ kind: 'array', items: a, states: st, pointers: { lower: res.lower_bound, upper: res.upper_bound } }],
          };
        },
      },
      {
        title: 'Rotated array search',
        legend: { frontier: 'still possible (search space)', dim: 'thrown away', compare: 'the middle being checked', visited: 'the sorted half', found: 'the target' },
        inputs: [
          { name: 'arr', label: 'Rotated sorted array (distinct)', type: 'numbers', default: '16, 23, 38, 56, 2, 5, 8, 12' },
          { name: 'target', label: 'Target', type: 'number', default: '5' },
        ],
        presets: [
          { label: 'Target in right run', values: { arr: '16, 23, 38, 56, 2, 5, 8, 12', target: '5' } },
          { label: 'Target in left run', values: { arr: '16, 23, 38, 56, 2, 5, 8, 12', target: '23' } },
          { label: 'Not present', values: { arr: '16, 23, 38, 56, 2, 5, 8, 12', target: '10' } },
          { label: 'Not rotated', values: { arr: '1, 3, 5, 7, 9, 11', target: '9' } },
        ],
        random: () => {
          const base = util.randDistinct(util.randInt(7, 11), 1, 60).sort((p, q) => p - q);
          const k = util.randInt(0, base.length - 1);
          const rot = base.slice(k).concat(base.slice(0, k));
          return { arr: rot.join(', '), target: String(Math.random() < 0.7 ? base[util.randInt(0, base.length - 1)] : util.randInt(1, 60)) };
        },
        pseudocode: [
          'procedure searchRotated(A, target)       // distinct values',
          '  lo ← 0 ; hi ← n-1',
          '  while lo <= hi',
          '    mid ← lo + (hi - lo) / 2',
          '    if A[mid] == target then return mid',
          '    if A[lo] <= A[mid] then              // left half is sorted',
          '      if A[lo] <= target < A[mid] then hi ← mid - 1 else lo ← mid + 1',
          '    else                                  // right half is sorted',
          '      if A[mid] < target <= A[hi] then lo ← mid + 1 else hi ← mid - 1',
          '  return -1',
        ],
        run: function* ({ arr, target }) {
          const a = arr.slice();
          const n = a.length;
          if (n < 1 || n > 20) throw new Error('Use 1 to 20 numbers.');
          if (new Set(a).size !== n) throw new Error('Values must be distinct for this version of the algorithm.');
          let descents = 0;
          for (let i = 0; i + 1 < n; i++) if (a[i] > a[i + 1]) descents++;
          if (descents > 1 || (descents === 1 && a[n - 1] > a[0])) throw new Error('Input must be a sorted array rotated by some amount, e.g. 16, 23, 38, 2, 5, 8.');
          let lo = 0, hi = n - 1;
          yield { line: 2, msg: `Two sorted runs glued together. Look for <b>${target}</b>. Trick: one side of the middle is always sorted.`, vars: { n, target, lo, hi }, views: rangeView(a, lo, hi, null) };
          while (lo <= hi) {
            const mid = lo + Math.floor((hi - lo) / 2);
            yield { line: [3, 4], msg: `Check the middle: index ${mid} holds ${a[mid]}.`, vars: { lo, hi, mid, 'A[mid]': a[mid], target }, views: rangeView(a, lo, hi, mid) };
            if (a[mid] === target) {
              yield { line: 5, msg: `${target} found at index <b>${mid}</b>.`, vars: { lo, hi, mid, result: mid }, views: rangeView(a, lo, hi, mid, 'found') };
              return;
            }
            if (a[lo] <= a[mid]) {
              const inside = a[lo] <= target && target < a[mid];
              yield { line: 6, msg: `${a[lo]} &lt;= ${a[mid]}, so the <b>left half (${lo} to ${mid}) is sorted</b>.`, vars: { lo, hi, mid, 'A[lo]': a[lo], 'A[mid]': a[mid], target }, views: rangeView(a, lo, hi, mid) .map((v) => Object.assign(v, { ranges: [{ from: lo, to: mid, state: 'visited', label: 'sorted half' }] })) };
              if (inside) {
                yield { line: 7, msg: `${target} fits inside ${a[lo]}..${a[mid]}, so it must be on the left. hi = ${mid - 1}.`, vars: { lo, hi: mid - 1, mid, target }, views: rangeView(a, lo, mid - 1, mid) };
                hi = mid - 1;
              } else {
                yield { line: 7, msg: `${target} is outside ${a[lo]}..${a[mid]}, so it is not on the left. Go right: lo = ${mid + 1}.`, vars: { lo: mid + 1, hi, mid, target }, views: rangeView(a, mid + 1, hi, mid) };
                lo = mid + 1;
              }
            } else {
              const inside = a[mid] < target && target <= a[hi];
              yield { line: 8, msg: `${a[lo]} &gt; ${a[mid]}, so the break is on the left and the <b>right half (${mid} to ${hi}) is sorted</b>.`, vars: { lo, hi, mid, 'A[mid]': a[mid], 'A[hi]': a[hi], target }, views: rangeView(a, lo, hi, mid).map((v) => Object.assign(v, { ranges: [{ from: mid, to: hi, state: 'visited', label: 'sorted half' }] })) };
              if (inside) {
                yield { line: 9, msg: `${target} fits inside ${a[mid]}..${a[hi]}, so it must be on the right. lo = ${mid + 1}.`, vars: { lo: mid + 1, hi, mid, target }, views: rangeView(a, mid + 1, hi, mid) };
                lo = mid + 1;
              } else {
                yield { line: 9, msg: `${target} is outside ${a[mid]}..${a[hi]}, so it is not on the right. Go left: hi = ${mid - 1}.`, vars: { lo, hi: mid - 1, mid, target }, views: rangeView(a, lo, mid - 1, mid) };
                hi = mid - 1;
              }
            }
          }
          yield { line: 10, msg: `Nothing left to check. ${target} is not here: answer <b>-1</b>.`, vars: { lo, hi, result: -1 }, views: rangeView(a, lo, hi, null) };
        },
      },
    ],

    quiz: [
      { q: 'For <code>A = [1, 2, 2, 2, 5, 7]</code>, what is <code>lower_bound(2)</code> (first index with A[i] &gt;= 2)?', options: ['1', '0', '3', '4'], answer: 0, explain: 'A[0] = 1 &lt; 2, A[1] = 2 &gt;= 2, so the first index passing the test is 1.' },
      { q: 'For the same array, what is <code>upper_bound(2)</code> (first index with A[i] &gt; 2)?', options: ['3', '2', '4', '1'], answer: 2, explain: 'A[1..3] are 2s (not greater); A[4] = 5 &gt; 2, so upper_bound = 4. Count of 2s = 4 - 1 = 3.' },
      { q: 'In the half-open template, why is <code>hi = n</code> and the update <code>hi = mid</code> (not mid - 1)?', options: ['To save one comparison', 'The answer can be n (insert at end), and when the predicate holds at mid, mid itself may be the answer', 'Because arrays are 1-indexed', 'To handle duplicates by skipping them'], answer: 1, explain: 'The first index satisfying the predicate may be one past the end, and a passing mid might be exactly the boundary, so it must stay in the window.' },
      { q: 'What does lower_bound return when x is larger than every element?', options: ['-1', 'n-1', '0', 'n'], answer: 3, explain: 'No index passes A[i] &gt;= x, so the boundary is n, the position past the last element: the correct insertion point.' },
      { q: 'In rotated-array search with <code>A[lo] &lt;= A[mid]</code>, which half is guaranteed sorted?', options: ['The right half [mid, hi]', 'The left half [lo, mid]', 'Neither', 'Both'], answer: 1, explain: 'If A[lo] &lt;= A[mid] there is no rotation break between lo and mid (distinct values), so [lo, mid] is increasing.' },
      { q: 'Array <code>[16, 23, 38, 56, 2, 5, 8, 12]</code>, target 5. At the first step lo=0, hi=7, mid=3 (A[3] = 56). What happens next?', options: ['lo = 4', 'hi = 2', 'return 3', 'lo = 3'], answer: 0, explain: 'A[lo] = 16 &lt;= 56, so the left half is sorted and covers [16, 56). 5 is not in that range, so lo = mid + 1 = 4.' },
      { q: 'What can degrade rotated-array search from O(log n) to O(n)?', options: ['Negative numbers', 'An even length', 'Duplicate values, e.g. A[lo] == A[mid] == A[hi], hide which half is sorted', 'A rotation of zero'], answer: 2, explain: 'With equal ends you cannot decide which side is sorted, so you can only discard one element (lo++), giving O(n) in the worst case.' },
      { q: 'To count occurrences of x in a sorted array in O(log n) you compute...', options: ['lower_bound(x) + upper_bound(x)', 'upper_bound(x) / 2', 'n - lower_bound(x)', 'upper_bound(x) - lower_bound(x)'], answer: 3, explain: 'lower_bound is the start of the run of x, upper_bound is one past its end; the difference is the run length.' },
    ],

    problems: [
      { title: 'Search Insert Position', url: 'https://leetcode.com/problems/search-insert-position/', difficulty: 'Easy', note: 'Exactly lower_bound. Return lo.' },
      { title: 'Find First and Last Position of Element in Sorted Array', url: 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/', difficulty: 'Medium', note: 'lower_bound(x) and upper_bound(x) - 1, with a validity check.' },
      { title: 'Search in Rotated Sorted Array', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', difficulty: 'Medium', note: 'Identify the sorted half at each step.' },
      { title: 'Find Minimum in Rotated Sorted Array', url: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/', difficulty: 'Medium', note: 'Compare A[mid] with A[hi]; use hi = mid.' },
      { title: 'Find Peak Element', url: 'https://leetcode.com/problems/find-peak-element/', difficulty: 'Medium', note: 'Predicate: A[mid] &lt; A[mid+1] (still climbing).' },
      { title: 'Search in Rotated Sorted Array II', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array-ii/', difficulty: 'Medium', note: 'Duplicates: shrink both ends when A[lo]==A[mid]==A[hi].' },
      { title: 'Single Element in a Sorted Array', url: 'https://leetcode.com/problems/single-element-in-a-sorted-array/', difficulty: 'Medium', note: 'Binary search on index parity: pairs stay aligned before the odd one out.' },
      { title: 'Find K Closest Elements', url: 'https://leetcode.com/problems/find-k-closest-elements/', difficulty: 'Medium', note: 'Binary search the left edge of the k-window.' },
    ],
  });

  /* ===================================================================== */
  DSA.topic({
    id: 'binary-search-answer',
    title: 'Binary Search on the Answer',
    level: 'intermediate',
    minutes: 55,
    summary: 'When you cannot search an array but can test "is value X big enough?" cheaply, binary search the answer itself over its range.',
    tags: ['searching', 'binary search', 'monotone predicate', 'optimization', 'feasibility'],
    prereqs: ['binary-search', 'binary-search-variants'],

    glance: {
      idea: 'No array to search? Binary search the <b>answer itself</b>. If a test "does value X work?" flips from no to yes exactly once, halve the range of X each step.',
      analogy: 'finding the lowest oven temperature that cooks the cake: too low fails, so test the middle temperature and halve the range.',
      steps: [
        'Name the answer (smallest capacity, largest gap, ...).',
        'Pick safe bounds: <code>lo</code> never above the answer, <code>hi</code> certainly works.',
        'Write <code>feasible(X)</code>, usually one greedy pass.',
        'Smallest answer: <code>mid = lo + (hi - lo) / 2</code>. If feasible, <code>hi = mid</code>, else <code>lo = mid + 1</code>.',
        'Largest answer: round mid <b>up</b>: <code>lo + (hi - lo + 1) / 2</code>. If feasible, <code>lo = mid</code>, else <code>hi = mid - 1</code>.',
        'Stop when <code>lo == hi</code> and return it.',
      ],
      when: [
        '"Minimise the maximum" or "maximise the minimum".',
        '"Smallest X such that it is possible to ..."',
        'Huge numeric range (10^9, 10^18) and a cheap check.',
        'Bigger X only ever makes it easier (or only ever harder).',
      ],
      gotchas: [
        'Bad bounds: too narrow misses the answer; <code>hi</code> must be feasible.',
        'Largest-answer search needs rounded-up mid, or it loops forever.',
        'Overflow: sums and <code>mid*mid</code> need 64-bit.',
        'If feasibility is not monotone, this does not apply.',
      ],
    },
    story: [
      { title: 'A new kind of search', html: `<p class="big">Sometimes the thing to search is a <i>number</i>, not a list.</p><div class="eg">boxes (shipped in this order): 3 2 2 4 1 4
"Smallest truck size that delivers
 all boxes in 3 days?"</div><p>The answer is not stored anywhere. But there is a <b>range</b> of possible answers to search.</p>` },
      { title: 'The yes/no test', html: `<p>For any guess, you can ask: <b>does it work?</b></p><div class="eg">truck size:  4   5   6   7  ...  16
works?       no  no  YES YES ... YES</div><p>Bigger trucks never hurt, so it is <b>no, no, YES, YES</b>. We want the first YES.</p>` },
      { title: 'Try the middle', html: `<p>Smallest sensible truck: 4 (the heaviest box must fit). Biggest: 16 (all boxes at once). Test the middle, 10.</p><div class="eg">size 10 works → answer is 10 or smaller
size 5  fails  → answer is bigger than 5</div><p>Each test throws away half the range.</p>` },
      { title: 'The test itself', html: `<p>To test a truck size, just simulate: fill each day until the next box would not fit, then start a new day. Count the days.</p><div class="eg">boxes 3 2 2 4 1 4, size 6
day1: 3+2  day2: 2+4  day3: 1+4  → 3 days, works</div>` },
      { title: 'Min or max?', html: `<p><b>Smallest</b> that works: if mid works, keep it (<code>hi = mid</code>).</p><p><b>Largest</b> that works: if mid works, <code>lo = mid</code>. Round mid <b>up</b>, or you can get stuck:</p><div class="eg">lo = 3, hi = 4
mid rounded down = 3 → lo = 3 again, forever
mid rounded up   = 4 → lo = 4, done</div>` },
      { title: 'Cost and spot it', html: `<p>A range of a billion (10^9) needs only about <b>30 tests</b>. Spot it: "make the biggest load as small as possible" (<i>minimise the maximum</i>), its mirror (<i>maximise the minimum</i>), or "smallest X such that it is possible".</p><p>Press <b>Play</b> to watch each test.</p>` },
    ],

    lesson: [
      {
        h: 'The big idea: search the answer space, not the data',
        html: `<p>So far binary search looked for a value inside a sorted array. The deeper insight is that binary search needs only <b>a range of candidate answers and a monotone yes/no test</b>. Many optimisation problems ("what is the <i>minimum</i> capacity / speed / time that works?", "what is the <i>maximum</i> minimum distance?") have a hidden structure: if a value <code>X</code> is feasible, then every larger value is feasible too (or the reverse). The feasibility sequence over candidates looks like <code>no, no, no, YES, YES, YES</code>, which is exactly the monotone predicate from the previous topic. Find its flip point and you have the optimum.</p>
        <p>You never build an array of candidates. You only need <code>lo</code>, <code>hi</code> and a function <code>feasible(X)</code>. The search takes <code>O(log(range))</code> calls to <code>feasible</code>, so the total cost is <code>O(feasible_cost * log(range))</code>. With a range of 10^9 that is only about 30 checks.</p>`,
      },
      {
        h: 'The recipe',
        html: `<ol>
        <li><b>Name the answer.</b> What single number are you optimising (minimum capacity, maximum distance, smallest speed)?</li>
        <li><b>Bound it.</b> Find <code>lo</code> (smallest conceivable answer) and <code>hi</code> (a value that is certainly feasible). Tight, safe bounds matter: too narrow misses the answer, too wide only costs a few extra iterations.</li>
        <li><b>Write <code>feasible(X)</code>.</b> Usually a greedy single pass: <code>O(n)</code>.</li>
        <li><b>Check monotonicity.</b> If X works, does X+1 (or X-1) also work? Argue it in one sentence. If it is not monotone, binary search is invalid.</li>
        <li><b>Run the half-open template.</b> For a <i>minimum feasible</i> answer: <code>while lo &lt; hi: mid = lo + (hi-lo)/2; if feasible(mid): hi = mid else lo = mid+1</code>. Return <code>lo</code>. For a <i>maximum feasible</i> answer: use the upper mid <code>mid = lo + (hi-lo+1)/2</code> with <code>if feasible(mid): lo = mid else hi = mid-1</code> (rounding up prevents an infinite loop).</li>
        </ol>
        <div class="callout">Signal words: "minimise the maximum", "maximise the minimum", "smallest X such that it is possible to ...", "at most k days / partitions / workers", and huge numeric ranges (10^9, 10^18).</div>`,
      },
      {
        h: 'Worked example: ship packages within D days',
        html: `<p>Packages with weights <code>W = [3, 2, 2, 4, 1, 4]</code> must ship <b>in order</b> in at most <code>D = 3</code> days; each day the ship carries a contiguous group up to capacity <code>C</code>. Find the minimum <code>C</code>.</p>
        <p>Bounds: capacity must be at least the heaviest package (4), otherwise it can never be loaded: <code>lo = 4</code>. Capacity equal to the total (16) ships everything in one day: <code>hi = 16</code>.</p>
        <p><code>feasible(C)</code>: greedily fill each day until the next package would overflow, then start a new day, and count days. <code>feasible(C)</code> is true when <code>days &lt;= D</code>.</p>
        <table><tr><th>lo</th><th>hi</th><th>mid</th><th>greedy day groups</th><th>days</th><th>feasible?</th></tr>
        <tr><td>4</td><td>16</td><td>10</td><td>[3,2,2] [4,1,4]</td><td>2</td><td>yes, hi = 10</td></tr>
        <tr><td>4</td><td>10</td><td>7</td><td>[3,2,2] [4,1] [4]</td><td>3</td><td>yes, hi = 7</td></tr>
        <tr><td>4</td><td>7</td><td>5</td><td>[3,2] [2] [4,1] [4]</td><td>4</td><td>no, lo = 6</td></tr>
        <tr><td>6</td><td>7</td><td>6</td><td>[3,2] [2,4] [1,4]</td><td>3</td><td>yes, hi = 6</td></tr></table>
        <p>lo = hi = 6: the answer is <b>6</b>. The visualizer below shows every greedy grouping for any input.</p>`,
      },
      {
        h: 'Second worked example: maximise the minimum (aggressive cows)',
        html: `<p>Stalls at positions <code>[1, 2, 4, 8, 9]</code>, place <code>k = 3</code> cows so the smallest gap between any two cows is as large as possible. <code>feasible(d)</code> = greedily put a cow at the first stall, then at each next stall at least <code>d</code> away; true if at least 3 cows fit. Feasibility is monotone the other way (<code>yes...yes no...no</code>), so we want the <i>last</i> yes and use the round-up mid.</p>
        <table><tr><th>lo</th><th>hi</th><th>mid</th><th>cows placed</th><th>feasible?</th></tr>
        <tr><td>1</td><td>8</td><td>5</td><td>1, 8 (2 cows)</td><td>no, hi = 4</td></tr>
        <tr><td>1</td><td>4</td><td>3</td><td>1, 4, 8 (3 cows)</td><td>yes, lo = 3</td></tr>
        <tr><td>3</td><td>4</td><td>4</td><td>1, 8 (2 cows)</td><td>no, hi = 3</td></tr></table>
        <p>lo = hi = 3: the best achievable minimum gap is <b>3</b>.</p>`,
      },
      {
        h: 'Why it is correct',
        html: `<p>Let <code>P(X) = feasible(X)</code>. Monotonicity: if capacity <code>X</code> suffices then <code>X+1</code> suffices (any packing valid for X is valid for X+1), so <code>P</code> is <code>false...false true...true</code>. The invariant of the half-open loop is the same as for lower bound: the smallest true value lies in <code>[lo, hi]</code>. If <code>P(mid)</code> is true, <code>mid</code> may be the smallest, so keep it (<code>hi = mid</code>); if false, the smallest true is greater (<code>lo = mid+1</code>). We need <code>P(hi)</code> to be true initially so an answer exists in the window at all.</p>
        <p>Also confirm that the <b>greedy</b> inside <code>feasible</code> is itself optimal: packing as much as possible into each day never needs more days than any other split of the same ordered list (an exchange argument: shifting a boundary left never helps).</p>`,
      },
      {
        h: 'Classic problems of this shape',
        html: `<ul>
        <li><b>Koko eating bananas</b>: min speed so all piles are eaten in <code>h</code> hours; <code>feasible(k) = sum(ceil(p/k)) &lt;= h</code>.</li>
        <li><b>Capacity to ship packages</b> / <b>split array largest sum</b> / <b>painter's partition</b> / <b>allocate books</b>: minimise the maximum load; same greedy count-groups check.</li>
        <li><b>Aggressive cows</b> / <b>magnetic force between balls</b>: maximise the minimum distance; <code>feasible(d)</code> greedily places items at least d apart (use the upper-mid template).</li>
        <li><b>Minimum time to complete trips / repair cars</b>: <code>feasible(t) = sum(t / rate) &gt;= needed</code>.</li>
        <li><b>Integer square root / k-th root</b>: largest x with <code>x*x &lt;= n</code>.</li>
        <li><b>Smallest divisor given a threshold</b>, <b>k-th smallest in a sorted matrix</b> (count elements <code>&lt;= v</code>), <b>kth smallest pair distance</b>.</li>
        <li><b>Real-valued answers</b>: loop a fixed number of iterations (say 100) on <code>lo, hi</code> doubles instead of <code>lo &lt; hi</code>.</li>
        </ul>`,
      },
      {
        h: 'Pitfalls',
        html: `<ul>
        <li><b>Bad bounds.</b> <code>lo</code> must not exclude the answer (capacity cannot be below the heaviest item) and <code>hi</code> must be feasible. When unsure, widen.</li>
        <li><b>Overflow.</b> The upper bound or the check can exceed 32 bits (sum of weights, <code>mid*mid</code>). Use 64-bit integers (<code>long</code>, <code>long long</code>) or compare with division (<code>mid &lt;= n / mid</code>).</li>
        <li><b>Wrong direction.</b> Minimising a feasible value uses <code>hi = mid</code> on success; maximising uses <code>lo = mid</code> on success and requires rounding mid <i>up</i>, otherwise <code>lo=3, hi=4</code> loops forever.</li>
        <li><b>Non-monotone predicate.</b> Verify with a tiny example. If feasibility is not monotone, this technique does not apply.</li>
        <li><b>Expensive feasibility.</b> Total cost is <code>feasible_cost * log(range)</code>; keep the check linear or better.</li>
        </ul>`,
      },
    ],
    takeaways: [
      'Binary search any range where a feasibility test is monotone: <code>no...no yes...yes</code> (or the reverse).',
      'Cost: <code>O(check * log(range))</code>. Ranges of 10^9 need only ~30 checks.',
      'Min feasible: <code>if ok(mid) hi = mid else lo = mid + 1</code>. Max feasible: round mid up and use <code>lo = mid</code> on success.',
      'Pick safe bounds: <code>lo</code> never above the answer, <code>hi</code> certainly feasible. Watch 32-bit overflow.',
      'Signals: "minimise the maximum", "maximise the minimum", "smallest X such that possible".',
    ],

    pseudocode: [
      'procedure minCapacity(W, D)            // smallest capacity shipping all in <= D days',
      '  lo ← max(W) ; hi ← sum(W)',
      '  while lo < hi',
      '    mid ← lo + (hi - lo) / 2',
      '    if feasible(W, D, mid) then hi ← mid          // mid works: try smaller',
      '    else lo ← mid + 1                              // too small',
      '  return lo',
      'procedure feasible(W, D, cap)           // greedy: fill each day in order',
      '  days ← 1 ; load ← 0',
      '  for w in W',
      '    if load + w > cap then days ← days + 1 ; load ← 0',
      '    load ← load + w',
      '  return days <= D',
    ],

    code: {
      python: `
def feasible(w, d, cap):
    """Can all packages ship in order within d days at capacity cap?"""
    days, load = 1, 0
    for x in w:
        if load + x > cap:        # start a new day
            days += 1
            load = 0
        load += x
    return days <= d


def min_capacity(w, d):
    lo, hi = max(w), sum(w)       # lo: heaviest item; hi: everything in one day
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if feasible(w, d, mid):
            hi = mid              # mid works, the answer is mid or smaller
        else:
            lo = mid + 1          # mid fails, answer is larger
    return lo


def isqrt(n):
    """Largest x with x*x <= n (maximise-the-feasible style, mid rounded up)."""
    lo, hi = 0, n
    while lo < hi:
        mid = lo + (hi - lo + 1) // 2
        if mid * mid <= n:
            lo = mid
        else:
            hi = mid - 1
    return lo


import math
assert min_capacity([3, 2, 2, 4, 1, 4], 3) == 6
assert min_capacity([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5) == 15
assert min_capacity([5], 1) == 5
assert all(isqrt(n) == math.isqrt(n) for n in range(0, 2000))
print(min_capacity([3, 2, 2, 4, 1, 4], 3), isqrt(50))  # 6 7
`,
      java: `
public class BinarySearchAnswer {
    static boolean feasible(int[] w, int d, long cap) {
        int days = 1;
        long load = 0;
        for (int x : w) {
            if (load + x > cap) { days++; load = 0; }
            load += x;
        }
        return days <= d;
    }

    // Smallest capacity that ships all packages (in order) within d days.
    static long minCapacity(int[] w, int d) {
        long lo = 0, hi = 0;
        for (int x : w) { lo = Math.max(lo, x); hi += x; }
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (feasible(w, d, mid)) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    // Largest x with x*x <= n. Rounds mid up because lo = mid on success.
    static long isqrt(long n) {
        long lo = 0, hi = n;
        while (lo < hi) {
            long mid = lo + (hi - lo + 1) / 2;
            if (mid <= n / mid) lo = mid;     // mid*mid <= n without overflow
            else hi = mid - 1;
        }
        return lo;
    }

    public static void main(String[] args) {
        System.out.println(minCapacity(new int[]{3, 2, 2, 4, 1, 4}, 3));  // 6
        System.out.println(isqrt(50));                                    // 7
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

bool feasible(const vector<int>& w, int d, long long cap) {
    int days = 1;
    long long load = 0;
    for (int x : w) {
        if (load + x > cap) { days++; load = 0; }
        load += x;
    }
    return days <= d;
}

// Smallest capacity that ships all packages (in order) within d days.
long long minCapacity(const vector<int>& w, int d) {
    long long lo = *max_element(w.begin(), w.end());
    long long hi = accumulate(w.begin(), w.end(), 0LL);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (feasible(w, d, mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

// Largest x with x*x <= n. Rounds mid up because lo = mid on success.
long long isqrt(long long n) {
    long long lo = 0, hi = n;
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2;
        if (mid <= n / mid) lo = mid;     // mid*mid <= n without overflow
        else hi = mid - 1;
    }
    return lo;
}

int main() {
    cout << minCapacity({3, 2, 2, 4, 1, 4}, 3) << "\\n";  // 6
    cout << isqrt(50) << "\\n";                            // 7
    return 0;
}
`,
    },

    complexity: [
      { label: 'Binary search loop', time: 'O(log(hi - lo))', space: 'O(1)', note: 'about 30 iterations for a range of 10^9' },
      { label: 'Each feasibility check', time: 'O(n)', space: 'O(1)', note: 'one greedy pass over the input' },
      { label: 'Total', time: 'O(n log(sum))', space: 'O(1)', note: 'checks x iterations' },
    ],
    complexityNote: '<p>Compare with trying every capacity from <code>max(W)</code> to <code>sum(W)</code>: <code>O(n * sum)</code>. Binary search on the answer replaces the factor <code>sum</code> by <code>log(sum)</code>.</p>',

    viz: [
      {
        title: 'Ship packages in D days',
        legend: { current: 'packages shipped on odd days', frontier: 'packages shipped on even days' },
        inputs: [
          { name: 'w', label: 'Package weights (in order)', type: 'numbers', default: '3, 2, 2, 4, 1, 4' },
          { name: 'd', label: 'Days D', type: 'number', default: '3' },
        ],
        presets: [
          { label: 'Classic', values: { w: '3, 2, 2, 4, 1, 4', d: '3' } },
          { label: '1 to 10, 5 days', values: { w: '1, 2, 3, 4, 5, 6, 7, 8, 9, 10', d: '5' } },
          { label: 'One day', values: { w: '4, 7, 2, 5', d: '1' } },
          { label: 'Day per package', values: { w: '4, 7, 2, 5', d: '4' } },
        ],
        random: () => ({ w: util.randArray(util.randInt(6, 10), 1, 12).join(', '), d: String(util.randInt(2, 4)) }),
        run: function* ({ w, d }) {
          const n = w.length;
          if (n < 1 || n > 14) throw new Error('Use 1 to 14 weights.');
          if (w.some((x) => !Number.isInteger(x) || x < 1 || x > 100)) throw new Error('Weights must be integers from 1 to 100.');
          if (!Number.isInteger(d) || d < 1 || d > n) throw new Error('Days must be an integer from 1 to the number of packages.');
          const pack = (cap) => {
            let days = 1, load = 0;
            const grp = [];
            for (let i = 0; i < n; i++) {
              if (load + w[i] > cap) { days++; load = 0; }
              load += w[i];
              grp.push(days);
            }
            return { days, grp };
          };
          const picture = (cap) => {
            const { days, grp } = pack(cap);
            const st = {};
            grp.forEach((g, i) => { st[i] = g % 2 ? 'current' : 'frontier'; });
            const lines = [];
            for (let g = 1; g <= days; g++) {
              const ws = w.filter((_, i) => grp[i] === g);
              lines.push(`day ${g}: [${ws.join(', ')}] = ${ws.reduce((s, x) => s + x, 0)}`);
            }
            return { days, st, html: lines.join('<br>') };
          };
          const kvv = (lo, hi, mid, extra) => ({ kind: 'kv', data: Object.assign({ lo, hi }, mid != null ? { mid } : {}, extra || {}), label: 'Candidate capacities' });
          let lo = Math.max(...w), hi = w.reduce((s, x) => s + x, 0);
          yield { line: 2, msg: `Find the smallest ship capacity. At least ${lo} (heaviest package); ${hi} (total) surely works. Search that range.`, vars: { D: d, lo, hi }, views: [{ kind: 'array', items: w, label: 'weights (ship in this order)' }, kvv(lo, hi)] };
          while (lo < hi) {
            yield { line: 3, msg: `The best capacity is still somewhere between ${lo} and ${hi}.`, vars: { lo, hi }, views: [{ kind: 'array', items: w }, kvv(lo, hi)] };
            const mid = lo + Math.floor((hi - lo) / 2);
            yield { line: 4, msg: `Try the middle capacity <b>${mid}</b>. Can we finish in ${d} day(s)?`, vars: { lo, hi, mid }, views: [{ kind: 'array', items: w }, kvv(lo, hi, mid)] };
            const p = picture(mid);
            const ok = p.days <= d;
            yield { line: [8, 13], msg: `Fill each day in order: needs <b>${p.days}</b> day(s), allowed ${d}. ${ok ? 'Works.' : 'Too slow.'}`, vars: { mid, days: p.days, D: d, ok }, views: [{ kind: 'array', items: w, states: p.st, label: 'colours alternate per day' }, { kind: 'text', html: p.html }, kvv(lo, hi, mid, { 'days needed': p.days })] };
            if (ok) {
              yield { line: 5, msg: `${mid} works (and so does anything bigger). Try smaller: hi = ${mid}.`, vars: { lo, hi: mid, mid }, views: [{ kind: 'array', items: w, states: p.st }, kvv(lo, mid, mid, { verdict: 'feasible' })] };
              hi = mid;
            } else {
              yield { line: 6, msg: `${mid} is too small (so is anything smaller). Try bigger: lo = ${mid + 1}.`, vars: { lo: mid + 1, hi, mid }, views: [{ kind: 'array', items: w, states: p.st }, kvv(mid + 1, hi, mid, { verdict: 'too small' })] };
              lo = mid + 1;
            }
          }
          const fin = picture(lo);
          const st = {};
          Object.keys(fin.st).forEach((k) => { st[k] = 'found'; });
          yield { line: 7, msg: `Done: the smallest capacity is <b>${lo}</b>, using ${fin.days} day(s).`, vars: { answer: lo, days: fin.days }, views: [{ kind: 'array', items: w, states: fin.st }, { kind: 'text', html: fin.html }, kvv(lo, hi, null, { answer: lo })] };
        },
      },
      {
        title: 'Integer square root',
        legend: { special: 'no cell colours; line = middle guess' },
        pseudocode: [
          'procedure isqrt(n)                  // largest x with x*x <= n',
          '  lo ← 0 ; hi ← n',
          '  while lo < hi',
          '    mid ← lo + (hi - lo + 1) / 2   // round UP: we set lo ← mid',
          '    if mid * mid <= n then lo ← mid   // mid is feasible: try bigger',
          '    else hi ← mid - 1',
          '  return lo',
        ],
        inputs: [{ name: 'n', label: 'n', type: 'number', default: '50' }],
        presets: [
          { label: 'n = 50', values: { n: '50' } },
          { label: 'perfect square 144', values: { n: '144' } },
          { label: 'n = 1', values: { n: '1' } },
          { label: 'large 1,000,000,000', values: { n: '1000000000' } },
        ],
        random: () => ({ n: String(util.randInt(2, 100000)) }),
        run: function* ({ n }) {
          if (!Number.isInteger(n) || n < 0 || n > 1e9) throw new Error('Use an integer n between 0 and 1,000,000,000.');
          let lo = 0, hi = n;
          const view = (lo, hi, mid, note) => [{ kind: 'kv', data: Object.assign({ lo, hi }, mid != null ? { mid, 'mid*mid': mid * mid, n } : { n }), label: 'search state' },
            { kind: 'plot', series: [{ name: 'x*x', points: Array.from({ length: 61 }, (_, k) => { const x = (k * Math.max(hi, 1)) / 60; return [x, x * x]; }) }, { name: 'n', points: [[0, n], [Math.max(hi, 1), n]] }], xLabel: 'x (current hi at right edge)', yLabel: 'x*x', yMax: Math.max(n * 1.5, 1), marker: mid != null ? { x: mid } : undefined, label: 'x*x versus n (feasible while x*x <= n; vertical line = mid)' }];
          yield { line: 2, msg: `Find the biggest x with x*x &lt;= ${n}. Small x pass, big x fail, so search x from 0 to ${n}.`, vars: { n, lo, hi }, views: view(lo, hi, null) };
          while (lo < hi) {
            const mid = lo + Math.floor((hi - lo + 1) / 2);
            yield { line: [3, 4], msg: `Try the middle (rounded up): <b>${mid}</b>. ${mid} * ${mid} = ${mid * mid}.`, vars: { lo, hi, mid, 'mid*mid': mid * mid, n }, views: view(lo, hi, mid) };
            if (mid * mid <= n) {
              yield { line: 5, msg: `${mid * mid} &lt;= ${n}, so ${mid} works. Try bigger: lo = ${mid}.`, vars: { lo: mid, hi, mid }, views: view(mid, hi, mid) };
              lo = mid;
            } else {
              yield { line: 6, msg: `${mid * mid} &gt; ${n}, so ${mid} is too big. hi = ${mid - 1}.`, vars: { lo, hi: mid - 1, mid }, views: view(lo, mid - 1, mid) };
              hi = mid - 1;
            }
          }
          yield { line: 7, msg: `Done: <b>${lo}</b>, since ${lo}*${lo} = ${lo * lo} fits but ${lo + 1}*${lo + 1} = ${(lo + 1) * (lo + 1)} does not.`, vars: { answer: lo }, views: view(lo, hi, null) };
        },
      },
    ],

    quiz: [
      { q: 'Which property must the feasibility test have for binary search on the answer to be valid?', options: ['It must be monotone: once true it stays true for larger candidates (or the reverse)', 'It must run in O(1)', 'It must be recursive', 'It must return an integer'], answer: 0, explain: 'Binary search discards half of the candidates after one test; that is only sound if the outcomes are ordered no..no,yes..yes.' },
      { q: 'Ship weights <code>[3, 2, 2, 4, 1, 4]</code>, D = 3. Which pair is a correct (lo, hi) starting range?', options: ['(1, 6)', '(4, 16)', '(0, 3)', '(6, 16)'], answer: 1, explain: 'Capacity must be at least the heaviest package (4) and at most the total weight (3+2+2+4+1+4 = 16), which ships everything in one day.' },
      { q: 'Same input. Is capacity 5 feasible within 3 days (greedy, in order)?', options: ['Yes, 3 days', 'Yes, 2 days', 'No, it needs 4 days: [3,2] [2] [4,1] [4]', 'No, it needs 5 days'], answer: 2, explain: '3+2 = 5 fits; adding 2 overflows, so day 2 = [2]; then 4+1 = 5; then [4]. That is 4 days, more than 3, so 5 is too small and the answer is 6.' },
      { q: 'You want the <i>maximum</i> feasible value (e.g. isqrt) and write <code>lo = mid</code> on success. Which mid avoids an infinite loop?', options: ['lo + (hi - lo) / 2', 'lo + (hi - lo + 1) / 2 (round up)', 'hi', '(lo + hi) / 4'], answer: 1, explain: 'With lo=3, hi=4 the floor mid is 3, so lo = mid never changes. Rounding up gives mid = 4 and the window shrinks.' },
      { q: 'Total time of binary search on the answer with an O(n) feasibility check over range R?', options: ['O(n + R)', 'O(R)', 'O(n log R)', 'O(log n)'], answer: 2, explain: 'About log2(R) iterations, each doing one O(n) check: O(n log R).' },
      { q: 'For a "minimise the capacity" problem, what do you do when feasible(mid) is true?', options: ['lo = mid + 1', 'return mid immediately', 'hi = mid - 1', 'hi = mid (mid may itself be the answer)'], answer: 3, explain: 'We want the smallest feasible value, and mid could be exactly it, so keep it in the window: hi = mid.' },
      { q: 'Which problem is NOT a natural fit for binary search on the answer?', options: ['Minimum eating speed to finish all piles in h hours', 'Maximise the minimum distance between k cows in stalls', 'Smallest capacity to ship in D days', 'Find the shortest path in an unweighted graph from s to t'], answer: 3, explain: 'Shortest paths use BFS; there is no monotone numeric answer to test. The other three have a feasible(X) that is monotone in X.' },
      { q: 'Computing isqrt with <code>mid * mid &lt;= n</code> in 32-bit int fails when n ~ 2·10^9 because...', options: ['mid*mid can overflow; use 64-bit or test mid &lt;= n / mid', 'mid is always negative', 'binary search is O(n) here', 'floating point is required'], answer: 0, explain: 'mid can be about 10^9, and its square exceeds 2^31. Use long long or the division form to avoid overflow.' },
    ],

    problems: [
      { title: 'Sqrt(x)', url: 'https://leetcode.com/problems/sqrtx/', difficulty: 'Easy', note: 'Largest x with x*x &lt;= n; beware overflow.' },
      { title: 'Guess Number Higher or Lower', url: 'https://leetcode.com/problems/guess-number-higher-or-lower/', difficulty: 'Easy', note: 'The simplest "search the answer space" warm-up.' },
      { title: 'Koko Eating Bananas', url: 'https://leetcode.com/problems/koko-eating-bananas/', difficulty: 'Medium', note: 'feasible(k): sum of ceil(pile/k) &lt;= h.' },
      { title: 'Capacity To Ship Packages Within D Days', url: 'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/', difficulty: 'Medium', note: 'The worked example above.' },
      { title: 'Minimum Number of Days to Make m Bouquets', url: 'https://leetcode.com/problems/minimum-number-of-days-to-make-m-bouquets/', difficulty: 'Medium', note: 'Binary search over days; count adjacent blooming flowers greedily.' },
      { title: 'Find the Smallest Divisor Given a Threshold', url: 'https://leetcode.com/problems/find-the-smallest-divisor-given-a-threshold/', difficulty: 'Medium', note: 'Same shape as Koko.' },
      { title: 'Magnetic Force Between Two Balls', url: 'https://leetcode.com/problems/magnetic-force-between-two-balls/', difficulty: 'Medium', note: 'Maximise the minimum distance: use the upper-mid template.' },
      { title: 'Split Array Largest Sum', url: 'https://leetcode.com/problems/split-array-largest-sum/', difficulty: 'Hard', note: 'Minimise the maximum subarray sum with at most k pieces.' },
    ],
  });
})();
