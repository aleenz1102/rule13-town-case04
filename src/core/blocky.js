// In This Town: the blocky avatar. A real 3D toy-like figure (rounded blocks, plastic sheen) with a 2D drawn face
// that acts: moods, blinks, talking mouth, eyes that look around, tears, sweat, blush.
//
//   const p = new Blocky(look, { height: 1.75 })      add p.group to a scene
//   p.at(x, y, z) · p.turn(deg) (0 = faces +z, toward a camera at +z) · p.lookAt(x, z) · p.set(state) · p.hold('R', obj)
//
// look  = { skin, hair: none|short|fringe|spiky|long|ponytail|bun|curly, hairCol, hat: none|cap|beanie|hood|headphones|crown,
//           hatCol, top: tee|hoodie|jacket|stripes|uniform|dress|overalls|sweater|suit, shirt, shirt2, emblem: none|heart|bolt|moon|planet,
//           sleeves: short|long, pants, shoes, kid, extra: [glasses, freckles, blush, backpack, scarf, beard, mustache, holeShoe], scarfCol, packCol }
// state = { mood, blink, talk (0..1), look: [dx, dy], tears, sweat, armL / armR: [raise°, out°] (0 = down, 90 = forward, 170 = up),
//           elbowless arms bend nothing: use POSE presets · legs: stand|walk|run|sit|jump, phase, lean (°), bob (m), head: [yaw°, pitch°, roll°] }
// moods: neutral happy grin laugh shock scared worried sad cry angry smug wink sleepy determined love
import * as THREE from 'three';

const D2R = Math.PI / 180;
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- natural motion: per-actor blinking + idle life (breath, sway, head drift) ----------
// Every Blocky gets its own blink cycle (period 2.6-4.6 s, own phase, occasional double-blink) and, when the
// film clock is set (setIdleClock in main.js draw), a small idle layer added on top of whatever pose the shot
// set: breathing bob, slow weight sway, head/gaze micro-drift and a tiny arm sway on empty hands. This makes
// every doll alive even in shots where the shot code only changes the pose once.
let _idleT = null, _idleEnv = {};
export function setIdleClock(t) { _idleT = t; }
/** scene-level idle context for this frame: { cold: 0..1 } (night/cold scenes -> shiver + slow glancing around) */
export function setIdleEnv(e) { _idleEnv = e || {}; }
const frac = (x) => x - Math.floor(x);
export function naturalBlink(t, seed = 0) {
  const per = 2.6 + 2.0 * frac(seed * 0.619 + 0.23), ph = frac(seed * 0.371 + 0.11) * per;
  const u = (((t + ph) % per) + per) % per, open = 0.12;
  if (u < open) return 1;
  const cyc = Math.floor((t + ph) / per);
  return frac(cyc * 0.731 + seed * 0.219) < 0.17 && u > 0.25 && u < 0.25 + open ? 1 : 0;
}
let _seedN = 0;

/** a rounded box (soft toy edges) */
export function roundedBox(w, h, d, r = 0.1, seg = 3) {
  const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), p = g.attributes.position, v = new THREE.Vector3(), inner = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    inner.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
    v.sub(inner); if (v.lengthSq() > 1e-9) v.setLength(r); v.add(inner); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
const GEO = {};
const rbox = (w, h, d, r) => { const k = [w, h, d, r].join(','); return GEO[k] || (GEO[k] = roundedBox(w, h, d, r)); };
export const plastic = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.0, ...o });
const mesh = (geo, m, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; parent && parent.add(o); return o; };

