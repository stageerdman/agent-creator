/* export-import-mock.js (P6): what an agent file would hold. No file is made, nothing downloads, nothing is
 * read from disk and no API is called: the agent file standard isn't here yet. Share (share-view.js) and
 * Import (the home) both list the same "Travels" manifest from here.
 * Spec: Reports/full-ux-prototype-roadmap.md 3.1-3.5, magic report (P6). Tested in share-view.test.mjs. */

/* A steady made-up size for a file the page knows no size for (same name → same size). */
export function mockSize(name) {
  let h = 2166136261; for (const c of String(name)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return 8000 + ((h >>> 0) % 2400000);
}

export function formatSize(bytes) {
  const b = Math.max(0, +bytes || 0);
  if (b < 1000) return b + ' B';
  if (b < 1e6) return Math.round(b / 1000) + ' KB';
  if (b < 1e9) return (b / 1e6).toFixed(1).replace(/\.0$/, '') + ' MB';
  return (b / 1e9).toFixed(1).replace(/\.0$/, '') + ' GB';
}

const live = l => (l || []).filter(f => f && f.name && f.state !== 'removed');

/* What travels: the parts, then every file (Made from and RAG) with its size, and the total. */
export function travels(a) {
  const seen = new Set(), files = [];
  for (const f of [...live(a && a.dna), ...live(a && a.knowledge)]) if (!seen.has(f.name)) {
    seen.add(f.name); files.push({ name: f.name, size: Number.isFinite(+f.sizeBytes) && +f.sizeBytes > 0 ? +f.sizeBytes : mockSize(f.name) });
  }
  return { parts: ['Name', 'Soul', 'Instructions', 'Skills'], files, total: files.reduce((s, f) => s + f.size, 0) };
}

/* What stays here: exactly these three. */
export const STAYS = ['Capability map', 'Quality report', 'Talks'];

export const wouldBeMade = (name, total) => `Would be made: ${name}.agent · ${formatSize(total)}`;
