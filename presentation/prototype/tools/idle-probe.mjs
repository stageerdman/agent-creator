// Debug probe: open one route of the prototype (or a data: URL) and sit on it, reporting if the page closes.
//   node presentation/prototype/tools/idle-probe.mjs '#/settings' 40 [persistent]
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(here, '..', 'package.json'))('playwright-core');
const route = process.argv[2] || '#/', secs = +(process.argv[3] || 30), mode = process.argv[4] || '';
const ctx = mode === 'persistent'
  ? await chromium.launchPersistentContext(join(here, '..', '.tmp-profile'), { channel: 'chrome' })
  : await (await chromium.launch({ channel: 'chrome' })).newContext();
const page = await ctx.newPage();
const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(1);
page.on('close', () => console.log('closed after', at()));
page.on('crash', () => console.log('crash after', at()));
ctx.on('page', p => console.log('new page', p.url(), at()));
page.on('console', m => console.log('console', m.type(), m.text()));
await page.goto(route.startsWith('data:') ? route : pathToFileURL(join(here, '..', 'agent-creator-prototype.html')).href + route);
await page.waitForTimeout(secs * 1000).catch(e => console.log(e.message.split('\n')[0]));
console.log('done', at(), 'pages open:', ctx.pages().length);
await ctx.close();
