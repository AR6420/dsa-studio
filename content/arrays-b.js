// Unit: arrays-b  (kadane, strings-basics, matrix)
(function () {
  const { util } = DSA;
  const esc = DSA.esc;

  // ------------------------------------------------------------------ KADANE
  DSA.topic({
    id: 'kadane',
    title: "Kadane's Algorithm (Maximum Subarray)",
    level: 'intermediate',
    minutes: 45,
    summary: 'Find the contiguous subarray with the largest sum in one pass by deciding, at each index, whether to extend the running subarray or start fresh.',
    tags: ['array', 'dynamic programming', 'subarray', 'greedy', 'one pass'],
    prereqs: ['arrays-basics', 'prefix-sums'],

    glance: {
      idea: 'Find the <b>best-sum contiguous block</b> in one pass: at each number, either <b>extend</b> the running block or <b>restart</b> here, whichever is bigger.',
      analogy: 'a running profit tally: once you are in debt, forget the past and start a fresh tally.',
      steps: [
        'Set <code>cur</code> and <code>best</code> to the first number.',
        'For each next number: if <code>cur</code> is negative, restart (<code>cur = number</code>); otherwise extend (<code>cur += number</code>).',
        'If <code>cur</code> beats <code>best</code>, update <code>best</code> (and remember where the block starts and ends).',
        'After the last number, <code>best</code> is the answer. Cost: O(n) time (one pass), O(1) space.',
      ],
      when: [
        'Largest or smallest sum of a <b>contiguous</b> subarray (unbroken run), negatives allowed, in one pass.',
        'Sliding window fails because adding a number can help or hurt.',
        'Variants: circular, max product (track min too), stock buy/sell as daily differences.',
      ],
      gotchas: [
        'All-negative array: start with <code>best = A[0]</code>, not 0, or you return 0.',
        'Return <code>best</code>, not <code>cur</code> (<code>cur</code> only ends at the last index).',
        'Sums can overflow 32 bits: use 64-bit.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Find the block of neighbours with the biggest total.</p><div class="eg">[-2, 1, -3, 4, -1, 2, 1, -5, 4]
best block: [4, -1, 2, 1]  → sum 6</div><p>A <dfn title="A run of items that sit next to each other, no gaps">contiguous subarray</dfn> must be unbroken. Trying every block is slow; there is a one-pass trick.</p>` },
      { title: 'One question per number', html: `<p>Stand on a number and ask: <b>what is the best block that ends right here?</b></p><p>Only two choices:</p><div class="eg">start fresh:  just this number
extend:       previous best block + this number</div><p>Pick whichever sum is bigger.</p>` },
      { title: 'Drop the dead weight', html: `<p>If the running total so far is <b>negative</b>, it can only drag you down. Throw it away and restart.</p><div class="eg">running = -2, next = 1
-2 + 1 = -1   but   1 alone = 1
restart → running = 1</div>` },
      { title: 'Two variables', html: `<p>Keep <code>cur</code> (best block ending here) and <code>best</code> (biggest <code>cur</code> seen so far).</p><div class="eg">num:  4  -1   2   1  -5
cur:  4   3   5   6   1
best: 4   4   5   6   6</div><p><code>cur</code> may drop (6 → 1) but <code>best</code> never does.</p>` },
      { title: 'The sneaky case', html: `<p>What if every number is negative?</p><div class="eg">[-3, -1, -2]  →  answer -1</div><p>You must pick at least one number, so the answer is the least-bad one. Start <code>best</code> at the <b>first number</b>, not 0.</p>` },
      { title: 'Cost and memory hook', html: `<p>One loop, two variables: <b>one step per number</b>. 1,000,000 numbers means about 1,000,000 steps.</p><p class="big">“Extend or restart; remember the best.”</p><p>Press <b>Play</b> and watch the running window grow, then jump.</p>` },
    ],

    lesson: [
      {
        h: 'The problem and why brute force hurts',
        html: `<p>Given an integer array <code>A</code> (positives <i>and</i> negatives), find the contiguous block <code>A[l..r]</code> whose sum is as large as possible. For <code>[-2, 1, -3, 4, -1, 2, 1, -5, 4]</code> the answer is <code>6</code>, from the block <code>[4, -1, 2, 1]</code>.</p>
        <p>The naive approach tries every pair <code>(l, r)</code> and sums the block: <code>O(n³)</code>. With prefix sums (<code>sum(l..r) = P[r+1] - P[l]</code>) you get <code>O(n²)</code>. Both are far too slow for n = 10⁵. Kadane's algorithm does it in <b>one pass, O(n) time, O(1) space</b>.</p>
        <p>If every number were positive the answer would be the whole array, and if every number were negative it would be the single largest element. Negatives in the middle are what make the problem interesting: is it worth "paying" a negative number to reach positives behind it?</p>`,
      },
      {
        h: 'The key idea: best subarray ending here',
        html: `<p>Instead of asking "what is the best subarray overall?", ask a smaller question at every index <code>i</code>:</p>
        <div class="callout"><b>cur(i)</b> = the largest sum of a subarray that <b>ends exactly at index i</b> (and contains at least one element).</div>
        <p>Any subarray ending at <code>i</code> is either just <code>A[i]</code> by itself, or <code>A[i]</code> glued onto a subarray ending at <code>i-1</code>. To make the sum as big as possible when gluing, we want the <i>best</i> subarray ending at <code>i-1</code>, which is <code>cur(i-1)</code>. So:</p>
        <pre>cur(i) = max( A[i],  cur(i-1) + A[i] )</pre>
        <p>This is a tiny dynamic programme. The overall answer is the maximum of <code>cur(i)</code> over all <code>i</code>, because the optimal subarray ends <i>somewhere</i>. Since <code>cur(i)</code> only needs <code>cur(i-1)</code>, one variable is enough.</p>
        <p>Equivalent greedy phrasing: <code>max(A[i], cur + A[i])</code> picks <code>cur + A[i]</code> exactly when <code>cur &gt; 0</code>. So: <b>if the running sum is negative it is dead weight; throw it away and restart at the current element.</b> A negative prefix can only make any future sum smaller, never larger.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Trace <code>A = [-2, 1, -3, 4, -1, 2, 1, -5, 4]</code>:</p>
        <table><tr><th>i</th><th>A[i]</th><th>cur before</th><th>decision</th><th>cur after</th><th>best</th></tr>
        <tr><td>0</td><td>-2</td><td>-</td><td>start</td><td>-2</td><td>-2</td></tr>
        <tr><td>1</td><td>1</td><td>-2</td><td>cur &lt; 0 → restart</td><td>1</td><td>1</td></tr>
        <tr><td>2</td><td>-3</td><td>1</td><td>extend</td><td>-2</td><td>1</td></tr>
        <tr><td>3</td><td>4</td><td>-2</td><td>restart</td><td>4</td><td>4</td></tr>
        <tr><td>4</td><td>-1</td><td>4</td><td>extend</td><td>3</td><td>4</td></tr>
        <tr><td>5</td><td>2</td><td>3</td><td>extend</td><td>5</td><td>5</td></tr>
        <tr><td>6</td><td>1</td><td>5</td><td>extend</td><td>6</td><td>6</td></tr>
        <tr><td>7</td><td>-5</td><td>6</td><td>extend</td><td>1</td><td>6</td></tr>
        <tr><td>8</td><td>4</td><td>1</td><td>extend</td><td>5</td><td>6</td></tr></table>
        <p>Answer <code>6</code>. To recover <i>which</i> subarray, remember <code>start</code> (set whenever you restart) and, whenever <code>cur</code> beats <code>best</code>, save <code>bestL = start, bestR = i</code>. Here that gives indices 3..6.</p>
        <p>Notice what the visualizer shows: the running window grows, gets abandoned when its sum goes negative, and the "best" window only updates when the running sum sets a new record. <code>cur</code> can drop (like 6 → 1 at i = 7) without hurting <code>best</code>, which is why we keep the two variables separate.</p>`,
      },
      {
        h: 'Why it is correct',
        html: `<p><b>Invariant:</b> after processing index <code>i</code>, <code>cur</code> equals the maximum sum over all subarrays ending at <code>i</code>, and <code>best</code> equals the maximum over all subarrays within <code>A[0..i]</code>.</p>
        <ul><li><b>Base:</b> at <code>i = 0</code> the only subarray ending there is <code>[A[0]]</code>, so <code>cur = best = A[0]</code>.</li>
        <li><b>Step:</b> every subarray ending at <code>i</code> is <code>[A[i]]</code> or <code>(subarray ending at i-1) + A[i]</code>. The best of the second family is <code>cur + A[i]</code> by the invariant. Taking the max of the two choices gives the new <code>cur</code>.</li>
        <li><b>Answer:</b> a subarray within <code>A[0..i]</code> either ends at <code>i</code> (covered by <code>cur</code>) or lies within <code>A[0..i-1]</code> (covered by the old <code>best</code>). So <code>best = max(best, cur)</code> keeps the invariant.</li></ul>
        <p>The "restart when cur &lt; 0" form is the same recurrence in disguise: if <code>cur &lt; 0</code> then <code>cur + A[i] &lt; A[i]</code>, so the max picks <code>A[i]</code>.</p>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>All negative arrays.</b> <code>[-3, -1, -2]</code> has answer <code>-1</code> (a non-empty subarray is required). If you initialise <code>best = 0</code> you will wrongly return <code>0</code>. Initialise with <code>A[0]</code> (or <code>-infinity</code>).</li>
        <li><b>Empty subarray allowed?</b> Some statements allow the empty subarray (answer is never negative). Then <code>best = 0</code> and <code>cur = max(0, cur + A[i])</code> is right. <i>Read the statement.</i></li>
        <li><b>Single element.</b> n = 1 returns that element; the loop starts at 1 so it does not run.</li>
        <li><b>Overflow.</b> Sums of 10⁵ values up to 10⁹ need 64-bit integers (<code>long</code> / <code>long long</code>).</li>
        <li><b>Ties.</b> Use strict <code>&gt;</code> when updating <code>best</code> if you want the earliest-ending subarray; <code>&gt;=</code> gives the latest.</li>
        <li><b>Mixing up cur and best.</b> Returning <code>cur</code> instead of <code>best</code> is a classic bug: <code>cur</code> is the best sum ending at the <i>last</i> index only.</li></ul>`,
      },
      {
        h: 'Variants worth knowing',
        html: `<ul><li><b>Return the subarray itself</b>: track <code>start</code>, <code>bestL</code>, <code>bestR</code> as in the pseudocode.</li>
        <li><b>Minimum subarray sum</b>: negate the array, or flip <code>max</code> to <code>min</code>.</li>
        <li><b>Maximum circular subarray</b>: the best block either does not wrap (plain Kadane) or wraps. A wrapping block is "total minus a non-wrapping minimum block", so answer = <code>max(kadaneMax, total - kadaneMin)</code>. Special case: if every element is negative, <code>total - kadaneMin</code> would be the empty block (0), so return <code>kadaneMax</code>.</li>
        <li><b>Maximum product subarray</b>: negatives flip signs, so track both the max and the min product ending at <code>i</code> and swap them when <code>A[i]</code> is negative.</li>
        <li><b>Best time to buy and sell stock</b> is Kadane on the array of daily differences.</li>
        <li><b>2D version</b>: fix a top and bottom row, compress columns into a 1D array, run Kadane. O(R²·C).</li>
        <li><b>Maximum sum with at most one deletion</b>, <b>k-concatenation</b>, <b>longest turbulent subarray</b> all extend the same "state ending at i" idea.</li></ul>`,
      },
      {
        h: 'Recognising it in interviews',
        html: `<p>Trigger phrases: "<b>contiguous</b> subarray", "maximum / minimum sum", array with negatives, "in O(n)". Whenever a problem asks for the best contiguous block and a sliding window fails (because negatives break the monotonic "adding more only helps" assumption), think <i>DP with state = best answer ending at i</i>. Sliding window works only when all values are non-negative.</p>
        <p>Compare tools: prefix sums answer "sum of a given range" quickly; Kadane finds the best range without being told which one. A related prefix-sum view: the best subarray ending at <code>r</code> is <code>P[r+1] - min(P[0..r])</code>, which is Kadane in another outfit.</p>`,
      },
    ],
    takeaways: [
      'Define <code>cur</code> = best sum of a subarray <b>ending at i</b>; <code>cur = max(A[i], cur + A[i])</code>, <code>best = max(best, cur)</code>.',
      'Equivalent greedy rule: when the running sum goes negative, discard it and restart at the current element.',
      'One pass, O(n) time, O(1) space. Use 64-bit sums.',
      'Initialise with <code>A[0]</code>, not 0, unless the empty subarray is allowed.',
      'Track <code>start</code> and best bounds to return the actual subarray.',
    ],

    pseudocode: [
      'procedure kadane(A)',
      '  cur ← A[0]; best ← A[0]',
      '  start ← 0; bestL ← 0; bestR ← 0',
      '  for i ← 1 to n-1',
      '    if cur < 0 then',
      '      cur ← A[i]; start ← i       // restart here',
      '    else cur ← cur + A[i]          // extend',
      '    if cur > best then',
      '      best ← cur; bestL ← start; bestR ← i',
      '  return best, A[bestL..bestR]',
    ],

    code: {
      python: `
def max_subarray(a):
    cur = best = a[0]
    start = best_l = best_r = 0
    for i in range(1, len(a)):
        if cur < 0:            # negative prefix only hurts: restart
            cur = a[i]
            start = i
        else:                  # extend the current subarray
            cur += a[i]
        if cur > best:
            best, best_l, best_r = cur, start, i
    return best, best_l, best_r

print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))  # (6, 3, 6)
assert max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]) == (6, 3, 6)
assert max_subarray([-3, -1, -2])[0] == -1
assert max_subarray([5])[0] == 5
`,
      java: `
public class Kadane {
    // returns {best, left, right}
    static long[] maxSubarray(int[] a) {
        long cur = a[0], best = a[0];
        int start = 0, bestL = 0, bestR = 0;
        for (int i = 1; i < a.length; i++) {
            if (cur < 0) {          // restart
                cur = a[i];
                start = i;
            } else {                // extend
                cur += a[i];
            }
            if (cur > best) {
                best = cur; bestL = start; bestR = i;
            }
        }
        return new long[]{best, bestL, bestR};
    }

    public static void main(String[] args) {
        long[] r = maxSubarray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4});
        System.out.println(r[0] + " " + r[1] + " " + r[2]); // 6 3 6
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// returns {best, left, right}
tuple<long long, int, int> maxSubarray(const vector<int>& a) {
    long long cur = a[0], best = a[0];
    int start = 0, bestL = 0, bestR = 0;
    for (int i = 1; i < (int)a.size(); i++) {
        if (cur < 0) {          // restart
            cur = a[i];
            start = i;
        } else {                // extend
            cur += a[i];
        }
        if (cur > best) {
            best = cur; bestL = start; bestR = i;
        }
    }
    return {best, bestL, bestR};
}

int main() {
    auto [b, l, r] = maxSubarray({-2, 1, -3, 4, -1, 2, 1, -5, 4});
    cout << b << " " << l << " " << r << "\\n"; // 6 3 6
}
`,
    },

    complexity: [
      { label: 'Brute force', time: 'O(n³) / O(n²)', space: 'O(1)', note: 'all pairs (with prefix sums O(n²))' },
      { label: 'Kadane', time: 'O(n)', space: 'O(1)', note: 'single pass, two variables' },
      { label: 'Kadane + indices', time: 'O(n)', space: 'O(1)', note: 'three extra ints' },
    ],
    complexityNote: '<p>Every element is looked at once and only a constant number of variables is stored. The DP-table version uses O(n) space but can always be collapsed to O(1) because row i depends only on row i-1.</p>',

    viz: [
      {
        title: 'Kadane (extend or restart)',
        legend: { current: 'number being looked at / running block', swap: 'restarted here', found: 'best block so far' },
        inputs: [{ name: 'arr', label: 'Array (comma separated, negatives allowed)', type: 'numbers', default: '-2, 1, -3, 4, -1, 2, 1, -5, 4' }],
        presets: [
          { label: 'All negative', values: { arr: '-5, -2, -8, -1, -4' } },
          { label: 'All positive', values: { arr: '3, 1, 4, 1, 5' } },
          { label: 'Restart late', values: { arr: '5, -9, 2, 3, -1, 4' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(7, 11), -9, 9).join(', ') }),
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 14) throw new Error('Use 1 to 14 numbers.');
          const a = arr.slice();
          let cur = a[0], best = a[0], start = 0, bl = 0, br = 0;
          const view = (i, st) => [
            { kind: 'array', label: 'A', items: a, states: Object.assign({ [i]: 'current' }, st || {}), pointers: { i },
              ranges: [{ from: bl, to: br, state: 'found', label: 'best' }, { from: start, to: i, state: 'current', label: 'running' }] },
            { kind: 'kv', label: 'State', data: { cur, best, start, 'best range': `[${bl}..${br}]` }, keyLabel: 'variable', valueLabel: 'value' },
          ];
          yield { line: [2, 3], msg: `Start: cur = best = ${a[0]} (the first number).`, vars: { i: 0, cur, best }, views: view(0) };
          for (let i = 1; i < a.length; i++) {
            yield { line: 5, msg: `Next number is ${a[i]}. Running total ${cur} is ${cur < 0 ? 'negative: it only hurts.' : 'not negative: keep it.'}`, vars: { i, cur, best }, views: view(i) };
            if (cur < 0) {
              cur = a[i]; start = i;
              yield { line: 6, msg: `Restart here: cur = ${cur}.`, vars: { i, cur, best, start }, views: view(i, { [i]: 'swap' }) };
            } else {
              cur += a[i];
              yield { line: 7, msg: `Extend: cur = ${cur - a[i]} + (${a[i]}) = ${cur}.`, vars: { i, cur, best, start }, views: view(i) };
            }
            if (cur > best) {
              best = cur; bl = start; br = i;
              yield { line: [8, 9], msg: `${cur} beats the old best. New best = ${best}.`, vars: { i, cur, best, bestL: bl, bestR: br }, views: view(i, { [i]: 'found' }) };
            } else {
              yield { line: 8, msg: `${cur} does not beat best = ${best}. Keep best.`, vars: { i, cur, best }, views: view(i) };
            }
          }
          const st = {};
          util.mark(st, bl, br, 'found');
          yield { line: 10, msg: `Done. Maximum subarray sum = <b>${best}</b>, from index ${bl} to ${br}: [${a.slice(bl, br + 1).join(', ')}].`, vars: { best, bestL: bl, bestR: br },
            views: [{ kind: 'array', label: 'A', items: a, states: st }] };
        },
      },
      {
        title: 'DP table: best sum ending at i',
        legend: { current: 'number being worked on', visited: 'extended the old block', swap: 'started fresh', found: 'best so far' },
        inputs: [{ name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '2, -5, 3, 4, -2, 6, -10, 2' }],
        presets: [
          { label: 'Classic', values: { arr: '-2, 1, -3, 4, -1, 2, 1, -5, 4' } },
          { label: 'All negative', values: { arr: '-4, -3, -7, -2' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(7, 10), -9, 9).join(', ') }),
        pseudocode: [
          'procedure kadaneDP(A)',
          '  E[0] ← A[0]; best ← A[0]',
          '  for i ← 1 to n-1',
          '    E[i] ← max(A[i], E[i-1] + A[i])',
          '    best ← max(best, E[i])',
          '  return best',
        ],
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 14) throw new Error('Use 1 to 14 numbers.');
          const a = arr.slice();
          const n = a.length;
          const E = new Array(n).fill(null);
          E[0] = a[0];
          let best = a[0], bi = 0;
          const view = (i, st) => [
            { kind: 'array', label: 'A', items: a, states: { [i]: 'current' }, pointers: { i } },
            { kind: 'array', label: 'E[i] = best sum of a subarray ending at i', items: E, states: Object.assign({ [i]: 'current' }, st || {}), pointers: { best: bi } },
          ];
          yield { line: 2, msg: `First spot: the only block ending here is [${a[0]}], so E[0] = ${a[0]}.`, vars: { best }, views: view(0) };
          for (let i = 1; i < n; i++) {
            const ext = E[i - 1] + a[i];
            yield { line: 4, msg: `Pick the bigger: start fresh (${a[i]}) or extend (${E[i - 1]} + ${a[i]} = ${ext}).`, vars: { i, 'A[i]': a[i], 'E[i-1]+A[i]': ext }, views: view(i) };
            E[i] = Math.max(a[i], ext);
            yield { line: 4, msg: `${ext > a[i] ? 'Extending wins' : 'Starting fresh wins or ties'}: E[${i}] = ${E[i]}.`, vars: { i, 'E[i]': E[i] }, views: view(i, { [i]: ext > a[i] ? 'visited' : 'swap' }) };
            if (E[i] > best) { best = E[i]; bi = i; }
            yield { line: 5, msg: `Best so far = ${best}.`, vars: { i, best }, views: view(i, { [bi]: 'found' }) };
          }
          yield { line: 6, msg: `Answer: the largest value in E is <b>${best}</b>.`, vars: { best }, views: view(bi, { [bi]: 'found' }) };
        },
      },
    ],

    quiz: [
      { q: 'What is the maximum subarray sum of <code>[-2, 1, -3, 4, -1, 2, 1, -5, 4]</code>?', options: ['4', '5', '6', '7'], answer: 2, explain: 'The block [4, -1, 2, 1] sums to 6. Adding -5 or the trailing 4 would not beat it (6 - 5 + 4 = 5).' },
      { q: 'What are the time and extra-space complexities of Kadane\'s algorithm?', options: ['O(n²) time, O(1) space', 'O(n) time, O(1) space', 'O(n) time, O(n) space', 'O(n log n) time, O(1) space'], answer: 1, explain: 'One pass; cur and best are the only state, because cur(i) depends only on cur(i-1).' },
      { q: 'The array is <code>[-3, -1, -2]</code> and the subarray must be non-empty. Which initialisation is correct?', options: ['best = 0', 'best = +infinity', 'best = -1 hard-coded', 'best = A[0] (or -infinity)'], answer: 3, explain: 'With best = 0 you would return 0, which is not a sum of any non-empty subarray. Start from A[0] or -infinity; the correct answer is -1.' },
      { q: 'In Kadane\'s algorithm, what does <code>cur</code> represent after processing index i?', options: ['The best sum of a subarray ending exactly at i', 'The best sum anywhere in A[0..i]', 'The sum of the whole prefix A[0..i]', 'The sum of the best subarray starting at i'], answer: 0, explain: 'cur is the best sum over subarrays ending at i; best is the max of cur over all i (the best anywhere).' },
      { q: 'For <code>[2, -5, 3, 4]</code>, what is <code>cur</code> right after processing index 1?', options: ['-5', '-3', '2', '0'], answer: 1, explain: 'cur was 2 (non-negative), so extend: max(-5, 2 + (-5)) = max(-5, -3) = -3. The next step then restarts at 3.' },
      { q: 'How do you compute the maximum <i>circular</i> subarray sum (assuming some element is positive)?', options: ['Run Kadane on the array doubled and take the best', 'Run Kadane and add the largest element', 'Sort the array first', 'max(kadaneMax, total - kadaneMin)'], answer: 3, explain: 'A wrapping block equals the total minus a middle non-wrapping block, which should be the minimum subarray. Take the better of wrapping and non-wrapping. (If all elements are negative return kadaneMax.)' },
      { q: 'Why does plain Kadane not directly solve Maximum Product Subarray?', options: ['A negative number can turn the smallest product into the largest, so you must track both max and min', 'Products overflow too quickly for any approach', 'Multiplication is not associative', 'Zero elements make the array unsortable'], answer: 0, explain: 'Multiplying by a negative flips order, so the best product ending at i may come from the minimum product ending at i-1. Track both and swap on negatives.' },
      { q: 'A sliding window with "grow while sum is positive, shrink otherwise" fails for max subarray with negatives mainly because...', options: ['Windows cannot be shrunk', 'Sums are not integers', 'Adding more elements can both help and hurt, so the window is not monotonic', 'It runs in O(n²)'], answer: 2, explain: 'Sliding window needs a monotonic property (extending always increases or always decreases the quantity). Negatives break that, so we use the DP "best ending at i" idea instead.' },
    ],

    problems: [
      { title: 'Maximum Subarray', url: 'https://leetcode.com/problems/maximum-subarray/', difficulty: 'Medium', note: 'The canonical Kadane problem; then also return the indices.' },
      { title: 'Best Time to Buy and Sell Stock', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', difficulty: 'Easy', note: 'Kadane on daily differences, or track the running minimum price.' },
      { title: 'Maximum Product Subarray', url: 'https://leetcode.com/problems/maximum-product-subarray/', difficulty: 'Medium', note: 'Track both the max and min product ending at i.' },
      { title: 'Maximum Sum Circular Subarray', url: 'https://leetcode.com/problems/maximum-sum-circular-subarray/', difficulty: 'Medium', note: 'max(kadaneMax, total - kadaneMin), careful with all-negative input.' },
      { title: 'Longest Turbulent Subarray', url: 'https://leetcode.com/problems/longest-turbulent-subarray/', difficulty: 'Medium', note: 'Same "state ending at i" idea with up/down lengths.' },
      { title: 'Maximum Absolute Sum of Any Subarray', url: 'https://leetcode.com/problems/maximum-absolute-sum-of-any-subarray/', difficulty: 'Medium', note: 'Run Kadane for both max and min.' },
      { title: 'Maximum Subarray Sum with One Deletion', url: 'https://leetcode.com/problems/maximum-subarray-sum-with-one-deletion/', difficulty: 'Medium', note: 'Two DP states: no deletion yet / one deletion used.' },
    ],
  });

  // ------------------------------------------------------------ STRINGS BASICS
  DSA.topic({
    id: 'strings-basics',
    title: 'String Fundamentals',
    level: 'beginner',
    minutes: 40,
    summary: 'Strings are arrays of characters with a few sharp edges: immutability, encodings, and the frequency-array trick behind anagram and palindrome problems.',
    tags: ['string', 'frequency count', 'two pointers', 'anagram', 'palindrome'],
    prereqs: ['arrays-basics', 'two-pointers'],

    glance: {
      idea: 'A string is an <b>array of characters</b>, usually unchangeable (immutable). Count letters in a 26-slot array for anagrams; use two pointers from both ends for palindromes.',
      analogy: 'a row of lettered tiles you can read but not swap: to change one, you lay out a new row.',
      steps: [
        'Anagram: if lengths differ, answer no.',
        'Add +1 to a counter for each letter of <code>s</code>.',
        'Subtract 1 for each letter of <code>t</code>; if any counter goes below 0, answer no.',
        'Palindrome: put <code>l</code> at the start and <code>r</code> at the end; skip non-letters/digits; if the two differ (ignoring case), answer no.',
        'Move both pointers inward; when they meet or cross, answer yes. Both checks: O(n) time, O(1) space.',
      ],
      when: [
        '"Same letters", "rearrangement", "group words": frequency count.',
        '"Reads the same both ways": two pointers (or expand from the centre).',
        'Building a string in a loop: use a list or <code>StringBuilder</code>.',
        'Alphabet is 26 lowercase letters: a fixed array beats a hash map.',
      ],
      gotchas: [
        '<code>s += c</code> in a loop is O(n²) because each add copies the string.',
        'Java <code>==</code> compares references; use <code>.equals</code>.',
        'Slice <code>s[i:j]</code> excludes <code>j</code>; C++ <code>substr</code> takes a length.',
        'Empty string: do not index <code>s[0]</code> before checking.',
      ],
    },
    story: [
      { title: 'A string is a row of characters', html: `<p class="big">Text is just an array of letters.</p><div class="eg">s = "cat"
index:  0   1   2
char:  'c' 'a' 't'</div><p>So <code>s[1]</code> is <code>'a'</code>, and everything you know about arrays still works.</p>` },
      { title: 'You cannot edit a string', html: `<p>In Python and Java a string is <dfn title="Cannot be changed after it is created">immutable</dfn>. To change it you build a <b>new</b> one.</p><div class="eg">s = s + "x"   ← copies the whole string</div><p>Do this in a loop and it copies again and again: building a 1,000-letter string copies about 500,000 letters. Collect pieces in a list, then join once.</p>` },
      { title: 'Letters are numbers', html: `<p>Every character has a number code.</p><div class="eg">'a' = 97   'b' = 98   'c' = 99
'c' - 'a' = 2   → slot 2 of a 26-slot array</div><p>So a 26-slot array can count letters: slot 0 for a, slot 1 for b, and so on.</p>` },
      { title: 'Anagram check by counting', html: `<p>An <dfn title="Same letters, same counts, different order">anagram</dfn> has identical letter counts.</p><div class="eg">"listen" vs "silent"
count s: +1 per letter
read t:  -1 per letter
all zero → anagram
a count below 0 → not</div><p>Different lengths? Not an anagram, no counting needed.</p>` },
      { title: 'Palindrome with two pointers', html: `<p>A <dfn title="Reads the same forwards and backwards">palindrome</dfn>: put a finger <code>l</code> on the first letter and <code>r</code> on the last. Compare them, then move both inward.</p><div class="eg">r a c e c a r
l           r   r = r  ✓
  l       r     a = a  ✓
    l   r       c = c  ✓
      l=r       middle, done</div><p>One mismatch means no.</p>` },
      { title: 'Cost and traps', html: `<p>Both checks read each letter once: <b>one step per letter</b>, and the 26-slot array never grows.</p><p>Before coding ask: upper or lower case? Only letters? Can the string be empty?</p><p class="big">“Count letters, or walk in from both ends.”</p>` },
    ],

    lesson: [
      {
        h: 'A string is an array of characters (with caveats)',
        html: `<p>Under the hood a string is a sequence of characters stored contiguously, so you get O(1) indexing <code>s[i]</code>, O(n) traversal, and everything you know about arrays. Most string problems are therefore array problems wearing a costume: two pointers, sliding window, prefix sums and hashing all apply.</p>
        <p>The caveats are what trip people up:</p>
        <ul><li><b>Immutability.</b> In Python, Java, JavaScript and C# strings cannot be changed in place. <code>s[0] = 'x'</code> is an error in Python and Java has no such syntax. "Modifying" a string creates a <i>new</i> one. C++ <code>std::string</code> is mutable.</li>
        <li><b>Concatenation cost.</b> Because of immutability, <code>s = s + c</code> in a loop copies the whole string every time: <code>O(n²)</code> total for n appends. Collect pieces in a list (Python: <code>''.join(parts)</code>), a <code>StringBuilder</code> (Java) or just append to a C++ <code>std::string</code> (amortised O(1) per character).</li>
        <li><b>Length is cheap, slicing is not.</b> <code>len(s)</code> is O(1) but a substring <code>s[i:j]</code> copies <code>j - i</code> characters. Comparing two strings costs O(length).</li>
        <li><b>Characters are numbers.</b> <code>'a'</code> is 97, <code>'A'</code> is 65, <code>'0'</code> is 48. The offset <code>c - 'a'</code> maps lowercase letters to 0..25, which is the engine behind frequency arrays.</li></ul>`,
      },
      {
        h: 'Encodings: ASCII, Unicode and what "length" means',
        html: `<p>ASCII covers 128 symbols (English letters, digits, punctuation). Unicode covers over a million code points (every alphabet, emoji). In interviews the alphabet is almost always stated: "lowercase English letters", or "ASCII". That statement decides your data structure: a fixed array of size 26 or 128 instead of a hash map.</p>
        <p>Real-world languages differ in what <code>length</code> counts: Python 3 counts Unicode code points; Java and JavaScript count 16-bit UTF-16 units, so an emoji can have length 2; C++ <code>std::string</code> counts bytes. For interview problems assume one character = one unit unless told otherwise.</p>
        <div class="callout warn"><b>Always ask:</b> case sensitive? only letters or any characters? Unicode? Empty string allowed? These four questions remove most hidden bugs.</div>`,
      },
      {
        h: 'Core toolkit and complexities',
        html: `<table><tr><th>Operation</th><th>Cost</th><th>Note</th></tr>
        <tr><td>index <code>s[i]</code>, length</td><td>O(1)</td><td></td></tr>
        <tr><td>traverse</td><td>O(n)</td><td>for each character</td></tr>
        <tr><td>substring / slice</td><td>O(k)</td><td>k = length of the result</td></tr>
        <tr><td>concatenate two strings</td><td>O(n + m)</td><td>new string is allocated</td></tr>
        <tr><td>equality / compare</td><td>O(min(n, m))</td><td>stops at first difference</td></tr>
        <tr><td>find a substring (naive)</td><td>O(n·m)</td><td>KMP / Z / hashing reach O(n + m)</td></tr>
        <tr><td>sort characters</td><td>O(n log n)</td><td>counting sort gives O(n + alphabet)</td></tr></table>
        <p>Handy idioms: reverse (<code>s[::-1]</code>), split and join, <code>isalnum()</code>, <code>lower()</code>, <code>ord()</code> / <code>chr()</code> in Python; <code>charAt</code>, <code>toCharArray</code>, <code>Character.isLetterOrDigit</code> in Java; <code>isalnum</code>, <code>tolower</code>, <code>s.substr</code> in C++.</p>`,
      },
      {
        h: 'The frequency array: your first string weapon',
        html: `<p>Many problems depend on <i>which characters appear how often</i>, not on their order. Count them once:</p>
        <pre>cnt = [0] * 26
for ch in s: cnt[ord(ch) - ord('a')] += 1</pre>
        <p>That is O(n) time and O(1) space (26 is a constant). For a general alphabet use a hash map (<code>dict</code>, <code>HashMap</code>, <code>unordered_map</code>).</p>
        <p><b>Anagram check</b> (two strings contain exactly the same letters with the same counts): if lengths differ the answer is no. Otherwise add +1 for each character of <code>s</code> and -1 for each character of <code>t</code>; they are anagrams iff every counter ends at 0. You can stop early the moment a counter goes negative: <code>t</code> uses a letter more often than <code>s</code> provides. Compare with sorting both strings (O(n log n)): the counter approach is linear.</p>
        <p>Worked trace for <code>s = "listen"</code>, <code>t = "silent"</code>: after counting s we have e:1 i:1 l:1 n:1 s:1 t:1. Reading t decrements s→0, i→0, l→0, e→0, n→0, t→0, never negative: anagram. For <code>"rat"</code> vs <code>"car"</code>, reading <code>c</code> makes cnt[c] = -1 immediately: not anagrams.</p>
        <p>The same pattern solves: first unique character, ransom note, valid anagram, group anagrams (use the count tuple or sorted string as a hash key), find all anagrams in a string (sliding window of counts), and minimum window substring.</p>`,
      },
      {
        h: 'Palindromes with two pointers',
        html: `<p>A palindrome reads the same forwards and backwards. Put one pointer <code>l</code> at the start and one pointer <code>r</code> at the end; compare <code>s[l]</code> and <code>s[r]</code>; if they differ the answer is no; otherwise move inward. When the pointers cross, every mirrored pair matched, so the string is a palindrome. O(n) time, O(1) space, and no reversed copy is needed.</p>
        <p>The classic LeetCode flavour ignores case and non-alphanumeric characters ("A man, a plan, a canal: Panama"). Do not build a cleaned copy: just <b>skip</b> junk with inner while loops (<code>while l &lt; r and not alnum(s[l]): l++</code>) and compare lowercase versions.</p>
        <p><b>Invariant:</b> before each comparison, all pairs outside <code>[l, r]</code> have already matched. Odd-length strings have a middle character that matches itself, so the loop condition is <code>l &lt; r</code>, not <code>l &lt;= r</code> (both work, but the latter does a pointless self-comparison).</p>
        <p><b>Variants.</b> <i>Valid Palindrome II</i> allows deleting one character: on the first mismatch, try skipping the left or the right character and check the rest. <i>Longest Palindromic Substring</i> expands around each of the 2n-1 centres (O(n²)); Manacher's algorithm makes it O(n).</p>`,
      },
      {
        h: 'Edge cases, common bugs, and spotting string problems',
        html: `<ul><li><b>Empty and one-character strings</b> are palindromes and anagrams of themselves. Make sure loops do not index out of range (<code>s[0]</code> on empty!).</li>
        <li><b>Off-by-one in substrings.</b> Python/Java <code>s[i:j]</code> / <code>substring(i, j)</code> excludes <code>j</code>. C++ <code>substr(pos, len)</code> takes a <i>length</i>.</li>
        <li><b>Case.</b> Convert once with <code>lower()</code> or compare <code>tolower</code> of both sides.</li>
        <li><b>Comparing with == in Java</b> compares references; use <code>.equals</code>.</li>
        <li><b>Mutating while iterating:</b> convert to a list / <code>char[]</code> first, then rebuild.</li>
        <li><b>Hidden O(n²):</b> repeated concatenation, repeated slicing inside loops, <code>s.find</code> called in a loop.</li></ul>
        <p><b>Recognise the pattern:</b> "same letters" → frequency count; "reads the same" → two pointers from both ends or centre expansion; "longest substring such that..." → sliding window; "substring appears" → KMP / rolling hash; "group by structure" → canonical key in a hash map. Solid fundamentals here make the harder string topics (sliding window on strings, tries, DP on strings) much easier.</p>`,
      },
    ],
    takeaways: [
      'A string is an array of characters, but usually immutable: build with a list / <code>StringBuilder</code>, never <code>+=</code> in a loop.',
      'Characters are numbers: <code>c - \'a\'</code> indexes a 26-slot frequency array.',
      'Anagram check = equal length and all counters return to zero: O(n) time, O(1) space for a fixed alphabet.',
      'Palindrome check = two pointers moving inward, skipping non-alphanumerics, comparing case-insensitively.',
      'Always clarify alphabet, case sensitivity and empty input.',
    ],

    pseudocode: [
      'procedure isAnagram(s, t)',
      '  if len(s) ≠ len(t): return false',
      '  cnt ← map from char to 0',
      '  for ch in s: cnt[ch] ← cnt[ch] + 1',
      '  for ch in t:',
      '    cnt[ch] ← cnt[ch] - 1',
      '    if cnt[ch] < 0: return false',
      '  return true',
    ],

    code: {
      python: `
def is_anagram(s, t):
    if len(s) != len(t):
        return False
    cnt = [0] * 26                       # lowercase letters only
    for ch in s:
        cnt[ord(ch) - ord('a')] += 1
    for ch in t:
        i = ord(ch) - ord('a')
        cnt[i] -= 1
        if cnt[i] < 0:                   # t uses ch more often than s
            return False
    return True

def is_palindrome(s):
    l, r = 0, len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum():
            l += 1
        while l < r and not s[r].isalnum():
            r -= 1
        if s[l].lower() != s[r].lower():
            return False
        l += 1
        r -= 1
    return True

assert is_anagram("listen", "silent")
assert not is_anagram("rat", "car")
assert is_palindrome("A man, a plan, a canal: Panama")
assert not is_palindrome("race a car")
assert is_palindrome("")
print("ok")
`,
      java: `
public class Strings {
    static boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] cnt = new int[26];                  // lowercase letters only
        for (char ch : s.toCharArray()) cnt[ch - 'a']++;
        for (char ch : t.toCharArray()) {
            if (--cnt[ch - 'a'] < 0) return false; // t has an extra ch
        }
        return true;
    }

    static boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;
        while (l < r) {
            while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
            while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
            l++; r--;
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println(isAnagram("listen", "silent"));                       // true
        System.out.println(isPalindrome("A man, a plan, a canal: Panama"));       // true
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

bool isAnagram(const string& s, const string& t) {
    if (s.size() != t.size()) return false;
    int cnt[26] = {0};                        // lowercase letters only
    for (char ch : s) cnt[ch - 'a']++;
    for (char ch : t) {
        if (--cnt[ch - 'a'] < 0) return false; // t has an extra ch
    }
    return true;
}

bool isPalindrome(const string& s) {
    int l = 0, r = (int)s.size() - 1;
    while (l < r) {
        while (l < r && !isalnum((unsigned char)s[l])) l++;
        while (l < r && !isalnum((unsigned char)s[r])) r--;
        if (tolower((unsigned char)s[l]) != tolower((unsigned char)s[r])) return false;
        l++; r--;
    }
    return true;
}

int main() {
    cout << isAnagram("listen", "silent") << "\\n";                   // 1
    cout << isPalindrome("A man, a plan, a canal: Panama") << "\\n";   // 1
}
`,
    },

    complexity: [
      { label: 'Anagram (count array)', time: 'O(n)', space: 'O(1)', note: 'fixed alphabet of 26 / 128; O(k) for k distinct chars with a map' },
      { label: 'Anagram (sort both)', time: 'O(n log n)', space: 'O(n)', note: 'simple but slower' },
      { label: 'Palindrome (two pointers)', time: 'O(n)', space: 'O(1)', note: 'no reversed copy' },
      { label: 'Repeated s += c', time: 'O(n²)', space: 'O(n)', note: 'each concatenation copies the string' },
    ],
    complexityNote: '<p>"O(1) space" for the count array holds because the alphabet size is a constant, independent of n. With arbitrary Unicode use a hash map: O(min(n, alphabet)).</p>',

    viz: [
      {
        title: 'Anagram check (frequency counts)',
        legend: { current: 'letter being counted', swap: 'count went down', error: 'count below 0: not anagrams', found: 'count back to 0' },
        inputs: [
          { name: 's', label: 'String s', type: 'string', default: 'listen' },
          { name: 't', label: 'String t', type: 'string', default: 'silent' },
        ],
        presets: [
          { label: 'Not anagrams', values: { s: 'rat', t: 'car' } },
          { label: 'Repeated letters', values: { s: 'aabbc', t: 'abcab' } },
          { label: 'Different length', values: { s: 'abc', t: 'abcd' } },
        ],
        random: () => {
          const w = ['listen', 'silent', 'enlist', 'google', 'gogole', 'stone', 'notes', 'apple', 'paple', 'bread', 'beard', 'cat', 'act', 'dog'];
          return { s: w[util.randInt(0, w.length - 1)], t: w[util.randInt(0, w.length - 1)] };
        },
        run: function* ({ s, t }) {
          if (s.length < 1 || t.length < 1 || s.length > 14 || t.length > 14) throw new Error('Use 1 to 14 characters in each string.');
          const S = s.split(''), T = t.split('');
          const cnt = {};
          const snap = () => { const o = {}; Object.keys(cnt).sort().forEach((k) => { o[k] = cnt[k]; }); return o; };
          const view = (si, ti, cst) => [
            { kind: 'array', label: 's', items: S, states: si >= 0 ? { [si]: 'current' } : {}, pointers: si >= 0 ? { i: si } : {} },
            { kind: 'array', label: 't', items: T, states: ti >= 0 ? { [ti]: 'current' } : {}, pointers: ti >= 0 ? { j: ti } : {} },
            { kind: 'kv', label: 'cnt (character → count)', data: snap(), states: cst || {}, keyLabel: 'char', valueLabel: 'count' },
          ];
          yield { line: 2, msg: `Check lengths: ${S.length} and ${T.length}.`, vars: { 'len(s)': S.length, 'len(t)': T.length }, views: view(-1, -1) };
          if (S.length !== T.length) {
            yield { line: 2, msg: '<b>Different lengths</b>, so not anagrams.', vars: { result: false }, views: view(-1, -1) };
            return;
          }
          yield { line: 3, msg: 'Start with an empty tally.', vars: {}, views: view(-1, -1) };
          for (let i = 0; i < S.length; i++) {
            const ch = S[i];
            cnt[ch] = (cnt[ch] || 0) + 1;
            yield { line: 4, msg: `Letter '${esc(ch)}' from s: its count goes up to ${cnt[ch]}.`, vars: { i, ch, count: cnt[ch] }, views: view(i, -1, { [ch]: 'current' }) };
          }
          for (let j = 0; j < T.length; j++) {
            const ch = T[j];
            cnt[ch] = (cnt[ch] || 0) - 1;
            yield { line: 6, msg: `Letter '${esc(ch)}' from t: its count goes down to ${cnt[ch]}.`, vars: { j, ch, count: cnt[ch] }, views: view(-1, j, { [ch]: cnt[ch] < 0 ? 'error' : 'swap' }) };
            if (cnt[ch] < 0) {
              yield { line: 7, msg: `Count below 0: t has more '${esc(ch)}' than s. <b>Not anagrams</b>.`, vars: { j, ch, result: false }, views: view(-1, j, { [ch]: 'error' }) };
              return;
            }
          }
          const done = {};
          Object.keys(cnt).forEach((k) => { done[k] = 'found'; });
          yield { line: 8, msg: 'Every count is back to 0. <b>They are anagrams</b>.', vars: { result: true }, views: view(-1, -1, done) };
        },
      },
      {
        title: 'Palindrome (two pointers)',
        legend: { dim: 'skipped (not a letter)', done: 'matched pair', found: 'pair matching now', error: 'mismatch' },
        inputs: [{ name: 's', label: 'String', type: 'string', default: 'A man, a plan, a canal: Panama' }],
        presets: [
          { label: 'Not a palindrome', values: { s: 'race a car' } },
          { label: 'Even length', values: { s: 'abccba' } },
          { label: 'Mismatch late', values: { s: 'abcdeba' } },
        ],
        random: () => {
          const w = ['level', 'radar', 'hello', 'noon', 'Was it a car or a cat I saw?', 'abca', 'No lemon, no melon', 'step on no pets', 'abc'];
          return { s: w[util.randInt(0, w.length - 1)] };
        },
        pseudocode: [
          'procedure isPalindrome(s)',
          '  l ← 0; r ← len(s) - 1',
          '  while l < r',
          '    while l < r and not alnum(s[l]): l ← l + 1',
          '    while l < r and not alnum(s[r]): r ← r - 1',
          '    if lower(s[l]) ≠ lower(s[r]): return false',
          '    l ← l + 1; r ← r - 1',
          '  return true',
        ],
        run: function* ({ s }) {
          if (s.length < 1 || s.length > 32) throw new Error('Use 1 to 32 characters.');
          const S = s.split('');
          const alnum = (c) => /[A-Za-z0-9]/.test(c);
          let l = 0, r = S.length - 1;
          const matched = {};
          const view = (st) => [{ kind: 'array', label: 's', items: S, states: Object.assign({}, matched, st || {}), pointers: { l, r } }];
          yield { line: 2, msg: `Put l at the start (0) and r at the end (${r}).`, vars: { l, r }, views: view() };
          while (l < r) {
            yield { line: 3, msg: `l is still left of r: check the next pair.`, vars: { l, r }, views: view() };
            while (l < r && !alnum(S[l])) {
              matched[l] = 'dim';
              yield { line: 4, msg: `'${esc(S[l])}' is not a letter or digit: skip it.`, vars: { l, r }, views: view({ [l]: 'dim' }) };
              l++;
            }
            while (l < r && !alnum(S[r])) {
              matched[r] = 'dim';
              yield { line: 5, msg: `'${esc(S[r])}' is not a letter or digit: skip it.`, vars: { l, r }, views: view({ [r]: 'dim' }) };
              r--;
            }
            const a = S[l].toLowerCase(), b = S[r].toLowerCase();
            if (a !== b) {
              yield { line: 6, msg: `'${esc(a)}' and '${esc(b)}' differ: <b>not a palindrome</b>.`, vars: { l, r, result: false }, views: view({ [l]: 'error', [r]: 'error' }) };
              return;
            }
            matched[l] = 'done'; matched[r] = 'done';
            yield { line: 6, msg: `'${esc(a)}' matches '${esc(b)}'.`, vars: { l, r }, views: view({ [l]: 'found', [r]: 'found' }) };
            l++; r--;
            yield { line: 7, msg: `Move both pointers inward.`, vars: { l, r }, views: view() };
          }
          yield { line: 8, msg: 'Pointers met: every pair matched. <b>It is a palindrome</b>.', vars: { result: true }, views: view() };
        },
      },
    ],

    quiz: [
      { q: 'In Python, what happens when you run <code>s = "abc"; s[0] = "x"</code>?', options: ['s becomes "xbc"', 'TypeError: strings are immutable', 's becomes "xabc"', 'Nothing, it silently ignores it'], answer: 1, explain: 'Python strings are immutable; to change a character you must build a new string (for example via a list and join).' },
      { q: 'You append n characters to a Java <code>String</code> one by one using <code>s = s + c</code>. What is the total cost, and what is the fix?', options: ['O(n), no fix needed', 'O(n log n), use sorting', 'O(n²), use StringBuilder', 'O(1), nothing to fix'], answer: 2, explain: 'Each concatenation copies the whole existing string, so the copies add up to 1 + 2 + ... + n = O(n²). StringBuilder appends in amortised O(1).' },
      { q: 'How large should a frequency array be to count lowercase English letters?', options: ['26', '27', '128', 'n, the string length'], answer: 0, explain: 'There are 26 lowercase letters, indexed by c - \'a\' in 0..25. The size depends on the alphabet, not on n.' },
      { q: 'What is the time and space complexity of the counter-based anagram check for lowercase letters?', options: ['O(n log n) time, O(n) space', 'O(n²) time, O(1) space', 'O(n) time, O(n) space', 'O(n) time, O(1) space'], answer: 3, explain: 'We scan each string once, and the counter array has fixed size 26, which does not grow with n.' },
      { q: 'Is <code>"race a car"</code> a palindrome under the "ignore case and non-alphanumerics" rule?', options: ['Yes', 'No: the cleaned string "raceacar" mismatches at e vs a', 'Yes, because it has odd length', 'It depends on the language'], answer: 1, explain: 'Cleaned string is "raceacar" (8 letters): comparing outer pairs gives r=r, a=a, c=c, then e vs a differs, so it is not a palindrome.' },
      { q: 'In C++, what is <code>\'e\' - \'a\'</code>?', options: ['0', '5', '4', '101'], answer: 2, explain: 'Characters are integers: a is offset 0, b 1, c 2, d 3, e 4. So \'e\' - \'a\' = 4.' },
      { q: 'Which is TRUE about string length in Java?', options: ['length() counts UTF-16 code units, so some emoji count as 2', 'length() always equals the number of visible characters', 'length() is O(n) because it scans the string', 'length() counts bytes in UTF-8'], answer: 0, explain: 'Java strings are UTF-16; characters outside the Basic Multilingual Plane use two chars (a surrogate pair). length() is O(1).' },
      { q: 'Which approach to <i>Group Anagrams</i> gives a correct grouping key?', options: ['The string length', 'The first character', 'The sum of character codes', 'The sorted string (or the 26-count tuple)'], answer: 3, explain: 'Anagrams share the same multiset of letters, so their sorted form or count vector is identical. Length, first character or sum of codes can collide for non-anagrams.' },
    ],

    problems: [
      { title: 'Valid Anagram', url: 'https://leetcode.com/problems/valid-anagram/', difficulty: 'Easy', note: 'Count array of size 26; try the Unicode follow-up with a hash map.' },
      { title: 'Valid Palindrome', url: 'https://leetcode.com/problems/valid-palindrome/', difficulty: 'Easy', note: 'Two pointers; skip non-alphanumerics instead of building a copy.' },
      { title: 'Ransom Note', url: 'https://leetcode.com/problems/ransom-note/', difficulty: 'Easy', note: 'Count the magazine letters, spend them for the note.' },
      { title: 'First Unique Character in a String', url: 'https://leetcode.com/problems/first-unique-character-in-a-string/', difficulty: 'Easy', note: 'Two passes: count, then find the first count of 1.' },
      { title: 'Valid Palindrome II', url: 'https://leetcode.com/problems/valid-palindrome-ii/', difficulty: 'Easy', note: 'On the first mismatch try skipping either side.' },
      { title: 'Group Anagrams', url: 'https://leetcode.com/problems/group-anagrams/', difficulty: 'Medium', note: 'Hash map keyed by the sorted string or count tuple.' },
      { title: 'Longest Palindromic Substring', url: 'https://leetcode.com/problems/longest-palindromic-substring/', difficulty: 'Medium', note: 'Expand around 2n-1 centres.' },
      { title: 'String to Integer (atoi)', url: 'https://leetcode.com/problems/string-to-integer-atoi/', difficulty: 'Medium', note: 'Pure edge-case discipline: whitespace, sign, overflow clamp.' },
    ],
  });

  // ------------------------------------------------------------------- MATRIX
  const mkMatrix = (R, C) => { const M = []; let k = 1; for (let r = 0; r < R; r++) { const row = []; for (let c = 0; c < C; c++) row.push(k++); M.push(row); } return M; };

  DSA.topic({
    id: 'matrix',
    title: 'Matrices & 2D Traversal',
    level: 'intermediate',
    minutes: 45,
    summary: 'Treat a grid as rows and columns with index arithmetic: row-major layout, spiral and diagonal traversal, in-place rotation via transpose + reverse.',
    tags: ['matrix', '2D array', 'spiral', 'rotation', 'simulation', 'diagonals'],
    prereqs: ['arrays-basics'],

    glance: {
      idea: 'A matrix is a <b>grid</b> read as <code>M[row][col]</code>. Spiral uses four shrinking walls; rotating 90° clockwise is <b>transpose</b> (flip across the diagonal), <b>then reverse each row</b>.',
      analogy: 'a chessboard: every square has a row and a column, and you can walk it in any pattern.',
      steps: [
        'Spiral: set <code>top, bottom, left, right</code> to the edges.',
        'Walk the top row left to right, then <code>top++</code>. Walk the right column down, then <code>right--</code>.',
        'If rows remain, walk the bottom row right to left, then <code>bottom--</code>. If columns remain, walk the left column up, then <code>left++</code>.',
        'Repeat while <code>top ≤ bottom</code> and <code>left ≤ right</code>.',
        'Rotate (square n×n): swap <code>M[i][j]</code> with <code>M[j][i]</code> for <code>j &gt; i</code>, then reverse every row. O(n²) time, O(1) space; spiral is O(R·C).',
      ],
      when: [
        'Words like "grid", "board", "image", "rotate", "spiral", "diagonal".',
        '"In place with O(1) memory" on a square matrix: transpose + reverse.',
        'Same diagonal: equal <code>r - c</code>. Same anti-diagonal: equal <code>r + c</code>.',
        'Rows and columns both sorted: staircase search from the top-right, O(R + C). Fully sorted row by row: binary search on flat index <code>r*C + c</code>.',
      ],
      gotchas: [
        'Row first, then column: <code>M[r][c]</code>, not <code>M[x][y]</code>.',
        'Spiral on a 1×n or n×1 matrix duplicates cells without the two <code>if</code> guards.',
        'Transpose inner loop starts at <code>i + 1</code>, or the swaps cancel out.',
        'Python <code>[[0]*C]*R</code> shares one row; use a list comprehension.',
      ],
    },
    story: [
      { title: 'A grid of numbers', html: `<p class="big">A matrix is a table: rows go down, columns go across.</p><div class="eg">     c0 c1 c2
r0 [  1  2  3 ]
r1 [  4  5  6 ]</div><p><code>M[1][2]</code> is <b>6</b>: row first, then column. Both start counting at 0.</p>` },
      { title: 'Visit every cell', html: `<p>Two loops, one inside the other, touch every cell.</p><div class="eg">for r in rows:
  for c in cols:
    look at M[r][c]</div><p>A 1,000 × 1,000 grid means about 1,000,000 steps: one per cell.</p>` },
      { title: 'Spiral: four walls', html: `<p>Walk around the edge, then move the walls in.</p><div class="eg">1 2 3      → top row:   1 2 3
4 5 6      ↓ right col: 6 9
7 8 9      ← bottom:    8 7
           ↑ left col:  4
           then the middle: 5</div><p>A "wall" is the outermost row or column not yet visited. Track <code>top, bottom, left, right</code> and move each wall in after using it.</p>` },
      { title: 'Spiral: the thin case', html: `<p>One row left over? After the top row, the bottom row is the <b>same cells</b>. Reading it again gives duplicates.</p><div class="eg">[1 2 3 4]  → want 1 2 3 4
not 1 2 3 4 3 2 1</div><p>So check <code>top ≤ bottom</code> and <code>left ≤ right</code> before the last two sides.</p>` },
      { title: 'Rotate in two easy moves', html: `<p>Rotate 90° clockwise = <b>transpose</b> (flip across the diagonal from top-left to bottom-right), then <b>reverse each row</b>.</p><div class="eg">1 2     1 3     3 1
3 4  →  2 4  →  4 2
     transpose  reverse rows</div><p>No extra grid needed. An n × n grid takes about n² swaps: 100 × 100 is about 10,000.</p>` },
      { title: 'Spot it and remember it', html: `<p>Cells on the same diagonal (top-left to bottom-right) have equal <code>r - c</code>: (0,0), (1,1), (2,2) all give 0. On the same anti-diagonal (top-right to bottom-left) <code>r + c</code> is equal.</p><p class="big">“Row first. Spiral = shrinking walls. Rotate = transpose + reverse.”</p><p>Press <b>Play</b> on both visualizers.</p>` },
    ],

    lesson: [
      {
        h: 'What a matrix is in memory',
        html: `<p>A matrix with <code>R</code> rows and <code>C</code> columns is an array of arrays: <code>M[r][c]</code>. Rows are numbered <code>0..R-1</code> top to bottom, columns <code>0..C-1</code> left to right. Note the convention: <b>row first, then column</b>, i.e. <code>M[y][x]</code> if you think in coordinates. Mixing this up is the single most common 2D bug.</p>
        <p>Memory is one-dimensional, so a rectangular matrix is typically stored <b>row-major</b>: row 0 first, then row 1, and so on. The element <code>M[r][c]</code> lives at flat index <code>r * C + c</code>, and a flat index <code>k</code> maps back to <code>(k / C, k % C)</code>. This matters for two reasons. First, it lets you flatten a 2D problem into 1D (binary search on a sorted matrix treats it as one sorted array of R·C items). Second, it explains <i>cache behaviour</i>: iterating row by row touches neighbouring memory and is fast, whereas iterating column by column jumps by C elements and can be several times slower on large matrices. In C++ and Java make the inner loop walk the column index.</p>
        <p>Creation pitfall in Python: <code>[[0] * C] * R</code> makes R references to the <i>same</i> row. Writing one cell changes the whole column. Use <code>[[0] * C for _ in range(R)]</code>. Also note a matrix may be jagged (rows of different length) in Java; always read <code>M[0].length</code> after checking the matrix is not empty.</p>`,
      },
      {
        h: 'Basic traversals and index patterns',
        html: `<p><b>Row by row</b>: <code>for r in 0..R-1: for c in 0..C-1</code>. <b>Column by column</b>: swap the loops. Total work is always <code>O(R·C)</code>, which is linear in the number of cells.</p>
        <p><b>Neighbours.</b> Grid problems (islands, flood fill, BFS on a maze) look at up to four neighbours. Use a direction table <code>dirs = [(1,0),(-1,0),(0,1),(0,-1)]</code> and a bounds check <code>0 &lt;= nr &lt; R and 0 &lt;= nc &lt; C</code> before accessing. Add the four diagonals for 8-way movement.</p>
        <p><b>Diagonals.</b> Two cells are on the same <i>main</i> diagonal (top-left to bottom-right) iff <code>r - c</code> is equal. They are on the same <i>anti-diagonal</i> (top-right to bottom-left) iff <code>r + c</code> is equal. An R×C matrix has <code>R + C - 1</code> of each. N-Queens, diagonal traverse, and "valid Sudoku/board" checks all use these keys.</p>
        <table><tr><th>Region</th><th>Condition</th></tr>
        <tr><td>main diagonal of a square matrix</td><td><code>r == c</code></td></tr>
        <tr><td>anti-diagonal of a square matrix</td><td><code>r + c == n - 1</code></td></tr>
        <tr><td>upper triangle (above diagonal)</td><td><code>c &gt; r</code></td></tr>
        <tr><td>border cells</td><td><code>r in {0, R-1}</code> or <code>c in {0, C-1}</code></td></tr></table>`,
      },
      {
        h: 'Spiral traversal: four shrinking boundaries',
        html: `<p>To walk a matrix in spiral order (right along the top, down the right side, left along the bottom, up the left side, then inward), keep four boundaries <code>top, bottom, left, right</code> and shrink each as its side is consumed.</p>
        <pre>while top &lt;= bottom and left &lt;= right:
    for c in left..right:   take M[top][c];    top += 1
    for r in top..bottom:   take M[r][right];  right -= 1
    if top &lt;= bottom:
        for c in right..left (backwards): take M[bottom][c];  bottom -= 1
    if left &lt;= right:
        for r in bottom..top (backwards): take M[r][left];    left += 1</pre>
        <p><b>Why the two <code>if</code> guards?</b> After taking the top row and the right column, the remaining region may have collapsed to a single row or single column. Without the guards you would traverse it a second time backwards and produce duplicates. Test the algorithm on a 1×4 row and a 4×1 column: they are the classic failures.</p>
        <p><b>Worked example</b> on <code>[[1,2,3],[4,5,6],[7,8,9]]</code>: top row gives 1 2 3, right column gives 6 9, bottom row backwards gives 8 7, left column upwards gives 4, then the single centre 5 comes from the next loop's top row. Result <code>1 2 3 6 9 8 7 4 5</code>. Total cost O(R·C) time; O(1) extra space besides the output.</p>
        <p>Related: Spiral Matrix II (fill 1..n² in spiral order) is the same loop writing instead of reading. An alternative implementation walks with a direction vector and turns right when the next cell is out of bounds or visited.</p>`,
      },
      {
        h: 'Rotating in place: transpose, then reverse',
        html: `<p>Rotating an n×n image 90° clockwise looks like it needs four-way cycles of cells. The cleaner trick is to compose two simple reflections:</p>
        <div class="callout"><b>Rotate 90° clockwise = transpose, then reverse every row.</b></div>
        <ol><li><b>Transpose</b> (reflect across the main diagonal): swap <code>M[i][j]</code> with <code>M[j][i]</code> for all <code>j &gt; i</code>. Only the upper triangle is visited; swapping every pair would undo itself.</li>
        <li><b>Reverse each row</b>: two pointers per row swapping <code>M[i][l]</code> with <code>M[i][r]</code>.</li></ol>
        <p>Example <code>[[1,2],[3,4]]</code>: transpose gives <code>[[1,3],[2,4]]</code>, reversing rows gives <code>[[3,1],[4,2]]</code>, which is the original rotated clockwise (the first column, read bottom-to-top, 3 1, becomes the first row).</p>
        <table><tr><th>Goal</th><th>Recipe</th></tr>
        <tr><td>90° clockwise</td><td>transpose, then reverse each row</td></tr>
        <tr><td>90° counter-clockwise</td><td>transpose, then reverse the order of rows (or reverse each row, then transpose)</td></tr>
        <tr><td>180°</td><td>reverse the order of rows and reverse each row</td></tr>
        <tr><td>horizontal mirror</td><td>reverse each row</td></tr></table>
        <p>It is O(n²) time and O(1) extra space, since it works in place. If you may use extra memory, <code>rotated[c][R-1-r] = M[r][c]</code> does it in one pass. For non-square R×C matrices rotation produces a C×R matrix, so it cannot be done in place by this method.</p>`,
      },
      {
        h: 'Other classic matrix patterns',
        html: `<ul><li><b>Set Matrix Zeroes:</b> use the first row and column as flags to stay in O(1) extra space, with a separate flag for the first row/column themselves.</li>
        <li><b>Search a sorted matrix (rows and columns ascending):</b> the <i>staircase</i> search starts at the top-right corner: if the value is too big move left, if too small move down. At most R + C steps. If the matrix is fully sorted in row-major order, binary search over flat indices gives O(log(R·C)).</li>
        <li><b>Diagonal traverse:</b> group cells by <code>r + c</code>, alternating direction.</li>
        <li><b>Prefix sums in 2D:</b> <code>P[r][c]</code> = sum of the rectangle from (0,0) to (r-1,c-1); then any sub-rectangle sum is four lookups (inclusion-exclusion).</li>
        <li><b>Game of Life, Valid Sudoku, N-Queens:</b> simulation and constraint checks with row/column/diagonal keys.</li>
        <li><b>Grid graphs:</b> BFS/DFS flood fill, number of islands, shortest path in a maze, and grid DP (unique paths, minimum path sum) all build on neighbour iteration.</li></ul>`,
      },
      {
        h: 'Edge cases, bugs and how to recognise matrix problems',
        html: `<ul><li><b>Empty matrix</b> or empty first row: check <code>R == 0 or C == 0</code> before touching <code>M[0]</code>.</li>
        <li><b>Non-square</b> inputs: do not assume <code>R == C</code>. Spiral works for any R×C; in-place rotation needs a square.</li>
        <li><b>1×n and n×1</b> shapes break spiral loops without guards.</li>
        <li><b>Swapping both (i,j) and (j,i)</b> in a transpose loop over all j cancels itself out. Start the inner loop at <code>i + 1</code>.</li>
        <li><b>Mutating while scanning</b> (zeroing rows while still reading the original zeros) corrupts the result; record first, apply second.</li>
        <li><b>Direction arrays</b> and bounds checks: check bounds <i>before</i> indexing, and mark visited to avoid infinite loops.</li></ul>
        <p><b>Interview cues:</b> "image", "board", "grid", "rotate", "spiral", "diagonal", "in place with O(1) memory". Draw a 3×3 (or 4×4) example, write down where each cell goes (for rotation: <code>(r, c) → (c, n-1-r)</code>), and derive the loops from the picture rather than from memory. Use the visualizer tabs to watch the boundaries shrink and the transpose/reverse pipeline.</p>`,
      },
    ],
    takeaways: [
      '<code>M[r][c]</code>: row first. Row-major flat index is <code>r * C + c</code>.',
      'Same diagonal: equal <code>r - c</code>; same anti-diagonal: equal <code>r + c</code>.',
      'Spiral = four shrinking boundaries, with guards after the first two sides to avoid duplicates on thin matrices.',
      'Rotate 90° clockwise in place = transpose (upper triangle only) then reverse each row.',
      'Every full traversal is O(R·C); use direction arrays and bounds checks for neighbours.',
    ],

    pseudocode: [
      'procedure spiral(M)               // R rows, C cols',
      '  top ← 0; bottom ← R-1; left ← 0; right ← C-1',
      '  while top ≤ bottom and left ≤ right',
      '    for c ← left to right: out.add(M[top][c]); then top ← top+1',
      '    for r ← top to bottom: out.add(M[r][right]); then right ← right-1',
      '    if top ≤ bottom: for c ← right down to left: out.add(M[bottom][c]); bottom ← bottom-1',
      '    if left ≤ right: for r ← bottom down to top: out.add(M[r][left]); left ← left+1',
      '  return out',
    ],

    code: {
      python: `
def spiral(m):
    if not m or not m[0]:
        return []
    out = []
    top, bottom, left, right = 0, len(m) - 1, 0, len(m[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):          # left -> right
            out.append(m[top][c])
        top += 1
        for r in range(top, bottom + 1):          # top -> bottom
            out.append(m[r][right])
        right -= 1
        if top <= bottom:                          # still a bottom row?
            for c in range(right, left - 1, -1):  # right -> left
                out.append(m[bottom][c])
            bottom -= 1
        if left <= right:                          # still a left column?
            for r in range(bottom, top - 1, -1):  # bottom -> top
                out.append(m[r][left])
            left += 1
    return out

def rotate_clockwise(m):
    n = len(m)
    for i in range(n):                    # transpose (upper triangle only)
        for j in range(i + 1, n):
            m[i][j], m[j][i] = m[j][i], m[i][j]
    for row in m:                         # reverse each row
        row.reverse()
    return m

assert spiral([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == [1, 2, 3, 6, 9, 8, 7, 4, 5]
assert spiral([[1, 2, 3, 4]]) == [1, 2, 3, 4]
assert spiral([[1], [2], [3]]) == [1, 2, 3]
assert rotate_clockwise([[1, 2], [3, 4]]) == [[3, 1], [4, 2]]
print("ok")
`,
      java: `
import java.util.*;

public class MatrixOps {
    static List<Integer> spiral(int[][] m) {
        List<Integer> out = new ArrayList<>();
        if (m.length == 0 || m[0].length == 0) return out;
        int top = 0, bottom = m.length - 1, left = 0, right = m[0].length - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) out.add(m[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) out.add(m[r][right]);
            right--;
            if (top <= bottom) {
                for (int c = right; c >= left; c--) out.add(m[bottom][c]);
                bottom--;
            }
            if (left <= right) {
                for (int r = bottom; r >= top; r--) out.add(m[r][left]);
                left++;
            }
        }
        return out;
    }

    static void rotateClockwise(int[][] m) {
        int n = m.length;
        for (int i = 0; i < n; i++)                // transpose
            for (int j = i + 1; j < n; j++) {
                int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t;
            }
        for (int[] row : m)                         // reverse each row
            for (int l = 0, r = n - 1; l < r; l++, r--) {
                int t = row[l]; row[l] = row[r]; row[r] = t;
            }
    }

    public static void main(String[] args) {
        System.out.println(spiral(new int[][]{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}})); // [1, 2, 3, 6, 9, 8, 7, 4, 5]
        int[][] m = {{1, 2}, {3, 4}};
        rotateClockwise(m);
        System.out.println(Arrays.deepToString(m)); // [[3, 1], [4, 2]]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

vector<int> spiral(const vector<vector<int>>& m) {
    vector<int> out;
    if (m.empty() || m[0].empty()) return out;
    int top = 0, bottom = (int)m.size() - 1, left = 0, right = (int)m[0].size() - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) out.push_back(m[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) out.push_back(m[r][right]);
        right--;
        if (top <= bottom) {
            for (int c = right; c >= left; c--) out.push_back(m[bottom][c]);
            bottom--;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; r--) out.push_back(m[r][left]);
            left++;
        }
    }
    return out;
}

void rotateClockwise(vector<vector<int>>& m) {
    int n = m.size();
    for (int i = 0; i < n; i++)                  // transpose
        for (int j = i + 1; j < n; j++) swap(m[i][j], m[j][i]);
    for (auto& row : m) reverse(row.begin(), row.end());  // reverse each row
}

int main() {
    vector<vector<int>> a = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
    for (int x : spiral(a)) cout << x << " ";   // 1 2 3 6 9 8 7 4 5
    cout << "\\n";
    vector<vector<int>> b = {{1, 2}, {3, 4}};
    rotateClockwise(b);                          // {{3,1},{4,2}}
    cout << b[0][0] << b[0][1] << b[1][0] << b[1][1] << "\\n"; // 3142
}
`,
    },

    complexity: [
      { label: 'Full traversal', time: 'O(R·C)', space: 'O(1)', note: 'each cell visited once' },
      { label: 'Spiral order', time: 'O(R·C)', space: 'O(1)', note: 'plus O(R·C) for the output list' },
      { label: 'Rotate in place (square)', time: 'O(n²)', space: 'O(1)', note: 'transpose + reverse rows' },
      { label: 'Staircase search (sorted rows & cols)', time: 'O(R + C)', space: 'O(1)', note: 'start at the top-right corner' },
    ],
    complexityNote: '<p>The input has R·C cells, so any algorithm that must look at every cell is optimal at O(R·C). Row-by-row access is cache-friendly; column-by-column access is not.</p>',

    viz: [
      {
        title: 'Spiral traversal',
        legend: { current: 'cell being taken now', visited: 'already taken', done: 'all taken' },
        inputs: [
          { name: 'rows', label: 'Rows (1 to 7)', type: 'number', default: '4' },
          { name: 'cols', label: 'Columns (1 to 7)', type: 'number', default: '4' },
        ],
        presets: [
          { label: '3 × 3', values: { rows: '3', cols: '3' } },
          { label: 'Single row 1 × 5', values: { rows: '1', cols: '5' } },
          { label: 'Single column 5 × 1', values: { rows: '5', cols: '1' } },
          { label: '3 × 5', values: { rows: '3', cols: '5' } },
        ],
        random: () => ({ rows: String(util.randInt(1, 6)), cols: String(util.randInt(1, 6)) }),
        run: function* ({ rows, cols }) {
          const R = Math.round(rows), C = Math.round(cols);
          if (!(R >= 1 && R <= 7 && C >= 1 && C <= 7)) throw new Error('Rows and columns must be between 1 and 7.');
          const M = mkMatrix(R, C);
          const out = [];
          const seen = {};
          let top = 0, bottom = R - 1, left = 0, right = C - 1;
          const view = (cur) => {
            const st = Object.assign({}, seen);
            if (cur) st[cur] = 'current';
            return [
              { kind: 'grid', label: 'Matrix (cell value = row-major number)', cells: M, states: st, rowLabels: M.map((_, i) => 'r' + i), colLabels: M[0].map((_, i) => 'c' + i) },
              { kind: 'text', html: `<b>Output so far:</b> ${out.length ? out.join(', ') : '(empty)'}<br><b>Boundaries:</b> top=${top}, bottom=${bottom}, left=${left}, right=${right}` },
            ];
          };
          const take = (r, c) => { out.push(M[r][c]); seen[r + ',' + c] = 'visited'; };
          yield { line: 2, msg: `Set four walls around the whole grid.`, vars: { top, bottom, left, right }, views: view() };
          while (top <= bottom && left <= right) {
            yield { line: 3, msg: `Cells remain inside the walls. Start a new ring.`, vars: { top, bottom, left, right }, views: view() };
            for (let c = left; c <= right; c++) {
              take(top, c);
              yield { line: 4, msg: `Top row, going right: take ${M[top][c]}.`, vars: { top, bottom, left, right, r: top, c }, views: view(top + ',' + c) };
            }
            top++;
            yield { line: 4, msg: `Top row done: move the top wall down.`, vars: { top, bottom, left, right }, views: view() };
            for (let r = top; r <= bottom; r++) {
              take(r, right);
              yield { line: 5, msg: `Right column, going down: take ${M[r][right]}.`, vars: { top, bottom, left, right, r, c: right }, views: view(r + ',' + right) };
            }
            right--;
            yield { line: 5, msg: `Right column done: move the right wall left.`, vars: { top, bottom, left, right }, views: view() };
            if (top <= bottom) {
              for (let c = right; c >= left; c--) {
                take(bottom, c);
                yield { line: 6, msg: `Bottom row, going left: take ${M[bottom][c]}.`, vars: { top, bottom, left, right, r: bottom, c }, views: view(bottom + ',' + c) };
              }
              bottom--;
              yield { line: 6, msg: `Bottom row done: move the bottom wall up.`, vars: { top, bottom, left, right }, views: view() };
            } else {
              yield { line: 6, msg: `No bottom row left. Skip it to avoid duplicates.`, vars: { top, bottom, left, right }, views: view() };
            }
            if (left <= right) {
              for (let r = bottom; r >= top; r--) {
                take(r, left);
                yield { line: 7, msg: `Left column, going up: take ${M[r][left]}.`, vars: { top, bottom, left, right, r, c: left }, views: view(r + ',' + left) };
              }
              left++;
              yield { line: 7, msg: `Left column done: move the left wall right.`, vars: { top, bottom, left, right }, views: view() };
            } else {
              yield { line: 7, msg: `No left column left. Skip it to avoid duplicates.`, vars: { top, bottom, left, right }, views: view() };
            }
          }
          const st = {};
          for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) st[r + ',' + c] = 'done';
          yield { line: 8, msg: `Walls crossed: all ${R * C} cells taken once. Order: ${out.join(', ')}.`, vars: { count: out.length }, views: [{ kind: 'grid', label: 'Matrix', cells: M, states: st }, { kind: 'text', html: `<b>Result:</b> ${out.join(', ')}` }] };
        },
      },
      {
        title: 'Rotate 90° clockwise (transpose + reverse)',
        legend: { compare: 'pair about to swap', swap: 'just swapped', dim: 'on the diagonal, stays', done: 'row finished' },
        inputs: [{ name: 'n', label: 'Size n (2 to 6)', type: 'number', default: '4' }],
        presets: [
          { label: '3 × 3', values: { n: '3' } },
          { label: '5 × 5', values: { n: '5' } },
        ],
        random: () => ({ n: String(util.randInt(2, 6)) }),
        pseudocode: [
          'procedure rotate90(M)          // n × n, clockwise, in place',
          '  for i ← 0 to n-1',
          '    for j ← i+1 to n-1',
          '      swap M[i][j] and M[j][i]     // transpose',
          '  for i ← 0 to n-1               // now reverse every row',
          '    l ← 0; r ← n-1',
          '    while l < r',
          '      swap M[i][l] and M[i][r]; l ← l+1; r ← r-1',
        ],
        run: function* ({ n }) {
          const N = Math.round(n);
          if (!(N >= 2 && N <= 6)) throw new Error('n must be between 2 and 6.');
          const M = mkMatrix(N, N);
          const labels = M.map((_, i) => String(i));
          const view = (st, label) => [{ kind: 'grid', label, cells: M, states: st || {}, rowLabels: labels, colLabels: labels }];
          yield { line: 1, msg: 'Start. Plan: 1) transpose, 2) reverse each row.', vars: { n: N }, views: view({}, 'Original') };
          const finished = {};
          for (let i = 0; i < N; i++) {
            for (let j = i + 1; j < N; j++) {
              yield { line: 4, msg: `Mirror pair across the diagonal: ${M[i][j]} and ${M[j][i]}. Swap them.`, vars: { i, j }, views: view(Object.assign({}, finished, { [i + ',' + j]: 'compare', [j + ',' + i]: 'compare' }), 'Transposing') };
              const t = M[i][j]; M[i][j] = M[j][i]; M[j][i] = t;
              yield { line: 4, msg: `Swapped: now ${M[i][j]} and ${M[j][i]}.`, vars: { i, j }, views: view(Object.assign({}, finished, { [i + ',' + j]: 'swap', [j + ',' + i]: 'swap' }), 'Transposing') };
            }
            finished[i + ',' + i] = 'dim';
          }
          yield { line: 5, msg: 'Transpose done: rows became columns. Now reverse each row.', vars: {}, views: view({}, 'Transposed') };
          const done = {};
          for (let i = 0; i < N; i++) {
            let l = 0, r = N - 1;
            while (l < r) {
              yield { line: 8, msg: `Row ${i}: swap the ends, ${M[i][l]} and ${M[i][r]}.`, vars: { i, l, r }, views: view(Object.assign({}, done, { [i + ',' + l]: 'compare', [i + ',' + r]: 'compare' }), 'Reversing rows') };
              const t = M[i][l]; M[i][l] = M[i][r]; M[i][r] = t;
              yield { line: 8, msg: `Row ${i} is now ${M[i].join(', ')}.`, vars: { i, l, r }, views: view(Object.assign({}, done, { [i + ',' + l]: 'swap', [i + ',' + r]: 'swap' }), 'Reversing rows') };
              l++; r--;
            }
            for (let c = 0; c < N; c++) done[i + ',' + c] = 'done';
            yield { line: 5, msg: `Row ${i} reversed.`, vars: { i }, views: view(done, 'Reversing rows') };
          }
          yield { line: 8, msg: 'Done. The old left column, read bottom to top, is now the top row.', vars: {}, views: view(done, 'Rotated') };
        },
      },
    ],

    quiz: [
      { q: 'In a row-major layout of an R × C matrix, where is <code>M[i][j]</code> in the flat array?', options: ['j * R + i', 'i * C + j', 'i * R + j', 'i + j'], answer: 1, explain: 'Each row has C elements, so row i starts at i * C and column j is offset j within it.' },
      { q: 'Which pair of steps rotates a square matrix 90° clockwise in place?', options: ['Reverse each row, then reverse each column', 'Transpose, then reverse the order of the rows', 'Transpose, then reverse each row', 'Swap rows with columns twice'], answer: 2, explain: 'Transpose then reverse every row is the clockwise rotation. Transpose then reversing the order of rows is counter-clockwise.' },
      { q: 'What is the spiral order of <code>[[1,2,3],[4,5,6],[7,8,9]]</code>?', options: ['1 2 3 6 9 8 7 4 5', '1 4 7 8 9 6 3 2 5', '1 2 3 4 5 6 7 8 9', '1 2 3 6 5 4 7 8 9'], answer: 0, explain: 'Right along the top (1 2 3), down the right side (6 9), left along the bottom (8 7), up the left side (4), then the centre 5.' },
      { q: 'Which cells of a matrix lie on the same anti-diagonal (top-right to bottom-left)?', options: ['Equal r - c', 'Equal r', 'Equal c', 'Equal r + c'], answer: 3, explain: 'Moving down one row and left one column keeps r + c constant. Equal r - c identifies main diagonals.' },
      { q: 'How many diagonals (top-left to bottom-right) does a 4 × 6 matrix have?', options: ['10', '9', '24', '6'], answer: 1, explain: 'R + C - 1 = 4 + 6 - 1 = 9, indexed by c - r from -3 to 5.' },
      { q: 'A matrix has rows sorted left to right and columns sorted top to bottom. What is the best simple search for a target?', options: ['Linear scan of every cell O(R·C)', 'Sort the matrix first', 'Binary search on only the first row', 'Staircase from the top-right: O(R + C)'], answer: 3, explain: 'At the top-right, a value too large means the whole column below is too large, so move left; too small means the row to the left is too small, so move down. Each step removes a row or column.' },
      { q: 'Why do spiral loops need <code>if top &lt;= bottom</code> and <code>if left &lt;= right</code> checks before the last two sides?', options: ['To prevent revisiting a single remaining row or column, which would create duplicates', 'To handle negative numbers', 'To speed up the loop', 'They are optional style guards'], answer: 0, explain: 'After the top row and right column are consumed, a 1-row or 1-column remainder would otherwise be traversed again backwards, giving duplicate values on shapes like 1×4 or 4×1.' },
      { q: 'What is the time complexity of rotating an n × n matrix in place by transpose + reverse rows?', options: ['O(n)', 'O(n log n)', 'O(n³)', 'O(n²)'], answer: 3, explain: 'Transpose touches about n²/2 pairs and reversing rows touches about n²/2 pairs: O(n²) total with O(1) extra space.' },
    ],

    problems: [
      { title: 'Transpose Matrix', url: 'https://leetcode.com/problems/transpose-matrix/', difficulty: 'Easy', note: 'Warm-up for non-square matrices: result has shape C x R.' },
      { title: 'Spiral Matrix', url: 'https://leetcode.com/problems/spiral-matrix/', difficulty: 'Medium', note: 'Four boundaries with guards; test 1 x n and n x 1.' },
      { title: 'Rotate Image', url: 'https://leetcode.com/problems/rotate-image/', difficulty: 'Medium', note: 'Transpose then reverse each row.' },
      { title: 'Set Matrix Zeroes', url: 'https://leetcode.com/problems/set-matrix-zeroes/', difficulty: 'Medium', note: 'Use the first row and column as flags for O(1) space.' },
      { title: 'Search a 2D Matrix', url: 'https://leetcode.com/problems/search-a-2d-matrix/', difficulty: 'Medium', note: 'Binary search on flat index i = mid / C, j = mid % C.' },
      { title: 'Search a 2D Matrix II', url: 'https://leetcode.com/problems/search-a-2d-matrix-ii/', difficulty: 'Medium', note: 'Staircase search from the top-right.' },
      { title: 'Diagonal Traverse', url: 'https://leetcode.com/problems/diagonal-traverse/', difficulty: 'Medium', note: 'Group by r + c and alternate direction.' },
      { title: 'Spiral Matrix II', url: 'https://leetcode.com/problems/spiral-matrix-ii/', difficulty: 'Medium', note: 'Same boundaries, but fill 1..n^2 instead of reading.' },
    ],
  });
})();
