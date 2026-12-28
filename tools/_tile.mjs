// QA helper: tile the given JPEG frames into one contact sheet.
//   node tools/_tile.mjs <out.jpg> <cols> <file1> <file2> ...
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const [out, colsS, ...files] = process.argv.slice(2); const cols = +colsS || 4;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tile-'));
files.forEach((f, i) => fs.copyFileSync(f, path.join(tmp, `f${String(i).padStart(3, '0')}.jpg`)));
const rows = Math.ceil(files.length / cols);
const w = Math.round(1080 / cols), h = Math.round(w * 16 / 9);
const ff = process.env.FFMPEG || 'D:/animated-videos/ffmpeg/bin/ffmpeg.exe';
const r = spawnSync(ff, ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, 'f%03d.jpg'), '-vf', `scale=${w}:${h},tile=${cols}x${rows}:padding=4:color=black`, '-frames:v', '1', '-q:v', '3', out], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
console.log(r.status === 0 ? out : 'tile failed');
