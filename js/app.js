// Browser app: routing, pages, visualizer player, view renderers, quiz, progress.
(function () {
  'use strict';
  const D = window.DSA;
  const CUR = D.curriculum;

  // ---------------- tiny DOM helpers ----------------
  const $ = (s, el = document) => el.querySelector(s);
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (typeof attrs === 'string') el.className = attrs;
    else if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) el.append(k instanceof Node ? k : String(k));
    return el;
  }
  const SVGNS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, ...kids) {
    const el = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v !== undefined && v !== null) el.setAttribute(k, v);
    for (const k of kids.flat()) if (k !== null && k !== undefined) el.append(k instanceof Node ? k : String(k));
    return el;
  }
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function fmt(x) {
    if (x === null || x === undefined) return '';
    if (x === Infinity) return '∞';
    if (x === -Infinity) return '-∞';
    if (typeof x === 'number' && !Number.isInteger(x)) return String(+x.toFixed(2));
    if (typeof x === 'boolean') return x ? 'T' : 'F';
    if (Array.isArray(x)) return '[' + x.map(fmt).join(',') + ']';
    if (typeof x === 'object') return JSON.stringify(x);
    return String(x);
  }
  const st = (state) => (state ? ' s-' + state : '');

  // ---------------- progress store ----------------
  const KEY = 'dsa-progress-v1';
  const store = Object.assign({ done: {}, quiz: {}, review: {}, notes: {}, problems: {}, plan: {}, theme: 'dark', viz: { speed: 1 } }, JSON.parse(localStorage.getItem(KEY) || '{}'));
  const save = () => localStorage.setItem(KEY, JSON.stringify(store));
  document.documentElement.dataset.theme = store.theme;

  const planOrder = CUR.plan.flatMap((d) => d.topics);
  const topicMeta = Object.fromEntries(CUR.allTopics.map((t) => [t.id, t]));
  const chapterOf = (id) => CUR.chapters.find((c) => c.topics.some((t) => t.id === id));
  const isDone = (id) => !!store.done[id];
  const dayOf = (id) => CUR.plan.find((d) => d.topics.includes(id));

  // ================= VIEW RENDERERS =================
  const R = {};
  function renderView(v) {
    const box = h('div', 'view view-' + v.kind);
    if (v.label) box.append(h('div', 'view-label', v.label));
    const f = R[v.kind];
    box.append(f ? f(v) : h('div', 'viz-error', 'Unknown view kind: ' + v.kind));
    return box;
  }

  R.array = (v) => {
    const items = v.items || [];
    const bars = v.style === 'bars';
    const max = Math.max(1, ...items.map((x) => Math.abs(+x) || 0));
    const wrap = h('div', 'v-array' + (bars ? ' bars' : ''));
    const ptrAt = {};
    const outside = [];
    for (const [name, p] of Object.entries(v.pointers || {})) {
      if (p === null || p === undefined) continue;
      if (p >= 0 && p < items.length) (ptrAt[p] = ptrAt[p] || []).push(name);
      else outside.push(name + '=' + p);
    }
    items.forEach((x, i) => {
      const col = h('div', 'a-col');
      const r = (v.ranges || []).find((r) => i >= r.from && i <= r.to);
      if (r) { col.classList.add('in-range', 'r-' + (r.state || 'compare')); if (r.from === i && r.label) col.append(h('div', 'a-range-label', r.label)); }
      const cell = h('div', 'a-cell' + st(v.states && v.states[i]), fmt(x));
      if (bars) cell.style.height = 14 + (110 * Math.abs(+x || 0)) / max + 'px';
      col.append(cell);
      if (v.showIndex !== false) col.append(h('div', 'a-idx', v.indexLabels ? v.indexLabels[i] : i));
      col.append(h('div', 'a-ptr', ptrAt[i] ? '▲ ' + ptrAt[i].join(', ') : ''));
      wrap.append(col);
    });
    if (!items.length) wrap.append(h('div', 'muted', '(empty)'));
    const out = h('div', null, wrap);
    if (outside.length) out.append(h('div', 'muted small', 'pointers outside array: ' + outside.join(', ')));
    return out;
  };

  R.grid = (v) => {
    const t = h('table', 'v-grid' + (v.compact ? ' compact' : ''));
    if (v.colLabels) t.append(h('tr', null, v.rowLabels ? h('th') : null, v.colLabels.map((c) => h('th', null, fmt(c)))));
    (v.cells || []).forEach((row, r) => {
      t.append(h('tr', null, v.rowLabels ? h('th', null, fmt(v.rowLabels[r])) : null,
        row.map((x, c) => h('td', 'g-cell' + st(v.states && v.states[r + ',' + c]), fmt(x)))));
    });
    return h('div', 'scroll-x', t);
  };

  function markerDefs(prefix) {
    const defs = s('defs');
    ['', ...D.STATES].forEach((name) => {
      defs.append(s('marker', { id: prefix + (name || 'def'), viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
        s('path', { d: 'M0,0 L10,5 L0,10 z', class: 'arrowhead' + st(name) })));
    });
    return defs;
  }
  let uid = 0;

  R.graph = (v) => {
    const W = 600, H = 380, PAD = 34, NR = 17;
    const nodes = v.nodes || [];
    const auto = D.layout.circle(nodes.map((n) => n.id));
    const P = {};
    nodes.forEach((n) => {
      const x = n.x ?? auto[n.id].x, y = n.y ?? auto[n.id].y;
      P[n.id] = { x: PAD + (x * (W - 2 * PAD)) / 100, y: PAD + (y * (H - 2 * PAD)) / 100 };
    });
    const pre = 'mk' + ++uid + '-';
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'v-svg' }, markerDefs(pre));
    const es = v.edgeStates || {};
    const edgeState = (e) => es[e.from + '-' + e.to] || (!v.directed ? es[e.to + '-' + e.from] : undefined);
    const has = new Set((v.edges || []).map((e) => e.from + '-' + e.to));
    for (const e of v.edges || []) {
      const a = P[e.from], b = P[e.to];
      if (!a || !b) continue;
      const state = edgeState(e);
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const curved = v.directed && has.has(e.to + '-' + e.from);
      const off = curved ? 18 : 0;
      const nx = -uy * off, ny = ux * off;
      const x1 = a.x + ux * NR + nx * 0.5, y1 = a.y + uy * NR + ny * 0.5;
      const x2 = b.x - ux * (NR + 2) + nx * 0.5, y2 = b.y - uy * (NR + 2) + ny * 0.5;
      const mx = (a.x + b.x) / 2 + nx, my = (a.y + b.y) / 2 + ny;
      svg.append(s('path', {
        d: curved ? `M${x1},${y1} Q${mx},${my} ${x2},${y2}` : `M${x1},${y1} L${x2},${y2}`,
        class: 'g-edge' + st(state), 'marker-end': v.directed ? `url(#${pre}${state || 'def'})` : null,
      }));
      if (v.weighted || (e.w !== undefined && e.w !== 1)) {
        const lx = curved ? mx : (a.x + b.x) / 2, ly = curved ? my : (a.y + b.y) / 2;
        svg.append(s('g', { class: 'g-wt' + st(state) }, s('rect', { x: lx - 11, y: ly - 9, width: 22, height: 16, rx: 4 }), s('text', { x: lx, y: ly + 3.5 }, fmt(e.w ?? ''))));
      }
    }
    for (const n of nodes) {
      const p = P[n.id];
      const g = s('g', { class: 'g-node' + st(v.nodeStates && v.nodeStates[n.id]) });
      g.append(s('circle', { cx: p.x, cy: p.y, r: NR }), s('text', { x: p.x, y: p.y + 4.5 }, n.label ?? String(n.id)));
      const note = v.nodeNotes && v.nodeNotes[n.id];
      if (note !== undefined && note !== null && note !== '') g.append(s('text', { x: p.x, y: p.y - NR - 6, class: 'g-note' }, fmt(note)));
      svg.append(g);
    }
    return svg;
  };

  R.tree = (v) => {
    const kidsOf = (n) => (Array.isArray(n.children) ? n.children : ('left' in n || 'right' in n) ? [n.left ?? null, n.right ?? null] : []);
    const lw = (n) => Math.max(34, String(n.label ?? n.id ?? '').length * 8 + 14);
    let maxW = 34;
    const walk = (n) => { if (!n) return; maxW = Math.max(maxW, lw(n)); kidsOf(n).forEach(walk); };
    walk(v.root);
    const noteW = Math.max(0, ...Object.values(v.notes || {}).map((x) => String(fmt(x)).length * 6.6 + 8));
    const UX = Math.max(52, maxW + 14, noteW), UY = noteW ? 80 : 66;
    const placed = [];
    let leaf = 0, maxDepth = 0;
    const lay = (n, d, path) => {
      const id = n.id ?? path;
      maxDepth = Math.max(maxDepth, d);
      const kids = kidsOf(n);
      const real = kids.filter(Boolean);
      let x;
      const kidInfo = [];
      if (!real.length) { x = leaf; leaf += 1; }
      else {
        const xs = kids.map((k, i) => {
          if (k) { const c = lay(k, d + 1, path + '.' + i); kidInfo.push(c); return c.x; }
          const px = leaf - 0.25; leaf += 0.5; return px;
        });
        x = (Math.min(...xs) + Math.max(...xs)) / 2;
      }
      const me = { n, id, x, d, kids: kidInfo };
      placed.push(me);
      return me;
    };
    if (!v.root) return h('div', 'muted', '(empty tree)');
    lay(v.root, 0, 'r');
    const W = Math.max(1, leaf) * UX + 20, Hh = (maxDepth + 1) * UY + (noteW ? 34 : 20);
    const X = (x) => 10 + UX / 2 + x * UX, Y = (d) => 30 + d * UY;
    const svg = s('svg', { viewBox: `0 0 ${W} ${Hh}`, class: 'v-svg', style: `max-width:${Math.max(W, 200)}px` });
    const es = v.edgeStates || {};
    for (const p of placed) for (const c of p.kids) svg.append(s('line', { x1: X(p.x), y1: Y(p.d) + 15, x2: X(c.x), y2: Y(c.d) - 15, class: 'g-edge' + st(es[c.id]) }));
    for (const p of placed) {
      const w = lw(p.n), cx = X(p.x), cy = Y(p.d);
      const g = s('g', { class: 'g-node' + st(v.states && v.states[p.id]) });
      g.append(w <= 34 ? s('circle', { cx, cy, r: 17 }) : s('rect', { x: cx - w / 2, y: cy - 16, width: w, height: 32, rx: 14 }));
      g.append(s('text', { x: cx, y: cy + 4.5 }, fmt(p.n.label ?? p.id)));
      const note = v.notes && v.notes[p.id];
      if (note !== undefined && note !== null && note !== '') g.append(s('text', { x: cx, y: cy + 29, class: 'g-note' }, fmt(note)));
      svg.append(g);
    }
    return h('div', 'scroll-x', svg);
  };

  R.list = (v) => {
    const nodes = v.nodes || [];
    const BW = 64, BH = 34, GAP = 42, TOP = 64;
    const W = Math.max(200, nodes.length * (BW + GAP) + 60), Hh = TOP + BH + 70;
    const pre = 'mk' + ++uid + '-';
    const svg = s('svg', { viewBox: `0 0 ${W} ${Hh}`, class: 'v-svg', style: `max-width:${W}px` }, markerDefs(pre));
    const idx = {}; nodes.forEach((n, i) => (idx[n.id] = i));
    const X = (i) => 20 + i * (BW + GAP);
    const cy = TOP + BH / 2;
    const arrow = (d, cls, state) => svg.append(s('path', { d, class: cls + st(state), 'marker-end': `url(#${pre}${state || 'def'})` }));
    for (const [from, to] of Object.entries(v.next || {})) {
      const i = idx[from]; if (i === undefined) continue;
      const es = v.edgeStates && v.edgeStates[from];
      if (to === null) { svg.append(s('text', { x: X(i) + BW + 22, y: cy + 4, class: 'l-null' }, '∅')); arrow(`M${X(i) + BW - 8},${cy} L${X(i) + BW + 12},${cy}`, 'g-edge', es); continue; }
      const j = idx[to]; if (j === undefined) continue;
      if (j === i + 1) arrow(`M${X(i) + BW - 8},${cy} L${X(j) - 2},${cy}`, 'g-edge', es);
      else { const x1 = X(i) + BW - 10, x2 = X(j) + BW / 2, lift = 26 + 7 * Math.abs(j - i); arrow(`M${x1},${TOP} C${x1},${TOP - lift} ${x2},${TOP - lift} ${x2},${TOP - 2}`, 'g-edge', es); }
    }
    for (const [from, to] of Object.entries(v.prev || {})) {
      const i = idx[from], j = idx[to]; if (i === undefined || j === undefined) continue;
      const x1 = X(i) + 12, x2 = X(j) + BW - 22, y = TOP + BH, drop = 18 + 5 * Math.abs(j - i);
      arrow(`M${x1},${y} C${x1},${y + drop} ${x2},${y + drop} ${x2},${y + 2}`, 'g-edge prev');
    }
    const ptrs = {}; for (const [name, id] of Object.entries(v.pointers || {})) if (id !== null && id !== undefined && idx[id] !== undefined) (ptrs[id] = ptrs[id] || []).push(name);
    nodes.forEach((n, i) => {
      const g = s('g', { class: 'g-node l-node' + st(v.states && v.states[n.id]) });
      g.append(s('rect', { x: X(i), y: TOP, width: BW, height: BH, rx: 6 }), s('line', { x1: X(i) + BW - 18, y1: TOP, x2: X(i) + BW - 18, y2: TOP + BH, class: 'l-div' }),
        s('text', { x: X(i) + (BW - 18) / 2, y: cy + 4.5 }, fmt(n.label ?? n.id)), s('circle', { cx: X(i) + BW - 9, cy, r: 2.5, class: 'l-dot' }));
      svg.append(g);
      if (ptrs[n.id]) svg.append(s('text', { x: X(i) + (BW - 18) / 2, y: TOP - (Object.values(v.next || {}).some(Boolean) ? 44 : 10) + (ptrs[n.id].length > 1 ? 0 : 0), class: 'l-ptr' }, ptrs[n.id].join(', ') + ' ▾'));
    });
    if (!nodes.length) svg.append(s('text', { x: 20, y: cy, class: 'l-null', 'text-anchor': 'start' }, 'empty (head = ∅)'));
    return h('div', 'scroll-x', svg);
  };

  R.stack = (v) => {
    const items = v.items || [];
    const col = h('div', 'v-stack');
    if (!items.length) col.append(h('div', 'muted', '(empty)'));
    for (let i = items.length - 1; i >= 0; i--) col.append(h('div', 'st-row', h('div', 'a-cell' + st(v.states && v.states[i]), fmt(items[i])), h('span', 'a-ptr', i === items.length - 1 ? '◀ top' : '')));
    return col;
  };

  R.queue = (v) => {
    const items = v.items || [];
    const row = h('div', 'v-array');
    items.forEach((x, i) => row.append(h('div', 'a-col', h('div', 'a-cell' + st(v.states && v.states[i]), fmt(x)), h('div', 'a-ptr', [i === 0 ? 'front' : '', i === items.length - 1 ? 'rear' : ''].filter(Boolean).join('/')))));
    if (!items.length) row.append(h('div', 'muted', '(empty)'));
    return row;
  };

  R.hash = (v) => {
    const box = h('div', 'v-hash');
    (v.buckets || []).forEach((b, i) => {
      const row = h('div', 'h-row', h('div', 'h-idx' + st(v.states && v.states[String(i)]), i));
      (b || []).forEach((x, j) => row.append(h('span', 'h-arrow', '→'), h('div', 'a-cell' + st(v.states && v.states[i + ':' + j]), fmt(x))));
      box.append(row);
    });
    return box;
  };

  R.kv = (v) => {
    const entries = Array.isArray(v.data) ? v.data : Object.entries(v.data || {});
    const t = h('table', 'v-grid kv');
    t.append(h('tr', null, h('th', null, v.keyLabel || 'key'), entries.map(([k]) => h('th', 'g-cell' + st(v.states && v.states[k]), fmt(k)))));
    t.append(h('tr', null, h('th', null, v.valueLabel || 'value'), entries.map(([k, val]) => h('td', 'g-cell' + st(v.states && v.states[k]), fmt(val)))));
    return h('div', 'scroll-x', entries.length ? t : h('div', 'muted', '(empty)'));
  };

  R.plot = (v) => {
    const W = 560, H = 300, L = 46, B = 30, T = 12, Rr = 12;
    const pts = (v.series || []).flatMap((se) => se.points);
    const xmax = Math.max(1, ...pts.map((p) => p[0])), ymax = v.yMax || Math.max(1, ...pts.map((p) => p[1]));
    const X = (x) => L + (x / xmax) * (W - L - Rr), Y = (y) => H - B - (Math.min(y, ymax) / ymax) * (H - B - T);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'v-svg plot' });
    svg.append(s('line', { x1: L, y1: H - B, x2: W - Rr, y2: H - B, class: 'axis' }), s('line', { x1: L, y1: T, x2: L, y2: H - B, class: 'axis' }));
    svg.append(s('text', { x: (W + L) / 2, y: H - 6, class: 'g-note' }, v.xLabel || 'n'), s('text', { x: 12, y: (H - B) / 2, class: 'g-note', transform: `rotate(-90 12 ${(H - B) / 2})` }, v.yLabel || 'operations'));
    svg.append(s('text', { x: L - 4, y: T + 8, class: 'g-note', 'text-anchor': 'end' }, fmt(ymax)), s('text', { x: W - Rr, y: H - B + 14, class: 'g-note', 'text-anchor': 'end' }, fmt(xmax)));
    if (v.marker && v.marker.x !== undefined) svg.append(s('line', { x1: X(v.marker.x), y1: T, x2: X(v.marker.x), y2: H - B, class: 'marker' }));
    const legend = h('div', 'legend');
    (v.series || []).forEach((se, i) => {
      const cls = 'series c' + (i % 8) + st(se.state);
      svg.append(s('polyline', { points: se.points.map((p) => X(p[0]) + ',' + Y(p[1])).join(' '), class: cls }));
      legend.append(h('span', 'lg c' + (i % 8), '— ' + se.name));
    });
    return h('div', null, svg, legend);
  };

  R.text = (v) => h('div', { class: 'v-text', html: v.html || '' });

  // ================= CODE HIGHLIGHT =================
  const KW = new Set(('def return if elif else for while in not and or class import from as with try except finally raise lambda None True False pass break continue yield global nonlocal is ' +
    'public private protected static void int long double float boolean char byte short new this null true false final var let const function auto bool struct template typename using namespace ' +
    'include string String List Map HashMap ArrayList Arrays Integer Long Math vector pair unordered_map map set unordered_set deque priority_queue queue stack sizeof nullptr delete do switch case default extends implements interface throw throws super size_t').split(' '));
  function highlight(code) {
    const re = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      const t = esc(m[0]);
      out += m[1] ? `<span class="tk-c">${t}</span>` : m[2] ? `<span class="tk-s">${t}</span>` : m[3] ? `<span class="tk-n">${t}</span>` : KW.has(m[0]) ? `<span class="tk-k">${t}</span>` : /^\s*\(/.test(code.slice(re.lastIndex, re.lastIndex + 2)) ? `<span class="tk-f">${t}</span>` : t;
      last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  }
  const LANG = { python: 'Python', java: 'Java', cpp: 'C++', javascript: 'JavaScript' };

  function codeBlock(code) {
    const langs = Object.keys(LANG).filter((l) => code && code[l]);
    if (!langs.length) return h('div', 'muted', 'No code.');
    let cur = langs.includes(store.lang) ? store.lang : langs[0];
    const pre = h('pre', 'code');
    const tabs = h('div', 'tabs');
    const show = () => {
      pre.innerHTML = highlight(code[cur].replace(/^\n+|\s+$/g, ''));
      tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.l === cur));
    };
    langs.forEach((l) => tabs.append(h('button', { 'data-l': l, onclick: () => { cur = store.lang = l; save(); show(); } }, LANG[l])));
    tabs.append(h('button', { class: 'copy', onclick: (e) => { navigator.clipboard && navigator.clipboard.writeText(code[cur]); e.target.textContent = 'Copied'; setTimeout(() => (e.target.textContent = 'Copy'), 1200); } }, 'Copy'));
    show();
    return h('div', 'codebox', tabs, pre);
  }

  // ================= VISUALIZER PLAYER =================
  const STATE_MEANING = { current: 'current step', compare: 'being compared', swap: 'being swapped / moved', done: 'finished', found: 'found / answer', pivot: 'pivot / key item', visited: 'already visited', frontier: 'waiting in line', dim: 'ignored', error: 'conflict / rejected', path: 'result path', special: 'highlighted' };
  function statesIn(views) {
    const set = new Set();
    const add = (o) => { if (o) Object.values(o).forEach((x) => x && set.add(x)); };
    (views || []).forEach((v) => { add(v.states); add(v.nodeStates); add(v.edgeStates); (v.ranges || []).forEach((r) => set.add(r.state || 'compare')); });
    return D.STATES.filter((x) => set.has(x));
  }

  let activePlayer = null;

  function Player(topic, viz) {
    const root = h('div', 'player');
    let frames = [], idx = 0, timer = null;
    let pseudo = viz.pseudocode || topic.pseudocode || [];
    const stage = h('div', 'stage');
    const narr = h('div', 'narration');
    const legend = h('div', 'legend-row');
    const pseudoBox = h('ol', 'pseudo');
    const varsBox = h('div', 'vars');
    const err = h('div', 'viz-error hidden');
    const slider = h('input', { type: 'range', min: 0, max: 0, value: 0, class: 'scrub' });
    const counter = h('span', 'counter', '0 / 0');
    const playBtn = h('button', { class: 'btn primary', title: 'Play/Pause (Space)' }, '▶ Play');
    const speedSel = h('select', { title: 'Speed' }, [0.25, 0.5, 1, 1.5, 2, 4, 8].map((x) => h('option', { value: x, selected: +store.viz.speed === x }, x + '×')));

    const drawPseudo = () => { pseudoBox.replaceChildren(...pseudo.map((l) => h('li', null, h('code', null, l)))); };
    function draw() {
      const f = frames[idx];
      counter.textContent = frames.length ? `${idx + 1} / ${frames.length}` : '0 / 0';
      slider.max = Math.max(0, frames.length - 1); slider.value = idx;
      if (!f) { stage.replaceChildren(); narr.innerHTML = ''; return; }
      stage.replaceChildren(...(f.views || []).map(renderView));
      legend.replaceChildren(...statesIn(f.views).map((x) => h('span', 'lg-chip' + st(x), h('i'), (viz.legend && viz.legend[x]) || STATE_MEANING[x])));
      narr.innerHTML = f.msg || '&nbsp;';
      const lines = [].concat(f.line ?? []);
      [...pseudoBox.children].forEach((li, i) => li.classList.toggle('hl', lines.includes(i + 1)));
      const hl = pseudoBox.querySelector('.hl'); if (hl) hl.scrollIntoView({ block: 'nearest' });
      const vars = Object.entries(f.vars || {});
      varsBox.replaceChildren(...(vars.length ? [h('div', 'vars-h', 'Variables'), h('table', null, vars.map(([k, val]) => h('tr', null, h('td', null, k), h('td', null, fmt(val)))))] : []));
    }
    const go = (i) => { idx = Math.max(0, Math.min(frames.length - 1, i)); draw(); };
    const stop = () => { clearTimeout(timer); timer = null; playBtn.textContent = '▶ Play'; };
    const tick = () => { if (idx >= frames.length - 1) return stop(); go(idx + 1); timer = setTimeout(tick, 800 / +store.viz.speed); };
    const play = () => { if (timer) return stop(); if (idx >= frames.length - 1) go(0); playBtn.textContent = '⏸ Pause'; timer = setTimeout(tick, 250); };
    const showErr = (e) => { err.textContent = '⚠ ' + (e && e.message ? e.message : e); err.classList.remove('hidden'); };
    const clearErr = () => err.classList.add('hidden');
    const setFrames = (fr, autoplay) => { stop(); frames = fr; idx = 0; drawPseudo(); draw(); if (autoplay && frames.length > 1) play(); };

    playBtn.onclick = play;
    slider.oninput = () => { stop(); go(+slider.value); };
    speedSel.onchange = () => { store.viz.speed = +speedSel.value; save(); };

    // ---- inputs ----
    const fields = {};
    const inputRow = h('div', 'viz-inputs');
    (viz.inputs || []).forEach((spec) => {
      const el = spec.type === 'text'
        ? h('textarea', { rows: 3, spellcheck: 'false' })
        : h('input', { type: 'text', spellcheck: 'false', class: spec.type === 'number' ? 'narrow' : '' });
      el.value = spec.default ?? '';
      el.placeholder = spec.placeholder || '';
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && spec.type !== 'text') { e.preventDefault(); start(); } });
      fields[spec.name] = el;
      inputRow.append(h('label', 'field', h('span', null, spec.label || spec.name), el));
    });
    const raws = () => Object.fromEntries(Object.entries(fields).map(([k, el]) => [k, el.value]));
    const fill = (vals) => { for (const [k, val] of Object.entries(vals || {})) if (fields[k]) fields[k].value = val; };

    let state = null;
    const isDS = viz.mode === 'ds';
    function start() {
      clearErr();
      try {
        const input = D.parseInputs(viz.inputs, raws());
        if (isDS) { state = viz.init(input); pseudo = viz.pseudocode || topic.pseudocode || []; setFrames([structuredClone(viz.render(state))]); log.replaceChildren(); }
        else setFrames(D.collect(viz.run(input)), false);
      } catch (e) { showErr(e); }
    }
    const btns = h('div', 'btnrow');
    btns.append(h('button', { class: 'btn primary', onclick: start }, isDS ? '↺ Reset' : '▶ Run'));
    if (viz.random) btns.append(h('button', { class: 'btn', onclick: () => { fill(viz.random()); start(); } }, '🎲 Random'));
    (viz.presets || []).forEach((p) => btns.append(h('button', { class: 'btn ghost', onclick: () => { fill(p.values); start(); } }, p.label)));
    if (viz.inputs && viz.inputs.length || viz.random) inputRow.append(btns);

    // ---- ds operations ----
    const log = h('div', 'oplog');
    const opsRow = h('div', 'viz-ops');
    if (isDS) (viz.ops || []).forEach((op) => {
      const arg = op.arg ? h('input', { type: 'text', class: 'narrow', value: op.arg.default ?? '', spellcheck: 'false', placeholder: op.arg.label || '' }) : null;
      const run = () => {
        clearErr();
        if (!state) start();
        const backup = structuredClone(state);
        try {
          const a = op.arg ? D.parseInput(op.arg, arg.value) : undefined;
          const fr = D.collect(op.run(state, a));
          fr.push(structuredClone(viz.render(state)));
          pseudo = op.pseudocode || viz.pseudocode || topic.pseudocode || [];
          setFrames(fr, true);
          log.prepend(h('div', null, op.label + (op.arg ? '(' + arg.value + ')' : '')));
          if (op.arg && op.arg.type === 'number' && op.autoIncrement !== false && viz.randomArg !== false) arg.value = String(D.util.randInt(1, 99));
        } catch (e) { state = backup; showErr(e); }
      };
      if (arg) arg.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });
      opsRow.append(h('div', 'op', arg, h('button', { class: 'btn', onclick: run }, op.label)));
    });

    const controls = h('div', 'controls',
      h('button', { class: 'btn icon', title: 'First', onclick: () => { stop(); go(0); } }, '⏮'),
      h('button', { class: 'btn icon', title: 'Back (←)', onclick: () => { stop(); go(idx - 1); } }, '◀'),
      playBtn,
      h('button', { class: 'btn icon', title: 'Forward (→)', onclick: () => { stop(); go(idx + 1); } }, '▶'),
      h('button', { class: 'btn icon', title: 'Last', onclick: () => { stop(); go(frames.length - 1); } }, '⏭'),
      slider, counter, speedSel);

    root.append(...[
      inputRow,
      isDS ? opsRow : null,
      err,
      h('div', 'viz-main', h('div', 'viz-left', stage, legend, narr, controls), h('div', 'viz-right', h('div', 'pseudo-h', 'Pseudocode'), pseudoBox, varsBox, isDS ? h('div', null, h('div', 'vars-h', 'History'), log) : null)),
    ].filter(Boolean));
    root.addEventListener('pointerdown', () => (activePlayer = api), true);
    const api = { play, step: (d) => { stop(); go(idx + d); } };
    activePlayer = activePlayer || api;
    start();
    return root;
  }

  document.addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (!activePlayer && activeCarousel) { if (e.key === 'ArrowRight') activeCarousel.step(1); else if (e.key === 'ArrowLeft') activeCarousel.step(-1); return; }
    if (!activePlayer) return;
    if (e.key === ' ') { e.preventDefault(); activePlayer.play(); }
    else if (e.key === 'ArrowRight') activePlayer.step(1);
    else if (e.key === 'ArrowLeft') activePlayer.step(-1);
  });

  // ================= QUIZ =================
  function Question(q, label, onAnswer) {
    const opts = h('div', 'q-opts');
    const exp = h('div', { class: 'q-exp hidden', html: q.explain || '' });
    q.options.forEach((o, oi) => opts.append(h('button', {
      class: 'q-opt', html: o, onclick: () => {
        if (opts.dataset.done) return;
        opts.dataset.done = 1;
        [...opts.children].forEach((b, i) => b.classList.add(i === q.answer ? 'right' : i === oi ? 'wrong' : 'dim'));
        exp.classList.remove('hidden');
        onAnswer(oi === q.answer);
      },
    })));
    return h('div', 'q', h('div', { class: 'q-text', html: label + q.q }), opts, exp);
  }

  // ================= SPACED REVIEW =================
  // A done topic comes back after 1, 3, 7, 21, then every 45 days. Any wrong answer resets it to 1 day.
  const GAPS = [1, 3, 7, 21, 45], DAY = 864e5, PER_TOPIC = 2, MAX_TOPICS = 10;
  const dayStart = (t) => new Date(t).setHours(0, 0, 0, 0);
  function reviewOf(id) {
    if (!store.review[id]) store.review[id] = { stage: 0, due: dayStart(typeof store.done[id] === 'number' ? store.done[id] : Date.now()) + DAY };
    return store.review[id];
  }
  const reviewable = () => Object.keys(store.done).filter((id) => D.topics[id] && (D.topics[id].quiz || []).length);
  const dueTopics = () => reviewable().filter((id) => reviewOf(id).due <= Date.now()).sort((a, b) => store.review[a].due - store.review[b].due);
  function gradeReview(id, allRight) {
    const r = reviewOf(id);
    r.stage = allRight ? Math.min(r.stage + 1, GAPS.length - 1) : 0;
    r.due = dayStart(Date.now()) + GAPS[r.stage] * DAY;
  }

  function pageReview() {
    const due = dueTopics(), batch = due.slice(0, MAX_TOPICS);
    if (!batch.length) {
      const next = reviewable().map((id) => reviewOf(id).due).sort((a, b) => a - b)[0];
      fill(main(), h('h1', null, '🔁 Review'), h('div', 'card', h('p', null, next
        ? `Nothing due today. Next review: ${new Date(next).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}.`
        : 'Finish a topic (pass its quiz or mark it done) and it comes back here for review the next day.'),
        h('a', { class: 'btn ghost', href: '#/' }, '← Home')));
      return;
    }
    const items = D.util.shuffle(batch.flatMap((id) => D.util.shuffle(D.topics[id].quiz).slice(0, PER_TOPIC).map((q) => ({ id, q }))));
    const missed = new Set();
    let answered = 0;
    const status = h('div', 'quiz-score', `0 / ${items.length} answered`);
    const finish = () => {
      batch.forEach((id) => gradeReview(id, !missed.has(id)));
      save(); refreshChrome();
      fill(status,
        h('p', null, h('b', null, `${batch.length - missed.size} / ${batch.length} topics solid`), missed.size ? ' — these come back tomorrow:' : ' — all pushed further out 🎉'),
        missed.size ? h('div', 'tlist', [...missed].map((id) => topicLink(id))) : null,
        due.length > batch.length ? h('button', { class: 'btn primary', onclick: pageReview }, `Next batch (${due.length - batch.length} more topics)`) : null,
        h('a', { class: 'btn ghost', href: '#/' }, '← Home'));
    };
    fill(main(),
      h('h1', null, '🔁 Review'),
      h('p', 'muted', `${batch.length} topic${batch.length > 1 ? 's' : ''} due` + (due.length > batch.length ? ` (${due.length - batch.length} more after this)` : '') + '. Get every question on a topic right and it waits longer before coming back.'),
      h('div', 'quiz', items.map(({ id, q }, i) => Question(q, `<b>Q${i + 1}.</b> <span class="muted small">${D.esc((topicMeta[id] || {}).title || id)}</span><br>`, (ok) => {
        if (!ok) missed.add(id);
        status.textContent = `${++answered} / ${items.length} answered`;
        if (answered === items.length) finish();
      })), status));
    window.scrollTo(0, 0);
  }
  function Quiz(topic) {
    const qs = topic.quiz || [];
    const box = h('div', 'quiz');
    const score = h('div', 'quiz-score');
    let answered = 0, right = 0;
    const finish = () => {
      score.innerHTML = `Score: <b>${right} / ${qs.length}</b>` + (right / qs.length >= 0.7 ? ' — passed ✓' : ' — review the lesson and retry');
      const q = (store.quiz[topic.id] = store.quiz[topic.id] || { best: 0 });
      q.last = right; q.total = qs.length; q.best = Math.max(q.best || 0, right); q.at = Date.now();
      if (right / qs.length >= 0.7 && !isDone(topic.id)) { store.done[topic.id] = Date.now(); refreshChrome(); }
      save();
    };
    qs.forEach((q, qi) => box.append(Question(q, `<b>Q${qi + 1}.</b> `, (ok) => {
      answered++; if (ok) right++;
      if (answered === qs.length) finish();
    })));
    const prev = store.quiz[topic.id];
    if (prev) score.textContent = `Best so far: ${prev.best} / ${prev.total}`;
    box.append(score, h('button', { class: 'btn ghost', onclick: (e) => e.target.closest('section').replaceChildren(h('h2', null, 'Quiz'), Quiz(topic)) }, '↺ Retry quiz'));
    return box;
  }

  // ================= PAGES =================
  const main = () => $('#main');
  const fill = (el, ...k) => el.replaceChildren(...k.flat().filter((x) => x !== null && x !== undefined && x !== false));

  function topicLink(id, extra) {
    const m = topicMeta[id];
    return h('a', { href: '#/topic/' + id, class: 'tlink' + (isDone(id) ? ' done' : '') }, h('span', 'chk', isDone(id) ? '✓' : '○'), m ? m.title : id, extra || null);
  }

  function currentDay() {
    if (store.plan.start) {
      const d = Math.floor((Date.now() - new Date(store.plan.start + 'T00:00').getTime()) / 864e5) + 1;
      return CUR.plan[Math.max(0, Math.min(CUR.plan.length - 1, d - 1))];
    }
    return CUR.plan.find((d) => d.topics.some((t) => !isDone(t))) || CUR.plan[CUR.plan.length - 1];
  }
  const mins = (ids) => ids.reduce((a, id) => a + ((D.topics[id] && D.topics[id].minutes) || 35), 0);

  function pageHome() {
    const total = CUR.allTopics.length, done = CUR.allTopics.filter((t) => isDone(t.id)).length;
    const qz = Object.values(store.quiz);
    const avg = qz.length ? Math.round((100 * qz.reduce((a, q) => a + q.best / q.total, 0)) / qz.length) : 0;
    const day = currentDay();
    const nextUp = day.topics.find((t) => !isDone(t)) || planOrder.find((t) => !isDone(t));
    const weak = Object.entries(store.quiz).filter(([, q]) => q.best / q.total < 0.7).map(([id]) => id);
    const missing = CUR.allTopics.filter((t) => !D.topics[t.id]).length;
    const dueN = dueTopics().length;
    fill(main(), 
      h('div', 'hero',
        h('div', null, h('h1', null, 'Learn DSA, step by step'), h('p', 'muted', 'Lessons, pseudocode, interactive visualizers, code in 3 languages, quizzes and curated practice — fully offline.')),
        h('div', 'stats',
          h('div', 'stat', h('b', null, `${done}/${total}`), h('span', null, 'topics done')),
          h('div', 'stat', h('b', null, Math.round((100 * done) / total) + '%'), h('span', null, 'complete')),
          h('div', 'stat', h('b', null, avg + '%'), h('span', null, 'avg quiz best')))),
      h('div', 'progress-bar', h('div', { style: `width:${(100 * done) / total}%` })),
      missing ? h('div', 'callout warn', `${missing} topics have no content file loaded yet.`) : null,
      dueN ? h('div', 'card today',
        h('div', 'today-h', h('span', 'badge', '🔁 Review'), h('h2', null, `${dueN} topic${dueN > 1 ? 's' : ''} due`), h('span', 'muted', `≈ ${Math.ceil(Math.min(dueN, MAX_TOPICS) * PER_TOPIC * 0.5)} min`)),
        h('p', 'muted', 'Quick questions from topics you finished, spaced out so they stick.'),
        h('a', { class: 'btn primary', href: '#/review' }, 'Start review')) : null,
      h('div', 'card today',
        h('div', 'today-h', h('span', 'badge', 'Day ' + day.day), h('h2', null, day.title), h('span', 'muted', `≈ ${Math.round(mins(day.topics) / 6) / 10} h`)),
        h('p', null, day.goal),
        h('div', 'tlist', day.topics.map((t) => topicLink(t))),
        nextUp ? h('a', { class: 'btn primary', href: '#/topic/' + nextUp }, (done ? 'Continue: ' : 'Start: ') + (topicMeta[nextUp] || {}).title) : h('b', null, '🎉 Everything done!'),
        h('a', { class: 'btn ghost', href: '#/plan' }, 'Full 21-day plan')),
      weak.length ? h('div', 'card', h('h3', null, 'Weak spots (quiz < 70%)'), h('div', 'tlist', weak.map((id) => topicLink(id)))) : null,
      h('h2', null, 'Chapters'),
      h('div', 'chapters', CUR.chapters.map((c) => {
        const d = c.topics.filter((t) => isDone(t.id)).length;
        return h('a', { class: 'card chapter', href: '#/topic/' + c.topics[0].id },
          h('h3', null, c.title), h('p', 'muted', c.blurb),
          h('div', 'progress-bar sm', h('div', { style: `width:${(100 * d) / c.topics.length}%` })),
          h('span', 'muted small', `${d}/${c.topics.length} topics`));
      })),
    );
  }

  function pagePlan() {
    const startIn = h('input', { type: 'date', value: store.plan.start || '' });
    startIn.onchange = () => { store.plan.start = startIn.value || undefined; save(); pagePlan(); };
    const cur = currentDay();
    fill(main(), 
      h('h1', null, '21-Day Study Plan'),
      h('p', 'muted', 'About 2–3 hours per day. Each day: read the lesson, play with the visualizer on your own inputs, type the code yourself, pass the quiz (≥70% marks the topic done), then solve 1–2 practice problems.'),
      h('label', 'field inline', h('span', null, 'Start date (sets "today"): '), startIn, store.plan.start ? h('button', { class: 'btn ghost', onclick: () => { delete store.plan.start; save(); pagePlan(); } }, 'clear') : null),
      h('div', 'plan', CUR.plan.map((d) => {
        const all = d.topics.every(isDone);
        return h('div', 'card day' + (all ? ' complete' : '') + (d === cur ? ' current' : ''),
          h('div', 'today-h', h('span', 'badge', 'Day ' + d.day), h('h3', null, d.title), h('span', 'muted small', `≈ ${Math.round(mins(d.topics) / 6) / 10} h`), all ? h('span', 'ok', '✓') : null),
          h('p', 'muted small', d.goal), h('div', 'tlist', d.topics.map((t) => topicLink(t))));
      })),
    );
  }

  function pageCheat() {
    const rows = [];
    for (const c of CUR.chapters) for (const tm of c.topics) {
      const t = D.topics[tm.id]; if (!t || !t.complexity) continue;
      t.complexity.forEach((r, i) => rows.push(h('tr', null, i === 0 ? h('td', { rowspan: t.complexity.length }, h('a', { href: '#/topic/' + t.id }, t.title)) : null, h('td', null, r.label || ''), h('td', { html: r.time || '' }), h('td', { html: r.space || '' }), h('td', { class: 'muted small', html: r.note || '' }))));
    }
    fill(main(), h('h1', null, 'Complexity Cheat Sheet'), h('table', 'cheat', h('tr', null, ['Topic', 'Case / Operation', 'Time', 'Space', 'Note'].map((x) => h('th', null, x))), rows));
  }

  // ---- glance card, story carousel helpers ----
  function cxChips(t) {
    return (t.complexity || []).slice(0, 4).map((r) => h('span', 'cx-chip', h('b', null, r.label), ' ', h('span', { html: r.time }), r.space ? h('span', { class: 'muted', html: ' · ' + r.space + ' space' }) : null));
  }
  function Glance(t) {
    const g = t.glance;
    if (!g) return h('p', 'muted', t.summary || '');
    return h('div', 'glance',
      h('div', 'gl-main',
        h('div', { class: 'gl-idea', html: g.idea }),
        g.analogy ? h('div', { class: 'gl-analogy', html: '<b>Think of it like:</b> ' + g.analogy }) : null,
        h('div', 'gl-h', 'The recipe'), h('ol', 'gl-steps', (g.steps || []).map((s) => h('li', { html: s }))),
        (t.story || []).length ? h('a', { class: 'btn ghost newbie', href: '#/topic/' + t.id + '/learn' }, '🐣 New to this? 2-minute walkthrough →') : null),
      h('div', 'gl-side',
        h('div', 'gl-h', '🎯 Reach for it when'), h('ul', null, (g.when || []).map((s) => h('li', { html: s }))),
        h('div', 'gl-h', '⏱ Cost'), h('div', 'cx', cxChips(t)),
        h('div', 'gl-h', '⚠ Watch out'), h('ul', null, (g.gotchas || []).map((s) => h('li', { html: s })))));
  }

  let activeCarousel = null;
  function Story(t) {
    const cards = t.story || [];
    if (!cards.length) return h('p', 'muted', 'No walkthrough yet — see Deep dive.');
    let i = 0;
    const body = h('div', 'story-card'), dots = h('div', 'dots');
    const prev = h('button', 'btn', '← Back'), next = h('button', 'btn primary', 'Next →');
    const draw = () => {
      const c = cards[i];
      body.replaceChildren(h('div', 'story-n', `${i + 1} / ${cards.length}`), h('h2', null, c.title), h('div', { class: 'prose story-text', html: c.html }));
      dots.replaceChildren(...cards.map((_, j) => h('span', { class: 'dot' + (j === i ? ' on' : j < i ? ' seen' : ''), onclick: () => { i = j; draw(); } })));
      prev.disabled = i === 0;
      next.textContent = i === cards.length - 1 ? 'Now watch it run ▶' : 'Next →';
    };
    prev.onclick = () => { if (i > 0) { i--; draw(); } };
    next.onclick = () => { if (i < cards.length - 1) { i++; draw(); } else location.hash = '#/topic/' + t.id + '/overview'; };
    activeCarousel = { step: (d) => { i = Math.max(0, Math.min(cards.length - 1, i + d)); draw(); } };
    draw();
    return h('div', 'story', body, h('div', 'story-nav', prev, dots, next), h('p', 'muted small', 'Tip: use ← → keys.'));
  }

  const TABS = [['overview', '⚡ Overview'], ['learn', '📖 Learn'], ['code', '‹/› Code'], ['quiz', '✓ Quiz'], ['practice', '🏋 Practice'], ['deep', '🔬 Deep dive'], ['notes', '📝 Notes']];

  function pageTopic(id, tab) {
    const t = D.topics[id], m = topicMeta[id];
    activePlayer = null; activeCarousel = null;
    if (!t) { fill(main(), h('h1', null, m ? m.title : id), h('div', 'callout warn', 'Content for this topic is not available (content/' + (m ? m.unit : '?') + '.js missing or failed to load).')); return; }
    if (!TABS.some((x) => x[0] === tab)) tab = 'overview';
    const ch = chapterOf(id), day = dayOf(id);
    const pi = planOrder.indexOf(id);
    const prev = planOrder[pi - 1], next = planOrder[pi + 1];
    const doneBtn = h('button', { class: 'btn ' + (isDone(id) ? 'ok' : 'primary') }, isDone(id) ? '✓ Completed' : 'Mark complete');
    doneBtn.onclick = () => { if (isDone(id)) delete store.done[id]; else store.done[id] = Date.now(); save(); refreshChrome(); pageTopic(id, tab); };

    let body = [];
    if (tab === 'overview') {
      const vizzes = [].concat(t.viz || []);
      const vizHost = h('div'), vizTabs = h('div', 'tabs');
      const showViz = (i) => { vizHost.replaceChildren(Player(t, vizzes[i])); vizTabs.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', i === j)); };
      if (vizzes.length > 1) vizzes.forEach((v, i) => vizTabs.append(h('button', { onclick: () => showViz(i) }, v.title || 'Viz ' + (i + 1))));
      body = [Glance(t),
        h('div', 'viz-h', h('h2', null, '▶ See it run'), h('span', 'muted small', 'Edit the input → Run. Space = play/pause, ← → = step.')),
        vizTabs, vizHost];
      if (vizzes.length) setTimeout(() => showViz(0));
    } else if (tab === 'learn') body = [Story(t)];
    else if (tab === 'code') body = [
      h('div', 'two-col', h('div', null, h('h3', null, 'Pseudocode'), h('pre', 'code pseudo-static', (t.pseudocode || []).join('\n'))), h('div', null, h('h3', null, 'Implementation'), codeBlock(t.code))),
      h('h3', null, 'Complexity'),
      h('table', 'cheat', h('tr', null, ['Case / Operation', 'Time', 'Space', 'Note'].map((x) => h('th', null, x))), (t.complexity || []).map((r) => h('tr', null, h('td', null, r.label || ''), h('td', { html: r.time || '' }), h('td', { html: r.space || '' }), h('td', { class: 'muted small', html: r.note || '' })))),
      t.complexityNote ? h('div', { class: 'prose', html: t.complexityNote }) : null];
    else if (tab === 'quiz') body = [h('h2', null, 'Quiz'), Quiz(t)];
    else if (tab === 'practice') body = [h('p', 'muted small', 'Links open LeetCode / other judges (needs internet). Tick when solved.'),
      h('table', 'cheat problems', (t.problems || []).map((p, i) => {
        const k = id + '#' + i;
        const cb = h('input', { type: 'checkbox', checked: !!store.problems[k] });
        cb.onchange = () => { if (cb.checked) store.problems[k] = 1; else delete store.problems[k]; save(); };
        return h('tr', null, h('td', null, cb), h('td', null, h('a', { href: p.url, target: '_blank', rel: 'noopener' }, p.title)), h('td', null, h('span', 'diff ' + (p.difficulty || '').toLowerCase(), p.difficulty || '')), h('td', { class: 'muted small', html: p.note || '' }));
      }))];
    else if (tab === 'deep') body = [h('p', 'muted small', 'The full reference: proofs, edge cases, variants and interview tips. Click a heading to fold it.'),
      ...(t.lesson || []).map((p) => h('details', { class: 'deep-part', open: true }, h('summary', null, p.h || ''), h('div', { class: 'prose', html: p.html || '' }))),
      (t.takeaways || []).length ? h('div', 'callout takeaways', h('b', null, 'Key takeaways'), h('ul', null, t.takeaways.map((x) => h('li', { html: x })))) : null];
    else if (tab === 'notes') {
      const notes = h('textarea', { class: 'notes', rows: 12, placeholder: 'Your notes for this topic (saved automatically)…' });
      notes.value = store.notes[id] || '';
      notes.oninput = () => { store.notes[id] = notes.value; save(); };
      body = [notes];
    }

    fill(main(),
      h('div', 'crumbs', h('a', { href: '#/' }, 'Home'), ' / ', ch ? ch.title : '', day ? h('span', 'badge sm', 'Day ' + day.day) : null),
      h('div', 'topic-h',
        h('div', null, h('h1', null, t.title),
          h('div', 'meta', h('span', 'pill ' + (t.level || ''), t.level || ''), h('span', 'pill', '⏱ ' + (t.minutes || 35) + ' min'),
            (t.prereqs || []).length ? h('span', 'muted small', 'Needs: ', ...t.prereqs.map((p) => h('a', { href: '#/topic/' + p, class: 'pre' }, (topicMeta[p] || {}).title || p))) : null)),
        doneBtn),
      h('nav', 'topic-tabs', TABS.map(([k, label]) => h('a', { href: '#/topic/' + id + '/' + k, class: k === tab ? 'on' : '' }, label))),
      h('section', 'tab-body tab-' + tab, ...body.filter(Boolean)),
      h('div', 'pager', prev ? h('a', { class: 'btn ghost', href: '#/topic/' + prev }, '← ' + topicMeta[prev].title) : h('span'), next ? h('a', { class: 'btn primary', href: '#/topic/' + next }, topicMeta[next].title + ' →') : h('span')),
    );
    window.scrollTo(0, 0);
  }

  // ================= SIDEBAR / CHROME =================
  function sidebar() {
    const n = dueTopics().length, rl = $('#review-link');
    if (rl) rl.textContent = n ? `Review (${n})` : 'Review';
    const q = ($('#search') || {}).value || '';
    const list = $('#toc');
    const cur = location.hash.split('/')[2];
    const ql = q.toLowerCase();
    list.replaceChildren(...CUR.chapters.map((c) => {
      const items = c.topics.filter((t) => !ql || (t.title + ' ' + ((D.topics[t.id] || {}).tags || []).join(' ')).toLowerCase().includes(ql));
      if (!items.length) return '';
      const d = c.topics.filter((t) => isDone(t.id)).length;
      const det = h('details', { open: !!ql || c.topics.some((t) => t.id === cur) || undefined }, h('summary', null, c.title, h('span', 'muted small', ` ${d}/${c.topics.length}`)),
        items.map((t) => h('a', { href: '#/topic/' + t.id, class: (t.id === cur ? 'active ' : '') + (isDone(t.id) ? 'done' : '') }, h('span', 'chk', isDone(t.id) ? '✓' : '○'), t.title)));
      return det;
    }));
  }
  function refreshChrome() { sidebar(); }

  function route() {
    const [, page, arg, sub] = (location.hash || '#/').split('/');
    activePlayer = null; activeCarousel = null;
    if (page === 'topic' && arg) pageTopic(arg, sub);
    else if (page === 'plan') pagePlan();
    else if (page === 'cheatsheet') pageCheat();
    else if (page === 'review') pageReview();
    else pageHome();
    sidebar();
    document.body.classList.remove('nav-open');
  }

  function init() {
    $('#search').addEventListener('input', sidebar);
    $('#theme').onclick = () => { store.theme = store.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = store.theme; save(); };
    $('#menu').onclick = () => document.body.classList.toggle('nav-open');
    $('#export').onclick = () => {
      const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(store, null, 1)], { type: 'application/json' })), download: 'dsa-progress.json' });
      a.click();
    };
    $('#import').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { Object.assign(store, JSON.parse(await f.text())); save(); route(); } catch (x) { alert('Invalid file'); }
    };
    window.addEventListener('hashchange', route);
    route();
  }
  init();
})();
