/* ask-card.js: the one action card and the event line it folds into (design/one-card-build.md §1.1, §1.2).
 * A card asks one question and has one green answer; once answered it is a quiet event line, never a button.
 * Pure helpers first (tested in ask-card.test.mjs), then askCard() and eventLine(), which make elements. */

const pad = n => String(n).padStart(2, '0');

/* `[Event] · HH:MM`, and `· 30 Nov` when not today (24 h, local time). A missing or bad time → the words alone. */
export function eventText(words, at, now = new Date()) {
  const d = at == null ? null : new Date(at);
  if (!d || isNaN(d)) return words;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const today = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  return `${words} · ${time}` + (today ? '' : ' · ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
}

/* One event line: p.event role=note. lit = the bright dot (built, completed); else the waiting dot.
 * → { el, set(words, at, lit) }: a line changes in place (Build started → Agent built), never moves. */
export function eventLine({ doc = document, words, at, lit = false, now = () => new Date() }) {
  const el = doc.createElement('p'); el.className = 'event'; el.setAttribute('role', 'note');
  const set = (w, t, l) => { el.textContent = eventText(w, t, now()); el.classList.toggle('lit', !!l); el.setAttribute('data-at', t == null ? '' : String(t)); };
  set(words, at, lit);
  return { el, set };
}

/* The card. onPress(): the one answer; it may return a promise, and a rejected one (or false) leaves the card
 * live with `error()` for the words. Only the first click counts: double click = one request.
 * → { el, press(), fold(words, at, lit) → the eventLine, error(msg), live }. */
export function askCard({ doc = document, text, label, onPress = () => {}, reduced = false, now = () => new Date() }) {
  const el = doc.createElement('div'); el.className = 'card ask';
  el.setAttribute('role', 'group'); el.setAttribute('aria-label', text);
  const p = doc.createElement('p'); p.textContent = text;
  const b = doc.createElement('button'); b.type = 'button'; b.textContent = label;
  const err = doc.createElement('p'); err.className = 'ask-err'; err.hidden = true;
  el.append(p, b, err);
  let live = true;
  function press() {
    if (!live) return;
    live = false; el.classList.add('pressed'); err.hidden = true;
    onPress();
  }
  b.addEventListener('click', press);
  return {
    el, press,
    get live() { return live; },
    /* The press did not take: the card stays live, its quiet line under the button, focus stays on it. */
    error(msg) { live = true; el.classList.remove('pressed'); err.textContent = msg; err.hidden = false; },
    /* The card becomes its event line, in its place (reduced: in one frame). → the line element. */
    fold(words, at, lit = false) {
      live = false;
      const line = eventLine({ doc, words, at, lit, now });
      if (!reduced) line.el.classList.add('folding');
      if (el.parentNode) { el.after(line.el); el.remove(); }
      return line;
    },
  };
}
