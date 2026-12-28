// Rule 13 Town — Case 02 "New Year's Day Takes Your Trash": original props + textures, all drawn in code (no external assets).
// Palette: night-navy hall, sodium-amber lamp, ember-orange / fire-red, bone-white text. Mustard raincoat = Tess.
import * as THREE from 'three';
import { canvasTex, mat } from './core/world.js';

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
export const glow = (col, i = 1.5) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, roughness: 0.4 });
export const BRASS = '#D8A93C', BRASS_D = '#8A641E', RED = '#E23B2E', CYAN = '#6EDDF6', AMBER = '#FFB547', BONE = '#F3EAD8', INK = '#0B0D12', EMBER = '#FF7A2A';
export const plateMat = () => new THREE.MeshStandardMaterial({ color: '#C9963A', metalness: 0.75, roughness: 0.32, emissive: '#3A2606', emissiveIntensity: 0.3 });
export const alumMat = () => new THREE.MeshStandardMaterial({ color: '#C6D0D8', metalness: 0.55, roughness: 0.38, emissive: '#1A2026', emissiveIntensity: 0.25 });

// ---------- generic 2D texture helpers ----------
export function txtTex(key, lines, { w = 512, h = 256, bg = '#D8A93C', fg = '#221508', font = '900 120px Inter', border = null, line = null } = {}) {
  return canvasTex('c2t' + key, w, h, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(6, Math.round(W * 0.03)); g.strokeRect(7, 7, W - 14, H - 14); }
    const base = parseInt((font.match(/(\d+)px/) || [0, 60])[1], 10);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const y0 = line ? H * 0.42 : H / 2;
    lines.forEach((l, i) => {
      let size = base, f = font.replace(/\d+px/, size + 'px'); g.font = f;
      while (g.measureText(l).width > W * 0.86 && size > 8) { size -= 2; f = font.replace(/\d+px/, size + 'px'); g.font = f; }
      g.fillStyle = Array.isArray(fg) ? (fg[i] || fg[0]) : fg;
      g.fillText(l, W / 2, y0 + (i - (lines.length - 1) / 2) * size * 1.1);
    });
    if (line) { g.fillStyle = line; g.fillRect(W * 0.12, H * 0.86, W * 0.76, 4); }
  });
}
export function textPanel(key, lines, { w = 1, h = 0.5, bg = '#D8A93C', fg = '#221508', font = '900 120px Inter', border = null, emissive = 0, rough = 0.45, metal = 0.1, line = null } = {}) {
  const px = 512, py = Math.max(64, Math.round(512 * h / w));
  const tex = txtTex(key, lines, { w: px, h: py, bg, fg, font, border, line });
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: rough, metalness: metal });
  if (emissive) { m.emissive = new THREE.Color('#FFFFFF'); m.emissiveMap = tex; m.emissiveIntensity = emissive; }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.castShadow = false; return mesh;
}
export function paperTex(key, { w = 512, h = 256, draw }) { return canvasTex('c2p' + key, w, h, draw); }
export function tileTex(col, key, rep = [3, 2]) {
  return canvasTex('c2k' + key + col, 128, 128, (g, W, H) => {
    g.fillStyle = col; g.fillRect(0, 0, W, H);
    g.strokeStyle = shade(col, 0.82); g.lineWidth = 3;
    for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, H); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(W, i * 64); g.stroke(); }
  }, rep);
}
export function wallpaperTex(col, key, rep = [3, 2]) {
  return canvasTex('c2w' + key + col, 128, 128, (g, W, H) => {
    g.fillStyle = col; g.fillRect(0, 0, W, H);
    g.strokeStyle = shade(col, 0.82); g.lineWidth = 3; for (let x = 0; x <= W; x += 32) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
    g.fillStyle = shade(col, 1.22); for (let y = 16; y < H; y += 32) for (let x = 16; x < W; x += 32) { g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 6, y); g.lineTo(x, y + 6); g.lineTo(x - 6, y); g.closePath(); g.fill(); }
  }, rep);
}
export function woodFloorTex(col, key, rep = [3, 6]) {
  return canvasTex('c2f' + key + col, 256, 256, (g, W, H) => {
    const n = 5, ph = H / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = shade(col, 0.86 + rnd(i + key.length) * 0.24); g.fillRect(0, i * ph, W, ph);
      g.fillStyle = shade(col, 0.6); g.fillRect(0, i * ph, W, 3);
      const jx = rnd(i * 7 + 1) * W; g.fillRect(jx, i * ph, 3, ph);
    }
  }, rep);
}

