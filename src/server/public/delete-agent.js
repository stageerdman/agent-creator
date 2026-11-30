/* delete-agent.js (FULL-UX L3, UJ12): the one way to delete a created agent. A quiet "Delete [Name]…" at the
 * very bottom of DNA (what it is made of, last thing: never next to Talk). It opens a panel in place of the views,
 * the same way Share does (one-panel.js): "Delete [Name]?", two plain lines, Cancel (has focus) and "Delete [Name]".
 * Delete → DELETE /api/agents/:id → Home. Cancel and Esc change nothing. Never in demo (demo writes nothing).
 * Tested in delete-agent.test.mjs. */
import { claimPanel, releasePanel } from './one-panel.js';

export const deleteWords = n => ({
  act: `Delete ${n}…`, title: `Delete ${n}?`, files: 'Your files on this Mac aren’t touched.',
  undo: 'This can’t be undone.', cancel: 'Cancel', confirm: `Delete ${n}`, failed: 'It couldn’t be deleted. Try again.',
});

/* host: the DNA section (the act goes last in it). header/views: as Share. go(url): leave the page. */
export function mountDelete({ doc = document, host, header, views, id, name, fetch = window.fetch.bind(window), go = url => location.assign(url) }) {
  const part = doc.createElement('section'); part.className = 'part delete';
  const act = doc.createElement('button'); act.type = 'button'; act.className = 'act';
  part.append(act); host.append(part);
  let panel = null, viewsWere = false, onKey = null, busy = false;
  const label = () => { act.textContent = deleteWords(name()).act; };
  label();

  function open() {
    if (panel) return;
    claimPanel(doc, close);
    const w = deleteWords(name());
    panel = doc.createElement('section'); panel.id = 'delete-panel'; panel.className = 'panel';
    panel.setAttribute('role', 'alertdialog'); panel.setAttribute('aria-label', w.title);
    const h = doc.createElement('h2'); h.textContent = w.title;
    const files = doc.createElement('p'); files.className = 'note'; files.textContent = w.files;
    const undo = doc.createElement('p'); undo.className = 'note'; undo.textContent = w.undo;
    const err = doc.createElement('p'); err.className = 'note err'; err.setAttribute('role', 'alert'); err.hidden = true; err.textContent = w.failed;
    const actions = doc.createElement('div'); actions.className = 'actions';
    const cancel = doc.createElement('button'); cancel.type = 'button'; cancel.className = 'act'; cancel.textContent = w.cancel;
    const yes = doc.createElement('button'); yes.type = 'button'; yes.className = 'act danger'; yes.textContent = w.confirm;
    cancel.addEventListener('click', close);
    yes.addEventListener('click', async () => {
      if (busy) return; busy = true; err.hidden = true;
      let ok = false;
      try { const r = await fetch('/api/agents/' + encodeURIComponent(id), { method: 'DELETE' }); ok = r.ok; } catch {}
      busy = false;
      if (ok) { go('/'); return; }
      err.hidden = false;
    });
    actions.append(cancel, yes);
    panel.append(h, files, undo, actions, err);
    viewsWere = views ? views.hidden : false; if (views) views.hidden = true;
    header.after(panel);
    onKey = e => { if (e.key === 'Escape') close(); };
    doc.addEventListener('keydown', onKey);
    cancel.focus();
  }
  function close() {
    if (!panel) return;
    panel.remove(); panel = null; releasePanel(doc, close);
    doc.removeEventListener('keydown', onKey); onKey = null;
    if (views) views.hidden = viewsWere;
    act.focus();
  }
  act.addEventListener('click', open);
  return { open, close, isOpen: () => !!panel, rename: label, act };
}
