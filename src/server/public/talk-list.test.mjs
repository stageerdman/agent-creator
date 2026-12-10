import test from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { TALK_KEEP, dateOf, dayOf, withWords, firstTalkId, rowDay, rowTitle, lastText, matchAt, hitParts, rowLabel, mountTalkList } from './talk-list.js';

const NOW = new Date(2026, 11, 10, 15, 0);   // Thu 10 Dec 2026
const at = (y, m, d, h = 9, mi = 5) => new Date(y, m, d, h, mi).toISOString();
const talk = (id, extra = {}) => ({ id, title: `Talk ${id}`, named: false, createdAt: at(2026, 11, 1), updatedAt: at(2026, 11, 10), count: 4, last: { who: 'user', text: `last of ${id}` }, ...extra });

test('the server keeps 200 lines', () => assert.equal(TALK_KEEP, 200));

test('dateOf: this year without the year, earlier with it', () => {
  assert.equal(dateOf(at(2026, 10, 12), NOW), '12 Nov');
  assert.equal(dateOf(at(2025, 10, 12), NOW), '12 Nov 2025');
  assert.equal(dateOf('nope', NOW), '');
});

test('dayOf: time today, Yesterday, weekday within six days, then a date', () => {
  assert.equal(dayOf(at(2026, 11, 10, 8, 10), NOW), '08:10');
  assert.equal(dayOf(at(2026, 11, 9), NOW), 'Yesterday');
  assert.equal(dayOf(at(2026, 11, 7), NOW), 'Mon');
  assert.equal(dayOf(at(2026, 11, 4), NOW), 'Fri');
  assert.equal(dayOf(at(2026, 11, 3), NOW), '3 Dec');
  assert.equal(dayOf(at(2024, 0, 3), NOW), '3 Jan 2024');
});

test('only talks with words count; the first is the oldest of those', () => {
  const list = [talk('a', { createdAt: at(2026, 5, 1), count: 0 }), talk('b', { createdAt: at(2026, 6, 1) }), talk('c', { createdAt: at(2026, 7, 1) })];
  assert.deepEqual(withWords(list).map(t => t.id), ['b', 'c']);
  assert.equal(firstTalkId(list), 'b');
  assert.equal(firstTalkId([]), null);
  assert.deepEqual(withWords(null), []);
});

test('rowDay: the first talk says First words and its start date', () => {
  const t = talk('a', { createdAt: at(2026, 10, 12) });
  assert.equal(rowDay(t, 'a', NOW), 'First words · 12 Nov');
  assert.equal(rowDay(t, 'z', NOW), '09:05');
});

test('rowTitle never says Today', () => {
  assert.equal(rowTitle(talk('a', { title: 'Today', createdAt: at(2026, 10, 12) }), NOW), '12 Nov');
  assert.equal(rowTitle(talk('a', { title: '' , createdAt: at(2026, 10, 12) }), NOW), '12 Nov');
  assert.equal(rowTitle(talk('a', { title: 'Plans' }), NOW), 'Plans');
});

test('lastText: agent lines carry the name, the user’s do not', () => {
  assert.equal(lastText({ who: 'agent', text: 'hi' }, 'Ada'), 'Ada: hi');
  assert.equal(lastText({ who: 'user', text: 'hi' }, 'Ada'), 'hi');
  assert.equal(lastText(null, 'Ada'), '');
});

test('matchAt and hitParts find words case-insensitively', () => {
  const lines = [{ text: 'Hello there' }, { text: 'The Garden plan' }, { text: 'garden again' }];
  assert.equal(matchAt(lines, ' garden '), 1);
  assert.equal(matchAt(lines, 'zzz'), -1);
  assert.equal(matchAt(lines, ''), -1);
  assert.deepEqual(hitParts('The Garden plan', 'garden'), ['The ', 'Garden', ' plan']);
  assert.equal(hitParts('abc', 'x'), null);
});

test('rowLabel joins what is there', () => assert.equal(rowLabel('A', '', 'c'), 'A, c'));

