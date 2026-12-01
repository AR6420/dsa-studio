// Unit: advanced-ds  (trie, union-find, segment-tree, fenwick-tree, sparse-table)
(function () {
  const { util } = DSA;

  // ---------- trie helpers
  const trieClean = (w) => String(w).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
  function trieView(s, st) {
    const states = {};
    s.nodes.forEach((_, i) => {});
    const build = (id) => {
      const n = s.nodes[id];
      const ks = Object.keys(n.kids).sort();
      const o = { id: 'n' + id, label: id === 0 ? 'root' : n.ch };
      if (n.end) states['n' + id] = 'done';
      if (ks.length) o.children = ks.map((c) => build(n.kids[c]));
      return o;
    };
    const root = build(0);
    Object.keys(st || {}).forEach((k) => { states['n' + k] = st[k]; });
    return { kind: 'tree', label: 'Trie (green = end of a stored word)', root, states };
  }

  // ---------- union-find helpers (state: p, sz, comps, names?)
  const ufNew = (n) => ({ p: util.range(n), sz: Array(n).fill(1), comps: n });
  const ufName = (s, i) => (s.names ? s.names[i] : i);
  function ufViews(s, st) {
    const n = s.p.length;
    const kids = util.range(n).map(() => []);
    s.p.forEach((p, i) => { if (p !== i) kids[p].push(i); });
    const build = (i) => {
      const o = { id: 'u' + i, label: String(ufName(s, i)) };
      if (kids[i].length) o.children = kids[i].map(build);
      return o;
    };
    const tstates = {}, notes = {};
    Object.keys(st).forEach((k) => { tstates['u' + k] = st[k]; });
    const views = [];
    util.range(n).filter((i) => s.p[i] === i).forEach((r) => {
      views.push({ kind: 'tree', label: `Group of ${ufName(s, r)} (size ${s.sz[r]})`, root: build(r), states: tstates, notes: { ['u' + r]: 'size ' + s.sz[r] } });
    });
    views.push({ kind: 'array', label: 'parent[]', items: s.p.map((p) => ufName(s, p)), indexLabels: util.range(n).map((i) => String(ufName(s, i))), states: st });
    return views;
  }
  function ufPair(s, arg) {
    const nums = String(arg).match(/\d+/g) || [];
    const n = s.p.length;
    const a = (nums.length ? Number(nums[0]) : 0) % n;
    const b = nums.length > 1 ? Number(nums[1]) % n : (a + 3) % n;
    return [a, b];
  }
  function* ufFind(s, x) {
    yield { line: [2, 3], msg: `find(${ufName(s, x)}): its parent is ${ufName(s, s.p[x])}.`, vars: { x: ufName(s, x), parent: ufName(s, s.p[x]) }, views: ufViews(s, { [x]: 'current' }) };
    if (s.p[x] === x) {
      yield { line: 5, msg: `${ufName(s, x)} is its own parent, so it is the group leader.`, vars: { root: ufName(s, x) }, views: ufViews(s, { [x]: 'found' }) };
      return x;
    }
    const r = yield* ufFind(s, s.p[x]);
    if (s.p[x] !== r) {
      s.p[x] = r;
      yield { line: 4, msg: `Shortcut: point ${ufName(s, x)} straight at leader ${ufName(s, r)}.`, vars: { x: ufName(s, x), root: ufName(s, r) }, views: ufViews(s, { [x]: 'swap', [r]: 'found' }) };
    }
    return r;
  }

  // ===================================================================== TRIE
  DSA.topic({
    id: 'trie',
    title: 'Trie (Prefix Tree)',
    level: 'intermediate',
    minutes: 45,
    summary: 'A tree where each edge is a character and each root-to-node path spells a prefix: insert, search and prefix queries in O(length of word).',
    tags: ['trie', 'prefix tree', 'strings', 'autocomplete', 'data structure'],
    prereqs: ['hash-tables', 'recursion'],

    glance: {
      idea: 'A tree where each step down is one <b>letter</b>, so every path from the top spells a <dfn title="the first few letters of a word, e.g. &quot;ca&quot; in &quot;cat&quot;">prefix</dfn>. Words that start the same share the same nodes.',
      analogy: 'a dictionary of letter-by-letter signposts: follow c, then a, then t, and you have arrived at "cat".',
      steps: [
        '<code>insert(word)</code>: start at the root; for each letter, follow that child, or create it if missing. Mark the last node as a word end.',
        '<code>search(word)</code>: follow the letters; fail if a child is missing. Succeed only if the last node is marked as an end.',
        '<code>startsWith(prefix)</code>: follow the letters; succeed if the whole path exists (end flag ignored).',
        '<code>delete(word)</code>: unmark the end flag, then remove nodes upward that have no children and are not an end.',
      ],
      when: [
        'Words like <b>prefix</b>, <b>autocomplete</b>, "dictionary of words", "replace words with their root".',
        'Many words to match against a grid or text (Word Search II): prune when the path is not a prefix.',
        '"Maximum XOR of two numbers": a binary trie over bits.',
      ],
      gotchas: [
        'Forgetting the end flag: <code>search("ca")</code> wrongly returns true when only "cat" is stored.',
        'Array children <code>[26]</code> crash on capitals or digits; validate or use a map.',
        'Empty string walks nowhere: it ends at the root.',
        'Memory: 26 slots per node is heavy; use a map per node when sparse.',
      ],
    },
    story: [
      { title: 'The prefix problem', html: `<p class="big">"Which words start with <b>ca</b>?"</p><p>A normal word list can only check whole words. To answer a prefix question it must look at <i>every</i> word. A <b>trie</b> (say "try") is built to answer it fast.</p>` },
      { title: 'One letter per step', html: `<p>Each step down the tree is one letter. The path from the top (the <dfn title="the starting node; it holds no letter">root</dfn>) spells a prefix.</p><div class="eg">insert cat:   root → c → a → t</div><p>Words that start the same <b>share</b> their first nodes, so nothing is stored twice.</p>` },
      { title: 'Share the start', html: `<p>Now add <code>car</code> and <code>dog</code>.</p><div class="eg">cat, car:   root → c → a → t
                       └→ r
dog:        root → d → o → g</div><p><code>car</code> reuses c and a, and only needs one new node: r.</p>` },
      { title: 'Mark where words end', html: `<p>Is "ca" a word? The path exists, but we never stored "ca". So each node carries a flag: <b>word ends here</b>.</p><div class="eg">search("car")  → path exists + flag on  → true
search("ca")   → path exists + flag off → false
startsWith("ca") → path exists          → true</div>` },
      { title: 'The cost', html: `<p>Every step follows one letter, so a word of length <b>L</b> costs <b>L</b> steps. It does <i>not</i> matter if you stored 10 words or 10 million.</p><div class="eg">insert / search / startsWith ≈ L steps</div>` },
      { title: 'Spot it, then play', html: `<p>See "prefix", "autocomplete" or "starts with" in a problem? Think trie. If you only need exact lookups, a hash set is simpler.</p><p>Press <b>Play</b> and insert words: watch new nodes appear only where the path is new.</p>` },
    ],

    lesson: [
      {
        h: 'Why a trie? The prefix problem',
        html: `<p>A hash set answers "is the word <code>apple</code> in my dictionary?" in O(L) (hashing the string costs its length). But ask "which words start with <code>app</code>?" and the hash set has nothing to offer: you must scan every word. A sorted array can binary-search for the first word <code>&ge; "app"</code>, but comparisons cost O(L) each and insertions are O(n).</p>
        <p>A <b>trie</b> (say "try", from re<b>trie</b>val) stores the <i>prefixes themselves</i>. Every node represents one prefix; the path from the root to a node spells that prefix. Words that share a prefix share the nodes for it, so <code>car</code>, <code>cart</code>, <code>cat</code> and <code>dog</code> use the nodes c-a-r-t, c-a-t, d-o-g (the c and a nodes are shared).</p>
        <p>Because the shape depends only on the <i>letters</i>, not on how many words there are, the cost of every operation is <b>O(L)</b> where L is the length of the word or prefix you handle, independent of the number of stored words n.</p>`,
      },
      {
        h: 'Structure: nodes, edges, and the end-of-word flag',
        html: `<p>Each node holds two things:</p>
        <ul><li><b>children</b>: a map from character to child node. Use a fixed array of 26 pointers for lowercase letters (fast, wasteful if sparse) or a hash map (flexible, any alphabet).</li>
        <li><b>isEnd</b> (a boolean, or a count): true if some inserted word ends exactly at this node.</li></ul>
        <p>The flag is essential. After inserting only <code>cart</code>, the nodes for <code>c</code>, <code>ca</code>, <code>car</code> exist, but <code>car</code> is <i>not</i> a stored word. Without <code>isEnd</code> you could not tell "car is a word" from "car is merely a prefix of a word". This distinction is exactly the difference between <code>search</code> and <code>startsWith</code>.</p>
        <div class="callout">The root represents the empty prefix and holds no character. A trie with n words of average length L has at most n&middot;L + 1 nodes (fewer when prefixes are shared).</div>`,
      },
      {
        h: 'Worked example: build and query',
        html: `<p>Insert <code>cat</code>, <code>car</code>, <code>cart</code>, <code>dog</code> in that order:</p>
        <table><tr><th>Insert</th><th>Walk</th><th>New nodes</th></tr>
        <tr><td>cat</td><td>root &rarr; c &rarr; a &rarr; t</td><td>3 (c, a, t), mark t as end</td></tr>
        <tr><td>car</td><td>root &rarr; c &rarr; a (exist) &rarr; r</td><td>1 (r), mark r as end</td></tr>
        <tr><td>cart</td><td>root &rarr; c &rarr; a &rarr; r (exist) &rarr; t</td><td>1 (second t under r), mark end</td></tr>
        <tr><td>dog</td><td>root &rarr; d &rarr; o &rarr; g</td><td>3, mark g as end</td></tr></table>
        <p>Total 8 nodes plus the root, even though the words contain 3+3+4+3 = 13 letters. Now the queries:</p>
        <ul><li><code>search("car")</code>: walk c, a, r. The node exists and <code>isEnd</code> is true &rarr; <b>true</b>.</li>
        <li><code>search("ca")</code>: the node exists but <code>isEnd</code> is false &rarr; <b>false</b>.</li>
        <li><code>startsWith("ca")</code>: the node exists &rarr; <b>true</b>.</li>
        <li><code>search("cow")</code>: after c there is no child o &rarr; the walk fails &rarr; <b>false</b>.</li></ul>
        <p>Use the visualizer: insert words one by one and watch nodes being created only where the walk falls off the existing tree.</p>`,
      },
      {
        h: 'Why it is correct (invariant)',
        html: `<p><b>Invariant:</b> a node v exists in the trie if and only if the string spelled by the path root&rarr;v is a prefix of at least one inserted (and not deleted) word; and <code>v.isEnd</code> is true if and only if that string itself is an inserted word.</p>
        <p><code>insert</code> preserves it: it creates exactly the missing nodes along the word's path (so every prefix of the new word now has a node) and sets <code>isEnd</code> only on the last one. <code>walk</code> follows the unique path for a string; since a node's children are keyed by character, the path is unique, so the walk reaches the node for s if and only if s is a stored prefix. Then <code>search</code> additionally demands <code>isEnd</code>, and <code>startsWith</code> does not.</p>
        <h4>Deletion</h4>
        <p>Simplest: clear <code>isEnd</code> and leave the nodes (lazy delete). Proper delete also <b>prunes</b>: walking back up, remove each node that now has no children and is not the end of another word. Stop at the first node that still has a child or is an end. Recursion makes this natural: <code>delete(node, i)</code> returns true when the child can be removed.</p>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>Forgetting isEnd</b>: <code>search("ca")</code> returns true wrongly. Always check the flag in <code>search</code>, never in <code>startsWith</code>.</li>
        <li><b>Empty string</b>: the walk ends at the root. <code>startsWith("")</code> is true; <code>search("")</code> is true only if you marked the root.</li>
        <li><b>Duplicates</b>: inserting the same word twice just re-sets the flag. If you need counts, store an integer instead of a boolean (and decrement on delete).</li>
        <li><b>Array children and the alphabet</b>: <code>children[ch - 'a']</code> crashes on uppercase or digits. Validate input or use a map.</li>
        <li><b>Memory</b>: 26 pointers per node &times; up to 10<sup>5</sup>-10<sup>6</sup> nodes is large. If memory is tight, use a hash map per node, or a compressed (radix) trie.</li>
        <li><b>Modifying while walking</b>: in <code>insert</code> create the child <i>before</i> moving into it; a null deref there is the classic bug.</li></ul>`,
      },
      {
        h: 'Variants and extensions',
        html: `<ul><li><b>Prefix counts</b>: store <code>pass</code> (how many words go through this node). Then "how many words start with p" is a single walk and a read.</li>
        <li><b>Autocomplete / list all words with prefix</b>: walk to the prefix node, then DFS its subtree collecting words. Cost O(L + size of the output subtree).</li>
        <li><b>Wildcard search</b> (<code>b.d</code>, LeetCode 211): on <code>.</code>, branch into all children recursively.</li>
        <li><b>Word search II</b>: put the dictionary in a trie and DFS the board, pruning when the current path is not a prefix.</li>
        <li><b>Binary trie</b>: alphabet {0,1}, insert numbers by their bits. Solves "maximum XOR of two numbers" greedily: at each bit try to go to the opposite bit.</li>
        <li><b>Compressed (radix / Patricia) trie</b>: merge chains of single-child nodes into one edge labelled by a string. Same idea, far less memory.</li>
        <li><b>Suffix trie / automaton</b>: insert all suffixes; advanced substring search (not needed for most interviews).</li></ul>`,
      },
      {
        h: 'Trie vs hash set; how to spot it',
        html: `<table><tr><th>Need</th><th>Hash set</th><th>Trie</th></tr>
        <tr><td>exact membership</td><td>O(L) avg</td><td>O(L) worst</td></tr>
        <tr><td>any word with prefix p?</td><td>O(n&middot;L)</td><td>O(L)</td></tr>
        <tr><td>list all words with prefix</td><td>O(n&middot;L)</td><td>O(L + output)</td></tr>
        <tr><td>lexicographic iteration</td><td>sort first</td><td>DFS in key order</td></tr>
        <tr><td>memory</td><td>smaller</td><td>larger</td></tr></table>
        <p><b>Interview signals:</b> the words "prefix", "autocomplete", "dictionary of words", "replace words with their root", "longest common prefix", "search many words in a grid", "maximum XOR". If only exact lookups are needed, prefer a hash set; it is simpler and lighter.</p>`,
      },
    ],
    takeaways: [
      'Each node = one prefix; the path from the root spells it. Shared prefixes share nodes.',
      'insert / search / startsWith all cost O(L) where L is the word length, independent of how many words are stored.',
      '<code>isEnd</code> separates "is a word" (search) from "is a prefix" (startsWith). Forgetting it is the classic bug.',
      'Space is O(total letters) nodes, each with up to |alphabet| child slots: use a map when sparse.',
      'Trie + DFS gives autocomplete, word-search pruning, and (as a binary trie) maximum XOR.',
    ],

    pseudocode: [
      'insert(word):',
      '  node ← root',
      '  for each ch in word:',
      '    if ch not in node.children: node.children[ch] ← new Node',
      '    node ← node.children[ch]',
      '  node.isEnd ← true',
      'walk(s):                      // node for prefix s, or null',
      '  node ← root',
      '  for each ch in s:',
      '    if ch not in node.children: return null',
      '    node ← node.children[ch]',
      '  return node',
      'search(w):  n ← walk(w); return n ≠ null and n.isEnd',
      'startsWith(p):  return walk(p) ≠ null',
      'delete(w):',
      '  n ← walk(w); if n = null or not n.isEnd: return false',
      '  n.isEnd ← false',
      '  prune: from the last node upward, remove nodes with no children and not isEnd',
    ],

    code: {
      python: `
class TrieNode:
    __slots__ = ("children", "is_end")
    def __init__(self):
        self.children = {}      # char -> TrieNode
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True

    def _walk(self, s):
        node = self.root
        for ch in s:
            node = node.children.get(ch)
            if node is None:
                return None
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and node.is_end

    def starts_with(self, prefix):
        return self._walk(prefix) is not None

    def words_with_prefix(self, prefix):
        """Autocomplete: DFS the subtree below the prefix node."""
        out = []
        start = self._walk(prefix)
        def dfs(node, path):
            if node.is_end:
                out.append("".join(path))
            for ch in sorted(node.children):
                path.append(ch)
                dfs(node.children[ch], path)
                path.pop()
        if start:
            dfs(start, list(prefix))
        return out

    def delete(self, word):
        """Unmark the word, then prune nodes that became useless."""
        def rec(node, i):
            if i == len(word):
                if not node.is_end:
                    return False, False
                node.is_end = False
                return True, not node.children      # (deleted?, prune me?)
            child = node.children.get(word[i])
            if child is None:
                return False, False
            deleted, prune = rec(child, i + 1)
            if prune:
                del node.children[word[i]]
            return deleted, deleted and not node.children and not node.is_end
        return rec(self.root, 0)[0]

t = Trie()
for w in ["cat", "car", "cart", "dog"]:
    t.insert(w)
assert t.search("car") and not t.search("ca")
assert t.starts_with("ca") and not t.starts_with("cow")
assert t.words_with_prefix("car") == ["car", "cart"]
assert t.delete("cart") and not t.search("cart") and t.search("car")
print("trie ok")
`,
      java: `
import java.util.*;

public class Trie {
    private static class Node {
        Node[] next = new Node[26];     // lowercase letters only
        boolean isEnd;
    }
    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (node.next[i] == null) node.next[i] = new Node();
            node = node.next[i];
        }
        node.isEnd = true;
    }

    private Node walk(String s) {
        Node node = root;
        for (char c : s.toCharArray()) {
            node = node.next[c - 'a'];
            if (node == null) return null;
        }
        return node;
    }

    public boolean search(String word) {
        Node n = walk(word);
        return n != null && n.isEnd;
    }

    public boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }

    private static boolean hasChild(Node n) {
        for (Node c : n.next) if (c != null) return true;
        return false;
    }

    public boolean delete(String word) {
        Node[] path = new Node[word.length() + 1];      // path[k] = node for word[0..k)
        path[0] = root;
        for (int k = 0; k < word.length(); k++) {
            path[k + 1] = path[k].next[word.charAt(k) - 'a'];
            if (path[k + 1] == null) return false;
        }
        Node last = path[word.length()];
        if (!last.isEnd) return false;
        last.isEnd = false;
        for (int k = word.length(); k >= 1; k--) {      // prune upward
            if (hasChild(path[k]) || path[k].isEnd) break;
            path[k - 1].next[word.charAt(k - 1) - 'a'] = null;
        }
        return true;
    }

    public static void main(String[] args) {
        Trie t = new Trie();
        for (String w : new String[]{"cat", "car", "cart", "dog"}) t.insert(w);
        System.out.println(t.search("car"));     // true
        System.out.println(t.search("ca"));      // false
        System.out.println(t.startsWith("ca"));  // true
        System.out.println(t.startsWith("cow")); // false
        System.out.println(t.delete("cart") + " " + t.search("cart") + " " + t.search("car")); // true false true
    }
}
`,
      cpp: `
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Trie {
    struct Node {
        Node* next[26] = {};   // lowercase letters only
        bool isEnd = false;
    };
    Node* root = new Node();

    void insert(const string& word) {
        Node* node = root;
        for (char c : word) {
            int i = c - 'a';
            if (!node->next[i]) node->next[i] = new Node();
            node = node->next[i];
        }
        node->isEnd = true;
    }

    Node* walk(const string& s) const {
        Node* node = root;
        for (char c : s) {
            node = node->next[c - 'a'];
            if (!node) return nullptr;
        }
        return node;
    }

    bool search(const string& w) const { Node* n = walk(w); return n && n->isEnd; }
    bool startsWith(const string& p) const { return walk(p) != nullptr; }

    bool erase(const string& w) {
        vector<Node*> path{root};                       // path[k] = node for w[0..k)
        for (char c : w) {
            Node* nx = path.back()->next[c - 'a'];
            if (!nx) return false;
            path.push_back(nx);
        }
        if (!path.back()->isEnd) return false;
        path.back()->isEnd = false;
        for (int k = (int)w.size(); k >= 1; k--) {      // prune upward
            Node* n = path[k];
            bool kids = false;
            for (Node* c : n->next) if (c) kids = true;
            if (kids || n->isEnd) break;
            path[k - 1]->next[w[k - 1] - 'a'] = nullptr;
            delete n;
        }
        return true;
    }
    // (memory is never freed here; add a destructor for production code)
};

int main() {
    Trie t;
    for (string w : {"cat", "car", "cart", "dog"}) t.insert(w);
    cout << t.search("car") << t.search("ca") << t.startsWith("ca") << t.startsWith("cow") << "\\n"; // 1010
    cout << t.erase("cart") << t.search("cart") << t.search("car") << "\\n"; // 101
}
`,
    },

    complexity: [
      { label: 'insert', time: 'O(L)', space: 'O(L)', note: 'at most L new nodes' },
      { label: 'search / startsWith', time: 'O(L)', space: 'O(1)', note: 'L = length of the query, not the number of words' },
      { label: 'delete', time: 'O(L)', space: 'O(L)', note: 'recursion depth L (or O(1) with an explicit path)' },
      { label: 'list words with prefix', time: 'O(L + S)', space: 'O(S)', note: 'S = size of the subtree below the prefix' },
    ],
    complexityNote: '<p>Total space is O(N&middot;&Sigma;) for N nodes and alphabet size &Sigma; with array children, or O(N) pointers with hash-map children. In the worst case (no shared prefixes) N equals the total number of letters inserted.</p>',

    viz: [
      {
        title: 'Trie Playground',
        legend: { current: 'where we are now', visited: 'shared node, reused', swap: 'new node, or end mark removed', found: 'word found / end marked', error: 'path missing or not a word', done: 'a stored word ends here' },
        mode: 'ds',
        inputs: [{ name: 'words', label: 'Initial words (comma separated)', type: 'text', default: 'cat, car, cart, dog' }],
        init: ({ words }) => {
          const st = { nodes: [{ ch: '', kids: {}, end: false }] };
          String(words).split(/[\s,]+/).filter(Boolean).slice(0, 8).forEach((w) => {
            w = trieClean(w);
            let cur = 0;
            for (const ch of w) {
              if (st.nodes[cur].kids[ch] === undefined) { st.nodes.push({ ch, kids: {}, end: false }); st.nodes[cur].kids[ch] = st.nodes.length - 1; }
              cur = st.nodes[cur].kids[ch];
            }
            if (w) st.nodes[cur].end = true;
          });
          return st;
        },
        render: (s) => ({ msg: 'Trie: green nodes mark the end of a stored word.', views: [trieView(s, {})] }),
        ops: [
          {
            label: 'Insert', arg: { type: 'string', default: 'cap', label: 'word' },
            run: function* (s, w) {
              w = trieClean(w);
              if (!w) { yield { line: 1, msg: 'Type a word of letters/digits (max 8 characters).', views: [trieView(s, {})] }; return; }
              let cur = 0;
              yield { line: 2, msg: `insert("${w}"): start at the top (root).`, vars: { word: w }, views: [trieView(s, { 0: 'current' })] };
              for (let i = 0; i < w.length; i++) {
                const ch = w[i];
                yield { line: 3, msg: `Next character '${ch}'.`, vars: { word: w, i, ch }, views: [trieView(s, { [cur]: 'current' })] };
                if (s.nodes[cur].kids[ch] === undefined) {
                  if (s.nodes.length >= 40) throw new Error('Playground limit: 40 nodes.');
                  s.nodes.push({ ch, kids: {}, end: false });
                  s.nodes[cur].kids[ch] = s.nodes.length - 1;
                  cur = s.nodes.length - 1;
                  yield { line: 4, msg: `No '${ch}' branch yet, so make a new node.`, vars: { word: w, i, ch }, views: [trieView(s, { [cur]: 'swap' })] };
                } else {
                  cur = s.nodes[cur].kids[ch];
                  yield { line: 5, msg: `'${ch}' branch already exists (shared start), step into it.`, vars: { word: w, i, ch }, views: [trieView(s, { [cur]: 'visited' })] };
                }
              }
              const was = s.nodes[cur].end;
              s.nodes[cur].end = true;
              yield { line: 6, msg: was ? `"${w}" was already stored.` : `Mark this node: "${w}" ends here.`, vars: { word: w }, views: [trieView(s, { [cur]: 'found' })] };
            },
          },
          {
            label: 'Search', arg: { type: 'string', default: 'car', label: 'word' },
            run: function* (s, w) {
              w = trieClean(w);
              let cur = 0;
              yield { line: 13, msg: `search("${w}"): follow the letters, then check the word-end mark.`, vars: { word: w }, views: [trieView(s, { 0: 'current' })] };
              for (let i = 0; i < w.length; i++) {
                const nx = s.nodes[cur].kids[w[i]];
                if (nx === undefined) { yield { line: 10, msg: `No '${w[i]}' branch, so "${w}" is not stored.`, vars: { word: w, i }, views: [trieView(s, { [cur]: 'error' })] }; return; }
                cur = nx;
                yield { line: 11, msg: `Follow '${w[i]}'.`, vars: { word: w, i }, views: [trieView(s, { [cur]: 'visited' })] };
              }
              const ok = s.nodes[cur].end;
              yield { line: 13, msg: ok ? `End mark is on: <b>"${w}" found</b>.` : `Path exists but no end mark: "${w}" is only a start of other words, <b>not a word</b>.`, vars: { word: w, isEnd: ok }, views: [trieView(s, { [cur]: ok ? 'found' : 'error' })] };
            },
          },
          {
            label: 'Starts with', arg: { type: 'string', default: 'ca', label: 'prefix' },
            run: function* (s, p) {
              p = trieClean(p);
              let cur = 0;
              yield { line: 14, msg: `startsWith("${p}"): just follow the letters.`, vars: { prefix: p }, views: [trieView(s, { 0: 'current' })] };
              for (let i = 0; i < p.length; i++) {
                const nx = s.nodes[cur].kids[p[i]];
                if (nx === undefined) { yield { line: 10, msg: `No '${p[i]}' branch, so no word starts with "${p}".`, vars: { prefix: p, i }, views: [trieView(s, { [cur]: 'error' })] }; return; }
                cur = nx;
                yield { line: 11, msg: `Follow '${p[i]}'.`, vars: { prefix: p, i }, views: [trieView(s, { [cur]: 'visited' })] };
              }
              const words = [];
              const dfs = (id, acc) => { if (s.nodes[id].end) words.push(acc); Object.keys(s.nodes[id].kids).sort().forEach((c) => dfs(s.nodes[id].kids[c], acc + c)); };
              dfs(cur, p);
              yield { line: 14, msg: `Path exists: <b>true</b>. Words below it: ${words.length ? words.join(', ') : '(none)'}.`, vars: { prefix: p }, views: [trieView(s, { [cur]: 'found' })] };
            },
          },
          {
            label: 'Delete', arg: { type: 'string', default: 'cart', label: 'word' },
            run: function* (s, w) {
              w = trieClean(w);
              let cur = 0;
              const path = [0];
              yield { line: 15, msg: `delete("${w}"): first find its node.`, vars: { word: w }, views: [trieView(s, { 0: 'current' })] };
              for (let i = 0; i < w.length; i++) {
                const nx = s.nodes[cur].kids[w[i]];
                if (nx === undefined) { yield { line: 16, msg: `No path for "${w}", nothing to delete.`, views: [trieView(s, { [cur]: 'error' })] }; return; }
                cur = nx; path.push(cur);
              }
              if (!s.nodes[cur].end) { yield { line: 16, msg: `"${w}" is only a prefix, not a stored word. Nothing to delete.`, views: [trieView(s, { [cur]: 'error' })] }; return; }
              s.nodes[cur].end = false;
              yield { line: 17, msg: 'Remove the word-end mark on the last node.', views: [trieView(s, { [cur]: 'swap' })] };
              for (let k = path.length - 1; k >= 1; k--) {
                const id = path[k];
                if (Object.keys(s.nodes[id].kids).length === 0 && !s.nodes[id].end) {
                  const parent = path[k - 1];
                  delete s.nodes[parent].kids[s.nodes[id].ch];
                  yield { line: 18, msg: `Node '${s.nodes[id].ch}' is now useless (no children, no end mark): remove it.`, views: [trieView(s, { [parent]: 'current' })] };
                } else {
                  yield { line: 18, msg: `Node '${s.nodes[id].ch}' is still needed by another word. Stop here.`, views: [trieView(s, { [id]: 'found' })] };
                  break;
                }
              }
            },
          },
        ],
      },
    ],

    quiz: [
      { q: 'After inserting only <code>"apple"</code>, what do <code>search("app")</code> and <code>startsWith("app")</code> return?', options: ['true, true', 'false, true', 'true, false', 'false, false'], answer: 1, explain: 'The nodes for a-p-p exist, so startsWith is true. But no word ends at the second p (isEnd is false), so search is false.' },
      { q: 'A trie stores n words. What is the time to check whether one query word of length L is stored?', options: ['O(L)', 'O(n)', 'O(n&middot;L)', 'O(log n)'], answer: 0, explain: 'We follow one child per character: L steps, independent of n.' },
      { q: 'Insert <code>"to"</code>, <code>"tea"</code>, <code>"ten"</code>, <code>"in"</code> into an empty trie. How many nodes exist, not counting the root?', options: ['8', '9', '10', '7'], answer: 3, explain: 'Nodes: t, to, te, tea, ten, i, in = 7. The words share the t node (and "tea"/"ten" share te).' },
      { q: 'Which task is a trie especially good at compared with a hash set?', options: ['Exact membership of one word', 'Listing all words that start with a given prefix', 'Counting total words', 'Sorting numbers'], answer: 1, explain: 'A trie reaches the prefix node in O(L) and the matching words all lie in its subtree; a hash set must scan everything.' },
      { q: 'What is the purpose of the <code>isEnd</code> flag?', options: ['It stores the word length', 'It marks leaf nodes only', 'It distinguishes a stored word from a mere prefix of another word', 'It speeds up insertion'], answer: 2, explain: 'Nodes exist for every prefix; only the isEnd flag says a word finishes there.' },
      { q: 'When deleting <code>"car"</code> from a trie that also holds <code>"cart"</code>, what should happen?', options: ['Remove the c, a, r nodes', 'Clear isEnd on r; keep all nodes', 'Remove only the t node', 'Delete the whole trie'], answer: 1, explain: 'The r node still has the child t (needed for "cart"), so it must stay; only its end flag is cleared.' },
      { q: 'A trie with array children of size 26 holds N nodes. Memory is about…', options: ['O(N)', 'O(N²)', 'O(26&middot;N): linear in N but with a large constant', 'O(log N)'], answer: 2, explain: 'Each node reserves 26 slots whether used or not, so the space is linear in N but heavy; a map per node saves memory when sparse.' },
      { q: 'Which problem is best solved with a <i>binary</i> trie?', options: ['Longest common prefix of strings', 'Word break', 'Valid anagram', 'Maximum XOR of two numbers in an array'], answer: 3, explain: 'Insert each number bit by bit (high to low); for each number greedily follow the opposite bit when available to maximise the XOR.' },
    ],

    problems: [
      { title: 'Implement Trie (Prefix Tree)', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/', difficulty: 'Medium', note: 'Exactly the insert/search/startsWith above.' },
      { title: 'Longest Common Prefix', url: 'https://leetcode.com/problems/longest-common-prefix/', difficulty: 'Easy', note: 'Trie works, but scanning column by column is simpler; know both.' },
      { title: 'Replace Words', url: 'https://leetcode.com/problems/replace-words/', difficulty: 'Medium', note: 'Walk each word through a trie of roots; stop at the first isEnd.' },
      { title: 'Design Add and Search Words Data Structure', url: 'https://leetcode.com/problems/design-add-and-search-words-data-structure/', difficulty: 'Medium', note: "On '.' recurse into every child." },
      { title: 'Map Sum Pairs', url: 'https://leetcode.com/problems/map-sum-pairs/', difficulty: 'Medium', note: 'Store a value at the end node; sum the subtree for a prefix.' },
      { title: 'Maximum XOR of Two Numbers in an Array', url: 'https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/', difficulty: 'Medium', note: 'Binary trie, greedy opposite bit.' },
      { title: 'Word Search II', url: 'https://leetcode.com/problems/word-search-ii/', difficulty: 'Hard', note: 'Trie of words + board DFS; prune dead branches.' },
    ],
  });

  // ===================================================================== UNION-FIND
  DSA.topic({
    id: 'union-find',
    title: 'Union-Find (Disjoint Set Union)',
    level: 'intermediate',
    minutes: 45,
    summary: 'Maintain a partition of elements into groups with near-constant-time find(x) and union(a, b), using a forest, union by size and path compression.',
    tags: ['union-find', 'DSU', 'disjoint set', 'connectivity', 'Kruskal'],
    prereqs: ['arrays-basics', 'recursion'],

    glance: {
      idea: 'Track which items belong to the same group. Each group is a tree whose <b>root</b> is its label; <code>find</code> climbs to the root and <code>union</code> hangs one root under another.',
      analogy: 'friend circles: two people are in one circle if they point to the same circle leader.',
      steps: [
        'Start: every item is its own parent (<code>parent[i] = i</code>) with size 1.',
        '<code>find(x)</code>: follow parents up to the root; on the way back, point every node straight at the root (path compression).',
        '<code>union(a, b)</code>: find both roots. If equal, stop (already together).',
        'Otherwise hang the <b>smaller</b> tree under the larger one and add the sizes.',
      ],
      when: [
        '"Are x and y connected?" while connections are only <b>added</b>, never removed.',
        'Count components, or detect a cycle in an undirected graph (union of two already-joined nodes).',
        'Kruskal\'s minimum spanning tree, accounts merge, equations like a==b.',
      ],
      gotchas: [
        'Union the <b>roots</b>, never the raw nodes, or you orphan a subtree.',
        'Same root before union means "this edge closes a cycle".',
        'Only the sizes at roots are valid; non-root sizes are stale.',
        'No splitting groups. If edges are removed, think offline or reverse time.',
      ],
    },
    story: [
      { title: 'Who is in my group?', html: `<p class="big">Merge groups, then ask "same group?"</p><p>Think of friend circles. Facts arrive like "Ann and Bo are friends". You must quickly answer "are Ann and Cy in the same circle?"</p>` },
      { title: 'Every group has a leader', html: `<p>Give each item a <b>parent</b>. A leader (the <dfn title="the top item of a group; it is its own parent">root</dfn>) is its own parent.</p><div class="eg">parent = [0, 0, 2, 2]   (index = item)
group {0,1} leader 0
group {2,3} leader 2</div><p>Same leader = same group.</p>` },
      { title: 'find: climb to the leader', html: `<p><code>find(x)</code> follows parents until it reaches a leader.</p><div class="eg">find(1): 1 → 0 (own parent) → leader 0</div>` },
      { title: 'union: join two groups', html: `<p>To merge, find both leaders and hang one under the other.</p><div class="eg">union(1, 3): leaders 0 and 2
parent[2] = 0
parent = [0, 0, 0, 2]</div><p>If both leaders are equal, they were already together: do nothing.</p>` },
      { title: 'Two speed tricks', html: `<ul><li><b>Smaller under larger</b>: hang the smaller group under the bigger one, so trees stay short.</li><li><b>Path compression</b>: after a <code>find</code>, point every item on the path straight at the leader.</li></ul><div class="eg">parent = [0, 0, 0, 2]
find(3): 3 → 2 → 0, then parent[3] = 0
next find(3): 3 → 0   (one hop)</div><p>Together, each step is almost instant.</p>` },
      { title: 'Spot it, then play', html: `<p>"Connected?", "group", "merge", "redundant edge": think union-find.</p><p>Press <b>Play</b> on the playground and watch trees merge, and paths flatten.</p>` },
    ],

    lesson: [
      {
        h: 'The problem: dynamic connectivity',
        html: `<p>You have n elements and a stream of facts "a and b belong to the same group". You must answer "are x and y in the same group?" at any time. Examples: friend circles, which cities are connected by the roads built so far, which pixels belong to one island, which accounts belong to the same person.</p>
        <p>A BFS/DFS answers one query in O(n + m), far too slow if the graph keeps changing. A <b>Disjoint Set Union</b> (DSU, "union-find") stores the groups so that both operations run in <b>almost O(1)</b>:</p>
        <ul><li><code>find(x)</code>: return the <i>representative</i> (root) of x's group. Two elements are together if and only if their representatives are equal.</li>
        <li><code>union(a, b)</code>: merge the groups of a and b.</li></ul>
        <p>Groups only ever <i>merge</i>; DSU does not support splitting a group (that needs rollback tricks or offline processing).</p>`,
      },
      {
        h: 'The forest representation',
        html: `<p>Keep an array <code>parent[]</code>. Initially every element is its own group: <code>parent[i] = i</code>. Each group is a tree whose <b>root</b> satisfies <code>parent[r] = r</code>; the root is the representative.</p>
        <ul><li><code>find(x)</code>: climb <code>parent</code> pointers until you reach a root.</li>
        <li><code>union(a, b)</code>: find both roots ra, rb; if they differ, hang one root under the other: <code>parent[rb] = ra</code>.</li></ul>
        <p>Trace on 6 elements (0..5): <code>union(0,1)</code> &rarr; parent = [0,0,2,3,4,5]. <code>union(2,3)</code> &rarr; [0,0,2,2,4,5]. <code>union(1,3)</code>: find(1)=0, find(3)=2, different, so <code>parent[2]=0</code> &rarr; [0,0,0,2,4,5]. Now find(3) climbs 3&rarr;2&rarr;0. Groups: {0,1,2,3}, {4}, {5} (3 components).</p>
        <div class="callout warn"><b>Always union the roots</b>, never the raw elements. Writing <code>parent[b] = a</code> would detach b from its own group and orphan everything under it.</div>`,
      },
      {
        h: 'Why naive DSU is slow, and the two fixes',
        html: `<p>If you link roots carelessly (say, always hanging the root of a under the root of b), the unions 0-1, then 1-2, then 2-3, ... build a chain 0&rarr;1&rarr;2&rarr;... of length n and each <code>find</code> costs O(n). Two small tricks fix this.</p>
        <h4>1. Union by size (or by rank)</h4>
        <p>Keep <code>size[root]</code>. When merging, attach the <b>smaller</b> tree under the larger one. A node's depth only grows when its whole tree is hung under a root whose tree is at least as big, so the size of the tree containing it at least doubles. Sizes cannot exceed n, hence depth &le; log<sub>2</sub> n. Find is O(log n) with this alone.</p>
        <h4>2. Path compression</h4>
        <p>During <code>find(x)</code> every node on the path from x to the root is re-pointed <i>directly at the root</i>: <code>parent[x] = find(parent[x])</code>. The first lookup pays, later ones are one hop. Compression does not need sizes to be exact; sizes are only used at roots.</p>
        <p>Together they give amortised <b>O(&alpha;(n))</b> per operation, where &alpha; is the inverse Ackermann function: below 5 for any n that fits in the universe. Treat it as constant. With path compression only (no union by size) it is still O(log n) amortised, a good fallback in contests.</p>`,
      },
      {
        h: 'Correctness (invariants)',
        html: `<ul><li><b>Roots are unique per group</b>: following parent pointers never cycles because union only ever makes a root point to a different root, and compression points a node at the root of its own tree. Therefore every node reaches exactly one root.</li>
        <li><b>find(x) = find(y) iff same group</b>: union merges exactly the two groups of a and b, and nothing else changes membership.</li>
        <li><b>Component count</b>: starts at n and decreases by one for every <i>successful</i> union (roots were different). This is a free "number of connected components" counter.</li>
        <li><b>Path compression preserves groups</b>: it changes a node's parent to an ancestor, which is still in the same tree.</li></ul>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>Union of already-connected nodes</b>: <code>find</code> returns the same root &rarr; do nothing. In graph problems this event means "this edge closes a cycle". Return a boolean from <code>union</code>.</li>
        <li><b>Union by size bookkeeping</b>: update <code>size[newRoot] += size[oldRoot]</code> after attaching; sizes of non-roots are stale and never read.</li>
        <li><b>Recursion depth</b>: recursive <code>find</code> on a degenerate tree could overflow the stack in Python/Java without union by size. With union by size the depth is log n, so recursion is safe.</li>
        <li><b>Indexing</b>: map names, coordinates or strings to ids 0..n-1 first. For a grid cell (r, c) use <code>r * cols + c</code>.</li>
        <li><b>Extra sentinel nodes</b>: some problems (e.g., "connect to the border") add a virtual node n and union boundary cells with it.</li></ul>`,
      },
      {
        h: 'Variants and where DSU appears',
        html: `<ul><li><b>Kruskal's MST</b>: sort edges by weight and add an edge if its endpoints are in different groups.</li>
        <li><b>Cycle detection in an undirected graph</b> and "redundant connection": the first edge whose endpoints already share a root.</li>
        <li><b>Counting components / islands</b>, including <i>online</i> versions where land is added over time (Number of Islands II).</li>
        <li><b>Equivalence classes</b>: accounts merge, similar strings, equations like <code>a==b</code> / <code>b!=c</code> (satisfiability of equations).</li>
        <li><b>Weighted DSU</b>: store a value relative to the parent (ratios, parity, offsets) to answer division queries or detect bipartiteness.</li>
        <li><b>Rollback DSU</b>: union by size without path compression plus a history stack lets you undo unions; used for offline dynamic connectivity.</li></ul>
        <p><b>How to recognise it:</b> "connected", "group", "merge", "same component", "minimum spanning", and the graph only <i>gains</i> edges. If edges are also deleted, think offline processing or reverse time (add edges backwards).</p>`,
      },
    ],
    takeaways: [
      'DSU keeps a forest in <code>parent[]</code>; a root is its own parent and is the group representative.',
      'find climbs to the root; union links two <b>roots</b>. Same root &rArr; same group.',
      'Union by size gives depth &le; log n; path compression flattens trees. Together: amortised O(&alpha;(n)) per op.',
      'A union of two nodes already in the same group signals a cycle in an undirected graph.',
      'Components = n minus the number of successful unions.',
    ],

    pseudocode: [
      'makeSet(x):  parent[x] ← x;  size[x] ← 1',
      'find(x):',
      '  if parent[x] ≠ x:',
      '    parent[x] ← find(parent[x])     // path compression',
      '  return parent[x]',
      'union(a, b):',
      '  ra ← find(a);  rb ← find(b)',
      '  if ra = rb: return false          // same group (cycle!)',
      '  if size[ra] < size[rb]: swap(ra, rb)',
      '  parent[rb] ← ra;  size[ra] += size[rb]   // smaller under larger',
      '  return true',
    ],

    code: {
      python: `
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n
        self.components = n

    def find(self, x):
        # iterative find with path compression (no recursion limit issues)
        root = x
        while self.parent[root] != root:
            root = self.parent[root]
        while self.parent[x] != root:          # second pass: compress
            self.parent[x], x = root, self.parent[x]
        return root

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False                        # already connected
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra                    # smaller tree under larger
        self.size[ra] += self.size[rb]
        self.components -= 1
        return True

    def connected(self, a, b):
        return self.find(a) == self.find(b)

d = DSU(6)
assert d.union(0, 1) and d.union(2, 3) and d.union(1, 3)
assert d.connected(0, 3) and not d.connected(0, 4)
assert not d.union(0, 2)          # already together: would close a cycle
assert d.components == 3          # {0,1,2,3}, {4}, {5}
print("dsu ok")
`,
      java: `
public class DSU {
    private final int[] parent, size;
    private int components;

    public DSU(int n) {
        parent = new int[n];
        size = new int[n];
        components = n;
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }

    public int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];   // path halving: a cheap form of compression
            x = parent[x];
        }
        return x;
    }

    public boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra;
        size[ra] += size[rb];
        components--;
        return true;
    }

    public boolean connected(int a, int b) { return find(a) == find(b); }
    public int count() { return components; }

    public static void main(String[] args) {
        DSU d = new DSU(6);
        d.union(0, 1); d.union(2, 3); d.union(1, 3);
        System.out.println(d.connected(0, 3));  // true
        System.out.println(d.connected(0, 4));  // false
        System.out.println(d.count());          // 3
    }
}
`,
      cpp: `
#include <iostream>
#include <numeric>
#include <vector>
using namespace std;

struct DSU {
    vector<int> parent, sz;
    int components;
    DSU(int n) : parent(n), sz(n, 1), components(n) {
        iota(parent.begin(), parent.end(), 0);
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];   // path halving
            x = parent[x];
        }
        return x;
    }
    bool unite(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (sz[ra] < sz[rb]) swap(ra, rb);
        parent[rb] = ra;
        sz[ra] += sz[rb];
        components--;
        return true;
    }
    bool connected(int a, int b) { return find(a) == find(b); }
};

int main() {
    DSU d(6);
    d.unite(0, 1); d.unite(2, 3); d.unite(1, 3);
    cout << d.connected(0, 3) << d.connected(0, 4) << " " << d.components << "\\n"; // 10 3
}
`,
    },

    complexity: [
      { label: 'find / union (naive)', time: 'O(n)', space: 'O(n)', note: 'chains can degenerate to a list' },
      { label: 'union by size only', time: 'O(log n)', space: 'O(n)', note: 'depth ≤ log₂ n' },
      { label: 'size + path compression', time: 'O(α(n)) amortised', space: 'O(n)', note: 'effectively constant' },
      { label: 'm operations on n elements', time: 'O(m·α(n))', space: 'O(n)' },
    ],
    complexityNote: '<p>&alpha;(n) is the inverse Ackermann function; &alpha;(n) &le; 4 for any n you could ever store (it only reaches 5 beyond a tower of exponentials far larger than the number of atoms in the universe). Memory is two integer arrays of length n.</p>',

    viz: [
      {
        title: 'DSU Playground',
        legend: { current: 'item being looked at', found: 'root (group leader)', swap: 'being re-pointed or attached', visited: 'just attached', error: 'same group (or not together)' },
        mode: 'ds',
        inputs: [{ name: 'n', label: 'Number of elements (2-10)', type: 'number', default: '8' }],
        init: ({ n }) => ufNew(Math.max(2, Math.min(10, Math.round(n) || 8))),
        render: (s) => ({ msg: `${s.comps} group(s). Each tree is one group; its top node is the leader.`, vars: { components: s.comps }, views: ufViews(s, {}) }),
        ops: [
          {
            label: 'Union', arg: { type: 'string', default: '0 1', label: 'a b' },
            run: function* (s, arg) {
              const [a, b] = ufPair(s, arg);
              yield { line: 6, msg: `union(${a}, ${b}): first find each group's leader.`, vars: { a, b }, views: ufViews(s, { [a]: 'current', [b]: 'current' }) };
              const ra = yield* ufFind(s, a);
              const rb = yield* ufFind(s, b);
              yield { line: 7, msg: `Leaders: ${a} has ${ra}, ${b} has ${rb}.`, vars: { a, b, ra, rb }, views: ufViews(s, { [ra]: 'found', [rb]: 'found' }) };
              if (ra === rb) { yield { line: 8, msg: `Same leader, so ${a} and ${b} are already together. No change.`, vars: { ra, rb }, views: ufViews(s, { [ra]: 'error' }) }; return; }
              let big = ra, small = rb;
              if (s.sz[ra] < s.sz[rb]) { big = rb; small = ra; }
              yield { line: 9, msg: `Sizes: ${s.sz[ra]} and ${s.sz[rb]}. Hang the smaller group (${small}) under the bigger one (${big}).`, vars: { big, small }, views: ufViews(s, { [big]: 'found', [small]: 'swap' }) };
              s.p[small] = big; s.sz[big] += s.sz[small]; s.comps--;
              yield { line: 10, msg: `Joined. New group size ${s.sz[big]}. Groups left: ${s.comps}.`, vars: { components: s.comps }, views: ufViews(s, { [big]: 'found', [small]: 'visited' }) };
            },
          },
          {
            label: 'Find', arg: { type: 'string', default: '3', label: 'x' },
            run: function* (s, arg) {
              const [x] = ufPair(s, arg);
              yield { line: 2, msg: `find(${x}): climb up to the leader.`, vars: { x }, views: ufViews(s, { [x]: 'current' }) };
              const r = yield* ufFind(s, x);
              yield { line: 5, msg: `The leader of ${x} is <b>${r}</b>.`, vars: { x, root: r }, views: ufViews(s, { [r]: 'found' }) };
            },
          },
          {
            label: 'Connected?', arg: { type: 'string', default: '0 3', label: 'a b' },
            run: function* (s, arg) {
              const [a, b] = ufPair(s, arg);
              yield { line: 7, msg: `Are ${a} and ${b} together? Compare their leaders.`, vars: { a, b }, views: ufViews(s, { [a]: 'current', [b]: 'current' }) };
              const ra = yield* ufFind(s, a);
              const rb = yield* ufFind(s, b);
              yield { line: 8, msg: ra === rb ? `Both leaders are ${ra}: <b>together</b>.` : `Leaders ${ra} and ${rb} differ: <b>not together</b>.`, vars: { ra, rb }, views: ufViews(s, { [ra]: ra === rb ? 'found' : 'error', [rb]: ra === rb ? 'found' : 'error' }) };
            },
          },
        ],
      },
      {
        title: 'Cycle detection / components',
        legend: { current: 'ends of this edge', found: 'root (group leader)', swap: 'being re-pointed', visited: 'just attached', error: 'edge closes a cycle' },
        inputs: [{ name: 'edges', label: 'Edges (A-B, C-D, ...)', type: 'edges', default: 'A-B, C-D, B-C, E-F, A-D, F-G' }],
        presets: [
          { label: 'Tree (no cycle)', values: { edges: 'A-B, B-C, C-D, E-F' } },
          { label: 'Chain then shortcut', values: { edges: 'A-B, B-C, C-D, D-E, A-E' } },
        ],
        random: () => {
          const L = 'ABCDEFGH'.split(''); const k = util.randInt(5, 8); const e = [];
          for (let i = 0; i < k; i++) { const a = util.randInt(0, 7); let b = util.randInt(0, 7); if (a === b) b = (b + 1) % 8; e.push(L[a] + '-' + L[b]); }
          return { edges: e.join(', ') };
        },
        run: function* ({ edges }) {
          if (edges.length < 1 || edges.length > 14) throw new Error('Use 1 to 14 edges.');
          const names = [...new Set(edges.flatMap((e) => [e.from, e.to]))].sort();
          if (names.length > 10) throw new Error('At most 10 distinct nodes.');
          const id = Object.fromEntries(names.map((nm, i) => [nm, i]));
          const s = ufNew(names.length); s.names = names;
          const cyc = [];
          yield { line: 1, msg: `${names.length} nodes (${names.join(', ')}), each alone. Now add the ${edges.length} edges one by one.`, vars: { components: s.comps }, views: ufViews(s, {}) };
          for (const e of edges) {
            const a = id[e.from], b = id[e.to];
            yield { line: 6, msg: `Edge ${e.from}-${e.to}: join ${names[a]} and ${names[b]}.`, vars: { edge: e.from + '-' + e.to, components: s.comps }, views: ufViews(s, { [a]: 'current', [b]: 'current' }) };
            const ra = yield* ufFind(s, a);
            const rb = yield* ufFind(s, b);
            if (ra === rb) {
              cyc.push(e.from + '-' + e.to);
              yield { line: 8, msg: `Already together (leader ${names[ra]}): edge ${e.from}-${e.to} <b>makes a cycle</b>.`, vars: { cycleEdges: cyc.join(' ') }, views: ufViews(s, { [ra]: 'error' }) };
            } else {
              let big = ra, small = rb;
              if (s.sz[ra] < s.sz[rb]) { big = rb; small = ra; }
              s.p[small] = big; s.sz[big] += s.sz[small]; s.comps--;
              yield { line: 10, msg: `Different groups: hang ${names[small]} under ${names[big]}. Groups: ${s.comps}.`, vars: { components: s.comps }, views: ufViews(s, { [big]: 'found', [small]: 'visited' }) };
            }
          }
          yield { line: 11, msg: `Done. <b>${s.comps}</b> group(s). Cycle edges: ${cyc.length ? cyc.join(', ') : 'none'}.`, vars: { components: s.comps }, views: ufViews(s, {}) };
        },
      },
    ],

    quiz: [
      { q: 'Without union by size or path compression, what is the worst-case cost of one <code>find</code>?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 2, explain: 'Repeatedly attaching root under root can build a chain of n nodes; find must walk the whole chain.' },
      { q: 'With union by size and path compression, the amortised cost per operation is…', options: ['O(&alpha;(n)), practically constant', 'O(log n)', 'O(sqrt n)', 'O(n)'], answer: 0, explain: 'This is the Tarjan result: inverse-Ackermann, at most 4 for any realistic n.' },
      { q: 'n = 6 elements 0..5. After union(0,1), union(2,3), union(1,3), union(0,2), how many components remain?', options: ['1', '2', '3', '4'], answer: 2, explain: 'The first three unions merge distinct groups (6 &rarr; 3 components). union(0,2) joins elements already together (roots equal) so nothing changes. Groups: {0,1,2,3}, {4}, {5} = 3.' },
      { q: 'Why must <code>union(a, b)</code> link the <i>roots</i> of a and b rather than a and b themselves?', options: ['It is faster', 'Linking arbitrary nodes can detach a node from its own group and orphan its subtree', 'Roots are always smaller', 'The array would overflow'], answer: 1, explain: 'Setting parent[b] = a for a non-root b moves b out of its old tree, splitting the old group, which is wrong.' },
      { q: 'You add edges to an undirected graph one by one. When does an edge (u, v) close a cycle?', options: ['When u and v have different roots', 'When find(u) == find(v) before the union', 'When size[u] &gt; size[v]', 'When u &lt; v'], answer: 1, explain: 'Equal roots means u and v are already connected by a path, so the new edge makes a second path = cycle.' },
      { q: 'With union by size, what bounds the height of any tree?', options: ['log<sub>2</sub> n', 'n / 2', 'sqrt(n)', 'The number of unions'], answer: 0, explain: 'A node gets deeper only when its tree is attached under a tree at least as large, so its tree size at least doubles each time; sizes cap at n.' },
      { q: 'Which problem is NOT a good fit for plain DSU?', options: ['Counting connected components while edges are added', 'Kruskal minimum spanning tree', 'Shortest path in a weighted graph', 'Detecting a redundant edge'], answer: 2, explain: 'DSU only tracks connectivity, not distances. Shortest paths need BFS/Dijkstra/Bellman-Ford.' },
      { q: 'Kruskal sorts edges by weight and accepts an edge only if…', options: ['its endpoints are in the same DSU group', 'it is the heaviest edge', 'both endpoints have degree 1', 'its endpoints are in different DSU groups'], answer: 3, explain: 'Accepting only edges that join two groups never creates a cycle; the cheapest such edges form the MST.' },
    ],

    problems: [
      { title: 'Find if Path Exists in Graph', url: 'https://leetcode.com/problems/find-if-path-exists-in-graph/', difficulty: 'Easy', note: 'Union all edges, then compare roots.' },
      { title: 'Number of Provinces', url: 'https://leetcode.com/problems/number-of-provinces/', difficulty: 'Medium', note: 'Components = n minus successful unions.' },
      { title: 'Redundant Connection', url: 'https://leetcode.com/problems/redundant-connection/', difficulty: 'Medium', note: 'The first edge whose endpoints share a root.' },
      { title: 'Satisfiability of Equality Equations', url: 'https://leetcode.com/problems/satisfiability-of-equality-equations/', difficulty: 'Medium', note: 'Union all == first, then check each !=.' },
      { title: 'Accounts Merge', url: 'https://leetcode.com/problems/accounts-merge/', difficulty: 'Medium', note: 'Union account ids that share an email.' },
      { title: 'Min Cost to Connect All Points', url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/', difficulty: 'Medium', note: 'Kruskal with DSU over all pair edges.' },
      { title: 'Number of Islands II', url: 'https://leetcode.com/problems/number-of-islands-ii/', difficulty: 'Hard', note: 'Premium. Online DSU on grid cells r*cols+c.' },
    ],
  });

  // ===================================================================== SEGMENT TREE
  const segBuild = (s, node, l, r) => {
    if (l === r) { s.t[node] = s.a[l]; return; }
    const m = (l + r) >> 1;
    segBuild(s, 2 * node, l, m); segBuild(s, 2 * node + 1, m + 1, r);
    s.t[node] = s.t[2 * node] + s.t[2 * node + 1];
  };
  const segNew = (a) => { const s = { a: a.slice(), t: Array(4 * a.length + 4).fill(0) }; segBuild(s, 1, 0, a.length - 1); return s; };
  function segViews(s, st, q) {
    const n = s.a.length;
    const build = (node, l, r) => {
      const o = { id: 'g' + node, label: String(s.t[node]) };
      if (l < r) { const m = (l + r) >> 1; o.children = [build(2 * node, l, m), build(2 * node + 1, m + 1, r)]; }
      return o;
    };
    const notes = {};
    const walk = (node, l, r) => { notes['g' + node] = `[${l},${r}]`; if (l < r) { const m = (l + r) >> 1; walk(2 * node, l, m); walk(2 * node + 1, m + 1, r); } };
    walk(1, 0, n - 1);
    const states = {};
    Object.keys(st).forEach((k) => { states['g' + k] = st[k]; });
    const arr = { kind: 'array', label: 'Array A', items: s.a };
    if (q) arr.ranges = [{ from: q[0], to: q[1], state: 'current', label: 'query' }];
    return [{ kind: 'tree', label: 'Segment tree: node value = sum of its range [l,r]', root: build(1, 0, n - 1), states, notes }, arr];
  }
  const segPair = (s, arg) => {
    const nums = String(arg).match(/\d+/g) || [];
    const n = s.a.length;
    let l = (nums.length ? Number(nums[0]) : 0) % n, r = nums.length > 1 ? Number(nums[1]) % n : Math.min(n - 1, l + 2);
    if (l > r) [l, r] = [r, l];
    return [l, r];
  };

  DSA.topic({
    id: 'segment-tree',
    title: 'Segment Tree',
    level: 'advanced',
    minutes: 55,
    summary: 'A binary tree over array ranges that answers range sum/min/max queries and point updates in O(log n).',
    tags: ['segment tree', 'range query', 'divide and conquer', 'lazy propagation'],
    prereqs: ['recursion', 'prefix-sums'],

    glance: {
      idea: 'A tree where each node stores the answer (sum, min, max) for a <b>range</b> of the array, and its two children cover the left and right halves. Queries and updates touch only about log n nodes.',
      analogy: 'a tournament bracket: each match summarises its two sub-matches, so you never replay everything to know a result.',
      steps: [
        '<b>Build</b>: split the range in half recursively; a leaf holds one element; a parent = left + right.',
        '<b>Query [l, r]</b>: if a node is fully inside, return its value; if disjoint, return the identity (0 for sum); else ask both children and combine.',
        '<b>Update i</b>: walk root to leaf i, set the leaf, then recompute each ancestor on the way back.',
        'Use arrays of size <code>4n</code> with children at <code>2k</code> and <code>2k+1</code>.',
      ],
      when: [
        'Many range queries (sum, min, max, gcd) <b>and</b> many point updates on one array.',
        'Range add + range sum (add lazy propagation).',
        'Range min / max / gcd with updates (a Fenwick tree cannot do these).',
      ],
      gotchas: [
        'Array size too small: use <code>4n</code>, not <code>2n</code>.',
        'Off-by-one in the midpoint: left is <code>[l, m]</code>, right is <code>[m+1, r]</code>.',
        'The disjoint case must return the <b>identity</b> (0 for sum, infinity for min).',
        'Static array and many queries? A prefix sum or sparse table is simpler.',
      ],
    },
    story: [
      { title: 'Range questions, fast', html: `<p class="big">"Sum of A[2..5]?" ... a thousand times.</p><p>Adding up the range each time costs up to <b>n</b> steps. And if the array also <i>changes</i>, saved running totals (prefix sums) must be rebuilt. We want both to be quick.</p>` },
      { title: 'Cut the array in halves', html: `<p>Store the sum of the whole array, then of each half, then of each quarter... down to single items.</p><div class="eg">A = [2, 5, 1, 4]
          12
      7       5
    2   5   1   4</div><p>Each box answers a question about its own range.</p>` },
      { title: 'Answer a query', html: `<p>Sum of A[1..2] (counting from 0) = 5 + 1. At each box ask:</p><ul><li>fully inside the query? Use its number.</li><li>fully outside? Add 0.</li><li>partly? Ask both halves.</li></ul><div class="eg">[0,3] partly → ask halves
  [0,1] partly → A[0] outside: 0, A[1] inside: 5
  [2,3] partly → A[2] inside: 1, A[3] outside: 0
total = 5 + 1 = 6</div>` },
      { title: 'Change one value', html: `<p>Set A[2] = 10. Only the boxes containing index 2 are wrong: the leaf and its parents up to the top.</p><div class="eg">leaf holding 1 → 10
its parent 5 (=1+4) → 14 (=10+4)
root 12 (=7+5) → 21 (=7+14)</div><p>Fix them on the way back up: one box per level.</p>` },
      { title: 'The cost', html: `<p>The tree is about log n levels tall. Each query or update touches a few boxes per level.</p><div class="eg">n = 100,000  →  about 17 levels
query / update ≈ 17 to 70 steps</div>` },
      { title: 'Spot it, then play', html: `<p>Many range queries <i>and</i> updates? Use this. Press <b>Play</b>: green boxes were used, grey boxes were skipped.</p>` },
    ],

    lesson: [
      {
        h: 'The problem: range queries on a changing array',
        html: `<p>Given an array A of n numbers, you must answer many queries "what is the sum (or min, or max) of A[l..r]?" and also handle updates "set A[i] = v".</p>
        <table><tr><th>Approach</th><th>Query</th><th>Update</th></tr>
        <tr><td>Scan the range</td><td>O(n)</td><td>O(1)</td></tr>
        <tr><td>Prefix sums</td><td>O(1)</td><td>O(n) (rebuild)</td></tr>
        <tr><td><b>Segment tree</b></td><td><b>O(log n)</b></td><td><b>O(log n)</b></td></tr></table>
        <p>When both queries and updates are frequent (say 10<sup>5</sup> each) only the segment tree is fast enough: 10<sup>5</sup> &times; 17 operations instead of 10<sup>5</sup> &times; 10<sup>5</sup>.</p>`,
      },
      {
        h: 'Intuition: precomputed answers for halves',
        html: `<p>Split the array in half, then split each half, and so on until single elements. Build a binary tree where the <b>root</b> covers [0, n-1], each node covering [l, r] has a left child covering [l, m] and a right child covering [m+1, r] (m = (l+r)/2), and the <b>leaves</b> are single elements. Each node stores the answer for its range: for a sum tree, <code>tree[node] = tree[left] + tree[right]</code>.</p>
        <p>The tree has height &lceil;log<sub>2</sub> n&rceil; and exactly <code>2n - 1</code> nodes. Any range [ql, qr] can be written as a union of <b>O(log n)</b> disjoint node ranges (the "canonical decomposition"), so a query adds up only those nodes.</p>
        <p>Example, A = [2, 5, 1, 4]: leaves 2, 5, 1, 4; parents 7 = [0,1] and 5 = [2,3]; root 12. Query sum[1, 2] = A[1] + A[2]: the range [1,2] is not a node, so combine the leaves 5 and 1 = 6. Query [0, 1] is exactly one node: 7.</p>`,
      },
      {
        h: 'The three operations',
        html: `<h4>Build: O(n)</h4>
        <p>Recursively build both children, then combine. Every node is created once.</p>
        <h4>Query(ql, qr): O(log n)</h4>
        <p>At each node [l, r] there are exactly three cases:</p>
        <ol><li><b>Disjoint</b> (r &lt; ql or l &gt; qr): contributes the identity (0 for sum, +&infin; for min). Stop.</li>
        <li><b>Fully inside</b> (ql &le; l and r &le; qr): return <code>tree[node]</code>. Stop.</li>
        <li><b>Partial overlap</b>: recurse into both children and combine.</li></ol>
        <p>Why only O(log n) nodes? On each level at most <b>two</b> nodes are partially overlapped (the ones containing the boundaries ql and qr); every other visited node is either disjoint or fully inside and stops immediately. So at most about 4 nodes per level are touched, times log n levels.</p>
        <h4>Point update(i, v): O(log n)</h4>
        <p>Walk from the root down to the leaf for i (one child per level), set it, then on the way back recompute each ancestor from its two children. Only the ancestors of the leaf change, exactly one node per level.</p>`,
      },
      {
        h: 'Correctness and invariants',
        html: `<p><b>Invariant:</b> for every node covering [l, r], <code>tree[node] = combine(A[l], ..., A[r])</code>. Build establishes it bottom-up. Update keeps it because a change to A[i] only affects ranges containing i, and these are exactly the nodes on the root-to-leaf path, which are recomputed bottom-up in the right order.</p>
        <p>Query is correct because the three cases partition the work: a disjoint node adds nothing, a fully-inside node adds exactly its range, and a partial node's range equals the union of its two children's ranges, which are handled recursively. The decomposition never double counts since sibling ranges are disjoint.</p>
        <div class="callout"><b>What can be stored?</b> Anything with an <i>associative</i> combine and an identity: sum, min, max, gcd, xor, product mod p, count of a value, or even a small struct (best prefix, best suffix, total) for "maximum subarray in range". Commutativity is not required when you keep left-to-right order.</div>`,
      },
      {
        h: 'Implementation details and common bugs',
        html: `<ul><li><b>Array size</b>: the recursive layout (children of node k are 2k and 2k+1, root = 1) needs up to <code>4n</code> slots for any n. Allocating <code>2n</code> is a bug unless n is a power of two.</li>
        <li><b>Mid split</b>: use <code>m = (l + r) / 2</code>, left = [l, m], right = [m+1, r]. Mixing half-open and closed conventions causes off-by-one errors. Pick one convention and keep it everywhere.</li>
        <li><b>Identity element</b>: returning 0 for a min query on a disjoint node is wrong; return +infinity.</li>
        <li><b>1-indexed vs 0-indexed</b> arrays: convert at the interface, not inside the tree.</li>
        <li><b>Recursion on a single leaf</b>: when n = 1 the root is a leaf; make sure build/query handle l == r.</li>
        <li><b>Not storing the original array</b>: a point update that <i>adds</i> delta can be done directly, but an update that <i>sets</i> a value needs only the leaf. Either way, do not recompute from A each time.</li></ul>`,
      },
      {
        h: 'Variants: lazy propagation, iterative, 2D',
        html: `<ul><li><b>Range update + range query</b> (add v to every element of A[l..r], then query sums): use <b>lazy propagation</b>. Each node keeps a pending tag meaning "everything below me still needs +v". When a query or update must descend into a node, it first <i>pushes</i> the tag down to the children (updating their values and tags) and clears its own. Cost stays O(log n) per operation.</li>
        <li><b>Iterative bottom-up segment tree</b> (size 2n, leaves at n..2n-1): shorter code and faster, works for any associative combine; lazy propagation is harder to bolt on.</li>
        <li><b>Walking down the tree</b>: "find the first index with prefix sum &ge; k" in O(log n) by descending left or right.</li>
        <li><b>Persistent segment tree</b>: each update creates O(log n) new nodes; old versions stay queryable ("k-th smallest in a range").</li>
        <li><b>Merge sort tree, 2D segment tree, dynamic (sparse) segment tree</b> for huge index ranges.</li></ul>`,
      },
      {
        h: 'When to choose it, and how to recognise it',
        html: `<table><tr><th>Structure</th><th>Best when</th></tr>
        <tr><td>Prefix sums</td><td>static array, sum queries</td></tr>
        <tr><td>Sparse table</td><td>static array, min/max/gcd queries, O(1) each</td></tr>
        <tr><td>Fenwick tree</td><td>point update + prefix/range <i>sum</i>, shortest code</td></tr>
        <tr><td><b>Segment tree</b></td><td>updates AND queries, non-invertible combine (min, max, gcd), range updates (lazy)</td></tr></table>
        <p><b>Interview signals:</b> "range sum query - mutable", "count of smaller numbers after self", "skyline / falling squares", "maximum in a sliding range with updates", constraints like n, q up to 2&times;10<sup>5</sup> with both updates and queries.</p>`,
      },
    ],
    takeaways: [
      'Each node stores the combined answer of a range; children split the range into halves. Height is O(log n).',
      'Query: disjoint &rarr; identity, fully inside &rarr; stored value, partial &rarr; recurse into both children.',
      'Update: change one leaf and recompute its O(log n) ancestors on the way back up.',
      'Allocate 4n slots (recursive layout); combine must be associative with an identity.',
      'Lazy propagation extends it to range updates in O(log n).',
    ],

    pseudocode: [
      'build(node, l, r):',
      '  if l = r: tree[node] ← A[l]; return',
      '  m ← (l + r) / 2',
      '  build(2·node, l, m);  build(2·node+1, m+1, r)',
      '  tree[node] ← tree[2·node] + tree[2·node+1]',
      'query(node, l, r, ql, qr):',
      '  if qr < l or r < ql: return 0               // disjoint',
      '  if ql ≤ l and r ≤ qr: return tree[node]     // fully inside',
      '  m ← (l + r) / 2',
      '  return query(2·node, l, m, ql, qr) + query(2·node+1, m+1, r, ql, qr)',
      'update(node, l, r, i, v):',
      '  if l = r: A[i] ← v; tree[node] ← v; return',
      '  m ← (l + r) / 2',
      '  if i ≤ m: update(2·node, l, m, i, v)  else: update(2·node+1, m+1, r, i, v)',
      '  tree[node] ← tree[2·node] + tree[2·node+1]',
    ],

    code: {
      python: `
class SegTree:
    """Sum segment tree over a list (0-indexed, inclusive ranges)."""
    def __init__(self, a):
        self.n = len(a)
        self.t = [0] * (4 * self.n)
        self._build(a, 1, 0, self.n - 1)

    def _build(self, a, node, l, r):
        if l == r:
            self.t[node] = a[l]
            return
        m = (l + r) // 2
        self._build(a, 2 * node, l, m)
        self._build(a, 2 * node + 1, m + 1, r)
        self.t[node] = self.t[2 * node] + self.t[2 * node + 1]

    def query(self, ql, qr, node=1, l=0, r=None):
        if r is None:
            r = self.n - 1
        if qr < l or r < ql:           # disjoint
            return 0
        if ql <= l and r <= qr:        # fully inside
            return self.t[node]
        m = (l + r) // 2
        return (self.query(ql, qr, 2 * node, l, m) +
                self.query(ql, qr, 2 * node + 1, m + 1, r))

    def update(self, i, v, node=1, l=0, r=None):
        if r is None:
            r = self.n - 1
        if l == r:
            self.t[node] = v
            return
        m = (l + r) // 2
        if i <= m:
            self.update(i, v, 2 * node, l, m)
        else:
            self.update(i, v, 2 * node + 1, m + 1, r)
        self.t[node] = self.t[2 * node] + self.t[2 * node + 1]

a = [2, 5, 1, 4, 9, 3]
st = SegTree(a)
assert st.query(1, 2) == 6 and st.query(0, 5) == sum(a)
st.update(2, 10); a[2] = 10
assert st.query(1, 3) == sum(a[1:4])
for l in range(6):
    for r in range(l, 6):
        assert st.query(l, r) == sum(a[l:r + 1])
print("segment tree ok")
`,
      java: `
public class SegTree {
    private final int n;
    private final long[] t;

    public SegTree(int[] a) {
        n = a.length;
        t = new long[4 * n];
        build(a, 1, 0, n - 1);
    }

    private void build(int[] a, int node, int l, int r) {
        if (l == r) { t[node] = a[l]; return; }
        int m = (l + r) / 2;
        build(a, 2 * node, l, m);
        build(a, 2 * node + 1, m + 1, r);
        t[node] = t[2 * node] + t[2 * node + 1];
    }

    public long query(int ql, int qr) { return query(1, 0, n - 1, ql, qr); }

    private long query(int node, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;               // disjoint
        if (ql <= l && r <= qr) return t[node];       // fully inside
        int m = (l + r) / 2;
        return query(2 * node, l, m, ql, qr) + query(2 * node + 1, m + 1, r, ql, qr);
    }

    public void update(int i, int v) { update(1, 0, n - 1, i, v); }

    private void update(int node, int l, int r, int i, int v) {
        if (l == r) { t[node] = v; return; }
        int m = (l + r) / 2;
        if (i <= m) update(2 * node, l, m, i, v);
        else update(2 * node + 1, m + 1, r, i, v);
        t[node] = t[2 * node] + t[2 * node + 1];
    }

    public static void main(String[] args) {
        SegTree st = new SegTree(new int[]{2, 5, 1, 4, 9, 3});
        System.out.println(st.query(1, 2));   // 6
        st.update(2, 10);
        System.out.println(st.query(1, 3));   // 5 + 10 + 4 = 19
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
using namespace std;

struct SegTree {
    int n;
    vector<long long> t;
    SegTree(const vector<int>& a) : n(a.size()), t(4 * a.size()) { build(a, 1, 0, n - 1); }

    void build(const vector<int>& a, int node, int l, int r) {
        if (l == r) { t[node] = a[l]; return; }
        int m = (l + r) / 2;
        build(a, 2 * node, l, m);
        build(a, 2 * node + 1, m + 1, r);
        t[node] = t[2 * node] + t[2 * node + 1];
    }
    long long query(int ql, int qr) { return query(1, 0, n - 1, ql, qr); }
    long long query(int node, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;               // disjoint
        if (ql <= l && r <= qr) return t[node];       // fully inside
        int m = (l + r) / 2;
        return query(2 * node, l, m, ql, qr) + query(2 * node + 1, m + 1, r, ql, qr);
    }
    void update(int i, int v) { update(1, 0, n - 1, i, v); }
    void update(int node, int l, int r, int i, int v) {
        if (l == r) { t[node] = v; return; }
        int m = (l + r) / 2;
        if (i <= m) update(2 * node, l, m, i, v);
        else update(2 * node + 1, m + 1, r, i, v);
        t[node] = t[2 * node] + t[2 * node + 1];
    }
};

int main() {
    SegTree st({2, 5, 1, 4, 9, 3});
    cout << st.query(1, 2) << "\\n";   // 6
    st.update(2, 10);
    cout << st.query(1, 3) << "\\n";   // 19
}
`,
    },

    complexity: [
      { label: 'build', time: 'O(n)', space: 'O(n)', note: '4n slots in the recursive layout' },
      { label: 'range query', time: 'O(log n)', space: 'O(log n)', note: 'recursion depth; at most ~4 nodes per level' },
      { label: 'point update', time: 'O(log n)', space: 'O(log n)', note: 'one node per level' },
      { label: 'range update (lazy)', time: 'O(log n)', space: 'O(n)', note: 'extra tag array' },
    ],
    complexityNote: '<p>The tree has 2n-1 nodes and height &lceil;log<sub>2</sub> n&rceil;. For 2&times;10<sup>5</sup> elements a query touches roughly 70 nodes, versus 200000 for a linear scan.</p>',

    viz: [
      {
        title: 'Segment Tree (sum)',
        legend: { current: 'box being visited', dim: 'outside query, skipped', found: 'fully inside, value used', visited: 'partly inside, ask children', swap: 'value changed / recomputed' },
        mode: 'ds',
        inputs: [{ name: 'a', label: 'Array (2-8 numbers)', type: 'numbers', default: '2, 5, 1, 4, 9, 3, 7, 6' }],
        init: ({ a }) => {
          if (a.length < 2) throw new Error('Use 2 to 8 numbers.');
          return segNew(a.slice(0, 8));
        },
        render: (s) => ({ msg: `Root = sum of the whole array = ${s.t[1]}.`, views: segViews(s, {}) }),
        ops: [
          {
            label: 'Query sum', arg: { type: 'string', default: '1 5', label: 'l r' },
            run: function* (s, arg) {
              const [ql, qr] = segPair(s, arg);
              const n = s.a.length;
              const st = {};
              yield { line: 6, msg: `Sum of A[${ql}..${qr}]? Start at the top box [0,${n - 1}].`, vars: { ql, qr }, views: segViews(s, {}, [ql, qr]) };
              const go = function* (node, l, r) {
                st[node] = 'current';
                yield { line: 6, msg: `Look at box [${l},${r}] (value ${s.t[node]}).`, vars: { node, l, r }, views: segViews(s, st, [ql, qr]) };
                if (qr < l || r < ql) {
                  st[node] = 'dim';
                  yield { line: 7, msg: `[${l},${r}] is outside [${ql},${qr}]: adds 0.`, vars: { node, l, r }, views: segViews(s, st, [ql, qr]) };
                  return 0;
                }
                if (ql <= l && r <= qr) {
                  st[node] = 'found';
                  yield { line: 8, msg: `[${l},${r}] is fully inside the query: use its value <b>${s.t[node]}</b>.`, vars: { node, l, r }, views: segViews(s, st, [ql, qr]) };
                  return s.t[node];
                }
                st[node] = 'visited';
                const m = (l + r) >> 1;
                yield { line: [9, 10], msg: `[${l},${r}] is only partly inside: ask its halves [${l},${m}] and [${m + 1},${r}].`, vars: { node, l, r, m }, views: segViews(s, st, [ql, qr]) };
                const x = yield* go(2 * node, l, m);
                const y = yield* go(2 * node + 1, m + 1, r);
                yield { line: 10, msg: `Add the halves: ${x} + ${y} = ${x + y}.`, vars: { node, left: x, right: y }, views: segViews(s, st, [ql, qr]) };
                return x + y;
              };
              const ans = yield* go(1, 0, n - 1);
              yield { line: 10, msg: `<b>sum A[${ql}..${qr}] = ${ans}</b>. Green boxes were used; grey boxes were skipped.`, vars: { answer: ans }, views: segViews(s, st, [ql, qr]) };
            },
          },
          {
            label: 'Update', arg: { type: 'string', default: '3 10', label: 'index value' },
            run: function* (s, arg) {
              const nums = String(arg).match(/\d+/g) || [];
              const n = s.a.length;
              const i = (nums.length ? Number(nums[0]) : 0) % n;
              const v = nums.length > 1 ? Number(nums[1]) : 10;
              const st = {};
              yield { line: 11, msg: `Set A[${i}] = ${v}. Walk from the top down to its leaf.`, vars: { i, v }, views: segViews(s, {}, [i, i]) };
              const path = [];
              const go = function* (node, l, r) {
                st[node] = 'current'; path.push(node);
                if (l === r) {
                  s.a[i] = v; s.t[node] = v;
                  st[node] = 'swap';
                  yield { line: 12, msg: `Reached the leaf: set it to ${v}.`, vars: { node }, views: segViews(s, st, [i, i]) };
                  return;
                }
                const m = (l + r) >> 1;
                yield { line: [13, 14], msg: `Box [${l},${r}]: index ${i} is in the ${i <= m ? 'left' : 'right'} half.`, vars: { node, l, r, m }, views: segViews(s, st, [i, i]) };
                if (i <= m) yield* go(2 * node, l, m); else yield* go(2 * node + 1, m + 1, r);
                const old = s.t[node];
                s.t[node] = s.t[2 * node] + s.t[2 * node + 1];
                st[node] = 'swap';
                yield { line: 15, msg: `Fix box [${l},${r}] = ${s.t[2 * node]} + ${s.t[2 * node + 1]} = ${s.t[node]} (was ${old}).`, vars: { node }, views: segViews(s, st, [i, i]) };
              };
              yield* go(1, 0, n - 1);
              yield { line: 15, msg: `Done: only ${path.length} boxes on the path changed. Total = ${s.t[1]}.`, views: segViews(s, st, [i, i]) };
            },
          },
        ],
      },
    ],

    quiz: [
      { q: 'A segment tree is built over n = 8 elements. How many nodes does it have in total?', options: ['8', '16', '15', '31'], answer: 2, explain: 'A full binary tree with 8 leaves has 8 + 4 + 2 + 1 = 15 = 2n - 1 nodes.' },
      { q: 'Array [2, 5, 1, 4]. What is the stored value of the root and of the node covering [2, 3]?', options: ['12 and 5', '12 and 7', '11 and 5', '12 and 4'], answer: 0, explain: 'Root = 2+5+1+4 = 12. Node [2,3] = 1 + 4 = 5 (node [0,1] is 7).' },
      { q: 'During a range query, a node whose range is fully inside the query range…', options: ['recurses into both children', 'returns its stored value immediately', 'returns 0', 'is rebuilt'], answer: 1, explain: 'That node already holds the combined answer for exactly its range, so there is no need to go deeper.' },
      { q: 'Why can a segment tree range query visit only O(log n) nodes?', options: ['It uses binary search on the array', 'At most two nodes per level partially overlap the query; the others stop immediately', 'The tree is balanced so every query touches one leaf', 'Because n is small'], answer: 1, explain: 'Only nodes containing a query boundary can partially overlap, which is at most 2 per level; all siblings are fully inside or disjoint and return in O(1).' },
      { q: 'Which array size is always safe for the recursive (1-indexed, children 2k and 2k+1) layout?', options: ['n', '2n', '3n', '4n'], answer: 3, explain: 'When n is not a power of two the tree height is ceil(log2 n), and indices can reach just under 4n. 2n is only enough for powers of two.' },
      { q: 'Which statement about updates is correct?', options: ['A point update changes only the leaf', 'A point update changes the leaf and all its ancestors, one node per level', 'A point update rebuilds the whole tree', 'A point update changes every node whose range is larger than 1'], answer: 1, explain: 'Every node whose range contains the index must be recomputed; these are exactly the root-to-leaf path nodes, O(log n) of them.' },
      { q: 'Which problem needs lazy propagation?', options: ['Add +5 to every element in A[l..r], then query range sums, many times', 'Point update and range min', 'Build the tree once', 'Range sum without updates'], answer: 0, explain: 'A range update would touch O(n) leaves; a lazy tag lets whole nodes absorb the update in O(log n) and push it down only when needed.' },
      { q: 'You need O(1) range-minimum queries on a static array, and no updates. Which is the best fit?', options: ['Segment tree', 'Prefix minimums', 'Sparse table', 'Linked list'], answer: 2, explain: 'A sparse table precomputes overlapping power-of-two ranges so min can be answered in O(1) (idempotent). Prefix minimums cannot answer arbitrary [l,r].' },
    ],

    problems: [
      { title: 'Range Sum Query - Mutable', url: 'https://leetcode.com/problems/range-sum-query-mutable/', difficulty: 'Medium', note: 'The exact point-update + range-sum structure above.' },
      { title: 'Range Sum Query - Immutable', url: 'https://leetcode.com/problems/range-sum-query-immutable/', difficulty: 'Easy', note: 'No updates: prefix sums are enough; compare the two.' },
      { title: 'Count of Smaller Numbers After Self', url: 'https://leetcode.com/problems/count-of-smaller-numbers-after-self/', difficulty: 'Hard', note: 'Segment tree (or Fenwick) over compressed values.' },
      { title: 'My Calendar III', url: 'https://leetcode.com/problems/my-calendar-iii/', difficulty: 'Hard', note: 'Dynamic segment tree with lazy range add and max.' },
      { title: 'Falling Squares', url: 'https://leetcode.com/problems/falling-squares/', difficulty: 'Hard', note: 'Range chmax + range max over compressed coordinates.' },
      { title: 'Range Module', url: 'https://leetcode.com/problems/range-module/', difficulty: 'Hard', note: 'Interval set; a dynamic segment tree with assign-lazy works.' },
      { title: 'Dynamic Range Minimum Queries (CSES)', url: 'https://cses.fi/problemset/task/1649', difficulty: 'Medium', note: 'Point update + range min. Practice the min version.' },
    ],
  });

  // ===================================================================== FENWICK TREE
  const fwNew = (a) => {
    const n = a.length;
    const s = { a: a.slice(), b: Array(n + 1).fill(0) };
    for (let i = 1; i <= n; i++) { s.b[i] += a[i - 1]; const j = i + (i & -i); if (j <= n) s.b[j] += s.b[i]; }
    return s;
  };
  function fwViews(s, st, hint) {
    const n = s.a.length;
    // structure tree: parent(i) = i - lowbit(i), root 0
    const kids = Array.from({ length: n + 1 }, () => []);
    for (let i = 1; i <= n; i++) kids[i - (i & -i)].push(i);
    const build = (i) => {
      const o = { id: 'f' + i, label: i === 0 ? '0' : String(i) };
      if (kids[i].length) o.children = kids[i].map(build);
      return o;
    };
    const notes = {}, ts = {};
    for (let i = 1; i <= n; i++) notes['f' + i] = `b=${s.b[i]}`;
    Object.keys(st).forEach((k) => { ts['f' + k] = st[k]; });
    const labels = Array.from({ length: n }, (_, i) => String(i + 1));
    const bs = {}; Object.keys(st).forEach((k) => { if (k >= 1) bs[k - 1] = st[k]; });
    return [
      { kind: 'array', label: 'A (1-indexed)', items: s.a, indexLabels: labels },
      { kind: 'array', label: 'tree[1..n]: tree[i] = sum of the lowbit(i) elements ending at i', items: s.b.slice(1), indexLabels: labels, states: bs },
      { kind: 'tree', label: 'Query structure: i links to i - lowbit(i) (0 = nothing left)', root: build(0), states: ts, notes },
      { kind: 'text', html: hint || 'Fenwick tree: each index is responsible for a block of A whose length is its lowest set bit.' },
    ];
  }
  const bin = (i) => i.toString(2);
  function* fwPrefix(s, i, st, line0) {
    let sum = 0;
    yield { line: line0, msg: `Sum of A[1..${i}]: add a cell, drop its lowest 1-bit, repeat until 0.`, vars: { i, sum }, views: fwViews(s, st) };
    while (i > 0) {
      const lb = i & -i;
      sum += s.b[i];
      st[i] = 'found';
      yield { line: [8, 9], msg: `Cell ${i} (binary ${bin(i)}) covers A[${i - lb + 1}..${i}] = ${s.b[i]}. Sum so far ${sum}.`, vars: { i, lowbit: lb, sum }, views: fwViews(s, st, `${i} = ${bin(i)}; i &amp; -i = ${lb}; next i = ${i} - ${lb} = ${i - lb}`) };
      i -= lb;
      yield { line: 10, msg: `Drop the lowest 1-bit: next cell ${i}.`, vars: { i, sum }, views: fwViews(s, st) };
    }
    yield { line: 11, msg: `Reached 0, stop. Sum = <b>${sum}</b>.`, vars: { sum }, views: fwViews(s, st) };
    return sum;
  }
  const fwArgs = (s, arg) => {
    const nums = String(arg).match(/\d+/g) || [];
    const n = s.a.length;
    const x = (v) => ((Number(v) - 1 + n * 1000) % n) + 1;
    return nums.map(x);
  };

  DSA.topic({
    id: 'fenwick-tree',
    title: 'Fenwick Tree (Binary Indexed Tree)',
    level: 'advanced',
    minutes: 45,
    summary: 'A compact array that supports point update and prefix sum in O(log n) using the lowest set bit of the index.',
    tags: ['fenwick', 'BIT', 'binary indexed tree', 'prefix sum', 'bit manipulation'],
    prereqs: ['bit-manipulation', 'prefix-sums'],

    glance: {
      idea: 'An array where <code>tree[i]</code> stores the sum of the last <code>lowbit(i)</code> items ending at i. Prefix sums and point updates both hop through indices by adding or removing the <b>lowest set bit</b>.',
      analogy: 'a set of price tags, each covering a different-sized block of shelves; any total is a handful of tags added up.',
      steps: [
        '<code>lowbit(i) = i &amp; -i</code>: the lowest 1-bit of i (12 = 1100 gives 4).',
        '<b>Prefix(i)</b>: add <code>tree[i]</code>, then <code>i -= lowbit(i)</code>; repeat until i = 0.',
        '<b>Update(i, +d)</b>: add d to <code>tree[i]</code>, then <code>i += lowbit(i)</code>; repeat while i &le; n.',
        '<b>Range(l, r)</b> = prefix(r) - prefix(l-1). Indexing is 1-based.',
      ],
      when: [
        'Point update + prefix or range <b>sum</b> (or count) with short code.',
        'Counting smaller elements after self, inversions, reverse pairs (with coordinate compression).',
        'Operations that can be undone by subtraction (sum, xor). Not min or max.',
      ],
      gotchas: [
        'Index 0 loops forever: <code>0 + lowbit(0) = 0</code>. Stay 1-based.',
        'Range sum needs <code>prefix(l-1)</code>, not <code>prefix(l)</code>.',
        'Updates take a <b>delta</b> (new - old), not the new value.',
        'Plain Fenwick cannot do range min; use a segment tree.',
      ],
    },
    story: [
      { title: 'Sums that change', html: `<p class="big">Running totals (prefix sums) are fast, until the array changes.</p><p>One edit forces a rebuild of up to <b>n</b> totals. A Fenwick tree keeps both queries and edits cheap, in very little code.</p>` },
      { title: 'Each cell covers a block', html: `<p>Positions start at 1. Cell <code>i</code> stores the sum of a block that <b>ends at i</b>. Its length is the lowest 1-bit of i, written in binary.</p><div class="eg">i = 6 = 110  → block length 2  → A[5..6]
i = 4 = 100  → block length 4  → A[1..4]
i = 7 = 111  → block length 1  → A[7]</div>` },
      { title: 'Prefix sum: hop left', html: `<p>Sum of A[1..7]: take cell 7, strip its lowest bit to get 6, then 4, then 0.</p><div class="eg">7 (111) → block A[7]
6 (110) → block A[5..6]
4 (100) → block A[1..4]
done at 0</div><p>Three cells tile the whole prefix.</p>` },
      { title: 'Update: hop right', html: `<p>Adding to A[5] changes every block that contains 5. Add the lowest bit each time.</p><div class="eg">n = 8:   5 → 6 → 8 → (16 is past n, stop)</div>` },
      { title: 'The cost', html: `<p>Each hop uses up one binary digit of the index, so there are at most about log n hops (log n = how many times n can be halved).</p><div class="eg">n = 1,000,000 → about 20 hops</div><p>Range sum? Subtract two prefixes.</p>` },
      { title: 'Spot it, then play', html: `<p>"Point update, range sum" or "count smaller": reach for a Fenwick tree. Press <b>Play</b> and watch the cells light up as the index hops.</p>` },
    ],

    lesson: [
      {
        h: 'Prefix sums that can change',
        html: `<p>A prefix-sum array answers "sum of A[1..i]" in O(1), but changing one element forces you to rewrite up to n prefix values. A segment tree handles both in O(log n) but needs about 4n memory and more code. The <b>Fenwick tree</b> (invented by Peter Fenwick, also called <b>Binary Indexed Tree</b>, BIT) gives the same O(log n) point update and prefix sum with <b>one array of n+1 numbers and about ten lines of code</b>.</p>
        <p>The trick: instead of storing every prefix sum, each cell stores the sum of a <i>block</i> whose length depends on the binary representation of its index. Any prefix is then a sum of a few blocks, and an update touches a few blocks.</p>`,
      },
      {
        h: 'The key idea: lowbit',
        html: `<p>Use <b>1-indexed</b> positions. Let <code>lowbit(i) = i &amp; (-i)</code>, the value of the lowest set bit of i (in two's complement, -i flips all bits above the lowest set bit, so the AND isolates it).</p>
        <table><tr><th>i</th><th>binary</th><th>lowbit(i)</th><th>tree[i] stores the sum of</th></tr>
        <tr><td>1</td><td>0001</td><td>1</td><td>A[1]</td></tr>
        <tr><td>2</td><td>0010</td><td>2</td><td>A[1..2]</td></tr>
        <tr><td>3</td><td>0011</td><td>1</td><td>A[3]</td></tr>
        <tr><td>4</td><td>0100</td><td>4</td><td>A[1..4]</td></tr>
        <tr><td>5</td><td>0101</td><td>1</td><td>A[5]</td></tr>
        <tr><td>6</td><td>0110</td><td>2</td><td>A[5..6]</td></tr>
        <tr><td>7</td><td>0111</td><td>1</td><td>A[7]</td></tr>
        <tr><td>8</td><td>1000</td><td>8</td><td>A[1..8]</td></tr></table>
        <p>So <code>tree[i]</code> covers the half-open block <code>(i - lowbit(i), i]</code>, i.e. exactly lowbit(i) elements ending at i.</p>`,
      },
      {
        h: 'Prefix query: strip the lowest bit',
        html: `<p>To get sum A[1..i], add <code>tree[i]</code>, which covers the last lowbit(i) elements, then jump to <code>i - lowbit(i)</code> to get the rest, until i reaches 0.</p>
        <p>Example <code>prefix(7)</code>, 7 = 111<sub>2</sub>: tree[7] = A[7]; i = 6 (110): tree[6] = A[5..6]; i = 4 (100): tree[4] = A[1..4]; i = 0. Total = A[7] + A[5..6] + A[1..4] = A[1..7]. Each step clears one set bit, so there are at most log<sub>2</sub> n steps (the popcount of i).</p>
        <p><b>Range sum</b> A[l..r] = <code>prefix(r) - prefix(l-1)</code> (the same trick as plain prefix sums).</p>`,
      },
      {
        h: 'Point update: add the lowest bit',
        html: `<p>When A[i] increases by delta, which blocks contain position i? Start at i and repeatedly go to <code>i + lowbit(i)</code>: that is the next block that is large enough to include i. Add delta to each tree cell visited until i exceeds n.</p>
        <p>Example with n = 8, <code>update(5, +x)</code>: tree[5] (block {5}), then i = 6, tree[6] (block 5..6), then i = 8, tree[8] (block 1..8), then i = 16 &gt; 8 stop. Indeed these are exactly the blocks containing position 5. Again at most log<sub>2</sub> n steps, because every step moves the lowest set bit at least one position higher.</p>
        <div class="callout">Query goes <b>down</b> (i -= lowbit) and update goes <b>up</b> (i += lowbit). The two walks are mirror images; getting them swapped is the most common bug.</div>`,
      },
      {
        h: 'Correctness',
        html: `<p>Claim: the blocks used by <code>prefix(i)</code>, namely (i - lowbit(i), i], then (i2 - lowbit(i2), i2], ..., partition [1, i] exactly. Proof sketch: the first block ends at i and starts right after i1 = i - lowbit(i), which is i with its lowest set bit cleared. The next block ends at i1. By induction the blocks tile [1, i] with no gaps or overlaps, and the process ends at 0.</p>
        <p>Claim: the cells <code>update(i)</code> touches are exactly the cells whose block contains i. A cell j covers (j - lowbit(j), j]; it contains i if and only if j is reached from i by repeatedly adding the lowest bit. Hence every block containing i receives delta and no other does, which preserves the invariant <code>tree[j] = sum of A over its block</code>.</p>
        <h4>O(n) construction</h4>
        <p>Copy A into tree, then for each i from 1 to n push tree[i] to its parent <code>j = i + lowbit(i)</code> if j &le; n: <code>tree[j] += tree[i]</code>. This is faster than n separate updates (O(n log n)).</p>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>Index 0</b>: <code>lowbit(0) = 0</code>, so <code>update(0, ...)</code> loops forever. Convert 0-indexed inputs with <code>i + 1</code>.</li>
        <li><b>Setting a value</b> (not adding): compute <code>delta = new - old</code> using the stored A (keep a copy of the plain array) and call <code>update(i, delta)</code>.</li>
        <li><b>Overflow</b>: sums of 10<sup>5</sup> values up to 10<sup>9</sup> need 64-bit integers.</li>
        <li><b>Min/max</b>: plain Fenwick works only for <i>invertible</i> operations (sum, xor). Prefix max works if values only increase, but arbitrary range max needs a segment tree.</li>
        <li><b>Query range with l = 1</b>: <code>prefix(0)</code> returns 0 naturally; no special case needed.</li></ul>`,
      },
      {
        h: 'Variants and how to recognise it',
        html: `<ul><li><b>Range update, point query</b>: store the difference array in the BIT; <code>add(l, +v), add(r+1, -v)</code>; point value = prefix(i).</li>
        <li><b>Range update, range query</b>: two BITs (B1, B2) with the standard formula <code>prefix(i) = sum(B1, i)*i - sum(B2, i)</code>.</li>
        <li><b>Counting / order statistics</b>: BIT over <i>values</i> (after coordinate compression): count of elements &le; x, number of inversions, "count smaller numbers after self", k-th smallest by binary-lifting descent.</li>
        <li><b>2D Fenwick</b>: nested loops over both indices for sum over a sub-rectangle with point updates.</li></ul>
        <p><b>Choose it</b> when you need point updates plus prefix/range sums (or counts, xor) and want short, fast code. <b>Prefer a segment tree</b> for min/max/gcd, for lazy range updates with range queries of non-sum operations, or when you need to descend by custom conditions. <b>Signals:</b> "number of elements less than x so far", "inversions", "mutable prefix sums".</p>`,
      },
    ],
    takeaways: [
      '<code>tree[i]</code> stores the sum of the <code>lowbit(i)</code> elements ending at i, where <code>lowbit(i) = i &amp; -i</code>.',
      'prefix(i): add tree[i], then <code>i -= lowbit(i)</code> until 0. update(i): add to tree[i], then <code>i += lowbit(i)</code> while i &le; n.',
      'Both walks take at most log<sub>2</sub> n steps; memory is n+1 numbers.',
      'Range sum = prefix(r) - prefix(l-1). Use 1-based indices; index 0 loops forever.',
      'Only invertible operations (sum, xor, counts) work directly; use a segment tree for min/max.',
    ],

    pseudocode: [
      'lowbit(i) = i & (−i)               // lowest set bit',
      'update(i, delta):                  // A[i] += delta, 1-indexed',
      '  while i ≤ n:',
      '    tree[i] ← tree[i] + delta',
      '    i ← i + lowbit(i)               // next block containing i',
      'prefix(i):                         // sum of A[1..i]',
      '  sum ← 0',
      '  while i > 0:',
      '    sum ← sum + tree[i]',
      '    i ← i − lowbit(i)               // jump to the rest of the prefix',
      '  return sum',
      'range(l, r):  return prefix(r) − prefix(l−1)',
    ],

    code: {
      python: `
class Fenwick:
    """1-indexed Fenwick tree for sums."""
    def __init__(self, a):
        self.n = len(a)
        self.t = [0] * (self.n + 1)
        for i, v in enumerate(a, 1):          # O(n) build
            self.t[i] += v
            j = i + (i & -i)
            if j <= self.n:
                self.t[j] += self.t[i]

    def update(self, i, delta):               # A[i] += delta
        while i <= self.n:
            self.t[i] += delta
            i += i & -i

    def prefix(self, i):                      # sum A[1..i]
        s = 0
        while i > 0:
            s += self.t[i]
            i -= i & -i
        return s

    def range(self, l, r):                    # sum A[l..r]
        return self.prefix(r) - self.prefix(l - 1)

a = [2, 5, 1, 4, 9, 3, 7, 6]
f = Fenwick(a)
assert f.prefix(7) == sum(a[:7]) and f.range(2, 4) == 5 + 1 + 4
f.update(3, 10); a[2] += 10
assert all(f.prefix(i) == sum(a[:i]) for i in range(0, 9))
print("fenwick ok")
`,
      java: `
public class Fenwick {
    private final int n;
    private final long[] t;

    public Fenwick(int[] a) {
        n = a.length;
        t = new long[n + 1];
        for (int i = 1; i <= n; i++) {          // O(n) build
            t[i] += a[i - 1];
            int j = i + (i & -i);
            if (j <= n) t[j] += t[i];
        }
    }

    public void update(int i, long delta) {      // A[i] += delta (1-indexed)
        for (; i <= n; i += i & -i) t[i] += delta;
    }

    public long prefix(int i) {                  // sum A[1..i]
        long s = 0;
        for (; i > 0; i -= i & -i) s += t[i];
        return s;
    }

    public long range(int l, int r) { return prefix(r) - prefix(l - 1); }

    public static void main(String[] args) {
        Fenwick f = new Fenwick(new int[]{2, 5, 1, 4, 9, 3, 7, 6});
        System.out.println(f.prefix(7));     // 31
        System.out.println(f.range(2, 4));   // 10
        f.update(3, 10);
        System.out.println(f.range(2, 4));   // 20
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
using namespace std;

struct Fenwick {
    int n;
    vector<long long> t;
    Fenwick(const vector<int>& a) : n(a.size()), t(a.size() + 1, 0) {
        for (int i = 1; i <= n; i++) {          // O(n) build
            t[i] += a[i - 1];
            int j = i + (i & -i);
            if (j <= n) t[j] += t[i];
        }
    }
    void update(int i, long long delta) {        // A[i] += delta (1-indexed)
        for (; i <= n; i += i & -i) t[i] += delta;
    }
    long long prefix(int i) const {              // sum A[1..i]
        long long s = 0;
        for (; i > 0; i -= i & -i) s += t[i];
        return s;
    }
    long long range(int l, int r) const { return prefix(r) - prefix(l - 1); }
};

int main() {
    Fenwick f({2, 5, 1, 4, 9, 3, 7, 6});
    cout << f.prefix(7) << " " << f.range(2, 4) << "\\n";   // 31 10
    f.update(3, 10);
    cout << f.range(2, 4) << "\\n";                          // 20
}
`,
    },

    complexity: [
      { label: 'build', time: 'O(n)', space: 'O(n)', note: 'push each cell into its parent (n separate updates would be O(n log n))' },
      { label: 'update', time: 'O(log n)', space: 'O(1)' },
      { label: 'prefix / range sum', time: 'O(log n)', space: 'O(1)', note: 'at most popcount(i) steps' },
    ],
    complexityNote: '<p>Memory is exactly n+1 numbers, much less than the ~4n of a recursive segment tree. The constant factor is also tiny: just loops with bit tricks.</p>',

    viz: [
      {
        title: 'Fenwick Tree (sum)',
        legend: { found: 'cell added into the sum', swap: 'cell being updated' },
        mode: 'ds',
        inputs: [{ name: 'a', label: 'Array (2-12 numbers)', type: 'numbers', default: '2, 5, 1, 4, 9, 3, 7, 6' }],
        init: ({ a }) => {
          if (a.length < 2) throw new Error('Use 2 to 12 numbers.');
          return fwNew(a.slice(0, 12));
        },
        render: (s) => ({ msg: 'Each cell holds the sum of a block that ends at its index; block length = its lowest 1-bit.', views: fwViews(s, {}) }),
        ops: [
          {
            label: 'Prefix sum', arg: { type: 'string', default: '7', label: 'i' },
            run: function* (s, arg) {
              const [i0] = fwArgs(s, arg);
              const st = {};
              const r = yield* fwPrefix(s, i0, st, 6);
              yield { line: 11, msg: `sum A[1..${i0}] = ${r}.`, vars: { result: r }, views: fwViews(s, st) };
            },
          },
          {
            label: 'Range sum', arg: { type: 'string', default: '3 6', label: 'l r' },
            run: function* (s, arg) {
              let [l, r] = fwArgs(s, arg);
              if (r === undefined) r = Math.min(s.a.length, l + 2);
              if (l > r) [l, r] = [r, l];
              const st = {};
              yield { line: 12, msg: `Sum of A[${l}..${r}] = (sum up to ${r}) minus (sum up to ${l - 1}).`, vars: { l, r }, views: fwViews(s, {}) };
              const hi = yield* fwPrefix(s, r, st, 6);
              const st2 = {};
              const lo = yield* fwPrefix(s, l - 1, st2, 6);
              yield { line: 12, msg: `${hi} - ${lo} = <b>${hi - lo}</b> = sum A[${l}..${r}].`, vars: { prefixR: hi, prefixLm1: lo, result: hi - lo }, views: fwViews(s, {}) };
            },
          },
          {
            label: 'Add to A[i]', arg: { type: 'string', default: '5 10', label: 'i delta' },
            run: function* (s, arg) {
              const nums = String(arg).match(/\d+/g) || [];
              const n = s.a.length;
              const i0 = ((Number(nums[0] || 1) - 1) % n) + 1;
              const delta = nums.length > 1 ? Number(nums[1]) : 10;
              const st = {};
              yield { line: 2, msg: `Add ${delta} to A[${i0}] (becomes ${s.a[i0 - 1] + delta}). Fix every block that contains ${i0}.`, vars: { i: i0, delta }, views: fwViews(s, {}) };
              s.a[i0 - 1] += delta;
              let i = i0;
              while (i <= n) {
                const lb = i & -i;
                s.b[i] += delta;
                st[i] = 'swap';
                yield { line: [3, 4], msg: `Cell ${i} covers A[${i - lb + 1}..${i}], which holds ${i0}. It becomes ${s.b[i]}.`, vars: { i, lowbit: lb }, views: fwViews(s, st, `${i} = ${bin(i)}; lowbit = ${lb}; next i = ${i} + ${lb} = ${i + lb}`) };
                i += lb;
                yield { line: 5, msg: i <= n ? `Add the lowest 1-bit: next cell ${i}.` : `${i} is past the end (n = ${n}): stop.`, vars: { i }, views: fwViews(s, st) };
              }
            },
          },
        ],
      },
    ],

    quiz: [
      { q: 'What is <code>lowbit(12)</code>, i.e. <code>12 &amp; -12</code>?', options: ['1', '2', '4', '8'], answer: 2, explain: '12 = 1100 in binary; the lowest set bit is 4. So tree[12] covers 4 elements: A[9..12].' },
      { q: 'Fenwick tree with n = 8. <code>update(5, +x)</code> changes which tree cells?', options: ['5, 6, 8', '5, 4, 0', '5, 6, 7, 8', '5, 10'], answer: 0, explain: '5 &rarr; 5 + 1 = 6 &rarr; 6 + 2 = 8 &rarr; 8 + 8 = 16 &gt; n. Those blocks, {5}, {5,6}, {1..8}, are the ones containing position 5.' },
      { q: 'Which cells does <code>prefix(7)</code> read?', options: ['7, 6, 5, 4, 3, 2, 1', '7, 6, 4', '7, 4', '7, 3, 1'], answer: 1, explain: '7 (111) &rarr; 7 - 1 = 6 (110) &rarr; 6 - 2 = 4 (100) &rarr; 4 - 4 = 0. Blocks A[7], A[5..6], A[1..4] tile A[1..7].' },
      { q: 'In a Fenwick tree of size 8, which elements does <code>tree[6]</code> cover?', options: ['A[3..6]', 'A[1..6]', 'A[6..6]', 'A[5..6]'], answer: 3, explain: '6 = 110, lowbit = 2, so the block is the 2 elements ending at 6: A[5..6].' },
      { q: 'What is the time complexity of Fenwick update and prefix query?', options: ['O(log n) each', 'O(1) query, O(n) update', 'O(n) query, O(1) update', 'O(log² n) each'], answer: 0, explain: 'Each step clears (query) or moves up (update) the lowest set bit, so at most about log2 n steps.' },
      { q: 'How do you compute the sum of A[l..r] with a Fenwick tree?', options: ['prefix(r) - prefix(l)', 'prefix(r) + prefix(l-1)', 'prefix(r) - prefix(l-1)', 'prefix(l) - prefix(r-1)'], answer: 2, explain: 'prefix(l-1) is exactly the part before l, so subtracting it leaves A[l..r].' },
      { q: 'What happens if you call <code>update(0, delta)</code> on a 1-indexed Fenwick tree?', options: ['It works like index 1', 'Infinite loop, because 0 + lowbit(0) = 0', 'It returns 0', 'It always throws an exception'], answer: 1, explain: 'lowbit(0) = 0 &amp; -0 = 0, so i never increases and the while loop never ends.' },
      { q: 'Which task can a plain Fenwick tree NOT do directly?', options: ['Point update + prefix sum', 'Counting elements less than x, with coordinate compression', 'Range minimum with arbitrary point assignments', 'Counting inversions'], answer: 2, explain: 'Sums and counts are invertible, so ranges can be subtracted. Min is not invertible, so a segment tree is needed.' },
    ],

    problems: [
      { title: 'Range Sum Query - Mutable', url: 'https://leetcode.com/problems/range-sum-query-mutable/', difficulty: 'Medium', note: 'Fenwick version: update with delta = new - old.' },
      { title: 'Count of Smaller Numbers After Self', url: 'https://leetcode.com/problems/count-of-smaller-numbers-after-self/', difficulty: 'Hard', note: 'Scan right to left; BIT over compressed values.' },
      { title: 'Range Sum Query 2D - Mutable', url: 'https://leetcode.com/problems/range-sum-query-2d-mutable/', difficulty: 'Hard', note: '2D Fenwick: nested loops.' },
      { title: 'Count of Range Sum', url: 'https://leetcode.com/problems/count-of-range-sum/', difficulty: 'Hard', note: 'Prefix sums + BIT over sorted prefix values.' },
      { title: 'Reverse Pairs', url: 'https://leetcode.com/problems/reverse-pairs/', difficulty: 'Hard', note: 'Count j with nums[i] > 2*nums[j]; compress values for the BIT.' },
      { title: 'Create Sorted Array through Instructions', url: 'https://leetcode.com/problems/create-sorted-array-through-instructions/', difficulty: 'Hard', note: 'Counts of smaller/greater so far with a BIT.' },
      { title: 'Dynamic Range Sum Queries (CSES)', url: 'https://cses.fi/problemset/task/1648', difficulty: 'Medium', note: 'Pure Fenwick practice with fast IO.' },
    ],
  });

  // ===================================================================== SPARSE TABLE
  DSA.topic({
    id: 'sparse-table',
    title: 'Sparse Table (Range Min Query)',
    level: 'advanced',
    minutes: 40,
    summary: 'Precompute the minimum of every power-of-two block in O(n log n) so any range-min query is answered in O(1) by two overlapping blocks.',
    tags: ['sparse table', 'RMQ', 'range minimum query', 'idempotent', 'static array', 'binary lifting'],
    prereqs: ['prefix-sums'],

    glance: {
      idea: 'Precompute the min of every block whose length is a power of two. Any range [l, r] is then covered by <b>two overlapping blocks</b>, so a query is two lookups and one <code>min</code>: O(1).',
      analogy: 'a pre-made cheat sheet of "lowest price in every 1, 2, 4, 8 ... day stretch"; any period is two stretches that overlap.',
      steps: [
        '<b>Level 0</b>: <code>sp[0][i] = A[i]</code>.',
        '<b>Level k</b>: <code>sp[k][i] = min(sp[k-1][i], sp[k-1][i + 2^(k-1)])</code>. Block length 2^k.',
        '<b>Query [l, r]</b>: <code>k = floor(log2(r - l + 1))</code> (biggest k with 2^k &le; length).',
        'Answer = <code>min(sp[k][l], sp[k][r - 2^k + 1])</code>.',
      ],
      when: [
        'Static array (no updates) and <b>lots</b> of range min / max / gcd queries.',
        'Lowest common ancestor in O(1) via Euler tour.',
        'Same doubling idea: binary lifting for k-th ancestor.',
      ],
      gotchas: [
        'Overlap only works for <b>idempotent</b> operations (min, max, gcd). Sum double counts.',
        'Second block starts at <code>r - 2^k + 1</code>, not <code>r - 2^k</code>.',
        'Level k has only <code>n - 2^k + 1</code> entries.',
        'Any update means rebuilding; use a segment tree if values change.',
      ],
    },
    story: [
      { title: 'Min of a range, instantly', html: `<p class="big">"Smallest value in A[1..6]?" a million times.</p><p>(Positions count from 0.) The array <b>never changes</b>. So we can spend time up front to make every answer instant.</p>` },
      { title: 'Blocks of size 1, 2, 4, 8', html: `<p>Save the min of every block whose length is a power of two.</p><div class="eg">A = [5, 2, 4, 7]
len 1: 5  2  4  7
len 2: 2  2  4      (min of pairs)
len 4: 2</div><p>Each longer block is two shorter blocks side by side.</p>` },
      { title: 'Cover the range with two', html: `<p>Query A[1..6] has length 6. Take the biggest power of two that fits: <b>4</b>. Use one block of 4 at the left end and one at the right end.</p><div class="eg">A = [5, 2, 4, 7, 6, 3, 1, 8]
left  A[1..4] min 2
right A[3..6] min 1
answer = min(2, 1) = 1</div>` },
      { title: 'Overlap is fine', html: `<p>Items 3 and 4 were counted twice. For a <b>minimum</b> that does no harm: min(x, x) = x. For a <i>sum</i> it would double count, so this trick is only for min, max and gcd.</p>` },
      { title: 'The cost', html: `<p>Building stores about n x log n numbers. After that, every query is two lookups.</p><div class="eg">n = 100,000 → about 1.7 million entries
query = 2 lookups</div><p>The catch: one change to A forces a rebuild.</p>` },
      { title: 'Spot it, then play', html: `<p>Fixed array + many min/max questions: sparse table. Press <b>Play</b> to see levels built, then the two blocks picked.</p>` },
    ],

    lesson: [
      {
        h: 'Range minimum on a static array',
        html: `<p>Given an array that <b>never changes</b>, answer many queries "what is the minimum of A[l..r]?". Options so far:</p>
        <table><tr><th>Method</th><th>Preprocess</th><th>Query</th></tr>
        <tr><td>Scan the range</td><td>0</td><td>O(n)</td></tr>
        <tr><td>Segment tree</td><td>O(n)</td><td>O(log n)</td></tr>
        <tr><td><b>Sparse table</b></td><td>O(n log n)</td><td><b>O(1)</b></td></tr></table>
        <p>If there are no updates and queries are numerous (10<sup>6</sup> queries on 10<sup>5</sup> elements), the sparse table wins: two table lookups and one <code>min</code> per query. It is also the standard tool behind <b>LCA</b> via Euler tour (O(1) lowest common ancestor).</p>`,
      },
      {
        h: 'Intuition: blocks of power-of-two length',
        html: `<p>Let <code>sp[k][i]</code> be the minimum of the block of length <b>2<sup>k</sup></b> starting at index i, i.e. A[i .. i + 2<sup>k</sup> - 1]. There is one level for each k from 0 to floor(log<sub>2</sub> n), and level k only has entries for i with i + 2<sup>k</sup> &le; n.</p>
        <ul><li><b>Level 0</b>: <code>sp[0][i] = A[i]</code> (blocks of length 1).</li>
        <li><b>Level k</b>: a block of length 2<sup>k</sup> is two adjacent blocks of length 2<sup>k-1</sup>: <code>sp[k][i] = min(sp[k-1][i], sp[k-1][i + 2^(k-1)])</code>.</li></ul>
        <p>Total entries: about n&middot;log<sub>2</sub> n. For n = 10<sup>5</sup> that is 1.7 million integers. This is where the name "sparse" comes from: it stores only the blocks of lengths 1, 2, 4, 8, ..., not all O(n<sup>2</sup>) ranges.</p>`,
      },
      {
        h: 'The O(1) query: two overlapping blocks',
        html: `<p>For the query [l, r] let <code>len = r - l + 1</code> and <code>k = floor(log<sub>2</sub> len)</code>, so 2<sup>k</sup> &le; len &lt; 2<sup>k+1</sup>. Two blocks of length 2<sup>k</sup> cover the whole range: one starting at l, and one <b>ending</b> at r (starting at r - 2<sup>k</sup> + 1). Together they cover [l, r] because 2&middot;2<sup>k</sup> &ge; len (the blocks may overlap in the middle). The answer is</p>
        <p><code>min(sp[k][l], sp[k][r - 2^k + 1])</code></p>
        <p>Worked example: A = [5, 2, 4, 7, 6, 3, 1, 8], query [1, 6] (len 6, k = 2, 2<sup>k</sup> = 4). Block 1: A[1..4] = {2,4,7,6} min 2. Block 2: A[3..6] = {7,6,3,1} min 1. Answer min(2, 1) = <b>1</b>. The elements 7 and 6 are counted twice, which is harmless for min.</p>
        <div class="callout"><b>Idempotent operations only.</b> Overlap is allowed when <code>f(x, x) = f(x)</code>: min, max, gcd, bitwise AND/OR. For <b>sum</b> the overlap would double count, so a sparse table cannot answer sums in O(1) this way (use prefix sums for static sums). It can still answer sums in O(log n) using disjoint blocks of lengths from the binary expansion of len.</div>`,
      },
      {
        h: 'Correctness and implementation notes',
        html: `<p><b>Build invariant:</b> after level k is filled, <code>sp[k][i]</code> is the exact minimum of A[i..i+2<sup>k</sup>-1]. Induction: level 0 is trivially correct; a block of length 2<sup>k</sup> is the union of two blocks of length 2<sup>k-1</sup>, whose minima are correct by hypothesis, so the minimum of the union is the min of the two minima.</p>
        <p><b>Query correctness:</b> the two blocks are inside [l, r] (the first starts at l and ends at l+2<sup>k</sup>-1 &le; r; the second ends at r and starts at r-2<sup>k</sup>+1 &ge; l) and their union is all of [l, r]. Every element of the range is in at least one block, no element outside is included, so min of block minima = min of the range.</p>
        <ul><li><b>Computing k fast</b>: Python <code>(len).bit_length() - 1</code>; C++ <code>31 - __builtin_clz(len)</code> or <code>__lg(len)</code>; Java <code>31 - Integer.numberOfLeadingZeros(len)</code>. Or precompute a <code>log[]</code> table.</li>
        <li><b>Memory layout</b>: a list of lists where row k has <code>n - 2^k + 1</code> entries avoids out-of-range reads.</li>
        <li><b>Index vs value</b>: store indices instead of values if you need the position of the minimum (argmin), comparing A[index].</li></ul>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>l &gt; r</b>: invalid; swap or reject. A one-element range gives len = 1, k = 0 and the two blocks coincide: still correct.</li>
        <li><b>Second block start</b>: it is <code>r - 2^k + 1</code>, not <code>r - 2^k</code>. An off-by-one here silently reads the wrong block.</li>
        <li><b>Build loop bound</b>: for level k, i runs while <code>i + 2^k &le; n</code> (inclusive), i.e. <code>i &le; n - 2^k</code>.</li>
        <li><b>Using it with updates</b>: any change to A[i] affects O(n) table cells. If updates exist, use a segment tree.</li>
        <li><b>Integer overflow in 1 &lt;&lt; k</b>: fine for n up to 10<sup>6</sup> (k &lt; 20), but use <code>1LL</code> for huge n in C++.</li></ul>`,
      },
      {
        h: 'Variants and how to recognise it',
        html: `<ul><li><b>Range max, gcd, AND, OR</b>: swap the combine function. Any idempotent, associative operation works for O(1).</li>
        <li><b>Argmin</b>: store the index of the minimum.</li>
        <li><b>LCA in O(1)</b>: record the Euler tour of the tree with depths, build a sparse table for min depth; LCA(u, v) = the min over the tour between their first occurrences.</li>
        <li><b>Disjoint sparse table</b>: supports non-idempotent operations (like sum or product) in O(1) with O(n log n) memory.</li>
        <li><b>Sliding structure</b>: for windows of a fixed size w the monotonic deque (O(n)) is better; the sparse table is for arbitrary ranges.</li>
        <li><b>Binary lifting</b> is the same doubling idea applied to tree ancestors: <code>up[k][v]</code> = 2<sup>k</sup>-th ancestor of v.</li></ul>
        <p><b>Recognise it:</b> a fixed array, "q queries of min/max over [l, r]", with q large (10<sup>5</sup>+). If values change, reach for a segment tree; if it's sums, prefix sums; if it's a fixed window width, a monotonic deque.</p>`,
      },
    ],
    takeaways: [
      '<code>sp[k][i]</code> = min of the 2<sup>k</sup> elements starting at i. Build level k from level k-1 in O(n log n) total.',
      'Query [l, r]: k = floor(log2(len)); answer = min(sp[k][l], sp[k][r - 2^k + 1]): O(1).',
      'Overlapping blocks are fine only for idempotent operations (min, max, gcd, and, or), not for sum.',
      'Static arrays only. Any update would invalidate O(n) cells; use a segment tree then.',
    ],

    pseudocode: [
      'build(A):  n ← len(A);  K ← floor(log2 n)',
      '  sp[0][i] ← A[i]  for every i',
      '  for k ← 1 to K:',
      '    for i ← 0 to n − 2^k:',
      '      sp[k][i] ← min(sp[k−1][i], sp[k−1][i + 2^(k−1)])',
      'query(l, r):                       // inclusive, minimum',
      '  k ← floor(log2(r − l + 1))',
      '  return min(sp[k][l], sp[k][r − 2^k + 1])',
    ],

    code: {
      python: `
class SparseTable:
    """Range-minimum queries on a static list, O(n log n) build, O(1) query."""
    def __init__(self, a):
        n = len(a)
        self.sp = [list(a)]                       # level 0
        k = 1
        while (1 << k) <= n:
            prev, half = self.sp[-1], 1 << (k - 1)
            self.sp.append([min(prev[i], prev[i + half])
                            for i in range(n - (1 << k) + 1)])
            k += 1

    def query(self, l, r):                        # inclusive indices
        k = (r - l + 1).bit_length() - 1          # floor(log2(len))
        return min(self.sp[k][l], self.sp[k][r - (1 << k) + 1])

a = [5, 2, 4, 7, 6, 3, 1, 8]
st = SparseTable(a)
assert st.query(1, 6) == 1 and st.query(0, 2) == 2 and st.query(3, 3) == 7
for l in range(len(a)):
    for r in range(l, len(a)):
        assert st.query(l, r) == min(a[l:r + 1])
print("sparse table ok")
`,
      java: `
public class SparseTable {
    private final int[][] sp;

    public SparseTable(int[] a) {
        int n = a.length;
        int K = 32 - Integer.numberOfLeadingZeros(n);      // floor(log2 n) + 1 levels
        sp = new int[K][];
        sp[0] = a.clone();
        for (int k = 1; k < K; k++) {
            int len = n - (1 << k) + 1;
            sp[k] = new int[len];
            for (int i = 0; i < len; i++)
                sp[k][i] = Math.min(sp[k - 1][i], sp[k - 1][i + (1 << (k - 1))]);
        }
    }

    public int query(int l, int r) {                        // inclusive
        int k = 31 - Integer.numberOfLeadingZeros(r - l + 1);
        return Math.min(sp[k][l], sp[k][r - (1 << k) + 1]);
    }

    public static void main(String[] args) {
        SparseTable st = new SparseTable(new int[]{5, 2, 4, 7, 6, 3, 1, 8});
        System.out.println(st.query(1, 6));   // 1
        System.out.println(st.query(0, 2));   // 2
    }
}
`,
      cpp: `
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct SparseTable {
    vector<vector<int>> sp;
    SparseTable(const vector<int>& a) {
        int n = a.size();
        sp.push_back(a);
        for (int k = 1; (1 << k) <= n; k++) {
            vector<int> row(n - (1 << k) + 1);
            for (int i = 0; i < (int)row.size(); i++)
                row[i] = min(sp[k - 1][i], sp[k - 1][i + (1 << (k - 1))]);
            sp.push_back(row);
        }
    }
    int query(int l, int r) const {                   // inclusive
        int k = 31 - __builtin_clz(r - l + 1);         // floor(log2(len))
        return min(sp[k][l], sp[k][r - (1 << k) + 1]);
    }
};

int main() {
    SparseTable st({5, 2, 4, 7, 6, 3, 1, 8});
    cout << st.query(1, 6) << " " << st.query(0, 2) << "\\n";   // 1 2
}
`,
    },

    complexity: [
      { label: 'build', time: 'O(n log n)', space: 'O(n log n)', note: 'n entries per level, log n levels' },
      { label: 'query (min/max/gcd)', time: 'O(1)', space: 'O(1)', note: 'two lookups, overlap allowed' },
      { label: 'query (sum, disjoint blocks)', time: 'O(log n)', space: 'O(1)', note: 'non-idempotent: use binary decomposition' },
      { label: 'update', time: 'O(n log n)', space: 'O(1)', note: 'rebuild: do not use with updates' },
    ],
    complexityNote: '<p>Memory is the main cost: 1.7 million ints for n = 10<sup>5</sup>, 20 million for n = 10<sup>6</sup>. If memory matters, a segment tree or a sqrt-decomposition with O(n) memory trades query time for space.</p>',

    viz: [
      {
        title: 'Build + Query',
        legend: { current: 'cell or range being built or queried', compare: 'the two cells being merged', visited: 'items inside the new block', found: 'left query block', pivot: 'right query block', done: 'final answer' },
        inputs: [
          { name: 'arr', label: 'Array (comma separated, 2-12 numbers)', type: 'numbers', default: '5, 2, 4, 7, 6, 3, 1, 8' },
          { name: 'q', label: 'Query l, r (0-indexed, inclusive)', type: 'numbers', default: '1, 6' },
        ],
        presets: [
          { label: 'Short range', values: { arr: '5, 2, 4, 7, 6, 3, 1, 8', q: '2, 3' } },
          { label: 'Whole array', values: { arr: '9, 4, 6, 2, 8, 7, 3, 5', q: '0, 7' } },
          { label: 'Length 5', values: { arr: '3, 8, 1, 6, 2, 9, 4, 7, 5', q: '2, 6' } },
        ],
        random: () => {
          const n = util.randInt(6, 10); const l = util.randInt(0, n - 2); const r = util.randInt(l + 1, n - 1);
          return { arr: util.randArray(n, 1, 30).join(', '), q: l + ', ' + r };
        },
        run: function* ({ arr, q }) {
          const n = arr.length;
          if (n < 2 || n > 12) throw new Error('Use 2 to 12 numbers.');
          if (q.length !== 2) throw new Error('Query needs two numbers: l, r.');
          let [l, r] = q;
          if (l > r) [l, r] = [r, l];
          if (l < 0 || r > n - 1 || !Number.isInteger(l) || !Number.isInteger(r)) throw new Error(`Query indices must be integers in 0..${n - 1}.`);
          const K = Math.floor(Math.log2(n));
          const cells = Array.from({ length: K + 1 }, () => Array(n).fill(''));
          const sp = [arr.slice()];
          const states = {};
          const rowLabels = Array.from({ length: K + 1 }, (_, k) => `k=${k} (len ${1 << k})`);
          const colLabels = arr.map((_, i) => String(i));
          const views = (extra, rng) => [
            { kind: 'array', label: 'A', items: arr, states: extra && extra.arr, ranges: rng },
            { kind: 'grid', label: 'sp[k][i] = min of the 2^k elements starting at i', cells, rowLabels, colLabels, states: Object.assign({}, states, extra && extra.grid) },
          ];
          for (let i = 0; i < n; i++) cells[0][i] = arr[i];
          yield { line: 2, msg: 'Level 0: a block of 1 item is just that item.', vars: { n, K }, views: views() };
          for (let k = 1; k <= K; k++) {
            sp.push([]);
            const half = 1 << (k - 1);
            for (let i = 0; i + (1 << k) <= n; i++) {
              const a1 = sp[k - 1][i], a2 = sp[k - 1][i + half];
              yield {
                line: [4, 5], msg: `Block A[${i}..${i + (1 << k) - 1}]: smaller of its two halves, min(${a1}, ${a2}) = <b>${Math.min(a1, a2)}</b>.`,
                vars: { k, i }, views: views({ grid: { [`${k},${i}`]: 'current', [`${k - 1},${i}`]: 'compare', [`${k - 1},${i + half}`]: 'compare' }, arr: Object.fromEntries(util.range(1 << k).map((d) => [i + d, 'visited'])) }),
              };
              sp[k][i] = Math.min(a1, a2);
              cells[k][i] = sp[k][i];
            }
            yield { line: 3, msg: `Level ${k} done: ${sp[k].length} blocks of ${1 << k} items.`, vars: { k }, views: views() };
          }
          const len = r - l + 1;
          const kk = Math.floor(Math.log2(len));
          yield { line: 7, msg: `Query [${l}, ${r}] has ${len} items. Biggest power of 2 that fits: ${1 << kk}. Use two blocks of ${1 << kk}.`, vars: { l, r, len, k: kk }, views: views({}, [{ from: l, to: r, state: 'current', label: 'query' }]) };
          const s1 = l, s2 = r - (1 << kk) + 1;
          const v1 = sp[kk][s1], v2 = sp[kk][s2];
          yield { line: 8, msg: `Left block starts at ${s1}: A[${s1}..${s1 + (1 << kk) - 1}] has min ${v1}.`, vars: { left: v1 }, views: views({ grid: { [`${kk},${s1}`]: 'found' } }, [{ from: s1, to: s1 + (1 << kk) - 1, state: 'found', label: 'left' }]) };
          yield { line: 8, msg: `Right block ends at ${r}: A[${s2}..${r}] has min ${v2}.`, vars: { left: v1, right: v2 }, views: views({ grid: { [`${kk},${s1}`]: 'found', [`${kk},${s2}`]: 'found' } }, [{ from: s1, to: s1 + (1 << kk) - 1, state: 'found', label: 'left' }, { from: s2, to: r, state: 'pivot', label: 'right' }]) };
          const ans = Math.min(v1, v2);
          const brute = Math.min(...arr.slice(l, r + 1));
          yield { line: 8, msg: `Answer = min(${v1}, ${v2}) = <b>${ans}</b>. ${s2 <= s1 + (1 << kk) - 1 && s2 > s1 ? 'The blocks overlap, which is fine for min. ' : ''}Check by scanning: ${brute}.`, vars: { answer: ans }, views: views({ grid: { [`${kk},${s1}`]: 'done', [`${kk},${s2}`]: 'done' } }, [{ from: l, to: r, state: 'done', label: 'min = ' + ans }]) };
        },
      },
    ],

    quiz: [
      { q: 'For n = 1000 elements, roughly how many entries does a sparse table store?', options: ['1000', 'About 10,000 (n log n)', 'About 1,000,000 (n²)', 'About 4000'], answer: 1, explain: 'There are about log2(1000) = 10 levels with up to n entries each, so ~n log n.' },
      { q: 'What does <code>sp[k][i]</code> store?', options: ['The minimum of A[0..i]', 'The minimum of A[i..i+k]', 'The sum of 2^k elements ending at i', 'The minimum of the 2<sup>k</sup> elements starting at i'], answer: 3, explain: 'Level k holds the minima of blocks of length 2^k starting at each valid i.' },
      { q: 'A = [5, 2, 4, 7, 6, 3, 1, 8], query [1, 6]. Which blocks does the query use?', options: ['k = 2: blocks A[1..4] and A[3..6]', 'k = 3: blocks A[1..8] and A[0..7]', 'k = 2: blocks A[1..4] and A[2..5]', 'k = 1: blocks A[1..2] and A[5..6]'], answer: 0, explain: 'len = 6, k = floor(log2 6) = 2, block length 4: one starts at l = 1 (A[1..4]), one ends at r = 6 (A[3..6]). Answer min(2, 1) = 1.' },
      { q: 'Why can the two query blocks safely overlap for a minimum?', options: ['The array is sorted', 'min is idempotent: counting an element twice does not change the result', 'Overlap is only fine for sums', 'They never actually overlap'], answer: 1, explain: 'min(x, x) = x, so duplicates do not matter. For sum, overlap would double count.' },
      { q: 'What are the build and query times of a sparse table?', options: ['O(n) and O(log n)', 'O(n log n) and O(1)', 'O(n²) and O(1)', 'O(n log n) and O(log n)'], answer: 1, explain: 'Each of ~log n levels is built in O(n); a query is two lookups and a min.' },
      { q: 'A = [5, 2, 4, 7]. What is level 1 of the table (<code>sp[1]</code>)?', options: ['[2, 2, 4]', '[2, 4, 7]', '[5, 2, 4]', '[2, 2, 7]'], answer: 0, explain: 'sp[1][i] = min(A[i], A[i+1]): min(5,2)=2, min(2,4)=2, min(4,7)=4.' },
      { q: 'When should you NOT use a sparse table?', options: ['Static array with many min queries', 'Range gcd queries on a static array', 'LCA via Euler tour', 'The array has frequent point updates'], answer: 3, explain: 'An update invalidates O(n) table cells, so rebuild cost is O(n log n) per update. Use a segment tree instead.' },
      { q: 'For a range of length 13, which block length 2<sup>k</sup> does the query use?', options: ['4', '16', '8', '13'], answer: 2, explain: 'k = floor(log2 13) = 3, so blocks of length 8. Two blocks of 8 cover 13 elements with overlap 3. 16 would exceed the range.' },
    ],

    problems: [
      { title: 'Range Minimum Query (GfG)', url: 'https://www.geeksforgeeks.org/problems/range-minimum-query/1', difficulty: 'Medium', note: 'Pure RMQ; try both a sparse table and a segment tree.' },
      { title: 'Static Range Minimum Queries (CSES)', url: 'https://cses.fi/problemset/task/1647', difficulty: 'Medium', note: 'The textbook sparse-table task: n, q up to 2e5.' },
      { title: 'Sliding Window Maximum', url: 'https://leetcode.com/problems/sliding-window-maximum/', difficulty: 'Hard', note: 'Doable with a sparse table (range max), but a monotonic deque is O(n); compare.' },
      { title: 'Lowest Common Ancestor of a Binary Tree', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', difficulty: 'Medium', note: 'Simple recursion here, but Euler tour + sparse table gives O(1) LCA for many queries.' },
      { title: 'Maximum Width Ramp', url: 'https://leetcode.com/problems/maximum-width-ramp/', difficulty: 'Medium', note: 'Range-min / range-max ideas; stack solution also works.' },
      { title: 'Kth Ancestor of a Tree Node', url: 'https://leetcode.com/problems/kth-ancestor-of-a-tree-node/', difficulty: 'Hard', note: 'Binary lifting: the same doubling table idea on a tree.' },
      { title: 'Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit', url: 'https://leetcode.com/problems/longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit/', difficulty: 'Medium', note: 'Range max - range min within a window; sparse table + two pointers, or two deques.' },
    ],
  });

})();
