// The run card on /new (G1): one card in the Sketcher log, its line, problem rows only at the gate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountRunCard } from './run-card.js';

const flush = async (n = 6) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
const enc = new TextEncoder();
const ev = (e, d) => enc.encode(`event: ${e}\ndata: ${JSON.stringify(d)}\n\n`);
const live = signal => {
  let c; const body = new ReadableStream({ start(x) { c = x; } });
  if (signal) signal.addEventListener('abort', () => { try { c.error(new Error('aborted')); } catch {} });
  return { res: new Response(body), send: (e, d) => c.enqueue(ev(e, d)), close: () => c.close() };
};

const plan = { files: [
  { path: 'a/b.pdf', name: 'b.pdf', kind: 'pdf' },
  { path: 'c.pdf', name: 'c.pdf', kind: 'pdf' },
  { path: 'd.md', name: 'd.md', kind: 'text' },
], toDo: 3, alreadyText: 0 };
const problems = [
  { path: 'a/b.pdf', name: 'b.pdf', level: 'doubtful', reason: 'partly-scanned', fixes: ['keep', 'leave-out'] },
  { path: 'c.pdf', name: 'c.pdf', level: 'failed', reason: 'scanned-pdf', fixes: ['leave-out'] },
];

function page({ status = null } = {}) {
  const doc = tinyDoc(), log = doc.createElement('div');
  doc.body.append(log);
  const calls = [], needs = [], gates = [], dones = [];
  let stream = null, toFirst = null;
  const fetch = async (url, o = {}) => {
    calls.push({ url, method: o.method || 'GET' });
    if (url.endsWith('/workflows/knowledge') && o.method === 'POST') { stream = live(o.signal); return stream.res; }
    if (url.endsWith('/workflows/knowledge')) return new Response(JSON.stringify(status || { state: 'idle' }));
    if (url.endsWith('/sources/decide')) return new Response(JSON.stringify({ changed: [] }));
    return new Response('null', { status: 404 });
  };
  const win = { setInterval: () => 1, clearInterval: () => {} };
  const card = mountRunCard({ doc, log, fetch, agentId: 'x 1', win,
    onNeed: (n, go) => { needs.push(n); toFirst = go; }, onGate: n => gates.push(n), onDone: n => dones.push(n) });
  return { doc, log, card, calls, needs, gates, dones, get stream() { return stream; }, get toFirst() { return toFirst; } };
}
const words = p => p.log.querySelector('.run-words').textContent;
const toGate = async p => {
  const going = p.card.start(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('file', { path: 'd.md', step: 'done', level: 'ok' });
  p.stream.send('file', { path: 'a/b.pdf', step: 'done', level: 'doubtful', reason: 'partly-scanned' });
  p.stream.send('file', { path: 'c.pdf', step: 'done', level: 'failed', reason: 'scanned-pdf' });
  p.stream.send('problems', { problems });
  assert.equal(await going, 'gate');
};

test('empty: no card until the run has a line', async () => {
  const p = page();
  assert.equal(p.log.querySelectorAll('.card').length, 0);
  assert.equal(await p.card.resume(), null);   // idle on GET: still no card
  assert.equal(p.log.querySelectorAll('.card').length, 0);
});

test('running: one card in the log, `0 of 3`, Stop, and no file rows', async () => {
  const p = page();
  p.card.start(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('file', { path: 'd.md', step: 'reading' }); await flush();
  assert.equal(p.log.querySelectorAll('.card.run').length, 1);
  assert.match(words(p), /^0 of 3/);
  assert.equal(p.log.querySelector('.run-act').textContent, 'Stop');
  assert.equal(p.log.querySelectorAll('.file-row').length, 0);   // Sketcher doesn't talk about a file until it has text
  assert.equal(p.calls.find(c => c.method === 'POST').url, '/api/agents/x%201/workflows/knowledge');
});

test('gate: problem rows only, `2 need you`, Continue aria-disabled; the handle count and one notice', async () => {
  const p = page();
  await toGate(p);
  assert.equal(words(p), '2 need you · 1 have text');
  assert.equal(p.log.querySelector('.run-act').getAttribute('aria-disabled'), 'true');
  const rows = p.log.querySelectorAll('.file-row');
  assert.deepEqual(rows.map(r => r.getAttribute('data-path')), ['c.pdf', 'a/b.pdf']);   // failed first
  assert.deepEqual(p.gates, [2]);
  assert.equal(p.needs.at(-1), 2);
  p.toFirst();
  assert.equal(p.doc.activeElement, rows[0]);
});

test('deciding counts down; past the gate the used row goes and the left-out one stays', async () => {
  const p = page();
  await toGate(p);
  p.log.querySelector('[data-path="c.pdf"] .fix').click(); await flush();   // Leave out
  assert.equal(p.needs.at(-1), 1);
  p.log.querySelector('[data-path="a/b.pdf"] .fix').click(); await flush();   // Use it
  assert.equal(p.needs.at(-1), 0);
  p.card.start(); await flush();
  p.stream.send('plan', plan); await flush();
  assert.deepEqual(p.log.querySelectorAll('.file-row').map(r => r.getAttribute('data-path')), ['c.pdf']);
  p.stream.send('done', {}); await flush();
  assert.equal(words(p), 'Done · 3 files');
  assert.deepEqual(p.dones, [3]);
  assert.equal(p.log.querySelectorAll('.card.run').length, 1);   // later runs join the same card
});

test('reload: a GET at the gate redraws the card with its problem rows', async () => {
  const p = page({ status: { state: 'stopped', plan, problems, files: {} } });
  assert.equal(await p.card.resume(), 'gate');
  assert.equal(p.log.querySelectorAll('.card.run').length, 1);
  assert.match(words(p), /^2 need you/);
  assert.equal(p.log.querySelectorAll('.file-row.problem').length, 2);
});

test('reload: paused comes back as `Paused · k of n have text` · Continue', async () => {
  const p = page({ status: { state: 'paused', done: 1, total: 3 } });
  assert.equal(await p.card.resume(), 'paused');
  assert.equal(words(p), 'Paused · 1 of 3 have text');
  assert.equal(p.log.querySelector('.run-act').textContent, 'Continue');
});
