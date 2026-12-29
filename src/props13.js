// Rule 13 Town — Case 03 "Every Note From Home Comes True": original props + textures, all drawn in code (no external assets).
// Palette: paper cream, ink navy, red signature ink, brass hatch, school-day daylight; night navy at the gate. Mustard = Tess.
import * as THREE from 'three';
import { canvasTex, mat } from './core/world.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
export const glow = (col, i = 1.5) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, roughness: 0.4 });
export const INK = '#22315A', RED = '#B22A20', PAPER = '#F8F1DF', PAPER_Y = '#E4CC86', BRASS = '#D8A93C', BLUE_INK = '#1F3A8A';
export const plateMat = () => new THREE.MeshStandardMaterial({ color: '#C9963A', metalness: 0.75, roughness: 0.32, emissive: '#3A2606', emissiveIntensity: 0.3 });
export const alumMat = () => new THREE.MeshStandardMaterial({ color: '#C6D0D8', metalness: 0.55, roughness: 0.38, emissive: '#1A2026', emissiveIntensity: 0.2 });

// ---------- generic 2D texture helpers ----------
export function txtTex(key, lines, { w = 512, h = 256, bg = '#D8A93C', fg = '#221508', font = '900 120px Inter', border = null, line = null } = {}) {
  return canvasTex('c3t' + key, w, h, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(6, Math.round(W * 0.03)); g.strokeRect(7, 7, W - 14, H - 14); }
    const base = parseInt((font.match(/(\d+)px/) || [0, 60])[1], 10);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const y0 = line ? H * 0.42 : H / 2;
    lines.forEach((l, i) => {
      let size = base, f = font.replace(/\d+px/, size + 'px'); g.font = f;
      while (g.measureText(l).width > W * 0.88 && size > 8) { size -= 2; f = font.replace(/\d+px/, size + 'px'); g.font = f; }
      g.fillStyle = Array.isArray(fg) ? (fg[i] || fg[0]) : fg;
      g.fillText(l, W / 2, y0 + (i - (lines.length - 1) / 2) * size * 1.12);
    });
    if (line) { g.fillStyle = line; g.fillRect(W * 0.12, H * 0.86, W * 0.76, 4); }
  });
}
export function textPanel(key, lines, { w = 1, h = 0.5, bg = '#D8A93C', fg = '#221508', font = '900 120px Inter', border = null, emissive = 0, rough = 0.5, metal = 0.08, line = null } = {}) {
  const px = 640, py = Math.max(64, Math.round(640 * h / w));
  const tex = txtTex(key, lines, { w: px, h: py, bg, fg, font, border, line });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: metal });
  if (emissive) { m.emissive = new THREE.Color('#FFFFFF'); m.emissiveMap = tex; m.emissiveIntensity = emissive; }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.castShadow = false; return mesh;
}
export function paperTex(key, { w = 512, h = 256, draw }) { return canvasTex('c3p' + key, w, h, draw); }
export function tileTex(col, key, rep = [3, 2]) {
  return canvasTex('c3k' + key + col, 128, 128, (g, W, H) => {
    g.fillStyle = col; g.fillRect(0, 0, W, H);
    g.strokeStyle = shade(col, 0.84); g.lineWidth = 3;
    for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, H); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(W, i * 64); g.stroke(); }
  }, rep);
}
export function wallpaperTex(col, key, rep = [3, 2]) {
  return canvasTex('c3w' + key + col, 128, 128, (g, W, H) => {
    g.fillStyle = col; g.fillRect(0, 0, W, H);
    g.strokeStyle = shade(col, 0.9); g.lineWidth = 2; for (let x = 0; x <= W; x += 32) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
    g.fillStyle = shade(col, 1.08); for (let y = 16; y < H; y += 32) for (let x = 16; x < W; x += 32) { g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
  }, rep);
}
export function woodFloorTex(col, key, rep = [3, 6]) {
  return canvasTex('c3f' + key + col, 256, 256, (g, W, H) => {
    const n = 5, ph = H / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = shade(col, 0.88 + rnd(i + key.length) * 0.2); g.fillRect(0, i * ph, W, ph);
      g.fillStyle = shade(col, 0.66); g.fillRect(0, i * ph, W, 3);
      const jx = rnd(i * 7 + 1) * W; g.fillRect(jx, i * ph, 3, ph);
    }
  }, rep);
}
function TWblkHelper(w, h, d, material, x = 0, y = 0, z = 0, parent = null, r = 0.03) {
  const geo = new THREE.BoxGeometry(w, h, d, 2, 2, 2), p = geo.attributes.position, v = new THREE.Vector3(), inner = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    inner.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
    v.sub(inner); if (v.lengthSq() > 1e-9) v.setLength(r); v.add(inner); p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const m = typeof material === 'string' ? new THREE.MeshStandardMaterial({ color: material, roughness: 0.55 }) : material;
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (parent) parent.add(o); return o;
}
export const blk = TWblkHelper;

