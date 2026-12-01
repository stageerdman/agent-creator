/* build-card.js: the Build card in the Sketcher log (design/build-moment.md §4). The Sketcher only proposes it
 * (a `build-card` event); the build starts only from a click on its one button. Pure helpers first (tested in
 * build-card.test.mjs), then buildCard(), which makes the card's element. */
import { etaSecOf } from './run-model.js';

const MEDIA = /\.(mp3|m4a|wav|aac|aiff?|flac|ogg|opus|mp4|mov|m4v|webm|mkv|avi)$/i;
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

/* The agent's files (GET /api/agents/:id → files, each with feeds[]) as the Build would take them: each file in the
 * first category it feeds (Instructions, Knowledge, Skills, the server's order); no feed → not used; removed → gone. */
export function buildCounts(files) {
  const c = { instructions: 0, knowledge: 0, skills: 0, unused: 0, sec: 0 };
  for (const f of files || []) {
    if (!f || f.removed || f.state === 'removed') continue;
    const feeds = f.feeds || [];
    const cat = feeds.includes('instructions') ? 'instructions' : feeds.includes('rag') ? 'knowledge'
      : feeds.some(x => String(x).startsWith('skill:')) ? 'skills' : null;
    if (!cat) { c.unused++; continue; }
    c[cat]++;
    if (f.text) continue;   // already has text: nothing to do for it
    c.sec += MEDIA.test(f.path || f.name || '') ? etaSecOf(f.durationSec) : 2;
  }
  return c;
}
export const linkedOf = c => c.instructions + c.knowledge + c.skills;

/* About a minute · About 25 min · About 1 h 10 min (§4.2). */
export function aboutText(sec) {
  const m = Math.round(sec / 60);
  if (m <= 1) return 'About a minute';
  if (m < 60) return `About ${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return `About ${h} h` + (r ? ` ${r} min` : '');
}

/* The card's words: null when nothing is linked (no card, §4.2). */
export function buildCardView(c, name) {
  if (!c || !linkedOf(c)) return null;
  const rows = [['Instructions', c.instructions], ['Knowledge', c.knowledge], ['Skills', c.skills]]
    .filter(([, n]) => n > 0).map(([label, n]) => ({ label, count: plural(n, 'file') }));
  if (c.unused > 0) rows.push({ label: 'Not used', count: `${plural(c.unused, 'file')} · they stay put`, quiet: true });
  return { title: `Build ${(name || '').trim() || 'this agent'}`, rows, time: `${aboutText(c.sec)} · on this Mac · you can stop it` };
}

/* The record line once pressed: Started 17:40 · 36 files. */
export const startedText = (date, n) =>
  `Started ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')} · ${plural(n, 'file')}`;

/* One card element. onBuild(): the user's press (the only way a build starts). → { el, update(view), started(n) }. */
export function buildCard({ doc = document, view, onBuild, now = () => new Date() }) {
  const el = doc.createElement('div'); el.className = 'card build';
  const h = doc.createElement('p'); h.className = 'title';
  const ul = doc.createElement('ul'); ul.className = 'rows';
  const time = doc.createElement('p'); time.className = 'time';
  const b = doc.createElement('button'); b.type = 'button'; b.textContent = 'Build';
  el.append(h, ul, time, b);
  let linked = 0;
  function update(v) {
    if (!v || !b.isConnected) return;
    h.textContent = v.title;
    ul.replaceChildren(...v.rows.map(r => {
      const li = doc.createElement('li'); if (r.quiet) li.className = 'quiet';
      const a = doc.createElement('span'); a.textContent = r.label;
      const n = doc.createElement('span'); n.className = 'n'; n.textContent = r.count;
      li.append(a, n); return li;
    }));
    time.textContent = v.time;
    linked = v.rows.filter(r => !r.quiet).reduce((s, r) => s + parseInt(r.count, 10), 0);
  }
  const record = text => { el.classList.add('quiet'); el.replaceChildren(Object.assign(doc.createElement('p'), { textContent: text })); };
  b.addEventListener('click', () => { if (!b.isConnected) return; record(startedText(now(), linked)); onBuild(); });
  update(view);
  return {
    el, update,
    get live() { return b.isConnected; },
    /* A newer card took its place (§4.1, W-G). */
    replaced: () => { if (b.isConnected) record('Replaced below'); },
  };
}
