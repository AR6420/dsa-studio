#!/usr/bin/env node
// Validate content units.   node tools/check.js <unit|path> [...]   |   node tools/check.js --all
// Checks schema, HTML sanity, runs every visualizer (defaults, presets, random, ds ops) and validates frames,
// and executes each Python snippet. Exit code 1 on any error.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
require(path.join(ROOT, 'js/core.js'));
require(path.join(ROOT, 'js/curriculum.js'));
const D = globalThis.DSA;
const CUR = D.curriculum;
const allIds = new Set(CUR.allTopics.map((t) => t.id));
const LEVELS = ['beginner', 'intermediate', 'advanced'];
const INPUT_TYPES = ['numbers', 'number', 'string', 'text', 'edges'];

let args = process.argv.slice(2);
const noPy = args.includes('--no-python');
args = args.filter((a) => a !== '--no-python');
const units = args.includes('--all') ? CUR.units : args.map((a) => path.basename(a, '.js'));
if (!units.length) { console.log('usage: node tools/check.js <unit> | --all [--no-python]'); process.exit(2); }

let totalErr = 0, totalWarn = 0;
for (const unit of units) checkUnit(unit);
console.log(`\n${totalErr ? '✗' : '✓'} ${totalErr} error(s), ${totalWarn} warning(s)`);
process.exit(totalErr ? 1 : 0);

function checkUnit(unit) {
  const errs = [], warns = [];
  const E = (m) => errs.push(m), W = (m) => warns.push(m);
  const file = path.join(ROOT, 'content', unit + '.js');
  const expected = CUR.allTopics.filter((t) => t.unit === unit).map((t) => t.id);
  console.log(`\n=== ${unit} (${expected.length} topics expected) ===`);
  if (!fs.existsSync(file)) { E('missing file ' + file); return report(); }
  const before = new Set(Object.keys(D.topics));
  try { vm.runInThisContext(fs.readFileSync(file, 'utf8'), { filename: file }); }
  catch (e) { E('file failed to load: ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | ')); return report(); }
  const added = Object.keys(D.topics).filter((id) => !before.has(id));
  for (const id of expected) if (!added.includes(id)) E(`topic "${id}" not registered`);
  for (const id of added) if (!expected.includes(id)) E(`topic "${id}" registered but belongs to another unit / not in curriculum`);
  for (const id of added) checkTopic(D.topics[id], (m) => E(`[${id}] ${m}`), (m) => W(`[${id}] ${m}`));
  return report();

  function report() {
    errs.slice(0, 60).forEach((m) => console.log('  ERROR ' + m));
    if (errs.length > 60) console.log(`  ... ${errs.length - 60} more errors`);
    warns.slice(0, 30).forEach((m) => console.log('  warn  ' + m));
    if (!errs.length) console.log(`  ok (${added ? added.length : 0} topics)`);
    totalErr += errs.length; totalWarn += warns.length;
  }
}

function htmlIssues(s) {
  const out = [];
  if (typeof s !== 'string') return out;
  const bad = s.match(/<(?![a-zA-Z\/!])/);
  if (bad) out.push('unescaped "<" (use &lt;) near: ' + JSON.stringify(s.slice(Math.max(0, bad.index - 25), bad.index + 25)));
  for (const tag of ['table', 'tr', 'ul', 'ol', 'div', 'pre', 'code', 'b', 'i', 'span', 'sub', 'sup', 'svg']) {
    const open = (s.match(new RegExp(`<${tag}[\\s>]`, 'g')) || []).length, close = (s.match(new RegExp(`</${tag}>`, 'g')) || []).length;
    if (open !== close) out.push(`unbalanced <${tag}>: ${open} open vs ${close} close`);
  }
  return out;
}

