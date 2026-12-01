# Content authoring contract (DSA Studio)

The app is static, with no build step. `index.html` loads `js/core.js`, `js/curriculum.js`, then `content/<unit>.js` (one per unit), then `js/app.js`.
Each content file is a classic script (NOT an ES module) wrapped in an IIFE that calls `DSA.topic({...})` once per topic.

**Reference topics. Read them first and match their shape and quality:**
- `content/sorting-a.js` → `bubble-sort`: the algorithm visualizer (`run` generator).
- `content/stacks-queues.js` → `stack`: the data-structure playground (`mode: 'ds'`).

Topic ids, titles and the unit each topic belongs to are fixed in `js/curriculum.js`. Use exactly those ids and titles.

## v2 page layout: write for two readers at once

The topic page is now tabbed. Here is what each part of a topic feeds:

| Tab | Fed by | Reader |
|---|---|---|
| ⚡ **Overview** (default) | `glance` card + the visualizers | Everyone. An expert revises from this alone; a beginner gets the idea in 30 seconds. |
| 📖 **Learn** | `story`: 4-7 swipeable cards | A total beginner who has never seen the topic. |
| ‹/› Code · ✓ Quiz · 🏋 Practice | `pseudocode`, `code`, `complexity`, `quiz`, `problems` | |
| 🔬 **Deep dive** | `lesson` + `takeaways` | Proofs, edge cases, variants, interview tips. |

```js
glance: {
  idea:    'ONE plain sentence (<= 40 words) saying what it does and the key trick. <b> the key word.',
  analogy: 'an everyday comparison, lowercase start (<= 30 words). Rendered as "Think of it like: ..."',
  steps:   ['3-7 recipe steps, <= 30 words each, imperative, no jargon'],       // the algorithm / operations
  when:    ['2-4 recognition cues: what in a PROBLEM tells you to use this'],   // expert-valuable
  gotchas: ['2-4 classic bugs / traps, concrete (off-by-one, overflow, empty input)'],
},
story: [   // 4-7 cards, each <= 90 words of text, title <= 8 words
  { title: 'The goal', html: '<p class="big">One-line hook.</p><div class="eg">tiny concrete example</div><p>...</p>' },
  ...
],
// on each viz:
legend: { compare: 'the two values being compared', done: 'in final place' }   // meaning of every state the viz uses, <= 8 words each
```

**Story card rules (the beginner path):**
- Assume the reader knows only basic programming: variables, loops, arrays.
- One idea per card. Short sentences. Concrete numbers before abstractions.
- Show, don't tell. Use a tiny example in `<div class="eg">…</div>`: monospace, keeps line breaks, max about 5 lines. Small tables are also fine.
- Use `<p class="big">` for the one-line hook of a card.
- Explain every term the first time it appears, or wrap it as `<dfn title="plain definition">term</dfn>` (shown as a hover tooltip).
- Typical arc:
  1. the problem or goal;
  2. the key insight, with an example;
  3. a step-by-step mini trace;
  4. the tricky part or edge case;
  5. cost in plain words ("≈ n² steps: 1,000 items ≈ 500,000 steps");
  6. how to spot it, or a one-line summary to remember.
- The last card may point to the visualizer ("press Play and watch …").
- No walls of text. If a card needs more than 90 words, split it or move the detail to the Deep dive.

**Glance rules (the expert's 10-second revision + the beginner's first look):**
- `idea` must make sense to a beginner AND remind an expert of the core trick.
- `steps` is the algorithm itself, so an expert can re-derive the code from it.
- `when` lists problem-statement signals, e.g. "sorted array + find pair with sum", "shortest path, unweighted".

**Visualizer:** every state used should appear in `legend`. Narration `msg` should be plain English ("5 is bigger than 1, so swap them"), short (one line), and avoid unexplained jargon.

References: `bubble-sort` (content/sorting-a.js) and `stack` (content/stacks-queues.js) already have `glance`, `story` and `legend`. Match their tone.

## Validate

```
node tools/check.js <unit>          # e.g. node tools/check.js graphs
```

It must print `0 error(s)`. Warnings should be fixed too: short lesson, badly distributed quiz answers.
The check:
- runs every visualizer with defaults, presets and `random()` ×6;
- runs every ds-op ×8;
- validates every frame;
- executes `code.python`.

