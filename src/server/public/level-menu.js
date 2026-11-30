/* level-menu.js: the small menu under a Profile line (design/profile-dna-switch.md 1.5):
 * Good at · Medium · Not trained for, a ✓ on the current one, and one quiet line under it.
 * role=menu with menuitemradio. ↑/↓ move, Enter or Space picks, Esc closes and gives focus back. */
export function openLevelMenu({ doc, anchor, levels, current, note, onPick, onClose = () => {} }) {
  const el = (tag, cls, text) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const menu = el('div', 'level-menu'); menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Level');
  const items = levels.map(({ key, label }) => {
    const b = el('button', '', (key === current ? '✓ ' : '') + label); b.type = 'button';
    b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', String(key === current)); b.tabIndex = -1;
    b.addEventListener('click', () => { close(false); onPick(key); });
    menu.append(b); return b;
  });
  menu.append(el('p', 'level-note', note));
  let done = false;
  const close = (back = true) => {
    if (done) return; done = true; menu.remove(); anchor.setAttribute('aria-expanded', 'false');
    doc.removeEventListener('pointerdown', away, true); if (back) anchor.focus(); onClose();
  };
  const away = e => { if (!menu.contains(e.target) && e.target !== anchor) close(false); };
  menu.addEventListener('keydown', e => {
    const i = items.indexOf(doc.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = items.length; items[(i + (e.key === 'ArrowDown' ? 1 : n - 1) + n) % n].focus(); }
    else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); close(); }
  });
  anchor.after(menu); anchor.setAttribute('aria-expanded', 'true');
  doc.addEventListener('pointerdown', away, true);
  (items[levels.findIndex(l => l.key === current)] || items[0]).focus();
  return { close, menu, items };
}
