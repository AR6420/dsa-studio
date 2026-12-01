// Unit: trees  (binary-tree-basics, tree-traversals, tree-recursion, bst, avl-tree)
(function () {
  const { util } = DSA;

  // ---------- shared helpers (level-order parsing, tree building, random trees) ----------
  const NUL = /^(null|none|nil|#|n|-)$/i;
  function parseTree(s) {
    const toks = String(s).split(/[\s,]+/).filter(Boolean);
    if (!toks.length) throw new Error('Enter a level-order list such as 1,2,3,null,4 (use null for a missing child).');
    const arr = toks.map((t) => {
      if (NUL.test(t)) return null;
      const x = Number(t);
      if (!Number.isFinite(x)) throw new Error('"' + t + '" is not a number or null.');
      return x;
    });
    if (arr[0] === null) throw new Error('The first entry is the root and cannot be null.');
    if (arr.filter((x) => x !== null).length > 15) throw new Error('Please use at most 15 nodes.');
    if (arr.length > 63) throw new Error('List too long.');
    return arr;
  }
  // Level-order list -> {id,label,left,right} tree (LeetCode convention). ids are creation order 0,1,2...
  function makeTree(s) {
    const arr = parseTree(s);
    let id = 0;
    const mk = (v) => ({ id: id++, label: v, left: null, right: null });
    const root = mk(arr[0]);
    const q = [root];
    let i = 1;
    while (q.length && i < arr.length) {
      const n = q.shift();
      if (i < arr.length) { if (arr[i] !== null) { n.left = mk(arr[i]); q.push(n.left); } i++; }
      if (i < arr.length) { if (arr[i] !== null) { n.right = mk(arr[i]); q.push(n.right); } i++; }
    }
    return root;
  }
  // random tree (BST-shaped on distinct values, so it is also a valid BST) -> level-order string
  function randTreeStr(lo, hi) {
    const n = util.randInt(lo, hi);
    const vals = util.randDistinct(n, 1, 50);
    let root = null;
    for (const v of vals) {
      const node = { v, l: null, r: null };
      if (!root) { root = node; continue; }
      let c = root;
      for (;;) {
        const side = v < c.v ? 'l' : 'r';
        if (!c[side]) { c[side] = node; break; }
        c = c[side];
      }
    }
    const out = [];
    const q = [root];
    while (q.length) {
      const x = q.shift();
      if (!x) { out.push('null'); continue; }
      out.push(x.v);
      q.push(x.l, x.r);
    }
    while (out.length && out[out.length - 1] === 'null') out.pop();
    return out.join(',');
  }
  const findByValue = (root, v) => {
    const q = [root];
    while (q.length) { const n = q.shift(); if (!n) continue; if (n.label === v) return n; q.push(n.left, n.right); }
    return null;
  };
  const allNodes = (root) => { const out = []; (function w(n) { if (!n) return; out.push(n); w(n.left); w(n.right); })(root); return out; };

  // =====================================================================================
  // 1. binary-tree-basics
  // =====================================================================================
  DSA.topic({
    id: 'binary-tree-basics',
    title: 'Binary Tree Basics',
    level: 'beginner',
    minutes: 40,
    summary: 'Nodes with at most two children: the vocabulary (root, leaf, depth, height), the shapes (full, complete, perfect, balanced), and how a tree lives in memory.',
    tags: ['tree', 'binary tree', 'terminology', 'height', 'complete tree'],
    prereqs: ['recursion', 'arrays-basics'],

    glance: {
      idea: 'A tree is <b>nodes with at most two children</b> (left and right). Every node is the root of a smaller tree, so tree code is recursive, and most operations cost the tree\'s <b>height</b>.',
      analogy: 'a family tree or a folder structure: one top item, and each item can hold up to two items below it.',
      steps: [
        'A node stores a value plus a <code>left</code> and a <code>right</code> link (or null for "no child").',
        'The tree is just a link to its <b>root</b>. Empty tree = null root.',
        '<code>height(node)</code> = 1 + the taller child\'s height; a null child counts as -1.',
        '<b>full</b> = 0 or 2 children each; <b>complete</b> = filled left to right; <b>perfect</b> = every level full; <b>balanced</b> = subtree heights differ by at most 1.',
        'A complete tree fits in an array: children of <code>i</code> are <code>2i+1</code> and <code>2i+2</code>; parent is <code>(i-1)//2</code>. n nodes = n-1 edges.',
      ],
      when: [
        'Data with a hierarchy: folders, HTML, org charts, game moves.',
        'The problem says "root", "leaf", "depth", "height" or gives a level-order list like <code>[1,2,3,null,4]</code>.',
        'A heap or priority queue: it is a complete tree stored in an array.',
      ],
      gotchas: [
        'Height of an empty tree is -1 (edges) or 0 (nodes): pick one and stay consistent.',
        'Depth counts down from the root; height counts down to the deepest leaf. Not the same thing.',
        'A skewed tree is a linked list: height n, so O(height) becomes O(n).',
        'Full, complete and perfect are three different properties.',
      ],
    },
    story: [
      { title: 'Why not just a list?', html: `<p class="big">Some data has "things inside things".</p><div class="eg">Folder
 ├─ Photos
 └─ Docs</div><p>A list cannot show that. A <dfn title="data shaped like an upside-down tree: one top item, items hanging below it">tree</dfn> can.</p>` },
      { title: 'The node', html: `<p>A <b>binary tree</b> is built from <dfn title="one box holding a value and two links">nodes</dfn>. Each node has at most <b>two children</b>: left and right.</p><div class="eg">    8        8 = root (the top)
   / \\       3, 10 = its children
  3   10     3 and 10 have no children, so they are leaves</div>` },
      { title: 'Depth and height', html: `<p><b>Depth</b> = steps down from the root to a node. <b>Height</b> = steps from a node down to its deepest leaf.</p><div class="eg">root 8: depth 0, height 1
leaf 3: depth 1, height 0</div><p>Every node except the root has one link up to its parent. So 7 nodes always have <b>6</b> links.</p>` },
      { title: 'It repeats inside itself', html: `<p class="big">Every node is the top of a smaller tree.</p><p>So to solve a tree problem: handle <b>this node</b>, then ask the <b>left</b> and <b>right</b> subtrees the same question. An empty spot is the stopping point.</p><div class="eg">height(empty spot) = -1   (so a leaf comes out as 0)
height(node) = 1 + max(height(left), height(right))</div>` },
      { title: 'Shapes to name', html: `<ul><li><b>Full</b>: every node has 0 or 2 children.</li><li><b>Perfect</b>: every level is completely filled.</li><li><b>Complete</b>: filled left to right, no gaps.</li><li><b>Balanced</b>: left and right sides are almost the same height.</li><li><b>Skewed</b>: a single chain, like a list.</li></ul><p>Balanced trees are short; skewed trees are tall.</p>` },
      { title: 'A tree inside an array', html: `<p>A <b>complete</b> tree needs no links. Store it level by level in an array.</p><div class="eg">index: 0 1  2  3 4
value: 8 3 10  1 6
children of i: 2i+1 and 2i+2
i=1 (value 3): children at 3, 4 = values 1, 6</div>` },
      { title: 'Cost: it is all about height', html: `<p>Walking from the top to the bottom costs the height.</p><div class="eg">balanced, 1,000,000 nodes: height ≈ 20
skewed,   1,000,000 nodes: height = 999,999</div><p>Press <b>Play</b> to see heights get computed, then try the array layout tab.</p>` },
    ],

    lesson: [
      {
        h: 'Why trees at all?',
        html: `<p>Arrays and linked lists are <b>linear</b>: every element has one successor. Real data is often <b>hierarchical</b>: a file system (folders inside folders), an HTML page (elements inside elements), a company org chart, the moves of a game, the way a recursive function calls itself. A <b>tree</b> models exactly this: one starting point, and every item hangs below exactly one parent.</p>
        <p>A <b>binary tree</b> is the simplest useful tree: each node has <b>at most two children</b>, called <code>left</code> and <code>right</code>. A node is just a small record:</p>
        <pre>Node { val, left, right }      // left/right are pointers (or null = "no child")</pre>
        <p>A tree is then nothing but a pointer to its <b>root</b> node. An empty tree is a null root. That recursive nature is the single most important fact about trees: <b>every node is itself the root of a smaller tree</b> (its <i>subtree</i>). Almost every tree algorithm is "do something at this node, then trust the recursion for the left and right subtrees".</p>
        <div class="callout">If you remember only one sentence: <b>a binary tree is either empty, or a root with a left binary tree and a right binary tree.</b> This definition is itself recursive, which is why the code is recursive.</div>`,
      },
      {
        h: 'The vocabulary (learn it once, never be confused again)',
        html: `<table><tr><th>Term</th><th>Meaning</th></tr>
        <tr><td><b>root</b></td><td>the top node, the only node with no parent</td></tr>
        <tr><td><b>parent / child / sibling</b></td><td>an edge connects a parent to its child; siblings share a parent</td></tr>
        <tr><td><b>leaf</b></td><td>a node with no children</td></tr>
        <tr><td><b>internal node</b></td><td>a node with at least one child</td></tr>
        <tr><td><b>ancestor / descendant</b></td><td>anything on the path up to the root / anything in the subtree below</td></tr>
        <tr><td><b>depth of a node</b></td><td>number of <i>edges</i> from the root down to it (root has depth 0)</td></tr>
        <tr><td><b>height of a node</b></td><td>number of edges on the longest downward path to a leaf (a leaf has height 0)</td></tr>
        <tr><td><b>height of the tree</b></td><td>height of the root = depth of the deepest leaf</td></tr>
        <tr><td><b>level</b></td><td>all nodes with the same depth</td></tr></table>
        <p><b>Depth looks up, height looks down.</b> Depth counts the way to the root; height counts the way to the deepest leaf. Beware: some books and many interview problems count height in <i>nodes</i> instead of edges (so a single node has height 1 and the empty tree has height 0). Always check which convention a problem uses. In this lesson's visualizer, the height of an empty tree is <code>-1</code>, so a leaf gets <code>1 + max(-1, -1) = 0</code>. In the next topic we switch to the node-count convention (null = 0) because it makes some formulas shorter; the two differ by exactly 1.</p>
        <p>Two counting facts you will use constantly: a tree with <code>n</code> nodes has exactly <code>n - 1</code> edges (every node except the root has exactly one edge to its parent), and a binary tree of height <code>h</code> has at most <code>2^(h+1) - 1</code> nodes (level <code>d</code> holds at most <code>2^d</code> nodes: 1 + 2 + 4 + ... + 2^h).</p>`,
      },
      {
        h: 'Shapes: full, complete, perfect, balanced, degenerate',
        html: `<p>The <b>shape</b> of a tree decides how fast operations are, because most operations walk one root-to-leaf path and cost O(height). Names that people mix up:</p>
        <ul>
        <li><b>Full</b> (a.k.a. proper): every node has <b>0 or 2</b> children, never exactly 1.</li>
        <li><b>Perfect</b>: all internal nodes have 2 children <i>and</i> all leaves are at the same depth. It has exactly <code>2^(h+1) - 1</code> nodes.</li>
        <li><b>Complete</b>: every level is completely filled except possibly the last, and the last level is filled <b>from the left</b> with no gaps. Binary heaps are complete trees.</li>
        <li><b>Balanced</b> (height-balanced): for <i>every</i> node, the heights of its two subtrees differ by at most 1. A balanced tree with n nodes has height O(log n).</li>
        <li><b>Degenerate / skewed</b>: every node has one child; the tree is really a linked list, height n - 1.</li></ul>
        <p>These are independent properties. <code>1, 2, 3, null, null, 4, 5</code> is <i>full</i> (every node has 0 or 2 children) but not complete (a gap in the second level). <code>1, 2, 3, 4</code> is <i>complete</i> but not full (node 2 has only a left child). Perfect implies full, complete and balanced.</p>
        <p><b>Why shape matters:</b> a perfect tree with a million nodes has height about 20, so a root-to-leaf walk is 20 steps. A skewed tree with a million nodes has height 999 999: the same code takes a million steps (and a recursive version overflows the stack). Self-balancing trees (the AVL topic later in this unit) exist purely to keep the height near log n.</p>`,
      },
      {
        h: 'Worked example: computing height, leaves and shape',
        html: `<p>Take the level-order list <code>1, 2, 3, 4, 5, null, 6, 7</code>. The convention (used by LeetCode and by this app) is: read values left to right, assign them to the children of already-placed nodes in queue order, <code>null</code> means "no child here".</p>
        <pre>        1
       / \\
      2   3
     / \\   \\
    4   5   6
   /
  7</pre>
        <p>Height is computed <b>bottom-up</b> (postorder): a node cannot know its height before its children know theirs.</p>
        <table><tr><th>Node</th><th>height(left)</th><th>height(right)</th><th>height = 1 + max</th></tr>
        <tr><td>7 (leaf)</td><td>-1</td><td>-1</td><td>0</td></tr>
        <tr><td>4</td><td>0 (node 7)</td><td>-1</td><td>1</td></tr>
        <tr><td>5 (leaf)</td><td>-1</td><td>-1</td><td>0</td></tr>
        <tr><td>2</td><td>1</td><td>0</td><td>2</td></tr>
        <tr><td>6 (leaf)</td><td>-1</td><td>-1</td><td>0</td></tr>
        <tr><td>3</td><td>-1</td><td>0</td><td>1</td></tr>
        <tr><td>1 (root)</td><td>2</td><td>1</td><td>3</td></tr></table>
        <p>So the tree has 7 nodes, 3 leaves (7, 5, 6), height 3. Is it balanced? Node 3 has left height -1 and right height 0: differ by 1, fine. Node 2: 1 vs 0, fine. Root: 2 vs 1, fine. Yes, balanced. Full? Node 4 has only a left child: no. Complete? Node 3 has no left child while a deeper node (7) exists: no. Run the visualizer to watch each height appear as a note next to its node.</p>`,
      },
      {
        h: 'How a tree is stored: pointers or an array',
        html: `<p><b>Pointer (linked) representation</b> is the default: a node object with <code>left</code> and <code>right</code> references. Flexible, any shape, insert/delete by re-linking.</p>
        <p><b>Array representation</b> works beautifully for <i>complete</i> trees. Put the root at index 0 and lay the levels out one after another. Then no pointers are needed, because the family relations are pure arithmetic (0-based):</p>
        <table><tr><th>Relation</th><th>Index</th></tr>
        <tr><td>left child of i</td><td><code>2i + 1</code></td></tr>
        <tr><td>right child of i</td><td><code>2i + 2</code></td></tr>
        <tr><td>parent of i (i &gt; 0)</td><td><code>floor((i - 1) / 2)</code></td></tr></table>
        <p>(With 1-based indexing the formulas are the prettier <code>2i</code>, <code>2i+1</code>, <code>i/2</code>.) This is exactly how a <b>binary heap</b> is stored. For a non-complete tree an array would need lots of empty slots (a skewed tree of n nodes would need 2^n slots), so use pointers there. Try the second visualizer tab: append values and ask for the relatives of an index.</p>
        <p><b>Serializing</b> a tree to text (as in the visualizer inputs) is usually done in level order with explicit <code>null</code>s; this is the "LeetCode format".</p>`,
      },
      {
        h: 'Edge cases, common bugs, and spotting trees in interviews',
        html: `<ul>
        <li><b>The empty tree.</b> <code>root == null</code> is a valid input. Handle it first (<code>if not root: return ...</code>) and decide what the answer is (height -1 or 0? count 0).</li>
        <li><b>Single node.</b> Both children are null. This is the base case that catches off-by-one errors in height.</li>
        <li><b>Skewed trees.</b> Recursion depth equals n. In Python the default limit (about 1000) can crash on 10^5 nodes; in Java/C++ deep recursion can overflow the stack. Mention an iterative version when constraints are large.</li>
        <li><b>Null checks.</b> Never write <code>node.left.val</code> without first checking <code>node.left</code>. The most common tree bug is a null dereference.</li>
        <li><b>Edge vs node counting</b> for height/diameter/depth: read the statement carefully.</li></ul>
        <p><b>Recognising tree problems.</b> The input is literally a <code>TreeNode root</code>; or the statement says "hierarchy", "parent", "ancestor", "subtree", "path from root"; or it is a decision process that branches (game trees, subsets). For trees, ask two questions: <i>what do I need to know from the left subtree and from the right subtree</i>, and <i>how do I combine them at this node?</i> That is the whole technique; the next topics build on it.</p>`,
      },
    ],
    takeaways: [
      'A binary tree is empty, or a root plus a left and a right binary tree: recursion mirrors the structure.',
      'Depth counts edges down from the root; height counts edges down to the deepest leaf. A tree with n nodes has n - 1 edges.',
      'Full (0 or 2 children), complete (filled left to right), perfect (all levels full), balanced (subtree heights differ by at most 1) are different properties.',
      'Most operations cost O(height): about log n if balanced, n if skewed.',
      'Complete trees fit in an array: children of i are 2i+1 and 2i+2, parent is floor((i-1)/2).',
    ],

    pseudocode: [
      'height(node):                     // postorder: children first',
      '  if node is null: return -1',
      '  hl = height(node.left)',
      '  hr = height(node.right)',
      '  node.height = 1 + max(hl, hr)',
      '  if hl == -1 and hr == -1: leaves += 1',
      '  nodes += 1; return node.height',
      'then classify the tree: full / complete / perfect / balanced',
    ],

    code: {
      python: `
from collections import deque

class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(level):
    """LeetCode-style level-order list (None = missing child) -> root."""
    if not level or level[0] is None:
        return None
    root = Node(level[0])
    q, i = deque([root]), 1
    while q and i < len(level):
        node = q.popleft()
        if i < len(level) and level[i] is not None:
            node.left = Node(level[i]); q.append(node.left)
        i += 1
        if i < len(level) and level[i] is not None:
            node.right = Node(level[i]); q.append(node.right)
        i += 1
    return root

def height(n):                     # edges; empty tree = -1
    return -1 if n is None else 1 + max(height(n.left), height(n.right))

def count(n):
    return 0 if n is None else 1 + count(n.left) + count(n.right)

def leaves(n):
    if n is None: return 0
    if n.left is None and n.right is None: return 1
    return leaves(n.left) + leaves(n.right)

def is_full(n):                    # every node has 0 or 2 children
    if n is None: return True
    if (n.left is None) != (n.right is None): return False
    return is_full(n.left) and is_full(n.right)

def is_complete(root):             # level order: once a gap appears, no node may follow
    q, gap = deque([root]), False
    while q:
        n = q.popleft()
        if n is None: gap = True
        else:
            if gap: return False
            q.append(n.left); q.append(n.right)
    return True

def is_perfect(root):
    return count(root) == 2 ** (height(root) + 1) - 1

t = build([1, 2, 3, 4, 5, None, 6, 7])
assert (count(t), leaves(t), height(t)) == (7, 3, 3)
assert not is_full(t) and not is_complete(t) and not is_perfect(t)
assert is_perfect(build([1, 2, 3, 4, 5, 6, 7])) and is_complete(build([1, 2, 3, 4]))
print("nodes", count(t), "leaves", leaves(t), "height", height(t))
`,
      java: `
import java.util.*;

public class TreeBasics {
    static class Node {
        int val; Node left, right;
        Node(int v) { val = v; }
    }

    // LeetCode-style level order, null = missing child
    static Node build(Integer[] level) {
        if (level.length == 0 || level[0] == null) return null;
        Node root = new Node(level[0]);
        Deque<Node> q = new ArrayDeque<>();
        q.add(root);
        int i = 1;
        while (!q.isEmpty() && i < level.length) {
            Node n = q.poll();
            if (i < level.length && level[i] != null) { n.left = new Node(level[i]); q.add(n.left); }
            i++;
            if (i < level.length && level[i] != null) { n.right = new Node(level[i]); q.add(n.right); }
            i++;
        }
        return root;
    }

    static int height(Node n) { return n == null ? -1 : 1 + Math.max(height(n.left), height(n.right)); }
    static int count(Node n) { return n == null ? 0 : 1 + count(n.left) + count(n.right); }

    static int leaves(Node n) {
        if (n == null) return 0;
        if (n.left == null && n.right == null) return 1;
        return leaves(n.left) + leaves(n.right);
    }

    static boolean isComplete(Node root) {
        Deque<Node> q = new LinkedList<>();   // LinkedList allows null elements; ArrayDeque does not
        q.add(root);
        boolean gap = false;
        while (!q.isEmpty()) {
            Node n = q.poll();
            if (n == null) { gap = true; continue; }
            if (gap) return false;
            q.add(n.left);
            q.add(n.right);
        }
        return true;
    }

    public static void main(String[] args) {
        Node t = build(new Integer[]{1, 2, 3, 4, 5, null, 6, 7});
        System.out.println(count(t) + " nodes, " + leaves(t) + " leaves, height " + height(t));
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int val; Node *left = nullptr, *right = nullptr;
    Node(int v) : val(v) {}
};

const int NIL = INT_MIN;   // marks a missing child in the level-order input

Node* build(const vector<int>& level) {
    if (level.empty() || level[0] == NIL) return nullptr;
    Node* root = new Node(level[0]);
    queue<Node*> q; q.push(root);
    size_t i = 1;
    while (!q.empty() && i < level.size()) {
        Node* n = q.front(); q.pop();
        if (i < level.size() && level[i] != NIL) { n->left = new Node(level[i]); q.push(n->left); }
        i++;
        if (i < level.size() && level[i] != NIL) { n->right = new Node(level[i]); q.push(n->right); }
        i++;
    }
    return root;
}

int height(Node* n) { return n ? 1 + max(height(n->left), height(n->right)) : -1; }
int count(Node* n)  { return n ? 1 + count(n->left) + count(n->right) : 0; }
int leaves(Node* n) {
    if (!n) return 0;
    if (!n->left && !n->right) return 1;
    return leaves(n->left) + leaves(n->right);
}

bool isComplete(Node* root) {
    queue<Node*> q; q.push(root);
    bool gap = false;
    while (!q.empty()) {
        Node* n = q.front(); q.pop();
        if (!n) { gap = true; continue; }
        if (gap) return false;
        q.push(n->left); q.push(n->right);
    }
    return true;
}

int main() {
    Node* t = build({1, 2, 3, 4, 5, NIL, 6, 7});
    cout << count(t) << " nodes, " << leaves(t) << " leaves, height " << height(t) << "\\n";
    cout << boolalpha << isComplete(t) << "\\n";   // false
}
`,
    },

    complexity: [
      { label: 'height / count / leaves (visit every node)', time: 'O(n)', space: 'O(h)', note: 'recursion stack = height; O(n) if skewed, O(log n) if balanced' },
      { label: 'is_complete (level-order)', time: 'O(n)', space: 'O(w)', note: 'w = widest level, up to n/2' },
      { label: 'walk one root-to-leaf path', time: 'O(h)', space: 'O(1)', note: 'the cost of search/insert in trees' },
      { label: 'array layout: parent/child lookup', time: 'O(1)', space: 'O(n)' },
    ],
    complexityNote: '<p>Anything that must look at every node is <b>O(n)</b>. Anything that follows a single path is <b>O(h)</b>, where <code>h</code> ranges from <code>log n</code> (balanced) to <code>n - 1</code> (skewed). That gap is the reason balanced trees exist.</p>',

    viz: [
      {
        title: 'Tree properties (height, leaves, shape)',
        legend: { current: 'node being worked on', done: 'height already computed', found: 'root, final answer' },
        inputs: [{ name: 'tree', label: 'Tree (level order, null = no child)', type: 'string', default: '1,2,3,4,5,null,6,7', placeholder: '1,2,3,null,4' }],
        presets: [
          { label: 'Perfect', values: { tree: '1,2,3,4,5,6,7' } },
          { label: 'Complete, not full', values: { tree: '1,2,3,4,5,6' } },
          { label: 'Full, not complete', values: { tree: '1,2,3,null,null,4,5' } },
          { label: 'Skewed (linked list)', values: { tree: '1,null,2,null,3,null,4' } },
          { label: 'Unbalanced', values: { tree: '1,2,3,4,null,null,null,5' } },
        ],
        random: () => ({ tree: randTreeStr(5, 11) }),
        run: function* ({ tree }) {
          const root = makeTree(tree);
          const heights = {}, notes = {}, states = {};
          let nodes = 0, leaves = 0;
          const F = (line, msg, extra) => ({
            line, msg,
            vars: Object.assign({ nodes, leaves }, extra || {}),
            views: [{ kind: 'tree', label: 'Binary tree (note on each node: h = height in edges)', root, states: Object.assign({}, states), notes: Object.assign({}, notes) }],
          });
          function* h(n) {
            states[n.id] = 'current';
            yield F(1, 'Visit <b>' + n.label + '</b>. Check its children first, then work out its height.');
            let hl = -1, hr = -1;
            if (n.left) hl = yield* h(n.left);
            if (n.right) hr = yield* h(n.right);
            states[n.id] = 'current';
            const ht = 1 + Math.max(hl, hr);
            heights[n.id] = ht; notes[n.id] = 'h=' + ht; nodes++;
            const leaf = !n.left && !n.right;
            if (leaf) leaves++;
            const side = (c, v) => (c ? v : v + ' (null)');
            yield F(leaf ? [2, 5, 6, 7] : [3, 4, 5, 7],
              leaf ? 'Node <b>' + n.label + '</b> is a <b>leaf</b> (no children), so its height is <b>0</b>.'
                : 'Node <b>' + n.label + '</b>: left height ' + side(n.left, hl) + ', right height ' + side(n.right, hr) + ', so height = 1 + max(' + hl + ', ' + hr + ') = <b>' + ht + '</b>.',
              { node: n.label, hl, hr, h: ht });
            states[n.id] = 'done';
            return ht;
          }
          const H = yield* h(root);
          // classify
          let full = true, balanced = true;
          (function w(n) {
            if (!n) return;
            if (!!n.left !== !!n.right) full = false;
            const a = n.left ? heights[n.left.id] : -1, b = n.right ? heights[n.right.id] : -1;
            if (Math.abs(a - b) > 1) balanced = false;
            w(n.left); w(n.right);
          })(root);
          let complete = true, gap = false;
          const q = [root];
          while (q.length) {
            const n = q.shift();
            if (!n) { gap = true; continue; }
            if (gap) { complete = false; break; }
            q.push(n.left, n.right);
          }
          const perfect = nodes === Math.pow(2, H + 1) - 1;
          const yn = (b) => (b ? '<b>yes</b>' : 'no');
          states[root.id] = 'found';
          yield {
            line: 8,
            msg: 'Done. <b>' + nodes + '</b> nodes, <b>' + leaves + '</b> leaves, height <b>' + H + '</b>.',
            vars: { nodes, leaves, height: H, full, complete, perfect, balanced },
            views: [
              { kind: 'tree', label: 'Binary tree', root, states: Object.assign({}, states), notes: Object.assign({}, notes) },
              { kind: 'text', html: '<p>Full (0 or 2 children everywhere): ' + yn(full) + '<br>Complete (filled left to right): ' + yn(complete) + '<br>Perfect (n = 2<sup>h+1</sup> - 1 = ' + (Math.pow(2, H + 1) - 1) + '): ' + yn(perfect) + '<br>Balanced (every node\'s subtree heights differ by at most 1): ' + yn(balanced) + '</p>' },
            ],
          };
        },
      },
      {
        title: 'Array layout of a complete tree',
        legend: { current: 'the parent / chosen node', found: 'new node or parent', frontier: 'left and right children', swap: 'about to be removed' },
        mode: 'ds',
        inputs: [{ name: 'init', label: 'Values in array order', type: 'numbers', default: '10, 20, 30, 40, 50, 60' }],
        init: ({ init }) => ({ a: init.slice(0, 15) }),
        render: (s) => ({
          msg: s.a.length ? 'A complete tree with ' + s.a.length + ' node(s) stored in an array: no pointers needed.' : 'Empty tree. Use Append to add the root.',
          views: arrViews(s.a, {}, {}),
        }),
        ops: [
          {
            label: 'Append', arg: { type: 'number', default: '70', label: 'value' },
            pseudocode: ['append(x):', '  A.push(x)                  // next free slot keeps the tree complete', '  parent index = floor((i - 1) / 2)'],
            run: function* (s, x) {
              if (s.a.length >= 15) { yield { line: 1, msg: 'Playground limit: 15 nodes.', views: arrViews(s.a, {}, {}) }; return; }
              yield { line: 1, msg: 'Add ' + x + ' in the first free slot: index <b>' + s.a.length + '</b>.', views: arrViews(s.a, {}, {}) };
              s.a.push(x);
              const i = s.a.length - 1;
              const st = { [i]: 'found' };
              if (i > 0) st[(i - 1) >> 1] = 'current';
              yield { line: [2, 3], msg: i === 0 ? '<b>' + x + '</b> becomes the root (index 0).' : '<b>' + x + '</b> is at index ' + i + '; its parent is index floor((' + i + ' - 1) / 2) = <b>' + ((i - 1) >> 1) + '</b> (value ' + s.a[(i - 1) >> 1] + ').', vars: { i, parent: i > 0 ? (i - 1) >> 1 : 'none' }, views: arrViews(s.a, st, i > 0 ? { i, parent: (i - 1) >> 1 } : { i }) };
            },
          },
          {
            label: 'Remove last',
            pseudocode: ['removeLast():', '  if A is empty: return', '  A.pop()                    // the last slot is always a leaf'],
            run: function* (s) {
              if (!s.a.length) { yield { line: 2, msg: 'The tree is empty: nothing to remove.', views: arrViews(s.a, {}, {}) }; return; }
              const i = s.a.length - 1;
              yield { line: 3, msg: 'The last slot (index ' + i + ', value ' + s.a[i] + ') is always a leaf, so it is safe to remove.', views: arrViews(s.a, { [i]: 'swap' }, { last: i }) };
              s.a.pop();
              yield { line: 3, msg: 'Removed. The tree is still complete.', views: arrViews(s.a, {}, {}) };
            },
          },
          {
            label: 'Show relatives of index', arg: { type: 'number', default: '1', label: 'index' },
            pseudocode: ['relatives(i):', '  parent = floor((i - 1) / 2)     // none for the root', '  left   = 2*i + 1', '  right  = 2*i + 2                // exists only if < n'],
            run: function* (s, x) {
              const n = s.a.length;
              if (!n) { yield { line: 1, msg: 'The tree is empty.', views: arrViews(s.a, {}, {}) }; return; }
              const i = ((x % n) + n) % n;
              const st = { [i]: 'current' };
              const ptr = { i };
              yield { line: 1, msg: 'Node at index <b>' + i + '</b> (value ' + s.a[i] + ')' + (i !== x ? ' (index ' + x + ' wrapped into 0..' + (n - 1) + ')' : '') + '.', views: arrViews(s.a, st, ptr) };
              if (i > 0) { const p = (i - 1) >> 1; st[p] = 'found'; ptr.parent = p; yield { line: 2, msg: 'parent = floor((' + i + ' - 1) / 2) = <b>' + p + '</b> (value ' + s.a[p] + ').', views: arrViews(s.a, st, ptr) }; }
              else yield { line: 2, msg: 'Index 0 is the root: it has no parent.', views: arrViews(s.a, st, ptr) };
              const l = 2 * i + 1, r = 2 * i + 2;
              if (l < n) { st[l] = 'frontier'; ptr.left = l; yield { line: 3, msg: 'left = 2*' + i + ' + 1 = <b>' + l + '</b> (value ' + s.a[l] + ').', views: arrViews(s.a, st, ptr) }; }
              else yield { line: 3, msg: 'left = 2*' + i + ' + 1 = ' + l + ' is beyond the last index ' + (n - 1) + ': no left child.', views: arrViews(s.a, st, ptr) };
              if (r < n) { st[r] = 'frontier'; ptr.right = r; yield { line: 4, msg: 'right = 2*' + i + ' + 2 = <b>' + r + '</b> (value ' + s.a[r] + ').', views: arrViews(s.a, st, ptr) }; }
              else yield { line: 4, msg: 'right = 2*' + i + ' + 2 = ' + r + ' is beyond the last index: no right child.', views: arrViews(s.a, st, ptr) };
            },
          },
        ],
      },
    ],

    quiz: [
      { q: 'A perfect binary tree has 15 nodes. What is its height (counted in edges)?', options: ['2', '4', '3', '7'], answer: 2, explain: 'A perfect tree of height h has 2^(h+1) - 1 nodes. 2^(h+1) - 1 = 15 gives h + 1 = 4, so h = 3.' },
      { q: 'A tree has n nodes. How many edges does it have?', options: ['n - 1', 'n', 'n + 1', '2n'], answer: 0, explain: 'Every node except the root has exactly one edge to its parent, so there are n - 1 edges.' },
      { q: 'In the 0-based array layout of a complete binary tree, where is the left child of the node at index i?', options: ['2i', 'i / 2', '2i + 2', '2i + 1'], answer: 3, explain: 'The root is index 0, its children are 1 and 2. In general the children of i are 2i + 1 and 2i + 2. (2i + 2 is the right child.)' },
      { q: 'Which statement defines a FULL binary tree?', options: ['Every level except the last is completely filled', 'Every node has either 0 or 2 children', 'All leaves are at the same depth', 'The height is at most log2(n)'], answer: 1, explain: 'Full means no node has exactly one child. The other options describe complete, perfect and balanced trees respectively.' },
      { q: 'What is the height (in edges) of a completely skewed binary tree with n nodes?', options: ['log n', 'n / 2', 'n - 1', '1'], answer: 2, explain: 'A skewed tree is a chain: the root-to-leaf path has n nodes and therefore n - 1 edges.' },
      { q: 'Level-order input 1, 2, 3, null, 4 builds which tree?', options: ['Not complete: node 2 has a right child but no left child', 'A complete tree', 'A perfect tree', 'A full tree'], answer: 0, explain: 'The list gives 1 children 2 and 3; then 2 gets left = null and right = 4. A node with only a right child violates "filled from the left", so it is not complete (and not full).' },
      { q: 'What are the time and extra space of computing the height of an n-node tree with the recursive postorder method?', options: ['O(n) time and O(1) space always', 'O(log n) time', 'O(n^2) time because heights are recomputed', 'O(n) time, O(h) stack space (O(n) when skewed)'], answer: 3, explain: 'Each node is visited once, so time is O(n). The recursion depth equals the height h, which is O(n) in the worst case.' },
    ],

    problems: [
      { title: 'Maximum Depth of Binary Tree', url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/', difficulty: 'Easy', note: '1 + max(depth(left), depth(right)); this problem counts nodes, so null = 0.' },
      { title: 'Same Tree', url: 'https://leetcode.com/problems/same-tree/', difficulty: 'Easy', note: 'Recurse on both trees in lockstep; both null is true, one null is false.' },
      { title: 'Invert Binary Tree', url: 'https://leetcode.com/problems/invert-binary-tree/', difficulty: 'Easy', note: 'Swap the children at every node, then recurse.' },
      { title: 'Symmetric Tree', url: 'https://leetcode.com/problems/symmetric-tree/', difficulty: 'Easy', note: 'Compare left.left with right.right and left.right with right.left.' },
      { title: 'Balanced Binary Tree', url: 'https://leetcode.com/problems/balanced-binary-tree/', difficulty: 'Easy', note: 'Return height or -1 for "unbalanced" in one postorder pass to stay O(n).' },
      { title: 'Count Complete Tree Nodes', url: 'https://leetcode.com/problems/count-complete-tree-nodes/', difficulty: 'Easy', note: 'Compare left-most and right-most depths; a perfect subtree has 2^h - 1 nodes, giving O(log^2 n).' },
      { title: 'Check Completeness of a Binary Tree', url: 'https://leetcode.com/problems/check-completeness-of-a-binary-tree/', difficulty: 'Medium', note: 'BFS and push nulls; after the first null no real node may appear.' },
    ],
  });

  // tree + array views for a complete tree stored in an array (ids = array indexes)
  function arrViews(a, states, pointers) {
    const mk = (i) => (i < a.length ? { id: i, label: a[i], left: mk(2 * i + 1), right: mk(2 * i + 2) } : null);
    return [
      { kind: 'tree', label: 'Tree view', root: a.length ? mk(0) : null, states },
      { kind: 'array', label: 'Array (index = position in level order)', items: a, states, pointers },
    ];
  }

  // =====================================================================================
  // 2. tree-traversals
  // =====================================================================================
  DSA.topic({
    id: 'tree-traversals',
    title: 'Tree Traversals',
    level: 'beginner',
    minutes: 45,
    summary: 'Visit every node in a systematic order: preorder, inorder, postorder (depth-first) and level-order (breadth-first), recursively and iteratively.',
    tags: ['tree', 'traversal', 'DFS', 'BFS', 'preorder', 'inorder', 'postorder', 'level order'],
    prereqs: ['binary-tree-basics', 'stack', 'queue'],

    glance: {
      idea: 'Visit every node exactly once. <b>DFS</b> dives deep first (pre / in / post order = when you "visit" the node relative to its children); <b>BFS</b> goes level by level with a queue.',
      analogy: 'exploring a building: DFS goes down one corridor to the end before backing up; BFS checks every room on one floor before taking the stairs.',
      steps: [
        'Preorder: visit node, then left, then right.',
        'Inorder: left, then visit node, then right. On a BST this gives sorted order.',
        'Postorder: left, right, then visit node (children before parent).',
        'Level-order (BFS): put the root in a queue; repeat: pop, visit, push its children.',
        'Iterative inorder: push the left spine; pop, visit, then move to the right child. Iterative preorder: push right then left child.',
        'Cost: O(n) time for all four. Space: O(height) for DFS, O(widest level) for BFS.',
      ],
      when: [
        '"Sorted order from a BST", so inorder.',
        'Copy / serialize a tree, so preorder. Delete a tree or combine child answers (height, size), so postorder.',
        '"By level", "right side view", "minimum depth", so BFS.',
        'Recursion depth might overflow on a skewed tree, so go iterative.',
      ],
      gotchas: [
        'Mixing up the three orders: only the position of "visit" changes.',
        'BFS: record <code>len(queue)</code> before the inner loop or levels blur together.',
        'Recursive DFS uses O(height) stack: O(n) when skewed.',
        'Do not enqueue null children.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Visit every node once, in a sensible order.</p><div class="eg">    1
   / \\
  2   3</div><p>"Traversal" just means walking through all the nodes. The question is: <b>in what order?</b></p>` },
      { title: 'Dive deep first (DFS)', html: `<p><dfn title="Depth-First Search">DFS</dfn>: go down the left side as far as you can, then come back and try the right. The three orders differ only in <b>when you say "visit"</b>:</p><div class="eg">preorder  : node, left, right → 1 2 3
inorder   : left, node, right → 2 1 3
postorder : left, right, node → 2 3 1</div>` },
      { title: 'Why inorder is special', html: `<p>In a <dfn title="Binary Search Tree: smaller values on the left, bigger on the right">BST</dfn>, left is smaller and right is bigger. So inorder reads the keys <b>smallest to largest</b>.</p><div class="eg">    4
   / \\
  2   6    inorder → 2 4 6</div>` },
      { title: 'Level by level (BFS)', html: `<p>Use a <dfn title="line of items: first in, first out">queue</dfn>. Take the front node, visit it, add its children to the back.</p><div class="eg">queue [1] → visit 1, add 2 3
queue [2 3] → visit 2
queue [3] → visit 3</div><p>Top level first, then the next level down.</p>` },
      { title: 'The hidden stack', html: `<p>Recursive DFS works because the computer keeps a <b>call stack</b>: a pile of "come back here" notes. You can build the same pile yourself with a list and a loop instead of recursion. That is the <b>iterative</b> version.</p><p>A very tall tree means a very tall pile, which can run out of room (a "stack overflow" crash).</p>` },
      { title: 'Which one to pick', html: `<p class="big">Need sorted? Inorder. Need levels? BFS. Need children first? Postorder.</p><p>Every traversal touches each node once, so the work grows with the node count <i>n</i>: 1,000 nodes ≈ 1,000 steps (written <b>O(n)</b>). Press <b>Play</b> and watch the output line grow.</p>` },
    ],

    lesson: [
      {
        h: 'One walk, four orders',
        html: `<p>A <b>traversal</b> visits every node exactly once. Unlike an array there is no single "natural" order, so we choose one. There are two families:</p>
        <ul><li><b>Depth-first (DFS):</b> go as deep as possible before backing up. Three variants depending on <i>when</i> you handle the node relative to its two subtrees:
          <ul><li><b>Preorder</b>: node, left, right (<i>N L R</i>)</li><li><b>Inorder</b>: left, node, right (<i>L N R</i>)</li><li><b>Postorder</b>: left, right, node (<i>L R N</i>)</li></ul></li>
        <li><b>Breadth-first (BFS) / level-order:</b> all nodes at depth 0, then depth 1, then depth 2... using a <b>queue</b>.</li></ul>
        <p>The three DFS orders are literally the <b>same recursive function</b> with the "visit" line moved. That is the most useful way to remember them:</p>
        <pre>dfs(node):
  if node is null: return
  [visit here]  &lt;- PREORDER
  dfs(node.left)
  [visit here]  &lt;- INORDER
  dfs(node.right)
  [visit here]  &lt;- POSTORDER</pre>
        <p>The recursive DFS code is only a few lines, and each node is touched <b>three times</b> (arriving from the parent, coming back from the left subtree, coming back from the right subtree). The order you get depends on which of these three moments you "visit" at.</p>`,
      },
      {
        h: 'Worked example',
        html: `<pre>        4
       / \\
      2   6
     / \\ / \\
    1  3 5  7</pre>
        <table><tr><th>Order</th><th>Result</th><th>Reading</th></tr>
        <tr><td>Preorder</td><td><code>4 2 1 3 6 5 7</code></td><td>root first, then entire left subtree, then entire right subtree</td></tr>
        <tr><td>Inorder</td><td><code>1 2 3 4 5 6 7</code></td><td>sorted! (this tree is a BST)</td></tr>
        <tr><td>Postorder</td><td><code>1 3 2 5 7 6 4</code></td><td>children before parent; the root is always last</td></tr>
        <tr><td>Level-order</td><td><code>4 | 2 6 | 1 3 5 7</code></td><td>row by row</td></tr></table>
        <p>Trace of inorder for the left part: call <code>dfs(4)</code> &rarr; <code>dfs(2)</code> &rarr; <code>dfs(1)</code> &rarr; both children null, visit 1 &rarr; return to 2, visit 2 &rarr; <code>dfs(3)</code>, visit 3 &rarr; return to 4, visit 4, then the right subtree the same way. Step through the first visualizer tab and watch the <b>call stack</b> panel: its height at any moment is the depth of the current node.</p>`,
      },
      {
        h: 'What each order is good for',
        html: `<ul>
        <li><b>Preorder</b>: the node comes <i>before</i> its descendants. Use it to <b>copy</b> a tree, to <b>serialize</b> it (the root is first, so you can rebuild top-down), to print a directory listing, and for problems where information flows <i>downward</i> (pass the depth, the running sum, or the path to the children).</li>
        <li><b>Inorder</b>: for a <b>binary search tree</b> it yields the keys in sorted order. This is why "k-th smallest in a BST", "validate BST" and "BST iterator" are all inorder problems.</li>
        <li><b>Postorder</b>: children are done <i>before</i> the parent. Use it when a node's answer depends on its subtrees' answers: <b>height, size, diameter, deleting a tree</b> (free children before the parent), evaluating an expression tree. Most "return something from each subtree" recursion is postorder in disguise.</li>
        <li><b>Level-order</b>: anything phrased in terms of <b>levels</b> or <b>shortest distance from the root</b>: right-side view, zigzag, minimum depth, level averages, "connect next pointers".</li></ul>
        <p><b>Reconstruction:</b> inorder + preorder (or inorder + postorder) uniquely identify a tree with distinct values: the first preorder element is the root, and its position in the inorder list splits left from right. Preorder + postorder alone do <b>not</b> always determine the tree (a lone child could be left or right).</p>`,
      },
      {
        h: 'Iterative versions (explicit stack and queue)',
        html: `<p>Recursion uses the call stack; you can use your own <b>stack</b> instead. This matters when the tree can be very deep (a skewed tree of 10<sup>5</sup> nodes overflows Python's recursion limit) and it is a very common interview follow-up.</p>
        <p><b>Iterative inorder</b> (the classic):</p>
        <pre>cur = root; stack = []
while cur or stack:
    while cur:                 # dive as far left as possible
        stack.push(cur); cur = cur.left
    cur = stack.pop()          # leftmost unvisited node
    visit(cur)
    cur = cur.right            # then handle its right subtree</pre>
        <p>The stack holds exactly the ancestors whose left subtree we are currently inside. Iterative <b>preorder</b> is simpler: push root; pop a node, visit it, push its <i>right</i> then its <i>left</i> child (so left pops first). Iterative <b>postorder</b> trick: do a "root, right, left" preorder and reverse the result.</p>
        <p><b>Level-order</b> is naturally iterative: queue the root; repeatedly dequeue a node, visit it, enqueue its children. To separate levels, take <code>size = len(queue)</code> at the start of each round and process exactly <code>size</code> nodes.</p>
        <p><b>Morris traversal</b> does inorder in O(1) extra space by temporarily threading predecessor pointers; it is rarely required but good to have heard of.</p>`,
      },
      {
        h: 'Correctness, complexity, and bugs to avoid',
        html: `<p><b>Why it works.</b> Induction on the tree: the traversal of a tree is the traversal of its left subtree, plus the root, plus the traversal of its right subtree, in the order the variant specifies. Each node is visited exactly once, so time is <b>O(n)</b>.</p>
        <p><b>Space.</b> DFS uses O(h) for the call stack (h = height): O(log n) if balanced, O(n) if skewed. BFS uses O(w) for the queue, where w is the widest level (up to about n/2 for a perfect tree). So for a very deep, thin tree BFS is cheaper; for a bushy tree DFS is cheaper.</p>
        <div class="callout warn"><b>Common bugs:</b> forgetting the null base case (crash on leaves); in level-order, using <code>len(queue)</code> inside the loop condition instead of capturing it first (levels mix); pushing left before right in iterative preorder (gives the mirror order); returning from a helper but forgetting to append to the shared result list; visiting a node twice because the visit line is in two places.</div>
        <p><b>Interview signals:</b> "in order", "sorted", "k-th smallest" suggests inorder. "Level", "layer", "shortest path from root", "nearest" suggests BFS. "Subtree", "from the bottom", "combine the results of children" suggests postorder. "Path from root" suggests preorder with state passed down.</p>`,
      },
    ],
    takeaways: [
      'The three DFS orders are the same recursion; only the position of the visit line differs (before, between, after the two recursive calls).',
      'Inorder of a BST is sorted; postorder processes children first (heights, sizes, deletion); preorder is for copying/serializing and top-down state.',
      'Level-order uses a queue; capture the queue length at the start of each round to separate levels.',
      'Every traversal is O(n) time; DFS space is O(height), BFS space is O(widest level).',
      'Iterative DFS replaces the call stack with an explicit stack: dive left pushing, pop, visit, go right.',
    ],

    pseudocode: [
      'dfs(node):',
      '  if node is null: return',
      '  visit(node)            // PREORDER position',
      '  dfs(node.left)',
      '  visit(node)            // INORDER position',
      '  dfs(node.right)',
      '  visit(node)            // POSTORDER position',
      '  // return: leave the call stack',
    ],

    code: {
      python: `
from collections import deque

class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def preorder(n, out):
    if n is None: return
    out.append(n.val); preorder(n.left, out); preorder(n.right, out)

def inorder(n, out):
    if n is None: return
    inorder(n.left, out); out.append(n.val); inorder(n.right, out)

def postorder(n, out):
    if n is None: return
    postorder(n.left, out); postorder(n.right, out); out.append(n.val)

def inorder_iter(root):
    out, stack, cur = [], [], root
    while cur or stack:
        while cur:                 # dive left
            stack.append(cur); cur = cur.left
        cur = stack.pop()
        out.append(cur.val)
        cur = cur.right
    return out

def level_order(root):
    levels, q = [], deque([root] if root else [])
    while q:
        level = []
        for _ in range(len(q)):    # capture the size: exactly one level
            n = q.popleft()
            level.append(n.val)
            if n.left: q.append(n.left)
            if n.right: q.append(n.right)
        levels.append(level)
    return levels

t = Node(4, Node(2, Node(1), Node(3)), Node(6, Node(5), Node(7)))
a = []; preorder(t, a);  assert a == [4, 2, 1, 3, 6, 5, 7]
a = []; inorder(t, a);   assert a == [1, 2, 3, 4, 5, 6, 7]
a = []; postorder(t, a); assert a == [1, 3, 2, 5, 7, 6, 4]
assert inorder_iter(t) == [1, 2, 3, 4, 5, 6, 7]
assert level_order(t) == [[4], [2, 6], [1, 3, 5, 7]]
print("all traversals OK")
`,
      java: `
import java.util.*;

public class Traversals {
    static class Node {
        int val; Node left, right;
        Node(int v, Node l, Node r) { val = v; left = l; right = r; }
    }

    static void preorder(Node n, List<Integer> out) {
        if (n == null) return;
        out.add(n.val); preorder(n.left, out); preorder(n.right, out);
    }
    static void inorder(Node n, List<Integer> out) {
        if (n == null) return;
        inorder(n.left, out); out.add(n.val); inorder(n.right, out);
    }
    static void postorder(Node n, List<Integer> out) {
        if (n == null) return;
        postorder(n.left, out); postorder(n.right, out); out.add(n.val);
    }

    static List<Integer> inorderIter(Node root) {
        List<Integer> out = new ArrayList<>();
        Deque<Node> stack = new ArrayDeque<>();
        Node cur = root;
        while (cur != null || !stack.isEmpty()) {
            while (cur != null) { stack.push(cur); cur = cur.left; }   // dive left
            cur = stack.pop();
            out.add(cur.val);
            cur = cur.right;
        }
        return out;
    }

    static List<List<Integer>> levelOrder(Node root) {
        List<List<Integer>> levels = new ArrayList<>();
        if (root == null) return levels;
        Queue<Node> q = new ArrayDeque<>();
        q.add(root);
        while (!q.isEmpty()) {
            int size = q.size();               // capture: nodes in this level
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                Node n = q.poll();
                level.add(n.val);
                if (n.left != null) q.add(n.left);
                if (n.right != null) q.add(n.right);
            }
            levels.add(level);
        }
        return levels;
    }

    public static void main(String[] args) {
        Node t = new Node(4, new Node(2, new Node(1, null, null), new Node(3, null, null)),
                             new Node(6, new Node(5, null, null), new Node(7, null, null)));
        List<Integer> out = new ArrayList<>();
        inorder(t, out);
        System.out.println(out);                 // [1, 2, 3, 4, 5, 6, 7]
        System.out.println(levelOrder(t));       // [[4], [2, 6], [1, 3, 5, 7]]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int val; Node *left, *right;
    Node(int v, Node* l = nullptr, Node* r = nullptr) : val(v), left(l), right(r) {}
};

void preorder(Node* n, vector<int>& out) {
    if (!n) return;
    out.push_back(n->val); preorder(n->left, out); preorder(n->right, out);
}
void inorder(Node* n, vector<int>& out) {
    if (!n) return;
    inorder(n->left, out); out.push_back(n->val); inorder(n->right, out);
}
void postorder(Node* n, vector<int>& out) {
    if (!n) return;
    postorder(n->left, out); postorder(n->right, out); out.push_back(n->val);
}

vector<int> inorderIter(Node* root) {
    vector<int> out; stack<Node*> st; Node* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }   // dive left
        cur = st.top(); st.pop();
        out.push_back(cur->val);
        cur = cur->right;
    }
    return out;
}

vector<vector<int>> levelOrder(Node* root) {
    vector<vector<int>> levels;
    if (!root) return levels;
    queue<Node*> q; q.push(root);
    while (!q.empty()) {
        int size = q.size();                 // capture: nodes in this level
        vector<int> level;
        for (int i = 0; i < size; i++) {
            Node* n = q.front(); q.pop();
            level.push_back(n->val);
            if (n->left) q.push(n->left);
            if (n->right) q.push(n->right);
        }
        levels.push_back(level);
    }
    return levels;
}

int main() {
    Node* t = new Node(4, new Node(2, new Node(1), new Node(3)), new Node(6, new Node(5), new Node(7)));
    vector<int> out; inorder(t, out);
    for (int x : out) cout << x << " ";      // 1 2 3 4 5 6 7
    cout << "\\n" << levelOrder(t).size() << " levels\\n";
}
`,
    },

    complexity: [
      { label: 'Preorder / inorder / postorder (recursive)', time: 'O(n)', space: 'O(h)', note: 'call stack = tree height' },
      { label: 'Iterative inorder (explicit stack)', time: 'O(n)', space: 'O(h)' },
      { label: 'Level-order (queue)', time: 'O(n)', space: 'O(w)', note: 'w = widest level, up to n/2' },
      { label: 'Morris inorder', time: 'O(n)', space: 'O(1)', note: 'temporarily modifies pointers' },
    ],
    complexityNote: '<p>Each node is enqueued/pushed and visited a constant number of times, so all traversals are <b>O(n)</b>. Space is the only thing that differs: O(height) for DFS, O(width) for BFS.</p>',

    viz: [
      {
        title: 'DFS: preorder / inorder / postorder',
        legend: { current: 'node being explored now', frontier: 'waiting on the call stack', done: 'already visited', found: 'just visited' },
        inputs: [
          { name: 'tree', label: 'Tree (level order, null = no child)', type: 'string', default: '4,2,6,1,3,5,7', placeholder: '4,2,6,1,3,5,7' },
          { name: 'order', label: 'Order (preorder | inorder | postorder)', type: 'string', default: 'inorder' },
        ],
        presets: [
          { label: 'Preorder', values: { tree: '4,2,6,1,3,5,7', order: 'preorder' } },
          { label: 'Inorder (sorted)', values: { tree: '4,2,6,1,3,5,7', order: 'inorder' } },
          { label: 'Postorder', values: { tree: '4,2,6,1,3,5,7', order: 'postorder' } },
          { label: 'Uneven tree, postorder', values: { tree: '1,2,3,4,5,null,6,7', order: 'postorder' } },
        ],
        random: () => ({ tree: randTreeStr(5, 10), order: ['preorder', 'inorder', 'postorder'][util.randInt(0, 2)] }),
        run: function* ({ tree, order }) {
          const o = String(order).trim().toLowerCase();
          const mode = o.startsWith('pre') ? 'pre' : o.startsWith('post') ? 'post' : o.startsWith('in') ? 'in' : null;
          if (!mode) throw new Error('Order must be preorder, inorder or postorder.');
          const root = makeTree(tree);
          const stack = [], out = [], seen = new Set();
          const F = (line, msg, hot) => {
            const states = {};
            stack.forEach((n) => (states[n.id] = 'frontier'));
            seen.forEach((id) => (states[id] = 'done'));
            if (stack.length) states[stack[stack.length - 1].id] = 'current';
            if (hot !== undefined) states[hot] = 'found';
            return {
              line, msg,
              vars: { order: mode + 'order', depth: stack.length },
              views: [
                { kind: 'tree', label: 'Tree (blue = current, orange = waiting on the call stack, green = visited)', root, states },
                { kind: 'stack', label: 'Call stack (bottom to top)', items: stack.map((n) => 'dfs(' + n.label + ')') },
                { kind: 'array', label: 'Output so far', items: out.slice(), states: out.length ? { [out.length - 1]: 'found' } : {} },
              ],
            };
          };
          function* visit(n, line) {
            out.push(n.label); seen.add(n.id);
            yield F(line, 'Visit <b>' + n.label + '</b> now. Output so far: [' + out.join(', ') + '].', n.id);
          }
          function* dfs(n) {
            if (!n) { yield F(2, 'Empty spot: nothing here, go back up.'); return; }
            stack.push(n);
            yield F(1, 'Arrive at <b>' + n.label + '</b> (added to the call stack).');
            if (mode === 'pre') yield* visit(n, 3);
            yield F(4, 'Recurse into the <b>left</b> subtree of ' + n.label + (n.left ? '.' : ' (it is empty).'));
            yield* dfs(n.left);
            if (mode === 'in') yield* visit(n, 5);
            yield F(6, 'Recurse into the <b>right</b> subtree of ' + n.label + (n.right ? '.' : ' (it is empty).'));
            yield* dfs(n.right);
            if (mode === 'post') yield* visit(n, 7);
            yield F(8, 'Done with ' + n.label + '. Go back up to its parent.');
            stack.pop();
          }
          yield* dfs(root);
          yield F(8, 'Done. The ' + mode + 'order sequence is <b>[' + out.join(', ') + ']</b>.');
        },
      },
      {
        title: 'BFS: level-order (queue)',
        legend: { current: 'node just taken from queue', frontier: 'waiting in the queue', done: 'already visited' },
        pseudocode: [
          'q = [root]',
          'while q is not empty:',
          '  size = len(q)                    // exactly the nodes of this level',
          '  repeat size times:',
          '    node = q.popFront(); visit(node)',
          '    enqueue node.left, node.right (if not null)',
          '  record this level',
        ],
        inputs: [{ name: 'tree', label: 'Tree (level order, null = no child)', type: 'string', default: '3,9,20,null,null,15,7,1' }],
        presets: [
          { label: 'Classic', values: { tree: '3,9,20,null,null,15,7' } },
          { label: 'Perfect', values: { tree: '1,2,3,4,5,6,7' } },
          { label: 'Skewed', values: { tree: '1,null,2,null,3,null,4' } },
        ],
        random: () => ({ tree: randTreeStr(5, 11) }),
        run: function* ({ tree }) {
          const root = makeTree(tree);
          const q = [root], out = [], levels = [];
          const seen = new Set();
          let cur = null;
          const F = (line, msg, extra) => {
            const states = {};
            q.forEach((n) => (states[n.id] = 'frontier'));
            seen.forEach((id) => (states[id] = 'done'));
            if (cur) states[cur.id] = 'current';
            return {
              line, msg, vars: Object.assign({ levels: levels.length }, extra || {}),
              views: [
                { kind: 'tree', label: 'Tree (orange = in the queue)', root, states },
                { kind: 'queue', label: 'Queue (front to rear)', items: q.map((n) => n.label) },
                { kind: 'text', html: '<p>Levels so far: ' + (levels.length ? levels.map((l) => '[' + l.join(', ') + ']').join(' ') : '(none)') + '</p>' },
              ],
            };
          };
          yield F(1, 'Start with the root in the queue.');
          while (q.length) {
            const size = q.length;
            yield F([2, 3], 'Level ' + levels.length + ': the queue has <b>' + size + '</b> node(s). Handle exactly that many.', { size });
            const level = [];
            for (let i = 0; i < size; i++) {
              cur = q.shift(); out.push(cur.label); level.push(cur.label); seen.add(cur.id);
              yield F([4, 5], 'Take <b>' + cur.label + '</b> from the front of the queue and visit it.', { node: cur.label, size });
              const kids = [];
              if (cur.left) { q.push(cur.left); kids.push(cur.left.label); }
              if (cur.right) { q.push(cur.right); kids.push(cur.right.label); }
              yield F(6, kids.length ? 'Add the children of ' + cur.label + ' to the back: ' + kids.join(', ') + '.' : cur.label + ' has no children: add nothing.', { node: cur.label, size });
              cur = null;
            }
            levels.push(level);
            yield F(7, 'Level ' + (levels.length - 1) + ' complete: <b>[' + level.join(', ') + ']</b>.');
          }
          yield F(2, 'Queue empty. Level-order = [' + out.join(', ') + '], i.e. ' + levels.length + ' level(s).');
        },
      },
      {
        title: 'Iterative inorder (explicit stack)',
        legend: { current: 'cur: where we are now', frontier: 'saved on the stack', done: 'already visited', found: 'just visited' },
        pseudocode: [
          'cur = root; stack = []',
          'while cur is not null or stack is not empty:',
          '  while cur is not null: stack.push(cur); cur = cur.left    // dive left',
          '  cur = stack.pop()                                         // leftmost unvisited',
          '  visit(cur)',
          '  cur = cur.right                                           // its right subtree is next',
        ],
        inputs: [{ name: 'tree', label: 'Tree (level order, null = no child)', type: 'string', default: '4,2,6,1,3,5,7' }],
        presets: [
          { label: 'BST', values: { tree: '4,2,6,1,3,5,7' } },
          { label: 'Left-leaning', values: { tree: '5,4,null,3,null,2' } },
          { label: 'Uneven', values: { tree: '1,2,3,4,5,null,6,7' } },
        ],
        random: () => ({ tree: randTreeStr(5, 10) }),
        run: function* ({ tree }) {
          const root = makeTree(tree);
          const stack = [], out = [], seen = new Set();
          let cur = root;
          const F = (line, msg, hot) => {
            const states = {};
            stack.forEach((n) => (states[n.id] = 'frontier'));
            seen.forEach((id) => (states[id] = 'done'));
            if (cur) states[cur.id] = 'current';
            if (hot !== undefined) states[hot] = 'found';
            return {
              line, msg, vars: { cur: cur ? cur.label : 'null', stackSize: stack.length },
              views: [
                { kind: 'tree', label: 'Tree (cur = blue, stack = orange, visited = green)', root, states },
                { kind: 'stack', label: 'Explicit stack (bottom to top)', items: stack.map((n) => n.label) },
                { kind: 'array', label: 'Output so far', items: out.slice(), states: out.length ? { [out.length - 1]: 'found' } : {} },
              ],
            };
          };
          yield F(1, 'Start at the root with an empty stack.');
          while (cur || stack.length) {
            while (cur) {
              stack.push(cur);
              const prev = cur;
              cur = cur.left;
              yield F(3, 'Save <b>' + prev.label + '</b> on the stack, then go left' + (cur ? ' to ' + cur.label + '.' : ': nothing there, stop going left.'));
            }
            cur = stack.pop();
            yield F(4, 'Take <b>' + cur.label + '</b> off the stack: the leftmost node not yet visited.');
            out.push(cur.label); seen.add(cur.id);
            yield F(5, 'Visit <b>' + cur.label + '</b>. Output: [' + out.join(', ') + '].', cur.id);
            const done = cur;
            cur = cur.right;
            yield F(6, 'Go to the right child of ' + done.label + (cur ? ' (' + cur.label + '), then dive left again.' : ': nothing there, so back up to a saved parent.'));
          }
          yield F(2, 'cur is null and the stack is empty: finished. Inorder = [' + out.join(', ') + '].');
        },
      },
    ],

    quiz: [
      { q: 'What does an inorder traversal of a binary SEARCH tree produce?', options: ['Keys in descending order', 'Keys in ascending (sorted) order', 'Keys level by level', 'Keys in insertion order'], answer: 1, explain: 'Inorder visits left subtree (smaller keys), the node, then right subtree (larger keys), which is ascending order by the BST property.' },
      { q: 'Tree: root 1 with left child 2 and right child 3; node 2 has children 4 (left) and 5 (right). What is the PREORDER traversal?', options: ['1 2 4 5 3', '4 2 5 1 3', '4 5 2 3 1', '1 2 3 4 5'], answer: 0, explain: 'Preorder is node, left, right: 1, then the whole left subtree (2, 4, 5), then 3. (4 2 5 1 3 is inorder; 4 5 2 3 1 is postorder; 1 2 3 4 5 is level-order.)' },
      { q: 'For the same tree (1; left 2 with children 4, 5; right 3), what is the POSTORDER traversal?', options: ['1 2 4 5 3', '4 2 5 1 3', '4 5 2 3 1', '3 5 4 2 1'], answer: 2, explain: 'Postorder is left, right, node: the left subtree gives 4 5 2, the right gives 3, and the root 1 comes last.' },
      { q: 'Which traversal is naturally implemented with a queue?', options: ['Preorder', 'Inorder', 'Postorder', 'Level-order'], answer: 3, explain: 'A queue processes nodes first-in-first-out, so all nodes of depth d are dequeued before any node of depth d + 1.' },
      { q: 'What is the auxiliary space of recursive inorder traversal on a skewed tree with n nodes?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'], answer: 0, explain: 'The call stack grows to the height of the tree, which is n for a skewed tree. (It would be O(log n) for a balanced tree.)' },
      { q: 'Which pair of traversal sequences always determines a binary tree with distinct values uniquely?', options: ['Preorder + postorder', 'Preorder + inorder', 'Only preorder', 'Only inorder'], answer: 1, explain: 'The first preorder element is the root; its index in the inorder list splits left and right subtrees, recursively. Preorder + postorder is ambiguous when a node has a single child.' },
      { q: 'You must compute, for every node, a value that depends on the results of both of its subtrees (e.g. height). Which DFS order is the natural fit?', options: ['Preorder (root first)', 'Inorder (root between)', 'Postorder (children first)', 'Reverse preorder'], answer: 2, explain: 'Postorder finishes both children before the node, so their results are available when you reach the node.' },
    ],

    problems: [
      { title: 'Binary Tree Preorder Traversal', url: 'https://leetcode.com/problems/binary-tree-preorder-traversal/', difficulty: 'Easy', note: 'Do it recursively, then iteratively with a stack (push right before left).' },
      { title: 'Binary Tree Inorder Traversal', url: 'https://leetcode.com/problems/binary-tree-inorder-traversal/', difficulty: 'Easy', note: 'The dive-left iterative template from this lesson.' },
      { title: 'Binary Tree Postorder Traversal', url: 'https://leetcode.com/problems/binary-tree-postorder-traversal/', difficulty: 'Easy', note: 'Root-right-left preorder, then reverse.' },
      { title: 'Binary Tree Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', difficulty: 'Medium', note: 'Capture len(queue) per round to split levels.' },
      { title: 'Binary Tree Zigzag Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/', difficulty: 'Medium', note: 'Level order, reversing every other level.' },
      { title: 'Binary Tree Right Side View', url: 'https://leetcode.com/problems/binary-tree-right-side-view/', difficulty: 'Medium', note: 'The last node of each level, or DFS visiting right first.' },
      { title: 'Construct Binary Tree from Preorder and Inorder Traversal', url: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/', difficulty: 'Medium', note: 'Hash map value to inorder index, recurse on index ranges.' },
      { title: 'Serialize and Deserialize Binary Tree', url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/', difficulty: 'Hard', note: 'Preorder with explicit null markers is enough to rebuild.' },
    ],
  });

  // =====================================================================================
  // 3. tree-recursion
  // =====================================================================================
  const pathTo = (root, target) => {
    const path = [];
    (function w(n) {
      if (!n) return false;
      path.push(n);
      if (n === target || w(n.left) || w(n.right)) return true;
      path.pop();
      return false;
    })(root);
    return path;
  };

  DSA.topic({
    id: 'tree-recursion',
    title: 'Tree Recursion: Height, Diameter, LCA',
    level: 'intermediate',
    minutes: 50,
    summary: 'The master pattern for tree problems: trust the recursion for the two subtrees, then combine their answers at the node (height, diameter, lowest common ancestor).',
    tags: ['tree', 'recursion', 'postorder', 'height', 'diameter', 'LCA', 'divide and conquer'],
    prereqs: ['binary-tree-basics', 'tree-traversals', 'recursion'],

    glance: {
      idea: 'Solve a tree problem by trusting recursion: <b>ask each child for its answer, then combine them at this node</b>. Height, diameter and LCA are all this one pattern.',
      analogy: 'a manager who asks two team leads for reports, then writes one summary for the boss.',
      steps: [
        'Base case: a null node returns a neutral answer (height 0, or null for LCA).',
        'Recurse on <code>left</code> and <code>right</code> and keep their results.',
        'Combine at this node (e.g. <code>1 + max(hl, hr)</code>).',
        'Update a running best (like the diameter) with <code>hl + hr</code> before returning.',
        'Return only what the <b>parent</b> needs: a one-sided value.',
        'LCA: if node is p or q, return it. If both sides return non-null, this node is the LCA; else return the non-null side.',
        'Cost: O(n) time, O(height) stack space.',
      ],
      when: [
        '"Height / depth / size / count of ..." a tree.',
        '"Longest path between any two nodes": diameter.',
        '"Lowest common ancestor" of two nodes.',
        'The answer for a node depends on both subtrees: postorder.',
      ],
      gotchas: [
        'The value you <b>return</b> (one side) differs from the value you <b>record</b> (both sides).',
        'Diameter may not pass through the root.',
        'Height in nodes vs edges: leaf is 1 or 0.',
        'LCA: if one node is the ancestor of the other, the ancestor is the answer.',
      ],
    },
    story: [
      { title: 'The recursive habit', html: `<p class="big">Do not walk the whole tree yourself. Ask the children.</p><p>Each node asks: "left child, what is your answer? right child, what is yours?" Then it combines the two. An empty spot (null) gives a simple default answer.</p>` },
      { title: 'Height', html: `<p>Height = how tall the tree is below a node.</p><div class="eg">    1        height(4)=1, height(5)=1
   / \\       height(2)=2, height(3)=1
  2   3      height(1) = 1 + max(2,1) = 3
 / \\
4   5</div><p>Here we count nodes: an empty spot is 0, a leaf is 1.</p>` },
      { title: 'Diameter', html: `<p>Diameter = the longest path between <b>any two</b> nodes, counted in links. At each node, the best path bending there is <code>left height + right height</code>.</p><div class="eg">at node 2: 1 + 1 = 2 edges (4-2-5)
at node 1: 2 + 1 = 3 edges (4-2-1-3)</div><p>Keep the biggest as you go.</p>` },
      { title: 'Return one side, record both', html: `<p>The parent can only extend <b>one</b> branch of the path, so a node <b>returns</b> <code>1 + max(hl, hr)</code> (hl, hr = left and right heights).</p><p>But the diameter may bend <b>here</b>, so it <b>records</b> <code>hl + hr</code> in a separate "best" variable.</p>` },
      { title: 'Lowest common ancestor', html: `<p>The LCA of <i>p</i> and <i>q</i> is the lowest node that has both below it (a node counts as below itself).</p><div class="eg">same tree as before:
LCA(4, 5) = 2   (4 is left of 2, 5 is right)
LCA(4, 3) = 1
LCA(2, 4) = 2   (2 is itself above 4)</div><p>Rule: p found on one side AND q on the other? This node is the LCA. Only one side found something? Pass it up.</p>` },
      { title: 'Cost and recap', html: `<p>Each node is visited once, so the work grows with the node count: 1,000 nodes ≈ 1,000 steps (<b>O(n)</b>). The call stack is as tall as the tree (<b>O(height)</b>).</p><p class="big">"Ask the children, combine, return."</p><p>Run both visualizers and watch values bubble up.</p>` },
    ],

    lesson: [
      {
        h: 'The one pattern behind most tree problems',
        html: `<p>Because a tree is a root plus two smaller trees, the way to solve almost any tree problem is a <b>three-step recipe</b>:</p>
        <ol><li><b>Base case</b>: what is the answer for an empty tree (<code>null</code>)? (0 nodes, height 0 or -1, "nothing found", true...)</li>
        <li><b>Trust</b>: assume the function already works on <code>node.left</code> and <code>node.right</code>. Call it on both. Do not try to simulate the whole recursion in your head; that is the main source of confusion.</li>
        <li><b>Combine</b>: using the two answers and the node's own value, compute this node's answer.</li></ol>
        <p>The shape is always</p>
        <pre>solve(node):
    if node is null: return BASE
    L = solve(node.left)
    R = solve(node.right)
    return combine(node.val, L, R)</pre>
        <p>This is a <b>postorder</b> computation: the children finish first. Two flavours exist:</p>
        <ul><li><b>Bottom-up</b> (return values flow <i>up</i>): height, size, "is balanced", diameter, LCA, max path sum. The subtree tells the parent something.</li>
        <li><b>Top-down</b> (parameters flow <i>down</i>): "depth of each node", "path sum from root", "is this a valid BST given bounds", "count good nodes". The parent tells the child something, usually as an extra argument.</li></ul>
        <p>Many problems combine both: a parameter goes down, a result comes up.</p>`,
      },
      {
        h: 'Height and the diameter trick (worked example)',
        html: `<p><b>Height</b> is the model problem. In this topic we use the <b>node-count convention</b>: <code>height(null) = 0</code>, a leaf is 1. (The previous topic used edges with null = -1. The two differ by exactly 1; both are fine, just be consistent.)</p>
        <pre>height(node) = 0                              if node is null
             = 1 + max(height(left), height(right))   otherwise</pre>
        <p><b>Diameter</b> = the number of edges on the longest path between <i>any two</i> nodes. That path might not touch the root! Think about the highest node on the path, the one where the path "bends": the path goes down its left side as far as possible and down its right side as far as possible. In the node-count convention, the edges through that bend node are exactly <code>height(left) + height(right)</code>. So</p>
        <pre>diameter = max over all nodes of ( height(node.left) + height(node.right) )</pre>
        <p>The naive way calls <code>height</code> separately at every node: <b>O(n<sup>2</sup>)</b> on a skewed tree. The standard fix is to compute the heights <b>once</b>, and update a global (or captured) <code>best</code> as a <i>side effect</i> while the recursion returns the height. Notice the key insight that appears in many hard problems: <b>what you return to the parent (a one-sided height) is different from what you record as the candidate answer (a path that bends here, using both sides).</b> The path that bends cannot be extended upward, so it is never returned.</p>
        <table><tr><th>Node</th><th>hl</th><th>hr</th><th>candidate hl+hr</th><th>returns</th></tr>
        <tr><td>leaf</td><td>0</td><td>0</td><td>0</td><td>1</td></tr>
        <tr><td>parent of two leaves</td><td>1</td><td>1</td><td>2</td><td>2</td></tr>
        <tr><td>node with one leaf child</td><td>1</td><td>0</td><td>1</td><td>2</td></tr></table>
        <p>The visualizer's first tab runs exactly this, and at the end highlights the longest path it found.</p>`,
      },
      {
        h: 'Lowest Common Ancestor (LCA)',
        html: `<p>The <b>LCA</b> of nodes <code>p</code> and <code>q</code> is the deepest node that has both of them in its subtree (a node counts as a descendant of itself). Think of it as the point where the root paths to p and to q split apart.</p>
        <pre>lca(node, p, q):
    if node is null or node is p or node is q: return node
    L = lca(node.left,  p, q)
    R = lca(node.right, p, q)
    if L and R: return node          # p and q live on different sides
    return L if L else R             # both on one side (or nothing found)</pre>
        <p><b>Why it is correct.</b> Define <code>lca(node)</code> to return: <i>p</i> or <i>q</i> if exactly one of them is in this subtree; the LCA if both are; null if neither. If we hit p, we return p immediately without searching deeper: either q is below p (then p is the LCA, and returning p is right) or q is elsewhere (then p is the one-found signal). At a node, if both sides report something non-null, then p and q are in different subtrees, so this node is where they split. If only one side reports something, we simply pass it up: it is either a single target or an already-found LCA. This runs in <b>O(n)</b> time, <b>O(h)</b> space.</p>
        <p><b>Variants:</b> In a <b>BST</b> you do not need to search both sides: if both p, q are smaller than the node go left, if both larger go right, otherwise this node splits them. With <b>parent pointers</b>, treat it as the intersection of two linked lists. For many queries on one tree, preprocess with binary lifting or Euler tour + RMQ (advanced).</p>`,
      },
      {
        h: 'More problems that use the same recipe',
        html: `<table><tr><th>Problem</th><th>Base</th><th>Combine</th></tr>
        <tr><td>Size</td><td>0</td><td><code>1 + L + R</code></td></tr>
        <tr><td>Is balanced</td><td>height 0, ok</td><td>balanced if both ok and <code>|hl - hr| &lt;= 1</code>; return height or a -1 sentinel</td></tr>
        <tr><td>Invert tree</td><td>null</td><td>swap <code>left</code> and <code>right</code> after inverting each</td></tr>
        <tr><td>Same tree</td><td>both null: true; one null: false</td><td><code>a.val == b.val and same(a.l, b.l) and same(a.r, b.r)</code></td></tr>
        <tr><td>Has path sum</td><td>null: false</td><td>top-down: pass <code>target - node.val</code>; at a leaf check it is 0</td></tr>
        <tr><td>Max path sum</td><td>0</td><td>return <code>val + max(0, L, R)</code>, record <code>val + max(0,L) + max(0,R)</code> (same "return one side, record both" trick as diameter)</td></tr></table>
        <p><b>The "return vs record" distinction</b> is the single most important idea for the hard tree problems (diameter, max path sum, longest univalue path). When a problem asks for the best path <i>anywhere</i>, use a global/closure variable for the answer and return only the extendable one-sided value.</p>`,
      },
      {
        h: 'Edge cases, complexity and interview tips',
        html: `<ul>
        <li><b>Complexity.</b> One call per node, constant work per call: <b>O(n)</b> time. Space is the recursion depth, <b>O(h)</b>. Calling an O(n) helper inside the recursion makes it O(n<sup>2</sup>); look for that.</li>
        <li><b>Edge cases:</b> empty tree; single node; skewed tree (deep recursion); negative values (max path sum); p equals q; p is an ancestor of q; p or q missing from the tree (the standard LCA code assumes both exist).</li>
        <li><b>Edges vs nodes.</b> Diameter is asked in <i>edges</i>; with null = 0 heights, <code>hl + hr</code> is already in edges. With null = -1 heights you would need <code>hl + hr + 2</code>.</li>
        <li><b>Global state:</b> reset it per call (not as a class attribute that leaks across test cases); in Python use a list or <code>nonlocal</code>.</li>
        <li><b>Recognise it:</b> the phrases "for every node", "the best path", "ancestor", "subtree property". Ask: <i>what must each subtree report?</i> If one number is not enough, return a tuple (for example <code>(isBalanced, height)</code>).</li></ul>
        <div class="callout warn">Do not mentally unroll recursion depth by depth. Verify the base case and the combine step on a tiny tree (null, a leaf, a node with two leaves); induction does the rest.</div>`,
      },
    ],
    takeaways: [
      'Recipe: base case for null, trust recursion on both children, combine at the node.',
      'Bottom-up problems return values from children (height, size); top-down problems pass parameters to children (depth, bounds, remaining sum).',
      'Diameter = max over nodes of (height(left) + height(right)); compute it in one pass with a global best, not by calling height repeatedly (O(n^2)).',
      'For path problems, RETURN the one-sided extendable value but RECORD the two-sided bent path as a candidate answer.',
      'LCA: return the node if it is p or q; if both sides return non-null, this node is the LCA; otherwise pass up whichever side is non-null.',
    ],

    pseudocode: [
      'best = 0',
      'height(node):                       // in NODES: null = 0, leaf = 1',
      '  if node is null: return 0',
      '  hl = height(node.left)',
      '  hr = height(node.right)',
      '  best = max(best, hl + hr)         // longest path bending at node (edges)',
      '  return 1 + max(hl, hr)            // only one side can extend upward',
      'height(root); diameter = best',
    ],

    code: {
      python: `
class Node:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def height(n):                       # nodes: null = 0, leaf = 1
    return 0 if n is None else 1 + max(height(n.left), height(n.right))

def diameter(root):                  # edges on the longest path, one pass
    best = 0
    def h(n):
        nonlocal best
        if n is None:
            return 0
        hl, hr = h(n.left), h(n.right)
        best = max(best, hl + hr)    # path that bends at n
        return 1 + max(hl, hr)       # what the parent can extend
    h(root)
    return best

def lca(node, p, q):
    if node is None or node is p or node is q:
        return node
    L = lca(node.left, p, q)
    R = lca(node.right, p, q)
    if L and R:
        return node                  # p and q are on different sides
    return L or R

def is_balanced(root):
    def h(n):                        # returns height, or -1 if unbalanced
        if n is None: return 0
        hl = h(n.left)
        if hl < 0: return -1
        hr = h(n.right)
        if hr < 0 or abs(hl - hr) > 1: return -1
        return 1 + max(hl, hr)
    return h(root) >= 0

def has_path_sum(n, target):         # top-down: pass the remainder
    if n is None: return False
    if n.left is None and n.right is None: return n.val == target
    return has_path_sum(n.left, target - n.val) or has_path_sum(n.right, target - n.val)

#        3
#      /   \\
#     5     1
#    / \\   / \\
#   6   2 0   8
#      / \\
#     7   4
n7, n4 = Node(7), Node(4)
n5 = Node(5, Node(6), Node(2, n7, n4))
n1 = Node(1, Node(0), Node(8))
root = Node(3, n5, n1)
assert height(root) == 4
assert diameter(root) == 5            # e.g. the path 7-2-5-3-1-8
assert lca(root, n5, n1) is root
assert lca(root, n5, n4) is n5        # a node can be its own ancestor
assert lca(root, n7, n4).val == 2
assert is_balanced(root) and not is_balanced(Node(1, Node(2, Node(3))))
assert has_path_sum(root, 3 + 5 + 6)
print("height", height(root), "diameter", diameter(root))
`,
      java: `
public class TreeRecursion {
    static class Node {
        int val; Node left, right;
        Node(int v, Node l, Node r) { val = v; left = l; right = r; }
        Node(int v) { this(v, null, null); }
    }

    static int height(Node n) {                 // nodes: null = 0, leaf = 1
        return n == null ? 0 : 1 + Math.max(height(n.left), height(n.right));
    }

    static int best;                            // reset before each use
    static int h(Node n) {
        if (n == null) return 0;
        int hl = h(n.left), hr = h(n.right);
        best = Math.max(best, hl + hr);         // bent path through n
        return 1 + Math.max(hl, hr);            // extendable path
    }
    static int diameter(Node root) { best = 0; h(root); return best; }

    static Node lca(Node node, Node p, Node q) {
        if (node == null || node == p || node == q) return node;
        Node L = lca(node.left, p, q);
        Node R = lca(node.right, p, q);
        if (L != null && R != null) return node;   // split point
        return L != null ? L : R;
    }

    static boolean hasPathSum(Node n, int target) {
        if (n == null) return false;
        if (n.left == null && n.right == null) return n.val == target;
        return hasPathSum(n.left, target - n.val) || hasPathSum(n.right, target - n.val);
    }

    public static void main(String[] args) {
        Node n7 = new Node(7), n4 = new Node(4);
        Node n5 = new Node(5, new Node(6), new Node(2, n7, n4));
        Node n1 = new Node(1, new Node(0), new Node(8));
        Node root = new Node(3, n5, n1);
        System.out.println(height(root) + " " + diameter(root));   // 4 5
        System.out.println(lca(root, n5, n4).val);                  // 5
        System.out.println(hasPathSum(root, 14));                   // true (3+5+6)
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int val; Node *left, *right;
    Node(int v, Node* l = nullptr, Node* r = nullptr) : val(v), left(l), right(r) {}
};

int height(Node* n) {                       // nodes: null = 0, leaf = 1
    return n ? 1 + max(height(n->left), height(n->right)) : 0;
}

int h(Node* n, int& best) {
    if (!n) return 0;
    int hl = h(n->left, best), hr = h(n->right, best);
    best = max(best, hl + hr);              // bent path through n
    return 1 + max(hl, hr);                 // extendable path
}
int diameter(Node* root) { int best = 0; h(root, best); return best; }

Node* lca(Node* node, Node* p, Node* q) {
    if (!node || node == p || node == q) return node;
    Node* L = lca(node->left, p, q);
    Node* R = lca(node->right, p, q);
    if (L && R) return node;                // split point
    return L ? L : R;
}

bool hasPathSum(Node* n, int target) {
    if (!n) return false;
    if (!n->left && !n->right) return n->val == target;
    return hasPathSum(n->left, target - n->val) || hasPathSum(n->right, target - n->val);
}

int main() {
    Node *n7 = new Node(7), *n4 = new Node(4);
    Node* n5 = new Node(5, new Node(6), new Node(2, n7, n4));
    Node* n1 = new Node(1, new Node(0), new Node(8));
    Node* root = new Node(3, n5, n1);
    cout << height(root) << " " << diameter(root) << "\\n";   // 4 5
    cout << lca(root, n5, n4)->val << "\\n";                   // 5
    cout << boolalpha << hasPathSum(root, 14) << "\\n";        // true
}
`,
    },

    complexity: [
      { label: 'height / size / balanced / LCA (one pass)', time: 'O(n)', space: 'O(h)', note: 'one call per node; stack depth = height' },
      { label: 'Diameter (single pass with global best)', time: 'O(n)', space: 'O(h)' },
      { label: 'Diameter (naive: call height() at every node)', time: 'O(n^2)', space: 'O(h)', note: 'worst case on a skewed tree' },
      { label: 'LCA in a BST (walk down)', time: 'O(h)', space: 'O(1)', note: 'iterative, no need to look at both sides' },
    ],
    complexityNote: '<p>Rule of thumb: <b>one O(1) combine step per node means O(n) total</b>. Space is the height of the tree: O(log n) balanced, O(n) skewed.</p>',

    viz: [
      {
        title: 'Height & diameter (one pass)',
        legend: { current: 'node being worked on', done: 'height computed', dim: 'not on the longest path', path: 'on the longest path', found: 'where the longest path bends' },
        inputs: [{ name: 'tree', label: 'Tree (level order, null = no child)', type: 'string', default: '1,2,3,4,5', placeholder: '1,2,3,4,5' }],
        presets: [
          { label: 'Diameter through root', values: { tree: '1,2,3,4,5' } },
          { label: 'Diameter NOT through root', values: { tree: '1,2,null,4,5,6,7,8,9' } },
          { label: 'Skewed', values: { tree: '1,null,2,null,3,null,4' } },
          { label: 'Single node', values: { tree: '7' } },
        ],
        random: () => ({ tree: randTreeStr(6, 12) }),
        run: function* ({ tree }) {
          const root = makeTree(tree);
          const ht = {}, notes = {}, states = {}, edgeStates = {};
          let best = 0, bestNode = null;
          const F = (line, msg, extra) => ({
            line, msg,
            vars: Object.assign({ best }, extra || {}),
            views: [{ kind: 'tree', label: 'Tree (note h = height in nodes)', root, states: Object.assign({}, states), edgeStates: Object.assign({}, edgeStates), notes: Object.assign({}, notes) }],
          });
          function* h(n) {
            if (!n) return 0;
            states[n.id] = 'current';
            yield F([2, 3], 'Arrive at <b>' + n.label + '</b>. Ask both children for their height first (an empty spot says 0).');
            const hl = yield* h(n.left);
            const hr = yield* h(n.right);
            states[n.id] = 'current';
            yield F([4, 5], 'Children of <b>' + n.label + '</b> say: left height <b>' + hl + '</b>' + (n.left ? '' : ' (empty)') + ', right height <b>' + hr + '</b>' + (n.right ? '' : ' (empty)') + '.', { node: n.label, hl, hr });
            const through = hl + hr;
            let msg = 'A path bending at ' + n.label + ' has <b>' + through + '</b> edges. ';
            if (through > best || !bestNode) { best = through; bestNode = n; msg += 'New best: <b>' + best + '</b>. '; } else msg += 'Best stays ' + best + '. ';
            ht[n.id] = 1 + Math.max(hl, hr);
            notes[n.id] = 'h=' + ht[n.id];
            msg += 'Tell the parent: my height is <b>' + ht[n.id] + '</b> (it can only extend one side).';
            yield F([6, 7], msg, { node: n.label, hl, hr, through, returns: ht[n.id] });
            states[n.id] = 'done';
            return ht[n.id];
          }
          const H = yield* h(root);
          // reconstruct the diameter path for display
          const chain = (n) => {
            const arr = [];
            while (n) { arr.push(n); const a = n.left ? ht[n.left.id] : 0, b = n.right ? ht[n.right.id] : 0; n = a >= b ? n.left : n.right; }
            return arr;
          };
          const left = chain(bestNode.left), right = chain(bestNode.right);
          const pathNodes = [bestNode].concat(left, right);
          for (const k of Object.keys(states)) states[k] = 'dim';
          pathNodes.forEach((n) => (states[n.id] = 'path'));
          states[bestNode.id] = 'found';
          left.concat(right).forEach((n) => (edgeStates[n.id] = 'path'));
          yield F(8, 'Height of the tree = <b>' + H + '</b> nodes. Diameter = <b>' + best + '</b> edges, bending at node ' + bestNode.label + '. Longest path: ' + left.map((n) => n.label).reverse().concat([bestNode.label], right.map((n) => n.label)).join(' - ') + '.', { height: H, diameter: best });
        },
      },
      {
        title: 'Lowest common ancestor',
        legend: { current: 'node being checked', special: 'p and q (the two targets)', visited: 'finished, answer sent up', path: 'path to the answer', found: 'the lowest common ancestor' },
        pseudocode: [
          'lca(node, p, q):',
          '  if node is null or node is p or node is q: return node',
          '  L = lca(node.left, p, q)',
          '  R = lca(node.right, p, q)',
          '  if L and R: return node          // p and q are on different sides',
          '  return L if L else R             // both on one side, or only one found',
        ],
        inputs: [
          { name: 'tree', label: 'Tree (level order)', type: 'string', default: '3,5,1,6,2,0,8,null,null,7,4' },
          { name: 'p', label: 'p (value)', type: 'number', default: '6' },
          { name: 'q', label: 'q (value)', type: 'number', default: '4' },
        ],
        presets: [
          { label: 'Split below root (6, 4)', values: { tree: '3,5,1,6,2,0,8,null,null,7,4', p: '6', q: '4' } },
          { label: 'p is ancestor of q (5, 4)', values: { tree: '3,5,1,6,2,0,8,null,null,7,4', p: '5', q: '4' } },
          { label: 'LCA is the root (7, 8)', values: { tree: '3,5,1,6,2,0,8,null,null,7,4', p: '7', q: '8' } },
        ],
        random: () => {
          const tree = randTreeStr(7, 12);
          const nodes = allNodes(makeTree(tree));
          const a = util.randInt(0, nodes.length - 1);
          let b = util.randInt(0, nodes.length - 1);
          if (b === a) b = (a + 1) % nodes.length;
          return { tree, p: String(nodes[a].label), q: String(nodes[b].label) };
        },
        run: function* ({ tree, p, q }) {
          const root = makeTree(tree);
          const P = findByValue(root, p), Q = findByValue(root, q);
          if (!P) throw new Error('p = ' + p + ' is not in the tree.');
          if (!Q) throw new Error('q = ' + q + ' is not in the tree.');
          if (P === Q) throw new Error('Choose two different nodes for p and q.');
          const notes = {}, finished = new Set();
          let cur = null, found = null;
          const F = (line, msg, extra) => {
            const states = {};
            finished.forEach((id) => (states[id] = 'visited'));
            states[P.id] = 'special'; states[Q.id] = 'special';
            if (cur) states[cur.id] = 'current';
            if (found) { for (const n of pathTo(root, found)) states[n.id] = 'path'; states[found.id] = 'found'; }
            return {
              line, msg, vars: Object.assign({ p: P.label, q: Q.label }, extra || {}),
              views: [{ kind: 'tree', label: 'Tree (purple = p and q, note = value returned by lca at that node)', root, states, notes: Object.assign({}, notes) }],
            };
          };
          function* lca(n) {
            if (!n) return null;
            cur = n;
            if (n === P || n === Q) {
              notes[n.id] = '→' + n.label;
              yield F([1, 2], 'lca(<b>' + n.label + '</b>): this is ' + (n === P ? 'p' : 'q') + '. Report it up, no need to look below.', { node: n.label });
              finished.add(n.id);
              return n;
            }
            yield F([1, 2], 'lca(<b>' + n.label + '</b>): not p or q, so ask both sides.', { node: n.label });
            const L = yield* lca(n.left);
            const R = yield* lca(n.right);
            cur = n;
            yield F([3, 4], 'Back at <b>' + n.label + '</b>: left side found <b>' + (L ? L.label : 'nothing') + '</b>, right side found <b>' + (R ? R.label : 'nothing') + '</b>.', { node: n.label, L: L ? L.label : 'null', R: R ? R.label : 'null' });
            const res = L && R ? n : L || R;
            notes[n.id] = '→' + (res ? res.label : '∅');
            finished.add(n.id);
            if (L && R) yield F(5, 'p and q are on different sides, so <b>' + n.label + '</b> is where their paths split. This is the answer.', { node: n.label });
            else yield F(6, res ? 'Only one side found something: pass <b>' + res.label + '</b> up.' : 'Neither side found p or q: report nothing.', { node: n.label });
            return res;
          }
          const ans = yield* lca(root);
          cur = null; found = ans;
          yield F(6, 'The lowest common ancestor of ' + P.label + ' and ' + Q.label + ' is <b>' + ans.label + '</b>' + (ans === P || ans === Q ? ' (one node is an ancestor of the other).' : '.'), { answer: ans.label });
        },
      },
    ],

    quiz: [
      { q: 'Which statement about the diameter of a binary tree is correct?', options: ['It always passes through the root', 'It equals the height of the tree', 'It equals the number of leaves', 'It may avoid the root: take the maximum over all nodes of the longest path that bends at that node'], answer: 3, explain: 'The longest path may lie completely inside one subtree. Considering every node as the bend point (height(left) + height(right) with null = 0) and taking the maximum covers all cases.' },
      { q: 'The naive diameter solution calls a separate O(n) height() at every node. What is its worst-case time?', options: ['O(n^2)', 'O(n)', 'O(n log n)', 'O(log n)'], answer: 0, explain: 'On a skewed tree the heights at the nodes cost n + (n-1) + ... + 1 = O(n^2). Computing heights once and updating a global best gives O(n).' },
      { q: 'In the standard LCA recursion, what happens when the current node equals p?', options: ['It returns null', 'It continues searching the left subtree first', 'It returns p immediately, without searching further', 'It returns its parent'], answer: 2, explain: 'If q is below p then p is the LCA; if q is elsewhere then p acts as the "found one target" signal for the parent. Either way returning p is correct.' },
      { q: 'Tree (level order): 3,5,1,6,2,0,8,null,null,7,4. What is the LCA of nodes 7 and 8?', options: ['5', '3', '2', '1'], answer: 1, explain: 'Node 7 is in the left subtree (under 5 then 2) and node 8 is in the right subtree (under 1). They split at the root, 3.' },
      { q: 'With the convention height(null) = 0 and leaf = 1, what is the height of a tree consisting of a root with one child?', options: ['0', '1', '3', '2'], answer: 3, explain: 'The child is a leaf (height 1), so the root has 1 + max(1, 0) = 2.' },
      { q: 'Passing the current depth or the remaining target sum as an extra argument to the recursive calls is an example of:', options: ['Top-down (parameters flow down, preorder style) recursion', 'Bottom-up (return values flow up) recursion', 'Memoization', 'Iterative deepening'], answer: 0, explain: 'The parent computes information and hands it to its children as parameters. Bottom-up recursion instead returns information from the children.' },
      { q: 'What is the auxiliary space of the one-pass recursive diameter on a BALANCED tree with n nodes?', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], answer: 2, explain: 'Only the call stack is used, and its depth equals the height, which is O(log n) for a balanced tree.' },
    ],

    problems: [
      { title: 'Same Tree', url: 'https://leetcode.com/problems/same-tree/', difficulty: 'Easy', note: 'Two-tree recursion: base cases for null pairs, then compare value and both subtrees.' },
      { title: 'Diameter of Binary Tree', url: 'https://leetcode.com/problems/diameter-of-binary-tree/', difficulty: 'Easy', note: 'The exact technique in this lesson: return height, record hl + hr.' },
      { title: 'Path Sum', url: 'https://leetcode.com/problems/path-sum/', difficulty: 'Easy', note: 'Top-down: pass target - node.val; succeed only at a leaf with remainder 0.' },
      { title: 'Subtree of Another Tree', url: 'https://leetcode.com/problems/subtree-of-another-tree/', difficulty: 'Easy', note: 'For every node of the big tree run the Same Tree check.' },
      { title: 'Lowest Common Ancestor of a Binary Tree', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', difficulty: 'Medium', note: 'Exactly the recursion in the visualizer.' },
      { title: 'Count Good Nodes in Binary Tree', url: 'https://leetcode.com/problems/count-good-nodes-in-binary-tree/', difficulty: 'Medium', note: 'Top-down: pass the maximum value seen on the path so far.' },
      { title: 'Path Sum III', url: 'https://leetcode.com/problems/path-sum-iii/', difficulty: 'Medium', note: 'Prefix sums on the root path with a hash map; undo the count when leaving a node.' },
      { title: 'Binary Tree Maximum Path Sum', url: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/', difficulty: 'Hard', note: 'Return val + max(0, L, R) but record val + max(0, L) + max(0, R).' },
    ],
  });

  // =====================================================================================
  // 4. bst  (ds playground; node = {id, v, l, r}; state = {root, nid})
  // =====================================================================================
  const bstSize = (n) => (n ? 1 + bstSize(n.l) + bstSize(n.r) : 0);
  const bstHeight = (n) => (n ? 1 + Math.max(bstHeight(n.l), bstHeight(n.r)) : -1);
  const bstView = (s, states, notes, edgeStates, label) => {
    const cv = (n) => (n ? { id: n.id, label: n.v, left: cv(n.l), right: cv(n.r) } : null);
    return { kind: 'tree', label: label || 'Binary search tree', root: cv(s.root), states: states || {}, notes: notes || {}, edgeStates: edgeStates || {} };
  };
  function bstInsertQuiet(s, x) {
    const node = { id: s.nid++, v: x, l: null, r: null };
    if (!s.root) { s.root = node; return; }
    let c = s.root;
    for (;;) {
      if (x === c.v) return;
      const k = x < c.v ? 'l' : 'r';
      if (!c[k]) { c[k] = node; return; }
      c = c[k];
    }
  }

  DSA.topic({
    id: 'bst',
    title: 'Binary Search Tree',
    level: 'intermediate',
    minutes: 55,
    summary: 'A binary tree where left < node < right everywhere: search, insert and delete follow one root-to-leaf path, so they cost O(height).',
    tags: ['tree', 'BST', 'search', 'insert', 'delete', 'inorder successor', 'data structure'],
    prereqs: ['binary-tree-basics', 'tree-traversals', 'binary-search'],

    glance: {
      idea: 'A binary tree where <b>left is smaller and right is bigger</b>, at every node. Search, insert and delete each discard one whole side per step (half, if balanced), costing O(height).',
      analogy: 'a guessing game ("higher or lower?"): each answer tells you which side to look in.',
      steps: [
        'Search / insert: compare with the node; go left if smaller, right if bigger.',
        'Insert: when you fall off the tree, attach the new leaf there.',
        'Delete a leaf: just unlink it.',
        'Delete a node with one child: the parent adopts that child.',
        'Delete a node with two children: copy in the <b>inorder successor</b> (smallest key on the right), then delete that.',
        'Inorder traversal gives keys in sorted order.',
        'Validate: pass (lo, hi) down; each key needs lo &lt; key &lt; hi. Cost: O(height) per op, O(n) for a full check.',
      ],
      when: [
        '"Sorted data with inserts and deletes", so a BST (or a balanced one).',
        'Floor / ceiling / predecessor / successor / k-th smallest queries.',
        'The problem hands you a BST: use the ordering to prune.',
      ],
      gotchas: [
        'Sorted insert order builds a chain: height n, every operation O(n).',
        'Validate with bounds from <b>all</b> ancestors, not just parent vs child.',
        'Decide how duplicates are handled (ignore, count or send right).',
        'Two-child delete: the successor has no left child, so removal is easy.',
      ],
    },
    story: [
      { title: 'The rule', html: `<p class="big">Smaller goes left. Bigger goes right.</p><div class="eg">    50
   /  \\
  30   70
 / \\  / \\
20 40 60 80</div><p>Everything left of a node is smaller; everything right is bigger. Always.</p>` },
      { title: 'Search: higher or lower?', html: `<p>Looking for 60? Compare and skip half:</p><div class="eg">60 vs 50 → bigger, go right
60 vs 70 → smaller, go left
60 vs 60 → found!</div><p>Each step ignores a whole side, like a number-guessing game.</p>` },
      { title: 'Insert: search, then attach', html: `<p>Follow the same path. When you reach an empty spot, the new key lives there.</p><div class="eg">insert 65: 50 → right, 70 → left,
60 → right, empty! attach 65 here</div>` },
      { title: 'Delete: three cases', html: `<ul><li><b>Leaf</b>: remove it.</li><li><b>One child</b>: the child takes its place.</li><li><b>Two children</b>: copy in the <dfn title="the next bigger key: the smallest key in the right subtree">successor</dfn>, then remove the successor.</li></ul><div class="eg">delete 50 (two children):
successor = smallest on its right = 60
put 60 where 50 was, remove the old 60</div><p>60 is the next bigger key, so "smaller left, bigger right" stays true.</p>` },
      { title: 'The catch: shape matters', html: `<p>Insert 1, 2, 3, 4, 5 in order and every key goes right: a chain.</p><div class="eg">balanced: 1,000,000 keys ≈ 20 steps (halve 20 times)
chain:    up to 1,000,000 steps</div><p>Self-balancing trees (next topic: AVL) fix this.</p>` },
      { title: 'Recap', html: `<p class="big">"Compare, go left or right, repeat."</p><p>Inorder (left, node, right) gives sorted keys. Try Insert, Search and Delete in the playground, and watch the path light up.</p>` },
    ],

    lesson: [
      {
        h: 'The invariant: binary search, built into the shape',
        html: `<p>A <b>binary search tree (BST)</b> is a binary tree in which, for <b>every</b> node <code>x</code>:</p>
        <ul><li>every key in <code>x.left</code>'s subtree is <b>smaller</b> than <code>x.key</code>, and</li>
        <li>every key in <code>x.right</code>'s subtree is <b>larger</b> than <code>x.key</code>.</li></ul>
        <p>(Typical definitions forbid duplicates, or allow them consistently on one side; this lesson treats keys as distinct.) Note the word <i>every</i>: it is about the whole subtree, not just the direct children. That subtlety is the source of the classic "validate BST" bug, covered below.</p>
        <p>The idea is <b>binary search turned into a data structure</b>. In a sorted array you compare with the middle and discard half. In a BST the root plays the middle element: if the target is smaller you go left (discarding the entire right subtree), otherwise right. Unlike a sorted array, however, <b>insertion and deletion are cheap</b> (re-link a few pointers instead of shifting n elements). A BST is the foundation of ordered sets and maps (<code>TreeSet</code>, <code>TreeMap</code>, C++ <code>std::set</code> and <code>std::map</code> are balanced BSTs).</p>
        <div class="callout"><b>Key fact:</b> the inorder traversal of a BST visits keys in <b>sorted order</b>. Conversely, if an inorder traversal is not strictly increasing, the tree is not a BST.</div>`,
      },
      {
        h: 'Search and insert (follow one path)',
        html: `<p><b>Search(x):</b> start at the root. If <code>x == node.key</code> you are done. If <code>x &lt; node.key</code> go left, else go right. If you fall off the tree (reach null), <code>x</code> is absent. You can write it as a loop with O(1) extra space.</p>
        <p><b>Insert(x):</b> search for <code>x</code>; the null slot where the search falls off is exactly where <code>x</code> belongs. Create a node there and link it to the last node visited. New keys always become <b>leaves</b>. Inserting 50, 30, 70, 20, 40, 60, 80 builds a perfect tree of height 2:</p>
        <pre>        50
       /  \\
     30    70
    / \\   / \\
   20 40 60 80</pre>
        <p>But the <b>same keys in a different order</b> give a different tree: inserting 20, 30, 40, 50, 60, 70, 80 (already sorted) makes a right-leaning chain of height 6. The shape depends on insertion order, and sorted input is the worst case. That is why production code uses self-balancing trees (next topic).</p>
        <p><b>Min / max:</b> the minimum is the leftmost node (keep going left); the maximum is the rightmost node. <b>Floor/ceiling</b> (largest key &le; x, smallest key &ge; x) are search variants that remember the last node where you went right (or left).</p>`,
      },
      {
        h: 'Delete: three cases',
        html: `<p>Deletion is the only tricky operation. First search for the node <code>z</code> holding <code>x</code>. Then:</p>
        <ol>
        <li><b>z is a leaf</b> (no children): just remove it (set the parent's pointer to null).</li>
        <li><b>z has one child</b>: splice it out: the parent points directly to z's only child. The BST property still holds because the child's whole subtree already lay on the correct side of z's parent.</li>
        <li><b>z has two children</b>: you cannot just remove it, since two subtrees need a parent. Instead find z's <b>inorder successor</b> <code>s</code> = the minimum of z's right subtree (go right once, then left as far as possible). Copy <code>s.key</code> into z, then delete <code>s</code> from the right subtree. Because <code>s</code> is the leftmost node, it has no left child, so deleting it is case 1 or 2. (Symmetrically you may use the <b>inorder predecessor</b>, the maximum of the left subtree.)</li></ol>
        <p><b>Why the successor?</b> It is the smallest key greater than z.key, so putting it in z's position keeps everything in the left subtree smaller and everything remaining in the right subtree larger. Try deleting 50 in the playground and watch the value being copied before the old successor node disappears.</p>
        <p><b>Worked example.</b> Start from the perfect tree 50 / 30, 70 / 20, 40, 60, 80. Delete <b>20</b> (a leaf): unlink it; 30 now has only a right child 40. Delete <b>30</b> (one child): 50's left pointer jumps straight to 40. Delete <b>50</b> (two children): the successor is the leftmost node of the right subtree, which is 60 (go right to 70, then left to 60). Copy 60 into the root, then remove the old 60 leaf. The result has root 60, left child 40, right child 70 with right child 80, and its inorder sequence is 40, 60, 70, 80: still sorted. The Python, Java and C++ snippets run exactly this sequence.</p>
        <table><tr><th>Operation</th><th>Average (random / balanced)</th><th>Worst (skewed)</th></tr>
        <tr><td>search / insert / delete</td><td>O(log n)</td><td>O(n)</td></tr>
        <tr><td>min / max</td><td>O(log n)</td><td>O(n)</td></tr>
        <tr><td>inorder (all keys sorted)</td><td>O(n)</td><td>O(n)</td></tr></table>`,
      },
      {
        h: 'Why we need the invariant: validating a BST',
        html: `<p>A very common mistake is to check, at every node, only <code>node.left.val &lt; node.val &lt; node.right.val</code>. This is <b>wrong</b>. Consider</p>
        <pre>      5
     / \\
    1   8
       / \\
      4   9</pre>
        <p>Every parent-child pair is in order (4 &lt; 8, 9 &gt; 8, 1 &lt; 5, 8 &gt; 5), but <code>4</code> sits in the <i>right</i> subtree of <code>5</code> and 4 &lt; 5. The BST property is violated. The correct approach passes an allowed <b>open interval (lo, hi)</b> down the recursion: the left child inherits <code>(lo, node.val)</code> and the right child <code>(node.val, hi)</code>. A node is valid only if <code>lo &lt; val &lt; hi</code>. The second visualizer tab shows the shrinking intervals. The other correct solution is to run an inorder traversal and check that the keys are strictly increasing.</p>`,
      },
      {
        h: 'Variants, edge cases and interview patterns',
        html: `<ul>
        <li><b>Degenerate input.</b> Inserting sorted data yields height n - 1, and every operation becomes O(n). If an interviewer asks "can this be bad?", answer: yes; fix with AVL / red-black trees, or shuffle input.</li>
        <li><b>Duplicates.</b> Decide a policy: reject, count in the node, or always go right. The code here ignores duplicates.</li>
        <li><b>Deleting the root</b> or the last remaining node: update the tree's root pointer (use recursion that returns the new subtree root, or track the parent).</li>
        <li><b>k-th smallest:</b> inorder traversal that stops after k visits (O(h + k)); store subtree sizes in each node to get O(h).</li>
        <li><b>Range queries</b> (sum of keys in [lo, hi]): prune whole subtrees that cannot overlap the range.</li>
        <li><b>Build a balanced BST from a sorted array:</b> pick the middle as root, recurse on each half: O(n), height log n.</li>
        <li><b>LCA in a BST:</b> walk down while both targets are on the same side; the first node that splits them is the answer.</li>
        <li><b>Successor of a node:</b> if it has a right child, the leftmost node there; otherwise the nearest ancestor for which you are in the left subtree.</li></ul>
        <p><b>Recognise it:</b> the input is a BST, or the statement says "sorted", "ordered set", "floor/ceiling", "range", or you need <i>dynamic</i> sorted order with inserts and deletes interleaved with queries.</p>`,
      },
    ],
    takeaways: [
      'BST invariant: every key in the left subtree is smaller and every key in the right subtree is larger than the node, for all nodes.',
      'Search, insert and delete follow one root-to-leaf path: O(height), which is O(log n) when balanced and O(n) when skewed.',
      'Delete has three cases: leaf, one child (splice), two children (copy the inorder successor, then delete it).',
      'Inorder traversal of a BST is sorted; validate a BST with (lo, hi) bounds or by checking inorder is strictly increasing, never by comparing only with direct children.',
      'Sorted insertion order produces a chain: that is the motivation for self-balancing trees.',
    ],

    pseudocode: [
      'insert(x):',
      '  if root is null: root = Node(x); return',
      '  cur = root',
      '  loop:',
      '    if x == cur.key: return            // duplicate: ignore',
      '    side = left if x < cur.key else right',
      '    if cur.side is null: cur.side = Node(x); return',
      '    cur = cur.side',
    ],

    code: {
      python: `
class Node:
    def __init__(self, val):
        self.val, self.left, self.right = val, None, None

class BST:
    def __init__(self):
        self.root = None

    def insert(self, x):
        if self.root is None:
            self.root = Node(x); return
        cur = self.root
        while True:
            if x == cur.val: return                      # ignore duplicates
            side = 'left' if x < cur.val else 'right'
            nxt = getattr(cur, side)
            if nxt is None:
                setattr(cur, side, Node(x)); return
            cur = nxt

    def search(self, x):
        cur = self.root
        while cur and cur.val != x:
            cur = cur.left if x < cur.val else cur.right
        return cur                                       # None if absent

    def delete(self, x):
        self.root = self._delete(self.root, x)

    def _delete(self, n, x):                             # returns the new subtree root
        if n is None: return None
        if x < n.val:
            n.left = self._delete(n.left, x)
        elif x > n.val:
            n.right = self._delete(n.right, x)
        else:
            if n.left is None: return n.right            # leaf or only a right child
            if n.right is None: return n.left            # only a left child
            s = n.right                                  # two children: inorder successor
            while s.left: s = s.left
            n.val = s.val
            n.right = self._delete(n.right, s.val)
        return n

    def inorder(self):
        out = []
        def go(n):
            if n: go(n.left); out.append(n.val); go(n.right)
        go(self.root)
        return out

def is_valid(n, lo=float('-inf'), hi=float('inf')):
    if n is None: return True
    if not (lo < n.val < hi): return False
    return is_valid(n.left, lo, n.val) and is_valid(n.right, n.val, hi)

t = BST()
for k in [50, 30, 70, 20, 40, 60, 80]:
    t.insert(k)
assert t.inorder() == [20, 30, 40, 50, 60, 70, 80]
assert t.search(60).val == 60 and t.search(65) is None
t.delete(20); t.delete(30); t.delete(50)               # leaf, one child, two children
assert t.inorder() == [40, 60, 70, 80] and is_valid(t.root)
print(t.inorder())
`,
      java: `
import java.util.*;

public class BST {
    static class Node {
        int val; Node left, right;
        Node(int v) { val = v; }
    }
    Node root;

    void insert(int x) {
        if (root == null) { root = new Node(x); return; }
        Node cur = root;
        while (true) {
            if (x == cur.val) return;                    // ignore duplicates
            if (x < cur.val) {
                if (cur.left == null) { cur.left = new Node(x); return; }
                cur = cur.left;
            } else {
                if (cur.right == null) { cur.right = new Node(x); return; }
                cur = cur.right;
            }
        }
    }

    Node search(int x) {
        Node cur = root;
        while (cur != null && cur.val != x) cur = x < cur.val ? cur.left : cur.right;
        return cur;
    }

    void delete(int x) { root = delete(root, x); }

    private Node delete(Node n, int x) {                 // returns the new subtree root
        if (n == null) return null;
        if (x < n.val) n.left = delete(n.left, x);
        else if (x > n.val) n.right = delete(n.right, x);
        else {
            if (n.left == null) return n.right;
            if (n.right == null) return n.left;
            Node s = n.right;                            // inorder successor
            while (s.left != null) s = s.left;
            n.val = s.val;
            n.right = delete(n.right, s.val);
        }
        return n;
    }

    void inorder(Node n, List<Integer> out) {
        if (n == null) return;
        inorder(n.left, out); out.add(n.val); inorder(n.right, out);
    }

    static boolean isValid(Node n, long lo, long hi) {
        if (n == null) return true;
        if (n.val <= lo || n.val >= hi) return false;
        return isValid(n.left, lo, n.val) && isValid(n.right, n.val, hi);
    }

    public static void main(String[] args) {
        BST t = new BST();
        for (int k : new int[]{50, 30, 70, 20, 40, 60, 80}) t.insert(k);
        t.delete(20); t.delete(30); t.delete(50);
        List<Integer> out = new ArrayList<>();
        t.inorder(t.root, out);
        System.out.println(out + " valid=" + isValid(t.root, Long.MIN_VALUE, Long.MAX_VALUE));
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int val; Node *left = nullptr, *right = nullptr;
    Node(int v) : val(v) {}
};

Node* insert(Node* n, int x) {                       // returns the (possibly new) subtree root
    if (!n) return new Node(x);
    if (x < n->val) n->left = insert(n->left, x);
    else if (x > n->val) n->right = insert(n->right, x);   // equal keys are ignored
    return n;
}

Node* search(Node* n, int x) {
    while (n && n->val != x) n = x < n->val ? n->left : n->right;
    return n;
}

Node* erase(Node* n, int x) {
    if (!n) return nullptr;
    if (x < n->val) n->left = erase(n->left, x);
    else if (x > n->val) n->right = erase(n->right, x);
    else {
        if (!n->left)  { Node* r = n->right; delete n; return r; }
        if (!n->right) { Node* l = n->left;  delete n; return l; }
        Node* s = n->right;                          // inorder successor
        while (s->left) s = s->left;
        n->val = s->val;
        n->right = erase(n->right, s->val);
    }
    return n;
}

void inorder(Node* n, vector<int>& out) {
    if (!n) return;
    inorder(n->left, out); out.push_back(n->val); inorder(n->right, out);
}

bool isValid(Node* n, long long lo, long long hi) {
    if (!n) return true;
    if (n->val <= lo || n->val >= hi) return false;
    return isValid(n->left, lo, n->val) && isValid(n->right, n->val, hi);
}

int main() {
    Node* root = nullptr;
    for (int k : {50, 30, 70, 20, 40, 60, 80}) root = insert(root, k);
    root = erase(root, 20); root = erase(root, 30); root = erase(root, 50);
    vector<int> out; inorder(root, out);
    for (int x : out) cout << x << " ";             // 40 60 70 80
    cout << "\\nvalid=" << isValid(root, LLONG_MIN, LLONG_MAX) << "\\n";
}
`,
    },

    complexity: [
      { label: 'search / insert / delete (balanced or random)', time: 'O(log n)', space: 'O(1)', note: 'iterative; recursive versions use O(h) stack' },
      { label: 'search / insert / delete (worst: sorted input)', time: 'O(n)', space: 'O(1)', note: 'tree degenerates to a linked list' },
      { label: 'min / max / successor', time: 'O(h)', space: 'O(1)' },
      { label: 'inorder traversal (sorted dump)', time: 'O(n)', space: 'O(h)' },
      { label: 'validate BST', time: 'O(n)', space: 'O(h)' },
    ],
    complexityNote: '<p>Everything is <b>O(height)</b>. The average height of a BST built from <i>randomly ordered</i> keys is about 1.39 log<sub>2</sub> n, but an adversarial (e.g. sorted) order gives n. Self-balancing variants (AVL, red-black) guarantee O(log n).</p>',

    viz: [
      {
        title: 'BST playground',
        legend: { current: 'node being compared', visited: 'already passed', path: 'the route taken', found: 'found, new node or successor', swap: 'node being deleted', frontier: 'child that moves up', done: 'already printed' },
        mode: 'ds',
        inputs: [{ name: 'init', label: 'Initial keys (inserted left to right)', type: 'numbers', default: '50, 30, 70, 20, 40, 60, 80' }],
        init: ({ init }) => {
          const s = { root: null, nid: 0 };
          init.slice(0, 15).forEach((x) => bstInsertQuiet(s, x));
          return s;
        },
        render: (s) => ({
          msg: s.root ? 'BST with <b>' + bstSize(s.root) + '</b> keys, height ' + bstHeight(s.root) + ' (edges). Choose an operation.' : 'Empty BST. Insert a key to create the root.',
          views: [bstView(s)],
        }),
        ops: [
          {
            label: 'Insert', arg: { type: 'number', default: '45', label: 'key' },
            pseudocode: [
              'insert(x):',
              '  if root is null: root = Node(x); return',
              '  cur = root',
              '  loop:',
              '    if x == cur.key: return            // duplicate: ignore',
              '    side = left if x < cur.key else right',
              '    if cur.side is null: cur.side = Node(x); return',
              '    cur = cur.side',
            ],
            run: function* (s, x) {
              if (bstSize(s.root) >= 15) { yield { line: 1, msg: 'Playground limit: 15 keys.', views: [bstView(s)] }; return; }
              yield { line: 1, msg: 'Insert <b>' + x + '</b>: start at the root and walk down.', views: [bstView(s)] };
              if (!s.root) {
                s.root = { id: s.nid++, v: x, l: null, r: null };
                yield { line: 2, msg: 'The tree is empty: <b>' + x + '</b> becomes the root.', views: [bstView(s, { [s.root.id]: 'found' })] };
                return;
              }
              let cur = s.root;
              const states = {}, edges = {};
              for (;;) {
                states[cur.id] = 'current';
                if (x === cur.v) { yield { line: 5, msg: x + ' is already in the tree (equal to ' + cur.v + '): duplicates are ignored.', views: [bstView(s, states, {}, edges)] }; return; }
                const k = x < cur.v ? 'l' : 'r';
                yield { line: [5, 6], msg: x + (x < cur.v ? ' &lt; ' : ' &gt; ') + cur.v + ', so go <b>' + (k === 'l' ? 'left' : 'right') + '</b>.', views: [bstView(s, states, {}, edges)] };
                if (!cur[k]) {
                  const nn = { id: s.nid++, v: x, l: null, r: null };
                  cur[k] = nn;
                  states[cur.id] = 'visited'; states[nn.id] = 'found'; edges[nn.id] = 'path';
                  yield { line: 7, msg: 'The ' + (k === 'l' ? 'left' : 'right') + ' spot under ' + cur.v + ' is empty: put <b>' + x + '</b> here.', views: [bstView(s, states, {}, edges)] };
                  return;
                }
                states[cur.id] = 'visited'; edges[cur[k].id] = 'path';
                cur = cur[k];
                yield { line: 8, msg: 'Move to ' + cur.v + '.', views: [bstView(s, Object.assign({}, states, { [cur.id]: 'current' }), {}, edges)] };
              }
            },
          },
          {
            label: 'Search', arg: { type: 'number', default: '60', label: 'key' },
            pseudocode: [
              'search(x):',
              '  cur = root',
              '  while cur is not null:',
              '    if x == cur.key: return cur          // found',
              '    cur = cur.left if x < cur.key else cur.right',
              '  return null                            // fell off the tree',
            ],
            run: function* (s, x) {
              yield { line: 1, msg: 'search(<b>' + x + '</b>) starts at the root.', views: [bstView(s)] };
              let cur = s.root;
              const states = {}, edges = {};
              while (cur) {
                states[cur.id] = 'current';
                if (x === cur.v) { states[cur.id] = 'found'; yield { line: 4, msg: '<b>Found</b> ' + x + '.', vars: { found: true }, views: [bstView(s, states, {}, edges)] }; return; }
                const k = x < cur.v ? 'l' : 'r';
                yield { line: [3, 5], msg: x + (x < cur.v ? ' &lt; ' : ' &gt; ') + cur.v + ', so ' + (k === 'l' ? 'skip everything on the right: go left' : 'skip everything on the left: go right') + '.', views: [bstView(s, states, {}, edges)] };
                states[cur.id] = 'visited';
                if (cur[k]) edges[cur[k].id] = 'path';
                cur = cur[k];
              }
              yield { line: 6, msg: 'Hit an empty spot: <b>' + x + '</b> is not in the tree.', vars: { found: false }, views: [bstView(s, states, {}, edges)] };
            },
          },
          {
            label: 'Delete', arg: { type: 'number', default: '50', label: 'key' },
            pseudocode: [
              'delete(x):',
              '  find node z holding x (search path); if none: return',
              '  if z has no children: unlink z',
              '  else if z has one child: replace z by that child',
              '  else:  s = min of z.right  (inorder successor)',
              '         z.key = s.key;  delete s from z.right   // s has no left child',
            ],
            run: function* (s, x) {
              yield { line: 1, msg: 'delete(<b>' + x + '</b>): first find the node.', views: [bstView(s)] };
              let cur = s.root, parent = null, side = null;
              const states = {}, edges = {};
              while (cur && cur.v !== x) {
                states[cur.id] = 'current';
                yield { line: 2, msg: x + (x < cur.v ? ' &lt; ' : ' &gt; ') + cur.v + ', go ' + (x < cur.v ? 'left' : 'right') + '.', views: [bstView(s, states, {}, edges)] };
                states[cur.id] = 'visited';
                parent = cur; side = x < cur.v ? 'l' : 'r';
                cur = cur[side];
                if (cur) edges[cur.id] = 'path';
              }
              if (!cur) { yield { line: 2, msg: x + ' is not in the tree: nothing to delete.', views: [bstView(s, states, {}, edges)] }; return; }
              states[cur.id] = 'swap';
              const link = (n) => { if (!parent) s.root = n; else parent[side] = n; };
              if (!cur.l && !cur.r) {
                yield { line: 3, msg: 'Found ' + x + ': it has <b>no children</b>. Just remove it.', views: [bstView(s, states, {}, edges)] };
                link(null);
                yield { line: 3, msg: 'Leaf removed.', views: [bstView(s)] };
              } else if (!cur.l || !cur.r) {
                const ch = cur.l || cur.r;
                yield { line: 4, msg: 'Found ' + x + ': it has <b>one child</b> (' + ch.v + '). Its parent adopts that child.', views: [bstView(s, Object.assign({}, states, { [ch.id]: 'frontier' }), {}, edges)] };
                link(ch);
                yield { line: 4, msg: 'Removed. The child moved up one level.', views: [bstView(s, { [ch.id]: 'found' })] };
              } else {
                yield { line: 5, msg: 'Found ' + x + ': it has <b>two children</b>. Find the next bigger key: go right once, then left as far as possible.', views: [bstView(s, states, {}, edges)] };
                let sp = cur, sc = cur.r;
                states[sc.id] = 'current';
                yield { line: 5, msg: 'Go right once, to ' + sc.v + '.', views: [bstView(s, states, {}, edges)] };
                while (sc.l) {
                  states[sc.id] = 'visited'; sp = sc; sc = sc.l; states[sc.id] = 'current';
                  yield { line: 5, msg: 'Go left to ' + sc.v + '.', views: [bstView(s, states, {}, edges)] };
                }
                states[sc.id] = 'found';
                yield { line: 5, msg: 'Stop at <b>' + sc.v + '</b>: it is the next bigger key after ' + x + '.', views: [bstView(s, states, {}, edges)] };
                const old = cur.v;
                cur.v = sc.v;
                yield { line: 6, msg: 'Copy ' + sc.v + ' over ' + old + '. It appears twice for a moment.', views: [bstView(s, { [cur.id]: 'swap', [sc.id]: 'found' }, {}, edges)] };
                if (sp === cur) sp.r = sc.r; else sp.l = sc.r;
                yield { line: 6, msg: 'Remove the original ' + sc.v + '. The tree is a valid BST again.', views: [bstView(s, { [cur.id]: 'found' })] };
              }
            },
          },
          {
            label: 'Find min',
            pseudocode: ['min():', '  cur = root', '  while cur.left is not null: cur = cur.left', '  return cur          // the leftmost node'],
            run: function* (s) {
              if (!s.root) { yield { line: 1, msg: 'The tree is empty.', views: [bstView(s)] }; return; }
              let cur = s.root;
              const states = {};
              yield { line: 2, msg: 'Start at the root.', views: [bstView(s, { [cur.id]: 'current' })] };
              while (cur.l) {
                states[cur.id] = 'visited';
                cur = cur.l;
                states[cur.id] = 'current';
                yield { line: 3, msg: 'There is a smaller key on the left: go to ' + cur.v + '.', views: [bstView(s, states)] };
              }
              states[cur.id] = 'found';
              yield { line: 4, msg: 'No left child: the minimum key is <b>' + cur.v + '</b>.', vars: { min: cur.v }, views: [bstView(s, states)] };
            },
          },
          {
            label: 'Inorder (sorted)',
            pseudocode: ['inorder(node):', '  if node is null: return', '  inorder(node.left)', '  visit(node)', '  inorder(node.right)'],
            run: function* (s) {
              if (!s.root) { yield { line: 2, msg: 'The tree is empty.', views: [bstView(s)] }; return; }
              const out = [], seen = {};
              function* go(n) {
                if (!n) return;
                yield* go(n.l);
                out.push(n.v); seen[n.id] = 'done';
                yield { line: 4, msg: 'Visit <b>' + n.v + '</b>. Keys come out in increasing order.', views: [bstView(s, Object.assign({}, seen, { [n.id]: 'found' })), { kind: 'array', label: 'Inorder output', items: out.slice() }] };
                yield* go(n.r);
              }
              yield* go(s.root);
              yield { line: 5, msg: 'Done: the inorder traversal of a BST is sorted: [' + out.join(', ') + '].', views: [bstView(s, seen), { kind: 'array', label: 'Inorder output', items: out.slice(), states: Object.fromEntries(out.map((_, i) => [i, 'done'])) }] };
            },
          },
        ],
      },
      {
        title: 'Validate a BST (bounds)',
        legend: { current: 'node being checked', done: 'passed its bounds', error: 'breaks its bounds' },
        pseudocode: [
          'valid(node, lo, hi):',
          '  if node is null: return true',
          '  if not (lo < node.key < hi): return false',
          '  return valid(node.left, lo, node.key) and valid(node.right, node.key, hi)',
        ],
        inputs: [{ name: 'tree', label: 'Tree (level order, null = no child)', type: 'string', default: '5,1,8,null,null,4,9' }],
        presets: [
          { label: 'Valid BST', values: { tree: '5,3,8,1,4,7,9' } },
          { label: 'Trap: 4 is under 8 but below 5', values: { tree: '5,1,8,null,null,4,9' } },
          { label: 'Duplicate key', values: { tree: '2,2,3' } },
          { label: 'Single node', values: { tree: '10' } },
        ],
        random: () => {
          const t = randTreeStr(6, 11).split(',');
          if (Math.random() < 0.6) {
            const idx = t.map((x, i) => (x === 'null' ? -1 : i)).filter((i) => i >= 0);
            const a = idx[util.randInt(0, idx.length - 1)], b = idx[util.randInt(0, idx.length - 1)];
            const tmp = t[a]; t[a] = t[b]; t[b] = tmp;
          }
          return { tree: t.join(',') };
        },
        run: function* ({ tree }) {
          const root = makeTree(tree);
          const states = {}, notes = {};
          const F = (line, msg, extra) => ({
            line, msg, vars: extra || {},
            views: [{ kind: 'tree', label: 'Tree (note = allowed open interval for that node)', root, states: Object.assign({}, states), notes: Object.assign({}, notes) }],
          });
          const b = (v, inf) => (v === null ? inf : String(v));
          const rng = (lo, hi) => (lo === null && hi === null ? 'anything (no limits yet)' : lo === null ? 'below ' + hi : hi === null ? 'above ' + lo : 'between ' + lo + ' and ' + hi);
          function* v(n, lo, hi) {
            if (!n) return true;
            states[n.id] = 'current';
            notes[n.id] = '(' + b(lo, '-∞') + ', ' + b(hi, '+∞') + ')';
            const ok = (lo === null || n.label > lo) && (hi === null || n.label < hi);
            if (!ok) {
              states[n.id] = 'error';
              yield F(3, '<b>' + n.label + '</b> must be ' + rng(lo, hi) + ' but is not: <b>not a BST</b>. (Every ancestor sets a limit, not only the parent.)', { node: n.label, lo: b(lo, '-inf'), hi: b(hi, '+inf') });
              return false;
            }
            yield F([2, 3], 'Check <b>' + n.label + '</b>: it must be ' + rng(lo, hi) + '. OK. Its left child must stay below ' + n.label + ', right child above it.', { node: n.label, lo: b(lo, '-inf'), hi: b(hi, '+inf') });
            states[n.id] = 'done';
            if (!(yield* v(n.left, lo, n.label))) return false;
            return yield* v(n.right, n.label, hi);
          }
          const ok = yield* v(root, null, null);
          yield F(ok ? 4 : 3, ok ? 'Every node respected its bounds: <b>valid BST</b>.' : 'Found a broken node: <b>not a valid BST</b>.', { valid: ok });
        },
      },
    ],

    quiz: [
      { q: 'Insert the keys 50, 30, 70, 20, 40, 60, 80 into an empty BST, in this order. What is the height of the tree in edges?', options: ['1', '3', '2', '6'], answer: 2, explain: '50 is the root, 30 and 70 its children, and the remaining four keys are the leaves below them. That is 3 levels, so height 2 edges.' },
      { q: 'Insert 1, 2, 3, 4, 5 (in this order) into an empty BST. What is the height in edges?', options: ['4', '2', '5', '3'], answer: 0, explain: 'Each key is larger than all previous ones, so it goes to the right of the last node: a right-leaning chain of 5 nodes, height 4. Sorted input is the BST worst case.' },
      { q: 'A node with two children is deleted from a BST. Which replacement keeps the BST property?', options: ['Its left child', 'Its parent', 'The maximum key of its right subtree', 'Its inorder successor (minimum of the right subtree) or predecessor'], answer: 3, explain: 'The successor is the smallest key larger than the deleted key, so everything on the left stays smaller and everything on the right stays larger. The predecessor works symmetrically.' },
      { q: 'Why is checking only "left.val &lt; node.val &lt; right.val" at each node NOT enough to validate a BST?', options: ['It is too slow', 'A deeper node can violate the bound of a more distant ancestor', 'It fails for leaf nodes', 'It only works for complete trees'], answer: 1, explain: 'The BST rule applies to whole subtrees. A key such as 4 in the right subtree of 5 can satisfy 4 &lt; 8 locally yet still be smaller than 5. Pass (lo, hi) bounds down, or check that the inorder sequence is strictly increasing.' },
      { q: 'What is the worst-case time of searching a BST with n keys that was built without any balancing?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 2, explain: 'The tree can degenerate into a chain (e.g. sorted insertions); searching walks the whole chain: O(height) = O(n).' },
      { q: 'BST built by inserting 8, 3, 10, 1, 6, 14, 4, 7, 13. You delete 3 (it has children 1 and 6). Which key replaces it?', options: ['4', '6', '1', '7'], answer: 0, explain: 'The inorder successor is the minimum of the right subtree of 3. That subtree is rooted at 6 with left child 4 and right child 7, so the minimum is 4.' },
      { q: 'Where is the smallest key of a BST located?', options: ['At the root', 'At the most recently inserted node', 'At a leaf on the right side', 'At the leftmost node (keep following left children)'], answer: 3, explain: 'Smaller keys always go left, so the minimum has no left child: follow left pointers until null. Likewise the maximum is the rightmost node.' },
    ],

    problems: [
      { title: 'Range Sum of BST', url: 'https://leetcode.com/problems/range-sum-of-bst/', difficulty: 'Easy', note: 'Prune: skip the left subtree if node < low, the right subtree if node > high.' },
      { title: 'Search in a Binary Search Tree', url: 'https://leetcode.com/problems/search-in-a-binary-search-tree/', difficulty: 'Easy', note: 'The iterative search loop from this lesson.' },
      { title: 'Convert Sorted Array to Binary Search Tree', url: 'https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/', difficulty: 'Easy', note: 'Middle element as the root, recurse on each half.' },
      { title: 'Insert into a Binary Search Tree', url: 'https://leetcode.com/problems/insert-into-a-binary-search-tree/', difficulty: 'Medium', note: 'Recursively return the (possibly new) subtree root.' },
      { title: 'Delete Node in a BST', url: 'https://leetcode.com/problems/delete-node-in-a-bst/', difficulty: 'Medium', note: 'Three cases; use the inorder successor for two children.' },
      { title: 'Validate Binary Search Tree', url: 'https://leetcode.com/problems/validate-binary-search-tree/', difficulty: 'Medium', note: 'Pass (lo, hi) bounds; use long/None sentinels to survive INT_MIN values.' },
      { title: 'Kth Smallest Element in a BST', url: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/', difficulty: 'Medium', note: 'Iterative inorder and stop at the k-th pop.' },
      { title: 'Lowest Common Ancestor of a Binary Search Tree', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/', difficulty: 'Medium', note: 'Walk down until the two keys fall on different sides.' },
    ],
  });

  // =====================================================================================
  // 5. avl-tree  (node = {id, v, l, r, h}; h counts NODES, null = 0, leaf = 1)
  // =====================================================================================
  const ah = (n) => (n ? n.h : 0);
  const abf = (n) => (n ? ah(n.l) - ah(n.r) : 0);
  const aupd = (n) => { n.h = 1 + Math.max(ah(n.l), ah(n.r)); };
  const avlCount = (n) => (n ? 1 + avlCount(n.l) + avlCount(n.r) : 0);
  const rotR = (y) => { const x = y.l; y.l = x.r; x.r = y; aupd(y); aupd(x); return x; };
  const rotL = (x) => { const y = x.r; x.r = y.l; y.l = x; aupd(x); aupd(y); return y; };
  const relink = (s, parent, oldN, newN) => { if (!parent) s.root = newN; else if (parent.l === oldN) parent.l = newN; else parent.r = newN; };
  const sgn = (b) => (b > 0 ? '+' + b : String(b));
  function avlView(s, states, edgeStates, label) {
    const notes = {}, base = {};
    (function w(n) {
      if (!n) return;
      const b = abf(n);
      notes[n.id] = 'h=' + n.h + ' bf=' + sgn(b);
      if (Math.abs(b) > 1) base[n.id] = 'error';
      w(n.l); w(n.r);
    })(s.root);
    const cv = (n) => (n ? { id: n.id, label: n.v, left: cv(n.l), right: cv(n.r) } : null);
    return { kind: 'tree', label: label || 'AVL tree (note: h = height in nodes, bf = h(left) - h(right))', root: cv(s.root), states: Object.assign(base, states || {}), notes, edgeStates: edgeStates || {} };
  }
  const avlPseudo = (second) => [
    'insert(x):          // BST insert, then fix balance on the way back up'.replace('insert(x)', second.name),
    second.line2,
    '  for n in ancestors, bottom to top:',
    '    n.h = 1 + max(h(n.left), h(n.right));  bf = h(n.left) - h(n.right)',
    '    if bf > 1:  if bf(n.left) < 0: rotateLeft(n.left)        // LR first step',
    '                rotateRight(n)                               // LL, or finishing LR',
    '    if bf < -1: if bf(n.right) > 0: rotateRight(n.right)     // RL first step',
    '                rotateLeft(n)                                // RR, or finishing RL',
    '    if the subtree height is unchanged: stop (ancestors unaffected)',
  ];
  const AVL_INSERT_PSEUDO = avlPseudo({ name: 'insert(x)', line2: '  BST-insert x as a new leaf; remember the ancestors on the path' });
  const AVL_DELETE_PSEUDO = avlPseudo({ name: 'delete(x)', line2: '  BST-delete x (leaf / one child / copy inorder successor); remember the ancestors' });

  // Retrace from the deepest changed ancestor to the root, rotating where |bf| > 1.
  function* avlRetrace(s, path) {
    for (let i = path.length - 1; i >= 0; i--) {
      const n = path[i], parent = i > 0 ? path[i - 1] : null;
      const old = n.h;
      aupd(n);
      const bf = abf(n);
      const bal = Math.abs(bf) <= 1;
      yield {
        line: 4,
        msg: 'Check <b>' + n.v + '</b>: height ' + n.h + ', balance = left ' + ah(n.l) + ' - right ' + ah(n.r) + ' = <b>' + sgn(bf) + '</b>.' + (bal ? ' Fine (-1, 0 or +1).' : ' <b>Off by 2: out of balance!</b>'),
        vars: { node: n.v, h: n.h, bf },
        views: [avlView(s, { [n.id]: bal ? 'current' : 'error' })],
      };
      let top = n;
      if (!bal) {
        const kind = bf > 1 ? (abf(n.l) >= 0 ? 'LL' : 'LR') : (abf(n.r) <= 0 ? 'RR' : 'RL');
        const why = {
          LL: 'Left-Left: too tall on the left, in a straight line. One <b>right rotation</b> at ' + n.v + ' fixes it.',
          RR: 'Right-Right: too tall on the right, in a straight line. One <b>left rotation</b> at ' + n.v + ' fixes it.',
          LR: 'Left-Right: a zig-zag. First rotate ' + (n.l && n.l.v) + ' left to straighten it, then rotate right at ' + n.v + '.',
          RL: 'Right-Left: a zig-zag. First rotate ' + (n.r && n.r.v) + ' right to straighten it, then rotate left at ' + n.v + '.',
        }[kind];
        yield { line: bf > 1 ? 5 : 7, msg: '<b>' + kind + ' case.</b> ' + why, vars: { node: n.v, bf, case: kind }, views: [avlView(s, { [n.id]: 'error' })] };
        const nv = n.v;
        if (kind === 'LR') {
          const c = n.l;
          n.l = rotL(c);
          yield { line: 5, msg: 'Rotate LEFT around ' + c.v + ': ' + n.l.v + ' moves up. Now it is a straight Left-Left line.', views: [avlView(s, { [n.l.id]: 'special', [n.id]: 'error' })] };
        } else if (kind === 'RL') {
          const c = n.r;
          n.r = rotR(c);
          yield { line: 7, msg: 'Rotate RIGHT around ' + c.v + ': ' + n.r.v + ' moves up. Now it is a straight Right-Right line.', views: [avlView(s, { [n.r.id]: 'special', [n.id]: 'error' })] };
        }
        top = bf > 1 ? rotR(n) : rotL(n);
        relink(s, parent, n, top);
        yield { line: bf > 1 ? 6 : 8, msg: 'Rotate ' + (bf > 1 ? 'RIGHT' : 'LEFT') + ' around ' + nv + ': <b>' + top.v + '</b> is now the top of this part. Height ' + top.h + ', and everything here is balanced.', vars: { newRoot: top.v, h: top.h }, views: [avlView(s, { [top.id]: 'found' })] };
      }
      if (top.h === old) {
        yield { line: 9, msg: 'Height is still ' + old + ', so nothing above changes. Stop checking.', views: [avlView(s, { [top.id]: 'done' })] };
        return;
      }
    }
    yield { line: 3, msg: 'Reached the root: the whole tree is balanced.', views: [avlView(s)] };
  }

  function* avlInsertGen(s, x) {
    if (avlCount(s.root) >= 15) { yield { line: 1, msg: 'Playground limit: 15 keys.', views: [avlView(s)] }; return; }
    yield { line: 1, msg: 'Insert <b>' + x + '</b>: first, a normal BST insert.', views: [avlView(s)] };
    if (!s.root) {
      s.root = { id: s.nid++, v: x, l: null, r: null, h: 1 };
      yield { line: 2, msg: 'Empty tree: <b>' + x + '</b> becomes the root.', views: [avlView(s, { [s.root.id]: 'found' })] };
      return;
    }
    const path = [], states = {}, edges = {};
    let cur = s.root;
    for (;;) {
      states[cur.id] = 'current';
      if (x === cur.v) { yield { line: 2, msg: x + ' is already present: ignore the duplicate.', views: [avlView(s, states, edges)] }; return; }
      const k = x < cur.v ? 'l' : 'r';
      yield { line: 2, msg: x + (x < cur.v ? ' &lt; ' : ' &gt; ') + cur.v + ': go ' + (k === 'l' ? 'left' : 'right') + '.', views: [avlView(s, states, edges)] };
      path.push(cur);
      states[cur.id] = 'visited';
      if (!cur[k]) {
        const nn = { id: s.nid++, v: x, l: null, r: null, h: 1 };
        cur[k] = nn;
        states[nn.id] = 'found'; edges[nn.id] = 'path';
        yield { line: 2, msg: 'Add <b>' + x + '</b> as a new leaf. Now walk back up and check balance.', views: [avlView(s, states, edges)] };
        break;
      }
      cur = cur[k];
      edges[cur.id] = 'path';
    }
    yield* avlRetrace(s, path);
  }

  function* avlDeleteGen(s, x) {
    yield { line: 1, msg: 'Delete <b>' + x + '</b>: first, a normal BST delete.', views: [avlView(s)] };
    let cur = s.root;
    const path = [], states = {}, edges = {};
    while (cur && cur.v !== x) {
      states[cur.id] = 'current';
      yield { line: 2, msg: x + (x < cur.v ? ' &lt; ' : ' &gt; ') + cur.v + ': go ' + (x < cur.v ? 'left' : 'right') + '.', views: [avlView(s, states, edges)] };
      states[cur.id] = 'visited';
      path.push(cur);
      cur = x < cur.v ? cur.l : cur.r;
      if (cur) edges[cur.id] = 'path';
    }
    if (!cur) { yield { line: 2, msg: x + ' is not in the tree: nothing to delete.', views: [avlView(s, states, edges)] }; return; }
    states[cur.id] = 'swap';
    if (!cur.l || !cur.r) {
      const ch = cur.l || cur.r;
      yield { line: 2, msg: 'Found ' + x + ' with ' + (ch ? 'one child (' + ch.v + '): the parent adopts it' : 'no children: unlink the leaf') + '.', views: [avlView(s, states, edges)] };
      relink(s, path.length ? path[path.length - 1] : null, cur, ch);
      yield { line: 2, msg: 'Removed. Walk back up and check balance.', views: [avlView(s)] };
    } else {
      yield { line: 2, msg: 'Found ' + x + ' with two children: use the next bigger key (go right, then far left).', views: [avlView(s, states, edges)] };
      path.push(cur);
      let sc = cur.r;
      while (sc.l) { path.push(sc); sc = sc.l; }
      const sp = path[path.length - 1];
      yield { line: 2, msg: 'The successor is <b>' + sc.v + '</b>. Copy it into the node, then remove the successor node.', views: [avlView(s, { [cur.id]: 'swap', [sc.id]: 'found' }, edges)] };
      cur.v = sc.v;
      if (sp === cur) cur.r = sc.r; else sp.l = sc.r;
      yield { line: 2, msg: 'Removed. Walk back up from ' + sp.v + ' and check balance.', views: [avlView(s, { [cur.id]: 'found' })] };
    }
    yield* avlRetrace(s, path);
  }

  function avlFromList(list) {
    const s = { root: null, nid: 0 };
    list.slice(0, 15).forEach((x) => { for (const f of avlInsertGen(s, x)) { void f; } });
    return s;
  }

  DSA.topic({
    id: 'avl-tree',
    title: 'AVL Tree (Self-Balancing)',
    level: 'advanced',
    minutes: 60,
    summary: 'A BST that keeps every node\'s subtree heights within 1 of each other using rotations, guaranteeing O(log n) search, insert and delete.',
    tags: ['tree', 'AVL', 'self-balancing', 'rotation', 'balance factor', 'BST'],
    prereqs: ['bst', 'tree-recursion'],

    glance: {
      idea: 'A BST that <b>repairs itself with rotations</b> so that the two sides of every node differ in height by at most 1. Height stays O(log n), so everything stays fast.',
      analogy: 'a seesaw that tips back to level the moment one side gets too heavy.',
      steps: [
        'Insert or delete like a normal BST.',
        'Walk back up to the root, recomputing each height.',
        'Balance factor <code>bf = height(left) - height(right)</code>. Fine if -1, 0 or +1.',
        '<code>bf = +2</code> (left-heavy): if left child bf ≥ 0 (LL) rotate right at the node; else (LR) rotate left at the child, then right at the node.',
        '<code>bf = -2</code> (right-heavy): mirror it. Right child bf ≤ 0 (RR) rotate left; else (RL) rotate right at the child, then left.',
        'Rotations keep sorted order and cost O(1). Height ≤ about 1.44·log₂ n, so every op is O(log n).',
      ],
      when: [
        '"Guaranteed O(log n) even for sorted input".',
        'Ordered map or set with many lookups (TreeMap, std::set).',
        'You are asked how rotations or balance factors work.',
      ],
      gotchas: [
        'Name the case by the path to the heavy side: left-left, left-right, and so on.',
        'Update heights bottom-up <b>after</b> each rotation, in the right order.',
        'Insert needs at most one rotation fix; delete may need one per ancestor.',
        'On delete, a child with bf = 0 needs a single rotation, not a double.',
      ],
    },
    story: [
      { title: 'The problem', html: `<p class="big">A BST can lean into a chain.</p><div class="eg">insert 1, 2, 3:
1
 \\
  2
   \\
    3      ← as slow as a list</div>` },
      { title: 'The balance rule', html: `<p>For every node, compare the <b>height</b> of its two sides. The difference (the <dfn title="height of left subtree minus height of right subtree">balance factor</dfn>) must be -1, 0 or +1.</p><div class="eg">node 1: left height 0, right height 2
bf = 0 - 2 = -2 → too heavy on the right!</div>` },
      { title: 'The fix: rotate', html: `<p>A <b>rotation</b> lifts the middle node up and lowers the top node. It changes the shape but <b>not</b> the sorted order.</p><div class="eg">1                2
 \\              / \\
  2     →      1   3
   \\
    3</div>` },
      { title: 'Four cases', html: `<p>Name the case by the <b>path to the extra-tall spot</b>:</p><div class="eg">down-left, straight (3,2,1): rotate right
down-right, straight (1,2,3): rotate left
left then right (3,1,2): rotate 1 left, then 3 right
right then left (1,3,2): the mirror of that</div><p>Called Left-Left, Right-Right, Left-Right, Right-Left.</p>` },
      { title: 'When do we check?', html: `<p>After an insert or delete, walk <b>back up</b> from the changed spot. Update each height, check the balance factor, and rotate if it hits ±2.</p><p>A rotation is just a few link changes, and the walk is at most as long as the tree is tall.</p>` },
      { title: 'Why it pays off', html: `<p>Each extra level doubles how many keys fit. So the height stays small, and search, insert and delete take only a few steps (<b>O(log n)</b>).</p><div class="eg">1,000 keys → about 10 levels
1,000,000 keys → about 20 levels</div><p>Press <b>Play</b> on "Sorted" and watch the rotations.</p>` },
    ],

    lesson: [
      {
        h: 'The problem AVL trees solve',
        html: `<p>A plain BST is only fast if it stays <i>bushy</i>. Insert 1, 2, 3, ... , n in order and you get a chain with height n - 1, so every operation costs O(n), no better than a linked list. We want a BST whose height is <b>always</b> O(log n), whatever the insertion order.</p>
        <p>The <b>AVL tree</b> (Adelson-Velsky and Landis, 1962, the first self-balancing BST) enforces one simple invariant at <b>every</b> node:</p>
        <div class="callout"><b>AVL invariant:</b> the heights of the left and right subtrees of every node differ by at most 1. Equivalently, the <b>balance factor</b> <code>bf(n) = height(n.left) - height(n.right)</code> is always in <code>{-1, 0, +1}</code>.</div>
        <p>After each insert or delete the invariant may break at some ancestors (a balance factor becomes +2 or -2). We repair it with local pointer changes called <b>rotations</b>, which change the shape but <b>preserve the inorder order</b>, so the tree remains a valid BST. Each node stores its own height (<code>h</code>), updated bottom-up; the visualizer prints <code>h</code> and <code>bf</code> next to every node (height counted in nodes, leaf = 1, null = 0).</p>`,
      },
      {
        h: 'Why the height is O(log n)',
        html: `<p>Let <code>N(h)</code> be the <b>minimum</b> number of nodes in an AVL tree of height <code>h</code>. The sparsest such tree has a root, one subtree of height h - 1 and the other of height h - 2 (the most lopsided the invariant allows):</p>
        <pre>N(h) = N(h-1) + N(h-2) + 1,     N(0) = 0, N(1) = 1</pre>
        <table><tr><th>h</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr><tr><td>min nodes N(h)</td><td>1</td><td>2</td><td>4</td><td>7</td><td>12</td><td>20</td></tr></table>
        <p>This is a Fibonacci-like recurrence, so <code>N(h)</code> grows like <code>phi<sup>h</sup></code> with <code>phi &asymp; 1.618</code>. Inverting: an AVL tree with n nodes has height at most about <b>1.44 &middot; log<sub>2</sub> n</b>. Therefore search, insert and delete, which all walk root-to-leaf paths, are <b>guaranteed O(log n)</b>. A perfectly balanced tree has height log<sub>2</sub> n, so AVL is at most 44% taller than the ideal.</p>`,
      },
      {
        h: 'Rotations: the four cases',
        html: `<p>A <b>rotation</b> lifts one node above its parent while keeping the BST order. A <b>right rotation</b> at <code>y</code> (with left child <code>x</code>): <code>x</code> becomes the subtree root, <code>y</code> becomes the right child of <code>x</code>, and <code>x</code>'s old right subtree <code>T2</code> becomes the left subtree of <code>y</code> (it was between x and y in order, and still is).</p>
        <pre>      y                 x
     / \\               / \\
    x   T3    --->    T1   y        (right rotation at y)
   / \\                     / \\
  T1  T2                  T2  T3</pre>
        <p>A left rotation is the mirror image. Both are O(1): a few pointer updates plus two height recomputations (the lower node first, then the upper). When a node <code>n</code> has |bf| = 2, look at the <b>heavy child</b>:</p>
        <table><tr><th>Case</th><th>Shape</th><th>bf(n)</th><th>heavy child bf</th><th>Fix</th></tr>
        <tr><td><b>LL</b></td><td>left child, left-leaning</td><td>+2</td><td>&ge; 0</td><td>right rotation at n</td></tr>
        <tr><td><b>RR</b></td><td>right child, right-leaning</td><td>-2</td><td>&le; 0</td><td>left rotation at n</td></tr>
        <tr><td><b>LR</b></td><td>left child, right-leaning ("zig-zag")</td><td>+2</td><td>&lt; 0</td><td>left rotation at the child, then right rotation at n</td></tr>
        <tr><td><b>RL</b></td><td>right child, left-leaning</td><td>-2</td><td>&gt; 0</td><td>right rotation at the child, then left rotation at n</td></tr></table>
        <p><b>Why a single rotation is not enough for the zig-zag:</b> in the LR shape, rotating right at n just moves the heavy middle subtree to the other side and the tree is still unbalanced; straightening the zig-zag first (rotating the child) reduces it to the LL case.</p>
        <p><b>Example.</b> Insert 10, 20, 30 into an empty AVL tree. After 30 the root 10 has bf = 0 - 2 = -2, and its right child 20 leans right (bf -1): the RR case. A left rotation at 10 makes 20 the root with children 10 and 30. Perfectly balanced. Insert 30, 10, 20 instead and you get the LR case: rotate 10 left (20 moves up), then rotate 30 right: again 20 is the root.</p>`,
      },
      {
        h: 'Insert and delete, step by step',
        html: `<p><b>Insert:</b> (1) do the ordinary BST insertion, remembering the path of ancestors; (2) walk back up the path (retrace); at each ancestor recompute <code>h</code> and <code>bf</code>; (3) if |bf| = 2, apply the matching case; (4) stop early as soon as a node's height is the same as before, because then nothing above it can have changed.</p>
        <p>An important fact: <b>a single insertion needs at most one rebalancing</b> (one single or one double rotation). After the rotation the subtree has exactly the height it had before the insertion, so all ancestors are fine again.</p>
        <p><b>Delete:</b> (1) ordinary BST deletion (leaf, one child, or copy the inorder successor and delete it); (2) retrace from the deepest structurally changed node up to the root. Now <b>a rotation can shrink the subtree's height</b>, which may unbalance the next ancestor, so up to O(log n) rotations may be needed along the path. Also, after a deletion the heavy child can have bf = 0, in which case a <b>single</b> rotation (LL/RR) is the right fix; this is why the conditions are <code>&ge; 0</code> and <code>&le; 0</code> and not strict.</p>
        <p>Cost: the path has O(log n) nodes and each does O(1) work, so insert and delete are <b>O(log n)</b> worst case. Try inserting 5 then 3 into the default playground tree and watch the LL case; build a zig-zag to see a double rotation.</p>`,
      },
      {
        h: 'Edge cases, comparisons, and when to use it',
        html: `<ul>
        <li><b>Duplicates:</b> same policy as BST (here ignored). <b>Empty tree / single node:</b> trivial; delete of the last node leaves an empty tree.</li>
        <li><b>Forgetting to update the height</b> after a rotation (lower node first, then the new root), or doing the rotation but not re-attaching the new subtree root to the parent (or to <code>root</code>), are the classic implementation bugs.</li>
        <li><b>Recursion is easier than parent pointers:</b> write <code>insert(node, x)</code> returning the new subtree root, and call <code>rebalance(node)</code> on the way back up (see the code).</li>
        <li><b>AVL vs red-black tree:</b> AVL is more strictly balanced (height &le; 1.44 log n vs 2 log n), so lookups are slightly faster, but inserts/deletes do more rotations. Red-black trees (used in <code>std::map</code>, Java <code>TreeMap</code>) need at most 2-3 rotations per update. For read-heavy workloads choose AVL; in interviews, knowing <i>that it exists and how rotations work</i> matters more than writing red-black code.</li>
        <li><b>Other options:</b> skip lists, B-trees (databases), treaps (random priorities), splay trees (amortised).</li>
        <li><b>Interview signals:</b> "keep it balanced", "O(log n) guaranteed even for sorted input", "ordered map with updates", "count/rank/floor queries on a dynamic set". Often the real question is just "use an ordered set (TreeSet / std::set / sortedcontainers)". If you must implement one, rotations are the whole story.</li></ul>`,
      },
    ],
    takeaways: [
      'AVL invariant: for every node, |height(left) - height(right)| &lt;= 1. The balance factor is always -1, 0 or +1.',
      'The invariant forces height &lt;= ~1.44 log2 n (minimum-node recurrence N(h) = N(h-1) + N(h-2) + 1), so all operations are O(log n) worst case.',
      'Four cases: LL -> right rotation; RR -> left rotation; LR -> left on the child then right; RL -> right on the child then left.',
      'Insert needs at most one rebalancing; delete may rotate at several ancestors. Retrace upward and stop early when a subtree height is unchanged.',
      'Rotations are O(1) and preserve the inorder sequence, so the tree stays a valid BST.',
    ],

    pseudocode: AVL_INSERT_PSEUDO,

    code: {
      python: `
class Node:
    def __init__(self, val):
        self.val, self.left, self.right, self.h = val, None, None, 1

def h(n): return n.h if n else 0
def update(n): n.h = 1 + max(h(n.left), h(n.right))
def bf(n): return h(n.left) - h(n.right) if n else 0

def rot_right(y):                       #     y            x
    x = y.left                          #    / \\    ->    / \\
    y.left, x.right = x.right, y        #   x   T3       T1   y
    update(y); update(x)                #  / \\                / \\
    return x                            # T1  T2             T2  T3

def rot_left(x):
    y = x.right
    x.right, y.left = y.left, x
    update(x); update(y)
    return y

def rebalance(n):                       # call on the way back up
    update(n)
    b = bf(n)
    if b > 1:                           # left heavy
        if bf(n.left) < 0:              # LR: straighten the zig-zag first
            n.left = rot_left(n.left)
        return rot_right(n)             # LL
    if b < -1:                          # right heavy
        if bf(n.right) > 0:             # RL
            n.right = rot_right(n.right)
        return rot_left(n)              # RR
    return n

def insert(n, x):                       # returns the new subtree root
    if n is None: return Node(x)
    if x < n.val: n.left = insert(n.left, x)
    elif x > n.val: n.right = insert(n.right, x)
    else: return n                      # ignore duplicates
    return rebalance(n)

def delete(n, x):
    if n is None: return None
    if x < n.val: n.left = delete(n.left, x)
    elif x > n.val: n.right = delete(n.right, x)
    else:
        if n.left is None: return n.right
        if n.right is None: return n.left
        s = n.right
        while s.left: s = s.left        # inorder successor
        n.val = s.val
        n.right = delete(n.right, s.val)
    return rebalance(n)

def inorder(n, out):
    if n: inorder(n.left, out); out.append(n.val); inorder(n.right, out)
    return out

def check(n):                           # returns height; asserts the AVL invariant
    if n is None: return 0
    hl, hr = check(n.left), check(n.right)
    assert abs(hl - hr) <= 1 and n.h == 1 + max(hl, hr)
    return n.h

root = None
for k in range(1, 101):                 # sorted input: worst case for a plain BST
    root = insert(root, k)
assert check(root) <= 9                 # 1.44 * log2(101) is about 9.6; a plain BST would be 100
for k in range(2, 101, 2):
    root = delete(root, k)
check(root)
assert inorder(root, []) == list(range(1, 101, 2))
print("height after 100 sorted inserts and 50 deletes:", h(root))
`,
      java: `
import java.util.*;

public class AVL {
    static class Node {
        int val, h = 1; Node left, right;
        Node(int v) { val = v; }
    }

    static int h(Node n) { return n == null ? 0 : n.h; }
    static void update(Node n) { n.h = 1 + Math.max(h(n.left), h(n.right)); }
    static int bf(Node n) { return n == null ? 0 : h(n.left) - h(n.right); }

    static Node rotRight(Node y) {
        Node x = y.left;
        y.left = x.right; x.right = y;
        update(y); update(x);
        return x;
    }
    static Node rotLeft(Node x) {
        Node y = x.right;
        x.right = y.left; y.left = x;
        update(x); update(y);
        return y;
    }

    static Node rebalance(Node n) {
        update(n);
        int b = bf(n);
        if (b > 1) {
            if (bf(n.left) < 0) n.left = rotLeft(n.left);     // LR
            return rotRight(n);                                // LL
        }
        if (b < -1) {
            if (bf(n.right) > 0) n.right = rotRight(n.right); // RL
            return rotLeft(n);                                 // RR
        }
        return n;
    }

    static Node insert(Node n, int x) {
        if (n == null) return new Node(x);
        if (x < n.val) n.left = insert(n.left, x);
        else if (x > n.val) n.right = insert(n.right, x);
        else return n;
        return rebalance(n);
    }

    static Node delete(Node n, int x) {
        if (n == null) return null;
        if (x < n.val) n.left = delete(n.left, x);
        else if (x > n.val) n.right = delete(n.right, x);
        else {
            if (n.left == null) return n.right;
            if (n.right == null) return n.left;
            Node s = n.right;
            while (s.left != null) s = s.left;                 // inorder successor
            n.val = s.val;
            n.right = delete(n.right, s.val);
        }
        return rebalance(n);
    }

    static void inorder(Node n, List<Integer> out) {
        if (n == null) return;
        inorder(n.left, out); out.add(n.val); inorder(n.right, out);
    }

    public static void main(String[] args) {
        Node root = null;
        for (int k = 1; k <= 100; k++) root = insert(root, k);
        System.out.println("height after 100 sorted inserts: " + h(root));   // 7
        for (int k = 2; k <= 100; k += 2) root = delete(root, k);
        List<Integer> out = new ArrayList<>();
        inorder(root, out);
        System.out.println(out.size() + " keys left, height " + h(root));
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

struct Node {
    int val, h = 1; Node *left = nullptr, *right = nullptr;
    Node(int v) : val(v) {}
};

int h(Node* n) { return n ? n->h : 0; }
void update(Node* n) { n->h = 1 + max(h(n->left), h(n->right)); }
int bf(Node* n) { return n ? h(n->left) - h(n->right) : 0; }

Node* rotRight(Node* y) {
    Node* x = y->left;
    y->left = x->right; x->right = y;
    update(y); update(x);
    return x;
}
Node* rotLeft(Node* x) {
    Node* y = x->right;
    x->right = y->left; y->left = x;
    update(x); update(y);
    return y;
}

Node* rebalance(Node* n) {
    update(n);
    int b = bf(n);
    if (b > 1) {
        if (bf(n->left) < 0) n->left = rotLeft(n->left);       // LR
        return rotRight(n);                                     // LL
    }
    if (b < -1) {
        if (bf(n->right) > 0) n->right = rotRight(n->right);   // RL
        return rotLeft(n);                                      // RR
    }
    return n;
}

Node* insert(Node* n, int x) {
    if (!n) return new Node(x);
    if (x < n->val) n->left = insert(n->left, x);
    else if (x > n->val) n->right = insert(n->right, x);
    else return n;
    return rebalance(n);
}

Node* erase(Node* n, int x) {
    if (!n) return nullptr;
    if (x < n->val) n->left = erase(n->left, x);
    else if (x > n->val) n->right = erase(n->right, x);
    else {
        if (!n->left)  { Node* r = n->right; delete n; return r; }
        if (!n->right) { Node* l = n->left;  delete n; return l; }
        Node* s = n->right;
        while (s->left) s = s->left;                            // inorder successor
        n->val = s->val;
        n->right = erase(n->right, s->val);
    }
    return rebalance(n);
}

int main() {
    Node* root = nullptr;
    for (int k = 1; k <= 100; k++) root = insert(root, k);
    cout << "height after 100 sorted inserts: " << h(root) << "\\n";   // 7
    for (int k = 2; k <= 100; k += 2) root = erase(root, k);
    cout << "height after deletes: " << h(root) << "\\n";
}
`,
    },

    complexity: [
      { label: 'search', time: 'O(log n)', space: 'O(1)', note: 'height is at most about 1.44 log2 n' },
      { label: 'insert', time: 'O(log n)', space: 'O(log n)', note: 'recursion depth; at most one rebalancing' },
      { label: 'delete', time: 'O(log n)', space: 'O(log n)', note: 'may rotate at O(log n) ancestors' },
      { label: 'rotation', time: 'O(1)', space: 'O(1)' },
      { label: 'inorder dump', time: 'O(n)', space: 'O(log n)' },
    ],
    complexityNote: '<p>The extra cost over a plain BST is only a stored height per node and O(1) work per ancestor on the way back up. In exchange the <b>worst case</b> is O(log n) for every operation and every input order.</p>',

    viz: [
      {
        title: 'AVL playground',
        legend: { current: 'node being checked', visited: 'already passed', path: 'the route taken', found: 'new / rotated-up node', error: 'out of balance (bf is 2 or -2)', special: 'child rotated first', done: 'fixed, stop checking', swap: 'node being deleted' },
        mode: 'ds',
        inputs: [{ name: 'init', label: 'Initial keys (inserted left to right, rebalancing as it goes)', type: 'numbers', default: '30, 20, 40, 10, 25, 35, 50' }],
        init: ({ init }) => avlFromList(init),
        render: (s) => ({
          msg: s.root ? 'AVL tree with <b>' + avlCount(s.root) + '</b> keys, height ' + s.root.h + ' (nodes). Try Insert 5 then 3 (LL case), or a zig-zag: insert 45 then 47 (the LR case at 50).' : 'Empty AVL tree.',
          views: [avlView(s)],
        }),
        ops: [
          { label: 'Insert', arg: { type: 'number', default: '5', label: 'key' }, pseudocode: AVL_INSERT_PSEUDO, run: function* (s, x) { yield* avlInsertGen(s, x); } },
          { label: 'Delete', arg: { type: 'number', default: '40', label: 'key' }, pseudocode: AVL_DELETE_PSEUDO, run: function* (s, x) { yield* avlDeleteGen(s, x); } },
          {
            label: 'Search', arg: { type: 'number', default: '25', label: 'key' },
            pseudocode: ['search(x):', '  cur = root', '  while cur is not null:', '    if x == cur.key: return cur', '    cur = cur.left if x < cur.key else cur.right', '  return null'],
            run: function* (s, x) {
              let cur = s.root, steps = 0;
              const states = {}, edges = {};
              yield { line: 1, msg: 'Search <b>' + x + '</b>: same as a BST, but the tree is always short.', views: [avlView(s)] };
              while (cur) {
                steps++;
                states[cur.id] = 'current';
                if (x === cur.v) { states[cur.id] = 'found'; yield { line: 4, msg: '<b>Found</b> ' + x + ' after ' + steps + ' comparison(s).', vars: { steps }, views: [avlView(s, states, edges)] }; return; }
                yield { line: [3, 5], msg: x + (x < cur.v ? ' &lt; ' : ' &gt; ') + cur.v + ': go ' + (x < cur.v ? 'left' : 'right') + '.', views: [avlView(s, states, edges)] };
                states[cur.id] = 'visited';
                cur = x < cur.v ? cur.l : cur.r;
                if (cur) edges[cur.id] = 'path';
              }
              yield { line: 6, msg: 'Reached null after ' + steps + ' comparison(s): ' + x + ' is not in the tree.', vars: { steps }, views: [avlView(s, states, edges)] };
            },
          },
        ],
      },
      {
        title: 'Build an AVL tree from a sequence',
        legend: { current: 'node being checked', visited: 'already passed', path: 'the route taken', found: 'new / rotated-up node', error: 'out of balance (bf is 2 or -2)', special: 'child rotated first', done: 'fixed, stop checking' },
        pseudocode: AVL_INSERT_PSEUDO,
        inputs: [{ name: 'seq', label: 'Keys inserted in this order (max 12)', type: 'numbers', default: '10, 20, 30, 40, 50, 25' }],
        presets: [
          { label: 'Sorted: RR rotations', values: { seq: '1, 2, 3, 4, 5, 6, 7' } },
          { label: 'LR double rotation', values: { seq: '30, 10, 20' } },
          { label: 'RL double rotation', values: { seq: '10, 30, 20' } },
          { label: 'Classic mix', values: { seq: '10, 20, 30, 40, 50, 25' } },
        ],
        random: () => ({ seq: util.randDistinct(util.randInt(6, 10), 1, 60).join(', ') }),
        run: function* ({ seq }) {
          if (seq.length > 12) throw new Error('Please enter at most 12 keys.');
          const s = { root: null, nid: 0 };
          const plain = { root: null, nid: 0 };
          for (const x of seq) {
            bstInsertQuiet(plain, x);
            for (const f of avlInsertGen(s, x)) {
              f.views = f.views.concat([{ kind: 'text', html: '<p>Inserting keys in the order <b>' + seq.join(', ') + '</b>. A plain unbalanced BST with the keys so far would have height <b>' + bstHeight(plain.root) + '</b> (edges); this AVL tree has height <b>' + (s.root ? s.root.h - 1 : -1) + '</b>.</p>' }]);
              yield f;
            }
          }
          yield {
            line: 3,
            msg: 'All keys inserted. AVL height = <b>' + (s.root.h - 1) + '</b> (edges) versus <b>' + bstHeight(plain.root) + '</b> for the unbalanced BST built from the same sequence.',
            vars: { avlHeight: s.root.h - 1, plainHeight: bstHeight(plain.root) },
            views: [avlView(s), { kind: 'text', html: '<p>Rotations never change the sorted (inorder) order, only the shape.</p>' }],
          };
        },
      },
    ],

    quiz: [
      { q: 'Which set contains every possible balance factor (height(left) - height(right)) in a valid AVL tree?', options: ['{0, 1}', '{-1, 0, +1}', '{-2, -1, 0, +1, +2}', 'any integer, as long as the total is zero'], answer: 1, explain: 'The AVL invariant requires the two subtree heights to differ by at most 1 at every node, so bf is -1, 0 or +1. |bf| = 2 is the moment a rotation is needed.' },
      { q: 'You insert 10, 20, 30 (in this order) into an empty AVL tree. Which key is the root afterwards?', options: ['10', '30', '20', 'It depends on the implementation'], answer: 2, explain: 'After inserting 30 the root 10 has bf = -2 and its right child 20 is right-heavy (RR). A left rotation at 10 lifts 20 to the root, with children 10 and 30.' },
      { q: 'You insert 30, 10, 20 (in this order). Which rebalancing case occurs at node 30?', options: ['LL', 'RR', 'RL', 'LR'], answer: 3, explain: '30 has bf = +2 (left heavy), but its left child 10 leans right because 20 is its right child. Left child, right-leaning is the Left-Right case: rotate left at 10, then right at 30.' },
      { q: 'What does the AVL invariant guarantee about the height of a tree with n nodes?', options: ['O(log n) in the worst case (at most about 1.44 log2 n)', 'O(log n) only on average', 'O(sqrt n)', 'Exactly floor(log2 n)'], answer: 0, explain: 'The sparsest AVL tree of height h has N(h) = N(h-1) + N(h-2) + 1 nodes, which grows exponentially (Fibonacci-like), so h = O(log n) always, not only on average. It is not exactly log2 n; AVL trees are not perfect.' },
      { q: 'How many rebalancing operations (single or double rotations) can ONE insertion require in an AVL tree?', options: ['Up to log n', 'Up to n', 'At most one', 'Zero: insertions never unbalance an AVL tree'], answer: 2, explain: 'After the first rotation the subtree regains exactly the height it had before the insertion, so no ancestor above is affected. (Deletion is different: it may need rotations at several levels.)' },
      { q: 'Why can a deletion require rotations at several ancestors, unlike insertion?', options: ['A rotation after a deletion may shrink the subtree\'s height, which can unbalance the next ancestor up', 'Deleting always makes the tree skewed', 'The successor can be far away', 'AVL trees cannot delete'], answer: 0, explain: 'Deleting makes a subtree shorter; the rebalancing rotation may leave it still one shorter than before, so the parent can now be off by 2, and so on up the path, giving O(log n) rotations in the worst case.' },
      { q: 'What is the minimum number of nodes in an AVL tree of height 4 (height counted in nodes, a single node has height 1)?', options: ['5', '7', '8', '15'], answer: 1, explain: 'N(1) = 1, N(2) = 2, N(3) = N(2) + N(1) + 1 = 4, N(4) = N(3) + N(2) + 1 = 7. 15 is the maximum (perfect tree).' },
    ],

    problems: [
      { title: 'Balanced Binary Tree', url: 'https://leetcode.com/problems/balanced-binary-tree/', difficulty: 'Easy', note: 'Check the AVL invariant bottom-up: return the height or a -1 sentinel.' },
      { title: 'Convert Sorted Array to Binary Search Tree', url: 'https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/', difficulty: 'Easy', note: 'Middle element as root yields a height-balanced BST.' },
      { title: 'Convert Sorted List to Binary Search Tree', url: 'https://leetcode.com/problems/convert-sorted-list-to-binary-search-tree/', difficulty: 'Medium', note: 'Same idea; find the middle with slow/fast pointers or build with an inorder simulation.' },
      { title: 'Balance a Binary Search Tree', url: 'https://leetcode.com/problems/balance-a-binary-search-tree/', difficulty: 'Medium', note: 'Inorder dump, then rebuild from the sorted list.' },
      { title: 'My Calendar I', url: 'https://leetcode.com/problems/my-calendar-i/', difficulty: 'Medium', note: 'Needs an ordered set with floor/ceiling: the use case for a balanced BST.' },
      { title: 'Insertion in an AVL Tree (GeeksforGeeks)', url: 'https://www.geeksforgeeks.org/problems/avl-tree-insertion/1', difficulty: 'Hard', note: 'Implement the four rotation cases exactly as in this lesson.' },
      { title: 'Contains Duplicate III', url: 'https://leetcode.com/problems/contains-duplicate-iii/', difficulty: 'Hard', note: 'Sliding window plus an ordered set to find the closest value (or buckets).' },
      { title: 'Count of Smaller Numbers After Self', url: 'https://leetcode.com/problems/count-of-smaller-numbers-after-self/', difficulty: 'Hard', note: 'Balanced BST with subtree sizes, or a Fenwick tree / merge sort.' },
    ],
  });
})();
