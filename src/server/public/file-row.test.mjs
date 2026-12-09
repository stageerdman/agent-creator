import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileRow, nextState, FAILED } from './file-row.js';
import { tinyDoc } from './inline-field.test.mjs';

const verbOf = li => li.children.find(c => c.tagName === 'button');
const noteOf = li => li.children.filter(c => String(c.className).includes('row-note')).map(c => c.textContent).join('');
const later = () => { let ok, no; const p = new Promise((a, b) => { ok = a; no = b; }); return { p, ok, no }; };
const row = (opts = {}) => {
  const doc = tinyDoc(), lit = [];
  const r = fileRow({ doc, path: 'notes/tax.md', name: 'tax.md', where: 'Knowledge', learn: true, light: n => lit.push(n.textContent), ...opts });
  return { doc, r, lit };
};

test('nextState: rest → taking → removed → putting → rest; a failure goes back one step', () => {
  assert.equal(nextState('rest', 'remove'), 'taking');
  assert.equal(nextState('taking', 'ok'), 'removed');
  assert.equal(nextState('taking', 'fail'), 'rest');
  assert.equal(nextState('removed', 'undo'), 'putting');
  assert.equal(nextState('putting', 'ok'), 'rest');
  assert.equal(nextState('putting', 'fail'), 'removed');
  assert.equal(nextState('rest', 'undo'), 'rest');   // nothing else moves it
});

test('at rest: the name and one Remove, named for screen readers', () => {
  const { r } = row({ remove: async () => {} });
  assert.equal(r.li.getAttribute('data-path'), 'notes/tax.md');
  assert.equal(r.li.children.length, 2);
  assert.equal(verbOf(r.li).textContent, 'Remove');
  assert.equal(verbOf(r.li).getAttribute('aria-label'), 'Remove tax.md');
});

test('Remove: Taking out… at once, then the Undo line once the server says OK, focus on Undo', async () => {
  const d = later(); const { doc, r } = row({ remove: () => d.p });
  const done = verbOf(r.li).fire('click');
  assert.equal(r.state, 'taking'); assert.equal(noteOf(r.li), 'Taking out…'); assert.equal(verbOf(r.li), undefined);
  d.ok({}); await done;
  assert.equal(r.state, 'removed');
  assert.ok(r.li.children[0].classList.contains('out'));   // the 40 % dim is a state on the name
  assert.match(noteOf(r.li), /taken out of Knowledge · still on this Mac/);
  assert.equal(verbOf(r.li).textContent, 'Undo');
  assert.equal(doc.activeElement, verbOf(r.li));
});

test('Remove failed: the row is back as it was, with one alert line', async () => {
  const { r, lit } = row({ remove: async () => { throw new Error('500'); } });
  await verbOf(r.li).fire('click');
  assert.equal(r.state, 'rest'); assert.equal(verbOf(r.li).textContent, 'Remove');
  assert.equal(noteOf(r.li), FAILED);
  assert.equal(r.li.children.find(c => c.getAttribute('role') === 'alert').textContent, FAILED);
  assert.deepEqual(lit, []);   // no magic on errors
});

test('Undo: Learning…, then back at rest and lit once', async () => {
  const d = later(); const { r, lit } = row({ remove: async () => {}, restore: () => d.p });
  await verbOf(r.li).fire('click');
  const done = verbOf(r.li).fire('click');
  assert.equal(r.state, 'putting'); assert.equal(noteOf(r.li), 'Learning…');
  d.ok({ text: 'ok' }); await done;
  assert.equal(r.state, 'rest'); assert.deepEqual(lit, ['tax.md']);
});

test('Undo failed: still removed, with the plain line; nothing lit', async () => {
  const { r, lit } = row({ remove: async () => {}, restore: async () => { throw new Error('no'); } });
  await verbOf(r.li).fire('click'); await verbOf(r.li).fire('click');
  assert.equal(r.state, 'removed'); assert.match(noteOf(r.li), /Try again/); assert.deepEqual(lit, []);
});

test('show: a run’s nodes after the name, Remove hidden, the mark and group set; null brings the row back', () => {
  const { doc, r } = row({ remove: async () => {} });
  const n = doc.createElement('span'); n.className = 'row-note'; n.textContent = 'Needs a look · Some text came out as junk';
  r.show([n], { mark: 'doubt', group: 'tax.md, Needs a look, Some text came out as junk' });
  assert.equal(verbOf(r.li), undefined);
  assert.equal(r.li.children[1], n);
  assert.equal(r.li.getAttribute('data-run'), 'doubt');
  assert.equal(r.li.getAttribute('role'), 'group');
  assert.equal(r.li.getAttribute('aria-label'), 'tax.md, Needs a look, Some text came out as junk');
  assert.ok(r.li.classList.contains('problem'));
  r.show([n], { out: true });
  assert.ok(r.li.children[0].classList.contains('out'));
  assert.equal(r.li.getAttribute('data-run'), 'on'); assert.equal(r.li.getAttribute('role'), null);
  r.show(null);
  assert.equal(verbOf(r.li).textContent, 'Remove');
  assert.equal(r.li.getAttribute('data-run'), null); assert.ok(!r.li.classList.contains('problem'));
  assert.equal(r.name, 'tax.md');
});

test('add: Learning… then lit; a file with no text says so and nothing lights; a failure takes the row off', async () => {
  const a = row(); const d = later();
  a.doc.body.append(a.r.li);
  const going = a.r.add(() => d.p);
  assert.equal(noteOf(a.r.li), 'Learning…');
  d.ok({ text: 'ok' }); assert.equal(await going, true); assert.deepEqual(a.lit, ['tax.md']);

  const b = row(); await b.r.add(async () => ({ text: 'no text in this scan' }));
  assert.equal(b.r.state, 'rest'); assert.equal(noteOf(b.r.li), 'No text · no text in this scan'); assert.deepEqual(b.lit, []);
  assert.equal(b.r.li.getAttribute('data-run'), 'fail');   // D4: the fail dot

  const e = row(); await e.r.add(async () => ({ text: 'empty' }));
  assert.match(noteOf(e.r.li), /^No text · /); assert.doesNotMatch(noteOf(e.r.li), /gave no text|empty/);

  const c = row(); let gone = false; c.r.li.remove = () => { gone = true; };
  assert.equal(await c.r.add(async () => { throw new Error('x'); }), false); assert.ok(gone);
});
