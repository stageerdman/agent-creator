// The arc after Create on /new: updates/2026-11-30 CREATING-A-SOUL, 02-merlin-magic.md M1, M2, W4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { faceFiles, gatheredFiles, WHOLE_WAIT } from './left-side.js';
import { afterCreate, agentHref, handOver, nameArrives, nameTyped, oneMoment, lightOnce, keepUnsent, takeUnsent, PANEL_AT, FACE_AT, HAND_AT, HAND_AT_STILL, LIT_MS } from './new-agent.js';

const run = reduced => {
  const at = [], calls = { close: 0, notice: 0, go: [] };
  handOver({
    id: 'a b', reduced,
    later: (fn, ms) => at.push({ fn, ms }),
    closePanel: () => calls.close++, notice: () => calls.notice++, go: h => calls.go.push(h),
  });
  at.sort((x, y) => x.ms - y.ms).forEach(x => x.fn());
  return { at: at.map(x => x.ms), calls };
};

test('M2. after an ok save: panel at 400, one face flash at 620, the hand-over at 1700', () => {
  assert.deepEqual([PANEL_AT, FACE_AT, HAND_AT, HAND_AT_STILL, LIT_MS], [400, 620, 1700, 1200, 1020]);
  const { at, calls } = run(false);
  assert.deepEqual(at, [400, 620, 1700]);
  assert.equal(calls.close, 1);
  assert.equal(calls.notice, 1, 'exactly one flash');
  assert.deepEqual(calls.go, ['/agents/a%20b']);
  assert.ok(FACE_AT + LIT_MS < HAND_AT, 'the flash has faded before the page changes');
});

test('M2. Reduce Motion: no flash, the panel still steps aside, the hand-over at 1200', () => {
  const { at, calls } = run(true);
  assert.deepEqual(at, [400, 1200]);
  assert.equal(calls.notice, 0);
  assert.deepEqual(calls.go, ['/agents/a%20b']);
  assert.deepEqual(afterCreate(true), { panel: 400, face: null, go: 1200 });
  assert.equal(agentHref('x/y'), '/agents/x%2Fy');
});

