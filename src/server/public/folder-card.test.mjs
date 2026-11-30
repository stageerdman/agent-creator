import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { middleTruncate, receiptLine, receiptParts, mountFolderCard, FAIL_LINE, FINE_PRINT } from './folder-card.js';

const sse = events => new Response(events.map(([e, d]) => `event: ${e}\ndata: ${JSON.stringify(d)}\n\n`).join(''), { status: 200 });
const json = (d, status = 200) => new Response(JSON.stringify(d), { status });
const ask = (o = {}) => ({ id: 'c1', kind: 'folder', hint: '/Users/me/Courses', hintLabel: '~/Courses', first: true, state: 'asking', ...o });
const tick = () => new Promise(r => setTimeout(r, 0));
const settle = async () => { for (let i = 0; i < 20; i++) await tick(); };

function setup(routes) {
  const doc = tinyDoc(), log = doc.createElement('div'); doc.body.append(log);
  const calls = [], files = [], dones = [];
  const win = {
    setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: h => clearTimeout(h),
    fetch: async (url, init = {}) => { calls.push({ url, init, body: init.body ? JSON.parse(init.body) : null }); return routes(url, init, calls.length); },
  };
  const fc = mountFolderCard({ doc, win, log, getId: () => 'a 1', onFiles: f => files.push(f), onDone: d => dones.push(d) });
  const btn = t => log.querySelectorAll('button').find(b => b.textContent === t);
  return { doc, log, fc, calls, files, dones, btn };
}

test('middleTruncate keeps both ends past 40 characters', () => {
  assert.equal(middleTruncate('~/Courses'), '~/Courses');
  const long = '~/Documents/Work/Clients/Acme/Projects/2026/Spring Launch';
  const out = middleTruncate(long);
  assert.equal(out.length, 40);
  assert.ok(out.startsWith('~/Documents') && out.endsWith('Launch') && out.includes('…'));
});

test('receipt line: only the non-zero parts, thousands, one file, first grant', () => {
  const card = { state: 'granted', name: 'Courses', receipt: { files: 1212, media: 40, scans: 3, unreadable: 2 } };
  assert.equal(receiptLine(card), 'Courses · 1,212 files · 40 recordings need a transcript · 3 are scans · 2 can’t be read');
  assert.equal(receiptLine({ ...card, receipt: { files: 1 } }), 'Courses · 1 file');
  assert.equal(receiptLine({ ...card, receipt: { files: 5, scans: 1 }, firstGrant: true }), 'Courses · 5 files · 1 is a scan · You can take it back under Folders.');
  assert.equal(receiptLine({ name: 'Courses' }, { scanning: true, files: 1200 }), 'Courses · 1,200 files…');
  assert.equal(receiptLine({ state: 'already', name: 'Tony' }), 'Already sees Tony');
  assert.equal(receiptLine({ state: 'denied' }), 'Not now');
  assert.deepEqual(receiptParts(card)[0], { text: 'Courses', strong: true });
});

test('the asking card: title, hint with full path in title, fine print only on the first', () => {
  const { log, fc } = setup(() => json({}));
  fc.show(ask());
  const card = log.querySelector('.card.folder');
  assert.equal(card.querySelector('p').textContent, 'See a folder?');
  assert.equal(card.querySelector('.hint').textContent, 'Sketcher suggests ~/Courses.');
  assert.equal(card.querySelector('.hint').getAttribute('title'), '/Users/me/Courses');
  assert.equal(card.querySelector('.fine').textContent, FINE_PRINT);
  assert.deepEqual(card.querySelectorAll('button').map(b => b.textContent), ['Browse Folder', 'Not now']);
  fc.show(ask({ id: 'c2', hint: '', hintLabel: '', first: false }));
  assert.equal(log.querySelectorAll('.card.folder').length, 1, 'a newer card replaces one still asking');
  const next = log.querySelector('.card.folder');
  assert.equal(next.getAttribute('data-card'), 'c2');
  assert.equal(next.querySelector('.hint'), null);
  assert.equal(next.querySelector('.fine'), null);
});

test('only asking folder cards are shown live', () => {
  const { log, fc } = setup(() => json({}));
  assert.equal(fc.show(ask({ state: 'granted' })), null);
  assert.equal(fc.show({ kind: 'create' }), null);
  assert.equal(log.children.length, 0);
});

