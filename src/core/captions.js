// In This Town captions: ONE word at a time, big white heavy sans with a thick black edge, at the BOTTOM of the frame
// (y 1530 = 80% down the 1920-tall frame), popping in on the word. Plus the small "subtitle strip" at the top of the
// frame: the whole sentence being said, white on a dark box (script.json "subs": false turns it off).
// "upper": true in script.json = CAPS words. The bottom position is the engine default since 2026-12-29 (it used to
// be y 1230, just below the middle, which sat on chests, chins and props) - every scaffolded episode inherits it.
// Original Tall Tale notes: ONE word at a time (short words ride along with the next: "a single", "the whole"), white heavy sans with
// a black outline and a soft drop shadow, bottom-centre of the frame. No colour highlight. Words keep their punctuation.
// A script line may set "caps": "He bet | his life | savings" to choose the chunks; otherwise they're made automatically.
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1530, size: 104, maxW: 940, upper: false, subs: true };
let subs = [];
let caps = [];
const SHORT = /^(a|an|the|to|of|in|on|at|by|and|but|or|so|is|it|he|she|we|i|his|her|my|no|up|for|was)$/i;

function autoChunks(ws) {
  const out = [];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], n = ws[i + 1], bare = w.replace(/[^A-Za-z']/g, '');
    if (n && SHORT.test(bare) && !/[,.!?;:]$/.test(w) && (w + n).length <= 11) { out.push([i, i + 1]); i++; } else out.push([i, i]);
  }
  return out;
}

export function buildCaptions(script) {
  caps = []; CAP.upper = !!script.upper; CAP.subs = script.subs !== false;
  buildSubs(script);
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const textWords = ln.text.split(/\s+/).filter(Boolean);
    const spoken = ws.length === textWords.length ? textWords : ws.map((w) => w.w);
    if (ln.caps) {
      const nm = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{M}\p{N}']+/gu, '');
      let from = 0;
      ln.caps.split('|').map((c) => c.trim()).filter(Boolean).forEach((c, j) => {
        const first = nm(c.split(/\s+/)[0]);
        let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && nm(w.w) === first);
        if (idx < 0) idx = Math.min(ws.length - 1, from + 1);
        from = idx; caps.push({ line: i, s: ws[idx].s - 0.03, text: c.replace(/\*/g, '') });
      });
    } else autoChunks(spoken).forEach(([a, b]) => caps.push({ line: i, s: ws[a].s - 0.03, text: spoken.slice(a, b + 1).join(' ') }));
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.6 && next.line !== c.line ? lineEnd + 0.25 : next.s) : T.dur; });
  return caps;
}
export const captionList = () => caps.map((c) => ({ ...c, words: [{ txt: c.text }] }));

/** draw one caption text at x, y (also used by the style sheet) */
export function captionText(text, x = 540, y = CAP.y, sc = 1) {
  const size = CAP.size;
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '0px';
  const fit = Math.min(1, CAP.maxW / ctx.measureText(text).width);
  ctx.translate(x, y); ctx.scale(sc * fit, sc * fit); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillText(text, 4, 10);
  ctx.lineWidth = 20; ctx.strokeStyle = '#000000'; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, 0, 0);
  ctx.restore();
}
export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s; captionText(CAP.upper ? c.text.toUpperCase() : c.text, 540, CAP.y, lt < 0.1 ? lerp(0.86, 1, eob(seg(lt, 0, 0.1))) : 1);
}

// ---------- the subtitle strip (top): the sentence being said ----------
function buildSubs(script) {
  // group lines into sentences (same rule as voice.py), each shown from its first word to its last
  subs = []; let cur = [];
  script.lines.forEach((ln, i) => {
    cur.push(i);
    if (/[.?!।]["')]*$/.test(ln.text.trim()) || ln.break || i === script.lines.length - 1) {
      const a = T.lines[cur[0]], b = T.lines[cur[cur.length - 1]];
      if (a && b) subs.push({ s: a.start - 0.05, e: b.end + 0.15, text: cur.map((k) => script.lines[k].text).join(' ') });
      cur = [];
    }
  });
}
function wrap(text, maxW) {
  const out = []; let line = '';
  text.split(/\s+/).forEach((w) => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
  if (line) out.push(line); return out;
}
export function drawSub(t) {
  if (!CAP.subs) return;
  const s = subs.find((x) => t >= x.s && t < x.e); if (!s) return;
  ctx.save(); ctx.font = '700 34px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const lines = wrap(s.text, 760), lh = 42, w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 32, h = lines.length * lh + 20;
  const x = 540 - w / 2, y = 150;
  ctx.fillStyle = 'rgba(10,10,14,0.62)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; lines.forEach((l, i) => ctx.fillText(l, x + 16, y + 12 + i * lh));
  ctx.restore();
}