## Topic object

```js
DSA.topic({
  id, title,                       // exactly as in curriculum.js
  level: 'beginner'|'intermediate'|'advanced',
  minutes: 30-60,                  // realistic study time incl. visualizer + quiz
  summary: 'one sentence',
  tags: ['...'],
  prereqs: ['topic-id', ...],      // ids from curriculum.js only
  lesson: [{ h: 'Heading', html: '...' }, ...],   // >= 4 sections, aim for 3000-6000 chars of text total
  takeaways: ['...', ...],          // 3-6 bullets (HTML allowed)
  pseudocode: ['line 1', ...],      // frames reference these 1-based line numbers
  code: { python, java, cpp },      // complete, idiomatic, commented where non-obvious
  complexity: [{ label, time, space, note? }, ...],
  complexityNote: '<p>...</p>',     // optional HTML
  viz: [ Viz, ... ],                // >= 1; several tabs are fine (e.g. BFS on graph + BFS on grid)
  quiz: [{ q, options: [...], answer: index, explain }, ...],   // 6-8 questions
  problems: [{ title, url, difficulty: 'Easy'|'Medium'|'Hard', note? }, ...],  // 4-8 real problems
});
```

### Lesson quality bar

This app replaces a paid course, so teach properly.
- Cover intuition first, then a worked example: a table or a small trace.
- Then cover how it works and why it is correct (invariants), edge cases and common bugs, and variants.
- Say when to use it versus alternatives, and how to recognise it in interview problems.

HTML rules:
- Use `<p> <ul> <ol> <table> <code> <pre> <b> <i>` and `<div class="callout">` / `<div class="callout warn">`.
- **Escape `<` as `&lt;` and `>` as `&gt;` inside all HTML strings**, including in `msg`, quiz text and `<pre>` blocks. The checker rejects a raw `<` that does not start a tag.
- Keep tags balanced.
- Inline `<svg>` diagrams are welcome for static pictures. Use `currentColor` and CSS vars like `var(--accent)` so they work in both themes.

### Code

- `python` MUST run standalone: `python snippet.py`, with no input() and no external packages. Include a short demo with `print`/`assert` at the bottom.
- `java` and `cpp` must compile in principle: correct syntax and needed imports/includes. A function or class plus a small `main` is ideal.
- All three implement the same algorithm as the pseudocode.

### Quiz

- Mix conceptual, trace ("what is the array after step 2?") and complexity questions.
- Spread correct answers across positions 0..3.
- Every `explain` says *why*.
- Double-check every answer key. A wrong key is the worst bug.

### Problems

Use real, existing LeetCode URLs (`https://leetcode.com/problems/<slug>/`), or GeeksforGeeks / CSES / Codeforces. Order from easy to hard. Add a one-line `note` hint.

## Visualizer (Viz)

### A) Algorithm mode (default)

```js
{
  title: 'Tab title',
  inputs: [{ name, label, type: 'numbers'|'number'|'string'|'text'|'edges', default: '<raw string>', placeholder? }],
  presets: [{ label: 'Worst case', values: { name: '<raw string>' } }],   // optional, recommended
  random: () => ({ name: '<raw string>' }),                              // recommended
  pseudocode: [...],   // optional; overrides topic.pseudocode for this tab
  run: function* (input) { ... yield Frame ... },
}
```

Parsed input types:
- `numbers` → `number[]`.
- `number` → `number`.
- `string` / `text` → `string` (text is a textarea).
- `edges` → `[{from, to, w}]`, parsed from `"A-B 4, B-C 2"` (weight defaults to 1).

Validate sizes and throw `new Error('friendly message')` for bad input. The UI shows it.
Keep defaults small (6-12 elements, 5-9 graph nodes) and keep frame count under about 400.

### B) Data-structure playground (`mode: 'ds'`)

```js
{ title, mode: 'ds', inputs: [...],
  init: (input) => state,                   // plain JSON-cloneable object
  render: (state) => Frame,                 // static picture of the state
  ops: [{ label: 'Insert', arg?: { type: 'number', default: '42', label: 'value' }, pseudocode?: [...],
          run: function* (state, arg) { /* MUTATE state, yield frames */ } }] }
```

