// RULE 13 TOWN â€” THE RULE FILES â€” CASE 04 â€” "In This Town, The Canteen Bills Your House"
// Original shot list (original story: Bea, 11, Year Seven; Ollie, 7, her little brother; Mum a night nurse;
// Clara; Marcus Odey; Mrs. Okafor, the dinner lady). A shot: { id, at, note, draw(lt, d, t, blit) }.
// Every shot moves the camera. Times come from the voice: cut(i) = just before line i, Wd('word', i) = when it is said.
// Palette: canteen mint + steel + chalkboard green, house brick + warm hall, night navy for the hospital.
import * as THREE from 'three';
import { clamp, lerp, seg, eo, eio, eob, ctx, W, H } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { CAM, makeCameraKit, eyeLead } from './core/camera.js';
import * as TW from './core/town.js';
import * as WD from './core/world.js';
import { Blocky, POSE, SKIN, crowd, randomLook, naturalBlink, setIdleEnv } from './core/blocky.js';
import { mat, canvasTex } from './core/world.js';
import * as P from './props13.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const D2R = Math.PI / 180;
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
// natural per-actor blink: own period 2.6-4.6 s, own phase, occasional double-blink. 'off' only seeds the phase.
const seedOf = (k) => { const x = String(k); let h = 0; for (let i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) % 9973; return 1 + (h % 89); };
const blink = (t, off = 0) => naturalBlink(t, seedOf('b' + off));
const bio = (t, who = 0.33) => naturalBlink(t, typeof who === 'string' ? seedOf(who) : seedOf('s' + who));
const p01 = (t, at, d) => clamp((t - at) / d);
const box = (w, h, d, col, x = 0, y = 0, z = 0, parent = null, r = 0.03) => P.blk(w, h, d, col, x, y, z, parent, r);

// the six canteen tables: [x, z, table number]; A1 = table 1, A2 = table 9 (where Ollie sat)
const CTABLES = [[-2.3, -3.4, '1'], [2.3, -3.4, '9'], [-2.3, -0.9, '2'], [2.3, -0.9, '3'], [-2.3, 1.4, '4'], [2.3, 1.4, '5']];