test('restore after a reload: open comes back open, answered as its quiet line', () => {
  const { log, fc } = setup(() => json({}));
  fc.restore(ask());
  assert.equal(log.querySelectorAll('button').length, 2);
  assert.equal(fc.asking(), true);
  for (const [card, text] of [
    [ask({ id: 'g', state: 'granted', name: 'Courses', receipt: { files: 3 } }), 'Courses · 3 files'],
    [ask({ id: 'd', state: 'denied' }), 'Not now'],
    [ask({ id: 'a', state: 'already', name: 'Tony' }), 'Already sees Tony'],
  ]) {
    const { log: l, fc: f } = setup(() => json({}));
    const el = f.restore(card);
    assert.ok(el.classList.contains('quiet'));
    assert.equal(el.textContent, text);
    assert.equal(el.querySelectorAll('button').length, 0);
    assert.notEqual(el.querySelector('[role="status"]'), null);
    assert.equal(l.children.length, 1);
    assert.equal(f.asking(), false);
  }
  assert.equal(fc.restore({ kind: 'create', state: 'granted' }), null);
  assert.equal(fc.restore(null), null);
});

test('Browse Folder: Choosing…, the pick, the live count, then the quiet receipt', async () => {
  let release;
  const gate = new Promise(r => { release = r; });
  const { log, fc, calls, files, dones, btn } = setup(async url => {
    if (url === '/api/pick-folder') { await gate; return json({ path: '/Users/me/Courses' }); }
    return sse([['files', { files: [{ id: 'f1' }, { id: 'f2' }] }], ['files', { files: [{ id: 'f3' }] }],
      ['done', { card: { state: 'granted', name: 'Courses', firstGrant: true, receipt: { files: 3, media: 1 } }, grants: [{ folder: '/Users/me/Courses' }] }]]);
  });
  fc.show(ask());
  btn('Browse Folder').click();
  assert.equal(btn('Choosing…').disabled, true);
  assert.equal(btn('Not now').hidden, true);
  assert.deepEqual(calls[0].body, { hint: '/Users/me/Courses' });
  release(); await settle();
  assert.equal(calls[1].url, '/api/agents/a%201/cards/c1');
  assert.deepEqual(calls[1].body, { answer: 'yes', path: '/Users/me/Courses' });
  assert.equal(files.length, 2, 'one onFiles per batch');
  const card = log.querySelector('.card.folder');
  assert.ok(card.classList.contains('quiet'));
  assert.equal(card.querySelectorAll('button').length, 0);
  assert.equal(card.textContent, 'Courses · 3 files · 1 recording needs a transcript · You can take it back under Folders.');
  assert.equal(card.querySelector('strong').textContent, 'Courses');
  assert.equal(card.querySelector('[role="status"]') !== null, true);
  assert.equal(dones.length, 1);
  assert.equal(fc.asking(), false);
});

test('Finder cancelled and Not now both answer no and read "Not now"', async () => {
  for (const how of ['cancel', 'notnow']) {
    const { log, fc, calls, btn } = setup(url => url === '/api/pick-folder' ? json({ cancelled: true }) : sse([['done', { card: { state: 'denied' }, grants: [] }]]));
    fc.show(ask());
    btn(how === 'cancel' ? 'Browse Folder' : 'Not now').click();
    await settle();
    assert.deepEqual(calls.at(-1).body, { answer: 'no' });
    assert.equal(log.querySelector('.card.folder').textContent, 'Not now');
  }
});

test('already seen reads "Already sees" the folder', async () => {
  const { log, fc, btn } = setup(url => url === '/api/pick-folder' ? json({ path: '/Users/me/Courses/Week 1' }) : sse([['done', { card: { state: 'already', name: 'Courses' } }]]));
  fc.show(ask());
  btn('Browse Folder').click(); await settle();
  assert.equal(log.querySelector('.card.folder').textContent, 'Already sees Courses');
});

test('a failure: the card asks again with one error line, gone on retry', async () => {
  let n = 0;
  const { log, fc, btn } = setup(url => {
    if (url === '/api/pick-folder') return json({ path: '/nope' });
    n++; return n === 1 ? sse([['error', { kind: 'bad-input', message: FAIL_LINE }]]) : sse([['done', { card: { state: 'granted', name: 'nope', receipt: { files: 0 } } }]]);
  });
  fc.show(ask());
  btn('Browse Folder').click(); await settle();
  const card = log.querySelector('.card.folder');
  assert.ok(!card.classList.contains('quiet'));
  assert.equal(btn('Browse Folder').disabled, false);
  assert.equal(btn('Not now').hidden, false);
  assert.equal(log.querySelectorAll('.err').length, 1);
  assert.equal(log.querySelector('.err').textContent, FAIL_LINE);
  btn('Browse Folder').click(); await settle();
  assert.equal(log.querySelectorAll('.err').length, 0);
  assert.equal(card.textContent, 'nope · 0 files');
});

test('the dialog itself failing is the same failure', async () => {
  const { log, fc, btn } = setup(() => json({ error: 'x' }, 500));
  fc.show(ask());
  btn('Browse Folder').click(); await settle();
  assert.equal(log.querySelector('.err').textContent, FAIL_LINE);
  assert.equal(btn('Browse Folder').disabled, false);
});
