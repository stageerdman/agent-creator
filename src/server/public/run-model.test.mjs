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
  for (const reason of Object.keys(WHY)) {
    for (const path of ['x.key', 'notes/Deck.KEY', 'noext', '']) assert.equal(whyOf(reason, path), serverWhy(reason, path), `${reason} ${path}`);
  }
  assert.equal(whyOf('something-new'), serverWhy('something-new'));
  assert.equal(whyOf('not-readable-yet', 'a/x.key'), "Can't read .key files yet · still on this Mac");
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

test('running (G8): time left moves at most once a minute, and up only by 20 % or more', () => {
  const now = clock(), m = runModel({ now });
  m.apply('plan', plan);
  m.apply('file', { path: 'a.mp3', step: 'transcribing', level: 'pending', etaSec: 600 });
  assert.equal(m.line().text, 'Transcribing a.mp3 on this Mac · 0 of 3 · about 11 min left');   // 600 + 63 (b) + 2 (c) s
  now.add(30000);
  assert.equal(m.line().text, 'Transcribing a.mp3 on this Mac · 0 of 3 · about 11 min left');   // 30 s: not yet
  now.add(30000);
  assert.equal(m.line().text, 'Transcribing a.mp3 on this Mac · 0 of 3 · about 10 min left');   // a minute: down (605 s)
  m.apply('file', { path: 'a.mp3', etaSec: 700 });              // a bit slower (645 s, < 20 % up): stays
  now.add(60000);
  assert.equal(m.line().text, 'Transcribing a.mp3 on this Mac · 0 of 3 · about 10 min left');
  m.apply('file', { path: 'a.mp3', etaSec: 1500 });             // much slower (1445 s): goes up
  assert.equal(m.line().text, 'Transcribing a.mp3 on this Mac · 0 of 3 · about 24 min left');
  m.apply('file', { path: 'a.mp3', etaSec: 300 });              // then faster: not within the minute
  now.add(30000);
  assert.equal(m.line().text, 'Transcribing a.mp3 on this Mac · 0 of 3 · about 24 min left');
  m.apply('file', { path: 'a.mp3', step: 'done', level: 'ok' });
  m.apply('file', { path: 'b.mp4', step: 'done', level: 'ok' });
  assert.equal(m.line().text, 'Reading · 2 of 3');   // only reading left: no time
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

test('G20: a file read from its first sound track only gets a quiet note with Leave out, still there once done', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  m.apply('file', { path: 'b.mp4', step: 'done', level: 'ok', firstTrackOf: 2 });
  const note = { text: 'Has 2 sound tracks · only the first was read', leaveOut: true };
  assert.deepEqual(m.rowNote('b.mp4'), note);
  m.apply('done', {});
  assert.deepEqual(m.rowNote('b.mp4'), note);
});

test('paused, with and without an error', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  m.apply('file', { path: 'a.mp3', step: 'done', level: 'ok' });
  m.stop();
  assert.deepEqual(m.line(), { text: 'Paused · 2 of 5 have text', action: 'resume' });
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

test('P6: files left out before the read are not counted as having text, and keep their row note', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', { files: [...plan.files, { path: 'f.key', name: 'f.key', kind: 'other', level: 'left-out', reason: 'not-readable-yet' }] });
  for (const p of ['a.mp3', 'b.mp4', 'c.pdf']) m.apply('file', { path: p, step: 'done', level: 'ok' });
  m.apply('problems', { problems: [{ path: 'e.bin', name: 'e.bin', level: 'failed', reason: 'binary', fixes: [] }] });
  assert.equal(m.line().text, '1 need you · 4 have text · 1 left out');
  m.decide('e.bin', 'leave-out');
  assert.equal(m.line().text, 'All set · 4 have text, 1 taken out · 1 left out');
  assert.deepEqual(m.rowNote('f.key'), { text: "Can't read .key files yet · still on this Mac", mark: 'out' });
  m.apply('done', {});
  assert.deepEqual(m.rowNote('f.key'), { text: "Can't read .key files yet · still on this Mac", mark: 'out' });
});

test('D1/D2: the running line names verb and file; a long name is cut at 28 with the whole name in title', () => {
  const m = runModel({ now: clock() });
  const long = 'Quarterly all-hands recording March.mp3';
  m.apply('plan', { files: [{ path: long, name: long, kind: 'audio', durationSec: 60 }, { path: 'r.pdf', name: 'r.pdf', kind: 'pdf' }] });
  m.apply('file', { path: long, step: 'transcribing', level: 'pending', etaSec: 60 });
  const l = m.line();
  assert.match(l.text, /^Transcribing Quarterly all-…ing March\.mp3 on this Mac · 0 of 2 · /);
  assert.equal(l.text.split(' on this Mac')[0].replace('Transcribing ', '').length, 28);
  assert.equal(l.title, long);
  m.apply('file', { path: long, step: 'done', level: 'ok' });
  m.apply('file', { path: 'r.pdf', step: 'reading', level: 'pending' });
  assert.equal(m.line().text, 'Reading r.pdf · 1 of 2');
  assert.equal(m.line().title, undefined);
});

test('P9: waiting with changed files names them, one or many', () => {
  const m = runModel({ now: clock() });
  m.wait(12, 1);
  assert.deepEqual(m.line(), { text: '1 file changed · Build to read it again', action: null, waiting: true });
  m.wait(12, 2);
  assert.equal(m.line().text, '2 files changed · Build to read them again');
  m.wait(12);
  assert.equal(m.line().text, '12 files · waiting for Build');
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
  m.apply('step', { name: 'embedding', done: 12, total: 18 });   // G21
  assert.equal(m.line().text, 'Learning… 12 of 18');
  m.apply('done', {});
  assert.deepEqual(m.line(), { text: '1 had no text', action: null, done: true });
  assert.equal(m.rowNote('a.mp3'), null);
});

test('G10: a paused run comes back with no plan, with its counts and plain message', () => {
  const m = runModel({ now: clock() });
  assert.equal(m.load({ state: 'paused', done: 5, total: 19 }), true);
  assert.equal(m.phase, 'paused');
  assert.deepEqual(m.line(), { text: 'Paused · 5 of 19 have text', action: 'resume' });
  m.load({ state: 'paused', done: 5, total: 19, message: 'The disk is full' });
  assert.equal(m.line().text, 'Paused · 5 of 19 have text · The disk is full');
  m.apply('plan', plan);   // Continue: the fresh plan counts again
  assert.equal(m.line().action, 'stop');
});

test('G16: Stopping…, then Paused; a refused stop says so and the run goes on', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  m.askStop();
  assert.deepEqual(m.line(), { text: 'Stopping…', action: null, stopping: true });   // the view keeps the button, blank
  m.stopRefused();
  assert.deepEqual(m.line(), { text: "Couldn't stop", action: 'stop', again: true });
  m.apply('file', { path: 'a.mp3', step: 'done', level: 'ok' });
  assert.equal(m.line().text, "Couldn't stop");   // the run went on; the line still says so
  m.askStop();
  m.apply('error', { kind: 'cancelled', message: 'Stopped.' });
  assert.equal(m.line().text, 'Paused · 2 of 5 have text');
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

test('the one Build: Building · n files · time · on this Mac, then Transcribing … on this Mac · k of n, Writing, Built', () => {
  const m = runModel({ now: clock(), build: true });
  m.wait(3);
  assert.deepEqual(m.line(), { text: '3 files · waiting for Build', action: null, waiting: true });
  m.apply('plan', { files: [
    { path: 'talk.mp4', name: 'talk.mp4', kind: 'video', category: 'instructions', durationSec: 600 },
    { path: 'a.md', name: 'a.md', kind: 'text', category: 'knowledge' },
    { path: 'b.md', name: 'b.md', kind: 'text', category: 'knowledge', level: 'ok' },
  ] });
  assert.equal(m.line().text, 'Building · 3 files · less than a minute · on this Mac');
  assert.equal(m.line().action, 'stop');
  // a category's own plan joins the whole one: nothing counted twice
  m.apply('plan', { category: 'instructions', files: [{ path: 'talk.mp4', name: 'talk.mp4', kind: 'video', durationSec: 600 }] });
  assert.equal(m.line().text, 'Building · 3 files · less than a minute · on this Mac');
  m.apply('file', { path: 'talk.mp4', step: 'transcribing', progress: 0.1 });
  assert.match(m.line().text, /^Transcribing talk\.mp4 on this Mac · 0 of 2/);
  m.apply('file', { path: 'talk.mp4', step: 'done', level: 'ok' });
  m.apply('file', { path: 'a.md', step: 'done', level: 'failed', reason: 'empty' });
  assert.match(m.line().text, /· 2 of 2 · 1 has no text$/);
  m.apply('category', { category: 'instructions', state: 'building' });
  m.apply('category', { category: 'knowledge', state: 'building' });
  assert.equal(m.line().text, 'Writing Instructions and Knowledge · 3 files');
  m.apply('category', { category: 'instructions', state: 'done' });
  assert.equal(m.line().text, 'Writing Knowledge · 2 files');
  m.apply('done', {});
  assert.deepEqual(m.line(), { text: '1 had no text', action: null, done: true });
});

test('the Build never waits over a run: wait() is ignored once it started', () => {
  const m = runModel({ now: clock(), build: true });
  m.apply('plan', plan);
  m.wait(9);
  assert.notEqual(m.phase, 'waiting');
  assert.equal(runModel({ build: true }).line(), null, 'nothing placed: no line');
});
