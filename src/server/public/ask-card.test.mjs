// The action card and its event line (design/one-card-build.md §1.1, §1.2).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { eventText, eventLine, askCard } from './ask-card.js';

const NOW = new Date(2026, 11, 1, 18, 0);

test('event text: words · HH:MM today, plus the day otherwise; no time → the words alone', () => {
  assert.equal(eventText('Build started', new Date(2026, 11, 1, 17, 40), NOW), 'Build started · 17:40');
  assert.equal(eventText('Agent built', new Date(2026, 11, 1, 9, 5).toISOString(), NOW), 'Agent built · 09:05');
  assert.equal(eventText('Agent completed', new Date(2026, 10, 30, 17, 55), NOW), 'Agent completed · 17:55 · 30 Nov');
  assert.equal(eventText('Agent built', undefined, NOW), 'Agent built');
  assert.equal(eventText('Agent built', 'nonsense', NOW), 'Agent built');
});

test('event line: a note, waiting dot until lit, changes in place', () => {
  const doc = tinyDoc();
  const line = eventLine({ doc, words: 'Build started', at: new Date(2026, 11, 1, 17, 40), now: () => NOW });
  assert.equal(line.el.tagName, 'P');
  assert.equal(line.el.className, 'event');
  assert.equal(line.el.getAttribute('role'), 'note');
  assert.equal(line.el.textContent, 'Build started · 17:40');
  line.set('Agent built', new Date(2026, 11, 1, 17, 48), true);
  assert.equal(line.el.textContent, 'Agent built · 17:48');
  assert.ok(line.el.classList.contains('lit'));
});

test('card: one sentence, one button, a named group; nothing else', () => {
  const doc = tinyDoc();
  const c = askCard({ doc, text: 'Are you satisfied with the agent?', label: 'Finish' });
  assert.ok(c.el.classList.contains('card') && c.el.classList.contains('ask'));
  assert.equal(c.el.getAttribute('role'), 'group');
  assert.equal(c.el.getAttribute('aria-label'), 'Are you satisfied with the agent?');
  const buttons = c.el.querySelectorAll('button');
  assert.equal(buttons.length, 1);
  assert.equal(buttons[0].textContent, 'Finish');
  assert.equal(buttons[0].type, 'button');
  assert.equal(c.el.querySelector('.ask-err').hidden, true);
});

test('card: double click is one press', () => {
  const doc = tinyDoc();
  let n = 0;
  const c = askCard({ doc, text: 'q', label: 'Build', onPress: () => { n++; } });
  c.el.querySelector('button').click(); c.el.querySelector('button').click();
  assert.equal(n, 1);
  assert.equal(c.live, false);
});

test('card: an error keeps it live with its quiet line; the next press clears it', () => {
  const doc = tinyDoc();
  let n = 0;
  const c = askCard({ doc, text: 'q', label: 'Finish', onPress: () => { n++; } });
  c.press(); c.error('Couldn’t finish. Press Finish to try again.');
  assert.equal(c.live, true);
  const err = c.el.querySelector('.ask-err');
  assert.equal(err.hidden, false);
  assert.equal(err.textContent, 'Couldn’t finish. Press Finish to try again.');
  c.press();
  assert.equal(n, 2);
  assert.equal(err.hidden, true);
});

test('card: folds into its event line in the same place; no button left', () => {
  const doc = tinyDoc();
  const log = doc.createElement('div'), before = doc.createElement('div'), after = doc.createElement('div');
  const c = askCard({ doc, text: 'q', label: 'Build', now: () => NOW });
  log.append(before, c.el, after);
  c.press();
  const line = c.fold('Build started', new Date(2026, 11, 1, 17, 40));
  assert.deepEqual(log.children, [before, line.el, after]);
  assert.equal(log.querySelectorAll('button').length, 0);
  assert.equal(line.el.textContent, 'Build started · 17:40');
  assert.ok(!line.el.classList.contains('lit'));
});
