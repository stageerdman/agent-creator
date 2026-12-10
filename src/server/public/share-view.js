/* share-view.js (FULL-UX 3.1-3.3, P6 export): the quiet Share link in the top bar is the one way to export.
 * The panel opens in place of the views: Travels (lit dots) and Stays here (dim dots), one button Export.
 * Export: in the Mac app the server opens the Save dialog and writes the file; in a browser the page downloads it.
 * Then "Made [file] · [size]" and the Travels dots flash once. Cancelled: nothing. Failed: one plain line.
 * Esc or Close returns, focus back on the link. Opening it closes Identity (one-panel.js).
 * Spec: design/full-ux-build-plan.md, Reports/full-ux-prototype-magic.md. Tested in share-view.test.mjs. */
import { travelsOf, STAYS, madeLine, manifestList } from './agent-file-view.js';
import { claimPanel, releasePanel } from './one-panel.js';
export { manifestList };   // the one Travels list, shared with Import (lives in agent-file-view.js)

export const EXPORT_FAILED = 'Couldn’t export. Try again.';

/* The browser way: the file as a download. → { name, size }. */
export async function download(fetch, url, doc = document) {
  const r = await fetch(url); if (!r.ok) throw new Error('export ' + r.status);
  const m = /filename="([^"]+)"/.exec(r.headers.get('content-disposition') || '');
  const name = m ? m[1] : 'agent.agent', blob = await r.blob();
  const href = URL.createObjectURL(blob), a = doc.createElement('a');
  a.href = href; a.download = name; doc.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
  return { name, size: blob.size };
}

/* skills(): the agent's skills as known now (Skills travels only when there are some).
 * save(): makes the file → { name, size } | null (cancelled); tests pass their own. */
export function mountShare({ doc = document, link, header, views, a, name, skills = () => [], reduced = false, later = setTimeout,
  fetch = globalThis.fetch && globalThis.fetch.bind(globalThis), save = null }) {
  link.hidden = false; link.setAttribute('href', '#'); link.setAttribute('role', 'button');
  let panel = null, viewsWere = false, onKey = null, busy = false;
  const base = '/api/agents/' + encodeURIComponent(a.id);
  save = save || (async () => {
    const r = await fetch(base + '/export-save', { method: 'POST' }); if (!r.ok) throw new Error('export ' + r.status);
    const got = await r.json();
    if (got.cancelled) return null;
    return got.app === false ? download(fetch, base + '/export', doc) : got;
  });

  function open() {
    if (panel) return;
    claimPanel(doc, close);   // E2: Identity (or any other panel) closes first
    const n = name();
    panel = doc.createElement('section'); panel.id = 'share-panel'; panel.className = 'panel'; panel.setAttribute('aria-label', 'Share ' + n);
    const h = doc.createElement('h2'); h.textContent = 'Share ' + n;
    const go = doc.createElement('div'); go.className = 'travels';
    const h3a = doc.createElement('h3'); h3a.textContent = 'Travels';
    go.append(h3a, manifestList(doc, travelsOf(a, skills())));
    const stay = doc.createElement('div'); stay.className = 'stays';
    const h3b = doc.createElement('h3'); h3b.textContent = 'Stays here';
    const note = doc.createElement('p'); note.className = 'note'; note.textContent = 'Only you see these. They stay on this Mac.';
    stay.append(h3b, manifestList(doc, STAYS, true), note);
    const result = doc.createElement('p'); result.className = 'result'; result.hidden = true; result.setAttribute('role', 'status');
    const actions = doc.createElement('div'); actions.className = 'actions';
    const exp = doc.createElement('button'); exp.type = 'button'; exp.className = 'act main'; exp.textContent = 'Export';
    const close_ = doc.createElement('button'); close_.type = 'button'; close_.className = 'act'; close_.textContent = 'Close';
    const here = panel;
    exp.addEventListener('click', async () => {
      if (busy) return; busy = true;
      let made;
      try { made = await save(); } catch { made = false; } finally { busy = false; }
      if (panel !== here || made === null) return;   // closed meanwhile, or cancelled: nothing
      result.textContent = made ? madeLine(made.name, made.size) : EXPORT_FAILED; result.hidden = false;
      if (!made || reduced) return;
      go.classList.remove('flash'); void go.offsetWidth; go.classList.add('flash');
      later(() => go.classList.remove('flash'), 1020);
    });
    close_.addEventListener('click', close);
    actions.append(exp, close_);
    panel.append(h, go, stay, actions, result);
    viewsWere = views ? views.hidden : false; if (views) views.hidden = true;
    header.after(panel);
    onKey = e => { if (e.key === 'Escape') close(); };
    doc.addEventListener('keydown', onKey);
    exp.focus();
  }
  function close() {
    if (!panel) return;
    panel.remove(); panel = null; releasePanel(doc, close);
    doc.removeEventListener('keydown', onKey); onKey = null;
    if (views) views.hidden = viewsWere;
    link.focus();
  }
  link.addEventListener('click', e => { e.preventDefault && e.preventDefault(); panel ? close() : open(); });
  return { open, close, isOpen: () => !!panel };
}
