// Unit: graphs-weighted-b  (kruskal, prim, scc, max-flow)
(function () {
  const { util } = DSA;

  // Hand-placed coordinates so the default graphs look clean; unknown ids fall back to the automatic circle layout.
  const POS_G = {
    A: { x: 12, y: 22 }, B: { x: 40, y: 8 }, C: { x: 72, y: 12 }, D: { x: 15, y: 72 },
    E: { x: 48, y: 50 }, F: { x: 42, y: 92 }, G: { x: 86, y: 72 }, H: { x: 92, y: 36 },
  };
  const POS_F = {
    S: { x: 8, y: 50 }, T: { x: 92, y: 50 }, A: { x: 28, y: 12 }, B: { x: 28, y: 88 },
    C: { x: 62, y: 12 }, D: { x: 62, y: 88 }, E: { x: 45, y: 50 },
  };
  const idsOf = (edges) => {
    const ids = [];
    edges.forEach((e) => { for (const x of [e.from, e.to]) if (!ids.includes(x)) ids.push(x); });
    return ids;
  };
  const nodesOf = (ids, pos) => ids.map((id) => (ids.every((x) => pos[x]) ? { id, x: pos[id].x, y: pos[id].y } : { id }));
  const letters = (n) => 'ABCDEFGHIJ'.slice(0, n).split('');
  // random connected undirected weighted graph on n letters (distinct weights so the MST is unique)
  const randWeighted = (n) => {
    const ids = letters(n), ws = util.shuffle(util.range(40).map((i) => i + 1)), out = [], seen = new Set();
    let k = 0;
    for (let i = 1; i < n; i++) { const j = util.randInt(0, i - 1); out.push(`${ids[j]}-${ids[i]} ${ws[k++]}`); seen.add(j + '-' + i); }
    const extra = util.randInt(3, 5);
    for (let t = 0; t < extra * 4 && out.length < n - 1 + extra; t++) {
      const a = util.randInt(0, n - 2), b = util.randInt(a + 1, n - 1);
      if (!seen.has(a + '-' + b)) { seen.add(a + '-' + b); out.push(`${ids[a]}-${ids[b]} ${ws[k++]}`); }
    }
    return out.join(', ');
  };

  // ───────────────────────────── KRUSKAL ─────────────────────────────
  DSA.topic({
    id: 'kruskal',
    title: "Kruskal's MST",
    level: 'intermediate',
    minutes: 45,
    summary: 'Build a minimum spanning tree by scanning edges from cheapest to costliest and keeping every edge that does not close a cycle (checked with union-find).',
    tags: ['graphs', 'minimum spanning tree', 'greedy', 'union-find', 'sorting'],
    prereqs: ['graph-representation', 'union-find', 'merge-sort'],

    glance: {
      idea: 'Connect every vertex with the <b>cheapest</b> set of edges: sort edges by weight and keep each one unless it would close a loop.',
      analogy: 'laying cable between towns — always buy the cheapest cable first, but never buy one between towns that are already linked.',
      steps: [
        'Sort all edges from lightest to heaviest.',
        'Start with every vertex in its own group (union-find).',
        'Take the next edge. If its two ends are in <b>different</b> groups, keep it and merge the groups.',
        'If both ends are already in the same group, skip it (it would make a cycle).',
        'Stop after V−1 edges. If the edges run out first, the graph is disconnected. Cost: O(E log E), the sort dominates.',
      ],
      when: [
        '"Cheapest way to connect all nodes" or "minimum spanning tree".',
        'Edges come as a list and the graph is <dfn title="Few edges compared with vertices">sparse</dfn>.',
        'Need the cheapest <i>k</i> groups: stop early, or drop the k−1 heaviest tree edges.',
      ],
      gotchas: [
        'Skipping the cycle check (or using a plain visited set) gives the wrong tree.',
        'Disconnected graph gives a forest with fewer than V−1 edges, not an error.',
        'Ties in weight can give different trees, but the same total.',
        'Naive union-find without compression can be slow.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Connect all towns with the least total cable.</p><div class="eg">A-B 4   A-C 1   B-C 2
Cheapest way to link A, B, C?
A-C (1) + B-C (2) = 3</div><p>We need a <dfn title="A set of edges that links every vertex with no loops">spanning tree</dfn> of the smallest total weight. The cheapest one is the <b>MST</b> (minimum spanning tree).</p>` },
      { title: 'The greedy idea', html: `<p>Go through the edges <b>cheapest first</b>. Take an edge if it helps. Skip it if it does not.</p><div class="eg">sorted: A-C 1, B-C 2, A-B 4</div><p>Why is cheapest-first safe? A cheap edge that links two separate pieces never hurts the final answer.</p>` },
      { title: 'When do we skip?', html: `<p>Skip an edge if its two ends are <b>already connected</b>. Adding it would make a loop, and a loop wastes money.</p><div class="eg">take A-C (1)   ok
take B-C (2)   ok
A-B (4): A and B already linked via C → skip</div>` },
      { title: 'How to check "already connected"', html: `<p>Use <dfn title="A structure that tracks groups; find(x) gives x's group leader, union merges two groups">union-find</dfn>. Each vertex starts alone.</p><div class="eg">find(A) == find(B)?  same group → skip
different group → keep edge, union(A, B)</div><p>Each check is almost instant.</p>` },
      { title: 'When to stop', html: `<p>A tree linking <i>V</i> towns has exactly <b>V−1</b> edges. Once you have them, stop. The rest would all be skipped anyway.</p><div class="eg">3 towns → 2 edges</div><p>If you run out of edges first, the graph was split in pieces.</p>` },
      { title: 'Cost and cue', html: `<p>Sorting is the slow part. With <i>E</i> edges it takes about <b>E × log E</b> steps: 1,000 edges ≈ 10,000 steps.</p><p class="big">“Sort edges, add if it joins two groups.”</p><p>Press <b>Play</b> and watch edges turn green or grey.</p>` },
    ],

    lesson: [
      {
        h: 'The problem: connect everything as cheaply as possible',
        html: `<p>Imagine you must lay cable between <i>n</i> offices. Some pairs of offices can be connected directly, each with a price. You want every office reachable from every other, and you want the <b>total price to be as small as possible</b>. Because extra cables only cost money, the best answer never contains a cycle: if there were a loop, you could remove its most expensive cable and everything would still be connected.</p>
        <p>A connected, acyclic subgraph that touches every vertex is called a <b>spanning tree</b>; with <code>V</code> vertices it always has exactly <code>V - 1</code> edges. The spanning tree with the smallest total weight is the <b>minimum spanning tree (MST)</b>. Typical uses: network design, clustering (cut the heaviest MST edges to get clusters), approximating the travelling salesman problem, and image segmentation.</p>
        <p>Kruskal's idea is the most natural greedy you can imagine: <b>look at all edges from cheapest to most expensive and take an edge whenever it does not create a cycle</b>. Cheap edges are always attractive, and the only reason to refuse one is that its two endpoints are already connected through edges we picked earlier.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Take the 7-vertex graph used in the visualizer: <code>A-B 7, A-D 5, B-C 8, B-D 9, B-E 7, C-E 5, D-E 15, D-F 6, E-F 8, E-G 9, F-G 11</code>. Sorted by weight (ties in input order):</p>
        <table><tr><th>#</th><th>Edge</th><th>Components before</th><th>Decision</th><th>Total</th></tr>
        <tr><td>1</td><td>A-D 5</td><td>A, D separate</td><td>take</td><td>5</td></tr>
        <tr><td>2</td><td>C-E 5</td><td>C, E separate</td><td>take</td><td>10</td></tr>
        <tr><td>3</td><td>D-F 6</td><td>{A,D} vs {F}</td><td>take</td><td>16</td></tr>
        <tr><td>4</td><td>A-B 7</td><td>{A,D,F} vs {B}</td><td>take</td><td>23</td></tr>
        <tr><td>5</td><td>B-E 7</td><td>{A,B,D,F} vs {C,E}</td><td>take</td><td>30</td></tr>
        <tr><td>6</td><td>B-C 8</td><td>both already in one component</td><td><b>skip</b> (cycle B-E-C)</td><td>30</td></tr>
        <tr><td>7</td><td>E-F 8</td><td>same component</td><td><b>skip</b></td><td>30</td></tr>
        <tr><td>8</td><td>B-D 9</td><td>same component</td><td><b>skip</b></td><td>30</td></tr>
        <tr><td>9</td><td>E-G 9</td><td>{A..F} vs {G}</td><td>take</td><td>39</td></tr></table>
        <p>That is 6 edges for 7 vertices, so we stop: <b>MST weight = 39</b>. The remaining edges (11 and 15) are never even examined, thanks to the early exit once <code>|T| = V - 1</code>.</p>`,
      },
      {
        h: 'How we test "does this edge close a cycle?" - union-find',
        html: `<p>Adding edge <code>(u, v)</code> to a forest creates a cycle <b>exactly when u and v are already in the same tree</b>. We need to answer that question up to <code>E</code> times and also merge trees as we go. Running DFS each time would cost O(V) per edge. The <b>Disjoint Set Union</b> (union-find) structure does both operations in nearly constant time:</p>
        <ul><li><code>find(x)</code>: return the representative (root) of x's component.</li>
        <li><code>union(a, b)</code>: merge the two components (attach the smaller tree under the bigger one - <i>union by size</i>).</li>
        <li><b>Path compression</b> flattens trees during <code>find</code>. Together the two tricks give amortised <code>O(alpha(V))</code> per operation, where alpha is the inverse Ackermann function, below 5 for any input that fits in the universe.</li></ul>
        <p>In the visualizer the "parent" table is the DSU array and each vertex shows its current root as a note. Watch two vertices get the same root note: from then on any edge between them is rejected. (The visualizer skips path compression so you can see the raw parent pointers.)</p>`,
      },
      {
        h: 'Why the greedy choice is correct',
        html: `<p>The proof rests on the <b>cut property</b>: for any partition of the vertices into two non-empty sets (a "cut"), the cheapest edge crossing the cut belongs to <i>some</i> MST (to every MST if it is the unique cheapest).</p>
        <p>Kruskal's accepted edge <code>(u, v)</code> is the cheapest remaining edge that joins two different components. Take the cut "component of u" vs "everything else". No edge crossing that cut is cheaper (cheaper ones were already processed - they were either taken, in which case they would be inside the component, or rejected because they stayed inside one component). So the cut property says the edge is safe. By induction, the set we hold after each step is always contained in some MST, and after <code>V - 1</code> acceptances it is a spanning tree, hence an MST.</p>
        <p>The mirror image is the <b>cycle property</b>: in any cycle, the strictly heaviest edge is in no MST. Rejected edges are exactly the heaviest edge of the cycle they would have closed (everything else on that cycle was cheaper or equal and was processed first).</p>
        <div class="callout"><b>Invariant.</b> After processing the first <i>k</i> sorted edges, the accepted edges form a spanning forest of the graph made from those <i>k</i> edges, and it has minimum weight among all such forests.</div>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>Disconnected graph:</b> there is no spanning tree. Kruskal naturally returns a <i>minimum spanning forest</i> with fewer than <code>V - 1</code> edges. Always check <code>|T| == V - 1</code> if the problem promises connectivity (or asks you to return -1).</li>
        <li><b>Equal weights:</b> the MST may not be unique, but its <i>total weight</i> is. All tie-breaking orders give the same total.</li>
        <li><b>Distinct weights:</b> the MST is then unique.</li>
        <li><b>Negative weights are fine</b> - only the order of weights matters. (Unlike Dijkstra, nothing here assumes non-negativity.)</li>
        <li><b>Self-loops and parallel edges:</b> a self-loop is always rejected (<code>find(u) == find(u)</code>); among parallel edges only the cheapest can win.</li>
        <li><b>Forgetting to compare roots:</b> comparing <code>parent[u] != parent[v]</code> instead of <code>find(u) != find(v)</code> is the classic DSU bug.</li>
        <li><b>Sorting on the wrong key:</b> sort on the weight, not on vertex ids.</li></ul>`,
      },
      {
        h: 'Variants and how to spot it in interviews',
        html: `<ul><li><b>Maximum spanning tree:</b> sort descending (or negate the weights).</li>
        <li><b>Second-best MST / "is this edge in some MST?":</b> use the cut/cycle properties on the Kruskal order.</li>
        <li><b>Clustering (k clusters):</b> run Kruskal and stop when only <i>k</i> components remain; the next edge weight is the spacing.</li>
        <li><b>Connecting components with the least cost</b> (e.g. "Min Cost to Connect All Points", "Connecting Cities With Minimum Cost"): build the edge list and run Kruskal.</li>
        <li><b>Critical and pseudo-critical edges:</b> rerun Kruskal with an edge forced in or banned.</li></ul>
        <p><b>Recognise it</b> when the statement says "connect all nodes with minimum total cost", "minimum cost to make the graph connected", or asks you to remove the maximum number/weight of edges while staying connected. <b>Kruskal vs Prim:</b> Kruskal is edge-centric and shines on sparse graphs or when edges are already in a list; Prim is vertex-centric and shines on dense graphs given as adjacency structures.</p>`,
      },
    ],
    takeaways: [
      'Sort edges ascending; accept an edge iff its endpoints are in <b>different</b> components - union-find answers that in near O(1).',
      'Correctness = cut property (cheapest edge across a cut is safe) and cycle property (heaviest edge of a cycle is not needed).',
      'Total time <code>O(E log E)</code> (the sort) = <code>O(E log V)</code>; space <code>O(V)</code> for the DSU.',
      'A connected graph yields exactly <code>V - 1</code> edges; fewer means the graph was disconnected (you got a spanning forest).',
      'Negative weights are fine; for a maximum spanning tree just sort in descending order.',
    ],

    pseudocode: [
      'procedure kruskal(V, E)',
      '  sort E by weight, ascending',
      '  make-set(v) for every vertex v',
      '  T ← { } ;  total ← 0',
      '  for each edge (u, v, w) in sorted order',
      '    if find(u) ≠ find(v) then',
      '      union(u, v)',
      '      T ← T ∪ {(u, v)} ;  total ← total + w',
      '    else skip the edge        // already connected: it would close a cycle',
      '    if |T| = |V| − 1 then break',
      '  return T                    // a spanning forest if G is disconnected',
    ],

    code: {
      python: `
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]  # path halving
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False                      # same component -> would form a cycle
        if self.size[ra] < self.size[rb]:     # union by size
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        return True


def kruskal(n, edges):
    """edges: list of (w, u, v) with vertices 0..n-1. Returns (total_weight, chosen_edges)."""
    dsu = DSU(n)
    mst, total = [], 0
    for w, u, v in sorted(edges):             # cheapest first
        if dsu.union(u, v):                   # different components -> safe edge
            mst.append((u, v, w))
            total += w
            if len(mst) == n - 1:             # tree is complete
                break
    return total, mst                         # len(mst) < n-1  =>  graph was disconnected


# A=0 B=1 C=2 D=3 E=4 F=5 G=6
edges = [(7, 0, 1), (5, 0, 3), (8, 1, 2), (9, 1, 3), (7, 1, 4), (5, 2, 4),
         (15, 3, 4), (6, 3, 5), (8, 4, 5), (9, 4, 6), (11, 5, 6)]
total, mst = kruskal(7, edges)
print(total, mst)
assert total == 39 and len(mst) == 6
forest = kruskal(4, [(1, 0, 1), (2, 2, 3)])   # disconnected: two components
assert forest[0] == 3 and len(forest[1]) == 2
`,
      java: `
import java.util.*;

public class Kruskal {
    static int[] parent, size;

    static int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];   // path halving
            x = parent[x];
        }
        return x;
    }

    static boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;          // would close a cycle
        if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra;
        size[ra] += size[rb];
        return true;
    }

    // edges[i] = {w, u, v}; returns total weight of the MST (forest if disconnected)
    static long kruskal(int n, int[][] edges) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
        Arrays.sort(edges, (x, y) -> Integer.compare(x[0], y[0]));
        long total = 0;
        int used = 0;
        for (int[] e : edges) {
            if (union(e[1], e[2])) {
                total += e[0];
                if (++used == n - 1) break;
            }
        }
        return total;
    }

    public static void main(String[] args) {
        int[][] edges = {
            {7, 0, 1}, {5, 0, 3}, {8, 1, 2}, {9, 1, 3}, {7, 1, 4}, {5, 2, 4},
            {15, 3, 4}, {6, 3, 5}, {8, 4, 5}, {9, 4, 6}, {11, 5, 6}
        };
        System.out.println(kruskal(7, edges));   // 39
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n), sz(n, 1) { iota(parent.begin(), parent.end(), 0); }
    int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }  // path halving
        return x;
    }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;            // same component -> cycle
        if (sz[a] < sz[b]) swap(a, b);
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
};

