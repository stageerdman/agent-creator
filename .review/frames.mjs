// Review helper: pull stills out of the loop MP4 (not committed).
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../presentation/loop-video/package.json', import.meta.url));
const ffmpeg = require('ffmpeg-static');
const src = process.argv[2];
const out = process.argv[3];
const times = process.argv.slice(4);
mkdirSync(out, { recursive: true });
for (const t of times) {
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-ss', t, '-i', src, '-frames:v', '1', `${out}/t${t}.png`]);
}
try {
  const r = execFileSync(ffmpeg, ['-i', src], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  console.log(r);
} catch (e) { console.log(String(e.stderr).split('\n').filter(l => /Duration|Stream/.test(l)).join('\n')); }