/* ---- the list ---- */
function fakeWin() {
  const jobs = new Map(); let n = 0;
  return { setTimeout(f) { jobs.set(++n, f); return n; }, clearTimeout(i) { jobs.delete(i); },
    async run() { const all = [...jobs.values()]; jobs.clear(); for (const f of all) await f(); }, get count() { return jobs.size; } };
}
function mount(extra = {}) {
  const doc = tinyDoc(), host = doc.createElement('div'), win = fakeWin(), calls = [];
  doc.body.append(host);
  const list = mountTalkList({ doc, host, win, name: () => 'Ada', now: () => NOW, reduced: true,
    onOpen: (id, o) => calls.push(['open', id, o]), onNew: () => calls.push(['new']), onEscape: () => calls.push(['esc']),
    onRename: async (id, t) => calls.push(['rename', id, t]), onDelete: async id => calls.push(['delete', id]),
    onRetry: () => calls.push(['retry']), ...extra });
  return { doc, host, win, calls, list, rows: () => host.querySelectorAll('.talk-row') };
}
const three = () => [talk('a', { createdAt: at(2026, 10, 1) }), talk('b', { createdAt: at(2026, 10, 2) }), talk('c', { createdAt: at(2026, 10, 3), count: 0 })];

test('empty: a nav with a heading, New talk, no rows and no search', () => {
  const { host, list, rows } = mount();
  list.set({ talks: [], shownId: null });
  assert.equal(host.querySelector('nav').getAttribute('aria-label'), 'Past talks');
  assert.equal(rows().length, 0);
  assert.equal(host.querySelector('.talk-find').hidden, true);
  assert.equal(list.count(), 0);
});

test('rows: talks with words only, the shown one marked and the only tab stop', () => {
  const { list, rows } = mount();
  list.set({ talks: three(), shownId: 'b' });
  const r = rows();
  assert.equal(r.length, 2);
  assert.equal(r[0].querySelector('.talk-day').textContent, 'First words · 1 Nov');
  assert.equal(r[1].getAttribute('aria-current'), 'true');
  assert.equal(r[0].getAttribute('aria-current'), 'false');
  assert.equal(r[1].querySelector('.dot').hidden, false);
  assert.equal(r[0].querySelector('.dot').hidden, true);
  assert.deepEqual(r.map(b => b.tabIndex), [-1, 0]);
  assert.equal(r[1].getAttribute('aria-label'), 'Talk b, 09:05, last of b');
});

test('many talks keep their row nodes across redraws (stable keys)', () => {
  const { list, rows } = mount();
  const many = Array.from({ length: 300 }, (_, i) => talk('t' + i, { createdAt: at(2026, 0, 1 + (i % 28)) }));
  list.set({ talks: many, shownId: 't5' });
  const before = rows();
  assert.equal(before.length, 300);
  list.set({ talks: many.map(t => ({ ...t, last: { who: 'agent', text: 'new' } })) });
  const after = rows();
  assert.ok(after.every((b, i) => b === before[i]));
  assert.equal(after[0].querySelector('.talk-last').textContent, 'Ada: new');
});

test('click opens, arrows walk, Esc reports, New talk hides while fresh', () => {
  const { doc, list, rows, calls, host } = mount();
  list.set({ talks: three(), shownId: 'a' });
  rows()[1].click();
  assert.deepEqual(calls.pop(), ['open', 'b', { q: '', keyboard: false }]);
  rows()[0].focus();
  rows()[0].dispatch('keydown', { key: 'ArrowDown' });
  assert.equal(doc.activeElement, rows()[1]);
  rows()[1].dispatch('keydown', { key: 'ArrowUp' });
  assert.equal(doc.activeElement, rows()[0]);
  rows()[0].dispatch('keydown', { key: 'ArrowUp' });
  assert.equal(doc.activeElement, list.field);
  rows()[0].dispatch('keydown', { key: 'Escape' });
  assert.deepEqual(calls.pop(), ['esc']);
  host.querySelector('.talk-new').click();
  assert.deepEqual(calls.pop(), ['new']);
  list.set({ fresh: true });
  assert.equal(list.newBtn.style.visibility, 'hidden');
  list.newBtn.click();
  assert.equal(calls.length, 0);
});

test('search waits 150ms, shows hits with the words bold, drops late answers', async () => {
  const asked = [];
  const { win, list, rows, host, calls } = mount({ search: async q => { asked.push(q); return q === 'gar' ? [{ ...talk('b'), line: { who: 'agent', text: 'my garden' } }] : []; } });
  list.set({ talks: three(), shownId: 'a' });
  list.field.value = 'ga'; list.field.dispatch('input');
  list.field.value = 'gar'; list.field.dispatch('input');
  assert.equal(win.count, 1);
  await win.run();
  assert.deepEqual(asked, ['gar']);
  assert.equal(rows().length, 1);
  const last = rows()[0].querySelector('.talk-last');
  assert.equal(last.textContent, 'Ada: my garden');
  assert.equal(last.querySelector('b').textContent, 'gar');
  assert.equal(host.querySelector('.talk-status').textContent, '1 talk');
  rows()[0].click();
  assert.deepEqual(calls.pop(), ['open', 'b', { q: 'gar', keyboard: false }]);
  list.field.value = 'zz'; list.field.dispatch('input');
  await win.run();
  assert.equal(rows().length, 0);
  assert.equal(host.querySelector('.talk-note').textContent, 'Nothing in past talks says "zz"');
  assert.equal(host.querySelector('.talk-note').hidden, false);
  list.field.dispatch('keydown', { key: 'Escape' });
  assert.equal(list.field.value, '');
  assert.equal(rows().length, 2);
  assert.equal(host.querySelector('.talk-note').hidden, true);
});

