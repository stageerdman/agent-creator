import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountPastTalks, talkTitle, findTalks } from './chat-history-mock.js';
import { pastTalks } from './mock-data.js';

const current = [{ who: 'user', text: 'How should I start the morning today' }, { who: 'agent', text: 'With one small thing.' }];

function setup({ reduced = false } = {}) {
  const doc = tinyDoc(), timers = [];
  const talk = doc.createElement('section'), log = doc.createElement('div'), form = doc.createElement('form'), box = doc.createElement('textarea');
  log.id = 'talk-log'; form.append(box); talk.append(log, form); doc.body.append(talk);
  for (const l of current) { const d = doc.createElement('div'); d.className = l.who === 'agent' ? 'agent' : 'you'; d.textContent = l.text; log.append(d); }
  const p = mountPastTalks({ doc, talk, log, form, box, current, reduced, later: (f, ms) => timers.push({ f, ms }) });
  const toggle = () => doc.querySelectorAll('.talk-line button')[0];
  const items = () => doc.querySelectorAll('.past-list .past-item');
  const type = w => { const s = doc.querySelector('.past-search'); s.value = w; s.dispatch('input'); };
  return { doc, log, form, box, p, timers, toggle, items, type };
}

test('talkTitle: first thing you said, five words at most; nothing yet → Today', () => {
  assert.equal(talkTitle(current), 'How should I start the…');
  assert.equal(talkTitle([{ who: 'user', text: 'Rent or buy?' }]), 'Rent or buy?');
  assert.equal(talkTitle([]), 'Today');
});

test('findTalks: by title or by a line', () => {
  const t = pastTalks();
  assert.equal(findTalks(t, '').length, t.length);
  const w = findTalks(t, 'walk away');
  assert.equal(w.length, 1); assert.equal(w[0].t.title, 'The job offer'); assert.match(w[0].line.text, /walk away/);
  assert.equal(findTalks(t, 'zebra').length, 0);
});

test('4.1 the line sits above the log; Past talks shows This talk first, then the samples with the mark; the box stays', () => {
  const { doc, log, form, toggle, items } = setup();
  const line = doc.querySelector('.talk-line');
  assert.equal(line.textContent, 'This talk · How should I start the…Past talks');
  toggle().click();
  assert.equal(log.hidden, true); assert.equal(form.hidden, false);
  assert.equal(doc.querySelector('.past .preview').textContent, 'Preview · sample talks');
  assert.equal(items().length, 1 + pastTalks().length);
  assert.match(items()[0].textContent, /^This talk/);
  assert.equal(doc.activeElement, doc.querySelector('.past-search'));
  items()[0].click();
  assert.equal(log.hidden, false); assert.equal(log.children.length, 2);
});

test('4.2 search filters while typing, finds a word only inside lines and marks it; nothing → plain line', () => {
  const { doc, toggle, items, type } = setup();
  toggle().click(); type('walk away');
  assert.equal(items().length, 1);
  assert.equal(items()[0].querySelector('mark').textContent, 'walk away');
  type('morning');   // This talk's own line and a sample title both find it
  assert.ok(items().some(b => /^This talk/.test(b.textContent)));
  type('zebra');
  assert.equal(items().length, 0);
  assert.equal(doc.querySelector('.past .note').textContent, 'No talk mentions ‘zebra’.');
});

test('4.3 open a past talk: its lines like the log, its title above, no box; Back returns, glows once, focuses the box', () => {
  const { doc, log, form, box, toggle, items, timers } = setup();
  toggle().click(); items()[1].click();
  assert.match(doc.querySelector('.talk-line').textContent, new RegExp(`^The job offer · ${pastTalks()[0].when}`));
  assert.equal(toggle().hidden, false);   // from a past talk, Past talks goes back to the list
  const lines = doc.querySelector('.past-log').children;
  assert.equal(lines.length, pastTalks()[0].lines.length);
  assert.equal(lines[0].className, 'you'); assert.equal(lines[1].className, 'agent');
  assert.equal(form.hidden, true);
  assert.match(doc.querySelector('.past .note').textContent, /comes with chat history/);
  doc.querySelectorAll('.past button').find(b => b.textContent === 'Back to this talk').click();
  assert.equal(log.hidden, false); assert.equal(form.hidden, false); assert.equal(doc.activeElement, box);
  const end = log.children[1]; assert.ok(end.classList.contains('glow'));
  assert.equal(timers[0].ms, 600); timers[0].f(); assert.ok(!end.classList.contains('glow'));
});

test('while the list shows there is no Past talks button; it comes back with this talk', () => {
  const { doc, toggle, items } = setup();
  toggle().click();
  assert.equal(toggle().hidden, true);
  items()[0].click();
  assert.equal(toggle().hidden, false);
});

test('the list reads this talk from the log each time, so it finds what was just said; a waiting reply is skipped', () => {
  const { doc, log, toggle, items, type } = setup();
  const said = doc.createElement('div'); said.className = 'you'; said.textContent = 'Remind me about the zebra'; log.append(said);
  const wait = doc.createElement('div'); wait.className = 'agent wait'; wait.textContent = 'quokka'; log.append(wait);
  toggle().click(); type('zebra');
  assert.equal(items().length, 1); assert.match(items()[0].textContent, /^This talk/);
  type('quokka');
  assert.equal(items().length, 0);
});

test('Esc goes back to this talk; Reduce Motion: no glow', () => {
  const { doc, log, toggle, timers } = setup({ reduced: true });
  toggle().click(); doc.key('Escape');
  assert.equal(log.hidden, false); assert.equal(timers.length, 0);
  assert.ok(!log.children[1].classList.contains('glow'));
});
