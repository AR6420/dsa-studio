// Unit: dp-a  (dp-intro, dp-1d, coin-change, grid-dp, knapsack)
(function () {
  const { util } = DSA;

  // ---------------------------------------------------------------- dp-intro
  // Fibonacci call tree generator shared by the naive and memoised tabs.
  function* fibTree(n, memoOn) {
    if (!Number.isInteger(n) || n < 0 || n > (memoOn ? 10 : 8)) throw new Error(memoOn ? 'Use n from 0 to 10.' : 'Use n from 0 to 8 (the naive tree explodes quickly).');
    const L = memoOn ? { entry: 1, base: 2, hit: 3, rec: 4 } : { entry: 1, base: 2, hit: 3, rec: 3 };
    const memo = {};
    const fin = {};
    const stack = [];
    let root = null, idc = 0, calls = 0, hits = 0;
    const states = () => {
      const s = Object.assign({}, fin);
      stack.forEach((e) => { s[e.id] = 'frontier'; });
      if (stack.length) s[stack[stack.length - 1].id] = 'current';
      return s;
    };
    const views = () => {
      const v = [
        { kind: 'tree', label: memoOn ? 'Call tree (green = finished, teal = memo hit)' : 'Call tree (green = finished)', root, states: states() },
        { kind: 'stack', label: 'Call stack (top = right)', items: stack.map((e) => 'fib(' + e.k + ')') },
      ];
      if (memoOn) v.push({ kind: 'kv', label: 'memo table', keyLabel: 'n', valueLabel: 'fib(n)', data: Object.assign({}, memo) });
      return v;
    };
    function* call(k, parent) {
      const node = { id: 'c' + idc++, label: 'fib(' + k + ')', children: [] };
      if (parent) parent.children.push(node); else root = node;
      stack.push({ id: node.id, k });
      calls++;
      yield { line: L.entry, msg: `Call <code>fib(${k})</code>. Calls so far: ${calls}.`, vars: { k, calls, hits }, views: views() };
      let val;
      if (k <= 1) {
        val = k;
        fin[node.id] = 'done';
        yield { line: L.base, msg: `Base case: fib(${k}) = ${k}. Return immediately.`, vars: { k, calls, hits }, views: views() };
      } else if (memoOn && Object.prototype.hasOwnProperty.call(memo, k)) {
        val = memo[k];
        hits++;
        fin[node.id] = 'found';
        yield { line: L.hit, msg: `fib(${k}) is already in the memo = ${val}. No recursion needed!`, vars: { k, calls, hits }, views: views() };
      } else {
        const a = yield* call(k - 1, node);
        const b = yield* call(k - 2, node);
        val = a + b;
        if (memoOn) memo[k] = val;
        fin[node.id] = 'done';
        yield { line: L.rec, msg: `fib(${k}) = fib(${k - 1}) + fib(${k - 2}) = ${a} + ${b} = ${val}${memoOn ? ' and store it in memo.' : '.'}`, vars: { k, a, b, calls, hits }, views: views() };
      }
      stack.pop();
      return val;
    }
    const ans = yield* call(n, null);
    yield { line: memoOn ? 5 : 3, msg: `Done: fib(${n}) = ${ans}. Total calls = ${calls}${memoOn ? `, memo hits = ${hits}` : ''}. ${memoOn ? 'Each n was really computed once.' : 'Notice how many subtrees repeat.'}`, vars: { answer: ans, calls, hits }, views: views() };
  }

  DSA.topic({
    id: 'dp-intro',
    title: 'Intro to DP: Memoization vs Tabulation',
    level: 'intermediate',
    minutes: 45,
    summary: 'Dynamic programming = recursion that never solves the same subproblem twice, done top-down (memoization) or bottom-up (tabulation).',
    tags: ['dynamic programming', 'memoization', 'tabulation', 'fibonacci'],
    prereqs: ['recursion', 'big-o'],

    glance: {
      idea: 'Recursion that <b>never solves the same subproblem twice</b>: save each answer the first time, then look it up instead of recomputing.',
      analogy: 'writing answers on a cheat sheet while doing homework, so a repeated question is a glance, not a re-solve.',
      steps: [
        'Name the <b>state</b>: the few numbers that identify one subproblem (here just <code>n</code>).',
        'Write the plain recursion: big answer = combine smaller answers (the <b>recurrence</b>).',
        '<b>Memoization</b> (top-down): before computing, check the cache; after computing, store the result.',
        '<b>Tabulation</b> (bottom-up): fill a table from the base cases upward, in an order that has dependencies ready.',
        'Cost = (number of states) x (work per state). Keep only the last few cells if that is all you read.',
      ],
      when: [
        'Brute-force recursion that asks the <i>same</i> question again and again (overlapping subproblems).',
        'Wording like "count the ways", "minimum / maximum cost", "is it possible", "longest ...".',
        'The choice at each step depends only on a small state, e.g. an index or a remaining amount.',
      ],
      gotchas: [
        'The memo key must capture the <b>whole</b> state. Caching by <code>i</code> when the answer depends on <code>(i, j)</code> gives silently wrong answers.',
        'Deep memoized recursion (n around 10^5) overflows the stack in Python; use a loop.',
        'Reset the cache between test cases.',
        'Forgetting a base case gives infinite recursion or an out-of-range index.',
      ],
    },
    story: [
      { title: 'A slow recursion', html: `<p class="big">Fibonacci by recursion is correct, but painfully slow.</p><p>Fibonacci numbers: 0, 1, 1, 2, 3, 5, 8, ... Each one is the sum of the two before it.</p><div class="eg">fib(n) = fib(n-1) + fib(n-2)
fib(0) = 0,  fib(1) = 1</div><p>It is short and right. Yet <code>fib(40)</code> makes about 300 million calls. Why so many?</p>` },
      { title: 'The same work, again and again', html: `<p>Draw the calls for <code>fib(5)</code>:</p><div class="eg">fib(5)
├ fib(4)
│ ├ fib(3) ...
│ └ fib(2)
└ fib(3) ...   ← same as above!</div><p><code>fib(3)</code> is solved twice, <code>fib(2)</code> three times. The repeats multiply at every level.</p>` },
      { title: 'The fix: remember answers', html: `<p>Keep a <dfn title="A lookup table of answers already computed, e.g. a dictionary">memo</dfn>. Before working, peek into it.</p><div class="eg">fib(3) asked again?
memo[3] = 2  →  answer instantly</div><p>Every <code>n</code> is now computed <b>once</b>. That is <b>dynamic programming</b>: recursion plus "never solve the same thing twice".</p>` },
      { title: 'Two ways to do it', html: `<p><b>Top-down (memoization):</b> keep the recursion, add a memo.</p><p><b>Bottom-up (tabulation):</b> skip recursion; fill a table from the start.</p><div class="eg">dp[0]=0  dp[1]=1
dp[2]=1  dp[3]=2  dp[4]=3  dp[5]=5</div><p>Each cell is just the two cells before it. Same speed, no recursion.</p>` },
      { title: 'How fast is it?', html: `<p>Count the <dfn title="A distinct subproblem, here one value of n">states</dfn> and the work per state.</p><div class="eg">naive:  about 1.6^n calls  (n=40: 300 million)
DP:     n states x 1 step = n steps (n=40: 40)</div><p>Only the last two cells are ever read, so you can even keep just two variables: constant memory, O(1).</p>` },
      { title: 'Spot it, then try it', html: `<p class="big">Same question asked repeatedly? Cache it.</p><p>Recipe: find the <b>state</b>, say what <code>dp[state]</code> means in words, write the <dfn title="A rule that builds a bigger answer from smaller ones, e.g. fib(n) = fib(n-1) + fib(n-2)">recurrence</dfn>, set the <dfn title="The smallest cases, answered directly with no recursion, e.g. fib(0) = 0 and fib(1) = 1">base cases</dfn>.</p><p>Press <b>Play</b> and compare the naive tree with the memoized one: the repeated branches vanish.</p>` },
    ],

    lesson: [
      {
        h: 'The problem DP solves',
        html: `<p>Write the textbook recursion for Fibonacci: <code>fib(n) = fib(n-1) + fib(n-2)</code>. It is correct, short, and terrible: <code>fib(40)</code> takes around 300 million calls. Why? Look at the call tree. <code>fib(5)</code> calls <code>fib(4)</code> and <code>fib(3)</code>; <code>fib(4)</code> <i>also</i> calls <code>fib(3)</code>. The same subproblem is solved again and again, and the repetition compounds at every level, giving about <code>1.6^n</code> calls.</p>
        <p><b>Dynamic programming is the cure:</b> solve each distinct subproblem once, remember the answer, and reuse it. Fibonacci has only <code>n+1</code> distinct subproblems (<code>fib(0)</code> .. <code>fib(n)</code>), so the exponential tree collapses into a straight line of <code>n</code> real computations.</p>
        <div class="callout">DP is not a data structure and not one algorithm. It is a <b>method</b>: define the subproblems, write how a big one is built from smaller ones (the <i>recurrence</i>), and make sure nothing is computed twice.</div>`,
      },
      {
        h: 'When does DP apply? Two properties',
        html: `<ul>
        <li><b>Overlapping subproblems</b>: the recursion keeps asking the same question. If every subproblem were distinct (like merge sort splitting an array into disjoint halves) caching would not help; that is plain divide and conquer.</li>
        <li><b>Optimal substructure</b>: the answer to a big problem can be assembled from the answers to smaller subproblems. For "fewest coins to make 11", the best solution that uses a coin of 5 must contain a best solution for 6.</li></ul>
        <p>Typical wording in interviews: "count the number of ways...", "minimum / maximum cost to reach...", "is it possible to...", "longest / shortest ... subsequence". Brute force is exponential (try everything), but the choices at each step depend only on a small <i>state</i>. If you can name that state, you have a DP.</p>`,
      },
      {
        h: 'Two ways to implement it',
        html: `<table><tr><th></th><th>Memoization (top-down)</th><th>Tabulation (bottom-up)</th></tr>
        <tr><td>Idea</td><td>Write the natural recursion, add a cache</td><td>Fill a table from the smallest subproblems upward</td></tr>
        <tr><td>Order</td><td>Decided by the recursion itself</td><td>You choose the loop order, it must respect dependencies</td></tr>
        <tr><td>Computes</td><td>Only states actually reached</td><td>Every state in the table</td></tr>
        <tr><td>Overhead</td><td>Recursive calls, risk of stack overflow (depth n)</td><td>Plain loops, usually faster, easy to shrink memory</td></tr>
        <tr><td>Best when</td><td>Many states are unreachable, recurrence is awkward</td><td>All states needed, you want O(1)/O(row) space</td></tr></table>
        <p>Both give the same asymptotic time: <b>(number of states) x (work per state)</b>. This single formula is how you analyse every DP in this course.</p>`,
      },
      {
        h: 'Worked example: fib(5)',
        html: `<p>Naive recursion makes 15 calls for <code>fib(5)</code>. With a memo (dictionary from n to answer) the calls are:</p>
        <table><tr><th>Call</th><th>What happens</th><th>memo afterwards</th></tr>
        <tr><td>fib(5) &rarr; fib(4) &rarr; fib(3) &rarr; fib(2) &rarr; fib(1)</td><td>dive to the base case, returns 1</td><td>{}</td></tr>
        <tr><td>fib(0)</td><td>base case, returns 0</td><td>{}</td></tr>
        <tr><td>fib(2) done</td><td>1 + 0 = 1, store</td><td>{2:1}</td></tr>
        <tr><td>fib(1) (from fib(3))</td><td>base case</td><td>{2:1}</td></tr>
        <tr><td>fib(3) done</td><td>1 + 1 = 2, store</td><td>{2:1, 3:2}</td></tr>
        <tr><td>fib(2) (from fib(4))</td><td><b>memo hit</b>, no recursion</td><td>same</td></tr>
        <tr><td>fib(4) done</td><td>2 + 1 = 3, store</td><td>{2:1, 3:2, 4:3}</td></tr>
        <tr><td>fib(3) (from fib(5))</td><td><b>memo hit</b></td><td>same</td></tr>
        <tr><td>fib(5) done</td><td>3 + 2 = 5, store</td><td>{..., 5:5}</td></tr></table>
        <p>9 calls instead of 15, and the gap explodes as n grows (2n-1 calls vs about 1.6^n). Open the visualizer tabs to watch both trees grow.</p>`,
      },
      {
        h: 'The 5-step recipe for any DP',
        html: `<ol>
        <li><b>State</b>: what minimal information identifies a subproblem? (<code>n</code>; or <code>(i, j)</code>; or <code>(index, remaining capacity)</code>)</li>
        <li><b>Meaning</b>: say in one English sentence what <code>dp[state]</code> stores, e.g. "the fewest coins to make amount a". Most wrong DPs are wrong here.</li>
        <li><b>Recurrence</b>: express <code>dp[state]</code> using smaller states (look at the <i>last decision</i>).</li>
        <li><b>Base cases</b>: the states that need no recursion.</li>
        <li><b>Order and answer</b>: iterate so dependencies are ready (or recurse with a memo); name which state holds the final answer.</li></ol>
        <p><b>Correctness</b> is an induction: base states are right, and if every smaller state is right then the recurrence makes the bigger one right, because it considers all possible last decisions and combines optimal sub-answers.</p>`,
      },
      {
        h: 'Pitfalls and interview tips',
        html: `<ul>
        <li><b>Depth limits</b>: memoized recursion of depth 10^5 overflows Python's stack (default limit ~1000). Use <code>sys.setrecursionlimit</code> carefully or switch to tabulation.</li>
        <li><b>Memo key must capture the whole state.</b> If the answer depends on (i, j) but you cache by i only, you get silently wrong answers.</li>
        <li><b>Mutable defaults / global caches</b>: clear or recreate the cache per test case.</li>
        <li><b>Space optimisation</b>: if <code>dp[i]</code> needs only the last k values, keep a window of k values. Fibonacci goes from O(n) to O(1) space with two variables.</li>
        <li><b>How to start in an interview</b>: write the brute-force recursion first, define its parameters (that is your state), then add a cache. Converting to bottom-up is the optional second step.</li>
        <li>Greedy vs DP: if a locally best choice can be proven safe, greedy is faster. If you cannot prove it (coin change with arbitrary coins), use DP.</li></ul>`,
      },
    ],
    takeaways: [
      'DP = brute-force recursion + never solving the same subproblem twice.',
      'Needs <b>overlapping subproblems</b> and <b>optimal substructure</b>.',
      'Memoization = top-down with a cache; tabulation = bottom-up with a table. Same complexity: <b>states x work per state</b>.',
      'Always define the state and say in words what <code>dp[state]</code> means before writing the recurrence.',
      'If <code>dp[i]</code> only needs the previous few entries, shrink the table to O(1) space.',
    ],

    pseudocode: [
      'memo fib(n):                    // top-down',
      '  if n <= 1: return n',
      '  if n in memo: return memo[n]',
      '  memo[n] = fib(n-1) + fib(n-2)',
      '  return memo[n]',
    ],

    code: {
      python: `
import sys
sys.setrecursionlimit(10000)

def fib_naive(n):                       # O(2^n) time, O(n) stack
    return n if n <= 1 else fib_naive(n - 1) + fib_naive(n - 2)

def fib_memo(n, memo=None):             # top-down: O(n) time, O(n) space
    if memo is None:
        memo = {}
    if n <= 1:
        return n
    if n in memo:
        return memo[n]
    memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    return memo[n]

def fib_tab(n):                         # bottom-up table: O(n) time, O(n) space
    if n <= 1:
        return n
    dp = [0] * (n + 1)
    dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]

def fib_opt(n):                         # O(n) time, O(1) space
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

assert [fib_naive(i) for i in range(10)] == [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
assert fib_memo(50) == fib_tab(50) == fib_opt(50) == 12586269025
print(fib_memo(30), fib_tab(30), fib_opt(30))  # 832040 832040 832040
`,
      java: `
import java.util.*;

public class FibDP {
    static long fibMemo(int n, long[] memo) {       // top-down
        if (n <= 1) return n;
        if (memo[n] != -1) return memo[n];
        return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
    }

    static long fibTab(int n) {                     // bottom-up table
        if (n <= 1) return n;
        long[] dp = new long[n + 1];
        dp[1] = 1;
        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
        return dp[n];
    }

    static long fibOpt(int n) {                     // O(1) space
        long a = 0, b = 1;
        for (int i = 0; i < n; i++) { long t = a + b; a = b; b = t; }
        return a;
    }

    public static void main(String[] args) {
        int n = 50;
        long[] memo = new long[n + 1];
        Arrays.fill(memo, -1);
        System.out.println(fibMemo(n, memo) + " " + fibTab(n) + " " + fibOpt(n)); // 12586269025 x3
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

long long fibMemo(int n, vector<long long>& memo) {   // top-down
    if (n <= 1) return n;
    if (memo[n] != -1) return memo[n];
    return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
}

long long fibTab(int n) {                              // bottom-up table
    if (n <= 1) return n;
    vector<long long> dp(n + 1, 0);
    dp[1] = 1;
    for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}

long long fibOpt(int n) {                              // O(1) space
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) { long long t = a + b; a = b; b = t; }
    return a;
}

int main() {
    int n = 50;
    vector<long long> memo(n + 1, -1);
    cout << fibMemo(n, memo) << " " << fibTab(n) << " " << fibOpt(n) << "\\n";
}
`,
    },

    complexity: [
      { label: 'Naive recursion', time: 'O(2^n)', space: 'O(n)', note: 'about 1.6^n calls: same subproblems recomputed' },
      { label: 'Memoization', time: 'O(n)', space: 'O(n)', note: 'n states, O(1) work each; recursion depth n' },
      { label: 'Tabulation', time: 'O(n)', space: 'O(n)', note: 'no recursion overhead' },
      { label: 'Rolling variables', time: 'O(n)', space: 'O(1)', note: 'keep only the last two values' },
    ],
    complexityNote: '<p>General DP formula: <b>time = (number of states) x (transitions per state)</b>. Space = size of the table (often reducible by keeping only the rows/entries still needed).</p>',

    viz: [
      {
        title: 'Naive recursion tree',
        legend: { current: 'call running right now', frontier: 'waiting on a smaller call', done: 'finished, answer returned' },
        inputs: [{ name: 'n', label: 'n (0 to 8)', type: 'number', default: '5' }],
        presets: [{ label: 'n = 4', values: { n: '4' } }, { label: 'n = 6', values: { n: '6' } }, { label: 'n = 8 (67 calls)', values: { n: '8' } }],
        random: () => ({ n: String(util.randInt(3, 7)) }),
        pseudocode: ['fib(n):', '  if n <= 1: return n', '  return fib(n-1) + fib(n-2)'],
        run: function* ({ n }) { yield* fibTree(n, false); },
      },
      {
        title: 'Memoized (top-down)',
        legend: { current: 'call running right now', frontier: 'waiting on a smaller call', done: 'finished, answer returned', found: 'memo hit: answer reused' },
        inputs: [{ name: 'n', label: 'n (0 to 10)', type: 'number', default: '6' }],
        presets: [{ label: 'n = 5', values: { n: '5' } }, { label: 'n = 8', values: { n: '8' } }, { label: 'n = 10', values: { n: '10' } }],
        random: () => ({ n: String(util.randInt(4, 10)) }),
        pseudocode: ['fib(n):', '  if n <= 1: return n', '  if n in memo: return memo[n]', '  memo[n] = fib(n-1) + fib(n-2)', '  return memo[n]'],
        run: function* ({ n }) { yield* fibTree(n, true); },
      },
      {
        title: 'Tabulation (bottom-up)',
        legend: { current: 'cell being filled', compare: 'the two cells it adds', done: 'filled and final', found: 'just computed' },
        inputs: [{ name: 'n', label: 'n (0 to 20)', type: 'number', default: '10' }],
        presets: [{ label: 'n = 6', values: { n: '6' } }, { label: 'n = 15', values: { n: '15' } }],
        random: () => ({ n: String(util.randInt(5, 18)) }),
        pseudocode: ['dp[0] = 0; dp[1] = 1', 'for i in 2..n:', '  dp[i] = dp[i-1] + dp[i-2]', 'return dp[n]'],
        run: function* ({ n }) {
          if (!Number.isInteger(n) || n < 0 || n > 20) throw new Error('Use n from 0 to 20.');
          const size = Math.max(n + 1, 2);
          const dp = new Array(size).fill(null);
          const states = {};
          const view = (st, ptr) => [
            { kind: 'array', label: 'dp table (index = n)', items: dp, states: Object.assign({}, states, st), pointers: ptr },
          ];
          dp[0] = 0; dp[1] = 1;
          states[0] = 'done'; states[1] = 'done';
          yield { line: 1, msg: 'Base cases: dp[0] = 0 and dp[1] = 1. Everything else is built from these.', vars: { n }, views: view({}) };
          for (let i = 2; i <= n; i++) {
            yield { line: 2, msg: `Compute dp[${i}] from the two cells before it.`, vars: { i, 'dp[i-1]': dp[i - 1], 'dp[i-2]': dp[i - 2] }, views: view({ [i]: 'current', [i - 1]: 'compare', [i - 2]: 'compare' }, { i }) };
            dp[i] = dp[i - 1] + dp[i - 2];
            states[i] = 'done';
            yield { line: 3, msg: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}.`, vars: { i, 'dp[i]': dp[i] }, views: view({ [i]: 'found' }, { i }) };
          }
          yield { line: 4, msg: `Answer: fib(${n}) = ${dp[n]}. Only the last two cells were ever needed, so O(1) space is possible.`, vars: { n, answer: dp[n] }, views: view({ [n]: 'found' }) };
        },
      },
    ],

    quiz: [
      { q: 'Which two properties must a problem have for dynamic programming to help?', options: ['Sorted input and a greedy choice', 'Overlapping subproblems and optimal substructure', 'A graph with cycles and positive weights', 'Disjoint subproblems and a divide step'], answer: 1, explain: 'Overlap is what makes caching pay off; optimal substructure lets a big answer be built from smaller optimal answers. Disjoint subproblems (merge sort) give plain divide and conquer.' },
      { q: 'With memoization, how many calls (including memo hits and base cases) does <code>fib(5)</code> make?', options: ['5', '6', '9', '15'], answer: 2, explain: 'fib5, fib4, fib3, fib2, fib1, fib0, fib1, then memo hits fib2 and fib3: 9 calls = 2n-1. The naive version makes 15.' },
      { q: 'What is the minimum extra space for a bottom-up <code>fib(n)</code>?', options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'], answer: 3, explain: 'dp[i] depends only on dp[i-1] and dp[i-2], so two variables are enough.' },
      { q: 'Which description is memoization?', options: ['Top-down recursion plus a cache of results', 'Filling a table from the smallest subproblem upward', 'Sorting the input first', 'Choosing the locally best option each step'], answer: 0, explain: 'Memoization keeps the natural recursion and stores each computed answer; tabulation is the bottom-up loop version.' },
      { q: 'What is <code>fib(7)</code> if fib(0)=0, fib(1)=1?', options: ['8', '13', '21', '11'], answer: 1, explain: '0, 1, 1, 2, 3, 5, 8, 13: index 7 holds 13.' },
      { q: 'Why might memoized recursion fail for n = 100000 in Python while tabulation works?', options: ['Dictionaries are slow', 'Python cannot add big numbers', 'Recursion depth n exceeds the call-stack limit', 'Tabulation uses less time'], answer: 2, explain: 'Top-down recursion goes n levels deep; Python caps recursion near 1000 by default. A loop has no such limit.' },
      { q: 'What is the time complexity of memoized <code>fib(n)</code>?', options: ['O(n)', 'O(2^n)', 'O(n^2)', 'O(log n)'], answer: 0, explain: 'There are n+1 distinct states and each is computed once with O(1) work: states x work per state = O(n).' },
    ],

    problems: [
      { title: 'Fibonacci Number', url: 'https://leetcode.com/problems/fibonacci-number/', difficulty: 'Easy', note: 'Write naive, memo, bottom-up, then O(1) space versions.' },
      { title: 'Climbing Stairs', url: 'https://leetcode.com/problems/climbing-stairs/', difficulty: 'Easy', note: 'Same recurrence as Fibonacci: ways(n) = ways(n-1) + ways(n-2).' },
      { title: 'N-th Tribonacci Number', url: 'https://leetcode.com/problems/n-th-tribonacci-number/', difficulty: 'Easy', note: 'Three previous values: keep a window of three.' },
      { title: 'Pascal\'s Triangle', url: 'https://leetcode.com/problems/pascals-triangle/', difficulty: 'Easy', note: 'Each cell = two cells of the previous row (a 2D DP).' },
      { title: 'Min Cost Climbing Stairs', url: 'https://leetcode.com/problems/min-cost-climbing-stairs/', difficulty: 'Easy', note: 'dp[i] = cost[i] + min(dp[i-1], dp[i-2]); answer is the min of the last two.' },
      { title: 'Unique Paths', url: 'https://leetcode.com/problems/unique-paths/', difficulty: 'Medium', note: 'State is (row, col); try top-down memo first.' },
    ],
  });

  // ---------------------------------------------------------------- dp-1d
  DSA.topic({
    id: 'dp-1d',
    title: '1D DP: Stairs & House Robber',
    level: 'beginner',
    minutes: 45,
    summary: 'When each answer depends only on a few earlier answers in one line: climbing stairs counts ways, house robber picks the best non-adjacent sum.',
    tags: ['dynamic programming', '1D DP', 'climbing stairs', 'house robber'],
    prereqs: ['dp-intro'],

    glance: {
      idea: 'One index is the whole state: <code>dp[i]</code> is the answer for the first <i>i</i> items, built from the last one or two cells by asking "what was my <b>last decision</b>?"',
      analogy: 'climbing a ladder where you only need to know how you could have arrived from the last rung or two.',
      steps: [
        'Say in words what <code>dp[i]</code> means (ways to reach step i, or best loot from houses 0..i).',
        'Ask: what was the last move? Each option points to a smaller prefix.',
        'Stairs: <code>dp[i] = dp[i-1] + dp[i-2]</code>. House robber: <code>dp[i] = max(dp[i-1], dp[i-2] + a[i])</code>.',
        'Set base cases (<code>dp[0]</code>, <code>dp[1]</code>), loop left to right, answer is the last cell.',
        'Time O(n). Only two cells are read, so keep two variables for O(1) space.',
      ],
      when: [
        '"No two adjacent", "skip or take", "at most one of every neighbouring pair".',
        '"Number of ways to reach step n" using a small set of jump sizes.',
        '"Minimum cost to reach the end" where you step from i-1 or i-2.',
        'The choice at i only touches i-1 or i-2: a constant window.',
      ],
      gotchas: [
        'Stairs base: <code>dp[0] = 1</code> (one way to do nothing), not 0.',
        'House robber with n = 1 or 2: <code>dp[1] = max(a[0], a[1])</code> needs n &gt;= 2.',
        'Circular street: run twice (without first, without last) and take the max.',
        'Rolling variables: update <code>prev2, prev1</code> together, in the right order.',
      ],
    },
    story: [
      { title: 'One line of answers', html: `<p class="big">Sometimes each answer needs only the one or two answers just before it.</p><p>Then the whole table is a single row: <code>dp[i]</code> = the answer for "the first <i>i</i> items" or "reaching spot <i>i</i>".</p><div class="eg">dp = [ ?, ?, ?, ?, ? ]
       0  1  2  3  4</div>` },
      { title: 'Find the last decision', html: `<p>The trick: ask <b>"what was my last move?"</b></p><div class="eg">Reach step 5?
  last move was 1 step (from 4)
  or 2 steps (from 3)</div><p>Each option is a smaller problem you already solved. Combine them.</p>` },
      { title: 'Climbing stairs', html: `<p>You may climb 1 or 2 steps. How many ways to reach step <i>n</i>?</p><div class="eg">dp[i] = dp[i-1] + dp[i-2]
dp: 1 1 2 3 5 8
i:  0 1 2 3 4 5</div><p>Ways via a 1-step plus ways via a 2-step, and the two groups never overlap. Start with <code>dp[0] = 1</code>: one way to stand on the ground (do nothing). It is Fibonacci again.</p>` },
      { title: 'House robber', html: `<p>Rob houses in a row, never two neighbours. Maximize money. At house <i>i</i> you choose:</p><div class="eg">skip it: dp[i-1]
rob it:  dp[i-2] + a[i]
dp[i] = the bigger one</div><p>Robbing house <i>i</i> forbids house <i>i-1</i>, so you jump back two.</p>` },
      { title: 'A tiny trace', html: `<p>Houses <code>[2, 7, 9, 3, 1]</code>:</p><div class="eg">dp[0] = 2
dp[1] = max(2, 7)        = 7
dp[2] = max(7, 2+9)      = 11
dp[3] = max(11, 7+3)     = 11
dp[4] = max(11, 11+1)    = 12</div><p>Answer: <b>12</b> (houses 0, 2, 4).</p>` },
      { title: 'Cost and a memory saver', html: `<p>One loop over <i>n</i> cells, one step each: about <b>n</b> steps. 1,000 houses is about 1,000 steps.</p><p>Each cell reads only the last two, so keep two variables instead of a table: O(1) memory.</p><p class="big">Try the visualizer: change the houses and watch skip vs rob.</p>` },
    ],

    lesson: [
      {
        h: 'The shape of a 1D DP',
        html: `<p>A 1D DP has one index as its state: <code>dp[i]</code> is the answer for "the first i items" or "reaching position i". The recurrence looks <i>backwards</i> a fixed number of steps (or at all earlier positions). Because the state is a single number, the table is a plain array and the loop is one <code>for</code>.</p>
        <p>The skill is finding the <b>last decision</b>. To count ways to reach step i, ask "what was my last move?" To maximise loot from the first i houses, ask "did I rob the last house or not?" Each answer to that question points to a smaller subproblem.</p>`,
      },
      {
        h: 'Climbing Stairs',
        html: `<p>You climb n stairs taking 1 or 2 steps at a time. How many distinct ways are there?</p>
        <p><b>State:</b> <code>dp[i]</code> = number of ways to stand on step i. <b>Last move:</b> either a 1-step from i-1 or a 2-step from i-2, and these two groups never overlap, so we add them: <code>dp[i] = dp[i-1] + dp[i-2]</code>. <b>Base:</b> <code>dp[0] = 1</code> (one way to do nothing), <code>dp[1] = 1</code>.</p>
        <table><tr><th>i</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr>
        <tr><td>dp[i]</td><td>1</td><td>1</td><td>2</td><td>3</td><td>5</td><td>8</td><td>13</td></tr></table>
        <p>It is Fibonacci in disguise. <b>Generalisation:</b> if you may take 1..k steps, <code>dp[i] = dp[i-1] + ... + dp[i-k]</code>, which costs O(n k). The visualizer's second tab lets you change k. The same pattern with a different set of allowed jumps (say {1, 3, 5}) covers many "count the ways" questions; just sum <code>dp[i-s]</code> over every allowed step s with <code>s &lt;= i</code>.</p>`,
      },
      {
        h: 'House Robber',
        html: `<p>Houses in a row hold <code>a[0..n-1]</code> money. You may not rob two adjacent houses. Maximise the total.</p>
        <p><b>State:</b> <code>dp[i]</code> = best loot using houses <code>0..i</code>. <b>Last decision at house i:</b></p>
        <ul><li><b>Skip it</b>: best of the first i-1 houses = <code>dp[i-1]</code>.</li>
        <li><b>Rob it</b>: then house i-1 is forbidden, so <code>a[i] + dp[i-2]</code>.</li></ul>
        <p><code>dp[i] = max(dp[i-1], dp[i-2] + a[i])</code>. Base: <code>dp[0] = a[0]</code>, <code>dp[1] = max(a[0], a[1])</code>.</p>
        <p>Trace for <code>[2, 7, 9, 3, 1]</code>:</p>
        <table><tr><th>i</th><th>a[i]</th><th>skip = dp[i-1]</th><th>rob = dp[i-2]+a[i]</th><th>dp[i]</th></tr>
        <tr><td>0</td><td>2</td><td>-</td><td>-</td><td>2</td></tr>
        <tr><td>1</td><td>7</td><td>-</td><td>-</td><td>7</td></tr>
        <tr><td>2</td><td>9</td><td>7</td><td>2+9 = 11</td><td>11</td></tr>
        <tr><td>3</td><td>3</td><td>11</td><td>7+3 = 10</td><td>11</td></tr>
        <tr><td>4</td><td>1</td><td>11</td><td>11+1 = 12</td><td><b>12</b></td></tr></table>
        <p>Answer 12 (houses 0, 2, 4). To recover <i>which</i> houses, walk back from the end: if <code>dp[i] == dp[i-1]</code> the house was skipped, otherwise it was robbed and you jump to <code>i-2</code>. The visualizer highlights the chosen houses.</p>`,
      },
      {
        h: 'Why it is correct, and O(1) space',
        html: `<p><b>Invariant:</b> after iteration i, <code>dp[i]</code> is the true optimum for the prefix <code>0..i</code>. Proof by induction: any optimal plan for the prefix either robs house i (then its rest is a valid plan for <code>0..i-2</code>, at most <code>dp[i-2]</code>, and that plan can be extended) or does not (then it is a plan for <code>0..i-1</code>). We take the larger, so we get the optimum.</p>
        <p>Since <code>dp[i]</code> reads only <code>dp[i-1]</code> and <code>dp[i-2]</code>, keep two variables:</p>
        <pre>prev2, prev1 = 0, 0
for x in a:
    prev2, prev1 = prev1, max(prev1, prev2 + x)
return prev1</pre>
        <p>Starting both at 0 means "zero houses give zero loot", which removes the special base cases for n = 1 and n = 2.</p>`,
      },
      {
        h: 'Variants and how to spot them',
        html: `<ul>
        <li><b>House Robber II (circular street)</b>: first and last are neighbours. Run the linear solution twice, on <code>a[0..n-2]</code> and on <code>a[1..n-1]</code>, take the max. Special-case n = 1.</li>
        <li><b>Delete and Earn</b>: bucket numbers by value, then it is exactly house robber on the buckets (taking value v forbids v-1 and v+1).</li>
        <li><b>Min Cost Climbing Stairs</b>: <code>dp[i] = cost[i] + min(dp[i-1], dp[i-2])</code>; the answer is <code>min(dp[n-1], dp[n-2])</code> since you may step off from either of the last two.</li>
        <li><b>Decode Ways</b>: count ways with one- or two-character jumps that must be valid letters.</li>
        <li><b>Edge cases</b>: n = 0 or 1, zeros and negative values, all houses equal. In house robber with negative numbers you may rob nothing, so the max should include 0 (not the case in the classic statement where values are non-negative).</li></ul>
        <div class="callout"><b>Interview signal:</b> "no two adjacent", "at most one of each consecutive pair", "number of ways to reach step n using steps from a small set", "min cost to reach the end". If the choice at i only interacts with i-1 or i-2, it is a 1D DP with a constant window.</div>`,
      },
    ],
    takeaways: [
      'Find the <b>last decision</b>; each option leads to a smaller prefix.',
      'Climbing stairs: <code>dp[i] = dp[i-1] + dp[i-2]</code>; with k allowed steps sum the last k cells.',
      'House robber: <code>dp[i] = max(dp[i-1], dp[i-2] + a[i])</code> (skip vs rob).',
      'If only the last 1-2 cells are read, keep two variables for O(1) space.',
      'Backtrack through the table (compare dp[i] with dp[i-1]) to recover the chosen items.',
    ],

    pseudocode: [
      'houseRobber(a):',
      '  dp[0] = a[0]',
      '  dp[1] = max(a[0], a[1])',
      '  for i in 2..n-1:',
      '    rob  = dp[i-2] + a[i]',
      '    skip = dp[i-1]',
      '    dp[i] = max(rob, skip)',
      '  return dp[n-1]',
    ],

    code: {
      python: `
def climb_stairs(n, k=2):
    """Ways to climb n stairs taking 1..k steps."""
    dp = [0] * (n + 1)
    dp[0] = 1
    for i in range(1, n + 1):
        for s in range(1, min(k, i) + 1):
            dp[i] += dp[i - s]
    return dp[n]

def rob(a):
    """Max loot, no two adjacent houses. O(1) space."""
    prev2 = prev1 = 0
    for x in a:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1

def rob_circle(a):
    if len(a) == 1:
        return a[0]
    return max(rob(a[:-1]), rob(a[1:]))

def rob_table(a):
    """Table version that also returns the chosen houses."""
    n = len(a)
    dp = [0] * n
    dp[0] = a[0]
    if n > 1:
        dp[1] = max(a[0], a[1])
    for i in range(2, n):
        dp[i] = max(dp[i - 1], dp[i - 2] + a[i])
    chosen, i = [], n - 1
    while i >= 0:
        if i >= 1 and dp[i] == dp[i - 1]:
            i -= 1
        else:
            chosen.append(i)
            i -= 2
    return dp[-1], chosen[::-1]

assert climb_stairs(5) == 8 and climb_stairs(5, 3) == 13
assert rob([2, 7, 9, 3, 1]) == 12
assert rob_table([2, 7, 9, 3, 1]) == (12, [0, 2, 4])
assert rob_circle([2, 3, 2]) == 3
print(climb_stairs(10), rob([1, 2, 3, 1]))  # 89 4
`,
      java: `
public class OneDDP {
    static int climbStairs(int n, int k) {
        int[] dp = new int[n + 1];
        dp[0] = 1;
        for (int i = 1; i <= n; i++)
            for (int s = 1; s <= Math.min(k, i); s++)
                dp[i] += dp[i - s];
        return dp[n];
    }

    static int rob(int[] a, int lo, int hi) {      // houses lo..hi inclusive
        int prev2 = 0, prev1 = 0;
        for (int i = lo; i <= hi; i++) {
            int cur = Math.max(prev1, prev2 + a[i]);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }

    static int robCircle(int[] a) {
        int n = a.length;
        if (n == 1) return a[0];
        return Math.max(rob(a, 0, n - 2), rob(a, 1, n - 1));
    }

    public static void main(String[] args) {
        System.out.println(climbStairs(10, 2));              // 89
        System.out.println(rob(new int[]{2, 7, 9, 3, 1}, 0, 4)); // 12
        System.out.println(robCircle(new int[]{2, 3, 2}));   // 3
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int climbStairs(int n, int k) {
    vector<int> dp(n + 1, 0);
    dp[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int s = 1; s <= min(k, i); s++)
            dp[i] += dp[i - s];
    return dp[n];
}

int rob(const vector<int>& a, int lo, int hi) {   // houses lo..hi inclusive
    int prev2 = 0, prev1 = 0;
    for (int i = lo; i <= hi; i++) {
        int cur = max(prev1, prev2 + a[i]);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}

int robCircle(const vector<int>& a) {
    int n = a.size();
    if (n == 1) return a[0];
    return max(rob(a, 0, n - 2), rob(a, 1, n - 1));
}

int main() {
    cout << climbStairs(10, 2) << "\\n";                     // 89
    cout << rob({2, 7, 9, 3, 1}, 0, 4) << "\\n";             // 12
    cout << robCircle({2, 3, 2}) << "\\n";                   // 3
}
`,
    },

    complexity: [
      { label: 'Climbing stairs (steps 1,2)', time: 'O(n)', space: 'O(1)', note: 'O(n) with a full table' },
      { label: 'Climbing stairs (k steps)', time: 'O(n k)', space: 'O(n)', note: 'sum of k previous cells; sliding-window sum gives O(n)' },
      { label: 'House robber', time: 'O(n)', space: 'O(1)', note: 'two rolling variables; table version is O(n) space' },
      { label: 'House robber II (circular)', time: 'O(n)', space: 'O(1)', note: 'two linear passes' },
    ],

    viz: [
      {
        title: 'House Robber',
        legend: { current: 'house being decided', compare: 'rob option dp[i-2] (or cells compared)', frontier: 'the skip option dp[i-1]', done: 'best loot, final', found: 'best choice here / robbed', dim: 'skipped house' },
        inputs: [{ name: 'a', label: 'House values (0-99)', type: 'numbers', default: '2, 7, 9, 3, 1' }],
        presets: [
          { label: 'Classic', values: { a: '2, 7, 9, 3, 1' } },
          { label: 'Skip two in a row', values: { a: '6, 1, 1, 6, 1, 1, 9' } },
          { label: 'Greedy fails', values: { a: '5, 10, 5, 1, 9, 1' } },
          { label: 'Single house', values: { a: '4' } },
        ],
        random: () => ({ a: util.randArray(util.randInt(5, 9), 1, 20).join(', ') }),
        pseudocode: [
          'if n == 1: return a[0]',
          'dp[0] = a[0]',
          'dp[1] = max(a[0], a[1])',
          'for i in 2..n-1:',
          '  rob  = dp[i-2] + a[i]',
          '  skip = dp[i-1]',
          '  dp[i] = max(rob, skip)',
          'return dp[n-1]   // then trace back choices',
        ],
        run: function* ({ a }) {
          const n = a.length;
          if (n < 1 || n > 14) throw new Error('Use 1 to 14 houses.');
          if (a.some((x) => !Number.isInteger(x) || x < 0 || x > 99)) throw new Error('Use whole numbers from 0 to 99.');
          const dp = new Array(n).fill(null);
          const st = {};
          const views = (houseSt, dpSt, ptr) => [
            { kind: 'array', label: 'Houses a[i] (money)', items: a, style: 'bars', states: houseSt || {}, pointers: ptr },
            { kind: 'array', label: 'dp[i] = best loot from houses 0..i', items: dp, states: Object.assign({}, st, dpSt || {}) },
          ];
          if (n === 1) {
            dp[0] = a[0];
            yield { line: 1, msg: `Only one house (n = 1): there is nothing to choose between.`, vars: { n }, views: views({ 0: 'current' }, {}) };
            dp[0] = a[0];
            yield { line: 1, msg: `Rob it for ${a[0]}: the answer is a[0].`, vars: { answer: a[0] }, views: views({ 0: 'found' }, { 0: 'found' }) };
            return;
          }
          dp[0] = a[0]; st[0] = 'done';
          yield { line: 2, msg: `dp[0] = a[0] = ${a[0]}: with one house the best is to rob it.`, vars: { n }, views: views({ 0: 'current' }, {}) };
          dp[1] = Math.max(a[0], a[1]); st[1] = 'done';
          yield { line: 3, msg: `dp[1] = max(a[0], a[1]) = max(${a[0]}, ${a[1]}) = ${dp[1]}: of two adjacent houses, rob the richer one.`, vars: { n }, views: views({ 0: 'compare', 1: 'compare' }, {}) };
          for (let i = 2; i < n; i++) {
            const rob = dp[i - 2] + a[i], skip = dp[i - 1];
            yield { line: [5, 6], msg: `House ${i} is worth ${a[i]}. Rob it: ${dp[i - 2]} + ${a[i]} = ${rob}. Skip it: ${skip}.`, vars: { i, rob, skip }, views: views({ [i]: 'current' }, { [i - 2]: 'compare', [i - 1]: 'frontier', [i]: 'current' }, { i }) };
            dp[i] = Math.max(rob, skip); st[i] = 'done';
            yield { line: 7, msg: `dp[${i}] = max(${rob}, ${skip}) = ${dp[i]} &rarr; ${rob > skip ? 'robbing is better' : rob === skip ? 'tie, either way' : 'skipping is better'}.`, vars: { i, rob, skip, 'dp[i]': dp[i] }, views: views({ [i]: 'current' }, { [i]: 'found' }, { i }) };
          }
          yield { line: 8, msg: `Best loot = ${dp[n - 1]}. Now walk back to see which houses to rob.`, vars: { answer: dp[n - 1] }, views: views({}, { [n - 1]: 'found' }) };
          const chosen = {};
          let i = n - 1;
          while (i >= 0) {
            if (i >= 1 && dp[i] === dp[i - 1]) {
              yield { line: 8, msg: `dp[${i}] = dp[${i - 1}] = ${dp[i]}, so house ${i} was skipped.`, vars: { i }, views: views(Object.assign({}, chosen, { [i]: 'dim' }), { [i]: 'compare', [i - 1]: 'compare' }) };
              i -= 1;
            } else {
              chosen[i] = 'found';
              yield { line: 8, msg: `dp[${i}] changed here, so house ${i} was robbed (+${a[i]}). Jump back two.`, vars: { i }, views: views(Object.assign({}, chosen), { [i]: 'found' }) };
              i -= 2;
            }
          }
          const picks = Object.keys(chosen).map(Number).sort((x, y) => x - y);
          yield { line: 8, msg: `Rob houses ${picks.join(', ')} for a total of ${picks.reduce((s, k) => s + a[k], 0)}.`, vars: { answer: dp[n - 1] }, views: views(chosen, {}) };
        },
      },
      {
        title: 'Climbing Stairs (k steps)',
        legend: { current: 'step being counted', compare: 'steps you could come from', done: 'ways known', found: 'just computed' },
        inputs: [
          { name: 'n', label: 'Stairs n (1-20)', type: 'number', default: '7' },
          { name: 'k', label: 'Max step size k (1-5)', type: 'number', default: '2' },
        ],
        presets: [
          { label: 'n=7, steps 1-2 (Fibonacci)', values: { n: '7', k: '2' } },
          { label: 'n=8, steps 1-3', values: { n: '8', k: '3' } },
          { label: 'n=10, steps 1-4', values: { n: '10', k: '4' } },
        ],
        random: () => ({ n: String(util.randInt(5, 14)), k: String(util.randInt(2, 4)) }),
        pseudocode: [
          'dp[0] = 1                     // one way to stay put',
          'for i in 1..n:',
          '  dp[i] = 0',
          '  for s in 1..min(k, i):',
          '    dp[i] += dp[i-s]          // last move was a step of size s',
          'return dp[n]',
        ],
        run: function* ({ n, k }) {
          if (!Number.isInteger(n) || n < 1 || n > 20) throw new Error('n must be 1 to 20.');
          if (!Number.isInteger(k) || k < 1 || k > 5) throw new Error('k must be 1 to 5.');
          const dp = new Array(n + 1).fill(null);
          const st = {};
          const view = (s, ptr) => [{ kind: 'array', label: 'dp[i] = ways to reach step i', items: dp, states: Object.assign({}, st, s), pointers: ptr }];
          dp[0] = 1; st[0] = 'done';
          yield { line: 1, msg: 'dp[0] = 1: there is exactly one way to be at the ground (do nothing).', vars: { n, k }, views: view({ 0: 'found' }) };
          for (let i = 1; i <= n; i++) {
            let sum = 0;
            const cmp = {};
            const parts = [];
            for (let s = 1; s <= Math.min(k, i); s++) { sum += dp[i - s]; cmp[i - s] = 'compare'; parts.push(dp[i - s]); }
            yield { line: [4, 5], msg: `Step ${i} can be reached from steps ${Object.keys(cmp).join(', ')}. Add their ways: ${parts.join(' + ')} = ${sum}.`, vars: { i, k, sum }, views: view(Object.assign({ [i]: 'current' }, cmp), { i }) };
            dp[i] = sum; st[i] = 'done';
            yield { line: 5, msg: `dp[${i}] = ${sum}.`, vars: { i, 'dp[i]': sum }, views: view({ [i]: 'found' }, { i }) };
          }
          yield { line: 6, msg: `There are ${dp[n]} ways to climb ${n} stairs with steps of size 1..${k}.`, vars: { answer: dp[n] }, views: view({ [n]: 'found' }) };
        },
      },
    ],

    quiz: [
      { q: 'What is the maximum loot for houses <code>[2, 7, 9, 3, 1]</code> (no two adjacent)?', options: ['10', '11', '12', '13'], answer: 2, explain: 'Rob houses 0, 2, 4: 2 + 9 + 1 = 12. Robbing 7 and 3 gives only 10; 7 + 1 gives 8.' },
      { q: 'Which recurrence solves House Robber?', options: ['dp[i] = dp[i-1] + a[i]', 'dp[i] = max(dp[i-1], dp[i-2] + a[i])', 'dp[i] = min(dp[i-1], dp[i-2]) + a[i]', 'dp[i] = dp[i-2] + dp[i-1]'], answer: 1, explain: 'Last decision: skip house i (keep dp[i-1]) or rob it (a[i] plus best of the first i-2 houses).' },
      { q: 'How many ways are there to climb 5 stairs taking 1 or 2 steps?', options: ['5', '6', '7', '8'], answer: 3, explain: 'dp = 1, 1, 2, 3, 5, 8 for n = 0..5, so 8.' },
      { q: 'Why can House Robber be solved with only two variables?', options: ['dp[i] depends only on dp[i-1] and dp[i-2]', 'The array is sorted', 'It is a greedy problem', 'Memoization removes the need for a table'], answer: 0, explain: 'A cell only reads the two cells before it, so older cells can be forgotten: O(1) space.' },
      { q: 'How do you solve House Robber II, where the first and last houses are adjacent?', options: ['Rob the first house always', 'Use the same dp and subtract a[n-1]', 'Take the max of the linear answer on a[0..n-2] and on a[1..n-1]', 'Sort the houses first'], answer: 2, explain: 'Either house 0 or house n-1 (or neither) is unrobbed; solving both linear cases covers every valid plan.' },
      { q: 'Climbing stairs where you may take 1..k steps costs how much time with the simple double loop?', options: ['O(n)', 'O(n k)', 'O(k^n)', 'O(n log k)'], answer: 1, explain: 'n states, each sums up to k previous cells.' },
      { q: 'Min Cost Climbing Stairs with <code>cost = [10, 15, 20]</code>: what is the cheapest way to reach the top (you may start on step 0 or 1 and pay the cost of each step you stand on)?', options: ['10', '25', '30', '15'], answer: 3, explain: 'Start on step 1 (pay 15) and jump two steps to the top: total 15. Starting at 0 costs 10 + 20 = 30.' },
    ],

    problems: [
      { title: 'Climbing Stairs', url: 'https://leetcode.com/problems/climbing-stairs/', difficulty: 'Easy', note: 'dp[i] = dp[i-1] + dp[i-2].' },
      { title: 'Min Cost Climbing Stairs', url: 'https://leetcode.com/problems/min-cost-climbing-stairs/', difficulty: 'Easy', note: 'Answer is the min of the last two dp values.' },
      { title: 'House Robber', url: 'https://leetcode.com/problems/house-robber/', difficulty: 'Medium', note: 'Skip vs rob; O(1) space with two variables.' },
      { title: 'House Robber II', url: 'https://leetcode.com/problems/house-robber-ii/', difficulty: 'Medium', note: 'Two linear runs: without first, without last.' },
      { title: 'Decode Ways', url: 'https://leetcode.com/problems/decode-ways/', difficulty: 'Medium', note: 'One- or two-digit jumps, each must be a valid letter; watch the zeros.' },
      { title: 'Delete and Earn', url: 'https://leetcode.com/problems/delete-and-earn/', difficulty: 'Medium', note: 'Bucket by value and it becomes House Robber.' },
      { title: 'Jump Game II', url: 'https://leetcode.com/problems/jump-game-ii/', difficulty: 'Medium', note: 'DP is O(n^2); a greedy BFS-by-levels gives O(n).' },
    ],
  });

  // ---------------------------------------------------------------- coin-change
  function checkCoins(coins, amount, maxAmt) {
    if (coins.length < 1 || coins.length > 6) throw new Error('Use 1 to 6 coin values.');
    if (coins.some((c) => !Number.isInteger(c) || c < 1 || c > 30)) throw new Error('Coins must be whole numbers from 1 to 30.');
    if (!Number.isInteger(amount) || amount < 0 || amount > maxAmt) throw new Error(`Amount must be 0 to ${maxAmt}.`);
  }

  DSA.topic({
    id: 'coin-change',
    title: 'Coin Change',
    level: 'intermediate',
    minutes: 50,
    summary: 'Fewest coins (or number of ways) to make an amount: the classic unbounded-choice DP, and the standard example of why greedy fails.',
    tags: ['dynamic programming', 'coin change', 'unbounded knapsack', 'counting'],
    prereqs: ['dp-1d'],

    glance: {
      idea: '<code>dp[a]</code> = fewest coins that make amount <i>a</i>. Try every coin as the <b>last coin</b>: <code>dp[a] = 1 + min(dp[a-c])</code>.',
      analogy: 'paying at a till: whatever the last coin you hand over, the rest of the bill was paid in the cheapest way you already knew.',
      steps: [
        'Set <code>dp[0] = 0</code> and every other amount to infinity (not reachable yet).',
        'For each amount <i>a</i> from 1 up to the target, loop over every coin <i>c</i> with <i>c &lt;= a</i>.',
        'If <code>dp[a-c]</code> is reachable, candidate = <code>dp[a-c] + 1</code>; keep the smallest.',
        'Answer is <code>dp[target]</code>, or -1 if it is still infinity. Time O(amount x coins), space O(amount).',
        'To <i>count combinations</i> instead: <code>ways[0] = 1</code>, coins in the <b>outer</b> loop, <code>ways[a] += ways[a-c]</code>.',
      ],
      when: [
        '"Fewest items / minimum number to make a total" with unlimited supply.',
        '"Number of ways to make a sum" (combinations or sequences).',
        'Greedy "take the biggest coin" fails for arbitrary coins, e.g. {1, 3, 4} for 6.',
        'Disguises: Perfect Squares, minimum cost tickets, "sum to target".',
      ],
      gotchas: [
        'Use <code>amount + 1</code> as infinity (safe to add 1). With <code>INT_MAX</code>, <code>dp + 1</code> overflows.',
        'Amount 0 needs 0 coins; return -1 only if the target stays infinity.',
        'Counting combinations: coins in the <b>outer</b> loop. Swap the loops and you count ordered sequences.',
        'Greedy looks fine on US coins but is wrong in general.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Make an amount using the fewest coins.</p><div class="eg">coins: 1, 2, 5     amount: 11
best:  5 + 5 + 1  =  3 coins</div><p>You may use each coin as many times as you like.</p>` },
      { title: 'Why greedy can fail', html: `<p>"Grab the biggest coin that fits" feels natural. Try it with coins 1, 3, 4 and amount 6:</p><div class="eg">greedy: 4 + 1 + 1 = 3 coins
best:   3 + 3     = 2 coins</div><p>We need something that checks all choices, without trying every combination.</p>` },
      { title: 'The key idea', html: `<p>Whatever the <b>last coin</b> is, the rest is a smaller amount you already solved.</p><div class="eg">dp[a] = 1 + min of dp[a - c], over every coin c</div><p>Here <code>dp[a]</code> means "fewest coins for amount <i>a</i>". Start with <code>dp[0] = 0</code>.</p>` },
      { title: 'A mini trace', html: `<p>Coins 1, 3, 4. Fill amounts left to right:</p><div class="eg">dp[0] = 0        (nothing needed)
dp[1] = 1        (1)
dp[2] = 2        (1+1)
dp[3] = 1        (3)
dp[4] = 1        (4)
dp[5] = 2        (4+1)
dp[6] = 2        (3+3)</div><p>For <code>dp[6]</code>: last coin 1 gives dp[5]+1 = 3, coin 3 gives dp[3]+1 = 2, coin 4 gives dp[2]+1 = 3. Keep the best: <b>2</b>.</p>` },
      { title: 'Impossible amounts', html: `<p>Some amounts cannot be made. With coins 4 and 7, amount 10 has no answer.</p><p>Mark unreachable amounts as <b>infinity</b>. If <code>dp[a-c]</code> is infinity, skip that coin. If the target is still infinity at the end, answer <b>-1</b>.</p>` },
      { title: 'Cost and a twist', html: `<p>Amount <i>A</i> and <i>n</i> coin types: <i>A</i> cells, <i>n</i> tries each, so about <b>A x n</b> steps (amount 10,000 with 5 coins is about 50,000).</p><p>Counting <i>combinations</i> instead? Same table, but loop coins on the outside so 1+2 and 2+1 count once.</p><p class="big">Press Play on both tabs.</p>` },
    ],

    lesson: [
      {
        h: 'Two problems, one setting',
        html: `<p>You have coin denominations (say <code>[1, 2, 5]</code>) and an unlimited supply of each. Two famous questions:</p>
        <ol><li><b>Minimum coins</b> (LeetCode 322): the fewest coins that sum to <code>amount</code>, or -1 if impossible.</li>
        <li><b>Number of ways</b> (LeetCode 518): how many <i>combinations</i> of coins sum to <code>amount</code>.</li></ol>
        <p>Both are 1D DPs over the amount, a cousin of climbing stairs where the allowed "steps" are the coin values. They differ in what <code>dp[a]</code> stores and in how loops are ordered.</p>`,
      },
      {
        h: 'Why greedy is not enough',
        html: `<p>The tempting idea: always take the biggest coin that fits. With <code>[1, 5, 10, 25]</code> it works, but only because that coin system is special. Try coins <code>[1, 3, 4]</code> and amount 6: greedy takes 4, then 1, 1: <b>3 coins</b>. The optimum is 3 + 3 = <b>2 coins</b>. There is no local rule that is always safe, so we must <i>try every coin as the last coin</i> and keep the best. That is exactly what DP does cheaply.</p>
        <div class="callout warn">If a problem gives arbitrary denominations, assume greedy is wrong until you can prove otherwise. Use the "Greedy fails" preset in the visualizer to see it.</div>`,
      },
      {
        h: 'Minimum coins: the recurrence',
        html: `<p><b>State:</b> <code>dp[a]</code> = fewest coins needed to make amount a. <b>Last decision:</b> which coin c was used last. Before it, we had amount <code>a - c</code>, solved optimally by <code>dp[a-c]</code>. So:</p>
        <pre>dp[0] = 0
dp[a] = 1 + min(dp[a - c])  over coins c with c &lt;= a
        (infinity if no coin fits or all dp[a-c] are infinity)</pre>
        <p>Initialise <code>dp[1..amount]</code> to infinity (commonly <code>amount + 1</code>, which no real answer can reach). Answer: <code>dp[amount]</code>, or -1 if it is still infinity.</p>
        <p>Trace for coins <code>[1, 3, 4]</code>:</p>
        <table><tr><th>a</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr>
        <tr><td>dp[a]</td><td>0</td><td>1</td><td>2</td><td>1</td><td>1</td><td>2</td><td>2</td></tr>
        <tr><td>last coin</td><td>-</td><td>1</td><td>1</td><td>3</td><td>4</td><td>1 or 4</td><td>3</td></tr></table>
        <p>For a = 6: coin 1 gives <code>dp[5]+1 = 3</code>, coin 3 gives <code>dp[3]+1 = 2</code>, coin 4 gives <code>dp[2]+1 = 3</code>. Best is 2. Remember a <code>parent[a]</code> (the coin chosen) and you can walk back from <code>amount</code> to print the coins; the visualizer does this.</p>`,
      },
      {
        h: 'Counting ways: why loop order matters',
        html: `<p>Now <code>ways[a]</code> = number of combinations summing to a, <code>ways[0] = 1</code> (the empty combination). The code is almost a one-liner but the <b>loop order is crucial</b>:</p>
        <pre>for c in coins:             # coins OUTSIDE
    for a in c..amount:
        ways[a] += ways[a - c]</pre>
        <p>With coins outside, you process one coin type at a time and only ever add it after earlier types: each multiset such as {2,2,1} is counted <b>once</b> (combinations). If you swap the loops (amount outside, coins inside), then 1+2 and 2+1 are counted as different sequences: that counts <b>permutations</b> (the Combination Sum IV problem).</p>
        <p>Example <code>[1, 2, 5]</code>, amount 5 gives 4 combinations: 5; 2+2+1; 2+1+1+1; 1+1+1+1+1.</p>
        <table><tr><th>after coin</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>
        <tr><td>(init)</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
        <tr><td>2</td><td>1</td><td>1</td><td>2</td><td>2</td><td>3</td><td>3</td></tr>
        <tr><td>5</td><td>1</td><td>1</td><td>2</td><td>2</td><td>3</td><td>4</td></tr></table>`,
      },
      {
        h: 'Correctness, edge cases, complexity',
        html: `<ul>
        <li><b>Invariant (min coins)</b>: when we finish amount a, <code>dp[a]</code> is optimal because every optimal solution for a ends with some coin c, and the rest is an optimal solution for <code>a-c</code>, already final since <code>a - c &lt; a</code>.</li>
        <li><b>Amount 0</b>: answer 0 coins and exactly 1 way (use nothing).</li>
        <li><b>Unreachable amounts</b>: coins <code>[2]</code>, amount 3: return -1. Do not add 1 to infinity blindly if you use <code>Integer.MAX_VALUE</code> (overflow!); use <code>amount + 1</code> as infinity.</li>
        <li><b>Coins bigger than the amount</b> are simply skipped by the <code>c &lt;= a</code> test.</li>
        <li><b>Time</b> O(amount x #coins); <b>space</b> O(amount). This is pseudo-polynomial: it depends on the numeric value of amount.</li>
        <li><b>Overflow</b>: the number of ways grows fast; LeetCode 518 guarantees it fits in 32 bits, other problems ask for the answer modulo 10^9+7.</li></ul>`,
      },
      {
        h: 'Recognising it in interviews',
        html: `<p>Phrases: "unlimited supply", "fewest items to reach a total", "number of ways to make a sum", "can you form exactly X". This is the <b>unbounded knapsack</b> pattern: items can be reused, so inside the loop you read <code>dp[a-c]</code> from the <i>same</i> pass (forward loop). Compare with 0/1 knapsack, where each item is used once and the loop runs backward.</p>
        <p>Related problems: Perfect Squares (coins = squares), Minimum Cost For Tickets, Combination Sum IV (permutations), Ones and Zeroes (2D version). When the recurrence is the same but the target is "possible or not", store booleans instead of counts.</p>`,
      },
    ],
    takeaways: [
      'Min coins: <code>dp[a] = 1 + min(dp[a-c])</code> over coins c &lt;= a, with <code>dp[0] = 0</code> and infinity elsewhere.',
      'Greedy fails for arbitrary coin systems (coins 1,3,4 and amount 6).',
      'Counting combinations: <b>coins in the outer loop</b>, amounts inner; swapping the loops counts ordered sequences.',
      'Use <code>amount + 1</code> as infinity to avoid overflow; return -1 when it is untouched.',
      'Time O(amount x coins), space O(amount). It is the unbounded-knapsack pattern.',
    ],

    pseudocode: [
      'minCoins(coins, amount):',
      '  dp[0] = 0; dp[1..amount] = INF',
      '  for a in 1..amount:',
      '    for c in coins:',
      '      if c <= a and dp[a-c] + 1 < dp[a]:',
      '        dp[a] = dp[a-c] + 1; parent[a] = c',
      '  return dp[amount] if dp[amount] < INF else -1',
    ],

    code: {
      python: `
def coin_change(coins, amount):
    """Fewest coins to make amount, or -1."""
    INF = amount + 1
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] < INF else -1

def coin_ways(coins, amount):
    """Number of COMBINATIONS (order ignored) that sum to amount."""
    ways = [1] + [0] * amount
    for c in coins:                      # coins outer -> combinations
        for a in range(c, amount + 1):
            ways[a] += ways[a - c]
    return ways[amount]

def coin_sequences(coins, amount):
    """Number of ORDERED sequences (loops swapped)."""
    ways = [1] + [0] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                ways[a] += ways[a - c]
    return ways[amount]

assert coin_change([1, 2, 5], 11) == 3
assert coin_change([1, 3, 4], 6) == 2          # greedy would say 3
assert coin_change([2], 3) == -1
assert coin_change([5], 0) == 0
assert coin_ways([1, 2, 5], 5) == 4
assert coin_sequences([1, 2, 5], 5) == 9
print(coin_change([1, 2, 5], 11), coin_ways([1, 2, 5], 5))  # 3 4
`,
      java: `
import java.util.*;

public class CoinChange {
    static int minCoins(int[] coins, int amount) {
        int INF = amount + 1;                 // safe "infinity"
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, INF);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins)
                if (c <= a && dp[a - c] + 1 < dp[a])
                    dp[a] = dp[a - c] + 1;
        return dp[amount] >= INF ? -1 : dp[amount];
    }

    static long ways(int[] coins, int amount) {
        long[] w = new long[amount + 1];
        w[0] = 1;
        for (int c : coins)                   // coins outer: combinations
            for (int a = c; a <= amount; a++)
                w[a] += w[a - c];
        return w[amount];
    }

    public static void main(String[] args) {
        System.out.println(minCoins(new int[]{1, 3, 4}, 6));   // 2
        System.out.println(ways(new int[]{1, 2, 5}, 5));       // 4
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int minCoins(const vector<int>& coins, int amount) {
    int INF = amount + 1;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a && dp[a - c] + 1 < dp[a])
                dp[a] = dp[a - c] + 1;
    return dp[amount] >= INF ? -1 : dp[amount];
}

long long ways(const vector<int>& coins, int amount) {
    vector<long long> w(amount + 1, 0);
    w[0] = 1;
    for (int c : coins)                       // coins outer: combinations
        for (int a = c; a <= amount; a++)
            w[a] += w[a - c];
    return w[amount];
}

int main() {
    cout << minCoins({1, 3, 4}, 6) << "\\n";   // 2
    cout << ways({1, 2, 5}, 5) << "\\n";       // 4
}
`,
    },

    complexity: [
      { label: 'Minimum coins', time: 'O(amount x n)', space: 'O(amount)', note: 'n = number of coin types' },
      { label: 'Count combinations', time: 'O(amount x n)', space: 'O(amount)', note: 'coins in the outer loop' },
      { label: 'Brute force recursion', time: 'O(n^amount)', space: 'O(amount)', note: 'what DP replaces' },
    ],
    complexityNote: '<p>Pseudo-polynomial: runtime depends on the <i>value</i> of amount, not on the number of bits needed to write it. Because the amount is written in binary, coin change is (weakly) NP-hard in general, but the DP is fine for typical limits (amount up to ~10^4 to 10^6).</p>',

    viz: [
      {
        title: 'Minimum coins',
        legend: { current: 'amount being solved', compare: 'smaller amount a - coin', found: 'new best for this amount', done: 'fewest coins, final', error: 'cannot be made', path: 'coins used in the answer' },
        inputs: [
          { name: 'coins', label: 'Coin values', type: 'numbers', default: '1, 2, 5' },
          { name: 'amount', label: 'Amount (0-25)', type: 'number', default: '11' },
        ],
        presets: [
          { label: 'Classic 1,2,5 / 11', values: { coins: '1, 2, 5', amount: '11' } },
          { label: 'Greedy fails: 1,3,4 / 6', values: { coins: '1, 3, 4', amount: '6' } },
          { label: 'Impossible: 4,7 / 10', values: { coins: '4, 7', amount: '10' } },
          { label: 'US coins / 18', values: { coins: '1, 5, 10, 25', amount: '18' } },
        ],
        random: () => ({ coins: util.randDistinct(util.randInt(2, 4), 1, 9).join(', '), amount: String(util.randInt(8, 22)) }),
        pseudocode: [
          'dp[0] = 0; dp[1..amount] = INF',
          'for a in 1..amount:',
          '  for c in coins:',
          '    if c <= a and dp[a-c] + 1 < dp[a]:',
          '      dp[a] = dp[a-c] + 1; parent[a] = c',
          'return dp[amount] if dp[amount] < INF else -1',
        ],
        run: function* ({ coins, amount }) {
          checkCoins(coins, amount, 25);
          const INF = '∞';
          const dp = [0];
          const parent = new Array(amount + 1).fill(null);
          for (let a = 1; a <= amount; a++) dp.push(INF);
          const cs = coins.slice();
          const st = { 0: 'done' };
          const num = (x) => (x === INF ? Infinity : x);
          const views = (s, ptr, coinPtr) => [
            { kind: 'array', label: 'Coins (unlimited supply)', items: cs, pointers: coinPtr || {} },
            { kind: 'array', label: 'dp[a] = fewest coins for amount a', items: dp, states: Object.assign({}, st, s), pointers: ptr },
          ];
          yield { line: 1, msg: `0 needs 0 coins. Every other amount starts at &infin; (not reachable yet).`, vars: { amount, coins: cs.join(',') }, views: views({}) };
          for (let a = 1; a <= amount; a++) {
            yield { line: 2, msg: `Amount ${a}: try each coin as the last coin paid.`, vars: { a }, views: views({ [a]: 'current' }, { a }) };
            for (let ci = 0; ci < cs.length; ci++) {
              const c = cs[ci];
              if (c > a) {
                yield { line: 4, msg: `Coin ${c} is larger than ${a}: skip.`, vars: { a, c, 'dp[a]': dp[a] }, views: views({ [a]: 'current' }, { a }, { c: ci }) };
                continue;
              }
              const prev = num(dp[a - c]);
              const cand = prev + 1;
              const better = cand < num(dp[a]);
              yield { line: 4, msg: prev === Infinity ? `Coin ${c}: ${a - c} cannot be made, so skip this coin.` : `Coin ${c}: ${prev} + 1 = ${cand} vs current ${dp[a]}${better ? ' &rarr; better!' : ' &rarr; no better.'}`, vars: { a, c, candidate: prev === Infinity ? INF : cand, 'dp[a]': dp[a] }, views: views({ [a]: 'current', [a - c]: 'compare' }, { a, 'a-c': a - c }, { c: ci }) };
              if (better) {
                dp[a] = cand; parent[a] = c;
                yield { line: 5, msg: `dp[${a}] = ${cand} using last coin ${c}.`, vars: { a, c, 'dp[a]': cand }, views: views({ [a]: 'found' }, { a }, { c: ci }) };
              }
            }
            st[a] = dp[a] === INF ? 'error' : 'done';
          }
          if (dp[amount] === INF) {
            yield { line: 6, msg: `${amount} is still &infin;: it cannot be made. Answer -1.`, vars: { answer: -1 }, views: views({ [amount]: 'error' }) };
            return;
          }
          const used = [];
          const path = {};
          let a = amount;
          while (a > 0) { used.push(parent[a]); path[a] = 'path'; a -= parent[a]; }
          path[0] = 'path';
          yield { line: 6, msg: `Answer: ${dp[amount]} coins. ${used.length ? `They are ${used.join(' + ')} = ${amount}.` : 'Amount 0 needs no coins.'}`, vars: { answer: dp[amount], coins_used: used.join('+') }, views: views(path) };
        },
      },
      {
        title: 'Count combinations',
        legend: { current: 'coin being added now', compare: 'sum we build on', found: 'ways just updated', done: 'coin already handled / base case' },
        inputs: [
          { name: 'coins', label: 'Coin values', type: 'numbers', default: '1, 2, 5' },
          { name: 'amount', label: 'Amount (0-20)', type: 'number', default: '7' },
        ],
        presets: [
          { label: '1,2,5 / 5 (answer 4)', values: { coins: '1, 2, 5', amount: '5' } },
          { label: '2,3 / 10', values: { coins: '2, 3', amount: '10' } },
          { label: '1,2,3 / 8', values: { coins: '1, 2, 3', amount: '8' } },
        ],
        random: () => ({ coins: util.randDistinct(util.randInt(2, 3), 1, 6).join(', '), amount: String(util.randInt(5, 15)) }),
        pseudocode: [
          'ways[0] = 1; ways[1..amount] = 0',
          'for c in coins:            // one coin type at a time',
          '  for a in c..amount:',
          '    ways[a] += ways[a - c]',
          'return ways[amount]',
        ],
        run: function* ({ coins, amount }) {
          checkCoins(coins, amount, 20);
          if (new Set(coins).size !== coins.length) throw new Error('Use distinct coin values.');
          const ways = new Array(amount + 1).fill(0);
          ways[0] = 1;
          const view = (s, ptr, coinPtr, done) => [
            { kind: 'array', label: 'Coins', items: coins, states: done || {}, pointers: coinPtr || {} },
            { kind: 'array', label: 'ways[a] = combinations summing to a', items: ways, states: s || {}, pointers: ptr },
          ];
          yield { line: 1, msg: 'ways[0] = 1: the empty combination makes 0. All other sums start with 0 ways.', vars: { amount }, views: view({ 0: 'done' }) };
          for (let ci = 0; ci < coins.length; ci++) {
            const c = coins[ci];
            const doneCoins = {};
            for (let k = 0; k < ci; k++) doneCoins[k] = 'done';
            doneCoins[ci] = 'current';
            yield { line: 2, msg: `Now also allow coin ${c}. Earlier coins are already counted.`, vars: { c }, views: view({}, {}, { c: ci }, doneCoins) };
            for (let a = c; a <= amount; a++) {
              const before = ways[a];
              ways[a] += ways[a - c];
              yield { line: 4, msg: `Ways to make ${a}: ${before} + ${ways[a - c]} = ${ways[a]} (add one coin ${c} to every way of making ${a - c}).`, vars: { c, a, 'ways[a]': ways[a] }, views: view({ [a]: 'found', [a - c]: 'compare' }, { a, 'a-c': a - c }, { c: ci }, doneCoins) };
            }
          }
          yield { line: 5, msg: `There are ${ways[amount]} combination(s) of these coins that sum to ${amount}.`, vars: { answer: ways[amount] }, views: view({ [amount]: 'found' }) };
        },
      },
    ],

    quiz: [
      { q: 'Coins <code>[1, 3, 4]</code>, amount 6. What is the minimum number of coins?', options: ['1', '2', '3', '4'], answer: 1, explain: '3 + 3 = 6 uses two coins. Greedy (4 + 1 + 1) would use three, which shows greedy fails here.' },
      { q: 'What should <code>dp[a]</code> be initialised to for a &gt; 0 in the min-coins DP?', options: ['0', '-1', 'infinity (e.g. amount + 1)', '1'], answer: 2, explain: '0 would claim the amount is free; a large sentinel means "not reachable yet" and loses every min() comparison. amount + 1 avoids overflow when adding 1.' },
      { q: 'Time complexity of the min-coins DP with n coin types and target amount A?', options: ['O(A x n)', 'O(n^A)', 'O(A^2)', 'O(n log A)'], answer: 0, explain: 'A states, each tries n coins.' },
      { q: 'How many combinations of coins <code>[1, 2, 5]</code> sum to 5?', options: ['4', '3', '5', '6'], answer: 0, explain: '{5}, {2,2,1}, {2,1,1,1}, {1,1,1,1,1} = 4. Order does not matter.' },
      { q: 'When counting ways, why must the coin loop be the outer loop to count combinations?', options: ['It makes the code faster', 'It avoids infinity values', 'Because amounts must be processed from large to small', 'Each coin type is added in a fixed order, so 1+2 and 2+1 are not both counted'], answer: 3, explain: 'With amount outside and coins inside, every ordering of the same coins is counted separately (permutations).' },
      { q: 'What is the minimum number of coins to make amount 0?', options: ['-1', '1', 'impossible', '0'], answer: 3, explain: 'The empty selection makes 0, so dp[0] = 0 (and there is exactly one way).' },
      { q: 'Coins <code>[2]</code>, amount 3. What does the min-coins algorithm return?', options: ['0', '-1', '1', '2'], answer: 1, explain: 'No combination of 2s makes 3, so dp[3] stays at infinity and we return -1.' },
    ],

    problems: [
      { title: 'Coin Change', url: 'https://leetcode.com/problems/coin-change/', difficulty: 'Medium', note: 'Min coins; use amount + 1 as infinity.' },
      { title: 'Coin Change II', url: 'https://leetcode.com/problems/coin-change-ii/', difficulty: 'Medium', note: 'Count combinations: coins in the outer loop.' },
      { title: 'Perfect Squares', url: 'https://leetcode.com/problems/perfect-squares/', difficulty: 'Medium', note: 'Coins are 1, 4, 9, 16, ...; min number of coins to reach n.' },
      { title: 'Combination Sum IV', url: 'https://leetcode.com/problems/combination-sum-iv/', difficulty: 'Medium', note: 'Counts ordered sequences: the loops are swapped.' },
      { title: 'Minimum Cost For Tickets', url: 'https://leetcode.com/problems/minimum-cost-for-tickets/', difficulty: 'Medium', note: 'dp over days; the last ticket covers 1, 7 or 30 days.' },
      { title: 'Last Stone Weight II', url: 'https://leetcode.com/problems/last-stone-weight-ii/', difficulty: 'Medium', note: 'Reduces to a subset-sum knapsack: split stones into two groups of nearly equal sum.' },
    ],
  });

  // ---------------------------------------------------------------- grid-dp
  function parseGrid(text, maxDim, allowed) {
    const rows = String(text).split(/\r?\n/).map((r) => r.trim()).filter((r) => r.length);
    if (!rows.length) throw new Error('Enter at least one row of numbers.');
    const g = rows.map((r) => r.split(/[\s,]+/).filter((x) => x.length).map(Number));
    if (g.length > maxDim) throw new Error(`At most ${maxDim} rows.`);
    const C = g[0].length;
    if (C < 1 || C > maxDim) throw new Error(`Between 1 and ${maxDim} columns.`);
    for (const r of g) {
      if (r.length !== C) throw new Error('All rows must have the same number of values.');
      for (const x of r) {
        if (!Number.isInteger(x)) throw new Error('Grid cells must be whole numbers.');
        if (allowed ? !allowed(x) : x < 0 || x > 99) throw new Error(allowed ? 'Use only 0 (free) and 1 (obstacle).' : 'Cell values must be 0 to 99.');
      }
    }
    return g;
  }

  DSA.topic({
    id: 'grid-dp',
    title: 'Grid DP: Unique Paths & Min Path Sum',
    level: 'intermediate',
    minutes: 45,
    summary: 'Two-dimensional DP: dp[i][j] is built from the cell above and the cell to the left; counts paths or minimises cost.',
    tags: ['dynamic programming', '2D DP', 'grid', 'unique paths', 'min path sum'],
    prereqs: ['dp-1d', 'matrix'],

    glance: {
      idea: 'Each cell of the grid is reached only from <b>above</b> or from the <b>left</b>, so <code>dp[i][j]</code> is built from those two neighbours.',
      analogy: 'walking a city grid where you may only go right or down: every junction is reached from the junction above or the one on its left.',
      steps: [
        'Say what <code>dp[i][j]</code> means: number of paths to, or cheapest cost to reach, cell (i, j).',
        'Fill the start cell: paths = 1, or cost = <code>g[0][0]</code>.',
        'First row and first column have only one way in: copy or add along the edge.',
        'Every other cell: paths = <code>up + left</code>; min cost = <code>g[i][j] + min(up, left)</code>.',
        'Obstacle cell: set to 0 paths. Answer is the bottom-right cell; trace back for the path itself.',
        'Time O(R x C); space O(C) with one rolling row (but then no path trace-back).',
      ],
      when: [
        '"Move only right / down" on a grid, count paths or minimise cost.',
        'Obstacles or blocked cells that paths must avoid.',
        'Falling paths, triangles, maximal square: neighbours in the previous row.',
        'Brute force would try up to about 2^(R+C) paths, but each cell only needs 2 neighbours.',
      ],
      gotchas: [
        'Blocked start or end cell means 0 paths.',
        'Initialise the first row and column separately (no "up" or "left" exists).',
        'Obstacle must be set to 0, not skipped, or neighbours read stale values.',
        'Single row or single column grids: the loops over inner cells never run.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Walk from the top-left to the bottom-right, moving only right or down.</p><div class="eg">S . .
. . .
. . E</div><p>Two questions: how many different paths are there? Which one costs the least?</p>` },
      { title: 'Where can you come from?', html: `<p>To stand on a cell, you arrived from <b>above</b> or from the <b>left</b>. Nothing else.</p><div class="eg">      above
        ↓
left → [cell]</div><p>So a cell's answer depends on just two neighbours. That is the whole trick.</p>` },
      { title: 'Counting paths', html: `<p>Paths into a cell = paths into above + paths into left. We store these counts in a table called <code>dp</code>.</p><div class="eg">1 1 1
1 2 3
1 3 6</div><p>Top row and left column are all 1: only one way in. The inner 2 is 1 + 1, the 3 is 1 + 2, and the corner is 3 + 3 = <b>6</b>.</p>` },
      { title: 'Cheapest path', html: `<p>Each cell has a cost. Cheapest way to reach a cell = its own cost + the cheaper of up and left. The first row and column are just running totals.</p><div class="eg">cost       dp
1 3 1      1 4 5
1 5 1      2 7 6
4 2 1      6 8 7</div><p>Answer <b>7</b>: path 1, 3, 1, 1, 1. Trace back by always stepping to the smaller predecessor.</p>` },
      { title: 'Obstacles', html: `<p>A blocked cell can never be stood on, so its path count is <b>0</b>. Zeros flow onward naturally: cells next to it just get less from that side.</p><div class="eg">map        paths in
(# = wall) each cell
. . .      1 1 1
. # .  →   1 0 1
. . .      1 1 2</div>` },
      { title: 'Cost in plain words', html: `<p>R rows and C columns means R x C cells, one quick step each. A 100 x 100 grid is only 10,000 steps, while brute force would try astronomically many paths.</p><p class="big">Press Play and watch the table fill row by row.</p>` },
    ],

    lesson: [
      {
        h: 'From a line to a grid',
        html: `<p>In 1D DP the state is one index. Many problems naturally live on a grid: a robot walks from the top-left to the bottom-right and can only move <b>right or down</b>. The state is now a cell <code>(i, j)</code>, so the table is 2D: <code>dp[i][j]</code> is the answer for "the best/number of ways to reach cell (i, j)".</p>
        <p>The key observation: because moves are only right or down, the last step into <code>(i, j)</code> came from <code>(i-1, j)</code> (above) or <code>(i, j-1)</code> (left). That is the whole recurrence skeleton, the 2D analogue of "the last step came from i-1 or i-2".</p>`,
      },
      {
        h: 'Unique Paths (counting)',
        html: `<p>Count the paths from <code>(0,0)</code> to <code>(R-1, C-1)</code>. A path into a cell arrives from above or from the left, and these sets are disjoint, so we add:</p>
        <pre>dp[i][j] = dp[i-1][j] + dp[i][j-1]
dp[0][j] = dp[i][0] = 1        (only one straight line to reach the border)</pre>
        <table><tr><th></th><th>c0</th><th>c1</th><th>c2</th><th>c3</th></tr>
        <tr><td>r0</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
        <tr><td>r1</td><td>1</td><td>2</td><td>3</td><td>4</td></tr>
        <tr><td>r2</td><td>1</td><td>3</td><td>6</td><td><b>10</b></td></tr></table>
        <p>For a 3 x 4 grid the answer is 10, which equals the combinatorial count <code>C(R+C-2, R-1) = C(5, 2) = 10</code>: choose which of the 5 moves are "down". The DP is the right tool once obstacles appear, because the closed formula breaks.</p>
        <p><b>Unique Paths II (obstacles):</b> if a cell is blocked its <code>dp</code> is 0, because no path may pass through it; otherwise use the same sum. If the start itself is blocked, the answer is 0. A blocked cell in the first row zeroes everything to its right (nothing can get around it moving only right/down).</p>`,
      },
      {
        h: 'Minimum Path Sum (optimising)',
        html: `<p>Each cell has a cost <code>g[i][j]</code>; minimise the total along a right/down path. Now <code>dp[i][j]</code> = cheapest cost to reach <code>(i,j)</code> including its own cost:</p>
        <pre>dp[i][j] = g[i][j] + min(dp[i-1][j], dp[i][j-1])</pre>
        <p>Border cells have only one predecessor, so they are running sums along the first row and first column. Example grid <code>[[1,3,1],[1,5,1],[4,2,1]]</code>:</p>
        <table><tr><th>g</th><th>c0</th><th>c1</th><th>c2</th><th>dp</th><th>c0</th><th>c1</th><th>c2</th></tr>
        <tr><td>r0</td><td>1</td><td>3</td><td>1</td><td>r0</td><td>1</td><td>4</td><td>5</td></tr>
        <tr><td>r1</td><td>1</td><td>5</td><td>1</td><td>r1</td><td>2</td><td>7</td><td>6</td></tr>
        <tr><td>r2</td><td>4</td><td>2</td><td>1</td><td>r2</td><td>6</td><td>8</td><td><b>7</b></td></tr></table>
        <p>Answer 7. Recover the path by standing at the end and stepping to whichever of (up, left) has the smaller dp, until you reach the start: here 1 &rarr; 3 &rarr; 1 &rarr; 1 &rarr; 1. The visualizer draws it.</p>`,
      },
      {
        h: 'Why it is correct, and fill order',
        html: `<p><b>Order:</b> row by row, left to right, guarantees that when we compute <code>(i, j)</code> both predecessors are already final. Any order that respects "above and left first" (columns first, anti-diagonals) works too.</p>
        <p><b>Invariant:</b> when a cell is computed it holds the true optimum for reaching that cell. Every path to <code>(i,j)</code> passes through exactly one of its two predecessors; the best path through each is (best to the predecessor) + (own cost), by optimal substructure, and we take the better one.</p>
        <p><b>Space optimisation:</b> row i reads only row i-1 and the cell to its left in row i. So one array of length C is enough: <code>dp[j] = g[i][j] + min(dp[j], dp[j-1])</code> where <code>dp[j]</code> (before the update) is the "above" value. Memory drops from O(RC) to O(C). You lose the ability to reconstruct the path unless you keep the full table (or recompute).</p>`,
      },
      {
        h: 'Edge cases and variants',
        html: `<ul>
        <li><b>1 x n or n x 1 grids</b>: only one path; the border initialisation must not index out of range.</li>
        <li><b>Obstacles at start or end</b>: answer 0 for counting problems.</li>
        <li><b>Negative costs / diagonal moves</b>: diagonal adds a third predecessor <code>(i-1, j-1)</code> (e.g. Maximal Square, Dungeon Game goes <i>backwards</i> from the goal). With arbitrary directions (up/left too) this is no longer a DAG and you need shortest-path algorithms such as Dijkstra.</li>
        <li><b>Triangle</b>: <code>dp[i][j] = t[i][j] + min(dp[i+1][j], dp[i+1][j+1])</code> working bottom-up gives O(n) space.</li>
        <li><b>Large counts</b>: unique paths on 100 x 100 overflow 64 bits; problems usually ask for the answer modulo a prime.</li>
        <li><b>Interview signal</b>: "grid", "only right/down", "number of ways to reach", "minimum cost path", "robot". Define dp[i][j] in words first, then the border, then the loop.</li></ul>
        <div class="callout">Time is O(R x C): R x C states, O(1) work each. That beats the brute-force count of 2^(R+C) paths by a mile.</div>`,
      },
    ],
    takeaways: [
      'State is a cell: <code>dp[i][j]</code> = best answer for reaching (i, j).',
      'Count paths: <code>dp[i][j] = dp[i-1][j] + dp[i][j-1]</code> (obstacle &rArr; 0). Min cost: add own cost and take the <b>min</b> of the two predecessors.',
      'Fill row by row so above and left are ready; initialise the first row and column separately.',
      'O(R x C) time; O(C) space by keeping one row (but you lose path reconstruction).',
      'Backtrack from the end towards the smaller predecessor to print the actual path.',
    ],

    pseudocode: [
      'minPathSum(g):',
      '  dp[0][0] = g[0][0]',
      '  for j in 1..C-1: dp[0][j] = dp[0][j-1] + g[0][j]',
      '  for i in 1..R-1: dp[i][0] = dp[i-1][0] + g[i][0]',
      '  for i in 1..R-1:',
      '    for j in 1..C-1:',
      '      dp[i][j] = g[i][j] + min(dp[i-1][j], dp[i][j-1])',
      '  return dp[R-1][C-1]',
    ],

    code: {
      python: `
def unique_paths(R, C):
    dp = [[1] * C for _ in range(R)]
    for i in range(1, R):
        for j in range(1, C):
            dp[i][j] = dp[i - 1][j] + dp[i][j - 1]
    return dp[R - 1][C - 1]

def unique_paths_obstacles(g):
    """g[i][j] == 1 means blocked."""
    R, C = len(g), len(g[0])
    dp = [0] * C                       # one rolling row
    dp[0] = 1 if g[0][0] == 0 else 0
    for i in range(R):
        for j in range(C):
            if g[i][j] == 1:
                dp[j] = 0
            elif j > 0:
                dp[j] += dp[j - 1]     # dp[j] (old) = from above
    return dp[C - 1]

def min_path_sum(g):
    R, C = len(g), len(g[0])
    dp = [[0] * C for _ in range(R)]
    dp[0][0] = g[0][0]
    for j in range(1, C):
        dp[0][j] = dp[0][j - 1] + g[0][j]
    for i in range(1, R):
        dp[i][0] = dp[i - 1][0] + g[i][0]
    for i in range(1, R):
        for j in range(1, C):
            dp[i][j] = g[i][j] + min(dp[i - 1][j], dp[i][j - 1])
    return dp[R - 1][C - 1]

def min_path_sum_1row(g):
    R, C = len(g), len(g[0])
    dp = [0] * C
    for i in range(R):
        for j in range(C):
            if i == 0 and j == 0:
                dp[j] = g[0][0]
            elif i == 0:
                dp[j] = dp[j - 1] + g[i][j]
            elif j == 0:
                dp[j] = dp[j] + g[i][j]
            else:
                dp[j] = g[i][j] + min(dp[j], dp[j - 1])
    return dp[C - 1]

assert unique_paths(3, 7) == 28 and unique_paths(3, 4) == 10
assert unique_paths_obstacles([[0, 0, 0], [0, 1, 0], [0, 0, 0]]) == 2
assert min_path_sum([[1, 3, 1], [1, 5, 1], [4, 2, 1]]) == 7
assert min_path_sum_1row([[1, 3, 1], [1, 5, 1], [4, 2, 1]]) == 7
print(unique_paths(3, 7), min_path_sum([[1, 2, 3], [4, 5, 6]]))  # 28 12
`,
      java: `
public class GridDP {
    static int uniquePaths(int R, int C) {
        int[][] dp = new int[R][C];
        for (int i = 0; i < R; i++) dp[i][0] = 1;
        for (int j = 0; j < C; j++) dp[0][j] = 1;
        for (int i = 1; i < R; i++)
            for (int j = 1; j < C; j++)
                dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
        return dp[R - 1][C - 1];
    }

    static int uniquePathsObstacles(int[][] g) {      // 1 = blocked
        int R = g.length, C = g[0].length;
        int[] dp = new int[C];
        dp[0] = g[0][0] == 0 ? 1 : 0;
        for (int i = 0; i < R; i++)
            for (int j = 0; j < C; j++) {
                if (g[i][j] == 1) dp[j] = 0;
                else if (j > 0) dp[j] += dp[j - 1];
            }
        return dp[C - 1];
    }

    static int minPathSum(int[][] g) {
        int R = g.length, C = g[0].length;
        int[][] dp = new int[R][C];
        dp[0][0] = g[0][0];
        for (int j = 1; j < C; j++) dp[0][j] = dp[0][j - 1] + g[0][j];
        for (int i = 1; i < R; i++) dp[i][0] = dp[i - 1][0] + g[i][0];
        for (int i = 1; i < R; i++)
            for (int j = 1; j < C; j++)
                dp[i][j] = g[i][j] + Math.min(dp[i - 1][j], dp[i][j - 1]);
        return dp[R - 1][C - 1];
    }

    public static void main(String[] args) {
        System.out.println(uniquePaths(3, 7));                                   // 28
        System.out.println(minPathSum(new int[][]{{1, 3, 1}, {1, 5, 1}, {4, 2, 1}})); // 7
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int uniquePaths(int R, int C) {
    vector<vector<int>> dp(R, vector<int>(C, 1));
    for (int i = 1; i < R; i++)
        for (int j = 1; j < C; j++)
            dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
    return dp[R - 1][C - 1];
}

int uniquePathsObstacles(const vector<vector<int>>& g) {   // 1 = blocked
    int R = g.size(), C = g[0].size();
    vector<int> dp(C, 0);
    dp[0] = g[0][0] == 0 ? 1 : 0;
    for (int i = 0; i < R; i++)
        for (int j = 0; j < C; j++) {
            if (g[i][j] == 1) dp[j] = 0;
            else if (j > 0) dp[j] += dp[j - 1];
        }
    return dp[C - 1];
}

int minPathSum(const vector<vector<int>>& g) {
    int R = g.size(), C = g[0].size();
    vector<vector<int>> dp(R, vector<int>(C, 0));
    dp[0][0] = g[0][0];
    for (int j = 1; j < C; j++) dp[0][j] = dp[0][j - 1] + g[0][j];
    for (int i = 1; i < R; i++) dp[i][0] = dp[i - 1][0] + g[i][0];
    for (int i = 1; i < R; i++)
        for (int j = 1; j < C; j++)
            dp[i][j] = g[i][j] + min(dp[i - 1][j], dp[i][j - 1]);
    return dp[R - 1][C - 1];
}

int main() {
    cout << uniquePaths(3, 7) << "\\n";                                   // 28
    cout << minPathSum({{1, 3, 1}, {1, 5, 1}, {4, 2, 1}}) << "\\n";     // 7
}
`,
    },

    complexity: [
      { label: 'Full 2D table', time: 'O(R x C)', space: 'O(R x C)', note: 'allows path reconstruction' },
      { label: 'Rolling row', time: 'O(R x C)', space: 'O(C)', note: 'dp[j] reads old dp[j] (above) and new dp[j-1] (left)' },
      { label: 'Brute force paths', time: 'O(2^(R+C))', space: 'O(R+C)', note: 'what the DP avoids' },
    ],

    viz: [
      {
        title: 'Min Path Sum',
        legend: { current: 'cell being filled', compare: 'above / left neighbour', found: 'just computed', done: 'cheapest cost, final', path: 'on the cheapest path' },
        inputs: [{ name: 'grid', label: 'Grid (one row per line, up to 6 x 6)', type: 'text', default: '1 3 1\n1 5 1\n4 2 1' }],
        presets: [
          { label: 'Classic 3x3', values: { grid: '1 3 1\n1 5 1\n4 2 1' } },
          { label: '3x4', values: { grid: '1 2 5 3\n4 1 1 2\n7 3 1 1' } },
          { label: 'Detour pays off', values: { grid: '1 9 9\n1 9 9\n1 1 1' } },
          { label: 'Single row', values: { grid: '2 4 1 3' } },
        ],
        random: () => {
          const R = util.randInt(3, 5), C = util.randInt(3, 5);
          return { grid: util.range(R).map(() => util.randArray(C, 1, 9).join(' ')).join('\n') };
        },
        pseudocode: [
          'dp[0][0] = g[0][0]',
          'first row:    dp[0][j] = dp[0][j-1] + g[0][j]',
          'first column: dp[i][0] = dp[i-1][0] + g[i][0]',
          'for i in 1..R-1:',
          '  for j in 1..C-1:',
          '    dp[i][j] = g[i][j] + min(dp[i-1][j], dp[i][j-1])',
          'return dp[R-1][C-1]    // trace back for the path',
        ],
        run: function* ({ grid }) {
          const g = parseGrid(grid, 6);
          const R = g.length, C = g[0].length;
          const dp = g.map((r) => r.map(() => ''));
          const st = {};
          const key = (i, j) => i + ',' + j;
          const views = (s) => [
            { kind: 'grid', label: 'Cost grid g', cells: g, states: {} },
            { kind: 'grid', label: 'dp[i][j] = cheapest cost to reach (i, j)', cells: dp, states: Object.assign({}, st, s) },
          ];
          dp[0][0] = g[0][0]; st[key(0, 0)] = 'done';
          yield { line: 1, msg: `Start: dp[0][0] = g[0][0] = ${g[0][0]}. We must pay for the cell we start on.`, vars: { R, C }, views: views({ [key(0, 0)]: 'current' }) };
          for (let j = 1; j < C; j++) {
            dp[0][j] = dp[0][j - 1] + g[0][j]; st[key(0, j)] = 'done';
            yield { line: 2, msg: `First row: the only way to arrive is from the left. dp[0][${j}] = ${dp[0][j - 1]} + ${g[0][j]} = ${dp[0][j]}.`, vars: { j, 'dp[0][j]': dp[0][j] }, views: views({ [key(0, j)]: 'current', [key(0, j - 1)]: 'compare' }) };
          }
          for (let i = 1; i < R; i++) {
            dp[i][0] = dp[i - 1][0] + g[i][0]; st[key(i, 0)] = 'done';
            yield { line: 3, msg: `First column: the only way to arrive is from above. dp[${i}][0] = ${dp[i - 1][0]} + ${g[i][0]} = ${dp[i][0]}.`, vars: { i, 'dp[i][0]': dp[i][0] }, views: views({ [key(i, 0)]: 'current', [key(i - 1, 0)]: 'compare' }) };
          }
          for (let i = 1; i < R; i++) {
            for (let j = 1; j < C; j++) {
              const up = dp[i - 1][j], left = dp[i][j - 1];
              yield { line: [5, 6], msg: `Cell (${i},${j}) costs ${g[i][j]}. From above: ${up}. From left: ${left}. Take the smaller, ${Math.min(up, left)}.`, vars: { i, j, up, left }, views: views({ [key(i, j)]: 'current', [key(i - 1, j)]: 'compare', [key(i, j - 1)]: 'compare' }) };
              dp[i][j] = g[i][j] + Math.min(up, left); st[key(i, j)] = 'done';
              yield { line: 6, msg: `dp[${i}][${j}] = ${g[i][j]} + ${Math.min(up, left)} = ${dp[i][j]}.`, vars: { i, j, 'dp[i][j]': dp[i][j] }, views: views({ [key(i, j)]: 'found' }) };
            }
          }
          const path = {};
          let i = R - 1, j = C - 1;
          path[key(i, j)] = 'path';
          const cells = [[i, j]];
          while (i > 0 || j > 0) {
            if (i === 0) j--;
            else if (j === 0) i--;
            else if (dp[i - 1][j] <= dp[i][j - 1]) i--;
            else j--;
            path[key(i, j)] = 'path';
            cells.push([i, j]);
          }
          cells.reverse();
          const trail = cells.map(([r, c]) => g[r][c]).join(' + ');
          yield { line: 7, msg: `Cheapest cost = ${dp[R - 1][C - 1]}. Walking back through the smaller neighbour gives ${trail}.`, vars: { answer: dp[R - 1][C - 1] }, views: [
            { kind: 'grid', label: 'Cost grid g (optimal path highlighted)', cells: g, states: path },
            { kind: 'grid', label: 'dp table', cells: dp, states: Object.assign({}, st, path) },
          ] };
        },
      },
      {
        title: 'Unique Paths (obstacles)',
        legend: { current: 'cell being filled', compare: 'above / left neighbour', done: 'path count, final', error: 'blocked: 0 paths', found: 'the answer' },
        inputs: [{ name: 'grid', label: 'Grid: 0 = free, 1 = obstacle (up to 7 x 7)', type: 'text', default: '0 0 0 0\n0 1 0 0\n0 0 0 1\n0 0 0 0' }],
        presets: [
          { label: 'No obstacles 4x4', values: { grid: '0 0 0 0\n0 0 0 0\n0 0 0 0\n0 0 0 0' } },
          { label: 'One obstacle 3x3', values: { grid: '0 0 0\n0 1 0\n0 0 0' } },
          { label: 'Wall of obstacles', values: { grid: '0 0 0 0\n1 1 1 0\n0 0 0 0' } },
          { label: 'Blocked start', values: { grid: '1 0\n0 0' } },
        ],
        random: () => {
          const R = util.randInt(3, 5), C = util.randInt(3, 5);
          const g = util.range(R).map((i) => util.range(C).map((j) => ((i === 0 && j === 0) || (i === R - 1 && j === C - 1) ? 0 : Math.random() < 0.2 ? 1 : 0).toString()).join(' '));
          return { grid: g.join('\n') };
        },
        pseudocode: [
          'if g[0][0] is blocked: return 0',
          'dp[0][0] = 1',
          'for each cell (i, j) in row-major order (except start):',
          '  if g[i][j] is blocked: dp[i][j] = 0',
          '  else: dp[i][j] = (dp[i-1][j] if i>0) + (dp[i][j-1] if j>0)',
          'return dp[R-1][C-1]',
        ],
        run: function* ({ grid }) {
          const g = parseGrid(grid, 7, (x) => x === 0 || x === 1);
          const R = g.length, C = g[0].length;
          const key = (i, j) => i + ',' + j;
          const dp = g.map((r) => r.map(() => ''));
          const st = {};
          const shown = g.map((r) => r.map((x) => (x === 1 ? '#' : '')));
          const views = (s) => [
            { kind: 'grid', label: 'Map (# = obstacle)', cells: shown, states: {} },
            { kind: 'grid', label: 'dp[i][j] = number of paths to (i, j)', cells: dp, states: Object.assign({}, st, s) },
          ];
          if (g[0][0] === 1) {
            yield { line: 1, msg: 'Check the start cell: it is an obstacle.', vars: { R, C }, views: views({ [key(0, 0)]: 'current' }) };
            dp[0][0] = 0; st[key(0, 0)] = 'error';
            yield { line: 1, msg: 'The start cell is blocked, so there are 0 paths.', vars: { answer: 0 }, views: views({}) };
            return;
          }
          dp[0][0] = 1; st[key(0, 0)] = 'done';
          yield { line: 2, msg: 'dp[0][0] = 1: one way to be at the start.', vars: { R, C }, views: views({ [key(0, 0)]: 'current' }) };
          for (let i = 0; i < R; i++) {
            for (let j = 0; j < C; j++) {
              if (i === 0 && j === 0) continue;
              if (g[i][j] === 1) {
                dp[i][j] = 0; st[key(i, j)] = 'error';
                yield { line: 4, msg: `(${i},${j}) is an obstacle: no path can pass through, dp = 0.`, vars: { i, j }, views: views({ [key(i, j)]: 'error' }) };
                continue;
              }
              const up = i > 0 ? dp[i - 1][j] : 0, left = j > 0 ? dp[i][j - 1] : 0;
              const cmp = { [key(i, j)]: 'current' };
              if (i > 0) cmp[key(i - 1, j)] = 'compare';
              if (j > 0) cmp[key(i, j - 1)] = 'compare';
              dp[i][j] = up + left; st[key(i, j)] = 'done';
              yield { line: 5, msg: `dp[${i}][${j}] = from above (${up}) + from left (${left}) = ${dp[i][j]}.`, vars: { i, j, up, left, 'dp[i][j]': dp[i][j] }, views: views(cmp) };
            }
          }
          yield { line: 6, msg: `There ${dp[R - 1][C - 1] === 1 ? 'is' : 'are'} ${dp[R - 1][C - 1]} unique path${dp[R - 1][C - 1] === 1 ? '' : 's'} from the top-left to the bottom-right.`, vars: { answer: dp[R - 1][C - 1] }, views: views({ [key(R - 1, C - 1)]: 'found' }) };
        },
      },
    ],

    quiz: [
      { q: 'How many unique paths (right/down only) exist in a 3 x 7 grid?', options: ['21', '28', '35', '56'], answer: 1, explain: 'C(R+C-2, R-1) = C(8, 2) = 28. The DP table gives the same number.' },
      { q: 'Which recurrence solves Minimum Path Sum?', options: ['dp[i][j] = g[i][j] + min(dp[i-1][j], dp[i][j-1])', 'dp[i][j] = dp[i-1][j] + dp[i][j-1]', 'dp[i][j] = g[i][j] + max(dp[i-1][j], dp[i][j-1])', 'dp[i][j] = min(g[i-1][j], g[i][j-1])'], answer: 0, explain: 'We pay the cell\'s own cost plus the cheaper way of arriving (from above or from the left).' },
      { q: 'What is the minimum path sum of <code>[[1,3,1],[1,5,1],[4,2,1]]</code>?', options: ['5', '6', '7', '8'], answer: 2, explain: 'The path 1 &rarr; 3 &rarr; 1 &rarr; 1 &rarr; 1 costs 7.' },
      { q: 'How can the DP space be reduced from O(R x C) to O(C)?', options: ['Use recursion instead', 'Sort the grid', 'It cannot be reduced', 'Keep one row: dp[j] still holds the value from above until it is overwritten'], answer: 3, explain: 'Each cell reads only the row above and the cell to its left, so a single rolling row suffices (at the price of path reconstruction).' },
      { q: 'In Unique Paths II, what is <code>dp</code> for an obstacle cell?', options: ['1', '0', '-1', 'dp[i-1][j] + dp[i][j-1]'], answer: 1, explain: 'No path can pass through a blocked cell, so the number of ways to be there is 0 and it contributes nothing to later cells.' },
      { q: 'How many unique paths are there in a 3 x 3 grid?', options: ['6', '9', '3', '12'], answer: 0, explain: 'C(4, 2) = 6. Table rows: 1 1 1 / 1 2 3 / 1 3 6.' },
      { q: 'What is the time complexity of grid DP on an R x C grid?', options: ['O(R + C)', 'O(2^(R+C))', 'O(R x C)', 'O(R x C x (R + C))'], answer: 2, explain: 'R x C states, each computed in O(1) from two neighbours.' },
    ],

    problems: [
      { title: 'Unique Paths', url: 'https://leetcode.com/problems/unique-paths/', difficulty: 'Medium', note: 'dp[i][j] = up + left; or the combinatorics formula.' },
      { title: 'Unique Paths II', url: 'https://leetcode.com/problems/unique-paths-ii/', difficulty: 'Medium', note: 'Obstacle cells get 0; handle a blocked start.' },
      { title: 'Minimum Path Sum', url: 'https://leetcode.com/problems/minimum-path-sum/', difficulty: 'Medium', note: 'Initialise the first row and column as running sums.' },
      { title: 'Triangle', url: 'https://leetcode.com/problems/triangle/', difficulty: 'Medium', note: 'Go bottom-up for O(n) extra space.' },
      { title: 'Maximal Square', url: 'https://leetcode.com/problems/maximal-square/', difficulty: 'Medium', note: 'dp = 1 + min(up, left, diagonal).' },
      { title: 'Minimum Falling Path Sum', url: 'https://leetcode.com/problems/minimum-falling-path-sum/', difficulty: 'Medium', note: 'Three predecessors in the row above.' },
      { title: 'Dungeon Game', url: 'https://leetcode.com/problems/dungeon-game/', difficulty: 'Hard', note: 'Run the DP backwards from the princess: the state is the health needed to enter.' },
    ],
  });

  // ---------------------------------------------------------------- knapsack
  function checkKnap(wt, val, W, maxN, maxW) {
    if (wt.length < 1 || wt.length > maxN) throw new Error(`Use 1 to ${maxN} items.`);
    if (wt.length !== val.length) throw new Error('Weights and values must have the same count.');
    if (wt.some((x) => !Number.isInteger(x) || x < 1 || x > maxW)) throw new Error(`Weights must be whole numbers from 1 to ${maxW}.`);
    if (val.some((x) => !Number.isInteger(x) || x < 0 || x > 99)) throw new Error('Values must be whole numbers from 0 to 99.');
    if (!Number.isInteger(W) || W < 1 || W > maxW) throw new Error(`Capacity must be 1 to ${maxW}.`);
  }

  DSA.topic({
    id: 'knapsack',
    title: '0/1 Knapsack',
    level: 'intermediate',
    minutes: 55,
    summary: 'Choose a subset of items, each at most once, to maximise value under a weight limit: the template for every "take it or leave it" DP.',
    tags: ['dynamic programming', 'knapsack', '0/1', 'subset', 'space optimisation'],
    prereqs: ['coin-change', 'grid-dp'],

    glance: {
      idea: 'Pick items with weights and values to fit a bag, using each item <b>at most once</b>. For every item: <b>skip</b> it, or <b>take</b> it and use the leftover capacity.',
      analogy: 'packing a backpack for a trip: for each thing, decide in or out, knowing how much room is left.',
      steps: [
        'Say what <code>dp[i][w]</code> means: best value using the first <i>i</i> items with capacity <i>w</i>.',
        'Row 0 is all zeros: no items, no value.',
        'Skip: <code>dp[i][w] = dp[i-1][w]</code>.',
        'Take (only if <code>wt[i] &lt;= w</code>): <code>dp[i-1][w - wt[i]] + val[i]</code>. Keep the bigger of skip and take.',
        'Answer <code>dp[n][W]</code>. Trace back: if a cell differs from the row above, that item was taken.',
        'Time O(nW). 1D version (O(W) space): <code>for w = W down to wt: dp[w] = max(dp[w], dp[w-wt] + val)</code>, capacity loop <b>downwards</b>.',
      ],
      when: [
        '"Choose a subset under a budget / capacity" maximising value.',
        'Each item used once: take-or-leave decisions.',
        'Subset sum, partition equal subset, target sum, last stone weight II.',
        'Greedy by value-per-weight fails (items cannot be split).',
      ],
      gotchas: [
        '1D array: loop capacity <b>downwards</b>. Going up reuses an item (unbounded knapsack).',
        'Check <code>wt[i] &lt;= w</code> before reading <code>dp[i-1][w - wt[i]]</code>, or the index goes negative.',
        'Time O(n x W) is pseudo-polynomial: W is a number, not an input length.',
        'Trace back compares with the row <i>above</i>, not the left neighbour.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Fill a bag with the most value, without going over its weight limit (its capacity).</p><div class="eg">capacity 7
item A: weight 3, value 4
item B: weight 4, value 5
item C: weight 5, value 7</div><p>Each item is taken whole, or left behind. No halves. Best here: A + B, weight 7, value <b>9</b>.</p>` },
      { title: 'Why greedy fails', html: `<p>Grabbing the best value-per-weight first can waste space. Here the rates are 6, 5 and 4 per unit of weight.</p><div class="eg">capacity 5: items (w1,v6) (w2,v10) (w3,v12)
greedy:  w1 + w2 = 16  (w3 no longer fits)
best:    w2 + w3 = 22</div><p>We must compare real options, not just rates.</p>` },
      { title: 'One decision per item', html: `<p>For each item, with some room left <i>w</i>:</p><div class="eg">skip: best from earlier items, room w
take: value + best from earlier items,
      room w - weight</div><p>Choose the bigger. We can only take it if it fits.</p>` },
      { title: 'The table', html: `<p>Rows are items so far, columns are capacities. <code>dp[i][w]</code> is the best value using the first <i>i</i> items with room <i>w</i>.</p><div class="eg">capacity w:   0 1 2 3 4 5
no items      0 0 0 0 0 0
item (w2,v3)  0 0 3 3 3 3</div><p>Row 0 is zeros. Each new row looks only at the row above.</p>` },
      { title: 'Finding what you took', html: `<p>Start at the bottom-right cell. If it equals the cell <b>above</b>, the item was skipped. If it differs, the item was taken: subtract its weight from the column.</p><p>Either way, move up one row. Example: in the table before, 3 differs from the 0 above it, so item (w2,v3) was taken. Following these steps lists the chosen items.</p>` },
      { title: 'One array, and the big trap', html: `<p>You can shrink the table to one row, if you loop capacity from <b>high to low</b>. Looping low to high lets one item be counted again and again (that is a different problem).</p><p>Cost: about <b>n x W</b> steps. 100 items with capacity 1,000 is 100,000 steps.</p><p class="big">Try both loop directions in the visualizer.</p>` },
    ],

    lesson: [
      {
        h: 'The problem',
        html: `<p>You have <code>n</code> items. Item i has weight <code>wt[i]</code> and value <code>val[i]</code>. Your bag holds total weight at most <code>W</code>. Each item can be taken <b>once or not at all</b> (hence "0/1"). Maximise the total value.</p>
        <p>Brute force tries all 2^n subsets. Greedy by value-per-weight fails: with items (w=10,v=60), (w=20,v=100), (w=30,v=120) and W=50, the best ratios are items 1 and 2 (value 160), but items 2 and 3 give <b>220</b>. (Greedy works for the <i>fractional</i> knapsack, where you may split items; see the greedy unit.)</p>
        <p>0/1 knapsack is the parent of a huge family: subset sum, partition equal subset sum, target sum, last stone weight, ones and zeroes. Learn it deeply.</p>`,
      },
      {
        h: 'State and recurrence',
        html: `<p>Process items one at a time and decide <b>take or skip</b>. After deciding on the first i items, the only thing that matters about the future is how much capacity remains. So:</p>
        <p><b>State:</b> <code>dp[i][w]</code> = maximum value using only the first i items with capacity w.</p>
        <pre>dp[0][w] = 0                               (no items, no value)
dp[i][w] = dp[i-1][w]                       if wt[i] &gt; w   (cannot fit)
dp[i][w] = max( dp[i-1][w],                 (skip item i)
                dp[i-1][w - wt[i]] + val[i] )   (take item i)</pre>
        <p>The answer is <code>dp[n][W]</code>. Both options read the <i>previous row</i> (<code>i-1</code>), which is what enforces "each item at most once": when we take item i, the remaining capacity is filled using items before i only.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Items: (w=1,v=1), (w=3,v=4), (w=4,v=5), (w=5,v=7); capacity 7.</p>
        <table><tr><th>items used</th><th>w=0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr>
        <tr><td>none</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><td>+ (1,1)</td><td>0</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
        <tr><td>+ (3,4)</td><td>0</td><td>1</td><td>1</td><td>4</td><td>5</td><td>5</td><td>5</td><td>5</td></tr>
        <tr><td>+ (4,5)</td><td>0</td><td>1</td><td>1</td><td>4</td><td>5</td><td>6</td><td>6</td><td>9</td></tr>
        <tr><td>+ (5,7)</td><td>0</td><td>1</td><td>1</td><td>4</td><td>5</td><td>7</td><td>8</td><td>9</td></tr></table>
        <p>Answer <code>dp[4][7] = 9</code>. Check one cell: <code>dp[3][7]</code> with item (4,5): skip = dp[2][7] = 5; take = dp[2][3] + 5 = 4 + 5 = 9, so 9.</p>
        <p><b>Which items?</b> Walk back from <code>(n, W)</code>: if <code>dp[i][w] != dp[i-1][w]</code> then item i was taken, so record it and set <code>w -= wt[i]</code>; always move to <code>i-1</code>. Here items (3,4) and (4,5) are taken. The visualizer highlights the trail.</p>`,
      },
      {
        h: 'Space optimisation and the loop direction',
        html: `<p>Row i reads only row i-1, so keep a single array <code>dp[0..W]</code> and update it in place. But the direction matters:</p>
        <pre>for each item (wt, val):
    for w from W DOWN TO wt:
        dp[w] = max(dp[w], dp[w - wt] + val)</pre>
        <p>Going <b>downwards</b>, when we update <code>dp[w]</code> the cell <code>dp[w - wt]</code> (smaller index) has not been touched in this pass, so it still holds the previous row's value. If you loop <b>upwards</b>, <code>dp[w - wt]</code> may already include the current item, so the item can be used again and again. That silently turns 0/1 knapsack into <b>unbounded</b> knapsack (like coin change). Try the "forward loop (WRONG)" preset on the second visualizer tab to see the answer inflate.</p>
        <div class="callout warn">Rule of thumb: <b>0/1 &rarr; capacity loop descending; unbounded &rarr; ascending.</b> This one line is a very common interview bug.</div>`,
      },
      {
        h: 'Correctness, complexity, edge cases',
        html: `<ul>
        <li><b>Invariant:</b> after processing item i, <code>dp[w]</code> equals the best value achievable with items 1..i and capacity w. Induction on i: either the optimal set for (i, w) contains item i (value = val[i] + optimal for (i-1, w-wt[i])) or it does not (optimal for (i-1, w)). We take the better of the two.</li>
        <li><b>Time O(nW), space O(nW) or O(W).</b> This is <i>pseudo-polynomial</i>: W is a number, and writing W takes only log W bits, so the runtime is exponential in the input size. That is why knapsack stays NP-hard even though the DP is fast for W up to about 10^5 to 10^6.</li>
        <li><b>Weights larger than W</b> never fit and are skipped. <b>W = 0</b> gives value 0. <b>Zero-weight items</b> are always taken (if value positive); the descending loop handles them if you allow <code>w &gt;= wt</code>.</li>
        <li><b>Reconstructing items</b> needs the 2D table (or store choices); the 1D version only gives the value.</li>
        <li><b>Large W, small values:</b> flip the DP: <code>dp[v]</code> = minimum weight to reach value v. Runs in O(n x total value).</li></ul>`,
      },
      {
        h: 'Recognising knapsack in disguise',
        html: `<ul>
        <li><b>Subset Sum / Partition Equal Subset Sum:</b> weights = values = numbers, W = target, and dp holds booleans (<code>dp[s] |= dp[s - x]</code>).</li>
        <li><b>Target Sum:</b> assign + or - to each number; reduces to counting subsets with a given sum.</li>
        <li><b>Ones and Zeroes:</b> two capacity dimensions (zeros and ones): 2D weight.</li>
        <li><b>Last Stone Weight II:</b> split into two groups with the smallest difference: subset sum up to half of the total.</li>
        <li>Signals: "choose a subset", "each element used at most once", "budget / capacity / limit", maximise or count. If elements are reusable, think coin change instead.</li></ul>`,
      },
    ],
    takeaways: [
      '<code>dp[i][w]</code> = best value from the first i items with capacity w; transition is <b>skip vs take</b>.',
      'Take reads the <i>previous row</i> at <code>w - wt[i]</code>, which guarantees each item is used at most once.',
      '1D optimisation: iterate capacity <b>downwards</b>. Upwards means unbounded (item reuse).',
      'Time O(nW), pseudo-polynomial; reconstruct the chosen items by comparing dp[i][w] with dp[i-1][w].',
      'Subset sum, partition, target sum and many others are knapsack with booleans or counts.',
    ],

    pseudocode: [
      'knapsack(wt, val, W):',
      '  dp[0][w] = 0 for all w',
      '  for i in 1..n:',
      '    for w in 0..W:',
      '      dp[i][w] = dp[i-1][w]                       // skip item i',
      '      if wt[i] <= w:',
      '        dp[i][w] = max(dp[i][w], dp[i-1][w-wt[i]] + val[i])   // take',
      '  return dp[n][W]',
    ],

    code: {
      python: `
def knapsack(wt, val, W):
    """2D table; returns (best value, chosen item indexes)."""
    n = len(wt)
    dp = [[0] * (W + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for w in range(W + 1):
            dp[i][w] = dp[i - 1][w]                                   # skip
            if wt[i - 1] <= w:
                dp[i][w] = max(dp[i][w], dp[i - 1][w - wt[i - 1]] + val[i - 1])  # take
    chosen, w = [], W
    for i in range(n, 0, -1):
        if dp[i][w] != dp[i - 1][w]:       # item i was taken
            chosen.append(i - 1)
            w -= wt[i - 1]
    return dp[n][W], chosen[::-1]

def knapsack_1d(wt, val, W):
    dp = [0] * (W + 1)
    for i in range(len(wt)):
        for w in range(W, wt[i] - 1, -1):          # DOWNWARDS: each item once
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i])
    return dp[W]

def unbounded_1d(wt, val, W):
    dp = [0] * (W + 1)
    for i in range(len(wt)):
        for w in range(wt[i], W + 1):              # UPWARDS: item reusable
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i])
    return dp[W]

best, items = knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7)
assert best == 9 and items == [1, 2]
assert knapsack_1d([1, 3, 4, 5], [1, 4, 5, 7], 7) == 9
assert knapsack_1d([10, 20, 30], [60, 100, 120], 50) == 220
assert knapsack_1d([1, 3, 4], [15, 20, 30], 4) == 35      # 0/1: 1 + 3
assert unbounded_1d([1, 3, 4], [15, 20, 30], 4) == 60     # reuse: four 1s
print(best, items)  # 9 [1, 2]
`,
      java: `
import java.util.*;

public class Knapsack {
    static int knapsack(int[] wt, int[] val, int W) {         // 2D table
        int n = wt.length;
        int[][] dp = new int[n + 1][W + 1];
        for (int i = 1; i <= n; i++)
            for (int w = 0; w <= W; w++) {
                dp[i][w] = dp[i - 1][w];                       // skip
                if (wt[i - 1] <= w)
                    dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - wt[i - 1]] + val[i - 1]); // take
            }
        return dp[n][W];
    }

    static int knapsack1D(int[] wt, int[] val, int W) {       // O(W) space
        int[] dp = new int[W + 1];
        for (int i = 0; i < wt.length; i++)
            for (int w = W; w >= wt[i]; w--)                   // downwards: 0/1
                dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);
        return dp[W];
    }

    public static void main(String[] args) {
        int[] wt = {1, 3, 4, 5}, val = {1, 4, 5, 7};
        System.out.println(knapsack(wt, val, 7));      // 9
        System.out.println(knapsack1D(wt, val, 7));    // 9
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int knapsack(const vector<int>& wt, const vector<int>& val, int W) {   // 2D table
    int n = wt.size();
    vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));
    for (int i = 1; i <= n; i++)
        for (int w = 0; w <= W; w++) {
            dp[i][w] = dp[i - 1][w];                                   // skip
            if (wt[i - 1] <= w)
                dp[i][w] = max(dp[i][w], dp[i - 1][w - wt[i - 1]] + val[i - 1]); // take
        }
    return dp[n][W];
}

int knapsack1D(const vector<int>& wt, const vector<int>& val, int W) { // O(W) space
    vector<int> dp(W + 1, 0);
    for (size_t i = 0; i < wt.size(); i++)
        for (int w = W; w >= wt[i]; w--)                               // downwards: 0/1
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
    return dp[W];
}

int main() {
    vector<int> wt = {1, 3, 4, 5}, val = {1, 4, 5, 7};
    cout << knapsack(wt, val, 7) << " " << knapsack1D(wt, val, 7) << "\\n";   // 9 9
}
`,
    },

    complexity: [
      { label: '2D table', time: 'O(n x W)', space: 'O(n x W)', note: 'allows reconstructing the chosen items' },
      { label: '1D rolling array', time: 'O(n x W)', space: 'O(W)', note: 'loop capacity downwards' },
      { label: 'Brute force subsets', time: 'O(2^n)', space: 'O(n)', note: 'what the DP replaces' },
    ],
    complexityNote: '<p><b>Pseudo-polynomial:</b> O(nW) depends on the numeric value of W. For huge W with small total value use the dual DP (min weight for each value).</p>',

    viz: [
      {
        title: '2D table',
        legend: { current: 'cell being filled', compare: 'cells it reads (skip / take)', dim: 'take option, not better', found: 'taking the item wins / item chosen', done: 'best value, final', path: 'traceback path' },
        inputs: [
          { name: 'wt', label: 'Weights', type: 'numbers', default: '1, 3, 4, 5' },
          { name: 'val', label: 'Values', type: 'numbers', default: '1, 4, 5, 7' },
          { name: 'W', label: 'Capacity (1-12)', type: 'number', default: '7' },
        ],
        presets: [
          { label: 'Textbook (answer 9)', values: { wt: '1, 3, 4, 5', val: '1, 4, 5, 7', W: '7' } },
          { label: 'Greedy-by-ratio fails', values: { wt: '1, 2, 3', val: '6, 10, 12', W: '5' } },
          { label: 'Tiny: nothing fits well', values: { wt: '6, 7, 8', val: '10, 12, 15', W: '9' } },
          { label: '5 items', values: { wt: '2, 1, 3, 2, 4', val: '12, 10, 20, 15, 25', W: '8' } },
        ],
        random: () => {
          const n = util.randInt(3, 5);
          return { wt: util.randArray(n, 1, 6).join(', '), val: util.randArray(n, 1, 20).join(', '), W: String(util.randInt(5, 11)) };
        },
        pseudocode: [
          'dp[0][w] = 0 for all w',
          'for i in 1..n:',
          '  for w in 0..W:',
          '    dp[i][w] = dp[i-1][w]                       // skip item i',
          '    if wt[i] <= w:',
          '      dp[i][w] = max(dp[i][w], dp[i-1][w-wt[i]] + val[i])   // take',
          'return dp[n][W]   // trace back to list the items',
        ],
        run: function* ({ wt, val, W }) {
          checkKnap(wt, val, W, 6, 12);
          const n = wt.length;
          const cells = [];
          const cols = [];
          for (let w = 0; w <= W; w++) cols.push(String(w));
          const rows = ['no items'];
          for (let i = 0; i <= n; i++) cells.push(new Array(W + 1).fill(''));
          for (let i = 1; i <= n; i++) rows.push(`item ${i} (w${wt[i - 1]}, v${val[i - 1]})`);
          for (let w = 0; w <= W; w++) cells[0][w] = 0;
          const st = {};
          for (let w = 0; w <= W; w++) st['0,' + w] = 'done';
          const items = wt.map((x, i) => `#${i + 1}: w=${x}, v=${val[i]}`);
          const views = (s) => [
            { kind: 'array', label: 'Items (weight / value)', items, },
            { kind: 'grid', label: 'dp[i][w]: best value with first i items and capacity w', cells, rowLabels: rows, colLabels: cols, states: Object.assign({}, st, s), compact: true },
          ];
          yield { line: 1, msg: `Row 0: with no items the best value is 0 for every capacity. Capacity W = ${W}.`, vars: { n, W }, views: views({}) };
          for (let i = 1; i <= n; i++) {
            const wi = wt[i - 1], vi = val[i - 1];
            for (let w = 0; w <= W; w++) {
              const skip = cells[i - 1][w];
              if (wi > w) {
                cells[i][w] = skip; st[i + ',' + w] = 'done';
                yield { line: [4, 5], msg: `Item ${i} (weight ${wi}) is too heavy for room ${w}. Keep ${skip}.`, vars: { i, w, skip }, views: views({ [i + ',' + w]: 'current', [(i - 1) + ',' + w]: 'compare' }) };
              } else {
                const take = cells[i - 1][w - wi] + vi;
                cells[i][w] = Math.max(skip, take); st[i + ',' + w] = 'done';
                yield { line: [4, 6], msg: `Item ${i}, room ${w}. Skip it: ${skip}. Take it: ${cells[i - 1][w - wi]} + ${vi} = ${take}. Best = ${cells[i][w]} (${take > skip ? 'take' : 'skip'}).`, vars: { i, w, skip, take, best: cells[i][w] }, views: views({ [i + ',' + w]: take > skip ? 'found' : 'current', [(i - 1) + ',' + w]: 'compare', [(i - 1) + ',' + (w - wi)]: take > skip ? 'compare' : 'dim' }) };
              }
            }
          }
          const path = {};
          const taken = [];
          let w = W;
          for (let i = n; i >= 1; i--) {
            path[i + ',' + w] = 'path';
            if (cells[i][w] !== cells[i - 1][w]) { taken.push(i); w -= wt[i - 1]; }
          }
          path['0,' + w] = 'path';
          taken.reverse();
          const totalW = taken.reduce((s, k) => s + wt[k - 1], 0);
          yield { line: 7, msg: `Best value = ${cells[n][W]}. A cell that differs from the one above means that item was taken. ${taken.length ? 'Take item(s) ' + taken.join(', ') + ` (total weight ${totalW}).` : 'No item is worth taking.'}`, vars: { answer: cells[n][W], taken: taken.join(',') || 'none' }, views: [
            { kind: 'array', label: 'Items (weight / value), chosen are green', items, states: Object.fromEntries(taken.map((k) => [k - 1, 'found'])) },
            { kind: 'grid', label: 'dp table with traceback path', cells, rowLabels: rows, colLabels: cols, states: Object.assign({}, st, path), compact: true },
          ] };
        },
      },
      {
        title: '1D array (loop direction)',
        legend: { current: 'item / capacity being tried', compare: 'cell we build on', found: 'value improved / final answer' },
        inputs: [
          { name: 'wt', label: 'Weights', type: 'numbers', default: '1, 3, 4' },
          { name: 'val', label: 'Values', type: 'numbers', default: '15, 20, 30' },
          { name: 'W', label: 'Capacity (1-12)', type: 'number', default: '4' },
          { name: 'dir', label: 'Capacity loop: down (correct 0/1) or up (reuse items)', type: 'string', default: 'down' },
        ],
        presets: [
          { label: 'Correct: downwards', values: { wt: '1, 3, 4', val: '15, 20, 30', W: '4', dir: 'down' } },
          { label: 'Forward loop (WRONG)', values: { wt: '1, 3, 4', val: '15, 20, 30', W: '4', dir: 'up' } },
          { label: 'Textbook, down', values: { wt: '1, 3, 4, 5', val: '1, 4, 5, 7', W: '7', dir: 'down' } },
        ],
        random: () => {
          const n = util.randInt(3, 4);
          return { wt: util.randArray(n, 1, 5).join(', '), val: util.randArray(n, 1, 20).join(', '), W: String(util.randInt(5, 10)), dir: 'down' };
        },
        pseudocode: [
          'dp[0..W] = 0',
          'for each item (wt, val):',
          '  for w from W down to wt:        // "up" = wrong for 0/1',
          '    dp[w] = max(dp[w], dp[w-wt] + val)',
          'return dp[W]',
        ],
        run: function* ({ wt, val, W, dir }) {
          checkKnap(wt, val, W, 5, 12);
          const d = String(dir).trim().toLowerCase();
          if (d !== 'down' && d !== 'up') throw new Error('Direction must be "down" or "up".');
          const dp = new Array(W + 1).fill(0);
          const items = wt.map((x, i) => `#${i + 1}: w=${x}, v=${val[i]}`);
          const views = (s, ptr, itemSt) => [
            { kind: 'array', label: 'Items', items, states: itemSt || {} },
            { kind: 'array', label: 'dp[w] = best value with capacity w', items: dp, states: s || {}, pointers: ptr },
          ];
          yield { line: 1, msg: `dp[0..${W}] = 0. Loop direction: <b>${d === 'down' ? 'downwards (correct for 0/1)' : 'UPWARDS (items can be reused: this is unbounded knapsack!)'}</b>.`, vars: { W, direction: d }, views: views({}) };
          for (let i = 0; i < wt.length; i++) {
            const wi = wt[i], vi = val[i];
            yield { line: 2, msg: `Process item #${i + 1} (w=${wi}, v=${vi}).`, vars: { item: i + 1, wt: wi, val: vi }, views: views({}, {}, { [i]: 'current' }) };
            const order = [];
            if (d === 'down') for (let w = W; w >= wi; w--) order.push(w); else for (let w = wi; w <= W; w++) order.push(w);
            for (const w of order) {
              const skip = dp[w], take = dp[w - wi] + vi;
              yield { line: [3, 4], msg: `Room ${w}: keep ${skip}, or take item #${i + 1} on top of ${dp[w - wi]} &rarr; ${take}.${d === 'up' && w - wi >= wi ? ' (that cell may already hold this item!)' : ''}`, vars: { item: i + 1, w, skip, take }, views: views({ [w]: 'current', [w - wi]: 'compare' }, { w, 'w-wt': w - wi }, { [i]: 'current' }) };
              if (take > skip) {
                dp[w] = take;
                yield { line: 4, msg: `Update dp[${w}] = ${take}.`, vars: { item: i + 1, w, 'dp[w]': take }, views: views({ [w]: 'found' }, { w }, { [i]: 'current' }) };
              }
            }
          }
          yield { line: 5, msg: d === 'down' ? `Answer = dp[${W}] = ${dp[W]} (each item used at most once).` : `Result ${dp[W]}. Looping up lets one item be used many times, so this can beat the true 0/1 answer. Re-run with "down".`, vars: { answer: dp[W] }, views: views({ [W]: 'found' }) };
        },
      },
    ],

    quiz: [
      { q: 'Weights <code>[1, 3, 4, 5]</code>, values <code>[1, 4, 5, 7]</code>, capacity 7. What is the best total value?', options: ['8', '9', '10', '11'], answer: 1, explain: 'Items with weights 3 and 4 give value 4 + 5 = 9 at weight 7. Item 5 + item 1 gives only 8.' },
      { q: 'In the 1D knapsack optimisation, why does the capacity loop run from W <b>down</b> to wt?', options: ['So that each item is used at most once: dp[w - wt] must still hold the previous item-row value', 'It is faster', 'To handle negative weights', 'To sort the items'], answer: 0, explain: 'Going upwards, dp[w - wt] could already include the current item, allowing reuse (unbounded knapsack). Downwards it is untouched in this pass.' },
      { q: 'Why is O(nW) called pseudo-polynomial?', options: ['It is exponential in n', 'It uses floating-point numbers', 'W is a number whose input size is only log W bits, so the runtime is exponential in the input length', 'It only works for small n'], answer: 2, explain: 'The running time grows with the value of W, not with the number of bits that encode it.' },
      { q: 'Which space does the 1D 0/1 knapsack need?', options: ['O(n x W)', 'O(n)', 'O(n^2)', 'O(W)'], answer: 3, explain: 'Row i needs only row i-1, so one array of size W+1 suffices.' },
      { q: 'What does <code>dp[i][w]</code> mean?', options: ['The weight of item i', 'The best value using only the first i items with capacity w', 'The number of items taken so far', 'Whether weight w is reachable'], answer: 1, explain: 'It is the optimum for the prefix of i items and capacity w; the answer is dp[n][W].' },
      { q: 'Traceback: <code>dp[i][w] != dp[i-1][w]</code> tells you that...', options: ['item i was skipped', 'the table has a bug', 'item i was taken, so continue with w - wt[i]', 'capacity is exhausted'], answer: 2, explain: 'If taking the item improved the value, the cell differs from the row above; then jump to column w - wt[i] in row i-1.' },
      { q: 'Items (w,v): (10,60), (20,100), (30,120); capacity 50. What is the optimum 0/1 value?', options: ['160', '180', '200', '220'], answer: 3, explain: 'Take the items of weight 20 and 30: 100 + 120 = 220. Greedy by value/weight takes 10 and 20 for only 160.' },
    ],

    problems: [
      { title: '0 - 1 Knapsack Problem (GfG)', url: 'https://www.geeksforgeeks.org/problems/0-1-knapsack-problem0945/1', difficulty: 'Medium', note: 'The textbook version; try both the 2D and 1D forms.' },
      { title: 'Partition Equal Subset Sum', url: 'https://leetcode.com/problems/partition-equal-subset-sum/', difficulty: 'Medium', note: 'Subset sum to total/2 with booleans; loop downwards.' },
      { title: 'Last Stone Weight II', url: 'https://leetcode.com/problems/last-stone-weight-ii/', difficulty: 'Medium', note: 'Minimise the difference of two groups: reachable subset sums up to total/2.' },
      { title: 'Target Sum', url: 'https://leetcode.com/problems/target-sum/', difficulty: 'Medium', note: 'Count subsets with sum (total + target)/2.' },
      { title: 'Ones and Zeroes', url: 'https://leetcode.com/problems/ones-and-zeroes/', difficulty: 'Medium', note: 'Knapsack with two capacities: zeros and ones.' },
      { title: 'Coin Change II', url: 'https://leetcode.com/problems/coin-change-ii/', difficulty: 'Medium', note: 'Compare: the unbounded cousin (ascending loop).' },
      { title: 'Profitable Schemes', url: 'https://leetcode.com/problems/profitable-schemes/', difficulty: 'Hard', note: 'Counting knapsack with a people budget and a profit threshold.' },
    ],
  });
})();
