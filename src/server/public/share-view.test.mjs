import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountShare } from './share-view.js';
import { mountFace } from './face-view.js';
import { travels, mockSize, formatSize, STAYS, wouldBeMade } from './export-import-mock.js';

const agent = { id: 'x', draft: { name: 'Ada', status: 'saved' },
  dna: [{ name: 'notes.md', sizeBytes: 12000 }, { name: 'gone.md', state: 'removed' }, { name: 'talk.mp4' }],
  knowledge: [{ name: 'paper.pdf', sizeBytes: 2000000 }, { name: 'notes.md', sizeBytes: 12000 }] };

function setup({ reduced = false } = {}) {
  const doc = tinyDoc(), timers = [];
  const link = doc.createElement('a'); link.hidden = true;
  const header = doc.createElement('header'), views = doc.createElement('div');
  doc.body.append(link, header, views);
  const s = mountShare({ doc, link, header, views, a: agent, name: () => 'Ada', reduced, later: (f, ms) => timers.push({ f, ms }) });
  return { doc, link, views, s, timers };
}

test('travels: the parts (Skills only when there are skills), every live file once with a size, and a total', () => {
  assert.deepEqual(travels(agent, [{ id: 's', name: 'Soup' }]).parts, ['Name', 'Soul', 'Instructions', 'Skills']);
  const m = travels(agent);
  assert.deepEqual(m.parts, ['Name', 'Soul', 'Instructions']);
  assert.deepEqual(m.files.map(f => f.name), ['notes.md', 'talk.mp4', 'paper.pdf']);
  assert.equal(m.files[1].size, mockSize('talk.mp4'));
  assert.equal(mockSize('talk.mp4'), mockSize('talk.mp4'));
  assert.equal(m.total, 12000 + mockSize('talk.mp4') + 2000000);
  assert.deepEqual(STAYS, ['Capability map', 'Quality report', 'Talks']);
});

test('formatSize and the would-be line', () => {
  assert.equal(formatSize(500), '500 B'); assert.equal(formatSize(48200), '48 KB');
  assert.equal(formatSize(3400000), '3.4 MB'); assert.equal(formatSize(2000000), '2 MB');
  assert.equal(wouldBeMade('Ada', 2000000), 'Would be made: Ada.agent · 2 MB');
});

test('the link shows; click opens the panel in place with the mark, Travels and Stays here', () => {
  const { doc, link, views } = setup();
  assert.equal(link.hidden, false);
  link.click();
  const p = doc.querySelector('#share-panel');
  assert.ok(p); assert.equal(views.hidden, true);
  assert.equal(p.querySelector('.preview').textContent, 'Preview · no file is made yet');
  assert.equal(p.querySelectorAll('.travels li').length, 6);
  assert.equal(p.querySelectorAll('.travels .dot.dim').length, 0);
  assert.deepEqual(p.querySelectorAll('.stays li').map(li => li.textContent), STAYS);
  assert.equal(p.querySelectorAll('.stays .dot.dim').length, 3);
  assert.equal(p.querySelector('.stays .note').textContent, 'Only you see these. They stay on this Mac.');
});

test('Export shows the would-be line and flashes the Travels dots once; Esc closes, focus on the link', () => {
  const { doc, link, views, timers } = setup();
  link.click();
  doc.querySelector('.act.main').click();
  const r = doc.querySelector('.result');
  assert.equal(r.hidden, false); assert.match(r.textContent, /^Would be made: Ada\.agent · /);
  assert.ok(doc.querySelector('.travels').classList.contains('flash')); assert.equal(timers[0].ms, 1020);
  doc.key('Escape');
  assert.equal(doc.querySelector('#share-panel'), null); assert.equal(views.hidden, false); assert.equal(doc.activeElement, link);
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

test('Reduce Motion: the line, no flash', () => {
  const { doc, link } = setup({ reduced: true });
  link.click(); doc.querySelector('.act.main').click();
  assert.equal(doc.querySelector('.result').hidden, false);
  assert.equal(doc.querySelector('.travels').classList.contains('flash'), false);
});
