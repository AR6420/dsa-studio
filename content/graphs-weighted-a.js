// Unit: graphs-weighted-a  (dijkstra, bellman-ford, floyd-warshall, a-star)
(function () {
  const { util } = DSA;
  const INF = '∞';
  const FIX = { A: [10, 50], B: [30, 12], C: [30, 88], D: [55, 12], E: [55, 88], F: [78, 12], G: [78, 88], H: [92, 50] };
  const fmt = (x) => (x === Infinity ? INF : x);

  // Nice hand-placed layout for nodes named A..H, circle layout otherwise.
  function gnodes(ids) {
    if (ids.every((i) => FIX[i])) return ids.map((id) => ({ id, x: FIX[id][0], y: FIX[id][1] }));
    return DSA.layout.nodes(ids);
  }

  // Collect node ids (sorted) and adjacency lists from parsed edges.
  function build(edges, src, directed) {
    const set = new Set();
    edges.forEach((e) => { set.add(e.from); set.add(e.to); });
    if (!set.has(src)) throw new Error('Source "' + src + '" is not a node of the graph.');
    const ids = Array.from(set).sort();
    const adj = {};
    ids.forEach((v) => { adj[v] = []; });
    edges.forEach((e) => {
      adj[e.from].push({ to: e.to, w: e.w });
      if (!directed) adj[e.to].push({ to: e.from, w: e.w });
    });
    return { ids, adj };
  }

  // ---------------------------------------------------------------------------------------------
  DSA.topic({
    id: 'dijkstra',
    title: "Dijkstra's Algorithm",
    level: 'intermediate',
    minutes: 55,
    summary: 'Single-source shortest paths on a graph with non-negative weights: always finalize the closest unfinished vertex, using a min-heap.',
    tags: ['graph', 'shortest path', 'greedy', 'priority queue', 'weighted'],
    prereqs: ['bfs', 'binary-heap'],

    glance: {
      idea: 'Finds the cheapest route from one start node to <b>every</b> other node. Always finalize the unfinished node with the smallest known distance, then try to improve its neighbours.',
      analogy: 'a ripple spreading from a dropped stone — the nearest spots get wet first, farther ones later.',
      steps: [
        'Set <code>dist[start] = 0</code> and every other distance to ∞.',
        'Put <code>(0, start)</code> in a <dfn title="A queue where the smallest item always comes out first">priority queue</dfn>.',
        'Pop the smallest <code>(d, u)</code>. If <code>d &gt; dist[u]</code> it is old news: skip it.',
        'For each edge <code>u→v</code> with weight w: if <code>dist[u] + w &lt; dist[v]</code>, update <code>dist[v]</code> and push <code>(new, v)</code>.',
        'Repeat until the queue is empty. Every <code>dist</code> is now final.',
      ],
      when: [
        '"Shortest / cheapest / fastest path" with <b>non-negative</b> weights (time, cost, distance).',
        'Weights are all equal → plain BFS is enough. Weights only 0 or 1 → 0-1 BFS.',
        'Grid or state-graph where each move has a cost ("minimum effort", "cheapest flight").',
      ],
      gotchas: [
        'A negative edge breaks it. Use Bellman-Ford instead.',
        'Mark a node final when it is <b>popped</b>, not when first pushed: it may be pushed several times.',
        'Skipping the stale check <code>d &gt; dist[u]</code> stays correct but slow. Unreachable nodes stay ∞.',
        'Constraints like "at most K stops" need a bigger state, not just the node.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Cheapest way from A to everywhere.</p><div class="eg">A-B costs 4     A-C costs 2
C-B costs 1     B-D costs 5</div><p>The road with the fewest steps is not always the cheapest. We need to add up the costs on each road, called <dfn title="the number written on an edge: cost, time or distance">weights</dfn>.</p>` },
      { title: 'The key idea: be greedy', html: `<p>Keep a "best known cost so far" for each place. Start: A = 0, the rest = ∞ (unknown).</p><p>Then always take the <b>closest unfinished place</b> and lock its cost. Why is it safe? Any other route to it must go through places that are at least as far away, and adding more roads never makes a trip cheaper.</p>` },
      { title: 'Trace it', html: `<div class="eg">lock A (0): C = 2, B = 4
lock C (2): B via C = 2+1 = 3  (better than 4!)
lock B (3): D = 3+5 = 8
lock D (8): done</div><p>Trying to improve a neighbour like this is called <dfn title="relax: if going through here is cheaper, update the neighbour">relaxing</dfn> an edge.</p>` },
      { title: 'Finding the closest quickly', html: `<p>Scanning all places every time is slow. A <dfn title="a pile where the smallest item always comes out first">priority queue</dfn> hands us the smallest instantly.</p><p>When a cost improves, we push a <b>new</b> entry. The old, bigger one stays behind. When it pops later we just skip it ("stale").</p>` },
      { title: 'The trap: negative weights', html: `<p>Dijkstra assumes <b>a longer road never costs less</b>. A negative edge breaks that:</p><div class="eg">A→B costs 5, A→C costs 6, C→B costs -4
Locking B at 5 is wrong: A→C→B = 2</div><p>With negatives, use Bellman-Ford.</p>` },
      { title: 'Cost and how to spot it', html: `<p>Let V = number of places and E = number of roads. Each road causes at most one push into the queue, and a push or pop is quick (about 20 steps even for 1,000,000 places). So the total is about <b>(V + E) × 20</b>, written <b>O((V + E) log V)</b>.</p><p>Spot it: "cheapest / fastest / least effort", weights are positive, and BFS fails because edges are not equal. Press Play and watch the green tree grow.</p>` },
    ],

    lesson: [
      {
        h: 'The idea: a wavefront that expands by distance',
        html: `<p>BFS finds shortest paths when every edge costs 1: it explores the graph in rings, first everything at distance 1, then 2, and so on. The moment edges have different <b>weights</b> (road lengths, flight prices, latencies), "fewest edges" is no longer "cheapest". A 1-edge road of length 100 loses to a 3-edge route of total length 7.</p>
        <p>Dijkstra keeps the ring idea but measures rings in <b>total cost</b> instead of hop count. Imagine pouring water on the source: it spreads along every road at the same speed, so it reaches each vertex at exactly the time equal to its shortest distance. Dijkstra simulates this: at every step it asks "which not-yet-reached vertex would the water reach next?" and answers with a <b>min-heap</b> (priority queue) keyed by the best known distance.</p>
        <p>The state is just two things: a table <code>dist[v]</code> holding the best cost found <i>so far</i> (initially <code>∞</code>, except <code>dist[source] = 0</code>), and a priority queue of candidate <code>(distance, vertex)</code> pairs. The heart is the <b>relaxation</b> step: if going to <code>u</code> and then taking edge <code>(u, v, w)</code> is cheaper than the best known way to <code>v</code>, update <code>dist[v]</code>.</p>`,
      },
      {
        h: 'The algorithm step by step',
        html: `<ol>
          <li>Set <code>dist[s] = 0</code> and every other distance to <code>∞</code>. Push <code>(0, s)</code> into the min-heap.</li>
          <li>Pop the pair with the smallest distance, <code>(d, u)</code>. If <code>d &gt; dist[u]</code> this entry is <b>stale</b> (we found a better route to <code>u</code> after pushing it): skip it.</li>
          <li>Otherwise <code>u</code> is <b>finalized</b>: <code>dist[u]</code> is its true shortest distance and never changes again.</li>
          <li>For every edge <code>(u, v, w)</code>: if <code>dist[u] + w &lt; dist[v]</code>, set <code>dist[v] = dist[u] + w</code>, remember <code>parent[v] = u</code>, and push <code>(dist[v], v)</code>.</li>
          <li>Repeat until the heap is empty. Vertices that still show <code>∞</code> are unreachable.</li>
        </ol>
        <p>Worked example on the default graph of the visualizer (undirected: A-B 4, A-C 2, B-C 1, B-D 5, C-D 8, C-E 10, D-E 2, D-F 6, E-F 3), source <code>A</code>:</p>
        <table>
          <tr><th>Pop</th><th>What happens</th><th>dist after (A,B,C,D,E,F)</th></tr>
          <tr><td>(0, A)</td><td>finalize A; relax B=4, C=2</td><td>0, 4, 2, ∞, ∞, ∞</td></tr>
          <tr><td>(2, C)</td><td>finalize C; B: 2+1=3 &lt; 4 improves; D=10; E=12</td><td>0, 3, 2, 10, 12, ∞</td></tr>
          <tr><td>(3, B)</td><td>finalize B; D: 3+5=8 &lt; 10 improves</td><td>0, 3, 2, 8, 12, ∞</td></tr>
          <tr><td>(4, B)</td><td>stale (4 &gt; 3): skipped</td><td>unchanged</td></tr>
          <tr><td>(8, D)</td><td>finalize D; E: 8+2=10 &lt; 12 improves; F=14</td><td>0, 3, 2, 8, 10, 14</td></tr>
          <tr><td>(10, E)</td><td>finalize E; F: 10+3=13 &lt; 14 improves (the stale (10,D) was skipped just before this pop; (12,E) and (14,F) are stale and get skipped later)</td><td>0, 3, 2, 8, 10, 13</td></tr>
          <tr><td>(13, F)</td><td>finalize F; nothing left to improve</td><td>0, 3, 2, 8, 10, 13</td></tr>
        </table>
        <p>Notice the two things the visualizer makes visible: a vertex can be <i>discovered</i> early with a bad distance (B=4) and <i>improved</i> later (B=3), and a vertex is only <i>final</i> when it is popped.</p>`,
      },
      {
        h: 'Why it is correct (the invariant)',
        html: `<p><b>Invariant:</b> when a vertex <code>u</code> is popped with a non-stale entry, <code>dist[u]</code> equals the true shortest distance <code>δ(s, u)</code>.</p>
        <p><b>Proof sketch (exchange argument).</b> Suppose some better path to <code>u</code> existed. It starts at <code>s</code> (finalized) and ends at <code>u</code> (not finalized), so it has a first edge <code>(x, y)</code> leaving the finalized set. By the invariant for <code>x</code>, relaxing that edge gave <code>dist[y] ≤ δ(s, y)</code>, and because weights are <b>non-negative</b>, <code>δ(s, y) ≤ δ(s, u)</code> (the rest of the path from <code>y</code> to <code>u</code> cannot be negative). So <code>y</code> sits in the heap with a key no larger than <code>u</code>'s, which means <code>y</code> (or something equally good) would have been popped before <code>u</code>. Contradiction.</p>
        <div class="callout warn"><b>Negative edges break exactly this step.</b> With a negative edge, a vertex that is far away could be reached later by a path that gets <i>cheaper</i> as it grows, so "the closest unfinished vertex is final" is false. Dijkstra will return wrong answers (not crash) on negative weights. Use <b>Bellman-Ford</b> instead. Zero-weight edges are fine.</div>`,
      },
      {
        h: 'Implementation details and complexity',
        html: `<p><b>Lazy deletion.</b> Standard binary heaps (Python <code>heapq</code>, Java <code>PriorityQueue</code>, C++ <code>priority_queue</code>) have no efficient <code>decrease-key</code>. The trick: do not update an entry, just push a <i>new</i> <code>(smaller distance, v)</code> and ignore old entries when they pop (<code>if d &gt; dist[v]: continue</code>). The heap can then hold up to <code>E</code> entries, so each push/pop is <code>O(log E) = O(log V)</code>.</p>
        <p><b>Complexity.</b> Every edge relaxes at most once successfully per direction and causes at most one push, so total time is <code>O((V + E) log V)</code> with a binary heap and space <code>O(V + E)</code>. On a <i>dense</i> graph (<code>E ≈ V²</code>) the simple array version, scanning all vertices for the minimum each round, runs in <code>O(V²)</code> and is actually faster. A Fibonacci heap gives <code>O(E + V log V)</code> in theory but is rarely worth it.</p>
        <p><b>Path reconstruction.</b> Store <code>parent[v]</code> whenever you improve <code>dist[v]</code>. To get the path to <code>t</code>, walk <code>t → parent[t] → ...</code> back to <code>s</code> and reverse. The parent pointers always form a tree (the <i>shortest path tree</i>), drawn in green in the visualizer.</p>
        <p><b>Early exit.</b> If you only need the distance to one target <code>t</code>, stop as soon as <code>t</code> is popped.</p>`,
      },
      {
        h: 'Edge cases and classic bugs',
        html: `<ul>
          <li><b>Negative weights</b>: wrong answers. Detect and switch algorithms.</li>
          <li><b>Forgetting the stale check</b>: the answer stays correct (re-relaxing from a stale entry never improves anything), but every stale entry re-scans its vertex's edges, wasting time and degrading the bound well past <code>O((V + E) log V)</code>. Always include <code>if d &gt; dist[u]: continue</code>.</li>
          <li><b>Integer overflow</b>: using <code>Integer.MAX_VALUE</code> as infinity and then computing <code>dist[u] + w</code> overflows in Java/C++. Use <code>long</code>, or only relax from vertices whose distance is finite.</li>
          <li><b>Undirected edges</b> must be added in <i>both</i> directions to the adjacency list.</li>
          <li><b>Unreachable vertices</b> keep <code>∞</code>; decide what your problem wants (often <code>-1</code>).</li>
          <li><b>Parallel edges and self-loops</b> are harmless: relaxation simply keeps the best.</li>
          <li><b>Do not use a visited set to block pushes.</b> A vertex may need several pushes before its final distance is known. Mark it only when it is popped.</li>
        </ul>`,
      },
      {
        h: 'Variants and how to spot Dijkstra in interviews',
        html: `<p><b>Spot it:</b> "minimum cost / time / effort to get from X to Y" on a graph, grid or state space where steps have <b>non-negative, unequal</b> costs. If every cost is equal, it is plain BFS. If costs are only 0 or 1, use a <b>0-1 BFS</b> with a deque (push front for 0, back for 1) in <code>O(V + E)</code>. If edges can be negative, Bellman-Ford.</p>
        <ul>
          <li><b>Bottleneck / minimax paths</b> (<i>Path With Minimum Effort</i>, <i>Swim in Rising Water</i>): replace <code>dist[u] + w</code> with <code>max(dist[u], w)</code>. The same greedy proof works as long as the combine function never makes a path "better" by extending it.</li>
          <li><b>Maximum probability</b>: multiply probabilities and use a max-heap (or take <code>-log p</code> to get additive non-negative costs).</li>
          <li><b>Layered state</b> (<i>Cheapest Flights Within K Stops</i>, "at most K free edges"): run Dijkstra on <code>(vertex, stops_used)</code> states.</li>
          <li><b>Counting shortest paths</b>: keep <code>ways[v]</code>, reset it to <code>ways[u]</code> on a strict improvement and add <code>ways[u]</code> on a tie.</li>
          <li><b>Multi-source</b>: push all sources with distance 0 at the start.</li>
          <li><b>Grids</b>: cells are vertices, the four neighbours are edges with the cost of entering the neighbour.</li>
        </ul>
        <div class="callout"><b>Rule of thumb:</b> Dijkstra = "BFS where the queue is a heap". If you can describe a problem as BFS but with costs, that is Dijkstra.</div>`,
      },
    ],
    takeaways: [
      'Dijkstra is a greedy algorithm: repeatedly pop the unfinished vertex with the smallest tentative distance; that distance is now final.',
      'It requires <b>non-negative</b> edge weights. Negative edges silently break the correctness proof.',
      'Relaxation: <code>if dist[u] + w &lt; dist[v]</code> update <code>dist[v]</code> and push the new pair. Skip stale heap entries with <code>if d &gt; dist[u]: continue</code>.',
      'Time <code>O((V + E) log V)</code> with a binary heap; <code>O(V²)</code> with an array is better for dense graphs.',
      'The parent pointers form a shortest-path tree, so paths are reconstructed by walking parents back to the source.',
      'Many problems are Dijkstra in disguise: swap the "sum" for max (minimax), a product (probability) or run it on (vertex, state) pairs.',
    ],

    pseudocode: [
      'procedure dijkstra(G, s)',
      '  dist[v] ← ∞ for all v;  dist[s] ← 0',
      '  PQ ← min-heap containing (0, s)',
      '  while PQ is not empty',
      '    (d, u) ← PQ.pop()               // smallest tentative distance',
      '    if d > dist[u] then continue    // stale entry, skip',
      '    for each edge (u, v, w) in G',
      '      if dist[u] + w < dist[v] then',
      '        dist[v] ← dist[u] + w;  parent[v] ← u',
      '        PQ.push((dist[v], v))',
      '  return dist, parent',
    ],

    code: {
      python: `
import heapq

def dijkstra(graph, src):
    """graph: {u: [(v, w), ...]} with w >= 0. Returns (dist, parent)."""
    dist = {v: float('inf') for v in graph}
    parent = {src: None}
    dist[src] = 0
    pq = [(0, src)]                      # min-heap of (distance, vertex)
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:                  # stale entry: a better route was found later
            continue
        for v, w in graph[u]:
            if d + w < dist[v]:          # relaxation
                dist[v] = d + w
                parent[v] = u
                heapq.heappush(pq, (dist[v], v))
    return dist, parent

def path_to(parent, t):
    out = []
    while t is not None:
        out.append(t)
        t = parent.get(t)
    return out[::-1]

g = {
    'A': [('B', 4), ('C', 1)],
    'B': [('A', 4), ('C', 2), ('D', 5)],
    'C': [('A', 1), ('B', 2), ('D', 8)],
    'D': [('B', 5), ('C', 8)],
}
dist, parent = dijkstra(g, 'A')
print(dist)                       # {'A': 0, 'B': 3, 'C': 1, 'D': 8}
print(path_to(parent, 'D'))       # ['A', 'C', 'B', 'D']
assert dist == {'A': 0, 'B': 3, 'C': 1, 'D': 8}
assert path_to(parent, 'D') == ['A', 'C', 'B', 'D']
`,
      java: `
import java.util.*;

public class Main {
    // g[u] holds edges {v, w}. Weights must be non-negative.
    static long[] dijkstra(List<int[]>[] g, int src) {
        int n = g.length;
        long[] dist = new long[n];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[src] = 0;
        // min-heap of {distance, vertex}
        PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        pq.add(new long[]{0, src});
        while (!pq.isEmpty()) {
            long[] top = pq.poll();
            long d = top[0];
            int u = (int) top[1];
            if (d > dist[u]) continue;           // stale entry
            for (int[] e : g[u]) {
                int v = e[0], w = e[1];
                if (d + w < dist[v]) {           // relaxation (d is finite here, so no overflow)
                    dist[v] = d + w;
                    pq.add(new long[]{dist[v], v});
                }
            }
        }
        return dist;
    }

    @SuppressWarnings("unchecked")
    public static void main(String[] args) {
        int n = 4;
        List<int[]>[] g = new List[n];
        for (int i = 0; i < n; i++) g[i] = new ArrayList<>();
        int[][] edges = {{0, 1, 4}, {0, 2, 1}, {1, 2, 2}, {1, 3, 5}, {2, 3, 8}};
        for (int[] e : edges) {                  // undirected: add both directions
            g[e[0]].add(new int[]{e[1], e[2]});
            g[e[1]].add(new int[]{e[0], e[2]});
        }
        System.out.println(Arrays.toString(dijkstra(g, 0)));   // [0, 3, 1, 8]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// g[u] holds {v, w}. Weights must be non-negative.
vector<long long> dijkstra(const vector<vector<pair<int,int>>>& g, int src) {
    const long long INF = LLONG_MAX;
    vector<long long> dist(g.size(), INF);
    // min-heap of {distance, vertex}
    priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
    dist[src] = 0;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue;               // stale entry
        for (auto [v, w] : g[u]) {
            if (d + w < dist[v]) {               // relaxation
                dist[v] = d + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}

int main() {
    int n = 4;
    vector<vector<pair<int,int>>> g(n);
    vector<array<int,3>> edges = {{0,1,4},{0,2,1},{1,2,2},{1,3,5},{2,3,8}};
    for (auto& e : edges) {                      // undirected: both directions
        g[e[0]].push_back({e[1], e[2]});
        g[e[1]].push_back({e[0], e[2]});
    }
    for (long long x : dijkstra(g, 0)) cout << x << " ";   // 0 3 1 8
    cout << endl;
}
`,
    },

    complexity: [
      { label: 'Binary heap (lazy deletion)', time: 'O((V + E) log V)', space: 'O(V + E)', note: 'the standard choice for sparse graphs' },
      { label: 'Array scan for min', time: 'O(V²)', space: 'O(V)', note: 'best for dense graphs (E ≈ V²)' },
      { label: 'Fibonacci heap', time: 'O(E + V log V)', space: 'O(V)', note: 'asymptotically best, rarely used in practice' },
      { label: '0-1 BFS (weights 0/1)', time: 'O(V + E)', space: 'O(V)', note: 'deque instead of a heap' },
    ],
    complexityNote: '<p>Each vertex is finalized once; each edge causes at most one successful relaxation (hence one push). With lazy deletion the heap holds at most <code>E</code> items, and <code>log E ≤ 2 log V</code>, so the bound is <code>O((V + E) log V)</code>.</p>',

    viz: [
      {
        title: "Dijkstra's algorithm",
        legend: { done: 'distance is final', frontier: 'reached, not final yet', current: 'node being processed', path: 'edge in shortest-path tree', compare: 'edge being tried', dim: 'old (stale) queue entry' },
        inputs: [
          { name: 'edges', label: 'Undirected weighted edges (A-B 4, ...)', type: 'edges', default: 'A-B 4, A-C 2, B-C 1, B-D 5, C-D 8, C-E 10, D-E 2, D-F 6, E-F 3' },
          { name: 'src', label: 'Source node', type: 'string', default: 'A' },
        ],
        presets: [
          { label: 'Classic', values: { edges: 'A-B 4, A-C 2, B-C 1, B-D 5, C-D 8, C-E 10, D-E 2, D-F 6, E-F 3', src: 'A' } },
          { label: 'Long way wins', values: { edges: 'A-B 1, B-C 1, C-D 1, A-D 10, D-E 2', src: 'A' } },
          { label: 'Unreachable island', values: { edges: 'A-B 3, B-C 2, D-E 1', src: 'A' } },
          { label: 'Start in the middle', values: { edges: 'A-B 7, B-C 3, C-D 4, D-E 2, B-E 9, A-E 20', src: 'C' } },
        ],
        random: () => {
          const n = util.randInt(5, 7);
          const ids = 'ABCDEFGH'.slice(0, n).split('');
          const es = [];
          for (let i = 1; i < n; i++) es.push(ids[util.randInt(0, i - 1)] + '-' + ids[i] + ' ' + util.randInt(1, 9));
          for (let k = 0; k < n; k++) {
            const a = util.randInt(0, n - 1), b = util.randInt(0, n - 1);
            if (a !== b) es.push(ids[a] + '-' + ids[b] + ' ' + util.randInt(1, 9));
          }
          return { edges: es.join(', '), src: 'A' };
        },
        run: function* ({ edges, src }) {
          src = String(src).trim();
          if (edges.length < 1 || edges.length > 18) throw new Error('Use 1 to 18 edges.');
          if (edges.some((e) => e.w < 0)) throw new Error('Dijkstra needs non-negative weights. Use Bellman-Ford for negative edges.');
          const { ids, adj } = build(edges, src, false);
          if (ids.length > 9) throw new Error('Use at most 9 nodes.');
          const gn = gnodes(ids);
          const dist = {}, parent = {}, done = {};
          ids.forEach((v) => { dist[v] = Infinity; });
          dist[src] = 0;
          let pq = [[0, src]];
          let cur = null, relaxKey = null;

          const view = () => {
            const ns = {}, es = {}, notes = {}, ks = {}, qs = {};
            ids.forEach((v) => {
              if (done[v]) { ns[v] = 'done'; ks[v] = 'done'; }
              else if (dist[v] < Infinity) { ns[v] = 'frontier'; ks[v] = 'frontier'; }
              notes[v] = 'd=' + fmt(dist[v]);
            });
            if (cur) { ns[cur] = 'current'; ks[cur] = 'current'; }
            Object.keys(parent).forEach((v) => { es[parent[v] + '-' + v] = 'path'; });
            if (relaxKey) es[relaxKey] = 'compare';
            const sorted = pq.slice().sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
            sorted.forEach((p, i) => { if (p[0] > dist[p[1]] || done[p[1]]) qs[i] = 'dim'; });
            const data = {};
            ids.forEach((v) => { data[v] = fmt(dist[v]); });
            return [
              { kind: 'graph', label: 'Graph (green = shortest-path tree)', nodes: gn, edges, weighted: true, directed: false, nodeStates: ns, edgeStates: es, nodeNotes: notes },
              { kind: 'queue', label: 'Priority queue, smallest first (grey = stale)', items: sorted.map((p) => p[1] + ':' + p[0]), states: qs },
              { kind: 'kv', label: 'dist[ ]', data, states: ks, keyLabel: 'node', valueLabel: 'dist' },
            ];
          };

          yield { line: [2, 3], msg: `Start ${src} costs 0, everything else is unknown (∞).`, vars: { src }, views: view() };
          while (pq.length) {
            pq.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1));
            const [d, u] = pq.shift();
            relaxKey = null;
            if (d > dist[u]) {
              cur = null;
              yield { line: 6, msg: `Skip (${d}, ${u}): we already found a cheaper way (${dist[u]}).`, vars: { d, u, 'dist[u]': dist[u] }, views: view() };
              continue;
            }
            cur = u;
            done[u] = true;
            yield { line: 5, msg: `Closest unfinished node is ${u} at ${d}. Its distance is now <b>final</b>.`, vars: { d, u }, views: view() };
            for (const { to: v, w } of adj[u]) {
              relaxKey = u + '-' + v;
              if (done[v]) {
                yield { line: [7, 8], msg: `${u}-${v} (cost ${w}): ${v} is already final. Skip.`, vars: { u, v, w, 'dist[v]': fmt(dist[v]) }, views: view() };
                continue;
              }
              const cand = dist[u] + w;
              if (cand < dist[v]) {
                const old = dist[v];
                dist[v] = cand;
                parent[v] = u;
                pq.push([cand, v]);
                yield { line: [8, 9, 10], msg: `${u}-${v} (cost ${w}): ${dist[u]} + ${w} = ${cand}, better than ${fmt(old)}. Update ${v} to ${cand}.`, vars: { u, v, w, 'dist[v]': cand }, views: view() };
              } else {
                yield { line: [7, 8], msg: `${u}-${v} (cost ${w}): ${dist[u]} + ${w} = ${cand}, not better than ${fmt(dist[v])}. Keep it.`, vars: { u, v, w, 'dist[v]': fmt(dist[v]) }, views: view() };
              }
            }
            relaxKey = null;
          }
          cur = null;
          relaxKey = null;
          const out = ids.map((v) => v + '=' + fmt(dist[v])).join(', ');
          yield { line: 11, msg: `Done. Cheapest costs from ${src}: ${out}. ∞ means unreachable.`, vars: { src }, views: view() };
        },
      },
    ],

    quiz: [
      {
        q: 'Why does Dijkstra fail when the graph has a negative edge weight?',
        options: [
          'The heap cannot store negative numbers',
          'A vertex popped as "closest" might later be reached more cheaply through a negative edge, so its distance is not actually final',
          'It would loop forever',
          'Negative edges make the graph disconnected',
        ],
        answer: 1,
        explain: 'The correctness proof relies on "extending a path never makes it cheaper". A negative edge violates that, so a finalized distance can still be beaten. The algorithm terminates but gives wrong answers.',
      },
      {
        q: 'In the heap-based implementation, what does <code>if d &gt; dist[u]: continue</code> do?',
        options: [
          'Detects a negative cycle',
          'Stops the algorithm early when the target is found',
          'Prevents the same edge from being relaxed twice in one direction',
          'Skips stale heap entries that were superseded by a shorter distance pushed later',
        ],
        answer: 3,
        explain: 'Heaps lack decrease-key, so improved distances are pushed as new entries and the old, larger ones stay behind. When they pop, d is larger than dist[u] and they must be ignored.',
      },
      {
        q: 'What is the time complexity of Dijkstra with a binary heap on a graph with V vertices and E edges?',
        options: ['O(V + E)', 'O(V · E)', 'O((V + E) log V)', 'O(V³)'],
        answer: 2,
        explain: 'Each edge causes at most one successful relaxation and so at most one push; every push/pop costs O(log V). Total O((V + E) log V).',
      },
      {
        q: 'Source A, undirected edges A-B 2, A-C 5, B-C 2, C-D 1. What is the final distance to D?',
        options: ['5', '4', '6', '8'],
        answer: 0,
        explain: 'The best route to C is A→B→C = 2 + 2 = 4, not the direct edge of 5. Then C→D adds 1, so dist[D] = 5.',
      },
      {
        q: 'Which problem is best solved with a 0-1 BFS (deque) rather than a full Dijkstra?',
        options: [
          'Edge weights are arbitrary positive integers up to 10^9',
          'Edge weights are only 0 or 1',
          'The graph has negative edges',
          'You need all-pairs shortest paths',
        ],
        answer: 1,
        explain: 'With weights in {0,1}, push the neighbour to the front of a deque for a 0-edge and to the back for a 1-edge; the deque stays sorted by distance, giving O(V + E) with no heap.',
      },
      {
        q: 'For a very dense graph (E close to V²), which Dijkstra implementation is usually fastest?',
        options: [
          'Binary heap, O((V+E) log V)',
          'Bellman-Ford, O(VE)',
          'Array scan for the minimum, O(V²)',
          'BFS, O(V + E)',
        ],
        answer: 2,
        explain: 'With E ≈ V² the heap version costs about V² log V, while scanning an array for the minimum each round is a clean O(V²) with tiny constants.',
      },
      {
        q: 'In "Path With Minimum Effort" (cost of a path = largest height difference between consecutive cells) how do you adapt Dijkstra?',
        options: [
          'Use <code>max(dist[u], w)</code> as the candidate distance',
          'Use <code>dist[u] + w</code> as usual',
          'Use BFS because costs are equal',
          'Run Floyd-Warshall',
        ],
        answer: 0,
        explain: 'The path cost is a bottleneck (max) instead of a sum. Because extending a path can never decrease a max, the greedy proof still holds; only the combine step changes.',
      },
      {
        q: 'When is a vertex\'s distance guaranteed to be final?',
        options: [
          'As soon as it is first discovered (pushed)',
          'After all its neighbours have been pushed',
          'Only after the heap becomes empty',
          'When it is popped from the heap with a non-stale entry',
        ],
        answer: 3,
        explain: 'A vertex may be pushed several times with decreasing distances. Only when its entry is the minimum of the heap (and not stale) can no cheaper route exist, given non-negative weights.',
      },
    ],

    problems: [
      { title: 'Network Delay Time', url: 'https://leetcode.com/problems/network-delay-time/', difficulty: 'Medium', note: 'Textbook Dijkstra: answer is max of dist, or -1 if any node is unreachable.' },
      { title: 'Path With Minimum Effort', url: 'https://leetcode.com/problems/path-with-minimum-effort/', difficulty: 'Medium', note: 'Grid + minimax cost: use max(dist[u], diff) instead of a sum.' },
      { title: 'Path with Maximum Probability', url: 'https://leetcode.com/problems/path-with-maximum-probability/', difficulty: 'Medium', note: 'Max-heap with products, or Dijkstra on -log(p).' },
      { title: 'Number of Ways to Arrive at Destination', url: 'https://leetcode.com/problems/number-of-ways-to-arrive-at-destination/', difficulty: 'Medium', note: 'Dijkstra plus a ways[] counter: reset on strict improvement, add on ties.' },
      { title: 'Cheapest Flights Within K Stops', url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/', difficulty: 'Medium', note: 'State is (city, stops). A distance-only Dijkstra is wrong; track the stops too (or use Bellman-Ford rounds).' },
      { title: 'Swim in Rising Water', url: 'https://leetcode.com/problems/swim-in-rising-water/', difficulty: 'Hard', note: 'Minimax path on a grid: Dijkstra with max().' },
      { title: 'Minimum Cost to Reach Destination in Time', url: 'https://leetcode.com/problems/minimum-cost-to-reach-destination-in-time/', difficulty: 'Hard', note: 'Two resources: state (city, time), minimize fee.' },
    ],
  });

  // ---------------------------------------------------------------------------------------------
  DSA.topic({
    id: 'bellman-ford',
    title: 'Bellman-Ford',
    level: 'intermediate',
    minutes: 50,
    summary: 'Single-source shortest paths that tolerates negative edges: relax every edge V-1 times, then one more pass detects negative cycles.',
    tags: ['graph', 'shortest path', 'negative weights', 'dynamic programming', 'negative cycle'],
    prereqs: ['dijkstra'],

    glance: {
      idea: 'Shortest paths even with <b>negative</b> edges: sweep over <i>all</i> edges V−1 times (V = number of nodes), improving distances each time. One extra sweep that still improves means a negative cycle.',
      analogy: 'rumours spreading: each round, everyone passes their best news one step further along.',
      steps: [
        'Set <code>dist[start] = 0</code>, everything else ∞.',
        'Repeat V−1 times: for every edge <code>u→v</code> with weight w, if <code>dist[u] + w &lt; dist[v]</code> then update <code>dist[v]</code>.',
        'If a round changes nothing, stop early.',
        'Do one more sweep. If any edge still improves, there is a <dfn title="a loop whose weights add up below zero; going round forever keeps getting cheaper">negative cycle</dfn>.',
      ],
      when: [
        'Edge weights can be <b>negative</b> (profit, refunds, temperature drops).',
        '"Detect a negative cycle" or "arbitrage" (use −log of the rate).',
        '"At most K edges / stops": run exactly K rounds on a copy.',
      ],
      gotchas: [
        'Skip edges whose source is ∞, or ∞ + w gives nonsense.',
        'Undirected graph with a negative edge is automatically a negative cycle.',
        'For K-stop limits, relax from a <b>copy</b> of last round, not in place.',
        'Slow: O(V·E). Prefer Dijkstra when weights are not negative.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Shortest paths when some edges are negative.</p><div class="eg">A→B costs 4     B→C costs -2     A→C costs 5</div><p>A negative edge is like a discount. Dijkstra gets fooled by it, so we need a calmer method.</p>` },
      { title: 'The key idea: just keep trying', html: `<p>Don't be clever. Look at <b>every</b> edge, and if it gives a cheaper route, take it. Then do the whole sweep again.</p><p>Let V = number of places. A shortest path never visits a place twice, so it has at most <b>V−1</b> roads. That means V−1 sweeps are always enough.</p>` },
      { title: 'Trace it', html: `<p>Edges are checked in this order: A→B, B→C, A→C.</p><div class="eg">start: A=0, B=∞, C=∞
sweep 1: A→B: B=4
         B→C: C=4-2=2
         A→C: 5 is not better than 2
sweep 2: nothing changes → stop</div>` },
      { title: 'Why V−1 sweeps?', html: `<p>After sweep 1, every path with <b>1 edge</b> is correct. After sweep 2, every path with 2 edges, and so on.</p><p>So after V−1 sweeps, even the longest useful path is right. Edge order only changes how <i>fast</i> it settles.</p>` },
      { title: 'The tricky part: negative cycles', html: `<div class="eg">A→B 1,  B→C -3,  C→A 1   (total = -1)</div><p>Going around this loop makes you cheaper every lap, so no "shortest" answer exists.</p><p>Run one extra sweep. If anything still improves, a negative cycle exists.</p>` },
      { title: 'Cost and summary', html: `<p>V = places, E = roads. V−1 sweeps × E roads each = <b>O(V·E)</b>. With 1,000 places and 5,000 roads that is up to 5 million checks. Slower than Dijkstra, but it handles negatives and spots cycles.</p><p>Remember: <b>relax everything, V−1 times.</b> Watch the pass counter in the visualizer.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: be patient instead of clever',
        html: `<p>Dijkstra is clever: it commits to the closest vertex and never looks back. That cleverness needs non-negative weights. Bellman-Ford is the patient, brute-force cousin: it does not try to decide <i>which</i> vertex to finalize. Instead it repeatedly sweeps over <b>all edges</b> and applies the same relaxation rule, "if <code>dist[u] + w &lt; dist[v]</code> improve <code>dist[v]</code>", until nothing improves.</p>
        <p>Why does that work? Think in terms of <b>number of edges</b>. A shortest path (without cycles) in a graph with <code>V</code> vertices uses at most <code>V - 1</code> edges. Claim: <b>after pass <code>k</code>, <code>dist[v]</code> is at most the length of the best path to <code>v</code> that uses at most <code>k</code> edges.</b> Pass 1 settles every vertex one edge from the source, pass 2 every vertex two edges away, and so on. Even if the edges are processed in the worst possible order, information still travels at least one edge per pass. After <code>V - 1</code> passes all shortest paths are known.</p>
        <p>This is secretly <b>dynamic programming</b>: <code>D_k[v] = min(D_{k-1}[v], min over edges (u,v) of D_{k-1}[u] + w)</code>, where <code>D_k</code> means "best cost using at most k edges".</p>`,
      },
      {
        h: 'The algorithm and a worked example',
        html: `<ol>
          <li><code>dist[s] = 0</code>, all others <code>∞</code>.</li>
          <li>Repeat up to <code>V - 1</code> times: for every edge <code>(u, v, w)</code>, if <code>dist[u] + w &lt; dist[v]</code> then update <code>dist[v]</code> and <code>parent[v]</code>. If a whole pass changes nothing, stop early.</li>
          <li><b>Detection pass</b> (pass number <code>V</code>): if any edge can <i>still</i> be relaxed, a negative cycle is reachable from <code>s</code>.</li>
        </ol>
        <p>Default visualizer input (directed), source <code>A</code>, edges listed in a deliberately bad order: <code>D&gt;E 2, C&gt;D 3, B&gt;C -2, A&gt;B 4, A&gt;C 5</code>.</p>
        <table>
          <tr><th>Pass</th><th>Edges that improve something</th><th>dist (A,B,C,D,E)</th></tr>
          <tr><td>1</td><td>A&gt;B: B=4. A&gt;C: C=5. (D&gt;E, C&gt;D, B&gt;C came earlier in the list, when their tails were still ∞)</td><td>0, 4, 5, ∞, ∞</td></tr>
          <tr><td>2</td><td>C&gt;D: D=8. B&gt;C: 4-2=2 &lt; 5, so C=2</td><td>0, 4, 2, 8, ∞</td></tr>
          <tr><td>3</td><td>D&gt;E: E=10. C&gt;D: 2+3=5 &lt; 8, so D=5</td><td>0, 4, 2, 5, 10</td></tr>
          <tr><td>4</td><td>D&gt;E: 5+2=7 &lt; 10, so E=7</td><td>0, 4, 2, 5, 7</td></tr>
          <tr><td>detect</td><td>nothing improves, so no negative cycle</td><td>0, 4, 2, 5, 7</td></tr>
        </table>
        <p>With five vertices we need all four passes because the edge order is the worst case (each pass moves the "front" by only one edge). If the edges were sorted along the shortest path, one pass would suffice. That is why the early-exit flag matters in practice.</p>`,
      },
      {
        h: 'Correctness and negative cycles',
        html: `<p><b>Path-relaxation property:</b> if <code>s = v0 → v1 → ... → vk</code> is a shortest path, and the edges of that path are relaxed in order (possibly interleaved with other relaxations), then <code>dist[vk] = δ(s, vk)</code>. A single pass over all edges relaxes <code>v0→v1</code>, <code>v1→v2</code>, ... in <i>some</i> order, so at least one new edge of the path is covered per pass. A simple shortest path has at most <code>V - 1</code> edges, so <code>V - 1</code> passes suffice.</p>
        <p><b>Negative cycle.</b> A cycle whose edge weights sum to a negative number lets you lower the cost forever by going around it. If such a cycle is reachable from <code>s</code>, shortest distances are not defined (they are <code>-∞</code>). If there is <i>no</i> negative cycle, <code>V - 1</code> passes reach the fixed point and the <code>V</code>-th pass changes nothing. If the V-th pass still finds an improvement, a reachable negative cycle must exist.</p>
        <div class="callout"><b>Recovering the cycle:</b> when edge <code>(u, v)</code> still relaxes in pass <code>V</code>, set <code>parent[v] = u</code> and walk <code>parent</code> pointers <code>V</code> times from <code>v</code>. You land inside the cycle; walk once more around it to list its vertices. The visualizer does this and highlights the cycle in red.</div>
        <p>Remember "reachable from <code>s</code>": a negative cycle in a part of the graph the source cannot reach is never relaxed (<code>dist[u]</code> stays <code>∞</code>), so it is correctly ignored.</p>`,
      },
      {
        h: 'Edge cases, bugs and optimisations',
        html: `<ul>
          <li><b>Do not relax from <code>∞</code>.</b> With <code>float('inf')</code> the arithmetic is safe, but with <code>Integer.MAX_VALUE</code> the sum overflows. Always check <code>dist[u] != INF</code> first.</li>
          <li><b>Undirected graph with a negative edge</b> is automatically a negative cycle (go back and forth along it). Bellman-Ford needs <i>directed</i> edges to be useful with negative weights.</li>
          <li><b>Early exit</b> when a pass makes no change; this makes the typical running time much better than <code>V·E</code>.</li>
          <li><b>SPFA</b> (queue-based Bellman-Ford) only re-examines edges of vertices whose distance just changed. It is fast on average but still <code>O(VE)</code> in the worst case and attackable by adversarial tests.</li>
          <li><b>"At most K edges" problems</b> (Cheapest Flights Within K Stops): run exactly <code>K + 1</code> passes, and in each pass relax from a <i>copy</i> of the previous pass' distances. Otherwise one pass could use several new edges at once and exceed the limit.</li>
          <li><b>Counting passes off by one:</b> <code>V - 1</code> relaxation passes, plus one extra pass only for detection.</li>
        </ul>`,
      },
      {
        h: 'Bellman-Ford versus Dijkstra, and when to reach for it',
        html: `<table>
          <tr><th></th><th>Dijkstra</th><th>Bellman-Ford</th></tr>
          <tr><td>Negative edges</td><td>No (wrong answers)</td><td>Yes</td></tr>
          <tr><td>Negative cycles</td><td>Not detected</td><td>Detected</td></tr>
          <tr><td>Time</td><td>O((V+E) log V)</td><td>O(V·E)</td></tr>
          <tr><td>Idea</td><td>greedy, finalize closest</td><td>DP over number of edges</td></tr>
          <tr><td>Input form</td><td>adjacency list + heap</td><td>just a list of edges</td></tr>
        </table>
        <p><b>How to spot it in interviews:</b></p>
        <ul>
          <li>The statement mentions <b>negative weights, debts, refunds, or "profit"</b>.</li>
          <li><b>"Detect arbitrage"</b>: take <code>-log(rate)</code> for each currency exchange; an arbitrage loop is exactly a negative cycle.</li>
          <li>There is a hard limit on the <b>number of edges/stops</b> (K stops, at most K moves): the DP-by-edge-count view fits perfectly.</li>
          <li><b>Difference constraints</b> (<code>x_j - x_i ≤ c</code>) turn into a graph; feasibility is "no negative cycle".</li>
          <li>Constraints are small (<code>V·E</code> around 10^7) and the code must be tiny.</li>
        </ul>
        <p>If weights are non-negative, Dijkstra is the right default; use Bellman-Ford only when you must.</p>`,
      },
    ],
    takeaways: [
      'Relax every edge, repeat <code>V - 1</code> times. After pass <code>k</code>, every shortest path with at most <code>k</code> edges is correct.',
      'It handles <b>negative edge weights</b>; Dijkstra does not.',
      'One extra pass: if any edge still relaxes, a negative cycle is reachable from the source and distances are undefined.',
      'Add an early exit: stop when a pass changes nothing.',
      'Time <code>O(V·E)</code>, space <code>O(V)</code>. For "at most K edges" limits, run K+1 passes using a copy of last pass\'s distances.',
    ],

    pseudocode: [
      'procedure bellmanFord(G, s)',
      '  dist[v] ← ∞ for all v;  dist[s] ← 0',
      '  repeat V-1 times',
      '    changed ← false',
      '    for each edge (u, v, w)',
      '      if dist[u] + w < dist[v] then',
      '        dist[v] ← dist[u] + w;  parent[v] ← u',
      '        changed ← true',
      '    if not changed then break',
      '  for each edge (u, v, w)            // detection pass',
      '    if dist[u] + w < dist[v] then return "negative cycle"',
      '  return dist',
    ],

    code: {
      python: `
def bellman_ford(n, edges, src):
    """edges: list of (u, v, w), vertices 0..n-1. Returns dist, or None if a
    negative cycle is reachable from src."""
    INF = float('inf')
    dist = [INF] * n
    dist[src] = 0
    for _ in range(n - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] != INF and dist[u] + w < dist[v]:   # relaxation
                dist[v] = dist[u] + w
                changed = True
        if not changed:                                    # early exit
            break
    for u, v, w in edges:                                  # detection pass
        if dist[u] != INF and dist[u] + w < dist[v]:
            return None
    return dist

# vertices: A=0 B=1 C=2 D=3 E=4
edges = [(3, 4, 2), (2, 3, 3), (1, 2, -2), (0, 1, 4), (0, 2, 5)]
print(bellman_ford(5, edges, 0))                   # [0, 4, 2, 5, 7]
assert bellman_ford(5, edges, 0) == [0, 4, 2, 5, 7]

cycle = [(0, 1, 1), (1, 2, -3), (2, 0, 1)]          # total weight -1
assert bellman_ford(3, cycle, 0) is None
`,
      java: `
import java.util.*;

public class Main {
    // edges[i] = {u, v, w}. Returns null if a negative cycle is reachable from src.
    static long[] bellmanFord(int n, int[][] edges, int src) {
        final long INF = Long.MAX_VALUE;
        long[] dist = new long[n];
        Arrays.fill(dist, INF);
        dist[src] = 0;
        for (int pass = 0; pass < n - 1; pass++) {
            boolean changed = false;
            for (int[] e : edges) {
                int u = e[0], v = e[1], w = e[2];
                if (dist[u] != INF && dist[u] + w < dist[v]) {   // relaxation
                    dist[v] = dist[u] + w;
                    changed = true;
                }
            }
            if (!changed) break;                                  // early exit
        }
        for (int[] e : edges) {                                   // detection pass
            if (dist[e[0]] != INF && dist[e[0]] + e[2] < dist[e[1]]) return null;
        }
        return dist;
    }

    public static void main(String[] args) {
        int[][] edges = {{3, 4, 2}, {2, 3, 3}, {1, 2, -2}, {0, 1, 4}, {0, 2, 5}};
        System.out.println(Arrays.toString(bellmanFord(5, edges, 0)));  // [0, 4, 2, 5, 7]
        int[][] cyc = {{0, 1, 1}, {1, 2, -3}, {2, 0, 1}};
        System.out.println(bellmanFord(3, cyc, 0) == null);             // true
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

struct Edge { int u, v; long long w; };

// Returns false if a negative cycle is reachable from src.
bool bellmanFord(int n, const vector<Edge>& edges, int src, vector<long long>& dist) {
    const long long INF = LLONG_MAX;
    dist.assign(n, INF);
    dist[src] = 0;
    for (int pass = 0; pass < n - 1; pass++) {
        bool changed = false;
        for (auto& e : edges) {
            if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v]) {   // relaxation
                dist[e.v] = dist[e.u] + e.w;
                changed = true;
            }
        }
        if (!changed) break;                                          // early exit
    }
    for (auto& e : edges)                                             // detection pass
        if (dist[e.u] != INF && dist[e.u] + e.w < dist[e.v]) return false;
    return true;
}

int main() {
    vector<Edge> edges = {{3,4,2},{2,3,3},{1,2,-2},{0,1,4},{0,2,5}};
    vector<long long> dist;
    bool ok = bellmanFord(5, edges, 0, dist);
    cout << ok << ": ";
    for (long long d : dist) cout << d << " ";    // 1: 0 4 2 5 7
    cout << endl;
}
`,
    },

    complexity: [
      { label: 'Worst case', time: 'O(V · E)', space: 'O(V)', note: 'V-1 passes over E edges, plus one detection pass' },
      { label: 'With early exit, good edge order', time: 'O(E) to O(k·E)', space: 'O(V)', note: 'k = number of passes until nothing changes' },
      { label: 'SPFA (queue-based)', time: 'O(E) average, O(V·E) worst', space: 'O(V)', note: 'relax only from vertices that just improved' },
    ],
    complexityNote: '<p>The DP view: <code>D_k[v]</code> = cheapest cost to reach <code>v</code> with at most <code>k</code> edges. There are <code>V</code> layers and each is computed by scanning <code>E</code> edges, hence <code>O(V·E)</code>. Space is <code>O(V)</code> because layer <code>k</code> can overwrite layer <code>k-1</code> (and doing so only helps convergence).</p>',

    viz: [
      {
        title: 'Bellman-Ford on a directed graph',
        legend: { frontier: 'reached, distance known', done: 'start node', current: 'edge starts here', compare: 'edge being tried', path: 'best parent edge so far', error: 'on a negative cycle' },
        inputs: [
          { name: 'edges', label: 'Directed edges, input order matters (A>B 4, ...)', type: 'edges', default: 'D>E 2, C>D 3, B>C -2, A>B 4, A>C 5' },
          { name: 'src', label: 'Source node', type: 'string', default: 'A' },
        ],
        presets: [
          { label: 'Worst edge order (4 passes)', values: { edges: 'D>E 2, C>D 3, B>C -2, A>B 4, A>C 5', src: 'A' } },
          { label: 'Good edge order (early exit)', values: { edges: 'A>B 4, A>C 5, B>C -2, C>D 3, D>E 2', src: 'A' } },
          { label: 'Negative cycle', values: { edges: 'A>B 1, B>C -3, C>A 1, C>D 2', src: 'A' } },
          { label: 'Unreachable negative cycle', values: { edges: 'A>B 2, B>C 1, D>E -2, E>D 1', src: 'A' } },
        ],
        random: () => {
          const n = util.randInt(5, 6);
          const ids = 'ABCDEFGH'.slice(0, n).split('');
          const es = [];
          // forward edges only (i<j) with some negative weights: never a cycle
          for (let i = 1; i < n; i++) es.push(ids[util.randInt(0, i - 1)] + '>' + ids[i] + ' ' + util.randInt(-3, 8));
          for (let k = 0; k < n - 1; k++) {
            const a = util.randInt(0, n - 2), b = util.randInt(a + 1, n - 1);
            es.push(ids[a] + '>' + ids[b] + ' ' + util.randInt(-3, 8));
          }
          return { edges: util.shuffle(es).join(', '), src: 'A' };
        },
        run: function* ({ edges, src }) {
          src = String(src).trim();
          if (edges.length < 1 || edges.length > 14) throw new Error('Use 1 to 14 edges.');
          const { ids } = build(edges, src, true);
          if (ids.length > 8) throw new Error('Use at most 8 nodes.');
          const V = ids.length;
          const gn = gnodes(ids);
          const dist = {}, parent = {};
          ids.forEach((v) => { dist[v] = Infinity; });
          dist[src] = 0;
          let cur = null, cyc = null, label = '';

          const view = () => {
            const ns = {}, es = {}, notes = {}, ks = {};
            ids.forEach((v) => {
              if (dist[v] < Infinity) { ns[v] = 'frontier'; }
              notes[v] = 'd=' + fmt(dist[v]);
            });
            ns[src] = 'done';
            Object.keys(parent).forEach((v) => { es[parent[v] + '-' + v] = 'path'; });
            if (cur) { es[cur.from + '-' + cur.to] = 'compare'; ns[cur.from] = 'current'; }
            if (cyc) cyc.forEach((v, i) => { ns[v] = 'error'; es[v + '-' + cyc[(i + 1) % cyc.length]] = 'error'; });
            const data = {};
            ids.forEach((v) => { data[v] = fmt(dist[v]); if (cyc && cyc.includes(v)) ks[v] = 'error'; });
            return [
              { kind: 'graph', label: 'Graph (green = current parent edges)', nodes: gn, edges, weighted: true, directed: true, nodeStates: ns, edgeStates: es, nodeNotes: notes },
              { kind: 'kv', label: 'dist[ ]', data, states: ks, keyLabel: 'node', valueLabel: 'dist' },
              { kind: 'text', html: label },
            ];
          };

          label = `V = ${V}, so at most <b>${V - 1}</b> relaxation passes, then one detection pass.`;
          yield { line: 2, msg: `Start ${src} costs 0, others unknown (∞). ${V} nodes, ${edges.length} edges.`, vars: { V, E: edges.length }, views: view() };

          let negEdge = null;
          for (let pass = 1; pass <= V - 1; pass++) {
            let changed = false;
            label = `Pass <b>${pass}</b> of at most ${V - 1}: every edge is tried once, in input order.`;
            cur = null;
            yield { line: [3, 4], msg: `Round ${pass}: try every edge once.`, vars: { pass, changed }, views: view() };
            for (const e of edges) {
              cur = e;
              if (dist[e.from] === Infinity) {
                yield { line: [5, 6], msg: `${e.from}→${e.to} (${e.w}): ${e.from} is not reached yet. Skip.`, vars: { pass, u: e.from, v: e.to, changed }, views: view() };
              } else if (dist[e.from] + e.w < dist[e.to]) {
                const old = dist[e.to];
                dist[e.to] = dist[e.from] + e.w;
                parent[e.to] = e.from;
                changed = true;
                yield { line: [6, 7, 8], msg: `${e.from}→${e.to} (${e.w}): ${dist[e.from]} + ${e.w} = ${dist[e.to]}, better than ${fmt(old)}. Update.`, vars: { pass, u: e.from, v: e.to, changed }, views: view() };
              } else {
                yield { line: [5, 6], msg: `${e.from}→${e.to} (${e.w}): ${dist[e.from]} + ${e.w} = ${dist[e.from] + e.w}, not better than ${fmt(dist[e.to])}.`, vars: { pass, u: e.from, v: e.to, changed }, views: view() };
              }
            }
            cur = null;
            if (!changed) {
              label = `Pass ${pass} changed nothing: distances have converged, so we can stop early.`;
              yield { line: 9, msg: `Round ${pass} changed nothing. All done, stop early.`, vars: { pass, changed }, views: view() };
              break;
            }
            label = `Pass ${pass} improved at least one distance, so continue.`;
            yield { line: 9, msg: `Round ${pass} improved something. Try another round.`, vars: { pass, changed }, views: view() };
          }

          label = 'Detection pass: any edge that can still be relaxed proves a negative cycle.';
          yield { line: 10, msg: 'Extra check: if any edge still improves, there is a negative cycle.', vars: {}, views: view() };
          for (const e of edges) {
            cur = e;
            if (dist[e.from] !== Infinity && dist[e.from] + e.w < dist[e.to]) { negEdge = e; break; }
            yield { line: [10, 11], msg: `${e.from}→${e.to} (${e.w}) cannot improve. Good.`, vars: { u: e.from, v: e.to }, views: view() };
          }
          if (negEdge) {
            const e = negEdge;
            parent[e.to] = e.from;
            let x = e.to;
            for (let i = 0; i < V && parent[x] !== undefined; i++) x = parent[x];
            const cycle = [x];
            for (let y = parent[x], g = 0; y !== undefined && y !== x && g < V; y = parent[y], g++) cycle.push(y);
            cycle.reverse();
            cyc = cycle.length > 1 || edges.some((q) => q.from === x && q.to === x) ? cycle : null;
            cur = e;
            label = 'Negative cycle reachable from the source: shortest distances are undefined (−∞).';
            yield { line: 11, msg: `${e.from}→${e.to} still improves after ${V - 1} rounds: <b>negative cycle</b>${cyc ? ': ' + cycle.join(' → ') + ' → ' + cycle[0] : ''}.`, vars: { u: e.from, v: e.to }, views: view() };
            return;
          }
          cur = null;
          label = 'No edge relaxes: all distances are final.';
          const out = ids.map((v) => v + '=' + fmt(dist[v])).join(', ');
          yield { line: 12, msg: `No negative cycle. Costs from ${src}: ${out}.`, vars: {}, views: view() };
        },
      },
    ],

    quiz: [
      {
        q: 'After pass k of Bellman-Ford, what is guaranteed about <code>dist[v]</code>?',
        options: [
          'It is the exact shortest distance for every vertex',
          'It is at most the cost of the best path to v that uses at most k edges',
          'It is at least the true shortest distance of every vertex',
          'The k closest vertices are final',
        ],
        answer: 1,
        explain: 'Each pass extends every known path by (at least) one edge, so after k passes all paths with at most k edges are accounted for. (Distances are never below the truth, but that is not the useful guarantee.)',
      },
      {
        q: 'How many relaxation passes are enough for a graph with V vertices and no negative cycle?',
        options: ['V - 1', 'V', 'E', 'log V'],
        answer: 0,
        explain: 'A simple shortest path has at most V - 1 edges, and each pass covers at least one more edge of every such path.',
      },
      {
        q: 'How does Bellman-Ford detect a negative cycle?',
        options: [
          'dist[source] becomes negative',
          'The heap runs out of vertices',
          'Some edge can still be relaxed during pass number V',
          'Two vertices get the same distance',
        ],
        answer: 2,
        explain: 'Without negative cycles everything converges within V - 1 passes. An improvement in pass V is only possible if a path can keep getting cheaper, i.e. a reachable negative cycle exists.',
      },
      {
        q: 'What is the time complexity of Bellman-Ford?',
        options: ['O(V + E)', 'O(E log V)', 'O(V · E)', 'O(V³)'],
        answer: 2,
        explain: 'Up to V - 1 passes (plus one detection pass), each scanning all E edges.',
      },
      {
        q: 'Directed edges: A>B 5, B>C -3, A>C 4, source A. After a full correct run, what is dist[C]?',
        options: ['2', '1', '4', '-3'],
        answer: 0,
        explain: 'A→B→C costs 5 + (-3) = 2, which beats the direct edge A→C = 4. So dist[C] = 2.',
      },
      {
        q: 'In "Cheapest Flights Within K Stops" you use Bellman-Ford with K + 1 passes. Why must each pass relax using a COPY of the previous pass\'s distances?',
        options: [
          'To save memory',
          'So that one pass cannot chain several new edges together and exceed the K-stop limit',
          'To detect negative cycles',
          'Because Python lists are immutable',
        ],
        answer: 1,
        explain: 'Updating in place lets a single pass use edge1 then edge2 (since dist[u] was just improved), effectively using more than one edge per pass. A copy keeps "pass k = paths of at most k edges" exact.',
      },
      {
        q: 'Which statement about an <i>undirected</i> graph that contains a negative-weight edge is true?',
        options: [
          'Bellman-Ford handles it exactly like a directed graph',
          'Dijkstra still works if the negative edge is small',
          'It always contains a negative cycle (walk back and forth over the edge)',
          'It has no shortest paths at all, even between unrelated vertices',
        ],
        answer: 2,
        explain: 'An undirected edge acts as two directed edges. Going u→v→u costs 2w &lt; 0 for negative w, so a negative cycle exists wherever that edge is reachable.',
      },
      {
        q: 'Currency exchange rates form a graph. How do you detect an arbitrage opportunity with Bellman-Ford?',
        options: [
          'Use the rates directly as weights and look for the shortest path',
          'Use weights 1/rate and run Dijkstra',
          'Arbitrage cannot be modelled with graphs',
          'Use weights -log(rate) and look for a negative cycle',
        ],
        answer: 3,
        explain: 'A cycle of exchanges multiplies rates; the product exceeds 1 exactly when the sum of -log(rate) is negative. So arbitrage = negative cycle.',
      },
    ],

    problems: [
      { title: 'Network Delay Time', url: 'https://leetcode.com/problems/network-delay-time/', difficulty: 'Medium', note: 'Weights are positive, but implement it with Bellman-Ford once to see that it also works (and is slower).' },
      { title: 'Cheapest Flights Within K Stops', url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/', difficulty: 'Medium', note: 'K+1 passes, relaxing from a copy of the previous distances.' },
      { title: 'Bellman-Ford (GfG)', url: 'https://www.geeksforgeeks.org/problems/distance-from-the-source-bellman-ford-algorithm/1', difficulty: 'Medium', note: 'Return [-1] when a negative cycle exists.' },
      { title: 'Negative Weight Cycle (GfG)', url: 'https://www.geeksforgeeks.org/problems/negative-weight-cycle3504/1', difficulty: 'Medium', note: 'Detect a negative cycle anywhere: start every vertex at distance 0.' },
      { title: 'High Score (CSES)', url: 'https://cses.fi/problemset/task/1673', difficulty: 'Hard', note: 'Longest path = shortest path with negated weights; the cycle must be reachable from 1 AND reach n.' },
      { title: 'Cycle Finding (CSES)', url: 'https://cses.fi/problemset/task/1197', difficulty: 'Hard', note: 'Print an actual negative cycle: walk parent pointers V times, then trace the cycle.' },
    ],
  });

  // ---------------------------------------------------------------------------------------------
  DSA.topic({
    id: 'floyd-warshall',
    title: 'Floyd-Warshall',
    level: 'intermediate',
    minutes: 45,
    summary: 'All-pairs shortest paths in three nested loops: allow one more intermediate vertex k at a time and keep the cheaper of "direct" and "through k".',
    tags: ['graph', 'shortest path', 'all-pairs', 'dynamic programming', 'negative weights'],
    prereqs: ['dijkstra', 'bellman-ford'],

    glance: {
      idea: 'Shortest distance between <b>every pair</b> of nodes. Fill a table, then for each node k ask: "does going through k make any trip cheaper?"',
      analogy: 'a flight map where you ask, one airport at a time, "would a layover here make any trip cheaper?"',
      steps: [
        'Make a table <code>d[i][j]</code>: 0 on the diagonal, edge weight where an edge exists, ∞ elsewhere.',
        'Loop <code>k</code> over all nodes. This must be the <b>outer</b> loop.',
        'Inside, loop over every pair <code>i, j</code>.',
        'Set <code>d[i][j] = min(d[i][j], d[i][k] + d[k][j])</code>.',
        'Done: any <code>d[i][i] &lt; 0</code> means a negative cycle.',
      ],
      when: [
        '"Shortest distance between all pairs" and the graph is small (V up to about 400).',
        'Negative edges are allowed (but no negative cycles).',
        'Transitive closure: "can i reach j?" (use true/false instead of numbers).',
      ],
      gotchas: [
        'The <code>k</code> loop must be outermost, otherwise paths are missed.',
        'Use a large-but-safe INF so <code>INF + INF</code> does not overflow.',
        'Skip the update when <code>d[i][k]</code> or <code>d[k][j]</code> is ∞.',
        'O(V³) time and O(V²) memory: too slow for big graphs.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Shortest trip between <i>every</i> pair of places.</p><p>Dijkstra answers "from one start". Here we want a whole table of answers: from A to B, A to C, B to A, and so on.</p>` },
      { title: 'The table', html: `<div class="eg">      A   B   C
A     0   3   ∞
B     ∞   0   2
C     5   ∞   0</div><p>Each cell holds the best cost we know so far. At first these are just the direct roads. ∞ means "no road known".</p>` },
      { title: 'The key idea: allow one more stop', html: `<p>Take the places one at a time as a possible <b>layover k</b> (a stop on the way). For every start i and every end j, ask:</p><div class="eg">is  i→k + k→j   cheaper than   i→j ?</div><p>If yes, write the smaller number into the table.</p>` },
      { title: 'Trace it', html: `<div class="eg">layover B:  A→B 3 + B→C 2 = 5
            A→C was ∞, so A→C = 5</div><p>After the layover B, the table knows a route A to C that it did not know before.</p>` },
      { title: 'Why the order matters', html: `<p>Adding layover B only works if layover A was already applied to <b>every</b> pair. So the layover loop must be the <b>outside</b> loop, and the start/end loops go inside it.</p><p>Swap them and some routes are never found.</p>` },
      { title: 'Cost and how to spot it', html: `<p>V = number of places. Three loops of V each: <b>O(V³)</b>. For 400 places that is 64 million steps, fine. For 100,000 places, impossible.</p><p>Spot it: "all pairs", small graph, or "negative cycle anywhere" (a negative number on the diagonal, meaning a trip from a place back to itself costs less than 0).</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: add intermediate stops one at a time',
        html: `<p>Dijkstra and Bellman-Ford answer "how far is everything from <i>one</i> source". Sometimes you need the distance between <b>every pair</b> of vertices: a table <code>d[i][j]</code>. You could run Dijkstra from every vertex, but Floyd-Warshall does it with a strikingly short idea and only three nested loops.</p>
        <p>Number the vertices <code>0..V-1</code>. Define <code>D_k[i][j]</code> = the shortest path from <code>i</code> to <code>j</code> that is only <b>allowed to pass through vertices <code>0..k-1</code></b> as intermediate stops (the endpoints themselves are free). With <code>k = 0</code> no intermediates are allowed, so <code>D_0</code> is just the direct edge table: <code>0</code> on the diagonal, the edge weight where an edge exists, <code>∞</code> elsewhere.</p>
        <p>Now allow one more stop, vertex <code>k</code>. A shortest path from <code>i</code> to <code>j</code> either avoids <code>k</code> (cost <code>D[i][j]</code>) or goes through <code>k</code> exactly once (cost <code>D[i][k] + D[k][j]</code>, both parts using only earlier stops). So:</p>
        <p><code>D_{k+1}[i][j] = min( D_k[i][j], D_k[i][k] + D_k[k][j] )</code></p>
        <p>That is a pure dynamic-programming recurrence. After the last vertex has been allowed, <code>D</code> holds true shortest distances.</p>`,
      },
      {
        h: 'Worked example and the loop order',
        html: `<p>Directed graph (the visualizer default): <code>A&gt;B 3, A&gt;D 7, B&gt;A 8, B&gt;C 2, C&gt;A 5, C&gt;D 1, D&gt;A 2</code>. Initial table (rows = from, columns = to):</p>
        <table>
          <tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr>
          <tr><th>A</th><td>0</td><td>3</td><td>∞</td><td>7</td></tr>
          <tr><th>B</th><td>8</td><td>0</td><td>2</td><td>∞</td></tr>
          <tr><th>C</th><td>5</td><td>∞</td><td>0</td><td>1</td></tr>
          <tr><th>D</th><td>2</td><td>∞</td><td>∞</td><td>0</td></tr>
        </table>
        <p>Allow <b>k = A</b>: any pair can now go through A. For example <code>D→B</code> becomes <code>d[D][A] + d[A][B] = 2 + 3 = 5</code>, and <code>C→B</code> becomes <code>5 + 3 = 8</code>. Allow <b>k = B</b>: <code>A→C = 3 + 2 = 5</code>. Allow <b>k = C</b>: <code>B→D = 2 + 1 = 3</code>, <code>A→D = min(7, 5 + 1) = 6</code>, <code>B→A = min(8, 2 + 5) = 7</code>, and <code>C→B</code> stays 8. Allow <b>k = D</b>: <code>B→A = min(7, 3 + 2) = 5</code> (the 7 came from phase C), <code>C→A = min(5, 1 + 2) = 3</code>, <code>C→B = min(8, 1 + 5) = 6</code>. Final answer for C→B is 6 (path C→D→A→B).</p>
        <div class="callout warn"><b>The loop order is not negotiable: <code>k</code> must be the OUTERMOST loop.</b> The recurrence needs "all pairs, using stops up to k-1" completed before stop <code>k</code> is introduced. Putting <code>k</code> inside gives wrong answers, a very common bug (and it still looks plausible).</div>
        <p>In the visualizer, the highlighted row and column are the pivot <code>k</code>'s row and column (the "to k" and "from k" costs); each cell <code>(i, j)</code> is compared against their sum.</p>`,
      },
      {
        h: 'Why in-place update is safe, and what else it computes',
        html: `<p>The recurrence formally uses two tables (<code>D_k</code> and <code>D_{k+1}</code>), but a single <code>V×V</code> array suffices. During phase <code>k</code>, row <code>k</code> and column <code>k</code> never change: <code>d[k][j]</code> would become <code>min(d[k][j], d[k][k] + d[k][j])</code> and <code>d[k][k] = 0</code> (when there is no negative cycle), so the entries we read are the same before and after the update. Space is <code>O(V²)</code>.</p>
        <ul>
          <li><b>Negative edges</b> are fine, unlike Dijkstra.</li>
          <li><b>Negative cycles:</b> after the algorithm, if any <code>d[i][i] &lt; 0</code>, vertex <code>i</code> lies on a negative cycle. The distances between vertices connected through such a cycle are not meaningful (they are <code>-∞</code> in theory). The visualizer flags the diagonal cells.</li>
          <li><b>Path reconstruction:</b> keep a <code>next[i][j]</code> table. Initialize <code>next[i][j] = j</code> for each edge; when you improve <code>d[i][j]</code> through <code>k</code>, set <code>next[i][j] = next[i][k]</code>. To print a path, follow <code>next</code> from <code>i</code> until <code>j</code>.</li>
          <li><b>Transitive closure (Warshall's algorithm):</b> replace <code>min/+</code> with <code>OR/AND</code>: <code>reach[i][j] |= reach[i][k] &amp; reach[k][j]</code>. Answers "can <code>i</code> reach <code>j</code>?" for all pairs, and with bitsets runs in <code>O(V³/64)</code>.</li>
          <li><b>Minimax / widest path</b> between all pairs: swap <code>min/+</code> for <code>min/max</code> or <code>max/min</code>; same loop structure.</li>
        </ul>`,
      },
      {
        h: 'Complexity, edge cases and bugs',
        html: `<p>Time <code>Θ(V³)</code> regardless of the number of edges; space <code>Θ(V²)</code>. In practice the inner loop is so simple (two array reads, an add, a compare) that <code>V ≈ 400-500</code> is fine within typical time limits, while <code>V = 5000</code> is hopeless.</p>
        <ul>
          <li><b>Initialize the diagonal to 0</b>, everything else to <code>∞</code>. Forgetting the diagonal gives wrong shortest paths and breaks negative-cycle detection.</li>
          <li><b>Overflow:</b> if <code>∞</code> is a large integer (like <code>10^9</code>), adding two of them must not overflow, and sums like <code>∞ + w</code> must not look "finite". Either skip when <code>d[i][k]</code> or <code>d[k][j]</code> is <code>∞</code> (the visualizer does) or use <code>INF = 10^9</code> with <code>long</code> arithmetic.</li>
          <li><b>Multiple edges</b> between the same pair: keep the minimum weight when building the table.</li>
          <li><b>Undirected graphs:</b> set both <code>d[u][v]</code> and <code>d[v][u]</code>.</li>
          <li><b>Negative cycles</b> can make numbers explode toward <code>-∞</code>; clamp or detect and stop.</li>
        </ul>`,
      },
      {
        h: 'When to choose it, and how to recognise it',
        html: `<p>Compare the options for <b>all-pairs</b> distances:</p>
        <table>
          <tr><th>Approach</th><th>Time</th><th>Use when</th></tr>
          <tr><td>Floyd-Warshall</td><td>O(V³)</td><td>V small (hundreds), dense graph, negative edges allowed, tiny code wanted</td></tr>
          <tr><td>V × Dijkstra</td><td>O(V (V+E) log V)</td><td>sparse graph, non-negative weights, larger V</td></tr>
          <tr><td>V × Bellman-Ford</td><td>O(V² E)</td><td>rarely; Johnson's algorithm does better</td></tr>
          <tr><td>Johnson's algorithm</td><td>O(V E log V)</td><td>sparse graph with negative edges</td></tr>
        </table>
        <p><b>Interview signals:</b> constraints like <code>n ≤ 100</code> (or ≤ 400) together with "for every pair of cities", "city with the fewest reachable neighbours within a threshold", "is the graph connected after ...", "minimum over all pairs", or a need to answer many distance queries (<code>q</code> up to 10^5) after a one-off preprocessing: build the table once, answer each query in <code>O(1)</code>.</p>
        <p>The pattern generalises: whenever you can express "the best way using only the first k items as stepping stones" you are looking at a Floyd-Warshall-shaped DP.</p>`,
      },
    ],
    takeaways: [
      'Floyd-Warshall computes shortest paths between <b>all pairs</b> using <code>d[i][j] = min(d[i][j], d[i][k] + d[k][j])</code>.',
      'The loop over <code>k</code> (the intermediate vertex) must be the <b>outermost</b> loop.',
      'Initialize <code>d[i][i] = 0</code>, <code>d[u][v] = w</code> for edges, and <code>∞</code> elsewhere; skip updates when either part is <code>∞</code>.',
      'Time <code>O(V³)</code>, space <code>O(V²)</code>; ideal when V is a few hundred. Works with negative edges.',
      'A negative value on the diagonal (<code>d[i][i] &lt; 0</code>) reveals a negative cycle through <code>i</code>.',
      'Same skeleton with OR/AND gives the transitive closure.',
    ],

    pseudocode: [
      'procedure floydWarshall(V, edges)',
      '  d[i][j] ← ∞;  d[i][i] ← 0;  d[u][v] ← w for each edge',
      '  for k ← 0 to V-1               // allowed intermediate vertex',
      '    for i ← 0 to V-1',
      '      for j ← 0 to V-1',
      '        if d[i][k] + d[k][j] < d[i][j] then',
      '          d[i][j] ← d[i][k] + d[k][j]',
      '  if any d[i][i] < 0 then report negative cycle',
      '  return d',
    ],

    code: {
      python: `
INF = float('inf')

def floyd_warshall(n, edges):
    """edges: list of (u, v, w), vertices 0..n-1. Returns (dist, has_negative_cycle)."""
    d = [[INF] * n for _ in range(n)]
    for i in range(n):
        d[i][i] = 0
    for u, v, w in edges:
        d[u][v] = min(d[u][v], w)              # keep the cheapest parallel edge
    for k in range(n):                          # k MUST be the outer loop
        for i in range(n):
            if d[i][k] == INF:
                continue
            for j in range(n):
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
    return d, any(d[i][i] < 0 for i in range(n))

# A=0 B=1 C=2 D=3
edges = [(0, 1, 3), (0, 3, 7), (1, 0, 8), (1, 2, 2), (2, 0, 5), (2, 3, 1), (3, 0, 2)]
d, neg = floyd_warshall(4, edges)
for row in d:
    print(row)
assert d[0] == [0, 3, 5, 6]
assert d[1] == [5, 0, 2, 3]
assert d[2] == [3, 6, 0, 1]
assert d[3] == [2, 5, 7, 0]
assert not neg
`,
      java: `
import java.util.*;

public class Main {
    static final long INF = Long.MAX_VALUE / 4;     // big, but INF + INF cannot overflow

    static long[][] floydWarshall(int n, int[][] edges) {
        long[][] d = new long[n][n];
        for (long[] row : d) Arrays.fill(row, INF);
        for (int i = 0; i < n; i++) d[i][i] = 0;
        for (int[] e : edges) d[e[0]][e[1]] = Math.min(d[e[0]][e[1]], e[2]);
        for (int k = 0; k < n; k++) {                // k MUST be the outer loop
            for (int i = 0; i < n; i++) {
                if (d[i][k] == INF) continue;
                for (int j = 0; j < n; j++) {
                    if (d[k][j] != INF && d[i][k] + d[k][j] < d[i][j]) {
                        d[i][j] = d[i][k] + d[k][j];
                    }
                }
            }
        }
        return d;                                    // d[i][i] < 0 means a negative cycle
    }

    public static void main(String[] args) {
        int[][] edges = {{0,1,3},{0,3,7},{1,0,8},{1,2,2},{2,0,5},{2,3,1},{3,0,2}};
        long[][] d = floydWarshall(4, edges);
        for (long[] row : d) System.out.println(Arrays.toString(row));
        // [0, 3, 5, 6] / [5, 0, 2, 3] / [3, 6, 0, 1] / [2, 5, 7, 0]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

const long long INF = LLONG_MAX / 4;                 // INF + INF cannot overflow

vector<vector<long long>> floydWarshall(int n, const vector<array<int,3>>& edges) {
    vector<vector<long long>> d(n, vector<long long>(n, INF));
    for (int i = 0; i < n; i++) d[i][i] = 0;
    for (auto& e : edges) d[e[0]][e[1]] = min(d[e[0]][e[1]], (long long)e[2]);
    for (int k = 0; k < n; k++)                       // k MUST be the outer loop
        for (int i = 0; i < n; i++) {
            if (d[i][k] == INF) continue;
            for (int j = 0; j < n; j++)
                if (d[k][j] != INF && d[i][k] + d[k][j] < d[i][j])
                    d[i][j] = d[i][k] + d[k][j];
        }
    return d;                                         // d[i][i] < 0 means a negative cycle
}

int main() {
    vector<array<int,3>> edges = {{0,1,3},{0,3,7},{1,0,8},{1,2,2},{2,0,5},{2,3,1},{3,0,2}};
    auto d = floydWarshall(4, edges);
    for (auto& row : d) {
        for (long long x : row) cout << x << " ";
        cout << endl;                                 // 0 3 5 6 / 5 0 2 3 / 3 6 0 1 / 2 5 7 0
    }
}
`,
    },

    complexity: [
      { label: 'Time', time: 'Θ(V³)', space: 'Θ(V²)', note: 'independent of E; V=400 is about 64 million inner steps' },
      { label: 'Transitive closure (bitset)', time: 'O(V³ / 64)', space: 'O(V²/64)', note: 'reachability only' },
      { label: 'V × Dijkstra (comparison)', time: 'O(V (V+E) log V)', space: 'O(V²)', note: 'better for large sparse graphs without negative edges' },
    ],
    complexityNote: '<p>Three nested loops over <code>V</code> give <code>V³</code> iterations, each doing constant work. The result table needs <code>V²</code> cells. Because the work does not depend on the edge count, Floyd-Warshall shines on dense graphs and loses to repeated Dijkstra on large sparse ones.</p>',

    viz: [
      {
        title: 'Floyd-Warshall distance table',
        legend: { special: 'layover row / column k', pivot: 'layover node k', compare: 'checked, no change', found: 'just improved', error: 'negative cycle' },
        inputs: [
          { name: 'edges', label: 'Directed weighted edges (A>B 3, ...)', type: 'edges', default: 'A>B 3, A>D 7, B>A 8, B>C 2, C>A 5, C>D 1, D>A 2' },
        ],
        presets: [
          { label: 'Classic 4 nodes', values: { edges: 'A>B 3, A>D 7, B>A 8, B>C 2, C>A 5, C>D 1, D>A 2' } },
          { label: 'Chain (path only forward)', values: { edges: 'A>B 1, B>C 2, C>D 3, D>E 4' } },
          { label: 'Negative edge', values: { edges: 'A>B 4, B>C -2, A>C 3, C>D 1' } },
          { label: 'Negative cycle', values: { edges: 'A>B 1, B>C -3, C>A 1' } },
        ],
        random: () => {
          const n = util.randInt(4, 5);
          const ids = 'ABCDEFGH'.slice(0, n).split('');
          const es = [];
          for (let i = 0; i < n; i++) es.push(ids[i] + '>' + ids[(i + 1) % n] + ' ' + util.randInt(1, 9));
          for (let k = 0; k < n; k++) {
            const a = util.randInt(0, n - 1), b = util.randInt(0, n - 1);
            if (a !== b) es.push(ids[a] + '>' + ids[b] + ' ' + util.randInt(1, 9));
          }
          return { edges: es.join(', ') };
        },
        run: function* ({ edges }) {
          if (edges.length < 1 || edges.length > 14) throw new Error('Use 1 to 14 edges.');
          const set = new Set();
          edges.forEach((e) => { set.add(e.from); set.add(e.to); });
          const ids = Array.from(set).sort();
          const n = ids.length;
          if (n > 6) throw new Error('Use at most 6 nodes (the table has n^3 steps).');
          const ix = {};
          ids.forEach((v, i) => { ix[v] = i; });
          const d = ids.map(() => ids.map(() => Infinity));
          for (let i = 0; i < n; i++) d[i][i] = 0;
          edges.forEach((e) => { d[ix[e.from]][ix[e.to]] = Math.min(d[ix[e.from]][ix[e.to]], e.w); });
          const gn = gnodes(ids);
          let msgNote = '';

          const view = (k, i, j, state) => {
            const st = {};
            if (k !== null) {
              for (let t = 0; t < n; t++) { st[k + ',' + t] = 'special'; st[t + ',' + k] = 'special'; }
            }
            if (i !== null) st[i + ',' + j] = state;
            const cells = d.map((row) => row.map(fmt));
            return [
              { kind: 'grid', label: 'd[from][to] (blue = pivot row/column k)', cells, rowLabels: ids, colLabels: ids, states: st },
              { kind: 'graph', label: 'Graph', nodes: gn, edges, weighted: true, directed: true, nodeStates: k !== null ? { [ids[k]]: 'pivot' } : {} },
              { kind: 'text', html: msgNote },
            ];
          };

          msgNote = 'Initial table: 0 on the diagonal, edge weights where an edge exists, ∞ elsewhere.';
          yield { line: 2, msg: 'Start the table: 0 to itself, edge cost where a road exists, ∞ otherwise.', vars: { V: n }, views: view(null, null, null) };

          for (let k = 0; k < n; k++) {
            msgNote = `Phase <b>k = ${ids[k]}</b>: may <i>${ids[k]}</i> be used as an intermediate stop to shorten any path i → j?`;
            yield { line: 3, msg: `Now allow ${ids[k]} as a layover. Its row and column (blue) are the costs out of and into it.`, vars: { k: ids[k] }, views: view(k, null, null) };
            for (let i = 0; i < n; i++) {
              for (let j = 0; j < n; j++) {
                const a = d[i][k], b = d[k][j];
                if (a === Infinity || b === Infinity) {
                  yield { line: 6, msg: `${ids[i]}→${ids[j]} via ${ids[k]}: ${fmt(a)} + ${fmt(b)}. One leg is ∞, so no route.`, vars: { k: ids[k], i: ids[i], j: ids[j], 'd[i][j]': fmt(d[i][j]) }, views: view(k, i, j, 'compare') };
                } else if (a + b < d[i][j]) {
                  const old = d[i][j];
                  d[i][j] = a + b;
                  yield { line: [6, 7], msg: `${ids[i]}→${ids[j]} via ${ids[k]}: ${a} + ${b} = ${a + b}, better than ${fmt(old)}. Update.`, vars: { k: ids[k], i: ids[i], j: ids[j], 'd[i][j]': a + b }, views: view(k, i, j, 'found') };
                } else {
                  yield { line: 6, msg: `${ids[i]}→${ids[j]} via ${ids[k]}: ${a} + ${b} = ${a + b}, not better. Keep ${fmt(d[i][j])}.`, vars: { k: ids[k], i: ids[i], j: ids[j], 'd[i][j]': fmt(d[i][j]) }, views: view(k, i, j, 'compare') };
                }
              }
            }
          }

          const neg = ids.filter((v, i) => d[i][i] < 0);
          if (neg.length) {
            const st = {};
            ids.forEach((v, i) => { if (d[i][i] < 0) st[i + ',' + i] = 'error'; });
            msgNote = `Negative diagonal entries for ${neg.join(', ')}: these vertices lie on a negative cycle, so distances through them are not meaningful.`;
            const cells = d.map((row) => row.map(fmt));
            yield { line: 8, msg: `Negative cycle through ${neg.join(', ')}: a trip back to the same node costs less than 0.`, vars: {}, views: [{ kind: 'grid', label: 'Final table (red = negative cycle)', cells, rowLabels: ids, colLabels: ids, states: st }, { kind: 'graph', label: 'Graph', nodes: gn, edges, weighted: true, directed: true, nodeStates: Object.fromEntries(neg.map((v) => [v, 'error'])) }, { kind: 'text', html: msgNote }] };
            return;
          }
          msgNote = 'Done: row i, column j holds the shortest distance from i to j (∞ = unreachable).';
          yield { line: 9, msg: 'Done. Each cell is the cheapest cost from its row to its column.', vars: {}, views: view(null, null, null) };
        },
      },
    ],

    quiz: [
      {
        q: 'In Floyd-Warshall, which loop must be the outermost one?',
        options: [
          'The loop over the intermediate vertex k',
          'The loop over the source i',
          'The loop over the destination j',
          'Any order works equally well',
        ],
        answer: 0,
        explain: 'Phase k assumes the table already contains the best paths using intermediates 0..k-1 for ALL pairs. That only holds if k is the outer loop. Other orders miss paths.',
      },
      {
        q: 'What do the entries <code>d[i][k]</code> and <code>d[k][j]</code> represent in the update rule?',
        options: [
          'Direct edge weights only',
          'Best known costs i→k and k→j (using only intermediates allowed so far)',
          'The parents of i and j',
          'The number of edges on the path',
        ],
        answer: 1,
        explain: 'Within phase k these entries already hold the shortest costs through intermediates &lt; k, so their sum is the best path that goes via k.',
      },
      {
        q: 'What is the time complexity of Floyd-Warshall on a graph with V vertices?',
        options: ['O(V + E)', 'O(V²)', 'O(V³)', 'O(V · E · log V)'],
        answer: 2,
        explain: 'Three nested loops, each running V times: V·V·V iterations of constant work.',
      },
      {
        q: 'How can you tell, after the algorithm finishes, that the graph has a negative cycle?',
        options: [
          'Some d[i][j] is still ∞',
          'Some d[i][i] is negative',
          'The table is not symmetric',
          'Two rows are identical',
        ],
        answer: 1,
        explain: 'd[i][i] starts at 0 (the empty path). If a negative cycle passes through i, going around it makes the cost to return to i negative, so the diagonal entry drops below 0.',
      },
      {
        q: 'Edges A>B 1, B>C 2, A>C 5 (directed). After phase k = B, what is d[A][C]?',
        options: ['5', '2', '1', '3'],
        answer: 3,
        explain: 'Through B: d[A][B] + d[B][C] = 1 + 2 = 3, which is smaller than the direct edge 5.',
      },
      {
        q: 'For n = 100 cities with n·(n-1) roads and many queries "distance from a to b", what is the most convenient approach?',
        options: [
          'Floyd-Warshall once, then answer each query from the table in O(1)',
          'Run BFS per query',
          'Run Bellman-Ford per query',
          'Sort the edges and use Kruskal',
        ],
        answer: 0,
        explain: 'n = 100 makes n³ = 10^6 trivial, and the table answers every later query in constant time. Per-query BFS ignores weights; per-query Bellman-Ford is far slower.',
      },
      {
        q: 'How is Warshall\'s transitive-closure variant different from the shortest-path version?',
        options: [
          'It needs the loops in a different order',
          'It runs in O(V²)',
          'It replaces min/+ by OR/AND: <code>reach[i][j] |= reach[i][k] &amp; reach[k][j]</code>',
          'It only works on undirected graphs',
        ],
        answer: 2,
        explain: 'Same three loops with k outermost; instead of costs we propagate booleans: i reaches j if it already did, or if i reaches k and k reaches j.',
      },
      {
        q: 'Why is it safe to update a single table in place instead of keeping separate tables for phase k and k+1?',
        options: [
          'Because Python copies lists automatically',
          'Because the diagonal is always zero',
          'Because only distinct pairs are updated',
          'Because row k and column k do not change during phase k, so every value we read is the same before and after',
        ],
        answer: 3,
        explain: 'd[k][j] would only change to min(d[k][j], d[k][k] + d[k][j]) and d[k][k] = 0 (no negative cycle), so row k and column k are fixed during phase k. The values read are the same as in a two-table version.',
      },
    ],

    problems: [
      { title: 'Floyd Warshall (GfG)', url: 'https://www.geeksforgeeks.org/problems/implementing-floyd-warshall2042/1', difficulty: 'Medium', note: 'The textbook version: update the matrix in place.' },
      { title: 'Find the City With the Smallest Number of Neighbors at a Threshold Distance', url: 'https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/', difficulty: 'Medium', note: 'n ≤ 100: build all-pairs table, count cities within the threshold; ties go to the larger index.' },
      { title: 'Network Delay Time', url: 'https://leetcode.com/problems/network-delay-time/', difficulty: 'Medium', note: 'Solvable with Floyd-Warshall too (n ≤ 100): answer is the max of row k, or -1.' },
      { title: 'Evaluate Division', url: 'https://leetcode.com/problems/evaluate-division/', difficulty: 'Medium', note: 'Edge weights multiply; the same k-outer loop fills in all ratios (or use DFS).' },
      { title: 'Shortest Routes II (CSES)', url: 'https://cses.fi/problemset/task/1672', difficulty: 'Medium', note: 'Classic all-pairs queries; use long long and INF = 10^18 / 4 style constants.' },
      { title: 'Course Schedule IV', url: 'https://leetcode.com/problems/course-schedule-iv/', difficulty: 'Medium', note: 'Transitive closure with the Warshall boolean variant.' },
      { title: 'Cheapest Flights Within K Stops', url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/', difficulty: 'Medium', note: 'Think about why plain Floyd-Warshall does NOT solve this: it cannot limit the number of edges.' },
    ],
  });

  // ---------------------------------------------------------------------------------------------
  DSA.topic({
    id: 'a-star',
    title: 'A* Search',
    level: 'advanced',
    minutes: 50,
    summary: "Dijkstra with a compass: prioritise nodes by g (cost so far) plus h (an optimistic estimate of the cost left) to reach one goal while expanding far fewer nodes.",
    tags: ['graph', 'shortest path', 'heuristic', 'pathfinding', 'priority queue', 'grid'],
    prereqs: ['dijkstra', 'grid-graphs'],

    glance: {
      idea: 'Dijkstra with a compass: pick the node with the smallest <code>f = g + h</code>, where g is the cost so far and h is an optimistic guess of the cost left. It explores less when h is good.',
      analogy: 'a GPS that prefers roads pointing toward your destination instead of spreading in every direction.',
      steps: [
        'Put start in the open list (nodes waiting to be tried) with <code>g = 0</code>, <code>f = h(start)</code>.',
        'Pop the node with the smallest <code>f</code>. If it is the goal, stop: the path is found. If already closed, skip it.',
        'Mark it closed (done). For each neighbour, compute <code>ng = g + step cost</code>.',
        'If <code>ng</code> is below the neighbour\'s known g (∞ if unseen), record the parent and push it with <code>f = ng + h</code>.',
        'Open list empty before reaching the goal means no path.',
      ],
      when: [
        'One start, <b>one goal</b>, and a position-based distance guess exists (grid, map, puzzle).',
        'Shortest path on a grid or game map with obstacles.',
        '"Fewest moves" puzzles (sliding tiles) with a lower-bound heuristic.',
      ],
      gotchas: [
        'h must <b>never overestimate</b> ("admissible"), or the path may not be shortest.',
        'Manhattan distance is right for 4-direction moves; with 8-direction moves (diagonal costs 1) use Chebyshev.',
        'h = 0 is plain Dijkstra. Scaling h up gives speed but loses optimality.',
        'Ties: break by smaller h to explore less.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Find the shortest path to <i>one</i> goal, fast.</p><div class="eg">S . . #
. # . .
. . . G</div><p>Dijkstra would spread out in every direction. But we know where the goal is. Why not lean toward it?</p>` },
      { title: 'Two numbers per cell', html: `<p><b>g</b> = steps taken so far (known).<br><b>h</b> = a guess of steps still needed (an estimate).</p><div class="eg">f = g + h
g = 3 steps taken, h = 4 guessed  →  f = 7</div><p>f is our best guess of the <i>whole</i> trip through this cell.</p>` },
      { title: 'A simple guess: Manhattan distance', html: `<p>On a grid, count the rows plus columns between you and the goal, ignoring walls:</p><div class="eg">you (1,1)  goal (3,4)
h = |3-1| + |4-1| = 2 + 3 = 5</div><p>Walls can only make the real trip longer, never shorter, so this guess is never too high.</p>` },
      { title: 'The loop', html: `<p>Always expand the cell with the <b>smallest f</b> ("expand" = pick it and look at its neighbours). If you found a cheaper way to a neighbour, update it.</p><p>Stop when the goal itself is picked. Cells pointing away from the goal have big f, so they wait and may never be explored.</p>` },
      { title: 'The one rule: never overestimate', html: `<p>If h is a guess that is <b>too high</b>, a good road looks bad and gets ignored, so the path may not be shortest.</p><p>Guess low or exact: you still get the shortest path. Guess 0: that is Dijkstra, safe but slow.</p>` },
      { title: 'Cost and how to spot it', html: `<p>Worst case it is as slow as Dijkstra. With a good h it visits only a thin corridor toward the goal.</p><p>Spot it: <b>single target</b> on a map or grid. Try the "Dijkstra vs A*" presets and compare the number of expanded cells.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: Dijkstra searches in every direction, A* leans toward the goal',
        html: `<p>Dijkstra explores outward from the source in expanding rings of equal cost. If you only care about <b>one target</b>, that is wasteful: it happily explores the half of the map that lies in the opposite direction. Picture routing from Delhi to Jaipur: Dijkstra would have settled every town within 250 km in <i>all</i> directions before it reached Jaipur.</p>
        <p>A* adds one idea: guess how far each node still is from the goal using a <b>heuristic</b> <code>h(n)</code> and order the priority queue by</p>
        <p><code>f(n) = g(n) + h(n)</code></p>
        <p><code>g(n)</code> is the exact cost of the best path found so far from the start to <code>n</code> (just like Dijkstra's <code>dist</code>); <code>h(n)</code> is an <i>estimate</i> of the remaining cost from <code>n</code> to the goal. The node with the smallest <code>f</code>, "cheapest total trip through <code>n</code> as we currently believe", is expanded first. Nodes that look like they point away from the goal have a big <code>h</code> and wait in the queue, usually forever.</p>
        <p>With <code>h(n) = 0</code> for all <code>n</code>, A* is exactly Dijkstra. A better <code>h</code> means fewer expansions; a bad one can cost optimality.</p>`,
      },
      {
        h: 'The algorithm and a worked example',
        html: `<ol>
          <li><code>g[start] = 0</code>; push the start with priority <code>f = h(start)</code>.</li>
          <li>Pop the node <code>u</code> with the smallest <code>f</code> (ties: prefer the smaller <code>h</code>, i.e. closer to the goal). If it was already expanded, skip it.</li>
          <li>If <code>u</code> is the goal, stop: follow <code>parent</code> pointers back to build the path.</li>
          <li>Mark <code>u</code> closed. For each neighbour <code>v</code>: if <code>g[u] + cost(u,v) &lt; g[v]</code>, set <code>g[v]</code>, <code>parent[v] = u</code> and push <code>v</code> with <code>f = g[v] + h(v)</code>.</li>
          <li>If the queue empties, the goal is unreachable.</li>
        </ol>
        <p>Example on a 4-connected grid with unit step cost and the <b>Manhattan distance</b> heuristic <code>h = |r - goalR| + |c - goalC|</code>. Start <code>(0,0)</code>, goal <code>(0,3)</code> and an open row:</p>
        <table>
          <tr><th>Expanded</th><th>g</th><th>h</th><th>f</th><th>Why chosen</th></tr>
          <tr><td>(0,0)</td><td>0</td><td>3</td><td>3</td><td>only node</td></tr>
          <tr><td>(0,1)</td><td>1</td><td>2</td><td>3</td><td>f=3 beats (1,0) with f=1+4=5</td></tr>
          <tr><td>(0,2)</td><td>2</td><td>1</td><td>3</td><td>still f=3</td></tr>
          <tr><td>(0,3)</td><td>3</td><td>0</td><td>3</td><td>goal popped: path length 3, only 4 expansions</td></tr>
        </table>
        <p>Dijkstra would have expanded every cell within distance 3 of the start (up to 10 cells even with the start in a corner of an open grid, and about 25 with the start in the middle). The more the heuristic knows, the thinner the explored region. In the visualizer the number in each cell is its <code>f</code> value; try the "Dijkstra (h=0)" preset on the same maze and compare the count of expanded (green) cells.</p>`,
      },
      {
        h: 'Heuristics: admissible and consistent',
        html: `<p>A* is only <b>guaranteed optimal</b> if the heuristic never <i>over</i>estimates the true remaining cost: <code>h(n) ≤ h*(n)</code>. Such an <b>admissible</b> heuristic is optimistic: a node can look better than it is, but never worse, so the goal cannot be popped before every cheaper alternative has been tried.</p>
        <p>A stronger property is <b>consistency</b> (monotonicity): <code>h(u) ≤ cost(u, v) + h(v)</code> for every edge. A consistent heuristic implies <code>f</code> never decreases along a path, so the first time a node is popped its <code>g</code> is already optimal and it never needs to be re-opened. Manhattan, Euclidean and Chebyshev distances are consistent on grids where they are admissible, so the closed-set version in this lesson is correct.</p>
        <table>
          <tr><th>Movement</th><th>Admissible heuristic</th></tr>
          <tr><td>4 directions, cost 1</td><td>Manhattan <code>|dx| + |dy|</code></td></tr>
          <tr><td>8 directions, all cost 1</td><td>Chebyshev <code>max(|dx|, |dy|)</code></td></tr>
          <tr><td>8 directions, diagonal costs √2</td><td>Octile <code>(dx + dy) + (√2 - 2) · min(dx, dy)</code></td></tr>
          <tr><td>any continuous movement</td><td>Euclidean distance (straight line)</td></tr>
          <tr><td>sliding-tile puzzle</td><td>sum of tile Manhattan distances (or pattern databases)</td></tr>
        </table>
        <div class="callout warn"><b>Inflating h is a speed/quality trade.</b> If you multiply the heuristic by 5 (the visualizer's "Greedy" preset), the search rushes toward the goal and expands very few cells, but it can return a longer path than necessary. At the extreme <code>f = h</code> only, you get greedy best-first search: fast but not optimal. The visualizer reports the optimal length (computed by BFS) so you can see the difference.</div>`,
      },
      {
        h: 'Why it is correct, complexity and bugs',
        html: `<p><b>Correctness sketch.</b> Suppose A* pops the goal with cost <code>g(goal)</code> while a cheaper path <code>P</code> exists. Some node <code>n</code> on <code>P</code> must still be in the queue (the part of <code>P</code> already explored leads to it). Its priority is <code>f(n) = g(n) + h(n) ≤ g(n) + h*(n) ≤ cost(P) &lt; g(goal)</code> using admissibility. So <code>n</code> would have been popped before the goal. Contradiction.</p>
        <p><b>Complexity.</b> The worst case is the same as Dijkstra, <code>O(E log V)</code>, and it can be exponential in the depth for implicit state spaces (<code>O(b^d)</code>). A good heuristic shrinks the effective branching factor dramatically. Memory is the usual limit: A* stores every generated node. <b>IDA*</b> (iterative-deepening A*) trades extra time for <code>O(d)</code> memory; <b>bidirectional A*</b> searches from both ends.</p>
        <ul>
          <li><b>Overestimating <code>h</code></b> silently breaks optimality. A bug like measuring in different units (h in km, g in metres) is the classic cause.</li>
          <li><b>No closed check</b>: still correct for consistent <code>h</code>, but re-expands nodes, wasting time.</li>
          <li><b>Inconsistent but admissible <code>h</code></b>: a closed node might later be reached more cheaply and must be re-opened (don't skip based on the closed set alone).</li>
          <li><b>Tie-breaking</b> matters on grids: preferring smaller <code>h</code> on equal <code>f</code> avoids exploring huge plateaus of equal-cost cells.</li>
          <li>Heuristic computation must be cheap: it runs for every generated node.</li>
        </ul>`,
      },
      {
        h: 'Where it shows up and how to recognise it',
        html: `<p>A* is the standard algorithm for <b>single-pair shortest path with a good distance estimate</b>: game pathfinding (grids, navigation meshes), robot motion planning, maps/routing engines (with landmark heuristics), and puzzle solving (8-puzzle, 15-puzzle, Rubik's cube with pattern databases), plus any "minimum moves to reach a target state" search where a lower bound is easy to compute.</p>
        <p><b>In interviews</b> you rarely have to implement A* from scratch, but you should know:</p>
        <ul>
          <li>The one-sentence relationship: <i>A* = Dijkstra with priority g + h; h = 0 gives Dijkstra, and uniform costs with h = 0 give BFS.</i></li>
          <li>Grid problems such as <i>Shortest Path in Binary Matrix</i> are solved with BFS in an interview, but A* with Chebyshev distance is the "optimised" follow-up.</li>
          <li><i>Sliding Puzzle</i> and <i>Open the Lock</i> are BFS over states; the A* answer adds a heuristic like Manhattan distance of the tiles.</li>
          <li>Be able to explain admissible vs consistent and what goes wrong when h overestimates.</li>
          <li>If you need <b>all</b> distances from a source, or edge costs are not tied to any geometry, A* has nothing to guide it: use Dijkstra.</li>
        </ul>`,
      },
    ],
    takeaways: [
      'A* orders its priority queue by <code>f = g + h</code>: cost so far plus an estimate of the cost remaining.',
      'With an <b>admissible</b> (never overestimating) heuristic, the first time the goal is popped the path is optimal.',
      '<code>h = 0</code> turns A* into Dijkstra; a more informed (but still admissible) <code>h</code> expands fewer nodes.',
      'Use Manhattan for 4-direction grids, Chebyshev/octile for 8-direction grids, Euclidean for free movement.',
      'Overestimating <code>h</code> gives speed but may return a longer-than-optimal path.',
      'A* answers a single source-target query; use Dijkstra when you need distances to everything.',
    ],

    pseudocode: [
      'procedure aStar(grid, start, goal)',
      '  g[start] ← 0;  open ← min-heap by f = g + h, push start',
      '  while open is not empty',
      '    u ← open.popMin()                // smallest f, ties: smaller h',
      '    if u = goal then return path via parent pointers',
      '    if u is in closed then continue',
      '    closed ← closed ∪ {u}',
      '    for each walkable neighbour v of u',
      '      if g[u] + 1 < g[v] then',
      '        g[v] ← g[u] + 1;  parent[v] ← u',
      '        open.push(v) with f = g[v] + h(v)',
      '  return "no path"',
    ],

    code: {
      python: `
import heapq

def a_star(grid, start, goal, hw=1):
    """grid: list of strings, '#' = wall. 4-directional moves of cost 1.
    hw scales the Manhattan heuristic (1 = A*, 0 = Dijkstra).
    Returns the path as a list of (row, col), or None."""
    R, C = len(grid), len(grid[0])
    h = lambda p: hw * (abs(p[0] - goal[0]) + abs(p[1] - goal[1]))
    g = {start: 0}
    parent = {start: None}
    closed = set()
    open_heap = [(h(start), h(start), start)]          # (f, h, cell)
    while open_heap:
        f, _, u = heapq.heappop(open_heap)
        if u == goal:                                   # reconstruct path
            path = []
            while u is not None:
                path.append(u)
                u = parent[u]
            return path[::-1]
        if u in closed:                                 # stale entry
            continue
        closed.add(u)
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            v = (u[0] + dr, u[1] + dc)
            if 0 <= v[0] < R and 0 <= v[1] < C and grid[v[0]][v[1]] != '#':
                ng = g[u] + 1
                if ng < g.get(v, float('inf')):
                    g[v] = ng
                    parent[v] = u
                    heapq.heappush(open_heap, (ng + h(v), h(v), v))
    return None

grid = [
    "S..#....",
    ".#.#.##.",
    ".#...#..",
    ".####.#.",
    "......#G",
]
path = a_star(grid, (0, 0), (4, 7))
print(len(path) - 1, path)
assert path is not None and path[0] == (0, 0) and path[-1] == (4, 7)
# A* with an admissible heuristic must match plain Dijkstra (hw = 0)
assert len(path) == len(a_star(grid, (0, 0), (4, 7), hw=0))
assert a_star(["S#G"], (0, 0), (0, 2)) is None
`,
      java: `
import java.util.*;

public class Main {
    static final int[] DR = {1, -1, 0, 0}, DC = {0, 0, 1, -1};

    // Returns the number of steps from (sr,sc) to (gr,gc), or -1 if unreachable.
    static int aStar(String[] grid, int sr, int sc, int gr, int gc) {
        int R = grid.length, C = grid[0].length();
        int[][] g = new int[R][C];
        for (int[] row : g) Arrays.fill(row, Integer.MAX_VALUE);
        boolean[][] closed = new boolean[R][C];
        // entries: {f, h, row, col}  ordered by f, then h
        PriorityQueue<int[]> open = new PriorityQueue<>(
            (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));
        int h0 = Math.abs(sr - gr) + Math.abs(sc - gc);
        g[sr][sc] = 0;
        open.add(new int[]{h0, h0, sr, sc});
        while (!open.isEmpty()) {
            int[] cur = open.poll();
            int r = cur[2], c = cur[3];
            if (r == gr && c == gc) return g[r][c];
            if (closed[r][c]) continue;                       // stale entry
            closed[r][c] = true;
            for (int d = 0; d < 4; d++) {
                int nr = r + DR[d], nc = c + DC[d];
                if (nr < 0 || nc < 0 || nr >= R || nc >= C || grid[nr].charAt(nc) == '#') continue;
                int ng = g[r][c] + 1;
                if (ng < g[nr][nc]) {
                    g[nr][nc] = ng;
                    int h = Math.abs(nr - gr) + Math.abs(nc - gc);   // Manhattan: admissible
                    open.add(new int[]{ng + h, h, nr, nc});
                }
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        String[] grid = {
            "S..#....",
            ".#.#.##.",
            ".#...#..",
            ".####.#.",
            "......#G",
        };
        System.out.println(aStar(grid, 0, 0, 4, 7));
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// Returns the number of steps from (sr,sc) to (gr,gc), or -1 if unreachable.
int aStar(const vector<string>& grid, int sr, int sc, int gr, int gc) {
    int R = grid.size(), C = grid[0].size();
    vector<vector<int>> g(R, vector<int>(C, INT_MAX));
    vector<vector<bool>> closed(R, vector<bool>(C, false));
    // {f, h, row, col}: smallest f first, ties by smaller h
    using T = array<int, 4>;
    priority_queue<T, vector<T>, greater<T>> open;
    int h0 = abs(sr - gr) + abs(sc - gc);
    g[sr][sc] = 0;
    open.push({h0, h0, sr, sc});
    const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    while (!open.empty()) {
        auto [f, h, r, c] = open.top();
        open.pop();
        if (r == gr && c == gc) return g[r][c];
        if (closed[r][c]) continue;                           // stale entry
        closed[r][c] = true;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nc < 0 || nr >= R || nc >= C || grid[nr][nc] == '#') continue;
            int ng = g[r][c] + 1;
            if (ng < g[nr][nc]) {
                g[nr][nc] = ng;
                int hh = abs(nr - gr) + abs(nc - gc);          // Manhattan: admissible
                open.push({ng + hh, hh, nr, nc});
            }
        }
    }
    return -1;
}

int main() {
    vector<string> grid = {
        "S..#....",
        ".#.#.##.",
        ".#...#..",
        ".####.#.",
        "......#G",
    };
    cout << aStar(grid, 0, 0, 4, 7) << endl;
}
`,
    },

    complexity: [
      { label: 'Worst case (grid / graph)', time: 'O(E log V)', space: 'O(V)', note: 'same bound as Dijkstra; h = 0 degenerates to it' },
      { label: 'Good heuristic', time: 'much less than Dijkstra', space: 'O(nodes generated)', note: 'effective branching factor shrinks' },
      { label: 'State-space search', time: 'O(b^d)', space: 'O(b^d)', note: 'IDA* reduces space to O(d)' },
    ],
    complexityNote: '<p>Theoretical bounds do not capture A*\'s benefit: the work depends on how informative <code>h</code> is. A perfect heuristic expands only the nodes on one shortest path; a useless one (<code>h = 0</code>) expands everything within the optimal cost. The price of A* is memory, because it keeps every generated node.</p>',

    viz: [
      {
        title: 'A* on a grid',
        legend: { dim: 'wall', visited: 'already expanded', frontier: 'waiting in open list', special: 'start or goal', path: 'final path', current: 'cell being expanded' },
        inputs: [
          { name: 'grid', label: 'Grid rows: S start, G goal, # wall, . free', type: 'text', default: '..#...##.\nS.....##.\n##..###..\n..#...#..\n#.#.....G\n..#......' },
          { name: 'hw', label: 'Heuristic weight (0 = Dijkstra, 1 = A*, 5 = greedy-ish)', type: 'number', default: '1' },
        ],
        presets: [
          { label: 'A* (Manhattan)', values: { grid: '..#...##.\nS.....##.\n##..###..\n..#...#..\n#.#.....G\n..#......', hw: '1' } },
          { label: 'Dijkstra (h = 0), same maze', values: { grid: '..#...##.\nS.....##.\n##..###..\n..#...#..\n#.#.....G\n..#......', hw: '0' } },
          { label: 'Open field, A*', values: { grid: 'S.......\n........\n........\n.......G', hw: '1' } },
          { label: 'Open field, Dijkstra', values: { grid: 'S.......\n........\n........\n.......G', hw: '0' } },
          { label: 'Winding maze, A*', values: { grid: '.#.#....#\nS...####.\n..#...#..\n.####..#.\n...#....G\n#....#...', hw: '1' } },
          { label: 'Winding maze, greedy x5 (not optimal)', values: { grid: '.#.#....#\nS...####.\n..#...#..\n.####..#.\n...#....G\n#....#...', hw: '5' } },
          { label: 'No path', values: { grid: 'S.#..\n..#..\n###.G\n.....', hw: '1' } },
        ],
        random: () => {
          const R = util.randInt(5, 7), C = util.randInt(7, 9);
          const rows = [];
          for (let r = 0; r < R; r++) {
            let s = '';
            for (let c = 0; c < C; c++) s += Math.random() < 0.25 ? '#' : '.';
            rows.push(s);
          }
          rows[0] = 'S' + rows[0].slice(1);
          rows[R - 1] = rows[R - 1].slice(0, C - 1) + 'G';
          return { grid: rows.join('\n'), hw: '1' };
        },
        run: function* ({ grid, hw }) {
          const rows = String(grid).split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean);
          if (rows.length < 1 || rows.length > 10) throw new Error('Use 1 to 10 rows.');
          const C = rows[0].length;
          if (C < 2 || C > 12) throw new Error('Rows must be 2 to 12 characters wide.');
          if (rows.some((r) => r.length !== C)) throw new Error('All rows must have the same length.');
          if (rows.some((r) => /[^.#SG]/.test(r))) throw new Error('Use only . # S G in the grid.');
          const flat = rows.join('');
          if ((flat.match(/S/g) || []).length !== 1 || (flat.match(/G/g) || []).length !== 1) throw new Error('The grid needs exactly one S and one G.');
          const W = Number(hw);
          if (!Number.isInteger(W) || W < 0 || W > 10) throw new Error('Heuristic weight: an integer from 0 to 10.');
          const R = rows.length;
          let sr = 0, sc = 0, gr = 0, gc = 0;
          for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
            if (rows[r][c] === 'S') { sr = r; sc = c; }
            if (rows[r][c] === 'G') { gr = r; gc = c; }
          }
          const key = (r, c) => r + ',' + c;
          const H = (r, c) => W * (Math.abs(r - gr) + Math.abs(c - gc));

          // optimal length by plain BFS, only used for the final report
          let optimal = -1;
          {
            const seen = { [key(sr, sc)]: 0 };
            const q = [[sr, sc]];
            for (let qi = 0; qi < q.length && optimal < 0; qi++) {
              const [r, c] = q[qi];
              if (r === gr && c === gc) { optimal = seen[key(r, c)]; break; }
              [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
                const nr = r + dr, nc = c + dc;
                if (nr < 0 || nc < 0 || nr >= R || nc >= C || rows[nr][nc] === '#' || seen[key(nr, nc)] !== undefined) return;
                seen[key(nr, nc)] = seen[key(r, c)] + 1;
                q.push([nr, nc]);
              });
            }
          }

          const g = {}, parent = {}, closed = {}, pathSet = {};
          let open = [], seq = 0, cur = null, expanded = 0, info = '';
          g[key(sr, sc)] = 0;
          open.push({ f: H(sr, sc), h: H(sr, sc), r: sr, c: sc, seq: seq++ });

          const view = () => {
            const cells = [], st = {};
            for (let r = 0; r < R; r++) {
              const row = [];
              for (let c = 0; c < C; c++) {
                const k = key(r, c), ch = rows[r][c];
                let label = '';
                if (ch === '#') { label = '#'; st[k] = 'dim'; }
                else {
                  if (g[k] !== undefined) {
                    label = String(g[k] + H(r, c));
                    st[k] = closed[k] ? 'visited' : 'frontier';
                  }
                  if (ch === 'S') { label = 'S'; st[k] = 'special'; }
                  if (ch === 'G') { label = 'G'; st[k] = 'special'; }
                  if (pathSet[k]) st[k] = 'path';
                  if (k === cur) st[k] = 'current';
                }
                row.push(label);
              }
              cells.push(row);
            }
            return [
              { kind: 'grid', label: 'Each number is f = g + h for that cell', cells, states: st },
              { kind: 'text', html: info },
            ];
          };

          info = `Start (${sr},${sc}), goal (${gr},${gc}). Heuristic weight = ${W}${W === 0 ? ' (plain Dijkstra)' : ''}. Optimal path length = ${optimal < 0 ? 'none' : optimal}.`;
          yield { line: 2, msg: `Start at (${sr},${sc}). Steps so far 0, guess to goal ${H(sr, sc)}.`, vars: { g: 0, h: H(sr, sc), f: H(sr, sc) }, views: view() };

          while (open.length) {
            open.sort((a, b) => a.f - b.f || a.h - b.h || a.seq - b.seq);
            const u = open.shift();
            const uk = key(u.r, u.c);
            if (closed[uk]) continue;                      // stale entry
            cur = uk;
            if (u.r === gr && u.c === gc) {
              let p = uk;
              while (p !== undefined) { pathSet[p] = true; p = parent[p]; }
              const L = g[uk];
              const verdict = L === optimal ? 'This is an optimal path.' : `Not optimal: the best path has length ${optimal}.`;
              info = `Goal reached. Path length ${L}; cells expanded: ${expanded}. ${verdict}`;
              yield { line: 5, msg: `Reached the goal! Path length ${L}, after checking ${expanded} cells. ${verdict}`, vars: { g: L, expanded, optimal }, views: view() };
              return;
            }
            closed[uk] = true;
            expanded++;
            info = `Expanded so far: <b>${expanded}</b>. Open list size: ${open.length}.`;
            yield { line: [4, 7], msg: `Take (${u.r},${u.c}): it has the lowest f = ${g[uk]} + ${u.h} = ${u.f}. Explore around it.`, vars: { r: u.r, c: u.c, g: g[uk], h: u.h, f: u.f, expanded }, views: view() };
            const pushed = [];
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
              const nr = u.r + dr, nc = u.c + dc;
              if (nr < 0 || nc < 0 || nr >= R || nc >= C || rows[nr][nc] === '#') return;
              const nk = key(nr, nc);
              if (closed[nk]) return;
              const ng = g[uk] + 1;
              if (g[nk] === undefined || ng < g[nk]) {
                g[nk] = ng;
                parent[nk] = uk;
                const h = H(nr, nc);
                open.push({ f: ng + h, h, r: nr, c: nc, seq: seq++ });
                pushed.push(`(${nr},${nc}) f=${ng + h}`);
              }
            });
            info = `Expanded so far: <b>${expanded}</b>. Open list size: ${open.length}.`;
            yield { line: [8, 9, 10, 11], msg: pushed.length ? `Added neighbours of (${u.r},${u.c}): ${pushed.join(', ')}.` : `Nothing new next to (${u.r},${u.c}).`, vars: { expanded, open: open.length }, views: view() };
          }
          cur = null;
          info = `Open list is empty after expanding ${expanded} cells: the goal is unreachable.`;
          yield { line: 12, msg: `Nothing left to try and no goal reached: no path.`, vars: { expanded }, views: view() };
        },
      },
    ],

    quiz: [
      {
        q: 'In A*, the priority used to pick the next node to expand is:',
        options: [
          'g(n), the cost from the start',
          'h(n), the estimated cost to the goal',
          'f(n) = g(n) + h(n)',
          'the node\'s insertion order',
        ],
        answer: 2,
        explain: 'A* expands the node with the smallest estimated total path cost f = g + h. Using only g gives Dijkstra; using only h gives greedy best-first search.',
      },
      {
        q: 'What does it mean for a heuristic to be <i>admissible</i>?',
        options: [
          'It is cheap to compute',
          'It never overestimates the true remaining cost to the goal',
          'It is exactly equal to the true remaining cost',
          'It is always an integer',
        ],
        answer: 1,
        explain: 'h(n) ≤ h*(n). An optimistic heuristic can only make nodes look better than they are, so the goal can never be popped while a cheaper path still hides in the queue.',
      },
      {
        q: 'What happens if you set h(n) = 0 for every node?',
        options: [
          'A* behaves exactly like Dijkstra',
          'A* never terminates',
          'A* becomes depth-first search',
          'A* returns non-optimal paths',
        ],
        answer: 0,
        explain: 'f = g + 0 = g, so the queue is ordered by the cost from the start, which is Dijkstra\'s rule. (With all costs equal it behaves like BFS.)',
      },
      {
        q: 'On a grid where you may move in 8 directions and every step (including diagonals) costs 1, which heuristic is admissible?',
        options: [
          'Manhattan distance |dx| + |dy|',
          'Twice the Manhattan distance',
          '|dx| + |dy| + 1',
          'Chebyshev distance max(|dx|, |dy|)',
        ],
        answer: 3,
        explain: 'With diagonals costing 1, one step can cut both dx and dy, so the true cost is max(|dx|, |dy|) on an empty grid. Manhattan (and anything bigger) overestimates and can lose optimality.',
      },
      {
        q: 'You multiply an admissible heuristic by 5 to make the search faster. What is the main risk?',
        options: [
          'The search may run forever',
          'The returned path may be longer than the optimal one',
          'The open list becomes unsorted',
          'The goal may never be found even though it is reachable',
        ],
        answer: 1,
        explain: 'The inflated h overestimates, so it is no longer admissible. A* still finds a path (it is complete on finite graphs) but optimality is lost, as the Greedy preset shows.',
      },
      {
        q: 'Which statement about a <i>consistent</i> heuristic is true?',
        options: [
          'It must be exactly the true distance',
          'It makes A* stop after the first node',
          'It allows nodes to be expanded multiple times for optimality',
          'h(u) ≤ cost(u,v) + h(v) for every edge, so a node popped from the open list already has its optimal g and is never re-opened',
        ],
        answer: 3,
        explain: 'Consistency makes f non-decreasing along any path, so the first expansion of a node is with its optimal g. That is why the closed set can safely skip repeated pops.',
      },
      {
        q: 'Unit-cost 4-direction grid, start (0,0), goal (2,3). What is h(0,0) with the Manhattan heuristic, and what is f of the start?',
        options: [
          '5 and 5',
          '3 and 3',
          '5 and 0',
          '6 and 6',
        ],
        answer: 0,
        explain: 'h = |2-0| + |3-0| = 5. g(start) = 0, so f = 0 + 5 = 5.',
      },
      {
        q: 'When is plain Dijkstra a better choice than A*?',
        options: [
          'The graph has negative edges',
          'You need shortest distances to all vertices, or have no useful goal-distance estimate',
          'The graph is a grid',
          'The graph is unweighted',
        ],
        answer: 1,
        explain: 'A* is built for one source-target pair guided by a heuristic. For all-targets queries, or when no good h exists, A* gains nothing (and with negative edges neither works). Grids and unweighted graphs are where A* or BFS shine.',
      },
    ],

    problems: [
      { title: 'Shortest Path in Binary Matrix', url: 'https://leetcode.com/problems/shortest-path-in-binary-matrix/', difficulty: 'Medium', note: 'BFS solves it; for A* use Chebyshev distance (8 directions, unit cost).' },
      { title: 'Shortest Path to Get Food', url: 'https://leetcode.com/problems/shortest-path-to-get-food/', difficulty: 'Medium', note: 'Multiple goals: BFS from the start; think about why a single-goal heuristic does not apply directly.' },
      { title: 'Open the Lock', url: 'https://leetcode.com/problems/open-the-lock/', difficulty: 'Medium', note: 'Search over 10^4 states; BFS works, A* needs a heuristic like per-wheel circular distance.' },
      { title: 'Path With Minimum Effort', url: 'https://leetcode.com/problems/path-with-minimum-effort/', difficulty: 'Medium', note: 'Dijkstra on a grid; a good place to practise the grid-priority-queue code that A* reuses.' },
      { title: 'Sliding Puzzle', url: 'https://leetcode.com/problems/sliding-puzzle/', difficulty: 'Hard', note: 'State-space search; try BFS first, then A* with the sum of tile Manhattan distances.' },
      { title: 'Minimum Moves to Reach Target with Rotations', url: 'https://leetcode.com/problems/minimum-moves-to-reach-target-with-rotations/', difficulty: 'Hard', note: 'State = (head, orientation); BFS or A* over a small implicit graph.' },
    ],
  });
})();
