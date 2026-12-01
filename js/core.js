// Core (no DOM): topic registry, input parsing, frame collection, helpers.
// Loaded by the browser app AND by tools/check.js under Node.
(function (root) {
  const DSA = (root.DSA = root.DSA || {});
  DSA.topics = DSA.topics || {};

  DSA.topic = function (t) {
    if (!t || !t.id) throw new Error('topic needs an id');
    if (DSA.topics[t.id]) throw new Error('duplicate topic id: ' + t.id);
    DSA.topics[t.id] = t;
  };

  // Allowed state names for any view (colors defined in app.css as .s-<name>)
  DSA.STATES = ['current', 'compare', 'swap', 'done', 'found', 'pivot', 'visited', 'frontier', 'dim', 'error', 'path', 'special'];
  DSA.VIEW_KINDS = ['array', 'grid', 'graph', 'tree', 'list', 'stack', 'queue', 'hash', 'kv', 'plot', 'text'];

  // ---------- input parsing ----------
  DSA.parse = {
    numbers(s) {
      const t = String(s).trim();
      if (!t) return [];
      return t.split(/[\s,]+/).filter(Boolean).map((x) => {
        const n = Number(x);
        if (!Number.isFinite(n)) throw new Error('Not a number: "' + x + '"');
        return n;
      });
    },
    number(s) {
      const n = Number(String(s).trim());
      if (!Number.isFinite(n)) throw new Error('Not a number: "' + s + '"');
      return n;
    },
    // "A-B 4, B-C, C>D 2"  ->  [{from:'A',to:'B',w:4}, ...]   ("-" or ">" separator; weight optional)
    edges(s) {
      return String(s).split(/[,\n;]+/).map((x) => x.trim()).filter(Boolean).map((e) => {
        const m = e.match(/^(\w+)\s*(?:->|-|>)\s*(\w+)(?:\s*[:\s]\s*(-?\d+(?:\.\d+)?))?$/);
        if (!m) throw new Error('Bad edge: "' + e + '" (use A-B 4)');
        return { from: m[1], to: m[2], w: m[3] === undefined ? 1 : Number(m[3]) };
      });
    },
  };

  DSA.parseInput = function (spec, raw) {
    const v = raw === undefined ? spec.default : raw;
    switch (spec.type) {
      case 'numbers': return DSA.parse.numbers(v);
      case 'number': return DSA.parse.number(v);
      case 'edges': return DSA.parse.edges(v);
      default: return String(v); // 'string' | 'text'
    }
  };

  DSA.parseInputs = function (specs, raws) {
    const out = {};
    (specs || []).forEach((s) => { out[s.name] = DSA.parseInput(s, raws ? raws[s.name] : undefined); });
    return out;
  };

  // Run a generator, deep-cloning every yielded frame (so algorithms may yield live references).
  DSA.MAX_FRAMES = 3000;
  DSA.collect = function (gen) {
    const frames = [];
    for (const f of gen) {
      frames.push(structuredClone(f));
      if (frames.length > DSA.MAX_FRAMES) throw new Error('Too many steps (>' + DSA.MAX_FRAMES + '). Use a smaller input.');
    }
    return frames;
  };

  // Escape user-provided text before putting it in msg/html strings.
  DSA.esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- helpers for content authors ----------
  DSA.util = {
    randInt: (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1)),
    randArray(n, lo = 1, hi = 99) { return Array.from({ length: n }, () => DSA.util.randInt(lo, hi)); },
    randDistinct(n, lo = 1, hi = 99) {
      const s = new Set();
      while (s.size < n) s.add(DSA.util.randInt(lo, hi));
      return [...s];
    },
    shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    range: (n) => Array.from({ length: n }, (_, i) => i),
    // states object marking every index in [from,to] with state
    mark(states, from, to, state) { for (let i = from; i <= to; i++) states[i] = state; return states; },
  };

  // Node positions on a circle, in the 0..100 coordinate space graph views use.
  DSA.layout = {
    circle(ids, cx = 50, cy = 50, r = 40) {
      const pos = {};
      ids.forEach((id, i) => {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / ids.length;
        pos[id] = { x: +(cx + r * Math.cos(a)).toFixed(1), y: +(cy + r * Math.sin(a)).toFixed(1) };
      });
      return pos;
    },
    // nodes for a graph view from ids, using circle layout
    nodes(ids) { const p = DSA.layout.circle(ids); return ids.map((id) => ({ id, label: String(id), x: p[id].x, y: p[id].y })); },
  };
})(typeof window !== 'undefined' ? window : globalThis);
