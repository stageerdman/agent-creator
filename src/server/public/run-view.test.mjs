// The run view: one workflow run drawn on the RAG files list (design-jony.md §3–4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { fileRow, FAILED } from './file-row.js';
import { mountRun, CLAUDE_FAILED, outLine } from './run-view.js';
import { GETTING } from './run-model.js';

test('D3: the left-out line names the place it came from; no place (the /new Build) names none', () => {
  assert.equal(outLine('Knowledge'), 'taken out of Knowledge · still on this Mac · ');
  assert.equal(outLine('Instructions'), 'taken out of Instructions · still on this Mac · ');
  assert.equal(outLine(''), 'taken out · still on this Mac · ');
});

const flush = async (n = 6) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
const enc = new TextEncoder();
const ev = (e, d) => enc.encode(`event: ${e}\ndata: ${JSON.stringify(d)}\n\n`);

/* A stream the test feeds by hand; aborting the fetch errors it, like the browser does. */
const live = signal => {
  let c; const body = new ReadableStream({ start(x) { c = x; } });
  if (signal) signal.addEventListener('abort', () => { try { c.error(new Error('aborted')); } catch {} });
  return { res: new Response(body), send: (e, d) => c.enqueue(ev(e, d)), close: () => c.close() };
};

const plan = { files: [
  { path: 'a.mp3', name: 'a.mp3', kind: 'audio', durationSec: 3000 },
  { path: 'b.pdf', name: 'b.pdf', kind: 'pdf' },
  { path: 'c.pdf', name: 'c.pdf', kind: 'pdf' },
  { path: 'd.md', name: 'd.md', kind: 'text' },
], toDo: 4, alreadyText: 0 };
const problems = [
  { path: 'b.pdf', name: 'b.pdf', kind: 'pdf', level: 'doubtful', reason: 'partly-scanned', why: 'Some pages are pictures, their text is missing', start: '# b — transcript\n[00:01] Hello there', fixes: ['fix-text', 'leave-out', 'keep', 'read-with-claude'] },
  { path: 'c.pdf', name: 'c.pdf', kind: 'pdf', level: 'failed', reason: 'scanned-pdf', why: 'Pictures of pages, no text in them', start: null, fixes: ['leave-out', 'fix-text', 'read-with-claude'] },
];

/* The page: a status line, a list with one fileRow per file, and a fetch that answers the run's routes. */
function page({ decide = async () => ({ changed: [] }), status = null, stop = async () => new Response(JSON.stringify({ stopped: true })) } = {}) {
  const doc = tinyDoc(), line = doc.createElement('p'), list = doc.createElement('ul');
  doc.body.append(line, list);
  const rows = new Map(), calls = [], done = [];
  let stream = null;
  const addRow = f => { const r = fileRow({ doc, path: f.path, name: f.name, where: 'Knowledge', remove: async () => {} }); rows.set(f.path, r); list.append(r.li); return r; };
  for (const f of plan.files) addRow(f);
  const fetch = async (url, o = {}) => {
    calls.push({ url, method: o.method || 'GET', body: o.body ? JSON.parse(o.body) : undefined });
    if (url.endsWith('/workflows/knowledge/stop')) return stop();
    if (url.endsWith('/workflows/knowledge') && o.method === 'POST') { stream = live(o.signal); return stream.res; }
    if (url.endsWith('/workflows/knowledge')) return new Response(JSON.stringify(status || { state: 'idle' }));
    if (url.endsWith('/sources/decide')) { const r = await decide(JSON.parse(o.body)); return r instanceof Response ? r : new Response(JSON.stringify(r)); }
    if (url.includes('/knowledge/sources?path=') && o.method === 'PATCH') return new Response(JSON.stringify({ ok: true }));
    return new Response('null', { status: 404 });
  };
  const win = { setInterval: () => 1, clearInterval: () => {} };
  const run = mountRun({ doc, fetch, url: '/api/agents/x', line, list, rowFor: p => rows.get(p) || null, addRow, win, onDone: d => done.push(d) });
  return { doc, line, list, rows, calls, done, run, get stream() { return stream; } };
}
const act = p => p.line.querySelector('.run-act');
const words = p => p.line.querySelector('.run-words').textContent;
const fixesOf = li => li.querySelectorAll('.fix').map(b => b.textContent);
const toGate = async p => {
  const going = p.run.start(); await flush();
  p.stream.send('plan', plan);
  for (const f of ['a.mp3', 'd.md']) p.stream.send('file', { path: f, step: 'done', level: 'ok' });
  p.stream.send('file', { path: 'b.pdf', step: 'done', level: 'doubtful', reason: 'partly-scanned' });
  p.stream.send('file', { path: 'c.pdf', step: 'done', level: 'failed', reason: 'scanned-pdf' });
  p.stream.send('problems', { problems });
  assert.equal(await going, 'gate');
};

