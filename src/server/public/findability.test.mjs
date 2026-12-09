// Findability F1–F5 (update v1 / design-jony.md): a run is found and rejoined wherever it was started.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { fileRow } from './file-row.js';
import { mountRun } from './run-view.js';
import { runWord } from './agent-list.js';
import { readFile } from 'node:fs/promises';

const flush = async (n = 8) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
const enc = new TextEncoder();
const ev = (e, d) => enc.encode(`event: ${e}\ndata: ${JSON.stringify(d)}\n\n`);
const live = signal => {
  let c; const body = new ReadableStream({ start(x) { c = x; } });
  if (signal) signal.addEventListener('abort', () => { try { c.error(new Error('aborted')); } catch {} });
  return { res: new Response(body), send: (e, d) => c.enqueue(ev(e, d)), drop: () => c.error(new TypeError('network')) };
};
const plan = { files: [
  { path: 'a.mp3', name: 'a.mp3', kind: 'audio', durationSec: 3000 },
  { path: 'd.md', name: 'd.md', kind: 'text' },
], toDo: 2, alreadyText: 0 };

/* A page with a hand-driven clock: timers wait until `tick(ms)` moves the clock past them. */
function page({ get = () => ({ state: 'idle' }), reveal } = {}) {
  const doc = tinyDoc(), line = doc.createElement('p'), list = doc.createElement('ul');
  doc.body.append(line, list);
  doc.visibilityState = 'visible';
  const rows = new Map(), calls = [];
  let stream = null, clock = 0, id = 0;
  const timeouts = [], intervals = new Map(), winListeners = {};
  for (const f of plan.files) { const r = fileRow({ doc, path: f.path, name: f.name, where: 'Knowledge', remove: async () => {} }); rows.set(f.path, r); list.append(r.li); }
  const fetch = async (url, o = {}) => {
    calls.push({ url, method: o.method || 'GET' });
    if (url.endsWith('/workflows/knowledge') && o.method === 'POST') { stream = live(o.signal); return stream.res; }
    if (url.endsWith('/workflows/knowledge')) { const s = get(); if (s instanceof Error) throw s; return new Response(JSON.stringify(s)); }
    return new Response('null', { status: 404 });
  };
  const win = {
    setInterval: (f, ms) => { intervals.set(++id, { f, ms }); return id; }, clearInterval: i => intervals.delete(i),
    setTimeout: (f, ms) => { timeouts.push({ at: clock + ms, f, id: ++id }); return id; },
    clearTimeout: i => { const k = timeouts.findIndex(t => t.id === i); if (k >= 0) timeouts.splice(k, 1); },
    addEventListener: (t, f) => { (winListeners[t] ||= []).push(f); },
    removeEventListener: (t, f) => { winListeners[t] = (winListeners[t] || []).filter(x => x !== f); },
  };
  const run = mountRun({ doc, fetch, url: '/api/agents/x', line, list, rowFor: p => rows.get(p) || null, addRow: () => null, win, now: () => clock, ...(reveal && { reveal }) });
  /* Move the clock by ms, firing every timeout due on the way (in order), letting each settle. */
  const tick = async ms => {
    const end = clock + ms;
    for (;;) {
      timeouts.sort((a, b) => a.at - b.at);
      const t = timeouts[0]; if (!t || t.at > end) break;
      timeouts.shift(); clock = Math.max(clock, t.at); t.f(); await flush();
    }
    clock = end; await flush();
  };
  const every = ms => [...intervals.values()].filter(i => i.ms === ms);
  return { doc, win, winListeners, line, rows, calls, run, tick, every, get stream() { return stream; } };
}
const words = p => p.line.querySelector('.run-words').textContent;
const act = p => p.line.querySelector('.run-act');
const gets = p => p.calls.filter(c => c.method === 'GET' && c.url.endsWith('/workflows/knowledge')).length;
const posts = p => p.calls.filter(c => c.method === 'POST' && c.url.endsWith('/workflows/knowledge')).length;
const running = { state: 'running', plan, files: { 'd.md': { path: 'd.md', step: 'done', level: 'ok' } } };

