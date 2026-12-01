// Unit: greedy  (activity-selection, merge-intervals, fractional-knapsack, huffman-coding, greedy-patterns)
(function () {
  const { util } = DSA;
  const NAMES = 'ABCDEFGHIJKL';

  // Parse two parallel number arrays into intervals. closed=true means [s,e] (inclusive), else [s,f) (half-open).
  function readIv(starts, ends, closed) {
    const n = starts.length;
    if (n < 1 || n > 12) throw new Error('Use 1 to 12 intervals.');
    if (ends.length !== n) throw new Error('Starts and ends must have the same length (got ' + n + ' and ' + ends.length + ').');
    const iv = [];
    for (let i = 0; i < n; i++) {
      const s = starts[i], e = ends[i];
      if (!Number.isInteger(s) || !Number.isInteger(e) || s < 0 || e > 29) throw new Error('Use whole numbers between 0 and 29.');
      if (closed ? e < s : e <= s) throw new Error('Interval ' + NAMES[i] + ': ' + (closed ? 'end must be >= start.' : 'finish must be greater than start.'));
      iv.push({ name: NAMES[i], s, e });
    }
    return iv;
  }

  // Timeline grid: one row per interval, one column per time unit. rowState[r] colours the whole bar.
  function board(rows, closed, rowState, label) {
    let T = 1;
    rows.forEach((r) => { T = Math.max(T, closed ? r.e + 1 : r.e); });
    const cells = [], states = {};
    rows.forEach((r, ri) => {
      const row = [];
      const last = closed ? r.e : r.e - 1;
      for (let c = 0; c < T; c++) {
        const inside = c >= r.s && c <= last;
        row.push(inside ? '■' : '');
        if (inside && rowState && rowState[ri]) states[ri + ',' + c] = rowState[ri];
      }
      cells.push(row);
    });
    return {
      kind: 'grid', label: label || 'Timeline (each ■ is one time unit)', compact: true, cells, states,
      rowLabels: rows.map((r) => r.name + (closed ? ' [' + r.s + ',' + r.e + ']' : ' [' + r.s + ',' + r.e + ')')),
      colLabels: util.range(T).map(String),
    };
  }

  // >>> topics below <<<

  // ───────────────────────────── activity-selection ─────────────────────────────
  DSA.topic({
    id: 'activity-selection',
    title: 'Activity Selection (Interval Scheduling)',
    level: 'intermediate',
    minutes: 45,
    summary: 'Pick the maximum number of non-overlapping intervals by always taking the one that finishes earliest, and prove it with an exchange argument.',
    tags: ['greedy', 'intervals', 'scheduling', 'exchange argument', 'sorting'],
    prereqs: ['merge-sort'],

    glance: {
      idea: 'To fit the most non-overlapping activities in one room, sort by <b>finish time</b> and always take the next one that starts after the last one you took ended.',
      analogy: 'booking a meeting room — always grab the meeting that frees the room soonest, so the most other meetings can still squeeze in.',
      steps: [
        'Sort all activities by finish time, earliest first.',
        'Set <code>last = -∞</code> (nothing taken yet).',
        'Go through them in order. If <code>start &gt;= last</code>, take it and set <code>last = finish</code>.',
        'Otherwise skip it. Never go back.',
        'The taken activities are the answer.',
      ],
      when: [
        '"Maximum number of non-overlapping intervals / meetings / tasks" on one resource.',
        '"Minimum intervals to remove so none overlap" = n − max kept.',
        '"Fewest arrows / points to hit every interval": sort by end, shoot at the first end.',
        'Goal is a <i>count</i>. If activities carry profits, it is DP instead.',
      ],
      gotchas: [
        'Sort by <b>finish</b>, not start or length: both have counter-examples.',
        'Touching intervals: <code>&gt;=</code> for half-open, <code>&gt;</code> if closed.',
        'Weighted activities break greedy: use DP.',
        'Sorting costs O(n log n); the scan is only O(n).',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">One room, many requests. Fit in as many as you can.</p><div class="eg">A 1─4   B 3─5   C 0─6   D 5─7
Overlapping pairs cannot both happen.</div><p>Each activity has a start and a finish. Two <dfn title="their time ranges share some time">overlap</dfn> if both want the room at once. We want the <b>biggest</b> group with no overlaps.</p>` },
      { title: 'A greedy idea', html: `<p>A <dfn title="an algorithm that picks the choice that looks best right now and never undoes it">greedy</dfn> method makes one quick choice at a time and never changes its mind.</p><p>Here, the choice is: <b>which activity first?</b> Tempting answers, such as the earliest start or the shortest, can fail. One long activity can block everything.</p><p>The winner: the one that <b>finishes first</b>.</p>` },
      { title: 'Why earliest finish wins', html: `<p class="big">It gives the room back soonest.</p><div class="eg">C 0────────6   (blocks the room)
A 1──4  then D 5─7  both fit!</div><p>Whatever you could do after another choice, you can still do after the earliest finisher. It never leaves you worse off.</p>` },
      { title: 'Trace it', html: `<p>Sorted by finish: A[1,4) B[3,5) C[0,6) D[5,7). <code>[1,4)</code> means start 1, end 4, and time 4 itself is free. Track <code>last</code>, the time the room frees up (−∞ = nothing booked yet).</p><div class="eg">A: 1 &gt;= -∞  take   last=4
B: 3 &lt;  4    skip
C: 0 &lt;  4    skip
D: 5 &gt;= 4    take   last=7</div><p>Answer: A and D, so 2 activities.</p>` },
      { title: 'The tricky bit', html: `<p>Does an activity ending at 4 conflict with one starting at 4?</p><div class="eg">[1,4) and [4,6)  half-open: fine, use  &gt;=
[1,4] and [4,6]  closed: clash, use  &gt;</div><p>Read the problem. That one symbol decides many wrong answers. Also: if activities have <b>profits</b>, greedy fails. Use DP (dynamic programming, a more careful method taught later).</p>` },
      { title: 'Cost and recall', html: `<p>Sorting dominates: about <b>n log n</b> steps. 1,000 activities ≈ 10,000 steps. The scan is just n.</p><p class="big">“Sort by finish, take what fits.”</p><p>Press <b>Play</b> and watch bars turn green (taken) or red (skipped).</p>` },
    ],

    lesson: [
      {
        h: 'What greedy means, and the problem',
        html: `<p>A <b>greedy algorithm</b> builds a solution one step at a time and, at every step, makes the choice that looks best <i>right now</i> without ever undoing it. That is risky: a choice that looks great today can ruin tomorrow. Greedy is only correct when the problem has a special structure, and your job is to <b>prove</b> that structure exists. This topic is the cleanest example of that proof.</p>
        <p><b>Problem.</b> You have one room (or one machine, or one person). There are <code>n</code> activities, each with a start time and a finish time. Two activities <i>conflict</i> if their time ranges overlap. Choose the <b>largest possible set of pairwise non-conflicting activities</b>. We treat intervals as half-open, <code>[start, finish)</code>, so an activity that ends at 5 and another that starts at 5 do <i>not</i> conflict.</p>
        <p>Example: <code>A=[1,4) B=[3,5) C=[0,6) D=[5,7) E=[3,9) F=[5,9) G=[6,10) H=[8,11) I=[8,12) J=[2,13) K=[12,14)</code>. There are 2^11 subsets to consider, but we will find the optimum (4 activities) with one sort and one pass.</p>`,
      },
      {
        h: 'The right greedy rule: earliest finish time',
        html: `<p>There are many tempting rules. Only one is correct.</p>
        <table><tr><th>Rule</th><th>Idea</th><th>Verdict</th></tr>
        <tr><td>Earliest <b>start</b> first</td><td>use the room as soon as possible</td><td>wrong: one long activity starting at 0 blocks everything</td></tr>
        <tr><td><b>Shortest</b> first</td><td>short activities leave room for others</td><td>wrong: a short one sitting between two long ones blocks both</td></tr>
        <tr><td>Fewest <b>conflicts</b> first</td><td>take the least disruptive</td><td>wrong: has known counter-examples</td></tr>
        <tr><td>Earliest <b>finish</b> first</td><td>free the room as early as possible</td><td><b>correct</b></td></tr></table>
        <p><b>Algorithm.</b> Sort by finish time. Keep <code>last</code>, the finish time of the last chosen activity (start with minus infinity). Scan in sorted order: if <code>start &gt;= last</code> the activity fits, so take it and set <code>last = finish</code>; otherwise skip it. Never look back.</p>
        <p>Trace on the 11 activities above, sorted by finish: A[1,4) B[3,5) C[0,6) D[5,7) E[3,9) F[5,9) G[6,10) H[8,11) I[8,12) J[2,13) K[12,14).</p>
        <table><tr><th>activity</th><th>start vs last</th><th>decision</th><th>last</th></tr>
        <tr><td>A [1,4)</td><td>1 &gt;= -inf</td><td>take</td><td>4</td></tr>
        <tr><td>B [3,5)</td><td>3 &lt; 4</td><td>skip</td><td>4</td></tr>
        <tr><td>C [0,6)</td><td>0 &lt; 4</td><td>skip</td><td>4</td></tr>
        <tr><td>D [5,7)</td><td>5 &gt;= 4</td><td>take</td><td>7</td></tr>
        <tr><td>E, F, G</td><td>3, 5, 6 all &lt; 7</td><td>skip</td><td>7</td></tr>
        <tr><td>H [8,11)</td><td>8 &gt;= 7</td><td>take</td><td>11</td></tr>
        <tr><td>I, J</td><td>8, 2 &lt; 11</td><td>skip</td><td>11</td></tr>
        <tr><td>K [12,14)</td><td>12 &gt;= 11</td><td>take</td><td>14</td></tr></table>
        <p>Answer: A, D, H, K, so 4 activities. Use the visualizer to watch the bars turn green (taken) or red (skipped).</p>`,
      },
      {
        h: 'Why it is correct: the exchange argument',
        html: `<p>"It worked on my example" proves nothing. Here is the standard proof technique for greedy algorithms, the <b>exchange argument</b>.</p>
        <p><b>Claim.</b> Let <code>g</code> be the activity with the earliest finish time. Then <i>some</i> optimal solution contains <code>g</code>.</p>
        <p><b>Proof.</b> Take any optimal solution <code>O</code>, with its activities sorted by time. Let <code>x</code> be its first activity. If <code>x = g</code>, done. Otherwise, <code>g</code> finishes no later than <code>x</code> does (g has the earliest finish overall). Everything else in <code>O</code> starts at or after <code>x</code> finishes, hence at or after <code>g</code> finishes. So replacing <code>x</code> by <code>g</code> keeps all activities compatible and keeps the count the same. We have <i>exchanged</i> x for g without losing anything, so the new solution is also optimal and contains g. QED.</p>
        <p><b>Induction.</b> After committing to g, the remaining problem is the same problem restricted to the activities that start at or after <code>g.finish</code>. By the same claim, the earliest-finishing activity among those is again safe, and so on. This is the <b>greedy-choice property</b> (a safe first choice exists) combined with <b>optimal substructure</b> (what remains is a smaller instance of the same problem). Memorise that pair of words: every greedy proof has these two parts.</p>
        <div class="callout"><b>Invariant of the loop:</b> after processing the first k activities in finish order, <code>chosen</code> is an optimal solution for those k activities, and <code>last</code> is the smallest finish time any optimal solution of them can have.</div>`,
      },
      {
        h: 'Edge cases, bugs and variants',
        html: `<ul>
        <li><b>Touching intervals.</b> With half-open intervals use <code>start &gt;= last</code>. If the problem says intervals are closed (meeting 1-3 and meeting 3-5 conflict), use <code>start &gt; last</code>. Read the statement; this one character decides many wrong answers.</li>
        <li><b>Ties in finish time.</b> Any order among ties works for the count, but sorting by <code>(finish, start)</code> is deterministic.</li>
        <li><b>Sorting by the wrong key.</b> Sorting by start and then picking greedily is the most common bug.</li>
        <li><b>Zero-length intervals</b> and duplicates: fine, the same rule handles them; just check the problem constraints.</li>
        <li><b>Weights break greedy.</b> If each activity has a profit and you maximise <i>total profit</i>, earliest-finish is no longer safe. You need DP (weighted interval scheduling) with binary search for the previous compatible job.</li>
        <li><b>Minimum removals.</b> LeetCode 435 "Non-overlapping Intervals" asks for the fewest intervals to delete: answer is <code>n - maxKept</code>, using exactly this algorithm.</li>
        <li><b>Minimum arrows / points.</b> LeetCode 452 asks for the fewest points that touch every interval. Sort by end, shoot at the end of the first interval, skip everything it pops.</li>
        <li><b>Interval colouring / meeting rooms.</b> The question "how many rooms are needed" is a different problem (maximum overlap, solved by sweeping events or a min-heap of end times), see the Merge Intervals topic.</li></ul>`,
      },
      {
        h: 'How to recognise it, and cost',
        html: `<p><b>Interview signals.</b> "Maximum number of non-overlapping ...", "minimum number to remove so no two overlap", "schedule as many tasks/meetings as possible on one resource", "fewest points/arrows/stabbers to cover all intervals". Whenever intervals appear and the goal is a <i>count</i> (not total weight), try: sort by end, scan with a <code>last</code> pointer.</p>
        <p><b>Cost.</b> Sorting dominates: O(n log n). The scan is O(n). Extra space is O(n) for the chosen list (or O(1) if you only count). If the input is already sorted by finish time, the whole algorithm is a single O(n) pass.</p>
        <p><b>How to prove greedy in an interview.</b> Say two sentences: "Let g be the earliest-finishing activity. Any optimal solution can swap its first activity for g without creating a conflict, so g is in some optimal solution. Remove g and every activity conflicting with it, and the rest is the same problem, so induction finishes the proof." That is usually all the interviewer wants. Then, as a sanity check, mention a rule that fails (earliest start) and its counter-example; the second visualizer tab shows exactly that.</p>`,
      },
    ],
    takeaways: [
      'Sort by <b>finish time</b>, take every activity whose start is &gt;= the last chosen finish.',
      'Earliest start, shortest duration and fewest conflicts are all wrong; each has a small counter-example.',
      'Proof pattern: greedy-choice property (exchange argument) plus optimal substructure.',
      'O(n log n) for the sort, O(n) for the scan. With weights you need DP instead.',
      'Half-open vs closed intervals changes <code>&gt;=</code> to <code>&gt;</code>: read the statement.',
    ],

    pseudocode: [
      'selectActivities(A):',
      '  sort A by finish time',
      '  last = -infinity;  chosen = []',
      '  for a in A (in sorted order):',
      '    if a.start >= last:',
      '      chosen.append(a);  last = a.finish',
      '  return chosen',
    ],

    code: {
      python: `
def select_activities(acts):
    """acts: list of (start, finish) pairs, half-open [start, finish).
    Returns a maximum-size list of pairwise compatible activities."""
    chosen = []
    last = float("-inf")
    for s, f in sorted(acts, key=lambda a: (a[1], a[0])):  # earliest finish first
        if s >= last:            # compatible with everything chosen so far
            chosen.append((s, f))
            last = f
    return chosen


acts = [(1, 4), (3, 5), (0, 6), (5, 7), (3, 9), (5, 9), (6, 10), (8, 11), (8, 12), (2, 13), (12, 14)]
res = select_activities(acts)
print(res)
assert res == [(1, 4), (5, 7), (8, 11), (12, 14)]
assert len(select_activities([(0, 10), (1, 4), (4, 7), (7, 10)])) == 3  # earliest-start would give only 1
`,
      java: `
import java.util.*;

public class ActivitySelection {
    // acts[i] = {start, finish}, half-open [start, finish)
    static List<int[]> select(int[][] acts) {
        int[][] a = acts.clone();
        Arrays.sort(a, (x, y) -> x[1] != y[1] ? Integer.compare(x[1], y[1]) : Integer.compare(x[0], y[0]));
        List<int[]> chosen = new ArrayList<>();
        int last = Integer.MIN_VALUE;
        for (int[] act : a) {
            if (act[0] >= last) {        // fits after the last chosen activity
                chosen.add(act);
                last = act[1];
            }
        }
        return chosen;
    }

    public static void main(String[] args) {
        int[][] acts = {{1,4},{3,5},{0,6},{5,7},{3,9},{5,9},{6,10},{8,11},{8,12},{2,13},{12,14}};
        for (int[] x : select(acts)) System.out.println(x[0] + " " + x[1]);
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// acts[i] = {start, finish}, half-open [start, finish)
vector<pair<int,int>> selectActivities(vector<pair<int,int>> acts) {
    sort(acts.begin(), acts.end(), [](auto& a, auto& b) {
        return a.second != b.second ? a.second < b.second : a.first < b.first;
    });
    vector<pair<int,int>> chosen;
    int last = INT_MIN;
    for (auto& a : acts) {
        if (a.first >= last) {           // compatible
            chosen.push_back(a);
            last = a.second;
        }
    }
    return chosen;
}

int main() {
    vector<pair<int,int>> acts = {{1,4},{3,5},{0,6},{5,7},{3,9},{5,9},{6,10},{8,11},{8,12},{2,13},{12,14}};
    for (auto& a : selectActivities(acts)) cout << a.first << " " << a.second << "\\n";
}
`,
    },

    complexity: [
      { label: 'Sort by finish', time: 'O(n log n)', space: 'O(1) or O(n)', note: 'dominates; depends on the sort used' },
      { label: 'Scan', time: 'O(n)', space: 'O(1)', note: 'one pass, one variable: last' },
      { label: 'Total', time: 'O(n log n)', space: 'O(n)', note: 'O(n) time if already sorted by finish' },
    ],
    complexityNote: '<p>The count of chosen activities can be found in O(1) extra space; storing them takes O(k) where k is the answer size.</p>',

    viz: [
      {
        title: 'Earliest finish first',
        legend: { current: 'activity being checked', found: 'taken', error: 'skipped (overlaps)' },
        inputs: [
          { name: 'starts', label: 'Start times', type: 'numbers', default: '1, 3, 0, 5, 3, 5, 6, 8, 8, 2, 12' },
          { name: 'finishes', label: 'Finish times', type: 'numbers', default: '4, 5, 6, 7, 9, 9, 10, 11, 12, 13, 14' },
        ],
        presets: [
          { label: 'Textbook (4 chosen)', values: { starts: '1, 3, 0, 5, 3, 5, 6, 8, 8, 2, 12', finishes: '4, 5, 6, 7, 9, 9, 10, 11, 12, 13, 14' } },
          { label: 'One huge blocker', values: { starts: '0, 1, 4, 7', finishes: '10, 4, 7, 10' } },
          { label: 'All overlap', values: { starts: '1, 2, 3, 4', finishes: '9, 8, 7, 6' } },
          { label: 'Back to back', values: { starts: '0, 3, 6, 9', finishes: '3, 6, 9, 12' } },
        ],
        random: () => {
          const n = util.randInt(6, 10), s = [], f = [];
          for (let i = 0; i < n; i++) { const a = util.randInt(0, 20); s.push(a); f.push(a + util.randInt(1, 8)); }
          return { starts: s.join(', '), finishes: f.join(', ') };
        },
        run: function* ({ starts, finishes }) {
          const iv = readIv(starts, finishes, false);
          const order = iv.map((_, i) => i).sort((a, b) => iv[a].e - iv[b].e || iv[a].s - iv[b].s);
          const rows = order.map((i) => iv[i]);
          const st = {};
          const chosen = [];
          const view = (cur) => {
            const rs = Object.assign({}, st);
            if (cur !== undefined) rs[cur] = 'current';
            return [board(rows, false, rs, 'Sorted by finish time (green = chosen, red = skipped)'),
              { kind: 'array', label: 'Chosen so far', items: chosen.length ? chosen.slice() : ['(none)'] }];
          };
          yield { line: 1, msg: `${rows.length} activities drawn as bars on a timeline. An activity ending at 5 does not clash with one starting at 5.`, vars: { n: rows.length }, views: [board(iv, false, {}, 'Input order (the sort comes next)')] };
          yield { line: 2, msg: 'Sort by <b>finish time</b>: whoever frees the room soonest goes first.', vars: { n: rows.length }, views: view() };
          let last = -Infinity;
          yield { line: 3, msg: 'Nothing chosen yet, so <code>last = -infinity</code>.', vars: { last: '-inf', chosen: 0 }, views: view() };
          for (let r = 0; r < rows.length; r++) {
            const a = rows[r];
            yield { line: [4, 5], msg: `Look at ${a.name} [${a.s},${a.e}). Is start ${a.s} &gt;= last (${last === -Infinity ? '-inf' : last})?`, vars: { a: a.name, start: a.s, last: last === -Infinity ? '-inf' : last, chosen: chosen.length }, views: view(r) };
            if (a.s >= last) {
              st[r] = 'found'; chosen.push(a.name); last = a.e;
              yield { line: 6, msg: `Yes. <b>Take ${a.name}</b>. The room is busy until ${last}.`, vars: { a: a.name, last, chosen: chosen.length }, views: view() };
            } else {
              st[r] = 'error';
              yield { line: 5, msg: `No: ${a.s} &lt; ${last}, so ${a.name} overlaps the last pick. <b>Skip</b> it.`, vars: { a: a.name, last, chosen: chosen.length }, views: view() };
            }
          }
          yield { line: 7, msg: `Done: <b>${chosen.length}</b> activities chosen: ${chosen.join(', ')}. No bigger clash-free set exists.`, vars: { answer: chosen.length }, views: view() };
        },
      },
      {
        title: 'Why not other rules?',
        legend: { found: 'taken by this rule', error: 'blocked by an overlap' },
        pseudocode: [
          'for each rule R in [earliest start, shortest, earliest finish]:',
          '  sort A by rule R',
          '  scan: take an activity if it does not overlap anything already taken',
          '  report how many were taken',
          'compare with the true optimum: only earliest finish always matches',
        ],
        inputs: [
          { name: 'starts', label: 'Start times', type: 'numbers', default: '0, 1, 4, 7, 11, 16, 19' },
          { name: 'finishes', label: 'Finish times', type: 'numbers', default: '10, 4, 7, 10, 17, 20, 25' },
        ],
        presets: [
          { label: 'Breaks start & shortest', values: { starts: '0, 1, 4, 7, 11, 16, 19', finishes: '10, 4, 7, 10, 17, 20, 25' } },
          { label: 'Shortest fails', values: { starts: '0, 5, 8', finishes: '6, 9, 14' } },
          { label: 'Start fails', values: { starts: '0, 2, 5, 8', finishes: '12, 4, 7, 11' } },
        ],
        random: () => {
          const n = util.randInt(6, 9), s = [], f = [];
          for (let i = 0; i < n; i++) { const a = util.randInt(0, 20); s.push(a); f.push(a + util.randInt(1, 9)); }
          return { starts: s.join(', '), finishes: f.join(', ') };
        },
        run: function* ({ starts, finishes }) {
          const iv = readIv(starts, finishes, false);
          const rules = [
            ['Earliest start', (a, b) => a.s - b.s || a.e - b.e],
            ['Shortest duration', (a, b) => (a.e - a.s) - (b.e - b.s) || a.s - b.s],
            ['Earliest finish', (a, b) => a.e - b.e || a.s - b.s],
          ];
          yield { line: 1, msg: 'Same scan, three different sort orders. Which picks the most?', vars: {}, views: [board(iv, false, {}, 'Input')] };
          const counts = {};
          for (const [name, cmp] of rules) {
            const rows = iv.slice().sort(cmp);
            yield { line: 2, msg: `Rule: <b>${name}</b>. Sorted order: ${rows.map((r) => r.name).join(' ')}.`, vars: { rule: name }, views: [board(rows, false, {}, 'Sorted by: ' + name)] };
            const taken = [], rs = {};
            let last = -Infinity;
            rows.forEach((r, i) => { if (r.s >= last) { rs[i] = 'found'; taken.push(r.name); last = r.e; } else rs[i] = 'error'; });
            counts[name] = taken.length;
            yield { line: [3, 4], msg: `${name} takes ${taken.length}: ${taken.join(', ') || '-'} (green = taken, red = blocked).`, vars: { rule: name, taken: taken.length }, views: [board(rows, false, rs, name + ' result'), { kind: 'kv', label: 'Counts so far', data: Object.assign({}, counts) }] };
          }
          const best = counts['Earliest finish'];
          const wrong = rules.slice(0, 2).filter(([n]) => counts[n] < best).map(([n]) => n);
          yield { line: 5, msg: wrong.length ? `<b>${wrong.join(' and ')}</b> found fewer than earliest finish (${best}). Earliest finish never loses.` : `All rules tie at ${best} here, but only earliest finish always wins. Try the other presets.`, vars: { optimum: best }, views: [{ kind: 'kv', label: 'Final counts', data: counts }] };
        },
      },
    ],

    quiz: [
      { q: 'Which sort key makes the greedy interval-scheduling algorithm correct?', options: ['Start time ascending', 'Duration ascending', 'Finish time ascending', 'Start time descending then duration'], answer: 2, explain: 'Taking the earliest-finishing activity leaves the most room for the rest; the exchange argument proves it is safe. Start time and duration both have counter-examples.' },
      { q: 'Activities [1,4), [3,5), [0,6), [5,7), [3,9). How many does earliest-finish-first choose (half-open intervals)?', options: ['1', '2', '3', '4'], answer: 1, explain: 'Sorted by finish: [1,4) taken (last=4); [3,5) and [0,6) start before 4, skipped; [5,7) taken (5>=4, last=7); [3,9) skipped. Total 2.' },
      { q: 'What is the time complexity of the algorithm on n unsorted activities?', options: ['O(n log n)', 'O(n)', 'O(n^2)', 'O(2^n)'], answer: 0, explain: 'The sort costs O(n log n); the single scan afterwards is only O(n).' },
      { q: 'Which rule is NOT guaranteed to give a maximum set of non-overlapping intervals?', options: ['Sort by finish, scan left to right', 'Sort by start descending, always take the one with the latest start that fits (scan from the right)', 'Sort by finish, scan and use start &gt;= last', 'Sort by start ascending and take whatever fits'], answer: 3, explain: 'Earliest start first is wrong: one long interval beginning at time 0 blocks many short ones. The second option is the mirror image of the correct algorithm (sweep from the right, latest start first) and is also optimal.' },
      { q: 'Each activity now has a profit and you want the maximum total profit of non-overlapping activities. What is the right approach?', options: ['The same greedy still works', 'Greedy fails; use DP (weighted interval scheduling)', 'Sort by profit descending and take greedily', 'It is NP-hard'], answer: 1, explain: 'With weights the earliest-finish choice is no longer safe (a cheap early activity can block a very valuable one). DP with binary search solves it in O(n log n); it is not NP-hard.' },
      { q: 'What is the role of the exchange argument in the proof?', options: ['It shows some optimal solution can be rewritten to start with the greedy choice without losing size', 'It shows the sort is stable', 'It shows the algorithm runs in O(n)', 'It shows no solution exists'], answer: 0, explain: 'Swap the first activity of any optimal solution for the earliest-finishing one: it finishes no later, so nothing conflicts and the size is unchanged. That is the greedy-choice property.' },
      { q: 'Meetings [1,3] and [3,5] are CLOSED intervals (they share time 3). What changes in the code?', options: ['Nothing', 'Use start &gt; last instead of start &gt;= last', 'Sort by start', 'Use last = start'], answer: 1, explain: 'With closed intervals touching at 3 conflict, so the next start must be strictly greater than the last finish.' },
    ],

    problems: [
      { title: 'Meeting Rooms', url: 'https://leetcode.com/problems/meeting-rooms/', difficulty: 'Easy', note: 'Sort by start; any overlap between neighbours means false.' },
      { title: 'Non-overlapping Intervals', url: 'https://leetcode.com/problems/non-overlapping-intervals/', difficulty: 'Medium', note: 'Answer is n minus the maximum kept; sort by end.' },
      { title: 'Minimum Number of Arrows to Burst Balloons', url: 'https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/', difficulty: 'Medium', note: 'Sort by end; shoot at the first end, skip all balloons it hits. Careful: touching counts as hit.' },
      { title: 'Maximum Number of Events That Can Be Attended', url: 'https://leetcode.com/problems/maximum-number-of-events-that-can-be-attended/', difficulty: 'Medium', note: 'Sweep days, keep a min-heap of end days.' },
      { title: 'Video Stitching', url: 'https://leetcode.com/problems/video-stitching/', difficulty: 'Medium', note: 'Greedy cover: always extend to the farthest reach.' },
      { title: 'Maximum Profit in Job Scheduling', url: 'https://leetcode.com/problems/maximum-profit-in-job-scheduling/', difficulty: 'Hard', note: 'The weighted version: greedy fails, use DP plus binary search.' },
    ],
  });

  // ───────────────────────────── merge-intervals ─────────────────────────────
  DSA.topic({
    id: 'merge-intervals',
    title: 'Merge Intervals',
    level: 'intermediate',
    minutes: 45,
    summary: 'Sort intervals by start, then sweep once, extending the last merged interval whenever the next one overlaps it.',
    tags: ['greedy', 'intervals', 'sorting', 'sweep line', 'meeting rooms'],
    prereqs: ['merge-sort', 'activity-selection'],

    glance: {
      idea: 'Sort intervals by <b>start</b>, then sweep once: if the next one starts inside the current block, stretch the block; otherwise begin a new block.',
      analogy: 'highlighting a page — overlapping highlighter strokes blur into one long stripe, and separate strokes stay separate.',
      steps: [
        'Sort intervals by start.',
        'Put the first interval into the output.',
        'For each next interval, compare its start with the <b>last output end</b>.',
        'If <code>start &lt;= lastEnd</code>: overlap, so <code>lastEnd = max(lastEnd, end)</code>.',
        'Else: gap, so append it as a new output interval.',
        'Cost: O(n log n) for the sort, O(n) for the sweep.',
      ],
      when: [
        'Words like "merge", "overlapping", "union of ranges", "busy times", "free slots".',
        'Input is unsorted intervals and order of answer is by position.',
        '"Minimum meeting rooms" = max overlap: sort starts and ends separately.',
      ],
      gotchas: [
        'Use <code>max</code> for the new end: the next interval may sit fully inside.',
        'Closed intervals merge when touching (<code>&lt;=</code>); half-open ones do not (<code>&lt;</code>).',
        'Copy intervals if the caller must keep the input unchanged.',
        'Sorting by end instead of start breaks the one-way sweep.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Fuse overlapping ranges into one.</p><div class="eg">[1,3] [2,6] [8,10]   →   [1,6] [8,10]</div><p>Calendars, text highlights and busy-time lists all need this. Two ranges <dfn title="their ranges share at least one point">overlap</dfn> when one begins no later than the other ends.</p>` },
      { title: 'Why order matters', html: `<p>If the list is shuffled, an interval might overlap one far away, so you would compare all pairs.</p><div class="eg">[8,10] [1,3] [2,6]   ← [2,6] matches [1,3], 2 slots away</div><p>The fix is one line: <b>sort by start</b>. Now neighbours are the only ones that can overlap.</p>` },
      { title: 'Carry one block', html: `<p>Walk left to right holding one open block, the <b>last output interval</b>.</p><div class="eg">block [1,3]   next [2,6]: 2 &lt;= 3, overlap
block [1,6]   next [8,10]: 8 &gt; 6, gap → new block</div><p>Overlap: stretch the block's end. Gap: close it, start a new one.</p>` },
      { title: 'Why max?', html: `<p>The next interval can be completely <i>inside</i> the block.</p><div class="eg">block [1,10]   next [2,3]
end = max(10, 3) = 10   (not 3!)</div><p>Writing <code>end = 3</code> would shrink the block and lose coverage. Always take the larger end.</p>` },
      { title: 'Cost and bonus', html: `<p>Sorting dominates: about <b>n log n</b>. 1,000 intervals ≈ 10,000 steps. The sweep is just n.</p><p><b>Bonus:</b> to count meeting rooms, sort starts and ends separately. A new start before the earliest end means one more room.</p>` },
      { title: 'Remember it', html: `<p class="big">“Sort by start; stretch the block or start a new one.”</p><p>Press <b>Play</b> and watch the output row grow underneath.</p>` },
    ],

    lesson: [
      {
        h: 'The problem and the key insight',
        html: `<p>You are given a list of intervals like <code>[1,3], [2,6], [8,10], [15,18]</code>. Overlapping intervals must be fused into one, so the answer is <code>[1,6], [8,10], [15,18]</code>. Calendars, genome ranges, IP ranges, highlighted text spans and "busy times" are all this problem.</p>
        <p>Why is it hard in raw form? Two intervals that overlap might be far apart in the input list. If the order is arbitrary, you may have to compare every pair, O(n^2). The key insight is a one-line trick: <b>sort by start time</b>. After sorting, an interval can only overlap with the interval group immediately before it, never with something further back that has already ended. So one left-to-right sweep with a single "current merged interval" is enough.</p>
        <div class="callout"><b>Mental model.</b> Walk along the number line from left to right. You hold one open "blob" <code>[curStart, curEnd]</code>. The next interval either starts inside the blob (extend the blob if it also sticks out to the right) or starts after it (close the blob, start a new one).</div>`,
      },
      {
        h: 'Algorithm and worked trace',
        html: `<ol><li>Sort the intervals by start (ties: any order).</li>
        <li>Put the first interval in the output list.</li>
        <li>For every next interval <code>[s, e]</code>, compare with the <i>last</i> interval in the output, <code>[ls, le]</code>:
          <ul><li>if <code>s &lt;= le</code> they overlap: set <code>le = max(le, e)</code>. The <code>max</code> matters, because the new interval might be completely inside the blob (<code>[1,10]</code> then <code>[2,3]</code>).</li>
          <li>else there is a gap: append <code>[s, e]</code> as a new output interval.</li></ul></li></ol>
        <p>Trace on <code>[8,10] [1,3] [15,18] [2,6] [17,20] [6,7]</code>. First sort: <code>[1,3] [2,6] [6,7] [8,10] [15,18] [17,20]</code>.</p>
        <table><tr><th>next</th><th>last output</th><th>test</th><th>result output</th></tr>
        <tr><td>[1,3]</td><td>(none)</td><td>first</td><td>[1,3]</td></tr>
        <tr><td>[2,6]</td><td>[1,3]</td><td>2 &lt;= 3 overlap, max(3,6)=6</td><td>[1,6]</td></tr>
        <tr><td>[6,7]</td><td>[1,6]</td><td>6 &lt;= 6 touches, max(6,7)=7</td><td>[1,7]</td></tr>
        <tr><td>[8,10]</td><td>[1,7]</td><td>8 &gt; 7 gap</td><td>[1,7] [8,10]</td></tr>
        <tr><td>[15,18]</td><td>[8,10]</td><td>15 &gt; 10 gap</td><td>[1,7] [8,10] [15,18]</td></tr>
        <tr><td>[17,20]</td><td>[15,18]</td><td>17 &lt;= 18, max(18,20)=20</td><td>[1,7] [8,10] [15,20]</td></tr></table>`,
      },
      {
        h: 'Why it is correct',
        html: `<p><b>Invariant.</b> After processing the first k intervals in sorted order, the output is exactly the merged form of those k intervals, and the last output interval has the largest right end seen so far.</p>
        <p><b>Why only the last output interval needs checking.</b> Let the next interval start at <code>s</code>. Because we sorted by start, <code>s</code> is at least every earlier start. The output intervals are disjoint and ordered; every earlier output interval ends before the last one starts (otherwise they would have been merged). The last one starts at or before <code>s</code>, so any earlier output interval ends before <code>s</code> too: there is nothing to overlap with except the last output interval. Hence one comparison decides everything.</p>
        <p><b>Why sorting by end would break it.</b> Intervals <code>[1,10]</code> and <code>[2,3]</code> sorted by end give <code>[2,3]</code> first, then <code>[1,10]</code>, whose start 1 is before the blob's start. You would need to extend left too and might swallow earlier output intervals. Sorting by start gives the "left edge never moves" guarantee, and that is what makes the sweep one-directional.</p>
        <p>Compare with Activity Selection: there we sorted by <i>finish</i> because we wanted to <i>select</i>; here we sort by <i>start</i> because we want to <i>sweep and union</i>. The sort key follows the question.</p>`,
      },
      {
        h: 'Edge cases and pitfalls',
        html: `<ul>
        <li><b>Touching intervals.</b> <code>[1,4]</code> and <code>[4,5]</code> are merged when the problem uses closed intervals (<code>s &lt;= le</code>). For half-open intervals (<code>[1,4)</code>, <code>[4,5)</code>) they do not overlap, so use <code>s &lt; le</code>. LeetCode 56 merges touching ones.</li>
        <li><b>Contained interval.</b> Without <code>max</code>, <code>[1,10] [2,3]</code> would wrongly shrink the end to 3.</li>
        <li><b>Empty input</b> returns empty; <b>single interval</b> returns itself.</li>
        <li><b>Mutation.</b> If you extend the interval object in place, remember it is also in the input list. Copy when the caller must keep the input.</li>
        <li><b>Integer overflow</b> in comparators: write <code>Integer.compare(a[0], b[0])</code>, not <code>a[0] - b[0]</code>, when values can be near the integer limits.</li>
        <li><b>Already sorted?</b> If the input is guaranteed sorted (Insert Interval), skip the sort and get O(n).</li></ul>`,
      },
      {
        h: 'Variants and how to recognise them',
        html: `<table><tr><th>Problem</th><th>Idea</th></tr>
        <tr><td>Insert Interval (sorted, disjoint list)</td><td>3 phases: copy all that end before the new one; merge all that overlap it; copy the rest. O(n).</td></tr>
        <tr><td>Meeting Rooms I</td><td>Sort by start; return false if any start is before the previous end.</td></tr>
        <tr><td>Meeting Rooms II (min rooms)</td><td>Maximum number of overlaps at any instant. Sort starts and ends separately and sweep two pointers (second visualizer tab), or use a min-heap of end times.</td></tr>
        <tr><td>Interval List Intersections</td><td>Two pointers over two sorted lists; the intersection is <code>[max(starts), min(ends)]</code>; advance the one that ends first.</td></tr>
        <tr><td>Employee Free Time</td><td>Merge all employees' busy intervals; the gaps are the free time.</td></tr>
        <tr><td>Remove Covered Intervals</td><td>Sort by start ascending, end descending; count those whose end exceeds the running maximum end.</td></tr>
        <tr><td>Car Pooling / My Calendar</td><td>Sweep line with +1 at start and -1 at end events.</td></tr></table>
        <p><b>Recognition.</b> Words like "overlapping", "merge ranges", "free slots", "conflicting bookings", "union of ranges". The first move is nearly always <b>sort by start</b>.</p>
        <p><b>Cost.</b> O(n log n) time from the sort, O(n) output space. The sweep itself is O(n).</p>`,
      },
    ],
    takeaways: [
      'Sort by <b>start</b>; then only the last merged interval can overlap the next one.',
      'Merge rule: <code>s &lt;= lastEnd</code> then <code>lastEnd = max(lastEnd, e)</code>; otherwise append.',
      'Always use <code>max</code> for the new end; the next interval may be fully contained.',
      'Closed intervals merge when touching (<code>&lt;=</code>); half-open ones do not (<code>&lt;</code>).',
      'Min meeting rooms = maximum overlap; sort starts and ends separately and sweep.',
    ],

    pseudocode: [
      'merge(A):',
      '  sort A by start',
      '  out = [A[0]]',
      '  for a in A[1:]:',
      '    last = out[-1]',
      '    if a.start <= last.end:',
      '      last.end = max(last.end, a.end)',
      '    else:',
      '      out.append(a)',
      '  return out',
    ],

    code: {
      python: `
def merge(intervals):
    """Merge overlapping CLOSED intervals; touching intervals ([1,4],[4,5]) merge too."""
    if not intervals:
        return []
    intervals = sorted(intervals, key=lambda iv: iv[0])
    out = [list(intervals[0])]               # copy so the input is not mutated
    for s, e in intervals[1:]:
        last = out[-1]
        if s <= last[1]:                     # overlaps (or touches) the current blob
            last[1] = max(last[1], e)        # max: the new interval may be contained
        else:
            out.append([s, e])               # gap -> start a new blob
    return out


print(merge([[8, 10], [1, 3], [15, 18], [2, 6], [17, 20], [6, 7]]))
assert merge([[8, 10], [1, 3], [15, 18], [2, 6], [17, 20], [6, 7]]) == [[1, 7], [8, 10], [15, 20]]
assert merge([[1, 10], [2, 3]]) == [[1, 10]]
assert merge([]) == [] and merge([[5, 6]]) == [[5, 6]]
`,
      java: `
import java.util.*;

public class MergeIntervals {
    static int[][] merge(int[][] intervals) {
        if (intervals.length == 0) return new int[0][];
        int[][] a = intervals.clone();
        Arrays.sort(a, (x, y) -> Integer.compare(x[0], y[0]));
        List<int[]> out = new ArrayList<>();
        out.add(new int[]{a[0][0], a[0][1]});
        for (int i = 1; i < a.length; i++) {
            int[] last = out.get(out.size() - 1);
            if (a[i][0] <= last[1]) {
                last[1] = Math.max(last[1], a[i][1]);   // extend the blob
            } else {
                out.add(new int[]{a[i][0], a[i][1]});    // gap: new blob
            }
        }
        return out.toArray(new int[0][]);
    }

    public static void main(String[] args) {
        int[][] r = merge(new int[][]{{8,10},{1,3},{15,18},{2,6},{17,20},{6,7}});
        for (int[] x : r) System.out.println(x[0] + " " + x[1]);   // 1 7 / 8 10 / 15 20
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

vector<vector<int>> mergeIntervals(vector<vector<int>> a) {
    if (a.empty()) return {};
    sort(a.begin(), a.end());                    // by start, then end
    vector<vector<int>> out{a[0]};
    for (size_t i = 1; i < a.size(); i++) {
        if (a[i][0] <= out.back()[1])
            out.back()[1] = max(out.back()[1], a[i][1]);   // overlap: extend
        else
            out.push_back(a[i]);                            // gap: new interval
    }
    return out;
}

int main() {
    auto r = mergeIntervals({{8,10},{1,3},{15,18},{2,6},{17,20},{6,7}});
    for (auto& x : r) cout << x[0] << " " << x[1] << "\\n";   // 1 7 / 8 10 / 15 20
}
`,
    },

    complexity: [
      { label: 'Sort', time: 'O(n log n)', space: 'O(1) or O(n)', note: 'dominates' },
      { label: 'Sweep', time: 'O(n)', space: 'O(n)', note: 'output list' },
      { label: 'Min meeting rooms (two sorted arrays)', time: 'O(n log n)', space: 'O(n)' },
    ],

    viz: [
      {
        title: 'Merge intervals',
        legend: { current: 'interval being checked', found: 'merged into the block', visited: 'started a new block', special: 'newest output block' },
        inputs: [
          { name: 'starts', label: 'Starts (closed intervals [s,e])', type: 'numbers', default: '8, 1, 15, 2, 17, 6' },
          { name: 'ends', label: 'Ends', type: 'numbers', default: '10, 3, 18, 6, 20, 7' },
        ],
        presets: [
          { label: 'Mixed', values: { starts: '8, 1, 15, 2, 17, 6', ends: '10, 3, 18, 6, 20, 7' } },
          { label: 'One swallows all', values: { starts: '2, 1, 4, 6', ends: '3, 12, 5, 8' } },
          { label: 'No overlaps', values: { starts: '10, 0, 5', ends: '12, 2, 7' } },
          { label: 'Touching chain', values: { starts: '1, 3, 5, 7', ends: '3, 5, 7, 9' } },
        ],
        random: () => {
          const n = util.randInt(5, 8), s = [], e = [];
          for (let i = 0; i < n; i++) { const a = util.randInt(0, 22); s.push(a); e.push(a + util.randInt(0, 6)); }
          return { starts: s.join(', '), ends: e.join(', ') };
        },
        run: function* ({ starts, ends }) {
          const iv = readIv(starts, ends, true);
          yield { line: 1, msg: `${iv.length} intervals as given. They overlap if they share even one point.`, vars: { n: iv.length }, views: [board(iv, true, {}, 'Input order')] };
          const rows = iv.slice().sort((a, b) => a.s - b.s || a.e - b.e);
          const rs = {};
          const out = [{ name: '1', s: rows[0].s, e: rows[0].e }];
          const outView = () => board(out, true, { [out.length - 1]: 'special' }, 'Merged output so far');
          const inView = (cur) => { const m = Object.assign({}, rs); if (cur !== undefined) m[cur] = 'current'; return board(rows, true, m, 'Sorted by start'); };
          yield { line: 2, msg: 'Sort by <b>start</b>. Now each interval can only touch the <i>last</i> output block.', vars: {}, views: [inView(), outView()] };
          rs[0] = 'found';
          yield { line: 3, msg: `Output starts with the first interval [${rows[0].s},${rows[0].e}].`, vars: { last: `[${out[0].s},${out[0].e}]` }, views: [inView(), outView()] };
          for (let i = 1; i < rows.length; i++) {
            const a = rows[i], last = out[out.length - 1];
            yield { line: [4, 5, 6], msg: `Next ${a.name} = [${a.s},${a.e}]. Compare start ${a.s} with last.end = ${last.e}.`, vars: { s: a.s, e: a.e, 'last.end': last.e, merged: out.length }, views: [inView(i), outView()] };
            if (a.s <= last.e) {
              const old = last.e;
              last.e = Math.max(last.e, a.e);
              rs[i] = 'found';
              yield { line: 7, msg: `${a.s} &lt;= ${old}: overlap. New end = bigger of ${old} and ${a.e} = <b>${last.e}</b>${a.e <= old ? ' (it was fully inside)' : ''}.`, vars: { 'last.end': last.e, merged: out.length }, views: [inView(), outView()] };
            } else {
              out.push({ name: String(out.length + 1), s: a.s, e: a.e });
              rs[i] = 'visited';
              yield { line: 9, msg: `${a.s} &gt; ${last.e}: a gap. Start a <b>new</b> block [${a.s},${a.e}].`, vars: { merged: out.length }, views: [inView(), outView()] };
            }
          }
          yield { line: 10, msg: `Result: ${out.map((o) => '[' + o.s + ',' + o.e + ']').join(' ')} (${out.length} interval${out.length > 1 ? 's' : ''}).`, vars: { answer: out.length }, views: [inView(), outView()] };
        },
      },
      {
        title: 'Min meeting rooms (sweep)',
        legend: { current: 'next start time', compare: 'earliest unfinished end' },
        pseudocode: [
          'minRooms(A):',
          '  starts = sorted(start of each a);  ends = sorted(end of each a)',
          '  rooms = 0;  j = 0',
          '  for i in 0..n-1:',
          '    if starts[i] < ends[j]:  rooms += 1      // nobody left yet: need a new room',
          '    else:  j += 1                            // someone left: reuse their room',
          '  return rooms',
        ],
        inputs: [
          { name: 'starts', label: 'Starts (half-open [s,e))', type: 'numbers', default: '0, 5, 15, 8, 12, 3' },
          { name: 'ends', label: 'Ends', type: 'numbers', default: '25, 10, 20, 14, 22, 9' },
        ],
        presets: [
          { label: 'Classic', values: { starts: '0, 5, 15', ends: '29, 10, 20' } },
          { label: 'All at once', values: { starts: '1, 1, 1, 1', ends: '5, 6, 7, 8' } },
          { label: 'Back to back', values: { starts: '0, 5, 10', ends: '5, 10, 15' } },
        ],
        random: () => {
          const n = util.randInt(5, 8), s = [], e = [];
          for (let i = 0; i < n; i++) { const a = util.randInt(0, 20); s.push(a); e.push(a + util.randInt(1, 9)); }
          return { starts: s.join(', '), ends: e.join(', ') };
        },
        run: function* ({ starts, ends }) {
          const iv = readIv(starts, ends, false);
          const S = iv.map((x) => x.s).sort((a, b) => a - b);
          const E = iv.map((x) => x.e).sort((a, b) => a - b);
          const n = iv.length;
          const views = (i, j, rooms) => [
            board(iv, false, {}, 'Meetings (half-open)'),
            { kind: 'array', label: 'starts (sorted)', items: S, pointers: i < n ? { i } : {}, states: i < n ? { [i]: 'current' } : {} },
            { kind: 'array', label: 'ends (sorted)', items: E, pointers: j < n ? { j } : {}, states: j < n ? { [j]: 'compare' } : {} },
            { kind: 'kv', label: 'Counter', data: { rooms } },
          ];
          yield { line: 2, msg: 'Sort start times and end times <b>separately</b>. We only count: started minus ended.', vars: {}, views: views(0, 0, 0) };
          let rooms = 0, j = 0;
          yield { line: 3, msg: 'rooms = 0, end pointer j = 0.', vars: { rooms, j }, views: views(0, 0, 0) };
          for (let i = 0; i < n; i++) {
            yield { line: [4, 5], msg: `Meeting starts at ${S[i]}. Has the earliest ending meeting (${E[j]}) finished yet? Is ${S[i]} &lt; ${E[j]}?`, vars: { i, j, rooms }, views: views(i, j, rooms) };
            if (S[i] < E[j]) {
              rooms++;
              yield { line: 5, msg: `Yes: nobody has left, so open a <b>new room</b>. rooms = ${rooms}.`, vars: { i, j, rooms }, views: views(i, j, rooms) };
            } else {
              j++;
              yield { line: 6, msg: `No: a meeting already ended, so reuse its room. rooms stays ${rooms}.`, vars: { i, j, rooms }, views: views(i, j, rooms) };
            }
          }
          yield { line: 7, msg: `Answer: <b>${rooms}</b> room${rooms > 1 ? 's' : ''} (most meetings running at once).`, vars: { answer: rooms }, views: views(n, j, rooms) };
        },
      },
    ],

    quiz: [
      { q: 'Merge <code>[1,3] [2,6] [8,10] [15,18]</code>. What is the result?', options: ['[1,3] [2,6] [8,10] [15,18]', '[1,10] [15,18]', '[1,6] [8,10] [15,18]', '[1,18]'], answer: 2, explain: '[1,3] and [2,6] overlap and become [1,6]; [8,10] and [15,18] are separated by gaps.' },
      { q: 'Why must the merge step use <code>max(last.end, e)</code> and not just <code>e</code>?', options: ['To avoid overflow', 'Because the list is sorted by end', 'It is only needed for half-open intervals', 'The new interval may lie completely inside the last one'], answer: 3, explain: 'For [1,10] followed by [2,3], assigning e would shrink the end to 3 and lose coverage.' },
      { q: 'What do you sort by, and why?', options: ['End time; it mirrors activity selection', 'Start time; then only the last output interval can overlap the next one', 'Length; short intervals first', 'Nothing; use a hash set'], answer: 1, explain: 'Sorting by start guarantees every earlier output interval ends before the last one starts, so one comparison per interval suffices.' },
      { q: 'Closed intervals [1,4] and [4,5]: what happens?', options: ['They merge into [1,5]', 'They stay separate', 'An error', 'They merge only if lengths are equal'], answer: 0, explain: 'They share the point 4, so with closed intervals s &lt;= last.end is true. (For half-open [1,4) and [4,5) they would stay separate.)' },
      { q: 'Time complexity of merging n intervals?', options: ['O(n)', 'O(n^2)', 'O(n log n)', 'O(n log^2 n)'], answer: 2, explain: 'The sort is O(n log n); the sweep after it is O(n).' },
      { q: 'Minimum meeting rooms for [0,30) [5,10) [15,20)?', options: ['1', '2', '3', '4'], answer: 1, explain: '[0,30) overlaps both others, but [5,10) and [15,20) do not overlap each other, so at most 2 are active at once.' },
      { q: 'In the two-array min-rooms sweep, when do we reuse a room?', options: ['starts[i] &gt;= ends[j]', 'starts[i] &lt; ends[j]', 'starts[i] == i', 'Never'], answer: 0, explain: 'If the earliest unfinished meeting ended at or before this start, its room is free (half-open intervals), so we advance j instead of adding a room.' },
    ],

    problems: [
      { title: 'Meeting Rooms', url: 'https://leetcode.com/problems/meeting-rooms/', difficulty: 'Easy', note: 'Sort by start; any adjacent overlap returns false.' },
      { title: 'Merge Intervals', url: 'https://leetcode.com/problems/merge-intervals/', difficulty: 'Medium', note: 'The topic problem. Touching intervals merge.' },
      { title: 'Insert Interval', url: 'https://leetcode.com/problems/insert-interval/', difficulty: 'Medium', note: 'Input is sorted: three phases, O(n).' },
      { title: 'Meeting Rooms II', url: 'https://leetcode.com/problems/meeting-rooms-ii/', difficulty: 'Medium', note: 'Two sorted arrays or a min-heap of end times.' },
      { title: 'Interval List Intersections', url: 'https://leetcode.com/problems/interval-list-intersections/', difficulty: 'Medium', note: 'Two pointers; advance the interval that ends first.' },
      { title: 'Remove Covered Intervals', url: 'https://leetcode.com/problems/remove-covered-intervals/', difficulty: 'Medium', note: 'Sort by start asc, end desc.' },
      { title: 'Employee Free Time', url: 'https://leetcode.com/problems/employee-free-time/', difficulty: 'Hard', note: 'Merge all busy intervals; gaps are free time (premium problem).' },
    ],
  });

  // ───────────────────────────── fractional-knapsack ─────────────────────────────
  const fkItems = (values, weights, cap) => {
    const n = values.length;
    if (n < 1 || n > 10) throw new Error('Use 1 to 10 items.');
    if (weights.length !== n) throw new Error('Values and weights must have the same length (got ' + n + ' and ' + weights.length + ').');
    if (!Number.isInteger(cap) || cap < 0 || cap > 200) throw new Error('Capacity must be a whole number from 0 to 200.');
    return values.map((v, i) => {
      if (!Number.isInteger(v) || v < 0 || v > 999) throw new Error('Values must be whole numbers from 0 to 999.');
      if (!Number.isInteger(weights[i]) || weights[i] < 1 || weights[i] > 200) throw new Error('Weights must be whole numbers from 1 to 200.');
      return { name: NAMES[i], v, w: weights[i], r: v / weights[i] };
    });
  };
  const r2 = (x) => Math.round(x * 100) / 100;
  const bar = (used, cap) => {
    const len = 24, f = cap === 0 ? len : Math.round((used / cap) * len);
    return `<p style="font-family:monospace">[${'█'.repeat(f)}${'░'.repeat(len - f)}] ${r2(used)} / ${cap} used</p>`;
  };
  const itemGrid = (rows, takenCol, rowStates, label) => ({
    kind: 'grid', label: label || 'Items sorted by value/weight (best first)', compact: true,
    cells: rows.map((it, i) => [it.w, it.v, r2(it.r), takenCol[i] === undefined ? '' : takenCol[i]]),
    rowLabels: rows.map((it) => it.name),
    colLabels: ['weight', 'value', 'v/w', 'taken'],
    states: Object.fromEntries(Object.entries(rowStates || {}).flatMap(([r, s]) => [0, 1, 2, 3].map((c) => [r + ',' + c, s]))),
  });

  DSA.topic({
    id: 'fractional-knapsack',
    title: 'Fractional Knapsack',
    level: 'intermediate',
    minutes: 40,
    summary: 'When items can be split, take them in decreasing value-per-weight order; this greedy is provably optimal, unlike for the 0/1 version.',
    tags: ['greedy', 'knapsack', 'ratio', 'exchange argument', 'sorting'],
    prereqs: ['activity-selection'],

    glance: {
      idea: 'When items can be <b>split</b>, fill the bag with the best value-per-weight first; only the last item may be partly taken.',
      analogy: 'filling a jar with spices priced differently — scoop the priciest-per-spoon spice first, and stop when the jar is full.',
      steps: [
        'Compute each item\'s ratio <code>value / weight</code>.',
        'Sort items by ratio, highest first.',
        'For each item: <code>take = min(weight, space left)</code>.',
        'Add <code>value × take / weight</code> to the total, and subtract <code>take</code> from the space.',
        'Stop when the bag is full or items run out. Cost O(n log n), all from the sort.',
      ],
      when: [
        '"You may take a fraction", liquids, powders, divisible goods, time shares.',
        'One scarce budget and "best return per unit" is the goal.',
        'Integer boxes of the same type (Maximum Units on a Truck) = same trick.',
      ],
      gotchas: [
        'Sort by <b>ratio</b>, not by value or weight alone.',
        '<b>0/1 knapsack</b> (no splitting) is NOT greedy: use DP.',
        'Compare ratios by cross-multiplying to dodge float errors.',
        'Zero weight: free item, take it first (or assume weight &gt; 0).',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">A bag holds 50 kg. What should you pack?</p><div class="eg">A: 60 gold, 10 kg
B: 100 gold, 20 kg
C: 120 gold, 30 kg</div><p>Each item has a <b>value</b> and a <b>weight</b>. Here you may take <i>part</i> of an item, like scooping gold dust. Maximize the value.</p>` },
      { title: 'Value per kilo', html: `<p>Space in the bag is what is scarce, so ask: <b>how much value does each kilo buy?</b></p><div class="eg">A: 60 / 10 = 6.0 per kg
B: 100 / 20 = 5.0 per kg
C: 120 / 30 = 4.0 per kg</div><p>This is the <dfn title="value divided by weight">ratio</dfn>. Higher is better.</p>` },
      { title: 'Fill best first', html: `<p>Sort by ratio, best first, and pour in. Space starts at 50.</p><div class="eg">A: all 10 kg  → +60   (40 left)
B: all 20 kg  → +100  (20 left)
C: 20 of 30   → +80   (0 left)
total = 240</div><p>Only the <b>last</b> item is ever cut.</p>` },
      { title: 'Why it works', html: `<p>Suppose you took some low-ratio item while a better one still had room.</p><p>Swap a small pinch of weight from the poor item to the good one. The bag stays equally full, but value goes <b>up</b>. So no best plan wastes space like that.</p><p>This swap only works because you can move <i>tiny</i> amounts.</p>` },
      { title: 'The 0/1 trap', html: `<p>If items cannot be split, the same greedy can lose.</p><div class="eg">W = 50
greedy: A + B = 160   (C will not fit)
best:   B + C = 220</div><p>Greedy wasted 20 kg of space. All-or-nothing items need <b>DP</b> (dynamic programming, a method taught later).</p>` },
      { title: 'Cost and recall', html: `<p>Sorting dominates: about <b>n log n</b>. 1,000 items ≈ 10,000 steps.</p><p class="big">“Best value per weight first; split the last one.”</p><p>Press <b>Play</b>, then try the 0/1 tab.</p>` },
    ],

    lesson: [
      {
        h: 'The problem and the intuition',
        html: `<p>A thief (or a packer, or an advertiser with a budget) has a bag with capacity <code>W</code>. There are <code>n</code> items; item <i>i</i> has a weight <code>w_i</code> and a value <code>v_i</code>. In the <b>fractional</b> knapsack, items are like gold dust or liquids: you may take <i>any fraction</i> of an item and get the same fraction of its value. Maximise total value without exceeding <code>W</code>.</p>
        <p><b>Intuition.</b> The bag's capacity is the scarce resource, and you want the most value per unit of that resource. Define the <b>density</b> (ratio) <code>v_i / w_i</code>. The best use of one more kilogram of capacity is always the densest item still available. So: sort by density, descending; pour items in until the bag is full; the last item may be taken only partly.</p>
        <div class="callout">Compare with Activity Selection: there the scarce resource was <i>time</i> and we sorted by finish time. Here the scarce resource is <i>weight</i> and we sort by value per weight. In greedy problems, ask: "what is the limited resource, and what ordering uses it most efficiently?"</div>`,
      },
      {
        h: 'Worked example',
        html: `<p>Capacity W = 50. Items (value, weight): A(60, 10), B(100, 20), C(120, 30).</p>
        <table><tr><th>item</th><th>value</th><th>weight</th><th>v/w</th></tr>
        <tr><td>A</td><td>60</td><td>10</td><td>6.0</td></tr><tr><td>B</td><td>100</td><td>20</td><td>5.0</td></tr><tr><td>C</td><td>120</td><td>30</td><td>4.0</td></tr></table>
        <p>Already in decreasing density: A, B, C.</p>
        <table><tr><th>step</th><th>remaining W</th><th>take</th><th>value gained</th><th>total</th></tr>
        <tr><td>A</td><td>50</td><td>all 10</td><td>60</td><td>60</td></tr>
        <tr><td>B</td><td>40</td><td>all 20</td><td>100</td><td>160</td></tr>
        <tr><td>C</td><td>20</td><td>20 of 30 (2/3)</td><td>120 * 20/30 = 80</td><td><b>240</b></td></tr></table>
        <p>The bag is exactly full and the answer is 240. Note how a fraction (2/3 of item C) appears only for the <i>last</i> item taken: at most one item is ever split.</p>`,
      },
      {
        h: 'Why it is correct (exchange argument)',
        html: `<p>Suppose an optimal solution <code>O</code> does not follow the greedy order. Then there are two items <i>i</i> and <i>j</i> with <code>ratio_i &gt; ratio_j</code> such that <code>O</code> takes some positive amount <code>x</code> of <i>j</i> while some of <i>i</i> is left behind (the bag is not forced to be full of i). Move a tiny amount <code>d</code> of weight from <i>j</i> to <i>i</i>: remove <code>d</code> weight of j (losing <code>d * ratio_j</code> value) and add <code>d</code> weight of i (gaining <code>d * ratio_i</code> value). The weight is unchanged, the value changes by <code>d * (ratio_i - ratio_j) &gt; 0</code>. That contradicts the optimality of <code>O</code>. So an optimal solution can never prefer a lower ratio while a higher-ratio item has room: the greedy order is optimal.</p>
        <p>Notice what made this proof work: we could move an <b>arbitrarily small</b> amount <code>d</code>. That is exactly what fractions give us, and exactly what the 0/1 version does <i>not</i> allow. Swapping whole items changes the weight, which may overflow the bag.</p>
        <p>Equivalent view: fractional knapsack is a linear program whose optimum is at a vertex with at most one fractional variable; the greedy finds it. It also gives an <b>upper bound</b> for the 0/1 problem (relaxation), which branch-and-bound solvers use.</p>`,
      },
      {
        h: 'The 0/1 trap: greedy fails when items cannot be split',
        html: `<p>In 0/1 knapsack each item is taken whole or not at all. Take the same example with W = 50. Greedy by ratio takes A (10) and B (20), total weight 30, value 160. C (weight 30) no longer fits (30 + 30 = 60 &gt; 50), so greedy stops at <b>160</b>. But the real optimum is B + C = weight 50, value <b>220</b>. Greedy loses because it filled the bag with "efficient" but small items and wasted 20 units of capacity.</p>
        <p>The ordering <code>fractional &gt;= optimal 0/1 &gt;= greedy 0/1</code> always holds (the second visualizer tab shows it). For 0/1 knapsack you need <b>dynamic programming</b> (O(nW) time), covered in the DP unit. Rule of thumb:</p>
        <ul><li>Can you split items, or is the quantity continuous (liquids, time shares, CPU slices)? Greedy by ratio.</li>
        <li>All-or-nothing items? DP (or, when all weights are equal, greedy by value is correct; when all values are equal, greedy by smallest weight maximises the item count).</li></ul>`,
      },
      {
        h: 'Edge cases, bugs, and interview recognition',
        html: `<ul>
        <li><b>Sort by ratio, not by value or weight alone.</b> Sorting by value takes C (120, weight 30) then B (100, weight 20) and gets only 220 instead of 240.</li>
        <li><b>Zero weight items</b> have infinite ratio; avoid division by zero (take them first, they are free) or assume w &gt; 0 as most problems do.</li>
        <li><b>Floating point.</b> Compare ratios with cross-multiplication <code>v1 * w2 &gt; v2 * w1</code> to avoid rounding. Print with the precision the problem states.</li>
        <li><b>Capacity larger than total weight</b>: you simply take everything; the loop ends with unused capacity.</li>
        <li><b>Stop early.</b> Once the remaining capacity is 0, break.</li>
        <li><b>Ties in ratio</b> are harmless; any order gives the same total.</li></ul>
        <p><b>Recognition.</b> "You may take a fraction", "liquids", "continuous", "maximise profit per unit", "buy as much of the cheapest resource first", "assign budget to the best return rate". Typical applications: loading cargo or filling a budget with divisible goods, and LeetCode 1710 "Maximum Units on a Truck" (fractional knapsack with integer boxes: all boxes of one type share the same ratio, so you sort the types by units per box). The same "sort by ratio" move also drives harder problems such as Minimum Cost to Hire K Workers.</p>
        <p><b>Cost.</b> Sorting O(n log n) + scan O(n) = O(n log n). If you only need the answer you can even avoid the full sort with a quickselect-style weighted median in O(n).</p>`,
      },
    ],
    takeaways: [
      'Sort by <b>value/weight descending</b> and fill the bag; split only the last item taken.',
      'Optimal because moving weight from a lower-ratio item to a higher-ratio one strictly increases value (possible only when splitting is allowed).',
      'Greedy by ratio is <b>wrong for 0/1 knapsack</b>: use DP there.',
      'O(n log n) time for the sort, O(1) extra space. Compare ratios with cross-multiplication to avoid floats.',
    ],

    pseudocode: [
      'fractionalKnapsack(items, W):',
      '  sort items by value/weight, descending',
      '  total = 0',
      '  for item in items:',
      '    if W == 0: break',
      '    take = min(item.weight, W)',
      '    total += item.value * take / item.weight',
      '    W -= take',
      '  return total',
    ],

    code: {
      python: `
def fractional_knapsack(items, W):
    """items: list of (value, weight) with weight > 0. Returns the maximum total value."""
    total = 0.0
    for v, w in sorted(items, key=lambda it: it[0] / it[1], reverse=True):  # densest first
        if W <= 0:
            break
        take = min(w, W)             # whole item, or whatever still fits
        total += v * take / w
        W -= take
    return total


items = [(60, 10), (100, 20), (120, 30)]
print(fractional_knapsack(items, 50))   # 240.0
assert abs(fractional_knapsack(items, 50) - 240.0) < 1e-9
assert fractional_knapsack(items, 5) == 30.0          # 5/10 of the densest item
assert fractional_knapsack(items, 1000) == 280.0      # everything fits
`,
      java: `
import java.util.*;

public class FractionalKnapsack {
    // items[i] = {value, weight}
    static double solve(int[][] items, int W) {
        int[][] a = items.clone();
        // compare v1/w1 > v2/w2 via cross-multiplication (no floating point in the comparator)
        Arrays.sort(a, (x, y) -> Long.compare((long) y[0] * x[1], (long) x[0] * y[1]));
        double total = 0;
        for (int[] it : a) {
            if (W == 0) break;
            int take = Math.min(it[1], W);
            total += (double) it[0] * take / it[1];
            W -= take;
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println(solve(new int[][]{{60,10},{100,20},{120,30}}, 50));  // 240.0
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// items[i] = {value, weight}, weight > 0
double fractionalKnapsack(vector<pair<int,int>> items, int W) {
    sort(items.begin(), items.end(), [](auto& a, auto& b) {
        return (long long)a.first * b.second > (long long)b.first * a.second;   // higher v/w first
    });
    double total = 0;
    for (auto& [v, w] : items) {
        if (W == 0) break;
        int take = min(w, W);
        total += (double)v * take / w;
        W -= take;
    }
    return total;
}

int main() {
    cout << fractionalKnapsack({{60,10},{100,20},{120,30}}, 50) << "\\n";   // 240
}
`,
    },

    complexity: [
      { label: 'Sort by ratio', time: 'O(n log n)', space: 'O(1) or O(n)' },
      { label: 'Fill the bag', time: 'O(n)', space: 'O(1)' },
      { label: 'Total', time: 'O(n log n)', space: 'O(n)', note: 'compare with 0/1 knapsack DP: O(nW)' },
    ],

    viz: [
      {
        title: 'Fill by density',
        legend: { current: 'item being considered', found: 'taken whole', special: 'taken in part' },
        inputs: [
          { name: 'values', label: 'Values', type: 'numbers', default: '60, 100, 120' },
          { name: 'weights', label: 'Weights', type: 'numbers', default: '10, 20, 30' },
          { name: 'cap', label: 'Capacity W', type: 'number', default: '50' },
        ],
        presets: [
          { label: 'Classic (W=50)', values: { values: '60, 100, 120', weights: '10, 20, 30', cap: '50' } },
          { label: 'Five items', values: { values: '24, 15, 25, 15, 10', weights: '12, 5, 10, 3, 8', cap: '20' } },
          { label: 'Everything fits', values: { values: '10, 20, 30', weights: '1, 2, 3', cap: '100' } },
          { label: 'Zero capacity', values: { values: '10, 20', weights: '1, 2', cap: '0' } },
        ],
        random: () => {
          const n = util.randInt(4, 7);
          return { values: util.randArray(n, 5, 120).join(', '), weights: util.randArray(n, 2, 30).join(', '), cap: String(util.randInt(10, 60)) };
        },
        run: function* ({ values, weights, cap }) {
          const items = fkItems(values, weights, cap);
          const rows = items.slice().sort((a, b) => b.v * a.w - a.v * b.w || a.name.localeCompare(b.name));
          const taken = {}, rst = {};
          let W = cap, total = 0;
          const views = () => [itemGrid(rows, taken, rst), { kind: 'text', html: bar(cap - W, cap) }, { kind: 'kv', label: 'State', data: { 'capacity left': W, 'total value': r2(total) } }];
          yield { line: 1, msg: `${rows.length} items, bag holds ${cap}. v/w = value you get per unit of weight.`, vars: { W, total: 0 }, views: [itemGrid(items, {}, {}, 'Items as given'), { kind: 'text', html: bar(0, cap) }] };
          yield { line: 2, msg: 'Sort by <b>v/w, highest first</b>: best value per weight goes in first.', vars: { W, total: 0 }, views: views() };
          yield { line: 3, msg: 'total = 0.', vars: { W, total }, views: views() };
          let broke = false;
          for (let i = 0; i < rows.length; i++) {
            const it = rows[i];
            rst[i] = 'current';
            if (W === 0) {
              yield { line: [4, 5], msg: 'No space left: the bag is full, stop.', vars: { W, total: r2(total) }, views: views() };
              delete rst[i]; broke = true; break;
            }
            yield { line: 4, msg: `Next best: ${it.name} (value ${it.v}, weight ${it.w}, v/w = ${r2(it.r)}). Space left: ${W}.`, vars: { item: it.name, W, total: r2(total) }, views: views() };
            const take = Math.min(it.w, W);
            yield { line: 6, msg: `Take ${take}${take < it.w ? ' (only part of it fits)' : ' (all of it fits)'}.`, vars: { item: it.name, take, W, total: r2(total) }, views: views() };
            const gain = it.v * take / it.w;
            total += gain; W -= take;
            taken[i] = take === it.w ? 'all ' + it.w : `${take} of ${it.w} (${r2(take / it.w)})`;
            rst[i] = take === it.w ? 'found' : 'special';
            yield { line: [7, 8], msg: `Gain ${it.v} × ${take}/${it.w} = ${r2(gain)}. Total = ${r2(total)}, space left = ${W}.`, vars: { item: it.name, take, W, total: r2(total) }, views: views() };
          }
          if (!broke) yield { line: 9, msg: `All items done. Best value = <b>${r2(total)}</b>${W > 0 ? ` (everything fit, ${W} space left)` : ''}.`, vars: { answer: r2(total) }, views: views() };
          else yield { line: 9, msg: `Maximum value = <b>${r2(total)}</b>.`, vars: { answer: r2(total) }, views: views() };
        },
      },
      {
        title: 'Greedy fails for 0/1',
        legend: { current: 'item being considered', found: 'greedy took it', error: 'did not fit', path: 'in the true best set' },
        pseudocode: [
          'greedy01(items, W):  // sort by v/w, take whole items that still fit',
          '  for item in items sorted by v/w desc:',
          '    if item.weight <= W: take it whole, W -= weight   else skip',
          'optimal01 = best of all 2^n subsets (what DP computes)',
          'fractional = the greedy from the first tab (splitting allowed)',
          'always: fractional >= optimal01 >= greedy01',
        ],
        inputs: [
          { name: 'values', label: 'Values', type: 'numbers', default: '60, 100, 120' },
          { name: 'weights', label: 'Weights', type: 'numbers', default: '10, 20, 30' },
          { name: 'cap', label: 'Capacity W', type: 'number', default: '50' },
        ],
        presets: [
          { label: 'Classic gap', values: { values: '60, 100, 120', weights: '10, 20, 30', cap: '50' } },
          { label: 'Greedy lucky', values: { values: '10, 8, 3', weights: '5, 4, 3', cap: '9' } },
          { label: 'Small gap', values: { values: '11, 10, 6', weights: '6, 5, 4', cap: '10' } },
        ],
        random: () => {
          const n = util.randInt(4, 6);
          return { values: util.randArray(n, 5, 100).join(', '), weights: util.randArray(n, 3, 25).join(', '), cap: String(util.randInt(15, 40)) };
        },
        run: function* ({ values, weights, cap }) {
          const items = fkItems(values, weights, cap);
          const rows = items.slice().sort((a, b) => b.v * a.w - a.v * b.w || a.name.localeCompare(b.name));
          const n = rows.length;
          const taken = {}, rst = {};
          let W = cap, g = 0;
          yield { line: 1, msg: `Same items, bag ${cap}, but now no splitting: <b>all or nothing</b>. Try greedy first.`, vars: { W }, views: [itemGrid(rows, {}, {})] };
          for (let i = 0; i < n; i++) {
            const it = rows[i];
            rst[i] = 'current';
            yield { line: 2, msg: `Look at ${it.name} (weight ${it.w}, value ${it.v}). Space left ${W}.`, vars: { W, greedy: g }, views: [itemGrid(rows, taken, rst)] };
            if (it.w <= W) { W -= it.w; g += it.v; rst[i] = 'found'; taken[i] = 'yes'; yield { line: 3, msg: `Fits: take ${it.name}. Value so far ${g}, space left ${W}.`, vars: { W, greedy: g }, views: [itemGrid(rows, taken, rst)] }; }
            else { rst[i] = 'error'; taken[i] = 'no'; yield { line: 3, msg: `${it.w} &gt; ${W}: does not fit, skip ${it.name}.`, vars: { W, greedy: g }, views: [itemGrid(rows, taken, rst)] }; }
          }
          let best = -1, bestMask = 0;
          for (let m = 0; m < (1 << n); m++) {
            let w = 0, v = 0;
            for (let i = 0; i < n; i++) if (m >> i & 1) { w += rows[i].w; v += rows[i].v; }
            if (w <= cap && v > best) { best = v; bestMask = m; }
          }
          const ost = {}, otaken = {};
          rows.forEach((_, i) => { if (bestMask >> i & 1) { ost[i] = 'path'; otaken[i] = 'yes'; } else otaken[i] = 'no'; });
          yield { line: 4, msg: `Trying every combination (${1 << n}): the true best is <b>${best}</b> (highlighted). Greedy got <b>${g}</b>${g < best ? ', so greedy <b>lost</b> here' : ', so greedy got lucky (try the Classic preset)'}.`, vars: { greedy01: g, optimal01: best }, views: [itemGrid(rows, otaken, ost, 'Optimal 0/1 selection')] };
          let Wf = cap, fr = 0;
          for (const it of rows) { const t = Math.min(it.w, Wf); fr += it.v * t / it.w; Wf -= t; }
          yield { line: [5, 6], msg: `With splitting, greedy reaches <b>${r2(fr)}</b>. So ${r2(fr)} &gt;= ${best} (best) &gt;= ${g} (greedy).`, vars: { fractional: r2(fr), optimal01: best, greedy01: g }, views: [{ kind: 'kv', label: 'Comparison', data: { 'fractional greedy': r2(fr), 'optimal 0/1': best, 'greedy 0/1': g } }] };
        },
      },
    ],

    quiz: [
      { q: 'In fractional knapsack, which ordering makes greedy optimal?', options: ['Highest value first', 'Lowest weight first', 'Highest value/weight first', 'Highest weight first'], answer: 2, explain: 'Each unit of capacity should buy the most value, which is the density v/w.' },
      { q: 'Items (value, weight): (10,2), (15,5), (20,4). Capacity 6. Maximum fractional value?', options: ['30', '35', '37.5', '45'], answer: 0, explain: 'Densities: 5.0, 3.0, 5.0. Take (10,2) and (20,4): weight 6 fills the bag, value 30. The density-3 item is never reached.' },
      { q: 'Why does greedy by ratio fail for the 0/1 knapsack?', options: ['It cannot sort', 'It runs in exponential time', 'Ratios are undefined', 'You cannot split the last item, so capacity can be wasted and a different combination is better'], answer: 3, explain: 'With A(60,10), B(100,20), C(120,30) and W=50 greedy gets 160 but B+C gives 220.' },
      { q: 'Time complexity of fractional knapsack greedy?', options: ['O(n)', 'O(n log n)', 'O(nW)', 'O(2^n)'], answer: 1, explain: 'The sort by density dominates; the fill pass is linear. O(nW) is the 0/1 DP.' },
      { q: 'How many items can be taken only partially in the greedy solution?', options: ['Any number', 'None', 'At most one', 'Exactly one, always'], answer: 2, explain: 'Items are taken whole in density order until one does not fit; that one is split and the bag is then full, so at most one item is fractional.' },
      { q: 'Why is the exchange argument valid here but not for 0/1?', options: ['Moving an arbitrarily small amount of weight between items is allowed, so the value strictly improves with no overflow', 'Because values are integers', 'Because sorting is stable', 'It is valid for both'], answer: 0, explain: 'Splitting lets us shift tiny weight d from low density to high density; whole-item swaps change total weight and may exceed the capacity.' },
    ],

    problems: [
      { title: 'Maximum Units on a Truck', url: 'https://leetcode.com/problems/maximum-units-on-a-truck/', difficulty: 'Easy', note: 'Fractional knapsack with integer boxes: sort by units per box.' },
      { title: 'Fractional Knapsack (GeeksforGeeks)', url: 'https://www.geeksforgeeks.org/fractional-knapsack-problem/', difficulty: 'Medium', note: 'The textbook problem.' },
      { title: 'Minimum Cost to Hire K Workers', url: 'https://leetcode.com/problems/minimum-cost-to-hire-k-workers/', difficulty: 'Hard', note: 'Sort by wage/quality ratio plus a max-heap: a ratio-greedy in disguise.' },
      { title: 'Boats to Save People', url: 'https://leetcode.com/problems/boats-to-save-people/', difficulty: 'Medium', note: 'Greedy pairing heaviest with lightest after sorting.' },
      { title: 'Assign Cookies', url: 'https://leetcode.com/problems/assign-cookies/', difficulty: 'Easy', note: 'Sort both lists; give the smallest sufficient cookie to the least greedy child.' },
      { title: 'Partition Equal Subset Sum', url: 'https://leetcode.com/problems/partition-equal-subset-sum/', difficulty: 'Medium', note: 'A 0/1 subset problem where greedy fails and DP is needed.' },
    ],
  });

  // ───────────────────────────── huffman-coding ─────────────────────────────
  const disp = (c) => (c === ' ' ? '␣' : c);
  // Leaves for a text, sorted by (freq, char). Node: {id, f, ch?, left?, right?, ord}
  function hLeaves(text) {
    if (text.length < 1 || text.length > 60) throw new Error('Use a text of 1 to 60 characters.');
    const freq = {};
    for (const c of text) freq[c] = (freq[c] || 0) + 1;
    const chars = Object.keys(freq).sort();
    if (chars.length > 10) throw new Error('Use at most 10 distinct characters (got ' + chars.length + ').');
    const leaves = chars.map((c, i) => ({ id: 'n' + i, f: freq[c], ch: c, ord: i }));
    leaves.sort((a, b) => a.f - b.f || a.ord - b.ord);
    return { freq, leaves, count: chars.length };
  }
  const hSort = (h) => h.sort((a, b) => a.f - b.f || a.ord - b.ord);
  const hLabel = (n) => (n.ch !== undefined ? disp(n.ch) + ':' + n.f : String(n.f));
  function hTree(n) {
    if (n.ch !== undefined) return { id: n.id, label: hLabel(n) };
    return { id: n.id, label: String(n.f), left: hTree(n.left), right: hTree(n.right) };
  }
  function hForest(heap) {
    if (heap.length === 1) return hTree(heap[0]);
    return { id: 'forest', label: 'forest', children: heap.map(hTree) };
  }
  function hCodes(root) {
    const codes = {};
    (function walk(n, p) { if (n.ch !== undefined) codes[n.ch] = p || '0'; else { walk(n.left, p + '0'); walk(n.right, p + '1'); } })(root, '');
    return codes;
  }
  function hBuild(leaves) {
    const heap = hSort(leaves.map((x) => Object.assign({}, x)));
    let ord = leaves.length;
    while (heap.length > 1) {
      const a = heap.shift(), b = heap.shift();
      heap.push({ id: 'n' + ord, f: a.f + b.f, left: a, right: b, ord });
      ord++; hSort(heap);
    }
    return heap[0];
  }
  const hRandom = () => {
    const alpha = 'abcdefg'.slice(0, util.randInt(3, 6));
    let s = '';
    const n = util.randInt(12, 24);
    for (let i = 0; i < n; i++) s += alpha[Math.min(alpha.length - 1, Math.floor(Math.abs(util.randInt(0, 99) - util.randInt(0, 99)) / 100 * alpha.length * 1.4))];
    return { text: s };
  };

  DSA.topic({
    id: 'huffman-coding',
    title: 'Huffman Coding',
    level: 'intermediate',
    minutes: 50,
    summary: 'Build an optimal prefix code by repeatedly merging the two least frequent symbols; common letters get short codes.',
    tags: ['greedy', 'huffman', 'compression', 'heap', 'prefix code', 'binary tree'],
    prereqs: ['binary-heap', 'binary-tree-basics', 'fractional-knapsack'],

    glance: {
      idea: 'Shrink text by giving <b>common letters short bit codes</b>. Build the codes by repeatedly merging the two rarest items into one, forming a tree.',
      analogy: 'Morse code — the very common "e" is a single dot, the rare "q" is long.',
      steps: [
        'Count how often each character appears.',
        'Put every character in a min-heap (always pops the smallest) as a one-node tree, keyed by count.',
        'Pop the two smallest; make a parent whose count is their sum; push it back.',
        'Repeat until one tree is left: the root. That is k − 1 merges, O(k log k) total.',
        'Read codes from the root: left edge = 0, right edge = 1. Each leaf\'s path is its code.',
      ],
      when: [
        'Compression, "optimal prefix code", "variable-length encoding".',
        '"Repeatedly combine the two smallest, cost = their sum" (connect sticks, optimal file merge).',
        'Heap-based simulations such as Last Stone Weight (same pop-two pattern).',
      ],
      gotchas: [
        'Ties give different trees but the <b>same total length</b>.',
        'A single distinct symbol needs a special code, e.g. <code>0</code>.',
        'Total cost = sum of all internal node weights.',
        'The decoder needs the tree (or counts) as well as the bits.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Store text in fewer bits.</p><div class="eg">ASCII: every letter = 8 bits (a bit is one 0 or 1)
"aaaaab" = 6 × 8 = 48 bits</div><p>But <b>a</b> is far more common than <b>b</b>. Give common letters short codes, rare ones long codes, and the total shrinks.</p>` },
      { title: 'No code may start another', html: `<p>Short and long codes can confuse the reader.</p><div class="eg">a=0  b=01  c=1
"01" = b?  or a then c?</div><p>The fix is a <dfn title="no code is the beginning of another code">prefix code</dfn>. Then the first match while reading bits is always right. A tree gives this: letters sit only at <b>leaves</b>.</p>` },
      { title: 'Merge the rarest two', html: `<p>Counts: <code>a:5 b:2 c:1 d:1</code>. Repeat: take the two smallest and join them.</p><div class="eg">c1 + d1 → (2)
b2 + (2) → (4)
a5 + (4) → (9)  root</div><p>Rare letters get merged first, so they end up <b>deepest</b>.</p>` },
      { title: 'Read the codes', html: `<p>Left edge = 0, right edge = 1. Follow the path to each letter.</p><div class="eg">a = 0      (depth 1)
b = 10
c = 110
d = 111</div><p>Frequent <b>a</b> costs 1 bit. Rare ones cost 3. Total here: 5×1 + 2×2 + 1×3 + 1×3 = <b>15 bits</b>, against 72 in ASCII. (Which side is 0 is your choice; only the lengths matter.)</p>` },
      { title: 'Decode', html: `<p>Start at the root. Read a bit: 0 goes left, 1 goes right. On reaching a leaf, write its letter and jump back to the root.</p><div class="eg">bits 0 10 111 0 → a b d a</div><p>No guessing needed, because no code is the start of another.</p>` },
      { title: 'Cost and recall', html: `<p>A <dfn title="a pile that hands you its smallest item quickly">heap</dfn> hands over the smallest item in about log k steps, so each merge costs log k. For k distinct symbols: about <b>k log k</b> steps. 256 symbols ≈ 2,000 steps.</p><p class="big">“Merge the two rarest until one tree is left.”</p><p>Press <b>Play</b> and watch the forest join up.</p>` },
    ],

    lesson: [
      {
        h: 'The compression idea',
        html: `<p>Text is normally stored with a <b>fixed-length</b> code: ASCII uses 8 bits for every character, whether it is the very common <code>e</code> or the rare <code>z</code>. That is wasteful. If <code>e</code> appears 100 times more often than <code>z</code>, give <code>e</code> a 1 or 2 bit code and <code>z</code> a long one. The total length shrinks. This is called a <b>variable-length code</b>, and Morse code is the famous example.</p>
        <p>Variable lengths bring a problem: how does the decoder know where one symbol ends? With codes <code>a=0, b=01, c=1</code>, the bits <code>01</code> could be the single symbol <code>b</code> or the two symbols <code>a</code> then <code>c</code>: ambiguous. The fix is a <b>prefix code</b> (prefix-free): <i>no codeword is a prefix of another</i>. Then you read bits until they match a codeword, and that match is unambiguous.</p>
        <p>Prefix codes are exactly the leaves of a binary tree: left edge = bit 0, right edge = bit 1, a symbol sits at a leaf, its code is the path from the root. Since symbols are only at leaves, no codeword can be the prefix of another. The cost of the whole message is <code>sum over symbols (frequency * depth of its leaf)</code>. <b>Huffman's problem:</b> given symbol frequencies, find the binary tree minimising that cost. David Huffman solved it in 1952 as a student, with a greedy algorithm.</p>`,
      },
      {
        h: 'The algorithm',
        html: `<ol><li>Create one leaf node per symbol with its frequency. Put all nodes in a <b>min-heap</b> keyed by frequency.</li>
        <li>While more than one node remains: pop the two nodes with the <b>smallest</b> frequencies, <code>a</code> and <code>b</code>. Create a new internal node with frequency <code>a.f + b.f</code> and children <code>a</code> (left) and <code>b</code> (right). Push it back.</li>
        <li>The last node is the root. Walk the tree: left = 0, right = 1; the path to each leaf is its code.</li></ol>
        <p><b>Worked example</b> (the classic): <code>a:45 b:13 c:12 d:16 e:9 f:5</code>, 100 characters.</p>
        <table><tr><th>step</th><th>heap (sorted)</th><th>action</th></tr>
        <tr><td>0</td><td>f5 e9 c12 b13 d16 a45</td><td>start</td></tr>
        <tr><td>1</td><td>c12 b13 (fe)14 d16 a45</td><td>merge f5 + e9 = 14</td></tr>
        <tr><td>2</td><td>(fe)14 d16 (cb)25 a45</td><td>merge c12 + b13 = 25</td></tr>
        <tr><td>3</td><td>(cb)25 (fed)30 a45</td><td>merge 14 + d16 = 30</td></tr>
        <tr><td>4</td><td>a45 (cbfed)55</td><td>merge 25 + 30 = 55</td></tr>
        <tr><td>5</td><td>root 100</td><td>merge a45 + 55 = 100</td></tr></table>
        <p>Codes: <code>a=0, c=100, b=101, d=111, f=1100, e=1101</code>. Cost = 45*1 + 12*3 + 13*3 + 16*3 + 5*4 + 9*4 = <b>224 bits</b>, against 300 bits for a fixed 3-bit code (a 25% saving). Notice the rare letters f and e are the deepest, the common a is at depth 1. Also notice that the total cost equals the <b>sum of all internal node frequencies</b> (14+25+30+55+100 = 224): each merge adds its weight once, because every leaf below the new node gets one bit longer.</p>`,
      },
      {
        h: 'Why merging the two smallest is optimal',
        html: `<p><b>Lemma 1 (greedy choice).</b> Let <code>x</code> and <code>y</code> be the two least frequent symbols. Then some optimal tree has <code>x</code> and <code>y</code> as <b>sibling leaves at the maximum depth</b>.</p>
        <p><i>Exchange proof.</i> Take any optimal tree. Let <code>p</code> and <code>q</code> be two sibling leaves at the deepest level (they exist: in an optimal tree every internal node has two children, otherwise you could shorten a code). Swap <code>x</code> with <code>p</code>. Since <code>f(x) &lt;= f(p)</code> and <code>depth(x) &lt;= depth(p)</code>, the cost changes by <code>(f(x) - f(p)) * (depth(p) - depth(x)) &lt;= 0</code>: it cannot get worse. Do the same for <code>y</code> and <code>q</code>. Now x and y are the deepest siblings and the cost is still optimal. QED.</p>
        <p><b>Lemma 2 (optimal substructure).</b> Replace <code>x</code> and <code>y</code> by one new symbol <code>z</code> with <code>f(z) = f(x) + f(y)</code>. An optimal tree for the smaller alphabet, with <code>z</code> expanded back into two leaves, is optimal for the original. The cost differs by exactly <code>f(x) + f(y)</code> (one extra level for both), independent of the shape, so minimising one minimises the other.</p>
        <p>By induction on the alphabet size, repeated merging yields an optimal prefix code. Remember the structure: <b>greedy choice + optimal substructure</b>, the same two-part proof as in Activity Selection.</p>
        <div class="callout warn">Huffman is optimal among <i>symbol-by-symbol prefix codes</i>. It is not the best possible compressor: arithmetic coding and context models beat it by treating groups of symbols. Its length is within 1 bit per symbol of the entropy bound.</div>`,
      },
      {
        h: 'Implementation details, edge cases, decoding',
        html: `<ul>
        <li><b>Data structure.</b> A min-heap gives O(log n) pop and push, so n symbols cost O(n log n). If the leaves are already sorted by frequency you can do it in O(n) with two queues (leaves and merged nodes; merged weights come out in non-decreasing order).</li>
        <li><b>Ties.</b> When two frequencies are equal, different tie-breaks give <i>different trees and different codes</i>, but always the <i>same total cost</i>. Do not rely on a specific code table unless the problem fixes tie-breaking (canonical Huffman).</li>
        <li><b>One distinct symbol.</b> A text like <code>aaaa</code> gives a single-node tree with an empty code. Special-case it to the code <code>0</code>.</li>
        <li><b>Zero frequency</b> symbols are excluded.</li>
        <li><b>Decoding.</b> Start at the root; read a bit, go left on 0 and right on 1; on reaching a leaf output its symbol and jump back to the root. Time O(length of the bitstring). The second visualizer tab shows this.</li>
        <li><b>You must transmit the tree</b> (or the frequencies, or the canonical code lengths) together with the data. For short messages that overhead can exceed the saving.</li>
        <li><b>Left/right convention</b> is arbitrary; swapping children gives an equally good code.</li></ul>
        <p>Where it is used: the entropy-coding stage of DEFLATE (gzip, zip, PNG), JPEG, MP3 and many other formats.</p>`,
      },
      {
        h: 'Interview recognition and cost',
        html: `<p>Pure "build the Huffman tree" questions appear occasionally, but the <b>pattern</b> shows up everywhere: <i>repeatedly combine the two smallest items using a heap, where each combination costs the sum</i>. Examples: "minimum cost to connect sticks / ropes" (cost of joining two ropes is their sum, so the total is the sum of all internal node weights of a Huffman tree), "optimal merge pattern" for files, and "last stone weight"-style heap simulations.</p>
        <p><b>Complexity.</b> n distinct symbols: O(n log n) time (n-1 merges, each two pops and one push, each O(log n)); O(n) space for the heap and tree. Encoding a text of length L costs O(L) after the table exists. For a 256-symbol alphabet the tree building is a constant.</p>
        <p><b>Relation to other topics.</b> It needs the <i>binary heap</i> to be efficient; it is a greedy proved by exchange; and the final tree is a full binary tree (every internal node has exactly two children), so a tree with n leaves has n - 1 internal nodes, a fact that bounds the loop to n - 1 iterations.</p>`,
      },
    ],
    takeaways: [
      'Prefix code = symbols at the leaves of a binary tree; left = 0, right = 1; no code is a prefix of another.',
      'Huffman: repeatedly pop the two smallest frequencies, merge them under a new node, push back, until one node remains.',
      'Cost = sum of (frequency x depth) = sum of all internal node weights. Rare symbols end up deepest.',
      'Correct by exchange argument (two rarest are deepest siblings) plus optimal substructure. Ties change the codes but never the total cost.',
      'O(n log n) with a heap for n distinct symbols; decoding is O(bits).',
    ],

    pseudocode: [
      'huffman(freq):',
      '  heap = min-heap of a leaf (char, count) for every character',
      '  while heap has more than one node:',
      '    a = pop smallest;  b = pop second smallest',
      '    m = Node(freq = a.f + b.f, left = a, right = b)',
      '    push(m)',
      '  root = pop()',
      '  assign codes: left edge = 0, right edge = 1, read path to each leaf',
    ],

    code: {
      python: `
import heapq
from collections import Counter


def huffman_codes(text):
    freq = Counter(text)
    # heap entries: (frequency, tie-breaker, tree); a tree is a char (leaf) or a (left, right) pair
    heap = [(f, i, ch) for i, (ch, f) in enumerate(sorted(freq.items()))]
    heapq.heapify(heap)
    if len(heap) == 1:                       # single symbol: give it code "0"
        return {heap[0][2]: "0"}
    nxt = len(heap)
    while len(heap) > 1:
        f1, _, a = heapq.heappop(heap)       # two smallest
        f2, _, b = heapq.heappop(heap)
        heapq.heappush(heap, (f1 + f2, nxt, (a, b)))
        nxt += 1
    codes = {}

    def walk(node, prefix):
        if isinstance(node, str):
            codes[node] = prefix
        else:
            walk(node[0], prefix + "0")
            walk(node[1], prefix + "1")

    walk(heap[0][2], "")
    return codes


def decode(bits, codes):
    rev = {c: ch for ch, c in codes.items()}
    out, cur = [], ""
    for b in bits:
        cur += b
        if cur in rev:                       # prefix-free: first match is the symbol
            out.append(rev[cur])
            cur = ""
    return "".join(out)


text = "abracadabra"
codes = huffman_codes(text)
print(codes)
bits = "".join(codes[c] for c in text)
assert sum(len(codes[c]) for c in text) == 23        # optimal cost for this text
assert decode(bits, codes) == text
`,
      java: `
import java.util.*;

public class Huffman {
    static class Node {
        int f, order; char ch; Node left, right;
        Node(int f, int order, char ch) { this.f = f; this.order = order; this.ch = ch; }
        Node(int f, int order, Node l, Node r) { this.f = f; this.order = order; left = l; right = r; }
        boolean leaf() { return left == null; }
    }

    static Map<Character, String> codes(String text) {
        TreeMap<Character, Integer> freq = new TreeMap<>();
        for (char c : text.toCharArray()) freq.merge(c, 1, Integer::sum);
        PriorityQueue<Node> pq = new PriorityQueue<>(
            (a, b) -> a.f != b.f ? Integer.compare(a.f, b.f) : Integer.compare(a.order, b.order));
        int order = 0;
        for (var e : freq.entrySet()) pq.add(new Node(e.getValue(), order++, e.getKey()));
        Map<Character, String> res = new TreeMap<>();
        if (pq.size() == 1) { res.put(pq.peek().ch, "0"); return res; }
        while (pq.size() > 1) {
            Node a = pq.poll(), b = pq.poll();           // two smallest
            pq.add(new Node(a.f + b.f, order++, a, b));
        }
        walk(pq.poll(), "", res);
        return res;
    }

    static void walk(Node n, String prefix, Map<Character, String> res) {
        if (n.leaf()) { res.put(n.ch, prefix); return; }
        walk(n.left, prefix + "0", res);
        walk(n.right, prefix + "1", res);
    }

    public static void main(String[] args) {
        System.out.println(codes("abracadabra"));
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int f, order; char ch; Node *l = nullptr, *r = nullptr;
};
struct Cmp {
    bool operator()(Node* a, Node* b) const {      // priority_queue is a max-heap, so invert
        return a->f != b->f ? a->f > b->f : a->order > b->order;
    }
};

void walk(Node* n, string p, map<char, string>& out) {
    if (!n->l) { out[n->ch] = p.empty() ? "0" : p; return; }
    walk(n->l, p + "0", out);
    walk(n->r, p + "1", out);
}

map<char, string> huffman(const string& text) {
    map<char, int> freq;
    for (char c : text) freq[c]++;
    priority_queue<Node*, vector<Node*>, Cmp> pq;
    int order = 0;
    for (auto& [c, f] : freq) pq.push(new Node{f, order++, c});
    while (pq.size() > 1) {
        Node* a = pq.top(); pq.pop();
        Node* b = pq.top(); pq.pop();
        Node* m = new Node{a->f + b->f, order++, 0};
        m->l = a; m->r = b;
        pq.push(m);
    }
    map<char, string> out;
    walk(pq.top(), "", out);          // memory is leaked here for brevity
    return out;
}

int main() {
    for (auto& [c, code] : huffman("abracadabra")) cout << c << " " << code << "\\n";
}
`,
    },

    complexity: [
      { label: 'Count frequencies', time: 'O(L)', space: 'O(k)', note: 'L = text length, k = distinct symbols' },
      { label: 'Build tree (heap)', time: 'O(k log k)', space: 'O(k)', note: 'k - 1 merges' },
      { label: 'Build tree (sorted input, two queues)', time: 'O(k)', space: 'O(k)' },
      { label: 'Encode / decode', time: 'O(L) / O(bits)', space: 'O(1) extra', note: 'after the table / tree exists' },
    ],

    viz: [
      {
        title: 'Build the tree',
        legend: { compare: 'two smallest, being merged', found: 'new merged node', done: 'letter (leaf) with a code' },
        inputs: [{ name: 'text', label: 'Text (at most 10 distinct characters)', type: 'string', default: 'abracadabra' }],
        presets: [
          { label: 'abracadabra', values: { text: 'abracadabra' } },
          { label: 'mississippi', values: { text: 'mississippi' } },
          { label: 'Skewed', values: { text: 'aaaaaaaabbbbccd' } },
          { label: 'Uniform (balanced)', values: { text: 'aabbccdd' } },
        ],
        random: hRandom,
        run: function* ({ text }) {
          const { freq, leaves, count } = hLeaves(text);
          const heap = hSort(leaves.map((x) => Object.assign({}, x)));
          let ord = leaves.length;
          const qView = (hl) => ({ kind: 'queue', label: 'Min-heap (smallest at the front)', items: heap.map(hLabel), states: hl || {} });
          const fv = () => ({ kind: 'kv', label: 'Frequencies', data: Object.fromEntries(Object.entries(freq).map(([c, f]) => [disp(c), f])) });
          const tView = (states) => ({ kind: 'tree', label: 'Forest of partial trees', root: hForest(heap), states: states || {} });
          yield { line: [1, 2], msg: `Count the letters in "${DSA.esc(text)}": ${count} different one${count > 1 ? 's' : ''}. Each starts as its own one-node tree.`, vars: { symbols: count, length: text.length }, views: [fv(), qView(), tView()] };
          if (count === 1) {
            const only = leaves[0];
            yield { line: 7, msg: `Only one letter (${disp(only.ch)}). Nothing to merge; its code is <b>0</b>.`, vars: {}, views: [fv(), { kind: 'kv', label: 'Codes', data: { [disp(only.ch)]: '0' } }] };
            return;
          }
          let step = 0;
          while (heap.length > 1) {
            step++;
            yield { line: 3, msg: `Step ${step}: ${heap.length} trees left. Merge two more.`, vars: { step, 'heap size': heap.length }, views: [qView(), tView()] };
            const a = heap.shift(), b = heap.shift();
            yield { line: 4, msg: `Take the two rarest: <b>${hLabel(a)}</b> and <b>${hLabel(b)}</b> (counts ${a.f} and ${b.f}).`, vars: { a: a.f, b: b.f }, views: [qView(), { kind: 'tree', label: 'Forest (popped trees highlighted)', root: hForest(heap.concat([a, b])), states: { [a.id]: 'compare', [b.id]: 'compare' } }] };
            const m = { id: 'n' + ord, f: a.f + b.f, left: a, right: b, ord };
            ord++;
            yield { line: 5, msg: `Join them under a new node: ${a.f} + ${b.f} = <b>${m.f}</b>. Left edge = 0, right edge = 1.`, vars: { merged: m.f }, views: [qView(), { kind: 'tree', label: 'Forest', root: hForest(heap.concat([m])), states: { [m.id]: 'found' } }] };
            heap.push(m); hSort(heap);
            yield { line: 6, msg: `Put the new node back in line, sorted by count (${m.f}).`, vars: { merged: m.f, 'heap size': heap.length }, views: [qView({ [heap.indexOf(m)]: 'found' }), tView({ [m.id]: 'found' })] };
          }
          const root = heap[0];
          yield { line: 7, msg: `One tree left. The root count ${root.f} = total letters.`, vars: { root: root.f }, views: [tView()] };
          const codes = hCodes(root);
          const bitsTotal = Object.keys(freq).reduce((s, c) => s + freq[c] * codes[c].length, 0);
          const fixed = text.length * Math.max(1, Math.ceil(Math.log2(count)));
          const st = {};
          const mark = (n) => { if (n.ch !== undefined) st[n.id] = 'done'; else { mark(n.left); mark(n.right); } };
          mark(root);
          yield { line: 8, msg: `Codes read off the tree. Size = <b>${bitsTotal}</b> bits (fixed codes: ${fixed}; ASCII: ${text.length * 8}). Common letters got the shortest codes.`, vars: { huffmanBits: bitsTotal, fixedBits: fixed }, views: [tView(st), { kind: 'kv', label: 'Codes (0 = left, 1 = right)', data: Object.fromEntries(Object.keys(codes).sort((a, b) => codes[a].length - codes[b].length || a.localeCompare(b)).map((c) => [disp(c), codes[c]])) }, fv()] };
        },
      },
      {
        title: 'Encode & decode',
        legend: { found: 'letter just found', current: 'where we are in the tree', path: 'bits read so far' },
        pseudocode: [
          'codes = huffman(text)          // built as in the first tab',
          'bits  = concat(codes[ch] for ch in text)',
          'node = root',
          'for bit in bits:',
          '  node = node.left if bit == 0 else node.right',
          '  if node is a leaf: emit node.char; node = root',
          'decoded text equals the original (prefix-free, so no ambiguity)',
        ],
        inputs: [{ name: 'text', label: 'Text (2 to 12 chars, 2+ distinct)', type: 'string', default: 'abacabad' }],
        presets: [
          { label: 'abacabad', values: { text: 'abacabad' } },
          { label: 'banana', values: { text: 'banana' } },
          { label: 'hello', values: { text: 'hello' } },
        ],
        random: () => ({ text: 'ab' + Array.from({ length: util.randInt(4, 8) }, () => 'aaabbcd'[util.randInt(0, 6)]).join('') }),
        run: function* ({ text }) {
          if (text.length < 2 || text.length > 12) throw new Error('Use 2 to 12 characters.');
          const { leaves, count } = hLeaves(text);
          if (count < 2) throw new Error('Need at least 2 distinct characters.');
          const root = hBuild(leaves);
          const codes = hCodes(root);
          const tree = hTree(root);
          const codeKv = (hl) => ({ kind: 'kv', label: 'Code table', data: Object.fromEntries(Object.keys(codes).sort().map((c) => [disp(c), codes[c]])), states: hl || {} });
          yield { line: 1, msg: 'This code table comes from the tree built in the first tab.', vars: { distinct: count }, views: [{ kind: 'tree', label: 'Huffman tree', root: tree }, codeKv()] };
          let bits = '';
          for (let i = 0; i < text.length; i++) {
            bits += codes[text[i]];
            yield { line: 2, msg: `Encode '${disp(text[i])}' as <b>${codes[text[i]]}</b>. Bitstring so far: ${bits}`, vars: { char: disp(text[i]), code: codes[text[i]], bits: bits.length }, views: [codeKv({ [disp(text[i])]: 'found' }), { kind: 'array', label: 'Text', items: text.split('').map(disp), states: { [i]: 'current' } }, { kind: 'text', html: `<p style="font-family:monospace;word-break:break-all">${bits}</p>` }] };
          }
          yield { line: 3, msg: `Now decode the ${bits.length} bits using only the tree. Start at the top.`, vars: { bits: bits.length }, views: [{ kind: 'tree', label: 'Huffman tree', root: tree, states: { [root.id]: 'current' } }] };
          let node = root, out = '', path = [root.id];
          const pst = () => Object.fromEntries(path.map((id) => [id, 'path']));
          for (let i = 0; i < bits.length; i++) {
            const bit = bits[i];
            yield { line: 4, msg: `Read bit ${i + 1}/${bits.length}: <b>${bit}</b> (${bit === '0' ? 'go left' : 'go right'}).`, vars: { bit, i, decoded: out }, views: [{ kind: 'tree', label: 'Huffman tree', root: tree, states: Object.assign(pst(), { [node.id]: 'current' }) }, { kind: 'text', html: `<p style="font-family:monospace;word-break:break-all">${bits.slice(0, i)}<b>[${bit}]</b>${bits.slice(i + 1)}</p><p>Decoded so far: <b>${DSA.esc(out) || '(nothing)'}</b></p>` }] };
            node = bit === '0' ? node.left : node.right;
            path.push(node.id);
            if (node.ch !== undefined) {
              out += node.ch;
              yield { line: 6, msg: `Reached letter <b>${disp(node.ch)}</b>. Write it down, go back to the top.`, vars: { bit, decoded: out }, views: [{ kind: 'tree', label: 'Huffman tree', root: tree, states: Object.assign(pst(), { [node.id]: 'found' }) }, { kind: 'text', html: `<p>Decoded so far: <b>${DSA.esc(out)}</b></p>` }] };
              node = root; path = [root.id];
            } else {
              yield { line: 5, msg: `Not a letter yet: keep reading bits.`, vars: { bit, decoded: out }, views: [{ kind: 'tree', label: 'Huffman tree', root: tree, states: Object.assign(pst(), { [node.id]: 'current' }) }] };
            }
          }
          yield { line: 7, msg: `Decoded <b>${DSA.esc(out)}</b> ${out === text ? '= the original text. No guessing, since no code starts another.' : '(mismatch, this should never happen)'} ${bits.length} bits vs ${text.length * 8} in ASCII.`, vars: { ok: out === text }, views: [{ kind: 'tree', label: 'Huffman tree', root: tree }, codeKv()] };
        },
      },
    ],

    quiz: [
      { q: 'In Huffman coding, which two nodes are merged at each step?', options: ['The two largest frequencies', 'The two smallest frequencies', 'The smallest and the largest', 'Two random nodes'], answer: 1, explain: 'Merging the two rarest symbols makes them the deepest siblings, which is optimal by the exchange argument.' },
      { q: 'Frequencies a:5, b:9, c:12, d:13, e:16, f:45. What is the frequency of the root and the first merged node?', options: ['100 and 14', '100 and 21', '90 and 14', '100 and 25'], answer: 0, explain: 'The first merge is the two smallest, 5 + 9 = 14. The root always equals the sum of all frequencies = 5+9+12+13+16+45 = 100.' },
      { q: 'What does "prefix code" mean?', options: ['All codes have the same length', 'Codes start with 0', 'No codeword is a prefix of any other codeword', 'Codes are sorted alphabetically'], answer: 2, explain: 'This is what makes decoding unambiguous: once the bits read so far match a codeword, that is the symbol. It corresponds to symbols being only at leaves of the tree.' },
      { q: 'Time complexity of building the tree for k distinct symbols using a binary heap?', options: ['O(k)', 'O(k^2)', 'O(2^k)', 'O(k log k)'], answer: 3, explain: 'k - 1 merges, each with two pops and one push at O(log k).' },
      { q: 'For frequencies a:1, b:1, c:2, d:4, what is the total encoded cost (sum of freq x code length)?', options: ['8', '14', '16', '20'], answer: 1, explain: 'Merge a+b=2; merge 2+c(2)=4; merge 4+d(4)=8. Internal node weights: 2+4+8 = 14. (Codes: d=1 bit x4, c=2 bits x2, a,b=3 bits x1 each: 4+4+3+3 = 14.)' },
      { q: 'Two different implementations of Huffman produce different code tables for the same text. What is true?', options: ['Both give the same total encoded length', 'One must be wrong', 'The longer one is better', 'They produce different decodable texts'], answer: 0, explain: 'Ties in frequency can be broken either way and give different but equally optimal trees; the total cost is identical.' },
      { q: 'How many internal nodes does the Huffman tree for k distinct symbols (k &gt;= 2) have?', options: ['k', '2k', 'k - 1', 'k / 2'], answer: 2, explain: 'Each merge removes two trees and adds one, so k leaves need exactly k - 1 merges; every internal node has two children (a full binary tree).' },
    ],

    problems: [
      { title: 'Last Stone Weight', url: 'https://leetcode.com/problems/last-stone-weight/', difficulty: 'Easy', note: 'Heap simulation: warm-up for "pop two, push result".' },
      { title: 'Minimum Cost to Connect Sticks', url: 'https://leetcode.com/problems/minimum-cost-to-connect-sticks/', difficulty: 'Medium', note: 'This is exactly Huffman: always join the two shortest (premium problem).' },
      { title: 'Reorganize String', url: 'https://leetcode.com/problems/reorganize-string/', difficulty: 'Medium', note: 'Max-heap on counts; greedy placement of the most frequent letters.' },
      { title: 'Huffman Coding (GeeksforGeeks)', url: 'https://www.geeksforgeeks.org/huffman-coding-greedy-algo-3/', difficulty: 'Medium', note: 'Textbook version with code assignment.' },
      { title: 'Optimal Merge Pattern (GeeksforGeeks)', url: 'https://www.geeksforgeeks.org/optimal-file-merge-patterns/', difficulty: 'Medium', note: 'Merge files of different sizes with minimum total cost: same as Huffman.' },
      { title: 'Top K Frequent Elements', url: 'https://leetcode.com/problems/top-k-frequent-elements/', difficulty: 'Medium', note: 'Frequency counting plus heap, the first half of Huffman.' },
    ],
  });

  // ───────────────────────────── greedy-patterns ─────────────────────────────
  DSA.topic({
    id: 'greedy-patterns',
    title: 'Greedy Patterns: Jump Game, Gas Station, Task Scheduler',
    level: 'intermediate',
    minutes: 55,
    summary: 'Three classic interview greedy problems that share one idea: keep a single running quantity (farthest reach, tank, max frequency) and discard hopeless prefixes.',
    tags: ['greedy', 'jump game', 'gas station', 'task scheduler', 'proof', 'interview'],
    prereqs: ['activity-selection', 'merge-intervals', 'fractional-knapsack'],

    glance: {
      idea: 'Many greedy problems boil down to <b>one running number</b> (farthest reach, fuel tank, busiest task count) that you update in a single pass.',
      analogy: 'a hiker keeping just one number in mind: how far can I get from here? Update it at each stop.',
      steps: [
        '<b>Jump Game:</b> <code>farthest = 0</code>. For each <code>i</code>: if <code>i &gt; farthest</code> you are stuck, else <code>farthest = max(farthest, i + nums[i])</code>. Reaching <code>n - 1</code> means true.',
        '<b>Gas Station:</b> if total gas &lt; total cost, answer -1. Else add <code>gas - cost</code> to a tank; below 0 means <code>start = i + 1</code>, tank = 0.',
        '<b>Task Scheduler:</b> answer = <code>max(len, (maxF - 1) * (n + 1) + k)</code>, with k tasks tied at max frequency.',
        'Justify it: exchange argument, "stays ahead", or a counting bound. Jump Game and Gas Station: O(n) time, O(1) space.',
      ],
      when: [
        '"Can you reach the end?" or "minimum jumps" over an array.',
        'Circular route, "find the starting point" with a running balance.',
        'Cooldown or spacing between equal items, "minimum time".',
        'State after each step fits in one number: try greedy, hunt for a counter-example.',
      ],
      gotchas: [
        'Jump Game: forgetting the <code>i &gt; farthest</code> check.',
        'Gas Station: forgetting the total-sum check, or not resetting the tank.',
        'Task Scheduler: take <code>max</code> with the task count, since no idle may be needed.',
        'Passing samples is not a proof. Coins {1,3,4}, amount 6 fools greedy.',
      ],
    },
    story: [
      { title: 'The shared trick', html: `<p class="big">Keep ONE number. Update it as you scan.</p><p>Three classic puzzles use this: <b>Jump Game</b>, <b>Gas Station</b> and <b>Task Scheduler</b>. Each one runs in a single pass, with no extra memory.</p>` },
      { title: 'Jump Game', html: `<p>Each <code>nums[i]</code> is the longest jump from spot i. Can you reach the last spot?</p><div class="eg">nums = 2 3 1 1 4
i=0: farthest = 2
i=1: farthest = 4  ≥ 4 (the last spot), yes!</div><p>If <code>i</code> ever passes <code>farthest</code>, you are stuck. Answer: no.</p>` },
      { title: 'Gas Station', html: `<p>Stations in a circle. At each, you gain gas and pay a driving cost. Which start finishes the loop?</p><div class="eg">net = gas - cost = -2 -2 -2 3 3
tank hits &lt; 0 at 0, 1, 2 → restart at 3</div><p>If the tank goes negative, none of the stations since the start can work. Restart <b>after</b> it. If total gas is less than total cost, no start works.</p>` },
      { title: 'Task Scheduler', html: `<p>One task per time slot. The same task needs <code>n</code> slots of rest between runs.</p><div class="eg">AAABBB, n=2
A B _ A B _ A B   → 8 slots</div><p>The busiest task decides the length: <code>(maxF-1)×(n+1) + k</code>, where maxF = how often the busiest task appears and k = how many tasks tie for that. Few kinds of task? Idle slots fill the gaps. With plenty of tasks, the answer is just the task count.</p>` },
      { title: 'Is greedy even safe?', html: `<p>Ask: <b>could a best-now move hurt later?</b> Try a tiny counter-example.</p><div class="eg">coins 1, 3, 4   make 6
greedy: 4+1+1 = 3 coins
best:   3+3   = 2 coins</div><p>If greedy breaks, use DP (dynamic programming: try every option, remember results). If you cannot break it, look for a proof.</p>` },
      { title: 'Cost and recall', html: `<p>All three run in about <b>n</b> steps with a few variables. 1,000 items ≈ 1,000 steps.</p><p class="big">“One number, one pass. Prove it or test it.”</p><p>Use the three visualizer tabs, one per puzzle.</p>` },
    ],

    lesson: [
      {
        h: 'How to think about a greedy problem',
        html: `<p>The earlier topics gave you proofs. Real interviews give you a new problem, and you must decide quickly: is greedy right, and which greedy? A practical checklist:</p>
        <ol><li><b>Find the single quantity that matters.</b> Jump Game: the farthest index reachable. Gas Station: the current tank. Task Scheduler: the most frequent task. If the whole state after a decision can be summarised by one number, greedy is plausible.</li>
        <li><b>Ask "does a locally best move ever hurt later?"</b> Try to build a counter-example on 3 to 5 elements. If you cannot, look for a proof.</li>
        <li><b>Prove it with one of three standard arguments:</b>
          <ul><li><b>Exchange argument</b>: transform any optimal solution into the greedy one without making it worse (Activity Selection, Huffman).</li>
          <li><b>Greedy stays ahead</b>: show by induction that after each step the greedy partial solution is at least as good as any other (Jump Game: its reach is the maximum reach).</li>
          <li><b>Structural / lower-bound argument</b>: the answer is bounded below by a formula and the greedy meets it (Task Scheduler).</li></ul></li>
        <li><b>Sort or scan in the right order</b>, and keep the loop O(n) or O(n log n).</li></ol>
        <div class="callout warn"><b>When greedy fails.</b> Coin change with coins {1, 3, 4} and amount 6: greedy takes 4 + 1 + 1 (3 coins) but 3 + 3 uses only 2. 0/1 knapsack and longest path are other classic failures. If you can build a small counter-example, switch to DP. Never trust a greedy because it passes the samples.</div>
        <p>This topic walks through three problems; each tab of the visualizer runs one of them.</p>`,
      },
      {
        h: 'Jump Game: farthest reach',
        html: `<p><b>Problem (LeetCode 55).</b> <code>nums[i]</code> is the maximum jump length from index <code>i</code>. Starting at index 0, can you reach the last index? Example: <code>[2,3,1,1,4]</code> yes (0 to 1 to 4); <code>[3,2,1,0,4]</code> no (every path ends stuck at index 3, whose jump length is 0).</p>
        <p><b>Greedy.</b> You do not need to choose a path. Keep <code>farthest</code>, the largest index you could possibly have reached. Scan <code>i</code> from left to right. If <code>i &gt; farthest</code>, index <code>i</code> is unreachable and so is everything after it: return false. Otherwise update <code>farthest = max(farthest, i + nums[i])</code>. If <code>farthest &gt;= n - 1</code> return true.</p>
        <p><b>Why correct (stays ahead).</b> Invariant: every index <code>0..farthest</code> is reachable. This holds initially (0 is reachable). If index <code>i &lt;= farthest</code> is reachable, then every index up to <code>i + nums[i]</code> is reachable by jumping any shorter distance, so the reachable prefix grows to <code>max(farthest, i + nums[i])</code>. Reachability is a contiguous prefix, so one number describes the whole set. O(n) time, O(1) space.</p>
        <p><b>Jump Game II (minimum jumps)</b> uses the same idea in BFS layers: <code>curEnd</code> is the end of the current layer, <code>farthest</code> the end of the next one; each time <code>i</code> passes <code>curEnd</code>, increment jumps and set <code>curEnd = farthest</code>. For <code>[2,3,1,1,4]</code>: layer 1 reaches index 2, layer 2 reaches 4, so 2 jumps.</p>
        <p><b>Bugs.</b> Forgetting the <code>i &gt; farthest</code> check (you would "jump" from an unreachable index). Returning at <code>i == n-1</code> after the loop instead of early exit is fine; both are correct. A single element array is trivially true.</p>`,
      },
      {
        h: 'Gas Station: discard failing prefixes',
        html: `<p><b>Problem (LeetCode 134).</b> There are <code>n</code> stations on a circle. <code>gas[i]</code> is the fuel you get at station <i>i</i>; <code>cost[i]</code> is the fuel needed to drive from <i>i</i> to <i>i+1</i>. Starting with an empty tank, find the station from which you can complete the loop, or -1. LeetCode guarantees that a solution, if it exists, is unique (in general several starts can tie, for example when every net value is 0).</p>
        <p><b>Brute force</b> tries every start: O(n^2). <b>Greedy</b> uses two facts.</p>
        <ul><li><b>Fact 1.</b> If <code>sum(gas) &lt; sum(cost)</code> the answer is -1 (not enough fuel in total). If <code>sum(gas) &gt;= sum(cost)</code> a valid start <i>exists</i>.</li>
        <li><b>Fact 2.</b> Suppose you start at <code>s</code> and your tank first goes negative when trying to leave station <code>i</code>. Then <i>no station in <code>s..i</code> can be a valid start</i>: if you started at some <code>k</code> in between, you would arrive at <code>k</code> with a tank &gt;= 0 (it was non-negative on the way from <code>s</code>), so starting at <code>k</code> with an empty tank leaves you with less fuel than the run from <code>s</code> had, and that run already failed at <code>i</code>. So jump the candidate to <code>i + 1</code> and reset the tank to 0.</li></ul>
        <p>Scan once, tracking <code>tank</code> over the net values <code>gas[i] - cost[i]</code>; every time it drops below 0, set <code>start = i + 1</code> and <code>tank = 0</code>. Combined with Fact 1, the final <code>start</code> is the answer: every prefix of the run from <code>start</code> is non-negative, and the stretch before <code>start</code> has some total deficit D that the surplus of the run from <code>start</code> to the end must cover, because the global total is non-negative. O(n) time, O(1) space.</p>
        <p>Example: <code>gas=[1,2,3,4,5]</code>, <code>cost=[3,4,5,1,2]</code>, net <code>[-2,-2,-2,3,3]</code>. Tank fails at 0, 1, 2 so start becomes 3; then tank is 3, 6. Total is 0 so valid: answer 3.</p>`,
      },
      {
        h: 'Task Scheduler: the formula and the simulation',
        html: `<p><b>Problem (LeetCode 621).</b> Tasks are letters. Each task takes one unit of time. The same letter must have at least <code>n</code> units between two runs (cooldown). Idle is allowed. Find the minimum total time.</p>
        <p><b>Greedy intuition.</b> The most frequent task is the bottleneck. Say it appears <code>maxF</code> times. It must run in <code>maxF</code> slots separated by gaps of <code>n</code>, giving <code>maxF - 1</code> full "frames" of length <code>n + 1</code>, plus a final partial frame holding the last copy. If <code>k</code> different tasks tie for the maximum frequency, the last frame contains all <code>k</code> of them.</p>
        <p><code>slots = (maxF - 1) * (n + 1) + k</code>, and the answer is <code>max(slots, len(tasks))</code>: when there are so many different tasks that frames fill up with no idle time, the answer is simply the number of tasks.</p>
        <p>Example <code>AAABBB, n = 2</code>: <code>maxF = 3, k = 2</code>, slots = 2 * 3 + 2 = 8: <code>A B _ A B _ A B</code>. Example <code>AAAB, n = 2</code>: slots = 2*3 + 1 = 7: <code>A B _ A _ _ A</code>.</p>
        <p><b>Simulation view.</b> The third visualizer tab does it slot by slot: at each time unit pick, among the tasks that are off cooldown, the one with the <b>largest remaining count</b> (use the busiest first so it never becomes the bottleneck); if none is available, idle. This matches the formula on every input. A max-heap of counts plus a cooldown queue implements it in O(T log 26).</p>
        <p><b>Why "largest remaining count first".</b> Whenever you pick a task with a smaller remaining count while a bigger one is available, you risk that the bigger one ends up with leftover copies stranded behind its cooldown at the end, creating idle time that could have been avoided. The formula proof makes this exact: the longest chain <code>maxF</code> forces <code>(maxF-1)*(n+1)+k</code> slots, and the greedy attains it.</p>`,
      },
      {
        h: 'More greedy patterns and interview tips',
        html: `<table><tr><th>Problem</th><th>Greedy move</th></tr>
        <tr><td>Assign Cookies</td><td>Sort both; give the smallest cookie that satisfies the least greedy child.</td></tr>
        <tr><td>Partition Labels</td><td>Record each letter's last index; extend the current part's end to the max last index seen; cut when <code>i == end</code>.</td></tr>
        <tr><td>Lemonade Change</td><td>When giving back $15, prefer one $10 plus one $5 over three $5 (keep the flexible $5 bills).</td></tr>
        <tr><td>Candy (ratings)</td><td>Two passes: left to right, then right to left, take the max of the two constraints.</td></tr>
        <tr><td>Best Time to Buy and Sell Stock II</td><td>Take every positive day-to-day difference.</td></tr>
        <tr><td>Queue Reconstruction by Height</td><td>Sort tallest first, insert each at its index.</td></tr>
        <tr><td>Minimum Platforms / Arrows</td><td>Sort and sweep, like intervals.</td></tr></table>
        <p><b>Interview protocol.</b> State the greedy rule in one sentence, give the one-line justification (exchange, stays-ahead or bound), dry-run a tricky example, then state complexity. Always mention one near-miss rule that fails, to show you tested the idea. If asked "why not DP?", say the state is one number and the greedy is O(n) with O(1) space.</p>
        <p><b>Cost summary.</b> Jump Game and Gas Station are O(n) time and O(1) space. Task Scheduler by formula is O(n) (counting letters); by simulation with a heap it is O(T log 26) where T is the answer.</p>`,
      },
    ],
    takeaways: [
      'Greedy needs a proof: exchange argument, "stays ahead" induction, or a counting bound. A passing sample is not a proof.',
      'Jump Game: keep <code>farthest</code>; if <code>i &gt; farthest</code> you are stuck; reachability is always a prefix.',
      'Gas Station: if total gas &lt; total cost return -1; otherwise reset the start to <code>i + 1</code> whenever the running tank goes negative.',
      'Task Scheduler: <code>max(len, (maxF - 1) * (n + 1) + k)</code> where k = number of tasks with the max frequency.',
      'All three run in O(n) time with O(1) extra space; when you can build a counter-example, switch to DP.',
    ],

    pseudocode: [
      'canJump(nums):',
      '  farthest = 0',
      '  for i in 0..n-1:',
      '    if i > farthest: return false      // index i is unreachable',
      '    farthest = max(farthest, i + nums[i])',
      '    if farthest >= n - 1: return true',
      '  return true',
    ],

    code: {
      python: `
from collections import Counter


def can_jump(nums):
    farthest = 0
    for i, step in enumerate(nums):
        if i > farthest:                 # cannot even reach index i
            return False
        farthest = max(farthest, i + step)
        if farthest >= len(nums) - 1:
            return True
    return True


def min_jumps(nums):
    """Jump Game II: minimum jumps to reach the last index (guaranteed reachable)."""
    jumps = cur_end = farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == cur_end:                 # finished the current BFS layer
            jumps += 1
            cur_end = farthest
    return jumps


def can_complete_circuit(gas, cost):
    if sum(gas) < sum(cost):             # not enough fuel in total
        return -1
    tank = start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:                     # start..i cannot contain a valid start
            start = i + 1
            tank = 0
    return start


def least_interval(tasks, n):
    cnt = Counter(tasks)
    max_f = max(cnt.values())
    k = sum(1 for v in cnt.values() if v == max_f)    # tasks tied for the maximum
    return max(len(tasks), (max_f - 1) * (n + 1) + k)


assert can_jump([2, 3, 1, 1, 4]) and not can_jump([3, 2, 1, 0, 4])
assert min_jumps([2, 3, 1, 1, 4]) == 2
assert can_complete_circuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]) == 3
assert can_complete_circuit([2, 3, 4], [3, 4, 3]) == -1
assert least_interval(list("AAABBB"), 2) == 8
assert least_interval(list("AAAB"), 2) == 7
print("all ok")
`,
      java: `
import java.util.*;

public class GreedyPatterns {
    static boolean canJump(int[] nums) {
        int farthest = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > farthest) return false;            // unreachable
            farthest = Math.max(farthest, i + nums[i]);
            if (farthest >= nums.length - 1) return true;
        }
        return true;
    }

    static int minJumps(int[] nums) {
        int jumps = 0, curEnd = 0, farthest = 0;
        for (int i = 0; i < nums.length - 1; i++) {
            farthest = Math.max(farthest, i + nums[i]);
            if (i == curEnd) { jumps++; curEnd = farthest; }
        }
        return jumps;
    }

    static int canCompleteCircuit(int[] gas, int[] cost) {
        int total = 0, tank = 0, start = 0;
        for (int i = 0; i < gas.length; i++) {
            int net = gas[i] - cost[i];
            total += net;
            tank += net;
            if (tank < 0) { start = i + 1; tank = 0; }
        }
        return total < 0 ? -1 : start;
    }

    static int leastInterval(char[] tasks, int n) {
        int[] cnt = new int[26];
        for (char c : tasks) cnt[c - 'A']++;
        int maxF = 0;
        for (int v : cnt) maxF = Math.max(maxF, v);
        int k = 0;
        for (int v : cnt) if (v == maxF) k++;
        return Math.max(tasks.length, (maxF - 1) * (n + 1) + k);
    }

    public static void main(String[] args) {
        System.out.println(canJump(new int[]{2, 3, 1, 1, 4}));                       // true
        System.out.println(minJumps(new int[]{2, 3, 1, 1, 4}));                      // 2
        System.out.println(canCompleteCircuit(new int[]{1,2,3,4,5}, new int[]{3,4,5,1,2})); // 3
        System.out.println(leastInterval("AAABBB".toCharArray(), 2));                // 8
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

bool canJump(const vector<int>& nums) {
    int farthest = 0, n = nums.size();
    for (int i = 0; i < n; i++) {
        if (i > farthest) return false;               // unreachable
        farthest = max(farthest, i + nums[i]);
        if (farthest >= n - 1) return true;
    }
    return true;
}

int minJumps(const vector<int>& nums) {
    int jumps = 0, curEnd = 0, farthest = 0;
    for (int i = 0; i + 1 < (int)nums.size(); i++) {
        farthest = max(farthest, i + nums[i]);
        if (i == curEnd) { jumps++; curEnd = farthest; }
    }
    return jumps;
}

int canCompleteCircuit(const vector<int>& gas, const vector<int>& cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < (int)gas.size(); i++) {
        int net = gas[i] - cost[i];
        total += net; tank += net;
        if (tank < 0) { start = i + 1; tank = 0; }
    }
    return total < 0 ? -1 : start;
}

int leastInterval(const string& tasks, int n) {
    int cnt[26] = {0};
    for (char c : tasks) cnt[c - 'A']++;
    int maxF = *max_element(cnt, cnt + 26);
    int k = count(cnt, cnt + 26, maxF);
    return max((int)tasks.size(), (maxF - 1) * (n + 1) + k);
}

int main() {
    cout << canJump({2, 3, 1, 1, 4}) << " " << minJumps({2, 3, 1, 1, 4}) << " "
         << canCompleteCircuit({1,2,3,4,5}, {3,4,5,1,2}) << " " << leastInterval("AAABBB", 2) << "\\n";  // 1 2 3 8
}
`,
    },

    complexity: [
      { label: 'Jump Game', time: 'O(n)', space: 'O(1)', note: 'one pass, one variable' },
      { label: 'Gas Station', time: 'O(n)', space: 'O(1)', note: 'brute force is O(n^2)' },
      { label: 'Task Scheduler (formula)', time: 'O(n)', space: 'O(1)', note: '26 counters' },
      { label: 'Task Scheduler (heap simulation)', time: 'O(T log 26)', space: 'O(26)', note: 'T = answer' },
    ],

    viz: [
      {
        title: 'Jump Game',
        legend: { current: 'spot being visited', found: 'reach extended (or goal reached)', compare: 'reach unchanged', error: 'stuck here', visited: 'reachable so far' },
        inputs: [{ name: 'nums', label: 'Max jump lengths', type: 'numbers', default: '2, 3, 1, 1, 4' }],
        presets: [
          { label: 'Reachable', values: { nums: '2, 3, 1, 1, 4' } },
          { label: 'Stuck at the 0', values: { nums: '3, 2, 1, 0, 4' } },
          { label: 'Big first jump', values: { nums: '9, 0, 0, 0, 0, 0, 1' } },
          { label: 'Zero in the middle but fine', values: { nums: '2, 0, 2, 0, 1' } },
        ],
        random: () => ({ nums: util.randArray(util.randInt(6, 10), 0, 4).join(', ') }),
        run: function* ({ nums }) {
          const n = nums.length;
          if (n < 1 || n > 16) throw new Error('Use 1 to 16 numbers.');
          if (nums.some((x) => !Number.isInteger(x) || x < 0)) throw new Error('Use whole numbers &gt;= 0.');
          const v = (i, far, st) => [{ kind: 'array', label: 'nums (jump lengths); the shaded range is everything reachable so far', items: nums, pointers: { i }, states: st || {}, ranges: [{ from: 0, to: Math.min(far, n - 1), state: 'visited', label: 'reachable' }] }, { kind: 'kv', label: 'State', data: { farthest: far, 'goal index': n - 1 } }];
          let far = 0;
          yield { line: 2, msg: `Start at spot 0, so farthest = 0. The goal is spot ${n - 1}.`, vars: { farthest: far, n }, views: v(0, far) };
          for (let i = 0; i < n; i++) {
            yield { line: 3, msg: `At spot ${i}. We can reach spots 0 to ${far}.`, vars: { i, farthest: far }, views: v(i, far, { [i]: 'current' }) };
            if (i > far) {
              yield { line: 4, msg: `${i} &gt; ${far}: we can never get to spot ${i}, so not the end either. Answer: <b>false</b>.`, vars: { i, farthest: far, answer: false }, views: v(i, far, { [i]: 'error' }) };
              return;
            }
            const old = far;
            far = Math.max(far, i + nums[i]);
            yield { line: 5, msg: `Jump up to ${nums[i]} from here: reach ${i + nums[i]}. farthest = bigger of ${old} and ${i + nums[i]} = <b>${far}</b>.`, vars: { i, farthest: far }, views: v(i, far, { [i]: far > old ? 'found' : 'compare' }) };
            if (far >= n - 1) {
              yield { line: 6, msg: `${far} &gt;= ${n - 1}: the last spot is reachable. Answer: <b>true</b>.`, vars: { i, farthest: far, answer: true }, views: v(i, far, { [n - 1]: 'found' }) };
              return;
            }
          }
          yield { line: 7, msg: 'Never got stuck: answer <b>true</b>.', vars: { answer: true }, views: v(n - 1, far) };
        },
      },
      {
        title: 'Gas Station',
        legend: { current: 'station being driven', error: 'tank ran dry', visited: 'run so far, tank ok', found: 'valid start and the rest' },
        pseudocode: [
          'canCompleteCircuit(gas, cost):',
          '  if sum(gas) < sum(cost): return -1',
          '  tank = 0;  start = 0',
          '  for i in 0..n-1:',
          '    tank += gas[i] - cost[i]',
          '    if tank < 0:',
          '      start = i + 1;  tank = 0       // nothing in start..i can work',
          '  return start',
        ],
        inputs: [
          { name: 'gas', label: 'gas[i]', type: 'numbers', default: '1, 2, 3, 4, 5' },
          { name: 'cost', label: 'cost[i] (to go from i to i+1)', type: 'numbers', default: '3, 4, 5, 1, 2' },
        ],
        presets: [
          { label: 'Start at 3', values: { gas: '1, 2, 3, 4, 5', cost: '3, 4, 5, 1, 2' } },
          { label: 'Impossible', values: { gas: '2, 3, 4', cost: '3, 4, 3' } },
          { label: 'Start at 0', values: { gas: '5, 1, 2', cost: '2, 2, 2' } },
          { label: 'Late start', values: { gas: '1, 1, 1, 9', cost: '2, 2, 2, 1' } },
        ],
        random: () => {
          const n = util.randInt(5, 8), gas = util.randArray(n, 0, 6), cost = util.randArray(n, 0, 6);
          return { gas: gas.join(', '), cost: cost.join(', ') };
        },
        run: function* ({ gas, cost }) {
          const n = gas.length;
          if (n < 1 || n > 12) throw new Error('Use 1 to 12 stations.');
          if (cost.length !== n) throw new Error('gas and cost must have the same length.');
          if (gas.concat(cost).some((x) => !Number.isInteger(x) || x < 0)) throw new Error('Use whole numbers &gt;= 0.');
          const net = gas.map((g, i) => g - cost[i]);
          const total = net.reduce((a, b) => a + b, 0);
          const v = (i, start, tank, st, rng) => [
            { kind: 'array', label: 'gas', items: gas, showIndex: true },
            { kind: 'array', label: 'cost', items: cost, showIndex: false },
            { kind: 'array', label: 'net = gas - cost', items: net, pointers: Object.assign({}, i !== null ? { i } : {}, start < n ? { start } : {}), states: st || {}, ranges: rng || [] },
            { kind: 'kv', label: 'State', data: { tank, start, 'sum(gas) - sum(cost)': total } },
          ];
          yield { line: 2, msg: `Total gas ${gas.reduce((a, b) => a + b, 0)} vs total cost ${cost.reduce((a, b) => a + b, 0)} (difference ${total}).`, vars: { total }, views: v(null, 0, 0) };
          if (total < 0) {
            yield { line: 2, msg: 'Not enough gas in total: impossible from any station. Answer: <b>-1</b>.', vars: { answer: -1 }, views: v(null, 0, 0, Object.fromEntries(net.map((_, i) => [i, 'error']))) };
            return;
          }
          let tank = 0, start = 0;
          yield { line: 3, msg: 'Enough gas overall, so some start works. Try start = 0, tank = 0.', vars: { tank, start }, views: v(null, start, tank) };
          for (let i = 0; i < n; i++) {
            tank += net[i];
            const rng = [{ from: start, to: i, state: tank < 0 ? 'error' : 'visited', label: 'run' }];
            yield { line: [4, 5], msg: `Station ${i}: add ${gas[i]} gas, pay ${cost[i]} (net ${net[i]}). Tank = <b>${tank}</b>.`, vars: { i, tank, start }, views: v(i, start, tank, { [i]: 'current' }, rng) };
            if (tank < 0) {
              yield { line: 6, msg: `Tank below 0: starting at ${start} fails at ${i}. Starting anywhere from ${start} to ${i} fails too.`, vars: { i, tank, start }, views: v(i, start, tank, { [i]: 'error' }, rng) };
              start = i + 1; tank = 0;
              yield { line: 7, msg: `Try start = ${start} instead, with an empty tank.`, vars: { i, tank, start }, views: v(i, start, tank, {}) };
            }
          }
          yield { line: 8, msg: `Answer: start at station <b>${start}</b>. The tank never dips below 0 from there, and the spare gas (${total}) covers the earlier stretch.`, vars: { answer: start }, views: v(null, start, tank, { [start]: 'found' }, [{ from: start, to: n - 1, state: 'found', label: 'valid suffix' }]) };
        },
      },
      {
        title: 'Task Scheduler',
        legend: { found: 'task running now', dim: 'idle slot', done: 'task finished' },
        pseudocode: [
          'leastInterval(tasks, n):          // slot-by-slot simulation',
          '  count[t] = frequency of each task;  readyAt[t] = 0',
          '  time = 0',
          '  while tasks remain:',
          '    pick available task (readyAt <= time) with the largest remaining count',
          '    if none available: idle     else: run it, count--, readyAt = time + n + 1',
          '    time += 1',
          '  return time        // equals max(len, (maxF - 1) * (n + 1) + k)',
        ],
        inputs: [
          { name: 'tasks', label: 'Tasks (letters A-Z)', type: 'string', default: 'AAABBB' },
          { name: 'n', label: 'Cooldown n (0-4)', type: 'number', default: '2' },
        ],
        presets: [
          { label: 'AAABBB, n=2', values: { tasks: 'AAABBB', n: '2' } },
          { label: 'AAAB, n=2 (idle)', values: { tasks: 'AAAB', n: '2' } },
          { label: 'Many types, no idle', values: { tasks: 'AABBCCDD', n: '2' } },
          { label: 'n = 0', values: { tasks: 'AAABBC', n: '0' } },
        ],
        random: () => ({ tasks: Array.from({ length: util.randInt(6, 12) }, () => 'AAABBCD'[util.randInt(0, 6)]).join(''), n: String(util.randInt(1, 3)) }),
        run: function* ({ tasks, n }) {
          const t = tasks.toUpperCase().replace(/[^A-Z]/g, '');
          if (t.length < 1 || t.length > 16) throw new Error('Use 1 to 16 letters.');
          if (!Number.isInteger(n) || n < 0 || n > 4) throw new Error('Cooldown n must be 0 to 4.');
          const cnt = {};
          for (const c of t) cnt[c] = (cnt[c] || 0) + 1;
          const letters = Object.keys(cnt).sort();
          const ready = Object.fromEntries(letters.map((c) => [c, 0]));
          const maxF = Math.max(...Object.values(cnt));
          const k = letters.filter((c) => cnt[c] === maxF).length;
          const formula = Math.max(t.length, (maxF - 1) * (n + 1) + k);
          const sched = [];
          let left = t.length, time = 0;
          const v = (st) => [
            { kind: 'array', label: 'Schedule (time slots; · = idle)', items: sched.length ? sched.slice() : ['(empty)'], states: st || {} },
            { kind: 'kv', label: 'Remaining count', data: Object.assign({}, cnt) },
            { kind: 'kv', label: 'Next time each task may run', data: Object.assign({}, ready) },
          ];
          yield { line: [1, 2], msg: `${t.length} tasks, rest n = ${n} slots between equal tasks. Counts: ${letters.map((c) => c + ':' + cnt[c]).join(' ')}. Most common appears ${maxF} times (${k} task${k > 1 ? 's' : ''} tie).`, vars: { maxF, k, n }, views: v() };
          yield { line: 3, msg: `Quick formula says <b>${formula}</b> slots. Let us schedule slot by slot to check.`, vars: { formula }, views: v() };
          while (left > 0) {
            const avail = letters.filter((c) => cnt[c] > 0 && ready[c] <= time).sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b));
            if (!avail.length) {
              sched.push('·');
              yield { line: [5, 6], msg: `Slot ${time}: every task is resting. <b>Idle</b>.`, vars: { time, left }, views: v({ [time]: 'dim' }) };
            } else {
              const c = avail[0];
              cnt[c]--; ready[c] = time + n + 1; left--;
              sched.push(c);
              yield { line: [5, 6], msg: `Slot ${time}: ready ${avail.map((x) => x + '(' + (cnt[x] + (x === c ? 1 : 0)) + ')').join(', ')}. Run <b>${c}</b> (most copies left). It rests until slot ${ready[c]}.`, vars: { time, run: c, left }, views: v({ [time]: 'found' }) };
            }
            time++;
            yield { line: 7, msg: `time = ${time}. ${left} task${left === 1 ? '' : 's'} left.`, vars: { time, left }, views: v({ [time - 1]: sched[time - 1] === '·' ? 'dim' : 'done' }) };
          }
          yield { line: 8, msg: `Total = <b>${time}</b> slots. Formula says ${formula}: ${time === formula ? 'they agree.' : 'MISMATCH (bug).'}`, vars: { answer: time, formula }, views: v(Object.fromEntries(sched.map((x, i) => [i, x === '·' ? 'dim' : 'done']))) };
        },
      },
    ],

    quiz: [
      { q: 'Jump Game on <code>[3, 2, 1, 0, 4]</code>: what is the result and why?', options: ['true, reaches the end with 3 + 4', 'false, farthest stays 3 and index 4 is unreachable', 'false, index 1 is unreachable', 'true, via index 1 jumping 2'], answer: 1, explain: 'Every index 0..3 gives i + nums[i] &lt;= 3, so farthest never exceeds 3. At i = 4 we have 4 &gt; farthest, so return false.' },
      { q: 'Gas Station with gas = [1,2,3,4,5], cost = [3,4,5,1,2]. Which start station works?', options: ['0', '1', '2', '3'], answer: 3, explain: 'Net values are [-2,-2,-2,3,3]. The tank goes negative at 0, 1, 2 so start becomes 3, then stays at 3 and 6. Total is 0 (&gt;= 0), so 3 is valid.' },
      { q: 'Task Scheduler: tasks = AAABBB, n = 2. Minimum time?', options: ['6', '7', '8', '9'], answer: 2, explain: 'maxF = 3, k = 2, so (3 - 1) * 3 + 2 = 8: A B _ A B _ A B. This beats the task count 6.' },
      { q: 'In Gas Station, why can we skip all stations from start to i after the tank first goes negative at i?', options: ['Any station k in start..i would reach i with no more fuel than the failed run had, so it fails too', 'Because we sort the stations', 'Because costs are always larger than gas there', 'We cannot; this is a bug'], answer: 0, explain: 'The run from start arrived at k with tank &gt;= 0; starting fresh at k gives a tank of 0, which is no better, and the run from start already failed at i.' },
      { q: 'Which problem is a case where the natural "take the largest first" greedy gives a wrong answer?', options: ['Making change for 30 with coins 1, 5, 10, 25', 'Fractional knapsack by density', 'Making change for 6 with coins 1, 3, 4', 'Activity selection by finish time'], answer: 2, explain: 'Greedy takes 4 + 1 + 1 = 3 coins but 3 + 3 uses 2. The US coin system happens to be greedy-friendly; arbitrary coin sets are not (use DP).' },
      { q: 'Minimum jumps (Jump Game II) for <code>[2, 3, 1, 1, 4]</code>?', options: ['1', '2', '3', '4'], answer: 1, explain: 'Jump 0 to 1 (length 1), then 1 to 4 (length 3): 2 jumps. A single jump from 0 reaches at most index 2.' },
      { q: 'Time and extra space of the greedy Jump Game solution?', options: ['O(n) time, O(1) space', 'O(n^2) time, O(n) space', 'O(n log n) time, O(1) space', 'O(2^n) time, O(n) space'], answer: 0, explain: 'One pass maintaining a single integer, farthest.' },
      { q: 'Task Scheduler: tasks = AAAB, n = 2. Minimum time?', options: ['4', '5', '6', '7'], answer: 3, explain: 'maxF = 3, k = 1: (3 - 1) * 3 + 1 = 7, e.g. A B _ A _ _ A. Only 4 tasks exist but the cooldown forces idle slots.' },
    ],

    problems: [
      { title: 'Assign Cookies', url: 'https://leetcode.com/problems/assign-cookies/', difficulty: 'Easy', note: 'Sort both lists, two pointers.' },
      { title: 'Best Time to Buy and Sell Stock II', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/', difficulty: 'Medium', note: 'Sum all positive day-to-day gains.' },
      { title: 'Jump Game', url: 'https://leetcode.com/problems/jump-game/', difficulty: 'Medium', note: 'Track farthest reachable index.' },
      { title: 'Jump Game II', url: 'https://leetcode.com/problems/jump-game-ii/', difficulty: 'Medium', note: 'BFS layers: curEnd and farthest.' },
      { title: 'Gas Station', url: 'https://leetcode.com/problems/gas-station/', difficulty: 'Medium', note: 'Total check plus resetting the start when the tank is negative.' },
      { title: 'Partition Labels', url: 'https://leetcode.com/problems/partition-labels/', difficulty: 'Medium', note: 'Extend the part end to the last occurrence of every letter seen.' },
      { title: 'Task Scheduler', url: 'https://leetcode.com/problems/task-scheduler/', difficulty: 'Medium', note: 'Formula with maxF and the count of ties.' },
      { title: 'Candy', url: 'https://leetcode.com/problems/candy/', difficulty: 'Hard', note: 'Two passes (left to right, right to left) and take the max.' },
    ],
  });
})();