// ---------- 2D drawn textures for the wall props ----------
/** The town's rules charter: rules 01–12 legible gold, line 13 blacked out with tape. */
export function rulesBoardTex() {
  const RULES = [
    ['01', 'ANSWER EVERY DOORBELL'], ['02', 'KEEP YOUR WHEELS COUNTED'], ['03', 'NEVER CARRY WHAT ROLLS'],
    ['04', 'FEED THE STREET CATS'], ['05', 'RETURN WHAT YOU BORROW'], ['06', 'NO WHISTLING AFTER DARK'],
    ['07', 'PAY THE BAKER FIRST'], ['08', 'COUNT YOUR OWN SHADOW'], ['09', 'KEEP YOUR PROMISES SHORT'],
    ['10', 'NEVER TRUST A FREE DOOR'], ['11', 'SWEEP YOUR OWN STEP'], ['12', 'LIGHTS OUT AT MIDNIGHT'],
  ];
  return canvasTex('c2rulesboard', 640, 900, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#15264A'); gr.addColorStop(1, '#0C1730');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#D8A93C'; g.lineWidth = 14; g.strokeRect(16, 16, W - 32, H - 32);
    g.strokeStyle = 'rgba(216,169,60,0.45)'; g.lineWidth = 4; g.strokeRect(34, 34, W - 68, H - 68);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#F3EAD8'; g.font = '900 62px Inter'; g.fillText('TOWN RULES', W / 2, 92);
    g.fillStyle = '#D8A93C'; g.fillRect(W / 2 - 120, 132, 240, 4);
    const y0 = 186, dy = 51;
    g.textAlign = 'left';
    RULES.forEach(([n, t], i) => {
      const y = y0 + i * dy;
      g.fillStyle = '#D8A93C'; g.font = '900 38px Inter'; g.fillText(n, 62, y);
      g.fillStyle = '#E9E2D2'; g.font = '700 24px Inter'; g.fillText(t, 140, y + 2);
      g.strokeStyle = 'rgba(216,169,60,0.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(62, y + 25); g.lineTo(W - 62, y + 25); g.stroke();
    });
    // line 13: printed, then taped over — only a peek of the number shows at the left edge
    const y13 = y0 + RULES.length * dy + 8;
    g.fillStyle = '#D8A93C'; g.font = '900 38px Inter'; g.fillText('13', 62, y13);
    g.fillStyle = 'rgba(233,226,210,0.9)'; g.font = '700 24px Inter'; g.fillText('KEEP THE', 140, y13);
    g.save(); g.translate(W / 2, y13 + 2); g.rotate(-0.045);
    const tw = W - 96, th = 46;
    g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 16; g.shadowOffsetY = 6;
    g.fillStyle = '#101114'; g.fillRect(-tw / 2 + 14, -th / 2, tw, th);
    g.shadowColor = 'transparent'; g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(-tw / 2 + 22, -th / 2 + 6, tw - 16, 7);
    // torn tape ends
    g.fillStyle = '#0B0C0F'; [[-tw / 2 + 12, -1], [tw / 2 + 14, 1]].forEach(([ex, d]) => { g.beginPath(); for (let k = 0; k <= 5; k++) g.lineTo(ex + d * (k % 2 ? 8 : -4), -th / 2 + k * th / 5); g.closePath(); g.fill(); });
    g.restore();
  });
}
export function paperPageTex(kind = 'speech') {
  return paperTex('page' + kind, { w: 512, h: 680, draw: (g, W, H) => {
    g.fillStyle = '#F6EEDB'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#8A2018'; g.fillRect(0, 0, W, 54);
    g.fillStyle = '#F6EEDB'; g.font = '900 30px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(kind === 'speech' ? "MAYOR'S NEW YEAR SPEECH" : 'NOTICE', W / 2, 28);
    g.fillStyle = '#3A2A1A'; g.font = '800 34px Inter'; g.textAlign = 'left'; g.fillText('PROMISE ' + (kind === 'speech' ? '1' : ''), 40, 108);
    g.fillStyle = '#6A5A48';
    for (let i = 0; i < 9; i++) { g.fillRect(40, 150 + i * 44, (0.62 + rnd(i * 3.1) * 0.3) * (W - 80), 12); }
    g.strokeStyle = '#B22A20'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 560); g.lineTo(W - 40, 560); g.stroke();
    g.fillStyle = '#B22A20'; g.font = '900 30px Inter'; g.fillText('—', 44, 610);
  } });
}
export function familyPhotoTex() {
  return canvasTex('c2familyphoto', 320, 384, (g, W, H) => {
    g.fillStyle = '#2C4A72'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#D9C7A5'; g.fillRect(0, 290, W, 94);
    // Dad (cap, taxi jacket) behind
    g.fillStyle = '#D8A21E'; g.beginPath(); g.ellipse(228, 250, 70, 66, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#F3D2B3'; g.beginPath(); g.ellipse(228, 196, 40, 46, 0, 0, 7); g.fill();
    g.fillStyle = '#22262E'; g.beginPath(); g.ellipse(228, 158, 46, 20, 0, Math.PI, 0); g.fill(); g.fillRect(188, 154, 80, 10);
    // Mum with bun
    g.fillStyle = '#2F6B4F'; g.beginPath(); g.ellipse(122, 262, 62, 60, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#D59F72'; g.beginPath(); g.ellipse(122, 210, 36, 42, 0, 0, 7); g.fill();
    g.fillStyle = '#1B1410'; g.beginPath(); g.ellipse(122, 166, 38, 22, 0, 0, 7); g.fill();
    // Tess, mustard, freckles
    g.fillStyle = '#E0A62A'; g.beginPath(); g.ellipse(62, 300, 40, 44, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#EBC09C'; g.beginPath(); g.ellipse(62, 250, 27, 30, 0, 0, 7); g.fill();
    g.fillStyle = '#1E1712'; g.beginPath(); g.ellipse(62, 224, 29, 18, 0, 0, 7); g.fill();
    // Wren, cream onesie, one red sock
    g.fillStyle = '#F3E6CC'; g.beginPath(); g.ellipse(286, 316, 32, 34, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#EBC09C'; g.beginPath(); g.ellipse(286, 268, 24, 25, 0, 0, 7); g.fill();
    g.fillStyle = '#C8302E'; g.fillRect(296, 340, 20, 14);
  });
}
/** full-screen 2D smoke bank (drawn on the 2D canvas over the 3D frame, under the captions). low = how low it sits (0..1). */
export function drawSmoke(t, { low = 0.5, dens = 0.6, tint = '190,196,205' } = {}) {
  const ctx = (drawSmoke._ctx || (drawSmoke._ctx = null));
  return { low, dens, tint };
}
export function smokeTextureTex() { return null; }

// ---------- 3D props ----------
export function makeWallClock() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 32), new THREE.MeshStandardMaterial({ color: '#2A2018', roughness: 0.5, metalness: 0.2 }));
  body.rotation.x = Math.PI / 2; g.add(body);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), new THREE.MeshStandardMaterial({ map: canvasTex('c2clockface', 256, 256, (c) => {
    c.fillStyle = '#F3EAD8'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill();
    c.fillStyle = '#221712'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, big = i % 3 === 0; c.save(); c.translate(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); c.rotate(a); c.fillRect(-(big ? 6 : 3), -12, big ? 12 : 6, big ? 24 : 16); c.restore(); }
    c.fillStyle = '#8A2418'; c.font = '900 30px Inter'; c.textAlign = 'center'; c.fillText('12', 128, 52); c.fillText('6', 128, 228); c.fillText('9', 44, 140); c.fillText('3', 212, 140);
  }), roughness: 0.55, emissive: '#3A2C18', emissiveIntensity: 0.25 }));
  face.position.z = 0.033; g.add(face);
  const hand = (len, w, col) => { const p = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.012), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })); m.position.y = len / 2 - 0.03; p.add(m); p.position.z = 0.045; g.add(p); return p; };
  const hh = hand(0.17, 0.035, '#221712'), mh = hand(0.25, 0.024, '#221712'), sh = hand(0.27, 0.012, '#B22A20');
  sh.position.z = 0.052;
  g.userData.set = (hours, mins) => { mh.rotation.z = -(mins / 60) * Math.PI * 2; hh.rotation.z = -(((hours % 12) + mins / 60) / 12) * Math.PI * 2; };
  g.userData.set(11, 50);
  return g;
}
export function digitalClockTex(text, col = '#FF4A22') {
  return canvasTex('c2dc' + text + col, 384, 160, (g, W, H) => {
    g.fillStyle = '#120C0C'; g.fillRect(0, 0, W, H);
    g.fillStyle = col; g.font = '900 112px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H / 2 + 8);
  });
}
export function makeDigitalClock(text, col = '#FF4A22') {
  const g = new THREE.Group();
  TWblkHelper(0.86, 0.42, 0.1, '#1B1512', 0, 0, 0, g, 0.03);
  const m = new THREE.MeshStandardMaterial({ map: digitalClockTex(text, col), emissive: col, emissiveIntensity: 0.0, roughness: 0.5 });
  m.emissiveMap = m.map; m.emissive = new THREE.Color('#FFFFFF'); m.emissiveIntensity = 1.15;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.34), m); scr.position.z = 0.056; g.add(scr);
  g.userData.mat = m; g.userData.tex = m.map;
  g.userData.setText = (t2) => { m.map = digitalClockTex(t2, col); m.emissiveMap = m.map; m.needsUpdate = true; };
  return g;
}
// local rounded box helper so this file doesn't depend on town.js internals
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

