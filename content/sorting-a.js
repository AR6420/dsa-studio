// Unit: sorting-a  (bubble-sort, selection-sort, insertion-sort, merge-sort)
// bubble-sort is the REFERENCE TOPIC: other topics follow its shape and quality bar.
(function () {
  const { util } = DSA;

  DSA.topic({
    id: 'bubble-sort',
    title: 'Bubble Sort',
    level: 'beginner',
    minutes: 30,
    summary: 'Repeatedly swap adjacent out-of-order pairs; the largest remaining value "bubbles" to the end each pass.',
    tags: ['sorting', 'comparison sort', 'in-place', 'stable'],
    prereqs: ['big-o'],

    glance: {
      idea: 'Walk along the list and swap any two neighbours that are in the wrong order. Each pass carries the <b>biggest</b> leftover number to the end.',
      analogy: 'bubbles in a fizzy drink — the biggest bubble rises to the top first, then the next biggest, and so on.',
      steps: [
        'Look at the first two items. If the left one is bigger, swap them.',
        'Step one place right and repeat until the end. The largest item is now last.',
        'Do another pass, but stop before the items already parked at the end.',
        'If a whole pass made <b>no swaps</b>, the list is sorted — stop.',
      ],
      when: [
        'Learning how sorting works, or sorting a tiny list (≈20 items).',
        'The list is <i>almost</i> sorted and you want something simple, <dfn title="Equal items keep their original order">stable</dfn> and <dfn title="Uses no extra memory beyond a few variables">in-place</dfn>.',
        'A question asks how many swaps are needed: that equals the number of out-of-order pairs (inversions).',
      ],
      gotchas: [
        'Swap only when <code>left &gt; right</code>. Using <code>&gt;=</code> breaks stability.',
        'Without the <code>swapped</code> flag, even sorted input costs O(n²).',
        'Inner loop runs to <code>n-1-i</code>: the last <code>i</code> items are already final.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Put numbers in order, smallest first.</p><div class="eg">5  1  4  2   →   1  2  4  5</div><p>Bubble sort only ever makes one tiny move: <b>look at two neighbours, and swap them if the bigger one is on the left.</b></p>` },
      { title: 'One pass', html: `<p>Go left to right, fixing each neighbour pair:</p><div class="eg">[5 1] 4 2  → swap → 1 5 4 2
1 [5 4] 2  → swap → 1 4 5 2
1 4 [5 2]  → swap → 1 4 2 <b>5</b></div><p>The 5 got carried all the way to the end, like a bubble rising. That is one <b>pass</b>.</p>` },
      { title: 'Repeat, a little shorter each time', html: `<p>Each pass parks the next-biggest number at the end:</p><div class="eg">pass 2:  1 [2 4 5]   ← 4 and 5 are now final</div><p>The finished zone on the right grows by one each pass, so the next pass can stop one step earlier.</p>` },
      { title: 'Stop early', html: `<p>If a pass makes <b>no swaps at all</b>, every neighbour is already in order — so the whole list is sorted. Quit.</p><p>On an already-sorted list this means just <b>one</b> quick pass.</p>` },
      { title: 'How fast is it?', html: `<p>With <i>n</i> items you may need about <i>n</i> passes of about <i>n</i> comparisons: roughly <b>n²</b> steps.</p><div class="eg">10 items     ≈ 45 comparisons
1,000 items  ≈ 500,000 comparisons</div><p>Fine for tiny lists and too slow for big ones. Merge sort and quick sort (coming up) need about <b>n log n</b> steps.</p>` },
      { title: 'Remember it in one line', html: `<p class="big">“Swap neighbours until no swaps are left; the biggest bubbles to the end each pass.”</p><p>Now press <b>Play</b> on the visualizer and watch the yellow-and-blue pair walk along the bars.</p>` },
    ],

    lesson: [
      {
        h: 'The idea',
        html: `<p>Walk through the array comparing each pair of neighbours <code>A[j]</code> and <code>A[j+1]</code>. If they are in the wrong order, swap them.
        After one full pass, the <b>largest</b> value is guaranteed to be at the end — it "bubbled up" because every comparison carried it one step right.</p>
        <p>Repeat the pass on the unsorted prefix. After pass <code>i</code>, the last <code>i+1</code> positions are final, so each pass can stop one element earlier.</p>`,
      },
      {
        h: 'Walk-through',
        html: `<p>Sort <code>[5, 1, 4, 2]</code>:</p>
        <table><tr><th>Pass</th><th>Comparisons</th><th>Result</th></tr>
        <tr><td>1</td><td>5↔1 swap, 5↔4 swap, 5↔2 swap</td><td><code>[1, 4, 2, <b>5</b>]</code></td></tr>
        <tr><td>2</td><td>1·4 ok, 4↔2 swap</td><td><code>[1, 2, <b>4, 5</b>]</code></td></tr>
        <tr><td>3</td><td>1·2 ok — no swaps → stop early</td><td><code>[1, 2, 4, 5]</code></td></tr></table>`,
      },
      {
        h: 'Early exit optimisation',
        html: `<p>If a whole pass makes <b>no swaps</b>, the array is already sorted and we can stop. This turns the best case (already-sorted input) into a single <code>O(n)</code> pass.</p>
        <div class="callout">Bubble sort is <b>stable</b> (equal elements never jump over each other, because we only swap when <code>A[j] &gt; A[j+1]</code>, strictly) and <b>in-place</b> (O(1) extra memory).</div>`,
      },
      {
        h: 'When would you use it?',
        html: `<p>Almost never in production — insertion sort does the same job with fewer writes and is faster in practice. It is taught because it is the simplest sort to reason about and it introduces <i>invariants</i>: "after pass i, the last i+1 elements are in their final place".</p>`,
      },
      {
        h: 'Why it is correct: the invariant',
        html: `<p><b>Invariant:</b> after pass <code>i</code> (0-indexed) finishes, <code>A[n-1-i..n-1]</code> holds the <code>i+1</code> largest elements in sorted order.</p>
        <ul><li><b>Inside one pass:</b> after comparing positions <code>j, j+1</code>, the larger of the two sits at <code>j+1</code>. So <code>A[j+1]</code> is the maximum of <code>A[0..j+1]</code>. At the end of the pass it is the maximum of the whole unsorted prefix, and it is already at the right end.</li>
        <li><b>Across passes:</b> each pass fixes one more element at the right, so after <code>n-1</code> passes only <code>A[0]</code> is left, and it must be the minimum.</li>
        <li><b>Early exit:</b> a pass with no swaps means every adjacent pair is ordered, i.e. the array is sorted.</li></ul>
        <p>Small elements move left only <b>one step per pass</b> (the "turtles"), while large elements fly right in one pass (the "rabbits"). That is why <code>[2, 3, 4, 5, 1]</code> needs 4 swapping passes but <code>[5, 1, 2, 3, 4]</code> needs only 1.</p>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>Empty or one element:</b> the outer loop does not run. Guard against <code>n = 0</code> in languages where <code>n - 1</code> could wrap (unsigned <code>size_t</code> in C++).</li>
        <li><b>Inner bound:</b> <code>j</code> must stop at <code>n-2-i</code>, so <code>A[j+1]</code> stays in range. Running to <code>n-1</code> reads past the end.</li>
        <li><b>Duplicates:</b> strict <code>&gt;</code> never swaps equal neighbours, so it stays stable and wastes no swaps. All-equal input costs one pass.</li>
        <li><b>Forgetting to reset <code>swapped</code></b> at the start of every pass makes the early exit never trigger.</li></ul>`,
      },
      {
        h: 'Variants and interview recognition',
        html: `<ul><li><b>Remember the last swap:</b> instead of a boolean, record the index of the last swap. Everything after it is already sorted, so the next pass can stop there. This skips several positions at once on partly sorted data.</li>
        <li><b>Cocktail shaker sort:</b> alternate left-to-right and right-to-left passes so small values also travel fast. Still <code>O(n²)</code>.</li>
        <li><b>Comb sort:</b> compare elements a shrinking gap apart (starting near <code>n/1.3</code>), which kills the "turtle" problem. About <code>O(n log n)</code> in practice.</li></ul>
        <p><b>Interview recognition:</b> you are rarely asked to write it, but you are asked "how many adjacent swaps are needed to sort?" That number is the <b>inversion count</b>, computed in <code>O(n log n)</code> with merge sort or a Fenwick tree. "Sort using only adjacent swaps" is the signal.</p>`,
      },
    ],
    takeaways: [
      'Each pass moves the largest unsorted element to its final position.',
      'O(n²) comparisons in the average/worst case; O(n) best case with the early-exit flag.',
      'Stable and in-place. Use strict <code>&gt;</code> to keep it stable.',
    ],

    pseudocode: [
      'procedure bubbleSort(A)',
      '  n ← length(A)',
      '  for i ← 0 to n-2',
      '    swapped ← false',
      '    for j ← 0 to n-2-i',
      '      if A[j] > A[j+1] then',
      '        swap A[j], A[j+1]',
      '        swapped ← true',
      '    if not swapped then',
      '      return            // already sorted',
    ],

    code: {
      python: `
def bubble_sort(a):
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a

print(bubble_sort([5, 1, 4, 2, 8]))  # [1, 2, 4, 5, 8]
assert bubble_sort([]) == []
assert bubble_sort([2, 2, 1]) == [1, 2, 2]
`,
      java: `
import java.util.Arrays;

public class BubbleSort {
    static void bubbleSort(int[] a) {
    int n = a.length;
    for (int i = 0; i < n - 1; i++) {
        boolean swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
    }

    public static void main(String[] args) {
        int[] a = {5, 1, 4, 2, 8};
        bubbleSort(a);
        System.out.println(Arrays.toString(a));  // [1, 2, 4, 5, 8]
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
#include <utility>
using namespace std;

void bubbleSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}

int main() {
    vector<int> a = {5, 1, 4, 2, 8};
    bubbleSort(a);
    for (int x : a) cout << x << " ";            // 1 2 4 5 8
    cout << endl;
    return 0;
}
`,
    },

    complexity: [
      { label: 'Best', time: 'O(n)', space: 'O(1)', note: 'already sorted: one pass, no swaps' },
      { label: 'Average', time: 'O(n²)', space: 'O(1)' },
      { label: 'Worst', time: 'O(n²)', space: 'O(1)', note: 'reverse sorted: n(n-1)/2 swaps' },
    ],
    complexityNote: '<p>Stable: yes. In-place: yes. Number of swaps = number of <i>inversions</i> in the input.</p>',

    viz: [
      {
        title: 'Bubble Sort',
        legend: { compare: 'the two neighbours being compared', swap: 'just swapped', done: 'in its final place' },
        inputs: [{ name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '5, 1, 4, 2, 8, 3' }],
        presets: [
          { label: 'Sorted', values: { arr: '1, 2, 3, 4, 5, 6' } },
          { label: 'Reversed', values: { arr: '9, 8, 7, 6, 5, 4, 3' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(6, 10), 1, 50).join(', ') }),
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 16) throw new Error('Use 1 to 16 numbers.');
          const a = arr.slice();
          const n = a.length;
          const sorted = {};
          const view = (states, pointers) => [{ kind: 'array', items: a, style: 'bars', states: Object.assign({}, sorted, states), pointers }];
          yield { line: 2, msg: `Start: n = ${n}.`, vars: { n }, views: view({}) };
          for (let i = 0; i < n - 1; i++) {
            let swapped = false;
            yield { line: [3, 4], msg: `Pass ${i + 1}: bubble the largest of A[0..${n - 1 - i}] to index ${n - 1 - i}.`, vars: { n, i, swapped }, views: view({}) };
            for (let j = 0; j < n - 1 - i; j++) {
              yield { line: 6, msg: `Compare A[${j}]=${a[j]} and A[${j + 1}]=${a[j + 1]}.`, vars: { n, i, j, swapped }, views: view({ [j]: 'compare', [j + 1]: 'compare' }, { j, 'j+1': j + 1 }) };
              if (a[j] > a[j + 1]) {
                [a[j], a[j + 1]] = [a[j + 1], a[j]];
                swapped = true;
                yield { line: [7, 8], msg: `${a[j + 1]} &gt; ${a[j]} → swap.`, vars: { n, i, j, swapped }, views: view({ [j]: 'swap', [j + 1]: 'swap' }, { j, 'j+1': j + 1 }) };
              }
            }
            sorted[n - 1 - i] = 'done';
            yield { line: 9, msg: `End of pass ${i + 1}: A[${n - 1 - i}]=${a[n - 1 - i]} is in its final place.`, vars: { n, i, swapped }, views: view({}) };
            if (!swapped) {
              util.mark(sorted, 0, n - 1, 'done');
              yield { line: 10, msg: 'No swaps in this pass → array is sorted. Early exit!', vars: { n, i, swapped }, views: view({}) };
              return;
            }
          }
          util.mark(sorted, 0, n - 1, 'done');
          yield { line: 10, msg: `Sorted: [${a.join(', ')}]`, vars: { n }, views: view({}) };
        },
      },
    ],

    quiz: [
      { q: 'After the first pass of bubble sort on <code>[4, 3, 2, 1]</code>, what is the array?', options: ['[3, 2, 1, 4]', '[1, 2, 3, 4]', '[3, 4, 2, 1]', '[1, 4, 3, 2]'], answer: 0, explain: 'The 4 is carried right by every comparison: 4↔3, 4↔2, 4↔1 → [3,2,1,4].' },
      { q: 'What is the best-case time complexity of bubble sort <i>with</i> the early-exit flag?', options: ['O(1)', 'O(n log n)', 'O(n²)', 'O(n)'], answer: 3, explain: 'On sorted input the first pass makes no swaps, so we stop after n-1 comparisons.' },
      { q: 'Why is bubble sort stable?', options: ['It only swaps when A[j] > A[j+1] strictly, so equal elements never pass each other', 'It uses extra memory', 'It sorts from the right', 'It is not stable'], answer: 0, explain: 'Swapping on ≥ would break stability; strict > keeps equal items in original order.' },
      { q: 'The number of swaps bubble sort performs equals…', options: ['n', 'the number of inversions', 'n − 1', 'n log n'], answer: 1, explain: 'Every adjacent swap fixes exactly one inversion (a pair i<j with A[i]>A[j]).' },
      { q: 'How many comparisons does bubble sort (no early exit) make on n = 5 elements?', options: ['5', '20', '10', '25'], answer: 2, explain: '4 + 3 + 2 + 1 = n(n−1)/2 = 10.' },
      { q: 'Which statement is TRUE after pass i (0-indexed) completes?', options: ['The first i+1 elements are sorted', 'The array is half sorted', 'Nothing can be said', 'The last i+1 elements are in their final positions'], answer: 3, explain: 'Each pass fixes the largest remaining element at the end — this is the loop invariant.' },
      { q: 'How many swaps does bubble sort make on <code>[3, 2, 1]</code>?', options: ['2', '3', '1', '6'], answer: 1, explain: 'It has 3 inversions: (3,2), (3,1), (2,1). Trace: [3,2,1] → [2,3,1] → [2,1,3] → [1,2,3] is 3 swaps.' },
    ],

    problems: [
      { title: 'Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/', difficulty: 'Medium', note: 'Bubble sort will TLE here — try it, then come back after merge sort.' },
      { title: 'Sort Colors', url: 'https://leetcode.com/problems/sort-colors/', difficulty: 'Medium', note: 'Small value range: one-pass three pointers beats any comparison sort.' },
      { title: 'Bubble Sort (GfG)', url: 'https://www.geeksforgeeks.org/problems/bubble-sort/1', difficulty: 'Easy' },
      { title: 'Count Inversions (GfG)', url: 'https://www.geeksforgeeks.org/problems/inversion-of-array-1587115620/1', difficulty: 'Medium', note: 'Number of bubble-sort swaps; solve in O(n log n) with merge sort.' },
    ],
  });

  DSA.topic({
    id: 'selection-sort',
    title: 'Selection Sort',
    level: 'beginner',
    minutes: 35,
    summary: 'Repeatedly select the minimum of the unsorted suffix and swap it into the next slot of the sorted prefix.',
    tags: ['sorting', 'comparison sort', 'in-place', 'unstable', 'few writes'],
    prereqs: ['big-o', 'bubble-sort'],

    glance: {
      idea: 'Find the <b>smallest</b> item in the unsorted part, swap it to the front of that part, and repeat. At most one swap per pass, but always about n² comparisons.',
      analogy: 'picking the shortest kid from a line and sending them to the front, then the shortest of those left, and so on.',
      steps: [
        'Say the unsorted part starts at index <code>i</code>. Guess that <code>A[i]</code> is the smallest.',
        'Scan the rest. Whenever you meet something smaller, remember its index.',
        'Swap the smallest found into position <code>i</code>.',
        'Move <code>i</code> one step right. Stop when one item is left.',
      ],
      when: [
        'Writes are expensive (flash memory, huge records): it does at most <code>n-1</code> swaps.',
        'A question says "repeatedly pick the min" or counts writes/swaps (at most n-1).',
        'Top-k for tiny k: run just k passes.',
      ],
      gotchas: [
        'Not <dfn title="Equal items keep their original order">stable</dfn>: the long swap can jump an item over its equal twin.',
        'No early exit: even sorted input costs n(n-1)/2 comparisons.',
        'Reset <code>min = i</code> at the start of every pass.',
        'Inner loop starts at <code>i+1</code>, not 0.',
      ],
    },
    story: [
      { title: 'The goal', html: `<p class="big">Sort by repeatedly picking the smallest.</p><div class="eg">64  25  12  22  11   →   11  12  22  25  64</div><p>Idea: the smallest number belongs first. So find it, put it there. Then do the same for what is left.</p>` },
      { title: 'Two zones', html: `<p>Split the list in two: a <b>sorted</b> zone on the left (final, never touched again) and an <b>unsorted</b> zone on the right.</p><div class="eg">[ 11 ] | 25  12  22  64
sorted | unsorted</div><p>Each round moves one number from the unsorted zone into the sorted zone.</p>` },
      { title: 'One round', html: `<p>Scan the unsorted zone for the smallest, then swap it with the first unsorted spot:</p><div class="eg">11 | 25 <b>12</b> 22 64    smallest = 12
swap 25 and 12
11 12 | 25 22 64</div><p>Scanning only reads. Only the final swap changes the list.</p>` },
      { title: 'The catch: equal twins', html: `<p>The swap can jump far. Take two 3s, call them 3a and 3b:</p><div class="eg">3a  3b  1
swap 3a with 1
1   3b  3a</div><p>3a used to be left of 3b, now it is right. We say selection sort is <dfn title="Stable means equal items keep their original order">not stable</dfn>.</p>` },
      { title: 'How fast?', html: `<p>Every round scans everything left, even if the list is already sorted. With <i>n</i> items that is about <b>n × n</b> comparisons (written n²).</p><div class="eg">10 items     ≈ 45 comparisons
1,000 items  ≈ 500,000 comparisons</div><p>But only <b>n-1 swaps</b> in total. That is its one selling point.</p>` },
      { title: 'Remember it', html: `<p class="big">“Find the minimum, swap it to the front, repeat.”</p><p>Press <b>Play</b>: the purple bar is the best-so-far, the blue bar is the one being checked.</p>` },
    ],

    lesson: [
      {
        h: 'The idea: grow a sorted prefix by selection',
        html: `<p>Imagine laying out playing cards face-up on a table and wanting them in ascending order. A very natural strategy: scan all the cards, find the <b>smallest</b>, put it in the first position. Then scan the remaining cards, find the smallest of <i>those</i>, put it second. Repeat. That is selection sort.</p>
        <p>The array is split into two zones. The <b>sorted prefix</b> <code>A[0..i-1]</code> holds the <code>i</code> smallest values in their <i>final</i> positions. The <b>unsorted suffix</b> <code>A[i..n-1]</code> holds everything else. Each pass:</p>
        <ol><li>Assume the minimum of the suffix is at index <code>i</code> (call it <code>min</code>).</li>
        <li>Scan <code>j = i+1 .. n-1</code>; whenever <code>A[j] &lt; A[min]</code>, remember <code>min = j</code>.</li>
        <li>Swap <code>A[i]</code> and <code>A[min]</code>. The prefix is now one element longer.</li></ol>
        <p>Compare with bubble sort: bubble sort also fixes one element per pass, but it makes up to <i>n</i> swaps per pass while shuffling neighbours. Selection sort only <i>looks</i> during the scan and performs <b>at most one swap per pass</b>.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Sort <code>[64, 25, 12, 22, 11]</code>. Brackets mark the sorted prefix.</p>
        <table><tr><th>Pass i</th><th>Scan finds min</th><th>Swap</th><th>Array afterwards</th></tr>
        <tr><td>0</td><td>11 at index 4</td><td>A[0] ↔ A[4]</td><td><code>[<b>11</b>] 25, 12, 22, 64</code></td></tr>
        <tr><td>1</td><td>12 at index 2</td><td>A[1] ↔ A[2]</td><td><code>[<b>11, 12</b>] 25, 22, 64</code></td></tr>
        <tr><td>2</td><td>22 at index 3</td><td>A[2] ↔ A[3]</td><td><code>[<b>11, 12, 22</b>] 25, 64</code></td></tr>
        <tr><td>3</td><td>25 at index 3 (already there)</td><td>none</td><td><code>[<b>11, 12, 22, 25</b>] 64</code></td></tr></table>
        <p>We only need <code>n-1</code> passes: when one element is left in the suffix it is automatically the largest, hence already in place. Notice pass 0: the 64 jumped from the front to index 4 in a single swap. That long-distance swap is the source of both its low write count and its instability (see below).</p>`,
      },
      {
        h: 'Why it is correct: the loop invariant',
        html: `<p><b>Invariant:</b> at the start of pass <code>i</code>, <code>A[0..i-1]</code> contains the <code>i</code> smallest elements of the original array, in sorted order.</p>
        <ul><li><b>Initialisation:</b> for <code>i = 0</code> the prefix is empty; trivially true.</li>
        <li><b>Maintenance:</b> the scan finds the smallest element of <code>A[i..n-1]</code>. Because every element of the prefix is <code>&le;</code> every element of the suffix (by the invariant), putting this minimum at index <code>i</code> keeps the prefix sorted and extends it with the next-smallest value.</li>
        <li><b>Termination:</b> after pass <code>n-2</code>, the prefix has <code>n-1</code> smallest elements in order, so the single remaining element is the maximum and the whole array is sorted.</li></ul>
        <p>This invariant is the mirror image of bubble sort's ("the last i elements are the largest"). Writing the invariant down before coding is the habit that prevents off-by-one bugs.</p>`,
      },
      {
        h: 'Cost: always quadratic, but cheap on writes',
        html: `<p>The inner scan runs <code>(n-1) + (n-2) + ... + 1 = n(n-1)/2</code> comparisons <b>no matter what the input looks like</b>. Selection sort has no early exit: it cannot know the suffix is already sorted without looking at all of it. So best, average and worst case are all <code>Θ(n²)</code> time.</p>
        <p>What it <i>does</i> have is a tiny number of writes: at most <code>n-1</code> swaps, i.e. <code>O(n)</code> writes versus <code>O(n²)</code> for bubble and (worst-case) insertion sort. If writing is expensive (flash memory with limited erase cycles, or moving huge records) that matters.</p>
        <div class="callout">Quick contrast, n = 1000 reversed input: bubble sort ≈ 500 000 swaps, selection sort ≤ 999 swaps. Both ≈ 500 000 comparisons.</div>`,
      },
      {
        h: 'Edge cases, bugs and the stability trap',
        html: `<ul><li><b>Empty / single element:</b> the outer loop does not run; fine.</li>
        <li><b>Duplicates:</b> use strict <code>&lt;</code> in the scan so ties keep the <i>earliest</i> candidate. With <code>&le;</code> it still sorts correctly but does more pointless updates.</li>
        <li><b>Skip self-swaps:</b> <code>if min != i</code> avoids a useless write (nice but optional).</li>
        <li><b>Common bug:</b> forgetting to reset <code>min = i</code> at the start of each pass, or starting the inner loop at <code>j = i</code> (harmless) versus <code>j = 0</code> (wrong).</li></ul>
        <div class="callout warn"><b>Selection sort is not stable.</b> Take <code>[3a, 3b, 1]</code> (two equal 3s). Pass 0 swaps <code>3a</code> with <code>1</code> giving <code>[1, 3b, 3a]</code>: the swap carried <code>3a</code> past <code>3b</code>. Switch to the second visualizer tab to watch this happen. A stable variant exists (shift instead of swap) but it is basically insertion sort.</div>`,
      },
      {
        h: 'Variants and when to use it',
        html: `<ul><li><b>Double selection / bidirectional:</b> find both min and max in each pass and place them at both ends; halves the number of passes (same Θ(n²) comparisons overall).</li>
        <li><b>Selection of the k smallest:</b> run only <code>k</code> passes. That gives top-k in <code>O(nk)</code>, which is great for tiny k (a heap does better for large k).</li>
        <li><b>Heap sort</b> is selection sort with a smarter data structure: a heap finds the max in <code>O(log n)</code> instead of <code>O(n)</code>, giving <code>O(n log n)</code>.</li></ul>
        <p><b>Interview recognition:</b> you are rarely asked to <i>use</i> selection sort, but you are asked to <i>reason</i> about it: "minimise the number of swaps", "sort with at most n swaps", or "find the k-th smallest by repeated selection" (then you learn quickselect). The phrase <i>minimum writes</i> should make you think of it. For real work, use the language's built-in sort (O(n log n)).</p>`,
      },
    ],
    takeaways: [
      'Each pass <b>selects</b> the minimum of the unsorted suffix and swaps it to the front: sorted prefix grows by one.',
      'Always <code>Θ(n²)</code> comparisons (no early exit), but at most <code>n-1</code> swaps: the write-minimising simple sort.',
      'In-place, <b>not stable</b>: the long-distance swap can jump an element over equal ones.',
      'Invariant: before pass <code>i</code>, <code>A[0..i-1]</code> holds the <code>i</code> smallest elements in final order.',
      'Replace the linear scan with a heap and you get heap sort (O(n log n)).',
    ],

    pseudocode: [
      'procedure selectionSort(A)',
      '  n ← length(A)',
      '  for i ← 0 to n-2',
      '    min ← i',
      '    for j ← i+1 to n-1',
      '      if A[j] < A[min] then',
      '        min ← j',
      '    if min ≠ i then',
      '      swap A[i], A[min]',
    ],

    code: {
      python: `
def selection_sort(a):
    n = len(a)
    for i in range(n - 1):          # last element is automatically in place
        m = i                       # index of the smallest value seen so far
        for j in range(i + 1, n):
            if a[j] < a[m]:         # strict <: keeps the earliest of equal values
                m = j
        if m != i:
            a[i], a[m] = a[m], a[i]  # at most one swap per pass
    return a

print(selection_sort([64, 25, 12, 22, 11]))  # [11, 12, 22, 25, 64]
assert selection_sort([]) == []
assert selection_sort([3, 3, 1, 2, 2]) == [1, 2, 2, 3, 3]
assert selection_sort([5, 4, 3, 2, 1]) == [1, 2, 3, 4, 5]
`,
      java: `
import java.util.Arrays;

public class SelectionSort {
    static void selectionSort(int[] a) {
        int n = a.length;
        for (int i = 0; i < n - 1; i++) {
            int min = i;                       // index of smallest value seen so far
            for (int j = i + 1; j < n; j++) {
                if (a[j] < a[min]) min = j;    // strict < keeps the earliest tie
            }
            if (min != i) {                    // at most one swap per pass
                int t = a[i]; a[i] = a[min]; a[min] = t;
            }
        }
    }

    public static void main(String[] args) {
        int[] a = {64, 25, 12, 22, 11};
        selectionSort(a);
        System.out.println(Arrays.toString(a));  // [11, 12, 22, 25, 64]
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
#include <utility>
using namespace std;

void selectionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; i++) {
        int mn = i;                            // index of smallest value seen so far
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[mn]) mn = j;          // strict < keeps the earliest tie
        }
        if (mn != i) swap(a[i], a[mn]);        // at most one swap per pass
    }
}

int main() {
    vector<int> a = {64, 25, 12, 22, 11};
    selectionSort(a);
    for (int x : a) cout << x << " ";          // 11 12 22 25 64
    cout << endl;
    return 0;
}
`,
    },

    complexity: [
      { label: 'Best', time: 'O(n²)', space: 'O(1)', note: 'still scans the whole suffix every pass, even if sorted' },
      { label: 'Average', time: 'O(n²)', space: 'O(1)' },
      { label: 'Worst', time: 'O(n²)', space: 'O(1)', note: 'n(n-1)/2 comparisons, but only n-1 swaps' },
    ],
    complexityNote: '<p>Comparisons: exactly <code>n(n-1)/2</code> for every input. Swaps: at most <code>n-1</code>. Stable: <b>no</b>. In-place: yes.</p>',

    viz: [
      {
        title: 'Selection Sort',
        legend: { pivot: 'smallest found so far', compare: 'item being checked, or spot to fill', swap: 'just swapped', done: 'in its final place' },
        inputs: [{ name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '64, 25, 12, 22, 11, 90, 7' }],
        presets: [
          { label: 'Sorted', values: { arr: '1, 2, 3, 4, 5, 6' } },
          { label: 'Reversed', values: { arr: '9, 8, 7, 6, 5, 4, 3' } },
          { label: 'Duplicates', values: { arr: '4, 2, 4, 1, 2, 3' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(6, 10), 1, 50).join(', ') }),
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 14) throw new Error('Use 1 to 14 numbers.');
          yield* selectionRun(arr.slice(), arr.map(String), false);
        },
      },
      {
        title: 'Stability demo',
        legend: { pivot: 'smallest found so far', compare: 'item being checked, or spot to fill', swap: 'just swapped', done: 'in its final place' },
        inputs: [{ name: 'arr', label: 'Array (duplicates get tags a, b, ...)', type: 'numbers', default: '3, 3, 1, 4' }],
        presets: [
          { label: 'Two 3s then 1', values: { arr: '3, 3, 1, 4' } },
          { label: 'Many ties', values: { arr: '2, 2, 2, 1, 1' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(5, 8), 1, 4).join(', ') }),
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 10) throw new Error('Use 1 to 10 numbers.');
          const seen = {};
          const lab = arr.map((v) => {
            seen[v] = (seen[v] || 0) + 1;
            return `${v}${String.fromCharCode(96 + seen[v])}`;
          });
          yield* selectionRun(arr.slice(), lab, true);
        },
      },
    ],

    quiz: [
      { q: 'After the first pass of selection sort on <code>[64, 25, 12, 22, 11]</code>, what is the array?', options: ['[25, 64, 12, 22, 11]', '[11, 25, 12, 22, 64]', '[11, 64, 25, 12, 22]', '[12, 25, 64, 22, 11]'], answer: 1, explain: 'The minimum 11 (index 4) is swapped with A[0]=64, a single swap: [11, 25, 12, 22, 64]. [11, 64, 25, 12, 22] would require shifting the other elements, which selection sort never does.' },
      { q: 'What is the maximum number of swaps selection sort performs on n elements?', options: ['n²', 'n log n', 'n(n−1)/2', 'n − 1'], answer: 3, explain: 'There is at most one swap per pass and only n−1 passes, so at most n−1 swaps. This is its selling point.' },
      { q: 'What is the time complexity of selection sort on an already sorted array?', options: ['O(n²)', 'O(n)', 'O(1)', 'O(n log n)'], answer: 0, explain: 'The inner loop must scan the whole unsorted suffix to be sure of the minimum, so it always does n(n−1)/2 comparisons. It has no early exit.' },
      { q: 'Why is the standard selection sort not stable?', options: ['It compares with ≤', 'It uses recursion', 'The long-distance swap can move an element past equal elements', 'It copies the array'], answer: 2, explain: 'On [3a, 3b, 1] the first swap moves 3a to the end, behind 3b, so equal keys change relative order.' },
      { q: 'How many comparisons does selection sort make on n = 6 elements?', options: ['10', '15', '21', '36'], answer: 1, explain: '5 + 4 + 3 + 2 + 1 = n(n−1)/2 = 15, regardless of the data.' },
      { q: 'When might selection sort be preferred over insertion sort?', options: ['When writes/moves are very expensive and reads are cheap', 'When the input is nearly sorted', 'When stability is required', 'When n is in the millions'], answer: 0, explain: 'Selection sort does at most n−1 swaps (O(n) writes). Insertion sort can do O(n²) shifts. For nearly sorted input insertion sort wins; stability and large n rule selection sort out.' },
      { q: 'Which loop invariant holds at the start of pass i (0-indexed)?', options: ['The last i elements are the largest, sorted', 'The array is sorted somewhere in the middle', 'Only A[i] is in its final place', 'A[0..i-1] holds the i smallest elements in sorted order'], answer: 3, explain: 'Each pass appends the minimum of the suffix to the prefix. The first option (last i elements largest) is the invariant of bubble sort, not selection sort.' },
    ],

    problems: [
      { title: 'Selection Sort (GfG)', url: 'https://www.geeksforgeeks.org/problems/selection-sort/1', difficulty: 'Easy', note: 'Implement exactly the algorithm above.' },
      { title: 'Sort Colors', url: 'https://leetcode.com/problems/sort-colors/', difficulty: 'Medium', note: 'Only 3 distinct values: counting or the Dutch national flag beats any comparison sort.' },
      { title: 'Kth Largest Element in an Array', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/', difficulty: 'Medium', note: 'Run k selection passes for O(nk); then improve with a heap or quickselect.' },
      { title: 'Minimum Swaps to Sort (GfG)', url: 'https://www.geeksforgeeks.org/problems/minimum-swaps/1', difficulty: 'Medium', note: 'Selection sort bounds swaps by n-1; the true minimum uses cycle counting on the sorted permutation.' },
      { title: 'Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/', difficulty: 'Medium', note: 'Selection sort will TLE at n = 50 000. Use merge sort.' },
    ],
  });

  // Shared generator for both selection-sort tabs. `val` are the numeric keys, `lab` the display labels.
  function* selectionRun(val, lab, tagged) {
    const n = val.length;
    const sorted = {};
    const view = (states, pointers) => [{
      kind: 'array', items: tagged ? lab : val, style: tagged ? undefined : 'bars',
      states: Object.assign({}, sorted, states), pointers,
    }];
    yield { line: 2, msg: `Start: ${n} items, none sorted yet.`, vars: { n }, views: view({}) };
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      yield { line: [3, 4], msg: `Round ${i + 1}: guess the smallest is ${lab[i]} (spot ${i}).`, vars: { n, i, min }, views: view({ [i]: 'pivot' }, { i, min }) };
      for (let j = i + 1; j < n; j++) {
        yield { line: 6, msg: `Is ${lab[j]} smaller than the best so far (${lab[min]})?`, vars: { n, i, j, min }, views: view({ [min]: 'pivot', [j]: 'compare' }, { i, j, min }) };
        if (val[j] < val[min]) {
          min = j;
          yield { line: 7, msg: `Yes, ${lab[j]} is smaller. New best is at spot ${j}.`, vars: { n, i, j, min }, views: view({ [min]: 'pivot' }, { i, j, min }) };
        }
      }
      if (min !== i) {
        yield { line: 8, msg: `Scan done. Smallest is ${lab[min]} at spot ${min}, so swap it to spot ${i}.`, vars: { n, i, min }, views: view({ [i]: 'compare', [min]: 'pivot' }, { i, min }) };
        [val[i], val[min]] = [val[min], val[i]];
        [lab[i], lab[min]] = [lab[min], lab[i]];
        sorted[i] = 'done';
        yield { line: 9, msg: `Swapped. ${lab[i]} is now in its final place.${tagged ? ' Watch the order of equal values!' : ''}`, vars: { n, i, min }, views: view({ [i]: 'swap', [min]: 'swap' }, { i, min }) };
      } else {
        sorted[i] = 'done';
        yield { line: 8, msg: `${lab[i]} is already the smallest, so no swap needed.`, vars: { n, i, min }, views: view({}, { i, min }) };
      }
    }
    util.mark(sorted, 0, n - 1, 'done');
    let note = '';
    if (tagged) {
      let stable = true;
      for (let k = 1; k < n; k++) if (val[k] === val[k - 1] && lab[k] < lab[k - 1]) stable = false;
      note = stable ? ' Equal values stayed in order this time (luck).' : ' Equal values changed order: selection sort is <b>not stable</b>.';
    }
    yield { line: 9, msg: `Sorted: [${lab.join(', ')}].${note}`, vars: { n }, views: view({}) };
  }

  DSA.topic({
    id: 'insertion-sort',
    title: 'Insertion Sort',
    level: 'beginner',
    minutes: 40,
    summary: 'Grow a sorted prefix by taking the next element and sliding it left into its correct position, like sorting a hand of cards.',
    tags: ['sorting', 'comparison sort', 'in-place', 'stable', 'adaptive', 'online'],
    prereqs: ['big-o', 'bubble-sort', 'selection-sort'],

    glance: {
      idea: 'Take the next item, slide it left past every bigger item, and drop it into the gap. The left part is always sorted. Time ≈ n + number of <b>out-of-order pairs</b>: O(n) if sorted, O(n²) if reversed.',
      analogy: 'sorting a hand of playing cards: pick up one card, slot it where it belongs among the cards you already hold.',
      steps: [
        'Treat <code>A[0]</code> as a sorted prefix of length 1. Start at <code>i = 1</code>.',
        'Lift out <code>key = A[i]</code>.',
        'While the item on the left is bigger than <code>key</code>, shift it one slot right.',
        'Drop <code>key</code> into the gap. Move to the next <code>i</code>.',
      ],
      when: [
        'Input is <i>almost sorted</i> (each item near its final spot): time is O(n + inversions).',
        'Items arrive as a stream and you must keep them sorted (<dfn title="Can sort items as they arrive">online</dfn>).',
        'Small chunks inside a bigger sort (Python and C++ built-in sorts use it for ~16-64 items).',
      ],
      gotchas: [
        'Test <code>j &gt;= 0</code> <b>before</b> reading <code>A[j]</code>.',
        'Shift only while <code>A[j] &gt; key</code>. Using <code>&gt;=</code> breaks stability.',
        'Save <code>key</code> first: the first shift overwrites <code>A[i]</code>.',
        'Reversed input is the worst case: n(n-1)/2 shifts.',
      ],
    },
    story: [
      { title: 'Like sorting cards', html: `<p class="big">You already know this one.</p><p>Holding sorted cards, you pick up a new card and slide it into the right spot. You do not re-sort the whole hand.</p><div class="eg">hand: 2 5 7     new card: 4
result: 2 4 5 7</div>` },
      { title: 'Sorted left, unsorted right', html: `<p>The left part of the list is always sorted. The right part is not looked at yet.</p><div class="eg">2 5 | 4 6 1 3
sorted | to do</div><p>One item alone is already sorted, so we start with the second item.</p>` },
      { title: 'Insert one item', html: `<p>Lift the next item (the <b>key</b>). Shift bigger items right to open a gap. Drop the key in.</p><div class="eg">2 5 | <b>4</b> 6 1 3     key = 4
5 &gt; 4, shift:  2 _ 5 6 1 3
2 &le; 4, stop
drop:        2 <b>4</b> 5 | 6 1 3</div>` },
      { title: 'Easy and hard inputs', html: `<p>The work equals how far each key must travel.</p><div class="eg">already sorted:  1 2 3 4  → 0 shifts
reversed:        4 3 2 1  → 6 shifts</div><p>So nearly sorted lists are very fast. Reversed lists are the worst case.</p>` },
      { title: 'How fast?', html: `<p>With <i>n</i> items: best case about <b>n</b> steps, worst and average about <b>n²</b>.</p><div class="eg">1,000 items reversed ≈ 500,000 shifts
1,000 items sorted   ≈ 1,000 looks</div><p>It is also <dfn title="Equal items keep their original order">stable</dfn> and needs no extra memory.</p>` },
      { title: 'Remember it', html: `<p class="big">“Pick up the next item, slide it left into place.”</p><p>Press <b>Play</b> and watch the key held aside while bigger bars shift right.</p>` },
    ],

    lesson: [
      {
        h: 'The idea: sorting a hand of cards',
        html: `<p>When you pick up playing cards one at a time and keep them sorted in your hand, you do not re-sort the whole hand. You take the new card, slide it leftwards past every larger card, and drop it in the gap. That is insertion sort.</p>
        <p>The array is split in two. The <b>sorted prefix</b> <code>A[0..i-1]</code> is in order (but, unlike selection sort, these are <i>not yet final</i>: later elements may still be inserted between them). The <b>unsorted suffix</b> <code>A[i..n-1]</code> is untouched. Each step:</p>
        <ol><li>Lift out <code>key = A[i]</code>. Think of it as held in your hand, leaving a hole at index <code>i</code>.</li>
        <li>Compare with the element to the left, <code>A[j]</code> where <code>j = i-1</code>. While <code>A[j] &gt; key</code>, shift <code>A[j]</code> one slot right (<code>A[j+1] = A[j]</code>), moving the hole left.</li>
        <li>When you hit the left edge or an element <code>&le; key</code>, drop the key into the hole: <code>A[j+1] = key</code>.</li></ol>
        <p>A one-element prefix is trivially sorted, so we start at <code>i = 1</code>.</p>`,
      },
      {
        h: 'Worked example',
        html: `<p>Sort <code>[5, 2, 4, 6, 1, 3]</code>. The bar <code>|</code> separates the sorted prefix from the rest.</p>
        <table><tr><th>i</th><th>key</th><th>What happens</th><th>Array afterwards</th></tr>
        <tr><td>1</td><td>2</td><td>5 &gt; 2: shift 5 right; hit the edge; drop 2 at index 0</td><td><code>2, 5 | 4, 6, 1, 3</code></td></tr>
        <tr><td>2</td><td>4</td><td>5 &gt; 4: shift 5; 2 ≤ 4: stop; drop 4 at index 1</td><td><code>2, 4, 5 | 6, 1, 3</code></td></tr>
        <tr><td>3</td><td>6</td><td>5 ≤ 6: nothing to shift; 6 stays</td><td><code>2, 4, 5, 6 | 1, 3</code></td></tr>
        <tr><td>4</td><td>1</td><td>shift 6, 5, 4, 2 (4 shifts); edge; drop at index 0</td><td><code>1, 2, 4, 5, 6 | 3</code></td></tr>
        <tr><td>5</td><td>3</td><td>shift 6, 5, 4 (3 shifts); 2 ≤ 3: stop; drop at index 2</td><td><code>1, 2, 3, 4, 5, 6</code></td></tr></table>
        <p>Total shifts = 1 + 1 + 0 + 4 + 3 = 9, which equals the number of <b>inversions</b> in the input (pairs out of order): (5,2) (5,4) (5,1) (5,3) (2,1) (4,1) (4,3) (6,1) (6,3).</p>`,
      },
      {
        h: 'Why it is correct',
        html: `<p><b>Invariant:</b> at the start of iteration <code>i</code>, <code>A[0..i-1]</code> contains the <i>original</i> first <code>i</code> elements, rearranged into sorted order.</p>
        <ul><li><b>Initialisation:</b> <code>i = 1</code>, one element, sorted.</li>
        <li><b>Maintenance:</b> the inner loop shifts every element greater than <code>key</code> one step right, so the prefix stays sorted and has exactly one hole at the correct spot for <code>key</code>; writing it there yields a sorted prefix of length <code>i+1</code>.</li>
        <li><b>Termination:</b> after <code>i = n-1</code> the prefix is the whole array.</li></ul>
        <p><b>Stability:</b> we shift only while <code>A[j] &gt; key</code> (strictly). An equal element stops the shift, so the key lands <i>behind</i> equals that were already there, preserving original order. Using <code>&ge;</code> by mistake would silently make the sort unstable.</p>
        <p>Short-circuit order matters: test <code>j &ge; 0</code> <b>before</b> reading <code>A[j]</code>, otherwise you read index <code>-1</code> (a bug in C++/Java; silent wrap-around in Python).</p>`,
      },
      {
        h: 'Cost: adaptive and fast on nearly sorted data',
        html: `<p>The work done by the inner loop for each key is exactly "how many larger elements are before it". Summing over all keys gives the total number of inversions <code>I</code>, so the running time is <code>Θ(n + I)</code>.</p>
        <ul><li><b>Sorted input:</b> <code>I = 0</code>; each key needs one comparison, so <code>Θ(n)</code>.</li>
        <li><b>Reverse-sorted input:</b> <code>I = n(n-1)/2</code>, so <code>Θ(n²)</code>: the worst case.</li>
        <li><b>Random input:</b> on average half of all pairs are inverted: <code>~n²/4</code> shifts, still <code>Θ(n²)</code>.</li>
        <li><b>"Nearly sorted"</b> (each element at most <code>k</code> places from home): <code>O(nk)</code>. This is why insertion sort beats bubble and selection sort in practice.</li></ul>
        <div class="callout">Insertion sort is <b>online</b>: it can sort a stream as items arrive, always keeping the prefix sorted. It is also in-place and stable, a rare combination among simple sorts.</div>`,
      },
      {
        h: 'Variants',
        html: `<ul><li><b>Binary insertion sort:</b> find the insertion point with binary search (<code>O(log i)</code> comparisons), then shift. Comparisons fall to <code>O(n log n)</code>, but shifting is still <code>O(n²)</code> in the worst case. Useful when comparisons are expensive (e.g. comparing big strings).</li>
        <li><b>Shell sort:</b> run insertion sort on elements <code>h</code> apart for a shrinking gap sequence; later passes see an almost sorted array. Sub-quadratic in practice.</li>
        <li><b>Linked-list insertion sort:</b> no shifting; find the spot by scanning and relink. Still <code>O(n²)</code> comparisons.</li>
        <li><b>Hybrid sorts:</b> Timsort (Python, Java objects) and introsort (C++ <code>std::sort</code>) switch to insertion sort for small chunks (about 16-64 elements) because its constant factors are tiny and it is cache-friendly.</li></ul>`,
      },
      {
        h: 'Interview recognition and pitfalls',
        html: `<ul><li><b>Signals:</b> "array is almost sorted", "stream of numbers, keep them sorted", "insert into a sorted list", "k-sorted array". Merging sorted arrays "in place" often reduces to one insertion step.</li>
        <li><b>Inversion link:</b> counting inversions is the same quantity as shifts. If an interview asks for the count in <code>O(n log n)</code>, you switch to merge sort.</li>
        <li><b>Pitfall: shifting vs swapping.</b> You can implement the inner loop as repeated swaps (<code>swap(A[j], A[j+1])</code>); it works but does about three times as many writes. The "hole" version above does one write per shift.</li>
        <li><b>Pitfall:</b> modifying <code>key</code> source: store <code>key</code> in a variable first, because <code>A[i]</code> is overwritten by the first shift.</li></ul>
        <p>Default to insertion sort only for small or nearly sorted inputs; for general inputs go to <code>O(n log n)</code> sorts.</p>`,
      },
    ],
    takeaways: [
      'Take the next element (<code>key</code>), shift larger prefix elements right, drop the key into the gap.',
      'Time is <code>Θ(n + inversions)</code>: <b>O(n)</b> on sorted data, <b>O(n²)</b> on reversed or random data.',
      'In-place, stable (shift only while <code>A[j] &gt; key</code>), adaptive and online.',
      'The prefix is sorted but not final until the end: unlike selection sort.',
      'Used as the small-chunk base case of Timsort and introsort.',
    ],

    pseudocode: [
      'procedure insertionSort(A)',
      '  for i ← 1 to n-1',
      '    key ← A[i]',
      '    j ← i - 1',
      '    while j ≥ 0 and A[j] > key',
      '      A[j+1] ← A[j]          // shift right',
      '      j ← j - 1',
      '    A[j+1] ← key             // drop into the gap',
    ],

    code: {
      python: `
def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]                   # hold the element aside
        j = i - 1
        while j >= 0 and a[j] > key:  # strict >: equal keys stay in order (stable)
            a[j + 1] = a[j]          # shift larger element one slot right
            j -= 1
        a[j + 1] = key               # drop the key into the gap
    return a

print(insertion_sort([5, 2, 4, 6, 1, 3]))  # [1, 2, 3, 4, 5, 6]
assert insertion_sort([]) == []
assert insertion_sort([1]) == [1]
assert insertion_sort([3, 1, 3, 2, 1]) == [1, 1, 2, 3, 3]
assert insertion_sort([9, 8, 7, 6]) == [6, 7, 8, 9]
`,
      java: `
import java.util.Arrays;

public class InsertionSort {
    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int key = a[i];                      // hold the element aside
            int j = i - 1;
            while (j >= 0 && a[j] > key) {       // check bounds first; strict > keeps it stable
                a[j + 1] = a[j];                 // shift right
                j--;
            }
            a[j + 1] = key;                      // drop into the gap
        }
    }

    public static void main(String[] args) {
        int[] a = {5, 2, 4, 6, 1, 3};
        insertionSort(a);
        System.out.println(Arrays.toString(a));  // [1, 2, 3, 4, 5, 6]
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
using namespace std;

void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int key = a[i];                          // hold the element aside
        int j = i - 1;
        while (j >= 0 && a[j] > key) {           // check bounds first; strict > keeps it stable
            a[j + 1] = a[j];                     // shift right
            j--;
        }
        a[j + 1] = key;                          // drop into the gap
    }
}

int main() {
    vector<int> a = {5, 2, 4, 6, 1, 3};
    insertionSort(a);
    for (int x : a) cout << x << " ";            // 1 2 3 4 5 6
    cout << endl;
    return 0;
}
`,
    },

    complexity: [
      { label: 'Best', time: 'O(n)', space: 'O(1)', note: 'sorted input: one comparison per element, zero shifts' },
      { label: 'Average', time: 'O(n²)', space: 'O(1)', note: '~n²/4 shifts' },
      { label: 'Worst', time: 'O(n²)', space: 'O(1)', note: 'reverse sorted: n(n-1)/2 shifts' },
    ],
    complexityNote: '<p>Time is <code>Θ(n + I)</code> where <code>I</code> is the number of inversions. Stable: yes. In-place: yes. Online: yes.</p>',

    viz: [
      {
        title: 'Insertion Sort',
        legend: { visited: 'sorted part so far', current: 'the key, or the gap it fills', compare: 'neighbour being checked', swap: 'just shifted right', found: 'key dropped here', done: 'stopper, or final sorted result' },
        inputs: [{ name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '5, 2, 4, 6, 1, 3' }],
        presets: [
          { label: 'Nearly sorted', values: { arr: '1, 2, 4, 3, 5, 6, 8, 7' } },
          { label: 'Sorted (best)', values: { arr: '1, 2, 3, 4, 5, 6, 7' } },
          { label: 'Reversed (worst)', values: { arr: '8, 7, 6, 5, 4, 3, 2' } },
          { label: 'Duplicates', values: { arr: '3, 1, 3, 2, 1, 2' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(6, 10), 1, 50).join(', ') }),
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 12) throw new Error('Use 1 to 12 numbers.');
          const a = arr.slice();
          const n = a.length;
          let shifts = 0;
          const view = (states, pointers, key) => {
            const v = [{ kind: 'array', items: a, style: 'bars', states, pointers }];
            if (key !== undefined) v.push({ kind: 'array', items: [key], label: 'key (held in hand)', states: { 0: 'current' }, showIndex: false });
            return v;
          };
          const prefix = (upto) => { const s = {}; util.mark(s, 0, upto, 'visited'); return s; };
          yield { line: 2, msg: `Start: ${a[0]} alone counts as sorted.`, vars: { n }, views: view(prefix(0), {}) };
          for (let i = 1; i < n; i++) {
            const key = a[i];
            let j = i - 1;
            yield { line: [3, 4], msg: `Pick up ${key}. Everything to its left is sorted. Where does it fit?`, vars: { i, key, j, shifts }, views: view(Object.assign(prefix(i - 1), { [i]: 'current' }), { i, j }, key) };
            while (true) {
              if (j < 0) {
                yield { line: 5, msg: `Hit the left edge, so ${key} is the smallest so far.`, vars: { i, key, j, shifts }, views: view(Object.assign(prefix(i), { 0: 'current' }), { i }, key) };
                break;
              }
              yield { line: 5, msg: `Is ${a[j]} bigger than ${key}?`, vars: { i, key, j, shifts }, views: view(Object.assign(prefix(i), { [j]: 'compare' }), { i, j }, key) };
              if (a[j] > key) {
                a[j + 1] = a[j];
                shifts++;
                yield { line: [6, 7], msg: `${a[j]} &gt; ${key}, so shift ${a[j]} one step right.`, vars: { i, key, j, shifts }, views: view(Object.assign(prefix(i), { [j + 1]: 'swap', [j]: 'current' }), { i, j }, key) };
                j--;
              } else {
                yield { line: 5, msg: `${a[j]} ≤ ${key}, so stop. ${key} goes right after it.`, vars: { i, key, j, shifts }, views: view(Object.assign(prefix(i), { [j]: 'done' }), { i, j }, key) };
                break;
              }
            }
            a[j + 1] = key;
            yield { line: 8, msg: `Drop ${key} into the gap. The left part is sorted again.`, vars: { i, key, j, shifts }, views: view(Object.assign(prefix(i), { [j + 1]: 'found' }), { i, j: j + 1 }) };
          }
          const done = {};
          util.mark(done, 0, n - 1, 'done');
          yield { line: 8, msg: `Sorted: [${a.join(', ')}]. Total shifts: ${shifts} (one per out-of-order pair).`, vars: { n, shifts }, views: view(done, {}) };
        },
      },
      {
        title: 'Shifts vs input size',
        legend: {},
        inputs: [{ name: 'n', label: 'Max n', type: 'number', default: '30' }],
        random: () => ({ n: String(util.randInt(10, 60)) }),
        run: function* ({ n }) {
          if (!(n >= 2 && n <= 200)) throw new Error('Use n between 2 and 200.');
          const step = Math.max(1, Math.floor(n / 25));
          const best = [], avg = [], worst = [];
          for (let m = 1; m <= n; m += step) {
            best.push([m, m - 1]);
            avg.push([m, (m * (m - 1)) / 4]);
            worst.push([m, (m * (m - 1)) / 2]);
            yield {
              line: 2,
              msg: `n = ${m}: sorted input about ${m - 1} steps (no shifts), random about ${Math.round((m * (m - 1)) / 4)} shifts, reversed ${(m * (m - 1)) / 2} shifts.`,
              vars: { n: m },
              views: [{ kind: 'plot', series: [{ name: 'sorted (best)', points: best }, { name: 'random (avg)', points: avg }, { name: 'reversed (worst)', points: worst }], xLabel: 'n', yLabel: 'operations', yMax: (n * (n - 1)) / 2, marker: { x: m }, label: 'Growth of insertion sort work' }],
            };
          }
        },
      },
    ],

    quiz: [
      { q: 'After inserting the third element (i = 2) when sorting <code>[5, 2, 4, 6, 1, 3]</code>, what is the array?', options: ['[2, 5, 4, 6, 1, 3]', '[2, 4, 5, 6, 1, 3]', '[1, 2, 4, 5, 6, 3]', '[2, 4, 5, 1, 3, 6]'], answer: 1, explain: 'i=1 gives [2,5,4,6,1,3]; i=2: key=4 shifts 5 right and lands after 2, giving [2,4,5,6,1,3]. The rest of the array is untouched.' },
      { q: 'What is the best-case time complexity of insertion sort?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 2, explain: 'On sorted input the while loop fails immediately for every key: n−1 comparisons, no shifts.' },
      { q: 'The total number of shifts insertion sort performs equals…', options: ['n', 'n − 1', 'n log n', 'the number of inversions in the input'], answer: 3, explain: 'Each shift moves one larger element past the key, fixing exactly one inverted pair. Hence time Θ(n + inversions).' },
      { q: 'Which input is the worst case for insertion sort?', options: ['Already sorted', 'Reverse sorted', 'All elements equal', 'Random input is always worse than any other'], answer: 1, explain: 'Reversed input has the maximum n(n−1)/2 inversions, so every key shifts all the way to the front.' },
      { q: 'What makes the usual implementation stable?', options: ['It shifts only while A[j] > key (strict), so equal keys never pass each other', 'It is in-place', 'It runs in O(n) best case', 'It is not stable'], answer: 0, explain: 'An equal element stops the shift, so the key is placed after equals already in the prefix. Using ≥ would break stability.' },
      { q: 'Why do production sorts (Timsort, introsort) use insertion sort on small chunks?', options: ['It is asymptotically O(n log n)', 'It needs no comparisons', 'It has tiny constant factors and is very fast on small or nearly sorted data', 'It is the only stable sort'], answer: 2, explain: 'For ~16-64 elements the low overhead and cache-friendly access beat the recursion cost of O(n log n) sorts.' },
      { q: 'What does binary insertion sort improve?', options: ['Comparisons drop to O(n log n), but shifting still makes the worst case O(n²)', 'The whole algorithm becomes O(n log n)', 'It removes all shifting', 'It always becomes unstable'], answer: 0, explain: 'Binary search finds the position with O(log i) comparisons, but the elements must still be shifted physically in an array.' },
    ],

    problems: [
      { title: 'Insertion Sort (GfG)', url: 'https://www.geeksforgeeks.org/problems/insertion-sort/1', difficulty: 'Easy', note: 'Straight implementation of the hole-shifting version.' },
      { title: 'Insertion Sort List', url: 'https://leetcode.com/problems/insertion-sort-list/', difficulty: 'Medium', note: 'Same idea on a linked list: relink instead of shift, use a dummy head.' },
      { title: 'Sort Colors', url: 'https://leetcode.com/problems/sort-colors/', difficulty: 'Medium', note: 'Insertion sort works but the one-pass three-pointer solution is O(n).' },
      { title: 'Merge Sorted Array', url: 'https://leetcode.com/problems/merge-sorted-array/', difficulty: 'Easy', note: 'Merge from the back to avoid shifting; the inverse of insertion.' },
      { title: 'Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/', difficulty: 'Medium', note: 'Insertion sort TLEs at 50 000 elements; use it only as a small-chunk base case.' },
      { title: 'Count Inversions (GfG)', url: 'https://www.geeksforgeeks.org/problems/inversion-of-array-1587115620/1', difficulty: 'Medium', note: 'Insertion sort shifts = inversions; do it in O(n log n) with merge sort.' },
    ],
  });

  DSA.topic({
    id: 'merge-sort',
    title: 'Merge Sort',
    level: 'intermediate',
    minutes: 55,
    summary: 'Divide the array in half, sort each half recursively, then merge the two sorted halves in linear time: guaranteed O(n log n), stable.',
    tags: ['sorting', 'divide and conquer', 'recursion', 'stable', 'O(n log n)', 'merge'],
    prereqs: ['big-o', 'recursion', 'insertion-sort'],

    glance: {
      idea: 'Split the list in half, sort each half the same way, then <b>merge</b> the two sorted halves by repeatedly taking the smaller front item. Always O(n log n) time, O(n) extra memory.',
      analogy: 'two sorted piles of exam papers: keep taking whichever top paper has the lower score and you build one sorted pile.',
      steps: [
        'If the range has 0 or 1 item, it is sorted. Return.',
        'Find <code>mid</code> and split into left and right halves.',
        'Sort the left half, then the right half (call the same procedure on each: recursion).',
        'Merge: compare the fronts of both halves, copy the smaller to the output, advance that side.',
        'When one side runs out, copy the rest of the other.',
      ],
      when: [
        'You need a guaranteed O(n log n) worst case or a <dfn title="Equal items keep their original order">stable</dfn> sort.',
        'Sorting a linked list, or data too big for memory (sort chunks on disk, then merge them).',
        'Count pairs i &lt; j with some relation: piggyback on the merge step (inversions, reverse pairs).',
      ],
      gotchas: [
        'Take from the left on ties (<code>L[i] &lt;= R[j]</code>) to stay stable.',
        'Use <code>mid = lo + (hi-lo)/2</code> to avoid overflow.',
        'Do not forget to copy the leftover items after the main loop.',
        'Uses O(n) extra memory: not in-place.',
      ],
    },
    story: [
      { title: 'Big problem, small problems', html: `<p class="big">Sorting 2 items is easy. So keep halving.</p><div class="eg">[38 27 43 3]
[38 27]   [43 3]
[38] [27] [43] [3]</div><p>A list of one item is already sorted. That is where the splitting stops.</p>` },
      { title: 'Merging two sorted lists', html: `<p>Put a finger on the front of each list. Take the smaller, move that finger.</p><div class="eg">L = 27 38      R = 3 43
3 &lt; 27 → take 3
27 &lt; 43 → take 27
38 &lt; 43 → take 38
L empty → copy 43
out: 3 27 38 43</div>` },
      { title: 'Put it together', html: `<p>Split down to single items, then merge back up. Each merge makes a bigger sorted list.</p><div class="eg">[38] [27]  → [27 38]
[43] [3]   → [3 43]
[27 38] [3 43] → [3 27 38 43]</div>` },
      { title: 'Why n log n', html: `<p>Count the halvings. With <i>n</i> items, the number of levels is called <b>log n</b>. At each level, merging touches every item once.</p><div class="eg">8 items: 8 → 4 → 2 → 1 = 3 levels
1,000 items: ~10 levels × 1,000 = ~10,000 steps
(bubble sort: ~500,000)</div>` },
      { title: 'The price and the trick', html: `<p>Merging needs a scratch copy, so it uses <b>extra memory</b> (about n).</p><p>Trick for equal values: when the two fronts are equal, take the <b>left</b> one. Equal items then keep their order, so it is <dfn title="Equal items keep their original order">stable</dfn>.</p>` },
      { title: 'Remember it', html: `<p class="big">“Split in half, sort both halves, merge.”</p><p>Press <b>Play</b>: the tree grows as it splits, then fills in as halves merge.</p>` },
    ],

    lesson: [
      {
        h: 'The idea: divide, conquer, combine',
        html: `<p>The quadratic sorts all fight the same enemy: they move values only a short distance per operation. Merge sort attacks the problem differently, using <b>divide and conquer</b>:</p>
        <ol><li><b>Divide:</b> split the array into a left half and a right half at the midpoint.</li>
        <li><b>Conquer:</b> sort each half recursively. An array with 0 or 1 element is already sorted: this is the base case.</li>
        <li><b>Combine:</b> <i>merge</i> the two sorted halves into one sorted array.</li></ol>
        <p>All the real work happens in the combine step. Merging two <b>already sorted</b> lists is easy and fast: keep one finger at the front of each list; the smaller of the two front values is the next output value; advance that finger. Each element is touched once, so merging <code>a + b</code> elements costs <code>O(a + b)</code>.</p>
        <p>Intuition for the speed: halving the array <code>log₂ n</code> times reaches single elements, and at <i>every level</i> of the recursion the merges together touch each of the <code>n</code> elements once. That is <code>n</code> work per level times <code>log n</code> levels, so <code>O(n log n)</code>.</p>`,
      },
      {
        h: 'Worked example: the merge step',
        html: `<p>Merge the sorted halves <code>L = [27, 38]</code> and <code>R = [3, 43]</code> into the output <code>A[lo..hi]</code>:</p>
        <table><tr><th>Step</th><th>Front of L</th><th>Front of R</th><th>Smaller</th><th>Output so far</th></tr>
        <tr><td>1</td><td>27</td><td>3</td><td>3 (from R)</td><td><code>[3]</code></td></tr>
        <tr><td>2</td><td>27</td><td>43</td><td>27 (from L)</td><td><code>[3, 27]</code></td></tr>
        <tr><td>3</td><td>38</td><td>43</td><td>38 (from L)</td><td><code>[3, 27, 38]</code></td></tr>
        <tr><td>4</td><td>(L empty)</td><td>43</td><td>copy leftover of R</td><td><code>[3, 27, 38, 43]</code></td></tr></table>
        <p>And the full recursion for <code>[38, 27, 43, 3]</code>:</p>
        <pre>            [38, 27, 43, 3]
           /                 \\
      [38, 27]             [43, 3]
       /     \\              /    \\
     [38]   [27]         [43]    [3]       ← base cases
       \\     /              \\     /
      [27, 38]             [3, 43]         ← merge
           \\                 /
         [3, 27, 38, 43]                   ← merge</pre>
        <p>A call on <code>n</code> elements spawns calls on the halves; in total there are <code>2n - 1</code> calls (n leaves, n-1 internal merges). The visualizer shows this recursion tree and the call stack side by side with the merge in progress.</p>`,
      },
      {
        h: 'Why it is correct',
        html: `<p>Prove it by induction on the size of the subarray.</p>
        <ul><li><b>Base case:</b> size 0 or 1 is sorted.</li>
        <li><b>Inductive step:</b> assume both recursive calls leave their halves sorted. We need <code>merge</code> to output a sorted array containing exactly the same elements.</li>
        <li><b>Merge invariant:</b> before each step, the output <code>A[lo..k-1]</code> contains the <code>k - lo</code> smallest elements of <code>L ∪ R</code> in sorted order. The smallest remaining element must be at the front of <code>L</code> or the front of <code>R</code> (each list is sorted), so taking the smaller front keeps the invariant. When one list runs out, everything left in the other is &ge; everything already output and is already sorted, so we copy it directly.</li></ul>
        <p><b>Stability:</b> in <code>merge</code> use <code>L[i] &le; R[j]</code> (take from the <i>left</i> on ties). Equal elements from the left half originally came before equal elements from the right half, so they stay before. Writing <code>&lt;</code> instead would still sort but break stability. This single character is a classic interview probe.</p>`,
      },
      {
        h: 'Complexity and the memory cost',
        html: `<p><b>Time.</b> Recurrence <code>T(n) = 2T(n/2) + Θ(n)</code>. Recursion tree: depth <code>⌈log₂ n⌉</code>, each level does <code>Θ(n)</code> merge work, so <code>Θ(n log n)</code> in the <i>best, average and worst</i> case. Merge sort does not care about the input order (unlike quicksort, which can degrade to O(n²)).</p>
        <p><b>Space.</b> Merging needs a temporary buffer: the copies <code>L</code> and <code>R</code> (or one buffer of size <code>n</code> reused everywhere). So <code>O(n)</code> auxiliary space plus <code>O(log n)</code> recursion stack. This is the price you pay versus in-place sorts like heap sort and quicksort.</p>
        <p><b>Comparisons.</b> Merging sizes <code>a</code> and <code>b</code> needs at most <code>a + b - 1</code> comparisons. Merge sort uses about <code>n log₂ n - n</code> comparisons, close to the information-theoretic lower bound of <code>log₂(n!)</code>, which is why it is a favourite when comparisons are expensive.</p>
        <div class="callout">No comparison-based sort can beat <code>Ω(n log n)</code> in the worst case. Merge sort and heap sort are asymptotically optimal; merge sort is also stable.</div>`,
      },
      {
        h: 'Edge cases and common bugs',
        html: `<ul><li><b>Midpoint overflow:</b> in Java/C++ use <code>mid = lo + (hi - lo) / 2</code>; <code>(lo + hi) / 2</code> can overflow for huge arrays.</li>
        <li><b>Off-by-one on halves:</b> with inclusive bounds the halves are <code>[lo..mid]</code> and <code>[mid+1..hi]</code>. If you use half-open ranges <code>[lo, hi)</code> they are <code>[lo, mid)</code> and <code>[mid, hi)</code>. Pick one convention and never mix.</li>
        <li><b>Forgetting leftovers:</b> after the main loop one list may still have elements; copy them or the output is missing values.</li>
        <li><b>Allocating in every call:</b> allocating a fresh array per merge works but creates garbage; allocate one buffer once and reuse it in production code.</li>
        <li><b>Empty and single-element arrays:</b> must return immediately via the base case. Duplicates and all-equal arrays work and remain stable.</li></ul>`,
      },
      {
        h: 'Variants and applications',
        html: `<ul><li><b>Bottom-up (iterative) merge sort:</b> merge runs of width 1, then 2, 4, 8, ... No recursion; the same <code>O(n log n)</code>.</li>
        <li><b>Linked lists:</b> merge sort is the best sort for linked lists. Merging needs only sequential access and can be done by relinking nodes with <code>O(1)</code> extra space, and finding the middle uses slow/fast pointers.</li>
        <li><b>External sorting:</b> data too large for RAM is sorted in chunks that are written to disk, then k-way merged. This is what databases do.</li>
        <li><b>Counting inversions:</b> while merging, whenever you take from <code>R</code> while <code>L</code> still has <code>len(L) - i</code> unmerged elements, all of those form inversions with that element. Add <code>len(L) - i</code> to a counter: an <code>O(n log n)</code> inversion count.</li>
        <li><b>Related problems:</b> merge two sorted arrays/lists, merge k sorted lists, count smaller numbers to the right, reverse pairs, and sort a list: all use the merge step.</li>
        <li><b>Real-world:</b> Python's <code>sorted</code> and Java's object sort use Timsort, a merge sort hybrid with insertion sort for tiny runs.</li></ul>
        <p><b>Interview recognition:</b> "sort a linked list in O(n log n) and O(1) space", "stable sort required", "count pairs (i &lt; j) with some relation between A[i] and A[j]", or "worst-case guarantee needed". Any problem asking for pair counts across a split point is a hint to piggyback on merge sort's combine step.</p>`,
      },
    ],
    takeaways: [
      '<b>Split, recurse, merge.</b> All the work is in merging two sorted lists in <code>O(a + b)</code> with two fingers.',
      '<code>T(n) = 2T(n/2) + Θ(n)</code> gives <b>Θ(n log n)</b> in every case: no bad inputs.',
      '<b>Stable</b> if ties are taken from the left half (<code>L[i] &le; R[j]</code>). Needs <code>O(n)</code> extra space.',
      'Best choice for linked lists and external (disk) sorting; the merge step also counts inversions.',
      'Always: write the base case first, use <code>lo + (hi-lo)/2</code>, and copy leftover elements.',
    ],

    pseudocode: [
      'procedure mergeSort(A, lo, hi)',
      '  if lo ≥ hi then return            // 0 or 1 element',
      '  mid ← lo + (hi - lo) / 2',
      '  mergeSort(A, lo, mid)',
      '  mergeSort(A, mid+1, hi)',
      '  merge(A, lo, mid, hi)',
      'procedure merge(A, lo, mid, hi)',
      '  L ← copy of A[lo..mid];  R ← copy of A[mid+1..hi]',
      '  i ← 0;  j ← 0;  k ← lo',
      '  while i < |L| and j < |R|',
      '    if L[i] ≤ R[j] then A[k] ← L[i]; i ← i+1',
      '    else A[k] ← R[j]; j ← j+1',
      '    k ← k+1',
      '  copy the rest of L, then the rest of R, into A[k..hi]',
    ],

    code: {
      python: `
def merge_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:                       # 0 or 1 element: already sorted
        return a
    mid = lo + (hi - lo) // 2
    merge_sort(a, lo, mid)
    merge_sort(a, mid + 1, hi)
    # merge the two sorted halves
    L = a[lo:mid + 1]
    R = a[mid + 1:hi + 1]
    i = j = 0
    k = lo
    while i < len(L) and j < len(R):
        if L[i] <= R[j]:               # <= takes from the left on ties -> stable
            a[k] = L[i]; i += 1
        else:
            a[k] = R[j]; j += 1
        k += 1
    while i < len(L):                  # leftovers (only one of these loops runs)
        a[k] = L[i]; i += 1; k += 1
    while j < len(R):
        a[k] = R[j]; j += 1; k += 1
    return a

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))  # [3, 9, 10, 27, 38, 43, 82]
assert merge_sort([]) == []
assert merge_sort([1]) == [1]
assert merge_sort([5, 1, 4, 2, 4, 1]) == [1, 1, 2, 4, 4, 5]
assert merge_sort([9, 8, 7, 6, 5]) == [5, 6, 7, 8, 9]
import random
data = [random.randint(0, 50) for _ in range(200)]
assert merge_sort(data[:]) == sorted(data)
`,
      java: `
import java.util.Arrays;

public class MergeSort {
    static void mergeSort(int[] a, int lo, int hi) {
        if (lo >= hi) return;                    // 0 or 1 element
        int mid = lo + (hi - lo) / 2;            // avoids int overflow
        mergeSort(a, lo, mid);
        mergeSort(a, mid + 1, hi);
        merge(a, lo, mid, hi);
    }

    static void merge(int[] a, int lo, int mid, int hi) {
        int[] L = Arrays.copyOfRange(a, lo, mid + 1);
        int[] R = Arrays.copyOfRange(a, mid + 1, hi + 1);
        int i = 0, j = 0, k = lo;
        while (i < L.length && j < R.length) {
            if (L[i] <= R[j]) a[k++] = L[i++];   // <= keeps it stable
            else              a[k++] = R[j++];
        }
        while (i < L.length) a[k++] = L[i++];    // leftovers of L
        while (j < R.length) a[k++] = R[j++];    // leftovers of R
    }

    public static void main(String[] args) {
        int[] a = {38, 27, 43, 3, 9, 82, 10};
        mergeSort(a, 0, a.length - 1);
        System.out.println(Arrays.toString(a));  // [3, 9, 10, 27, 38, 43, 82]
    }
}
`,
      cpp: `
#include <iostream>
#include <vector>
using namespace std;

void mergeRange(vector<int>& a, int lo, int mid, int hi) {
    vector<int> L(a.begin() + lo, a.begin() + mid + 1);
    vector<int> R(a.begin() + mid + 1, a.begin() + hi + 1);
    size_t i = 0, j = 0;
    int k = lo;
    while (i < L.size() && j < R.size()) {
        if (L[i] <= R[j]) a[k++] = L[i++];       // <= keeps it stable
        else              a[k++] = R[j++];
    }
    while (i < L.size()) a[k++] = L[i++];        // leftovers of L
    while (j < R.size()) a[k++] = R[j++];        // leftovers of R
}

void mergeSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;                        // 0 or 1 element
    int mid = lo + (hi - lo) / 2;                // avoids int overflow
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    mergeRange(a, lo, mid, hi);
}

int main() {
    vector<int> a = {38, 27, 43, 3, 9, 82, 10};
    mergeSort(a, 0, (int)a.size() - 1);
    for (int x : a) cout << x << " ";            // 3 9 10 27 38 43 82
    cout << endl;
    return 0;
}
`,
    },

    complexity: [
      { label: 'Best', time: 'O(n log n)', space: 'O(n)', note: 'still splits and merges everything (a presorted check can make it O(n))' },
      { label: 'Average', time: 'O(n log n)', space: 'O(n)' },
      { label: 'Worst', time: 'O(n log n)', space: 'O(n)', note: 'no bad inputs, unlike quicksort' },
    ],
    complexityNote: '<p>Recurrence <code>T(n) = 2T(n/2) + Θ(n)</code>. Recursion depth <code>⌈log₂ n⌉</code>; auxiliary buffer <code>O(n)</code> plus <code>O(log n)</code> stack. Stable: yes. In-place: no (for arrays).</p>',

    viz: [
      {
        title: 'Merge Sort (recursion + merge)',
        legend: { current: 'range being worked on', compare: 'front item waiting its turn', found: 'item just placed', dim: 'already used', visited: 'merged range', done: 'sorted' },
        inputs: [{ name: 'arr', label: 'Array (comma separated)', type: 'numbers', default: '38, 27, 43, 3, 9, 82, 10' }],
        presets: [
          { label: 'Sorted', values: { arr: '1, 2, 3, 4, 5, 6' } },
          { label: 'Reversed', values: { arr: '8, 7, 6, 5, 4, 3, 2, 1' } },
          { label: 'Duplicates', values: { arr: '4, 2, 4, 1, 2, 4' } },
          { label: 'Power of 2 (n=8)', values: { arr: '5, 1, 7, 3, 8, 2, 6, 4' } },
        ],
        random: () => ({ arr: util.randArray(util.randInt(5, 9), 1, 50).join(', ') }),
        run: function* ({ arr }) {
          if (arr.length < 1 || arr.length > 10) throw new Error('Use 1 to 10 numbers.');
          const a = arr.slice();
          const n = a.length;
          const stack = [];
          const tst = {};
          const notes = {};
          const nodeOf = (lo, hi) => ({ id: `${lo}-${hi}`, label: lo === hi ? `${lo}` : `${lo}..${hi}` });
          const root = nodeOf(0, n - 1);
          let active = null;
          let seg = null;
          const views = (st, extra, ptr) => {
            const ts = Object.assign({}, tst);
            if (active) ts[active] = 'current';
            const v = [{ kind: 'array', items: a, style: 'bars', states: st, ranges: seg ? [{ from: seg[0], to: seg[1], label: 'working range' }] : [], pointers: ptr }];
            for (const e of extra || []) v.push(e);
            v.push({ kind: 'tree', root, states: ts, notes, label: 'Recursion tree (node = range lo..hi)' });
            v.push({ kind: 'stack', items: stack.slice(), label: 'Call stack (bottom → top)' });
            return v;
          };

          function* merge(lo, mid, hi, node) {
            const L = a.slice(lo, mid + 1);
            const R = a.slice(mid + 1, hi + 1);
            let i = 0, j = 0, k = lo;
            const lv = (ls, rs) => [
              { kind: 'array', items: L, label: 'L (left half copy)', states: ls, pointers: { i } },
              { kind: 'array', items: R, label: 'R (right half copy)', states: rs, pointers: { j } },
            ];
            const filled = (upto) => { const s = {}; if (upto >= lo) util.mark(s, lo, upto, 'visited'); return s; };
            yield { line: [7, 8, 9], msg: `Merge L = [${L.join(', ')}] and R = [${R.join(', ')}]: always take the smaller front item.`, vars: { lo, mid, hi, i, j, k }, views: views({}, lv({ 0: 'compare' }, { 0: 'compare' })) };
            while (i < L.length && j < R.length) {
              const takeL = L[i] <= R[j];
              const ls = {}, rs = {};
              if (i > 0) util.mark(ls, 0, i - 1, 'dim');
              if (j > 0) util.mark(rs, 0, j - 1, 'dim');
              const msg = takeL
                ? `${L[i]} ≤ ${R[j]}, so take ${L[i]} from the left.`
                : `${L[i]} &gt; ${R[j]}, so take ${R[j]} from the right.`;
              a[k] = takeL ? L[i] : R[j];
              const st = filled(k);
              st[k] = 'found';
              if (takeL) { ls[i] = 'found'; rs[j] = 'compare'; } else { rs[j] = 'found'; ls[i] = 'compare'; }
              yield { line: takeL ? [10, 11, 13] : [10, 12, 13], msg, vars: { lo, mid, hi, i, j, k }, views: views(st, lv(ls, rs)) };
              if (takeL) i++; else j++;
              k++;
            }
            while (i < L.length) {
              a[k] = L[i];
              const ls = {}; util.mark(ls, 0, i - 1 < 0 ? -1 : i - 1, 'dim'); ls[i] = 'found';
              const st = filled(k); st[k] = 'found';
              yield { line: 14, msg: `Right side is empty, so copy the leftover ${L[i]}.`, vars: { lo, mid, hi, i, j, k }, views: views(st, lv(ls, {})) };
              i++; k++;
            }
            while (j < R.length) {
              a[k] = R[j];
              const rs = {}; util.mark(rs, 0, j - 1 < 0 ? -1 : j - 1, 'dim'); rs[j] = 'found';
              const st = filled(k); st[k] = 'found';
              yield { line: 14, msg: `Left side is empty, so copy the leftover ${R[j]}.`, vars: { lo, mid, hi, i, j, k }, views: views(st, lv({}, rs)) };
              j++; k++;
            }
            notes[node.id] = `[${a.slice(lo, hi + 1).join(',')}]`;
            const st = {}; util.mark(st, lo, hi, 'visited');
            yield { line: 6, msg: `Merged: [${a.slice(lo, hi + 1).join(', ')}] is sorted.`, vars: { lo, mid, hi }, views: views(st) };
          }

          function* ms(lo, hi, node) {
            stack.push(`mergeSort(${lo}..${hi})`);
            active = node.id;
            seg = [lo, hi];
            if (lo >= hi) {
              notes[node.id] = `[${a[lo]}]`;
              yield { line: 2, msg: `Only ${a[lo]} here. One item is already sorted.`, vars: { lo, hi }, views: views({ [lo]: 'current' }) };
              tst[node.id] = 'done';
              stack.pop();
              return;
            }
            const mid = lo + Math.floor((hi - lo) / 2);
            yield { line: 3, msg: `Split ${lo}..${hi} into ${lo}..${mid} and ${mid + 1}..${hi}.`, vars: { lo, mid, hi }, views: views({}) };
            node.left = nodeOf(lo, mid);
            yield { line: 4, msg: `Sort the left half ${lo}..${mid} first.`, vars: { lo, mid, hi }, views: views({}) };
            yield* ms(lo, mid, node.left);
            active = node.id; seg = [lo, hi];
            node.right = nodeOf(mid + 1, hi);
            yield { line: 5, msg: `Left done. Now sort the right half ${mid + 1}..${hi}.`, vars: { lo, mid, hi }, views: views({}) };
            yield* ms(mid + 1, hi, node.right);
            active = node.id; seg = [lo, hi];
            yield { line: 6, msg: `Both halves of ${lo}..${hi} are sorted. Time to merge.`, vars: { lo, mid, hi }, views: views({}) };
            yield* merge(lo, mid, hi, node);
            tst[node.id] = 'done';
            stack.pop();
          }

          yield { line: 1, msg: `Sort ${n} item(s): split in halves, then merge back.`, vars: { n }, views: views({}) };
          yield* ms(0, n - 1, root);
          active = null; seg = null;
          const done = {}; util.mark(done, 0, n - 1, 'done');
          yield { line: 6, msg: `Sorted: [${a.join(', ')}]. Each level of the tree touched all ${n} items once.`, vars: { n }, views: views(done) };
        },
      },
      {
        title: 'n log n vs n²',
        legend: {},
        inputs: [{ name: 'n', label: 'Max n', type: 'number', default: '64' }],
        random: () => ({ n: String(util.randInt(16, 120)) }),
        run: function* ({ n }) {
          if (!(n >= 2 && n <= 500)) throw new Error('Use n between 2 and 500.');
          const step = Math.max(1, Math.floor(n / 25));
          const quad = [], lin = [];
          for (let m = 1; m <= n; m += step) {
            quad.push([m, (m * m) / 2]);
            lin.push([m, m * Math.log2(m)]);
            const ratio = (m * m) / 2 / Math.max(1, m * Math.log2(m));
            yield {
              line: 1,
              msg: `n = ${m}: slow sorts ≈ ${Math.round((m * m) / 2)} steps, merge sort ≈ ${Math.round(m * Math.log2(m))} (${ratio.toFixed(1)}× less).`,
              vars: { n: m },
              views: [{ kind: 'plot', series: [{ name: 'n²/2 (bubble, selection, insertion)', points: quad }, { name: 'n·log₂n (merge sort)', points: lin }], xLabel: 'n', yLabel: 'operations', yMax: (n * n) / 2, marker: { x: m }, label: 'Quadratic vs linearithmic growth' }],
            };
          }
        },
      },
    ],

    quiz: [
      { q: 'What is the worst-case time complexity of merge sort?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], answer: 1, explain: 'T(n) = 2T(n/2) + Θ(n): log n levels, each doing Θ(n) merge work. It does not depend on input order.' },
      { q: 'What is the auxiliary space complexity of the standard array merge sort?', options: ['O(1)', 'O(log n) only', 'O(n)', 'O(n²)'], answer: 2, explain: 'Merging needs a temporary buffer of up to n elements (plus O(log n) recursion stack). That is why it is not in-place.' },
      { q: 'At most how many comparisons are needed to merge two sorted lists of sizes a and b?', options: ['a · b', 'a + b', 'max(a, b)', 'a + b − 1'], answer: 3, explain: 'Each comparison outputs one element, and once one list is empty the remainder is copied with no comparison, so at most a + b − 1.' },
      { q: 'Why does merge use <code>L[i] &lt;= R[j]</code> rather than <code>&lt;</code> to decide whether to take from the left?', options: ['Taking from the left on ties keeps equal elements in original order (stability)', 'It makes the algorithm faster', 'It is required for the loop to terminate', 'It avoids using extra memory'], answer: 0, explain: 'Equal items in the left half came first in the input. Preferring the left on a tie preserves their order. With &lt; the output is still sorted but not stable.' },
      { q: 'While sorting <code>[38, 27, 43, 3]</code>, which two arrays are merged in the final merge?', options: ['[38, 27] and [43, 3]', '[27, 38] and [3, 43]', '[3, 27] and [38, 43]', '[27, 38, 43] and [3]'], answer: 1, explain: 'The array splits into [38,27] and [43,3]; each is sorted recursively into [27,38] and [3,43]; those sorted halves are merged to [3,27,38,43].' },
      { q: 'What is the depth of the recursion tree for merge sort on n elements?', options: ['n', 'n / 2', '⌈log₂ n⌉', '√n'], answer: 2, explain: 'Each call halves its range, so it takes ⌈log₂ n⌉ halvings to reach size 1. The call stack therefore uses only O(log n) space.' },
      { q: 'When merging for an inversion count, you take R[j] while L still has elements from index i onward. How many inversions do you add?', options: ['1', 'i', 'j', 'len(L) − i'], answer: 3, explain: 'R[j] is smaller than all of the remaining len(L) − i left elements (which sit before it in the array), so each forms an inversion with it.' },
      { q: 'Why is merge sort an especially good fit for sorting linked lists?', options: ['Merging uses only sequential access and can relink nodes in O(1) extra space', 'It needs random access to the middle', 'It is in-place for arrays', 'It never needs comparisons'], answer: 0, explain: 'Linked lists lack O(1) random access, which hurts quicksort/heap sort, but merging two sorted lists just walks both and relinks nodes.' },
    ],

    problems: [
      { title: 'Merge Two Sorted Lists', url: 'https://leetcode.com/problems/merge-two-sorted-lists/', difficulty: 'Easy', note: 'The merge step on linked lists; use a dummy head node.' },
      { title: 'Merge Sorted Array', url: 'https://leetcode.com/problems/merge-sorted-array/', difficulty: 'Easy', note: 'Merge in place by filling from the back.' },
      { title: 'Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/', difficulty: 'Medium', note: 'Implement merge sort (or heap sort); O(n²) sorts TLE.' },
      { title: 'Sort List', url: 'https://leetcode.com/problems/sort-list/', difficulty: 'Medium', note: 'Slow/fast pointers to split, then merge; bottom-up gives O(1) space.' },
      { title: 'Count Inversions (GfG)', url: 'https://www.geeksforgeeks.org/problems/inversion-of-array-1587115620/1', difficulty: 'Medium', note: 'Add len(L) - i whenever you take from the right half.' },
      { title: 'Merge k Sorted Lists', url: 'https://leetcode.com/problems/merge-k-sorted-lists/', difficulty: 'Hard', note: 'Divide and conquer pairwise merging gives O(N log k); a min-heap works too.' },
      { title: 'Count of Smaller Numbers After Self', url: 'https://leetcode.com/problems/count-of-smaller-numbers-after-self/', difficulty: 'Hard', note: 'Merge sort on (value, index) pairs, counting right-half elements taken before each left element.' },
      { title: 'Reverse Pairs', url: 'https://leetcode.com/problems/reverse-pairs/', difficulty: 'Hard', note: 'Count pairs with nums[i] > 2*nums[j] in a separate two-pointer pass before each merge.' },
    ],
  });

  // >>> other topics of this unit go below <<<
})();
