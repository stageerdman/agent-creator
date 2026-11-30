/* quality-view.js: the DNA's Quality part. Per-file scores and the persona's likeness, from
 * GET /api/agents/:id/quality; when that report is stale it starts the build and redraws as it goes.
 * Plain on purpose: reasons first, the number last and small; no colour, no motion.
 * Roadmap: updates/2026-11-30 QUALITY-ON-SCREEN. Pure rules first (quality-view.test.mjs), then the part. */
import { parseEvents } from './left-side.js';

/* Usefulness drifts ±5–10 between runs, so it reads as a band word, never a bare number. */
export const band = score => score >= 75 ? 'Core' : score >= 50 ? 'Relevant' : score >= 25 ? 'Loosely related' : 'Off topic';

/* Why a file has no structure score: it has no text copy to study. */
const NO_TEXT = {
  media: 'sound or video, no text yet', binary: 'not text', empty: 'no text in it',
  'unreadable-pdf': 'a scan, the text isn\'t selectable',
};
const noTextReason = file => NO_TEXT[file.noCopy] || 'not read yet';

/* Easy or hard for the agent to study: structure only, with the one reason that matters. */
export function ease(file) {
  const s = file && file.structure;
  if (!s) return { hard: true, text: 'Hard to study · ' + noTextReason(file || {}) };
  if (s.score >= 50) return { hard: false, text: 'Easy to study' };
  const oneBlock = s.chunkFit !== null && s.chunkFit !== undefined && s.chunkFit < s.clean;
  return { hard: true, text: 'Hard to study · ' + (oneBlock ? 'one long file, no headings, hard to split' : 'a lot of noise: page numbers, repeated lines') };
}

const PARTS = ['beliefs', 'voice', 'work', 'honesty'];

/* How close the persona is to its sources: each part's reason, what it leaves out, the number last. */
export function likeness(persona) {
  const parts = persona.parts || {};
  const lines = PARTS.filter(k => parts[k]).map(k => {
    const p = parts[k];
    return { mark: p.max > 0 && p.score / p.max >= 0.7 ? '✓' : '–', text: String(p.reason || '') };
  });
  for (const b of persona.missingBeliefs || []) lines.push({ mark: '–', text: 'Leaves out: ' + b });
  return { lines, score: `${persona.score} of 100` };
}

const fileRow = file => {
  const e = ease(file), u = file.usefulness;
  return { hard: e.hard, text: [file.path, e.text, u ? band(u.score) + ' · ' + u.reason : ''].filter(Boolean).join(' · ') };
};

/* What the part draws, from a report. studying: { done, total } while a build runs, else null. */
export function qualityView(report, name, studying = null) {
  const files = (report && report.files) || [];
  if (!files.length) return { empty: 'No files yet' };
  const rows = files.map(fileRow).sort((a, b) => b.hard - a.hard);   // hard first; sort is stable
  const hard = rows.filter(r => r.hard).length;
  const persona = report.persona;
  return {
    note: `Only you see this. ${name} doesn't.`,
    studying: studying ? `Studying · ${studying.done} of ${studying.total}` : '',
    likeness: persona && !studying ? likeness(persona) : null,
    references: { summary: `References · ${files.length}` + (hard ? ` · ${hard} hard to study` : ''), rows: rows.map(r => r.text) },
  };
}

/* POST …/quality/build: progress { done, total }* then done { report }. → the report. Throws. */
export async function streamQuality({ fetch, base, onProgress = () => {} }) {
  const r = await fetch(base + '/quality/build', { method: 'POST' });
  if (!r.ok || !r.body) throw new Error(`quality: status ${r.status}`);
  const rd = r.body.getReader(), dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await rd.read(); if (done) break;
    const out = parseEvents(buf + dec.decode(value, { stream: true })); buf = out.rest;
    for (const { event, data } of out.events) {
      if (event === 'progress' && data) onProgress(data);
      else if (event === 'done' && data && data.report) return data.report;
      else if (event === 'error') throw new Error(`quality: ${(data && (data.kind || data.error)) || 'error'}`);
    }
  }
  throw new Error('quality: stream ended without a report');
}

/* ------------------------------------------------------------------ the part ---- */
function draw(doc, host, view, failed) {
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  if (view.empty) { host.replaceChildren(el('p', 'none', view.empty)); return; }
  const out = [el('p', 'q-note', view.note)];
  if (view.studying) out.push(el('p', 'q-studying', view.studying));
  if (failed) out.push(el('p', 'q-studying', 'Couldn\'t study the files just now.'));
  if (view.likeness) {
    const box = el('div', 'q-likeness'); box.append(el('h3', '', 'Likeness'));
    const ul = el('ul', 'q-lines');
    for (const l of view.likeness.lines) ul.append(el('li', '', `${l.mark} ${l.text}`));
    box.append(ul, el('p', 'q-score', view.likeness.score)); out.push(box);
  }
  const det = el('details', 'q-refs'); det.append(el('summary', '', view.references.summary));
  const ul = el('ul', 'q-lines'); for (const t of view.references.rows) ul.append(el('li', '', t));
  det.append(ul); out.push(det);
  host.replaceChildren(...out);
}

/* Fills host. Resolves when any build it started has ended; never throws (the page doesn't wait on it). */
export async function mountQuality({ doc, host, fetch, base, name, demo = false }) {
  let report = null;
  try { const r = await fetch(base + '/quality'); report = r.ok ? await r.json() : null; } catch { report = null; }
  draw(doc, host, qualityView(report, name), false);
  const readable = report && report.progress ? report.progress.readable : 0;
  if (demo || !report || !report.stale || !(readable > 0)) return;
  try {
    const fresh = await streamQuality({ fetch, base, onProgress: step => draw(doc, host, qualityView(report, name, step), false) });
    draw(doc, host, qualityView(fresh, name), false);
  } catch (e) {
    console.error('quality: build failed', { base, error: e && e.message });
    draw(doc, host, qualityView(report, name), true);
  }
}