- An op that cannot proceed should yield an explanatory frame and return, for example "not found" or "empty".
- Throw only for hard limits, for example "max 15 nodes".
- The checker calls ops ×8 with random args 1..60. Ops must stay valid on any state reached that way, including empty and duplicates.

### Frame

```js
{ line: 3 | [3, 4],              // pseudocode line(s) highlighted (1-based); must exist
  msg: 'Narration (HTML ok, escape &lt;)',
  vars: { i: 0, key: 5 },        // variable watch panel
  views: [View, ...] }           // >= 1, rendered side by side / stacked
```

Frames are deep-cloned on yield, so yielding live arrays is fine. Give every frame a meaningful `msg`, so the narration teaches.
Use `DSA.esc(userString)` when echoing user-typed strings into msg.

### State names

The same set applies to every view. These are the only allowed state values:
`current, compare, swap, done, found, pivot, visited, frontier, dim, error, path, special`

### Views

| kind | fields |
|---|---|
| `array` | `items: (number\|string\|null)[]`, `style?: 'bars'` (numbers only), `states?: {index: state}`, `pointers?: {name: index}` (out-of-range indexes are listed as text), `ranges?: [{from, to, state?, label?}]`, `showIndex?: false`, `indexLabels?: [...]`, `label?` |
| `grid` | `cells: any[][]`, `rowLabels?`, `colLabels?`, `states?: {'r,c': state}`, `compact?: true`, `label?`. Use for DP tables, matrices, boards and mazes. Use `''` for empty cells, `'♛'` for queens, `'#'` for walls. |
| `graph` | `nodes: [{id, label?, x?, y?}]` (x,y in 0..100; omitted → circle layout), `edges: [{from, to, w?}]`, `directed?`, `weighted?`, `nodeStates?: {id: state}`, `edgeStates?: {'from-to': state}` (undirected matches either order), `nodeNotes?: {id: 'd=4'}`, `label?` |
| `tree` | `root: Node\|null`. Node = `{id, label, left?, right?}` (binary; `null` child = empty slot) **or** `{id, label, children: [...]}` (n-ary). Also `states?: {id: state}`, `edgeStates?: {childId: state}` (edge into child), `notes?: {id: text}` (e.g. height/balance/count), `label?`. Ids must be unique. Use it for BSTs, heaps, tries, recursion trees, segment trees and union-find forests. |
| `list` | `nodes: [{id, label}]` (display order), `next: {id: id\|null}`, `prev?: {id: id}`, `pointers?: {name: id}`, `states?: {id: state}`, `edgeStates?: {fromId: state}`, `label?` |
| `stack` | `items` (bottom→top), `states?: {index: state}`, `label?` |
| `queue` | `items` (front→rear), `states?`, `label?` |
| `hash` | `buckets: any[][]`, `states?: {'b': state, 'b:i': state}`, `label?` |
| `kv` | `data: {k: v}` or `[[k, v], ...]`, `states?: {k: state}`, `keyLabel?`, `valueLabel?`, `label?`. Use it for dist tables, maps and counters. |
| `plot` | `series: [{name, points: [[x, y], ...]}]`, `xLabel?`, `yLabel?`, `yMax?`, `marker?: {x}`, `label?` |
| `text` | `html`. Use it for side notes, for example the recursion call trace or the current answer list. |

Combine views freely. Examples:
- BFS: graph plus a queue plus a `kv` dist table.
- DP: input `array` plus a `grid` table.
- Recursion: `tree` (call tree) plus `stack` (call stack).

### Helpers (`DSA.util`, `DSA.layout`, `DSA.parse`)

- `util.randInt(lo, hi)`, `util.randArray(n, lo, hi)`, `util.randDistinct(n, lo, hi)`, `util.shuffle(a)`, `util.range(n)`.
- `util.mark(states, from, to, state)`.
- `layout.circle(ids)` → `{id: {x, y}}`; `layout.nodes(ids)` → nodes with a circle layout.
- `DSA.esc(s)`.

For graphs, prefer hand-placed coordinates in defaults/presets so they look clean. Use circle layout for random graphs.

## Don'ts

- No external libraries, fetches or ES `import`.
- No globals besides `DSA.topic` calls inside the IIFE.
- Do not modify `js/*`, `css/*`, `index.html`, `tools/*` or other units' files. If the engine truly blocks you, describe the problem in your final report instead.
