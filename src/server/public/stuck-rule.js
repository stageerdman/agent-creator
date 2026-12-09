/* stuck-rule.js: D5 (F1.2), the sticky run line gets its 1 px rule (.scrolled) once the page is scrolled
 * and it is held at the top. Read once per frame at most; the listener is passive. Returns a stop(). */
export function watchStuck(win, el) {
  let queued = false;
  const check = () => {
    queued = false;
    el.classList.toggle('scrolled', win.scrollY > 0 && el.getBoundingClientRect().top <= 0);
  };
  const onScroll = () => {
    if (queued) return;
    queued = true;
    (win.requestAnimationFrame || (f => f()))(check);
  };
  win.addEventListener('scroll', onScroll, { passive: true });
  check();
  return () => win.removeEventListener('scroll', onScroll);
}
