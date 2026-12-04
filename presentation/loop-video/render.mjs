// Renders the loop scene frame by frame in headless Chrome and encodes it with ffmpeg.
//   node render.mjs --frames=0.5,12.2     -> out/check/frame_<t>.png only (quick look at moments)
//   node render.mjs                       -> out/agent-creator_loop_55s_1080p.mp4 (+ agent-creator_loop_55s.mov, .webm, poster)
//                                            and the same .mov at the older links, agent-creator_loop_50s.mov and _30s.mov
//                                            (v3 is kept as agent-creator_loop_v3_50s.mov, v2 as agent-creator_loop_v2_30s.mov)
// Options: --fps=60  --from=0 --to=55 (seconds, for a partial render)
// The page is 1440x810 css at deviceScaleFactor 4/3, so every frame is 1920x1080.
import { chromium } from 'playwright-core';
import ffmpegPath from 'ffmpeg-static';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { startServer } from './serve.mjs';

const arg = name => { const a = process.argv.find(x => x.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : null; };
const OUT = new URL('./out/', import.meta.url);
const FPS = Number(arg('fps') || 60), FROM = Number(arg('from') || 0), TO = Number(arg('to') || 55);
const port = Number(process.env.PORT) || 3505;

const server = await startServer(port);
// Software compositing: headless Chrome's GPU process crashed every few hundred frames on this scene.
const launch = () => chromium.launch({ channel: 'chrome', args: ['--force-color-profile=srgb', '--hide-scrollbars', '--font-render-hinting=none', '--disable-gpu'] });
let browser = await launch();
try {
  // A fresh tab per 300 frames, and a fresh tab after any failure: every frame is a pure function of t,
  // so a new tab picks up exactly where the old one stopped.
  let page = null, used = 0;
  const open = async () => {
    if (page) await page.close().catch(() => {});
    if (!browser.isConnected()) { console.error('browser gone: relaunching'); browser = await launch(); }
    page = await browser.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 4 / 3, colorScheme: 'dark', reducedMotion: 'no-preference' });
    page.on('pageerror', e => console.error('page error:', e.message));
    await page.goto(`http://127.0.0.1:${port}/loop/scene.html`, { waitUntil: 'load' });
    await page.evaluate(() => window.ready);
    used = 0;
  };
  await open();
  const shot = async t => {
    for (let k = 0; ; k++) {
      try {
        if (used >= 300) await open();
        used++;
        await page.evaluate(t => window.renderAt(t), t);
        return await page.screenshot({ type: 'png', animations: 'disabled', caret: 'hide' });
      } catch (e) { if (k >= 9) throw e; console.error(`retry frame t=${t.toFixed(3)}: ${e.message.split('\n')[0]}`); await open(); }
    }
  };

  const frames = arg('frames');
  if (frames) {
    const dir = new URL('./check/', OUT); await mkdir(dir, { recursive: true });
    const { writeFile } = await import('node:fs/promises');
    for (const t of frames.split(',').map(Number)) { await writeFile(new URL(`frame_${t.toFixed(2)}.png`, dir), await shot(t)); console.log('check frame', t); }
  } else {
    await mkdir(OUT, { recursive: true });
    const mp4 = new URL('agent-creator_loop_55s_1080p.mp4', OUT).pathname;
    const enc = spawn(ffmpegPath, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => enc.on('close', c => (c ? rej(new Error('ffmpeg exited ' + c)) : res())));
    const n0 = Math.round(FROM * FPS), n1 = Math.round(TO * FPS);
    const started = Date.now();
    for (let n = n0; n < n1; n++) {
      const png = await shot(n / FPS);
      if (!enc.stdin.write(png)) await new Promise(r => enc.stdin.once('drain', r));
      if (n % 60 === 0) console.log(`frame ${n}/${n1} · ${((Date.now() - started) / 1000).toFixed(0)} s`);
    }
    enc.stdin.end(); await done;
    console.log('wrote', mp4);
    // The hand-off file: the same H.264 stream in a QuickTime .mov (lossless remux, no re-encode)
    const mov = new URL('agent-creator_loop_55s.mov', OUT).pathname;
    await run(ffmpegPath, ['-y', '-loglevel', 'error', '-i', mp4, '-c', 'copy', '-movflags', '+faststart', '-f', 'mov', mov]);
    console.log('wrote', mov);
    // The old links keep working: the same bytes at the v1/v2 and v3 paths (git stores them once)
    const { copyFile } = await import('node:fs/promises');
    for (const name of ['agent-creator_loop_50s.mov', 'agent-creator_loop_30s.mov']) {
      const link = new URL(name, OUT).pathname;
      await copyFile(mov, link); console.log('wrote', link);
    }
    // A VP9 WebM next to it, and a poster still (the mark with the headline)
    const webm = mp4.replace(/\.mp4$/, '.webm'), poster = new URL('agent-creator_loop_poster_1080p.png', OUT).pathname;
    await run(ffmpegPath, ['-y', '-loglevel', 'error', '-i', mp4, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '32', '-row-mt', '1', '-pix_fmt', 'yuv420p', webm]);
    console.log('wrote', webm);
    const { writeFile } = await import('node:fs/promises');
    await writeFile(poster, await shot(52.5)); console.log('wrote', poster);
  }
} finally {
  await browser.close();
  server.close();
}

function run(cmd, args) {
  return new Promise((res, rej) => { const p = spawn(cmd, args, { stdio: 'inherit' }); p.on('close', c => (c ? rej(new Error(cmd + ' exited ' + c)) : res())); });
}