/* F1.2: at the gate, Continue (aria-disabled) or the words `n need you` select DNA first, then focus the first fix. */
const stopped = { state: 'stopped', plan, files: {}, problems: [
  { path: 'a.mp3', name: 'a.mp3', kind: 'audio', level: 'failed', reason: 'no-audio', why: 'No sound in it', start: null, fixes: ['leave-out'] },
] };
async function atGate() {
  const seen = [];
  const p = page({ get: () => stopped, reveal: () => seen.push(p.doc.activeElement) });
  assert.equal(await p.run.resume(), 'gate');
  await flush();
  return { p, seen };
}
const isFix = el => !!el && el.classList.contains('fix');

test('F1.2. Gate on another tab: clicking Continue selects DNA, then focus goes to the first fix', async () => {
  const { p, seen } = await atGate();
  assert.match(words(p), /^1 need you/);
  assert.equal(act(p).getAttribute('aria-disabled'), 'true');
  p.doc.activeElement = null;
  act(p).click(); await flush();
  assert.equal(seen.length, 1);
  assert.equal(isFix(seen[0]), false, 'DNA is selected before focus moves');
  assert.ok(isFix(p.doc.activeElement));
});

test('F1.2. Gate: clicking the words `1 need you` does the same as Continue', async () => {
  const { p, seen } = await atGate();
  p.doc.activeElement = null;
  p.line.querySelector('.run-words').click(); await flush();
  assert.equal(seen.length, 1);
  assert.ok(isFix(p.doc.activeElement));
});

test('F1.2. While running, clicking the words does nothing (no reveal, no focus jump)', async () => {
  const seen = [];
  const p = page({ reveal: () => seen.push(1) });
  await midRun(p);
  p.line.querySelector('.run-words').click(); await flush();
  assert.equal(seen.length, 0);
});

test('F1.2. The agent page has one section.run, in the header after the description and before the tabs, sticky', async () => {
  const html = await readFile(new URL('./agent-page.html', import.meta.url), 'utf8');
  assert.equal(html.match(/<section class="run"/g).length, 1);
  const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
  assert.ok(header.includes('<section class="run"'), 'inside the header');
  assert.ok(header.indexOf('id="desc"') < header.indexOf('<section class="run"'), 'after the description');
  assert.ok(html.indexOf('<section class="run"') < html.indexOf('id="views"'), 'above the tabs');
  assert.match(html, /position:\s*sticky/);
});

test('F1.3. Home word: one word per state, the only number is the need-you count, nothing when idle or done', () => {
  assert.equal(runWord({ run: 'transcribing' }), 'Transcribing…');
  assert.equal(runWord({ run: 'reading' }), 'Reading…');
  assert.equal(runWord({ run: 'waiting' }), 'Waiting…');
  assert.equal(runWord({ run: 'paused' }), 'Paused');
  assert.equal(runWord({ run: 'building' }), 'Learning…');
  assert.equal(runWord({ run: 'gate', need: 2 }), '2 need you');
  assert.equal(runWord({ run: null }), '');
  assert.equal(runWord({}), '');
  assert.equal(runWord({ run: 'gate', need: 0 }), '', 'all decided: the description comes back');
});

test('F1.3/F4.1. Home puts the word in the description slot in --text and asks every 5 s only while visible', async () => {
  const html = await readFile(new URL('./agent-home.html', import.meta.url), 'utf8');
  assert.match(html, /\.row \.desc\.run \{ color: var\(--text\); \}/);
  assert.match(html, /const word = runWord\(r\.a\), line = word \|\| descOf\(r\.a\)/);
  assert.match(html, /setInterval\(words, 5e3\)/);
  assert.match(html, /document\.visibilityState !== 'visible'\) return/);
  assert.match(html, /addEventListener\('visibilitychange', words\)/);
});

