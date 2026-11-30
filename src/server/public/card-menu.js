/* card-menu.js: Home's right-click menu on an agent card. One item, Delete; it hands the card to onDelete, which
 * opens the one delete sheet (delete-agent.js). Opens where the pointer is (or at the card, from the keyboard's
 * menu key), kept inside the window. Esc, a press elsewhere, scrolling, or the window losing focus close it.
 * The card stays tinted while its menu is open, like Finder. Tested in card-menu.test.mjs. */
export const menuWords = { label: 'Agent', del: 'Delete' };

/* list: the element holding the cards (.row). win: for the window's size and blur. */
export function mountCardMenu({ doc = document, win = window, list, onDelete }) {
  let menu = null, row = null;
  const away = e => { if (menu && !(e.target && e.target.closest && e.target.closest('.menu'))) close({ focus: false }); };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  const onBlur = () => close({ focus: false });

  function open(card, x, y) {
    close({ focus: false });
    row = card; row.classList.add('held');
    menu = doc.createElement('div'); menu.className = 'menu'; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', menuWords.label);
    const del = doc.createElement('button'); del.type = 'button'; del.setAttribute('role', 'menuitem'); del.textContent = menuWords.del;
    del.addEventListener('click', () => { const c = row; close({ focus: false }); onDelete(c); });
    menu.append(del); doc.body.append(menu);
    // Inside the window, like a native menu: flip left or up when there is no room.
    const w = menu.offsetWidth || 0, h = menu.offsetHeight || 0, W = win.innerWidth || 0, H = win.innerHeight || 0;
    menu.style.left = Math.max(4, x + w > W - 4 ? x - w : x) + 'px';
    menu.style.top = Math.max(4, y + h > H - 4 ? y - h : y) + 'px';
    doc.addEventListener('pointerdown', away, true);
    doc.addEventListener('keydown', onKey);
    list.addEventListener('scroll', onBlur);
    win.addEventListener('blur', onBlur);
    win.addEventListener('resize', onBlur);
    del.focus();
  }
  /* { focus: false }: closed by going elsewhere; focus is left where the user put it. */
  function close({ focus = true } = {}) {
    if (!menu) return;
    menu.remove(); menu = null;
    doc.removeEventListener('pointerdown', away, true);
    doc.removeEventListener('keydown', onKey);
    list.removeEventListener('scroll', onBlur);
    win.removeEventListener('blur', onBlur);
    win.removeEventListener('resize', onBlur);
    const was = row; row = null; was.classList.remove('held');
    if (focus) was.focus();
  }

  list.addEventListener('contextmenu', e => {
    const card = e.target && e.target.closest && e.target.closest('.row');
    if (!card) return;
    e.preventDefault();
    // The menu key and Shift+F10 send no pointer place: open at the card instead.
    let { clientX: x = 0, clientY: y = 0 } = e;
    if (!x && !y && card.getBoundingClientRect) { const r = card.getBoundingClientRect(); x = r.left + 24; y = r.top + r.height / 2; }
    open(card, x, y);
  });
  return { open, close, isOpen: () => !!menu };
}