// ---------- the face (canvas, cached per expression) ----------
const FACES = {};
const INK = '#141414';
function drawFace(g, f) {
  const S = 256; g.clearRect(0, 0, S, S); g.lineCap = 'round'; g.lineJoin = 'round';
  const m = f.mood, ex = f.lx * 7, ey = f.ly * 6;
  const eyeY = 112, eL = 88, eR = 168;
  const brow = (x, ang, y = 72, len = 26, w = 9) => { g.save(); g.translate(x, y); g.rotate(ang); g.strokeStyle = INK; g.lineWidth = w; g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len / 2, 0); g.stroke(); g.restore(); };
  const ovalEye = (x, rx = 13, ry = 20) => { g.fillStyle = INK; g.beginPath(); g.ellipse(x + ex, eyeY + ey, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(x + ex - 4, eyeY + ey - 8, rx * 0.36, ry * 0.3, 0, 0, 7); g.fill(); };
  const wideEye = (x) => { g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(x, eyeY, 21, 25, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + ex * 1.2, eyeY + ey, 8, 0, 7); g.fill(); };
  const lineEye = (x, curve = 0) => { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 15, eyeY + 2); g.quadraticCurveTo(x, eyeY + 2 + curve, x + 15, eyeY + 2); g.stroke(); };
  const arcEye = (x) => { g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.arc(x, eyeY + 10, 15, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); };
  const lidEye = (x) => { ovalEye(x); g.fillStyle = f.skin; g.fillRect(x - 22 + ex, eyeY + ey - 26, 44, 20); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 16 + ex, eyeY + ey - 6); g.lineTo(x + 16 + ex, eyeY + ey - 6); g.stroke(); };
  const mouthPath = (fn, fill = null, w = 8) => { g.beginPath(); fn(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
  const openMouth = (cx, cy, w, h, teeth = true) => {
    g.save(); g.beginPath(); g.ellipse(cx, cy, w, Math.max(4, h), 0, 0, 7); g.fillStyle = '#3A1416'; g.fill(); g.clip();
    if (teeth && h > 10) { g.fillStyle = '#FFFFFF'; g.fillRect(cx - w, cy - h, w * 2, h * 0.38); }
    if (h > 12) { g.fillStyle = '#D9555F'; g.beginPath(); g.ellipse(cx, cy + h * 0.75, w * 0.6, h * 0.45, 0, 0, 7); g.fill(); }
    g.restore(); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, w, Math.max(4, h), 0, 0, 7); g.stroke();
  };
  const grinMouth = (cx = 128, cy = 168, w = 44, h = 30) => { g.beginPath(); g.moveTo(cx - w, cy - 6); g.quadraticCurveTo(cx, cy - 12, cx + w, cy - 6); g.quadraticCurveTo(cx + w * 0.8, cy + h, cx, cy + h); g.quadraticCurveTo(cx - w * 0.8, cy + h, cx - w, cy - 6); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.beginPath(); g.moveTo(cx - w * 0.85, cy + 4); g.quadraticCurveTo(cx, cy + 10, cx + w * 0.85, cy + 4); g.lineWidth = 4; g.stroke(); };

  // eyes
  if (f.blink && !['laugh', 'cry', 'sleepy'].includes(m)) { lineEye(eL); lineEye(eR); }
  else if (m === 'shock' || m === 'scared') { wideEye(eL); wideEye(eR); }
  else if (m === 'laugh' || m === 'love') { arcEye(eL); arcEye(eR); }
  else if (m === 'cry') { lineEye(eL, 8); lineEye(eR, 8); }
  else if (m === 'sleepy') { lineEye(eL); lineEye(eR); }
  else if (m === 'smug') { lidEye(eL); lidEye(eR); }
  else if (m === 'wink') { ovalEye(eL); arcEye(eR); }
  else { ovalEye(eL); ovalEye(eR); }
  // brows
  // brows: [inner raise (+ = worried / sad, - = angry), height]
  const B = { neutral: [0], happy: [0.08], grin: [0.05], laugh: [0.12, 66], shock: [0.12, 56], scared: [0.38, 60], worried: [0.4, 70], sad: [0.34, 72], cry: [0.45, 74],
    angry: [-0.45, 78], smug: [-0.15, 76], wink: [0], sleepy: [0, 80], determined: [-0.3, 76], love: [0.1] }[m] || [0];
  brow(eL, -B[0], B[1] ?? 72); brow(eR, B[0], B[1] ?? 72);
  // mouth
  const t = f.talk;
  if (m === 'love') { g.fillStyle = '#E2445A'; [eL, eR].forEach((x) => { g.beginPath(); g.moveTo(x, eyeY + 22); g.bezierCurveTo(x - 26, eyeY, x - 12, eyeY - 18, x, eyeY - 4); g.bezierCurveTo(x + 12, eyeY - 18, x + 26, eyeY, x, eyeY + 22); g.fill(); }); }
  if (t > 0.08) {
    const wide = { shock: 18, scared: 20, angry: 30, laugh: 34, grin: 34, cry: 30 }[m] || 24;
    openMouth(128, 172, wide, 6 + t * 22, m !== 'scared');
  } else if (m === 'grin' || m === 'wink') grinMouth();
  else if (m === 'laugh') openMouth(128, 170, 36, 26);
  else if (m === 'shock') openMouth(128, 176, 16, 22, false);
  else if (m === 'scared') { mouthPath(() => { g.moveTo(96, 178); for (let i = 0; i <= 8; i++) g.lineTo(96 + i * 8, 178 + (i % 2 ? -7 : 7)); }); }
  else if (m === 'cry') openMouth(128, 176, 30, 20);
  else if (m === 'happy' || m === 'love') mouthPath(() => { g.moveTo(92, 160); g.quadraticCurveTo(128, 200, 164, 160); });
  else if (m === 'sad') mouthPath(() => { g.moveTo(100, 186); g.quadraticCurveTo(128, 162, 156, 186); });
  else if (m === 'worried') mouthPath(() => { g.moveTo(100, 180); g.bezierCurveTo(112, 168, 122, 188, 134, 176); g.quadraticCurveTo(146, 168, 156, 178); });
  else if (m === 'angry') { mouthPath(() => { g.moveTo(98, 186); g.quadraticCurveTo(128, 166, 158, 186); }); }
  else if (m === 'smug') mouthPath(() => { g.moveTo(104, 172); g.quadraticCurveTo(140, 182, 162, 160); });
  else if (m === 'sleepy') mouthPath(() => { g.moveTo(114, 176); g.lineTo(142, 176); });
  else if (m === 'determined') mouthPath(() => { g.moveTo(104, 176); g.lineTo(152, 172); });
  else mouthPath(() => { g.moveTo(102, 166); g.quadraticCurveTo(128, 184, 154, 166); });
  // extras
  if (f.freckles) { g.fillStyle = 'rgba(120,60,30,0.6)'; [[70, 146], [82, 152], [94, 146], [162, 146], [174, 152], [186, 146]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }); }
  if (f.blush || m === 'love') { g.fillStyle = 'rgba(240,110,120,0.45)'; [70, 186].forEach((x) => { g.beginPath(); g.ellipse(x, 148, 18, 10, 0, 0, 7); g.fill(); }); }
  if (f.glasses) { g.strokeStyle = INK; g.lineWidth = 6; [eL, eR].forEach((x) => { g.beginPath(); g.roundRect(x - 27, eyeY - 26, 54, 50, 10); g.stroke(); }); g.beginPath(); g.moveTo(eL + 27, eyeY - 6); g.lineTo(eR - 27, eyeY - 6); g.stroke(); }
  if (f.mustache) { g.fillStyle = f.hairCol; g.beginPath(); g.ellipse(112, 152, 20, 8, 0.2, 0, 7); g.ellipse(144, 152, 20, 8, -0.2, 0, 7); g.fill(); }
  if (f.tears) { g.fillStyle = 'rgba(110,190,255,0.9)'; [eL, eR].forEach((x, i) => { const yy = eyeY + 18 + ((f.tearPh + i * 0.4) % 1) * 70; g.fillRect(x - 6, eyeY + 14, 12, Math.min(80, yy - eyeY)); g.beginPath(); g.arc(x, yy, 8, 0, 7); g.fill(); }); }
  if (f.sweat) { g.fillStyle = 'rgba(140,210,255,0.95)'; g.strokeStyle = '#2A6FA8'; g.lineWidth = 3; g.beginPath(); g.moveTo(214, 48); g.quadraticCurveTo(228, 76, 214, 84); g.quadraticCurveTo(200, 76, 214, 48); g.fill(); g.stroke(); }
}
function faceTex(f) {
  const key = JSON.stringify(f);
  if (FACES[key]) return FACES[key];
  const c = document.createElement('canvas'); c.width = c.height = 256; drawFace(c.getContext('2d'), f);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; FACES[key] = t; return t;
}