async function midRun(p) {
  p.run.start(); await flush();
  p.stream.send('plan', plan);
  p.stream.send('file', { path: 'd.md', step: 'done', level: 'ok' }); await flush();
}

test('F4.3. A dropped stream keeps its running line, shows no Resume, and rejoins when the app says running', async () => {
  let answer = new Error('offline');
  const p = page({ get: () => answer });
  await midRun(p);
  const before = words(p);
  assert.match(before, /^Reading · 1 of 2 · /);
  p.stream.drop(); await flush();
  assert.equal(p.run.rejoining, true);
  assert.match(words(p), /^Reading · 1 of 2 · /);                // the line keeps its state
  assert.notEqual(act(p).textContent, 'Resume');
  assert.equal(gets(p), 0); await p.tick(0);          // GET at once
  assert.equal(gets(p), 1);
  await p.tick(1000); assert.equal(gets(p), 2);       // then after 1 s
  answer = running;
  await p.tick(2000);                                 // then after 2 s: it answers running
  assert.equal(p.run.rejoining, false);
  assert.equal(posts(p), 2);                          // joins the run's stream again
  assert.match(words(p), /^Reading · 1 of 2 · /);
  assert.equal(act(p).textContent, 'Stop');
});

test('F4.3. No answer for 30 s: Lost touch, no button; for 2 min: Paused with Resume', async () => {
  const p = page({ get: () => new Error('offline') });
  await midRun(p);
  p.stream.drop(); await flush();
  await p.tick(25000);
  assert.match(words(p), /^Reading · 1 of 2 · /);
  await p.tick(15000);                                // 30 s gone at the 10 s step after 8 s backoff
  assert.equal(words(p), 'Lost touch with the run · trying again');
  assert.ok(act(p).hidden || act(p).classList.contains('blank') || act(p).textContent === '');
  await p.tick(90000);
  assert.match(words(p), /^Paused · /);
  assert.equal(act(p).textContent, 'Resume');
  assert.equal(p.run.rejoining, false);
  const n = gets(p); await p.tick(60000); assert.equal(gets(p), n);   // it stops asking
});

test('F4.3. A run that ended while the stream was down is shown done, not paused', async () => {
  let answer = new Error('offline');
  const p = page({ get: () => answer });
  await midRun(p);
  p.stream.drop(); await flush();
  answer = { state: 'ready' };
  await p.tick(0);
  assert.equal(p.run.rejoining, false);
  assert.equal(p.run.model.phase, 'done');
});

test('F4.1. watch(): asks every 3 s only while visible and idle; once on focus and on becoming visible', async () => {
  const p = page();
  p.run.watch();
  const [iv] = p.every(3000); assert.ok(iv);
  p.doc.visibilityState = 'hidden';
  await iv.f(); await flush();
  assert.equal(gets(p), 0);                           // never while hidden
  p.doc.visibilityState = 'visible';
  for (const f of p.doc.listeners.visibilitychange) f(); await flush();
  assert.equal(gets(p), 1);
  await iv.f(); await flush();
  assert.equal(gets(p), 2);
  for (const f of p.winListeners.focus) f(); await flush();
  assert.equal(gets(p), 3);
  p.run.unwatch();
  assert.equal(p.every(3000).length, 0);
  assert.equal(p.doc.listeners.visibilitychange.length, 0);
});

test('F4.1. An idle page picks up a run started elsewhere: the line is drawn and it joins the stream', async () => {
  let answer = { state: 'idle' };
  const p = page({ get: () => answer });
  p.run.watch();
  const [iv] = p.every(3000);
  await iv.f(); await flush();
  assert.equal(p.line.hidden, true);
  assert.equal(posts(p), 0);
  answer = running;
  await iv.f(); await flush();
  assert.equal(p.line.hidden, false);
  assert.match(words(p), /^Reading · 1 of 2 · /);
  assert.equal(posts(p), 1);
  const n = gets(p); await iv.f(); await flush();
  assert.equal(gets(p), n);                           // not while its own run is on
});