test('a slow search answer for older text is dropped', async () => {
  let release;
  const { win, list, rows } = mount({ search: q => q === 'old' ? new Promise(r => { release = r; }) : Promise.resolve([]) });
  list.set({ talks: three(), shownId: 'a' });
  list.field.value = 'old'; list.field.dispatch('input');
  const slow = win.run();
  list.field.value = ''; list.field.dispatch('input');
  release([{ ...talk('b'), line: { who: 'user', text: 'old' } }]);
  await slow;
  assert.equal(rows().length, 2);
});

test('failed: one quiet line with Try again; a good list clears it', () => {
  const { list, host, calls } = mount();
  list.set({ talks: [], shownId: null });
  list.failed();
  const note = host.querySelector('.talk-note');
  assert.equal(note.hidden, false);
  note.querySelector('.talk-retry').click();
  assert.deepEqual(calls.pop(), ['retry']);
  list.set({ talks: three() });
  assert.equal(note.hidden, true);
  list.openFailed();
  assert.equal(host.querySelector('.talk-err').hidden, false);
  host.querySelectorAll('.talk-row')[0].click();
  assert.equal(host.querySelector('.talk-err').hidden, true);
});

test('menu: ⋯ opens Rename and Delete; Esc closes back to ⋯', () => {
  const { doc, list, host } = mount();
  list.set({ talks: three(), shownId: 'a' });
  const more = host.querySelectorAll('.talk-more')[0];
  assert.equal(more.getAttribute('aria-label'), 'More for Talk a');
  more.click();
  const items = host.querySelectorAll('.talk-menu [role="menuitem"]');
  assert.deepEqual(items.map(b => b.textContent), ['Rename', 'Delete talk…']);
  assert.equal(doc.activeElement, items[0]);
  doc.key('Escape');
  assert.equal(host.querySelector('.talk-menu'), null);
  assert.equal(doc.activeElement, more);
});

test('delete asks once, Cancel keeps it, Delete removes the row and reports', async () => {
  const { doc, list, host, calls, rows } = mount();
  list.set({ talks: three(), shownId: 'a' });
  host.querySelectorAll('.talk-more')[1].click();
  host.querySelectorAll('.talk-menu [role="menuitem"]')[1].click();
  let box = host.querySelector('.talk-confirm');
  assert.match(box.querySelector('h2').textContent, /Delete "Talk b"\?/);
  assert.equal(doc.activeElement.textContent, 'Cancel');
  assert.equal(host.querySelector('.talk-rows').hidden, true);
  doc.activeElement.click();
  assert.equal(host.querySelector('.talk-confirm'), null);
  assert.equal(rows().length, 2);
  host.querySelectorAll('.talk-more')[1].click();
  host.querySelectorAll('.talk-menu [role="menuitem"]')[1].click();
  box = host.querySelector('.talk-confirm');
  await box.querySelector('.danger').dispatch('click');
  assert.deepEqual(calls.pop(), ['delete', 'b']);
  assert.equal(rows().length, 1);
  assert.equal(host.querySelector('.talk-rows').hidden, false);
});

test('focusSearch is refused when there is nothing to search; focusRow lands on the shown talk', () => {
  const { doc, list, rows } = mount();
  list.set({ talks: [talk('a')], shownId: 'a' });
  assert.equal(list.focusSearch(), false);
  list.set({ talks: three(), shownId: 'b' });
  assert.equal(list.focusSearch(), true);
  assert.equal(doc.activeElement, list.field);
  list.focusRow();
  assert.equal(doc.activeElement, rows()[1]);
});

test('a title change fades once when motion is allowed', () => {
  const { list, rows } = mount({ reduced: false });
  list.set({ talks: three(), shownId: 'a' });
  const t = three(); t[0].title = 'Garden plans';
  list.set({ talks: t });
  assert.ok(rows()[0].querySelector('.talk-title').classList.contains('retitled'));
  list.set({ talks: [...t, talk('d', { createdAt: at(2026, 10, 9) })] });
  assert.ok(rows()[2].querySelector('.talk-title').classList.contains('born'));
});
