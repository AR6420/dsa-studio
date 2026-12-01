// Unit: foundations  (big-o, recursion, math-basics, bit-manipulation)
(function () {
  const { util } = DSA;

  // ===================================================================== BIG-O
  DSA.topic({
    id: 'big-o',
    title: 'Big-O & Complexity Analysis',
    level: 'beginner',
    minutes: 45,
    summary: 'Describe how running time and memory grow with input size, so you can compare algorithms before running them.',
    tags: ['complexity', 'big-o', 'analysis', 'amortized'],
    prereqs: [],

    glance: {
      idea: 'Big-O counts how the number of steps <b>grows</b> as the input grows, ignoring constants. It tells you which algorithm still works when n is huge.',
      analogy: 'comparing travel plans by how the trip time grows with distance: walking, car and plane all scale differently, so the winner changes as the trip gets longer.',
      steps: [
        'Pick the input size <b>n</b> (array length, number of nodes, number of digits).',
        'Count how often the busiest line runs, as a formula in n.',
        'Drop constants and small terms: <code>3n² + 20n + 5</code> becomes <b>n²</b>.',
        'Loops in a row <b>add</b> (keep the biggest). Loops inside loops <b>multiply</b>.',
        'Halving the problem each step gives <b>log n</b>.',
        'Check the limits: about 10<sup>8</sup> simple steps fit in one second.',
      ],
      when: [
        'Constraint <code>n ≤ 10<sup>5</sup></code> means you need O(n log n) or better.',
        'Constraint <code>n ≤ 20</code> hints at an exponential search such as subsets.',
        'Two independent inputs means two letters: O(a·b), not O(n²).',
        'The problem asks you to improve a brute force, so name its cost first.',
      ],
      gotchas: [
        'Slicing, string <code>+=</code> and <code>x in list</code> are O(n), not O(1).',
        'Recursion uses stack space: depth d costs O(d) memory.',
        'An inner loop that doubles (<code>j *= 2</code>) is log n, not n.',
        'Hash lookups are <i>expected</i> O(1), not guaranteed.',
      ],
    },
    story: [
      { title: 'Why not just use a stopwatch?', html: `<p class="big">Speed on your laptop tells you little. Growth tells you everything.</p><div class="eg">100 items:        both programs feel instant
1,000,000 items:  one takes 1 second, one takes 1 hour</div><p>Stopwatch times change with the computer. So we ask a steadier question: <b>if the input gets bigger, how many more steps do we need?</b></p>` },
      { title: 'Count steps, not seconds', html: `<p>Let <b>n</b> be the input size. Count the basic steps as a formula in n.</p><div class="eg">for i in range(n):  work()           → n steps
for i in range(n):
  for j in range(n): work()           → n × n steps</div><p>Double n. The first loop takes 2× the steps. The nested one takes <b>4×</b>. That growth shape is what we care about.</p>` },
      { title: 'Throw away the small stuff', html: `<p>For big n only the fastest-growing part matters, so we drop constants and small terms.</p><div class="eg">3n² + 20n + 500   →   n²
n + n + n         →   n</div><p>We write the result as <b><dfn title="Big-O: a label for how fast the step count grows">O(n²)</dfn></b>, said "big-oh of n squared".</p>` },
      { title: 'The shapes to know', html: `<table><tr><th>Name</th><th>Looks like</th><th>1,000 items</th></tr><tr><td>O(1)</td><td>one array lookup</td><td>1</td></tr><tr><td>O(log n)</td><td>halve each step</td><td>~10</td></tr><tr><td>O(n)</td><td>one loop</td><td>1,000</td></tr><tr><td>O(n log n)</td><td>good sorting</td><td>~10,000</td></tr><tr><td>O(n²)</td><td>loop in a loop</td><td>1,000,000</td></tr><tr><td>O(2ⁿ)</td><td>try every subset</td><td>impossible</td></tr></table><p><b>log n</b> = how many times you can halve n before reaching 1. <b>2ⁿ</b> = 2 × 2 × … (n times).</p>` },
      { title: 'Combine them: add or multiply', html: `<p>Loops <b>one after another</b> add, so keep the biggest. A loop <b>inside</b> a loop multiplies.</p><div class="eg">loop n; then loop n          → n + n = O(n)
loop n { loop n }            → n × n = O(n²)
while n &gt; 1: n = n / 2     → O(log n)</div><p>Halving works because 1,000 only needs about 10 halvings to reach 1.</p>` },
      { title: 'Use it before you code', html: `<p class="big">About 100 million simple steps fit in one second.</p><div class="eg">n = 100,000  and  O(n²)  →  10,000,000,000 steps  ✗
n = 100,000  and  O(n log n)  →  ~1,700,000 steps  ✓</div><p>Read the limits in a problem first. They tell you which complexity you are allowed. Then press <b>Play</b> and watch the curves split apart.</p>` },
    ],

    lesson: [
      {
        h: 'Why we need a yardstick',
        html: `<p>Imagine two programs that both find a duplicate in a list. On your laptop, with 100 numbers, both finish instantly. With 1,000,000 numbers one finishes in a blink and the other is still running after an hour. Timing programs with a stopwatch is unreliable (it depends on the machine, language, and background load), so computer scientists measure something more stable: <b>how the amount of work grows as the input grows</b>.</p>
        <p>We pick a size <code>n</code> (length of the array, number of nodes, number of digits...) and count the <i>basic operations</i> the algorithm performs: comparisons, additions, array reads. Then we ask: if <code>n</code> doubles, what happens to the work? Does it double (linear), quadruple (quadratic), or barely move (logarithmic)? That growth <i>shape</i> is what Big-O captures.</p>
        <div class="callout">Big-O is about <b>scaling</b>, not speed. An <code>O(n)</code> algorithm can be slower than an <code>O(n²)</code> one for tiny inputs. But the quadratic one always loses eventually, and in contests and interviews "eventually" is about <code>n = 10<sup>5</sup></code>.</div>`,
      },
      {
        h: 'Counting operations: a worked example',
        html: `<p>Look at this loop and count how many times the innermost line runs:</p>
        <pre>for i in range(n):          # runs n times
    for j in range(i):      # runs i times for each i
        work()              # 0 + 1 + 2 + ... + (n-1) times in total</pre>
        <p>The total is <code>0 + 1 + ... + (n-1) = n(n-1)/2 = n²/2 - n/2</code>. Now simplify the way Big-O does:</p>
        <ol><li><b>Drop lower-order terms</b>: for large <code>n</code>, <code>n²</code> dwarfs <code>n</code>. Left with <code>n²/2</code>.</li>
        <li><b>Drop constant factors</b>: the <code>1/2</code> does not change the growth shape (double n, still 4x work). Left with <code>n²</code>.</li></ol>
        <p>So this nested loop is <b>O(n²)</b>. The same two rules turn <code>3n + 50</code> into <code>O(n)</code> and <code>5n³ + 100n² + 7</code> into <code>O(n³)</code>.</p>
        <table><tr><th>n</th><th>n(n-1)/2 exact</th><th>n² / 2</th></tr>
        <tr><td>10</td><td>45</td><td>50</td></tr><tr><td>1,000</td><td>499,500</td><td>500,000</td></tr><tr><td>100,000</td><td>4,999,950,000</td><td>5,000,000,000</td></tr></table>
        <p>The approximation gets closer to the truth as <code>n</code> grows. That is the whole point.</p>`,
      },
      {
        h: 'The formal definition (O, Ω, Θ)',
        html: `<p><code>f(n) = O(g(n))</code> means: there exist constants <code>c &gt; 0</code> and <code>n₀</code> such that <code>f(n) ≤ c·g(n)</code> for every <code>n ≥ n₀</code>. In words: <b>g is an upper bound on f, up to a constant, for large inputs</b>.</p>
        <ul><li><b>O (big-oh)</b>: upper bound. "At most this fast-growing."</li>
        <li><b>Ω (omega)</b>: lower bound. "At least this much."</li>
        <li><b>Θ (theta)</b>: tight bound: both O and Ω. "Exactly this growth."</li></ul>
        <p>Technically <code>3n</code> is <code>O(n²)</code> too (it is bounded above by n²), but that is a useless statement. In practice, when people say "this is O(n)" they mean the <b>tightest</b> bound, i.e. Θ. Also, O says nothing about <i>which case</i>: you can talk about the best, average, or worst case of an algorithm, each with its own O. Linear search is <code>O(1)</code> best case (target is first), <code>O(n)</code> worst case.</p>`,
      },
      {
        h: 'Rules of thumb for analysing code',
        html: `<ul>
        <li><b>Sequential blocks add</b>: a loop of n followed by a loop of n is <code>O(n + n) = O(n)</code>. Keep the largest.</li>
        <li><b>Nested blocks multiply</b>: a loop of n containing a loop of m is <code>O(n·m)</code>.</li>
        <li><b>Different inputs, different letters</b>: looping over array A (size a) then over array B (size b) is <code>O(a + b)</code>, and nested is <code>O(a·b)</code>. Never write <code>O(n)</code> if there are two independent sizes.</li>
        <li><b>Halving or doubling the problem each step gives log</b>: <code>while n &gt; 1: n //= 2</code> runs <code>log₂ n</code> times. Binary search, balanced trees, and "number of digits" all hide a log.</li>
        <li><b>Loop with a log-time body</b>: n iterations each costing log n gives <code>O(n log n)</code> (e.g. n heap pushes, or sorting).</li>
        <li><b>Recursion</b>: cost = (number of calls) × (work per call). Naive <code>fib(n)</code> makes about <code>2ⁿ</code> calls, so it is exponential; with memoisation each <code>fib(k)</code> is computed once, so it is <code>O(n)</code>.</li>
        <li><b>Library calls are not free</b>: <code>list.insert(0, x)</code>, <code>s += c</code> in a loop (string rebuild), <code>x in list</code>, <code>sorted()</code>, slicing <code>a[i:j]</code> all cost more than O(1). Count them.</li></ul>`,
      },
      {
        h: 'The common classes and what they allow',
        html: `<p>A modern machine does roughly <code>10<sup>8</sup></code> simple operations per second. Use the input limit to work out what complexity is acceptable:</p>
        <table><tr><th>Class</th><th>Typical example</th><th>Max n for ~1 second</th></tr>
        <tr><td>O(1)</td><td>array index, hash lookup</td><td>any</td></tr>
        <tr><td>O(log n)</td><td>binary search, heap push</td><td>10<sup>18</sup>+</td></tr>
        <tr><td>O(n)</td><td>one pass, hash-set scan</td><td>~10<sup>8</sup></td></tr>
        <tr><td>O(n log n)</td><td>merge sort, sort then scan</td><td>~5·10<sup>6</sup></td></tr>
        <tr><td>O(n²)</td><td>all pairs, simple DP table</td><td>~10<sup>4</sup></td></tr>
        <tr><td>O(n³)</td><td>Floyd-Warshall, naive matrix multiply</td><td>~500</td></tr>
        <tr><td>O(2ⁿ)</td><td>all subsets, naive recursion</td><td>~25</td></tr>
        <tr><td>O(n!)</td><td>all permutations</td><td>~10</td></tr></table>
        <p><b>This is the single most useful interview habit</b>: read the constraints first. If <code>n ≤ 10<sup>5</sup></code>, a quadratic solution (10<sup>10</sup> ops) will time out and you must find <code>O(n log n)</code> or <code>O(n)</code>. If <code>n ≤ 20</code>, the intended solution is probably exponential (bitmask or backtracking).</p>`,
      },
      {
        h: 'Space complexity and the hidden stack',
        html: `<p>Space complexity counts the <b>extra</b> memory beyond the input: arrays, hash maps, and the <b>recursion call stack</b>. A recursive function that goes <code>d</code> levels deep uses <code>O(d)</code> stack space even if it allocates nothing. A recursive DFS on a path-shaped graph with n nodes therefore needs <code>O(n)</code> space; recursive binary search needs <code>O(log n)</code>; a loop version needs <code>O(1)</code>.</p>
        <p>Typical trade: spend memory to save time. Two Sum with a hash map is <code>O(n)</code> time and <code>O(n)</code> space; the brute force is <code>O(n²)</code> time and <code>O(1)</code> space. "In-place" means <code>O(1)</code> extra space.</p>`,
      },
      {
        h: 'Amortized analysis and common mistakes',
        html: `<p><b>Amortized</b> cost averages the cost of an operation over a worst-case <i>sequence</i> of operations. A dynamic array (<code>list.append</code>) is the classic case: most appends cost <code>O(1)</code>, but when the buffer is full it doubles and copies <code>k</code> elements. The copies happen at sizes 1, 2, 4, 8, ... so n appends cost at most <code>n + (1 + 2 + 4 + ... + n) &lt; 3n</code>: <b>amortized O(1) per append</b>. No randomness is involved; it is a guarantee over the sequence.</p>
        <p>The same idea explains why the <code>while</code> inside a <code>for</code> in two-pointer and monotonic-stack code is still <code>O(n)</code>: each element is pushed once and popped once, so total inner work is bounded by <code>n</code>, not <code>n²</code>.</p>
        <div class="callout warn"><b>Common mistakes:</b> (1) counting a nested loop as O(n²) when the inner loop shrinks geometrically (<code>j *= 2</code> gives O(n log n) overall); (2) forgetting that string concatenation or slicing copies; (3) quoting O(n) when the work depends on two inputs; (4) ignoring that <code>n</code> for numeric problems is the <i>value</i> (trial division up to <code>√n</code>) not the digit count; (5) assuming hash lookups are guaranteed O(1) (they are expected O(1)).</div>`,
      },
    ],
    takeaways: [
      'Big-O describes <b>growth</b> as n gets large: drop constants and lower-order terms.',
      'Sequential steps add, nested steps multiply, halving gives a <code>log n</code>.',
      'Use the constraints: <code>n ≤ 10<sup>5</sup></code> means you need <code>O(n log n)</code> or better; <code>n ≤ 20</code> hints at <code>O(2ⁿ)</code>.',
      'Count recursion stack as space; count hidden library costs (slicing, string concat, <code>in list</code>).',
      'Amortized O(1) (dynamic array append) is a worst-case guarantee over a sequence, not luck.',
    ],

    pseudocode: [
      'procedure countOps(n)',
      '  linear ← 0; quadratic ← 0; halving ← 0',
      '  for i ← 1 to n:  linear ← linear + 1',
      '  for i ← 1 to n: for j ← 1 to n:  quadratic ← quadratic + 1',
      '  x ← n; while x > 1: x ← x / 2; halving ← halving + 1',
      '  return (linear, quadratic, halving)',
    ],

    code: {
      python: `
def linear(n):            # O(n): one pass
    total = 0
    for i in range(n):
        total += i
    return total

def has_pair_quadratic(a, target):   # O(n^2) time, O(1) space
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] + a[j] == target:
                return True
    return False

def has_pair_hash(a, target):        # O(n) expected time, O(n) space
    seen = set()
    for x in a:
        if target - x in seen:
            return True
        seen.add(x)
    return False

def halvings(n):          # O(log n): how many times can n be halved?
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps

def count_ops(n):         # matches the visualizer
    lin = sum(1 for _ in range(n))
    quad = sum(1 for _ in range(n) for _ in range(n))
    return lin, quad, halvings(n)

assert has_pair_quadratic([3, 8, 1, 7], 15) and has_pair_hash([3, 8, 1, 7], 15)
assert not has_pair_hash([1, 2, 3], 100)
assert halvings(1024) == 10
assert count_ops(8) == (8, 64, 3)
print(count_ops(8))
`,
      java: `
import java.util.*;

public class BigO {
    static long linear(int n) {              // O(n)
        long total = 0;
        for (int i = 0; i < n; i++) total += i;
        return total;
    }

    static boolean hasPairQuadratic(int[] a, int target) {   // O(n^2) time, O(1) space
        for (int i = 0; i < a.length; i++)
            for (int j = i + 1; j < a.length; j++)
                if (a[i] + a[j] == target) return true;
        return false;
    }

    static boolean hasPairHash(int[] a, int target) {        // O(n) expected, O(n) space
        Set<Integer> seen = new HashSet<>();
        for (int x : a) {
            if (seen.contains(target - x)) return true;
            seen.add(x);
        }
        return false;
    }

    static int halvings(int n) {             // O(log n)
        int steps = 0;
        while (n > 1) { n /= 2; steps++; }
        return steps;
    }

    public static void main(String[] args) {
        System.out.println(hasPairHash(new int[]{3, 8, 1, 7}, 15));  // true
        System.out.println(halvings(1024));                          // 10
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

long long linear(int n) {                 // O(n)
    long long total = 0;
    for (int i = 0; i < n; i++) total += i;
    return total;
}

bool hasPairQuadratic(const vector<int>& a, int target) {   // O(n^2), O(1) space
    for (size_t i = 0; i < a.size(); i++)
        for (size_t j = i + 1; j < a.size(); j++)
            if (a[i] + a[j] == target) return true;
    return false;
}

bool hasPairHash(const vector<int>& a, int target) {        // O(n) expected, O(n) space
    unordered_set<int> seen;
    for (int x : a) {
        if (seen.count(target - x)) return true;
        seen.insert(x);
    }
    return false;
}

int halvings(int n) {                     // O(log n)
    int steps = 0;
    while (n > 1) { n /= 2; steps++; }
    return steps;
}

int main() {
    cout << hasPairHash({3, 8, 1, 7}, 15) << " " << halvings(1024) << "\\n";  // 1 10
}
`,
    },

    complexity: [
      { label: 'Constant / log', time: 'O(1) / O(log n)', space: 'O(1)', note: 'array index, binary search: practically free' },
      { label: 'Linear / linearithmic', time: 'O(n) / O(n log n)', space: 'O(1) to O(n)', note: 'one scan, sort: the target for n up to 10^5 to 10^6' },
      { label: 'Polynomial', time: 'O(n²) / O(n³)', space: 'O(1) to O(n²)', note: 'all pairs, all triples: n up to a few thousand / 500' },
      { label: 'Exponential / factorial', time: 'O(2ⁿ) / O(n!)', space: 'O(n)', note: 'subsets, permutations: n up to about 20 / 10' },
    ],
    complexityNote: '<p>Order of growth (slowest to fastest growing): <code>1 &lt; log n &lt; √n &lt; n &lt; n log n &lt; n² &lt; n³ &lt; 2ⁿ &lt; n!</code>. Memorise this chain; every complexity question is a position on it.</p>',

    viz: [
      {
        title: 'Growth of common functions',
        legend: {},
        inputs: [{ name: 'n', label: 'Max n (2 to 40)', type: 'number', default: '16' }],
        presets: [{ label: 'n up to 8', values: { n: '8' } }, { label: 'n up to 30', values: { n: '30' } }],
        random: () => ({ n: String(util.randInt(8, 32)) }),
        pseudocode: [
          'for n ← 1 to N',
          '  compute log n, n, n·log n, n², 2ⁿ',
          '  plot all five at x = n',
          'observe which curve leaves the chart first',
        ],
        run: function* ({ n }) {
          if (!Number.isInteger(n) || n < 2 || n > 40) throw new Error('Use an integer from 2 to 40.');
          const yMax = n * n;
          const names = ['log n', 'n', 'n log n', 'n²', '2ⁿ'];
          const fns = [(k) => Math.log2(k), (k) => k, (k) => k * Math.log2(k), (k) => k * k, (k) => Math.pow(2, k)];
          const series = names.map((name) => ({ name, points: [] }));
          const r = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
          yield { line: 1, msg: `Plotting five curves for n = 1 to ${n}. Anything above ${yMax} runs off the chart.`, vars: { N: n }, views: [{ kind: 'plot', label: 'Growth', series: series.map((s) => ({ name: s.name, points: [] })), xLabel: 'n', yLabel: 'operations', yMax }] };
          for (let k = 1; k <= n; k++) {
            const vals = fns.map((f) => f(k));
            vals.forEach((v, i) => series[i].points.push([k, Math.min(v, yMax)]));
            const rows = names.map((nm, i) => `${nm} = ${r(vals[i])}`).join(', ');
            let note = '';
            if (vals[4] > yMax && Math.pow(2, k - 1) <= yMax) note = ' <b>2ⁿ just left the chart.</b>';
            yield { line: [2, 3], msg: `n = ${k}: ${rows}.${note}`, vars: { n: k, 'n²': k * k, '2ⁿ': Math.pow(2, k) }, views: [{ kind: 'plot', label: 'Growth', series, xLabel: 'n', yLabel: 'operations', yMax, marker: { x: k } }] };
          }
          yield { line: 4, msg: '2ⁿ explodes first, n² is steep, n log n stays near n, and log n is almost flat.', vars: { n }, views: [{ kind: 'plot', label: 'Growth', series, xLabel: 'n', yLabel: 'operations', yMax }] };
        },
      },
      {
        title: 'Count the operations',
        legend: { current: 'the loop step being counted' },
        inputs: [{ name: 'n', label: 'n (1 to 20)', type: 'number', default: '8' }],
        presets: [{ label: 'n = 4', values: { n: '4' } }, { label: 'n = 16', values: { n: '16' } }],
        random: () => ({ n: String(util.randInt(3, 18)) }),
        run: function* ({ n }) {
          if (!Number.isInteger(n) || n < 1 || n > 20) throw new Error('Use an integer from 1 to 20.');
          let lin = 0, quad = 0, half = 0;
          const counts = () => ({ kind: 'kv', label: 'Operation counters', data: { 'linear (n)': lin, 'quadratic (n²)': quad, 'halving (log n)': half }, keyLabel: 'loop', valueLabel: 'count' });
          const items = Array.from({ length: n }, (_, i) => i + 1);
          yield { line: 2, msg: `Three loops, n = ${n}. Expect ${n}, ${n * n} and ${Math.floor(Math.log2(n))} steps.`, vars: { n }, views: [counts()] };
          for (let i = 1; i <= n; i++) {
            lin++;
            yield { line: 3, msg: `Single loop, i = ${i}: linear becomes ${lin}.`, vars: { n, i, linear: lin }, views: [counts(), { kind: 'array', label: 'i', items, states: { [i - 1]: 'current' } }] };
          }
          for (let i = 1; i <= n; i++) {
            quad += n;
            yield { line: 4, msg: `Outer i = ${i}: the inner loop runs ${n} times, so quadratic is now ${quad}.`, vars: { n, i, quadratic: quad }, views: [counts(), { kind: 'array', label: 'outer i', items, states: { [i - 1]: 'current' } }] };
          }
          let x = n;
          const xs = [x];
          yield { line: 5, msg: `Halving loop starts with x = ${x}.`, vars: { n, x, halving: half }, views: [counts(), { kind: 'array', label: 'values of x', items: xs.slice(), states: { 0: 'current' } }] };
          while (x > 1) {
            x = Math.floor(x / 2);
            half++;
            xs.push(x);
            yield { line: 5, msg: `Halve x to ${x}. Halvings so far: ${half}.`, vars: { n, x, halving: half }, views: [counts(), { kind: 'array', label: 'values of x', items: xs.slice(), states: { [xs.length - 1]: 'current' } }] };
          }
          yield { line: 6, msg: `Linear ${lin}, quadratic ${quad}, halving ${half}. Double n: linear doubles, quadratic x4, halving +1.`, vars: { n, linear: lin, quadratic: quad, halving: half }, views: [counts()] };
        },
      },
    ],

    quiz: [
      { q: 'What is the time complexity of <code>for i in range(n): for j in range(n): work()</code> followed by <code>for k in range(n): work()</code>?', options: ['O(n)', 'O(n²)', 'O(n³)', 'O(2n)'], answer: 1, explain: 'Sequential blocks add: n² + n. Drop the lower-order term and you get O(n²).' },
      { q: 'How many times does the body of <code>while n &gt; 1: n //= 2</code> run for n = 1024?', options: ['512', '32', '5', '10'], answer: 3, explain: 'Each step halves n: 1024, 512, 256, ..., 2, 1. That is 10 halvings, exactly log₂ 1024. Halving loops are logarithmic.' },
      { q: 'An algorithm does <code>3n² + 20n + 500</code> operations. Its Big-O is:', options: ['O(n)', 'O(3n²)', 'O(n³)', 'O(n²)'], answer: 3, explain: 'Drop lower-order terms (20n, 500) and the constant factor 3, leaving O(n²). (O(n³) is technically a valid upper bound but not the tight one.)' },
      { q: 'You see the constraint <code>n ≤ 10<sup>5</sup></code>. Which complexity is the realistic target?', options: ['O(n log n) or better', 'O(n²)', 'O(2ⁿ)', 'O(n!)'], answer: 0, explain: 'n² = 10^10 operations is far beyond ~10^8 per second. O(n log n) is about 1.7 million operations, which is fine.' },
      { q: 'A dynamic array doubles its capacity when full. What is the amortized cost of <code>append</code>?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], answer: 2, explain: 'Copies happen at sizes 1, 2, 4, ... so n appends cost under 3n total work, i.e. O(1) per append amortized.' },
      { q: 'A recursive function calls itself once with n-1 and does O(1) work per call. What is its space complexity (call stack)?', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 1, explain: 'There are n nested calls alive at the deepest point, each holding a stack frame, so O(n) space.' },
      { q: 'You loop over array A (size a), then over array B (size b), then nest a loop over B inside a loop over A. What is the total time?', options: ['O(a + b)', 'O(a·b)', 'O(a + b + a·b), which is not simplifiable', 'O(max(a, b))'], answer: 1, explain: 'Sequential parts add: a + b + a·b. The product term dominates whenever both sizes are at least 2, so the total is O(a·b). Keep both letters because they are independent sizes.' },
    ],

    problems: [
      { title: 'Contains Duplicate', url: 'https://leetcode.com/problems/contains-duplicate/', difficulty: 'Easy', note: 'Compare O(n²) brute force, O(n log n) sort, O(n) hash set.' },
      { title: 'Two Sum', url: 'https://leetcode.com/problems/two-sum/', difficulty: 'Easy', note: 'Trade O(n) space for time: store complements in a hash map.' },
      { title: 'Valid Anagram', url: 'https://leetcode.com/problems/valid-anagram/', difficulty: 'Easy', note: 'Counting array gives O(n) time with O(1) space for 26 letters.' },
      { title: 'Power of Two', url: 'https://leetcode.com/problems/power-of-two/', difficulty: 'Easy', note: 'Loop is O(log n); a bit trick makes it O(1).' },
      { title: 'Climbing Stairs', url: 'https://leetcode.com/problems/climbing-stairs/', difficulty: 'Easy', note: 'Naive recursion is O(2^n); iterate for O(n) time and O(1) space.' },
      { title: 'Product of Array Except Self', url: 'https://leetcode.com/problems/product-of-array-except-self/', difficulty: 'Medium', note: 'Brute force O(n²); prefix and suffix products give O(n).' },
    ],
  });

  // ===================================================================== RECURSION
  DSA.topic({
    id: 'recursion',
    title: 'Recursion Fundamentals',
    level: 'beginner',
    minutes: 50,
    summary: 'Solve a problem by reducing it to smaller copies of itself, with a base case that stops the descent.',
    tags: ['recursion', 'call stack', 'base case', 'memoization', 'divide and conquer'],
    prereqs: ['big-o'],

    glance: {
      idea: 'A function solves a problem by calling <b>itself</b> on a smaller version, until a <b>base case</b> is small enough to answer directly.',
      analogy: 'asking the person ahead of you in a queue how many people are in front: they ask the next one, and the answers come back up the line.',
      steps: [
        'Write the <b>base case</b>: the smallest input, answered with no further call.',
        'Write the <b>recursive case</b>: build the answer from the answer to a smaller input.',
        'Make sure every call gets <b>closer</b> to the base case.',
        'Trust the smaller call is correct (leap of faith). Check the base case, then check one step: if the smaller answer is right, mine is right.',
        'If the same arguments repeat, save each answer in a table (<b>memoise</b>).',
      ],
      when: [
        '"Generate all subsets, permutations or combinations".',
        '"Count the number of ways", or a choice at every step.',
        'Trees, nested lists and divide and conquer (halve, solve, combine).',
        'Constraint <code>n ≤ 20</code> suggests include/exclude recursion.',
      ],
      gotchas: [
        'Missing base case or no progress means infinite recursion and a stack overflow.',
        'Two self-calls like <code>fib</code> blow up to O(2ⁿ) unless memoised.',
        'Depth d uses O(d) stack. Python stops near 1000 calls.',
        'Shared mutable lists leak between branches: copy, or undo the change (backtrack).',
      ],
    },
    story: [
      { title: 'A function that calls itself', html: `<p class="big">Solve a big problem by solving a smaller copy of it.</p><div class="eg">people in a queue = 1 + people ahead of me</div><p>You ask the person ahead the same question. They ask the next one. This chain of "asking the same question" is <b><dfn title="a function calling itself">recursion</dfn></b>.</p>` },
      { title: 'Every chain must stop', html: `<p>The person at the very front has nobody to ask. They just say "1". That is the <b>base case</b>: an input so small the answer is obvious.</p><div class="eg">count(front)  = 1                 ← base case
count(person) = 1 + count(ahead)  ← recursive case</div><p>Without a base case the questions never stop and the program crashes.</p>` },
      { title: 'Trace factorial', html: `<p><code>fact(n) = n × fact(n-1)</code>, and <code>fact(0) = 1</code>.</p><div class="eg">fact(3) needs fact(2)
  fact(2) needs fact(1)
    fact(1) needs fact(0)
      fact(0) = 1
    fact(1) = 1 × 1 = 1
  fact(2) = 2 × 1 = 2
fact(3) = 3 × 2 = 6</div><p>Calls go down, then answers come back up.</p>` },
      { title: 'The call stack', html: `<p>While a call waits for its helper, the computer keeps it on a pile called the <b><dfn title="memory holding every call that is still waiting">call stack</dfn></b>.</p><div class="eg">fact(0)    ← newest call, on top
fact(1)
fact(2)
fact(3)    ← oldest call, at the bottom</div><p>A recursion that goes d levels deep uses d slots of memory. Too deep, and you get a <b>stack overflow</b>.</p>` },
      { title: 'Two calls make a tree', html: `<p>Fibonacci calls itself twice: <code>fib(n) = fib(n-1) + fib(n-2)</code>.</p><div class="eg">fib(4)
├ fib(3)
│ ├ fib(2)   ← computed here...
│ └ fib(1)
└ fib(2)     ← ...and again here</div><p>The same work is done again and again, so each +1 on n multiplies the calls by about 1.6. <b>Memoising</b> means saving each answer the first time, then looking it up. Then only n answers are ever computed.</p>` },
      { title: 'Remember it in one line', html: `<p class="big">“Base case, smaller call, trust it.”</p><p>Press <b>Play</b> on the Fibonacci tree. Turn memo on and watch whole branches become instant lookups. Then try Tower of Hanoi, a puzzle about moving a stack of disks between pegs.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: trust the smaller problem',
        html: `<p>A recursive function is one that calls itself on a <b>smaller version of the same problem</b>. The mental trick that makes recursion easy is the <b>leap of faith</b>: assume the function already works for every smaller input, and ask only "how do I use that answer to solve my input?"</p>
        <p>Example: how many people are in a queue? Ask the person in front "how many people are ahead of you (including you)?" and add 1. You do not need to know how they find out. The person at the very front says "1" without asking anyone: that is the <b>base case</b>.</p>
        <p>Every correct recursive function has exactly these three ingredients:</p>
        <ol><li><b>Base case(s)</b>: inputs small enough to answer directly, with no further calls.</li>
        <li><b>Recursive case</b>: express the answer for input <code>n</code> in terms of the answer for one or more <i>smaller</i> inputs.</li>
        <li><b>Progress</b>: every call must move strictly closer to a base case. Otherwise the recursion never ends.</li></ol>
        <div class="callout">Forget the base case, or fail to make progress, and you get infinite recursion: Python raises <code>RecursionError</code> (default limit about 1000 frames), Java throws <code>StackOverflowError</code>, C++ crashes with a segmentation fault.</div>`,
      },
      {
        h: 'Worked example: factorial and the call stack',
        html: `<p><code>n! = n × (n-1)!</code> and <code>0! = 1</code>. As code: <code>fact(n) = 1 if n == 0 else n * fact(n-1)</code>. Tracing <code>fact(4)</code>:</p>
        <table><tr><th>Phase</th><th>Call stack (bottom to top)</th><th>Note</th></tr>
        <tr><td>descending</td><td>fact(4)</td><td>needs fact(3)</td></tr>
        <tr><td></td><td>fact(4), fact(3)</td><td>needs fact(2)</td></tr>
        <tr><td></td><td>fact(4), fact(3), fact(2), fact(1), fact(0)</td><td>base case: returns 1</td></tr>
        <tr><td>unwinding</td><td>fact(4), fact(3), fact(2), fact(1)</td><td>1 × 1 = 1</td></tr>
        <tr><td></td><td>fact(4), fact(3), fact(2)</td><td>2 × 1 = 2</td></tr>
        <tr><td></td><td>fact(4), fact(3)</td><td>3 × 2 = 6</td></tr>
        <tr><td></td><td>fact(4)</td><td>4 × 6 = 24, done</td></tr></table>
        <p>The computer keeps the <b>call stack</b>: each active call has a frame holding its parameters and local variables, waiting for the callee to return. Descending pushes frames; unwinding pops them. A recursion of depth <code>d</code> uses <code>O(d)</code> memory for the stack. That is why <code>fact(100000)</code> overflows even though it is "just a loop in disguise".</p>`,
      },
      {
        h: 'Why it is correct: induction',
        html: `<p>Proving a recursive function correct is the same as mathematical induction:</p>
        <ul><li><b>Base</b>: it returns the right answer for the smallest inputs.</li>
        <li><b>Step</b>: <i>if</i> it is correct for all smaller inputs, then the combination step produces the right answer for the current input.</li></ul>
        <p>This is exactly the "leap of faith". When debugging, check these two things separately instead of mentally running a 20-level-deep trace. A frequent bug is a recursive case that is correct but a base case that is missing (for example, <code>sum_list([])</code> on an empty list), or a base case that is reachable only for some inputs (negative numbers skip <code>n == 0</code>).</p>`,
      },
      {
        h: 'Branching recursion, the call tree and exponential blow-up',
        html: `<p>When a function calls itself <b>more than once</b>, the calls form a <b>tree</b>. The classic example is Fibonacci: <code>fib(n) = fib(n-1) + fib(n-2)</code>, with <code>fib(0) = 0, fib(1) = 1</code>. Open the visualizer: <code>fib(5)</code> makes 15 calls, and <code>fib(3)</code> is computed twice, <code>fib(2)</code> three times. The number of calls grows like <code>1.6ⁿ</code>, so <code>fib(50)</code> would take hours.</p>
        <p>The cure is <b>memoisation</b>: store each answer the first time you compute it and look it up afterwards. Each distinct argument is computed once, so the tree collapses to a single spine of about <code>2n</code> calls: <code>O(n)</code>. This is the bridge from recursion to dynamic programming: DP is just recursion whose repeated subproblems are cached (top-down) or filled in order (bottom-up). Turn on the "memo" option in the visualizer and watch the right half of the tree turn into instant lookups.</p>
        <p><b>Rule for time complexity of recursion</b>: (number of distinct calls) × (work per call, excluding the recursive calls). For divide and conquer that splits in half and merges in linear time (merge sort) this gives <code>O(n log n)</code>: log n levels, each doing n work in total. This is the <i>recurrence</i> <code>T(n) = 2T(n/2) + O(n)</code>.</p>`,
      },
      {
        h: 'Patterns: what to recurse on',
        html: `<ul>
        <li><b>Linear recursion on a sequence</b>: process the first element, recurse on the rest (or on index <code>i+1</code>). Sum of a list, reverse a string, palindrome check.</li>
        <li><b>Divide and conquer</b>: split in halves, solve each, combine. Binary search (one half), merge sort, quick sort, max subarray.</li>
        <li><b>Decision recursion (include / exclude)</b>: for each element choose to take it or skip it. Generates all subsets (<code>2ⁿ</code>) and underlies knapsack. Adding "undo the choice" afterwards is <b>backtracking</b>.</li>
        <li><b>Tower of Hanoi style</b>: to move n disks, first move n-1 out of the way (recursive call), do one move, then move the n-1 back (second recursive call). Total moves <code>2ⁿ - 1</code>. Try the second visualizer.</li>
        <li><b>Recursion on trees and graphs</b>: a tree is recursively defined (a node plus subtrees), so tree problems are almost always a short recursive function; DFS is recursion on a graph.</li></ul>
        <p><b>Interview signals</b>: "generate all ...", "count the number of ways", a structure defined in terms of itself (trees, nested lists), "at each step you choose between ...", constraint <code>n ≤ 20</code>.</p>`,
      },
      {
        h: 'Engineering concerns and common bugs',
        html: `<ul>
        <li><b>Stack depth</b>: Python's default limit is about 1000; deep recursion (linked list of 10<sup>5</sup> nodes) needs an iterative rewrite or an explicit stack. Java's default stack handles roughly 10<sup>4</sup> frames; C++ a bit more.</li>
        <li><b>Tail recursion</b>: if the recursive call is the very last action (<code>return helper(n-1, acc*n)</code>), a compiler <i>may</i> reuse the frame. Python and Java do not do this, so convert such functions to a loop yourself.</li>
        <li><b>Mutable arguments</b>: if you pass a list and append to it in one branch, the other branch sees the change unless you undo it (backtracking) or copy it. Copying at every call costs <code>O(n)</code> per call, so know which you are doing.</li>
        <li><b>Overlapping subproblems</b>: if the call tree shows the same arguments repeatedly, add memoisation (<code>functools.lru_cache</code> in Python, a map or array in Java/C++).</li>
        <li><b>Off-by-one in the base case</b>: <code>fib</code> needs two base cases because it looks back two steps. A recursive call that reaches back <code>k</code> steps needs <code>k</code> base cases.</li></ul>
        <div class="callout warn"><b>Debug tip:</b> print the arguments at the start of the function with indentation proportional to depth. Reading the indented trace shows the call tree directly.</div>`,
      },
    ],
    takeaways: [
      'Three ingredients: <b>base case</b>, <b>recursive case</b>, and <b>progress</b> toward the base case.',
      'Trust the smaller call ("leap of faith"); verify correctness like induction: base plus step.',
      'Each active call occupies a stack frame, so depth d costs <code>O(d)</code> space and can overflow.',
      'Multiple self-calls create a call tree; overlapping subproblems (naive <code>fib</code>) cost exponential time until memoised.',
      'Recursion cost = number of distinct calls × work per call. Halving + linear merge gives <code>O(n log n)</code>.',
    ],

    pseudocode: [
      'procedure fib(n)',
      '  if memo has n then return memo[n]      // only when memo is on',
      '  if n ≤ 1 then return n                 // base cases',
      '  a ← fib(n-1)',
      '  b ← fib(n-2)',
      '  memo[n] ← a + b; return a + b',
    ],

    code: {
      python: `
from functools import lru_cache

def factorial(n):
    if n == 0:                 # base case
        return 1
    return n * factorial(n - 1)   # recursive case: smaller input

def fib(n):                    # exponential: about 1.6^n calls
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)

@lru_cache(maxsize=None)       # memoised: each n computed once -> O(n)
def fib_memo(n):
    if n <= 1:
        return n
    return fib_memo(n - 1) + fib_memo(n - 2)

def hanoi(n, src, dst, via, moves):
    if n == 0:
        return
    hanoi(n - 1, src, via, dst, moves)   # clear the way
    moves.append((n, src, dst))          # move the biggest disk
    hanoi(n - 1, via, dst, src, moves)   # put the others back on top

def subsets(items, i=0, cur=None, out=None):
    # include / exclude recursion: 2^n leaves
    if cur is None:
        cur, out = [], []
    if i == len(items):
        out.append(cur[:])
        return out
    subsets(items, i + 1, cur, out)      # exclude items[i]
    cur.append(items[i])
    subsets(items, i + 1, cur, out)      # include items[i]
    cur.pop()                            # backtrack
    return out

assert factorial(5) == 120
assert fib(10) == 55 == fib_memo(10)
assert fib_memo(80) == 23416728348467685
m = []; hanoi(4, 'A', 'C', 'B', m)
assert len(m) == 15
assert len(subsets([1, 2, 3])) == 8
print(factorial(5), fib(10), len(m))
`,
      java: `
import java.util.*;

public class Recursion {
    static long factorial(int n) {
        if (n == 0) return 1;              // base case
        return n * factorial(n - 1);       // recursive case
    }

    static long fib(int n) {               // exponential
        if (n <= 1) return n;
        return fib(n - 1) + fib(n - 2);
    }

    static long fibMemo(int n, long[] memo) {   // O(n)
        if (n <= 1) return n;
        if (memo[n] != 0) return memo[n];
        return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
    }

    static void hanoi(int n, char src, char dst, char via, List<String> moves) {
        if (n == 0) return;
        hanoi(n - 1, src, via, dst, moves);
        moves.add("disk " + n + ": " + src + " -> " + dst);
        hanoi(n - 1, via, dst, src, moves);
    }

    static void subsets(int[] a, int i, List<Integer> cur, List<List<Integer>> out) {
        if (i == a.length) { out.add(new ArrayList<>(cur)); return; }
        subsets(a, i + 1, cur, out);                 // exclude
        cur.add(a[i]);
        subsets(a, i + 1, cur, out);                 // include
        cur.remove(cur.size() - 1);                  // backtrack
    }

    public static void main(String[] args) {
        System.out.println(factorial(5));            // 120
        System.out.println(fib(10) + " " + fibMemo(50, new long[51]));
        List<String> moves = new ArrayList<>();
        hanoi(4, 'A', 'C', 'B', moves);
        System.out.println(moves.size());            // 15
        List<List<Integer>> out = new ArrayList<>();
        subsets(new int[]{1, 2, 3}, 0, new ArrayList<>(), out);
        System.out.println(out.size());              // 8
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

long long factorial(int n) {
    if (n == 0) return 1;                  // base case
    return n * factorial(n - 1);           // recursive case
}

long long fib(int n) {                     // exponential
    return n <= 1 ? n : fib(n - 1) + fib(n - 2);
}

long long fibMemo(int n, vector<long long>& memo) {   // O(n)
    if (n <= 1) return n;
    if (memo[n] != 0) return memo[n];
    return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
}

void hanoi(int n, char src, char dst, char via, int& moves) {
    if (n == 0) return;
    hanoi(n - 1, src, via, dst, moves);
    moves++;                               // move disk n from src to dst
    hanoi(n - 1, via, dst, src, moves);
}

void subsets(const vector<int>& a, int i, vector<int>& cur, vector<vector<int>>& out) {
    if (i == (int)a.size()) { out.push_back(cur); return; }
    subsets(a, i + 1, cur, out);           // exclude
    cur.push_back(a[i]);
    subsets(a, i + 1, cur, out);           // include
    cur.pop_back();                        // backtrack
}

int main() {
    vector<long long> memo(51, 0);
    int moves = 0;
    hanoi(4, 'A', 'C', 'B', moves);
    vector<vector<int>> out; vector<int> cur;
    subsets({1, 2, 3}, 0, cur, out);
    cout << factorial(5) << " " << fib(10) << " " << fibMemo(50, memo) << " " << moves << " " << out.size() << "\\n";
}
`,
    },

    complexity: [
      { label: 'factorial(n)', time: 'O(n)', space: 'O(n)', note: 'n calls, stack depth n' },
      { label: 'fib naive', time: 'O(2ⁿ)', space: 'O(n)', note: 'about 1.6^n calls; depth only n' },
      { label: 'fib memoised', time: 'O(n)', space: 'O(n)', note: 'each n computed once; memo + stack' },
      { label: 'Tower of Hanoi', time: 'O(2ⁿ)', space: 'O(n)', note: 'exactly 2^n - 1 moves' },
      { label: 'All subsets', time: 'O(n · 2ⁿ)', space: 'O(n)', note: '2^n leaves, copying a subset costs O(n)' },
    ],
    complexityNote: '<p>Time = (number of calls) × (work per call). Space = (maximum recursion depth) × (frame size) plus any memo table. Note that naive Fibonacci has exponential time yet only <code>O(n)</code> stack space, because the tree is wide but not deep.</p>',

    viz: [
      {
        title: 'Fibonacci call tree',
        legend: { current: 'call running now', frontier: 'waiting for a smaller call', done: 'finished, answer known', found: 'answer reused from memo' },
        inputs: [
          { name: 'n', label: 'n (0 to 6)', type: 'number', default: '4' },
          { name: 'memo', label: 'Memoise? (0 = no, 1 = yes)', type: 'number', default: '0' },
        ],
        presets: [
          { label: 'fib(5), no memo', values: { n: '5', memo: '0' } },
          { label: 'fib(5), memo', values: { n: '5', memo: '1' } },
          { label: 'fib(6), memo', values: { n: '6', memo: '1' } },
        ],
        random: () => ({ n: String(util.randInt(2, 6)), memo: String(util.randInt(0, 1)) }),
        pseudocode: [
          'procedure fib(n)',
          '  if memo has n then return memo[n]      // only when memo is on',
          '  if n ≤ 1 then return n                 // base cases',
          '  a ← fib(n-1)',
          '  b ← fib(n-2)',
          '  memo[n] ← a + b; return a + b',
        ],
        run: function* ({ n, memo }) {
          if (!Number.isInteger(n) || n < 0 || n > 6) throw new Error('Use n from 0 to 6.');
          const useMemo = memo === 1;
          let root = null, nid = 0, calls = 0;
          const stack = [];        // active nodes
          const done = {};         // id -> state
          const notes = {};
          const cache = {};
          const view = () => {
            const states = Object.assign({}, done);
            stack.forEach((nd) => { states[nd.id] = 'frontier'; });
            if (stack.length) states[stack[stack.length - 1].id] = 'current';
            const data = { 'calls so far': calls };
            if (useMemo) data.memo = Object.keys(cache).length ? Object.entries(cache).map(([k, v]) => `fib(${k})=${v}`).join('  ') : '(empty)';
            return [
              { kind: 'tree', label: 'Call tree', root: root ? JSON.parse(JSON.stringify(root)) : null, states, notes: Object.assign({}, notes) },
              { kind: 'stack', label: 'Call stack (bottom to top)', items: stack.map((nd) => nd.label) },
              { kind: 'kv', label: 'Counters', data },
            ];
          };
          function* fib(k, parent) {
            const node = { id: ++nid, label: `fib(${k})`, children: [] };
            if (parent) parent.children.push(node); else root = node;
            calls++;
            stack.push(node);
            yield { line: 1, msg: `Call fib(${k}). Stack depth: ${stack.length}.`, vars: { k, calls }, views: view() };
            if (useMemo && k in cache) {
              yield { line: 2, msg: `fib(${k}) is saved in memo = ${cache[k]}. Return it at once.`, vars: { k, 'memo[k]': cache[k] }, views: view() };
              stack.pop(); done[node.id] = 'found'; notes[node.id] = '= ' + cache[k];
              return cache[k];
            }
            if (k <= 1) {
              yield { line: 3, msg: `Base case: fib(${k}) = ${k}.`, vars: { k }, views: view() };
              stack.pop(); done[node.id] = 'done'; notes[node.id] = '= ' + k;
              return k;
            }
            yield { line: 4, msg: `fib(${k}) needs fib(${k - 1}) first.`, vars: { k }, views: view() };
            const a = yield* fib(k - 1, node);
            yield { line: 5, msg: `Back in fib(${k}): fib(${k - 1}) = ${a}. Now fib(${k - 2}).`, vars: { k, a }, views: view() };
            const b = yield* fib(k - 2, node);
            const r = a + b;
            if (useMemo) cache[k] = r;
            yield { line: 6, msg: `fib(${k}) = ${a} + ${b} = ${r}.${useMemo ? ' Stored in the memo.' : ''}`, vars: { k, a, b, result: r }, views: view() };
            stack.pop(); done[node.id] = 'done'; notes[node.id] = '= ' + r;
            return r;
          }
          const res = yield* fib(n, null);
          yield { line: 6, msg: `Done: fib(${n}) = ${res} in ${calls} call(s). ${useMemo ? 'Repeats became lookups.' : 'Try memo = 1 to skip the repeats.'}`, vars: { n, result: res, calls }, views: view() };
        },
      },
      {
        title: 'Tower of Hanoi',
        legend: { swap: 'disk just moved', done: 'all disks on target' },
        inputs: [{ name: 'n', label: 'Disks (1 to 4)', type: 'number', default: '3' }],
        presets: [{ label: '2 disks', values: { n: '2' } }, { label: '4 disks', values: { n: '4' } }],
        random: () => ({ n: String(util.randInt(1, 4)) }),
        pseudocode: [
          'procedure hanoi(n, from, to, via)',
          '  if n = 0 then return',
          '  hanoi(n-1, from, via, to)       // park n-1 disks on the spare peg',
          '  move disk n from → to',
          '  hanoi(n-1, via, to, from)       // bring them on top of disk n',
        ],
        run: function* ({ n }) {
          if (!Number.isInteger(n) || n < 1 || n > 4) throw new Error('Use 1 to 4 disks.');
          const peg = { A: Array.from({ length: n }, (_, i) => n - i), B: [], C: [] };
          let moves = 0;
          const trace = [];
          const views = (hl) => [
            { kind: 'stack', label: 'Peg A (source)', items: peg.A.slice(), states: hl && hl.peg === 'A' ? { [peg.A.length - 1]: hl.state } : {} },
            { kind: 'stack', label: 'Peg B (spare)', items: peg.B.slice(), states: hl && hl.peg === 'B' ? { [peg.B.length - 1]: hl.state } : {} },
            { kind: 'stack', label: 'Peg C (target)', items: peg.C.slice(), states: hl && hl.peg === 'C' ? { [peg.C.length - 1]: hl.state } : {} },
            { kind: 'text', html: `<b>Moves so far:</b> ${moves} of ${Math.pow(2, n) - 1}<br>${trace.slice(-6).map((t) => DSA.esc(t)).join('<br>') || '(none yet)'}` },
          ];
          function* hanoi(k, from, to, via, depth) {
            yield { line: 1, msg: `${'&nbsp;'.repeat(depth * 2)}Move ${k} disk(s) from ${from} to ${to}.`, vars: { k, from, to, via, depth }, views: views() };
            if (k === 0) { yield { line: 2, msg: 'No disks left: nothing to do.', vars: { k }, views: views() }; return; }
            yield { line: 3, msg: `First park the top ${k - 1} disk(s) on ${via}.`, vars: { k }, views: views() };
            yield* hanoi(k - 1, from, via, to, depth + 1);
            const d = peg[from].pop();
            peg[to].push(d);
            moves++;
            trace.push(`${moves}. disk ${d}: ${from} to ${to}`);
            yield { line: 4, msg: `Move disk ${d} from ${from} to ${to}. This is move #${moves}.`, vars: { k, disk: d, moves }, views: views({ peg: to, state: 'swap' }) };
            yield { line: 5, msg: `Now stack the ${k - 1} parked disk(s) from ${via} on ${to}.`, vars: { k }, views: views() };
            yield* hanoi(k - 1, via, to, from, depth + 1);
          }
          yield* hanoi(n, 'A', 'C', 'B', 0);
          const ok = peg.C.length === n && peg.C.every((d, i) => d === n - i);
          yield { line: 5, msg: `Done: all ${n} disks on C in ${moves} moves.${ok ? '' : ' (unexpected state!)'}`, vars: { moves }, views: views({ peg: 'C', state: 'done' }) };
        },
      },
    ],

    quiz: [
      { q: 'Which is <b>not</b> required for a correct recursive function?', options: ['A base case', 'Progress toward the base case on every call', 'A loop inside the function', 'A recursive case that uses smaller inputs'], answer: 2, explain: 'Recursion replaces loops; you need a base case, a recursive case, and guaranteed progress. No loop is needed.' },
      { q: 'How many calls does naive <code>fib(4)</code> make, counting the first one? (fib(0)=0, fib(1)=1)', options: ['5', '7', '9', '15'], answer: 2, explain: 'calls(k) = 1 + calls(k-1) + calls(k-2), with calls(0)=calls(1)=1. So calls(2)=3, calls(3)=5, calls(4)=9.' },
      { q: 'What is the space complexity (call stack) of naive recursive <code>fib(n)</code>?', options: ['O(n)', 'O(1)', 'O(2ⁿ)', 'O(log n)'], answer: 0, explain: 'Calls run depth-first. At any moment the live frames form one root-to-node path of length at most n, even though the total number of calls is exponential.' },
      { q: 'Memoising <code>fib</code> changes the time complexity from…', options: ['O(n) to O(log n)', 'O(n²) to O(n)', 'O(n!) to O(2ⁿ)', 'O(2ⁿ) to O(n)'], answer: 3, explain: 'There are only n+1 distinct arguments. Each is computed once (O(1) work apart from lookups), so O(n) total instead of exponential.' },
      { q: 'How many moves does Tower of Hanoi need for 5 disks?', options: ['25', '31', '32', '120'], answer: 1, explain: 'T(n) = 2·T(n-1) + 1 with T(0)=0 gives 2ⁿ - 1 = 31.' },
      { q: 'What happens in Python if a recursive function never reaches its base case?', options: ['It returns None', 'It loops forever using constant memory', 'It is optimised into a loop', 'It raises RecursionError when the stack limit (about 1000) is exceeded'], answer: 3, explain: 'Every call adds a frame; Python caps the depth and raises RecursionError. Python does not do tail-call optimisation.' },
      { q: 'Merge sort splits into two halves and merges in O(n). What is the recurrence and result?', options: ['T(n) = T(n-1) + O(n), giving O(n²)', 'T(n) = 2T(n/2) + O(n), giving O(n log n)', 'T(n) = T(n/2) + O(1), giving O(log n)', 'T(n) = 2T(n-1) + O(1), giving O(2ⁿ)'], answer: 1, explain: 'Two subproblems of half size plus linear merge: log n levels each doing O(n) total work gives O(n log n).' },
      { q: 'Generating all subsets of an n-element set by include/exclude recursion produces how many leaves?', options: ['2ⁿ', 'n!', 'n²', 'n log n'], answer: 0, explain: 'Each element has two choices (in or out), independent of the others: 2 × 2 × ... × 2 = 2ⁿ.' },
    ],

    problems: [
      { title: 'Fibonacci Number', url: 'https://leetcode.com/problems/fibonacci-number/', difficulty: 'Easy', note: 'Write naive, then memoised, then the O(1)-space loop.' },
      { title: 'Power of Three', url: 'https://leetcode.com/problems/power-of-three/', difficulty: 'Easy', note: 'Recursive reduction n to n/3 with a clear base case.' },
      { title: 'Reverse String', url: 'https://leetcode.com/problems/reverse-string/', difficulty: 'Easy', note: 'Recurse on (left+1, right-1) with swap.' },
      { title: 'Climbing Stairs', url: 'https://leetcode.com/problems/climbing-stairs/', difficulty: 'Easy', note: 'Same recurrence as Fibonacci; show the call tree has repeats.' },
      { title: 'Pow(x, n)', url: 'https://leetcode.com/problems/powx-n/', difficulty: 'Medium', note: 'Halve the exponent each call: O(log n) recursion.' },
      { title: 'Subsets', url: 'https://leetcode.com/problems/subsets/', difficulty: 'Medium', note: 'Include/exclude recursion with backtracking.' },
      { title: 'Generate Parentheses', url: 'https://leetcode.com/problems/generate-parentheses/', difficulty: 'Medium', note: 'Recurse with counts of open and close used so far.' },
    ],
  });

  // ===================================================================== MATH BASICS
  DSA.topic({
    id: 'math-basics',
    title: 'Math Toolkit: GCD, Sieve, Fast Power',
    level: 'beginner',
    minutes: 50,
    summary: "Three number-theory workhorses: Euclid's GCD, the Sieve of Eratosthenes for primes, and binary exponentiation (modular fast power).",
    tags: ['math', 'gcd', 'euclid', 'sieve', 'primes', 'modular arithmetic', 'fast power'],
    prereqs: ['big-o', 'recursion'],

    glance: {
      idea: 'Three fast number tricks: <b>Euclid</b> finds the GCD (biggest shared divisor) with remainders, the <b>sieve</b> crosses out multiples to list primes, and <b>fast power</b> squares the base while halving the exponent.',
      analogy: 'shortcuts on a map: instead of walking every step (try every divisor, multiply e times), you take big jumps that skip the useless work.',
      steps: [
        'GCD: repeat <code>(a, b) ← (b, a mod b)</code> until b is 0. The answer is a.',
        'Sieve: mark 0 and 1 not prime. For each unmarked p with <code>p·p ≤ n</code>, cross out p², p²+p, p²+2p, ...',
        'Everything never crossed out is prime.',
        'Fast power: start <code>result = 1</code>. While e &gt; 0: if e is odd, multiply result by base.',
        'Then square the base, halve e, and reduce mod m after every multiply.',
      ],
      when: [
        '"Reduce a fraction", "equal-size groups", "when do two cycles align": gcd / lcm.',
        '"Count primes below n" or "all primes in a range": sieve.',
        '"Answer modulo 10<sup>9</sup>+7", or an exponent up to 10<sup>18</sup>: fast power.',
        'Modular division with a prime modulus: <code>a<sup>m-2</sup> mod m</code>.',
      ],
      gotchas: [
        'Java/C++ overflow: use 64-bit and reduce mod after <b>every</b> multiply.',
        'Negative <code>%</code> in Java/C++ can be negative: add m back.',
        'Sieve: array size n+1, handle n &lt; 2, and start crossing at p·p.',
        'lcm: divide first, <code>a / gcd * b</code>, to avoid overflow.',
      ],
    },
    story: [
      { title: 'Three shortcuts worth memorising', html: `<p class="big">Each one turns a slow idea into a few lines.</p><div class="eg">GCD    shared factor of two numbers
Sieve  every prime up to n
Power  2^1000000000 mod 1000000007</div><p><b>mod</b> means "remainder after dividing": 17 mod 5 = 2. The slow versions try everything. The fast ones use a neat fact about numbers.</p>` },
      { title: 'GCD: keep the remainder', html: `<p>The <b><dfn title="greatest common divisor: the biggest number that divides both">GCD</dfn></b> of 48 and 18 is the biggest number that divides both. Euclid's trick: replace (a, b) with (b, a mod b).</p><div class="eg">gcd(48, 18)
gcd(18, 12)    ← 48 mod 18 = 12
gcd(12, 6)     ← 18 mod 12 = 6
gcd(6, 0) = 6  ← stop when b is 0</div><p>The numbers shrink fast, so even huge inputs finish in a handful of steps.</p>` },
      { title: 'Sieve: cross out multiples', html: `<p>A <b>prime</b> is a number divisible only by 1 and itself (2, 3, 5, 7...). To find primes up to 30, start from 2 and cross out its multiples. Then take the next survivor, 3, and do the same.</p><div class="eg">2 3 <s>4</s> 5 <s>6</s> 7 <s>8 9 10</s> 11 <s>12</s> 13 ...
start crossing at p×p: 3×3 = 9</div><p>Smaller multiples were already crossed by smaller primes. Stop when p×p is bigger than n.</p>` },
      { title: 'Fast power: use the bits of e', html: `<p>To get 3¹³, write 13 as binary <code>1101</code> = 8 + 4 + 1. So 3¹³ = 3⁸ × 3⁴ × 3¹.</p><div class="eg">base: 3, 3², 3⁴, 3⁸   ← keep squaring
bits of 13 =   1  0  1  1   (from the right)
multiply in the bases whose bit is 1</div><p>Steps = number of binary digits of e, not e itself. For e = 10¹⁸ that is only about 60.</p>` },
      { title: 'Keep numbers small with mod', html: `<p>Contests ask for answers "mod 1,000,000,007" because real answers are enormous. The rule: <b>reduce after every multiply</b>.</p><div class="eg">(x × y) mod m = ((x mod m) × (y mod m)) mod m</div><p>Every value stays below m, so a product fits in a 64-bit number. Never multiply first and reduce at the end.</p>` },
      { title: 'Cost and what to remember', html: `<div class="eg">GCD     O(log min(a,b))
Sieve   O(n log log n)  ≈ linear
Power   O(log e)</div><p class="big">“Remainder, cross out, square and halve.”</p><p>Press <b>Play</b> on each visualizer and watch the numbers shrink.</p>` },
    ],

    lesson: [
      {
        h: 'Why these three show up everywhere',
        html: `<p>A surprising number of problems reduce to a small math primitive: simplifying a fraction (<b>GCD</b>), counting or listing primes (<b>sieve</b>), or computing a huge power such as <code>2<sup>10<sup>9</sup></sup> mod 1,000,000,007</code> (<b>fast exponentiation</b>). Each has a naive version that is far too slow and a short, elegant fast version. Learn the fast ones by heart; they are 5 to 10 lines each.</p>
        <p>Throughout, remember the contest convention: answers are often requested "modulo 10<sup>9</sup>+7" because the true number would overflow 64 bits. The modulus lets us keep every intermediate value small.</p>`,
      },
      {
        h: "GCD and Euclid's algorithm",
        html: `<p>The <b>greatest common divisor</b> <code>gcd(a, b)</code> is the largest integer dividing both. Brute force tries every divisor up to <code>min(a,b)</code>. Euclid (about 300 BC) does it in logarithmic time using one fact:</p>
        <div class="callout"><code>gcd(a, b) = gcd(b, a mod b)</code>, and <code>gcd(a, 0) = a</code>.</div>
        <p><b>Why it is true:</b> let <code>a = q·b + r</code> where <code>r = a mod b</code>. Any common divisor <code>d</code> of <code>a</code> and <code>b</code> divides <code>a - q·b = r</code>, so <code>d</code> divides both <code>b</code> and <code>r</code>. Conversely, any common divisor of <code>b</code> and <code>r</code> divides <code>q·b + r = a</code>. The two pairs have exactly the same common divisors, hence the same greatest one. Each step replaces the problem by a strictly smaller one, and the loop ends when the remainder hits 0.</p>
        <p><b>Trace</b> of <code>gcd(48, 18)</code>:</p>
        <table><tr><th>a</th><th>b</th><th>a mod b</th></tr><tr><td>48</td><td>18</td><td>12</td></tr><tr><td>18</td><td>12</td><td>6</td></tr><tr><td>12</td><td>6</td><td>0</td></tr><tr><td>6</td><td>0</td><td>stop: gcd = 6</td></tr></table>
        <p><b>Speed:</b> after two steps the larger number at least halves (<code>a mod b &lt; a/2</code> when a ≥ b), so there are at most about <code>2·log₂ min(a,b)</code> steps: <code>O(log min(a, b))</code>. The worst case is consecutive Fibonacci numbers.</p>
        <p><b>Derived facts:</b> <code>lcm(a, b) = a / gcd(a, b) * b</code> (divide first to avoid overflow); <code>gcd(a, b, c) = gcd(gcd(a, b), c)</code>; two numbers are <i>coprime</i> when their gcd is 1; <code>gcd(0, x) = x</code>. Negative inputs: take absolute values first. Python has <code>math.gcd</code> and <code>math.lcm</code>; Java has <code>BigInteger.gcd</code> only, so write your own; C++17 has <code>std::gcd</code> in <code>&lt;numeric&gt;</code>.</p>`,
      },
      {
        h: 'Primes: trial division and the Sieve of Eratosthenes',
        html: `<p><b>Is n prime?</b> If <code>n = a·b</code> with <code>1 &lt; a ≤ b</code> then <code>a ≤ √n</code>. So test divisors only up to <code>√n</code>: <code>O(√n)</code> per number. Fine for one query, too slow if you need all primes up to 10<sup>7</sup>.</p>
        <p><b>The sieve</b> finds <i>all</i> primes up to <code>n</code> at once. Idea: a number is prime unless some smaller prime divides it, so cross out multiples of each prime.</p>
        <ol><li>Make a boolean table <code>isPrime[0..n]</code>, all true, except 0 and 1 which are false.</li>
        <li>For each <code>p = 2, 3, 4, ...</code> with <code>p·p ≤ n</code>: if <code>isPrime[p]</code> is still true, mark <code>p², p²+p, p²+2p, ...</code> as false.</li>
        <li>Every index still true is prime.</li></ol>
        <p><b>Why start at p²?</b> A smaller multiple <code>p·k</code> with <code>k &lt; p</code> has a smaller prime factor and was already crossed out in an earlier round. <b>Why stop at √n?</b> A composite number up to n has a prime factor at most √n, so it is crossed out by then. Run the visualizer: after p = 7 on n = 50, nothing new is crossed out (11² &gt; 50).</p>
        <p><b>Cost:</b> crossing out multiples of p costs about <code>n/p</code>. The sum over primes p ≤ n of <code>n/p</code> is <code>n · log log n</code>, which is practically linear: <code>O(n log log n)</code> time, <code>O(n)</code> memory (use a bit set or <code>bytearray</code> for 10<sup>7</sup>+). Variants: a <b>smallest-prime-factor sieve</b> stores the least prime divisor of each number, letting you factorise any x ≤ n in <code>O(log x)</code>; a <b>segmented sieve</b> handles ranges <code>[L, R]</code> with R up to 10<sup>12</sup> when R - L is small.</p>`,
      },
      {
        h: 'Fast exponentiation (binary exponentiation)',
        html: `<p>Computing <code>b<sup>e</sup></code> with a loop of <code>e</code> multiplications is <code>O(e)</code>: hopeless for <code>e = 10<sup>18</sup></code>. Use the binary expansion of the exponent instead. Write <code>e = 13 = 1101₂ = 8 + 4 + 1</code>, so <code>b¹³ = b⁸ · b⁴ · b¹</code>. The powers <code>b, b², b⁴, b⁸, ...</code> are obtained by repeated squaring. Only the powers matching a 1-bit are multiplied into the answer.</p>
        <table><tr><th>step</th><th>e (binary)</th><th>low bit</th><th>result after</th><th>base after</th></tr>
        <tr><td>start</td><td>13 = 1101</td><td></td><td>1</td><td>b</td></tr>
        <tr><td>1</td><td>1101</td><td>1: multiply</td><td>b</td><td>b²</td></tr>
        <tr><td>2</td><td>110</td><td>0: skip</td><td>b</td><td>b⁴</td></tr>
        <tr><td>3</td><td>11</td><td>1: multiply</td><td>b⁵</td><td>b⁸</td></tr>
        <tr><td>4</td><td>1</td><td>1: multiply</td><td>b¹³</td><td>b¹⁶</td></tr></table>
        <p><b>Invariant:</b> at the top of every iteration, <code>answer = result × base<sup>e</sup></code> where <code>base</code> and <code>e</code> are the current values. It holds initially (<code>1 × b<sup>e</sup></code>); when e is odd we move one factor of base into result; squaring the base while halving e keeps the product unchanged. When e reaches 0 the answer is just <code>result</code>.</p>
        <p><b>Modular version:</b> since <code>(x · y) mod m = ((x mod m) · (y mod m)) mod m</code>, reduce after every multiplication. All values stay below <code>m</code>, so for <code>m ≈ 10<sup>9</sup></code> each product fits in a 64-bit integer (below 10<sup>18</sup>). Time is <code>O(log e)</code> multiplications.</p>
        <p><b>Uses:</b> modular inverse when m is prime: <code>a<sup>-1</sup> ≡ a<sup>m-2</sup> (mod m)</code> (Fermat's little theorem), which gives modular division and <code>nCr mod p</code>; matrix exponentiation for linear recurrences (<code>fib(10<sup>18</sup>)</code>); checking huge powers of two.</p>`,
      },
      {
        h: 'Edge cases, pitfalls, and how to recognise them',
        html: `<ul>
        <li><b>Overflow</b>: in Java/C++ use <code>long</code>/<code>long long</code> and reduce modulo after <i>every</i> multiplication. If the modulus can exceed about 3·10<sup>9</sup>, <code>a·b</code> overflows 64 bits (use <code>__int128</code> in C++). Python integers never overflow, but big ints are slower.</li>
        <li><b>Negative modulo</b>: in Java/C++ <code>-3 % 5 = -3</code>; add the modulus: <code>((x % m) + m) % m</code>. Python's <code>%</code> is already non-negative.</li>
        <li><b>gcd with zero</b>: <code>gcd(0, 0)</code> is conventionally 0; guard divisions by it.</li>
        <li><b>Sieve bounds</b>: allocate <code>n + 1</code> entries; handle <code>n &lt; 2</code> (no primes); start crossing at <code>p*p</code> (use <code>long</code> so <code>p*p</code> cannot overflow).</li>
        <li><b>Negative or zero exponent</b>: fast power as written needs <code>e ≥ 0</code>; for a negative exponent compute the inverse first.</li>
        <li><b>Recognise it</b>: "reduce a fraction", "makes groups of equal size" (gcd); "count primes less than n", "all primes in a range" (sieve); "answer modulo 10<sup>9</sup>+7", "compute x<sup>n</sup>", "n up to 10<sup>18</sup>" (fast power); "factorise many numbers" (smallest-prime-factor sieve).</li></ul>`,
      },
    ],
    takeaways: [
      '<code>gcd(a, b) = gcd(b, a mod b)</code>; it takes <code>O(log min(a,b))</code> steps. <code>lcm = a / gcd * b</code>.',
      'Sieve: for each prime <code>p ≤ √n</code> cross out multiples starting at <code>p²</code>. Time <code>O(n log log n)</code>.',
      'Binary exponentiation: square the base, halve the exponent, multiply into the result on odd bits. <code>O(log e)</code>.',
      'Reduce modulo after every multiplication; watch 64-bit overflow and negative remainders in Java/C++.',
      'Primality of a single number: trial division to <code>√n</code>.',
    ],

    pseudocode: [
      'procedure gcd(a, b)',
      '  while b ≠ 0:  (a, b) ← (b, a mod b)',
      '  return a',
      'procedure sieve(n)',
      '  isPrime[0..n] ← true; isPrime[0] ← isPrime[1] ← false',
      '  for p ← 2 while p·p ≤ n:',
      '    if isPrime[p]: for m ← p·p; m ≤ n; m += p:  isPrime[m] ← false',
      '  return all i with isPrime[i]',
      'procedure power(b, e, m)',
      '  result ← 1; b ← b mod m',
      '  while e > 0:',
      '    if e is odd: result ← result·b mod m',
      '    b ← b·b mod m;  e ← e >> 1',
      '  return result',
    ],

    code: {
      python: `
def gcd(a, b):
    a, b = abs(a), abs(b)
    while b:
        a, b = b, a % b       # gcd(a, b) = gcd(b, a mod b)
    return a

def lcm(a, b):
    return a // gcd(a, b) * b   # divide first to keep numbers small

def sieve(n):
    """Return the list of primes <= n."""
    if n < 2:
        return []
    is_prime = [True] * (n + 1)
    is_prime[0] = is_prime[1] = False
    p = 2
    while p * p <= n:
        if is_prime[p]:
            for m in range(p * p, n + 1, p):   # smaller multiples already crossed out
                is_prime[m] = False
        p += 1
    return [i for i in range(n + 1) if is_prime[i]]

def power(b, e, m):
    """b**e mod m in O(log e)."""
    result = 1
    b %= m
    while e > 0:
        if e & 1:                 # low bit set: this power of b is part of the answer
            result = result * b % m
        b = b * b % m             # b, b^2, b^4, b^8, ...
        e >>= 1
    return result

MOD = 10**9 + 7
assert gcd(48, 18) == 6 and gcd(0, 5) == 5 and lcm(4, 6) == 12
assert sieve(50) == [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]
assert power(3, 13, 1000) == pow(3, 13, 1000)
assert power(2, 10**18, MOD) == pow(2, 10**18, MOD)
# modular inverse via Fermat (MOD is prime): a * a^(MOD-2) = 1 (mod MOD)
assert 7 * power(7, MOD - 2, MOD) % MOD == 1
print(gcd(48, 18), len(sieve(100)), power(2, 30, MOD))
`,
      java: `
import java.util.*;

public class MathToolkit {
    static long gcd(long a, long b) {
        a = Math.abs(a); b = Math.abs(b);
        while (b != 0) { long r = a % b; a = b; b = r; }
        return a;
    }

    static long lcm(long a, long b) { return a / gcd(a, b) * b; }

    static List<Integer> sieve(int n) {
        List<Integer> primes = new ArrayList<>();
        if (n < 2) return primes;
        boolean[] isPrime = new boolean[n + 1];
        Arrays.fill(isPrime, true);
        isPrime[0] = isPrime[1] = false;
        for (long p = 2; p * p <= n; p++) {            // long: p*p cannot overflow
            if (isPrime[(int) p])
                for (long m = p * p; m <= n; m += p) isPrime[(int) m] = false;
        }
        for (int i = 2; i <= n; i++) if (isPrime[i]) primes.add(i);
        return primes;
    }

    static long power(long b, long e, long m) {
        long result = 1;
        b %= m;
        while (e > 0) {
            if ((e & 1) == 1) result = result * b % m;  // fits in long when m < 3e9
            b = b * b % m;
            e >>= 1;
        }
        return result;
    }

    public static void main(String[] args) {
        final long MOD = 1_000_000_007L;
        System.out.println(gcd(48, 18));                 // 6
        System.out.println(sieve(50));                   // primes up to 50
        System.out.println(power(2, 30, MOD));           // 73741817
        System.out.println(7 * power(7, MOD - 2, MOD) % MOD);  // 1
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

ll gcdll(ll a, ll b) {
    a = llabs(a); b = llabs(b);
    while (b) { ll r = a % b; a = b; b = r; }
    return a;                       // (C++17 also has std::gcd in <numeric>)
}

ll lcmll(ll a, ll b) { return a / gcdll(a, b) * b; }

vector<int> sieve(int n) {
    vector<int> primes;
    if (n < 2) return primes;
    vector<bool> isPrime(n + 1, true);
    isPrime[0] = isPrime[1] = false;
    for (ll p = 2; p * p <= n; p++)
        if (isPrime[p])
            for (ll m = p * p; m <= n; m += p) isPrime[m] = false;
    for (int i = 2; i <= n; i++) if (isPrime[i]) primes.push_back(i);
    return primes;
}

ll power(ll b, ll e, ll m) {
    ll result = 1;
    b %= m;
    while (e > 0) {
        if (e & 1) result = result * b % m;
        b = b * b % m;
        e >>= 1;
    }
    return result;
}

int main() {
    const ll MOD = 1000000007LL;
    cout << gcdll(48, 18) << " " << sieve(50).size() << " "
         << power(2, 30, MOD) << " " << 7 * power(7, MOD - 2, MOD) % MOD << "\\n";  // 6 15 73741817 1
}
`,
    },

    complexity: [
      { label: 'GCD (Euclid)', time: 'O(log min(a, b))', space: 'O(1)', note: 'worst case: consecutive Fibonacci numbers' },
      { label: 'Primality by trial division', time: 'O(√n)', space: 'O(1)' },
      { label: 'Sieve of Eratosthenes', time: 'O(n log log n)', space: 'O(n)', note: 'nearly linear; bitset reduces memory' },
      { label: 'Fast power (mod m)', time: 'O(log e)', space: 'O(1)', note: 'naive repeated multiplication is O(e)' },
    ],
    complexityNote: '<p>For the sieve, the work is <code>n/2 + n/3 + n/5 + ...</code> over primes, which sums to <code>n log log n</code> (log log of 10<sup>9</sup> is under 4). Fast power does one squaring per bit of the exponent plus at most one extra multiplication per 1-bit: at most about 120 modular multiplications for <code>e = 10<sup>18</sup></code> (60 bits).</p>',

    viz: [
      {
        title: "Euclid's GCD",
        legend: { current: 'b, checked against zero', compare: 'the remainder', found: 'the final GCD' },
        inputs: [{ name: 'a', label: 'a', type: 'number', default: '48' }, { name: 'b', label: 'b', type: 'number', default: '18' }],
        presets: [{ label: 'Coprime 35, 64', values: { a: '35', b: '64' } }, { label: 'Fibonacci (worst) 89, 55', values: { a: '89', b: '55' } }, { label: 'One divides other', values: { a: '100', b: '25' } }],
        random: () => ({ a: String(util.randInt(10, 500)), b: String(util.randInt(10, 500)) }),
        pseudocode: [
          'procedure gcd(a, b)',
          '  while b ≠ 0:',
          '    r ← a mod b',
          '    (a, b) ← (b, r)',
          '  return a',
        ],
        run: function* ({ a, b }) {
          if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0 || a > 1e6 || b > 1e6) throw new Error('Use whole numbers from 0 to 1,000,000.');
          const hist = [['a', 'b', 'a mod b']];
          const rows = () => ({ kind: 'grid', label: 'History', cells: hist.map((r) => r.slice()), compact: true });
          let x = a, y = b;
          yield { line: 1, msg: `Compute gcd(${a}, ${b}).`, vars: { a: x, b: y }, views: [{ kind: 'kv', label: 'Current', data: { a: x, b: y } }] };
          while (y !== 0) {
            yield { line: 2, msg: `b = ${y} ≠ 0, so continue.`, vars: { a: x, b: y }, views: [{ kind: 'kv', label: 'Current', data: { a: x, b: y }, states: { b: 'current' } }, rows()] };
            const r = x % y;
            hist.push([x, y, r]);
            yield { line: 3, msg: `Remainder: ${x} mod ${y} = ${r}.`, vars: { a: x, b: y, r }, views: [{ kind: 'kv', label: 'Current', data: { a: x, b: y, r }, states: { r: 'compare' } }, rows()] };
            const t = y; y = r; x = t;
            yield { line: 4, msg: `Now a = ${x}, b = ${y}. Smaller numbers, same GCD.`, vars: { a: x, b: y }, views: [{ kind: 'kv', label: 'Current', data: { a: x, b: y } }, rows()] };
          }
          hist.push([x, 0, '-']);
          const l = x ? (a / x) * b : 0;
          yield { line: 5, msg: `b = 0, so gcd(${a}, ${b}) = <b>${x}</b>. lcm (smallest number both divide) = ${l}.`, vars: { gcd: x }, views: [{ kind: 'kv', label: 'Result', data: { gcd: x, lcm: l }, states: { gcd: 'found' } }, rows()] };
        },
      },
      {
        title: 'Sieve of Eratosthenes',
        legend: { current: 'prime p being used', swap: 'number crossed out now', dim: 'crossed out, not prime', found: 'prime' },
        inputs: [{ name: 'n', label: 'n (2 to 100)', type: 'number', default: '50' }],
        presets: [{ label: 'n = 30', values: { n: '30' } }, { label: 'n = 100', values: { n: '100' } }],
        random: () => ({ n: String(util.randInt(20, 80)) }),
        pseudocode: [
          'procedure sieve(n)',
          '  isPrime[0..n] ← true; isPrime[0] ← isPrime[1] ← false',
          '  for p ← 2 while p·p ≤ n:',
          '    if isPrime[p]:',
          '      for m ← p·p; m ≤ n; m += p:',
          '        isPrime[m] ← false',
          '  return all i with isPrime[i]',
        ],
        run: function* ({ n }) {
          if (!Number.isInteger(n) || n < 2 || n > 100) throw new Error('Use an integer from 2 to 100.');
          const isP = Array(n + 1).fill(true);
          isP[0] = isP[1] = false;
          const W = 10, R = Math.ceil((n + 1) / W);
          const cells = Array.from({ length: R }, (_, r) => Array.from({ length: W }, (_, c) => (r * W + c <= n ? r * W + c : '')));
          const key = (i) => `${Math.floor(i / W)},${i % W}`;
          const grid = (cur, extra) => {
            const st = {};
            for (let i = 0; i <= n; i++) if (!isP[i]) st[key(i)] = 'dim';
            Object.assign(st, extra || {});
            if (cur !== undefined) st[key(cur)] = 'current';
            return [{ kind: 'grid', label: `Numbers 0..${n} (dim = crossed out)`, cells, states: st, compact: true }];
          };
          yield { line: 2, msg: 'Assume everything is prime; 0 and 1 are not.', vars: { n }, views: grid() };
          let crossed = 0;
          for (let p = 2; p * p <= n; p++) {
            yield { line: 3, msg: `p = ${p}, p·p = ${p * p} ≤ ${n}: keep going.`, vars: { p, 'p·p': p * p }, views: grid(p) };
            if (!isP[p]) { yield { line: 4, msg: `${p} is already crossed out, so skip it.`, vars: { p }, views: grid(p) }; continue; }
            yield { line: 4, msg: `${p} is prime. Cross out its multiples from ${p * p}.`, vars: { p }, views: grid(p) };
            for (let m = p * p; m <= n; m += p) {
              const was = isP[m];
              isP[m] = false;
              if (was) crossed++;
              yield { line: [5, 6], msg: `Cross out ${m} = ${p} × ${m / p}${was ? '' : ' (already crossed)'}.`, vars: { p, m, crossed }, views: grid(p, { [key(m)]: 'swap' }) };
            }
          }
          const primes = [];
          const st = {};
          for (let i = 0; i <= n; i++) if (isP[i]) { primes.push(i); st[key(i)] = 'found'; }
          yield { line: 7, msg: `Done. ${primes.length} primes: ${primes.join(', ')}.`, vars: { count: primes.length }, views: grid(undefined, st) };
        },
      },
      {
        title: 'Fast power (mod m)',
        legend: { compare: 'bit being tested', found: 'bit is 1: multiply in', dim: 'bit is 0: skip' },
        inputs: [
          { name: 'b', label: 'base b', type: 'number', default: '3' },
          { name: 'e', label: 'exponent e (0 to 1,000,000,000)', type: 'number', default: '13' },
          { name: 'm', label: 'modulus m (2 to 1,000,000,007)', type: 'number', default: '1000' },
        ],
        presets: [{ label: '2^10 mod 1000', values: { b: '2', e: '10', m: '1000' } }, { label: '3^1000000000 mod 1e9+7', values: { b: '3', e: '1000000000', m: '1000000007' } }, { label: 'e = 0', values: { b: '5', e: '0', m: '7' } }],
        random: () => ({ b: String(util.randInt(2, 30)), e: String(util.randInt(5, 5000)), m: String(util.randInt(50, 1000)) }),
        pseudocode: [
          'procedure power(b, e, m)',
          '  result ← 1;  b ← b mod m',
          '  while e > 0:',
          '    if e is odd:  result ← result · b mod m',
          '    b ← b · b mod m;   e ← e >> 1',
          '  return result',
        ],
        run: function* ({ b, e, m }) {
          if (![b, e, m].every(Number.isInteger) || b < 0 || e < 0 || e > 1e9 || m < 2 || m > 1000000007 || b > 1e9) throw new Error('Use b >= 0, 0 <= e <= 1e9, 2 <= m <= 1,000,000,007.');
          const M = BigInt(m);
          let B = BigInt(b) % M, E = BigInt(e), R = 1n % M;
          const view = (hiLow) => {
            const bits = E.toString(2).split('').map(Number);
            return [
              { kind: 'array', label: `e = ${E} in binary (right end = bit being tested)`, items: bits, states: hiLow !== undefined ? { [bits.length - 1]: hiLow } : {}, pointers: { low: bits.length - 1 } },
              { kind: 'kv', label: 'State', data: { result: String(R), base: String(B), e: String(E) } },
            ];
          };
          const vv = () => ({ result: String(R), base: String(B), e: String(E) });
          yield { line: 2, msg: `Compute ${b}^${e} mod ${m}. Start with result = 1, base = ${B}.`, vars: vv(), views: view() };
          let step = 0;
          while (E > 0n) {
            step++;
            yield { line: 3, msg: `Step ${step}: e = ${E} &gt; 0.`, vars: vv(), views: view('compare') };
            if (E & 1n) {
              const old = R;
              R = (R * B) % M;
              yield { line: 4, msg: `Last bit is 1: multiply. result = ${old} × ${B} mod ${m} = ${R}.`, vars: vv(), views: view('found') };
            } else {
              yield { line: 4, msg: 'Last bit is 0: skip this one.', vars: vv(), views: view('dim') };
            }
            const ob = B;
            B = (B * B) % M;
            E >>= 1n;
            yield { line: 5, msg: `Square the base: ${ob}² mod ${m} = ${B}. Halve e: ${E}.`, vars: vv(), views: view() };
          }
          const key = `${b}^${e} mod ${m}`;
          yield { line: 6, msg: `e is 0, so the answer is <b>${R}</b> (${step} steps, not ${e}).`, vars: { result: String(R) }, views: [{ kind: 'kv', label: 'Answer', data: { [key]: String(R) }, states: { [key]: 'found' } }] };
        },
      },
    ],

    quiz: [
      { q: 'What is <code>gcd(84, 36)</code>?', options: ['6', '9', '12', '36'], answer: 2, explain: '84 mod 36 = 12; 36 mod 12 = 0. So gcd = 12 (check: 84 = 7·12, 36 = 3·12).' },
      { q: 'Why does the sieve start crossing out multiples of p at p² instead of 2p?', options: ['To save memory', 'Multiples p·k with k &lt; p have a smaller prime factor and were already crossed out', 'Because p² is always prime', 'To avoid dividing by zero'], answer: 1, explain: 'p·k with k &lt; p is divisible by a prime factor of k, which is smaller than p, so an earlier round already crossed it out.' },
      { q: 'What is the time complexity of the Sieve of Eratosthenes on n?', options: ['O(n log log n)', 'O(n²)', 'O(n log n)', 'O(√n)'], answer: 0, explain: 'Total crossing work is n·(1/2 + 1/3 + 1/5 + ...) over primes, which grows like n log log n.' },
      { q: 'How many modular multiplications does fast power use for an exponent near 10<sup>18</sup>?', options: ['About 10^18', 'About 10^9', 'About 18', 'About 60 to 120'], answer: 3, explain: 'The exponent has about 60 bits; each bit costs one squaring and at most one extra multiplication.' },
      { q: 'In fast power, which exponent bit do we test in each iteration, and what do we do with the base?', options: ['The top bit; add the base', 'The low bit (e &amp; 1); square the base afterwards', 'The low bit; double the base', 'Every bit at once'], answer: 1, explain: 'We process the exponent from its least significant bit: multiply result by base when the bit is 1, then square the base (b, b², b⁴, ...) and shift e right.' },
      { q: "You need the modular inverse of a modulo a prime p. What does Fermat's little theorem give?", options: ['a^(p-1) mod p', 'a^(p+1) mod p', 'a^(p-2) mod p', 'p - a'], answer: 2, explain: 'a^(p-1) ≡ 1 (mod p), so a · a^(p-2) ≡ 1, meaning a^(p-2) is the inverse. Compute it with fast power.' },
      { q: 'Why do we test divisors only up to √n when checking primality?', options: ['Primes are always below √n', 'Division by larger numbers is slower', 'Because n is a perfect square', 'If n = a·b then min(a, b) ≤ √n, so a composite has a divisor at most √n'], answer: 3, explain: 'Both factors cannot exceed √n or their product would exceed n. So if no divisor exists up to √n, none exists at all.' },
    ],

    problems: [
      { title: 'Greatest Common Divisor of Strings', url: 'https://leetcode.com/problems/greatest-common-divisor-of-strings/', difficulty: 'Easy', note: 'Length of answer = gcd of lengths, if s1+s2 == s2+s1.' },
      { title: 'Find Greatest Common Divisor of Array', url: 'https://leetcode.com/problems/find-greatest-common-divisor-of-array/', difficulty: 'Easy', note: 'gcd of min and max is the answer.' },
      { title: 'Ugly Number', url: 'https://leetcode.com/problems/ugly-number/', difficulty: 'Easy', note: 'Divide out factors 2, 3, 5.' },
      { title: 'Count Primes', url: 'https://leetcode.com/problems/count-primes/', difficulty: 'Medium', note: 'Direct sieve; count the true entries below n.' },
      { title: 'Pow(x, n)', url: 'https://leetcode.com/problems/powx-n/', difficulty: 'Medium', note: 'Fast power with negative exponent: invert first.' },
      { title: 'Count Good Numbers', url: 'https://leetcode.com/problems/count-good-numbers/', difficulty: 'Medium', note: 'Answer is 5^a · 4^b mod 1e9+7: modular fast power.' },
      { title: 'Super Pow', url: 'https://leetcode.com/problems/super-pow/', difficulty: 'Medium', note: 'a^(digits...) mod 1337: fast power on each digit.' },
    ],
  });

  // ===================================================================== BIT MANIPULATION
  DSA.topic({
    id: 'bit-manipulation',
    title: 'Bit Manipulation',
    level: 'intermediate',
    minutes: 50,
    summary: 'Work directly on the binary representation of integers: AND/OR/XOR/shifts, bit tricks, and bitmask subsets.',
    tags: ['bits', 'xor', 'bitmask', 'binary', 'subsets'],
    prereqs: ['big-o'],

    glance: {
      idea: 'Treat an integer as a row of 0/1 switches and flip, test or combine them with <b>AND, OR, XOR and shifts</b>. One integer can hold a whole set or subset.',
      analogy: 'a row of light switches: one number remembers which are on, and a single operation can flip or check many at once.',
      steps: [
        'Make a mask for bit i: <code>1 &lt;&lt; i</code>.',
        'Test with <code>x &amp; mask</code>, set with <code>x | mask</code>, clear with <code>x &amp; ~mask</code>, toggle with <code>x ^ mask</code>.',
        '<code>x &amp; (x-1)</code> removes the lowest 1-bit. Looping it counts set bits.',
        'XOR cancels equal values: <code>a ^ a = 0</code>. XOR a whole list to find the odd one out.',
        'Loop <code>mask</code> from 0 to <code>2ⁿ-1</code>: each mask is one subset.',
      ],
      when: [
        '"Every number appears twice except one": XOR them all.',
        '"Is it a power of two?" or "count the 1 bits".',
        '"All subsets" with <code>n ≤ 20</code>, or DP over which items are used.',
        '"Constant extra memory" with numbers in a small range.',
      ],
      gotchas: [
        'Precedence: write <code>(x &amp; 1) == 0</code>. In Java/C++ <code>==</code> binds tighter.',
        'Use <code>1L &lt;&lt; i</code> in Java/C++ when i ≥ 31.',
        'Power-of-two test needs <code>x &gt; 0</code> first.',
        'Right shift of negatives keeps the sign in Java/C++, and Python ints never overflow.',
      ],
    },
    story: [
      { title: 'A number is a row of switches', html: `<p class="big">13 is just four switches: on, on, off, on.</p><div class="eg">bit:     3  2  1  0
weight:  8  4  2  1
13   =   1  1  0  1   → 8 + 4 + 1</div><p>Bits are counted from the <b>right</b>, starting at 0. This is <dfn title="base 2: only the digits 0 and 1">binary</dfn>.</p>` },
      { title: 'AND, OR, XOR', html: `<p>Each operator compares two numbers bit by bit.</p><div class="eg">  1100
  1010
&amp;  1000   AND: 1 only if both are 1
|  1110   OR:  1 if either is 1
^  0110   XOR: 1 if they differ</div><p>Shifts move all bits: <code>x &lt;&lt; 1</code> doubles x, and <code>x &gt;&gt; 1</code> halves it.</p>` },
      { title: 'Touch one switch', html: `<p>Build a mask with only bit i on: <code>1 &lt;&lt; i</code>. Then:</p><div class="eg">test    x &amp; mask   (non-zero = on)
set     x | mask
clear   x &amp; ~mask   (~ flips every bit of mask)
flip    x ^ mask</div><p>Memory trick: AND tests, OR sets, AND-NOT clears, XOR flips.</p>` },
      { title: 'The lowest-bit trick', html: `<p>Subtracting 1 flips the lowest 1 to 0 and the zeros below it to 1. So <code>x &amp; (x-1)</code> erases the lowest 1.</p><div class="eg">12   = 1100
11   = 1011
AND  = 1000   ← lowest 1 gone</div><p>Repeat until 0 and count the rounds: that counts the 1-bits. If one round leaves 0, x was a power of two.</p>` },
      { title: 'XOR cancels pairs', html: `<p>XOR with the same number twice undoes it: <code>a ^ a = 0</code>, and <code>a ^ 0 = a</code>. Order does not matter.</p><div class="eg">4 ^ 9 ^ 4 ^ 7 ^ 9
= (4^4) ^ (9^9) ^ 7
= 7</div><p>So XOR of a whole list leaves the one value with no partner. No extra memory needed.</p>` },
      { title: 'One number, one subset', html: `<p>With 3 items a, b, c, a 3-bit number picks a subset: bit i on means "take item i" (bit 0 = a, bit 1 = b, bit 2 = c).</p><div class="eg">mask  bits  subset of [a,b,c]
0     000   { }
5     101   {a, c}
7     111   {a, b, c}</div><p>n bits give 2ⁿ patterns (2 × 2 × … n times), so counting 0 to 2ⁿ-1 lists all subsets: 3 items, 8 subsets. Press <b>Play</b> to see it.</p>` },
    ],

    lesson: [
      {
        h: 'Numbers are rows of switches',
        html: `<p>Inside the machine every integer is a row of bits. The number <code>13</code> is <code>1101₂ = 8 + 4 + 0 + 1</code>. Bit positions are counted from the right starting at <b>0</b> (the least significant bit, LSB): bit 0 has weight 1, bit 1 has weight 2, bit k has weight <code>2<sup>k</sup></code>. Bit operations act on all bits in parallel, in a single CPU instruction, which makes them both fast and a compact way to store sets of up to 32 or 64 yes/no flags in one integer.</p>
        <table><tr><th>Operator</th><th>Name</th><th>Rule per bit</th><th>Example (1100 and 1010)</th></tr>
        <tr><td><code>a &amp; b</code></td><td>AND</td><td>1 only if both are 1</td><td>1000</td></tr>
        <tr><td><code>a | b</code></td><td>OR</td><td>1 if either is 1</td><td>1110</td></tr>
        <tr><td><code>a ^ b</code></td><td>XOR</td><td>1 if the bits differ</td><td>0110</td></tr>
        <tr><td><code>~a</code></td><td>NOT</td><td>flip every bit</td><td>...0011 (in 4 bits)</td></tr>
        <tr><td><code>a &lt;&lt; k</code></td><td>left shift</td><td>multiply by 2<sup>k</sup></td><td>1100 &lt;&lt; 1 = 11000 (12 to 24)</td></tr>
        <tr><td><code>a &gt;&gt; k</code></td><td>right shift</td><td>floor-divide by 2<sup>k</sup></td><td>1100 &gt;&gt; 2 = 0011 (12 to 3)</td></tr></table>`,
      },
      {
        h: 'The five basic bit operations',
        html: `<p>Everything else is built from these, with <code>1 &lt;&lt; i</code> producing a "mask" that has only bit <code>i</code> set:</p>
        <ul><li><b>Test bit i</b>: <code>(x &gt;&gt; i) &amp; 1</code> or <code>x &amp; (1 &lt;&lt; i)</code> (non-zero means set).</li>
        <li><b>Set bit i</b>: <code>x | (1 &lt;&lt; i)</code>.</li>
        <li><b>Clear bit i</b>: <code>x &amp; ~(1 &lt;&lt; i)</code>.</li>
        <li><b>Toggle bit i</b>: <code>x ^ (1 &lt;&lt; i)</code>.</li>
        <li><b>Update bit i to v</b>: clear it, then OR in <code>v &lt;&lt; i</code>.</li></ul>
        <p>Remember the mnemonic: <b>AND keeps/tests, OR sets, AND-NOT clears, XOR flips</b>.</p>`,
      },
      {
        h: 'Classic tricks, with the reasoning',
        html: `<ul>
        <li><b>x &amp; (x-1) clears the lowest set bit.</b> Subtracting 1 flips the lowest 1 to 0 and all the zeros below it to 1: <code>1011<b>1</b>000 - 1 = 1011<b>0</b>111</code>. ANDing with x wipes exactly that bit and everything below it (which was already 0). Example: <code>12 &amp; 11 = 1100 &amp; 1011 = 1000</code>. <b>Worked trace</b> of Kernighan popcount for <code>181 = 10110101₂</code>: <code>10110101 → 10110100 → 10110000 → 10100000 → 10000000 → 0</code>. That is 5 rounds, one per set bit, so popcount(181) = 5 (try it in the first visualizer).</li>
        <li><b>Power of two test</b>: a positive <code>x</code> is a power of two iff it has one set bit iff <code>x &amp; (x-1) == 0</code>. (Check <code>x &gt; 0</code> first.)</li>
        <li><b>Popcount (Brian Kernighan)</b>: repeat <code>x &amp;= x-1</code> and count rounds until x is 0. It runs once per <i>set</i> bit, so <code>O(popcount)</code>. Builtins: <code>int.bit_count()</code> / <code>bin(x).count("1")</code> in Python, <code>Integer.bitCount</code> in Java, <code>__builtin_popcount</code> in C++.</li>
        <li><b>Isolate lowest set bit</b>: <code>x &amp; -x</code>. (Two's complement: <code>-x = ~x + 1</code> flips everything above the lowest 1 and keeps the rest.) This is the engine of the Fenwick tree.</li>
        <li><b>XOR algebra</b>: <code>a ^ a = 0</code>, <code>a ^ 0 = a</code>, and XOR is commutative and associative. So XOR-ing a list in which every value appears twice except one leaves the unique value (second visualizer). The same facts give the swap <code>a ^= b; b ^= a; a ^= b</code> (educational, not recommended in practice) and the missing-number trick (XOR 0..n with the array).</li>
        <li><b>Multiply/divide by 2<sup>k</sup></b>: shifts. For negative numbers <code>&gt;&gt;</code> rounds toward negative infinity in Python/Java (arithmetic shift).</li>
        <li><b>Parity</b>: <code>x &amp; 1</code> is 1 for odd, 0 for even.</li></ul>`,
      },
      {
        h: 'Bitmasks: a subset in one integer',
        html: `<p>Given <code>n</code> items, the integer <code>mask</code> in <code>[0, 2<sup>n</sup>)</code> encodes a subset: bit <code>i</code> is 1 iff item <code>i</code> is chosen. There are exactly <code>2<sup>n</sup></code> masks and therefore <code>2<sup>n</sup></code> subsets, so counting from 0 to <code>2<sup>n</sup> - 1</code> enumerates all of them with no recursion:</p>
        <pre>for mask in range(1 &lt;&lt; n):
    subset = [a[i] for i in range(n) if mask &gt;&gt; i &amp; 1]</pre>
        <table><tr><th>mask</th><th>binary (bit2 bit1 bit0)</th><th>subset of [a, b, c]</th></tr>
        <tr><td>0</td><td>000</td><td>{ }</td></tr><tr><td>1</td><td>001</td><td>{a}</td></tr><tr><td>2</td><td>010</td><td>{b}</td></tr><tr><td>5</td><td>101</td><td>{a, c}</td></tr><tr><td>7</td><td>111</td><td>{a, b, c}</td></tr></table>
        <p>Set operations become single instructions: union <code>A | B</code>, intersection <code>A &amp; B</code>, difference <code>A &amp; ~B</code>, membership <code>A &gt;&gt; i &amp; 1</code>, size = popcount. To iterate over all <i>sub-masks</i> of <code>m</code>: <code>s = m; while s: ...; s = (s - 1) &amp; m</code>. This is how <b>bitmask DP</b> (travelling salesman for n ≤ 20, assignment problems) stores "which items are used so far" as one array index.</p>`,
      },
      {
        h: 'Negative numbers, overflow, and language gotchas',
        html: `<ul>
        <li><b>Two's complement</b>: a negative number is stored as <code>~x + 1</code>. In 8 bits, <code>-1 = 11111111</code> and <code>-5 = 11111011</code>. The top bit is the sign. This is why <code>x &amp; -x</code> works.</li>
        <li><b>Precedence trap</b>: in Java and C/C++, <code>==</code> binds <i>tighter</i> than <code>&amp;</code>, so <code>x &amp; 1 == 0</code> means <code>x &amp; (1 == 0)</code> (a compile error in Java, a silent bug in C++). Always write <code>(x &amp; 1) == 0</code>. Python is the reverse (bit operators bind tighter than comparisons), but parenthesise anyway.</li>
        <li><b>Shift widths</b>: in Java/C++ use <code>1L &lt;&lt; i</code> (long) once <code>i ≥ 31</code>, otherwise the 1 is a 32-bit int and the shift overflows. Shifting by a count ≥ the width is undefined in C++.</li>
        <li><b>Right shift</b>: <code>&gt;&gt;</code> is arithmetic (sign-extending) for signed types in Java/C++; Java has <code>&gt;&gt;&gt;</code> for the logical shift. Python integers are unbounded, so <code>~x == -x - 1</code> and there is no fixed width: mask with <code>&amp; 0xFFFFFFFF</code> to emulate 32 bits.</li>
        <li><b>Readability</b>: use bit tricks when they are the idiom (masks, XOR trick, powers of two), not to micro-optimise ordinary arithmetic.</li></ul>
        <p><b>Interview signals:</b> "appears twice except one" (XOR), "without extra space" with numbers in a range, "all subsets" with <code>n ≤ 20</code> (bitmask), "power of two / count 1 bits / reverse bits", "O(1) memory set of small integers", "each pair XOR" (trie of bits), "maximum XOR".</p>`,
      },
    ],
    takeaways: [
      'Bit i: test <code>(x &gt;&gt; i) &amp; 1</code>, set <code>x | (1&lt;&lt;i)</code>, clear <code>x &amp; ~(1&lt;&lt;i)</code>, toggle <code>x ^ (1&lt;&lt;i)</code>.',
      '<code>x &amp; (x-1)</code> removes the lowest set bit: power-of-two test and Kernighan popcount.',
      'XOR cancels equal values: <code>a ^ a = 0</code>. XOR of all items finds the one that appears an odd number of times.',
      'A mask in <code>[0, 2ⁿ)</code> is a subset; loop all masks for <code>O(2ⁿ · n)</code> enumeration.',
      'Watch precedence (<code>(x &amp; 1) == 0</code>) and use <code>1L &lt;&lt; i</code> for bit positions ≥ 31.',
    ],

    pseudocode: [
      'procedure popcount(n)            // Kernighan',
      '  count ← 0',
      '  while n ≠ 0:',
      '    n ← n AND (n - 1)           // clears the lowest set bit',
      '    count ← count + 1',
      '  return count',
      'procedure singleNumber(A)       // XOR trick',
      '  x ← 0;  for v in A:  x ← x XOR v;  return x',
      'procedure subsets(A)            // bitmask enumeration',
      '  for mask ← 0 to 2^n - 1:  output { A[i] : bit i of mask is 1 }',
    ],

    code: {
      python: `
def get_bit(x, i):    return (x >> i) & 1
def set_bit(x, i):    return x | (1 << i)
def clear_bit(x, i):  return x & ~(1 << i)
def toggle_bit(x, i): return x ^ (1 << i)

def popcount(n):
    """Brian Kernighan: loops once per set bit."""
    count = 0
    while n:
        n &= n - 1            # clear the lowest set bit
        count += 1
    return count

def is_power_of_two(n):
    return n > 0 and n & (n - 1) == 0

def single_number(a):
    """Every value appears twice except one; XOR cancels the pairs."""
    x = 0
    for v in a:
        x ^= v
    return x

def subsets(a):
    n = len(a)
    out = []
    for mask in range(1 << n):                 # 2^n masks
        out.append([a[i] for i in range(n) if (mask >> i) & 1])
    return out

assert popcount(0b101101) == 4 and popcount(0) == 0
assert is_power_of_two(64) and not is_power_of_two(12) and not is_power_of_two(0)
assert single_number([4, 1, 2, 1, 2]) == 4
assert get_bit(13, 2) == 1 and set_bit(8, 0) == 9 and clear_bit(13, 2) == 9 and toggle_bit(13, 1) == 15
assert sorted(map(tuple, subsets([1, 2, 3]))) == sorted([(), (1,), (2,), (3,), (1, 2), (1, 3), (2, 3), (1, 2, 3)])
assert 12 & -12 == 4          # lowest set bit
print(popcount(255), single_number([7, 3, 7]), len(subsets([1, 2, 3, 4])))
`,
      java: `
import java.util.*;

public class Bits {
    static int popcount(int n) {                 // Kernighan
        int count = 0;
        while (n != 0) { n &= n - 1; count++; }
        return count;
    }

    static boolean isPowerOfTwo(int n) { return n > 0 && (n & (n - 1)) == 0; }

    static int singleNumber(int[] a) {
        int x = 0;
        for (int v : a) x ^= v;
        return x;
    }

    static List<List<Integer>> subsets(int[] a) {
        int n = a.length;
        List<List<Integer>> out = new ArrayList<>();
        for (int mask = 0; mask < (1 << n); mask++) {
            List<Integer> s = new ArrayList<>();
            for (int i = 0; i < n; i++)
                if (((mask >> i) & 1) == 1) s.add(a[i]);
            out.add(s);
        }
        return out;
    }

    public static void main(String[] args) {
        System.out.println(popcount(0b101101));                      // 4
        System.out.println(isPowerOfTwo(64));                        // true
        System.out.println(singleNumber(new int[]{4, 1, 2, 1, 2}));  // 4
        System.out.println(subsets(new int[]{1, 2, 3}).size());      // 8
        int x = 12;
        System.out.println(x & -x);                                  // 4: lowest set bit
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int popcountK(unsigned n) {                  // Kernighan (or __builtin_popcount)
    int count = 0;
    while (n) { n &= n - 1; count++; }
    return count;
}

bool isPowerOfTwo(long long n) { return n > 0 && (n & (n - 1)) == 0; }

int singleNumber(const vector<int>& a) {
    int x = 0;
    for (int v : a) x ^= v;
    return x;
}

vector<vector<int>> subsets(const vector<int>& a) {
    int n = a.size();
    vector<vector<int>> out;
    for (int mask = 0; mask < (1 << n); mask++) {
        vector<int> s;
        for (int i = 0; i < n; i++)
            if ((mask >> i) & 1) s.push_back(a[i]);
        out.push_back(s);
    }
    return out;
}

int main() {
    int x = 12;
    cout << popcountK(0b101101) << " " << isPowerOfTwo(64) << " "
         << singleNumber({4, 1, 2, 1, 2}) << " " << subsets({1, 2, 3}).size()
         << " " << (x & -x) << "\\n";      // 4 1 4 8 4
}
`,
    },

    complexity: [
      { label: 'Single bit operation', time: 'O(1)', space: 'O(1)', note: 'test / set / clear / toggle' },
      { label: 'Kernighan popcount', time: 'O(k)', space: 'O(1)', note: 'k = number of set bits, at most the word size' },
      { label: 'XOR over array', time: 'O(n)', space: 'O(1)', note: 'versus O(n) space for a hash set' },
      { label: 'Enumerate all subsets', time: 'O(n · 2ⁿ)', space: 'O(n)', note: '2^n masks, n bit tests each' },
    ],
    complexityNote: '<p>Bit operations on machine words are <code>O(1)</code>. For arbitrary-size integers (Python big ints) cost scales with the number of bits. Bitsets store n flags in <code>n/64</code> words, speeding up set operations by a factor of 64.</p>',

    viz: [
      {
        title: 'Count set bits (Kernighan)',
        legend: { found: 'a 1-bit', current: 'lowest 1-bit', swap: 'that bit, now 0 in n - 1' },
        inputs: [{ name: 'n', label: 'n (0 to 255)', type: 'number', default: '181' }],
        presets: [{ label: '255 (all ones)', values: { n: '255' } }, { label: '128 (power of 2)', values: { n: '128' } }, { label: '0', values: { n: '0' } }],
        random: () => ({ n: String(util.randInt(0, 255)) }),
        pseudocode: [
          'procedure popcount(n)',
          '  count ← 0',
          '  while n ≠ 0:',
          '    n ← n AND (n - 1)           // clears the lowest set bit',
          '    count ← count + 1',
          '  return count',
        ],
        run: function* ({ n }) {
          if (!Number.isInteger(n) || n < 0 || n > 255) throw new Error('Use an integer from 0 to 255.');
          const bits = (x) => Array.from({ length: 8 }, (_, i) => (x >> (7 - i)) & 1);
          const lbl = ['7', '6', '5', '4', '3', '2', '1', '0'];
          const arr = (label, x, states) => ({ kind: 'array', label, items: bits(x), indexLabels: lbl, states: states || {} });
          const ones = (x) => { const s = {}; bits(x).forEach((b, i) => { if (b) s[i] = 'found'; }); return s; };
          let x = n, count = 0;
          yield { line: 2, msg: `n = ${n} = ${n.toString(2).padStart(8, '0')}₂. We count its 1-bits.`, vars: { n: x, count }, views: [arr('n', x, ones(x))] };
          while (x !== 0) {
            yield { line: 3, msg: `n = ${x} ≠ 0, keep going.`, vars: { n: x, count }, views: [arr('n', x, ones(x))] };
            const low = x & -x;
            const lowIdx = 7 - Math.log2(low);
            const m1 = x - 1;
            yield { line: 4, msg: `n - 1 = ${m1}: the lowest 1-bit (${low}) turns to 0, the zeros below turn to 1.`, vars: { n: x, 'n-1': m1, count }, views: [arr('n', x, Object.assign(ones(x), { [lowIdx]: 'current' })), arr('n - 1', m1, { [lowIdx]: 'swap' })] };
            const nx = x & m1;
            yield { line: 4, msg: `n AND (n-1) = ${nx}: the lowest 1-bit is gone.`, vars: { n: nx, count }, views: [arr('n (before)', x, ones(x)), arr('n - 1', m1), arr('n AND (n-1)', nx, ones(nx))] };
            x = nx; count++;
            yield { line: 5, msg: `count = ${count}.`, vars: { n: x, count }, views: [arr('n', x, ones(x))] };
          }
          yield { line: 6, msg: `n is 0. ${n} has <b>${count}</b> one-bit(s): one loop per 1.`, vars: { count }, views: [arr('n', 0, {}), { kind: 'kv', label: 'Result', data: { popcount: count }, states: { popcount: 'found' } }] };
        },
      },
      {
        title: 'XOR finds the odd one out',
        legend: { current: 'value being XORed in', swap: 'bit that flipped', found: 'bits of the answer' },
        inputs: [{ name: 'arr', label: 'Array (all values appear twice except one; each 0 to 255)', type: 'numbers', default: '4, 9, 4, 7, 9' }],
        presets: [{ label: 'Single element', values: { arr: '5' } }, { label: 'Pairs spread out', values: { arr: '12, 3, 12, 8, 3, 8, 21' } }],
        random: () => {
          const k = util.randInt(2, 4);
          const vals = util.randDistinct(k + 1, 1, 60);
          const a = [];
          for (let i = 0; i < k; i++) a.push(vals[i], vals[i]);
          a.push(vals[k]);
          return { arr: util.shuffle(a).join(', ') };
        },
        pseudocode: [
          'procedure singleNumber(A)',
          '  x ← 0',
          '  for each v in A:',
          '    x ← x XOR v',
          '  return x',
        ],
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 12 || arr.some((v) => !Number.isInteger(v) || v < 0 || v > 255)) throw new Error('Use 1 to 12 integers between 0 and 255.');
          const bits = (v) => Array.from({ length: 8 }, (_, i) => (v >> (7 - i)) & 1);
          const lbl = ['7', '6', '5', '4', '3', '2', '1', '0'];
          const b = (label, v, st) => ({ kind: 'array', label, items: bits(v), indexLabels: lbl, states: st || {} });
          let x = 0;
          yield { line: 2, msg: 'Start with x = 0 (0 XOR v is just v).', vars: { x }, views: [{ kind: 'array', label: 'A', items: arr }, b('x', x)] };
          for (let i = 0; i < arr.length; i++) {
            const v = arr[i];
            yield { line: 3, msg: `Next value v = A[${i}] = ${v}.`, vars: { i, v, x }, views: [{ kind: 'array', label: 'A', items: arr, states: { [i]: 'current' } }, b('x', x), b('v', v)] };
            const nx = x ^ v;
            const st = {};
            bits(nx).forEach((bit, k) => { if (bit !== bits(x)[k]) st[k] = 'swap'; });
            yield { line: 4, msg: `x = ${x} XOR ${v} = ${nx}.${arr.indexOf(v) !== i ? ` (${v} was seen before, so it cancels.)` : ''}`, vars: { i, v, x: nx }, views: [{ kind: 'array', label: 'A', items: arr, states: { [i]: 'current' } }, b('x (before)', x), b('v', v), b('x XOR v', nx, st)] };
            x = nx;
          }
          yield { line: 5, msg: `Pairs cancelled, so the odd one out is <b>${x}</b>.`, vars: { x }, views: [{ kind: 'array', label: 'A', items: arr }, b('x', x, bits(x).reduce((s, bit, k) => (bit ? Object.assign(s, { [k]: 'found' }) : s), {}))] };
        },
      },
      {
        title: 'Subsets via bitmask',
        legend: { found: 'item already included', current: 'item taken now; bit being read', compare: 'item skipped' },
        inputs: [{ name: 'arr', label: 'Items (1 to 5 numbers)', type: 'numbers', default: '10, 20, 30' }],
        presets: [{ label: '2 items', values: { arr: '5, 6' } }, { label: '4 items', values: { arr: '1, 2, 3, 4' } }],
        random: () => ({ arr: util.randDistinct(util.randInt(2, 4), 1, 9).join(', ') }),
        pseudocode: [
          'procedure subsets(A)',
          '  n ← length(A)',
          '  for mask ← 0 to 2^n - 1:',
          '    subset ← [ ]',
          '    for i ← 0 to n-1:',
          '      if bit i of mask is 1:  add A[i] to subset',
          '    output subset',
        ],
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 5) throw new Error('Use 1 to 5 numbers.');
          const n = arr.length, total = 1 << n;
          const outs = [];
          const mb = (mask) => Array.from({ length: n }, (_, i) => (mask >> (n - 1 - i)) & 1);
          const lbl = Array.from({ length: n }, (_, i) => String(n - 1 - i));
          const list = () => ({ kind: 'text', html: `<b>Subsets so far (${outs.length} of ${total}):</b><br>${outs.map((s) => '{' + s.join(', ') + '}').join('  ') || '(none)'}` });
          yield { line: 2, msg: `${n} items give ${total} masks, one per subset.`, vars: { n, total }, views: [{ kind: 'array', label: 'Items A (A[i] pairs with bit i)', items: arr }] };
          for (let mask = 0; mask < total; mask++) {
            const sub = [];
            yield { line: 3, msg: `mask = ${mask} = ${mask.toString(2).padStart(n, '0')}₂.`, vars: { mask }, views: [{ kind: 'array', label: 'Items A', items: arr }, { kind: 'array', label: `mask bits (bit ${n - 1} ... bit 0)`, items: mb(mask), indexLabels: lbl }, list()] };
            for (let i = 0; i < n; i++) {
              const on = (mask >> i) & 1;
              if (on) sub.push(arr[i]);
              const st = {}; for (let k = 0; k <= i; k++) if ((mask >> k) & 1) st[k] = 'found';
              yield { line: [5, 6], msg: `bit ${i} of ${mask} is ${on}: ${on ? `include A[${i}] = ${arr[i]}` : `skip A[${i}] = ${arr[i]}`}. subset = {${sub.join(', ')}}.`, vars: { mask, i, bit: on }, views: [{ kind: 'array', label: 'Items A', items: arr, states: Object.assign({}, st, { [i]: on ? 'current' : 'compare' }) }, { kind: 'array', label: `mask bits (bit ${n - 1} ... bit 0)`, items: mb(mask), indexLabels: lbl, states: { [n - 1 - i]: 'current' } }, list()] };
            }
            outs.push(sub.slice());
            yield { line: 7, msg: `Output {${sub.join(', ')}}.`, vars: { mask }, views: [{ kind: 'array', label: 'Items A', items: arr }, { kind: 'array', label: `mask bits (bit ${n - 1} ... bit 0)`, items: mb(mask), indexLabels: lbl }, list()] };
          }
          yield { line: 3, msg: `All ${total} masks done: every subset appears exactly once.`, vars: { total }, views: [list()] };
        },
      },
    ],

    quiz: [
      { q: 'What does <code>12 &amp; (12 - 1)</code> evaluate to?', options: ['8', '4', '0', '11'], answer: 0, explain: '12 = 1100, 11 = 1011. AND gives 1000 = 8: the lowest set bit (4) was cleared.' },
      { q: 'How many times does Kernighan loop body run for n = 0b10110100?', options: ['8', '4', '3', '1'], answer: 1, explain: 'It runs once per set bit. 10110100 has ones at bits 7, 5, 4 and 2, which is 4 ones, so 4 iterations (not 8, the number of bit positions).' },
      { q: 'Which expression tests whether a positive integer x is a power of two?', options: ['x | (x - 1) == 0', 'x ^ (x - 1) == 0', '(x &amp; (x - 1)) == 0', 'x &gt;&gt; 1 == 0'], answer: 2, explain: 'A power of two has exactly one set bit; x &amp; (x-1) clears it and leaves 0. Any other positive number keeps at least one bit.' },
      { q: 'Array <code>[2, 3, 2, 5, 3]</code>. What is the XOR of all elements?', options: ['0', '2', '3', '5'], answer: 3, explain: '2^3^2^5^3 = (2^2)^(3^3)^5 = 0^0^5 = 5, because XOR is commutative and a^a = 0.' },
      { q: 'How many subsets does the bitmask loop <code>for mask in range(1 &lt;&lt; n)</code> generate for n = 5?', options: ['5', '10', '25', '32'], answer: 3, explain: 'Masks run 0..2^5 - 1, so there are 2^5 = 32 masks, each a distinct subset including the empty one.' },
      { q: 'What does <code>x &amp; -x</code> compute for x = 40 (101000₂)?', options: ['The lowest set bit, 8', 'The highest set bit, 32', 'x with its lowest bit cleared', 'The number of set bits'], answer: 0, explain: 'In two\'s complement -x = ~x + 1 keeps the lowest 1 and everything below it and flips the bits above. ANDing with x leaves only that lowest 1-bit: 001000 = 8.' },
      { q: 'In Java, why should you write <code>1L &lt;&lt; i</code> instead of <code>1 &lt;&lt; i</code> when i can be 40?', options: ['It is faster', '1 is a 32-bit int, so the shift wraps around or overflows', 'Java forbids int shifts', 'To make the result negative'], answer: 1, explain: 'int shifts use only the low 5 bits of the shift count, so 1 &lt;&lt; 40 equals 1 &lt;&lt; 8. Use a long literal for positions of 32 or more.' },
    ],

    problems: [
      { title: 'Number of 1 Bits', url: 'https://leetcode.com/problems/number-of-1-bits/', difficulty: 'Easy', note: 'Kernighan loop.' },
      { title: 'Power of Two', url: 'https://leetcode.com/problems/power-of-two/', difficulty: 'Easy', note: 'One expression: n > 0 and n & (n-1) == 0.' },
      { title: 'Single Number', url: 'https://leetcode.com/problems/single-number/', difficulty: 'Easy', note: 'XOR everything.' },
      { title: 'Missing Number', url: 'https://leetcode.com/problems/missing-number/', difficulty: 'Easy', note: 'XOR indices 0..n with the values.' },
      { title: 'Counting Bits', url: 'https://leetcode.com/problems/counting-bits/', difficulty: 'Easy', note: 'dp[i] = dp[i >> 1] + (i & 1).' },
      { title: 'Reverse Bits', url: 'https://leetcode.com/problems/reverse-bits/', difficulty: 'Easy', note: 'Shift result left, feed in the low bit of n, 32 times.' },
      { title: 'Subsets', url: 'https://leetcode.com/problems/subsets/', difficulty: 'Medium', note: 'Enumerate masks 0..2^n-1.' },
      { title: 'Single Number II', url: 'https://leetcode.com/problems/single-number-ii/', difficulty: 'Medium', note: 'Count each bit position modulo 3.' },
    ],
  });
})();
