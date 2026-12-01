// Unit: strings  (kmp, rabin-karp, z-algorithm)
(function () {
  const { util } = DSA;
  const e = DSA.esc;

  // ---- shared helpers -------------------------------------------------------
  function lpsOf(P) {
    const m = P.length, lps = new Array(m).fill(0);
    let len = 0, i = 1;
    while (i < m) {
      if (P[i] === P[len]) { len++; lps[i] = len; i++; }
      else if (len > 0) len = lps[len - 1];
      else { lps[i] = 0; i++; }
    }
    return lps;
  }
  function needStr(s, name, lo, hi) {
    s = String(s).trim();
    if (s.length < lo || s.length > hi) throw new Error(`${name} must have ${lo} to ${hi} characters.`);
    return s;
  }
  const randStr = (alpha, n) => Array.from({ length: n }, () => alpha[util.randInt(0, alpha.length - 1)]).join('');
  const range = (a, b) => util.range(Math.max(0, b - a)).map((x) => x + a);

  // ===========================================================================
  DSA.topic({
    id: 'kmp',
    title: 'KMP Pattern Matching',
    level: 'advanced',
    minutes: 55,
    summary: 'Find a pattern in a text in O(n + m) by precomputing, for every prefix of the pattern, the longest proper prefix that is also a suffix, so the text pointer never moves backward.',
    tags: ['strings', 'pattern matching', 'prefix function', 'lps', 'failure function', 'amortized'],
    prereqs: ['strings-basics', 'arrays-basics'],

    glance: {
      idea: 'Find a pattern inside a text in one left-to-right pass: O(n + m) time, O(m) space. A table built from the pattern says how far to <b>fall back</b> after a mismatch, so the text pointer never goes backward.',
      analogy: 'hunting "abcabd" and failing on the last letter: you do not restart from scratch, because the "ab" you just read could already start the next try.',
      steps: [
        'Build <code>lps</code>: for each prefix of the pattern, the length of its longest <dfn title="A prefix that is also a suffix, but not the whole string">border</dfn>.',
        'Build rule (<code>len=0, i=1</code>): if <code>P[i]==P[len]</code> then <code>len++, lps[i]=len, i++</code>; else if <code>len&gt;0</code> then <code>len=lps[len-1]</code> (keep <code>i</code>); else <code>lps[i]=0, i++</code>.',
        'Scan the text with a pointer <code>i</code>; keep <code>j</code> = how many pattern characters currently match.',
        'If <code>T[i] == P[j]</code>, do <code>j++</code> and move on to the next text character.',
        'If they differ and <code>j &gt; 0</code>, set <code>j = lps[j-1]</code> and compare the <b>same</b> text character again.',
        'If they differ and <code>j == 0</code>, just move <code>i</code> forward.',
        'When <code>j == m</code>, record a match at <code>i-m+1</code>, then set <code>j = lps[m-1]</code> to allow overlaps.',
      ],
      when: [
        'Find a pattern in a text in <b>O(n + m)</b>, with no hashing risk.',
        '"Longest prefix that is also a suffix", "shortest repeating unit", "period of a string".',
        'The text arrives as a stream and you cannot step backward.',
      ],
      gotchas: [
        'On mismatch do <b>not</b> advance <code>i</code> when <code>j &gt; 0</code>; retry the same character.',
        'After a full match use <code>j = lps[m-1]</code>, not 0, or overlapping matches are lost.',
        '<code>lps[i]</code> is a length, so the fallback index is <code>lps[j-1]</code>, not <code>lps[j]</code>.',
        'Empty pattern needs its own check.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Find where a short word appears inside a long text.</p><div class="eg">text:     a b c a b c a b d
pattern:  a b c a b d   → found at index 3</div><p>The <dfn title="the short string you search for">pattern</dfn> is checked against the <dfn title="the long string you search in">text</dfn>.</p>` },
      { title: 'The slow way wastes work', html: `<p>Brute force lines the pattern up at every position. On a mismatch it forgets everything and slides by one.</p><div class="eg">text:    a a a a a a a a b
pattern: a a a a b
slide 1: 4 matches, then fail
slide 2: 4 matches, then fail ...</div><p>It re-reads the same letters again and again.</p>` },
      { title: 'Key insight: you already know the text', html: `<p>If 5 letters matched before a mismatch, you know those 5 text letters: they equal the start of the pattern. No need to re-read them.</p><p>You only need to know <b>how much of the pattern still lines up</b> after sliding. That depends on the pattern alone.</p>` },
      { title: 'The lps table', html: `<p>For each prefix <code>P[0..i]</code>, <b>lps[i]</b> = the length of the longest piece that is both its beginning and its ending (not the whole prefix).</p><div class="eg">P:    a b c a b d
lps:  0 0 0 1 2 0
"abcab" starts with "ab" and ends with "ab" → 2</div><p>It is the answer to "after a mismatch, how many letters still match?"</p>` },
      { title: 'Search with a fallback', html: `<p>Keep <code>j</code> matched letters. On a mismatch, drop <code>j</code> to <code>lps[j-1]</code> (the table starts at 0, so the last matched letter is slot <code>j-1</code>) and retry the same text letter.</p><div class="eg">matched "abcab" (j=5), next text c, pattern d
mismatch → j = lps[4] = 2 ("ab" still fits)
c vs P[2]=c → match, j=3 ...</div>` },
      { title: 'How fast?', html: `<p>The text pointer only moves right, and <code>j</code> can only fall as far as it rose. Total work is about <b>n + m</b> steps.</p><div class="eg">text 1,000,000 + pattern 1,000
≈ 1,001,000 steps, not 1,000,000,000</div>` },
      { title: 'Remember it in one line', html: `<p class="big">“Never re-read the text; on a mismatch, fall back using the pattern's own borders.”</p><p>Press <b>Play</b> on both visualizers: first the table build, then the search.</p>` },
    ],

    lesson: [
      {
        h: 'The problem and why the naive way wastes work',
        html: `<p>Given a text <code>T</code> of length <code>n</code> and a pattern <code>P</code> of length <code>m</code>, report every index where <code>P</code> occurs in <code>T</code>.
        The brute force tries every start position <code>s</code> and compares character by character. When a mismatch happens, it throws away everything it learned, moves <code>s</code> one step right and starts comparing from the first pattern character again.</p>
        <p>That is <code>O(n&middot;m)</code> in the worst case. Try <code>T = aaaaaaaaab</code>, <code>P = aaaab</code>: at every start position the first four characters match and only the last one fails. You re-read the same text characters over and over.</p>
        <p>The key observation of Knuth, Morris and Pratt: <b>when a mismatch happens after matching <code>j</code> characters, you already know what those <code>j</code> text characters are: they equal <code>P[0..j-1]</code>.</b> You do not need to look at the text again. The only question is how far the pattern can safely slide right, and that depends on the pattern alone.</p>`,
      },
      {
        h: 'Intuition: borders and the LPS array',
        html: `<p>A <b>border</b> of a string is a proper prefix that is also a suffix (proper means it is not the whole string). For <code>ababa</code> the borders are <code>a</code> and <code>aba</code>.</p>
        <p>Define <code>lps[i]</code> = length of the <b>longest border of <code>P[0..i]</code></b> (LPS = longest proper prefix which is also suffix; this is also called the prefix function or failure function).</p>
        <table><tr><th>i</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr>
        <tr><td>P</td><td>a</td><td>a</td><td>b</td><td>a</td><td>a</td><td>a</td><td>b</td></tr>
        <tr><td>lps</td><td>0</td><td>1</td><td>0</td><td>1</td><td>2</td><td>2</td><td>3</td></tr></table>
        <p>Why does this tell us how far to slide? Suppose we matched <code>j</code> characters of the pattern and then the next one mismatched. The last <code>j</code> text characters equal <code>P[0..j-1]</code>. If we slide the pattern so that a shorter prefix of length <code>k</code> lines up under the end of the matched text, that is only consistent when <code>P[0..k-1]</code> equals the suffix of <code>P[0..j-1]</code> of length <code>k</code>, i.e. when <code>k</code> is a border of <code>P[0..j-1]</code>. The longest such <code>k</code> gives the smallest legal slide, so we never skip a real match. That longest border is exactly <code>lps[j-1]</code>.</p>
        <div class="callout">Rule: on a mismatch with <code>j &gt; 0</code> matched characters, set <code>j = lps[j-1]</code> and compare the <b>same text character</b> again. When <code>j = 0</code> and it still mismatches, advance the text pointer.</div>`,
      },
      {
        h: 'Worked example: searching',
        html: `<p>Let <code>P = abcabd</code>. Its lps is <code>[0,0,0,1,2,0]</code>. Search in <code>T = abcabcabd</code>.</p>
        <table><tr><th>i</th><th>T[i]</th><th>j before</th><th>what happens</th><th>j after</th></tr>
        <tr><td>0-4</td><td>abcab</td><td>0..4</td><td>all match</td><td>5</td></tr>
        <tr><td>5</td><td>c</td><td>5</td><td>c vs P[5]=d mismatch, j = lps[4] = 2</td><td>2</td></tr>
        <tr><td>5</td><td>c</td><td>2</td><td>c vs P[2]=c match</td><td>3</td></tr>
        <tr><td>6</td><td>a</td><td>3</td><td>match</td><td>4</td></tr>
        <tr><td>7</td><td>b</td><td>4</td><td>match</td><td>5</td></tr>
        <tr><td>8</td><td>d</td><td>5</td><td>match, j = m = 6, report index 8-6+1 = 3</td><td>lps[5]=0</td></tr></table>
        <p>Notice what did <i>not</i> happen: after the mismatch at <code>i = 5</code> we did not go back to text index 1. The pointer <code>i</code> only ever moves forward, and the pattern pointer <code>j</code> falls back using only the table.</p>`,
      },
      {
        h: 'Building the LPS array (the clever part)',
        html: `<p>The table is built by matching the pattern <b>against itself</b>, using the same fallback idea. Keep <code>len</code> = length of the current border of <code>P[0..i-1]</code> (the pattern prefix we are trying to extend).</p>
        <ul>
        <li>If <code>P[i] == P[len]</code>: the border grows. <code>len++</code>, <code>lps[i] = len</code>, <code>i++</code>.</li>
        <li>Else if <code>len &gt; 0</code>: a shorter border might still extend. Set <code>len = lps[len-1]</code> and retry the same <code>i</code> (do not advance).</li>
        <li>Else: no border at all, <code>lps[i] = 0</code>, <code>i++</code>.</li>
        </ul>
        <p>It is the same loop as the search, with the pattern playing both text and pattern. That is why both are linear.</p>
        <div class="callout warn"><b>Classic bug:</b> in the mismatch branch with <code>len &gt; 0</code> you must <b>not</b> increment <code>i</code> and you must <b>not</b> set <code>len = 0</code>. Setting it to 0 skips borders such as in <code>aabaaab</code> (at <code>i = 5</code> the right answer is to fall back from 2 to 1, not to 0).</div>`,
      },
      {
        h: 'Why it is O(n + m) and why it is correct',
        html: `<p><b>Time (amortized):</b> look at <code>j</code> in the search. It increases by at most 1 per text character, so it increases at most <code>n</code> times in total. Every fallback <code>j = lps[j-1]</code> strictly decreases <code>j</code> and <code>j</code> never goes below 0, so total fallbacks are at most total increments, i.e. <code>n</code>. The text pointer only moves forward. So the search does at most <code>2n</code> character comparisons. The same argument applied to <code>len</code> gives <code>O(m)</code> for building the table. Total <code>O(n + m)</code> time, <code>O(m)</code> extra space.</p>
        <p><b>Invariant:</b> at the start of processing <code>T[i]</code>, <code>j</code> is the length of the longest prefix of <code>P</code> that is a suffix of <code>T[0..i-1]</code> (and <code>j &lt; m</code>). The fallback walks through all borders of the matched prefix from longest to shortest (<code>lps[j-1]</code>, then <code>lps[lps[j-1]-1]</code>, ...) so the longest valid candidate is never skipped. When <code>j</code> reaches <code>m</code> a full occurrence ends at <code>i</code>; continuing with <code>j = lps[m-1]</code> finds overlapping occurrences too.</p>`,
      },
      {
        h: 'Edge cases, variants and how to spot it',
        html: `<ul>
        <li><b>Empty pattern:</b> decide a convention up front (LeetCode 28 says return 0). The loops above assume <code>m &gt;= 1</code>.</li>
        <li><b>Overlapping matches:</b> <code>aa</code> in <code>aaaaa</code> occurs 4 times. Setting <code>j = lps[m-1]</code> after a match (not 0) keeps them.</li>
        <li><b>Pattern longer than text:</b> no match, and the code handles it naturally.</li>
        <li><b>Unicode / large alphabets:</b> KMP only uses equality, so it works on any comparable symbols (lists of ints too), unlike automaton versions that need an alphabet table.</li>
        </ul>
        <p><b>Variants and uses of the lps array itself</b> (often the real interview content):</p>
        <ul>
        <li><b>Longest happy prefix</b> = <code>lps[n-1]</code>.</li>
        <li><b>Smallest period / repeated substring:</b> let <code>p = n - lps[n-1]</code>. If <code>p</code> divides <code>n</code> and <code>p &lt; n</code> the string is a repetition of its first <code>p</code> characters.</li>
        <li><b>Shortest palindrome by prepending:</b> compute lps of <code>s + '#' + reverse(s)</code>.</li>
        <li><b>Rotation check:</b> <code>B</code> is a rotation of <code>A</code> iff <code>B</code> occurs in <code>A + A</code> (same length).</li>
        <li><b>Counting prefix occurrences:</b> follow the border tree built from lps.</li>
        </ul>
        <p><b>Interview signals:</b> "find all occurrences in linear time", "prefix equals suffix", "periodic string", "build the shortest string by adding characters at one end". For plain substring search in practice most languages use a built-in, but you are asked for KMP when the interviewer wants to see the border idea.</p>
        <div class="callout">KMP vs Rabin-Karp vs Z: KMP and Z are deterministic and exact in O(n+m). Rabin-Karp is randomized/expected and shines for many patterns of equal length or 2D matching. Z and KMP are interchangeable for most problems, pick the one whose table you can write from memory.</div>`,
      },
    ],
    takeaways: [
      '<code>lps[i]</code> = length of the longest proper prefix of <code>P[0..i]</code> that is also a suffix of it (its longest border).',
      'On a mismatch with <code>j &gt; 0</code>, set <code>j = lps[j-1]</code> and retry the same text character; the text pointer never goes backward.',
      'Total work is O(n + m): <code>j</code> rises at most n times, so it falls at most n times. Space is O(m).',
      'Build the table by matching the pattern against itself with the same fallback; never reset <code>len</code> to 0 on a mismatch unless it already is 0.',
      'After a full match use <code>j = lps[m-1]</code> to find overlapping occurrences.',
      'The lps array alone solves period, repeated-substring, longest-happy-prefix and shortest-palindrome problems.',
    ],

    pseudocode: [
      'procedure buildLPS(P)            // m = |P|',
      '  lps[0] ← 0; len ← 0; i ← 1',
      '  while i < m',
      '    if P[i] = P[len] then',
      '      len ← len + 1; lps[i] ← len; i ← i + 1',
      '    else if len > 0 then len ← lps[len-1]   // fall back, do not advance i',
      '    else lps[i] ← 0; i ← i + 1',
      'procedure kmpSearch(T, P)',
      '  lps ← buildLPS(P); j ← 0',
      '  for i ← 0 to n-1',
      '    while j > 0 and T[i] ≠ P[j]',
      '      j ← lps[j-1]',
      '    if T[i] = P[j] then j ← j + 1',
      '    if j = m then',
      '      report match at i-m+1; j ← lps[j-1]',
    ],

    code: {
      python: `def build_lps(p):
    """lps[i] = length of longest proper prefix of p[:i+1] that is also its suffix."""
    lps = [0] * len(p)
    length, i = 0, 1
    while i < len(p):
        if p[i] == p[length]:
            length += 1
            lps[i] = length
            i += 1
        elif length > 0:
            length = lps[length - 1]   # fall back, same i
        else:
            lps[i] = 0
            i += 1
    return lps


def kmp_search(t, p):
    """Return all start indices where p occurs in t (overlaps included)."""
    if not p:
        return []
    lps = build_lps(p)
    res, j = [], 0
    for i, c in enumerate(t):
        while j > 0 and c != p[j]:
            j = lps[j - 1]
        if c == p[j]:
            j += 1
        if j == len(p):
            res.append(i - j + 1)
            j = lps[j - 1]
    return res


if __name__ == "__main__":
    assert build_lps("aabaaab") == [0, 1, 0, 1, 2, 2, 3]
    assert build_lps("abcabd") == [0, 0, 0, 1, 2, 0]
    assert kmp_search("abcabcabd", "abcabd") == [3]
    assert kmp_search("abababa", "aba") == [0, 2, 4]
    assert kmp_search("aaaaa", "aa") == [0, 1, 2, 3]
    assert kmp_search("abc", "abcd") == []
    print("lps:", build_lps("aabaaab"))
    print("matches:", kmp_search("abababa", "aba"))
`,
      java: `import java.util.*;

public class KMP {
    static int[] buildLps(String p) {
        int m = p.length();
        int[] lps = new int[m];
        int len = 0, i = 1;
        while (i < m) {
            if (p.charAt(i) == p.charAt(len)) {
                lps[i++] = ++len;
            } else if (len > 0) {
                len = lps[len - 1];      // fall back, do not advance i
            } else {
                lps[i++] = 0;
            }
        }
        return lps;
    }

    static List<Integer> search(String t, String p) {
        List<Integer> res = new ArrayList<>();
        int m = p.length();
        if (m == 0) return res;
        int[] lps = buildLps(p);
        int j = 0;
        for (int i = 0; i < t.length(); i++) {
            while (j > 0 && t.charAt(i) != p.charAt(j)) j = lps[j - 1];
            if (t.charAt(i) == p.charAt(j)) j++;
            if (j == m) {
                res.add(i - m + 1);
                j = lps[j - 1];
            }
        }
        return res;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(buildLps("aabaaab")));   // [0, 1, 0, 1, 2, 2, 3]
        System.out.println(search("abababa", "aba"));               // [0, 2, 4]
    }
}
`,
      cpp: `#include <iostream>
#include <string>
#include <vector>
using namespace std;

vector<int> buildLps(const string& p) {
    int m = p.size();
    vector<int> lps(m, 0);
    int len = 0, i = 1;
    while (i < m) {
        if (p[i] == p[len]) {
            lps[i++] = ++len;
        } else if (len > 0) {
            len = lps[len - 1];          // fall back, do not advance i
        } else {
            lps[i++] = 0;
        }
    }
    return lps;
}

vector<int> kmpSearch(const string& t, const string& p) {
    vector<int> res;
    int m = p.size();
    if (m == 0) return res;
    vector<int> lps = buildLps(p);
    int j = 0;
    for (int i = 0; i < (int)t.size(); i++) {
        while (j > 0 && t[i] != p[j]) j = lps[j - 1];
        if (t[i] == p[j]) j++;
        if (j == m) {
            res.push_back(i - m + 1);
            j = lps[j - 1];
        }
    }
    return res;
}

int main() {
    for (int x : buildLps("aabaaab")) cout << x << ' ';
    cout << endl;
    for (int x : kmpSearch("abababa", "aba")) cout << x << ' ';
    cout << endl;
    return 0;
}
`,
    },

    complexity: [
      { label: 'Build LPS', time: 'O(m)', space: 'O(m)', note: 'len rises at most m times so it falls at most m times.' },
      { label: 'Search', time: 'O(n)', space: 'O(1) extra', note: 'At most 2n comparisons (n successful, at most n mismatches).' },
      { label: 'Total', time: 'O(n + m)', space: 'O(m)', note: 'Worst case equals best case, there is no bad input.' },
      { label: 'Naive search (for contrast)', time: 'O(n·m)', space: 'O(1)', note: 'Text aaaa...ab with pattern aaa...ab.' },
    ],
    complexityNote: '<p>The bound is <b>amortized</b>: a single character may trigger many fallbacks, but fallbacks are paid for by earlier increments of <code>j</code>. Think of <code>j</code> as a budget that grows by 1 per text character and is spent by fallbacks.</p>',

    viz: [
      {
        title: 'Build the LPS table',
        legend: { done: 'filled in lps / first letter', found: 'matching prefix and suffix', compare: 'prefix letter being compared', current: 'letter being added', error: 'letters do not match' },
        inputs: [{ name: 'pat', label: 'Pattern', type: 'string', default: 'aabaaab', placeholder: 'e.g. aabaaab' }],
        presets: [
          { label: 'aabaaab (fallback to 1)', values: { pat: 'aabaaab' } },
          { label: 'abcabd', values: { pat: 'abcabd' } },
          { label: 'aaaaa (all borders)', values: { pat: 'aaaaa' } },
          { label: 'abcdef (no borders)', values: { pat: 'abcdef' } },
        ],
        random: () => ({ pat: randStr('ab', util.randInt(6, 11)) }),
        run: function* ({ pat }) {
          const P = needStr(pat, 'Pattern', 1, 14).split('');
          const m = P.length;
          const lps = new Array(m).fill(null);
          const lpsSt = {};
          const view = (st, ptr) => [
            { kind: 'array', label: 'Pattern P', items: P, states: st, pointers: ptr },
            { kind: 'array', label: 'lps (longest border length of P[0..i])', items: lps, states: lpsSt },
          ];
          lps[0] = 0; lpsSt[0] = 'done';
          let len = 0, i = 1;
          yield { line: 2, msg: 'One letter has no border, so <code>lps[0] = 0</code>. <code>len</code> = border length so far, <code>i</code> = next slot to fill.', vars: { len, i }, views: view({ 0: 'done' }) };
          while (i < m) {
            const st = {};
            if (len > 0) { util.mark(st, 0, len - 1, 'found'); util.mark(st, i - len, i - 1, 'found'); }
            st[len] = 'compare'; st[i] = 'current';
            yield { line: [3, 4], msg: `Compare P[i=${i}]='${e(P[i])}' with P[len=${len}]='${e(P[len])}'. ${len > 0 ? `Highlighted: the start and end pieces of length ${len} that match.` : 'No border yet, so compare with the first letter.'}`, vars: { len, i }, views: view(st, { i, len }) };
            if (P[i] === P[len]) {
              len++; lps[i] = len; lpsSt[i] = 'done';
              const st2 = {};
              util.mark(st2, 0, len - 1, 'found'); util.mark(st2, i - len + 1, i, 'found');
              yield { line: 5, msg: `Equal, so the border grows: <code>lps[${i}] = ${len}</code> ("${e(P.slice(0, len).join(''))}" starts and ends here).`, vars: { len, i }, views: view(st2, { i }) };
              i++;
            } else if (len > 0) {
              const nl = lps[len - 1];
              st[i] = 'error'; st[len] = 'error';
              yield { line: 6, msg: `Mismatch. Try a shorter border: len = lps[${len - 1}] = ${nl}, and retry the same i.`, vars: { len, i, 'lps[len-1]': nl }, views: view(st, { i, len }) };
              len = nl;
            } else {
              lps[i] = 0; lpsSt[i] = 'done';
              yield { line: 7, msg: `Mismatch and no border left, so <code>lps[${i}] = 0</code>. Move on.`, vars: { len, i }, views: view({ [i]: 'error', 0: 'compare' }, { i }) };
              i++;
            }
          }
          yield { line: 3, msg: `Done. lps = [${lps.join(', ')}]. Last value ${lps[m - 1]} = longest piece that both starts and ends the pattern.`, vars: { m, 'lps[m-1]': lps[m - 1] }, views: view({}) };
        },
      },
      {
        title: 'KMP search',
        legend: { found: 'letters matched so far', compare: 'the two letters compared now', error: 'mismatch', done: 'full match found', current: 'lps entry used for fallback' },
        inputs: [
          { name: 'text', label: 'Text', type: 'string', default: 'abcabcabdabcabd', placeholder: 'text' },
          { name: 'pat', label: 'Pattern', type: 'string', default: 'abcabd', placeholder: 'pattern' },
        ],
        presets: [
          { label: 'Fallback demo', values: { text: 'abcabcabdabcabd', pat: 'abcabd' } },
          { label: 'Overlapping matches', values: { text: 'abababababa', pat: 'ababa' } },
          { label: 'Naive worst case', values: { text: 'aaaaaaaaab', pat: 'aaaab' } },
          { label: 'No match', values: { text: 'abcabcabc', pat: 'abd' } },
        ],
        random: () => {
          const text = randStr('ab', util.randInt(16, 24));
          const k = util.randInt(0, text.length - 5);
          return { text, pat: text.slice(k, k + util.randInt(3, 5)) };
        },
        run: function* ({ text, pat }) {
          const T = needStr(text, 'Text', 1, 36).split('');
          const P = needStr(pat, 'Pattern', 1, 12).split('');
          const n = T.length, m = P.length;
          const lps = lpsOf(P);
          const found = {};
          const matches = [];
          let j = 0, cmp = 0;
          const view = (i, off, ts, ps, ls) => [
            { kind: 'array', label: 'Text T', items: T, states: Object.assign({}, found, ts), pointers: { i } },
            { kind: 'array', label: 'Pattern P (slid so that P[0] sits under T[i-j])', items: new Array(off).fill(null).concat(P), states: ps, showIndex: false },
            { kind: 'array', label: 'lps of the pattern', items: lps, states: ls || {} },
          ];
          yield { line: 9, msg: `lps table ready: <code>[${lps.join(', ')}]</code>. Now scan the text once; <code>j</code> = pattern letters matched.`, vars: { n, m, j }, views: view(0, 0, {}, {}) };
          for (let i = 0; i < n; i++) {
            yield { line: 10, msg: `Next text letter T[${i}]='${e(T[i])}'. ${j} pattern letters match just before it.`, vars: { i, j, comparisons: cmp }, views: view(i, i - j, j > 0 ? util.mark({}, i - j, i - 1, 'found') : {}, j > 0 ? util.mark({}, i - j, i - 1, 'found') : {}) };
            while (true) {
              const off = i - j;
              const ts = {}, ps = {};
              if (j > 0) { util.mark(ts, off, i - 1, 'found'); util.mark(ps, off, i - 1, 'found'); }
              ts[i] = 'compare'; ps[off + j] = 'compare';
              cmp++;
              if (T[i] === P[j]) {
                j++;
                const ts2 = {}, ps2 = {};
                util.mark(ts2, i - j + 1, i, 'found'); util.mark(ps2, off, off + j - 1, 'found');
                yield { line: 13, msg: `'${e(T[i])}' matches P[${j - 1}]. j is now ${j}.`, vars: { i, j, comparisons: cmp }, views: view(i, off, ts2, ps2) };
                break;
              }
              if (j > 0) {
                const oj = j; j = lps[oj - 1];
                ts[i] = 'error'; ps[off + oj] = 'error';
                yield { line: [11, 12], msg: `'${e(T[i])}' ≠ '${e(P[oj])}'. Fall back: j = lps[${oj - 1}] = ${j}. Pattern slides right by ${oj - j}.`, vars: { i, j, comparisons: cmp }, views: view(i, off, ts, ps, { [oj - 1]: 'current' }) };
              } else {
                ts[i] = 'error'; ps[off] = 'error';
                yield { line: 11, msg: `'${e(T[i])}' ≠ '${e(P[0])}' and nothing matched yet. Move to the next text letter.`, vars: { i, j, comparisons: cmp }, views: view(i, off, ts, ps) };
                break;
              }
            }
            if (j === m) {
              const s = i - m + 1;
              matches.push(s);
              util.mark(found, s, i, 'done');
              const ps = {}; util.mark(ps, i - m + 1, i, 'done');
              yield { line: [14, 15], msg: `Full match at index <b>${s}</b>! Set j = lps[${m - 1}] = ${lps[m - 1]} to catch overlapping matches.`, vars: { i, j, matches: matches.join(', '), comparisons: cmp }, views: view(i, i - m + 1, {}, ps, { [m - 1]: 'current' }) };
              j = lps[m - 1];
            }
          }
          yield { line: 10, msg: matches.length ? `Done. Found at index ${matches.join(', ')}, using only ${cmp} comparisons (text length ${n}).` : `Done. Not found. ${cmp} comparisons (text length ${n}).`, vars: { matches: matches.join(', ') || 'none', comparisons: cmp }, views: view(n, 0, {}, {}) };
        },
      },
    ],

    quiz: [
      { q: 'What is <code>lps[4]</code> for the pattern <code>ababaca</code> (0-indexed)?', options: ['1', '2', '3', '0'], answer: 2, explain: 'P[0..4] = "ababa". Its longest proper prefix that is also a suffix is "aba" (length 3). The full lps is [0,0,1,2,3,0,1].' },
      { q: 'Why is KMP O(n + m) even though a single text character can cause several fallbacks?', options: ['j rises at most n times in total and every fallback lowers it, so total fallbacks are at most n', 'Fallbacks never happen more than once per character', 'The pattern is short, so it does not matter', 'It uses hashing to skip work'], answer: 0, explain: 'This is amortized analysis: j is bounded below by 0, increases by at most 1 per text character, and each fallback strictly decreases it. So fallbacks cannot exceed increments.' },
      { q: 'Pattern <code>abcabd</code> has lps <code>[0,0,0,1,2,0]</code>. You matched 5 characters and then the 6th mismatches. What is the new j?', options: ['0', '1', '3', '2'], answer: 3, explain: 'On mismatch with j = 5 we set j = lps[j-1] = lps[4] = 2. The matched text "abcab" ends with "ab", which is also the pattern prefix of length 2.' },
      { q: 'What is the lps array of <code>aaaa</code>?', options: ['[0,0,0,0]', '[0,1,2,3]', '[1,2,3,4]', '[0,1,1,1]'], answer: 1, explain: 'The longest proper border of "aa" is "a" (1), of "aaa" is "aa" (2), of "aaaa" is "aaa" (3). A border must be proper, so lps[0] = 0 and values are never equal to the prefix length.' },
      { q: 'After a full match (j = m), KMP sets j to...', options: ['0', 'm - 1', 'lps[m-1]', 'lps[0]'], answer: 2, explain: 'Resetting to 0 would miss overlapping occurrences. lps[m-1] is the longest prefix of P that is also a suffix of the match we just found, which may already be the start of the next match.' },
      { q: 'How many occurrences (overlaps counted) does KMP report for <code>P = aa</code> in <code>T = aaaaa</code>?', options: ['2', '5', '3', '4'], answer: 3, explain: 'Matches start at 0, 1, 2 and 3. Since lps[1] = 1, after each match j falls back to 1, so each new text character completes another match.' },
      { q: 'In building the lps table, on a mismatch with <code>len &gt; 0</code> we should...', options: ['Set len = lps[len-1] and compare the same i again', 'Set len = 0 and advance i', 'Advance i and keep len', 'Restart the whole table'], answer: 0, explain: 'A shorter border of the current border may still be extendable by P[i]. Resetting len to 0 or advancing i can skip valid borders and produce wrong lps values.' },
      { q: 'A string s of length n has <code>lps[n-1] = k</code>. When is s made of repeats of a shorter block?', options: ['When k = 0', 'When k = n - 1', 'When n - k divides n and k > 0', 'When n is even'], answer: 2, explain: 'The smallest period is p = n - k. The string is a repetition of its first p characters exactly when p divides n (and p &lt; n, i.e. k &gt; 0). Example: "abcabc" has k = 3, p = 3.' },
    ],

    problems: [
      { title: 'Find the Index of the First Occurrence in a String', url: 'https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/', difficulty: 'Easy', note: 'Direct KMP. Return the first start index or -1.' },
      { title: 'Rotate String', url: 'https://leetcode.com/problems/rotate-string/', difficulty: 'Easy', note: 'Is goal a substring of s + s (with equal lengths)?' },
      { title: 'Repeated Substring Pattern', url: 'https://leetcode.com/problems/repeated-substring-pattern/', difficulty: 'Easy', note: 'Use p = n - lps[n-1]; check p divides n and p < n.' },
      { title: 'Repeated String Match', url: 'https://leetcode.com/problems/repeated-string-match/', difficulty: 'Medium', note: 'How many copies of a are needed so b is a substring? Try ceil(|b|/|a|) and one more.' },
      { title: 'Longest Happy Prefix', url: 'https://leetcode.com/problems/longest-happy-prefix/', difficulty: 'Hard', note: 'The answer length is simply lps[n-1].' },
      { title: 'Shortest Palindrome', url: 'https://leetcode.com/problems/shortest-palindrome/', difficulty: 'Hard', note: 'lps of s + "#" + reverse(s) gives the longest palindromic prefix.' },
      { title: 'CSES: String Matching', url: 'https://cses.fi/problemset/task/1753', difficulty: 'Medium', note: 'Count occurrences; a pure KMP or Z exercise.' },
      { title: 'CSES: Finding Borders', url: 'https://cses.fi/problemset/task/1732', difficulty: 'Medium', note: 'All borders = chain lps[n-1], lps[lps[n-1]-1], ...' },
    ],
  });

  // ===========================================================================
  DSA.topic({
    id: 'rabin-karp',
    title: 'Rabin-Karp (Rolling Hash)',
    level: 'intermediate',
    minutes: 45,
    summary: 'Compare a pattern with every window of the text by comparing hash values that update in O(1) as the window slides, verifying only when hashes agree.',
    tags: ['strings', 'pattern matching', 'rolling hash', 'polynomial hash', 'modular arithmetic'],
    prereqs: ['strings-basics', 'hash-tables'],

    glance: {
      idea: 'Turn each window of the text into a number (a <b>hash</b>) and compare numbers instead of letters. Sliding the window updates the number in O(1): a <b>rolling hash</b>. Expected O(n + m); worst case O(n·m).',
      analogy: 'a fingerprint check: compare fingerprints first, and only look at the faces when two fingerprints match.',
      steps: [
        'Hash the pattern: <code>h = (h*B + value(c)) mod M</code> over its letters.',
        'Hash the first window of <code>m</code> letters of the text the same way.',
        'If window hash equals pattern hash, compare the letters to confirm.',
        'Slide right: subtract the leaving letter times <code>B^(m-1)</code>, multiply by <code>B</code>, add the entering letter, take mod <code>M</code>.',
        'Repeat until the window reaches the end of the text.',
      ],
      when: [
        'Search for <b>many patterns</b> of the same length, or a 2D pattern.',
        '"Find duplicate substrings", "longest repeated substring" (with binary search on length).',
        'You can accept a tiny error chance, or verify hash hits.',
      ],
      gotchas: [
        'Different strings can share a hash (collision), so always verify equal hashes.',
        'After <code>mod</code>, the subtraction can go negative; add <code>M</code> back.',
        'Use a large prime <code>M</code>; a tiny one causes many false hits.',
        'Letter values must not be 0 (<code>a=0</code> makes "a" and "aa" equal); use 1..26.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Find a pattern in a text, faster than checking letter by letter.</p><div class="eg">text:    a b x a b c
pattern: a b c    → found at index 3</div><p>The idea: compare <b>numbers</b> instead of letters.</p>` },
      { title: 'Letters become a number', html: `<p>A <dfn title="a function that turns a string into a number">hash</dfn> gives each string a number. Same string, same number. (Here we use base 10 and a=1, b=2, ... to keep it simple.)</p><div class="eg">a=1  b=2  c=3
"abc" → 1*100 + 2*10 + 3 = 123
"abx" → 1*100 + 2*10 + 24 = 144</div><p>Different numbers mean the strings are definitely different.</p>` },
      { title: 'Slide the window cheaply', html: `<p>The window is a block of <code>m</code> letters. Moving it one step drops one letter and adds one.</p><div class="eg">window "abc" = 123
drop a:  123 - 100 = 23
shift:   23 * 10 = 230
add d:   230 + 4 = 234   ("bcd")</div><p>That is O(1), no re-reading of the window.</p>` },
      { title: 'Equal hashes still need a check', html: `<p>Real hashes use <code>mod M</code> to stay small, so two different strings can get the same number. This is a <dfn title="two different strings with the same hash">collision</dfn>.</p><p>So: hashes differ → skip. Hashes equal → compare letters to be sure.</p>` },
      { title: 'How fast?', html: `<p>Usually each window costs one number comparison: about <b>n + m</b> steps.</p><div class="eg">typical: 1,000,000 windows ≈ 1,000,000 steps
worst case (all collide): n × m</div><p>A large prime <code>M</code> makes collisions rare.</p>` },
      { title: 'Remember it in one line', html: `<p class="big">“Compare cheap fingerprints, roll them forward in O(1), verify only on a match.”</p><p>Press <b>Play</b>; try the tiny modulus preset to see collisions.</p>` },
    ],

    lesson: [
      {
        h: 'Idea: compare numbers instead of strings',
        html: `<p>Comparing two strings of length <code>m</code> costs up to <code>m</code> steps. Comparing two integers costs 1. Rabin-Karp turns every length-<code>m</code> window of the text into an integer (its <b>hash</b>) and compares it with the hash of the pattern. If the hashes differ, the strings are definitely different. If the hashes are equal, they are <i>probably</i> equal, so we confirm with a real character comparison.</p>
        <p>That only helps if computing the hash of each window is cheap. Recomputing from scratch costs <code>O(m)</code> per window, the same as the naive method. The trick is a <b>rolling hash</b>: the hash of the next window is derived from the previous one in <code>O(1)</code> by removing the outgoing character and adding the incoming one.</p>`,
      },
      {
        h: 'The polynomial rolling hash',
        html: `<p>Treat a window as a number written in base <code>B</code>. With character values <code>v(c)</code> (for example <code>a=1, b=2, ...</code>):</p>
        <pre>H(w[0..m-1]) = v(w[0])*B^(m-1) + v(w[1])*B^(m-2) + ... + v(w[m-1])   (mod M)</pre>
        <p>Compute it with Horner's rule: <code>h = 0; for c in w: h = (h*B + v(c)) mod M</code>.</p>
        <p><b>Sliding</b> from window <code>T[i..i+m-1]</code> to <code>T[i+1..i+m]</code>:</p>
        <pre>h_next = ( (h - v(T[i]) * B^(m-1)) * B + v(T[i+m]) )  mod M</pre>
        <p>Step by step: subtract the leading digit, shift everything one place left (multiply by <code>B</code>), add the new last digit. Precompute <code>pow = B^(m-1) mod M</code> once.</p>
        <table><tr><th>Window</th><th>Digits (a=1, B=10)</th><th>Hash</th></tr>
        <tr><td>abc</td><td>1 2 3</td><td>123</td></tr>
        <tr><td>bcd</td><td>2 3 4</td><td>(123 - 1*100)*10 + 4 = 234</td></tr></table>
        <p>With a modulus the same thing happens on residues. For <code>M = 7</code>: <code>123 mod 7 = 4</code> and <code>((4 - 1*(100 mod 7))*10 + 4) mod 7 = ((4-2)*10+4) mod 7 = 24 mod 7 = 3</code>, which equals <code>234 mod 7 = 3</code>.</p>
        <div class="callout warn"><b>Negative modulo bug:</b> <code>h - v*pow</code> can be negative. In C++/Java <code>%</code> keeps the sign, so write <code>((x % M) + M) % M</code>. Python's <code>%</code> is already non-negative.</div>`,
      },
      {
        h: 'The algorithm and a trace',
        html: `<ol>
        <li>Compute <code>hP = H(P)</code>, <code>hW = H(T[0..m-1])</code>, <code>pow = B^(m-1) mod M</code>.</li>
        <li>For each start <code>i</code> from 0 to <code>n-m</code>: if <code>hW == hP</code>, compare the actual characters. If they agree, report <code>i</code>. If they do not it was a <b>spurious hit</b> (hash collision).</li>
        <li>If <code>i &lt; n-m</code>, roll the hash to the next window.</li>
        </ol>
        <p>Use the visualizer with a tiny modulus (the "Tiny modulus" preset) to <i>see</i> collisions: windows with different letters but the same residue trigger a verification that fails.</p>
        <p><b>Correctness:</b> equal strings always have equal hashes (the hash is a function of the characters), so no real match is ever skipped. The verification step removes false positives, so the output is exact. Only the running time is probabilistic, never the answer.</p>`,
      },
      {
        h: 'Choosing base and modulus, and collisions',
        html: `<ul>
        <li><b>Modulus M</b> should be a large prime (for example <code>1e9+7</code> or a 61-bit Mersenne prime). With small <code>M</code> collisions are frequent and the algorithm degrades. Keep products inside the integer type: <code>(M-1)*B</code> must fit (use 64-bit with <code>M</code> near 1e9).</li>
        <li><b>Base B</b> should be larger than the alphabet size (256 for bytes) or a random value in <code>[2, M-1]</code>. Randomizing defeats adversarial inputs on judges that try to hack fixed constants.</li>
        <li><b>Double hashing:</b> use two moduli (or two bases) and compare pairs. The collision chance for a fixed pair of different strings is about <code>1/(M1*M2)</code>.</li>
        <li><b>Do you even need verification?</b> In competitive programming people often skip it when using a 61-bit modulus or double hash and accept a tiny failure probability. In an interview, include the verification step and mention this trade-off.</li>
        <li>Avoid character value <code>0</code> (for example <code>'a' - 'a'</code>): then <code>"a"</code> and <code>"aa"</code> hash the same. Use <code>c - 'a' + 1</code>.</li>
        </ul>`,
      },
      {
        h: 'Complexity, when to use it, and how to spot it',
        html: `<p><b>Expected time</b> is <code>O(n + m)</code>: <code>O(m)</code> to hash the pattern and first window, <code>O(1)</code> per slide, and spurious hits are rare so the <code>O(m)</code> verifications are rare. Each <i>true</i> match costs <code>O(m)</code> to verify, so reporting <code>k</code> matches costs <code>O(n + k*m)</code>. The <b>worst case is <code>O(n*m)</code></b>: with a bad modulus (or text <code>aaaa..</code> and pattern <code>aaa</code>, where every window is a real match) many verifications run. Space is <code>O(1)</code>.</p>
        <p><b>Prefer Rabin-Karp when:</b></p>
        <ul>
        <li>You search for <b>many patterns of the same length</b> at once: put the pattern hashes in a hash set and test each window's hash against it.</li>
        <li>You need <b>2D pattern matching</b> (hash rows, then columns) or "any substring of length L equal to another".</li>
        <li>You binary search on the length of a repeated substring, checking for duplicates with a set of window hashes (LeetCode 1044).</li>
        <li>You want <b>substring equality in O(1)</b> after O(n) preprocessing with <i>prefix hashes</i>: <code>H(l,r) = pre[r+1] - pre[l]*B^(r-l+1)</code>.</li>
        </ul>
        <p><b>Prefer KMP or Z</b> when you want a deterministic worst case for a single pattern. In interviews, "find all duplicate DNA sequences of length 10" or "longest duplicate substring" are the textbook cues for a rolling hash.</p>
        <div class="callout">Rolling hash is a sliding-window technique: the state (hash) is maintained in O(1) per move, exactly like a running sum.</div>`,
      },
    ],
    takeaways: [
      'Hash every length-m window and compare integers; only on equal hashes verify the characters.',
      'Rolling update: <code>h = ((h - v(out)*B^(m-1)) * B + v(in)) mod M</code>, with <code>B^(m-1)</code> precomputed.',
      'Equal strings always give equal hashes, so no match is lost; verification removes false positives, so the answer is exact.',
      'Expected O(n + m), worst case O(n*m) when collisions or many real matches force many verifications.',
      'Use a large prime modulus, a base above the alphabet size (or random), and fix negative remainders in C++/Java.',
      'Best for many same-length patterns, 2D matching, and duplicate-substring problems with binary search on length.',
    ],

    pseudocode: [
      'procedure rabinKarp(T, P, B, M)        // m = |P|, n = |T|',
      '  hP ← hash(P); hW ← hash(T[0..m-1]); pow ← B^(m-1) mod M',
      '  for i ← 0 to n-m',
      '    if hW = hP then',
      '      if T[i..i+m-1] = P then report match at i',
      '      else spurious hit (collision)',
      '    if i < n-m then',
      '      hW ← ((hW - T[i]*pow)*B + T[i+m]) mod M',
    ],

    code: {
      python: `def rabin_karp(t, p, base=131, mod=1_000_000_007):
    """Return all start indices of p in t using a polynomial rolling hash."""
    n, m = len(t), len(p)
    if m == 0 or m > n:
        return []
    h_p = h_w = 0
    for k in range(m):                       # Horner's rule
        h_p = (h_p * base + ord(p[k])) % mod
        h_w = (h_w * base + ord(t[k])) % mod
    pw = pow(base, m - 1, mod)               # weight of the leading character
    res = []
    for i in range(n - m + 1):
        if h_w == h_p and t[i:i + m] == p:   # verify to rule out collisions
            res.append(i)
        if i < n - m:                        # roll: drop t[i], add t[i+m]
            h_w = ((h_w - ord(t[i]) * pw) * base + ord(t[i + m])) % mod
    return res


if __name__ == "__main__":
    assert rabin_karp("abracadabra", "abra") == [0, 7]
    assert rabin_karp("aaaaa", "aa") == [0, 1, 2, 3]
    assert rabin_karp("abc", "abcd") == []
    # tiny modulus forces collisions, answer must still be exact
    assert rabin_karp("abxabcabcaby", "abcaby", 31, 7) == [6]
    print(rabin_karp("abracadabra", "abra"))
`,
      java: `import java.util.*;

public class RabinKarp {
    static List<Integer> search(String t, String p, long base, long mod) {
        List<Integer> res = new ArrayList<>();
        int n = t.length(), m = p.length();
        if (m == 0 || m > n) return res;
        long hP = 0, hW = 0, pw = 1;
        for (int k = 0; k < m; k++) {
            hP = (hP * base + p.charAt(k)) % mod;
            hW = (hW * base + t.charAt(k)) % mod;
            if (k > 0) pw = pw * base % mod;          // base^(m-1)
        }
        for (int i = 0; i + m <= n; i++) {
            if (hW == hP && t.startsWith(p, i)) res.add(i);   // verify
            if (i + m < n) {
                hW = ((hW - t.charAt(i) * pw % mod + mod) % mod * base + t.charAt(i + m)) % mod;
            }
        }
        return res;
    }

    public static void main(String[] args) {
        System.out.println(search("abracadabra", "abra", 131, 1_000_000_007L));   // [0, 7]
        System.out.println(search("abxabcabcaby", "abcaby", 31, 7));             // [6]
    }
}
`,
      cpp: `#include <iostream>
#include <string>
#include <vector>
using namespace std;
typedef long long ll;

vector<int> rabinKarp(const string& t, const string& p, ll base = 131, ll mod = 1000000007LL) {
    vector<int> res;
    int n = t.size(), m = p.size();
    if (m == 0 || m > n) return res;
    ll hP = 0, hW = 0, pw = 1;
    for (int k = 0; k < m; k++) {
        hP = (hP * base + p[k]) % mod;
        hW = (hW * base + t[k]) % mod;
        if (k > 0) pw = pw * base % mod;              // base^(m-1)
    }
    for (int i = 0; i + m <= n; i++) {
        if (hW == hP && t.compare(i, m, p) == 0) res.push_back(i);   // verify
        if (i + m < n) {
            hW = ((hW - t[i] * pw % mod + mod) % mod * base + t[i + m]) % mod;   // +mod: avoid negatives
        }
    }
    return res;
}

int main() {
    for (int x : rabinKarp("abracadabra", "abra")) cout << x << ' ';
    cout << endl;
    for (int x : rabinKarp("abxabcabcaby", "abcaby", 31, 7)) cout << x << ' ';
    cout << endl;
    return 0;
}
`,
    },

    complexity: [
      { label: 'Expected (good modulus)', time: 'O(n + m)', space: 'O(1)', note: 'Spurious hits are rare; each slide is O(1).' },
      { label: 'Worst case', time: 'O(n·m)', space: 'O(1)', note: 'Many collisions (tiny modulus) or many true matches, each verified in O(m).' },
      { label: 'Many patterns, same length', time: 'O(n + k·m)', space: 'O(k)', note: 'Store k pattern hashes in a hash set, one lookup per window.' },
    ],
    complexityNote: '<p>Verification of a <i>true</i> match is unavoidable if you want exact answers, so counting k real matches costs <code>O(k·m)</code> extra. If you only need the <i>count</i> or existence and accept a negligible error with double hashing, you can skip verification and stay <code>O(n + m)</code>.</p>',

    viz: [
      {
        title: 'Rolling hash search',
        legend: { current: 'the window', found: 'hash or letters equal', done: 'confirmed match', error: 'hash collision (false hit)', dim: 'hashes differ, skipped', compare: 'window hash, differs from pattern', special: 'the pattern hash' },
        inputs: [
          { name: 'text', label: 'Text (a-z)', type: 'string', default: 'abxabcabcaby', placeholder: 'text' },
          { name: 'pat', label: 'Pattern', type: 'string', default: 'abcaby', placeholder: 'pattern' },
          { name: 'mod', label: 'Modulus M (prime)', type: 'number', default: '101' },
        ],
        presets: [
          { label: 'Good modulus (101)', values: { text: 'abxabcabcaby', pat: 'abcaby', mod: '101' } },
          { label: 'Tiny modulus (collisions)', values: { text: 'abxabcabcaby', pat: 'abcaby', mod: '11' } },
          { label: 'Many true matches', values: { text: 'aaaaaaaa', pat: 'aaa', mod: '101' } },
          { label: 'Windows of 3 letters', values: { text: 'abcdabcdabc', pat: 'cda', mod: '13' } },
        ],
        random: () => {
          const text = randStr('abc', util.randInt(12, 20));
          const k = util.randInt(0, text.length - 4);
          return { text, pat: text.slice(k, k + util.randInt(3, 4)), mod: String([7, 11, 13, 101][util.randInt(0, 3)]) };
        },
        run: function* ({ text, pat, mod }) {
          const T = needStr(text, 'Text', 1, 30).split('');
          const P = needStr(pat, 'Pattern', 1, 8).split('');
          const n = T.length, m = P.length, M = mod, B = 31;
          if (!Number.isInteger(M) || M < 2 || M > 100000) throw new Error('Modulus must be an integer from 2 to 100000.');
          if (m > n) throw new Error('Pattern must not be longer than the text.');
          const v = (c) => (c >= 'a' && c <= 'z' ? c.charCodeAt(0) - 96 : c.charCodeAt(0));
          const md = (x) => ((x % M) + M) % M;
          const hashOf = (arr) => arr.reduce((h, c) => md(h * B + v(c)), 0);
          const hP = hashOf(P);
          let hW = hashOf(T.slice(0, m));
          let pw = 1; for (let k = 1; k < m; k++) pw = md(pw * B);
          const matches = [], states = {};
          let verifs = 0, spurious = 0;
          const view = (i, ts, hw, label) => [
            { kind: 'array', label: 'Text T', items: T, states: Object.assign({}, states, ts), ranges: [{ from: i, to: i + m - 1, state: 'current', label: 'window' }] },
            { kind: 'array', label: 'Pattern P (aligned under the window)', items: new Array(i).fill(null).concat(P), showIndex: false },
            { kind: 'kv', label: label || 'Hash values (mod ' + M + ')', data: { 'hash(P)': hP, 'hash(window)': hw }, states: { 'hash(window)': hw === hP ? 'found' : 'compare', 'hash(P)': 'special' } },
          ];
          yield { line: 2, msg: `Turn letters into numbers (a=1, b=2, ...). Pattern hash = <b>${hP}</b>, first window hash = <b>${hW}</b>.`, vars: { B, M, hP, hW, pow: pw }, views: view(0, {}, hW) };
          for (let i = 0; i + m <= n; i++) {
            yield { line: 3, msg: `Window <code>${e(T.slice(i, i + m).join(''))}</code> has hash ${hW}. Pattern hash is ${hP}.`, vars: { i, hW, hP, matches: matches.length, spurious }, views: view(i, {}, hW) };
            if (hW === hP) {
              verifs++;
              const real = T.slice(i, i + m).join('') === P.join('');
              if (real) {
                matches.push(i); util.mark(states, i, i + m - 1, 'done');
                yield { line: 5, msg: `Hashes equal. Letters checked: identical. <b>Match at ${i}</b>.`, vars: { i, hW, hP, matches: matches.join(', '), spurious }, views: view(i, util.mark({}, i, i + m - 1, 'found'), hW) };
              } else {
                spurious++;
                yield { line: 6, msg: `Same hash, but <code>${e(T.slice(i, i + m).join(''))}</code> ≠ <code>${e(P.join(''))}</code>. A <b>false hit</b> (collision); the letter check caught it.`, vars: { i, hW, hP, matches: matches.join(', '), spurious }, views: view(i, util.mark({}, i, i + m - 1, 'error'), hW) };
              }
            } else {
              yield { line: 4, msg: `${hW} ≠ ${hP}, so the strings differ. Skip the letter check.`, vars: { i, hW, hP, matches: matches.join(', '), spurious }, views: view(i, util.mark({}, i, i + m - 1, 'dim'), hW) };
            }
            if (i + m < n) {
              const out = T[i], inn = T[i + m];
              const nh = md((hW - v(out) * pw) * B + v(inn));
              yield { line: [7, 8], msg: `Slide: drop '${e(out)}', add '${e(inn)}'. New hash = <b>${nh}</b>.`, vars: { i, out: v(out), in: v(inn), hW: nh }, views: view(i + 1, {}, nh, 'Rolled hash (mod ' + M + ')') };
              hW = nh;
            }
          }
          yield { line: 3, msg: matches.length ? `Done. Matches at index ${matches.join(', ')}. ${verifs} letter check(s), ${spurious} false hit(s).` : `Done. No match. ${verifs} letter check(s), ${spurious} false hit(s).`, vars: { matches: matches.join(', ') || 'none', verifications: verifs, spurious }, views: view(Math.max(0, n - m), {}, hW) };
        },
      },
    ],

    quiz: [
      { q: 'Why must Rabin-Karp compare the actual characters when two hashes are equal?', options: ['Because hashes can be negative', 'Different strings can share a hash (collision), so equal hashes only mean "possibly equal"', 'To update the rolling hash', 'Because the pattern may be longer than the window'], answer: 1, explain: 'A hash maps many strings to few values, so collisions exist. Equal strings always have equal hashes, but not the other way round, hence the verification.' },
      { q: 'With base 10 and a=1,b=2,c=3,d=4, the hash of "abc" is 123. What is the rolled hash of "bcd" (no modulus)?', options: ['234', '1234', '324', '423'], answer: 0, explain: '(123 - 1*10^2) * 10 + 4 = 23*10 + 4 = 234.' },
      { q: 'What is the worst-case time of Rabin-Karp?', options: ['O(n)', 'O(n log n)', 'O(n·m)', 'O(m)'], answer: 2, explain: 'If many windows collide (or are real matches) each one triggers an O(m) verification, giving O(n·m).' },
      { q: 'Which task is Rabin-Karp particularly well suited for compared with KMP?', options: ['Finding one pattern with a guaranteed O(n+m) worst case', 'Searching many patterns of the same length at once using a hash set', 'Computing the longest border', 'Sorting suffixes'], answer: 1, explain: 'Compute each window hash once and look it up in a set of pattern hashes: O(n + k*m) expected for k patterns of equal length.' },
      { q: 'In C++ or Java, why write <code>(h - v*pw % M + M) % M</code>?', options: ['To make the hash larger', 'To avoid dividing by zero', 'Because % can return a negative value and hash residues must be in [0, M)', 'To handle uppercase letters'], answer: 2, explain: 'h - v*pw may be negative, and the % operator keeps the sign of the dividend there. Adding M before the final % restores a non-negative residue.' },
      { q: 'With M = 7, B = 10, a=1, what is the hash (mod 7) of "abc"?', options: ['3', '5', '0', '4'], answer: 3, explain: '123 mod 7: 7*17 = 119, remainder 4. (Rolling to "bcd" gives 234 mod 7 = 3.)' },
      { q: 'Why should the character value never be 0 (for example using c - \'a\' directly)?', options: ['It would overflow', 'The modulus must be even', 'It breaks the rolling update formula', 'Strings such as "a" and "aa" would hash to the same value, creating avoidable collisions'], answer: 3, explain: 'With v(a) = 0 the leading a contributes nothing, so "a", "aa", "aaa" all hash to 0. Map characters to 1..26 (or use their ASCII codes).' },
      { q: 'You need the longest substring that appears at least twice in a string. Which plan fits Rabin-Karp?', options: ['Binary search on length L, hash every window of length L and check for a repeated hash', 'Sort all suffixes with bubble sort', 'Run BFS on the string', 'Compute lps once and take the maximum'], answer: 0, explain: 'Duplicate existence is monotone in L, so binary search works. Each check is O(n) with rolling hashes plus a set (verify on hit). This is LeetCode 1044.' },
    ],

    problems: [
      { title: 'Find the Index of the First Occurrence in a String', url: 'https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/', difficulty: 'Easy', note: 'Write it with a rolling hash plus verification as practice.' },
      { title: 'Repeated DNA Sequences', url: 'https://leetcode.com/problems/repeated-dna-sequences/', difficulty: 'Medium', note: 'Windows of length 10; a set of seen hashes (2 bits per base works).' },
      { title: 'Maximum Length of Repeated Subarray', url: 'https://leetcode.com/problems/maximum-length-of-repeated-subarray/', difficulty: 'Medium', note: 'DP is standard; binary search on length with rolling hashes also works.' },
      { title: 'Repeated String Match', url: 'https://leetcode.com/problems/repeated-string-match/', difficulty: 'Medium', note: 'Rabin-Karp on the repeated string is the textbook solution.' },
      { title: 'Longest Duplicate Substring', url: 'https://leetcode.com/problems/longest-duplicate-substring/', difficulty: 'Hard', note: 'Binary search on length + rolling hash + set; beware of collisions.' },
      { title: 'Distinct Echo Substrings', url: 'https://leetcode.com/problems/distinct-echo-substrings/', difficulty: 'Hard', note: 'Compare halves of each window using O(1) prefix-hash substring equality.' },
      { title: 'CSES: String Matching', url: 'https://cses.fi/problemset/task/1753', difficulty: 'Medium', note: 'Count occurrences with a (double) rolling hash.' },
    ],
  });

  // ===========================================================================
  // Shared Z-array generator used by both visualizer tabs.
  function* zGen(S, m) {
    const n = S.length;
    const z = new Array(n).fill(null);
    const zSt = {};
    const matches = [];
    z[0] = n; zSt[0] = 'done';
    let l = 0, r = 0;
    const view = (st, ptr) => [
      { kind: 'array', label: m ? `S = P + '$' + T` : 'String S', items: S, states: st, pointers: ptr, ranges: r > l ? [{ from: l, to: r - 1, state: 'visited', label: 'Z-box [l, r)' }] : [] },
      { kind: 'array', label: 'Z array (z[i] = longest common prefix of S and S[i..])', items: z, states: zSt },
    ];
    yield { line: 2, msg: `<code>z[0] = ${n}</code> (the whole string). The <b>Z-box</b> [l, r) = furthest block copying the start. It starts empty.`, vars: { n, l, r }, views: view({ 0: 'done' }) };
    for (let i = 1; i < n; i++) {
      let zi = 0;
      yield { line: 3, msg: `z[${i}]: how many letters from ${i} match the start of S?`, vars: { i, l, r }, views: view({ [i]: 'current' }, { i }) };
      if (i < r) {
        const k = i - l;
        zi = Math.min(r - i, z[k]);
        yield { line: 4, msg: `${i} is inside the Z-box [${l}, ${r}). Its mirror is ${k}, z[${k}] = ${z[k]}. Start at min(${r - i}, ${z[k]}) = ${zi}, no comparing.${z[k] < r - i ? ' Exact, done.' : ' Reaches the box edge, so keep extending.'}`, vars: { i, l, r, k, 'z[k]': z[k], zi }, views: view(Object.assign({ [i]: 'current', [k]: 'compare' }), { i, k }) };
      } else {
        yield { line: 4, msg: `${i} is outside the Z-box (r = ${r}). Nothing known, so start at 0 and compare.`, vars: { i, l, r, zi }, views: view({ [i]: 'current' }, { i }) };
      }
      while (i + zi < n && S[zi] === S[i + zi]) {
        zi++;
        const st = {}; util.mark(st, 0, zi - 1, 'found'); util.mark(st, i, i + zi - 1, 'found');
        yield { line: [5, 6], msg: `'${e(S[zi - 1])}' = '${e(S[i + zi - 1])}': match grows, z[${i}] ≥ ${zi}.`, vars: { i, l, r, zi }, views: view(st, { i }) };
      }
      if (i + zi < n) {
        yield { line: 5, msg: `'${e(S[zi])}' ≠ '${e(S[i + zi])}': stop. <code>z[${i}] = ${zi}</code>.`, vars: { i, l, r, zi }, views: view({ [zi]: 'error', [i + zi]: 'error' }, { i }) };
      } else {
        yield { line: 5, msg: `Hit the end of S. <code>z[${i}] = ${zi}</code>.`, vars: { i, l, r, zi }, views: view({}, { i }) };
      }
      z[i] = zi; zSt[i] = 'done';
      if (i + zi > r) {
        l = i; r = i + zi;
        yield { line: 7, msg: `${i + zi} passes r, so the Z-box moves to [${l}, ${r}).`, vars: { i, l, r }, views: view({}, { i }) };
      } else {
        yield { line: 7, msg: `${i + zi} does not pass r = ${r}. Z-box stays [${l}, ${r}).`, vars: { i, l, r }, views: view({}, { i }) };
      }
    }
    if (m) {
      const st = {};
      for (let i = m + 1; i < n; i++) if (z[i] === m) { matches.push(i - m - 1); util.mark(st, i, i + m - 1, 'found'); zSt[i] = 'found'; }
      util.mark(st, 0, m - 1, 'special');
      yield { line: [9, 10], msg: matches.length ? `Each z[i] = ${m} (pattern length) is a match. Found at index <b>${matches.join(', ')}</b>.` : `No z[i] equals ${m}, so the pattern is not in the text.`, vars: { m, matches: matches.join(', ') || 'none' }, views: view(st) };
    } else {
      yield { line: 3, msg: `Done. z = [${z.join(', ')}]. Total work is O(n) because r only moves right.`, vars: { n }, views: view({}) };
    }
  }

  DSA.topic({
    id: 'z-algorithm',
    title: 'Z-Algorithm',
    level: 'advanced',
    minutes: 50,
    summary: 'For every position i, compute how long the substring starting at i matches a prefix of the string, in linear time by reusing a window (the Z-box) of earlier matches.',
    tags: ['strings', 'z-function', 'pattern matching', 'prefix matching', 'linear time'],
    prereqs: ['strings-basics', 'kmp'],

    glance: {
      idea: 'For every position <code>i</code>, <code>z[i]</code> says how many letters from <code>i</code> onward match the <b>start</b> of the string. A window of known matches (the Z-box) lets you reuse work: O(n) time.',
      analogy: 'comparing every ending of a word with its beginning, but remembering a stretch you already know is a copy of the beginning, so you never re-read it.',
      steps: [
        'Set <code>z[0] = n</code> and an empty Z-box <code>[l, r)</code>.',
        'For each <code>i</code> from 1: if <code>i &lt; r</code>, start with <code>z[i] = min(r-i, z[i-l])</code>; else start at 0.',
        'Extend by comparing <code>S[z[i]]</code> with <code>S[i+z[i]]</code> while they match.',
        'If <code>i + z[i] &gt; r</code>, move the box: <code>l = i</code>, <code>r = i + z[i]</code>.',
        'To search: build <code>P + "$" + T</code>; every <code>z[i] == m</code> is a match at <code>i-m-1</code>.',
      ],
      when: [
        'Pattern matching in O(n + m) with a simple array, no hashing.',
        '"How much does each suffix share with the prefix", "count prefix occurrences".',
        'Finding the period of a string or all borders.',
      ],
      gotchas: [
        'The separator <code>$</code> must not appear in the pattern or text.',
        'Reading past the end: check <code>i + z[i] &lt; n</code> in the loop.',
        'Clamp the free start: <code>min(r-i, z[i-l])</code>, never just <code>z[i-l]</code>.',
        'Match index is <code>i - m - 1</code>, not <code>i</code>.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">For each position, how much of the string's start repeats here?</p><div class="eg">S: a a b x a a b
z: 7 1 0 0 3 1 0
z[4]=3: from index 4, "aab" = first 3 letters</div><p>Position 0 is the whole string, so <code>z[0] = 7</code>.</p>` },
      { title: 'The slow way', html: `<p>For each <code>i</code>, compare letters from <code>i</code> with letters from the start, from scratch.</p><div class="eg">a a a a a a
every position matches almost everything
≈ n² / 2 comparisons</div><p>On repeated letters this is slow. We want to reuse work.</p>` },
      { title: 'The Z-box', html: `<p>Remember the match that reaches furthest right so far: a block <code>[l, r)</code> (<code>l</code> = first index, <code>r</code> = one past the last) that is a <b>copy of the string's start</b>.</p><div class="eg">S: a a b x a a b x c
box [4,8) = "aabx" copies S[0..3]</div><p>Inside that block, letters repeat what we already computed.</p>` },
      { title: 'Use the mirror', html: `<p>If <code>i</code> is inside the box, its mirror is <code>k = i - l</code>. Then <code>z[i]</code> starts at <code>min(z[k], r - i)</code>, with zero comparisons.</p><div class="eg">box [4,8), i=5, k=1, z[1]=1
z[5] starts at min(1, 3) = 1</div><p>Only if the mirror reaches the box edge do we keep comparing.</p>` },
      { title: 'Searching with Z', html: `<p>Glue pattern and text with a separator, <code>P$T</code>. Any <code>z[i] = m</code> (pattern length) means the pattern appears there.</p><div class="eg">P="aba", T="ababa"  → "aba$ababa"
z = 9 0 1 0 3 0 3 0 1
z=3 at i=4 → match at 0;  z=3 at i=6 → match at 2</div><p>The <code>$</code> stops any z from passing 3.</p>` },
      { title: 'How fast?', html: `<p>The box edge <code>r</code> only moves right, so total comparisons are at most about <b>2n</b>.</p><div class="eg">1,000,000 letters ≈ 2,000,000 steps</div>` },
      { title: 'Remember it in one line', html: `<p class="big">“z[i] = match length with the start; reuse the Z-box to skip repeated checks.”</p><p>Press <b>Play</b> and watch the highlighted Z-box slide right.</p>` },
    ],

    lesson: [
      {
        h: 'What the Z array stores',
        html: `<p>For a string <code>S</code> of length <code>n</code>, <code>z[i]</code> is the length of the <b>longest common prefix between <code>S</code> and the suffix <code>S[i..n-1]</code></b>. By convention <code>z[0] = n</code> (some texts use 0).</p>
        <table><tr><th>i</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr>
        <tr><td>S</td><td>a</td><td>a</td><td>b</td><td>x</td><td>a</td><td>a</td><td>b</td></tr>
        <tr><td>z</td><td>7</td><td>1</td><td>0</td><td>0</td><td>3</td><td>1</td><td>0</td></tr></table>
        <p>Check <code>z[4] = 3</code>: the suffix <code>aab</code> equals the first three characters <code>aab</code>. And <code>z[5] = 1</code>: suffix <code>ab</code> shares only <code>a</code> with the prefix <code>aa...</code>.</p>
        <p>A naive computation compares from scratch for each <code>i</code> and costs <code>O(n²)</code> (think <code>aaaa...</code>). The Z-algorithm does it in <code>O(n)</code>.</p>`,
      },
      {
        h: 'The Z-box trick',
        html: `<p>Maintain the <b>Z-box</b> <code>[l, r)</code>: among all positions <code>j &lt; i</code> already processed, the segment <code>S[j..j+z[j]-1]</code> that reaches furthest right (largest <code>r = j + z[j]</code>). By definition <code>S[l..r-1] = S[0..r-l-1]</code>, it is a copy of a prefix.</p>
        <p>Now process position <code>i</code>:</p>
        <ul>
        <li><b>Case 1: <code>i &ge; r</code></b> (outside the box). We know nothing. Start with <code>z[i] = 0</code> and extend by explicit comparison.</li>
        <li><b>Case 2: <code>i &lt; r</code></b> (inside the box). The text <code>S[i..r-1]</code> is a copy of <code>S[k..r-l-1]</code> where <code>k = i - l</code>. So <code>z[i]</code> must start at least at <code>min(z[k], r - i)</code>. If <code>z[k] &lt; r - i</code> the match ends strictly inside the box, so <code>z[i] = z[k]</code> exactly and the comparison loop stops immediately. If <code>z[k] &ge; r - i</code> we only know the match reaches the box edge, so start at <code>r - i</code> and extend explicitly beyond <code>r</code>.</li>
        </ul>
        <p>After computing <code>z[i]</code>, if <code>i + z[i] &gt; r</code>, set <code>l = i, r = i + z[i]</code>.</p>
        <div class="callout"><b>Why linear:</b> every explicit comparison that succeeds pushes <code>r</code> to the right (comparisons start at or beyond <code>r</code> in case 2, or at <code>i &ge; r</code> in case 1), and <code>r</code> never decreases and is at most <code>n</code>. Each failed comparison happens once per index. So total comparisons <code>&le; 2n</code>.</div>`,
      },
      {
        h: 'Worked example',
        html: `<p>Compute Z for <code>S = aabxaab</code>:</p>
        <ul>
        <li><code>i=1</code>: outside box. Compare S[0]=a, S[1]=a OK; S[1]=a vs S[2]=b no. <code>z[1]=1</code>, box becomes [1,2).</li>
        <li><code>i=2</code>: i=2 &ge; r=2, outside. S[0]=a vs S[2]=b no. <code>z[2]=0</code>.</li>
        <li><code>i=3</code>: x vs a, <code>z[3]=0</code>.</li>
        <li><code>i=4</code>: outside box, compare a=a, a=a, b=b, then end of string. <code>z[4]=3</code>, box [4,7).</li>
        <li><code>i=5</code>: inside box, <code>k = 5-4 = 1</code>, <code>z[1]=1</code>, <code>r-i = 2</code>. Start at <code>min(2,1)=1</code>. Since <code>z[k] &lt; r-i</code>, next comparison S[1]=a vs S[6]=b fails. <code>z[5]=1</code> with no extra work.</li>
        <li><code>i=6</code>: k=2, z[2]=0, so <code>z[6]=0</code>.</li>
        </ul>
        <p>Use the visualizer to watch the Z-box move and see mirror lookups replace comparisons.</p>`,
      },
      {
        h: 'Using it for pattern matching',
        html: `<p>To find <code>P</code> (length <code>m</code>) in <code>T</code>, build <code>S = P + '$' + T</code> where <code>'$'</code> is a character that occurs in neither string, and compute its Z array. For every <code>i &gt; m</code>, <code>z[i] = m</code> means the text starting at <code>i-m-1</code> begins with the whole pattern.</p>
        <p>The separator is essential: it guarantees that <code>z[i] &le; m</code> everywhere, because a match can never run through the <code>$</code>. Without it a prefix match could spill across the boundary and give wrong lengths. Time <code>O(n + m)</code>, space <code>O(n + m)</code> (you can save space by computing Z of <code>P</code> and then matching the text against it with the same box idea).</p>`,
      },
      {
        h: 'Applications, pitfalls and how to recognise it',
        html: `<ul>
        <li><b>All occurrences</b> of a pattern (above), including overlapping ones.</li>
        <li><b>Smallest period:</b> the smallest <code>p</code> with <code>p + z[p] = n</code> and <code>p | n</code> means the string is repeated blocks of length <code>p</code>. Without the divisibility condition, <code>p</code> is the smallest <i>period</i> (the string may end with a partial block).</li>
        <li><b>Prefix-suffix matches (borders):</b> <code>i + z[i] = n</code> means the suffix starting at <code>i</code> is also a prefix.</li>
        <li><b>Sum of scores of all suffixes</b> is simply <code>sum(z)</code> (LeetCode 2223).</li>
        <li><b>Longest border / happy prefix:</b> the smallest <code>i &ge; 1</code> with <code>i + z[i] = n</code> gives the longest border, of length <code>n - i</code>.</li>
        </ul>
        <p><b>Pitfalls:</b></p>
        <ul>
        <li>Forgetting the separator, or using one that occurs in the input.</li>
        <li>Off-by-one in the box: pick one convention (this page uses half-open <code>[l, r)</code>) and stay with it. With the closed box <code>[l, r]</code> the mirror is <code>z[i-l]</code> and the bound is <code>r-i+1</code>.</li>
        <li>Using <code>z[i-l]</code> without clamping by <code>r-i</code>, which can over-count.</li>
        <li>Starting the loop at <code>i = 0</code> (that would make <code>z[0]</code> compare the string with itself).</li>
        </ul>
        <p><b>Z vs KMP:</b> KMP's prefix function looks at substrings that <i>end</i> at <code>i</code> and match a prefix (borders); Z looks at substrings that <i>start</i> at <code>i</code>. Each can be converted to the other in <code>O(n)</code>. Z is often easier to reason about and to debug because <code>z[i]</code> has a direct meaning; KMP is more natural for streaming text since it needs only the current state <code>j</code>.</p>
        <p><b>Interview signals:</b> "prefix of the string", "compare every suffix with the whole string", "count/sum of common prefix lengths", "periodic string", or any KMP problem where the answer is easier phrased in terms of suffix starts.</p>`,
      },
    ],
    takeaways: [
      '<code>z[i]</code> = length of the longest common prefix of <code>S</code> and <code>S[i..]</code>; <code>z[0]</code> is conventionally <code>n</code>.',
      'Keep the Z-box <code>[l, r)</code> (rightmost prefix-match segment). Inside it use <code>z[i] = min(r-i, z[i-l])</code> as a free start, then extend by comparison.',
      'Total comparisons are at most 2n because r never moves left; the algorithm is O(n) time, O(n) space.',
      'Pattern search: compute Z of <code>P + "$" + T</code>; positions with <code>z[i] = m</code> are matches at <code>i-m-1</code>. The separator must not occur in either string.',
      '<code>i + z[i] = n</code> marks suffixes that equal a prefix (borders); <code>p + z[p] = n</code> with <code>p | n</code> detects repetition.',
    ],

    pseudocode: [
      'procedure zArray(S)                    // n = |S|',
      '  z[0] ← n; l ← 0; r ← 0              // [l, r) = rightmost prefix-match box',
      '  for i ← 1 to n-1',
      '    if i < r then z[i] ← min(r-i, z[i-l]) else z[i] ← 0',
      '    while i+z[i] < n and S[z[i]] = S[i+z[i]]',
      '      z[i] ← z[i] + 1                    // extend by explicit comparison',
      '    if i + z[i] > r then l ← i; r ← i + z[i]',
      'procedure zSearch(T, P)                // m = |P|',
      '  S ← P + "$" + T; z ← zArray(S)',
      '  for i ← m+1 to |S|-1: if z[i] = m then report i-m-1',
    ],

    code: {
      python: `def z_array(s):
    """z[i] = length of the longest common prefix of s and s[i:]; z[0] = len(s)."""
    n = len(s)
    z = [0] * n
    if n == 0:
        return z
    z[0] = n
    l = r = 0                                  # Z-box is s[l:r]
    for i in range(1, n):
        if i < r:
            z[i] = min(r - i, z[i - l])        # reuse the mirror position
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1                          # explicit extension
        if i + z[i] > r:
            l, r = i, i + z[i]
    return z


def z_search(t, p):
    """All start indices of p in t. '$' must not occur in either string."""
    if not p:
        return []
    s = p + "$" + t
    z = z_array(s)
    m = len(p)
    return [i - m - 1 for i in range(m + 1, len(s)) if z[i] == m]


if __name__ == "__main__":
    assert z_array("aabxaab") == [7, 1, 0, 0, 3, 1, 0]
    assert z_array("aaaaa") == [5, 4, 3, 2, 1]
    assert z_search("abababa", "aba") == [0, 2, 4]
    assert z_search("abcabcabd", "abcabd") == [3]
    assert z_search("abc", "abcd") == []
    print(z_array("aabxaab"))
    print(z_search("abababa", "aba"))
`,
      java: `import java.util.*;

public class ZAlgorithm {
    static int[] zArray(String s) {
        int n = s.length();
        int[] z = new int[n];
        if (n == 0) return z;
        z[0] = n;
        int l = 0, r = 0;                          // Z-box is [l, r)
        for (int i = 1; i < n; i++) {
            if (i < r) z[i] = Math.min(r - i, z[i - l]);
            while (i + z[i] < n && s.charAt(z[i]) == s.charAt(i + z[i])) z[i]++;
            if (i + z[i] > r) { l = i; r = i + z[i]; }
        }
        return z;
    }

    static List<Integer> search(String t, String p) {
        List<Integer> res = new ArrayList<>();
        int m = p.length();
        if (m == 0) return res;
        String s = p + "$" + t;                    // '$' must not appear in p or t
        int[] z = zArray(s);
        for (int i = m + 1; i < s.length(); i++)
            if (z[i] == m) res.add(i - m - 1);
        return res;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(zArray("aabxaab")));   // [7, 1, 0, 0, 3, 1, 0]
        System.out.println(search("abababa", "aba"));             // [0, 2, 4]
    }
}
`,
      cpp: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

vector<int> zArray(const string& s) {
    int n = s.size();
    vector<int> z(n, 0);
    if (n == 0) return z;
    z[0] = n;
    int l = 0, r = 0;                              // Z-box is [l, r)
    for (int i = 1; i < n; i++) {
        if (i < r) z[i] = min(r - i, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }
    }
    return z;
}

vector<int> zSearch(const string& t, const string& p) {
    vector<int> res;
    int m = p.size();
    if (m == 0) return res;
    string s = p + "$" + t;                        // '$' must not appear in p or t
    vector<int> z = zArray(s);
    for (int i = m + 1; i < (int)s.size(); i++)
        if (z[i] == m) res.push_back(i - m - 1);
    return res;
}

int main() {
    for (int x : zArray("aabxaab")) cout << x << ' ';
    cout << endl;
    for (int x : zSearch("abababa", "aba")) cout << x << ' ';
    cout << endl;
    return 0;
}
`,
    },

    complexity: [
      { label: 'Z array', time: 'O(n)', space: 'O(n)', note: 'r never decreases, so explicit comparisons total at most 2n.' },
      { label: 'Pattern search (P + $ + T)', time: 'O(n + m)', space: 'O(n + m)', note: 'One Z array over the concatenation; scan for z[i] = m.' },
      { label: 'Naive Z (compare each suffix)', time: 'O(n²)', space: 'O(n)', note: 'Worst case on aaaa...a.' },
    ],
    complexityNote: '<p>Why the work is linear: comparisons at index <code>i</code> that <i>succeed</i> always extend the box beyond the old <code>r</code> (we begin comparing at or after <code>r</code>), so the total number of successful comparisons is at most <code>n</code>. Each index has at most one failed comparison. Hence at most <code>2n</code> comparisons overall.</p>',

    viz: [
      {
        title: 'Compute the Z array',
        legend: { current: 'position being computed', compare: 'mirror position', found: 'letters that match the start', error: 'first mismatch', done: 'z value finished', visited: 'the Z-box [l, r)' },
        inputs: [{ name: 's', label: 'String S', type: 'string', default: 'aabxaabxcaabxaab', placeholder: 'e.g. aabxaab' }],
        presets: [
          { label: 'aabxaab', values: { s: 'aabxaab' } },
          { label: 'aaaaaa (max reuse)', values: { s: 'aaaaaa' } },
          { label: 'abcdef (no matches)', values: { s: 'abcdef' } },
          { label: 'abababab (periodic)', values: { s: 'abababab' } },
        ],
        random: () => ({ s: randStr('ab', util.randInt(8, 14)) }),
        run: function* ({ s }) {
          const S = needStr(s, 'String', 2, 24).split('');
          yield* zGen(S, 0);
        },
      },
      {
        title: 'Pattern search with Z',
        legend: { current: 'position being computed', compare: 'mirror position', found: 'matching letters / match found', error: 'first mismatch', done: 'z value finished', visited: 'the Z-box [l, r)', special: 'the pattern part' },
        inputs: [
          { name: 'text', label: 'Text', type: 'string', default: 'abababaab', placeholder: 'text' },
          { name: 'pat', label: 'Pattern', type: 'string', default: 'aba', placeholder: 'pattern' },
        ],
        presets: [
          { label: 'Overlapping', values: { text: 'abababaab', pat: 'aba' } },
          { label: 'Single match', values: { text: 'abcabcabd', pat: 'abcabd' } },
          { label: 'No match', values: { text: 'aabbaabb', pat: 'abab' } },
        ],
        random: () => {
          const text = randStr('ab', util.randInt(10, 14));
          const k = util.randInt(0, text.length - 4);
          return { text, pat: text.slice(k, k + util.randInt(2, 3)) };
        },
        run: function* ({ text, pat }) {
          const T = needStr(text, 'Text', 1, 20), P = needStr(pat, 'Pattern', 1, 6);
          if (T.includes('$') || P.includes('$')) throw new Error("The separator '$' must not appear in the text or pattern.");
          yield* zGen((P + '$' + T).split(''), P.length);
        },
      },
    ],

    quiz: [
      { q: 'What is <code>z[4]</code> for <code>S = aabxaab</code>?', options: ['1', '2', '4', '3'], answer: 3, explain: 'The suffix S[4..] = "aab" matches the first three characters "aab", then the string ends. So z[4] = 3.' },
      { q: 'What is the time complexity of computing the whole Z array?', options: ['O(n²)', 'O(n)', 'O(n log n)', 'O(n·m)'], answer: 1, explain: 'The right end r of the Z-box never moves left, and every successful comparison moves it right, so there are at most n successful and n failed comparisons.' },
      { q: 'To search for P in T with the Z-algorithm you compute Z of <code>P + "$" + T</code>. Where is a match reported?', options: ['Every i with z[i] = 0', 'Every i with z[i] &gt;= 1', 'Every i &gt; m with z[i] = m, at text index i-m-1', 'Only at i = m'], answer: 2, explain: 'z[i] = m means S[i..i+m-1] equals the first m characters of S, i.e. the pattern. S[m] is the separator, so text index t sits at S index t+m+1.' },
      { q: 'Why is the separator character needed?', options: ['It makes the string longer so the loop runs faster', 'It stops a prefix match from running across the pattern/text boundary, keeping every z value at most m', 'It is required to compute z[0]', 'It gives the Z-box a left edge'], answer: 1, explain: 'Without it the prefix P could match across into the text and z[i] could exceed m, mixing up pattern and text. A character that appears in neither string cannot be matched.' },
      { q: 'You are at index i inside the Z-box [l, r) and <code>z[i-l] &lt; r-i</code>. What is z[i]?', options: ['Exactly z[i-l], with no more comparisons needed', 'r - i', 'z[i-l] + 1', 'Unknown, must compare from 0'], answer: 0, explain: 'The mirror match ends strictly inside the box where the two copies are identical, so the mismatch that ends z[i-l] also ends z[i]. The extension loop fails immediately.' },
      { q: 'For <code>S = abcabcabc</code> (n = 9), what is the smallest p &gt; 0 with <code>p + z[p] = n</code>?', options: ['1', '2', '3', '9'], answer: 2, explain: 'z[3] = 6 and 3 + 6 = 9. For p = 1 or 2, z is 0, so the sum is not 9. Since 3 divides 9 the string is "abc" repeated 3 times.' },
      { q: 'What is the sum of all entries of the Z array of <code>aaaaa</code> (using z[0] = n)?', options: ['5', '10', '15', '20'], answer: 2, explain: 'z = [5,4,3,2,1], sum = 15. (This is also the "sum of scores of all suffixes".)' },
      { q: 'Which statement best contrasts Z with KMP\'s lps?', options: ['z[i] describes a substring starting at i matching a prefix; lps[i] describes a substring ending at i matching a prefix', 'Z is O(n²) but lps is O(n)', 'lps works only on binary strings', 'They are identical arrays'], answer: 0, explain: 'Both are linear and convertible into each other, but z[i] is about the match that begins at i, while lps[i] is about the longest border of the prefix ending at i.' },
    ],

    problems: [
      { title: 'Find the Index of the First Occurrence in a String', url: 'https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/', difficulty: 'Easy', note: 'Z of needle + "$" + haystack; first i with z[i] = m.' },
      { title: 'Repeated Substring Pattern', url: 'https://leetcode.com/problems/repeated-substring-pattern/', difficulty: 'Easy', note: 'Find p dividing n with p + z[p] = n.' },
      { title: 'Longest Happy Prefix', url: 'https://leetcode.com/problems/longest-happy-prefix/', difficulty: 'Hard', note: 'The smallest i >= 1 with i + z[i] = n gives the longest border, of length n - i.' },
      { title: 'Shortest Palindrome', url: 'https://leetcode.com/problems/shortest-palindrome/', difficulty: 'Hard', note: 'Z of s + "#" + reverse(s); the smallest i >= 1 with i + z[i] = length gives the longest border, whose length is the longest palindromic prefix of s.' },
      { title: 'Sum of Scores of Built Strings', url: 'https://leetcode.com/problems/sum-of-scores-of-built-strings/', difficulty: 'Hard', note: 'The score of each suffix is exactly its Z value; return sum(z).' },
      { title: 'CSES: Finding Periods', url: 'https://cses.fi/problemset/task/1733', difficulty: 'Medium', note: 'All p with p + z[p] = n are periods.' },
      { title: 'CSES: String Matching', url: 'https://cses.fi/problemset/task/1753', difficulty: 'Medium', note: 'Count occurrences with Z of P + "$" + T.' },
    ],
  });
})();
