// Checks the v2 rule "one thing, one line": at each shot's midpoint the only visible text is what the script allows.
//   PORT=3506 node check-text.mjs          (use a spare port if render.mjs is running on 3505)
// Visible = a text node (or textarea value) whose element and every ancestor (and its iframe) is displayed,
// not hidden, with a combined opacity above 0.05, and whose box lies inside the 1440x810 frame after the iframe's transform.
import { chromium } from 'playwright-core';
import { startServer } from './serve.mjs';

const port = Number(process.env.PORT) || 3505;
const SHOTS = [
  { t: 3, allow: ['Ines Duarte', 'Drop in a life’s work.'] },
  { t: 9, allow: ['It learns how they think.'] },
  { t: 15.5, allow: ['They want my number first. Do I give it?', 'Not yet. Let them say the first number.', 'Talk to it.'] },
  { t: 22, allow: ['Not yet. Let them say the first number.', 'Where from', 'Whoever says the first number has drawn the map.', 'lisbon-workshop-2019.txt', 'See exactly where it came from.'] },
  { t: 27.5, allow: ['Drop in a life’s work. Talk to it.', 'Agent Creator · for Mac'] },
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
          const v = (ta.value || '').trim();
          if (v && baseAlpha * chain(ta) > 0.05 && inFrame(ta.getBoundingClientRect())) out.push(v);
        }
        if (!frameEl) for (const f of doc.querySelectorAll('iframe')) walk(f.contentDocument, f);
      };
      function chain(el) {
        let a = 1;
        for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
          const cs = e.ownerDocument.defaultView.getComputedStyle(e);
          if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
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