/** Mum's manual wheelchair. Origin at floor centre between the big wheels; faces +z (footrests at +z). */
export function makeWheelchair({ frame = '#2A3140', seat = '#1F6B66' } = {}) {
  const g = new THREE.Group();
  const fm = new THREE.MeshStandardMaterial({ color: frame, roughness: 0.45, metalness: 0.45 });
  const sm = new THREE.MeshStandardMaterial({ color: seat, roughness: 0.75 });
  const tyre = new THREE.MeshStandardMaterial({ color: '#14161B', roughness: 0.85 });
  const rim = new THREE.MeshStandardMaterial({ color: '#D9DEE3', roughness: 0.3, metalness: 0.7 });
  // wheels (pivot groups, torus lies in YZ plane so spin = rotation.x)
  const spinL = new THREE.Group(), spinR = new THREE.Group();
  spinL.position.set(-0.33, 0.31, -0.05); spinR.position.set(0.33, 0.31, -0.05); g.add(spinL, spinR);
  [spinL, spinR].forEach((sp) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.036, 10, 28), tyre); t.rotation.y = Math.PI / 2; t.castShadow = true; sp.add(t);
    const pr = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.014, 8, 28), rim); pr.rotation.y = Math.PI / 2; pr.position.x = Math.sign(sp.position.x) * 0.03; sp.add(pr);
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.56, 0.02), rim); s.rotation.x = i * Math.PI / 6; sp.add(s); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12), fm); hub.rotation.z = Math.PI / 2; hub.position.x = Math.sign(sp.position.x) * 0.02; sp.add(hub);
  });
  // seat + back
  blk(0.5, 0.07, 0.46, sm, 0, 0.555, 0.0, g, 0.03);
  blk(0.5, 0.52, 0.07, sm, 0, 0.86, -0.245, g, 0.03);
  blk(0.52, 0.05, 0.09, fm, 0, 1.135, -0.25, g, 0.02);
  // side frames, armrests, push handles
  [-1, 1].forEach((s) => {
    blk(0.045, 0.05, 0.5, fm, s * 0.27, 0.68, -0.02, g, 0.02);            // armrest
    blk(0.045, 0.3, 0.05, fm, s * 0.27, 0.53, -0.22, g, 0.02);            // rear post
    blk(0.045, 0.3, 0.05, fm, s * 0.27, 0.53, 0.2, g, 0.02);             // front post
    blk(0.045, 1.1, 0.05, fm, s * 0.27, 0.56, -0.245, g, 0.02);           // back tube
    const hnd = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 10), tyre); hnd.rotation.x = Math.PI / 2; hnd.position.set(s * 0.27, 1.13, -0.33); g.add(hnd);
    // front caster
    blk(0.04, 0.3, 0.04, fm, s * 0.21, 0.24, 0.32, g, 0.015);
    const cw = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.03, 8, 18), tyre); cw.rotation.y = Math.PI / 2; cw.position.set(s * 0.21, 0.075, 0.34); cw.castShadow = true; g.add(cw);
    // footrest hanger + plate
    blk(0.035, 0.28, 0.035, fm, s * 0.21, 0.28, 0.42, g, 0.015); const fp = blk(0.13, 0.035, 0.3, fm, s * 0.21, 0.15, 0.52, g, 0.02); fp.rotation.x = 0.18;
  });
  blk(0.5, 0.05, 0.05, fm, 0, 0.2, 0.3, g, 0.02);
  g.userData.wheels = [spinL, spinR];
  g.userData.setRoll = (dist) => { spinL.rotation.x = spinR.rotation.x = dist / 0.31; };
  g.userData.seatTop = 0.59;
  return g;
}

