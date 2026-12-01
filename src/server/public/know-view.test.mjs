// Know (FULL-UX 1.1, 1.2): moved lines say where they came from and blink once; demo shows a sample map.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diffMarks, knowHost, readShown, MAX_BLINKS } from './know-view.js';
import { mountCapabilities } from './capability-view.js';
import { demoFetch, previewMark } from './mock-data.js';
import { tinyDoc } from './tiny-dom.test-helper.mjs';

const routes = map => async url => url.endsWith('/capabilities') ? { ok: true, json: async () => ({ map, stale: false }) } : { ok: false, json: async () => null };
const levels = store => ({ store, key: 'levels.x', name: () => 'Clara', reduced: false });
const mount = async ({ doc, store, map, reduced = false, lead = null }) => {
  const host = doc.createElement('section'); doc.body.append(host);
  await mountCapabilities({ doc, host: knowHost({ doc, host, store, key: 'know.x', reduced, lead }), fetch: routes(map), base: '/b', name: 'Clara', levels: levels(store) });
  return host;
};
const before = { good: [{ text: 'VAT', from: [] }], medium: [{ text: 'Payroll', from: [] }], notTrained: [{ text: 'Money', from: [] }] };
const after = { good: [{ text: 'VAT', from: [] }, { text: 'Money', from: [] }], medium: [{ text: 'Payroll', from: [] }, { text: 'Hiring', from: [] }], notTrained: [] };

test('1.1 diffMarks: moved says where from, new says new, first visit marks nothing', () => {
  const prev = [{ text: 'A', level: 'Good at' }, { text: 'B', level: 'Not trained for' }];
  assert.deepEqual(diffMarks(prev, [{ text: 'A', level: 'Good at' }, { text: 'B', level: 'Good at' }, { text: 'C', level: 'Okay at' }]), { B: 'was Not trained for', C: 'new' });
  assert.deepEqual(diffMarks([], [{ text: 'A', level: 'Good at' }]), {});
});

test('1.1 first visit: plain lines, and what was seen is kept for next time', async () => {
  const doc = tinyDoc(), store = {};
  const host = await mount({ doc, store, map: before });
  assert.equal(host.querySelectorAll('.moved-mark').length, 0);
  assert.equal(JSON.parse(store['know.x']).length, 3);
});

test('1.1 next visit after the map changed: marks and one blink each, 90ms apart; the visit after is plain', async () => {
  const store = {};
  await mount({ doc: tinyDoc(), store, map: before });
  const host = await mount({ doc: tinyDoc(), store, map: after });
  const marks = host.querySelectorAll('.moved-mark').map(m => m.textContent);
  assert.deepEqual(marks.sort(), [' · new', ' · was Not trained for']);
  const moved = host.querySelectorAll('.chip.moved');
  assert.equal(moved.length, 2);
  assert.deepEqual(moved.map(b => b.style.animationDelay), ['0ms', '90ms']);
  const again = await mount({ doc: tinyDoc(), store, map: after });
  assert.equal(again.querySelectorAll('.moved-mark').length, 0);
});

test('1.1 reduced motion: no blink, the moved line just stays lit', async () => {
  const store = {};
  await mount({ doc: tinyDoc(), store, map: before });
  const host = await mount({ doc: tinyDoc(), store, map: after, reduced: true });
  for (const b of host.querySelectorAll('.chip.moved')) { assert.ok(b.classList.contains('still')); assert.equal(b.style.animationDelay, undefined); }
});

test('1.1 at most six blink; lines the user moved by hand are never marked', () => {
  assert.equal(MAX_BLINKS, 6);
  const doc = tinyDoc(), host = doc.createElement('div');
  host.innerHTML = '';
  const dl = doc.createElement('dl'); dl.className = 'levels'; const row = doc.createElement('div'); row.className = 'row';
  const dt = doc.createElement('dt'); dt.textContent = 'Good at'; const li = doc.createElement('li'); const b = doc.createElement('button'); b.className = 'chip'; b.setAttribute('data-text', 'Mine');
  const y = doc.createElement('span'); y.className = 'yours'; li.append(b, y); row.append(dt, li); dl.append(row); host.append(dl);
  assert.deepEqual(readShown(host), []);
});

test('1.2 demo: a sample map from the agent own files, a preview mark first, no real API called', async () => {
  const doc = tinyDoc(), host = doc.createElement('section'), seen = [];
  const a = { id: 'home-01', draft: { name: 'Marcus', status: 'saved' }, dna: [{ name: 'talks 1.mp4' }, { name: 'books 2.pdf' }] };
  const stub = demoFetch(a), fetch = async u => { seen.push(u); return stub(u); };
  await mountCapabilities({ doc, host: knowHost({ doc, host, store: {}, key: 'k', lead: previewMark(doc, 'sample map') }), fetch, base: '/api/agents/home-01', name: 'Marcus', demo: true, levels: levels({}) });
  assert.equal(host.children[0].textContent, 'Preview · sample map');
  assert.match(host.textContent, /Stoic advice/);
  assert.doesNotMatch(host.textContent, /from talks 1\.mp4/, 'one-card-build §5: no source notes on Profile');
  assert.deepEqual(seen, ['/api/agents/home-01/capabilities']);
  assert.equal((await stub('/api/agents/home-01/quality')).ok, false);
});
