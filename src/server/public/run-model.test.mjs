import test from 'node:test';
import assert from 'node:assert/strict';
import { runModel, timeText, cleanStart, etaSecOf, WHY, whyOf, problemKey } from './run-model.js';
import { whyOf as serverWhy } from '../../creator/sourceText/marks.mjs';

const clock = (t = 0) => { const c = () => t; c.add = ms => { t += ms; }; return c; };
const plan = {
  files: [
    { path: 'a.mp3', name: 'a.mp3', kind: 'audio', durationSec: 600 },
    { path: 'b.mp4', name: 'b.mp4', kind: 'video', durationSec: 1200 },
    { path: 'c.pdf', name: 'c.pdf', kind: 'pdf' },
    { path: 'd.txt', name: 'd.txt', kind: 'text', level: 'ok' },
    { path: 'e.bin', name: 'e.bin', kind: 'text', level: 'failed' },
  ], toDo: 3, alreadyText: 1,
};

test('the reasons say the same as the server', () => {
  for (const [reason, words] of Object.entries(WHY)) assert.equal(words, serverWhy(reason), reason);
  assert.equal(whyOf('something-new'), serverWhy('something-new'));
});

test('time reads plainly', () => {
  assert.equal(timeText(30), 'less than a minute');
  assert.equal(timeText(8 * 60), 'about 8 min');
  assert.equal(timeText(70 * 60), 'about 1 h 10 min');
  assert.equal(timeText(120 * 60), 'about 2 h');
  assert.equal(timeText(0), 'almost done');
  assert.equal(etaSecOf(600), 33);
});

test('the start of a text loses its header and first time mark', () => {
  assert.equal(cleanStart('# talk.mp3 — transcript\n[00:03] Hello there.\nNext line'), 'Hello there. Next line');
  assert.equal(cleanStart(null), null);
  assert.equal(cleanStart('  \n '), null);
});

test('plan line: files, what to transcribe, what it cannot read', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  const l = m.line();
  assert.equal(l.text, "5 files · 2 to transcribe, about 2 min · on this Mac · 1 it can't read");
  assert.equal(l.action, 'stop');
  m.apply('plan', { files: [{ path: 'x.txt', kind: 'text' }] });
  assert.equal(m.line().text, '1 file · on this Mac');
});

test('running: count, time left that never goes up and moves at most every 10 s', () => {
  const now = clock(), m = runModel({ now });
  m.apply('plan', plan);
  m.apply('file', { path: 'a.mp3', step: 'transcribing', level: 'pending', etaSec: 33 });
  const first = m.line().text;
  assert.match(first, /^2 of 5 · about 2 min left$/);
  now.add(5000);
  assert.equal(m.line().text, first);
  m.apply('file', { path: 'a.mp3', step: 'done', level: 'ok' });
  m.apply('file', { path: 'b.mp4', step: 'transcribing', level: 'pending', etaSec: 300 });   // a slower guess: still never up
  now.add(10000);
  assert.equal(m.line().text, '3 of 5 · about 2 min left');
  m.apply('file', { path: 'b.mp4', step: 'done', level: 'ok' });
  assert.equal(m.line().text, '4 of 5');   // only reading left: no time
});

test('waiting behind another agent', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  m.apply('file', { path: 'a.mp3', step: 'waiting', level: 'pending', behind: 'Ada' });
  assert.match(m.line().text, /^Waiting for Ada's files · then about \d+ min$/);
});

