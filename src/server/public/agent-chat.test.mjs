// agent-chat.js: design/one-card-build.md §1.3, §1.4, §6.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mergeByTime, mountAgentChat } from './agent-chat.js';

const words = list => list.map(x => x.kind === 'event' ? x.words : x.text);

test('§1.4 mergeByTime: built first, untimed talk before completed, timed talk by time', () => {
  const events = [{ words: 'Agent completed', at: '2026-12-01T11:00:00Z', lit: true }, { words: 'Agent built', at: '2026-12-01T10:00:00Z', lit: true }];
  const talk = [{ who: 'you', text: 'a' }, { who: 'agent', text: 'b' }, { who: 'you', text: 'c', at: '2026-12-01T12:00:00Z' }, { who: 'you', text: 'early', at: '2026-12-01T10:30:00Z' }];
  assert.deepEqual(words(mergeByTime(events, talk)), ['Agent built', 'a', 'b', 'early', 'Agent completed', 'c']);
  assert.deepEqual(words(mergeByTime([{ words: 'Agent built' }, { words: 'Agent completed' }], [{ who: 'you', text: 'x' }])), ['Agent built', 'x', 'Agent completed'], 'no times at all');
  assert.deepEqual(words(mergeByTime([], [{ who: 'you', text: 'x' }, { who: 'agent', text: '' }, null])), ['x'], 'empty lines dropped');
});

const sse = body => async () => new Response(body, { status: 200 });
const setup = (fetch, extra = {}) => {
  const doc = tinyDoc();
  doc.createDocumentFragment = () => doc.createElement('span');   // markdown.js builds into a fragment
  const log = doc.createElement('div'), form = doc.createElement('form'), box = doc.createElement('textarea'), err = doc.createElement('p');
  err.hidden = true; doc.body.append(log, form, err); form.append(box);
  form.requestSubmit = () => form.dispatch('submit');
  const chat = mountAgentChat({ doc, fetch, log, form, box, err, id: 'a1', name: () => 'Clara', ...extra });
  return { doc, log, form, box, err, chat };
};
const send = async (s, text) => { s.box.value = text; await s.form.listeners.submit[0]({ preventDefault() {} }); };

test('§1.3 a turn: .you plain, .agent markdown with Used; no Where from without passages; onAnswer once first', async () => {
  const seen = [];
  const s = setup(sse('event: done\ndata: {"say":"**Hi**","used":[{"kind":"file","name":"k.pdf"}],"sources":[]}\n\n'), { onAnswer: x => seen.push(x) });
  assert.equal(s.box.placeholder, 'Say hello to Clara…');
  await send(s, 'hello');
  assert.deepEqual(s.log.children.map(c => c.className), ['you', 'agent']);
  assert.equal(s.log.children[0].textContent, 'hello');
  assert.equal(s.log.querySelector('.used').textContent, 'Used · k.pdf');
  assert.equal(s.log.querySelector('.used a'), null, 'no onUsedFile: plain text');
  assert.equal(s.log.querySelector('details'), null);
  assert.deepEqual(seen, [{ say: '**Hi**', first: true, talkId: null }]);
  assert.equal(s.chat.answered(), true);
  assert.equal(s.box.placeholder, 'Talk to Clara');
});

test('§1.3 Where from shows only with passages; a used file links when onUsedFile is given', async () => {
  const picked = [];
  const s = setup(sse('event: done\ndata: {"say":"x","used":[{"kind":"file","name":"k.pdf"}],"sources":[{"file":"k.pdf","passage":"p"}]}\n\n'), { onUsedFile: n => picked.push(n) });
  await send(s, 'q');
  assert.equal(s.log.querySelector('details summary').textContent, 'Where from');
  s.log.querySelector('.used a').dispatch('click');
  assert.deepEqual(picked, ['k.pdf']);
});

test('§1.3 error: lines removed, words back, error shown; addEvent appends a lit line', async () => {
  const s = setup(async () => new Response('', { status: 500 }), { waitText: () => 'Clara…', agentClass: 'sketcher' });
  await send(s, 'hi');
  assert.equal(s.log.children.length, 0);
  assert.equal(s.box.value, 'hi');
  assert.equal(s.err.hidden, false);
  const line = s.chat.addEvent('Agent completed', null);
  assert.equal(line.el.className, 'event lit');
  assert.equal(line.el.getAttribute('role'), 'note');
  assert.equal(s.chat.stop(), false, 'nothing to stop');
});

test('chat history: a new talk asks for its id on the first send and sends it; the done talkId is kept', async () => {
  const bodies = [], seen = [];
  const fetch = async (url, init) => { bodies.push(JSON.parse(init.body)); return new Response('event: done\ndata: {"say":"ok","talkId":"t9"}\n\n', { status: 200 }); };
  let asked = 0;
  const s = setup(fetch, { getTalkId: async () => { asked++; return 't9'; }, onAnswer: x => seen.push(x) });
  await send(s, 'one');
  await send(s, 'two');
  assert.equal(asked, 1, 'asked once');
  assert.deepEqual(bodies.map(b => b.talkId), ['t9', 't9']);
  assert.equal(s.chat.talkId(), 't9');
  assert.equal(seen[0].talkId, 't9');
});

test('chat history: without a talk id the body has none (the open talk carries on)', async () => {
  const bodies = [];
  const s = setup(async (url, init) => { bodies.push(JSON.parse(init.body)); return new Response('event: done\ndata: {"say":"ok","talkId":"t1"}\n\n', { status: 200 }); });
  await send(s, 'hi');
  assert.equal('talkId' in bodies[0], false);
  assert.equal(s.chat.talkId(), 't1');
});

test('C3: answered overrides the talk, so a new talk says Talk to [Name]', () => {
  const s = setup(sse(''), { answered: true });
  assert.equal(s.box.placeholder, 'Talk to Clara');
  assert.equal(s.chat.answered(), true);
});

test('chat history: a late answer after destroy does not touch the box, error or focus; onAnswer still hears it', async () => {
  let release; const seen = [];
  const s = setup(() => new Promise(r => { release = r; }), { talkId: 't2', onAnswer: x => seen.push(x) });
  const going = send(s, 'hi');
  s.chat.destroy();
  s.box.value = 'next talk words'; s.doc.activeElement = null;
  release(new Response('event: done\ndata: {"say":"late"}\n\n', { status: 200 }));
  await going;
  assert.equal(s.box.value, 'next talk words');
  assert.equal(s.doc.activeElement, null);
  assert.deepEqual(seen, [{ say: 'late', first: true, talkId: 't2' }]);
});

test('chat history: a failed send after destroy leaves the box alone', async () => {
  let release;
  const s = setup(() => new Promise(r => { release = r; }));
  const going = send(s, 'hi');
  s.chat.destroy();
  s.box.value = '';
  release(new Response('', { status: 500 }));
  await going;
  assert.equal(s.box.value, '');
  assert.equal(s.err.hidden, true);
});
