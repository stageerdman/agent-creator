import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tinyDoc } from './tiny-dom.test-helper.mjs';
import { mountFace, firstCrop, zoomCrop, moveCrop, clampCrop, coverScale, STAGE, WAIT, swallowDrops } from './face-view.js';
import { sittings, drawSitting, STAGGER } from './icon-mock.js';

const fakeDna = made => (canvas, o) => { const l = { ...o, files: [...(o.files || [])], set: [], draw() { return false; }, notice() {}, setFiles(f) { l.set.push(f); } }; made.push(l); return l; };
const flush = () => new Promise(r => setImmediate(r));

function setup({ agent: a0 = {}, respond = () => ({ ok: true, json: async () => ({}) }), decode } = {}) {
  const doc = tinyDoc(), made = [], timers = [], calls = [], events = [], changes = [];
  const header = doc.createElement('header'), face = doc.createElement('div'), views = doc.createElement('div');
  header.append(face); doc.body.append(header, views);
  let a = { id: 'm1', name: 'Marcus', photo: null, look: { seed: 'p7:abc', firstSeed: 'p7:abc' }, ...a0 };
  const win = { CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o.detail; } }, dispatchEvent: e => events.push(e) };
  const fetch = async (u, o = {}) => { calls.push({ u, ...o }); return respond(u, o); };
  const fv = mountFace({ doc, win, face, header, views, agent: () => a, files: () => [{ name: 'a.md' }], createDna: fakeDna(made), fetch,
    onChange: x => { a = x; changes.push(x); }, decode: decode || (async () => ({ width: 800, height: 1200 })), encode: async () => 'JPEG',
    raf: null, later: (f, ms) => { timers.push({ f, ms }); return timers.length; }, stop: () => {} });
  return { doc, face, views, header, fv, made, timers, calls, events, changes, agent: () => a };
}
const $ = (doc, s) => doc.querySelector(s);
const button = (doc, text) => doc.querySelectorAll('button').find(b => b.textContent === text);

test('the big face is the one way in, named for what it does', () => {
  const { face } = setup();
  assert.equal(face.getAttribute('role'), 'button'); assert.equal(face.getAttribute('tabindex'), '0');
  assert.equal(face.getAttribute('aria-label'), 'Change Marcus’s face');
});

test('open: the panel replaces the views, the big face hides and is not a button (E3, E4); focus on Use a photo…', () => {
  const { doc, face, views } = setup();
  face.click();
  const p = $(doc, '#face-panel');
  assert.ok(p); assert.equal(views.hidden, true); assert.equal(face.hidden, true); assert.equal(face.getAttribute('role'), null);
  assert.equal(p.getAttribute('aria-label'), 'Marcus’s face'); assert.equal($(doc, 'h2').textContent, 'Marcus’s face');
  assert.equal(doc.activeElement, button(doc, 'Use a photo…'));
  assert.equal($(doc, '.sources .micro').textContent, 'stays on this Mac');
  assert.equal($(doc, 'input[accept="image/*"]').getAttribute('type'), 'file');
  assert.equal(doc.querySelectorAll('.preview').length, 0, 'no "not kept" mark');
  assert.equal(doc.querySelectorAll('[data-trait]').length, 0, 'no trait sliders');
});

test('no photo: the stage is alive fireflies with the seed; Make shows first sitting + three drawn; Remove hidden', () => {
  const { doc, face, made, timers } = setup();
  face.click();
  assert.equal(made[0].seed, 'p7:abc');
  const looks = doc.querySelectorAll('.look');
  assert.equal(looks.length, 4); assert.equal(looks[0].getAttribute('aria-pressed'), 'true');
  assert.equal($(doc, '.sitting .micro').textContent, 'first sitting');
  assert.deepEqual(made.slice(2).map(l => l.seed), sittings('Marcus'));
  assert.deepEqual(timers.map(t => t.ms), [0, STAGGER, 2 * STAGGER]);
  assert.equal(button(doc, 'Remove').hidden, true); assert.equal($(doc, '.make').hidden, false);
});

