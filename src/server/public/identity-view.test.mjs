import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountIdentity } from './identity-view.js';
import { sittings, drawSitting, STAGGER } from './icon-mock.js';
import { traitStyle, neutralTraits, isNeutral, applyTraits } from './characters-mock.js';

const fakeDna = made => (canvas, { name, files }) => { const l = { name, files: [...files], set: [], noticed: 0,
  draw() { return false; }, notice() { l.noticed++; }, setFiles(f) { l.set.push(f); } }; made.push(l); return l; };

function setup({ reduced = false } = {}) {
  const doc = tinyDoc(), made = [], picks = [], timers = []; let changed = 0;
  const header = doc.createElement('header'), face = doc.createElement('canvas'), views = doc.createElement('div');
  face.id = 'logo'; face.setAttribute('aria-hidden', 'true'); header.append(face); doc.body.append(header, views);
  const files = [{ name: 'a.md', sizeBytes: 10 }, { name: 'b.md', sizeBytes: 20 }];
  const id = mountIdentity({ doc, face, header, views, name: () => 'Marcus', files, createDna: fakeDna(made), reduced, raf: null,
    later: (f, ms) => timers.push({ f, ms }), onPick: s => picks.push(s), onChanged: () => changed++ });
  return { doc, face, views, id, made, picks, timers, files, changed: () => changed };
}

test('the face is a button that names what it does', () => {
  const { face } = setup();
  assert.equal(face.getAttribute('role'), 'button'); assert.equal(face.getAttribute('tabindex'), '0');
  assert.equal(face.getAttribute('aria-label'), 'Change Marcus’s look'); assert.equal(face.getAttribute('aria-hidden'), null);
  assert.ok(face.classList.contains('can-open'));
});

test('click opens the panel in place of the views: title, mark, four looks with the original selected', () => {
  const { doc, face, views } = setup();
  face.click();
  const p = doc.querySelector('#identity');
  assert.ok(p); assert.equal(views.hidden, true);
  assert.equal(p.querySelector('h2').textContent, 'Marcus’s look');
  assert.equal(p.querySelector('.preview').textContent, 'Preview · not kept');
  const looks = p.querySelectorAll('.look');
  assert.equal(looks.length, 4); assert.equal(looks[0].getAttribute('aria-pressed'), 'true');
  assert.equal(p.querySelector('.act').textContent, 'Draw three more');
  assert.equal(p.querySelector('h3').textContent, 'Traits');
  assert.equal(p.querySelectorAll('input').length, 4);
  assert.equal(p.querySelector('.note').textContent, 'Changes the look only. To change how Marcus talks, use the Sketcher.');
});

test('Enter and Space open it too; Esc closes, focus goes back to the face and nothing flashes if unchanged', () => {
  const { doc, face, views, changed } = setup();
  face.dispatch('keydown', { key: 'Enter' }); assert.ok(doc.querySelector('#identity'));
  doc.key('Escape');
  assert.equal(doc.querySelector('#identity'), null); assert.equal(views.hidden, false);
  assert.equal(doc.activeElement, face); assert.equal(changed(), 0);
  face.dispatch('keydown', { key: ' ' }); assert.ok(doc.querySelector('#identity'));
});

test('the original is drawn lit; the three sittings start empty and land 120 ms apart', () => {
  const { face, made, timers, files } = setup();
  face.click();
  assert.deepEqual(made.map(l => l.name), ['Marcus', 'Marcus#1', 'Marcus#2', 'Marcus#3']);
  assert.equal(made[0].files.length, 2); assert.equal(made[1].files.length, 0);
  assert.deepEqual(timers.map(t => t.ms), [0, STAGGER, 2 * STAGGER]);
  timers.forEach(t => t.f()); assert.deepEqual(made[3].set, [files]);
});

test('Draw three more redraws the sittings with new seeds, keeps the original', () => {
  const { doc, face, made } = setup();
  face.click(); doc.querySelector('.act').click();
  assert.deepEqual(made.slice(4).map(l => l.name), ['Marcus#4', 'Marcus#5', 'Marcus#6']);
});

