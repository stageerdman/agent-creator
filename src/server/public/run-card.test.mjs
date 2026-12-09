// The run spot on /new (design/firefly-progress.md §2–3): the page's one section.run, never a card in the log.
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

function page({ status = null, stopAnswer = null } = {}) {
  const doc = tinyDoc(), host = doc.createElement('section'), log = doc.createElement('div');
  host.className = 'run'; host.hidden = true;
  doc.body.append(host, log);
  const calls = [], gates = [], dones = [], flies = [], phases = [];
  let stream = null;
  const fetch = async (url, o = {}) => {
    calls.push({ url, method: o.method || 'GET' });
    if (url.endsWith('/build') && o.method === 'POST') { stream = live(o.signal); return stream.res; }
    if (url.endsWith('/build/stop')) return stopAnswer ? stopAnswer() : new Response('{}');
    if (url.endsWith('/build')) return new Response(JSON.stringify(status || { state: 'ready' }));
    if (url.endsWith('/sources/decide')) return new Response(JSON.stringify({ changed: [] }));
    return new Response('null', { status: 404 });
  };
  const win = { setInterval: () => 1, clearInterval: () => {} };
  const card = mountRunCard({ doc, host, fetch, agentId: 'x 1', win, now: () => 1000,
    onGate: n => gates.push(n), onDone: n => dones.push(n), onFlies: (f, o) => flies.push({ f, o }), onPhase: ph => phases.push(ph) });
  return { doc, host, log, card, calls, gates, dones, flies, phases, get stream() { return stream; } };
}
const words = p => p.host.querySelector('.run-words').textContent;
const act = p => p.host.querySelector('.run-act');
const toGate = async p => {
  const going = p.card.start(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('file', { path: 'd.md', step: 'done', level: 'ok' });
  p.stream.send('file', { path: 'a/b.pdf', step: 'done', level: 'doubtful', reason: 'partly-scanned' });
  p.stream.send('file', { path: 'c.pdf', step: 'done', level: 'failed', reason: 'scanned-pdf' });
  p.stream.send('problems', { problems });
  assert.equal(await going, 'gate');
};

test('empty: the spot stays hidden until the run has a line; no card in the log', async () => {
  const p = page();
  assert.equal(p.host.hidden, true);
  assert.equal(await p.card.resume(), 'ready');   // nothing built yet, nothing running: still hidden
  assert.equal(p.host.hidden, true);
  assert.equal(p.log.querySelectorAll('.card').length, 0);
});

test('P2: `built` with no endedAt (no Build ever ran) comes back as ready, so no Agent built shows; a real Build is built', async () => {
  assert.equal(await page({ status: { state: 'built' } }).card.resume(), 'ready');
  assert.equal(await page({ status: { state: 'built', startedAt: '2026-12-01T10:00:00Z', endedAt: '2026-12-01T10:02:00Z' } }).card.resume(), 'built');
});

test('P9: a file changed on disk: `1 file changed · Build to read it again` and its row is marked; Build clears it', async () => {
  const p = page({ status: { state: 'ready', changed: 1, changedPaths: ['notes/k.md'] } });
  assert.equal(await p.card.resume(), 'ready');
  p.card.waiting(3, [{ path: 'notes/k.md', name: 'k.md' }]);
  assert.equal(p.host.hidden, false);
  assert.equal(words(p), '1 file changed · Build to read it again');
  assert.equal(act(p).hidden, true);
  const row = p.host.querySelector('.file-row');
  assert.ok(row.textContent.includes('k.md') && row.textContent.includes('Changed on this Mac'), row.textContent);
  p.card.waiting(3, [{ path: 'notes/k.md', name: 'k.md' }]);
  assert.equal(p.host.querySelectorAll('.file-row').length, 1, 'never twice');
  const going = p.card.start(); await flush();
  p.stream.send('plan', plan); await flush();
  assert.equal(p.host.querySelectorAll('.file-row').length, 0, 'the Build takes over');
  p.stream.close(); await going.catch(() => {});
});

test('P6: at the gate a file left out before the read gets its row, with its why', async () => {
  const p = page();
  const going = p.card.start(); await flush();
  p.stream.send('plan', { files: [...plan.files, { path: 'deck.key', name: 'deck.key', kind: 'other', level: 'left-out', reason: 'not-readable-yet' }] });
  p.stream.send('file', { path: 'd.md', step: 'done', level: 'ok' });
  p.stream.send('file', { path: 'a/b.pdf', step: 'done', level: 'doubtful', reason: 'partly-scanned' });
  p.stream.send('file', { path: 'c.pdf', step: 'done', level: 'failed', reason: 'scanned-pdf' });
  p.stream.send('problems', { problems });
  assert.equal(await going, 'gate');
  assert.match(words(p), / · 1 left out$/);
  const rows = [...p.host.querySelectorAll('.file-row')].map(li => li.textContent);
  assert.ok(rows.some(t => t.includes('deck.key') && t.includes("Can't read .key files yet")), rows.join(' | '));
});

test('running: the section shows `0 of 3` and Stop, holds the line, the time line and the rows; never a card', async () => {
  const p = page();
  p.card.start(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('file', { path: 'd.md', step: 'reading' }); await flush();
  assert.equal(p.host.hidden, false);
  assert.deepEqual(p.host.children.map(c => c.className.split(' ')[0] || c.tagName), ['run-line', 'run-time', 'rows']);
  assert.match(words(p), /^Reading d\.md · 0 of 3/);
  assert.equal(act(p).textContent, 'Stop');
  assert.equal(p.host.querySelectorAll('.file-row').length, 0);
  assert.equal(p.log.querySelectorAll('.card.run').length, 0);   // §3: the run card is gone
  assert.equal(p.calls.find(c => c.method === 'POST').url, '/api/agents/x%201/build');
});

test('the fireflies get the run\'s per-file states; the heartbeat dot breathes only while one is active', async () => {
  const p = page();
  p.card.start(); await flush();
  p.stream.send('plan', { files: [{ path: 'a.m4a', name: 'a.m4a', kind: 'audio' }, { path: 'b.m4a', name: 'b.m4a', kind: 'audio' }], toDo: 2, alreadyText: 0 }); await flush();
  const dot = p.host.querySelector('.run-dot');
  assert.equal(dot.classList.contains('beat'), false);   // planned: steady
  assert.deepEqual(p.flies.at(-1).f.map(f => f.state), ['waiting', 'waiting']);
  p.stream.send('file', { path: 'a.m4a', step: 'transcribing', progress: 0.45 }); await flush();
  const last = p.flies.at(-1);
  assert.equal(last.f[0].state, 'transcribing'); assert.equal(last.f[0].step, 3);
  assert.equal(last.o.moving, true);
  assert.equal(dot.classList.contains('beat'), true);
  assert.equal(dot.style.animationDelay, '-1000ms');   // in phase with the shared breath clock
  p.stream.send('file', { path: 'a.m4a', step: 'done', level: 'ok' }); await flush();
  assert.equal(p.host.querySelector('.run-fill').style.width, '50%');
});

test('Stop: `Stopping…` keeps the same button blank, aria-disabled and focused; a second click sends nothing; then Resume in it', async () => {
  let answer; const held = new Promise(r => { answer = r; });
  const p = page({ stopAnswer: () => held.then(() => new Response('{}')) });
  p.card.start(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('file', { path: 'd.md', step: 'reading' }); await flush();
  const b = act(p); b.focus();
  b.click(); await flush();
  assert.equal(words(p), 'Stopping…');
  assert.equal(act(p), b); assert.equal(b.hidden, false);
  assert.equal(b.getAttribute('aria-disabled'), 'true'); assert.ok(b.classList.contains('blank'));
  assert.equal(p.doc.activeElement, b);
  assert.equal(p.flies.at(-1).o.moving, false);   // Settle: nothing moves
  b.click(); await flush();
  assert.equal(p.calls.filter(c => c.url.endsWith('/stop')).length, 1);
  answer(); await flush(12);
  assert.match(words(p), /^Paused · /);
  assert.equal(act(p), b); assert.equal(b.textContent, 'Resume');
  assert.equal(b.classList.contains('blank'), false); assert.equal(b.getAttribute('aria-disabled'), null);
  assert.ok(p.flies.at(-1).f.every(f => f.state === 'stopped' || f.state === 'done'));
});

test('gate: problem rows in the spot, `2 need you`, Continue aria-disabled; one notice; back goes to the first fix', async () => {
  const p = page();
  await toGate(p);
  assert.equal(words(p), '2 need you · 1 have text');
  assert.equal(act(p).getAttribute('aria-disabled'), 'true');
  const rows = p.host.querySelectorAll('.file-row');
  assert.deepEqual(rows.map(r => r.getAttribute('data-path')), ['c.pdf', 'a/b.pdf']);   // failed first
  assert.deepEqual(p.gates, [2]);
  p.card.toFirst();
  assert.equal(p.doc.activeElement, rows[0].querySelector('.fix'));
  assert.equal(p.flies.at(-1).o.moving, false);
  assert.deepEqual(p.flies.at(-1).f.map(f => f.state), ['needs-you', 'needs-you', 'done']);
});

test('deciding; past the gate the used row goes and the left-out one stays in the spot when done', async () => {
  const p = page();
  await toGate(p);
  p.host.querySelector('[data-path="c.pdf"] .fix').click(); await flush();   // Leave out
  p.host.querySelector('[data-path="a/b.pdf"] .fix').click(); await flush();   // Use it
  assert.match(words(p), /^All set/);
  p.card.start(); await flush();
  p.stream.send('plan', plan); await flush();
  assert.deepEqual(p.host.querySelectorAll('.file-row').map(r => r.getAttribute('data-path')), ['c.pdf']);
  p.stream.send('done', {}); await flush();
  assert.equal(words(p), '');   // Q-4: no `Built ·` line; the left-out row keeps the spot
  assert.equal(p.host.querySelector('.run-time').hidden, true);   // Done: no time line, no dot
  assert.deepEqual(p.dones, [3]);
  assert.equal(p.host.hidden, false);
});

test('reopen: a GET at the gate redraws the spot with its problem rows', async () => {
  const p = page({ status: { state: 'stopped', plan, problems, files: {} } });
  assert.equal(await p.card.resume(), 'gate');
  assert.equal(p.host.hidden, false);
  assert.match(words(p), /^2 need you/);
  assert.equal(p.host.querySelectorAll('.file-row.problem').length, 2);
});

test('reopen: paused comes back as `Paused · k of n have text` · Resume, never Continue', async () => {
  const p = page({ status: { state: 'paused', done: 1, total: 3 } });
  assert.equal(await p.card.resume(), 'paused');
  assert.equal(words(p), 'Paused · 1 of 3 have text');
  assert.equal(act(p).textContent, 'Resume');
});


test('placed, not built: `n files · waiting for Build`, no button, no time line; Build then takes over the line', async () => {
  const p = page();
  p.card.waiting(4);
  assert.equal(p.host.hidden, false);
  assert.equal(words(p), '4 files · waiting for Build');
  assert.ok(!act(p) || act(p).hidden);
  assert.equal(p.host.querySelector('.run-time').hidden, true);
  assert.equal(p.calls.filter(c => c.method === 'POST').length, 0, 'placing reads nothing');
  p.card.start(); await flush();
  p.stream.send('plan', { files: [{ path: 'talk.mp4', name: 'talk.mp4', kind: 'video', category: 'instructions' }] }); await flush();
  assert.match(words(p), /^Building · 1 file · .* · on this Mac$/);
  assert.equal(act(p).textContent, 'Stop');
});

test('onPhase: every phase change reaches the page (it locks chat and Create from the press until Built)', async () => {
  const p = page();
  p.card.waiting(1);
  p.card.start(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('file', { path: 'd.md', step: 'reading' });
  p.stream.send('category', { category: 'knowledge', state: 'building' });
  p.stream.send('done', {}); await flush();
  assert.deepEqual(p.phases, ['waiting', 'plan', 'running', 'building', 'done']);
});

test('reopen paused: onPhase says paused at once, so the locks show before anything moves', async () => {
  const p = page({ status: { state: 'paused', plan, done: 1, total: 3 } });
  assert.equal(await p.card.resume(), 'paused');
  assert.deepEqual(p.phases, ['paused']);
});
