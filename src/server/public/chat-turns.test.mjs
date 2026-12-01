// The in-chat Build and Finish cards (design/one-card-build.md), Esc to stop and typing while Sketcher thinks
// (Reports/create-card-esc-queue-behaviours.md). Pure helpers, plus checks on the page's wiring.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { streamChat, stopTurns, escAction, giveBack, BUILD_ASK, FINISH_ASK, hasLinked } from './left-side.js';
const HTML = readFileSync(new URL('./new-agent.html', import.meta.url), 'utf8');
const SRC = readFileSync(new URL('./left-side.js', import.meta.url), 'utf8');
const sse = events => events.map(([e, d]) => `event: ${e}\ndata: ${JSON.stringify(d)}\n\n`).join('');
const fnBody = name => { const i = SRC.indexOf(`function ${name}(`); assert.ok(i >= 0, `no ${name}`); return SRC.slice(i, SRC.indexOf('\n  }\n', i)); };

test('T1. no Create anywhere: one Build card, one Finish card, one way to save', () => {
  assert.doesNotMatch(HTML, /sketcher-create|dna-talk/);
  assert.doesNotMatch(SRC, /offerCreate|showCreate|cardLine|'Create'/);
  assert.doesNotMatch(HTML, /<button[^>]*>\s*(Create|Keep|Build|Finish)\s*</, 'the cards are made in script, none in the markup');
  assert.equal(SRC.match(/\/save`/g).length, 1, 'one way to finish');
  assert.match(HTML, /<div id="sketcher-log"[^>]*><\/div>\s*<div id="finish-slot"><\/div>\s*<form id="sketcher-form">/, 'Finish sits above the box');
});

test('T2. the Build card comes only from the server build-card event, after the answer', async () => {
  const run = async events => { let p = false; await streamChat({ fetch: async () => new Response(sse(events)), id: 'x', message: 'hi', onBuildCard: () => { p = true; } }); return p; };
  assert.equal(await run([['build-card', { card: { why: 'ok' } }], ['done', { say: 'Build?' }]]), true);
  assert.equal(await run([['done', { say: 'Shall I build her? Press Build.' }]]), false, 'words never bring a card');
  assert.match(SRC, /if \(proposed\) await offerBuild\(t\.reply\);/);
  assert.equal(SRC.match(/offerBuild\(/g).length, 2, 'defined once, called once');
});

test('T3. the card words and the linked-file rule', () => {
  assert.equal(BUILD_ASK, 'We have enough knowledge to build a proper agent. Do you want to build it, or add more knowledge?');
  assert.equal(FINISH_ASK, 'Are you satisfied with the agent?');
  assert.equal(hasLinked(null), false);
  assert.equal(hasLinked({ files: [] }), false);
  assert.equal(hasLinked({ files: [{ removed: true }, { state: 'removed' }] }), false);
  assert.equal(hasLinked({ files: [{ state: 'placed' }] }), true);
});

test('T4. typing while Sketcher thinks: the box is never locked (only a build rests it, build-moment §9); a queued line waits until its turn starts', async () => {
  assert.doesNotMatch(SRC, /\bbusy\b/);
  assert.doesNotMatch(SRC, /box\.disabled|form\.inert|aria-busy/);
  assert.deepEqual(SRC.match(/box\.readOnly = [^;]+/g), ['box.readOnly = !!lockPhase'], 'read-only only from lock()');
  let queued = 0; const texts = [];
  const say = await streamChat({ fetch: async () => new Response(sse([['queued', {}], ['delta', { text: 'Next.' }], ['done', { say: 'Next.' }]])), id: 'x', message: 'and one more', onQueued: () => queued++, onText: t => texts.push(t) });
  assert.equal(queued, 1); assert.deepEqual(texts, ['Next.']); assert.equal(say, 'Next.');
  // In the page: a send while a turn runs is dim ('queued'); begin() clears it (first words, or the turn ahead ends).
  assert.match(SRC, /if \(turns\.length === 1\) begin\(t\); else mine\.classList\.add\('queued'\);/);
  assert.match(SRC, /const onQueued = \(\) => \{ if \(!t\.reply\) mine\.classList\.add\('queued'\); \};/);
  assert.match(fnBody('begin'), /t\.mine\.classList\.remove\('queued'\)/);
  assert.match(fnBody('finish'), /if \(turns\[0\]\) begin\(turns\[0\]\)/);
  assert.match(HTML, /#sketcher-log > \.you\.queued, #sketcher-log > \.you\.unsent \{ opacity: \.55; \}/);
});

test('T5. Esc: stop while a turn runs or waits, close when idle, nothing when the panel is shut', async () => {
  assert.equal(escAction({ open: true, running: true }), 'stop');
  assert.equal(escAction({ open: true, running: false }), 'close');
  assert.equal(escAction({ open: false, running: true }), null);
  assert.equal(escAction(), null);
  let call;
  const fetch = async (url, init) => { call = { url, method: init.method }; return new Response(JSON.stringify({ stopped: 2 })); };
  assert.equal(await stopTurns({ fetch, id: 'a b' }), 2);
  assert.deepEqual(call, { url: '/api/agents/a%20b/stop', method: 'POST' });
  assert.equal(await stopTurns({ fetch: async () => new Response('{"stopped":0}'), id: 'x' }), 0);
  await assert.rejects(stopTurns({ fetch: async () => new Response('{}', { status: 404 }), id: 'x' }));
  // Sketcher's turns before the build, the agent's chat after it.
  assert.ok(SRC.includes("const act = escAction({ open, running: mode === 'agent' ? !!(chat && chat.running()) : turns.length > 0 }); if (!act) return;"));
  assert.ok(SRC.includes("if (act === 'stop') { if (mode === 'agent') chat.stop(); else stop(); } else closePanel();"));
  assert.equal(SRC.match(/await stopTurns\(\{/g).length, 1, 'one way to stop');
  assert.equal(SRC.match(/\/stop`/g).length, 1);
});

test('T6. a stopped turn reads calmly: kind cancelled → a quiet "Stopped" note, no dot, never red', async () => {
  const err = await streamChat({ fetch: async () => new Response(sse([['delta', { text: 'As a corporate' }], ['error', { kind: 'cancelled', message: 'killed' }]])), id: 'x', message: 'hi' }).catch(e => e);
  assert.equal(err.kind, 'cancelled');
  const other = await streamChat({ fetch: async () => new Response(sse([['error', { kind: 'internal' }]])), id: 'x', message: 'hi' }).catch(e => e);
  assert.equal(other.kind, 'internal');
  assert.match(SRC, /if \(err && err\.kind === 'cancelled'\) stopped\(t\);/);
  const body = fnBody('stopped');
  assert.match(body, /line\('note', 'Stopped'/);
  assert.match(body, /classList\.remove\('wait', 'answer', 'settle'\)/, 'the thinking dot goes');
  assert.doesNotMatch(body, /err/, 'not an error');
  assert.match(body, /box\.value = giveBack\(box\.value, \[t\.message\]\)/, 'words that never ran go back in the box');
  assert.doesNotMatch(HTML, /\.note[^{]*\{[^}]*#FF6B5E/);
});

test('T7. words never get lost: they go back after what is in the box, one per line', () => {
  assert.equal(giveBack('', ['she hates small talk']), 'she hates small talk');
  assert.equal(giveBack('half typed', ['one', 'two']), 'half typed\none\ntwo');
  assert.equal(giveBack('trailing  \n', ['x']), 'trailing\nx');
});
