// Renders the four feature stills in headless Chrome: 1440x900 css at 2x = 2880x1800 PNG, plus a WebP.
//   node render.mjs            -> all four
//   node render.mjs 2          -> only scene 2 (any list: 1,3)
import { chromium } from 'playwright-core';
import ffmpegPath from 'ffmpeg-static';
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { startServer } from './serve.mjs';

const SCENES = [
  ['1-drop.html', 'feature_01_one-drop_2x'],
  ['2-build.html', 'feature_02_say-what-its-for_2x'],
  ['3-words.html', 'feature_03_their-exact-words_2x'],
  ['4-one-file.html', 'feature_04_one-file_2x'],
];
const only = (process.argv[2] || '').split(',').filter(Boolean).map(Number);
const port = Number(process.env.PORT) || 3505;
const server = await startServer(port);
const browser = await chromium.launch({ channel: 'chrome', args: ['--force-color-profile=srgb', '--hide-scrollbars', '--font-render-hinting=none'] });
try {
  for (const [i, [file, name]] of SCENES.entries()) {
    if (only.length && !only.includes(i + 1)) continue;
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: 'dark' });
    page.on('pageerror', e => { throw new Error(`${file}: ${e.message}`); });
    page.on('console', m => { if (m.type() === 'error') console.error(file, m.text()); });
    await page.goto(`http://127.0.0.1:${port}/features/${file}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.ready !== undefined);
    await page.evaluate(() => window.ready);
    const png = new URL(`${name}.png`, import.meta.url).pathname;
    await writeFile(png, await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' }));
    await page.close();
    await run(ffmpegPath, ['-y', '-loglevel', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '92', '-compression_level', '6', png.replace(/\.png$/, '.webp')]);
    console.log('wrote', name + '.png', '+ .webp');
  }
} finally {
  await browser.close();
  server.close();
}

function run(cmd, args) {
  return new Promise((res, rej) => { const p = spawn(cmd, args, { stdio: 'inherit' }); p.on('close', c => (c ? rej(new Error(cmd + ' exited ' + c)) : res())); });
}
