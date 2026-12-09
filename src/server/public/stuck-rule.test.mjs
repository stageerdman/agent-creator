import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { watchStuck } from './stuck-rule.js';

const fakes = () => {
  const on = new Map(), cls = new Set();
  const win = { scrollY: 0, addEventListener: (t, f) => on.set(t, f), removeEventListener: t => on.delete(t), requestAnimationFrame: f => f() };
  const el = { top: 40, getBoundingClientRect() { return { top: this.top }; },
    classList: { toggle: (c, b) => (b ? cls.add(c) : cls.delete(c)), has: c => cls.has(c) } };
  return { win, el, on, cls };
};

test('D5: the run line gets its rule only while scrolled and held at the top', () => {
  const { win, el, on, cls } = fakes();
  const stop = watchStuck(win, el);
  assert.equal(cls.has('scrolled'), false);
  win.scrollY = 20; el.top = 20; on.get('scroll')();
  assert.equal(cls.has('scrolled'), false);   // scrolled, not yet held
  win.scrollY = 80; el.top = 0; on.get('scroll')();
  assert.equal(cls.has('scrolled'), true);
  win.scrollY = 0; el.top = 40; on.get('scroll')();
  assert.equal(cls.has('scrolled'), false);
  stop();
  assert.equal(on.has('scroll'), false);
});

test('D5: the rule is 1 px of --line, kept transparent at rest so nothing shifts', async () => {
  const html = await readFile(new URL('./agent-page.html', import.meta.url), 'utf8');
  assert.match(html, /section\.run \{[^}]*border-bottom: 1px solid transparent/);
  assert.match(html, /section\.run\.scrolled \{ border-bottom-color: var\(--line\)/);
});
