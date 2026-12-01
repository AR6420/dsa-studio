#!/usr/bin/env node
// Compile and run every Java and C++ snippet. Needs javac/java and g++ on PATH.
// Usage: node tools/compile.js [java|cpp] [topic-id ...]
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
global.window = global;
vm.runInThisContext(fs.readFileSync(path.join(root, 'js/core.js'), 'utf8'));
for (const f of fs.readdirSync(path.join(root, 'content')).sort())
  vm.runInThisContext(fs.readFileSync(path.join(root, 'content', f), 'utf8'), { filename: f });

const args = process.argv.slice(2);
const langs = args.filter((a) => a === 'java' || a === 'cpp');
const ids = args.filter((a) => a !== 'java' && a !== 'cpp');
const topics = Object.values(DSA.topics).filter((t) => !ids.length || ids.includes(t.id));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dsa-compile-'));
const run = (cmd, a, cwd) => spawnSync(cmd, a, { cwd, encoding: 'utf8', timeout: 60000 });
const tail = (s) => (s || '').trim().split('\n').slice(0, 15).join('\n');

let fails = 0;
function check(id, lang, step, r) {
  if (r.status === 0) return true;
  fails++;
  console.log(`✗ ${id} [${lang}] ${step} failed${r.error ? ': ' + r.error.message : ''}\n${tail(r.stderr || r.stdout)}\n`);
  return false;
}

for (const t of topics) {
  if (!langs.length || langs.includes('java')) {
    const src = t.code.java;
    // File must be named after the public class (if any); run the top-level class that holds main().
    const pub = (src.match(/^public\s+(?:final\s+)?class\s+(\w+)/m) || [])[1];
    const mainAt = src.search(/static\s+void\s+main\s*\(/);
    const tops = [...src.matchAll(/^(?:public\s+)?(?:final\s+)?class\s+(\w+)/gm)].filter((m) => m.index < mainAt);
    const cls = tops.length ? tops[tops.length - 1][1] : pub || 'Main';
    const file = (pub || cls) + '.java';
    const dir = path.join(tmp, 'java', t.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, file), src);
    if (check(t.id, 'java', 'compile', run('javac', ['-encoding', 'UTF-8', '-d', '.', file], dir)))
      check(t.id, 'java', 'run', run('java', ['-cp', '.', cls], dir));
  }
  if (!langs.length || langs.includes('cpp')) {
    const dir = path.join(tmp, 'cpp', t.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'main.cpp'), t.code.cpp);
    if (check(t.id, 'cpp', 'compile', run('g++', ['-std=c++17', '-O1', '-Wall', '-o', 'main', 'main.cpp'], dir)))
      check(t.id, 'cpp', 'run', run(path.join(dir, 'main'), [], dir));
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `✗ ${fails} failure(s)` : `✓ ${topics.length} topics compiled and ran`);
process.exit(fails ? 1 : 0);
