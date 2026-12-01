import test from 'node:test';
import assert from 'node:assert/strict';
import { stepOf } from './run-flies.js';
import { runModel } from './run-model.js';

const clock = (t = 0) => { const c = () => t; c.add = ms => { t += ms; }; return c; };
const plan = { files: [
  { path: 'a.mp3', name: 'a.mp3', kind: 'audio', durationSec: 600 },
  { path: 'b.mp4', name: 'b.mp4', kind: 'video', durationSec: 1200 },
  { path: 'd.txt', name: 'd.txt', kind: 'text', level: 'ok' },
  { path: 'e.bin', name: 'e.bin', kind: 'text', level: 'failed' },
] };
const byId = m => Object.fromEntries(m.flies().map(f => [f.fileId, f]));

test('percent → step: five even steps, 80 % and up is step 5', () => {
  assert.deepEqual([0, 0.19, 0.2, 0.59, 0.8, 0.99, 1].map(stepOf), [1, 1, 2, 3, 5, 5, 5]);
});

test('flies: waiting, transcribing with its step, done only from the server, needs-you', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  m.apply('file', { path: 'a.mp3', name: 'a.mp3', step: 'transcribing', progress: 1, etaSec: 30 });
  const f = byId(m);
  assert.deepEqual(f['a.mp3'], { fileId: 'a.mp3', state: 'transcribing', progress: 1, step: 5 });   // 100 % is still not done
  assert.deepEqual(f['b.mp4'], { fileId: 'b.mp4', state: 'waiting', progress: null, step: 0 });
  assert.equal(f['d.txt'].state, 'done');
  assert.equal(f['d.txt'].live, undefined);   // there before the run: no First light
  assert.equal(f['e.bin'].state, 'needs-you');
  m.apply('file', { path: 'a.mp3', step: 'done', level: 'ok' });
  assert.deepEqual(byId(m)['a.mp3'], { fileId: 'a.mp3', state: 'done', progress: null, step: 0, live: true });
});

test('progress never goes back within a file; the estimate fills in without a percent', () => {
  const now = clock(), m = runModel({ now });
  m.apply('plan', plan);
  m.apply('file', { path: 'a.mp3', step: 'transcribing', progress: 0.5, etaSec: 100 });
  m.flies();
  m.apply('file', { path: 'a.mp3', progress: 0.3 });
  assert.equal(byId(m)['a.mp3'].progress, 0.5);
  m.apply('file', { path: 'b.mp4', step: 'transcribing', etaSec: 100 });
  now.add(40000);
  assert.equal(byId(m)['b.mp4'].progress, 0.4);
  assert.equal(byId(m)['b.mp4'].step, 3);
});

test('Stop: unfinished files stop, the cut one is marked and named when it ran over a minute', () => {
  const now = clock(), m = runModel({ now });
  m.apply('plan', plan);
  m.apply('file', { path: 'b.mp4', name: 'b.mp4', step: 'transcribing', progress: 0.4, etaSec: 300 });
  now.add(90000);
  m.stop();
  m.apply('error', { kind: 'cancelled' });
  const f = byId(m);
  assert.deepEqual(f['b.mp4'], { fileId: 'b.mp4', state: 'stopped', progress: null, step: 0, cut: true });
  assert.equal(f['a.mp3'].state, 'stopped');
  assert.equal(f['d.txt'].state, 'done');
  assert.equal(f['e.bin'].state, 'needs-you');
  assert.deepEqual(m.line(), { text: 'Paused · 1 of 4 have text · b.mp4 starts over', action: 'resume' });
  assert.equal(m.rowNote('b.mp4'), null);
});

test('the server\'s cut wins, a short one is not named, and the GET brings it back', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  m.apply('error', { kind: 'cancelled', cut: { path: 'a.mp3', name: 'a.mp3', elapsedSec: 20 } });
  assert.equal(m.line().text, 'Paused · 1 of 4 have text');
  assert.equal(byId(m)['a.mp3'].cut, true);
  m.load({ state: 'paused', done: 1, total: 4, plan, cut: { path: 'b.mp4', name: 'b.mp4', elapsedSec: 400 } });
  assert.equal(m.line().text, 'Paused · 1 of 4 have text · b.mp4 starts over');
});

test('askResume: the planned line and Stop at once; done files stay, the rest wait, none breathes', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  m.apply('file', { path: 'a.mp3', step: 'done', level: 'ok' });
  m.apply('file', { path: 'b.mp4', step: 'transcribing', progress: 0.6 });
  m.stop();
  m.askResume();
  assert.equal(m.phase, 'plan');
  assert.equal(m.line().action, 'stop');
  const f = byId(m);
  assert.equal(f['a.mp3'].state, 'done');
  assert.equal(f['b.mp4'].state, 'waiting');
  assert.equal(f['b.mp4'].cut, undefined);
});

test('the gate: undecided problems need you, the rest are done; building lights them all', () => {
  const m = runModel({ now: clock() });
  m.apply('plan', plan);
  m.apply('problems', { problems: [{ path: 'e.bin', level: 'failed' }] });
  assert.deepEqual(m.flies().map(f => f.state), ['done', 'done', 'done', 'needs-you']);
  m.apply('step', { name: 'embedding' });
  assert.ok(m.flies().every(f => f.state === 'done'));
});

test('past the cap the drawn flies stand for the run by share', () => {
  const files = Array.from({ length: 4000 }, (_, i) => ({ path: `f${i}.txt`, kind: 'text', ...(i < 1000 ? { level: 'ok' } : {}) }));
  files[3999].level = 'failed';
  const m = runModel({ now: clock() });
  m.apply('plan', { files });
  m.apply('file', { path: 'f1500.txt', step: 'reading' });
  const fl = m.flies();
  const n = st => fl.filter(f => f.state === st).length;
  assert.equal(fl.length, 3000);
  assert.ok(Math.abs(n('done') - 750) <= 1, `done ${n('done')}`);
  assert.equal(n('needs-you'), 1);
  assert.equal(n('transcribing'), 1);
});
