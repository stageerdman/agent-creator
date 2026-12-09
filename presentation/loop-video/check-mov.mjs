// Checks the hand-off .mov and pulls stills out of it (decoded from the file itself, not re-rendered).
//   node check-mov.mjs 2.5,12.5,42     -> prints container/stream/frame count, writes out/check-mov/mov_<t>.png
//   MOV=agent-creator_loop_v3_50s.mov node check-mov.mjs ...   (another file in out/; default the v4 hand-off, _55s.mov)
import ffmpegPath from 'ffmpeg-static';
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const mov = new URL('./out/' + (process.env.MOV || 'agent-creator_loop_55s.mov'), import.meta.url).pathname;
const dir = new URL('./out/check-mov/', import.meta.url).pathname;
mkdirSync(dir, { recursive: true });

const probe = spawnSync(ffmpegPath, ['-hide_banner', '-i', mov, '-map', '0:v', '-f', 'null', '-'], { encoding: 'utf8' });
console.log(probe.stderr.split('\n').filter(l => /major_brand|Duration|Stream #|frame=/.test(l)).map(l => l.trim().split('\r').pop()).join('\n'));

for (const t of (process.argv[2] || '').split(',').filter(Boolean).map(Number)) {
  const png = `${dir}mov_${t.toFixed(2)}.png`;
  const r = spawnSync(ffmpegPath, ['-y', '-loglevel', 'error', '-ss', String(t), '-i', mov, '-frames:v', '1', png], { encoding: 'utf8' });
  console.log(r.status ? `failed ${t}: ${r.stderr}` : `wrote ${png}`);
}
