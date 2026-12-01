// Unit: arrays-a  (arrays-basics, two-pointers, sliding-window, prefix-sums)
(function () {
  const { util } = DSA;
  // ===================================================================
  // arrays-basics
  // ===================================================================
  DSA.topic({
    id: 'arrays-basics',
    title: 'Arrays & Dynamic Arrays',
    level: 'beginner',
    minutes: 45,
    summary: 'A contiguous block of memory gives O(1) random access; insertion and deletion in the middle cost O(n); dynamic arrays grow by doubling for O(1) amortised appends.',
    tags: ['array', 'dynamic array', 'amortised analysis', 'data structure', 'fundamentals'],
    prereqs: ['big-o'],

    glance: {
      idea: 'An array is a row of same-sized boxes in memory, so <b>A[i] is instant</b> (O(1)). The price: inserting or deleting in the middle shifts everything after it.',
      analogy: 'a row of numbered lockers: you walk straight to locker 7, but adding a new locker in the middle means moving every locker after it.',
      steps: [
        '<b>Read/write A[i]</b>: jump straight to slot i. Cost O(1).',
        '<b>Append</b>: put the item in the next free slot. If full, make a buffer twice as big and copy everything over.',
        '<b>Insert at i</b>: shift items i..end one slot right (from the back), then write. Cost O(n).',
        '<b>Delete at i</b>: shift items after i one slot left, then shrink the size. Cost O(n).',
        '<b>Search</b> an unsorted array: check slots one by one. Cost O(n).',
      ],
      when: [
        'You need fast access by position (the 5th item, the last item).',
        'Data is read far more often than it is inserted into the middle.',
        'A problem says "in place" or "O(1) extra space": think array tricks (write index, swap, reverse).',
        'Many appends, few middle edits: dynamic array (list, vector, ArrayList).',
      ],
      gotchas: [
        'Index out of range: valid indexes are <code>0..n-1</code>, never <code>n</code>.',
        'Insert shifts <b>right-to-left</b>, delete shifts <b>left-to-right</b>. The wrong order overwrites data.',
        'One append can cost O(n) (a resize), but the <b>average</b> is O(1) because capacity doubles.',
        'Deleting inside a loop over the same array skips items. Use a write index instead.',
      ],
    },
    story: [
      { title: 'What is an array?', html: `<p class="big">A row of boxes, side by side in memory.</p><div class="eg">index:  0   1   2   3
value: [7] [3] [9] [4]</div><p>Every box is the same size and has a number called its <dfn title="its position, counting from 0">index</dfn>. The first box is index <b>0</b>, not 1.</p>` },
      { title: 'Why reading is instant', html: `<p>The computer knows where box 0 is. Box <i>i</i> sits exactly <i>i</i> boxes later, so it jumps straight there.</p><div class="eg">address = start + i × box size
A[3]  →  start + 3 boxes</div><p>No searching, no matter how big the array is. That is <b>O(1)</b>, "constant time".</p>` },
      { title: 'Inserting in the middle is slow', html: `<p>Boxes cannot be squeezed in. To insert 8 at index 1, everything after it must slide right first:</p><div class="eg">[7 3 9 4 _]   shift 4, 9, 3 right
[7 _ 3 9 4]   write 8
[7 8 3 9 4]</div><p>Start from the <b>back</b>, or you overwrite items. Deleting is the mirror image: slide left. Both cost <b>O(n)</b>.</p>` },
      { title: 'What if it is full?', html: `<p>A plain array has a fixed <dfn title="how many boxes were reserved">capacity</dfn>. A <b>dynamic array</b> (Python list, Java ArrayList) fixes that:</p><div class="eg">full at 4 → get 8 new boxes
copy the 4 items over, then append</div><p>Doubling the capacity is the trick: copying is rare, so appends are fast <i>on average</i>.</p>` },
      { title: 'Why doubling is cheap', html: `<p>Copies happen at sizes 1, 2, 4, 8, ... Their total is less than 2 × n.</p><div class="eg">16 appends → copies: 1+2+4+8 = 15
about 1 extra copy per append</div><p>Spread out, each append costs about O(1). This is called <dfn title="average cost per operation over a long run">amortised</dfn> O(1).</p>` },
      { title: 'Remember it', html: `<p class="big">Fast to read by index. Slow to insert or delete in the middle. Append is cheap on average.</p><p>Open the playground, press an operation and watch the slots shift.</p>` },
    ],

    lesson: [
      {
        h: 'What an array really is',
        html: `<p>An <b>array</b> is a row of equally sized boxes sitting <b>next to each other in memory</b>. Because the boxes are adjacent and the same size, the computer never has to search for element <code>i</code>: it computes the address directly.</p>
        <div class="callout"><code>address(A[i]) = base + i × elementSize</code> &mdash; one multiplication and one addition, no matter whether <code>i</code> is 0 or 10 million. That is why indexing is <b>O(1)</b>.</div>
        <p>Contiguity has a second benefit that does not show up in Big-O: <b>cache locality</b>. When the CPU reads <code>A[5]</code> it pulls in a whole cache line, so <code>A[6]</code>, <code>A[7]</code> are already close by. Scanning an array is much faster in practice than chasing pointers through a linked list, even though both are O(n).</p>
        <p>The price of contiguity: the block has a <b>fixed size</b> when it is created, and the elements are packed with no gaps. Anything that changes the <i>number</i> or <i>order</i> of elements in the middle must physically move other elements.</p>
        <table><tr><th>Operation</th><th>Cost</th><th>Why</th></tr>
        <tr><td>Read / write <code>A[i]</code></td><td>O(1)</td><td>address arithmetic</td></tr>
        <tr><td>Append at the end</td><td>O(1) amortised</td><td>free slot at the end (sometimes a resize)</td></tr>
        <tr><td>Insert at index <code>i</code></td><td>O(n - i)</td><td>shift everything after <code>i</code> one step right</td></tr>
        <tr><td>Delete at index <code>i</code></td><td>O(n - i)</td><td>shift everything after <code>i</code> one step left</td></tr>
        <tr><td>Search unsorted</td><td>O(n)</td><td>must look at each element</td></tr>
        <tr><td>Search sorted</td><td>O(log n)</td><td>binary search (later chapter)</td></tr></table>`,
      },
      {
        h: 'Worked example: insert and delete are shifts',
        html: `<p>Start with <code>[10, 20, 30, 40]</code> in an array of capacity 6 (size 4). Insert <code>25</code> at index 2.</p>
        <table><tr><th>Step</th><th>Action</th><th>Memory (size 4 &rarr; 5)</th></tr>
        <tr><td>0</td><td>start</td><td><code>[10, 20, 30, 40, _, _]</code></td></tr>
        <tr><td>1</td><td>copy A[3] to A[4]</td><td><code>[10, 20, 30, 40, 40, _]</code></td></tr>
        <tr><td>2</td><td>copy A[2] to A[3]</td><td><code>[10, 20, 30, 30, 40, _]</code></td></tr>
        <tr><td>3</td><td>write 25 into A[2]</td><td><code>[10, 20, <b>25</b>, 30, 40, _]</code></td></tr></table>
        <p>Notice the direction: to open a gap we shift <b>from the right end towards the insertion point</b>. If we shifted left to right we would overwrite <code>A[3]</code> before copying it and lose data. Deletion is the mirror image: shift <b>left to right</b>, starting at the element after the hole, so each element is read before it is overwritten.</p>
        <p>Delete index 1 from <code>[10, 20, 25, 30, 40]</code>: copy A[2] to A[1], A[3] to A[2], A[4] to A[3], then decrease size. Result <code>[10, 25, 30, 40]</code>. The stale value left in slot 4 is simply ignored because size says it is outside the array.</p>
        <p>Cost in the worst case (insert or delete at index 0) is <code>n</code> moves; at the end it is 0 moves. On average, for a uniformly random position, it is about <code>n/2</code> moves &mdash; still O(n).</p>`,
      },
      {
        h: 'Dynamic arrays and amortised O(1) append',
        html: `<p>Plain arrays have a fixed capacity. Python <code>list</code>, Java <code>ArrayList</code> and C++ <code>vector</code> hide that behind a <b>dynamic array</b>. It stores three things: a pointer to a buffer, a <b>size</b> (how many slots are used) and a <b>capacity</b> (how many slots exist). Appending when <code>size &lt; capacity</code> is a single write.</p>
        <p>When <code>size == capacity</code> the array allocates a bigger buffer, <b>copies</b> all elements across (O(n)) and frees the old one. The crucial design decision is <i>how much bigger</i>.</p>
        <ul><li><b>Grow by a constant (+10):</b> after n appends there have been n/10 resizes, each copying up to n items, so the total is about n&sup2;/20. Appends cost O(n) <i>on average</i>. Bad.</li>
        <li><b>Grow by a factor (&times;2):</b> resizes happen at sizes 1, 2, 4, 8, ... The copies total <code>1 + 2 + 4 + ... + n/2 &lt; n</code>. Add the n plain writes and the whole sequence costs less than <code>3n</code>, so the cost <b>per append is O(1) amortised</b>.</li></ul>
        <p><b>Amortised</b> does not mean "on average over random inputs"; it is a worst-case guarantee over any sequence of operations: expensive appends are rare and pay for themselves because they are preceded by many cheap ones. Think of every append depositing 3 coins: 1 pays for the write, 2 are saved to pay for a later copy. The visualizer's second tab counts these copies for you.</p>
        <div class="callout warn">A single append can still cost O(n). In real-time systems or when you can predict the final size, reserve capacity up front (<code>vector.reserve(n)</code>, <code>new ArrayList&lt;&gt;(n)</code>) to avoid surprise resizes. Shrinking (halving when size drops to a quarter) works the same way in reverse.</div>`,
      },
      {
        h: 'Correctness, edge cases and common bugs',
        html: `<p>Invariants worth remembering: <b>0 &le; size &le; capacity</b>, and only slots <code>0..size-1</code> are meaningful. Every operation must preserve both.</p>
        <ul><li><b>Index bounds.</b> Valid read/delete indices are <code>0..size-1</code>. Valid <i>insert</i> positions are <code>0..size</code> (inserting at <code>size</code> is just an append). Off-by-one on that upper bound is the classic bug.</li>
        <li><b>Out-of-range access.</b> Python and Java throw an exception. C and C++ <code>operator[]</code> is <b>undefined behaviour</b> (silent memory corruption); use <code>.at(i)</code> while debugging.</li>
        <li><b>Shift direction.</b> Insert shifts right-to-left, delete shifts left-to-right. Language helpers (<code>list.insert</code>, <code>System.arraycopy</code>, <code>memmove</code>) get this right for you.</li>
        <li><b>Empty array.</b> Handle <code>n = 0</code> before touching <code>A[0]</code> or <code>A[n-1]</code>.</li>
        <li><b>Removing while iterating.</b> Deleting elements inside a <code>for</code> loop shifts the rest and skips elements. Build a new list, iterate backwards, or use two pointers (next topics).</li>
        <li><b>Integer overflow.</b> In Java/C++ sums of ints can overflow; use <code>long</code> for totals.</li>
        <li><b>Copy vs reference.</b> <code>B = A</code> in Python/Java copies the <i>reference</i>, not the data. Use <code>A[:]</code>, <code>.clone()</code> or a copy constructor.</li></ul>`,
      },
      {
        h: 'Variants, alternatives and interview signals',
        html: `<p><b>Related structures.</b> A <b>linked list</b> gives O(1) insert/delete <i>once you hold a pointer to the spot</i> but O(n) indexing and poor cache behaviour. A <b>deque</b> supports O(1) at both ends. A <b>hash table</b> trades order for O(1) expected lookup by key. A <b>2D array</b> (matrix) is an array of arrays or one flat array indexed <code>r*cols + c</code>. A <b>sorted array</b> makes search O(log n) but keeps insertion O(n).</p>
        <p><b>Handy in-place tricks</b> built only from index arithmetic: reverse (swap <code>i</code> and <code>n-1-i</code>), rotate by k (reverse three times), swap-with-last then pop for an O(1) unordered delete.</p>
        <p><b>How to recognise array problems.</b> The input is a list of numbers or characters, you are asked about subarrays, pairs, counts or reordering, and the constraints are around 10<sup>5</sup> elements (so you need O(n) or O(n log n), not O(n&sup2;)). From here the toolbox is: <b>two pointers</b> for sorted data or in-place rewriting, <b>sliding window</b> for contiguous ranges, <b>prefix sums</b> for range queries, a <b>hash map</b> for "have I seen the complement", and <b>sorting</b> to expose structure.</p>
        <p>Rule of thumb for the language you use: Python <code>list.append/pop()</code> are O(1), but <code>pop(0)</code> and <code>insert(0, x)</code> are O(n). Slicing <code>A[i:j]</code> <i>copies</i> (O(j-i)), which is a hidden cost inside loops.</p>`,
      },
    ],
    takeaways: [
      'Indexing is O(1) because <code>address = base + i × size</code>; search in an unsorted array is O(n).',
      'Insert/delete in the middle shift <code>n - i</code> elements: O(n). Insert shifts right-to-left, delete shifts left-to-right.',
      'Dynamic arrays double their capacity when full, giving <b>O(1) amortised</b> append (total copies &lt; 2n). Growing by a constant is O(n) per append.',
      'Valid insert positions are <code>0..size</code>; valid read/delete indices are <code>0..size-1</code>.',
      'Watch hidden O(n) costs: <code>list.pop(0)</code>, <code>insert(0, x)</code>, slicing, deleting inside a loop.',
    ],

    pseudocode: [
      'append(x):',
      '  if size == capacity: grow()          // new array of 2·capacity, copy size items',
      '  A[size] ← x;  size ← size + 1',
      'insert(i, x):                           // 0 ≤ i ≤ size',
      '  if size == capacity: grow()',
      '  for k ← size down to i+1: A[k] ← A[k-1]     // shift right',
      '  A[i] ← x;  size ← size + 1',
      'delete(i):                              // 0 ≤ i < size',
      '  for k ← i to size-2: A[k] ← A[k+1]          // shift left',
      '  size ← size - 1',
      'search(x):',
      '  for k ← 0 to size-1: if A[k] == x return k',
      '  return -1',
    ],

    code: {
      python: `
class DynArray:
    """Minimal dynamic array (what list / ArrayList / vector do internally)."""
    def __init__(self):
        self.cap = 1
        self.size = 0
        self.data = [None] * self.cap

    def _grow(self):
        new = [None] * (self.cap * 2)      # allocate double
        for i in range(self.size):         # O(n) copy
            new[i] = self.data[i]
        self.data, self.cap = new, self.cap * 2

    def append(self, x):
        if self.size == self.cap:
            self._grow()
        self.data[self.size] = x
        self.size += 1

    def insert(self, i, x):
        if not 0 <= i <= self.size:
            raise IndexError("insert position out of range")
        if self.size == self.cap:
            self._grow()
        for k in range(self.size, i, -1):  # shift right, from the end
            self.data[k] = self.data[k - 1]
        self.data[i] = x
        self.size += 1

    def delete(self, i):
        if not 0 <= i < self.size:
            raise IndexError("index out of range")
        x = self.data[i]
        for k in range(i, self.size - 1):  # shift left
            self.data[k] = self.data[k + 1]
        self.size -= 1
        self.data[self.size] = None        # let the slot go
        return x

    def search(self, x):
        for k in range(self.size):
            if self.data[k] == x:
                return k
        return -1

    def to_list(self):
        return self.data[:self.size]

a = DynArray()
for v in [10, 20, 30, 40]:
    a.append(v)
a.insert(2, 25)
assert a.to_list() == [10, 20, 25, 30, 40]
assert a.delete(1) == 20 and a.to_list() == [10, 25, 30, 40]
assert a.search(30) == 2 and a.search(99) == -1
assert a.cap == 8   # 4 appends fit in capacity 4; the insert (size 5) doubled it
print(a.to_list(), "size", a.size, "capacity", a.cap)
`,
      java: `
import java.util.Arrays;

class DynArray {
    private int[] data = new int[1];
    private int size = 0;

    private void grow() {
        data = Arrays.copyOf(data, data.length * 2);   // allocate double + copy O(n)
    }

    void append(int x) {
        if (size == data.length) grow();
        data[size++] = x;
    }

    void insert(int i, int x) {
        if (i < 0 || i > size) throw new IndexOutOfBoundsException();
        if (size == data.length) grow();
        for (int k = size; k > i; k--) data[k] = data[k - 1];   // shift right
        data[i] = x;
        size++;
    }

    int delete(int i) {
        if (i < 0 || i >= size) throw new IndexOutOfBoundsException();
        int x = data[i];
        for (int k = i; k < size - 1; k++) data[k] = data[k + 1]; // shift left
        size--;
        return x;
    }

    int search(int x) {
        for (int k = 0; k < size; k++) if (data[k] == x) return k;
        return -1;
    }

    public static void main(String[] args) {
        DynArray a = new DynArray();
        for (int v : new int[]{10, 20, 30, 40}) a.append(v);
        a.insert(2, 25);
        a.delete(1);
        System.out.println(a.search(30));   // 2
    }
}
`,
      cpp: `
#include <iostream>
#include <stdexcept>
using namespace std;

class DynArray {
    int* data = new int[1];
    int cap = 1, sz = 0;

    void grow() {
        int* bigger = new int[cap * 2];            // allocate double
        for (int i = 0; i < sz; i++) bigger[i] = data[i];   // O(n) copy
        delete[] data;
        data = bigger;
        cap *= 2;
    }

public:
    ~DynArray() { delete[] data; }

    void append(int x) {
        if (sz == cap) grow();
        data[sz++] = x;
    }

    void insert(int i, int x) {
        if (i < 0 || i > sz) throw out_of_range("insert position");
        if (sz == cap) grow();
        for (int k = sz; k > i; k--) data[k] = data[k - 1];  // shift right
        data[i] = x;
        sz++;
    }

    int erase(int i) {
        if (i < 0 || i >= sz) throw out_of_range("index");
        int x = data[i];
        for (int k = i; k < sz - 1; k++) data[k] = data[k + 1]; // shift left
        sz--;
        return x;
    }

    int search(int x) const {
        for (int k = 0; k < sz; k++) if (data[k] == x) return k;
        return -1;
    }
};

int main() {
    DynArray a;
    for (int v : {10, 20, 30, 40}) a.append(v);
    a.insert(2, 25);
    a.erase(1);
    cout << a.search(30) << endl;   // 2
}
`,
    },

    complexity: [
      { label: 'Access A[i]', time: 'O(1)', space: 'O(1)', note: 'address arithmetic' },
      { label: 'Append', time: 'O(1) amortised', space: 'O(1)', note: 'worst single append is O(n) when it triggers a resize' },
      { label: 'Insert / delete at index i', time: 'O(n - i)', space: 'O(1)', note: 'O(n) worst case at the front' },
      { label: 'Search (unsorted)', time: 'O(n)', space: 'O(1)' },
      { label: 'Resize (grow)', time: 'O(n)', space: 'O(n)', note: 'new buffer of 2x capacity; old buffer freed' },
    ],
    complexityNote: '<p>Space: a dynamic array keeps between <code>n</code> and <code>2n</code> slots allocated (capacity ≤ 2·size after growth), so memory is O(n). Amortised append: total copy work over n appends is <code>1 + 2 + 4 + … &lt; 2n</code>.</p>',

    viz: [
      {
        title: 'Array Playground',
        legend: { found: 'slot just written or found', current: 'insert position', swap: 'item being shifted', compare: 'neighbour / item checked', error: 'item being removed', dim: 'unused spare slot' },
        mode: 'ds',
        inputs: [{ name: 'init', label: 'Initial items (max 12)', type: 'numbers', default: '10, 20, 30, 40' }],
        init: ({ init }) => {
          const a = init.slice(0, 12);
          let cap = 4;
          while (cap < a.length) cap *= 2;
          return { a, cap, next: 90 };
        },
        render: (s) => ({ msg: `Array has size ${s.a.length} and capacity ${s.cap}. Pick an operation.`, views: [mkArr(s)] }),
        ops: [
          {
            label: 'Append', arg: { type: 'number', default: '55', label: 'value' },
            run: function* (s, x) {
              const n = s.a.length;
              if (n >= 16) { yield { line: 1, msg: 'Playground limit: 16 items.', views: [mkArr(s)] }; return; }
              yield { line: 1, msg: `append(${x}): size = ${n}, capacity = ${s.cap}.`, vars: { size: n, capacity: s.cap, x }, views: [mkArr(s)] };
              if (n === s.cap) yield* growFrames(s, 2);
              s.a.push(x);
              yield { line: 3, msg: `Wrote ${x} into A[${n}] and set size = ${n + 1}. O(1) when no resize was needed.`, vars: { size: n + 1, capacity: s.cap }, views: [mkArr(s, { [n]: 'found' })] };
            },
          },
          {
            label: 'Insert at index', arg: { type: 'number', default: '1', label: 'index' },
            run: function* (s, arg) {
              const n = s.a.length;
              if (n >= 16) { yield { line: 4, msg: 'Playground limit: 16 items.', views: [mkArr(s)] }; return; }
              const idx = Math.max(0, Math.min(n, Math.trunc(arg)));
              const x = s.next++;
              yield { line: 4, msg: `insert(${idx}, ${x})${idx !== Math.trunc(arg) ? ' (index clamped into 0..size)' : ''}: ${n - idx} element(s) must shift right.`, vars: { i: idx, x, size: n, capacity: s.cap }, views: [mkArr(s, { [idx]: 'current' })] };
              if (n === s.cap) yield* growFrames(s, 5);
              s.a.push(null);
              for (let k = n; k > idx; k--) {
                s.a[k] = s.a[k - 1];
                yield { line: 6, msg: `Slide ${s.a[k]} one slot right, starting from the back so nothing is lost.`, vars: { k, i: idx }, views: [mkArr(s, { [k]: 'swap', [k - 1]: 'compare' })] };
              }
              s.a[idx] = x;
              yield { line: 7, msg: `The gap is free: write ${x} into A[${idx}]. Size is now ${n + 1}. Cost: ${n - idx} shift(s).`, vars: { size: n + 1, capacity: s.cap }, views: [mkArr(s, { [idx]: 'found' })] };
            },
          },
          {
            label: 'Delete at index', arg: { type: 'number', default: '1', label: 'index' },
            run: function* (s, arg) {
              const n = s.a.length;
              const idx = Math.trunc(arg);
              if (idx < 0 || idx >= n) { yield { line: 8, msg: `delete(${idx}): index must be in 0..${n - 1}. <b>Out of range</b>${n ? '' : ' (array is empty)'}; nothing changes.`, views: [mkArr(s)] }; return; }
              const removed = s.a[idx];
              yield { line: 8, msg: `delete(${idx}): remove ${removed}; ${n - 1 - idx} element(s) must shift left.`, vars: { i: idx, size: n }, views: [mkArr(s, { [idx]: 'error' })] };
              for (let k = idx; k < n - 1; k++) {
                s.a[k] = s.a[k + 1];
                yield { line: 9, msg: `Slide ${s.a[k]} one slot left to close the gap.`, vars: { k }, views: [mkArr(s, { [k]: 'swap', [k + 1]: 'compare' })] };
              }
              s.a.pop();
              yield { line: 10, msg: `size decreases to ${n - 1}; the last slot is now unused (the stale copy there is ignored).`, vars: { size: n - 1, capacity: s.cap }, views: [mkArr(s)] };
            },
          },
          {
            label: 'Search value', arg: { type: 'number', default: '30', label: 'value' },
            run: function* (s, x) {
              const n = s.a.length;
              for (let k = 0; k < n; k++) {
                if (s.a[k] === x) {
                  yield { line: 12, msg: `A[${k}] = ${x}: found at index ${k} after ${k + 1} comparison(s).`, vars: { k, returned: k }, views: [mkArr(s, { [k]: 'found' })] };
                  return;
                }
                yield { line: 12, msg: `A[${k}] = ${s.a[k]} is not ${x}; keep scanning.`, vars: { k }, views: [mkArr(s, { [k]: 'compare' })] };
              }
              yield { line: 13, msg: `${x} is not in the array after ${n} comparison(s): return -1. An unsorted search is O(n).`, vars: { returned: -1 }, views: [mkArr(s)] };
            },
          },
          {
            label: 'Read A[i]', arg: { type: 'number', default: '2', label: 'index' },
            pseudocode: ['read(i):                               // 0 ≤ i < size', '  return A[i]                           // address = base + i × elementSize'],
            run: function* (s, arg) {
              const n = s.a.length;
              const i = Math.trunc(arg);
              if (i < 0 || i >= n) { yield { line: 1, msg: `Index ${i} is outside 0..${n - 1}: Python/Java raise an error; C++ reads garbage.`, views: [mkArr(s)] }; return; }
              yield { line: 2, msg: `A[${i}] = ${s.a[i]}. The computer jumps straight to slot ${i}. No scanning, so O(1).`, vars: { i, returned: s.a[i] }, views: [mkArr(s, { [i]: 'found' }, { i })] };
            },
          },
        ],
      },
      {
        title: 'Amortised Append (doubling)',
        legend: { found: 'newest item', compare: 'old item about to be copied', swap: 'item copied to new buffer', dim: 'unused spare slot' },
        inputs: [{ name: 'n', label: 'Number of appends (1-30)', type: 'number', default: '10' }],
        presets: [{ label: '5 appends', values: { n: '5' } }, { label: '17 appends', values: { n: '17' } }, { label: '30 appends', values: { n: '30' } }],
        random: () => ({ n: String(util.randInt(6, 26)) }),
        pseudocode: [
          'cap ← 1;  size ← 0;  copies ← 0',
          'for x ← 1 to n                          // append x',
          '  if size == cap: cap ← 2·cap;  copies ← copies + size   // allocate + copy',
          '  A[size] ← x;  size ← size + 1',
          'return copies                           // always < 2n',
        ],
        run: function* ({ n }) {
          if (!Number.isInteger(n) || n < 1 || n > 30) throw new Error('Use a whole number from 1 to 30.');
          let cap = 1, size = 0, copies = 0, resizes = 0;
          const items = () => Array.from({ length: cap }, (_, i) => (i < size ? i + 1 : null));
          const dimFrom = () => { const st = {}; for (let i = size; i < cap; i++) st[i] = 'dim'; return st; };
          const stats = () => ({ kind: 'kv', label: 'Counters', data: { size, capacity: cap, resizes, 'total copies': copies, 'copies per append': size ? (copies / size).toFixed(2) : '0' } });
          yield { line: 1, msg: 'Start with capacity 1 and size 0.', vars: { cap, size, copies }, views: [{ kind: 'array', label: 'Buffer', items: items(), states: dimFrom() }, stats()] };
          for (let x = 1; x <= n; x++) {
            if (size === cap) {
              const st = {}; for (let i = 0; i < size; i++) st[i] = 'compare';
              yield { line: 3, msg: `Adding ${x}: buffer full (${cap} of ${cap}). Make room for ${cap * 2} and copy ${size} item(s).`, vars: { x, cap, size, copies }, views: [{ kind: 'array', label: 'Buffer (full)', items: items(), states: st }, stats()] };
              copies += size; cap *= 2; resizes++;
              const st2 = {}; for (let i = 0; i < size; i++) st2[i] = 'swap';
              for (let i = size; i < cap; i++) st2[i] = 'dim';
              yield { line: 3, msg: `Copied ${size} element(s) into the new buffer (capacity ${cap}). Total copies so far: ${copies}.`, vars: { x, cap, size, copies }, views: [{ kind: 'array', label: 'New buffer', items: items(), states: st2 }, stats()] };
            }
            size++;
            yield { line: 4, msg: `Wrote ${x} into A[${size - 1}]. Size = ${size}, capacity = ${cap}.`, vars: { x, cap, size, copies }, views: [{ kind: 'array', label: 'Buffer', items: items(), states: Object.assign(dimFrom(), { [size - 1]: 'found' }) }, stats()] };
          }
          yield { line: 5, msg: `Done: ${n} appends, ${resizes} resize(s), ${copies} copies in total (under 2n = ${2 * n}). About ${(copies / n).toFixed(2)} extra copies per append, so O(1) on average.`, vars: { copies, 'copies/n': +(copies / n).toFixed(2) }, views: [{ kind: 'array', label: 'Buffer', items: items(), states: dimFrom() }, stats()] };
        },
      },
    ],

    quiz: [
      { q: 'Why is reading <code>A[i]</code> O(1) for an array, no matter how large it is?', options: ['The CPU scans from the start but is very fast', 'The address is computed as base + i × elementSize in one step', 'Arrays store elements sorted so it can binary search', 'Because the array is stored in a hash table'], answer: 1, explain: 'Elements are contiguous and equally sized, so the address is a simple arithmetic formula. No scanning is involved.' },
      { q: 'What is the worst-case time to insert a value at index 0 of an array holding n elements (capacity available)?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, explain: 'Every one of the n existing elements must shift one slot right to open index 0.' },
      { q: 'Array <code>[10, 20, 30, 40]</code>. After <code>delete(1)</code>, what is <code>A[1]</code>?', options: ['20', '10', '40', '30'], answer: 3, explain: 'Deleting index 1 shifts 30 and 40 left: the array becomes [10, 30, 40], so A[1] = 30.' },
      { q: 'A dynamic array starts with capacity 1 and doubles when full. After appending 9 elements one by one, how many resizes happened?', options: ['3', '4', '5', '9'], answer: 1, explain: 'Capacity goes 1→2 (append #2), 2→4 (#3), 4→8 (#5), 8→16 (#9): 4 resizes. Copies were 1+2+4+8 = 15.' },
      { q: 'A dynamic array grows by a <i>constant</i> +10 slots whenever it is full. What is the amortised cost of an append?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(1) but with a bigger constant'], answer: 2, explain: 'About n/10 resizes each copying O(n) elements gives O(n²) total for n appends, so O(n) per append. Geometric growth (×2) is what makes it O(1) amortised.' },
      { q: 'Which statement about valid positions is correct for an array of current size n?', options: ['insert accepts 0..n-1, delete accepts 0..n-1', 'insert accepts 0..n, delete accepts 0..n-1', 'insert accepts 0..n, delete accepts 0..n', 'insert accepts 1..n, delete accepts 1..n'], answer: 1, explain: 'Inserting at index n is just an append, so it is valid. Deleting needs an existing element, so only 0..n-1.' },
      { q: 'In Python, which call on a list of n items is O(n) rather than O(1)?', options: ['<code>lst.append(x)</code>', '<code>lst[i]</code>', '<code>lst.pop()</code>', '<code>lst.pop(0)</code>'], answer: 3, explain: 'pop(0) removes the first element and shifts all the others left. append, indexing and pop() at the end are O(1) (amortised for append).' },
      { q: 'When inserting at index i into an array, in which order must elements be shifted?', options: ['From the end towards i (right to left)', 'From i towards the end (left to right)', 'Any order works', 'Only element i needs to move'], answer: 0, explain: 'Moving the last element first frees its slot; shifting left-to-right would overwrite A[i+1] before it was copied and lose data.' },
    ],

    problems: [
      { title: 'Remove Element', url: 'https://leetcode.com/problems/remove-element/', difficulty: 'Easy', note: 'Avoid shifting n times: overwrite with a write index.' },
      { title: 'Concatenation of Array', url: 'https://leetcode.com/problems/concatenation-of-array/', difficulty: 'Easy', note: 'Warm-up on indexing: ans[i] and ans[i+n].' },
      { title: 'Move Zeroes', url: 'https://leetcode.com/problems/move-zeroes/', difficulty: 'Easy', note: 'In place, keep order of non-zeros, minimise writes.' },
      { title: 'Rotate Array', url: 'https://leetcode.com/problems/rotate-array/', difficulty: 'Medium', note: 'Reverse whole array, then each part. O(1) space.' },
      { title: 'Product of Array Except Self', url: 'https://leetcode.com/problems/product-of-array-except-self/', difficulty: 'Medium', note: 'No division: left products then right products.' },
      { title: 'First Missing Positive', url: 'https://leetcode.com/problems/first-missing-positive/', difficulty: 'Hard', note: 'Use the array itself as a hash: put value v at index v-1.' },
    ],
  });

  function mkArr(s, st, ptr) {
    const items = s.a.concat(Array(Math.max(0, s.cap - s.a.length)).fill(null));
    const states = {};
    for (let i = s.a.length; i < s.cap; i++) states[i] = 'dim';
    Object.assign(states, st || {});
    return { kind: 'array', label: `Array: size ${s.a.length}, capacity ${s.cap}`, items, states, pointers: ptr };
  }
  function* growFrames(s, line) {
    const n = s.a.length, nc = s.cap * 2;
    const st = {}; for (let i = 0; i < n; i++) st[i] = 'compare';
    const dim = {}; for (let i = 0; i < nc; i++) dim[i] = 'dim';
    yield { line, msg: `Array is full (${s.cap} of ${s.cap}). Build a bigger one (${nc} slots) and copy ${n} item(s). This append is slow.`, vars: { size: n, capacity: s.cap }, views: [mkArr(s, st), { kind: 'array', label: `New buffer (capacity ${nc})`, items: Array(nc).fill(null), states: dim }] };
    s.cap = nc;
    const done = {}; for (let i = 0; i < n; i++) done[i] = 'swap';
    yield { line, msg: `Copied ${n} item(s). Capacity is now ${nc}, so the next ${nc - n} appends are cheap.`, vars: { size: n, capacity: nc }, views: [mkArr(s, done)] };
  }

  // ===================================================================
  // two-pointers
  // ===================================================================
  DSA.topic({
    id: 'two-pointers',
    title: 'Two Pointers',
    level: 'beginner',
    minutes: 50,
    summary: 'Use two indices that move through the data under a clear rule so that a nested O(n²) scan collapses into one O(n) pass.',
    tags: ['two pointers', 'array', 'sorted array', 'in-place', 'pattern'],
    prereqs: ['arrays-basics'],

    glance: {
      idea: 'Use <b>two index markers</b> instead of a nested loop. Either walk them toward each other from both ends, or let a fast one scan while a slow one writes. O(n) instead of O(n²).',
      analogy: 'two people searching a bookshelf from opposite ends, each stepping inward until they meet.',
      steps: [
        '<b>Opposite ends</b>: put <code>l</code> at the start and <code>r</code> at the end (the data is usually sorted).',
        'Pair sum: if <code>A[l]+A[r]</code> is too small, <code>l++</code>; too big, <code>r--</code>. Container: move the pointer at the <b>shorter</b> wall.',
        'Stop when <code>l</code> meets <code>r</code>. Each step throws away one index for good, so total work is O(n).',
        '<b>Slow/fast</b>: <code>fast</code> scans every item; <code>slow</code> tracks the kept part (<code>A[0..slow]</code> in dedupe).',
        'Dedupe (sorted): if <code>A[fast] != A[slow]</code>, do <code>slow++</code>, then <code>A[slow] = A[fast]</code>. Answer length is <code>slow+1</code>.',
      ],
      when: [
        'Sorted array and "find a pair with sum X" (or closest to X).',
        'Palindrome check, reverse, or "compare both ends".',
        'Remove duplicates / zeros <b>in place</b> with O(1) extra memory.',
        'Maximise something that depends on the distance between two positions (container with most water).',
      ],
      gotchas: [
        'Opposite-end pair sum needs <b>sorted</b> input. Unsorted: use a hash set or sort first.',
        'Loop on <code>l &lt; r</code>, not <code>&lt;=</code>, or an item pairs with itself.',
        'Move only the pointer that can help (the shorter wall, the too-small side).',
        'In 3Sum, skip duplicate values or you report the same triple twice.',
      ],
    },
    story: [
      { title: 'The slow way', html: `<p class="big">Find two numbers that add up to 10.</p><div class="eg">[1 3 4 6 9]   target 10</div><p>Checking every pair is a loop inside a loop: about n² checks. For 1,000 numbers that is roughly 500,000 checks. Too slow, and wasteful.</p>` },
      { title: 'Two markers', html: `<p>The array is <b>sorted</b>. Put one marker (<dfn title="a variable that holds an index">pointer</dfn>) at each end:</p><div class="eg">[1 3 4 6 9]
 l           r      1 + 9 = 10  ✓ found</div><p>Smallest is on the left, biggest on the right. That gives us a way to steer.</p>` },
      { title: 'How to steer', html: `<p>Say the target is 7 instead.</p><div class="eg">1 + 9 = 10  too big   → r moves left
1 + 6 =  7  match!</div><p>Too big? 9 is too big even with the smallest partner (1), so drop 9. Too small? Drop the left value the same way. One pointer moves every step.</p>` },
      { title: 'Why it is fast', html: `<p>Every step discards one number for good, and the markers only move toward each other.</p><div class="eg">n numbers → at most n steps
1,000 numbers ≈ 1,000 steps, not 500,000</div><p>That is <b>O(n)</b> time (steps grow in line with n) and <b>O(1)</b> extra memory (no new array).</p>` },
      { title: 'Second style: slow and fast', html: `<p>Both markers go the same way. <b>fast</b> reads every item; <b>slow</b> marks where to write the next keeper.</p><div class="eg">[1 1 2 2 3]  remove duplicates
slow=0; fast sees 1 (same) skip
fast sees 2 (new) → slow=1, write 2</div><p>The front of the array becomes the cleaned result.</p>` },
      { title: 'Spot it, then play', html: `<p class="big">Sorted + pair, both ends, or clean up in place → two pointers.</p><p>Press <b>Play</b> on each tab and watch the markers move, and which value gets discarded.</p>` },
    ],

    lesson: [
      {
        h: 'The idea: two fingers instead of two loops',
        html: `<p>Many array problems ask about <b>pairs</b>: "find two numbers that add to a target", "which two lines hold the most water". The brute force tries every pair with two nested loops, O(n²). The two-pointer technique keeps <b>two indices</b> and moves them according to a rule that lets us <b>discard many pairs at once without checking them</b>. Each pointer only ever moves forward (or inward), so the total number of moves is at most <code>n</code>: O(n).</p>
        <p>There are three common shapes:</p>
        <ul><li><b>Opposite ends</b> (<code>l = 0</code>, <code>r = n-1</code>, move towards each other). Needs structure such as a <i>sorted</i> array or a monotone quantity. Used for pair sums, palindromes, container with most water, reversing in place.</li>
        <li><b>Same direction, slow and fast</b> (<code>slow</code> writes, <code>fast</code> reads). Used for in-place filtering: remove duplicates, remove an element, move zeroes, partitioning. Also the "tortoise and hare" on linked lists.</li>
        <li><b>Two arrays</b>, one pointer each, for merging sorted arrays, intersecting sorted lists, or checking whether one string is a subsequence of another.</li></ul>`,
      },
      {
        h: 'Worked example: pair sum in a sorted array',
        html: `<p>Given sorted <code>A = [1, 3, 4, 6, 8, 11, 15]</code> and target <code>14</code>. Put <code>l</code> on 1 and <code>r</code> on 15.</p>
        <table><tr><th>l</th><th>r</th><th>A[l]+A[r]</th><th>Decision</th></tr>
        <tr><td>0 (1)</td><td>6 (15)</td><td>16</td><td>too big &rarr; 15 can pair with nothing &ge; 1, so <code>r--</code></td></tr>
        <tr><td>0 (1)</td><td>5 (11)</td><td>12</td><td>too small &rarr; 1 cannot reach 14 with anything &le; 11, so <code>l++</code></td></tr>
        <tr><td>1 (3)</td><td>5 (11)</td><td>14</td><td>found!</td></tr></table>
        <p>We examined 3 pairs out of the 21 possible. <b>Why is it safe to discard?</b> If <code>A[l] + A[r] &gt; target</code>, then for every index <code>m</code> with <code>l &le; m &lt; r</code> we have <code>A[m] + A[r] &ge; A[l] + A[r] &gt; target</code> (sorted order). So <code>A[r]</code> cannot be part of any answer with any remaining partner, and we may drop it. The symmetric argument applies when the sum is too small and we drop <code>A[l]</code>.</p>`,
      },
      {
        h: 'Why it is correct: the invariant',
        html: `<p>For opposite-end pointers the invariant is: <b>if a valid pair exists, both of its indices lie inside <code>[l, r]</code></b>. At the start it is trivially true. Each step removes an endpoint that provably cannot belong to <i>any</i> valid pair with an element still inside the window, so the invariant survives. The loop ends when <code>l == r</code> (window has no pair), and by the invariant no pair existed.</p>
        <p>For slow/fast pointers the invariant is about the prefix: <b><code>A[0..slow]</code> is the correct answer for the part of the input already processed by <code>fast</code></b>. In "remove duplicates from a sorted array", <code>A[0..slow]</code> holds each distinct value seen so far exactly once, in order. When <code>A[fast] != A[slow]</code> we have found a new distinct value, so we extend the prefix by one.</p>
        <p>Complexity argument: <code>l</code> only increases and <code>r</code> only decreases, and each iteration moves at least one, so there are at most <code>n-1</code> iterations. Space is O(1).</p>
        <div class="callout">Sorting first costs O(n log n) but often makes two pointers possible: 3Sum, 4Sum, "closest pair sum" and "count pairs with sum &lt; k" all start with <code>sort</code>. If you must return the <i>original</i> indices, sort pairs <code>(value, index)</code> or use a hash map instead.</div>`,
      },
      {
        h: 'Variants and templates',
        html: `<p><b>Container with most water.</b> Area = <code>min(H[l], H[r]) &times; (r - l)</code>. Moving the <i>taller</i> pointer inward can only shrink width while the height is still capped by the shorter side, so it can never help; always move the <b>shorter</b> side. This is the same "discard what cannot improve" argument.</p>
        <p><b>3Sum.</b> Sort, fix <code>i</code>, then run a pair-sum two-pointer on <code>(i+1, n-1)</code> for target <code>-A[i]</code>. Skip duplicates of <code>i</code>, <code>l</code> and <code>r</code> to avoid repeated triples. O(n²) total.</p>
        <p><b>Valid palindrome.</b> <code>l</code> and <code>r</code> move inward skipping non-alphanumerics; mismatch means false.</p>
        <p><b>Merge two sorted arrays.</b> Pointers <code>i, j</code> pick the smaller head each time. Merge sort and "intersection of two sorted arrays" are this template.</p>
        <p><b>Partitioning (Dutch flag / Sort Colors).</b> Three pointers (<code>lo, mid, hi</code>) maintain regions of 0s, 1s, unknown and 2s in one pass.</p>
        <p><b>Fast and slow on linked lists.</b> Fast moves two steps, slow one: detects cycles and finds the middle (later chapter).</p>`,
      },
      {
        h: 'Edge cases, bugs and how to spot it',
        html: `<ul><li><b>Loop condition.</b> Use <code>l &lt; r</code> (not <code>&lt;=</code>) for pair problems, otherwise an element pairs with itself. For palindromes <code>l &lt; r</code> is also right: the middle character needs no comparison.</li>
        <li><b>Empty or single-element input</b>: the loop body never runs; return the natural default.</li>
        <li><b>Unsorted input</b>: the discard argument is invalid. Sort first or use a hash map.</li>
        <li><b>Duplicates</b>: when collecting all pairs, move both pointers after a hit and skip equal values.</li>
        <li><b>Return value of in-place filters</b>: the answer is the <i>length</i> <code>slow + 1</code>, and contents beyond it are unspecified.</li>
        <li><b>Overflow</b>: sums of two ints near 2<sup>31</sup> overflow in Java/C++; widen to <code>long</code>.</li></ul>
        <p><b>Interview signals:</b> "sorted array" + "pair/triplet", "in place", "O(1) extra space", "remove/move/partition", "palindrome", "merge", "maximise something that depends on two ends". If you wrote a double loop and the data is sorted or the quantity is monotone in each pointer, ask yourself: <i>which pointer can I safely discard, and why?</i></p>`,
      },
    ],
    takeaways: [
      'Two pointers turns O(n²) pair scans into O(n) by discarding candidates that provably cannot work.',
      'Opposite ends needs sorted/monotone structure; slow/fast is for in-place filtering and partitioning.',
      'State the invariant: "a valid answer, if it exists, lies in [l, r]" (or "A[0..slow] is correct so far").',
      'Use <code>l &lt; r</code> for pair problems; move the pointer whose element cannot improve the answer.',
      'Unsorted data: sort first (O(n log n)) or switch to a hash map.',
    ],

    pseudocode: [
      'procedure twoSumSorted(A, target)',
      '  l ← 0;  r ← n - 1',
      '  while l < r',
      '    s ← A[l] + A[r]',
      '    if s == target then return (l, r)',
      '    else if s < target then l ← l + 1      // need bigger: A[l] is too small for any partner',
      '    else r ← r - 1                           // need smaller: A[r] is too big for any partner',
      '  return none',
    ],

    code: {
      python: `
def two_sum_sorted(a, target):
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == target:
            return (l, r)
        if s < target:
            l += 1          # a[l] is too small to reach target with anything left
        else:
            r -= 1          # a[r] is too big to reach target with anything left
    return None

def remove_duplicates(a):
    """In place on a sorted list; returns the new length."""
    if not a:
        return 0
    slow = 0
    for fast in range(1, len(a)):
        if a[fast] != a[slow]:
            slow += 1
            a[slow] = a[fast]
    return slow + 1

def max_area(h):
    l, r, best = 0, len(h) - 1, 0
    while l < r:
        best = max(best, min(h[l], h[r]) * (r - l))
        if h[l] < h[r]:
            l += 1
        else:
            r -= 1
    return best

assert two_sum_sorted([1, 3, 4, 6, 8, 11, 15], 14) == (1, 5)
assert two_sum_sorted([1, 2, 3], 100) is None
b = [1, 1, 2, 2, 2, 3]
k = remove_duplicates(b)
assert b[:k] == [1, 2, 3]
assert max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]) == 49
print("ok")
`,
      java: `
import java.util.*;

class TwoPointers {
    static int[] twoSumSorted(int[] a, int target) {
        int l = 0, r = a.length - 1;
        while (l < r) {
            long s = (long) a[l] + a[r];          // avoid int overflow
            if (s == target) return new int[]{l, r};
            if (s < target) l++;                    // a[l] too small
            else r--;                               // a[r] too big
        }
        return null;
    }

    static int removeDuplicates(int[] a) {          // sorted input, in place
        if (a.length == 0) return 0;
        int slow = 0;
        for (int fast = 1; fast < a.length; fast++) {
            if (a[fast] != a[slow]) a[++slow] = a[fast];
        }
        return slow + 1;
    }

    static int maxArea(int[] h) {
        int l = 0, r = h.length - 1, best = 0;
        while (l < r) {
            best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
            if (h[l] < h[r]) l++; else r--;
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSumSorted(new int[]{1, 3, 4, 6, 8, 11, 15}, 14))); // [1, 5]
        System.out.println(maxArea(new int[]{1, 8, 6, 2, 5, 4, 8, 3, 7}));                        // 49
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

pair<int,int> twoSumSorted(const vector<int>& a, int target) {
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        long long s = (long long)a[l] + a[r];
        if (s == target) return {l, r};
        if (s < target) l++;     // a[l] too small
        else r--;                // a[r] too big
    }
    return {-1, -1};
}

int removeDuplicates(vector<int>& a) {   // sorted input, in place
    if (a.empty()) return 0;
    int slow = 0;
    for (int fast = 1; fast < (int)a.size(); fast++)
        if (a[fast] != a[slow]) a[++slow] = a[fast];
    return slow + 1;
}

int maxArea(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1, best = 0;
    while (l < r) {
        best = max(best, min(h[l], h[r]) * (r - l));
        if (h[l] < h[r]) l++; else r--;
    }
    return best;
}

int main() {
    auto p = twoSumSorted({1, 3, 4, 6, 8, 11, 15}, 14);
    cout << p.first << " " << p.second << endl;                      // 1 5
    cout << maxArea({1, 8, 6, 2, 5, 4, 8, 3, 7}) << endl;            // 49
}
`,
    },

    complexity: [
      { label: 'Pair sum (opposite ends)', time: 'O(n)', space: 'O(1)', note: 'each iteration moves a pointer; at most n-1 iterations' },
      { label: 'Slow/fast in-place filter', time: 'O(n)', space: 'O(1)', note: 'fast scans once; slow only writes' },
      { label: 'With sorting first', time: 'O(n log n)', space: 'O(1)–O(n)', note: 'sorting dominates; space depends on the sort' },
      { label: '3Sum', time: 'O(n²)', space: 'O(1)', note: 'sort + one two-pointer pass per fixed element' },
    ],
    complexityNote: '<p>Brute force over all pairs is O(n²). The pointers together traverse the array at most once (<code>r - l</code> shrinks by 1 every iteration), hence O(n). No auxiliary structure is used.</p>',

    viz: [
      {
        title: 'Pair Sum (sorted)',
        legend: { current: 'pointer position', compare: 'pair being added', found: 'the answer pair', error: 'value being discarded', dim: 'already discarded' },
        inputs: [
          { name: 'arr', label: 'Numbers (will be sorted)', type: 'numbers', default: '1, 3, 4, 6, 8, 11, 15' },
          { name: 'target', label: 'Target sum', type: 'number', default: '14' },
        ],
        presets: [
          { label: 'No pair', values: { arr: '1, 2, 4, 9', target: '8' } },
          { label: 'With negatives', values: { arr: '-7, -3, 0, 2, 5, 9, 12', target: '2' } },
          { label: 'Pair at the ends', values: { arr: '2, 5, 7, 10, 20', target: '22' } },
        ],
        random: () => {
          const a = util.randArray(util.randInt(6, 10), 1, 30).sort((x, y) => x - y);
          const i = util.randInt(0, a.length - 2), j = util.randInt(i + 1, a.length - 1);
          const t = Math.random() < 0.7 ? a[i] + a[j] : util.randInt(5, 55);
          return { arr: a.join(', '), target: String(t) };
        },
        run: function* ({ arr, target }) {
          if (arr.length < 2 || arr.length > 16) throw new Error('Use 2 to 16 numbers.');
          const a = arr.slice().sort((x, y) => x - y);
          const n = a.length;
          const dead = {};
          const view = (st, ptr) => [{ kind: 'array', label: 'Sorted array', items: a, states: Object.assign({}, dead, st), pointers: ptr }];
          let l = 0, r = n - 1;
          yield { line: 2, msg: `Sorted: [${a.join(', ')}]. Target ${target}. l starts at the smallest, r at the largest.`, vars: { l, r, target }, views: view({ [l]: 'current', [r]: 'current' }, { l, r }) };
          while (l < r) {
            const s = a[l] + a[r];
            yield { line: 4, msg: `A[${l}] + A[${r}] = ${a[l]} + ${a[r]} = ${s}. Compare with target ${target}.`, vars: { l, r, sum: s, target }, views: view({ [l]: 'compare', [r]: 'compare' }, { l, r }) };
            if (s === target) {
              yield { line: 5, msg: `${s} == ${target}: found the pair (${a[l]}, ${a[r]}) at indices (${l}, ${r}).`, vars: { l, r, sum: s }, views: view({ [l]: 'found', [r]: 'found' }, { l, r }) };
              return;
            }
            if (s < target) {
              yield { line: 6, msg: `${s} is less than ${target}: too small. ${a[l]} can never reach it, so drop it and move l right.`, vars: { l, r, sum: s }, views: view({ [l]: 'error', [r]: 'current' }, { l, r }) };
              dead[l] = 'dim'; l++;
            } else {
              yield { line: 7, msg: `${s} is more than ${target}: too big. ${a[r]} is too large for any partner, so drop it and move r left.`, vars: { l, r, sum: s }, views: view({ [r]: 'error', [l]: 'current' }, { l, r }) };
              dead[r] = 'dim'; r--;
            }
          }
          yield { line: 8, msg: `The pointers met and no pair adds to ${target}. No pair exists.`, vars: { l, r }, views: view({}, { l, r }) };
        },
      },
      {
        title: 'Remove Duplicates (slow/fast)',
        legend: { current: 'fast: item being read', compare: 'two values compared', swap: 'slot just written', done: 'kept (cleaned) prefix', dim: 'duplicate, skipped' },
        inputs: [{ name: 'arr', label: 'Numbers (will be sorted)', type: 'numbers', default: '1, 1, 2, 2, 2, 3, 4, 4, 5' }],
        presets: [
          { label: 'All same', values: { arr: '7, 7, 7, 7' } },
          { label: 'All distinct', values: { arr: '1, 2, 3, 4, 5' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(7, 12), 1, 6).join(', ') }),
        pseudocode: [
          'procedure removeDuplicates(A)',
          '  if A is empty: return 0',
          '  slow ← 0',
          '  for fast ← 1 to n - 1',
          '    if A[fast] != A[slow] then',
          '      slow ← slow + 1',
          '      A[slow] ← A[fast]',
          '  return slow + 1',
        ],
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 16) throw new Error('Use 1 to 16 numbers.');
          const a = arr.slice().sort((x, y) => x - y);
          const n = a.length;
          const keep = (slow, extra) => { const st = {}; for (let i = 0; i <= slow; i++) st[i] = 'done'; return Object.assign(st, extra); };
          const view = (slow, fast, extra) => [{ kind: 'array', label: 'Array (kept prefix in green)', items: a, states: keep(slow, extra), pointers: fast === null ? { slow } : { slow, fast } }];
          let slow = 0;
          yield { line: 3, msg: `Sorted input. A[0..slow] is the de-duplicated prefix; initially just A[0] = ${a[0]}.`, vars: { slow }, views: view(slow, null) };
          for (let fast = 1; fast < n; fast++) {
            yield { line: [4, 5], msg: `fast = ${fast}: compare A[${fast}] = ${a[fast]} with A[slow] = ${a[slow]}.`, vars: { slow, fast }, views: view(slow, fast, { [fast]: 'compare', [slow]: 'compare' }) };
            if (a[fast] !== a[slow]) {
              slow++;
              yield { line: 6, msg: `${a[fast]} is a new value. Advance slow to ${slow}.`, vars: { slow, fast }, views: view(slow, fast, { [fast]: 'current' }) };
              a[slow] = a[fast];
              yield { line: 7, msg: `Copy A[${fast}] = ${a[fast]} into A[${slow}]. The kept prefix grows.`, vars: { slow, fast }, views: view(slow, fast, { [slow]: 'swap', [fast]: 'current' }) };
            } else {
              yield { line: 5, msg: `Equal: ${a[fast]} is a duplicate of the last kept value, skip it. Only fast moves.`, vars: { slow, fast }, views: view(slow, fast, { [fast]: 'dim' }) };
            }
          }
          const st = keep(slow, {}); for (let i = slow + 1; i < n; i++) st[i] = 'dim';
          yield { line: 8, msg: `Answer ${slow + 1}: the cleaned array is [${a.slice(0, slow + 1).join(', ')}]. Ignore the rest.`, vars: { slow, returned: slow + 1 }, views: [{ kind: 'array', label: 'Result', items: a, states: st, pointers: { slow } }] };
        },
      },
      {
        title: 'Container With Most Water',
        legend: { current: 'wall kept', compare: 'two walls measured', error: 'shorter wall, dropped', done: 'best container so far' },
        inputs: [{ name: 'h', label: 'Heights', type: 'numbers', default: '1, 8, 6, 2, 5, 4, 8, 3, 7' }],
        presets: [
          { label: 'Two tall walls', values: { h: '9, 1, 1, 1, 1, 9' } },
          { label: 'Increasing', values: { h: '1, 2, 3, 4, 5, 6' } },
        ],
        random: () => ({ h: util.randArray(util.randInt(6, 10), 1, 12).join(', ') }),
        pseudocode: [
          'procedure maxArea(H)',
          '  l ← 0;  r ← n - 1;  best ← 0',
          '  while l < r',
          '    area ← min(H[l], H[r]) × (r - l)',
          '    best ← max(best, area)',
          '    if H[l] < H[r] then l ← l + 1       // shorter wall limits us: move it',
          '    else r ← r - 1',
          '  return best',
        ],
        run: function* ({ h }) {
          if (h.length < 2 || h.length > 16) throw new Error('Use 2 to 16 heights.');
          if (h.some((x) => x < 0)) throw new Error('Heights must be non-negative.');
          let l = 0, r = h.length - 1, best = 0, bl = 0, br = 0;
          const view = (extra) => {
            const st = {};
            if (best > 0) { st[bl] = 'done'; st[br] = 'done'; }
            return [{ kind: 'array', label: 'Wall heights', items: h, style: 'bars', states: Object.assign(st, extra), pointers: { l, r } }, { kind: 'kv', label: 'Best so far', data: { best, 'at (l, r)': best > 0 ? `(${bl}, ${br})` : '-' } }];
          };
          yield { line: 2, msg: 'Start with the widest container: l at the left end, r at the right end.', vars: { l, r, best }, views: view({ [l]: 'current', [r]: 'current' }) };
          while (l < r) {
            const area = Math.min(h[l], h[r]) * (r - l);
            yield { line: 4, msg: `Area = min(${h[l]}, ${h[r]}) × (${r} - ${l}) = ${Math.min(h[l], h[r])} × ${r - l} = ${area}.`, vars: { l, r, area, best }, views: view({ [l]: 'compare', [r]: 'compare' }) };
            if (area > best) { best = area; bl = l; br = r; }
            yield { line: 5, msg: area === best && bl === l && br === r ? `New best: ${best}.` : `Not better than ${best}.`, vars: { l, r, area, best }, views: view({ [l]: 'compare', [r]: 'compare' }) };
            if (h[l] < h[r]) {
              yield { line: 6, msg: `Left wall ${h[l]} is shorter than ${h[r]}. It limits the water, and moving r only shrinks the width, so drop it: l moves right.`, vars: { l, r, best }, views: view({ [l]: 'error', [r]: 'current' }) };
              l++;
            } else {
              yield { line: 7, msg: `Right wall ${h[r]} is not taller than ${h[l]}. It limits the water, so drop it: r moves left.`, vars: { l, r, best }, views: view({ [r]: 'error', [l]: 'current' }) };
              r--;
            }
          }
          yield { line: 8, msg: `Pointers met. Maximum area = ${best}, using walls ${bl} and ${br}.`, vars: { best }, views: view({}) };
        },
      },
    ],

    quiz: [
      { q: 'Which precondition makes the opposite-ends pair-sum two-pointer algorithm correct?', options: ['The array is sorted', 'The array contains only positive numbers', 'The array has even length', 'The target is the largest element'], answer: 0, explain: 'Sortedness lets us argue that when the sum is too large, A[r] is too large for every remaining partner (and symmetrically for A[l]). Positivity is not required; negatives work.' },
      { q: 'Sorted A = [1, 3, 4, 6, 8, 11, 15], target 14. After the first comparison (1 + 15 = 16), what happens?', options: ['l moves to index 1', 'The algorithm stops', 'Both pointers move', 'r moves to index 5'], answer: 3, explain: '16 is larger than 14, so 15 is too big to pair with anything; r decreases to index 5 (value 11). Next sum 1 + 11 = 12 then moves l.' },
      { q: 'What is the time complexity of the opposite-ends pair-sum scan on a sorted array of n numbers?', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(n²)'], answer: 0, explain: 'Each iteration moves a pointer inward, so r - l shrinks by 1 each time: at most n - 1 iterations.' },
      { q: 'In "remove duplicates from a sorted array" (slow/fast), what does <code>A[0..slow]</code> represent at any time?', options: ['The elements already compared twice', 'The distinct values seen so far, each once, in order', 'The largest slow+1 elements', 'The duplicates found so far'], answer: 1, explain: 'This is the loop invariant: the prefix up to slow is the correct de-duplicated version of everything fast has scanned.' },
      { q: 'In Container With Most Water, which pointer should move after computing an area?', options: ['Always the left pointer', 'Always the right pointer', 'The pointer at the shorter wall', 'The pointer at the taller wall'], answer: 2, explain: 'The area is capped by the shorter wall. Moving the taller pointer only reduces width without raising the cap, so it cannot improve the answer. Moving the shorter one might.' },
      { q: 'Run remove-duplicates on sorted <code>[1, 1, 2, 2, 3]</code>. What does it return?', options: ['2', '4', '5', '3'], answer: 3, explain: 'Distinct values are 1, 2, 3 so slow ends at index 2 and the function returns slow + 1 = 3, leaving the array as [1, 2, 3, 2, 3].' },
      { q: 'Why does the pair-sum loop use <code>while l &lt; r</code> instead of <code>l &lt;= r</code>?', options: ['To save one iteration for speed only', 'Because arrays are 1-indexed', 'With l == r the same element would be paired with itself', 'It makes the array sorted'], answer: 2, explain: 'A pair needs two distinct indices. When l == r only one element remains, and A[l] + A[l] would wrongly reuse it.' },
      { q: 'You must find two numbers summing to a target in an <i>unsorted</i> array, in O(n) expected time. Best approach?', options: ['Two pointers directly on the unsorted array', 'Hash set of seen values, checking target - x', 'Bubble sort then two pointers', 'Nested loops'], answer: 1, explain: 'Two pointers needs sorted data. A hash set gives O(n) time; sorting first is O(n log n) and loses original indices.' },
    ],

    problems: [
      { title: 'Valid Palindrome', url: 'https://leetcode.com/problems/valid-palindrome/', difficulty: 'Easy', note: 'Opposite ends, skip non-alphanumeric characters.' },
      { title: 'Move Zeroes', url: 'https://leetcode.com/problems/move-zeroes/', difficulty: 'Easy', note: 'Slow/fast writer; keep relative order.' },
      { title: 'Remove Duplicates from Sorted Array', url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/', difficulty: 'Easy', note: 'The visualizer\'s second tab.' },
      { title: 'Two Sum II - Input Array Is Sorted', url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/', difficulty: 'Medium', note: 'Exactly the pair-sum template; 1-indexed answer.' },
      { title: 'Container With Most Water', url: 'https://leetcode.com/problems/container-with-most-water/', difficulty: 'Medium', note: 'Move the shorter wall; prove why.' },
      { title: 'Sort Colors', url: 'https://leetcode.com/problems/sort-colors/', difficulty: 'Medium', note: 'Dutch national flag: three pointers, one pass.' },
      { title: '3Sum', url: 'https://leetcode.com/problems/3sum/', difficulty: 'Medium', note: 'Sort, fix one, two-pointer the rest; skip duplicates.' },
      { title: 'Trapping Rain Water', url: 'https://leetcode.com/problems/trapping-rain-water/', difficulty: 'Hard', note: 'Two pointers with running left-max / right-max.' },
    ],
  });

  // ===================================================================
  // sliding-window
  // ===================================================================
  DSA.topic({
    id: 'sliding-window',
    title: 'Sliding Window',
    level: 'intermediate',
    minutes: 55,
    summary: 'Maintain a contiguous window [left, right] and update its aggregate incrementally as the window slides or stretches, turning O(n·k) or O(n²) subarray scans into O(n).',
    tags: ['sliding window', 'subarray', 'substring', 'pattern', 'array'],
    prereqs: ['arrays-basics', 'two-pointers'],

    glance: {
      idea: 'Keep a <b>window</b> (a contiguous slice) and slide it along. Update the answer by adding the item that enters and removing the one that leaves, never recomputing from scratch.',
      analogy: 'a train window sliding along a landscape: new scenery comes in on one side while old scenery leaves on the other.',
      steps: [
        '<b>Fixed size k</b>: sum the first k items. Then for each step add <code>A[i]</code>, subtract <code>A[i-k]</code>, and update the best.',
        '<b>Variable size</b>: grow the window by moving <code>right</code> and update your counts or sum.',
        'While the window is invalid (or, for "shortest", still valid), move <code>left</code> forward and undo its effect.',
        'Record the answer (length, sum) whenever the window is in the state you want.',
        'Each index enters once and leaves once, so the total is O(n).',
      ],
      when: [
        '"Longest / shortest / maximum <b>contiguous</b> subarray or substring" with a condition.',
        'Fixed length k: max sum, average, anagram check.',
        'Condition is monotone: adding items makes the window "more full", removing makes it "less".',
        'Only positive numbers for sum targets. With negatives, use prefix sums + hash map.',
      ],
      gotchas: [
        'Shrink with <code>while</code>, not <code>if</code>: one new item may force several removals.',
        'Do not move <code>left</code> backward; jump it only forward (last-seen index trick).',
        'Shortest: record the length <i>inside</i> the shrink loop, while still valid. Longest: record after the window is fixed.',
        'Window size is <code>right - left + 1</code>. Watch the off-by-one.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Best group of k neighbours in a row.</p><div class="eg">[2 1 5 1 3 2]   k = 3
largest sum of 3 in a row?</div><p>A "window" is a stretch of <b>consecutive</b> items. We want the best window.</p>` },
      { title: 'The wasteful way', html: `<p>Add up each window from scratch:</p><div class="eg">2+1+5 = 8
1+5+1 = 7
5+1+3 = 9 ...</div><p>Most of the work repeats: neighbouring windows share k-1 items. For big arrays that is n × k steps.</p>` },
      { title: 'Slide instead', html: `<p>Moving one step right: one item enters, one leaves.</p><div class="eg">window 2 1 5 = 8
slide: + 1 (in)  − 2 (out)  = 7</div><p>One add and one subtract per step. That is <b>O(n)</b> total, however big k is.</p>` },
      { title: 'Windows that stretch', html: `<p>Sometimes the size is not fixed. Example: the longest stretch of letters with no repeats.</p><div class="eg">"abcab"
right grows: a, ab, abc
next 'a' repeats → move left past old 'a'</div><p>Two markers hold the window's ends. <b>right</b> stretches it; <b>left</b> shrinks it when the rule breaks.</p>` },
      { title: 'Why still fast', html: `<p>Right moves n times, left moves at most n times. Nobody goes backward.</p><div class="eg">n = 1,000 → ≤ 2,000 moves</div><p>It looks like a loop inside a loop, but it is <b>O(n)</b>.</p>` },
      { title: 'Remember it', html: `<p class="big">Expand right, shrink left, update the answer.</p><p>Play the three tabs and watch the highlighted window stretch and slide.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: do not recompute what barely changed',
        html: `<p>Suppose you must report the sum of every run of 3 consecutive numbers. Summing each run from scratch costs <code>k</code> additions per window, O(n·k) overall. But two neighbouring windows share all but two elements: moving from <code>[a, b, c]</code> to <code>[b, c, d]</code> only <b>removes a</b> and <b>adds d</b>. So <code>newSum = oldSum - a + d</code>: O(1) per slide.</p>
        <p>This is the <b>sliding window</b>: keep a contiguous range <code>A[left..right]</code> together with some summary of it (sum, counts, distinct characters, max...) and update the summary as one end moves. Every element is added once and removed at most once, so the whole scan is <b>O(n)</b>.</p>
        <p>Two flavours:</p>
        <ul><li><b>Fixed-size window</b> (length <code>k</code> is given): slide right by one each step. "Max sum of k consecutive elements", "average of every k-subarray", "any anagram of p inside s".</li>
        <li><b>Variable-size window</b> (find the longest or shortest range satisfying a condition): <code>right</code> expands to include new elements; while the window violates (or already satisfies) the condition, <code>left</code> shrinks it. "Longest substring without repeating characters", "smallest subarray with sum &ge; S", "longest substring with at most k distinct characters".</li></ul>`,
      },
      {
        h: 'Worked example 1: fixed window',
        html: `<p><code>A = [2, 1, 5, 1, 3, 2, 9, 7]</code>, <code>k = 3</code>. Initial window sum = 2+1+5 = 8. Now slide:</p>
        <table><tr><th>right</th><th>add</th><th>remove</th><th>sum</th><th>best</th></tr>
        <tr><td>2 (init)</td><td>-</td><td>-</td><td>8</td><td>8</td></tr>
        <tr><td>3</td><td>1</td><td>2</td><td>7</td><td>8</td></tr>
        <tr><td>4</td><td>3</td><td>1</td><td>9</td><td>9</td></tr>
        <tr><td>5</td><td>2</td><td>5</td><td>6</td><td>9</td></tr>
        <tr><td>6</td><td>9</td><td>1</td><td>14</td><td>14</td></tr>
        <tr><td>7</td><td>7</td><td>3</td><td>18</td><td>18</td></tr></table>
        <p>Answer 18 (the window <code>[2, 9, 7]</code>). Total work: <code>k</code> additions to build the first window plus <code>n - k</code> O(1) updates.</p>`,
      },
      {
        h: 'Worked example 2: variable window (shrink while valid)',
        html: `<p>Shortest subarray with sum &ge; 7 in <code>[2, 3, 1, 2, 4, 3]</code> (all positive). Expand <code>right</code>; whenever the sum reaches the target, record the length and shrink from the left <i>as long as the condition still holds</i>.</p>
        <table><tr><th>right</th><th>window</th><th>sum</th><th>action</th></tr>
        <tr><td>0..2</td><td><code>[2,3,1]</code></td><td>6</td><td>&lt; 7, keep expanding</td></tr>
        <tr><td>3</td><td><code>[2,3,1,2]</code></td><td>8</td><td>valid, len 4; drop 2 &rarr; sum 6, stop shrinking</td></tr>
        <tr><td>4</td><td><code>[3,1,2,4]</code></td><td>10</td><td>len 4; drop 3 &rarr; 7 valid, len 3; drop 1 &rarr; 6</td></tr>
        <tr><td>5</td><td><code>[2,4,3]</code></td><td>9</td><td>len 3; drop 2 &rarr; 7 valid, len 2 (<code>[4,3]</code>); drop 4 &rarr; 3</td></tr></table>
        <p>Best length = 2. Even though there is a <code>while</code> inside the <code>for</code>, the code is O(n): <code>left</code> only increases and never exceeds <code>right</code>, so across the whole run the inner body executes at most <code>n</code> times in total.</p>`,
      },
      {
        h: 'Why it works: monotonicity and the templates',
        html: `<p>Shrinking is only correct when the condition is <b>monotone</b> in the window: adding elements can only move you towards "valid" (or only towards "invalid"), never both. With <i>non-negative</i> numbers, a bigger window has a bigger-or-equal sum, so once <code>[left..right]</code> reaches the target we know every extension also does, and the best window ending at <code>right</code> is found by moving <code>left</code> as far as possible. For each <code>right</code> we find the best <code>left</code>, and <code>left</code> never has to move backwards because a window starting earlier than the current left was already considered for a smaller right.</p>
        <div class="callout warn"><b>Negative numbers break this.</b> Adding a negative number can <i>reduce</i> the sum, so the window is not monotone and shrinking can discard the optimum. Use <b>prefix sums + hash map / deque</b> for those cases (next topic and the Kadane topic).</div>
        <p><b>Template &mdash; longest valid window</b> (shrink only while <i>invalid</i>):</p>
        <pre>left = 0
for right in range(n):
    add(A[right])
    while window is invalid:
        remove(A[left]); left += 1
    best = max(best, right - left + 1)</pre>
        <p><b>Template &mdash; shortest valid window</b> (shrink while <i>valid</i>):</p>
        <pre>left = 0
for right in range(n):
    add(A[right])
    while window is valid:
        best = min(best, right - left + 1)
        remove(A[left]); left += 1</pre>
        <p>For "longest substring without repeating characters" we can skip one-by-one shrinking by remembering the last index of each character: on a repeat at <code>right</code> set <code>left = max(left, last[ch] + 1)</code>. The <code>max</code> matters: <code>abba</code> would otherwise move <code>left</code> backwards when the second <code>a</code> arrives.</p>`,
      },
      {
        h: 'Variants, edge cases and interview signals',
        html: `<ul><li><b>At most K distinct</b>: keep a frequency map; shrink while <code>distinct &gt; K</code>. <b>Exactly K</b> = <code>atMost(K) - atMost(K-1)</code>: a very common trick that also solves "subarrays with exactly K odd numbers".</li>
        <li><b>Window maximum</b> (Sliding Window Maximum): the summary is the max, which cannot be "un-added", so keep a <b>monotonic deque</b> of candidate indices (stacks/queues chapter). Still O(n).</li>
        <li><b>Fixed window with counts</b> (permutation in string, find all anagrams): compare a frequency array of 26 letters, updated incrementally. Maintain a <code>matches</code> counter to compare in O(1).</li>
        <li><b>Minimum window substring</b>: shortest-valid template with a "need/have" count map.</li>
        <li><b>Circular arrays</b>: conceptually double the array or use modulo indices.</li></ul>
        <p><b>Edge cases:</b> <code>k &gt; n</code> (no valid fixed window), <code>k = n</code> (one window), empty input, no valid window found (return 0 or -1 as specified, do not return the infinity sentinel), all elements equal, and large sums (use <code>long</code>).</p>
        <p><b>How to spot it:</b> the problem says <i>contiguous</i> subarray or substring, and asks for longest / shortest / max / min / count with a condition that grows or shrinks monotonically as you extend. Constraints around 10<sup>5</sup> with an apparent O(n²) brute force over (i, j) pairs are the tell. Compare with <b>two pointers</b>: sliding window is the special case where both pointers move the same direction and everything between them matters (a window), whereas opposite-end pointers discard candidates.</p>`,
      },
    ],
    takeaways: [
      'A window keeps a summary of <code>A[left..right]</code> and updates it in O(1) when an end moves: add the entering element, subtract the leaving one.',
      'Fixed size k: slide one step per iteration. Variable size: expand right, shrink left while the window is (in)valid.',
      'Total work is O(n) because left and right each only move forward, even with a nested <code>while</code>.',
      'Shrinking needs a monotone condition (e.g. non-negative numbers). With negatives use prefix sums + hash map.',
      '"Exactly K" = atMost(K) - atMost(K-1). Use a monotonic deque when the summary is a window max/min.',
    ],

    pseudocode: [
      'procedure minLenSubarray(A, S)          // A has non-negative numbers',
      '  left ← 0;  sum ← 0;  best ← ∞',
      '  for right ← 0 to n - 1',
      '    sum ← sum + A[right]                 // expand',
      '    while sum ≥ S                        // window valid: try to shrink',
      '      best ← min(best, right - left + 1)',
      '      sum ← sum - A[left];  left ← left + 1',
      '  return best (0 if best = ∞)',
    ],

    code: {
      python: `
def max_sum_window(a, k):
    """Largest sum of k consecutive elements (fixed window)."""
    if not 1 <= k <= len(a):
        raise ValueError("k out of range")
    s = sum(a[:k])
    best = s
    for i in range(k, len(a)):
        s += a[i] - a[i - k]       # add entering, remove leaving
        best = max(best, s)
    return best

def longest_unique(s):
    """Length of the longest substring without repeating characters."""
    last = {}                      # char -> last index seen
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1    # jump past the previous copy
        last[ch] = right
        best = max(best, right - left + 1)
    return best

def min_len_subarray(a, target):
    """Shortest subarray with sum >= target (non-negative numbers). 0 if none."""
    left = total = 0
    best = float("inf")
    for right, x in enumerate(a):
        total += x                 # expand
        while total >= target:     # valid -> shrink while still valid
            best = min(best, right - left + 1)
            total -= a[left]
            left += 1
    return 0 if best == float("inf") else best

assert max_sum_window([2, 1, 5, 1, 3, 2, 9, 7], 3) == 18
assert longest_unique("abcabcbb") == 3 and longest_unique("abba") == 2
assert longest_unique("") == 0
assert min_len_subarray([2, 3, 1, 2, 4, 3], 7) == 2
assert min_len_subarray([1, 1, 1], 10) == 0
print("ok")
`,
      java: `
import java.util.*;

class SlidingWindow {
    static long maxSumWindow(int[] a, int k) {
        long s = 0;
        for (int i = 0; i < k; i++) s += a[i];
        long best = s;
        for (int i = k; i < a.length; i++) {
            s += a[i] - a[i - k];            // add entering, remove leaving
            best = Math.max(best, s);
        }
        return best;
    }

    static int longestUnique(String str) {
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < str.length(); right++) {
            char ch = str.charAt(right);
            if (last.containsKey(ch) && last.get(ch) >= left) left = last.get(ch) + 1;
            last.put(ch, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }

    static int minLenSubarray(int[] a, int target) {
        int left = 0, best = Integer.MAX_VALUE;
        long sum = 0;
        for (int right = 0; right < a.length; right++) {
            sum += a[right];                         // expand
            while (sum >= target) {                  // valid: shrink
                best = Math.min(best, right - left + 1);
                sum -= a[left++];
            }
        }
        return best == Integer.MAX_VALUE ? 0 : best;
    }

    public static void main(String[] args) {
        System.out.println(maxSumWindow(new int[]{2, 1, 5, 1, 3, 2, 9, 7}, 3)); // 18
        System.out.println(longestUnique("abcabcbb"));                           // 3
        System.out.println(minLenSubarray(new int[]{2, 3, 1, 2, 4, 3}, 7));      // 2
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
#include <string>
#include <unordered_map>
#include <algorithm>
#include <climits>
using namespace std;

long long maxSumWindow(const vector<int>& a, int k) {
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    long long best = s;
    for (int i = k; i < (int)a.size(); i++) {
        s += a[i] - a[i - k];              // add entering, remove leaving
        best = max(best, s);
    }
    return best;
}

int longestUnique(const string& str) {
    unordered_map<char, int> last;
    int left = 0, best = 0;
    for (int right = 0; right < (int)str.size(); right++) {
        auto it = last.find(str[right]);
        if (it != last.end() && it->second >= left) left = it->second + 1;
        last[str[right]] = right;
        best = max(best, right - left + 1);
    }
    return best;
}

int minLenSubarray(const vector<int>& a, int target) {
    int left = 0, best = INT_MAX;
    long long sum = 0;
    for (int right = 0; right < (int)a.size(); right++) {
        sum += a[right];                         // expand
        while (sum >= target) {                  // valid: shrink
            best = min(best, right - left + 1);
            sum -= a[left++];
        }
    }
    return best == INT_MAX ? 0 : best;
}

int main() {
    cout << maxSumWindow({2, 1, 5, 1, 3, 2, 9, 7}, 3) << endl;  // 18
    cout << longestUnique("abcabcbb") << endl;                   // 3
    cout << minLenSubarray({2, 3, 1, 2, 4, 3}, 7) << endl;       // 2
}
`,
    },

    complexity: [
      { label: 'Fixed window', time: 'O(n)', space: 'O(1)', note: 'k additions for the first window, then O(1) per slide' },
      { label: 'Variable window', time: 'O(n)', space: 'O(1)', note: 'each element enters once and leaves at most once' },
      { label: 'With frequency map', time: 'O(n)', space: 'O(min(n, Σ))', note: 'Σ = alphabet size; O(1) for 26 letters' },
      { label: 'Brute force (all subarrays)', time: 'O(n²)–O(n³)', space: 'O(1)', note: 'what the window replaces' },
    ],
    complexityNote: '<p>The nested <code>while</code> does <i>not</i> make it quadratic: the amortised argument is that <code>left</code> increases at most <code>n</code> times in total, so the inner body runs at most <code>n</code> times across all outer iterations.</p>',

    viz: [
      {
        title: 'Fixed Window (max sum of k)',
        legend: { current: 'the window', found: 'item entering', error: 'item leaving', done: 'best window so far' },
        inputs: [
          { name: 'arr', label: 'Numbers', type: 'numbers', default: '2, 1, 5, 1, 3, 2, 9, 7' },
          { name: 'k', label: 'Window size k', type: 'number', default: '3' },
        ],
        presets: [
          { label: 'k = 1', values: { arr: '4, 9, 2, 7', k: '1' } },
          { label: 'k = n', values: { arr: '3, 1, 4, 1, 5', k: '5' } },
          { label: 'With negatives', values: { arr: '-2, 4, -1, 3, -5, 6', k: '2' } },
        ],
        random: () => { const n = util.randInt(7, 11); return { arr: util.randArray(n, 1, 20).join(', '), k: String(util.randInt(2, 4)) }; },
        pseudocode: [
          'procedure maxSumWindow(A, k)',
          '  sum ← A[0] + … + A[k-1];  best ← sum',
          '  for i ← k to n - 1',
          '    sum ← sum + A[i] - A[i-k]          // add entering, remove leaving',
          '    best ← max(best, sum)',
          '  return best',
        ],
        run: function* ({ arr, k }) {
          const n = arr.length;
          if (n < 1 || n > 16) throw new Error('Use 1 to 16 numbers.');
          if (!Number.isInteger(k) || k < 1 || k > n) throw new Error('k must be a whole number between 1 and ' + n + '.');
          let sum = 0;
          for (let i = 0; i < k; i++) sum += arr[i];
          let best = sum, bestAt = 0;
          const view = (from, st) => {
            const states = {};
            if (best !== null) for (let i = bestAt; i < bestAt + k; i++) states[i] = 'done';
            return [
              { kind: 'array', label: 'Array', items: arr, states: Object.assign(states, st), ranges: [{ from, to: from + k - 1, state: 'current', label: 'window' }] },
              { kind: 'kv', label: 'Window state', data: { 'window sum': sum, 'best sum': best, 'best window': `[${bestAt}..${bestAt + k - 1}]` } },
            ];
          };
          yield { line: 2, msg: `First window: ${arr.slice(0, k).join(' + ')} = ${sum}. Added up once.`, vars: { k, sum, best }, views: view(0, {}) };
          for (let i = k; i < n; i++) {
            const out = arr[i - k], inn = arr[i];
            yield { line: [3, 4], msg: `Slide right: ${inn} comes in, ${out} goes out. New sum = ${sum} + ${inn} - ${out}.`, vars: { i, sum, entering: inn, leaving: out }, views: view(i - k, { [i]: 'found', [i - k]: 'error' }) };
            sum += inn - out;
            const improved = sum > best;
            if (improved) { best = sum; bestAt = i - k + 1; }
            yield { line: 5, msg: `Window A[${i - k + 1}..${i}] has sum ${sum}. ${improved ? 'New best!' : `Best stays ${best}.`}`, vars: { i, sum, best }, views: view(i - k + 1, {}) };
          }
          yield { line: 6, msg: `Best sum of ${k} in a row = ${best}: [${arr.slice(bestAt, bestAt + k).join(', ')}].`, vars: { best }, views: view(bestAt, {}) };
        },
      },
      {
        title: 'Longest Substring Without Repeats',
        legend: { current: 'the window', compare: 'letter being checked', found: 'letter just added', error: 'repeat found', done: 'longest window so far' },
        inputs: [{ name: 's', label: 'String (1-20 chars)', type: 'string', default: 'abcabcbb' }],
        presets: [
          { label: 'abba (max trap)', values: { s: 'abba' } },
          { label: 'pwwkew', values: { s: 'pwwkew' } },
          { label: 'All same', values: { s: 'aaaaa' } },
          { label: 'All distinct', values: { s: 'abcdef' } },
        ],
        random: () => ({ s: Array.from({ length: util.randInt(8, 14) }, () => 'abcde'[util.randInt(0, 4)]).join('') }),
        pseudocode: [
          'procedure longestUnique(s)',
          '  last ← {};  left ← 0;  best ← 0',
          '  for right ← 0 to n - 1',
          '    ch ← s[right]',
          '    if ch in last and last[ch] ≥ left then',
          '      left ← last[ch] + 1                // jump past the earlier copy',
          '    last[ch] ← right',
          '    best ← max(best, right - left + 1)',
          '  return best',
        ],
        run: function* ({ s }) {
          if (s.length < 1 || s.length > 20) throw new Error('Use 1 to 20 characters.');
          const a = s.split('');
          const n = a.length;
          const last = new Map();
          let left = 0, best = 0, bl = 0;
          const view = (right, st) => {
            const states = {};
            if (best > 0) for (let i = bl; i < bl + best; i++) states[i] = 'done';
            return [
              { kind: 'array', label: 'Characters', items: a, states: Object.assign(states, st), ranges: right >= left ? [{ from: left, to: right, state: 'current', label: 'window' }] : [], pointers: { left, right } },
              { kind: 'kv', label: 'last[ch] (last index seen)', data: [...last.entries()], keyLabel: 'char', valueLabel: 'index' },
            ];
          };
          yield { line: 2, msg: `Start: empty window, best = 0. We scan right through "${DSA.esc(s)}".`, vars: { left, best }, views: [{ kind: 'array', label: 'Characters', items: a }, { kind: 'text', html: 'The map <code>last</code> is empty.' }] };
          for (let right = 0; right < n; right++) {
            const ch = a[right];
            const p = last.get(ch);
            const dup = p !== undefined && p >= left;
            yield { line: [3, 4], msg: `right = ${right}, ch = '${DSA.esc(ch)}'. ${p === undefined ? 'Never seen before.' : dup ? `Last seen at index ${p}, which is inside the window [${left}..${right - 1}]: a repeat!` : `Last seen at index ${p}, but that is left of the window (left = ${left}), so it does not count.`}`, vars: { left, right, ch }, views: view(right, { [right]: dup ? 'error' : 'compare' }) };
            if (dup) {
              left = p + 1;
              yield { line: [5, 6], msg: `Move left to ${p} + 1 = ${left}, so the window no longer contains the old '${DSA.esc(ch)}'.`, vars: { left, right, ch }, views: view(right, { [right]: 'compare' }) };
            }
            last.set(ch, right);
            const len = right - left + 1;
            const improved = len > best;
            if (improved) { best = len; bl = left; }
            yield { line: [7, 8], msg: `last['${DSA.esc(ch)}'] = ${right}. Window [${left}..${right}] = "${DSA.esc(s.slice(left, right + 1))}" has length ${len}. ${improved ? 'New best!' : `Best stays ${best}.`}`, vars: { left, right, len, best }, views: view(right, { [right]: 'found' }) };
          }
          yield { line: 9, msg: `Longest stretch with no repeated letter: ${best} long: "${DSA.esc(s.slice(bl, bl + best))}".`, vars: { best }, views: view(n - 1, {}) };
        },
      },
      {
        title: 'Shortest Subarray with Sum ≥ S',
        legend: { current: 'the window', found: 'item just added', compare: 'left end, about to leave', error: 'item just removed', done: 'shortest window so far' },
        inputs: [
          { name: 'arr', label: 'Non-negative numbers', type: 'numbers', default: '2, 3, 1, 2, 4, 3' },
          { name: 'target', label: 'Target S (≥ 1)', type: 'number', default: '7' },
        ],
        presets: [
          { label: 'No valid window', values: { arr: '1, 1, 1, 1', target: '10' } },
          { label: 'Single element', values: { arr: '1, 2, 12, 3', target: '10' } },
          { label: 'Whole array', values: { arr: '4, 3, 2, 1', target: '10' } },
        ],
        random: () => { const a = util.randArray(util.randInt(7, 11), 1, 9); return { arr: a.join(', '), target: String(util.randInt(8, 20)) }; },
        run: function* ({ arr, target }) {
          const n = arr.length;
          if (n < 1 || n > 16) throw new Error('Use 1 to 16 numbers.');
          if (arr.some((x) => x < 0)) throw new Error('This template needs non-negative numbers (shrinking is only valid when the sum is monotone).');
          if (target < 1) throw new Error('Target must be at least 1.');
          let left = 0, sum = 0, best = Infinity, bl = 0, br = -1;
          const bestTxt = () => (best === Infinity ? 'none yet' : `${best} (A[${bl}..${br}])`);
          const view = (right, st) => {
            const states = {};
            if (best !== Infinity) for (let i = bl; i <= br; i++) states[i] = 'done';
            return [
              { kind: 'array', label: 'Array', items: arr, states: Object.assign(states, st), ranges: right >= left ? [{ from: left, to: right, state: 'current', label: 'window' }] : [], pointers: { left, right: Math.max(right, 0) } },
              { kind: 'kv', label: 'Window', data: { sum, target, 'best length': bestTxt() } },
            ];
          };
          yield { line: 2, msg: `Empty window, sum = 0. Looking for the shortest range with sum ≥ ${target}.`, vars: { left, sum, best: '∞' }, views: view(-1, {}) };
          for (let right = 0; right < n; right++) {
            sum += arr[right];
            yield { line: 4, msg: `Expand: add A[${right}] = ${arr[right]}. Window [${left}..${right}] sum = ${sum}. ${sum >= target ? `${sum} ≥ ${target}: valid.` : `${sum} &lt; ${target}: not enough yet.`}`, vars: { left, right, sum }, views: view(right, { [right]: 'found' }) };
            while (sum >= target) {
              const len = right - left + 1;
              const improved = len < best;
              if (improved) { best = len; bl = left; br = right; }
              yield { line: 6, msg: `Valid window [${left}..${right}], length ${len}. ${improved ? 'New shortest!' : `Not shorter than ${best}.`} Try to shrink.`, vars: { left, right, sum, best }, views: view(right, { [left]: 'compare' }) };
              sum -= arr[left];
              left++;
              yield { line: 7, msg: `Remove A[${left - 1}] = ${arr[left - 1]}, left = ${left}. Sum = ${sum}. ${sum >= target ? 'Still valid, keep shrinking.' : `${sum} &lt; ${target}: stop shrinking, go expand.`}`, vars: { left, right, sum }, views: view(right, { [left - 1]: 'error' }) };
            }
          }
          yield { line: 8, msg: best === Infinity ? `No window reaches ${target}: return 0.` : `Shortest length = ${best}: A[${bl}..${br}] = [${arr.slice(bl, br + 1).join(', ')}].`, vars: { best: best === Infinity ? 0 : best }, views: view(n - 1, {}) };
        },
      },
    ],

    quiz: [
      { q: 'Array <code>[2, 1, 5, 1, 3, 2]</code>, fixed window k = 3. What is the maximum window sum?', options: ['9', '8', '7', '11'], answer: 0, explain: 'Window sums are 8, 7, 9, 6. The best is 9, from [5, 1, 3].' },
      { q: 'For "shortest subarray with sum ≥ S" using shrinking, which input breaks the algorithm?', options: ['All positive numbers', 'An array containing negative numbers', 'A sorted array', 'An array of length 1000'], answer: 1, explain: 'Shrinking relies on monotonicity: more elements means a larger sum. A negative number can reduce the sum, so discarding the left end may lose the best window.' },
      { q: 'A variable-size window solution has a <code>while</code> loop inside a <code>for</code> loop. What is its time complexity?', options: ['O(n)', 'O(n²)', 'O(n log n)', 'O(n·k)'], answer: 0, explain: 'left only moves forward and at most n times in total; each element is added once and removed once, so the whole run is O(n).' },
      { q: 'What does longest-substring-without-repeats return for <code>"abba"</code>?', options: ['3', '4', '2', '1'], answer: 2, explain: 'The longest unique substrings are "ab" and "ba" (length 2). If left were set to last[ch]+1 without the max/≥ left check, the final "a" would pull left backwards and give 3.' },
      { q: 'Which problem is a classic fit for a <i>variable-size</i> sliding window?', options: ['Sort an array', 'Find the k-th smallest in an unsorted array', 'Longest substring with at most K distinct characters', 'Reverse a linked list'], answer: 2, explain: 'It asks for the longest contiguous range satisfying a monotone condition: expand right, shrink left while there are more than K distinct characters.' },
      { q: 'Shortest subarray with sum ≥ 7 in <code>[2, 3, 1, 2, 4, 3]</code>: what is the length?', options: ['1', '3', '4', '2'], answer: 3, explain: '[4, 3] sums to 7 and has length 2. No single element reaches 7.' },
      { q: 'How can you count subarrays with <i>exactly</i> K distinct values using sliding windows?', options: ['One window shrinking while distinct != K', 'atMost(K) - atMost(K-1)', 'atMost(K) + atMost(K-1)', 'Sort first and use two pointers'], answer: 1, explain: 'Subarrays with at most K distinct include those with at most K-1; subtracting leaves exactly K. "Exactly K" alone is not monotone, so one window cannot handle it.' },
      { q: 'You track letter frequencies of a window over lowercase letters in a string of length n. What is the extra space?', options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1) (26 counters)'], answer: 3, explain: 'The frequency array has a fixed size of 26 regardless of n, so it is constant extra space.' },
    ],

    problems: [
      { title: 'Maximum Average Subarray I', url: 'https://leetcode.com/problems/maximum-average-subarray-i/', difficulty: 'Easy', note: 'Pure fixed window of size k.' },
      { title: 'Best Time to Buy and Sell Stock', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', difficulty: 'Easy', note: 'A window whose left jumps to the new minimum.' },
      { title: 'Longest Substring Without Repeating Characters', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', difficulty: 'Medium', note: 'Tab 2 of the visualizer.' },
      { title: 'Minimum Size Subarray Sum', url: 'https://leetcode.com/problems/minimum-size-subarray-sum/', difficulty: 'Medium', note: 'Tab 3 of the visualizer.' },
      { title: 'Longest Repeating Character Replacement', url: 'https://leetcode.com/problems/longest-repeating-character-replacement/', difficulty: 'Medium', note: 'Window valid while (len - maxFreq) &le; k.' },
      { title: 'Permutation in String', url: 'https://leetcode.com/problems/permutation-in-string/', difficulty: 'Medium', note: 'Fixed window with 26-letter frequency comparison.' },
      { title: 'Minimum Window Substring', url: 'https://leetcode.com/problems/minimum-window-substring/', difficulty: 'Hard', note: 'Shortest-valid template with need/have counts.' },
      { title: 'Sliding Window Maximum', url: 'https://leetcode.com/problems/sliding-window-maximum/', difficulty: 'Hard', note: 'Monotonic deque of indices.' },
    ],
  });

  // ===================================================================
  // prefix-sums
  // ===================================================================
  DSA.topic({
    id: 'prefix-sums',
    title: 'Prefix Sums & Difference Arrays',
    level: 'intermediate',
    minutes: 55,
    summary: 'Precompute running totals so any range sum is one subtraction; flip the idea (difference arrays) to apply many range updates in O(1) each.',
    tags: ['prefix sum', 'difference array', 'range query', 'hash map', 'pattern', 'array'],
    prereqs: ['arrays-basics', 'sliding-window'],

    glance: {
      idea: 'Precompute running totals once, so the sum of <b>any range</b> is one subtraction: <code>P[r+1] - P[l]</code>. The mirror trick, a difference array, makes <b>range updates</b> O(1).',
      analogy: 'a bank statement with a running balance: money spent between two dates is balance(end) minus balance(start).',
      steps: [
        'Build <code>P</code> with <code>P[0] = 0</code> and <code>P[i+1] = P[i] + A[i]</code>. One pass, O(n).',
        'Range sum <code>A[l..r]</code> = <code>P[r+1] - P[l]</code>. O(1) per query.',
        'Range add of v on <code>[l, r]</code>: <code>D[l] += v</code> and <code>D[r+1] -= v</code>.',
        'After all updates, running-sum <code>D</code> to get the final array.',
        'Count subarrays with sum k: map <code>{0:1}</code>. For each item, <code>pre += x</code>, <code>count += map[pre-k]</code>, then <code>map[pre]++</code>.',
      ],
      when: [
        'Many range-sum queries on a fixed array.',
        'Many range updates, answers only needed at the end (difference array).',
        '"Count subarrays with sum k / divisible by k" (prefix + hash map).',
        'Equal left and right sums (pivot index), or "product except self".',
      ],
      gotchas: [
        'Use an extra <code>P[0] = 0</code>; without it ranges starting at 0 break.',
        'Query is <code>P[r+1] - P[l]</code>, not <code>P[r] - P[l]</code> (off-by-one).',
        'Difference array needs n+1 slots so <code>r+1</code> is valid.',
        'Seed the map with prefix 0 seen once, or you miss subarrays starting at index 0.',
      ],
    },
    story: [
      { title: 'The problem', html: `<p class="big">Many questions: "what is the sum from index l to r?"</p><div class="eg">A = [3 1 4 1 5]
sum of A[1..3] = ?</div><p>Adding up the range every time costs O(n) per question. With a million questions, that hurts.</p>` },
      { title: 'Keep a running total', html: `<p>Build a second array <b>P</b>, where each entry is the total so far:</p><div class="eg">A = 3  1  4  1  5
P = 0  3  4  8  9  14</div><p>P[0] = 0 means "nothing added yet". P[i] is the sum of the first i items. Built once, in one pass.</p>` },
      { title: 'Range sum = one subtraction', html: `<p>Sum of A[1..3] (that is 1 + 4 + 1):</p><div class="eg">P[4] − P[1] = 9 − 3 = 6 ✓</div><p>P[4] holds everything up to index 3. Subtracting P[1] removes everything before index 1. <b>O(1)</b> per question.</p>` },
      { title: 'Flip it: range updates', html: `<p>Want to add 5 to A[1..3] many times? Record only the edges in a <b>difference array</b> D:</p><div class="eg">D[1] += 5    (raise starts here)
D[4] −= 5    (raise stops here)</div><p>Two writes, however long the range.</p>` },
      { title: 'Rebuild at the end', html: `<p>Take the running sum of D to get the final array.</p><div class="eg">D = 0  5  0  0 −5
sum→ 0  5  5  5  0</div><p>The +5 carries along until the −5 cancels it. Prefix sum and difference are opposites.</p>` },
      { title: 'Count subarrays with sum k', html: `<p class="big">Same trick, plus a tally of totals seen so far.</p><div class="eg">A = [1 2 3]   k = 3
totals: 0 1 3 6</div><p>A range ends here with sum k if some <b>earlier</b> total equals (today's total − k). At 3: earlier 0 exists → [1 2]. At 6: earlier 3 exists → [3]. Answer: 2. Tally the totals in a <dfn title="a lookup table from key to value">hash map</dfn>, starting with 0 seen once.</p>` },
      { title: 'Remember it', html: `<p class="big">Pay O(n) once, then answer every range in O(1).</p><p>Run the three tabs: watch P build, then try the hash-map version that counts subarrays.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: pay once, answer many',
        html: `<p>Imagine you are asked <i>q</i> times for the sum of <code>A[l..r]</code>. Looping each time costs O(n) per query, O(n·q) total: far too slow for n, q = 10<sup>5</sup>. Notice that all those answers are built from the same running totals. Precompute them once and every query becomes <b>one subtraction</b>.</p>
        <p>Define the <b>prefix sum array</b> <code>P</code> of length <code>n + 1</code>:</p>
        <div class="callout"><code>P[0] = 0</code> and <code>P[i+1] = P[i] + A[i]</code>, so <code>P[i]</code> = sum of the <b>first i elements</b> <code>A[0..i-1]</code>.<br>Then <code>sum(A[l..r]) = P[r+1] - P[l]</code> (inclusive indices).</div>
        <p>Why it works (telescoping): <code>P[r+1]</code> contains everything up to index <code>r</code>; <code>P[l]</code> contains everything up to index <code>l-1</code>. Subtracting removes the unwanted prefix, leaving exactly <code>A[l] + ... + A[r]</code>. The extra leading <code>P[0] = 0</code> is what lets a range that starts at index 0 work without a special case.</p>
        <p>Build: O(n) time, O(n) space. Query: O(1). The same idea works for any <b>invertible</b> combining operation: sums, XOR (self-inverse), counts of a character, products (with care for zeros).</p>`,
      },
      {
        h: 'Worked example: range queries',
        html: `<p><code>A = [3, 1, 4, 1, 5, 9, 2, 6]</code> gives <code>P = [0, 3, 4, 8, 9, 14, 23, 25, 31]</code>.</p>
        <table><tr><th>Query</th><th>Formula</th><th>Value</th><th>Check</th></tr>
        <tr><td><code>[0..3]</code></td><td>P[4] - P[0]</td><td>9 - 0 = 9</td><td>3+1+4+1 = 9</td></tr>
        <tr><td><code>[2..5]</code></td><td>P[6] - P[2]</td><td>23 - 4 = 19</td><td>4+1+5+9 = 19</td></tr>
        <tr><td><code>[4..4]</code></td><td>P[5] - P[4]</td><td>14 - 9 = 5</td><td>A[4] = 5</td></tr></table>
        <p><b>2D version.</b> For a matrix define <code>S[i][j]</code> = sum of the rectangle from <code>(0,0)</code> to <code>(i-1,j-1)</code>. Build with inclusion-exclusion: <code>S[i+1][j+1] = M[i][j] + S[i][j+1] + S[i+1][j] - S[i][j]</code>. A rectangle <code>(r1,c1)..(r2,c2)</code> is <code>S[r2+1][c2+1] - S[r1][c2+1] - S[r2+1][c1] + S[r1][c1]</code>: subtract the strips above and to the left, add back the corner that was subtracted twice.</p>`,
      },
      {
        h: 'Prefix sums + hash map: counting subarrays',
        html: `<p>Prefix sums become really powerful when combined with a hash map. A subarray <code>A[j..i]</code> has sum <code>k</code> exactly when <code>P[i+1] - P[j] = k</code>, i.e. <code>P[j] = P[i+1] - k</code>. So as we scan left to right, for each new prefix value <code>pre</code> we ask: <b>how many earlier prefixes equal <code>pre - k</code>?</b> Each earlier prefix with that value is the start of one valid subarray ending here. Keep a counter map of prefixes seen so far, <i>initialised with <code>{0: 1}</code></i> for the empty prefix, otherwise subarrays that start at index 0 are missed.</p>
        <p>Because it never shrinks a window, this works with <b>negative numbers</b>, unlike sliding window. Total O(n) time, O(n) space.</p>
        <p>Trace on <code>[3, 4, 7, 2, -3, 1, 4, 2]</code>, <code>k = 7</code> (prefixes 3, 7, 14, 16, 13, 14, 18, 20):</p>
        <table><tr><th>i</th><th>pre</th><th>need = pre - 7</th><th>times seen</th><th>subarrays ending at i</th></tr>
        <tr><td>0</td><td>3</td><td>-4</td><td>0</td><td>-</td></tr>
        <tr><td>1</td><td>7</td><td>0</td><td>1</td><td>[3,4]</td></tr>
        <tr><td>2</td><td>14</td><td>7</td><td>1</td><td>[7]</td></tr>
        <tr><td>3</td><td>16</td><td>9</td><td>0</td><td>-</td></tr>
        <tr><td>4</td><td>13</td><td>6</td><td>0</td><td>-</td></tr>
        <tr><td>5</td><td>14</td><td>7</td><td>1</td><td>[7,2,-3,1]</td></tr>
        <tr><td>6</td><td>18</td><td>11</td><td>0</td><td>-</td></tr>
        <tr><td>7</td><td>20</td><td>13</td><td>1</td><td>[1,4,2]</td></tr></table>
        <p>Total 4 subarrays. Note prefix value 14 appears twice (at i = 2 and i = 5): equal prefixes mean the stretch between them sums to zero, a useful fact on its own (longest zero-sum subarray, "equal 0s and 1s" by mapping 0 to -1).</p>`,
      },
      {
        h: 'Difference arrays: the inverse trick',
        html: `<p>Prefix sums turn point values into running totals. The <b>difference array</b> goes the other way: <code>D[i] = A[i] - A[i-1]</code> (with <code>D[0] = A[0]</code>). Taking the prefix sum of <code>D</code> returns <code>A</code>. The payoff: <b>adding <code>v</code> to every element in <code>A[l..r]</code> changes only two entries of <code>D</code></b>:</p>
        <div class="callout"><code>D[l] += v</code> and <code>D[r+1] -= v</code>. Then <code>A = prefixSum(D)</code>.</div>
        <p>Why: after the prefix sum, the <code>+v</code> at <code>l</code> raises every element from <code>l</code> onward, and the <code>-v</code> at <code>r+1</code> cancels it from <code>r+1</code> onward, leaving exactly <code>l..r</code> raised. So <i>m</i> range updates cost O(m) plus one O(n) rebuild, instead of O(m·n). Allocate <code>D</code> with <code>n + 1</code> slots so <code>r + 1 = n</code> is legal.</p>
        <p>Typical uses: <b>Corporate Flight Bookings</b>, <b>Car Pooling</b> (passengers get on at <code>l</code> and off at <code>r</code>), meeting-room overlap counts, painting intervals, and the event-sweep technique. Use a difference array when all updates come <i>before</i> the queries (offline). For interleaved updates and queries you need a Fenwick tree or segment tree.</p>
        <p>Prefix sums and difference arrays are inverse operations, like integration and differentiation.</p>`,
      },
      {
        h: 'Pitfalls, variants and interview signals',
        html: `<ul><li><b>Off-by-one</b> is the #1 bug. Decide once: inclusive <code>[l, r]</code> with <code>P</code> of length <code>n + 1</code> gives <code>P[r+1] - P[l]</code>. Mixing 0- and 1-based prefix arrays is how answers end up wrong by one element.</li>
        <li><b>Overflow</b>: prefix sums of 10<sup>5</sup> values up to 10<sup>9</sup> exceed 32 bits; use <code>long</code> / <code>long long</code>.</li>
        <li><b>Forgetting the base case</b> <code>{0: 1}</code> in the hash-map version.</li>
        <li><b>Static data only.</b> If elements change between queries, a prefix array must be rebuilt (O(n)); use a Fenwick tree (O(log n) update and query) instead.</li>
        <li><b>Modular prefix</b>: "subarray sum divisible by k" &rarr; two prefixes with the same <code>P mod k</code> (normalise negatives with <code>((x % k) + k) % k</code>).</li>
        <li><b>Product except self</b> is a prefix product from the left times a suffix product from the right. <b>Pivot index</b> asks for <code>leftSum == total - leftSum - A[i]</code>.</li>
        <li><b>XOR prefixes</b> answer range-XOR queries identically because <code>x ^ x = 0</code>.</li></ul>
        <p><b>How to spot it:</b> repeated range-sum (or count) queries; "number of subarrays with sum / XOR / property equal to k"; negative numbers ruling out sliding window; "apply many increments to ranges, then report the final array"; any time you catch yourself recomputing a sum over overlapping ranges.</p>`,
      },
    ],
    takeaways: [
      '<code>P[0] = 0</code>, <code>P[i+1] = P[i] + A[i]</code>, and <code>sum(l..r) = P[r+1] - P[l]</code>: O(n) build, O(1) per query.',
      'Count subarrays with sum k via a hash map of prefix counts: add <code>count[pre - k]</code>, then record <code>pre</code>. Start with <code>{0: 1}</code>. Works with negatives.',
      'Difference array: range add = <code>D[l] += v; D[r+1] -= v</code>; one prefix-sum pass recovers the final array.',
      'Prefix sums and difference arrays are inverses of each other.',
      'Use <code>long</code> for sums, pick one indexing convention, and remember a Fenwick/segment tree when the data changes between queries.',
    ],

    pseudocode: [
      'procedure build(A)                       // P has n + 1 entries',
      '  P[0] ← 0',
      '  for i ← 0 to n - 1',
      '    P[i+1] ← P[i] + A[i]',
      'procedure rangeSum(l, r)                 // inclusive',
      '  return P[r+1] - P[l]',
    ],

    code: {
      python: `
class PrefixSum:
    def __init__(self, a):
        self.p = [0] * (len(a) + 1)
        for i, x in enumerate(a):
            self.p[i + 1] = self.p[i] + x

    def range_sum(self, l, r):          # inclusive
        return self.p[r + 1] - self.p[l]

def range_add_all(n, updates):
    """updates = [(l, r, v)] -> final array after all range additions."""
    d = [0] * (n + 1)
    for l, r, v in updates:
        d[l] += v
        d[r + 1] -= v
    out, run = [], 0
    for i in range(n):
        run += d[i]
        out.append(run)
    return out

def count_subarrays_sum_k(a, k):
    seen = {0: 1}                       # empty prefix
    pre = count = 0
    for x in a:
        pre += x
        count += seen.get(pre - k, 0)   # earlier prefixes that make sum k
        seen[pre] = seen.get(pre, 0) + 1
    return count

ps = PrefixSum([3, 1, 4, 1, 5, 9, 2, 6])
assert ps.range_sum(0, 3) == 9 and ps.range_sum(2, 5) == 19 and ps.range_sum(4, 4) == 5
assert range_add_all(6, [(1, 3, 5), (2, 5, 3), (0, 1, -2)]) == [-2, 3, 8, 8, 3, 3]
assert count_subarrays_sum_k([3, 4, 7, 2, -3, 1, 4, 2], 7) == 4
assert count_subarrays_sum_k([1, 1, 1], 2) == 2
print("ok")
`,
      java: `
import java.util.*;

class PrefixSums {
    static long[] build(int[] a) {
        long[] p = new long[a.length + 1];
        for (int i = 0; i < a.length; i++) p[i + 1] = p[i] + a[i];
        return p;
    }

    static long rangeSum(long[] p, int l, int r) {   // inclusive
        return p[r + 1] - p[l];
    }

    static long[] rangeAddAll(int n, int[][] updates) {   // each: {l, r, v}
        long[] d = new long[n + 1];
        for (int[] u : updates) {
            d[u[0]] += u[2];
            d[u[1] + 1] -= u[2];
        }
        long[] out = new long[n];
        long run = 0;
        for (int i = 0; i < n; i++) { run += d[i]; out[i] = run; }
        return out;
    }

    static int countSubarraysSumK(int[] a, int k) {
        Map<Long, Integer> seen = new HashMap<>();
        seen.put(0L, 1);                               // empty prefix
        long pre = 0;
        int count = 0;
        for (int x : a) {
            pre += x;
            count += seen.getOrDefault(pre - k, 0);
            seen.merge(pre, 1, Integer::sum);
        }
        return count;
    }

    public static void main(String[] args) {
        long[] p = build(new int[]{3, 1, 4, 1, 5, 9, 2, 6});
        System.out.println(rangeSum(p, 2, 5));                                        // 19
        System.out.println(countSubarraysSumK(new int[]{3, 4, 7, 2, -3, 1, 4, 2}, 7)); // 4
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
#include <array>
#include <unordered_map>
using namespace std;

vector<long long> build(const vector<int>& a) {
    vector<long long> p(a.size() + 1, 0);
    for (size_t i = 0; i < a.size(); i++) p[i + 1] = p[i] + a[i];
    return p;
}

long long rangeSum(const vector<long long>& p, int l, int r) {   // inclusive
    return p[r + 1] - p[l];
}

vector<long long> rangeAddAll(int n, const vector<array<int,3>>& updates) {
    vector<long long> d(n + 1, 0), out(n);
    for (auto& u : updates) {
        d[u[0]] += u[2];
        d[u[1] + 1] -= u[2];
    }
    long long run = 0;
    for (int i = 0; i < n; i++) { run += d[i]; out[i] = run; }
    return out;
}

int countSubarraysSumK(const vector<int>& a, int k) {
    unordered_map<long long, int> seen;
    seen[0] = 1;                                   // empty prefix
    long long pre = 0;
    int count = 0;
    for (int x : a) {
        pre += x;
        auto it = seen.find(pre - k);
        if (it != seen.end()) count += it->second;
        seen[pre]++;
    }
    return count;
}

int main() {
    auto p = build({3, 1, 4, 1, 5, 9, 2, 6});
    cout << rangeSum(p, 2, 5) << endl;                                   // 19
    cout << countSubarraysSumK({3, 4, 7, 2, -3, 1, 4, 2}, 7) << endl;     // 4
}
`,
    },

    complexity: [
      { label: 'Build prefix array', time: 'O(n)', space: 'O(n)' },
      { label: 'Range sum query', time: 'O(1)', space: 'O(1)', note: 'one subtraction' },
      { label: 'Range add (difference array)', time: 'O(1) per update', space: 'O(n)', note: 'plus one O(n) pass to rebuild the array' },
      { label: 'Count subarrays with sum k', time: 'O(n)', space: 'O(n)', note: 'hash map of prefix counts (expected O(1) per op)' },
      { label: 'Naive range sum', time: 'O(n) per query', space: 'O(1)', note: 'what prefix sums replace' },
    ],
    complexityNote: '<p>Prefix sums trade O(n) extra memory for query speed. If the array changes between queries, rebuilding costs O(n); a Fenwick tree gives O(log n) for both update and query.</p>',

    viz: [
      {
        title: 'Prefix Array & Range Queries',
        legend: { current: 'item being added', compare: 'earlier total', found: 'new total, or queried range', error: 'start total to subtract' },
        inputs: [
          { name: 'arr', label: 'Numbers', type: 'numbers', default: '3, 1, 4, 1, 5, 9, 2, 6' },
          { name: 'queries', label: 'Queries "l-r" (inclusive, max 6)', type: 'string', default: '0-3, 2-5, 4-4' },
        ],
        presets: [
          { label: 'Negatives', values: { arr: '5, -2, 7, -4, 3, 1', queries: '0-5, 1-3, 3-4' } },
          { label: 'Whole + single', values: { arr: '2, 4, 6, 8', queries: '0-3, 2-2' } },
        ],
        random: () => {
          const n = util.randInt(6, 9);
          const qs = Array.from({ length: 3 }, () => { const l = util.randInt(0, n - 1), r = util.randInt(l, n - 1); return `${l}-${r}`; });
          return { arr: util.randArray(n, -5, 12).join(', '), queries: qs.join(', ') };
        },
        run: function* ({ arr, queries }) {
          const n = arr.length;
          if (n < 1 || n > 14) throw new Error('Use 1 to 14 numbers.');
          const qs = String(queries).split(',').map((t) => t.trim()).filter(Boolean).map((t) => {
            const m = /^(\d+)\s*-\s*(\d+)$/.exec(t);
            if (!m) throw new Error('Write queries like "0-3, 2-5".');
            const l = +m[1], r = +m[2];
            if (l > r || r >= n) throw new Error(`Query ${t} must satisfy l ≤ r ≤ ${n - 1}.`);
            return [l, r];
          });
          if (qs.length > 6) throw new Error('At most 6 queries.');
          const P = Array(n + 1).fill(null);
          const aView = (st, ranges) => ({ kind: 'array', label: 'A', items: arr, states: st || {}, ranges: ranges || [] });
          const pView = (st) => ({ kind: 'array', label: 'P (prefix sums, P[i] = sum of first i elements)', items: P, states: st || {}, indexLabels: Array.from({ length: n + 1 }, (_, i) => 'P' + i) });
          P[0] = 0;
          yield { line: 2, msg: 'P[0] = 0: the total of nothing yet. It makes ranges starting at index 0 work.', vars: { 'P[0]': 0 }, views: [aView(), pView({ 0: 'found' })] };
          for (let i = 0; i < n; i++) {
            P[i + 1] = P[i] + arr[i];
            yield { line: [3, 4], msg: `P[${i + 1}] = P[${i}] + A[${i}] = ${P[i]} + ${arr[i]} = ${P[i + 1]}.`, vars: { i, [`P[${i + 1}]`]: P[i + 1] }, views: [aView({ [i]: 'current' }), pView({ [i + 1]: 'found', [i]: 'compare' })] };
          }
          yield { line: 4, msg: `Prefix array built in one pass: [${P.join(', ')}]. Every query is now one subtraction.`, vars: { n }, views: [aView(), pView({})] };
          for (const [l, r] of qs) {
            const direct = arr.slice(l, r + 1).reduce((a, b) => a + b, 0);
            const ans = P[r + 1] - P[l];
            const st = {}; for (let i = l; i <= r; i++) st[i] = 'found';
            yield { line: 6, msg: `sum(A[${l}..${r}]) = P[${r + 1}] - P[${l}] = ${P[r + 1]} - ${P[l]} = <b>${ans}</b>. Check: ${arr.slice(l, r + 1).join(' + ')} = ${direct}. Total up to ${r}, minus the total before ${l}.`, vars: { l, r, answer: ans }, views: [aView(st), pView({ [r + 1]: 'found', [l]: 'error' })] };
          }
        },
      },
      {
        title: 'Difference Array (range add)',
        legend: { current: 'running sum position', found: 'where the raise starts / result', error: 'where the raise stops', done: 'final result' },
        inputs: [
          { name: 'n', label: 'Array length (1-12), starts all zeros', type: 'number', default: '6' },
          { name: 'updates', label: 'Updates "l-r +v" (max 6)', type: 'string', default: '1-3 +5, 2-5 +3, 0-1 -2' },
        ],
        presets: [
          { label: 'Overlapping', values: { n: '7', updates: '0-6 +1, 2-4 +2, 3-3 +4' } },
          { label: 'To the end', values: { n: '5', updates: '3-4 +7, 0-4 -1' } },
        ],
        random: () => {
          const n = util.randInt(6, 9);
          const ups = Array.from({ length: 3 }, () => { const l = util.randInt(0, n - 1), r = util.randInt(l, n - 1), v = util.randInt(-4, 8) || 1; return `${l}-${r} ${v >= 0 ? '+' : ''}${v}`; });
          return { n: String(n), updates: ups.join(', ') };
        },
        pseudocode: [
          'procedure rangeAddAll(n, updates)',
          '  D ← array of n + 1 zeros',
          '  for each (l, r, v) in updates',
          '    D[l] ← D[l] + v',
          '    D[r+1] ← D[r+1] - v',
          '  run ← 0',
          '  for i ← 0 to n - 1',
          '    run ← run + D[i];  A[i] ← run',
          '  return A',
        ],
        run: function* ({ n, updates }) {
          if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error('n must be a whole number from 1 to 12.');
          const ups = String(updates).split(',').map((t) => t.trim()).filter(Boolean).map((t) => {
            const m = /^(\d+)\s*-\s*(\d+)\s+([+-]?\d+)$/.exec(t);
            if (!m) throw new Error('Write updates like "1-3 +5, 0-1 -2".');
            const l = +m[1], r = +m[2], v = +m[3];
            if (l > r || r >= n) throw new Error(`Update ${t} must satisfy l ≤ r ≤ ${n - 1}.`);
            return [l, r, v];
          });
          if (!ups.length || ups.length > 6) throw new Error('Give 1 to 6 updates.');
          const D = Array(n + 1).fill(0);
          const A = Array(n).fill(null);
          const dView = (st) => ({ kind: 'array', label: 'D (difference array, n + 1 slots)', items: D, states: st || {}, indexLabels: Array.from({ length: n + 1 }, (_, i) => 'D' + i) });
          const aView = (st, ranges) => ({ kind: 'array', label: 'A (result)', items: A, states: st || {}, ranges: ranges || [] });
          yield { line: 2, msg: `D starts as ${n + 1} zeros (one spare slot at the end).`, vars: { n }, views: [dView(), aView()] };
          for (const [l, r, v] of ups) {
            D[l] += v;
            yield { line: 4, msg: `Update add ${v} to A[${l}..${r}]: D[${l}] += ${v}: everything from index ${l} onward goes up by ${v}.`, vars: { l, r, v }, views: [dView({ [l]: 'found' }), aView()] };
            D[r + 1] -= v;
            yield { line: 5, msg: `D[${r + 1}] -= ${v} cancels the raise after index ${r}. Only A[${l}..${r}] changes. Two writes, any range length.`, vars: { l, r, v }, views: [dView({ [l]: 'found', [r + 1]: 'error' }), aView()] };
          }
          yield { line: 6, msg: `All ${ups.length} update(s) recorded: D = [${D.join(', ')}]. Now add up D as we go to rebuild A.`, vars: { run: 0 }, views: [dView(), aView()] };
          let run = 0;
          for (let i = 0; i < n; i++) {
            run += D[i];
            A[i] = run;
            yield { line: [7, 8], msg: `run = run + D[${i}] = ${run - D[i]} + ${D[i]} = ${run}, so A[${i}] = ${run}.`, vars: { i, run }, views: [dView({ [i]: 'current' }), aView({ [i]: 'found' })] };
          }
          const naive = Array(n).fill(0);
          for (const [l, r, v] of ups) for (let i = l; i <= r; i++) naive[i] += v;
          yield { line: 9, msg: `Result A = [${A.join(', ')}]. ${A.every((x, i) => x === naive[i]) ? 'Matches the naive update-every-element result.' : 'MISMATCH with naive!'} Cost: O(1) per update plus one O(n) pass.`, vars: { n }, views: [dView(), aView(Object.fromEntries(A.map((_, i) => [i, 'done'])))] };
        },
      },
      {
        title: 'Count Subarrays with Sum k',
        legend: { current: 'item being added', visited: 'items already processed', found: 'earlier prefix we look up' },
        inputs: [
          { name: 'arr', label: 'Numbers (negatives allowed)', type: 'numbers', default: '3, 4, 7, 2, -3, 1, 4, 2' },
          { name: 'k', label: 'Target sum k', type: 'number', default: '7' },
        ],
        presets: [
          { label: 'All ones, k = 2', values: { arr: '1, 1, 1, 1', k: '2' } },
          { label: 'Zero-sum stretches', values: { arr: '1, -1, 1, -1, 1', k: '0' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(7, 10), -3, 6).join(', '), k: String(util.randInt(2, 8)) }),
        pseudocode: [
          'procedure countSubarrays(A, k)',
          '  seen ← {0: 1};  pre ← 0;  count ← 0',
          '  for x in A',
          '    pre ← pre + x',
          '    count ← count + seen[pre - k]        // earlier prefixes that leave sum k',
          '    seen[pre] ← seen[pre] + 1',
          '  return count',
        ],
        run: function* ({ arr, k }) {
          const n = arr.length;
          if (n < 1 || n > 14) throw new Error('Use 1 to 14 numbers.');
          const seen = new Map([[0, 1]]);
          const where = new Map([[0, [0]]]); // prefix value -> list of prefix lengths j
          let pre = 0, count = 0;
          const found = [];
          const views = (i, needKey) => [
            { kind: 'array', label: 'A', items: arr, states: i >= 0 ? Object.fromEntries(Array.from({ length: i + 1 }, (_, t) => [t, t === i ? 'current' : 'visited'])) : {} },
            { kind: 'kv', label: 'seen: prefix value → how many times', data: [...seen.entries()].map(([a, b]) => [String(a), b]), states: needKey === undefined ? {} : { [String(needKey)]: 'found' }, keyLabel: 'prefix', valueLabel: 'count' },
            { kind: 'text', html: `<b>count = ${count}</b>${found.length ? '<br>Subarrays found: ' + found.map((f) => `<code>${f}</code>`).join(' ') : ''}` },
          ];
          yield { line: 2, msg: 'Start the map with total 0 seen once (the empty start), so subarrays from index 0 count.', vars: { pre, count }, views: views(-1) };
          for (let i = 0; i < n; i++) {
            pre += arr[i];
            const need = pre - k;
            yield { line: 4, msg: `Add ${arr[i]}: running total = ${pre}. Looking for an earlier total of ${pre} - ${k} = ${need}.`, vars: { i, pre, need }, views: views(i) };
            const c = seen.get(need) || 0;
            if (c) for (const j of where.get(need)) found.push(`[${arr.slice(j, i + 1).join(',')}]`);
            count += c;
            yield { line: 5, msg: c ? `Prefix ${need} was seen ${c} time(s): that gives ${c} subarray(s) ending at index ${i} with sum ${k}. count = ${count}.` : `Prefix ${need} has never occurred, so no subarray ending at ${i} sums to ${k}. count stays ${count}.`, vars: { i, pre, need, count }, views: views(i, c ? need : undefined) };
            seen.set(pre, (seen.get(pre) || 0) + 1);
            if (!where.has(pre)) where.set(pre, []);
            where.get(pre).push(i + 1);
            yield { line: 6, msg: `Record prefix ${pre} (now seen ${seen.get(pre)} time(s)) for future elements to look up.`, vars: { i, pre, count }, views: views(i, pre) };
          }
          yield { line: 7, msg: `Total subarrays with sum ${k}: <b>${count}</b>. One pass, and negatives are fine.`, vars: { count }, views: views(n - 1) };
        },
      },
    ],

    quiz: [
      { q: 'For <code>A = [3, 1, 4, 1, 5]</code>, what is <code>sum(A[1..3])</code> using the prefix array?', options: ['5', '9', '6', '8'], answer: 2, explain: 'P = [0, 3, 4, 8, 9, 14]. sum(1..3) = P[4] - P[1] = 9 - 3 = 6, which equals 1 + 4 + 1.' },
      { q: 'Why does the prefix array have length n + 1 with <code>P[0] = 0</code>?', options: ['So that ranges starting at index 0 need no special case', 'To store the maximum element', 'Because arrays must have odd length', 'To make the build loop run n + 1 times'], answer: 0, explain: 'sum(l..r) = P[r+1] - P[l]; for l = 0 we subtract P[0], which must be 0 (the empty prefix).' },
      { q: 'What is the cost of applying m range-add updates with a difference array and then reading the final array?', options: ['O(m·n)', 'O(m + n)', 'O(m log n)', 'O(n²)'], answer: 1, explain: 'Each update is two O(1) writes (D[l] += v, D[r+1] -= v), then one O(n) prefix-sum pass reconstructs the array.' },
      { q: 'In "count subarrays with sum k" using a hash map, what happens if you forget to seed the map with <code>{0: 1}</code>?', options: ['It becomes O(n²)', 'It crashes on negative numbers', 'Nothing, the result is identical', 'Subarrays that start at index 0 are not counted'], answer: 3, explain: 'A subarray A[0..i] has sum k when the whole prefix equals k, i.e. pre - k = 0. That needs the empty prefix 0 in the map.' },
      { q: 'How many subarrays of <code>[1, 2, 1, 2, 1]</code> have sum 3?', options: ['3', '4', '5', '2'], answer: 1, explain: 'They are [1,2] (idx 0-1), [2,1] (1-2), [1,2] (2-3) and [2,1] (3-4): 4. Prefixes 0,1,3,4,6,7 have 4 pairs differing by 3.' },
      { q: '2D prefix sums: the sum of rectangle (r1,c1)..(r2,c2) equals which expression (S has an extra zero row and column)?', options: ['S[r2+1][c2+1] - S[r1][c1]', 'S[r2][c2] - S[r1][c1]', 'S[r2+1][c2+1] - S[r1][c2+1] - S[r2+1][c1] + S[r1][c1]', 'S[r2+1][c2+1] + S[r1][c1] - S[r1][c2+1] + S[r2+1][c1]'], answer: 2, explain: 'Subtract the strip above and the strip to the left, then add back the top-left corner that was subtracted twice (inclusion-exclusion).' },
      { q: 'Why is the prefix-sum + hash-map method preferred over sliding window for "number of subarrays with sum = k" when the array can contain negatives?', options: ['It never shrinks a window, so it does not need the sum to be monotone', 'It uses less memory', 'Sliding windows cannot count anything', 'Hash maps sort the data'], answer: 0, explain: 'Sliding window needs monotonicity (extending never decreases the sum). With negatives that fails; prefix counts only compare prefix values, so negatives are fine.' },
      { q: 'Zero array of length 5. Add 5 to indices 1..3 using a difference array. What is <code>D</code> (6 entries) before taking the running sum?', options: ['[0, 5, 5, 5, 0, 0]', '[5, 5, 5, 0, 0, 0]', '[0, 5, 0, 0, 5, 0]', '[0, 5, 0, 0, -5, 0]'], answer: 3, explain: 'D[1] += 5 and D[4] -= 5. The running sum gives [0, 5, 5, 5, 0], i.e. indices 1..3 raised.' },
    ],

    problems: [
      { title: 'Running Sum of 1d Array', url: 'https://leetcode.com/problems/running-sum-of-1d-array/', difficulty: 'Easy', note: 'The prefix array itself.' },
      { title: 'Range Sum Query - Immutable', url: 'https://leetcode.com/problems/range-sum-query-immutable/', difficulty: 'Easy', note: 'Build once, answer each query in O(1).' },
      { title: 'Find Pivot Index', url: 'https://leetcode.com/problems/find-pivot-index/', difficulty: 'Easy', note: 'left == total - left - A[i].' },
      { title: 'Subarray Sum Equals K', url: 'https://leetcode.com/problems/subarray-sum-equals-k/', difficulty: 'Medium', note: 'Tab 3 of the visualizer: prefix counts in a hash map.' },
      { title: 'Product of Array Except Self', url: 'https://leetcode.com/problems/product-of-array-except-self/', difficulty: 'Medium', note: 'Prefix products times suffix products, no division.' },
      { title: 'Range Sum Query 2D - Immutable', url: 'https://leetcode.com/problems/range-sum-query-2d-immutable/', difficulty: 'Medium', note: 'Inclusion-exclusion on a 2D prefix table.' },
      { title: 'Corporate Flight Bookings', url: 'https://leetcode.com/problems/corporate-flight-bookings/', difficulty: 'Medium', note: 'Difference array.' },
      { title: 'Subarray Sums Divisible by K', url: 'https://leetcode.com/problems/subarray-sums-divisible-by-k/', difficulty: 'Medium', note: 'Count equal prefix remainders; normalise negatives.' },
    ],
  });
})();