test('choosing a sitting keeps it at once (PUT seed), fires agent:face, no Undo (E2); the face it opened with stays in slot 2', async () => {
  const { doc, face, calls, events, agent } = setup({ respond: (u, o) => ({ ok: true, json: async () => JSON.parse(o.body) }) });
  face.click();
  doc.querySelectorAll('.look')[2].click(); await flush();
  assert.equal(calls[0].method, 'PUT'); assert.equal(calls[0].u, '/api/agents/m1/face'); assert.deepEqual(JSON.parse(calls[0].body), { seed: 'Marcus#2' });
  assert.equal(agent().look.seed, 'Marcus#2'); assert.equal(agent().look.firstSeed, 'p7:abc');
  assert.deepEqual(events[0].detail, { id: 'm1', photo: null, seed: 'Marcus#2' });
  assert.equal(doc.querySelectorAll('.look')[2].getAttribute('aria-pressed'), 'true');
  assert.equal(button(doc, 'Undo'), undefined);
  doc.key('Escape'); face.click();
  const looks = doc.querySelectorAll('.look');
  assert.equal(looks.length, 5, 'first sitting, the face it opened with, three drawn');
  assert.equal(looks[1].getAttribute('aria-pressed'), 'true');
});

test('a failed choice is a plain sentence, no Try-again button (E5)', async () => {
  const { doc, face } = setup({ respond: () => ({ ok: false }) });
  face.click(); doc.querySelectorAll('.look')[1].click(); await flush();
  const s = $(doc, '.status');
  assert.equal(s.textContent, 'Couldn’t change the face. Try again.'); assert.equal(s.getAttribute('role'), 'alert');
  assert.equal(button(doc, 'Try again'), undefined);
});

test('a photo: crop in the stage, Done PUTs the JPEG and closes; focus back to the face (E1)', async () => {
  const { doc, face, views, calls, events, agent } = setup({ respond: () => ({ ok: true, json: async () => ({ photo: '/api/agents/m1/face.jpg?v=1' }) }) });
  face.click();
  await doc.querySelector('#face-panel').querySelector('.stage').dispatch('drop', { dataTransfer: { files: [{ type: 'text/plain' }, { type: 'image/png' }] } });
  await flush();
  const stage = $(doc, '.stage');
  assert.equal(stage.getAttribute('aria-label'), 'Photo crop. Arrows move, plus and minus zoom');
  assert.equal($(doc, '.crop-bar').hidden, false); assert.equal($(doc, '.sources').hidden, true); assert.equal($(doc, '.make').hidden, true);
  assert.equal($(doc, 'input[aria-label="Zoom"]').value, '1'); assert.equal($(doc, '.preview-name').textContent, 'Marcus');
  button(doc, 'Done').click(); await flush(); await flush();
  assert.equal(calls[0].method, 'PUT'); assert.equal(calls[0].headers['content-type'], 'image/jpeg'); assert.equal(calls[0].body, 'JPEG');
  assert.equal(agent().photo, '/api/agents/m1/face.jpg?v=1'); assert.equal(events[0].detail.photo, agent().photo);
  assert.equal($(doc, '#face-panel'), null); assert.equal(views.hidden, false); assert.equal(face.hidden, false);
  assert.equal(doc.activeElement, face); assert.equal(face.getAttribute('role'), 'button');
});

test('save failed: the crop stays, Done is the retry, one plain line (E5, E6)', async () => {
  const { doc, face } = setup({ respond: () => ({ ok: false }) });
  face.click(); await face.ownerDocument; $(doc, '.stage').dispatch('drop', { dataTransfer: { files: [{ type: 'image/jpeg' }] } }); await flush();
  button(doc, 'Done').click(); await flush(); await flush();
  assert.equal($(doc, '.status').textContent, 'Couldn’t save it. Try again.');
  assert.equal(button(doc, 'Done').disabled, false); assert.equal($(doc, '.crop-bar').hidden, false);
});

test('wait words only after 300 ms (E7); an unreadable file says so and nothing else changes', async () => {
  let release; const { doc, face, timers } = setup({ decode: () => new Promise((_, no) => { release = no; }) });
  face.click(); timers.length = 0;
  $(doc, '.stage').dispatch('drop', { dataTransfer: { files: [{ type: 'image/heic' }] } });
  assert.equal($(doc, '.status').hidden, true);
  const t = timers.find(x => x.ms === WAIT); t.f(); assert.equal($(doc, '.status').textContent, 'Reading…');
  release(new Error('no')); await flush();
  assert.equal($(doc, '.status').textContent, 'Couldn’t read this image. Try a JPEG or PNG.'); assert.equal($(doc, '.sources').hidden, false);
});

