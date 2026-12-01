// Unit: dp-b  (lcs, edit-distance, lis, matrix-chain, bitmask-dp)
(function () {
  const { util } = DSA;
  const INF = 1e9;

  // Shared helper: pick the letters of a string for an array view
  const chars = (s) => s.split('');
  const randStr = (len, alpha) => Array.from({ length: len }, () => alpha[util.randInt(0, alpha.length - 1)]).join('');

  // ------------------------------------------------------------------ LCS
  DSA.topic({
    id: 'lcs',
    title: 'Longest Common Subsequence',
    level: 'intermediate',
    minutes: 50,
    summary: 'Fill a 2D table where dp[i][j] is the LCS length of the first i letters of X and the first j letters of Y; match extends the diagonal, mismatch takes the better neighbour.',
    tags: ['dp', '2D dp', 'strings', 'subsequence', 'reconstruction'],
    prereqs: ['dp-intro', 'grid-dp'],

    glance: {
      idea: 'Fill a table where each cell is the longest common <dfn title="Letters taken in order from a string; gaps allowed">subsequence</dfn> of two <dfn title="The first few letters of a string">prefixes</dfn>: a <b>match</b> extends the diagonal, a mismatch copies the better neighbour.',
      analogy: 'two people recalling the same trip: you line up the moments you both remember, in order, skipping the ones only one of you recalls.',
      steps: [
        'Make a table <code>dp[0..m][0..n]</code>. Row 0 and column 0 are 0 (empty prefix).',
        'For each cell, compare <code>X[i-1]</code> with <code>Y[j-1]</code>.',
        'Equal: <code>dp[i][j] = dp[i-1][j-1] + 1</code> (diagonal plus one).',
        'Different: <code>dp[i][j] = max(up, left)</code>.',
        'The answer is the bottom-right cell <code>dp[m][n]</code>. Time and space O(m·n).',
        'To get the string itself, walk back from the corner: diagonal on a match, else toward the bigger neighbour.',
      ],
      when: [
        'Two strings or arrays, and you want the longest shared pieces <i>in order, gaps allowed</i>.',
        'Minimum deletions to make two strings equal: <code>m + n - 2*LCS</code>.',
        'Longest palindromic subsequence: LCS of <code>s</code> and <code>reverse(s)</code>.',
        'Diff tools, DNA alignment, "uncrossed lines".',
      ],
      gotchas: [
        'Subsequence is not substring: on mismatch take max(up, left). Resetting to 0 gives the substring version.',
        'Off-by-one: table is (m+1) x (n+1) and cell (i, j) looks at <code>X[i-1]</code>, <code>Y[j-1]</code>.',
        'Keeping only two rows saves memory but loses the path, so you cannot rebuild the string.',
        'Backtrack ties are fine: any tie-break gives a valid LCS, just maybe a different one.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Find the longest run of letters two words share, in order.</p><div class="eg">X = ABCD    Y = ACBD
common: A C D   (length 3)
common: A B D   (length 3)</div><p>You may <b>skip</b> letters, but you may not reorder them. That is a <dfn title="Letters kept in their original order; some may be skipped">subsequence</dfn>.</p>` },
      { title: 'Why not try everything?', html: `<p>A word with <i>n</i> letters has 2<sup>n</sup> subsequences. For 30 letters that is over a billion.</p><p>Better: answer small questions first and reuse them. Ask, <b>"how long is the LCS of just the first <i>i</i> letters of X and first <i>j</i> letters of Y?"</b> Store each answer in a table cell.</p>` },
      { title: 'Rule 1: letters match', html: `<p>Say the last letters of both prefixes are equal. That letter can safely join the answer.</p><div class="eg">ABC vs AC: last letters C = C
LCS(AB, A) = 1   so   LCS(ABC, AC) = 1 + 1 = 2</div><p>So the cell = <b>diagonal cell + 1</b>.</p>` },
      { title: 'Rule 2: letters differ', html: `<p>They cannot both be the last letter of a common piece. So drop one of them and keep the better result.</p><div class="eg">cell = max( cell above , cell on the left )</div><p>Above means "drop X's last letter". Left means "drop Y's last letter".</p>` },
      { title: 'Fill the table', html: `<p>Start with zeros on the top row and left column (an empty word shares nothing; <b>ε</b> in the table means "empty word"). Then fill left to right, top to bottom.</p><div class="eg">     ε  A  C  B  D
 ε   0  0  0  0  0
 A   0  1  1  1  1
 B   0  1  1  2  2
 C   0  1  2  2  2
 D   0  1  2  2  3</div><p>The bottom-right cell is the answer: <b>3</b>.</p>` },
      { title: 'Get the actual letters', html: `<p>Start at the bottom-right. If letters match, keep that letter and go diagonally up-left. If not, step toward the bigger neighbour (up or left). Stop at a 0 border.</p><p>Collected backwards, this spells one LCS.</p>` },
      { title: 'Cost and recap', html: `<p>One cell = one quick step, so about <b>m x n</b> steps: two 1,000-letter strings need about 1,000,000 steps.</p><p class="big">"Match: diagonal + 1. Mismatch: best of up or left."</p><p>Press <b>Play</b> and watch the cell, its neighbours, and the two letters light up.</p>` },
    ],

    lesson: [
      {
        h: 'The idea: two pointers, one decision',
        html: `<p>A <b>subsequence</b> keeps the original order but may skip letters: <code>ACE</code> is a subsequence of <code>ABCDE</code>. (A <i>substring</i> must be contiguous; that is a different, easier problem.) The <b>longest common subsequence</b> of two strings <code>X</code> and <code>Y</code> is the longest string that is a subsequence of both.</p>
        <p>Brute force tries every subsequence of X (2<sup>m</sup> of them) and tests each against Y. Hopeless. The trick is to look only at the <i>last</i> letters of the two strings and ask one question:</p>
        <ul><li>If <code>X[m-1] = Y[n-1]</code> these two letters can be matched with each other, and it is never a mistake to do so. The answer is <code>1 + LCS(X[0..m-2], Y[0..n-2])</code>.</li>
        <li>If they differ, they cannot both be the last letter of a common subsequence. At least one is unused, so we try dropping each: <code>max( LCS(X minus last, Y), LCS(X, Y minus last) )</code>.</li></ul>
        <p>Both branches shrink one of the prefixes, so every subproblem is "LCS of a prefix of X and a prefix of Y". There are only <code>(m+1)(n+1)</code> such pairs, and the plain recursion visits them over and over (overlapping subproblems). Memoise them in a table and you are done: <b>O(mn)</b> instead of exponential.</p>`,
      },
      {
        h: 'Defining the table',
        html: `<p>Let <code>dp[i][j]</code> = length of the LCS of <code>X[0..i-1]</code> (first i letters) and <code>Y[0..j-1]</code> (first j letters). Row 0 and column 0 correspond to an empty string, so they are all 0.</p>
        <pre>dp[i][j] = dp[i-1][j-1] + 1                 if X[i-1] == Y[j-1]
dp[i][j] = max(dp[i-1][j], dp[i][j-1])      otherwise</pre>
        <p>Each cell depends on its <b>up</b>, <b>left</b> and <b>up-left</b> neighbours, so filling rows top to bottom, left to right always has the inputs ready. The answer is the bottom-right cell <code>dp[m][n]</code>.</p>
        <p>Worked example: <code>X = ABCD</code>, <code>Y = ACBD</code>.</p>
        <table><tr><th></th><th>ε</th><th>A</th><th>C</th><th>B</th><th>D</th></tr>
        <tr><th>ε</th><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
        <tr><th>A</th><td>0</td><td><b>1</b></td><td>1</td><td>1</td><td>1</td></tr>
        <tr><th>B</th><td>0</td><td>1</td><td>1</td><td><b>2</b></td><td>2</td></tr>
        <tr><th>C</th><td>0</td><td>1</td><td><b>2</b></td><td>2</td><td>2</td></tr>
        <tr><th>D</th><td>0</td><td>1</td><td>2</td><td>2</td><td><b>3</b></td></tr></table>
        <p>Bold cells are matches (diagonal + 1). The answer is 3, for example <code>ABD</code> or <code>ACD</code>. Notice the table is monotone: values never decrease going right or down, and they grow by at most 1 per step.</p>`,
      },
      {
        h: 'Why the match case is safe (correctness)',
        html: `<p>The mismatch case is easy to believe. The match case deserves a proof, because "greedily take the match" sounds suspicious.</p>
        <p><b>Claim:</b> if <code>X[m-1] = Y[n-1] = c</code>, some optimal common subsequence ends with that <code>c</code> matched to both last letters. <b>Proof sketch:</b> take any optimal common subsequence Z. If Z already pairs the two final letters, we are done. Otherwise the last pair of Z uses some position p in X and q in Y, with p &le; m-1 and q &le; n-1 and at least one strict (or Z is empty, in which case add the final pair to make it longer). Re-pair Z's last letter with the two final letters instead: both are the same letter <code>c</code>, and the final positions are to the right of every other pair, so the pairing stays in increasing order and Z keeps its length. So an optimal solution exists that matches the two final letters, and the rest of it is an optimal common subsequence of the two shorter prefixes. This is <i>optimal substructure</i>.</p>
        <p>In the mismatch case, a common subsequence cannot end with a pair involving both X[m-1] and Y[n-1] (they differ), so it ignores at least one of them. Taking the max over both options covers every possibility.</p>`,
      },
      {
        h: 'Getting the actual string: backtracking',
        html: `<p>The table gives the <i>length</i>. To recover one LCS, walk back from <code>(m, n)</code>:</p>
        <ol><li>If <code>X[i-1] = Y[j-1]</code>: this letter is part of the answer. Prepend it, move diagonally to <code>(i-1, j-1)</code>.</li>
        <li>Else move toward the larger neighbour: up if <code>dp[i-1][j] &ge; dp[i][j-1]</code>, otherwise left.</li>
        <li>Stop when <code>i = 0</code> or <code>j = 0</code>.</li></ol>
        <p>Ties mean several LCS strings exist (the example has both <code>ABD</code> and <code>ACD</code>); any tie-break gives a valid one. Backtracking needs the full table, which is why the O(min(m,n))-space version (keep only two rows) can only give the length, not the string, unless you use Hirschberg's divide and conquer.</p>
        <div class="callout">The visualizer fills the table cell by cell, then draws the backtracking path in a second phase. Watch which neighbour feeds each cell: a diagonal arrow means "match", otherwise the larger of up/left.</div>`,
      },
      {
        h: 'Edge cases, bugs and complexity',
        html: `<ul><li><b>Off-by-one:</b> the table is <code>(m+1) x (n+1)</code>, but the strings are 0-indexed, so compare <code>X[i-1]</code> with <code>Y[j-1]</code>. Mixing these up is the #1 bug.</li>
        <li><b>Empty strings:</b> row 0 / column 0 are zeros, so an empty input returns 0 with no special code.</li>
        <li><b>No common letters:</b> the whole table is 0.</li>
        <li><b>Identical strings:</b> the diagonal fills 1, 2, 3, ... and the answer is the length.</li>
        <li><b>Substring instead of subsequence:</b> on a mismatch set <code>dp[i][j] = 0</code> (not max of neighbours) and track the global maximum cell.</li></ul>
        <p>Time is <code>O(mn)</code> (each cell is O(1)), space is <code>O(mn)</code> for the table or <code>O(min(m,n))</code> if only the length is needed (each row depends only on the previous row).</p>`,
      },
      {
        h: 'Variants and how to spot it in interviews',
        html: `<p>Phrases like "two strings/arrays", "in the same relative order", "delete characters to make them equal" signal LCS. Famous disguises:</p>
        <ul><li><b>Delete Operation for Two Strings:</b> min deletions = <code>m + n - 2 * LCS</code>.</li>
        <li><b>Shortest Common Supersequence:</b> length <code>m + n - LCS</code>; build it from the backtracking path.</li>
        <li><b>Longest Palindromic Subsequence:</b> LCS of a string and its reverse.</li>
        <li><b>Min insertions to make a palindrome:</b> <code>n - LPS</code>.</li>
        <li><b>Uncrossed Lines:</b> literally LCS on two integer arrays.</li>
        <li><b>Diff tools:</b> <code>git diff</code> is essentially LCS on lines: the lines not in the LCS are the additions and deletions.</li>
        <li><b>LIS</b> (strictly increasing) is LCS of an array with its sorted, de-duplicated copy (two topics ahead).</li></ul>
        <p>Three-string LCS just adds a third dimension: <code>dp[i][j][k]</code>.</p>`,
      },
    ],
    takeaways: [
      '<code>dp[i][j]</code> = LCS of the first <code>i</code> letters of X and first <code>j</code> of Y; row 0 and column 0 are 0.',
      'Match: <code>dp[i-1][j-1] + 1</code>. Mismatch: <code>max(dp[i-1][j], dp[i][j-1])</code>.',
      'O(mn) time; O(mn) space, or O(min(m,n)) if you only need the length.',
      'Reconstruct the string by walking back from the bottom-right cell: diagonal on match, else toward the larger neighbour.',
      'Many problems are LCS in disguise: min deletions, shortest common supersequence, longest palindromic subsequence.',
    ],

    pseudocode: [
      'procedure LCS(X, Y)',
      '  m ← |X|, n ← |Y|;  dp[0..m][0..n] ← 0',
      '  for i ← 1 to m',
      '    for j ← 1 to n',
      '      if X[i-1] = Y[j-1] then',
      '        dp[i][j] ← dp[i-1][j-1] + 1',
      '      else',
      '        dp[i][j] ← max(dp[i-1][j], dp[i][j-1])',
      '  i ← m, j ← n, result ← ""            // backtrack',
      '  while i > 0 and j > 0',
      '    if X[i-1] = Y[j-1] then prepend X[i-1]; i--, j--',
      '    else if dp[i-1][j] ≥ dp[i][j-1] then i-- else j--',
      '  return dp[m][n], result',
    ],

    code: {
      python: `
def lcs(x, y):
    m, n = len(x), len(y)
    dp = [[0] * (n + 1) for _ in range(m + 1)]   # row/col 0 = empty prefix
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if x[i - 1] == y[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    # backtrack to recover one LCS string
    i, j, out = m, n, []
    while i > 0 and j > 0:
        if x[i - 1] == y[j - 1]:
            out.append(x[i - 1])
            i -= 1
            j -= 1
        elif dp[i - 1][j] >= dp[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return dp[m][n], "".join(reversed(out))

length, s = lcs("ABCD", "ACBD")
print(length, s)
assert length == 3 and len(s) == 3
assert lcs("ABCBDAB", "BDCABA")[0] == 4
assert lcs("abc", "def") == (0, "")
assert lcs("", "abc")[0] == 0
`,
      java: `
import java.util.*;

public class LCS {
    static String lcs(String x, String y) {
        int m = x.length(), n = y.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (x.charAt(i - 1) == y.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1] + 1;
                else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        StringBuilder sb = new StringBuilder();
        int i = m, j = n;
        while (i > 0 && j > 0) {
            if (x.charAt(i - 1) == y.charAt(j - 1)) { sb.append(x.charAt(i - 1)); i--; j--; }
            else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
            else j--;
        }
        return sb.reverse().toString();   // length is dp[m][n]
    }

    public static void main(String[] args) {
        System.out.println(lcs("ABCD", "ACBD"));   // ABD or ACD (length 3)
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

string lcs(const string& x, const string& y) {
    int m = x.size(), n = y.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = (x[i - 1] == y[j - 1]) ? dp[i - 1][j - 1] + 1
                                              : max(dp[i - 1][j], dp[i][j - 1]);
    string out;
    int i = m, j = n;
    while (i > 0 && j > 0) {
        if (x[i - 1] == y[j - 1]) { out += x[i - 1]; i--; j--; }
        else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
        else j--;
    }
    reverse(out.begin(), out.end());
    return out;   // length is dp[m][n]
}

int main() {
    cout << lcs("ABCD", "ACBD") << endl;   // ABD or ACD
}
`,
    },

    complexity: [
      { label: 'Time', time: 'O(m·n)', space: '—', note: 'one O(1) update per cell of the (m+1)x(n+1) table' },
      { label: 'Full table (with string)', time: 'O(m·n)', space: 'O(m·n)', note: 'needed for backtracking' },
      { label: 'Length only', time: 'O(m·n)', space: 'O(min(m,n))', note: 'keep only the previous row' },
      { label: 'Plain recursion', time: 'O(2^(m+n))', space: 'O(m+n)', note: 'overlapping subproblems recomputed' },
    ],
    complexityNote: '<p>Hirschberg\'s algorithm recovers the actual string in O(mn) time and O(m+n) space using divide and conquer. For two strings of length 5000, the table has 25 million cells: fine in C++/Java, slow in pure Python.</p>',

    viz: [
      {
        title: 'LCS table',
        legend: { current: 'cell being filled', compare: 'cells or letters being read', found: 'letters match / cell just solved', special: 'final answer cell', path: 'backtrack path' },
        inputs: [
          { name: 'a', label: 'String X', type: 'string', default: 'ABCBDA' },
          { name: 'b', label: 'String Y', type: 'string', default: 'BDCABA' },
        ],
        presets: [
          { label: 'ABCD / ACBD', values: { a: 'ABCD', b: 'ACBD' } },
          { label: 'No common letters', values: { a: 'ABC', b: 'XYZ' } },
          { label: 'Identical', values: { a: 'HELLO', b: 'HELLO' } },
          { label: 'sea / eat', values: { a: 'sea', b: 'eat' } },
        ],
        random: () => ({ a: randStr(util.randInt(4, 7), 'ABCD'), b: randStr(util.randInt(4, 7), 'ABCD') }),
        run: function* ({ a, b }) {
          const X = a.trim(), Y = b.trim();
          if (X.length < 1 || Y.length < 1 || X.length > 8 || Y.length > 8) throw new Error('Use 1 to 8 characters in each string.');
          const m = X.length, n = Y.length;
          const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
          const shown = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 || j === 0 ? 0 : '')));
          let built = '';
          const xs = chars(X), ys = chars(Y);
          const view = (st, xi, yj, note, xst, yst) => [
            { kind: 'grid', cells: shown, rowLabels: ['ε'].concat(xs), colLabels: ['ε'].concat(ys), states: st, label: 'dp[i][j] = LCS of X[0..i-1] and Y[0..j-1]' },
            { kind: 'array', items: xs, states: xst || {}, pointers: xi === undefined ? {} : { i: xi }, label: 'X' },
            { kind: 'array', items: ys, states: yst || {}, pointers: yj === undefined ? {} : { j: yj }, label: 'Y' },
            { kind: 'text', html: note || '&nbsp;' },
          ];
          yield { line: 2, msg: `Empty table, ${m + 1} x ${n + 1}. An empty word shares nothing, so row 0 and column 0 are 0.`, vars: { m, n }, views: view({}, undefined, undefined, 'LCS so far: (none)') };
          for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
              const same = X[i - 1] === Y[j - 1];
              yield { line: 5, msg: `Compare '${DSA.esc(X[i - 1])}' and '${DSA.esc(Y[j - 1])}': ${same ? 'same letter, a match!' : 'different letters.'}`, vars: { i, j }, views: view({ [`${i},${j}`]: 'current' }, i - 1, j - 1, null, { [i - 1]: same ? 'found' : 'compare' }, { [j - 1]: same ? 'found' : 'compare' }) };
              if (same) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
                shown[i][j] = dp[i][j];
                yield { line: 6, msg: `Match! Take the diagonal cell (${dp[i - 1][j - 1]}) and add 1 = ${dp[i][j]}.`, vars: { i, j, 'dp[i][j]': dp[i][j] }, views: view({ [`${i},${j}`]: 'found', [`${i - 1},${j - 1}`]: 'compare' }, i - 1, j - 1, null, { [i - 1]: 'found' }, { [j - 1]: 'found' }) };
              } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                shown[i][j] = dp[i][j];
                yield { line: 8, msg: `No match. Take the bigger of up (${dp[i - 1][j]}) and left (${dp[i][j - 1]}) = ${dp[i][j]}.`, vars: { i, j, 'dp[i][j]': dp[i][j] }, views: view({ [`${i},${j}`]: 'current', [`${i - 1},${j}`]: 'compare', [`${i},${j - 1}`]: 'compare' }, i - 1, j - 1) };
              }
            }
          }
          yield { line: 9, msg: `Table full. The LCS length is ${dp[m][n]} (bottom-right). Now walk back to find the letters.`, vars: { length: dp[m][n] }, views: view({ [`${m},${n}`]: 'special' }) };
          let i = m, j = n;
          const path = {};
          path[`${i},${j}`] = 'path';
          const xDone = {}, yDone = {};
          while (i > 0 && j > 0) {
            if (X[i - 1] === Y[j - 1]) {
              built = X[i - 1] + built;
              xDone[i - 1] = 'found'; yDone[j - 1] = 'found';
              path[`${i},${j}`] = 'found';
              yield { line: 11, msg: `Both letters are '${DSA.esc(X[i - 1])}': keep it, then move diagonally up-left.`, vars: { i, j, lcs: built }, views: view(Object.assign({}, path), i - 1, j - 1, `LCS so far: <b>${DSA.esc(built)}</b>`, xDone, yDone) };
              i--; j--;
            } else if (dp[i - 1][j] >= dp[i][j - 1]) {
              yield { line: 12, msg: `No match. Up (${dp[i - 1][j]}) is at least left (${dp[i][j - 1]}), so go up.`, vars: { i, j, lcs: built }, views: view(Object.assign({}, path), i - 1, j - 1, `LCS so far: <b>${DSA.esc(built)}</b>`, xDone, yDone) };
              i--;
            } else {
              yield { line: 12, msg: `No match. Left (${dp[i][j - 1]}) beats up (${dp[i - 1][j]}), so go left.`, vars: { i, j, lcs: built }, views: view(Object.assign({}, path), i - 1, j - 1, `LCS so far: <b>${DSA.esc(built)}</b>`, xDone, yDone) };
              j--;
            }
            if (!path[`${i},${j}`]) path[`${i},${j}`] = 'path';
          }
          yield { line: 13, msg: `Done. LCS length ${dp[m][n]}, one LCS is "${DSA.esc(built)}".`, vars: { length: dp[m][n], lcs: built }, views: view(Object.assign({}, path), undefined, undefined, `LCS = <b>${DSA.esc(built) || '(empty)'}</b> (length ${dp[m][n]})`, xDone, yDone) };
        },
      },
    ],

    quiz: [
      { q: 'What is the recurrence when <code>X[i-1] ≠ Y[j-1]</code>?', options: ['dp[i][j] = dp[i-1][j-1]', 'dp[i][j] = max(dp[i-1][j], dp[i][j-1])', 'dp[i][j] = dp[i-1][j] + dp[i][j-1]', 'dp[i][j] = 0'], answer: 1, explain: 'At least one of the two last letters is unused, so take the better of dropping X\'s last letter (up) or Y\'s (left). Option D (reset to 0) is the longest common <i>substring</i> rule.' },
      { q: 'What is the length of the LCS of "ABCD" and "ACBD"?', options: ['2', '4', '3', '1'], answer: 2, explain: '"ABD" and "ACD" are both common subsequences of length 3, and no length-4 one exists because the strings differ.' },
      { q: 'What are the time and space of the standard table solution for strings of length m and n?', options: ['O(m+n) time, O(1) space', 'O(m·n) time, O(m·n) space', 'O(2^m) time, O(m) space', 'O(m·n) time, O(1) space'], answer: 1, explain: '(m+1)(n+1) cells each computed in O(1). Space can drop to O(min(m,n)) only if you do not need to reconstruct the string.' },
      { q: 'The minimum number of deletions (from either string) to make "sea" and "eat" equal is…', options: ['1', '3', '4', '2'], answer: 3, explain: 'LCS("sea","eat") = "ea" has length 2, so deletions = 3 + 3 − 2·2 = 2 (delete "s", then delete "t").' },
      { q: 'Which change turns LCS (subsequence) into Longest Common <i>Substring</i>?', options: ['On mismatch set dp[i][j] = 0 and keep the global maximum', 'Iterate the loops backwards', 'Use min instead of max on mismatch', 'Nothing, they are the same problem'], answer: 0, explain: 'A substring must be contiguous, so a mismatch breaks the run (reset to 0), and the answer is the largest cell anywhere in the table, not the corner.' },
      { q: 'For X = "ABCD", Y = "ACBD", what is dp[3][2] (first 3 letters "ABC" vs first 2 letters "AC")?', options: ['1', '3', '0', '2'], answer: 3, explain: '"ABC" and "AC" share "AC" (length 2). In the table: C matches C, so dp[3][2] = dp[2][1] + 1 = 1 + 1 = 2.' },
      { q: 'Why can the O(min(m,n))-space version not directly return the LCS string?', options: ['The recurrence changes', 'It is slower', 'Backtracking needs the full table of earlier rows, which were discarded', 'Strings cannot be built in place'], answer: 2, explain: 'The path walks back through all rows. Hirschberg\'s divide and conquer fixes this in O(m+n) space.' },
      { q: 'The longest palindromic subsequence of a string S equals…', options: ['LCS(S, reverse(S))', 'LCS(S, sorted(S))', 'The longest repeated substring', 'n − LCS(S, S)'], answer: 0, explain: 'A palindrome reads the same both ways, so it is a common subsequence of S and its reverse; the longest such common subsequence is a palindrome.' },
    ],

    problems: [
      { title: 'Longest Common Subsequence', url: 'https://leetcode.com/problems/longest-common-subsequence/', difficulty: 'Medium', note: 'The textbook table; then reduce space to two rows.' },
      { title: 'Delete Operation for Two Strings', url: 'https://leetcode.com/problems/delete-operation-for-two-strings/', difficulty: 'Medium', note: 'm + n - 2*LCS.' },
      { title: 'Longest Palindromic Subsequence', url: 'https://leetcode.com/problems/longest-palindromic-subsequence/', difficulty: 'Medium', note: 'LCS of s and reverse(s).' },
      { title: 'Uncrossed Lines', url: 'https://leetcode.com/problems/uncrossed-lines/', difficulty: 'Medium', note: 'LCS on two integer arrays.' },
      { title: 'Shortest Common Supersequence', url: 'https://leetcode.com/problems/shortest-common-supersequence/', difficulty: 'Hard', note: 'Build from the LCS table: walk back, emit non-matching letters too.' },
      { title: 'Minimum Insertion Steps to Make a String Palindrome', url: 'https://leetcode.com/problems/minimum-insertion-steps-to-make-a-string-palindrome/', difficulty: 'Hard', note: 'n - longest palindromic subsequence.' },
    ],
  });

  // ------------------------------------------------------------------ Edit distance
  DSA.topic({
    id: 'edit-distance',
    title: 'Edit Distance',
    level: 'intermediate',
    minutes: 50,
    summary: 'Levenshtein distance: dp[i][j] is the fewest insert/delete/replace operations to turn the first i letters of X into the first j letters of Y.',
    tags: ['dp', '2D dp', 'strings', 'levenshtein', 'reconstruction'],
    prereqs: ['lcs'],

    glance: {
      idea: 'Fewest single-letter edits (insert, delete, replace) to turn word 1 into word 2. Each table cell is <b>1 + the cheapest of three neighbours</b>, or a free copy of the diagonal on a match.',
      analogy: 'fixing a typo with the fewest keystrokes: type a letter, erase one, or overwrite one.',
      steps: [
        'Table <code>dp[0..m][0..n]</code>. Column 0 is <code>i</code> (delete all), row 0 is <code>j</code> (insert all).',
        'For each cell compare <code>X[i-1]</code> and <code>Y[j-1]</code>.',
        'Equal: copy the diagonal, <code>dp[i-1][j-1]</code>. Free.',
        'Different: <code>1 + min(up = delete, left = insert, diagonal = replace)</code>.',
        'The answer is the bottom-right cell. Time O(m·n); space O(m·n), or O(min(m,n)) for the number only.',
        'Walk back from the corner to list the actual edits.',
      ],
      when: [
        'Two strings, "minimum operations to convert one into the other".',
        'Spell-check, fuzzy search, DNA or text similarity.',
        'Variants with weighted costs, or only insert and delete (that equals <code>m + n - 2*LCS</code>).',
      ],
      gotchas: [
        'Forgetting the border: row 0 and column 0 must be <code>j</code> and <code>i</code>, not 0.',
        'Mixing up which neighbour means delete (up), insert (left), replace (diagonal).',
        'On a match, take the diagonal only; do not also add 1.',
        'Two rows of memory are enough for the number, but you need the full table to print the edits.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Turn one word into another using the fewest edits.</p><div class="eg">CAT  →  CUT
replace A with U   (1 edit)</div><p>Three moves are allowed, each costing 1: <b>insert</b> a letter, <b>delete</b> a letter, <b>replace</b> a letter.</p>` },
      { title: 'Shrink the question', html: `<p>Compare only the <b>last letters</b> of the two words. Then the answer depends on shorter words, which we already solved.</p><p>So build a table: cell <code>(i, j)</code> = fewest edits to turn the first <i>i</i> letters of word 1 into the first <i>j</i> letters of word 2.</p>` },
      { title: 'The easy borders', html: `<p>Turning <i>i</i> letters into nothing takes <i>i</i> deletes. Turning nothing into <i>j</i> letters takes <i>j</i> inserts. (ε = the empty word.)</p><div class="eg">     ε  C  U  T
 ε   0  1  2  3
 C   1
 A   2
 T   3</div>` },
      { title: 'Letters equal: free', html: `<p>If the last letters match, nothing to fix there. Copy the <b>diagonal</b> cell (up-left).</p><div class="eg">turn "C" into "C": last letters C = C
cell = diagonal = 0 (no edits needed)</div>` },
      { title: 'Letters differ: pick the cheapest', html: `<p>Each neighbour is one kind of edit, plus 1 for doing it:</p><div class="eg">up        → delete
left      → insert
diagonal  → replace
cell = 1 + smallest of the three</div><p>Example: turn "CA" into "CU", last letters A vs U. Up 1, left 1, diagonal 0, so cell = 1 + 0 = <b>1</b>.</p>` },
      { title: 'Finished table', html: `<div class="eg">     ε  C  U  T
 ε   0  1  2  3
 C   1  0  1  2
 A   2  1  1  2
 T   3  2  2  1</div><p>Bottom-right = <b>1</b> edit. Walk back to see which: replace A with U.</p>` },
      { title: 'Cost and recap', html: `<p>One step per cell: about <b>m x n</b>. Two 1,000-letter words are about 1,000,000 steps.</p><p class="big">"Match: copy diagonal. Else 1 + min(up, left, diagonal)."</p><p>Press <b>Play</b> and watch the three neighbours light up.</p>` },
    ],

    lesson: [
      {
        h: 'The problem and the three moves',
        html: `<p>Given two strings <code>word1</code> and <code>word2</code>, find the minimum number of single-character operations to turn word1 into word2. The allowed operations are:</p>
        <ul><li><b>Insert</b> a character,</li><li><b>Delete</b> a character,</li><li><b>Replace</b> a character with another.</li></ul>
        <p>This number is the <b>Levenshtein distance</b>. It powers spell checkers ("did you mean...?"), fuzzy search, DNA alignment (with different costs) and diff tools. Example: <code>horse &rarr; ros</code> takes 3 steps: replace h by r, delete r, delete e.</p>
        <p>Like LCS, a greedy left-to-right approach fails because the right edit at one spot depends on the alignment of everything after it. But the problem has the same two-pointer structure, so the same prefix table works.</p>`,
      },
      {
        h: 'Defining the subproblem',
        html: `<p>Let <code>dp[i][j]</code> = minimum edits to turn the first <code>i</code> letters of X into the first <code>j</code> letters of Y.</p>
        <p><b>Base cases.</b> Turning a prefix into the empty string takes <code>i</code> deletions: <code>dp[i][0] = i</code>. Building a prefix from nothing takes <code>j</code> insertions: <code>dp[0][j] = j</code>.</p>
        <p><b>Transition.</b> Look at the last letters <code>X[i-1]</code> and <code>Y[j-1]</code>:</p>
        <pre>if X[i-1] == Y[j-1]:   dp[i][j] = dp[i-1][j-1]              (free match)
else: dp[i][j] = 1 + min( dp[i-1][j],     // delete X[i-1]
                          dp[i][j-1],     // insert Y[j-1] after X's prefix
                          dp[i-1][j-1] )  // replace X[i-1] by Y[j-1]</pre>
        <p>Reading the neighbours as moves in the table: <b>up</b> = delete a letter of X (we consumed a letter of X without producing a letter of Y), <b>left</b> = insert (produced a letter of Y without consuming X), <b>diagonal</b> = match or replace (consumed one of each).</p>`,
      },
      {
        h: 'Worked example: CAT to CUT',
        html: `<table><tr><th></th><th>ε</th><th>C</th><th>U</th><th>T</th></tr>
        <tr><th>ε</th><td>0</td><td>1</td><td>2</td><td>3</td></tr>
        <tr><th>C</th><td>1</td><td><b>0</b></td><td>1</td><td>2</td></tr>
        <tr><th>A</th><td>2</td><td>1</td><td>1</td><td>2</td></tr>
        <tr><th>T</th><td>3</td><td>2</td><td>2</td><td><b>1</b></td></tr></table>
        <p>Cell (A, U): letters differ, so 1 + min(up = dp[C][U] = 1, left = dp[A][C] = 1, diag = dp[C][C] = 0) = 1: replace A with U. Cell (T, T): letters match, so copy the diagonal dp[A][U] = 1. The answer is the corner, <code>dp[3][3] = 1</code>: replace A by U.</p>
        <p>To recover <i>which</i> edits, backtrack from the corner: at each cell, work out which neighbour produced it and write the matching operation (match/replace on the diagonal, delete on up, insert on left). The visualizer prints this operation list.</p>`,
      },
      {
        h: 'Why it is correct',
        html: `<p>Consider an optimal sequence of edits from X[0..i-1] to Y[0..j-1], viewed as an alignment of the two strings left to right. The <i>last</i> step of the alignment must be one of exactly four things: match the two final letters (when equal), replace one by the other, delete X's last letter, or insert Y's last letter. After removing that last step, what remains is an optimal alignment of a smaller pair of prefixes, otherwise we could swap in a cheaper one and improve the whole thing (optimal substructure). So <code>dp[i][j]</code> is the minimum over those four options, which is exactly the recurrence.</p>
        <p>Why is the "free match" case just the diagonal, with no <code>min</code>? Neighbouring cells of the table differ by at most 1, so when letters match <code>dp[i-1][j-1]</code> is already &le; the other two options plus 1. Taking the diagonal is never worse.</p>
        <div class="callout warn"><b>Do not confuse with LCS.</b> LCS allows only insertions and deletions (no replace): its distance is <code>m + n - 2*LCS</code>. Levenshtein lets a replacement count as one step, so it is always &le; that value.</div>`,
      },
      {
        h: 'Edge cases, bugs and optimisation',
        html: `<ul><li><b>Initialise the borders.</b> Forgetting <code>dp[i][0] = i</code> and <code>dp[0][j] = j</code> (leaving zeros) is the classic bug: it makes "abc" to "" cost 0.</li>
        <li><b>Index shift.</b> Table is (m+1) x (n+1); compare <code>X[i-1]</code> with <code>Y[j-1]</code>.</li>
        <li><b>Empty strings:</b> the answer is the length of the other string. Both empty gives 0.</li>
        <li><b>Space:</b> row i needs only row i-1 and row i, so two rows suffice (<code>O(min(m,n))</code>) if you do not need the operation list.</li>
        <li><b>Time:</b> <code>O(mn)</code>. Under a small threshold k (all you care about is "is the distance &le; k?") you can compute just a band of width 2k+1 around the diagonal in <code>O(kn)</code>.</li></ul>`,
      },
      {
        h: 'Variants and interview recognition',
        html: `<ul><li><b>Weighted costs</b>: insert/delete/replace cost different amounts (use the weights inside the three terms). Bioinformatics sequence alignment (Needleman-Wunsch) is exactly this with a scoring matrix.</li>
        <li><b>Damerau-Levenshtein</b>: also allows swapping two adjacent letters (typos like "teh").</li>
        <li><b>One Edit Distance</b> (is the distance exactly 1?) has a linear-time two-pointer solution, no table.</li>
        <li><b>Wildcard / regex matching</b> and <b>Distinct Subsequences</b> use the same <code>(i, j)</code> prefix-table skeleton with different transitions.</li>
        <li><b>Interview cue:</b> "minimum operations to convert one string to another", where each operation affects one position. Whenever you can describe a state as "I have processed i letters of A and j letters of B", reach for this table.</li></ul>`,
      },
    ],
    takeaways: [
      '<code>dp[i][j]</code> = edits to turn X[0..i-1] into Y[0..j-1]; borders are <code>dp[i][0] = i</code>, <code>dp[0][j] = j</code>.',
      'Letters equal: copy the diagonal. Otherwise <code>1 + min(up = delete, left = insert, diagonal = replace)</code>.',
      'O(mn) time, O(mn) space (O(min(m,n)) if you do not need the operations).',
      'Backtrack from the corner to list the actual edits; the neighbour that explains the value tells you the operation.',
      'Same skeleton solves weighted alignment, wildcard matching and distinct subsequences.',
    ],

    pseudocode: [
      'procedure editDistance(X, Y)',
      '  m ← |X|, n ← |Y|',
      '  for i ← 0 to m: dp[i][0] ← i          // delete everything',
      '  for j ← 0 to n: dp[0][j] ← j          // insert everything',
      '  for i ← 1 to m',
      '    for j ← 1 to n',
      '      if X[i-1] = Y[j-1] then',
      '        dp[i][j] ← dp[i-1][j-1]',
      '      else',
      '        dp[i][j] ← 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])',
      '  walk back from (m, n) choosing the neighbour that explains each value',
      '  return dp[m][n]',
    ],

    code: {
      python: `
def edit_distance(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i                       # delete i letters
    for j in range(n + 1):
        dp[0][j] = j                       # insert j letters
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j],       # delete a[i-1]
                                   dp[i][j - 1],       # insert b[j-1]
                                   dp[i - 1][j - 1])   # replace
    return dp[m][n]

def edit_distance_two_rows(a, b):
    prev = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j], cur[j - 1], prev[j - 1])
        prev = cur
    return prev[-1]

assert edit_distance("horse", "ros") == 3
assert edit_distance("intention", "execution") == 5
assert edit_distance("", "abc") == 3 and edit_distance("abc", "abc") == 0
assert edit_distance_two_rows("kitten", "sitting") == 3
print(edit_distance("kitten", "sitting"))   # 3
`,
      java: `
public class EditDistance {
    static int editDistance(String a, String b) {
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;   // delete
        for (int j = 0; j <= n; j++) dp[0][j] = j;   // insert
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];
                else dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
            }
        }
        return dp[m][n];
    }

    public static void main(String[] args) {
        System.out.println(editDistance("horse", "ros"));   // 3
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int editDistance(const string& a, const string& b) {
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 0; i <= m; i++) dp[i][0] = i;   // delete
    for (int j = 0; j <= n; j++) dp[0][j] = j;   // insert
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = (a[i - 1] == b[j - 1])
                ? dp[i - 1][j - 1]
                : 1 + min({dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]});
    return dp[m][n];
}

int main() {
    cout << editDistance("horse", "ros") << endl;   // 3
}
`,
    },

    complexity: [
      { label: 'Time', time: 'O(m·n)', space: '—', note: 'O(1) work for each of the (m+1)(n+1) cells' },
      { label: 'Full table', time: 'O(m·n)', space: 'O(m·n)', note: 'needed to print the edit script' },
      { label: 'Two rows', time: 'O(m·n)', space: 'O(min(m,n))', note: 'distance only' },
      { label: 'Banded (distance ≤ k)', time: 'O(k·n)', space: 'O(k)', note: 'only cells within k of the diagonal' },
    ],
    complexityNote: '<p>Plain recursion without memoisation is exponential (about 3<sup>n</sup>) because each mismatch branches three ways. Memoising on <code>(i, j)</code> collapses it to O(mn).</p>',

    viz: [
      {
        title: 'Edit distance table',
        legend: { current: 'cell being filled', compare: 'delete / insert / replace neighbours', found: 'letters match, free copy', special: 'final answer cell', path: 'backtrack path' },
        inputs: [
          { name: 'a', label: 'From (word1)', type: 'string', default: 'HORSE' },
          { name: 'b', label: 'To (word2)', type: 'string', default: 'ROS' },
        ],
        presets: [
          { label: 'HORSE → ROS', values: { a: 'HORSE', b: 'ROS' } },
          { label: 'KITTEN → SITTING', values: { a: 'KITTEN', b: 'SITTING' } },
          { label: 'Identical', values: { a: 'ABC', b: 'ABC' } },
          { label: 'To empty-ish', values: { a: 'ABCD', b: 'X' } },
        ],
        random: () => ({ a: randStr(util.randInt(3, 6), 'ABCD'), b: randStr(util.randInt(3, 6), 'ABCD') }),
        run: function* ({ a, b }) {
          const X = a.trim(), Y = b.trim();
          if (X.length < 1 || Y.length < 1 || X.length > 8 || Y.length > 8) throw new Error('Use 1 to 8 characters in each string.');
          const m = X.length, n = Y.length;
          const xs = chars(X), ys = chars(Y);
          const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
          const shown = Array.from({ length: m + 1 }, () => Array(n + 1).fill(''));
          const view = (st, xi, yj, note, xst, yst) => [
            { kind: 'grid', cells: shown, rowLabels: ['ε'].concat(xs), colLabels: ['ε'].concat(ys), states: st, label: 'dp[i][j] = edits to turn X[0..i-1] into Y[0..j-1]' },
            { kind: 'array', items: xs, states: xst || {}, pointers: xi === undefined ? {} : { i: xi }, label: 'X (from)' },
            { kind: 'array', items: ys, states: yst || {}, pointers: yj === undefined ? {} : { j: yj }, label: 'Y (to)' },
            { kind: 'text', html: note || '&nbsp;' },
          ];
          for (let i = 0; i <= m; i++) { dp[i][0] = i; shown[i][0] = i; }
          yield { line: 3, msg: `Left column: turning i letters into nothing takes i deletes.`, vars: { m, n }, views: view({}) };
          for (let j = 0; j <= n; j++) { dp[0][j] = j; shown[0][j] = j; }
          yield { line: 4, msg: `Top row: building j letters from nothing takes j inserts.`, vars: { m, n }, views: view({}) };
          for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
              const same = X[i - 1] === Y[j - 1];
              if (same) {
                dp[i][j] = dp[i - 1][j - 1];
                shown[i][j] = dp[i][j];
                yield { line: 8, msg: `'${DSA.esc(X[i - 1])}' and '${DSA.esc(Y[j - 1])}' match: free, copy the diagonal = ${dp[i][j]}.`, vars: { i, j, 'dp[i][j]': dp[i][j] }, views: view({ [`${i},${j}`]: 'found', [`${i - 1},${j - 1}`]: 'compare' }, i - 1, j - 1, null, { [i - 1]: 'found' }, { [j - 1]: 'found' }) };
              } else {
                const del = dp[i - 1][j], ins = dp[i][j - 1], rep = dp[i - 1][j - 1];
                dp[i][j] = 1 + Math.min(del, ins, rep);
                shown[i][j] = dp[i][j];
                yield { line: 10, msg: `'${DSA.esc(X[i - 1])}' and '${DSA.esc(Y[j - 1])}' differ. 1 + smallest of delete ${del}, insert ${ins}, replace ${rep} = ${dp[i][j]}.`, vars: { i, j, delete: del, insert: ins, replace: rep, 'dp[i][j]': dp[i][j] }, views: view({ [`${i},${j}`]: 'current', [`${i - 1},${j}`]: 'compare', [`${i},${j - 1}`]: 'compare', [`${i - 1},${j - 1}`]: 'compare' }, i - 1, j - 1, null, { [i - 1]: 'compare' }, { [j - 1]: 'compare' }) };
              }
            }
          }
          yield { line: 11, msg: `Table full. Fewest edits = ${dp[m][n]}. Now walk back to see which edits.`, vars: { distance: dp[m][n] }, views: view({ [`${m},${n}`]: 'special' }) };
          let i = m, j = n;
          const ops = [];
          const path = { [`${i},${j}`]: 'path' };
          while (i > 0 || j > 0) {
            let op;
            if (i > 0 && j > 0 && X[i - 1] === Y[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
              op = `keep '${X[i - 1]}'`; i--; j--;
            } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
              op = `replace '${X[i - 1]}' with '${Y[j - 1]}'`; i--; j--;
            } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
              op = `delete '${X[i - 1]}'`; i--;
            } else {
              op = `insert '${Y[j - 1]}'`; j--;
            }
            ops.unshift(op);
            path[`${i},${j}`] = 'path';
            yield { line: 11, msg: `Backtrack: ${DSA.esc(op)}.`, vars: { i, j }, views: view(Object.assign({}, path), undefined, undefined, `Edits for the tail of the strings so far: ${DSA.esc(ops.join(', '))}`) };
          }
          const real = ops.filter((o) => !o.startsWith('keep'));
          yield { line: 12, msg: `Done: ${dp[m][n]} edit(s).`, vars: { distance: dp[m][n] }, views: view(Object.assign({}, path), undefined, undefined, `<b>Edit script</b> (${real.length}): ${DSA.esc(real.join(', ') || 'none, strings are equal')}`) };
        },
      },
    ],

    quiz: [
      { q: 'Which table move corresponds to <b>deleting</b> a letter of X?', options: ['Left (dp[i][j-1])', 'Diagonal (dp[i-1][j-1])', 'Up (dp[i-1][j])', 'Jumping two rows'], answer: 2, explain: 'Moving up consumes a letter of X (row index drops) without producing a letter of Y: that is a deletion. Left is insertion, diagonal is match/replace.' },
      { q: 'What are the base cases?', options: ['dp[i][0] = 0 and dp[0][j] = 0', 'dp[i][0] = i and dp[0][j] = j', 'dp[i][0] = 1 and dp[0][j] = 1', 'dp[0][0] = 1 only'], answer: 1, explain: 'Turning i letters into nothing needs i deletions; building j letters from nothing needs j insertions.' },
      { q: 'What is the edit distance between "horse" and "ros"?', options: ['4', '2', '5', '3'], answer: 3, explain: 'horse → rorse (replace h with r) → rose (delete r) → ros (delete e): 3 edits, and no 2-edit path exists.' },
      { q: 'When X[i-1] = Y[j-1], the cell value is…', options: ['1 + min(up, left, diagonal)', 'dp[i-1][j-1]', 'max(up, left)', 'dp[i-1][j] + dp[i][j-1]'], answer: 1, explain: 'A matching pair costs nothing, so we inherit the diagonal. Adjacent cells differ by at most 1, so it is never beaten by the other options.' },
      { q: 'What is the time complexity for strings of lengths m and n?', options: ['O(m·n)', 'O(m + n)', 'O(3^(m+n))', 'O(m·n·min(m,n))'], answer: 0, explain: 'There are (m+1)(n+1) states and each is computed from three neighbours in O(1).' },
      { q: 'Edit distance from "ab" to "ba" is…', options: ['0', '1', '3', '2'], answer: 3, explain: 'Replace a→b and b→a (2 edits), or delete a then insert a (2 edits). One edit is not enough because the strings differ in both positions and have equal length.' },
      { q: 'How does Levenshtein distance relate to the LCS-based distance m + n − 2·LCS?', options: ['They are always equal', 'Levenshtein is always ≤ the LCS-based value', 'Levenshtein is always larger', 'They are unrelated'], answer: 1, explain: 'LCS distance allows only insert/delete, a subset of the moves. Replace lets Levenshtein do in one step what costs two (delete + insert), so it is never larger.' },
      { q: 'Which is a classic bug when initialising the table?', options: ['Using a 1D array', 'Looping i before j', 'Leaving row 0 / column 0 as zeros', 'Using min instead of max'], answer: 2, explain: 'With zero borders, "abc" → "" would cost 0. The borders must hold i and j.' },
    ],

    problems: [
      { title: 'Edit Distance', url: 'https://leetcode.com/problems/edit-distance/', difficulty: 'Medium', note: 'The canonical problem. Then do it in two rows.' },
      { title: 'One Edit Distance', url: 'https://leetcode.com/problems/one-edit-distance/', difficulty: 'Medium', note: 'No table needed: compare lengths, find the first mismatch.' },
      { title: 'Delete Operation for Two Strings', url: 'https://leetcode.com/problems/delete-operation-for-two-strings/', difficulty: 'Medium', note: 'Edit distance with only insert/delete = LCS-based.' },
      { title: 'Minimum ASCII Delete Sum for Two Strings', url: 'https://leetcode.com/problems/minimum-ascii-delete-sum-for-two-strings/', difficulty: 'Medium', note: 'Same table with weighted deletions.' },
      { title: 'Distinct Subsequences', url: 'https://leetcode.com/problems/distinct-subsequences/', difficulty: 'Hard', note: 'Same (i, j) prefix table, counting instead of minimising.' },
      { title: 'Wildcard Matching', url: 'https://leetcode.com/problems/wildcard-matching/', difficulty: 'Hard', note: 'Prefix table with * handled as left/up moves.' },
    ],
  });

  // ------------------------------------------------------------------ LIS
  const lisArr = (arr, lo, hi) => {
    if (arr.length < 1 || arr.length > hi) throw new Error(`Use ${lo} to ${hi} numbers.`);
    return arr.slice();
  };
  DSA.topic({
    id: 'lis',
    title: 'Longest Increasing Subsequence',
    level: 'intermediate',
    minutes: 55,
    summary: 'dp[i] = length of the longest strictly increasing subsequence ending at i (O(n²)), or keep the smallest possible tail per length and binary-search it (O(n log n)).',
    tags: ['dp', '1D dp', 'binary search', 'subsequence', 'patience sorting'],
    prereqs: ['dp-1d', 'binary-search'],

    glance: {
      idea: 'Longest chain of numbers that keeps going up, skipping allowed. Simple way: <code>dp[i]</code> = best chain <b>ending at i</b>. Fast way: keep <code>tails</code>, the smallest possible end for each chain length.',
      analogy: 'stacking ever-taller boxes from a row, in order: for each box ask which shorter earlier box makes the tallest stack under it.',
      steps: [
        '<b>O(n²):</b> set every <code>dp[i] = 1</code> (the element alone).',
        'For each <code>i</code>, look at every earlier <code>j</code>. If <code>A[j] &lt; A[i]</code>, try <code>dp[i] = dp[j] + 1</code>.',
        'Answer is <code>max(dp)</code>, not the last cell.',
        '<b>O(n log n):</b> keep sorted <code>tails</code>. For each <code>x</code>, binary search the first tail <code>&gt;= x</code>.',
        'Found: overwrite it with <code>x</code>. Not found: append <code>x</code>.',
        'Answer is <code>len(tails)</code>. O(n log n) time, O(n) space.',
      ],
      when: [
        'A sequence and you want the longest "going up" subset, in original order.',
        'Nested envelopes / boxes / pairs: sort one key, then LIS on the other.',
        'Minimum deletions to make an array sorted: <code>n - LIS</code>.',
        'n up to 100,000 means you need the O(n log n) version.',
      ],
      gotchas: [
        'The answer is <code>max(dp)</code>; the chain can end anywhere.',
        '<code>tails</code> is not a real subsequence; only its length is the answer.',
        'Strict increase uses lower_bound (first <code>&gt;= x</code>); upper_bound allows equal values.',
        'Duplicates: with <code>&lt;</code> in the O(n²) check, equal values never chain.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Pick numbers, left to right, that keep rising. Make the pick as long as possible.</p><div class="eg">2  5  3  7
2, 5, 7   length 3
2, 3, 7   length 3</div><p>You may skip numbers but never reorder them. This is a <dfn title="Items kept in their original order; some may be skipped">subsequence</dfn>.</p>` },
      { title: 'Ask a smaller question', html: `<p>Define <code>dp[i]</code> = the longest rising chain that <b>ends at</b> position <i>i</i>.</p><p>Why "ends at"? To extend a chain you must know its last number.</p><div class="eg">A  = 2 5 3 7
dp = 1 . . .    (2 alone = 1)</div>` },
      { title: 'Build dp left to right', html: `<p>For number <i>i</i>, look at every earlier smaller number. Extend the best one by 1.</p><div class="eg">5: after 2        → dp = 1+1 = 2
3: after 2        → dp = 2
7: after 2, 5, 3  → best earlier dp is 2 → dp = 3
dp = 1 2 2 3</div><p>The answer is the biggest dp value: <b>3</b>.</p>` },
      { title: 'Watch out', html: `<p>The best chain need not end at the last number. For <code>5 1 2 3 0</code> the dp is <code>1 1 2 3 1</code>: the answer is 3, but the last cell is 1.</p><p>So always take <b>max of all dp</b>.</p><p>Cost: every number checks every earlier one, about <b>n x n = n²</b> steps. 100,000 numbers is 10 billion: too slow.</p>` },
      { title: 'The fast trick: tails', html: `<p>Keep a list <code>tails</code>: <code>tails[k]</code> = smallest possible last number of a rising chain of length <i>k+1</i> (counting from 0, so <code>tails[0]</code> is for length 1). A smaller end is always easier to extend.</p><div class="eg">x=2 → [2]
x=5 → [2,5]     bigger than all: append
x=3 → [2,3]     replaces 5: smaller end
x=7 → [2,3,7]   append</div>` },
      { title: 'Why it is fast', html: `<p><code>tails</code> is always sorted, so find where <i>x</i> goes by <b>binary search</b> (halving the range each time).</p><p>Halving 100,000 down to 1 takes about 17 steps (that count is "log n"), so: <b>n log n</b> total. 100,000 numbers is about 1.7 million steps.</p><p class="big">"Append if bigger than all tails; otherwise overwrite the first tail that is at least x."</p><p>The length of <code>tails</code> is the answer. Try both visualizers.</p>` },
    ],

    lesson: [
      {
        h: 'The problem',
        html: `<p>Given an array, find the length of the longest <b>strictly increasing subsequence</b>: pick elements left to right (skipping allowed) so that each chosen value is bigger than the previous one. For <code>[10, 9, 2, 5, 3, 7, 101, 18]</code> the answer is 4, for example <code>2, 3, 7, 18</code> (or <code>2, 5, 7, 101</code>).</p>
        <p>Subsequence, not subarray: the chosen elements need not be adjacent. There are 2<sup>n</sup> subsequences, so brute force is out. LIS is one of the most asked DP problems because it has <b>two</b> solutions worth knowing: a simple O(n²) DP and a clever O(n log n) one.</p>`,
      },
      {
        h: 'Solution 1: dp[i] = best subsequence ending at i (O(n²))',
        html: `<p>The key is choosing the right state. "Best LIS in the first i elements" does not compose, because to extend a subsequence you need to know its <i>last value</i>. So fix where it ends:</p>
        <pre>dp[i] = length of the LIS that ENDS exactly at index i
dp[i] = 1 + max( dp[j] : j &lt; i and A[j] &lt; A[i] )      (or just 1 if no such j)
answer = max over all i of dp[i]</pre>
        <p>Intuition: the element <code>A[i]</code> is the last one. The element before it in the subsequence is some earlier <code>A[j]</code> that is smaller; the part ending at j should itself be as long as possible, which is <code>dp[j]</code>. Try every j, keep the best.</p>
        <p>Worked example <code>A = [10, 9, 2, 5, 3, 7, 101, 18]</code>:</p>
        <table><tr><th>i</th><th>A[i]</th><th>smaller earlier values (dp)</th><th>dp[i]</th></tr>
        <tr><td>0</td><td>10</td><td>none</td><td>1</td></tr>
        <tr><td>1</td><td>9</td><td>none</td><td>1</td></tr>
        <tr><td>2</td><td>2</td><td>none</td><td>1</td></tr>
        <tr><td>3</td><td>5</td><td>2 (1)</td><td>2</td></tr>
        <tr><td>4</td><td>3</td><td>2 (1)</td><td>2</td></tr>
        <tr><td>5</td><td>7</td><td>2 (1), 5 (2), 3 (2)</td><td>3</td></tr>
        <tr><td>6</td><td>101</td><td>10,9,2,5,3,7 (max 3)</td><td>4</td></tr>
        <tr><td>7</td><td>18</td><td>10,9,2,5,3,7 (max 3)</td><td>4</td></tr></table>
        <p>The answer is the <b>maximum of the dp array</b> (4), not the last cell: the best subsequence may end anywhere. To recover it, store <code>parent[i] = j</code> and walk back from the best index.</p>`,
      },
      {
        h: 'Solution 2: smallest tails and binary search (O(n log n))',
        html: `<p>Maintain an array <code>tails</code> where <code>tails[k]</code> = the <b>smallest possible last value</b> of any increasing subsequence of length <code>k+1</code> seen so far. Why smallest? A smaller tail is strictly better for extending later: anything that can follow a big tail can also follow a small one.</p>
        <p>Process each number <code>x</code> left to right:</p>
        <ul><li>If <code>x</code> is larger than every tail, it extends the longest subsequence: <b>append</b> it.</li>
        <li>Otherwise find the first tail <code>&ge; x</code> (binary search, "lower bound") and <b>overwrite</b> it with x. We found a subsequence of that length with a smaller ending.</li></ul>
        <p>Key facts: <code>tails</code> is always <b>sorted</b> (that is what makes binary search legal), and its <b>length</b> is the LIS length. Careful: <code>tails</code> itself is generally <i>not</i> an actual subsequence of the input, only its length is meaningful.</p>
        <table><tr><th>x</th><th>action</th><th>tails</th></tr>
        <tr><td>10</td><td>append</td><td>[10]</td></tr><tr><td>9</td><td>replace 10</td><td>[9]</td></tr>
        <tr><td>2</td><td>replace 9</td><td>[2]</td></tr><tr><td>5</td><td>append</td><td>[2, 5]</td></tr>
        <tr><td>3</td><td>replace 5</td><td>[2, 3]</td></tr><tr><td>7</td><td>append</td><td>[2, 3, 7]</td></tr>
        <tr><td>101</td><td>append</td><td>[2, 3, 7, 101]</td></tr><tr><td>18</td><td>replace 101</td><td>[2, 3, 7, 18]</td></tr></table>
        <p>The final length is 4, matching the DP. This is the same bookkeeping as the card game <b>patience sorting</b>: each pile's top card is a tail, and the number of piles is the LIS length.</p>`,
      },
      {
        h: 'Why the fast version is correct',
        html: `<p><b>Invariant:</b> after processing a prefix, <code>tails[k]</code> equals the minimum possible last element among all increasing subsequences of length <code>k+1</code> in that prefix, and the array is strictly increasing.</p>
        <ul><li><b>Sorted:</b> if a subsequence of length k+2 ends in v, dropping its last element leaves a length k+1 subsequence ending in something smaller than v. So the min tail of length k+1 is smaller than the min tail of length k+2.</li>
        <li><b>Update:</b> a new value x can extend a length-k subsequence exactly when <code>tails[k-1] &lt; x</code>. The longest such k gives a new length-(k+1) subsequence ending in x. If it beats the stored tail it replaces it; the first position with <code>tails[pos] &ge; x</code> is exactly where x is a valid improvement.</li></ul>
        <div class="callout warn"><b>Strict vs non-strict.</b> For a <i>strictly</i> increasing LIS use <code>lower_bound</code> (first tail &ge; x): equal values overwrite rather than extend. For a non-decreasing subsequence use <code>upper_bound</code> (first tail &gt; x). Mixing them up is a very common bug (Python: <code>bisect_left</code> vs <code>bisect_right</code>).</div>`,
      },
      {
        h: 'Edge cases and common mistakes',
        html: `<ul><li><b>Empty array:</b> answer 0. A single element: 1.</li>
        <li><b>All equal:</b> strict LIS = 1 (no element is strictly larger than another).</li>
        <li><b>Sorted descending:</b> LIS = 1; sorted ascending: LIS = n.</li>
        <li>Returning <code>dp[n-1]</code> instead of <code>max(dp)</code> is wrong in the O(n²) version.</li>
        <li>Printing the <code>tails</code> array as the answer sequence is wrong in the O(n log n) version. To rebuild the sequence, also store for each element the index of the tail before it (<code>pred</code>) and the index at each tails slot.</li>
        <li>Counting the <i>number</i> of LIS (LeetCode 673) needs a second array <code>count[i]</code> and the O(n²) approach (or a BIT).</li></ul>`,
      },
      {
        h: 'Variants and interview recognition',
        html: `<ul><li><b>Russian Doll Envelopes:</b> sort by width ascending, height descending for ties, then LIS on heights.</li>
        <li><b>Longest Chain of Pairs / Non-overlapping chain:</b> sort, then LIS-style chain.</li>
        <li><b>Largest Divisible Subset:</b> sort, dp[i] over divisibility instead of <code>&lt;</code>.</li>
        <li><b>Minimum deletions to make an array sorted:</b> <code>n - LIS</code>.</li>
        <li><b>Longest Bitonic Subsequence:</b> LIS from the left plus LIS from the right.</li>
        <li><b>Relation to LCS:</b> LIS of A = LCS(A, sorted(unique(A))).</li>
        <li><b>Cue:</b> "subsequence", "increasing/chain/nesting", "minimum removals to be sorted". If n &le; 2500, O(n²) is fine; if n is 10<sup>5</sup>, you need the binary-search version.</li></ul>`,
      },
    ],
    takeaways: [
      'State: <code>dp[i]</code> = LIS length <i>ending at</i> index i; <code>dp[i] = 1 + max dp[j]</code> over <code>j &lt; i</code> with <code>A[j] &lt; A[i]</code>. Answer is <code>max(dp)</code>.',
      'O(n²) time, O(n) space. Store <code>parent[]</code> to rebuild the sequence.',
      'Fast version: keep sorted <code>tails</code> (smallest tail per length); each element replaces the first tail ≥ it or is appended. O(n log n).',
      'Length of <code>tails</code> is the LIS length, but <code>tails</code> is not itself the subsequence.',
      'Strict increase uses lower_bound; non-decreasing uses upper_bound.',
    ],

    pseudocode: [
      'procedure LIS(A)                       // O(n²) DP',
      '  dp[i] ← 1 for all i;  parent[i] ← -1',
      '  for i ← 1 to n-1',
      '    for j ← 0 to i-1',
      '      if A[j] < A[i] and dp[j] + 1 > dp[i] then',
      '        dp[i] ← dp[j] + 1;  parent[i] ← j',
      '  best ← index with the largest dp',
      '  follow parent[] back from best to list the subsequence',
      '  return dp[best]',
    ],

    code: {
      python: `
from bisect import bisect_left

def lis_n2(a):
    n = len(a)
    if n == 0:
        return 0, []
    dp = [1] * n
    parent = [-1] * n
    for i in range(1, n):
        for j in range(i):
            if a[j] < a[i] and dp[j] + 1 > dp[i]:
                dp[i] = dp[j] + 1
                parent[i] = j
    best = max(range(n), key=lambda k: dp[k])   # the LIS can end anywhere
    seq, k = [], best
    while k != -1:
        seq.append(a[k])
        k = parent[k]
    return dp[best], seq[::-1]

def lis_fast(a):
    tails = []                       # tails[k] = smallest tail of an increasing subseq of length k+1
    for x in a:
        k = bisect_left(tails, x)    # first tail >= x (strictly increasing LIS)
        if k == len(tails):
            tails.append(x)
        else:
            tails[k] = x
    return len(tails)

arr = [10, 9, 2, 5, 3, 7, 101, 18]
length, seq = lis_n2(arr)
print(length, seq)
assert length == 4 and lis_fast(arr) == 4
assert lis_fast([7, 7, 7]) == 1 and lis_fast([]) == 0
assert lis_fast([1, 2, 3, 4, 5]) == 5 and lis_n2([5, 4, 3])[0] == 1
`,
      java: `
import java.util.*;

public class LIS {
    // O(n^2) dp
    static int lisQuadratic(int[] a) {
        int n = a.length, best = 0;
        int[] dp = new int[n];
        for (int i = 0; i < n; i++) {
            dp[i] = 1;
            for (int j = 0; j < i; j++)
                if (a[j] < a[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
            best = Math.max(best, dp[i]);
        }
        return best;
    }

    // O(n log n) with tails + binary search
    static int lisFast(int[] a) {
        int[] tails = new int[a.length];
        int size = 0;
        for (int x : a) {
            int lo = 0, hi = size;                 // first index with tails[idx] >= x
            while (lo < hi) {
                int mid = (lo + hi) >>> 1;
                if (tails[mid] < x) lo = mid + 1; else hi = mid;
            }
            tails[lo] = x;
            if (lo == size) size++;
        }
        return size;
    }

    public static void main(String[] args) {
        int[] a = {10, 9, 2, 5, 3, 7, 101, 18};
        System.out.println(lisQuadratic(a) + " " + lisFast(a));   // 4 4
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int lisQuadratic(const vector<int>& a) {
    int n = a.size(), best = 0;
    vector<int> dp(n, 1);
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++)
            if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
        best = max(best, dp[i]);
    }
    return best;
}

int lisFast(const vector<int>& a) {
    vector<int> tails;
    for (int x : a) {
        auto it = lower_bound(tails.begin(), tails.end(), x);   // first >= x
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return tails.size();
}

int main() {
    vector<int> a = {10, 9, 2, 5, 3, 7, 101, 18};
    cout << lisQuadratic(a) << " " << lisFast(a) << endl;   // 4 4
}
`,
    },

    complexity: [
      { label: 'DP (ending at i)', time: 'O(n²)', space: 'O(n)', note: 'double loop over (j, i) pairs' },
      { label: 'Tails + binary search', time: 'O(n log n)', space: 'O(n)', note: 'one binary search per element' },
      { label: 'Brute force', time: 'O(2^n · n)', space: 'O(n)', note: 'test every subsequence' },
    ],
    complexityNote: '<p>O(n log n) is optimal in the comparison model. For n = 10<sup>5</sup> the quadratic DP does about 5·10<sup>9</sup> steps: too slow. Use the quadratic DP when you need counts or extra conditions per pair that binary search cannot express.</p>',

    viz: [
      {
        title: 'O(n²) DP',
        legend: { current: 'element being decided', compare: 'earlier element being checked', found: 'dp improved here', dim: 'too big, cannot come before', special: 'best chain end', path: 'part of the LIS' },
        inputs: [{ name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '10, 9, 2, 5, 3, 7, 101, 18' }],
        presets: [
          { label: 'Classic', values: { arr: '10, 9, 2, 5, 3, 7, 101, 18' } },
          { label: 'Ascending', values: { arr: '1, 2, 3, 4, 5, 6' } },
          { label: 'Descending', values: { arr: '9, 7, 5, 3, 1' } },
          { label: 'All equal', values: { arr: '4, 4, 4, 4' } },
          { label: 'Zigzag', values: { arr: '0, 8, 4, 12, 2, 10, 6, 14' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(6, 10), 1, 30).join(', ') }),
        run: function* ({ arr }) {
          const a = lisArr(arr, 1, 12);
          const n = a.length;
          const dp = Array(n).fill(1);
          const parent = Array(n).fill(-1);
          const view = (st, ptr, dst, note) => [
            { kind: 'array', items: a, states: st, pointers: ptr, label: 'A (input)' },
            { kind: 'array', items: dp, states: dst || {}, pointers: ptr && ptr.i !== undefined ? { i: ptr.i } : {}, label: 'dp[i] = LIS length ending at i' },
            { kind: 'text', html: note || `parent[] = [${parent.join(', ')}]` },
          ];
          yield { line: 2, msg: `Each number alone is a chain of length 1, so dp starts as all 1s.`, vars: { n }, views: view({}, {}) };
          for (let i = 1; i < n; i++) {
            yield { line: 3, msg: `Next: the longest chain ending at ${a[i]}.`, vars: { i, 'dp[i]': dp[i] }, views: view({ [i]: 'current' }, { i }) };
            for (let j = 0; j < i; j++) {
              if (a[j] < a[i]) {
                if (dp[j] + 1 > dp[i]) {
                  dp[i] = dp[j] + 1; parent[i] = j;
                  yield { line: [5, 6], msg: `${a[j]} is smaller than ${a[i]}, and chain ${dp[j]} + 1 = ${dp[i]} is better. Update dp.`, vars: { i, j, 'dp[i]': dp[i] }, views: view({ [i]: 'found', [j]: 'compare' }, { i, j }, { [i]: 'found' }) };
                } else {
                  yield { line: 5, msg: `${a[j]} is smaller than ${a[i]}, but ${dp[j] + 1} does not beat the current ${dp[i]}.`, vars: { i, j, 'dp[i]': dp[i] }, views: view({ [i]: 'current', [j]: 'compare' }, { i, j }) };
                }
              } else {
                yield { line: 5, msg: `${a[j]} is not smaller than ${a[i]}, so it cannot come before it.`, vars: { i, j, 'dp[i]': dp[i] }, views: view({ [i]: 'current', [j]: 'dim' }, { i, j }) };
              }
            }
          }
          let best = 0;
          for (let i = 1; i < n; i++) if (dp[i] > dp[best]) best = i;
          yield { line: 7, msg: `Answer = biggest dp = ${dp[best]} (at index ${best}). A chain can end anywhere.`, vars: { best, length: dp[best] }, views: view({ [best]: 'special' }, { best }, { [best]: 'special' }) };
          const seq = [];
          const st = {};
          for (let k = best; k !== -1; k = parent[k]) { seq.unshift(a[k]); st[k] = 'path'; }
          yield { line: [8, 9], msg: `Follow the parents back: one longest chain is [${seq.join(', ')}], length ${dp[best]}.`, vars: { length: dp[best] }, views: view(st, {}, null, `LIS = <b>[${seq.join(', ')}]</b>`) };
        },
      },
      {
        title: 'O(n log n) tails + binary search',
        legend: { current: 'number being placed', compare: 'tail checked by binary search', found: 'appended (chain grew)', swap: 'overwrote a tail', done: 'final tails' },
        inputs: [{ name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '10, 9, 2, 5, 3, 7, 101, 18' }],
        presets: [
          { label: 'Classic', values: { arr: '10, 9, 2, 5, 3, 7, 101, 18' } },
          { label: 'Ascending', values: { arr: '1, 2, 3, 4, 5, 6' } },
          { label: 'Descending', values: { arr: '9, 7, 5, 3, 1' } },
          { label: 'All equal', values: { arr: '4, 4, 4, 4' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(7, 12), 1, 40).join(', ') }),
        pseudocode: [
          'procedure LISfast(A)',
          '  tails ← [ ]            // tails[k] = smallest tail of an increasing subsequence of length k+1',
          '  for each x in A',
          '    k ← first index with tails[k] ≥ x   // binary search (lower bound)',
          '    if k = |tails| then append x          // x extends the longest subsequence',
          '    else tails[k] ← x                     // a smaller tail for length k+1',
          '  return |tails|',
        ],
        run: function* ({ arr }) {
          const a = lisArr(arr, 1, 14);
          const tails = [];
          const view = (ai, st, tst, tptr, note) => [
            { kind: 'array', items: a, states: st || {}, pointers: ai === undefined ? {} : { x: ai }, label: 'A (input)' },
            { kind: 'array', items: tails, states: tst || {}, pointers: tptr || {}, label: `tails (length = ${tails.length})` },
            { kind: 'text', html: note || 'tails is sorted, so we can binary search it.' },
          ];
          yield { line: 2, msg: 'Start with an empty tails list. tails[k] = smallest end of any rising chain of length k+1.', vars: {}, views: view() };
          for (let idx = 0; idx < a.length; idx++) {
            const x = a[idx];
            yield { line: 3, msg: `Next element x = ${x}.`, vars: { x, len: tails.length }, views: view(idx, { [idx]: 'current' }) };
            let lo = 0, hi = tails.length;
            while (lo < hi) {
              const mid = (lo + hi) >> 1;
              const less = tails[mid] < x;
              yield { line: 4, msg: `Check the middle tail ${tails[mid]}: it is ${less ? 'smaller than' : 'at least'} ${x}, so look ${less ? 'right' : 'left'}.`, vars: { x, lo, hi, mid }, views: view(idx, { [idx]: 'current' }, { [mid]: 'compare' }, { lo, hi, mid }) };
              if (less) lo = mid + 1; else hi = mid;
            }
            if (lo === tails.length) {
              tails.push(x);
              yield { line: 5, msg: `${x} is bigger than every tail, so add it. Chain length is now ${tails.length}.`, vars: { x, k: lo, len: tails.length }, views: view(idx, { [idx]: 'found' }, { [lo]: 'found' }) };
            } else {
              const old = tails[lo];
              tails[lo] = x;
              yield { line: 6, msg: `Replace ${old} with ${x}: a chain of length ${lo + 1} can now end smaller, which is never worse.`, vars: { x, k: lo, len: tails.length }, views: view(idx, { [idx]: 'swap' }, { [lo]: 'swap' }) };
            }
          }
          yield { line: 7, msg: `Done. LIS length = ${tails.length}. (The tails list itself may not be a real chain.)`, vars: { length: tails.length }, views: view(undefined, {}, util.range(tails.length).reduce((o, k) => ((o[k] = 'done'), o), {}), {}, `LIS length = <b>${tails.length}</b>`) };
        },
      },
    ],

    quiz: [
      { q: 'In the O(n²) DP, what does <code>dp[i]</code> mean?', options: ['LIS length within the first i elements', 'LIS length that ends exactly at index i', 'The number of increasing subsequences', 'The smallest tail of length i'], answer: 1, explain: 'We must know the last element to extend a subsequence, so the state pins it at index i. "Best in the first i" cannot be extended without knowing its last value.' },
      { q: 'For <code>[10, 9, 2, 5, 3, 7, 101, 18]</code>, what is the LIS length?', options: ['4', '3', '5', '6'], answer: 0, explain: 'For example 2, 3, 7, 18 (or 2, 5, 7, 101). No increasing subsequence of length 5 exists.' },
      { q: 'How do you get the final answer in the O(n²) version?', options: ['dp[n-1]', 'dp[0]', 'sum(dp)', 'max(dp)'], answer: 3, explain: 'The best subsequence may end at any index. For [5, 1, 2, 3, 0] we get dp = [1, 1, 2, 3, 1]: the LIS is 3 but the last cell is 1.' },
      { q: 'In the tails algorithm, what does <code>tails[k]</code> store?', options: ['The k-th element of the input', 'The smallest possible last value of an increasing subsequence of length k+1', 'The largest value seen so far', 'The count of subsequences of length k'], answer: 1, explain: 'A smaller ending is always at least as good for extending later, so only the minimum tail per length matters.' },
      { q: 'What is the tails array after processing <code>[3, 1, 4, 1, 5]</code> (strict LIS)?', options: ['[1, 4, 5]', '[1, 1, 4, 5]', '[3, 4, 5]', '[1, 3, 5]'], answer: 0, explain: '3 → [3]; 1 replaces 3 → [1]; 4 appends → [1, 4]; the second 1 replaces the first tail ≥ 1 which is 1 itself → [1, 4]; 5 appends → [1, 4, 5].' },
      { q: 'Which binary search variant gives a <i>strictly</i> increasing LIS?', options: ['upper_bound (first tail > x)', 'lower_bound (first tail ≥ x)', 'Any of them', 'Linear scan from the right only'], answer: 1, explain: 'With lower_bound an equal value overwrites its twin instead of extending it, so duplicates never count twice. upper_bound would give the longest non-decreasing subsequence.' },
      { q: 'Minimum number of elements to delete so that an array becomes strictly increasing?', options: ['LIS', 'n + LIS', 'n − LIS', 'n / LIS'], answer: 2, explain: 'Keep an LIS (it is already sorted) and delete everything else. Keeping more than LIS elements would be an even longer increasing subsequence.' },
      { q: 'The time complexity of the tails + binary search method is…', options: ['O(n²)', 'O(n)', 'O(log n)', 'O(n log n)'], answer: 3, explain: 'One O(log n) binary search per element over a sorted array of size at most n.' },
    ],

    problems: [
      { title: 'Longest Increasing Subsequence', url: 'https://leetcode.com/problems/longest-increasing-subsequence/', difficulty: 'Medium', note: 'Do the O(n²) DP first, then the tails version.' },
      { title: 'Number of Longest Increasing Subsequence', url: 'https://leetcode.com/problems/number-of-longest-increasing-subsequence/', difficulty: 'Medium', note: 'Keep a count[] next to dp[].' },
      { title: 'Largest Divisible Subset', url: 'https://leetcode.com/problems/largest-divisible-subset/', difficulty: 'Medium', note: 'Sort, then LIS with divisibility and parent pointers.' },
      { title: 'Maximum Length of Pair Chain', url: 'https://leetcode.com/problems/maximum-length-of-pair-chain/', difficulty: 'Medium', note: 'Sort by end; LIS-style chain (greedy also works).' },
      { title: 'Russian Doll Envelopes', url: 'https://leetcode.com/problems/russian-doll-envelopes/', difficulty: 'Hard', note: 'Sort width asc, height desc, then LIS on heights.' },
      { title: 'Minimum Number of Removals to Make Mountain Array', url: 'https://leetcode.com/problems/minimum-number-of-removals-to-make-mountain-array/', difficulty: 'Hard', note: 'LIS from the left plus LIS from the right.' },
    ],
  });

  // ------------------------------------------------------------------ Matrix chain (interval DP)
  DSA.topic({
    id: 'matrix-chain',
    title: 'Interval DP: Matrix Chain Multiplication',
    level: 'advanced',
    minutes: 55,
    summary: 'Choose the cheapest way to parenthesize a product of matrices: dp[i][j] tries every split point k and combines two shorter intervals, filled by increasing interval length.',
    tags: ['dp', 'interval dp', '2D dp', 'matrices', 'parenthesization'],
    prereqs: ['lcs', 'dp-1d'],

    glance: {
      idea: 'Matrices multiply to the same result in any grouping, but the <b>cost</b> differs wildly. For each interval, try every split point and add the two sides plus the cost of joining them. Fill by increasing interval length.',
      analogy: 'merging piles of paper: merging a tiny pile into a huge one over and over is wasteful, so choose the order that keeps merges cheap.',
      steps: [
        'Matrix <code>i</code> has size <code>p[i] x p[i+1]</code>. Set <code>dp[i][i] = 0</code>.',
        'For length 2, 3, ... n, take every interval <code>[i..j]</code>.',
        'Try every split <code>k</code> from <code>i</code> to <code>j-1</code>.',
        'Cost of split: <code>dp[i][k] + dp[k+1][j] + p[i]*p[k+1]*p[j+1]</code>.',
        'Keep the smallest as <code>dp[i][j]</code> and remember <code>k</code>.',
        'Answer is <code>dp[0][n-1]</code>; follow the saved splits for the bracketing.',
      ],
      when: [
        'A chain where you choose an <i>order</i> of combining neighbours: "min cost to merge", "best parenthesization".',
        'You pick a <i>last</i> action inside a range, and the two sides become independent (Burst Balloons).',
        'Substring or interval state <code>dp[i][j]</code> with n up to about 400.',
      ],
      gotchas: [
        'Fill by interval <b>length</b>, not row by row: shorter intervals must exist first.',
        'Indexing: matrix <code>i</code> is <code>p[i] x p[i+1]</code>, so n matrices need n+1 numbers.',
        'Join cost is <code>p[i]*p[k+1]*p[j+1]</code>: the outer two dimensions and the split dimension.',
        'Time is O(n³) with an O(n²) table. Costs grow fast: use 64-bit integers.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Multiply a chain of matrices in the cheapest order.</p><p>Multiplying an <i>a x b</i> matrix by a <i>b x c</i> matrix costs <b>a x b x c</b> little multiplications. The result is <i>a x c</i>.</p><div class="eg">10x30 times 30x5 → cost 10*30*5 = 1500, result 10x5</div>` },
      { title: 'Order changes the price', html: `<p>Grouping never changes the answer matrix, only the work. Take A (10x30), B (30x5), C (5x60):</p><div class="eg">(A B) C = 1500 + 10*5*60 = 4500
A (B C) = 9000 + 10*30*60 = 27000</div><p>Same result, six times the work. We want the cheapest grouping.</p><p>Store the sizes in one list <code>p = [10, 30, 5, 60]</code>: matrix <i>i</i> is <code>p[i] x p[i+1]</code>.</p>` },
      { title: 'Key insight: the last multiplication', html: `<p>Any grouping ends with one final multiply that joins a left part and a right part. Try every place <i>k</i> to cut the chain in two.</p><div class="eg">A B C D
cut after A: A | BCD
cut after B: AB | CD
cut after C: ABC | D</div><p>Each side is a smaller chain: the same problem, shorter.</p>` },
      { title: 'The formula', html: `<p>For a chain from <i>i</i> to <i>j</i>, a cut at <i>k</i> costs:</p><div class="eg">best(left) + best(right) + cost to join them
AB | C joins 10x5 with 5x60: 10*5*60</div><p>The join cost uses the left's rows, the cut dimension, and the right's columns. Take the smallest over all cuts and store it in <code>dp[i][j]</code>.</p>` },
      { title: 'Fill order: short to long', html: `<p>Single matrices cost 0. Then do all pairs, then all triples, and so on. Each longer chain only needs shorter ones, which are already done.</p><div class="eg">length 1: 0
length 2: AB, BC, CD
length 3: ABC, BCD
length 4: ABCD  ← answer</div>` },
      { title: 'Cost and recap', html: `<p>About n² intervals, each trying up to n cuts: <b>n³</b> steps. 100 matrices is about 1,000,000 steps. Trying every bracketing would be astronomically more.</p><p class="big">"Try every last cut; combine two shorter intervals; fill short to long."</p><p>Press <b>Play</b> and watch each interval try its cuts.</p>` },
    ],

    lesson: [
      {
        h: 'The problem: order matters for cost, not for the answer',
        html: `<p>Multiplying a <code>p x q</code> matrix by a <code>q x r</code> matrix costs <code>p·q·r</code> scalar multiplications and gives a <code>p x r</code> matrix. Matrix multiplication is <i>associative</i>, so <code>(AB)C = A(BC)</code>: the result never depends on the parenthesization, but the <b>cost</b> does.</p>
        <p>Let <code>A</code> be 10x30, <code>B</code> 30x5, <code>C</code> 5x60:</p>
        <ul><li><code>(AB)C</code>: AB costs 10·30·5 = 1500 and is 10x5; then (AB)C costs 10·5·60 = 3000. Total <b>4500</b>.</li>
        <li><code>A(BC)</code>: BC costs 30·5·60 = 9000 and is 30x60; then A(BC) costs 10·30·60 = 18000. Total <b>27000</b>.</li></ul>
        <p>Six times more work for the same answer. Given matrices <code>M<sub>0</sub>..M<sub>n-1</sub></code> where <code>M<sub>i</sub></code> is <code>p[i] x p[i+1]</code> (so n matrices need n+1 dimensions), find the cheapest parenthesization. The number of parenthesizations is the Catalan number <code>C(n-1)</code> (for n = 4 it is 5, for n = 10 it is 4862, for n = 20 it is about 1.7 billion), so brute force dies quickly.</p>`,
      },
      {
        h: 'Interval DP: the pattern',
        html: `<p>Whatever the final parenthesization is, the <b>outermost multiplication</b> splits the chain into a left part <code>M<sub>i</sub>..M<sub>k</sub></code> and a right part <code>M<sub>k+1</sub>..M<sub>j</sub></code>, each parenthesized independently. The left part produces a <code>p[i] x p[k+1]</code> matrix, the right part a <code>p[k+1] x p[j+1]</code> matrix, and combining them costs <code>p[i]·p[k+1]·p[j+1]</code>.</p>
        <pre>dp[i][j] = min cost to multiply M_i .. M_j
dp[i][i] = 0                                     (one matrix: nothing to do)
dp[i][j] = min over k in [i, j-1] of
             dp[i][k] + dp[k+1][j] + p[i]*p[k+1]*p[j+1]</pre>
        <p>This is the template for <b>interval DP</b>: the state is a contiguous range <code>[i, j]</code>; the transition picks a split point (or "the last/first thing to happen") and combines two strictly smaller intervals. Answer: <code>dp[0][n-1]</code>.</p>
        <p><b>Fill order matters.</b> <code>dp[i][j]</code> needs shorter intervals nested inside it, so we iterate by <b>interval length</b>: all length-2 intervals, then length 3, and so on. A plain row-by-row sweep fails, since <code>dp[k+1][j]</code> would not be ready yet. (Alternative: loop <code>i</code> from n-1 down to 0 and <code>j</code> upward, or use memoised recursion and skip the ordering problem.)</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Dimensions <code>p = [10, 30, 5, 60]</code>: matrices A (10x30), B (30x5), C (5x60).</p>
        <table><tr><th>interval</th><th>split k</th><th>cost = left + right + p[i]·p[k+1]·p[j+1]</th><th>best</th></tr>
        <tr><td>A..B</td><td>A | B</td><td>0 + 0 + 10·30·5 = 1500</td><td>1500</td></tr>
        <tr><td>B..C</td><td>B | C</td><td>0 + 0 + 30·5·60 = 9000</td><td>9000</td></tr>
        <tr><td rowspan="2">A..C</td><td>A | BC</td><td>0 + 9000 + 10·30·60 = 27000</td><td rowspan="2"><b>4500</b></td></tr>
        <tr><td>AB | C</td><td>1500 + 0 + 10·5·60 = 4500</td></tr></table>
        <p>The answer is 4500 with split <code>split[0][2] = 1</code>, i.e. (A B) | C. To print the parenthesization, recurse: <code>paren(i, j)</code> returns the matrix name if <code>i = j</code>, otherwise <code>"(" + paren(i, k) + paren(k+1, j) + ")"</code> with <code>k = split[i][j]</code>. That gives <code>((AB)C)</code>.</p>
        <p>A classic textbook instance: <code>p = [30, 35, 15, 5, 10, 20, 25]</code> yields 15125 with <code>((A(BC))((DE)F))</code>. Try it in the visualizer.</p>`,
      },
      {
        h: 'Why it is correct, and the cost',
        html: `<p><b>Optimal substructure.</b> Fix an optimal parenthesization with outermost split <code>k</code>. Its left subchain must itself be parenthesized optimally for <code>[i, k]</code>, otherwise replacing it by a cheaper one would lower the total (the cost of the final multiplication depends only on the dimensions, not on how the sub-products were computed). Same for the right. The DP tries all k, so it covers the optimal one.</p>
        <p><b>Cost.</b> There are <code>O(n²)</code> intervals and each tries up to <code>n</code> splits at O(1) each: <b>O(n³) time</b>, <b>O(n²) space</b>. (Faster O(n log n) algorithms exist, Hu-Shing, but are rarely used.)</p>
        <p><b>Edge cases.</b> One matrix (two dimensions): cost 0. Two matrices: just the one product. Dimension compatibility is guaranteed by the single array <code>p</code>, which is why the problem is stated that way. Beware integer overflow: costs reach about <code>n·max(p)³</code>, so use 64-bit for large inputs.</p>`,
      },
      {
        h: 'Other interval-DP problems and how to recognise them',
        html: `<p>Reach for interval DP when the problem is about a <b>contiguous range</b> that is repeatedly split, merged or shrunk, and the cost of combining depends on the two ends:</p>
        <ul><li><b>Burst Balloons:</b> pick the <i>last</i> balloon <code>k</code> to burst in <code>(i, j)</code>; neighbours at that moment are the interval ends. Cost <code>nums[i]·nums[k]·nums[j]</code> plus two sub-intervals. Same shape as matrix chain.</li>
        <li><b>Minimum Cost to Merge Stones / Stone Game:</b> merge adjacent piles with prefix sums for the combine cost.</li>
        <li><b>Palindrome Partitioning II, Longest Palindromic Substring:</b> dp over (i, j) ranges, shrink from both ends.</li>
        <li><b>Optimal BST, Boolean Parenthesization, Strange Printer, Remove Boxes:</b> choose a root or a last operation k in the range.</li></ul>
        <p>The cue: "n up to 100-500", "adjacent elements are merged/removed", "order of operations matters". The O(n³) cost fits n of a few hundred. The recurring trick: think about the <b>last</b> operation inside the interval (it makes the two sides independent), not the first.</p>`,
      },
    ],
    takeaways: [
      'Matrix <code>M<sub>i</sub></code> is <code>p[i] x p[i+1]</code>; multiplying a (a x b) by (b x c) costs <code>a·b·c</code>. Parenthesization changes cost, not the result.',
      '<code>dp[i][j] = min over k of dp[i][k] + dp[k+1][j] + p[i]·p[k+1]·p[j+1]</code>, with <code>dp[i][i] = 0</code>.',
      'Fill by increasing interval <b>length</b> so both sub-intervals are ready; answer is <code>dp[0][n-1]</code>.',
      'O(n³) time, O(n²) space. Store <code>split[i][j]</code> to rebuild the parenthesization recursively.',
      'Interval DP template: state = range, transition = pick a split / last operation, combine two smaller ranges (Burst Balloons, stones, optimal BST).',
    ],

    pseudocode: [
      'procedure matrixChain(p)          // M_i is p[i] × p[i+1], i = 0..n-1',
      '  dp[i][i] ← 0 for all i',
      '  for len ← 2 to n                // interval length',
      '    for i ← 0 to n-len',
      '      j ← i+len-1;  dp[i][j] ← ∞',
      '      for k ← i to j-1             // outermost split: [i..k] | [k+1..j]',
      '        cost ← dp[i][k] + dp[k+1][j] + p[i]·p[k+1]·p[j+1]',
      '        if cost < dp[i][j] then dp[i][j] ← cost; split[i][j] ← k',
      '  return dp[0][n-1]                // parenthesize via split[][]',
    ],

    code: {
      python: `
def matrix_chain(p):
    n = len(p) - 1                      # number of matrices; M_i is p[i] x p[i+1]
    dp = [[0] * n for _ in range(n)]
    split = [[0] * n for _ in range(n)]
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            dp[i][j] = float("inf")
            for k in range(i, j):
                cost = dp[i][k] + dp[k + 1][j] + p[i] * p[k + 1] * p[j + 1]
                if cost < dp[i][j]:
                    dp[i][j] = cost
                    split[i][j] = k

    def paren(i, j):
        if i == j:
            return chr(ord("A") + i)
        k = split[i][j]
        return "(" + paren(i, k) + paren(k + 1, j) + ")"

    return dp[0][n - 1], paren(0, n - 1)

cost, order = matrix_chain([10, 30, 5, 60])
print(cost, order)                      # 4500 ((AB)C)
assert (cost, order) == (4500, "((AB)C)")
assert matrix_chain([30, 35, 15, 5, 10, 20, 25])[0] == 15125
assert matrix_chain([5, 10])[0] == 0    # a single matrix
`,
      java: `
public class MatrixChain {
    static long matrixChain(int[] p) {
        int n = p.length - 1;                       // number of matrices
        long[][] dp = new long[n][n];
        for (int len = 2; len <= n; len++) {
            for (int i = 0; i + len - 1 < n; i++) {
                int j = i + len - 1;
                dp[i][j] = Long.MAX_VALUE;
                for (int k = i; k < j; k++) {
                    long cost = dp[i][k] + dp[k + 1][j] + (long) p[i] * p[k + 1] * p[j + 1];
                    dp[i][j] = Math.min(dp[i][j], cost);
                }
            }
        }
        return dp[0][n - 1];
    }

    public static void main(String[] args) {
        System.out.println(matrixChain(new int[]{10, 30, 5, 60}));   // 4500
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

long long matrixChain(const vector<int>& p) {
    int n = p.size() - 1;                            // number of matrices
    vector<vector<long long>> dp(n, vector<long long>(n, 0));
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            dp[i][j] = LLONG_MAX;
            for (int k = i; k < j; k++) {
                long long cost = dp[i][k] + dp[k + 1][j] + 1LL * p[i] * p[k + 1] * p[j + 1];
                dp[i][j] = min(dp[i][j], cost);
            }
        }
    }
    return dp[0][n - 1];
}

int main() {
    cout << matrixChain({10, 30, 5, 60}) << endl;    // 4500
}
`,
    },

    complexity: [
      { label: 'Time', time: 'O(n³)', space: '—', note: 'O(n²) intervals x O(n) split points' },
      { label: 'Space', time: '—', space: 'O(n²)', note: 'dp table (plus split table to rebuild the order)' },
      { label: 'Brute force', time: 'Catalan(n-1) ≈ 4^n', space: 'O(n)', note: 'enumerate every parenthesization' },
    ],
    complexityNote: '<p>For n = 500 the DP does about 2·10<sup>7</sup> split evaluations, which is fine. Knuth-type optimisations reduce some interval DPs to O(n²) when the split point is monotone, but not this one in general.</p>',

    viz: [
      {
        title: 'Matrix chain DP',
        legend: { current: 'interval being solved', compare: 'left and right parts / dimensions used', found: 'new cheapest split', special: 'final answer' },
        inputs: [{ name: 'dims', label: 'Dimensions p[0..n] (n+1 numbers for n matrices)', type: 'numbers', default: '10, 30, 5, 60, 8' }],
        presets: [
          { label: '3 matrices (10,30,5,60)', values: { dims: '10, 30, 5, 60' } },
          { label: 'CLRS (6 matrices)', values: { dims: '30, 35, 15, 5, 10, 20, 25' } },
          { label: 'Two matrices', values: { dims: '4, 7, 3' } },
          { label: 'All equal sizes', values: { dims: '5, 5, 5, 5, 5' } },
        ],
        random: () => ({ dims: util.randArray(util.randInt(4, 7), 2, 40).join(', ') }),
        run: function* ({ dims }) {
          if (dims.length < 3 || dims.length > 8) throw new Error('Give 3 to 8 dimensions (2 to 7 matrices).');
          if (dims.some((d) => d < 1 || !Number.isInteger(d))) throw new Error('Dimensions must be positive integers.');
          const p = dims.slice();
          const n = p.length - 1;
          const names = util.range(n).map((i) => String.fromCharCode(65 + i));
          const dp = Array.from({ length: n }, () => Array(n).fill(0));
          const shown = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : '')));
          const sp = Array.from({ length: n }, () => Array(n).fill(''));
          const sizes = util.range(n).map((i) => `${names[i]}: ${p[i]}x${p[i + 1]}`).join(', ');
          const view = (st, pst, note) => [
            { kind: 'grid', cells: shown, rowLabels: names, colLabels: names, states: st, label: 'dp[i][j] = min cost to multiply Mi..Mj (rows i, cols j)' },
            { kind: 'grid', cells: sp, rowLabels: names, colLabels: names, label: 'split[i][j] = best k (last multiplication splits after Mk)', compact: true },
            { kind: 'array', items: p, states: pst || {}, label: 'p (dimensions)', indexLabels: util.range(p.length).map((i) => 'p' + i) },
            { kind: 'text', html: note || `Matrices: ${sizes}` },
          ];
          yield { line: 2, msg: `${n} matrices (${sizes}). One matrix alone costs 0, so the diagonal is 0.`, vars: { n }, views: view({}) };
          for (let len = 2; len <= n; len++) {
            for (let i = 0; i + len - 1 < n; i++) {
              const j = i + len - 1;
              dp[i][j] = Infinity;
              yield { line: 5, msg: `Chain ${names[i]}..${names[j]} (${len} matrices): try every place to cut it.`, vars: { len, i, j }, views: view({ [`${i},${j}`]: 'current' }) };
              for (let k = i; k < j; k++) {
                const left = dp[i][k], right = dp[k + 1][j];
                const mult = p[i] * p[k + 1] * p[j + 1];
                const cost = left + right + mult;
                const better = cost < dp[i][j];
                if (better) { dp[i][j] = cost; sp[i][j] = names[k]; shown[i][j] = cost; }
                yield { line: better ? [7, 8] : 7, msg: `Cut after ${names[k]}: left ${left} + right ${right} + join ${p[i]}·${p[k + 1]}·${p[j + 1]} = ${cost}. ${better ? 'New best!' : `Not better than ${dp[i][j]}.`}`, vars: { i, j, k, left, right, mult, cost, best: dp[i][j] }, views: view({ [`${i},${j}`]: better ? 'found' : 'current', [`${i},${k}`]: 'compare', [`${k + 1},${j}`]: 'compare' }, { [i]: 'compare', [k + 1]: 'compare', [j + 1]: 'compare' }) };
              }
              shown[i][j] = dp[i][j];
            }
          }
          const paren = (i, j) => (i === j ? names[i] : `(${paren(i, sp[i][j].charCodeAt(0) - 65)}${paren(sp[i][j].charCodeAt(0) - 65 + 1, j)})`);
          const order = n === 1 ? names[0] : paren(0, n - 1);
          yield { line: 9, msg: `Cheapest cost = ${dp[0][n - 1]}. Following the saved cuts gives the order ${order}.`, vars: { answer: dp[0][n - 1] }, views: view({ [`0,${n - 1}`]: 'special' }, {}, `Best parenthesization: <b>${order}</b> with <b>${dp[0][n - 1]}</b> multiplications.`) };
        },
      },
    ],

    quiz: [
      { q: 'What does multiplying a 10x30 matrix by a 30x5 matrix cost (scalar multiplications)?', options: ['300', '45', '1500', '150'], answer: 2, explain: 'Cost is rows(A) · cols(A) · cols(B) = 10 · 30 · 5 = 1500, and the result is 10x5.' },
      { q: 'How many ways are there to fully parenthesize a product of 4 matrices?', options: ['4', '24', '5', '8'], answer: 2, explain: 'Catalan(3) = 5: (A(B(CD))), (A((BC)D)), ((AB)(CD)), ((A(BC))D), (((AB)C)D).' },
      { q: 'In <code>dp[i][j] = min over k of dp[i][k] + dp[k+1][j] + p[i]·p[k+1]·p[j+1]</code>, what is the last term?', options: ['Cost of multiplying the two resulting matrices', 'Cost of the left chain', 'The sum of all dimensions', 'The cost of transposing'], answer: 0, explain: 'The left product is p[i] x p[k+1] and the right is p[k+1] x p[j+1]; multiplying those two costs p[i]·p[k+1]·p[j+1].' },
      { q: 'Why must the table be filled by increasing interval length?', options: ['To save memory', 'dp[i][j] depends on shorter intervals inside [i, j], which must already be computed', 'Because j must be larger than i', 'It does not matter; any order works'], answer: 1, explain: 'dp[i][k] and dp[k+1][j] are strictly shorter intervals. Row-by-row order would read dp[k+1][j] before it is filled.' },
      { q: 'What is the minimum cost for dimensions <code>p = [10, 30, 5, 60]</code>?', options: ['27000', '1500', '3000', '4500'], answer: 3, explain: '(AB)C = 10·30·5 + 10·5·60 = 1500 + 3000 = 4500, versus A(BC) = 9000 + 18000 = 27000.' },
      { q: 'What are the time and space complexities of the DP for n matrices?', options: ['O(n³) time, O(n²) space', 'O(n²) time, O(n) space', 'O(2^n) time, O(n) space', 'O(n log n) time, O(n) space'], answer: 0, explain: 'O(n²) intervals, each trying up to n-1 split points; the table holds n² entries.' },
      { q: 'Which of these is solved with the same interval-DP shape?', options: ['Coin Change', 'Burst Balloons', 'Climbing Stairs', 'Longest Increasing Subsequence'], answer: 1, explain: 'In Burst Balloons you choose the last balloon k to burst inside (i, j); the two sides become independent sub-intervals, exactly like a matrix-chain split.' },
      { q: 'Does the choice of parenthesization change the resulting matrix product?', options: ['Yes, the values change', 'Only for square matrices', 'It changes the dimensions', 'No, only the number of operations'], answer: 3, explain: 'Matrix multiplication is associative, so every parenthesization gives the same matrix. Only the cost differs.' },
    ],

    problems: [
      { title: 'Matrix Chain Multiplication (GfG)', url: 'https://www.geeksforgeeks.org/problems/matrix-chain-multiplication0303/1', difficulty: 'Medium', note: 'The original problem.' },
      { title: 'Minimum Score Triangulation of Polygon', url: 'https://leetcode.com/problems/minimum-score-triangulation-of-polygon/', difficulty: 'Medium', note: 'dp[i][j] over polygon vertices, split at k forming triangle (i, k, j).' },
      { title: 'Burst Balloons', url: 'https://leetcode.com/problems/burst-balloons/', difficulty: 'Hard', note: 'Pick the LAST balloon to burst in each interval: the matrix chain template.' },
      { title: 'Minimum Cost to Merge Stones', url: 'https://leetcode.com/problems/minimum-cost-to-merge-stones/', difficulty: 'Hard', note: 'Interval DP with an extra "number of piles" dimension.' },
      { title: 'Palindrome Partitioning II', url: 'https://leetcode.com/problems/palindrome-partitioning-ii/', difficulty: 'Hard', note: 'Precompute is-palindrome for every (i, j), then a 1D cut DP.' },
      { title: 'Strange Printer', url: 'https://leetcode.com/problems/strange-printer/', difficulty: 'Hard', note: 'dp[i][j] over substrings, split where s[k] matches s[i].' },
    ],
  });

  // ------------------------------------------------------------------ Bitmask DP / TSP
  const parseMatrix = (raw) => {
    const rows = String(raw).split(/[;\n]+/).map((r) => r.trim()).filter(Boolean).map((r) => r.split(/[\s,]+/).map(Number));
    const n = rows.length;
    if (n < 3 || n > 6) throw new Error('Use 3 to 6 cities (a square matrix, rows separated by ";").');
    for (const r of rows) {
      if (r.length !== n || r.some((x) => !Number.isFinite(x))) throw new Error('The distance matrix must be square with numeric entries.');
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i !== j && rows[i][j] < 1) throw new Error('Distances between different cities must be positive.');
      if (rows[i][j] !== rows[j][i]) throw new Error('Matrix must be symmetric (distance A to B = B to A).');
    }
    return rows;
  };
  const randMatrix = (n) => {
    const d = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) d[i][j] = d[j][i] = util.randInt(3, 40);
    return d.map((r) => r.join(' ')).join('; ');
  };

  DSA.topic({
    id: 'bitmask-dp',
    title: 'Bitmask DP: Travelling Salesman',
    level: 'advanced',
    minutes: 55,
    summary: 'Encode the set of visited items as the bits of an integer: Held-Karp solves TSP in O(n²·2ⁿ) with dp[mask][last] instead of trying all n! tours.',
    tags: ['dp', 'bitmask', 'subsets', 'tsp', 'held-karp', 'np-hard'],
    prereqs: ['lcs', 'bit-manipulation'],

    glance: {
      idea: 'Store "which cities I have visited" as the bits of one integer (a <b>mask</b>). Then <code>dp[mask][last]</code> = cheapest way to visit exactly that set and stand at <code>last</code>. This is Held-Karp.',
      analogy: 'a row of light switches, one per city: the pattern of on-switches is your visited set, and it doubles as an array index.',
      steps: [
        'Number cities 0..n-1. Bit <code>i</code> of <code>mask</code> is 1 if city <code>i</code> is visited.',
        'Start: <code>dp[1][0] = 0</code> (only city 0 visited, standing at 0). Everything else is infinity.',
        'For each mask containing city 0 and each <code>j != 0</code> in it: <code>dp[mask][j] = min over i of dp[mask without j][i] + dist[i][j]</code>.',
        'Process masks in increasing order, so smaller sets are done first.',
        'Close the loop: <code>answer = min over j of dp[full][j] + dist[j][0]</code>.',
        'Store the best <code>i</code> each time to rebuild the tour by walking back.',
      ],
      when: [
        'Small set of items, <b>n &lt;= ~20</b>, and the state must remember which are used.',
        'Visit every city once at minimum cost (TSP), assign n tasks to n workers, partition into groups.',
        'Words like "visit all", "each used exactly once", "subset of at most 20".',
      ],
      gotchas: [
        'Complexity <code>O(n² · 2ⁿ)</code>; memory <code>n · 2ⁿ</code>. n = 25 is already too big.',
        'Skip unreachable states (<code>j</code> not in mask). Adding to infinity can overflow, so use a safe large value.',
        'Use <code>1 &lt;&lt; i</code> (and <code>1L</code> in long masks) to avoid shifting bugs.',
        'Forgetting the final return edge to city 0.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Visit every city once, return home, and travel as little as possible.</p><div class="eg">A-B 5     A-C 9     B-C 7
A→B→C→A = 5 + 7 + 9 = 21</div><p>This is the <dfn title="Travelling Salesman Problem: shortest round trip through all cities">TSP</dfn>. Trying every order of n cities means about n! tours (n! = n x (n-1) x ... x 1): 20 cities is about 2 x 10<sup>18</sup>.</p>` },
      { title: 'What must we remember?', html: `<p>Halfway through a trip, only two facts matter for the future:</p><ul><li>which cities are <b>already visited</b></li><li>which city we are <b>standing in</b></li></ul><p>The order we took to get here does not matter. That is why DP works.</p>` },
      { title: 'A set as one number', html: `<p>Give each city a bit. Bit on = visited. The whole set becomes one integer, a <dfn title="An integer used as a set: bit i = 1 means item i is in it">bitmask</dfn>.</p><div class="eg">cities  C B A
mask    1 0 1   = 5   → {A, C} visited</div><p>Read bits right to left: A is the rightmost bit. Now the set can index a table.</p>` },
      { title: 'The table', html: `<p><code>dp[mask][j]</code> = cheapest trip that starts at A, visits exactly the cities in <code>mask</code>, and ends at <code>j</code>.</p><div class="eg">dp[{A}][A] = 0
dp[{A,B}][B] = 5
dp[{A,C}][C] = 9</div>` },
      { title: 'Filling one table cell', html: `<p>To end at <i>j</i>, remove <i>j</i> from the set, and ask which city <i>i</i> you came from:</p><div class="eg">dp[{A,B,C}][C]
 = dp[{A,B}][B] + dist(B,C)
 = 5 + 7 = 12</div><p>With more cities, try every possible previous city <i>i</i> and keep the smallest.</p>` },
      { title: 'Finish the loop', html: `<p>When the mask has all cities, add the road home from each end city and pick the minimum.</p><div class="eg">end at C: 12 + dist(C,A) 9 = 21
end at B: 16 + dist(B,A) 5 = 21
best = 21</div><p>Walk back through the saved choices to print the route.</p>` },
      { title: 'Cost and recap', html: `<p>2<sup>n</sup> masks x n ends x n choices: <b>n² x 2<sup>n</sup></b>. For 20 cities about 400 million steps, versus 2 x 10<sup>18</sup> tours.</p><p class="big">"Mask = visited set; dp[mask][last] = cheapest path; add one city at a time."</p><p>Press <b>Play</b> and watch the table fill by set size.</p>` },
    ],

    lesson: [
      {
        h: 'Subsets as integers',
        html: `<p>When a DP state must remember <i>which items of a small set have been used</i>, store that set as an integer whose bit <code>i</code> says whether item <code>i</code> is in. With n &le; ~20 items, every subset fits in an <code>int</code> and the integers <code>0 .. 2<sup>n</sup>-1</code> enumerate <b>all</b> subsets, so a table indexed by mask is just an array.</p>
        <table><tr><th>operation</th><th>expression</th><th>example (mask = 0b0101)</th></tr>
        <tr><td>is item j in the set?</td><td><code>(mask &gt;&gt; j) &amp; 1</code></td><td>j=2 → 1, j=1 → 0</td></tr>
        <tr><td>add item j</td><td><code>mask | (1 &lt;&lt; j)</code></td><td>j=1 → 0b0111</td></tr>
        <tr><td>remove item j (in set)</td><td><code>mask ^ (1 &lt;&lt; j)</code> or <code>mask &amp; ~(1 &lt;&lt; j)</code></td><td>j=0 → 0b0100</td></tr>
        <tr><td>full set of n items</td><td><code>(1 &lt;&lt; n) - 1</code></td><td>n=4 → 0b1111</td></tr>
        <tr><td>number of items</td><td><code>popcount(mask)</code></td><td>2</td></tr></table>
        <p>Because removing a bit makes the integer <i>smaller</i>, iterating masks in increasing numeric order guarantees that every sub-mask you depend on has already been computed. That is the iteration order of bitmask DP.</p>`,
      },
      {
        h: 'The Travelling Salesman Problem',
        html: `<p>Given n cities and the distance between each pair, find the shortest route that visits every city exactly once and returns to the start. It is NP-hard, so no polynomial algorithm is known. Brute force tries <code>(n-1)!</code> orders (we can fix the start): for n = 15 that is 8.7·10<sup>10</sup>, for n = 20 about 1.2·10<sup>17</sup>.</p>
        <p>The insight of <b>Held-Karp</b> (1962): to extend a partial route you only need to know <i>which cities you have visited</i> and <i>where you are now</i>; the order in which you visited them is irrelevant for what comes next. Two partial routes with the same visited set and same current city are interchangeable, so keep only the cheaper one.</p>
        <pre>dp[mask][j] = min cost of a path that starts at city 0,
              visits exactly the cities in mask, and ends at city j   (j in mask)
dp[{0}][0] = 0
dp[mask][j] = min over i in mask \\ {j} of  dp[mask \\ {j}][i] + dist[i][j]
answer     = min over j != 0 of  dp[all][j] + dist[j][0]</pre>
        <p>States: <code>2<sup>n</sup>·n</code>. Each is a min over up to n predecessors, giving <b>O(n²·2<sup>n</sup>)</b> time and <b>O(n·2<sup>n</sup>)</b> space. For n = 20 that is about 4·10<sup>8</sup> operations (feasible) versus 10<sup>17</sup>.</p>`,
      },
      {
        h: 'Worked example: 4 cities',
        html: `<p>Distances: A-B 10, A-C 15, A-D 20, B-C 35, B-D 25, C-D 30. Start at A.</p>
        <table><tr><th>mask (visited)</th><th>ends at</th><th>computation</th><th>dp</th></tr>
        <tr><td>{A,B}</td><td>B</td><td>dp[{A}][A] + 10</td><td>10</td></tr>
        <tr><td>{A,C}</td><td>C</td><td>0 + 15</td><td>15</td></tr>
        <tr><td>{A,D}</td><td>D</td><td>0 + 20</td><td>20</td></tr>
        <tr><td>{A,B,C}</td><td>B</td><td>dp[{A,C}][C] + 35 = 50</td><td>50</td></tr>
        <tr><td>{A,B,C}</td><td>C</td><td>dp[{A,B}][B] + 35 = 45</td><td>45</td></tr>
        <tr><td>{A,B,D}</td><td>B | D</td><td>20 + 25 | 10 + 25</td><td>45 | 35</td></tr>
        <tr><td>{A,C,D}</td><td>C | D</td><td>20 + 30 | 15 + 30</td><td>50 | 45</td></tr>
        <tr><td>{A,B,C,D}</td><td>B</td><td>min(50 + 35, 45 + 25)</td><td>70</td></tr>
        <tr><td>{A,B,C,D}</td><td>C</td><td>min(45 + 35, 35 + 30)</td><td>65</td></tr>
        <tr><td>{A,B,C,D}</td><td>D</td><td>min(50 + 25, 45 + 30)</td><td>75</td></tr></table>
        <p>Close the tour: <code>min(70 + d(B,A), 65 + d(C,A), 75 + d(D,A)) = min(80, 80, 95) = 80</code>. For example A → B → D → C → A = 10 + 25 + 30 + 15 = 80.</p>
        <p>To print the tour, store <code>parent[mask][j]</code> = the best predecessor i. Start from the best last city j on the full mask, repeatedly step to <code>parent</code> and clear bit j, until only city 0 remains; reverse the list.</p>`,
      },
      {
        h: 'Why it is correct and common mistakes',
        html: `<p><b>Optimal substructure.</b> Take an optimal path P from 0 through set S ending at j, and let i be the city just before j. The prefix of P is a path from 0 through <code>S \\ {j}</code> ending at i; if a cheaper such path existed, appending the edge i→j would give a cheaper P. So <code>dp[S][j]</code> is determined by the best <code>dp[S \\ {j}][i]</code> plus the last edge. Only the pair (set, last city) matters because the future cost depends only on which cities remain and where we stand.</p>
        <p><b>Why fix the start.</b> A tour is a cycle: rotating it gives the same cost. Fixing city 0 removes a factor of n and lets us restrict to masks containing bit 0, halving the table again.</p>
        <ul><li><b>Unreachable states</b> (<code>j</code> not in <code>mask</code>) must stay at infinity and be skipped; do not let <code>INF + w</code> overflow (use a large constant like 10<sup>9</sup> in int, or check before adding).</li>
        <li><b>Precedence:</b> in C, C++ and Java the comparison <code>==</code> binds tighter than <code>&amp;</code>, so <code>mask &amp; (1 &lt;&lt; j) == 0</code> means <code>mask &amp; ((1 &lt;&lt; j) == 0)</code> (a compile error in Java, a silent bug in C++). Always write <code>(mask &gt;&gt; j) &amp; 1</code> or <code>(mask &amp; (1 &lt;&lt; j)) == 0</code>. Also use <code>1LL &lt;&lt; j</code> (or <code>1L</code>) when n can exceed 30.</li>
        <li><b>Asymmetric distances</b> work too: the DP uses <code>dist[i][j]</code> in travel direction. (The visualizer requires symmetric input just so it can draw undirected edges.)</li>
        <li><b>Missing edges:</b> treat as INF and skip.</li></ul>`,
      },
      {
        h: 'Where else bitmask DP appears',
        html: `<p>Recognise it by <b>small n (up to ~20-23) plus "each item used at most once" or "assign items to slots"</b>. The state is "set of items already handled" (+ maybe a current position):</p>
        <ul><li><b>Shortest Path Visiting All Nodes</b> (BFS over (node, mask)).</li>
        <li><b>Assignment problems:</b> assign n tasks to n workers at minimum cost: <code>dp[mask]</code> where the number of set bits tells which worker is next. Time <code>O(n·2<sup>n</sup>)</code>. For a plain cost matrix the Hungarian algorithm (O(n³)) is far faster; the bitmask version wins when the cost depends on the set already used.</li>
        <li><b>Partition to K Equal Sum Subsets:</b> <code>dp[mask]</code> = current partial sum modulo target.</li>
        <li><b>Subset-sum style covering:</b> Minimum Number of Work Sessions, Smallest Sufficient Team, Fair Distribution of Cookies.</li>
        <li><b>Counting Hamiltonian paths</b> or Hamiltonian cycle existence: same DP with booleans or counts.</li>
        <li><b>Profile / broken-profile DP:</b> mask of a grid row (tilings, "no two adjacent" placements).</li>
        <li><b>Submask enumeration</b> <code>for (s = m; s; s = (s-1) &amp; m)</code> gives the <code>O(3<sup>n</sup>)</code> subset-partition DPs.</li></ul>
        <div class="callout">Heuristic for interviews: if the constraint says n &le; 15-20 and a greedy/ordinary DP does not apply, think "bitmask". If n is 100+, TSP-like problems need approximation or heuristics.</div>`,
      },
    ],
    takeaways: [
      'A subset of n items is an n-bit integer: test <code>(mask &gt;&gt; j) &amp; 1</code>, add <code>mask | (1 &lt;&lt; j)</code>, remove <code>mask ^ (1 &lt;&lt; j)</code>. Works for n up to ~20.',
      'Held-Karp: <code>dp[mask][j]</code> = shortest path from city 0 visiting exactly <code>mask</code> and ending at j; <code>dp[mask][j] = min dp[mask \\ j][i] + dist[i][j]</code>.',
      'Answer: <code>min over j of dp[full][j] + dist[j][0]</code>. Time <code>O(n²·2ⁿ)</code>, space <code>O(n·2ⁿ)</code>, versus <code>(n-1)!</code> brute force.',
      'Iterate masks in increasing order so every smaller mask is ready; fix the start city so rotations are not counted.',
      'Same pattern solves assignment, partition-into-groups, and shortest-path-visiting-all-nodes problems.',
    ],

    pseudocode: [
      'procedure tsp(dist, n)              // tour starts and ends at city 0',
      '  dp[mask][j] ← ∞;  dp[{0}][0] ← 0   // mask = visited set, j = current city',
      '  for mask ← 1 to 2^n - 1 (masks containing city 0, increasing)',
      '    for each j in mask, j ≠ 0',
      '      prev ← mask without j',
      '      dp[mask][j] ← min over i in prev of dp[prev][i] + dist[i][j]',
      '  ans ← min over j ≠ 0 of dp[full][j] + dist[j][0]',
      '  follow parent[][] back from the best j to rebuild the tour',
      '  return ans',
    ],

    code: {
      python: `
def held_karp(dist):
    n = len(dist)
    INF = float("inf")
    full = (1 << n) - 1
    dp = [[INF] * n for _ in range(1 << n)]
    parent = [[-1] * n for _ in range(1 << n)]
    dp[1][0] = 0                                   # only city 0 visited, standing at 0
    for mask in range(1, 1 << n):
        if not mask & 1:                           # tours always contain the start city
            continue
        for j in range(1, n):
            if not (mask >> j) & 1:
                continue
            prev = mask ^ (1 << j)                 # the set before arriving at j
            for i in range(n):
                if (prev >> i) & 1 and dp[prev][i] + dist[i][j] < dp[mask][j]:
                    dp[mask][j] = dp[prev][i] + dist[i][j]
                    parent[mask][j] = i
    best, last = INF, -1
    for j in range(1, n):
        if dp[full][j] + dist[j][0] < best:
            best, last = dp[full][j] + dist[j][0], j
    # rebuild the tour by walking parents backwards
    tour, mask, j = [0], full, last
    path = []
    while j != 0:
        path.append(j)
        mask, j = mask ^ (1 << j), parent[mask][j]
    return best, tour + path[::-1] + [0]

d = [[0, 10, 15, 20],
     [10, 0, 35, 25],
     [15, 35, 0, 30],
     [20, 25, 30, 0]]
cost, tour = held_karp(d)
print(cost, tour)
assert cost == 80
assert sum(d[a][b] for a, b in zip(tour, tour[1:])) == cost and sorted(tour[:-1]) == [0, 1, 2, 3]
`,
      java: `
import java.util.*;

public class HeldKarp {
    static int tsp(int[][] dist) {
        int n = dist.length, full = (1 << n) - 1, INF = 1_000_000_000;
        int[][] dp = new int[1 << n][n];
        for (int[] row : dp) Arrays.fill(row, INF);
        dp[1][0] = 0;                               // visited {0}, standing at city 0
        for (int mask = 1; mask <= full; mask++) {
            if ((mask & 1) == 0) continue;          // must contain the start city
            for (int j = 1; j < n; j++) {
                if (((mask >> j) & 1) == 0) continue;
                int prev = mask ^ (1 << j);
                for (int i = 0; i < n; i++) {
                    if (((prev >> i) & 1) == 0 || dp[prev][i] >= INF) continue;
                    dp[mask][j] = Math.min(dp[mask][j], dp[prev][i] + dist[i][j]);
                }
            }
        }
        int best = INF;
        for (int j = 1; j < n; j++)
            if (dp[full][j] < INF) best = Math.min(best, dp[full][j] + dist[j][0]);
        return best;
    }

    public static void main(String[] args) {
        int[][] d = {{0, 10, 15, 20}, {10, 0, 35, 25}, {15, 35, 0, 30}, {20, 25, 30, 0}};
        System.out.println(tsp(d));   // 80
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int tsp(const vector<vector<int>>& dist) {
    int n = dist.size(), full = (1 << n) - 1;
    const int INF = 1e9;
    vector<vector<int>> dp(1 << n, vector<int>(n, INF));
    dp[1][0] = 0;                                   // visited {0}, standing at city 0
    for (int mask = 1; mask <= full; mask++) {
        if (!(mask & 1)) continue;                  // must contain the start city
        for (int j = 1; j < n; j++) {
            if (!((mask >> j) & 1)) continue;
            int prev = mask ^ (1 << j);
            for (int i = 0; i < n; i++) {
                if (!((prev >> i) & 1) || dp[prev][i] >= INF) continue;
                dp[mask][j] = min(dp[mask][j], dp[prev][i] + dist[i][j]);
            }
        }
    }
    int best = INF;
    for (int j = 1; j < n; j++)
        if (dp[full][j] < INF) best = min(best, dp[full][j] + dist[j][0]);
    return best;
}

int main() {
    vector<vector<int>> d = {{0, 10, 15, 20}, {10, 0, 35, 25}, {15, 35, 0, 30}, {20, 25, 30, 0}};
    cout << tsp(d) << endl;   // 80
}
`,
    },

    complexity: [
      { label: 'Held-Karp time', time: 'O(n²·2ⁿ)', space: '—', note: '2ⁿ·n states, each a min over up to n predecessors' },
      { label: 'Held-Karp space', time: '—', space: 'O(n·2ⁿ)', note: 'the dp table (plus parent table for the tour)' },
      { label: 'Brute force', time: 'O((n-1)!)', space: 'O(n)', note: 'every permutation with the start fixed' },
    ],
    complexityNote: '<p>For n = 20: 2<sup>20</sup>·20 ≈ 21 million states and ≈ 4·10<sup>8</sup> transitions, with a table of ~84 MB of ints: the practical limit. Beyond that people use branch and bound, integer programming solvers or heuristics (nearest neighbour, 2-opt, Christofides). TSP is NP-hard, so an exponential algorithm is expected.</p>',

    viz: [
      {
        title: 'Held-Karp TSP',
        legend: { found: 'cell just solved / tour edge', compare: 'previous state it came from', special: 'start cell, then best final state', path: 'chosen last hop / backtrack step', visited: 'city already visited', current: 'city where the path ends' },
        inputs: [{ name: 'mat', label: 'Distance matrix (rows separated by ";")', type: 'text', default: '0 10 15 20; 10 0 35 25; 15 35 0 30; 20 25 30 0', placeholder: '0 10 15; 10 0 20; 15 20 0' }],
        presets: [
          { label: '4 cities (answer 80)', values: { mat: '0 10 15 20; 10 0 35 25; 15 35 0 30; 20 25 30 0' } },
          { label: '5 cities', values: { mat: '0 3 8 5 9; 3 0 4 7 6; 8 4 0 2 10; 5 7 2 0 4; 9 6 10 4 0' } },
          { label: '3 cities (triangle)', values: { mat: '0 5 9; 5 0 7; 9 7 0' } },
          { label: '6 cities', values: { mat: '0 12 10 19 8 14; 12 0 3 7 2 9; 10 3 0 6 20 11; 19 7 6 0 4 15; 8 2 20 4 0 5; 14 9 11 15 5 0' } },
        ],
        random: () => ({ mat: randMatrix(util.randInt(4, 5)) }),
        run: function* ({ mat }) {
          const d = parseMatrix(mat);
          const n = d.length;
          const names = util.range(n).map((i) => String.fromCharCode(65 + i));
          const full = (1 << n) - 1;
          const setName = (m) => '{' + util.range(n).filter((i) => (m >> i) & 1).map((i) => names[i]).join(',') + '}';
          const masks = [];
          for (let m = 1; m <= full; m += 2) masks.push(m);       // masks containing bit 0
          const rowOf = {};
          masks.forEach((m, r) => (rowOf[m] = r));
          const dp = {}, parent = {};
          const cells = masks.map((m) => util.range(n).map((c) => (m === 1 && c === 0 ? 0 : (c === 0 ? '∞' : ''))));
          const nodes = DSA.layout.nodes(names);
          const edges = [];
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) edges.push({ from: names[i], to: names[j], w: d[i][j] });
          const key = (m, j) => m * 8 + j;
          dp[key(1, 0)] = 0;
          const view = (mask, cur, nst, est, note) => {
            const ns = {};
            if (mask) util.range(n).forEach((i) => { if ((mask >> i) & 1) ns[names[i]] = 'visited'; });
            if (cur !== undefined && cur >= 0) ns[names[cur]] = 'current';
            return [
              { kind: 'grid', cells, rowLabels: masks.map(setName), colLabels: names, states: nst || {}, compact: true, label: 'dp[mask][j]: cheapest path from A visiting exactly mask, ending at column j' },
              { kind: 'graph', nodes, edges, weighted: true, nodeStates: ns, edgeStates: est || {}, label: 'Cities' },
              { kind: 'text', html: note || 'Visited cities are shaded; the highlighted city is where the path ends.' },
            ];
          };
          yield { line: 2, msg: `${n} cities. We start at A with only A visited (cost 0). Each row is a set of visited cities; all other cells start empty.`, vars: { n, masks: masks.length }, views: view(1, 0, { '0,0': 'special' }) };
          for (const mask of masks) {
            if (mask === 1) continue;
            for (let j = 1; j < n; j++) {
              if (!((mask >> j) & 1)) continue;
              const prev = mask ^ (1 << j);
              let best = INF, bi = -1;
              const cand = [];
              for (let i = 0; i < n; i++) {
                if (!((prev >> i) & 1)) continue;
                const v = dp[key(prev, i)];
                if (v === undefined) continue;
                cand.push(`${names[i]}: ${v}+${d[i][j]}=${v + d[i][j]}`);
                if (v + d[i][j] < best) { best = v + d[i][j]; bi = i; }
              }
              dp[key(mask, j)] = best; parent[key(mask, j)] = bi;
              cells[rowOf[mask]][j] = best;
              const st = { [`${rowOf[mask]},${j}`]: 'found', [`${rowOf[prev]},${bi}`]: 'compare' };
              yield { line: [5, 6], msg: `Visit ${setName(mask)}, end at ${names[j]}. Came from ${setName(prev)}: ${cand.join('; ')}. Best = ${best} via ${names[bi]}.`, vars: { mask: mask.toString(2).padStart(n, '0'), j: names[j], prev: prev.toString(2).padStart(n, '0'), best }, views: view(mask, j, st, { [`${names[bi]}-${names[j]}`]: 'path' }) };
            }
          }
          const cl = [];
          let ans = INF, last = -1;
          for (let j = 1; j < n; j++) {
            const v = dp[key(full, j)] + d[j][0];
            cl.push(`${names[j]}: ${dp[key(full, j)]}+${d[j][0]}=${v}`);
            if (v < ans) { ans = v; last = j; }
          }
          const lastRow = rowOf[full];
          yield { line: 7, msg: `All cities visited. Add the trip back to A: ${cl.join('; ')}. Best = ${ans}, ending at ${names[last]}.`, vars: { answer: ans, last: names[last] }, views: view(full, last, { [`${lastRow},${last}`]: 'special' }) };
          const path = [];
          let mask = full, j = last;
          const est = {};
          est[`${names[last]}-A`] = 'found';
          while (j !== 0) {
            path.push(j);
            const pj = parent[key(mask, j)];
            est[`${names[pj]}-${names[j]}`] = 'found';
            yield { line: 8, msg: `Walking back: we reached ${names[j]} from ${names[pj]}. Drop ${names[j]} and repeat.`, vars: { mask: mask.toString(2).padStart(n, '0'), at: names[j] }, views: view(full, j, { [`${rowOf[mask]},${j}`]: 'path' }, Object.assign({}, est), `Tour so far (reversed): ${['A'].concat(path.map((x) => names[x])).join(' ← ')}`) };
            mask ^= (1 << j); j = pj;
          }
          const tour = ['A'].concat(path.reverse().map((x) => names[x]), ['A']);
          yield { line: 9, msg: `Shortest tour: ${tour.join(' → ')} with total length ${ans}.`, vars: { answer: ans }, views: view(full, undefined, { [`${lastRow},${last}`]: 'special' }, est, `Optimal tour: <b>${tour.join(' → ')}</b>, length <b>${ans}</b>.`) };
        },
      },
    ],

    quiz: [
      { q: 'In Held-Karp, what does <code>dp[mask][j]</code> represent?', options: ['The shortest path that starts at city 0, visits exactly the cities in mask, and ends at j', 'The number of tours using city j', 'The distance from j to the nearest unvisited city', 'The longest path through mask'], answer: 0, explain: 'The state needs only the visited set and the current city; the order of earlier visits does not affect the future.' },
      { q: 'What are the time and space complexities of Held-Karp?', options: ['O(n!) time, O(n) space', 'O(n²·2ⁿ) time, O(n·2ⁿ) space', 'O(n³) time, O(n²) space', 'O(2ⁿ) time, O(1) space'], answer: 1, explain: '2ⁿ·n states each need a min over up to n predecessors: n²·2ⁿ time, and the table has n·2ⁿ entries.' },
      { q: 'Which expression removes city j from <code>mask</code>, assuming j is currently in the set?', options: ['mask | (1 &lt;&lt; j)', 'mask &amp; (1 &lt;&lt; j)', 'mask ^ (1 &lt;&lt; j)', 'mask + j'], answer: 2, explain: 'XOR flips bit j; since it was 1 it becomes 0. OR would add it (or do nothing), and AND would keep only bit j.' },
      { q: 'How do you test whether city j is in the set <code>mask</code>?', options: ['mask == j', 'mask % j == 0', 'mask > j', '(mask >> j) & 1'], answer: 3, explain: 'Shift bit j down to position 0 and mask off the rest.' },
      { q: 'For the matrix with A-B 10, A-C 15, A-D 20, B-C 35, B-D 25, C-D 30, what is the shortest tour length?', options: ['95', '80', '75', '70'], answer: 1, explain: 'A → B → D → C → A = 10 + 25 + 30 + 15 = 80. Held-Karp finds 80 for the closing candidates (70+10 and 65+15).' },
      { q: 'Why can we fix the starting city (city 0)?', options: ['Because the graph is a tree', 'Because city 0 is always the closest city', 'It is only an approximation', 'Because every tour is a cycle: rotating it to start elsewhere gives the same cost'], answer: 3, explain: 'A tour visiting all cities is a cycle, so any city can serve as the start. Fixing it removes n equivalent rotations and halves the masks (only those containing bit 0 matter).' },
      { q: 'How many masks (subsets) exist for n = 10 cities?', options: ['100', '512', '1024', '3,628,800'], answer: 2, explain: '2^10 = 1024. 10! = 3,628,800 is the number of orderings, which Held-Karp avoids enumerating.' },
      { q: 'Which constraint strongly hints at a bitmask DP?', options: ['n ≤ 18 and each item may be used at most once', 'n ≤ 10⁵', 'Strings of length 10⁶', 'A tree with 10⁵ nodes'], answer: 0, explain: 'Bitmask DP needs 2ⁿ states, which is only feasible for n up to about 20. "At most once" is exactly what the visited set tracks.' },
    ],

    problems: [
      { title: 'Partition to K Equal Sum Subsets', url: 'https://leetcode.com/problems/partition-to-k-equal-sum-subsets/', difficulty: 'Medium', note: 'dp[mask] = sum of the chosen items mod target.' },
      { title: 'Minimum Number of Work Sessions to Finish the Tasks', url: 'https://leetcode.com/problems/minimum-number-of-work-sessions-to-finish-the-tasks/', difficulty: 'Medium', note: 'dp[mask] = (sessions, time used in the last session).' },
      { title: 'Fair Distribution of Cookies', url: 'https://leetcode.com/problems/fair-distribution-of-cookies/', difficulty: 'Medium', note: 'Assign bags to k children; submask enumeration or backtracking.' },
      { title: 'Shortest Path Visiting All Nodes', url: 'https://leetcode.com/problems/shortest-path-visiting-all-nodes/', difficulty: 'Hard', note: 'BFS (or DP) over states (node, visited mask): the unweighted TSP.' },
      { title: 'Smallest Sufficient Team', url: 'https://leetcode.com/problems/smallest-sufficient-team/', difficulty: 'Hard', note: 'dp over the mask of covered skills.' },
      { title: 'Find the Shortest Superstring', url: 'https://leetcode.com/problems/find-the-shortest-superstring/', difficulty: 'Hard', note: 'TSP on overlap distances between strings.' },
      { title: 'Number of Ways to Wear Different Hats to Each Other', url: 'https://leetcode.com/problems/number-of-ways-to-wear-different-hats-to-each-other/', difficulty: 'Hard', note: 'Mask over people (n ≤ 10), iterate over hats.' },
    ],
  });
})();
