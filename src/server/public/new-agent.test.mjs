// The arc after Create on /new: updates/2026-11-30 CREATING-A-SOUL, 02-merlin-magic.md M1, M2, W4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { afterCreate, agentHref, handOver, nameArrives, lightOnce, keepUnsent, takeUnsent, PANEL_AT, FACE_AT, HAND_AT, HAND_AT_STILL, LIT_MS } from './new-agent.js';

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

test('E1. a hand rename from Untitled, then a turn brings the same name: no light', () => {
  const s = {};
  // left-side.renamed(): the person typed Clara by hand and it saved
  assert.equal(nameArrives(s, 'a', { after: 'Clara', atStart: true }), false);
  // the next refresh during a Sketcher turn (were name still Untitled on that side)
  assert.equal(nameArrives(s, 'a', { before: 'Untitled', after: 'Clara', viaTurn: true }), false, 'the person’s own name never lights');
});

test('E1. the hand rename reaches left-side: creation-screen calls onRename after the save, /new wires it', async () => {
  const cs = await readFile(new URL('./creation-screen.js', import.meta.url), 'utf8');
  const left = await readFile(new URL('./left-side.js', import.meta.url), 'utf8');
  const html = await readFile(new URL('./new-agent.html', import.meta.url), 'utf8');
  assert.match(cs, /call\('PUT', base\(\) \+ 'draft', \{ name: want \}\);[^\n]*if \(onRename\) onRename\(agent\)/, 'only after the PUT succeeds');
  const fn = left.slice(left.indexOf('function renamed('), left.indexOf('const area ='));
  assert.match(fn, /nameArrives\(store, id, \{ after: nm, atStart: true \}\)/, 'remembered, never lit');
  assert.ok(!/lightOnce/.test(fn));
  assert.match(fn, /name = nm/, 'left-side keeps its name in step');
  assert.match(html, /onRename: a => left && left\.renamed\(a\)/);
});

test('E2. once the hand-over starts, no other flash plays on /new', async () => {
  const src = await readFile(new URL('./left-side.js', import.meta.url), 'utf8');
  const keep = src.slice(src.indexOf('async function keep('));
  assert.ok(keep.indexOf('handing = true') >= 0 && keep.indexOf('handing = true') < keep.indexOf('handOver('), 'flag set before the plan runs');
  assert.match(src, /else if \(!handing\) mark\.notice\(reduced\); \}, WHOLE_WAIT\)/, 'the whole flash is held back');
  assert.match(src, /if \(mark && !handing && closeFlash\(/, 'and the close look-back too');
  const start = src.slice(src.indexOf('function start('), src.indexOf('/* ---- the handle ---- */'));
  assert.match(start, /handing = false/, 'a new agent starts clean');
  // with the flag the only notice left is handOver's own: exactly one
  assert.equal(run(false).calls.notice, 1);
});

test('E3. Home rows draw the same face as the agent page (learned files; a demo row keeps all)', async () => {
  const home = await readFile(new URL('./agent-home.html', import.meta.url), 'utf8');
  const page = await readFile(new URL('./agent-page.html', import.meta.url), 'utf8');
  const rule = "files: demo != null ? a.dna || [] : gatheredFiles(a.dna || []).prefix";
  assert.ok(home.includes(rule), 'Home');
  assert.ok(page.includes(rule), 'agent page');
  assert.match(home, /import \{ gatheredFiles \} from '\.\/left-side\.js'/);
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
