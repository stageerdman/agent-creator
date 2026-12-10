import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { travels, travelsOf, knowledgeLine, formatSize, madeLine, STAYS, BROKEN, NEWER, mountImport } from './agent-file-view.js';

const tick = () => new Promise(r => setTimeout(r, 0));
const PREVIEW = { name: 'Ada', description: 'A careful reader.', look: null, photo: null, sources: ['a.pdf', 'b.md'], skills: 0, clash: null };

test('the words: knowledge line, travels, stays, sizes, made', () => {
  assert.equal(knowledgeLine(1), 'Knowledge · text from 1 file');
  assert.equal(knowledgeLine(3), 'Knowledge · text from 3 files');
  assert.equal(knowledgeLine(null), 'Knowledge · text only');
  assert.equal(knowledgeLine(0), null);
  assert.deepEqual(travels(), ['Name', 'Face', 'Soul', 'Instructions']);
  assert.deepEqual(travels({ knowledge: 2, skills: 1 }), ['Name', 'Face', 'Soul', 'Instructions', 'Knowledge · text from 2 files', 'Skills']);
  assert.deepEqual(travelsOf({}), ['Name', 'Face', 'Soul', 'Instructions', 'Knowledge · text only']);
  assert.deepEqual(travelsOf({ knowledge: [{ name: 'x' }, { name: 'y', state: 'removed' }] }).at(-1), 'Knowledge · text from 1 file');
  assert.deepEqual(STAYS, ['Original files', 'Capability map', 'Quality report', 'Talks']);
  assert.equal(formatSize(500), '500 B'); assert.equal(formatSize(48200), '48 KB');
  assert.equal(formatSize(3400000), '3.4 MB'); assert.equal(formatSize(2000000), '2 MB');
  assert.equal(madeLine('Ada.agent', 1200000), 'Made Ada.agent · 1.2 MB');
});

/* replies: a list of { status, body } answered in order. */
function setup({ replies = [], file = { arrayBuffer: async () => new ArrayBuffer(1) } } = {}) {
  const doc = tinyDoc(), calls = [], added = [], faces = [];
  const host = doc.createElement('main'), list = doc.createElement('ul'), button = doc.createElement('button');
  host.append(list, button); doc.body.append(host);
  const fetch = async (url, init) => { calls.push({ url, init }); const r = replies.shift(); return { status: r.status, json: async () => r.body }; };
  const face = (_, look) => { faces.push(look); return { el: doc.createElement('span'), destroy() { this.gone = true; } }; };
  const imp = mountImport({ doc, button, host, hide: [list], fetch, pick: async () => file, onAdded: a => added.push(a), face });
  return { doc, host, list, button, imp, calls, added, faces };
}
const open = async s => { s.button.click(); await tick(); await tick(); };

test('a good file: preview in the list\'s place (nothing written), Add to agents adds it and gives the list back', async () => {
  const s = setup({ replies: [{ status: 200, body: PREVIEW }, { status: 200, body: { agent: { id: 'n', name: 'Ada' } } }] });
  await open(s);
  const p = s.doc.querySelector('#import-panel');
  assert.ok(p); assert.equal(s.list.hidden, true); assert.equal(s.button.hidden, true);
  assert.equal(s.calls[0].url, '/api/agents/import/preview'); assert.equal(s.calls[0].init.method, 'POST');
  assert.equal(p.querySelector('.name').textContent, 'Ada'); assert.equal(p.querySelector('.soul').textContent, 'A careful reader.');
  assert.equal(s.faces[0].name, 'Ada');
  assert.deepEqual(p.querySelectorAll('.travels li').map(li => li.textContent),
    ['Name', 'Face', 'Soul', 'Instructions', 'Knowledge · text from 2 files']);
  const add = p.querySelector('.act.main');
  assert.equal(add.textContent, 'Add to agents'); assert.equal(s.doc.activeElement, add);
  add.click(); await tick(); await tick();
  assert.equal(s.calls[1].url, '/api/agents/import');
  assert.deepEqual(s.added, [{ id: 'n', name: 'Ada' }]);
  assert.equal(s.doc.querySelector('#import-panel'), null); assert.equal(s.list.hidden, false); assert.equal(s.button.hidden, false);
  assert.notEqual(s.doc.activeElement, s.button, 'focus goes to the new row, not back to the line');
});

test('name clash: Keep both or Cancel; Keep both imports with clash=keep-both', async () => {
  const s = setup({ replies: [{ status: 200, body: { ...PREVIEW, clash: { id: 'o', name: 'Ada' } } }, { status: 200, body: { agent: { id: 'n', name: 'Ada 2' } } }] });
  await open(s);
  const p = s.doc.querySelector('#import-panel');
  assert.equal(p.querySelector('.note').textContent, 'You already have an agent called Ada.');
  assert.deepEqual(p.querySelectorAll('.actions button').map(b => b.textContent), ['Keep both', 'Cancel']);
  p.querySelector('.act.main').click(); await tick(); await tick();
  assert.equal(s.calls[1].url, '/api/agents/import?clash=keep-both');
  assert.equal(s.added[0].name, 'Ada 2');
});

test('a clash found only on add (409) shows Keep both', async () => {
  const s = setup({ replies: [{ status: 200, body: PREVIEW }, { status: 409, body: { clash: { id: 'o', name: 'Ada' } } }] });
  await open(s);
  s.doc.querySelector('.act.main').click(); await tick(); await tick();
  assert.equal(s.doc.querySelector('#import-panel .act.main').textContent, 'Keep both');
  assert.equal(s.added.length, 0);
});

test('a broken file: one plain reason and Back', async () => {
  const s = setup({ replies: [{ status: 400, body: { error: 'not a zip' } }] });
  await open(s);
  assert.equal(s.doc.querySelector('#import-panel .reason').textContent, BROKEN);
  const back = s.doc.querySelector('#import-panel .act.main');
  assert.equal(back.textContent, 'Back'); back.click();
  assert.equal(s.doc.querySelector('#import-panel'), null); assert.equal(s.doc.activeElement, s.button);
});

test('a file from a newer app says so', async () => {
  const s = setup({ replies: [{ status: 400, body: { error: 'This agent file is newer than this app.' } }] });
  await open(s);
  assert.equal(s.doc.querySelector('#import-panel .reason').textContent, NEWER);
});

test('Esc closes, list back, focus on the import line', async () => {
  const s = setup({ replies: [{ status: 200, body: PREVIEW }] });
  await open(s);
  s.doc.key('Escape');
  assert.equal(s.doc.querySelector('#import-panel'), null); assert.equal(s.list.hidden, false); assert.equal(s.doc.activeElement, s.button);
});

test('nothing picked: nothing happens', async () => {
  const s = setup({ file: null });
  await open(s);
  assert.equal(s.calls.length, 0); assert.equal(s.doc.querySelector('#import-panel'), null);
});
