// Unit: stacks-queues  (stack, stack-applications, queue, monotonic-stack, deque-monotonic-queue)
// 'stack' is the REFERENCE for data-structure playground mode (viz.mode = 'ds').
(function () {
  const { util } = DSA;

  DSA.topic({
    id: 'stack',
    title: 'Stack',
    level: 'beginner',
    minutes: 30,
    summary: 'Last-In-First-Out: push and pop happen at the same end (the top) in O(1).',
    tags: ['stack', 'LIFO', 'data structure'],
    prereqs: ['arrays-basics'],

    glance: {
      idea: 'A pile where you can only touch the <b>top</b>: add on top (<code>push</code>), take from the top (<code>pop</code>). The last thing in is the first thing out (<dfn title="Last In, First Out">LIFO</dfn>).',
      analogy: 'a stack of plates — you put plates on top and take plates off the top, never from the middle.',
      steps: [
        '<code>push(x)</code>: put x on top.',
        '<code>pop()</code>: remove and return the top item (check it is not empty first).',
        '<code>peek()</code>: look at the top item without removing it.',
        'All three take O(1) time.',
      ],
      when: [
        'You must <b>undo</b> or go back to the most recent thing (undo, browser back, backtracking).',
        'Matching pairs: brackets <code>( [ { } ] )</code>, HTML tags.',
        'You want recursion without recursion (iterative DFS), or "next greater element" problems (monotonic stack).',
      ],
      gotchas: [
        'Popping an empty stack (underflow): always check <code>isEmpty()</code> first.',
        'Java: use <code>ArrayDeque</code>, not the old <code>Stack</code> class.',
        'C++ <code>st.pop()</code> returns nothing; read <code>st.top()</code> first.',
      ],
    },
    story: [
      { title: 'A pile of plates', html: `<p class="big">You can only touch the top plate.</p><p>Put a plate on top → <b>push</b>. Take the top plate off → <b>pop</b>. The plate you put on <i>last</i> comes off <i>first</i>.</p>` },
      { title: 'Watch the order flip', html: `<div class="eg">push 1, push 2, push 3     pile (bottom→top): 1 2 3
pop → 3   pop → 2           pile: 1</div><p>Things come out in <b>reverse</b> order. That reversing power is why stacks are so useful.</p>` },
      { title: 'How it is built', html: `<p>Just use a normal list/array and treat its <b>end</b> as the top:</p><div class="eg">push(x) = append x to the end
pop()   = remove the last item</div><p>No shifting is needed, so every operation is instant: <b>O(1)</b>.</p>` },
      { title: 'You already use one', html: `<p>When a function calls another function, the computer <b>pushes</b> a note saying where to come back to. When the inner function finishes, it <b>pops</b> that note. This is the <b>call stack</b> — and it is why deep recursion can "overflow".</p>` },
      { title: 'Spot a stack problem', html: `<p>Ask yourself: <i>"Do I need the most recent unfinished thing?"</i></p><ul><li>Matching brackets → push openers, pop on closers.</li><li>Undo history → push actions, pop to undo.</li></ul><p>If the answer is yes, reach for a stack.</p>` },
    ],

    lesson: [
      {
        h: 'LIFO in one picture',
        html: `<p>Think of a stack of plates: you can only put a plate on <b>top</b> and only take the <b>top</b> plate off. The last item pushed is the first one popped — <b>L</b>ast <b>I</b>n, <b>F</b>irst <b>O</b>ut.</p>
        <table><tr><th>Operation</th><th>Meaning</th><th>Cost</th></tr>
        <tr><td><code>push(x)</code></td><td>put x on top</td><td>O(1)*</td></tr>
        <tr><td><code>pop()</code></td><td>remove and return top</td><td>O(1)</td></tr>
        <tr><td><code>peek()</code></td><td>read top without removing</td><td>O(1)</td></tr>
        <tr><td><code>isEmpty()</code></td><td>size == 0?</td><td>O(1)</td></tr></table>
        <p class="muted">* amortised O(1) with a dynamic array.</p>`,
      },
      {
        h: 'Two implementations',
        html: `<ul><li><b>Dynamic array</b>: top is the last index. <code>push</code> = append, <code>pop</code> = remove last. Cache-friendly; the usual choice (Python <code>list</code>, Java <code>ArrayDeque</code>, C++ <code>std::stack</code>/<code>vector</code>).</li>
        <li><b>Linked list</b>: top is the head node. Push/pop at the head are O(1) worst case, but each node costs extra memory for the pointer.</li></ul>
        <div class="callout">Popping an empty stack is <b>underflow</b> — always check <code>isEmpty()</code> first. In Java avoid the legacy <code>Stack</code> class; use <code>ArrayDeque</code>.</div>`,
      },
      {
        h: 'Where stacks appear',
        html: `<ul><li>The <b>call stack</b>: every function call pushes a frame; returning pops it. Recursion = implicit stack.</li>
        <li>Undo / browser back button, matching brackets, evaluating expressions, iterative DFS, monotonic-stack problems.</li></ul>`,
      },
      {
        h: 'Worked example: a trace',
        html: `<p>Start with an empty stack and run: <code>push 4, push 9, pop, push 2, peek, pop, pop</code>.</p>
        <table><tr><th>step</th><th>operation</th><th>stack (bottom → top)</th><th>returns</th></tr>
        <tr><td>1</td><td>push 4</td><td>4</td><td></td></tr>
        <tr><td>2</td><td>push 9</td><td>4 9</td><td></td></tr>
        <tr><td>3</td><td>pop</td><td>4</td><td>9</td></tr>
        <tr><td>4</td><td>push 2</td><td>4 2</td><td></td></tr>
        <tr><td>5</td><td>peek</td><td>4 2</td><td>2</td></tr>
        <tr><td>6</td><td>pop</td><td>4</td><td>2</td></tr>
        <tr><td>7</td><td>pop</td><td>(empty)</td><td>4</td></tr></table>
        <p>Items leave in the reverse of the order they arrived, except for those popped early. Only the top is ever touched, which is why every operation is O(1): there is nothing to search and nothing to shift.</p>`,
      },
      {
        h: 'Invariant, edge cases and common bugs',
        html: `<p><b>Invariant.</b> The array holds the items in arrival order, and the top is always the item that arrived last among those not yet popped. Every operation changes only the last position, so the invariant is trivially preserved.</p>
        <ul><li><b>Underflow</b>: <code>pop</code> or <code>peek</code> on an empty stack. Check <code>isEmpty()</code> first, or catch the exception. In C++, calling <code>top()</code> or <code>pop()</code> on an empty <code>std::stack</code> is undefined behaviour, not an exception.</li>
        <li><b>Overflow</b>: only for fixed-capacity stacks (an array of size N with a <code>top</code> index). A dynamic array resizes instead; the occasional O(n) copy is why push is <i>amortised</i> O(1).</li>
        <li><b>Wrong API</b>: Java's <code>Deque.push/pop/peek</code> all work at the <i>head</i>, so they behave as a stack; mixing in <code>offer/poll</code> (tail / head) gives a queue by accident. C++ <code>pop()</code> returns void, so read <code>top()</code> first.</li>
        <li><b>Deep recursion</b> is an implicit stack with a fixed size limit; a recursion 100000 deep overflows it. Convert to an explicit stack on the heap when the depth can be large.</li></ul>`,
      },
      {
        h: 'Variants and how to recognise a stack problem',
        html: `<ul><li><b>Min / max stack</b>: store with each element the minimum so far (or keep a second stack), giving O(1) <code>getMin</code>.</li>
        <li><b>Monotonic stack</b>: keep the stack sorted so that "next greater element" style questions take O(n).</li>
        <li><b>Stack of states</b>: iterative DFS, undo/redo (two stacks), backtracking with an explicit path.</li>
        <li><b>Stack from queues</b> (and the reverse): a classic exercise showing the two structures can simulate each other at a cost.</li></ul>
        <p><b>Interview signals.</b> "Most recent", "innermost", "matching", "undo", "nested", "reverse the order", "evaluate an expression", or a process where each new item may cancel or combine with the latest unresolved one. If your solution keeps asking "what was the last unresolved thing?", it is a stack. The next topics (stack applications, monotonic stack) build directly on this.</p>`,
      },
    ],
    takeaways: ['Push, pop and peek are all O(1).', 'Any recursion can be rewritten with an explicit stack.', 'Check for empty before pop/peek.'],

    pseudocode: [
      'push(x):',
      '  A.append(x)          // top = last index',
      'pop():',
      '  if A is empty: error "underflow"',
      '  return A.removeLast()',
      'peek():',
      '  if A is empty: error "empty"',
      '  return A[last]',
    ],

    code: {
      python: `
class Stack:
    def __init__(self):
        self._a = []

    def push(self, x):
        self._a.append(x)

    def pop(self):
        if not self._a:
            raise IndexError("pop from empty stack")
        return self._a.pop()

    def peek(self):
        if not self._a:
            raise IndexError("peek from empty stack")
        return self._a[-1]

    def is_empty(self):
        return not self._a

s = Stack(); s.push(1); s.push(2)
print(s.pop(), s.peek())  # 2 1
`,
      java: `
import java.util.ArrayDeque;
import java.util.Deque;

public class StackDemo {
    public static void main(String[] args) {
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(1);                       // push to top (head of the deque)
        stack.push(2);
        int top = stack.peek();              // 2 (null if empty)
        int x = stack.pop();                 // 2 (throws NoSuchElementException if empty)
        boolean empty = stack.isEmpty();
        System.out.println(top + " " + x + " " + empty);   // 2 2 false
    }
}
`,
      cpp: `
#include <iostream>
#include <stack>

int main() {
    std::stack<int> st;
    st.push(1);
    st.push(2);
    int top = st.top();   // 2 (undefined behaviour if empty: check first)
    st.pop();             // removes 2 (returns void)
    bool empty = st.empty();
    std::cout << top << " " << empty << "\\n";   // 2 0
}
`,
    },

    complexity: [
      { label: 'push', time: 'O(1) amortised', space: 'O(1)' },
      { label: 'pop / peek', time: 'O(1)', space: 'O(1)' },
      { label: 'search', time: 'O(n)', space: 'O(1)', note: 'not what stacks are for' },
    ],

    viz: [
      {
        title: 'Stack Playground',
        mode: 'ds',
        legend: { current: 'just pushed (new top)', swap: 'about to be popped', found: 'the top (peek)' },
        inputs: [{ name: 'init', label: 'Initial items (bottom → top)', type: 'numbers', default: '3, 7, 1' }],
        init: ({ init }) => ({ a: init.slice(0, 12) }),
        render: (s) => ({ msg: `Stack size = ${s.a.length}.`, views: [{ kind: 'stack', label: 'Stack', items: s.a }, { kind: 'array', label: 'Underlying array', items: s.a, pointers: s.a.length ? { top: s.a.length - 1 } : {} }] }),
        ops: [
          {
            label: 'Push', arg: { type: 'number', default: '5', label: 'value' },
            run: function* (s, x) {
              if (s.a.length >= 12) throw new Error('Playground limit: 12 items.');
              yield { line: 1, msg: `push(${x})`, views: [{ kind: 'stack', label: 'Stack', items: s.a }] };
              s.a.push(x);
              yield { line: 2, msg: `${x} is the new top.`, views: [{ kind: 'stack', label: 'Stack', items: s.a, states: { [s.a.length - 1]: 'current' } }] };
            },
          },
          {
            label: 'Pop',
            run: function* (s) {
              const n = s.a.length;
              yield { line: [3, 4], msg: 'pop(): check for underflow.', views: [{ kind: 'stack', label: 'Stack', items: s.a, states: n ? { [n - 1]: 'swap' } : {} }] };
              if (!n) { yield { line: 4, msg: '<b>Underflow</b>: the stack is empty.', views: [{ kind: 'stack', label: 'Stack', items: s.a }] }; return; }
              const x = s.a.pop();
              yield { line: 5, msg: `Popped ${x}.`, vars: { returned: x }, views: [{ kind: 'stack', label: 'Stack', items: s.a }] };
            },
          },
          {
            label: 'Peek',
            run: function* (s) {
              const n = s.a.length;
              yield { line: [6, 7], msg: 'peek(): check empty.', views: [{ kind: 'stack', label: 'Stack', items: s.a }] };
              if (!n) { yield { line: 7, msg: 'Empty stack — nothing to peek.', views: [{ kind: 'stack', label: 'Stack', items: s.a }] }; return; }
              yield { line: 8, msg: `Top is ${s.a[n - 1]} (not removed).`, vars: { returned: s.a[n - 1] }, views: [{ kind: 'stack', label: 'Stack', items: s.a, states: { [n - 1]: 'found' } }] };
            },
          },
        ],
      },
    ],

    quiz: [
      { q: 'Push 1, 2, 3, then pop twice, then push 4. What is on top?', options: ['1', '2', '3', '4'], answer: 3, explain: 'After pops the stack is [1]; pushing 4 makes 4 the top.' },
      { q: 'Which real-world mechanism is a stack?', options: ['Printer queue', 'Round-robin scheduler', 'Breadth-first search frontier', 'Function call frames'], answer: 3, explain: 'Each call pushes a frame; return pops it, which is LIFO.' },
      { q: 'Time complexity of pop on an array-backed stack?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 0, explain: 'Remove the last element — no shifting needed.' },
      { q: 'In Java, which is the recommended stack type?', options: ['java.util.Stack', 'PriorityQueue', 'ArrayDeque', 'LinkedList only'], answer: 2, explain: 'java.util.Stack is a synchronized legacy class built on Vector; ArrayDeque is faster and has a cleaner API.' },
      { q: 'Popping from an empty stack is called…', options: ['overflow', 'thrashing', 'collision', 'underflow'], answer: 3, explain: 'Underflow; overflow is pushing past a fixed capacity.' },
      { q: 'Operations: push 4, push 9, pop, push 2, pop, pop. What does the LAST pop return?', options: ['2', '9', '4', 'Nothing: it underflows'], answer: 2, explain: 'push 4, push 9 gives [4, 9]; pop returns 9 leaving [4]; push 2 gives [4, 2]; pop returns 2 leaving [4]; the last pop returns 4.' },
      { q: 'Why is push on a dynamic-array stack called "amortised" O(1) rather than plain O(1)?', options: ['It scans the array first', 'An occasional push triggers a resize that copies all elements, but this is rare enough to average out to O(1)', 'It must reverse the array', 'It depends on whether the values are sorted'], answer: 1, explain: 'When the array is full it is reallocated (usually doubled) and copied in O(n), but doubling makes this rare, so the average cost per push over many pushes is constant.' },
    ],

    problems: [
      { title: 'Baseball Game', url: 'https://leetcode.com/problems/baseball-game/', difficulty: 'Easy', note: 'Direct simulation: push scores, pop on "C", combine the top two on "+".' },
      { title: 'Valid Parentheses', url: 'https://leetcode.com/problems/valid-parentheses/', difficulty: 'Easy', note: 'Push openers; a closer must match the top.' },
      { title: 'Implement Stack using Queues', url: 'https://leetcode.com/problems/implement-stack-using-queues/', difficulty: 'Easy', note: 'After each push, rotate the queue size - 1 times.' },
      { title: 'Min Stack', url: 'https://leetcode.com/problems/min-stack/', difficulty: 'Medium', note: 'Keep a second stack of running minimums.' },
    ],
  });

  // >>> other topics of this unit go below <<<

  // ───────────────────────────── stack-applications ─────────────────────────────
  DSA.topic({
    id: 'stack-applications',
    title: 'Stack Applications (Parentheses, Expressions)',
    level: 'beginner',
    minutes: 45,
    summary: 'Use a stack to match nested brackets, evaluate postfix expressions, and convert infix to postfix (shunting-yard).',
    tags: ['stack', 'parentheses', 'postfix', 'shunting-yard', 'expression evaluation'],
    prereqs: ['stack'],

    glance: {
      idea: 'A stack remembers <b>unfinished business</b>: push what is waiting, pop it when its finisher arrives. One trick matches brackets, evaluates <b>postfix</b> math (<code>3 4 +</code>), and turns normal <b>infix</b> math (<code>3 + 4</code>) into postfix.',
      analogy: 'a pile of sticky notes: every opening bracket adds a note, and every closing bracket must tear off the top note.',
      steps: [
        '<b>Brackets:</b> push each opener; on a closer, the top must be its partner, then pop.',
        '<b>Brackets end:</b> valid only if the stack is empty at the end.',
        '<b>Postfix:</b> number → push. Operator → pop <code>b</code>, pop <code>a</code>, push <code>a op b</code>.',
        '<b>Postfix end:</b> exactly one value must remain: the answer.',
        '<b>Infix → postfix:</b> numbers go straight to the output. Before pushing an operator, pop stronger ones (or equal, if left-to-right) to the output. Never pop past a <code>(</code>.',
        '<code>(</code> is pushed as a fence; <code>)</code> pops to the output until the <code>(</code>, then drops it. Flush the rest at the end.',
        '<b>Cost:</b> every token is pushed and popped at most once: O(n) time, O(n) space.',
      ],
      when: [
        'Nested or paired things: brackets, HTML tags, "is this string valid?".',
        '"Evaluate this expression" or build a calculator.',
        'Nested decoding like <code>3[a2[c]]</code>, or path simplification with <code>..</code>.',
        'Inner-most thing must finish first (LIFO).',
      ],
      gotchas: [
        'A closer arriving on an <b>empty</b> stack: invalid, do not pop blindly.',
        'Leftover openers at the end (<code>((()</code>) also mean invalid.',
        'Postfix <code>a - b</code>: the <b>first</b> pop is <code>b</code>, the right side. Swapping gives wrong answers for <code>-</code> and <code>/</code>.',
        '<code>^</code> is right-to-left: <code>2^3^2</code> = 2^(3^2).',
      ],
    },
    story: [
      { title: 'Matching brackets', html: `<p class="big">Every <code>(</code> needs a <code>)</code>, and the newest open one must close first.</p><div class="eg">( [ ] )   fine
( [ ) ]   crossed: bad</div><p>"Newest first" is exactly how a <b>stack</b> behaves.</p>` },
      { title: 'Push openers, pop on closers', html: `<div class="eg">(  push          stack: (
[  push          stack: ( [
]  top is [ ✓ pop  stack: (
)  top is ( ✓ pop  stack: (empty)</div><p>Empty at the end means <b>valid</b>.</p>` },
      { title: 'Three ways to fail', html: `<div class="eg">())    closer, but stack empty
([)]   closer ) but top is [
((     openers left at the end</div><p>Each failure is one simple check on the stack: empty, wrong top, or not empty at the end.</p>` },
      { title: 'Postfix: math with no brackets', html: `<p><dfn title="Operators are written after their two numbers">Postfix</dfn> puts the operator <i>after</i> its numbers.</p><div class="eg">3 4 +      means 3 + 4 = 7
3 4 + 2 *  means (3 + 4) × 2 = 14</div><p>No brackets and no "which first?" rules are needed. Computers love it.</p>` },
      { title: 'Evaluate postfix with a stack', html: `<div class="eg">3 4 + 2 *
3  push           [3]
4  push           [3 4]
+  pop 4, pop 3 → 7   [7]
2  push           [7 2]
*  pop 2, pop 7 → 14  [14]</div><p>The <b>first</b> pop is the right-hand number. That matters for <code>-</code> and <code>/</code>.</p>` },
      { title: 'Normal math → postfix', html: `<p class="big">Hold operators on a stack until it is safe to release them.</p><div class="eg">1 + 2 * 3   →   1 2 3 * +</div><p>Numbers go straight out. Before pushing an operator, pop any waiting operator that must run <b>first</b> (<code>*</code> goes before <code>+</code>). <code>( )</code> act as a fence. Cost: one pass over the tokens, about n steps for n tokens.</p>` },
      { title: 'See it move', html: `<p>Open the visualizer tabs: watch each bracket, number or operator go on and off the stack. Try the <b>Wrong type</b> and <b>Malformed</b> presets to see each failure.</p>` },
    ],

    lesson: [
      {
        h: 'The core idea: "the most recent unfinished thing"',
        html: `<p>A stack is the right tool whenever a problem has <b>nested structure</b>: something opens, other things open and close inside it, and only then does it close. At any moment, the thing you must deal with next is the <i>most recently opened, still unfinished</i> one. That is exactly what <code>peek()</code> gives you.</p>
        <p>Real examples of nesting: brackets in code, HTML tags, function calls (the call stack itself), arithmetic with parentheses, folders in a path (<code>a/b/../c</code>), and encoded strings like <code>3[a2[c]]</code>. Whenever you read "match", "balanced", "nested", "evaluate an expression", "simplify a path", "undo the last", think <b>stack</b> first.</p>
        <div class="callout">Mental template: scan left to right. On an <i>opener</i> or an <i>operand</i>, push. On a <i>closer</i> or an <i>operator</i>, pop what you need, combine or compare, and (sometimes) push the result back.</div>`,
      },
      {
        h: 'Application 1: balanced brackets',
        html: `<p>Problem: given a string of <code>()[]{}</code>, decide whether every bracket is closed by the correct type, in the correct order. So <code>{[()]}</code> is valid, but <code>([)]</code> and <code>(()</code> and <code>())</code> are not.</p>
        <p><b>Algorithm.</b> Scan the characters. Push every opener. When you see a closer, the top of the stack must be its matching opener; if so pop it, otherwise the string is invalid. At the end the stack must be empty.</p>
        <p>Trace on <code>{[(])}</code>:</p>
        <table><tr><th>i</th><th>char</th><th>action</th><th>stack (bottom → top)</th></tr>
        <tr><td>0</td><td><code>{</code></td><td>push</td><td><code>{</code></td></tr>
        <tr><td>1</td><td><code>[</code></td><td>push</td><td><code>{ [</code></td></tr>
        <tr><td>2</td><td><code>(</code></td><td>push</td><td><code>{ [ (</code></td></tr>
        <tr><td>3</td><td><code>]</code></td><td>needs <code>[</code> but top is <code>(</code></td><td><b>invalid → return false</b></td></tr></table>
        <p><b>Why it is correct (invariant).</b> After processing a prefix, the stack holds exactly the openers that are still waiting for their closers, in the order they were opened. The next closer must close the <i>innermost</i> open bracket (otherwise the nesting would cross), and the innermost one is the top. Pop-on-match removes that pair; anything else is a proof of invalid nesting.</p>
        <p><b>Three distinct failure modes</b> (a good solution handles all three): (1) a closer arrives on an <i>empty</i> stack, as in <code>())</code>; (2) a closer arrives but the top is the <i>wrong type</i>, as in <code>([)]</code>; (3) the scan finishes with <i>leftover openers</i>, as in <code>((()</code>. Forgetting (1) causes a crash from popping an empty stack; forgetting (3) accepts <code>(</code> as valid.</p>
        <p>A tiny optimisation: if the string length is odd it can never be balanced, so return false immediately. Another: instead of pushing the opener, push the <i>expected closer</i>; then the check is simply <code>top == c</code>.</p>`,
      },
      {
        h: 'Application 2: evaluating a postfix expression',
        html: `<p>We write arithmetic in <b>infix</b> (<code>3 + 4</code>) but computers prefer <b>postfix</b>, also called Reverse Polish Notation (<code>3 4 +</code>), where the operator comes <i>after</i> its operands. Postfix needs no parentheses and no precedence rules: the order of the tokens already encodes the order of evaluation.</p>
        <p><b>Algorithm.</b> Scan tokens left to right. A number is pushed. An operator pops two operands, applies itself, and pushes the result. At the end exactly one value remains: the answer.</p>
        <p>Trace on <code>5 1 2 + 4 * + 3 -</code> (infix: <code>5 + (1 + 2) * 4 - 3</code>):</p>
        <table><tr><th>token</th><th>stack after</th><th>note</th></tr>
        <tr><td>5</td><td>5</td><td></td></tr><tr><td>1</td><td>5 1</td><td></td></tr><tr><td>2</td><td>5 1 2</td><td></td></tr>
        <tr><td>+</td><td>5 3</td><td>1 + 2</td></tr><tr><td>4</td><td>5 3 4</td><td></td></tr>
        <tr><td>*</td><td>5 12</td><td>3 * 4</td></tr><tr><td>+</td><td>17</td><td>5 + 12</td></tr>
        <tr><td>3</td><td>17 3</td><td></td></tr><tr><td>-</td><td>14</td><td>17 - 3</td></tr></table>
        <div class="callout warn"><b>Operand order matters.</b> The <i>first</i> value you pop is the <b>right</b> operand. For <code>9 3 -</code> you pop <code>b = 3</code>, then <code>a = 9</code>, and compute <code>a - b = 6</code>. Getting this backwards gives -6 and is the classic bug for <code>-</code> and <code>/</code>. Also remember integer division in Java/C++ truncates toward zero, while Python's <code>//</code> floors; use <code>int(a / b)</code> in Python to match.</div>
        <p>Edge cases: an operator when fewer than two values are on the stack (malformed input, <i>underflow</i>); division by zero; more than one value left at the end (too many operands); negative numbers such as <code>-3</code> as a single token (so treat a token as an operator only if it is exactly one of <code>+ - * /</code>).</p>`,
      },
      {
        h: 'Application 3: infix to postfix (shunting-yard)',
        html: `<p>To evaluate a human-written expression like <code>3 + 4 * (2 - 1)</code>, convert it to postfix first, then use the evaluator above. Dijkstra's <b>shunting-yard</b> algorithm does this with an <b>operator stack</b> and an output list.</p>
        <ul><li><b>Number</b>: append straight to the output (operands never reorder).</li>
        <li><b><code>(</code></b>: push it.</li>
        <li><b><code>)</code></b>: pop operators to the output until you reach <code>(</code>; discard that <code>(</code>.</li>
        <li><b>Operator <code>t</code></b>: while the stack top is an operator that binds <i>tighter</i> than <code>t</code> (or equally tight and <code>t</code> is left-associative), pop it to the output. Then push <code>t</code>.</li>
        <li><b>End</b>: pop everything left to the output.</li></ul>
        <p>Precedence: <code>^</code> (3, right-associative), <code>* /</code> (2), <code>+ -</code> (1). Associativity decides ties: in <code>2 - 3 - 4</code> the first <code>-</code> must be emitted before the second arrives (left-assoc) giving <code>2 3 - 4 -</code> = -5. In <code>2 ^ 3 ^ 2</code> we do <i>not</i> pop the first <code>^</code> (right-assoc), giving <code>2 3 2 ^ ^</code> = 512.</p>
        <p>Trace on <code>1 + 2 * 3</code>: <code>1</code> goes to output; <code>+</code> is pushed; <code>2</code> to output; <code>*</code> arrives, top is <code>+</code> which binds <i>looser</i>, so no pop, push <code>*</code>; <code>3</code> to output; at the end pop <code>*</code> then <code>+</code>: output <code>1 2 3 * +</code>. The stack never holds an operator of lower precedence above a higher one: it stays ordered by precedence, a first hint of the <i>monotonic stack</i> idea you will meet next.</p>
        <p>Common bugs: forgetting that <code>(</code> must never be popped by an operator (it acts as a floor), missing a closer for <code>(</code> at the end (mismatched parentheses, detect when flushing and you pop a <code>(</code>), and getting associativity wrong for <code>^</code> or <code>-</code>.</p>`,
      },
      {
        h: 'More stack patterns and how to recognise them',
        html: `<ul>
        <li><b>Remove adjacent duplicates / cancel pairs</b> (<code>abbaca</code> → <code>ca</code>): push; if the top equals the new char, pop instead.</li>
        <li><b>Backspace string compare</b>: <code>#</code> pops the last character; compare the two final stacks.</li>
        <li><b>Simplify Unix path</b>: split on <code>/</code>; <code>..</code> pops, <code>.</code> and empty are skipped, names are pushed.</li>
        <li><b>Decode String</b> (<code>3[a2[c]]</code>): push the current partial string and repeat count when you see <code>[</code>; on <code>]</code> pop and combine. Nested = stack.</li>
        <li><b>Basic Calculator</b> with parentheses and unary minus: push the running result and sign when entering <code>(</code>, restore on <code>)</code>.</li>
        <li><b>Recursion to iteration</b>: an explicit stack of states replaces the call stack (iterative DFS, in-order traversal).</li>
        <li><b>Longest valid parentheses</b>: keep a stack of indices (with a base sentinel) to measure the length of the matched stretch.</li></ul>
        <p><b>How to spot them in an interview.</b> Look for phrases like "most recent", "innermost", "matching pair", "undo", "nested", "evaluate", or a process where an item's fate depends on the <i>latest</i> unresolved item. If you find yourself wanting to look back at the previous unresolved element again and again, that is a stack.</p>
        <p><b>Complexity.</b> Each character or token is pushed at most once and popped at most once, so every one of these algorithms runs in <b>O(n) time</b>. Space is <b>O(n)</b> in the worst case (for example <code>((((((</code> keeps every opener on the stack). When the alphabet is a single bracket type you can replace the stack with a counter and get O(1) space, but the moment two or more types must nest properly, the stack is necessary.</p>`,
      },
    ],
    takeaways: [
      'Nested or "most recent unfinished" structure means stack: push openers/operands, pop on closers/operators.',
      'Bracket matching has three failure modes: closer on empty stack, wrong type on top, leftover openers at the end.',
      'Postfix evaluation: the <b>first</b> popped value is the <b>right</b> operand (matters for - and /).',
      'Shunting-yard: pop while top has higher precedence (or equal and left-associative), then push; "(" is never popped by operators.',
      'All of these are O(n) time and O(n) space because each token is pushed and popped at most once.',
    ],

    pseudocode: [
      'isValid(s):',
      '  stack = empty',
      '  for each char c in s:',
      '    if c is an opener: push(c)',
      '    else if c is a closer:',
      '      if stack is empty or top != matching opener of c: return false',
      '      pop()',
      '  return stack is empty',
    ],

    code: {
      python: `
PAIRS = {')': '(', ']': '[', '}': '{'}

def is_valid(s):
    st = []
    for c in s:
        if c in '([{':
            st.append(c)
        elif c in PAIRS:
            if not st or st[-1] != PAIRS[c]:   # empty stack or wrong type
                return False
            st.pop()
    return not st                              # leftover openers => invalid

def eval_postfix(tokens):
    st = []
    for t in tokens:
        if t in ('+', '-', '*', '/', '^'):
            b = st.pop()                       # right operand is popped FIRST
            a = st.pop()
            if t == '+': st.append(a + b)
            elif t == '-': st.append(a - b)
            elif t == '*': st.append(a * b)
            elif t == '/': st.append(int(a / b))   # truncate toward zero
            else: st.append(a ** b)
        else:
            st.append(int(t))
    return st.pop()

PREC = {'+': 1, '-': 1, '*': 2, '/': 2, '^': 3}

def to_postfix(tokens):
    out, ops = [], []
    for t in tokens:
        if t.lstrip('-').isdigit():
            out.append(t)
        elif t == '(':
            ops.append(t)
        elif t == ')':
            while ops[-1] != '(':
                out.append(ops.pop())
            ops.pop()                          # discard '('
        else:
            # '^' is right-associative: do not pop an equal-precedence '^'
            while ops and ops[-1] != '(' and (
                PREC[ops[-1]] > PREC[t] or (PREC[ops[-1]] == PREC[t] and t != '^')):
                out.append(ops.pop())
            ops.append(t)
    while ops:
        out.append(ops.pop())
    return out

assert is_valid("{[()]}") and not is_valid("([)]") and not is_valid("(()") and not is_valid("())")
assert eval_postfix("5 1 2 + 4 * + 3 -".split()) == 14
assert eval_postfix("9 3 -".split()) == 6
assert to_postfix("1 + 2 * 3".split()) == "1 2 3 * +".split()
assert to_postfix("2 - 3 - 4".split()) == "2 3 - 4 -".split()
assert to_postfix("3 + 4 * 2 / ( 1 - 5 ) ^ 2 ^ 3".split()) == "3 4 2 * 1 5 - 2 3 ^ ^ / +".split()
print("all good")
`,
      java: `
import java.util.*;

public class StackApplications {
    static boolean isValid(String s) {
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') {
                st.push(c);
            } else if (c == ')' || c == ']' || c == '}') {
                if (st.isEmpty()) return false;            // closer on empty stack
                char o = st.pop();
                if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{'))
                    return false;                          // wrong type
            }
        }
        return st.isEmpty();                               // leftover openers => invalid
    }

    static int evalPostfix(String[] tokens) {
        Deque<Integer> st = new ArrayDeque<>();
        for (String t : tokens) {
            if (t.length() == 1 && "+-*/^".indexOf(t.charAt(0)) >= 0) {
                int b = st.pop();                          // right operand first
                int a = st.pop();
                switch (t.charAt(0)) {
                    case '+': st.push(a + b); break;
                    case '-': st.push(a - b); break;
                    case '*': st.push(a * b); break;
                    case '/': st.push(a / b); break;       // truncates toward zero
                    default:  st.push((int) Math.pow(a, b)); // '^'
                }
            } else {
                st.push(Integer.parseInt(t));
            }
        }
        return st.pop();
    }

    static int prec(String op) {
        switch (op) { case "^": return 3; case "*": case "/": return 2; default: return 1; }
    }

    static List<String> toPostfix(String[] tokens) {
        List<String> out = new ArrayList<>();
        Deque<String> ops = new ArrayDeque<>();
        for (String t : tokens) {
            if (Character.isDigit(t.charAt(t.length() - 1))) {
                out.add(t);
            } else if (t.equals("(")) {
                ops.push(t);
            } else if (t.equals(")")) {
                while (!ops.peek().equals("(")) out.add(ops.pop());
                ops.pop();                                 // discard "("
            } else {
                while (!ops.isEmpty() && !ops.peek().equals("(")
                        && (prec(ops.peek()) > prec(t) || (prec(ops.peek()) == prec(t) && !t.equals("^"))))
                    out.add(ops.pop());
                ops.push(t);
            }
        }
        while (!ops.isEmpty()) out.add(ops.pop());
        return out;
    }

    public static void main(String[] args) {
        System.out.println(isValid("{[()]}") + " " + isValid("([)]"));                 // true false
        System.out.println(evalPostfix("5 1 2 + 4 * + 3 -".split(" ")));              // 14
        System.out.println(toPostfix("2 - 3 - 4".split(" ")));                        // [2, 3, -, 4, -]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

bool isValid(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else if (c == ')' || c == ']' || c == '}') {
            if (st.empty()) return false;                  // closer on empty stack
            char o = st.top(); st.pop();
            if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{'))
                return false;                              // wrong type
        }
    }
    return st.empty();                                     // leftover openers => invalid
}

int evalPostfix(const vector<string>& tokens) {
    stack<int> st;
    for (const string& t : tokens) {
        if (t.size() == 1 && string("+-*/^").find(t[0]) != string::npos) {
            int b = st.top(); st.pop();                    // right operand first
            int a = st.top(); st.pop();
            switch (t[0]) {
                case '+': st.push(a + b); break;
                case '-': st.push(a - b); break;
                case '*': st.push(a * b); break;
                case '/': st.push(a / b); break;           // truncates toward zero
                default:  st.push((int)lround(pow(a, b))); // '^'
            }
        } else {
            st.push(stoi(t));
        }
    }
    return st.top();
}

int prec(const string& op) { return op == "^" ? 3 : (op == "*" || op == "/") ? 2 : 1; }

vector<string> toPostfix(const vector<string>& tokens) {
    vector<string> out;
    stack<string> ops;
    for (const string& t : tokens) {
        if (isdigit(t.back())) {
            out.push_back(t);
        } else if (t == "(") {
            ops.push(t);
        } else if (t == ")") {
            while (ops.top() != "(") { out.push_back(ops.top()); ops.pop(); }
            ops.pop();                                     // discard "("
        } else {
            while (!ops.empty() && ops.top() != "(" &&
                   (prec(ops.top()) > prec(t) || (prec(ops.top()) == prec(t) && t != "^"))) {
                out.push_back(ops.top()); ops.pop();
            }
            ops.push(t);
        }
    }
    while (!ops.empty()) { out.push_back(ops.top()); ops.pop(); }
    return out;
}

int main() {
    cout << isValid("{[()]}") << isValid("([)]") << "\\n";          // 10
    cout << evalPostfix({"5","1","2","+","4","*","+","3","-"}) << "\\n"; // 14
    for (auto& t : toPostfix({"2","-","3","-","4"})) cout << t << ' ';  // 2 3 - 4 -
    cout << "\\n";
}
`,
    },

    complexity: [
      { label: 'Balanced brackets', time: 'O(n)', space: 'O(n)', note: 'worst case: all openers' },
      { label: 'Postfix evaluation', time: 'O(n)', space: 'O(n)', note: 'stack holds pending operands' },
      { label: 'Shunting-yard', time: 'O(n)', space: 'O(n)', note: 'each token pushed/popped at most once' },
    ],
    complexityNote: '<p>The nested <code>while</code> loops in shunting-yard look quadratic, but every operator is pushed once and popped once, so the total work is linear (amortised analysis).</p>',

    viz: [
      {
        title: 'Balanced Brackets',
        legend: { current: 'top of the stack', frontier: 'opener still waiting', compare: 'closer and its matching opener', done: 'matched', error: 'mismatch', dim: 'not a bracket, skipped' },
        inputs: [{ name: 's', label: 'Bracket string', type: 'string', default: '{[()()]}', placeholder: '([{}])' }],
        presets: [
          { label: 'Valid mixed', values: { s: '[{()}]({})' } },
          { label: 'Wrong type', values: { s: '([)]' } },
          { label: 'Extra closer', values: { s: '())' } },
          { label: 'Unclosed', values: { s: '((()' } },
        ],
        random: () => {
          const O = '([{', C = ')]}';
          const n = util.randInt(3, 5);
          const open = [];
          let s = '', opened = 0;
          while (opened < n || open.length) {
            if (opened < n && (!open.length || Math.random() < 0.55)) { const k = util.randInt(0, 2); s += O[k]; open.push(k); opened++; }
            else s += C[open.pop()];
          }
          if (Math.random() < 0.5) { const p = util.randInt(0, s.length - 1); s = s.slice(0, p) + (O + C)[util.randInt(0, 5)] + s.slice(p + 1); }
          return { s };
        },
        run: function* ({ s }) {
          if (s.length < 1 || s.length > 20) throw new Error('Use 1 to 20 characters.');
          const chars = s.split('');
          const OPEN = '([{', CLOSE = ')]}';
          const st = [], idx = [], states = {};
          const view = (extra, ptr) => [
            { kind: 'array', label: 'Input', items: chars, states: Object.assign({}, states, extra), pointers: ptr || {} },
            { kind: 'stack', label: 'Stack (bottom → top)', items: st.slice(), states: st.length ? { [st.length - 1]: 'current' } : {} },
          ];
          yield { line: 2, msg: 'Empty stack. Openers wait here; each closer must match the top one.', vars: { depth: 0 }, views: view({}) };
          for (let i = 0; i < chars.length; i++) {
            const c = chars[i];
            if (OPEN.includes(c)) {
              st.push(c); idx.push(i); states[i] = 'frontier';
              yield { line: 4, msg: `<code>${DSA.esc(c)}</code> is an opener: push it and wait for its closer.`, vars: { i, c, depth: st.length }, views: view({}, { i }) };
            } else if (CLOSE.includes(c)) {
              const want = OPEN[CLOSE.indexOf(c)];
              if (!st.length) {
                yield { line: 6, msg: `<code>${DSA.esc(c)}</code> is a closer but the stack is <b>empty</b>, so nothing matches. <b>Invalid</b>.`, vars: { i, c, result: false }, views: view({ [i]: 'error' }, { i }) };
                return;
              }
              const top = st[st.length - 1];
              if (top !== want) {
                yield { line: 6, msg: `<code>${DSA.esc(c)}</code> needs <code>${want}</code> on top, but the top is <code>${DSA.esc(top)}</code>. <b>Invalid</b>.`, vars: { i, c, top, result: false }, views: view({ [i]: 'error', [idx[idx.length - 1]]: 'error' }, { i }) };
                return;
              }
              yield { line: 6, msg: `<code>${DSA.esc(c)}</code> closes <code>${DSA.esc(top)}</code>: a match.`, vars: { i, c, top, depth: st.length }, views: view({ [i]: 'compare', [idx[idx.length - 1]]: 'compare' }, { i }) };
              st.pop(); const j = idx.pop(); states[j] = 'done'; states[i] = 'done';
              yield { line: 7, msg: 'Pop the matched opener (both turn green).', vars: { i, c, depth: st.length }, views: view({}, { i }) };
            } else {
              states[i] = 'dim';
              yield { line: 3, msg: `<code>${DSA.esc(c)}</code> is not a bracket: skip it.`, vars: { i, c, depth: st.length }, views: view({}, { i }) };
            }
          }
          if (!st.length) {
            yield { line: 8, msg: 'Stack is empty: every opener got matched. <b>Valid</b>.', vars: { result: true }, views: view({}) };
          } else {
            const bad = {}; idx.forEach((j) => { bad[j] = 'error'; });
            yield { line: 8, msg: `${st.length} opener(s) never got closed. <b>Invalid</b>.`, vars: { leftover: st.length, result: false }, views: view(bad) };
          }
        },
      },
      {
        title: 'Postfix Evaluation',
        legend: { current: 'token being read / newest on stack', compare: 'the two numbers being combined', found: 'result just pushed', done: 'already read', error: 'malformed input' },
        inputs: [{ name: 'expr', label: 'Postfix tokens (space separated; + - * / ^)', type: 'string', default: '5 1 2 + 4 * + 3 -' }],
        presets: [
          { label: 'Order matters', values: { expr: '9 3 - 2 /' } },
          { label: 'Simple', values: { expr: '3 4 + 2 *' } },
          { label: 'Power', values: { expr: '2 3 2 ^ ^' } },
          { label: 'Malformed', values: { expr: '4 +' } },
        ],
        random: () => {
          const n = util.randInt(3, 5), ops = '+-*';
          let nl = n, ol = n - 1, cnt = 0;
          const out = [];
          while (nl || ol) {
            if (nl && (cnt < 2 || Math.random() < 0.5)) { out.push(util.randInt(1, 9)); nl--; cnt++; }
            else { out.push(ops[util.randInt(0, 2)]); ol--; cnt--; }
          }
          return { expr: out.join(' ') };
        },
        pseudocode: [
          'evalPostfix(tokens):',
          '  stack = empty',
          '  for each token t:',
          '    if t is a number: push(t)',
          '    else:                       // t is an operator',
          '      b = pop(); a = pop()      // b is popped FIRST (right operand)',
          '      push(a t b)',
          '  return pop()',
        ],
        run: function* ({ expr }) {
          const toks = expr.trim().split(/\s+/).filter(Boolean);
          if (toks.length < 1 || toks.length > 15) throw new Error('Use 1 to 15 tokens.');
          for (const t of toks) if (!/^-?\d+$/.test(t) && !['+', '-', '*', '/', '^'].includes(t)) throw new Error(`Bad token "${t}". Use integers and + - * / ^ separated by spaces.`);
          const st = [], states = {};
          const view = (extra, ptr, sst) => [
            { kind: 'array', label: 'Tokens', items: toks, states: Object.assign({}, states, extra), pointers: ptr || {} },
            { kind: 'stack', label: 'Operand stack (bottom → top)', items: st.slice(), states: sst || {} },
          ];
          yield { line: 2, msg: 'Start with an empty stack of numbers.', vars: {}, views: view({}) };
          for (let i = 0; i < toks.length; i++) {
            const t = toks[i];
            if (/^-?\d+$/.test(t)) {
              st.push(Number(t)); states[i] = 'done';
              yield { line: 4, msg: `<code>${t}</code> is a number: push it.`, vars: { i, t, size: st.length }, views: view({ [i]: 'current' }, { i }, { [st.length - 1]: 'current' }) };
              continue;
            }
            if (st.length < 2) {
              yield { line: 6, msg: `Operator <code>${t}</code> needs two numbers but the stack has ${st.length}. <b>Malformed expression</b>.`, vars: { i, t, size: st.length }, views: view({ [i]: 'error' }, { i }) };
              return;
            }
            const n = st.length;
            yield { line: 6, msg: `Operator <code>${t}</code>: pop <b>b = ${st[n - 1]}</b> (right side, comes off first), then <b>a = ${st[n - 2]}</b>.`, vars: { i, t, a: st[n - 2], b: st[n - 1] }, views: view({ [i]: 'current' }, { i }, { [n - 1]: 'compare', [n - 2]: 'compare' }) };
            const b = st.pop(), a = st.pop();
            let r;
            if (t === '+') r = a + b; else if (t === '-') r = a - b; else if (t === '*') r = a * b;
            else if (t === '/') {
              if (b === 0) {
                yield { line: 7, msg: `Cannot divide ${a} by 0. Stop.`, vars: { i, t, a, b }, views: view({ [i]: 'error' }, { i }) };
                return;
              }
              r = Math.trunc(a / b);
            } else {
              if (b < 0 || b > 30) throw new Error('Exponent must be between 0 and 30 in this demo.');
              r = Math.pow(a, b);
            }
            states[i] = 'done';
            st.push(r);
            yield { line: 7, msg: `Compute ${a} ${t} ${b} = <b>${r}</b> and push the result.`, vars: { i, t, a, b, result: r }, views: view({}, { i }, { [st.length - 1]: 'found' }) };
          }
          if (st.length === 1) yield { line: 8, msg: `One value is left: the answer is <b>${st[0]}</b>.`, vars: { answer: st[0] }, views: view({}, {}, { 0: 'found' }) };
          else yield { line: 8, msg: `${st.length} values are left: too many numbers. <b>Malformed expression</b>.`, vars: { size: st.length }, views: view({}, {}, Object.fromEntries(st.map((_, k) => [k, 'error']))) };
        },
      },
      {
        title: 'Infix → Postfix (Shunting-yard)',
        legend: { current: 'token being read', done: 'already read', special: '( fence on the stack', compare: 'top operator being compared', found: 'operator just pushed', error: 'mismatched parentheses' },
        inputs: [{ name: 'expr', label: 'Infix expression (+ - * / ^ and parentheses, no unary minus)', type: 'string', default: '3 + 4 * ( 2 - 1 ) ^ 2' }],
        presets: [
          { label: 'Precedence', values: { expr: '1 + 2 * 3' } },
          { label: 'Left-assoc', values: { expr: '2 - 3 - 4' } },
          { label: 'Right-assoc ^', values: { expr: '2 ^ 3 ^ 2' } },
          { label: 'Parentheses', values: { expr: '( 1 + 2 ) * ( 3 + 4 )' } },
          { label: 'Classic', values: { expr: '3 + 4 * 2 / ( 1 - 5 ) ^ 2 ^ 3' } },
        ],
        random: () => {
          const n = util.randInt(3, 4), ops = '+-*/';
          const nums = util.randArray(n, 1, 9), o = Array.from({ length: n - 1 }, () => ops[util.randInt(0, 3)]);
          const w = Math.random() < 0.6 ? util.randInt(0, n - 2) : -1;
          const toks = [];
          for (let k = 0; k < n; k++) {
            if (k === w) toks.push('(');
            toks.push(nums[k]);
            if (k === w + 1 && w >= 0) toks.push(')');
            if (k < n - 1) toks.push(o[k]);
          }
          return { expr: toks.join(' ') };
        },
        pseudocode: [
          'toPostfix(tokens):',
          '  out = [], ops = empty stack',
          '  for each token t:',
          '    if t is a number: out.append(t)',
          '    else if t == "(": ops.push(t)',
          '    else if t == ")":',
          '      while top(ops) != "(": out.append(ops.pop())',
          '      ops.pop()                       // discard the "("',
          '    else:                             // t is an operator',
          '      while top(ops) is an operator and (prec(top) > prec(t) or (prec(top) == prec(t) and t is left-assoc)):',
          '        out.append(ops.pop())',
          '      ops.push(t)',
          '  while ops not empty: out.append(ops.pop())',
          '  return out',
        ],
        run: function* ({ expr }) {
          const toks = expr.match(/\d+|[-+*/^()]/g) || [];
          if (expr.replace(/\d+|[-+*/^()]|\s+/g, '') !== '') throw new Error('Only integers, + - * / ^ and parentheses are allowed.');
          if (toks.length < 1 || toks.length > 20) throw new Error('Use 1 to 20 tokens.');
          const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
          const out = [], ops = [], states = {};
          const view = (extra, ptr, ost) => [
            { kind: 'array', label: 'Infix tokens', items: toks, states: Object.assign({}, states, extra), pointers: ptr || {} },
            { kind: 'stack', label: 'Operator stack (bottom → top)', items: ops.slice(), states: ost || {} },
            { kind: 'queue', label: 'Output (postfix, front → rear)', items: out.slice() },
          ];
          yield { line: 2, msg: 'Start with an empty output and an empty operator stack.', vars: {}, views: view({}) };
          for (let i = 0; i < toks.length; i++) {
            const t = toks[i];
            states[i] = 'done';
            if (/^\d+$/.test(t)) {
              out.push(t);
              yield { line: 4, msg: `<code>${t}</code> is a number: send it straight to the output.`, vars: { i, t }, views: view({ [i]: 'current' }, { i }) };
            } else if (t === '(') {
              ops.push(t);
              yield { line: 5, msg: 'Push <code>(</code>. It is a fence: nothing under it is popped until <code>)</code>.', vars: { i, t }, views: view({ [i]: 'current' }, { i }, { [ops.length - 1]: 'special' }) };
            } else if (t === ')') {
              yield { line: 6, msg: 'Found <code>)</code>: pop operators to the output until we reach the <code>(</code>.', vars: { i, t }, views: view({ [i]: 'current' }, { i }) };
              while (ops.length && ops[ops.length - 1] !== '(') {
                const o = ops.pop(); out.push(o);
                yield { line: 7, msg: `Pop <code>${o}</code> to the output.`, vars: { i, t, popped: o }, views: view({ [i]: 'current' }, { i }) };
              }
              if (!ops.length) {
                yield { line: 7, msg: 'No <code>(</code> to match: <b>unmatched parentheses</b>.', vars: { i, t }, views: view({ [i]: 'error' }, { i }) };
                return;
              }
              ops.pop();
              yield { line: 8, msg: 'Drop the <code>(</code>. Parentheses never go to the output.', vars: { i, t }, views: view({ [i]: 'current' }, { i }) };
            } else {
              yield { line: 9, msg: `Operator <code>${t}</code> (strength ${PREC[t]}). Pop stronger ones first.`, vars: { i, t }, views: view({ [i]: 'current' }, { i }, ops.length ? { [ops.length - 1]: 'compare' } : {}) };
              while (ops.length) {
                const top = ops[ops.length - 1];
                if (top === '(') break;
                if (PREC[top] > PREC[t] || (PREC[top] === PREC[t] && t !== '^')) {
                  ops.pop(); out.push(top);
                  yield { line: [10, 11], msg: `Top <code>${top}</code> ${PREC[top] > PREC[t] ? 'is stronger' : 'ties and goes first (left to right)'}: pop it to the output.`, vars: { i, t, popped: top }, views: view({ [i]: 'current' }, { i }) };
                } else break;
              }
              ops.push(t);
              yield { line: 12, msg: `Push <code>${t}</code>.`, vars: { i, t }, views: view({ [i]: 'current' }, { i }, { [ops.length - 1]: 'found' }) };
            }
          }
          yield { line: 13, msg: 'Input done: move the remaining operators to the output.', vars: {}, views: view({}) };
          while (ops.length) {
            const o = ops.pop();
            if (o === '(') {
              yield { line: 13, msg: 'A <code>(</code> was never closed: <b>unmatched parentheses</b>.', vars: {}, views: view({}, {}) };
              return;
            }
            out.push(o);
            yield { line: 13, msg: `Pop <code>${o}</code> to the output.`, vars: { popped: o }, views: view({}) };
          }
          yield { line: 14, msg: `Postfix: <b>${out.join(' ')}</b>`, vars: { postfix: out.join(' ') }, views: view({}) };
        },
      },
    ],

    quiz: [
      { q: 'Which string is NOT balanced?', options: ['{[()]}', '([)]', '(()())', '[]{}()'], answer: 1, explain: 'In "([)]" the "]" arrives while the top of the stack is "(", so the nesting crosses. The others nest properly.' },
      { q: 'What does the postfix expression "5 1 2 + 4 * + 3 -" evaluate to?', options: ['9', '17', '20', '14'], answer: 3, explain: '1 2 + = 3; 3 4 * = 12; 5 12 + = 17; 17 3 - = 14. The infix form is 5 + (1+2)*4 - 3.' },
      { q: 'In shunting-yard on "2 - 3 - 4", when the second "-" arrives and the first "-" is on top of the operator stack, what happens?', options: ['Pop the first "-" to the output, then push the second', 'Push the second "-" on top without popping', 'Discard the second "-"', 'Pop every operator including parentheses'], answer: 0, explain: '"-" is left-associative with equal precedence, so the earlier one must be applied first: output "2 3 - 4 -" = -5. Pushing without popping would give "2 3 4 - -" = 3, which is wrong.' },
      { q: 'What is the worst-case extra space of the bracket-matching algorithm on "((((((("?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, explain: 'All openers are pushed and none are popped, so the stack grows to n.' },
      { q: 'While evaluating postfix "9 3 -", the first value popped for the operator is...', options: ['9, the left operand', '3, the right operand; the next pop (9) is the left operand', 'Either one; subtraction is symmetric', 'Chosen by operator precedence'], answer: 1, explain: '3 was pushed last so it pops first and is the right operand b. The result is a - b = 9 - 3 = 6. Subtraction and division are not commutative, so order matters.' },
      { q: 'What is the shunting-yard output for "1 + 2 * 3"?', options: ['1 2 + 3 *', '1 2 3 + *', '+ 1 * 2 3', '1 2 3 * +'], answer: 3, explain: '"*" binds tighter than "+" so "+" stays on the stack while "*" is pushed above it; at the end "*" pops first, then "+".' },
      { q: 'Using the bracket-matching algorithm, what is on the stack (bottom to top) after scanning "([]((" ?', options: ['( ( (', '( [ ( (', '( (', 'empty'], answer: 0, explain: 'Push "(", push "[", "]" pops "[", then push "(" and "(". Result: three "(" characters remain.' },
    ],

    problems: [
      { title: 'Valid Parentheses', url: 'https://leetcode.com/problems/valid-parentheses/', difficulty: 'Easy', note: 'Exactly the algorithm in this lesson.' },
      { title: 'Remove All Adjacent Duplicates In String', url: 'https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string/', difficulty: 'Easy', note: 'Push; if the top equals the new char, pop instead.' },
      { title: 'Evaluate Reverse Polish Notation', url: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/', difficulty: 'Medium', note: 'Postfix evaluator; truncate division toward zero.' },
      { title: 'Simplify Path', url: 'https://leetcode.com/problems/simplify-path/', difficulty: 'Medium', note: 'Split on "/", ".." pops, "." and empty are skipped.' },
      { title: 'Decode String', url: 'https://leetcode.com/problems/decode-string/', difficulty: 'Medium', note: 'Push (current string, repeat count) on "[".' },
      { title: 'Basic Calculator II', url: 'https://leetcode.com/problems/basic-calculator-ii/', difficulty: 'Medium', note: 'Handle * and / immediately; push signed terms to sum later.' },
      { title: 'Longest Valid Parentheses', url: 'https://leetcode.com/problems/longest-valid-parentheses/', difficulty: 'Hard', note: 'Stack of indices with a -1 sentinel.' },
      { title: 'Basic Calculator', url: 'https://leetcode.com/problems/basic-calculator/', difficulty: 'Hard', note: 'Push the running result and sign at "(", restore at ")".' },
    ],
  });

  // ───────────────────────────── queue ─────────────────────────────
  DSA.topic({
    id: 'queue',
    title: 'Queue & Circular Buffer',
    level: 'beginner',
    minutes: 40,
    summary: 'First-In-First-Out: enqueue at the rear, dequeue at the front, both O(1) with a circular buffer or two stacks.',
    tags: ['queue', 'FIFO', 'circular buffer', 'ring buffer', 'BFS'],
    prereqs: ['stack', 'arrays-basics'],

    glance: {
      idea: 'A line: join at the <b>rear</b> (<code>enqueue</code>), leave from the <b>front</b> (<code>dequeue</code>). First in, first out (<dfn title="First In, First Out">FIFO</dfn>). A circular array makes both O(1) by wrapping indices with <code>%</code>.',
      analogy: 'a ticket line: people join at the back and are served from the front, in the order they arrived.',
      steps: [
        '<code>enqueue(x)</code>: if size == cap, reject. Else write at the tail slot <code>(head + size) % cap</code>, size++.',
        '<code>dequeue()</code>: if size == 0, error. Read <code>buf[head]</code>, then <code>head = (head + 1) % cap</code>, size--.',
        '<code>peek()</code>: return <code>buf[head]</code> without moving anything.',
        '<b>Two-stack queue:</b> enqueue pushes onto the inbox. Dequeue pops the outbox; only when it is empty, pour the whole inbox into it (reverses order).',
        '<b>Cost:</b> circular buffer O(1) per op, O(cap) space. Two-stack queue: O(1) amortised per op.',
      ],
      when: [
        'Handle things in <b>arrival order</b>: BFS, level-order traversal, task scheduling.',
        'Buffer a stream between a producer and a consumer (fixed-size ring buffer).',
        'Shortest path in an unweighted graph or grid.',
        '"Implement a queue using stacks" (or the reverse).',
      ],
      gotchas: [
        '<code>list.pop(0)</code> / <code>remove(0)</code> shifts everything: O(n) each. Use <code>collections.deque</code> or <code>head</code> pointer.',
        'Full and empty both look like <code>head == tail</code>: track <code>size</code>.',
        'Forgetting <code>% cap</code> when moving head or tail.',
        'Two stacks: pour only when the outbox is <b>empty</b>, or the order breaks.',
      ],
    },
    story: [
      { title: 'A waiting line', html: `<p class="big">First in line, first served.</p><div class="eg">enqueue A, B, C   line: A B C
dequeue → A       line: B C</div><p><b>Enqueue</b> = join at the rear. <b>Dequeue</b> = leave from the front. This order is called <dfn title="First In, First Out">FIFO</dfn>.</p>` },
      { title: 'Why not a plain array?', html: `<p>Removing item 0 forces every other item to slide left.</p><div class="eg">[A B C D]  remove A
[B C D]    3 items moved</div><p>With 1,000 items, every dequeue moves ≈ 1,000 items. Too slow. We want to move a <b>pointer</b> instead.</p>` },
      { title: 'Circular buffer: wrap around', html: `<p>Keep a <b>head</b> (front slot) and a <b>size</b>. Slots are numbered in a ring: after the last slot comes slot 0, using <code>%</code> (remainder).</p><div class="eg">cap = 5 slots: 0 1 2 3 4
after slot 4 → slot 0   (4 + 1) % 5 = 0</div>` },
      { title: 'Where does the next item go?', html: `<div class="eg">cap = 4, head = 2, size = 3
used slots: 2, 3, 0
write spot = (head + size) % cap
           = (2 + 3) % 4 = 1</div><p>That free write spot is called the <b>tail</b>. Dequeue just moves head: <code>(2 + 1) % 4 = 3</code>. Nothing is shifted: <b>O(1)</b>.</p>` },
      { title: 'Full or empty?', html: `<p>When all slots are used, tail lands back on head. When none are used, tail is also on head. So the pointers cannot tell the two cases apart.</p><p class="big">Fix: keep a <code>size</code>. size == cap → full. size == 0 → empty.</p>` },
      { title: 'A queue from two stacks', html: `<div class="eg">enqueue 1,2,3   inbox: 1 2 3
dequeue: outbox empty → pour
  outbox: 3 2 1  (top = 1)
pop → 1  ✓ oldest first</div><p>Pouring reverses the order. Pour only when the outbox is empty. Each item moves at most once, so it is <b>O(1) amortised</b> (cheap on average).</p>` },
      { title: 'Spot a queue', html: `<p>"Process in the order things arrived" or "explore level by level" (<dfn title="Breadth-First Search: visit everything 1 step away, then 2 steps away, and so on">BFS</dfn>) means queue. Try the visualizer: watch head move around the ring.</p>` },
    ],

    lesson: [
      {
        h: 'FIFO: the line at a ticket counter',
        html: `<p>A <b>queue</b> is the opposite of a stack. People join at the <b>rear</b> and are served from the <b>front</b>: <b>F</b>irst <b>I</b>n, <b>F</b>irst <b>O</b>ut. Fairness and "process in arrival order" are the two phrases that should make you think "queue".</p>
        <table><tr><th>Operation</th><th>Meaning</th><th>Target cost</th></tr>
        <tr><td><code>enqueue(x)</code> / <code>offer</code></td><td>add x at the rear</td><td>O(1)</td></tr>
        <tr><td><code>dequeue()</code> / <code>poll</code></td><td>remove and return the front</td><td>O(1)</td></tr>
        <tr><td><code>peek()</code> / <code>front</code></td><td>read the front without removing</td><td>O(1)</td></tr>
        <tr><td><code>isEmpty()</code>, <code>size()</code></td><td>state queries</td><td>O(1)</td></tr></table>
        <p>Where it appears: <b>breadth-first search</b> (the frontier is a queue, which is why BFS explores level by level), level-order tree traversal, task and print scheduling, buffering between a fast producer and a slow consumer (keyboard, network packets, logging), round-robin CPU scheduling, and sliding streams ("last 3000 ms of calls").</p>`,
      },
      {
        h: 'The naive implementations and why they fail',
        html: `<p><b>Array, remove from index 0.</b> Enqueue is append, dequeue is <code>list.pop(0)</code>. Every dequeue shifts the remaining <i>n - 1</i> elements left: <b>O(n)</b> per dequeue, O(n²) for a whole BFS. This is the most common performance bug with queues in Python.</p>
        <p><b>Array with a moving head index.</b> Keep <code>head</code>, never shift, just advance <code>head</code> on dequeue. That is O(1), but the array only ever grows: slots before <code>head</code> are wasted forever. A queue that processes millions of items while holding only 10 at a time still consumes memory for millions.</p>
        <p><b>Linked list.</b> Keep <code>head</code> and <code>tail</code> pointers. Enqueue at the tail, dequeue at the head, both O(1) worst case, no waste, but one allocation and one pointer of overhead per element and poor cache locality. This is what <code>LinkedList</code> in Java and <code>std::list</code>-backed queues do.</p>
        <p><b>Library choices.</b> Python: <code>collections.deque</code> (<code>popleft()</code> is O(1)); never <code>list.pop(0)</code>. Java: <code>ArrayDeque</code> as a <code>Queue</code> (<code>offer/poll/peek</code>). C++: <code>std::queue</code> (<code>push/front/pop</code>, where <code>pop</code> returns void).</p>`,
      },
      {
        h: 'Circular buffer (ring buffer)',
        html: `<p>The fix for the wasted-slots problem is to treat a fixed-size array as a <b>ring</b>: when an index runs off the end, wrap around to 0 with the modulo operator. We store <code>head</code> (index of the front element) and <code>size</code> (how many elements). Then:</p>
        <ul><li>the next free slot (the <i>tail</i>) is <code>(head + size) % cap</code></li>
        <li><code>enqueue(x)</code>: write to the tail slot, <code>size++</code></li>
        <li><code>dequeue()</code>: read <code>buf[head]</code>, <code>head = (head + 1) % cap</code>, <code>size--</code></li></ul>
        <p>Worked example, capacity 4. Start empty (<code>head = 0, size = 0</code>):</p>
        <table><tr><th>op</th><th>buf</th><th>head</th><th>size</th><th>note</th></tr>
        <tr><td>enq 7, 8, 9</td><td>[7 8 9 _]</td><td>0</td><td>3</td><td>tail = 3</td></tr>
        <tr><td>deq</td><td>[_ 8 9 _]</td><td>1</td><td>2</td><td>returns 7</td></tr>
        <tr><td>enq 5</td><td>[_ 8 9 5]</td><td>1</td><td>3</td><td>tail was 3</td></tr>
        <tr><td>enq 6</td><td>[6 8 9 5]</td><td>1</td><td>4</td><td>tail = (1+3)%4 = 0: <b>wrapped</b>, now full</td></tr>
        <tr><td>enq 1</td><td colspan="2">rejected</td><td>4</td><td>full: overflow</td></tr></table>
        <p><b>The full-versus-empty trap.</b> If you only keep <code>head</code> and <code>tail</code>, then <code>head == tail</code> means both "empty" and "full". Two standard fixes: keep a separate <code>size</code> counter (used here, simplest), or always leave one slot unused so that "full" is <code>(tail + 1) % cap == head</code>. Pick one and be consistent.</p>
        <p>Because the capacity is fixed, enqueue on a full buffer must either fail (a bounded queue, typical in embedded systems and networking), overwrite the oldest element (a "ring log"), or trigger a resize that copies the elements in logical order to a bigger array and resets <code>head = 0</code> (what <code>ArrayDeque</code> and <code>std::deque</code>-like structures do, giving amortised O(1)).</p>`,
      },
      {
        h: 'A queue from two stacks',
        html: `<p>A classic interview question: build a queue using only stacks. Use an <b>inbox</b> stack for enqueue and an <b>outbox</b> stack for dequeue. Enqueue is just <code>inbox.push(x)</code>. For dequeue: if the outbox is empty, pour the whole inbox into it (<code>outbox.push(inbox.pop())</code> repeatedly), which <i>reverses</i> the order so the oldest element ends up on top; then pop the outbox.</p>
        <p><b>Why it is correct.</b> The inbox holds newer elements (newest on top), the outbox holds older elements (oldest on top). Elements only move once the outbox is empty, so the relative order is never violated: everything in the outbox is older than everything in the inbox.</p>
        <p><b>Why it is fast (amortised analysis).</b> A single dequeue may cost O(n) when it triggers a transfer, but each element is moved from inbox to outbox <i>at most once</i> in its life. Each element causes at most 4 primitive stack operations in its life (push to inbox, pop from inbox, push to outbox, pop from outbox), so m operations cost at most 4m in total. So the amortised cost per operation is <b>O(1)</b>. This is the same style of argument that makes dynamic-array append O(1).</p>
        <div class="callout warn">Common bug: transferring on <i>every</i> dequeue, or transferring when the outbox is non-empty. Both break the order or the complexity. Only transfer when the outbox is empty.</div>
        <p>The reverse puzzle, a stack from queues, uses one queue and rotates it after every push (push costs O(n)) so the newest element is always at the front.</p>`,
      },
      {
        h: 'Edge cases, variants and interview signals',
        html: `<ul><li><b>Underflow</b>: dequeue or peek on an empty queue. Decide between an exception, a sentinel value, or <code>None</code>, and document it.</li>
        <li><b>Overflow</b> on bounded buffers; <b>wrap-around</b> off-by-one when computing the tail.</li>
        <li><b>Deque</b> (double-ended queue): insert and remove at both ends; next topic.</li>
        <li><b>Priority queue</b>: dequeue returns the smallest/largest element rather than the oldest. It is <i>not</i> FIFO and is built on a heap.</li>
        <li><b>Blocking queue</b>: producer/consumer threads wait when it is full or empty.</li></ul>
        <p><b>Recognising queue problems.</b> (1) "Shortest path / minimum steps in an unweighted graph or grid" means BFS with a queue. (2) "Level by level" in a tree. (3) "Process events in the order they arrived", or "the last k seconds of requests". (4) Simulations: hot potato / Josephus, task scheduler, card game rounds. (5) Multi-source spreading (rotting oranges, walls and gates): push all sources first.</p>
        <p>In BFS, mark nodes as visited <b>when you enqueue</b> them, not when you dequeue them; otherwise the same node can be queued many times and the algorithm becomes slow or wrong. To process a tree level by level, snapshot <code>len(queue)</code> at the start of each level and process exactly that many nodes.</p>`,
      },
    ],
    takeaways: [
      'FIFO: enqueue at the rear, dequeue from the front, both O(1) when implemented properly.',
      'Never use list.pop(0) as a queue; use collections.deque, ArrayDeque, std::queue, or a circular buffer.',
      'Circular buffer: tail = (head + size) % cap; keep a size counter to tell full from empty.',
      'Two stacks make a queue with amortised O(1) operations: transfer inbox to outbox only when the outbox is empty.',
      'BFS = queue; mark visited when enqueuing.',
    ],

    pseudocode: [
      'enqueue(x):',
      '  if size == cap: error "full"',
      '  buf[(head + size) % cap] = x',
      '  size = size + 1',
      'dequeue():',
      '  if size == 0: error "empty"',
      '  x = buf[head]; head = (head + 1) % cap; size = size - 1',
      '  return x',
      'peek():',
      '  if size == 0: error "empty"',
      '  return buf[head]',
    ],

    code: {
      python: `
from collections import deque

class CircularQueue:
    def __init__(self, cap):
        self.buf = [None] * cap
        self.cap = cap
        self.head = 0          # index of the front element
        self.size = 0

    def enqueue(self, x):
        if self.size == self.cap:
            raise OverflowError("queue is full")
        self.buf[(self.head + self.size) % self.cap] = x   # tail slot
        self.size += 1

    def dequeue(self):
        if self.size == 0:
            raise IndexError("queue is empty")
        x = self.buf[self.head]
        self.buf[self.head] = None
        self.head = (self.head + 1) % self.cap
        self.size -= 1
        return x

    def peek(self):
        if self.size == 0:
            raise IndexError("queue is empty")
        return self.buf[self.head]

class TwoStackQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []

    def enqueue(self, x):
        self.inbox.append(x)

    def dequeue(self):
        if not self.outbox:                       # transfer only when outbox is empty
            while self.inbox:
                self.outbox.append(self.inbox.pop())
        if not self.outbox:
            raise IndexError("queue is empty")
        return self.outbox.pop()

q = CircularQueue(4)
for v in (7, 8, 9):
    q.enqueue(v)
assert q.dequeue() == 7
q.enqueue(5); q.enqueue(6)                       # tail wraps to index 0
assert q.size == 4 and q.buf == [6, 8, 9, 5]
try:
    q.enqueue(1)
except OverflowError:
    print("full, as expected")

t = TwoStackQueue()
for v in (1, 2, 3):
    t.enqueue(v)
assert t.dequeue() == 1
t.enqueue(4)
assert [t.dequeue(), t.dequeue(), t.dequeue()] == [2, 3, 4]

d = deque([1, 2]); d.append(3)
assert d.popleft() == 1                          # O(1), unlike list.pop(0)
print("all good")
`,
      java: `
import java.util.*;

public class QueueDemo {
    static class CircularQueue {
        private final int[] buf;
        private int head = 0, size = 0;

        CircularQueue(int cap) { buf = new int[cap]; }

        void enqueue(int x) {
            if (size == buf.length) throw new IllegalStateException("queue is full");
            buf[(head + size) % buf.length] = x;          // tail slot
            size++;
        }

        int dequeue() {
            if (size == 0) throw new NoSuchElementException("queue is empty");
            int x = buf[head];
            head = (head + 1) % buf.length;
            size--;
            return x;
        }

        int peek() {
            if (size == 0) throw new NoSuchElementException("queue is empty");
            return buf[head];
        }
    }

    // Queue from two stacks: amortised O(1)
    static class TwoStackQueue {
        private final Deque<Integer> inbox = new ArrayDeque<>(), outbox = new ArrayDeque<>();
        void enqueue(int x) { inbox.push(x); }
        int dequeue() {
            if (outbox.isEmpty())
                while (!inbox.isEmpty()) outbox.push(inbox.pop());
            if (outbox.isEmpty()) throw new NoSuchElementException("queue is empty");
            return outbox.pop();
        }
    }

    public static void main(String[] args) {
        CircularQueue q = new CircularQueue(4);
        q.enqueue(7); q.enqueue(8); q.enqueue(9);
        System.out.println(q.dequeue());                  // 7
        q.enqueue(5); q.enqueue(6);                       // wraps around
        System.out.println(q.peek());                     // 8

        Queue<Integer> lib = new ArrayDeque<>();          // library queue
        lib.offer(1); lib.offer(2);
        System.out.println(lib.poll() + " " + lib.peek()); // 1 2
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

class CircularQueue {
    vector<int> buf;
    int head = 0, sz = 0;
public:
    explicit CircularQueue(int cap) : buf(cap) {}

    void enqueue(int x) {
        if (sz == (int)buf.size()) throw overflow_error("queue is full");
        buf[(head + sz) % buf.size()] = x;                 // tail slot
        sz++;
    }
    int dequeue() {
        if (sz == 0) throw underflow_error("queue is empty");
        int x = buf[head];
        head = (head + 1) % buf.size();
        sz--;
        return x;
    }
    int peek() const {
        if (sz == 0) throw underflow_error("queue is empty");
        return buf[head];
    }
};

// Queue from two stacks: amortised O(1)
class TwoStackQueue {
    stack<int> inbox, outbox;
public:
    void enqueue(int x) { inbox.push(x); }
    int dequeue() {
        if (outbox.empty())
            while (!inbox.empty()) { outbox.push(inbox.top()); inbox.pop(); }
        if (outbox.empty()) throw underflow_error("queue is empty");
        int x = outbox.top(); outbox.pop();
        return x;
    }
};

int main() {
    CircularQueue q(4);
    q.enqueue(7); q.enqueue(8); q.enqueue(9);
    cout << q.dequeue() << "\\n";                           // 7
    q.enqueue(5); q.enqueue(6);                            // wraps around
    cout << q.peek() << "\\n";                              // 8

    queue<int> lib;                                        // std::queue
    lib.push(1); lib.push(2);
    cout << lib.front() << "\\n"; lib.pop();                // 1 (pop returns void)
}
`,
    },

    complexity: [
      { label: 'Circular buffer: enqueue / dequeue / peek', time: 'O(1)', space: 'O(cap)', note: 'fixed capacity' },
      { label: 'Linked-list queue', time: 'O(1)', space: 'O(n)', note: 'pointer overhead per node' },
      { label: 'Two-stack queue: dequeue', time: 'O(1) amortised', space: 'O(n)', note: 'single call can be O(n)' },
      { label: 'Array with remove(0)', time: 'O(n) dequeue', space: 'O(n)', note: 'avoid' },
    ],
    complexityNote: '<p>Amortised: a sequence of m operations on the two-stack queue costs O(m) in total, because each element is transferred between stacks at most once.</p>',

    viz: [
      {
        title: 'Circular Buffer Queue',
        legend: { current: 'slot in use', found: 'front item (head)', compare: 'slot being checked / next free slot', swap: 'slot just written or removed' },
        mode: 'ds',
        inputs: [
          { name: 'cap', label: 'Capacity (2 to 10)', type: 'number', default: '6' },
          { name: 'init', label: 'Initial items (front → rear)', type: 'numbers', default: '4, 8, 15' },
        ],
        pseudocode: [
          'enqueue(x):',
          '  if size == cap: error "full"',
          '  buf[(head + size) % cap] = x',
          '  size = size + 1',
          'dequeue():',
          '  if size == 0: error "empty"',
          '  x = buf[head]; head = (head + 1) % cap; size = size - 1',
          '  return x',
          'peek():',
          '  if size == 0: error "empty"',
          '  return buf[head]',
        ],
        init: ({ cap, init }) => {
          const c = Math.max(2, Math.min(10, Math.round(cap)));
          const buf = Array(c).fill(null);
          const items = init.slice(0, c);
          items.forEach((x, k) => { buf[k] = x; });
          return { buf, head: 0, size: items.length, cap: c };
        },
        render: (s) => {
          const tail = (s.head + s.size) % s.cap;
          const states = {};
          for (let k = 0; k < s.size; k++) states[(s.head + k) % s.cap] = 'current';
          if (s.size) states[s.head] = 'found';
          const logical = [];
          for (let k = 0; k < s.size; k++) logical.push(s.buf[(s.head + k) % s.cap]);
          return {
            msg: `${s.size} of ${s.cap} slots used. Front (head) = slot ${s.head}, next free slot (tail) = ${tail}${s.size === s.cap ? ' (full)' : ''}.`,
            vars: { head: s.head, tail, size: s.size, cap: s.cap },
            views: [
              { kind: 'array', label: 'Underlying circular array (green = front)', items: s.buf, states, pointers: { head: s.head, tail } },
              { kind: 'queue', label: 'Logical queue (front → rear)', items: logical },
            ],
          };
        },
        ops: [
          {
            label: 'Enqueue', arg: { type: 'number', default: '9', label: 'value' },
            run: function* (s, x) {
              const logicalOf = () => Array.from({ length: s.size }, (_, k) => s.buf[(s.head + k) % s.cap]);
              const v = (st, ptr) => [{ kind: 'array', label: 'Circular array', items: s.buf, states: st, pointers: ptr }, { kind: 'queue', label: 'Logical queue', items: logicalOf() }];
              yield { line: [1, 2], msg: `enqueue(${x}): is there room? (${s.size} of ${s.cap} used)`, vars: { size: s.size, cap: s.cap }, views: v({}, { head: s.head }) };
              if (s.size === s.cap) {
                yield { line: 2, msg: '<b>Full</b>: no room, so the new item is rejected.', vars: { size: s.size, cap: s.cap }, views: v({}, { head: s.head }) };
                return;
              }
              const t = (s.head + s.size) % s.cap;
              yield { line: 3, msg: `Next free slot = (head + size) % cap = (${s.head} + ${s.size}) % ${s.cap} = <b>${t}</b>${t < s.head ? ' (wrapped around!)' : ''}.`, vars: { head: s.head, size: s.size, tail: t }, views: v({ [t]: 'compare' }, { head: s.head, tail: t }) };
              s.buf[t] = x;
              s.size++;
              yield { line: 4, msg: `Wrote ${x} to slot ${t}; size is now ${s.size}.`, vars: { tail: t, size: s.size }, views: v({ [t]: 'swap' }, { head: s.head, tail: (s.head + s.size) % s.cap }) };
            },
          },
          {
            label: 'Dequeue',
            run: function* (s) {
              const logicalOf = () => Array.from({ length: s.size }, (_, k) => s.buf[(s.head + k) % s.cap]);
              const v = (st, ptr) => [{ kind: 'array', label: 'Circular array', items: s.buf, states: st, pointers: ptr }, { kind: 'queue', label: 'Logical queue', items: logicalOf() }];
              yield { line: [5, 6], msg: 'dequeue(): is the queue empty?', vars: { size: s.size }, views: v(s.size ? { [s.head]: 'compare' } : {}, { head: s.head }) };
              if (!s.size) {
                yield { line: 6, msg: '<b>Empty</b>: nothing to remove.', vars: { size: 0 }, views: v({}, { head: s.head }) };
                return;
              }
              const x = s.buf[s.head], old = s.head;
              s.buf[old] = null;
              s.head = (s.head + 1) % s.cap;
              s.size--;
              yield { line: 7, msg: `Take ${x} from slot ${old}. Move head to (${old} + 1) % ${s.cap} = <b>${s.head}</b>. ${s.size} left.`, vars: { returned: x, head: s.head, size: s.size }, views: v({ [old]: 'swap' }, { head: s.head }) };
              yield { line: 8, msg: `Returned ${x}.`, vars: { returned: x }, views: v({}, { head: s.head }) };
            },
          },
          {
            label: 'Peek',
            run: function* (s) {
              const v = (st) => [{ kind: 'array', label: 'Circular array', items: s.buf, states: st, pointers: { head: s.head } }];
              yield { line: [9, 10], msg: 'peek(): is the queue empty?', vars: { size: s.size }, views: v({}) };
              if (!s.size) { yield { line: 10, msg: 'Empty queue: nothing to peek.', views: v({}) }; return; }
              yield { line: 11, msg: `Front is ${s.buf[s.head]} (not removed).`, vars: { returned: s.buf[s.head] }, views: v({ [s.head]: 'found' }) };
            },
          },
        ],
      },
      {
        title: 'Queue from Two Stacks',
        legend: { current: 'item just pushed', swap: 'item being moved', found: 'front of the queue' },
        mode: 'ds',
        inputs: [{ name: 'init', label: 'Initial items (front → rear)', type: 'numbers', default: '1, 2, 3' }],
        pseudocode: [
          'enqueue(x): inbox.push(x)',
          'dequeue():',
          '  if outbox is empty:',
          '    while inbox is not empty: outbox.push(inbox.pop())   // reverses order',
          '  if outbox is still empty: error "empty"',
          '  return outbox.pop()',
          'peek(): same transfer as dequeue, then return outbox.top (no pop)',
        ],
        init: ({ init }) => ({ inb: init.slice(0, 10), outb: [] }),
        render: (s) => ({
          msg: `${s.inb.length + s.outb.length} item(s) in the queue. The oldest is on top of the outbox, or at the bottom of the inbox if the outbox is empty.`,
          vars: { inbox: s.inb.length, outbox: s.outb.length },
          views: [
            { kind: 'stack', label: 'Inbox (enqueue pushes here)', items: s.inb },
            { kind: 'stack', label: 'Outbox (dequeue pops here)', items: s.outb },
            { kind: 'queue', label: 'Logical queue (front → rear)', items: s.outb.slice().reverse().concat(s.inb) },
          ],
        }),
        ops: [
          {
            label: 'Enqueue', arg: { type: 'number', default: '9', label: 'value' },
            run: function* (s, x) {
              if (s.inb.length + s.outb.length >= 10) throw new Error('Playground limit: 10 items.');
              s.inb.push(x);
              yield { line: 1, msg: `enqueue(${x}): just push onto the inbox.`, vars: { x }, views: [{ kind: 'stack', label: 'Inbox', items: s.inb, states: { [s.inb.length - 1]: 'current' } }, { kind: 'stack', label: 'Outbox', items: s.outb }] };
            },
          },
          {
            label: 'Dequeue',
            run: function* (s) {
              const v = (st1, st2) => [{ kind: 'stack', label: 'Inbox', items: s.inb, states: st1 || {} }, { kind: 'stack', label: 'Outbox', items: s.outb, states: st2 || {} }];
              yield { line: [2, 3], msg: 'dequeue(): is the outbox empty?', vars: { inbox: s.inb.length, outbox: s.outb.length }, views: v() };
              if (!s.outb.length) {
                if (s.inb.length) yield { line: 4, msg: `Outbox is empty: pour all ${s.inb.length} inbox item(s) into it. Pouring reverses the order, so the oldest ends on top.`, vars: { inbox: s.inb.length, outbox: 0 }, views: v() };
                while (s.inb.length) {
                  const y = s.inb.pop();
                  s.outb.push(y);
                  yield { line: 4, msg: `Move ${y} from inbox to outbox.`, vars: { moved: y, inbox: s.inb.length, outbox: s.outb.length }, views: v({}, { [s.outb.length - 1]: 'swap' }) };
                }
              }
              if (!s.outb.length) { yield { line: 5, msg: '<b>Empty</b>: both stacks are empty.', views: v() }; return; }
              const x = s.outb.pop();
              yield { line: 6, msg: `Pop ${x} from the outbox: it is the oldest item, as FIFO requires.`, vars: { returned: x }, views: v() };
            },
          },
          {
            label: 'Peek',
            run: function* (s) {
              const v = (st2) => [{ kind: 'stack', label: 'Inbox', items: s.inb }, { kind: 'stack', label: 'Outbox', items: s.outb, states: st2 || {} }];
              yield { line: 7, msg: 'peek(): same pouring rule as dequeue, but nothing is removed.', views: v() };
              if (!s.outb.length) {
                while (s.inb.length) {
                  const y = s.inb.pop(); s.outb.push(y);
                  yield { line: 4, msg: `Move ${y} to the outbox.`, vars: { moved: y }, views: v({ [s.outb.length - 1]: 'swap' }) };
                }
              }
              if (!s.outb.length) { yield { line: 5, msg: 'Queue is empty.', views: v() }; return; }
              yield { line: 7, msg: `Front is ${s.outb[s.outb.length - 1]} (top of the outbox).`, vars: { returned: s.outb[s.outb.length - 1] }, views: v({ [s.outb.length - 1]: 'found' }) };
            },
          },
        ],
      },
    ],

    quiz: [
      { q: 'A circular buffer has capacity 5, head = 3 and size = 4. At which index will the next enqueue write?', options: ['0', '1', '2', '4'], answer: 2, explain: 'tail = (head + size) % cap = (3 + 4) % 5 = 7 % 5 = 2. The occupied slots are 3, 4, 0, 1, so slot 2 is the only free one.' },
      { q: 'Why is "dequeue = remove index 0 of an array" a poor queue?', options: ['It needs extra memory proportional to n', 'Every dequeue shifts the remaining elements, costing O(n)', 'It reverses the order of elements', 'It cannot store duplicates'], answer: 1, explain: 'Removing the first element shifts all n - 1 others one position left, so a sequence of n dequeues is O(n²).' },
      { q: 'What is the amortised cost of dequeue in a queue built from two stacks?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n²)'], answer: 1, explain: 'Each element is moved from the inbox to the outbox at most once, so m operations cost O(m) overall even though one dequeue can cost O(n).' },
      { q: 'Which of these is naturally a FIFO process?', options: ['Undo history in an editor', 'Matching brackets', 'Function call frames', 'BFS frontier'], answer: 3, explain: 'BFS must visit nodes in the order discovered, which is exactly first-in-first-out. The others are LIFO.' },
      { q: 'In a circular buffer using only head and tail indices, head == tail is ambiguous. How is this usually fixed?', options: ['Keep a size counter (or leave one slot unused)', 'Make the buffer twice as large', 'Reset both indices to 0 on wrap', 'Use a linked list instead; it cannot be fixed'], answer: 0, explain: 'With a size counter, empty is size == 0 and full is size == cap. Alternatively sacrificing one slot makes full mean (tail + 1) % cap == head.' },
      { q: 'Enqueue 1, 2, 3; dequeue; enqueue 4; dequeue. What is at the front now?', options: ['2', '3', '4', '1'], answer: 1, explain: '[1,2,3] → dequeue removes 1 → [2,3] → enqueue 4 → [2,3,4] → dequeue removes 2 → [3,4]. The front is 3.' },
      { q: 'A two-stack queue holds n elements, all in the inbox, and you call dequeue once. What does that single call cost?', options: ['O(1)', 'O(log n)', 'O(n), because it pours the whole inbox into the outbox', 'O(n²)'], answer: 2, explain: 'The outbox is empty so all n elements are moved. That one call is O(n); the following n - 1 dequeues are O(1) each, which is why the amortised cost is O(1).' },
    ],

    problems: [
      { title: 'Number of Recent Calls', url: 'https://leetcode.com/problems/number-of-recent-calls/', difficulty: 'Easy', note: 'Queue of timestamps; pop from the front while older than 3000 ms.' },
      { title: 'Implement Queue using Stacks', url: 'https://leetcode.com/problems/implement-queue-using-stacks/', difficulty: 'Easy', note: 'Inbox/outbox; transfer only when the outbox is empty.' },
      { title: 'Implement Stack using Queues', url: 'https://leetcode.com/problems/implement-stack-using-queues/', difficulty: 'Easy', note: 'After each push, rotate the queue size - 1 times.' },
      { title: 'Design Circular Queue', url: 'https://leetcode.com/problems/design-circular-queue/', difficulty: 'Medium', note: 'Exactly the ring buffer in this lesson.' },
      { title: 'Binary Tree Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', difficulty: 'Medium', note: 'Snapshot the queue length at the start of each level.' },
      { title: 'Rotting Oranges', url: 'https://leetcode.com/problems/rotting-oranges/', difficulty: 'Medium', note: 'Multi-source BFS: enqueue all rotten oranges first.' },
      { title: 'Open the Lock', url: 'https://leetcode.com/problems/open-the-lock/', difficulty: 'Medium', note: 'BFS on 10,000 states; avoid dead ends.' },
    ],
  });

  // ───────────────────────────── monotonic-stack ─────────────────────────────
  DSA.topic({
    id: 'monotonic-stack',
    title: 'Monotonic Stack',
    level: 'intermediate',
    minutes: 50,
    summary: 'A stack kept in sorted order answers "next/previous greater/smaller element" questions for every index in O(n).',
    tags: ['monotonic stack', 'next greater element', 'histogram', 'stack'],
    prereqs: ['stack', 'stack-applications'],

    glance: {
      idea: 'Keep a stack whose values stay in order. When a new value breaks the order, <b>pop</b> everything it beats: each pop is an answer ("next greater found!"). Every index is pushed and popped once, so the whole array costs O(n).',
      analogy: 'people waiting to meet someone taller: when a taller person arrives, every shorter waiting person is answered and leaves; the rest keep waiting.',
      steps: [
        'Scan left to right. The stack holds <b>indices</b> still waiting for their answer (values never increase going up).',
        'For each <code>i</code>: while the top value is <code>&lt; A[i]</code>, pop <code>j</code> and set <code>res[j] = A[i]</code>.',
        'Then push <code>i</code>.',
        'Indices left on the stack never found an answer: <code>-1</code>.',
        'Flip the comparison for "next smaller", or scan right-to-left for "previous".',
        '<b>Histogram:</b> pop a bar when a shorter-or-equal bar arrives. Width = <code>i - left</code>, where left = new top + 1 (or 0).',
      ],
      when: [
        '"Next / previous greater or smaller element".',
        '"How many days until a warmer day", stock span.',
        'Largest rectangle in a histogram, trapping rain water, maximal rectangle.',
        '"Remove k digits for the smallest number".',
      ],
      gotchas: [
        'Store <b>indices</b>, not values: you need them for distances and widths.',
        '<code>&lt;</code> vs <code>&lt;=</code> decides what happens with duplicates. Check a tiny case.',
        'Forgetting leftovers: add a pretend bar of height 0 at the end (it pops everything), or flush after the loop.',
        'The inner <code>while</code> is still O(n) total: each index is popped at most once. Space O(n).',
      ],
    },
    story: [
      { title: 'The question', html: `<p class="big">For each number, what is the first <b>bigger</b> number to its right?</p><div class="eg">[2, 1, 5, 3]
2 → 5     1 → 5
5 → -1    3 → -1   (-1 = none)</div><p>Slow way: scan right from every number. That repeats work: up to n × n steps, so <b>1,000,000</b> checks for 1,000 numbers. We want one single pass.</p>` },
      { title: 'A waiting list', html: `<p class="big">Keep a stack of numbers still <i>waiting</i> for a bigger one.</p><p>A new number looks at the waiting list. Everyone it beats gets their answer and leaves. Then the new number joins the list.</p><p>(We store <dfn title="positions in the array, 0, 1, 2, ...">indices</dfn> so we can look up values and distances.)</p>` },
      { title: 'Trace it', html: `<div class="eg">A = [2, 1, 5, 3]
2 → wait          [2]
1 → wait          [2 1]
5 → beats 1 and 2 [5]   (both answered: 5)
3 → wait          [5 3]
end → 5, 3 left → -1</div>` },
      { title: 'Why "monotonic"? Why fast?', html: `<p>Bigger numbers sit lower in the stack, so values only go <b>down</b> as you go up. That steady direction is "monotonic".</p><p>Each number is pushed <b>once</b> and popped <b>at most once</b>. For 1,000 numbers that is ≈ 2,000 moves, i.e. <b>O(n)</b>, even with a loop inside a loop. (O(n) means: steps grow in line with n.)</p>` },
      { title: 'Same trick: the goal', html: `<p class="big">Find the biggest rectangle that fits under a row of bars.</p><div class="eg">bars: 2 1 5 6 2 3
bars 5 and 6 side by side: height 5 × width 2 = 10</div><p>A rectangle can only be as tall as its shortest bar. So a bar can stretch right only until a <b>shorter</b> bar shows up.</p>` },
      { title: 'Same trick: the trace', html: `<p>The stack keeps bars whose heights go up. When a shorter bar arrives, pop and measure.</p><div class="eg">bar 2 arrives (index 4)
pop 6: width 1 → area 6
pop 5: width 2 → area 10  ← best</div><p>Width = from just after the bar left on the stack, up to just before the new bar.</p>` },
      { title: 'Spot it', html: `<p>Words like <b>next greater</b>, <b>previous smaller</b>, <b>days until warmer</b>, <b>span</b> or <b>largest rectangle</b> point to this trick. Watch both visualizers pop in real time.</p>` },
    ],

    lesson: [
      {
        h: 'The problem it solves',
        html: `<p><b>Next Greater Element (NGE):</b> for each element of an array, find the first element to its <i>right</i> that is strictly larger, or -1 if none exists. For <code>[2, 1, 2, 4, 3]</code> the answer is <code>[4, 2, 4, -1, -1]</code>.</p>
        <p>The brute force scans right from every index: O(n²). A <b>monotonic stack</b> does it in O(n) by exploiting one observation: while scanning left to right, an element that has not yet found its answer is <i>waiting</i>, and a new element can answer <b>several waiting elements at once</b>.</p>
        <p>Think of people standing in a queue-less line looking for someone taller. When a tall person arrives, every shorter person who was still waiting is "answered" by that arrival and leaves the waiting list. The people still waiting always form a <b>non-increasing sequence of heights</b> (if a shorter person stood <i>before</i> a taller one, the taller one would already have answered them). That waiting list, kept in sorted order, is the monotonic stack.</p>
        <div class="callout">A monotonic stack is an ordinary stack plus a discipline: before pushing x, <b>pop everything that breaks the order</b>. The pops are not waste; each pop is the moment an answer is found.</div>`,
      },
      {
        h: 'Algorithm and a full trace',
        html: `<p>Scan i from 0 to n-1. Keep a stack of <b>indices</b> whose values are non-increasing from bottom to top. For each <code>A[i]</code>: while the stack is non-empty and <code>A[top] &lt; A[i]</code>, pop <code>j = top</code> and set <code>res[j] = A[i]</code> (<code>A[i]</code> is the first larger value to the right of j). Then push i. Indices left on the stack at the end have no greater element: their answer stays -1.</p>
        <p>Trace on <code>A = [2, 1, 2, 4, 3]</code> (stack shows values with indices):</p>
        <table><tr><th>i</th><th>A[i]</th><th>pops (answer found)</th><th>stack after push</th></tr>
        <tr><td>0</td><td>2</td><td>none</td><td>2@0</td></tr>
        <tr><td>1</td><td>1</td><td>none (2 &lt; 1 false)</td><td>2@0, 1@1</td></tr>
        <tr><td>2</td><td>2</td><td>1@1 → res[1] = 2 (stop: 2 &lt; 2 false)</td><td>2@0, 2@2</td></tr>
        <tr><td>3</td><td>4</td><td>2@2 → res[2] = 4; 2@0 → res[0] = 4</td><td>4@3</td></tr>
        <tr><td>4</td><td>3</td><td>none</td><td>4@3, 3@4</td></tr>
        <tr><td colspan="2">end</td><td>4@3 and 3@4 stay: res = -1</td><td>res = [4, 2, 4, -1, -1]</td></tr></table>
        <p><b>Why it is correct (invariant).</b> After processing index i, the stack contains exactly those indices j ≤ i that have <i>no</i> larger element among <code>A[j+1..i]</code>, with values non-increasing toward the top. When <code>A[i]</code> arrives, the elements it beats are on the top (the smallest are on top), so a while loop pops precisely the ones for which <code>A[i]</code> is the <i>first</i> larger value. Anything below the first non-beaten element is at least as large, so it cannot be beaten either, and the loop can stop.</p>
        <p><b>Why it is O(n).</b> There is a loop inside a loop, but each index is pushed exactly once and popped at most once. Total pushes ≤ n, total pops ≤ n, so the whole scan is O(n). This is amortised analysis again.</p>`,
      },
      {
        h: 'Four flavours: direction and strictness',
        html: `<p>Every variation is the same template with two choices.</p>
        <table><tr><th>You want</th><th>Stack order (bottom → top)</th><th>Pop while</th></tr>
        <tr><td>next <b>greater</b></td><td>decreasing</td><td><code>A[top] &lt; A[i]</code></td></tr>
        <tr><td>next <b>smaller</b></td><td>increasing</td><td><code>A[top] &gt; A[i]</code></td></tr>
        <tr><td>previous greater</td><td>decreasing</td><td>pop <code>A[top] &lt;= A[i]</code>; answer is the top <i>before</i> pushing i</td></tr>
        <tr><td>previous smaller</td><td>increasing</td><td>pop <code>A[top] &gt;= A[i]</code>; answer is the top before pushing i</td></tr></table>
        <p><b>Next</b> answers are produced <i>at pop time</i> (the arriving element is the answer for the popped one). <b>Previous</b> answers are read <i>at push time</i> (after popping the useless ones, whatever remains on top is the nearest qualifying element to the left). Scanning right to left turns next into previous and vice versa.</p>
        <p><b>Strictness and duplicates.</b> Pop with <code>&lt;</code> or <code>&lt;=</code>? "Next strictly greater" pops on <code>&lt;</code>; "next greater or equal" pops on <code>&lt;=</code>. When you need <i>both</i> a previous and a next boundary (histogram, subarray minimums) make exactly one side non-strict, so tied values are counted once, not twice and not zero times.</p>
        <p><b>Circular arrays</b> (Next Greater Element II): loop i from 0 to 2n-1 and use <code>A[i % n]</code>, pushing indices only during the first pass. <b>Distances</b> (Daily Temperatures, stock span): store indices and answer <code>i - j</code> instead of a value. Always store <b>indices</b> unless you only need values; you can read the value via <code>A[idx]</code> but cannot recover an index from a value.</p>`,
      },
      {
        h: 'Largest rectangle in a histogram',
        html: `<p>Given bar heights, find the largest axis-aligned rectangle that fits inside the bars. Example <code>[2, 1, 5, 6, 2, 3]</code>: the best is bars <code>5, 6</code> at height 5, width 2 = <b>10</b>.</p>
        <p><b>Key idea.</b> The best rectangle has some bar as its limiting (shortest) bar. For bar j with height h, the rectangle extends left and right until it meets a bar <i>shorter</i> than h. So for each bar we need its <b>previous smaller</b> (left boundary) and <b>next smaller</b> (right boundary): two monotonic-stack queries, done in one pass.</p>
        <p><b>One-pass algorithm.</b> Keep a stack of indices with <i>increasing</i> heights. Process bars i = 0..n, where bar n is a sentinel of height 0 that flushes the stack. While <code>H[top] &gt;= h</code>: pop j; its right boundary is i (the first bar not taller than it), and its left boundary is the new top (the previous strictly smaller bar), or the array start if the stack is empty. So the <b>width = i - (newTop + 1)</b>, or simply <code>i</code> when the stack is empty, and <code>area = H[j] * width</code>.</p>
        <p>Trace on <code>[2, 1, 5, 6, 2, 3]</code>: push 0 (2). Bar 1 (h=1) pops 0: width = 1 (stack empty → i = 1), area 2. Push 1. Push 2 (5), push 3 (6). Bar 4 (h=2) pops 3: left = 2+1 = 3, width = 4-3 = 1, area 6; pops 2: left = 1+1 = 2, width 2, area <b>10</b>; stops at 1 (1 &lt; 2). Push 4. Bar 5 (3) pushes. Sentinel (h=0) pops 5 (3×1=3), 4 (2×(6-2)=8), 1 (1×6=6). Best = 10.</p>
        <p>This idea generalises: <b>Maximal Rectangle</b> in a binary matrix (run the histogram on each row's column heights), <b>Sum of Subarray Minimums</b> (each element's contribution = value × (left span) × (right span)), and <b>Trapping Rain Water</b> (a stack of decreasing walls, computing water layer by layer).</p>`,
      },
      {
        h: 'Edge cases, bugs and how to spot it',
        html: `<ul><li><b>Pop condition off by one</b> (<code>&lt;</code> vs <code>&lt;=</code>): gives wrong answers only when there are duplicates. Test with <code>[2, 2, 2]</code>.</li>
        <li><b>Storing values instead of indices</b> when the answer needs a distance or width.</li>
        <li><b>Forgetting the leftovers</b>: elements still on the stack at the end have no answer (default -1, 0, or n).</li>
        <li><b>Empty stack check</b> before reading <code>top</code> in the while condition (short-circuit order: <code>stack and A[stack[-1]] &lt; x</code>).</li>
        <li>Using the wrong monotonic direction: draw the picture; for "next greater" the waiting elements are decreasing.</li></ul>
        <p><b>Interview signals.</b> Phrases such as "next greater/smaller", "first element to the right that...", "how many days until warmer", "span", "nearest larger value", "largest rectangle", "visible buildings", "remove k digits to make the smallest number" (greedy: pop while the previous digit is larger), "132 pattern". If a brute force asks "for each i, scan to find the nearest j with property P", ask whether non-qualifying candidates can be discarded forever. If yes, a monotonic stack discards them.</p>
        <p><b>Compare with sliding window max.</b> A monotonic stack discards elements from <i>one</i> end only; if elements must also expire from the other end by position, you need a monotonic <b>deque</b>, the next topic.</p>`,
      },
    ],
    takeaways: [
      'Monotonic stack: pop everything that violates the order before pushing; each pop is the moment an answer is found.',
      'Next greater uses a decreasing stack and pops while A[top] &lt; A[i]; next smaller uses an increasing stack.',
      'O(n) total: every index is pushed once and popped at most once.',
      'Store indices (not values) when you need distances or widths; leftovers on the stack have no answer.',
      'Histogram: width = i - (newTop + 1) (or i if the stack is empty); append a height-0 sentinel to flush the stack.',
      'Mind strict vs non-strict comparisons with duplicates.',
    ],

    pseudocode: [
      'nextGreater(A):',
      '  res = [-1] * n; stack = empty        // indices, values non-increasing',
      '  for i in 0..n-1:',
      '    while stack not empty and A[top] < A[i]:',
      '      j = pop(); res[j] = A[i]          // A[i] is the next greater of j',
      '    push(i)',
      '  return res                            // leftovers keep -1',
    ],

    code: {
      python: `
def next_greater(a):
    n = len(a)
    res = [-1] * n
    st = []                                  # indices; a[st[k]] is non-increasing
    for i in range(n):
        while st and a[st[-1]] < a[i]:
            j = st.pop()
            res[j] = a[i]                    # a[i] is the first larger value right of j
        st.append(i)
    return res                               # indices left in st keep -1

def daily_temperatures(t):                   # same template, store distance instead
    res = [0] * len(t)
    st = []
    for i, x in enumerate(t):
        while st and t[st[-1]] < x:
            j = st.pop()
            res[j] = i - j
        st.append(i)
    return res

def largest_rectangle(h):
    st, best = [], 0                         # st: indices with increasing heights
    for i in range(len(h) + 1):
        cur = h[i] if i < len(h) else 0      # sentinel height 0 flushes the stack
        while st and h[st[-1]] >= cur:
            height = h[st.pop()]
            left = st[-1] + 1 if st else 0   # previous strictly smaller bar + 1
            best = max(best, height * (i - left))
        st.append(i)
    return best

assert next_greater([2, 1, 2, 4, 3]) == [4, 2, 4, -1, -1]
assert daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73]) == [1, 1, 4, 2, 1, 1, 0, 0]
assert largest_rectangle([2, 1, 5, 6, 2, 3]) == 10
assert largest_rectangle([2, 2, 2]) == 6
print("all good")
`,
      java: `
import java.util.*;

public class MonotonicStack {
    static int[] nextGreater(int[] a) {
        int n = a.length;
        int[] res = new int[n];
        Arrays.fill(res, -1);
        Deque<Integer> st = new ArrayDeque<>();      // indices, values non-increasing
        for (int i = 0; i < n; i++) {
            while (!st.isEmpty() && a[st.peek()] < a[i]) {
                res[st.pop()] = a[i];                // a[i] answers every popped index
            }
            st.push(i);
        }
        return res;                                  // leftovers keep -1
    }

    static int largestRectangle(int[] h) {
        Deque<Integer> st = new ArrayDeque<>();      // indices, increasing heights
        int best = 0;
        for (int i = 0; i <= h.length; i++) {
            int cur = (i == h.length) ? 0 : h[i];    // sentinel flushes the stack
            while (!st.isEmpty() && h[st.peek()] >= cur) {
                int height = h[st.pop()];
                int left = st.isEmpty() ? 0 : st.peek() + 1;
                best = Math.max(best, height * (i - left));
            }
            st.push(i);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(nextGreater(new int[]{2, 1, 2, 4, 3}))); // [4, 2, 4, -1, -1]
        System.out.println(largestRectangle(new int[]{2, 1, 5, 6, 2, 3}));          // 10
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

vector<int> nextGreater(const vector<int>& a) {
    int n = a.size();
    vector<int> res(n, -1);
    stack<int> st;                                   // indices, values non-increasing
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.top()] < a[i]) {
            res[st.top()] = a[i];                    // a[i] answers every popped index
            st.pop();
        }
        st.push(i);
    }
    return res;                                      // leftovers keep -1
}

int largestRectangle(const vector<int>& h) {
    stack<int> st;                                   // indices, increasing heights
    int best = 0, n = h.size();
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : h[i];               // sentinel flushes the stack
        while (!st.empty() && h[st.top()] >= cur) {
            int height = h[st.top()]; st.pop();
            int left = st.empty() ? 0 : st.top() + 1;
            best = max(best, height * (i - left));
        }
        st.push(i);
    }
    return best;
}

int main() {
    for (int x : nextGreater({2, 1, 2, 4, 3})) cout << x << ' ';   // 4 2 4 -1 -1
    cout << "\\n" << largestRectangle({2, 1, 5, 6, 2, 3}) << "\\n";  // 10
}
`,
    },

    complexity: [
      { label: 'Next greater / smaller (all indices)', time: 'O(n)', space: 'O(n)', note: 'each index pushed and popped once' },
      { label: 'Largest rectangle in histogram', time: 'O(n)', space: 'O(n)' },
      { label: 'Brute force alternative', time: 'O(n²)', space: 'O(1)', note: 'scan right from every index' },
    ],
    complexityNote: '<p>The inner <code>while</code> does not make it quadratic: the total number of pops over the entire run is at most n, because an index can be popped only after it was pushed, and is pushed only once.</p>',

    viz: [
      {
        title: 'Next Greater Element',
        legend: { current: 'number being processed / stack top', frontier: 'waiting on the stack', found: 'just answered', done: 'answered', dim: 'no answer (-1)' },
        inputs: [{ name: 'arr', label: 'Array (1 to 14 numbers)', type: 'numbers', default: '2, 1, 2, 4, 3, 5' }],
        presets: [
          { label: 'Duplicates', values: { arr: '2, 2, 2, 5, 1' } },
          { label: 'Increasing', values: { arr: '1, 2, 3, 4, 5' } },
          { label: 'Decreasing', values: { arr: '9, 7, 5, 3, 1' } },
          { label: 'Mixed', values: { arr: '4, 5, 2, 25, 7, 8' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(6, 10), 1, 20).join(', ') }),
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 14) throw new Error('Use 1 to 14 numbers.');
          const A = arr.slice(), n = A.length;
          const res = Array(n).fill(null), st = [], resolved = {};
          const label = (j) => `${A[j]} @${j}`;
          const view = (inSt, resSt, ptr) => {
            const s1 = {};
            st.forEach((j) => { s1[j] = 'frontier'; });
            Object.keys(resolved).forEach((j) => { s1[j] = 'done'; });
            Object.assign(s1, inSt);
            return [
              { kind: 'array', label: 'Input A', items: A, states: s1, pointers: ptr || {} },
              { kind: 'stack', label: 'Stack of indices (value @index), bottom → top', items: st.map(label), states: st.length ? { [st.length - 1]: 'current' } : {} },
              { kind: 'array', label: 'res (? = still waiting)', items: res.map((x) => (x === null ? '?' : x)), states: resSt || {} },
            ];
          };
          yield { line: 2, msg: 'Nothing answered yet. The stack holds indices still <i>waiting</i> for a bigger number to their right.', vars: { n }, views: view({}, {}) };
          for (let i = 0; i < n; i++) {
            yield { line: 3, msg: `Look at A[${i}] = ${A[i]}. It answers every waiting number smaller than ${A[i]}.`, vars: { i, 'A[i]': A[i] }, views: view({ [i]: 'current' }, {}, { i }) };
            while (st.length && A[st[st.length - 1]] < A[i]) {
              const j = st.pop();
              res[j] = A[i];
              resolved[j] = true;
              yield { line: [4, 5], msg: `${A[j]} &lt; ${A[i]}: pop it. The next bigger number after ${A[j]} is <b>${A[i]}</b>.`, vars: { i, j, 'A[i]': A[i], 'res[j]': A[i] }, views: view({ [i]: 'current', [j]: 'found' }, { [j]: 'found' }, { i }) };
            }
            if (st.length) yield { line: 4, msg: `Top is ${A[st[st.length - 1]]}, not smaller than ${A[i]}: stop popping.`, vars: { i, top: st[st.length - 1] }, views: view({ [i]: 'current' }, {}, { i }) };
            else yield { line: 4, msg: 'Stack is empty: nothing left to pop.', vars: { i }, views: view({ [i]: 'current' }, {}, { i }) };
            st.push(i);
            yield { line: 6, msg: `Push index ${i}. It now waits for a bigger number.`, vars: { i, size: st.length }, views: view({ [i]: 'frontier' }, {}, { i }) };
          }
          const leftover = st.length;
          st.forEach((j) => { res[j] = -1; resolved[j] = true; });
          yield { line: 7, msg: `Done. ${leftover} number(s) left on the stack have nothing bigger to their right: -1. Result: [${res.join(', ')}].`, vars: { res: res.join(',') }, views: view({}, Object.fromEntries(st.map((j) => [j, 'dim']))) };
        },
      },
      {
        title: 'Largest Rectangle in Histogram',
        legend: { current: 'bar being processed / stack top', frontier: 'bar waiting on the stack', compare: 'bar about to pop', swap: 'bar just popped', found: 'rectangle measured (last = best)' },
        inputs: [{ name: 'h', label: 'Bar heights (1 to 12 integers, 0 to 20)', type: 'numbers', default: '2, 1, 5, 6, 2, 3' }],
        presets: [
          { label: 'Classic', values: { h: '2, 1, 5, 6, 2, 3' } },
          { label: 'Equal bars', values: { h: '3, 3, 3, 3' } },
          { label: 'Increasing', values: { h: '1, 2, 3, 4, 5' } },
          { label: 'Valley', values: { h: '6, 2, 5, 4, 5, 1, 6' } },
        ],
        random: () => ({ h: util.randArray(util.randInt(6, 9), 1, 9).join(', ') }),
        pseudocode: [
          'largestRectangle(H):',
          '  stack = empty; best = 0              // stack of indices, heights increasing',
          '  for i in 0..n:                       // i == n is a sentinel of height 0',
          '    cur = (i == n) ? 0 : H[i]',
          '    while stack not empty and H[top] >= cur:',
          '      height = H[pop()]',
          '      left = stack empty ? 0 : top + 1  // just after the previous smaller bar',
          '      width = i - left',
          '      best = max(best, height * width)',
          '    push(i)',
          '  return best',
        ],
        run: function* ({ h }) {
          if (h.length < 1 || h.length > 12) throw new Error('Use 1 to 12 bars.');
          if (h.some((x) => !Number.isInteger(x) || x < 0 || x > 20)) throw new Error('Heights must be integers from 0 to 20.');
          const H = h.slice(), n = H.length;
          const st = [];
          let best = 0, bestRange = null;
          const view = (extra, ranges, ptr) => {
            const s = {};
            st.forEach((j) => { s[j] = 'frontier'; });
            Object.assign(s, extra);
            const rg = (ranges || []).slice();
            return [
              { kind: 'array', label: 'Bar heights', items: H, style: 'bars', states: s, pointers: ptr || {}, ranges: rg },
              { kind: 'stack', label: 'Stack of indices (height @index), bottom → top', items: st.map((j) => `${H[j]} @${j}`), states: st.length ? { [st.length - 1]: 'current' } : {} },
            ];
          };
          yield { line: 2, msg: 'Empty stack. It holds bars still waiting for a shorter bar on their right.', vars: { best }, views: view({}) };
          for (let i = 0; i <= n; i++) {
            const cur = i === n ? 0 : H[i];
            yield { line: [3, 4], msg: i === n ? 'Extra bar of height 0 at the end: it forces every remaining bar to pop.' : `Look at bar ${i} (height ${cur}).`, vars: { i, cur, best }, views: view(i < n ? { [i]: 'current' } : {}, [], { i }) };
            while (st.length && H[st[st.length - 1]] >= cur) {
              const top = st[st.length - 1];
              yield { line: 5, msg: `Bar ${top} (height ${H[top]}) is not shorter than ${cur}, so it cannot grow further right. Pop it and measure.`, vars: { i, cur, top, best }, views: view({ [top]: 'compare', ...(i < n ? { [i]: 'current' } : {}) }, [], { i }) };
              st.pop();
              const height = H[top];
              const left = st.length ? st[st.length - 1] + 1 : 0;
              const width = i - left;
              const area = height * width;
              const rect = [{ from: left, to: i - 1, state: 'found', label: `${height}×${width}=${area}` }];
              if (area > best) { best = area; bestRange = { from: left, to: i - 1 }; }
              yield { line: [6, 7, 8, 9], msg: `Height ${height} × width ${width} (${i} - ${left}) = ${area}. Best so far = <b>${best}</b>.`, vars: { height, left, width, area, best }, views: view({ [top]: 'swap' }, rect, { i }) };
            }
            st.push(i);
            yield { line: 10, msg: `Push index ${i}.`, vars: { i, best, size: st.length }, views: view({}, [], { i }) };
          }
          yield { line: 11, msg: `Done. Largest rectangle = <b>${best}</b>${bestRange ? ` (bars ${bestRange.from} to ${bestRange.to})` : ''}.`, vars: { best }, views: view({}, bestRange ? [{ from: bestRange.from, to: bestRange.to, state: 'found', label: `best=${best}` }] : []) };
        },
      },
    ],

    quiz: [
      { q: 'What is the "next strictly greater element" array for [2, 1, 2, 4, 3]?', options: ['[4, 2, 4, -1, -1]', '[1, 2, 4, 3, -1]', '[4, 4, 4, -1, -1]', '[2, 2, 4, 4, -1]'], answer: 0, explain: '2 → skip 1 and the equal 2 → 4. 1 → 2. The second 2 → 4. 4 and 3 have nothing larger to their right, so -1.' },
      { q: 'For "next greater element", how are the values on the stack ordered from bottom to top?', options: ['Increasing', 'Non-increasing (decreasing)', 'Random', 'Sorted by index descending'], answer: 1, explain: 'A waiting element is popped as soon as something larger arrives, so any element still waiting has no larger element after it; therefore elements further up the stack are not larger than the ones below.' },
      { q: 'The solution has a while loop inside a for loop. Why is it still O(n)?', options: ['The inner loop runs at most twice', 'The stack never exceeds log n elements', 'Each index is pushed once and popped at most once, so total pops ≤ n', 'The input is assumed sorted'], answer: 2, explain: 'The total work of the inner loop across all iterations equals the number of pops, which is bounded by the number of pushes: n.' },
      { q: 'Daily Temperatures for [73, 74, 75, 71, 69, 72, 76, 73] (days to wait for a warmer day, 0 if none) is...', options: ['[1, 2, 4, 2, 1, 1, 0, 0]', '[1, 1, 3, 2, 1, 1, 0, 0]', '[1, 1, 4, 2, 1, 1, 1, 0]', '[1, 1, 4, 2, 1, 1, 0, 0]'], answer: 3, explain: '73→74 (1), 74→75 (1), 75→76 at index 6 (6-2 = 4), 71→72 at index 5 (2), 69→72 (1), 72→76 (1), 76 and the last 73 have no warmer day (0).' },
      { q: 'What is the largest rectangle in the histogram [2, 1, 5, 6, 2, 3]?', options: ['8', '10', '12', '9'], answer: 1, explain: 'Bars 5 and 6 give height 5 × width 2 = 10. Using height 2 across bars 2..5 gives only 8, and height 1 across all gives 6.' },
      { q: 'In the histogram algorithm, when bar j is popped at position i, its rectangle width is...', options: ['i - j', 'n - i', 'i - (new stack top) - 1, or i if the stack is empty', 'its own height'], answer: 2, explain: 'The rectangle spans from just after the previous smaller bar (the new top) to just before i (the first bar not taller). With an empty stack it extends to index 0, so the width is i.' },
      { q: 'To find the nearest SMALLER element to the LEFT of each index with a monotonic stack, the answer for index i is...', options: ['the top of the stack after popping all values >= A[i], read before pushing i', 'the element popped last', 'the bottom of the stack', 'the size of the stack'], answer: 0, explain: 'Popped elements are not smaller than A[i] and are never useful for later elements either (A[i] is closer and at most as large). Whatever remains on top is the nearest smaller element to the left.' },
    ],

    problems: [
      { title: 'Next Greater Element I', url: 'https://leetcode.com/problems/next-greater-element-i/', difficulty: 'Easy', note: 'Build a value → next greater map with the stack, then look up.' },
      { title: 'Daily Temperatures', url: 'https://leetcode.com/problems/daily-temperatures/', difficulty: 'Medium', note: 'Store indices; answer is i - j at pop time.' },
      { title: 'Online Stock Span', url: 'https://leetcode.com/problems/online-stock-span/', difficulty: 'Medium', note: 'Previous greater: stack of (price, span).' },
      { title: 'Next Greater Element II', url: 'https://leetcode.com/problems/next-greater-element-ii/', difficulty: 'Medium', note: 'Circular array: iterate 2n times with i % n.' },
      { title: 'Remove K Digits', url: 'https://leetcode.com/problems/remove-k-digits/', difficulty: 'Medium', note: 'Pop while the previous digit is larger and k > 0.' },
      { title: 'Sum of Subarray Minimums', url: 'https://leetcode.com/problems/sum-of-subarray-minimums/', difficulty: 'Medium', note: 'Previous smaller (strict) and next smaller (non-strict) give each element\'s contribution.' },
      { title: 'Largest Rectangle in Histogram', url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/', difficulty: 'Hard', note: 'Exactly the second visualizer.' },
      { title: 'Trapping Rain Water', url: 'https://leetcode.com/problems/trapping-rain-water/', difficulty: 'Hard', note: 'Decreasing stack of walls; fill layers when a taller wall arrives.' },
    ],
  });

  // ───────────────────────────── deque-monotonic-queue ─────────────────────────────
  DSA.topic({
    id: 'deque-monotonic-queue',
    title: 'Deque & Monotonic Queue',
    level: 'intermediate',
    minutes: 50,
    summary: 'A double-ended queue kept in sorted order gives the max/min of every sliding window in O(n) total.',
    tags: ['deque', 'monotonic queue', 'sliding window maximum', 'double-ended queue'],
    prereqs: ['queue', 'monotonic-stack', 'sliding-window'],

    glance: {
      idea: 'A <b>deque</b> (double-ended queue) adds and removes at <b>both</b> ends in O(1). Keep its values decreasing and the front is always the maximum of the current sliding window (the latest k numbers).',
      analogy: 'a shop doorway open at both ends: people can join or leave from the front or the back.',
      steps: [
        'Deque moves: <code>pushFront</code>, <code>pushBack</code>, <code>popFront</code>, <code>popBack</code>, all O(1).',
        '<b>Sliding max:</b> store <b>indices</b>; their values decrease from front to back.',
        'For each <code>i</code>: if the front index <code>&lt;= i - k</code>, popFront (it left the window).',
        'While the back value <code>&lt;= A[i]</code>, popBack (it can never be the max).',
        'pushBack(<code>i</code>). Once <code>i &gt;= k - 1</code>, the answer is <code>A[front]</code>.',
        '<b>Cost:</b> each index enters and leaves once: O(n) time, O(k) space.',
      ],
      when: [
        '"Max or min of every window of size k".',
        '"Best of the last k" inside a DP (Jump Game VI).',
        'You need both ends: palindrome check, 0-1 BFS, ring buffer.',
        'Sliding window problems where re-scanning costs O(n·k).',
      ],
      gotchas: [
        'Store indices, not values, or you cannot tell when the front expires.',
        'Expire the front <b>before</b> reading the answer.',
        'Do not output until <code>i &gt;= k - 1</code> (first full window).',
        'Python: <code>collections.deque</code>. Never <code>list.pop(0)</code> (O(n)).',
      ],
    },
    story: [
      { title: 'Open at both ends', html: `<p class="big">A queue you can use from the front <i>and</i> the back.</p><div class="eg">[4 9 2]
pushFront 7 → [7 4 9 2]
pushBack 3  → [7 4 9 2 3]
popFront    → 7   [4 9 2 3]</div><p>All four moves are instant: <b>O(1)</b>.</p>` },
      { title: 'The sliding window puzzle', html: `<p class="big">Find the biggest number in every group of 3 neighbours.</p><p>Each group of k neighbours is a <b>window</b>; it slides one step right each time.</p><div class="eg">A = [1, 3, -1, -3, 5], k = 3
[1 3 -1] → 3
[3 -1 -3] → 3
[-1 -3 5] → 5</div><p>Re-scanning each window costs ≈ n × k steps. We can do one pass.</p>` },
      { title: 'The key insight', html: `<p class="big">A smaller, older number can never win again.</p><p>If a bigger number arrives later, the older small one leaves the window sooner <i>and</i> is smaller. So it is useless: throw it away from the <b>back</b>.</p><div class="eg">waiting: 5 2     new: 9
2 and 5 can never beat 9 → drop both</div>` },
      { title: 'Keep a candidate list', html: `<p>The deque holds the numbers that might still win, as indices, <b>biggest at the front</b>. Two clean-ups per step:</p><ul><li><b>Front too old?</b> It slid out of the window: pop front.</li><li><b>Back too small?</b> New number beats it: pop back.</li></ul><p>Then the front is always the window maximum.</p>` },
      { title: 'Trace it', html: `<div class="eg">A = [1, 3, -1, -3, 5], k = 3
1   → [1]
3   → pops 1       [3]
-1  → [3 -1]       max 3
-3  → [3 -1 -3]    max 3
5   → 3 expires, pops -3,-1 → [5]  max 5</div>` },
      { title: 'Why it is fast', html: `<p>Every number enters the deque <b>once</b> and leaves <b>once</b>. For 1,000 numbers that is ≈ 2,000 moves in total, <b>O(n)</b> (steps grow in line with n), no matter how big k is. Compare ≈ n × k for re-scanning.</p>` },
      { title: 'Try it', html: `<p>Use the Deque Playground to push and pop at both ends. Then press Play on Sliding Window Maximum and watch the front always hold the answer.</p>` },
    ],

    lesson: [
      {
        h: 'The deque: a queue with two usable ends',
        html: `<p>A <b>deque</b> (double-ended queue, pronounced "deck") allows insertion and removal at <b>both</b> ends in O(1). It generalises both structures you already know: use only one end and it is a stack; insert at one end and remove at the other and it is a queue.</p>
        <table><tr><th>Operation</th><th>Python <code>deque</code></th><th>Java <code>ArrayDeque</code></th><th>C++ <code>deque</code></th></tr>
        <tr><td>push front</td><td><code>appendleft</code></td><td><code>offerFirst / addFirst</code></td><td><code>push_front</code></td></tr>
        <tr><td>push back</td><td><code>append</code></td><td><code>offerLast / addLast</code></td><td><code>push_back</code></td></tr>
        <tr><td>pop front</td><td><code>popleft</code></td><td><code>pollFirst</code></td><td><code>pop_front</code></td></tr>
        <tr><td>pop back</td><td><code>pop</code></td><td><code>pollLast</code></td><td><code>pop_back</code></td></tr>
        <tr><td>peek ends</td><td><code>d[0]</code>, <code>d[-1]</code></td><td><code>peekFirst / peekLast</code></td><td><code>front() / back()</code></td></tr></table>
        <p><b>Implementation.</b> A <b>circular array</b> (as in the queue topic) with a head index that can move both ways (<code>head = (head - 1 + cap) % cap</code> for push-front), or a <b>doubly linked list</b>. Both give O(1) at each end. Python's <code>deque</code> is a linked list of blocks; it has O(1) ends but O(n) indexing in the middle, so don't use <code>d[i]</code> for large deques.</p>
        <p>Classic uses on their own: palindrome checking (compare the two ends, shrink both), a browser's forward/back history with a capped size, "work stealing" schedulers, and 0-1 BFS (push cost-0 edges to the front and cost-1 edges to the back).</p>`,
      },
      {
        h: 'The problem: sliding window maximum',
        html: `<p>Given an array <code>A</code> and a window size <code>k</code>, report the <b>maximum of every window</b> of k consecutive elements. For <code>A = [1, 3, -1, -3, 5, 3, 6, 7]</code>, <code>k = 3</code> the answer is <code>[3, 3, 5, 5, 6, 7]</code>.</p>
        <p>Approaches: brute force rescans each window, O(nk). A max-heap with lazy deletion (discard top elements whose index has left the window) is O(n log n). A <b>monotonic deque</b> is <b>O(n)</b>.</p>
        <p><b>Key observation.</b> Suppose the window contains values <code>... x ... y ...</code> with x <i>older</i> than y and <code>x &lt;= y</code>. Then x can <b>never</b> be the maximum of any current or future window: y is at least as big and it will stay in the window longer than x. So x is useless and can be thrown away immediately. After discarding every such dominated element, the survivors are in <b>decreasing order of value</b> from oldest to newest. The oldest survivor is therefore the largest, so it is the answer for the current window.</p>
        <p>This is exactly the monotonic stack idea (discard what a new arrival dominates) plus one extra rule: elements also <b>expire from the front</b> when they slide out of the window. That second removal point is why we need a deque rather than a stack.</p>`,
      },
      {
        h: 'Algorithm, invariant and a full trace',
        html: `<p>Keep a deque <code>dq</code> of <b>indices</b>, whose values are strictly decreasing from front to back. For each i from 0 to n-1:</p>
        <ol><li><b>Expire:</b> if <code>dq.front &lt;= i - k</code>, that index has left the window <code>[i-k+1, i]</code>: pop it from the front.</li>
        <li><b>Dominate:</b> while <code>A[dq.back] &lt;= A[i]</code>, pop from the back (those elements are older and not larger).</li>
        <li><b>Push</b> i at the back.</li>
        <li><b>Report:</b> once <code>i &gt;= k - 1</code> the first window is complete: append <code>A[dq.front]</code> to the output.</li></ol>
        <p>Trace on <code>A = [1, 3, -1, -3, 5, 3, 6, 7]</code>, k = 3 (deque shows values@index):</p>
        <table><tr><th>i</th><th>A[i]</th><th>actions</th><th>deque</th><th>output</th></tr>
        <tr><td>0</td><td>1</td><td>push</td><td>1@0</td><td></td></tr>
        <tr><td>1</td><td>3</td><td>pop back 1 (1 &lt;= 3), push</td><td>3@1</td><td></td></tr>
        <tr><td>2</td><td>-1</td><td>push</td><td>3@1, -1@2</td><td><b>3</b></td></tr>
        <tr><td>3</td><td>-3</td><td>push (front 1 &gt; 0, still in window)</td><td>3@1, -1@2, -3@3</td><td><b>3</b></td></tr>
        <tr><td>4</td><td>5</td><td>expire 1 (1 &lt;= 1); pop back -3, -1; push</td><td>5@4</td><td><b>5</b></td></tr>
        <tr><td>5</td><td>3</td><td>push</td><td>5@4, 3@5</td><td><b>5</b></td></tr>
        <tr><td>6</td><td>6</td><td>pop back 3, 5; push</td><td>6@6</td><td><b>6</b></td></tr>
        <tr><td>7</td><td>7</td><td>pop back 6; push</td><td>7@7</td><td><b>7</b></td></tr></table>
        <p><b>Invariant.</b> After step i, the deque holds exactly the indices j in the current window for which no later element in the window is greater or equal, in increasing index order and decreasing value order. The front is the maximum of the window because every element with a larger value that is still in the window would have survived and be further front.</p>
        <p><b>Complexity.</b> Each index enters the deque once and leaves it once (from the front or the back): <b>O(n) time</b>, and the deque never holds more than k indices: <b>O(k) space</b> (plus O(n) output).</p>
        <div class="callout warn">Store <b>indices</b>, not values. You need the index to know when the front has expired, and you can always read the value as <code>A[idx]</code>. The order of the steps also matters: expiring first keeps the deque within the window before you compare.</div>`,
      },
      {
        h: 'Variants: minimum, constraints and DP optimisation',
        html: `<ul><li><b>Sliding window minimum</b>: flip the comparison (pop back while <code>A[back] &gt;= A[i]</code>), giving an increasing deque. Many problems need both a max-deque and a min-deque at once, for example <i>Longest Continuous Subarray With Absolute Diff ≤ Limit</i>: grow the window while <code>max - min &lt;= limit</code>, otherwise advance the left end and expire from whichever deque holds that index.</li>
        <li><b>DP with a sliding window of previous states</b>: <i>Jump Game VI</i> (<code>dp[i] = A[i] + max(dp[i-k..i-1])</code>) and <i>Constrained Subsequence Sum</i>. Keep a monotonic deque over <code>dp</code> values instead of scanning k predecessors: it turns O(nk) into O(n). Whenever a recurrence says "best over the previous k states", think monotonic queue.</li>
        <li><b>Shortest subarray with sum ≥ K</b> (negative numbers allowed): over prefix sums, keep a deque of increasing prefix values; pop from the front while the window is long enough to satisfy K, pop from the back while a smaller prefix arrives (a smaller earlier prefix is always better). Here the deque expires from the front for a <i>value</i> reason, not a positional one.</li>
        <li><b>Max Value of Equation</b>, <b>Maximum Number of Robots Within Budget</b>: same template with a different key.</li></ul>
        <p><b>Monotonic stack vs monotonic queue.</b> Stack: only the newest end is active; use for "nearest greater/smaller" over the whole prefix. Queue/deque: the oldest end also expires; use for "best over the last k elements" or any range with a moving left boundary.</p>`,
      },
      {
        h: 'Edge cases, bugs and interview signals',
        html: `<ul><li><b>k = 1</b>: every window is one element; the deque holds one index; answer equals the input.</li>
        <li><b>k = n</b>: a single window; the expire step never fires.</li>
        <li><b>Equal values</b>: popping on <code>&lt;=</code> keeps only the newest of equal values (it lives longest). Popping on strict <code>&lt;</code> also works but keeps duplicates; just stay consistent.</li>
        <li><b>Off-by-one on expiry</b>: the window at i is <code>[i-k+1, i]</code>, so an index is expired when <code>idx &lt;= i - k</code> (not <code>&lt; i - k</code>).</li>
        <li><b>Reporting too early</b>: only append to the output when <code>i &gt;= k - 1</code>.</li>
        <li><b>Using a list</b>: <code>list.pop(0)</code> is O(n); always use a real deque.</li></ul>
        <p><b>Interview signals.</b> "Maximum/minimum of every subarray of size k", "longest subarray where max - min is bounded", "best previous state within the last k steps" in a DP, "shortest subarray with sum at least K". If a heap-with-lazy-deletion comes to mind, ask whether the stale elements can be discarded by <i>dominance</i> instead, which is the cue for a monotonic deque. The follow-up question is almost always "can you do it in O(n)?", and the answer is this topic.</p>`,
      },
    ],
    takeaways: [
      'A deque supports O(1) insert and remove at both ends; use collections.deque, ArrayDeque or std::deque, never list.pop(0).',
      'Monotonic deque: pop from the back anything the new element dominates, pop from the front anything that left the window.',
      'Store indices; the front always holds the window maximum (decreasing deque) or minimum (increasing deque).',
      'Sliding window max is O(n) time and O(k) space because each index is pushed and popped once.',
      'Same trick optimises DP recurrences of the form "best of the last k states" (Jump Game VI).',
    ],

    pseudocode: [
      'slidingMax(A, k):',
      '  dq = empty deque of indices; out = []      // values decreasing front → back',
      '  for i in 0..n-1:',
      '    if dq not empty and dq.front <= i - k: dq.popFront()     // expired',
      '    while dq not empty and A[dq.back] <= A[i]: dq.popBack()   // dominated',
      '    dq.pushBack(i)',
      '    if i >= k - 1: out.append(A[dq.front])                   // window is full',
      '  return out',
    ],

    code: {
      python: `
from collections import deque

def sliding_max(a, k):
    dq = deque()                      # indices; a[dq[0]] >= a[dq[1]] >= ...
    out = []
    for i, x in enumerate(a):
        if dq and dq[0] <= i - k:     # front slid out of the window [i-k+1, i]
            dq.popleft()
        while dq and a[dq[-1]] <= x:  # older and not larger: can never be the max
            dq.pop()
        dq.append(i)
        if i >= k - 1:                # first full window ends at index k-1
            out.append(a[dq[0]])
    return out

def sliding_min(a, k):                # mirror image: increasing deque
    dq, out = deque(), []
    for i, x in enumerate(a):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and a[dq[-1]] >= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(a[dq[0]])
    return out

def brute(a, k):
    return [max(a[i:i + k]) for i in range(len(a) - k + 1)]

assert sliding_max([1, 3, -1, -3, 5, 3, 6, 7], 3) == [3, 3, 5, 5, 6, 7]
assert sliding_min([1, 3, -1, -3, 5, 3, 6, 7], 3) == [-1, -3, -3, -3, 3, 3]
assert sliding_max([4, 2, 12, 3], 2) == [4, 12, 12]
assert sliding_max([5], 1) == [5]
for k in range(1, 6):
    arr = [3, 1, 4, 1, 5, 9, 2, 6]
    assert sliding_max(arr, k) == brute(arr, k)
print("all good")
`,
      java: `
import java.util.*;

public class MonotonicQueue {
    static int[] slidingMax(int[] a, int k) {
        int n = a.length;
        int[] out = new int[n - k + 1];
        Deque<Integer> dq = new ArrayDeque<>();          // indices, values decreasing front -> back
        for (int i = 0; i < n; i++) {
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();      // expired
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();   // dominated
            dq.offerLast(i);
            if (i >= k - 1) out[i - k + 1] = a[dq.peekFirst()];                // window is full
        }
        return out;
    }

    public static void main(String[] args) {
        int[] r = slidingMax(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3);
        System.out.println(Arrays.toString(r));          // [3, 3, 5, 5, 6, 7]
    }
}
`,
      cpp: `
#include <bits/stdc++.h>
using namespace std;

vector<int> slidingMax(const vector<int>& a, int k) {
    int n = a.size();
    vector<int> out;
    deque<int> dq;                                       // indices, values decreasing front -> back
    for (int i = 0; i < n; i++) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();        // expired
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();     // dominated
        dq.push_back(i);
        if (i >= k - 1) out.push_back(a[dq.front()]);                  // window is full
    }
    return out;
}

int main() {
    for (int x : slidingMax({1, 3, -1, -3, 5, 3, 6, 7}, 3)) cout << x << ' ';  // 3 3 5 5 6 7
    cout << "\\n";
}
`,
    },

    complexity: [
      { label: 'Deque push/pop at either end', time: 'O(1)', space: 'O(n)' },
      { label: 'Sliding window max (monotonic deque)', time: 'O(n)', space: 'O(k)', note: 'plus O(n - k + 1) output' },
      { label: 'Heap with lazy deletion', time: 'O(n log n)', space: 'O(n)' },
      { label: 'Brute force', time: 'O(n·k)', space: 'O(1)' },
    ],
    complexityNote: '<p>Every index is appended to the deque once and removed once (either as expired or as dominated), so the total number of deque operations is at most 2n.</p>',

    viz: [
      {
        title: 'Deque Playground',
        legend: { current: 'item just added', swap: 'item about to be removed', found: 'the two ends' },
        mode: 'ds',
        inputs: [{ name: 'init', label: 'Initial items (front → back)', type: 'numbers', default: '4, 9, 2' }],
        pseudocode: [
          'pushFront(x): insert x before the first element',
          'pushBack(x):  append x after the last element',
          'popFront():   if empty: error; remove and return the first element',
          'popBack():    if empty: error; remove and return the last element',
          '// circular array or doubly linked list: every operation above is O(1)',
        ],
        init: ({ init }) => ({ a: init.slice(0, 12) }),
        render: (s) => ({
          msg: `${s.a.length} item(s). You can add or remove at either end.`,
          vars: { front: s.a.length ? s.a[0] : '-', back: s.a.length ? s.a[s.a.length - 1] : '-', size: s.a.length },
          views: [{ kind: 'queue', label: 'Deque (front → back)', items: s.a, states: s.a.length ? Object.assign({}, { 0: 'found' }, { [s.a.length - 1]: 'found' }) : {} }],
        }),
        ops: [
          {
            label: 'Push Front', arg: { type: 'number', default: '7', label: 'value' },
            run: function* (s, x) {
              if (s.a.length >= 12) throw new Error('Playground limit: 12 items.');
              yield { line: 1, msg: `pushFront(${x}): add at the front.`, views: [{ kind: 'queue', label: 'Deque', items: s.a }] };
              s.a.unshift(x);
              yield { line: 1, msg: `${x} is now the front.`, vars: { front: x }, views: [{ kind: 'queue', label: 'Deque', items: s.a, states: { 0: 'current' } }] };
            },
          },
          {
            label: 'Push Back', arg: { type: 'number', default: '3', label: 'value' },
            run: function* (s, x) {
              if (s.a.length >= 12) throw new Error('Playground limit: 12 items.');
              yield { line: 2, msg: `pushBack(${x}): add at the back.`, views: [{ kind: 'queue', label: 'Deque', items: s.a }] };
              s.a.push(x);
              yield { line: 2, msg: `${x} is now the back.`, vars: { back: x }, views: [{ kind: 'queue', label: 'Deque', items: s.a, states: { [s.a.length - 1]: 'current' } }] };
            },
          },
          {
            label: 'Pop Front',
            run: function* (s) {
              yield { line: 3, msg: 'popFront(): is the deque empty?', views: [{ kind: 'queue', label: 'Deque', items: s.a, states: s.a.length ? { 0: 'swap' } : {} }] };
              if (!s.a.length) { yield { line: 3, msg: '<b>Empty</b>: nothing to remove.', views: [{ kind: 'queue', label: 'Deque', items: s.a }] }; return; }
              const x = s.a.shift();
              yield { line: 3, msg: `Removed ${x} from the front.`, vars: { returned: x }, views: [{ kind: 'queue', label: 'Deque', items: s.a }] };
            },
          },
          {
            label: 'Pop Back',
            run: function* (s) {
              yield { line: 4, msg: 'popBack(): is the deque empty?', views: [{ kind: 'queue', label: 'Deque', items: s.a, states: s.a.length ? { [s.a.length - 1]: 'swap' } : {} }] };
              if (!s.a.length) { yield { line: 4, msg: '<b>Empty</b>: nothing to remove.', views: [{ kind: 'queue', label: 'Deque', items: s.a }] }; return; }
              const x = s.a.pop();
              yield { line: 4, msg: `Removed ${x} from the back.`, vars: { returned: x }, views: [{ kind: 'queue', label: 'Deque', items: s.a }] };
            },
          },
        ],
      },
      {
        title: 'Sliding Window Maximum',
        legend: { current: 'new number and the window', frontier: 'candidate in the deque', found: 'front = window max', swap: 'about to be popped' },
        inputs: [
          { name: 'arr', label: 'Array (1 to 16 numbers)', type: 'numbers', default: '1, 3, -1, -3, 5, 3, 6, 7' },
          { name: 'k', label: 'Window size k', type: 'number', default: '3' },
        ],
        presets: [
          { label: 'Classic k=3', values: { arr: '1, 3, -1, -3, 5, 3, 6, 7', k: '3' } },
          { label: 'Decreasing', values: { arr: '9, 8, 7, 6, 5, 4, 3', k: '3' } },
          { label: 'Increasing', values: { arr: '1, 2, 3, 4, 5, 6, 7', k: '3' } },
          { label: 'Duplicates', values: { arr: '4, 4, 2, 4, 1, 4', k: '2' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(8, 12), -9, 20).join(', '), k: String(util.randInt(2, 4)) }),
        run: function* ({ arr, k }) {
          if (arr.length < 1 || arr.length > 16) throw new Error('Use 1 to 16 numbers.');
          if (!Number.isInteger(k) || k < 1 || k > arr.length) throw new Error('k must be an integer between 1 and the array length.');
          const A = arr.slice(), n = A.length;
          const dq = [], out = [];
          const view = (extra, ptr, i) => {
            const s = {};
            dq.forEach((j) => { s[j] = 'frontier'; });
            if (dq.length) s[dq[0]] = 'found';
            Object.assign(s, extra);
            const ranges = i >= 0 ? [{ from: Math.max(0, i - k + 1), to: i, state: 'current', label: i >= k - 1 ? 'window' : 'filling' }] : [];
            return [
              { kind: 'array', label: `Input A (window size k = ${k})`, items: A, states: s, pointers: ptr || {}, ranges },
              { kind: 'queue', label: 'Deque of indices (value @index), front → back', items: dq.map((j) => `${A[j]} @${j}`) },
              { kind: 'array', label: 'Output (max of each window)', items: out.slice(), showIndex: false },
            ];
          };
          yield { line: 2, msg: `Empty deque. It holds candidate indices; values go down from front to back, so the front is always the window max.`, vars: { n, k }, views: view({}, {}, -1) };
          for (let i = 0; i < n; i++) {
            yield { line: 3, msg: `Look at A[${i}] = ${A[i]}. Window is [${Math.max(0, i - k + 1)}, ${i}].`, vars: { i, 'A[i]': A[i], deque: dq.map((j) => j).join(',') }, views: view({ [i]: 'current' }, { i }, i) };
            if (dq.length && dq[0] <= i - k) {
              const f = dq[0];
              yield { line: 4, msg: `Front index ${f} is outside the window now. Pop it from the front.`, vars: { i, front: f }, views: view({ [f]: 'swap' }, { i }, i) };
              dq.shift();
            }
            while (dq.length && A[dq[dq.length - 1]] <= A[i]) {
              const b = dq[dq.length - 1];
              yield { line: 5, msg: `${A[b]} is older and not bigger than ${A[i]}, so it can never be the max. Pop it from the back.`, vars: { i, back: b }, views: view({ [b]: 'swap', [i]: 'current' }, { i }, i) };
              dq.pop();
            }
            dq.push(i);
            yield { line: 6, msg: `Push index ${i} at the back. Deque values: ${dq.map((j) => A[j]).join(' &gt; ')}.`, vars: { i, size: dq.length }, views: view({}, { i }, i) };
            if (i >= k - 1) {
              out.push(A[dq[0]]);
              yield { line: 7, msg: `Window [${i - k + 1}, ${i}] is full. Max is the front: <b>${A[dq[0]]}</b>.`, vars: { i, max: A[dq[0]] }, views: view({}, { i }, i) };
            } else {
              yield { line: 7, msg: `Only ${i + 1} of ${k} items seen: window not full yet.`, vars: { i }, views: view({}, { i }, i) };
            }
          }
          yield { line: 8, msg: `Done. Window maxima: [${out.join(', ')}].`, vars: { out: out.join(',') }, views: view({}, {}, -1) };
        },
      },
    ],

    quiz: [
      { q: 'What does sliding window maximum return for A = [1, 3, -1, -3, 5, 3, 6, 7] and k = 3?', options: ['[3, 3, 5, 5, 6, 7]', '[3, 3, -1, 5, 6, 7]', '[3, 3, 5, 5, 6, 6]', '[1, 3, 3, 5, 5, 6]'], answer: 0, explain: 'Windows: [1,3,-1]→3, [3,-1,-3]→3, [-1,-3,5]→5, [-3,5,3]→5, [5,3,6]→6, [3,6,7]→7.' },
      { q: 'What does the monotonic deque store, and in what order?', options: ['Values, sorted ascending', 'Indices whose values decrease from front to back', 'Indices whose values increase from front to back', 'The whole window sorted'], answer: 1, explain: 'Indices let us detect expiry and look up values; decreasing values mean the front is always the maximum.' },
      { q: 'Why can we discard an older element x when a newer element y with x &lt;= y arrives?', options: ['To keep the deque sorted ascending', 'To save memory only; x could still matter', 'x is older so it leaves the window first, and y is at least as large, so x can never be the maximum again', 'Because duplicates are not allowed'], answer: 2, explain: 'Any window containing x and y also gives y the lead, and x expires sooner. Dominance justifies the discard.' },
      { q: 'What is the total time complexity of the monotonic deque solution for n elements and window size k?', options: ['O(n·k)', 'O(n log k)', 'O(n²)', 'O(n)'], answer: 3, explain: 'Each index is pushed once and popped once (front or back), so at most 2n deque operations.' },
      { q: 'At any moment, where is the current window maximum in the deque?', options: ['At the front', 'At the back', 'In the middle', 'It depends on the input'], answer: 0, explain: 'Values decrease from front to back, so the front is the largest surviving element in the window.' },
      { q: 'Which problem is a natural fit for a monotonic deque over prefix sums?', options: ['Kth largest element in an array', 'Shortest subarray with sum at least K when negatives are allowed', 'Valid parentheses', 'Topological sort'], answer: 1, explain: 'Negative numbers break the plain two-pointer approach; with prefix sums, a deque of increasing prefix values lets you pop the best starts from the front and discard worse starts from the back.' },
      { q: 'Using the algorithm on A = [4, 2, 12, 3] with k = 2, what are the indices in the deque right after processing i = 2?', options: ['[0, 1, 2]', '[1, 2]', '[2]', '[0, 2]'], answer: 2, explain: 'At i = 2: front index 0 &lt;= 2 - 2 = 0 so it expires; then A[1] = 2 &lt;= 12 is popped from the back; finally 2 is pushed. The deque is [2].' },
    ],

    problems: [
      { title: 'Design Circular Deque', url: 'https://leetcode.com/problems/design-circular-deque/', difficulty: 'Medium', note: 'Ring buffer with head moving in both directions.' },
      { title: 'Jump Game VI', url: 'https://leetcode.com/problems/jump-game-vi/', difficulty: 'Medium', note: 'dp[i] = A[i] + max of last k dp values: monotonic deque over dp.' },
      { title: 'Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit', url: 'https://leetcode.com/problems/longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit/', difficulty: 'Medium', note: 'One max-deque and one min-deque over a growing window.' },
      { title: 'Sliding Window Maximum', url: 'https://leetcode.com/problems/sliding-window-maximum/', difficulty: 'Hard', note: 'Exactly the second visualizer.' },
      { title: 'Constrained Subsequence Sum', url: 'https://leetcode.com/problems/constrained-subsequence-sum/', difficulty: 'Hard', note: 'DP with a window of the last k states; only keep positive dp values.' },
      { title: 'Shortest Subarray with Sum at Least K', url: 'https://leetcode.com/problems/shortest-subarray-with-sum-at-least-k/', difficulty: 'Hard', note: 'Deque of increasing prefix sums.' },
    ],
  });

  // >>> other topics of this unit go below <<<
})();