// edges: {w, u, v}
long long kruskal(int n, vector<array<int, 3>> edges) {
    sort(edges.begin(), edges.end());        // cheapest first (compares w, then u, v)
    DSU dsu(n);
    long long total = 0;
    int used = 0;
    for (auto& e : edges) {
        if (dsu.unite(e[1], e[2])) {
            total += e[0];
            if (++used == n - 1) break;
        }
    }
    return total;
}

int main() {
    vector<array<int, 3>> edges = {
        {7, 0, 1}, {5, 0, 3}, {8, 1, 2}, {9, 1, 3}, {7, 1, 4}, {5, 2, 4},
        {15, 3, 4}, {6, 3, 5}, {8, 4, 5}, {9, 4, 6}, {11, 5, 6}};
    cout << kruskal(7, edges) << endl;       // 39
    return 0;
}
`,
    },

    complexity: [
      { label: 'Sort edges', time: 'O(E log E)', space: 'O(E)', note: 'dominates the running time; log E = O(log V) because E ≤ V²' },
      { label: 'DSU operations', time: 'O(E · α(V))', space: 'O(V)', note: 'union by size + path compression; α is the inverse Ackermann function (&lt; 5)' },
      { label: 'Total', time: 'O(E log V)', space: 'O(V + E)', note: 'if edges are already sorted (or weights are small integers - counting sort) it drops to near-linear' },
    ],
    complexityNote: '<p>Without union by size/compression a naive DSU can degrade to O(V) per find, giving O(E·V) overall. With either trick alone you already get O(log V) per operation, so the total stays O(E log V).</p>',

    viz: [
      {
        title: "Kruskal's MST",
        legend: { current: 'edge being checked', done: 'edge kept in the tree', path: 'kept edge in the graph', dim: 'skipped edge (loop)', error: 'skipped in the list', special: 'group leader (root)' },
        inputs: [{ name: 'edges', label: 'Weighted undirected edges (A-B 4, ...)', type: 'edges', default: 'A-B 7, A-D 5, B-C 8, B-D 9, B-E 7, C-E 5, D-E 15, D-F 6, E-F 8, E-G 9, F-G 11' }],
        presets: [
          { label: 'Textbook (MST = 39)', values: { edges: 'A-B 7, A-D 5, B-C 8, B-D 9, B-E 7, C-E 5, D-E 15, D-F 6, E-F 8, E-G 9, F-G 11' } },
          { label: 'Square + diagonal', values: { edges: 'A-B 1, B-C 2, C-D 3, D-A 4, A-C 5' } },
          { label: 'Disconnected (forest)', values: { edges: 'A-B 3, B-C 1, A-C 2, D-E 4, E-F 1' } },
          { label: 'Equal weights', values: { edges: 'A-B 2, B-C 2, A-C 2, C-D 2, B-D 2' } },
        ],
        random: () => ({ edges: randWeighted(util.randInt(5, 8)) }),
        run: function* ({ edges }) {
          if (!edges.length) throw new Error('Give at least one edge.');
          if (edges.length > 20) throw new Error('Use at most 20 edges.');
          const ids = idsOf(edges);
          if (ids.length > 10) throw new Error('Use at most 10 vertices.');
          const n = ids.length;
          const nodes = nodesOf(ids, POS_G);
          const sorted = edges.map((e, i) => ({ ...e, i })).sort((a, b) => a.w - b.w || a.i - b.i);
          const ek = (e) => e.from + '-' + e.to;
          const lab = (e) => e.from + '-' + e.to + ' : ' + e.w;
          const parent = {}, size = {};
          ids.forEach((x) => { parent[x] = x; size[x] = 1; });
          const find = (x) => { while (parent[x] !== x) x = parent[x]; return x; };
          const T = [];
          let total = 0;
          const arrSt = {}, edgeSt = {}, nodeSt = {};
          const view = () => {
            const notes = {};
            ids.forEach((x) => { notes[x] = 'root ' + find(x); });
            const parSt = {};
            ids.forEach((x) => { if (parent[x] === x) parSt[x] = 'special'; });
            return [
              { kind: 'graph', nodes, edges: edges.map((e) => ({ from: e.from, to: e.to, w: e.w })), weighted: true, nodeStates: nodeSt, edgeStates: edgeSt, nodeNotes: notes, label: 'Graph (path = in MST, dim = rejected)' },
              { kind: 'array', items: sorted.map(lab), states: arrSt, label: 'Edges sorted by weight', showIndex: false },
              { kind: 'kv', data: parent, states: parSt, keyLabel: 'vertex', valueLabel: 'parent (DSU)', label: 'Union-find parent table' },
            ];
          };
          const vars = (extra) => Object.assign({ total, 'T size': T.length, need: n - 1 }, extra);
          yield { line: 2, msg: `Sort the ${edges.length} edges, cheapest first: ${sorted.map(lab).join(', ')}.`, vars: vars(), views: view() };
          yield { line: 3, msg: `Each vertex starts in its own group. We need ${n - 1} edges to link ${n} vertices.`, vars: vars(), views: view() };
          for (let k = 0; k < sorted.length; k++) {
            const e = sorted[k];
            arrSt[k] = 'current'; edgeSt[ek(e)] = 'current'; nodeSt[e.from] = 'current'; nodeSt[e.to] = 'current';
            yield { line: 5, msg: `Next cheapest edge: <b>${e.from}-${e.to}</b> (weight ${e.w}).`, vars: vars({ edge: e.from + '-' + e.to, w: e.w }), views: view() };
            const ru = find(e.from), rv = find(e.to);
            yield { line: 6, msg: `Group of ${e.from} = ${ru}, group of ${e.to} = ${rv}. ${ru !== rv ? 'Different groups, so keep it.' : 'Same group, so it would make a loop.'}`, vars: vars({ edge: e.from + '-' + e.to, 'find(u)': ru, 'find(v)': rv }), views: view() };
            delete nodeSt[e.from]; delete nodeSt[e.to];
            if (ru !== rv) {
              if (size[ru] < size[rv]) { parent[ru] = rv; size[rv] += size[ru]; } else { parent[rv] = ru; size[ru] += size[rv]; }
              yield { line: 7, msg: `Merge the groups of ${e.from} and ${e.to} into one.`, vars: vars({ edge: e.from + '-' + e.to }), views: view() };
              T.push(e); total += e.w;
              arrSt[k] = 'done'; edgeSt[ek(e)] = 'path';
              yield { line: 8, msg: `Keep ${e.from}-${e.to}. Total weight = ${total}, edges kept = ${T.length} of ${n - 1}.`, vars: vars({ edge: e.from + '-' + e.to }), views: view() };
            } else {
              arrSt[k] = 'error'; edgeSt[ek(e)] = 'dim';
              yield { line: 9, msg: `Skip ${e.from}-${e.to}: they are already connected.`, vars: vars({ edge: e.from + '-' + e.to }), views: view() };
            }
            if (T.length === n - 1) {
              yield { line: 10, msg: `Kept ${T.length} edges, enough to link everything. Stop early.`, vars: vars(), views: view() };
              break;
            }
          }
          const comps = new Set(ids.map(find)).size;
          yield { line: 11, msg: comps === 1
            ? `Done: ${T.map((e) => e.from + '-' + e.to).join(', ')}, total weight <b>${total}</b>.`
            : `The graph is in ${comps} separate pieces, so we get a <b>forest</b>: ${T.length} edges, total weight <b>${total}</b>.`,
          vars: vars(), views: view() };
        },
      },
    ],

    quiz: [
      { q: 'In what order does Kruskal\'s algorithm consider the edges?', options: ['By increasing weight', 'In BFS order from a start vertex', 'By decreasing weight', 'In the order they appear in the input'], answer: 0, explain: 'Kruskal sorts all edges ascending by weight and scans them once; the cheapest edge that joins two different components is always safe (cut property).' },
      { q: 'What is the overall time complexity of Kruskal\'s algorithm with a union-find (union by size + path compression)?', options: ['O(V²)', 'O(V + E)', 'O(E log V)', 'O(E · V)'], answer: 2, explain: 'Sorting the edges costs O(E log E) = O(E log V); the E union-find operations add only O(E α(V)), which is smaller.' },
      { q: 'Edges: A-B 1, B-C 2, A-C 3, C-D 4. Which edge does Kruskal reject?', options: ['A-B 1', 'B-C 2', 'C-D 4', 'A-C 3'], answer: 3, explain: 'After taking A-B and B-C, vertices A and C are already connected, so A-C (3) would close the cycle A-B-C. C-D joins a new vertex and is accepted.' },
      { q: 'A connected graph has 10 vertices. How many edges does every spanning tree of it have?', options: ['10', '9', '8', 'It depends on the weights'], answer: 1, explain: 'A tree on V vertices has exactly V − 1 edges (connected + acyclic). Weights do not change the count.' },
      { q: 'Why do we use union-find instead of running a DFS to test whether an edge creates a cycle?', options: ['DFS cannot detect cycles in undirected graphs', 'Union-find answers "same component?" and merges in near-constant amortised time, while a DFS costs O(V) per edge', 'Union-find uses less code but is slower', 'DFS only works on trees'], answer: 1, explain: 'DFS would work but cost O(V) per edge, giving O(E·V). Union-find makes each test and merge almost O(1).' },
      { q: 'The input graph is disconnected. What does the Kruskal loop produce?', options: ['An infinite loop', 'A minimum spanning forest (fewer than V − 1 edges)', 'An error because no MST exists', 'The MST of the largest component only'], answer: 1, explain: 'The loop simply runs out of edges. It has chosen an MST inside every component, i.e. a minimum spanning forest with V − c edges for c components.' },
      { q: 'How do you adapt Kruskal to find a <i>maximum</i> spanning tree?', options: ['Impossible - it only minimises', 'Reject edges that join different components', 'Run it twice and subtract', 'Sort the edges in descending order'], answer: 3, explain: 'The cut property works symmetrically: the heaviest edge across a cut is safe for a maximum spanning tree. Sorting descending (or negating weights) is enough.' },
      { q: 'If all edge weights are distinct, the minimum spanning tree is…', options: ['Unique', 'Never unique', 'Unique only if the graph is complete', 'Always a path'], answer: 0, explain: 'With distinct weights every cut has a unique cheapest edge, which must be in every MST - so there is only one MST.' },
    ],

    problems: [
      { title: 'Connecting Cities With Minimum Cost', url: 'https://leetcode.com/problems/connecting-cities-with-minimum-cost/', difficulty: 'Medium', note: 'Plain Kruskal; return -1 if fewer than n-1 edges were accepted.' },
      { title: 'Min Cost to Connect All Points', url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/', difficulty: 'Medium', note: 'Complete graph with Manhattan distances; Kruskal on all pairs or Prim in O(n²).' },
      { title: 'Number of Operations to Make Network Connected', url: 'https://leetcode.com/problems/number-of-operations-to-make-network-connected/', difficulty: 'Medium', note: 'Union-find: count spare cables and components; need components − 1 spare cables.' },
      { title: 'Road Reparation (CSES)', url: 'https://cses.fi/problemset/task/1675', difficulty: 'Medium', note: 'Direct MST with up to 2e5 edges; print IMPOSSIBLE if disconnected.' },
      { title: 'Optimize Water Distribution in a Village', url: 'https://leetcode.com/problems/optimize-water-distribution-in-a-village/', difficulty: 'Hard', note: 'Add a virtual node 0 connected to every house with the well cost, then run MST.' },
      { title: 'Find Critical and Pseudo-Critical Edges in MST', url: 'https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/', difficulty: 'Hard', note: 'Compare the MST weight when an edge is banned vs forced in.' },
    ],
  });

  // ───────────────────────────── PRIM ─────────────────────────────
  DSA.topic({
    id: 'prim',
    title: "Prim's MST",
    level: 'intermediate',
    minutes: 40,
    summary: 'Grow a single tree outward from a start vertex, always adding the cheapest edge that connects the tree to a new vertex (priority queue).',
    tags: ['graphs', 'minimum spanning tree', 'greedy', 'priority queue', 'heap'],
    prereqs: ['kruskal', 'heap-patterns', 'graph-representation'],

    glance: {
      idea: 'Grow one tree from a start vertex. Always add the <b>cheapest edge leaving the tree</b> that reaches a new vertex.',
      analogy: 'a growing oil-pipeline network — each time, extend it to the nearest town not yet connected.',
      steps: [
        'Put the start vertex in the tree. Push all its edges into a min-priority-queue.',
        'Pop the cheapest edge.',
        'If its far end is already in the tree, skip it (stale).',
        'Otherwise add that vertex and edge to the tree, then push the new vertex\'s edges to outside vertices.',
        'Repeat until the tree has V−1 edges or the queue is empty. Cost: O(E log V) with a heap, O(V²) with an array scan (dense).',
      ],
      when: [
        '"Minimum spanning tree" on a <dfn title="Many edges, close to V squared">dense</dfn> graph or with an adjacency list.',
        'Need the tree grown from a given start vertex.',
        'You already have a heap and Dijkstra-style code.',
      ],
      gotchas: [
        'Compare the <i>edge</i> weight, not the total distance (that is Dijkstra).',
        'Skip stale queue entries whose far end is already in the tree.',
        'Mark a vertex in-tree when you <i>pop</i> its edge, not when you push.',
        'Disconnected graph only spans the start\'s component. Undirected graphs only.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Same goal as Kruskal: cheapest way to link everything.</p><div class="eg">A-B 7   A-D 5   B-D 9
connect A, B, D cheaply → A-D 5 + A-B 7 = 12</div><p>Prim reaches it a different way: it grows <b>one</b> blob outward.</p>` },
      { title: 'Start small', html: `<p>Pick a start vertex. It is the whole tree for now. List every edge leaving the tree. These are the <dfn title="Edges that could be added next">candidates</dfn>.</p><div class="eg">tree = {A}
candidates: A-B 7, A-D 5</div>` },
      { title: 'Take the cheapest candidate', html: `<p>Add the cheapest candidate edge and its new vertex.</p><div class="eg">cheapest: A-D 5 → tree = {A, D}
new candidate: D-B 9
(A-B 7 is still waiting)</div><p>A <dfn title="Always gives you the smallest item first">priority queue</dfn> hands you the cheapest one fast.</p>` },
      { title: 'The skip rule', html: `<p>Sometimes the popped edge leads to a vertex <b>already in the tree</b>. Adding it would form a loop. Skip it.</p><div class="eg">tree = {A, D}: take A-B 7 → tree = {A, D, B}
pop D-B 9: B is already in → skip</div>` },
      { title: 'Finish', html: `<p>Stop when every vertex is in (V−1 edges), or the queue is empty.</p><p>Cost: with <i>E</i> edges and <i>V</i> vertices, about <b>E × log V</b> steps. 1,000 edges ≈ 10,000 steps.</p>` },
      { title: 'Prim vs Kruskal', html: `<p class="big">Prim grows one tree. Kruskal merges many pieces.</p><p>Press <b>Play</b> and watch the green tree spread from the start vertex.</p>` },
    ],

    lesson: [
      {
        h: 'Grow one tree instead of merging many',
        html: `<p>Kruskal builds an MST by merging a <i>forest</i> of many small trees. Prim takes the opposite view: keep <b>one</b> tree and make it bigger. Start from any vertex. At every step look at all edges that go from a vertex <i>inside</i> the tree to a vertex <i>outside</i> it, pick the <b>cheapest</b> of them, and add it (together with its new vertex).</p>
        <p>That is exactly the cut property again: the partition is "tree vs. the rest", and the cheapest edge crossing that cut is safe. It is the same flavour as Dijkstra's algorithm - a priority queue and a growing visited set - but the priority is the weight of a <i>single edge</i>, not the total distance from the source.</p>
        <div class="callout warn"><b>Prim is not Dijkstra.</b> Dijkstra orders by <code>dist[u] + w</code> (path length from the source); Prim orders by just <code>w</code>. Mixing them up is the most common bug when people write Prim from memory.</div>`,
      },
      {
        h: 'Worked example',
        html: `<p>Same 7-vertex graph as in the Kruskal lesson, starting at <b>A</b>. The table shows the frontier (edges leaving the tree) and the choice.</p>
        <table><tr><th>Step</th><th>Tree</th><th>Cheapest frontier edge</th><th>Total</th></tr>
        <tr><td>1</td><td>{A}</td><td>A-D 5 (others: A-B 7)</td><td>5</td></tr>
        <tr><td>2</td><td>{A,D}</td><td>D-F 6 (others: A-B 7, B-D 9, D-E 15)</td><td>11</td></tr>
        <tr><td>3</td><td>{A,D,F}</td><td>A-B 7 (others: E-F 8, F-G 11, ...)</td><td>18</td></tr>
        <tr><td>4</td><td>{A,B,D,F}</td><td>B-E 7</td><td>25</td></tr>
        <tr><td>5</td><td>{A,B,D,E,F}</td><td>C-E 5</td><td>30</td></tr>
        <tr><td>6</td><td>{A..F}</td><td>E-G 9 (F-G is 11)</td><td>39</td></tr></table>
        <p>Same total (39) as Kruskal - the tree is the same one, only discovered in a different order. Notice the order: Prim always extends from what it already owns, so the tree is connected at every moment, while Kruskal's partial result is usually a scattered forest.</p>`,
      },
      {
        h: 'Implementing it: the lazy priority queue',
        html: `<p>The easiest implementation uses a min-heap of <code>(weight, from, to)</code> entries:</p>
        <ol><li>Mark the start vertex as in-tree and push all of its edges.</li>
        <li>Pop the cheapest entry. If its target is <b>already in the tree</b>, the entry is stale - discard it (adding it would create a cycle).</li>
        <li>Otherwise the edge is safe: add the vertex, record the edge, push every edge from the new vertex to a vertex that is still outside.</li>
        <li>Stop when the tree has <code>V - 1</code> edges or the heap is empty.</li></ol>
        <p>This is "lazy" because we never remove or decrease entries; stale ones stay in the heap until popped. The heap holds at most <code>E</code> entries, so each push/pop costs <code>O(log E) = O(log V)</code>, for <code>O(E log V)</code> total. In the visualizer the queue shows stale entries dimmed; they are skipped on pop.</p>
        <p><b>Eager Prim</b> keeps for every outside vertex only the best known connecting edge (<code>key[v]</code>) and uses an indexed heap with decrease-key (or a Fibonacci heap) to get <code>O(E + V log V)</code>. For <b>dense graphs</b> (E close to V²) the simplest option is an array scan: pick the outside vertex with the smallest <code>key</code> in O(V), giving <code>O(V²)</code> with no heap at all - this is the best choice when the graph is given as an adjacency matrix or is complete (e.g. points in the plane).</p>`,
      },
      {
        h: 'Why it is correct',
        html: `<p>Let <code>S</code> be the vertices currently in the tree and let <code>T</code> be the chosen edges. <b>Invariant:</b> <code>T</code> is contained in some minimum spanning tree.</p>
        <ul><li><b>Base:</b> <code>T</code> is empty - trivially inside any MST.</li>
        <li><b>Step:</b> the edge <code>e</code> we add is the cheapest edge leaving <code>S</code>, i.e. the cheapest edge crossing the cut <code>(S, V∖S)</code>. No edge of <code>T</code> crosses this cut (they are all inside <code>S</code>). By the cut property, <code>T ∪ {e}</code> is still contained in some MST.</li>
        <li><b>End:</b> after <code>V - 1</code> steps all vertices are in <code>S</code> and <code>T</code> is a spanning tree inside an MST - hence an MST itself.</li></ul>
        <p>Negative edge weights do not matter - Prim only compares weights, never adds them along a path (unlike Dijkstra, which breaks on negative edges).</p>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>Disconnected graph:</b> the heap becomes empty before the tree is complete; you only get the MST of the start vertex's component. To get a forest, restart Prim from every unvisited vertex.</li>
        <li><b>Stale entries:</b> forgetting the "already in tree" check silently produces a cycle (and a wrong, too-heavy "tree").</li>
        <li><b>Marking visited too early:</b> mark a vertex when you <i>pop</i> an edge to it, not when you push (otherwise a cheaper edge to the same vertex pushed later is ignored).</li>
        <li><b>Using <code>dist + w</code> as the key</b> - that is Dijkstra, giving a shortest-path tree rather than an MST.</li>
        <li><b>Ties:</b> any tie-break gives an MST of the same total weight.</li>
        <li><b>Directed graphs:</b> Prim/Kruskal are for undirected graphs. The directed analogue (minimum arborescence) needs the Chu-Liu/Edmonds algorithm.</li></ul>`,
      },
      {
        h: 'Prim vs Kruskal, and spotting MST problems',
        html: `<table><tr><th></th><th>Kruskal</th><th>Prim (heap)</th></tr>
        <tr><td>Works on</td><td>edge list</td><td>adjacency list / matrix</td></tr>
        <tr><td>Time</td><td>O(E log V)</td><td>O(E log V) (O(V²) dense)</td></tr>
        <tr><td>Extra structure</td><td>union-find</td><td>priority queue</td></tr>
        <tr><td>Intermediate result</td><td>forest</td><td>always a connected tree</td></tr>
        <tr><td>Best for</td><td>sparse graphs, edges given as a list</td><td>dense graphs, implicit/complete graphs</td></tr></table>
        <p><b>How to recognise an MST problem:</b> "connect all points / cities / computers", "minimum total cable / road / pipe cost", "fewest total cost so that every node can reach every other". If the cost is a <i>bottleneck</i> (minimise the largest edge on a path), the MST also solves it: the path between two vertices inside the MST minimises the maximum edge weight (the minimax path property).</p>`,
      },
    ],
    takeaways: [
      'Prim grows <b>one</b> tree from a start vertex, always taking the cheapest edge that leaves the tree (cut property).',
      'Lazy implementation: min-heap of edges; skip a popped edge whose target is already in the tree.',
      '<code>O(E log V)</code> with a binary heap, <code>O(V²)</code> with a plain array (best for dense graphs).',
      'The key is the single edge weight, <b>not</b> distance from the source - that would be Dijkstra.',
      'On a disconnected graph Prim only spans the start vertex\'s component.',
    ],

    pseudocode: [
      'procedure prim(G, s)',
      '  inTree[s] ← true ;  push every edge (s, v, w) into PQ',
      '  while PQ is not empty and |T| < |V| − 1',
      '    (w, u, v) ← PQ.popMin()            // u is already in the tree',
      '    if inTree[v] then continue         // stale entry: would close a cycle',
      '    inTree[v] ← true ;  T ← T ∪ {(u, v)} ;  total ← total + w',
      '    for each edge (v, x, y) with not inTree[x]: PQ.push((y, v, x))',
      '  return T                             // spans only the component of s',
    ],

    code: {
      python: `
import heapq

def prim(n, adj, start=0):
    """adj[u] = list of (v, w). Returns (total_weight, edges) for the component of start."""
    in_tree = [False] * n
    in_tree[start] = True
    pq = [(w, start, v) for v, w in adj[start]]
    heapq.heapify(pq)
    mst, total = [], 0
    while pq and len(mst) < n - 1:
        w, u, v = heapq.heappop(pq)        # cheapest edge leaving the tree (maybe stale)
        if in_tree[v]:
            continue                       # v already reached by a cheaper edge
        in_tree[v] = True
        mst.append((u, v, w))
        total += w
        for x, wx in adj[v]:
            if not in_tree[x]:
                heapq.heappush(pq, (wx, v, x))
    return total, mst


# A=0 B=1 C=2 D=3 E=4 F=5 G=6
edges = [(0, 1, 7), (0, 3, 5), (1, 2, 8), (1, 3, 9), (1, 4, 7), (2, 4, 5),
         (3, 4, 15), (3, 5, 6), (4, 5, 8), (4, 6, 9), (5, 6, 11)]
adj = [[] for _ in range(7)]
for u, v, w in edges:
    adj[u].append((v, w))
    adj[v].append((u, w))
total, mst = prim(7, adj, 0)
print(total, mst)
assert total == 39 and len(mst) == 6
assert prim(7, adj, 6)[0] == 39          # any start vertex gives the same total weight
`,
      java: `
import java.util.*;

public class Prim {
    // adj.get(u) = list of {v, w}; returns the MST weight of the component containing start
    static long prim(int n, List<List<int[]>> adj, int start) {
        boolean[] inTree = new boolean[n];
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0])); // {w, v}
        inTree[start] = true;
        for (int[] e : adj.get(start)) pq.add(new int[]{e[1], e[0]});
        long total = 0;
        int used = 0;
        while (!pq.isEmpty() && used < n - 1) {
            int[] top = pq.poll();
            int w = top[0], v = top[1];
            if (inTree[v]) continue;               // stale entry
            inTree[v] = true;
            total += w;
            used++;
            for (int[] e : adj.get(v))
                if (!inTree[e[0]]) pq.add(new int[]{e[1], e[0]});
        }
        return total;
    }

    public static void main(String[] args) {
        int n = 7;
        int[][] edges = {{0,1,7},{0,3,5},{1,2,8},{1,3,9},{1,4,7},{2,4,5},
                         {3,4,15},{3,5,6},{4,5,8},{4,6,9},{5,6,11}};
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(new int[]{e[1], e[2]});
            adj.get(e[1]).add(new int[]{e[0], e[2]});
        }
        System.out.println(prim(n, adj, 0));       // 39
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

// adj[u] = list of {v, w}; returns MST weight of the component containing start
long long prim(int n, const vector<vector<pair<int, int>>>& adj, int start) {
    vector<bool> inTree(n, false);
    // min-heap of {w, v}
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
    inTree[start] = true;
    for (auto [v, w] : adj[start]) pq.push({w, v});
    long long total = 0;
    int used = 0;
    while (!pq.empty() && used < n - 1) {
        auto [w, v] = pq.top();
        pq.pop();
        if (inTree[v]) continue;                   // stale entry
        inTree[v] = true;
        total += w;
        used++;
        for (auto [x, wx] : adj[v])
            if (!inTree[x]) pq.push({wx, x});
    }
    return total;
}

int main() {
    int n = 7;
    vector<array<int, 3>> edges = {{0,1,7},{0,3,5},{1,2,8},{1,3,9},{1,4,7},{2,4,5},
                                   {3,4,15},{3,5,6},{4,5,8},{4,6,9},{5,6,11}};
    vector<vector<pair<int, int>>> adj(n);
    for (auto& e : edges) {
        adj[e[0]].push_back({e[1], e[2]});
        adj[e[1]].push_back({e[0], e[2]});
    }
    cout << prim(n, adj, 0) << endl;               // 39
    return 0;
}
`,
    },

    complexity: [
      { label: 'Binary heap (lazy)', time: 'O(E log V)', space: 'O(E)', note: 'each edge is pushed at most twice (once per endpoint) and popped once' },
      { label: 'Indexed heap / Fibonacci', time: 'O(E + V log V)', space: 'O(V)', note: 'decrease-key variant; Fibonacci heaps are rarely worth the constant factor' },
      { label: 'Array scan (dense)', time: 'O(V²)', space: 'O(V)', note: 'best when E ≈ V², e.g. complete graphs or adjacency matrices' },
    ],
    complexityNote: '<p>Since <code>E ≤ V²</code>, <code>log E ≤ 2 log V</code>, so heap sizes of order E still cost O(log V) per operation.</p>',

    viz: [
      {
        title: "Prim's MST",
        legend: { frontier: 'candidate edge in the queue', current: 'edge just popped', path: 'edge kept in the tree', done: 'vertex already in tree', dim: 'old entry (far end already in tree)' },
        inputs: [
          { name: 'edges', label: 'Weighted undirected edges (A-B 4, ...)', type: 'edges', default: 'A-B 7, A-D 5, B-C 8, B-D 9, B-E 7, C-E 5, D-E 15, D-F 6, E-F 8, E-G 9, F-G 11' },
          { name: 'start', label: 'Start vertex', type: 'string', default: 'A' },
        ],
        presets: [
          { label: 'Textbook from A (39)', values: { edges: 'A-B 7, A-D 5, B-C 8, B-D 9, B-E 7, C-E 5, D-E 15, D-F 6, E-F 8, E-G 9, F-G 11', start: 'A' } },
          { label: 'Textbook from G', values: { edges: 'A-B 7, A-D 5, B-C 8, B-D 9, B-E 7, C-E 5, D-E 15, D-F 6, E-F 8, E-G 9, F-G 11', start: 'G' } },
          { label: 'Triangle + tail', values: { edges: 'A-B 4, B-C 1, A-C 2, C-D 7', start: 'A' } },
          { label: 'Disconnected', values: { edges: 'A-B 3, B-C 1, A-C 2, D-E 4', start: 'A' } },
        ],
        random: () => ({ edges: randWeighted(util.randInt(5, 8)), start: 'A' }),
        run: function* ({ edges, start }) {
          if (!edges.length) throw new Error('Give at least one edge.');
          if (edges.length > 20) throw new Error('Use at most 20 edges.');
          const ids = idsOf(edges);
          if (ids.length > 10) throw new Error('Use at most 10 vertices.');
          const s = (start || '').trim() || ids[0];
          if (!ids.includes(s)) throw new Error('Start vertex "' + s + '" is not in the graph.');
          const n = ids.length;
          const nodes = nodesOf(ids, POS_G);
          const ek = (e) => e.from + '-' + e.to;
          const adj = {};
          ids.forEach((x) => { adj[x] = []; });
          edges.forEach((e) => {
            adj[e.from].push({ to: e.to, w: e.w, key: ek(e) });
            adj[e.to].push({ to: e.from, w: e.w, key: ek(e) });
          });
          const inTree = {}, T = [], pq = [];
          let total = 0, seq = 0;
          const treeKeys = new Set();
          let cur = null, lastPop = null;
          const push = (u, x, w, key) => { pq.push({ u, v: x, w, key, seq: seq++ }); pq.sort((a, b) => a.w - b.w || a.seq - b.seq); };
          const lab = (it) => it.u + '→' + it.v + ' : ' + it.w;
          const view = () => {
            const es = {}, ns = {}, qs = {};
            pq.forEach((it, i) => { if (inTree[it.v]) qs[i] = 'dim'; else { qs[i] = 'frontier'; es[it.key] = 'frontier'; } });
            treeKeys.forEach((k) => { es[k] = 'path'; });
            ids.forEach((x) => { if (inTree[x]) ns[x] = 'done'; });
            if (cur) { es[cur.key] = 'current'; ns[cur.v] = 'current'; }
            const notes = {};
            ids.forEach((x) => { if (inTree[x]) notes[x] = 'in tree'; });
            return [
              { kind: 'graph', nodes, edges: edges.map((e) => ({ from: e.from, to: e.to, w: e.w })), weighted: true, nodeStates: ns, edgeStates: es, nodeNotes: notes, label: 'Graph (path = tree edge, frontier = candidate edge)' },
              { kind: 'queue', items: pq.map(lab), states: qs, label: 'Priority queue (cheapest at the front; dim = old entry, far end already in tree)' },
              { kind: 'text', html: `<b>Tree edges:</b> ${T.length ? T.map((e) => e.u + '-' + e.v + '(' + e.w + ')').join(', ') : '(none yet)'}<br><b>Total weight:</b> ${total}` },
            ];
          };
          const vars = (extra) => Object.assign({ total, 'T size': T.length, need: n - 1, 'PQ size': pq.length }, extra);
          inTree[s] = true;
          adj[s].forEach((a) => push(s, a.to, a.w, a.key));
          yield { line: 2, msg: `Start at <b>${s}</b>. It joins the tree and its ${adj[s].length} edges go in the queue.`, vars: vars({ start: s }), views: view() };
          while (pq.length && T.length < n - 1) {
            const it = pq.shift();
            cur = it;
            yield { line: 4, msg: `Take the cheapest edge: <b>${it.u}→${it.v}</b> (weight ${it.w}).`, vars: vars({ u: it.u, v: it.v, w: it.w }), views: view() };
            if (inTree[it.v]) {
              yield { line: 5, msg: `${it.v} is already in the tree, so skip this edge (it would make a loop).`, vars: vars({ u: it.u, v: it.v, w: it.w }), views: view() };
              cur = null;
              continue;
            }
            inTree[it.v] = true; T.push(it); total += it.w; treeKeys.add(it.key);
            yield { line: 6, msg: `${it.v} is new, so add edge ${it.u}-${it.v}. Total weight = ${total}, edges = ${T.length} of ${n - 1}.`, vars: vars({ u: it.u, v: it.v, w: it.w }), views: view() };
            cur = null;
            const added = [];
            adj[it.v].forEach((a) => { if (!inTree[a.to]) { push(it.v, a.to, a.w, a.key); added.push(it.v + '→' + a.to + '(' + a.w + ')'); } });
            if (added.length) yield { line: 7, msg: `Queue ${it.v}'s edges to new vertices: ${added.join(', ')}.`, vars: vars({ v: it.v }), views: view() };
          }
          const count = ids.filter((x) => inTree[x]).length;
          yield { line: 8, msg: count === n
            ? `Done: ${T.length} edges, total weight <b>${total}</b>.`
            : `Queue empty with only ${count} of ${n} vertices reached: the graph is split. Tree weight <b>${total}</b>.`,
          vars: vars(), views: view() };
        },
      },
    ],

    quiz: [
      { q: 'How does Prim\'s algorithm choose the next edge?', options: ['The cheapest unused edge anywhere in the graph', 'The cheapest edge connecting the current tree to a vertex outside it', 'The edge that gives the shortest distance from the start', 'A random edge from the start vertex'], answer: 1, explain: 'Prim keeps a single growing tree and always adds the cheapest edge crossing the cut (tree, rest) - safe by the cut property. Option 0 is Kruskal, option 2 is Dijkstra.' },
      { q: 'What is the key difference between Prim and Dijkstra?', options: ['Prim uses a queue, Dijkstra uses a stack', 'Dijkstra works on undirected graphs only', 'There is no difference', 'Prim prioritises by the single edge weight, Dijkstra by dist[u] + w'], answer: 3, explain: 'Dijkstra\'s priority is the total path length from the source; Prim\'s is only the weight of the connecting edge.' },
      { q: 'Time complexity of Prim with a binary heap on a graph with V vertices and E edges?', options: ['O(E log V)', 'O(V²)', 'O(V + E)', 'O(E²)'], answer: 0, explain: 'Each edge enters the heap at most twice and each push/pop costs O(log E) = O(log V).' },
      { q: 'Which implementation is usually best for a dense graph stored as an adjacency matrix (E ≈ V²)?', options: ['Heap-based Prim, O(E log V)', 'Kruskal with sorting, O(E log E)', 'Array-scan Prim, O(V²)', 'BFS'], answer: 2, explain: 'With E ≈ V², an O(V²) scan for the minimum key beats E log V and needs no heap.' },
      { q: 'In lazy Prim, why must we skip a popped edge whose target is already in the tree?', options: ['The weight might be negative', 'It would add a second connection to a vertex and create a cycle', 'It means the graph is disconnected', 'The heap is corrupted'], answer: 1, explain: 'The entry was pushed when its target was still outside, but a cheaper edge reached the target first. Taking it now would form a cycle.' },
      { q: 'Prim is run from vertex A on a disconnected graph. What is returned?', options: ['An MST of the whole graph', 'An error', 'An MST of the connected component containing A', 'The cheapest single edge'], answer: 2, explain: 'The tree can only grow along edges, so it stops when the component of A is exhausted and the heap is empty.' },
      { q: 'Does Prim\'s algorithm still give a correct MST if some edge weights are negative?', options: ['No - it requires non-negative weights like Dijkstra', 'Only if the graph is a tree', 'Only for directed graphs', 'Yes - it only compares weights and never sums them along a path'], answer: 3, explain: 'The cut property holds for any real weights. Negative weights break Dijkstra because it assumes distances never shrink; Prim has no such assumption.' },
      { q: 'Graph: A-B 4, A-C 1, B-C 2, C-D 5. Starting at A, which edge does Prim add FIRST and which SECOND?', options: ['A-B then B-C', 'A-C then B-C', 'A-C then C-D', 'B-C then A-C'], answer: 1, explain: 'From {A}: edges A-B 4 and A-C 1, take A-C. From {A,C}: frontier is A-B 4, B-C 2, C-D 5 → take B-C (2).' },
    ],

    problems: [
      { title: 'Min Cost to Connect All Points', url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/', difficulty: 'Medium', note: 'Complete graph: array-scan Prim in O(n²) is ideal.' },
      { title: 'Connecting Cities With Minimum Cost', url: 'https://leetcode.com/problems/connecting-cities-with-minimum-cost/', difficulty: 'Medium', note: 'Prim from city 1; if fewer than n cities are reached, return -1.' },
      { title: 'Path With Minimum Effort', url: 'https://leetcode.com/problems/path-with-minimum-effort/', difficulty: 'Medium', note: 'Minimax path: the MST (or a Dijkstra variant using max instead of sum) solves it.' },
      { title: 'Swim in Rising Water', url: 'https://leetcode.com/problems/swim-in-rising-water/', difficulty: 'Hard', note: 'Prim-like expansion with a heap keyed by the cell value (bottleneck path).' },
      { title: 'Optimize Water Distribution in a Village', url: 'https://leetcode.com/problems/optimize-water-distribution-in-a-village/', difficulty: 'Hard', note: 'Virtual source node connected to each house with the well cost.' },
      { title: 'Minimum Spanning Tree (GfG)', url: 'https://www.geeksforgeeks.org/problems/minimum-spanning-tree/1', difficulty: 'Medium', note: 'Return the MST weight; try both Prim and Kruskal.' },
    ],
  });

  // ───────────────────────────── SCC ─────────────────────────────
  const SCC_COLORS = ['found', 'special', 'path', 'pivot', 'frontier', 'compare', 'swap', 'error'];

  DSA.topic({
    id: 'scc',
    title: 'Strongly Connected Components',
    level: 'advanced',
    minutes: 50,
    summary: 'Split a directed graph into maximal groups of vertices that can all reach each other, using two depth-first passes (Kosaraju).',
    tags: ['graphs', 'directed graph', 'dfs', 'kosaraju', 'tarjan', 'condensation'],
    prereqs: ['dfs', 'topological-sort', 'cycle-detection'],

    glance: {
      idea: 'Split a directed graph into groups where every vertex can reach every other. Kosaraju: DFS to record finish order, then DFS on the <b>reversed</b> graph.',
      analogy: 'friend circles where messages only travel one way — a circle is a group where everyone can eventually reach everyone.',
      steps: [
        'Run DFS on G from every unvisited vertex. When a vertex finishes, push it on a stack.',
        'Reverse every edge to build the transpose graph.',
        'Pop vertices from the stack (latest finisher first).',
        'If the vertex has no component yet, run DFS on the reversed graph from it.',
        'Everything that DFS reaches is one component. Repeat until the stack is empty. Cost: O(V+E), two DFS passes.',
      ],
      when: [
        '"Groups that can reach each other" in a directed graph.',
        'Shrinking a directed graph into a DAG of components, then using topological order or DP.',
        '2-SAT, or detecting which cycles are linked.',
      ],
      gotchas: [
        'Pass 2 must use the <i>reversed</i> graph and the finish order from pass 1.',
        'Push on <b>finish</b>, not on first visit.',
        'Deep recursion can overflow the stack: use an iterative DFS for big inputs.',
        'Single vertices with no cycle are components of size 1.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Find the “mutual reach” groups.</p><div class="eg">A→B→C→A   (a loop)
C→D             (D cannot get back)
groups: {A,B,C}  {D}</div><p>A <dfn title="The biggest possible group of vertices that can all reach each other">strongly connected component</dfn> (SCC) is such a group.</p>` },
      { title: 'Why it is tricky', html: `<p>One DFS from A reaches B, C and D. It cannot tell that D is <b>not</b> in A's group.</p><p>We need to also check the way <b>back</b>. That is why we reverse the edges later.</p>` },
      { title: 'Pass 1: record finish order', html: `<p>Run DFS. When a vertex has <b>nothing new left</b> to explore, it <dfn title="Done with all its outgoing edges">finishes</dfn>. Push it on a stack.</p><div class="eg">DFS A→B→C→D
D finishes first, then C, B, A
stack, top first: A B C D</div>` },
      { title: 'Flip all edges', html: `<p>Reverse every arrow. A loop stays a loop, so groups stay the same. But the one-way bridge between groups now points the other way.</p><div class="eg">C→D   becomes   D→C
from A you can no longer escape to D</div>` },
      { title: 'Pass 2: pop and explore', html: `<p>Pop the top of the stack. If it is unlabelled, DFS on the flipped graph. Everything reached is <b>one group</b>.</p><div class="eg">pop A → reaches C, B → {A,B,C}
pop B, C → already grouped, skip
pop D → only leads to C (taken) → {D}</div>` },
      { title: 'Cost and cue', html: `<p>Two DFS passes, each visiting every vertex (<i>V</i>) and edge (<i>E</i>) once: about <b>V + E</b> steps. Fast at any size.</p><p class="big">“DFS, flip edges, DFS in reverse finish order.”</p><p>Press <b>Play</b> and watch colours mark each group.</p>` },
    ],

    lesson: [
      {
        h: 'What is a strongly connected component?',
        html: `<p>In an <i>undirected</i> graph, "connected component" is easy: if you can get from a to b you can get back. In a <i>directed</i> graph reachability is one-way, so we need a stronger notion. Two vertices <code>u</code> and <code>v</code> are <b>strongly connected</b> if there is a directed path <code>u → v</code> <b>and</b> a directed path <code>v → u</code>. This relation is reflexive, symmetric and transitive, so it cuts the vertex set into disjoint classes. Each class is a <b>strongly connected component (SCC)</b>: a maximal set of vertices in which everybody can reach everybody else.</p>
        <p>Think of a one-way street map: an SCC is a part of town where you can drive from any intersection to any other and then return. Web pages that link to each other in loops, mutually dependent modules, states in a Markov chain, and variables in a 2-SAT formula are all SCC problems.</p>
        <p>Every vertex belongs to exactly one SCC (a lone vertex with no cycle through it is its own SCC of size 1). In a DAG every vertex is its own SCC - so "number of SCCs = number of vertices" is a quick test for acyclicity.</p>`,
      },
      {
        h: 'The condensation DAG - why SCCs are useful',
        html: `<p>Collapse each SCC into a single super-vertex and keep one edge <code>C1 → C2</code> whenever any original edge goes from a vertex in C1 to a vertex in C2. The result is the <b>condensation graph</b>, and it is always a <b>DAG</b>: if two components pointed at each other along a cycle, they would actually be one component.</p>
        <p>This is the main payoff: hard questions on directed graphs with cycles become easy questions on a DAG - topological order, longest path, counting reachable nodes, DP over components, "how many source components do I need to start from to reach everything?" and so on.</p>
        <p>Example used in the visualizer: <code>A→B, B→C, C→A, B→D, D→E, E→F, F→D, G→F, G→H, H→G</code> has three SCCs: <code>{A,B,C}</code>, <code>{D,E,F}</code>, <code>{G,H}</code>, and the condensation is <code>{G,H} → {D,E,F} ← {A,B,C}</code> (one edge from <code>{A,B,C}</code> via <code>B→D</code>, one from <code>{G,H}</code> via <code>G→F</code>).</p>`,
      },
      {
        h: "Kosaraju's algorithm, step by step",
        html: `<p>The idea needs one observation about DFS finishing times: if there is an edge from component <b>C1</b> to component <b>C2</b> in the condensation, then the <b>latest finishing time in C1 is larger than the latest finishing time in C2</b>. (Either DFS enters C1 first and then reaches all of C2 before finishing C1's first vertex, or it enters C2 first and can never get back to C1, so C2 completes earlier.) Consequently the vertex that finishes <i>last</i> overall lies in a <b>source component</b> of the condensation (a component with no incoming edges).</p>
        <ol><li><b>Pass 1.</b> Run DFS on <code>G</code>, starting a new DFS from every unvisited vertex. Push each vertex onto a stack the moment it <i>finishes</i> (post-order).</li>
        <li><b>Reverse</b> all edges to get the transpose graph <code>G<sup>T</sup></code>. It has exactly the same SCCs as <code>G</code> (u and v reach each other in both directions either way), but the condensation edges flip direction.</li>
        <li><b>Pass 2.</b> Pop vertices from the stack (latest finisher first). If a vertex is unvisited, run a DFS on <code>G<sup>T</sup></code> from it: everything it reaches is exactly one SCC. Label those vertices with a new component id.</li></ol>
        <p><b>Why pass 2 is correct:</b> the first popped vertex lies in a source component of <code>G</code>, which is a <i>sink</i> component of <code>G<sup>T</sup></code>. A DFS from a sink component of <code>G<sup>T</sup></code> cannot leave it, so it collects exactly that SCC. Mark it visited and repeat; the next unvisited vertex with the latest finish time is again in a sink component of what remains.</p>
        <div class="callout">In the visualizer, pass 1 shows <code>f=k</code> notes (finish order) and the finish stack; pass 2 switches to the reversed graph and colours each component. Watch how DFS in pass 2 refuses to cross into an already-labelled component.</div>`,
      },
      {
        h: 'Worked trace',
        html: `<p>Graph: <code>A→B, B→C, C→A, B→D, D→E, E→F, F→D, G→F, G→H, H→G</code>.</p>
        <table><tr><th>Pass 1 (on G)</th><th>Result</th></tr>
        <tr><td>DFS(A): A → B → C (C→A already visited), C finishes; back in B go to D → E → F (F→D visited), F, E, D finish; B finishes; A finishes</td><td>finish order: C, F, E, D, B, A</td></tr>
        <tr><td>DFS(G): G: edge G→F leads to the visited F, edge G→H goes to H; H→G is visited so H finishes, then G finishes</td><td>finish order: C, F, E, D, B, A, H, G</td></tr></table>
        <table><tr><th>Pass 2 (on G<sup>T</sup>), pop order G, H, A, B, D, E, F, C</th><th>Component</th></tr>
        <tr><td>pop <b>G</b>, unlabelled. In G<sup>T</sup> G only leads to H (the reversed edge H→G); H leads back to G. The edge G→F was reversed to F→G, so G cannot walk to F.</td><td>C1 = {G, H}</td></tr>
        <tr><td>pop H: already labelled, skip. pop <b>A</b>: reversed edges give A→C, C→B, B→A. B→D was reversed to D→B, so A, B, C cannot reach D.</td><td>C2 = {A, C, B}</td></tr>
        <tr><td>pop B: skip. pop <b>D</b>: D→B (labelled C2, refuse), D→F, F→E, F→G (labelled C1, refuse), E→D. Nothing else is reachable.</td><td>C3 = {D, F, E}</td></tr>
        <tr><td>pop E, F, C: all labelled, skip.</td><td>done</td></tr></table>
        <p>Three components, found with just two linear scans.</p>`,
      },
      {
        h: "Tarjan's algorithm (single pass) and edge cases",
        html: `<p><b>Tarjan's algorithm</b> finds SCCs with a single DFS. Each vertex gets a discovery index <code>disc[v]</code> and a <code>low[v]</code> = the smallest discovery index reachable using tree edges followed by at most one edge to a vertex that is still on the DFS stack. Vertices are pushed on a stack when discovered. When <code>low[v] == disc[v]</code>, <code>v</code> is the root of an SCC: pop the stack down to <code>v</code> - those vertices form the component. It runs in <code>O(V + E)</code> too, with half the passes and no transpose graph, which is why competitive programmers prefer it. Kosaraju is easier to explain and to remember, so it is the one we visualise.</p>
        <p><b>Edge cases and pitfalls</b></p>
        <ul><li><b>Recursion depth:</b> a path graph with 10<sup>5</sup>+ vertices overflows the call stack in Python (and sometimes in Java/C++). Use an explicit stack - the Python reference code does.</li>
        <li><b>Self-loops</b> and <b>parallel edges</b> do not change SCCs.</li>
        <li><b>Do not forget to start DFS from every vertex</b> in pass 1 - the graph may not be reachable from one source.</li>
        <li><b>Pass 2 order:</b> must be decreasing finish time. Using the original vertex order is the classic bug.</li>
        <li><b>Do not rebuild the visited array wrongly:</b> pass 2 needs a fresh visited array, pass 1's is full.</li>
        <li>Component ids from Kosaraju come out in <b>topological order of the condensation</b> (first found = a source component); Tarjan yields them in reverse topological order.</li></ul>`,
      },
      {
        h: 'Using SCCs in interviews',
        html: `<ul><li><b>Collapse and solve on a DAG:</b> compute SCC ids, build the condensation, then run topological DP (min/max, counting, longest path).</li>
        <li><b>Minimum number of vertices to reach everything:</b> count SCCs with in-degree 0 in the condensation.</li>
        <li><b>Is the graph strongly connected?</b> It is iff there is exactly one SCC - or check that a DFS from any vertex reaches everything in both <code>G</code> and <code>G<sup>T</sup></code>.</li>
        <li><b>2-SAT:</b> build the implication graph and check no variable shares an SCC with its negation.</li>
        <li><b>Deadlock / dependency cycles:</b> any SCC of size ≥ 2 (or a self-loop) is a cycle.</li>
        <li><b>Critical connections</b> in an <i>undirected</i> graph uses the same low-link idea as Tarjan, but is about bridges, not SCCs.</li></ul>
        <p>Whenever a problem says "directed graph", "mutually reachable", "groups that can reach each other" or "cycles must be treated as one unit", think SCC.</p>`,
      },
    ],
    takeaways: [
      'An SCC is a maximal set of vertices that can all reach each other; every vertex is in exactly one SCC.',
      'Kosaraju: DFS on G recording finish order → reverse the edges → DFS on G<sup>T</sup> in decreasing finish order; each DFS tree is one SCC.',
      'Both Kosaraju and Tarjan run in <code>O(V + E)</code> time and <code>O(V)</code> extra space.',
      'Contracting every SCC gives the condensation graph, which is always a DAG - turn cyclic problems into DAG problems.',
      'A directed graph is acyclic iff every SCC has size 1 (and there are no self-loops).',
    ],

    pseudocode: [
      'procedure kosaraju(G)',
      '  // pass 1: DFS on G, push each vertex when it FINISHES',
      '  for each vertex v: if not visited, dfs1(v)',
      '  dfs1(u): mark u ; for each edge u→x with x unvisited: dfs1(x) ; push u on stack',
      '  GT ← G with every edge reversed',
      '  // pass 2: DFS on GT in decreasing finish time',
      '  for v popped from the stack: if v not yet in a component',
      '    count ← count + 1 ; dfs2(v) on GT labels every reachable unlabelled vertex',
      '  return the component labels',
    ],

    code: {
      python: `
def kosaraju(n, edges):
    """edges: list of (u, v) directed, vertices 0..n-1. Returns (count, comp) with comp[v] = component id."""
    g = [[] for _ in range(n)]
    rg = [[] for _ in range(n)]
    for u, v in edges:
        g[u].append(v)
        rg[v].append(u)                      # transpose graph

    # pass 1: iterative DFS on g, record vertices in order of FINISHING
    seen = [False] * n
    order = []
    for s in range(n):
        if seen[s]:
            continue
        seen[s] = True
        stack = [(s, 0)]                     # (vertex, index of next neighbour to try)
        while stack:
            u, i = stack.pop()
            if i < len(g[u]):
                stack.append((u, i + 1))
                v = g[u][i]
                if not seen[v]:
                    seen[v] = True
                    stack.append((v, 0))
            else:
                order.append(u)              # u finished

    # pass 2: DFS on the transpose in decreasing finish time
    comp = [-1] * n
    count = 0
    for s in reversed(order):
        if comp[s] != -1:
            continue
        comp[s] = count
        stack = [s]
        while stack:
            u = stack.pop()
            for v in rg[u]:
                if comp[v] == -1:
                    comp[v] = count
                    stack.append(v)
        count += 1
    return count, comp


# A=0 B=1 C=2 D=3 E=4 F=5 G=6 H=7
edges = [(0, 1), (1, 2), (2, 0), (1, 3), (3, 4), (4, 5), (5, 3), (6, 5), (6, 7), (7, 6)]
count, comp = kosaraju(8, edges)
print(count, comp)
assert count == 3
assert comp[0] == comp[1] == comp[2] and comp[3] == comp[4] == comp[5] and comp[6] == comp[7]
assert len({comp[0], comp[3], comp[6]}) == 3
assert kosaraju(3, [(0, 1), (1, 2)])[0] == 3   # a DAG: every vertex is its own SCC
`,
      java: `
import java.util.*;

public class SCC {
    static List<Integer>[] g, rg;
    static boolean[] seen;
    static int[] comp;
    static Deque<Integer> order = new ArrayDeque<>();   // finish order (top = latest finisher)

    static void dfs1(int u) {
        seen[u] = true;
        for (int v : g[u]) if (!seen[v]) dfs1(v);
        order.push(u);                                  // u finished
    }

    static void dfs2(int u, int id) {
        comp[u] = id;
        for (int v : rg[u]) if (comp[v] == -1) dfs2(v, id);
    }

    @SuppressWarnings("unchecked")
    static int kosaraju(int n, int[][] edges) {
        g = new List[n]; rg = new List[n];
        for (int i = 0; i < n; i++) { g[i] = new ArrayList<>(); rg[i] = new ArrayList<>(); }
        for (int[] e : edges) { g[e[0]].add(e[1]); rg[e[1]].add(e[0]); }
        seen = new boolean[n];
        comp = new int[n];
        Arrays.fill(comp, -1);
        for (int s = 0; s < n; s++) if (!seen[s]) dfs1(s);   // pass 1
        int count = 0;
        while (!order.isEmpty()) {                           // pass 2, decreasing finish time
            int s = order.pop();
            if (comp[s] == -1) dfs2(s, count++);
        }
        return count;
    }

    public static void main(String[] args) {
        int[][] edges = {{0,1},{1,2},{2,0},{1,3},{3,4},{4,5},{5,3},{6,5},{6,7},{7,6}};
        System.out.println(kosaraju(8, edges));              // 3
        System.out.println(Arrays.toString(comp));
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

int n;
vector<vector<int>> g, rg;
vector<bool> seen;
vector<int> order_, comp;

void dfs1(int u) {
    seen[u] = true;
    for (int v : g[u]) if (!seen[v]) dfs1(v);
    order_.push_back(u);                        // u finished
}

void dfs2(int u, int id) {
    comp[u] = id;
    for (int v : rg[u]) if (comp[v] == -1) dfs2(v, id);
}

int kosaraju(int nn, const vector<pair<int, int>>& edges) {
    n = nn;
    g.assign(n, {}); rg.assign(n, {});
    for (auto [u, v] : edges) { g[u].push_back(v); rg[v].push_back(u); }
    seen.assign(n, false);
    comp.assign(n, -1);
    order_.clear();
    for (int s = 0; s < n; s++) if (!seen[s]) dfs1(s);       // pass 1
    int count = 0;
    for (int i = n - 1; i >= 0; i--) {                       // pass 2: decreasing finish time
        int s = order_[i];
        if (comp[s] == -1) dfs2(s, count++);
    }
    return count;
}

int main() {
    vector<pair<int, int>> edges = {{0,1},{1,2},{2,0},{1,3},{3,4},{4,5},{5,3},{6,5},{6,7},{7,6}};
    cout << kosaraju(8, edges) << endl;                      // 3
    for (int c : comp) cout << c << " ";
    cout << endl;
    return 0;
}
`,
    },

    complexity: [
      { label: "Kosaraju (2 DFS)", time: 'O(V + E)', space: 'O(V + E)', note: 'two linear DFS passes plus building the transpose graph' },
      { label: "Tarjan (1 DFS)", time: 'O(V + E)', space: 'O(V)', note: 'single pass with disc/low arrays and an explicit stack; no transpose needed' },
    ],
    complexityNote: '<p>Both run in linear time in the size of the graph. Recursive DFS uses O(V) call-stack depth in the worst case, which is why large inputs need an iterative DFS.</p>',

    viz: [
      {
        title: "Kosaraju's SCC",
        legend: { current: 'vertex being explored', visited: 'waiting for its neighbours', done: 'finished (f = finish number, on stack)', path: 'edge followed', dim: 'edge already seen', found: 'component colour', special: 'component colour', pivot: 'component colour', frontier: 'component colour', compare: 'component colour', swap: 'component colour', error: 'component colour' },
        inputs: [{ name: 'edges', label: 'Directed edges (A>B, B>C, ...)', type: 'edges', default: 'A>B, B>C, C>A, B>D, D>E, E>F, F>D, G>F, G>H, H>G' }],
        presets: [
          { label: '3 components', values: { edges: 'A>B, B>C, C>A, B>D, D>E, E>F, F>D, G>F, G>H, H>G' } },
          { label: 'One big cycle', values: { edges: 'A>B, B>C, C>D, D>E, E>A' } },
          { label: 'DAG (all singletons)', values: { edges: 'A>B, A>C, B>D, C>D, D>E' } },
          { label: 'Two cycles joined', values: { edges: 'A>B, B>A, B>C, C>D, D>C' } },
        ],
        random: () => {
          const n = util.randInt(5, 8), ids = letters(n), out = [], seen = new Set();
          const m = util.randInt(n, n + 4);
          for (let t = 0; t < m * 4 && out.length < m; t++) {
            const a = util.randInt(0, n - 1), b = util.randInt(0, n - 1);
            if (a !== b && !seen.has(a + '>' + b)) { seen.add(a + '>' + b); out.push(ids[a] + '>' + ids[b]); }
          }
          return { edges: out.join(', ') };
        },
        run: function* ({ edges }) {
          if (!edges.length) throw new Error('Give at least one edge.');
          if (edges.length > 20) throw new Error('Use at most 20 edges.');
          const ids = idsOf(edges);
          if (ids.length > 10) throw new Error('Use at most 10 vertices.');
          const nodes = nodesOf(ids, POS_G);
          const adj = {}, radj = {};
          ids.forEach((x) => { adj[x] = []; radj[x] = []; });
          edges.forEach((e) => { adj[e.from].push(e.to); radj[e.to].push(e.from); });
          const visited = {}, comp = {}, fin = {}, order = [];
          const nodeSt = {}, edgeSt = {};
          let pass = 1, finCount = 0, compCount = 0, stackLeft = [];
          const notes = () => {
            const o = {};
            ids.forEach((x) => { if (pass === 1) { if (fin[x]) o[x] = 'f=' + fin[x]; } else if (comp[x] !== undefined) o[x] = 'C' + (comp[x] + 1); });
            return o;
          };
          const view = () => {
            const gEdges = pass === 1 ? edges.map((e) => ({ from: e.from, to: e.to })) : edges.map((e) => ({ from: e.to, to: e.from }));
            const ns = Object.assign({}, nodeSt);
            if (pass === 2) ids.forEach((x) => { if (comp[x] !== undefined && ns[x] !== 'current') ns[x] = SCC_COLORS[comp[x] % SCC_COLORS.length]; });
            return [
              { kind: 'graph', nodes, edges: gEdges, directed: true, nodeStates: ns, edgeStates: edgeSt, nodeNotes: notes(), label: pass === 1 ? 'Pass 1: graph G' : 'Pass 2: transpose graph G<sup>T</sup> (all edges reversed)' },
              { kind: 'stack', items: pass === 1 ? order : stackLeft, label: pass === 1 ? 'Finish stack (top = latest finisher)' : 'Finish stack still to pop (top = next start)' },
            ];
          };
          const vars = (extra) => Object.assign({ pass, finished: order.length, components: compCount }, extra);
          function* dfs1(u) {
            visited[u] = true; nodeSt[u] = 'current';
            yield { line: 4, msg: `Visit ${u}. Its outgoing edges: ${adj[u].length ? adj[u].map((x) => u + '→' + x).join(', ') : '(none)'}.`, vars: vars({ u }), views: view() };
            for (const x of adj[u]) {
              if (!visited[x]) {
                edgeSt[u + '-' + x] = 'path';
                yield { line: 4, msg: `Edge ${u}→${x}: ${x} is new, so go there.`, vars: vars({ u, x }), views: view() };
                nodeSt[u] = 'visited';
                yield* dfs1(x);
                nodeSt[u] = 'current';
              } else {
                edgeSt[u + '-' + x] = 'dim';
                yield { line: 4, msg: `Edge ${u}→${x}: ${x} was already visited, skip.`, vars: vars({ u, x }), views: view() };
              }
            }
            order.push(u); fin[u] = ++finCount; nodeSt[u] = 'done';
            yield { line: 4, msg: `${u} has nowhere new to go. It finishes #${fin[u]} and goes on the stack.`, vars: vars({ u }), views: view() };
          }
          function* dfs2(u, id) {
            comp[u] = id; nodeSt[u] = 'current';
            yield { line: 8, msg: `${u} joins group C${id + 1}.`, vars: vars({ u, component: id + 1 }), views: view() };
            delete nodeSt[u];
            for (const x of radj[u]) {
              const key = u + '-' + x;
              if (comp[x] === undefined) {
                edgeSt[key] = 'path';
                yield { line: 8, msg: `Reversed edge ${u}→${x}: ${x} has no group yet, so it joins this one.`, vars: vars({ u, x, component: id + 1 }), views: view() };
                yield* dfs2(x, id);
              } else {
                edgeSt[key] = 'dim';
                yield { line: 8, msg: `Reversed edge ${u}→${x}: ${x} is already in C${comp[x] + 1}${comp[x] === id ? '' : ' (another group), so stay out'}.`, vars: vars({ u, x, component: id + 1 }), views: view() };
              }
            }
          }
          yield { line: 3, msg: `Pass 1: explore the graph, and push each vertex on a stack when it <b>finishes</b>.`, vars: vars(), views: view() };
          for (const v of ids) if (!visited[v]) {
            yield { line: 3, msg: `${v} is unvisited: start exploring from ${v}.`, vars: vars({ v }), views: view() };
            yield* dfs1(v);
          }
          yield { line: 3, msg: `Pass 1 done. Finish order: ${order.join(', ')}.`, vars: vars(), views: view() };
          pass = 2;
          Object.keys(edgeSt).forEach((k) => delete edgeSt[k]);
          Object.keys(nodeSt).forEach((k) => delete nodeSt[k]);
          stackLeft = order.slice();
          yield { line: 5, msg: 'Pass 2: flip every edge. Groups stay the same, but now exploring cannot leak into other groups.', vars: vars(), views: view() };
          for (let i = order.length - 1; i >= 0; i--) {
            const v = order[i];
            stackLeft = order.slice(0, i);
            if (comp[v] !== undefined) {
              yield { line: 7, msg: `Pop ${v}: already in C${comp[v] + 1}, skip.`, vars: vars({ v }), views: view() };
              continue;
            }
            const id = compCount++;
            yield { line: 7, msg: `Pop ${v}: no group yet, so start C${id + 1}.`, vars: vars({ v, component: id + 1 }), views: view() };
            yield* dfs2(v, id);
            Object.keys(edgeSt).forEach((k) => delete edgeSt[k]);
            const members = ids.filter((x) => comp[x] === id);
            yield { line: 8, msg: `Nothing more to reach: C${id + 1} = {${members.join(', ')}}.`, vars: vars({ v, component: id + 1 }), views: view() };
          }
          const groups = [];
          for (let c = 0; c < compCount; c++) groups.push('C' + (c + 1) + ' = {' + ids.filter((x) => comp[x] === c).join(', ') + '}');
          yield { line: 9, msg: `Done: <b>${compCount}</b> group${compCount === 1 ? '' : 's'}: ${groups.join('; ')}.`, vars: vars(), views: view() };
        },
      },
    ],

    quiz: [
      { q: 'Two vertices u and v are in the same strongly connected component iff…', options: ['There is an edge between them', 'There is a path u → v or a path v → u', 'There is a path u → v and a path v → u', 'They have the same in-degree'], answer: 2, explain: 'Strong connectivity needs reachability in both directions. A path in only one direction is not enough.' },
      { q: 'What is the time complexity of Kosaraju\'s algorithm?', options: ['O(V · E)', 'O(V²)', 'O(E log V)', 'O(V + E)'], answer: 3, explain: 'Two DFS passes (plus building the transpose) each touch every vertex and edge once.' },
      { q: 'Why does Kosaraju\'s second pass run on the <i>reversed</i> graph?', options: ['To find shortest paths', 'Reversing keeps the SCCs but makes the latest-finishing component a sink, so DFS cannot leak into other components', 'To make the graph undirected', 'To detect negative cycles'], answer: 1, explain: 'The latest finisher is in a source component of G; in G<sup>T</sup> that component has no outgoing edges, so DFS from it stays inside the SCC.' },
      { q: 'A directed graph with 6 vertices is a DAG. How many SCCs does it have?', options: ['6', '1', '3', '0'], answer: 0, explain: 'A cycle is needed for two vertices to reach each other. In a DAG there are none, so each vertex is alone in its component.' },
      { q: 'Graph A→B, B→A, B→C, C→D, D→C. How many SCCs?', options: ['1', '2', '3', '4'], answer: 1, explain: '{A,B} reach each other, {C,D} reach each other, and the single edge B→C is one-way, so the two groups remain separate.' },
      { q: 'In pass 2 of Kosaraju, in what order are start vertices taken?', options: ['Increasing finish time', 'Alphabetical / index order', 'Decreasing finish time (last finisher first)', 'Random order'], answer: 2, explain: 'The last vertex to finish in pass 1 is in a source component of G, so starting there in G<sup>T</sup> collects exactly one SCC. Other orders can merge components.' },
      { q: 'The condensation graph (every SCC contracted to one node) is always…', options: ['A tree', 'A DAG', 'Strongly connected', 'Bipartite'], answer: 1, explain: 'If the contracted graph had a cycle, the components on it could all reach each other and would have been a single SCC.' },
      { q: 'Which statement about Tarjan\'s algorithm is TRUE?', options: ['It needs the transpose graph', 'It runs in O(V²)', 'It finds all SCCs in a single DFS using disc and low values', 'It only works on DAGs'], answer: 2, explain: 'Tarjan keeps a stack and low-link values; when low[v] == disc[v], v is the root of an SCC and the stack is popped down to v. It is O(V + E) with one pass.' },
    ],

    problems: [
      { title: 'Find the Town Judge', url: 'https://leetcode.com/problems/find-the-town-judge/', difficulty: 'Easy', note: 'Warm-up on directed graphs and in/out-degrees.' },
      { title: 'Course Schedule', url: 'https://leetcode.com/problems/course-schedule/', difficulty: 'Medium', note: 'Possible iff every SCC is a single vertex without a self-loop (no cycle).' },
      { title: 'Minimum Number of Vertices to Reach All Nodes', url: 'https://leetcode.com/problems/minimum-number-of-vertices-to-reach-all-nodes/', difficulty: 'Medium', note: 'Answer = vertices with in-degree 0 (for a DAG); with cycles, count source SCCs.' },
      { title: 'Strongly Connected Components (Kosaraju) (GfG)', url: 'https://www.geeksforgeeks.org/problems/strongly-connected-components-kosarajus-algo/1', difficulty: 'Medium', note: 'Direct implementation of the algorithm in this lesson.' },
      { title: 'Planets and Kingdoms (CSES)', url: 'https://cses.fi/problemset/task/1683', difficulty: 'Medium', note: 'Print the SCC id of every vertex; n, m up to 1e5 - use an iterative DFS or Tarjan.' },
      { title: 'Find Eventual Safe States', url: 'https://leetcode.com/problems/find-eventual-safe-states/', difficulty: 'Medium', note: 'Safe nodes cannot reach any cycle (any SCC of size 2+ or self-loop); reverse-graph topological sort.' },
      { title: 'Critical Connections in a Network', url: 'https://leetcode.com/problems/critical-connections-in-a-network/', difficulty: 'Hard', note: 'Same low-link idea as Tarjan, on an undirected graph (bridges).' },
    ],
  });

  // ───────────────────────────── MAX FLOW ─────────────────────────────
  DSA.topic({
    id: 'max-flow',
    title: 'Maximum Flow (Edmonds-Karp)',
    level: 'advanced',
    minutes: 55,
    summary: 'Push as much "stuff" as possible from a source to a sink through capacity-limited edges by repeatedly augmenting along shortest residual paths found with BFS.',
    tags: ['graphs', 'network flow', 'bfs', 'ford-fulkerson', 'min-cut', 'bipartite matching'],
    prereqs: ['bfs', 'graph-representation', 'dijkstra'],

    glance: {
      idea: 'Find the most you can push from source to sink. Repeat: BFS for a path with spare room, push the <b>bottleneck</b> amount along it, until no path is left.',
      analogy: 'water through pipes of different widths — the narrowest pipe on a route limits how much that route can carry.',
      steps: [
        'Start with zero flow on every edge. Room on an edge = capacity − flow; its reverse edge has room = flow.',
        'BFS from the source using only edges with spare (residual) room.',
        'No path to the sink? Stop. The total flow is the maximum.',
        'Find the bottleneck: the smallest spare room along the path.',
        'Add the bottleneck to each edge on the path, and allow undoing it on the reverse edge. Repeat. Cost: O(V·E²).',
      ],
      when: [
        '"Maximum amount" through a network with capacities.',
        'Bipartite matching, assigning jobs, or disjoint paths.',
        'Min cut: cheapest set of edges to disconnect source from sink.',
      ],
      gotchas: [
        'Forgetting reverse edges can stop at a non-maximum answer.',
        'Must use BFS (shortest path), or running time can blow up.',
        'Parallel edges: add their capacities.',
        'Sink unreachable gives 0 flow. Undirected edge = two directed edges.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">How much can we send from S (start) to T (end)?</p><div class="eg">S →(5)→ A →(3)→ T
Pipe sizes in brackets.
Most we can push: 3</div><p>Each edge has a <dfn title="Maximum amount an edge can carry">capacity</dfn>. The narrowest edge on the route limits the flow.</p>` },
      { title: 'Find a path, push flow', html: `<p>Find any route with room. Push as much as its narrowest edge allows (the <b>bottleneck</b>).</p><div class="eg">S→A (5), A→T (3)
bottleneck = 3
push 3 → S→A 3/5, A→T 3/3</div><p>"3/5" means flow 3 of capacity 5.</p>` },
      { title: 'Spare room', html: `<p>The <dfn title="Capacity minus flow already used">residual</dfn> room is what is left on each edge. Next time, only use edges with room left.</p><div class="eg">S→A: 5−3 = 2 left
A→T: 3−3 = 0 → full</div>` },
      { title: 'The undo trick', html: `<p>Pushing flow also creates a <b>backward</b> edge with room to <b>cancel</b> it. This lets us fix early bad choices.</p><div class="eg">we sent 3 along S→A
now A→S has 3 room:
a later path may send 3 back, cancelling it</div>` },
      { title: 'Why BFS and when to stop', html: `<p>Pick the path with the <b>fewest edges</b> (BFS). That gives a guaranteed bound. Stop when BFS cannot reach T. Total flow is the answer.</p><p>Cost: with <i>V</i> vertices and <i>E</i> edges, at worst about <b>V × E²</b> steps. Usually much faster.</p>` },
      { title: 'Remember it', html: `<p class="big">“BFS a path, push the bottleneck, repeat.”</p><p>When BFS gets stuck, the full edges at the wall are the <b>min cut</b>: their capacities add up to the max flow.</p><p>Press <b>Play</b> and watch the flow/capacity labels fill up.</p>` },
    ],

    lesson: [
      {
        h: 'Flow networks: pipes with capacities',
        html: `<p>A <b>flow network</b> is a directed graph where every edge <code>u → v</code> has a <b>capacity</b> <code>c(u,v) ≥ 0</code> (how much can pass through that pipe), together with a <b>source</b> <code>s</code> and a <b>sink</b> <code>t</code>. A <b>flow</b> assigns every edge an amount <code>f(u,v)</code> such that</p>
        <ul><li><b>capacity constraint:</b> <code>0 ≤ f(u,v) ≤ c(u,v)</code>;</li>
        <li><b>conservation:</b> for every vertex except <code>s</code> and <code>t</code>, flow in = flow out (nothing is created or lost in the middle).</li></ul>
        <p>The <b>value</b> of a flow is the net amount leaving <code>s</code> (equals the amount entering <code>t</code>). The <b>maximum flow</b> problem asks for the flow of largest value. Think of water through pipes, cars through roads, packets through a network, or goods through a supply chain.</p>
        <p>The surprise is how many problems hide inside this one: bipartite matching, assigning tasks to workers, project selection, image segmentation, baseball elimination, and counting edge-disjoint paths are all max-flow problems in disguise.</p>`,
      },
      {
        h: 'The residual graph - the key idea',
        html: `<p>A greedy attempt - repeatedly find any path with spare capacity and push flow along it - can get stuck with a <i>non-maximum</i> flow, because an early choice may block better routes. The fix is to allow ourselves to <b>undo</b> flow. The <b>residual graph</b> <code>G<sub>f</sub></code> records what is still possible:</p>
        <ul><li>A <b>forward residual edge</b> <code>u → v</code> with capacity <code>c(u,v) − f(u,v)</code> (room left).</li>
        <li>A <b>backward residual edge</b> <code>v → u</code> with capacity <code>f(u,v)</code> (the amount we may cancel, i.e. push back).</li></ul>
        <p>An <b>augmenting path</b> is any path from <code>s</code> to <code>t</code> in the residual graph using only edges with positive residual capacity. Its <b>bottleneck</b> is the smallest residual capacity along it. Pushing the bottleneck along the path - increasing flow on forward edges, decreasing it on backward ones - keeps the flow valid and increases its value.</p>
        <div class="callout"><b>Theorem (Ford-Fulkerson).</b> A flow is maximum if and only if the residual graph contains no augmenting path.</div>
        <p>Plain Ford-Fulkerson picks augmenting paths arbitrarily (usually with DFS). With integer capacities it always terminates, but it can take up to <code>O(E · |f*|)</code> steps - terrible if capacities are huge. <b>Edmonds-Karp</b> simply chooses the <b>shortest</b> augmenting path (fewest edges) using <b>BFS</b>. That one change gives a hard polynomial bound.</p>`,
      },
      {
        h: 'Worked example (the visualizer default)',
        html: `<p>Network (CLRS): <code>S→A 16, S→B 13, A→C 12, B→A 4, B→D 14, C→B 9, C→T 20, D→C 7, D→T 4</code>.</p>
        <table><tr><th>Round</th><th>Shortest augmenting path (BFS)</th><th>Bottleneck</th><th>Total flow</th></tr>
        <tr><td>1</td><td>S → A → C → T</td><td>min(16, 12, 20) = 12</td><td>12</td></tr>
        <tr><td>2</td><td>S → B → D → T</td><td>min(13, 14, 4) = 4</td><td>16</td></tr>
        <tr><td>3</td><td>S → B → D → C → T</td><td>min(9, 10, 7, 8) = 7</td><td>23</td></tr>
        <tr><td>4</td><td>none: T is unreachable</td><td>-</td><td><b>23</b></td></tr></table>
        <p>After round 4 the BFS from S reaches only <code>{S, A, B, D}</code>. All edges leaving that set are saturated: <code>A→C 12</code>, <code>D→C 7</code>, <code>D→T 4</code> - total capacity <b>23</b>, exactly the flow value. That is not a coincidence, as the next section explains.</p>
        <p>The preset <b>"Needs a back edge"</b> shows an important case: the first path (S → A → C → T) uses A→C, which the optimal solution does <i>not</i> want; the second path S → B → C → A → D → T travels <i>backwards</i> over C→A to cancel that choice and reroute A's flow through D.</p>`,
      },
      {
        h: 'Max-flow min-cut theorem',
        html: `<p>An <b>s-t cut</b> splits the vertices into <code>(S, T)</code> with <code>s ∈ S</code> and <code>t ∈ T</code>. Its <b>capacity</b> is the sum of capacities of edges going from <code>S</code> to <code>T</code> (edges going back do not count). Every unit of flow from s to t must cross the cut, so <b>flow value ≤ capacity of every cut</b>.</p>
        <p>The theorem says equality is attained: <b>max flow = min cut</b>. Proof sketch: when Edmonds-Karp stops, let <code>S</code> be the set of vertices reachable from <code>s</code> in the residual graph (the last BFS tree). <code>t ∉ S</code>. Every original edge from <code>S</code> to <code>T</code> must be saturated (otherwise its head would be reachable) and every edge from <code>T</code> to <code>S</code> must carry zero flow (otherwise its backward residual edge would let BFS reach it). So the net flow across the cut equals the cut's capacity - and the flow can be no larger than that. In the visualizer's final frame, the reachable set is highlighted and the cut edges are marked.</p>
        <p>Practical meaning: the min cut is the cheapest set of edges whose removal disconnects s from t - a bottleneck, or the "weakest link" of the network.</p>`,
      },
      {
        h: 'Why BFS and how fast is it?',
        html: `<p>Edmonds-Karp has two key facts, both provable:</p>
        <ul><li>The shortest-path distance (in edges) from <code>s</code> to any vertex in the residual graph never decreases from one augmentation to the next.</li>
        <li>Each augmentation saturates at least one <b>critical edge</b> (the bottleneck), and an edge can be critical at most <code>V/2</code> times because its distance label must grow each time.</li></ul>
        <p>With <code>E</code> edges (and their reverses) that bounds the number of augmentations by <code>O(V · E)</code>, and each BFS is <code>O(E)</code>, hence <b>O(V · E²)</b> total - independent of the capacity values, so it works even with huge or real-valued capacities. In practice it is much faster. For tougher inputs use <b>Dinic's algorithm</b> (<code>O(V² E)</code>, and <code>O(E √V)</code> on unit-capacity graphs such as bipartite matching) or push-relabel.</p>
        <p><b>Implementation trick:</b> store each edge together with its reverse in adjacent slots of an array (<code>e</code> and <code>e ^ 1</code>), so that pushing <code>b</code> units is just <code>cap[e] -= b; cap[e^1] += b</code>. The code below uses it, and the residual graph then is the graph itself.</p>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>Forgetting reverse edges</b> - you get a greedy result that is not the maximum. Always add a 0-capacity reverse edge.</li>
        <li><b>Antiparallel or duplicate edges:</b> keep them as separate edge records (or add their capacities); do not overwrite.</li>
        <li><b>Source == sink</b> is meaningless; <b>t unreachable</b> gives flow 0.</li>
        <li><b>Undirected edge of capacity c:</b> add two directed edges, each with capacity c.</li>
        <li><b>Multiple sources / sinks:</b> add a super-source connected to all sources and a super-sink fed by all sinks, with infinite capacity.</li>
        <li><b>Vertex capacities:</b> split each vertex v into <code>v_in → v_out</code> with the vertex capacity.</li>
        <li><b>Integrality:</b> if all capacities are integers, there is always an integral maximum flow, and Edmonds-Karp finds one.</li>
        <li><b>Overflow:</b> use 64-bit totals when many large capacities are summed.</li></ul>`,
      },
      {
        h: 'Reductions: recognising flow problems',
        html: `<ul><li><b>Bipartite matching:</b> source → every left vertex (cap 1), left → right for each allowed pair (cap 1), every right vertex → sink (cap 1). Max flow = size of the maximum matching.</li>
        <li><b>Edge-disjoint paths from s to t:</b> give every edge capacity 1; max flow = maximum number of such paths. (Vertex-disjoint: split vertices.)</li>
        <li><b>Minimum cut / "how many roads must close to separate A from B":</b> compute max flow, then read the cut off the last BFS.</li>
        <li><b>Assignment / scheduling / transportation:</b> workers have capacities, tasks have demands; feasible iff max flow saturates all demand edges.</li>
        <li><b>Project selection (maximum closure):</b> profits from the source, costs to the sink, dependencies with infinite capacity; answer = total profit − min cut.</li></ul>
        <p>Interview signal: "maximise the number of things that can be matched / routed / shipped under per-item limits". If every constraint can be phrased as "at most k through this thing" and the goal is a total amount, it is flow.</p>`,
      },
    ],
    takeaways: [
      'A flow obeys capacities and conservation; max flow = largest net flow from source to sink.',
      'The <b>residual graph</b> has forward edges (capacity − flow) and backward edges (flow); backward edges let later paths undo earlier mistakes.',
      'Edmonds-Karp = Ford-Fulkerson with <b>BFS</b> (shortest augmenting path): <code>O(V · E²)</code>, independent of capacity values.',
      'Augment by the <b>bottleneck</b> (minimum residual capacity along the path); stop when t is unreachable from s.',
      '<b>Max-flow min-cut:</b> the maximum flow equals the capacity of the cheapest cut; the cut is the set reachable from s in the final residual graph.',
      'Bipartite matching, disjoint paths and many assignment problems reduce to max flow.',
    ],

    pseudocode: [
      'procedure edmondsKarp(G, s, t)',
      '  flow[u][v] ← 0 for every edge ;  maxFlow ← 0',
      '  loop',
      '    BFS from s over residual edges (residual > 0), remembering parent[v]',
      '    if t was not reached then break          // no augmenting path: flow is maximum',
      '    b ← minimum residual capacity along the path s ⇒ t   // the bottleneck',
      '    for each edge (u → v) on the path: flow[u][v] += b ;  flow[v][u] −= b',
      '    maxFlow ← maxFlow + b',
      '  return maxFlow        // min cut = (vertices reached by the last BFS, the rest)',
    ],

    code: {
      python: `
from collections import deque

def edmonds_karp(n, edges, s, t):
    """edges: list of (u, v, capacity), vertices 0..n-1. Returns the maximum flow value."""
    to, cap = [], []
    g = [[] for _ in range(n)]
    for u, v, c in edges:
        g[u].append(len(to)); to.append(v); cap.append(c)   # forward edge  (index e)
        g[v].append(len(to)); to.append(u); cap.append(0)   # reverse edge  (index e ^ 1)

    flow = 0
    while True:
        parent_edge = [-1] * n            # edge used to reach each vertex in the BFS
        parent_edge[s] = -2
        q = deque([s])
        while q and parent_edge[t] == -1:
            u = q.popleft()
            for e in g[u]:
                if cap[e] > 0 and parent_edge[to[e]] == -1:   # residual capacity left
                    parent_edge[to[e]] = e
                    q.append(to[e])
        if parent_edge[t] == -1:          # t unreachable -> no augmenting path
            break
        # bottleneck along the path
        b, v = float('inf'), t
        while v != s:
            e = parent_edge[v]
            b = min(b, cap[e])
            v = to[e ^ 1]                 # the tail of e is the head of its reverse
        # augment
        v = t
        while v != s:
            e = parent_edge[v]
            cap[e] -= b
            cap[e ^ 1] += b
            v = to[e ^ 1]
        flow += b
    return flow


# S=0 A=1 B=2 C=3 D=4 T=5  (CLRS example)
edges = [(0, 1, 16), (0, 2, 13), (1, 3, 12), (2, 1, 4), (2, 4, 14),
         (3, 2, 9), (3, 5, 20), (4, 3, 7), (4, 5, 4)]
print(edmonds_karp(6, edges, 0, 5))
assert edmonds_karp(6, edges, 0, 5) == 23
# a case that needs a backward edge: the optimum is 2
diamond = [(0, 1, 1), (0, 2, 1), (1, 3, 1), (2, 3, 1), (3, 5, 1), (1, 4, 1), (4, 5, 1)]
assert edmonds_karp(6, diamond, 0, 5) == 2
assert edmonds_karp(3, [(0, 1, 5)], 0, 2) == 0     # sink unreachable
`,
      java: `
import java.util.*;

public class EdmondsKarp {
    static int[] to, cap;
    static List<Integer>[] g;
    static int cnt;

    static void addEdge(int u, int v, int c) {
        g[u].add(cnt); to[cnt] = v; cap[cnt++] = c;   // forward edge, index e
        g[v].add(cnt); to[cnt] = u; cap[cnt++] = 0;   // reverse edge, index e ^ 1
    }

    @SuppressWarnings("unchecked")
    static int maxFlow(int n, int[][] edges, int s, int t) {
        g = new List[n];
        for (int i = 0; i < n; i++) g[i] = new ArrayList<>();
        to = new int[2 * edges.length];
        cap = new int[2 * edges.length];
        cnt = 0;
        for (int[] e : edges) addEdge(e[0], e[1], e[2]);

        int flow = 0;
        while (true) {
            int[] parentEdge = new int[n];
            Arrays.fill(parentEdge, -1);
            parentEdge[s] = -2;
            Deque<Integer> q = new ArrayDeque<>();
            q.add(s);
            while (!q.isEmpty() && parentEdge[t] == -1) {
                int u = q.poll();
                for (int e : g[u]) {
                    if (cap[e] > 0 && parentEdge[to[e]] == -1) {
                        parentEdge[to[e]] = e;
                        q.add(to[e]);
                    }
                }
            }
            if (parentEdge[t] == -1) break;             // no augmenting path
            int b = Integer.MAX_VALUE;
            for (int v = t; v != s; v = to[parentEdge[v] ^ 1]) b = Math.min(b, cap[parentEdge[v]]);
            for (int v = t; v != s; v = to[parentEdge[v] ^ 1]) {
                cap[parentEdge[v]] -= b;
                cap[parentEdge[v] ^ 1] += b;
            }
            flow += b;
        }
        return flow;
    }

    public static void main(String[] args) {
        int[][] edges = {{0,1,16},{0,2,13},{1,3,12},{2,1,4},{2,4,14},{3,2,9},{3,5,20},{4,3,7},{4,5,4}};
        System.out.println(maxFlow(6, edges, 0, 5));    // 23
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

struct MaxFlow {
    int n;
    vector<int> to, cap;
    vector<vector<int>> g;
    MaxFlow(int n) : n(n), g(n) {}

    void addEdge(int u, int v, int c) {
        g[u].push_back(to.size()); to.push_back(v); cap.push_back(c);   // forward, index e
        g[v].push_back(to.size()); to.push_back(u); cap.push_back(0);   // reverse, index e ^ 1
    }

    int run(int s, int t) {
        int flow = 0;
        while (true) {
            vector<int> parentEdge(n, -1);
            parentEdge[s] = -2;
            queue<int> q;
            q.push(s);
            while (!q.empty() && parentEdge[t] == -1) {
                int u = q.front(); q.pop();
                for (int e : g[u])
                    if (cap[e] > 0 && parentEdge[to[e]] == -1) {
                        parentEdge[to[e]] = e;
                        q.push(to[e]);
                    }
            }
            if (parentEdge[t] == -1) break;          // t unreachable: flow is maximum
            int b = INT_MAX;
            for (int v = t; v != s; v = to[parentEdge[v] ^ 1]) b = min(b, cap[parentEdge[v]]);
            for (int v = t; v != s; v = to[parentEdge[v] ^ 1]) {
                cap[parentEdge[v]] -= b;
                cap[parentEdge[v] ^ 1] += b;
            }
            flow += b;
        }
        return flow;
    }
};

int main() {
    MaxFlow mf(6);
    int edges[][3] = {{0,1,16},{0,2,13},{1,3,12},{2,1,4},{2,4,14},{3,2,9},{3,5,20},{4,3,7},{4,5,4}};
    for (auto& e : edges) mf.addEdge(e[0], e[1], e[2]);
    cout << mf.run(0, 5) << endl;                    // 23
    return 0;
}
`,
    },

    complexity: [
      { label: 'Edmonds-Karp', time: 'O(V · E²)', space: 'O(V + E)', note: 'at most O(V·E) augmentations, one O(E) BFS each; independent of capacities' },
      { label: 'Ford-Fulkerson (DFS)', time: 'O(E · |f*|)', space: 'O(V + E)', note: 'pseudo-polynomial: depends on the max-flow value, bad with big capacities' },
      { label: "Dinic's algorithm", time: 'O(V² · E)', space: 'O(V + E)', note: 'O(E √V) on unit-capacity bipartite graphs; the usual choice in contests' },
    ],
    complexityNote: '<p>The O(V·E²) bound is a worst case; Edmonds-Karp is usually far faster on real graphs. Memory is the graph itself, because the residual capacities live in the same arrays.</p>',

    viz: [
      {
        title: 'Edmonds-Karp',
        legend: { special: 'source or sink', frontier: 'reached by BFS', current: 'being expanded', visited: 'expanded, nothing more', path: 'path edge (forward)', swap: 'path edge (undoing flow)', done: 'full edge (flow = capacity)', found: 'end: still reachable from source', dim: 'end: cut off from source', error: 'bottleneck edge (min cut)' },
        inputs: [
          { name: 'edges', label: 'Directed edges with capacity (S>A 16, ...)', type: 'edges', default: 'S>A 16, S>B 13, A>C 12, B>A 4, B>D 14, C>B 9, C>T 20, D>C 7, D>T 4' },
          { name: 'src', label: 'Source', type: 'string', default: 'S' },
          { name: 'sink', label: 'Sink', type: 'string', default: 'T' },
        ],
        presets: [
          { label: 'CLRS network (23)', values: { edges: 'S>A 16, S>B 13, A>C 12, B>A 4, B>D 14, C>B 9, C>T 20, D>C 7, D>T 4', src: 'S', sink: 'T' } },
          { label: 'Needs a back edge (2)', values: { edges: 'S>A 1, S>B 1, A>C 1, B>C 1, C>T 1, A>D 1, D>T 1', src: 'S', sink: 'T' } },
          { label: 'Single bottleneck (3)', values: { edges: 'S>A 10, A>B 3, B>T 10, S>B 0', src: 'S', sink: 'T' } },
          { label: 'Sink unreachable (0)', values: { edges: 'S>A 5, A>B 4, T>B 3', src: 'S', sink: 'T' } },
        ],
        random: () => {
          const ids = ['S', 'A', 'B', 'C', 'D', 'T'], out = [], seen = new Set();
          const add = (a, b) => { const k = a + '>' + b; if (a !== b && b !== 'S' && a !== 'T' && !seen.has(k)) { seen.add(k); out.push(`${a}>${b} ${util.randInt(1, 12)}`); } };
          add('S', 'A'); add('S', 'B'); add('C', 'T'); add('D', 'T');
          for (let t = 0; t < 14 && out.length < 9; t++) add(ids[util.randInt(0, 5)], ids[util.randInt(0, 5)]);
          return { edges: out.join(', '), src: 'S', sink: 'T' };
        },
        run: function* ({ edges, src, sink }) {
          if (!edges.length) throw new Error('Give at least one edge.');
          if (edges.length > 16) throw new Error('Use at most 16 edges.');
          const ids = idsOf(edges);
          if (ids.length > 8) throw new Error('Use at most 8 vertices.');
          const s = (src || '').trim(), t = (sink || '').trim();
          if (!ids.includes(s)) throw new Error('Source "' + s + '" is not in the graph.');
          if (!ids.includes(t)) throw new Error('Sink "' + t + '" is not in the graph.');
          if (s === t) throw new Error('Source and sink must differ.');
          const cap = {}, flow = {}, pairs = [];
          edges.forEach((e) => {
            if (e.from === e.to) throw new Error('Self-loops are not allowed (' + e.from + '>' + e.to + ').');
            if (e.w < 0 || !Number.isInteger(e.w)) throw new Error('Capacities must be non-negative integers.');
            const k = e.from + '-' + e.to;
            if (cap[k] === undefined) { cap[k] = 0; flow[k] = 0; pairs.push({ from: e.from, to: e.to, key: k }); }
            cap[k] += e.w;
          });
          const nodes = nodesOf(ids, POS_F);
          const nbr = {};
          ids.forEach((x) => { nbr[x] = []; });
          pairs.forEach((p) => { if (!nbr[p.from].includes(p.to)) nbr[p.from].push(p.to); if (!nbr[p.to].includes(p.from)) nbr[p.to].push(p.from); });
          const res = (u, v) => (cap[u + '-' + v] || 0) - (flow[u + '-' + v] || 0) + (flow[v + '-' + u] || 0);
          let maxFlow = 0, round = 0;
          let queue = [], parent = {}, nodeSt = {}, edgeSt = {}, paths = [];
          const gEdges = () => pairs.map((p) => ({ from: p.from, to: p.to, w: flow[p.key] + '/' + cap[p.key] }));
          const view = () => {
            const es = {};
            pairs.forEach((p) => { if (flow[p.key] === cap[p.key] && cap[p.key] > 0) es[p.key] = 'done'; });
            Object.assign(es, edgeSt);
            const ns = Object.assign({ [s]: 'special', [t]: 'special' }, nodeSt);
            const pk = {};
            Object.keys(parent).forEach((v) => { pk[v] = parent[v]; });
            return [
              { kind: 'graph', nodes, edges: gEdges(), directed: true, weighted: true, nodeStates: ns, edgeStates: es, label: 'Network: edge label = flow / capacity (green = saturated)' },
              { kind: 'queue', items: queue.slice(), label: 'BFS queue (residual graph)' },
              { kind: 'kv', data: pk, keyLabel: 'vertex', valueLabel: 'reached from', label: 'BFS parents' },
              { kind: 'text', html: `<b>Augmenting paths so far:</b><br>${paths.length ? paths.join('<br>') : '(none yet)'}<br><b>Total flow:</b> ${maxFlow}` },
            ];
          };
          const vars = (extra) => Object.assign({ maxFlow, round }, extra);
          yield { line: 2, msg: `Flow starts at 0. Source = <b>${s}</b>, sink = <b>${t}</b>. Labels read flow/capacity.`, vars: vars(), views: view() };
          while (true) {
            round++;
            parent = {}; nodeSt = {}; edgeSt = {}; queue = [s];
            parent[s] = '-';
            nodeSt[s] = 'frontier';
            yield { line: 4, msg: `<b>Round ${round}.</b> Search from ${s} using only edges with spare room.`, vars: vars(), views: view() };
            let found = false;
            while (queue.length && !found) {
              const u = queue.shift();
              nodeSt[u] = 'current';
              const found_now = [];
              for (const v of nbr[u]) {
                if (parent[v] !== undefined) continue;
                const r = res(u, v);
                if (r > 0) {
                  parent[v] = u; found_now.push(v + ' (room ' + r + ')');
                  nodeSt[v] = 'frontier';
                  if (v === t) { found = true; break; }
                  queue.push(v);
                }
              }
              yield { line: 4, msg: found_now.length ? `Check ${u}: reached ${found_now.join(', ')}.${found ? ' <b>Sink reached!</b>' : ''}` : `Check ${u}: no new neighbour with spare room.`, vars: vars({ u }), views: view() };
              if (!found) nodeSt[u] = 'visited';
            }
            if (!found) {
              const reach = ids.filter((x) => parent[x] !== undefined);
              yield { line: 5, msg: `Cannot reach ${t} (reached: ${reach.join(', ')}). No path left, so the flow is maximum.`, vars: vars(), views: view() };
              const inS = new Set(reach);
              const cutEdges = pairs.filter((p) => inS.has(p.from) && !inS.has(p.to));
              let cutCap = 0;
              cutEdges.forEach((p) => { cutCap += cap[p.key]; });
              nodeSt = {}; edgeSt = {};
              ids.forEach((x) => { nodeSt[x] = inS.has(x) ? 'found' : 'dim'; });
              cutEdges.forEach((p) => { edgeSt[p.key] = 'error'; });
              yield { line: 9, msg: `<b>Max flow = ${maxFlow}.</b> The red edges${cutEdges.length ? ' (' + cutEdges.map((p) => p.key + ':' + cap[p.key]).join(', ') + ')' : ''} split {${reach.join(', ')}} from the rest. Their total capacity is <b>${cutCap}</b>, the same.`, vars: vars({ 'cut capacity': cutCap }), views: view() };
              return;
            }
            // reconstruct the path
            const path = [t];
            while (path[0] !== s) path.unshift(parent[path[0]]);
            let b = Infinity;
            for (let i = 0; i < path.length - 1; i++) b = Math.min(b, res(path[i], path[i + 1]));
            const detail = [];
            for (let i = 0; i < path.length - 1; i++) {
              const u = path[i], v = path[i + 1];
              if (cap[u + '-' + v] !== undefined) edgeSt[u + '-' + v] = 'path'; else edgeSt[v + '-' + u] = 'swap';
              detail.push(u + '→' + v + ' (' + res(u, v) + ')');
            }
            yield { line: 6, msg: `Path <b>${path.join(' → ')}</b>. Spare room: ${detail.join(', ')}. Smallest = <b>${b}</b>.`, vars: vars({ bottleneck: b }), views: view() };
            const usedBack = [];
            for (let i = 0; i < path.length - 1; i++) {
              const u = path[i], v = path[i + 1];
              const d1 = Math.min(b, (cap[u + '-' + v] || 0) - (flow[u + '-' + v] || 0));
              if (cap[u + '-' + v] !== undefined) flow[u + '-' + v] += d1;
              if (b - d1 > 0) { flow[v + '-' + u] -= b - d1; usedBack.push(`${v}→${u} reduced by ${b - d1}`); }
            }
            maxFlow += b;
            paths.push(`${round}. ${path.join('→')} (+${b})`);
            yield { line: 7, msg: `Push ${b} along the path${usedBack.length ? '; some flow is <b>undone</b> (' + usedBack.join(', ') + ')' : ''}.`, vars: vars({ bottleneck: b }), views: view() };
            nodeSt = {}; edgeSt = {}; parent = {}; queue = [];
            yield { line: 8, msg: `Total flow is now <b>${maxFlow}</b>. Search again.`, vars: vars(), views: view() };
          }
        },
      },
    ],

    quiz: [
      { q: 'What is the difference between Ford-Fulkerson and Edmonds-Karp?', options: ['Edmonds-Karp always augments along a shortest path (fewest edges), found by BFS', 'Edmonds-Karp uses DFS to find paths', 'Edmonds-Karp ignores reverse edges', 'Ford-Fulkerson is polynomial, Edmonds-Karp is not'], answer: 0, explain: 'Both use augmenting paths; Edmonds-Karp fixes the choice to the BFS shortest path, which bounds the number of augmentations by O(VE).' },
      { q: 'What is the worst-case time complexity of Edmonds-Karp?', options: ['O(V + E)', 'O(E log V)', 'O(V² )', 'O(V · E²)'], answer: 3, explain: 'At most O(V·E) augmentations, each needing an O(E) BFS: O(V·E²). It does not depend on capacity values.' },
      { q: 'An augmenting path has residual capacities 5, 3 and 8. How much flow is pushed along it?', options: ['16', '8', '3', '5'], answer: 2, explain: 'The flow is limited by the bottleneck - the smallest residual capacity on the path: min(5, 3, 8) = 3.' },
      { q: 'Why does the residual graph include backward edges?', options: ['To make the graph undirected', 'To let later augmentations cancel (undo) flow sent earlier, which is needed to reach the maximum', 'To store the path found by BFS', 'To detect negative cycles'], answer: 1, explain: 'Without backward edges a greedy early choice could permanently block a better routing. A backward edge u←v of capacity f(u,v) lets us reroute that flow.' },
      { q: 'The max-flow min-cut theorem states that…', options: ['The max flow equals the sum of all capacities', 'The max flow equals the number of edges on the shortest path', 'The min cut is always a single edge', 'The max flow equals the capacity of a minimum s-t cut'], answer: 3, explain: 'Every s-t flow is bounded by every cut, and when no augmenting path exists the set reachable from s forms a cut whose capacity equals the flow.' },
      { q: 'How do you compute the maximum matching in a bipartite graph with a max-flow algorithm?', options: ['Source → left (cap 1), left → right (cap 1), right → sink (cap 1); the max flow is the matching size', 'Give every edge capacity infinity', 'Run Dijkstra from the left side', 'It cannot be done with flows'], answer: 0, explain: 'Unit capacities make each vertex used at most once; integral flows correspond to sets of vertex-disjoint edges, i.e. matchings.' },
      { q: 'When does Edmonds-Karp stop?', options: ['After V − 1 rounds', 'When every edge is saturated', 'When BFS cannot reach the sink through edges with positive residual capacity', 'When the BFS queue first becomes empty'], answer: 2, explain: 'The theorem says a flow is maximum iff the residual graph has no s-t path. Not every edge needs to be saturated - only those crossing a min cut.' },
      { q: 'Network: S→A 3, S→B 2, A→T 2, B→T 3. What is the maximum flow from S to T?', options: ['5', '4', '3', '2'], answer: 1, explain: 'Path S→A→T carries min(3,2)=2 and path S→B→T carries min(2,3)=2, total 4. The cut {S→A, S→B} has capacity 5 but the cut {A→T, S→B} has capacity 4, which is the minimum.' },
    ],

    problems: [
      { title: 'Download Speed (CSES)', url: 'https://cses.fi/problemset/task/1694', difficulty: 'Medium', note: 'Pure max flow with n up to 500, m up to 1000; Edmonds-Karp or Dinic.' },
      { title: 'Maximum Flow (GfG)', url: 'https://www.geeksforgeeks.org/problems/find-the-maximum-flow2126/1', difficulty: 'Medium', note: 'Direct Edmonds-Karp / Ford-Fulkerson implementation on a capacity matrix.' },
      { title: 'School Dance (CSES)', url: 'https://cses.fi/problemset/task/1696', difficulty: 'Hard', note: 'Bipartite matching via flow; print the matched pairs from edges carrying flow.' },
      { title: 'Police Chase (CSES)', url: 'https://cses.fi/problemset/task/1695', difficulty: 'Hard', note: 'Print the min-cut edges: BFS reachability from the source in the final residual graph.' },
      { title: 'Distinct Routes (CSES)', url: 'https://cses.fi/problemset/task/1711', difficulty: 'Hard', note: 'Edge-disjoint paths: unit capacities, then decompose the flow into paths.' },
    ],
  });
})();
