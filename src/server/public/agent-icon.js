/* agent-icon.js: the agent's face in every small spot (Home row 40, agent page and Talk headers 28).
 * One night circle (aria-hidden: the name next to it carries the meaning). Face order (spec §4): agent.photo
 * if set, else the still firefly icon; a photo that fails to load falls back to the icon for this page view.
 * The icon is drawn once; it draws again only while new dots turn on after update(), then stops. No loop at
 * rest, no hover. Tested in agent-icon.test.mjs. */
import { createDna } from './fireflies-dna.js';

/* A fresh face for the agent (no seed), or the old one back (Undo: the `previous` seed). → { look, previous } */
export async function regenerateIcon(id, seed, { fetch: f = globalThis.fetch } = {}) {
  const r = await f('/api/agents/' + encodeURIComponent(id) + '/icon/regenerate', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(seed ? { seed } : {}) });
  if (!r.ok) throw new Error('icon ' + r.status);
  return r.json();
}

const now = () => (globalThis.performance ? performance.now() : Date.now());

/* host: where the icon goes (null: caller places el). files: the learned files to draw (faceFiles(a)); default a.dna.
   raf: the frame scheduler (tests pass their own). */
/* win: where the face panel says 'agent:face' ({ id, photo, seed }); this icon follows its own agent's changes. */
export function mountIcon(host, agent, { size = 28, files, doc = document, raf = globalThis.requestAnimationFrame, win = globalThis } = {}) {
  const el = doc.createElement('span');
  el.className = 'agent-icon'; el.setAttribute('aria-hidden', 'true');
  Object.assign(el.style, { width: size + 'px', height: size + 'px', borderRadius: '50%', overflow: 'hidden', flex: 'none', display: 'inline-block', background: '#0B1410' });
  let a = agent, cv = null, logo = null, seed = null, photoFailed = false, frame = 0, gone = false;
  const filesOf = (x, f) => f || (x && x.dna) || [];

  function loop() {
    frame = 0;
    if (gone || !logo) return;
    if (logo.draw(now(), 0, true) && raf) frame = raf(loop);
  }
  function draw() { if (!frame) loop(); }

  function showIcon(f) {
    seed = (a && a.look && a.look.seed) ?? null;
    cv = doc.createElement('canvas');
    Object.assign(cv.style, { width: size + 'px', height: size + 'px', display: 'block' });
    // Its css size is fixed: drawn at it in the first frame, before layout and without asking for one.
    Object.defineProperty(cv, 'clientWidth', { value: size, configurable: true });
    logo = createDna(cv, { seed: seed ?? undefined, name: (a && a.draft && a.draft.name) || (a && a.name) || '', files: filesOf(a, f), still: true });
    el.replaceChildren(cv);
    frame = 0; draw();
  }
  function showPhoto() {
    const img = doc.createElement('img');
    img.alt = ''; img.setAttribute('alt', ''); img.draggable = false; img.setAttribute('draggable', 'false');
    Object.assign(img.style, { width: '100%', height: '100%', objectFit: 'cover', display: 'block' });
    img.addEventListener('error', () => { photoFailed = true; if (!gone) showIcon(files); });
    img.src = a.photo;
    cv = null; logo = null; el.replaceChildren(img);
  }
  const wantsPhoto = x => !!(x && x.photo) && !photoFailed;
  function show(f) { if (wantsPhoto(a)) showPhoto(); else showIcon(f); }

  if (host) host.append(el);
  show(files);

  /* A new copy of the agent (and its learned files). Same seed: the new dots turn on; a new seed: a new face. */
  function update(next, nextFiles) {
    const hadPhoto = wantsPhoto(a) && a.photo;
    if ((next && next.photo) !== (a && a.photo)) photoFailed = false;   // a new photo gets its own chance to load
    a = next;
    if (wantsPhoto(a)) { if (a.photo !== hadPhoto) showPhoto(); return; }
    const s = (a && a.look && a.look.seed) ?? null;
    if (!logo || s !== seed) return showIcon(nextFiles);
    logo.setFiles(filesOf(a, nextFiles)); draw();
  }
  const onFace = e => {
    const d = e && e.detail;
    if (gone || !d || !a || d.id !== a.id) return;
    update({ ...a, photo: d.photo || null, look: { ...(a.look || {}), seed: d.seed ?? (a.look && a.look.seed) } }, files);
  };
  if (win && win.addEventListener) win.addEventListener('agent:face', onFace);

  return {
    el,
    update,
    destroy() { gone = true; el.remove(); if (win && win.removeEventListener) win.removeEventListener('agent:face', onFace); },
    get logo() { return logo; },   // read-only, for checks
  };
}
