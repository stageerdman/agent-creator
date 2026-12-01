// Debug probe: open one route of the prototype and sit on it, reporting if the page closes.
//   node presentation/prototype/tools/idle-probe.mjs '#/settings' 40
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(here, '..', 'package.json'))('playwright-core');
const route = process.argv[2] || '#/', secs = +(process.argv[3] || 30);
const browser = await chromium.launch({ channel: 'chrome', args: (process.argv[4] || '').split(' ').filter(Boolean) });
const page = await browser.newPage();
const t0 = Date.now();
page.on('close', () => console.log('closed after', (Date.now() - t0) / 1000));
page.on('crash', () => console.log('crash after', (Date.now() - t0) / 1000));
page.on('console', m => console.log('console', m.type(), m.text()));
await page.goto(route.startsWith('data:') ? route : pathToFileURL(join(here, '..', 'agent-creator-prototype.html')).href + route);
await page.waitForTimeout(secs * 1000).catch(e => console.log(e.message.split('\n')[0]));
console.log('done');
await browser.close();
