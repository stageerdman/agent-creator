// Eye probe for the Sketcher chat's glass: screenshots the open panel over /new in Chrome and WebKit,
// once as glass and once with the Mac shell's Reduce Transparency mark (solid), and reads the panel's styles.
// Usage: AGENT_CREATOR_HOME=<scratch> PORT=3506 node checks/mock-engine-server.mjs, then
//        node checks/glass-look.cjs http://localhost:3506 <out dir>
const pw = require('playwright-core');
const path = require('path');
const fs = require('fs');
const base = process.argv[2] || 'http://localhost:3506';
const out = path.resolve(process.argv[3] || '.tmp-test/glass-look');
fs.mkdirSync(out, { recursive: true });
let fails = 0;
const ok = (c, l, x = '') => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + l + (x ? '  ' + x : '')); };
const wait = ms => new Promise(r => setTimeout(r, ms));

async function run(kind, solid) {
  const tag = `${kind}-${solid ? 'solid' : 'glass'}`;
  const browser = await pw[kind].launch(kind === 'chromium' ? { channel: 'chrome' } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 820 } });
    // the same script the Mac shell injects (src-tauri/src/main.rs REDUCE_TRANSPARENCY_SCRIPT)
    if (solid) await page.addInitScript(() => new MutationObserver((_, o) => { const h = document.documentElement;
      if (h) { h.setAttribute('data-reduce-transparency', ''); o.disconnect(); } }).observe(document, { childList: true }));
    const { id } = await fetch(base + '/api/agents', { method: 'POST' }).then(r => r.json());
    await page.goto(`${base}/new?agent=${id}`);
    await page.waitForSelector('#handle.in', { timeout: 10000 });
    await page.click('#handle'); await wait(700);
    await page.fill('#sketcher-box', 'Make me a calm research helper.');
    await page.keyboard.press('Enter'); await wait(1500);
    const s = await page.evaluate(() => { const c = getComputedStyle(document.querySelector('#sketcher'));
      return { bg: c.backgroundColor, img: c.backgroundImage, filter: c.backdropFilter || c.webkitBackdropFilter, html: getComputedStyle(document.documentElement).backgroundColor }; });
    await page.screenshot({ path: path.join(out, `${tag}.png`) });
    if (solid) ok(s.filter === 'none' && s.img === 'none' && /rgb\(24, 33, 28\)/.test(s.bg), `${tag}: solid, no blur`, JSON.stringify(s));
    else ok(/blur\(24px\)/.test(s.filter) && /gradient/.test(s.img), `${tag}: blurred frost`, JSON.stringify(s));
  } finally { await browser.close(); }
}

(async () => {
  for (const kind of ['chromium', 'webkit']) for (const solid of [false, true]) await run(kind, solid);
  console.log(fails ? `${fails} FAILED` : 'ALL PASS', '→', out);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
