import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountShare, EXPORT_FAILED } from './share-view.js';
import { mountFace } from './face-view.js';
import { STAYS } from './agent-file-view.js';

const agent = { id: 'x', draft: { name: 'Ada', status: 'saved' },
  dna: [{ name: 'notes.md', sizeBytes: 12000 }],
  knowledge: [{ name: 'paper.pdf', sizeBytes: 2000000 }, { name: 'notes.md', sizeBytes: 12000 }, { name: 'gone.md', state: 'removed' }] };
const tick = () => new Promise(r => setTimeout(r, 0));

function setup({ reduced = false, save = async () => ({ name: 'Ada.agent', size: 1200000 }), skills = () => [] } = {}) {
  const doc = tinyDoc(), timers = [], calls = [];
  const link = doc.createElement('a'); link.hidden = true;
  const header = doc.createElement('header'), views = doc.createElement('div');
  doc.body.append(link, header, views);
  const fetch = async (...args) => { calls.push(args); throw new Error('no network in tests'); };
  const s = mountShare({ doc, link, header, views, a: agent, name: () => 'Ada', reduced, skills, fetch, save,
    later: (f, ms) => timers.push({ f, ms }) });
  return { doc, link, views, s, timers, calls };
}

test('the link shows; click opens the panel in place with Travels and Stays here', () => {
  const { doc, link, views, calls } = setup();
  assert.equal(link.hidden, false);
  link.click();
  const p = doc.querySelector('#share-panel');
  assert.ok(p); assert.equal(views.hidden, true);
  assert.deepEqual(p.querySelectorAll('.travels li').map(li => li.textContent),
    ['Name', 'Face', 'Soul', 'Instructions', 'Knowledge · text from 2 files']);
  assert.equal(p.querySelectorAll('.travels .dot.dim').length, 0);
  assert.deepEqual(p.querySelectorAll('.stays li').map(li => li.textContent), STAYS);
  assert.equal(p.querySelectorAll('.stays .dot.dim').length, 4);
  assert.equal(p.querySelector('.stays .note').textContent, 'Only you see these. They stay on this Mac.');
  assert.equal(p.querySelector('.result').hidden, true);
  assert.equal(calls.length, 0, 'nothing is fetched until Export');
});

test('Skills travel only when there are some', () => {
  const { doc, link } = setup({ skills: () => [{ id: 's', name: 'Soup' }] });
  link.click();
  assert.equal(doc.querySelectorAll('.travels li').at(-1).textContent, 'Skills');
});

test('Export shows "Made …" and flashes the Travels dots once; Esc closes, focus on the link', async () => {
  const { doc, link, views, timers } = setup();
  link.click();
  doc.querySelector('.act.main').click(); await tick();
  const r = doc.querySelector('.result');
  assert.equal(r.hidden, false); assert.equal(r.textContent, 'Made Ada.agent · 1.2 MB');
  assert.ok(doc.querySelector('.travels').classList.contains('flash')); assert.equal(timers[0].ms, 1020);
  doc.key('Escape');
  assert.equal(doc.querySelector('#share-panel'), null); assert.equal(views.hidden, false); assert.equal(doc.activeElement, link);
});

test('cancelled in the Save dialog: nothing shows, no flash', async () => {
  const { doc, link } = setup({ save: async () => null });
  link.click(); doc.querySelector('.act.main').click(); await tick();
  assert.equal(doc.querySelector('.result').hidden, true);
  assert.equal(doc.querySelector('.travels').classList.contains('flash'), false);
});

test('failed: one plain line, no flash', async () => {
  const { doc, link } = setup({ save: async () => { throw new Error('disk'); } });
  link.click(); doc.querySelector('.act.main').click(); await tick();
  assert.equal(doc.querySelector('.result').textContent, EXPORT_FAILED);
  assert.equal(doc.querySelector('.travels').classList.contains('flash'), false);
});

test('E2: Share and the face panel never stack; opening one closes the other and the views stay hidden', () => {
  const { doc, link, views } = setup();
  const face = doc.createElement('div'), header = doc.querySelector('header'); header.append(face);
  const dna = () => ({ draw() { return false; }, notice() {}, setFiles() {} });
  mountFace({ doc, win: null, face, header, views, agent: () => agent, createDna: dna, raf: null, later: () => 0, stop: () => {} });
  link.click(); face.click();
  assert.equal(doc.querySelector('#share-panel'), null); assert.ok(doc.querySelector('#face-panel')); assert.equal(views.hidden, true);
  link.click();
  assert.equal(doc.querySelector('#face-panel'), null); assert.ok(doc.querySelector('#share-panel')); assert.equal(views.hidden, true);
  doc.key('Escape'); assert.equal(views.hidden, false);
});

test('Reduce Motion: the line, no flash', async () => {
  const { doc, link } = setup({ reduced: true });
  link.click(); doc.querySelector('.act.main').click(); await tick();
  assert.equal(doc.querySelector('.result').hidden, false);
  assert.equal(doc.querySelector('.travels').classList.contains('flash'), false);
});
