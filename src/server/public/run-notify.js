/* run-notify.js: one quiet notice when a long run needs you or is ready, while you're elsewhere (G3).
 * Gate: `[Name] needs you · 2 files`. Done: `[Name] is ready · 19 files`. Nothing for running or Paused.
 * A system notification (silent) where the page has one; otherwise the tab title says it until you come back.
 * Permission is asked once, at the first run estimated at 10 minutes or more, and never again after a no. */
export const ASK_AT_MIN = 10;
const ASKED = 'notify.asked';
const files = n => `${n} ${n === 1 ? 'file' : 'files'}`;
export const gateWords = (name, n) => `${name} needs you · ${files(n)}`;
export const doneWords = (name, n) => `${name} is ready · ${files(n)}`;

/* onBack(kind): you came back to the page (a click on the notice, or focus); kind is 'gate' or 'done'. */
export function runNotifier({ win = window, doc = win.document, store = win.localStorage, onBack = () => {} } = {}) {
  const N = win.Notification;
  const away = () => doc.hidden || (doc.hasFocus ? !doc.hasFocus() : false);
  let title = null, pending = null;

  const back = () => {
    if (title != null) { doc.title = title; title = null; }
    if (pending) { const k = pending; pending = null; onBack(k); }
  };
  win.addEventListener('focus', back);
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden) back(); });

  function say(kind, text) {
    if (!away()) return false;
    pending = kind;
    if (N && N.permission === 'granted') {
      const n = new N(text, { silent: true });
      n.onclick = () => { if (win.focus) win.focus(); back(); n.close(); };
      return true;
    }
    if (title == null) title = doc.title;
    doc.title = text;
    return true;
  }

  return {
    /* A run's first time estimate in seconds: at 10 minutes or more, ask once (the system prompt alone). */
    estimate(sec) {
      if (!N || sec == null || sec < ASK_AT_MIN * 60 || N.permission !== 'default' || store[ASKED]) return;
      store[ASKED] = '1';
      try { N.requestPermission(); } catch {}
    },
    gate: (name, n) => say('gate', gateWords(name, n)),
    done: (name, n) => say('done', doneWords(name, n)),
  };
}
