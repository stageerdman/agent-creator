// Opens index.html straight from disk (file://, network blocked) at desktop and phone widths,
// fails on any page error or broken image, and writes full-page screenshots to review/page-*.png.
//   node presentation/features/check-page.mjs
import { chromium } from 'playwright-core';

const PROTOTYPE = 'https://hr.erdman.xyz/portfolio/apps/agent-creator/prototype.html';
const url = new URL('./index.html', import.meta.url).href;
const sizes = [['desktop', 1440, 900], ['phone', 390, 844]];
const browser = await chromium.launch({ channel: 'chrome' });
let bad = 0;
try {
  for (const [name, width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.route(/^https?:/, (r) => { console.error('network request blocked:', r.request().url()); bad++; r.abort(); });
    page.on('pageerror', (e) => { console.error(name, 'page error:', e.message); bad++; });
    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(async () => { for (const i of document.images) { i.loading = 'eager'; await i.decode().catch(() => {}); } });
    const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.currentSrc || i.src));
    if (broken.length) { console.error(name, 'broken images:', broken); bad += broken.length; }
    const outside = await page.evaluate(() => [...document.images].filter((i) => !i.currentSrc.startsWith('data:')).map((i) => i.currentSrc));
    if (outside.length) { console.error(name, 'images not embedded:', outside); bad += outside.length; }
    const ctas = await page.evaluate(() => [...document.querySelectorAll('a.try')].map((a) => ({ text: a.textContent.trim(), href: a.href, target: a.target, rel: a.rel })));
    const good = ctas.filter((c) => c.text === 'Experience it' && c.href === PROTOTYPE && c.target === '_blank' && c.rel.includes('noopener'));
    if (ctas.length !== 2 || good.length !== 2) { console.error(name, 'Experience it buttons wrong:', ctas); bad++; }
    const used = await page.evaluate(() => [...document.images].map((i) => `${i.naturalWidth}x${i.naturalHeight}`));
    await page.screenshot({ path: new URL(`./review/page-${name}.png`, import.meta.url).pathname, fullPage: true });
    console.log(name, 'ok, images:', used.join(', '));
    await page.close();
  }
} finally {
  await browser.close();
}
process.exit(bad ? 1 : 0);
