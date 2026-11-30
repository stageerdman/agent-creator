import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountImport, wouldBeAdded, BROKEN } from './export-import-mock.js';
import { manifestList as fromShare } from './share-view.js';
import { manifestList } from './export-import-mock.js';
import { importSamples } from './mock-data.js';

function setup({ reduced = false } = {}) {
  const doc = tinyDoc(), made = [], frames = [];
  const host = doc.createElement('nav'), rows = doc.createElement('ol'), quiet = doc.createElement('p');
  const button = doc.createElement('button'); quiet.hidden = true;
  host.append(rows, quiet, button); doc.body.append(host);
  const createDna = (cv, opts) => { const f = { opts, set: null, draws: 0, setFiles(x) { f.set = x; }, draw() { f.draws++; return true; } }; made.push(f); return f; };
  const imp = mountImport({ doc, button, host, hide: [rows, quiet], samples: importSamples('Ada'), createDna, reduced, raf: f => frames.push(f) });
  const pick = file => doc.querySelectorAll('.samples button').find(b => b.textContent === file).click();
  const btn = text => doc.querySelectorAll('#import-panel button').find(b => b.textContent === text);
  return { doc, host, rows, quiet, button, imp, made, frames, pick, btn };
}

test('Share and Import list the same Travels manifest', () => {
  assert.equal(fromShare, manifestList);
});

test('3.4 the line opens the panel in the list’s place, with the mark and the three samples; Esc closes', () => {
  const { doc, rows, quiet, button } = setup();
  button.click();
  const p = doc.querySelector('#import-panel');
  assert.ok(p); assert.equal(rows.hidden, true); assert.equal(button.hidden, true);
  assert.equal(p.querySelector('.preview').textContent, 'Preview · sample files, nothing is read yet');
  assert.deepEqual(p.querySelectorAll('.samples button').map(b => b.textContent), ['Wren Calloway.agent', 'Ada.agent', 'old-export.agent']);
  doc.key('Escape');
  assert.equal(doc.querySelector('#import-panel'), null);
  assert.equal(rows.hidden, false); assert.equal(quiet.hidden, true); assert.equal(button.hidden, false);
  assert.equal(doc.activeElement, button);
});

test('typing in the home search closes Import and leaves focus in the search', () => {
  const { doc, rows, button, imp } = setup();
  const q = doc.createElement('input'); doc.body.append(q);
  q.addEventListener('input', () => { if (imp.isOpen()) imp.close({ focus: false }); });   // as agent-home.html wires it
  button.click(); q.focus(); q.value = 'a'; q.dispatch('input');
  assert.equal(imp.isOpen(), false); assert.equal(rows.hidden, false); assert.equal(button.hidden, false);
  assert.equal(doc.activeElement, q);
});

test('3.5 valid: face lands from its files, name, soul, Travels; Add to agents only says what would happen', () => {
  const { doc, button, made, frames, pick, btn } = setup();
  button.click(); pick('Wren Calloway.agent');
  const p = doc.querySelector('#import-panel');
  assert.equal(p.querySelector('.name').textContent, 'Wren Calloway');
  assert.match(p.querySelector('.soul').textContent, /film editor/);
  assert.equal(p.querySelectorAll('.travels li').length, 7);   // 3 parts (no skills, so no Skills) + 4 files
  assert.equal(made.length, 1); assert.deepEqual(made[0].opts.files, []); assert.equal(made[0].set.length, 4);
  assert.equal(frames.length, 1); frames[0](16); assert.equal(made[0].draws, 1);
  assert.equal(doc.activeElement, btn('Add to agents'));
  btn('Add to agents').click();
  assert.equal(p.querySelector('.result').textContent, 'Would be added as Wren Calloway · new here');
  assert.equal(wouldBeAdded('Ada', true), 'Would be added as Ada (2) · new here');
  btn('Back').click();
  assert.equal(p.querySelectorAll('.samples button').length, 3);
});

test('3.5 reduced motion: the face starts with its files, no landing', () => {
  const { button, made, pick } = setup({ reduced: true });
  button.click(); pick('Wren Calloway.agent');
  assert.equal(made[0].opts.files.length, 4); assert.equal(made[0].set, null);
});

test('3.5 name clash: Keep both or Cancel, never a silent overwrite', () => {
  const { doc, button, pick, btn } = setup();
  button.click(); pick('Ada.agent');
  const p = doc.querySelector('#import-panel');
  assert.equal(btn('Add to agents'), undefined);
  assert.match(p.querySelector('.note').textContent, /already have an agent called Ada/);
  btn('Keep both').click();
  assert.equal(p.querySelector('.result').textContent, 'Would be added as Ada (2) · new here');
  btn('Cancel').click();
  assert.equal(p.querySelectorAll('.samples button').length, 3);
});

test('3.5 broken: one plain reason and Back, no face', () => {
  const { doc, button, made, pick, btn } = setup();
  button.click(); pick('old-export.agent');
  const p = doc.querySelector('#import-panel');
  assert.equal(p.querySelector('.reason').textContent, BROKEN);
  assert.equal(p.querySelector('canvas'), null); assert.equal(made.length, 0);
  assert.equal(p.querySelector('.travels'), null);
  btn('Back').click();
  assert.equal(p.querySelectorAll('.samples button').length, 3);
});
