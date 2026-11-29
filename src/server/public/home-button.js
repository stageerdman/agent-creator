/* home-button.js: the quiet way home from agent design. The agent stays a draft: words not yet
   saved (a name being typed) go with POST /api/agents/:id/leave, then the page goes home.
   Pure parts first (tested in home-button.test.mjs), then mountHome, which needs the page's link. */

export const LEAVE_WAIT = 1500;   // ms: going home never waits longer than this on the server

/* What is still only on screen: the name while it is being typed (tidied; nothing typed sends nothing). */
export function pendingFields({ editing = false, typed = '' } = {}) {
  const name = String(typed ?? '').replace(/\s+/g, ' ').trim();
  return editing && name ? { name } : {};
}

/* POST /leave → the Home row, or null (no agent yet, untouched, an error, or too slow). Never throws. */
export async function leaveDesign({ fetch, id, fields = {}, wait = LEAVE_WAIT, timer = setTimeout }) {
  if (!id) return null;
  const call = Promise.resolve().then(() => fetch(`/api/agents/${encodeURIComponent(id)}/leave`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(fields), keepalive: true,
  })).then(r => (r && r.ok ? r.json() : null)).catch(() => null);
  return Promise.race([call, new Promise(res => timer(() => res(null), wait))]);
}

/* The page: one link, one way home (the click, and the page's Esc call home()). Once only.
   The pending words are read on pointerdown too: by the click, the name being typed has already lost focus.
   `flush` (Settings) saves what is typed first; it never blocks: a failure or a throw still goes home. */
export function mountHome({ link, fetch, agentId = () => null, pending = () => ({}), flush = () => null, go }) {
  let leaving = null, held = null;
  const home = () => leaving || (leaving = Promise.resolve().then(flush).catch(() => null)
    .then(() => leaveDesign({ fetch, id: agentId(), fields: held || pending() }))
    .then(() => go(link.getAttribute('href') || '/')));
  link.addEventListener('pointerdown', () => { const p = pending(); held = Object.keys(p).length ? p : null; });
  link.addEventListener('click', e => { e.preventDefault(); home(); });
  return { home };
}
