import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountDelete, deleteWords, openDeleteSheet } from './delete-agent.js';
import { mountShare } from './share-view.js';

function setup({ ok = true, name = 'Ada' } = {}) {
  const doc = tinyDoc(), calls = [], went = [];
  const header = doc.createElement('header'), views = doc.createElement('div'), dna = doc.createElement('section');
  views.append(dna); doc.body.append(header, views);
  let n = name;
  const fetch = async (url, opts) => { calls.push([opts && opts.method, url]); return { ok }; };
  const d = mountDelete({ doc, host: dna, header, views, id: 'a 1', name: () => n, fetch, go: u => went.push(u) });
  return { doc, dna, views, d, calls, went, rename: x => { n = x; } };
}
const tick = () => new Promise(r => setTimeout(r, 0));

test('L3: the words, as in the build notes', () => {
  const w = deleteWords('Ada');
  assert.equal(w.act, 'Delete Ada…'); assert.equal(w.title, 'Delete Ada?'); assert.equal(w.confirm, 'Delete Ada');
  assert.equal(w.files, 'Your files on this Mac aren’t touched.'); assert.equal(w.undo, 'This can’t be undone.');
});

test('L3: one quiet act, last in DNA; it follows a rename', () => {
  const { dna, d, rename } = setup();
  assert.equal(dna.children.at(-1).querySelector('button').textContent, 'Delete Ada…');
  rename('Bo'); d.rename();
  assert.equal(d.act.textContent, 'Delete Bo…');
});

test('L3: the sheet opens in place, Cancel has focus; Cancel and Esc change nothing', async () => {
  const { doc, views, d, calls } = setup();
  d.act.click();
  const p = doc.querySelector('#delete-panel');
  assert.ok(p); assert.equal(views.hidden, true);
  assert.equal(p.querySelector('h2').textContent, 'Delete Ada?');
  assert.deepEqual(p.querySelectorAll('.actions button').map(b => b.textContent), ['Cancel', 'Delete Ada']);
  assert.equal(doc.activeElement.textContent, 'Cancel');
  doc.activeElement.click();
  assert.equal(doc.querySelector('#delete-panel'), null); assert.equal(views.hidden, false); assert.equal(doc.activeElement, d.act);
  d.act.click(); doc.key('Escape');
  assert.equal(doc.querySelector('#delete-panel'), null); assert.equal(views.hidden, false);
  await tick(); assert.deepEqual(calls, []);
});

test('L3: Delete calls DELETE /api/agents/:id, then Home', async () => {
  const { doc, d, calls, went } = setup();
  d.act.click(); doc.querySelector('.act.danger').click(); await tick();
  assert.deepEqual(calls, [['DELETE', '/api/agents/a%201']]); assert.deepEqual(went, ['/']);
});

test('L3: a failed delete stays, says so, and can try again', async () => {
  const { doc, d, went } = setup({ ok: false });
  d.act.click(); doc.querySelector('.act.danger').click(); await tick();
  assert.deepEqual(went, []); assert.equal(doc.querySelector('#delete-panel .err').hidden, false);
});

test('L3: it never stacks with Share (one-panel.js)', () => {
  const { doc, views, d } = setup();
  const link = doc.createElement('a'); doc.body.append(link);
  mountShare({ doc, link, header: doc.querySelector('header'), views, a: { id: 'x', draft: { name: 'Ada' } }, name: () => 'Ada', later: () => {} });
  d.act.click(); link.click();
  assert.equal(doc.querySelector('#delete-panel'), null); assert.ok(doc.querySelector('#share-panel')); assert.equal(views.hidden, true);
});

function sheetSetup({ ok = true } = {}) {
  const doc = tinyDoc(), calls = [], said = [];
  const list = doc.createElement('nav'), rows = doc.createElement('ol'), quiet = doc.createElement('p'); quiet.hidden = true;
  list.append(rows, quiet); doc.body.append(list);
  const fetch = async (url, opts) => { calls.push([opts && opts.method, url]); return { ok }; };
  const s = openDeleteSheet({ doc, put: p => list.prepend(p), hide: [rows, quiet], id: 'b 2', name: 'Bo', fetch,
    onDeleted: () => said.push('deleted'), onClose: () => said.push('closed') });
  return { doc, list, rows, quiet, s, calls, said };
}

test('Home sheet: the same words in the list\'s place; Cancel and Esc give the list back as it was', async () => {
  const { doc, list, rows, quiet, s, calls, said } = sheetSetup();
  assert.equal(list.children[0].id, 'delete-panel');
  assert.equal(list.children[0].querySelector('h2').textContent, 'Delete Bo?');
  assert.equal(rows.hidden, true); assert.equal(doc.activeElement.textContent, 'Cancel');
  doc.key('Escape');
  assert.equal(doc.querySelector('#delete-panel'), null); assert.equal(rows.hidden, false); assert.equal(quiet.hidden, true, 'what was hidden stays hidden');
  assert.equal(s.isOpen(), false); assert.deepEqual(said, ['closed']);
  await tick(); assert.deepEqual(calls, []);
});

test('Home sheet: Delete calls the same DELETE /api/agents/:id, then says deleted (no page change)', async () => {
  const { doc, rows, calls, said } = sheetSetup();
  doc.querySelector('.act.danger').click(); await tick();
  assert.deepEqual(calls, [['DELETE', '/api/agents/b%202']]);
  assert.deepEqual(said, ['deleted']); assert.equal(doc.querySelector('#delete-panel'), null); assert.equal(rows.hidden, false);
  assert.deepEqual(doc.listeners.keydown, []);
});

test('Home sheet: a failed delete stays open and says so', async () => {
  const { doc, said } = sheetSetup({ ok: false });
  doc.querySelector('.act.danger').click(); await tick();
  assert.deepEqual(said, []); assert.equal(doc.querySelector('#delete-panel .err').hidden, false);
});

test('L3: the page mounts it only for a created agent, never in demo', () => {
  const src = readFileSync(new URL('./agent-page.js', import.meta.url), 'utf8');
  assert.match(src, /if \(canTalk\(a\)\) del = mountDelete\(/);
  const at = src.indexOf('del = mountDelete('), demoBranch = src.indexOf('if (demo) {\n    // No server'), realBranch = src.indexOf('} else {\n    // Phase 2');
  assert.ok(demoBranch > 0 && realBranch > demoBranch && at > realBranch, 'only in the real (not demo) branch');
});