function checkTopic(t, E, W) {
  const str = (v) => typeof v === 'string' && v.trim().length > 0;
  const html = (where, s) => htmlIssues(s).forEach((m) => E(`${where}: ${m}`));
  if (!str(t.title)) E('title missing');
  const meta = CUR.allTopics.find((m) => m.id === t.id);
  if (meta && t.title !== meta.title) W(`title "${t.title}" differs from curriculum "${meta.title}"`);
  if (!LEVELS.includes(t.level)) E('level must be one of ' + LEVELS);
  if (typeof t.minutes !== 'number') E('minutes must be a number');
  if (!str(t.summary)) E('summary missing');
  (t.prereqs || []).forEach((p) => { if (!allIds.has(p)) E('unknown prereq ' + p); });
  if (!Array.isArray(t.lesson) || t.lesson.length < 3) E('lesson needs >= 3 sections');
  (t.lesson || []).forEach((p, i) => { if (!str(p.html)) E(`lesson[${i}].html empty`); html(`lesson[${i}]`, p.html); });
  const lessonLen = (t.lesson || []).reduce((a, p) => a + (p.html || '').replace(/<[^>]+>/g, '').length, 0);
  if (lessonLen < 1500) W(`lesson text is short (${lessonLen} chars)`);
  if (!Array.isArray(t.takeaways) || t.takeaways.length < 3) E('takeaways needs >= 3');
  (t.takeaways || []).forEach((x, i) => html(`takeaways[${i}]`, x));
  if (!Array.isArray(t.pseudocode) || t.pseudocode.length < 3 || !t.pseudocode.every((l) => typeof l === 'string')) E('pseudocode must be >= 3 strings');
  for (const l of ['python', 'java', 'cpp']) if (!t.code || !str(t.code[l])) E(`code.${l} missing`);
  if (!Array.isArray(t.complexity) || !t.complexity.length) E('complexity rows missing');
  (t.complexity || []).forEach((r, i) => { if (!str(r.label) || !str(r.time) || !str(r.space)) E(`complexity[${i}] needs label/time/space`); html(`complexity[${i}].note`, r.note); });
  html('complexityNote', t.complexityNote);
  if (!Array.isArray(t.quiz) || t.quiz.length < 5) E('quiz needs >= 5 questions');
  (t.quiz || []).forEach((q, i) => {
    if (!str(q.q) || !Array.isArray(q.options) || q.options.length < 3) E(`quiz[${i}] needs q and >= 3 options`);
    else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) E(`quiz[${i}].answer out of range`);
    if (!str(q.explain)) E(`quiz[${i}].explain missing`);
    [q.q, q.explain, ...(q.options || [])].forEach((s) => html(`quiz[${i}]`, s));
  });
  if (t.quiz && t.quiz.length >= 4) {
    const dist = {}; t.quiz.forEach((q) => (dist[q.answer] = (dist[q.answer] || 0) + 1));
    if (Math.max(...Object.values(dist)) > Math.ceil(t.quiz.length * 0.6)) W('quiz answers are not well distributed across option positions');
  }
  if (!Array.isArray(t.problems) || t.problems.length < 3) E('problems needs >= 3');
  (t.problems || []).forEach((p, i) => {
    if (!str(p.title) || !/^https:\/\//.test(p.url || '')) E(`problems[${i}] needs title and https url`);
    if (!['Easy', 'Medium', 'Hard'].includes(p.difficulty)) E(`problems[${i}].difficulty must be Easy|Medium|Hard`);
  });
  // v2: beginner glance card + story cards (short, plain language)
  const words = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').split(/\s+/).filter(Boolean).length;
  const g = t.glance;
  if (!g) E('glance missing');
  else {
    if (!str(g.idea) || words(g.idea) > 40) E(`glance.idea required, <= 40 words (has ${words(g.idea)})`);
    if (!str(g.analogy) || words(g.analogy) > 30) E(`glance.analogy required, <= 30 words (has ${words(g.analogy)})`);
    [['steps', 3, 7], ['when', 2, 4], ['gotchas', 2, 4]].forEach(([k, lo, hi]) => {
      const a = g[k];
      if (!Array.isArray(a) || a.length < lo || a.length > hi) E(`glance.${k} needs ${lo}-${hi} items`);
      else a.forEach((x, i) => { if (words(x) > 30) E(`glance.${k}[${i}] > 30 words (${words(x)})`); });
    });
    [g.idea, g.analogy, ...(g.steps || []), ...(g.when || []), ...(g.gotchas || [])].forEach((x) => html('glance', x));
  }
  if (!Array.isArray(t.story) || t.story.length < 4 || t.story.length > 7) E('story needs 4-7 cards');
  (t.story || []).forEach((c, i) => {
    if (!str(c.title) || words(c.title) > 8) E(`story[${i}].title required, <= 8 words`);
    if (!str(c.html)) E(`story[${i}].html empty`);
    else if (words(c.html) > 90) E(`story[${i}] too long: ${words(c.html)} words (max 90)`);
    html(`story[${i}]`, c.html);
  });

  const vizzes = [].concat(t.viz || []);
  if (!vizzes.length) E('needs at least one viz');
  vizzes.forEach((v, i) => {
    if (!v.legend) W(`viz[${i}] has no legend`);
    else for (const [k, val] of Object.entries(v.legend)) { if (!D.STATES.includes(k)) E(`viz[${i}].legend unknown state ${k}`); if (!str(val) || words(val) > 8) E(`viz[${i}].legend.${k} must be <= 8 words`); }
  });
  vizzes.forEach((v, i) => checkViz(t, v, (m) => E(`viz[${i}] ${v.title || ''}: ${m}`), (m) => W(`viz[${i}]: ${m}`)));
  if (!noPy && t.code && str(t.code.python)) {
    const r = spawnSync('python', ['-I', '-c', 'import sys;exec(compile(sys.stdin.read(),"snippet","exec"),{"__name__":"__main__"})'], { input: t.code.python, timeout: 10000, encoding: 'utf8' });
    if (r.status !== 0) E('python snippet failed: ' + ((r.stderr || r.error || '') + '').trim().split('\n').slice(-3).join(' | '));
  }
}

