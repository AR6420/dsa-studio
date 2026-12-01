// Unit: graphs  (graph-representation, bfs, dfs, grid-graphs, topological-sort, cycle-detection)
(function () {
  const { util } = DSA;

  // ---------- shared helpers for the graph visualizers ----------
  // Hand-placed positions for node ids A..I so default graphs look clean (x, y in 0..100).
  const POS = { A: [8, 50], B: [28, 12], C: [28, 88], D: [52, 12], E: [52, 88], F: [75, 25], G: [75, 75], H: [93, 50], I: [52, 50] };
  const LET = 'ABCDEFGHI';
  const cmpId = (a, b) => {
    const x = Number(a), y = Number(b);
    return !isNaN(x) && !isNaN(y) ? x - y : a < b ? -1 : a > b ? 1 : 0;
  };
  // Build a graph record from parsed edges. Duplicate edges are merged; neighbour lists are sorted so runs are deterministic.
  function buildGraph(edges, directed) {
    if (!edges.length) throw new Error('Enter at least one edge, for example: A-B, B-C');
    const ids = [], seen = new Set();
    edges.forEach((e) => {
      if (e.from === e.to) throw new Error('Self-loops (' + e.from + '-' + e.to + ') are not supported in this visualizer.');
      [e.from, e.to].forEach((x) => { if (!seen.has(x)) { seen.add(x); ids.push(x); } });
    });
    if (ids.length > 12) throw new Error('Use at most 12 nodes.');
    ids.sort(cmpId);
    const adj = {};
    ids.forEach((i) => (adj[i] = []));
    const es = [], key = new Set();
    edges.forEach((e) => {
      const k = directed ? e.from + '>' + e.to : [e.from, e.to].sort().join('>');
      if (key.has(k)) return;
      key.add(k);
      es.push({ from: e.from, to: e.to });
      adj[e.from].push(e.to);
      if (!directed) adj[e.to].push(e.from);
    });
    ids.forEach((i) => adj[i].sort(cmpId));
    return { ids, adj, edges: es, directed: !!directed };
  }
  function nodesOf(g) {
    const hand = g.ids.every((i) => POS[i]);
    return g.ids.map((id) => (hand ? { id, x: POS[id][0], y: POS[id][1] } : { id }));
  }
  // Graph view. o: { ns: nodeStates, es: edgeStates, notes: nodeNotes, label }
  // Undirected edges can be keyed 'u-v' or 'v-u' by the algorithms; re-key each to the stored orientation so the renderer finds it.
  // If both orientations carry a state, the more informative one wins (path/error/found over compare over the rest).
  const EDGE_RANK = { path: 3, error: 3, found: 3, compare: 2, current: 2 };
  function edgeStatesFor(g, es) {
    if (g.directed || !es) return es || {};
    const out = {};
    g.edges.forEach((e) => {
      const a = es[e.from + '-' + e.to], b = es[e.to + '-' + e.from];
      const st = a && b ? ((EDGE_RANK[b] || 1) > (EDGE_RANK[a] || 1) ? b : a) : a || b;
      if (st) out[e.from + '-' + e.to] = st;
    });
    return out;
  }
  const gv = (g, o = {}) => ({ kind: 'graph', label: o.label, nodes: nodesOf(g), edges: g.edges.map((e) => ({ from: e.from, to: e.to })), directed: g.directed, nodeStates: o.ns || {}, edgeStates: edgeStatesFor(g, o.es), nodeNotes: o.notes || {} });
  // Random connected undirected graph on the first n letters; returns the raw edge string.
  function randConnected(n, extra, sep) {
    sep = sep || '-';
    const pairs = [], has = new Set();
    for (let i = 1; i < n; i++) { const p = util.randInt(0, i - 1); pairs.push([p, i]); has.add(p + ',' + i); }
    let tries = 0;
    while (extra > 0 && tries++ < 60) {
      const a = util.randInt(0, n - 2), b = util.randInt(a + 1, n - 1);
      if (has.has(a + ',' + b)) continue;
      has.add(a + ',' + b); pairs.push([a, b]); extra--;
    }
    return util.shuffle(pairs).map(([a, b]) => LET[a] + sep + LET[b]).join(', ');
  }
  const need = (g, id, what) => { if (!g.adj[id]) throw new Error(what + ' "' + id + '" is not a node of the graph. Nodes: ' + g.ids.join(', ')); };

  // =====================================================================
  // 1. Graph Representation
  // =====================================================================
  const REP_ID = /^\s*([A-Ia-i])\s*[-,>\s]?\s*([A-Ia-i])\s*$/;
  const repGraph = (s) => {
    const ids = s.nodes.slice().sort();
    const adj = {};
    ids.forEach((i) => (adj[i] = []));
    s.edges.forEach(([u, v]) => { adj[u].push(v); if (!s.dir) adj[v].push(u); });
    ids.forEach((i) => adj[i].sort());
    return { ids, adj, edges: s.edges.map(([u, v]) => ({ from: u, to: v })), directed: s.dir };
  };
  // Three coordinated pictures of the same graph: drawing, adjacency list, adjacency matrix.
  function repViews(s, hl) {
    hl = hl || {};
    const g = repGraph(s);
    const n = g.ids.length;
    const data = {};
    g.ids.forEach((i) => (data[i] = g.adj[i].length ? g.adj[i].join(', ') : '(empty)'));
    const cells = g.ids.map((r) => g.ids.map((c) => (g.adj[r].includes(c) ? 1 : 0)));
    return [
      gv(g, { ns: hl.nodes, es: hl.edges, label: s.dir ? 'Directed graph' : 'Undirected graph' }),
      { kind: 'kv', label: 'Adjacency list (neighbours of each node)', data, states: hl.keys || {}, keyLabel: 'node', valueLabel: 'neighbours' },
      { kind: 'grid', label: 'Adjacency matrix (row = from, column = to)', cells, rowLabels: g.ids, colLabels: g.ids, states: hl.cells || {}, compact: n > 6 },
    ];
  }
  const repParse = (arg) => {
    const m = REP_ID.exec(String(arg));
    return m ? [m[1].toUpperCase(), m[2].toUpperCase()] : null;
  };
  const repNorm = (s, u, v) => (!s.dir && u > v ? [v, u] : [u, v]);
  const repHas = (s, u, v) => { [u, v] = repNorm(s, u, v); return s.edges.some((e) => e[0] === u && e[1] === v); };
  const repBad = (s, text) => ({ msg: text || 'Type two node letters from A to I, for example <code>A-E</code>.', views: repViews(s) });

  DSA.topic({
    id: 'graph-representation',
    title: 'Graph Representation',
    level: 'beginner',
    minutes: 40,
    summary: 'A graph is vertices plus edges; you store it as an edge list, an adjacency matrix, or (almost always) adjacency lists.',
    tags: ['graph', 'adjacency list', 'adjacency matrix', 'data structure'],
    prereqs: ['arrays-basics', 'hash-tables'],

    glance: {
      idea: 'A graph is <b>dots (<dfn title="vertices, also called nodes">vertices</dfn>) joined by lines (<dfn title="a connection between two vertices">edges</dfn>)</b>. Store it as a <b>neighbour list per vertex</b> (adjacency list, memory O(V+E)) or a V×V 0/1 table (adjacency matrix, O(V²)). V = vertices, E = edges.',
      analogy: 'a phone contacts list (each person lists who they know) versus a giant grid answering "does A know B?" for every pair.',
      steps: [
        'Number the vertices <code>0 … V-1</code> (or use names).',
        'List: <code>adj = [[] for _ in range(V)]</code>, then for each edge <code>adj[u].append(v)</code>.',
        'Undirected edge? Also <code>adj[v].append(u)</code>. Directed: one direction only.',
        'Matrix: <code>M[u][v] = 1</code> (plus <code>M[v][u] = 1</code> if undirected).',
        'Weighted: store <code>(v, w)</code> pairs in the list, or <code>w</code> in the matrix cell.',
      ],
      when: [
        'The input is a <b>list of pairs</b>: friendships, roads, "a needs b", flights.',
        'Sparse graph (E close to V): adjacency list. Small V and many "is there edge u-v?" checks: matrix.',
        'Grid, word ladder or puzzle states: an implicit graph, so compute neighbours on the fly.',
      ],
      gotchas: [
        'Python <code>[[]] * n</code> makes n references to ONE list. Use a comprehension.',
        'Undirected means adding the edge in <b>both</b> lists. Forgetting one half breaks every traversal.',
        'A matrix costs V² memory: a million vertices is impossible.',
        'Prerequisite pair <code>[a, b]</code> ("b before a") is the edge <code>b → a</code>.',
      ],
    },
    story: [
      { title: 'Dots and lines', html: `<p class="big">A graph is just things and the links between them.</p><div class="eg">people = dots     friendships = lines
Ana — Ben,  Ben — Cy,  Ana — Cy,  Dev — Eli</div><p>Dots are <dfn title="also called nodes">vertices</dfn>, lines are <dfn title="a link between two vertices">edges</dfn>. Maps, social networks and course plans are all graphs.</p>` },
      { title: 'Flavours of edge', html: `<ul><li><b>Undirected</b>: works both ways (friends).</li><li><b>Directed</b>: one way only (follows, one-way street).</li><li><b>Weighted</b>: carries a number (distance, cost).</li></ul><p>A vertex's <dfn title="vertices sharing an edge with it">neighbours</dfn> are the dots it touches. Its <dfn title="how many neighbours it has">degree</dfn> counts them.</p>` },
      { title: 'Way 1: neighbour lists', html: `<p>Give each vertex a list of its neighbours.</p><div class="eg">0 → [1, 2]
1 → [0, 2]
2 → [0, 1]</div><p>This is the <b>adjacency list</b>. It stores only edges that exist, so it is small. It is the default choice.</p>` },
      { title: 'Way 2: a yes/no table', html: `<p>Make a V×V grid (V = how many vertices). Cell <code>[row][col]</code> is 1 if there is an edge row→col.</p><div class="eg">    0 1 2
0 [ 0 1 1 ]
1 [ 1 0 1 ]
2 [ 1 1 0 ]</div><p>This is the <b>adjacency matrix</b>. "Is there an edge?" is one lookup, but it always uses V² cells.</p>` },
      { title: 'Which one?', html: `<p>Social network: 2 million people, ~20 million friendships.</p><div class="eg">list   ≈ 42 million entries   fine
matrix = 4,000,000,000,000 cells   impossible</div><p>Most real graphs are <b>sparse</b> (few edges), so use <b>lists</b>. Use a matrix only when V is small.</p>` },
      { title: 'Try it', html: `<p class="big">Add and remove edges in the playground.</p><p>Watch the drawing, the list and the table change together. Notice that an undirected edge fills <b>two</b> list entries and two matrix cells.</p>` },
    ],

    lesson: [
      {
        h: 'What is a graph?',
        html: `<p>A <b>graph</b> <code>G = (V, E)</code> is a set of <b>vertices</b> (also called nodes) <code>V</code> and a set of <b>edges</b> <code>E</code>, where each edge connects two vertices. That is all. Cities and roads, people and friendships, web pages and links, courses and prerequisites, game positions and legal moves: whenever a problem talks about <i>things</i> and <i>relationships between things</i>, it is a graph problem.</p>
        <p>A handful of words you must know cold, because every later topic uses them:</p>
        <ul>
        <li><b>Undirected</b> edge: <code>A-B</code> works both ways (friendship). <b>Directed</b> edge: <code>A→B</code> works one way (follows, depends-on, one-way street).</li>
        <li><b>Weighted</b> edge carries a number (distance, cost, capacity). Unweighted means every edge counts as 1.</li>
        <li><b>Neighbours</b> (adjacent vertices) of <code>u</code>: all <code>v</code> that share an edge with <code>u</code>. <b>Degree</b> = number of neighbours. In a directed graph we split it into <b>in-degree</b> and <b>out-degree</b>.</li>
        <li><b>Path</b>: a sequence of vertices where consecutive ones are joined by edges. A <b>cycle</b> is a path that returns to its start. A graph with no cycles that is connected is a <b>tree</b>; a directed graph with no cycles is a <b>DAG</b>.</li>
        <li><b>Connected</b>: every vertex can reach every other (for directed graphs the word is <i>strongly</i> connected). A graph that falls apart into islands has several <b>connected components</b>.</li>
        <li><b>Sparse</b> graph: <code>E</code> is about <code>V</code> (think road maps). <b>Dense</b> graph: <code>E</code> is close to <code>V²</code> (think "everyone knows everyone").</li>
        </ul>
        <p>Trees and linked lists are just special graphs, which is why almost everything you learned about them (traversal, recursion) generalises. The new difficulty is that a graph may contain <b>cycles</b> and <b>several routes</b> to the same vertex, so you must remember where you have been or you will loop forever.</p>`,
      },
      {
        h: 'Three ways to store a graph',
        html: `<p>The picture on a whiteboard is not something a program can use. You pick a data structure. There are three standard choices; let <code>V</code> be the number of vertices and <code>E</code> the number of edges.</p>
        <p><b>1. Edge list.</b> Just an array of pairs: <code>[(A,B), (A,C), (B,D)]</code>. It is exactly what most problems hand you as input. It is compact (<code>O(E)</code> memory) but answering "who are the neighbours of A?" means scanning every edge. Kruskal's algorithm (later) loves it; BFS and DFS do not.</p>
        <p><b>2. Adjacency matrix.</b> A <code>V × V</code> table <code>M</code> where <code>M[u][v] = 1</code> if there is an edge <code>u→v</code> (for weighted graphs store the weight, with 0 or infinity meaning "no edge"). For an undirected graph the matrix is symmetric. Checking "is there an edge u-v?" is a single array lookup, <code>O(1)</code>. The price is <code>O(V²)</code> memory even if there are only a few edges, and listing the neighbours of <code>u</code> means scanning a whole row, <code>O(V)</code>.</p>
        <p><b>3. Adjacency list.</b> For every vertex, store the list of its neighbours: <code>adj[A] = [B, C]</code>. Memory is <code>O(V + E)</code> (each undirected edge appears twice, once in each endpoint's list). Listing neighbours costs exactly <code>O(deg(u))</code> and nothing more, which is precisely what BFS and DFS need. Checking whether a particular edge exists costs <code>O(deg(u))</code> with lists, or <code>O(1)</code> average if each neighbour collection is a hash set.</p>
        <table>
        <tr><th>Operation</th><th>Edge list</th><th>Adjacency matrix</th><th>Adjacency list</th></tr>
        <tr><td>Memory</td><td>O(E)</td><td>O(V²)</td><td>O(V + E)</td></tr>
        <tr><td>Add edge</td><td>O(1)</td><td>O(1)</td><td>O(1)</td></tr>
        <tr><td>Is there an edge u-v?</td><td>O(E)</td><td><b>O(1)</b></td><td>O(deg u)</td></tr>
        <tr><td>All neighbours of u</td><td>O(E)</td><td>O(V)</td><td><b>O(deg u)</b></td></tr>
        <tr><td>Visit every edge</td><td>O(E)</td><td>O(V²)</td><td>O(V + E)</td></tr>
        <tr><td>Remove edge u-v</td><td>O(E)</td><td>O(1)</td><td>O(deg u)</td></tr>
        </table>
        <div class="callout"><b>Default choice: adjacency list.</b> Most real graphs are sparse, and traversals only ever ask "what are the neighbours of this vertex?". Reach for the matrix when <code>V</code> is small (say up to a couple of thousand), the graph is dense, or the algorithm needs constant-time edge queries or all-pairs reasoning (Floyd-Warshall).</div>`,
      },
      {
        h: 'Worked example',
        html: `<p>Take an undirected graph with edges <code>A-B, A-C, B-D, C-D, D-E</code>. Draw it as a square A-B-D-C with a tail D-E.</p>
        <p><b>Adjacency list</b> (every edge is written twice, once per endpoint):</p>
        <pre>A: B, C
B: A, D
C: A, D
D: B, C, E
E: D</pre>
        <p><b>Adjacency matrix</b> (symmetric because the graph is undirected; the diagonal is 0 because there are no self-loops):</p>
        <pre>    A B C D E
A   0 1 1 0 0
B   1 0 0 1 0
C   1 0 0 1 0
D   0 1 1 0 1
E   0 0 0 1 0</pre>
        <p>Count the cost. The list stores 10 entries (2 per edge); the matrix stores 25 cells. With 5 vertices that hardly matters, but with 100,000 vertices and 300,000 edges the list holds 600,000 entries while the matrix would need 10 billion cells, which does not fit in memory at all. In a directed graph each edge is stored once in the list (only in the tail's list) and the matrix is no longer symmetric.</p>
        <p>The playground below shows the <i>same</i> graph in all three pictures at once. Add and remove edges and watch which list entries and which matrix cells change. Notice that an undirected edge touches two list entries and two matrix cells; a directed edge touches only one of each.</p>`,
      },
      {
        h: 'Weighted graphs, labels and implicit graphs',
        html: `<p><b>Weights.</b> In an adjacency list store pairs: <code>adj[u] = [(v, w), ...]</code>. In a matrix store <code>w</code> in the cell and use a sentinel (<code>0</code> or <code>infinity</code>) for "no edge". Be careful that <code>0</code> can be a legal weight; infinity is safer.</p>
        <p><b>Vertex labels.</b> Algorithms like arrays, but labels are often strings or arbitrary numbers. Either map labels to <code>0..V-1</code> once (with a dictionary) or use a hash map for the adjacency structure (<code>dict</code> of lists in Python, <code>unordered_map&lt;string, vector&lt;string&gt;&gt;</code> in C++). Watch out for <b>1-indexed</b> input: allocate <code>n + 1</code> slots or subtract 1 while reading.</p>
        <p><b>Implicit graphs.</b> Often the graph is never given; you derive neighbours on the fly. A cell in a grid has up to four neighbours (the next topics), a word has neighbours that differ by one letter (Word Ladder), a puzzle position has neighbours reachable in one move (Sliding Puzzle, Open the Lock). You then never build an adjacency list at all; you write a <code>neighbours(state)</code> function and run BFS or DFS over it. The skill to practise is <i>spotting</i> the vertices (states) and the edges (legal transitions).</p>
        <p><b>Parallel edges and self-loops.</b> Some inputs repeat an edge or contain <code>u-u</code>. Decide whether they matter for your problem. Adjacency lists will happily store duplicates (usually harmless for BFS/DFS, harmful when you count degrees or edges); an adjacency matrix naturally collapses duplicates unless you store counts.</p>`,
      },
      {
        h: 'Common bugs and interview recognition',
        html: `<ul>
        <li><b>Forgetting the reverse edge.</b> For an undirected graph you must add <code>adj[u].append(v)</code> <i>and</i> <code>adj[v].append(u)</code>. For a directed graph add only the first. Mixing these up silently changes the answer.</li>
        <li><b>Shared-row matrix in Python.</b> <code>[[0]*n]*n</code> makes every row the same list object. Write <code>[[0]*n for _ in range(n)]</code>. Likewise <code>[[]]*n</code> for adjacency lists is wrong; use <code>[[] for _ in range(n)]</code>.</li>
        <li><b>Off-by-one with 1-indexed nodes</b> (array too small by one).</li>
        <li><b>Disconnected graphs.</b> A traversal from one start vertex only reaches that component. If the question is about the whole graph (count components, detect any cycle, order all courses), loop over every vertex and start a new traversal at each unvisited one.</li>
        <li><b>Memory blow-up with a matrix</b> when <code>V</code> is 10^5 or more. Do the arithmetic before choosing.</li>
        </ul>
        <p><b>How to recognise a graph problem.</b> Look for: "connected", "reachable", "shortest number of moves/steps", "prerequisites", "dependencies", "network", "friends", "islands", "can you get from X to Y", "minimum number of operations to transform X into Y" (states are vertices), or any pairwise relation list such as <code>[[0,1],[1,2]]</code>. A typical first step is converting an edge list to an adjacency list in <code>O(V + E)</code>; the code below does it, and it is the opening move of most graph solutions you will ever write.</p>
        <div class="callout warn">If a problem says "tree" with <code>n</code> nodes and <code>n - 1</code> edges given as pairs, it is still just a graph: build an adjacency list and traverse with a <code>parent</code> argument so you do not walk back along the edge you came from.</div>`,
      },
    ],
    takeaways: [
      'A graph is vertices plus edges; edges may be directed and/or weighted. Know: degree, path, cycle, connected component, DAG.',
      'Adjacency list = <code>O(V + E)</code> memory and <code>O(deg)</code> neighbour iteration. It is the default for BFS/DFS and sparse graphs.',
      'Adjacency matrix = <code>O(V²)</code> memory but <code>O(1)</code> edge lookup. Use it for small or dense graphs and all-pairs algorithms.',
      'Undirected edge means two list entries / two symmetric matrix cells. Directed means one.',
      'Many problems hide a graph (grids, words, puzzle states): define the vertices and a <code>neighbours()</code> function.',
    ],

    pseudocode: [
      'procedure build(n, edges, directed)',
      '  adj ← n empty lists;  M ← n×n matrix of 0',
      '  for each (u, v) in edges',
      '    adj[u].append(v);  M[u][v] ← 1',
      '    if not directed then adj[v].append(u);  M[v][u] ← 1',
      'hasEdge(u, v): return M[u][v] = 1      // list: scan adj[u], O(deg u)',
      'neighbours(u): return adj[u]            // matrix: scan row M[u], O(V)',
      'removeEdge(u, v): delete v from adj[u]; M[u][v] ← 0  (undirected: also the reverse)',
    ],

    code: {
      python: `
from collections import defaultdict

def build_adj_list(n, edges, directed=False):
    """Edge list -> adjacency list for vertices 0..n-1."""
    adj = [[] for _ in range(n)]          # NOT [[]] * n (shared list!)
    for u, v in edges:
        adj[u].append(v)
        if not directed:
            adj[v].append(u)
    return adj

def build_matrix(n, edges, directed=False):
    m = [[0] * n for _ in range(n)]
    for u, v in edges:
        m[u][v] = 1
        if not directed:
            m[v][u] = 1
    return m

def build_weighted(edges, directed=False):
    """Labels can be anything hashable; store (neighbour, weight) pairs."""
    adj = defaultdict(list)
    for u, v, w in edges:
        adj[u].append((v, w))
        if not directed:
            adj[v].append((u, w))
    return adj

edges = [(0, 1), (0, 2), (1, 3), (2, 3), (3, 4)]
adj = build_adj_list(5, edges)
m = build_matrix(5, edges)
print(adj)            # [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]
assert adj[3] == [1, 2, 4]
assert m[3][4] == 1 and m[4][3] == 1 and m[0][3] == 0
assert sum(len(a) for a in adj) == 2 * len(edges)   # each undirected edge stored twice
print(dict(build_weighted([("A", "B", 4), ("B", "C", 2)])))
`,
      java: `
import java.util.*;

public class GraphRep {
    // Edge list -> adjacency list for vertices 0..n-1
    static List<List<Integer>> buildAdjList(int n, int[][] edges, boolean directed) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            if (!directed) adj.get(e[1]).add(e[0]);
        }
        return adj;
    }

    static int[][] buildMatrix(int n, int[][] edges, boolean directed) {
        int[][] m = new int[n][n];
        for (int[] e : edges) {
            m[e[0]][e[1]] = 1;
            if (!directed) m[e[1]][e[0]] = 1;
        }
        return m;
    }

    public static void main(String[] args) {
        int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};
        List<List<Integer>> adj = buildAdjList(5, edges, false);
        int[][] m = buildMatrix(5, edges, false);
        System.out.println(adj);              // [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]]
        System.out.println(m[3][4] + " " + m[0][3]);  // 1 0
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// Edge list -> adjacency list for vertices 0..n-1
vector<vector<int>> buildAdjList(int n, const vector<pair<int,int>>& edges, bool directed = false) {
    vector<vector<int>> adj(n);
    for (auto [u, v] : edges) {
        adj[u].push_back(v);
        if (!directed) adj[v].push_back(u);
    }
    return adj;
}

vector<vector<int>> buildMatrix(int n, const vector<pair<int,int>>& edges, bool directed = false) {
    vector<vector<int>> m(n, vector<int>(n, 0));
    for (auto [u, v] : edges) {
        m[u][v] = 1;
        if (!directed) m[v][u] = 1;
    }
    return m;
}

int main() {
    vector<pair<int,int>> edges = {{0,1},{0,2},{1,3},{2,3},{3,4}};
    auto adj = buildAdjList(5, edges);
    auto m = buildMatrix(5, edges);
    for (int u = 0; u < 5; u++) {
        cout << u << ":";
        for (int v : adj[u]) cout << " " << v;
        cout << "\\n";
    }
    cout << m[3][4] << " " << m[0][3] << "\\n";   // 1 0
    return 0;
}
`,
    },

    complexity: [
      { label: 'Adjacency list', time: 'Build O(V + E); neighbours O(deg u); has-edge O(deg u)', space: 'O(V + E)', note: 'default for sparse graphs and traversals' },
      { label: 'Adjacency matrix', time: 'Build O(V² + E); has-edge O(1); neighbours O(V)', space: 'O(V²)', note: 'small or dense graphs, all-pairs algorithms' },
      { label: 'Edge list', time: 'Build O(E); neighbours O(E)', space: 'O(E)', note: 'raw input format; ideal for Kruskal and union-find' },
    ],
    complexityNote: '<p>A complete undirected graph has <code>E = V(V-1)/2</code> edges, so for dense graphs the list and matrix use about the same memory (the list just has more overhead per entry). The matrix wins as soon as you need constant-time edge queries.</p>',

    viz: [
      {
        title: 'Graph playground',
        legend: { current: 'edge ends in use', frontier: 'other end / neighbour', found: 'entry just written or found', compare: 'cell being checked', swap: 'edge being removed', error: 'removed or missing', dim: 'not involved' },
        mode: 'ds',
        inputs: [
          { name: 'edges', label: 'Edges (letters A-I)', type: 'edges', default: 'A-B, A-C, B-D, C-D, D-E', placeholder: 'A-B, B-C' },
          { name: 'mode', label: 'Type: undirected or directed', type: 'string', default: 'undirected' },
        ],
        init: ({ edges, mode }) => {
          const dir = /^\s*d/i.test(mode);
          const nodes = [], es = [];
          edges.forEach((e) => {
            const u = String(e.from).toUpperCase(), v = String(e.to).toUpperCase();
            if (!/^[A-I]$/.test(u) || !/^[A-I]$/.test(v)) throw new Error('This playground uses node letters A to I only.');
            if (u === v) throw new Error('Self-loops are not supported here.');
            [u, v].forEach((x) => { if (!nodes.includes(x)) nodes.push(x); });
            const p = !dir && u > v ? [v, u] : [u, v];
            if (!es.some((q) => q[0] === p[0] && q[1] === p[1])) es.push(p);
          });
          return { dir, nodes: nodes.sort(), edges: es };
        },
        render: (s) => ({ msg: `${s.nodes.length} vertices, ${s.edges.length} ${s.dir ? 'directed' : 'undirected'} edges. The list holds ${s.edges.length * (s.dir ? 1 : 2)} entries; the matrix has ${s.nodes.length * s.nodes.length} cells.`, views: repViews(s) }),
        ops: [
          {
            label: 'Add edge', arg: { type: 'string', default: 'A-E', label: 'edge, e.g. A-E' },
            run: function* (s, arg) {
              const p = repParse(arg);
              if (!p) { yield repBad(s); return; }
              let [u, v] = p;
              if (u === v) { yield repBad(s, 'Self-loops are not supported in this playground.'); return; }
              [u, v] = repNorm(s, u, v);
              if (repHas(s, u, v)) { yield { line: 3, msg: `Edge ${u}${s.dir ? '→' : '-'}${v} already exists; nothing to do.`, views: repViews(s, { nodes: { [u]: 'current', [v]: 'current' } }) }; return; }
              const fresh = [u, v].filter((x) => !s.nodes.includes(x));
              if (s.nodes.length + fresh.length > 9) throw new Error('Playground limit: 9 vertices.');
              yield { line: 3, msg: `Add edge ${u}${s.dir ? '→' : '-'}${v}.`, views: repViews(s, { nodes: { [u]: 'current', [v]: 'current' } }) };
              fresh.forEach((x) => s.nodes.push(x));
              s.nodes.sort();
              s.edges.push([u, v]);
              const ci = (a, b) => s.nodes.indexOf(a) + ',' + s.nodes.indexOf(b);
              yield { line: 4, msg: `<code>adj[${u}].append(${v})</code> and <code>M[${u}][${v}] ← 1</code>.`, views: repViews(s, { nodes: { [u]: 'current', [v]: 'frontier' }, keys: { [u]: 'found' }, cells: { [ci(u, v)]: 'found' } }) };
              if (!s.dir) yield { line: 5, msg: `Undirected, so add the reverse too: ${v} lists ${u}, and the mirror cell becomes 1.`, views: repViews(s, { nodes: { [u]: 'current', [v]: 'current' }, keys: { [u]: 'found', [v]: 'found' }, cells: { [ci(u, v)]: 'found', [ci(v, u)]: 'found' } }) };
            },
          },
          {
            label: 'Remove edge', arg: { type: 'string', default: 'A-B', label: 'edge, e.g. A-B' },
            run: function* (s, arg) {
              const p = repParse(arg);
              if (!p) { yield repBad(s); return; }
              const [u, v] = repNorm(s, p[0], p[1]);
              if (!repHas(s, u, v)) { yield { line: 8, msg: `There is no edge ${u}${s.dir ? '→' : '-'}${v} to remove.`, views: repViews(s) }; return; }
              const ci = (a, b) => s.nodes.indexOf(a) + ',' + s.nodes.indexOf(b);
              yield { line: 8, msg: `Remove ${u}${s.dir ? '→' : '-'}${v}: erase ${v} from the list of ${u} and set the matrix cell to 0.`, views: repViews(s, { nodes: { [u]: 'swap', [v]: 'swap' }, keys: { [u]: 'error' }, cells: { [ci(u, v)]: 'error', ...(s.dir ? {} : { [ci(v, u)]: 'error' }) } }) };
              s.edges = s.edges.filter((e) => !(e[0] === u && e[1] === v));
            },
          },
          {
            label: 'Has edge?', arg: { type: 'string', default: 'B-D', label: 'edge, e.g. B-D' },
            run: function* (s, arg) {
              const p = repParse(arg);
              if (!p) { yield repBad(s); return; }
              const [u, v] = p;
              if (!s.nodes.includes(u) || !s.nodes.includes(v)) { yield { line: 6, msg: `${u} or ${v} is not in the graph, so there is no such edge.`, views: repViews(s) }; return; }
              const yes = repHas(s, u, v);
              const ci = s.nodes.indexOf(u) + ',' + s.nodes.indexOf(v);
              yield { line: 6, msg: `${yes ? 'Yes' : 'No'}: the matrix cell is ${yes ? 1 : 0}, one quick lookup. A list would scan the neighbours of ${u}.`, vars: { result: yes }, views: repViews(s, { nodes: { [u]: 'current', [v]: 'compare' }, keys: { [u]: 'compare' }, cells: { [ci]: yes ? 'found' : 'error' } }) };
            },
          },
          {
            label: 'Neighbours of', arg: { type: 'string', default: 'D', label: 'node, e.g. D' },
            run: function* (s, arg) {
              const m = /^\s*([A-Ia-i])\s*$/.exec(String(arg));
              if (!m) { yield repBad(s, 'Type one node letter from A to I, for example <code>D</code>.'); return; }
              const u = m[1].toUpperCase();
              if (!s.nodes.includes(u)) { yield { line: 7, msg: `${u} is not in the graph.`, views: repViews(s) }; return; }
              const g = repGraph(s);
              const nb = g.adj[u];
              const ns = { [u]: 'current' }, cells = {}, ui = s.nodes.indexOf(u);
              nb.forEach((x) => (ns[x] = 'frontier'));
              s.nodes.forEach((x, j) => { cells[ui + ',' + j] = nb.includes(x) ? 'found' : 'dim'; });
              yield { line: 7, msg: `Neighbours of ${u}: ${nb.length ? nb.join(', ') : 'none'}. The list just hands them over; the matrix scans a whole row of ${s.nodes.length} cells.`, vars: { degree: nb.length }, views: repViews(s, { nodes: ns, keys: { [u]: 'found' }, cells }) };
            },
          },
        ],
      },
      {
        title: 'Build from an edge list',
        legend: { current: 'edge ends being read', frontier: 'other end of the edge', found: 'entry just written' },
        inputs: [
          { name: 'edges', label: 'Edges (letters A-I)', type: 'edges', default: 'A-B, A-C, B-D, C-D, D-E' },
          { name: 'mode', label: 'undirected or directed', type: 'string', default: 'undirected' },
        ],
        presets: [
          { label: 'Directed', values: { edges: 'A-B, A-C, B-D, C-D, D-E', mode: 'directed' } },
          { label: 'Star', values: { edges: 'A-B, A-C, A-D, A-E, A-F', mode: 'undirected' } },
        ],
        random: () => ({ edges: randConnected(util.randInt(5, 7), util.randInt(1, 3)), mode: Math.random() < 0.5 ? 'undirected' : 'directed' }),
        run: function* ({ edges, mode }) {
          const dir = /^\s*d/i.test(mode);
          edges.forEach((e) => { if (!/^[A-I]$/.test(e.from) || !/^[A-I]$/.test(e.to)) throw new Error('Use node letters A to I only.'); });
          if (edges.length > 14) throw new Error('Use at most 14 edges.');
          const g = buildGraph(edges, dir);
          const st = { dir, nodes: g.ids.slice(), edges: [] };
          const done = (u, v) => st.edges.push(!dir && u > v ? [v, u] : [u, v]);
          yield { line: [1, 2], msg: `Start with ${g.ids.length} empty lists and a ${g.ids.length}×${g.ids.length} matrix of zeros.`, vars: { V: g.ids.length, E: 0 }, views: repViews(st) };
          let k = 0;
          for (const e of g.edges) {
            const u = e.from, v = e.to;
            k++;
            const ci = (a, b) => g.ids.indexOf(a) + ',' + g.ids.indexOf(b);
            yield { line: 3, msg: `Read edge ${k}: ${u}${dir ? '→' : '-'}${v}.`, vars: { edge: k, u, v }, views: repViews(st, { nodes: { [u]: 'current', [v]: 'current' } }) };
            done(u, v);
            yield { line: 4, msg: `<code>adj[${u}].append(${v})</code> and <code>M[${u}][${v}] ← 1</code>.`, vars: { edge: k, u, v }, views: repViews(st, { nodes: { [u]: 'current', [v]: 'frontier' }, keys: { [u]: 'found' }, cells: { [ci(u, v)]: 'found' } }) };
            if (!dir) yield { line: 5, msg: `Undirected, so add the reverse too: ${v} lists ${u}, and the mirror cell becomes 1.`, vars: { edge: k, u, v }, views: repViews(st, { nodes: { [u]: 'current', [v]: 'current' }, keys: { [u]: 'found', [v]: 'found' }, cells: { [ci(u, v)]: 'found', [ci(v, u)]: 'found' } }) };
          }
          const V = g.ids.length, E = g.edges.length;
          const entries = E * (dir ? 1 : 2);
          yield { line: 5, msg: `Done. The list holds ${entries} entries; the matrix has ${V * V} cells and only ${entries} are 1.`, vars: { V, E, listEntries: entries, matrixCells: V * V }, views: repViews(st) };
        },
      },
    ],

    quiz: [
      { q: 'A simple undirected graph has V = 6 vertices and E = 7 edges. How many entries does its adjacency list store in total?', options: ['7', '14', '36', '42'], answer: 1, explain: 'Each undirected edge appears in both endpoints\' lists, so 2 × 7 = 14. (36 would be the size of the 6×6 matrix.)' },
      { q: 'Which operation is O(1) with an adjacency matrix but O(deg u) with an adjacency list?', options: ['List all neighbours of u', 'Add a new vertex', 'Check whether edge u-v exists', 'Count all edges'], answer: 2, explain: 'M[u][v] is one array access. With a list you must scan adj[u] (unless neighbours are stored in a hash set).' },
      { q: 'A social network has 2 million users and about 20 million friendships. Which representation should you use?', options: ['Adjacency matrix', 'Both are equally good', 'A 2D array of booleans', 'Adjacency list'], answer: 3, explain: 'The graph is sparse. A matrix needs 4×10^12 cells; lists need about 2M + 40M entries.' },
      { q: 'For a directed graph with edges 0→1, 1→2, 2→0, what is M[1][0]?', options: ['1', '2', 'Undefined', '0'], answer: 3, explain: 'There is an edge 0→1 but no edge 1→0. Matrices of directed graphs are generally not symmetric.' },
      { q: 'What is wrong with <code>adj = [[]] * n</code> in Python?', options: ['It creates n+1 lists', 'It is slower than a list comprehension but otherwise fine', 'All n entries are the same list object, so appending to one changes all', 'It raises a TypeError'], answer: 2, explain: 'The multiplication copies the reference, not the list. Use <code>[[] for _ in range(n)]</code>.' },
      { q: 'An algorithm has to visit every edge of the graph exactly once. What does that cost with adjacency lists and with an adjacency matrix?', options: ['O(V+E) and O(V²)', 'O(E) and O(E)', 'O(V²) and O(V²)', 'O(V) and O(V²)'], answer: 0, explain: 'Lists: walk each vertex and its neighbours, V + E in total. Matrix: you must inspect all V² cells even if most are zero.' },
      { q: 'Which statement about "implicit graphs" is true?', options: ['Neighbours are computed on demand, for example the 4 cells around a grid cell', 'They cannot be traversed with BFS', 'They always have no cycles', 'They require an adjacency matrix'], answer: 0, explain: 'Grids, word ladders and puzzle states never store edges; a neighbours(state) function generates them while you traverse.' },
      { q: 'The input is a tree with n nodes given as n-1 pairs. Which is the best first step?', options: ['Sort the pairs', 'Build an adjacency list from the pairs', 'Build an n×n matrix', 'Run Dijkstra'], answer: 1, explain: 'Any "list of pairs" input is an edge list. Converting it to adjacency lists in O(n) is the standard opening move.' },
    ],

    problems: [
      { title: 'Find the Town Judge', url: 'https://leetcode.com/problems/find-the-town-judge/', difficulty: 'Easy', note: 'In-degree and out-degree counting; no explicit graph needed.' },
      { title: 'Find Center of Star Graph', url: 'https://leetcode.com/problems/find-center-of-star-graph/', difficulty: 'Easy', note: 'The centre appears in every edge.' },
      { title: 'Find if Path Exists in Graph', url: 'https://leetcode.com/problems/find-if-path-exists-in-graph/', difficulty: 'Easy', note: 'Build adjacency list, then BFS/DFS (next topics).' },
      { title: 'All Paths From Source to Target', url: 'https://leetcode.com/problems/all-paths-from-source-to-target/', difficulty: 'Medium', note: 'Input is already an adjacency list of a DAG.' },
      { title: 'Number of Provinces', url: 'https://leetcode.com/problems/number-of-provinces/', difficulty: 'Medium', note: 'Input is an adjacency matrix; count connected components.' },
      { title: 'Clone Graph', url: 'https://leetcode.com/problems/clone-graph/', difficulty: 'Medium', note: 'Map old node to new node while traversing.' },
    ],
  });

  // =====================================================================
  // 2. Breadth-First Search
  // =====================================================================
  // One generator drives both tabs. withTarget = shortest-path-to-target version with early exit and path rebuild.
  function* bfsGen(input, withTarget) {
    const g = buildGraph(input.edges, false);
    const s = String(input.start).trim();
    need(g, s, 'Start');
    let t = null;
    if (withTarget) { t = String(input.target).trim(); need(g, t, 'Target'); }
    const L = withTarget ? { init: 2, deq: 4, look: 5, check: 6, disc: 7, hit: 8, path: 9, done: 10 } : { init: [2, 3], deq: 5, look: 6, check: 7, disc: [8, 9], done: 10 };
    const arr = (x) => [].concat(x);
    const dist = { [s]: 0 }, parent = {}, q = [s], seen = { [s]: true }, ns = { [s]: 'frontier' }, es = {}, order = [];
    const views = (cur) => [
      gv(g, { ns, es, notes: Object.fromEntries(Object.entries(dist).map(([k, d]) => [k, 'd=' + d])), label: 'Graph (d = distance from ' + s + ')' }),
      { kind: 'queue', label: 'Queue (front → rear)', items: q.slice() },
      { kind: 'kv', label: 'dist / parent', keyLabel: 'node', valueLabel: 'dist (parent)', data: Object.fromEntries(g.ids.map((v) => [v, v in dist ? dist[v] + (v in parent ? ' (from ' + parent[v] + ')' : ' (start)') : '∞'])), states: cur ? { [cur]: 'current' } : {} },
    ];
    yield { line: L.init, msg: `Start at <b>${s}</b>: distance 0. Put it in the queue (the waiting line).`, vars: { start: s, queue: s }, views: views() };
    let found = false;
    outer: while (q.length) {
      const u = q.shift();
      order.push(u);
      ns[u] = 'current';
      yield { line: L.deq, msg: `Take <b>${u}</b> from the front of the queue (distance ${dist[u]}).`, vars: { u, 'dist[u]': dist[u], order: order.join(' ') }, views: views(u) };
      for (const v of g.adj[u]) {
        es[u + '-' + v] = 'compare';
        if (!seen[v]) {
          seen[v] = true; dist[v] = dist[u] + 1; parent[v] = u; q.push(v);
          ns[v] = 'frontier'; es[u + '-' + v] = 'path';
          yield { line: [L.look, L.check].concat(arr(L.disc)), msg: `${v} is new: distance ${dist[u]} + 1 = ${dist[v]}, reached from ${u}. Add it to the queue.`, vars: { u, v, 'dist[v]': dist[v] }, views: views(u) };
          if (withTarget && v === t) {
            found = true;
            yield { line: L.hit, msg: `<b>${t}</b> is the target. First time reached = shortest way. Stop.`, vars: { u, v, 'dist[v]': dist[v] }, views: views(u) };
            break outer;
          }
        } else {
          es[u + '-' + v] = es[u + '-' + v] === 'path' ? 'path' : 'dim';
          yield { line: [L.look, L.check], msg: `${v} was already seen (distance ${dist[v]}), so skip it. This stops endless loops.`, vars: { u, v }, views: views(u) };
        }
      }
      ns[u] = 'done';
    }
    if (withTarget) {
      if (!found) {
        yield { line: L.done, msg: `The queue is empty and ${t} was never reached: there is no path from ${s} to ${t}.`, vars: { reachable: false }, views: views() };
        return;
      }
      const path = [];
      for (let x = t; x !== undefined; x = parent[x]) path.push(x);
      path.reverse();
      Object.keys(ns).forEach((k) => (ns[k] = 'dim'));
      Object.keys(es).forEach((k) => (es[k] = 'dim'));
      path.forEach((x, i) => { ns[x] = 'path'; if (i) es[path[i - 1] + '-' + x] = 'path'; });
      yield { line: L.path, msg: `Walk back from ${t} to ${s} through each parent: <b>${path.join(' → ')}</b>.`, vars: { path: path.join(''), length: path.length - 1 }, views: views() };
      yield { line: L.done, msg: `Shortest path ${s} → ${t} has <b>${path.length - 1}</b> edge(s): ${path.join(' → ')}.`, vars: { length: path.length - 1 }, views: views() };
      return;
    }
    Object.keys(ns).forEach((k) => (ns[k] = 'done'));
    const lv = {};
    Object.keys(dist).forEach((v) => (lv[dist[v]] = (lv[dist[v]] || []).concat(v)));
    const levels = Object.keys(lv).map((d) => `level ${d}: ${lv[d].join(', ')}`).join(' | ');
    const lost = g.ids.filter((v) => !(v in dist));
    yield { line: L.done, msg: `Queue empty. Visit order: <b>${order.join(' ')}</b>. ${levels}.${lost.length ? ' Never reached: ' + lost.join(', ') + '.' : ''}`, vars: { order: order.join(' '), reached: order.length }, views: views() };
  }

  DSA.topic({
    id: 'bfs',
    title: 'Breadth-First Search',
    level: 'beginner',
    minutes: 50,
    summary: 'Explore a graph level by level with a queue; in an unweighted graph the first time BFS reaches a node is along a shortest path.',
    tags: ['graph', 'BFS', 'queue', 'shortest path', 'traversal'],
    prereqs: ['graph-representation', 'queue'],

    glance: {
      idea: 'Visit a graph <b>layer by layer</b> from a start vertex using a <b>queue</b>. The first time you reach a vertex is along a path with the fewest edges. Cost O(V+E).',
      analogy: 'ripples on a pond: everything 1 step from the splash, then everything 2 steps away, then 3.',
      steps: [
        'Put <code>start</code> in a queue, set <code>dist[start] = 0</code>, mark it seen.',
        'While the queue is not empty, take the front vertex <code>u</code>.',
        'For each neighbour <code>v</code> not seen: mark it seen <b>now</b>, set <code>dist[v] = dist[u] + 1</code>, <code>parent[v] = u</code>, add to the back.',
        'To rebuild a path, follow <code>parent</code> from the target back to the start, then reverse.',
      ],
      when: [
        '"<b>Shortest path</b> / minimum moves / fewest steps" with <b>equal-cost</b> edges.',
        '"Nearest X", level-by-level output, or spreading from <b>many sources</b> at once (rotting oranges).',
        'Hidden graphs: word ladder, lock combinations, puzzle states.',
      ],
      gotchas: [
        'Mark seen when you <b>enqueue</b>, not when you dequeue, or vertices enter the queue many times.',
        'Weighted edges: BFS is wrong, use Dijkstra.',
        'Disconnected graph: unreached vertices keep distance ∞ (or -1).',
        'A wide level can fill the queue: O(V) memory.',
      ],
    },
    story: [
      { title: 'Spread out in rings', html: `<p class="big">Find everything 1 step away, then 2 steps, then 3.</p><div class="eg">A — B — D
|        |
C ——— E</div><p>From <b>A</b>: ring 1 is B and C, ring 2 is D and E. Rings = distance.</p>` },
      { title: 'A waiting line', html: `<p>A <dfn title="first in, first out line, like a ticket queue">queue</dfn> remembers who to visit next. New discoveries join the <b>back</b>; we always serve the <b>front</b>.</p><p>So every vertex of ring 1 is served before any of ring 2. That is what keeps the rings in order.</p>` },
      { title: 'Trace it', html: `<div class="eg">queue [A]        take A → add B, C
queue [B, C]     take B → add D
queue [C, D]     take C → add E
queue [D, E]     take D, E → nothing new</div><p>Visit order: <b>A B C D E</b>. Distances: B=1, C=1, D=2, E=2.</p>` },
      { title: 'Never visit twice', html: `<p>Graphs can loop. Without a memory you would walk in circles forever.</p><p>So keep a <b>seen</b> mark. Set it the moment a vertex joins the queue, so it cannot join twice.</p><div class="eg">E is reached from C and from D?
First one marks it. The second sees the mark and skips.</div>` },
      { title: 'The shortest path comes free', html: `<p>Because rings come in order, the first time you reach a vertex is the <b>fewest-steps</b> way.</p><p>Remember who discovered each vertex (its <dfn title="the vertex that discovered it">parent</dfn>). Walk parents backwards from the target to rebuild the route.</p><div class="eg">E ← C ← A   so path A → C → E</div>` },
      { title: 'Cost and limits', html: `<p>Each vertex enters the queue once and each edge is looked at once. So the work grows with <b>V + E</b> (vertices plus edges), written <b>O(V + E)</b>: about one look at everything.</p><p>It counts <b>edges</b>, not lengths. If roads have different lengths, you need a different algorithm (Dijkstra, covered later).</p><p>Press Play and watch the queue.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: ripples in a pond',
        html: `<p>Drop a stone in a pond and the ripple reaches everything at distance 1 first, then everything at distance 2, then 3, and so on. <b>Breadth-First Search (BFS)</b> explores a graph exactly like that: starting from a source vertex <code>s</code>, it visits all vertices one edge away, then all vertices two edges away, and so on, always finishing a whole "layer" before starting the next.</p>
        <p>To do that we need to remember which vertices are waiting to be expanded <i>in the order they were discovered</i>. That is a <b>queue</b> (first in, first out). Discover vertices at distance 1 and they line up; each one that we expand adds its own new neighbours (distance 2) to the back of the line, behind all the distance-1 vertices. So a vertex at distance <code>d</code> is always dequeued before any vertex at distance <code>d + 1</code>.</p>
        <p>We also need a <b>seen</b> marker (a set, or a <code>dist</code> array initialised to -1). Without it, a graph with a cycle sends BFS around forever, and even without cycles the same vertex would be queued once per route that reaches it.</p>`,
      },
      {
        h: 'The algorithm and a worked example',
        html: `<p>The algorithm is short. Put <code>s</code> in the queue with distance 0. While the queue is not empty, take the front vertex <code>u</code>; for every neighbour <code>v</code> that has not been seen, mark it seen, record <code>dist[v] = dist[u] + 1</code> and <code>parent[v] = u</code>, and enqueue it.</p>
        <p>Trace it on the graph <code>A-B, A-C, B-D, C-E, D-E, D-F, E-G, F-H, G-H</code> starting at <code>A</code> (neighbours are taken in alphabetical order):</p>
        <table>
        <tr><th>Step</th><th>Dequeue</th><th>New discoveries</th><th>Queue afterwards</th></tr>
        <tr><td>0</td><td>-</td><td>A (d=0)</td><td>[A]</td></tr>
        <tr><td>1</td><td>A</td><td>B (1), C (1)</td><td>[B, C]</td></tr>
        <tr><td>2</td><td>B</td><td>D (2)  (A already seen)</td><td>[C, D]</td></tr>
        <tr><td>3</td><td>C</td><td>E (2)</td><td>[D, E]</td></tr>
        <tr><td>4</td><td>D</td><td>F (3)  (B, E already seen)</td><td>[E, F]</td></tr>
        <tr><td>5</td><td>E</td><td>G (3)</td><td>[F, G]</td></tr>
        <tr><td>6</td><td>F</td><td>H (4)</td><td>[G, H]</td></tr>
        <tr><td>7</td><td>G</td><td>(H already seen)</td><td>[H]</td></tr>
        <tr><td>8</td><td>H</td><td>none</td><td>[]</td></tr>
        </table>
        <p>BFS order is <code>A B C D E F G H</code> and the distances are 0,1,1,2,2,3,3,4. Notice that the queue never holds more than two consecutive distance values at once: it is a sliding window over the "levels" of the graph. The first visualizer tab runs exactly this; step through it and watch the queue and the distance table.</p>`,
      },
      {
        h: 'Why it is correct (invariant)',
        html: `<p><b>Claim:</b> in an unweighted graph, <code>dist[v]</code> computed by BFS equals the true shortest number of edges from <code>s</code> to <code>v</code>.</p>
        <p><b>Invariant:</b> at every moment the queue holds vertices in non-decreasing order of <code>dist</code>, and the last distance in the queue is at most the first distance plus 1. It holds initially (one vertex). When we dequeue <code>u</code> with distance <code>d</code>, everything in the queue has distance <code>d</code> or <code>d+1</code>; we append only vertices of distance <code>d+1</code>, so the order is preserved.</p>
        <p><b>Consequence:</b> vertices are dequeued in non-decreasing distance order. A vertex <code>v</code> with true distance <code>k</code> has a neighbour <code>u</code> with true distance <code>k-1</code>; by induction <code>u</code> is dequeued before any vertex with larger distance, and when it is, <code>v</code> is discovered (if it was not already) with value <code>k</code>. It can never be discovered earlier with a smaller value because no vertex had a smaller distance candidate. So the first discovery is the shortest.</p>
        <div class="callout warn"><b>Mark seen when you ENQUEUE, not when you dequeue.</b> If you mark on dequeue, the same vertex can be pushed many times by different neighbours before it is popped. Answers stay correct but the queue (and runtime) can blow up, and in some variants distances get overwritten. Marking on enqueue guarantees each vertex enters the queue at most once.</div>`,
      },
      {
        h: 'Recovering the path, and level-by-level loops',
        html: `<p>Distances tell you <i>how far</i>; <code>parent[v]</code> tells you <i>which way</i>. To print a shortest path from <code>s</code> to <code>t</code>, start at <code>t</code>, repeatedly jump to <code>parent[t]</code> until you hit <code>s</code>, then reverse. The second visualizer tab does this and also stops early the moment <code>t</code> is discovered; since BFS discovers in distance order, that first discovery is already optimal.</p>
        <p>Sometimes you need the answer "how many levels" or "process one level at a time" (for example, minutes in Rotting Oranges, or level-order traversal of a tree, which is BFS on a tree). The standard trick: at the top of each outer iteration record <code>size = len(queue)</code> and process exactly <code>size</code> vertices before incrementing a <code>level</code> counter.</p>
        <pre>level = 0
while queue:
    for _ in range(len(queue)):    # exactly one level
        u = queue.popleft()
        ...push new neighbours...
    level += 1</pre>`,
      },
      {
        h: 'Variants, limits and how to spot BFS',
        html: `<ul>
        <li><b>Multi-source BFS:</b> put <i>all</i> sources in the queue at distance 0. You then get, for every cell/vertex, the distance to the <i>nearest</i> source in one pass (rotting oranges, walls and gates, 01-matrix).</li>
        <li><b>BFS on implicit graphs:</b> states are vertices (a word, a lock combination, a puzzle board) and legal moves are edges. "Minimum number of moves/steps/mutations" almost always means BFS.</li>
        <li><b>0-1 BFS:</b> if edge weights are only 0 or 1, use a deque, pushing 0-weight neighbours to the front and 1-weight neighbours to the back. Still O(V+E).</li>
        <li><b>Bidirectional BFS:</b> search from both ends and stop when the frontiers meet; much faster when branching is large.</li>
        <li><b>Bipartite check</b> and <b>shortest cycle</b> reuse BFS (see the cycle-detection topic).</li>
        </ul>
        <p><b>Limit:</b> BFS counts edges, not weights. If edges have different positive costs, the first path found is not necessarily the cheapest; use Dijkstra (later). With negative edges use Bellman-Ford.</p>
        <p><b>Interview triggers:</b> "shortest path in an unweighted graph or grid", "minimum number of steps/moves/operations", "nearest X", "level order", "spread/infection over time", "all nodes at distance k", "word ladder". If a problem asks for <i>any</i> path or for exhaustive exploration, DFS is equally good (next topic); if it asks for the <i>shortest</i>, think BFS first.</p>
        <p><b>Cost:</b> each vertex is enqueued once (<code>O(V)</code>) and each adjacency entry is scanned once (<code>O(V + E)</code> in total with adjacency lists). Memory <code>O(V)</code> for the queue, distances and parents; on wide graphs the queue can hold a whole level, which is the main difference from DFS memory.</p>`,
      },
    ],
    takeaways: [
      'BFS = queue + seen set. It explores in layers, so vertices are dequeued in non-decreasing distance order.',
      'In an <b>unweighted</b> graph the first discovery of a vertex gives its shortest distance. Store <code>parent[]</code> to rebuild the path.',
      'Mark vertices seen when you <b>enqueue</b> them, not when you dequeue.',
      'Time <code>O(V + E)</code> with adjacency lists, space <code>O(V)</code>. Use multi-source BFS for "nearest of many".',
      'For weighted edges BFS is wrong: use Dijkstra (non-negative) or Bellman-Ford (negative).',
    ],

    pseudocode: [
      'procedure BFS(G, s)',
      '  dist[s] ← 0;  parent[s] ← none',
      '  Q ← queue containing s',
      '  while Q is not empty',
      '    u ← Q.dequeue()',
      '    for each neighbour v of u',
      '      if v has not been seen then',
      '        dist[v] ← dist[u] + 1;  parent[v] ← u',
      '        Q.enqueue(v)           // mark seen on enqueue',
      '  return dist, parent',
    ],

    code: {
      python: `
from collections import deque

def bfs(adj, s):
    """adj: dict node -> list of neighbours. Returns (dist, parent) for nodes reachable from s."""
    dist = {s: 0}
    parent = {s: None}
    q = deque([s])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if v not in dist:          # 'seen' check; marked at enqueue time
                dist[v] = dist[u] + 1
                parent[v] = u
                q.append(v)
    return dist, parent

def shortest_path(adj, s, t):
    dist, parent = bfs(adj, s)
    if t not in dist:
        return None
    path = []
    while t is not None:
        path.append(t)
        t = parent[t]
    return path[::-1]

adj = {
    "A": ["B", "C"], "B": ["A", "D"], "C": ["A", "E"], "D": ["B", "E", "F"],
    "E": ["C", "D", "G"], "F": ["D", "H"], "G": ["E", "H"], "H": ["F", "G"],
}
dist, parent = bfs(adj, "A")
print(dist)   # {'A': 0, 'B': 1, 'C': 1, 'D': 2, 'E': 2, 'F': 3, 'G': 3, 'H': 4}
assert dist["H"] == 4
assert shortest_path(adj, "A", "H") in (["A", "B", "D", "F", "H"], ["A", "C", "E", "G", "H"])
assert shortest_path({"X": [], "Y": []}, "X", "Y") is None
`,
      java: `
import java.util.*;

public class BFS {
    // adj.get(u) = neighbours of u (vertices 0..n-1). Returns dist[], -1 = unreachable. Fills parent[].
    static int[] bfs(List<List<Integer>> adj, int s, int[] parent) {
        int n = adj.size();
        int[] dist = new int[n];
        Arrays.fill(dist, -1);
        Arrays.fill(parent, -1);
        Deque<Integer> q = new ArrayDeque<>();
        dist[s] = 0;
        q.add(s);
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u)) {
                if (dist[v] == -1) {          // not seen yet; mark at enqueue time
                    dist[v] = dist[u] + 1;
                    parent[v] = u;
                    q.add(v);
                }
            }
        }
        return dist;
    }

    public static void main(String[] args) {
        int n = 5;
        int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        int[] parent = new int[n];
        System.out.println(Arrays.toString(bfs(adj, 0, parent)));   // [0, 1, 1, 2, 3]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// Returns dist (-1 = unreachable); fills parent.
vector<int> bfs(const vector<vector<int>>& adj, int s, vector<int>& parent) {
    int n = adj.size();
    vector<int> dist(n, -1);
    parent.assign(n, -1);
    queue<int> q;
    dist[s] = 0;
    q.push(s);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {              // mark when enqueued
                dist[v] = dist[u] + 1;
                parent[v] = u;
                q.push(v);
            }
        }
    }
    return dist;
}

int main() {
    int n = 5;
    vector<pair<int,int>> edges = {{0,1},{0,2},{1,3},{2,3},{3,4}};
    vector<vector<int>> adj(n);
    for (auto [u, v] : edges) { adj[u].push_back(v); adj[v].push_back(u); }
    vector<int> parent;
    auto d = bfs(adj, 0, parent);
    for (int x : d) cout << x << " ";   // 0 1 1 2 3
    cout << "\\n";
}
`,
    },

    complexity: [
      { label: 'Adjacency list', time: 'O(V + E)', space: 'O(V)', note: 'each vertex dequeued once, each adjacency entry scanned once; queue + dist + parent' },
      { label: 'Adjacency matrix', time: 'O(V²)', space: 'O(V)', note: 'scanning a matrix row per vertex' },
    ],
    complexityNote: '<p>On a grid with <code>R × C</code> cells, <code>V = RC</code> and <code>E ≤ 4RC</code>, so BFS is <code>O(RC)</code>.</p>',

    viz: [
      {
        title: 'BFS traversal',
        legend: { frontier: 'in the queue, waiting', current: 'being expanded now', done: 'fully expanded', path: 'edge that found a new vertex', dim: 'already seen, ignored' },
        inputs: [
          { name: 'edges', label: 'Undirected edges', type: 'edges', default: 'A-B, A-C, B-D, C-E, D-E, D-F, E-G, F-H, G-H' },
          { name: 'start', label: 'Start node', type: 'string', default: 'A' },
        ],
        presets: [
          { label: 'Binary tree', values: { edges: 'A-B, A-C, B-D, B-E, C-F, C-G', start: 'A' } },
          { label: 'Disconnected', values: { edges: 'A-B, B-C, A-C, D-E, F-G, G-H', start: 'A' } },
          { label: 'Ring', values: { edges: 'A-B, B-D, D-F, F-H, H-G, G-E, E-C, C-A', start: 'A' } },
        ],
        random: () => ({ edges: randConnected(util.randInt(6, 8), util.randInt(1, 3)), start: 'A' }),
        run: function* (input) { yield* bfsGen(input, false); },
      },
      {
        title: 'Shortest path to a target',
        legend: { frontier: 'in the queue, waiting', current: 'being expanded now', done: 'fully expanded', path: 'new edge / final shortest path', dim: 'ignored' },
        inputs: [
          { name: 'edges', label: 'Undirected edges', type: 'edges', default: 'A-B, A-C, B-D, C-E, D-E, D-F, E-G, F-H, G-H' },
          { name: 'start', label: 'Start node', type: 'string', default: 'A' },
          { name: 'target', label: 'Target node', type: 'string', default: 'H' },
        ],
        presets: [
          { label: 'Unreachable', values: { edges: 'A-B, B-C, A-C, D-E, F-G, G-H', start: 'A', target: 'G' } },
          { label: 'Near target', values: { edges: 'A-B, A-C, B-D, C-E, D-E, D-F, E-G, F-H, G-H', start: 'A', target: 'E' } },
        ],
        random: () => ({ edges: randConnected(util.randInt(6, 8), util.randInt(1, 3)), start: 'A', target: LET[util.randInt(2, 5)] }),
        pseudocode: [
          'procedure shortestPath(G, s, t)',
          '  dist[s] ← 0;  parent[s] ← none;  Q ← [s]',
          '  while Q is not empty',
          '    u ← Q.dequeue()',
          '    for each neighbour v of u',
          '      if v has not been seen then',
          '        dist[v] ← dist[u] + 1;  parent[v] ← u;  Q.enqueue(v)',
          '        if v = t then stop searching          // first discovery is shortest',
          '  path ← follow parent[] from t back to s, then reverse',
          '  return path (or "unreachable" if t was never seen)',
        ],
        run: function* (input) { yield* bfsGen(input, true); },
      },
    ],

    quiz: [
      { q: 'Which data structure drives BFS, and why?', options: ['Queue: vertices are expanded in the order they were discovered, so layers finish in order', 'Stack: it goes deep first', 'Priority queue: it always picks the cheapest edge', 'Hash set only: order does not matter'], answer: 0, explain: 'FIFO order makes every distance-d vertex leave the queue before any distance-(d+1) vertex, which is what gives layer-by-layer exploration.' },
      { q: 'BFS from A on the path graph A-B-C-D. What is dist[D]?', options: ['2', '3', '4', 'D is unreachable'], answer: 1, explain: 'A to D uses three edges: A-B, B-C, C-D. Distance counts edges, not vertices.' },
      { q: 'What is the time complexity of BFS with an adjacency list?', options: ['O(V)', 'O(E)', 'O(V + E)', 'O(V · E)'], answer: 2, explain: 'Each vertex is dequeued once and each adjacency entry is examined once: V + E.' },
      { q: 'You mark a vertex as visited only when you dequeue it. What goes wrong?', options: ['Nothing, it is the standard way', 'BFS becomes DFS', 'Distances become negative', 'The same vertex may be enqueued many times, wasting time and memory'], answer: 3, explain: 'Several neighbours can push the same vertex before it is popped. Marking at enqueue time lets each vertex enter the queue exactly once.' },
      { q: 'Edges have weights 1, 5 and 2. Is the path with the fewest edges found by BFS always the cheapest?', options: ['Yes, BFS always finds the cheapest path', 'Yes, but only on trees', 'No, BFS minimises the number of edges, not total weight', 'Only if the graph is directed'], answer: 2, explain: 'BFS treats every edge as cost 1. A path with fewer but heavier edges can lose to a longer path of light edges; use Dijkstra.' },
      { q: 'Trace: edges A-B, A-C, B-D, C-D, start A, neighbours in alphabetical order. What is the BFS visiting order?', options: ['A B C D', 'A B D C', 'A C B D', 'A D B C'], answer: 0, explain: 'Dequeue A and enqueue B, C. Dequeue B, enqueue D (A seen). Dequeue C, D already seen. Dequeue D. Order A B C D.' },
      { q: 'Which problem is best solved by multi-source BFS?', options: ['Cheapest flight with at most k stops with prices', 'Topological ordering of courses', 'Detecting a cycle in a directed graph', 'For every cell of a grid, the distance to the nearest 0'], answer: 3, explain: 'Put every 0-cell in the queue at distance 0 at the start; one BFS then gives each cell its distance to the nearest source.' },
      { q: 'Why can BFS use more memory than DFS on a wide graph?', options: ['It stores weights', 'The queue may hold an entire level at once, which can be O(V)', 'It keeps a copy of the graph', 'It uses recursion'], answer: 1, explain: 'A star graph with one centre puts all leaves in the queue at the same time. DFS only stores the current path.' },
    ],

    problems: [
      { title: 'Find if Path Exists in Graph', url: 'https://leetcode.com/problems/find-if-path-exists-in-graph/', difficulty: 'Easy', note: 'Plain reachability; BFS from source and see if destination is seen.' },
      { title: 'Binary Tree Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', difficulty: 'Medium', note: 'BFS on a tree with the level-size loop.' },
      { title: 'Shortest Path in Binary Matrix', url: 'https://leetcode.com/problems/shortest-path-in-binary-matrix/', difficulty: 'Medium', note: 'BFS on a grid with 8 directions.' },
      { title: 'Rotting Oranges', url: 'https://leetcode.com/problems/rotting-oranges/', difficulty: 'Medium', note: 'Multi-source BFS counting levels.' },
      { title: 'Open the Lock', url: 'https://leetcode.com/problems/open-the-lock/', difficulty: 'Medium', note: 'BFS on 10^4 lock states, with deadends as walls.' },
      { title: '01 Matrix', url: 'https://leetcode.com/problems/01-matrix/', difficulty: 'Medium', note: 'Multi-source BFS from all zeros.' },
      { title: 'Word Ladder', url: 'https://leetcode.com/problems/word-ladder/', difficulty: 'Hard', note: 'Words are vertices; words differing by one letter are adjacent.' },
    ],
  });

  // =====================================================================
  // 3. Depth-First Search
  // =====================================================================
  function* dfsRecGen(input) {
    const g = buildGraph(input.edges, false);
    const s = String(input.start).trim();
    need(g, s, 'Start');
    let time = 0;
    const disc = {}, fin = {}, parent = {}, ns = {}, es = {}, stack = [], order = [];
    const views = () => [
      gv(g, { ns, es, notes: Object.fromEntries(Object.keys(disc).map((k) => [k, disc[k] + '/' + (k in fin ? fin[k] : '?')])), label: 'Graph (label = discovery/finish time)' }),
      { kind: 'stack', label: 'Call stack (top = right)', items: stack.slice() },
      { kind: 'kv', label: 'Times', keyLabel: 'node', valueLabel: 'disc / fin', data: Object.fromEntries(g.ids.map((v) => [v, v in disc ? disc[v] + ' / ' + (v in fin ? fin[v] : '...') : '-'])) },
    ];
    function* visit(u) {
      disc[u] = ++time; ns[u] = 'current'; stack.push(u); order.push(u);
      yield { line: [1, 2], msg: `Enter <b>${u}</b>: mark visited, time <b>${disc[u]}</b>. It joins the call stack.`, vars: { u, time, order: order.join(' ') }, views: views() };
      for (const v of g.adj[u]) {
        if (!(v in disc)) {
          parent[v] = u; es[u + '-' + v] = 'path';
          yield { line: [3, 4, 5, 6], msg: `${v} is new: dive into ${v} before looking at the other neighbours of ${u}.`, vars: { u, v }, views: views() };
          ns[u] = 'frontier';
          yield* visit(v);
          ns[u] = 'current';
          yield { line: 3, msg: `Back at <b>${u}</b>. Try its next neighbour.`, vars: { u }, views: views() };
        } else {
          const key = u + '-' + v;
          if (!es[key] && !es[v + '-' + u]) es[key] = 'dim';
          const why = v === parent[u] ? `${v} is where we came from, so skip.` : !(v in fin) ? `${v} is still on our path: that is a loop (cycle).` : `${v} is already finished, so skip.`;
          yield { line: [3, 4], msg: `${v} was already visited. ${why}`, vars: { u, v }, views: views() };
        }
      }
      fin[u] = ++time; ns[u] = 'done'; stack.pop();
      yield { line: 7, msg: `${u} is finished (time <b>${fin[u]}</b>). Go back${stack.length ? ' to ' + stack[stack.length - 1] : ''}.`, vars: { u, time }, views: views() };
    }
    yield* visit(s);
    const lost = g.ids.filter((v) => !(v in disc));
    yield { line: 7, msg: `DFS finished. Visit (preorder) order: <b>${order.join(' ')}</b>.${lost.length ? ' Not reachable from ' + s + ': ' + lost.join(', ') + '.' : ''}`, vars: { order: order.join(' '), time }, views: views() };
  }

  function* dfsIterGen(input) {
    const g = buildGraph(input.edges, false);
    const s = String(input.start).trim();
    need(g, s, 'Start');
    const S = [[s, null]], seen = {}, ns = { [s]: 'frontier' }, es = {}, order = [];
    const views = () => [
      gv(g, { ns, es, label: 'Graph' }),
      { kind: 'stack', label: 'Explicit stack (top = right)', items: S.map((x) => x[0]) },
      { kind: 'array', label: 'Visit order', items: order.slice(), showIndex: false },
    ];
    yield { line: 2, msg: `Push the start <b>${s}</b> on our own stack (it replaces recursion).`, vars: { start: s }, views: views() };
    while (S.length) {
      const [u, from] = S.pop();
      if (seen[u]) {
        yield { line: [4, 5], msg: `Pop <b>${u}</b>: already visited, skip.`, vars: { u }, views: views() };
        continue;
      }
      seen[u] = true; order.push(u); ns[u] = 'current';
      if (from !== null) es[from + '-' + u] = 'path';
      yield { line: [4, 6], msg: `Pop <b>${u}</b>${from !== null ? ' (from ' + from + ')' : ''}: new, so visit it.`, vars: { u, order: order.join(' ') }, views: views() };
      const pushed = [];
      for (const v of g.adj[u].slice().reverse()) if (!seen[v]) { S.push([v, u]); ns[v] = 'frontier'; pushed.push(v); }
      pushed.reverse();
      ns[u] = 'done';
      yield { line: [7, 8], msg: pushed.length ? `Push new neighbours (${pushed.slice().reverse().join(', ')}); <b>${pushed[0]}</b> ends on top, so it is explored first.` : `${u} has no unvisited neighbours to push.`, vars: { u, stackSize: S.length }, views: views() };
    }
    Object.keys(ns).forEach((k) => (ns[k] = 'done'));
    yield { line: 9, msg: `Stack empty. DFS preorder: <b>${order.join(' ')}</b>.`, vars: { order: order.join(' ') }, views: views() };
  }

  function* dfsCompGen(input) {
    const g = buildGraph(input.edges, false);
    String(input.isolated || '').split(/[\s,]+/).filter(Boolean).forEach((x) => { if (!g.adj[x]) { g.ids.push(x); g.adj[x] = []; } });
    g.ids.sort(cmpId);
    if (g.ids.length > 12) throw new Error('Use at most 12 nodes.');
    const comp = {}, ns = {}, es = {};
    let count = 0;
    const views = (S) => [
      gv(g, { ns, es, notes: Object.fromEntries(Object.entries(comp).map(([k, c]) => [k, 'c' + c])), label: 'Graph (label = component number)' }),
      { kind: 'stack', label: 'Stack for the current exploration', items: (S || []).slice() },
    ];
    yield { line: 2, msg: `Start with count = 0. Try every vertex as a start, because one search reaches only one group.`, vars: { count }, views: views() };
    for (const s of g.ids) {
      if (s in comp) {
        yield { line: [3, 4], msg: `${s} is already in group ${comp[s]}, skip.`, vars: { s, count }, views: views() };
        continue;
      }
      count++;
      ns[s] = 'current';
      const S = [s]; comp[s] = count;
      yield { line: [3, 4, 5], msg: `${s} is unvisited: a <b>new group</b>, number ${count}.`, vars: { s, count }, views: views(S) };
      const mine = [];
      while (S.length) {
        const u = S.pop();
        mine.push(u); ns[u] = 'current';
        const added = [];
        for (const v of g.adj[u]) if (!(v in comp)) { comp[v] = count; S.push(v); ns[v] = 'frontier'; es[u + '-' + v] = 'path'; added.push(v); }
        yield { line: 6, msg: `Explore <b>${u}</b>: ${added.length ? 'add new neighbours ' + added.join(', ') + ' to group ' + count : 'no new neighbours'}.`, vars: { u, count }, views: views(S) };
        ns[u] = 'visited';
      }
      mine.forEach((x) => (ns[x] = 'done'));
    }
    yield { line: 7, msg: `Done: the graph has <b>${count}</b> connected component(s).`, vars: { count }, views: views() };
  }

  DSA.topic({
    id: 'dfs',
    title: 'Depth-First Search',
    level: 'beginner',
    minutes: 50,
    summary: 'Go as deep as possible along one path before backtracking; recursion (or an explicit stack) explores everything reachable in O(V + E).',
    tags: ['graph', 'DFS', 'recursion', 'stack', 'traversal', 'connected components'],
    prereqs: ['graph-representation', 'bfs', 'recursion', 'stack'],

    glance: {
      idea: 'Go as <b>deep</b> as possible along one path, then <b>backtrack</b> to the last fork and try the next branch. Recursion (or an explicit <b>stack</b>) remembers the way back. Cost O(V+E).',
      analogy: 'exploring a maze with a ball of string: follow a corridor to its dead end, then rewind to the last junction.',
      steps: [
        '<code>dfs(u)</code>: mark <code>u</code> visited.',
        'For each neighbour <code>v</code> of <code>u</code>: if <code>v</code> is not visited, call <code>dfs(v)</code>.',
        'When the loop ends, <code>u</code> is finished: return to the caller.',
        'Components: loop over all vertices and start <code>dfs</code> from each unvisited one, counting starts.',
        'Iterative: push start; pop <code>u</code>; skip if visited; mark it; push its unvisited neighbours.',
      ],
      when: [
        '"Is there a path / is it connected / how many <b>components</b> or islands?"',
        'Cycle detection, topological sort, finding bridges: need finish order or the current path.',
        'Try every option and undo (<b>backtracking</b>): the same idea on a decision tree.',
      ],
      gotchas: [
        'DFS does <b>not</b> give shortest paths. Use BFS for that.',
        'Deep graphs overflow the recursion limit (Python ≈ 1000): use an explicit stack.',
        'Mark visited <b>before</b> recursing, or cycles run forever.',
        'Iterative version: push neighbours in reverse to match the recursive order.',
      ],
    },
    story: [
      { title: 'Dive first, ask later', html: `<p class="big">Pick a road and keep going until you cannot.</p><p>Then step back to the last place where you had another choice, and dive again.</p><div class="eg">A → B → D → (dead end) back to B → E ...</div>` },
      { title: 'The memory is a stack', html: `<p>To step back you must remember where you came from. A <dfn title="last in, first out pile">stack</dfn> does exactly that: the most recent junction is on top.</p><p><dfn title="a function that calls itself">Recursion</dfn> gives you this stack for free: each call waits for the deeper call to return.</p>` },
      { title: 'Trace it', html: `<div class="eg">A — B — D
|   |
C   E

visit A → B → D   (D has no new neighbours)
back to B → E     (finished)
back to A → C</div><p>Order: <b>A B D E C</b>.</p>` },
      { title: 'Do not repeat yourself', html: `<p>Mark each vertex <b>visited</b> when you enter it. If a neighbour is already marked, skip it.</p><p>Without marks, a loop A→B→C→A would keep you circling forever.</p>` },
      { title: 'Counting islands of friends', html: `<p>One DFS only reaches <b>one group</b> of connected vertices.</p><div class="eg">start DFS at A: finds A,B,C   count = 1
D unvisited: start again    count = 2</div><p>Each fresh start = a new <dfn title="a group where everyone can reach everyone">connected component</dfn>.</p>` },
      { title: 'DFS or BFS?', html: `<p><b>Need shortest steps?</b> BFS.<br><b>Need to explore everything, find cycles, or order tasks?</b> DFS.</p><p>Cost is the same as BFS, <b>O(V + E)</b>: every vertex and edge once. Press Play to see the call stack grow and shrink.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: exploring a maze with chalk',
        html: `<p>Imagine walking through a maze with a piece of chalk. At each junction you pick a corridor you have not tried and keep walking, marking junctions you have visited. When you hit a dead end, or a junction whose every exit is already marked, you <b>backtrack</b> to the previous junction and try its next unexplored corridor. You are finished when you are back at the start with nothing left to try.</p>
        <p>That is <b>Depth-First Search (DFS)</b>: always continue from the most recently discovered vertex that still has unexplored edges. BFS used a queue (oldest first); DFS uses a <b>stack</b> (newest first). The stack can be your program's call stack, which gives the famous short recursive version, or an explicit stack, which avoids deep recursion.</p>
        <p>The recursion is three ideas: (1) mark <code>u</code> visited, (2) for each neighbour <code>v</code> not yet visited, call <code>DFS(v)</code>, (3) return, which is the backtracking step. Because we never re-enter a visited vertex, each edge is looked at a constant number of times and the cycles in the graph cannot trap us.</p>`,
      },
      {
        h: 'Worked example with discovery and finish times',
        html: `<p>DFS is usually annotated with two timestamps per vertex: <code>disc[u]</code> when we first enter it and <code>fin[u]</code> when its call returns. Run DFS from <code>A</code> on the graph <code>A-B, A-C, B-D, C-E, D-E, D-F, E-G, F-H, G-H</code> (neighbours taken alphabetically):</p>
        <table>
        <tr><th>Event</th><th>Call stack</th><th>Time</th></tr>
        <tr><td>enter A</td><td>A</td><td>disc A = 1</td></tr>
        <tr><td>A→B new, enter B</td><td>A B</td><td>disc B = 2</td></tr>
        <tr><td>B→D new (A is parent)</td><td>A B D</td><td>disc D = 3</td></tr>
        <tr><td>D→E new (B is parent)</td><td>A B D E</td><td>disc E = 4</td></tr>
        <tr><td>E→C new</td><td>A B D E C</td><td>disc C = 5</td></tr>
        <tr><td>C: neighbours A (visited, back edge), E (parent) - nothing new, finish</td><td>A B D E</td><td>fin C = 6</td></tr>
        <tr><td>E→G new</td><td>A B D E G</td><td>disc G = 7</td></tr>
        <tr><td>G→H new</td><td>A B D E G H</td><td>disc H = 8</td></tr>
        <tr><td>H→F new</td><td>... H F</td><td>disc F = 9</td></tr>
        <tr><td>F: D is visited (back edge), H parent - finish; then H, G, E, D, B, A finish</td><td>shrinks</td><td>fin F=10, H=11, G=12, E=13, D=14, B=15, A=16</td></tr>
        </table>
        <p>The visit order (preorder) is <code>A B D E C G H F</code>. Compare with BFS order <code>A B C D E F G H</code>: same vertices, completely different shape. DFS dives; BFS spreads. The visualizer shows the call stack growing and shrinking and the <code>disc/fin</code> labels on each node.</p>
        <p>A neat property: the intervals <code>[disc, fin]</code> of two vertices are either <b>nested</b> or <b>disjoint</b>, never partially overlapping (the "parenthesis theorem"), because calls nest like brackets. A vertex <code>v</code> is a DFS-tree descendant of <code>u</code> exactly when <code>[disc v, fin v]</code> sits inside <code>[disc u, fin u]</code>.</p>`,
      },
      {
        h: 'Why it works and what it gives you',
        html: `<p><b>Completeness.</b> DFS from <code>s</code> visits exactly the vertices reachable from <code>s</code>. Proof sketch: suppose a reachable vertex <code>w</code> is never visited, and take a path from <code>s</code> to <code>w</code>; the last visited vertex <code>x</code> on that path has an unvisited neighbour, but when <code>DFS(x)</code> scanned its neighbours it would have called into that neighbour. Contradiction.</p>
        <p><b>Edges seen from DFS.</b> The edges that lead to a new vertex form the <b>DFS tree</b> (tree edges). In an <i>undirected</i> graph every other edge connects a vertex to one of its ancestors or descendants (a <b>back edge</b>), and any back edge means the graph contains a cycle. In a <i>directed</i> graph there are four kinds: tree, back (to an ancestor still on the stack, so a cycle), forward (to an already-finished descendant) and cross (to an already-finished vertex in another branch). The cycle-detection and topological-sort topics build on exactly this classification.</p>
        <p><b>Two moments to act.</b> You can do work on <i>entry</i> (preorder: copying a tree, building a path, backtracking choices) or on <i>exit</i> (postorder: computing subtree sizes, heights, finishing times). Topological sort uses reverse postorder; tree DP uses postorder.</p>
        <div class="callout warn"><b>Recursion depth.</b> A path-shaped graph with 10^5 vertices recurses 10^5 deep. Python's default limit is about 1000 frames (raise it with <code>sys.setrecursionlimit</code> with care, or go iterative); Java and C++ can overflow the native stack too. Know the explicit-stack version (second tab). Mark visited on <b>pop</b> there and push neighbours in reverse order to reproduce the recursive order, or mark on push if you only need reachability.</div>`,
      },
      {
        h: 'Connected components and other classic uses',
        html: `<p>One DFS only reaches one connected component. To count components (or label each vertex with its component id), loop over every vertex and start a new DFS whenever you meet an unvisited one; the number of times you start is the number of components. This loop pattern is the template for most "whole graph" questions: number of provinces, number of islands, finding all groups, checking whether a graph is connected.</p>
        <p>Beyond that, DFS is the engine behind:</p>
        <ul>
        <li><b>Path existence and path finding</b> (any path, not the shortest; for the shortest use BFS).</li>
        <li><b>Cycle detection</b> in both directed and undirected graphs, and <b>topological sorting</b> (later topics).</li>
        <li><b>Bridges, articulation points, strongly connected components</b> using the disc/fin and low-link values.</li>
        <li><b>Backtracking</b>: generating subsets, permutations, N-Queens and Sudoku is DFS over an implicit tree of partial solutions, with an <i>un-visit</i> step when you backtrack.</li>
        <li><b>Tree algorithms</b>: height, diameter, subtree sums, LCA. A tree is a graph with no cycles, so DFS needs a <code>parent</code> argument instead of a visited set.</li>
        </ul>
        <table>
        <tr><th></th><th>BFS</th><th>DFS</th></tr>
        <tr><td>Container</td><td>queue (FIFO)</td><td>stack / recursion (LIFO)</td></tr>
        <tr><td>Finds shortest path (unweighted)</td><td>yes</td><td>no</td></tr>
        <tr><td>Memory</td><td>widest level</td><td>deepest path</td></tr>
        <tr><td>Natural for</td><td>distance, levels, nearest</td><td>reachability, cycles, ordering, exhaustive search</td></tr>
        <tr><td>Time</td><td>O(V + E)</td><td>O(V + E)</td></tr>
        </table>
        <p><b>Interview triggers:</b> "does a path exist", "count groups / islands / provinces", "detect a cycle", "all possible paths", "order tasks so dependencies come first", "explore every state", "tree problem". And a classic bug to avoid: forgetting to mark <code>visited</code> before recursing (or marking after the loop), which turns a cycle into infinite recursion.</p>`,
      },
    ],
    takeaways: [
      'DFS = visited set + recursion (or an explicit stack). It follows one path as deep as it can, then backtracks.',
      'Time <code>O(V + E)</code>; space <code>O(V)</code> for visited plus <code>O(depth)</code> for the stack, which can be <code>V</code> on a path graph.',
      'Entry time / exit time (preorder / postorder) are the hooks for cycle detection, topological sort, SCC and tree DP.',
      'One DFS covers one component: loop over all vertices to count components or handle disconnected graphs.',
      'DFS finds <i>a</i> path, not the shortest one. For fewest edges use BFS.',
      'Deep recursion can overflow; switch to an explicit stack for long chains.',
    ],

    pseudocode: [
      'procedure DFS(u)                 // initial call: DFS(start)',
      '  visited[u] ← true;  disc[u] ← ++time',
      '  for each neighbour v of u',
      '    if v is not visited then',
      '      parent[v] ← u',
      '      DFS(v)                      // dive, then come back',
      '  fin[u] ← ++time                 // u is finished: return to the caller',
    ],

    code: {
      python: `
import sys
sys.setrecursionlimit(10000)   # fine for small inputs; prefer iterative for huge graphs

def dfs(adj, u, visited, order):
    visited.add(u)
    order.append(u)                 # preorder
    for v in adj[u]:
        if v not in visited:
            dfs(adj, v, visited, order)
    # postorder work would go here

def dfs_iterative(adj, s):
    visited, order, stack = set(), [], [s]
    while stack:
        u = stack.pop()
        if u in visited:
            continue
        visited.add(u)
        order.append(u)
        for v in reversed(adj[u]):  # reversed -> same order as the recursive version
            if v not in visited:
                stack.append(v)
    return order

def count_components(adj):
    visited, count = set(), 0
    for s in adj:
        if s not in visited:
            count += 1
            dfs(adj, s, visited, [])
    return count

adj = {
    "A": ["B", "C"], "B": ["A", "D"], "C": ["A", "E"], "D": ["B", "E", "F"],
    "E": ["C", "D", "G"], "F": ["D", "H"], "G": ["E", "H"], "H": ["F", "G"],
}
order = []
dfs(adj, "A", set(), order)
print(order)                                   # ['A', 'B', 'D', 'E', 'C', 'G', 'H', 'F']
assert order == dfs_iterative(adj, "A")
assert count_components(adj) == 1
assert count_components({"X": ["Y"], "Y": ["X"], "Z": []}) == 2
`,
      java: `
import java.util.*;

public class DFS {
    static void dfs(List<List<Integer>> adj, int u, boolean[] visited, List<Integer> order) {
        visited[u] = true;
        order.add(u);                       // preorder
        for (int v : adj.get(u))
            if (!visited[v]) dfs(adj, v, visited, order);
    }

    static List<Integer> dfsIterative(List<List<Integer>> adj, int s) {
        boolean[] visited = new boolean[adj.size()];
        List<Integer> order = new ArrayList<>();
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(s);
        while (!stack.isEmpty()) {
            int u = stack.pop();
            if (visited[u]) continue;
            visited[u] = true;
            order.add(u);
            List<Integer> nb = adj.get(u);
            for (int i = nb.size() - 1; i >= 0; i--)    // reverse: same order as recursion
                if (!visited[nb.get(i)]) stack.push(nb.get(i));
        }
        return order;
    }

    static int countComponents(List<List<Integer>> adj) {
        boolean[] visited = new boolean[adj.size()];
        int count = 0;
        for (int s = 0; s < adj.size(); s++)
            if (!visited[s]) { count++; dfs(adj, s, visited, new ArrayList<>()); }
        return count;
    }

    public static void main(String[] args) {
        int n = 6;
        int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {4, 5}};
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        List<Integer> order = new ArrayList<>();
        dfs(adj, 0, new boolean[n], order);
        System.out.println(order);                    // [0, 1, 3, 2]
        System.out.println(dfsIterative(adj, 0));     // [0, 1, 3, 2]
        System.out.println(countComponents(adj));     // 2
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

void dfs(const vector<vector<int>>& adj, int u, vector<bool>& visited, vector<int>& order) {
    visited[u] = true;
    order.push_back(u);                    // preorder
    for (int v : adj[u])
        if (!visited[v]) dfs(adj, v, visited, order);
}

vector<int> dfsIterative(const vector<vector<int>>& adj, int s) {
    vector<bool> visited(adj.size(), false);
    vector<int> order;
    stack<int> st;
    st.push(s);
    while (!st.empty()) {
        int u = st.top(); st.pop();
        if (visited[u]) continue;
        visited[u] = true;
        order.push_back(u);
        for (int i = (int)adj[u].size() - 1; i >= 0; i--)   // reverse: same order as recursion
            if (!visited[adj[u][i]]) st.push(adj[u][i]);
    }
    return order;
}

int countComponents(const vector<vector<int>>& adj) {
    vector<bool> visited(adj.size(), false);
    int count = 0;
    for (int s = 0; s < (int)adj.size(); s++)
        if (!visited[s]) { count++; vector<int> tmp; dfs(adj, s, visited, tmp); }
    return count;
}

int main() {
    int n = 6;
    vector<pair<int,int>> edges = {{0,1},{0,2},{1,3},{4,5}};
    vector<vector<int>> adj(n);
    for (auto [u, v] : edges) { adj[u].push_back(v); adj[v].push_back(u); }
    vector<bool> vis(n, false);
    vector<int> order;
    dfs(adj, 0, vis, order);
    for (int x : order) cout << x << " ";                   // 0 1 3 2
    cout << "\\ncomponents = " << countComponents(adj) << "\\n";   // 2
}
`,
    },

    complexity: [
      { label: 'Adjacency list', time: 'O(V + E)', space: 'O(V)', note: 'visited + stack depth up to V on a path graph' },
      { label: 'Adjacency matrix', time: 'O(V²)', space: 'O(V)', note: 'each vertex scans a full row' },
      { label: 'Components loop', time: 'O(V + E)', space: 'O(V)', note: 'every vertex is visited once across all searches' },
    ],
    complexityNote: '<p>The recursion stack depth is the length of the longest DFS path, between 1 and <code>V</code>. For balanced trees it is <code>O(log V)</code>; for a linked-list-shaped graph it is <code>V</code>.</p>',

    viz: [
      {
        title: 'Recursive DFS',
        legend: { current: 'being explored now', frontier: 'paused, waiting on a deeper call', path: 'edge we walked down', dim: 'edge skipped (already seen)', done: 'finished' },
        inputs: [
          { name: 'edges', label: 'Undirected edges', type: 'edges', default: 'A-B, A-C, B-D, C-E, D-E, D-F, E-G, F-H, G-H' },
          { name: 'start', label: 'Start node', type: 'string', default: 'A' },
        ],
        presets: [
          { label: 'Binary tree', values: { edges: 'A-B, A-C, B-D, B-E, C-F, C-G', start: 'A' } },
          { label: 'Path graph', values: { edges: 'A-B, B-D, D-F, F-H, H-G, G-E, E-C', start: 'A' } },
          { label: 'Triangle + tail', values: { edges: 'A-B, B-C, A-C, C-E, E-G', start: 'A' } },
        ],
        random: () => ({ edges: randConnected(util.randInt(6, 8), util.randInt(1, 3)), start: 'A' }),
        run: function* (input) { yield* dfsRecGen(input); },
      },
      {
        title: 'Iterative DFS (explicit stack)',
        legend: { frontier: 'on the stack, waiting', current: 'just popped, visiting', path: 'edge used to reach it', done: 'visited' },
        inputs: [
          { name: 'edges', label: 'Undirected edges', type: 'edges', default: 'A-B, A-C, B-D, C-E, D-E, D-F, E-G, F-H, G-H' },
          { name: 'start', label: 'Start node', type: 'string', default: 'A' },
        ],
        presets: [{ label: 'Binary tree', values: { edges: 'A-B, A-C, B-D, B-E, C-F, C-G', start: 'A' } }],
        random: () => ({ edges: randConnected(util.randInt(6, 8), util.randInt(1, 3)), start: 'A' }),
        pseudocode: [
          'procedure DFSIterative(G, s)',
          '  S ← stack containing s',
          '  while S is not empty',
          '    u ← S.pop()',
          '    if u is already visited then continue',
          '    mark u visited;  append u to order',
          '    for each neighbour v of u, in REVERSE order',
          '      if v is not visited then S.push(v)',
          '  return order',
        ],
        run: function* (input) { yield* dfsIterGen(input); },
      },
      {
        title: 'Count connected components',
        legend: { current: 'being explored now', frontier: 'pushed on the stack', path: 'edge inside the component', visited: 'explored, group not done', done: 'component finished' },
        inputs: [
          { name: 'edges', label: 'Undirected edges', type: 'edges', default: 'A-B, A-C, B-C, D-E, F-G, G-H, F-H' },
          { name: 'isolated', label: 'Extra isolated nodes (optional)', type: 'string', default: '' },
        ],
        presets: [
          { label: 'Connected', values: { edges: 'A-B, B-D, D-F, F-H, H-G, G-E, E-C', isolated: '' } },
          { label: 'With isolates', values: { edges: 'A-B, C-E, F-G', isolated: 'D H' } },
        ],
        random: () => {
          const n = util.randInt(3, 5);
          const a = randConnected(n, 1), b = randConnected(util.randInt(2, 3), 0).replace(/[A-C]/g, (c) => LET[LET.indexOf(c) + n]);
          return { edges: a + ', ' + b, isolated: '' };
        },
        pseudocode: [
          'procedure countComponents(G)',
          '  count ← 0',
          '  for each vertex s of G',
          '    if s is not visited then',
          '      count ← count + 1',
          '      explore(s): DFS marking everything reachable with id = count',
          '  return count',
        ],
        run: function* (input) { yield* dfsCompGen(input); },
      },
    ],

    quiz: [
      { q: 'Which statement about DFS is correct?', options: ['It always finds the shortest path in an unweighted graph', 'It needs a priority queue', 'It cannot be used on graphs with cycles', 'It uses a stack (explicit or the call stack) and runs in O(V + E) with adjacency lists'], answer: 3, explain: 'DFS is LIFO and touches each vertex and edge a constant number of times. A visited set is exactly what makes cycles harmless. Shortest paths in unweighted graphs are BFS territory.' },
      { q: 'DFS from A on edges A-B, A-C, B-D, C-D (neighbours alphabetical). What is the preorder?', options: ['A B C D', 'A B D C', 'A C D B', 'A D B C'], answer: 1, explain: 'Enter A, then B (first neighbour), then from B go to D, then from D the remaining neighbour C (D-C) is unvisited, so C is next. Preorder is A B D C.' },
      { q: 'In an undirected graph, DFS finds an edge to an already-visited vertex that is NOT the parent of the current vertex. What does that tell you?', options: ['The graph has a cycle', 'The graph is disconnected', 'The graph is bipartite', 'Nothing, it happens in trees too'], answer: 0, explain: 'That edge is a back edge to an ancestor, and ancestor-to-descendant path plus the back edge forms a cycle. In a tree the only visited neighbour is the parent.' },
      { q: 'You need the number of connected components of an undirected graph with V vertices and E edges. What is the cost?', options: ['O(V)', 'O(V · E)', 'O(V + E) using a DFS (or BFS) started from each unvisited vertex', 'O(E²)'], answer: 2, explain: 'Each vertex is entered once in total and each edge scanned a constant number of times across all the searches, so the loop adds only O(V) overhead.' },
      { q: 'Which is a real risk of recursive DFS on a graph that is a single path of 200,000 vertices?', options: ['Wrong answer due to cycles', 'Stack overflow / recursion depth exceeded', 'Quadratic runtime', 'The visited set becomes too large'], answer: 1, explain: 'The recursion depth equals the path length. Use an explicit stack (or raise limits cautiously) for such inputs.' },
      { q: 'What do the discovery/finish intervals [disc, fin] of two different vertices look like?', options: ['They can partially overlap', 'They are always disjoint', 'They are either nested or disjoint', 'They are always nested'], answer: 2, explain: 'Calls nest like parentheses: a descendant is entered and finished while its ancestor is still on the stack, so intervals nest; unrelated vertices finish before the other starts.' },
      { q: 'In the iterative DFS you push neighbours onto the stack. Why push them in reverse order?', options: ['So the first neighbour (smallest label) is popped first, matching the recursive visiting order', 'To save memory', 'Otherwise the algorithm never terminates', 'To make it a BFS'], answer: 0, explain: 'A stack pops the last item pushed. Pushing in reverse puts the first neighbour on top, reproducing what the recursion would do. The result is still a valid DFS either way.' },
      { q: 'Which task is the LEAST suited to plain DFS?', options: ['Counting islands in a grid', 'Detecting a cycle in a directed graph', 'Fewest moves to solve a sliding puzzle', 'Finding a topological order'], answer: 2, explain: 'Fewest moves is a shortest-path question on an unweighted state graph, which BFS solves by construction. DFS would find some solution, not necessarily the shortest.' },
    ],

    problems: [
      { title: 'Flood Fill', url: 'https://leetcode.com/problems/flood-fill/', difficulty: 'Easy', note: 'DFS on a grid; beware newColor equal to the old colour.' },
      { title: 'Find if Path Exists in Graph', url: 'https://leetcode.com/problems/find-if-path-exists-in-graph/', difficulty: 'Easy', note: 'Reachability with a visited set.' },
      { title: 'Number of Provinces', url: 'https://leetcode.com/problems/number-of-provinces/', difficulty: 'Medium', note: 'Count components on an adjacency matrix.' },
      { title: 'Clone Graph', url: 'https://leetcode.com/problems/clone-graph/', difficulty: 'Medium', note: 'DFS with a dictionary old to new, which doubles as the visited set.' },
      { title: 'All Paths From Source to Target', url: 'https://leetcode.com/problems/all-paths-from-source-to-target/', difficulty: 'Medium', note: 'DFS with path append/pop (backtracking) on a DAG.' },
      { title: 'Keys and Rooms', url: 'https://leetcode.com/problems/keys-and-rooms/', difficulty: 'Medium', note: 'Can DFS from room 0 visit every room?' },
      { title: 'Critical Connections in a Network', url: 'https://leetcode.com/problems/critical-connections-in-a-network/', difficulty: 'Hard', note: 'Bridges: DFS with discovery times and low-link values.' },
    ],
  });

  // =====================================================================
  // 4. Grids as Graphs
  // =====================================================================
  function parseGrid(str, allowed, what) {
    const rows = String(str).trim().split(/[\s,\/]+/).filter(Boolean);
    if (!rows.length) throw new Error('Enter the ' + what + ' as rows separated by "/" or spaces, for example 110/010/001.');
    if (rows.length > 8) throw new Error('Use at most 8 rows.');
    const C = rows[0].length;
    if (C > 10) throw new Error('Use at most 10 columns.');
    rows.forEach((r) => {
      if (r.length !== C) throw new Error('Every row must have the same length (' + C + ').');
      for (const ch of r) if (!allowed.includes(ch)) throw new Error('Unexpected character "' + ch + '". Allowed: ' + allowed.split('').join(' '));
    });
    return rows.map((r) => r.split(''));
  }
  const randGrid = (R, C, p, ch) => Array.from({ length: R }, () => Array.from({ length: C }, () => (Math.random() < p ? ch[1] : ch[0])).join('')).join('/');
  const DIR4 = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const DNAME = ['up', 'right', 'down', 'left'];

  function* islandsGen({ grid }) {
    const g = parseGrid(grid, '01', 'grid');
    const R = g.length, C = g[0].length;
    const idOf = g.map((row) => row.map(() => 0)); // 0 = not labelled yet
    const vis = g.map((row) => row.map(() => false));
    let count = 0;
    const st = {}, S = [];
    const views = () => {
      const cells = g.map((row, r) => row.map((ch, c) => (ch === '0' ? '~' : idOf[r][c] ? idOf[r][c] : '■')));
      return [
        { kind: 'grid', label: 'Grid (~ water, ■ land not yet labelled, number = island id)', cells, states: Object.assign({}, st) },
        { kind: 'stack', label: 'Flood-fill stack of (row,col), top = right', items: S.map((x) => '(' + x[0] + ',' + x[1] + ')') },
      ];
    };
    g.forEach((row, r) => row.forEach((ch, c) => { if (ch === '0') st[r + ',' + c] = 'dim'; }));
    yield { line: 2, msg: `Each cell links to its up/down/left/right land cells. Start count = 0 and scan the cells row by row.`, vars: { count }, views: views() };
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (g[r][c] !== '1' || vis[r][c]) continue;
      count++;
      st[r + ',' + c] = 'compare';
      yield { line: [3, 4, 5], msg: `Unvisited land at <b>(${r},${c})</b>: <b>new island</b> number ${count}.`, vars: { r, c, count }, views: views() };
      S.push([r, c]); vis[r][c] = true; st[r + ',' + c] = 'frontier';
      yield { line: [8, 9], msg: `Flood fill from (${r},${c}): push it and mark it visited at once.`, vars: { count, stackSize: S.length }, views: views() };
      const cellsOfIsland = [];
      while (S.length) {
        const [cr, cc] = S.pop();
        idOf[cr][cc] = count; cellsOfIsland.push([cr, cc]); st[cr + ',' + cc] = 'current';
        const pushed = [];
        DIR4.forEach(([dr, dc], k) => {
          const nr = cr + dr, nc = cc + dc;
          if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] === '1' && !vis[nr][nc]) { vis[nr][nc] = true; S.push([nr, nc]); st[nr + ',' + nc] = 'frontier'; pushed.push(`(${nr},${nc}) ${DNAME[k]}`); }
        });
        yield { line: [10, 11, 12, 13, 14], msg: `Pop <b>(${cr},${cc})</b>, label it ${count}. Neighbours: ${pushed.length ? 'push ' + pushed.join(', ') : 'nothing new'}.`, vars: { count, cell: `(${cr},${cc})`, stackSize: S.length }, views: views() };
        st[cr + ',' + cc] = 'done';
      }
      yield { line: 6, msg: `Island ${count} done: ${cellsOfIsland.length} cell(s). Keep scanning.`, vars: { count, area: cellsOfIsland.length }, views: views() };
    }
    yield { line: 7, msg: `Scan finished: <b>${count}</b> island(s).`, vars: { count }, views: views() };
  }

  function* mazeGen({ maze }) {
    const g = parseGrid(maze, 'SE.#', 'maze');
    const R = g.length, C = g[0].length;
    let S0 = null, E0 = null;
    g.forEach((row, r) => row.forEach((ch, c) => { if (ch === 'S') { if (S0) throw new Error('Only one S allowed.'); S0 = [r, c]; } if (ch === 'E') { if (E0) throw new Error('Only one E allowed.'); E0 = [r, c]; } }));
    if (!S0 || !E0) throw new Error('The maze needs exactly one S (start) and one E (end).');
    const dist = g.map((row) => row.map(() => -1)), par = g.map((row) => row.map(() => null));
    const st = {}, Q = [];
    const key = (r, c) => r + ',' + c;
    g.forEach((row, r) => row.forEach((ch, c) => { if (ch === '#') st[key(r, c)] = 'dim'; }));
    const views = () => [
      { kind: 'grid', label: 'Maze (# wall, number = distance from S)', cells: g.map((row, r) => row.map((ch, c) => (ch === '#' ? '#' : ch === 'S' || ch === 'E' ? ch : dist[r][c] >= 0 ? dist[r][c] : ''))), states: Object.assign({}, st) },
      { kind: 'queue', label: 'Queue of (row,col)', items: Q.map((x) => '(' + x[0] + ',' + x[1] + ')') },
    ];
    dist[S0[0]][S0[1]] = 0; Q.push(S0); st[key(...S0)] = 'frontier';
    yield { line: 2, msg: `Start at S = (${S0[0]},${S0[1]}), distance 0. Goal: E = (${E0[0]},${E0[1]}). Neighbours are the 4 open cells around.`, vars: { S: S0.join(','), E: E0.join(',') }, views: views() };
    while (Q.length) {
      const [r, c] = Q.shift();
      st[key(r, c)] = 'current';
      if (r === E0[0] && c === E0[1]) {
        yield { line: [4, 5], msg: `Reached E at <b>(${r},${c})</b> after <b>${dist[r][c]}</b> steps. That is the shortest.`, vars: { dist: dist[r][c] }, views: views() };
        const path = [];
        for (let x = [r, c]; x; x = par[x[0]][x[1]]) path.push(x);
        path.reverse();
        Object.keys(st).forEach((k) => { if (st[k] !== 'dim') st[k] = 'visited'; });
        path.forEach((p) => (st[key(...p)] = 'path'));
        yield { line: 5, msg: `Trace back from E to S: ${path.map((p) => '(' + p + ')').join(' → ')} (${path.length - 1} steps).`, vars: { steps: path.length - 1 }, views: views() };
        return;
      }
      yield { line: 4, msg: `Take <b>(${r},${c})</b> from the queue (distance ${dist[r][c]}).`, vars: { cell: `(${r},${c})`, d: dist[r][c], queueSize: Q.length }, views: views() };
      const pushed = [];
      DIR4.forEach(([dr, dc], k) => {
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= R || nc < 0 || nc >= C || g[nr][nc] === '#' || dist[nr][nc] >= 0) return;
        dist[nr][nc] = dist[r][c] + 1; par[nr][nc] = [r, c]; Q.push([nr, nc]); st[key(nr, nc)] = 'frontier'; pushed.push(`(${nr},${nc}) ${DNAME[k]}`);
      });
      st[key(r, c)] = 'done';
      yield { line: [6, 7, 8], msg: pushed.length ? `New open cells get distance ${dist[r][c] + 1} and join the queue: ${pushed.join(', ')}.` : `No new open cells around: dead end.`, vars: { cell: `(${r},${c})`, queueSize: Q.length }, views: views() };
    }
    Object.keys(st).forEach((k) => { if (st[k] !== 'dim') st[k] = 'visited'; });
    yield { line: 9, msg: `Queue empty and E never reached: <b>walls block every route</b>. Numbered cells are all S could reach.`, vars: { answer: -1 }, views: views() };
  }

  DSA.topic({
    id: 'grid-graphs',
    title: 'Grids as Graphs (Flood Fill, Islands)',
    level: 'intermediate',
    minutes: 50,
    summary: 'A 2D grid is an implicit graph: cells are vertices and the 4 (or 8) adjacent cells are neighbours, so DFS gives flood fill/islands and BFS gives shortest paths.',
    tags: ['grid', 'matrix', 'flood fill', 'islands', 'BFS', 'DFS', 'implicit graph'],
    prereqs: ['bfs', 'dfs', 'matrix'],

    glance: {
      idea: 'A grid is secretly a graph: every <b>cell is a vertex</b> and its up/down/left/right cells are its neighbours. <b>Flood fill</b> (DFS/BFS) explores a region; <b>BFS</b> finds the fewest moves. Cost O(R·C).',
      analogy: 'the paint-bucket tool in an image editor: click one pixel and the colour spreads to every touching pixel.',
      steps: [
        'Directions: <code>dirs = [(-1,0),(0,1),(1,0),(0,-1)]</code>.',
        'Scan every cell. If it is land and not visited: <code>count += 1</code> and flood fill from it.',
        'Flood fill: push the cell, mark it visited <b>when pushed</b>. Pop a cell; for each direction compute <code>(nr, nc)</code>.',
        'Check <b>bounds first</b>, then "is land" and "not visited"; if all pass, mark and push.',
        'Shortest maze path: BFS from the start with <code>dist</code>; the first time you pop the end is the answer.',
      ],
      when: [
        '"Number of <b>islands</b> / regions / connected cells" in a matrix.',
        '"<b>Minimum moves</b> from S to E" in a maze, board or matrix.',
        'Spread from many cells at once (rotting oranges, distance to nearest 0): <b>multi-source BFS</b>.',
        '"Surrounded regions", "border-connected": flood from the border.',
      ],
      gotchas: [
        'Check <b>bounds before indexing</b>. Python negative indexes silently wrap around.',
        'Mark visited when you push, or cells get pushed many times.',
        'Diagonals are not neighbours unless the problem says 8 directions.',
        'Recolouring in place with old colour = new colour loops forever; recursive DFS on a big grid overflows.',
      ],
    },
    story: [
      { title: 'A grid is a graph', html: `<p class="big">Every cell is a dot. Touching cells are linked.</p><div class="eg">1 1 0
0 1 0
0 0 1</div><p>Each <b>1</b> (land) links to the land cells directly above, below, left or right. No list is stored: you just compute the 4 neighbours.</p>` },
      { title: 'Step to a neighbour', html: `<p>From cell <code>(r, c)</code>, add a small offset to move:</p><div class="eg">up    (r-1, c)    down  (r+1, c)
left  (r, c-1)    right (r, c+1)</div><p>Always check the new cell is <b>inside the grid</b> before you look at it.</p>` },
      { title: 'Flood fill = paint bucket', html: `<p>Start on a land cell, spread to every touching land cell, and mark them all visited. That whole blob is <b>one island</b>.</p><div class="eg">start (0,0) → (0,1) → (1,1)   island done</div><p>Diagonal cells do <b>not</b> count as touching.</p>` },
      { title: 'Count the islands', html: `<p>Scan every cell in order. Meet unvisited land? <b>New island</b>: add 1, then flood fill so you never count it again.</p><div class="eg">grid above: blob (0,0)(0,1)(1,1) = 1
lone cell (2,2) = 2     answer: 2</div>` },
      { title: 'Fewest moves in a maze', html: `<p>Every move costs 1, so use <b>BFS</b>: explore all cells 1 step away, then 2 steps, and so on.</p><p>Mark the start <b>S</b> and the goal <b>E</b>. The first time the search reaches E, that step count is the shortest. Walls (#) are simply cells you refuse to enter.</p>` },
      { title: 'Cost and a tip', html: `<p>Each cell is handled once, so steps ≈ rows × cols, written <b>O(rows × cols)</b>. A 100×100 grid is only ~10,000 steps.</p><p>Tip: "spread from many sources" means put <b>all</b> sources in the BFS queue first. Press Play on both visualizers.</p>` },
    ],

    lesson: [
      {
        h: 'A grid is a graph you never have to build',
        html: `<p>Many of the most common graph questions never mention the word "graph". They hand you a matrix of <code>0/1</code>, letters, or colours: "count the islands", "paint the region", "shortest way out of the maze". The key insight: <b>every cell is a vertex, and every cell is connected to the cells next to it</b>. Nothing needs to be built; the neighbours of <code>(r, c)</code> are computed on the fly. This is an <i>implicit graph</i>.</p>
        <p>With <b>4-directional</b> movement the neighbours are up, right, down, left. With <b>8-directional</b> movement (kings, "connected diagonally") add the four corners. The standard idiom is a direction table:</p>
        <pre>DIRS = [(-1, 0), (0, 1), (1, 0), (0, -1)]
for dr, dc in DIRS:
    nr, nc = r + dr, c + dc
    if 0 &lt;= nr &lt; R and 0 &lt;= nc &lt; C and grid[nr][nc] == LAND and not visited[nr][nc]:
        ...</pre>
        <p>The bounds check <b>must come first</b>, before touching <code>grid[nr][nc]</code>, or you read outside the array. A grid with <code>R</code> rows and <code>C</code> columns has <code>V = R·C</code> vertices and at most <code>2·R·C</code> undirected edges, so every traversal costs <code>O(R·C)</code>.</p>`,
      },
      {
        h: 'Flood fill and counting islands (DFS)',
        html: `<p><b>Flood fill</b> is the paint-bucket tool: starting at a cell, change every cell connected to it that has the same colour. It is exactly "visit everything reachable from here through same-colour neighbours". DFS or BFS both work; the only real subtlety is the visited marker. A neat trick is to recolour cells in place, which doubles as the visited mark, but <b>if the new colour equals the old colour you would loop forever</b>, so handle that case first (return immediately).</p>
        <p><b>Number of Islands</b>: an island is a maximal group of land cells connected 4-directionally. Scan the grid in row-major order; every time you reach a land cell that is not yet visited you have found a new island, so increment the counter and flood-fill from it to mark the whole island. This is the same "loop over all vertices, start a search at each unvisited one" template as counting connected components.</p>
        <p>Walk through <code>110 / 110 / 001</code>:</p>
        <table>
        <tr><th>Scan position</th><th>What happens</th><th>count</th></tr>
        <tr><td>(0,0) land, unvisited</td><td>new island 1: flood fill labels (0,0), (0,1), (1,0), (1,1)</td><td>1</td></tr>
        <tr><td>(0,1), (1,0), (1,1)</td><td>already visited: skipped</td><td>1</td></tr>
        <tr><td>(2,2) land, unvisited</td><td>new island 2: flood fill labels just (2,2) (its neighbours are water or the border)</td><td>2</td></tr>
        </table>
        <p>(2,2) touches (1,1) only diagonally, so with 4-directional adjacency it is a different island. With 8-directional adjacency the answer would be 1; always read the problem for which adjacency applies. The first visualizer tab runs this with an explicit stack, marking cells visited <i>when pushed</i> so none is pushed twice.</p>
        <p>The same skeleton answers many variants by changing what you compute inside the flood fill: <b>maximum area</b> (return the size of each island), <b>perimeter</b> (count land-to-water/border sides), <b>number of closed islands</b> or <b>surrounded regions</b> (flood from the border to find what is <i>not</i> enclosed), <b>distinct islands</b> (record the path shape), <b>Pacific/Atlantic flow</b> (flood from the oceans uphill: reverse the question).</p>`,
      },
      {
        h: 'Shortest paths in a grid (BFS)',
        html: `<p>When the question is "<b>minimum number of steps</b>" every move costs 1, which is an unweighted graph, which means <b>BFS</b>. Push the start cell with distance 0; dequeue a cell, push every open, unvisited neighbour with <code>dist + 1</code>; the first time the target is dequeued (or discovered) its distance is the answer. Store parents if you must print the route.</p>
        <p>The second tab runs BFS on a small maze with walls <code>#</code>. Notice how the wave spreads evenly in all open directions, fills dead ends, and then the path is read back through parent pointers. If the queue empties before reaching <code>E</code>, the answer is "unreachable" (typically <code>-1</code>).</p>
        <p><b>Multi-source BFS.</b> If many cells are starting points at once (all rotten oranges, all gates, all 0s in a 0/1 matrix), push <i>all</i> of them into the queue at distance 0 before starting. One BFS then gives every cell its distance to the nearest source, in <code>O(R·C)</code> total, instead of running a BFS per cell. For problems about "time until everything is infected" the answer is the largest distance (or the number of BFS levels).</p>
        <p><b>Weighted grids</b> (different terrain costs) need Dijkstra; <b>0/1 weights</b> need 0-1 BFS with a deque; <b>moves with keys, doors or at most k wall breaks</b> need the state to be <code>(r, c, extra)</code>: still BFS, just on a bigger implicit graph.</p>`,
      },
      {
        h: 'Edge cases, bugs and interview recognition',
        html: `<ul>
        <li><b>Row/column mix-ups.</b> <code>len(grid)</code> is the number of rows; <code>len(grid[0])</code> the number of columns. Bounds check <code>nr</code> against rows and <code>nc</code> against columns. The coordinates <code>(x, y)</code> in a problem statement are often (column, row).</li>
        <li><b>Empty grid</b> or <code>grid[0]</code> missing: check before reading <code>grid[0]</code>.</li>
        <li><b>Marking visited late.</b> If you mark a cell when you pop it, it can be pushed several times (still correct, but slower and, in BFS, sometimes wrong distances). Mark when you push.</li>
        <li><b>Recursion depth.</b> A 300×300 all-land grid makes recursive DFS 90,000 deep and crashes Python (and often Java). Use BFS or an explicit stack for big grids.</li>
        <li><b>Mutating the input.</b> Overwriting <code>'1'</code> with <code>'0'</code> avoids a visited array but destroys the input; fine if allowed, otherwise copy.</li>
        <li><b>Encoding cells.</b> Use <code>id = r * C + c</code> if you need a single integer per cell (for union-find or a set of ints).</li>
        <li><b>Characters vs ints.</b> LeetCode often gives the grid as characters <code>'0'</code> and <code>'1'</code>, so compare to the character, not to the integer 1.</li>
        </ul>
        <p><b>Triggers:</b> "number of islands/regions/rooms", "connected cells", "paint/flood", "enclosed", "minimum steps to reach", "nearest", "spreads every minute". Decide first: is it <i>counting/marking regions</i> (DFS or BFS, either is fine) or <i>fewest steps</i> (BFS)? Then write the direction loop and the four conditions (in bounds, right type, not visited) carefully; that is where almost all bugs live.</p>`,
      },
    ],
    takeaways: [
      'A grid is an implicit graph: vertex = cell, edges to the 4 (or 8) neighbours. Total cost is <code>O(R·C)</code>.',
      'Use a direction array and always check <b>bounds first</b>, then cell type, then visited.',
      'Counting regions: scan every cell, and on each unvisited land cell increment the counter and flood-fill (DFS or BFS).',
      'Fewest steps on a grid means BFS; many sources at once means multi-source BFS.',
      'Mark visited on push, not on pop; use iterative stacks for large grids to avoid recursion overflow.',
    ],

    pseudocode: [
      'procedure countIslands(grid)',
      '  count ← 0',
      '  for each cell (r, c) in row-major order',
      '    if grid[r][c] is land and not visited then',
      '      count ← count + 1',
      '      floodFill(r, c, count)',
      '  return count',
      'procedure floodFill(r, c, id)',
      '  S ← stack with (r, c);  mark (r, c) visited',
      '  while S is not empty',
      '    (r, c) ← S.pop();  label it with id',
      '    for each of the 4 directions (dr, dc)',
      '      nr, nc ← r + dr, c + dc',
      '      if in bounds and land and not visited then mark visited;  S.push((nr, nc))',
    ],

    code: {
      python: `
from collections import deque

DIRS = [(-1, 0), (0, 1), (1, 0), (0, -1)]

def num_islands(grid):
    """grid: list of strings/lists of '0'/'1'. Iterative DFS flood fill."""
    if not grid:
        return 0
    R, C = len(grid), len(grid[0])
    visited = [[False] * C for _ in range(R)]
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == '1' and not visited[r][c]:
                count += 1
                visited[r][c] = True
                stack = [(r, c)]
                while stack:
                    cr, cc = stack.pop()
                    for dr, dc in DIRS:
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == '1' and not visited[nr][nc]:
                            visited[nr][nc] = True      # mark on push
                            stack.append((nr, nc))
    return count

def maze_shortest(maze):
    """maze: list of strings with S, E, '.', '#'. Returns number of steps or -1."""
    R, C = len(maze), len(maze[0])
    for r in range(R):
        for c in range(C):
            if maze[r][c] == 'S':
                start = (r, c)
    dist = {start: 0}
    q = deque([start])
    while q:
        r, c = q.popleft()
        if maze[r][c] == 'E':
            return dist[(r, c)]
        for dr, dc in DIRS:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and maze[nr][nc] != '#' and (nr, nc) not in dist:
                dist[(nr, nc)] = dist[(r, c)] + 1
                q.append((nr, nc))
    return -1

assert num_islands(["110", "110", "001"]) == 2
assert num_islands(["101", "010", "101"]) == 5        # diagonals do not connect
assert num_islands([]) == 0
assert maze_shortest(["S.#E", "..#.", "...."]) == 7   # around the wall
assert maze_shortest(["S#E"]) == -1
print("ok")
`,
      java: `
import java.util.*;

public class GridGraphs {
    static final int[] DR = {-1, 0, 1, 0};
    static final int[] DC = {0, 1, 0, -1};

    static int numIslands(char[][] grid) {
        if (grid.length == 0) return 0;
        int R = grid.length, C = grid[0].length, count = 0;
        boolean[][] vis = new boolean[R][C];
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) {
                if (grid[r][c] != '1' || vis[r][c]) continue;
                count++;
                Deque<int[]> stack = new ArrayDeque<>();
                stack.push(new int[]{r, c});
                vis[r][c] = true;
                while (!stack.isEmpty()) {
                    int[] cur = stack.pop();
                    for (int k = 0; k < 4; k++) {
                        int nr = cur[0] + DR[k], nc = cur[1] + DC[k];
                        if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] == '1' && !vis[nr][nc]) {
                            vis[nr][nc] = true;           // mark on push
                            stack.push(new int[]{nr, nc});
                        }
                    }
                }
            }
        return count;
    }

    // BFS: fewest steps from (sr,sc) to (er,ec) avoiding '#', or -1
    static int shortest(char[][] maze, int sr, int sc, int er, int ec) {
        int R = maze.length, C = maze[0].length;
        int[][] dist = new int[R][C];
        for (int[] row : dist) Arrays.fill(row, -1);
        Deque<int[]> q = new ArrayDeque<>();
        dist[sr][sc] = 0;
        q.add(new int[]{sr, sc});
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            if (cur[0] == er && cur[1] == ec) return dist[er][ec];
            for (int k = 0; k < 4; k++) {
                int nr = cur[0] + DR[k], nc = cur[1] + DC[k];
                if (nr >= 0 && nr < R && nc >= 0 && nc < C && maze[nr][nc] != '#' && dist[nr][nc] == -1) {
                    dist[nr][nc] = dist[cur[0]][cur[1]] + 1;
                    q.add(new int[]{nr, nc});
                }
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        char[][] g = {"110".toCharArray(), "110".toCharArray(), "001".toCharArray()};
        System.out.println(numIslands(g));   // 2
        char[][] m = {"S.#E".toCharArray(), "..#.".toCharArray(), "....".toCharArray()};
        System.out.println(shortest(m, 0, 0, 0, 3));   // 7
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

const int DR[4] = {-1, 0, 1, 0};
const int DC[4] = {0, 1, 0, -1};

int numIslands(const vector<string>& grid) {
    if (grid.empty()) return 0;
    int R = grid.size(), C = grid[0].size(), count = 0;
    vector<vector<bool>> vis(R, vector<bool>(C, false));
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (grid[r][c] != '1' || vis[r][c]) continue;
            count++;
            vis[r][c] = true;
            stack<pair<int,int>> st;
            st.push({r, c});
            while (!st.empty()) {
                auto [cr, cc] = st.top(); st.pop();
                for (int k = 0; k < 4; k++) {
                    int nr = cr + DR[k], nc = cc + DC[k];
                    if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] == '1' && !vis[nr][nc]) {
                        vis[nr][nc] = true;               // mark on push
                        st.push({nr, nc});
                    }
                }
            }
        }
    return count;
}

// BFS: fewest steps from (sr,sc) to (er,ec) avoiding '#', or -1
int shortest(const vector<string>& maze, int sr, int sc, int er, int ec) {
    int R = maze.size(), C = maze[0].size();
    vector<vector<int>> dist(R, vector<int>(C, -1));
    queue<pair<int,int>> q;
    dist[sr][sc] = 0;
    q.push({sr, sc});
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();
        if (r == er && c == ec) return dist[r][c];
        for (int k = 0; k < 4; k++) {
            int nr = r + DR[k], nc = c + DC[k];
            if (nr >= 0 && nr < R && nc >= 0 && nc < C && maze[nr][nc] != '#' && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q.push({nr, nc});
            }
        }
    }
    return -1;
}

int main() {
    cout << numIslands({"110", "110", "001"}) << "\\n";            // 2
    cout << shortest({"S.#E", "..#.", "...."}, 0, 0, 0, 3) << "\\n";   // 7
}
`,
    },

    complexity: [
      { label: 'Flood fill / islands', time: 'O(R·C)', space: 'O(R·C)', note: 'each cell pushed once; visited array + stack' },
      { label: 'BFS shortest path', time: 'O(R·C)', space: 'O(R·C)', note: 'dist array + queue (up to a diagonal wave of cells)' },
      { label: '8 directions', time: 'O(8·R·C)', space: 'O(R·C)', note: 'same big-O, larger constant' },
    ],
    complexityNote: '<p>Here <code>V = R·C</code> and each cell has at most 4 neighbours, so <code>E ≤ 4V</code> and <code>O(V + E)</code> collapses to <code>O(R·C)</code>.</p>',

    viz: [
      {
        title: 'Count islands (flood fill)',
        legend: { dim: 'water', compare: 'new island found here', frontier: 'pushed, waiting', current: 'being processed', done: 'labelled with island number' },
        inputs: [{ name: 'grid', label: 'Grid rows, 1 = land, 0 = water (separate rows with /)', type: 'string', default: '11000/11000/00100/00011' }],
        presets: [
          { label: 'One big island', values: { grid: '111/111/111' } },
          { label: 'Diagonals are not connected', values: { grid: '1010/0101/1010' } },
          { label: 'Snake', values: { grid: '11111/00001/11111/10000/11111' } },
        ],
        random: () => ({ grid: randGrid(util.randInt(4, 5), util.randInt(5, 6), 0.45, '01') }),
        run: function* (input) { yield* islandsGen(input); },
      },
      {
        title: 'Shortest path in a maze (BFS)',
        legend: { dim: 'wall', frontier: 'in the queue, waiting', current: 'being processed', done: 'processed', visited: 'searched, not on the path', path: 'the shortest path' },
        inputs: [{ name: 'maze', label: 'Maze rows: S start, E end, . open, # wall (separate rows with /)', type: 'string', default: 'S..#..../.#.#.##./.#...#../.####.#./......#E' }],
        presets: [
          { label: 'Open field', values: { maze: 'S...../....../.....E' } },
          { label: 'Walled off', values: { maze: 'S.#.../..#.../..#..E' } },
          { label: 'Go around', values: { maze: 'S.#E/..#./....' } },
        ],
        random: () => {
          const R = util.randInt(4, 5), C = util.randInt(6, 7);
          const rows = randGrid(R, C, 0.25, '.#').split('/').map((r) => r.split(''));
          rows[0][0] = 'S'; rows[R - 1][C - 1] = 'E';
          return { maze: rows.map((r) => r.join('')).join('/') };
        },
        pseudocode: [
          'procedure mazeBFS(grid, S, E)',
          '  Q ← queue with S;  dist[S] ← 0',
          '  while Q is not empty',
          '    (r, c) ← Q.dequeue()',
          '    if (r, c) = E then return dist[E] and the parent path',
          '    for each of the 4 directions (dr, dc)',
          '      if (r+dr, c+dc) is in bounds, not a wall and not visited then',
          '        dist ← dist[r][c] + 1;  parent ← (r, c);  Q.enqueue',
          '  return -1        // E is unreachable',
        ],
        run: function* (input) { yield* mazeGen(input); },
      },
    ],

    quiz: [
      { q: 'How many islands (4-directional) are in the grid 110 / 110 / 001?', options: ['1', '2', '3', '4'], answer: 1, explain: 'The 2×2 block of ones is one island. The single 1 at (2,2) touches the block only diagonally, so it is a second island.' },
      { q: 'What is the time complexity of counting islands in an R×C grid with flood fill?', options: ['O(R + C)', 'O((R·C)²)', 'O(R·C)', 'O(R·C·log(R·C))'], answer: 2, explain: 'The row-major scan visits every cell once, and each land cell is pushed and processed once across all flood fills.' },
      { q: 'You need the minimum number of moves from the top-left to the bottom-right of a maze. Which algorithm?', options: ['DFS, because it explores one path fully', 'Binary search', 'Topological sort', 'BFS, because each move costs 1 and BFS reaches cells in order of distance'], answer: 3, explain: 'A maze with unit-cost moves is an unweighted graph, where BFS gives the shortest path. DFS would find a path but not necessarily the shortest.' },
      { q: 'Flood fill recolours every cell connected to (r,c) from colour old to colour new, recolouring in place as the visited mark. What input breaks it?', options: ['old equals new', 'new is 0', 'The grid is 1×1', 'The grid has no cycles'], answer: 0, explain: 'If old equals new, a recoloured cell still looks "unvisited" (it still has the old colour), so the search bounces back and forth forever. Return early when they are equal.' },
      { q: 'Where should the bounds check go in the neighbour loop?', options: ['After reading grid[nr][nc]', 'Only for the first row', 'Before reading grid[nr][nc]', 'It is unnecessary in Python'], answer: 2, explain: 'Reading first indexes out of range (an exception in Java, undefined behaviour in C++; in Python a negative index silently wraps to the other side, which is an even sneakier bug).' },
      { q: 'Which makes the problem "distance of every cell to its nearest 0" solvable in O(R·C) with a single traversal?', options: ['Multi-source BFS starting with all 0 cells in the queue', 'Run a BFS from each cell', 'Sort the cells by value', 'Recursive DFS from the top-left'], answer: 0, explain: 'Pushing all sources at distance 0 simultaneously makes the BFS wave start everywhere at once, so every cell is first reached from its nearest source.' },
      { q: 'A 500×500 all-land grid is flood-filled with recursive DFS in Python. What is the likely outcome?', options: ['Works fine, O(R·C) time', 'RecursionError: depth up to 250,000', 'Wrong island count', 'It returns 0'], answer: 1, explain: 'The recursion can go as deep as the number of cells in a snake-like path. Use an explicit stack or BFS for large grids.' },
      { q: 'With 8-directional adjacency, how many islands are in 1010 / 0101 / 1010?', options: ['1', '2', '6', '12'], answer: 0, explain: 'Every 1 touches another 1 diagonally, forming one connected chain, so there is one island. With only 4 directions there would be 6 single-cell islands.' },
    ],

    problems: [
      { title: 'Flood Fill', url: 'https://leetcode.com/problems/flood-fill/', difficulty: 'Easy', note: 'Remember the old colour equals new colour case.' },
      { title: 'Island Perimeter', url: 'https://leetcode.com/problems/island-perimeter/', difficulty: 'Easy', note: 'Count land-to-water or land-to-border sides; no search needed.' },
      { title: 'Number of Islands', url: 'https://leetcode.com/problems/number-of-islands/', difficulty: 'Medium', note: 'The template problem: scan plus flood fill.' },
      { title: 'Max Area of Island', url: 'https://leetcode.com/problems/max-area-of-island/', difficulty: 'Medium', note: 'Return the size of each flood fill and keep the maximum.' },
      { title: 'Rotting Oranges', url: 'https://leetcode.com/problems/rotting-oranges/', difficulty: 'Medium', note: 'Multi-source BFS; answer is the number of levels.' },
      { title: 'Surrounded Regions', url: 'https://leetcode.com/problems/surrounded-regions/', difficulty: 'Medium', note: 'Flood from the border to mark cells that are NOT surrounded.' },
      { title: 'Pacific Atlantic Water Flow', url: 'https://leetcode.com/problems/pacific-atlantic-water-flow/', difficulty: 'Medium', note: 'Search backwards (uphill) from each ocean and intersect.' },
      { title: 'Shortest Path in Binary Matrix', url: 'https://leetcode.com/problems/shortest-path-in-binary-matrix/', difficulty: 'Medium', note: 'BFS with 8 directions.' },
    ],
  });

  // =====================================================================
  // 5. Topological Sort
  // =====================================================================
  // Random DAG on n letters: a random permutation fixes the hidden order; edges only go forward in it.
  function randDag(n, extra) {
    const perm = util.shuffle(LET.slice(0, n).split(''));
    const has = new Set(), out = [];
    const add = (i, j) => { const k = i + '>' + j; if (has.has(k)) return false; has.add(k); out.push(perm[i] + '>' + perm[j]); return true; };
    for (let j = 1; j < n; j++) add(util.randInt(0, j - 1), j);
    for (let t = 0; t < 40 && extra > 0; t++) { const i = util.randInt(0, n - 2), j = util.randInt(i + 1, n - 1); if (add(i, j)) extra--; }
    return util.shuffle(out).join(', ');
  }

  function* kahnGen({ edges }) {
    const g = buildGraph(edges, true);
    const indeg = {};
    g.ids.forEach((v) => (indeg[v] = 0));
    g.ids.forEach((u) => g.adj[u].forEach((v) => indeg[v]++));
    const q = [], order = [], ns = {}, es = {};
    const views = () => [
      gv(g, { ns, es, notes: Object.fromEntries(g.ids.map((v) => [v, 'in=' + indeg[v]])), label: 'Graph (in = remaining incoming edges)' }),
      { kind: 'queue', label: 'Queue of ready vertices (in-degree 0)', items: q.slice() },
      { kind: 'kv', label: 'In-degree table', keyLabel: 'node', valueLabel: 'in-degree', data: Object.fromEntries(g.ids.map((v) => [v, indeg[v]])), states: Object.fromEntries(g.ids.filter((v) => indeg[v] === 0 && !order.includes(v)).map((v) => [v, 'frontier'])) },
      { kind: 'array', label: 'Topological order so far', items: order.slice(), showIndex: false },
    ];
    yield { line: 2, msg: `Count the arrows pointing into each vertex. Zero arrows in = nothing to wait for = can go first.`, vars: Object.assign({}, indeg), views: views() };
    g.ids.forEach((v) => { if (indeg[v] === 0) { q.push(v); ns[v] = 'frontier'; } });
    if (!q.length) {
      g.ids.forEach((v) => (ns[v] = 'error'));
      yield { line: [3, 10], msg: `<b>Nobody can go first</b>: everyone waits on someone else. That means a cycle, so no valid order.`, vars: { sorted: 0, V: g.ids.length }, views: views() };
      return;
    }
    yield { line: [3, 4], msg: `Queue every vertex with 0 arrows in: <b>${q.join(', ')}</b>.`, vars: { queue: q.join(' ') }, views: views() };
    while (q.length) {
      const u = q.shift();
      order.push(u); ns[u] = 'current';
      yield { line: [5, 6], msg: `Take <b>${u}</b> and place it next: everything it needs is already placed.`, vars: { u, order: order.join(' ') }, views: views() };
      for (const v of g.adj[u]) {
        indeg[v]--; es[u + '-' + v] = 'path';
        let more = '';
        if (indeg[v] === 0) { q.push(v); ns[v] = 'frontier'; more = ` Nothing left to wait for: <b>${v}</b> joins the queue.`; }
        yield { line: [7, 8, 9], msg: `Remove arrow ${u}→${v}: ${v} now waits on ${indeg[v]}.${more}`, vars: { u, v, 'indeg[v]': indeg[v] }, views: views() };
      }
      ns[u] = 'done';
    }
    if (order.length < g.ids.length) {
      const stuck = g.ids.filter((v) => !order.includes(v));
      stuck.forEach((v) => (ns[v] = 'error'));
      yield { line: 10, msg: `Queue empty but only ${order.length} of ${g.ids.length} placed. <b>${stuck.join(', ')}</b> wait on each other: a <b>cycle</b>, so no valid order.`, vars: { placed: order.length, V: g.ids.length }, views: views() };
    } else {
      yield { line: 11, msg: `All ${order.length} placed: <b>${order.join(' → ')}</b>. Every arrow points left to right.`, vars: { order: order.join(' ') }, views: views() };
    }
  }

  function* topoDfsGen({ edges }) {
    const g = buildGraph(edges, true);
    const color = {}, ns = {}, es = {}, stack = [], fin = [];
    g.ids.forEach((v) => (color[v] = 'white'));
    const views = () => [
      gv(g, { ns, es, label: 'Graph (plain = white/unseen, cyan = gray/on the current path, green = black/finished, red = cycle)' }),
      { kind: 'stack', label: 'Call stack (top = right)', items: stack.slice() },
      { kind: 'array', label: 'Finish order (appended when a vertex is done)', items: fin.slice(), showIndex: false },
      { kind: 'array', label: 'Reverse of finish order = topological order', items: fin.slice().reverse(), showIndex: false },
    ];
    function* visit(u) {
      color[u] = 'gray'; ns[u] = 'current'; stack.push(u);
      yield { line: 6, msg: `Enter <b>${u}</b>: mark it gray (on our current path).`, vars: { u }, views: views() };
      for (const v of g.adj[u]) {
        if (color[v] === 'gray') {
          es[u + '-' + v] = 'error';
          const i = stack.indexOf(v);
          stack.slice(i).forEach((x) => (ns[x] = 'error'));
          yield { line: [7, 8], msg: `${u}→${v} points back to <b>${v}</b>, which is on our path: cycle <b>${stack.slice(i).concat(v).join(' → ')}</b>. No valid order.`, vars: { u, v }, views: views() };
          return true;
        }
        if (color[v] === 'white') {
          es[u + '-' + v] = 'path'; ns[u] = 'frontier';
          yield { line: [7, 9], msg: `${u}→${v}: ${v} is new, so go deeper into it first.`, vars: { u, v }, views: views() };
          const bad = yield* visit(v);
          if (bad) return true;
          ns[u] = 'current';
        } else {
          es[u + '-' + v] = 'dim';
          yield { line: 7, msg: `${u}→${v}: ${v} is already finished, nothing to do.`, vars: { u, v }, views: views() };
        }
      }
      color[u] = 'black'; ns[u] = 'done'; stack.pop(); fin.push(u);
      yield { line: 10, msg: `${u} is finished (black). Write it on the finish list. After reversing, ${u} comes before everything it leads to.`, vars: { u, finish: fin.join(' ') }, views: views() };
      return false;
    }
    yield { line: 2, msg: `Start a search from every unseen vertex so no part is missed.`, vars: {}, views: views() };
    for (const s of g.ids) {
      if (color[s] === 'white') {
        const bad = yield* visit(s);
        if (bad) { yield { line: 3, msg: `Cycle found, so this input has no topological order.`, vars: { cycle: true }, views: views() }; return; }
      }
    }
    const ord = fin.slice().reverse();
    yield { line: 4, msg: `Reverse the finish list: <b>${ord.join(' → ')}</b>. Every arrow now points forward.`, vars: { order: ord.join(' ') }, views: views() };
  }

  DSA.topic({
    id: 'topological-sort',
    title: 'Topological Sort',
    level: 'intermediate',
    minutes: 50,
    summary: 'Order the vertices of a DAG so that every edge goes from earlier to later, using Kahn\'s in-degree queue or reverse DFS finish order.',
    tags: ['graph', 'DAG', 'topological sort', 'Kahn', 'dependencies', 'BFS', 'DFS'],
    prereqs: ['bfs', 'dfs'],

    glance: {
      idea: 'Line up the vertices of a <b>directed</b> graph so <b>every arrow points forward</b>. Possible only when there is <b>no cycle</b>. Kahn: repeatedly take a vertex with no unmet prerequisite. Cost O(V+E).',
      analogy: 'getting dressed: socks before shoes, shirt before jacket. Any order that respects every rule works.',
      steps: [
        'Count <code>indeg[v]</code> (incoming edges) for every vertex.',
        'Put every vertex with <code>indeg = 0</code> in a queue.',
        'Pop <code>u</code>, append it to <code>order</code>.',
        'For each edge <code>u → v</code>: <code>indeg[v] -= 1</code>; if it hits 0, enqueue <code>v</code>.',
        'If <code>len(order) &lt; V</code>, there is a cycle: no valid order.',
        'DFS alternative: append each vertex when it <b>finishes</b>, then reverse the list.',
      ],
      when: [
        '"<b>Prerequisites</b> / dependencies / build order / schedule tasks."',
        '"Can all courses be finished?" is the same as "is there a directed cycle?".',
        'DP over a DAG (longest path, counting paths): process vertices in topological order.',
      ],
      gotchas: [
        'Edge direction: "b before a" is the edge <code>b → a</code>, so <code>indeg[a]</code> grows.',
        'The order is usually <b>not unique</b>. For the smallest label first use a min-heap.',
        'Fewer than V vertices output means a cycle, not a bug.',
        'DFS version: start from <b>every</b> unvisited vertex, not just one.',
      ],
    },
    story: [
      { title: 'Tasks with rules', html: `<p class="big">Some things must come before others.</p><div class="eg">socks → shoes
shirt → jacket
shirt → tie</div><p>Each arrow means "this first, then that". We want one line-up that obeys every arrow.</p>` },
      { title: 'What a valid order looks like', html: `<div class="eg">shirt, socks, tie, shoes, jacket   ✓
shoes, socks, ...                  ✗ (shoes before socks)</div><p>That line-up is a <b>topological order</b>: every arrow points left to right. Many valid orders can exist.</p>` },
      { title: 'Idea: start with the free ones', html: `<p>Who can go first? Anything with <b>no arrows pointing into it</b>. Count a vertex's incoming arrows: its <dfn title="number of incoming edges">in-degree</dfn>.</p><div class="eg">shirt: 0   socks: 0   tie: 1   shoes: 1   jacket: 1</div><p>Zeros are free to go.</p>` },
      { title: 'Peel them off', html: `<div class="eg">take shirt → tie 1→0, jacket 1→0  (now free)
take socks → shoes 1→0
take tie, jacket, shoes</div><p>Taking a vertex removes its outgoing arrows. New zeros join the queue. This is <b>Kahn's algorithm</b>.</p>` },
      { title: 'When it gets stuck', html: `<p>If A needs B, B needs C, and C needs A, nobody ever reaches 0.</p><div class="eg">A → B → C → A   all in-degree 1: stuck</div><p>Placed fewer vertices than the graph has? There is a <b>cycle</b>, so no valid order exists.</p>` },
      { title: 'Cost and the DFS twin', html: `<p>Each vertex and arrow is touched once, so the work grows with vertices plus edges: <b>O(V + E)</b>.</p><p>Second method: run DFS, write each vertex down when it <b>finishes</b>, then reverse the list. Press Play on both tabs.</p>` },
    ],

    lesson: [
      {
        h: 'The problem: respect the dependencies',
        html: `<p>You must take courses, and some have prerequisites. Or you must build software modules where one needs another compiled first. Or get dressed: socks before shoes. In each case there is a set of tasks and a set of <b>"A must come before B"</b> constraints. A <b>topological sort</b> is a list of all tasks in which every constraint is satisfied: for every directed edge <code>u → v</code>, <code>u</code> appears before <code>v</code>.</p>
        <p>Two facts frame everything:</p>
        <ul>
        <li>A topological order exists <b>if and only if the graph is a DAG</b> (directed acyclic graph). If there is a cycle <code>A → B → C → A</code>, each of the three must come before the others: impossible. So a topological-sort algorithm is also a <b>cycle detector</b> for directed graphs.</li>
        <li>The order is usually <b>not unique</b>. For <code>A → C</code>, <code>B → C</code> both <code>A B C</code> and <code>B A C</code> are valid. Problems that need a specific one say so ("lexicographically smallest", which you get by using a min-heap instead of a plain queue in Kahn's algorithm).</li>
        </ul>
        <p>There are two standard algorithms, both <code>O(V + E)</code>. We will run both in the visualizer on the same graph.</p>`,
      },
      {
        h: "Kahn's algorithm (peel off sources)",
        html: `<p><b>Idea:</b> a vertex with <b>in-degree 0</b> has no unmet prerequisite, so it is safe to place now. Place it, then pretend to delete it: every edge leaving it no longer constrains its target, so decrement the target's in-degree. Any vertex that drops to 0 is now ready. Repeat.</p>
        <p>Implementation: compute <code>indeg[]</code>; put all zero-in-degree vertices in a queue; while the queue is not empty, pop <code>u</code>, append it to the order, and for each edge <code>u → v</code> decrement <code>indeg[v]</code> and enqueue <code>v</code> when it hits 0.</p>
        <p>Trace on <code>A→B, A→C, B→D, B→E, C→E, D→F, E→F, E→G</code>:</p>
        <table>
        <tr><th>Step</th><th>Pop</th><th>In-degree updates</th><th>Queue after</th><th>Order</th></tr>
        <tr><td>init</td><td>-</td><td>in: A0 B1 C1 D1 E2 F2 G1</td><td>[A]</td><td></td></tr>
        <tr><td>1</td><td>A</td><td>B→0, C→0</td><td>[B, C]</td><td>A</td></tr>
        <tr><td>2</td><td>B</td><td>D→0, E→1</td><td>[C, D]</td><td>A B</td></tr>
        <tr><td>3</td><td>C</td><td>E→0</td><td>[D, E]</td><td>A B C</td></tr>
        <tr><td>4</td><td>D</td><td>F→1</td><td>[E]</td><td>A B C D</td></tr>
        <tr><td>5</td><td>E</td><td>F→0, G→0</td><td>[F, G]</td><td>A B C D E</td></tr>
        <tr><td>6, 7</td><td>F, G</td><td>-</td><td>[]</td><td>A B C D E F G</td></tr>
        </table>
        <p><b>Cycle detection for free:</b> if the queue empties while fewer than <code>V</code> vertices were output, the leftover vertices all have in-degree at least 1 from each other, so they contain a cycle. The code's last check is <code>len(order) == V</code>.</p>
        <p><b>Why it is correct:</b> every finite DAG has at least one vertex with in-degree 0 (otherwise walk backwards along incoming edges forever and, with finitely many vertices, you would repeat one: a cycle). Removing it leaves a smaller DAG, so induction applies. A vertex is output only after all its predecessors were, since its in-degree reached 0 only by deleting each of them.</p>
        <p>Bonus: processing Kahn's algorithm <i>level by level</i> (all current queue entries at once) gives the minimum number of "rounds" if independent tasks run in parallel (Parallel Courses).</p>`,
      },
      {
        h: 'DFS-based topological sort (reverse postorder)',
        html: `<p><b>Idea:</b> run DFS over the whole graph. When a vertex <b>finishes</b> (all its outgoing edges explored) append it to a list. The <b>reverse</b> of that list is a topological order.</p>
        <p><b>Why:</b> take any edge <code>u → v</code> in a DAG. Either DFS explores <code>v</code> while <code>u</code> is still open, so <code>v</code> finishes first; or <code>v</code> was already finished before <code>u</code> started. In both cases <code>v</code> finishes <b>before</b> <code>u</code>. So in finish order <code>v</code> is earlier than <code>u</code>, and in the reversed list <code>u</code> is before <code>v</code>. (If <code>v</code> were still on the stack when we reach it from <code>u</code>, then <code>v</code> reaches <code>u</code> and <code>u → v</code> closes a cycle; that is the gray-vertex test.)</p>
        <p>You need three colours (or a visited set plus an "on current path" set): <b>white</b> = unseen, <b>gray</b> = in progress (on the recursion stack), <b>black</b> = finished. An edge into a gray vertex is a back edge, i.e. a cycle; an edge into a black vertex is harmless.</p>
        <p>Both algorithms give valid, but possibly different, orders. DFS needs recursion (use an explicit stack on huge inputs); Kahn needs only a queue and is often preferred in interviews because the cycle check is just a count.</p>`,
      },
      {
        h: 'Applications and interview recognition',
        html: `<ul>
        <li><b>Course Schedule I / II:</b> "can you finish all courses?" = is the prerequisite graph acyclic; "give an order" = print the topological order. Edge direction: if the pair is <code>[a, b]</code> meaning "take b before a", the edge is <code>b → a</code>.</li>
        <li><b>Build systems and dependency resolvers</b> (make, npm, package managers), spreadsheet cell evaluation order, instruction scheduling.</li>
        <li><b>Alien Dictionary:</b> compare adjacent words to derive "letter x before letter y" edges, then topologically sort the letters.</li>
        <li><b>DP on a DAG:</b> longest/shortest path in a DAG, number of paths, project scheduling (critical path): process vertices in topological order and relax out-edges once. This beats Dijkstra/Bellman-Ford on DAGs and works with negative weights.</li>
        <li><b>Parallel scheduling:</b> level-by-level Kahn gives the minimum number of rounds.</li>
        </ul>
        <div class="callout warn"><b>Common bugs:</b> reversing the edge direction; forgetting vertices that appear in no edge (they have in-degree 0 and must still be output: initialise <code>indeg</code> for all <code>n</code> vertices); using a visited set only (no "on path" state) in DFS and so missing cycles; concluding "no cycle" after a single DFS from one vertex in a disconnected graph.</div>
        <p><b>Triggers:</b> "prerequisites", "dependencies", "order of tasks", "build order", "is it possible to finish", "ordering with constraints", "derive order from comparisons". If it says "directed" and "order", think topological sort first.</p>`,
      },
    ],
    takeaways: [
      'A topological order exists iff the directed graph is acyclic. Every edge u→v must have u before v. The order is generally not unique.',
      "<b>Kahn:</b> repeatedly take an in-degree-0 vertex, output it, and decrement its neighbours; if fewer than V vertices come out, there is a cycle.",
      '<b>DFS:</b> append each vertex when it finishes; the reversed finish order is a topological order; an edge into a gray vertex means a cycle.',
      'Both run in <code>O(V + E)</code> time and <code>O(V)</code> extra space.',
      'Vertices with no edges still belong in the answer. Initialise in-degrees for all V vertices.',
    ],

    pseudocode: [
      'procedure kahn(G)',
      '  compute indeg[v] for every vertex v',
      '  Q ← queue of all vertices with indeg = 0',
      '  order ← []',
      '  while Q is not empty',
      '    u ← Q.dequeue();  order.append(u)',
      '    for each edge u → v',
      '      indeg[v] ← indeg[v] - 1',
      '      if indeg[v] = 0 then Q.enqueue(v)',
      '  if |order| < V then report "cycle: no topological order"',
      '  return order',
    ],

    code: {
      python: `
from collections import deque

def topo_kahn(n, edges):
    """Vertices 0..n-1, edges (u, v) meaning u must come before v. Returns order or None if cyclic."""
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque(v for v in range(n) if indeg[v] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else None      # fewer than n -> cycle

def topo_dfs(n, edges):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
    WHITE, GRAY, BLACK = 0, 1, 2
    color = [WHITE] * n
    finish = []

    def visit(u):
        color[u] = GRAY
        for v in adj[u]:
            if color[v] == GRAY:
                return False                        # back edge: cycle
            if color[v] == WHITE and not visit(v):
                return False
        color[u] = BLACK
        finish.append(u)
        return True

    for s in range(n):
        if color[s] == WHITE and not visit(s):
            return None
    return finish[::-1]

def is_valid(order, edges):
    pos = {v: i for i, v in enumerate(order)}
    return all(pos[u] < pos[v] for u, v in edges)

edges = [(0, 1), (0, 2), (1, 3), (1, 4), (2, 4), (3, 5), (4, 5), (4, 6)]
a, b = topo_kahn(7, edges), topo_dfs(7, edges)
print(a, b)                       # [0, 1, 2, 3, 4, 5, 6] and another valid order
assert is_valid(a, edges) and is_valid(b, edges)
cyc = [(0, 1), (1, 2), (2, 0)]
assert topo_kahn(3, cyc) is None and topo_dfs(3, cyc) is None
`,
      java: `
import java.util.*;

public class TopoSort {
    // Returns an order, or an empty list if the graph has a cycle.
    static List<Integer> kahn(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        int[] indeg = new int[n];
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); indeg[e[1]]++; }
        Deque<Integer> q = new ArrayDeque<>();
        for (int v = 0; v < n; v++) if (indeg[v] == 0) q.add(v);
        List<Integer> order = new ArrayList<>();
        while (!q.isEmpty()) {
            int u = q.poll();
            order.add(u);
            for (int v : adj.get(u))
                if (--indeg[v] == 0) q.add(v);
        }
        return order.size() == n ? order : new ArrayList<>();
    }

    // DFS version: colors 0 = white, 1 = gray, 2 = black
    static boolean visit(int u, List<List<Integer>> adj, int[] color, Deque<Integer> finish) {
        color[u] = 1;
        for (int v : adj.get(u)) {
            if (color[v] == 1) return false;                   // back edge
            if (color[v] == 0 && !visit(v, adj, color, finish)) return false;
        }
        color[u] = 2;
        finish.push(u);        // pushing on a stack = building the reversed finish order
        return true;
    }

    static List<Integer> dfsOrder(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) adj.get(e[0]).add(e[1]);
        int[] color = new int[n];
        Deque<Integer> finish = new ArrayDeque<>();
        for (int s = 0; s < n; s++)
            if (color[s] == 0 && !visit(s, adj, color, finish)) return new ArrayList<>();
        return new ArrayList<>(finish);
    }

    public static void main(String[] args) {
        int[][] edges = {{0,1},{0,2},{1,3},{1,4},{2,4},{3,5},{4,5},{4,6}};
        System.out.println(kahn(7, edges));        // [0, 1, 2, 3, 4, 5, 6]
        System.out.println(dfsOrder(7, edges));    // another valid order
        System.out.println(kahn(3, new int[][]{{0,1},{1,2},{2,0}}));   // [] -> cycle
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// Returns an order, or an empty vector if the graph has a cycle.
vector<int> kahn(int n, const vector<pair<int,int>>& edges) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0);
    for (auto [u, v] : edges) { adj[u].push_back(v); indeg[v]++; }
    queue<int> q;
    for (int v = 0; v < n; v++) if (indeg[v] == 0) q.push(v);
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indeg[v] == 0) q.push(v);
    }
    if ((int)order.size() != n) return {};          // cycle
    return order;
}

// DFS version: color 0 = white, 1 = gray, 2 = black
bool visit(int u, const vector<vector<int>>& adj, vector<int>& color, vector<int>& finish) {
    color[u] = 1;
    for (int v : adj[u]) {
        if (color[v] == 1) return false;            // back edge
        if (color[v] == 0 && !visit(v, adj, color, finish)) return false;
    }
    color[u] = 2;
    finish.push_back(u);
    return true;
}

vector<int> dfsOrder(int n, const vector<pair<int,int>>& edges) {
    vector<vector<int>> adj(n);
    for (auto [u, v] : edges) adj[u].push_back(v);
    vector<int> color(n, 0), finish;
    for (int s = 0; s < n; s++)
        if (color[s] == 0 && !visit(s, adj, color, finish)) return {};
    reverse(finish.begin(), finish.end());
    return finish;
}

int main() {
    vector<pair<int,int>> edges = {{0,1},{0,2},{1,3},{1,4},{2,4},{3,5},{4,5},{4,6}};
    for (int x : kahn(7, edges)) cout << x << " ";          // 0 1 2 3 4 5 6
    cout << "\\n";
    for (int x : dfsOrder(7, edges)) cout << x << " ";      // another valid order
    cout << "\\n" << kahn(3, {{0,1},{1,2},{2,0}}).size() << "\\n";   // 0 -> cycle
}
`,
    },

    complexity: [
      { label: "Kahn's algorithm", time: 'O(V + E)', space: 'O(V)', note: 'in-degree array + queue' },
      { label: 'DFS (reverse postorder)', time: 'O(V + E)', space: 'O(V)', note: 'colour array + recursion stack' },
      { label: 'Lexicographically smallest', time: 'O((V + E) log V)', space: 'O(V)', note: 'Kahn with a min-heap instead of a queue' },
    ],
    complexityNote: '<p>Both algorithms touch every vertex once and every edge once. Output size is <code>V</code>, so no algorithm can beat <code>O(V + E)</code> (you must at least read the input).</p>',

    viz: [
      {
        title: "Kahn's algorithm",
        legend: { frontier: 'ready: in-degree 0', current: 'being placed now', done: 'placed in the order', path: 'edge just removed', error: 'stuck in a cycle' },
        inputs: [{ name: 'edges', label: 'Directed edges (A>B means A before B)', type: 'edges', default: 'A>B, A>C, B>D, B>E, C>E, D>F, E>F, E>G' }],
        presets: [
          { label: 'Chain + branch', values: { edges: 'A>B, B>D, A>C, C>E, D>F, E>F' } },
          { label: 'Has a cycle', values: { edges: 'A>B, B>D, D>E, E>B, A>C, C>F' } },
          { label: 'Disconnected', values: { edges: 'A>B, B>D, C>E, F>G' } },
        ],
        random: () => ({ edges: randDag(util.randInt(6, 8), util.randInt(1, 4)) }),
        run: function* (input) { yield* kahnGen(input); },
      },
      {
        title: 'DFS finish order',
        legend: { current: 'on the current path (gray)', frontier: 'paused, exploring deeper', done: 'finished (black)', path: 'edge we walked down', dim: 'edge to a finished vertex', error: 'cycle found' },
        inputs: [{ name: 'edges', label: 'Directed edges (A>B means A before B)', type: 'edges', default: 'A>B, A>C, B>D, B>E, C>E, D>F, E>F, E>G' }],
        presets: [
          { label: 'Chain + branch', values: { edges: 'A>B, B>D, A>C, C>E, D>F, E>F' } },
          { label: 'Has a cycle', values: { edges: 'A>B, B>D, D>E, E>B, A>C, C>F' } },
        ],
        random: () => ({ edges: randDag(util.randInt(6, 8), util.randInt(1, 4)) }),
        pseudocode: [
          'procedure topoDFS(G)',
          '  for each vertex s: if color[s] = WHITE then visit(s)     // covers all components',
          '  if a cycle was found then report "no topological order"',
          '  return reverse(finishOrder)',
          'procedure visit(u)',
          '  color[u] ← GRAY                       // u is on the current path',
          '  for each edge u → v',
          '    if color[v] = GRAY then cycle found, stop',
          '    if color[v] = WHITE then visit(v)',
          '  color[u] ← BLACK;  finishOrder.append(u)',
        ],
        run: function* (input) { yield* topoDfsGen(input); },
      },
    ],

    quiz: [
      { q: 'A topological order of a directed graph exists if and only if…', options: ['the graph is connected', 'the graph has no directed cycle', 'every vertex has in-degree at least 1', 'the graph is a tree'], answer: 1, explain: 'A cycle forces each vertex on it to precede itself, which is impossible. Conversely every DAG has a source, so the order can be built.' },
      { q: 'Edges: A→B, A→C, B→D, C→D. Which is NOT a valid topological order?', options: ['A B C D', 'A C B D', 'A B D C', 'All are valid'], answer: 2, explain: 'In "A B D C" the edge C→D is violated (D comes before C). The first two are both valid, which shows the order is not unique.' },
      { q: 'Kahn\'s algorithm finishes with the queue empty but only 5 of 7 vertices output. What does this mean?', options: ['The graph contains a cycle', 'A bug in the implementation', 'Two vertices are isolated', 'The graph is disconnected'], answer: 0, explain: 'The 2 vertices left never reached in-degree 0 because each waits for another leftover vertex: they lie on or behind a cycle. Isolated vertices would have in-degree 0 and be output.' },
      { q: 'In DFS-based topological sort, which sequence is a valid answer?', options: ['The vertices in order of discovery', 'The vertices in order of finish time', 'The vertices sorted by out-degree', 'The vertices in reverse order of finish time'], answer: 3, explain: 'For an edge u→v in a DAG, v finishes before u, so listing in decreasing finish time puts u before v.' },
      { q: 'During DFS you traverse an edge into a vertex that is currently gray. What does that show?', options: ['A cross edge, which is harmless', 'The vertex is a root', 'A back edge, i.e. a directed cycle', 'You may skip it because it is visited'], answer: 2, explain: 'Gray means the vertex is still on the recursion stack, so it reaches the current vertex; the new edge closes a cycle. Black (finished) vertices are the harmless ones.' },
      { q: 'What is the complexity of topological sorting with adjacency lists?', options: ['O(V + E)', 'O(V)', 'O(V²)', 'O(V log V)'], answer: 0, explain: 'Each vertex is output once and each edge is examined once (decrement in-degree, or one DFS step).' },
      { q: 'Course Schedule gives prerequisites [a, b], meaning you must take b before a. Which edge should you add?', options: ['a → b', 'b → a', 'Both directions', 'No edge, use a set'], answer: 1, explain: 'An edge u→v means u before v. b is taken before a, so the edge is b→a, and a gets in-degree +1.' },
      { q: 'Which change makes Kahn\'s algorithm output the lexicographically smallest valid order?', options: ['Use a stack instead of a queue', 'Run it twice', 'Sort the edge list first', 'Use a min-heap (priority queue) instead of a queue'], answer: 3, explain: 'Among all currently ready vertices, always output the smallest label: that is exactly what a min-heap provides. Cost rises to O((V+E) log V).' },
    ],

    problems: [
      { title: 'Course Schedule', url: 'https://leetcode.com/problems/course-schedule/', difficulty: 'Medium', note: 'Is the prerequisite graph acyclic? Kahn count or DFS colours.' },
      { title: 'Course Schedule II', url: 'https://leetcode.com/problems/course-schedule-ii/', difficulty: 'Medium', note: 'Return the actual order; empty list if cyclic.' },
      { title: 'Find Eventual Safe States', url: 'https://leetcode.com/problems/find-eventual-safe-states/', difficulty: 'Medium', note: 'Kahn on the reversed graph, or DFS colours.' },
      { title: 'Course Schedule IV', url: 'https://leetcode.com/problems/course-schedule-iv/', difficulty: 'Medium', note: 'Reachability queries on a DAG.' },
      { title: 'Parallel Courses III', url: 'https://leetcode.com/problems/parallel-courses-iii/', difficulty: 'Hard', note: 'Longest path in a DAG: DP in topological order.' },
      { title: 'Sort Items by Groups Respecting Dependencies', url: 'https://leetcode.com/problems/sort-items-by-groups-respecting-dependencies/', difficulty: 'Hard', note: 'Two-level topological sort (groups, then items).' },
      { title: 'Alien Dictionary', url: 'https://leetcode.com/problems/alien-dictionary/', difficulty: 'Hard', note: 'LeetCode Premium (also on GeeksforGeeks). Derive letter-order edges from adjacent words; watch the prefix trap.' },
    ],
  });

  // =====================================================================
  // 6. Cycle Detection & Bipartite Check
  // =====================================================================
  function* cycDirGen({ edges }) {
    const g = buildGraph(edges, true);
    const color = {}, ns = {}, es = {}, stack = [];
    g.ids.forEach((v) => (color[v] = 'white'));
    const views = () => [
      gv(g, { ns, es, label: 'Directed graph (plain = white/unseen, cyan = gray/on the current path, green = black/finished, red = cycle)' }),
      { kind: 'stack', label: 'Current DFS path (top = right)', items: stack.slice() },
      { kind: 'kv', label: 'Colours', keyLabel: 'node', valueLabel: 'colour', data: Object.assign({}, color), states: Object.fromEntries(g.ids.filter((v) => color[v] === 'gray').map((v) => [v, 'frontier']).concat(g.ids.filter((v) => color[v] === 'black').map((v) => [v, 'done']))) },
    ];
    function* dfs(u) {
      color[u] = 'gray'; ns[u] = 'current'; stack.push(u);
      yield { line: 6, msg: `Enter <b>${u}</b>: mark it GRAY (on our current path).`, vars: { u }, views: views() };
      for (const v of g.adj[u]) {
        if (color[v] === 'gray') {
          es[u + '-' + v] = 'error';
          const i = stack.indexOf(v);
          const cyc = stack.slice(i);
          cyc.forEach((x) => (ns[x] = 'error'));
          yield { line: [7, 8], msg: `${u}→${v} leads back to <b>${v}</b>, which is GRAY (on our path). Loop found: <b>${cyc.concat(v).join(' → ')}</b>.`, vars: { u, v, cycle: cyc.concat(v).join('') }, views: views() };
          return true;
        }
        if (color[v] === 'white') {
          es[u + '-' + v] = 'path'; ns[u] = 'frontier';
          yield { line: [7, 9], msg: `${u}→${v}: ${v} is WHITE (new), so go into it.`, vars: { u, v }, views: views() };
          if (yield* dfs(v)) return true;
          ns[u] = 'current';
        } else {
          es[u + '-' + v] = 'dim';
          yield { line: 7, msg: `${u}→${v}: ${v} is BLACK (finished). A second route to a finished vertex is <b>not</b> a cycle.`, vars: { u, v }, views: views() };
        }
      }
      color[u] = 'black'; ns[u] = 'done'; stack.pop();
      yield { line: 10, msg: `${u} is done with no loop: mark it BLACK and leave the path.`, vars: { u }, views: views() };
      return false;
    }
    yield { line: [2, 3], msg: `All vertices start WHITE (unseen). Search from every WHITE one so none is missed.`, vars: {}, views: views() };
    for (const s of g.ids) {
      if (color[s] === 'white' && (yield* dfs(s))) {
        yield { line: 3, msg: `<b>Cycle detected.</b> The graph is not a DAG.`, vars: { hasCycle: true }, views: views() };
        return;
      }
    }
    Object.keys(ns).forEach((k) => (ns[k] = 'done'));
    yield { line: 4, msg: `No edge ever pointed at a GRAY vertex: <b>no cycle</b>.`, vars: { hasCycle: false }, views: views() };
  }

  function* cycUndirGen({ edges }) {
    const g = buildGraph(edges, false);
    const seen = {}, ns = {}, es = {}, stack = [];
    const views = () => [
      gv(g, { ns, es, label: 'Undirected graph' }),
      { kind: 'stack', label: 'Current DFS path (top = right)', items: stack.slice() },
    ];
    function* dfs(u, p) {
      seen[u] = true; ns[u] = 'current'; stack.push(u);
      yield { line: [4, 5], msg: `Enter <b>${u}</b> (came from ${p === null ? 'nowhere, it is a start' : p}). Mark it visited.`, vars: { u, parent: p === null ? 'none' : p }, views: views() };
      for (const v of g.adj[u]) {
        if (v === p) {
          yield { line: [6, 7], msg: `${v} is where we came from: same edge, other side. Skip it.`, vars: { u, v }, views: views() };
          continue;
        }
        if (seen[v]) {
          es[u + '-' + v] = 'error';
          const i = stack.indexOf(v);
          const cyc = i >= 0 ? stack.slice(i) : [u, v];
          cyc.forEach((x) => (ns[x] = 'error'));
          yield { line: [6, 8], msg: `${v} is already visited and is not where we came from: two routes between ${u} and ${v}. Cycle: <b>${cyc.concat(cyc[0]).join(' - ')}</b>.`, vars: { u, v }, views: views() };
          return true;
        }
        es[u + '-' + v] = 'path'; ns[u] = 'frontier';
        yield { line: [6, 9], msg: `${v} is new: go into it (came from ${u}).`, vars: { u, v }, views: views() };
        if (yield* dfs(v, u)) return true;
        ns[u] = 'current';
      }
      ns[u] = 'done'; stack.pop();
      yield { line: 10, msg: `No loop through <b>${u}</b>: step back.`, vars: { u }, views: views() };
      return false;
    }
    yield { line: 2, msg: `Search from every unvisited vertex. Meeting a visited vertex that is not where we came from means a cycle.`, vars: {}, views: views() };
    for (const s of g.ids) {
      if (!seen[s] && (yield* dfs(s, null))) {
        yield { line: 2, msg: `<b>The graph contains a cycle.</b>`, vars: { hasCycle: true }, views: views() };
        return;
      }
    }
    Object.keys(ns).forEach((k) => (ns[k] = 'done'));
    yield { line: 3, msg: `Everything explored, no loop found: the graph has <b>no cycle</b>.`, vars: { hasCycle: false }, views: views() };
  }

  function* bipGen({ edges }) {
    const g = buildGraph(edges, false);
    const color = {}, par = {}, ns = {}, es = {}, Q = [];
    const NAME = ['A-side', 'B-side'];
    const views = () => [
      gv(g, { ns, es, notes: Object.fromEntries(Object.entries(color).map(([k, c]) => [k, c ? 'R' : 'L'])), label: 'Graph (L = colour 0 yellow, R = colour 1 pink)' }),
      { kind: 'queue', label: 'Queue', items: Q.slice() },
      { kind: 'kv', label: 'Colour table', keyLabel: 'node', valueLabel: 'colour', data: Object.fromEntries(g.ids.map((v) => [v, v in color ? color[v] : '-1 (none)'])) },
    ];
    const paint = (v) => (ns[v] = color[v] === 0 ? 'path' : 'special');
    yield { line: 2, msg: `Nobody is coloured yet. Goal: 2 colours so <b>every edge joins different colours</b>.`, vars: {}, views: views() };
    for (const s of g.ids) {
      if (s in color) continue;
      color[s] = 0; paint(s); Q.push(s);
      yield { line: [3, 4], msg: `${s} is uncoloured: start a new BFS from it with colour 0.`, vars: { start: s }, views: views() };
      while (Q.length) {
        const u = Q.shift();
        yield { line: [5, 6], msg: `Take <b>${u}</b> (colour ${color[u]}). Check each neighbour.`, vars: { u, 'color[u]': color[u] }, views: views() };
        for (const v of g.adj[u]) {
          if (!(v in color)) {
            color[v] = 1 - color[u]; par[v] = u; paint(v); Q.push(v); es[u + '-' + v] = 'path';
            yield { line: [7, 8], msg: `${v} is uncoloured: give it the opposite colour ${color[v]} and queue it.`, vars: { u, v, 'color[v]': color[v] }, views: views() };
          } else if (color[v] === color[u]) {
            es[u + '-' + v] = 'error';
            const up = (x) => { const a = [x]; while (par[x] !== undefined) { x = par[x]; a.push(x); } return a; };
            const au = up(u), av = up(v), inU = new Set(au);
            const lca = av.find((x) => inU.has(x));
            const cyc = au.slice(0, au.indexOf(lca) + 1).concat(av.slice(0, av.indexOf(lca)).reverse());
            cyc.forEach((x) => (ns[x] = 'error'));
            yield { line: [7, 9], msg: `${v} has colour ${color[v]}, the <b>same</b> as ${u}, yet they touch. Odd loop: <b>${cyc.concat(cyc[0]).join(' - ')}</b> (length ${cyc.length}). 2 colours cannot work.`, vars: { u, v, oddCycleLength: cyc.length }, views: views() };
            yield { line: 9, msg: `<b>Not bipartite.</b> An odd-length loop can never be 2-coloured.`, vars: { bipartite: false }, views: views() };
            return;
          } else {
            es[u + '-' + v] = es[u + '-' + v] || 'dim';
            yield { line: [7, 9], msg: `${v} has colour ${color[v]}, different from the colour ${color[u]} of ${u}: fine.`, vars: { u, v }, views: views() };
          }
        }
      }
    }
    const side = [0, 1].map((c) => g.ids.filter((v) => color[v] === c));
    yield { line: 10, msg: `<b>Bipartite.</b> Team 0 = {${side[0].join(', ')}}, team 1 = {${side[1].join(', ')}}. Every edge crosses between teams.`, vars: { bipartite: true }, views: views() };
  }

  // random directed graph, possibly with cycles
  function randDirected(n, m) {
    const has = new Set(), out = [];
    for (let t = 0; t < 80 && out.length < m; t++) {
      const a = util.randInt(0, n - 1), b = util.randInt(0, n - 1);
      if (a === b || has.has(a + '>' + b)) continue;
      has.add(a + '>' + b); out.push(LET[a] + '>' + LET[b]);
    }
    return out.join(', ');
  }

  DSA.topic({
    id: 'cycle-detection',
    title: 'Cycle Detection & Bipartite Check',
    level: 'intermediate',
    minutes: 50,
    summary: 'Detect cycles with DFS (parent check for undirected graphs, three colours for directed ones) and test 2-colourability with BFS.',
    tags: ['graph', 'cycle', 'bipartite', 'DFS', 'BFS', 'coloring'],
    prereqs: ['bfs', 'dfs', 'topological-sort'],

    glance: {
      idea: 'Does it loop back? <b>Undirected</b>: DFS meets a visited non-parent vertex. <b>Directed</b>: DFS meets a vertex on the <b>current path</b> (gray). <b>Bipartite</b>: BFS 2-colouring; equal colours on an edge means an odd cycle. All O(V+E).',
      analogy: 'walking a maze with chalk: a loop is hitting a chalk mark from <b>your current route</b>, not one left by an earlier, finished route.',
      steps: [
        'Undirected: <code>dfs(u, parent)</code>. A visited neighbour that is not <code>parent</code> proves a cycle.',
        'Directed: colour vertices white (new), gray (on current path), black (finished).',
        'Directed: an edge to a <b>gray</b> vertex is a cycle. An edge to black is harmless.',
        'Bipartite: BFS from each uncoloured vertex; give neighbours the <b>opposite</b> colour.',
        'Bipartite: an edge joining two equal colours means NOT bipartite (odd cycle).',
        'Always start from every unvisited vertex to cover all components.',
      ],
      when: [
        '"Can all <b>courses</b> be finished?" or any dependency check: directed cycle.',
        '"Is this a tree / redundant edge?" Undirected cycle (or union-find).',
        '"Split into <b>two groups</b> so enemies are apart", "is it 2-colourable": bipartite.',
      ],
      gotchas: [
        'Undirected: forgetting the parent check reports a false cycle on every edge.',
        'Directed: "already visited" is not enough. Only <b>gray</b> means a cycle (a diamond is fine).',
        'Bipartite: check <b>every</b> component, not just vertex 0.',
        'Odd cycle means not bipartite; an even cycle is fine.',
      ],
    },
    story: [
      { title: 'What is a cycle?', html: `<p class="big">A route that returns to where it started.</p><div class="eg">A — B
|   |
D — C     A→B→C→D→A is a cycle</div><p>Cycles matter: they break schedules and create infinite loops.</p>` },
      { title: 'Undirected: the parent trick', html: `<p>Walk with DFS. Meeting a visited vertex usually means a loop, <b>except</b> the one you just came from, because that is the same edge seen backwards.</p><div class="eg">walk A → B → C → D
at D: C is where we came from, ignore
at D: A is visited and not our parent: cycle!</div>` },
      { title: 'Directed: three colours', html: `<ul><li><b>White</b>: not seen yet.</li><li><b>Gray</b>: on the path you are walking now.</li><li><b>Black</b>: fully explored.</li></ul><p>Arrow into a <b>gray</b> vertex = you came back to your own path = <b>cycle</b>.</p>` },
      { title: 'Why black is safe', html: `<div class="eg">A → B → D
A → C → D</div><p>From C, D is already black. D was fully explored and never led back to C, so this is just a second route, <b>not</b> a cycle. Merely "visited" is not enough: it must be gray.</p>` },
      { title: 'Bipartite: two teams', html: `<p><dfn title="a graph you can split into two groups with no edge inside a group">Bipartite</dfn> means two teams where every edge joins <b>different</b> teams. Paint with BFS: neighbours get the opposite colour.</p><div class="eg">triangle A—B, B—C, C—A
A=red → B=blue → C=red
edge C—A: red meets red ✗</div>` },
      { title: 'Odd loops break it', html: `<p>Alternating colours around a loop only works if the loop has an <b>even</b> length. A triangle (3) always clashes.</p><p>So: <b>not bipartite = has an odd cycle</b>. All three checks touch each vertex and edge once: <b>O(V + E)</b>. Try each tab.</p>` },
    ],

    lesson: [
      {
        h: 'Two kinds of "cycle", two different tests',
        html: `<p>A <b>cycle</b> is a path that returns to where it started without reusing an edge. Detecting one is a classic task: is the prerequisite list unsatisfiable, is the network a tree, is there a deadlock? The algorithm differs depending on whether edges have a direction, and mixing the two tests up is the most common bug.</p>
        <p><b>Undirected graphs.</b> Run DFS (or BFS). Every tree edge is an undirected edge you walked along once. When you stand on <code>u</code> and see a neighbour <code>v</code> that is already visited, there are two possibilities: <code>v</code> is the vertex you <i>just came from</i> (the same edge seen from the other end, harmless), or it is some other visited vertex, which means you now have two different routes between <code>u</code> and <code>v</code>: a cycle. Rule: <b>visited neighbour that is not the parent means cycle</b>.</p>
        <p><b>Directed graphs.</b> The parent trick is wrong here. Consider the diamond <code>A→B, A→C, B→D, C→D</code>: DFS from <code>A</code> goes <code>B → D</code>, then back to <code>A</code> and <code>C</code>, which sees <code>D</code> already visited. That is a second route to <code>D</code> but not a cycle, because you cannot walk from <code>D</code> back to <code>C</code>. What matters is whether the visited vertex is <b>still open on the current recursion path</b>. Use three colours: <b>white</b> (unseen), <b>gray</b> (on the current path), <b>black</b> (finished). An edge into a <b>gray</b> vertex closes a cycle; an edge into a black vertex is fine.</p>
        <table>
        <tr><th></th><th>Undirected</th><th>Directed</th></tr>
        <tr><td>State needed</td><td>visited + parent</td><td>colour: white / gray / black</td></tr>
        <tr><td>Cycle signal</td><td>visited neighbour that is not the parent</td><td>edge to a gray (on-stack) vertex</td></tr>
        <tr><td>Cost</td><td>O(V + E)</td><td>O(V + E)</td></tr>
        <tr><td>Alternatives</td><td>union-find (edge joins two vertices already connected); a connected graph is a tree iff E = V - 1</td><td>Kahn's algorithm (cycle iff fewer than V vertices output)</td></tr>
        </table>`,
      },
      {
        h: 'Worked examples',
        html: `<p><b>Directed:</b> edges <code>A→B, B→C, C→D, D→B, A→E</code>. DFS from A: A is gray; go to B (gray); go to C (gray); go to D (gray); D has an edge to B, which is <b>gray</b>: cycle <code>B → C → D → B</code>. A is not on the cycle even though it can reach it, which is why we print the cycle by slicing the path stack from the first occurrence of B.</p>
        <p><b>Directed, no cycle:</b> the diamond above. When C sees D, D is black (finished), so nothing happens; every vertex ends black; the graph is a DAG, and the reverse finish order is a topological order.</p>
        <p><b>Undirected:</b> edges <code>A-B, B-C, C-A, C-E</code>. DFS from A (parent none): visit B (parent A), visit C (parent B). C sees A: visited, and the parent of C is B, so A is not the parent: <b>cycle A-B-C</b>. In a tree <code>A-B, B-C, C-E</code> every visited neighbour is the parent, so no cycle is reported.</p>
        <div class="callout warn"><b>Parallel edges.</b> If the input can contain two edges between the same pair, the "skip the parent" rule skips both and misses that 2-cycle. Skip the parent only <i>once</i> (track the edge id) or deduplicate. The visualizer here merges duplicates.</div>
        <p>The first two visualizer tabs show both tests; each stops at the first cycle and highlights the cycle in red. The directed tab also shows the colour table so you can see which vertices are on the path at any moment.</p>`,
      },
      {
        h: 'Bipartite graphs and 2-colouring',
        html: `<p>A graph is <b>bipartite</b> if its vertices can be split into two groups so that <b>every edge connects the two groups</b>, i.e. nothing is joined inside a group. Equivalently, you can colour vertices with two colours so adjacent vertices differ. Think of "students and clubs", "jobs and workers", "people who dislike each other must go in different teams" (Possible Bipartition).</p>
        <p><b>Theorem:</b> a graph is bipartite if and only if it contains <b>no odd-length cycle</b>. An even cycle alternates colours happily (L R L R); an odd cycle cannot, because after going all the way around you land on the same colour as your neighbour. Trees and all grid graphs are bipartite (chessboard colouring).</p>
        <p><b>Algorithm (BFS or DFS 2-colouring):</b> pick an uncoloured vertex, colour it 0. For each neighbour: if uncoloured, give it the <i>opposite</i> colour and continue; if already coloured the <i>same</i> as the current vertex, you have found an edge inside a group: <b>not bipartite</b>. Repeat for every component. If the traversal ends without conflict, the colouring is a valid bipartition. The third tab runs it and, on failure, extracts the odd cycle from the BFS parents.</p>
        <p>Why this is correct: BFS puts vertices at distance <code>d</code> in layer <code>d</code>, and colour = <code>d mod 2</code>. Every edge joins layers that differ by at most 1. An edge inside a layer (difference 0) closes an odd cycle with the two tree paths to their common ancestor (each of the same length k, plus the edge: 2k + 1). If no such edge exists, all edges join consecutive layers, hence different colours.</p>`,
      },
      {
        h: 'Edge cases, variants and interview recognition',
        html: `<ul>
        <li><b>Disconnected graphs:</b> start the search from every unvisited/uncoloured vertex, or you will miss cycles (and conflicts) in other components.</li>
        <li><b>Self-loops</b> are cycles of length 1 (and make a graph non-bipartite). Check for <code>u == v</code> up front if the input allows them.</li>
        <li><b>Iterative versions:</b> deep graphs overflow the recursion; use an explicit stack and keep the gray state by marking a vertex black only after all its neighbours have been processed (simulate with an index pointer per stack frame), or use Kahn's algorithm for directed graphs.</li>
        <li><b>Union-find</b> is an excellent undirected cycle detector when edges arrive one at a time: if both endpoints already have the same root, the new edge closes a cycle (Redundant Connection). It cannot handle directed graphs.</li>
        <li><b>Functional graphs</b> (each node has one outgoing edge, like a linked list or "next index" array): use fast and slow pointers (Floyd) in O(1) space.</li>
        <li><b>Related:</b> shortest cycle (BFS from every vertex), cycles in a grid, eventual safe states (nodes that cannot reach a cycle), strongly connected components (later), 2-SAT.</li>
        </ul>
        <p><b>Triggers:</b> "can all tasks be completed / is there a deadlock" (directed cycle), "is this a valid tree" (undirected: connected and no cycle, or E = V - 1 and connected), "remove an edge so it becomes a tree" (union-find), "split into two groups so that conflicting pairs are separated" (bipartite), "can you colour with two colours".</p>`,
      },
    ],
    takeaways: [
      '<b>Undirected:</b> a visited neighbour that is not the parent means a cycle.',
      '<b>Directed:</b> use white/gray/black. An edge into a <b>gray</b> vertex (on the current path) means a cycle; edges into black vertices are fine (the diamond is not a cycle).',
      'Run the search from every unvisited vertex so that no component is skipped. Cost is <code>O(V + E)</code>.',
      '<b>Bipartite</b> = 2-colourable = no odd cycle. BFS-colour with opposite colours; a neighbour with the same colour proves it is not bipartite.',
      'Alternatives: Kahn\'s count for directed cycles, union-find for undirected edge streams.',
    ],

    pseudocode: [
      'procedure hasCycle(G)                   // directed graph',
      '  color[v] ← WHITE for every vertex v',
      '  for each vertex s: if color[s] = WHITE and dfs(s) then return true',
      '  return false',
      'procedure dfs(u)',
      '  color[u] ← GRAY                       // u is on the current path',
      '  for each edge u → v',
      '    if color[v] = GRAY then return true     // back edge: cycle!',
      '    if color[v] = WHITE and dfs(v) then return true',
      '  color[u] ← BLACK;  return false',
    ],

    code: {
      python: `
from collections import deque

def has_cycle_directed(n, edges):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
    WHITE, GRAY, BLACK = 0, 1, 2
    color = [WHITE] * n

    def dfs(u):
        color[u] = GRAY                      # on the current path
        for v in adj[u]:
            if color[v] == GRAY:
                return True                  # back edge -> cycle
            if color[v] == WHITE and dfs(v):
                return True
        color[u] = BLACK                     # finished, safe
        return False

    return any(color[s] == WHITE and dfs(s) for s in range(n))

def has_cycle_undirected(n, edges):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    seen = [False] * n

    def dfs(u, parent):
        seen[u] = True
        for v in adj[u]:
            if v == parent:
                continue                     # the edge we came along
            if seen[v] or dfs(v, u):
                return True                  # visited non-parent -> cycle
        return False

    return any(not seen[s] and dfs(s, -1) for s in range(n))

def is_bipartite(n, edges):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    color = [-1] * n
    for s in range(n):                       # every component
        if color[s] != -1:
            continue
        color[s] = 0
        q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if color[v] == -1:
                    color[v] = 1 - color[u]  # opposite colour
                    q.append(v)
                elif color[v] == color[u]:
                    return False             # same colour on an edge -> odd cycle
    return True

# diamond is NOT a directed cycle, but B->C->D->B is
assert not has_cycle_directed(4, [(0, 1), (0, 2), (1, 3), (2, 3)])
assert has_cycle_directed(5, [(0, 1), (1, 2), (2, 3), (3, 1), (0, 4)])
assert not has_cycle_undirected(4, [(0, 1), (1, 2), (2, 3)])
assert has_cycle_undirected(4, [(0, 1), (1, 2), (2, 0), (2, 3)])
assert is_bipartite(4, [(0, 1), (1, 2), (2, 3), (3, 0)])      # even cycle
assert not is_bipartite(3, [(0, 1), (1, 2), (2, 0)])          # triangle
assert is_bipartite(5, [(0, 1), (2, 3)])                      # disconnected, vertex 4 isolated
print("ok")
`,
      java: `
import java.util.*;

public class CycleBipartite {
    // ---- directed cycle: colours 0 = white, 1 = gray, 2 = black ----
    static boolean dfsDirected(int u, List<List<Integer>> adj, int[] color) {
        color[u] = 1;
        for (int v : adj.get(u)) {
            if (color[v] == 1) return true;                 // back edge
            if (color[v] == 0 && dfsDirected(v, adj, color)) return true;
        }
        color[u] = 2;
        return false;
    }

    static boolean hasCycleDirected(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) adj.get(e[0]).add(e[1]);
        int[] color = new int[n];
        for (int s = 0; s < n; s++)
            if (color[s] == 0 && dfsDirected(s, adj, color)) return true;
        return false;
    }

    // ---- undirected cycle ----
    static boolean dfsUndirected(int u, int parent, List<List<Integer>> adj, boolean[] seen) {
        seen[u] = true;
        for (int v : adj.get(u)) {
            if (v == parent) continue;
            if (seen[v] || dfsUndirected(v, u, adj, seen)) return true;
        }
        return false;
    }

    static boolean hasCycleUndirected(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        boolean[] seen = new boolean[n];
        for (int s = 0; s < n; s++)
            if (!seen[s] && dfsUndirected(s, -1, adj, seen)) return true;
        return false;
    }

    // ---- bipartite via BFS ----
    static boolean isBipartite(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        int[] color = new int[n];
        Arrays.fill(color, -1);
        for (int s = 0; s < n; s++) {
            if (color[s] != -1) continue;
            color[s] = 0;
            Deque<Integer> q = new ArrayDeque<>();
            q.add(s);
            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : adj.get(u)) {
                    if (color[v] == -1) { color[v] = 1 - color[u]; q.add(v); }
                    else if (color[v] == color[u]) return false;
                }
            }
        }
        return true;
    }

    public static void main(String[] args) {
        System.out.println(hasCycleDirected(4, new int[][]{{0,1},{0,2},{1,3},{2,3}}));          // false (diamond)
        System.out.println(hasCycleDirected(5, new int[][]{{0,1},{1,2},{2,3},{3,1},{0,4}}));    // true
        System.out.println(hasCycleUndirected(4, new int[][]{{0,1},{1,2},{2,0},{2,3}}));        // true (triangle)
        System.out.println(isBipartite(4, new int[][]{{0,1},{1,2},{2,3},{3,0}}));               // true
        System.out.println(isBipartite(3, new int[][]{{0,1},{1,2},{2,0}}));                     // false
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// ---- directed cycle: color 0 = white, 1 = gray, 2 = black ----
bool dfsDirected(int u, const vector<vector<int>>& adj, vector<int>& color) {
    color[u] = 1;
    for (int v : adj[u]) {
        if (color[v] == 1) return true;                 // back edge
        if (color[v] == 0 && dfsDirected(v, adj, color)) return true;
    }
    color[u] = 2;
    return false;
}

bool hasCycleDirected(int n, const vector<pair<int,int>>& edges) {
    vector<vector<int>> adj(n);
    for (auto [u, v] : edges) adj[u].push_back(v);
    vector<int> color(n, 0);
    for (int s = 0; s < n; s++)
        if (color[s] == 0 && dfsDirected(s, adj, color)) return true;
    return false;
}

// ---- undirected cycle ----
bool dfsUndirected(int u, int parent, const vector<vector<int>>& adj, vector<bool>& seen) {
    seen[u] = true;
    for (int v : adj[u]) {
        if (v == parent) continue;
        if (seen[v] || dfsUndirected(v, u, adj, seen)) return true;
    }
    return false;
}

bool hasCycleUndirected(int n, const vector<pair<int,int>>& edges) {
    vector<vector<int>> adj(n);
    for (auto [u, v] : edges) { adj[u].push_back(v); adj[v].push_back(u); }
    vector<bool> seen(n, false);
    for (int s = 0; s < n; s++)
        if (!seen[s] && dfsUndirected(s, -1, adj, seen)) return true;
    return false;
}

// ---- bipartite via BFS ----
bool isBipartite(int n, const vector<pair<int,int>>& edges) {
    vector<vector<int>> adj(n);
    for (auto [u, v] : edges) { adj[u].push_back(v); adj[v].push_back(u); }
    vector<int> color(n, -1);
    for (int s = 0; s < n; s++) {
        if (color[s] != -1) continue;
        color[s] = 0;
        queue<int> q;
        q.push(s);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : adj[u]) {
                if (color[v] == -1) { color[v] = 1 - color[u]; q.push(v); }
                else if (color[v] == color[u]) return false;
            }
        }
    }
    return true;
}

int main() {
    cout << hasCycleDirected(4, {{0,1},{0,2},{1,3},{2,3}}) << "\\n";          // 0 (diamond)
    cout << hasCycleDirected(5, {{0,1},{1,2},{2,3},{3,1},{0,4}}) << "\\n";    // 1
    cout << hasCycleUndirected(4, {{0,1},{1,2},{2,0},{2,3}}) << "\\n";       // 1 (triangle)
    cout << isBipartite(4, {{0,1},{1,2},{2,3},{3,0}}) << "\\n";               // 1
    cout << isBipartite(3, {{0,1},{1,2},{2,0}}) << "\\n";                     // 0
}
`,
    },

    complexity: [
      { label: 'Directed cycle (DFS colours)', time: 'O(V + E)', space: 'O(V)', note: 'colour array + recursion stack' },
      { label: 'Undirected cycle (DFS + parent)', time: 'O(V + E)', space: 'O(V)', note: 'a forest has at most V - 1 edges, so a cycle is found within V edges' },
      { label: 'Bipartite (BFS colouring)', time: 'O(V + E)', space: 'O(V)', note: 'colour array + queue' },
    ],
    complexityNote: '<p>Undirected cycle detection can stop early: any graph with <code>E ≥ V</code> edges must contain a cycle, so the DFS never processes more than about <code>V</code> edges before finding one.</p>',

    viz: [
      {
        title: 'Directed cycle (colours)',
        legend: { current: 'on the current path (gray)', frontier: 'paused, exploring deeper', done: 'finished (black)', path: 'edge we walked down', dim: 'edge to a finished vertex', error: 'cycle found' },
        inputs: [{ name: 'edges', label: 'Directed edges (A>B)', type: 'edges', default: 'A>B, B>C, C>D, D>B, A>E' }],
        presets: [
          { label: 'Diamond (no cycle)', values: { edges: 'A>B, A>C, B>D, C>D' } },
          { label: 'DAG', values: { edges: 'A>B, B>C, A>C, C>D, B>D, D>F, E>F' } },
          { label: 'Two-node cycle', values: { edges: 'A>B, B>A, B>C' } },
          { label: 'Long tail then cycle', values: { edges: 'A>B, B>D, D>F, F>H, H>G, G>E, E>D' } },
        ],
        random: () => ({ edges: randDirected(util.randInt(5, 7), util.randInt(5, 8)) }),
        run: function* (input) { yield* cycDirGen(input); },
      },
      {
        title: 'Undirected cycle (parent check)',
        legend: { current: 'being explored now', frontier: 'paused, exploring deeper', done: 'explored, no cycle', path: 'edge we walked down', error: 'cycle found' },
        inputs: [{ name: 'edges', label: 'Undirected edges', type: 'edges', default: 'A-B, B-D, D-F, A-C, C-E, E-F, F-H' }],
        presets: [
          { label: 'Tree (no cycle)', values: { edges: 'A-B, A-C, B-D, B-E, C-F, F-H' } },
          { label: 'Triangle', values: { edges: 'A-B, B-C, A-C, C-E' } },
          { label: 'Forest', values: { edges: 'A-B, B-C, D-E, F-G, G-H' } },
        ],
        random: () => ({ edges: randConnected(util.randInt(5, 8), Math.random() < 0.5 ? 0 : 1) }),
        pseudocode: [
          'procedure hasCycleUndirected(G)',
          '  for each vertex s not yet visited:',
          '    if dfs(s, none) then return true   // cycle found; otherwise no cycle',
          'procedure dfs(u, parent)',
          '  visited[u] ← true',
          '  for each neighbour v of u',
          '    if v = parent then continue         // same edge, other direction',
          '    if v is visited then return true     // second route to v: cycle',
          '    if dfs(v, u) then return true',
          '  return false',
        ],
        run: function* (input) { yield* cycUndirGen(input); },
      },
      {
        title: 'Bipartite check (BFS colouring)',
        legend: { path: 'colour 0 (yellow)', special: 'colour 1 (pink)', dim: 'edge checked, fine', error: 'same colours: odd cycle' },
        inputs: [{ name: 'edges', label: 'Undirected edges', type: 'edges', default: 'A-B, B-D, D-F, F-H, H-G, G-E, E-C, C-A' }],
        presets: [
          { label: 'Triangle (odd cycle)', values: { edges: 'A-B, B-C, A-C, C-E' } },
          { label: 'Pentagon', values: { edges: 'A-B, B-D, D-F, F-E, E-A' } },
          { label: 'Disconnected, bipartite', values: { edges: 'A-B, C-E, F-G, G-H' } },
        ],
        random: () => ({ edges: randConnected(util.randInt(5, 8), util.randInt(0, 2)) }),
        pseudocode: [
          'procedure isBipartite(G)',
          '  color[v] ← -1 for every vertex v',
          '  for each vertex s with color[s] = -1',
          '    color[s] ← 0;  Q ← queue with s',
          '    while Q is not empty',
          '      u ← Q.dequeue()',
          '      for each neighbour v of u',
          '        if color[v] = -1 then color[v] ← 1 - color[u];  Q.enqueue(v)',
          '        else if color[v] = color[u] then return false     // odd cycle',
          '  return true',
        ],
        run: function* (input) { yield* bipGen(input); },
      },
    ],

    quiz: [
      { q: 'DFS on an UNDIRECTED graph reaches u and sees a neighbour v that is already visited and is not u\'s parent. What does this prove?', options: ['A cycle exists', 'The graph is disconnected', 'The graph is a tree', 'v is unreachable'], answer: 0, explain: 'There are two distinct routes between u and v (the DFS tree path and this edge), which together form a cycle. The parent is excluded because that edge is just the one we arrived on.' },
      { q: 'Directed graph A→B, A→C, B→D, C→D. Does it contain a cycle?', options: ['Yes, D is reached twice', 'No, a second route to D is not a cycle', 'Yes, because A has two out-edges', 'Only if you start DFS from D'], answer: 1, explain: 'When C reaches D, D is already BLACK (finished). Nothing on the current path is reached again, so there is no way to return to C or A from D. It is a DAG.' },
      { q: 'In directed-graph cycle detection, which edge indicates a cycle?', options: ['An edge to a WHITE vertex', 'An edge to a BLACK vertex', 'An edge to a GRAY vertex', 'Any edge to a visited vertex'], answer: 2, explain: 'GRAY means "currently on the recursion stack", i.e. an ancestor. Ancestor → ... → u → ancestor is a directed cycle. "Any visited vertex" is wrong because black vertices give the harmless diamond case.' },
      { q: 'Which statement characterises bipartite graphs?', options: ['They have an even number of vertices', 'They are always trees', 'They have no cycles at all', 'They contain no odd-length cycle'], answer: 3, explain: 'Even cycles can be 2-coloured alternately; odd cycles cannot. Trees are bipartite but so is a 4-cycle, so "no cycles" is too strong.' },
      { q: 'Is the 5-cycle A-B-C-D-E-A bipartite?', options: ['Yes', 'No, because it is an odd cycle', 'Yes, if you colour A first', 'Only if directed'], answer: 1, explain: 'Alternate colours around the cycle: A=0, B=1, C=0, D=1, E=0, but E-A joins two 0s. A cycle of odd length is never 2-colourable.' },
      { q: 'You run BFS 2-colouring from vertex 0 only and report "bipartite". What could be wrong?', options: ['Other components were never checked and might contain an odd cycle', 'Nothing, BFS visits everything', 'BFS cannot colour graphs', 'The answer must be false'], answer: 0, explain: 'A single BFS covers only the component of vertex 0. Loop over all vertices and start from each uncoloured one.' },
      { q: 'Which algorithm can also detect a directed cycle by counting?', options: ['Kruskal', 'Binary search', 'Dijkstra', 'Kahn\'s topological sort: fewer than V vertices output means a cycle'], answer: 3, explain: 'Vertices on or downstream of a cycle never reach in-degree 0, so the output has fewer than V vertices.' },
      { q: 'An undirected connected graph has V vertices and exactly V - 1 edges. What can you conclude?', options: ['It has exactly one cycle', 'It is bipartite and has a cycle', 'It is a tree: no cycles', 'It is disconnected'], answer: 2, explain: 'A connected graph needs at least V - 1 edges; with exactly V - 1 there is no spare edge to form a cycle. Every extra edge beyond V - 1 creates one.' },
    ],

    problems: [
      { title: 'Linked List Cycle', url: 'https://leetcode.com/problems/linked-list-cycle/', difficulty: 'Easy', note: 'Functional graph: Floyd fast/slow or a visited set.' },
      { title: 'Course Schedule', url: 'https://leetcode.com/problems/course-schedule/', difficulty: 'Medium', note: 'Directed cycle detection with colours or Kahn.' },
      { title: 'Is Graph Bipartite?', url: 'https://leetcode.com/problems/is-graph-bipartite/', difficulty: 'Medium', note: 'Colour every component; return false at the first conflict.' },
      { title: 'Possible Bipartition', url: 'https://leetcode.com/problems/possible-bipartition/', difficulty: 'Medium', note: 'Dislike pairs are edges; can the people be split in two groups?' },
      { title: 'Redundant Connection', url: 'https://leetcode.com/problems/redundant-connection/', difficulty: 'Medium', note: 'The edge that closes a cycle in a stream: union-find (or DFS).' },
      { title: 'Find Eventual Safe States', url: 'https://leetcode.com/problems/find-eventual-safe-states/', difficulty: 'Medium', note: 'Nodes that cannot reach any cycle: 3-colour DFS or reverse Kahn.' },
      { title: 'Detect Cycles in 2D Grid', url: 'https://leetcode.com/problems/detect-cycles-in-2d-grid/', difficulty: 'Medium', note: 'Undirected cycle detection on a grid graph with the parent check.' },
      { title: 'Shortest Cycle in a Graph', url: 'https://leetcode.com/problems/shortest-cycle-in-a-graph/', difficulty: 'Hard', note: 'BFS from every vertex; a non-tree edge gives a cycle length.' },
    ],
  });

})();
