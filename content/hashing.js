// Unit: hashing  (hash-tables, open-addressing, hashing-patterns)
(function () {
  const { util } = DSA;
  const mod = (k, m) => ((k % m) + m) % m;

  /* ====================================================================== */
  /*  1. HASH TABLES (SEPARATE CHAINING)                                     */
  /* ====================================================================== */

  const countKeys = (s) => s.b.reduce((a, c) => a + c.length, 0);
  const hv = (s, states, label) => ({ kind: 'hash', label: label || `Buckets (m = ${s.m}, hash = key mod ${s.m})`, buckets: s.b, states: states || {} });
  const statsV = (s) => {
    const n = countKeys(s);
    const longest = Math.max(0, ...s.b.map((c) => c.length));
    return { kind: 'kv', label: 'Table stats', keyLabel: 'stat', valueLabel: 'value', data: [['buckets m', s.m], ['keys n', n], ['load α = n/m', (n / s.m).toFixed(2)], ['longest chain', longest]] };
  };
  const chainViews = (s, states) => [hv(s, states), statsV(s)];

  DSA.topic({
    id: 'hash-tables',
    title: 'Hash Tables (Separate Chaining)',
    level: 'beginner',
    minutes: 45,
    summary: 'Turn a key into an array index with a hash function; keys that land in the same bucket are kept in a short chain, giving O(1) average insert, search and delete.',
    tags: ['hashing', 'hash table', 'hash map', 'chaining', 'load factor'],
    prereqs: ['arrays-basics', 'big-o'],

    glance: {
      idea: 'A <dfn title="a function that turns any key into a number">hash function</dfn> turns a key into an array position (a <b>bucket</b>), so you jump straight to it. Keys that share a bucket wait in a short list (a <b>chain</b>).',
      analogy: 'a coat check: your ticket number sends the attendant straight to your hook, with no searching through every coat.',
      steps: [
        '<b>Hash:</b> compute <code>i = key mod m</code>, where m is the number of buckets.',
        '<b>Insert:</b> go to bucket i and append the key to its chain, unless it is already there.',
        '<b>Search:</b> go to bucket i and scan only that short chain.',
        '<b>Delete:</b> find the key in its chain and unlink it.',
        '<b>Resize:</b> when the load factor n/m (keys per bucket) gets big (about 0.75 to 1), double m and re-hash every key.',
      ],
      when: [
        'You need <b>fast lookup by key</b>: "have I seen this?", "what is the value for this name?".',
        'Order does not matter, only membership or counts.',
        'A nested loop only asks "does X exist?": swap the inner loop for a hash lookup.',
      ],
      gotchas: [
        'Average is O(1) but the <b>worst case is O(n)</b>: all keys in one bucket.',
        'Negative keys: use a safe mod (<code>((k % m) + m) % m</code>) in Java and C++.',
        'Changing m changes every index, so resizing must <b>re-hash all keys</b>.',
        'A bad m (for example a multiple of the key spacing) clumps keys; a prime m spreads them.',
      ],
    },
    story: [
      { title: 'Finding things fast', html: `<p class="big">How do you find a name in a huge list without checking every entry?</p><p>Scanning a list takes <b>n</b> steps. A hash table jumps straight to the right spot in about <b>1</b> step.</p>` },
      { title: 'Turn the key into a position', html: `<p>An array position (a slot, called a <b>bucket</b>) is a number. So we turn the key into one with a <dfn title="a function that maps a key to a number">hash function</dfn>. The simplest is <b>mod</b> (the remainder after dividing).</p><div class="eg">5 buckets (0 to 4)
key 12 → 12 mod 5 = 2 → bucket 2
key  7 →  7 mod 5 = 2 → bucket 2
key  3 →  3 mod 5 = 3 → bucket 3</div>` },
      { title: 'When two keys collide', html: `<p>12 and 7 both want bucket 2. That is a <b>collision</b>. It is fine: each bucket holds a small list, called a <b>chain</b>.</p><div class="eg">bucket 2: [12] → [7]
bucket 3: [3]</div><p>Search for 7: jump to bucket 2, scan 2 items. Done.</p>` },
      { title: 'Why it stays fast', html: `<p>If keys spread out evenly, each chain is short. The <b>load factor</b> is keys ÷ buckets (<code>n / m</code>). Keep it small and chains stay about 1 long.</p><div class="eg">6 keys, 5 buckets → about 1.2 keys per bucket</div><p>So insert, search and delete take about 1 step, written <b>O(1)</b>, on average.</p>` },
      { title: 'When the table gets full', html: `<p>Too many keys means long chains. The fix: <b>resize</b>. Make twice as many buckets, then <b>re-hash</b> every key, because <code>k mod 10</code> can differ from <code>k mod 5</code>.</p><div class="eg">12: mod 5 = 2, mod 10 = 2  (stays)
 7: mod 5 = 2, mod 10 = 7  (moved!)</div>` },
      { title: 'The catch and the takeaway', html: `<p>Bad luck or a bad <code>m</code> can put <b>every</b> key in one bucket. Then a search scans the whole chain: <b>n steps, written O(n)</b>.</p><p class="big">Remember: jump by hash, scan a short chain, resize when crowded.</p><p>Try Insert on the playground and watch keys land in buckets.</p>` },
    ],

    lesson: [
      {
        h: 'The problem hash tables solve',
        html: `<p>An array gives you <b>O(1)</b> access, but only if you already know the <i>index</i>. If you store 1,000,000 phone numbers and ask "is 98765 in the list?", an unsorted array needs a scan (O(n)) and a sorted array needs binary search (O(log n)). A hash table answers in about <b>one step on average</b>, regardless of size.</p>
        <p>The trick: use the key itself to compute where it lives. A <b>hash function</b> <code>h(key)</code> maps any key to an integer in <code>0 .. m-1</code>, where <code>m</code> is the number of <b>buckets</b> (array slots). To store key 22 in a table with m = 5 buckets, compute <code>22 mod 5 = 2</code> and put it in bucket 2. To look it up later, compute the same hash and look only in bucket 2. No scanning of the other buckets is ever needed.</p>
        <p>A <b>hash map</b> (dictionary) stores <i>key → value</i> pairs; a <b>hash set</b> stores only keys. They are the same structure; a set just ignores the value. Python <code>dict</code>/<code>set</code>, Java <code>HashMap</code>/<code>HashSet</code> and C++ <code>unordered_map</code>/<code>unordered_set</code> are all hash tables.</p>`,
      },
      {
        h: 'Collisions and separate chaining',
        html: `<p>There are far more possible keys than buckets, so by the <b>pigeonhole principle</b> two different keys will sometimes get the same bucket. That is a <b>collision</b>. It is not a bug; it is guaranteed to happen, and the design must handle it.</p>
        <p><b>Separate chaining</b> handles collisions in the simplest way: each bucket holds a small list (a <i>chain</i>) of all keys that hashed there. Insert 12, 7 and 22 into m = 5: all three have <code>k mod 5 = 2</code>, so bucket 2 becomes the chain <code>12 → 7 → 22</code>.</p>
        <table><tr><th>Operation</th><th>Steps</th></tr>
        <tr><td><code>insert(k)</code></td><td>compute <code>i = h(k)</code>; scan chain <code>i</code> for k (to avoid duplicates); if absent, append k.</td></tr>
        <tr><td><code>search(k)</code></td><td>compute <code>i = h(k)</code>; scan chain <code>i</code> comparing with k.</td></tr>
        <tr><td><code>delete(k)</code></td><td>compute <code>i = h(k)</code>; find k in chain <code>i</code> and unlink it.</td></tr></table>
        <p>All three do the same two things: <b>(1)</b> hash to find the bucket, <b>(2)</b> walk a chain. The first is O(1). The second costs the length of the chain, which is why the entire game is keeping chains short.</p>`,
      },
      {
        h: 'Load factor and resizing: why "O(1)" is true',
        html: `<p>Let <code>n</code> be the number of keys and <code>m</code> the number of buckets. The <b>load factor</b> is <code>α = n / m</code>, the average chain length. If the hash function spreads keys evenly, a lookup scans about <code>1 + α</code> items, which is O(1) <i>as long as α stays bounded by a constant</i>.</p>
        <p>If we never grew the table, α = n/m would grow without limit and operations would drift toward O(n). So when α crosses a threshold (Java <code>HashMap</code> uses 0.75, many textbooks use 1.0) we <b>resize</b>: allocate a table with 2m buckets and <b>re-hash every key</b> (the bucket index depends on m, so keys must move; <code>17 mod 5 = 2</code> but <code>17 mod 10 = 7</code>). One resize costs O(n), but it happens only after n/2 inserts since the previous one, so the cost <i>amortised</i> over inserts is O(1) per insert, exactly like a dynamic array.</p>
        <div class="callout"><b>Average vs worst case.</b> The honest statement is: insert/search/delete are <b>O(1) average (expected)</b> and <b>O(n) worst case</b> (every key in one chain). The worst case needs a terrible hash function or an adversary choosing keys. Try the "all multiples of m" preset in the visualizer to see it with your own eyes.</div>`,
      },
      {
        h: 'Choosing a good hash function',
        html: `<p>A good hash function is <b>deterministic</b> (same key, same hash, always), <b>fast</b>, and <b>uniform</b> (every bucket about equally likely). Two classic recipes:</p>
        <ul><li><b>Integers: <code>k mod m</code></b>. Works well when <code>m</code> is a <i>prime</i> not close to a power of two. It works badly when keys share a factor with m. With m = 10, the keys 10, 20, 30, 40 all land in bucket 0. Real tables mix the bits of the key first.</li>
        <li><b>Strings: polynomial rolling hash</b>. <code>h = (s[0]·B<sup>L-1</sup> + s[1]·B<sup>L-2</sup> + … + s[L-1]) mod M</code>, computed with Horner's rule <code>h = (h·B + c) mod M</code>. Both B (say 31 or 131) and M (a large prime) matter. The order of characters matters, so "ab" and "ba" hash differently.</li></ul>
        <p><b>Keys must be immutable</b> (or at least their hash must not change while stored). If you put a Python list-like key in a table and then mutate it, its hash changes and the table can no longer find it: it sits in the "wrong" bucket forever. That is why Python allows tuples and strings but not lists as dict keys, and why Java's <code>hashCode()</code> and <code>equals()</code> must be consistent: equal keys must have equal hashes.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Table with m = 5, hash <code>k mod 5</code>. Insert 12, 7, 22, 17, 3, 15:</p>
        <table><tr><th>key</th><th>k mod 5</th><th>bucket after insert</th></tr>
        <tr><td>12</td><td>2</td><td>2: [12]</td></tr>
        <tr><td>7</td><td>2</td><td>2: [12, 7] (collision, appended)</td></tr>
        <tr><td>22</td><td>2</td><td>2: [12, 7, 22]</td></tr>
        <tr><td>17</td><td>2</td><td>2: [12, 7, 22, 17]</td></tr>
        <tr><td>3</td><td>3</td><td>3: [3]</td></tr>
        <tr><td>15</td><td>0</td><td>0: [15]</td></tr></table>
        <p>Now n = 6, m = 5, so α = 1.2 and the longest chain is 4: searching for 17 touches four items. After <b>resize to m = 10</b>: 12 → 2, 7 → 7, 22 → 2, 17 → 7, 3 → 3, 15 → 5. The longest chain is now 2. Same keys, much shorter chains.</p>
        <p><b>Why it is correct (invariant):</b> every key k stored in the table is in chain <code>h(k)</code>. Insert preserves this by construction; resize re-establishes it for the new m; search relies on it, because a key that is present can only be in the one chain we look at. Duplicates are avoided because insert scans the chain first.</p>`,
      },
      {
        h: 'Edge cases, variants, and how to spot it',
        html: `<ul><li><b>Negative keys:</b> in Java and C++, <code>-7 % 5</code> is <code>-2</code>, which is not a valid index. Use <code>Math.floorMod(k, m)</code> or <code>((k % m) + m) % m</code>. Python's <code>%</code> is already non-negative.</li>
        <li><b>Chain data structure:</b> a linked list is typical. Java 8+ <code>HashMap</code> converts a chain with 8+ nodes into a balanced tree, making the worst case O(log n) per bucket.</li>
        <li><b>No order:</b> a hash table does not keep keys sorted, and "find the smallest key" or "all keys between a and b" is O(n). Use a balanced BST (<code>TreeMap</code>, <code>std::map</code>) if you need order. (Python <code>dict</code> keeps <i>insertion</i> order, which is different.)</li>
        <li><b>Hash flooding:</b> an attacker who knows the hash function can send colliding keys and make every operation O(n). Production languages randomise the hash seed (Python randomises string hashes per process).</li>
        <li><b>Competitive programming:</b> anti-hash tests exist for the C++ default <code>unordered_map</code>; people add a custom hash with a random seed.</li></ul>
        <div class="callout"><b>Spot it in interviews:</b> whenever you catch yourself writing a nested loop that asks "have I seen this value/pair before?", "how many times does this occur?", or "does the complement exist?", replace the inner loop by a hash lookup. Trade space O(n) for time: O(n²) becomes O(n).</div>`,
      },
    ],
    takeaways: [
      'A hash function maps a key to a bucket index; lookups touch one bucket, not the whole table.',
      'Collisions are inevitable (pigeonhole). Separate chaining keeps all colliding keys in a per-bucket list.',
      'Load factor α = n/m is the average chain length. Resize (double m and re-hash everything) to keep α bounded.',
      'Operations are O(1) average, O(n) worst case; amortised O(1) insert thanks to doubling.',
      'Keys must be immutable and have a consistent hash/equals. A hash table does not keep keys sorted.',
    ],

    pseudocode: [
      'insert(k):',
      '  i ← k mod m                       // hash: pick the bucket',
      '  if k is already in bucket[i]: return   // scan the chain',
      '  bucket[i].append(k);  n ← n + 1',
      'search(k):',
      '  i ← k mod m',
      '  for each x in bucket[i]:  if x == k: return true',
      '  return false',
      'delete(k):',
      '  i ← k mod m',
      '  remove k from bucket[i] if present;  n ← n − 1',
      'resize():          // when load factor n/m gets too large',
      '  m ← 2m;  create m empty buckets',
      '  for each old key k: append k to bucket[k mod m]   // re-hash all',
    ],

    code: {
      python: `
class ChainedHashSet:
    def __init__(self, m=5):
        self.m = m
        self.buckets = [[] for _ in range(m)]
        self.n = 0

    def _index(self, k):
        return k % self.m              # Python's % is never negative for m > 0

    def add(self, k):
        chain = self.buckets[self._index(k)]
        if k in chain:                 # scan the chain: no duplicates
            return False
        chain.append(k)
        self.n += 1
        if self.n > self.m:            # load factor above 1 -> grow
            self._resize(2 * self.m)
        return True

    def contains(self, k):
        return k in self.buckets[self._index(k)]

    def remove(self, k):
        chain = self.buckets[self._index(k)]
        if k in chain:
            chain.remove(k)
            self.n -= 1
            return True
        return False

    def _resize(self, new_m):
        old = self.buckets
        self.m = new_m
        self.buckets = [[] for _ in range(new_m)]
        for chain in old:              # every key must be re-hashed for the new m
            for k in chain:
                self.buckets[k % new_m].append(k)


t = ChainedHashSet(5)
for k in [12, 7, 22, 17, 3, 15]:
    t.add(k)
assert t.m == 10 and t.n == 6          # 6th insert pushed n above m=5 -> resized
assert t.contains(17) and not t.contains(99)
assert t.remove(17) and not t.contains(17)
assert not t.add(12)                   # duplicate rejected
print(t.m, t.buckets)
`,
      java: `
import java.util.*;

public class ChainedHashSet {
    private List<Integer>[] buckets;
    private int m, n;

    @SuppressWarnings("unchecked")
    public ChainedHashSet(int m) {
        this.m = m;
        buckets = new List[m];
        for (int i = 0; i < m; i++) buckets[i] = new LinkedList<>();
    }

    private int index(int k) { return Math.floorMod(k, m); }   // safe for negatives

    public boolean add(int k) {
        List<Integer> chain = buckets[index(k)];
        if (chain.contains(k)) return false;   // scan chain
        chain.add(k);
        n++;
        if (n > m) resize(2 * m);              // keep load factor <= 1
        return true;
    }

    public boolean contains(int k) { return buckets[index(k)].contains(k); }

    public boolean remove(int k) {
        boolean removed = buckets[index(k)].remove(Integer.valueOf(k));
        if (removed) n--;
        return removed;
    }

    @SuppressWarnings("unchecked")
    private void resize(int newM) {
        List<Integer>[] old = buckets;
        m = newM;
        buckets = new List[m];
        for (int i = 0; i < m; i++) buckets[i] = new LinkedList<>();
        for (List<Integer> chain : old)
            for (int k : chain) buckets[index(k)].add(k);   // re-hash with new m
    }

    public static void main(String[] args) {
        ChainedHashSet t = new ChainedHashSet(5);
        for (int k : new int[]{12, 7, 22, 17, 3, 15}) t.add(k);
        System.out.println(t.contains(17) + " " + t.contains(99) + " m=" + t.m);
    }
}
`,
      cpp: `
#include <iostream>
#include <list>
#include <vector>
#include <algorithm>
using namespace std;

class ChainedHashSet {
    vector<list<int>> buckets;
    int m, n = 0;

    int index(int k) const { return ((k % m) + m) % m; }   // safe for negatives

    void resize(int newM) {
        vector<list<int>> old = move(buckets);
        m = newM;
        buckets.assign(m, list<int>());
        for (auto& chain : old)
            for (int k : chain) buckets[index(k)].push_back(k);   // re-hash
    }

public:
    explicit ChainedHashSet(int m = 5) : buckets(m), m(m) {}

    bool add(int k) {
        auto& chain = buckets[index(k)];
        if (find(chain.begin(), chain.end(), k) != chain.end()) return false;
        chain.push_back(k);
        if (++n > m) resize(2 * m);
        return true;
    }

    bool contains(int k) const {
        const auto& chain = buckets[index(k)];
        return find(chain.begin(), chain.end(), k) != chain.end();
    }

    bool remove(int k) {
        auto& chain = buckets[index(k)];
        auto it = find(chain.begin(), chain.end(), k);
        if (it == chain.end()) return false;
        chain.erase(it);
        n--;
        return true;
    }
};

int main() {
    ChainedHashSet t(5);
    for (int k : {12, 7, 22, 17, 3, 15}) t.add(k);
    cout << t.contains(17) << " " << t.contains(99) << endl;   // 1 0
}
`,
    },

    complexity: [
      { label: 'insert', time: 'O(1) avg, O(n) worst', space: 'O(1)', note: 'amortised O(1) including resizes' },
      { label: 'search', time: 'O(1 + α) avg, O(n) worst', space: 'O(1)', note: 'α = n/m is the average chain length' },
      { label: 'delete', time: 'O(1 + α) avg, O(n) worst', space: 'O(1)' },
      { label: 'resize', time: 'O(n + m)', space: 'O(n + m)', note: 'every key is re-hashed' },
      { label: 'whole table', time: '—', space: 'O(n + m)', note: 'n keys plus m bucket heads' },
    ],
    complexityNote: '<p>With a uniform hash and load factor kept below a constant, the expected chain length is O(1). The worst case O(n) happens only when (almost) all keys collide. Always say "O(1) <b>average</b>" in interviews.</p>',

    viz: [
      {
        title: 'Hash Table Playground',
        legend: { current: 'the bucket we jumped to', compare: 'chain item being checked', found: 'key found or just added', swap: 'key being removed', error: 'key not present' },
        mode: 'ds',
        inputs: [
          { name: 'm', label: 'Buckets m (2-16)', type: 'number', default: '5' },
          { name: 'keys', label: 'Initial keys', type: 'numbers', default: '12, 7, 22, 17, 3, 15' },
        ],
        presets: [
          { label: 'Colliding keys', values: { m: '5', keys: '12, 7, 22, 17, 3, 15' } },
          { label: 'Worst case: all multiples of m', values: { m: '5', keys: '5, 10, 15, 20, 25, 30' } },
          { label: 'Prime size spreads them', values: { m: '7', keys: '5, 10, 15, 20, 25, 30' } },
        ],
        random: () => ({ m: String(util.randInt(4, 9)), keys: util.randDistinct(util.randInt(5, 9), 1, 60).join(', ') }),
        init: ({ m, keys }) => {
          m = Math.round(m);
          if (m < 2 || m > 16) throw new Error('m must be between 2 and 16.');
          if (keys.length > 24) throw new Error('At most 24 initial keys.');
          const b = Array.from({ length: m }, () => []);
          keys.forEach((k) => { const c = b[mod(Math.round(k), m)]; if (!c.includes(Math.round(k))) c.push(Math.round(k)); });
          return { m, b };
        },
        render: (s) => ({ msg: `Load factor α = ${(countKeys(s) / s.m).toFixed(2)}. Each row is one bucket; the arrows form its chain.`, views: chainViews(s) }),
        ops: [
          {
            label: 'Insert', arg: { type: 'number', default: '27', label: 'key' },
            run: function* (s, k) {
              k = Math.round(k);
              if (countKeys(s) >= 24) { yield { line: 1, msg: 'Playground limit: 24 keys.', views: chainViews(s) }; return; }
              const i = mod(k, s.m);
              yield { line: 2, msg: `insert(${k}): hash = ${k} mod ${s.m} = <b>${i}</b>. Go to bucket ${i}.`, vars: { key: k, i }, views: chainViews(s, { [i]: 'current' }) };
              const chain = s.b[i];
              for (let j = 0; j < chain.length; j++) {
                const eq = chain[j] === k;
                yield { line: 3, msg: eq ? `Found ${k} already in the chain: a set holds each key once, so nothing to do.` : `Chain item ${chain[j]} ≠ ${k}, keep scanning for a duplicate.`, vars: { key: k, i }, views: chainViews(s, { [i]: 'current', [i + ':' + j]: eq ? 'found' : 'compare' }) };
                if (eq) return;
              }
              chain.push(k);
              const n = countKeys(s);
              yield { line: 4, msg: `Appended ${k} to the end of chain ${i}${chain.length > 1 ? ` (a collision: bucket ${i} now has ${chain.length} keys)` : ''}. n = ${n}, α = ${(n / s.m).toFixed(2)}${n / s.m > 1 ? '. <b>α > 1</b>: consider Resize.' : '.'}`, vars: { key: k, i, n }, views: chainViews(s, { [i]: 'current', [i + ':' + (chain.length - 1)]: 'found' }) };
            },
          },
          {
            label: 'Search', arg: { type: 'number', default: '17', label: 'key' },
            run: function* (s, k) {
              k = Math.round(k);
              const i = mod(k, s.m);
              yield { line: 6, msg: `search(${k}): hash = ${k} mod ${s.m} = <b>${i}</b>. Only bucket ${i} can contain it.`, vars: { key: k, i }, views: chainViews(s, { [i]: 'current' }) };
              const chain = s.b[i];
              if (!chain.length) { yield { line: 8, msg: `Bucket ${i} is empty: ${k} is <b>not present</b> (0 comparisons).`, vars: { key: k, i }, views: chainViews(s, { [i]: 'error' }) }; return; }
              for (let j = 0; j < chain.length; j++) {
                const eq = chain[j] === k;
                yield { line: 7, msg: eq ? `${chain[j]} == ${k}: <b>found</b> after ${j + 1} comparison(s).` : `${chain[j]} ≠ ${k}, next in chain.`, vars: { key: k, i, comparisons: j + 1 }, views: chainViews(s, { [i]: 'current', [i + ':' + j]: eq ? 'found' : 'compare' }) };
                if (eq) return;
              }
              yield { line: 8, msg: `End of chain ${i}: ${k} is <b>not present</b> (${chain.length} comparisons).`, vars: { key: k, i }, views: chainViews(s, { [i]: 'error' }) };
            },
          },
          {
            label: 'Delete', arg: { type: 'number', default: '7', label: 'key' },
            run: function* (s, k) {
              k = Math.round(k);
              const i = mod(k, s.m);
              yield { line: 10, msg: `delete(${k}): hash = ${k} mod ${s.m} = <b>${i}</b>.`, vars: { key: k, i }, views: chainViews(s, { [i]: 'current' }) };
              const chain = s.b[i];
              for (let j = 0; j < chain.length; j++) {
                if (chain[j] === k) {
                  yield { line: 11, msg: `Found ${k} at position ${j} of the chain. Remove it from the chain.`, vars: { key: k, i }, views: chainViews(s, { [i]: 'current', [i + ':' + j]: 'swap' }) };
                  chain.splice(j, 1);
                  yield { line: 11, msg: `Removed ${k}. n = ${countKeys(s)}.`, vars: { key: k, i }, views: chainViews(s, { [i]: 'current' }) };
                  return;
                }
                yield { line: 11, msg: `${chain[j]} ≠ ${k}, keep looking.`, vars: { key: k, i }, views: chainViews(s, { [i]: 'current', [i + ':' + j]: 'compare' }) };
              }
              yield { line: 11, msg: `${k} is not in bucket ${i}: nothing to delete.`, vars: { key: k, i }, views: chainViews(s, { [i]: 'error' }) };
            },
          },
          {
            label: 'Resize (×2)',
            run: function* (s) {
              if (s.m * 2 > 16) { yield { line: 12, msg: 'Playground limit: doubling would exceed m = 16.', views: chainViews(s) }; return; }
              const nm = s.m * 2;
              const nb = Array.from({ length: nm }, () => []);
              yield { line: 13, msg: `resize: allocate ${nm} empty buckets. Every key gets a new spot, because k mod ${nm} can differ from k mod ${s.m}.`, vars: { oldM: s.m, newM: nm }, views: [hv(s, {}, `Old table (m = ${s.m})`), { kind: 'hash', label: `New table (m = ${nm})`, buckets: nb }] };
              const order = s.b.flat();
              const moved = [];
              for (const k of order) {
                const i = mod(k, nm);
                nb[i].push(k);
                moved.push(k);
                yield { line: 14, msg: `Re-hash ${k}: ${k} mod ${nm} = <b>${i}</b> (was ${mod(k, s.m)}). ${nb[i].length > 1 ? 'Still sharing a bucket.' : 'Alone in its bucket.'}`, vars: { key: k, newIndex: i }, views: [hv(s, {}, `Old table (m = ${s.m})`), { kind: 'hash', label: `New table (m = ${nm})`, buckets: nb, states: { [i + ':' + (nb[i].length - 1)]: 'found' } }] };
              }
              s.m = nm;
              s.b = nb;
              yield { line: 14, msg: `Resize done: m = ${nm}, α = ${(order.length / nm).toFixed(2)}. Chains are shorter, so operations are faster again.`, views: chainViews(s) };
            },
          },
        ],
      },
      {
        title: 'Chain Length Explorer',
        legend: { current: 'bucket receiving the key', found: 'key just added' },
        inputs: [
          { name: 'keys', label: 'Keys to insert', type: 'numbers', default: '12, 7, 22, 17, 3, 15, 27, 32' },
          { name: 'm', label: 'Buckets m (2-16)', type: 'number', default: '5' },
        ],
        presets: [
          { label: 'Mixed keys, m = 5', values: { keys: '12, 7, 22, 17, 3, 15, 27, 32', m: '5' } },
          { label: 'Multiples of 10 with m = 10 (terrible)', values: { keys: '10, 20, 30, 40, 50, 60, 70, 80', m: '10' } },
          { label: 'Same keys with prime m = 11', values: { keys: '10, 20, 30, 40, 50, 60, 70, 80', m: '11' } },
        ],
        random: () => ({ keys: util.randDistinct(util.randInt(7, 12), 1, 99).join(', '), m: String(util.randInt(4, 11)) }),
        pseudocode: [
          'for each key k in keys:',
          '  i ← k mod m',
          '  bucket[i].append(k)',
          '  note the length of chain i',
          'report α = n / m and the longest chain',
        ],
        run: function* ({ keys, m }) {
          m = Math.round(m);
          if (m < 2 || m > 16) throw new Error('m must be between 2 and 16.');
          if (keys.length < 1 || keys.length > 20) throw new Error('Enter 1 to 20 keys.');
          const b = Array.from({ length: m }, () => []);
          const view = (states) => ({ kind: 'hash', label: `Buckets (hash = key mod ${m})`, buckets: b, states: states || {} });
          const lens = () => ({ kind: 'array', label: 'Chain length per bucket', items: b.map((c) => c.length), style: 'bars' });
          yield { line: 1, msg: `Insert ${keys.length} keys into ${m} empty buckets and watch how the chains grow.`, views: [view(), lens()] };
          let n = 0;
          for (const raw of keys) {
            const k = Math.round(raw);
            const i = mod(k, m);
            yield { line: 2, msg: `key ${k}: ${k} mod ${m} = <b>${i}</b>.`, vars: { key: k, i }, views: [view({ [i]: 'current' }), lens()] };
            b[i].push(k);
            n++;
            yield { line: [3, 4], msg: `Append to bucket ${i}; its chain length is now ${b[i].length}${b[i].length > 1 ? ' (collision)' : ''}.`, vars: { key: k, i, n, alpha: (n / m).toFixed(2) }, views: [view({ [i]: 'current', [i + ':' + (b[i].length - 1)]: 'found' }), lens()] };
          }
          const longest = Math.max(...b.map((c) => c.length));
          const empty = b.filter((c) => !c.length).length;
          yield { line: 5, msg: `Done: n = ${n}, m = ${m}, α = ${(n / m).toFixed(2)}. Longest chain = <b>${longest}</b>, empty buckets = ${empty}. ${longest >= Math.ceil(n / 2) && n > 3 ? 'The keys clump badly: lookups must scan long chains.' : 'Reasonably even: chains are short, lookups are fast.'}`, vars: { n, m, alpha: (n / m).toFixed(2), longest }, views: [view(), lens()] };
        },
      },
    ],

    quiz: [
      { q: 'Table with m = 5 buckets and hash k mod 5. Insert 12, 7, 22, 17, 3 (chaining). How long is the longest chain?', options: ['2', '3', '5', '4'], answer: 3, explain: '12, 7, 22 and 17 are all ≡ 2 (mod 5), so bucket 2 holds 4 keys. Key 3 goes to bucket 3 by itself.' },
      { q: 'A table has 12 keys in 8 buckets. What is the load factor?', options: ['0.67', '1.5', '4', '12'], answer: 1, explain: 'α = n / m = 12 / 8 = 1.5, the average chain length.' },
      { q: 'Why do hash tables resize (double m and re-hash) as they fill up?', options: ['To keep chains short so operations stay O(1) on average', 'To keep the keys in sorted order', 'To save memory', 'To remove duplicate keys'], answer: 0, explain: 'Without growth, α = n/m grows with n and chains get long, drifting toward O(n) per operation. Resizing keeps α bounded.' },
      { q: 'Key 17 lives in bucket 2 when m = 5. The table doubles to m = 10. Which bucket does 17 go to?', options: ['2', '5', '7', '17'], answer: 2, explain: '17 mod 10 = 7. The index depends on m, which is why every key must be re-hashed during a resize.' },
      { q: 'What is the worst-case time of search in a chained hash table holding n keys?', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], answer: 1, explain: 'If every key hashes to the same bucket, the chain has n items and search scans them all. O(1) is only the average case.' },
      { q: 'Which of these does a hash table NOT do efficiently?', options: ['Check whether a key exists', 'Insert a key', 'Delete a key', 'Find the smallest key'], answer: 3, explain: 'Keys are scattered by the hash with no ordering, so min/max/range queries need a full scan O(n). Use a balanced BST or heap for that.' },
      { q: 'Why is using a mutable key (such as a list that you later change) dangerous?', options: ['It uses more memory', 'It makes the table sort itself', 'Its hash changes, so the table looks in the wrong bucket and can no longer find it', 'It forces a resize'], answer: 2, explain: 'The key was placed in bucket h(old value). After mutation h(new value) points elsewhere, so lookups fail even though the key is stored.' },
      { q: 'You insert keys 10, 20, 30, 40, 50 into a table with m = 10 and hash k mod 10. What happens?', options: ['All land in bucket 0 (one long chain)', 'They spread evenly', 'The table refuses duplicates', 'They land in buckets 1 to 5'], answer: 0, explain: 'Every key is a multiple of 10, so k mod 10 = 0. Keys sharing a factor with m cluster, which is why prime table sizes (or bit mixing) are used.' },
    ],

    problems: [
      { title: 'Contains Duplicate', url: 'https://leetcode.com/problems/contains-duplicate/', difficulty: 'Easy', note: 'A set: add each number; if it is already there, return true.' },
      { title: 'Valid Anagram', url: 'https://leetcode.com/problems/valid-anagram/', difficulty: 'Easy', note: 'Count letters in a map (or 26-array); the counts must match.' },
      { title: 'Happy Number', url: 'https://leetcode.com/problems/happy-number/', difficulty: 'Easy', note: 'Keep a set of numbers seen; repeating one means a cycle.' },
      { title: 'Design HashSet', url: 'https://leetcode.com/problems/design-hashset/', difficulty: 'Easy', note: 'Implement this lesson: buckets of lists, index = key mod m.' },
      { title: 'Design HashMap', url: 'https://leetcode.com/problems/design-hashmap/', difficulty: 'Easy', note: 'Same, but each chain item stores a (key, value) pair; put overwrites.' },
      { title: 'Intersection of Two Arrays', url: 'https://leetcode.com/problems/intersection-of-two-arrays/', difficulty: 'Easy', note: 'Put one array in a set, scan the other.' },
      { title: 'LRU Cache', url: 'https://leetcode.com/problems/lru-cache/', difficulty: 'Medium', note: 'Hash map for O(1) lookup plus a doubly linked list for recency order.' },
    ],
  });

  /* ====================================================================== */
  /*  2. OPEN ADDRESSING                                                     */
  /* ====================================================================== */

  const DEL = 'DEL';
  const PROBES = ['linear', 'quadratic', 'double'];
  const slotAt = (mode, k, i, m) => {
    const h = mod(k, m);
    if (mode === 'linear') return (h + i) % m;
    if (mode === 'quadratic') return (h + i * i) % m;
    const h2 = 1 + mod(k, m - 1);
    return (h + i * h2) % m;
  };
  // silent insert used for initial data; returns probes used or -1 if it cannot be placed
  const silentInsert = (s, k) => {
    let free = -1;
    for (let i = 0; i < s.m; i++) {
      const idx = slotAt(s.mode, k, i, s.m);
      const v = s.t[idx];
      if (v === null) { if (free < 0) free = idx; break; }
      if (v === DEL) { if (free < 0) free = idx; } else if (v === k) return i + 1;
    }
    if (free < 0) return -1;
    s.t[free] = k;
    return 1;
  };
  const tableView = (s, states) => ({ kind: 'array', label: `Table (m = ${s.m}, ${s.mode} probing). null = empty, DEL = tombstone`, items: s.t, states: states || {} });
  const oaStats = (s) => {
    const live = s.t.filter((x) => x !== null && x !== DEL).length;
    const tomb = s.t.filter((x) => x === DEL).length;
    return { kind: 'kv', label: 'Table stats', keyLabel: 'stat', valueLabel: 'value', data: [['live keys', live], ['tombstones', tomb], ['load (live)/m', (live / s.m).toFixed(2)], ['probe', s.mode]] };
  };
  const oaViews = (s, states) => [tableView(s, states), oaStats(s)];
  const probeDesc = (s, k, i, idx) => {
    const h = mod(k, s.m);
    if (s.mode === 'linear') return `(${h} + ${i}) mod ${s.m} = ${idx}`;
    if (s.mode === 'quadratic') return `(${h} + ${i}²) mod ${s.m} = ${idx}`;
    return `(${h} + ${i}·${1 + mod(k, s.m - 1)}) mod ${s.m} = ${idx}`;
  };

  DSA.topic({
    id: 'open-addressing',
    title: 'Open Addressing (Probing)',
    level: 'intermediate',
    minutes: 45,
    summary: 'Store every key directly in the table array; on a collision, follow a deterministic probe sequence until a free slot is found.',
    tags: ['hashing', 'open addressing', 'linear probing', 'tombstones', 'double hashing'],
    prereqs: ['hash-tables'],

    glance: {
      idea: 'Every key lives <b>directly in a table slot</b>, with no chains. On a collision, you <dfn title="try the next slot in a fixed pattern">probe</dfn> to the next slot until you find a free one.',
      analogy: 'a parking lot: your spot is taken, so you drive on to the next free one. To find your car later, you retrace the same drive.',
      steps: [
        '<b>Home slot:</b> <code>h = key mod m</code>.',
        '<b>Insert:</b> check h, h+1, h+2, ... (linear) until EMPTY, rejecting duplicates on the way; place the key in the first tombstone passed, else the empty slot.',
        '<b>Search:</b> follow the same probe path. Stop on a match (found) or an EMPTY slot (not present).',
        '<b>Delete:</b> do not empty the slot. Mark it with a <b>tombstone</b> so later searches keep going.',
        '<b>Rehash:</b> when the table is too full, rebuild it bigger. This also clears tombstones.',
      ],
      when: [
        'You want a hash table with <b>no per-item allocation</b> and good cache behaviour.',
        'A question asks about <b>clustering</b>, probe counts or tombstones.',
        'The table is small and stays sparse (load factor under about 0.7).',
      ],
      gotchas: [
        'Never mark a deleted slot EMPTY: it breaks the probe path of other keys.',
        'Keep load factor under about 0.7: probes grow like 1/(1−α) and collapse near 1.',
        '<b>Linear</b> probing forms clusters; quadratic can miss free slots; double hashing needs h2 never 0.',
        'Search must skip tombstones but stop at a truly EMPTY slot.',
      ],
    },
    story: [
      { title: 'No lists, just slots', html: `<p class="big">What if every key had to sit right inside the table?</p><p>That is <b>open addressing</b>. The table is one plain array. Each slot holds one key or is empty.</p>` },
      { title: 'Collision? Take the next slot', html: `<p>Table size 7. Key 10 goes to slot <code>10 mod 7 = 3</code>. Then key 17 also wants slot 3. It is taken, so we <b>probe</b>: try slot 4.</p><div class="eg">slot: 0 1 2 3  4  5 6
      . . . 10 17 . .</div>` },
      { title: 'Searching retraces the path', html: `<p>To find 17: start at slot 3 (holds 10, no), go to slot 4 (holds 17, yes).</p><p>If we hit an <b>empty</b> slot first, the key was never inserted, so we stop. <b>Empty means "not here".</b></p>` },
      { title: 'The deletion trap', html: `<p>Delete 10 by emptying slot 3, then search for 17. Slot 3 is now empty, so we stop and wrongly say "not found".</p><div class="eg">slot: 0 1 2 3 4  5 6
      . . . . 17 . .   ← search 17 stops at slot 3!</div>` },
      { title: 'Tombstones fix it', html: `<p>Instead of emptying, leave a <b>tombstone</b> (a "deleted" marker). Searches skip it and keep going. Inserts may reuse it.</p><div class="eg">slot: 0 1 2 3   4  5 6
      . . . DEL 17 . .</div>` },
      { title: 'Probe styles and cost', html: `<p><b>Linear</b> tries the next slots one by one (home +1, +2, +3) and builds <dfn title="a long run of filled slots that keeps growing">clusters</dfn>. <b>Quadratic</b> jumps home +1, +4, +9. <b>Double hashing</b> uses a second hash as the step size, which spreads best.</p><p>Keep the table under about 70% full. Then each operation takes about 1 step on average (<b>O(1)</b>).</p>` },
    ],

    lesson: [
      {
        h: 'Idea: no chains, just probing',
        html: `<p>Separate chaining stores colliding keys in side lists. <b>Open addressing</b> stores <i>every</i> key in the table array itself, one key per slot. When the slot you wanted is occupied, you <b>probe</b>: you follow a fixed sequence of alternative slots <code>idx(k, 0), idx(k, 1), idx(k, 2), …</code> until you find an empty one.</p>
        <p>Because the probe sequence depends only on the key, a later search for the same key retraces the <i>exact same path</i>: it checks slot 0 of the sequence, then slot 1, and so on, and it can stop as soon as it reaches an <b>empty</b> slot, because if the key had been inserted it would have been placed at or before that empty slot.</p>
        <p>No pointers, no allocation per insert, and consecutive slots are consecutive in memory, which makes open addressing very <b>cache-friendly</b>. The price: the table can hold at most <code>m</code> keys (load factor ≤ 1), and performance collapses as it fills, so tables are resized well before full (0.5 to 0.7 is typical). Python's <code>dict</code> and many high-performance C++ tables use open addressing.</p>`,
      },
      {
        h: 'Three probe sequences',
        html: `<p>Let <code>h = k mod m</code> be the home slot. Probe number <code>i</code> (starting at 0) goes to:</p>
        <table><tr><th>Strategy</th><th>Slot at probe i</th><th>Notes</th></tr>
        <tr><td><b>Linear</b></td><td><code>(h + i) mod m</code></td><td>Simple, cache-friendly, visits every slot. Suffers <b>primary clustering</b>: runs of occupied slots grow and keep growing, because any key that hashes into a run extends it.</td></tr>
        <tr><td><b>Quadratic</b></td><td><code>(h + i²) mod m</code></td><td>Jumps 1, 4, 9, … so it breaks up clusters. May not visit all slots (with prime m and α &lt; ½ it is guaranteed to find a free one). Keys with the same home slot still follow the same path: <i>secondary clustering</i>.</td></tr>
        <tr><td><b>Double hashing</b></td><td><code>(h₁ + i·h₂) mod m</code></td><td>The step <code>h₂(k) = 1 + (k mod (m−1))</code> depends on the key, so two keys with the same home slot usually follow <i>different</i> paths. Best distribution. h₂ must never be 0 and should be coprime to m (a prime m guarantees it).</td></tr></table>
        <p>Run the "Clustering Compare" visualizer: with keys that all share a home slot, linear probing needs 1 + 2 + 3 + … probes, while double hashing scatters them.</p>`,
      },
      {
        h: 'Deletion: tombstones',
        html: `<p>Deletion is the tricky part. Suppose m = 7, linear probing, and 10, 17, 3 are inserted in that order. All have home slot 3, so they occupy slots 3, 4, 5. Now delete 10 by simply emptying slot 3. A search for 17 starts at slot 3, sees <b>empty</b>, and concludes "17 is not here", which is wrong: 17 is in slot 4, but the chain of probes was cut.</p>
        <p>Fix: mark the slot with a special <b>tombstone</b> (DELETED) instead of EMPTY. The rules become:</p>
        <ul><li><b>search</b>: skip tombstones and keep probing; stop only at a truly EMPTY slot (not found) or at the key (found).</li>
        <li><b>insert</b>: first make sure the key is not already further along the probe path (continue past tombstones until EMPTY), then place the key in the <i>first tombstone</i> you passed, or in the empty slot if there was none. This reuses dead slots.</li>
        <li><b>rehash</b>: tombstones never go away on their own and they lengthen probe sequences. Periodically rebuild the table with only the live keys.</li></ul>
        <div class="callout warn"><b>Classic bug:</b> deleting by setting the slot to EMPTY. It silently breaks every key that was inserted <i>after</i> a collision with it. Another classic: during insert, stopping at the first tombstone without checking for a duplicate further down the path.</div>`,
      },
      {
        h: 'Worked example and invariant',
        html: `<p>m = 7, linear probing. Insert 10, 17, 3, 12:</p>
        <table><tr><th>key</th><th>home k mod 7</th><th>probes</th><th>lands in slot</th></tr>
        <tr><td>10</td><td>3</td><td>slot 3 (free)</td><td>3</td></tr>
        <tr><td>17</td><td>3</td><td>3 taken, 4 free</td><td>4</td></tr>
        <tr><td>3</td><td>3</td><td>3, 4 taken, 5 free</td><td>5</td></tr>
        <tr><td>12</td><td>5</td><td>5 taken, 6 free</td><td>6</td></tr></table>
        <p>Table: <code>[_, _, _, 10, 17, 3, 12]</code>. Notice 12 did not even hash into the cluster's start but joined it: <b>primary clustering</b>. Searching for 99 (home 1) probes slot 1, finds it empty, and stops after one probe, while searching for something with home 3 that is absent must walk 3, 4, 5, 6 and wrap to 0.</p>
        <p><b>Invariant:</b> for every stored key k, every slot in k's probe sequence <i>before</i> the slot holding k is non-empty (occupied or tombstone). That is exactly why "stop at EMPTY" is a correct failure test for search, and why deletion must never create an EMPTY gap in a chain.</p>`,
      },
      {
        h: 'Cost, load factor, and when to choose it',
        html: `<p>For linear probing with load factor α (n/m), the expected number of probes is about <code>½(1 + 1/(1−α))</code> for a successful search and <code>½(1 + 1/(1−α)²)</code> for an unsuccessful one. At α = 0.5 that is 1.5 and 2.5 probes; at α = 0.9 it is 5.5 and 50.5. Hence the rule: <b>resize around α ≈ 0.5 to 0.7</b>. Chaining, by contrast, degrades gracefully past α = 1.</p>
        <table><tr><th></th><th>Chaining</th><th>Open addressing</th></tr>
        <tr><td>Max keys</td><td>unbounded</td><td>≤ m</td></tr>
        <tr><td>Memory</td><td>pointers per node</td><td>compact array</td></tr>
        <tr><td>Cache behaviour</td><td>poor (pointer chasing)</td><td>good</td></tr>
        <tr><td>Deletion</td><td>trivial</td><td>needs tombstones</td></tr>
        <tr><td>Sensitive to bad hash/clustering</td><td>less</td><td>more</td></tr></table>
        <p><b>Interview angle:</b> you usually just <i>use</i> the built-in map, but "design a HashMap" questions expect you to explain collisions, load factor, resizing and one collision strategy, and follow-ups ask exactly "how do you delete in open addressing?" (tombstones). Also be ready to compare chaining and probing.</p>`,
      },
    ],
    takeaways: [
      'Open addressing stores keys in the array itself; collisions follow a probe sequence (linear, quadratic, double hashing).',
      'Search stops at the first truly EMPTY slot. Therefore deletion must leave a tombstone, never EMPTY.',
      'Insert reuses the first tombstone it passed, but only after confirming the key is not further along the probe path.',
      'Linear probing is cache-friendly but forms primary clusters; double hashing spreads keys best.',
      'Keep the load factor low (about 0.5 to 0.7) and rehash to clear tombstones; the table can never hold more than m keys.',
    ],

    pseudocode: [
      'insert(k):',
      '  for i ← 0 to m−1:',
      '    idx ← probe(k, i)',
      '    if T[idx] is EMPTY: place k at (first tombstone seen, else idx); return',
      '    if T[idx] == k: return              // duplicate',
      '    if T[idx] is TOMBSTONE: remember first one; keep probing',
      '  place k at the first tombstone, else table is full',
      'search(k):',
      '  for i ← 0 to m−1:',
      '    idx ← probe(k, i)',
      '    if T[idx] is EMPTY: return not found',
      '    if T[idx] == k: return found',
      '  return not found',
      'delete(k):',
      '  idx ← slot where search(k) found k  (or not found: stop)',
      '  T[idx] ← TOMBSTONE                  // never EMPTY!',
      'probe(k,i): linear h+i | quadratic h+i² | double h+i·h2   (all mod m)',
      'rehash(): new empty table; re-insert every live key (tombstones vanish)',
    ],

    code: {
      python: `
EMPTY = None
DELETED = object()          # tombstone sentinel


class OpenAddressingSet:
    """Linear probing with tombstones."""

    def __init__(self, m=7):
        self.m = m
        self.t = [EMPTY] * m

    def _probe(self, k, i):
        return (k % self.m + i) % self.m          # linear probing

    def add(self, k):
        first_free = None
        for i in range(self.m):
            idx = self._probe(k, i)
            slot = self.t[idx]
            if slot is EMPTY:
                if first_free is None:
                    first_free = idx
                break                              # end of the chain: k is absent
            if slot is DELETED:
                if first_free is None:
                    first_free = idx               # reusable, but keep looking for k
            elif slot == k:
                return False                       # already present
        if first_free is None:
            raise OverflowError("table full")
        self.t[first_free] = k
        return True

    def _find(self, k):
        for i in range(self.m):
            idx = self._probe(k, i)
            slot = self.t[idx]
            if slot is EMPTY:
                return -1                          # chain ends: not found
            if slot is not DELETED and slot == k:
                return idx
        return -1

    def contains(self, k):
        return self._find(k) != -1

    def remove(self, k):
        idx = self._find(k)
        if idx == -1:
            return False
        self.t[idx] = DELETED                      # tombstone, NOT EMPTY
        return True


s = OpenAddressingSet(7)
for k in (10, 17, 3, 12):                          # 10, 17, 3 all have home slot 3
    s.add(k)
assert [x for x in s.t] == [None, None, None, 10, 17, 3, 12]
assert s.remove(10)                                # slot 3 becomes a tombstone
assert s.contains(17)                              # still reachable past the tombstone
assert not s.contains(10)
s.add(24)                                          # home 3 -> reuses the tombstone
assert s.t[3] == 24
print("ok", [("DEL" if x is DELETED else x) for x in s.t])
`,
      java: `
public class OpenAddressingSet {
    private static final int EMPTY = Integer.MIN_VALUE;
    private static final int DELETED = Integer.MIN_VALUE + 1;   // tombstone
    private final int[] t;
    private final int m;

    public OpenAddressingSet(int m) {
        this.m = m;
        t = new int[m];
        java.util.Arrays.fill(t, EMPTY);
    }

    private int probe(int k, int i) { return (Math.floorMod(k, m) + i) % m; }   // linear

    public boolean add(int k) {
        int firstFree = -1;
        for (int i = 0; i < m; i++) {
            int idx = probe(k, i);
            if (t[idx] == EMPTY) { if (firstFree < 0) firstFree = idx; break; }
            if (t[idx] == DELETED) { if (firstFree < 0) firstFree = idx; }
            else if (t[idx] == k) return false;                 // duplicate
        }
        if (firstFree < 0) throw new IllegalStateException("table full");
        t[firstFree] = k;
        return true;
    }

    private int find(int k) {
        for (int i = 0; i < m; i++) {
            int idx = probe(k, i);
            if (t[idx] == EMPTY) return -1;                    // chain ends
            if (t[idx] == k) return idx;
        }
        return -1;
    }

    public boolean contains(int k) { return find(k) != -1; }

    public boolean remove(int k) {
        int idx = find(k);
        if (idx == -1) return false;
        t[idx] = DELETED;                                      // tombstone, not EMPTY
        return true;
    }

    public static void main(String[] args) {
        OpenAddressingSet s = new OpenAddressingSet(7);
        for (int k : new int[]{10, 17, 3, 12}) s.add(k);
        s.remove(10);
        System.out.println(s.contains(17) + " " + s.contains(10));   // true false
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
#include <climits>
using namespace std;

const int EMPTY = INT_MIN;
const int DELETED = INT_MIN + 1;               // tombstone

class OpenAddressingSet {
    vector<int> t;
    int m;

    int probe(int k, int i) const { return (((k % m) + m) % m + i) % m; }   // linear

    int find(int k) const {
        for (int i = 0; i < m; i++) {
            int idx = probe(k, i);
            if (t[idx] == EMPTY) return -1;    // chain ends
            if (t[idx] == k) return idx;
        }
        return -1;
    }

public:
    explicit OpenAddressingSet(int m) : t(m, EMPTY), m(m) {}

    bool add(int k) {
        int firstFree = -1;
        for (int i = 0; i < m; i++) {
            int idx = probe(k, i);
            if (t[idx] == EMPTY) { if (firstFree < 0) firstFree = idx; break; }
            if (t[idx] == DELETED) { if (firstFree < 0) firstFree = idx; }
            else if (t[idx] == k) return false;            // duplicate
        }
        if (firstFree < 0) return false;                   // table full
        t[firstFree] = k;
        return true;
    }

    bool contains(int k) const { return find(k) != -1; }

    bool remove(int k) {
        int idx = find(k);
        if (idx == -1) return false;
        t[idx] = DELETED;                                  // tombstone, not EMPTY
        return true;
    }
};

int main() {
    OpenAddressingSet s(7);
    for (int k : {10, 17, 3, 12}) s.add(k);
    s.remove(10);
    cout << s.contains(17) << s.contains(10) << endl;     // 10
}
`,
    },

    complexity: [
      { label: 'insert / search / delete (low load)', time: 'O(1) average', space: 'O(1)', note: 'about 1/(1−α) probes' },
      { label: 'worst case', time: 'O(m)', space: 'O(1)', note: 'long cluster, tombstones, or α near 1' },
      { label: 'rehash', time: 'O(m)', space: 'O(m)', note: 'also clears tombstones' },
      { label: 'whole table', time: '—', space: 'O(m)', note: 'm ≥ n always (α ≤ 1)' },
    ],
    complexityNote: '<p>Expected probes for an unsuccessful search with linear probing ≈ ½(1 + 1/(1−α)²). It explodes as α → 1, so real implementations resize at α ≈ 0.5 to 0.7.</p>',

    viz: [
      {
        title: 'Probing Playground',
        legend: { visited: 'probed earlier, no match', compare: 'slot being checked', swap: 'collision, or key being deleted', found: 'key found or placed', error: 'empty slot: not present', dim: 'tombstone just created' },
        mode: 'ds',
        inputs: [
          { name: 'm', label: 'Table size m (5-13)', type: 'number', default: '7' },
          { name: 'probe', label: 'Probe: linear | quadratic | double', type: 'string', default: 'linear' },
          { name: 'keys', label: 'Initial keys', type: 'numbers', default: '10, 17, 3, 12' },
        ],
        presets: [
          { label: 'Linear: a cluster (m=7)', values: { m: '7', probe: 'linear', keys: '10, 17, 3, 12' } },
          { label: 'Quadratic (m=7)', values: { m: '7', probe: 'quadratic', keys: '10, 17, 3' } },
          { label: 'Double hashing (m=11)', values: { m: '11', probe: 'double', keys: '11, 22, 33, 44' } },
        ],
        random: () => ({ m: String([7, 11, 13][util.randInt(0, 2)]), probe: PROBES[util.randInt(0, 2)], keys: util.randDistinct(util.randInt(3, 5), 1, 60).join(', ') }),
        init: ({ m, probe, keys }) => {
          m = Math.round(m);
          probe = String(probe).trim().toLowerCase();
          if (m < 5 || m > 13) throw new Error('m must be between 5 and 13.');
          if (!PROBES.includes(probe)) throw new Error('probe must be linear, quadratic or double.');
          const s = { m, mode: probe, t: Array(m).fill(null) };
          keys.slice(0, m).forEach((k) => silentInsert(s, Math.round(k)));
          return s;
        },
        render: (s) => ({ msg: 'Open-addressing table: every key lives directly in a slot. Try Insert, Search and Delete.', views: oaViews(s) }),
        ops: [
          {
            label: 'Insert', arg: { type: 'number', default: '24', label: 'key' },
            run: function* (s, k) {
              k = Math.round(k);
              let free = -1;
              const seen = {};
              yield { line: 2, msg: `insert(${k}): home slot = ${k} mod ${s.m} = <b>${mod(k, s.m)}</b>. Start probing.`, vars: { key: k, home: mod(k, s.m) }, views: oaViews(s) };
              for (let i = 0; i < s.m; i++) {
                const idx = slotAt(s.mode, k, i, s.m);
                const v = s.t[idx];
                const st = { ...seen, [idx]: 'current' };
                const vars = { key: k, i, idx };
                if (v === null) {
                  if (free < 0) free = idx;
                  s.t[free] = k;
                  yield { line: 4, msg: `Probe ${i}: ${probeDesc(s, k, i, idx)}. Empty slot, so ${k} is new. Place it in slot ${free}${free !== idx ? ' (the earlier tombstone)' : ''}.`, vars, views: oaViews(s, { [free]: 'found' }) };
                  return;
                }
                if (v === DEL) {
                  if (free < 0) free = idx;
                  yield { line: 6, msg: `Probe ${i}: ${probeDesc(s, k, i, idx)}. Tombstone (deleted marker). Slot ${free} can be reused, but keep looking for ${k}.`, vars, views: oaViews(s, { ...st, [idx]: 'compare' }) };
                } else if (v === k) {
                  yield { line: 5, msg: `Probe ${i}: ${probeDesc(s, k, i, idx)}. Slot already holds ${k}: duplicate, nothing to insert.`, vars, views: oaViews(s, { ...st, [idx]: 'found' }) };
                  return;
                } else {
                  yield { line: 3, msg: `Probe ${i}: ${probeDesc(s, k, i, idx)}. Slot holds ${v} ≠ ${k}: <b>collision</b>, try the next probe.`, vars, views: oaViews(s, { ...st, [idx]: 'swap' }) };
                }
                seen[idx] = 'visited';
              }
              if (free >= 0) {
                s.t[free] = k;
                yield { line: 7, msg: `No empty slot found. Reuse the first tombstone: slot ${free}.`, vars: { key: k, idx: free }, views: oaViews(s, { [free]: 'found' }) };
              } else {
                yield { line: 7, msg: `No free slot found for ${k}${s.mode === 'linear' ? ': the table is full.' : ' (this probe style can skip free slots).'} Delete something or Rehash.`, views: oaViews(s) };
              }
            },
          },
          {
            label: 'Search', arg: { type: 'number', default: '17', label: 'key' },
            run: function* (s, k) {
              k = Math.round(k);
              yield { line: 9, msg: `search(${k}): home slot = ${k} mod ${s.m} = <b>${mod(k, s.m)}</b>.`, vars: { key: k }, views: oaViews(s) };
              const seen = {};
              for (let i = 0; i < s.m; i++) {
                const idx = slotAt(s.mode, k, i, s.m);
                const v = s.t[idx];
                const vars = { key: k, i, idx };
                if (v === null) { yield { line: 11, msg: `Probe ${i}: ${probeDesc(s, k, i, idx)}. EMPTY slot ends the chain: ${k} is <b>not present</b>.`, vars, views: oaViews(s, { ...seen, [idx]: 'error' }) }; return; }
                if (v === k) { yield { line: 12, msg: `Probe ${i}: ${probeDesc(s, k, i, idx)}. Found ${k}!`, vars, views: oaViews(s, { ...seen, [idx]: 'found' }) }; return; }
                yield { line: 10, msg: `Probe ${i}: ${probeDesc(s, k, i, idx)}. ${v === DEL ? 'Tombstone: skip it and keep probing.' : `Holds ${v} ≠ ${k}: keep probing.`}`, vars, views: oaViews(s, { ...seen, [idx]: 'compare' }) };
                seen[idx] = 'visited';
              }
              yield { line: 13, msg: `Probed all ${s.m} slots without finding ${k}: <b>not present</b>.`, views: oaViews(s) };
            },
          },
          {
            label: 'Delete', arg: { type: 'number', default: '10', label: 'key' },
            run: function* (s, k) {
              k = Math.round(k);
              yield { line: 15, msg: `delete(${k}): first search for it along its probe sequence.`, vars: { key: k }, views: oaViews(s) };
              const seen = {};
              for (let i = 0; i < s.m; i++) {
                const idx = slotAt(s.mode, k, i, s.m);
                const v = s.t[idx];
                const vars = { key: k, i, idx };
                if (v === null) { yield { line: 11, msg: `Probe ${i}: ${probeDesc(s, k, i, idx)}. EMPTY: ${k} is not in the table, nothing to delete.`, vars, views: oaViews(s, { ...seen, [idx]: 'error' }) }; return; }
                if (v === k) {
                  yield { line: 15, msg: `Probe ${i}: ${probeDesc(s, k, i, idx)}. Found ${k}.`, vars, views: oaViews(s, { ...seen, [idx]: 'swap' }) };
                  s.t[idx] = DEL;
                  yield { line: 16, msg: `Mark slot ${idx} as a <b>tombstone</b>, not empty, so searches can still pass through it.`, vars, views: oaViews(s, { [idx]: 'dim' }) };
                  return;
                }
                yield { line: 15, msg: `Probe ${i}: ${probeDesc(s, k, i, idx)}. ${v === DEL ? 'Tombstone, skip.' : `Holds ${v} ≠ ${k}.`}`, vars, views: oaViews(s, { ...seen, [idx]: 'compare' }) };
                seen[idx] = 'visited';
              }
              yield { line: 15, msg: `${k} not found after probing all slots.`, views: oaViews(s) };
            },
          },
          {
            label: 'Rehash',
            run: function* (s) {
              const live = s.t.filter((x) => x !== null && x !== DEL);
              const tomb = s.t.filter((x) => x === DEL).length;
              yield { line: 18, msg: `rehash(): rebuild the table from the ${live.length} live key(s); ${tomb} tombstone(s) will disappear.`, vars: { live: live.length, tombstones: tomb }, views: oaViews(s) };
              const ns = { m: s.m, mode: s.mode, t: Array(s.m).fill(null) };
              for (const k of live) { if (silentInsert(ns, k) < 0) { yield { line: 18, msg: `Rehash failed: ${s.mode} probing could not place ${k}. Table left unchanged.`, views: oaViews(s) }; return; } }
              s.t = ns.t;
              yield { line: 18, msg: 'Rehash done: no tombstones left and probe paths are shorter.', views: oaViews(s) };
            },
          },
        ],
      },
      {
        title: 'Clustering Compare',
        legend: { found: 'slot reached by a probe' },
        inputs: [
          { name: 'm', label: 'Table size m (5-13)', type: 'number', default: '11' },
          { name: 'keys', label: 'Keys to insert (at most m-1)', type: 'numbers', default: '11, 22, 33, 44, 55, 66' },
        ],
        presets: [
          { label: 'Same home slot (all multiples of 11)', values: { m: '11', keys: '11, 22, 33, 44, 55, 66' } },
          { label: 'Neighbouring keys', values: { m: '11', keys: '10, 11, 12, 21, 22, 23' } },
          { label: 'Random-looking keys', values: { m: '11', keys: '15, 28, 39, 4, 52, 17' } },
        ],
        random: () => ({ m: '11', keys: util.randDistinct(util.randInt(5, 8), 1, 60).join(', ') }),
        pseudocode: [
          'for each key k (same order for all three tables):',
          '  for each strategy S in (linear, quadratic, double):',
          '    probe along S until an EMPTY slot is found',
          '    place k there; add the number of probes to S\'s total',
          'compare totals: fewer probes = less clustering',
        ],
        run: function* ({ m, keys }) {
          m = Math.round(m);
          if (m < 5 || m > 13) throw new Error('m must be between 5 and 13.');
          if (keys.length < 1 || keys.length > m - 1) throw new Error(`Enter 1 to ${m - 1} keys.`);
          const ks = keys.map(Math.round);
          if (new Set(ks).size !== ks.length) throw new Error('Keys must be distinct for this demo.');
          const tabs = {}; const total = {}; const fails = {};
          PROBES.forEach((p) => { tabs[p] = Array(m).fill(null); total[p] = 0; fails[p] = 0; });
          const views = (hl) => [
            ...PROBES.map((p) => ({ kind: 'array', label: `${p} probing (probes so far: ${total[p]}${fails[p] ? ', failed: ' + fails[p] : ''})`, items: tabs[p], states: (hl && hl[p]) || {} })),
            { kind: 'kv', label: 'Total probes', keyLabel: 'strategy', valueLabel: 'probes', data: PROBES.map((p) => [p, total[p]]) },
          ];
          yield { line: 1, msg: `Three empty tables of size ${m}. We insert the same ${ks.length} keys into each and count probes.`, views: views() };
          for (const k of ks) {
            for (const p of PROBES) {
              let placed = -1, probes = 0;
              for (let i = 0; i < m; i++) {
                const idx = slotAt(p, k, i, m);
                probes++;
                if (tabs[p][idx] === null) { placed = idx; break; }
              }
              total[p] += probes;
              if (placed >= 0) tabs[p][placed] = k; else fails[p]++;
              yield { line: [2, 3, 4], msg: placed >= 0 ? `<b>${p}</b>: key ${k} (home ${mod(k, m)}) took <b>${probes}</b> probe(s) and landed in slot ${placed}.` : `<b>${p}</b>: key ${k} could not be placed (its probes kept hitting full slots).`, vars: { key: k, strategy: p, probes }, views: views(placed >= 0 ? { [p]: { [placed]: 'found' } } : {}) };
            }
          }
          const best = PROBES.reduce((a, b) => (total[b] < total[a] ? b : a), PROBES[0]);
          yield { line: 5, msg: `Totals: linear ${total.linear}, quadratic ${total.quadratic}, double ${total.double}. Fewest probes: <b>${best}</b>.${total.linear > total[best] ? ' Linear probing\'s clusters made later keys walk further.' : ''}`, vars: { ...total }, views: views() };
        },
      },
    ],

    quiz: [
      { q: 'm = 7, linear probing, h(k) = k mod 7. Insert 10, 17, then 3. In which slot does 3 land?', options: ['3', '4', '5', '6'], answer: 2, explain: '10, 17 and 3 all have home slot 3. 10 takes slot 3, 17 takes slot 4, so 3 takes slot 5.' },
      { q: 'Why can we not simply set a deleted slot back to EMPTY in open addressing?', options: ['Searches stop at EMPTY, so keys inserted past this slot would become unreachable', 'It wastes memory', 'It changes the hash function', 'It forces a resize'], answer: 0, explain: 'A search treats EMPTY as "the chain ends here". Emptying a slot in the middle of a probe chain hides every key stored after it. A tombstone keeps the chain intact.' },
      { q: 'Quadratic probing, m = 7, home slot 3. Which slot is probe number i = 2?', options: ['4', '5', '7', '0'], answer: 3, explain: '(3 + 2²) mod 7 = 7 mod 7 = 0. Probe 1 is slot 4 and probe 2 is slot 0.' },
      { q: 'Which statement about open addressing is TRUE?', options: ['It can store more keys than there are slots', 'The load factor can never exceed 1', 'It needs a linked list per bucket', 'Deletion is simpler than in chaining'], answer: 1, explain: 'Each slot holds at most one key, so n ≤ m. Chaining can exceed α = 1; open addressing cannot, and deletion is harder (tombstones).' },
      { q: 'Which probing strategy suffers most from primary clustering?', options: ['Linear probing', 'Quadratic probing', 'Double hashing', 'All three equally'], answer: 0, explain: 'In linear probing every key that lands inside a run extends it by one, so runs snowball. Quadratic and double hashing jump over runs.' },
      { q: 'In double hashing we use h2(k) = 1 + (k mod (m−1)). Why the "1 +"?', options: ['To make hashing faster', 'To make m prime', 'So the step is never 0, which would probe the same slot forever', 'To avoid negative keys'], answer: 2, explain: 'A step of 0 would revisit the home slot every time. Adding 1 makes the step lie in 1..m−1.' },
      { q: 'During insert, a probe hits a tombstone. What should the algorithm do?', options: ['Insert there immediately without looking further', 'Treat it as EMPTY and stop', 'Rehash the table', 'Remember it, keep probing until EMPTY to rule out a duplicate, then reuse the first tombstone'], answer: 3, explain: 'The key might already exist further along the probe path. Only after reaching EMPTY is it safe to place the key in the first tombstone seen.' },
      { q: 'Why do open-addressing tables resize at a load factor around 0.5 to 0.7?', options: ['Because the array would otherwise overflow at 0.7', 'Expected probes grow like 1/(1−α) or worse, so near-full tables become very slow', 'To keep keys sorted', 'Because tombstones are only allowed below 0.7'], answer: 1, explain: 'At α = 0.9 an unsuccessful linear-probing search averages about 50 probes; at α = 0.5 about 2.5. Resizing keeps probe counts small.' },
    ],

    problems: [
      { title: 'Design HashSet', url: 'https://leetcode.com/problems/design-hashset/', difficulty: 'Easy', note: 'Try an array of size ~1,000,003 with linear probing and tombstones.' },
      { title: 'Design HashMap', url: 'https://leetcode.com/problems/design-hashmap/', difficulty: 'Easy', note: 'Open addressing needs to store (key, value) in each slot.' },
      { title: 'Isomorphic Strings', url: 'https://leetcode.com/problems/isomorphic-strings/', difficulty: 'Easy', note: 'Two maps (s→t and t→s) must stay consistent.' },
      { title: 'First Unique Character in a String', url: 'https://leetcode.com/problems/first-unique-character-in-a-string/', difficulty: 'Easy', note: 'Count first, then scan for count 1.' },
      { title: 'Find Duplicate Subtrees', url: 'https://leetcode.com/problems/find-duplicate-subtrees/', difficulty: 'Medium', note: 'Serialise each subtree to a string key and count in a map.' },
      { title: 'LRU Cache', url: 'https://leetcode.com/problems/lru-cache/', difficulty: 'Medium', note: 'Map for O(1) find plus ordering structure for eviction.' },
    ],
  });

  /* ====================================================================== */
  /*  3. HASHING PATTERNS                                                    */
  /* ====================================================================== */

  const kvPairs = (m) => [...m.entries()];

  DSA.topic({
    id: 'hashing-patterns',
    title: 'Hashing Patterns',
    level: 'intermediate',
    minutes: 55,
    summary: 'The reusable tricks: seen-set, frequency map, complement lookup (Two Sum), prefix-sum map, group-by-signature and set-based sequence starts.',
    tags: ['hashing', 'hash map', 'two sum', 'prefix sum', 'frequency', 'patterns'],
    prereqs: ['hash-tables', 'arrays-basics'],

    glance: {
      idea: 'Trade a little memory for speed: store what you have <b>already seen</b> in a hash set or map, so each "have I seen this?" check is O(1) and the inner loop disappears.',
      analogy: 'a notebook where you jot each name as you meet people, so you never re-ask everyone "have we met?".',
      steps: [
        'Say it out loud: "As I scan, I store <b>[X]</b> keyed by <b>[Y]</b>, and at each step I look up <b>[Z]</b>."',
        'Pick the structure: <b>set</b> for "exists?", <b>map</b> for counts or indices.',
        'Scan once. At each element, <b>look up first</b> (the partner, the prefix, the neighbour).',
        'Then <b>store</b> the current element so later elements can find it.',
        'Return the answer. Time drops from O(n²) to O(n); space grows to O(n).',
      ],
      when: [
        '"Find two numbers that add up to a target" (complement lookup).',
        '"Count subarrays with sum k" (prefix sums + frequency map).',
        '"Longest consecutive run" or "contains duplicate" (set).',
        'Brute force is a nested loop asking "does X exist?".',
      ],
      gotchas: [
        'Store <b>after</b> checking, or an element pairs with itself (Two Sum).',
        'Prefix-sum map must start with <code>{0: 1}</code> so subarrays from index 0 count; use long for sums.',
        'Longest run: only start counting from a number whose <code>x - 1</code> is absent, else it is O(n²).',
        'Negative numbers break sliding windows; use prefix sums with a map instead.',
      ],
    },
    story: [
      { title: 'The slow way', html: `<p class="big">A nested loop asks "is there another element that fits?" for every element.</p><div class="eg">find two numbers summing to 9 in [3, 8, 2, 11, 7]
check 3 with every other number, then 8, ...</div><p>That is about <b>n²</b> (n times n) steps: 1,000 numbers means about 1,000,000 checks.</p>` },
      { title: 'Remember what you saw', html: `<p>A <dfn title="a hash table that stores only keys">hash set</dfn> (or <dfn title="a hash table that stores a value with each key">map</dfn>) answers "have I seen this?" in about 1 step. So walk the list once and <b>write down</b> each number as you pass it.</p><p>Now each question costs 1 step, not n.</p>` },
      { title: 'Two Sum, step by step', html: `<p>Target 9. For each number x, the partner we need is <code>9 − x</code>. Look it up, then store x.</p><div class="eg">x=3  need 6  seen {}      → no, store 3
x=8  need 1  seen {3}     → no, store 8
x=2  need 7  seen {3,8}   → no, store 2
x=11 need -2 seen {3,8,2} → no, store 11
x=7  need 2  seen {3,8,2,11} has 2! → pair (2, 7)</div>` },
      { title: 'Counting subarrays', html: `<p>A <dfn title="the sum of all numbers from the start up to here">prefix sum</dfn> is a running total. A <dfn title="a block of neighbouring elements">subarray</dfn> between two spots sums to <code>later total − earlier total</code>.</p><p>To find subarrays with sum k ending here, count earlier totals equal to <code>total − k</code>. A map counts how often each total appeared.</p><div class="eg">[1,2,3], k=3: totals 0,1,3,6
at 3: need 0 → seen once → [1,2] works
at 6: need 3 → seen once → [3] works</div>` },
      { title: 'Longest consecutive run', html: `<p>A <b>run</b> is numbers in a row, like 1, 2, 3, 4. Put all numbers in a set. A number <b>starts a run</b> only if <code>x − 1</code> is not in the set. From each start, step up while <code>x + 1</code> exists.</p><div class="eg">{100, 4, 200, 1, 3, 2}
1 starts: 1,2,3,4 → length 4
100 starts: length 1</div>` },
      { title: 'The pattern to remember', html: `<p class="big">Scan once. Look up, then store.</p><p>Cost: steps grow in line with n (<b>O(n) time</b>) and the map holds up to n items (<b>O(n) extra space</b>). That is the trade. Press Play on each visualizer to watch the map fill up.</p>` },
    ],

    lesson: [
      {
        h: 'The core move: trade space for time',
        html: `<p>Most hashing problems are the same story. A brute-force solution has a nested loop whose inner loop asks one of these questions: <i>"have I seen this value before?"</i>, <i>"how many times has it occurred?"</i>, <i>"is there an element that completes the pair?"</i>. A hash set or map answers each question in <b>O(1) average</b>, so the inner loop disappears: O(n²) becomes O(n) time at the cost of O(n) extra space.</p>
        <p>Before coding, state the pattern in one sentence: "<b>As I scan, I store [X] keyed by [Y], and at each step I look up [Z]</b>." If you can fill the three blanks, the code is almost mechanical.</p>
        <table><tr><th>Pattern</th><th>Store (key → value)</th><th>Typical question</th></tr>
        <tr><td>Seen set</td><td>value (set)</td><td>duplicates, cycle detection, intersection</td></tr>
        <tr><td>Frequency map</td><td>value → count</td><td>anagram, majority, top-k, first unique</td></tr>
        <tr><td>Complement lookup</td><td>value → index</td><td>Two Sum, pair with difference k</td></tr>
        <tr><td>Prefix-sum map</td><td>prefix sum → count or first index</td><td>subarray sum = k, longest balanced subarray</td></tr>
        <tr><td>Group by signature</td><td>canonical form → list</td><td>group anagrams, isomorphic strings</td></tr>
        <tr><td>Set for membership of neighbours</td><td>value (set)</td><td>longest consecutive sequence</td></tr></table>`,
      },
      {
        h: 'Pattern 1: complement lookup (Two Sum)',
        html: `<p><b>Problem:</b> find two indices whose values add up to <code>target</code>. Brute force tries every pair, O(n²). Instead scan left to right, and for each <code>x = A[i]</code> ask <i>"has the number <code>target − x</code> appeared earlier?"</i> A map <code>value → index</code> answers that in O(1). If yes, return the stored index and <code>i</code>; otherwise store <code>x → i</code> and move on.</p>
        <p><b>Why check before inserting?</b> So an element is never paired with itself. For <code>[3, 3]</code> with target 6, the first 3 is stored; when we reach the second 3 the complement 3 is already in the map: correct. For <code>[3, 2, 4]</code>, target 6, at the first 3 the complement 3 is not yet stored, so we do not wrongly pair it with itself.</p>
        <p><b>Correctness:</b> if a valid pair (i, j) with i &lt; j exists, then when the scan reaches j, element i is already in the map, so the pair is found. Time O(n), space O(n). The alternative "sort and use two pointers" is O(n log n) time, O(1) extra space, but loses the original indices.</p>
        <p><b>Variants:</b> count pairs (store counts), 3Sum (fix one, two-pointer the rest, hashing is awkward because of duplicates), 4Sum II (hash all sums of two arrays, look up negatives of sums of the other two), pairs with difference k.</p>`,
      },
      {
        h: 'Pattern 2: prefix sums plus a hash map',
        html: `<p>Let <code>P[i]</code> be the sum of the first i elements (<code>P[0] = 0</code>). The sum of the subarray <code>A[l..r]</code> equals <code>P[r+1] − P[l]</code>. So "<b>how many subarrays have sum k?</b>" becomes "for each right end, how many earlier prefix values equal <code>P[r+1] − k</code>?" Keep a map <code>prefix value → how many times seen</code>, starting with <code>{0: 1}</code> (the empty prefix, which is what allows subarrays that start at index 0).</p>
        <p>Trace <code>[1, 2, 3]</code>, k = 3: prefixes are 1, 3, 6. At prefix 1: look up −2, none. At prefix 3: look up 0, found once, which is <code>[1, 2]</code>. At prefix 6: look up 3, found once, which is <code>[3]</code>. Answer 2.</p>
        <div class="callout"><b>Why not a sliding window?</b> Windows (two pointers) need a monotone property: adding an element only increases the sum. That fails with negative numbers, so "subarray sum equals k" on arbitrary ints needs prefix sums plus a hash map. Order of operations matters: <b>look up first, then add the current prefix</b>; otherwise k = 0 would count an empty subarray.</div>
        <p><b>Variants with the same skeleton:</b> store the <i>first index</i> of each prefix to get the <i>longest</i> subarray with sum k; replace 0/1 with −1/+1 for "equal number of 0s and 1s"; store <code>prefix mod k</code> for "subarray sum divisible by k" (watch negative mods); XOR prefixes.</p>`,
      },
      {
        h: 'Pattern 3: sets that make loops start only once',
        html: `<p><b>Longest Consecutive Sequence:</b> given unsorted numbers, find the longest run of consecutive integers (like 1, 2, 3, 4) in O(n). Sorting is O(n log n). With a set: a number <code>x</code> is the <b>start</b> of a run exactly when <code>x − 1</code> is <i>not</i> in the set. Only from starts do we count upward with <code>while y + 1 in S</code>. Every element is walked over once in total (inside the single run it belongs to), so it is O(n), even though there is a loop inside a loop. This "only start from the beginning" trick is the pattern to remember.</p>
        <p>Example <code>[100, 4, 200, 1, 3, 2]</code>: starts are 100 (99 absent), 200, and 1 (0 absent). From 1 we count 1, 2, 3, 4, so the answer is 4. Numbers 2, 3, 4 are skipped immediately because their predecessor exists.</p>
        <p><b>Group by signature:</b> to group anagrams, map each word to a canonical key (its sorted letters, or a 26-count tuple) and append the word to <code>groups[key]</code>. The key must be hashable and identical for all members of a group and different for different groups. Same idea for "group shifted strings", "isomorphic strings" (map each char to its first-occurrence index), and "find duplicate subtrees" (serialise the subtree).</p>`,
      },
      {
        h: 'Pitfalls, edge cases and complexity',
        html: `<ul><li><b>Duplicates:</b> decide whether a map stores the first index, the last index, or a count. Two Sum with duplicate values needs the check-before-insert order shown above.</li>
        <li><b>Hashable keys only:</b> in Python use tuples, not lists, as keys; in Java use <code>List&lt;Integer&gt;</code> or a string key, never an <code>int[]</code> (arrays hash by identity); in C++ <code>map</code> (ordered) works with vectors, while <code>unordered_map</code> needs a custom hash.</li>
        <li><b>Integer overflow:</b> prefix sums can exceed 32 bits (use <code>long</code> / <code>long long</code> in Java/C++).</li>
        <li><b>Initial entry:</b> forgetting <code>{0: 1}</code> in prefix-sum problems misses subarrays that start at index 0.</li>
        <li><b>Fixed alphabets:</b> if keys are only lowercase letters, a plain array of 26 counters is faster than a hash map and has no collisions.</li>
        <li><b>Space:</b> every pattern here uses O(n) extra space; if the interviewer demands O(1) space, switch to sorting (O(n log n)) or two pointers.</li></ul>
        <p><b>Recognising the pattern:</b> keywords like "pair", "complement", "already seen", "frequency", "anagram", "subarray with sum", "longest/shortest subarray with property", "group", "duplicate", "first non-repeating". If the array is unsorted and the target is exact equality, hashing is almost always the first thing to try.</p>`,
      },
    ],
    takeaways: [
      'Hashing replaces an inner "search" loop with an O(1) lookup: O(n²) becomes O(n) time for O(n) space.',
      'Two Sum: look up target − x BEFORE inserting x; map value → index.',
      'Subarray sum = k: map prefix sum → count, start with {0: 1}, look up prefix − k, then record prefix.',
      'Longest Consecutive Sequence: only start counting at x where x − 1 is absent, so the total work is O(n).',
      'Group by a canonical signature (sorted letters, count tuple, serialised shape) and mind hashability and overflow.',
    ],

    pseudocode: [
      'seen ← empty map            // value → index',
      'for i ← 0 to n−1:',
      '  need ← target − A[i]',
      '  if need in seen: return (seen[need], i)',
      '  seen[A[i]] ← i',
      'return none',
    ],

    code: {
      python: `
from collections import defaultdict


def two_sum(a, target):
    seen = {}                                   # value -> index
    for i, x in enumerate(a):
        need = target - x
        if need in seen:                        # look up BEFORE inserting x
            return (seen[need], i)
        seen[x] = i
    return None


def subarray_sum_equals_k(a, k):
    freq = defaultdict(int)
    freq[0] = 1                                 # the empty prefix
    prefix = count = 0
    for x in a:
        prefix += x
        count += freq[prefix - k]               # earlier prefixes that end a valid subarray here
        freq[prefix] += 1
    return count


def longest_consecutive(a):
    s = set(a)
    best = 0
    for x in s:
        if x - 1 in s:                          # not the start of a run
            continue
        y = x
        while y + 1 in s:
            y += 1
        best = max(best, y - x + 1)
    return best


def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups["".join(sorted(w))].append(w)    # signature = sorted letters
    return list(groups.values())


assert two_sum([2, 7, 11, 15], 9) == (0, 1)
assert two_sum([3, 2, 4], 6) == (1, 2)
assert two_sum([3, 3], 6) == (0, 1)
assert two_sum([1, 2], 10) is None
assert subarray_sum_equals_k([1, 2, 3], 3) == 2
assert subarray_sum_equals_k([1, -1, 0], 0) == 3
assert longest_consecutive([100, 4, 200, 1, 3, 2]) == 4
assert longest_consecutive([]) == 0
g = group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])
assert sorted(sorted(x) for x in g) == [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]
print("all good")
`,
      java: `
import java.util.*;

public class HashingPatterns {
    static int[] twoSum(int[] a, int target) {
        Map<Integer, Integer> seen = new HashMap<>();          // value -> index
        for (int i = 0; i < a.length; i++) {
            Integer j = seen.get(target - a[i]);               // look up BEFORE inserting
            if (j != null) return new int[]{j, i};
            seen.put(a[i], i);
        }
        return null;
    }

    static int subarraySumEqualsK(int[] a, int k) {
        Map<Long, Integer> freq = new HashMap<>();
        freq.put(0L, 1);                                       // empty prefix
        long prefix = 0;
        int count = 0;
        for (int x : a) {
            prefix += x;
            count += freq.getOrDefault(prefix - k, 0);
            freq.merge(prefix, 1, Integer::sum);
        }
        return count;
    }

    static int longestConsecutive(int[] a) {
        Set<Integer> s = new HashSet<>();
        for (int x : a) s.add(x);
        int best = 0;
        for (int x : s) {
            if (s.contains(x - 1)) continue;                   // not a run start
            int y = x;
            while (s.contains(y + 1)) y++;
            best = Math.max(best, y - x + 1);
        }
        return best;
    }

    static List<List<String>> groupAnagrams(String[] words) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String w : words) {
            char[] c = w.toCharArray();
            Arrays.sort(c);
            groups.computeIfAbsent(new String(c), key -> new ArrayList<>()).add(w);
        }
        return new ArrayList<>(groups.values());
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));   // [0, 1]
        System.out.println(subarraySumEqualsK(new int[]{1, 2, 3}, 3));             // 2
        System.out.println(longestConsecutive(new int[]{100, 4, 200, 1, 3, 2}));   // 4
    }
}
`,
      cpp: `
#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>
using namespace std;

vector<int> twoSum(const vector<int>& a, int target) {
    unordered_map<int, int> seen;                    // value -> index
    for (int i = 0; i < (int)a.size(); i++) {
        auto it = seen.find(target - a[i]);          // look up BEFORE inserting
        if (it != seen.end()) return {it->second, i};
        seen[a[i]] = i;
    }
    return {};
}

int subarraySumEqualsK(const vector<int>& a, int k) {
    unordered_map<long long, int> freq;
    freq[0] = 1;                                     // empty prefix
    long long prefix = 0;
    int count = 0;
    for (int x : a) {
        prefix += x;
        auto it = freq.find(prefix - k);
        if (it != freq.end()) count += it->second;
        freq[prefix]++;
    }
    return count;
}

int longestConsecutive(const vector<int>& a) {
    unordered_set<int> s(a.begin(), a.end());
    int best = 0;
    for (int x : s) {
        if (s.count(x - 1)) continue;                // not a run start
        int y = x;
        while (s.count(y + 1)) y++;
        best = max(best, y - x + 1);
    }
    return best;
}

vector<vector<string>> groupAnagrams(const vector<string>& words) {
    unordered_map<string, vector<string>> groups;
    for (const string& w : words) {
        string key = w;
        sort(key.begin(), key.end());                // signature = sorted letters
        groups[key].push_back(w);
    }
    vector<vector<string>> out;
    for (auto& kv : groups) out.push_back(kv.second);
    return out;
}

int main() {
    auto r = twoSum({2, 7, 11, 15}, 9);
    cout << r[0] << " " << r[1] << endl;                          // 0 1
    cout << subarraySumEqualsK({1, 2, 3}, 3) << endl;             // 2
    cout << longestConsecutive({100, 4, 200, 1, 3, 2}) << endl;   // 4
}
`,
    },

    complexity: [
      { label: 'Two Sum (hash map)', time: 'O(n)', space: 'O(n)', note: 'brute force O(n²), sort + two pointers O(n log n)' },
      { label: 'Subarray sum = k (prefix map)', time: 'O(n)', space: 'O(n)' },
      { label: 'Longest consecutive (set)', time: 'O(n)', space: 'O(n)', note: 'inner while runs only from run starts' },
      { label: 'Group anagrams', time: 'O(N · L log L)', space: 'O(N · L)', note: 'N words of length L; counting signature gives O(N · L)' },
    ],
    complexityNote: '<p>All "O(n)" claims are <b>expected</b>/average because hash operations are O(1) on average, O(n) worst case.</p>',

    viz: [
      {
        title: 'Two Sum (complement map)',
        legend: { current: 'number being looked at', compare: 'partner not seen yet', visited: 'stored in the map', special: 'map entry just stored', found: 'the matching pair' },
        inputs: [
          { name: 'nums', label: 'Numbers', type: 'numbers', default: '3, 8, 2, 11, 7, 4' },
          { name: 'target', label: 'Target', type: 'number', default: '9' },
        ],
        presets: [
          { label: 'Classic', values: { nums: '2, 7, 11, 15', target: '9' } },
          { label: 'Same value twice', values: { nums: '3, 2, 4, 3', target: '6' } },
          { label: 'No answer', values: { nums: '1, 5, 9, 13', target: '4' } },
        ],
        random: () => { const a = util.randArray(util.randInt(6, 9), 1, 20); return { nums: a.join(', '), target: String(util.randInt(5, 30)) }; },
        run: function* ({ nums, target }) {
          if (nums.length < 2 || nums.length > 14) throw new Error('Enter 2 to 14 numbers.');
          const seen = new Map();
          const items = nums;
          const mk = (states, extra) => [
            { kind: 'array', label: `nums (target = ${target})`, items, states, pointers: extra || {} },
            { kind: 'kv', label: 'seen map', keyLabel: 'value', valueLabel: 'index', data: kvPairs(seen), states: {} },
          ];
          yield { line: 1, msg: 'Start with an empty map <code>seen</code>: value → index of numbers we have already passed.', views: mk({}) };
          for (let i = 0; i < nums.length; i++) {
            const x = nums[i];
            const need = target - x;
            const hasNeed = seen.has(need);
            yield { line: 3, msg: `i = ${i}, x = ${x}. The partner must be <b>${target} − ${x} = ${need}</b>.`, vars: { i, x, need }, views: mk({ [i]: 'current' }, { i }) };
            if (hasNeed) {
              const j = seen.get(need);
              const kv = { kind: 'kv', label: 'seen map', keyLabel: 'value', valueLabel: 'index', data: kvPairs(seen), states: { [need]: 'found' } };
              yield { line: 4, msg: `${need} is in <code>seen</code> at index ${j}. Answer: indices <b>(${j}, ${i})</b>, since ${nums[j]} + ${x} = ${target}.`, vars: { i, x, need, answer: `(${j}, ${i})` }, views: [{ kind: 'array', label: 'nums', items, states: { [j]: 'found', [i]: 'found' } }, kv] };
              return;
            }
            yield { line: 4, msg: `${need} has not been seen yet, so no pair ends here.`, vars: { i, x, need }, views: mk({ [i]: 'compare' }, { i }) };
            seen.set(x, i);
            yield { line: 5, msg: `Remember ${x} → ${i}.`, vars: { i, x, need }, views: [{ kind: 'array', label: 'nums', items, states: { [i]: 'visited' }, pointers: { i } }, { kind: 'kv', label: 'seen map', keyLabel: 'value', valueLabel: 'index', data: kvPairs(seen), states: { [x]: 'special' } }] };
          }
          yield { line: 6, msg: `Scanned everything: no two numbers sum to ${target}. Return none.`, views: mk({}) };
        },
      },
      {
        title: 'Subarray Sum = K (prefix map)',
        legend: { current: 'number just added', visited: 'already processed', found: 'matching subarray or prefix', special: 'prefix just recorded', done: 'finished' },
        inputs: [
          { name: 'nums', label: 'Numbers (negatives allowed)', type: 'numbers', default: '1, 2, 3, -3, 3' },
          { name: 'k', label: 'k', type: 'number', default: '3' },
        ],
        presets: [
          { label: 'Several matches', values: { nums: '1, 2, 3, -3, 3', k: '3' } },
          { label: 'Zeros everywhere (k=0)', values: { nums: '1, -1, 0', k: '0' } },
          { label: 'All positive', values: { nums: '1, 1, 1', k: '2' } },
        ],
        random: () => ({ nums: Array.from({ length: util.randInt(6, 9) }, () => util.randInt(-3, 5)).join(', '), k: String(util.randInt(1, 6)) }),
        pseudocode: [
          'freq ← {0: 1};  prefix ← 0;  count ← 0',
          'for each x in A:',
          '  prefix ← prefix + x',
          '  count ← count + freq[prefix − k]    // look up first',
          '  freq[prefix] ← freq[prefix] + 1      // then record',
          'return count',
        ],
        run: function* ({ nums, k }) {
          if (nums.length < 1 || nums.length > 14) throw new Error('Enter 1 to 14 numbers.');
          const freq = new Map([[0, 1]]);
          const starts = new Map([[0, [0]]]); // prefix -> list of start indices (index after which subarray begins)
          let prefix = 0, count = 0;
          const kvv = (states) => ({ kind: 'kv', label: 'freq of prefix sums', keyLabel: 'prefix', valueLabel: 'times seen', data: kvPairs(freq), states: states || {} });
          yield { line: 1, msg: 'Start with <code>freq = {0: 1}</code>: an empty prefix has sum 0. This counts subarrays starting at index 0.', vars: { prefix, count }, views: [{ kind: 'array', label: `nums (k = ${k})`, items: nums }, kvv()] };
          for (let i = 0; i < nums.length; i++) {
            const x = nums[i];
            prefix += x;
            const want = prefix - k;
            const hit = freq.get(want) || 0;
            const ranges = [];
            if (hit) for (const st of starts.get(want)) ranges.push({ from: st, to: i, state: 'found' });
            count += hit;
            yield { line: [3, 4], msg: `Add ${x}: running total = <b>${prefix}</b>. We need an earlier total of ${prefix} − ${k} = <b>${want}</b>. ${hit ? `Seen ${hit} time(s), so <b>+${hit}</b> (count = ${count}). Highlighted: ${ranges.map((r) => `[${r.from}..${r.to}]`).join(', ')}.` : `Never seen: +0.`}`, vars: { i, x, prefix, want, count }, views: [{ kind: 'array', label: `nums (k = ${k})`, items: nums, states: { [i]: 'current' }, ranges }, kvv(hit ? { [want]: 'found' } : {})] };
            freq.set(prefix, (freq.get(prefix) || 0) + 1);
            if (!starts.has(prefix)) starts.set(prefix, []);
            starts.get(prefix).push(i + 1);
            yield { line: 5, msg: `Remember this total: freq[${prefix}] = ${freq.get(prefix)}.`, vars: { i, prefix, count }, views: [{ kind: 'array', label: `nums (k = ${k})`, items: nums, states: { [i]: 'visited' } }, kvv({ [prefix]: 'special' })] };
          }
          yield { line: 6, msg: `Finished: <b>${count}</b> subarray(s) have sum ${k}.`, vars: { count }, views: [{ kind: 'array', label: `nums (k = ${k})`, items: nums, states: Object.fromEntries(nums.map((_, i) => [i, 'done'])) }, kvv()] };
        },
      },
      {
        title: 'Longest Consecutive Sequence (set)',
        legend: { current: 'start of a run', path: 'run being extended', visited: 'run already counted', dim: 'skipped: not a start', found: 'the longest run' },
        inputs: [{ name: 'nums', label: 'Numbers', type: 'numbers', default: '100, 4, 200, 1, 3, 2' }],
        presets: [
          { label: 'Classic', values: { nums: '100, 4, 200, 1, 3, 2' } },
          { label: 'Two runs', values: { nums: '9, 1, 4, 7, 3, 8, 2, 5, 10' } },
          { label: 'Duplicates', values: { nums: '0, 3, 7, 2, 5, 8, 4, 6, 0, 1' } },
        ],
        random: () => ({ nums: util.randArray(util.randInt(7, 11), 1, 15).join(', ') }),
        pseudocode: [
          'S ← set(A);  best ← 0',
          'for each x in S:',
          '  if x − 1 in S: continue          // not the start of a run',
          '  y ← x',
          '  while y + 1 in S: y ← y + 1',
          '  best ← max(best, y − x + 1)',
          'return best',
        ],
        run: function* ({ nums }) {
          if (nums.length < 1 || nums.length > 14) throw new Error('Enter 1 to 14 numbers.');
          const u = [...new Set(nums)];
          const S = new Set(u);
          const idx = new Map(u.map((v, i) => [v, i]));
          let best = 0, bestRange = null;
          const mk = (states, ranges) => [{ kind: 'array', label: 'set S (duplicates removed)', items: u, states: states || {}, ranges: ranges || [] }];
          yield { line: 1, msg: `Put everything in a hash set: ${u.length} distinct value(s). Membership tests are now O(1).`, vars: { best }, views: mk() };
          const done = {};
          for (const x of u) {
            if (S.has(x - 1)) {
              yield { line: 3, msg: `x = ${x}: ${x - 1} is in S, so ${x} is in the middle of a run. Skip it: its run is counted from the start.`, vars: { x, best }, views: mk({ ...done, [idx.get(x)]: 'dim' }) };
              continue;
            }
            yield { line: 3, msg: `x = ${x}: ${x - 1} is NOT in S, so ${x} <b>starts a run</b>.`, vars: { x, best }, views: mk({ ...done, [idx.get(x)]: 'current' }) };
            let y = x;
            const run = { [idx.get(x)]: 'path' };
            while (S.has(y + 1)) {
              y++;
              run[idx.get(y)] = 'path';
              yield { line: 5, msg: `${y} is in S: extend the run to [${x}..${y}] (length ${y - x + 1}).`, vars: { x, y, best }, views: mk({ ...done, ...run }) };
            }
            const len = y - x + 1;
            if (len > best) { best = len; bestRange = [x, y]; }
            Object.keys(run).forEach((i) => { done[i] = 'visited'; });
            yield { line: 6, msg: `${y + 1} is not in S: the run ${x}..${y} has length ${len}. best = <b>${best}</b>.`, vars: { x, y, len, best }, views: mk({ ...done }) };
          }
          const fin = {};
          if (bestRange) for (let v = bestRange[0]; v <= bestRange[1]; v++) fin[idx.get(v)] = 'found';
          yield { line: 7, msg: `Answer: longest consecutive run has length <b>${best}</b> (${bestRange[0]}..${bestRange[1]}). Each number is visited a few times, so O(n) overall.`, vars: { best }, views: mk(fin) };
        },
      },
    ],

    quiz: [
      { q: 'Two Sum on [3, 2, 4] with target 6, scanning left to right with a value→index map. Which indices are returned?', options: ['(0, 1)', '(0, 2)', '(1, 2)', 'None'], answer: 2, explain: 'At i=0 (3) the need is 3, not yet stored; store 3→0. At i=1 (2) need 4: absent; store 2→1. At i=2 (4) need 2 is stored at index 1, so the answer is (1, 2). The check-before-insert order prevents pairing 3 with itself.' },
      { q: 'Count subarrays of [1, 2, 3] with sum 3 using the prefix-sum map.', options: ['2', '1', '3', '0'], answer: 0, explain: 'Prefixes are 1, 3, 6 with freq {0:1}. At 3, freq[0] = 1 ([1,2]). At 6, freq[3] = 1 ([3]). Total 2.' },
      { q: 'Why does the prefix-sum solution start with freq = {0: 1}?', options: ['To avoid division by zero', 'Because k is always 0', 'To make the map non-empty for the hash function', 'So subarrays that begin at index 0 are counted'], answer: 3, explain: 'A subarray A[0..r] has sum P[r+1] − 0. The "0" is the empty prefix before the array starts and must be available for lookup.' },
      { q: 'Why does a sliding window not work for "subarray sum equals k" with arbitrary integers?', options: ['Windows need O(n²) time', 'Negative numbers break the monotonic property: extending a window can lower the sum', 'Hash maps are required by the problem statement', 'It only works for sorted arrays'], answer: 1, explain: 'Two pointers rely on "adding an element increases the sum, removing decreases it". With negatives neither holds, so you cannot decide which pointer to move.' },
      { q: 'Longest consecutive sequence of [100, 4, 200, 1, 3, 2] has length', options: ['3', '5', '4', '6'], answer: 2, explain: 'The run 1, 2, 3, 4 has length 4. 100 and 200 are isolated runs of length 1.' },
      { q: 'In Longest Consecutive Sequence we only start counting from x when x − 1 is NOT in the set. Why?', options: ['It makes the answer correct for negative numbers', 'It sorts the input', 'It detects duplicates', 'It stops each run from being recounted from every element, keeping total work O(n)'], answer: 3, explain: 'Without this check each element of a run of length L would start its own walk, giving O(L²). With it, each run is walked exactly once.' },
      { q: 'Which key is a good signature for grouping anagrams?', options: ['The word\'s letters sorted (or a 26-letter count)', 'The first letter of the word', 'The length of the word', 'The sum of the character codes'], answer: 0, explain: 'Sorted letters are identical for all anagrams and different otherwise. Length and first letter merge non-anagrams; the code sum can collide (for example "ad" and "bc" share 197 when a = 97, d = 100, b = 98, c = 99).' },
      { q: 'What does hashing improve about Two Sum, and what does it cost?', options: ['O(n) to O(log n) time, for no extra space', 'O(n²) to O(n) time, for O(n) extra space', 'O(n log n) to O(n) time, and it also keeps O(1) space', 'It makes the array sorted'], answer: 1, explain: 'Brute force checks all pairs in O(n²). The map gives O(n) expected time but stores up to n entries.' },
    ],

    problems: [
      { title: 'Two Sum', url: 'https://leetcode.com/problems/two-sum/', difficulty: 'Easy', note: 'Complement map: value → index, look up before inserting.' },
      { title: 'Ransom Note', url: 'https://leetcode.com/problems/ransom-note/', difficulty: 'Easy', note: 'Frequency count of the magazine; decrement per ransom letter.' },
      { title: 'Group Anagrams', url: 'https://leetcode.com/problems/group-anagrams/', difficulty: 'Medium', note: 'Key = sorted letters or tuple of 26 counts.' },
      { title: 'Top K Frequent Elements', url: 'https://leetcode.com/problems/top-k-frequent-elements/', difficulty: 'Medium', note: 'Count with a map, then bucket-sort by frequency or use a heap.' },
      { title: 'Subarray Sum Equals K', url: 'https://leetcode.com/problems/subarray-sum-equals-k/', difficulty: 'Medium', note: 'Prefix sums with a frequency map, freq[0] = 1.' },
      { title: 'Longest Consecutive Sequence', url: 'https://leetcode.com/problems/longest-consecutive-sequence/', difficulty: 'Medium', note: 'Set; only count upward from numbers whose predecessor is missing.' },
      { title: 'Longest Substring Without Repeating Characters', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', difficulty: 'Medium', note: 'Map char → last index with a sliding window.' },
      { title: '4Sum II', url: 'https://leetcode.com/problems/4sum-ii/', difficulty: 'Medium', note: 'Count all a+b sums in a map, look up −(c+d).' },
    ],
  });
})();
