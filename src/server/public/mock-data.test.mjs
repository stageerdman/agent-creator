// mock-data.js: the fake data behind every preview screen, in one place.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { previewMark, demoMap, TRAITS, importSamples, pastTalks } from './mock-data.js';
import { tinyDoc } from './tiny-dom.test-helper.mjs';

test('0 previewMark: a hollow ring hidden from screen readers and "Preview · words"', () => {
  const p = previewMark(tinyDoc(), 'not kept');
  assert.equal(p.className, 'preview');
  assert.equal(p.children[0].getAttribute('aria-hidden'), 'true');
  assert.equal(p.textContent, 'Preview · not kept');
});

test('1.2 demoMap: specific lines for a named agent, a fallback for the rest, tied to its own files; no files → null', () => {
  const files = [{ name: 'a.md' }, { name: 'b.pdf' }, { name: 'c.txt' }];
  const m = demoMap({ draft: { name: 'Ada' }, dna: files });
  assert.ok(m.good.length >= 3 && m.good.length <= 4 && m.medium.length >= 2 && m.notTrained.length === 2);
  for (const l of [...m.good, ...m.medium]) { assert.ok(l.from.length >= 1 && l.from.length <= 2); for (const f of l.from) assert.ok(files.some(x => x.name === f)); }
  assert.deepEqual(m.notTrained.map(l => l.from), [[], []]);
  assert.match(demoMap({ draft: { name: 'Juno' }, dna: files }).good[0].text, /own voice/);
  assert.equal(demoMap({ draft: { name: 'Maya' }, dna: [] }), null);
});

test('mock seeds: four traits, three import samples (valid, clash on the first name, broken), 8-15 past talks', () => {
  assert.deepEqual(TRAITS.map(t => t.label), ['Warmth', 'Edge', 'Calm', 'Curiosity']);
  const s = importSamples('Marcus');
  assert.deepEqual(s.map(x => x.id), ['valid', 'clash', 'broken']);
  assert.equal(s[0].files.length, 4); assert.equal(s[1].name, 'Marcus'); assert.ok(s[2].broken);
  const t = pastTalks();
  assert.ok(t.length >= 8 && t.length <= 15);
  assert.equal(t[0].title, 'The job offer'); assert.equal(t[0].lines[0].who, 'you');
  for (const x of t) { assert.ok(x.lines.length >= 4 && x.lines.length <= 10, x.title); assert.notEqual(x.title, 'New chat'); }
  const walk = t.filter(x => x.lines.some(l => /walk away/i.test(l.text)));
  assert.equal(walk.length, 1); assert.ok(!/walk away/i.test(walk[0].title));
});
