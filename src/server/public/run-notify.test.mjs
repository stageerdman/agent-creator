// G3: one quiet notice at the gate or when done, only while the person is elsewhere.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runNotifier, gateWords, doneWords } from './run-notify.js';

function env({ permission = 'granted', hidden = true, notification = true } = {}) {
  const on = {}, sent = [], asked = [];
  const listen = (k, fn) => { (on[k] ||= []).push(fn); };
  const doc = { title: 'Agent Creator', hidden, hasFocus: () => !hidden, addEventListener: listen };
  function N(text, o) { this.text = text; this.o = o; this.closed = false; sent.push(this); }
  N.prototype.close = function () { this.closed = true; };
  N.permission = permission;
  N.requestPermission = () => { asked.push(1); return Promise.resolve('granted'); };
  const win = { document: doc, addEventListener: listen, focus() {}, ...(notification && { Notification: N }) };
  const fire = k => (on[k] || []).forEach(fn => fn());
  return { win, doc, sent, asked, fire, store: {} };
}

test('the words', () => {
  assert.equal(gateWords('Mira', 2), 'Mira needs you · 2 files');
  assert.equal(doneWords('Mira', 19), 'Mira is ready · 19 files');
  assert.equal(doneWords('Mira', 1), 'Mira is ready · 1 file');
});

test('away: one silent system notice; clicking it brings you back to the gate', () => {
  const e = env(), back = [];
  const n = runNotifier({ win: e.win, store: e.store, onBack: k => back.push(k) });
  assert.equal(n.gate('Mira', 2), true);
  assert.equal(e.sent.length, 1);
  assert.equal(e.sent[0].text, 'Mira needs you · 2 files');
  assert.equal(e.sent[0].o.silent, true);
  e.sent[0].onclick();
  assert.deepEqual(back, ['gate']);
  assert.equal(e.sent[0].closed, true);
});

test('in front: nothing at all', () => {
  const e = env({ hidden: false });
  const n = runNotifier({ win: e.win, store: e.store });
  assert.equal(n.done('Mira', 19), false);
  assert.equal(e.sent.length, 0);
  assert.equal(e.doc.title, 'Agent Creator');
});

test('no notifications (a plain browser, or no yes): the tab title says it until you come back', () => {
  const e = env({ notification: false }), back = [];
  const n = runNotifier({ win: e.win, store: e.store, onBack: k => back.push(k) });
  n.done('Mira', 19);
  assert.equal(e.doc.title, 'Mira is ready · 19 files');
  e.fire('focus');
  assert.equal(e.doc.title, 'Agent Creator');
  assert.deepEqual(back, ['done']);
});

test('in the Mac app: one notice through the app, the title stays; coming back still goes to the gate', async () => {
  const e = env({ permission: 'default' }), back = [], said = [];
  const n = runNotifier({ win: e.win, store: e.store, onBack: k => back.push(k), system: async t => { said.push(t); return true; } });
  assert.equal(n.gate('Mira', 2), true);
  await new Promise(r => setTimeout(r, 0));
  assert.deepEqual(said, ['Mira needs you · 2 files']);
  assert.equal(e.sent.length, 0);
  assert.equal(e.doc.title, 'Agent Creator');
  e.fire('focus');
  assert.deepEqual(back, ['gate']);
});

test('the app cannot show it (plain browser): the tab title says it', async () => {
  const e = env({ notification: false });
  const n = runNotifier({ win: e.win, store: e.store, system: async () => false });
  n.done('Mira', 19);
  await new Promise(r => setTimeout(r, 0));
  assert.equal(e.doc.title, 'Mira is ready · 19 files');
});

test('default system posts to /api/notify', async () => {
  const e = env({ notification: false }), calls = [];
  e.win.fetch = async (url, o) => { calls.push([url, JSON.parse(o.body)]); return { ok: true, json: async () => ({ shown: true }) }; };
  const n = runNotifier({ win: e.win, store: e.store });
  n.done('Mira', 1);
  await new Promise(r => setTimeout(r, 0));
  assert.deepEqual(calls, [['/api/notify', { text: 'Mira is ready · 1 file' }]]);
  assert.equal(e.doc.title, 'Agent Creator');
});

test('permission: asked once, only at a run of 10 minutes or more, never again', () => {
  const e = env({ permission: 'default' });
  const n = runNotifier({ win: e.win, store: e.store });
  n.estimate(null); n.estimate(9 * 60);
  assert.equal(e.asked.length, 0);
  n.estimate(10 * 60);
  n.estimate(30 * 60);
  assert.equal(e.asked.length, 1);
  const again = runNotifier({ win: e.win, store: e.store });   // a later visit, after a no
  again.estimate(60 * 60);
  assert.equal(e.asked.length, 1);
});