/** The folding aluminium ramp Dad bought and never fitted. Origin at the top hook lip (sits on the step edge). */
export function makeRamp({ len = 1.3, w = 0.92, slope = 0.2 } = {}) {
  const g = new THREE.Group();
  const deckTex = canvasTex('c2ramp', 256, 256, (c, W, H) => {
    c.fillStyle = '#B9C4CE'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) c.fillStyle = shade('#B9C4CE', 0.86 + rnd(i) * 0.22), c.fillRect(0, i * 9, W, 2);
    c.fillStyle = 'rgba(40,50,60,0.55)'; for (let y = 20; y < H; y += 44) for (let x = 18 + (Math.floor(y / 44) % 2) * 22; x < W; x += 44) { c.beginPath(); c.ellipse(x, y, 7, 4, 0, 0, 7); c.fill(); }
  }, [1, 3]);
  const deckMat = new THREE.MeshStandardMaterial({ map: deckTex, metalness: 0.55, roughness: 0.4, emissive: '#1C2228', emissiveIntensity: 0.3 });
  const tilt = new THREE.Group(); tilt.rotation.x = slope; g.add(tilt);
  blk(w, 0.045, len, deckMat, 0, 0, len / 2, tilt, 0.012);
  [-1, 1].forEach((s) => blk(0.055, 0.075, len, '#E0A62A', s * (w / 2 - 0.027), 0.02, len / 2, tilt, 0.02));    // mustard side rails
  // hooks (two steel lips that sit over the step edge)
  [-1, 1].forEach((s) => { const h = blk(0.3, 0.028, 0.12, alumMat(), s * 0.28, -0.035, -0.045, g, 0.012); h.rotation.x = 0.5; });
  blk(w, 0.03, 0.05, alumMat(), 0, 0.0, 0.02, g, 0.01);
  // anti-slip lip at the bottom
  blk(w, 0.05, 0.06, '#2A3140', 0, -Math.sin(slope) * len, len - 0.02, g, 0.015);
  return g;
}