// ---------- clothes (painted on the torso front/back) ----------
const TOPS = {};
function topTex(look, side) {
  const key = side + JSON.stringify([look.top, look.shirt, look.shirt2, look.emblem, look.pants, look.emblemCol]);
  if (TOPS[key]) return TOPS[key];
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  const s1 = look.shirt, s2 = look.shirt2 || '#FFFFFF', dark = shade(s1, 0.72);
  g.fillStyle = s1; g.fillRect(0, 0, 256, 256);
  const tp = look.top;
  if (tp === 'stripes' || tp === 'sweater') { g.fillStyle = s2; const n = tp === 'sweater' ? 4 : 6; for (let i = 0; i < n; i++) g.fillRect(0, 20 + i * (236 / n), 256, tp === 'sweater' ? 26 : 16); }
  if (side === 'front') {
    if (tp === 'hoodie') { g.fillStyle = dark; g.beginPath(); g.roundRect(60, 160, 136, 70, 16); g.fill(); g.strokeStyle = s2; g.lineWidth = 7; [112, 144].forEach((x) => { g.beginPath(); g.moveTo(x, 8); g.lineTo(x, 92); g.stroke(); g.fillStyle = s2; g.fillRect(x - 6, 88, 12, 14); }); g.fillStyle = dark; g.beginPath(); g.moveTo(70, 0); g.quadraticCurveTo(128, 40, 186, 0); g.fill(); }
    if (tp === 'jacket') { g.fillStyle = s2; g.beginPath(); g.moveTo(96, 0); g.lineTo(160, 0); g.lineTo(150, 256); g.lineTo(106, 256); g.fill(); g.strokeStyle = shade(s1, 0.6); g.lineWidth = 6; [100, 156].forEach((x) => { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (x < 128 ? 8 : -8), 256); g.stroke(); }); }
    if (tp === 'uniform' || tp === 'suit') { g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(96, 0); g.lineTo(128, 60); g.lineTo(160, 0); g.fill(); g.fillStyle = s2; g.beginPath(); g.moveTo(122, 22); g.lineTo(134, 22); g.lineTo(140, 150); g.lineTo(128, 166); g.lineTo(116, 150); g.fill(); }
    if (tp === 'overalls') { g.fillStyle = s2; g.fillRect(60, 110, 136, 146); g.fillRect(64, 0, 22, 120); g.fillRect(170, 0, 22, 120); g.fillStyle = '#F2D36B'; [75, 181].forEach((x) => { g.beginPath(); g.arc(x, 112, 8, 0, 7); g.fill(); }); }
    if (tp === 'dress') { g.fillStyle = shade(s1, 0.85); g.fillRect(0, 200, 256, 56); g.fillStyle = s2; g.beginPath(); g.moveTo(96, 0); g.quadraticCurveTo(128, 36, 160, 0); g.fill(); }
    const em = look.emblem, ec = look.emblemCol || s2;
    if (em && em !== 'none') {
      g.fillStyle = ec; g.save(); g.translate(128, 120);
      if (em === 'heart') { g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-46, 0, -26, -38, 0, -14); g.bezierCurveTo(26, -38, 46, 0, 0, 30); g.fill(); }
      if (em === 'bolt') { g.beginPath(); g.moveTo(8, -40); g.lineTo(-22, 6); g.lineTo(0, 6); g.lineTo(-8, 40); g.lineTo(22, -6); g.lineTo(0, -6); g.closePath(); g.fill(); }
      if (em === 'moon') { g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill(); g.fillStyle = s1; g.beginPath(); g.arc(14, -8, 28, 0, 7); g.fill(); }
      if (em === 'planet') { g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.strokeStyle = ec; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 44, 12, -0.3, 0, 7); g.stroke(); }
      g.restore();
    }
  } else if (tp === 'hoodie') { g.fillStyle = dark; g.beginPath(); g.moveTo(40, 0); g.quadraticCurveTo(128, 110, 216, 0); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 246, 256, 10);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; TOPS[key] = t; return t;
}
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };

