// The DNA's Quality part: updates/2026-11-30 QUALITY-ON-SCREEN.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { band, ease, likeness, qualityView, streamQuality, mountQuality } from './quality-view.js';

const file = (path, structure, usefulness = null, noCopy) => ({ path, role: 'knowledge', state: 'processed', structure, usefulness, noCopy });

test('usefulness reads as a band word', () => {
  assert.deepEqual([90, 75, 74, 50, 49, 25, 24, 0].map(band),
    ['Core', 'Core', 'Relevant', 'Relevant', 'Loosely related', 'Loosely related', 'Off topic', 'Off topic']);
});

test('ease: structure only, with the reason that matters', () => {
  assert.deepEqual(ease(file('a', { score: 80, chunkFit: 90, clean: 70 })), { hard: false, text: 'Easy to study' });
  assert.equal(ease(file('a', { score: 30, chunkFit: 20, clean: 60 })).text, 'Hard to study · one long file, no headings, hard to split');
  assert.equal(ease(file('a', { score: 30, chunkFit: 80, clean: 20 })).text, 'Hard to study · a lot of noise: page numbers, repeated lines');
  assert.equal(ease(file('a', { score: 30, chunkFit: null, clean: 20 })).text, 'Hard to study · a lot of noise: page numbers, repeated lines');
  assert.equal(ease(file('a', null, null, 'unreadable-pdf')).text, 'Hard to study · a scan, the text isn\'t selectable');
  assert.equal(ease(file('a', null, null, 'media')).text, 'Hard to study · sound or video, no text yet');
  assert.equal(ease(file('a', null)).text, 'Hard to study · not read yet');
});

test('likeness: parts in order, a mark each, what it leaves out, the number last', () => {
  const l = likeness({ score: 72, missingBeliefs: ['Rest days matter'], parts: {
    honesty: { score: 5, max: 10, reason: 'Says when unsure, sometimes' },
    beliefs: { score: 28, max: 40, reason: 'Holds the core ideas' },
    voice: { score: 10, max: 20, reason: 'Too formal' },
  } });
  assert.deepEqual(l.lines, [
    { mark: '✓', text: 'Holds the core ideas' }, { mark: '–', text: 'Too formal' },
    { mark: '–', text: 'Says when unsure, sometimes' }, { mark: '–', text: 'Leaves out: Rest days matter' },
  ]);
  assert.equal(l.score, '72 of 100');
});

const report = {
  files: [
    file('a.md', { score: 80, chunkFit: 90, clean: 70 }, { score: 82, reason: 'the method itself', stale: false }),
    file('scan.pdf', null, null, 'unreadable-pdf'),
  ],
  persona: { score: 60, missingBeliefs: [], parts: { beliefs: { score: 30, max: 40, reason: 'Core ideas' } }, stale: false },
  progress: { files: 2, readable: 1, learned: 1, scored: 1 }, stale: false,
};

test('qualityView: the note, likeness, references with hard files first', () => {
  const v = qualityView(report, 'Clara');
  assert.equal(v.note, 'Only you see this. Clara doesn\'t.');
  assert.equal(v.studying, '');
  assert.equal(v.likeness.score, '60 of 100');
  assert.equal(v.references.summary, 'References · 2 · 1 hard to study');
  assert.deepEqual(v.references.rows, [
    'scan.pdf · Hard to study · a scan, the text isn\'t selectable',
    'a.md · Easy to study · Core · the method itself',
  ]);
  const words = JSON.stringify(v.likeness);
  for (const w of ['captured', 'you', 'accurate']) assert.ok(!words.includes(w), `Likeness never says "${w}"`);
});

test('qualityView: while studying, the count and no likeness; no files says so', () => {
  const v = qualityView(report, 'Clara', { done: 1, total: 3 });
  assert.equal(v.studying, 'Studying · 1 of 3');
  assert.equal(v.likeness, null);
  assert.deepEqual(qualityView({ files: [] }, 'Clara'), { empty: 'No files yet' });
  assert.deepEqual(qualityView(null, 'Clara'), { empty: 'No files yet' });
  assert.equal(qualityView({ ...report, files: [report.files[0]] }, 'C').references.summary, 'References · 1');
});

const sse = s => new Response(s, { status: 200 });

test('streamQuality: progress steps, then the report; error and bad status throw', async () => {
  const steps = [];
  const out = await streamQuality({ base: '/api/agents/x', onProgress: s => steps.push(s),
    fetch: async () => sse('event: progress\ndata: {"done":1,"total":2}\n\nevent: done\ndata: {"report":{"files":[]}}\n\n') });
  assert.deepEqual(out, { files: [] });
  assert.deepEqual(steps, [{ done: 1, total: 2 }]);
  await assert.rejects(streamQuality({ base: '', fetch: async () => sse('event: error\ndata: {"kind":"bad-output"}\n\n') }), /bad-output/);
  await assert.rejects(streamQuality({ base: '', fetch: async () => new Response('', { status: 404 }) }), /404/);
  await assert.rejects(streamQuality({ base: '', fetch: async () => sse('') }), /without a report/);
});

/* Just enough DOM for the part. */
const tinyDoc = () => {
  const node = tag => ({ tagName: tag, className: '', children: [], _text: '',
    get textContent() { return this._text + this.children.map(c => c.textContent).join(' '); },
    set textContent(v) { this._text = String(v); this.children = []; },
    append(...c) { this.children.push(...c); }, replaceChildren(...c) { this._text = ''; this.children = c; } });
  return { createElement: node, host: node('div') };
};

const routes = (stale, build) => async (url, opts) => {
  if (url.endsWith('/quality/build') && opts && opts.method === 'POST') return build();
  if (url.endsWith('/quality')) return new Response(JSON.stringify({ ...report, stale }), { status: 200 });
  return new Response('null', { status: 404 });
};

test('mountQuality: a fresh report draws and starts nothing', async () => {
  const doc = tinyDoc(); let built = 0;
  await mountQuality({ doc, host: doc.host, base: '/api/agents/c1', name: 'Clara', fetch: routes(false, () => { built++; }) });
  assert.equal(built, 0);
  assert.match(doc.host.textContent, /References · 2 · 1 hard to study/);
});

test('mountQuality: a stale report builds and draws the new one; a failed build keeps the old with one line', async () => {
  const doc = tinyDoc();
  const fresh = { ...report, persona: { ...report.persona, score: 88 } };
  await mountQuality({ doc, host: doc.host, base: '/b', name: 'Clara',
    fetch: routes(true, () => sse(`event: progress\ndata: {"done":1,"total":1}\n\nevent: done\ndata: ${JSON.stringify({ report: fresh })}\n\n`)) });
  assert.match(doc.host.textContent, /88 of 100/);

  const d2 = tinyDoc();
  await mountQuality({ doc: d2, host: d2.host, base: '/b', name: 'Clara', fetch: routes(true, () => sse('event: error\ndata: {"kind":"bad-output"}\n\n')) });
  assert.match(d2.host.textContent, /60 of 100/);
  assert.match(d2.host.textContent, /Couldn't study the files just now\./);

  const d3 = tinyDoc();
  await mountQuality({ doc: d3, host: d3.host, base: '/b', name: 'Clara', fetch: async () => new Response('null', { status: 404 }) });
  assert.equal(d3.host.textContent, 'No files yet');
});
