/* breath.js: the one clock for "alive" (design/firefly-progress.md §1.4, §2.2, §5.3). The run spot's heartbeat dot
 * and every transcribing firefly read it, so they peak together. Pure: hand in a time in ms (performance.now()). */

export const BREATH_MS = 2400;
export const DIP = 0.18;   // light goes from the step's value down to value − .18 and back

/* 0 at the peak, 1 at the dip; ease-in-out (a cosine). Reduced motion: a switch every 2 s with no tween. */
export function breathAt(t, { reduced = false } = {}) {
  if (reduced) return Math.floor(t / 2000) % 2;
  const p = ((t % BREATH_MS) + BREATH_MS) % BREATH_MS / BREATH_MS;
  return (1 - Math.cos(p * 2 * Math.PI)) / 2;
}

/* The CSS dot starts in phase with the clock: animation-delay = -(t mod 2400) ms. */
export const breathDelay = t => `-${Math.round(((t % BREATH_MS) + BREATH_MS) % BREATH_MS)}ms`;
