// Unit: dp-c  (dp-subsequences, dp-stocks)
(function () {
  const { util } = DSA;
  const NEG = -1e9;
  const showN = (v) => (v < -1e8 ? '-∞' : String(v));
  const TF = (v) => (v === null ? '' : v ? 'T' : 'F');

  // ---------------------------------------------------------------------------
  // 1) Subset sum & partition
  // ---------------------------------------------------------------------------
  DSA.topic({
    id: 'dp-subsequences',
    title: 'DP on Subsets: Subset Sum & Partition',
    level: 'intermediate',
    minutes: 50,
    summary: 'Decide whether some subset of numbers hits an exact target by tabulating reachable sums, then reuse the same table for partition, counting and signed-sum problems.',
    tags: ['dp', 'subset sum', 'partition', 'knapsack family', 'boolean dp'],
    prereqs: ['knapsack', 'dp-1d'],

    glance: {
      idea: 'Ask "can some <b>subset</b> of these numbers add up to exactly T?" Build a true/false table of reachable sums, one item at a time: a sum is reachable if it was reachable before this item, or <code>sum - item</code> was.',
      analogy: 'a shopper with a fixed budget checking, one product at a time, which exact totals they could spend.',
      steps: [
        'Make <code>dp[0..T]</code> all false, then set <code>dp[0] = true</code> (the empty subset adds to 0).',
        'For each number <code>x</code>: loop <code>s</code> from <b>T down to x</b>.',
        'If <code>dp[s-x]</code> is true, set <code>dp[s] = true</code>.',
        'The answer is <code>dp[T]</code>. Time <code>O(n·T)</code>, space <code>O(T)</code>.',
        'Partition into two equal halves: if the total is odd say no, else run this with T = total / 2.',
      ],
      when: [
        '"Is there a subset with sum exactly K?" with small positive numbers.',
        '"Split into two groups with equal (or closest) sums": partition, Last Stone Weight II.',
        '"Count the ways to reach a sum" or "+/- signs to hit a target": swap OR for +.',
        'Each item may be used <b>once</b> (0/1 choice).',
      ],
      gotchas: [
        'Loop <code>s</code> downward, or one item gets reused (that solves the unbounded version).',
        'Odd total means partition is impossible; check it first.',
        'Cost is <code>n x T</code>, so it only works when T is small (a value, not a size).',
        'Counting version needs <code>cnt[0] = 1</code> and <code>+=</code>, not OR.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Can some of these numbers add up to exactly the <b>target</b> T?</p><div class="eg">numbers: 3, 4, 5     target T: 9
3 + 4 = 7 no    4 + 5 = 9 yes</div><p>Each number is either <b>taken</b> or <b>left out</b>. A <dfn title="any choice of some (or none, or all) of the numbers">subset</dfn> is one such choice.</p>` },
      { title: 'Why not try everything?', html: `<p>With n numbers there are 2<sup>n</sup> subsets. For 40 numbers that is over a trillion checks.</p><p>Key insight: we do not need <i>which</i> subset, only which <b>totals</b> are possible. There are only T+1 totals to track.</p>` },
      { title: 'The reachable-sums list', html: `<p>Keep a list: for each total 0..T, is it reachable yet? Start: only 0 is (take nothing).</p><div class="eg">numbers 2, 3
start      : 0
after 2    : 0 2
after 3    : 0 2 3 5</div><p>Adding an item <b>x</b> turns every reachable total <code>s</code> into a new reachable <code>s + x</code>.</p>` },
      { title: 'The one rule', html: `<p class="big">dp[s] becomes true if dp[s - x] is true.</p><p><code>dp[s]</code> is a true/false note: "can I make total s?" <code>x</code> is the number being added. "If I could already make <code>s - x</code>, then adding <code>x</code> makes <code>s</code>."</p><div class="eg">x = 3, s = 5: is 5 - 3 = 2 reachable? yes → 5 is reachable</div>` },
      { title: 'The tricky part: loop backwards', html: `<p>Each number may be used <b>once</b>. If you fill small totals first, a total you just made with <code>x</code> gets <code>x</code> added again.</p><div class="eg">x = 3, going up: dp[3] set, then dp[6] sees dp[3] → 3 used twice!</div><p>Loop <code>s</code> from T <b>down</b> to x and each item counts once.</p>` },
      { title: 'Partition and cost', html: `<p><b>Split into two equal halves?</b> If the total is odd, impossible. Otherwise ask for a subset summing to <b>total / 2</b>; the rest is the other half.</p><p><b>Cost:</b> n items x T totals. 100 items and T = 1,000 is about 100,000 steps.</p>` },
      { title: 'Try it', html: `<p>Press Play on the first tab and watch reachable cells light up. Then open the <b>Partition</b> tab, pick the <b>Forward bug</b> preset and watch a number get reused.</p>` },
    ],

    lesson: [
      {
        h: 'The question and why brute force dies',
        html: `<p><b>Subset Sum</b>: given positive integers <code>A[1..n]</code> and a target <code>T</code>, is there a subset whose elements add up to exactly <code>T</code>?
        Each element has two choices (take it or leave it), so there are <code>2<sup>n</sup></code> subsets. At <code>n = 40</code> that is a trillion; no loop survives that.</p>
        <p>The saving grace: <b>many different subsets produce the same sum</b>. Taking <code>{1, 4}</code> and taking <code>{2, 3}</code> both give 5, and from then on the two partial choices are interchangeable. We do not need to remember <i>which</i> items we took, only <i>which sums are reachable</i>. That is overlapping subproblems, which is the signal for DP.</p>
        <div class="callout">Subset Sum is the <b>boolean cousin of 0/1 Knapsack</b>. In knapsack each item has a weight and a value and we maximise value. Here weight = value = the number itself and we only ask "can the capacity be filled <i>exactly</i>?" If you understood knapsack, you already know this topic.</div>`,
      },
      {
        h: 'State, transition, base case',
        html: `<p><b>State.</b> <code>dp[i][s]</code> = <i>true</i> if some subset of the <b>first i items</b> sums to exactly <code>s</code>.</p>
        <p><b>Transition.</b> Look at item <code>i</code> with value <code>x = A[i]</code>. Either the subset does not use it, or it does:</p>
        <ul>
          <li><b>skip</b>: <code>dp[i-1][s]</code> (the first i-1 items already reach s);</li>
          <li><b>take</b>: <code>dp[i-1][s-x]</code> if <code>s ≥ x</code> (the first i-1 items reach s-x, then add x).</li>
        </ul>
        <p><code>dp[i][s] = dp[i-1][s] OR (s ≥ x AND dp[i-1][s-x])</code>.</p>
        <p><b>Base.</b> <code>dp[i][0] = true</code> for every i (the empty subset sums to 0) and <code>dp[0][s] = false</code> for <code>s &gt; 0</code> (no items, no positive sum). The answer is <code>dp[n][T]</code>.</p>
        <p><b>Why correct (invariant).</b> After finishing row i, row i is exactly the set of sums reachable with items 1..i. Induction: any subset of items 1..i either excludes item i (so its sum is in row i-1) or includes it (so removing it gives a subset of 1..i-1 with sum s-x, which is in row i-1). The recurrence covers both cases and nothing else.</p>`,
      },
      {
        h: 'Worked example: A = [3, 4, 5], T = 7',
        html: `<p>Rows are "items considered so far", columns are sums 0..7. <code>T</code> = reachable.</p>
        <table>
          <tr><th>after</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr>
          <tr><td>no items</td><td>T</td><td>F</td><td>F</td><td>F</td><td>F</td><td>F</td><td>F</td><td>F</td></tr>
          <tr><td>+3</td><td>T</td><td>F</td><td>F</td><td>T</td><td>F</td><td>F</td><td>F</td><td>F</td></tr>
          <tr><td>+4</td><td>T</td><td>F</td><td>F</td><td>T</td><td>T</td><td>F</td><td>F</td><td>T</td></tr>
          <tr><td>+5</td><td>T</td><td>F</td><td>F</td><td>T</td><td>T</td><td>T</td><td>F</td><td>T</td></tr>
        </table>
        <p>Row "+4": sum 7 = skip? <code>dp[+3][7]</code> is F; take? <code>dp[+3][7-4=3]</code> is T, so 7 is reachable as 3+4. Sum 6 is never reachable (3+3 would need the 3 twice, which 0/1 forbids).</p>
        <p><b>Reconstruction.</b> Start at <code>(n, T)</code>. If <code>dp[i-1][s]</code> is true, item i was not needed: go up. Otherwise item i <i>must</i> have been taken: record it and move to <code>(i-1, s-A[i])</code>. Here: (3,7) is T above, go up; (2,7): above is F, so take 4, go to (1,3); (1,3): above F, take 3. Subset <code>{3, 4}</code>.</p>`,
      },
      {
        h: 'Space optimisation: one row, loop downward',
        html: `<p>Row i depends only on row i-1, so one array <code>dp[0..T]</code> is enough. For each item <code>x</code> do:</p>
        <pre>for s from T down to x:
    dp[s] = dp[s] or dp[s - x]</pre>
        <p><b>The direction matters.</b> Going downward, when we read <code>dp[s-x]</code> it has not yet been updated for this item, so it still means "reachable without x" which is exactly row i-1. Going upward, <code>dp[s-x]</code> may already include x, so x gets used twice. That silently turns 0/1 Subset Sum into the <i>unbounded</i> version (the coin-change flavour). The second visualizer lets you flip the direction and watch it go wrong.</p>
        <p>The cost of the compression: you can no longer reconstruct the chosen items from the table. If you need them, keep the 2D table (or a parent array).</p>
        <p><b>Bitset trick.</b> The whole row is a bitmask: <code>bits |= bits &lt;&lt; x</code>. Python integers and C++ <code>bitset</code> make this 32 to 64 times faster. Worth knowing for contests.</p>`,
      },
      {
        h: 'Partition and the family of reductions',
        html: `<p><b>Partition Equal Subset Sum.</b> Can the array be split into two groups with equal sums? Let <code>S = sum(A)</code>. If <code>S</code> is odd: impossible. Otherwise we need a subset summing to <code>S/2</code>; the rest then also sums to <code>S/2</code>. This is Subset Sum with <code>T = S/2</code>.</p>
        <p><b>Minimum subset-sum difference / Last Stone Weight II.</b> Split into groups with sums <code>s1</code> and <code>S - s1</code>; the difference is <code>S - 2·s1</code>. Run the table up to <code>S/2</code> and take the largest reachable <code>s1 ≤ S/2</code>. Answer <code>S - 2·s1</code>.</p>
        <p><b>Count subsets with sum T.</b> Replace the boolean OR with addition: <code>cnt[i][s] = cnt[i-1][s] + cnt[i-1][s-x]</code>, with <code>cnt[·][0] = 1</code>. With zeros in the input, remember each zero doubles the count.</p>
        <p><b>Target Sum (assign + or - to every number).</b> Let P be the numbers with +, N with -. Then <code>P - N = target</code> and <code>P + N = S</code>, so <code>P = (S + target) / 2</code>. If that is not a non-negative integer, answer 0; otherwise count subsets with sum P.</p>
        <p><b>Bounded multiple targets</b> (Ones and Zeroes, Partition to K Equal Subsets) lift the state to two dimensions or use a bitmask over used elements, but the take/skip skeleton is identical.</p>`,
      },
      {
        h: 'Edge cases, pitfalls, and interview radar',
        html: `<ul>
          <li><b>Pseudo-polynomial.</b> Time <code>O(n·T)</code> looks polynomial but T is a <i>value</i>, not the input length. Doubling the number of bits of T squares the work. That is why Subset Sum is NP-complete in general but easy when T is small (for example, T ≤ 10<sup>4</sup>).</li>
          <li><b>Negative numbers</b> break the "sums go from 0 to T" indexing. Shift by an offset, or split into positives and negatives. Zeroes are fine for the boolean version but double the count version.</li>
          <li><b>Target 0</b> is always true (empty subset). <b>Target larger than the total</b> is false; check it first to skip work.</li>
          <li><b>Large T, small n</b> (n ≤ 20 or so): meet-in-the-middle or plain recursion with pruning beats the table.</li>
          <li><b>Off-by-one with the row index.</b> Item i is <code>A[i-1]</code> in a 0-indexed array. Print a tiny table by hand before trusting your code.</li>
        </ul>
        <p><b>How to spot it:</b> "can we choose some of these to reach exactly X", "split into two equal halves", "minimise the difference between two groups", "assign signs to reach a target", "count ways to pick items with total X". Each element is used at most once, and the objective depends only on a running <i>sum</i>. When elements may repeat, it is Coin Change, a close but different DP.</p>`,
      },
    ],
    takeaways: [
      '<code>dp[i][s]</code> = can the first i items make sum s exactly. Transition: <code>dp[i-1][s] OR dp[i-1][s-A[i]]</code>.',
      'Base cases: <code>dp[i][0] = true</code>, <code>dp[0][s&gt;0] = false</code>. Answer is <code>dp[n][T]</code>.',
      'Compress to 1D by iterating sums <b>downward</b>; upward reuses items and solves the unbounded problem instead.',
      'Time <code>O(n·T)</code> is pseudo-polynomial: T is a value, not a length.',
      'Partition, min difference, count subsets and Target Sum are all reductions to this table.',
    ],

    pseudocode: [
      'procedure subsetSum(A, T)',
      '  n ← length(A)',
      '  dp[0..n][0..T] ← false',
      '  dp[i][0] ← true for every i            // empty subset makes 0',
      '  for i ← 1 to n',
      '    for s ← 1 to T',
      '      dp[i][s] ← dp[i-1][s]                          // skip item i',
      '      if s ≥ A[i] and dp[i-1][s-A[i]] then dp[i][s] ← true   // take item i',
      '  if not dp[n][T] then return none',
      '  s ← T ; for i ← n down to 1           // reconstruct',
      '    if not dp[i-1][s] then take A[i]; s ← s - A[i]',
      '  return taken items',
    ],

    code: {
      python: `
def subset_sum(a, t):
    """Return a subset of a (as a list) summing to t, or None."""
    n = len(a)
    dp = [[False] * (t + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        dp[i][0] = True                      # empty subset
    for i in range(1, n + 1):
        x = a[i - 1]
        for s in range(1, t + 1):
            dp[i][s] = dp[i - 1][s]          # skip item i
            if s >= x and dp[i - 1][s - x]:
                dp[i][s] = True              # take item i
    if not dp[n][t]:
        return None
    taken, s = [], t
    for i in range(n, 0, -1):                # walk back through the table
        if not dp[i - 1][s]:                 # item i must have been taken
            taken.append(a[i - 1])
            s -= a[i - 1]
    return taken[::-1]


def can_partition(a):
    """Partition Equal Subset Sum with one rolling row (loop downward!)."""
    total = sum(a)
    if total % 2:
        return False
    half = total // 2
    dp = [False] * (half + 1)
    dp[0] = True
    for x in a:
        for s in range(half, x - 1, -1):     # downward => each item used once
            if dp[s - x]:
                dp[s] = True
    return dp[half]


def count_subsets(a, t):
    cnt = [0] * (t + 1)
    cnt[0] = 1
    for x in a:
        for s in range(t, x - 1, -1):
            cnt[s] += cnt[s - x]
    return cnt[t]


if __name__ == "__main__":
    r = subset_sum([3, 4, 5], 7)
    assert r is not None and sum(r) == 7
    assert subset_sum([3, 4, 5], 6) is None
    assert can_partition([1, 5, 11, 5]) is True
    assert can_partition([1, 2, 3, 5]) is False
    assert count_subsets([1, 1, 1, 1, 1], 4) == 5
    print("subset sum ok", r)
`,
      java: `
import java.util.*;

public class SubsetSum {
    // Returns a subset summing to t, or null if impossible.
    static List<Integer> subsetSum(int[] a, int t) {
        int n = a.length;
        boolean[][] dp = new boolean[n + 1][t + 1];
        for (int i = 0; i <= n; i++) dp[i][0] = true;      // empty subset
        for (int i = 1; i <= n; i++) {
            int x = a[i - 1];
            for (int s = 1; s <= t; s++) {
                dp[i][s] = dp[i - 1][s];                   // skip
                if (s >= x && dp[i - 1][s - x]) dp[i][s] = true; // take
            }
        }
        if (!dp[n][t]) return null;
        List<Integer> taken = new ArrayList<>();
        int s = t;
        for (int i = n; i >= 1; i--) {
            if (!dp[i - 1][s]) {                           // must have taken item i
                taken.add(a[i - 1]);
                s -= a[i - 1];
            }
        }
        Collections.reverse(taken);
        return taken;
    }

    static boolean canPartition(int[] a) {
        int total = 0;
        for (int x : a) total += x;
        if (total % 2 != 0) return false;
        int half = total / 2;
        boolean[] dp = new boolean[half + 1];
        dp[0] = true;
        for (int x : a)
            for (int s = half; s >= x; s--)               // downward: 0/1 usage
                if (dp[s - x]) dp[s] = true;
        return dp[half];
    }

    public static void main(String[] args) {
        System.out.println(subsetSum(new int[]{3, 4, 5}, 7));          // [3, 4]
        System.out.println(canPartition(new int[]{1, 5, 11, 5}));      // true
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// Returns true and fills 'taken' if a subset of a sums to t.
bool subsetSum(const vector<int>& a, int t, vector<int>& taken) {
    int n = a.size();
    vector<vector<char>> dp(n + 1, vector<char>(t + 1, 0));
    for (int i = 0; i <= n; i++) dp[i][0] = 1;            // empty subset
    for (int i = 1; i <= n; i++) {
        int x = a[i - 1];
        for (int s = 1; s <= t; s++) {
            dp[i][s] = dp[i - 1][s];                      // skip
            if (s >= x && dp[i - 1][s - x]) dp[i][s] = 1; // take
        }
    }
    if (!dp[n][t]) return false;
    taken.clear();
    int s = t;
    for (int i = n; i >= 1; i--) {
        if (!dp[i - 1][s]) {                              // must have taken item i
            taken.push_back(a[i - 1]);
            s -= a[i - 1];
        }
    }
    reverse(taken.begin(), taken.end());
    return true;
}

bool canPartition(const vector<int>& a) {
    int total = accumulate(a.begin(), a.end(), 0);
    if (total % 2) return false;
    int half = total / 2;
    vector<char> dp(half + 1, 0);
    dp[0] = 1;
    for (int x : a)
        for (int s = half; s >= x; s--)                   // downward: 0/1 usage
            if (dp[s - x]) dp[s] = 1;
    return dp[half];
}

int main() {
    vector<int> taken;
    if (subsetSum({3, 4, 5}, 7, taken))
        for (int v : taken) cout << v << " ";            // 3 4
    cout << "\\n" << canPartition({1, 5, 11, 5}) << "\\n";   // 1
    return 0;
}
`,
    },

    complexity: [
      { label: '2D table', time: 'O(n·T)', space: 'O(n·T)', note: 'allows reconstruction of the chosen subset' },
      { label: '1D rolling row', time: 'O(n·T)', space: 'O(T)', note: 'iterate sums downward' },
      { label: 'Bitset', time: 'O(n·T / w)', space: 'O(T / w)', note: 'bits |= bits &lt;&lt; x, w = word size' },
      { label: 'Brute force', time: 'O(2^n)', space: 'O(n)', note: 'only for tiny n' },
    ],
    complexityNote: '<p><b>Pseudo-polynomial:</b> runtime depends on the numeric value of T. If T is around 10<sup>9</sup> the table is impossible and you need meet-in-the-middle (<code>O(2<sup>n/2</sup>)</code>) or a different idea.</p>',

    viz: [
      {
        title: 'Subset Sum table',
        legend: { current: 'cell being filled / item in use', compare: 'cells it reads from', done: 'reachable (T)', found: 'answer cell, or item taken', error: 'answer: not reachable', path: 'walk-back route' },
        inputs: [
          { name: 'nums', label: 'Positive integers (max 8, each 1..20)', type: 'numbers', default: '3, 4, 5' },
          { name: 'target', label: 'Target (1..30)', type: 'number', default: '9' },
        ],
        presets: [
          { label: 'Reachable', values: { nums: '3, 8, 4, 12, 5, 2', target: '9' } },
          { label: 'Not reachable', values: { nums: '3, 4, 5', target: '6' } },
          { label: 'Needs 3 items', values: { nums: '2, 3, 7, 8', target: '13' } },
        ],
        random: () => ({ nums: util.randArray(util.randInt(4, 6), 1, 12).join(', '), target: String(util.randInt(5, 25)) }),
        run: function* ({ nums, target }) {
          if (nums.length < 1 || nums.length > 8) throw new Error('Use 1 to 8 numbers.');
          if (nums.some((x) => !Number.isInteger(x) || x < 1 || x > 20)) throw new Error('Each number must be an integer from 1 to 20.');
          if (!Number.isInteger(target) || target < 1 || target > 30) throw new Error('Target must be an integer from 1 to 30.');
          const n = nums.length, T = target;
          const dp = Array.from({ length: n + 1 }, () => Array(T + 1).fill(null));
          const st = {};
          const key = (i, s) => i + ',' + s;
          const setv = (i, s, v) => { dp[i][s] = v; if (v) st[key(i, s)] = 'done'; else delete st[key(i, s)]; };
          const rowLabels = ['none'].concat(nums.map((x) => '+' + x));
          const colLabels = util.range(T + 1).map(String);
          const view = (extra, item) => [
            { kind: 'array', items: nums, label: 'items A (row i uses A[i])', states: item ? { [item - 1]: 'current' } : {} },
            { kind: 'grid', cells: dp.map((r) => r.map(TF)), rowLabels, colLabels, states: Object.assign({}, st, extra), compact: true, label: 'dp[i][s] = can the first i items make sum s?' },
          ];
          for (let i = 0; i <= n; i++) {
            setv(i, 0, true);
            if (i === 0) for (let s = 1; s <= T; s++) setv(0, s, false);
          }
          yield { line: [3, 4], msg: 'Start: sum 0 is always possible (take nothing). With no items, no other sum is possible.', vars: { n, T }, views: view({}, 0) };
          for (let i = 1; i <= n; i++) {
            const x = nums[i - 1];
            for (let s = 1; s <= T; s++) {
              const skip = dp[i - 1][s];
              const can = s >= x;
              const take = can ? dp[i - 1][s - x] : false;
              const v = skip || take;
              setv(i, s, v);
              const extra = { [key(i, s)]: 'current', [key(i - 1, s)]: 'compare' };
              if (can) extra[key(i - 1, s - x)] = 'compare';
              const takeTxt = can ? `${take ? 'T' : 'F'} (sum ${s - x} ${take ? 'is' : 'is not'} reachable)` : `impossible (${x} &gt; ${s})`;
              yield { line: [7, 8], msg: `Item ${x}, sum ${s}. Without ${x}: ${skip ? 'T' : 'F'}. With ${x}: ${takeTxt}. So ${v ? 'T' : 'F'}.`, vars: { i, s, x, skip, take, 'dp[i][s]': v }, views: view(extra, i) };
            }
          }
          const ans = dp[n][T];
          if (!ans) {
            yield { line: 9, msg: `No. No subset of [${nums.join(', ')}] adds up to ${T}.`, vars: { ans, n, T }, views: view({ [key(n, T)]: 'error' }) };
            return;
          }
          yield { line: 9, msg: `Yes, sum ${T} is reachable. Walk back to find which items.`, vars: { ans, n, T }, views: view({ [key(n, T)]: 'found' }) };
          let s = T;
          const taken = [];
          const path = {};
          path[key(n, T)] = 'path';
          for (let i = n; i >= 1; i--) {
            const x = nums[i - 1];
            if (dp[i - 1][s]) {
              path[key(i - 1, s)] = 'path';
              yield { line: 11, msg: `Sum ${s} was possible without ${x}, so skip ${x}. Go up.`, vars: { i, s, taken: taken.join(',') }, views: view(Object.assign({}, path), i) };
            } else {
              taken.push(x);
              s -= x;
              path[key(i - 1, s)] = 'found';
              yield { line: 11, msg: `Sum ${s + x} needs ${x}, so take it. Now look for ${s + x} - ${x} = ${s}.`, vars: { i, s, taken: taken.join(',') }, views: view(Object.assign({}, path), i) };
            }
          }
          taken.reverse();
          yield { line: 12, msg: `Subset found: {${taken.join(', ')}} sums to ${taken.reduce((a, b) => a + b, 0)}.`, vars: { ans, taken: taken.join(','), sumTaken: taken.reduce((a, b) => a + b, 0) }, views: view(Object.assign({}, path)) };
        },
      },
      {
        title: 'Partition with 1D row',
        legend: { current: 'sum being updated / item in use', compare: 'sum it copies from', done: 'reachable (T)', found: 'target reachable', error: 'target not reachable' },
        pseudocode: [
          'procedure canPartition(A)',
          '  S ← sum(A) ; if S is odd then return false',
          '  T ← S / 2',
          '  dp[0..T] ← false ; dp[0] ← true',
          '  for each x in A',
          '    for s ← T down to x              // downward: item used once',
          '      if dp[s-x] then dp[s] ← true',
          '  return dp[T]',
        ],
        inputs: [
          { name: 'nums', label: 'Positive integers (max 8, each 1..20, sum at most 60)', type: 'numbers', default: '1, 5, 11, 5' },
          { name: 'dir', label: 'Inner loop direction: reverse (correct) or forward (bug demo)', type: 'string', default: 'reverse' },
        ],
        presets: [
          { label: 'Splittable', values: { nums: '1, 5, 11, 5', dir: 'reverse' } },
          { label: 'Odd sum', values: { nums: '1, 2, 3, 5', dir: 'reverse' } },
          { label: 'Even but not splittable', values: { nums: '2, 2, 6', dir: 'reverse' } },
          { label: 'Forward bug (wrong YES)', values: { nums: '3, 9', dir: 'forward' } },
        ],
        random: () => {
          const a = util.randArray(util.randInt(4, 6), 1, 10);
          if (a.reduce((p, q) => p + q, 0) % 2) a[0] += 1;
          return { nums: a.join(', '), dir: 'reverse' };
        },
        run: function* ({ nums, dir }) {
          const d = String(dir).trim().toLowerCase();
          if (d !== 'reverse' && d !== 'forward') throw new Error('Direction must be "reverse" or "forward".');
          if (nums.length < 1 || nums.length > 8) throw new Error('Use 1 to 8 numbers.');
          if (nums.some((x) => !Number.isInteger(x) || x < 1 || x > 20)) throw new Error('Each number must be an integer from 1 to 20.');
          const S = nums.reduce((p, q) => p + q, 0);
          if (S > 60) throw new Error('Keep the sum at most 60.');
          const arrV = (cur) => ({ kind: 'array', items: nums, label: 'items A', states: cur === null ? {} : { [cur]: 'current' } });
          yield { line: 2, msg: `Total sum S = ${S}.`, vars: { S }, views: [arrV(null)] };
          if (S % 2) {
            yield { line: 2, msg: `${S} is odd, so it cannot split into two equal halves. Answer: no.`, vars: { S, ans: false }, views: [arrV(null)] };
            return;
          }
          const T = S / 2;
          const dp = Array(T + 1).fill(false);
          dp[0] = true;
          const dpView = (extra, ptr) => {
            const states = {};
            dp.forEach((v, i) => { if (v) states[i] = 'done'; });
            return { kind: 'array', items: dp.map((v) => (v ? 'T' : 'F')), label: 'dp[s] = can some subset make sum s? (target T = ' + T + ')', states: Object.assign(states, extra), pointers: ptr };
          };
          yield { line: [3, 4], msg: `Each half must be ${S}/2 = ${T}. Only sum 0 is reachable so far.`, vars: { S, T }, views: [arrV(null), dpView({}, {})] };
          for (let k = 0; k < nums.length; k++) {
            const x = nums[k];
            const fresh = new Set();
            const order = [];
            if (d === 'reverse') for (let s = T; s >= x; s--) order.push(s);
            else for (let s = x; s <= T; s++) order.push(s);
            if (order.length === 0) {
              yield { line: 5, msg: `Item ${x} is bigger than ${T}, so it cannot help. Skip it.`, vars: { x, T }, views: [arrV(k), dpView({}, {})] };
              continue;
            }
            for (const s of order) {
              const src = dp[s - x];
              let note = '';
              if (src) {
                if (fresh.has(s - x)) note = ' <b>Bug:</b> dp[' + (s - x) + '] was just set by this same item, so the item gets reused!';
                if (!dp[s]) { dp[s] = true; fresh.add(s); }
              }
              yield { line: [6, 7], msg: `Item ${x}: sum ${s - x} is ${src ? 'reachable' : 'not reachable'}, so sum ${s} ${src ? 'is reachable' : 'stays as is'}.${note}`, vars: { x, s, 's-x': s - x }, views: [arrV(k), dpView({ [s]: 'current', [s - x]: 'compare' }, { s, 's-x': s - x })] };
            }
          }
          const ans = dp[T];
          yield { line: 8, msg: ans ? `Yes: a subset adds to ${T}, so the array splits into two halves of ${T}.${d === 'forward' ? ' (Forward can give a false YES. Compare with reverse!)' : ''}` : `No: nothing adds to ${T}. Cannot split.`, vars: { ans, T }, views: [arrV(null), dpView({ [T]: ans ? 'found' : 'error' }, {})] };
        },
      },
    ],

    quiz: [
      {
        q: 'In the Subset Sum table, what does <code>dp[i][s]</code> mean?',
        options: [
          'Some subset of the first i items has sum exactly s',
          'The maximum sum not exceeding s using i items',
          'The number of items needed to reach s',
          'Item i has value s',
        ],
        answer: 0,
        explain: 'It is a boolean: is sum s reachable using only items 1..i? The "maximum sum" reading belongs to knapsack, and counting items would be a different (min-count) DP.',
      },
      {
        q: 'A = [2, 3, 7], processed in this order. After processing items 2 and 3, which sums in 0..5 are reachable?',
        options: ['0, 2, 3', '0, 2, 3, 4, 5', '0, 2, 3, 5', '2, 3, 5'],
        answer: 2,
        explain: 'Subsets of {2,3}: {} = 0, {2} = 2, {3} = 3, {2,3} = 5. Sum 4 would need 2 twice, and sum 0 is the empty subset so it must be included.',
      },
      {
        q: 'In the 1D version <code>dp[s] |= dp[s-x]</code>, why must s loop from high to low?',
        options: [
          'It is faster in memory',
          'So that dp[s-x] still refers to the state before item x, so x is used at most once',
          'Because T is unknown in advance',
          'Going upward would skip the base case dp[0]',
        ],
        answer: 1,
        explain: 'Downward, dp[s-x] has not been touched by the current item yet. Upward, it may already include x, which lets x be reused and solves the unbounded problem.',
      },
      {
        q: 'What is the time and space of the 1D subset-sum DP for n numbers and target T?',
        options: ['O(n) time, O(1) space', 'O(2^n) time, O(n) space', 'O(T²) time, O(T) space', 'O(n·T) time, O(T) space'],
        answer: 3,
        explain: 'Each of the n items updates up to T cells, so n·T work, with one array of length T+1. It is only pseudo-polynomial because T is a value.',
      },
      {
        q: 'Can [1, 2, 3, 5] be split into two groups with equal sum?',
        options: ['Yes: {1,5} and {2,3}', 'No: the total 11 is odd', 'No: the largest element exceeds half the sum', 'Yes: {1,2,3} and {5}'],
        answer: 1,
        explain: 'The total is 1+2+3+5 = 11, which is odd, so two equal integer halves cannot exist. {1,5} = 6 and {2,3} = 5 is not equal; {1,2,3} = 6 vs 5 is not equal either.',
      },
      {
        q: 'To COUNT the subsets with sum T instead of testing existence, how does the transition change?',
        options: [
          'Use AND instead of OR',
          'Use max of the two options',
          'Add the two options: cnt[s] += cnt[s-x], with cnt[0] = 1',
          'Take the minimum and add 1',
        ],
        answer: 2,
        explain: 'Every subset either excludes x (counted in cnt[s]) or includes it (counted in cnt[s-x]), so the counts add. Boolean OR becomes integer +. Base cnt[0] = 1 for the empty subset.',
      },
      {
        q: 'Target Sum: put + or - before each of [1,1,1,1,1] to reach 3. It reduces to counting subsets with sum (S + target)/2. How many ways are there?',
        options: ['1', '4', '10', '5'],
        answer: 3,
        explain: 'S = 5, so P = (5+3)/2 = 4: choose which 4 of the five 1s get a plus sign (the other one gets minus: 4-1 = 3). That is C(5,4) = 5 ways.',
      },
    ],

    problems: [
      { title: 'Partition Equal Subset Sum', url: 'https://leetcode.com/problems/partition-equal-subset-sum/', difficulty: 'Medium', note: 'Odd total is a quick no; otherwise subset sum to total/2.' },
      { title: 'Subset Sum Problem (GfG)', url: 'https://www.geeksforgeeks.org/subset-sum-problem-dp-25/', difficulty: 'Medium', note: 'The pure table; practise printing the chosen subset.' },
      { title: 'Last Stone Weight II', url: 'https://leetcode.com/problems/last-stone-weight-ii/', difficulty: 'Medium', note: 'Minimum difference of two groups: largest reachable sum up to S/2.' },
      { title: 'Target Sum', url: 'https://leetcode.com/problems/target-sum/', difficulty: 'Medium', note: 'Reduce signs to count subsets with sum (S+target)/2.' },
      { title: 'Ones and Zeroes', url: 'https://leetcode.com/problems/ones-and-zeroes/', difficulty: 'Medium', note: 'Two capacities (zeros, ones): 2D knapsack, loop both downward.' },
      { title: 'Partition to K Equal Sum Subsets', url: 'https://leetcode.com/problems/partition-to-k-equal-sum-subsets/', difficulty: 'Medium', note: 'Bitmask DP over used elements, or backtracking with pruning.' },
      { title: 'Split Array With Same Average', url: 'https://leetcode.com/problems/split-array-with-same-average/', difficulty: 'Hard', note: 'Track reachable (count, sum) pairs; a subset of size k needs sum*k = k*S/n.' },
    ],
  });

  // ---------------------------------------------------------------------------
  // 2) Stock buy/sell state machines
  // ---------------------------------------------------------------------------
  const priceCheck = (prices) => {
    if (prices.length < 2 || prices.length > 12) throw new Error('Use 2 to 12 prices.');
    if (prices.some((p) => !Number.isInteger(p) || p < 0 || p > 99)) throw new Error('Prices must be integers from 0 to 99.');
  };
  const priceView = (prices, cur) => ({ kind: 'array', items: prices, style: 'bars', label: 'prices by day', states: cur === null || cur === undefined ? {} : { [cur]: 'current' } });

  DSA.topic({
    id: 'dp-stocks',
    title: 'State-Machine DP: Stock Buy/Sell',
    level: 'advanced',
    minutes: 55,
    summary: 'Model each day as a small finite-state machine (holding, not holding, cooling down) and carry the best profit for every state, which solves the whole family of stock problems.',
    tags: ['dp', 'state machine', 'stocks', 'optimization', 'interview'],
    prereqs: ['dp-1d', 'dp-intro'],

    glance: {
      idea: 'Each day you are in one <b>state</b> (holding a share, holding nothing, cooling down). Keep the best money for every state, and recompute each from yesterday\'s states: one pass, a few variables.',
      analogy: 'a board game where your piece is always on one square (holding / cash / resting) and each day you pick the best way to land on each square.',
      steps: [
        'Pick the states: <code>hold</code> (own a share), <code>cash</code> (own none); add <code>sold</code> for a cooldown, or a trade count for at most k.',
        'Start <code>cash = 0</code>, <code>hold = -∞</code> (cannot own a share before buying).',
        'Each day: <code>hold = max(hold, cash - p)</code>, <code>cash = max(cash, hold + p - fee)</code>.',
        'Use the <b>old</b> values of yesterday when a state reads another (cooldown needs temporaries).',
        'Cooldown: <code>hold = max(hold, rest - p)</code>, <code>sold = hold + p</code>, <code>rest = max(rest, sold)</code>, all from old values. Answer <code>max(sold, rest)</code>.',
        'At most k: <code>dp[t][d] = max(dp[t][d-1], P[d] + best)</code>, <code>best</code> = running max of <code>dp[t-1][j] - P[j]</code>.',
        'Answer: <code>cash</code> on the last day. Time <code>O(n)</code>, space <code>O(1)</code> (k version <code>O(n·k)</code>).',
      ],
      when: [
        '"Buy and sell stock" with a price array and a rule: fee, cooldown, limit of k trades.',
        'Each day you choose among a few actions and the allowed actions depend on what you did before.',
        'Unlimited trades: states hold/cash. At most k: add a trade count. Cooldown: add a rest state.',
      ],
      gotchas: [
        'Start <code>hold</code> at -∞ (not 0), or you get a free share.',
        'Charge the fee once, on the sell (or on the buy), never both.',
        'Cooldown: compute all new states from the old ones before overwriting.',
        'k at least n/2 means unlimited trades; use the O(n) version to avoid a huge table.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Buy low, sell high: how much profit can you make?</p><div class="eg">prices by day: 1  3  2  8
buy 1, sell 3 → +2    buy 2, sell 8 → +6
total profit 8</div><p>You may hold <b>one share at a time</b> and must buy before you sell. Trade as often as you like.</p>` },
      { title: 'Think in states', html: `<p>At the end of any day you are in exactly one <dfn title="a situation you can be in, summarised by one label">state</dfn>:</p><ul><li><b>hold</b>: you own a share</li><li><b>cash</b>: you own nothing</li></ul><p>For each state, remember the <b>most money</b> you could have there. Bought at 1? Then hold = -1, because you spent 1.</p>` },
      { title: 'How a state changes each day', html: `<div class="eg">hold today = best of:
  keep holding        → hold
  buy today           → cash - price
cash today = best of:
  stay out            → cash
  sell today          → hold + price</div><p>Just two <code>max</code> lines. Both use <b>yesterday's</b> numbers.</p>` },
      { title: 'Mini trace', html: `<div class="eg">prices 1, 3, 2, 8     start cash 0, hold -∞ (impossible)
day 0 (1): hold = -1, cash = 0
day 1 (3): hold = -1, cash = 2
day 2 (2): hold = 0,  cash = 2
day 3 (8): hold = 0,  cash = 8   ← answer</div>` },
      { title: 'Fees, cooldowns, limits', html: `<p>Same idea, tweak the machine:</p><ul><li><b>Fee</b>: a fixed charge per trade. Subtract it when you sell.</li><li><b>Cooldown</b>: add a third state, "just sold", that must rest a day before buying.</li><li><b>At most k trades</b> (k is a limit, like 2): keep a row per trade count.</li></ul>` },
      { title: 'Cost and the trap', html: `<p>One pass over n days with a few states: about <b>n steps</b>. 1,000,000 days is still instant.</p><p>Trap: <code>hold</code> must start at <b>-∞</b>. Starting at 0 means you "own" a share for free.</p>` },
      { title: 'Try it', html: `<p>Play the <b>Hold / Cash</b> tab and watch the two rows fill left to right. Then try cooldown to see the third state.</p>` },
    ],

    lesson: [
      {
        h: 'One idea, six interview problems',
        html: `<p>You get <code>prices[0..n-1]</code> (the stock price on each day) and may buy and sell shares. You can hold at most one share at a time, and you must sell before buying again. The variants only change the <i>rules</i>:</p>
        <ul>
          <li>one transaction (LeetCode 121);</li>
          <li>unlimited transactions (122);</li>
          <li>at most 2 transactions (123) or at most k (188);</li>
          <li>unlimited, but a cooldown day after each sale (309);</li>
          <li>unlimited, but a fee per transaction (714).</li>
        </ul>
        <p>Instead of six separate tricks, use one framework: <b>on each day you are in exactly one <i>state</i></b>, and each day you choose an <i>action</i> that moves you to the next state. Store, for each state, the <b>best profit (cash) you can have while being in that state</b> at the end of today. A rule change is just an edit of the arrows.</p>
        <div class="callout">This pattern, "carry a small vector of best values, one per mode", also shows up in House Robber (took / not took), in painting fences, and in many game or scheduling DPs. Learn it here and it transfers.</div>`,
      },
      {
        h: 'The two-state machine (unlimited, with optional fee)',
        html: `<p>States: <b>cash</b> (not holding a share) and <b>hold</b> (holding one). Both hold the <i>best total money</i> in that state.</p>
        <ul>
          <li><code>hold' = max(hold, cash - p)</code>: keep holding, or buy today (pay p out of cash).</li>
          <li><code>cash' = max(cash, hold + p - fee)</code>: stay in cash, or sell today (receive p, pay the fee).</li>
        </ul>
        <p>Start: <code>cash = 0</code>, <code>hold = -∞</code> (we cannot hold anything before buying). Answer: <code>cash</code> at the end (holding unsold stock is never better than selling it, if prices are not negative).</p>
        <p>Both new values use the <b>old</b> values from yesterday, so compute them into temporaries first. Trace for <code>[1, 3, 2, 8, 4, 9]</code> with fee 2:</p>
        <table>
          <tr><th>day</th><th>price</th><th>hold</th><th>cash</th></tr>
          <tr><td>start</td><td></td><td>-∞</td><td>0</td></tr>
          <tr><td>0</td><td>1</td><td>-1</td><td>0</td></tr>
          <tr><td>1</td><td>3</td><td>-1</td><td>0</td></tr>
          <tr><td>2</td><td>2</td><td>-1</td><td>0</td></tr>
          <tr><td>3</td><td>8</td><td>-1</td><td>5</td></tr>
          <tr><td>4</td><td>4</td><td>1</td><td>5</td></tr>
          <tr><td>5</td><td>9</td><td>1</td><td>8</td></tr>
        </table>
        <p>Day 3: sell at 8 after buying at 1: 8 - 1 - 2 = 5. Day 4: buy at 4 with 5 cash gives hold = 1. Day 5: sell at 9: 1 + 9 - 2 = 8. With fee 0 and no limits this is simply "collect every upward step", the famous <code>sum(max(0, p[i]-p[i-1]))</code> one-liner.</p>`,
      },
      {
        h: 'Adding a cooldown: three states',
        html: `<p>After selling you must skip one day before buying. That information (<i>"I sold today"</i>) is not in the two-state machine, so we add a state:</p>
        <ul>
          <li><b>hold</b>: I own a share at the end of today.</li>
          <li><b>sold</b>: I sold a share today (so tomorrow is the cooldown).</li>
          <li><b>rest</b>: I own nothing and I am free to buy tomorrow.</li>
        </ul>
        <svg viewBox="0 0 360 110" style="max-width:420px;width:100%;color:currentColor" fill="none" stroke="currentColor" stroke-width="1.6">
          <rect x="10" y="35" width="80" height="36" rx="8"/><text x="50" y="58" text-anchor="middle" fill="currentColor" stroke="none" font-size="13">rest</text>
          <rect x="140" y="35" width="80" height="36" rx="8"/><text x="180" y="58" text-anchor="middle" fill="currentColor" stroke="none" font-size="13">hold</text>
          <rect x="270" y="35" width="80" height="36" rx="8"/><text x="310" y="58" text-anchor="middle" fill="currentColor" stroke="none" font-size="13">sold</text>
          <path d="M90 47 H138"/><text x="114" y="40" text-anchor="middle" fill="currentColor" stroke="none" font-size="11">buy</text>
          <path d="M220 47 H268"/><text x="244" y="40" text-anchor="middle" fill="currentColor" stroke="none" font-size="11">sell</text>
          <path d="M310 71 Q310 100 50 100 Q50 85 50 73"/><text x="180" y="96" text-anchor="middle" fill="currentColor" stroke="none" font-size="11">cooldown (free next day)</text>
        </svg>
        <p>Transitions (each uses yesterday's values):</p>
        <pre>hold' = max(hold, rest - p)    // keep, or buy (only allowed from rest)
sold' = hold + p               // sell today
rest' = max(rest, sold)        // idle, or cooldown just ended</pre>
        <p>Answer: <code>max(sold, rest)</code> on the last day. The cooldown is enforced structurally: you can only buy from <code>rest</code>, and <code>sold</code> flows into <code>rest</code> one day later.</p>
        <p>Trace for <code>[1, 2, 3, 0, 2]</code> (start: hold = -∞, sold = -∞, rest = 0):</p>
        <table>
          <tr><th>day</th><th>price</th><th>hold</th><th>sold</th><th>rest</th></tr>
          <tr><td>0</td><td>1</td><td>-1</td><td>-∞</td><td>0</td></tr>
          <tr><td>1</td><td>2</td><td>-1</td><td>1</td><td>0</td></tr>
          <tr><td>2</td><td>3</td><td>-1</td><td>2</td><td>1</td></tr>
          <tr><td>3</td><td>0</td><td>1</td><td>-1</td><td>2</td></tr>
          <tr><td>4</td><td>2</td><td>1</td><td>3</td><td>2</td></tr>
        </table>
        <p>Answer <code>max(3, 2) = 3</code>. On day 3 the buy at price 0 uses <code>rest = 1</code> from day 2 (the profit of buy 1, sell 2 on day 1), giving hold = 1. Selling on day 2 instead would put us in <code>sold</code>, which cannot buy on day 3.</p>`,
      },
      {
        h: 'At most k transactions: add a count dimension',
        html: `<p>Now we must also remember <b>how many transactions we have used</b>. Define <code>dp[t][d]</code> = best profit using at most <code>t</code> transactions during days <code>0..d</code>. On day d you either do nothing new (<code>dp[t][d-1]</code>) or sell today, completing a transaction that was bought on some earlier day <code>j ≤ d</code>:</p>
        <pre>dp[t][d] = max( dp[t][d-1],  max over j ≤ d of ( P[d] - P[j] + dp[t-1][j] ) )</pre>
        <p>Computed naively that inner max makes it <code>O(k·n²)</code>. But <code>P[d] + max_j (dp[t-1][j] - P[j])</code> splits cleanly, and the max over j can be maintained as a running value <code>best</code> while d increases. That gives <code>O(k·n)</code> time.</p>
        <p><b>Shortcut:</b> a profitable transaction needs at least a buy day and a later sell day, so at most <code>n/2</code> transactions are ever useful. If <code>k ≥ n/2</code>, the limit does not bind and you can use the unlimited greedy; this also avoids a gigantic table when k = 10<sup>9</sup>. With <code>k = 1</code> the DP degenerates to "track the minimum price so far".</p>
        <p>"At most 2 transactions" is just <code>k = 2</code>.</p>
        <p><b>Worked example</b>, <code>P = [3, 2, 6, 5, 0, 3]</code>, <code>k = 2</code>. Row t=1 is the single-trade best-so-far: 0, 0, 4, 4, 4, 4 (buy 2, sell 6). For t=2 on day 5, <code>best = max_j(dp[1][j] - P[j])</code> = <code>dp[1][4] - P[4] = 4 - 0 = 4</code>, so selling at 3 gives 3 + 4 = 7. That is two trades: buy 2 sell 6 (+4), buy 0 sell 3 (+3).</p>`,
      },
      {
        h: 'Correctness, pitfalls and how to spot it',
        html: `<p><b>Invariant.</b> After processing day d, every state value equals the maximum money obtainable over <i>all legal histories</i> of days 0..d that end in that state. The transition from yesterday's states covers every legal action exactly once, so by induction the final answer is optimal.</p>
        <ul>
          <li><b>Initialise hold to -∞</b> (a large negative number), not 0. Starting with <code>hold = 0</code> means "I own a free share", producing profit from nothing.</li>
          <li><b>Update order.</b> Use temporaries or compute states in an order that reads only old values. In the two-state version without fee a sequential update happens to work; with cooldown it does not.</li>
          <li><b>Fee on one side only</b> (pay it when you sell, or when you buy, never both).</li>
          <li><b>Count a transaction when you buy</b> in the k-version if you use the state-array form; otherwise the table shifts by one.</li>
          <li><b>Strictly monotone decreasing prices</b> must answer 0 (never trade). The DP does this because "stay in cash" is always an option.</li>
          <li><b>Cannot hold two shares</b> and cannot buy and sell on the same day are the default rules; if a problem changes them, change the arrows.</li>
        </ul>
        <p><b>Recognition:</b> any "sequence of days with a limited set of modes and rules about switching between modes". Phrases: cooldown, fee, at most k transactions, "can't engage in multiple transactions simultaneously", or ones like "paint houses so adjacent colours differ". Draw the state diagram first, then write one line per state.</p>`,
      },
    ],
    takeaways: [
      'Keep one value per <b>state</b> (hold, cash, plus sold or a transaction count). Each day recompute every state from yesterday\'s states.',
      'Two states: <code>hold = max(hold, cash - p)</code>, <code>cash = max(cash, hold + p - fee)</code>. Initialise <code>hold = -∞</code>, <code>cash = 0</code>.',
      'Cooldown adds a <b>sold</b> state: buy only from rest; sold feeds rest one day later.',
      'At most k trades: <code>dp[t][d]</code> with a running <code>best = max(dp[t-1][j] - P[j])</code> gives <code>O(n·k)</code>; if <code>k ≥ n/2</code> use the unlimited solution.',
      'To adapt to a new rule, change the arrows of the state diagram, not the whole approach.',
    ],

    pseudocode: [
      'procedure maxProfit(P, fee)',
      '  cash ← 0 ; hold ← -∞',
      '  for each price p in P',
      '    newHold ← max(hold, cash - p)          // keep holding, or buy today',
      '    newCash ← max(cash, hold + p - fee)    // stay in cash, or sell today',
      '    hold ← newHold ; cash ← newCash',
      '  return cash',
    ],

    code: {
      python: `
NEG = float("-inf")

def max_profit_unlimited(prices, fee=0):
    """Unlimited transactions, optional fee paid on each sale."""
    cash, hold = 0, NEG
    for p in prices:
        new_hold = max(hold, cash - p)          # keep holding or buy
        new_cash = max(cash, hold + p - fee)    # stay in cash or sell
        hold, cash = new_hold, new_cash
    return cash


def max_profit_cooldown(prices):
    hold, sold, rest = NEG, NEG, 0
    for p in prices:
        hold, sold, rest = (
            max(hold, rest - p),     # buy only from rest
            hold + p,                # sell today
            max(rest, sold),         # idle, or cooldown ends
        )
    return max(sold, rest)


def max_profit_k(prices, k):
    n = len(prices)
    if n < 2 or k == 0:
        return 0
    if k >= n // 2:                              # limit does not bind
        return max_profit_unlimited(prices)
    dp = [[0] * n for _ in range(k + 1)]
    for t in range(1, k + 1):
        best = dp[t - 1][0] - prices[0]          # max of dp[t-1][j] - P[j]
        for d in range(1, n):
            best = max(best, dp[t - 1][d] - prices[d])
            dp[t][d] = max(dp[t][d - 1], prices[d] + best)
    return dp[k][n - 1]


if __name__ == "__main__":
    assert max_profit_unlimited([7, 1, 5, 3, 6, 4]) == 7
    assert max_profit_unlimited([1, 3, 2, 8, 4, 9], fee=2) == 8
    assert max_profit_cooldown([1, 2, 3, 0, 2]) == 3
    assert max_profit_k([3, 2, 6, 5, 0, 3], 2) == 7
    assert max_profit_k([7, 6, 4, 3, 1], 3) == 0
    print("stocks ok")
`,
      java: `
public class Stocks {
    static final int NEG = Integer.MIN_VALUE / 2;   // safe "minus infinity"

    static int maxProfitUnlimited(int[] p, int fee) {
        int cash = 0, hold = NEG;
        for (int price : p) {
            int newHold = Math.max(hold, cash - price);       // keep or buy
            int newCash = Math.max(cash, hold + price - fee); // stay or sell
            hold = newHold;
            cash = newCash;
        }
        return cash;
    }

    static int maxProfitCooldown(int[] p) {
        int hold = NEG, sold = NEG, rest = 0;
        for (int price : p) {
            int nh = Math.max(hold, rest - price);   // buy only from rest
            int ns = hold + price;                   // sell today
            int nr = Math.max(rest, sold);           // idle or cooldown ends
            hold = nh; sold = ns; rest = nr;
        }
        return Math.max(sold, rest);
    }

    static int maxProfitK(int[] p, int k) {
        int n = p.length;
        if (n < 2 || k == 0) return 0;
        if (k >= n / 2) return maxProfitUnlimited(p, 0);
        int[][] dp = new int[k + 1][n];
        for (int t = 1; t <= k; t++) {
            int best = dp[t - 1][0] - p[0];
            for (int d = 1; d < n; d++) {
                best = Math.max(best, dp[t - 1][d] - p[d]);
                dp[t][d] = Math.max(dp[t][d - 1], p[d] + best);
            }
        }
        return dp[k][n - 1];
    }

    public static void main(String[] args) {
        System.out.println(maxProfitUnlimited(new int[]{1, 3, 2, 8, 4, 9}, 2)); // 8
        System.out.println(maxProfitCooldown(new int[]{1, 2, 3, 0, 2}));        // 3
        System.out.println(maxProfitK(new int[]{3, 2, 6, 5, 0, 3}, 2));         // 7
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

const int NEG = INT_MIN / 2;   // safe "minus infinity"

int maxProfitUnlimited(const vector<int>& p, int fee = 0) {
    int cash = 0, hold = NEG;
    for (int price : p) {
        int newHold = max(hold, cash - price);        // keep or buy
        int newCash = max(cash, hold + price - fee);  // stay or sell
        hold = newHold;
        cash = newCash;
    }
    return cash;
}

int maxProfitCooldown(const vector<int>& p) {
    int hold = NEG, sold = NEG, rest = 0;
    for (int price : p) {
        int nh = max(hold, rest - price);   // buy only from rest
        int ns = hold + price;              // sell today
        int nr = max(rest, sold);           // idle or cooldown ends
        hold = nh; sold = ns; rest = nr;
    }
    return max(sold, rest);
}

int maxProfitK(const vector<int>& p, int k) {
    int n = p.size();
    if (n < 2 || k == 0) return 0;
    if (k >= n / 2) return maxProfitUnlimited(p);
    vector<vector<int>> dp(k + 1, vector<int>(n, 0));
    for (int t = 1; t <= k; t++) {
        int best = dp[t - 1][0] - p[0];
        for (int d = 1; d < n; d++) {
            best = max(best, dp[t - 1][d] - p[d]);
            dp[t][d] = max(dp[t][d - 1], p[d] + best);
        }
    }
    return dp[k][n - 1];
}

int main() {
    cout << maxProfitUnlimited({1, 3, 2, 8, 4, 9}, 2) << "\\n";  // 8
    cout << maxProfitCooldown({1, 2, 3, 0, 2}) << "\\n";         // 3
    cout << maxProfitK({3, 2, 6, 5, 0, 3}, 2) << "\\n";          // 7
    return 0;
}
`,
    },

    complexity: [
      { label: 'Unlimited / fee', time: 'O(n)', space: 'O(1)', note: 'two running values' },
      { label: 'Cooldown', time: 'O(n)', space: 'O(1)', note: 'three running values' },
      { label: 'At most k trades', time: 'O(n·k)', space: 'O(n·k)', note: 'O(k) space if you roll over t; naive inner max is O(n²·k)' },
      { label: 'k ≥ n/2', time: 'O(n)', space: 'O(1)', note: 'limit does not bind: unlimited' },
    ],
    complexityNote: '<p>All variants make one pass over the days. The state count is a small constant (2, 3) or <code>k+1</code>, so the work is <code>states × days</code>.</p>',

    viz: [
      {
        title: 'Hold / Cash (+fee)',
        legend: { current: 'day / cell being computed', compare: 'yesterday values it uses', done: 'finished value', found: 'final answer' },
        inputs: [
          { name: 'prices', label: 'Prices (2 to 12 integers)', type: 'numbers', default: '1, 3, 2, 8, 4, 9' },
          { name: 'fee', label: 'Fee per sale (0 = none)', type: 'number', default: '2' },
        ],
        presets: [
          { label: 'Fee 2', values: { prices: '1, 3, 2, 8, 4, 9', fee: '2' } },
          { label: 'No fee', values: { prices: '7, 1, 5, 3, 6, 4', fee: '0' } },
          { label: 'Only falling', values: { prices: '7, 6, 4, 3, 1', fee: '0' } },
        ],
        random: () => ({ prices: util.randArray(util.randInt(6, 10), 1, 20).join(', '), fee: String(util.randInt(0, 3)) }),
        run: function* ({ prices, fee }) {
          priceCheck(prices);
          if (!Number.isInteger(fee) || fee < 0 || fee > 20) throw new Error('Fee must be an integer from 0 to 20.');
          const n = prices.length;
          const hr = [NEG], cr = [0];
          const cols = ['start'].concat(prices.map((p, i) => `d${i} (${p})`));
          const grid = (extra) => {
            const cells = [hr.map((v) => (v === null ? '' : showN(v))), cr.map((v) => (v === null ? '' : showN(v)))];
            while (cells[0].length < n + 1) { cells[0].push(''); cells[1].push(''); }
            const st = {};
            for (let c = 0; c < hr.length; c++) { st['0,' + c] = 'done'; }
            for (let c = 0; c < cr.length; c++) { st['1,' + c] = 'done'; }
            return { kind: 'grid', cells, rowLabels: ['hold (own a share)', 'cash (own nothing)'], colLabels: cols, states: Object.assign(st, extra), label: 'best money in each state at end of day' };
          };
          let cash = 0, hold = NEG;
          yield { line: 2, msg: 'Start with cash = 0. hold = -∞: you cannot own a share before buying one.', vars: { cash, hold: showN(hold), fee }, views: [priceView(prices, null), grid({})] };
          for (let i = 0; i < n; i++) {
            const p = prices[i];
            const nh = Math.max(hold, cash - p);
            hr.push(nh);
            yield { line: 4, msg: `Day ${i}, price ${p}. Keep holding (${showN(hold)}) or buy (${showN(cash)} - ${p} = ${showN(cash - p)})? Best ${showN(nh)}: ${nh === hold ? 'keep' : 'buy'}.`, vars: { p, cash, hold: showN(hold), newHold: showN(nh) }, views: [priceView(prices, i), grid({ ['0,' + (i + 1)]: 'current', ['0,' + i]: 'compare', ['1,' + i]: 'compare' })] };
            const nc = Math.max(cash, hold + p - fee);
            cr.push(nc);
            const sellTxt = hold < -1e8 ? 'nothing to sell yet' : `sell today (${showN(hold)} + ${p} - fee ${fee} = ${showN(hold + p - fee)})`;
            yield { line: 5, msg: `Stay out (${showN(cash)}) or ${sellTxt}? Best ${showN(nc)}: ${nc === cash ? 'stay' : 'sell'}.`, vars: { p, cash, hold: showN(hold), newCash: showN(nc) }, views: [priceView(prices, i), grid({ ['1,' + (i + 1)]: 'current', ['0,' + i]: 'compare', ['1,' + i]: 'compare' })] };
            hold = nh; cash = nc;
            yield { line: 6, msg: `End of day ${i}: hold = ${showN(hold)}, cash = ${cash}.`, vars: { cash, hold: showN(hold) }, views: [priceView(prices, i), grid({})] };
          }
          yield { line: 7, msg: `Answer = cash on the last day = ${cash}.`, vars: { ans: cash }, views: [priceView(prices, null), grid({ ['1,' + n]: 'found' })] };
        },
      },
      {
        title: 'At most k transactions',
        legend: { current: 'day / cell being computed', compare: 'cells it reads from', done: 'finished value', found: 'final answer' },
        pseudocode: [
          'procedure maxProfitK(P, k)',
          '  dp[0..k][0..n-1] ← 0      // dp[t][d]: best profit, at most t trades, days 0..d',
          '  for t ← 1 to k',
          '    best ← dp[t-1][0] - P[0]  // max over buy days j of dp[t-1][j] - P[j]',
          '    for d ← 1 to n-1',
          '      best ← max(best, dp[t-1][d] - P[d])',
          '      dp[t][d] ← max(dp[t][d-1], P[d] + best)   // no trade today, or sell today',
          '  return dp[k][n-1]',
        ],
        inputs: [
          { name: 'prices', label: 'Prices (2 to 10 integers)', type: 'numbers', default: '3, 2, 6, 5, 0, 3' },
          { name: 'k', label: 'k (1 to 3)', type: 'number', default: '2' },
        ],
        presets: [
          { label: 'k=2', values: { prices: '3, 2, 6, 5, 0, 3', k: '2' } },
          { label: 'k=1', values: { prices: '7, 1, 5, 3, 6, 4', k: '1' } },
          { label: 'k=3', values: { prices: '1, 4, 2, 7, 3, 8, 2, 9', k: '3' } },
        ],
        random: () => ({ prices: util.randArray(util.randInt(6, 9), 0, 15).join(', '), k: String(util.randInt(1, 3)) }),
        run: function* ({ prices, k }) {
          priceCheck(prices);
          if (prices.length > 10) throw new Error('Use 2 to 10 prices.');
          if (!Number.isInteger(k) || k < 1 || k > 3) throw new Error('k must be 1, 2 or 3.');
          const n = prices.length;
          const dp = Array.from({ length: k + 1 }, () => Array(n).fill(null));
          for (let d = 0; d < n; d++) dp[0][d] = 0;
          for (let t = 0; t <= k; t++) dp[t][0] = 0;
          const grid = (extra) => {
            const st = {};
            for (let t = 0; t <= k; t++) for (let d = 0; d < n; d++) if (dp[t][d] !== null) st[t + ',' + d] = 'done';
            return { kind: 'grid', cells: dp.map((r) => r.map((v) => (v === null ? '' : v))), rowLabels: util.range(k + 1).map((t) => 't=' + t), colLabels: util.range(n).map((d) => 'd' + d), states: Object.assign(st, extra), label: 'dp[t][d] = best profit with at most t transactions up to day d' };
          };
          yield { line: 2, msg: 'Zero trades, or just one day, means profit 0. Fill those cells with 0.', vars: { k, n }, views: [priceView(prices, null), grid({})] };
          for (let t = 1; t <= k; t++) {
            let best = dp[t - 1][0] - prices[0];
            let bestDay = 0;
            yield { line: [3, 4], msg: `Now allow ${t} trade(s). Buying on day 0 leaves us with ${best}.`, vars: { t, best }, views: [priceView(prices, 0), grid({})] };
            for (let d = 1; d < n; d++) {
              const cand = dp[t - 1][d] - prices[d];
              if (cand > best) { best = cand; bestDay = d; }
              const noTrade = dp[t][d - 1];
              const sell = prices[d] + best;
              dp[t][d] = Math.max(noTrade, sell);
              yield { line: [5, 6, 7], msg: `Day ${d} (price ${prices[d]}), ${t} trade(s). Do nothing: ${noTrade}. Sell today: price ${prices[d]} + best buy ${best} (day ${bestDay}) = ${sell}. Take the bigger: ${dp[t][d]}.`, vars: { t, d, best, noTrade, sell }, views: [priceView(prices, d), grid({ [t + ',' + d]: 'current', [t + ',' + (d - 1)]: 'compare', [(t - 1) + ',' + d]: 'compare' })] };
            }
          }
          yield { line: 8, msg: `Answer = dp[${k}][${n - 1}] = ${dp[k][n - 1]}.`, vars: { ans: dp[k][n - 1] }, views: [priceView(prices, null), grid({ [k + ',' + (n - 1)]: 'found' })] };
        },
      },
      {
        title: 'Cooldown (3 states)',
        legend: { current: 'day / cells being computed', done: 'finished value', found: 'final answer' },
        pseudocode: [
          'procedure maxProfitCooldown(P)',
          '  hold ← -∞ ; sold ← -∞ ; rest ← 0',
          '  for each price p in P',
          '    newHold ← max(hold, rest - p)      // keep, or buy (only from rest)',
          '    newSold ← hold + p                 // sell today',
          '    newRest ← max(rest, sold)          // idle, or cooldown just ended',
          '    (hold, sold, rest) ← (newHold, newSold, newRest)',
          '  return max(sold, rest)',
        ],
        inputs: [{ name: 'prices', label: 'Prices (2 to 12 integers)', type: 'numbers', default: '1, 2, 3, 0, 2' }],
        presets: [
          { label: 'Classic', values: { prices: '1, 2, 3, 0, 2' } },
          { label: 'Cooldown bites', values: { prices: '1, 4, 2, 7' } },
          { label: 'Flat', values: { prices: '5, 5, 5, 5' } },
        ],
        random: () => ({ prices: util.randArray(util.randInt(6, 10), 1, 15).join(', ') }),
        run: function* ({ prices }) {
          priceCheck(prices);
          const n = prices.length;
          const rows = [[NEG], [NEG], [0]];
          const cols = ['start'].concat(prices.map((p, i) => `d${i} (${p})`));
          const grid = (extra, upto) => {
            const cells = rows.map((r) => r.map(showN));
            const st = {};
            rows.forEach((r, ri) => r.forEach((_, c) => { st[ri + ',' + c] = 'done'; }));
            return { kind: 'grid', cells, rowLabels: ['hold', 'sold today', 'rest (free)'], colLabels: cols.slice(0, upto + 1), states: Object.assign(st, extra), label: 'best money in each state' };
          };
          let hold = NEG, sold = NEG, rest = 0;
          yield { line: 2, msg: 'Start: rest = 0 (own nothing, free to buy). hold and sold are impossible, so -∞.', vars: { hold: showN(hold), sold: showN(sold), rest }, views: [priceView(prices, null), grid({}, 0)] };
          for (let i = 0; i < n; i++) {
            const p = prices[i];
            const nh = Math.max(hold, rest - p);
            const ns = hold + p;
            const nr = Math.max(rest, sold);
            const clampNS = ns < -1e8 ? NEG : ns;
            rows[0].push(nh); rows[1].push(clampNS); rows[2].push(nr);
            const c = i + 1;
            yield { line: [4, 5, 6], msg: `Day ${i}, price ${p}. Hold: ${showN(nh)} (keep or buy). Sold today: ${showN(hold)} + ${p} = ${showN(clampNS)}. Rest: ${nr} (idle, or cooldown over).`, vars: { p, hold: showN(nh), sold: showN(clampNS), rest: nr }, views: [priceView(prices, i), grid({ ['0,' + c]: 'current', ['1,' + c]: 'current', ['2,' + c]: 'current' }, c)] };
            hold = nh; sold = clampNS; rest = nr;
            yield { line: 7, msg: `End of day ${i}: hold ${showN(hold)}, sold ${showN(sold)}, rest ${rest}.`, vars: { hold: showN(hold), sold: showN(sold), rest }, views: [priceView(prices, i), grid({}, c)] };
          }
          const ans = Math.max(sold, rest);
          yield { line: 8, msg: `Answer = best of sold (${showN(sold)}) and rest (${rest}) = ${ans}. Ending while holding never beats selling.`, vars: { ans }, views: [priceView(prices, null), grid({}, n)] };
        },
      },
    ],

    quiz: [
      {
        q: 'In the two-state stock DP, why is <code>hold</code> initialised to negative infinity and not 0?',
        options: [
          'To avoid integer overflow',
          'Because we cannot own a share before buying; 0 would mean owning a free share',
          'Because prices can be negative',
          'It makes the loop run faster',
        ],
        answer: 1,
        explain: 'hold is the best money while owning a share. Before any purchase that state is unreachable. Setting it to 0 pretends we own a share for free and produces profit from nothing.',
      },
      {
        q: 'Unlimited transactions, no fee, prices [1, 2, 3, 0, 2]. What is the maximum profit?',
        options: ['2', '3', '4', '5'],
        answer: 2,
        explain: 'Buy 1 sell 3 (profit 2), buy 0 sell 2 (profit 2): total 4. Equivalent to summing every positive day-to-day gain: the daily changes are +1, +1, -3, +2, so 1+1+2 = 4.',
      },
      {
        q: 'Unlimited transactions with fee 2 charged per sale, prices [1, 3, 2, 8, 4, 9]. Maximum profit?',
        options: ['8', '7', '10', '6'],
        answer: 0,
        explain: 'Buy 1, sell 8: 7 - 2 = 5. Buy 4, sell 9: 5 - 2 = 3. Total 8. Trading on every small rise is worse because each trade costs 2.',
      },
      {
        q: 'With a one-day cooldown after selling, prices [1, 2, 3, 0, 2]. Maximum profit?',
        options: ['4', '2', '5', '3'],
        answer: 3,
        explain: 'Buy at 1, sell at 2 on day 1 (profit 1), rest on day 2 (cooldown), buy at 0 on day 3, sell at 2 on day 4 (profit 2): total 3. The unrestricted answer 4 needs selling at 3 on day 2 and buying at 0 on day 3, which breaks the cooldown. The alternative "buy 1, sell 3" earns only 2 and leaves day 3 blocked, so it is worse.',
      },
      {
        q: 'You may do at most k transactions with k = 10<sup>9</sup> and n = 1000 prices. What is the right way to handle it?',
        options: [
          'Allocate a (k+1) x n table',
          'Since k >= n/2 the limit never binds; use the unlimited O(n) solution',
          'Return 0 because k is too large',
          'Use recursion with memo on k',
        ],
        answer: 1,
        explain: 'A transaction needs at least two days, so more than n/2 transactions are never useful. For k at least n/2 the answer equals the unlimited-transactions answer, which needs O(n) time and O(1) space.',
      },
      {
        q: 'What is the time complexity of the at-most-k DP using the running <code>best = max(dp[t-1][j] - P[j])</code> trick?',
        options: ['O(n)', 'O(n·k)', 'O(n²·k)', 'O(2^n)'],
        answer: 1,
        explain: 'There are k+1 rows and n columns and each cell is computed in O(1) because best is maintained incrementally. Without the trick, each cell scans all earlier buy days and the total is O(n²·k).',
      },
      {
        q: 'Single transaction (k = 1) on prices [7, 6, 4, 3, 1]. What does the DP return, and why?',
        options: [
          '0, because every sale would lose money so we do not trade',
          '-6, we must buy first day and sell last',
          '6, buy at 1 and sell at 7',
          '1, the minimum price',
        ],
        answer: 0,
        explain: '"Do nothing" (stay in cash) is always an allowed move, and prices only fall, so any trade loses money. You cannot sell before you buy, so 6 is impossible. The result is 0.',
      },
    ],

    problems: [
      { title: 'Best Time to Buy and Sell Stock', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', difficulty: 'Easy', note: 'k = 1: track the minimum price so far.' },
      { title: 'Best Time to Buy and Sell Stock II', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/', difficulty: 'Medium', note: 'Unlimited: hold/cash, or sum of positive differences.' },
      { title: 'Best Time to Buy and Sell Stock with Transaction Fee', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-transaction-fee/', difficulty: 'Medium', note: 'Subtract the fee on the sell transition.' },
      { title: 'Best Time to Buy and Sell Stock with Cooldown', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/', difficulty: 'Medium', note: 'Three states: hold, sold, rest.' },
      { title: 'Best Time to Buy and Sell Stock III', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/', difficulty: 'Hard', note: 'At most 2 transactions: four running values or the k-table with k = 2.' },
      { title: 'Best Time to Buy and Sell Stock IV', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/', difficulty: 'Hard', note: 'k transactions; if k >= n/2 fall back to unlimited.' },
    ],
  });
})();