// ---------- NOTE FROM HOME: the paper slip (canvas texture) ----------
function squiggle(g, x, y, s, col) {
  g.save(); g.strokeStyle = col; g.lineWidth = 5 * s; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.bezierCurveTo(x + 16 * s, y - 44 * s, x + 34 * s, y + 18 * s, x + 50 * s, y - 14 * s);
  g.bezierCurveTo(x + 62 * s, y - 40 * s, x + 68 * s, y + 12 * s, x + 92 * s, y - 8 * s);
  g.bezierCurveTo(x + 112 * s, y - 24 * s, x + 120 * s, y + 2 * s, x + 144 * s, y - 10 * s);
  g.stroke();
  g.beginPath(); g.moveTo(x + 8 * s, y + 12 * s); g.bezierCurveTo(x + 48 * s, y + 26 * s, x + 100 * s, y + 2 * s, x + 150 * s, y + 14 * s); g.stroke();
  g.restore();
}
function scribbleBox(g, x0, y0, x1, y1) {
  g.save(); g.strokeStyle = '#1A1A1E'; g.lineWidth = 6; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    g.beginPath(); const yy = y0 + (i / 8) * (y1 - y0);
    g.moveTo(x0, yy); g.lineTo(x1, yy + ((i % 2) ? 1 : -1) * 2); g.stroke();
  }
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x0 + (i / 5) * (x1 - x0), y0 - 2); g.lineTo(x0 + (i / 5) * (x1 - x0) + 6, y1 + 2); g.stroke(); }
  g.restore();
}
function stampBox(g, W, H, text, col = '#C0281E', rot = -0.14, sc = 1, cx = 0.68, cy = 0.74) {
  g.save(); g.translate(W * cx, H * cy); g.rotate(rot); g.scale(sc, sc);
  g.strokeStyle = col; g.fillStyle = 'rgba(192,40,30,0.08)'; g.lineWidth = 7; g.lineJoin = 'round';
  const bw = W * 0.34, bh = H * 0.17;
  g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 10); g.fill(); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.roundRect(-bw / 2 + 8, -bh / 2 + 8, bw - 16, bh - 16, 6); g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = bh * 0.56; g.font = `900 ${fs}px Inter`;
  while (g.measureText(text).width > bw - 30 && fs > 12) { fs -= 2; g.font = `900 ${fs}px Inter`; }
  g.fillText(text, 0, 2);
  g.restore();
}

