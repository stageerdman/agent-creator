// Eye probe for real glass: the open Sketcher chat over a lit likeness (40 files used), in Chrome and WebKit.
// It screenshots the page with the chat closed, then open as glass, then open solid (the Mac's Reduce
// Transparency mark), and measures how much of the scene behind shows through the glass: the spread of
// light inside the panel's clear part (between and around the messages) must be well above the solid one's.
// Usage: AGENT_CREATOR_HOME=<scratch> PORT=3506 node checks/mock-engine-server.mjs, then
//        node checks/glass-scene.cjs http://localhost:3506 <the same scratch home> <out dir>
// Needs playwright-core (npm install --no-save playwright-core).
const pw = require('playwright-core');
const path = require('path');
const fs = require('fs');
const base = process.argv[2] || 'http://localhost:3506';
const home = path.resolve(process.argv[3] || '.tmp-test/home');
const out = path.resolve(process.argv[4] || '.tmp-test/glass-scene');
fs.mkdirSync(out, { recursive: true });
let fails = 0;
const ok = (c, l, x = '') => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + l + (x ? '  ' + x : '')); };
const wait = ms => new Promise(r => setTimeout(r, ms));

async function makeAgent() {
  const { createAgentStore, createAgents } = await import(path.join(__dirname, '..', 'src', 'creator', 'index.mjs'));
  const agents = createAgents({ store: createAgentStore({ home }), engine: {} });
  const b = await pw.chromium.launch({ channel: 'chrome' });
  try {
    const page = await b.newPage({ viewport: { width: 1200, height: 820 } });
    await page.goto(base + '/new'); await wait(700);
    await page.evaluate(() => {
      const dt = new DataTransfer();
      for (let k = 0; k < 40; k++) dt.items.add(new File(['x'.repeat(1 + (k % 50))], `n${k}.md`, { type: 'text/markdown' }));
      const at = { bubbles: true, cancelable: true, clientX: 300, clientY: 300, dataTransfer: dt };
      for (const t of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(t, at));
    });
    for (let i = 0; i < 80 && !(await page.evaluate(() => window.leftSide && window.leftSide.info().agent)); i++) await wait(100);
    const id = await page.evaluate(() => window.leftSide.info().agent);
    const a = await (await fetch(`${base}/api/agents/${id}`)).json();
    await agents.assign(id, 'knowledge', a.dna.map(f => ({ path: f.id, name: f.name, size: f.sizeBytes })));
    return id;
  } finally { await b.close(); }
}

// Luma spread (standard deviation) of the panel's clear part: x across the panel, y between its title and the
// first message is too thin, so it reads the band under the last message down to above the box.
const spread = (png, r) => {
  const { PNG } = (() => { try { return require('pngjs'); } catch { return {}; } })();
  if (!PNG) return null;
  const img = PNG.sync.read(png), v = [];
  for (let y = Math.round(r.top); y < r.bottom; y += 2) for (let x = Math.round(r.left); x < r.right; x += 2) {
    const i = (y * img.width + x) * 4; v.push(.2126 * img.data[i] + .7152 * img.data[i + 1] + .0722 * img.data[i + 2]);
  }
  const m = v.reduce((s, x) => s + x, 0) / v.length;
  return { mean: +m.toFixed(1), sd: +Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length).toFixed(2) };
};

async function run(kind, id) {
  const b = await pw[kind].launch(kind === 'chromium' ? { channel: 'chrome' } : {});
  const res = {};
  try {
    let rect;
    for (const mode of ['glass', 'closed', 'solid']) {
      const page = await b.newPage({ viewport: { width: 1200, height: 820 } });
      if (mode === 'solid') await page.addInitScript(() => new MutationObserver((_, o) => { const h = document.documentElement;
        if (h) { h.setAttribute('data-reduce-transparency', ''); o.disconnect(); } }).observe(document, { childList: true }));
      await page.goto(`${base}/new?agent=${id}`);
      await page.waitForSelector('#handle.in', { timeout: 10000 }); await wait(2500);
      if (mode !== 'closed') { await page.click('#handle'); await wait(700); }
      // the clear band: under the log's last line (or its top when empty) down to above the box
      // measured open (glass first); the closed shot reads the same place, so it is the scene with no pane over it
      const r = mode === 'closed' ? rect : await page.evaluate(() => {
        const p = document.querySelector('#sketcher').getBoundingClientRect(), f = document.querySelector('#sketcher-form').getBoundingClientRect();
        return { left: p.left + 24, right: p.right - 24, top: p.top + 70, bottom: f.top - 16 };
      });
      if (mode === 'glass') rect = r;
      const png = await page.screenshot({ path: path.join(out, `${kind}-${mode}.png`) });
      res[mode] = spread(png, r);
      await page.close();
    }
  } finally { await b.close(); }
  console.log(kind, JSON.stringify(res));
  if (res.glass && res.solid) {
    // the likeness is sparse 2px dots, so even bare it spreads only a few levels: glass must keep at least half
    // of the bare scene's spread (a 24px blur kept a fifth: the 'solid green' pane) and stay near its tone
    ok(res.glass.sd > res.solid.sd * 2 && res.glass.sd >= res.closed.sd * .5,
      `${kind}: the scene shows through the glass (light spread ${res.glass.sd} vs bare ${res.closed.sd}, solid ${res.solid.sd})`);
    ok(Math.abs(res.glass.mean - res.closed.mean) <= 12, `${kind}: the pane stays near the page's own tone`, `${res.glass.mean} vs ${res.closed.mean}`);
    ok(res.solid.sd < 1.5, `${kind}: solid stays one flat colour`, String(res.solid.sd));
  }
}

(async () => {
  const id = await makeAgent();
  for (const kind of ['chromium', 'webkit']) await run(kind, id);
  console.log(fails ? `${fails} FAILED` : 'ALL PASS', '→', out);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
