/* settings-corner.js: the firefly top bar on Home. Its one element, Settings, sleeps at 0,
   wakes to .18 when the pointer comes near (and only above the search), lights to 1 on hover
   or focus (CSS). Two rare moments: the first blink (once ever) and the return glow (back from
   Settings). Pure parts first (tested in settings.test.mjs), then mountCorner, which needs the page. */

export const WAKE = 120;          // px from the button's centre: wakes inside this
export const SLEEP = 150;         // px: sleeps only past this (hysteresis, no flicker at the edge)
export const HOLD = 300;          // ms an awake corner holds before it falls (CSS delay; JS under Reduce Motion)
export const FALL = 1200;         // ms of the fall
export const BLINK = 2400;        // ms of the first blink
export const BLINK_AFTER = 4000;  // ms after load the first blink may play
export const BLINK_WINDOW = 10000;// ms it waits for a quiet moment, else it skips for good
export const QUIET = 1000;        // ms without typing that counts as quiet

/* The zone ends above the search: using search (or Plus) never wakes the corner. */
export const zoneCut = qTop => Math.max(qTop - 8, 64);

/* Next awake state for a pointer at (x, y), given the button's rect and the zone's cut. */
export function wakeNext(awake, { x, y }, rect, cut) {
  if (y >= cut) return false;
  const d = Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2));
  return awake ? d <= SLEEP : d <= WAKE;
}

/* Should the first blink play? Once ever, never after Settings was opened. */
export const blinkDue = local => !local.get('settings.blinked') && !local.get('settings.opened');

const store = s => ({
  get: k => { try { return s.getItem(k); } catch { return null; } },
  set: (k, v) => { try { s.setItem(k, v); } catch { /* private mode */ } },
  take: k => { try { const v = s.getItem(k); s.removeItem(k); return v; } catch { return null; } },
});

export function mountCorner({ btn, q, win = window, doc = document, reduced = () => false, now = () => performance.now() }) {
  const local = store(win.localStorage), session = store(win.sessionStorage);
  let awake = false, pending = null, ticking = false, sleepT = 0, typed = -Infinity;
  const set = on => {
    if (on === awake) return;
    awake = on; clearTimeout(sleepT);
    if (on) { btn.classList.remove('blink'); btn.classList.add('awake'); }
    else if (reduced()) sleepT = setTimeout(() => btn.classList.remove('awake'), HOLD);   // the hold stays, without motion
    else btn.classList.remove('awake');                                                    // CSS holds, then falls
  };
  const frame = () => {
    ticking = false;
    if (!pending) return;
    const cut = zoneCut(q ? q.getBoundingClientRect().top : 0);
    set(wakeNext(awake, pending, btn.getBoundingClientRect(), cut));
  };
  doc.addEventListener('pointermove', e => {
    pending = { x: e.clientX, y: e.clientY };
    if (!ticking) { ticking = true; win.requestAnimationFrame(frame); }
  }, { passive: true });
  doc.addEventListener('pointerout', e => { if (!e.relatedTarget) { pending = null; set(false); } });   // left the window
  win.addEventListener('blur', () => { pending = null; set(false); });
  if (q) q.addEventListener('input', () => { typed = now(); });
  for (const ev of ['pointerenter', 'focus']) btn.addEventListener(ev, () => btn.classList.remove('blink'));   // hover and focus always win

  // ⌘, (Ctrl+, elsewhere): the same link, like ⌘N presses Plus.
  win.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key === ',') { e.preventDefault(); if (!e.repeat) btn.click(); }
  });

  // The return glow: back from Settings, it starts at .18, holds, then falls.
  if (session.take('settings.return')) {
    if (reduced()) { btn.classList.add('awake'); setTimeout(() => { if (!awake) btn.classList.remove('awake'); }, HOLD + FALL); }
    else {
      btn.classList.add('instant', 'awake');
      void btn.offsetWidth;
      win.requestAnimationFrame(() => { btn.classList.remove('instant'); if (!awake) btn.classList.remove('awake'); });
    }
  } else if (blinkDue(local)) {
    // The first blink: set on first sight, so it plays at most once ever (or never, if no quiet moment comes).
    local.set('settings.blinked', '1');
    const t0 = now();
    const quiet = () => !awake && doc.activeElement !== btn && now() - typed > QUIET;
    const tryBlink = () => {
      if (now() - t0 > BLINK_AFTER + BLINK_WINDOW) return;
      if (!quiet()) { setTimeout(tryBlink, 250); return; }
      btn.classList.add('blink');
      setTimeout(() => btn.classList.remove('blink'), BLINK);
    };
    setTimeout(tryBlink, BLINK_AFTER);
  }
  return { get awake() { return awake; } };
}
