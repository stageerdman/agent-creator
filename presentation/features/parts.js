// The three parts as the app shows them: the menu's own icons (new-agent.html #menu) and the Skills star
// (creation-screen.js). A small helper builds a lit label at a spot.
export const ICONS = {
  Instructions: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="14" height="14" rx="3"/><path d="M6.5 8 9 10l-2.5 2M10.5 12.5h3"/></svg>',
  Knowledge: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5C5 3.5 7.5 3.5 10 5c2.5-1.5 5-1.5 7-.5v11c-2-1-4.5-1-7 .5-2.5-1.5-5-1.5-7-.5z"/><path d="M10 5v11"/></svg>',
  Skills: '<svg class="star" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0 9.5 6.5 16 8 9.5 9.5 8 16 6.5 9.5 0 8 6.5 6.5Z"/></svg>',
};
export const PARTS = ['Instructions', 'Knowledge', 'Skills'];

export function partLabel(name, x, y, host = document.body) {
  const d = document.createElement('div'); d.className = 'part';
  d.innerHTML = ICONS[name] + `<span>${name}</span>`;
  d.style.left = x + 'px'; d.style.top = y + 'px';
  host.append(d); return d;
}

// The firefly's glow, the same radial sprite the app draws (fireflies-dna.js spriteOf).
const sprites = new Map();
export function spriteOf(hex) {
  let s = sprites.get(hex); if (s) return s;
  const n = parseInt(hex.slice(1), 16), R = n >> 16, G = (n >> 8) & 255, B = n & 255, rgb = `${R},${G},${B}`;
  const core = `rgb(${R + (255 - R) * .7 | 0},${G + (255 - G) * .7 | 0},${B + (255 - B) * .7 | 0})`;
  s = document.createElement('canvas'); s.width = s.height = 128; const g = s.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, core); gr.addColorStop(.18, `rgba(${rgb},.9)`); gr.addColorStop(.42, `rgba(${rgb},.28)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); sprites.set(hex, s); return s;
}

// Ines Duarte's Fireflies DNA, drawn with the app's own rules (fireflies-dna.js: makeLook, fills, layoutOf,
// topicColor), one still frame with every dot lit. Her made-up folder: books, talks, client notes.
import { BOX, makeLook, fills, layoutOf, topicColor, PLACED } from '/fireflies-dna.js';
import { rng } from '/firefly-orbit.js';
const MB = 1048576;
export const INES_FILES = [
  ['books', 4.6], ['books', 3.2], ['books', 2.4], ['talks', 3.8], ['talks', 2.9], ['talks', 2.2], ['talks', 1.6],
  ['notes', .4], ['notes', .3], ['notes', .6], ['notes', .2], ['notes', .5], ['notes', .3], ['books', 1.8], ['talks', 1.1],
];
export function drawDna(canvas, css, { name = 'Ines Duarte', bright = .9 } = {}) {
  const dpr = devicePixelRatio, look = makeLook(name), topics = [], dots = [];
  let slot = 0;
  for (const [topic, mb] of INES_FILES) {
    if (!topics.includes(topic)) topics.push(topic);
    for (const fill of fills(mb * MB)) dots.push({ slot: slot < PLACED ? slot++ : null, fill, topic });
  }
  const L = layoutOf(dots, look), k = css / BOX, r = rng(31);
  canvas.width = canvas.height = Math.round(css * dpr); canvas.style.width = canvas.style.height = css + 'px';
  const g = canvas.getContext('2d'); g.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); g.globalCompositeOperation = 'lighter';
  const color = t => topicColor(topics.indexOf(t));
  for (const gl of L.glow) { g.globalAlpha = gl.a; g.drawImage(spriteOf(color(gl.topic)), 2, 2, BOX - 4, BOX - 4); }
  for (const [d, p] of L.pts) {
    const b = .55 + .45 * r(), s = 2 * p.r * (1 + .3 * b), x = BOX / 2 + p.ux * L.scale, y = BOX / 2 + p.uy * L.scale;
    g.globalAlpha = bright * (.4 + .6 * b); g.drawImage(spriteOf(color(d.topic)), x - s / 2, y - s / 2, s, s);
  }
  return canvas;
}

export function fullCanvas(id = 'sky') {
  const c = document.createElement('canvas'); c.className = 'full'; c.id = id;
  c.width = 1440 * devicePixelRatio; c.height = 900 * devicePixelRatio;
  document.body.prepend(c);
  const g = c.getContext('2d'); g.scale(devicePixelRatio, devicePixelRatio);
  return g;
}