/** Wall boiler: white cylinder, pipes, pressure gauge, flame window. Flame glows on userData.flame. */
export function makeBoiler() {
  const g = new THREE.Group();
  const bodyM = new THREE.MeshStandardMaterial({ color: '#D9D6CE', roughness: 0.45, metalness: 0.2 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.9, 24), bodyM); body.position.y = 1.45; body.castShadow = true; g.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 24), new THREE.MeshStandardMaterial({ color: '#8E97A3', roughness: 0.4, metalness: 0.4 })); cap.position.y = 1.93; g.add(cap);
  blk(0.78, 0.5, 0.5, '#3A4350', 0, 0.86, -0.02, g, 0.04);                       // lower housing
  const flameM = new THREE.MeshStandardMaterial({ color: '#FF7A2A', emissive: '#FF5A1E', emissiveIntensity: 0.6, roughness: 0.4 });
  blk(0.3, 0.15, 0.03, flameM, 0, 0.86, 0.24, g, 0.03);                          // flame window
  const gm = new THREE.MeshStandardMaterial({ color: '#F3EAD8', roughness: 0.4 }); const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 20), gm); gauge.rotation.x = Math.PI / 2; gauge.position.set(0.14, 1.52, 0.345); g.add(gauge);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.075, 0.01), new THREE.MeshStandardMaterial({ color: '#B22A20' })); needle.position.set(0.14, 1.54, 0.37); g.add(needle); needle.userData.needle = true;
  // pipes: up and sideways
  const pipeM = new THREE.MeshStandardMaterial({ color: '#9AA3AD', roughness: 0.4, metalness: 0.6 });
  const up = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 12), pipeM); up.position.y = 2.55; g.add(up);
  const side = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.9, 12), pipeM); side.rotation.z = Math.PI / 2; side.position.set(-0.6, 1.8, 0); g.add(side);
  const side2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 12), pipeM); side2.rotation.z = Math.PI / 2; side2.position.set(0.5, 0.95, 0); g.add(side2);
  // label plate
  const lab = textPanel('boilerLabel', ['BOILER'], { w: 0.34, h: 0.11, bg: '#B22A20', fg: '#F3EAD8', font: '900 96px Inter' }); lab.position.set(0, 1.18, 0.35); g.add(lab);
  g.userData.flame = flameM; g.userData.needle = needle;
  return g;
}

/** Upright piano (Mrs. Henderson's). Origin at floor centre; keyboard faces +z. */
export function makePiano() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: '#3A2418', roughness: 0.42, metalness: 0.08 });
  const wood2 = new THREE.MeshStandardMaterial({ color: '#2A190F', roughness: 0.5 });
  blk(1.5, 1.26, 0.42, wood, 0, 0.72, 0, g, 0.035);
  blk(1.58, 0.08, 0.5, wood2, 0, 1.39, 0.02, g, 0.03);
  blk(1.56, 0.16, 0.46, wood2, 0, 0.1, 0.0, g, 0.03);
  blk(1.44, 0.12, 0.2, '#F3EAD8', 0, 0.76, 0.28, g, 0.02);                       // key bed
  for (let i = 0; i < 22; i++) { blk(0.05, 0.035, 0.15, '#F8F4EA', -0.6 + i * 0.057, 0.835, 0.29, g, 0.01); if ([0, 1, 3, 4, 5].includes(i % 7)) blk(0.032, 0.04, 0.09, '#141416', -0.6 + i * 0.057 + 0.028, 0.85, 0.27, g, 0.008); }
  const sheet = textPanel('pianoSheet', ['NEW YEAR', 'WALTZ'], { w: 0.34, h: 0.26, bg: '#F6EEDB', fg: '#3A2A1A', font: '800 92px Inter' }); sheet.position.set(0, 1.15, 0.225); sheet.rotation.x = -0.12; g.add(sheet);
  [-0.5, -0.42, 0.42, 0.5].forEach((x, i) => blk(0.07, 0.03, 0.1, plateMat(), x - 0.2, 0.09, 0.3, g, 0.01));
  return g;
}

