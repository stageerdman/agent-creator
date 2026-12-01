// The Build card (design/build-moment.md §4): counts, words, one button, record lines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { buildCounts, linkedOf, aboutText, buildCardView, startedText, buildCard } from './build-card.js';

const files = [
  { path: 'talk.mp4', feeds: ['instructions'], durationSec: 1200 },
  { path: 'notes/a.md', feeds: ['rag'] },
  { path: 'notes/b.pdf', feeds: ['rag'], text: '# b\nok' },
  { path: 'how.md', feeds: ['skill:interview'] },
  { path: 'both.md', feeds: ['instructions', 'rag'] },
  { path: 'loose.txt', feeds: [] },
  { path: 'gone.md', feeds: ['rag'], removed: true },
];

test('counts: each file in the first category it feeds, loose ones not used, removed ones gone', () => {
  const c = buildCounts(files);
  assert.deepEqual({ ...c, sec: undefined }, { instructions: 2, knowledge: 2, skills: 1, unused: 1, sec: undefined });
  assert.equal(linkedOf(c), 5);
  assert.equal(c.sec, Math.ceil(3 + 1200 / 20) + 2 + 2 + 2, 'media by its length, 2 s for others, none for files with text');
  assert.deepEqual(buildCounts(undefined), { instructions: 0, knowledge: 0, skills: 0, unused: 0, sec: 0 });
});

test('time: About a minute · About n min · About h n min', () => {
  assert.equal(aboutText(5), 'About a minute');
  assert.equal(aboutText(80), 'About a minute');
  assert.equal(aboutText(25 * 60), 'About 25 min');
  assert.equal(aboutText(70 * 60), 'About 1 h 10 min');
  assert.equal(aboutText(120 * 60), 'About 2 h');
});

test('the view: Build [Name], rows with 0 left out, Not used only if any, the time line; nothing linked → no card', () => {
  const v = buildCardView({ instructions: 3, knowledge: 0, skills: 1, unused: 4, sec: 25 * 60 }, 'Interview coach');
  assert.equal(v.title, 'Build Interview coach');
  assert.deepEqual(v.rows, [
    { label: 'Instructions', count: '3 files' },
    { label: 'Skills', count: '1 file' },
    { label: 'Not used', count: '4 files · they stay put', quiet: true },
  ]);
  assert.equal(v.time, 'About 25 min · on this Mac · you can stop it');
  assert.equal(buildCardView({ instructions: 0, knowledge: 0, skills: 0, unused: 3, sec: 0 }, 'X'), null);
  assert.equal(buildCardView({ instructions: 1, knowledge: 0, skills: 0, unused: 0, sec: 0 }, ' ').title, 'Build this agent');
});

test('the card: one Build button; the press turns it into `Started HH:MM · n files` and calls onBuild once', () => {
  const doc = tinyDoc(); let built = 0;
  const v = buildCardView({ instructions: 3, knowledge: 31, skills: 2, unused: 4, sec: 600 }, 'Ada');
  const c = buildCard({ doc, view: v, onBuild: () => built++, now: () => new Date(2026, 11, 1, 17, 40) });
  doc.body.append(c.el);
  assert.equal(c.el.className, 'card build');
  const b = c.el.querySelectorAll('button');
  assert.equal(b.length, 1); assert.equal(b[0].textContent, 'Build'); assert.equal(b[0].type, 'button');
  assert.equal(c.el.querySelectorAll('li').length, 4);
  b[0].click(); b[0].click();
  assert.equal(built, 1, 'one press, one build');
  assert.equal(c.el.textContent, 'Started 17:40 · 36 files');
  assert.equal(c.el.querySelectorAll('button').length, 0);
  assert.equal(c.live, false);
});

test('a newer card replaces the older: `Replaced below`, no button; a live card updates its counts in place', () => {
  const doc = tinyDoc();
  const c = buildCard({ doc, view: buildCardView({ instructions: 1, knowledge: 0, skills: 0, unused: 0, sec: 0 }, 'A'), onBuild: () => {} });
  doc.body.append(c.el);
  c.update(buildCardView({ instructions: 1, knowledge: 2, skills: 0, unused: 0, sec: 0 }, 'A'));
  assert.equal(c.el.querySelectorAll('li').length, 2);
  c.replaced();
  assert.equal(c.el.textContent, 'Replaced below');
  assert.equal(c.el.querySelectorAll('button').length, 0);
  assert.equal(startedText(new Date(2026, 0, 1, 9, 5), 1), 'Started 09:05 · 1 file');
});

test('wiring: only the user press builds; the chat and Create rest during a build (build-moment §4.1, §9)', () => {
  const SRC = readFileSync(new URL('./left-side.js', import.meta.url), 'utf8');
  const HTML = readFileSync(new URL('./new-agent.html', import.meta.url), 'utf8');
  assert.match(SRC, /event === 'build-card' && data && data\.card\) onBuildCard\(data\.card\)/);
  assert.doesNotMatch(SRC, /\/build['`]/, 'the chat never calls the build endpoint');
  assert.match(SRC, /if \(lockPhase\) return;   \/\/ §9/);
  assert.match(SRC, /'Link at least one file first\.'/);
  assert.match(SRC, /Chat rests while \$\{name \|\| 'this agent'\} is built · back when it's done/);
  assert.match(SRC, /'Chat rests until the build is finished · Resume above the fireflies'/);
  assert.match(SRC, /s\.textContent = 'after the build'/);
  assert.match(HTML, /onBuild: \(\) => \{ if \(card\) \{ lock\('plan'\); card\.start\(\); \} \}/);
  assert.match(HTML, /onPhase: lock/);
  assert.doesNotMatch(HTML, /card\.start\(\);   \/\/ one drop, one run/, 'a drop no longer starts a run');
  assert.match(HTML, /<h2 id="h-sp">Instructions<\/h2>/);
});