test('M2. the hand-over runs only from an ok Create, never on load, never after a failed save', async () => {
  const src = await readFile(new URL('./left-side.js', import.meta.url), 'utf8');
  assert.equal(src.match(/handOver\(/g).length, 1, 'one call site');
  const keep = src.slice(src.indexOf('async function keep('));
  const body = keep.slice(0, keep.indexOf('\n  }\n'));
  const ok = body.indexOf("line('sketcher', 'Created. You can keep changing it.')");
  const fail = body.indexOf("line('sketcher err', 'Couldn’t create it. Try again.'); return; }");
  assert.ok(ok > 0 && fail > ok && body.indexOf('handOver(') > fail, 'after the ok line, and the failed save returns first');
  const start = src.slice(src.indexOf('function start('), src.indexOf('/* ---- the handle ---- */'));
  assert.ok(!/handOver|location|go\(/.test(start), 'a load of /new?agent=id never hands over');
  assert.ok(/changedWhileOpen = false; heldWhole = false; closePanel\(\)/.test(body), 'closing here adds no second flash');
});

test('M1. the name lights once: from Untitled to a real name, through a turn, never while editing', () => {
  const s = {};
  assert.equal(nameArrives(s, 'a', { before: 'Untitled', after: 'Clara', viaTurn: false }), false, 'a hand rename never lights');
  assert.equal(s['left.named.a'], undefined);
  assert.equal(nameArrives(s, 'a', { before: 'Untitled', after: 'Clara', viaTurn: true, focused: true }), false, 'not while #name has focus');
  assert.equal(nameArrives(s, 'a', { before: 'Untitled', after: 'Untitled', viaTurn: true }), false);
  assert.equal(nameArrives(s, 'a', { before: '', after: 'Clara', viaTurn: true }), true);
  assert.equal(s['left.named.a'], '1');
  assert.equal(nameArrives(s, 'a', { before: 'Untitled', after: 'Clara', viaTurn: true }), false, 'once per agent');
  assert.equal(nameArrives({}, 'b', { before: 'Clara', after: 'Ada', viaTurn: true }), false, 'a later Sketcher rename never lights');
});

test('M1. an agent that loads with a real name only remembers (a reload or Edit never lights later)', () => {
  const s = {};
  assert.equal(nameArrives(s, 'a', { after: 'Clara', atStart: true }), false);
  assert.equal(s['left.named.a'], '1');
  assert.equal(nameArrives(s, 'a', { before: 'Untitled', after: 'Ada', viaTurn: true }), false);
  const u = {};
  assert.equal(nameArrives(u, 'n', { after: 'Untitled', atStart: true }), false);
  assert.equal(u['left.named.n'], undefined, 'an unnamed load keeps its moment');
});

test('M1. lightOnce adds .lit and takes it off at its end; Reduce Motion never lights', () => {
  const cls = new Set(), ls = {};
  const el = { classList: { add: c => cls.add(c), remove: c => cls.delete(c) }, offsetWidth: 0, addEventListener: (t, fn) => { ls[t] = fn; } };
  let timer = null;
  assert.equal(lightOnce(el, { win: { setTimeout: (fn, ms) => { timer = { fn, ms }; } } }), true);
  assert.ok(cls.has('lit'));
  ls.animationend(); assert.ok(!cls.has('lit'), 'gone at animationend, so it can not replay');
  assert.ok(timer.ms > LIT_MS);
  assert.equal(lightOnce(el, { reduced: true }), false);
  assert.ok(!cls.has('lit'));
});

test('E1. a hand rename from Untitled, then a turn brings the same name: no light', async () => {
  const s = {};
  assert.equal(nameTyped(s, 'a', 'Untitled'), false, 'not a real name: the moment stays');
  assert.equal(s['left.named.a'], undefined);
  assert.equal(nameTyped(s, 'a', 'Clara'), true);
  assert.equal(s['left.named.a'], '1', 'used up, with no light');
  // the turn's refresh, even if left-side's name were still Untitled
  assert.equal(nameArrives(s, 'a', { before: 'Untitled', after: 'Clara', viaTurn: true }), false, 'no .lit');
  const src = await readFile(new URL('./left-side.js', import.meta.url), 'utf8');
  const fn = src.slice(src.indexOf('function renamed('), src.indexOf('const area ='));
  assert.ok(/nameTyped\(store, id/.test(fn) && /name = nm;/.test(fn) && !/lightOnce/.test(fn), 'renamed keeps the name in step and never lights');
  assert.ok(/onDna, renamed,/.test(src));
  const cs = await readFile(new URL('./creation-screen.js', import.meta.url), 'utf8');
  assert.ok(/'draft', \{ name: want \}\);[^\n]*if \(onRename\) onRename\(agent\);/.test(cs), 'the creation screen tells left-side after a saved rename');
  const html = await readFile(new URL('./new-agent.html', import.meta.url), 'utf8');
  assert.ok(/onRename: a => left && left\.renamed\(a\)/.test(html));
});

test('E2. a file reaches processed 300 ms after an ok save: notice() still plays exactly once', async () => {
  // left-side's own pieces: the whole-flash timer (WHOLE_WAIT after the last setMark) goes through the gate.
  const moment = oneMoment(), q = [], calls = { notice: 0 };
  const later = (fn, ms) => q.push({ fn, ms });
  const flashSide = () => { if (!moment.quiet()) calls.notice++; };
  moment.begin();
  handOver({ id: 'a', later, closePanel: () => {}, notice: () => calls.notice++, go: () => {} });
  later(() => flashSide(), 300 + WHOLE_WAIT);   // the last file whole at 300 ms → its flash at 1500 ms
  later(() => flashSide(), 400 + 220);           // a look-back at the panel's close
  q.sort((x, y) => x.ms - y.ms).forEach(x => x.fn());
  assert.equal(calls.notice, 1, 'one moment, one flash');
  moment.end(); flashSide(); assert.equal(calls.notice, 2, 'a load ends the moment');
  const src = await readFile(new URL('./left-side.js', import.meta.url), 'utf8');
  assert.equal(src.match(/mark\.notice\(/g).length, 2, 'only flashSide and the hand-over flash the mark');
  assert.ok(/const flashSide = \(\) => \{ if \(mark && !moment\.quiet\(\)\) mark\.notice\(reduced\); \};/.test(src));
  const keep = src.slice(src.indexOf('async function keep('));
  assert.ok(keep.indexOf('moment.begin()') > 0 && keep.indexOf('moment.begin()') < keep.indexOf('handOver('), 'the gate shuts before the hand-over');
  assert.ok(/drop\(\); moment\.end\(\);/.test(src), 'a load opens it again');
});

test('E3. one waiting and one removed file: the same dots on Home and on its page', async () => {
  const a = { id: 'x', dna: [
    { id: 'p', state: 'processed', sizeBytes: 900, addedAt: '2026-11-30T10:00:00Z' },
    { id: 'w', state: 'unprocessed', sizeBytes: 900, addedAt: '2026-11-30T10:01:00Z' },
    { id: 'r', state: 'removed', sizeBytes: 900, addedAt: '2026-11-30T10:02:00Z' },
  ] };
  assert.deepEqual(faceFiles(a).map(f => f.id), gatheredFiles(a.dna).prefix.map(f => f.id), 'the rule /new uses');
  assert.ok(!faceFiles(a).some(f => f.id === 'r' || f.id === 'w'), 'no waiting, no removed');
  assert.equal(faceFiles(a, true).length, 3, 'a demo row keeps all its files');
  assert.deepEqual(faceFiles({}), []);
  for (const page of ['./agent-home.html', './agent-page.html']) {
    const html = await readFile(new URL(page, import.meta.url), 'utf8');
    assert.ok(/files: faceFiles\(a, demo != null\)/.test(html), page + ' draws its face with faceFiles');
  }
});

test('W4. unsent Sketcher words are kept at Create and given back once on Edit', () => {
  const s = {};
  keepUnsent(s, 'a', '   ');
  assert.equal(s['left.unsent.a'], undefined, 'nothing to keep');
  keepUnsent(s, 'a', 'make her warmer');
  assert.equal(takeUnsent(s, 'a'), 'make her warmer');
  assert.equal(s['left.unsent.a'], undefined, 'deleted after use');
  assert.equal(takeUnsent(s, 'a'), '');
});