test('picking crossfades the big face to that seed; closing after a change flashes once', () => {
  const { doc, face, picks, timers, changed } = setup();
  face.click(); timers.length = 0;
  doc.querySelectorAll('.look')[2].click();
  assert.equal(doc.querySelectorAll('.look')[2].getAttribute('aria-pressed'), 'true');
  assert.equal(face.style.opacity, '0'); assert.deepEqual(picks, []);
  timers[0].f(); assert.deepEqual(picks, ['Marcus#2']); assert.equal(face.style.opacity, '');
  doc.querySelector('.act.main').click();
  assert.equal(changed(), 1); assert.equal(doc.activeElement, face);
});

test('Reduce Motion: sittings drawn with their files, pick swaps at once', () => {
  const { doc, face, made, picks, timers } = setup({ reduced: true });
  face.click();
  assert.equal(made[1].files.length, 2); assert.equal(timers.length, 0);
  doc.querySelectorAll('.look')[1].click(); assert.deepEqual(picks, ['Marcus#1']);
});

test('a trait moves the big face and the selected look while the hand moves', () => {
  const { doc, face, changed } = setup();
  face.click();
  const warmth = doc.querySelector('[data-trait="warmth"]'); warmth.value = '1'; warmth.dispatch('input');
  assert.match(face.style.filter, /sepia/);
  assert.match(doc.querySelectorAll('.look canvas')[0].style.filter, /sepia/);
  doc.key('Escape'); assert.equal(changed(), 1);
});

test('E1: reopening starts from the face as it is: the picked seed first and selected, sliders where they were', () => {
  const { doc, face, made, timers } = setup();
  face.click(); timers.length = 0;
  doc.querySelectorAll('.look')[2].click(); timers[0].f();
  const warmth = doc.querySelector('[data-trait="warmth"]'); warmth.value = '0.9'; warmth.dispatch('input');
  doc.querySelector('.act.main').click();
  made.length = 0; face.click();
  const looks = doc.querySelectorAll('.look');
  assert.equal(made[0].name, 'Marcus#2'); assert.equal(made[0].files.length, 2);
  assert.equal(looks[0].getAttribute('aria-pressed'), 'true');
  assert.ok(!made.slice(1).some(l => l.name === 'Marcus#2'), 'no sitting repeats the face on show');
  assert.equal(doc.querySelector('[data-trait="warmth"]').value, '0.9');
  assert.match(looks[0].querySelector('canvas').style.filter, /sepia/);
  assert.equal(doc.querySelector('.act.main').textContent, 'Close');
});

test('sittings: three seeds per round', () => {
  assert.deepEqual(sittings('Ada'), ['Ada#1', 'Ada#2', 'Ada#3']);
  assert.deepEqual(sittings('Ada', 2), ['Ada#7', 'Ada#8', 'Ada#9']);
  const made = [], later = [];
  drawSitting(fakeDna(made), {}, { seed: 'x', files: [1], index: 1, later: (f, ms) => later.push(ms) });
  assert.deepEqual(later, [STAGGER]);
});

test('traitStyle: neutral is plain; each trait visibly changes a still frame', () => {
  assert.deepEqual(traitStyle(neutralTraits()), { filter: 'none', transform: 'none' });
  assert.ok(isNeutral(neutralTraits()));
  const n = traitStyle(neutralTraits());
  for (const k of ['warmth', 'edge', 'calm', 'curiosity']) for (const v of [0, 1]) {
    const s = traitStyle({ ...neutralTraits(), [k]: v });
    assert.notDeepEqual(s, n, k + '=' + v);
  }
  assert.equal(traitStyle({ edge: 1 }).transform, 'scale(0.88)');
  const el = { style: {} }; applyTraits(el, { calm: 1 }); assert.match(el.style.filter, /brightness\(0.75\)/);
  applyTraits(el, neutralTraits()); assert.equal(el.style.filter, '');
});