// ---- 2D helpers (drawn on the 2D canvas after blit, under the captions) --------------------------------------
function puffs2D(t, { x = 0.5, y = 0.45, n = 10, a = 1, spread = 0.1, rise = 0.22, col = '240,244,250', seed = 1, seedB = 0 } = {}) {
  if (a <= 0.01) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const ph = ((t * (0.75 + 0.35 * P.rnd(i * 3.1 + seed)) + P.rnd(i * 5.7 + seed) + seedB) % 1);
    const px = (x + (P.rnd(i * 2.3 + seed) - 0.5) * spread * (0.4 + ph) + ph * 0.045) * W + Math.sin(t * 6 + i) * 6;
    const py = (y - ph * rise) * H + Math.cos(t * 5 + i * 1.3) * 5;
    const r = (5 + 30 * ph) * (0.75 + 0.5 * P.rnd(i * 9.1 + seed)) * (W / 1080);
    const al = a * (1 - ph) * 0.9;
    const g = ctx.createRadialGradient(px, py, r * 0.1, px, py, r);
    g.addColorStop(0, `rgba(${col},${al.toFixed(3)})`); g.addColorStop(0.7, `rgba(${col},${(al * 0.5).toFixed(3)})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function sparkles2D(t, { x = 0.5, y = 0.4, n = 14, spread = 0.12, a = 1, seed = 1, col = '255,236,170', dy = 0.14 } = {}) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const bx = (x + (P.rnd(i * 2.7 + seed) - 0.5) * spread * 2) * W, by = (y + (P.rnd(i * 4.3 + seed) - 0.5) * dy * 2) * H;
    const ph = (t * (0.7 + 0.6 * P.rnd(i * 1.9 + seed)) + P.rnd(i * 6.1 + seed)) % 1;
    const s = (1 - Math.abs(ph * 2 - 1)) * (10 + 16 * P.rnd(i * 3.3 + seed)) * (W / 1080);
    ctx.strokeStyle = `rgba(${col},${(a * Math.sin(Math.PI * ph)).toFixed(3)})`; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(bx - s, by); ctx.lineTo(bx + s, by); ctx.moveTo(bx, by - s * 1.5); ctx.lineTo(bx, by + s * 1.5); ctx.stroke();
  }
  ctx.restore();
}
function rain2D(t, { x0 = 0.04, y0 = 0.06, x1 = 0.96, y1 = 0.56, n = 80, a = 0.6 } = {}) {
  if (a <= 0.01) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x0 * W, y0 * H, (x1 - x0) * W, (y1 - y0) * H); ctx.clip();
  ctx.strokeStyle = `rgba(214,232,248,${a})`; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const r1 = P.rnd(i * 3.1 + 5), r2 = P.rnd(i * 7.3 + 2), sp = 1.5 + 1.2 * P.rnd(i * 1.3 + 9);
    const ph = (t * sp + r2) % 1, len = 0.04 + 0.07 * P.rnd(i * 5.9 + 4);
    const px = (x0 + r1 * (x1 - x0) + ph * 0.03) * W, py = (y0 + ph * (y1 - y0)) * H;
    ctx.lineWidth = 1.6 + 2.2 * P.rnd(i * 2.7 + 6);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - len * H * 0.28, py + len * H * 1.0); ctx.stroke();
  }
  ctx.restore();
}
function cold2D(a = 0.6) {
  if (a <= 0.01) return;
  ctx.save();
  const g = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.18, W / 2, H * 0.46, W * 0.86);
  g.addColorStop(0, 'rgba(150,200,255,0)'); g.addColorStop(0.6, `rgba(120,170,230,${(a * 0.34).toFixed(3)})`); g.addColorStop(1, `rgba(60,100,170,${(a * 0.7).toFixed(3)})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function vignette2D(a = 0.3, col = '0,0,0') {
  const g = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.28, W / 2, H * 0.46, W * 0.82);
  g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function softSun(a = 0.4, x = 0.82, y = 0.1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const sg = ctx.createRadialGradient(W * x, H * y, 10, W * x, H * y, W * 0.55);
  sg.addColorStop(0, `rgba(255,230,170,${a})`); sg.addColorStop(0.4, `rgba(255,190,100,${(a * 0.3).toFixed(3)})`); sg.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function glowRing2D() { /* disabled: the Rule Files look has no glow rings */ }
function dayTicker(t, start, active) {
  // a small MON..FRI strip at the top (in-world information, kept clear of the bottom caption band)
  if (t < start) return;
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'], a = clamp((t - start) / 0.25);
  const step = Math.min(4, Math.floor(clamp((t - start - 0.2) / 1.15) * 5));
  ctx.save(); ctx.globalAlpha = a;
  const pw = 880, ph = 96, px = (W - pw) / 2, py = H * 0.085;
  ctx.fillStyle = 'rgba(14,20,28,0.86)'; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 48); ctx.fill();
  ctx.strokeStyle = 'rgba(255,197,92,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 48); ctx.stroke();
  ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  days.forEach((d, i) => {
    const cx = px + 88 + i * 176;
    const on = i === step;
    if (on) { ctx.fillStyle = i === active ? '#FFC25C' : '#F3EAD8'; ctx.beginPath(); ctx.roundRect(cx - 72, py + 14, 144, ph - 28, 34); ctx.fill(); }
    ctx.fillStyle = on ? '#1A1410' : 'rgba(243,234,216,0.5)'; ctx.fillText(d, cx, py + ph / 2 + 2);
  });
  ctx.restore();
}
function stars2D(t, a = 0) {
  if (a <= 0.01) return;
  ctx.save();
  for (let i = 0; i < 46; i++) {
    const x = P.rnd(i * 2.7 + 5) * W, y = P.rnd(i * 4.3 + 1) * H * 0.55;
    const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
    ctx.fillStyle = `rgba(255,248,214,${(a * (0.4 + 0.6 * tw)).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(x, y, 2 + 2.4 * P.rnd(i * 3.1), 0, 7); ctx.fill();
  }
  ctx.restore();
}

// ---- shared textures & props -------------------------------------------------------------------------------
function brickTex(key, col, rep = [4, 4]) {
  return canvasTex('c4b' + key + col, 256, 256, (g, Wc, Hc) => {
    g.fillStyle = col; g.fillRect(0, 0, Wc, Hc);
    const bh = 32, bw = 64;
    for (let r = 0; r < 8; r++) {
      const y = r * bh, off = r % 2 ? bw / 2 : 0;
      g.fillStyle = `rgba(255,255,255,${(P.rnd(r * 3 + 1) * 0.07).toFixed(3)})`; g.fillRect(0, y, Wc, bh);
      g.strokeStyle = P.shade(col, 0.74); g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, y); g.lineTo(Wc, y); g.stroke();
      for (let x = -off; x < Wc; x += bw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + bh); g.stroke(); }
    }
  }, rep);
}
function bm2(key, col, rep) { return mat({ map: brickTex(key, col, rep), roughness: 0.9 }); }

function makeChalk(key, text, { w = 1.2, h = 0.25, fs = 84, col = '#F2EBDC', align = 'center' } = {}) {
  const Wp = 640, Hp = Math.max(60, Math.round(Wp * h / w));
  const tex = P.paperTex('ch' + key, { w: Wp, h: Hp, draw: (g, Wc, Hc) => {
    let f = Math.max(12, Math.round(fs * Hp / 112)); g.font = `900 ${f}px Inter`;
    while (g.measureText(text).width > Wc * 0.92 && f > 12) { f -= 2; g.font = `900 ${f}px Inter`; }
    g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col;
    const x = align === 'center' ? Wc / 2 : align === 'left' ? 10 : Wc - 10;
    g.fillText(text, x, Hc / 2 + 3);
  } });
  const m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.92, depthWrite: false });
  m.emissive = new THREE.Color('#FFFFFF'); m.emissiveMap = tex; m.emissiveIntensity = 0.34;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.castShadow = false; return mesh;
}
function makeWhiteSq(key, size = 0.4, tone = '#F1ECDD') {
  const tex = P.paperTex('ws' + key, { w: 160, h: 160, draw: (g, Wc, Hc) => {
    g.fillStyle = tone; g.fillRect(0, 0, Wc, Hc);
    for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(110,100,84,${(0.03 + P.rnd(i + key.length) * 0.05).toFixed(3)})`; g.beginPath(); g.arc(P.rnd(i * 2.1 + 1) * Wc, P.rnd(i * 3.7 + 2) * Hc, 5 + P.rnd(i) * 14, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(80,74,62,0.24)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, Wc - 3, Hc - 3);
  } });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
  m.emissive = new THREE.Color('#FFFFFF'); m.emissiveMap = tex; m.emissiveIntensity = 0.2;
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), m);
}
function makeOldSq(size = 0.78) {
  const tex = P.paperTex('oldSq4', { w: 640, h: 640, draw: (g, Wc, Hc) => {
    g.fillStyle = '#EFE6CE'; g.fillRect(0, 0, Wc, Hc);
    const gr = g.createRadialGradient(Wc * 0.5, Hc * 0.5, Hc * 0.2, Wc * 0.5, Hc * 0.5, Hc * 0.74); gr.addColorStop(0, 'rgba(240,232,210,0)'); gr.addColorStop(1, 'rgba(140,110,50,0.5)');
    g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(110,86,40,${(0.03 + P.rnd(i) * 0.06).toFixed(3)})`; g.beginPath(); g.arc(P.rnd(i * 2.3 + 1) * Wc, P.rnd(i * 4.1 + 3) * Hc, 6 + P.rnd(i) * 22, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(112,88,44,0.6)'; g.lineWidth = 7; g.strokeRect(6, 6, Wc - 12, Hc - 12);
    g.fillStyle = 'rgba(62,58,52,0.86)'; g.textAlign = 'right'; g.textBaseline = 'alphabetic';
    g.save(); g.translate(Wc * 0.955, Hc * 0.93); g.rotate(-0.05); g.font = 'italic 700 96px Caladea, Georgia, serif'; g.fillText('Rule 13', 0, 0); g.restore();
  } });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 });
  m.emissive = new THREE.Color('#FFFFFF'); m.emissiveMap = tex; m.emissiveIntensity = 0.24;
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), m);
}

/** the chalkboard behind the till: left column = canteen debts, right column = OLLIE's five rows + the old square */
function makeDebtWall(prefix) {
  const g = new THREE.Group();
  const boardTex = P.paperTex(prefix + 'slate', { w: 1536, h: 864, draw: (gc, Wc, Hc) => {
    gc.fillStyle = '#233A33'; gc.fillRect(0, 0, Wc, Hc);
    for (let i = 0; i < 80; i++) { gc.fillStyle = `rgba(255,255,255,${(0.01 + P.rnd(i + prefix.length) * 0.03).toFixed(3)})`; gc.fillRect(P.rnd(i * 2.2) * Wc, P.rnd(i * 5.1) * Hc, 80 + P.rnd(i) * 240, 3 + P.rnd(i * 3) * 7); }
    gc.strokeStyle = 'rgba(240,235,220,0.09)'; gc.lineWidth = 3;
    for (let r = 0; r < 8; r++) { const y = Hc * (0.21 + r * 0.1); gc.beginPath(); gc.moveTo(Wc * 0.035, y); gc.lineTo(Wc * 0.965, y); gc.stroke(); }
    gc.strokeStyle = 'rgba(240,235,220,0.13)'; gc.beginPath(); gc.moveTo(Wc * 0.5, Hc * 0.05); gc.lineTo(Wc * 0.5, Hc * 0.97); gc.stroke();
  } });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.6), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.95 }));
  board.position.set(0, 2.2, 0); g.add(board);
  const fr = mat({ color: '#6B4526', roughness: 0.7 });
  box(6.72, 0.14, 0.14, fr, 0, 4.07, 0.06, g, 0.03); box(6.72, 0.14, 0.14, fr, 0, 0.33, 0.06, g, 0.03);
  box(0.14, 3.88, 0.14, fr, -3.3, 2.2, 0.06, g, 0.03); box(0.14, 3.88, 0.14, fr, 3.3, 2.2, 0.06, g, 0.03);
  let n = 0;
  const ch = (text, x, y, w = 1.5, h = 0.25, fs = 84, col = '#F2EBDC', align = 'center') => { const m = makeChalk(prefix + (n++), text, { w, h, fs, col, align }); m.position.set(x, y, 0.014 + n * 0.0002); g.add(m); return m; };
  // left column: canteen debts (rowChalk keeps the name + debt planes so a row can be wiped in S04)
  ch('CANTEEN DEBTS', -1.62, 3.7, 2.7, 0.36, 92, '#F6E9A8');
  const rows = [['MARCUS ODEY', '30 DAYS'], ['DANNY P.', '2 PUDDINGS'], ['CLARA', '4 CHIPS'], ['J. ABARA', '1 SOUP'], ['S. OKORO', '3 CHIPS'], ['T. BELL', '1 PIE'], ['K. ADEY', '2 LUNCHES'], ['B. LLOYD', '1 MILK']];
  const rowChalk = [], rowWhite = [];
  rows.forEach((r, i) => {
    const y = 3.2 - i * 0.36;
    const a = ch(r[0], -2.35, y, 1.55, 0.25, 84);
    const b = ch(r[1], -1.12, y, 1.0, 0.25, 84);
    rowChalk.push([a, b]);
    let ws = null;
    if (i === 1 || i === 3 || i === 4 || i === 5 || i === 6) { ws = makeWhiteSq(prefix + 'lws' + i, 0.3); ws.position.set(-0.33, y, 0.012); g.add(ws); }
    rowWhite.push(ws);
  });
  // right column: OLLIE's week
  ch('OLLIE', 1.12, 3.52, 1.8, 0.44, 128, '#F6E9A8');
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const rowsChalk = [], rowsWhite = [];
  days.forEach((d, i) => {
    const y = 3.02 - i * 0.4;
    const a = ch(d, 0.55, y, 0.52, 0.25, 78);
    const b = ch('1 LUNCH', 1.42, y, 1.05, 0.25, 84);
    rowsChalk.push(a, b);
    const ws = makeWhiteSq(prefix + 'ows' + i, 0.38); ws.position.set(1.42, y, 0.013); g.add(ws); rowsWhite.push(ws);
  });
  const old = makeOldSq(0.78); old.position.set(1.25, 0.8, 0.015); g.add(old);
  return { group: g, rowChalk, rowWhite, rowsChalk, rowsWhite, old };
}
function setOllieWhite(wall, n) { // n = how many OLLIE rows are white now (0..5); the day labels always stay visible
  wall.rowsChalk.forEach((m, i) => { const row = Math.floor(i / 2), isDay = i % 2 === 0; m.visible = isDay || row >= n; });
  wall.rowsWhite.forEach((m, i) => { m.visible = i < n; });
}

// ---- trays and plates --------------------------------------------------------------------------------------
function makeTray(col = '#7A8A94') {
  const g = new THREE.Group(), dk = P.shade(col, 0.8);
  box(0.58, 0.035, 0.42, col, 0, 0.018, 0, g, 0.02);
  box(0.58, 0.05, 0.03, dk, 0, 0.05, -0.195, g, 0.015); box(0.58, 0.05, 0.03, dk, 0, 0.05, 0.195, g, 0.015);
  box(0.03, 0.05, 0.42, dk, -0.275, 0.05, 0, g, 0.015); box(0.03, 0.05, 0.42, dk, 0.275, 0.05, 0, g, 0.015);
  return g;
}
function ball(r, col, x, y, z, g) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat({ color: col, roughness: 0.6 })); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; }
function makePlateFood(food = 'none') {
  const g = new THREE.Group();
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.026, 22), mat({ color: '#F4F1E8', roughness: 0.4 })); pl.position.y = 0.013; pl.castShadow = true; pl.receiveShadow = true; g.add(pl);
  if (food === 'fish') { // fish pie + a scatter of peas along the front of the plate
    box(0.15, 0.055, 0.11, '#D9B57A', 0, 0.055, -0.01, g, 0.03);
    box(0.16, 0.03, 0.12, '#C98F4A', 0, 0.095, -0.01, g, 0.02);
    box(0.09, 0.012, 0.06, '#E8CFA0', 0.0, 0.115, -0.01, g, 0.008);
    for (let i = 0; i < 10; i++) ball(0.026, i % 4 === 3 ? '#F2C230' : '#4E9A3E', -0.115 + P.rnd(i * 2.1 + 1) * 0.23, 0.045, 0.055 + P.rnd(i * 3.9 + 2) * 0.075, g);
  } else if (food === 'chips') {
    for (let i = 0; i < 4; i++) { const c = box(0.03, 0.03, 0.19, '#F2C94A', -0.068 + i * 0.046, 0.05, 0.0, g, 0.012); c.rotation.y = (i - 1.5) * 0.22 + 0.12; c.rotation.x = 0.05; }
  } else if (food === 'mush') {
    for (let i = 0; i < 20; i++) ball(0.03, i % 3 ? '#4E9A3E' : '#F2C230', -0.09 + P.rnd(i * 1.7 + 2) * 0.18, 0.045 + P.rnd(i * 2.3 + 3) * 0.035, -0.08 + P.rnd(i * 4.1 + 4) * 0.15, g);
    const cr = box(0.17, 0.04, 0.09, '#D9A05A', 0.0, 0.042, 0.0, g, 0.02); cr.rotation.y = 0.35;
    // a mountain of sweetcorn at the back of the plate
    for (let i = 0; i < 26; i++) { const a = P.rnd(i * 2.9 + 1) * Math.PI * 2, rr = P.rnd(i * 5.3 + 2) * 0.085; ball(0.028, '#F4C63C', -0.04 + Math.cos(a) * rr, 0.06 + (1 - rr / 0.1) * 0.075, -0.045 + Math.sin(a) * rr * 0.7, g); }
  } else if (food === 'sausage') {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.14, 10), mat({ color: '#B5603A', roughness: 0.6 })); s.rotation.z = Math.PI / 2; s.position.y = 0.05; s.castShadow = true; g.add(s);
    box(0.08, 0.045, 0.07, '#D9C79A', -0.1, 0.04, 0.05, g, 0.02);
    for (let i = 0; i < 5; i++) ball(0.026, '#4E9A3E', 0.09 + P.rnd(i * 1.9) * 0.05, 0.042, -0.06 + P.rnd(i * 3.1) * 0.11, g);
  } else if (food === 'clean') {
    // an empty plate with a shine
  }
  return g;
}
function trayWith(food, col = '#7A8A94') { const tr = makeTray(col); const pl = makePlateFood(food); pl.position.set(0.02, 0.03, 0.02); tr.add(pl); return tr; }
function makeFork(col = '#C9D2D8') {
  const g = new THREE.Group(); box(0.03, 0.2, 0.025, col, 0, 0, 0, g, 0.012); box(0.075, 0.07, 0.025, col, 0, 0.12, 0, g, 0.012);
  for (let i = 0; i < 3; i++) box(0.018, 0.06, 0.02, col, -0.028 + i * 0.028, 0.17, 0, g, 0.008);
  return g;
}
function makeChalkStub() { const g = new THREE.Group(); box(0.055, 0.14, 0.055, '#F2EFE0', 0, 0.02, 0, g, 0.025); box(0.055, 0.05, 0.055, '#D6D0BE', 0, 0.1, 0, g, 0.02); return g; }

// ---- the canteen (day and evening share one builder) ---------------------------------------------------------
function mkCanteen(E2, { key = 'cant', mode = 'day' } = {}) {
  const day = mode === 'day';
  const H = P.makeHall(E2, { wall: '#EAE3CF', key: key + 'w', wallKind: 'tile', floor: '#9C764C', ceil: '#F3ECDD', trim: '#2F6B4F', w: 8, depth: 9, h: 3.3,
    lampCol: day ? '#FFF4E0' : '#FFE0A8', lampI: day ? 34 : 20, hemiSky: '#EAF2FF', hemiGround: '#6A5A44', hemiI: day ? 0.8 : 0.4,
    dirCol: day ? '#FFF6E6' : '#FFD9A8', dirI: day ? 1.55 : 0.6, dirPos: [2.5, 4.2, 2.0], dirTgt: [0, 1.1, -5], bg: day ? '#0D141A' : '#06090F', amb: 0.28, lampX: 0, lampZ: -3.4 });
  const sc = H.scene, BACK = H.BACK;
  // the debt wall behind the till
  const wall = makeDebtWall(key + 'dw');
  wall.group.scale.setScalar(0.62); wall.group.position.set(0, 0.34, BACK + 0.12); sc.add(wall.group);
  setOllieWhite(wall, 0);
  // clock on the back wall, left of the board
  const clock = P.makeWallClock(); clock.position.set(-3.3, 2.72, BACK + 0.08); clock.scale.setScalar(0.68); sc.add(clock); clock.userData.set(day ? 12 : 16, day ? 15 : 5);
  // kitchen hatch and menu board on the right of the board
  box(1.1, 1.25, 0.08, '#3A2A1E', 3.18, 1.95, BACK + 0.05, sc, 0.03);
  const kh = P.textPanel(key + 'kitchen', ['KITCHEN'], { w: 1.0, h: 0.9, bg: '#FFD998', fg: '#6A4520', font: '900 92px Inter', emissive: 0.35 }); kh.position.set(3.18, 1.95, BACK + 0.1); sc.add(kh);
  const menu = P.textPanel(key + 'menu', ['CHIPS Â· SOUP Â· PIE', 'JACKETS Â· PEAS'], { w: 2.0, h: 0.36, bg: '#22315A', fg: '#F2D37A', font: '900 70px Inter' }); menu.position.set(3.05, 2.95, BACK + 0.07); menu.scale.setScalar(0.8); sc.add(menu);
  // windows on the side walls
  const winSky = P.paperTex(key + 'winSky', { w: 256, h: 128, draw: (g, Wc, Hc) => {
    const gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, day ? '#7FB6E8' : '#243A6A'); gr.addColorStop(1, day ? '#DCEBF4' : '#44608E');
    g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
    g.fillStyle = day ? '#FFFFFF' : '#F6E3A0'; for (let i = 0; i < 5; i++) g.fillRect(20 + i * 50, 14 + (i % 2) * 22, 26, 18);
  } });
  const winMat = new THREE.MeshBasicMaterial({ map: winSky }); winMat.toneMapped = false;
  [[-3.995, Math.PI / 2], [3.995, -Math.PI / 2]].forEach(([x, ry]) => {
    for (let k = 0; k < 2; k++) {
      const z = -3.2 - k * 3.4;
      const w = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), winMat); w.position.set(x, 1.95, z); w.rotation.y = ry; sc.add(w);
      box(2.72, 0.08, 0.06, '#F2EFE6', x + (x < 0 ? 0.03 : -0.03), 2.63, z, sc, 0.02); box(0.06, 1.38, 0.08, '#F2EFE6', x + (x < 0 ? 0.03 : -0.03), 1.95, z, sc, 0.02);
    }
  });
  // counter
  box(7.7, 1.0, 1.0, '#3E7A6A', 0, 0.5, -6.4, sc, 0.04);
  box(7.78, 0.1, 1.12, '#C9D2D8', 0, 1.05, -6.4, sc, 0.03);
  box(7.7, 0.12, 0.04, '#2F5E52', 0, 0.09, -5.89, sc, 0.02);
  for (let i = 0; i < 6; i++) box(0.05, 0.86, 0.04, '#2F5E52', -3.2 + i * 1.28, 0.52, -5.885, sc, 0.02);
  // till with a NO MONEY sign
  const till = new THREE.Group(); till.position.set(1.25, 1.1, -6.32); sc.add(till);
  box(0.72, 0.14, 0.56, '#2F3A46', 0, 0.07, 0, till, 0.04); box(0.62, 0.34, 0.5, '#3E4A58', 0, 0.31, -0.02, till, 0.05);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) box(0.09, 0.04, 0.08, '#F2EBDC', -0.2 + c * 0.13, 0.17, 0.27, till, 0.02);
  const tillSign = P.textPanel(key + 'till', ['NO MONEY'], { w: 0.58, h: 0.19, bg: '#FFF3C8', fg: '#B22A20', font: '900 120px Inter', border: '#B22A20', emissive: 0.35 });
  tillSign.position.set(0, 0.6, 0.22); till.add(tillSign); box(0.04, 0.24, 0.04, '#2F3A46', 0, 0.4, 0.14, till, 0.01);
  // chip warmer on the left with a hot glow
  const warm = new THREE.Group(); warm.position.set(-2.4, 1.1, -6.35); sc.add(warm);
  box(1.4, 0.56, 0.62, '#8E9AA4', 0, 0.28, 0, warm, 0.04);
  const warmGlass = P.textPanel(key + 'chips', ['CHIPS'], { w: 1.1, h: 0.34, bg: '#FFD870', fg: '#7A4A10', font: '900 120px Inter', emissive: 0.5 }); warmGlass.position.set(0, 0.32, 0.33); warm.add(warmGlass);
  // tray stack by the till
  for (let i = 0; i < 5; i++) box(0.52, 0.03, 0.38, '#7A8A94', -3.35, 1.12 + i * 0.032, -6.3, sc, 0.03);
  // tables and chairs
  const tbls = [];
  CTABLES.forEach(([x, z, num]) => {
    const tb = P.makeTable({ w: 1.75, d: 0.82, h: 0.76, col: '#C99A5A', legCol: '#3E5A54' }); tb.position.set(x, 0, z); sc.add(tb);
    [[-0.52, -0.62], [0.52, -0.62], [-0.52, 0.62], [0.52, 0.62]].forEach(([dx, dz], ci) => { const ch = P.makeKidChair({ seat: ci % 2 ? '#E06A3A' : '#3E7CB8' }); ch.position.set(x + dx, 0, z + dz); ch.rotation.y = dz < 0 ? 0 : Math.PI; sc.add(ch); });
    const tn = P.textPanel(key + 'tn' + num, [num], { w: 0.17, h: 0.21, bg: '#FFF3C8', fg: '#22315A', font: '900 130px Inter', border: '#22315A' }); tn.position.set(x + 0.64, 0.87, z - 0.24); sc.add(tn);
    tbls.push({ x, z, tb });
  });
  return { ...H, wall, clock, till, tillSign, winMat, key, tbls };
}

// ---- Bea's house (day = the door is gone; dusk = restored) ------------------------------------------------------
function mkHouse(E2, { key = 'hs', mode = 'day' } = {}) {
  const day = mode === 'day';
  const sc = new THREE.Scene(); sc.background = new THREE.Color(day ? '#8EC4EC' : '#222E4E'); sc.environment = E2.envMap; sc.environmentIntensity = 0.28;
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), mat({ color: day ? '#7FA35A' : '#33443A', roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0, 6); gr.receiveShadow = true; sc.add(gr);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(70, 6), mat({ color: day ? '#4B505C' : '#22262E', roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, 11.0); sc.add(road);
  box(70, 0.14, 0.5, '#C9CFD4', 0, 0.07, 8.0, sc, 0.03);
  box(1.5, 0.04, 7.6, '#CDBF9E', 0, 0.02, 3.9, sc, 0.02);
  // facade wall pieces (front face at z = 0); each piece repeats the brick texture in real-world metres
  const brickCol = day ? '#C9774E' : '#8A5A4A';
  const bm = (tag, w, h) => mat({ map: brickTex(key + 'b' + tag, brickCol, [Math.max(0.2, w / 1.28), Math.max(0.2, h / 0.88)]), roughness: 0.92 });
  const fw = 8.2, fh = 4.2, th = 0.32, zc = -th / 2;
  const seg = (x0, x1, y0, y1) => { const w = x1 - x0, h = y1 - y0; return box(w, h, th, bm('s' + x0.toFixed(1) + '_' + y0.toFixed(1), w, h), (x0 + x1) / 2, (y0 + y1) / 2, zc, sc, 0.02); };
  const DX = 0.75, DH = 2.5, WX0 = 1.55, WX1 = 2.95, WY0 = 1.05, WY1 = 2.35;
  seg(-fw / 2, -DX, 0, fh); seg(-DX, DX, DH, fh); seg(DX, WX0, 0, fh);
  seg(WX0, WX1, 0, WY0); seg(WX0, WX1, WY1, fh); seg(WX1, fw / 2, 0, fh);
  box(0.32, fh, 6.6, bm('sideL', 6.6, fh), -fw / 2 + 0.16, fh / 2, -3.3, sc, 0.02); box(0.32, fh, 6.6, bm('sideR', 6.6, fh), fw / 2 - 0.16, fh / 2, -3.3, sc, 0.02);
  // gable roof
  const sh = new THREE.Shape(); sh.moveTo(-fw / 2 - 0.5, 0); sh.lineTo(0, 2.3); sh.lineTo(fw / 2 + 0.5, 0); sh.closePath();
  const roofM = new THREE.MeshStandardMaterial({ color: day ? '#7E3A30' : '#4A2A30', roughness: 0.8 });
  const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 6.8, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }), roofM); rf.position.set(0, fh, -6.9); rf.castShadow = true; rf.receiveShadow = true; sc.add(rf);
  box(fw + 1.2, 0.16, 0.2, '#E9DFC8', 0, fh + 0.02, 0.06, sc, 0.03);
  const aW = P.textPanel(key + 'attic', [''], { w: 0.72, h: 0.72, bg: day ? '#9CCBEA' : '#FFD98A', fg: '#22315A', emissive: day ? 0 : 0.6 }); aW.position.set(0, fh + 1.05, 0.08); sc.add(aW);
  // the front door (its frame is part of the door mesh, so hiding it leaves a bare doorway)
  const door = P.makeFrontDoor({ w: 1.15, h: 2.3, color: '#2E5A52', plate: null }); door.position.set(0, 0.02, 0.16); sc.add(door);
  box(1.9, 0.16, 0.9, '#C9CFD4', 0, 0.08, 0.75, sc, 0.03);
  // the hallway behind the doorway: floor, walls, stairs, a fridge and a warm kitchen glow
  const hallG = new THREE.Group(); sc.add(hallG);
  box(3.2, 2.9, 0.2, '#E8D9B8', 0, 1.45, -3.5, hallG, 0.02);
  box(0.2, 2.9, 3.4, '#E2D0A8', -1.6, 1.45, -1.75, hallG, 0.02); box(0.2, 2.9, 3.4, '#E2D0A8', 1.6, 1.45, -1.75, hallG, 0.02);
  box(3.4, 0.16, 3.6, '#EFE4C8', 0, 2.86, -1.75, hallG, 0.02);
  const hf = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.3), mat({ color: '#A9784A', roughness: 0.7 })); hf.rotation.x = -Math.PI / 2; hf.position.set(0, 0.03, -1.7); hallG.add(hf);
  for (let i = 0; i < 6; i++) box(1.0, 0.26, 0.36, i % 2 ? '#8A5A36' : '#96633C', 0.55, 0.13 + i * 0.26, -1.75 - i * 0.3, hallG, 0.02);
  box(0.08, 1.1, 0.08, '#6B4526', 0.05, 1.55, -3.3, hallG, 0.02);
  const kd = P.textPanel(key + 'kh', [''], { w: 0.8, h: 1.9, bg: day ? '#FFD9A0' : '#FFC27A', fg: '#FFD9A0', emissive: 0.6 }); kd.position.set(-0.95, 0.98, -3.38); hallG.add(kd);
  const hfridge = P.makeFridge(); hfridge.scale.setScalar(0.6); hfridge.position.set(-1.25, 0.02, -3.02); hallG.add(hfridge);
  const hl = new THREE.PointLight(day ? '#FFD9A0' : '#FFC27A', day ? 9 : 14, 9, 1.6); hl.position.set(0.1, 2.2, -1.7); hallG.add(hl);
  // kitchen window unit (x 1.55..2.95, y 1.05..2.35)
  const wcx = (WX0 + WX1) / 2, wcy = (WY0 + WY1) / 2, ww = WX1 - WX0, wh = WY1 - WY0;
  const wf = mat({ color: '#F2EBD8', roughness: 0.6 });
  box(ww + 0.16, 0.1, 0.14, wf, wcx, WY0 - 0.02, 0.05, sc, 0.02); box(ww + 0.16, 0.1, 0.14, wf, wcx, WY1 + 0.02, 0.05, sc, 0.02);
  box(0.1, wh + 0.12, 0.14, wf, WX0 - 0.02, wcy, 0.05, sc, 0.02); box(0.1, wh + 0.12, 0.14, wf, WX1 + 0.02, wcy, 0.05, sc, 0.02);
  box(0.06, wh, 0.1, wf, wcx, wcy, 0.06, sc, 0.02); box(ww, 0.06, 0.1, wf, wcx, wcy, 0.06, sc, 0.02);
  box(ww + 0.3, 0.12, 0.26, '#D9CFB8', wcx, WY0 - 0.1, 0.12, sc, 0.04);
  const curtainTex = P.paperTex(key + 'winIn', { w: 256, h: 256, draw: (g, Wc, Hc) => {
    g.fillStyle = day ? '#3A3A44' : '#FFD98A'; g.fillRect(0, 0, Wc, Hc);
    g.fillStyle = day ? '#F2E4C2' : '#FFE9B8'; g.fillRect(0, 0, 46, Hc); g.fillRect(Wc - 46, 0, 46, Hc);
    g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 6; i++) g.fillRect(10 + i * 8, 0, 4, Hc);
  } });
  const winIn = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: curtainTex })); winIn.material.toneMapped = false; winIn.position.set(wcx, wcy, -0.02); sc.add(winIn);
  const glassTex = P.paperTex(key + 'glass', { w: 256, h: 256, draw: (g, Wc, Hc) => {
    const gg = g.createLinearGradient(0, 0, Wc, Hc); gg.addColorStop(0, '#CFE6F5'); gg.addColorStop(0.5, '#9CC6E2'); gg.addColorStop(1, '#B8D8EE');
    g.fillStyle = gg; g.fillRect(0, 0, Wc, Hc);
    g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 10; g.beginPath(); g.moveTo(30, 210); g.lineTo(210, 30); g.moveTo(90, 240); g.lineTo(240, 90); g.stroke();
  } });
  const glassMat = new THREE.MeshStandardMaterial({ map: glassTex, transparent: true, opacity: 0.42, roughness: 0.15, metalness: 0.2 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), glassMat); glass.position.set(wcx, wcy, 0.11); sc.add(glass);
  const brokeTex = P.paperTex(key + 'broke', { w: 256, h: 256, draw: (g, Wc, Hc) => {
    g.fillStyle = '#1A1C22'; g.fillRect(0, 0, Wc, Hc);
    g.fillStyle = 'rgba(150,195,225,0.8)';
    const tri = (pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); };
    tri([[0, 0], [90, 0], [30, 60], [0, 40]]); tri([[256, 0], [174, 0], [222, 72], [256, 50]]); tri([[0, 256], [60, 256], [22, 168], [0, 196]]); tri([[256, 256], [190, 256], [236, 182], [256, 214]]);
    g.strokeStyle = 'rgba(190,225,245,0.55)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(30 + i * 36, 40 + i * 28); g.lineTo(52 + i * 36, 70 + i * 28); g.stroke(); }
  } });
  const broke = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshStandardMaterial({ map: brokeTex, roughness: 0.6 })); broke.position.set(wcx, wcy, 0.105); broke.visible = false; sc.add(broke);
  // three loose bricks beside the window (they pop out in S41)
  const brickM = mat({ color: '#B96A4A', roughness: 0.9 });
  const bricks = [0, 1, 2].map((i) => { const b = box(0.5, 0.24, 0.26, brickM, 3.4, 1.22 + i * 0.36, 0.02, sc, 0.03); b.userData.base = new THREE.Vector3(3.4, 1.22 + i * 0.36, 0.02); return b; });
  // gate: two posts + low walls
  const gateM = mat({ color: day ? '#C9774E' : '#7A5044', roughness: 0.9 });
  box(0.42, 1.2, 0.42, gateM, -1.35, 0.6, 7.0, sc, 0.04); box(0.42, 1.2, 0.42, gateM, 1.35, 0.6, 7.0, sc, 0.04);
  box(0.56, 0.12, 0.56, '#E6DCC6', -1.35, 1.26, 7.0, sc, 0.04); box(0.56, 0.12, 0.56, '#E6DCC6', 1.35, 1.26, 7.0, sc, 0.04);
  box(3.0, 0.62, 0.28, gateM, -2.85, 0.31, 7.0, sc, 0.02); box(3.0, 0.62, 0.28, gateM, 2.85, 0.31, 7.0, sc, 0.02);
  // tree and porch lamp
  const tr = WD.tree(1.05, day ? '#4E9A3C' : '#26403A'); tr.position.set(-5.2, 0, 2.6); sc.add(tr);
  const lampM = new THREE.MeshStandardMaterial({ color: '#FFE2A0', emissive: '#FFD08A', emissiveIntensity: day ? 0.3 : 1.6, roughness: 0.4 });
  box(0.22, 0.28, 0.16, lampM, -1.15, 2.35, 0.14, sc, 0.04);
  // lights
  const hemi = new THREE.HemisphereLight(day ? '#DFF0FF' : '#7A88C0', day ? '#7A6A4E' : '#2A2030', day ? 0.75 : 0.5); sc.add(hemi);
  const sun = new THREE.DirectionalLight(day ? '#FFF3DC' : '#FFB878', day ? 2.0 : 0.6); sun.position.set(day ? 5 : -5, day ? 9 : 5, day ? 8 : 7); sun.target.position.set(0, 1.8, 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 10, bottom: -4, near: 0.5, far: 40 }); sun.shadow.bias = -0.0006; sc.add(sun, sun.target);
  const porch = new THREE.PointLight('#FFC27A', day ? 3 : 14, 12, 1.6); porch.position.set(0, 2.5, 1.4); sc.add(porch);
  return { scene: sc, door, glass, broke, bricks, hallG, sun, hemi, porch, key };
}

// ---- Clara's roof (4 tiles missing) -----------------------------------------------------------------------------
function mkRoof(E2) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#6FA3D8'); sc.environment = E2.envMap; sc.environmentIntensity = 0.3;
  const roofG = new THREE.Group(); roofG.position.set(0, 4.3, -1.8); roofG.rotation.x = 0.6; sc.add(roofG);
  box(5.8, 0.22, 4.6, '#7E3A30', 0, 0, 0, roofG, 0.04);
  const tileCols = ['#B4533F', '#A94A38', '#BC5C46', '#A44533'];
  const gaps = new Set(['12', '21', '03', '34']);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
    const x = -2.28 + c * 0.91, z = -1.74 + r * 0.87;
    if (gaps.has('' + c + r)) { box(0.76, 0.03, 0.7, '#241A18', x, 0.13, z, roofG, 0.02); continue; }
    box(0.82, 0.09, 0.76, tileCols[(c + r) % 4], x, 0.17, z, roofG, 0.05);
  }
  box(0.4, 0.5, 0.4, '#8A4A3A', 1.7, 1.02, -2.0, roofG, 0.05);
  sc.add(new THREE.HemisphereLight('#DFF0FF', '#8A7A5A', 1.0));
  const sun = new THREE.DirectionalLight('#FFF3DC', 2.0); sun.position.set(-4, 8, 6); sun.target.position.set(0, 4.2, -1.8); sc.add(sun, sun.target);
  return { scene: sc };
}

// ---- Clara's hallway: the rain is getting in ----------------------------------------------------------------
function mkClaraHall(E2) {
  const H = P.makeHall(E2, { wall: '#C9D6D2', key: 'clh', wallKind: 'plain', floor: '#8A6A46', ceil: '#DDE4E0', trim: '#8A9A96', w: 5.2, depth: 5.2, h: 2.75, lampCol: '#DCE8F0', lampI: 16, hemiSky: '#C8DAF0', hemiGround: '#4A4E58', hemiI: 0.5, dirCol: '#E8F0FF', dirI: 0.9, dirPos: [2.0, 3.4, 2.0], dirTgt: [0, 1.1, -3], bg: '#0B0F16', amb: 0.22, lampX: 0, lampZ: -2.6 });
  const sc = H.scene, BACK = H.BACK;
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.36, 18, 1, true), mat({ color: '#3E7FB8', roughness: 0.6, side: THREE.DoubleSide })); bucket.position.set(0.35, 0.18, -2.35); sc.add(bucket);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.21, 18), mat({ color: '#5A9AD0', roughness: 0.2 })); water.rotation.x = -Math.PI / 2; water.position.set(0.35, 0.3, -2.35); sc.add(water);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), mat({ color: '#6AA8D8', roughness: 0.15, transparent: true, opacity: 0.55 })); puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.0, 0.6, 1); puddle.position.set(0.6, 0.012, -1.7); sc.add(puddle);
  const wet = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), mat({ color: '#5A5048', roughness: 0.9 })); wet.rotation.x = Math.PI / 2; wet.position.set(0.35, 2.73, -2.35); sc.add(wet);
  // family photos on the back wall so it reads as a home
  box(0.5, 0.38, 0.04, '#8A6A3A', -1.0, 1.9, BACK + 0.08, sc, 0.02); box(0.42, 0.3, 0.04, '#B9C8C1', -1.0, 1.9, BACK + 0.1, sc, 0.01);
  box(0.4, 0.5, 0.04, '#8A6A3A', -0.35, 1.95, BACK + 0.08, sc, 0.02); box(0.32, 0.42, 0.04, '#E2C988', -0.35, 1.95, BACK + 0.1, sc, 0.01);
  return { ...H, sc };
}

// ---- Marcus's one room ---------------------------------------------------------------------------------------
function mkMarcRoom(E2) {
  const R = P.makeHall(E2, { wall: '#B7A184', key: 'marc', wallKind: 'plain', floor: '#8A6A46', ceil: '#D9CBB0', trim: '#8A7350', w: 5.4, depth: 5.2, h: 2.75, lampCol: '#FFD9A0', lampI: 16, hemiSky: '#7A86B8', hemiGround: '#2A2228', hemiI: 0.35, dirCol: '#FFE0B8', dirI: 0.85, dirPos: [-1.8, 3.2, 1.6], dirTgt: [0, 1.0, -3], bg: '#07090E', amb: 0.2, lampX: 0.1, lampZ: -2.2 });
  const sc = R.scene, BACK = R.BACK;
  const chair = P.makeChair('#8A5A36'); chair.position.set(0.15, 0, -1.75); sc.add(chair);
  box(1.7, 0.22, 0.85, '#7A6A9A', -1.55, 0.13, -4.4, sc, 0.06); box(0.5, 0.14, 0.6, '#F2EBDC', -2.05, 0.3, -4.4, sc, 0.06);
  box(0.7, 0.55, 0.6, '#9A7A4A', 1.85, 0.275, -4.1, sc, 0.03);
  box(0.8, 0.55, 0.06, '#1E2A4E', 0.1, 2.25, BACK + 0.06, sc, 0.02); box(0.9, 0.07, 0.08, '#E6DCC6', 0.1, 2.56, BACK + 0.06, sc, 0.02);
  box(0.02, 0.5, 0.02, '#22242A', 0.1, 2.5, -2.2, sc, 0.01);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshStandardMaterial({ color: '#FFF2C8', emissive: '#FFD98A', emissiveIntensity: 2.0 })); bulb.position.set(0.1, 2.2, -2.2); sc.add(bulb);
  return { ...R, sc, chair };
}

// ---- Bea's kitchen (pre-dawn: Mum leaves before they wake up) --------------------------------------------------
function mkKitchen(E2) {
  const K = P.makeHall(E2, { wall: '#EAD9B0', key: 'kit4', wallKind: 'paper', floor: '#9A6A3E', ceil: '#F3ECDC', trim: '#E6DCC6', w: 7, depth: 7, h: 3.1, lampCol: '#FFE9C8', lampI: 20, hemiSky: '#8A9AD0', hemiGround: '#2A2632', hemiI: 0.42, dirCol: '#FFE6C4', dirI: 0.7, dirPos: [-2.2, 3.6, 1.8], dirTgt: [0, 1.1, -4], bg: '#070A12', amb: 0.22, lampX: 0.2, lampZ: -3.2 });
  const sc = K.scene, BACK = K.BACK;
  // window (pre-dawn navy) on the back wall left
  const skyMat = new THREE.MeshBasicMaterial({ color: '#16203C' }); skyMat.toneMapped = false;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), skyMat); win.position.set(-2.0, 1.95, BACK + 0.07); sc.add(win);
  box(1.66, 0.08, 0.06, '#F2EBD8', -2.0, 2.56, BACK + 0.08, sc, 0.02); box(1.66, 0.08, 0.06, '#F2EBD8', -2.0, 1.34, BACK + 0.08, sc, 0.02);
  box(0.08, 1.3, 0.06, '#F2EBD8', -2.81, 1.95, BACK + 0.08, sc, 0.02); box(0.08, 1.3, 0.06, '#F2EBD8', -1.19, 1.95, BACK + 0.08, sc, 0.02); box(0.05, 1.1, 0.05, '#F2EBD8', -2.0, 1.95, BACK + 0.09, sc, 0.02);
  // yellow curtains
  box(0.26, 1.4, 0.08, '#E8B84A', -2.98, 1.95, BACK + 0.1, sc, 0.05); box(0.26, 1.4, 0.08, '#E8B84A', -1.02, 1.95, BACK + 0.1, sc, 0.05);
  // clock above the table
  const clock = P.makeWallClock(); clock.position.set(0.7, 2.35, BACK + 0.06); clock.scale.setScalar(0.74); sc.add(clock); clock.userData.set(5, 40);
  // fridge right
  const fr = P.makeFridge(); fr.position.set(2.5, 0, BACK + 0.48); sc.add(fr);
  // table + two kid chairs + bowls
  const tb = P.makeTable({ w: 1.5, d: 0.86, h: 0.77, col: '#C8925A' }); tb.position.set(-0.75, 0, -4.2); sc.add(tb);
  [[-1.25, -4.85], [-0.25, -4.85]].forEach(([x, z], i) => { const ch = P.makeKidChair({ seat: i ? '#3E7CB8' : '#E06A3A' }); ch.position.set(x, 0, z); sc.add(ch); });
  const bowl = (x, col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.09, 0.07, 16), mat({ color: col, roughness: 0.4 })); m.position.set(x, 0.8, -4.15); m.castShadow = true; sc.add(m); };
  bowl(-1.02, '#F4F1E8'); bowl(-0.5, '#3E7CB8');
  const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, 0.16), mat({ color: '#C9D2D8', metalness: 0.4, roughness: 0.3 })); spoon.position.set(-0.48, 0.79, -3.82); spoon.rotation.y = 0.4; sc.add(spoon);
  // cereal box
  const cer = P.textPanel('kit4cereal', ['CORN', 'FLAKES'], { w: 0.3, h: 0.4, bg: '#E8B21C', fg: '#22315A', font: '900 96px Inter' }); cer.position.set(-1.55, 1.0, -3.92); cer.rotation.y = 0.3; sc.add(cer);
  // the side door on the left wall
  const door = P.makeFrontDoor({ w: 1.0, h: 2.1, color: '#3E5A7A', plate: null }); door.position.set(-3.44, 0, -2.6); door.rotation.y = Math.PI / 2; sc.add(door);
  // a coat on a hook near the door
  box(0.12, 0.12, 0.05, '#5A4632', -3.46, 1.72, -1.35, sc, 0.02);
  const coat = box(0.5, 0.85, 0.16, '#2B3550', -3.4, 1.28, -1.35, sc, 0.08);
  // lights
  const lamp = new THREE.PointLight('#FFE2B0', 10, 10, 1.7); lamp.position.set(0.4, 2.0, -3.4); sc.add(lamp);
  return { ...K, sc, clock, skyMat, coat, lamp };
}

// ---- the hospital at night ------------------------------------------------------------------------------------
function mkHospital(E2) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#141C32'); sc.environment = E2.envMap; sc.environmentIntensity = 0.2;
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), mat({ color: '#2B3346', roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0, 4); sc.add(gr);
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(16, 5), mat({ color: '#4A5366', roughness: 0.9 })); pave.rotation.x = -Math.PI / 2; pave.position.set(0, 0.01, 2.4); sc.add(pave);
  box(12, 6.6, 1.2, mat({ color: '#8E9AB4', roughness: 0.85 }), 0, 3.3, -4.6, sc, 0.05);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
    if ((r + c) % 4 === 3) continue;
    if (r === 1 && (c === 2 || c === 3)) continue; // keep the blue sign clear
    const wm = new THREE.MeshStandardMaterial({ color: '#FFE2A8', emissive: '#FFD28A', emissiveIntensity: 0.9, roughness: 0.5 });
    box(1.1, 0.8, 0.08, wm, -4.6 + c * 1.84, 2.2 + r * 1.45, -3.96, sc, 0.04);
  }
  box(3.6, 0.22, 1.8, '#DDE3EC', 0, 2.65, -3.3, sc, 0.06); box(2.4, 0.5, 0.5, '#DDE3EC', 0, 2.3, -2.5, sc, 0.04);
  const dm = new THREE.MeshStandardMaterial({ color: '#FFE6B8', emissive: '#FFD28A', emissiveIntensity: 1.0, roughness: 0.4 }); const doors = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.5), dm); doors.position.set(0, 1.25, -3.9); sc.add(doors);
  box(0.08, 2.5, 0.1, '#2E3A4A', 0, 1.25, -3.86, sc, 0.02);
  const sign = P.textPanel('hospSign', ['TOWN HOSPITAL'], { w: 2.7, h: 0.5, bg: '#2A5A9A', fg: '#FFFFFF', font: '900 140px Inter', emissive: 0.65 }); sign.position.set(0, 3.78, -3.86); sc.add(sign);
  const clock = P.makeWallClock(); clock.position.set(0, 3.12, -3.92); clock.scale.setScalar(0.5); sc.add(clock); clock.userData.set(7, 0);
  box(0.12, 3.4, 0.12, '#2A303C', -2.6, 1.7, 0.6, sc, 0.03);
  const lm = new THREE.MeshStandardMaterial({ color: '#FFE2A0', emissive: '#FFD08A', emissiveIntensity: 1.8 }); box(0.4, 0.14, 0.4, lm, -2.6, 3.42, 0.6, sc, 0.05);
  sc.add(new THREE.HemisphereLight('#7A8AC0', '#1E2232', 0.5));
  const sun = new THREE.DirectionalLight('#9FB4E8', 0.7); sun.position.set(4, 8, 6); sun.target.position.set(0, 1.4, -2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -3, near: 0.5, far: 30 }); sc.add(sun, sun.target);
  const warm = new THREE.PointLight('#FFD9A0', 22, 14, 1.7); warm.position.set(0, 2.3, -2.6); sc.add(warm);
  const lampL = new THREE.PointLight('#FFE2A0', 16, 12, 1.7); lampL.position.set(-2.6, 3.2, 1.0); sc.add(lampL);
  return { scene: sc, clock };
}

// ---- 2D sky for GATE is not needed; the gate is a tiny 3D set ---------------------------------------------------
function mkGate(E2) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#8FC1E8'); sc.environment = E2.envMap; sc.environmentIntensity = 0.28;
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat({ color: '#8A8F7A', roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, -0.01, -6); sc.add(gr);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), mat({ color: '#7FA35A', roughness: 0.95 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, 0.0, -6); sc.add(grass);
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), mat({ color: '#C9C4B6', roughness: 0.9 })); pave.rotation.x = -Math.PI / 2; pave.position.set(0, 0.01, 3.0); sc.add(pave);
  // school building behind the gate
  const sWallM = bm2('gateBr', '#C9774E', [8.6, 5.2]); box(11, 4.6, 2.2, sWallM, 0, 2.3, -9.6, sc, 0.05);
  box(11.6, 0.5, 2.8, '#7E3A30', 0, 4.85, -9.6, sc, 0.05);
  for (let i = 0; i < 4; i++) box(1.2, 1.1, 0.1, '#9CCBEA', -3.6 + i * 2.4, 2.6, -8.45, sc, 0.06);
  const ds = P.textPanel('gateSign2', ['TOWN SCHOOL'], { w: 3.6, h: 0.5, bg: '#22315A', fg: '#F2D37A', font: '900 140px Inter' }); ds.position.set(0, 3.9, -8.4); sc.add(ds);
  // gate pillars + low walls + railings + open leaf
  const m = bm2('gateP', '#B96A4C', [0.5, 3.1]);
  const mw = bm2('gateW', '#B96A4C', [2.5, 1.3]);
  [-2.3, 2.3].forEach((x) => { box(0.6, 2.7, 0.6, m, x, 1.35, 0, sc, 0.05); box(0.78, 0.14, 0.78, '#E6DCC6', x, 2.77, 0, sc, 0.04); });
  box(3.2, 1.15, 0.3, mw, -4.2, 0.575, 0, sc, 0.03); box(3.2, 1.15, 0.3, mw, 4.2, 0.575, 0, sc, 0.03);
  const barM = mat({ color: '#2E3A46', roughness: 0.5, metalness: 0.4 });
  box(5.2, 0.12, 0.16, barM, 0, 2.92, 0, sc, 0.04);
  const sg = P.textPanel('gateSign', ['TOWN SCHOOL'], { w: 3.2, h: 0.46, bg: '#22315A', fg: '#F2D37A', font: '900 140px Inter' }); sg.position.set(0, 2.62, 0.06); sc.add(sg);
  const leaf = new THREE.Group(); leaf.position.set(-2.0, 0, 0.1); leaf.rotation.y = -1.15; sc.add(leaf);
  for (let i = 0; i < 6; i++) box(0.06, 1.25, 0.06, barM, i * 0.26, 0.75, 0, leaf, 0.02);
  box(1.34, 0.07, 0.07, barM, 0.63, 1.32, 0, leaf, 0.02); box(1.34, 0.07, 0.07, barM, 0.63, 0.25, 0, leaf, 0.02);
  const t1 = WD.tree(1.0, '#4E9A3C'); t1.position.set(-5.6, 0, -2.2); sc.add(t1);
  const t2 = WD.tree(0.85, '#58A844'); t2.position.set(5.4, 0, -3.6); sc.add(t2);
  box(12, 0.04, 0.3, '#9EA3AB', 0, 0.02, 4.2, sc, 0.02);
  sc.add(new THREE.HemisphereLight('#DFF0FF', '#7A6A4E', 0.8));
  const sun = new THREE.DirectionalLight('#FFF3DC', 2.0); sun.position.set(5, 9, 8); sun.target.position.set(0, 1.2, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -4, near: 0.5, far: 36 }); sun.shadow.bias = -0.0006; sc.add(sun, sun.target);
  return { scene: sc };
}

// ==== SHOTS ====
export function buildShots(E) {
  let curShotId = 'X', curDur = 1;
  const S = [], CUES = [], add = (o) => { const d0 = o.draw; o.draw = function (lt, d, t, blit) { curShotId = o.id; curDur = d; return d0.call(this, lt, d, t, blit); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.02);
  const cam = camera(36);
  const LOOKS = {
    day:   { bloom: 0.08, bloomThreshold: 0.94, exposure: 1.02, aperture: 0.0010, maxblur: 0.008, vignette: 0.2, grain: 0.008 },
    room:  { bloom: 0.10, bloomThreshold: 0.93, exposure: 1.03, aperture: 0.0010, maxblur: 0.008, vignette: 0.24, grain: 0.010 },
    eve:   { bloom: 0.14, bloomThreshold: 0.9, exposure: 1.04, aperture: 0.0010, maxblur: 0.008, vignette: 0.3, grain: 0.012 },
    night: { bloom: 0.18, bloomThreshold: 0.88, exposure: 1.05, aperture: 0.0009, maxblur: 0.007, vignette: 0.32, grain: 0.012 },
    paper: { bloom: 0.06, bloomThreshold: 0.95, exposure: 1.03, aperture: 0.0010, maxblur: 0.008, vignette: 0.2, grain: 0.008 },
    wall:  { bloom: 0.06, bloomThreshold: 0.95, exposure: 1.04, aperture: 0.0010, maxblur: 0.006, vignette: 0.22, grain: 0.009, macro: true },
  };
  // 2026-12-31 camera pass (owner: zoom out, more movement / angles):
  // - every people shot sits at fov >= 36 and minD >= 1.0 (old 28-34 deg crops widened);
  // - every people shot travels at least 0.72 m and its authored move is amplified 1.25x, with a small alternating
  //   lateral arc (left/right) so the camera changes ANGLE during the shot, not only distance;
  // - macro inserts (wall board, tray, etc.) carry macro: true and keep their tight authored framing.
  // â”€â”€ camera kit v2 (2026-12-31): one smooth eased path per shot, no camSign / x1.25 / minD snapping â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // The authored from/to/at/at2 of each shot is kept; people fovs are rebalanced into 34-42 (tight telephoto
  // crops widened and the camera moved closer to hold the same subject size), true prop macros stay tight,
  // and every plan is auto-fitted to the kit contract (speed, arc, minimum travel, camera height, focus distance).
  const kit = makeCameraKit(E, cam);
  const _V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const _fixDist = (p, tgt, minD) => {
    const d = p.distanceTo(tgt);
    if (d < minD) { const dir = d > 1e-4 ? p.clone().sub(tgt).normalize() : _V3(0, 0, 1); p.copy(tgt).addScaledVector(dir, minD); }
  };
  const mkPlan = (from0, to0, at0, at2_0, look, id, dur) => {
    const macro = !!look.macro;
    let f0 = look.fov ?? 36, f = f0, wide = false;
    let from = from0.clone(), to = to0.clone(), at = at0.clone(), at2 = (at2_0 || at0).clone();
    if (macro) { f = clamp(f0, 26, 46); }
    else {
      if (f0 > 42) { wide = true; f = clamp(f0, 42, 50); } else f = clamp(f0, 34, 42);
      if (Math.abs(f0 - f) > 0.01) {                        // same subject size after the fov change
        const s = Math.tan(f0 * D2R / 2) / Math.tan(f * D2R / 2);
        from = at.clone().add(from.clone().sub(at).multiplyScalar(s));
        to = at2.clone().add(to.clone().sub(at2).multiplyScalar(s));
      }
      from.y = Math.max(0.3, from.y); to.y = Math.max(0.3, to.y);
    }
    const minD = macro ? 0.25 : 1.15;
    _fixDist(from, at, minD); _fixDist(to, at2, minD);
    const D = Math.max(0.2, dur || 1), maxT = 2.55 * D;
    let travel = to.distanceTo(from);
    if (travel > maxT) to = from.clone().lerp(to, maxT / travel);
    let dir0 = at.clone().sub(from).normalize(), dir1 = at2.clone().sub(to).normalize();
    let arc = Math.acos(clamp(dir0.dot(dir1), -1, 1)) / D2R;
    const maxArc = Math.min(54, 19.5 * D);
    if (arc > maxArc) {                                      // too much pan/swing: shorten the move and the pan together
      const q = Math.max(0, maxArc / arc - 0.02);
      to = from.clone().lerp(to, q); at2 = at.clone().lerp(at2, q);
    }
    travel = to.distanceTo(from);
    dir0 = at.clone().sub(from).normalize(); dir1 = at2.clone().sub(to).normalize();
    arc = Math.acos(clamp(dir0.dot(dir1), -1, 1)) / D2R;
    if (travel < 0.26 && arc < 8.2) {                        // too static: dolly in as far as allowed, else dolly out
      const inward = at.clone().sub(from).normalize();
      const cand = to.clone().addScaledVector(inward, 0.42);
      const d0 = from.distanceTo(at2), outDir = from.clone().sub(at2).normalize();
      if (cand.distanceTo(at2) >= minD + 0.02) to = cand;
      else if (d0 - (minD + 0.02) >= 0.30) to = at2.clone().addScaledVector(outDir, minD + 0.02);
      else to = from.clone().addScaledVector(outDir, 0.42);
    }
    _fixDist(to, at2, minD);
    travel = to.distanceTo(from);
    if (travel > maxT * 1.01) to = from.clone().lerp(to, maxT / travel);
    return CAM.free(from, to, at, at2, { kind: 'move', fov: f, macro, wide, minD, ease: 'linear', dur: D, id });
  };
  const shoot = (scene, from, to, at, at2, k, look = {}, t = 0) => {
    const pl = mkPlan(from, to, at, at2, look, curShotId, curDur);
    const { macro: _m, fov: _f, minD: _md, keyWarm, rimCool, ...lookR } = look;
    kit.shoot(scene, pl, clamp(k, 0, 1), { ...lookR, keyWarm: keyWarm ?? 0, rimCool: rimCool ?? 0 }, t, curDur);
  };
  const say = (i, t) => (t >= L(i) - 0.06 && t <= Le(i) + 0.06 ? talk(t) : 0);

  // ---- the cast (one look each, kept for the whole film) ----------------------------------------------------
  const LOOK = {
    bea:     { kid: true, skin: SKIN.fair, hair: 'short', hairCol: '#2B1B12', top: 'uniform', shirt: '#2F6B4F', shirt2: '#B22A20', sleeves: 'long', pants: '#2B3550', shoes: '#1E1E24', extra: ['freckles', 'backpack'], packCol: '#C0483A' },
    ollie:   { kid: true, skin: SKIN.light, hair: 'fringe', hairCol: '#C89A4A', top: 'uniform', shirt: '#3E7CB8', shirt2: '#2B5FA8', sleeves: 'long', pants: '#2B3550', shoes: '#E8E2D4', extra: ['blush', 'backpack'], packCol: '#3E7CB8' },
    mum:     { skin: SKIN.tan, hair: 'bun', hairCol: '#3A2A1C', top: 'jacket', shirt: '#2B3550', shirt2: '#E9DFC8', sleeves: 'long', pants: '#3A3F4A', shoes: '#E8E2D4', extra: ['blush'] },
    clara:   { kid: true, skin: SKIN.light, hair: 'curly', hairCol: '#2B1B12', top: 'sweater', shirt: '#3E7CB8', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#E8E2D4', extra: ['glasses'] },
    claraDad:{ skin: SKIN.light, hair: 'short', hairCol: '#5A3A22', top: 'jacket', shirt: '#6A8A5A', shirt2: '#F3EAD8', sleeves: 'long', pants: '#3A3F4A', shoes: '#2A1D16', extra: ['mustache'] },
    marcus:  { skin: SKIN.deep, hair: 'short', hairCol: '#141414', top: 'hoodie', shirt: '#C8302E', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#1E1E24' },
    okafor:  { skin: SKIN.deep, hair: 'bun', hairCol: '#141414', top: 'overalls', shirt: '#3A4E8A', shirt2: '#E06A3A', sleeves: 'short', pants: '#3A4E8A', shoes: '#E8E2D4', extra: ['blush'] },
    sis:     { kid: true, skin: SKIN.deep, hair: 'ponytail', hairCol: '#141414', top: 'jacket', shirt: '#E8B21C', shirt2: '#F3EAD8', sleeves: 'long', pants: '#E8B21C', shoes: '#E8E2D4', extra: ['blush'] },
    mmum:    { skin: SKIN.brown, hair: 'curly', hairCol: '#141414', top: 'dress', shirt: '#6A8E5A', shirt2: '#F3EAD8', sleeves: 'long', pants: '#6A8E5A', shoes: '#E8E2D4' },
    mdad:    { skin: SKIN.deep, hair: 'short', hairCol: '#141414', top: 'jacket', shirt: '#7A5A3A', shirt2: '#E9DFC8', sleeves: 'long', pants: '#3A3F4A', shoes: '#2A1D16' },
    brother: { kid: true, skin: SKIN.deep, hair: 'short', hairCol: '#141414', top: 'tee', shirt: '#E2673A', shirt2: '#F3EAD8', sleeves: 'short', pants: '#2B3550', shoes: '#E8E2D4' },
    kidA:    { kid: true, skin: SKIN.light, hair: 'spiky', hairCol: '#B9763A', top: 'stripes', shirt: '#3FB5B0', shirt2: '#F3EAD8', sleeves: 'short', pants: '#2B3550', shoes: '#E8E2D4' },
    kidB:    { kid: true, skin: SKIN.deep, hair: 'curly', hairCol: '#141414', top: 'tee', shirt: '#E2673A', shirt2: '#F3EAD8', sleeves: 'short', pants: '#2B3550', shoes: '#E8E2D4' },
    kidC:    { kid: true, skin: SKIN.fair, hair: 'ponytail', hairCol: '#D9A440', top: 'hoodie', shirt: '#4A8AD8', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#E8E2D4' },
    kidD:    { kid: true, skin: SKIN.brown, hair: 'short', hairCol: '#141414', top: 'tee', shirt: '#E8B21C', shirt2: '#F3EAD8', sleeves: 'short', pants: '#2B3550', shoes: '#E8E2D4' },
    neigh:   { skin: SKIN.tan, hair: 'bun', hairCol: '#5A3A22', top: 'sweater', shirt: '#8A6AA8', shirt2: '#F3EAD8', sleeves: 'long', pants: '#3A3F4A', shoes: '#2A1D16', extra: ['glasses'] },
  };
  const HEIGHTS = { bea: 1.32, ollie: 1.02, clara: 1.3, claraDad: 1.78, marcus: 1.72, okafor: 1.62, sis: 0.95, mmum: 1.62, mdad: 1.74, brother: 1.12, mum: 1.66, neigh: 1.58 };
  const person = (k, o = {}) => new Blocky({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, { height: HEIGHTS[k] ?? 1.75, ...o });
  const pg = (scene, k, x = 0, z = 0, deg = 0, o = {}) => { const p = person(k, o); scene.add(p.group); p.at(x, 0, z).turn(deg); return p; };
  const clip = (p, col = '#E8B21C') => { box(0.32, 0.12, 0.12, col, 0.48, 1.3, 0.58, p.head, 0.05); return p; };
  const pStand = (p, x, z, deg, st) => { p.at(x, 0, z); p.turn(deg); p.set(st); return p; };
  const pSit = (p, x, y, z, deg, st) => { p.at(x, y, z); p.turn(deg); p.set(st); return p; };
  const hide = (arr) => arr.forEach((o) => { if (o && (o.group || o).visible !== undefined) (o.group || o).visible = false; });

  const STAND = (o = {}) => ({ legs: 'stand', mood: 'neutral', armL: POSE.down, armR: POSE.down, talk: 0, blink: 0, look: [0, 0], bob: 0.02, ...o });
  const SIT = (o = {}) => ({ legs: 'sit', mood: 'neutral', armL: [52, -8], armR: [52, 8], talk: 0, blink: 0, look: [0, 0], ...o });

  // ---- sets ------------------------------------------------------------------------------------------------
  const CANT = mkCanteen(E, { key: 'cant', mode: 'day' });
  const CANTE = mkCanteen(E, { key: 'cante', mode: 'eve' });
  const HS = mkHouse(E, { key: 'hs', mode: 'day' });
  const HN = mkHouse(E, { key: 'hn', mode: 'dusk' });
  const RF = mkRoof(E);
  const CLH = mkClaraHall(E);
  const MARC = mkMarcRoom(E);
  const KIT = mkKitchen(E);
  const HOSP = mkHospital(E);
  const GATE = mkGate(E);
  const ST = TW.street(E, { time: 'day', seed: 5 });
  const STN = TW.street(E, { time: 'night', seed: 5, cars: false });

  // flat close-up of the debt wall (its own bright, square-on scene)
  const WL = new THREE.Scene(); WL.background = new THREE.Color('#18211D'); WL.environment = E.envMap; WL.environmentIntensity = 0.25;
  const wlWall = makeDebtWall('wall'); WL.add(wlWall.group); setOllieWhite(wlWall, 0);
  WL.add(new THREE.HemisphereLight('#FFF6E4', '#2A3028', 0.95));
  const wlKey = new THREE.DirectionalLight('#FFF6E8', 1.35); wlKey.position.set(1.2, 5.2, 5.2); wlKey.target.position.set(0, 2.2, 0); WL.add(wlKey, wlKey.target);
  const wlFill = new THREE.PointLight('#FFE9C8', 6, 12, 1.6); wlFill.position.set(-2.2, 2.6, 3.6); WL.add(wlFill);
  const wlCloth = box(0.32, 0.24, 0.07, '#E8E2D2', 3.9, 0.85, 0.1, WL, 0.04); wlCloth.rotation.z = 0.2; wlCloth.visible = false;
  const resetWall = (n = 0, squares = true) => {
    setOllieWhite(wlWall, n);
    wlWall.rowChalk.forEach(([a, b]) => { a.visible = true; b.visible = true; });
    wlWall.rowWhite.forEach((ws, i) => { if (ws) ws.visible = squares && (i === 1 || i === 3 || i === 4 || i === 5 || i === 6); });
    wlWall.rowsWhite.forEach((m) => m.scale.setScalar(1));
  };

  // ---- casts -----------------------------------------------------------------------------------------------
  // CANTEEN (day)
  const cOkafor = pg(CANT.scene, 'okafor', 0.55, -7.15, 4);
  const cBea = clip(pg(CANT.scene, 'bea', -0.55, -5.3, 170));
  const cClara = pg(CANT.scene, 'clara', -2.82, -4.02, 0);
  const cOllie = clip(pg(CANT.scene, 'ollie', -2.82, -4.02, 0), '#3E7CB8');
  const cK1 = pg(CANT.scene, 'kidA', 1.78, -1.52, 0);
  const cK2 = pg(CANT.scene, 'kidB', 2.82, -1.52, 0);
  const cK3 = pg(CANT.scene, 'kidC', -2.82, -1.52, 0);
  const cK4 = pg(CANT.scene, 'kidD', -1.78, -1.52, 0);
  const cK1Tray = trayWith('fish'); cK1Tray.position.set(1.78, 0.765, -1.15); CANT.scene.add(cK1Tray);
  const cK2Tray = trayWith('chips'); cK2Tray.position.set(2.82, 0.765, -1.15); CANT.scene.add(cK2Tray);
  const cK3Tray = trayWith('mush'); cK3Tray.position.set(-2.82, 0.765, -1.15); CANT.scene.add(cK3Tray);
  const cK4Tray = trayWith('clean'); cK4Tray.position.set(-1.78, 0.765, -1.15); CANT.scene.add(cK4Tray);
  const forkC = makeFork(), plateEmpty = makePlateFood('clean');
  const cClaraTray = trayWith('chips'); cClaraTray.position.set(-2.66, 0.765, -3.5); CANT.scene.add(cClaraTray);
  const cEmptyTray = trayWith('clean'); cEmptyTray.position.set(-1.86, 0.765, -3.5); CANT.scene.add(cEmptyTray);
  const cOllieTray = trayWith('fish'); cOllieTray.position.set(-2.66, 0.765, -3.5); CANT.scene.add(cOllieTray);
  const cBin = new THREE.Group(); cBin.position.set(-3.02, 0, -5.15); CANT.scene.add(cBin);
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.82, 20), mat({ color: '#8A949C', roughness: 0.5, metalness: 0.3 })); b.position.y = 0.41; b.castShadow = true; cBin.add(b);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 24), mat({ color: '#5A646C', roughness: 0.5 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.82; cBin.add(rim); }
  const cBinTray = trayWith('mush'); cBinTray.position.set(-2.95, 0.95, -5.05); CANT.scene.add(cBinTray);
  const chalkA = makeChalkStub();
  const CANT_ALL = [cOkafor, cBea, cClara, cOllie, cK1, cK2, cK3, cK4, cK1Tray, cK2Tray, cK3Tray, cK4Tray, cClaraTray, cEmptyTray, cOllieTray, cBinTray];
  const cantWallState = (n) => setOllieWhite(CANT.wall, n);
  const cantReset = () => {
    hide(CANT_ALL); cOkafor.hold('L', null); cOkafor.hold('R', null); cBea.hold('L', null); cBea.hold('R', null); cOllie.hold('L', null); cOllie.hold('R', null);
  };

  // CANTEEN (evening: empty, then the clearing)
  const eOkafor = pg(CANTE.scene, 'okafor', 0.45, -7.1, 4);
  const eBea = clip(pg(CANTE.scene, 'bea', -0.55, -5.3, 175));
  const eDirty = new THREE.Group(); CANTE.scene.add(eDirty);
  CTABLES.forEach(([x, z, num]) => {
    if (num === '9') return;
    [[-0.52, 0.19], [0.0, 0.19], [0.52, 0.19], [-0.52, -0.19], [0.0, -0.19], [0.52, -0.19]].forEach(([dx, dz], i) => { const tr = trayWith(i % 3 === 0 ? 'mush' : i % 3 === 1 ? 'clean' : 'none'); tr.position.set(x + dx, 0.765, z + dz); eDirty.add(tr); });
  });
  const eMush = trayWith('mush'); eMush.position.set(-2.66, 0.765, -3.5); CANTE.scene.add(eMush);
  const eSaus = trayWith('sausage'); eSaus.position.set(-2.02, 0.773, -3.48); CANTE.scene.add(eSaus);
  const eFull = trayWith('fish'); eFull.position.set(2.3, 0.765, -3.22); CANTE.scene.add(eFull);
  const eSlideTray = makeTray('#6F7F8A'); eSlideTray.position.set(0.9, 1.115, -6.0); CANTE.scene.add(eSlideTray);
  const eNear = trayWith('fish'); eNear.position.set(2.02, 0.765, -3.66); CANTE.scene.add(eNear);
  const eThumb = new THREE.Group(); CANTE.scene.add(eThumb);
  box(0.1, 0.26, 0.095, '#EBC09C', 0, 0.13, 0, eThumb, 0.04); box(0.07, 0.07, 0.02, '#F8E6D6', 0, 0.23, 0.05, eThumb, 0.02);
  const eCard = P.textPanel('c4card', ['OLLIE'], { w: 0.34, h: 0.13, bg: '#FFF3C8', fg: '#22315A', font: '900 120px Inter', border: '#22315A' }); eCard.position.set(2.62, 0.87, -3.06); eCard.rotation.y = -0.35; CANTE.scene.add(eCard);
  const chalkB = makeChalkStub();
  const ragB = new THREE.Group(); box(0.3, 0.05, 0.22, '#E8E2D2', 0, 0.02, 0, ragB, 0.03);
  const stackTray = makeTray('#6F7F8A');
  const forkB = makeFork();
  const CANTE_ALL = [eOkafor, eBea, eDirty, eMush, eSaus, eFull, eNear, eThumb, eSlideTray, eCard];
  const canteReset = () => {
    hide(CANTE_ALL); eOkafor.hold('L', null); eOkafor.hold('R', null); eBea.hold('L', null); eBea.hold('R', null);
    CANTE.lamp.intensity = 20; CANTE.dir.intensity = 0.6; CANTE.hemi.intensity = 0.4; CANTE.winMat.color.set('#C8CCE8'); CANTE.clock.userData.set(16, 5);
  };

  // GATE (school gate, day)
  const gBea = clip(pg(GATE.scene, 'bea', 0.3, 2.2, 0));
  const gOllie = clip(pg(GATE.scene, 'ollie', 0.85, 2.55, 0), '#3E7CB8');
  const gKids = crowd(GATE.scene, [[-1.35, 1.1, 12, 'happy', true], [1.65, 0.9, -14, 'neutral', true], [-0.55, 0.1, 6, 'happy', true], [1.05, 0.45, -8, 'neutral', true]], 7);
  const GATE_ALL = [gBea, gOllie, ...gKids];

  // HOSPITAL (night)
  const hMum = pg(HOSP.scene, 'mum', 0.1, -1.0, 0);

  // BEA'S HOUSE, day (door about to vanish) and dusk (restored)
  const sBea = clip(pg(HS.scene, 'bea', 0.35, 6.4, 0));
  const sOllie = clip(pg(HS.scene, 'ollie', 0.85, 6.6, 0), '#3E7CB8');
  const sNeigh = pg(HS.scene, 'neigh', 2.2, 10.6, 190);
  const HS_ALL = [sBea, sOllie];
  const setHouse = (h, { door = true, broken = false } = {}) => {
    h.door.visible = door;
    h.glass.visible = !broken; h.broke.visible = broken;
    h.bricks.forEach((b) => { b.visible = !broken; b.position.copy(b.userData.base); b.rotation.set(0, 0, 0); });
  };
  const hnBea = clip(pg(HN.scene, 'bea', 0.5, 1.9, 180));
  const hnOllie = clip(pg(HN.scene, 'ollie', 0.25, 1.0, 0), '#3E7CB8');
  const hnMum = pg(HN.scene, 'mum', 0.5, 4.2, 180);
  const HN_ALL = [hnBea, hnOllie, hnMum];

  // CLARA'S HALLWAY
  const clDad = pg(CLH.scene, 'claraDad', -0.6, -2.55, 8);
  const clClara = pg(CLH.scene, 'clara', 1.0, -2.05, -12);

  // MARCUS'S ONE ROOM
  const mSis = pg(MARC.scene, 'sis', 0.15, -1.72, 0);
  const mMum = pg(MARC.scene, 'mmum', -0.85, -2.4, 14);
  const mDad = pg(MARC.scene, 'mdad', 1.05, -2.5, -14);
  const mMarcus = pg(MARC.scene, 'marcus', -0.95, -1.15, 20);
  const mBro = pg(MARC.scene, 'brother', 0.95, -1.25, -18);
  const mPocket = box(0.17, 0.1, 0.03, '#D9A21C', 0.24, 0.615, -1.62, MARC.scene, 0.02);
  const mTooth = new THREE.Group(); MARC.scene.add(mTooth);
  box(0.05, 0.2, 0.045, '#3E9AD8', 0, 0, 0, mTooth, 0.02); box(0.08, 0.07, 0.055, '#F4F1E8', 0, 0.125, 0, mTooth, 0.02); box(0.09, 0.025, 0.06, '#FFFFFF', 0, 0.17, 0, mTooth, 0.012);
  mTooth.visible = false;
  const MARC_ALL = [mSis, mMum, mDad, mMarcus, mBro, mPocket, mTooth];

  // KITCHEN (pre-dawn)
  const kMum = pg(KIT.scene, 'mum', -2.95, -2.6, -90);

  // STREET (walk home, day) and STREET NIGHT (run home)
  const wBea = clip(pg(ST.scene, 'bea', -5.25, -6.4, 0));
  const wOllie = clip(pg(ST.scene, 'ollie', -4.72, -6.25, 0), '#3E7CB8');
  const rBea = clip(pg(STN.scene, 'bea', -5.25, -0.6, 0));
  const SHRINK = (() => {
    const sc = new THREE.Scene(); sc.background = new THREE.Color('#8EC4EC'); sc.environment = E.envMap; sc.environmentIntensity = 0.3;
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), mat({ color: '#7FA35A', roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0, 0); sc.add(gr);
    const g = new THREE.Group(); g.position.set(0, 0, -3.6); sc.add(g);
    box(3.4, 2.6, 2.6, mat({ map: brickTex('shBr', '#E0B58C', [2.66, 2.95]), roughness: 0.9 }), 0, 1.3, 0, g, 0.05);
    const sh = new THREE.Shape(); sh.moveTo(-1.95, 0); sh.lineTo(0, 1.4); sh.lineTo(1.95, 0); sh.closePath();
    const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.9, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: '#8A3F35', roughness: 0.8 })); rf.position.set(0, 2.6, -1.45); rf.castShadow = true; g.add(rf);
    box(0.7, 1.35, 0.08, '#2E5A52', 0, 0.675, 1.33, g, 0.04); box(0.6, 0.55, 0.06, '#9CCBEA', -0.95, 1.6, 1.32, g, 0.04); box(0.6, 0.55, 0.06, '#9CCBEA', 0.95, 1.6, 1.32, g, 0.04);
    box(0.36, 0.9, 0.36, '#8A4A3A', 0.9, 3.3, -0.6, g, 0.04);
    sc.add(new THREE.HemisphereLight('#DFF0FF', '#7A6A4E', 0.85));
    const sun = new THREE.DirectionalLight('#FFF3DC', 2.0); sun.position.set(4, 8, 7); sun.target.position.set(0, 1.3, -3.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -3, near: 0.5, far: 30 }); sun.shadow.bias = -0.0006; sc.add(sun, sun.target);
    return { scene: sc, house: g };
  })();

  // ---------------------------------------------------------------------------------------------------------
  //  OPENING â€” the rule (lines 0-9)
  // ---------------------------------------------------------------------------------------------------------

  // S00 â€” "In this town, the school canteen doesn't take money."
  { const st = cut(0);
    add({ id: 'S00', at: st, note: 'canteen wide: the counter, the till with its NO MONEY sign, the chalk debt wall behind, Okafor at the till; Bea, Clara and Ollie in the queue', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 15); CANT.winMat.color.set('#FFFFFF');
      const k = eo(clamp(lt / d));
      pStand(cOkafor, 0.55, -7.15, 4, STAND({ mood: 'neutral', armL: [28, 6], armR: [60, -6], look: [0.25, 0], blink: bio(t, 'cOkafor'), talk: 0.14 * Math.abs(Math.sin(t * 6.5)) }));
      pStand(cBea, -2.15, -5.25, 166, STAND({ mood: 'neutral', armL: [26, 60], armR: [26, 60], look: [0, -0.2], blink: bio(t, 0.3) }));
      pStand(cClara, -1.5, -5.4, 176, STAND({ mood: 'neutral', armL: POSE.down, armR: POSE.down, look: [0, -0.2], blink: bio(t, 0.6) }));
      pStand(cOllie, -0.6, -5.5, 180, STAND({ mood: 'neutral', armL: POSE.down, armR: POSE.down, look: [0, -0.4] }));
      pSit(cK1, 1.78, -0.04, -1.52, 0, SIT({ mood: 'happy', look: [0.2, 0] })); pSit(cK2, 2.82, -0.04, -1.52, 0, SIT({ mood: 'happy', look: [-0.2, 0] }));
      cK1Tray.visible = true; cK2Tray.visible = true;
      shoot(CANT.scene, V3(1.5, 1.56, -2.2), V3(1.2, 1.47, -2.0), V3(0.7, 1.56, -6.5), V3(0.62, 1.55, -6.55), k, { ...LOOKS.room, fov: 38 }, t);
      blit(); vignette2D(0.18, '10,14,18');
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.3, dur: 0.9 }); cue(st + 0.4, 'chirp', { gain: 0.28, dur: 1.3 }); }

  // S01 â€” "Whatever you can't pay for, it takes off your house."
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'close on the till: the NO MONEY sign, then tilt up to the chalk debt wall behind the counter', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 16); CANT.winMat.color.set('#FFFFFF');
      pStand(cOkafor, 0.55, -7.15, 4, STAND({ mood: 'neutral', armR: [62, -6], armL: [28, 6], look: [0.2, 0], blink: bio(t, 'cOkafor') }));
      const k = eio(clamp(lt / d));
      shoot(CANT.scene, V3(1.78, 1.5, -4.15), V3(1.62, 1.64, -3.85), V3(1.25, 1.46, -6.15), V3(1.45, 1.95, -8.4), k, { ...LOOKS.room, fov: 38 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.05, 'tock', { gain: 0.35 }); cue(Wd('takes', 1), 'pop', { gain: 0.35 }); }

  // S02 â€” "You find out at home time."
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'school gate at home time: the bell has gone, children spill through the open gate toward camera; Bea and Ollie come through together', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(GATE_ALL); const k = eo(clamp(lt / d)), kk = eio(clamp(lt / d));
      pStand(gBea, 0.15, lerp(1.4, 2.6, kk), 2, { legs: 'walk', phase: lt * 6.4, mood: 'happy', armL: POSE.forward, armR: POSE.forward, look: [0, 0], blink: bio(t, 'gBea') });
      pStand(gOllie, 0.62, lerp(1.1, 2.35, kk), 2, { legs: 'walk', phase: lt * 6.8 + 1, mood: 'neutral', armL: POSE.forward, armR: POSE.forward, look: [0, 0] });
      gKids.forEach((p, i) => { p.group.visible = true; p.at(-1.5 + i * 0.95, 0, lerp(-1.2, 1.5, clamp((lt + i * 0.2) / d))).turn(4 - i * 4); p.set({ legs: 'walk', phase: lt * 6.2 + i, mood: 'happy', blink: bio(t, i * 0.4), armL: POSE.forward, armR: POSE.forward }); });
      shoot(GATE.scene, V3(1.9, 2.2, 8.2), V3(1.1, 1.5, 6.2), V3(0, 1.35, 0.5), V3(0.1, 1.05, 1.8), k, { ...LOOKS.day, fov: 40 }, t);
      blit(); softSun(0.28, 0.84, 0.1);
    } });
    cue(st + 0.02, 'ding', { gain: 0.35 }); cue(st + 0.25, 'steps', { gain: 0.3, dur: 1.0 }); cue(st + 0.4, 'chirp', { gain: 0.25, dur: 1.0 }); }

  // S03 â€” "The dinner lady writes every debt on the wall behind her."
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'Okafor behind the counter, back half-turned, chalking a new row on the wall; slow push past the till toward the board', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 20); CANT.winMat.color.set('#FFFFFF');
      const k = eo(clamp(lt / d));
      cOkafor.hold('R', chalkA);
      pStand(cOkafor, -0.85, -8.2, 146, STAND({ mood: 'determined', armR: [148 + 8 * Math.sin(t * 9), -10 + 8 * Math.sin(t * 5)], armL: POSE.down, head: [0, -10, 0], look: [0, 0.2], blink: bio(t, 'cOkafor') }));
      shoot(CANT.scene, V3(0.75, 1.56, -4.05), V3(0.15, 1.5, -4.6), V3(-0.25, 1.9, -8.5), V3(-0.35, 2.0, -8.55), k, { ...LOOKS.room, fov: 32 }, t);
      blit(); vignette2D(0.18, '10,14,18');
    } });
    cue(st + 0.05, 'tock', { gain: 0.3 }); cue(Wd('writes', 3), 'slide', { gain: 0.3 }); cue(Wd('wall', 3), 'tock', { gain: 0.25 }); }

  // S04 â€” "When you pay, she rubs it off. All that's left is a white square."
  { const st = cut(4), trub = Wd('pay', 4) + 0.25, tws = Wd('white', 5);
    add({ id: 'S04', at: st, note: 'wall close-up: DANNY P. / 2 PUDDINGS is wiped away as the line says "rubs it off", leaving a clean white square; push in on the square', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      resetWall(0, false); wlCloth.visible = false;
      const k = eo(clamp(lt / d)), k2 = eio(clamp((t - tws + 0.25) / 0.9));
      const wiped = t >= trub;
      wlWall.rowChalk[1][0].visible = !wiped; wlWall.rowChalk[1][1].visible = !wiped;
      const ws = wlWall.rowWhite[1]; ws.visible = wiped;
      const pop = 1 + 0.35 * (1 - clamp((t - trub) / 0.3));
      ws.scale.setScalar(pop);
      shoot(WL, V3(-0.62, 2.98, 6.9), V3(-0.42, 2.9, 4.35), V3(-0.86, 2.86, 0), mix(V3(-0.86, 2.86, 0), V3(-0.33, 2.84, 0), k2), k * 0.4 + k2 * 0.6, { ...LOOKS.wall, fov: 34 }, t);
      blit(); vignette2D(0.2, '6,10,8');
    } });
    cue(st + 0.05, 'slide', { gain: 0.3 }); cue(trub, 'pop', { gain: 0.4 }); cue(tws, 'ding', { gain: 0.25 }); }

  // S05 â€” "One white square on that wall is older than the school. Someone's pencilled Rule 13 in the corner."
  { const st = cut(6), tpen = L(7) - 0.06;
    add({ id: 'S05', at: st, note: 'wall close-up drifting down to the old yellowed white square in the lower corner; push in as the pencilled Rule 13 comes up, camera creeping to its corner', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      resetWall(0); wlCloth.visible = false;
      const k = eo(clamp(lt / d)), k2 = eio(clamp((t - tpen) / 1.3));
      shoot(WL, V3(1.78, 1.78, 4.7), V3(1.34, 1.1, 3.32), V3(1.32, 1.18, 0), mix(V3(1.32, 1.18, 0), V3(1.35, 0.86, 0), k2), k * 0.5 + k2 * 0.5, { ...LOOKS.wall, fov: 32 }, t);
      blit(); vignette2D(0.22, '6,10,8');
      if (t > tpen + 0.5) sparkles2D(t, { x: 0.6, y: 0.55, n: 6, spread: 0.05, dy: 0.04, a: 0.4 * clamp((t - tpen - 0.5) / 0.6), seed: 9, col: '255,232,170' });
    } });
    cue(L(6), 'tock', { gain: 0.3 }); cue(tpen, 'slide', { gain: 0.25 }); }

  // S06 â€” "Nobody rubs that one off."
  { const st = cut(8);
    add({ id: 'S06', at: st, note: 'the old Rule 13 square: a wiping cloth drifts in from the right, hovers at the corner, then withdraws without touching it', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      resetWall(0); wlCloth.visible = true;
      const k = eo(clamp(lt / d));
      const kin = eio(clamp(lt / 0.45)), kout = eio(clamp((lt - 0.62) / 0.5));
      wlCloth.position.set(lerp(2.7, 1.86, kin) + kout * 1.15, 0.87 + 0.04 * Math.sin(lt * 11), 0.1);
      shoot(WL, V3(1.46, 1.16, 3.3), V3(1.4, 1.02, 3.12), V3(1.33, 0.87, 0), V3(1.3, 0.86, 0), k, { ...LOOKS.wall, fov: 32 }, t);
      blit(); vignette2D(0.22, '6,10,8');
    } });
    cue(st + 0.08, 'whoosh', { gain: 0.2, dur: 0.5 }); }

  // S07 â€” "That's the rule."
  { const st = cut(9);
    add({ id: 'S07', at: st, note: 'the wall in one slow pull-back: the old square with Rule 13 in the corner, OLLIE\'s five chalk rows above it, the whole board of debts', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      resetWall(0); wlCloth.visible = false;
      const k = eio(clamp(lt / d));
      shoot(WL, V3(1.5, 1.12, 3.9), V3(1.3, 1.45, 5.4), V3(1.25, 0.9, 0), V3(1.15, 1.65, 0), k, { ...LOOKS.wall, fov: 34 }, t);
      blit(); vignette2D(0.2, '6,10,8');
    } });
    cue(st + 0.05, 'tock', { gain: 0.4 }); }

  // ---------------------------------------------------------------------------------------------------------
  //  EXAMPLES â€” Clara, Marcus (lines 10-17)
  // ---------------------------------------------------------------------------------------------------------

  // S08 â€” "Clara in my class never has money for chips."
  { const st = cut(10);
    add({ id: 'S08', at: st, note: 'table 1: Clara sits with an empty plate and turns out her pockets, worried; Bea beside her; two kids eating behind them', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 35); CANT.winMat.color.set('#FFFFFF');
      const k = eo(clamp(lt / d)), kp = eio(clamp(lt / 1.0));
      cEmptyTray.visible = true;
      pSit(cClara, -2.82, -0.04, -4.02, 0, SIT({ mood: 'sad', armL: [34 + 26 * kp, -8 - 26 * kp], armR: [34 + 26 * kp, 8 + 26 * kp], look: [0, 0.4], blink: bio(t, 'cClara'), head: [0, 8, -4 + 6 * Math.sin(lt * 3)] }));
      pSit(cBea, -1.78, -0.04, -4.02, 0, SIT({ mood: 'worried', armL: [50, -6], armR: [50, 8], look: [-0.4, 0.1], blink: bio(t, 0.4) }));
      pSit(cK1, 1.78, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [58, -4], armR: [70, 10], look: [0, 0.2], blink: bio(t, 'cK1') })); pSit(cK2, 2.82, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [56, -6], armR: [64, 8], look: [0, 0.2] }));
      cK1Tray.visible = true; cK2Tray.visible = true;
      shoot(CANT.scene, V3(-1.0, 1.44, -0.55), V3(-1.72, 1.2, -1.6), V3(-2.68, 0.98, -3.95), V3(-2.74, 0.96, -3.96), k, { ...LOOKS.room, fov: 34 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.05, 'chirp', { gain: 0.25, dur: 1.0 }); cue(Wd('never', 10), 'pop', { gain: 0.25 }); }

  // S09 â€” "Last Monday she got four chips and paid for none."
  { const st = cut(11), tf = Wd('four', 11), tn = Wd('none', 11);
    add({ id: 'S09', at: st, note: 'close-up: Clara\'s tray with exactly four chips in front of her; as "paid for none" lands, tilt up to her worried face', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 36); CANT.winMat.color.set('#FFFFFF');
      cClaraTray.visible = true;
      const k = eo(clamp(lt / d)), kt = eio(clamp((t - tn + 0.15) / 0.6));
      pSit(cClara, -2.82, -0.04, -4.02, 0, SIT({ mood: 'worried', armL: [64, -10], armR: [64, 10], look: [0, 0.3], blink: bio(t, 'cClara') }));
      shoot(CANT.scene, V3(-1.9, 1.32, -2.25), V3(-2.42, 1.16, -2.92), V3(-2.66, 0.9, -3.5), mix(V3(-2.66, 0.9, -3.5), V3(-2.7, 1.02, -3.98), kt), k * 0.55 + kt * 0.45, { ...LOOKS.room, fov: 36 }, t);
      blit();
      if (t > tf - 0.1 && t < tf + 0.7) sparkles2D(t, { x: 0.47, y: 0.52, n: 7, spread: 0.09, dy: 0.07, a: 0.6 * clamp((t - tf + 0.1) / 0.2), seed: 5, col: '255,214,120' });
    } });
    cue(st + 0.05, 'slide', { gain: 0.25 }); cue(tf, 'pop', { gain: 0.35 }); cue(Wd('none', 11), 'tock', { gain: 0.3 }); }

  // S10 â€” "She got home and there were four tiles missing from her roof."
  { const st = cut(12), tm = Wd('missing', 12);
    add({ id: 'S10', at: st, note: 'Clara\'s roof against the sky: four tiles are gone, dark holes in the tiles; light rain starts; slow push in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      const k = eo(clamp(lt / d));
      shoot(RF.scene, V3(0.7, 3.3, 6.6), V3(0.25, 4.25, 4.9), V3(0, 4.25, -1.5), V3(0, 4.7, -2.1), k, { ...LOOKS.day, fov: 38 }, t);
      blit(); softSun(0.2, 0.78, 0.08); puffs2D(t, { x: 0.2, y: 0.25, n: 5, a: 0.4, spread: 0.16, rise: 0.05, col: '255,255,255', seed: 3 });
      rain2D(t, { x0: 0.05, y0: 0.08, x1: 0.95, y1: 0.7, n: 50, a: 0.45 * clamp((t - tm + 0.3) / 0.5) });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.25, dur: 0.6 }); cue(tm, 'rain', { gain: 0.4, dur: 1.6 }); }

  // S11 â€” "Her dad couldn't work out where the rain was getting in."
  { const st = cut(13);
    add({ id: 'S11', at: st, note: 'Clara\'s hallway: rain drips through the ceiling into a bucket; her dad scratches his head staring up at the ceiling, Clara holding the bucket, baffled', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      const k = eo(clamp(lt / d));
      pStand(clDad, -0.62, -2.55, 8, STAND({ mood: 'worried', armR: [140, -24], armL: POSE.hips, head: [-6, -24, 4], look: [0, -0.8], blink: bio(t, 'clDad') }));
      pStand(clClara, 0.86, -2.1, -10, STAND({ mood: 'worried', armL: [40, -6], armR: [86 + 5 * Math.sin(t * 8), 10], head: [4, 6, -6], look: [0, 0.4], blink: bio(t, 0.5) }));
      shoot(CLH.sc, V3(2.3, 1.55, 2.9), V3(1.6, 1.36, 1.5), V3(-0.15, 1.3, -2.45), V3(0.05, 1.26, -2.45), k, { ...LOOKS.room, fov: 40 }, t);
      blit();
      rain2D(t, { x0: 0.51, y0: 0.02, x1: 0.73, y1: 0.69, n: 26, a: 0.75 });
      // ripples in the bucket
      for (let i = 0; i < 3; i++) { const ph = ((t * 1.8 + i / 3) % 1); ctx.save(); ctx.strokeStyle = `rgba(190,225,250,${(0.6 * (1 - ph)).toFixed(3)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(W * 0.62, H * 0.705, 14 + 70 * ph, 5 + 18 * ph, 0, 0, 7); ctx.stroke(); ctx.restore(); }
      vignette2D(0.2, '10,14,22');
    } });
    cue(st + 0.05, 'rain', { gain: 0.45, dur: 1.9 }); cue(Wd('rain', 13), 'plop', { gain: 0.45 }); }

  // S12 â€” "Marcus Odey owed the canteen for a whole month."
  { const st = cut(14);
    add({ id: 'S12', at: st, note: 'wall close-up: MARCUS ODEY / 30 DAYS on the top row of the chalk debt wall; slow push in on the row', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      resetWall(0); wlCloth.visible = false;
      const k = eo(clamp(lt / d));
      shoot(WL, V3(-1.88, 3.3, 8.7), V3(-1.85, 3.15, 7.95), V3(-1.85, 3.08, 0), V3(-1.85, 3.08, 0), k, { ...LOOKS.wall, fov: 32 }, t);
      blit(); vignette2D(0.2, '6,10,8');
    } });
    cue(st + 0.02, 'tock', { gain: 0.3 }); cue(Wd('whole', 14), 'tock', { gain: 0.35 }); }

  // S13 â€” "His house shrank to one room."
  { const st = cut(15), tsh = Wd('shrank', 15);
    add({ id: 'S13', at: st, note: 'a little house on its lawn squeezes inward with a wobble and a puff of dust until it is one tiny room', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      const k = eo(clamp(lt / d)), ks = eio(clamp((t - tsh + 0.18) / 1.1));
      SHRINK.house.scale.set(lerp(1, 0.42, ks), lerp(1, 0.62, ks), lerp(1, 0.62, ks));
      SHRINK.house.position.y = 0.04 * Math.sin(ks * 22) * (1 - ks);
      shoot(SHRINK.scene, V3(1.6, 1.75, 5.4), V3(1.1, 1.35, 4.4), V3(0, 1.3, -3.4), V3(0, 1.05, -3.5), k, { ...LOOKS.day, fov: 38 }, t);
      blit(); puffs2D(t, { x: 0.5, y: 0.6, n: 12, a: 0.55 * clamp((t - tsh + 0.3) / 0.5), spread: 0.2, rise: 0.1, col: '228,214,186', seed: 4 });
    } });
    cue(st + 0.05, 'rumble', { gain: 0.42, dur: 1.3 }); cue(tsh + 0.5, 'thud', { gain: 0.4 }); }

  // S14 â€” "His family share one chair."
  { const st = cut(16);
    add({ id: 'S14', at: st, note: 'Marcus\'s one room: the whole family of five crowded around a single wooden chair; his little sister sits in it, the rest stand', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      const k = eo(clamp(lt / d));
      pSit(mSis, 0.15, 0.14, -1.72, 0, SIT({ mood: 'neutral', armL: [48, -6], armR: [48, 8], look: [0, 0], blink: bio(t, 'mSis') }));
      pStand(mMum, -0.2, -2.85, 5, STAND({ mood: 'sad', armL: POSE.down, armR: [28, 6], look: [0.1, 0.2], blink: bio(t, 0.3) }));
      pStand(mDad, 0.62, -2.9, -5, STAND({ mood: 'sad', armL: POSE.down, armR: POSE.down, look: [-0.1, 0.2], blink: bio(t, 0.6) }));
      pStand(mMarcus, -0.62, -2.0, 16, STAND({ mood: 'sad', armL: POSE.down, armR: POSE.down, look: [0.3, 0.1], blink: bio(t, 0.2) }));
      pStand(mBro, 0.9, -2.08, -16, STAND({ mood: 'sad', armL: POSE.down, armR: POSE.down, look: [-0.3, 0.1], blink: bio(t, 0.8) }));
      shoot(MARC.sc, V3(0.12, 1.6, 2.0), V3(0.05, 1.3, 1.4), V3(0.1, 1.0, -2.0), V3(0.08, 0.98, -2.0), k, { ...LOOKS.room, fov: 54 }, t);
      blit(); vignette2D(0.26, '8,8,14');
    } });
    cue(st + 0.25, 'tock', { gain: 0.3 }); cue(Wd('one', 16), 'pop', { gain: 0.35 }); }

  // S15 â€” "His little sister carries her toothbrush in her coat."
  { const st = cut(17), tt = Wd('toothbrush', 17);
    add({ id: 'S15', at: st, note: 'close on Marcus\'s little sister in the chair: she pulls a blue toothbrush out of her coat pocket and holds it up with a proud grin', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      const k = eo(clamp(lt / d)), kt = eio(clamp((t - tt + 0.12) / 0.45));
      mPocket.visible = true; mTooth.visible = t >= tt - 0.12;
      mTooth.position.set(0.32 - 0.04 * kt, 0.68 + 0.1 * kt, -1.56 + 0.12 * kt); mTooth.rotation.z = -0.25 - 0.25 * kt;
      pSit(mSis, 0.15, 0.14, -1.72, 0, SIT({ mood: kt > 0.5 ? 'grin' : 'happy', armL: [48, -6], armR: [48 + 46 * kt, 8 - 10 * kt], look: [0, -0.1], blink: bio(t, 'mSis') }));
      mMum.at(-0.2, 0, -2.85).turn(5).set(STAND({ mood: 'sad', blink: bio(t, 'mMum') })); mDad.at(0.62, 0, -2.9).turn(-5).set(STAND({ mood: 'sad', blink: bio(t, 'mDad') })); mMarcus.at(-0.62, 0, -2.0).turn(16).set(STAND({ mood: 'sad', blink: bio(t, 'mMarcus') })); mBro.at(0.9, 0, -2.08).turn(-16).set(STAND({ mood: 'sad', blink: bio(t, 'mBro') }));
      shoot(MARC.sc, V3(0.62, 1.06, 0.78), V3(0.44, 0.95, 0.12), V3(0.32, 0.8, -1.72), V3(0.33, 0.82, -1.72), k, { ...LOOKS.room, fov: 34 }, t);
      blit();
      if (t > tt + 0.15) sparkles2D(t, { x: 0.6, y: 0.48, n: 8, spread: 0.06, dy: 0.06, a: 0.55 * clamp((t - tt - 0.15) / 0.3), seed: 6, col: '190,230,255' });
      vignette2D(0.24, '8,8,14');
    } });
    cue(st + 0.05, 'slide', { gain: 0.25 }); cue(tt, 'pop', { gain: 0.4 }); cue(tt + 0.1, 'ding', { gain: 0.2 }); }

  // ---------------------------------------------------------------------------------------------------------
  //  THE TURN â€” Bea, Ollie, Mum (lines 18-23)
  // ---------------------------------------------------------------------------------------------------------

  // S16 â€” "But me?"
  { const st = cut(18), tm = Wd('me', 18);
    add({ id: 'S16', at: st, note: 'the school gate: Bea stops, turns square to camera with one eyebrow up, half a smile - "But me?"; snap push-in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(GATE_ALL); const k = eo(clamp(lt / d));
      pStand(gBea, 0.3, 2.2, 0, STAND({ mood: t > tm ? 'smug' : 'neutral', armL: [30, -8], armR: [30, 8], head: [0, 0, t > tm ? 5 : 0], look: [0, 0], blink: bio(t, 'gBea'), talk: t > tm - 0.05 ? talk(t) : 0 }));
      shoot(GATE.scene, V3(0.55, 1.3, 5.9), V3(0.36, 1.17, 4.55), V3(0.3, 1.1, 2.2), V3(0.3, 1.1, 2.2), k, { ...LOOKS.day, fov: 32 }, t);
      blit(); softSun(0.22, 0.84, 0.1);
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.3, dur: 0.5 }); cue(tm, 'heartbeat', { gain: 0.5 }); }

  // S17 â€” "I'm Bea. I'm eleven. Year Seven."
  { const st = cut(19);
    add({ id: 'S17', at: st, note: 'Bea front and centre at the gate: she waves hello, then hooks her thumbs into her backpack straps; TOWN SCHOOL behind her', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(GATE_ALL); const k = eo(clamp(lt / d)), tw = Wd('eleven', 19);
      const wave = eio(clamp((lt - 0.1) / 0.3)) * (1 - eio(clamp((t - tw + 0.05) / 0.3)));
      pStand(gBea, 0.3, 2.2, 0, STAND({ mood: 'happy', armR: [lerp(30, 150 + 12 * Math.sin(t * 9), wave), lerp(8, 18, wave)], armL: [30, -8], head: [0, 0, 3], look: [0, 0], blink: bio(t, 'gBea'), talk: say(19, t) }));
      shoot(GATE.scene, V3(0.95, 1.36, 6.3), V3(0.5, 1.2, 5.2), V3(0.3, 1.05, 2.2), V3(0.3, 1.08, 2.2), k, { ...LOOKS.day, fov: 34 }, t);
      blit(); softSun(0.24, 0.84, 0.1);
    } });
    cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + 0.25, 'chirp', { gain: 0.25, dur: 1.0 }); cue(Wd('eleven', 19), 'tock', { gain: 0.25 }); }

  // S18 â€” "I've got a little brother. Ollie. He's seven."
  { const st = cut(20), to = Wd('Ollie', 20);
    add({ id: 'S18', at: st, note: 'two-shot at the gate: Bea points a thumb at Ollie, who waves shyly with his too-long sleeve; the school behind them', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(GATE_ALL); const k = eo(clamp(lt / d));
      pStand(gBea, 0.06, 2.3, 4, STAND({ mood: 'happy', armL: [30, -8], armR: [30, 34], look: [0.3, 0.05], blink: bio(t, 'gBea'), talk: say(20, t) }));
      pStand(gOllie, 0.84, 2.6, -4, STAND({ mood: t > to ? 'happy' : 'neutral', armL: POSE.down, armR: [t > to ? 128 + 12 * Math.sin(t * 8) : POSE.down[0], t > to ? 16 : 6], look: [0.25, 0.05], blink: bio(t, 0.4) }));
      shoot(GATE.scene, V3(0.95, 1.28, 5.9), V3(0.55, 1.16, 5.0), V3(0.48, 0.95, 2.4), V3(0.48, 0.95, 2.4), k, { ...LOOKS.day, fov: 36 }, t);
      blit(); softSun(0.22, 0.84, 0.1);
      if (t > to + 0.15) sparkles2D(t, { x: 0.62, y: 0.44, n: 6, spread: 0.06, dy: 0.05, a: 0.45 * clamp((t - to - 0.15) / 0.3), seed: 4, col: '255,232,170' });
    } });
    cue(st + 0.03, 'chirp', { gain: 0.22, dur: 0.9 }); cue(to, 'pop', { gain: 0.35 }); }

  // S19 â€” "Mum works nights at the hospital."
  { const st = cut(21);
    add({ id: 'S19', at: st, note: 'night: TOWN HOSPITAL with its lit windows and 7:00 on the clock; Mum in her dark coat walks out of the glowing doors, tired', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      const k = eo(clamp(lt / d));
      pStand(hMum, 0.1, lerp(-1.1, -0.2, k), 0, { legs: 'walk', phase: lt * 5.2, mood: 'sleepy', armL: POSE.down, armR: [12, 8], look: [0, 0], blink: 0, lean: 3 });
      shoot(HOSP.scene, V3(1.35, 1.5, 6.8), V3(0.9, 1.32, 5.5), V3(0.2, 1.45, -1.0), V3(0.12, 1.32, -0.6), k, { ...LOOKS.night, fov: 46 }, t);
      blit(); cold2D(0.16);
    } });
    cue(st + 0.03, 'whoosh', { gain: 0.28, dur: 0.8 }); cue(st + 0.3, 'steps', { gain: 0.24, dur: 1.0 }); }

  // S20 â€” "She leaves before we wake up."
  { const st = cut(22), tl = Wd('leaves', 22);
    add({ id: 'S20', at: st, note: 'pre-dawn kitchen: two bowls set out on the table; the camera pans left to Mum at the side door in her coat, looking back over her shoulder before she goes', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.35 });
      KIT.clock.userData.set(5, 40); KIT.skyMat.color.set('#16203C'); KIT.lamp.intensity = 9;
      const k = eo(clamp(lt / d)), kp = eio(clamp((t - tl + 0.2) / 0.75));
      pStand(kMum, -2.92, -2.6, -90, STAND({ mood: t > tl ? 'sad' : 'sleepy', armR: [78, 0], armL: POSE.down, head: [48, 0, 0], look: [0.4, 0], blink: bio(t, 'kMum'), bob: 0.02 }));
      shoot(KIT.sc, V3(1.85, 1.32, 1.0), V3(1.05, 1.2, 0.15), V3(-0.5, 0.95, -3.7), mix(V3(-0.5, 0.95, -3.7), V3(-2.78, 1.12, -2.62), kp), k * 0.35 + kp * 0.65, { ...LOOKS.room, fov: 40 }, t);
      blit(); vignette2D(0.32, '6,8,16');
    } });
    cue(st + 0.02, 'slide', { gain: 0.22 }); cue(tl, 'tock', { gain: 0.3 }); cue(tl + 0.1, 'heartbeat', { gain: 0.25 }); }

  // S21 â€” "So I get Ollie to school. And I get him fed."
  { const st = cut(23);
    add({ id: 'S21', at: st, note: 'morning at the school gate: Bea walks Ollie in with their hands linked and backpacks on, both leaning into the walk', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.2 });
      hide(GATE_ALL); const k = eo(clamp(lt / d)), z = lerp(4.4, 3.15, k);
      pStand(gBea, -0.27, z, 3, { legs: 'walk', phase: lt * 6.2, mood: 'determined', armL: [22, -30], armR: [34, 8], look: [0.2, 0], blink: bio(t, 'gBea'), bob: 0 });
      pStand(gOllie, 0.26, z + 0.08, 3, { legs: 'walk', phase: lt * 6.2 + 1.1, mood: 'neutral', armR: [22, 30], armL: [34, -8], look: [0, 0], blink: bio(t, 0.4), armL2: 0 });
      shoot(GATE.scene, V3(0.7, 1.5, 7.3), V3(0.3, 1.24, 5.8), V3(0, 1.0, 3.4), V3(0, 1.0, 3.2), k, { ...LOOKS.day, fov: 38 }, t);
      blit(); softSun(0.24, 0.84, 0.1);
      // a hand-linked look: a tiny 2D highlight line is unnecessary; the two arms meet between them
    } });
    cue(st + 0.03, 'steps', { gain: 0.3, dur: 1.2 }); cue(st + 0.3, 'birds', { gain: 0.22, dur: 1.4 }); }

  // S22 â€” "Since half term, Ollie cries at lunchtime."
  { const st = cut(24);
    add({ id: 'S22', at: st, note: 'table 1 at lunchtime: Ollie sits in front of a full tray of fish pie and peas, crying; Bea pats his back; two kids eat noisily at the next table', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 30); CANT.winMat.color.set('#FFFFFF');
      cOllieTray.visible = true;
      pSit(cOllie, -2.82, 0.055, -4.02, 0, SIT({ mood: 'cry', tears: 1, tearPh: (t * 1.4) % 1, armL: [50, -8], armR: [50, 8], look: [0, 0.35], head: [0, 6, 0], blink: 0 }));
      pSit(cBea, -1.78, -0.04, -4.02, 0, SIT({ mood: 'worried', armL: [50, -6], armR: [62 + 8 * Math.sin(t * 6), -16], look: [-0.55, 0.1], blink: bio(t, 'cBea') }));
      pSit(cK1, 1.78, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [56, -6], armR: [60 + 22 * Math.abs(Math.sin(t * 5)), 8], look: [0, 0.2], blink: bio(t, 'cK1') }));
      pSit(cK2, 2.82, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [56, -6], armR: [58 + 18 * Math.abs(Math.sin(t * 5 + 1)), 8], look: [0, 0.2] }));
      cK1Tray.visible = true; cK2Tray.visible = true;
      shoot(CANT.scene, V3(-1.05, 1.4, -0.55), V3(-1.6, 1.2, -1.5), V3(-2.42, 0.94, -3.98), V3(-2.52, 0.94, -4.0), eo(clamp(lt / d)), { ...LOOKS.room, fov: 36 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.03, 'chirp', { gain: 0.32, dur: 1.4 }); cue(st + 0.2, 'heartbeat', { gain: 0.28 }); }

  // S23 â€” "Every lunchtime. Every single day."
  { const st = cut(25);
    add({ id: 'S23', at: st, note: 'same table: Ollie still crying, Bea pulls him close with an arm round his shoulders; a MON-FRI strip spins through the week at the top of frame', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 31); CANT.winMat.color.set('#FFFFFF');
      cOllieTray.visible = true;
      pSit(cOllie, -2.82, 0.055, -4.02, 0, SIT({ mood: 'cry', tears: 1, tearPh: (t * 1.5) % 1, armL: [56, 6], armR: [56, -6], look: [0, 0.4], head: [0, 8, 0], blink: 0 }));
      pSit(cBea, -1.78, -0.04, -4.02, 0, SIT({ mood: 'sad', armL: [50, -6], armR: [74, -30], look: [-0.6, 0.15], blink: bio(t, 'cBea'), lean: 6 }));
      pSit(cK1, 1.78, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [56, -6], armR: [60 + 22 * Math.abs(Math.sin(t * 5)), 8], look: [0, 0.2], blink: bio(t, 'cK1') }));
      pSit(cK2, 2.82, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [56, -6], armR: [58 + 18 * Math.abs(Math.sin(t * 5 + 1)), 8], look: [0, 0.2] }));
      cK1Tray.visible = true; cK2Tray.visible = true;
      shoot(CANT.scene, V3(-0.85, 1.42, -0.3), V3(-1.3, 1.22, -1.15), V3(-2.45, 0.95, -3.98), V3(-2.52, 0.94, -4.0), eo(clamp(lt / d)), { ...LOOKS.room, fov: 36 }, t);
      blit(); dayTicker(t, st + 0.2, 4); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.05, 'tock', { gain: 0.3 }); cue(st + 0.35, 'chirp', { gain: 0.25, dur: 1.0 }); }

  // S24 â€” "He doesn't like the noise. Or the fish pie."
  { const st = cut(26), tf = Wd('fish', 26);
    add({ id: 'S24', at: st, note: 'close on Ollie\'s tray: grey fish pie and bright peas, steam curling up; as "Or the fish pie" lands the camera tilts up to his crying face', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 32); CANT.winMat.color.set('#FFFFFF');
      cOllieTray.visible = true;
      const k = eo(clamp(lt / d)), kt = eio(clamp((t - tf + 0.2) / 0.65));
      pSit(cOllie, -2.82, 0.055, -4.02, 0, SIT({ mood: 'cry', tears: 1, tearPh: (t * 1.4) % 1, armL: [50, -8], armR: [50, 8], look: [0, 0.5], head: [5 * Math.sin(t * 8), 8, 0], blink: 0 }));
      shoot(CANT.scene, V3(-1.8, 1.3, -1.9), V3(-2.3, 1.1, -2.75), V3(-2.62, 0.86, -3.52), mix(V3(-2.62, 0.86, -3.52), V3(-2.62, 0.98, -3.98), kt), k * 0.5 + kt * 0.5, { ...LOOKS.room, fov: 34 }, t);
      blit(); puffs2D(t, { x: 0.48, y: 0.5, n: 8, a: 0.34, spread: 0.1, rise: 0.13, seed: 2, col: '236,236,230' }); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.03, 'chirp', { gain: 0.28, dur: 1.2 }); cue(tf, 'pop', { gain: 0.32 }); }

  // S25 â€” "He leaves his whole tray. Fish pie. Peas. The lot."
  { const st = cut(27);
    add({ id: 'S25', at: st, note: 'Ollie slides off his chair and walks out of frame left, leaving his whole tray untouched on table 1; Bea watches him go', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 33); CANT.winMat.color.set('#FFFFFF');
      cOllieTray.visible = true;
      const k = eio(clamp((lt - 0.3) / 1.35)), kw = eo(clamp(lt / d));
      if (k <= 0.001) pSit(cOllie, -2.82, 0.055, -4.02, 0, SIT({ mood: 'cry', tears: 1, tearPh: (t * 1.4) % 1, armL: [50, -8], armR: [50, 8], look: [0, 0.4], blink: 0 }));
      else pStand(cOllie, lerp(-2.82, -4.45, k), lerp(-4.02, -3.25, k), lerp(0, -72, k), { legs: 'walk', phase: lt * 6.6, mood: 'sad', tears: 1, tearPh: (t * 1.4) % 1, armL: POSE.down, armR: POSE.down, look: [0, 0], blink: 0 });
      pSit(cBea, -1.78, -0.04, -4.02, 0, SIT({ mood: 'worried', armL: [50, -6], armR: [60, -14], look: [-0.6, 0.1], head: [-14, 4, 0], blink: bio(t, 'cBea') }));
      pSit(cK1, 1.78, -0.04, -1.52, 0, SIT({ mood: 'happy', look: [0, 0.2] })); pSit(cK2, 2.82, -0.04, -1.52, 0, SIT({ mood: 'happy', look: [0, 0.2] }));
      cK1Tray.visible = true; cK2Tray.visible = true;
      shoot(CANT.scene, V3(-1.05, 1.36, -0.85), V3(-1.45, 1.12, -1.95), V3(-2.45, 0.9, -3.6), V3(-2.62, 0.86, -3.52), kw, { ...LOOKS.room, fov: 36 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.35, 'steps', { gain: 0.28, dur: 1.1 }); cue(Wd('leaves', 27), 'slide', { gain: 0.22 }); cue(Wd('lot', 27), 'pop', { gain: 0.25 }); }

  // S26 â€” "It goes in the bin."
  { const st = cut(28), tb = Wd('bin', 28);
    add({ id: 'S26', at: st, note: 'a full tray tips over the rim of the grey bin and the whole lunch slides in with a clang', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 34); CANT.winMat.color.set('#FFFFFF');
      const k = eo(clamp(lt / d)), kt = eio(clamp((lt - 0.06) / 0.62));
      cBinTray.visible = true;
      cBinTray.position.set(-2.95 + 0.3 * kt, 0.96 - 0.06 * kt, -5.06 + 0.26 * kt);
      cBinTray.rotation.z = -1.2 * kt; cBinTray.rotation.x = 0.28 * kt;
      if (cBinTray.children[1]) cBinTray.children[1].visible = kt < 0.52;
      shoot(CANT.scene, V3(-1.55, 1.34, -3.3), V3(-2.0, 1.04, -4.2), V3(-2.95, 0.8, -5.06), V3(-2.98, 0.76, -5.06), k, { ...LOOKS.room, fov: 32 }, t);
      blit(); puffs2D(t, { x: 0.44, y: 0.52, n: 8, a: 0.34 * clamp((t - tb + 0.2) / 0.2), spread: 0.1, rise: 0.12, seed: 8, col: '214,206,190' }); vignette2D(0.18, '10,14,18');
    } });
    cue(st + 0.05, 'slide', { gain: 0.25 }); cue(tb - 0.05, 'slam', { gain: 0.42 }); cue(tb + 0.1, 'thud', { gain: 0.3 }); }

  // ---------------------------------------------------------------------------------------------------------
  //  FRIDAY â€” called to the till (lines 29-35)
  // ---------------------------------------------------------------------------------------------------------

  // S27 â€” "Friday, the dinner lady calls me to the till."
  { const st = cut(29), tc = Wd('calls', 29);
    add({ id: 'S27', at: st, note: 'the canteen after lunch: Okafor at the till waves Bea over with two fingers; Bea walks up the aisle toward the counter, back to camera', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 50); CANT.winMat.color.set('#FFFFFF');
      const k = eo(clamp(lt / d)), kw = eio(clamp(lt / 1.4));
      pStand(cOkafor, 0.55, -7.15, 4, STAND({ mood: 'neutral', armR: [tc - 0.2 < t ? 120 + 12 * Math.sin(t * 10) : 60, -10], armL: [28, 6], look: [-0.3, 0], blink: bio(t, 'cOkafor'), talk: 0 }));
      pStand(cBea, lerp(-1.05, -0.5, kw), lerp(-3.5, -4.95, kw), 180, { legs: 'walk', phase: lt * 6.2, mood: 'worried', armL: POSE.down, armR: POSE.down, look: [0, 0] });
      shoot(CANT.scene, V3(2.35, 1.6, -1.6), V3(1.45, 1.34, -2.8), V3(0.15, 1.35, -6.35), V3(0.1, 1.38, -6.5), k, { ...LOOKS.room, fov: 36 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.05, 'tock', { gain: 0.3 }); cue(st + 0.2, 'steps', { gain: 0.26, dur: 1.3 }); cue(tc, 'pop', { gain: 0.32 }); }

  // S28 â€” "She's got a stub of chalk in her hand. She points it at the wall."
  { const st = cut(30), tch = Wd('chalk', 30), tp = Wd('points', 30);
    add({ id: 'S28', at: st, note: 'Okafor behind the till lifts a stub of chalk, then points it up at the debt wall; the camera follows her chalk to the board', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 51); CANT.winMat.color.set('#FFFFFF');
      const k = eo(clamp(lt / d)), kp = eio(clamp((t - tp + 0.12) / 0.8)), kc = eio(clamp((t - tch + 0.15) / 0.5));
      cOkafor.hold('R', chalkA);
      pStand(cOkafor, 0.55, -7.15, lerp(4, 34, kp), STAND({ mood: 'neutral', armR: [lerp(40, 118, kc) + 32 * kp, lerp(-2, -8, kc) + 8 * kp], armL: [28, 6], head: [-8 * kp, 0, 0], look: [0.2, 0], blink: bio(t, 'cOkafor') }));
      shoot(CANT.scene, V3(1.05, 1.5, -5.0), V3(-0.25, 1.56, -4.25), V3(0.55, 1.46, -6.95), mix(V3(0.55, 1.46, -6.95), V3(0.85, 1.95, -8.45), kp), k * 0.35 + kp * 0.65, { ...LOOKS.room, fov: 32 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.03, 'slide', { gain: 0.25 }); cue(tch, 'pop', { gain: 0.35 }); cue(tp, 'whoosh', { gain: 0.25, dur: 0.5 }); }

  // S29 â€” "Five rows. All under one name. OLLIE."
  { const st = cut(31), tf = Wd('Five', 31), to = Wd('OLLIE', 31);
    add({ id: 'S29', at: st, note: 'wall close-up: the name OLLIE over five chalk rows - MON TUE WED THU FRI, one lunch each - each row flashing as she counts them, then push on the name', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      resetWall(0); wlCloth.visible = false;
      for (let i = 0; i < 5; i++) { const lit = clamp(1 - Math.abs((t - (tf + 0.12 + i * 0.2)) / 0.16)); wlWall.rowsChalk[2 * i].material.emissiveIntensity = 0.34 + 1.1 * lit; wlWall.rowsChalk[2 * i + 1].material.emissiveIntensity = 0.34 + 1.1 * lit; }
      const k = eo(clamp(lt / d)), ku = eio(clamp((t - to + 0.2) / 0.55));
      shoot(WL, V3(1.5, 2.72, 5.0), V3(1.24, 2.5, 3.45), V3(1.25, 2.45, 0), mix(V3(1.25, 2.45, 0), V3(1.18, 2.72, 0), ku), k * 0.6 + ku * 0.4, { ...LOOKS.wall, fov: 34 }, t);
      blit(); vignette2D(0.2, '6,10,8');
    } });
    cue(st + 0.02, 'tock', { gain: 0.32 }); cue(to, 'pop', { gain: 0.4 }); }

  // S30 â€” "That's a week of lunches, love," she says.
  { const st = cut(32);
    add({ id: 'S30', at: st, note: 'close-up on Okafor behind the counter: chalk in hand at her side, head tilted toward Bea, kind but firm; slow push-in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 52); CANT.winMat.color.set('#FFFFFF');
      cOkafor.hold('R', chalkA);
      pStand(cOkafor, 0.5, -7.15, 0, STAND({ mood: 'neutral', armR: [42, 2], armL: [26, 6], head: [-15, 2, -3], look: [-0.4, 0.02], blink: bio(t, 0.2), talk: say(32, t) }));
      shoot(CANT.scene, V3(0.4, 1.5, -5.1), V3(0.5, 1.45, -5.5), V3(0.5, 1.42, -7.15), V3(0.5, 1.42, -7.12), eo(clamp(lt / d)), { ...LOOKS.room, fov: 30 }, t);
      blit(); vignette2D(0.18, '10,14,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.25 }); cue(Wd('week', 32), 'tock', { gain: 0.25 }); }

  // S31 â€” "I haven't got any money," I say.
  { const st = cut(33);
    add({ id: 'S31', at: st, note: 'reverse close-up on Bea in front of the counter, hands tight on her backpack straps, eyes wide and worried', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 53); CANT.winMat.color.set('#FFFFFF');
      pStand(cBea, -0.52, -5.28, 157, STAND({ mood: 'worried', armL: [30, -10], armR: [30, 10], look: [0.2, 0.08], head: [0, 3, 0], blink: bio(t, 0.5), talk: say(33, t) }));
      shoot(CANT.scene, V3(0.2, 1.42, -7.3), V3(0.08, 1.36, -6.88), V3(-0.48, 1.23, -5.3), V3(-0.48, 1.24, -5.3), eo(clamp(lt / d)), { ...LOOKS.room, fov: 30 }, t);
      blit(); vignette2D(0.2, '10,14,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.25 }); cue(Wd('money', 33), 'heartbeat', { gain: 0.3 }); }

  // S32 â€” "I know," she says. "The canteen doesn't take money."
  { const st = cut(34);
    add({ id: 'S32', at: st, note: 'close-up on Okafor leaning over the counter toward Bea, chalk raised, tapping the words "doesn\'t take money" softly', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 54); CANT.winMat.color.set('#FFFFFF');
      cOkafor.hold('R', chalkA);
      const kn = eio(clamp((lt) / 0.5));
      pStand(cOkafor, 0.5, -7.1, 2, { legs: 'stand', mood: 'neutral', armR: [lerp(46, 84, kn) + 5 * Math.sin(t * 7), -4], armL: [60, 10], head: [8, -3, 0], look: [-0.35, 0.05], blink: bio(t, 0.3), talk: say(34, t), lean: 10, bob: 0 });
      shoot(CANT.scene, V3(0.5, 1.46, -5.2), V3(0.48, 1.4, -5.68), V3(0.5, 1.4, -7.02), V3(0.5, 1.4, -7.02), eo(clamp(lt / d)), { ...LOOKS.room, fov: 30 }, t);
      blit(); vignette2D(0.18, '10,14,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.25 }); cue(Wd('money', 34), 'tock', { gain: 0.32 }); }

  // S33 â€” "I didn't understand. Not then."
  { const st = cut(35);
    add({ id: 'S33', at: st, note: 'Bea looks to Okafor, then up at the wall behind her, then straight to camera, baffled; slow push-in on her face', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(0); CANT.clock.userData.set(12, 55); CANT.winMat.color.set('#FFFFFF');
      const k = eio(clamp(lt / d)), ka = eio(clamp(lt / 0.7)), kb = eio(clamp((lt - 0.82) / 0.4));
      pStand(cBea, -0.52, -5.28, 157, STAND({ mood: 'worried', armL: [30, -10], armR: [30, 10], head: [14 - 28 * ka + 28 * kb, 2, 2 + 5 * kb], look: [0.3 - 0.7 * ka + 0.4 * kb, 0], blink: t > 0.6 && t < 0.72 ? 1 : bio(t, 'cBea') }));
      shoot(CANT.scene, V3(0.2, 1.4, -7.25), V3(0.02, 1.34, -6.85), V3(-0.48, 1.22, -5.3), V3(-0.48, 1.22, -5.3), k, { ...LOOKS.room, fov: 29 }, t);
      blit(); vignette2D(0.22, '10,14,18');
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.38 }); cue(st + 0.9, 'tock', { gain: 0.22 }); }

  // ---------------------------------------------------------------------------------------------------------
  //  HOME TIME â€” the door is gone (lines 36-47)
  // ---------------------------------------------------------------------------------------------------------

  // S34 â€” "I walked Ollie home at quarter past three."
  { const st = cut(36);
    add({ id: 'S34', at: st, note: 'the sunny street at home time: Bea and Ollie walk toward camera along the pavement, backpacks on, Bea keeping him close', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      const k = eo(clamp(lt / d)), z = lerp(-6.9, -5.65, k);
      wBea.at(-5.25, 0.12, z).turn(0).set({ legs: 'walk', phase: lt * 6.0, mood: 'neutral', armL: [24, -24], armR: [30, 6], look: [0.1, 0], blink: bio(t, 'wBea') });
      wOllie.at(-4.7, 0.12, z + 0.16).turn(0).set({ legs: 'walk', phase: lt * 6.0 + 1.2, mood: 'neutral', armR: [22, 26], armL: [34, -6], look: [0, 0], blink: bio(t, 0.4) });
      shoot(ST.scene, V3(-4.3, 1.38, -1.7), V3(-4.2, 1.34, -1.05), V3(-5.05, 0.98, -6.1), V3(-5.08, 0.98, -6.0), k, { ...LOOKS.day, fov: 38 }, t);
      blit(); softSun(0.24, 0.84, 0.1);
    } });
    cue(st + 0.03, 'steps', { gain: 0.28, dur: 1.2 }); cue(st + 0.3, 'birds', { gain: 0.22, dur: 1.4 }); }

  // S35 â€” "I knew before I reached our gate."
  { const st = cut(37), tk = Wd('knew', 37);
    add({ id: 'S35', at: st, note: 'at the gate: Bea slows, stops, and looks up at the house; her face drops; Ollie stops beside her, unsure', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.3 });
      setHouse(HS, { door: true, broken: false }); hide(HS_ALL); const k = eo(clamp(lt / d));
      pStand(sBea, 0.16, lerp(6.3, 6.05, k), 8, { legs: 'walk', phase: lt * 4.6, mood: t > tk - 0.15 ? 'worried' : 'neutral', armL: POSE.down, armR: POSE.down, head: [0, -8 + 8 * k, 0], look: [0, -0.2], blink: bio(t, 'sBea') });
      pStand(sOllie, 0.8, lerp(6.45, 6.25, k), 4, { legs: 'walk', phase: lt * 4.8 + 1, mood: 'neutral', armL: POSE.down, armR: POSE.down, head: [0, -6, 0], look: [0, -0.2] });
      shoot(HS.scene, V3(0.6, 1.42, 8.35), V3(0.32, 1.3, 7.75), V3(0.32, 1.12, 6.05), V3(0.3, 1.1, 6.0), k, { ...LOOKS.day, fov: 32 }, t);
      blit(); softSun(0.22, 0.84, 0.1);
    } });
    cue(st + 0.02, 'steps', { gain: 0.22, dur: 0.8 }); cue(tk, 'heartbeat', { gain: 0.42 }); }

  // S36 â€” "Our front door was gone."
  { const st = cut(38);
    add({ id: 'S36', at: st, note: 'wide of the house from the road: the front door has vanished - a bare, open doorway with the warm hall inside; Bea and Ollie stand tiny at the gate, backs to us', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.3 });
      setHouse(HS, { door: false, broken: false }); hide(HS_ALL); const k = eo(clamp(lt / d));
      shoot(HS.scene, V3(0.85, 1.5, 9.85), V3(0.45, 1.36, 7.9), V3(0.1, 1.75, 0.2), V3(0.08, 1.72, 0.2), k, { ...LOOKS.day, fov: 38 }, t);
      blit(); vignette2D(0.12, '10,14,18');
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.3, dur: 0.7 }); cue(Wd('gone', 38), 'heartbeat', { gain: 0.48 }); }

  // S37 â€” "Just a doorway. Open."
  { const st = cut(39);
    add({ id: 'S37', at: st, note: 'closer on the empty doorway: no door, no frame - just an open rectangle of warm hallway in the brick; slow push', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.25 });
      setHouse(HS, { door: false, broken: false }); hide(HS_ALL); const k = eo(clamp(lt / d));
      shoot(HS.scene, V3(0.62, 1.46, 5.55), V3(0.3, 1.34, 4.0), V3(0, 1.42, 0.3), V3(0, 1.4, 0.1), k, { ...LOOKS.day, fov: 34 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.4 }); cue(st + 0.45, 'tock', { gain: 0.25 }); }

  // S38 â€” "You could see our hall. Our stairs. Our kitchen."
  { const st = cut(40);
    add({ id: 'S38', at: st, note: 'the camera walks up to and into the open doorway: the hall floor, the stairs climbing at the back, the fridge and the warm kitchen glow are all on show to the street', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      setHouse(HS, { door: false, broken: false }); hide(HS_ALL); const k = eo(clamp(lt / d));
      shoot(HS.scene, V3(0.46, 1.46, 5.7), V3(0.12, 1.4, 3.05), V3(0.05, 1.32, -1.9), V3(0.05, 1.3, -2.3), k, { ...LOOKS.day, fov: 36 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.24, dur: 0.9 }); cue(st + 0.2, 'heartbeat', { gain: 0.32 }); cue(Wd('stairs', 40), 'tock', { gain: 0.25 }); }

  // S39 â€” "Anyone on the road could see right in."
  { const st = cut(41);
    add({ id: 'S39', at: st, note: 'from inside the dark hall looking out through the open doorway: a neighbour walks past on the road, slows, turns and stares straight in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.3 });
      setHouse(HS, { door: false, broken: false }); hide(HS_ALL); const k = eo(clamp(lt / d));
      const kw = clamp(lt / 2.2);
      pStand(sNeigh, lerp(3.1, 0.7, kw), 10.5, lerp(-95, 182, eio(clamp((lt - 0.75) / 0.45))), { legs: lt < 0.75 ? 'walk' : 'stand', phase: lt * 5.6, mood: lt > 0.75 ? 'shock' : 'neutral', armL: POSE.down, armR: POSE.down, look: [0, 0], head: [0, -6, 0], blink: 0 });
      shoot(HS.scene, V3(-0.05, 1.5, -3.12), V3(0.0, 1.42, -2.35), V3(0.15, 1.3, 6.5), V3(0.1, 1.3, 6.5), k, { ...LOOKS.day, fov: 48 }, t);
      blit(); vignette2D(0.24, '8,10,14');
    } });
    cue(st + 0.1, 'steps', { gain: 0.28, dur: 0.9 }); cue(Wd('road', 41), 'heartbeat', { gain: 0.4 }); }

  // S40 â€” Ollie said, "Is it broken?"
  { const st = cut(42), tq = Wd('broken', 42);
    add({ id: 'S40', at: st, note: 'close on Ollie at the gate: he tilts his head at the doorway and tugs Bea\'s sleeve, worried - "Is it broken?"; Bea\'s shoulder in the left foreground', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.3 });
      setHouse(HS, { door: false, broken: false }); hide(HS_ALL); const k = eo(clamp(lt / d));
      pStand(sBea, 0.26, 6.62, 4, STAND({ mood: 'worried', armL: POSE.down, armR: POSE.down, look: [0.4, -0.1] }));
      pStand(sOllie, 0.84, 6.78, 10, STAND({ mood: 'worried', armL: [58, -18], armR: POSE.down, head: [-8, 10, -8], look: [0, -0.15], blink: bio(t, 0.5), talk: say(42, t) }));
      shoot(HS.scene, V3(0.28, 1.02, 8.55), V3(0.26, 0.96, 7.95), V3(0.84, 0.95, 6.78), V3(0.84, 0.95, 6.76), k, { ...LOOKS.day, fov: 30 }, t);
      blit(); softSun(0.18, 0.84, 0.1);
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.32 }); cue(tq, 'pop', { gain: 0.36 }); }

  // S41 â€” "Then the kitchen window went. One brick. Then another."
  { const st = cut(43), t1 = Wd('One', 43), t2 = Wd('another', 43) - 0.14, t3 = Wd('another', 43);
    add({ id: 'S41', at: st, note: 'the kitchen window: three loose bricks burst out of the wall one after another, tumbling toward camera, and the glass is gone - a jagged hole behind them', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.2 });
      setHouse(HS, { door: false, broken: false }); hide(HS_ALL); const k = eo(clamp(lt / d));
      HS.glass.visible = t < t3; HS.broke.visible = t >= t3;
      HS.bricks.forEach((b, i) => {
        const ti = i === 0 ? t1 : i === 1 ? t2 : t3, kb = clamp((t - ti + 0.04) / 0.5);
        if (kb > 0) { b.visible = kb < 1; b.position.set(b.userData.base.x + (0.55 + 0.32 * i) * kb * 3.2, b.userData.base.y + (0.95 + 0.22 * i) * kb * 2.4, b.userData.base.z + 0.9 * kb * 3.6); b.rotation.set(kb * 3.4, kb * 1.6, kb * 4.2); }
        else { b.visible = true; b.position.copy(b.userData.base); b.rotation.set(0, 0, 0); }
      });
      shoot(HS.scene, V3(1.2, 1.5, 6.85), V3(1.3, 1.43, 6.05), V3(2.45, 1.72, 0.2), V3(2.55, 1.72, 0.2), k, { ...LOOKS.day, fov: 34 }, t);
      blit(); puffs2D(t, { x: 0.72, y: 0.44, n: 12, a: 0.55 * clamp((t - t1 + 0.3) / 0.2), spread: 0.15, rise: 0.12, seed: 6, col: '222,206,184' }); softSun(0.18, 0.84, 0.1);
    } });
    cue(t1, 'pop', { gain: 0.4 }); cue(t2, 'pop', { gain: 0.4 }); cue(t3, 'thud', { gain: 0.4 }); cue(st + 0.02, 'whoosh', { gain: 0.25, dur: 0.5 }); }

  // S42 â€” "Mum finishes at seven."
  { const st = cut(44), t7 = Wd('seven', 44);
    add({ id: 'S42', at: st, note: 'the hospital doors slide open at seven; Mum steps out into the cold night, one hand holding her collar closed, worn out', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      HOSP.clock.userData.set(7, 0); const k = eo(clamp(lt / d));
      pStand(hMum, 0.12, lerp(-0.5, 0.4, k), 0, { legs: 'walk', phase: lt * 5.2, mood: 'sleepy', armL: POSE.down, armR: [12, 8], look: [0, 0], blink: 0, lean: 3 });
      shoot(HOSP.scene, V3(1.3, 1.5, 6.6), V3(0.95, 1.34, 5.6), V3(0.15, 1.42, -0.9), V3(0.12, 1.34, -0.5), k, { ...LOOKS.night, fov: 44 }, t);
      blit(); cold2D(0.18);
    } });
    cue(t7, 'ding', { gain: 0.35 }); cue(st + 0.1, 'steps', { gain: 0.24, dur: 0.9 }); cue(st + 0.04, 'whoosh', { gain: 0.25, dur: 0.7 }); }

  // S43 â€” "She'd come home to a house with no door."
  { const st = cut(45);
    add({ id: 'S43', at: st, note: 'dusk: Mum walks up the path from the gate toward the house - and the doorway ahead of her is dark and empty; slow push after her', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.6 });
      setHouse(HN, { door: false, broken: true }); hide(HN_ALL); const k = eo(clamp(lt / d));
      pStand(hnMum, 0.55, lerp(5.7, 4.3, k), 180, { legs: 'walk', phase: lt * 5.2, mood: 'sleepy', armL: POSE.down, armR: [42, 4], look: [0, 0], blink: 0 });
      shoot(HN.scene, V3(1.6, 1.72, 9.7), V3(1.1, 1.5, 8.3), V3(-0.1, 1.45, 0.9), V3(-0.1, 1.5, 0.7), k, { ...LOOKS.night, fov: 40 }, t);
      blit(); vignette2D(0.2, '8,10,20');
    } });
    cue(st + 0.02, 'steps', { gain: 0.28, dur: 1.2 }); cue(st + 0.05, 'whoosh', { gain: 0.22, dur: 1.0 }); }

  // S44 â€” "She'd think someone had broken in."
  { const st = cut(46);
    add({ id: 'S44', at: st, note: 'Mum frozen on the step facing the doorway, one hand flying to her mouth, eyes wide in shock; the empty doorway frames her like a wound in the house', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.5 });
      setHouse(HN, { door: false, broken: true }); hide(HN_ALL); const k = eo(clamp(lt / d)), kh = eio(clamp(lt / 0.4));
      pStand(hnMum, 0, 1.55, 0, STAND({ mood: 'shock', armR: [lerp(40, 136, kh), -20], armL: [30, 12], head: [0, 4, 0], look: [0, 0.1], blink: 0, lean: -3 }));
      shoot(HN.scene, V3(0.45, 1.36, 4.7), V3(0.22, 1.28, 3.65), V3(0, 1.27, 1.4), V3(0, 1.27, 1.4), k, { ...LOOKS.night, fov: 32 }, t);
      blit(); cold2D(0.32);
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.55 }); cue(st + 0.04, 'whoosh', { gain: 0.25, dur: 0.5 }); }

  // S45 â€” "She'd think it was her fault for working."
  { const st = cut(47);
    add({ id: 'S45', at: st, note: 'close-up on Bea at the gate: eyes brimming, tears sliding, jaw set - she is thinking about what Mum will think; slow push-in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.4 });
      setHouse(HS, { door: false, broken: true }); hide(HS_ALL); const k = eo(clamp(lt / d));
      pStand(sBea, 0.35, 6.4, 0, STAND({ mood: 'sad', tears: 1, tearPh: (t * 1.1) % 1, armL: [30, -14], armR: [30, 14], look: [0, 0.1], head: [0, 4, 0], blink: 0 }));
      shoot(HS.scene, V3(0.48, 1.26, 8.0), V3(0.37, 1.16, 7.4), V3(0.35, 1.1, 6.4), V3(0.35, 1.1, 6.4), k, { ...LOOKS.day, fov: 28 }, t);
      blit(); cold2D(0.16);
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.46 }); cue(st + 0.5, 'tock', { gain: 0.2 }); }

  // ---------------------------------------------------------------------------------------------------------
  //  BACK TO SCHOOL â€” the plan (lines 48-58)
  // ---------------------------------------------------------------------------------------------------------

  // S46 â€” "I told Ollie to wait by the gate. I ran back to school."
  { const st = cut(48), tr = Wd('ran', 48);
    add({ id: 'S46', at: st, note: 'wide: Ollie waits by the gate, back to us, staring at the broken house; Bea sprints past him down the path and out toward the road, running for school', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.35 });
      setHouse(HS, { door: false, broken: true }); hide(HS_ALL); const k = eo(clamp(lt / d)), kr = eio(clamp((t - L(48) + 0.05) / 1.9));
      pStand(sOllie, 0.02, 6.95, 195, STAND({ mood: 'sad', armL: POSE.down, armR: POSE.down, head: [0, -8, 0], look: [0, -0.2], blink: bio(t, 'sOllie') }));
      pStand(sBea, lerp(0.25, 0.26, kr), lerp(1.5, 7.35, kr), 0, { legs: 'run', phase: lt * 13, mood: 'determined', armL: [40, -10], armR: [40, 10], look: [0, 0], lean: 9, bob: 0.03 });
      shoot(HS.scene, V3(0.5, 1.52, 9.3), V3(0.42, 1.38, 8.55), V3(0.25, 1.3, 2.8), V3(0.28, 1.2, 3.8), k, { ...LOOKS.day, fov: 48 }, t);
      blit(); softSun(0.18, 0.84, 0.1);
    } });
    cue(st + 0.05, 'steps', { gain: 0.34, dur: 1.4 }); cue(tr, 'whoosh', { gain: 0.32, dur: 0.9 }); cue(st + 0.02, 'heartbeat', { gain: 0.36 }); }

  // S47 â€” "The canteen was empty. The dinner lady was wiping down the tables."
  { const st = cut(49);
    add({ id: 'S47', at: st, note: 'evening canteen: chairs down, lights low, tables empty; Okafor wipes table 1 in slow circles with a cloth; Bea comes in from the right, breathless, and stops', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 5); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0);
      const k = eo(clamp(lt / d)), kw = eio(clamp((lt - 0.2) / 1.6));
      eOkafor.hold('R', ragB);
      pStand(eOkafor, -1.32, -3.3, -112, { legs: 'stand', mood: 'neutral', armR: [82 + 14 * Math.sin(t * 7), -8 + 12 * Math.cos(t * 7)], armL: [52, 10], look: [0, 0.5], head: [0, 14, 0], blink: bio(t, 'eOkafor'), lean: 14, bob: 0 });
      shoot(CANTE.scene, V3(-0.1, 1.5, 1.0), V3(-0.5, 1.34, 0.2), V3(-1.45, 1.02, -3.5), V3(-1.42, 1.0, -3.5), k, { ...LOOKS.eve, fov: 44 }, t);
      blit(); vignette2D(0.22, '8,10,18');
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.3, dur: 0.9 }); cue(st + 0.25, 'slide', { gain: 0.22 }); cue(st + 0.5, 'slide', { gain: 0.18 }); }

  // S48 â€” "Please," I said. "How do I pay for Ollie's lunches?"
  { const st = cut(50);
    add({ id: 'S48', at: st, note: 'close on Bea at the counter: hands clasped tight, leaning in, pleading with Okafor off-screen; evening light', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 10); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0);
      pStand(eBea, -0.65, -5.3, 155, STAND({ mood: 'worried', armL: [70, -14], armR: [70, 14], look: [0.2, 0.02], head: [0, 4, 0], blink: bio(t, 0.6), talk: say(50, t), lean: 5 }));
      shoot(CANTE.scene, V3(0.28, 1.42, -7.25), V3(0.08, 1.36, -6.85), V3(-0.62, 1.23, -5.3), V3(-0.62, 1.23, -5.3), eo(clamp(lt / d)), { ...LOOKS.eve, fov: 30 }, t);
      blit(); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.25 }); cue(Wd('Please', 50), 'heartbeat', { gain: 0.4 }); }

  // S49 â€” She said, "What's left on his plates?"
  { const st = cut(51);
    add({ id: 'S49', at: st, note: 'close on Okafor behind the counter, cloth in hand, head tilted, asking quietly; deep evening canteen behind her', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 11); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0);
      eOkafor.hold('R', ragB);
      pStand(eOkafor, 0.15, -7.1, 2, STAND({ mood: 'neutral', armR: [42, 2], armL: [28, 6], head: [6, 2, -4], look: [-0.3, 0.05], blink: bio(t, 0.3), talk: say(51, t) }));
      shoot(CANTE.scene, V3(0.35, 1.46, -5.28), V3(0.3, 1.4, -5.68), V3(0.18, 1.4, -7.05), V3(0.18, 1.4, -7.05), eo(clamp(lt / d)), { ...LOOKS.eve, fov: 30 }, t);
      blit(); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.25 }); cue(Wd('plates', 51), 'tock', { gain: 0.25 }); }

  // S50 â€” I said, "Everything. He doesn't eat any of it."
  { const st = cut(52);
    add({ id: 'S50', at: st, note: 'close on Bea, hands opening out, blurting it: everything; her eyes shine', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 12); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0);
      const k = eio(clamp(lt / 0.5));
      pStand(eBea, -0.65, -5.3, 157, STAND({ mood: 'worried', armL: [lerp(68, 60, k), lerp(-12, 26, k)], armR: [lerp(68, 60, k), lerp(12, 26, k)], look: [0.2, 0.05], head: [0, 3, 0], blink: bio(t, 0.4), talk: say(52, t) }));
      shoot(CANTE.scene, V3(0.26, 1.42, -7.28), V3(0.04, 1.34, -6.88), V3(-0.62, 1.22, -5.3), V3(-0.62, 1.22, -5.3), eo(clamp(lt / d)), { ...LOOKS.eve, fov: 30 }, t);
      blit(); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.25 }); cue(Wd('Everything', 52), 'pop', { gain: 0.3 }); }

  // S51 â€” "Then it's all still owing," she said.
  { const st = cut(53), to = Wd('owing', 53);
    add({ id: 'S51', at: st, note: 'Okafor turns and lifts her chalk toward the debt wall behind her; the camera follows the chalk up to OLLIE\'s rows; evening canteen', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 13); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0);
      const k = eo(clamp(lt / d)), kp = eio(clamp((t - L(53) - 0.25) / 0.8));
      eOkafor.hold('R', chalkB);
      pStand(eOkafor, 0.15, -7.1, lerp(2, 32, kp), STAND({ mood: 'neutral', armR: [lerp(44, 120, kp) + 28 * kp, lerp(-2, -8, kp) + 8 * kp], armL: [30, 6], head: [-6 * kp, 0, 0], look: [0.2, 0], blink: bio(t, 'eOkafor'), talk: say(53, t) }));
      shoot(CANTE.scene, V3(0.65, 1.46, -4.95), V3(-0.1, 1.54, -4.45), V3(0.18, 1.44, -7.0), mix(V3(0.18, 1.44, -7.0), V3(0.8, 1.95, -8.45), kp), k * 0.35 + kp * 0.65, { ...LOOKS.eve, fov: 32 }, t);
      blit(); vignette2D(0.22, '8,10,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.25 }); cue(to, 'tock', { gain: 0.34 }); cue(st + 0.3, 'whoosh', { gain: 0.22, dur: 0.5 }); }

  // S52 â€” "The canteen only charges for what's left."
  { const st = cut(54);
    add({ id: 'S52', at: st, note: 'Okafor leans her forearms on the counter, chalk held up between two fingers like a teacher; slow push-in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 14); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0);
      eOkafor.hold('R', chalkB);
      const k = eo(clamp(lt / d)), kl = eio(clamp(lt / 0.5));
      pStand(eOkafor, 0.15, -7.1, 4, { legs: 'stand', mood: 'neutral', armL: [40, 16], armR: [lerp(48, 68, kl) + 6 * Math.sin(t * 6), -6], head: [4, -2, 0], look: [-0.3, 0.05], blink: bio(t, 0.3), talk: say(54, t), lean: 11, bob: 0 });
      shoot(CANTE.scene, V3(0.3, 1.42, -5.35), V3(0.22, 1.36, -5.72), V3(0.15, 1.34, -7.0), V3(0.15, 1.34, -7.0), k, { ...LOOKS.eve, fov: 30 }, t);
      blit(); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.25 }); cue(Wd('left', 54), 'tock', { gain: 0.3 }); }

  // S53 â€” "Not what's gone. What's left."
  { const st = cut(55), tl = Wd('left', 55);
    add({ id: 'S53', at: st, note: 'close on Bea as the words land: her eyes flick aside, then back; her jaw sets - she has understood', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 15); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0);
      const ka = eio(clamp((lt - 0.15) / 0.5)), kb = eio(clamp((t - tl + 0.2) / 0.4));
      pStand(eBea, -0.65, -5.3, 157, STAND({ mood: t > tl ? 'determined' : 'worried', armL: [30, -10], armR: [30, 10], head: [-8 + 16 * ka + 8 * kb, 2, 0], look: [-0.5 + 0.7 * ka, 0.15], blink: bio(t, 0.2) }));
      shoot(CANTE.scene, V3(0.25, 1.4, -7.3), V3(0.02, 1.32, -6.88), V3(-0.63, 1.22, -5.3), V3(-0.63, 1.22, -5.3), eo(clamp(lt / d)), { ...LOOKS.eve, fov: 29 }, t);
      blit(); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.36 }); cue(tl, 'tock', { gain: 0.36 }); }

  // S54 â€” "I looked at the dinner hall. Four hundred kids eat in there."
  { const st = cut(56);
    add({ id: 'S54', at: st, note: 'Bea walks out from the counter into the empty hall and stops, looking across the rows of tables; the camera rises behind her', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 20); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0);
      const k = eo(clamp(lt / d)), kw = eio(clamp(lt / 1.6));
      pStand(eBea, 0.0, lerp(-3.55, -2.3, kw), 0, { legs: kw < 0.95 ? 'walk' : 'stand', phase: lt * 5.6, mood: 'worried', armL: POSE.down, armR: POSE.down, head: [16 * Math.sin(lt * 2.6), 0, 0], look: [0.4 * Math.sin(lt * 2.6), 0], blink: bio(t, 'eBea') });
      shoot(CANTE.scene, V3(0.45, 1.72, -4.3), V3(-0.55, 2.5, -2.75), V3(-0.6, 1.18, -2.3), V3(-2.25, 0.86, -0.95), k, { ...LOOKS.eve, fov: 42 }, t);
      blit(); vignette2D(0.26, '8,10,18');
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.3, dur: 0.9 }); cue(Wd('hundred', 56), 'tock', { gain: 0.3 }); }

  // S55 â€” "Four hundred plates."
  { const st = cut(57);
    add({ id: 'S55', at: st, note: 'high overhead of the hall: every table is covered with trays and plates, rows of them waiting; slow drift forward', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 22); CANTE.wall.group.visible = true; eDirty.visible = true;
      const k = eo(clamp(lt / d));
      shoot(CANTE.scene, V3(0.45, 1.5, -1.6), V3(-0.3, 1.3, -2.2), V3(-2.1, 0.84, -3.3), V3(-2.3, 0.82, -3.35), k, { ...LOOKS.eve, fov: 44 }, t);
      blit(); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.45 }); cue(st + 0.05, 'whoosh', { gain: 0.25, dur: 0.5 }); }

  // S56 â€” She slid a tray along the counter. "Better get clearing," she said.
  { const st = cut(58), tbt = Wd('Better', 58);
    add({ id: 'S56', at: st, note: 'a grey tray slides along the steel counter from Okafor\'s hand toward Bea; the camera tilts up from the tray to Okafor as she nods at it - "Better get clearing"', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 25); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0); eSlideTray.visible = true;
      const k = eo(clamp(lt / d)), ks = eio(clamp((t - L(58) - 0.05) / 0.8)), kt = eio(clamp((t - tbt + 0.25) / 0.6));
      eSlideTray.position.set(lerp(0.82, 0.12, ks), 1.115, -6.0);
      pStand(eOkafor, 0.2, -7.1, 4, STAND({ mood: 'neutral', armR: [lerp(58, 82, ks), -8], armL: [lerp(40, 76, ks), 8], head: [0, 6, 0], look: [-0.2, 0.3], blink: bio(t, 'eOkafor'), talk: say(58, t) }));
      pStand(eBea, -0.75, -5.28, 172, STAND({ mood: 'worried', armL: [56, -8], armR: [56, 8], look: [0, 0.5], head: [0, 6, 0], blink: bio(t, 'eBea') }));
      shoot(CANTE.scene, V3(0.4, 1.4, -4.3), V3(0.15, 1.44, -4.6), V3(0.42, 1.18, -6.05), mix(V3(0.42, 1.18, -6.05), V3(0.12, 1.42, -7.0), kt), k * 0.4 + kt * 0.6, { ...LOOKS.eve, macro: true, fov: 40 }, t);
      blit(); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.05, 'slide', { gain: 0.45 }); cue(tbt, 'tock', { gain: 0.3 }); cue(tbt + 0.05, 'pop', { gain: 0.28 }); }

  // ---------------------------------------------------------------------------------------------------------
  //  CLEARING â€” tables 1 to 9 (lines 59-72)
  // ---------------------------------------------------------------------------------------------------------

  // S57 â€” "I started at table one."
  { const st = cut(59);
    add({ id: 'S57', at: st, note: 'evening hall: Bea stands at table 1 with a tray in her hands, four dirty trays waiting in front of her; she squares up to it', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 30); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0); eDirty.visible = true;
      eBea.hold('R', stackTray);
      const k = eo(clamp(lt / d));
      pStand(eBea, -1.44, -2.86, -100, STAND({ mood: 'determined', armR: [62, -8], armL: [40, 10], look: [0.1, 0.4], blink: bio(t, 'eBea'), lean: 4 }));
      shoot(CANTE.scene, V3(-0.25, 1.55, -0.45), V3(-0.95, 1.38, -1.45), V3(-2.2, 0.95, -3.45), V3(-2.2, 0.94, -3.45), k, { ...LOOKS.eve, fov: 36 }, t);
      blit(); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.03, 'steps', { gain: 0.28, dur: 0.8 }); cue(Wd('one', 59), 'pop', { gain: 0.32 }); }

  // S58 â€” "Cold peas. Pizza crusts. A mountain of sweetcorn."
  { const st = cut(60), tpe = Wd('peas', 60), tpy = Wd('Pizza', 60), tm = Wd('mountain', 60);
    add({ id: 'S58', at: st, note: 'close-up on a plate scraped onto a tray: cold peas, a pizza crust, and a wobbling mountain of sweetcorn; the camera pushes in on the corn', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 31); CANTE.wall.group.visible = true; eMush.visible = true;
      const k = eo(clamp(lt / d));
      eMush.rotation.y = 0.02 * Math.sin(t * 5);
      shoot(CANTE.scene, V3(-1.5, 1.24, -1.85), V3(-1.82, 1.05, -2.42), V3(-2.64, 0.86, -3.48), V3(-2.62, 0.86, -3.46), k, { ...LOOKS.eve, macro: true, fov: 32 }, t);
      blit(); puffs2D(t, { x: 0.46, y: 0.47, n: 6, a: 0.22, spread: 0.08, rise: 0.09, seed: 5, col: '240,234,214' }); vignette2D(0.22, '8,10,18');
      if (t > tm - 0.1) sparkles2D(t, { x: 0.55, y: 0.48, n: 7, spread: 0.06, dy: 0.05, a: 0.5 * clamp((t - tm + 0.1) / 0.2), seed: 3, col: '255,220,110' });
    } });
    cue(tpe, 'plop', { gain: 0.35 }); cue(tpy, 'pop', { gain: 0.3 }); cue(tm, 'ding', { gain: 0.25 }); cue(st + 0.02, 'slide', { gain: 0.22 }); }

  // S59 â€” "A half-eaten sausage the size of my thumb."
  { const st = cut(61), tt = Wd('thumb', 61);
    add({ id: 'S59', at: st, note: 'extreme close-up: a tiny half-eaten sausage on a plate, a thumb propped beside it for scale - the sausage is smaller; slow push', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 32); CANTE.wall.group.visible = true; eSaus.visible = true;
      const k = eo(clamp(lt / d));
      shoot(CANTE.scene, V3(-1.5, 1.3, -0.7), V3(-1.8, 1.06, -1.35), V3(-2.02, 0.86, -3.44), V3(-2.02, 0.86, -3.44), k, { ...LOOKS.eve, macro: true, fov: 30 }, t);
      blit(); vignette2D(0.22, '8,10,18');
      if (t > tt - 0.15) sparkles2D(t, { x: 0.6, y: 0.5, n: 6, spread: 0.05, dy: 0.04, a: 0.45 * clamp((t - tt + 0.15) / 0.2), seed: 8, col: '255,232,180' });
    } });
    cue(st + 0.02, 'slide', { gain: 0.2 }); cue(tt, 'pop', { gain: 0.36 }); cue(st + 0.4, 'tock', { gain: 0.25 }); }

  // S60 â€” "I cleared every plate in that hall."
  { const st = cut(62);
    add({ id: 'S60', at: st, note: 'tracking shot: Bea moves down the aisle between the tables scraping plates into a tray, the dirty tables stretching ahead of her', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(16, 35); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0); eDirty.visible = true;
      eBea.hold('L', stackTray);
      const k = eo(clamp(lt / d)), kw = eio(clamp(lt / 1.5));
      pStand(eBea, lerp(-1.3, -1.52, kw), lerp(-1.45, -3.05, kw), -100, { legs: 'walk', phase: lt * 6.8, mood: 'determined', armR: [72 + 8 * Math.sin(t * 9), -10], armL: [62, 10], look: [0, 0.4], lean: 6 });
      shoot(CANTE.scene, V3(0.4, 1.68, 0.4), V3(0.15, 1.82, -1.5), V3(-1.9, 0.98, -2.2), V3(-1.9, 0.92, -3.1), k, { ...LOOKS.eve, fov: 40 }, t);
      blit(); vignette2D(0.24, '8,10,18');
      if (lt > 0.2) { ctx.save(); ctx.globalAlpha = 0.25; for (let i = 0; i < 6; i++) { const y = (0.35 + i * 0.09 + (lt * 0.5) % 0.09) * H; ctx.fillStyle = '#F3EAD8'; ctx.fillRect(W * 0.07, y, W * (0.1 + 0.05 * (i % 3)), 5); } ctx.restore(); }
    } });
    cue(st + 0.1, 'steps', { gain: 0.34, dur: 1.2 }); cue(st + 0.25, 'slide', { gain: 0.24 }); }

  // S61 â€” "It took from four o'clock until dark."
  { const st = cut(63);
    add({ id: 'S61', at: st, note: 'the canteen wall clock: hands spin from four o\'clock to seven as the room dims around it and stars come up over the windows', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0);
      const k = eio(clamp(lt / d));
      CANTE.clock.userData.set(4 + 3 * k, k * 180);
      CANTE.lamp.intensity = lerp(20, 11, k); CANTE.dir.intensity = lerp(0.6, 0.28, k); CANTE.hemi.intensity = lerp(0.4, 0.2, k);
      shoot(CANTE.scene, V3(-2.35, 1.98, -4.25), V3(-2.85, 1.86, -5.15), V3(-3.3, 2.68, -8.9), V3(-3.28, 2.66, -8.9), k, { ...LOOKS.eve, fov: 30 }, t);
      blit(); ctx.fillStyle = `rgba(8,12,30,${(0.34 * k).toFixed(3)})`; ctx.fillRect(0, 0, W, H); stars2D(t, 0.7 * k); vignette2D(0.26, '8,10,18');
    } });
    cue(st + 0.02, 'tock', { gain: 0.35 }); cue(st + 0.3, 'whoosh', { gain: 0.25, dur: 1.1 }); }

  // S62 â€” "My stomach hurt. My hands went sticky."
  { const st = cut(64), tst = Wd('sticky', 64);
    add({ id: 'S62', at: st, note: 'close on Bea standing by the tables: one hand pressed to her stomach, the other held up, fingers sticking together; tired and queasy', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(18, 20); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0);
      const k = eo(clamp(lt / d));
      pStand(eBea, -1.86, -2.62, 8, { legs: 'stand', mood: 'sad', armL: [70, -30], armR: [70 + 4 * Math.sin(t * 9), 20 + 3 * Math.cos(t * 9)], head: [0, 10, -5], look: [0, 0.2], blink: bio(t, 'eBea'), lean: 6, bob: 0.02 });
      shoot(CANTE.scene, V3(-0.45, 1.45, -0.05), V3(-1.0, 1.15, -0.75), V3(-1.88, 0.84, -2.66), V3(-1.88, 0.8, -2.64), k, { ...LOOKS.eve, fov: 34 }, t);
      blit(); vignette2D(0.26, '8,10,18');
      if (t > tst - 0.1) sparkles2D(t, { x: 0.3, y: 0.56, n: 6, spread: 0.035, dy: 0.03, a: 0.35, seed: 12, col: '200,230,255' });
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.45 }); cue(tst, 'gulp', { gain: 0.32 }); }

  // S63 â€” "Then I got to table nine."
  { const st = cut(65), tn = Wd('nine', 65);
    add({ id: 'S63', at: st, note: 'wide: Bea, tray in hand, walks across to table 9 by the wall; one full tray sits alone on it; she slows as she sees whose it is', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(18, 30); CANTE.wall.group.visible = true; setOllieWhite(CANTE.wall, 0); eFull.visible = true; eCard.visible = true;
      const k = eo(clamp(lt / d)), kw = eio(clamp(lt / 1.0));
      eBea.hold('L', stackTray);
      pStand(eBea, lerp(0.55, 1.55, kw), lerp(-1.35, -2.9, kw), 140, { legs: 'walk', phase: lt * 6.2, mood: 'worried', armR: POSE.down, armL: [62, 10], look: [0.2, 0.3], lean: 4 });
      shoot(CANTE.scene, V3(-0.55, 1.55, -0.95), V3(0.35, 1.35, -1.85), V3(1.35, 1.0, -2.7), V3(2.0, 0.94, -3.4), k, { ...LOOKS.eve, fov: 36 }, t);
      blit(); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.03, 'steps', { gain: 0.3, dur: 0.9 }); cue(tn, 'heartbeat', { gain: 0.42 }); }

  // S64 â€” "Ollie's tray. Still whole."
  { const st = cut(66);
    add({ id: 'S64', at: st, note: 'close-up on the tray at table 9: full plate of fish pie and peas, untouched, a little OLLIE card beside it; steam rising; slow push-in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(18, 31); CANTE.wall.group.visible = true; eFull.visible = true; eCard.visible = true;
      const k = eo(clamp(lt / d));
      shoot(CANTE.scene, V3(1.2, 1.5, -1.0), V3(0.95, 1.3, -1.65), V3(2.45, 0.88, -3.12), V3(2.4, 0.85, -3.05), k, { ...LOOKS.eve, macro: true, fov: 40 }, t);
      blit(); puffs2D(t, { x: 0.48, y: 0.5, n: 8, a: 0.32, spread: 0.09, rise: 0.13, seed: 6, col: '238,236,228' }); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.38 }); cue(st + 0.1, 'pop', { gain: 0.22 }); }

  // S65 â€” "Fish pie. Peas. The lot."
  { const st = cut(67);
    add({ id: 'S65', at: st, note: 'extreme close-up, pushing in on the untouched fish pie and bright peas; steam curls across the lens', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(18, 32); CANTE.wall.group.visible = true; eFull.visible = true;
      const k = eo(clamp(lt / d));
      shoot(CANTE.scene, V3(1.6, 1.25, -1.7), V3(1.3, 1.05, -2.1), V3(2.36, 0.86, -3.2), V3(2.34, 0.85, -3.15), k, { ...LOOKS.eve, macro: true, fov: 30 }, t);
      blit(); puffs2D(t, { x: 0.46, y: 0.48, n: 10, a: 0.4, spread: 0.1, rise: 0.16, seed: 9, col: '238,236,228' }); vignette2D(0.24, '8,10,18');
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.34 }); cue(Wd('lot', 67), 'gulp', { gain: 0.4 }); }

  // S66 â€” "I put my hand over it."
  { const st = cut(68), th = Wd('hand', 68);
    add({ id: 'S66', at: st, note: 'Bea sits down at table 9; as the line lands, her right arm comes up and her head bows over the tray, hiding it from view - her hand over it', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(18, 33); CANTE.wall.group.visible = true; eFull.visible = true; eCard.visible = true;
      const km = eio(clamp((t - th + 0.25) / 0.55)), k = eo(clamp(lt / d));
      pSit(eBea, 1.78, -0.04, -4.02, 8, SIT({ mood: 'sad', armL: [52, -6], armR: [lerp(42, 98, km), lerp(10, -14, km)], look: [0.3, 0.4], head: [0, 6 + 10 * km, 0], lean: 10 * km, blink: bio(t, 'eBea') }));
      shoot(CANTE.scene, V3(1.2, 1.5, -1.0), V3(0.95, 1.32, -1.65), V3(2.4, 1.0, -3.2), V3(2.32, 1.05, -3.35), k, { ...LOOKS.eve, fov: 42 }, t);
      blit(); vignette2D(0.26, '8,10,18');
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.2, dur: 0.5 }); cue(th, 'heartbeat', { gain: 0.4 }); }

  // S67 â€” "I didn't want to. I did it anyway. Every bite."
  { const st = cut(69), ta = Wd('anyway', 69), te = Wd('Every', 69);
    add({ id: 'S67', at: st, note: 'close on Bea at table 9 eating the fish pie from the tray by her elbow: three slow forkfuls, face crumpling, jaw set, tears starting', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(18, 34); CANTE.wall.group.visible = true; eNear.visible = true; eCard.visible = true;
      const k = eo(clamp(lt / d));
      const cyc = ((lt - 0.05) % 0.6) / 0.6, up = cyc < 0.3 ? eio(clamp(cyc / 0.3)) : 1 - eio(clamp((cyc - 0.3) / 0.28));
      const sad = t < ta, tears = t > ta + 0.35 ? 1 : 0;
      eBea.hold('R', forkB);
      pSit(eBea, 1.78, -0.04, -4.02, 8, SIT({ mood: sad ? 'sad' : 'determined', tears, tearPh: (t * 1.2) % 1, armL: [52, -6], armR: [lerp(50, 122, up), lerp(-4, -10, up)], look: [0.25, 0.3 - 0.2 * up], head: [0, 8 + 4 * up, 0], talk: up < 0.35 ? 0.35 + 0.3 * Math.abs(Math.sin(t * 10)) : 0, blink: up > 0.6 ? 1 : bio(t, 'eBea'), lean: 3 }));
      shoot(CANTE.scene, V3(1.9, 1.18, -2.22), V3(2.0, 1.05, -2.62), V3(1.82, 1.02, -3.96), V3(1.82, 1.02, -3.94), k, { ...LOOKS.eve, fov: 30 }, t);
      blit(); vignette2D(0.28, '8,10,18');
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.3 }); cue(ta, 'pop', { gain: 0.28 }); cue(te + 0.2, 'gulp', { gain: 0.42 }); }

  // S68 â€” "The dinner lady watched me."
  { const st = cut(70), tw = Wd('watched', 70);
    add({ id: 'S68', at: st, note: 'the camera drifts from Bea eating at table 9 across the dark hall to Okafor, standing by the counter with her arms folded, watching her', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(18, 36); CANTE.wall.group.visible = true; eNear.visible = true;
      eBea.hold('R', forkB);
      const k = eo(clamp(lt / d)), kp = eio(clamp((lt - 0.32) / 0.72));
      pSit(eBea, 1.78, -0.04, -4.02, 8, SIT({ mood: 'sad', tears: 1, tearPh: (t * 1.2) % 1, armL: [52, -6], armR: [70 + 10 * Math.sin(t * 6), -8], look: [0.2, 0.3], head: [0, 8, 0], blink: bio(t, 'eBea') }));
      pStand(eOkafor, 0.72, -5.5, 42, STAND({ mood: 'neutral', armL: POSE.cross, armR: POSE.cross, look: [-0.15, 0.2], blink: bio(t, 0.5), bob: 0.01 }));
      shoot(CANTE.scene, V3(1.12, 1.26, -2.3), V3(1.02, 1.26, -2.72), V3(1.85, 1.0, -3.95), mix(V3(1.85, 1.0, -3.95), V3(0.72, 1.34, -5.5), kp), k * 0.3 + kp * 0.7, { ...LOOKS.eve, fov: 34 }, t);
      blit(); vignette2D(0.28, '8,10,18');
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.36 }); cue(tw, 'tock', { gain: 0.32 }); }

  // S69 â€” "Then she took out her chalk."
  { const st = cut(71), tc = Wd('chalk', 71);
    add({ id: 'S69', at: st, note: 'close on Okafor: her hand goes to her apron pocket, comes out with the stub of chalk and lifts it; her eyes stay on Bea; slow push-in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      canteReset(); CANTE.clock.userData.set(18, 37); CANTE.wall.group.visible = true;
      const k = eo(clamp(lt / d)), kc = eio(clamp((t - tc + 0.3) / 0.5));
      eOkafor.hold('R', t > tc - 0.25 ? chalkB : null);
      pStand(eOkafor, 0.72, -5.5, 26, STAND({ mood: 'determined', armR: [lerp(36, 104, kc), -6], armL: [30, 8], head: [4, -3, 0], look: [-0.2, 0.1], blink: bio(t, 0.2), talk: 0 }));
      shoot(CANTE.scene, V3(1.55, 1.42, -3.6), V3(1.15, 1.38, -4.35), V3(0.72, 1.34, -5.5), V3(0.72, 1.34, -5.5), k, { ...LOOKS.eve, fov: 30 }, t);
      blit(); vignette2D(0.28, '8,10,18');
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.3 }); cue(tc, 'pop', { gain: 0.4 }); }

  // S70 â€” "One by one, the rows under OLLIE went white."
  { const st = cut(72), t0 = L(72) + 0.12;
    add({ id: 'S70', at: st, note: 'wall close-up: under the name OLLIE, the five chalk rows (MON to FRI) flip to clean white squares one after another with little chalk puffs; slow push-in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      resetWall(0); wlCloth.visible = false;
      let n = 0; for (let i = 0; i < 5; i++) { if (t >= t0 + i * 0.25) n = i + 1; }
      setOllieWhite(wlWall, n);
      for (let i = 0; i < n; i++) { const ti = t0 + i * 0.25; wlWall.rowsWhite[i].scale.setScalar(1 + 0.32 * (1 - clamp((t - ti) / 0.25))); }
      const k = eo(clamp(lt / d));
      shoot(WL, V3(1.12, 2.8, 6.35), V3(1.05, 2.5, 5.4), V3(1.06, 2.45, 0), V3(1.05, 2.38, 0), k, { ...LOOKS.wall, fov: 34 }, t);
      blit(); puffs2D(t, { x: 0.5, y: 0.46, n: 12, a: 0.25 * clamp((t - t0) / 0.3), spread: 0.2, rise: 0.07, seed: 11, col: '240,236,222' }); vignette2D(0.2, '6,10,8');
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.28, dur: 0.7 });
    for (let i = 0; i < 5; i++) cue(t0 + i * 0.25, 'pop', { gain: 0.22 + i * 0.03 });
    cue(t0 + 4 * 0.25 + 0.05, 'ding', { gain: 0.3 }); }

  // ---------------------------------------------------------------------------------------------------------
  //  HOME â€” the door comes back (lines 73-77)
  // ---------------------------------------------------------------------------------------------------------

  // S71 â€” "I ran home."
  { const st = cut(73);
    add({ id: 'S71', at: st, note: 'night street under the lamps: Bea runs toward camera along the pavement, arms pumping, backpack bouncing; tracking with her', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      const k = eo(clamp(lt / d)), z = lerp(-1.5, 1.3, k);
      rBea.at(-5.25, 0.12, z).turn(0).set({ legs: 'run', phase: lt * 13, mood: 'determined', armL: [42, -10], armR: [42, 10], look: [0, 0], lean: 9, blink: bio(t, 'rBea'), bob: 0.03 });
      shoot(STN.scene, V3(-4.35, 1.46, 4.7), V3(-4.15, 1.38, 3.7), V3(-5.1, 0.95, -0.6), V3(-5.1, 0.95, 0.3), k, { ...LOOKS.night, fov: 40 }, t);
      blit(); vignette2D(0.26, '6,8,16');
    } });
    cue(st + 0.02, 'steps', { gain: 0.34, dur: 0.9 }); cue(st + 0.04, 'whoosh', { gain: 0.3, dur: 0.7 }); cue(st + 0.02, 'heartbeat', { gain: 0.45 }); }

  // S72 â€” "Our front door was back."
  { const st = cut(74), tb = Wd('back', 74);
    add({ id: 'S72', at: st, note: 'dusk, from the road: the whole front door is there again, green and shut, warm lamp glow on the step; slow push in on the door', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.3 });
      setHouse(HN, { door: true, broken: false }); hide(HN_ALL); const k = eo(clamp(lt / d));
      shoot(HN.scene, V3(1.0, 1.45, 9.45), V3(0.6, 1.32, 8.0), V3(0.1, 1.62, 0.2), V3(0.1, 1.66, 0.2), k, { ...LOOKS.night, fov: 38 }, t);
      blit(); vignette2D(0.18, '8,10,20');
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.35 }); cue(tb, 'ding', { gain: 0.32 }); cue(st + 0.04, 'whoosh', { gain: 0.24, dur: 0.7 }); }

  // S73 â€” "The kitchen window. Back. Every curtain. Every brick."
  { const st = cut(75);
    add({ id: 'S73', at: st, note: 'dusk, closer: the kitchen window is whole again, curtains behind the glass, every brick back in the wall; the camera tilts up the wall and sparkles catch the glass', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.2 });
      setHouse(HN, { door: true, broken: false }); hide(HN_ALL); const k = eo(clamp(lt / d));
      shoot(HN.scene, V3(1.4, 1.5, 5.45), V3(1.78, 1.5, 4.4), V3(2.35, 1.72, 0.2), V3(2.42, 1.9, 0.2), k, { ...LOOKS.night, fov: 34 }, t);
      blit(); sparkles2D(t, { x: 0.58, y: 0.42, n: 12, spread: 0.14, dy: 0.1, a: 0.65 * clamp((lt - 0.25) / 0.5), seed: 7, col: '255,226,150' }); vignette2D(0.18, '8,10,20');
    } });
    cue(st + 0.02, 'sparkle', { gain: 0.38 }); cue(st + 0.04, 'whoosh', { gain: 0.22, dur: 0.7 }); }

  // S74 â€” "Ollie was sitting on the step."
  { const st = cut(76);
    add({ id: 'S74', at: st, note: 'dusk: Ollie sits on the front step with his backpack beside him, looking up the path; Bea walks in from the right and stops in front of him', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.25 });
      setHouse(HN, { door: true, broken: false }); hide(HN_ALL); const k = eo(clamp(lt / d));
      pSit(hnOllie, 0.25, -0.185, 0.95, 10, SIT({ mood: 'sad', armL: [42, -6], armR: [42, 8], look: [0.15, 0.05], head: [0, 6, 0], blink: bio(t, 'hnOllie') }));
      shoot(HN.scene, V3(1.02, 1.05, 3.4), V3(0.74, 0.95, 2.6), V3(0.22, 0.8, 1.0), V3(0.24, 0.76, 1.0), k, { ...LOOKS.night, fov: 36 }, t);
      blit(); vignette2D(0.18, '8,10,20');
    } });
    cue(st + 0.15, 'pop', { gain: 0.25 }); cue(st + 0.02, 'heartbeat', { gain: 0.3 }); }

  // S75 â€” He said, "I saw it come back."
  { const st = cut(77), ts = Wd('saw', 77);
    add({ id: 'S75', at: st, note: 'close two-shot on the step: Ollie looks up, smiles and points at the house - "I saw it come back"; Bea leans down toward him, hand on his shoulder, half laughing, half crying', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0.2 });
      setHouse(HN, { door: true, broken: false }); hide(HN_ALL); const k = eo(clamp(lt / d)), kp = eio(clamp((lt - 0.1) / 0.5));
      pSit(hnOllie, 0.34, -0.185, 0.98, 12, SIT({ mood: 'happy', armL: [42, -6], armR: [lerp(50, 128 + 6 * Math.sin(t * 7), kp), 4], look: [0.1, -0.15], head: [0, -4, 6], blink: bio(t, 'hnOllie'), talk: say(77, t) }));
      pStand(hnBea, -0.44, 1.62, -8, STAND({ mood: t > ts ? 'happy' : 'sad', tears: 1, tearPh: (t * 1.1) % 1, armL: [64, -26], armR: [36, 8], look: [0.4, 0.35], head: [0, 10, -4], blink: bio(t, 'hnBea'), lean: 11 }));
      shoot(HN.scene, V3(0.48, 1.16, 4.45), V3(0.32, 1.02, 3.7), V3(-0.05, 0.86, 1.2), V3(-0.05, 0.86, 1.2), k, { ...LOOKS.night, fov: 46 }, t);
      blit(); sparkles2D(t, { x: 0.6, y: 0.36, n: 8, spread: 0.08, dy: 0.06, a: 0.45 * clamp((t - ts + 0.2) / 0.4), seed: 5, col: '255,226,150' }); vignette2D(0.18, '8,10,20');
    } });
    cue(st + 0.02, 'heartbeat', { gain: 0.3 }); cue(ts, 'pop', { gain: 0.36 }); cue(ts + 0.15, 'sparkle', { gain: 0.25 }); }

  // ---------------------------------------------------------------------------------------------------------
  //  NEXT MORNING â€” the ending (lines 78-84)
  // ---------------------------------------------------------------------------------------------------------

  // S76 â€” "Next morning, the five squares were white."
  { const st = cut(78);
    add({ id: 'S76', at: st, note: 'the wall in morning light: under OLLIE, all five rows are clean white squares now; slow push-in on the name and the five squares', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      resetWall(5); wlCloth.visible = false;
      const k = eo(clamp(lt / d));
      shoot(WL, V3(1.1, 2.8, 6.3), V3(1.05, 2.52, 5.45), V3(1.06, 2.46, 0), V3(1.05, 2.4, 0), k, { ...LOOKS.wall, fov: 34 }, t);
      blit(); sparkles2D(t, { x: 0.55, y: 0.42, n: 10, spread: 0.13, dy: 0.13, a: 0.5 * clamp((lt - 0.2) / 0.5), seed: 4, col: '255,236,170' }); vignette2D(0.18, '6,10,8');
    } });
    cue(st + 0.02, 'sparkle', { gain: 0.38 }); cue(st + 0.2, 'ding', { gain: 0.3 }); }

  // S77 â€” "Ollie ate his lunch today."
  { const st = cut(79);
    add({ id: 'S77', at: st, note: 'the canteen at lunch: Ollie sits at table 1 with a full tray of fish pie and peas and tucks in happily with a fork; Bea beside him, smiling; kids eating behind', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(5); CANT.clock.userData.set(12, 20); CANT.winMat.color.set('#FFFFFF'); cOllieTray.visible = true;
      const k = eo(clamp(lt / d)), cyc = (lt % 0.55) / 0.55, up = cyc < 0.3 ? eio(clamp(cyc / 0.3)) : 1 - eio(clamp((cyc - 0.3) / 0.26));
      cOllie.hold('R', forkC);
      pSit(cOllie, -2.82, 0.055, -4.02, 0, SIT({ mood: 'happy', armL: [50, -6], armR: [lerp(48, 122, up), -8], look: [0, 0.3 - 0.25 * up], head: [0, 6 + 4 * up, 0], talk: up < 0.35 ? 0.35 + 0.3 * Math.abs(Math.sin(t * 10)) : 0, blink: bio(t, 'cOllie') }));
      pSit(cBea, -1.78, -0.04, -4.02, 0, SIT({ mood: 'happy', armL: [50, -6], armR: [56, 10], look: [-0.5, 0.2], head: [-10, 2, 0], blink: bio(t, 0.4), talk: 0 }));
      pSit(cK1, 1.78, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [52, -6], armR: [58, 8], look: [0, 0.2] })); pSit(cK2, 2.82, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [52, -6], armR: [56, 8], look: [0, 0.2] }));
      cK1Tray.visible = true; cK2Tray.visible = true;
      shoot(CANT.scene, V3(-0.95, 1.5, -0.35), V3(-1.42, 1.28, -1.15), V3(-2.32, 0.97, -3.86), V3(-2.38, 0.97, -3.9), k, { ...LOOKS.room, fov: 46 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.3 }); cue(st + 0.25, 'chirp', { gain: 0.25, dur: 1.1 }); }

  // S78 â€” "All of it. Then he asked for seconds."
  { const st = cut(80), ts = Wd('seconds', 80);
    add({ id: 'S78', at: st, note: 'Ollie grins and hoists his empty plate high above his head toward the counter - seconds!; Bea tips her head back laughing beside him; kids and trays behind', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(5); CANT.clock.userData.set(12, 22); CANT.winMat.color.set('#FFFFFF');
      const k = eo(clamp(lt / d)), ks = eio(clamp((t - ts + 0.2) / 0.4));
      cOllie.hold('R', plateEmpty);
      pSit(cOllie, -2.82, 0.055, -4.02, 0, SIT({ mood: 'grin', armL: [50, -6], armR: [lerp(64, 152, ks), lerp(6, 10, ks)], look: [0.1, -0.2 + 0.3 * ks], head: [0, -6, 3 * ks], blink: bio(t, 0.2), talk: say(80, t) }));
      pSit(cBea, -1.78, -0.04, -4.02, 0, SIT({ mood: 'laugh', armL: [52, -6], armR: [66 + 8 * Math.sin(t * 10), 10], look: [-0.5, 0.2], head: [-8, -8, 0], blink: 0 }));
      pSit(cK1, 1.78, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [52, -6], armR: [58, 8], look: [0, 0.2] })); pSit(cK2, 2.82, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [52, -6], armR: [56, 8], look: [0, 0.2] }));
      cK1Tray.visible = true; cK2Tray.visible = true;
      shoot(CANT.scene, V3(-1.05, 1.42, -0.45), V3(-1.5, 1.26, -1.3), V3(-2.4, 1.0, -3.86), V3(-2.38, 1.12, -3.88), k, { ...LOOKS.room, fov: 50 }, t);
      blit(); vignette2D(0.16, '10,14,18');
      if (t > ts) sparkles2D(t, { x: 0.44, y: 0.3, n: 8, spread: 0.07, dy: 0.06, a: 0.55 * clamp((t - ts) / 0.25), seed: 6, col: '255,228,150' });
    } });
    cue(st + 0.02, 'pop', { gain: 0.22 }); cue(ts, 'pop', { gain: 0.42 }); cue(ts + 0.12, 'ding', { gain: 0.25 }); }

  // S79 â€” "I still clear my plate. Every day."
  { const st = cut(81), te = Wd('Every', 81);
    add({ id: 'S79', at: st, note: 'close on Bea at the table with her own clean plate and fork; she finishes the last bite, looks up at camera and gives a small, sure smile; Ollie beside her, content', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(5); CANT.clock.userData.set(12, 25); CANT.winMat.color.set('#FFFFFF'); cEmptyTray.visible = true;
      const k = eo(clamp(lt / d)), cyc = (lt % 0.6) / 0.6, up = cyc < 0.3 ? eio(clamp(cyc / 0.3)) : 1 - eio(clamp((cyc - 0.3) / 0.28));
      cBea.hold('R', forkC);
      pSit(cBea, -1.78, -0.04, -4.02, 0, SIT({ mood: 'happy', armL: [50, -6], armR: [lerp(48, 118, up), -8], look: [lerp(-0.3, 0.05, eio(clamp((t - te + 0.3) / 0.4))), 0.15], head: [0, 4, 0], talk: t < te - 0.1 ? 0.3 + 0.25 * Math.abs(Math.sin(t * 10)) : 0, blink: bio(t, 'cBea') }));
      pSit(cOllie, -2.82, 0.055, -4.02, 0, SIT({ mood: 'happy', armL: [50, -6], armR: [52, 8], look: [0.4, 0.1], head: [10, 4, 0], blink: bio(t, 0.4) }));
      shoot(CANT.scene, V3(-1.32, 1.26, -1.8), V3(-1.66, 1.14, -2.35), V3(-1.86, 1.02, -3.84), V3(-1.82, 1.05, -3.9), k, { ...LOOKS.room, fov: 30 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.02, 'pop', { gain: 0.24 }); cue(te, 'ding', { gain: 0.25 }); }

  // S80 â€” "In this town, the canteen doesn't take money."
  { const st = cut(82);
    add({ id: 'S80', at: st, note: 'canteen wide, busier now: kids at every table with trays, Ollie and Bea eating at table 1, Okafor behind the till, the debt wall with OLLIE\'s five white squares behind her; the camera cranes up and back', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(5); CANT.clock.userData.set(12, 30); CANT.winMat.color.set('#FFFFFF');
      const k = eo(clamp(lt / d));
      cOllieTray.visible = true; cEmptyTray.visible = true; cK1Tray.visible = true; cK2Tray.visible = true;
      cOllie.hold('R', forkC);
      pSit(cOllie, -2.82, 0.055, -4.02, 0, SIT({ mood: 'happy', armL: [50, -6], armR: [66 + 10 * Math.sin(t * 6), -8], look: [0, 0.2], blink: bio(t, 'cOllie') }));
      pSit(cBea, -1.78, -0.04, -4.02, 0, SIT({ mood: 'happy', armL: [50, -6], armR: [56, 10], look: [0.1, 0.1], blink: bio(t, 0.4) }));
      pSit(cK1, 1.78, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [52, -6], armR: [58, 8], look: [0, 0.2], blink: bio(t, 0.2) }));
      pSit(cK2, 2.82, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [52, -6], armR: [56, 8], look: [0, 0.2] }));
      pStand(cOkafor, 0.55, -7.15, 4, STAND({ mood: 'happy', armL: POSE.cross, armR: POSE.cross, look: [0.2, 0], blink: bio(t, 'cOkafor'), bob: 0.02 }));
      shoot(CANT.scene, V3(2.65, 1.62, -1.3), V3(0.4, 2.35, 1.75), V3(-0.4, 1.25, -6.2), V3(-0.15, 1.38, -6.4), k, { ...LOOKS.room, fov: 40 }, t);
      blit(); vignette2D(0.16, '10,14,18');
    } });
    cue(st + 0.02, 'chirp', { gain: 0.32, dur: 1.5 }); cue(st + 0.1, 'whoosh', { gain: 0.3, dur: 1.0 }); }

  // S81 â€” "It takes what you leave."
  { const st = cut(83), tt = Wd('takes', 83);
    add({ id: 'S81', at: st, note: 'wall close-up: drift from the left-hand white squares across to the old yellowed square with Rule 13 pencilled in its corner; push in on the corner', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      resetWall(5); wlCloth.visible = false;
      const k = eo(clamp(lt / d)), kp = eio(clamp((lt - 0.08) / 0.55));
      shoot(WL, V3(-0.55, 1.5, 4.3), V3(1.24, 1.14, 3.32), V3(-0.4, 1.3, 0), mix(V3(-0.4, 1.3, 0), V3(1.28, 0.86, 0), kp), k * 0.35 + kp * 0.65, { ...LOOKS.wall, fov: 34 }, t);
      blit(); sparkles2D(t, { x: 0.63, y: 0.5, n: 6, spread: 0.05, dy: 0.04, a: 0.4 * clamp((lt - 0.85) / 0.4), seed: 9, col: '255,232,170' }); vignette2D(0.2, '6,10,8');
    } });
    cue(tt, 'tock', { gain: 0.32 }); cue(st + 0.02, 'heartbeat', { gain: 0.24 }); }

  // S82 â€” "So nobody leaves anything anymore."
  { const st = cut(84);
    add({ id: 'S82', at: st, note: 'final crane shot: the whole canteen full of kids with clean trays, Ollie holding up his empty plate at table 1, Bea beside him, Okafor at the till; the debt wall with five white squares; pull up and back to end', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      cantReset(); cantWallState(5); CANT.clock.userData.set(12, 35); CANT.winMat.color.set('#FFFFFF');
      const k = eo(clamp(lt / d));
      cOllieTray.visible = true; cEmptyTray.visible = true; cK1Tray.visible = true; cK2Tray.visible = true;
      cOllie.hold('R', plateEmpty);
      pSit(cOllie, -2.82, 0.055, -4.02, 0, SIT({ mood: 'grin', armL: [50, -6], armR: [148 + 4 * Math.sin(t * 6), 8], look: [0.1, -0.1], head: [0, -4, 0], blink: bio(t, 'cOllie') }));
      pSit(cBea, -1.78, -0.04, -4.02, 0, SIT({ mood: 'happy', armL: [50, -6], armR: [58, 10], look: [0.3, 0.15], blink: bio(t, 0.4) }));
      pSit(cK1, 1.78, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [52, -6], armR: [58, 8], look: [0, 0.2] })); pSit(cK2, 2.82, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [52, -6], armR: [56, 8], look: [0, 0.2] }));
      cK1Tray.visible = true; cK2Tray.visible = true; cK3Tray.visible = true; cK4Tray.visible = true;
      pSit(cK3, -2.82, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [52, -6], armR: [58, 8], look: [0, 0.2], blink: bio(t, 0.3) })); pSit(cK4, -1.78, -0.04, -1.52, 0, SIT({ mood: 'happy', armL: [52, -6], armR: [56, 8], look: [0, 0.2] }));
      pStand(cOkafor, 0.55, -7.15, 4, STAND({ mood: 'happy', armL: POSE.cross, armR: POSE.cross, look: [0.2, 0], blink: bio(t, 'cOkafor') }));
      shoot(CANT.scene, V3(-2.6, 1.56, -2.9), V3(-0.2, 2.45, 3.3), V3(-0.1, 1.15, -5.2), V3(0, 1.56, -6.3), k, { ...LOOKS.room, fov: 40 }, t);
      blit(); vignette2D(0.18, '10,14,18');
    } });
    cue(st + 0.02, 'chirp', { gain: 0.34, dur: 1.5 }); cue(st + 0.1, 'whoosh', { gain: 0.3, dur: 1.0 }); cue(st + 0.45, 'ding', { gain: 0.22 }); }

  return { shots: S, cues: CUES, camReport: () => kit.report() };
}