test('row notes: each step and mark', () => {
  const now = clock(), m = runModel({ now });
  m.apply('plan', plan);
  assert.equal(m.rowNote('a.mp3').text, 'Waiting');
  assert.equal(m.rowNote('d.txt'), null);   // had text before: at rest
  m.apply('file', { path: 'c.pdf', step: 'reading', level: 'pending' });
  assert.equal(m.rowNote('c.pdf').text, 'Reading…');
  m.apply('file', { path: 'a.mp3', step: 'transcribing', level: 'pending', etaSec: 240 });
  now.add(120000);
  const t = m.rowNote('a.mp3');
  assert.equal(t.text, 'Transcribing · about 2 min left');
  assert.equal(t.bar, 0.5);
  now.add(1000000);
  assert.equal(m.rowNote('a.mp3').bar, 0.95);
  assert.equal(m.rowNote('a.mp3').text, 'Transcribing · almost done');
  m.apply('file', { path: 'a.mp3', step: 'done', level: 'doubtful', reason: 'low-confidence' });
  assert.deepEqual(m.rowNote('a.mp3'), { text: 'Needs a look · ' + WHY['low-confidence'], strong: true, mark: 'doubt' });
  m.apply('file', { path: 'c.pdf', step: 'done', level: 'failed', reason: 'scanned-pdf' });
  assert.equal(m.rowNote('c.pdf').mark, 'fail');
  m.apply('file', { path: 'b.mp4', step: 'done', level: 'ok' });
  assert.equal(m.rowNote('b.mp4').text, 'Text ready');
});

test('paused, with and without an error', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  m.apply('file', { path: 'a.mp3', step: 'done', level: 'ok' });
  m.stop();
  assert.deepEqual(m.line(), { text: 'Paused · 2 of 5 have text', action: 'continue' });
  m.apply('error', { kind: 'disk', message: 'The disk is full' });
  assert.equal(m.line().text, 'Paused · 2 of 5 have text · The disk is full');
  m.apply('error', { kind: 'cancelled', message: 'x' });
  assert.equal(m.line().text, 'Paused · 2 of 5 have text');
});

test('the gate: need you, then all set with what was taken out', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  for (const p of ['a.mp3', 'b.mp4']) m.apply('file', { path: p, step: 'done', level: 'ok' });
  m.apply('file', { path: 'c.pdf', step: 'done', level: 'failed', reason: 'scanned-pdf' });
  const probs = [{ path: 'c.pdf', name: 'c.pdf', level: 'failed', reason: 'scanned-pdf', fixes: [] }, { path: 'e.bin', name: 'e.bin', level: 'failed', reason: 'binary', fixes: [] }];
  m.apply('problems', { problems: probs });
  assert.equal(m.line().text, '2 need you · 3 have text');
  assert.equal(m.line().ready, false);
  m.decide('c.pdf', 'read-with-claude');
  m.decide('e.bin', 'leave-out');
  assert.equal(m.line().text, 'All set · 4 have text, 1 taken out');
  assert.equal(m.line().live, 'All set');
  assert.deepEqual(m.out, ['e.bin']);
  m.decide('e.bin', 'undo');
  assert.equal(m.line().text, '1 need you · 4 have text');
});

test('a grouped problem counts once', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  const g = { path: null, paths: ['a.mp3', 'b.mp4'], name: null, level: 'failed', reason: 'no-transcriber', fixes: ['leave-out'] };
  m.apply('problems', { problems: [g] });
  assert.match(m.line().text, /^1 need you/);
  assert.equal(problemKey(g), 'group:a.mp3|b.mp4');
});

test('building and done', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  m.apply('step', { name: 'instructions' });
  assert.deepEqual(m.line(), { text: 'Merging…', action: null });
  m.apply('step', { name: 'embedding' });
  assert.equal(m.line().text, 'Learning…');
  m.apply('done', {});
  assert.equal(m.line(), null);
  assert.equal(m.rowNote('a.mp3'), null);
});

test('load: a stopped run comes back as the gate, a running one as running', () => {
  const m = runModel({ now: clock() });
  assert.equal(m.load({ state: 'idle' }), false);
  assert.equal(m.load({ state: 'stopped', plan, files: { 'c.pdf': { path: 'c.pdf', step: 'done', level: 'failed', reason: 'binary' } }, problems: [{ path: 'c.pdf', level: 'failed' }] }), true);
  assert.equal(m.phase, 'gate');
  m.load({ state: 'running', plan, files: { 'a.mp3': { path: 'a.mp3', step: 'transcribing' } } });
  assert.equal(m.phase, 'running');
  assert.equal(m.ticking, true);
});
