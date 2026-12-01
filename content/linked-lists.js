// Unit: linked-lists  (singly-linked-list, doubly-linked-list, reverse-linked-list, fast-slow-pointers, merge-sorted-lists)
(function () {
  const { util } = DSA;

  // ---------- shared helpers for list views ----------
  // order: [{id, v}] in display order. Default links = plain chain.
  const chain = (order) => { const m = {}; order.forEach((n, i) => { m[n.id] = i + 1 < order.length ? order[i + 1].id : null; }); return m; };
  const pchain = (order) => { const m = {}; order.forEach((n, i) => { if (i > 0) m[n.id] = order[i - 1].id; }); return m; };
  const L = (order, o = {}) => ({
    kind: 'list', label: o.label,
    nodes: order.map((n) => ({ id: n.id, label: n.v })),
    next: o.next || chain(order),
    prev: o.prev,
    pointers: o.pointers || {},
    states: o.states || {},
    edgeStates: o.edgeStates || {},
  });
  const mk = (arr, pre = 'n') => arr.map((v, i) => ({ id: pre + i, v }));
  const parseVals = (vals, max = 12) => {
    if (!vals.length) throw new Error('Enter at least one number.');
    if (vals.length > max) throw new Error(`Please use at most ${max} nodes.`);
    return vals;
  };
  const sortedOrThrow = (arr, name) => {
    for (let i = 1; i < arr.length; i++) if (arr[i] < arr[i - 1]) throw new Error(`${name} must be sorted in non-decreasing order (found ${arr[i - 1]} before ${arr[i]}).`);
    return arr;
  };

  // =====================================================================
  DSA.topic({
    id: 'singly-linked-list',
    title: 'Singly Linked List',
    level: 'beginner',
    minutes: 45,
    summary: 'A chain of nodes where each node stores a value and a pointer to the next node: O(1) insert/delete at a known spot, O(n) to find anything.',
    tags: ['linked list', 'pointers', 'data structure', 'traversal'],
    prereqs: ['arrays-basics'],

    glance: {
      idea: 'A chain of <b>nodes</b>: each holds a value and an arrow to the next node. You only keep the first one (<code>head</code>), so reaching anything means walking the chain.',
      analogy: 'a treasure hunt: each clue holds a prize and says where the next clue is. You only know where clue 1 is.',
      steps: [
        '<b>Walk</b>: <code>cur = head</code>; while <code>cur</code> is not null, use it, then <code>cur = cur.next</code>.',
        '<b>Insert at head</b>: <code>new.next = head</code>, then <code>head = new</code> (order matters).',
        '<b>Insert after cur</b>: <code>new.next = cur.next</code> first, then <code>cur.next = new</code>.',
        '<b>Delete after cur</b>: <code>cur.next = cur.next.next</code> (the arrow skips the removed node).',
        '<b>Search</b>: walk and compare. No shortcut, so O(n).',
      ],
      when: [
        'Many inserts/deletes at the front or at a spot you already hold, and no need for <code>a[i]</code>.',
        'A problem hands you a <code>ListNode</code> and says "in place" or "O(1) extra space".',
        'You need a dummy-node trick so head deletion is not a special case.',
      ],
      gotchas: [
        'Rewire in the wrong order and the rest of the list is lost (set <code>new.next</code> before <code>cur.next</code>).',
        'Moving <code>head</code> itself loses the front: walk with a copy (<code>cur</code>).',
        'Use <code>while cur.next</code> to stop ON the last node; <code>while cur</code> runs past it.',
        'Deleting the head is a special case: a dummy node (a fake node placed before head) removes it.',
      ],
    },
    story: [
      { title: 'A treasure hunt', html: `<p class="big">Each clue tells you where the next one is.</p><div class="eg">[3 | •]→[7 | •]→[1 | null]
 ↑ head</div><p>A <dfn title="one box in the chain: a value plus an arrow">node</dfn> holds a value and an arrow (<dfn title="a variable that says where another thing lives">pointer</dfn>) to the next node. The last arrow is <code>null</code>, meaning "nothing more".</p>` },
      { title: 'You only hold the head', html: `<p>The list is just one variable, <b>head</b>, aimed at the first node. Everything else is found by following arrows.</p><div class="eg">cur = head
while cur is not null:
    print(cur.val)
    cur = cur.next</div><p>Walk with a copy (<code>cur</code>). Move <code>head</code> itself and you lose the front.</p>` },
      { title: 'Adding a node is just rewiring', html: `<p>Add 5 at the front of 3 → 7:</p><div class="eg">1. new = [5]
2. new.next = head      (5 → 3)
3. head = new           (head → 5)</div><p>Nothing shifts or copies. Order matters: link the new node to the old list <b>first</b>, or you lose the old list.</p>` },
      { title: 'Removing a node', html: `<p>To drop 7 from 3 → 7 → 1, stand on the node <b>before</b> it:</p><div class="eg">cur = [3]
cur.next = cur.next.next
3 → 1        (7 is skipped, then forgotten)</div><p>You need the node before, because that is where the arrow into 7 lives.</p>` },
      { title: 'What is slow?', html: `<p>No index. To reach the 500th node you follow 499 arrows.</p><div class="eg">insert at head      1 step
insert after cur    1 step
find a value        up to n steps</div><p>Arrays are the opposite: instant lookup, slow inserts. A list trades lookup speed for cheap rewiring.</p>` },
      { title: 'Remember it', html: `<p class="big">“Nodes with arrows. Rewire carefully; walking costs n.”</p><p>Try <b>Insert head</b> and <b>Delete value</b> in the playground. Watch the arrows change.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: a treasure hunt, not a bookshelf',
        html: `<p>An array is a bookshelf: every book has a numbered slot, so you can jump straight to slot 500. A <b>linked list</b> is a treasure hunt: each clue (a <b>node</b>) holds a little treasure (the <b>value</b>) and a note saying where the next clue is (the <b>next pointer</b>). You only know where the <i>first</i> clue is (the <b>head</b>). To reach the 500th clue you must follow 499 notes.</p>
        <p>The last clue's note says "nothing more" (<code>null</code> / <code>None</code> / <code>nullptr</code>). That null is how you know where the list ends.</p>
        <table><tr><th></th><th>Array</th><th>Singly linked list</th></tr>
        <tr><td>Access i-th element</td><td>O(1)</td><td>O(i): walk from the head</td></tr>
        <tr><td>Insert/delete at the front</td><td>O(n) (shift everything)</td><td>O(1)</td></tr>
        <tr><td>Insert/delete right after a node you already hold</td><td>O(n)</td><td>O(1)</td></tr>
        <tr><td>Search for a value</td><td>O(n)</td><td>O(n)</td></tr>
        <tr><td>Memory layout</td><td>one contiguous block</td><td>scattered nodes + one pointer each</td></tr></table>
        <p>The trade in one line: a linked list gives up random access to get cheap rewiring. Nothing ever has to be shifted or copied; you just change a few arrows.</p>`,
      },
      {
        h: 'Anatomy: node, head, traversal',
        html: `<p>A node is a tiny record: <code>val</code> and <code>next</code>. The list itself is nothing more than a variable <code>head</code> that points to the first node (or is null for an empty list). <b>Everything</b> you do starts from <code>head</code>.</p>
        <p>The universal loop, which you will write hundreds of times, is the traversal:</p>
        <pre>cur = head
while cur != null:
    visit(cur.val)
    cur = cur.next</pre>
        <p>Two details matter. First, we move a <i>copy</i> (<code>cur</code>) and leave <code>head</code> alone: if you advance <code>head</code> itself, the front of the list is lost for good. Second, the condition is <code>cur != null</code> when you want to visit every node, but <code>cur.next != null</code> when you want to stop <i>on</i> the last node (to append after it). Choosing between these two is the most common source of off-by-one bugs in this whole topic.</p>
        <div class="callout">A pointer variable and the node it points to are different things. <code>cur = cur.next</code> moves your finger; <code>cur.next = x</code> rewires the structure. Keep asking yourself which one a line is doing.</div>`,
      },
      {
        h: 'The four basic operations',
        html: `<p><b>Insert at head</b>: create the node, point its <code>next</code> at the old head, then move <code>head</code> to it. O(1), no traversal. Order matters: set <code>new.next = head</code> <i>before</i> <code>head = new</code>, otherwise you lose the old list.</p>
        <p><b>Insert at tail</b>: walk to the last node (<code>while cur.next != null</code>), then <code>cur.next = new</code>. That walk makes it O(n). If you keep an extra <code>tail</code> pointer it becomes O(1); that is how queues are built on lists.</p>
        <p><b>Insert after a given node</b>: <code>new.next = cur.next</code> first, then <code>cur.next = new</code>. Reverse the two lines and <code>cur.next</code> already points to the new node, so <code>new.next = cur.next</code> makes the node point at itself and the rest of the list is orphaned. Rule: <b>connect the new node to the future first, then connect the past to it.</b></p>
        <p><b>Delete a value</b>: you must stand on the <i>predecessor</i>, because only the predecessor holds the pointer you need to change. Find <code>cur</code> such that <code>cur.next.val == target</code>, then <code>cur.next = cur.next.next</code> to bypass the victim. Deleting the head is a special case: <code>head = head.next</code>.</p>
        <p>This is exactly why a singly linked list cannot delete "the node I am holding" in O(1) without knowing its predecessor, a limitation the doubly linked list removes.</p>`,
      },
      {
        h: 'Worked example (follow along in the playground)',
        html: `<p>Start with <code>3 → 7 → 1</code>. Do <b>insert 5 at index 2</b>, then <b>delete 7</b>.</p>
        <table><tr><th>Step</th><th>What happens</th><th>List</th></tr>
        <tr><td>1</td><td>walk to index 1 (the node before the gap): cur = 7</td><td>3 → <b>7</b> → 1</td></tr>
        <tr><td>2</td><td>create node 5; <code>5.next = cur.next</code> (points at 1)</td><td>3 → 7 → 1, and 5 → 1</td></tr>
        <tr><td>3</td><td><code>cur.next = 5</code></td><td>3 → 7 → 5 → 1</td></tr>
        <tr><td>4</td><td>delete 7: head.val is 3, not 7; cur = 3, cur.next = 7 matches</td><td>3 → <b>7</b> → 5 → 1</td></tr>
        <tr><td>5</td><td><code>cur.next = cur.next.next</code>: 3 now points at 5</td><td>3 → 5 → 1</td></tr></table>
        <p>Notice that in 5 steps we never moved a single value. Compare with an array, where inserting at index 2 shifts everything after it one slot right. The price: step 1 had to walk to get there.</p>`,
      },
      {
        h: 'Why it is correct: invariants',
        html: `<p>Two invariants keep every operation honest:</p>
        <ol><li><b>Reachability</b>: every live node is reachable from <code>head</code> by following <code>next</code>, and the chain ends in null. An operation is correct if it preserves this. A node you "forget" to link is lost (a leak in C/C++, garbage in Java/Python). A pointer you link twice may create a cycle.</li>
        <li><b>Head integrity</b>: <code>head</code> always points at the real first node, or null if empty. Operations that can change the first node (insert at head, delete the head, reverse, merge) must update <code>head</code>.</li></ol>
        <p>For loops, the invariant is "all nodes before <code>cur</code> have been handled and <code>cur</code> is the next unhandled one". When you write a loop, say that sentence in your head; it tells you what must be true when the loop stops and where to start.</p>`,
      },
      {
        h: 'Edge cases and classic bugs',
        html: `<ul><li><b>Empty list</b> (<code>head == null</code>): <code>head.next</code> crashes. Guard first.</li>
        <li><b>Single node</b>: head is also the tail. Deleting it must set <code>head = null</code>.</li>
        <li><b>Deleting the head</b>: the loop that looks at <code>cur.next</code> never examines the head, so handle it separately (or use a dummy node, below).</li>
        <li><b>Index out of range</b>: inserting at <code>i &gt; n</code>. Check before walking.</li>
        <li><b>Lost pointer</b>: overwriting <code>cur.next</code> before saving it. Whenever you rewire, ask "did I save what this arrow pointed to?".</li>
        <li><b>Null dereference</b> in <code>while cur.next.val != x</code>: test <code>cur.next != null</code> first (short-circuit).</li>
        <li><b>C++ memory</b>: after unlinking a node, <code>delete</code> it, and free everything in the destructor.</li></ul>`,
      },
      {
        h: 'Variants and tricks worth knowing',
        html: `<ul><li><b>Dummy (sentinel) node</b>: create a fake node before the head and work with <code>dummy.next</code>. Now "delete the head" is the same code as "delete any other node", and you never special-case the empty list. Return <code>dummy.next</code> at the end. You will use this constantly.</li>
        <li><b>Tail pointer</b>: makes append O(1). Remember to update it when you delete the last node.</li>
        <li><b>Circular list</b>: last.next points back to head. Useful for round-robin scheduling; traversal ends when you return to the start, not at null.</li>
        <li><b>Doubly linked list</b>: adds <code>prev</code>; next topic.</li></ul>
        <p><b>Reality check:</b> on modern hardware arrays usually beat lists for everyday work, because contiguous memory is cache-friendly and nodes are scattered. Use lists when you truly need O(1) splice/removal in the middle with a held reference, or when pointer manipulation <i>is</i> the problem (interviews, LRU caches, free lists).</p>`,
      },
      {
        h: 'Recognising it in interviews',
        html: `<p>You are in linked-list territory when the signature has a <code>ListNode</code>. Typical asks: reverse it, find the middle, detect a cycle, remove the n-th node from the end, merge, reorder, add two numbers stored digit-by-digit. The expected answer is almost always <b>O(n) time, O(1) extra space, in place</b>, which rules out copying into an array (although that is a fine first solution to mention). Reach for: a dummy node, two pointers (fast/slow, or n-apart), and careful pointer-saving. Draw the boxes and arrows on paper and execute your code on a 0-, 1- and 2-node list before you declare it done.</p>`,
      },
    ],
    takeaways: [
      'A list is just <code>head</code> plus nodes that point onward; every operation starts from head.',
      'Insert/delete is O(1) <i>once you hold the right node</i>; reaching it is O(n). No random access.',
      'Link the new node to the future first, then link the past to it. Never overwrite a pointer you have not saved.',
      'To delete you need the <b>predecessor</b>; use a dummy node to remove the head special case.',
      'Test on empty, one-node and two-node lists.',
    ],

    pseudocode: [
      'insertHead(x):',
      '  node = Node(x); node.next = head',
      '  head = node',
      'insertTail(x):',
      '  node = Node(x)',
      '  if head is null: head = node; return',
      '  cur = head',
      '  while cur.next != null: cur = cur.next',
      '  cur.next = node',
      'insertAt(i, x):   // 0 <= i <= n',
      '  if i == 0: insertHead(x); return',
      '  cur = head; repeat i-1 times: cur = cur.next',
      '  node = Node(x); node.next = cur.next',
      '  cur.next = node',
      'delete(v):',
      '  if head is null: return',
      '  if head.val == v: head = head.next; return',
      '  cur = head',
      '  while cur.next != null and cur.next.val != v: cur = cur.next',
      '  if cur.next != null: cur.next = cur.next.next',
      'search(v):',
      '  cur = head',
      '  while cur != null and cur.val != v: cur = cur.next',
      '  return cur',
    ],

    code: {
      python: `
class Node:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

class SinglyLinkedList:
    def __init__(self):
        self.head = None

    def insert_head(self, x):
        self.head = Node(x, self.head)          # new.next = old head, then head = new

    def insert_tail(self, x):
        node = Node(x)
        if self.head is None:
            self.head = node
            return
        cur = self.head
        while cur.next:                          # stop ON the last node
            cur = cur.next
        cur.next = node

    def insert_at(self, i, x):
        if i == 0:
            return self.insert_head(x)
        cur = self.head
        for _ in range(i - 1):                   # walk to the node BEFORE the gap
            if cur is None:
                raise IndexError("index out of range")
            cur = cur.next
        if cur is None:
            raise IndexError("index out of range")
        cur.next = Node(x, cur.next)             # new.next first (inside ctor), then cur.next

    def delete(self, v):
        if self.head is None:
            return False
        if self.head.val == v:
            self.head = self.head.next
            return True
        cur = self.head
        while cur.next and cur.next.val != v:    # look one ahead: we need the predecessor
            cur = cur.next
        if cur.next:
            cur.next = cur.next.next             # bypass the victim
            return True
        return False

    def search(self, v):
        cur = self.head
        while cur and cur.val != v:
            cur = cur.next
        return cur

    def to_list(self):
        out, cur = [], self.head
        while cur:
            out.append(cur.val)
            cur = cur.next
        return out

ll = SinglyLinkedList()
for x in (3, 7, 1):
    ll.insert_tail(x)
ll.insert_at(2, 5)
assert ll.to_list() == [3, 7, 5, 1]
assert ll.delete(7) and ll.to_list() == [3, 5, 1]
ll.insert_head(9)
assert ll.to_list() == [9, 3, 5, 1]
assert ll.search(5).val == 5 and ll.search(42) is None
assert ll.delete(9) and ll.to_list() == [3, 5, 1]
print(ll.to_list())
`,
      java: `
public class SinglyLinkedList {
    static class Node {
        int val;
        Node next;
        Node(int val, Node next) { this.val = val; this.next = next; }
    }

    private Node head;

    public void insertHead(int x) {
        head = new Node(x, head);               // new.next = old head, then head = new
    }

    public void insertTail(int x) {
        Node node = new Node(x, null);
        if (head == null) { head = node; return; }
        Node cur = head;
        while (cur.next != null) cur = cur.next; // stop ON the last node
        cur.next = node;
    }

    public void insertAt(int i, int x) {
        if (i == 0) { insertHead(x); return; }
        Node cur = head;
        for (int k = 0; k < i - 1 && cur != null; k++) cur = cur.next;
        if (cur == null) throw new IndexOutOfBoundsException();
        cur.next = new Node(x, cur.next);       // future first, then the past
    }

    public boolean delete(int v) {
        if (head == null) return false;
        if (head.val == v) { head = head.next; return true; }
        Node cur = head;
        while (cur.next != null && cur.next.val != v) cur = cur.next;
        if (cur.next == null) return false;
        cur.next = cur.next.next;               // bypass the victim
        return true;
    }

    public Node search(int v) {
        Node cur = head;
        while (cur != null && cur.val != v) cur = cur.next;
        return cur;
    }

    public static void main(String[] args) {
        SinglyLinkedList ll = new SinglyLinkedList();
        ll.insertTail(3); ll.insertTail(7); ll.insertTail(1);
        ll.insertAt(2, 5);                       // 3 7 5 1
        ll.delete(7);                            // 3 5 1
        for (Node c = ll.head; c != null; c = c.next) System.out.print(c.val + " ");
        System.out.println();
    }
}
`,
      cpp: `
#include <iostream>
using namespace std;

struct Node {
    int val;
    Node* next;
    Node(int v, Node* n = nullptr) : val(v), next(n) {}
};

struct SinglyLinkedList {
    Node* head = nullptr;

    void insertHead(int x) { head = new Node(x, head); }

    void insertTail(int x) {
        Node* node = new Node(x);
        if (!head) { head = node; return; }
        Node* cur = head;
        while (cur->next) cur = cur->next;       // stop ON the last node
        cur->next = node;
    }

    bool insertAt(int i, int x) {
        if (i == 0) { insertHead(x); return true; }
        Node* cur = head;
        for (int k = 0; k < i - 1 && cur; k++) cur = cur->next;
        if (!cur) return false;                   // out of range
        cur->next = new Node(x, cur->next);       // future first, then the past
        return true;
    }

    bool remove(int v) {
        if (!head) return false;
        if (head->val == v) { Node* d = head; head = head->next; delete d; return true; }
        Node* cur = head;
        while (cur->next && cur->next->val != v) cur = cur->next;
        if (!cur->next) return false;
        Node* d = cur->next;
        cur->next = d->next;                      // bypass
        delete d;                                 // free the victim
        return true;
    }

    Node* search(int v) {
        Node* cur = head;
        while (cur && cur->val != v) cur = cur->next;
        return cur;
    }

    ~SinglyLinkedList() {
        while (head) { Node* t = head; head = head->next; delete t; }
    }
};

int main() {
    SinglyLinkedList ll;
    ll.insertTail(3); ll.insertTail(7); ll.insertTail(1);
    ll.insertAt(2, 5);   // 3 7 5 1
    ll.remove(7);        // 3 5 1
    for (Node* c = ll.head; c; c = c->next) cout << c->val << " ";
    cout << endl;
}
`,
    },

    complexity: [
      { label: 'Access i-th', time: 'O(i)', space: 'O(1)', note: 'walk from head' },
      { label: 'Insert at head', time: 'O(1)', space: 'O(1)' },
      { label: 'Insert at tail', time: 'O(n)', space: 'O(1)', note: 'O(1) with a tail pointer' },
      { label: 'Insert after a held node', time: 'O(1)', space: 'O(1)' },
      { label: 'Delete by value', time: 'O(n)', space: 'O(1)', note: 'O(n) to find, O(1) to unlink' },
      { label: 'Search', time: 'O(n)', space: 'O(1)' },
    ],
    complexityNote: '<p>Total storage is O(n): each node holds the value plus one pointer (typically 8 bytes on a 64-bit machine, plus allocator overhead). All the O(n) costs are <i>walking</i>, never <i>moving data</i>.</p>',

    viz: [
      {
        title: 'Singly Linked List Playground',
        legend: { current: 'new node / node we stand on', compare: 'node being checked', found: 'just linked, or found', error: 'about to be removed', dim: 'cut off, no longer reachable' },
        mode: 'ds',
        inputs: [{ name: 'init', label: 'Initial values (head first)', type: 'numbers', default: '3, 7, 1' }],
        init: ({ init }) => { const a = mk(init.slice(0, 10)); return { a, nid: a.length }; },
        render: (s) => ({
          msg: s.a.length ? `List has ${s.a.length} node(s). Pick an operation.` : 'Empty list: head = null.',
          views: [L(s.a, { pointers: { head: s.a.length ? s.a[0].id : null } })],
        }),
        ops: [
          {
            label: 'Insert head', arg: { type: 'number', default: '5', label: 'value' },
            run: function* (s, x) {
              if (s.a.length >= 10) throw new Error('Playground limit: 10 nodes.');
              const nn = { id: 'n' + s.nid++, v: x };
              const old = s.a.slice(), h0 = old.length ? old[0].id : null, base = chain(old);
              yield { line: 2, msg: `Make a new node holding ${x}. It points nowhere yet.`, views: [L([nn, ...old], { next: { ...base, [nn.id]: null }, pointers: { head: h0, new: nn.id }, states: { [nn.id]: 'current' } })] };
              yield { line: 2, msg: '<code>new.next = head</code>: point the new node at the old first node <b>first</b>, so nothing gets lost.', views: [L([nn, ...old], { next: { ...base, [nn.id]: h0 }, pointers: { head: h0, new: nn.id }, states: { [nn.id]: 'current' }, edgeStates: { [nn.id]: 'found' } })] };
              s.a.unshift(nn);
              yield { line: 3, msg: '<code>head = new</code>. Done in one step: no walking, no shifting.', views: [L(s.a, { pointers: { head: nn.id }, states: { [nn.id]: 'found' } })] };
            },
          },
          {
            label: 'Insert tail', arg: { type: 'number', default: '9', label: 'value' },
            run: function* (s, x) {
              if (s.a.length >= 10) throw new Error('Playground limit: 10 nodes.');
              const nn = { id: 'n' + s.nid++, v: x };
              if (!s.a.length) {
                yield { line: 6, msg: 'List is empty, so the new node simply becomes the head.', views: [L([], {})] };
                s.a.push(nn);
                yield { line: 6, msg: `head = new node (${x}).`, views: [L(s.a, { pointers: { head: nn.id }, states: { [nn.id]: 'found' } })] };
                return;
              }
              yield { line: 7, msg: 'Start at the head and walk to the last node.', views: [L(s.a, { pointers: { head: s.a[0].id, cur: s.a[0].id }, states: { [s.a[0].id]: 'current' } })] };
              let i = 0;
              while (i < s.a.length - 1) {
                yield { line: 8, msg: `Not the last node yet, so move cur forward.`, vars: { cur: s.a[i].v }, views: [L(s.a, { pointers: { head: s.a[0].id, cur: s.a[i].id }, states: { [s.a[i].id]: 'compare' } })] };
                i++;
              }
              yield { line: 8, msg: `cur (${s.a[i].v}) is the last node. We walked past every other node, so tail insert is O(n).`, vars: { cur: s.a[i].v }, views: [L(s.a, { pointers: { head: s.a[0].id, cur: s.a[i].id }, states: { [s.a[i].id]: 'current' } })] };
              const cur = s.a[i];
              s.a.push(nn);
              const nx = chain(s.a); nx[cur.id] = null;
              yield { line: 5, msg: `Create node ${x}.`, views: [L(s.a, { next: nx, pointers: { head: s.a[0].id, cur: cur.id, new: nn.id }, states: { [nn.id]: 'current' } })] };
              yield { line: 9, msg: '<code>cur.next = new</code>: the old last node now points at the new one.', views: [L(s.a, { pointers: { head: s.a[0].id, new: nn.id }, states: { [nn.id]: 'found' }, edgeStates: { [cur.id]: 'found' } })] };
            },
          },
          {
            label: 'Insert at index', arg: { type: 'number', default: '2', label: 'index (inserts value 50+)' },
            run: function* (s, idx) {
              const n = s.a.length;
              if (n >= 10) throw new Error('Playground limit: 10 nodes.');
              if (!Number.isInteger(idx) || idx < 0 || idx > n) { yield { line: 10, msg: `Index ${idx} does not exist. Valid indexes are 0..${n}.`, views: [L(s.a, { pointers: { head: n ? s.a[0].id : null } })] }; return; }
              const nn = { id: 'n' + s.nid++, v: 50 + s.nid };
              if (idx === 0) {
                const old = s.a.slice(), h0 = n ? old[0].id : null;
                yield { line: 11, msg: 'Index 0 means a new head: same as insertHead.', views: [L(old, { pointers: { head: h0 } })] };
                s.a.unshift(nn);
                yield { line: 3, msg: `Inserted ${nn.v} at the head.`, views: [L(s.a, { pointers: { head: nn.id }, states: { [nn.id]: 'found' } })] };
                return;
              }
              yield { line: 12, msg: `Walk ${idx - 1} step(s) to stand on the node <b>before</b> the gap.`, views: [L(s.a, { pointers: { head: s.a[0].id, cur: s.a[0].id }, states: { [s.a[0].id]: 'current' } })] };
              for (let k = 1; k < idx; k++) yield { line: 12, msg: `Advance cur (step ${k} of ${idx - 1}).`, views: [L(s.a, { pointers: { head: s.a[0].id, cur: s.a[k].id }, states: { [s.a[k].id]: 'compare' } })] };
              const cur = s.a[idx - 1], after = s.a[idx];
              const order = [...s.a.slice(0, idx), nn, ...s.a.slice(idx)];
              const nx0 = chain(s.a);
              yield { line: 13, msg: `Create node ${nn.v}. First point the new node at what comes next: <code>new.next = cur.next</code>.`, views: [L(order, { next: { ...nx0, [nn.id]: after ? after.id : null }, pointers: { head: s.a[0].id, cur: cur.id, new: nn.id }, states: { [nn.id]: 'current' }, edgeStates: { [nn.id]: 'found' } })] };
              s.a.splice(idx, 0, nn);
              yield { line: 14, msg: 'Then point cur at the new node: <code>cur.next = new</code>. The chain is whole again.', views: [L(s.a, { pointers: { head: s.a[0].id, new: nn.id }, states: { [nn.id]: 'found' }, edgeStates: { [cur.id]: 'found' } })] };
            },
          },
          {
            label: 'Delete value', arg: { type: 'number', default: '7', label: 'value' },
            run: function* (s, x) {
              if (!s.a.length) { yield { line: 16, msg: 'List is empty: nothing to delete.', views: [L([], {})] }; return; }
              const h = s.a[0].id;
              yield { line: 17, msg: `Is the head's value ${x}?`, views: [L(s.a, { pointers: { head: h }, states: { [h]: 'compare' } })] };
              if (s.a[0].v === x) {
                const nh = s.a[1] ? s.a[1].id : null;
                yield { line: 17, msg: 'Yes: the head itself is removed. Just move <code>head = head.next</code>.', views: [L(s.a, { pointers: { head: nh }, states: { [h]: 'error' } })] };
                s.a.shift();
                yield { line: 17, msg: 'Head removed.', views: [L(s.a, { pointers: { head: nh } })] };
                return;
              }
              let i = 0;
              while (i + 1 < s.a.length && s.a[i + 1].v !== x) {
                yield { line: 19, msg: `The next node (${s.a[i + 1].v}) is not ${x}. Move on.`, views: [L(s.a, { pointers: { head: h, cur: s.a[i].id }, states: { [s.a[i].id]: 'current', [s.a[i + 1].id]: 'compare' } })] };
                i++;
              }
              if (i + 1 >= s.a.length) { yield { line: 20, msg: `Reached the end: ${x} is not in the list, nothing changes.`, views: [L(s.a, { pointers: { head: h, cur: s.a[i].id }, states: { [s.a[i].id]: 'dim' } })] }; return; }
              const cur = s.a[i], del = s.a[i + 1], after = s.a[i + 2] ? s.a[i + 2].id : null;
              yield { line: 19, msg: `The next node holds ${x}, so cur is the node just before it.`, views: [L(s.a, { pointers: { head: h, cur: cur.id }, states: { [cur.id]: 'current', [del.id]: 'error' } })] };
              const nx = chain(s.a); nx[cur.id] = after;
              yield { line: 20, msg: 'Make cur point past the doomed node. Nothing points to it any more.', views: [L(s.a, { next: nx, pointers: { head: h, cur: cur.id }, states: { [del.id]: 'dim' }, edgeStates: { [cur.id]: 'found' } })] };
              s.a.splice(i + 1, 1);
              yield { line: 20, msg: 'Nothing points to it, so it is cleaned up (in C++ you <code>delete</code> it).', views: [L(s.a, { pointers: { head: h } })] };
            },
          },
          {
            label: 'Search', arg: { type: 'number', default: '1', label: 'value' },
            run: function* (s, x) {
              yield { line: 22, msg: 'cur = head', views: [L(s.a, { pointers: { head: s.a.length ? s.a[0].id : null, cur: s.a.length ? s.a[0].id : null } })] };
              for (let i = 0; i < s.a.length; i++) {
                const hit = s.a[i].v === x;
                yield { line: 23, msg: hit ? `${s.a[i].v} equals ${x}: found at index ${i} after ${i + 1} node(s) visited.` : `${s.a[i].v} is not ${x}; move on.`, vars: { cur: s.a[i].v, index: i }, views: [L(s.a, { pointers: { head: s.a[0].id, cur: s.a[i].id }, states: { [s.a[i].id]: hit ? 'found' : 'compare' } })] };
                if (hit) return;
              }
              yield { line: 24, msg: `cur is null: ${x} is not in the list. We checked all ${s.a.length} node(s): the slow O(n) case.`, views: [L(s.a, { pointers: { head: s.a.length ? s.a[0].id : null } })] };
            },
          },
        ],
      },
    ],

    quiz: [
      { q: 'Which operation is O(1) on a singly linked list that only stores <code>head</code>?', options: ['Append at the tail', 'Insert at the head', 'Access the middle node', 'Delete the last node'], answer: 1, explain: 'Insert at head touches only head and one new node. Tail operations need an O(n) walk because there is no tail pointer and no way to step backwards.' },
      { q: 'To insert node <code>new</code> right after node <code>cur</code>, which order is correct?', options: ['Either order works', 'cur.next = new; new.next = cur.next', 'new.next = cur; cur.next = new', 'new.next = cur.next; cur.next = new'], answer: 3, explain: 'If you set cur.next = new first, cur.next no longer points to the old successor, so new.next = cur.next makes new point to itself and the rest of the list is lost.' },
      { q: 'Why does deleting a value require a pointer to the <i>previous</i> node?', options: ['Because only the predecessor\'s next pointer can be rewired to skip the victim', 'Because values are sorted', 'Because nodes have no value field', 'Because the head cannot be deleted'], answer: 0, explain: 'In a singly linked list the arrow into the victim lives in the predecessor. Without it you cannot bypass the node.' },
      { q: 'The list is 4 → 8 → 15 and <code>cur</code> points at 8. After <code>cur.next = cur.next.next</code>, what is the list?', options: ['4 → 8 → 15', '4 → 15', '4 → 8', '8 → 15'], answer: 2, explain: 'cur.next was 15 and cur.next.next is null, so 8 now points to null: the list is 4 → 8. (15 was removed, not 8.)' },
      { q: 'What is the worst-case cost of searching for a value in a list of n nodes?', options: ['O(1)', 'O(log n)', 'O(n log n)', 'O(n)'], answer: 3, explain: 'There is no index or ordering to exploit, so in the worst case every node is visited.' },
      { q: 'Which loop condition stops <i>on</i> the last node (so you can append after it)?', options: ['while cur != null', 'while cur.next != null', 'while cur.next.next != null', 'for i in range(n+1)'], answer: 1, explain: 'cur.next != null becomes false exactly when cur is the last node. while cur != null would run past the end and leave cur null.' },
      { q: 'What does a dummy (sentinel) node before the head buy you?', options: ['Faster search', 'Random access', 'Deleting or inserting at the head needs no special case', 'It removes the need for null at the end'], answer: 2, explain: 'With a dummy, the head always has a predecessor, so the same rewiring code works for every position, including the first.' },
    ],

    problems: [
      { title: 'Design Linked List', url: 'https://leetcode.com/problems/design-linked-list/', difficulty: 'Medium', note: 'Implement get/addAtHead/addAtTail/addAtIndex/deleteAtIndex. A dummy head removes most edge cases.' },
      { title: 'Remove Linked List Elements', url: 'https://leetcode.com/problems/remove-linked-list-elements/', difficulty: 'Easy', note: 'Delete every node with a value; the head may be deleted too, so use a dummy.' },
      { title: 'Delete Node in a Linked List', url: 'https://leetcode.com/problems/delete-node-in-a-linked-list/', difficulty: 'Medium', note: 'You only get the node itself: copy the next node into it, then bypass the next node.' },
      { title: 'Middle of the Linked List', url: 'https://leetcode.com/problems/middle-of-the-linked-list/', difficulty: 'Easy', note: 'Count first, or use fast/slow pointers (coming up).' },
      { title: 'Remove Nth Node From End of List', url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/', difficulty: 'Medium', note: 'Dummy node plus two pointers n apart.' },
      { title: 'Add Two Numbers', url: 'https://leetcode.com/problems/add-two-numbers/', difficulty: 'Medium', note: 'Walk both lists with a carry; build the result behind a dummy.' },
    ],
  });

  // =====================================================================
  DSA.topic({
    id: 'doubly-linked-list',
    title: 'Doubly Linked List',
    level: 'beginner',
    minutes: 40,
    summary: 'Each node knows both neighbours (prev and next), so a node can be unlinked in O(1) and the list walked in both directions.',
    tags: ['linked list', 'doubly linked', 'pointers', 'LRU'],
    prereqs: ['singly-linked-list'],

    glance: {
      idea: 'A linked list where every node has <b>two</b> arrows, <code>next</code> and <code>prev</code>, plus a <code>tail</code> pointer. You can walk both ways and remove a node without hunting for its neighbour.',
      analogy: 'a train: every carriage is coupled to the one in front and the one behind, so you can walk either way.',
      steps: [
        '<b>Insert head</b>: <code>node.next = head</code>; <code>head.prev = node</code>; <code>head = node</code>.',
        '<b>Insert tail</b>: <code>node.prev = tail</code>; <code>tail.next = node</code>; <code>tail = node</code>.',
        '<b>Unlink x</b>: <code>x.prev.next = x.next</code> and <code>x.next.prev = x.prev</code>.',
        'If x was the head or tail, move <code>head</code> / <code>tail</code> instead.',
        'Empty list: the first node is both head and tail.',
      ],
      when: [
        'Need O(1) removal of a node you already hold (LRU cache: map + doubly linked list).',
        'Need to move backward as well as forward (browser history, text cursor, music playlist).',
        'Need O(1) pop from <b>both</b> ends (deque).',
      ],
      gotchas: [
        'Four links per splice: forgetting one leaves forward and backward walks disagreeing.',
        'Inserting into an empty list: set <b>both</b> head and tail.',
        'Removing the head/tail: update <code>head</code>/<code>tail</code>, and avoid <code>null.next</code>.',
        'Sentinel (dummy) nodes at both ends remove most of these special cases.',
      ],
    },
    story: [
      { title: 'One arrow is not enough', html: `<p class="big">Add a second arrow that points <i>backward</i>.</p><div class="eg">null ⇄ [3] ⇄ [7] ⇄ [1] ⇄ null
        ↑ head        tail ↑</div><p>Each <dfn title="one box in the chain">node</dfn> now knows its neighbour on both sides. We also keep a <b>tail</b> pointer to the last node.</p>` },
      { title: 'Why bother?', html: `<p>In a singly linked list, to delete a node you must <b>find the one before it</b>, by walking from the head.</p><p>In a doubly linked list the node <i>already knows</i> who is before it: <code>node.prev</code>. So deleting a node you hold is instant.</p>` },
      { title: 'Add at the tail', html: `<p>Add 9 after 1. No walking, because we have <code>tail</code>:</p><div class="eg">node.prev = tail     (9 → back to 1)
tail.next = node     (1 → forward to 9)
tail = node</div><p>A singly linked list had to walk the whole chain to find the end.</p>` },
      { title: 'Remove a node', html: `<p>Remove 7 from 3 ⇄ 7 ⇄ 1. Two neighbours must skip over it:</p><div class="eg">7.prev.next = 7.next     (3 → 1)
7.next.prev = 7.prev     (1 → 3)</div><p>If 7 were the head or tail, there is only one neighbour. Move <code>head</code> or <code>tail</code> instead.</p>` },
      { title: 'The price', html: `<p>Every node carries <b>two</b> arrows, so more memory. Every change touches about <b>four</b> links, so more room for bugs.</p><p>The golden rule: if A.next is B, then B.prev must be A. Always.</p>` },
      { title: 'Remember it', html: `<p class="big">“Two arrows per node: walk both ways, delete in O(1).”</p><p>Run <b>Pop tail</b> in the playground. Watch both arrows get fixed.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: a train where every car holds both couplings',
        html: `<p>In a singly linked list each node knows only who comes <i>after</i> it. That is like a one-way street: you cannot ask "who is behind me?". A <b>doubly linked list</b> gives every node two pointers, <code>next</code> and <code>prev</code>, like train cars that are coupled at both ends. You also keep two entry points: <code>head</code> (first car) and <code>tail</code> (last car).</p>
        <p>That small addition changes what is cheap:</p>
        <table><tr><th>Operation</th><th>Singly</th><th>Doubly</th></tr>
        <tr><td>Insert/remove at head</td><td>O(1)</td><td>O(1)</td></tr>
        <tr><td>Insert at tail</td><td>O(n) (O(1) with a tail pointer)</td><td>O(1) (we keep tail)</td></tr>
        <tr><td>Remove the tail</td><td>O(n): need the predecessor</td><td>O(1): <code>tail.prev</code> is right there</td></tr>
        <tr><td>Remove a node you already hold</td><td>O(n): must find predecessor</td><td><b>O(1)</b></td></tr>
        <tr><td>Walk backwards</td><td>impossible</td><td>easy</td></tr>
        <tr><td>Memory per node</td><td>value + 1 pointer</td><td>value + 2 pointers</td></tr></table>`,
      },
      {
        h: 'The invariant that must always hold',
        html: `<p>A doubly linked list is consistent when, for every pair of neighbours A, B:</p>
        <pre>A.next == B   if and only if   B.prev == A</pre>
        <p>plus: <code>head.prev == null</code>, <code>tail.next == null</code>, and an empty list has <code>head == tail == null</code>. Every bug in this topic is a violation of that mirror property. Every insert or delete therefore updates <b>two</b> links per affected boundary, and you should be able to say which of the four pointers each line touches.</p>
        <div class="callout">Mental check after any operation: walk forward writing down values, then walk backward from tail. Both must give the same sequence in opposite order.</div>`,
      },
      {
        h: 'Insert: four pointers, in a safe order',
        html: `<p><b>Insert at head</b> of a list that has a head:</p>
        <ol><li><code>node.next = head</code> (new points forward to the old first node)</li>
        <li><code>head.prev = node</code> (old first node points back to the new one)</li>
        <li><code>head = node</code></li></ol>
        <p>If the list was empty, the node is both <code>head</code> and <code>tail</code>; this is the branch everybody forgets. <b>Insert at tail</b> is the mirror image: <code>node.prev = tail; tail.next = node; tail = node</code>.</p>
        <p><b>Insert between A and B</b> (<code>A.next == B</code>) needs four assignments: <code>node.prev = A; node.next = B; A.next = node; B.prev = node</code>. As long as you set the new node's own two pointers first, the order of the last two does not matter, because nothing is overwritten before it is used.</p>`,
      },
      {
        h: 'Delete: the O(1) unlink',
        html: `<p>Deleting node <code>x</code>, given only <code>x</code> itself:</p>
        <pre>if x.prev != null: x.prev.next = x.next   else: head = x.next
if x.next != null: x.next.prev = x.prev   else: tail = x.prev</pre>
        <p>Read it as: <i>"my predecessor should skip me; my successor should skip me backwards."</i> The two <code>else</code> branches handle x being the first or the last node (or both, when x is the only node: then head and tail both become null).</p>
        <p>This works without any search. That is why caches like <b>LRU</b> pair a hash map (key to node, O(1) lookup) with a doubly linked list (ordered by recency): on every access the node is unlinked from wherever it is and re-inserted at the front, both in O(1). Java's <code>LinkedHashMap</code> and C++ <code>std::list</code> splice work this way.</p>
        <p>In the playground, watch the delete frames: the victim keeps its own arrows, but both neighbours stop pointing at it. Only then is it unreachable.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>List <code>3 ⇄ 7 ⇄ 1</code>, head = 3, tail = 1. Delete 7.</p>
        <table><tr><th>Step</th><th>Action</th><th>Result</th></tr>
        <tr><td>1</td><td>find 7 by walking from head (2 nodes)</td><td>x = node 7</td></tr>
        <tr><td>2</td><td><code>x.prev.next = x.next</code></td><td>3.next = 1</td></tr>
        <tr><td>3</td><td><code>x.next.prev = x.prev</code></td><td>1.prev = 3</td></tr>
        <tr><td>4</td><td>head/tail unchanged (x was in the middle)</td><td>3 ⇄ 1</td></tr></table>
        <p>Now pop the tail (1): <code>tail = tail.prev</code> (3), then <code>tail.next = null</code>. One step, no walking. In a singly linked list this needs a full pass to find the node before the last.</p>`,
      },
      {
        h: 'Sentinels, edge cases, and common bugs',
        html: `<ul><li><b>Two sentinels</b>: keep fake nodes <code>HEAD</code> and <code>TAIL</code> that are never removed, linked <code>HEAD ⇄ ... ⇄ TAIL</code>. Then every real node always has both a predecessor and a successor, and insert/delete never branch on null. Production code and LRU solutions almost always do this. The playground uses null-checks so you can see every branch.</li>
        <li><b>Forgetting the mirror link</b>: updating <code>next</code> but not <code>prev</code> gives a list that works forwards and breaks backwards, a nasty latent bug.</li>
        <li><b>Forgetting head/tail</b>: unlinking the first node but leaving <code>head</code> pointing at it.</li>
        <li><b>Single-node and empty cases</b>: when the list has one node, head and tail are the same node.</li>
        <li><b>Memory</b>: you pay an extra pointer per node, and in C++ you must <code>delete</code> unlinked nodes.</li></ul>`,
      },
      {
        h: 'When to use it, and how to spot it',
        html: `<p>Choose a doubly linked list when you need <b>O(1) removal of an arbitrary node you already hold</b>, or O(1) at both ends plus bidirectional iteration: LRU/LFU caches, browser history (back/forward), text-editor buffers, undo stacks with redo, deque implementations and playlists with previous/next.</p>
        <p>Interview signals: "design a cache with O(1) get and put", "remove a node given only a reference to it", "move to front", "iterate in both directions". If the question mentions both a lookup and an ordering, the answer is usually <b>hash map + doubly linked list</b>. Otherwise a plain array or deque is usually a better engineering choice (cache locality).</p>`,
      },
    ],
    takeaways: [
      'Each node has <code>prev</code> and <code>next</code>; keep <code>head</code> and <code>tail</code>.',
      'Invariant: <code>A.next == B</code> exactly when <code>B.prev == A</code>. Every update touches both directions.',
      'Given a node, unlink it in O(1): predecessor skips it, successor points back past it, fix head/tail at the ends.',
      'Tail insert/delete become O(1); the cost is one more pointer per node and more places to make mistakes.',
      'Hash map + doubly linked list is the canonical O(1) LRU cache.',
    ],

    pseudocode: [
      'insertHead(x):',
      '  node = Node(x); node.next = head; node.prev = null',
      '  if head != null: head.prev = node  else: tail = node',
      '  head = node',
      'insertTail(x):',
      '  node = Node(x); node.prev = tail; node.next = null',
      '  if tail != null: tail.next = node  else: head = node',
      '  tail = node',
      'unlink(node):',
      '  if node.prev != null: node.prev.next = node.next  else: head = node.next',
      '  if node.next != null: node.next.prev = node.prev  else: tail = node.prev',
      'popTail():',
      '  if tail == null: return',
      '  unlink(tail)',
      'find(v):',
      '  cur = head; while cur != null and cur.val != v: cur = cur.next',
      '  return cur',
    ],

    code: {
      python: `
class Node:
    def __init__(self, val):
        self.val = val
        self.prev = None
        self.next = None

class DoublyLinkedList:
    def __init__(self):
        self.head = None
        self.tail = None

    def insert_head(self, x):
        node = Node(x)
        node.next = self.head
        if self.head:
            self.head.prev = node
        else:
            self.tail = node          # list was empty
        self.head = node

    def insert_tail(self, x):
        node = Node(x)
        node.prev = self.tail
        if self.tail:
            self.tail.next = node
        else:
            self.head = node          # list was empty
        self.tail = node

    def unlink(self, node):
        """Remove a node we already hold, in O(1)."""
        if node.prev:
            node.prev.next = node.next
        else:
            self.head = node.next     # node was the head
        if node.next:
            node.next.prev = node.prev
        else:
            self.tail = node.prev     # node was the tail
        node.prev = node.next = None

    def pop_tail(self):
        if self.tail is None:
            return None
        node = self.tail
        self.unlink(node)
        return node.val

    def find(self, v):
        cur = self.head
        while cur and cur.val != v:
            cur = cur.next
        return cur

    def forward(self):
        out, cur = [], self.head
        while cur:
            out.append(cur.val); cur = cur.next
        return out

    def backward(self):
        out, cur = [], self.tail
        while cur:
            out.append(cur.val); cur = cur.prev
        return out

d = DoublyLinkedList()
for x in (3, 7, 1):
    d.insert_tail(x)
d.insert_head(9)
assert d.forward() == [9, 3, 7, 1] and d.backward() == [1, 7, 3, 9]
d.unlink(d.find(7))
assert d.forward() == [9, 3, 1] and d.backward() == [1, 3, 9]
assert d.pop_tail() == 1 and d.forward() == [9, 3]
d.unlink(d.head); d.unlink(d.head)
assert d.head is None and d.tail is None
print("ok")
`,
      java: `
public class DoublyLinkedList {
    static class Node {
        int val;
        Node prev, next;
        Node(int val) { this.val = val; }
    }

    Node head, tail;

    void insertHead(int x) {
        Node node = new Node(x);
        node.next = head;
        if (head != null) head.prev = node; else tail = node; // empty list: node is also tail
        head = node;
    }

    void insertTail(int x) {
        Node node = new Node(x);
        node.prev = tail;
        if (tail != null) tail.next = node; else head = node; // empty list: node is also head
        tail = node;
    }

    // O(1) removal of a node we already hold
    void unlink(Node node) {
        if (node.prev != null) node.prev.next = node.next; else head = node.next;
        if (node.next != null) node.next.prev = node.prev; else tail = node.prev;
        node.prev = node.next = null;
    }

    Integer popTail() {
        if (tail == null) return null;
        Node t = tail;
        unlink(t);
        return t.val;
    }

    Node find(int v) {
        Node cur = head;
        while (cur != null && cur.val != v) cur = cur.next;
        return cur;
    }

    public static void main(String[] args) {
        DoublyLinkedList d = new DoublyLinkedList();
        d.insertTail(3); d.insertTail(7); d.insertTail(1);
        d.insertHead(9);                  // 9 3 7 1
        d.unlink(d.find(7));              // 9 3 1
        System.out.println(d.popTail());  // 1
        for (Node c = d.tail; c != null; c = c.prev) System.out.print(c.val + " "); // 3 9
        System.out.println();
    }
}
`,
      cpp: `
#include <iostream>
using namespace std;

struct Node {
    int val;
    Node *prev = nullptr, *next = nullptr;
    explicit Node(int v) : val(v) {}
};

struct DoublyLinkedList {
    Node *head = nullptr, *tail = nullptr;

    void insertHead(int x) {
        Node* node = new Node(x);
        node->next = head;
        if (head) head->prev = node; else tail = node;   // empty list: node is also tail
        head = node;
    }

    void insertTail(int x) {
        Node* node = new Node(x);
        node->prev = tail;
        if (tail) tail->next = node; else head = node;   // empty list: node is also head
        tail = node;
    }

    // O(1) removal of a node we already hold (caller may delete it afterwards)
    void unlink(Node* node) {
        if (node->prev) node->prev->next = node->next; else head = node->next;
        if (node->next) node->next->prev = node->prev; else tail = node->prev;
        node->prev = node->next = nullptr;
    }

    bool popTail(int& out) {
        if (!tail) return false;
        Node* t = tail;
        out = t->val;
        unlink(t);
        delete t;
        return true;
    }

    Node* find(int v) {
        Node* cur = head;
        while (cur && cur->val != v) cur = cur->next;
        return cur;
    }

    ~DoublyLinkedList() { while (head) { Node* t = head; head = head->next; delete t; } }
};

int main() {
    DoublyLinkedList d;
    d.insertTail(3); d.insertTail(7); d.insertTail(1);
    d.insertHead(9);                 // 9 3 7 1
    Node* n = d.find(7);
    d.unlink(n); delete n;           // 9 3 1
    int x; d.popTail(x);             // x = 1
    for (Node* c = d.tail; c; c = c->prev) cout << c->val << " ";   // 3 9
    cout << endl;
}
`,
    },

    complexity: [
      { label: 'Insert/remove at head or tail', time: 'O(1)', space: 'O(1)' },
      { label: 'Remove a node you hold', time: 'O(1)', space: 'O(1)', note: 'the big win over singly linked' },
      { label: 'Search by value', time: 'O(n)', space: 'O(1)' },
      { label: 'Access i-th', time: 'O(min(i, n-i))', space: 'O(1)', note: 'start from the closer end' },
    ],
    complexityNote: '<p>Space is O(n) with two pointers per node. Remember that "remove by value" is still O(n) because of the search, only "remove this node" is O(1).</p>',

    viz: [
      {
        title: 'Doubly Linked List Playground',
        legend: { current: 'new node being wired in', compare: 'node being checked', found: 'just linked, or found', error: 'about to be unlinked', dim: 'unlinked, unreachable' },
        mode: 'ds',
        inputs: [{ name: 'init', label: 'Initial values (head first)', type: 'numbers', default: '3, 7, 1' }],
        init: ({ init }) => { const a = mk(init.slice(0, 9)); return { a, nid: a.length }; },
        render: (s) => ({
          msg: s.a.length ? `List has ${s.a.length} node(s). Every arrow exists in both directions.` : 'Empty list: head = tail = null.',
          views: [L(s.a, { prev: pchain(s.a), pointers: { head: s.a.length ? s.a[0].id : null, tail: s.a.length ? s.a[s.a.length - 1].id : null } })],
        }),
        ops: [
          {
            label: 'Insert head', arg: { type: 'number', default: '5', label: 'value' },
            run: function* (s, x) {
              if (s.a.length >= 9) throw new Error('Playground limit: 9 nodes.');
              const nn = { id: 'n' + s.nid++, v: x };
              const old = s.a.slice(), h0 = old.length ? old[0].id : null, t0 = old.length ? old[old.length - 1].id : null;
              const nx = chain(old), pv = pchain(old);
              const P = (extra) => ({ head: h0, tail: t0, new: nn.id, ...extra });
              yield { line: 2, msg: `Make a node holding ${x}. Both its arrows point nowhere yet.`, views: [L([nn, ...old], { next: { ...nx, [nn.id]: null }, prev: pv, pointers: P(), states: { [nn.id]: 'current' } })] };
              yield { line: 2, msg: '<code>node.next = head</code>: point the new node forward at the old first node.', views: [L([nn, ...old], { next: { ...nx, [nn.id]: h0 }, prev: pv, pointers: P(), states: { [nn.id]: 'current' }, edgeStates: { [nn.id]: 'found' } })] };
              if (h0) {
                yield { line: 3, msg: '<code>head.prev = node</code>: the old first node now points back at the new one.', views: [L([nn, ...old], { next: { ...nx, [nn.id]: h0 }, prev: { ...pv, [h0]: nn.id }, pointers: P(), states: { [nn.id]: 'current' } })] };
              } else {
                yield { line: 3, msg: 'The list was empty, so the new node is also the <b>tail</b>.', views: [L([nn], { pointers: { new: nn.id, tail: nn.id }, states: { [nn.id]: 'current' } })] };
              }
              s.a.unshift(nn);
              yield { line: 4, msg: '<code>head = node</code>. O(1).', views: [L(s.a, { prev: pchain(s.a), pointers: { head: nn.id, tail: s.a[s.a.length - 1].id }, states: { [nn.id]: 'found' } })] };
            },
          },
          {
            label: 'Insert tail', arg: { type: 'number', default: '9', label: 'value' },
            run: function* (s, x) {
              if (s.a.length >= 9) throw new Error('Playground limit: 9 nodes.');
              const nn = { id: 'n' + s.nid++, v: x };
              const old = s.a.slice(), h0 = old.length ? old[0].id : null, t0 = old.length ? old[old.length - 1].id : null;
              const nx = chain(old), pv = pchain(old);
              const P = () => ({ head: h0, tail: t0, new: nn.id });
              const ord = [...old, nn];
              yield { line: 6, msg: `Make a node holding ${x}. No walking: we already know the tail.`, views: [L(ord, { next: { ...nx, [nn.id]: null }, prev: pv, pointers: P(), states: { [nn.id]: 'current' } })] };
              if (t0) {
                yield { line: 6, msg: '<code>node.prev = tail</code>: point the new node back at the current last node.', views: [L(ord, { next: { ...nx, [nn.id]: null }, prev: { ...pv, [nn.id]: t0 }, pointers: P(), states: { [nn.id]: 'current' } })] };
                yield { line: 7, msg: '<code>tail.next = node</code>: the old last node points forward to the new one.', views: [L(ord, { next: { ...nx, [t0]: nn.id, [nn.id]: null }, prev: { ...pv, [nn.id]: t0 }, pointers: P(), states: { [nn.id]: 'current' }, edgeStates: { [t0]: 'found' } })] };
              } else {
                yield { line: 7, msg: 'The list was empty, so the new node is also the <b>head</b>.', views: [L([nn], { pointers: { new: nn.id, head: nn.id }, states: { [nn.id]: 'current' } })] };
              }
              s.a.push(nn);
              yield { line: 8, msg: '<code>tail = node</code>. O(1), where a singly linked list needed a walk.', views: [L(s.a, { prev: pchain(s.a), pointers: { head: s.a[0].id, tail: nn.id }, states: { [nn.id]: 'found' } })] };
            },
          },
          {
            label: 'Delete value', arg: { type: 'number', default: '7', label: 'value' },
            run: function* (s, x) {
              if (!s.a.length) { yield { line: 16, msg: 'List is empty: nothing to delete.', views: [L([], {})] }; return; }
              const hid = () => s.a[0].id, tid = () => s.a[s.a.length - 1].id;
              let i = 0;
              yield { line: 16, msg: 'First find the node: cur = head.', views: [L(s.a, { prev: pchain(s.a), pointers: { head: hid(), tail: tid(), cur: hid() }, states: { [hid()]: 'current' } })] };
              while (i < s.a.length && s.a[i].v !== x) {
                yield { line: 16, msg: `${s.a[i].v} is not ${x}; advance.`, views: [L(s.a, { prev: pchain(s.a), pointers: { head: hid(), tail: tid(), cur: s.a[i].id }, states: { [s.a[i].id]: 'compare' } })] };
                i++;
              }
              if (i >= s.a.length) { yield { line: 17, msg: `Reached the end: ${x} is not in the list. Nothing to unlink.`, views: [L(s.a, { prev: pchain(s.a), pointers: { head: hid(), tail: tid() } })] }; return; }
              yield* unlink(s, i);
            },
          },
          {
            label: 'Pop tail',
            run: function* (s) {
              if (!s.a.length) { yield { line: 13, msg: 'tail is null: the list is empty, nothing to pop.', views: [L([], {})] }; return; }
              yield { line: 14, msg: 'The tail is known directly, so no search is needed. Unlink it.', views: [L(s.a, { prev: pchain(s.a), pointers: { head: s.a[0].id, tail: s.a[s.a.length - 1].id }, states: { [s.a[s.a.length - 1].id]: 'error' } })] };
              yield* unlink(s, s.a.length - 1);
            },
          },
          {
            label: 'Search', arg: { type: 'number', default: '1', label: 'value' },
            run: function* (s, x) {
              if (!s.a.length) { yield { line: 16, msg: 'Empty list: not found.', views: [L([], {})] }; return; }
              for (let i = 0; i < s.a.length; i++) {
                const hit = s.a[i].v === x;
                yield { line: 16, msg: hit ? `${s.a[i].v} equals ${x}: found at index ${i}.` : `${s.a[i].v} is not ${x}; move on.`, views: [L(s.a, { prev: pchain(s.a), pointers: { head: s.a[0].id, tail: s.a[s.a.length - 1].id, cur: s.a[i].id }, states: { [s.a[i].id]: hit ? 'found' : 'compare' } })] };
                if (hit) return;
              }
              yield { line: 17, msg: `cur is null: ${x} not found after ${s.a.length} comparisons.`, views: [L(s.a, { prev: pchain(s.a), pointers: { head: s.a[0].id, tail: s.a[s.a.length - 1].id } })] };
            },
          },
        ],
      },
    ],

    quiz: [
      { q: 'Which operation becomes O(1) in a doubly linked list (with head and tail) but is O(n) in a singly linked list with only a head?', options: ['Insert at head', 'Search by value', 'Remove the tail node', 'Traverse forward'], answer: 2, explain: 'tail.prev gives the new tail directly. A singly linked list must walk from head to find the node before the tail.' },
      { q: 'Delete node x (an interior node). Which pair of assignments is correct?', options: ['x.prev.next = x.next; x.next.prev = x.prev', 'x.next.next = x.prev; x.prev.prev = x.next', 'x.prev = x.next; x.next = x.prev', 'head = x.next; tail = x.prev'], answer: 0, explain: 'The predecessor must skip forward over x and the successor must skip backward over x. The head/tail updates only apply if x is at an end.' },
      { q: 'List 1 ⇄ 2 ⇄ 3 with head=1, tail=3. You run <code>tail = tail.prev; tail.next = null</code>. What is the list?', options: ['1 ⇄ 2 ⇄ 3', '1 ⇄ 2', '2 ⇄ 3', 'empty'], answer: 1, explain: 'tail becomes node 2, and 2.next = null cuts off node 3.' },
      { q: 'What invariant must hold between neighbours A and B?', options: ['A.val &lt; B.val', 'A.next == B if and only if B.prev == A', 'A.prev == B.prev', 'head == tail'], answer: 1, explain: 'The forward and backward links must mirror each other, otherwise forward and backward traversals disagree.' },
      { q: 'You insert into an <i>empty</i> doubly linked list. What must the new node become?', options: ['Only the head', 'Only the tail', 'Both head and tail', 'Neither, it is a sentinel'], answer: 2, explain: 'A one-node list has head == tail == that node. Forgetting to set tail is the classic bug.' },
      { q: 'An LRU cache needs O(1) get and O(1) put/evict. The standard design is…', options: ['Sorted array + binary search', 'Singly linked list only', 'Hash map + doubly linked list', 'Two stacks'], answer: 2, explain: 'The map finds a node in O(1); the doubly linked list lets us unlink it and move it to the front in O(1) because each node knows its predecessor.' },
      { q: 'What is the extra cost of a doubly linked list compared to a singly linked one?', options: ['O(n) more time per operation', 'One extra pointer per node and more links to keep consistent', 'It cannot be traversed forward', 'Search becomes O(n²)'], answer: 1, explain: 'Asymptotic times are unchanged or better; you pay in memory (a second pointer per node) and in bug surface (four links per splice).' },
    ],

    problems: [
      { title: 'Design Browser History', url: 'https://leetcode.com/problems/design-browser-history/', difficulty: 'Medium', note: 'A doubly linked list (or two stacks) with a current pointer.' },
      { title: 'Design Linked List', url: 'https://leetcode.com/problems/design-linked-list/', difficulty: 'Medium', note: 'Implement it with prev/next and two sentinels.' },
      { title: 'LRU Cache', url: 'https://leetcode.com/problems/lru-cache/', difficulty: 'Medium', note: 'Hash map from key to node + doubly linked list with sentinels; move to front on every access.' },
      { title: 'Design Circular Deque', url: 'https://leetcode.com/problems/design-circular-deque/', difficulty: 'Medium', note: 'Both ends O(1); a DLL or a ring buffer.' },
      { title: 'Flatten a Multilevel Doubly Linked List', url: 'https://leetcode.com/problems/flatten-a-multilevel-doubly-linked-list/', difficulty: 'Medium', note: 'Splice child lists in; do not forget to fix the prev pointers.' },
      { title: 'LFU Cache', url: 'https://leetcode.com/problems/lfu-cache/', difficulty: 'Hard', note: 'A DLL per frequency bucket plus a min-frequency counter.' },
    ],
  });

  // unlink the node at index i of s.a (doubly linked list), yielding frames for lines 9-11
  function* unlink(s, i) {
    const a = s.a, node = a[i], p = a[i - 1] || null, q = a[i + 1] || null;
    const nx = chain(a), pv = pchain(a);
    const H = () => (p ? a[0].id : q ? q.id : null), T = () => (q ? a[a.length - 1].id : p ? p.id : null);
    yield { line: 9, msg: `Unlink the node holding ${node.v}. It has ${p ? 'a predecessor' : 'no predecessor (it is the head)'} and ${q ? 'a successor' : 'no successor (it is the tail)'}.`, views: [L(a, { prev: pv, pointers: { head: a[0].id, tail: a[a.length - 1].id }, states: { [node.id]: 'error' } })] };
    if (p) nx[p.id] = q ? q.id : null;
    yield { line: 10, msg: p ? `<code>node.prev.next = node.next</code>: ${p.v} now points forward past the victim.` : '<code>head = node.next</code>: the victim was the head.', views: [L(a, { next: nx, prev: pv, pointers: { head: p ? a[0].id : (q ? q.id : null), tail: a[a.length - 1].id }, states: { [node.id]: 'error' }, edgeStates: p ? { [p.id]: 'found' } : {} })] };
    if (q) { if (p) pv[q.id] = p.id; else delete pv[q.id]; }
    yield { line: 11, msg: q ? `<code>node.next.prev = node.prev</code>: ${q.v} now points backward past the victim.` : '<code>tail = node.prev</code>: the victim was the tail.', views: [L(a, { next: nx, prev: pv, pointers: { head: H(), tail: T() }, states: { [node.id]: 'dim' } })] };
    a.splice(i, 1);
    yield { line: 11, msg: 'Nothing points to it from either side. The list is whole again.', views: [L(a, { prev: pchain(a), pointers: { head: a.length ? a[0].id : null, tail: a.length ? a[a.length - 1].id : null } })] };
  }

  // =====================================================================
  DSA.topic({
    id: 'reverse-linked-list',
    title: 'Reversing a Linked List',
    level: 'beginner',
    minutes: 45,
    summary: 'Flip every next pointer using three variables (prev, cur, nxt): O(n) time, O(1) space, and the building block of a dozen interview problems.',
    tags: ['linked list', 'pointers', 'in-place', 'recursion'],
    prereqs: ['singly-linked-list'],

    glance: {
      idea: 'Flip every arrow so it points backward. Walk the list once with <code>prev</code> and <code>cur</code>, saving <code>cur.next</code> <b>before</b> flipping. Return <code>prev</code> as the new head.',
      analogy: 'a line of people each holding the shoulder of the person ahead. One by one, each turns around and holds the person behind instead.',
      steps: [
        'Start with <code>prev = null</code>, <code>cur = head</code>.',
        'Save the next node: <code>nxt = cur.next</code>.',
        'Flip the arrow: <code>cur.next = prev</code>.',
        'Slide forward: <code>prev = cur</code>, <code>cur = nxt</code>.',
        'Repeat until <code>cur</code> is null. Return <code>prev</code>.',
        'Recursive version: reverse the rest, then <code>head.next.next = head</code>, <code>head.next = null</code>.',
      ],
      when: [
        '"Reverse a linked list" or "reverse in place", O(1) extra space.',
        'Palindrome list: find the middle, reverse the second half, compare.',
        'Reorder list, add two numbers stored in reverse, reverse in groups of k.',
        'Reverse only positions left..right: use a dummy node and pluck-to-front.',
      ],
      gotchas: [
        'Save <code>nxt</code> <b>before</b> <code>cur.next = prev</code>, or you lose the rest of the list.',
        'Return <code>prev</code>, not <code>cur</code> (which is null at the end).',
        'Recursion: forgetting <code>head.next = null</code> makes a cycle.',
        'Recursion uses O(n) stack; the loop uses O(1).',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Turn every arrow around.</p><div class="eg">before:  1 → 2 → 3 → null
after:   null ← 1 ← 2 ← 3      (head is now 3)</div><p>We change the arrows, not the values. One walk, no extra list.</p>` },
      { title: 'Two helpers: prev and cur', html: `<p><b>cur</b> is the node we are fixing. <b>prev</b> is the node just before it, which cur will point to after the flip.</p><div class="eg">prev = null     cur = 1
null    1 → 2 → 3</div><p>The first node has nothing before it, so prev starts as <code>null</code>.</p>` },
      { title: 'The trap: remember the next node', html: `<p>A node has only one <code>next</code> arrow. If we flip it, we forget where the rest of the list is!</p><div class="eg">nxt = cur.next      ← save it first
cur.next = prev     ← now flip</div><p>Save, flip, move on. In that order.</p>` },
      { title: 'One full loop', html: `<div class="eg">start     null  [1]→2→3
step 1    1→null   cur=2   prev=1
step 2    2→1→null cur=3   prev=2
step 3    3→2→1    cur=null prev=3</div><p>When cur falls off the end, <b>prev</b> is the new head.</p>` },
      { title: 'The recursive way', html: `<p>Trust a helper to reverse everything <i>after</i> the head. Then fix the last link:</p><div class="eg">1 → [2 → 3] reversed = 1 → 2 ← 3
head.next.next = head     (2 → 1)
head.next = null          (1 → null)</div><p>Same result, but it stacks up n calls: O(n) memory.</p>` },
      { title: 'Cost and spotting it', html: `<p>Each node is touched once: <b>n steps</b>, and only 3 variables: O(1) space.</p><p class="big">“Save next, flip, slide. Return prev.”</p><p>Watch the loop in the first visualizer.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: turn every arrow around',
        html: `<p>To reverse <code>1 → 2 → 3 → 4 → null</code> you do not move any values. You only flip each arrow so the picture becomes <code>null ← 1 ← 2 ← 3 ← 4</code>, and then call node 4 the new head. Node 1, formerly the head, becomes the tail and points at null.</p>
        <p>The difficulty is mechanical: a node has exactly <b>one</b> next pointer, and the moment you flip it to point backwards you have thrown away your only way forward. So before flipping you must remember the old next. That is the entire algorithm: <i>save, flip, step</i>.</p>
        <p>We need three roles, hence three variables:</p>
        <ul><li><code>prev</code>: the head of the already-reversed part (starts as null: nothing is reversed yet)</li>
        <li><code>cur</code>: the node we are about to flip</li>
        <li><code>nxt</code>: a saved copy of <code>cur.next</code>, so we do not lose the unreversed rest</li></ul>`,
      },
      {
        h: 'The iterative algorithm',
        html: `<pre>prev = null; cur = head
while cur != null:
    nxt = cur.next      // 1. save the way forward
    cur.next = prev     // 2. flip the arrow
    prev = cur          // 3. grow the reversed part
    cur = nxt           // 4. step into the unreversed part
return prev             // prev is the new head</pre>
        <p>Trace on <code>1 → 2 → 3</code>:</p>
        <table><tr><th>Iteration</th><th>prev</th><th>cur</th><th>nxt</th><th>after flip</th></tr>
        <tr><td>start</td><td>null</td><td>1</td><td></td><td>1→2→3</td></tr>
        <tr><td>1</td><td>null → 1</td><td>1 → 2</td><td>2</td><td>1→null, 2→3</td></tr>
        <tr><td>2</td><td>1 → 2</td><td>2 → 3</td><td>3</td><td>2→1→null, 3</td></tr>
        <tr><td>3</td><td>2 → 3</td><td>3 → null</td><td>null</td><td>3→2→1→null</td></tr></table>
        <p>When <code>cur</code> is null the loop ends and <code>prev</code> sits on the last node processed, which is the new head. Returning <code>head</code> instead of <code>prev</code> is the single most common mistake: the old head is now the tail.</p>`,
      },
      {
        h: 'Why it is correct: the loop invariant',
        html: `<p>At the top of every iteration:</p>
        <ul><li>the nodes from the original head up to (but excluding) <code>cur</code> form a correctly reversed list that starts at <code>prev</code> and ends in null;</li>
        <li>the nodes from <code>cur</code> onward are untouched and still form the original chain;</li>
        <li>those two lists are disjoint and together contain every node.</li></ul>
        <p><b>Initially</b> the reversed part is empty (<code>prev = null</code>) and everything is untouched. <b>Each step</b> moves one node from the front of the untouched part to the front of the reversed part: pointing <code>cur.next</code> at <code>prev</code> puts it in front. <b>At the end</b> the untouched part is empty, so the reversed part is the entire list. This is exactly the same as moving cards one at a time from the top of one pile onto another pile: the order flips automatically.</p>
        <p>Every node is processed once with O(1) work, so the time is O(n); only three pointer variables are used, so space is O(1).</p>`,
      },
      {
        h: 'The recursive version',
        html: `<pre>reverse(head):
    if head == null or head.next == null: return head
    p = reverse(head.next)      // reverses everything after head; returns the new head
    head.next.next = head       // the node after head must now point back at head
    head.next = null            // head becomes the tail
    return p                    // same new head for every level</pre>
        <p>Trust the recursion: assume <code>reverse(head.next)</code> hands back a correctly reversed list of the rest. After that call, <code>head.next</code> still points at what is now the <i>tail</i> of that reversed rest. Setting <code>head.next.next = head</code> appends <code>head</code> after it. Then <code>head.next = null</code> cuts the old forward link, which would otherwise form a 2-cycle. Forget that line and you get an infinite loop when you print the list.</p>
        <p>Same O(n) time, but O(n) space for the call stack, so a list of a million nodes may overflow in Python or Java. Interviewers often ask for both versions; the iterative one is the safe default. The second visualizer tab shows the call stack growing and shrinking.</p>`,
      },
      {
        h: 'Edge cases and bugs',
        html: `<ul><li><b>Empty list</b>: loop does not run, <code>prev</code> is null, which is the correct answer.</li>
        <li><b>One node</b>: <code>cur.next = null</code>, new head is the same node.</li>
        <li><b>Flipping before saving</b>: <code>cur.next = prev</code> then <code>nxt = cur.next</code> reads the wrong value; you will loop forever or drop nodes.</li>
        <li><b>Forgetting the new tail's null</b>: in the recursive version, skipping <code>head.next = null</code> leaves a cycle. In the iterative version this is automatic, because the first node gets <code>prev = null</code>.</li>
        <li><b>Returning the old head</b>: after reversal it points at the tail.</li>
        <li><b>Mutation</b>: reversal is in place; if the caller still holds the old head, it now sees a one-element list.</li></ul>`,
      },
      {
        h: 'Variants you will meet',
        html: `<ul><li><b>Reverse between positions left..right</b> (third tab): walk to the node before the segment, then repeatedly "pluck the node after <code>cur</code> and re-insert it right after <code>prev</code>". A dummy node handles left = 1.</li>
        <li><b>Reverse in groups of k</b>: reverse each block of k nodes with the same loop, reconnect blocks, and leave a short final block alone.</li>
        <li><b>Swap nodes in pairs</b>: reversing groups of 2.</li>
        <li><b>Palindrome list</b>: find the middle (fast/slow), reverse the second half, compare the halves, optionally restore.</li>
        <li><b>Reorder list</b>: middle, reverse second half, interleave.</li>
        <li><b>Add two numbers (digits in forward order)</b>: reverse both, add, reverse the result.</li></ul>`,
      },
      {
        h: 'Spotting it',
        html: `<p>The words "reverse", "in place", "O(1) extra space", "second half", "from the end", or "palindrome" on a linked-list problem mean: you will probably reverse something. The three-pointer dance is muscle memory worth building: write it on paper once for 1 → 2 → 3 and you will never forget it. Also practise saying out loud which of the four lines you are on when stepping through a debugger, because that is what interviewers listen for.</p>`,
      },
    ],
    takeaways: [
      'Reversing = flipping every arrow; no values move.',
      'Order inside the loop: <b>save</b> next, <b>flip</b>, advance prev, advance cur. Return <code>prev</code>.',
      'Loop invariant: nodes before <code>cur</code> are already reversed (starting at prev); nodes from <code>cur</code> are untouched.',
      'Iterative is O(n) time and O(1) space; recursive is O(n) space due to the call stack.',
      'Reversing a sublist, reversing halves and k-groups all reuse this core.',
    ],

    pseudocode: [
      'prev = null; cur = head',
      'while cur != null:',
      '  nxt = cur.next        // save the way forward',
      '  cur.next = prev       // flip the arrow',
      '  prev = cur            // grow the reversed part',
      '  cur = nxt             // step into the rest',
      'return prev             // new head',
    ],

    code: {
      python: `
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def reverse_iterative(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next      # save
        cur.next = prev     # flip
        prev = cur          # advance prev
        cur = nxt           # advance cur
    return prev             # new head

def reverse_recursive(head):
    if head is None or head.next is None:
        return head
    p = reverse_recursive(head.next)   # reverse the rest, p is its new head
    head.next.next = head              # node after head points back at head
    head.next = None                   # head is the new tail
    return p

def build(vals):
    dummy = cur = ListNode()
    for v in vals:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next

def to_list(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

assert to_list(reverse_iterative(build([1, 2, 3, 4]))) == [4, 3, 2, 1]
assert to_list(reverse_recursive(build([1, 2, 3, 4]))) == [4, 3, 2, 1]
assert to_list(reverse_iterative(build([]))) == []
assert to_list(reverse_iterative(build([7]))) == [7]
print("ok")
`,
      java: `
public class ReverseList {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
    }

    static ListNode reverseIterative(ListNode head) {
        ListNode prev = null, cur = head;
        while (cur != null) {
            ListNode nxt = cur.next;   // save
            cur.next = prev;           // flip
            prev = cur;                // advance prev
            cur = nxt;                 // advance cur
        }
        return prev;                   // new head
    }

    static ListNode reverseRecursive(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode p = reverseRecursive(head.next); // p = new head of the reversed rest
        head.next.next = head;                    // node after head points back at head
        head.next = null;                         // head is the new tail
        return p;
    }

    public static void main(String[] args) {
        ListNode head = new ListNode(1);
        head.next = new ListNode(2);
        head.next.next = new ListNode(3);
        ListNode r = reverseIterative(head);      // 3 2 1
        for (ListNode c = r; c != null; c = c.next) System.out.print(c.val + " ");
        System.out.println();
        r = reverseRecursive(r);                  // back to 1 2 3
        for (ListNode c = r; c != null; c = c.next) System.out.print(c.val + " ");
        System.out.println();
    }
}
`,
      cpp: `
#include <iostream>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int v) : val(v), next(nullptr) {}
};

ListNode* reverseIterative(ListNode* head) {
    ListNode *prev = nullptr, *cur = head;
    while (cur) {
        ListNode* nxt = cur->next;   // save
        cur->next = prev;            // flip
        prev = cur;                  // advance prev
        cur = nxt;                   // advance cur
    }
    return prev;                     // new head
}

ListNode* reverseRecursive(ListNode* head) {
    if (!head || !head->next) return head;
    ListNode* p = reverseRecursive(head->next);  // new head of reversed rest
    head->next->next = head;                     // node after head points back at head
    head->next = nullptr;                        // head is the new tail
    return p;
}

int main() {
    ListNode* head = new ListNode(1);
    head->next = new ListNode(2);
    head->next->next = new ListNode(3);
    head = reverseIterative(head);               // 3 2 1
    head = reverseRecursive(head);               // 1 2 3
    for (ListNode* c = head; c; c = c->next) cout << c->val << " ";
    cout << endl;
    while (head) { ListNode* t = head; head = head->next; delete t; }
}
`,
    },

    complexity: [
      { label: 'Iterative', time: 'O(n)', space: 'O(1)', note: 'three pointers' },
      { label: 'Recursive', time: 'O(n)', space: 'O(n)', note: 'call stack depth n' },
      { label: 'Copy to array, reverse, rebuild', time: 'O(n)', space: 'O(n)', note: 'works, but not in place' },
    ],
    complexityNote: '<p>Each node is visited exactly once and gets one pointer assignment. Recursion adds a stack frame per node, which can overflow on very long lists.</p>',

    viz: [
      {
        title: 'Iterative reverse',
        legend: { current: 'cur: node to flip next', frontier: 'nxt: saved next node', swap: 'arrow just flipped', done: 'already reversed', found: 'final reversed list' },
        inputs: [{ name: 'vals', label: 'List values (head first)', type: 'numbers', default: '1, 2, 3, 4, 5' }],
        presets: [
          { label: 'One node', values: { vals: '7' } },
          { label: 'Two nodes', values: { vals: '4, 9' } },
          { label: 'Eight nodes', values: { vals: '10, 20, 30, 40, 50, 60, 70, 80' } },
        ],
        random: () => ({ vals: util.randArray(util.randInt(3, 8), 1, 99).join(', ') }),
        run: function* ({ vals }) {
          parseVals(vals);
          const nodes = mk(vals), id = (i) => (i === null ? null : nodes[i].id);
          const nx = chain(nodes);
          const nextOf = (i) => (i + 1 < nodes.length ? i + 1 : null);
          let prev = null, cur = 0;
          const done = {};
          const V = (extra = {}, ptr = {}) => [L(nodes, { next: nx, pointers: { prev: id(prev), cur: id(cur), ...ptr }, states: { ...done, ...extra } })];
          yield { line: 1, msg: 'Nothing is reversed yet: <code>prev = null</code>, <code>cur = head</code>.', vars: { prev: 'null', cur: vals[0] }, views: V({ [nodes[0].id]: 'current' }) };
          while (cur !== null) {
            const nxt = nextOf(cur);
            yield { line: 3, msg: `<b>Remember</b> the next node (<code>nxt = cur.next</code>), or we would lose ${nxt === null ? 'the end' : vals[nxt]} after the flip.`, vars: { prev: prev === null ? 'null' : vals[prev], cur: vals[cur], nxt: nxt === null ? 'null' : vals[nxt] }, views: V({ [nodes[cur].id]: 'current', ...(nxt !== null ? { [nodes[nxt].id]: 'frontier' } : {}) }, { nxt: id(nxt) }) };
            nx[nodes[cur].id] = prev === null ? null : nodes[prev].id;
            yield { line: 4, msg: `<b>Flip</b>: <code>cur.next = prev</code>. ${vals[cur]} now points ${prev === null ? 'to null (it will be the new tail)' : 'back at ' + vals[prev]}.`, vars: { prev: prev === null ? 'null' : vals[prev], cur: vals[cur], nxt: nxt === null ? 'null' : vals[nxt] }, views: V({ [nodes[cur].id]: 'swap', ...(nxt !== null ? { [nodes[nxt].id]: 'frontier' } : {}) }, { nxt: id(nxt) }) };
            done[nodes[cur].id] = 'done';
            prev = cur;
            yield { line: 5, msg: `<code>prev = cur</code>: the reversed part now starts at ${vals[prev]}.`, vars: { prev: vals[prev], cur: vals[cur], nxt: nxt === null ? 'null' : vals[nxt] }, views: V({}, { nxt: id(nxt) }) };
            cur = nxt;
            yield { line: 6, msg: cur === null ? 'No nodes left to flip, so the loop ends.' : `Move on to the next node to flip: ${vals[cur]}.`, vars: { prev: vals[prev], cur: cur === null ? 'null' : vals[cur] }, views: V(cur !== null ? { [nodes[cur].id]: 'current' } : {}) };
          }
          const out = []; let p = prev; while (p !== null) { out.push(vals[p]); const t = nx[nodes[p].id]; p = t === null ? null : nodes.findIndex((n) => n.id === t); }
          const rev = mk(out, 'r');
          yield { line: 7, msg: `Return <code>prev</code> (${vals[prev]}) as the new head. The list now reads: <b>${out.join(' → ')}</b>.`, vars: { result: out.join(', ') }, views: [L(nodes, { next: nx, pointers: { head: nodes[prev].id }, states: done, label: 'Pointers after the loop' }), L(rev, { pointers: { head: rev[0].id }, states: Object.fromEntries(rev.map((r) => [r.id, 'found'])), label: 'The same list, redrawn from the new head' })] };
        },
      },
      {
        title: 'Recursive reverse (call stack)',
        legend: { current: 'node this call is handling', frontier: 'next node, sent to recursion', compare: 'tail of the reversed rest', swap: 'two nodes pointing at each other', done: 'finished, now the end', found: 'base case / result' },
        inputs: [{ name: 'vals', label: 'List values (head first)', type: 'numbers', default: '1, 2, 3, 4' }],
        presets: [{ label: 'Two nodes', values: { vals: '5, 8' } }, { label: 'Six nodes', values: { vals: '1, 2, 3, 4, 5, 6' } }],
        random: () => ({ vals: util.randArray(util.randInt(3, 6), 1, 99).join(', ') }),
        pseudocode: [
          'reverse(head):',
          '  if head == null or head.next == null: return head',
          '  p = reverse(head.next)      // reverse the rest first',
          '  head.next.next = head       // node after head points back',
          '  head.next = null            // head becomes the tail',
          '  return p                    // new head, same at every level',
        ],
        run: function* ({ vals }) {
          parseVals(vals, 9);
          const n = vals.length, nodes = mk(vals), nx = chain(nodes), stack = [], done = {};
          const V = (ptr, st = {}) => [L(nodes, { next: nx, pointers: ptr, states: { ...done, ...st } }), { kind: 'stack', label: 'Call stack (top = most recent call)', items: stack.slice() }];
          function* rec(i) {
            stack.push(`reverse(${vals[i]})`);
            yield { line: 2, msg: i === n - 1 ? `Call <code>reverse(${vals[i]})</code>: <code>head.next</code> is null, so this is the last node: the <b>base case</b>, where recursion stops.` : `Call <code>reverse(${vals[i]})</code>: more nodes follow, so reverse the rest first.`, vars: { head: vals[i] }, views: V({ head: nodes[i].id }, { [nodes[i].id]: 'current' }) };
            if (i === n - 1) {
              yield { line: 2, msg: `Base case returns ${vals[i]}: the last node is the new head of the whole list.`, vars: { head: vals[i], returns: vals[i] }, views: V({ head: nodes[i].id, p: nodes[i].id }, { [nodes[i].id]: 'found' }) };
              stack.pop();
              return i;
            }
            yield { line: 3, msg: `Ask <code>reverse</code> to handle the rest, starting at ${vals[i + 1]}. We wait here until it answers.`, vars: { head: vals[i] }, views: V({ head: nodes[i].id }, { [nodes[i].id]: 'current', [nodes[i + 1].id]: 'frontier' }) };
            const p = yield* rec(i + 1);
            yield { line: 3, msg: `Back in <code>reverse(${vals[i]})</code>: the rest (from ${vals[i + 1]} onward) is reversed. Its new head is <code>p</code> = ${vals[p]}; ${vals[i + 1]} is its last node.`, vars: { head: vals[i], p: vals[p] }, views: V({ head: nodes[i].id, p: nodes[p].id }, { [nodes[i].id]: 'current', [nodes[i + 1].id]: 'compare' }) };
            nx[nodes[i + 1].id] = nodes[i].id;
            yield { line: 4, msg: `<code>head.next.next = head</code>: ${vals[i + 1]} now points back at ${vals[i]}. (For a moment ${vals[i]} and ${vals[i + 1]} point at each other.)`, vars: { head: vals[i], p: vals[p] }, views: V({ head: nodes[i].id, p: nodes[p].id }, { [nodes[i].id]: 'swap', [nodes[i + 1].id]: 'swap' }) };
            nx[nodes[i].id] = null;
            done[nodes[i].id] = 'done';
            yield { line: 5, msg: `<code>head.next = null</code>: cut the old forward link. ${vals[i]} is the end for now; the call above will attach to it.`, vars: { head: vals[i], p: vals[p] }, views: V({ head: nodes[i].id, p: nodes[p].id }, { [nodes[i].id]: 'done' }) };
            yield { line: 6, msg: `Hand back <code>p</code> = ${vals[p]}: every level passes up the same new head.`, vars: { returns: vals[p] }, views: V({ head: nodes[i].id, p: nodes[p].id }, { [nodes[p].id]: 'found' }) };
            stack.pop();
            return p;
          }
          const p = yield* rec(0);
          yield { line: 6, msg: `The stack is empty. The new head is ${vals[p]}: ${vals.slice().reverse().join(' → ')}. The stack grew ${n} calls deep (O(n) memory).`, vars: { result: vals.slice().reverse().join(', ') }, views: V({ head: nodes[p].id }, Object.fromEntries(nodes.map((x) => [x.id, 'found']))) };
        },
      },
      {
        title: 'Reverse sublist [left, right]',
        legend: { current: 'prev: just before the segment', compare: 'cur: stays in place', swap: 'node being moved', found: 'node placed at the front', done: 'outside the segment', dim: 'dummy helper node' },
        inputs: [
          { name: 'vals', label: 'List values (head first)', type: 'numbers', default: '1, 2, 3, 4, 5, 6' },
          { name: 'left', label: 'left (1-based)', type: 'number', default: '2' },
          { name: 'right', label: 'right (1-based)', type: 'number', default: '5' },
        ],
        presets: [{ label: 'From the head', values: { vals: '1, 2, 3, 4, 5', left: '1', right: '3' } }, { label: 'Whole list', values: { vals: '1, 2, 3, 4', left: '1', right: '4' } }],
        random: () => { const n = util.randInt(5, 8), l = util.randInt(1, n - 2), r = util.randInt(l + 1, n); return { vals: util.randArray(n, 1, 99).join(', '), left: String(l), right: String(r) }; },
        pseudocode: [
          'dummy.next = head; prev = dummy',
          'repeat left-1 times: prev = prev.next      // stand before the segment',
          'cur = prev.next                            // cur = first node of segment',
          'repeat right-left times:',
          '  move = cur.next                         // node to pluck',
          '  cur.next = move.next                    // cut it out',
          '  move.next = prev.next                   // point it at the current segment front',
          '  prev.next = move                        // insert it at the front',
          'return dummy.next',
        ],
        run: function* ({ vals, left, right }) {
          parseVals(vals, 10);
          const n = vals.length;
          if (!Number.isInteger(left) || !Number.isInteger(right) || left < 1 || right > n || left > right) throw new Error(`Need 1 <= left <= right <= ${n}.`);
          const nodes = [{ id: 'd', v: 'D' }, ...mk(vals)], nx = chain(nodes);
          const by = Object.fromEntries(nodes.map((x) => [x.id, x]));
          const trav = (extra) => { const o = []; let c = 'd'; while (c) { o.push(by[c]); c = nx[c]; } if (extra && !o.includes(by[extra.id])) { const k = o.findIndex((q) => q.id === extra.after); o.splice(k + 1, 0, by[extra.id]); } return o; };
          const val = (id) => (id === null ? 'null' : by[id].v);
          let prev = 'd', cur = null, move = null;
          const V = (st = {}, ptr = {}, extra) => { const order = trav(extra); return [L(order, { next: nx, pointers: { prev, ...(cur ? { cur } : {}), ...ptr }, states: { d: 'dim', ...st } })]; };
          yield { line: 1, msg: 'Add a helper node <b>D</b> before the head, so even left = 1 needs no special case. <code>prev = dummy</code>.', views: V({}, {}) };
          for (let k = 1; k < left; k++) { prev = nx[prev]; yield { line: 2, msg: `Move prev forward (${k} of ${left - 1}): prev = ${val(prev)}. We want prev to stand just before position ${left}.`, vars: { prev: val(prev) }, views: V({ [prev]: 'current' }) }; }
          cur = nx[prev];
          yield { line: 3, msg: `<code>cur = prev.next</code> = ${val(cur)}: the first node of the segment. cur stays on this node while other nodes get moved in front of it.`, vars: { prev: val(prev), cur: val(cur) }, views: V({ [prev]: 'current', [cur]: 'compare' }) };
          for (let k = 0; k < right - left; k++) {
            move = nx[cur];
            yield { line: 5, msg: `<code>move = cur.next</code> = ${val(move)}: the node we will pluck and put at the front of the segment.`, vars: { prev: val(prev), cur: val(cur), move: val(move) }, views: V({ [move]: 'swap', [cur]: 'compare' }, { move }) };
            const after = nx[move];
            nx[cur] = after;
            yield { line: 6, msg: `<code>cur.next = move.next</code>: cur skips over ${val(move)}.`, vars: { prev: val(prev), cur: val(cur), move: val(move) }, views: V({ [move]: 'swap', [cur]: 'compare' }, { move }, { id: move, after: cur }) };
            nx[move] = nx[prev];
            yield { line: 7, msg: `<code>move.next = prev.next</code>: ${val(move)} points at the current front of the segment (${val(nx[move])}).`, vars: { prev: val(prev), cur: val(cur), move: val(move) }, views: V({ [move]: 'swap', [cur]: 'compare' }, { move }, { id: move, after: cur }) };
            nx[prev] = move;
            yield { line: 8, msg: `<code>prev.next = move</code>: ${val(move)} is now the front of the segment.`, vars: { prev: val(prev), cur: val(cur), move: val(move) }, views: V({ [move]: 'found', [cur]: 'compare' }, { move }) };
          }
          const out = trav().slice(1).map((x) => x.v);
          const fin = trav();
          yield { line: 9, msg: `Return <code>dummy.next</code>. Positions ${left}..${right} are reversed: <b>${out.join(' → ')}</b>.`, vars: { result: out.join(', ') }, views: [L(fin, { next: nx, pointers: { head: nx.d }, states: { d: 'dim', ...Object.fromEntries(out.map((_, i) => [fin[i + 1].id, i + 1 >= left && i + 1 <= right ? 'found' : 'done'])) } })] };
        },
      },
    ],

    quiz: [
      { q: 'In the iterative loop, why must <code>nxt = cur.next</code> come <i>before</i> <code>cur.next = prev</code>?', options: ['It is only a style convention', 'Flipping first destroys the only pointer to the rest of the list', 'It makes the loop run faster', 'Because prev may be null'], answer: 1, explain: 'A node has one next pointer. Once you overwrite it with prev, you cannot reach the unreversed remainder unless you saved it first.' },
      { q: 'After the loop finishes, what should be returned?', options: ['prev', 'head', 'cur', 'nxt'], answer: 0, explain: 'cur and nxt are null at the end. prev sits on the last node processed, the original tail, which is the new head. The original head is now the tail.' },
      { q: 'Reverse 1 → 2 → 3 → 4. At the start of the 3rd iteration of the loop, what are prev and cur?', options: ['prev = 1, cur = 2', 'prev = 2, cur = 3', 'prev = 3, cur = 4', 'prev = null, cur = 1'], answer: 1, explain: 'Iteration 1 handles 1 (then prev=1, cur=2). Iteration 2 handles 2 (then prev=2, cur=3). The 3rd iteration starts with prev=2, cur=3.' },
      { q: 'What is the space complexity of the <i>recursive</i> reversal on a list of n nodes?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, explain: 'The recursion goes n levels deep before returning, so the call stack holds n frames.' },
      { q: 'In the recursive solution, what happens if you omit <code>head.next = null</code>?', options: ['Nothing, it is redundant', 'A compile error', 'The new tail still points to the node after it, forming a cycle', 'The list is returned unreversed'], answer: 2, explain: 'After head.next.next = head, the pair head and head.next point at each other. Without clearing head.next, the original head never ends in null: an infinite loop on traversal.' },
      { q: 'Time complexity of reversing a singly linked list in place?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n log n)'], answer: 0, explain: 'Every node is visited once with a constant number of pointer assignments.' },
      { q: 'Which problem is most naturally solved by "find middle, reverse second half, compare"?', options: ['Merge two sorted lists', 'Detect a cycle', 'Remove duplicates from a sorted list', 'Palindrome linked list in O(1) space'], answer: 3, explain: 'Reversing the second half lets you compare the two halves moving forward with two pointers, without extra memory.' },
    ],

    problems: [
      { title: 'Reverse Linked List', url: 'https://leetcode.com/problems/reverse-linked-list/', difficulty: 'Easy', note: 'Do it both iteratively and recursively.' },
      { title: 'Palindrome Linked List', url: 'https://leetcode.com/problems/palindrome-linked-list/', difficulty: 'Easy', note: 'Middle + reverse the second half + compare.' },
      { title: 'Swap Nodes in Pairs', url: 'https://leetcode.com/problems/swap-nodes-in-pairs/', difficulty: 'Medium', note: 'Dummy node; rewire three pointers per pair.' },
      { title: 'Reverse Linked List II', url: 'https://leetcode.com/problems/reverse-linked-list-ii/', difficulty: 'Medium', note: 'Walk to the node before left, then pluck-and-insert (third tab).' },
      { title: 'Reorder List', url: 'https://leetcode.com/problems/reorder-list/', difficulty: 'Medium', note: 'Find middle, reverse the second half, interleave.' },
      { title: 'Add Two Numbers II', url: 'https://leetcode.com/problems/add-two-numbers-ii/', difficulty: 'Medium', note: 'Reverse both lists (or use stacks) to add from the least significant digit.' },
      { title: 'Reverse Nodes in k-Group', url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/', difficulty: 'Hard', note: 'Check k nodes exist, reverse that block, reconnect, repeat.' },
    ],
  });

  // =====================================================================
  DSA.topic({
    id: 'fast-slow-pointers',
    title: 'Fast & Slow Pointers (Cycle Detection)',
    level: 'intermediate',
    minutes: 50,
    summary: 'Two pointers moving at different speeds find cycles, cycle starts, middles and k-th-from-end nodes in one pass and O(1) space.',
    tags: ['linked list', 'two pointers', 'Floyd', 'cycle detection', 'tortoise and hare'],
    prereqs: ['singly-linked-list', 'two-pointers'],

    glance: {
      idea: 'Run two pointers along the list: <b>slow</b> takes 1 step, <b>fast</b> takes 2. If fast falls off the end there is no loop. If they meet, there is one. Slow ends at the middle when fast ends.',
      analogy: 'two runners on a track, one twice as fast. On a loop the fast one laps the slow one; on a straight road it just reaches the finish first.',
      steps: [
        '<code>slow = fast = head</code>.',
        'While <code>fast</code> and <code>fast.next</code> exist: <code>slow = slow.next</code>, <code>fast = fast.next.next</code>.',
        'If <code>slow == fast</code> now: <b>cycle found</b>. If the loop ends: no cycle, and <code>slow</code> is the middle.',
        'Cycle start: put <code>p</code> at head, keep <code>slow</code> at the meeting spot, move both 1 step until they meet.',
        'k-th from end: send <code>fast</code> k steps ahead, then move both until <code>fast</code> is on the last node. <code>slow</code> is then just <b>before</b> the target.',
      ],
      when: [
        '"Detect a cycle", "where does the cycle start" in a linked list.',
        '"Find the middle" or split a list in half (merge sort on lists).',
        '"Remove the n-th node from the end" in one pass.',
        'A repeated-value process in disguise: Happy Number, Find the Duplicate Number (i → nums[i]).',
      ],
      gotchas: [
        'Test <code>fast</code> before <code>fast.next</code>, or you crash on null.',
        'Even length: this finds the <b>second</b> middle.',
        'Meeting point is not the loop start: reset one pointer to head and step both by 1.',
        'k-th from end: removing the head (k = n) needs a dummy node.',
      ],
    },
    story: [
      { title: 'Two runners', html: `<p class="big">Same list, two speeds.</p><div class="eg">slow: 1 step per turn
fast: 2 steps per turn</div><p>Both start at the head. Running at different speeds tells us surprising things about the list, with <b>no extra memory</b>.</p>` },
      { title: 'Find the middle', html: `<div class="eg">1 → 2 → 3 → 4 → 5
slow: 1  2  3
fast: 1  3  5   (end)</div><p>When fast reaches the end, slow has gone <b>half</b> as far. So slow is at the middle: 3.</p>` },
      { title: 'Is there a loop?', html: `<p>Sometimes the last node points <i>back</i> into the list. Walking would never end.</p><div class="eg">1 → 2 → 3 → 4
        ↑       ↓
        ← ← ← ←</div><p>Fast runs off the end? No loop. Fast keeps circling? There is one.</p>` },
      { title: 'Why they must meet', html: `<p>Inside a loop, fast gains <b>1 node</b> on slow every turn. The gap shrinks 5, 4, 3, 2, 1, 0.</p><p>It cannot jump over slow, since it closes by exactly 1. So the two pointers always land on the same node: a <b>meeting</b>.</p>` },
      { title: 'Where does the loop start?', html: `<p>After they meet, put a new pointer <code>p</code> at the head. Leave <code>slow</code> where it is. Move both <b>one step</b> at a time.</p><p>They meet exactly at the <b>start of the loop</b>. (The math is in the Deep dive.)</p>` },
      { title: 'Cost and the k-from-end trick', html: `<p>Time: about <b>n</b> steps. Space: <b>O(1)</b>, just two pointers.</p><p>Bonus: to find the k-th node from the end, give fast a head start of k steps, then move both until fast is on the last node. Slow then stands just before your target (k = 1 means the last node).</p><p class="big">“Two speeds, or a gap.”</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: two runners on a track',
        html: `<p>Imagine two runners on a long straight road. The hare runs at twice the speed of the tortoise. If the road ends, the hare reaches the end first, and you know the road has an end. If the road secretly loops back on itself, the hare enters the loop first and keeps circling. Eventually it laps the tortoise from behind, and they stand on the same spot. <b>Meeting means a loop exists.</b></p>
        <p>That is Floyd's <i>tortoise and hare</i> algorithm. In a linked list, "slow" advances one node per step and "fast" advances two. No extra memory, no marking nodes: just two references. Compare with the obvious approach, storing every visited node in a hash set, which also works but costs O(n) space.</p>
        <p>The same idea of <i>two pointers with a controlled speed or gap</i> solves a whole family of list problems: find the middle, find the n-th node from the end, find where a cycle begins, check palindromes, even "find the duplicate number" in an array.</p>`,
      },
      {
        h: 'Why the pointers must meet (cycle detection)',
        html: `<p>Once both pointers are inside the cycle, look at the <b>gap</b> between them (how many steps fast is behind slow, going round the cycle). Each iteration slow moves 1 and fast moves 2, so the gap shrinks by exactly 1. The gap goes ... 3, 2, 1, 0. It can never jump over 0 because it changes by 1 at a time. At gap 0 they are on the same node. If the cycle has length c, they meet within c iterations after slow enters the cycle.</p>
        <p>If there is no cycle, fast reaches null (or <code>fast.next</code> is null) after about n/2 iterations and the loop stops. That is why the loop condition checks <b>both</b> <code>fast != null</code> and <code>fast.next != null</code>: fast jumps two nodes, so it needs one node of lookahead to avoid a null dereference.</p>
        <pre>slow = fast = head
while fast != null and fast.next != null:
    slow = slow.next
    fast = fast.next.next
    if slow == fast: return true     // cycle
return false</pre>
        <p>Total time O(n): slow walks a steps to the entry plus fewer than c steps inside the cycle before the meeting, and a + c is at most n. Space O(1).</p>`,
      },
      {
        h: 'Finding where the cycle starts',
        html: `<p>Often you must return the first node of the cycle. There is an elegant trick. Let:</p>
        <ul><li><b>a</b> = number of nodes from head to the cycle's entry,</li>
        <li><b>c</b> = cycle length,</li>
        <li><b>b</b> = distance from the entry to the meeting point (going forward).</li></ul>
        <p>When they meet, slow has moved a + b steps. Fast has moved twice that, 2(a + b), and has also done some whole number k of extra laps, so a + b + k·c = 2(a + b), giving <b>a + b = k·c</b>. Rearranged: <b>a = k·c - b = (k-1)·c + (c - b)</b>. Now c - b is exactly the distance from the meeting point forward to the entry. So: a pointer starting at the <b>head</b> and a pointer starting at the <b>meeting point</b>, both moving one step at a time, reach the entry at the same moment (the second one may do some full laps first). Return the node where they collide.</p>
        <div class="callout">You do not need to memorise the algebra. Remember the recipe: <i>find the meeting point; reset one pointer to head; move both one step at a time; they meet at the cycle start.</i> The first visualizer tab shows both phases.</div>
        <p>To get the cycle <b>length</b>, stand on the meeting point and count steps until you return to it.</p>`,
      },
      {
        h: 'The middle node and the n-th node from the end',
        html: `<p><b>Middle.</b> Slow moves 1, fast moves 2. When fast reaches the end, slow is halfway. With the loop <code>while fast != null and fast.next != null</code>, an odd-length list ends with slow exactly in the middle; an even-length list ends with slow on the <i>second</i> of the two middle nodes. If you need the first middle (for example to split the list in two halves), use <code>while fast.next != null and fast.next.next != null</code>.</p>
        <p><b>n-th from the end.</b> Here the pointers move at the <i>same</i> speed but start k nodes apart. Advance <code>fast</code> k steps first, then move both until <code>fast</code> reaches the last node. The gap of k is preserved, so when fast is at the end, slow is just before the k-th node from the end, exactly where you need to be to delete it. This avoids the two-pass approach of counting the length first. The third tab shows the gap. If fast falls off the list during the initial k steps (fast == null), the node to delete is the head.</p>
        <table><tr><th>Goal</th><th>Speeds / gap</th><th>Stop when</th></tr>
        <tr><td>Detect cycle</td><td>1 and 2</td><td>meet, or fast hits null</td></tr>
        <tr><td>Cycle start</td><td>meet, then 1 and 1 from head and meeting point</td><td>they are equal</td></tr>
        <tr><td>Middle</td><td>1 and 2</td><td>fast at the end</td></tr>
        <tr><td>k-th from end</td><td>1 and 1, gap k</td><td>fast at the last node</td></tr></table>`,
      },
      {
        h: 'Worked example: 3 → 2 → 0 → -4 → 7 → 9, tail linked back to index 2',
        html: `<p>The list has nodes at indexes 0..5 with values 3, 2, 0, -4, 7, 9, and 9 points back to 0 (index 2). So <b>a = 2</b>, cycle length <b>c = 4</b>.</p>
        <table><tr><th>Step</th><th>slow</th><th>fast</th></tr>
        <tr><td>0</td><td>3 (idx 0)</td><td>3 (idx 0)</td></tr>
        <tr><td>1</td><td>2 (1)</td><td>0 (2)</td></tr>
        <tr><td>2</td><td>0 (2)</td><td>7 (4)</td></tr>
        <tr><td>3</td><td>-4 (3)</td><td>0 (2): fast went 4 → 5 → 2</td></tr>
        <tr><td>4</td><td>7 (4)</td><td>7 (4): <b>meet</b></td></tr></table>
        <p>Phase 2: p = head (idx 0), slow stays at idx 4. Step: p = 1, slow = 5. Step: p = 2, slow = 2. Equal at index 2, which is the cycle start. Check against the algebra: a = 2, b = 2, a + b = 4 = 1·c, correct.</p>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>Null checks in the wrong order</b>: <code>while fast.next != null and fast != null</code> crashes when fast is null. Check <code>fast</code> first, then <code>fast.next</code>.</li>
        <li><b>Starting with slow = head, fast = head.next</b> works for some problems but changes the meeting arithmetic. Pick one convention and keep it, especially for the cycle-start proof (which assumes both start at head).</li>
        <li><b>Checking equality before moving</b>: if both start at head, test <code>slow == fast</code> <i>after</i> advancing, otherwise you "detect" a cycle at step 0.</li>
        <li><b>Self-loop</b>: a single node pointing to itself is a cycle with a = 0.</li>
        <li><b>Empty list or one node without a loop</b>: the loop body never runs, return "no cycle".</li>
        <li><b>Even versus odd length</b> for the middle: know which middle you return.</li>
        <li><b>Removing the head</b> in "k-th from end" when k == n: handle <code>fast == null</code> after the first k steps, or use a dummy node.</li></ul>`,
      },
      {
        h: 'Beyond linked lists, and how to recognise it',
        html: `<p>Anything that can be viewed as <i>"each element has exactly one successor"</i> is a hidden linked list, and can contain a cycle. Examples: <b>Find the Duplicate Number</b> (treat <code>i → nums[i]</code> as next pointers; the duplicate is the cycle entry), <b>Happy Number</b> (repeatedly replace n by the sum of squares of its digits: either reaches 1 or loops), and detecting loops in any deterministic iteration.</p>
        <p>Interview triggers: "detect a cycle", "O(1) space", "middle of the list", "n-th from the end in one pass", "split the list in half", "is it a palindrome", "does this process repeat forever". If the first idea is "use a hash set of visited nodes" and the interviewer says "now constant space", the answer is fast and slow pointers.</p>`,
      },
    ],
    takeaways: [
      'Slow moves 1, fast moves 2: they meet inside a cycle (the gap shrinks by 1 per step); fast reaching null proves no cycle.',
      'Loop condition: <code>fast != null and fast.next != null</code>, in that order.',
      'Cycle start: after the meeting, restart one pointer at head; move both one step at a time; they meet at the entry.',
      'Middle: when fast finishes, slow is in the middle (second middle on even length).',
      'k-th from the end: advance fast k steps, then move both until fast is at the last node.',
    ],

    pseudocode: [
      'slow = head; fast = head',
      'while fast != null and fast.next != null:',
      '  slow = slow.next            // 1 step',
      '  fast = fast.next.next       // 2 steps',
      '  if slow == fast: break      // met inside a cycle',
      'if fast == null or fast.next == null: return "no cycle"',
      'p = head                      // phase 2: find the entry',
      'while p != slow:',
      '  p = p.next; slow = slow.next',
      'return p                      // first node of the cycle',
    ],

    code: {
      python: `
class ListNode:
    def __init__(self, val=0):
        self.val = val
        self.next = None

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:        # fast first, then fast.next
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False

def cycle_start(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:             # phase 1: they met inside the cycle
            p = head                 # phase 2: head and meeting point walk at speed 1
            while p is not slow:
                p = p.next
                slow = slow.next
            return p                 # entry node
    return None

def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow                      # second middle if the length is even

def remove_nth_from_end(head, k):
    fast = head
    for _ in range(k):               # open a gap of k nodes
        fast = fast.next
    if fast is None:                 # k == length: remove the head
        return head.next
    slow = head
    while fast.next:                 # move both until fast is on the last node
        slow = slow.next
        fast = fast.next
    slow.next = slow.next.next
    return head

def build(vals, pos=-1):
    nodes = [ListNode(v) for v in vals]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if pos >= 0:
        nodes[-1].next = nodes[pos]  # tail links back to index pos
    return nodes[0] if nodes else None, nodes

def to_list(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

head, nodes = build([3, 2, 0, -4, 7, 9], pos=2)
assert has_cycle(head) and cycle_start(head) is nodes[2]
head, nodes = build([1, 2, 3])
assert not has_cycle(head) and cycle_start(head) is None
assert middle(build([1, 2, 3, 4, 5])[0]).val == 3
assert middle(build([1, 2, 3, 4])[0]).val == 3
assert to_list(remove_nth_from_end(build([1, 2, 3, 4, 5])[0], 2)) == [1, 2, 3, 5]
assert to_list(remove_nth_from_end(build([1, 2])[0], 2)) == [2]
print("ok")
`,
      java: `
public class FastSlow {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
    }

    static boolean hasCycle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {   // fast first, then fast.next
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;
        }
        return false;
    }

    static ListNode cycleStart(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {                        // phase 1: met inside the cycle
                ListNode p = head;                     // phase 2: both move one step
                while (p != slow) { p = p.next; slow = slow.next; }
                return p;                              // entry node
            }
        }
        return null;
    }

    static ListNode middle(ListNode head) {
        ListNode slow = head, fast = head;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        return slow;                                   // second middle if even length
    }

    static ListNode removeNthFromEnd(ListNode head, int k) {
        ListNode fast = head;
        for (int i = 0; i < k; i++) fast = fast.next;  // open a gap of k
        if (fast == null) return head.next;            // k == length: drop the head
        ListNode slow = head;
        while (fast.next != null) { slow = slow.next; fast = fast.next; }
        slow.next = slow.next.next;
        return head;
    }

    public static void main(String[] args) {
        ListNode[] n = new ListNode[6];
        int[] v = {3, 2, 0, -4, 7, 9};
        for (int i = 0; i < 6; i++) { n[i] = new ListNode(v[i]); if (i > 0) n[i - 1].next = n[i]; }
        n[5].next = n[2];                              // cycle back to index 2
        System.out.println(hasCycle(n[0]));            // true
        System.out.println(cycleStart(n[0]).val);      // 0
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int v) : val(v), next(nullptr) {}
};

bool hasCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {            // fast first, then fast->next
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}

ListNode* cycleStart(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {                 // phase 1: met inside the cycle
            ListNode* p = head;             // phase 2: both move one step
            while (p != slow) { p = p->next; slow = slow->next; }
            return p;                       // entry node
        }
    }
    return nullptr;
}

ListNode* middle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) { slow = slow->next; fast = fast->next->next; }
    return slow;                            // second middle if even length
}

ListNode* removeNthFromEnd(ListNode* head, int k) {
    ListNode* fast = head;
    for (int i = 0; i < k; i++) fast = fast->next;   // open a gap of k
    if (!fast) { ListNode* h = head->next; delete head; return h; }
    ListNode* slow = head;
    while (fast->next) { slow = slow->next; fast = fast->next; }
    ListNode* victim = slow->next;
    slow->next = victim->next;
    delete victim;
    return head;
}

int main() {
    vector<ListNode*> n;
    for (int v : {3, 2, 0, -4, 7, 9}) n.push_back(new ListNode(v));
    for (size_t i = 1; i < n.size(); i++) n[i - 1]->next = n[i];
    n.back()->next = n[2];                            // cycle back to index 2
    cout << hasCycle(n[0]) << " " << cycleStart(n[0])->val << endl;   // 1 0
}
`,
    },

    complexity: [
      { label: 'Cycle detection (Floyd)', time: 'O(n)', space: 'O(1)', note: 'hash-set approach is O(n) space' },
      { label: 'Find cycle start', time: 'O(n)', space: 'O(1)' },
      { label: 'Middle node', time: 'O(n)', space: 'O(1)', note: 'one pass, n/2 iterations' },
      { label: 'k-th from the end', time: 'O(n)', space: 'O(1)', note: 'one pass instead of two' },
    ],
    complexityNote: '<p>Without a cycle, fast does about n/2 iterations. With a cycle of length c and tail length a, they meet after at most a + c iterations. Either way O(n).</p>',

    viz: [
      {
        title: 'Floyd cycle detection',
        legend: { current: 'p: start-finder pointer', compare: 'slow (1 step)', special: 'fast (2 steps)', visited: 'node fast jumped over', found: 'meeting point / loop start', path: 'nodes in the loop', done: 'checked, no loop' },
        inputs: [
          { name: 'vals', label: 'List values (head first)', type: 'numbers', default: '3, 2, 0, -4, 7, 9' },
          { name: 'pos', label: 'Tail links back to index (-1 = no cycle)', type: 'number', default: '2' },
        ],
        presets: [
          { label: 'No cycle', values: { vals: '1, 2, 3, 4, 5, 6', pos: '-1' } },
          { label: 'Loop to head', values: { vals: '1, 2, 3, 4, 5', pos: '0' } },
          { label: 'Self-loop on last', values: { vals: '5, 6, 7, 8', pos: '3' } },
          { label: 'Small tail, big loop', values: { vals: '1, 2, 3, 4, 5, 6, 7, 8', pos: '1' } },
        ],
        random: () => { const n = util.randInt(4, 9); return { vals: util.randDistinct(n, 1, 60).join(', '), pos: String(util.randInt(-1, n - 1)) }; },
        run: function* ({ vals, pos }) {
          parseVals(vals, 12);
          const n = vals.length;
          if (!Number.isInteger(pos) || pos < -1 || pos >= n) throw new Error(`pos must be an integer from -1 to ${n - 1}.`);
          const nodes = mk(vals), nx = chain(nodes);
          if (pos >= 0) nx[nodes[n - 1].id] = nodes[pos].id;
          const step = (i) => (i === null ? null : i + 1 < n ? i + 1 : pos >= 0 ? pos : null);
          const idn = (i) => (i === null ? null : nodes[i].id);
          const V = (ptr, st) => [L(nodes, { next: nx, pointers: ptr, states: st || {} })];
          let slow = 0, fast = 0, it = 0, met = false;
          yield { line: 1, msg: `Both pointers start at the head (${vals[0]}). ${pos >= 0 ? `The tail (${vals[n - 1]}) links back to index ${pos} (${vals[pos]}), so there is a loop, but the algorithm cannot see that yet.` : 'The list ends (no loop), but the algorithm cannot see that yet.'}`, vars: { slow: vals[0], fast: vals[0] }, views: V({ 'slow, fast': idn(0) }, { [nodes[0].id]: 'current' }) };
          while (fast !== null && step(fast) !== null) {
            it++;
            yield { line: 2, msg: `Round ${it}: fast (${vals[fast]}) has two nodes ahead, so it can safely jump two.`, vars: { iteration: it }, views: V({ slow: idn(slow), fast: idn(fast) }, { [nodes[slow].id]: 'compare', [nodes[fast].id]: 'special' }) };
            const mid = step(fast);
            slow = step(slow);
            yield { line: 3, msg: `slow takes 1 step, to ${vals[slow]}.`, vars: { slow: vals[slow], fast: vals[fast] }, views: V({ slow: idn(slow), fast: idn(fast) }, { [nodes[slow].id]: 'compare', [nodes[fast].id]: 'special' }) };
            fast = step(mid);
            yield { line: 4, msg: `fast takes 2 steps (through ${vals[mid]}) ${fast === null ? 'and falls off the end (null).' : 'to ' + vals[fast] + '.'}`, vars: { slow: vals[slow], fast: fast === null ? 'null' : vals[fast] }, views: V({ slow: idn(slow), fast: idn(fast) }, { [nodes[slow].id]: 'compare', ...(fast !== null ? { [nodes[fast].id]: 'special' } : {}), [nodes[mid].id]: 'visited' }) };
            if (slow === fast) { met = true; yield { line: 5, msg: `slow and fast <b>meet</b> at ${vals[slow]}. That can only happen if there is a loop.`, vars: { slow: vals[slow], fast: vals[fast] }, views: V({ 'slow, fast': idn(slow) }, { [nodes[slow].id]: 'found' }) }; break; }
            if (it > 4 * n) throw new Error('Internal: no termination.');
          }
          if (!met) {
            yield { line: 6, msg: `${fast === null ? '<code>fast</code> is null' : '<code>fast.next</code> is null'}: fast fell off the end, so there is <b>no loop</b>.`, vars: { result: 'no cycle' }, views: V({ slow: idn(slow), fast: idn(fast) }, Object.fromEntries(nodes.map((x) => [x.id, 'done']))) };
            return;
          }
          let p = 0;
          yield { line: 7, msg: `Part 2, find where the loop starts: put <code>p</code> at the head. slow stays at the meeting spot (${vals[slow]}). Now both move <b>one</b> step at a time.`, vars: { p: vals[p], slow: vals[slow] }, views: V({ p: idn(p), slow: idn(slow) }, { [nodes[p].id]: 'current', [nodes[slow].id]: 'special' }) };
          while (p !== slow) {
            yield { line: 8, msg: `p (${vals[p]}) != slow (${vals[slow]}): step both.`, vars: { p: vals[p], slow: vals[slow] }, views: V({ p: idn(p), slow: idn(slow) }, { [nodes[p].id]: 'current', [nodes[slow].id]: 'special' }) };
            p = step(p); slow = step(slow);
            yield { line: 9, msg: `p = ${vals[p]}, slow = ${vals[slow]}.`, vars: { p: vals[p], slow: vals[slow] }, views: V(p === slow ? { 'p, slow': idn(p) } : { p: idn(p), slow: idn(slow) }, { [nodes[p].id]: 'current', [nodes[slow].id]: 'special' }) };
          }
          const cyc = {}; let c = p, len = 0; do { cyc[nodes[c].id] = 'path'; c = step(c); len++; } while (c !== p);
          cyc[nodes[p].id] = 'found';
          yield { line: 10, msg: `p and slow meet at <b>${vals[p]}</b> (index ${p}): the loop starts here. The loop has ${len} nodes.`, vars: { 'cycle start': vals[p], 'cycle length': len }, views: V({ 'p, slow': idn(p) }, cyc) };
        },
      },
      {
        title: 'Find the middle',
        legend: { current: 'start (head)', compare: 'slow (1 step)', special: 'fast (2 steps)', found: 'the middle node' },
        inputs: [{ name: 'vals', label: 'List values (head first)', type: 'numbers', default: '10, 20, 30, 40, 50, 60, 70' }],
        presets: [{ label: 'Even length (6)', values: { vals: '10, 20, 30, 40, 50, 60' } }, { label: 'One node', values: { vals: '5' } }, { label: 'Two nodes', values: { vals: '5, 9' } }],
        random: () => ({ vals: util.randArray(util.randInt(3, 11), 1, 99).join(', ') }),
        pseudocode: [
          'slow = head; fast = head',
          'while fast != null and fast.next != null:',
          '  slow = slow.next',
          '  fast = fast.next.next',
          'return slow            // middle (second middle if even length)',
        ],
        run: function* ({ vals }) {
          parseVals(vals, 13);
          const n = vals.length, nodes = mk(vals);
          const V = (s, f, st = {}) => [L(nodes, { pointers: { slow: nodes[s] ? nodes[s].id : null, fast: f !== null && nodes[f] ? nodes[f].id : null }, states: st })];
          let s = 0, f = 0;
          yield { line: 1, msg: 'slow and fast both start at the head.', vars: { slow: vals[0], fast: vals[0] }, views: V(0, 0, { [nodes[0].id]: 'current' }) };
          while (f < n && f + 1 < n) {
            yield { line: 2, msg: `fast has two nodes ahead (${vals[f]}, ${vals[f + 1]}): keep going.`, views: V(s, f, { [nodes[s].id]: 'compare', [nodes[f].id]: 'special' }) };
            s += 1;
            yield { line: 3, msg: `slow moves 1 step to ${vals[s]}.`, vars: { slow: vals[s], fast: vals[f] }, views: V(s, f, { [nodes[s].id]: 'compare', [nodes[f].id]: 'special' }) };
            f += 2;
            yield { line: 4, msg: f < n ? `fast moves 2 steps to ${vals[f]}.` : f === n ? 'fast moves 2 steps and falls off the end (null).' : 'fast moves 2 steps, landing past the last node.', vars: { slow: vals[s], fast: f < n ? vals[f] : 'null' }, views: V(s, f < n ? f : null, { [nodes[s].id]: 'compare', ...(f < n ? { [nodes[f].id]: 'special' } : {}) }) };
          }
          const why = f >= n ? 'fast is null' : 'fast is on the last node';
          yield { line: 5, msg: `${why}, so stop. slow is at index ${s}: <b>${vals[s]}</b>, the ${n % 2 ? 'middle' : 'second of the two middle nodes'} of this ${n}-node list. Slow made only ${s} steps, half of fast's work.`, vars: { middle: vals[s], index: s }, views: V(s, f < n ? f : null, { [nodes[s].id]: 'found' }) };
        },
      },
      {
        title: 'k-th node from the end',
        legend: { special: 'fast (k steps ahead)', compare: 'slow', error: 'node to remove', dim: 'removed', done: 'final list' },
        inputs: [
          { name: 'vals', label: 'List values (head first)', type: 'numbers', default: '1, 2, 3, 4, 5, 6, 7' },
          { name: 'k', label: 'k (1 = last node)', type: 'number', default: '3' },
        ],
        presets: [{ label: 'Remove the last', values: { vals: '1, 2, 3, 4, 5', k: '1' } }, { label: 'Remove the head (k = n)', values: { vals: '1, 2, 3, 4', k: '4' } }],
        random: () => { const n = util.randInt(4, 9); return { vals: util.randArray(n, 1, 99).join(', '), k: String(util.randInt(1, n)) }; },
        pseudocode: [
          'fast = head; repeat k times: fast = fast.next      // open a gap of k',
          'if fast == null: return head.next                  // k == n: remove the head',
          'slow = head',
          'while fast.next != null: slow = slow.next; fast = fast.next',
          'slow.next = slow.next.next                         // delete k-th from the end',
          'return head',
        ],
        run: function* ({ vals, k }) {
          parseVals(vals, 12);
          const n = vals.length, nodes = mk(vals), nx = chain(nodes);
          if (!Number.isInteger(k) || k < 1 || k > n) throw new Error(`k must be an integer from 1 to ${n}.`);
          const idn = (i) => (i !== null && i < n ? nodes[i].id : null);
          const V = (s, f, st = {}) => [L(nodes, { next: nx, pointers: { slow: s === null ? null : idn(s), fast: f === null ? null : idn(f) }, states: st })];
          let fast = 0;
          yield { line: 1, msg: `Goal: find the ${k}-th node from the end. Trick: give fast a ${k}-node head start, then move both together.`, vars: { k }, views: V(null, 0, { [nodes[0].id]: 'special' }) };
          for (let i = 1; i <= k; i++) {
            fast += 1;
            yield { line: 1, msg: `Advance fast: step ${i} of ${k}. ${fast < n ? `fast is at ${vals[fast]}.` : 'fast is now null (it moved past the last node).'}`, vars: { k, steps: i }, views: V(null, fast < n ? fast : null, fast < n ? { [nodes[fast].id]: 'special' } : {}) };
          }
          if (fast >= n) {
            yield { line: 2, msg: `fast ran off the end after ${k} steps: the list has exactly ${k} nodes, so the head is the one to remove.`, views: V(null, null, { [nodes[0].id]: 'error' }) };
            const rest = nodes.slice(1);
            yield { line: 2, msg: `Result: ${rest.length ? rest.map((x) => x.v).join(' → ') : '(empty list)'}.`, vars: { result: rest.map((x) => x.v).join(', ') }, views: [L(rest, {})] };
            return;
          }
          yield { line: 2, msg: 'fast is still on the list, so the node to remove is after the head.', views: V(null, fast, { [nodes[fast].id]: 'special' }) };
          let slow = 0;
          yield { line: 3, msg: 'slow starts at the head, exactly k nodes behind fast.', vars: { slow: vals[0], fast: vals[fast] }, views: V(0, fast, { [nodes[0].id]: 'compare', [nodes[fast].id]: 'special' }) };
          while (fast + 1 < n) {
            slow++; fast++;
            yield { line: 4, msg: `Move both one step: slow = ${vals[slow]}, fast = ${vals[fast]} (gap stays ${k}).`, vars: { slow: vals[slow], fast: vals[fast] }, views: V(slow, fast, { [nodes[slow].id]: 'compare', [nodes[fast].id]: 'special' }) };
          }
          const victim = slow + 1;
          yield { line: 4, msg: `fast is on the last node. slow (${vals[slow]}) sits just before the k-th from the end: <b>${vals[victim]}</b>.`, vars: { slow: vals[slow], victim: vals[victim] }, views: V(slow, fast, { [nodes[slow].id]: 'compare', [nodes[victim].id]: 'error', [nodes[fast].id]: 'special' }) };
          nx[nodes[slow].id] = victim + 1 < n ? nodes[victim + 1].id : null;
          yield { line: 5, msg: `Make slow point past ${vals[victim]}: it is removed.`, views: V(slow, fast, { [nodes[victim].id]: 'dim', [nodes[slow].id]: 'compare' }) };
          const res = nodes.filter((_, i) => i !== victim);
          yield { line: 6, msg: `Result: ${res.map((x) => x.v).join(' → ')}. Done in one pass.`, vars: { result: res.map((x) => x.v).join(', ') }, views: [L(res, { pointers: { head: res[0].id }, states: Object.fromEntries(res.map((x) => [x.id, 'done'])) })] };
        },
      },
    ],

    quiz: [
      { q: 'Why must the loop test <code>fast != null</code> <i>before</i> <code>fast.next != null</code>?', options: ['Style only', 'fast.next would dereference null when fast is null', 'To make slow move first', 'Because fast.next is always null'], answer: 1, explain: 'Short-circuit evaluation: if fast is null, fast.next throws. Checking fast first prevents the crash.' },
      { q: 'Inside a cycle, slow moves 1 and fast moves 2 per step. How does the distance between them (fast behind slow, around the cycle) change?', options: ['It grows by 1', 'It stays the same', 'It doubles', 'It shrinks by 1'], answer: 3, explain: 'Fast gains one node per step, so the gap decreases by exactly 1 each iteration and reaches 0 (a meeting) without skipping over it.' },
      { q: 'After slow and fast meet, how do you find the cycle entry?', options: ['Continue moving fast by 2 until it hits null', 'Reverse the list', 'Put one pointer at head; move it and the meeting-point pointer one step at a time until they are equal', 'Count the length and divide by 2'], answer: 2, explain: 'From the algebra a + b = k·c, the distance from head to the entry equals the distance (mod c) from the meeting point to the entry, so both pointers arrive at the entry together.' },
      { q: 'For the list 1 → 2 → 3 → 4 (no cycle) the loop <code>while fast and fast.next: slow = slow.next; fast = fast.next.next</code> ends. Where is slow?', options: ['Node 2', 'Node 3', 'Node 4', 'null'], answer: 1, explain: 'Iteration 1: slow=2, fast=3. Iteration 2: fast.next is 4 so we continue: slow=3, fast=null. Even length returns the second middle: node 3.' },
      { q: 'To delete the 2nd node from the end of a list of 5 nodes using a gap, how many initial steps does fast take, and where does fast stop at the end?', options: ['2 steps; fast ends on the last node', '5 steps; fast ends at null', '2 steps; fast ends at null', '3 steps; fast ends on the last node'], answer: 0, explain: 'The gap equals k = 2. Moving both until fast.next is null leaves fast on the last node, with slow just before the 2nd-from-last node (the one to delete).' },
      { q: 'Time and space for Floyd cycle detection on n nodes?', options: ['O(n) time, O(n) space', 'O(n log n) time, O(1) space', 'O(n) time, O(1) space', 'O(n²) time, O(1) space'], answer: 2, explain: 'The pointers meet within about n + c steps, and only two references are used. A visited-set approach needs O(n) space.' },
      { q: 'Which problem is a disguised cycle-detection problem?', options: ['Binary search in a rotated array', 'Merge intervals', 'Two Sum', 'Find the duplicate in an array of n+1 numbers in 1..n, using i → nums[i]'], answer: 3, explain: 'Treating index i as a node with a single successor nums[i] creates a functional graph; the duplicate value is the entry of the cycle, found with Floyd phase 2.' },
    ],

    problems: [
      { title: 'Middle of the Linked List', url: 'https://leetcode.com/problems/middle-of-the-linked-list/', difficulty: 'Easy', note: 'Slow/fast; returns the second middle on even length.' },
      { title: 'Linked List Cycle', url: 'https://leetcode.com/problems/linked-list-cycle/', difficulty: 'Easy', note: 'Floyd, O(1) space.' },
      { title: 'Happy Number', url: 'https://leetcode.com/problems/happy-number/', difficulty: 'Easy', note: 'The digit-square-sum process is a hidden linked list; detect the loop.' },
      { title: 'Linked List Cycle II', url: 'https://leetcode.com/problems/linked-list-cycle-ii/', difficulty: 'Medium', note: 'Return the entry node: meeting point then reset to head.' },
      { title: 'Remove Nth Node From End of List', url: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/', difficulty: 'Medium', note: 'Gap of n between fast and slow.' },
      { title: 'Find the Duplicate Number', url: 'https://leetcode.com/problems/find-the-duplicate-number/', difficulty: 'Medium', note: 'Array as a linked list: i -> nums[i]. Do not modify the array.' },
      { title: 'Sort List', url: 'https://leetcode.com/problems/sort-list/', difficulty: 'Medium', note: 'Merge sort: find the middle with slow/fast, split, sort halves, merge.' },
    ],
  });

  // =====================================================================
  DSA.topic({
    id: 'merge-sorted-lists',
    title: 'Merging Sorted Lists',
    level: 'intermediate',
    minutes: 45,
    summary: 'Zip two sorted lists into one by always taking the smaller head; a dummy node and a tail pointer make it O(n+m) time and O(1) extra space.',
    tags: ['linked list', 'merge', 'dummy node', 'merge sort', 'k-way merge'],
    prereqs: ['singly-linked-list'],

    glance: {
      idea: 'Two sorted lists become one: repeatedly <b>take the smaller front node</b> and hang it on the end of the result. A <b>dummy</b> node makes the start easy. When one list runs out, attach the other.',
      analogy: 'two sorted queues merging into one, like a zipper: always let the person with the smaller number go first.',
      steps: [
        'Make <code>dummy</code>; set <code>tail = dummy</code>.',
        'While both lists have nodes: compare the two fronts.',
        'Attach the smaller one: <code>tail.next = that node</code>, advance that list.',
        'Move <code>tail = tail.next</code>.',
        'When one list is empty, <code>tail.next = the other list</code> (it is already sorted).',
        'Return <code>dummy.next</code>.',
        'k lists: merge them in pairs, round after round (or use a min-heap).',
      ],
      when: [
        '"Merge two sorted linked lists" (or arrays), keep it sorted.',
        'Merge sort on a linked list: split with slow/fast, sort halves, merge.',
        '"Merge k sorted lists": pairwise rounds give O(N log k).',
        'Combining sorted streams, ties allowed.',
      ],
      gotchas: [
        'Use <code>&lt;=</code> (not <code>&lt;</code>) when taking from list A to keep the merge stable.',
        'Forgetting to attach the leftover list drops nodes.',
        'Without a dummy node, the first node is a special case.',
        'Merging k lists one-by-one into a growing result costs O(N·k), not O(N log k).',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Two sorted lists in, one sorted list out.</p><div class="eg">A: 1 → 4 → 7
B: 2 → 3 → 9
out: 1 → 2 → 3 → 4 → 7 → 9</div><p>We reuse the existing nodes: only the arrows change.</p>` },
      { title: 'Take the smaller front', html: `<p>Both lists are sorted, so the smallest unused value is always at one of the two <b>fronts</b>.</p><div class="eg">fronts: A=1, B=2   → take 1
fronts: A=4, B=2   → take 2
fronts: A=4, B=3   → take 3</div><p>Compare, take the smaller, repeat.</p>` },
      { title: 'A dummy node saves trouble', html: `<p>Where does the result list start? Before we have taken anything, there is no first node!</p><p>Fix: start with an empty <b>dummy</b> node. Keep a pointer <code>tail</code> on the last node of the result. At the end, the answer is <code>dummy.next</code>.</p>` },
      { title: 'One step of the loop', html: `<div class="eg">tail.next = smaller node
advance that list
tail = tail.next</div><p>That is all. Repeat while both lists still have nodes.</p>` },
      { title: 'One list ran out', html: `<p>Say B is used up. What remains of A is already sorted and every value is big enough. Attach it in <b>one move</b>:</p><div class="eg">tail.next = rest of A</div><p>No need to copy node by node.</p>` },
      { title: 'Cost, and many lists', html: `<p>Two lists of total size n: about <b>n</b> comparisons, O(1) extra space.</p><p>For <b>k</b> lists with <b>n</b> nodes in total, merge them in pairs, round after round. Only about log k rounds, so <b>n log k</b> steps.</p><p>See it in the visualizer.</p>` },
    ],

    lesson: [
      {
        h: 'Intuition: merging two sorted piles',
        html: `<p>You have two piles of exam papers, each already sorted by score, highest on top of each pile. To make one sorted pile, look at the top paper of each pile, take the one with the smaller score, put it at the end of the new pile, and repeat. When one pile runs out, the rest of the other pile is already sorted and can be dropped on the end in one move.</p>
        <p>That is the <b>merge</b> step of merge sort, and with linked lists it is especially nice: we do not copy any values. We just relink existing nodes, so it needs no extra memory except a few pointers. Because each step compares only the two <i>fronts</i>, the whole merge is a single left-to-right pass.</p>`,
      },
      {
        h: 'The algorithm and the dummy node',
        html: `<pre>dummy = Node(0); tail = dummy
while a != null and b != null:
    if a.val &lt;= b.val: tail.next = a; a = a.next
    else:               tail.next = b; b = b.next
    tail = tail.next
tail.next = a if a != null else b     // attach the leftover chain
return dummy.next</pre>
        <p><b>Why a dummy?</b> The result's first node is not known in advance: it is either <code>a</code> or <code>b</code>. Without a dummy you would need a special case to set <code>head</code> for the first iteration. A dummy gives <code>tail</code> a node to hang the first real node on, and <code>dummy.next</code> is the result head afterwards. It is the same trick you saw for deletion: give the first position a predecessor so no position is special.</p>
        <p><b>Why <code>&lt;=</code>?</b> Taking from <code>a</code> on ties keeps the merge <i>stable</i>: equal elements keep their original relative order (a's elements before b's). Using <code>&lt;</code> is also correct for sortedness but changes tie behaviour. Stability matters in merge sort of records.</p>
        <p><b>The leftover.</b> When the loop ends, at least one list is empty. The other is a complete sorted chain whose elements are all at least as big as everything placed so far, so a single pointer assignment <code>tail.next = a or b</code> attaches all of it at once. That is why the cost is not "n + m" pointer moves for the tail, only the comparisons count.</p>`,
      },
      {
        h: 'Worked example: [1, 4, 7] and [2, 3, 9]',
        html: `<table><tr><th>Step</th><th>a</th><th>b</th><th>Compare</th><th>Merged so far</th></tr>
        <tr><td>1</td><td>1</td><td>2</td><td>1 &lt;= 2, take a</td><td>1</td></tr>
        <tr><td>2</td><td>4</td><td>2</td><td>4 &gt; 2, take b</td><td>1 2</td></tr>
        <tr><td>3</td><td>4</td><td>3</td><td>4 &gt; 3, take b</td><td>1 2 3</td></tr>
        <tr><td>4</td><td>4</td><td>9</td><td>4 &lt;= 9, take a</td><td>1 2 3 4</td></tr>
        <tr><td>5</td><td>7</td><td>9</td><td>7 &lt;= 9, take a</td><td>1 2 3 4 7</td></tr>
        <tr><td>6</td><td>null</td><td>9</td><td>a is empty: loop ends</td><td>1 2 3 4 7, then attach 9</td></tr></table>
        <p>Result 1 → 2 → 3 → 4 → 7 → 9. Five comparisons plus one attach for six nodes, each step doing a few pointer assignments. Use the first visualizer to replay this with your own lists.</p>`,
      },
      {
        h: 'Why it is correct',
        html: `<p><b>Invariant:</b> at the start of every iteration, the chain from <code>dummy.next</code> to <code>tail</code> contains the smallest elements seen so far from both lists in sorted order, and every remaining element (in <code>a</code> or <code>b</code> onward) is greater than or equal to <code>tail.val</code>.</p>
        <p>Initially the merged part is empty. Each iteration picks the smaller of the two fronts. Because each list is sorted, every other remaining element in both lists is at least as large as that front, so appending it preserves the invariant. When one list is exhausted, the other is sorted and every element is &gt;= tail, so appending it whole keeps the result sorted. Each node is appended exactly once, so no node is lost or duplicated.</p>
        <p>Cost: each iteration consumes one node, so at most n + m iterations: O(n + m) time. Extra space is O(1) because we only relink nodes.</p>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>One or both lists empty</b>: loop is skipped, <code>tail.next</code> becomes the non-empty one, or null. No special code needed thanks to the dummy.</li>
        <li><b>Lists of very different length</b>: the long list's remainder is attached in O(1).</li>
        <li><b>Duplicates</b>: fine; know your tie rule.</li>
        <li><b>Forgetting to advance <code>tail</code></b>: you keep overwriting <code>tail.next</code> and lose nodes. Remember the <code>tail = tail.next</code> line.</li>
        <li><b>Forgetting to advance <code>a</code> or <code>b</code></b>: infinite loop.</li>
        <li><b>Returning <code>dummy</code> instead of <code>dummy.next</code></b>.</li>
        <li><b>Input not sorted</b>: the algorithm silently produces unsorted output. The visualizer rejects unsorted input to show you the precondition.</li>
        <li><b>Recursive version</b>: <code>merge(a, b)</code> returns whichever head is smaller after setting its <code>next = merge(rest...)</code>. Elegant, but O(n + m) stack depth.</li></ul>`,
      },
      {
        h: 'Variants: k lists, sorting a list, and set operations',
        html: `<ul><li><b>Merge k sorted lists</b>: (1) put the k heads in a min-heap, repeatedly pop the minimum and push its successor: O(N log k) for N total nodes. (2) <i>Divide and conquer</i>: merge lists in pairs, then pairs of pairs, ...: log k rounds each touching N nodes: also O(N log k) and no heap. Merging them one by one into an accumulator is O(N·k), which is too slow for large k. The second tab shows the pairwise rounds.</li>
        <li><b>Merge sort on a linked list</b>: split at the middle (fast/slow pointers), sort each half recursively, merge. O(n log n) time and, unlike array merge sort, no auxiliary array. This is the standard answer to "sort a linked list in O(n log n)".</li>
        <li><b>Union / intersection of sorted lists</b>: same two-front walk, advancing whichever is smaller; equal fronts are an intersection hit.</li>
        <li><b>Merge sorted arrays</b>: the same idea, but the arrays are filled from the back to merge in place (LeetCode "Merge Sorted Array").</li></ul>`,
      },
      {
        h: 'Recognising it',
        html: `<p>Clues: "two sorted lists/arrays", "combine into one sorted", "k sorted streams", "sort a linked list", "O(1) extra space". The mechanical pattern is two pointers advancing through two sequences, always consuming the smaller front. If you catch yourself about to concatenate and call <code>sort()</code>, stop: the sortedness of the inputs is the information you are meant to exploit, and the merge turns an O((n+m) log(n+m)) idea into O(n+m).</p>`,
      },
    ],
    takeaways: [
      'Compare the two fronts, append the smaller to <code>tail</code>, advance that list and the tail.',
      'A dummy node removes the "which node is the head?" special case. Return <code>dummy.next</code>.',
      'When one list runs out, link the other list on in one assignment.',
      'O(n + m) time, O(1) extra space; <code>&lt;=</code> on ties keeps the merge stable.',
      'Merge k lists with a heap or pairwise divide and conquer: O(N log k). Merge sort on lists = split at middle + merge.',
    ],

    pseudocode: [
      'dummy = Node(0); tail = dummy',
      'while a != null and b != null:',
      '  if a.val <= b.val: tail.next = a; a = a.next',
      '  else:              tail.next = b; b = b.next',
      '  tail = tail.next',
      'tail.next = (a if a != null else b)   // attach leftover',
      'return dummy.next',
    ],

    code: {
      python: `
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def merge_two(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:          # <= keeps the merge stable
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b              # attach the leftover chain in O(1)
    return dummy.next

def merge_recursive(a, b):
    if not a: return b
    if not b: return a
    if a.val <= b.val:
        a.next = merge_recursive(a.next, b)
        return a
    b.next = merge_recursive(a, b.next)
    return b

def merge_k(lists):
    """Pairwise divide and conquer: log k rounds, each O(N)."""
    lists = [l for l in lists if l]
    if not lists:
        return None
    while len(lists) > 1:
        nxt = []
        for i in range(0, len(lists), 2):
            nxt.append(merge_two(lists[i], lists[i + 1]) if i + 1 < len(lists) else lists[i])
        lists = nxt
    return lists[0]

def build(vals):
    dummy = cur = ListNode()
    for v in vals:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next

def to_list(h):
    out = []
    while h:
        out.append(h.val)
        h = h.next
    return out

assert to_list(merge_two(build([1, 4, 7]), build([2, 3, 9]))) == [1, 2, 3, 4, 7, 9]
assert to_list(merge_two(build([]), build([5]))) == [5]
assert to_list(merge_two(build([]), build([]))) == []
assert to_list(merge_recursive(build([1, 1, 5]), build([1, 2]))) == [1, 1, 1, 2, 5]
assert to_list(merge_k([build([1, 4]), build([2, 5]), build([3, 6]), build([0])])) == [0, 1, 2, 3, 4, 5, 6]
print("ok")
`,
      java: `
public class MergeLists {
    static class ListNode {
        int val;
        ListNode next;
        ListNode(int val) { this.val = val; }
    }

    static ListNode mergeTwo(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { tail.next = a; a = a.next; }   // <= keeps it stable
            else                { tail.next = b; b = b.next; }
            tail = tail.next;
        }
        tail.next = (a != null) ? a : b;                          // attach leftover
        return dummy.next;
    }

    static ListNode mergeRecursive(ListNode a, ListNode b) {
        if (a == null) return b;
        if (b == null) return a;
        if (a.val <= b.val) { a.next = mergeRecursive(a.next, b); return a; }
        b.next = mergeRecursive(a, b.next);
        return b;
    }

    // pairwise divide and conquer for k lists
    static ListNode mergeK(ListNode[] lists, int lo, int hi) {
        if (lo > hi) return null;
        if (lo == hi) return lists[lo];
        int mid = (lo + hi) >>> 1;
        return mergeTwo(mergeK(lists, lo, mid), mergeK(lists, mid + 1, hi));
    }

    static ListNode build(int... vals) {
        ListNode dummy = new ListNode(0), cur = dummy;
        for (int v : vals) { cur.next = new ListNode(v); cur = cur.next; }
        return dummy.next;
    }

    public static void main(String[] args) {
        ListNode m = mergeTwo(build(1, 4, 7), build(2, 3, 9));
        for (ListNode c = m; c != null; c = c.next) System.out.print(c.val + " ");   // 1 2 3 4 7 9
        System.out.println();
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int v = 0) : val(v), next(nullptr) {}
};

ListNode* mergeTwo(ListNode* a, ListNode* b) {
    ListNode dummy;                       // lives on the stack: no allocation needed
    ListNode* tail = &dummy;
    while (a && b) {
        if (a->val <= b->val) { tail->next = a; a = a->next; }   // <= keeps it stable
        else                  { tail->next = b; b = b->next; }
        tail = tail->next;
    }
    tail->next = a ? a : b;               // attach leftover
    return dummy.next;
}

ListNode* mergeRecursive(ListNode* a, ListNode* b) {
    if (!a) return b;
    if (!b) return a;
    if (a->val <= b->val) { a->next = mergeRecursive(a->next, b); return a; }
    b->next = mergeRecursive(a, b->next);
    return b;
}

ListNode* mergeK(vector<ListNode*>& lists, int lo, int hi) {   // pairwise divide and conquer
    if (lo > hi) return nullptr;
    if (lo == hi) return lists[lo];
    int mid = lo + (hi - lo) / 2;
    return mergeTwo(mergeK(lists, lo, mid), mergeK(lists, mid + 1, hi));
}

ListNode* build(const vector<int>& v) {
    ListNode dummy; ListNode* cur = &dummy;
    for (int x : v) { cur->next = new ListNode(x); cur = cur->next; }
    return dummy.next;
}

int main() {
    ListNode* m = mergeTwo(build({1, 4, 7}), build({2, 3, 9}));
    for (ListNode* c = m; c; c = c->next) cout << c->val << " ";   // 1 2 3 4 7 9
    cout << endl;
    while (m) { ListNode* t = m; m = m->next; delete t; }
}
`,
    },

    complexity: [
      { label: 'Merge two lists (n, m nodes)', time: 'O(n + m)', space: 'O(1)', note: 'iterative; recursive uses O(n + m) stack' },
      { label: 'Merge k lists, heap', time: 'O(N log k)', space: 'O(k)', note: 'N = total nodes' },
      { label: 'Merge k lists, pairwise', time: 'O(N log k)', space: 'O(1)', note: 'log k rounds, each O(N)' },
      { label: 'Merge k lists, one by one', time: 'O(N·k)', space: 'O(1)', note: 'too slow for big k' },
      { label: 'Merge sort a linked list', time: 'O(n log n)', space: 'O(log n)', note: 'recursion stack only' },
    ],
    complexityNote: '<p>For k lists, the pairwise scheme halves the number of lists each round, so there are log₂ k rounds, and each round walks all N nodes once.</p>',

    viz: [
      {
        title: 'Merge two sorted lists',
        legend: { compare: 'the two fronts being compared', found: 'node just added to result', done: 'already in the result', dim: 'already taken, or dummy', visited: 'leftover attached in one go' },
        inputs: [
          { name: 'a', label: 'List A (sorted)', type: 'numbers', default: '1, 4, 7' },
          { name: 'b', label: 'List B (sorted)', type: 'numbers', default: '2, 3, 9' },
        ],
        presets: [
          { label: 'Interleaved', values: { a: '1, 3, 5, 7', b: '2, 4, 6, 8' } },
          { label: 'All of A first', values: { a: '1, 2, 3', b: '10, 11, 12, 13' } },
          { label: 'Duplicates', values: { a: '1, 2, 2, 5', b: '2, 2, 3' } },
          { label: 'One empty', values: { a: '', b: '4, 5, 6' } },
        ],
        random: () => ({ a: util.randArray(util.randInt(2, 5), 1, 30).sort((x, y) => x - y).join(', '), b: util.randArray(util.randInt(2, 5), 1, 30).sort((x, y) => x - y).join(', ') }),
        run: function* ({ a, b }) {
          sortedOrThrow(a, 'List A'); sortedOrThrow(b, 'List B');
          if (a.length > 8 || b.length > 8) throw new Error('Please use at most 8 nodes per list.');
          const A = mk(a, 'a'), B = mk(b, 'b');
          const merged = [{ id: 'dummy', v: 'D' }];
          let i = 0, j = 0, cmp = 0;
          const stA = () => { const s = {}; for (let k = 0; k < i; k++) s[A[k].id] = 'dim'; return s; };
          const stB = () => { const s = {}; for (let k = 0; k < j; k++) s[B[k].id] = 'dim'; return s; };
          const V = (o = {}) => {
            const mp = { dummy: 'dim' }; merged.slice(1).forEach((n) => (mp[n.id] = 'done')); if (o.last) mp[o.last] = 'found';
            const sa = { ...stA(), ...(o.sa || {}) }, sb = { ...stB(), ...(o.sb || {}) };
            return [
              L(A, { label: 'List A', pointers: { a: i < A.length ? A[i].id : null }, states: sa }),
              L(B, { label: 'List B', pointers: { b: j < B.length ? B[j].id : null }, states: sb }),
              L(merged, { label: 'Merged (dummy D, then taken nodes)', pointers: { tail: o.tail === undefined ? merged[merged.length - 1].id : o.tail }, states: mp }),
            ];
          };
          yield { line: 1, msg: 'Start with an empty <b>dummy</b> node D. The merged list grows after it, so the first real node needs no special case.', views: V() };
          while (i < A.length && j < B.length) {
            cmp++;
            const le = A[i].v <= B[j].v;
            yield { line: 2, msg: `Compare the two fronts: a = ${A[i].v}, b = ${B[j].v}. ${le ? `${A[i].v} &lt;= ${B[j].v}, so take from A.` : `${A[i].v} &gt; ${B[j].v}, so take from B.`}`, vars: { a: A[i].v, b: B[j].v, comparisons: cmp }, views: V({ sa: { [A[i].id]: 'compare' }, sb: { [B[j].id]: 'compare' } }) };
            const prevTail = merged[merged.length - 1].id;
            if (le) { merged.push(A[i]); i++; yield { line: 3, msg: `Take the front of A. Node ${merged[merged.length - 1].v} from A goes on the end of the merged list.`, vars: { taken: merged[merged.length - 1].v }, views: V({ last: merged[merged.length - 1].id, tail: prevTail }) }; }
            else { merged.push(B[j]); j++; yield { line: 4, msg: `Take the front of B. Node ${merged[merged.length - 1].v} from B goes on the end of the merged list.`, vars: { taken: merged[merged.length - 1].v }, views: V({ last: merged[merged.length - 1].id, tail: prevTail }) }; }
            yield { line: 5, msg: 'tail moves onto the node we just added.', views: V({ last: merged[merged.length - 1].id }) };
          }
          const restA = A.slice(i), restB = B.slice(j), rest = restA.length ? restA : restB;
          if (rest.length) {
            const before = merged[merged.length - 1].id;
            rest.forEach((n) => merged.push(n));
            if (restA.length) i = A.length; else j = B.length;
            const st = {}; rest.forEach((n) => (st[n.id] = 'visited'));
            const v = V({ tail: before }); v[2].states = { ...v[2].states, ...st };
            yield { line: 6, msg: `${restA.length ? 'List B is empty' : 'List A is empty'}. The leftover nodes (${rest.map((n) => n.v).join(', ')}) are already sorted and big enough, so we attach them all in one go.`, vars: { leftover: rest.map((n) => n.v).join(', ') }, views: v };
          } else {
            yield { line: 6, msg: 'Both lists are used up: nothing left to attach.', views: V() };
          }
          const res = merged.slice(1).map((n) => n.v);
          const fin = mk(res, 'r');
          yield { line: 7, msg: res.length ? `Skip the dummy. Merged list: <b>${res.join(' → ')}</b> (${cmp} comparisons for ${res.length} nodes).` : 'Both lists were empty: <code>dummy.next</code> is null.', vars: { result: res.join(', ') }, views: [L(fin, { label: 'Result', pointers: fin.length ? { head: fin[0].id } : {}, states: Object.fromEntries(fin.map((n) => [n.id, 'found'])) })] };
        },
      },
      {
        title: 'Merge k lists (pairwise rounds)',
        legend: { found: 'merged result' },
        inputs: [{ name: 'lists', label: 'Sorted lists separated by |', type: 'string', default: '1 4 7 | 2 5 8 | 3 6 9 | 0 10' }],
        presets: [{ label: 'Five lists', values: { lists: '1 5 | 2 6 | 3 7 | 4 8 | 0 9' } }, { label: 'Two lists', values: { lists: '1 3 5 | 2 4 6' } }],
        random: () => ({ lists: Array.from({ length: util.randInt(3, 5) }, () => util.randArray(util.randInt(1, 3), 1, 30).sort((x, y) => x - y).join(' ')).join(' | ') }),
        pseudocode: [
          'lists = all non-empty input lists',
          'while len(lists) > 1:',
          '  next = []',
          '  for i = 0, 2, 4, ...:',
          '    if i + 1 < len(lists): next.append(merge(lists[i], lists[i+1]))',
          '    else: next.append(lists[i])        // odd one out moves on',
          '  lists = next',
          'return lists[0]',
        ],
        run: function* ({ lists }) {
          let ls = String(lists).split('|').map((s) => s.trim()).filter(Boolean).map((s) => DSA.parse.numbers(s));
          if (!ls.length) throw new Error('Enter at least one list, e.g. 1 4 7 | 2 5 8');
          if (ls.length > 8) throw new Error('Use at most 8 lists.');
          ls.forEach((l, k) => { if (l.length > 6) throw new Error('Use at most 6 numbers per list.'); sortedOrThrow(l, `List ${k + 1}`); });
          const total = ls.reduce((s, l) => s + l.length, 0);
          const show = (arr, label, st) => arr.map((l, k) => L(mk(l, `L${k}_`), { label: `${label} ${k + 1}`, states: st || {} }));
          const mergeArr = (x, y) => { const o = []; let p = 0, q = 0, c = 0; while (p < x.length && q < y.length) { c++; if (x[p] <= y[q]) o.push(x[p++]); else o.push(y[q++]); } while (p < x.length) o.push(x[p++]); while (q < y.length) o.push(y[q++]); return { o, c }; };
          ls = ls.filter((l) => l.length);
          if (!ls.length) throw new Error('All lists are empty.');
          yield { line: 1, msg: `${ls.length} non-empty sorted list(s), ${total} nodes in total. Merging in pairs, round by round, is much faster than adding lists one by one.`, vars: { lists: ls.length, N: total }, views: show(ls, 'List') };
          let round = 0;
          while (ls.length > 1) {
            round++;
            const nxt = [];
            yield { line: 2, msg: `Round ${round}: ${ls.length} lists. Pair them up: (1,2), (3,4), ...${ls.length % 2 ? ' The last one has no partner and moves on unchanged.' : ''}`, vars: { round, lists: ls.length }, views: show(ls, 'List') };
            for (let i = 0; i < ls.length; i += 2) {
              if (i + 1 < ls.length) {
                const { o } = mergeArr(ls[i], ls[i + 1]);
                nxt.push(o);
                yield { line: 5, msg: `Merge list ${i + 1} and list ${i + 2}: [${ls[i].join(', ')}] + [${ls[i + 1].join(', ')}] gives [${o.join(', ')}].`, vars: { round, merged: nxt.length }, views: [L(mk(ls[i], 'P_'), { label: 'Left' }), L(mk(ls[i + 1], 'Q_'), { label: 'Right' }), L(mk(o, 'M'), { label: 'Merged', states: Object.fromEntries(o.map((_, k) => ['M' + k, 'found'])) })] };
              } else { nxt.push(ls[i]); yield { line: 6, msg: `List ${i + 1} has no partner this round; it is carried over.`, views: [L(mk(ls[i], 'C_'), { label: 'Carried over' })] }; }
            }
            ls = nxt;
            yield { line: 7, msg: `End of round ${round}: ${ls.length} list(s) left. Each round touches every node at most once.`, vars: { round, lists: ls.length }, views: show(ls, 'List') };
          }
          yield { line: 8, msg: `Only one list remains after ${round} round(s) (about log₂ k): <b>${ls[0].join(' → ')}</b>.`, vars: { result: ls[0].join(', ') }, views: show(ls, 'Result', Object.fromEntries(ls[0].map((_, k) => ['L0_' + k, 'found']))) };
        },
      },
    ],

    quiz: [
      { q: 'Merging A = 1→3→5 and B = 2→3→6 with the rule <code>if a.val &lt;= b.val take a</code>. What is the order of the two 3s in the result (A3 from list A, B3 from list B)?', options: ['B3 then A3', 'A3 then B3', 'Either, it is random', 'One of them is dropped'], answer: 1, explain: 'On a tie (3 vs 3) the &lt;= rule takes from A first, so A\'s 3 precedes B\'s 3. This is what "stable" means.' },
      { q: 'What is the main purpose of the dummy node in the merge?', options: ['To hold the largest value', 'To count comparisons', 'To make the merge recursive', 'To give the tail a node to attach the first real node to, avoiding a head special case'], answer: 3, explain: 'The head of the result is not known until the first comparison. With a dummy, the same <code>tail.next = ...</code> statement works every time and <code>dummy.next</code> is the head.' },
      { q: 'Merging lists with n and m nodes iteratively: what are the time and extra space?', options: ['O(n + m) time, O(1) space', 'O(n·m) time, O(1) space', 'O(n + m) time, O(n + m) space', 'O(log(n+m)) time, O(1) space'], answer: 0, explain: 'Each iteration consumes one node, and nodes are relinked, not copied.' },
      { q: 'A = 1→2→3 and B = 10→11. The while loop finishes with the leftover chain from…', options: ['A (1→2→3 remains)', 'Neither', 'B (10→11 remains)', 'Both'], answer: 2, explain: 'A\'s three nodes are all smaller than 10, so A is exhausted first. B (10 → 11) is attached whole by <code>tail.next = b</code>.' },
      { q: 'Merging k sorted lists with N total nodes by pairwise rounds (merge lists 1&2, 3&4, ...) costs…', options: ['O(N)', 'O(N log k)', 'O(N·k)', 'O(k²)'], answer: 1, explain: 'There are about log₂ k rounds, and each round processes all N nodes once.' },
      { q: 'You must sort a linked list in O(n log n). Which approach fits best?', options: ['Bubble sort', 'Copy to an array and use binary search', 'Quick sort with random access', 'Merge sort: split with fast/slow pointers, recurse, merge'], answer: 3, explain: 'Merge sort needs only sequential access and relinks nodes in the merge step. Linked lists lack the random access that quicksort partitioning and binary search rely on.' },
      { q: 'What happens if you forget <code>tail = tail.next</code> inside the loop?', options: ['Each new node overwrites tail.next, so only the last node taken survives in the result', 'Nothing, it is optional', 'An infinite loop only if lists are equal', 'The result is reversed'], answer: 0, explain: 'tail stays on the dummy, so every iteration replaces dummy.next. All but the final chosen node are dropped from the merged chain.' },
    ],

    problems: [
      { title: 'Merge Two Sorted Lists', url: 'https://leetcode.com/problems/merge-two-sorted-lists/', difficulty: 'Easy', note: 'Dummy node + tail, then attach the leftover.' },
      { title: 'Merge Sorted Array', url: 'https://leetcode.com/problems/merge-sorted-array/', difficulty: 'Easy', note: 'Same merge, filled from the back to stay in place.' },
      { title: 'Remove Duplicates from Sorted List', url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-list/', difficulty: 'Easy', note: 'One pass: skip nodes equal to the next one.' },
      { title: 'Sort List', url: 'https://leetcode.com/problems/sort-list/', difficulty: 'Medium', note: 'Merge sort on a list: slow/fast to split, then merge.' },
      { title: 'Insertion Sort List', url: 'https://leetcode.com/problems/insertion-sort-list/', difficulty: 'Medium', note: 'Build a sorted list behind a dummy, inserting each node in place.' },
      { title: 'Merge k Sorted Lists', url: 'https://leetcode.com/problems/merge-k-sorted-lists/', difficulty: 'Hard', note: 'Min-heap of heads, or pairwise divide and conquer.' },
    ],
  });
})();