function checkViz(t, v, E, W) {
  (v.inputs || []).forEach((s) => {
    if (!s.name || !INPUT_TYPES.includes(s.type)) E(`input ${s.name} has bad type ${s.type}`);
    if (s.default === undefined) E(`input ${s.name} has no default`);
  });
  const pseudo = v.pseudocode || t.pseudocode || [];
  const run = (label, fn) => {
    const t0 = Date.now();
    let frames;
    try { frames = fn(); } catch (e) { E(`${label} threw: ${e && e.message}`); return null; }
    if (Date.now() - t0 > 1500) W(`${label} slow (${Date.now() - t0} ms)`);
    return frames;
  };
  const checkFrames = (label, frames, pseudoLines, minFrames = 2) => {
    if (!frames) return;
    if (frames.length < minFrames) E(`${label}: only ${frames.length} frame(s)`);
    frames.forEach((f, k) => {
      const where = `${label} frame ${k}`;
      if (!f || !Array.isArray(f.views) || !f.views.length) return E(`${where}: views must be a non-empty array`);
      if (f.msg !== undefined && typeof f.msg !== 'string') E(`${where}: msg must be string`);
      if (typeof f.msg === 'string') htmlIssues(f.msg).forEach((m) => E(`${where} msg: ${m}`));
      for (const ln of [].concat(f.line ?? [])) if (!Number.isInteger(ln) || ln < 1 || ln > pseudoLines.length) E(`${where}: line ${ln} outside pseudocode (1..${pseudoLines.length})`);
      if (f.vars && typeof f.vars !== 'object') E(`${where}: vars must be an object`);
      f.views.forEach((view, vi) => checkView(view, (m) => E(`${where} view ${vi}: ${m}`)));
    });
  };
  const inputSets = [['defaults', undefined]];
  (v.presets || []).forEach((p) => inputSets.push(['preset ' + p.label, p.values]));
  if (v.random) for (let k = 0; k < 6; k++) { try { inputSets.push(['random#' + k, v.random()]); } catch (e) { E('random() threw: ' + e.message); } }
  if (v.mode === 'ds') {
    if (typeof v.init !== 'function' || typeof v.render !== 'function' || !Array.isArray(v.ops) || !v.ops.length) return E('ds mode needs init, render, ops');
    for (const [label, raws] of inputSets) {
      let state;
      try { state = v.init(D.parseInputs(v.inputs, raws)); } catch (e) { E(`${label} init threw: ${e.message}`); continue; }
      checkFrames(label + ' render', [structuredClone(v.render(state))], pseudo, 1);
      let ok = 0, fail = 0;
      for (let round = 0; round < 8; round++) for (const op of v.ops) {
        const raw = op.arg ? (round === 0 ? op.arg.default : String(D.util.randInt(1, 60))) : undefined;
        const backup = structuredClone(state);
        try {
          const a = op.arg ? D.parseInput(op.arg, raw) : undefined;
          const fr = D.collect(op.run(state, a));
          fr.push(structuredClone(v.render(state)));
          checkFrames(`${label} op ${op.label}(${raw ?? ''}) r${round}`, fr, op.pseudocode || pseudo, 1);
          ok++;
        } catch (e) { state = backup; fail++; if (round === 0) E(`${label} op ${op.label}(${raw ?? ''}) threw: ${e.message}`); }
      }
      if (!ok) E(`${label}: every op call failed`);
    }
  } else {
    if (typeof v.run !== 'function') return E('run must be a generator function');
    for (const [label, raws] of inputSets) {
      const frames = run(label, () => D.collect(v.run(D.parseInputs(v.inputs, raws))));
      checkFrames(label, frames, pseudo);
    }
  }
}