test('plan, then running: the status line with Stop; rows say what is happening', async () => {
  const p = page();
  assert.equal(p.line.hidden, true);
  p.run.start(); await flush();
  assert.deepEqual(p.calls.at(-1), { url: '/api/agents/x/workflows/knowledge', method: 'POST', body: undefined });
  p.stream.send('plan', plan); await flush();
  assert.equal(p.line.hidden, false);
  assert.equal(p.line.getAttribute('role'), 'status');
  assert.match(words(p), /^4 files · 1 to transcribe, about \d+ min · on this Mac$/);
  assert.equal(act(p).textContent, 'Stop');
  p.stream.send('file', { path: 'a.mp3', step: 'transcribing', level: 'pending', etaSec: 33 });
  p.stream.send('file', { path: 'd.md', step: 'done', level: 'ok' }); await flush();
  assert.match(words(p), /^Transcribing a.mp3 on this Mac · 1 of 4 · /);
  assert.match(p.rows.get('a.mp3').li.textContent, /Transcribing · /);
  assert.ok(p.rows.get('a.mp3').li.querySelector('.run-time .run-fill'));
  assert.equal(p.rows.get('d.md').li.textContent, 'd.mdText ready');
  assert.equal(p.rows.get('b.pdf').li.textContent, 'b.pdfWaiting');
  assert.equal(p.rows.get('b.pdf').li.querySelector('button'), null);   // Remove hidden while a run is on
});

