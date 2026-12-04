// Clicks both "Experience it" buttons in index.html (file://) and confirms each opens the
// prototype in a new tab. No real network: web requests get a stub page, the URL is recorded.
//   node presentation/features/review/click-check.mjs
import { chromium } from 'playwright-core';

const url = new URL('../index.html', import.meta.url).href;
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await context.route(/^https?:/, (r) => r.fulfill({ contentType: 'text/html', body: '<title>stub</title>' }));
const page = await context.newPage();
await page.goto(url, { waitUntil: 'load' });
let bad = 0;
const buttons = page.locator('a.try');
for (let i = 0; i < await buttons.count(); i++) {
  const [popup] = await Promise.all([context.waitForEvent('page'), buttons.nth(i).click()]);
  const opened = popup.url();
  const same = page.url() === url;
  console.log(`button ${i + 1}: new tab ->`, opened, same ? '(page stayed)' : '(PAGE NAVIGATED)');
  if (!opened.includes('agent-creator/prototype.html') || !same) bad++;
  await popup.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
