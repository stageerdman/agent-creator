// Firefly progress on /new (design/firefly-progress.md): the looks, the one breath clock, and the page's one run spot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runLook, TOP_PAD } from './creation-screen.js';
import { breathAt, breathDelay, BREATH_MS } from './breath.js';

const HTML = readFileSync(new URL('./new-agent.html', import.meta.url), 'utf8');
const LEFT = readFileSync(new URL('./left-side.js', import.meta.url), 'utf8');
const lum = hex => { const n = parseInt(hex.slice(1), 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
const seen = l => l.a * lum(l.c);   // light as seen, without hue

test('§1.4 light rises strictly: waiting < step 1 < … < step 5, and steps grow', () => {
  const ls = [runLook({ state: 'waiting' }), ...[1, 2, 3, 4, 5].map(step => runLook({ state: 'transcribing', step }))];
  for (let i = 1; i < ls.length; i++) {
    assert.ok(seen(ls[i]) > seen(ls[i - 1]), `step ${i} is brighter than the one before`);
    assert.ok(ls[i].r >= ls[i - 1].r);
  }
});

test('§1.4 only done has a halo, only needs-you is hollow, stopped is dimmer than waiting; never red', () => {
  const st = ['waiting', 'done', 'needs-you', 'stopped'].map(state => [state, runLook({ state })]);
  for (const step of [1, 5]) st.push(['step ' + step, runLook({ state: 'transcribing', step })]);
  assert.deepEqual(st.filter(([, l]) => l.halo).map(([s]) => s), ['done']);
  assert.deepEqual(st.filter(([, l]) => l.ring).map(([s]) => s), ['needs-you']);
  assert.ok(runLook({ state: 'stopped' }).a < runLook({ state: 'waiting' }).a);
  for (const [, l] of st) assert.doesNotMatch(l.c, /^#(F|E)[0-9A-F]6/i);
});

test('§2.2 one breath clock: a 2.4 s ease, peak at 0; Reduce Motion switches every 2 s; the dot starts in phase', () => {
  assert.equal(breathAt(0), 0);
  assert.equal(breathAt(BREATH_MS / 2), 1);
  assert.equal(breathAt(BREATH_MS), 0);
  assert.ok(breathAt(600) > 0 && breathAt(600) < 1);
  assert.deepEqual([0, 1999, 2000, 3999, 4000].map(t => breathAt(t, { reduced: true })), [0, 0, 1, 1, 0]);
  assert.equal(breathDelay(5000), '-200ms');
});

test('§2.1 the page has one section.run, first in main, on the field\'s top edge; flies start 128 px down', () => {
  assert.equal((HTML.match(/<section class="run"/g) || []).length, 1);
  assert.match(HTML, /<main aria-label="New agent">\s*<section class="run" aria-label="Run" hidden><\/section>/);
  assert.match(HTML, /section\.run \{ position: fixed; z-index: 2; top: 40px; left: calc\(\(100% - 380px\) \/ 2\); transform: translateX\(-50%\);/);
  assert.match(HTML, /width: min\(480px, calc\(100% - 380px - 96px\)\)/);
  assert.match(HTML, /matchMedia\('\(max-width: 639px\)'\)/);   // below 640 px the same element moves under #name
  assert.equal(TOP_PAD, 128);
});

test('§2.2 Stopping…: the blank button keeps its keyboard focus ring', () => {
  assert.match(HTML, /section\.run \.run-act:focus-visible \{ box-shadow: 0 0 0 1px rgba\(216,242,106,\.45\); \}/);
  assert.match(HTML, /section\.run \.run-act\.blank \{ opacity: 1; color: transparent; \}/);
});

test('§3 the run card is gone: no .card.run CSS, no card in the log, the handle always reads Sketcher', () => {
  assert.doesNotMatch(HTML, /\.card\.run/);
  assert.doesNotMatch(HTML, /#handle\.need|onNeed|left\.need|sketcher-log'\), fetch/);
  assert.doesNotMatch(LEFT, /need you|setNeed/);
  assert.match(HTML, /<span class="label" aria-hidden="true">Sketcher<\/span>/);
});