/** spec: { lines:[string|{t,size,col,gap}], header, sign:'mum'|'none'|'text', signCol, stamp, yellow, scribble:[x0,y0,x1,y1], date, big, w, h } */
export function noteTex(key, sp = {}) {
  const { w = 660, h = 468, lines = [], header = 'NOTE FROM HOME', sign = 'mum', signCol = RED, stamp = null, stampCx = 0.69, stampCy = 0.75, stampSc = 1, yellow = false, scribble = null, date = null, big = 1, headCol = '#2A3A6A', noRule = false, top = 0.30 } = sp;
  return canvasTex('c3note_' + key + '_' + JSON.stringify([lines, header, sign, signCol, stamp, stampCx, stampCy, stampSc, yellow, scribble, date, big, w, h, noRule, top]), w, h, (g, W, H) => {
    g.fillStyle = yellow ? PAPER_Y : PAPER; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${yellow ? '110,80,26' : '176,156,116'},${(0.03 + rnd(i) * 0.05).toFixed(3)})`; g.beginPath(); g.arc(rnd(i * 2.3 + key.length) * W, rnd(i * 4.1 + 3) * H, 10 + rnd(i) * 30, 0, 7); g.fill(); }
    if (yellow) { g.strokeStyle = 'rgba(120,90,40,0.35)'; g.lineWidth = 3; g.strokeRect(14, 14, W - 28, H - 28); }
    if (!noRule) {
      g.strokeStyle = 'rgba(90,130,180,0.30)'; g.lineWidth = 2;
      for (let y = H * 0.36; y < H * 0.92; y += 46) { g.beginPath(); g.moveTo(W * 0.07, y); g.lineTo(W * 0.93, y); g.stroke(); }
      g.strokeStyle = 'rgba(200,70,60,0.38)'; g.beginPath(); g.moveTo(W * 0.105, H * 0.16); g.lineTo(W * 0.105, H * 0.93); g.stroke();
    }
    // header
    g.fillStyle = headCol; g.font = '800 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(header, W / 2, H * 0.1);
    g.fillStyle = RED; g.fillRect(W * 0.22, H * 0.148, W * 0.56, 4);
    if (date != null) { g.font = 'italic 700 34px Caladea, Georgia, serif'; g.fillStyle = INK; g.textAlign = 'right'; g.fillText(date, W * 0.94, H * 0.1); }
    // body
    g.textAlign = 'left';
    let y = H * top;
    lines.forEach((ln) => {
      const s = typeof ln === 'string' ? ln : ln.t; const size = (typeof ln === 'string' ? 44 : (ln.size || 44)) * big;
      let sz = size; g.font = `italic 700 ${sz}px Caladea, Georgia, serif`;
      while (g.measureText(s).width > W * 0.84 && sz > 18) { sz -= 2; g.font = `italic 700 ${sz}px Caladea, Georgia, serif`; }
      g.fillStyle = (typeof ln === 'object' && ln.col) || INK;
      g.fillText(s, W * 0.13, y + (typeof ln === 'object' && ln.dy ? ln.dy : 0));
      y += (typeof ln === 'object' && ln.gap) || 56;
    });
    if (scribble) scribbleBox(g, scribble[0] * W, scribble[1] * H, scribble[2] * W, scribble[3] * H);
    // signature
    if (sign) {
      g.fillStyle = '#3A4A6A'; g.font = '700 28px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Signed:', W * 0.13, H * 0.80);
      g.strokeStyle = signCol; g.lineWidth = 4; g.beginPath(); g.moveTo(W * 0.135, H * 0.86); g.lineTo(W * 0.36, H * 0.86); g.stroke();
      if (sign === 'mum') squiggle(g, W * 0.145, H * 0.825, 1.05, signCol);
      else if (sign !== 'none') squiggle(g, W * 0.145, H * 0.825, 1.05, signCol);
    }
    if (stamp) stampBox(g, W, H, stamp, '#C0281E', -0.15, stampSc, stampCx, stampCy);
  });
}
export function makeNote(key, sp = {}, { w = 0.62, h = 0.44 } = {}) {
  const base = { w: 660, h: 468, ...sp };
  const m = new THREE.MeshStandardMaterial({ map: noteTex(key, base), roughness: 0.92, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.castShadow = false; mesh.receiveShadow = true;
  mesh.userData.setSpec = (k, s2) => { m.map = noteTex(k, { ...base, ...s2 }); m.needsUpdate = true; };
  return mesh;
}

/** a plain worksheet / test paper (landscape). spec: { header, lines:[string], grade, sub, col } */
export function makeSheet(key, sp = {}, { w = 0.42, h = 0.3 } = {}) {
  const { header = 'MATHS TEST', sub = 'Name: ______', lines = [], grade = null, bg = '#FBF7EC', fg = '#22315A' } = sp;
  const tex = canvasTex('c3sheet_' + key + JSON.stringify(sp), 640, 460, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(40,60,100,0.35)'; g.lineWidth = 3; g.strokeRect(10, 10, W - 20, H - 20);
    g.fillStyle = fg; g.font = '800 40px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(header, W / 2, 50);
    g.font = 'italic 700 30px Caladea, Georgia, serif'; g.textAlign = 'left'; g.fillText(sub, 44, 100);
    g.strokeStyle = 'rgba(34,49,90,0.45)'; g.lineWidth = 3;
    lines.forEach((l, i) => { g.fillStyle = fg; g.font = 'italic 700 34px Caladea, Georgia, serif'; g.fillText(l, 48, 156 + i * 58); g.beginPath(); g.moveTo(48, 182 + i * 58); g.lineTo(W - 48, 182 + i * 58); g.stroke(); });
    if (grade) {
      g.save(); g.translate(W - 96, H - 88); g.rotate(-0.18);
      g.strokeStyle = '#C0281E'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.stroke();
      g.fillStyle = '#C0281E'; g.font = '900 86px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(grade, 0, 4);
      g.restore();
    }
  });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.userData.setSpec = (k, s2) => { m.map = canvasTex('c3sheet2_' + k + JSON.stringify(s2), 640, 460, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); }); m.needsUpdate = true; };
  return mesh;
}

// ---------- the chalkboard / wall textures ----------
export function boardTex(key, lines, { w = 900, h = 340, bg = '#2F5D46', fg = '#F4F1EA' } = {}) {
  return canvasTex('c3board_' + key, w, h, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.025)'; g.fillRect(rnd(i * 2.2) * W, rnd(i * 5.1) * H, 60 + rnd(i) * 120, 4); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((l, i) => {
      let fs = Math.round(H * 0.5 / n * 1.15); g.font = `italic 700 ${fs}px Caladea, Georgia, serif`;
      while (g.measureText(l).width > W * 0.9 && fs > 14) { fs -= 2; g.font = `italic 700 ${fs}px Caladea, Georgia, serif`; }
      g.fillText(l, W / 2, H * (i + 0.5) / n + 4);
    });
  });
}
export function makeBoardMesh(key, lines, { w = 3.6, h = 1.36, bg = '#2F5D46', fg = '#F4F1EA', frame = '#8A5A3A' } = {}) {
  const tex = boardTex(key, lines, { w: 900, h: Math.max(200, Math.round(900 * h / w)), bg, fg });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), [mat({ color: frame }), mat({ color: frame }), mat({ color: frame }), mat({ color: frame }), m, mat({ color: frame })]); mesh.castShadow = true;
  return mesh;
}
/** a picture hanging on a wall: poster / notice with lines of text */
export function makePoster(key, title, lines, { w = 0.8, h = 1.0, bg = '#F6EEDB', fg = '#2A2A33', accent = '#B22A20' } = {}) {
  const tex = canvasTex('c3poster_' + key, 400, Math.round(400 * h / w), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = accent; g.fillRect(0, 0, W, H * 0.16);
    g.fillStyle = bg; g.font = '900 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, W / 2, H * 0.085);
    g.fillStyle = fg; lines.forEach((l, i) => { g.font = '700 26px Inter'; g.fillText(l, W / 2, H * 0.28 + i * 44); });
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 })); return m;
}

// ---------- wall clock / phone ----------
export function makeWallClock() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 32), new THREE.MeshStandardMaterial({ color: '#2A2018', roughness: 0.5, metalness: 0.2 }));
  body.rotation.x = Math.PI / 2; g.add(body);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), new THREE.MeshStandardMaterial({ map: canvasTex('c3clockface', 256, 256, (c) => {
    c.fillStyle = '#F3EAD8'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill();
    c.fillStyle = '#221712'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.save(); c.translate(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); c.rotate(a); c.fillRect(i % 3 ? -3 : -6, -12, i % 3 ? 6 : 12, i % 3 ? 16 : 24); c.restore(); }
    c.fillStyle = '#8A2418'; c.font = '900 30px Inter'; c.textAlign = 'center'; c.fillText('12', 128, 52); c.fillText('6', 128, 228); c.fillText('9', 44, 140); c.fillText('3', 212, 140);
  }), roughness: 0.55, emissive: '#3A2C18', emissiveIntensity: 0.25 }));
  face.position.z = 0.033; g.add(face);
  const hand = (len, w, col) => { const p = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.012), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })); m.position.y = len / 2 - 0.03; p.add(m); p.position.z = 0.045; g.add(p); return p; };
  const hh = hand(0.17, 0.035, '#221712'), mh = hand(0.25, 0.024, '#221712'), sh = hand(0.27, 0.012, '#B22A20');
  sh.position.z = 0.052;
  g.userData.set = (hours, mins) => { mh.rotation.z = -(mins / 60) * Math.PI * 2; hh.rotation.z = -(((hours % 12) + mins / 60) / 12) * Math.PI * 2; };
  g.userData.set(8, 0);
  return g;
}
export function phoneTex(key, state = 'lock') {
  return canvasTex('c3phone_' + key + state, 300, 620, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, state === 'lock' ? '#23305A' : '#1B2748'); gr.addColorStop(1, '#0E1526');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (state === 'lock') {
      g.fillStyle = '#FFFFFF'; g.font = '800 26px Inter'; g.fillText('FRIDAY 12', W / 2, 70);
      g.font = '900 104px Inter'; g.fillText('10:32', W / 2, 150);
      // notification card
      g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.roundRect(24, 250, W - 48, 128, 22); g.fill();
      g.fillStyle = '#FFD43B'; g.beginPath(); g.arc(62, 292, 22, 0, 7); g.fill();
      g.fillStyle = '#1B2748'; g.font = '900 26px Inter'; g.fillText('M', 62, 294);
      g.fillStyle = '#FFFFFF'; g.textAlign = 'left'; g.font = '800 30px Inter'; g.fillText('MUM', 96, 284); g.fillStyle = '#FF6B5E'; g.font = '700 22px Inter'; g.fillText('now', 96, 316);
      g.fillStyle = '#E8EEF8'; g.font = '700 26px Inter'; g.fillText('Voice note  ·  0:14', 46, 352);
      // mic dot
      g.fillStyle = '#E23B2E'; g.beginPath(); g.arc(250, 292, 14, 0, 7); g.fill();
      g.fillStyle = '#FFFFFF'; g.fillRect(246, 282, 8, 14); g.fillStyle = '#E23B2E'; g.fillRect(246, 292, 8, 5);
    } else {
      g.fillStyle = '#9FB4D8'; g.font = '700 28px Inter'; g.fillText('‹  Messages', 90, 52);
      g.fillStyle = '#FFFFFF'; g.font = '900 46px Inter'; g.fillText('MUM', W / 2, 130);
      g.fillStyle = '#9FB4D8'; g.font = '700 24px Inter'; g.fillText('Voice note', W / 2, 176);
      // waveform bars
      const n = 22; for (let i = 0; i < n; i++) { const hh = 26 + rnd(i * 3.3 + 1) * 92 * (state === 'play' ? (0.45 + 0.55 * Math.abs(Math.sin(i * 0.7 + 1))) : 1); g.fillStyle = state === 'play' && i < 9 ? '#F2C230' : '#C9D6F2'; g.beginPath(); g.roundRect(36 + i * 10.6, 300 - hh / 2, 6.5, hh, 3); g.fill(); }
      g.fillStyle = '#FFFFFF'; g.font = '800 30px Inter'; g.fillText(state === 'play' ? '0:07 / 0:14' : '0:14', W / 2, 420);
      g.fillStyle = '#FFD43B'; g.beginPath(); g.arc(W / 2, 510, 38, 0, 7); g.fill();
      g.fillStyle = '#1B2748'; g.beginPath(); g.moveTo(W / 2 - 12, 490); g.lineTo(W / 2 + 18, 510); g.lineTo(W / 2 - 12, 530); g.closePath(); g.fill();
    }
  });
}
export function makePhone(state = 'lock', key = 'a') {
  const g = new THREE.Group();
  blk(0.078, 0.16, 0.01, '#16181D', 0, 0, 0, g, 0.012);
  const tex = phoneTex(key, state);
  const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.145), m); scr.position.z = 0.0056; g.add(scr);
  g.userData.setScreen = (st, k2 = key) => { m.map = phoneTex(k2, st); m.needsUpdate = true; };
  return g;
}

// ---------- furniture ----------
export function makeTable({ w = 1.5, d = 0.95, h = 0.76, col = '#C8925A', legCol = '#8A5A3A', r = 0.04 } = {}) {
  const g = new THREE.Group();
  blk(w, 0.07, d, col, 0, h - 0.035, 0, g, r);
  [[-w / 2 + 0.1, -d / 2 + 0.1], [w / 2 - 0.1, -d / 2 + 0.1], [-w / 2 + 0.1, d / 2 - 0.1], [w / 2 - 0.1, d / 2 - 0.1]].forEach(([x, z]) => blk(0.08, h - 0.06, 0.08, legCol, x, (h - 0.06) / 2, z, g, 0.02));
  return g;
}
/** a wooden dining chair; faces +z (sitter faces +z). seat top y = 0.46 */
export function makeChair(col = '#B5703F', seatH = 0.46) {
  const g = new THREE.Group();
  blk(0.44, 0.05, 0.42, col, 0, seatH, 0, g, 0.03);
  blk(0.44, 0.42, 0.05, col, 0, seatH + 0.42, -0.19, g, 0.03);
  [[-0.19, -0.17], [0.19, -0.17], [-0.19, 0.17], [0.19, 0.17]].forEach(([x, z]) => blk(0.05, seatH, 0.05, shade(col, 0.8), x, seatH / 2, z, g, 0.015));
  return g;
}
/** school desk for a seated kid (kid sits behind it at z = -0.30 relative to desk centre, faces +z). top y = 0.6 */
export function makeDesk({ top = '#E3C58C', frame = '#3A4A5A', w = 0.95, d = 0.52 } = {}) {
  const g = new THREE.Group();
  blk(w, 0.05, d, top, 0, 0.6, 0, g, 0.025);
  blk(w - 0.08, 0.2, 0.03, top, 0, 0.46, d / 2 - 0.04, g, 0.015);
  [[-w / 2 + 0.06, -d / 2 + 0.06], [w / 2 - 0.06, -d / 2 + 0.06], [-w / 2 + 0.06, d / 2 - 0.06], [w / 2 - 0.06, d / 2 - 0.06]].forEach(([x, z]) => blk(0.045, 0.58, 0.045, frame, x, 0.29, z, g, 0.015));
  return g;
}
/** school chair for a seated kid; seat top y = 0.40, faces +z */
export function makeKidChair({ seat = '#3C7BD8', frame = '#3A4A5A' } = {}) {
  const g = new THREE.Group();
  blk(0.42, 0.05, 0.4, seat, 0, 0.4, 0, g, 0.03);
  blk(0.42, 0.36, 0.045, seat, 0, 0.72, -0.18, g, 0.03);
  [[-0.18, -0.16], [0.18, -0.16], [-0.18, 0.16], [0.18, 0.16]].forEach(([x, z]) => blk(0.04, 0.4, 0.04, frame, x, 0.2, z, g, 0.012));
  return g;
}
/** plastic hall chair (Tess's cross-country chair); seat top y = 0.42 */
export function makeHallChair(col = '#3C7BD8') {
  const g = new THREE.Group();
  blk(0.46, 0.05, 0.44, col, 0, 0.42, 0, g, 0.04);
  const bk = blk(0.46, 0.44, 0.05, col, 0, 0.78, -0.21, g, 0.04); bk.rotation.x = -0.12;
  [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([x, z]) => blk(0.04, 0.42, 0.04, '#2A3140', x, 0.21, z, g, 0.012));
  return g;
}
/** the high chair Wren sits in; seat top y = 0.52, faces +z */
export function makeHighChair(col = '#C8925A') {
  const g = new THREE.Group(), dk = shade(col, 0.78);
  blk(0.46, 0.05, 0.42, col, 0, 0.52, 0, g, 0.03);
  blk(0.46, 0.46, 0.05, col, 0, 0.98, -0.2, g, 0.03);
  blk(0.56, 0.05, 0.34, col, 0, 0.68, 0.22, g, 0.03);
  [[-0.2, -0.17], [0.2, -0.17], [-0.2, 0.17], [0.2, 0.17]].forEach(([x, z]) => blk(0.055, 0.52, 0.055, dk, x, 0.26, z, g, 0.015));
  blk(0.44, 0.04, 0.04, dk, 0, 0.24, 0.17, g, 0.012);
  return g;
}
/** the fridge: body 0.76 x 1.74 x 0.66, origin at floor centre, front face z = +0.335 */
export function makeFridge() {
  const g = new THREE.Group();
  blk(0.8, 1.76, 0.68, '#DDE1DC', 0, 0.88, -0.02, g, 0.06);
  blk(0.74, 0.56, 0.04, '#F2F4EF', 0, 1.42, 0.325, g, 0.04);
  blk(0.74, 0.98, 0.04, '#F2F4EF', 0, 0.56, 0.325, g, 0.04);
  blk(0.06, 0.34, 0.05, alumMat(), 0.29, 1.3, 0.365, g, 0.02);
  blk(0.06, 0.5, 0.05, alumMat(), 0.29, 0.74, 0.365, g, 0.02);
  blk(0.8, 0.06, 0.66, '#8E979E', 0, 0.03, -0.02, g, 0.02);
  return g;
}
export function makeMagnet(col = '#E23B2E', s = 1) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.028 * s, 0.03 * s, 0.016, 18), new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })); m.rotation.x = Math.PI / 2; g.add(m);
  return g;
}
export function makeStamp() {
  const g = new THREE.Group();
  blk(0.07, 0.03, 0.07, '#6A4A2A', 0, 0.015, 0, g, 0.012);
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.06, 10), new THREE.MeshStandardMaterial({ color: '#6A4A2A', roughness: 0.5 })); nk.position.y = 0.06; g.add(nk);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), new THREE.MeshStandardMaterial({ color: '#B22A20', roughness: 0.4 })); kn.position.y = 0.1; g.add(kn);
  blk(0.074, 0.012, 0.074, '#2A1A14', 0, 0.0, 0, g, 0.006);
  g.userData.ink = kn.material; return g;
}
export function makeStethoscope(col = '#2A3140') {
  const g = new THREE.Group();
  const tube = (pts, r = 0.012) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 20, r, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }))); };
  tube([[0, 0, 0], [0.05, -0.12, 0.02], [0.16, -0.2, 0.02], [0.28, -0.16, 0], [0.34, -0.06, 0]], 0.012);
  tube([[0, 0, 0], [-0.05, -0.12, 0.02], [-0.16, -0.2, 0.02], [-0.28, -0.16, 0], [-0.34, -0.06, 0]], 0.012);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.03, 20), alumMat()); bell.position.set(0, -0.012, 0); g.add(bell);
  g.userData.tube = null; return g;
}
export function makeRegister() {
  const g = new THREE.Group();
  blk(0.26, 0.035, 0.34, '#2E4E8A', 0, 0.0175, 0, g, 0.012);
  const lb = textPanel('regLabel', ['REGISTER'], { w: 0.2, h: 0.07, bg: '#2E4E8A', fg: '#F2D37A', font: '900 90px Inter' }); lb.rotation.x = -Math.PI / 2; lb.position.set(0, 0.0365, 0.06); g.add(lb);
  return g;
}
/** brass after-hours hatch: plate 1.0 x 0.74, slot at y +0.08, plaque at y -0.17. Faces +z. */
export function makeHatch() {
  const g = new THREE.Group();
  blk(1.04, 0.78, 0.05, plateMat(), 0, 0, 0, g, 0.035);
  blk(0.9, 0.62, 0.02, new THREE.MeshStandardMaterial({ color: '#B8892E', metalness: 0.7, roughness: 0.36, emissive: '#2A1C06', emissiveIntensity: 0.25 }), 0, 0, 0.03, g, 0.02);
  // slot (dark hole) + hooded brass flap above it
  blk(0.44, 0.06, 0.03, '#120D06', 0, 0.07, 0.044, g, 0.02);
  const flap = blk(0.46, 0.12, 0.012, new THREE.MeshStandardMaterial({ color: '#E0B54A', metalness: 0.8, roughness: 0.28 }), 0, 0.13, 0.058, g, 0.01); flap.rotation.x = -0.3;
  const pl = textPanel('hatchPlaque', ['NOTES FROM HOME'], { w: 0.86, h: 0.23, bg: '#1F2A44', fg: '#F2D37A', font: '800 64px Inter', border: '#D8A93C', emissive: 0.35, metal: 0.2 }); pl.position.set(0, -0.17, 0.042); g.add(pl);
  [[-0.46, -0.33], [0.46, -0.33], [-0.46, 0.33], [0.46, 0.33]].forEach(([x, y]) => { const r = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), plateMat()); r.position.set(x, y, 0.032); g.add(r); });
  // hood lamp above the plate
  blk(0.34, 0.05, 0.2, '#2A2F3A', 0, 0.47, 0.1, g, 0.02);
  blk(0.3, 0.05, 0.14, glow('#FFE2A0', 1.5), 0, 0.43, 0.11, g, 0.02);
  g.userData.flap = flap; g.userData.slotY = 0.07;
  return g;
}
/** the school ambulance (white van, red stripe, beacons). Faces +z. */
export function makeAmbulance() {
  const g = new THREE.Group();
  const white = mat({ color: '#F4F4EE', roughness: 0.4, metalness: 0.08 }), dk = mat({ color: '#16181D', roughness: 0.7 });
  blk(2.0, 1.55, 3.3, white, 0, 1.25, -0.75, g, 0.14);                       // box body
  blk(1.94, 1.0, 1.5, white, 0, 0.95, 1.55, g, 0.2);                          // cab
  blk(1.9, 0.62, 0.9, white, 0, 1.62, 1.25, g, 0.2);                          // cab roof
  blk(1.84, 0.5, 0.06, mat({ color: '#7FA6C8', roughness: 0.12, metalness: 0.2 }), 0, 1.6, 1.72, g, 0.04);  // windscreen
  blk(2.04, 0.26, 3.32, mat({ color: '#E23B2E', roughness: 0.45 }), 0, 1.02, -0.75, g, 0.05);              // red stripe
  blk(0.06, 0.74, 1.9, mat({ color: '#2E6FB0', roughness: 0.4 }), 1.01, 1.55, -0.75, g, 0.03);
  blk(0.06, 0.74, 1.9, mat({ color: '#2E6FB0', roughness: 0.4 }), -1.01, 1.55, -0.75, g, 0.03);
  [[-0.96, 1.5], [0.96, 1.5], [-0.96, -1.5], [0.96, -1.5]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 18), dk); w.rotation.z = Math.PI / 2; w.position.set(x, 0.36, z); w.castShadow = true; g.add(w); });
  [-0.62, 0.62].forEach((x) => blk(0.34, 0.2, 0.06, glow('#FFF2C0', 1.3), x, 0.72, 2.31, g, 0.05));
  // beacons: one blue, one red
  const bA = new THREE.MeshStandardMaterial({ color: '#3A7BFF', emissive: '#3A7BFF', emissiveIntensity: 2.2, roughness: 0.3 });
  const bB = new THREE.MeshStandardMaterial({ color: '#E23B2E', emissive: '#E23B2E', emissiveIntensity: 0.4, roughness: 0.3 });
  blk(0.3, 0.12, 0.16, bA, -0.3, 2.0, 1.3, g, 0.04); blk(0.3, 0.12, 0.16, bB, 0.3, 2.0, 1.3, g, 0.04);
  g.userData.beacons = [bA, bB];
  g.userData.setFlash = (on, t = 0) => { const ph = 0.5 + 0.5 * Math.sin(t * 14); bA.emissiveIntensity = on ? 0.4 + 2.6 * ph : 0.15; bB.emissiveIntensity = on ? 0.4 + 2.6 * (1 - ph) : 0.15; };
  // rear doors window
  blk(1.6, 0.5, 0.05, mat({ color: '#7FA6C8', roughness: 0.12 }), 0, 1.72, -2.42, g, 0.04);
  return g;
}
export function makeShovel() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.25, 10), new THREE.MeshStandardMaterial({ color: '#8A5A3A', roughness: 0.6 })); pole.position.y = 0.7; g.add(pole);
  blk(0.34, 0.4, 0.03, alumMat(), 0, 0.06, 0.02, g, 0.03);
  blk(0.26, 0.04, 0.04, '#2A3140', 0, 1.32, 0, g, 0.015);
  return g;
}
export function makePen(col = '#1F3A8A') {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.15, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })); b.position.y = 0.075; g.add(b);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.02, 8), mat({ color: '#C6D0D8', metalness: 0.6 })); tip.position.y = -0.01; tip.rotation.x = Math.PI; g.add(tip);
  return g;
}
/** little painted crayon drawing for the fridge door (Wren's / Tess's) */
export function makeFridgeDrawing() {
  const tex = canvasTex('c3draw', 320, 240, (g, W, H) => {
    g.fillStyle = '#FBF7EA'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#E8A62A'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = '#F2C230'; g.beginPath(); g.arc(262, 52, 26, 0, 7); g.fill();                       // sun
    g.strokeStyle = '#D94A3A'; g.lineWidth = 7; g.beginPath(); g.moveTo(60, 190); g.lineTo(60, 110); g.lineTo(110, 150); g.lineTo(160, 110); g.lineTo(160, 190); g.closePath(); g.stroke(); // house
    g.strokeStyle = '#3C7BD8'; g.lineWidth = 6; g.beginPath(); g.moveTo(20, 208); g.lineTo(300, 208); g.stroke();
    g.fillStyle = '#D94A3A'; g.beginPath(); g.arc(230, 150, 16, 0, 7); g.fill(); g.fillRect(228, 166, 5, 34);   // stick figure
    g.fillStyle = '#2E8B57'; g.beginPath(); g.arc(120, 204, 18, 0, 7); g.fill();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.195), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide })); return m;
}
/** the '1987 note' pinned to the head's door: yellowed slip on a pin */
export function makePinnedNote(key, sp, { w = 0.42, h = 0.3 } = {}) {
  const g = new THREE.Group();
  const note = makeNote(key, { yellow: true, ...sp }, { w, h });
  g.add(note);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), new THREE.MeshStandardMaterial({ color: '#E23B2E', roughness: 0.35 })); pin.position.set(0, h / 2 - 0.03, 0.012); g.add(pin);
  g.userData.note = note; return g;
}

// ---------- rooms ----------
export function makeHall(E, { wall = '#1C2E57', key = 'a', wallKind = 'paper', floor = '#5A3A26', ceil = '#101827', trim = '#E6DCC6', w = 8, depth = 9, h = 3.3, holes = [], lampCol = '#FFE8D0', lampI = 25, hemiSky = '#5A6AB0', hemiGround = '#221818', hemiI = 0.6, dirCol = '#FFF4E6', dirI = 1.2, dirPos = [2.2, 4.0, 1.8], dirTgt = [0, 1.2, -4], runner = null, shadowBox = 7, amb = 0.18, bg = '#070B18', fog = null, lampX = 0, lampZ = null } = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg); scene.environment = E.envMap; scene.environmentIntensity = amb;
  if (fog) scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  const BACK = -depth;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, depth + 7), mat({ map: woodFloorTex(floor, key, [3, 7]), roughness: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -depth / 2 + 3.5); fl.receiveShadow = true; scene.add(fl);
  let wallM;
  if (wallKind === 'tile') wallM = mat({ map: tileTex(wall, key, [w / 1.6, h / 1.6]), roughness: 0.35 });
  else if (wallKind === 'plain') wallM = new THREE.MeshStandardMaterial({ color: wall, roughness: 0.8 });
  else wallM = mat({ map: wallpaperTex(wall, key, [w / 2.2, h / 1.4]), roughness: 0.8 });
  { const hs = [...holes].sort((a, b) => a.x - b.x); let cur = -w / 2; for (const hl of hs) { const a = hl.x - hl.w / 2, b = hl.x + hl.w / 2; if (a - cur > 0.01) blk(a - cur, h, 0.2, wallM, (a + cur) / 2, h / 2, BACK - 0.1, scene, 0.01); if (h - hl.h > 0.01) blk(hl.w, h - hl.h, 0.2, wallM, hl.x, hl.h + (h - hl.h) / 2, BACK - 0.1, scene, 0.01); cur = b; } if (w / 2 - cur > 0.01) blk(w / 2 - cur, h, 0.2, wallM, (w / 2 + cur) / 2, h / 2, BACK - 0.1, scene, 0.01); }
  const sideM = wallKind === 'plain' ? new THREE.MeshStandardMaterial({ color: shade(wall, 0.92), roughness: 0.8 }) : new THREE.MeshStandardMaterial({ color: shade(wall, 0.9), roughness: 0.82 });
  [-1, 1].forEach((s) => blk(0.2, h, depth + 6, sideM, s * w / 2, h / 2, -depth / 2 + 3, scene, 0.01));
  blk(w + 0.4, 0.15, depth + 6, mat({ color: ceil, roughness: 0.9 }), 0, h + 0.075, -depth / 2 + 3, scene, 0.01);
  const trimM = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.6 });
  blk(w, 0.13, 0.06, trimM, 0, h - 0.09, BACK + 0.02, scene, 0.02);
  { const hs = [...holes].sort((a, b) => a.x - b.x); let cur = -w / 2; for (const hl of hs) { const a = hl.x - hl.w / 2, b = hl.x + hl.w / 2; if (a - cur > 0.02) blk(a - cur, 0.16, 0.05, trimM, (a + cur) / 2, 0.08, BACK + 0.03, scene, 0.02); cur = b; } if (w / 2 - cur > 0.02) blk(w / 2 - cur, 0.16, 0.05, trimM, (w / 2 + cur) / 2, 0.08, BACK + 0.03, scene, 0.02); }
  [-1, 1].forEach((s) => blk(0.06, 0.16, depth, trimM, s * (w / 2 - 0.04), 0.08, -depth / 2, scene, 0.02));
  if (runner) { const rl = depth - 2.6; blk(1.7, 0.02, rl, mat({ color: runner, roughness: 0.95 }), 0, 0.012, -depth / 2 + 0.4, scene, 0.008); }
  const dir = new THREE.DirectionalLight(dirCol, dirI); dir.position.set(...dirPos); dir.target.position.set(...dirTgt); dir.castShadow = true;
  dir.shadow.mapSize.set(2048, 2048); Object.assign(dir.shadow.camera, { left: -shadowBox, right: shadowBox, top: shadowBox, bottom: -shadowBox, near: 0.3, far: 28 }); dir.shadow.bias = -0.0005; dir.shadow.radius = 4; dir.shadow.camera.updateProjectionMatrix(); scene.add(dir, dir.target);
  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiI); scene.add(hemi);
  const lz = lampZ == null ? -depth / 2 + 0.9 : lampZ;
  const lamp = new THREE.PointLight(lampCol, lampI, 24, 1.5); lamp.position.set(lampX, h - 0.5, lz); scene.add(lamp);
  blk(0.6, 0.07, 0.6, glow('#FFF2D8', 1.6), lampX, h - 0.06, lz, scene, 0.08);
  return { scene, BACK, w, depth, h, dir, hemi, lamp, wallM };
}

export function makeFrontDoor({ w = 1.05, h = 2.2, color = '#2E5A52', plate = null, openTo = -1 } = {}) {
  const g = new THREE.Group();
  const frameM = new THREE.MeshStandardMaterial({ color: '#E6DCC6', roughness: 0.7 });
  blk(0.14, h + 0.18, 0.22, frameM, -(w / 2 + 0.07), (h + 0.18) / 2, 0.02, g, 0.03);
  blk(0.14, h + 0.18, 0.22, frameM, (w / 2 + 0.07), (h + 0.18) / 2, 0.02, g, 0.03);
  blk(w + 0.28, 0.16, 0.24, frameM, 0, h + 0.08, 0.02, g, 0.03);
  const pivot = new THREE.Group(); pivot.position.set(-w / 2, 0, 0.02); g.add(pivot);
  const inner = new THREE.Group(); inner.position.set(w / 2, 0, 0); pivot.add(inner);
  const tex = canvasTex('c3door' + color, 256, 512, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { c.fillStyle = shade(color, 0.88 + rnd(i + 5) * 0.22); c.fillRect(0, i * H / 8, W, H / 8 + 1); }
    c.strokeStyle = shade(color, 0.64); c.lineWidth = 8; c.strokeRect(28, 28, W - 56, H - 56);
  });
  blk(w, h - 0.04, 0.09, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }), 0, (h - 0.04) / 2 + 0.02, 0, inner, 0.03);
  blk(w * 0.56, h * 0.22, 0.02, new THREE.MeshStandardMaterial({ color: '#FFE6C6', emissive: '#FFD49A', emissiveIntensity: 0.4, roughness: 0.2 }), 0, h * 0.72, 0.058, inner, 0.02);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), plateMat()); kn.position.set(w * 0.34, 1.02, 0.09); inner.add(kn);
  if (plate) { const pl = textPanel('c3doorplate' + plate, [plate], { w: 0.42, h: 0.16, bg: '#D8A93C', fg: '#221508', font: '900 120px Inter', border: '#6E5118' }); pl.position.set(0, h - 0.28, 0.062); inner.add(pl); }
  g.userData.setOpen = (k) => { pivot.rotation.y = openTo * k * 1.85; };
  g.userData.lightPane = null;
  return g;
}