export function makeBinBag(col = '#23262B') {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.05 });
  const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 2), m); b.scale.set(1, 1.08, 0.95); b.position.y = 0.36; b.castShadow = true; g.add(b);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 10), m); top.position.y = 0.78; g.add(top);
  const ear = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 8), m); ear.position.set(0.12, 0.82, 0.02); ear.rotation.z = -0.9; g.add(ear);
  const ear2 = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 8), m); ear2.position.set(-0.11, 0.83, -0.02); ear2.rotation.z = 0.9; g.add(ear2);
  return g;
}
export function makeWheelieBin({ col = '#2E6B4A', lid = '#245639' } = {}) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 });
  blk(0.62, 0.86, 0.58, m, 0, 0.6, 0, g, 0.05);
  const l = blk(0.68, 0.07, 0.64, new THREE.MeshStandardMaterial({ color: lid, roughness: 0.55 }), 0, 1.07, 0.02, g, 0.04); l.rotation.x = -0.05;
  blk(0.5, 0.05, 0.06, lid, 0, 0.96, 0.33, g, 0.02);
  [-0.22, 0.22].forEach((x) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 16), new THREE.MeshStandardMaterial({ color: '#14161B', roughness: 0.8 })); w.rotation.z = Math.PI / 2; w.position.set(x, 0.1, -0.26); g.add(w); });
  const lab = textPanel('binLabel', ['TOWN OF', 'RULE 13'], { w: 0.36, h: 0.2, bg: '#E9DFC8', fg: '#2A241C', font: '900 84px Inter', border: '#2A241C' }); lab.position.set(0, 0.62, 0.296); g.add(lab);
  return g;
}

/** A stack of speech pages, each its own group so they can fly off one by one. */
export function makeSpeechPages(n = 8) {
  const g = new THREE.Group(); const pages = [];
  const tex = paperPageTex('speech');
  const pm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
  for (let i = 0; i < n; i++) {
    const p = new THREE.Group(); p.position.set(0, 0.012 * i, 0.008 * i); p.rotation.y = (rnd(i * 3) - 0.5) * 0.25;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.012), [pm, pm, pm, pm, pm, pm]); m.castShadow = true; p.add(m); g.add(p); pages.push(p);
  }
  g.userData.pages = pages; return g;
}

export function makeSlippers() {
  const g = new THREE.Group();
  [-0.13, 0.13].forEach((x, i) => {
    const s = new THREE.Group(); s.position.set(x, 0, i * 0.04); g.add(s);
    blk(0.2, 0.05, 0.34, '#D98CA0', 0, 0.03, 0, s, 0.03);
    const fl = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.045, 8, 16, Math.PI), new THREE.MeshStandardMaterial({ color: '#F3E6E0', roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.rotation.z = Math.PI; fl.position.set(0, 0.05, 0.11); s.add(fl);
  });
  return g;
}
/** Playing cards fanned on the coffee table */
export function makeCardFan(n = 5) {
  const g = new THREE.Group(); const tex = canvasTex('c2cards', 512, 128, (c, W, H) => { for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#B22A20' : '#1A1A1E'; c.fillRect(i * 102 + 6, 8, 96, 112); c.fillStyle = '#F6EEE0'; c.fillRect(i * 102 + 14, 16, 80, 96); c.fillStyle = i % 2 ? '#B22A20' : '#1A1A1E'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.fillText(['A', 'K', '7', 'Q', 'J'][i], i * 102 + 54, 76); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.125), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; g.add(m); return g;
}
export function makePhotoFrame() {
  const g = new THREE.Group();
  blk(0.44, 0.54, 0.04, plateMat(), 0, 0, 0, g, 0.02);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.46), new THREE.MeshStandardMaterial({ map: familyPhotoTex(), roughness: 0.6 })); p.position.z = 0.024; g.add(p); return g;
}
/** Dad's taxi (New Year's double pay). Origin at road centre; faces +z. */
export function makeTaxi() {
  const g = new THREE.Group();
  const yel = new THREE.MeshStandardMaterial({ color: '#E8B21C', roughness: 0.38, metalness: 0.1 });
  const dark = new THREE.MeshStandardMaterial({ color: '#16181D', roughness: 0.7 });
  blk(1.88, 0.72, 3.9, yel, 0, 0.66, 0, g, 0.2);
  blk(1.66, 0.74, 2.0, yel, 0, 1.34, -0.15, g, 0.22);
  blk(1.5, 0.54, 0.06, new THREE.MeshStandardMaterial({ color: '#8FC6E8', roughness: 0.15, metalness: 0.2 }), 0, 1.36, 0.86, g, 0.05);
  blk(1.5, 0.5, 0.06, dark, 0, 1.34, -1.16, g, 0.05);
  [-0.72, 0.72].forEach((x) => blk(0.06, 0.46, 0.1, dark, x * 1.38, 1.34, 0.03, g, 0.03));       // pillars hint
  // wheels
  [[-0.9, 1.2], [0.9, 1.2], [-0.9, -1.25], [0.9, -1.25]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18), dark); w.rotation.z = Math.PI / 2; w.position.set(x, 0.32, z); w.castShadow = true; g.add(w); });
  [-0.55, 0.55].forEach((x) => blk(0.32, 0.16, 0.04, glow('#FFF2C0', 2.2), x, 0.72, 1.96, g, 0.04));
  blk(0.34, 0.16, 0.12, new THREE.MeshStandardMaterial({ color: '#1A1A1E', roughness: 0.6 }), 0, 1.86, -0.1, g, 0.04);
  const sign = textPanel('taxiSign', ['TAXI'], { w: 0.62, h: 0.2, bg: '#FFF2C0', fg: '#1A1A1E', font: '900 110px Inter', emissive: 0.9 }); sign.position.set(0, 2.0, -0.1); g.add(sign);
  blk(0.5, 0.2, 0.5, dark, 0, 1.82, -0.1, g, 0.04);
  return g;
}