test('Stop: asks the app (Stopping…), then Paused with Resume; Resume turns Stop at once and posts again', async () => {
  const p = page();
  const going = p.run.start(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('file', { path: 'd.md', step: 'done', level: 'ok' }); await flush();
  act(p).click();
  assert.equal(words(p), 'Stopping…');
  // firefly-progress §2.2: the same button stays, blank and aria-disabled, so focus never lands on nothing
  assert.equal(act(p).hidden, false);
  assert.ok(act(p).classList.contains('blank'));
  assert.equal(act(p).getAttribute('aria-disabled'), 'true');
  assert.equal(await going, 'paused'); await flush();
  assert.equal(act(p).classList.contains('blank'), false);
  assert.ok(p.calls.some(c => c.url === '/api/agents/x/workflows/knowledge/stop' && c.method === 'POST'));
  assert.equal(words(p), 'Paused · 1 of 4 have text');
  assert.equal(act(p).textContent, 'Resume');
  assert.ok(act(p).classList.contains('go'));
  assert.equal(p.run.running, false);
  act(p).click();
  assert.equal(act(p).textContent, 'Stop');   // the click visibly worked, before the server answers
  await flush();
  assert.equal(p.calls.filter(c => c.method === 'POST' && c.url.endsWith('/workflows/knowledge')).length, 2);
});

test("Stop refused: Couldn't stop · Try again, and the run goes on", async () => {
  const p = page({ stop: async () => new Response('no', { status: 500 }) });
  p.run.start(); await flush();
  p.stream.send('plan', plan); await flush();
  act(p).click(); await flush();
  assert.equal(words(p), "Couldn't stop");
  assert.equal(act(p).textContent, 'Try again');
  assert.equal(p.run.running, true);
  p.stream.send('file', { path: 'd.md', step: 'done', level: 'ok' }); await flush();
  assert.equal(act(p).textContent, 'Try again');
});

test('resume: paused (no plan, after a restart) shows Paused · k of n with Resume', async () => {
  const p = page({ status: { state: 'paused', done: 5, total: 19, message: 'The disk is full' } });
  assert.equal(await p.run.resume(), 'paused');
  assert.equal(words(p), 'Paused · 5 of 19 have text · The disk is full');
  assert.equal(act(p).textContent, 'Resume');
  act(p).click(); await flush();
  assert.equal(p.calls.at(-1).method, 'POST');
});

test('an error pauses with its plain message', async () => {
  const p = page();
  const going = p.run.start(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('error', { kind: 'disk', message: 'The disk is full' });
  assert.equal(await going, 'paused');
  assert.equal(words(p), 'Paused · 0 of 4 have text · The disk is full');
});

test('the gate: problem rows at the top, failed first, with their fixes in order', async () => {
  const p = page();
  await toGate(p); await flush();
  assert.equal(words(p), '2 need you · 2 have text');
  assert.equal(act(p).textContent, 'Continue');
  assert.equal(act(p).getAttribute('aria-disabled'), 'true');
  assert.deepEqual(p.list.children.map(li => li.getAttribute('data-path')), ['c.pdf', 'b.pdf', 'a.mp3', 'd.md']);
  const c = p.rows.get('c.pdf').li, b = p.rows.get('b.pdf').li;
  assert.equal(c.getAttribute('role'), 'group');
  assert.equal(c.getAttribute('aria-label'), 'c.pdf, No text, Pictures of pages, no text in them');
  assert.equal(c.getAttribute('data-run'), 'fail');
  assert.equal(b.getAttribute('data-run'), 'doubt');
  assert.deepEqual(fixesOf(b), ['Use it', 'Read with Claude', 'Leave out', 'Fix text']);
  assert.deepEqual(fixesOf(c), ['Read with Claude', 'Leave out', 'Fix text']);
  assert.equal(b.querySelector('.run-start').textContent, 'Hello there');
  assert.equal(c.querySelector('.run-start'), null);
  assert.equal(b.querySelector('.run-tokens').textContent, 'Sends the pages to Claude. Uses your Claude plan.');
  assert.equal(p.doc.activeElement, c);   // G11: first focus on the first problem row, not a fix
  assert.equal(b.querySelector('.fix').getAttribute('aria-label'), 'Use it: b.pdf');
  // Continue while undecided: focus goes to the first undecided fix, nothing is posted
  const posts = p.calls.length;
  act(p).click();
  assert.equal(p.doc.activeElement, c.querySelector('.fix'));
  assert.equal(p.calls.length, posts);
});

test('Leave out: posts the decision, shows the out note with Undo, focus moves to the next row', async () => {
  const p = page({ decide: async () => ({ changed: ['c.pdf'] }) });
  await toGate(p); await flush();
  const c = p.rows.get('c.pdf').li;
  c.querySelectorAll('.fix').find(x => x.textContent === 'Leave out').click();
  assert.match(c.textContent, /Leaving out…/);
  await flush();
  assert.deepEqual(p.calls.find(x => x.url.endsWith('/sources/decide')).body, { path: 'c.pdf', fix: 'leave-out' });
  assert.match(c.textContent, /taken out of Knowledge · still on this Mac/);
  assert.ok(c.querySelector('.row-name').classList.contains('out'));
  assert.equal(c.querySelector('.row-verb').textContent, 'Undo');
  assert.equal(p.doc.activeElement, p.rows.get('b.pdf').li.querySelector('.fix'));
  assert.equal(words(p), '1 need you · 2 have text');
  // the last one: All set, Continue ready, focus on Continue
  p.rows.get('b.pdf').li.querySelector('.fix').click(); await flush();
  assert.equal(words(p), 'All set · 3 have text, 1 taken out');
  assert.equal(act(p).getAttribute('aria-disabled'), null);
  assert.equal(p.doc.activeElement, act(p));
  // Undo reopens the row
  c.querySelector('.row-verb').click(); await flush();
  assert.equal(p.calls.at(-1).body.fix, 'undo');
  assert.deepEqual(fixesOf(c), ['Read with Claude', 'Leave out', 'Fix text']);
});

test('a failed decision: the row stays as it was, with one alert', async () => {
  const p = page({ decide: async () => new Response('no', { status: 500 }) });
  await toGate(p); await flush();
  const c = p.rows.get('c.pdf').li;
  c.querySelectorAll('.fix').find(x => x.textContent === 'Leave out').click(); await flush();
  assert.equal(c.querySelector('[role="alert"]').textContent.trim(), FAILED);
  assert.deepEqual(fixesOf(c), ['Read with Claude', 'Leave out', 'Fix text']);
  assert.equal(words(p), '2 need you · 2 have text');
});

test('Read with Claude: still a problem → the new reason, no second Read with Claude; an error says so', async () => {
  let answer = { changed: [], problem: { reason: 'empty', why: 'No words in it', level: 'failed' } };
  const p = page({ decide: async () => answer });
  await toGate(p); await flush();
  const c = p.rows.get('c.pdf').li;
  c.querySelector('.fix').click(); await flush();
  assert.match(c.textContent, /No text · No words in it/);
  assert.deepEqual(fixesOf(c), ['Leave out', 'Fix text']);
  assert.equal(c.querySelector('.run-tokens'), null);

  answer = { changed: [], error: 'Claude is busy' };
  const b = p.rows.get('b.pdf').li;
  b.querySelectorAll('.fix').find(x => x.textContent === 'Read with Claude').click(); await flush();
  assert.equal(b.querySelector('[role="alert"]').textContent.trim(), CLAUDE_FAILED);
  assert.equal(CLAUDE_FAILED, 'Claude couldn’t read it');
  assert.deepEqual(fixesOf(b), ['Try again', 'Leave out']);
  answer = { changed: ['b.pdf'] };
  b.querySelectorAll('.fix').find(x => x.textContent === 'Try again').click(); await flush();
  assert.equal(b.textContent, 'b.pdfText ready');
});

test('W2: first read gets the speech reader (one line, Stop), then the normal line; offline → Try again · Leave out', async () => {
  const p = page();
  const going = p.run.start(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('file', { path: 'a.mp3', step: 'transcribing', level: 'pending', progress: 0, model: 'getting' }); await flush();
  assert.equal(words(p), GETTING);
  assert.equal(act(p).textContent, 'Stop');
  assert.ok(GETTING.length <= 41, 'stays one line at 320 px');
  p.stream.send('file', { path: 'a.mp3', step: 'transcribing', level: 'pending', progress: 0.2 }); await flush();
  assert.match(words(p), /^Transcribing a.mp3 on this Mac · 0 of 4 · /);
  p.stream.send('file', { path: 'a.mp3', step: 'done', level: 'failed', reason: 'needs-internet' });
  for (const f of ['b.pdf', 'c.pdf', 'd.md']) p.stream.send('file', { path: f, step: 'done', level: 'ok' });
  p.stream.send('problems', { problems: [{ path: 'a.mp3', name: 'a.mp3', kind: 'audio', level: 'failed', reason: 'needs-internet', fixes: ['try-again', 'leave-out'] }] });
  assert.equal(await going, 'gate'); await flush();
  const a = p.rows.get('a.mp3').li;
  assert.match(a.textContent, /No text · Needs the internet once to get the speech reader/);
  assert.deepEqual(fixesOf(a), ['Try again', 'Leave out']);
  assert.equal(a.querySelector('.fix').getAttribute('aria-label'), 'Try a.mp3 again');
  assert.equal(act(p).getAttribute('aria-disabled'), 'true');
  a.querySelector('.fix').click(); await flush();
  assert.equal(p.calls.filter(c => c.method === 'POST' && c.url.endsWith('/workflows/knowledge')).length, 2);
  assert.equal(p.calls.some(c => c.url.endsWith('/sources/decide')), false);
});

test('W3: Fix text saves the text; the row says your text, and after a reload Text ready', async () => {
  const p = page();
  await toGate(p); await flush();
  const c = p.rows.get('c.pdf').li;
  c.querySelectorAll('.fix').find(x => x.textContent === 'Fix text').click(); await flush();
  const field = c.querySelector('.run-text');
  assert.ok(field, 'the text opens in place');
  if (field.getAttribute('contenteditable') == null) field.click();   // the tiny DOM has no firstChild for openFix's own click
  field.textContent = 'The real words';
  field.dispatch('keydown', { key: 'Enter', metaKey: true }); await flush();
  const patch = p.calls.find(x => x.method === 'PATCH');
  assert.equal(patch.url, '/api/agents/x/knowledge/sources?path=c.pdf');
  assert.equal(patch.body.text, 'The real words');
  assert.match(c.textContent, /· your text ·/);
  assert.equal(c.querySelector('.row-verb').textContent, 'Fix text');
  // reopened: the server says c.pdf is ok now, so the row is a plain read row
  const q = page({ status: { state: 'stopped', plan, problems: [], files: { 'c.pdf': { path: 'c.pdf', step: 'done', level: 'ok' } } } });
  assert.equal(await q.run.resume(), 'gate'); await flush();
  assert.equal(q.rows.get('c.pdf').li.textContent, 'c.pdfText ready');
});

test('Continue after the gate; done lights the rows read and tells the page what was left out', async () => {
  const p = page({ decide: async () => ({ changed: [] }) });
  await toGate(p); await flush();
  p.rows.get('c.pdf').li.querySelectorAll('.fix').find(x => x.textContent === 'Leave out').click(); await flush();
  p.rows.get('b.pdf').li.querySelector('.fix').click(); await flush();
  act(p).click(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('step', { name: 'embedding' }); await flush();
  assert.equal(words(p), 'Learning…');
  assert.equal(act(p).hidden, true);
  p.stream.send('done', {}); await flush();
  assert.equal(p.line.hidden, true);
  assert.deepEqual(p.done, [{ read: [], out: ['c.pdf'] }]);
  assert.equal(p.rows.get('d.md').li.querySelector('.row-verb').textContent, 'Remove');   // rows back at rest
  // G24: the left-out row stays, with Undo; G17: Undo puts it back and runs Knowledge again
  const c = p.rows.get('c.pdf').li;
  assert.equal(c.textContent, 'c.pdftaken out of Knowledge · still on this Mac · Undo');
  assert.ok(c.querySelector('.row-name').classList.contains('out'));
  c.querySelector('.row-verb').click(); await flush();
  assert.deepEqual(p.calls.find(x => x.body && x.body.fix === 'undo').body, { path: 'c.pdf', fix: 'undo' });
  assert.equal(p.calls.at(-1).url, '/api/agents/x/workflows/knowledge');
  assert.equal(p.run.running, true);
});

test('done after a fresh read: onDone gets the paths read', async () => {
  const p = page();
  const going = p.run.start(); await flush();
  p.stream.send('plan', plan);
  for (const f of plan.files) p.stream.send('file', { path: f.path, step: 'done', level: 'ok' });
  p.stream.send('done', {});
  assert.equal(await going, 'done'); await flush();
  assert.deepEqual(p.done, [{ read: ['a.mp3', 'b.pdf', 'c.pdf', 'd.md'], out: [] }]);
});

test('resume: idle draws nothing (its state comes back); stopped comes back as the gate; running joins in', async () => {
  const idle = page();
  assert.equal(await idle.run.resume(), 'idle');
  assert.equal(idle.line.hidden, true);

  const stopped = page({ status: { state: 'stopped', plan, files: { 'd.md': { path: 'd.md', step: 'done', level: 'ok' } }, problems } });
  assert.equal(await stopped.run.resume(), 'gate');
  assert.equal(words(stopped), '2 need you · 2 have text');

  const running = page({ status: { state: 'running', plan, files: {} } });
  running.run.resume(); await flush();
  assert.equal(running.calls.filter(c => c.method === 'POST').length, 1);
  assert.equal(act(running).textContent, 'Stop');
});
