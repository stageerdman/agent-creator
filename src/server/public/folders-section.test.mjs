import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { folderNames, countLine, outLine, mountFoldersSection } from './folders-section.js';
import { FAILED } from './file-row.js';

const json = (d, status = 200) => new Response(JSON.stringify(d), { status });
const sse = events => new Response(events.map(([e, d]) => `event: ${e}\ndata: ${JSON.stringify(d)}\n\n`).join(''), { status: 200 });
const settle = async () => { for (let i = 0; i < 20; i++) await new Promise(r => setTimeout(r, 0)); };
const G = (folder, files = 3) => ({ folder, name: folder.split('/').pop(), files, grantedAt: 1 });

function setup(routes) {
  const doc = tinyDoc(), sec = doc.createElement('section'), ul = doc.createElement('ul');
  sec.append(ul); sec.hidden = true; doc.body.append(sec);
  const calls = [], changes = [];
  const win = { fetch: async (url, init = {}) => { calls.push({ url, init, body: init.body ? JSON.parse(init.body) : null }); return routes(url, init); } };
  const fs = mountFoldersSection({ doc, win, sec, getId: () => 'a 1', onChange: d => changes.push(d) });
  const btn = t => sec.querySelectorAll('button').find(b => b.textContent === t);
  const notes = () => sec.querySelectorAll('.row-note').map(n => n.textContent);
  return { sec, ul, fs, calls, changes, btn, notes };
}

test('folderNames: last part, two parts when two grants read the same', () => {
  assert.deepEqual(folderNames([{ folder: '/Users/me/Courses' }, { folder: '/Users/me/Desktop/Tony' }]), ['Courses', 'Tony']);
  assert.deepEqual(folderNames([{ folder: '/a/Work/Notes' }, { folder: '/b/Home/Notes' }, { folder: '/c/X' }]), ['Work/Notes', 'Home/Notes', 'X']);
});

test('count and removed lines', () => {
  assert.equal(countLine(1), '1 file');
  assert.equal(countLine(1014), '1,014 files');
  assert.equal(outLine({ learned: 2 }), ' taken back · what it learned stays in Knowledge · ');
  assert.equal(outLine({ learned: 0 }), ' taken back · ');
});

test('hidden with no grants; one row per grant with name, full path, count and Take back', () => {
  const { sec, fs, btn, notes } = setup(() => json({}));
  fs.set([]);
  assert.equal(sec.hidden, true);
  fs.set([G('/Users/me/Courses', 212)]);
  assert.equal(sec.hidden, false);
  const name = sec.querySelector('.row-name');
  assert.equal(name.textContent, 'Courses');
  assert.equal(name.getAttribute('title'), '/Users/me/Courses');
  assert.deepEqual(notes(), ['212 files']);
  assert.equal(btn('Take back').getAttribute('aria-label'), 'Take back access to Courses');
});

test('Take back → Taking back… → taken back with Undo in place; the row stays when grants drop it', async () => {
  let release;
  const { sec, fs, calls, changes, btn, notes } = setup(url => url.includes('?path=')
    ? new Promise(r => { release = () => r(json({ folder: '/Users/me/Courses', learned: 2, removed: 3, grants: [], dna: [] })); })
    : json({}));
  fs.set([G('/Users/me/Courses'), G('/Users/me/Tony')]);
  btn('Take back').click();
  assert.deepEqual(notes()[0], 'Taking back…');
  release(); await settle();
  assert.equal(calls[0].init.method, 'DELETE');
  assert.equal(calls[0].url, '/api/agents/a%201/grants?path=%2FUsers%2Fme%2FCourses');
  assert.equal(changes.length, 1);
  fs.set([G('/Users/me/Tony')]);   // the page's refresh: the taken-back row stays, nothing moves
  assert.deepEqual(fs.info(), [{ folder: '/Users/me/Courses', state: 'removed' }, { folder: '/Users/me/Tony', state: 'rest' }]);
  assert.equal(notes()[0], ' taken back · what it learned stays in Knowledge · ');
  assert.equal(sec.querySelector('.row-name').classList.contains('out'), true);
  assert.ok(btn('Undo'));
});

test('Undo gives the same folder back over the stream', async () => {
  const { fs, calls, changes, btn } = setup((url, init) => init.method === 'DELETE'
    ? json({ learned: 0, grants: [], dna: [] })
    : sse([['files', { files: [] }], ['done', { folder: '/Users/me/Courses', grants: [G('/Users/me/Courses')], dna: [] }]]));
  fs.set([G('/Users/me/Courses')]);
  btn('Take back').click(); await settle();
  assert.equal(btn('Undo').getAttribute('aria-label'), 'Undo taking back Courses');
  btn('Undo').click(); await settle();
  assert.equal(calls[1].init.method, 'POST');
  assert.equal(calls[1].url, '/api/agents/a%201/grants');
  assert.deepEqual(calls[1].body, { path: '/Users/me/Courses' });
  assert.equal(changes.length, 2);
  assert.deepEqual(fs.info(), [{ folder: '/Users/me/Courses', state: 'rest' }]);
});

test('a failed take back puts the row back with the one plain line', async () => {
  const { fs, btn, notes } = setup(() => json({ error: 'nope' }, 500));
  fs.set([G('/Users/me/Courses')]);
  btn('Take back').click(); await settle();
  assert.deepEqual(fs.info(), [{ folder: '/Users/me/Courses', state: 'rest' }]);
  assert.ok(notes().includes(FAILED));
  assert.ok(btn('Take back'));
});

test('a reload of the list forgets rows at rest that are gone and redraws changed counts', () => {
  const { fs, notes } = setup(() => json({}));
  fs.set([G('/Users/me/Courses', 3), G('/Users/me/Tony', 4)]);
  fs.set([G('/Users/me/Courses', 5)]);
  assert.deepEqual(fs.info().map(r => r.folder), ['/Users/me/Courses']);
  assert.deepEqual(notes(), ['5 files']);
});