test('Esc in the crop cancels back to the panel; Esc again closes', async () => {
  const { doc, face } = setup();
  face.click(); $(doc, '.stage').dispatch('drop', { dataTransfer: { files: [{ type: 'image/jpeg' }] } }); await flush();
  doc.key('Escape'); assert.ok($(doc, '#face-panel')); assert.equal($(doc, '.crop-bar').hidden, true); assert.equal($(doc, '.sources').hidden, false);
  doc.key('Escape'); assert.equal($(doc, '#face-panel'), null);
});

test('photo set: the stage shows it, Make hides, Remove → DELETE + Photo removed · Undo; Undo re-PUTs the same bytes', async () => {
  const photo = '/api/agents/m1/face.jpg?v=1';
  const { doc, face, calls, agent, events } = setup({ agent: { photo }, respond: (u, o) => {
    if (u === photo) return { ok: true, blob: async () => 'BYTES' };
    if (o.method === 'DELETE') return { ok: true, json: async () => ({ photo: null }) };
    return { ok: true, json: async () => ({ photo: photo.replace('1', '2') }) };
  } });
  face.click();
  assert.equal($(doc, '.stage img').src, photo); assert.equal($(doc, '.make').hidden, true); assert.equal(button(doc, 'Remove').hidden, false);
  button(doc, 'Remove').click(); await flush(); await flush();
  assert.equal(calls[1].method, 'DELETE'); assert.equal(agent().photo, null); assert.equal(events[0].detail.photo, null);
  assert.equal($(doc, '.status').textContent, 'Photo removed · Undo'); assert.equal($(doc, '.make').hidden, false);
  button(doc, 'Undo').click(); await flush(); await flush();
  assert.equal(calls[2].method, 'PUT'); assert.equal(calls[2].body, 'BYTES'); assert.ok(agent().photo);
  assert.equal($(doc, '.status').hidden, true);
});

test('⌘V with an image while open goes to the crop', async () => {
  const { doc, face } = setup();
  face.click();
  for (const fn of doc.listeners.paste) fn({ clipboardData: { files: [{ type: 'image/png' }] }, preventDefault() {} });
  await flush();
  assert.equal($(doc, '.crop-bar').hidden, false);
});

test('crop math: cover, upper third for tall images, zoom 1–4× around the centre, never a gap', () => {
  const s = coverScale(800, 1200); assert.equal(s, STAGE / 800);
  const c = firstCrop(800, 1200); assert.equal(c.x, 0); assert.equal(c.y, -(1200 / 6) * s);
  const w = firstCrop(1200, 800); assert.equal(w.y, 0); assert.equal(w.x, (STAGE - 1200 * STAGE / 800) / 2);
  const z = zoomCrop(c, 9, 800, 1200); assert.equal(z.s, s * 4);
  const back = zoomCrop(z, 0.5, 800, 1200); assert.equal(back.s, s);
  const far = moveCrop(c, 1e4, 1e4, 800, 1200); assert.deepEqual([far.x, far.y], [0, 0]);
  const low = clampCrop({ x: -1e4, y: -1e4, s }, 800, 1200); assert.equal(low.x, STAGE - 800 * s); assert.equal(low.y, STAGE - 1200 * s);
});

test('S9: a stray file drop elsewhere is swallowed; other drags are left alone', () => {
  const doc = tinyDoc(); swallowDrops(doc.body);
  const e = doc.body.dispatch('drop', { dataTransfer: { types: ['Files'] } });
  assert.equal(e.defaultPrevented, true); assert.equal(e.dataTransfer.dropEffect, 'none');
  assert.notEqual(doc.body.dispatch('dragover', { dataTransfer: { types: ['text/plain'] } }).defaultPrevented, true);
});

test('sittings: three seeds per round; drawn ones land 120 ms apart', () => {
  assert.deepEqual(sittings('Ada', 2), ['Ada#7', 'Ada#8', 'Ada#9']);
  const later = []; drawSitting(fakeDna([]), {}, { seed: 'x', files: [1], index: 1, later: (f, ms) => later.push(ms) });
  assert.deepEqual(later, [STAGGER]);
});
