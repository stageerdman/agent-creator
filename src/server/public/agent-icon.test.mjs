import test from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountIcon } from './agent-icon.js';

// A tiny DOM whose canvases count their drawings (drawImage calls) and are laid out at their css size.
function setup() {
  const doc = tinyDoc(), make = doc.createElement;
  const paints = { n: 0 };
  doc.createElement = t => {
    const e = make(t);
    if (String(t).toLowerCase() === 'canvas') {
      const ctx = new Proxy({}, { get: (_, k) => k === 'drawImage' ? () => { paints.n++; } : () => ({ addColorStop() {} }), set: () => true });
      e.getContext = () => ctx; e.clientWidth = 28;
    }
    return e;
  };
  globalThis.document ??= { createElement: () => doc.createElement('canvas') };   // the sprite canvases
  const frames = [];
  const raf = f => { frames.push(f); return frames.length; };
  const flush = (max = 200) => { let i = 0; while (frames.length && i++ < max) frames.shift()(); return i; };
  return { doc, paints, raf, frames, flush };
}
const agent = (over = {}) => ({ id: 'a1', draft: { name: 'Ada' }, look: { seed: 'p7:a1' }, dna: [], ...over });
const file = (id, mb = 1) => ({ id, name: 'notes/' + id, sizeBytes: mb * 1024 * 1024, addedAt: 1000, topic: 'notes' });

test('one night circle, aria-hidden, the size asked for, in the host', () => {
  const { doc, raf } = setup(); const host = doc.createElement('div');
  const i = mountIcon(host, agent(), { size: 40, doc, raf });
  assert.equal(host.children[0], i.el);
  assert.equal(i.el.className, 'agent-icon');
  assert.equal(i.el.getAttribute('aria-hidden'), 'true');
  assert.equal(i.el.style.width, '40px'); assert.equal(i.el.style.height, '40px');
  assert.equal(i.el.style.borderRadius, '50%'); assert.equal(i.el.style.background, '#0B1410');
  assert.equal(i.el.children[0].tagName, 'CANVAS');
  assert.equal(i.el.getAttribute('tabindex'), null);
});

test('drawn once on mount, then no frame loop at rest', () => {
  const { doc, paints, raf, frames } = setup();
  mountIcon(doc.body, agent({ dna: [file('x'), file('y', 3)] }), { doc, raf });
  assert.ok(paints.n > 0, 'drawn in the first frame');
  assert.equal(frames.length, 0, 'nothing scheduled at rest');
});

test('no files yet: the calm dot, drawn once', () => {
  const { doc, paints, raf, frames } = setup();
  mountIcon(doc.body, agent(), { doc, raf });
  assert.equal(paints.n, 1); assert.equal(frames.length, 0);
});

test('new learned files turn on, then the drawing stops', () => {
  const { doc, raf, frames, flush } = setup();
  const a = agent({ dna: [file('x')] });
  const i = mountIcon(doc.body, a, { doc, raf });
  const first = i.logo;
  i.update({ ...a, dna: [file('x'), file('y', 2)] });
  assert.equal(i.logo, first, 'same seed: same face, more dots');
  assert.ok(frames.length > 0, 'draws while the new dots turn on');
  const start = Date.now();
  while (frames.length && Date.now() - start < 3000) flush(1);
  assert.equal(frames.length, 0, 'still again');
  assert.equal(i.logo.info().placed, 3);
});

test('a new seed is a new face', () => {
  const { doc, raf } = setup();
  const i = mountIcon(doc.body, agent(), { doc, raf });
  const first = i.el.children[0];
  i.update(agent({ look: { seed: 'p7:a1:0badf00d' } }));
  assert.notEqual(i.el.children[0], first);
  assert.equal(i.el.children.length, 1);
});

test('files option wins over agent.dna (callers pass the learned files)', () => {
  const { doc, raf } = setup();
  const i = mountIcon(doc.body, agent({ dna: [file('x'), file('y')] }), { doc, raf, files: [file('x')] });
  assert.equal(i.logo.info().files.length, 1);
});

test('photo first; a broken photo falls back to the icon', () => {
  const { doc, raf } = setup();
  const i = mountIcon(doc.body, agent({ photo: '/p.jpg' }), { doc, raf });
  const img = i.el.children[0];
  assert.equal(img.tagName, 'IMG'); assert.equal(img.getAttribute('alt'), ''); assert.equal(img.getAttribute('draggable'), 'false');
  assert.equal(i.el.children.length, 1, 'never both');
  img.dispatch('error');
  assert.equal(i.el.children[0].tagName, 'CANVAS');
  i.update(agent({ photo: '/p.jpg' }));
  assert.equal(i.el.children[0].tagName, 'CANVAS', 'stays on the icon for this page view');
});

test('destroy removes it and stops drawing', () => {
  const { doc, raf, frames, flush } = setup();
  const a = agent({ dna: [file('x')] });
  const i = mountIcon(doc.body, a, { doc, raf });
  i.update({ ...a, dna: [file('x'), file('y', 5)] });
  i.destroy();
  flush();
  assert.equal(frames.length, 0);
  assert.equal(doc.body.children.length, 0);
});

test('not laid out yet: the first drawing waits one frame', () => {
  const { doc, paints, raf, frames } = setup();
  const make = doc.createElement;
  doc.createElement = t => { const e = make(t); if (t === 'canvas') e.clientWidth = 0; return e; };
  mountIcon(null, agent(), { doc, raf });
  assert.equal(paints.n, 0); assert.equal(frames.length, 1);
  frames.shift()();
  assert.equal(paints.n, 1);
});
