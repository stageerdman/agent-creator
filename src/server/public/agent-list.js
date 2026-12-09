/* agent-list.js: the home's pure rules, shared by the page and its tests.
 * Age and order both read createdAt, so they never disagree (00-roadmap.md, Phase 1). */

const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR, WEEK = 7 * DAY, MONTH = 30 * DAY, YEAR = 365 * DAY;

export const nameOf = a => ((a && a.draft && a.draft.name) || '').trim() || 'Untitled';
/* One plain line: markdown markers dropped (`**taxes**` reads taxes), links keep their words. */
export const plainLine = s => String(s || '')
  .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+[.)])\s+/gm, '')
  .replace(/(\*\*|__|\*|_|~~|`+)(\S(?:.*?\S)?)\1/g, '$2')
  .replace(/\s+/g, ' ').trim();
/* 1.1: the server works the line out once (hand-written, else the automatic one) as a.description. */
export const descOf = a => plainLine(a && (a.description != null ? a.description : a.draft && a.draft.description));
export const isLearning = a => !!(a && a.draft && a.draft.status === 'learning');
/* A draft (the server's isDraft, else its draft status) always opens in agent design, never in chat or view. */
export const isDraft = a => !!a && (a.isDraft === true || (a.isDraft == null && !!a.draft && a.draft.status === 'draft'));
export const designHref = id => '/new?agent=' + encodeURIComponent(id);
/* Where a row opens: a draft in agent design; anything else on its own page. demo: a mock row (no server) keeps its page. */
export const openHref = (a, demo = null) => demo != null
  ? '/agents/' + encodeURIComponent(a.id) + '?demo=' + encodeURIComponent(demo)
  : isDraft(a) ? designHref(a.id) : '/agents/' + encodeURIComponent(a.id);
/* F1.3: while a run isn't idle or done, the row's one state word replaces its description. A pointer, not a
   second run: no buttons, and the only number is the need-you count. '' = show the description. */
const RUN_WORDS = { transcribing: 'Transcribing…', reading: 'Reading…', waiting: 'Waiting…', paused: 'Paused', building: 'Learning…' };
export const runWord = a => !a || !a.run ? '' : a.run === 'gate' ? (a.need > 0 ? `${a.need} need you` : '') : RUN_WORDS[a.run] || '';
const bornOf = a => Date.parse((a && (a.createdAt || a.updatedAt)) || '') || 0;

/* 'just now', '5 min', '3 h', '1 day', '2 days', '3 weeks', '4 months', '2 years'.
 * Whole numbers, rounded down. A future date (clock skew) is 'just now'. */
export function ageLabel(createdAt, now = Date.now()) {
  const t = typeof createdAt === 'number' ? createdAt : Date.parse(createdAt || '');
  const d = Number.isFinite(t) ? now - t : 0;
  const n = (unit, one, many) => { const k = Math.floor(d / unit); return `${k} ${k === 1 ? one : many}`; };
  if (d < MIN) return 'just now';
  if (d < HOUR) return `${Math.floor(d / MIN)} min`;
  if (d < DAY) return `${Math.floor(d / HOUR)} h`;
  if (d < WEEK) return n(DAY, 'day', 'days');
  if (d < MONTH) return n(WEEK, 'week', 'weeks');
  if (d < YEAR) return n(MONTH, 'month', 'months');
  return n(YEAR, 'year', 'years');
}

/* Newest first by createdAt; equal dates by id, so the order never flips. */
export function sortAgents(list) {
  return list.slice().sort((a, b) => (bornOf(b) - bornOf(a)) || String(a.id).localeCompare(String(b.id)));
}

/* Case- and accent-insensitive "contains" on name and description. Order kept. */
const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase();
export function filterAgents(list, query) {
  const q = fold(String(query || '').trim());
  if (!q) return list;
  return list.filter(a => fold(nameOf(a)).includes(q) || fold(descOf(a)).includes(q));
}