export const SKIN = { light: '#F3D2B3', fair: '#EBC09C', tan: '#D59F72', brown: '#A86E47', deep: '#6E4429', toy: '#F2CF3A' };
export const POSE = {
  down: [4, 6], wave: [165, 18], up: [175, 8], forward: [80, 4], point: [92, 0], hold: [45, -8], hips: [10, 38], shrug: [35, 50],
  cross: [70, -40], cheer: [170, 30], facepalm: [140, -25], hug: [85, -30], phone: [120, -30],
};

export class Blocky {
  constructor(look = {}, { height = 1.75 } = {}) {
    const L = (this.look = { skin: SKIN.fair, hair: 'short', hairCol: '#3B2A20', hat: 'none', hatCol: '#D8343F', top: 'tee', shirt: '#3C7BD8', shirt2: '#FFFFFF',
      sleeves: 'short', pants: '#2B3550', shoes: '#1E1E24', extra: [], ...look });
    if (L.kid && height === 1.75) height = 1.3;
    this.height = height; this.state = {}; this.seed = (++_seedN) * 0.61803;
    this.idleMode = 'warm';   // 'warm' (breath/sway) | 'cold' (shiver + glance) | 'rock' (carrying a child / being carried) | 'sleepy'
    const s = height / (L.kid ? 4.9 : 5.25);                         // body built in "blocks", scaled to metres
    const g = (this.group = new THREE.Group()); g.userData.blocky = this;
    const root = (this.root = new THREE.Group()); root.scale.setScalar(s); g.add(root);
    const body = (this.body = new THREE.Group()); root.add(body);
    const skinM = plastic(L.skin), shirtM = plastic(L.shirt), pantsM = plastic(L.pants), shoeM = plastic(L.shoes, { roughness: 0.4 });
    const legH = L.kid ? 1.65 : 2;
    this.legH = legH;
    // legs (pivot at the hip)
    this.legs = [-0.5, 0.5].map((x) => {
      const p = new THREE.Group(); p.position.set(x, legH, 0); body.add(p);
      mesh(rbox(0.98, legH - 0.32, 0.98, 0.1), pantsM, p, 0, -(legH - 0.32) / 2, 0);
      mesh(rbox(1.0, 0.36, 1.12, 0.12), shoeM, p, 0, -legH + 0.18, 0.05);
      if (L.extra.includes('holeShoe') && x > 0) mesh(new THREE.BoxGeometry(0.28, 0.16, 0.05), plastic('#2A1A14'), p, 0.1, -legH + 0.22, 0.62);
      return p;
    });
    // torso
    const tf = plastic('#FFFFFF', { map: topTex(L, 'front') }), tb = plastic('#FFFFFF', { map: topTex(L, 'back') });
    const torso = (this.torso = mesh(rbox(2, 2, 1, 0.12), [shirtM, shirtM, shirtM, shirtM, tf, tb], body, 0, legH + 1, 0));
    if (L.top === 'dress') { const sk = mesh(new THREE.CylinderGeometry(1.05, 1.5, 0.9, 4, 1), plastic(shade(L.shirt, 0.9)), body, 0, legH - 0.35, 0); sk.rotation.y = Math.PI / 4; sk.scale.set(1, 1, 0.62); }
    // arms (pivot at the shoulder)
    const sleeve = L.sleeves === 'long' ? 1.65 : 0.75;
    this.arms = [-1.5, 1.5].map((x) => {
      const p = new THREE.Group(); p.position.set(x, legH + 1.75, 0); body.add(p);
      mesh(rbox(0.96, sleeve, 0.96, 0.1), shirtM, p, 0, 0.25 - sleeve / 2, 0);
      mesh(rbox(0.94, 2 - sleeve, 0.94, 0.1), skinM, p, 0, 0.25 - sleeve - (2 - sleeve) / 2, 0);
      const hand = new THREE.Group(); hand.position.set(0, -1.6, 0.1); p.add(hand); p.userData.hand = hand;
      return p;
    });
    // head (pivot at the neck)
    const head = (this.head = new THREE.Group()); head.position.set(0, legH + 2, 0); body.add(head);
    mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 12), skinM, head, 0, 0.06, 0);
    const hm = (this.headMesh = mesh(rbox(1.25, 1.2, 1.2, 0.3), skinM, head, 0, 0.72, 0));
    this.faceMat = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    this.face = mesh(new THREE.PlaneGeometry(1.08, 1.08), this.faceMat, head, 0, 0.7, 0.605); this.face.castShadow = false;
    this.buildHair(head, L);
    if (L.extra.includes('backpack')) { const pk = mesh(rbox(1.6, 1.7, 0.6, 0.15), plastic(L.packCol || '#E2564A'), body, 0, legH + 0.95, -0.75); mesh(rbox(1.1, 0.6, 0.25, 0.1), plastic(shade(L.packCol || '#E2564A', 0.8)), pk, 0, -0.35, -0.38); }
    if (L.extra.includes('scarf')) { mesh(rbox(2.0, 0.34, 1.15, 0.14), plastic(L.scarfCol || '#D8343F'), body, 0, legH + 1.92, 0); mesh(rbox(0.4, 1.0, 0.18, 0.08), plastic(L.scarfCol || '#D8343F'), body, 0.5, legH + 1.35, 0.55); }
    if (L.extra.includes('beard')) { mesh(rbox(1.18, 0.3, 0.22, 0.1), plastic(L.hairCol), head, 0, 0.2, 0.55); [-1, 1].forEach((sd) => mesh(rbox(0.16, 0.5, 0.7, 0.06), plastic(L.hairCol), head, sd * 0.62, 0.4, 0.2)); }
    this.set({});
  }
  buildHair(head, L) {
    const hm = plastic(L.hairCol, { roughness: 0.6 }), top = 1.32;
    const H = (w, h, d, x, y, z, r = 0.1, m = hm) => mesh(rbox(w, h, d, r), m, head, x, y, z);
    const hair = L.hair;
    if (hair !== 'none' && L.hat !== 'hood') {
      H(1.36, 0.34, 1.32, 0, top, -0.02, 0.15);                                     // cap of hair
      H(1.36, 0.8, 0.3, 0, 1.0, -0.52, 0.12);                                       // back
      [-1, 1].forEach((sd) => H(0.16, 0.5, 1.1, sd * 0.64, 1.1, -0.06, 0.06));        // sides
      if (hair === 'fringe') { const f = H(1.0, 0.3, 0.3, -0.12, 1.2, 0.55, 0.1); f.rotation.z = -0.25; }
      if (hair === 'short' || hair === 'curly') H(1.2, 0.18, 0.24, 0, 1.24, 0.56, 0.08);
      if (hair === 'spiky') for (let i = 0; i < 7; i++) { const sp = mesh(new THREE.ConeGeometry(0.22, 0.6, 4), hm, head, -0.5 + (i % 4) * 0.33, top + 0.22, -0.3 + Math.floor(i / 4) * 0.45); sp.rotation.set(-0.3 + rnd(i) * 0.3, rnd(i * 3), (rnd(i * 7) - 0.5) * 0.6); }
      if (hair === 'long') { H(1.42, 1.9, 0.34, 0, 0.45, -0.56, 0.14); [-1, 1].forEach((sd) => H(0.26, 1.5, 0.5, sd * 0.72, 0.55, 0.12, 0.1)); H(1.2, 0.26, 0.24, 0, 1.22, 0.56, 0.08); }
      if (hair === 'ponytail') { H(0.5, 1.2, 0.45, 0, 0.6, -0.8, 0.18); H(1.2, 0.22, 0.22, 0, 1.24, 0.56, 0.08); }
      if (hair === 'bun') { H(0.7, 0.55, 0.7, 0, top + 0.38, -0.25, 0.25); H(1.2, 0.2, 0.22, 0, 1.24, 0.56, 0.08); }
      if (hair === 'curly') for (let i = 0; i < 10; i++) mesh(new THREE.IcosahedronGeometry(0.28, 1), hm, head, -0.55 + (i % 5) * 0.27, top + 0.12 + rnd(i) * 0.1, -0.35 + Math.floor(i / 5) * 0.45);
    }
    const cm = plastic(L.hatCol, { roughness: 0.55 });
    if (L.hat === 'cap') { H(1.4, 0.42, 1.36, 0, top + 0.08, 0, 0.18, cm); H(1.2, 0.08, 0.7, 0, top - 0.08, 0.85, 0.04, cm); }
    if (L.hat === 'beanie') { H(1.44, 0.7, 1.4, 0, top + 0.06, 0, 0.3, cm); H(1.5, 0.28, 1.46, 0, 1.08, 0, 0.12, plastic(shade(L.hatCol, 0.8))); mesh(new THREE.SphereGeometry(0.22, 12, 8), plastic('#FFFFFF'), head, 0, top + 0.5, 0); }
    if (L.hat === 'hood') { H(1.55, 1.5, 1.5, 0, 0.82, -0.12, 0.32, cm); }
    if (L.hat === 'headphones') { const bm = plastic(L.hatCol); const band = mesh(new THREE.TorusGeometry(0.72, 0.07, 8, 24, Math.PI), bm, head, 0, 0.78, 0); band.rotation.y = Math.PI / 2; [-1, 1].forEach((sd) => { const c = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 16), bm, head, sd * 0.72, 0.72, 0); c.rotation.z = Math.PI / 2; }); }
    if (L.hat === 'crown') { const gm = plastic('#F2C230', { metalness: 0.6, roughness: 0.3 }); for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(0.16, 0.42, 4), gm, head, -0.48 + i * 0.24, top + 0.36, 0.1); H(1.2, 0.2, 1.1, 0, top + 0.12, 0, 0.06, gm); }
  }
  /** feet at (x, y, z) */
  at(x, y = 0, z = 0) { this.group.position.set(x, y, z); this.group.visible = true; return this; }
  /** face a direction: 0 = toward +z (the default camera side), 90 = toward +x */
  turn(deg) { this.group.rotation.y = deg * D2R; return this; }
  /** turn to face a point on the ground */
  lookAt(x, z) { const p = this.group.position; this.group.rotation.y = Math.atan2(x - p.x, z - p.z); return this; }
  /** put an object in a hand ('L' or 'R'); pass null to empty it. The object's origin sits in the palm. */
  hold(side, obj) { const h = this.arms[side === 'L' ? 0 : 1].userData.hand; h.clear(); if (obj) { obj.scale.setScalar(1 / this.root.scale.x); h.add(obj); } return this; }
  restyle(patch) { const p = this.group.parent, pos = this.group.position.clone(), r = this.group.rotation.y; const n = new Blocky({ ...this.look, ...patch }, { height: this.height }); if (p) { p.remove(this.group); p.add(n.group); } n.group.position.copy(pos); n.group.rotation.y = r; return n; }
  set(st) {
    const s = (this.state = { mood: 'neutral', blink: 0, talk: 0, look: [0, 0], armL: null, armR: null, legs: 'stand', phase: 0, lean: 0, bob: 0, head: [0, 0, 0], tears: 0, sweat: 0, ...st });
    if (s.mood === 'smile') s.mood = 'happy';   // alias: 'smile' is not a drawn mood, it means happy
    // EVERY doll blinks on its own natural cycle (own period 2.6-4.6 s, own phase, occasional double-blink),
    // seeded from the actor instance, even when the shot passes blink: 0 or no clock. Pass autoBlink: false to opt out.
    if (s.autoBlink !== false && _idleT != null) s.blink = naturalBlink(_idleT, this.seed * 3.7 + 1.3);
    const L = this.look;
    // face
    this.faceMat.map = faceTex({ mood: s.mood, blink: s.blink ? 1 : 0, talk: Math.round(s.talk * 4) / 4, lx: Math.round(s.look[0] * 2) / 2, ly: Math.round(s.look[1] * 2) / 2,
      tears: s.tears ? 1 : 0, tearPh: s.tears ? Math.round((s.tearPh || 0) * 6) / 6 : 0, sweat: s.sweat ? 1 : 0, skin: L.skin, hairCol: L.hairCol,
      freckles: L.extra.includes('freckles'), blush: L.extra.includes('blush'), glasses: L.extra.includes('glasses'), mustache: L.extra.includes('mustache') });
    this.faceMat.needsUpdate = true;
    // legs + walk cycle
    const ph = s.phase, walk = s.legs === 'walk' ? 0.55 : s.legs === 'run' ? 0.95 : 0;
    let bob = s.bob;
    if (s.legs === 'sit') { this.legs.forEach((l) => (l.rotation.x = -Math.PI / 2)); }
    else if (s.legs === 'jump') { this.legs[0].rotation.x = -0.5; this.legs[1].rotation.x = 0.2; }
    else { this.legs[0].rotation.x = Math.sin(ph) * walk; this.legs[1].rotation.x = -Math.sin(ph) * walk; if (walk) bob += Math.abs(Math.cos(ph)) * 0.05 * (walk > 0.6 ? 2 : 1); }
    // arms: explicit pose, or swing with the walk
    const arm = (i, a, sw) => {
      const p = this.arms[i], sd = i === 0 ? -1 : 1;
      if (a) { p.rotation.set(-a[0] * D2R, 0, sd * a[1] * D2R); }
      else p.rotation.set(sw, 0, sd * 0.06);
    };
    arm(0, s.armL, -Math.sin(ph) * walk * 0.9); arm(1, s.armR, Math.sin(ph) * walk * 0.9);
    this.head.rotation.set(-s.head[1] * D2R, s.head[0] * D2R, s.head[2] * D2R);
    this.body.rotation.x = s.lean * D2R;
    this.body.position.y = bob / this.root.scale.x;
    // idle layer (only when the film clock is running): breath, weight sway, head micro-drift, free-hand sway
    if (_idleT != null) {
      const T0 = _idleT, k = this.seed * 6.283, moving = s.legs === 'walk' || s.legs === 'run' || s.legs === 'jump';
      const a = moving ? 0.5 : 1;                                   // calmer while walking so it never fights the step cycle
      const breath = Math.sin(T0 * 1.85 + k), sway = Math.sin(T0 * 0.52 + k * 1.7);
      this.body.position.y += (0.0065 * breath * a) / this.root.scale.x;
      this.body.rotation.z += 0.008 * sway * a;
      this.body.rotation.x += 0.0035 * Math.sin(T0 * 1.85 + k + 0.9) * a;
      this.head.rotation.y += 0.020 * Math.sin(T0 * 0.77 + k * 2.3) * a;
      this.head.rotation.x += 0.010 * Math.sin(T0 * 0.61 + k * 0.9 + 0.4) * a;
      this.head.rotation.z += 0.007 * Math.sin(T0 * 0.44 + k * 1.3) * a;
      for (let i = 0; i < 2; i++) {
        if (!this.arms[i].userData.hand.children.length) this.arms[i].rotation.x += 0.008 * Math.sin(T0 * 0.68 + k + i * 1.9) * a;
      }
      // location-aware life: cold outdoor scenes -> small shiver + slow glance around; carrying / carried -> gentle rock
      const mode = this.idleMode || 'warm';
      const cold = Math.min(1, (_idleEnv.cold || 0) + (mode === 'cold' ? 1 : 0));
      if (cold > 0) {
        const sh = (Math.sin(T0 * 41 + k * 5.3) * 0.0028 + Math.sin(T0 * 27 + k * 2.1) * 0.0018) * cold * a;
        this.body.rotation.z += sh * 2.2;
        this.arms[0].rotation.x += sh * 1.6; this.arms[1].rotation.x += sh * 1.6;
        this.head.rotation.y += 0.13 * cold * Math.max(0, Math.sin(T0 * 0.31 + k * 1.1)) * a;
        this.head.rotation.x -= 0.02 * cold * a;                      // chin tucked a little against the cold
      }
      if (mode === 'rock') {
        const rk = Math.sin(T0 * 5.2 + k);
        this.body.rotation.z += 0.020 * rk * a;
        this.head.rotation.z -= 0.012 * rk * a;
        if (s.legs === 'sit') { this.legs[0].rotation.x += 0.16 * Math.sin(T0 * 2.3 + k); this.legs[1].rotation.x -= 0.16 * Math.sin(T0 * 2.3 + k); }
      }
      if (mode === 'sleepy' || s.mood === 'sleepy') this.head.rotation.x += 0.06 * Math.sin(T0 * 0.42 + k);
    }
    return this;
  }
}

