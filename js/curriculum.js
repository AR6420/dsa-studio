// Curriculum manifest: chapter order, topic ids/titles, content file (unit), and the 21-day plan.
// Topic content itself lives in content/<unit>.js and registers via DSA.topic({...}).
(function (root) {
  const DSA = root.DSA;
  const C = (id, title, blurb, topics) => ({ id, title, blurb, topics: topics.map(([tid, ttitle, unit]) => ({ id: tid, title: ttitle, unit })) });

  DSA.curriculum = {
    chapters: [
      C('foundations', 'Foundations', 'How to measure algorithms, think recursively, and the math/bit tricks everything else uses.', [
        ['big-o', 'Big-O & Complexity Analysis', 'foundations'],
        ['recursion', 'Recursion Fundamentals', 'foundations'],
        ['math-basics', 'Math Toolkit: GCD, Sieve, Fast Power', 'foundations'],
        ['bit-manipulation', 'Bit Manipulation', 'foundations'],
      ]),
      C('arrays', 'Arrays & Strings', 'The workhorse structure and the core patterns: two pointers, sliding window, prefix sums.', [
        ['arrays-basics', 'Arrays & Dynamic Arrays', 'arrays-a'],
        ['two-pointers', 'Two Pointers', 'arrays-a'],
        ['sliding-window', 'Sliding Window', 'arrays-a'],
        ['prefix-sums', 'Prefix Sums & Difference Arrays', 'arrays-a'],
        ['kadane', "Kadane's Algorithm (Maximum Subarray)", 'arrays-b'],
        ['strings-basics', 'String Fundamentals', 'arrays-b'],
        ['matrix', 'Matrices & 2D Traversal', 'arrays-b'],
      ]),
      C('searching', 'Searching', 'Find things fast: linear scan, binary search and its many disguises.', [
        ['linear-search', 'Linear Search', 'searching'],
        ['binary-search', 'Binary Search', 'searching'],
        ['binary-search-variants', 'Binary Search Variants (Bounds, Rotated Arrays)', 'searching'],
        ['binary-search-answer', 'Binary Search on the Answer', 'searching'],
      ]),
      C('sorting', 'Sorting', 'Eight classic sorts, from O(n²) basics to divide & conquer and non-comparison sorts.', [
        ['bubble-sort', 'Bubble Sort', 'sorting-a'],
        ['selection-sort', 'Selection Sort', 'sorting-a'],
        ['insertion-sort', 'Insertion Sort', 'sorting-a'],
        ['merge-sort', 'Merge Sort', 'sorting-a'],
        ['quick-sort', 'Quick Sort', 'sorting-b'],
        ['heap-sort', 'Heap Sort', 'sorting-b'],
        ['counting-sort', 'Counting Sort', 'sorting-b'],
        ['radix-sort', 'Radix Sort', 'sorting-b'],
      ]),
      C('linked-lists', 'Linked Lists', 'Pointer-based sequences and the pointer-juggling patterns interviews love.', [
        ['singly-linked-list', 'Singly Linked List', 'linked-lists'],
        ['doubly-linked-list', 'Doubly Linked List', 'linked-lists'],
        ['reverse-linked-list', 'Reversing a Linked List', 'linked-lists'],
        ['fast-slow-pointers', 'Fast & Slow Pointers (Cycle Detection)', 'linked-lists'],
        ['merge-sorted-lists', 'Merging Sorted Lists', 'linked-lists'],
      ]),
      C('stacks-queues', 'Stacks & Queues', 'LIFO/FIFO structures and the monotonic tricks built on them.', [
        ['stack', 'Stack', 'stacks-queues'],
        ['stack-applications', 'Stack Applications (Parentheses, Expressions)', 'stacks-queues'],
        ['queue', 'Queue & Circular Buffer', 'stacks-queues'],
        ['monotonic-stack', 'Monotonic Stack', 'stacks-queues'],
        ['deque-monotonic-queue', 'Deque & Monotonic Queue', 'stacks-queues'],
      ]),
      C('hashing', 'Hashing', 'O(1) average lookups: how hash tables work and the patterns they unlock.', [
        ['hash-tables', 'Hash Tables (Separate Chaining)', 'hashing'],
        ['open-addressing', 'Open Addressing (Probing)', 'hashing'],
        ['hashing-patterns', 'Hashing Patterns', 'hashing'],
      ]),
      C('backtracking', 'Recursion & Backtracking', 'Systematically explore choices, undo, and prune.', [
        ['subsets', 'Subsets (Power Set)', 'backtracking'],
        ['permutations', 'Permutations', 'backtracking'],
        ['combination-sum', 'Combination Sum', 'backtracking'],
        ['n-queens', 'N-Queens', 'backtracking'],
        ['word-search', 'Word Search (Grid Backtracking)', 'backtracking'],
        ['backtracking-patterns', 'More Backtracking: Parentheses, Phone Letters, Palindrome Partitioning', 'backtracking'],
      ]),
      C('trees', 'Trees', 'Hierarchical data: traversals, BSTs, and self-balancing.', [
        ['binary-tree-basics', 'Binary Tree Basics', 'trees'],
        ['tree-traversals', 'Tree Traversals', 'trees'],
        ['tree-recursion', 'Tree Recursion: Height, Diameter, LCA', 'trees'],
        ['bst', 'Binary Search Tree', 'trees'],
        ['avl-tree', 'AVL Tree (Self-Balancing)', 'trees'],
      ]),
      C('heaps', 'Heaps & Priority Queues', 'Always know the min (or max) in O(1); update in O(log n).', [
        ['binary-heap', 'Binary Heap', 'heaps'],
        ['heapify', 'Build Heap (Heapify) in O(n)', 'heaps'],
        ['heap-patterns', 'Heap Patterns: Top-K, K-way Merge, Median', 'heaps'],
      ]),
      C('advanced-ds', 'Advanced Data Structures', 'Specialised structures for prefixes, sets, and range queries.', [
        ['trie', 'Trie (Prefix Tree)', 'advanced-ds'],
        ['union-find', 'Union-Find (Disjoint Set Union)', 'advanced-ds'],
        ['segment-tree', 'Segment Tree', 'advanced-ds'],
        ['fenwick-tree', 'Fenwick Tree (Binary Indexed Tree)', 'advanced-ds'],
        ['sparse-table', 'Sparse Table (Range Min Query)', 'advanced-ds'],
      ]),
      C('graphs', 'Graphs', 'Model relationships; explore them breadth-first and depth-first.', [
        ['graph-representation', 'Graph Representation', 'graphs'],
        ['bfs', 'Breadth-First Search', 'graphs'],
        ['dfs', 'Depth-First Search', 'graphs'],
        ['grid-graphs', 'Grids as Graphs (Flood Fill, Islands)', 'graphs'],
        ['topological-sort', 'Topological Sort', 'graphs'],
        ['cycle-detection', 'Cycle Detection & Bipartite Check', 'graphs'],
      ]),
      C('advanced-graphs', 'Shortest Paths, MST & More', 'Weighted graphs: shortest paths, spanning trees, and strong connectivity.', [
        ['dijkstra', "Dijkstra's Algorithm", 'graphs-weighted-a'],
        ['bellman-ford', 'Bellman-Ford', 'graphs-weighted-a'],
        ['floyd-warshall', 'Floyd-Warshall', 'graphs-weighted-a'],
        ['a-star', 'A* Search', 'graphs-weighted-a'],
        ['kruskal', "Kruskal's MST", 'graphs-weighted-b'],
        ['prim', "Prim's MST", 'graphs-weighted-b'],
        ['scc', 'Strongly Connected Components', 'graphs-weighted-b'],
        ['max-flow', 'Maximum Flow (Edmonds-Karp)', 'graphs-weighted-b'],
      ]),
      C('dp', 'Dynamic Programming', 'Overlapping subproblems + optimal substructure = remember, don\'t recompute.', [
        ['dp-intro', 'Intro to DP: Memoization vs Tabulation', 'dp-a'],
        ['dp-1d', '1D DP: Stairs & House Robber', 'dp-a'],
        ['coin-change', 'Coin Change', 'dp-a'],
        ['grid-dp', 'Grid DP: Unique Paths & Min Path Sum', 'dp-a'],
        ['knapsack', '0/1 Knapsack', 'dp-a'],
        ['lcs', 'Longest Common Subsequence', 'dp-b'],
        ['edit-distance', 'Edit Distance', 'dp-b'],
        ['lis', 'Longest Increasing Subsequence', 'dp-b'],
        ['matrix-chain', 'Interval DP: Matrix Chain Multiplication', 'dp-b'],
        ['bitmask-dp', 'Bitmask DP: Travelling Salesman', 'dp-b'],
        ['dp-subsequences', 'DP on Subsets: Subset Sum & Partition', 'dp-c'],
        ['dp-stocks', 'State-Machine DP: Stock Buy/Sell', 'dp-c'],
      ]),
      C('greedy', 'Greedy Algorithms', 'Make the locally best choice — and learn when that is provably optimal.', [
        ['activity-selection', 'Activity Selection (Interval Scheduling)', 'greedy'],
        ['merge-intervals', 'Merge Intervals', 'greedy'],
        ['fractional-knapsack', 'Fractional Knapsack', 'greedy'],
        ['huffman-coding', 'Huffman Coding', 'greedy'],
        ['greedy-patterns', 'Greedy Patterns: Jump Game, Gas Station, Task Scheduler', 'greedy'],
      ]),
      C('string-algorithms', 'String Algorithms', 'Linear-time pattern matching.', [
        ['kmp', 'KMP Pattern Matching', 'strings'],
        ['rabin-karp', 'Rabin-Karp (Rolling Hash)', 'strings'],
        ['z-algorithm', 'Z-Algorithm', 'strings'],
      ]),
    ],

    plan: [
      { day: 1, title: 'Measuring algorithms', goal: 'Read any loop and state its Big-O; trace a recursive call stack.', topics: ['big-o', 'recursion', 'arrays-basics'] },
      { day: 2, title: 'Array patterns I', goal: 'Recognise two-pointer, window and prefix-sum problems on sight.', topics: ['two-pointers', 'sliding-window', 'prefix-sums', 'kadane'] },
      { day: 3, title: 'Strings, matrices, search', goal: 'Write bug-free binary search from memory.', topics: ['strings-basics', 'matrix', 'linear-search', 'binary-search'] },
      { day: 4, title: 'Binary search mastery + simple sorts', goal: 'Lower/upper bound and "search the answer"; understand O(n²) sorts.', topics: ['binary-search-variants', 'binary-search-answer', 'bubble-sort', 'selection-sort', 'insertion-sort'] },
      { day: 5, title: 'Efficient sorting', goal: 'Implement merge and quick sort; know when non-comparison sorts win.', topics: ['merge-sort', 'quick-sort', 'counting-sort', 'radix-sort'] },
      { day: 6, title: 'Linked lists', goal: 'Reverse, merge and detect cycles with pointers only.', topics: ['singly-linked-list', 'doubly-linked-list', 'reverse-linked-list', 'fast-slow-pointers', 'merge-sorted-lists'] },
      { day: 7, title: 'Stacks & queues', goal: 'Use stacks for matching/parsing and monotonic stacks/queues for "next greater" and window max.', topics: ['stack', 'stack-applications', 'queue', 'monotonic-stack', 'deque-monotonic-queue'] },
      { day: 8, title: 'Hashing + math & bits', goal: 'Turn O(n²) searches into O(n) with hash maps; bit tricks.', topics: ['hash-tables', 'open-addressing', 'hashing-patterns', 'math-basics', 'bit-manipulation'] },
      { day: 9, title: 'Backtracking', goal: 'Write the choose / explore / un-choose template for any search.', topics: ['subsets', 'permutations', 'combination-sum', 'n-queens', 'word-search', 'backtracking-patterns'] },
      { day: 10, title: 'Trees I', goal: 'All four traversals; solve tree problems with one recursive function.', topics: ['binary-tree-basics', 'tree-traversals', 'tree-recursion', 'bst'] },
      { day: 11, title: 'Balanced trees & heaps', goal: 'AVL rotations; heap insert/extract; top-K with a heap.', topics: ['avl-tree', 'binary-heap', 'heapify', 'heap-sort', 'heap-patterns'] },
      { day: 12, title: 'Advanced structures', goal: 'Trie for prefixes, DSU for connectivity, segment/Fenwick for ranges.', topics: ['trie', 'union-find', 'segment-tree', 'fenwick-tree', 'sparse-table'] },
      { day: 13, title: 'Graph traversal', goal: 'Model problems as graphs; BFS for shortest unweighted paths, DFS for exploration.', topics: ['graph-representation', 'bfs', 'dfs', 'grid-graphs'] },
      { day: 14, title: 'DAGs & first shortest path', goal: 'Topological order, cycle checks, Dijkstra.', topics: ['topological-sort', 'cycle-detection', 'dijkstra'] },
      { day: 15, title: 'More shortest paths', goal: 'Negative edges, all-pairs, and heuristics.', topics: ['bellman-ford', 'floyd-warshall', 'a-star'] },
      { day: 16, title: 'MST, SCC & flow', goal: 'Build minimum spanning trees two ways; strongly connected components; max flow.', topics: ['kruskal', 'prim', 'scc', 'max-flow'] },
      { day: 17, title: 'DP I', goal: 'Define state + transition + base case; memo vs table.', topics: ['dp-intro', 'dp-1d', 'coin-change', 'grid-dp'] },
      { day: 18, title: 'DP II: two sequences', goal: 'Knapsack and 2D string DPs.', topics: ['knapsack', 'dp-subsequences', 'lcs', 'edit-distance'] },
      { day: 19, title: 'DP III: advanced states', goal: 'LIS in O(n log n), interval DP, bitmask DP.', topics: ['lis', 'dp-stocks', 'matrix-chain', 'bitmask-dp'] },
      { day: 20, title: 'Greedy', goal: 'Prove (or disprove) a greedy choice with an exchange argument.', topics: ['activity-selection', 'merge-intervals', 'fractional-knapsack', 'huffman-coding', 'greedy-patterns'] },
      { day: 21, title: 'String matching + final review', goal: 'Linear-time matching; revisit weak quizzes.', topics: ['kmp', 'rabin-karp', 'z-algorithm'] },
    ],
  };

  DSA.curriculum.allTopics = DSA.curriculum.chapters.flatMap((c) => c.topics.map((t) => ({ ...t, chapter: c.id })));
  DSA.curriculum.units = [...new Set(DSA.curriculum.allTopics.map((t) => t.unit))];
})(typeof window !== 'undefined' ? window : globalThis);