/** Front door with a swappable swing pivot. Origin at floor centre, faces +z; door slab in the +z plane. */
export function makeFrontDoor({ w = 1.12, h = 2.28, color = '#2E5A52', plate = null, handle = true, pane = true, openTo = -1 } = {}) {
  const g = new THREE.Group();
  const frameM = new THREE.MeshStandardMaterial({ color: '#E6DCC6', roughness: 0.7 });
  blk(0.14, h + 0.18, 0.22, frameM, -(w / 2 + 0.07), (h + 0.18) / 2, 0.02, g, 0.03);
  blk(0.14, h + 0.18, 0.22, frameM, (w / 2 + 0.07), (h + 0.18) / 2, 0.02, g, 0.03);
  blk(w + 0.28, 0.16, 0.24, frameM, 0, h + 0.08, 0.02, g, 0.03);
  const pivot = new THREE.Group(); pivot.position.set(-w / 2, 0, 0.02); g.add(pivot);
  const inner = new THREE.Group(); inner.position.set(w / 2, 0, 0); pivot.add(inner);
  const tex = canvasTex('c2door' + color, 256, 512, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { c.fillStyle = shade(color, 0.86 + rnd(i + 5) * 0.26); c.fillRect(0, i * H / 8, W, H / 8 + 1); }
    c.strokeStyle = shade(color, 0.62); c.lineWidth = 8; c.strokeRect(28, 28, W - 56, H - 56);
  });
  blk(w, h - 0.04, 0.09, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }), 0, (h - 0.04) / 2 + 0.02, 0, inner, 0.03);
  if (pane) {
    blk(w * 0.6, h * 0.26, 0.02, new THREE.MeshStandardMaterial({ color: '#FFE6C6', emissive: '#FFD49A', emissiveIntensity: 0.45, roughness: 0.2 }), 0, h * 0.7, 0.058, inner, 0.02);
    blk(0.04, h * 0.26, 0.04, shade(color, 0.7), 0, h * 0.7, 0.066, inner, 0.01); blk(w * 0.6, 0.04, 0.04, shade(color, 0.7), 0, h * 0.7, 0.066, inner, 0.01);
  }
  if (handle) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), plateMat()); kn.position.set(w * 0.34, 1.04, 0.09); inner.add(kn); blk(0.08, 0.18, 0.025, plateMat(), w * 0.34, 1.04, 0.055, inner, 0.02); }
  if (plate) { const pl = textPanel('doorplate' + plate, [plate], { w: 0.4, h: 0.16, bg: '#D8A93C', fg: '#221508', font: '900 120px Inter', border: '#6E5118' }); pl.position.set(0, h - 0.3, 0.062); inner.add(pl); }
  g.userData.setOpen = (k) => { pivot.rotation.y = openTo * k * 1.85; };
  g.userData.w = w; g.userData.h = h;
  return g;
}

/** exterior facade segment for the porch set: one front door hole (w x h) in a wall, with step outside */
export function wallWithHole(scene, { w, h, hole, matM, z, thick = 0.24 }) {
  const { x: hx = 0, w: hw, h: hh } = hole; const L = -w / 2, R = w / 2, a = hx - hw / 2, b = hx + hw / 2;
  if (a - L > 0.01) blk(a - L, h, thick, matM, (a + L) / 2, h / 2, z, scene, 0.01);
  if (R - b > 0.01) blk(R - b, h, thick, matM, (b + R) / 2, h / 2, z, scene, 0.01);
  if (h - hh > 0.01) blk(hw, h - hh, thick, matM, hx, hh + (h - hh) / 2, z, scene, 0.01);
}

/**
 * One interior room shell (floor, back wall with holes, side walls, ceiling, trim, runner, lights).
 * Back wall inner face is at z = -depth.
 */
