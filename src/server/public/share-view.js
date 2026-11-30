/* share-view.js (FULL-UX 3.1-3.3, P6 export): the quiet Share link in the top bar is the one way to export.
 * The panel opens in place of the views: Travels (lit dots) and Stays here (dim dots), one button Export.
 * Export makes no file: it shows "Would be made: [Name].agent · [size]" and the Travels dots flash once.
 * Esc or Close returns, focus back on the link. Opening it closes Identity (one-panel.js). Preview mark "no file is made yet". No fetch, no download.
 * Spec: design/full-ux-build-plan.md, Reports/full-ux-prototype-magic.md. Tested in share-view.test.mjs. */
import { previewMark } from './mock-data.js';
import { travels, STAYS, formatSize, wouldBeMade, manifestList } from './export-import-mock.js';
import { claimPanel, releasePanel } from './one-panel.js';
export { manifestList };   // the one Travels list, shared with Import (lives in export-import-mock.js)

/* skills(): the agent's skills as known now (Skills travels only when there are some). */
export function mountShare({ doc = document, link, header, views, a, name, skills = () => [], reduced = false, later = setTimeout }) {
  link.hidden = false; link.setAttribute('href', '#'); link.setAttribute('role', 'button');
  let panel = null, viewsWere = false, onKey = null;

  function open() {
    if (panel) return;
    claimPanel(doc, close);   // E2: Identity (or any other panel) closes first
    const n = name(), m = travels(a, skills());
    panel = doc.createElement('section'); panel.id = 'share-panel'; panel.className = 'panel'; panel.setAttribute('aria-label', 'Share ' + n);
    const h = doc.createElement('h2'); h.textContent = 'Share ' + n;
    const go = doc.createElement('div'); go.className = 'travels';
    const h3a = doc.createElement('h3'); h3a.textContent = 'Travels';
    const total = doc.createElement('p'); total.className = 'total'; total.textContent = 'Total · ' + formatSize(m.total);
    go.append(h3a, manifestList(doc, m), total);
    const stay = doc.createElement('div'); stay.className = 'stays';
    const h3b = doc.createElement('h3'); h3b.textContent = 'Stays here';
    const note = doc.createElement('p'); note.className = 'note'; note.textContent = 'Only you see these. They stay on this Mac.';
    stay.append(h3b, manifestList(doc, { parts: STAYS }, true), note);
    const result = doc.createElement('p'); result.className = 'result'; result.hidden = true; result.setAttribute('role', 'status');
    const actions = doc.createElement('div'); actions.className = 'actions';
    const exp = doc.createElement('button'); exp.type = 'button'; exp.className = 'act main'; exp.textContent = 'Export';
    const close_ = doc.createElement('button'); close_.type = 'button'; close_.className = 'act'; close_.textContent = 'Close';
    exp.addEventListener('click', () => {
      result.textContent = wouldBeMade(n, m.total); result.hidden = false;
      if (reduced) return;
      go.classList.remove('flash'); void go.offsetWidth; go.classList.add('flash');
      later(() => go.classList.remove('flash'), 1020);
    });
    close_.addEventListener('click', close);
    actions.append(exp, close_);
    panel.append(h, previewMark(doc, 'no file is made yet'), go, stay, actions, result);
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
