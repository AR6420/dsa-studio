// Unit: backtracking  (subsets, permutations, combination-sum, n-queens, word-search, backtracking-patterns)
(function () {
  const { util } = DSA;
  const fmt = (a) => '[' + a.join(',') + ']';
  // Grows a recursion tree node by node; view() renders the current shape for the 'tree' view.
  function makeTree() {
    const lab = {}, kids = {};
    let root = null;
    return {
      add(id, label, parent) { lab[id] = label; kids[id] = []; if (parent === null || parent === undefined) root = id; else kids[parent].push(id); },
      view(states, edgeStates, notes, label) {
        const b = (id) => ({ id, label: lab[id], children: kids[id].map(b) });
        return { kind: 'tree', root: root === null ? null : b(root), states: Object.assign({}, states), edgeStates: Object.assign({}, edgeStates), notes: Object.assign({}, notes), label: label || 'Recursion tree' };
      },
    };
  }
  const listView = (label, items) => ({ kind: 'array', label, items: items.slice(), showIndex: false });
  const stackView = (items) => ({ kind: 'stack', label: 'Call stack (top = right)', items: items.slice() });

  // ======================================================================
  DSA.topic({
    id: 'subsets',
    title: 'Subsets (Power Set)',
    level: 'beginner',
    minutes: 45,
    summary: 'Generate every subset by deciding, for each element, "take it" or "skip it" - the simplest backtracking template.',
    tags: ['backtracking', 'recursion', 'power set', 'decision tree'],
    prereqs: ['recursion'],

    glance: {
      idea: `For every item make one choice: <b>take it or skip it</b>. Follow both choices all the way down and you list every subset (2<sup>n</sup> of them).`,
      analogy: `packing a bag: for each item on the table you say "in" or "out", and you try every possible bag.`,
      steps: [
        `Keep a <code>path</code> (the subset built so far) and walk the items left to right.`,
        `At item <code>i</code>: <b>take</b> it (push onto path), then recurse on <code>i+1</code>.`,
        `<b>Un-choose</b>: pop it back off, then recurse on <code>i+1</code> again, so the item is <b>skipped</b>.`,
        `When <code>i = n</code> every item is decided: save a <b>copy</b> of path.`,
        `With duplicates: sort, loop from <code>start</code>, and skip <code>nums[j] == nums[j-1]</code> when <code>j &gt; start</code>.`,
      ],
      when: [
        `"All subsets", "power set", or "every combination of these items".`,
        `Each element has a yes/no choice and n is small (about 20 or less).`,
        `The answer is the <i>list</i> of subsets, not just a count.`,
      ],
      gotchas: [
        `Save a copy (<code>path[:]</code>), not <code>path</code> itself, or every result ends up empty.`,
        `Forgetting to <code>pop</code> after the recursive call.`,
        `Duplicates: skip only when <code>j &gt; start</code>, not <code>j &gt; 0</code>.`,
        `n = 30 means a billion subsets: too slow.`,
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">List every possible group you can make from some items.</p><div class="eg">items: 1, 2
groups: {}  {1}  {2}  {1,2}</div><p>Each item is either <b>in</b> a group or <b>out</b>. Two items give 2 × 2 = 4 groups.</p>` },
      { title: 'One yes/no choice per item', html: `<p>Go through the items one by one. For each, ask: take it, or skip it?</p><div class="eg">item 1: take / skip
item 2: take / skip
→ 4 combinations</div><p>Drawing every choice as a branch gives a tree. Each finished branch is one subset.</p>` },
      { title: 'Choose, explore, un-choose', html: `<p>We keep a list called <dfn title="The items picked so far on the current branch">path</dfn>.</p><div class="eg">take 1 → path [1]
  take 2 → path [1,2]  save it
  undo 2 → path [1]
  skip 2 → path [1]    save it
undo 1 → path []</div><p>The <b>undo</b> step is what lets one list serve every branch. This pattern is called <dfn title="Try a choice, explore, undo it, try the next choice">backtracking</dfn>.</p>` },
      { title: 'Save a copy', html: `<p>When all items are decided, store a <b>copy</b> of the path.</p><p>If you store the path itself, later undo steps will change it, and every saved result will end up empty. Copy it.</p>` },
      { title: 'Cost', html: `<p>Every extra item doubles the work: about <b>2<sup>n</sup></b> subsets.</p><div class="eg">10 items  ≈ 1,000 subsets
20 items  ≈ 1 million
30 items  ≈ 1 billion</div><p>If a problem says n ≤ 20, this is probably the intended method.</p>` },
      { title: 'Remember it', html: `<p class="big">"For each item: take it, explore, undo, skip it, explore."</p><p>Press <b>Play</b> and watch the tree grow. Green leaves are the saved subsets.</p>` },
    ],

    lesson: [
      {
        h: 'What backtracking really is',
        html: `<p>Many problems ask: <i>"list every arrangement / selection / path that satisfies some rule"</i>. There is no formula to jump to the answer, so we <b>search</b>. Backtracking is a disciplined way to search: we build a candidate answer one decision at a time, and whenever we finish a decision branch we <b>undo</b> the last decision and try the next option.</p>
        <p>Every backtracking solution is the same three-beat rhythm:</p>
        <ol><li><b>Choose</b> - make one decision (add an element to the current path).</li>
        <li><b>Explore</b> - recurse to make all the remaining decisions.</li>
        <li><b>Un-choose</b> - undo the decision (remove that element) so the path is exactly as it was before step 1.</li></ol>
        <p>The un-choose step is why one single <code>path</code> list can be reused for the whole search instead of copying it at every call. This is the most important sentence of the whole chapter: <b>the state after a recursive call returns must equal the state before it was called.</b></p>
        <div class="callout">Subsets is the "hello world" of backtracking. Master its tree and you can draw the tree for permutations, combinations, N-Queens and Sudoku too - only the choices and the pruning rules change.</div>`,
      },
      {
        h: 'The problem and the take/skip decision tree',
        html: `<p>Given distinct numbers <code>nums</code>, return all subsets (the <i>power set</i>). For <code>n</code> elements there are exactly <code>2<sup>n</sup></code> subsets: each element is independently in or out.</p>
        <p>So the recursion makes one binary decision per index. <code>dfs(i)</code> means "elements <code>0..i-1</code> are already decided; now decide element <code>i</code>". When <code>i == n</code> every element has been decided, and the current <code>path</code> is one complete subset.</p>
        <p>For <code>[1, 2, 3]</code> the decision tree has 2<sup>3</sup> = 8 leaves, one per subset:</p>
        <table><tr><th>take 1?</th><th>take 2?</th><th>take 3?</th><th>subset at the leaf</th></tr>
        <tr><td>yes</td><td>yes</td><td>yes</td><td><code>[1,2,3]</code></td></tr>
        <tr><td>yes</td><td>yes</td><td>no</td><td><code>[1,2]</code></td></tr>
        <tr><td>yes</td><td>no</td><td>yes</td><td><code>[1,3]</code></td></tr>
        <tr><td>yes</td><td>no</td><td>no</td><td><code>[1]</code></td></tr>
        <tr><td>no</td><td>yes</td><td>yes</td><td><code>[2,3]</code></td></tr>
        <tr><td>no</td><td>yes</td><td>no</td><td><code>[2]</code></td></tr>
        <tr><td>no</td><td>no</td><td>yes</td><td><code>[3]</code></td></tr>
        <tr><td>no</td><td>no</td><td>no</td><td><code>[]</code></td></tr></table>
        <p>The visualizer walks exactly this tree depth-first (take branch first, then skip branch). Watch the <b>path</b> grow when it takes an element and shrink on the way back up - that shrinking is the un-choose step.</p>`,
      },
      {
        h: 'Worked trace and why a copy is needed',
        html: `<p>Trace <code>dfs(0)</code> on <code>[1,2]</code>:</p>
        <table><tr><th>call</th><th>path before</th><th>action</th><th>path after</th></tr>
        <tr><td>dfs(0)</td><td><code>[]</code></td><td>push 1, call dfs(1)</td><td><code>[1]</code></td></tr>
        <tr><td>dfs(1)</td><td><code>[1]</code></td><td>push 2, call dfs(2)</td><td><code>[1,2]</code></td></tr>
        <tr><td>dfs(2)</td><td><code>[1,2]</code></td><td>i = n: record a <b>copy</b> of path</td><td><code>[1,2]</code></td></tr>
        <tr><td>back in dfs(1)</td><td><code>[1,2]</code></td><td>pop 2 (un-choose), call dfs(2) = skip 2</td><td><code>[1]</code></td></tr>
        <tr><td>dfs(2)</td><td><code>[1]</code></td><td>record copy <code>[1]</code></td><td><code>[1]</code></td></tr>
        <tr><td>back in dfs(0)</td><td><code>[1]</code></td><td>pop 1, call dfs(1) = skip 1</td><td><code>[]</code></td></tr></table>
        <p>and so on, giving <code>[1,2]  [1]  [2]  []</code>.</p>
        <div class="callout warn"><b>Classic bug:</b> <code>result.append(path)</code> stores a <i>reference</i>. Because <code>path</code> keeps being mutated, every entry of <code>result</code> ends up pointing at the same (finally empty) list. Always store a copy: <code>path[:]</code> / <code>new ArrayList&lt;&gt;(path)</code> / a by-value <code>vector</code> copy.</div>`,
      },
      {
        h: 'Why it is correct (invariant) and what it costs',
        html: `<p><b>Invariant:</b> when <code>dfs(i)</code> is entered, <code>path</code> contains exactly the chosen elements among <code>nums[0..i-1]</code>, in index order. Taking or skipping <code>nums[i]</code> preserves this for <code>dfs(i+1)</code>, and the un-choose step restores it for the caller. Each of the 2<sup>n</sup> take/skip sequences reaches a distinct leaf, so every subset is produced exactly once, and nothing else is produced.</p>
        <p><b>Cost:</b> the tree has 2<sup>n+1</sup> - 1 nodes, and copying a subset of up to <code>n</code> elements at each leaf costs <code>O(n)</code>, so time is <code>O(n * 2<sup>n</sup>)</code>. Recursion depth is <code>n</code>, so extra space (excluding the output) is <code>O(n)</code>. The output itself is <code>O(n * 2<sup>n</sup>)</code>. This is optimal - you cannot print 2<sup>n</sup> subsets faster than that.</p>`,
      },
      {
        h: 'Variants you must know',
        html: `<ul>
        <li><b>Loop / start-index form.</b> Instead of take-or-skip, treat <i>every node</i> as an answer and loop <code>for j in start..n-1</code>: push <code>nums[j]</code>, recurse with <code>start = j+1</code>, pop. This form generalises to combinations and is what the second visualizer tab shows.</li>
        <li><b>Subsets with duplicates (Subsets II).</b> Sort first. In the loop form, skip <code>nums[j]</code> when <code>j &gt; start</code> and <code>nums[j] == nums[j-1]</code>: at the same tree level, trying the same value twice would produce identical subtrees. Note the condition is <code>j &gt; start</code>, <i>not</i> <code>j &gt; 0</code> - a duplicate is fine when it extends a path deeper (<code>[1,2,2]</code> is legal).</li>
        <li><b>Bitmask enumeration.</b> For <code>n &le; 20</code>, loop <code>mask</code> from 0 to 2<sup>n</sup>-1; bit <code>k</code> set means "take <code>nums[k]</code>". No recursion, same output.</li>
        <li><b>Iterative doubling.</b> Start with <code>[[]]</code>; for each number, append it to a copy of every existing subset.</li>
        <li><b>Fixed-size subsets</b> (combinations C(n,k)) just add the stopping rule "record when <code>len(path) == k</code>".</li></ul>`,
      },
      {
        h: 'Spotting it in interviews',
        html: `<p>Trigger phrases: "return <i>all</i> subsets / combinations / possibilities", "generate all", "find every way to", with <code>n</code> small (typically n &le; 20). The small bound is the hint that exponential time is expected.</p>
        <p>Checklist before coding: (1) What is one <i>decision</i>? (2) What does the <i>path</i> hold? (3) When is the path a <i>complete answer</i>? (4) Can I <i>prune</i> early? (5) Are there duplicates in the input that would create duplicate outputs? Answering these five questions designs the solution.</p>
        <p>If the problem asks for the <i>count</i> or the <i>best</i> value rather than the list, ask whether overlapping subproblems exist - then dynamic programming beats raw backtracking. Subsets itself has no overlap, so listing is unavoidable.</p>`,
      },
    ],
    takeaways: [
      'Choose, explore, un-choose: the path after a recursive call must equal the path before it.',
      'Take/skip gives a binary tree with 2<sup>n</sup> leaves; every leaf is one subset. Time O(n * 2<sup>n</sup>).',
      'Always record a <b>copy</b> of the path, never the live list.',
      'With duplicates: sort, then skip when <code>j &gt; start</code> and <code>nums[j] == nums[j-1]</code>.',
      'Same skeleton solves combinations, permutations, N-Queens and more - only choices and pruning change.',
    ],

    pseudocode: [
      'procedure subsets(nums)',
      '  result ← [];  path ← []',
      '  dfs(0)',
      'procedure dfs(i)',
      '  if i = n then',
      '    result.add(copy of path);  return',
      '  path.push(nums[i])        // choose: take it',
      '  dfs(i + 1)                // explore',
      '  path.pop()                // un-choose',
      '  dfs(i + 1)                // explore: skip it',
    ],

    code: {
      python: `
def subsets(nums):
    result, path = [], []

    def dfs(i):
        if i == len(nums):
            result.append(path[:])      # copy, not the live list
            return
        path.append(nums[i])            # choose: take nums[i]
        dfs(i + 1)                      # explore
        path.pop()                      # un-choose
        dfs(i + 1)                      # skip nums[i]

    dfs(0)
    return result

def subsets_with_dup(nums):
    nums.sort()
    result, path = [], []

    def dfs(start):
        result.append(path[:])          # every node is an answer
        for j in range(start, len(nums)):
            if j > start and nums[j] == nums[j - 1]:
                continue                # same value at the same level
            path.append(nums[j])
            dfs(j + 1)
            path.pop()

    dfs(0)
    return result

print(subsets([1, 2, 3]))
assert len(subsets([1, 2, 3, 4])) == 16
print(subsets_with_dup([2, 1, 2]))
assert len(subsets_with_dup([1, 2, 2])) == 6
`,
      java: `
import java.util.*;

class Subsets {
    static List<List<Integer>> result = new ArrayList<>();

    static void dfs(int[] nums, int i, List<Integer> path) {
        if (i == nums.length) {
            result.add(new ArrayList<>(path));   // copy
            return;
        }
        path.add(nums[i]);                        // choose
        dfs(nums, i + 1, path);                   // explore
        path.remove(path.size() - 1);             // un-choose
        dfs(nums, i + 1, path);                   // skip
    }

    static List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> out = new ArrayList<>();
        loop(nums, 0, new ArrayList<>(), out);
        return out;
    }

    static void loop(int[] nums, int start, List<Integer> path, List<List<Integer>> out) {
        out.add(new ArrayList<>(path));
        for (int j = start; j < nums.length; j++) {
            if (j > start && nums[j] == nums[j - 1]) continue;
            path.add(nums[j]);
            loop(nums, j + 1, path, out);
            path.remove(path.size() - 1);
        }
    }

    public static void main(String[] args) {
        dfs(new int[]{1, 2, 3}, 0, new ArrayList<>());
        System.out.println(result);
        System.out.println(subsetsWithDup(new int[]{2, 1, 2}));
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> result;

void dfs(const vector<int>& nums, int i, vector<int>& path) {
    if (i == (int)nums.size()) {
        result.push_back(path);        // copies the vector
        return;
    }
    path.push_back(nums[i]);           // choose
    dfs(nums, i + 1, path);            // explore
    path.pop_back();                   // un-choose
    dfs(nums, i + 1, path);            // skip
}

void loopForm(vector<int>& nums, int start, vector<int>& path, vector<vector<int>>& out) {
    out.push_back(path);
    for (int j = start; j < (int)nums.size(); j++) {
        if (j > start && nums[j] == nums[j - 1]) continue;   // needs sorted nums
        path.push_back(nums[j]);
        loopForm(nums, j + 1, path, out);
        path.pop_back();
    }
}

int main() {
    vector<int> nums = {1, 2, 3}, path;
    dfs(nums, 0, path);
    cout << result.size() << " subsets\\n";    // 8
    vector<int> d = {2, 1, 2};
    sort(d.begin(), d.end());
    vector<vector<int>> out;
    loopForm(d, 0, path, out);
    cout << out.size() << " unique subsets\\n"; // 6
}
`,
    },

    complexity: [
      { label: 'Time', time: 'O(n * 2^n)', space: 'O(n)', note: '2^n leaves, O(n) to copy each subset; space excludes the output' },
      { label: 'Output size', time: 'O(n * 2^n)', space: 'O(n * 2^n)', note: 'any algorithm must at least write this much' },
      { label: 'Recursion depth', time: 'O(n)', space: 'O(n)', note: 'path list also holds at most n items' },
    ],
    complexityNote: '<p>Number of nodes in the take/skip tree is 2<sup>n+1</sup> - 1. For n = 20 that is about 2 million nodes - fine; for n = 30 it is a billion - too slow. Interview constraints of n &le; 15-20 are the signal for subset-style search.</p>',

    viz: [
      {
        title: 'Take / skip tree',
        legend: { current: 'step being explored now', visited: 'paused while its branches run', found: 'finished subset, saved', done: 'fully explored' },
        inputs: [{ name: 'nums', label: 'Distinct numbers (max 4)', type: 'numbers', default: '1, 2, 3' }],
        presets: [
          { label: 'Two elements', values: { nums: '5, 9' } },
          { label: 'Four elements', values: { nums: '1, 2, 3, 4' } },
        ],
        random: () => ({ nums: util.randDistinct(util.randInt(2, 4), 1, 9).join(', ') }),
        run: function* ({ nums }) {
          if (nums.length < 1 || nums.length > 4) throw new Error('Use 1 to 4 numbers (the tree has 2^n leaves).');
          const n = nums.length;
          const tr = makeTree();
          const st = {}, es = {}, notes = {};
          const path = [], res = [], stack = [];
          let id = 0;
          const views = () => [tr.view(st, es, notes), listView('path (current subset)', path), listView('result so far', res.map(fmt)), stackView(stack)];
          function* dfs(i, parent, note) {
            const my = 'n' + id++;
            tr.add(my, fmt(path), parent);
            if (note) notes[my] = note;
            stack.push('dfs(' + i + ')');
            st[my] = 'current';
            if (i === n) {
              res.push(path.slice());
              st[my] = 'found';
              yield { line: [5, 6], msg: `i = n = ${n}: every element is decided. Record a <b>copy</b> of the path: ${fmt(path)}.`, vars: { i, path: fmt(path), results: res.length }, views: views() };
              stack.pop();
              return;
            }
            yield { line: 4, msg: `Decide item ${nums[i]}: take it or skip it? Path so far: ${fmt(path)}.`, vars: { i, path: fmt(path) }, views: views() };
            path.push(nums[i]);
            yield { line: 7, msg: `<b>Choose</b>: take ${nums[i]}. Path becomes ${fmt(path)}.`, vars: { i, path: fmt(path) }, views: views() };
            st[my] = 'visited';
            yield* dfs(i + 1, my, 'take ' + nums[i]);
            path.pop();
            st[my] = 'current';
            yield { line: 9, msg: `<b>Un-choose</b>: pop ${nums[i]}. Path is back to ${fmt(path)}.`, vars: { i, path: fmt(path) }, views: views() };
            yield { line: 10, msg: `Now explore the other branch: skip ${nums[i]}.`, vars: { i, path: fmt(path) }, views: views() };
            st[my] = 'visited';
            yield* dfs(i + 1, my, 'skip ' + nums[i]);
            st[my] = 'done';
            stack.pop();
          }
          yield { line: [2, 3], msg: `Start with empty path. There will be 2^${n} = ${1 << n} subsets, one per leaf.`, vars: { n }, views: [listView('path (current subset)', path), listView('result so far', [])] };
          yield* dfs(0, null, '');
          yield { line: 6, msg: `Finished: ${res.length} subsets = 2^${n}. Result: ${res.map(fmt).join(' ')}`, vars: { results: res.length }, views: views() };
        },
      },
      {
        title: 'Start-index loop + duplicates',
        legend: { current: 'step being explored now', visited: 'paused while its branches run', done: 'fully explored' },
        inputs: [{ name: 'nums', label: 'Numbers, duplicates allowed (max 5)', type: 'numbers', default: '2, 1, 2' }],
        presets: [
          { label: 'All equal', values: { nums: '3, 3, 3' } },
          { label: 'Mixed duplicates', values: { nums: '1, 2, 2, 3' } },
          { label: 'Distinct', values: { nums: '4, 1, 7' } },
        ],
        random: () => ({ nums: util.randArray(util.randInt(3, 5), 1, 3).join(', ') }),
        pseudocode: [
          'procedure subsetsWithDup(nums)',
          '  sort(nums);  result ← [];  path ← []',
          '  dfs(0)',
          'procedure dfs(start)',
          '  result.add(copy of path)          // every node is an answer',
          '  for j ← start to n-1',
          '    if j > start and nums[j] = nums[j-1] then continue   // duplicate at this level',
          '    path.push(nums[j])              // choose',
          '    dfs(j + 1)                      // explore',
          '    path.pop()                      // un-choose',
        ],
        run: function* ({ nums }) {
          if (nums.length < 1 || nums.length > 5) throw new Error('Use 1 to 5 numbers.');
          const a = nums.slice().sort((x, y) => x - y);
          const n = a.length;
          const tr = makeTree();
          const st = {}, es = {}, notes = {};
          const path = [], res = [];
          let id = 0;
          const views = (jj, start) => [tr.view(st, es, notes), { kind: 'array', label: 'sorted nums', items: a, states: jj === undefined ? {} : { [jj]: 'current' }, pointers: start === undefined ? {} : { start } }, listView('path', path), listView('result so far', res.map(fmt))];
          function* dfs(start, parent, note) {
            const my = 'n' + id++;
            tr.add(my, fmt(path), parent);
            if (note) notes[my] = note;
            st[my] = 'current';
            res.push(path.slice());
            yield { line: [4, 5], msg: `The path ${fmt(path)} is itself a subset: save it.`, vars: { start, path: fmt(path), results: res.length }, views: views(undefined, start) };
            for (let j = start; j < n; j++) {
              if (j > start && a[j] === a[j - 1]) {
                yield { line: 7, msg: `${a[j]} was already tried at this step, so skip it (it would repeat subsets).`, vars: { start, j, path: fmt(path) }, views: views(j, start) };
                continue;
              }
              path.push(a[j]);
              st[my] = 'visited';
              yield { line: 8, msg: `<b>Choose</b> nums[${j}] = ${a[j]}. Path: ${fmt(path)}.`, vars: { start, j, path: fmt(path) }, views: views(j, start) };
              yield* dfs(j + 1, my, '+' + a[j]);
              path.pop();
              st[my] = 'current';
              yield { line: 10, msg: `<b>Un-choose</b> ${a[j]}. Path back to ${fmt(path)}.`, vars: { start, j, path: fmt(path) }, views: views(j, start) };
            }
            st[my] = 'done';
          }
          yield { line: [2, 3], msg: `Sorted: ${fmt(a)}. Equal values now sit together, so repeats are easy to skip.`, vars: { n }, views: [{ kind: 'array', label: 'sorted nums', items: a }] };
          yield* dfs(0, null, '');
          yield { line: 5, msg: `Done: ${res.length} unique subsets: ${res.map(fmt).join(' ')}`, vars: { results: res.length }, views: views() };
        },
      },
    ],

    quiz: [
      { q: 'How many subsets does a set of 5 distinct elements have (including the empty set)?', options: ['10', '25', '32', '120'], answer: 2, explain: 'Each of the 5 elements is independently in or out: 2^5 = 32. (120 would be the number of permutations.)' },
      { q: 'Why must we store <code>path[:]</code> (a copy) rather than <code>path</code> in the result?', options: ['Copies are faster', 'path is mutated later, so a stored reference would change after being saved', 'Python forbids storing lists', 'To sort the result'], answer: 1, explain: 'The same list object is reused and un-chosen all the time. A stored reference would end up showing the final (empty) state in every result entry.' },
      { q: 'What is the time complexity of generating all subsets and printing them?', options: ['O(n * 2^n)', 'O(2^n)', 'O(n^2)', 'O(n!)'], answer: 0, explain: '2^n subsets, and building/copying each takes up to O(n).' },
      { q: 'In the take/skip tree for n = 3, how many leaves are there?', options: ['3', '6', '8', '9'], answer: 2, explain: 'Binary decision at each of 3 levels gives 2 * 2 * 2 = 8 leaves, one per subset.' },
      { q: 'For nums = [1, 2, 2] (sorted), in the loop form with start = 1, which index is skipped by the duplicate rule?', options: ['neither', 'both', 'index 1', 'index 2'], answer: 3, explain: 'Rule: skip j when j &gt; start and nums[j] == nums[j-1]. j = 1 equals start so it is allowed; j = 2 &gt; start and nums[2] == nums[1], so it is skipped.' },
      { q: 'What is wrong with using <code>if j &gt; 0 and nums[j] == nums[j-1]: continue</code> in Subsets II?', options: ['Nothing, it is equivalent', 'It also forbids using a duplicate deeper in the same path, so [1,2,2] would be missed', 'It causes an infinite loop', 'It only works for unsorted input'], answer: 1, explain: 'With j &gt; 0, the second 2 could never be taken even after taking the first 2 (where j = start). The correct test compares against start, i.e. the same tree level.' },
      { q: 'How many unique subsets does <code>[1, 2, 2]</code> have?', options: ['6', '4', '7', '8'], answer: 0, explain: '[], [1], [2], [1,2], [2,2], [1,2,2] = 6. The 8 raw take/skip combos contain [2] and [1,2] twice.' },
    ],

    problems: [
      { title: 'Subsets', url: 'https://leetcode.com/problems/subsets/', difficulty: 'Medium', note: 'The template problem: take/skip or start-index loop.' },
      { title: 'Subsets II', url: 'https://leetcode.com/problems/subsets-ii/', difficulty: 'Medium', note: 'Sort and skip nums[j] == nums[j-1] when j > start.' },
      { title: 'Combinations', url: 'https://leetcode.com/problems/combinations/', difficulty: 'Medium', note: 'Subsets of fixed size k; prune when not enough elements remain.' },
      { title: 'Letter Case Permutation', url: 'https://leetcode.com/problems/letter-case-permutation/', difficulty: 'Medium', note: 'Each letter has two choices: upper or lower.' },
      { title: 'Subsets (GfG)', url: 'https://www.geeksforgeeks.org/problems/subsets-1613027340/1', difficulty: 'Medium', note: 'Same idea; output order may differ.' },
      { title: 'Partition to K Equal Sum Subsets', url: 'https://leetcode.com/problems/partition-to-k-equal-sum-subsets/', difficulty: 'Medium', note: 'Assign each number to a bucket; prune on bucket overflow.' },
    ],
  });

  // ======================================================================
  // Shared generator for the two permutation tabs (dup = skip duplicate values).
  function* permRun(nums, dup) {
    if (nums.length < 1 || nums.length > 4) throw new Error('Use 1 to 4 numbers (n! leaves).');
    const a = dup ? nums.slice().sort((x, y) => x - y) : nums.slice();
    const n = a.length;
    const tr = makeTree();
    const st = {}, notes = {};
    const path = [], res = [], stack = [];
    const used = a.map(() => false);
    let id = 0;
    const arr = (jj) => {
      const s = {};
      used.forEach((u, k) => { if (u) s[k] = 'visited'; });
      if (jj !== undefined) s[jj] = 'current';
      return { kind: 'array', label: 'nums (grey = used in path)', items: a, states: s };
    };
    const views = (jj) => [tr.view(st, {}, notes), arr(jj), listView('path', path), listView('result so far', res.map(fmt))];
    // pseudocode line numbers differ by +0 (plain) / +0 (dup) because the dup rule lives on line 8 in both
    function* dfs(parent, note) {
      const my = 'n' + id++;
      tr.add(my, fmt(path), parent);
      if (note) notes[my] = note;
      stack.push(path.length);
      st[my] = 'current';
      if (path.length === n) {
        res.push(path.slice());
        st[my] = 'found';
        yield { line: [5, 6], msg: `Path length = n = ${n}: a complete permutation ${fmt(path)}. Record a copy.`, vars: { path: fmt(path), results: res.length }, views: views() };
        return;
      }
      yield { line: 7, msg: `Path ${fmt(path)}: try every unused item for position ${path.length}.`, vars: { path: fmt(path), depth: path.length }, views: views() };
      for (let j = 0; j < n; j++) {
        if (used[j]) {
          yield { line: 8, msg: `nums[${j}] = ${a[j]} is already in the path (used[${j}] = true): skip.`, vars: { j, path: fmt(path) }, views: views(j) };
          continue;
        }
        if (dup && j > 0 && a[j] === a[j - 1] && !used[j - 1]) {
          yield { line: 8, msg: `${a[j]} is a twin and its earlier copy is not used yet. Using this one would repeat an answer: skip.`, vars: { j, path: fmt(path) }, views: views(j) };
          continue;
        }
        used[j] = true;
        path.push(a[j]);
        st[my] = 'visited';
        yield { line: 9, msg: `<b>Choose</b> nums[${j}] = ${a[j]}. Path: ${fmt(path)}.`, vars: { j, path: fmt(path) }, views: views(j) };
        yield* dfs(my, '+' + a[j]);
        path.pop();
        used[j] = false;
        st[my] = 'current';
        yield { line: 11, msg: `<b>Un-choose</b> ${a[j]}: pop it and set used[${j}] = false. Path: ${fmt(path)}.`, vars: { j, path: fmt(path) }, views: views(j) };
      }
      st[my] = 'done';
    }
    yield { line: [2, 3], msg: `Start. ${dup ? 'Input sorted so equal values sit side by side. ' : ''}A permutation fills n = ${n} positions; each level picks one unused element.`, vars: { n }, views: [arr(), listView('path', []), listView('result so far', [])] };
    yield* dfs(null, '');
    yield { line: 6, msg: `Done: ${res.length} ${dup ? 'distinct ' : ''}permutations: ${res.map(fmt).join(' ')}`, vars: { results: res.length }, views: views() };
  }

  DSA.topic({
    id: 'permutations',
    title: 'Permutations',
    level: 'intermediate',
    minutes: 45,
    summary: 'Build every ordering of the input by picking one unused element per position, then undoing the pick.',
    tags: ['backtracking', 'permutations', 'used array', 'recursion'],
    prereqs: ['subsets'],

    glance: {
      idea: `Fill the positions one at a time. At each position try every item <b>not yet used</b>, recurse, then free it again. That lists all n! orderings.`,
      analogy: `seating guests in a row: pick someone for seat 1, someone left for seat 2, and so on; then send people back out of their seats to try new seatings.`,
      steps: [
        `Keep <code>path</code> (the order built so far) and <code>used[]</code> (which items are taken).`,
        `If <code>path</code> has n items, save a <b>copy</b> and return.`,
        `Otherwise loop over every item <code>j</code>; skip it if <code>used[j]</code>.`,
        `<b>Choose</b>: mark used, push. <b>Explore</b>: recurse. <b>Un-choose</b>: pop, unmark.`,
        `With duplicates: sort, and skip <code>nums[j]</code> if it equals <code>nums[j-1]</code> and that earlier copy is not in use.`,
      ],
      when: [
        `"All arrangements", "all orderings", "all permutations".`,
        `Order matters (unlike subsets and combinations).`,
        `n is tiny: n! grows very fast (10! = 3.6 million).`,
      ],
      gotchas: [
        `Forgetting to reset <code>used[j] = false</code> on the way back.`,
        `Saving <code>path</code> instead of a copy.`,
        `Duplicates produce repeated answers unless you sort and skip.`,
        `Do not generate permutations when only a yes/no question is asked (check "Permutation in String").`,
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">List every way to order some items.</p><div class="eg">1, 2, 3 →
123  132  213  231  312  321</div><p>Three items give 3 × 2 × 1 = <b>6</b> orderings. The count is called <dfn title="n factorial: n × (n-1) × ... × 1">n!</dfn></p>` },
      { title: 'Fill one seat at a time', html: `<p>Think of seats in a row. Seat 1 can take any of 3 items. Seat 2 can take any of the <b>2 left</b>. Seat 3 gets the last one.</p><div class="eg">seat 1: 1 or 2 or 3
seat 2: whatever is left
seat 3: the last one</div>` },
      { title: 'Remember who is used', html: `<p>An item cannot sit twice. We keep a list <code>used</code> of true/false flags, one per item.</p><div class="eg">path [2]      used = F T F
try 1 → path [2,1]
try 2 → used, skip</div>` },
      { title: 'Undo to try again', html: `<p>After exploring one choice, <b>undo</b> it: remove the item from <code>path</code> and set its flag back to false.</p><div class="eg">path [2,1,3] saved
undo 3, undo 1 → path [2]
now try 3 → [2,3,...]</div><p>Without the reset, later branches would see items as taken.</p>` },
      { title: 'Cost', html: `<p>The count is n!, which grows brutally fast.</p><div class="eg">5 items  = 120
8 items  = 40,320
10 items = 3,628,800</div><p>Keep n tiny, around 8 to 10 at most.</p>` },
      { title: 'Remember it', html: `<p class="big">"Pick any unused item, recurse, un-pick it."</p><p>Press <b>Play</b>. The grey cells are items already in the path.</p>` },
    ],

    lesson: [
      {
        h: 'From "in or out" to "which one goes here?"',
        html: `<p>In Subsets each element had two fates. In permutations <b>every element is used exactly once, but the order matters</b>. So the decision changes: at position 0 choose <i>which</i> of the <code>n</code> elements goes first, at position 1 choose which of the remaining <code>n-1</code> goes second, and so on.</p>
        <p>The tree therefore has branching factor <code>n</code> at the root, <code>n-1</code> at depth 1, and so on, giving <code>n * (n-1) * ... * 1 = n!</code> leaves. For <code>[1,2,3]</code> there are 6:</p>
        <table><tr><th>pos 0</th><th>pos 1</th><th>pos 2</th></tr>
        <tr><td>1</td><td>2</td><td>3</td></tr><tr><td>1</td><td>3</td><td>2</td></tr>
        <tr><td>2</td><td>1</td><td>3</td></tr><tr><td>2</td><td>3</td><td>1</td></tr>
        <tr><td>3</td><td>1</td><td>2</td></tr><tr><td>3</td><td>2</td><td>1</td></tr></table>
        <p>Growth is brutal: 8! = 40,320 but 12! = 479 million and 15! is over a trillion. That is why interview limits for permutation problems are n &le; 8-10.</p>`,
      },
      {
        h: 'The used[] template',
        html: `<p>We need to know which elements are already in the path. Keep a boolean array <code>used</code> of size n:</p>
        <pre>dfs():
  if len(path) == n: record copy; return
  for j in 0..n-1:
      if used[j]: continue
      used[j] = true;  path.push(nums[j])      # choose
      dfs()                                    # explore
      path.pop();      used[j] = false         # un-choose</pre>
        <p>Notice that un-choose now has <b>two</b> parts: remove from the path <i>and</i> clear the flag. Forgetting to reset <code>used[j]</code> is the most common permutation bug - the search silently produces too few results because later branches think elements are still taken.</p>
        <p><b>Invariant:</b> <code>used[j]</code> is true exactly for the elements currently inside <code>path</code>. Choosing sets it, un-choosing clears it, and a recursive call returns with every flag it set cleared again.</p>`,
      },
      {
        h: 'Worked trace for [1, 2, 3]',
        html: `<table><tr><th>step</th><th>path</th><th>used</th><th>what happens</th></tr>
        <tr><td>1</td><td><code>[]</code></td><td>FFF</td><td>j=0: choose 1</td></tr>
        <tr><td>2</td><td><code>[1]</code></td><td>TFF</td><td>j=0 skipped (used), j=1: choose 2</td></tr>
        <tr><td>3</td><td><code>[1,2]</code></td><td>TTF</td><td>j=2: choose 3</td></tr>
        <tr><td>4</td><td><code>[1,2,3]</code></td><td>TTT</td><td>length = n: record. Return.</td></tr>
        <tr><td>5</td><td><code>[1,2]</code></td><td>TTF</td><td>un-choose 3; loop ends; return</td></tr>
        <tr><td>6</td><td><code>[1]</code></td><td>TFF</td><td>un-choose 2; j=2: choose 3</td></tr>
        <tr><td>7</td><td><code>[1,3]</code></td><td>TFT</td><td>j=1: choose 2 &rarr; record <code>[1,3,2]</code></td></tr></table>
        <p>Run the visualizer and compare: grey cells in the input array are the <code>used</code> flags, the tree grows exactly like this table.</p>`,
      },
      {
        h: 'Duplicates: the sort-and-skip rule',
        html: `<p>For <code>[1,1,2]</code> naive code outputs 6 permutations, but only 3 are distinct (<code>112, 121, 211</code>), because swapping the two identical 1s gives the same sequence.</p>
        <p>Fix: <b>sort</b> the input, then skip <code>nums[j]</code> when <code>j &gt; 0 and nums[j] == nums[j-1] and not used[j-1]</code>.</p>
        <p>Why does this work? Among a run of equal values we force the copies to be used <b>in left-to-right order</b>: copy #2 may only be chosen when copy #1 is already in the path. Each distinct permutation then corresponds to exactly one assignment of copies, so it is generated once. Note the difference from subsets: here the test is <code>not used[j-1]</code> (the earlier twin is not an ancestor), whereas in subsets it was <code>j &gt; start</code>.</p>
        <div class="callout warn">Both <code>not used[j-1]</code> and <code>used[j-1]</code> happen to produce correct (distinct) results, but they prune differently; the <code>not used[j-1]</code> form prunes earlier and is the standard one. Tab 2 of the visualizer shows exactly which branches are cut.</div>`,
      },
      {
        h: 'Variants and alternatives',
        html: `<ul>
        <li><b>Swap-based permutations.</b> Fix position <code>i</code>, swap <code>nums[i]</code> with each <code>nums[j]</code> for <code>j &ge; i</code>, recurse on <code>i+1</code>, swap back. No <code>used</code> array and no extra path list - the array itself is the path. Output order differs from the used[] version. Swapping back is the un-choose step.</li>
        <li><b>k-permutations</b> (P(n,k)): stop when <code>len(path) == k</code>.</li>
        <li><b>Next permutation</b>: instead of generating all, get the lexicographically next one in O(n) - a classic array problem.</li>
        <li><b>Permutation sequence</b> (k-th permutation): do not enumerate; use factorial number system to build the k-th directly in O(n^2).</li>
        <li><b>Strings and characters:</b> same code, but build with a character list. For an anagram-style problem with repeated letters use a frequency counter instead of used[] - choose letter <code>c</code> if <code>count[c] &gt; 0</code>, decrement, recurse, increment.</li></ul>`,
      },
      {
        h: 'Cost and interview recognition',
        html: `<p>There are <code>n!</code> leaves and the full tree has about <code>e * n!</code> nodes, so the number of recursive calls is <code>O(n!)</code>; each leaf copies <code>n</code> elements, giving <code>O(n * n!)</code> total time. Extra space excluding the output is <code>O(n)</code> (path + used + call stack).</p>
        <p>Triggers: "all orderings / arrangements / rearrangements / anagrams", "every possible schedule", "try all sequences". If order does <i>not</i> matter you want combinations (subsets of a given size) - using permutations there over-counts by <code>k!</code>.</p>
        <p>Many harder problems (Sudoku, N-Queens, word ladders with constraints) are permutations with <b>pruning</b>: you stop extending a partial permutation the moment it violates a rule. That jump from "generate all" to "generate all valid, cutting dead branches" is what the next topics practise.</p>`,
      },
    ],
    takeaways: [
      'Each level picks one unused element: n! leaves, O(n * n!) time, O(n) extra space.',
      'Un-choose has two parts: pop from path <b>and</b> reset <code>used[j] = false</code>.',
      'Duplicates: sort, then skip <code>j &gt; 0 and nums[j] == nums[j-1] and not used[j-1]</code>.',
      'Swap-in-place variant avoids the used array: swap, recurse, swap back.',
      'Order matters here; if it does not, you want combinations or subsets instead.',
    ],

    pseudocode: [
      'procedure permute(nums)',
      '  used ← [false] * n;  path ← [];  result ← []',
      '  dfs()',
      'procedure dfs()',
      '  if len(path) = n then',
      '    result.add(copy of path);  return',
      '  for j ← 0 to n-1',
      '    if used[j] (or skip-duplicate rule) then continue',
      '    used[j] ← true;  path.push(nums[j])      // choose',
      '    dfs()                                    // explore',
      '    path.pop();  used[j] ← false             // un-choose',
    ],

    code: {
      python: `
def permute(nums):
    n = len(nums)
    result, path, used = [], [], [False] * n

    def dfs():
        if len(path) == n:
            result.append(path[:])
            return
        for j in range(n):
            if used[j]:
                continue
            used[j] = True
            path.append(nums[j])        # choose
            dfs()                       # explore
            path.pop()                  # un-choose
            used[j] = False

    dfs()
    return result

def permute_unique(nums):
    nums.sort()
    n = len(nums)
    result, path, used = [], [], [False] * n

    def dfs():
        if len(path) == n:
            result.append(path[:])
            return
        for j in range(n):
            if used[j]:
                continue
            if j > 0 and nums[j] == nums[j - 1] and not used[j - 1]:
                continue                # twin not placed yet: would repeat
            used[j] = True
            path.append(nums[j])
            dfs()
            path.pop()
            used[j] = False

    dfs()
    return result

print(permute([1, 2, 3]))
assert len(permute([1, 2, 3, 4])) == 24
print(permute_unique([1, 1, 2]))
assert sorted(permute_unique([1, 1, 2])) == [[1, 1, 2], [1, 2, 1], [2, 1, 1]]
`,
      java: `
import java.util.*;

class Permutations {
    static void dfs(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == nums.length) {
            res.add(new ArrayList<>(path));
            return;
        }
        for (int j = 0; j < nums.length; j++) {
            if (used[j]) continue;
            // for unique permutations: sort nums first and add
            // if (j > 0 && nums[j] == nums[j-1] && !used[j-1]) continue;
            used[j] = true;
            path.add(nums[j]);                  // choose
            dfs(nums, used, path, res);         // explore
            path.remove(path.size() - 1);       // un-choose
            used[j] = false;
        }
    }

    static List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(nums, new boolean[nums.length], new ArrayList<>(), res);
        return res;
    }

    public static void main(String[] args) {
        System.out.println(permute(new int[]{1, 2, 3}));
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

void dfs(vector<int>& nums, vector<bool>& used, vector<int>& path, vector<vector<int>>& res) {
    if (path.size() == nums.size()) {
        res.push_back(path);
        return;
    }
    for (int j = 0; j < (int)nums.size(); j++) {
        if (used[j]) continue;
        // unique version (nums sorted): if (j > 0 && nums[j] == nums[j-1] && !used[j-1]) continue;
        used[j] = true;
        path.push_back(nums[j]);        // choose
        dfs(nums, used, path, res);     // explore
        path.pop_back();                // un-choose
        used[j] = false;
    }
}

int main() {
    vector<int> nums = {1, 2, 3};
    vector<bool> used(nums.size(), false);
    vector<int> path;
    vector<vector<int>> res;
    dfs(nums, used, path, res);
    cout << res.size() << " permutations\\n";   // 6
}
`,
    },

    complexity: [
      { label: 'Time', time: 'O(n * n!)', space: 'O(n)', note: 'n! leaves, O(n) copy each; extra space excludes the output' },
      { label: 'Recursive calls', time: 'O(n!)', space: 'O(n)', note: 'about e * n! nodes in the tree' },
      { label: 'With duplicates', time: 'O(n * n! / (c1! c2! ...))', space: 'O(n)', note: 'only distinct permutations are produced; ci = multiplicity of each value' },
    ],
    complexityNote: '<p>n! explodes: 8! = 40,320; 10! = 3.6 million; 12! = 479 million. Treat n &gt; 10 as "needs pruning or a different algorithm (DP / bitmask DP)".</p>',

    viz: [
      {
        title: 'Permutations (used[] array)',
        legend: { current: 'step being explored now', visited: 'in use: already in the path', found: 'finished permutation, saved', done: 'fully explored' },
        inputs: [{ name: 'nums', label: 'Distinct numbers (max 4)', type: 'numbers', default: '1, 2, 3' }],
        presets: [
          { label: 'Two', values: { nums: '7, 4' } },
          { label: 'Four (24 leaves)', values: { nums: '1, 2, 3, 4' } },
        ],
        random: () => ({ nums: util.randDistinct(util.randInt(2, 3), 1, 9).join(', ') }),
        run: function* ({ nums }) { yield* permRun(nums, false); },
      },
      {
        title: 'With duplicates (sort + skip)',
        legend: { current: 'step being explored now', visited: 'in use: already in the path', found: 'finished permutation, saved', done: 'fully explored' },
        inputs: [{ name: 'nums', label: 'Numbers, duplicates allowed (max 4)', type: 'numbers', default: '1, 1, 2' }],
        presets: [
          { label: '1,1,2', values: { nums: '1, 1, 2' } },
          { label: 'Three equal', values: { nums: '5, 5, 5' } },
          { label: '2,1,2,1', values: { nums: '2, 1, 2, 1' } },
        ],
        random: () => ({ nums: util.randArray(util.randInt(3, 4), 1, 3).join(', ') }),
        run: function* ({ nums }) { yield* permRun(nums, true); },
      },
    ],

    quiz: [
      { q: 'How many permutations does <code>[a, b, c, d]</code> have?', options: ['4', '16', '24', '64'], answer: 2, explain: '4 choices for the first slot, 3 for the second, 2 for the third, 1 for the last: 4! = 24.' },
      { q: 'In the used[] approach, what happens if you forget <code>used[j] = false</code> when un-choosing?', options: ['Nothing, the path pop is enough', 'Later branches think elements are still taken, so many permutations are never generated', 'Infinite recursion', 'Duplicates appear'], answer: 1, explain: 'The flag must mirror "element is in the path". Leaving it true blocks that element in all later siblings and cousins, producing too few results.' },
      { q: 'What is the time complexity of generating all permutations of n distinct items and storing them?', options: ['O(n * n!)', 'O(n!)', 'O(2^n)', 'O(n^2)'], answer: 0, explain: 'n! permutations, each copied in O(n) into the result.' },
      { q: 'How many DISTINCT permutations does <code>[1, 1, 2, 2]</code> have?', options: ['24', '12', '6', '4'], answer: 2, explain: '4! / (2! * 2!) = 24 / 4 = 6: divide by the factorial of each value\'s multiplicity.' },
      { q: 'In permutations-with-duplicates, which condition skips a repeated value correctly (nums sorted)?', options: ['j &gt; 0 and nums[j] == nums[j-1] and not used[j-1]', 'j &gt; start and nums[j] == nums[j-1]', 'used[j] and nums[j] == nums[j-1]', 'nums[j] == nums[0]'], answer: 0, explain: 'We only allow the later copy of a value once its earlier twin is already in the path, forcing copies to be used left to right.' },
      { q: 'The swap-based permutation algorithm performs which un-choose step?', options: ['Pop from path', 'Reset used[]', 'Sort the array', 'Swap nums[i] and nums[j] back after recursing'], answer: 3, explain: 'The array itself is the path; swapping back restores the original order before trying the next j.' },
      { q: 'Which problem needs combinations rather than permutations?', options: ['All seatings of 5 people in a row', 'All anagrams of "listen"', 'All orders to visit 6 cities', 'All 3-person committees from 8 people'], answer: 3, explain: 'A committee has no order, so {A,B,C} = {C,B,A}. Using permutations would count each committee 3! = 6 times.' },
    ],

    problems: [
      { title: 'Permutations', url: 'https://leetcode.com/problems/permutations/', difficulty: 'Medium', note: 'The template: used[] or swap.' },
      { title: 'Permutations II', url: 'https://leetcode.com/problems/permutations-ii/', difficulty: 'Medium', note: 'Sort + skip when nums[j]==nums[j-1] and not used[j-1].' },
      { title: 'Next Permutation', url: 'https://leetcode.com/problems/next-permutation/', difficulty: 'Medium', note: 'No recursion: find the pivot from the right, swap, reverse the suffix.' },
      { title: 'Permutation Sequence', url: 'https://leetcode.com/problems/permutation-sequence/', difficulty: 'Hard', note: 'Build the k-th permutation directly with factorials.' },
      { title: 'Letter Tile Possibilities', url: 'https://leetcode.com/problems/letter-tile-possibilities/', difficulty: 'Medium', note: 'Frequency-count backtracking over repeated letters.' },
      { title: 'Permutation in String', url: 'https://leetcode.com/problems/permutation-in-string/', difficulty: 'Medium', note: 'Trick question: do not generate permutations, use a sliding window.' },
    ],
  });

  // ======================================================================
  // Shared generator for Combination Sum (reuse = true) and Combination Sum II (reuse = false).
  function* combRun(cand, target, reuse) {
    if (cand.length < 1 || cand.length > 8) throw new Error('Use 1 to 8 candidates.');
    if (cand.some((x) => x < 1 || !Number.isInteger(x))) throw new Error('Candidates must be positive integers.');
    if (!(target >= 1 && target <= 15 && Number.isInteger(target))) throw new Error('Target must be an integer from 1 to 15.');
    const a = cand.slice().sort((x, y) => x - y);
    const n = a.length;
    const L = (k) => (reuse ? k - 1 : k);  // Combination Sum I has no duplicate-skip line, so lines shift up by one
    const tr = makeTree();
    const st = {}, notes = {};
    const path = [], res = [];
    let id = 0;
    const views = (jj, start) => [
      tr.view(st, {}, notes, 'Recursion tree (node = remaining sum)'),
      { kind: 'array', label: 'sorted candidates', items: a, states: jj === undefined ? {} : { [jj]: 'current' }, pointers: start === undefined ? {} : { start } },
      listView('path', path), listView('combinations found', res.map(fmt)),
    ];
    function* dfs(start, remain, parent, note) {
      if (id > 60) throw new Error('This input makes a tree that is too large to animate. Try a larger smallest candidate or a smaller target.');
      const my = 'n' + id++;
      tr.add(my, 'r=' + remain, parent);
      notes[my] = (note ? note + ' ' : '') + fmt(path);
      st[my] = 'current';
      if (remain === 0) {
        res.push(path.slice());
        st[my] = 'found';
        yield { line: [5, 6], msg: `Nothing left: ${fmt(path)} adds up to ${target}. Save a copy.`, vars: { start, remain, path: fmt(path), found: res.length }, views: views(undefined, start) };
        return;
      }
      yield { line: 4, msg: `${remain} left to reach. Try numbers from index ${start} onward. Path ${fmt(path)}.`, vars: { start, remain, path: fmt(path) }, views: views(undefined, start) };
      for (let j = start; j < n; j++) {
        if (a[j] > remain) {
          yield { line: 8, msg: `${a[j]} is bigger than the ${remain} left, and so is every later number. <b>Prune</b>: stop this loop.`, vars: { start, j, remain }, views: views(j, start) };
          st[my] = 'dim';
          break;
        }
        if (!reuse && j > start && a[j] === a[j - 1]) {
          yield { line: 9, msg: `${a[j]} was already tried at this step: skip it.`, vars: { start, j, remain }, views: views(j, start) };
          continue;
        }
        path.push(a[j]);
        st[my] = 'visited';
        yield { line: L(10), msg: `<b>Choose</b> ${a[j]}. Path ${fmt(path)}, remain becomes ${remain - a[j]}.`, vars: { start, j, remain, path: fmt(path) }, views: views(j, start) };
        yield* dfs(reuse ? j : j + 1, remain - a[j], my, '+' + a[j]);
        path.pop();
        if (st[my] !== 'dim') st[my] = 'current';
        yield { line: L(12), msg: `<b>Un-choose</b> ${a[j]}. Path back to ${fmt(path)}.`, vars: { start, j, remain, path: fmt(path) }, views: views(j, start) };
      }
      if (st[my] === 'current' || st[my] === 'visited') st[my] = 'done';
    }
    yield { line: [2, 3], msg: `Sorted candidates ${fmt(a)}; target ${target}. Sorting enables the early <code>break</code>${reuse ? '' : ' and the duplicate skip'}.`, vars: { target }, views: [{ kind: 'array', label: 'sorted candidates', items: a }] };
    yield* dfs(0, target, null, '');
    yield { line: 6, msg: res.length ? `Done: ${res.length} combination(s): ${res.map(fmt).join(' ')}` : 'Done: no combination reaches the target.', vars: { found: res.length }, views: views() };
  }

  DSA.topic({
    id: 'combination-sum',
    title: 'Combination Sum',
    level: 'intermediate',
    minutes: 50,
    summary: 'Find all combinations that add to a target: loop from a start index, reuse or advance, and prune when the sum overshoots.',
    tags: ['backtracking', 'combinations', 'pruning', 'sorting'],
    prereqs: ['subsets', 'permutations'],

    glance: {
      idea: `Pick numbers one by one from a <b>sorted</b> list, tracking how much of the target is <b>left</b>. Save the path when the left-over is 0; stop a branch when a number is too big.`,
      analogy: `making exact change: add coins one at a time and stop adding the moment the total overshoots.`,
      steps: [
        `Sort the candidates. Keep <code>path</code> and <code>remain</code> (target minus the sum so far).`,
        `If <code>remain == 0</code>: save a copy of path and return.`,
        `Loop <code>j</code> from <code>start</code>. If <code>cand[j] &gt; remain</code>, <b>break</b> (all later ones are bigger too).`,
        `<b>Choose</b> <code>cand[j]</code>, recurse with <code>remain - cand[j]</code>, then <b>un-choose</b>.`,
        `Recurse from <code>j</code> if a number may be reused, or from <code>j+1</code> if each is used once (and skip equal neighbours).`,
      ],
      when: [
        `"Find all combinations that sum to target".`,
        `Order does not matter: [2,3] and [3,2] count once.`,
        `A number may be reused (start at <code>j</code>) or used once (start at <code>j+1</code>).`,
      ],
      gotchas: [
        `Reuse needs <code>dfs(j, ...)</code>; once-only needs <code>dfs(j+1, ...)</code>.`,
        `Without sorting you cannot <code>break</code> early and duplicates are hard to skip.`,
        `Duplicate skip: <code>j &gt; start</code>, not <code>j &gt; 0</code>.`,
        `Counting ways (not listing them) is a DP problem, not this.`,
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Find every group of numbers that adds up to a target.</p><div class="eg">numbers: 2, 3, 6, 7    target: 7
answers: [7]  [2,2,3]</div><p>Here a number may be used again and again.</p>` },
      { title: 'Track what is left', html: `<p>Instead of adding up the path each time, keep <code>remain</code> = target minus the sum so far.</p><div class="eg">remain 7 → pick 2 → remain 5
remain 5 → pick 2 → remain 3
remain 3 → pick 3 → remain 0  ✓</div><p>Reaching exactly 0 means the path is an answer.</p>` },
      { title: 'Stop early (prune)', html: `<p>If a number is bigger than <code>remain</code>, it cannot fit. Sort the numbers first, and every number after it is too big as well, so stop the loop.</p><div class="eg">remain 3, numbers 2 3 6 7
6 &gt; 3 → stop looking</div><p>Skipping hopeless branches is called <dfn title="Cutting off a branch that cannot lead to an answer">pruning</dfn>.</p>` },
      { title: 'Avoid repeats', html: `<p>[2,3] and [3,2] are the same group. Fix this by only looking <b>forward</b>: after picking <code>cand[j]</code>, the next pick starts at index <code>j</code> (reuse) or <code>j+1</code> (once only).</p><div class="eg">numbers: 2 3 6 7   (indexes 0 1 2 3)
picked 3 (index 1) → next picks: 3 6 7
2 is never offered again, so [3,2] never appears</div><p>Duplicate numbers in the input? Sort, then skip a value you already tried at this level.</p>` },
      { title: 'Cost', html: `<p>Hard to state exactly. The tree is as deep as target ÷ smallest number, and pruning cuts a lot.</p><div class="eg">target 30, smallest 2
→ up to 15 levels deep</div><p>Small targets and sorted pruning keep it fast.</p>` },
      { title: 'Remember it', html: `<p class="big">"Sort, pick forward, subtract, prune when too big."</p><p>Press <b>Play</b>. Each tree node shows <code>r</code>, the amount remaining.</p>` },
    ],

    lesson: [
      {
        h: 'The problem and the key modelling choice',
        html: `<p><b>Combination Sum:</b> given distinct positive integers <code>candidates</code> and a <code>target</code>, return every unique combination whose elements sum to <code>target</code>. The same number may be used <b>unlimited times</b>. Example: <code>candidates = [2,3,6,7], target = 7</code> gives <code>[2,2,3]</code> and <code>[7]</code>.</p>
        <p>Because <code>[2,3]</code> and <code>[3,2]</code> are the <i>same</i> combination, we must stop the search from generating both orderings. The standard trick is the one from Subsets II: pass a <b>start index</b> and only ever pick candidates at index <code>&ge; start</code>. Then every combination is built in non-decreasing index order and each is generated exactly once.</p>
        <p>This is the fundamental difference between the two families: <b>permutations</b> loop from 0 each time (order matters, so we need <code>used[]</code>); <b>combinations</b> loop from <code>start</code> (order does not matter).</p>`,
      },
      {
        h: 'Reuse = recurse with j, not j+1',
        html: `<p>The recursion is <code>dfs(start, remain)</code>. For each <code>j &ge; start</code> we choose <code>cand[j]</code> and recurse on <code>remain - cand[j]</code>. The only decision is the new start index:</p>
        <table><tr><th>Rule</th><th>Recurse with</th><th>Meaning</th></tr>
        <tr><td>Each number unlimited (Combination Sum I)</td><td><code>start = j</code></td><td>we may pick the same candidate again at the next level</td></tr>
        <tr><td>Each number once (Combination Sum II)</td><td><code>start = j + 1</code></td><td>move strictly forward</td></tr></table>
        <p>Termination: when <code>remain == 0</code> record a copy of the path. When <code>remain &lt; cand[j]</code> the candidate is too big and, if the array is <b>sorted</b>, so is everything after it: <code>break</code>. Since all numbers are positive, <code>remain</code> strictly decreases, so the recursion depth is at most <code>target / min(candidates)</code> and the search always terminates.</p>`,
      },
      {
        h: 'Worked example: [2, 3, 6, 7], target 7',
        html: `<table><tr><th>path</th><th>remain</th><th>next move</th></tr>
        <tr><td><code>[]</code></td><td>7</td><td>choose 2</td></tr>
        <tr><td><code>[2]</code></td><td>5</td><td>choose 2 (reuse)</td></tr>
        <tr><td><code>[2,2]</code></td><td>3</td><td>choose 2 &rarr; remain 1</td></tr>
        <tr><td><code>[2,2,2]</code></td><td>1</td><td>2 &gt; 1 so break: dead end, backtrack</td></tr>
        <tr><td><code>[2,2]</code></td><td>3</td><td>choose 3 &rarr; remain 0</td></tr>
        <tr><td><code>[2,2,3]</code></td><td>0</td><td><b>record</b></td></tr>
        <tr><td><code>[2]</code></td><td>5</td><td>choose 3 &rarr; <code>[2,3]</code> remain 2 (dead end: 3 &gt; 2, break), then 6 (&gt; 5, break)</td></tr>
        <tr><td><code>[]</code></td><td>7</td><td>choose 3, then 6, then 7 &rarr; <code>[7]</code></td></tr></table>
        <p>Why not <code>[3,2,2]</code>? After choosing 3 the start index is 1, so 2 (index 0) is never offered again. That is the "no reorderings" guarantee.</p>`,
      },
      {
        h: 'Pruning: the first real optimisation',
        html: `<p>Until now we enumerated the whole tree. Here we cut branches that <i>cannot</i> lead to an answer. Sorting the candidates lets us stop the loop at the first candidate that exceeds <code>remain</code> - all later ones are even larger. This turns many leaf visits into one comparison.</p>
        <p>The general lesson: <b>prune as early as possible, using a cheap test that proves "no solution below here"</b>. Typical bounds: running sum exceeds target (positive numbers), not enough elements left to fill the required size, a constraint already violated.</p>
        <p>Pruning does not change worst-case big-O, but it can reduce running time by orders of magnitude in practice. The bound on the number of nodes is roughly <code>O(n^(T/m))</code> where <code>T</code> is the target and <code>m</code> the smallest candidate: depth <code>T/m</code> with up to <code>n</code> branches per level.</p>`,
      },
      {
        h: 'Combination Sum II (each number once, with duplicates)',
        html: `<p>Now <code>candidates</code> may contain duplicates (<code>[10,1,2,7,6,1,5]</code>, target 8) and each element can be used at most once, but the answer must contain no duplicate combinations (<code>[1,2,5], [1,7], [1,1,6], [2,6]</code>).</p>
        <p>Combine the two ideas you already know: advance with <code>start = j + 1</code> (use each element once) and, after sorting, skip a value equal to its left neighbour <b>at the same level</b> (<code>j &gt; start and cand[j] == cand[j-1]</code>). The second visualizer tab animates this.</p>
        <div class="callout warn">The skip test is <code>j &gt; start</code>, not <code>j &gt; 0</code>. With <code>[1,1,6]</code> the second 1 is legitimately used at a <i>deeper</i> level (where it is index <code>start</code>), and must not be skipped.</div>`,
      },
      {
        h: 'Related patterns and interview recognition',
        html: `<ul>
        <li><b>Combination Sum III:</b> choose k numbers from 1..9 summing to n - fixed size plus target; prune on both.</li>
        <li><b>Combinations C(n,k):</b> same loop with only the size bound.</li>
        <li><b>Coin change (count ways / fewest coins):</b> looks identical to Combination Sum I but asks for a <i>number</i>. Listing all combos is exponential; counting is solved by DP in O(n * target). When the question says "how many" or "minimum", switch to DP; when it says "return all", backtrack.</li>
        <li><b>Target Sum, Partition Equal Subset Sum:</b> subset-sum flavours; backtracking works for tiny inputs and DP/memoisation for large ones.</li></ul>
        <p>Recognition: "combinations that sum to", "unique ways to pick", "without reordering", "numbers may be reused" - all point to start-index backtracking. Always ask: <i>may elements be reused? may the input contain duplicates? is the answer a list or a count?</i></p>`,
      },
    ],
    takeaways: [
      'Combinations (order irrelevant) loop from a <b>start</b> index; permutations loop from 0 with used[].',
      'Reuse allowed: recurse with <code>j</code>; each once: recurse with <code>j + 1</code>.',
      'Sort, then <code>break</code> when <code>cand[j] &gt; remain</code> - the first pruning technique.',
      'Duplicates in input: skip <code>j &gt; start and cand[j] == cand[j-1]</code>.',
      'If the problem asks only for a count or minimum, switch to DP.',
    ],

    pseudocode: [
      'procedure combinationSum(cand, target)',
      '  sort(cand);  result ← [];  path ← []',
      '  dfs(0, target)',
      'procedure dfs(start, remain)',
      '  if remain = 0 then',
      '    result.add(copy of path);  return',
      '  for j ← start to n-1',
      '    if cand[j] > remain then break          // prune: sorted, so all later are too big',
      '    path.push(cand[j])                      // choose',
      '    dfs(j, remain - cand[j])                // explore (j, not j+1: reuse allowed)',
      '    path.pop()                              // un-choose',
    ],

    code: {
      python: `
def combination_sum(cand, target):
    cand = sorted(cand)
    result, path = [], []

    def dfs(start, remain):
        if remain == 0:
            result.append(path[:])
            return
        for j in range(start, len(cand)):
            if cand[j] > remain:
                break                       # sorted: nothing later fits
            path.append(cand[j])            # choose
            dfs(j, remain - cand[j])        # j: same number may be reused
            path.pop()                      # un-choose

    dfs(0, target)
    return result

def combination_sum2(cand, target):
    cand = sorted(cand)
    result, path = [], []

    def dfs(start, remain):
        if remain == 0:
            result.append(path[:])
            return
        for j in range(start, len(cand)):
            if cand[j] > remain:
                break
            if j > start and cand[j] == cand[j - 1]:
                continue                    # duplicate at the same level
            path.append(cand[j])
            dfs(j + 1, remain - cand[j])    # j + 1: each element once
            path.pop()

    dfs(0, target)
    return result

print(combination_sum([2, 3, 6, 7], 7))      # [[2, 2, 3], [7]]
assert combination_sum([2, 3, 6, 7], 7) == [[2, 2, 3], [7]]
print(combination_sum2([10, 1, 2, 7, 6, 1, 5], 8))
assert combination_sum2([10, 1, 2, 7, 6, 1, 5], 8) == [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]
`,
      java: `
import java.util.*;

class CombinationSum {
    static void dfs(int[] cand, int start, int remain, List<Integer> path, List<List<Integer>> res) {
        if (remain == 0) {
            res.add(new ArrayList<>(path));
            return;
        }
        for (int j = start; j < cand.length; j++) {
            if (cand[j] > remain) break;                 // sorted: prune
            path.add(cand[j]);                           // choose
            dfs(cand, j, remain - cand[j], path, res);   // j: reuse allowed
            path.remove(path.size() - 1);                // un-choose
        }
    }

    static List<List<Integer>> combinationSum(int[] cand, int target) {
        Arrays.sort(cand);
        List<List<Integer>> res = new ArrayList<>();
        dfs(cand, 0, target, new ArrayList<>(), res);
        return res;
    }

    // Combination Sum II: each element once, duplicates in input
    static void dfs2(int[] cand, int start, int remain, List<Integer> path, List<List<Integer>> res) {
        if (remain == 0) { res.add(new ArrayList<>(path)); return; }
        for (int j = start; j < cand.length; j++) {
            if (cand[j] > remain) break;
            if (j > start && cand[j] == cand[j - 1]) continue;
            path.add(cand[j]);
            dfs2(cand, j + 1, remain - cand[j], path, res);
            path.remove(path.size() - 1);
        }
    }

    public static void main(String[] args) {
        System.out.println(combinationSum(new int[]{2, 3, 6, 7}, 7));
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

void dfs(vector<int>& cand, int start, int remain, vector<int>& path, vector<vector<int>>& res) {
    if (remain == 0) {
        res.push_back(path);
        return;
    }
    for (int j = start; j < (int)cand.size(); j++) {
        if (cand[j] > remain) break;                // sorted: prune
        path.push_back(cand[j]);                    // choose
        dfs(cand, j, remain - cand[j], path, res);  // j: reuse allowed
        path.pop_back();                            // un-choose
    }
}

// Combination Sum II: use j + 1 and skip duplicates at the same level
void dfs2(vector<int>& cand, int start, int remain, vector<int>& path, vector<vector<int>>& res) {
    if (remain == 0) { res.push_back(path); return; }
    for (int j = start; j < (int)cand.size(); j++) {
        if (cand[j] > remain) break;
        if (j > start && cand[j] == cand[j - 1]) continue;
        path.push_back(cand[j]);
        dfs2(cand, j + 1, remain - cand[j], path, res);
        path.pop_back();
    }
}

int main() {
    vector<int> cand = {2, 3, 6, 7}, path;
    sort(cand.begin(), cand.end());
    vector<vector<int>> res;
    dfs(cand, 0, 7, path, res);
    cout << res.size() << " combinations\\n";   // 2
}
`,
    },

    complexity: [
      { label: 'Time (worst)', time: 'O(n^(T/m))', space: 'O(T/m)', note: 'T = target, m = smallest candidate; depth T/m, up to n branches per level' },
      { label: 'Combination Sum II', time: 'O(2^n)', space: 'O(n)', note: 'each element used at most once, like subsets' },
      { label: 'Per answer', time: 'O(T/m)', space: 'O(T/m)', note: 'copying a combination of at most T/m numbers' },
    ],
    complexityNote: '<p>These are loose upper bounds; sorting plus the <code>break</code> prune makes real runtimes much smaller. Counting combinations (instead of listing them) is a DP problem solvable in O(n * T).</p>',

    viz: [
      {
        title: 'Combination Sum (reuse allowed)',
        legend: { current: 'step being explored now', visited: 'paused while its branches run', found: 'sums to target, saved', dim: 'pruned: next numbers too big', done: 'fully explored' },
        inputs: [
          { name: 'cand', label: 'Distinct candidates (max 8)', type: 'numbers', default: '2, 3, 6, 7' },
          { name: 'target', label: 'Target (1-15)', type: 'number', default: '7' },
        ],
        presets: [
          { label: '2,3,5 -> 8', values: { cand: '2, 3, 5', target: '8' } },
          { label: 'No answer', values: { cand: '4, 6', target: '7' } },
          { label: '2,3,6,7 -> 7', values: { cand: '2, 3, 6, 7', target: '7' } },
        ],
        random: () => ({ cand: util.randDistinct(util.randInt(2, 3), 2, 7).join(', '), target: String(util.randInt(5, 9)) }),
        run: function* ({ cand, target }) { yield* combRun(cand, target, true); },
      },
      {
        title: 'Combination Sum II (once, duplicates)',
        legend: { current: 'step being explored now', visited: 'paused while its branches run', found: 'sums to target, saved', dim: 'pruned: next numbers too big', done: 'fully explored' },
        inputs: [
          { name: 'cand', label: 'Candidates, duplicates allowed (max 8)', type: 'numbers', default: '10, 1, 2, 7, 6, 1, 5' },
          { name: 'target', label: 'Target (1-15)', type: 'number', default: '8' },
        ],
        presets: [
          { label: 'Classic', values: { cand: '10, 1, 2, 7, 6, 1, 5', target: '8' } },
          { label: 'All twos', values: { cand: '2, 2, 2, 2', target: '4' } },
        ],
        random: () => ({ cand: util.randArray(util.randInt(4, 6), 1, 5).join(', '), target: String(util.randInt(4, 8)) }),
        pseudocode: [
          'procedure combinationSum2(cand, target)',
          '  sort(cand);  result ← [];  path ← []',
          '  dfs(0, target)',
          'procedure dfs(start, remain)',
          '  if remain = 0 then',
          '    result.add(copy of path);  return',
          '  for j ← start to n-1',
          '    if cand[j] > remain then break          // prune',
          '    if j > start and cand[j] = cand[j-1] then continue   // duplicate at this level',
          '    path.push(cand[j])                      // choose',
          '    dfs(j + 1, remain - cand[j])            // explore (j + 1: each element once)',
          '    path.pop()                              // un-choose',
        ],
        run: function* ({ cand, target }) { yield* combRun(cand, target, false); },
      },
    ],

    quiz: [
      { q: 'For <code>candidates = [2, 3]</code>, <code>target = 6</code> (reuse allowed), which list is the complete answer?', options: ['[[2,2,2],[3,3]]', '[[3,3]]', '[[2,2,2],[3,3],[2,2,3]]', '[[2,2,2],[2,3,3]]'], answer: 0, explain: '2+2+2 = 6 and 3+3 = 6. A mix with a twos and b threes needs 2a+3b = 6, so (a,b) = (3,0) or (0,2) only. [2,2,3] sums to 7 and [2,3,3] to 8.' },
      { q: 'Why do we recurse with <code>j</code> (not <code>j + 1</code>) in Combination Sum I?', options: ['To avoid duplicates', 'To make the tree smaller', 'So the same candidate can be chosen again at the next level', 'Because the array is sorted'], answer: 2, explain: 'start = j keeps index j available, allowing unlimited reuse; j + 1 would make each candidate usable once.' },
      { q: 'Why does the loop use <code>break</code> rather than <code>continue</code> when <code>cand[j] &gt; remain</code>?', options: ['break is faster in all languages', 'continue would cause duplicates', 'There is no difference', 'Candidates are sorted ascending, so every later candidate is also too large'], answer: 3, explain: 'With sorted candidates, once one is too big all following ones are at least as big, so stopping the loop is safe and saves work.' },
      { q: 'Which technique stops <code>[2,3]</code> and <code>[3,2]</code> both being generated?', options: ['A visited set of results', 'Looping only over indexes &ge; start', 'Sorting the output', 'Using a stack'], answer: 1, explain: 'After choosing index j, only indexes &ge; j are allowed, so combinations are always built in index order and each appears once.' },
      { q: 'In Combination Sum II with sorted <code>[1,1,6]</code>, target 8, what does the skip rule <code>j &gt; start and cand[j] == cand[j-1]</code> do at the top level (start = 0)?', options: ['Skips index 1 (the second 1) at that level, but it can still be used deeper', 'Skips index 0', 'Skips both 1s', 'Skips 6'], answer: 0, explain: 'At start = 0, j = 1 is &gt; start and equals cand[0], so it is skipped as a first choice. Under the first 1 (start = 1) it is allowed, giving [1,1,6].' },
      { q: 'If a problem asks <i>how many</i> ways to make the target with coins (reuse allowed), what is the better approach than listing combinations?', options: ['Backtracking with a bigger stack', 'Binary search', 'Dynamic programming over the sum', 'Sorting only'], answer: 2, explain: 'Listing is exponential, but the count has overlapping subproblems (same remain, same start), so DP solves it in O(n * target).' },
      { q: 'What bounds the recursion depth in Combination Sum I with positive candidates?', options: ['n', '2^n', 'target * n', 'target / smallest candidate'], answer: 3, explain: 'Each level subtracts at least the smallest candidate m from remain, so there are at most T/m levels.' },
    ],

    problems: [
      { title: 'Combination Sum', url: 'https://leetcode.com/problems/combination-sum/', difficulty: 'Medium', note: 'Reuse allowed: recurse with j.' },
      { title: 'Combination Sum II', url: 'https://leetcode.com/problems/combination-sum-ii/', difficulty: 'Medium', note: 'Sort, j+1, and skip duplicates at the same level.' },
      { title: 'Combination Sum III', url: 'https://leetcode.com/problems/combination-sum-iii/', difficulty: 'Medium', note: 'k numbers from 1..9; prune on size and sum.' },
      { title: 'Combinations', url: 'https://leetcode.com/problems/combinations/', difficulty: 'Medium', note: 'Pure start-index loop with size k.' },
      { title: 'Coin Change II', url: 'https://leetcode.com/problems/coin-change-ii/', difficulty: 'Medium', note: 'Same shape but asks for a count, so use DP.' },
      { title: 'Target Sum', url: 'https://leetcode.com/problems/target-sum/', difficulty: 'Medium', note: 'Each number gets + or -; backtrack first, then memoise.' },
    ],
  });

  // ======================================================================
  DSA.topic({
    id: 'n-queens',
    title: 'N-Queens',
    level: 'intermediate',
    minutes: 55,
    summary: 'Place n queens row by row; keep sets of attacked columns and diagonals so conflicting squares are rejected in O(1), backtracking on dead ends.',
    tags: ['backtracking', 'constraint satisfaction', 'pruning', 'chessboard'],
    prereqs: ['permutations'],

    glance: {
      idea: `Place <b>one queen per row</b>. In each row try every column, skip squares attacked by earlier queens, and if a row has no safe square, <b>back up</b> and move the previous queen.`,
      analogy: `walking a maze: at a dead end you step back to the last junction and take a different turn.`,
      steps: [
        `Place queens row by row: <code>place(r)</code>. If <code>r == n</code>, save the board.`,
        `For each column <code>c</code> in row <code>r</code>, check it is safe using three sets.`,
        `Safe means: <code>c</code> not in <code>cols</code>, <code>r-c</code> not in <code>diag1</code>, <code>r+c</code> not in <code>diag2</code>.`,
        `<b>Choose</b>: add the three ids. <b>Explore</b>: <code>place(r+1)</code>. <b>Un-choose</b>: remove the three ids.`,
        `One queen per row is automatic, so only columns and diagonals need checking, in O(1).`,
      ],
      when: [
        `Place items on a board so none conflict: queens, Sudoku, graph colouring.`,
        `Constraints can be checked <i>while</i> building, so bad branches die early.`,
        `Small n (up to about 12) and you need all or one valid layout.`,
      ],
      gotchas: [
        `Cells on one "\\" diagonal share <code>r-c</code> (can be negative: offset by n-1 in an array); on one "/" diagonal they share <code>r+c</code>.`,
        `Forgetting to remove the ids when un-choosing.`,
        `Scanning the whole board each time to check safety is slow; use the sets.`,
        `n = 2 and n = 3 have no solution.`,
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Put n queens on an n × n board so none can capture another.</p><p>A queen attacks along its <b>row, column and both diagonals</b>.</p><div class="eg">4 × 4 board, 4 queens
. Q . .
. . . Q
Q . . .
. . Q .</div>` },
      { title: 'One queen per row', html: `<p>Two queens in the same row would attack each other. So every row holds exactly one queen, and the only question is: <b>which column?</b></p><p>We fill rows top to bottom and choose a column for each.</p>` },
      { title: 'Is a square safe?', html: `<p>Remember three things about earlier queens: their <b>columns</b>, and two diagonal ids.</p><div class="eg">square (r, c) is attacked if
 c is a used column
 r - c is a used "\\" id
 r + c is a used "/" id</div><p>Why? (0,0) (1,1) (2,2) all give r - c = 0: one "\\" diagonal. (0,2) (1,1) (2,0) all give r + c = 2: one "/" diagonal.</p>` },
      { title: 'Dead end? Back up', html: `<p>Sometimes a row has <b>no safe square</b>. That means an earlier queen was badly placed.</p><div class="eg">row 2: every square attacked
→ remove the row 1 queen
→ try its next column</div><p>Undoing a move and trying the next one is <b>backtracking</b>.</p>` },
      { title: 'Cost', html: `<p>Brute force tries n<sup>n</sup> placements. Rejecting attacked squares immediately cuts that enormously.</p><div class="eg">8 queens: 92 solutions
brute force: 16 million boards
backtracking: ~2,000 calls</div>` },
      { title: 'Remember it', html: `<p class="big">"Row by row: try a column, check 3 sets, recurse, undo."</p><p>Press <b>Play</b>. Green squares are safe, red are attacked.</p>` },
    ],

    lesson: [
      {
        h: 'The puzzle and the first big idea',
        html: `<p>Place <code>n</code> queens on an <code>n x n</code> chessboard so that no two attack each other: no two share a <b>row</b>, a <b>column</b> or a <b>diagonal</b>. For n = 4 there are 2 solutions, for n = 8 there are 92.</p>
        <p>Brute force chooses n squares out of n<sup>2</sup>: for n = 8 that is C(64, 8) = 4.4 billion placements. Two observations collapse the search:</p>
        <ol><li><b>Exactly one queen per row</b> (two in a row would attack; n queens on n rows forces one each). So the recursion goes row by row: <code>place(r)</code> decides <i>which column</i> the queen of row <code>r</code> uses. The row constraint is satisfied by construction.</li>
        <li><b>Prune immediately:</b> a square that is attacked by an earlier queen is never tried, so the subtree below it is never explored.</li></ol>
        <p>The search space is now at most n! (a permutation of columns), and with pruning it is far smaller: for n = 8 only about 2,057 recursive calls are made in total.</p>`,
      },
      {
        h: 'Checking attacks in O(1): column and diagonal ids',
        html: `<p>Instead of scanning the board for each candidate, number the lines that a queen at <code>(r, c)</code> occupies:</p>
        <table><tr><th>Line</th><th>identifier</th><th>why</th></tr>
        <tr><td>column</td><td><code>c</code></td><td>same column means same c</td></tr>
        <tr><td>"\\" diagonal (down-right)</td><td><code>r - c</code></td><td>moving down-right adds 1 to both r and c, so r - c is constant</td></tr>
        <tr><td>"/" anti-diagonal (down-left)</td><td><code>r + c</code></td><td>moving down-left adds 1 to r and subtracts 1 from c, so r + c is constant</td></tr></table>
        <p>Keep three sets <code>cols</code>, <code>diag1</code> (r - c), <code>diag2</code> (r + c). A square <code>(r, c)</code> is safe iff <code>c</code> is not in <code>cols</code>, <code>r-c</code> is not in <code>diag1</code> and <code>r+c</code> is not in <code>diag2</code>. Choosing adds the three ids; un-choosing removes them. (We never need a row set because we only place one queen per row.)</p>
        <p>For n = 4 the board squares have <code>r + c</code> from 0 to 6 and <code>r - c</code> from -3 to 3, so at most 2n - 1 = 7 diagonals of each kind - arrays of size 2n suffice (offset r - c by n - 1).</p>`,
      },
      {
        h: 'Worked trace for n = 4',
        html: `<table><tr><th>Row</th><th>Safe columns</th><th>Action</th></tr>
        <tr><td>0</td><td>0 1 2 3</td><td>place at col 0</td></tr>
        <tr><td>1</td><td>2 3 (0 same column, 1 diagonal)</td><td>place at col 2</td></tr>
        <tr><td>2</td><td>none: columns 0 and 2 are taken; col 1 shares an anti-diagonal with (1,2); col 3 shares a diagonal with (1,2)</td><td><b>dead end</b>, backtrack to row 1</td></tr>
        <tr><td>1</td><td>try next safe: col 3</td><td>place at col 3</td></tr>
        <tr><td>2</td><td>col 1</td><td>place at col 1</td></tr>
        <tr><td>3</td><td>none (col 2 is on the diagonal of (2,1))</td><td>dead end; back up through rows 2, 1, 0</td></tr>
        <tr><td>0</td><td>col 1</td><td>... eventually finds <code>[1,3,0,2]</code></td></tr></table>
        <p>The two solutions for n = 4 are <code>[1,3,0,2]</code> and <code>[2,0,3,1]</code> (column of the queen in each row; they are mirror images). The visualizer highlights safe squares of the current row in one colour and attacked squares in another, and shows the three sets, so you can follow each decision.</p>`,
      },
      {
        h: 'Correctness, un-choose and the stopping rule',
        html: `<p><b>Invariant:</b> when <code>place(r)</code> starts, rows <code>0..r-1</code> contain <code>r</code> mutually non-attacking queens and the three sets contain exactly their ids. A queen is added only if its ids are absent, so the invariant extends to <code>r+1</code>. Removing the ids on return restores it for the next candidate column.</p>
        <p>When <code>r == n</code> we hold n non-attacking queens: record the board (typically as a list of strings like <code>".Q.."</code>). If the question only asks for <i>one</i> solution or whether one exists, return <code>true</code> up the call chain to stop early; if it asks for the <i>count</i> (N-Queens II), just increment a counter instead of building boards.</p>
        <div class="callout warn">Typical bugs: forgetting to remove one of the three ids when un-choosing (the board becomes progressively "more attacked" and solutions vanish); using <code>r - c</code> as an array index without an offset (negative index); copying boards by reference.</div>`,
      },
      {
        h: 'Speed-ups and variants',
        html: `<ul>
        <li><b>Bitmasks:</b> store <code>cols</code>, <code>diag1</code>, <code>diag2</code> as integers; the free squares of a row are <code>~(cols | d1 | d2) &amp; full</code>. Shifting <code>d1</code> left and <code>d2</code> right as you descend moves the diagonals for free. This solves n = 14 in about a second and is the usual competitive-programming version.</li>
        <li><b>Symmetry:</b> solutions come in mirror pairs; only place row 0's queen in the left half and double the count (careful with odd n and the middle column).</li>
        <li><b>N-Queens II</b> (count only) - the same code without building boards.</li>
        <li><b>Sudoku solver:</b> the same idea with three constraint sets (row, column, box) and a cell-by-cell search; choose the most constrained cell first (a heuristic called MRV) for huge speedups.</li>
        <li><b>Other constraint puzzles:</b> graph colouring, knight's tour, exact cover. All follow "extend partial solution, check constraints in O(1), undo on failure".</li></ul>`,
      },
      {
        h: 'Cost and interview recognition',
        html: `<p>Worst case the search visits O(n!) partial boards, each placement taking O(1) with the sets, so time is <code>O(n!)</code> (the real number is much smaller because of pruning - for n = 8 about 2 thousand nodes versus 8! = 40 thousand leaves). Space is <code>O(n)</code> for the sets, the column array and recursion, plus the output (<code>O(n^2)</code> per board).</p>
        <p>Number of solutions: n = 1..9 give 1, 0, 0, 2, 10, 4, 40, 92, 352. Good to remember: there is no solution for n = 2 or 3.</p>
        <p>Recognise it when: "place items so that none conflict", "every row/column has exactly one", grid constraint problems with small n. The recipe: <b>choose the unit you iterate over (rows), pick the variable you branch on (column), find the O(1) conflict test, then choose / recurse / un-choose</b>.</p>`,
      },
    ],
    takeaways: [
      'One queen per row: recurse over rows, loop over columns - the row constraint is free.',
      'Conflict test in O(1): column <code>c</code>, diagonal <code>r-c</code>, anti-diagonal <code>r+c</code> sets.',
      'Choose adds all three ids; un-choose removes all three.',
      'Pruning shrinks the search from n! to a few thousand nodes for n = 8; solutions for n = 4 / 8: 2 / 92.',
      'Same pattern solves Sudoku and many constraint-satisfaction puzzles.',
    ],

    pseudocode: [
      'procedure solveNQueens(n)',
      '  cols, diag1, diag2 ← empty sets;  col[] ← array of size n;  result ← []',
      '  place(0)',
      'procedure place(r)',
      '  if r = n then record board(col);  return',
      '  for c ← 0 to n-1',
      '    if c in cols or (r-c) in diag1 or (r+c) in diag2 then continue   // attacked',
      '    col[r] ← c;  add c, r-c, r+c to the sets          // choose',
      '    place(r + 1)                                       // explore',
      '    remove c, r-c, r+c from the sets                   // un-choose',
    ],

    code: {
      python: `
def solve_n_queens(n):
    cols, diag1, diag2 = set(), set(), set()
    col = [0] * n                     # col[r] = column of the queen in row r
    result = []

    def place(r):
        if r == n:
            result.append(["." * c + "Q" + "." * (n - c - 1) for c in col])
            return
        for c in range(n):
            if c in cols or (r - c) in diag1 or (r + c) in diag2:
                continue              # attacked square
            col[r] = c
            cols.add(c); diag1.add(r - c); diag2.add(r + c)           # choose
            place(r + 1)                                              # explore
            cols.remove(c); diag1.remove(r - c); diag2.remove(r + c)  # un-choose

    place(0)
    return result

sol = solve_n_queens(4)
for board in sol:
    print("\\n".join(board)); print()
assert len(sol) == 2
assert [len(solve_n_queens(k)) for k in range(1, 9)] == [1, 0, 0, 2, 10, 4, 40, 92]
`,
      java: `
import java.util.*;

class NQueens {
    static List<List<String>> result = new ArrayList<>();
    static boolean[] cols, d1, d2;
    static int[] col;

    static void place(int r, int n) {
        if (r == n) {
            List<String> board = new ArrayList<>();
            for (int c : col) {
                char[] row = new char[n];
                Arrays.fill(row, '.');
                row[c] = 'Q';
                board.add(new String(row));
            }
            result.add(board);
            return;
        }
        for (int c = 0; c < n; c++) {
            if (cols[c] || d1[r - c + n - 1] || d2[r + c]) continue;   // attacked
            col[r] = c;
            cols[c] = d1[r - c + n - 1] = d2[r + c] = true;            // choose
            place(r + 1, n);                                           // explore
            cols[c] = d1[r - c + n - 1] = d2[r + c] = false;           // un-choose
        }
    }

    static List<List<String>> solveNQueens(int n) {
        result = new ArrayList<>();
        cols = new boolean[n];
        d1 = new boolean[2 * n];      // index r - c + n - 1
        d2 = new boolean[2 * n];      // index r + c
        col = new int[n];
        place(0, n);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(solveNQueens(4));
        System.out.println(solveNQueens(8).size());   // 92
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int n;
vector<bool> cols, d1, d2;
vector<int> col;
vector<vector<string>> result;

void place(int r) {
    if (r == n) {
        vector<string> board(n, string(n, '.'));
        for (int i = 0; i < n; i++) board[i][col[i]] = 'Q';
        result.push_back(board);
        return;
    }
    for (int c = 0; c < n; c++) {
        if (cols[c] || d1[r - c + n - 1] || d2[r + c]) continue;   // attacked
        col[r] = c;
        cols[c] = d1[r - c + n - 1] = d2[r + c] = true;            // choose
        place(r + 1);                                              // explore
        cols[c] = d1[r - c + n - 1] = d2[r + c] = false;           // un-choose
    }
}

int main() {
    n = 6;
    cols.assign(n, false); d1.assign(2 * n, false); d2.assign(2 * n, false); col.assign(n, 0);
    place(0);
    cout << result.size() << " solutions\\n";   // 4
}
`,
    },

    complexity: [
      { label: 'Time (worst)', time: 'O(n!)', space: 'O(n)', note: 'upper bound; pruning makes it far smaller (about 2 thousand nodes for n = 8)' },
      { label: 'Conflict test', time: 'O(1)', space: 'O(n)', note: 'three sets / boolean arrays of size about 2n' },
      { label: 'Output', time: 'O(n^2) per board', space: 'O(n^2 * S)', note: 'S = number of solutions (92 for n = 8)' },
    ],
    complexityNote: '<p>Without the O(1) sets, checking a square by scanning earlier rows costs O(n), making each node O(n). The ids <code>c</code>, <code>r-c</code>, <code>r+c</code> remove that factor.</p>',

    viz: [
      {
        title: 'N-Queens board',
        legend: { current: 'queen placed', found: 'queen in a complete solution', frontier: 'safe square in this row', error: 'attacked square' },
        inputs: [
          { name: 'n', label: 'Board size n (4-6)', type: 'number', default: '4' },
          { name: 'all', label: 'Find all solutions? (1 = all, 0 = stop at first)', type: 'number', default: '1' },
        ],
        presets: [
          { label: 'n = 4, all', values: { n: '4', all: '1' } },
          { label: 'n = 5, first', values: { n: '5', all: '0' } },
          { label: 'n = 6, first', values: { n: '6', all: '0' } },
          { label: 'n = 5, all (10)', values: { n: '5', all: '1' } },
        ],
        random: () => ({ n: String(util.randInt(4, 5)), all: String(util.randInt(0, 1)) }),
        run: function* ({ n, all }) {
          if (!Number.isInteger(n) || n < 4 || n > 6) throw new Error('Choose n between 4 and 6 (the animation gets very long beyond that).');
          const findAll = all !== 0;
          const col = new Array(n).fill(-1);
          const cols = new Set(), d1 = new Set(), d2 = new Set();
          const sols = [];
          let stop = false;
          const board = (rowSafe, r, solved) => {
            const cells = [], states = {};
            for (let i = 0; i < n; i++) {
              cells.push([]);
              for (let c = 0; c < n; c++) {
                cells[i].push(col[i] === c ? '♛' : '');
                if (col[i] === c) states[i + ',' + c] = solved ? 'found' : 'current';
              }
            }
            if (rowSafe) for (let c = 0; c < n; c++) if (col[r] !== c) states[r + ',' + c] = rowSafe[c] ? 'frontier' : 'error';
            return { kind: 'grid', label: 'Board (green = safe in this row, red = attacked)', cells, states, rowLabels: util.range(n).map(String), colLabels: util.range(n).map(String) };
          };
          const sets = () => ({ kind: 'text', html: `<b>cols</b> {${[...cols].sort((x, y) => x - y).join(', ')}}<br><b>r - c</b> {${[...d1].sort((x, y) => x - y).join(', ')}}<br><b>r + c</b> {${[...d2].sort((x, y) => x - y).join(', ')}}` });
          const found = () => listView('solutions (column of each row)', sols.map(fmt));
          const vars = (r, c) => Object.assign({ r }, c === undefined ? {} : { c }, { queens: fmt(col.filter((x) => x >= 0)), solutions: sols.length });
          function* place(r) {
            if (r === n) {
              sols.push(col.slice());
              yield { line: 5, msg: `r = n = ${n}: all ${n} queens are placed without conflicts. Solution #${sols.length}: columns ${fmt(col)}.`, vars: vars(r), views: [board(null, 0, true), sets(), found()] };
              if (!findAll) stop = true;
              return;
            }
            const safe = [];
            for (let c = 0; c < n; c++) safe.push(!(cols.has(c) || d1.has(r - c) || d2.has(r + c)));
            const k = safe.filter(Boolean).length;
            yield { line: [6, 7], msg: k ? `Row ${r}: safe columns are ${safe.map((s, c) => (s ? c : -1)).filter((c) => c >= 0).join(', ')}. Red squares are attacked by an earlier queen.` : `Row ${r}: <b>every</b> square is attacked - dead end. Backtrack and move the queen of row ${r - 1}.`, vars: vars(r), views: [board(safe, r, false), sets(), found()] };
            for (let c = 0; c < n; c++) {
              if (!safe[c]) continue;
              col[r] = c; cols.add(c); d1.add(r - c); d2.add(r + c);
              yield { line: 8, msg: `<b>Choose</b>: queen at (${r}, ${c}). Mark its column and two diagonals (${r - c}, ${r + c}) as taken.`, vars: vars(r, c), views: [board(null, 0, false), sets(), found()] };
              yield* place(r + 1);
              if (stop) return;
              cols.delete(c); d1.delete(r - c); d2.delete(r + c); col[r] = -1;
              yield { line: 10, msg: `<b>Un-choose</b>: remove the queen at (${r}, ${c}); try the next column in row ${r}.`, vars: vars(r, c), views: [board(null, 0, false), sets(), found()] };
            }
          }
          yield { line: [2, 3], msg: `Place ${n} queens, one per row. We decide the column of row 0 first.`, vars: { n }, views: [board(null, 0, false), sets(), found()] };
          yield* place(0);
          yield { line: 5, msg: sols.length ? (findAll ? `Search finished: ${sols.length} solution(s) for n = ${n}: ${sols.map(fmt).join(' ')}` : `Stopped at the first solution ${fmt(sols[0])}.`) : `No solution exists for n = ${n}.`, vars: { solutions: sols.length }, views: [board(null, 0, sols.length > 0 && !findAll), sets(), found()] };
        },
      },
    ],

    quiz: [
      { q: 'Why can the algorithm place exactly one queen per row and loop only over columns?', options: ['Two queens in the same row attack each other, and n queens need n rows, so each row has exactly one', 'Because queens cannot share a column', 'To make the code shorter only', 'Because diagonals are impossible otherwise'], answer: 0, explain: 'Same-row queens attack. With n queens and n rows, pigeonhole forces exactly one per row, so the row constraint is guaranteed by recursing row by row.' },
      { q: 'Which expression is constant along one "\\" diagonal (moving down-right)?', options: ['r + c', 'r - c', 'r * c', 'c only'], answer: 1, explain: 'Moving down-right increases both r and c by 1, so r - c does not change. (r + c is constant along the other diagonal.)' },
      { q: 'How many solutions does the 4-Queens puzzle have?', options: ['0', '1', '2', '4'], answer: 2, explain: 'The two solutions are [1,3,0,2] and [2,0,3,1] (column of the queen in each row), mirror images of each other.' },
      { q: 'What is the time cost of the "is this square attacked?" test using the three sets?', options: ['O(n)', 'O(n^2)', 'O(log n)', 'O(1)'], answer: 3, explain: 'Three hash-set / boolean-array lookups. Scanning earlier rows instead would take O(n).' },
      { q: 'What goes wrong if you forget to remove <code>r + c</code> from the anti-diagonal set when un-choosing?', options: ['Nothing; sets are rebuilt each call', 'Duplicate solutions are produced', 'Stack overflow', 'Stale diagonals block squares forever, so valid solutions are missed'], answer: 3, explain: 'The set must mirror the queens currently on the board. A leftover id marks squares as attacked by a queen that is no longer there.' },
      { q: 'For n = 3, what does the algorithm return?', options: ['One solution', 'Two solutions', 'No solutions', 'It never terminates'], answer: 2, explain: 'There are no solutions for n = 2 and n = 3; the search simply exhausts every branch and returns an empty list.' },
      { q: 'Which statement about the complexity is most accurate for n = 8?', options: ['Worst-case bound O(n!), but pruning makes the real search only a couple of thousand nodes', 'Exactly 8! = 40,320 nodes are always visited', 'It is polynomial O(n^3)', 'It is O(2^n) exactly'], answer: 0, explain: 'Pruning discards attacked squares immediately, so only about 2,057 recursive calls occur for n = 8, though no polynomial bound is known.' },
    ],

    problems: [
      { title: 'N-Queens', url: 'https://leetcode.com/problems/n-queens/', difficulty: 'Hard', note: 'Return all boards; use the three sets.' },
      { title: 'N-Queens II', url: 'https://leetcode.com/problems/n-queens-ii/', difficulty: 'Hard', note: 'Count only; try the bitmask version.' },
      { title: 'Sudoku Solver', url: 'https://leetcode.com/problems/sudoku-solver/', difficulty: 'Hard', note: 'Row / column / box sets, return true on first solution.' },
      { title: 'Valid Sudoku', url: 'https://leetcode.com/problems/valid-sudoku/', difficulty: 'Medium', note: 'Warm-up for the constraint sets (no backtracking).' },
      { title: 'Word Search', url: 'https://leetcode.com/problems/word-search/', difficulty: 'Medium', note: 'Grid backtracking with a visited mark: the next topic.' },
      { title: 'N-Queens (GfG)', url: 'https://www.geeksforgeeks.org/problems/n-queen-problem0315/1', difficulty: 'Hard', note: 'Print all arrangements as column lists.' },
    ],
  });

  // ======================================================================
  DSA.topic({
    id: 'word-search',
    title: 'Word Search (Grid Backtracking)',
    level: 'intermediate',
    minutes: 50,
    summary: 'DFS through a letter grid, marking cells as visited on the way in and restoring them on the way out, to find a word as a path of adjacent cells.',
    tags: ['backtracking', 'grid', 'DFS', 'matrix', 'visited marking'],
    prereqs: ['matrix', 'recursion'],

    glance: {
      idea: `Start at a matching cell and walk to neighbours, matching the word letter by letter. <b>Mark</b> each cell used while it is on your path, and <b>restore</b> it when you back out.`,
      analogy: `leaving breadcrumbs in a maze so you never loop, and picking them up when you retreat so other routes can use those cells.`,
      steps: [
        `Try every cell as the start: <code>dfs(r, c, 0)</code>.`,
        `If <code>k == len(word)</code>: success, return true.`,
        `If outside the grid or <code>board[r][c] != word[k]</code>: return false.`,
        `<b>Choose</b>: save the letter, overwrite the cell with <code>#</code>.`,
        `<b>Explore</b> up, down, left, right with <code>k+1</code>; stop at the first true.`,
        `<b>Un-choose</b>: put the saved letter back, then return the result.`,
      ],
      when: [
        `Search for a path in a grid where a cell cannot be reused on the same path.`,
        `"Does the word exist", "find all paths", "longest path in a grid".`,
        `Contrast: "count islands" marks cells forever, with no restore.`,
      ],
      gotchas: [
        `Forgetting to restore the cell: later searches fail wrongly.`,
        `Checking bounds <i>after</i> reading <code>board[r][c]</code>.`,
        `Returning before restoring, when a path is found.`,
        `Worst case is about <code>cells × 3<sup>L</sup></code> for word length L.`,
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Is a word hidden in a grid of letters?</p><div class="eg">A B C E
S F C S
A D E E
word: "SEE"</div><p>You may move up, down, left or right, and each cell may be used <b>once</b> per word.</p>` },
      { title: 'Try every starting cell', html: `<p>The word could start anywhere. Check each cell: does it match the first letter?</p><div class="eg">want S → cells (1,0) and (1,3)
try each as a start</div><p>From a matching cell, move on to its four neighbours looking for the next letter.</p>` },
      { title: 'Mark the cell, then explore', html: `<p>To stop the path using a cell twice, overwrite it with <code>#</code> while you stand on it.</p><div class="eg">word SEE, start at S (1,3): mark it #
need E: below (2,3) is E ✓ mark #
need E: left (2,2) is E ✓ → word done</div>` },
      { title: 'Restore on the way back', html: `<p>If no neighbour works, put the original letter back and return false.</p><p>Why? Another path starting elsewhere may need that cell. This undo step is what makes it <dfn title="Try a choice, explore, undo it, try the next choice">backtracking</dfn>.</p>` },
      { title: 'Cost', html: `<p>Each step has at most 3 new directions (not back where you came from).</p><div class="eg">word length 10
≈ 3^10 = 59,000 paths per start</div><p>Wrong letters stop a branch immediately, so real runs are much faster.</p>` },
      { title: 'Remember it', html: `<p class="big">"Match, mark, explore four ways, restore."</p><p>Press <b>Play</b>. Blue cells are the current path; green means the word is found.</p>` },
    ],

    lesson: [
      {
        h: 'The problem and why plain DFS is not enough',
        html: `<p><b>Word Search:</b> given an <code>m x n</code> grid of letters and a word, decide whether the word can be spelled by a path of <b>horizontally or vertically adjacent</b> cells, where <b>no cell is used twice</b> in the same path. For the grid</p>
        <pre>A B C E
S F C S
A D E E</pre>
        <p><code>"ABCCED"</code> exists (A-B-C then down to C, down to E, left to D), <code>"SEE"</code> exists, but <code>"ABCB"</code> does not (it would need to reuse the B).</p>
        <p>In an ordinary graph DFS (flood fill, counting islands) a cell, once visited, stays visited forever - each cell is processed once and the whole thing is O(m*n). Here that is <b>wrong</b>: a cell that was a dead end for one path may be perfectly useful for a different path that arrives at it from another direction with a different prefix of the word. So visited marks must be <b>temporary</b>: set on entry, cleared on exit. That is backtracking, and it is the key difference between "can I reach it" (DFS, mark forever) and "does a simple path with this property exist" (backtracking, un-mark).</p>`,
      },
      {
        h: 'The recursive state: (r, c, k)',
        html: `<p>Define <code>dfs(r, c, k)</code> = "can I match <code>word[k..]</code> starting <i>exactly at</i> cell <code>(r,c)</code>, given the cells currently marked are already used?" The three cases, in this order:</p>
        <ol><li><b>Success:</b> <code>k == len(word)</code> - every letter is matched, return true.</li>
        <li><b>Fail:</b> <code>(r,c)</code> is outside the grid, or already used, or <code>board[r][c] != word[k]</code> - return false.</li>
        <li><b>Try:</b> mark the cell (<b>choose</b>), recurse into the four neighbours with <code>k+1</code> (<b>explore</b>), restore the cell (<b>un-choose</b>), return whether any neighbour succeeded.</li></ol>
        <p>The outer loop calls <code>dfs(r, c, 0)</code> for every cell as a possible start. Marking trick: overwrite <code>board[r][c]</code> with a sentinel such as <code>'#'</code> and save the original in a local variable - then the "already used" check and the "wrong letter" check collapse into one comparison, because <code>'#'</code> never equals a letter. No separate <code>visited</code> matrix is needed.</p>`,
      },
      {
        h: 'Worked trace: "SEE" on the 3x4 grid',
        html: `<table><tr><th>call</th><th>cell</th><th>letter vs word[k]</th><th>result</th></tr>
        <tr><td>start (0,0)</td><td>A</td><td>A vs S</td><td>mismatch, false; starts (0,1), (0,2), (0,3), too, are not S</td></tr>
        <tr><td>start (1,0), k=0</td><td>S</td><td>S vs S</td><td>match: mark; neighbours (2,0) A, (0,0) A, (1,1) F all mismatch for 'E'</td></tr>
        <tr><td>(1,0)</td><td>S</td><td>-</td><td><b>un-mark</b>, return false</td></tr>
        <tr><td>start (1,3), k=0</td><td>S</td><td>S vs S</td><td>match: mark, try down first</td></tr>
        <tr><td>(2,3), k=1</td><td>E</td><td>E vs E</td><td>match: mark; up is (1,3) = # (used), left is (2,2)</td></tr>
        <tr><td>(2,2), k=2</td><td>E</td><td>E vs E</td><td>match: mark; recurse with k = 3</td></tr>
        <tr><td>k = 3 = len</td><td>-</td><td>-</td><td><b>true</b>, unwinds to the top: path S(1,3), E(2,3), E(2,2)</td></tr></table>
        <p>The visualizer colours cells on the current path, shows mismatches in red, and highlights the matched prefix of the word. Try "ABCB" to watch the failure: every attempt dies at the fourth letter because the only B is already on the path, and each dead end un-marks its cell.</p>`,
      },
      {
        h: 'Correctness, edge cases and common bugs',
        html: `<p><b>Invariant:</b> while a call to <code>dfs</code> is active, exactly the cells on the current path from the start to the cell are marked, and they spell <code>word[0..k-1]</code>. Un-choose restores the cell to its original letter, so when the call returns the board is identical to its state on entry.</p>
        <ul><li><b>Forgetting to restore</b> the cell (<code>board[r][c] = saved</code>) corrupts the grid for all later starting cells - answers go false for words that exist.</li>
        <li><b>Restoring on the success path:</b> if you <code>return true</code> before restoring, the board stays corrupted. Harmless for a one-shot query, but a bug if the board is reused (Word Search II, multiple queries). Best practice: restore before returning, in a single exit.</li>
        <li><b>Check order:</b> test <code>k == len</code> <i>before</i> the bounds check, else a word that ends on an edge cell is rejected.</li>
        <li>A single-letter word, a word longer than <code>m*n</code> (impossible - return false immediately), and grids with repeated letters (the hard cases).</li>
        <li>Deep recursion is bounded by the word length (&le; 15 in typical constraints), so stack overflow is not a concern.</li></ul>`,
      },
      {
        h: 'Pruning and the harder variant',
        html: `<p>Worst case is a grid of the same letter and a word that almost matches (e.g. all A's with word "AAAAAB"): the search explores every self-avoiding path, about <code>O(m*n * 3<sup>L</sup>)</code> - from each start there are 4 directions for the first step but at most 3 afterwards (not back to where you came from). Cheap prunes:</p>
        <ul><li><b>Letter counts:</b> if the grid does not contain enough of each letter of the word, return false at once.</li>
        <li><b>Reverse the word</b> if its last letter is rarer in the grid than its first - fewer starting cells.</li>
        <li>Stop at the first success (return true propagates up immediately).</li></ul>
        <p><b>Word Search II</b> (find many words in one grid) is solved by building a <b>Trie</b> of the words and walking the trie while doing the same DFS: one search serves all words that share a prefix. After you finish the Tries chapter this is the classic combination problem.</p>
        <p>The same template (mark, explore 4 directions, restore) also solves: <i>Path with maximum gold</i>, <i>Unique paths III</i>, <i>Rat in a maze (all paths)</i>, <i>Knight's tour</i> and <i>Longest increasing path</i> (that one adds memoisation because it has overlapping subproblems and no un-mark is needed).</p>`,
      },
      {
        h: 'Spotting it in interviews',
        html: `<p>Trigger phrases: "path in a grid", "cells may not be reused", "adjacent cells", "spell / form the word", "all paths from A to B without revisiting". Contrast:</p>
        <table><tr><th>Question</th><th>Technique</th></tr>
        <tr><td>Is B reachable from A? Count regions?</td><td>DFS/BFS, visited marked <b>forever</b></td></tr>
        <tr><td>Shortest path?</td><td>BFS</td></tr>
        <tr><td>Does a simple path with a given label sequence exist? List all simple paths?</td><td>Backtracking, visited <b>un-marked</b> on return</td></tr>
        <tr><td>Count paths / best path with overlapping state</td><td>DP / memoised DFS</td></tr></table>`,
      },
    ],
    takeaways: [
      'Visited marks are <b>temporary</b> in path problems: mark on entry, restore on exit.',
      'State is (r, c, k): cell and index of the next letter to match. Check <code>k == len</code> first.',
      'Overwrite the cell with a sentinel (<code>#</code>) to merge the "used" and "wrong letter" checks.',
      'Worst case about O(m*n * 3^L); prune with letter counts, stop at the first success.',
      'Many words at once: build a Trie and run the same DFS (Word Search II).',
    ],

    pseudocode: [
      'procedure exist(board, word)',
      '  for each cell (r, c)',
      '    if dfs(r, c, 0) then return true',
      '  return false',
      'procedure dfs(r, c, k)',
      '  if k = len(word) then return true',
      '  if outside grid or board[r][c] ≠ word[k] then return false',
      '  saved ← board[r][c];  board[r][c] ← "#"        // choose: mark as used',
      '  for each neighbour (nr, nc) in up, down, left, right',
      '    if dfs(nr, nc, k + 1) then found ← true; break    // explore',
      '  board[r][c] ← saved                             // un-choose',
      '  return found',
    ],

    code: {
      python: `
def exist(board, word):
    rows, cols = len(board), len(board[0])
    if len(word) > rows * cols:
        return False

    def dfs(r, c, k):
        if k == len(word):
            return True
        if not (0 <= r < rows and 0 <= c < cols) or board[r][c] != word[k]:
            return False
        saved = board[r][c]
        board[r][c] = '#'                     # choose: mark as used
        found = (dfs(r + 1, c, k + 1) or dfs(r - 1, c, k + 1) or
                 dfs(r, c + 1, k + 1) or dfs(r, c - 1, k + 1))   # explore
        board[r][c] = saved                   # un-choose (always restore)
        return found

    return any(dfs(r, c, 0) for r in range(rows) for c in range(cols))

grid = [list("ABCE"), list("SFCS"), list("ADEE")]
print(exist(grid, "ABCCED"), exist(grid, "SEE"), exist(grid, "ABCB"))   # True True False
assert exist(grid, "ABCCED") and exist(grid, "SEE") and not exist(grid, "ABCB")
assert grid == [list("ABCE"), list("SFCS"), list("ADEE")]               # board restored
`,
      java: `
class WordSearch {
    static boolean exist(char[][] board, String word) {
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }

    static boolean dfs(char[][] b, String w, int r, int c, int k) {
        if (k == w.length()) return true;
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(k)) return false;
        char saved = b[r][c];
        b[r][c] = '#';                                  // choose
        boolean found = dfs(b, w, r + 1, c, k + 1) || dfs(b, w, r - 1, c, k + 1)
                     || dfs(b, w, r, c + 1, k + 1) || dfs(b, w, r, c - 1, k + 1);   // explore
        b[r][c] = saved;                                // un-choose
        return found;
    }

    public static void main(String[] args) {
        char[][] g = { "ABCE".toCharArray(), "SFCS".toCharArray(), "ADEE".toCharArray() };
        System.out.println(exist(g, "ABCCED") + " " + exist(g, "SEE") + " " + exist(g, "ABCB"));
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

bool dfs(vector<vector<char>>& b, const string& w, int r, int c, int k) {
    if (k == (int)w.size()) return true;
    if (r < 0 || c < 0 || r >= (int)b.size() || c >= (int)b[0].size() || b[r][c] != w[k]) return false;
    char saved = b[r][c];
    b[r][c] = '#';                                      // choose
    bool found = dfs(b, w, r + 1, c, k + 1) || dfs(b, w, r - 1, c, k + 1)
              || dfs(b, w, r, c + 1, k + 1) || dfs(b, w, r, c - 1, k + 1);   // explore
    b[r][c] = saved;                                    // un-choose
    return found;
}

bool exist(vector<vector<char>>& b, const string& w) {
    for (int r = 0; r < (int)b.size(); r++)
        for (int c = 0; c < (int)b[0].size(); c++)
            if (dfs(b, w, r, c, 0)) return true;
    return false;
}

int main() {
    vector<vector<char>> g = {{'A','B','C','E'}, {'S','F','C','S'}, {'A','D','E','E'}};
    cout << exist(g, "ABCCED") << exist(g, "SEE") << exist(g, "ABCB") << "\\n";   // 110
}
`,
    },

    complexity: [
      { label: 'Time (worst)', time: 'O(m * n * 3^L)', space: 'O(L)', note: 'L = word length; from each start, 4 choices then at most 3 per step' },
      { label: 'Space', time: '-', space: 'O(L)', note: 'recursion depth = word length; marking is done in place, no visited matrix' },
      { label: 'Typical', time: 'far less', space: 'O(L)', note: 'a letter mismatch prunes a branch immediately' },
    ],
    complexityNote: '<p>Without the in-place mark you would use an <code>m x n</code> boolean matrix, costing O(m*n) space. The pruning rules (letter-count check, trying the rarer end first) do not change the worst case but help a lot on adversarial grids.</p>',

    viz: [
      {
        title: 'Word Search on a grid',
        legend: { path: 'cell on the current path', current: 'newest matched cell, or letter wanted', found: 'word found along this path', error: 'dead end: used or wrong letter', done: 'letter already matched' },
        inputs: [
          { name: 'grid', label: 'Grid rows (comma or newline separated, max 4 x 5)', type: 'text', default: 'ABCE, SFCS, ADEE' },
          { name: 'word', label: 'Word (max 8 letters)', type: 'string', default: 'ABCCED' },
        ],
        presets: [
          { label: 'ABCCED (found)', values: { grid: 'ABCE, SFCS, ADEE', word: 'ABCCED' } },
          { label: 'SEE (found)', values: { grid: 'ABCE, SFCS, ADEE', word: 'SEE' } },
          { label: 'ABCB (not found)', values: { grid: 'ABCE, SFCS, ADEE', word: 'ABCB' } },
          { label: 'Winding path', values: { grid: 'AAA, ABA', word: 'AAAAB' } },
        ],
        random: () => {
          const L = 'ABC';
          const rows = util.randInt(2, 3), cols = util.randInt(3, 4);
          const g = [];
          for (let r = 0; r < rows; r++) { let s = ''; for (let c = 0; c < cols; c++) s += L[util.randInt(0, 2)]; g.push(s); }
          let w = '';
          for (let i = 0, m = util.randInt(3, 5); i < m; i++) w += L[util.randInt(0, 2)];
          return { grid: g.join(', '), word: w };
        },
        run: function* ({ grid, word }) {
          const rowsRaw = String(grid).split(/[\n,;]+/).map((s) => s.trim().toUpperCase().replace(/\s+/g, '')).filter(Boolean);
          const W = String(word).trim().toUpperCase();
          if (!rowsRaw.length || rowsRaw.length > 4) throw new Error('Use 1 to 4 grid rows.');
          const cols = rowsRaw[0].length;
          if (cols < 1 || cols > 5 || rowsRaw.some((s) => s.length !== cols)) throw new Error('All rows must have the same length (1 to 5 letters).');
          if (W.length < 1 || W.length > 8) throw new Error('Word must have 1 to 8 letters.');
          const rows = rowsRaw.length;
          const b = rowsRaw.map((s) => s.split(''));
          const orig = rowsRaw.map((s) => s.split(''));
          const path = [];
          let count = 0;
          const ABORT = { abort: true };
          const tick = () => { if (++count > 380) throw ABORT; };
          const view = (extra, solved) => {
            const states = {};
            path.forEach(([r, c], i) => { states[r + ',' + c] = solved ? 'found' : (i === path.length - 1 ? 'current' : 'path'); });
            Object.assign(states, extra || {});
            return { kind: 'grid', label: 'Board (blue = cells on the current path)', cells: orig.map((row) => row.slice()), states, rowLabels: util.range(rows).map(String), colLabels: util.range(cols).map(String) };
          };
          const wordView = (k) => {
            const states = {};
            for (let i = 0; i < Math.min(k, W.length); i++) states[i] = 'done';
            if (k < W.length) states[k] = 'current';
            return { kind: 'array', label: 'word (green = matched prefix)', items: W.split(''), states };
          };
          const dirs = [[1, 0, 'down'], [-1, 0, 'up'], [0, 1, 'right'], [0, -1, 'left']];
          function* dfs(r, c, k) {
            if (k === W.length) {
              tick();
              yield { line: 6, msg: `k = ${k} = len(word): all ${W.length} letters matched. Return <b>true</b> and unwind - the path is the answer.`, vars: { r, c, k }, views: [view(null, true), wordView(k)] };
              return true;
            }
            if (r < 0 || c < 0 || r >= rows || c >= cols) return false;
            if (b[r][c] === '#') {
              tick();
              yield { line: 7, msg: `(${r},${c}) is already on the path (marked #). Cannot reuse it: dead end.`, vars: { r, c, k }, views: [view({ [r + ',' + c]: 'error' }), wordView(k)] };
              return false;
            }
            if (b[r][c] !== W[k]) {
              tick();
              yield { line: 7, msg: `(${r},${c}) holds '${b[r][c]}' but we need '${W[k]}'. Wrong letter: dead end.`, vars: { r, c, k }, views: [view({ [r + ',' + c]: 'error' }), wordView(k)] };
              return false;
            }
            const saved = b[r][c];
            b[r][c] = '#';
            path.push([r, c]);
            tick();
            yield { line: 8, msg: `'${saved}' matches. <b>Choose</b>: mark (${r},${c}) as used, then look at its neighbours${k + 1 < W.length ? ' for \'' + W[k + 1] + '\'' : ': the word is complete'}.`, vars: { r, c, k }, views: [view(), wordView(k + 1)] };
            let found = false;
            for (const [dr, dc] of dirs) {
              found = yield* dfs(r + dr, c + dc, k + 1);
              if (found) break;
            }
            if (!found) {
              b[r][c] = saved;
              path.pop();
              tick();
              yield { line: [11, 12], msg: `No neighbour of (${r},${c}) fits. <b>Un-choose</b>: put '${saved}' back and step back.`, vars: { r, c, k }, views: [view(), wordView(k)] };
            } else {
              b[r][c] = saved;   // restore before returning true so the board is never left corrupted
            }
            return found;
          }
          let ok = false;
          try {
            outer: for (let r = 0; r < rows; r++) {
              for (let c = 0; c < cols; c++) {
                tick();
                yield { line: [2, 3], msg: `Try starting the word at (${r},${c}) = '${orig[r][c]}'.`, vars: { r, c }, views: [view(), wordView(0)] };
                ok = yield* dfs(r, c, 0);
                if (ok) break outer;
              }
            }
          } catch (e) {
            if (e !== ABORT) throw e;
            yield { line: 3, msg: 'Too many steps to animate. Real code would keep going; try a smaller grid or word.', vars: {}, views: [view(), wordView(0)] };
            return;
          }
          if (ok) yield { line: 3, msg: `Found "${DSA.esc(W)}": the highlighted path spells it. Answer = <b>true</b>.`, vars: { answer: true }, views: [view(null, true), wordView(W.length)] };
          else yield { line: 4, msg: `Every start cell failed: "${DSA.esc(W)}" is not in the grid. Answer = <b>false</b>.`, vars: { answer: false }, views: [view(), wordView(0)] };
        },
      },
    ],

    quiz: [
      { q: 'Why must Word Search un-mark a cell when its DFS call returns, unlike flood fill / counting islands?', options: ['A cell that failed for one path may be part of a valid path with a different prefix', 'To save memory', 'Because the grid is sorted', 'To avoid stack overflow'], answer: 0, explain: 'We are searching for one simple path with a given letter sequence. Cells are only "used" while on the current path; once we leave, other paths may need them.' },
      { q: 'Which check must come first in <code>dfs(r, c, k)</code>?', options: ['Bounds check', 'Visited check', 'board[r][c] != word[k]', 'k == len(word)'], answer: 3, explain: 'If k == len(word) all letters are matched; testing bounds first would wrongly reject a path whose last step has already finished the word.' },
      { q: 'What is the worst-case time of Word Search for an m x n board and word length L?', options: ['O(m*n)', 'O(L)', 'O(m * n * 3^L) (loosely 4^L)', 'O(m * n * L)'], answer: 2, explain: 'Each of the m*n starts can branch up to 4 ways at the first step and then at most 3 ways (not back into the cell just left) for the remaining L-1 steps.' },
      { q: 'Why is overwriting the cell with <code>#</code> convenient?', options: ['It speeds up string comparison', 'It acts as a visited flag and never equals a letter, so one comparison rejects both used and wrong cells', 'It sorts the board', 'It allows diagonal moves'], answer: 1, explain: 'A cell marked # fails the board[r][c] == word[k] test automatically, so no separate visited matrix is required.' },
      { q: 'In the grid ABCE / SFCS / ADEE, does "ABCB" exist?', options: ['Yes', 'Yes, using a diagonal', 'No, it would need to reuse the single B cell', 'Only if starting at the bottom row'], answer: 2, explain: 'A-B-C uses the only B; the fourth letter B would need to be adjacent to the C again, but the only B is already on the path.' },
      { q: 'What bug appears if you forget <code>board[r][c] = saved</code> after the recursive calls?', options: ['Cells stay as # permanently, so later start cells and later branches see a corrupted grid', 'Nothing if the word is found', 'Infinite loop', 'Index out of bounds'], answer: 0, explain: 'Failed branches leave permanent # marks, which hide letters other paths need, producing false negatives.' },
      { q: 'Which approach finds many words in one grid efficiently (Word Search II)?', options: ['Run Word Search once per word with no changes, always', 'Build a Trie of the words and run the grid DFS while walking the Trie', 'Sort the grid', 'Use BFS from the first letter'], answer: 1, explain: 'The Trie lets one DFS check all words that share the current prefix, and a dead Trie branch prunes the DFS at once.' },
    ],

    problems: [
      { title: 'Word Search', url: 'https://leetcode.com/problems/word-search/', difficulty: 'Medium', note: 'The template: mark, 4 directions, restore.' },
      { title: 'Path with Maximum Gold', url: 'https://leetcode.com/problems/path-with-maximum-gold/', difficulty: 'Medium', note: 'Same mark/restore, maximise the collected sum.' },
      { title: 'Unique Paths III', url: 'https://leetcode.com/problems/unique-paths-iii/', difficulty: 'Hard', note: 'Count paths visiting every empty cell exactly once.' },
      { title: 'Word Search II', url: 'https://leetcode.com/problems/word-search-ii/', difficulty: 'Hard', note: 'Trie + grid DFS; prune empty Trie branches.' },
      { title: 'Number of Islands', url: 'https://leetcode.com/problems/number-of-islands/', difficulty: 'Medium', note: 'Contrast: visited marked forever, no un-mark.' },
      { title: 'Rat in a Maze Problem (GfG)', url: 'https://www.geeksforgeeks.org/problems/rat-in-a-maze-problem/1', difficulty: 'Medium', note: 'Find all paths with direction strings; un-mark on return.' },
    ],
  });

  // ======================================================================
  const KEYPAD = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
  const isPal = (s) => s === s.split('').reverse().join('');

  DSA.topic({
    id: 'backtracking-patterns',
    title: 'More Backtracking: Parentheses, Phone Letters, Palindrome Partitioning',
    level: 'intermediate',
    minutes: 60,
    summary: 'Three classic problems that all fit one template: generate valid parentheses, phone-keypad words, and palindrome splits.',
    tags: ['backtracking', 'strings', 'pruning', 'patterns', 'Catalan'],
    prereqs: ['subsets', 'combination-sum'],

    glance: {
      idea: `Every backtracking problem is the same loop: <b>choose, explore, un-choose</b>. Only the choices and the rule that <b>rejects</b> bad ones (pruning) change.`,
      analogy: `filling in a form: each field has allowed answers, and you stop the moment one breaks a rule, then erase it and try another.`,
      steps: [
        `If the state is a complete answer, save a copy and return.`,
        `List the choices available <i>now</i>.`,
        `Skip any choice that breaks a rule (<b>prune</b>).`,
        `<b>Choose</b> it (change the state), <b>explore</b> (recurse), <b>un-choose</b> (undo exactly that change).`,
        `Parentheses: add "(" if open &lt; n; add ")" if close &lt; open. Phone: loop the letters of the digit. Palindromes: only cut where the piece reads the same both ways.`,
      ],
      when: [
        `"Generate all" valid strings, splits or arrangements.`,
        `You can tell early that a partial answer is already invalid.`,
        `Output is the list itself, and n is small.`,
      ],
      gotchas: [
        `Undo must exactly reverse the choose step.`,
        `Immutable strings: no undo needed, but arrays need <code>pop</code>.`,
        `Palindrome splits: the next piece starts at <code>end</code>, not <code>end+1</code> (exclusive end).`,
        `Empty phone input returns <code>[]</code>, not <code>[""]</code>.`,
      ],
    },
    story: [
      { title: 'One template for everything', html: `<p class="big">Choose, explore, un-choose.</p><div class="eg">for each choice:
  if it breaks a rule: skip it
  choose it
  recurse
  undo it</div><p>Subsets, permutations and N-Queens all use this shape.</p>` },
      { title: 'Parentheses', html: `<p>Make every valid string of n pairs, for example n = 2:</p><div class="eg">(())   ()()</div><p>Two rules do all the work: add "(" while you have fewer than n; add ")" only if some "(" is still unclosed. A bad string is never even started.</p>` },
      { title: 'Phone letters', html: `<p>Each digit maps to letters, like 2 = abc and 3 = def. List every word the digits could spell.</p><div class="eg">"23" → ad ae af
         bd be bf
         cd ce cf</div><p>One digit per level, one letter per branch: 3 × 3 = 9 words.</p>` },
      { title: 'Palindrome splits', html: `<p>Cut a string into pieces that each read the same forwards and backwards (a <dfn title="A word that reads the same both ways, like aba">palindrome</dfn>).</p><div class="eg">"aab" → a|a|b
        aa|b</div><p>At each position try every piece length, and keep only pieces that are palindromes.</p>` },
      { title: 'Pruning is the speed-up', html: `<p>Without rules, n = 3 builds all 2<sup>6</sup> = 64 strings (even "))((((") and only 5 are valid. With rules, a bad string is never started.</p><p>Always ask: <b>"What tells me this branch is already hopeless?"</b></p>` },
      { title: 'Remember it', html: `<p class="big">"Same loop, new rule."</p><p>Press <b>Play</b> on each tab. Look for the pruned choices in the narration.</p>` },
    ],

    lesson: [
      {
        h: 'The one template behind every backtracking problem',
        html: `<p>You have now seen subsets, permutations, combinations, N-Queens and grid search. Strip away the details and they are one function:</p>
        <pre>backtrack(state):
    if state is a complete answer: record a copy; return
    for each choice available in state:
        if choice breaks a constraint: continue      # prune
        apply choice                                 # choose
        backtrack(state)                             # explore
        undo choice                                  # un-choose</pre>
        <p>To solve a <i>new</i> problem you only answer five design questions:</p>
        <table><tr><th>Question</th><th>Subsets</th><th>Permutations</th><th>N-Queens</th></tr>
        <tr><td>What is one choice?</td><td>take/skip element i</td><td>which unused element goes next</td><td>which column in this row</td></tr>
        <tr><td>What is the state?</td><td>path + index</td><td>path + used[]</td><td>queens + 3 sets</td></tr>
        <tr><td>When is it complete?</td><td>i = n</td><td>len(path) = n</td><td>r = n</td></tr>
        <tr><td>What can be pruned?</td><td>(nothing)</td><td>used elements</td><td>attacked squares</td></tr>
        <tr><td>How are duplicates avoided?</td><td>sort + skip at same level</td><td>sort + skip rule</td><td>not needed</td></tr></table>
        <p>This topic applies the recipe to three new problems. Use the three visualizer tabs: each shows its own recursion tree, so you can see how the choices and the pruning rule shape it.</p>`,
      },
      {
        h: 'Problem 1: Generate Parentheses',
        html: `<p>Given <code>n</code>, produce all strings of <code>n</code> pairs of well-formed parentheses. <code>n = 3</code> gives <code>((()))  (()())  (())()  ()(())  ()()()</code>.</p>
        <p><b>Naive:</b> try both characters at each of the <code>2n</code> positions (2<sup>2n</sup> strings) and validate at the end - wasteful. <b>Better:</b> only generate prefixes that can still be completed to a valid string. A prefix is extendable iff:</p>
        <ul><li>we may add <code>(</code> while <code>open &lt; n</code> (we have unused openers), and</li>
        <li>we may add <code>)</code> while <code>close &lt; open</code> (there is an unmatched opener to close).</li></ul>
        <p>These two counters are the whole constraint: a string is valid iff, in every prefix, closes never exceed opens, and the totals are equal at the end. Because we never create an invalid prefix, there are no dead ends - <b>every leaf is a valid answer</b>, and the number of leaves is the Catalan number <code>C<sub>n</sub> = (2n)! / (n! (n+1)!)</code>: 1, 2, 5, 14, 42, ... for n = 1..5. The tree size is O(4<sup>n</sup>/sqrt(n)) and total time <code>O(4<sup>n</sup>/sqrt(n))</code>.</p>
        <p>Note we pass the string <b>by value</b> (<code>s + "("</code>), so no explicit un-choose is needed: each call has its own immutable string. If you instead use a mutable list as <code>path</code>, you must <code>pop()</code> after the recursive call - exactly like before. Both are correct; immutable strings trade a copy per call for simpler code.</p>`,
      },
      {
        h: 'Problem 2: Letter Combinations of a Phone Number',
        html: `<p>Given digits <code>2-9</code> (old phone keypad: 2=abc, 3=def, 4=ghi, 5=jkl, 6=mno, 7=pqrs, 8=tuv, 9=wxyz), return all letter strings the digits could spell. <code>"23"</code> gives <code>ad ae af bd be bf cd ce cf</code>.</p>
        <p>Decision tree: level <code>i</code> chooses a letter for digit <code>i</code>. The branching factor is 3 or 4 (digits 7 and 9 have four letters). There is no pruning and no duplicate issue: the leaves are the Cartesian product, so the count is the product of the letter counts - <code>3<sup>a</sup> * 4<sup>b</sup></code> for <code>a</code> three-letter and <code>b</code> four-letter digits. Time is <code>O(4<sup>L</sup> * L)</code> for <code>L</code> digits.</p>
        <p>Edge cases: an <b>empty</b> input returns <code>[]</code>, not <code>[""]</code> (the problem statement says so; forgetting this is the classic wrong answer). The same pattern solves "all binary strings of length n", "letter case permutation" and "all passwords from character classes". An iterative alternative is the queue-based product: start with <code>[""]</code> and for each digit replace every string with its extensions.</p>`,
      },
      {
        h: 'Problem 3: Palindrome Partitioning',
        html: `<p>Split a string <code>s</code> into pieces so that <b>every piece is a palindrome</b>; return all such splits. <code>"aab"</code> gives <code>[a,a,b]</code> and <code>[aa,b]</code>.</p>
        <p>The choice here is <i>where the next piece ends</i>. State: <code>start</code> = first unsplit index. For each <code>end</code> from <code>start+1</code> to <code>n</code>, look at the candidate piece <code>s[start:end]</code>. If it is a palindrome, choose it (<code>path.push</code>), recurse from <code>end</code>, and pop. When <code>start == n</code> the whole string is consumed: record a copy of the path.</p>
        <p>This is the <b>start-index loop</b> of Subsets and Combination Sum with a different pruning test (<code>isPalindrome</code>). The prune is at <i>choice time</i>: we never extend with a non-palindromic piece, so every leaf that reaches <code>start == n</code> is a valid answer and dead ends only occur when a prefix cannot be split.</p>
        <p><b>Optimisation:</b> checking <code>isPalindrome</code> costs O(length). Precompute a table <code>pal[i][j]</code> with DP (<code>s[i]==s[j]</code> and <code>pal[i+1][j-1]</code>) in O(n<sup>2</sup>) so each test is O(1). In the worst case (<code>"aaaa..."</code>) there are 2<sup>n-1</sup> partitions, so time is <code>O(n * 2<sup>n</sup>)</code> regardless.</p>`,
      },
      {
        h: 'Shared pitfalls and a debugging checklist',
        html: `<ul>
        <li><b>Recording a live reference</b> instead of a copy (lists/vectors). Strings are immutable in Python/Java so a string result is safe.</li>
        <li><b>Forgetting to undo</b> every piece of state you changed: path <i>and</i> any counters/sets/flags. A good habit: for every line under "choose", write its mirror under "un-choose".</li>
        <li><b>Pruning too late</b> (validating only at the leaf). It stays correct but turns O(valid) into O(all candidates). Move the test into the choice step.</li>
        <li><b>Pruning wrongly</b> (cutting a branch that holds a valid answer). Test pruning rules with a brute-force checker on small inputs.</li>
        <li><b>Duplicates</b> from repeated input values: sort + skip at the same level; or collect results into a set when n is tiny.</li>
        <li><b>Off-by-one in slicing:</b> <code>s[start:end]</code> excludes <code>end</code>, so the loop runs <code>end = start+1 .. n</code> inclusive.</li></ul>
        <p><b>Debug trick:</b> print the path on entry and exit of each call with indentation equal to depth. A correct run is perfectly nested, and an exit line whose path differs from the matching entry line points straight at the missing undo.</p>`,
      },
      {
        h: 'Complexity cheat-sheet and the interview decision',
        html: `<table><tr><th>Problem</th><th>Leaves</th><th>Time</th></tr>
        <tr><td>Subsets</td><td>2<sup>n</sup></td><td>O(n 2<sup>n</sup>)</td></tr>
        <tr><td>Permutations</td><td>n!</td><td>O(n n!)</td></tr>
        <tr><td>Combinations C(n,k)</td><td>C(n,k)</td><td>O(k C(n,k))</td></tr>
        <tr><td>Generate parentheses</td><td>Catalan C<sub>n</sub></td><td>O(4<sup>n</sup>/sqrt n)</td></tr>
        <tr><td>Phone letters</td><td>3<sup>a</sup> 4<sup>b</sup></td><td>O(L 4<sup>L</sup>)</td></tr>
        <tr><td>Palindrome partitioning</td><td>up to 2<sup>n-1</sup></td><td>O(n 2<sup>n</sup>)</td></tr>
        <tr><td>N-Queens</td><td>solutions</td><td>O(n!) bound</td></tr></table>
        <p>Interview decision: if the prompt says "return all", "list every", "generate", you backtrack. If it says "count" or "min/max" and the same sub-state repeats, memoise or use DP: for example the <i>number</i> of palindrome cuts (Palindrome Partitioning II) is a DP, while listing the splits (this problem) is backtracking.</p>
        <p>Next practice ladder: Restore IP Addresses, Expression Add Operators, Remove Invalid Parentheses, Sudoku Solver - each is "choose, check an O(1) constraint, recurse, undo".</p>`,
      },
    ],
    takeaways: [
      'Every backtracking problem: define choice, state, completion test, pruning rule, undo.',
      'Parentheses: add <code>(</code> if open &lt; n, add <code>)</code> if close &lt; open. No dead ends; leaves = Catalan numbers.',
      'Phone letters: Cartesian product, depth = number of digits; empty input returns an empty list.',
      'Palindrome partitioning: start-index loop, prune non-palindromic pieces at choice time, precompute a palindrome table.',
      'Prune at choice time, undo everything you changed, and record copies.',
    ],

    pseudocode: [
      'procedure backtrack(state)',
      '  if state is a complete answer then record a copy;  return',
      '  for each choice available in state',
      '    if choice violates a constraint then continue    // prune',
      '    apply choice to state                            // choose',
      '    backtrack(state)                                 // explore',
      '    undo choice                                      // un-choose',
    ],

    code: {
      python: `
def generate_parenthesis(n):
    result = []

    def dfs(s, open_, close):
        if len(s) == 2 * n:
            result.append(s)
            return
        if open_ < n:                       # can still open
            dfs(s + "(", open_ + 1, close)
        if close < open_:                   # can close an unmatched "("
            dfs(s + ")", open_, close + 1)

    dfs("", 0, 0)
    return result

KEYS = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl",
        "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}

def letter_combinations(digits):
    if not digits:
        return []                           # NOT [""]
    result, path = [], []

    def dfs(i):
        if i == len(digits):
            result.append("".join(path))
            return
        for ch in KEYS[digits[i]]:
            path.append(ch)                 # choose
            dfs(i + 1)                      # explore
            path.pop()                      # un-choose

    dfs(0)
    return result

def partition(s):
    n = len(s)
    result, path = [], []

    def dfs(start):
        if start == n:
            result.append(path[:])
            return
        for end in range(start + 1, n + 1):
            piece = s[start:end]
            if piece != piece[::-1]:
                continue                    # prune: not a palindrome
            path.append(piece)              # choose
            dfs(end)                        # explore
            path.pop()                      # un-choose

    dfs(0)
    return result

print(generate_parenthesis(3))
assert len(generate_parenthesis(4)) == 14
assert sorted(letter_combinations("23")) == ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]
assert letter_combinations("") == []
assert partition("aab") == [["a", "a", "b"], ["aa", "b"]]
print(partition("aab"))
`,
      java: `
import java.util.*;

class Patterns {
    // Generate Parentheses
    static void gen(int n, int open, int close, String s, List<String> res) {
        if (s.length() == 2 * n) { res.add(s); return; }
        if (open < n) gen(n, open + 1, close, s + "(", res);
        if (close < open) gen(n, open, close + 1, s + ")", res);
    }

    // Letter Combinations of a Phone Number
    static final String[] KEYS = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};

    static void letters(String d, int i, StringBuilder path, List<String> res) {
        if (i == d.length()) { res.add(path.toString()); return; }
        for (char ch : KEYS[d.charAt(i) - '0'].toCharArray()) {
            path.append(ch);                         // choose
            letters(d, i + 1, path, res);            // explore
            path.deleteCharAt(path.length() - 1);    // un-choose
        }
    }

    // Palindrome Partitioning
    static boolean isPal(String s, int l, int r) {
        while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;
        return true;
    }

    static void part(String s, int start, List<String> path, List<List<String>> res) {
        if (start == s.length()) { res.add(new ArrayList<>(path)); return; }
        for (int end = start + 1; end <= s.length(); end++) {
            if (!isPal(s, start, end - 1)) continue;            // prune
            path.add(s.substring(start, end));                  // choose
            part(s, end, path, res);                            // explore
            path.remove(path.size() - 1);                       // un-choose
        }
    }

    public static void main(String[] args) {
        List<String> a = new ArrayList<>();
        gen(3, 0, 0, "", a);
        System.out.println(a);
        List<String> b = new ArrayList<>();
        if (!"23".isEmpty()) letters("23", 0, new StringBuilder(), b);
        System.out.println(b);
        List<List<String>> c = new ArrayList<>();
        part("aab", 0, new ArrayList<>(), c);
        System.out.println(c);
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

void gen(int n, int open, int close, string& s, vector<string>& res) {
    if ((int)s.size() == 2 * n) { res.push_back(s); return; }
    if (open < n)   { s.push_back('('); gen(n, open + 1, close, s, res); s.pop_back(); }
    if (close < open) { s.push_back(')'); gen(n, open, close + 1, s, res); s.pop_back(); }
}

const char* KEYS[] = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};

void letters(const string& d, int i, string& path, vector<string>& res) {
    if (i == (int)d.size()) { res.push_back(path); return; }
    for (const char* p = KEYS[d[i] - '0']; *p; p++) {
        path.push_back(*p);               // choose
        letters(d, i + 1, path, res);     // explore
        path.pop_back();                  // un-choose
    }
}

bool isPal(const string& s, int l, int r) {
    while (l < r) if (s[l++] != s[r--]) return false;
    return true;
}

void part(const string& s, int start, vector<string>& path, vector<vector<string>>& res) {
    if (start == (int)s.size()) { res.push_back(path); return; }
    for (int end = start + 1; end <= (int)s.size(); end++) {
        if (!isPal(s, start, end - 1)) continue;          // prune
        path.push_back(s.substr(start, end - start));     // choose
        part(s, end, path, res);                          // explore
        path.pop_back();                                  // un-choose
    }
}

int main() {
    vector<string> a; string s;
    gen(3, 0, 0, s, a);
    cout << a.size() << " strings\\n";     // 5
    vector<string> b; string p;
    letters("23", 0, p, b);
    cout << b.size() << " words\\n";       // 9
    vector<vector<string>> c; vector<string> path;
    part("aab", 0, path, c);
    cout << c.size() << " partitions\\n";  // 2
}
`,
    },

    complexity: [
      { label: 'Generate parentheses', time: 'O(4^n / sqrt(n))', space: 'O(n)', note: 'Catalan(n) answers of length 2n; space excludes output' },
      { label: 'Phone letters', time: 'O(4^L * L)', space: 'O(L)', note: 'L digits; at most 4 letters per digit' },
      { label: 'Palindrome partitioning', time: 'O(n * 2^n)', space: 'O(n)', note: 'up to 2^(n-1) splits; O(n^2) table makes each palindrome test O(1)' },
    ],
    complexityNote: '<p>All three are output-sensitive: the running time is proportional to the number and size of the answers, because pruning guarantees (almost) no wasted branches. Parentheses never produce an invalid prefix; letters have no constraints; palindromes are checked before choosing.</p>',

    viz: [
      {
        title: 'Generate Parentheses',
        legend: { current: 'string being built now', visited: 'paused while its branches run', found: 'finished valid string, saved', done: 'fully explored' },
        inputs: [{ name: 'n', label: 'Pairs n (1-4)', type: 'number', default: '3' }],
        presets: [
          { label: 'n = 2', values: { n: '2' } },
          { label: 'n = 3 (5 answers)', values: { n: '3' } },
          { label: 'n = 4 (14 answers)', values: { n: '4' } },
        ],
        random: () => ({ n: String(util.randInt(1, 3)) }),
        pseudocode: [
          'procedure generateParenthesis(n)',
          '  dfs("", 0, 0)',
          'procedure dfs(s, open, close)',
          '  if len(s) = 2n then result.add(s);  return',
          '  if open < n then dfs(s + "(", open + 1, close)        // can still open',
          '  if close < open then dfs(s + ")", open, close + 1)    // close an unmatched "("',
        ],
        run: function* ({ n }) {
          if (!Number.isInteger(n) || n < 1 || n > 4) throw new Error('Use n from 1 to 4.');
          const tr = makeTree();
          const st = {}, notes = {};
          const res = [], stack = [];
          let id = 0;
          const views = () => [tr.view(st, {}, notes), listView('well-formed strings found', res), stackView(stack)];
          function* dfs(s, open, close, parent, note) {
            const my = 'n' + id++;
            tr.add(my, s === '' ? 'ε' : s, parent);
            if (note) notes[my] = note;
            st[my] = 'current';
            stack.push(`("${s}")`);
            if (s.length === 2 * n) {
              res.push(s);
              st[my] = 'found';
              yield { line: 4, msg: `Length ${s.length} = 2n: <b>${s}</b> is complete and valid by construction. Record it.`, vars: { s, open, close, found: res.length }, views: views() };
              stack.pop();
              return;
            }
            yield { line: 3, msg: `dfs("${s}"): open = ${open}, close = ${close}. Which characters may come next?`, vars: { s, open, close }, views: views() };
            if (open < n) {
              st[my] = 'visited';
              yield { line: 5, msg: `open = ${open} &lt; n = ${n}: we still have openers left, so add "(".`, vars: { s, open, close }, views: views() };
              yield* dfs(s + '(', open + 1, close, my, '(');
            } else {
              yield { line: 5, msg: `open = n = ${n}: no openers left, so "(" is not allowed here (pruned).`, vars: { s, open, close }, views: views() };
            }
            st[my] = 'current';
            if (close < open) {
              st[my] = 'visited';
              yield { line: 6, msg: `close = ${close} &lt; open = ${open}: there is an unmatched "(", so add ")".`, vars: { s, open, close }, views: views() };
              yield* dfs(s + ')', open, close + 1, my, ')');
            } else {
              yield { line: 6, msg: `close = open = ${open}: every "(" is already closed, so ")" would be invalid (pruned).`, vars: { s, open, close }, views: views() };
            }
            st[my] = 'done';
            stack.pop();
          }
          yield { line: 2, msg: `Generate all well-formed strings with ${n} pair(s). (ε in the tree = empty string.) Expect ${[1, 1, 2, 5, 14][n]} valid strings.`, vars: { n }, views: [listView('well-formed strings found', [])] };
          yield* dfs('', 0, 0, null, '');
          yield { line: 4, msg: `Done: ${res.length} strings: ${res.join('  ')}`, vars: { found: res.length }, views: views() };
        },
      },
      {
        title: 'Phone Letter Combinations',
        legend: { current: 'step or digit being decided now', visited: 'paused while its branches run', found: 'finished word, saved', done: 'fully explored' },
        inputs: [{ name: 'digits', label: 'Digits 2-9 (max 3)', type: 'string', default: '23' }],
        presets: [
          { label: '23', values: { digits: '23' } },
          { label: '79 (4-letter keys)', values: { digits: '79' } },
          { label: '234', values: { digits: '234' } },
        ],
        random: () => ({ digits: util.randDistinct(util.randInt(1, 3), 2, 6).join('') }),
        pseudocode: [
          'procedure letterCombinations(digits)',
          '  if digits is empty then return []',
          '  dfs(0)',
          'procedure dfs(i)',
          '  if i = len(digits) then result.add(join(path));  return',
          '  for ch in MAP[digits[i]]',
          '    path.push(ch)                    // choose',
          '    dfs(i + 1)                       // explore',
          '    path.pop()                       // un-choose',
        ],
        run: function* ({ digits }) {
          const d = String(digits).replace(/[\s,]+/g, '');
          if (!d.length) throw new Error('Type 1 to 3 digits from 2 to 9 (an empty input would return []).');
          if (d.length > 3 || !/^[2-9]+$/.test(d)) throw new Error('Use 1 to 3 digits, each between 2 and 9.');
          const tr = makeTree();
          const st = {}, notes = {};
          const path = [], res = [];
          let id = 0;
          const keysView = (i) => ({ kind: 'array', label: 'digits (current = digit being decided)', items: d.split(''), states: i < d.length ? { [i]: 'current' } : {}, pointers: i < d.length ? { i } : {} });
          const views = (i) => [tr.view(st, {}, notes), keysView(i), listView('path', path), listView('words found', res)];
          function* dfs(i, parent, note) {
            const my = 'n' + id++;
            tr.add(my, path.length ? path.join('') : 'ε', parent);
            if (note) notes[my] = note;
            st[my] = 'current';
            if (i === d.length) {
              res.push(path.join(''));
              st[my] = 'found';
              yield { line: 5, msg: `i = ${i} = len(digits): the word "${path.join('')}" is complete. Record it.`, vars: { i, path: path.join(''), found: res.length }, views: views(i) };
              return;
            }
            yield { line: 4, msg: `dfs(${i}): digit ${d[i]} can be any of "${KEYPAD[d[i]]}". Path so far: "${path.join('')}".`, vars: { i, digit: d[i], path: path.join('') }, views: views(i) };
            for (const ch of KEYPAD[d[i]]) {
              path.push(ch);
              st[my] = 'visited';
              yield { line: 7, msg: `<b>Choose</b> '${ch}' for digit ${d[i]}. Path: "${path.join('')}".`, vars: { i, ch, path: path.join('') }, views: views(i) };
              yield* dfs(i + 1, my, ch);
              path.pop();
              st[my] = 'current';
              yield { line: 9, msg: `<b>Un-choose</b> '${ch}'. Path: "${path.join('')}".`, vars: { i, ch, path: path.join('') }, views: views(i) };
            }
            st[my] = 'done';
          }
          yield { line: [2, 3], msg: `(ε in the tree = empty word.) Digits "${d}": ${d.split('').map((x) => KEYPAD[x].length).join(' x ')} = ${d.split('').reduce((p, x) => p * KEYPAD[x].length, 1)} words expected.`, vars: { digits: d }, views: [keysView(0), listView('words found', [])] };
          yield* dfs(0, null, '');
          yield { line: 5, msg: `Done: ${res.length} words: ${res.join(' ')}`, vars: { found: res.length }, views: views(d.length) };
        },
      },
      {
        title: 'Palindrome Partitioning',
        legend: { current: 'step or piece being tried now', visited: 'paused while its branches run', found: 'finished split, saved', done: 'fully explored; or letters already split off' },
        inputs: [{ name: 's', label: 'String (letters, max 6)', type: 'string', default: 'aab' }],
        presets: [
          { label: 'aab', values: { s: 'aab' } },
          { label: 'aaaa (8 splits)', values: { s: 'aaaa' } },
          { label: 'abcba', values: { s: 'abcba' } },
          { label: 'abc (only singles)', values: { s: 'abc' } },
        ],
        random: () => {
          let s = '';
          for (let i = 0, m = util.randInt(3, 5); i < m; i++) s += 'ab'[util.randInt(0, 1)];
          return { s };
        },
        pseudocode: [
          'procedure partition(s)',
          '  dfs(0)',
          'procedure dfs(start)',
          '  if start = n then result.add(copy of path);  return',
          '  for end ← start+1 to n',
          '    piece ← s[start:end]',
          '    if piece is not a palindrome then continue      // prune',
          '    path.push(piece)                                // choose',
          '    dfs(end)                                        // explore',
          '    path.pop()                                      // un-choose',
        ],
        run: function* ({ s }) {
          const str = String(s).trim();
          if (str.length < 1 || str.length > 6) throw new Error('Use a string of 1 to 6 characters.');
          const n = str.length;
          const tr = makeTree();
          const st = {}, notes = {};
          const path = [], res = [];
          let id = 0;
          const strView = (start, end) => {
            const states = {};
            let pos = 0;
            for (const p of path) { for (let k = 0; k < p.length; k++) states[pos + k] = 'done'; pos += p.length; }
            if (end !== undefined) for (let k = start; k < end; k++) states[k] = 'current';
            return { kind: 'array', label: 'string (green = already split off, blue = candidate piece)', items: str.split(''), states };
          };
          const label = () => (path.length ? path.join('|') : 'ε');
          const views = (start, end) => [tr.view(st, {}, notes), strView(start, end), listView('partitions found', res.map((p) => p.join('|')))];
          function* dfs(start, parent, note) {
            const my = 'n' + id++;
            tr.add(my, label(), parent);
            if (note) notes[my] = note;
            st[my] = 'current';
            if (start === n) {
              res.push(path.slice());
              st[my] = 'found';
              yield { line: 4, msg: `start = n = ${n}: the whole string is split into palindromes: <b>${path.join(' | ')}</b>. Record a copy.`, vars: { start, path: fmt(path), found: res.length }, views: views(start) };
              return;
            }
            yield { line: 3, msg: `dfs(${start}): choose where the next piece (starting at index ${start}) ends.`, vars: { start, path: fmt(path) }, views: views(start) };
            for (let end = start + 1; end <= n; end++) {
              const piece = str.slice(start, end);
              if (!isPal(piece)) {
                yield { line: [6, 7], msg: `Piece "${piece}" = s[${start}:${end}] is not a palindrome: skip (prune).`, vars: { start, end, piece }, views: views(start, end) };
                continue;
              }
              path.push(piece);
              st[my] = 'visited';
              yield { line: [6, 8], msg: `"${piece}" is a palindrome. <b>Choose</b> it; recurse from index ${end}.`, vars: { start, end, piece, path: fmt(path) }, views: views(end, end) };
              yield* dfs(end, my, piece);
              path.pop();
              st[my] = 'current';
              yield { line: 10, msg: `<b>Un-choose</b> "${piece}". Path: ${fmt(path)}.`, vars: { start, end, path: fmt(path) }, views: views(start, end) };
            }
            st[my] = 'done';
          }
          yield { line: 2, msg: `Split "${DSA.esc(str)}" into palindromic pieces in every possible way. (ε in the tree = nothing cut yet.)`, vars: { n }, views: [strView(0, undefined), listView('partitions found', [])] };
          yield* dfs(0, null, '');
          yield { line: 4, msg: `Done: ${res.length} partition(s): ${res.map((p) => p.join('|')).join('   ')}`, vars: { found: res.length }, views: views(n) };
        },
      },
    ],

    quiz: [
      { q: 'In Generate Parentheses, when may we append ")"?', options: ['When close &lt; open', 'Whenever open &gt; 0', 'When close &lt; n', 'Always, then validate at the end'], answer: 0, explain: 'A ")" is only valid if it closes an unmatched "(", i.e. the number of closes so far is less than the number of opens. close &lt; n alone would allow ")(" starts.' },
      { q: 'How many well-formed strings are there for n = 4 pairs?', options: ['8', '24', '16', '14'], answer: 3, explain: 'The Catalan number C4 = (8)! / (4! * 5!) = 14.' },
      { q: 'What should <code>letterCombinations("")</code> return?', options: ['[""]', 'null', '[]', '["0"]'], answer: 2, explain: 'The problem defines the answer for empty input as an empty list. Returning [""] is the classic wrong answer, because the recursion would "complete" immediately with an empty word.' },
      { q: 'How many words does <code>"79"</code> produce on the phone keypad (7 = pqrs, 9 = wxyz)?', options: ['8', '12', '16', '9'], answer: 2, explain: 'The leaves are the Cartesian product: 4 letters * 4 letters = 16.' },
      { q: 'In Palindrome Partitioning of <code>"aab"</code>, which is the full answer?', options: ['[[a,a,b]]', '[[a,a,b],[aa,b]]', '[[a,a,b],[aa,b],[a,ab]]', '[[aab]]'], answer: 1, explain: '"ab" and "aab" are not palindromes, so the only splits are a|a|b and aa|b.' },
      { q: 'Why is it better to test <code>isPalindrome(piece)</code> before recursing than only at the leaf?', options: ['It is required for correctness', 'It changes the output order', 'It lets us skip sorting', 'It prunes whole subtrees early, avoiding exploring splits that can never be valid'], answer: 3, explain: 'Both are correct, but testing at choice time cuts a branch the moment a bad piece appears instead of enumerating every completion of it.' },
      { q: 'Which statement about un-choose is correct for these problems?', options: ['Passing an immutable string by value (s + "(") needs no explicit undo; a mutable path list must be popped', 'Un-choose is never needed in backtracking', 'Only permutations need un-choose', 'Strings must always be popped'], answer: 0, explain: 'Each call receives its own new string, so nothing needs to be restored. With a shared mutable list or StringBuilder, you must undo the change after the recursive call.' },
    ],

    problems: [
      { title: 'Generate Parentheses', url: 'https://leetcode.com/problems/generate-parentheses/', difficulty: 'Medium', note: 'Track open and close counts; no dead ends.' },
      { title: 'Letter Combinations of a Phone Number', url: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/', difficulty: 'Medium', note: 'Remember: empty input returns [].' },
      { title: 'Palindrome Partitioning', url: 'https://leetcode.com/problems/palindrome-partitioning/', difficulty: 'Medium', note: 'Start-index loop; precompute a palindrome DP table to speed up.' },
      { title: 'Restore IP Addresses', url: 'https://leetcode.com/problems/restore-ip-addresses/', difficulty: 'Medium', note: 'Four segments of 1-3 digits, value 0-255, no leading zeros.' },
      { title: 'Letter Case Permutation', url: 'https://leetcode.com/problems/letter-case-permutation/', difficulty: 'Medium', note: 'Two choices per letter, none per digit.' },
      { title: 'Expression Add Operators', url: 'https://leetcode.com/problems/expression-add-operators/', difficulty: 'Hard', note: 'Track last operand to handle multiplication precedence.' },
      { title: 'Remove Invalid Parentheses', url: 'https://leetcode.com/problems/remove-invalid-parentheses/', difficulty: 'Hard', note: 'Compute how many to remove first, then prune and de-duplicate.' },
    ],
  });

})();