export function makeHall(E, { wall = '#1C2E57', key = 'a', wallKind = 'paper', floor = '#5A3A26', ceil = '#101827', trim = '#E6DCC6', w = 8, depth = 9, h = 3.3, holes = [], lampCol = '#FFE8D0', lampI = 25, hemiSky = '#5A6AB0', hemiGround = '#221818', hemiI = 0.6, dirCol = '#FFF4E6', dirI = 1.2, dirPos = [2.2, 4.0, 1.8], dirTgt = [0, 1.2, -4], runner = '#7A1E24', shadowBox = 7, amb = 0.18, lampX = 0, lampZ = null } = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#070B18'); scene.environment = E.envMap; scene.environmentIntensity = amb;
  scene.fog = new THREE.Fog('#080D1E', 20, 48);
  const BACK = -depth;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, depth + 7), mat({ map: woodFloorTex(floor, key, [3, 7]), roughness: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -depth / 2 + 3.5); fl.receiveShadow = true; scene.add(fl);
  let wallM;
  if (wallKind === 'tile') wallM = mat({ map: tileTex(wall, key, [w / 1.6, h / 1.6]), roughness: 0.35 });
  else if (wallKind === 'plain') wallM = new THREE.MeshStandardMaterial({ color: wall, roughness: 0.8 });
  else wallM = mat({ map: wallpaperTex(wall, key, [w / 2.2, h / 1.4]), roughness: 0.8 });
  // back wall with holes
  { const hs = [...holes].sort((a, b) => a.x - b.x); let cur = -w / 2; for (const hl of hs) { const a = hl.x - hl.w / 2, b = hl.x + hl.w / 2; if (a - cur > 0.01) blk(a - cur, h, 0.2, wallM, (a + cur) / 2, h / 2, BACK - 0.1, scene, 0.01); if (h - hl.h > 0.01) blk(hl.w, h - hl.h, 0.2, wallM, hl.x, hl.h + (h - hl.h) / 2, BACK - 0.1, scene, 0.01); cur = b; } if (w / 2 - cur > 0.01) blk(w / 2 - cur, h, 0.2, wallM, (w / 2 + cur) / 2, h / 2, BACK - 0.1, scene, 0.01); }
  const sideM = wallKind === 'plain' ? new THREE.MeshStandardMaterial({ color: wall, roughness: 0.8 }) : new THREE.MeshStandardMaterial({ color: shade(wall, 0.88), roughness: 0.82 });
  [-1, 1].forEach((s) => blk(0.2, h, depth + 6, sideM, s * w / 2, h / 2, -depth / 2 + 3, scene, 0.01));
  blk(w + 0.4, 0.15, depth + 6, mat({ color: ceil, roughness: 0.9 }), 0, h + 0.075, -depth / 2 + 3, scene, 0.01);
  const trimM = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.6 });
  blk(w, 0.13, 0.06, trimM, 0, h - 0.09, BACK + 0.02, scene, 0.02);
  { const hs = [...holes].sort((a, b) => a.x - b.x); let cur = -w / 2; for (const hl of hs) { const a = hl.x - hl.w / 2, b = hl.x + hl.w / 2; if (a - cur > 0.02) blk(a - cur, 0.16, 0.05, trimM, (a + cur) / 2, 0.08, BACK + 0.03, scene, 0.02); cur = b; } if (w / 2 - cur > 0.02) blk(w / 2 - cur, 0.16, 0.05, trimM, (w / 2 + cur) / 2, 0.08, BACK + 0.03, scene, 0.02); }
  [-1, 1].forEach((s) => blk(0.06, 0.16, depth, trimM, s * (w / 2 - 0.04), 0.08, -depth / 2, scene, 0.02));
  if (runner) { const rl = depth - 2.6; blk(1.7, 0.02, rl, mat({ color: runner, roughness: 0.95 }), 0, 0.012, -depth / 2 + 0.4, scene, 0.008); [-0.72, 0.72].forEach((x) => blk(0.05, 0.024, rl - 0.2, mat({ color: '#C9A24A', roughness: 0.8 }), x, 0.014, -depth / 2 + 0.4, scene, 0.006)); }
  const dir = new THREE.DirectionalLight(dirCol, dirI); dir.position.set(...dirPos); dir.target.position.set(...dirTgt); dir.castShadow = true;
  dir.shadow.mapSize.set(2048, 2048); Object.assign(dir.shadow.camera, { left: -shadowBox, right: shadowBox, top: shadowBox, bottom: -shadowBox, near: 0.3, far: 28 }); dir.shadow.bias = -0.0005; dir.shadow.radius = 4; dir.shadow.camera.updateProjectionMatrix(); scene.add(dir, dir.target);
  const hemi = new THREE.HemisphereLight(hemiSky, hemiGround, hemiI); scene.add(hemi);
  const lz = lampZ == null ? -depth / 2 + 0.9 : lampZ;
  const lamp = new THREE.PointLight(lampCol, lampI, 22, 1.5); lamp.position.set(lampX, h - 0.5, lz); scene.add(lamp);
  blk(0.55, 0.07, 0.55, glow('#FFE6BC', 2.0), lampX, h - 0.06, lz, scene, 0.08);
  return { scene, BACK, w, depth, h, dir, hemi, lamp, wallM };
}