/** quick random looks for background people (seeded, so the same every frame) */
const SH = ['#3C7BD8', '#E2564A', '#58B368', '#F2C230', '#8E6CCF', '#F08CB0', '#3FB5B0', '#F28C3C', '#2B3550', '#FFFFFF'];
const PA = ['#2B3550', '#1E1E24', '#5C6B7A', '#3B5BA8', '#6B4A33', '#E8E2D4'];
const HC = ['#2A1D16', '#5A3A22', '#D9A440', '#141414', '#A8452C', '#7A5A3A'];
export function randomLook(seed) {
  const r = (k) => rnd(seed * 17.3 + k);
  const skins = Object.values(SKIN).slice(0, 5);
  return { skin: skins[Math.floor(r(1) * skins.length)], hair: ['short', 'fringe', 'spiky', 'long', 'ponytail', 'bun', 'curly'][Math.floor(r(2) * 7)], hairCol: HC[Math.floor(r(3) * HC.length)],
    hat: r(4) > 0.75 ? ['cap', 'beanie'][Math.floor(r(5) * 2)] : 'none', hatCol: SH[Math.floor(r(6) * SH.length)], top: ['tee', 'hoodie', 'stripes', 'jacket', 'sweater'][Math.floor(r(7) * 5)],
    shirt: SH[Math.floor(r(8) * SH.length)], shirt2: SH[Math.floor(r(9) * SH.length)], sleeves: r(10) > 0.5 ? 'long' : 'short', pants: PA[Math.floor(r(11) * PA.length)], extra: r(12) > 0.8 ? ['glasses'] : [] };
}
/** background people: [[x, z, faceDeg, mood?, kid?], ...] → Blocky[] (added to the scene) */
export function crowd(scene, spots, seed = 1) {
  return spots.map(([x, z, deg = 0, mood = 'neutral', kid = false], i) => { const p = new Blocky({ ...randomLook(seed * 31 + i), kid }); p.at(x, 0, z).turn(deg).set({ mood, blink: 0, autoBlink: true }); scene.add(p.group); return p; });
}