function checkView(v, E) {
  if (!v || !D.VIEW_KINDS.includes(v.kind)) return E('bad kind ' + (v && v.kind));
  const states = (obj, name) => { if (obj) for (const [k, s] of Object.entries(obj)) if (s && !D.STATES.includes(s)) E(`${name}[${k}] unknown state "${s}"`); };
  const isArr = Array.isArray;
  switch (v.kind) {
    case 'array': case 'stack': case 'queue':
      if (!isArr(v.items)) E('items must be an array');
      states(v.states, 'states');
      (v.ranges || []).forEach((r) => { if (!Number.isInteger(r.from) || !Number.isInteger(r.to)) E('range needs integer from/to'); if (r.state && !D.STATES.includes(r.state)) E('range state ' + r.state); });
      if (v.style === 'bars' && isArr(v.items) && v.items.some((x) => x !== null && typeof x !== 'number')) E('bars style needs numeric items');
      break;
    case 'grid':
      if (!isArr(v.cells) || !v.cells.every(isArr)) E('cells must be a 2D array');
      states(v.states, 'states');
      if (v.states) for (const k of Object.keys(v.states)) if (!/^\d+,\d+$/.test(k)) E(`grid state key "${k}" must be "r,c"`);
      break;
    case 'graph': {
      if (!isArr(v.nodes) || !isArr(v.edges)) { E('graph needs nodes[] and edges[]'); break; }
      const ids = new Set(v.nodes.map((n) => n.id));
      if (ids.size !== v.nodes.length) E('duplicate node ids');
      v.nodes.forEach((n) => { if ((n.x !== undefined && (n.x < 0 || n.x > 100)) || (n.y !== undefined && (n.y < 0 || n.y > 100))) E(`node ${n.id} x/y must be within 0..100`); });
      v.edges.forEach((e) => { if (!ids.has(e.from) || !ids.has(e.to)) E(`edge ${e.from}-${e.to} references unknown node`); });
      states(v.nodeStates, 'nodeStates'); states(v.edgeStates, 'edgeStates');
      break;
    }
    case 'tree': {
      if (v.root === undefined) { E('tree needs root (or null)'); break; }
      const seen = new Set();
      const walk = (n, d) => {
        if (!n) return;
        if (d > 40) return E('tree too deep / cyclic');
        if (n.id !== undefined) { if (seen.has(n.id)) E('duplicate tree node id ' + n.id); seen.add(n.id); }
        const kids = isArr(n.children) ? n.children : [n.left, n.right];
        kids.forEach((k) => walk(k, d + 1));
      };
      walk(v.root, 0);
      states(v.states, 'states'); states(v.edgeStates, 'edgeStates');
      break;
    }
    case 'list': {
      if (!isArr(v.nodes)) { E('list needs nodes[]'); break; }
      const ids = new Set(v.nodes.map((n) => String(n.id)));
      for (const [a, b] of Object.entries(v.next || {})) if (!ids.has(a)) E(`next from unknown node ${a}`); else if (b !== null && !ids.has(String(b))) E(`next ${a}->${b} unknown target`);
      states(v.states, 'states');
      break;
    }
    case 'hash':
      if (!isArr(v.buckets) || !v.buckets.every(isArr)) E('buckets must be array of arrays');
      states(v.states, 'states');
      break;
    case 'kv':
      if (!v.data || typeof v.data !== 'object') E('kv needs data object or [[k,v]] array');
      states(v.states, 'states');
      break;
    case 'plot':
      if (!isArr(v.series) || !v.series.every((s) => isArr(s.points))) E('plot needs series[].points');
      break;
    case 'text':
      if (typeof v.html !== 'string') E('text needs html');
      else htmlIssues(v.html).forEach((m) => E('text html: ' + m));
      break;
  }
}
