// Checks the rule "one thing, one line" (v3 script): at each shot's midpoint the only visible text is what the script allows.
//   PORT=3506 node check-text.mjs          (use a spare port if render.mjs is running on 3505)
// Visible = a text node (or textarea value) whose element and every ancestor (and its iframe) is displayed,
// not hidden, with a combined opacity above 0.05, and whose box lies inside the 1440x810 frame after the iframe's transform.
// The words come from content.mjs, the same module the scene shows them from.
import { chromium } from 'playwright-core';
import { startServer } from './serve.mjs';
import { NAME, CAPTIONS, HEADLINE, TAG, PLAYER_TIME, BADGE, HOMES, EXCHANGES, FILES, BOOKS, PEOPLE, CREDIT,
  ASK, GROUP, members, SYSTEM, TAPBACKS } from './content.mjs';

const port = Number(process.env.PORT) || 3505;
const cap = n => CAPTIONS[n][0], [E1, E2, E3] = EXCHANGES, WHERE = 'Where from';
const [P1, P2, P3] = PEOPLE, names = PEOPLE.map(p => p.name), lines = PEOPLE.map(p => p.line);
// v5 opening (loop-video-script-v5.md), then the v4 midpoints (loop-video-script-v4.md, "Done means")
const SHOTS = [
  { t: 1.0, allow: [P1.name, P1.line] },                                              // close on Obama's bubble
  { t: 2.5, allow: [GROUP, members(3), ASK, P1.name, P1.line, P2.name] },             // the thread, Robbins typing
  { t: 4.2, allow: [GROUP, members(3), ASK, ...names, ...lines, ...TAPBACKS] },       // all three answered
  { t: 5.8, allow: [GROUP, members(3), members(4), ASK, ...names, ...lines, ...TAPBACKS, SYSTEM, NAME, cap(0)] },
  { t: 6.9, allow: [] },                                                              // inside Ines's photo
  { t: 9.0, allow: [cap(1), PLAYER_TIME] },                                           // her talk (14:20 shows from the pause at 9.8)
  { t: 13.0, allow: [cap(2), NAME, ...FILES.map(f => f.name), ...BOOKS.map(b => b.title)] },  // her folder: title, file names, covers
  { t: 17.5, allow: [cap(3), BADGE] },                                                // the drag: only the badge
  { t: 22.0, allow: [cap(4), ...HOMES] },                                             // the homes and their dim labels
  { t: 26.5, allow: [cap(5)] },                                                       // the mark forming
  { t: 32.5, allow: [cap(6), E1.q, E1.a, WHERE] },
  { t: 39.0, allow: [cap(7), E1.q, E1.a, E2.q, E2.a, WHERE] },
  { t: 47.0, allow: [cap(8), E3.q, E3.a, WHERE, E3.passage, E3.cite] },               // after the passage opens
  { t: 52.5, allow: [HEADLINE, TAG, ...CREDIT] },                                     // the end card and the credit line
  { t: 54.9, allow: [] },                                                             // the seam: dark, nothing
  { t: 0, allow: [] },                                                                // frame 0: under the seam's full dark (#dark at 1)
];
const BANNED = /\b(born|alive|soul|private|offline)\b/i;

const server = await startServer(port);
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] });
let failed = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 4 / 3, colorScheme: 'dark' });
  page.on('pageerror', e => { console.error('page error:', e.message); failed++; });
  await page.goto(`http://127.0.0.1:${port}/loop/scene.html`, { waitUntil: 'load' });
  await page.evaluate(() => window.ready);
  for (const { t, allow } of SHOTS) {
    await page.evaluate(t => window.renderAt(t), t);
    const seen = await page.evaluate(() => {
      const out = [];
      const W = 1440, H = 810;
      const walk = (doc, frameEl) => {
        // map a rect in this doc to the stage: offset/scale from the iframe's bounding box
        let ox = 0, oy = 0, sx = 1, sy = 1, baseAlpha = 1;
        if (frameEl) {
          const r = frameEl.getBoundingClientRect();
          ox = r.left; oy = r.top; sx = r.width / frameEl.offsetWidth; sy = r.height / frameEl.offsetHeight;
          baseAlpha = chain(frameEl);
          if (baseAlpha <= 0.05) return;
        }
        const inFrame = rect => {
          const L = ox + rect.left * sx, T = oy + rect.top * sy, R = ox + rect.right * sx, B = oy + rect.bottom * sy;
          return rect.width > 0 && rect.height > 0 && R > 0 && B > 0 && L < W && T < H;
        };
        const tw = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
        for (let n; (n = tw.nextNode());) {
          const s = n.textContent.replace(/\s+/g, ' ').trim();
          if (!s || !n.parentElement) continue;
          if (['SCRIPT', 'STYLE', 'TEMPLATE'].includes(n.parentElement.tagName)) continue;
          if (baseAlpha * chain(n.parentElement) <= 0.05) continue;
          const range = doc.createRange(); range.selectNodeContents(n);
          if (![...range.getClientRects()].some(inFrame)) continue;
          out.push(s);
        }
        for (const ta of doc.querySelectorAll('textarea, input')) {
          const v = (ta.value || ta.placeholder || '').trim();   // an empty box shows its placeholder (v4's 'Talk to …' lines)
          if (v && baseAlpha * chain(ta) > 0.05 && inFrame(ta.getBoundingClientRect())) out.push(v);
        }
        if (!frameEl) for (const f of doc.querySelectorAll('iframe')) walk(f.contentDocument, f);
      };
      function chain(el) {
        let a = 1;
        for (let e = el, prev = null; e && e.nodeType === 1; prev = e, e = e.parentElement) {
          const cs = e.ownerDocument.defaultView.getComputedStyle(e);
          if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
          // a closed <details> draws only its summary (its content keeps its computed display, so test it here)
          if (e.tagName === 'DETAILS' && !e.open && prev && prev.tagName !== 'SUMMARY') return 0;
          a *= Number(cs.opacity);
        }
        return a;
      }
      walk(document, null);
      return out;
    });
    const joined = seen.join(' ');
    const extra = seen.filter(s => !allow.some(a => a.includes(s) || s.includes(a)));
    const banned = seen.filter(s => BANNED.test(s));
    const ok = !extra.length && !banned.length;
    if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} t=${t}: ${JSON.stringify(seen)}`);
    if (extra.length) console.log('     not allowed:', JSON.stringify(extra));
    if (banned.length) console.log('     banned word:', JSON.stringify(banned));
    void joined;
  }
} finally {
  await browser.close();
  server.close();
}
console.log(failed ? `${failed} problem(s)` : 'all shots clean');
process.exitCode = failed ? 1 : 0;
