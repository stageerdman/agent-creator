/* settings-tabs.js: the vertical tabs of Settings (design/settings-page.md, "The tab list").
   ↑/↓/Home/End move with a roving tabindex and the selection follows focus. Switching swaps the
   panel at once. The page reopens on the last tab used (localStorage['settings.tab']).
   The one lime dot glides to the selected tab (160 ms in CSS; reduced motion: it jumps). */

export const TAB_KEY = 'settings.tab';

/* Where a key goes from tab i of n; null when the key isn't one of ours. No wrap at the ends. */
export function tabMove(i, n, key) {
  switch (key) {
    case 'ArrowDown': return Math.min(n - 1, i + 1);
    case 'ArrowUp': return Math.max(0, i - 1);
    case 'Home': return 0;
    case 'End': return n - 1;
    default: return null;
  }
}

export function mountTabs({ list, storage = null, onShow = () => {} }) {
  const tabs = [...list.querySelectorAll('[role=tab]')];
  const doc = list.ownerDocument;
  const panel = t => doc.getElementById(t.getAttribute('aria-controls'));
  const dot = list.querySelector('.tab-dot');
  let current = -1;

  function select(i, { focus = false, store = true } = {}) {
    if (i < 0 || i >= tabs.length) return;
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.setAttribute('tabindex', on ? '0' : '-1');
      const p = panel(t);
      if (p) p.hidden = !on;
    });
    if (dot) dot.style.transform = `translateY(${tabs[i].offsetTop || 0}px)`;
    if (focus) tabs[i].focus();
    if (store) { try { storage?.setItem(TAB_KEY, tabs[i].id); } catch { /* private mode */ } }
    if (i !== current) { current = i; onShow(tabs[i].id); }
  }

  tabs.forEach((t, i) => t.addEventListener('click', () => select(i)));
  list.addEventListener('keydown', e => {
    const to = tabMove(Math.max(0, current), tabs.length, e.key);
    if (to === null) return;
    e.preventDefault();
    select(to, { focus: true });
  });

  let start = 0;
  try { const id = storage?.getItem(TAB_KEY); const k = tabs.findIndex(t => t.id === id); if (k >= 0) start = k; } catch { /* private mode */ }
  select(start, { store: false });
  if (dot) requestFrame(() => dot.classList.add('ready'));   // no glide on the first placement

  return { select, get current() { return tabs[current]?.id ?? null; } };
}

const requestFrame = f => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : f());
