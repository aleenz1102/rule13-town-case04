// In This Town: the world. A bright, clean, toy-like modern town built from rounded blocks (game-world look):
// asphalt streets, pastel houses, a town square with a landmark, and interiors (bedroom, kitchen, classroom).
// Every set takes time: 'day' | 'dusk' | 'night'.
//
//   street(E, { time, len, seed })  -> { scene, sun, houses: [{ side, x, z, door: Vector3 }], lamps, cars }
//        road along -z, x -4..4 · sidewalks x ±4..6.5 (top y 0.12) · lawns · houses at x ±12 facing the road
//   plaza(E, { time, landmark, hallText }) -> { scene, sun, center }   paved square, landmark at (0, 0, -14), shops around
//   room(E, { kind: bedroom|kitchen|classroom|living, time, wall, floor, board }) -> { scene, sun, w, depth }
//        floor y 0, back wall z = -depth, side walls x = ±w/2, the camera side (+z) open
// props: house, blockCar, streetLamp, bench, liarCloud, umbrella, giftBox, sign3d, fountain, clockTower, lighthouse
import * as THREE from 'three';
import { roundedBox, plastic } from './blocky.js';
import { sky, clouds, sunlight, canvasTex, mat, tree } from './world.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
const GEO = {};
const rb = (w, h, d, r = 0.06) => { const k = [w, h, d, r].join(); return GEO[k] || (GEO[k] = roundedBox(w, h, d, Math.min(r, w / 2.01, h / 2.01, d / 2.01), 2)); };
export const blk = (w, h, d, m, x = 0, y = 0, z = 0, parent, r) => { const o = new THREE.Mesh(rb(w, h, d, r), typeof m === 'string' ? plastic(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent && parent.add(o); return o; };
const glow = (col, i = 1.5) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: i, roughness: 0.4 });

// ---------- textures ----------
const TX = {
  asphalt: (rep) => canvasTex('asphalt', 512, 512, (g, w, h) => { g.fillStyle = '#4A4E57'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = shade('#4A4E57', 0.8 + rnd(i) * 0.4); g.fillRect(rnd(i * 2) * w, rnd(i * 3) * h, 2, 2); } g.fillStyle = '#F2EFE6'; g.fillRect(w / 2 - 6, 40, 12, 200); g.fillRect(w / 2 - 6, 296, 12, 200); }, rep),
  concrete: (rep) => canvasTex('concrete', 256, 256, (g, w, h) => { g.fillStyle = '#C9CDD3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#A9AEB6'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); }, rep),
  lawn: (rep) => canvasTex('lawn', 256, 256, (g, w, h) => { g.fillStyle = '#62C455'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = shade('#62C455', 0.85 + rnd(i) * 0.3); g.fillRect(rnd(i * 5) * w, rnd(i * 7) * h, 3, 3); } }, rep),
  tiles: (col, rep) => canvasTex('tiles' + col, 256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = shade(col, 0.8); g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, rep),
  wood: (col, rep) => canvasTex('wood' + col, 256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = shade(col, 0.9 + rnd(i) * 0.2); g.fillRect(0, i * 32, w, 32); g.fillStyle = shade(col, 0.7); g.fillRect(0, i * 32, w, 2); } }, rep),
  wall: (col, rep) => canvasTex('wall' + col, 128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { g.fillStyle = shade(col, 0.96 + rnd(i) * 0.08); g.fillRect(rnd(i * 3) * w, rnd(i * 9) * h, 4, 4); } }, rep),
};
/** text on a board, painted (signs, chalkboards, posters) */
export function textTex(lines, { w = 512, h = 256, bg = '#2E7D4F', fg = '#FFFFFF', font = '800 60px Inter', border = null } = {}) {
  return canvasTex('txt' + lines.join('|') + bg + fg + w + h + font, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font;
    lines.forEach((l, i) => { let f = font; g.font = f; let size = parseInt(font.match(/(\d+)px/)[1]); while (g.measureText(l).width > w * 0.88 && size > 10) { size -= 2; f = font.replace(/\d+px/, size + 'px'); g.font = f; } g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.15); });
  });
}
export function sign3d(lines, { w = 2, h = 0.6, bg = '#2E4E8A', fg = '#FFFFFF', font = '900 70px Inter' } = {}) {
  const t = textTex(lines, { w: Math.round(w * 256), h: Math.round(h * 256), bg, fg, font, border: shade(bg, 0.7) });
  const side = plastic(shade(bg, 0.7));
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), [side, side, side, side, plastic('#FFFFFF', { map: t }), side]); m.castShadow = true; return m;
}

// ---------- sky + light per time of day ----------
function moonAndStars(scene) {
  const moon = new THREE.Mesh(new THREE.SphereGeometry(8, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFF6D8', fog: false, toneMapped: false })); moon.position.set(-60, 90, -220); scene.add(moon);
  const n = 400, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = rnd(i) * Math.PI * 2, e = 0.15 + rnd(i * 3) * 1.2, r = 300; pos.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFFFFF', size: 1.6, fog: false, toneMapped: false })));
}
export function setTime(scene, E, time, { box = 18, target = [0, 0, -8] } = {}) {
  if (time === 'night') {
    sky(scene, { top: '#0B1230', horizon: '#2A3A6A', ground: '#0B1230' }); moonAndStars(scene);
    scene.fog = new THREE.Fog('#1A2550', 30, 140);
    return sunlight(scene, E, { col: '#9DB4FF', i: 0.9, pos: [-8, 14, 4], target, box, sky: '#4A5C9A', ground: '#1A1A2A', hemi: 0.55, env: 0.12 });
  }
  if (time === 'dusk') {
    sky(scene, { top: '#4B3C8F', horizon: '#FF9A62' }); clouds(scene, [[-40, 26, -120, 18], [30, 34, -130, 22], [70, 20, -100, 12]], '#FFB89A');
    scene.fog = new THREE.Fog('#E9A27E', 50, 200);
    return sunlight(scene, E, { col: '#FFB070', i: 2.2, pos: [-10, 6, -16], target, box, sky: '#C9A0D8', ground: '#6A4A3A', hemi: 0.95 });
  }
  sky(scene, { top: '#3D8EE0', horizon: '#C8E8FA' }); clouds(scene, [[-40, 28, -120, 18], [25, 36, -130, 22], [70, 24, -110, 14], [-80, 32, -90, 15], [10, 22, -80, 9]]);
  scene.fog = new THREE.Fog('#C8E8FA', 60, 240);
  return sunlight(scene, E, { pos: [10, 16, 8], target, box, hemi: 1.2 });
}

// ---------- props ----------
export function house({ w = 7, h = 4, d = 6, wall = '#F2C9A0', roof = '#C2504A', door = '#5A3A26', trim = '#FFFFFF', night = false, floors = 1, seed = 1 } = {}) {
  const g = new THREE.Group(), wm = plastic(wall, { map: TX.wall(wall, [2, 2]) });
  blk(w, h, d, wm, 0, h / 2, 0, g, 0.05);
  blk(w + 0.2, 0.25, d + 0.2, trim, 0, 0.12, 0, g);
  // pitched roof (a prism)
  const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.4, 0); sh.lineTo(0, w * 0.32); sh.lineTo(w / 2 + 0.4, 0); sh.closePath();
  const rf = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }), plastic(roof, { roughness: 0.6 }));
  rf.position.set(0, h, -d / 2 - 0.3); rf.castShadow = rf.receiveShadow = true; g.add(rf);
  const glass = night ? glow('#FFD98A', 1.2) : plastic('#9CCBEA', { roughness: 0.1, metalness: 0.1 });
  const win = (x, y) => { blk(1.3, 1.2, 0.12, trim, x, y, d / 2 + 0.03, g); blk(1.1, 1.0, 0.1, glass, x, y, d / 2 + 0.06, g); blk(0.08, 1.0, 0.12, trim, x, y, d / 2 + 0.08, g); };
  for (let f = 0; f < floors; f++) { const y = 1.9 + f * 2.4; [-w * 0.3, w * 0.3].forEach((x) => win(x, y)); }
  const dr = blk(1.2, 2.2, 0.14, door, 0, 1.1, d / 2 + 0.06, g); g.door = dr;
  blk(0.12, 0.12, 0.1, '#E8C060', 0.4, 1.1, d / 2 + 0.16, g);
  blk(1.8, 0.2, 1.0, '#BFC4CB', 0, 0.1, d / 2 + 0.5, g);                                       // step
  if (night) { const pl = new THREE.PointLight('#FFD08A', 6, 7, 1.5); pl.position.set(0, 2.7, d / 2 + 0.6); g.add(pl); blk(0.3, 0.3, 0.3, glow('#FFE2A0', 2), 0, 2.55, d / 2 + 0.2, g); }
  g.doorLocal = new THREE.Vector3(0, 0, d / 2 + 1.1);
  return g;
}
export function blockCar(col = '#E2564A') {
  const g = new THREE.Group(), m = plastic(col, { roughness: 0.35 }), dark = plastic('#1C1C22');
  blk(1.8, 0.7, 3.8, m, 0, 0.65, 0, g, 0.2); blk(1.6, 0.7, 2.0, m, 0, 1.3, -0.2, g, 0.22);
  blk(1.5, 0.55, 0.06, plastic('#9CCBEA', { roughness: 0.1 }), 0, 1.32, 0.81, g); blk(1.5, 0.55, 0.06, plastic('#9CCBEA', { roughness: 0.1 }), 0, 1.32, -1.21, g);
  [[-0.85, 1.2], [0.85, 1.2], [-0.85, -1.2], [0.85, -1.2]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 16), dark); w.rotation.z = Math.PI / 2; w.position.set(x, 0.38, z); w.castShadow = true; g.add(w); });
  [-0.6, 0.6].forEach((x) => blk(0.35, 0.2, 0.06, glow('#FFF3C8', 0.4), x, 0.75, 1.91, g));
  return g;
}
export function streetLamp(on = false) {
  const g = new THREE.Group(), m = plastic('#3A3F4A', { roughness: 0.4 });
  blk(0.16, 4.2, 0.16, m, 0, 2.1, 0, g); blk(0.16, 0.16, 1.0, m, 0, 4.15, 0.42, g);
  blk(0.5, 0.18, 0.6, on ? glow('#FFE2A0', 3) : plastic('#F2F0E8'), 0, 4.0, 0.85, g);
  if (on) { const l = new THREE.SpotLight('#FFD89A', 40, 14, 0.9, 0.6, 1.3); l.position.set(0, 3.9, 0.85); l.target.position.set(0, 0, 1.2); g.add(l, l.target); }
  return g;
}
export function bench(col = '#B5703F') {
  const g = new THREE.Group(); blk(2.2, 0.12, 0.6, col, 0, 0.55, 0, g); blk(2.2, 0.5, 0.1, col, 0, 0.9, -0.28, g);
  [-0.9, 0.9].forEach((x) => blk(0.12, 0.55, 0.5, '#3A3F4A', x, 0.27, 0, g)); return g;
}
export function giftBox(col = '#E2564A', ribbon = '#F2C230', s = 0.5) {
  const g = new THREE.Group(); blk(s, s * 0.8, s, col, 0, s * 0.4, 0, g, 0.03); blk(s * 1.02, s * 0.82, s * 0.16, ribbon, 0, s * 0.4, 0, g, 0.02); blk(s * 0.16, s * 0.82, s * 1.02, ribbon, 0, s * 0.4, 0, g, 0.02); return g;
}
export function fountain() {
  const g = new THREE.Group(), st = plastic('#D9DDE3');
  const b = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, 0.7, 32), st); b.position.y = 0.35; b.castShadow = b.receiveShadow = true; g.add(b);
  const wt = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 0.1, 32), plastic('#5BB8E8', { roughness: 0.1 })); wt.position.y = 0.66; g.add(wt);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 2.2, 16), st); c.position.y = 1.4; c.castShadow = true; g.add(c);
  const t = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.6, 0.3, 24), st); t.position.y = 2.5; t.castShadow = true; g.add(t); return g;
}
/** a clock tower; .hands = { hour, minute } (rotate .rotation.z) */
export function clockTower(col = '#D9C7A5') {
  const g = new THREE.Group(); blk(3, 12, 3, col, 0, 6, 0, g, 0.08); blk(3.6, 0.5, 3.6, shade(col, 0.8), 0, 12.2, 0, g);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.5, 4), plastic('#3E5FA8')); roof.position.y = 14.2; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), plastic('#FFFFFF', { map: canvasTex('clock', 256, 256, (c) => { c.fillStyle = '#FFF'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#222'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 116, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.fillStyle = '#222'; c.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 5, 10, 10); } }) }));
  face.position.set(0, 10, 1.52); g.add(face);
  const hand = (len, w) => { const p = new THREE.Group(); p.position.set(0, 10, 1.56); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.04), plastic('#222')); m.position.y = len / 2; p.add(m); g.add(p); return p; };
  g.hands = { hour: hand(0.6, 0.12), minute: hand(0.9, 0.08) }; return g;
}
export function lighthouse() {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.6 - i * 0.12, 1.72 - i * 0.12, 2, 24), plastic(i % 2 ? '#FFFFFF' : '#D8343F')); m.position.y = 1 + i * 2; m.castShadow = true; g.add(m); }
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.2, 16), glow('#FFF2B0', 2.5)); lamp.position.y = 12.6; g.add(lamp);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.2, 16), plastic('#2A2F3A')); cap.position.y = 13.8; g.add(cap); g.lamp = lamp; return g;
}

/** the liar's cloud: a puffy cloud that floats over a head. .update(t, { rain 0..1, flash 0..1, size }) */
export function liarCloud({ storm = false, size = 1 } = {}) {
  const g = new THREE.Group(), col = storm ? '#5D6372' : '#B9BEC8';
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.95, emissive: '#FFF6C0', emissiveIntensity: 0 });
  const puffs = new THREE.Group(); g.add(puffs);
  [[0, 0, 0, 0.42], [0.38, -0.05, 0.05, 0.32], [-0.38, -0.06, 0, 0.34], [0.15, 0.22, -0.05, 0.3], [-0.18, 0.18, 0.08, 0.28], [0.62, -0.12, -0.05, 0.22], [-0.64, -0.12, 0.05, 0.22]]
    .forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), m); s.position.set(x, y, z); s.castShadow = true; puffs.add(s); });
  const N = 60, drops = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.1, 0.012), new THREE.MeshBasicMaterial({ color: '#A8D4FF', transparent: true, opacity: 0.7 }), N);
  drops.frustumCulled = false; g.add(drops);
  const bolt = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(-0.12, -0.35); s.lineTo(0.02, -0.35); s.lineTo(-0.1, -0.75); s.lineTo(0.14, -0.28); s.lineTo(0, -0.28); s.lineTo(0.1, 0); s.closePath(); return s; })()),
    new THREE.MeshBasicMaterial({ color: '#FFE45C', side: THREE.DoubleSide, toneMapped: false })); bolt.position.set(0.1, -0.25, 0.2); g.add(bolt);
  const m4 = new THREE.Matrix4();
  g.update = (t, { rain = storm ? 1 : 0, flash = 0, fall = 1.7 } = {}) => {
    puffs.children.forEach((p, i) => { p.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.04); });
    let k = 0;
    for (let i = 0; i < N; i++) {
      const on = rnd(i * 3.1) < rain; const ph = (t * 1.6 + rnd(i)) % 1;
      m4.makeTranslation((rnd(i * 7.7) - 0.5) * 1.2, -0.25 - ph * fall, (rnd(i * 5.3) - 0.5) * 0.6);
      if (!on) m4.makeScale(0, 0, 0); drops.setMatrixAt(k++, m4);
    }
    drops.instanceMatrix.needsUpdate = true; bolt.visible = flash > 0.5; m.emissiveIntensity = flash * 0.08;
  };
  g.userData.size = size; g.scale.setScalar(size); g.update(0, { rain: 0 }); return g;
}
/** an umbrella; origin at the handle grip. open 0..1 */
export function umbrella(col = '#F2C230', r = 1.15) {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), plastic('#3A3F4A')); stick.position.y = 0.5; g.add(stick);
  const can = new THREE.Mesh(new THREE.ConeGeometry(r, 0.45, 8, 1, true), plastic(col, { side: THREE.DoubleSide })); can.position.y = 1.0; can.castShadow = true; g.add(can);
  g.open = (k) => { can.scale.set(0.15 + 0.85 * k, 1, 0.15 + 0.85 * k); can.position.y = 1.0 - (1 - k) * 0.25; };
  g.open(1); return g;
}

// ---------- SETS ----------
const WALLS = ['#F2C9A0', '#A9D6E5', '#F7E3A1', '#C9E4B4', '#F4B6C2', '#D7C6F0', '#FFFFFF', '#F6D2A8'];
const ROOFS = ['#C2504A', '#3E5FA8', '#5C6B7A', '#2E7D4F', '#8A4A3A'];
const CARS = ['#E2564A', '#3C7BD8', '#F2C230', '#FFFFFF', '#58B368', '#2B3550'];

export function street(E, { time = 'day', len = 70, seed = 1, cars = true } = {}) {
  const scene = new THREE.Scene(), night = time === 'night';
  const sun = setTime(scene, E, time, { box: 18, target: [0, 0, -10] });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(8, len + 40), mat({ map: TX.asphalt([1, (len + 40) / 8]) })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -len / 2 + 10); road.receiveShadow = true; scene.add(road);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat({ map: TX.lawn([80, 80]) })); lawn.rotation.x = -Math.PI / 2; lawn.position.y = -0.02; lawn.receiveShadow = true; scene.add(lawn);
  const houses = [], lamps = [], carList = [];
  [-1, 1].forEach((s) => {
    const sw = blk(2.5, 0.12, len + 40, plastic('#FFFFFF', { map: TX.concrete([1, (len + 40) / 2.5]) }), s * 5.25, 0.06, -len / 2 + 10, scene, 0.02);
    blk(0.25, 0.16, len + 40, '#9EA3AB', s * 4.1, 0.08, -len / 2 + 10, scene, 0.02);
    let z = 6, k = s > 0 ? 0 : 3;
    while (z > -len) {
      const w = 6 + rnd(seed + k) * 2.5, h = 3.6 + rnd(seed + k * 3) * 1.6, d = 6;
      const hs = house({ w, h, d, wall: WALLS[(k + seed) % WALLS.length], roof: ROOFS[(k * 2 + seed) % ROOFS.length], night, floors: h > 4.6 ? 2 : 1, seed: k });
      hs.position.set(s * 12.5, 0, z - w / 2); hs.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(hs);
      const door = hs.localToWorld(hs.doorLocal.clone());
      houses.push({ side: s, x: s * 12.5, z: z - w / 2, w, group: hs, door });
      blk(1.2, 0.05, 3.2, '#BFC4CB', s * 8.4, 0.03, z - w / 2, scene, 0.02);         // front path
      if (rnd(seed + k * 9) > 0.35) { const tr = tree(0.8 + rnd(k) * 0.3, '#3FAF4A'); tr.position.set(s * (9 + rnd(k * 5) * 1.5), 0, z - 0.6); scene.add(tr); }
      z -= w + 2.2; k++;
    }
    for (let zz = 2; zz > -len; zz -= 14) { const l = streetLamp(night && lamps.length < 4); l.position.set(s * 4.6, 0, zz + (s > 0 ? -7 : 0)); l.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; scene.add(l); lamps.push(l); }
  });
  if (cars) [[2, -18, 0], [-2, -34, 1], [2.2, -50, 2]].forEach(([x, z, i]) => { const c = blockCar(CARS[(i + seed) % CARS.length]); c.position.set(x, 0, z); if (x < 0) c.rotation.y = Math.PI; scene.add(c); carList.push(c); });
  return { scene, sun, houses, lamps, cars: carList };
}

export function plaza(E, { time = 'day', landmark = 'fountain', hallText = 'TOWN HALL', shops = ['BAKERY', 'CAFE', 'BOOKS', 'TOYS'] } = {}) {
  const scene = new THREE.Scene(), night = time === 'night';
  const sun = setTime(scene, E, time, { box: 24, target: [0, 0, -12] });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat({ map: TX.lawn([80, 80]) })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
  const sq = new THREE.Mesh(new THREE.CircleGeometry(20, 64), mat({ map: TX.tiles('#D8CFC0', [10, 10]) })); sq.rotation.x = -Math.PI / 2; sq.position.set(0, 0.01, -12); sq.receiveShadow = true; scene.add(sq);
  const center = new THREE.Vector3(0, 0, -14);
  let lm = null;
  if (landmark === 'fountain') lm = fountain(); else if (landmark === 'clock') lm = clockTower(); else if (landmark === 'lighthouse') lm = lighthouse();
  if (lm) { lm.position.copy(center); scene.add(lm); }
  // town hall at the back
  const hall = new THREE.Group(); hall.position.set(0, 0, -34); scene.add(hall);
  blk(16, 8, 6, plastic('#F4EFE4', { map: TX.wall('#F4EFE4', [4, 2]) }), 0, 4, 0, hall, 0.05); blk(17, 0.6, 7, '#D9D2C2', 0, 8.3, 0, hall);
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 6.5, 16), plastic('#FFFFFF')); c.position.set(-6 + i * 2.4, 3.25, 3.6); c.castShadow = true; hall.add(c); }
  blk(17, 0.5, 2, '#D9D2C2', 0, 0.25, 4, hall); const hs = sign3d([hallText], { w: 6, h: 0.9, bg: '#2E4E8A' }); hs.position.set(0, 7.2, 4.0); hall.add(hs);
  const hd = blk(2.4, 3.6, 0.2, '#5A3A26', 0, 1.8, 3.05, hall);
  // shops on the sides
  shops.forEach((name, i) => {
    const s = i % 2 ? 1 : -1, z = -6 - Math.floor(i / 2) * 11, wall = WALLS[(i + 2) % WALLS.length];
    const b = new THREE.Group(); b.position.set(s * 19, 0, z); b.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(b);
    blk(9, 6, 6, plastic(wall, { map: TX.wall(wall, [2, 2]) }), 0, 3, 0, b, 0.05);
    blk(7, 2.2, 0.12, night ? glow('#FFD98A', 0.8) : plastic('#9CCBEA', { roughness: 0.1 }), 0, 1.6, 3.04, b);
    const awn = blk(8, 0.2, 1.6, ['#E2564A', '#3C7BD8', '#58B368', '#F2C230'][i % 4], 0, 3.2, 3.6, b); awn.rotation.x = 0.3;
    const sg = sign3d([name], { w: 4, h: 0.8, bg: '#FFFFFF', fg: '#2B3550' }); sg.position.set(0, 4.4, 3.06); b.add(sg);
  });
  [[-8, -4], [8, -4], [-8, -22], [8, -22]].forEach(([x, z], i) => { const t = tree(1.0, '#3FAF4A'); t.position.set(x, 0, z); scene.add(t); const be = bench(); be.position.set(x + (x < 0 ? 2.5 : -2.5), 0, z); be.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(be); });
  [[-6, 0], [6, 0], [-12, -14], [12, -14]].forEach(([x, z], i) => { const l = streetLamp(night && i < 4); l.position.set(x, 0, z); scene.add(l); });
  return { scene, sun, center, landmark: lm, hall, hallDoor: new THREE.Vector3(0, 0, -30) };
}

export function room(E, { kind = 'bedroom', time = 'day', wall = '#A9D6E5', floor = '#C8925A', w = 8, depth = 6, h = 3.6, board = ['IN THIS TOWN'] } = {}) {
  const scene = new THREE.Scene(), night = time === 'night'; scene.background = new THREE.Color(night ? '#0E1330' : '#BFE4F7');
  scene.environment = E.envMap; scene.environmentIntensity = night ? 0.12 : 0.3;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, depth + 3), mat({ map: TX.wood(floor, [w / 2, (depth + 3) / 2]) })); fl.rotation.x = -Math.PI / 2; fl.position.z = -depth / 2 + 1.5; fl.receiveShadow = true; scene.add(fl);
  const wm = plastic(wall, { map: TX.wall(wall, [3, 2]) });
  // back wall with a window (4 blocks around the hole)
  const ww = 2.4, wh = 1.6, wy = 1.1, bz = -depth;
  blk((w - ww) / 2, h, 0.2, wm, -(w + ww) / 4, h / 2, bz, scene, 0.02); blk((w - ww) / 2, h, 0.2, wm, (w + ww) / 4, h / 2, bz, scene, 0.02);
  blk(ww, wy, 0.2, wm, 0, wy / 2, bz, scene, 0.02); blk(ww, h - wy - wh, 0.2, wm, 0, h - (h - wy - wh) / 2, bz, scene, 0.02);
  [[0, wy], [0, wy + wh]].forEach(([x, y]) => blk(ww + 0.2, 0.12, 0.3, '#FFFFFF', x, y, bz + 0.05, scene)); [-ww / 2, ww / 2, 0].forEach((x) => blk(0.1, wh, 0.3, '#FFFFFF', x, wy + wh / 2, bz + 0.05, scene));
  const view = new THREE.Mesh(new THREE.PlaneGeometry(ww * 3, wh * 3), new THREE.MeshBasicMaterial({ color: night ? '#1A2550' : time === 'dusk' ? '#F5A76E' : '#8CCBF0', toneMapped: false })); view.position.set(0, wy + wh / 2, bz - 2); scene.add(view);
  if (night) { const moon = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), new THREE.MeshBasicMaterial({ color: '#FFF6D8', toneMapped: false })); moon.position.set(0.6, wy + wh * 0.7, bz - 1.9); scene.add(moon); }
  [-1, 1].forEach((s) => blk(0.2, h, depth + 3, wm, s * w / 2, h / 2, -depth / 2 + 1.5, scene, 0.02));
  blk(w, 0.15, depth + 3, '#FFFFFF', 0, h, -depth / 2 + 1.5, scene, 0.02);
  [-1, 1].forEach((s) => blk(0.1, 0.18, depth + 3, '#FFFFFF', s * (w / 2 - 0.12), 0.09, -depth / 2 + 1.5, scene, 0.02)); blk(w, 0.18, 0.1, '#FFFFFF', 0, 0.09, bz + 0.12, scene, 0.02);
  // light
  const sun = new THREE.DirectionalLight(night ? '#8FA6FF' : '#FFE9C8', night ? 0.6 : 2.2); sun.position.set(-1.5, 5, bz - 5); sun.target.position.set(0.5, 0, -1.5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 30 }); sun.shadow.bias = -0.0005; sun.shadow.camera.updateProjectionMatrix(); sun.shadow.radius = 5;
  scene.add(sun, sun.target); scene.add(new THREE.HemisphereLight(night ? '#5A6AA8' : '#FFF4E6', night ? '#1A1420' : '#8A6A50', night ? 0.5 : 1.1));
  const bulb = new THREE.PointLight(night ? '#FFC37A' : '#FFE2B8', night ? 9 : 4, 10, 1.4); bulb.position.set(0, h - 0.6, -depth / 2 + 0.5); scene.add(bulb);
  blk(0.6, 0.12, 0.6, glow('#FFF2D0', night ? 2 : 0.6), 0, h - 0.1, -depth / 2 + 0.5, scene);
  const out = { scene, sun: { key: sun }, bulb, w, depth, h, kind };
  // furniture per kind
  if (kind === 'bedroom') {
    const bed = new THREE.Group(); bed.position.set(-w / 2 + 1.3, 0, -depth + 1.4); scene.add(bed);
    blk(2.0, 0.5, 2.6, '#8A5A3A', 0, 0.25, 0, bed); blk(1.9, 0.25, 2.5, '#FFFFFF', 0, 0.6, 0, bed); blk(1.95, 0.18, 1.7, '#3C7BD8', 0, 0.75, 0.4, bed); blk(1.2, 0.2, 0.5, '#FFFFFF', 0, 0.82, -0.9, bed); blk(2.0, 1.2, 0.15, '#8A5A3A', 0, 0.6, -1.3, bed);
    const desk = new THREE.Group(); desk.position.set(w / 2 - 1.2, 0, -depth + 0.8); scene.add(desk);
    blk(1.8, 0.1, 0.9, '#E8E2D4', 0, 0.85, 0, desk); [-0.8, 0.8].forEach((x) => blk(0.1, 0.85, 0.8, '#E8E2D4', x, 0.42, 0, desk)); blk(0.3, 0.45, 0.3, glow('#FFE7A0', night ? 1.5 : 0.2), 0.5, 1.12, 0, desk);
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.3), plastic('#FFFFFF', { map: textTex(['★', 'GO', 'FAR'], { w: 256, h: 330, bg: '#2B3550', fg: '#F2C230', font: '900 70px Inter' }) })); poster.position.set(w / 2 - 1.2, 2.1, -depth + 0.12); scene.add(poster);
    out.bed = bed; out.desk = desk;
  }
  if (kind === 'kitchen') {
    const tb = new THREE.Group(); tb.position.set(0, 0, -depth / 2 - 0.2); scene.add(tb);
    blk(2.2, 0.12, 1.2, '#E8E2D4', 0, 0.8, 0, tb); [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]].forEach(([x, z]) => blk(0.1, 0.8, 0.1, '#E8E2D4', x, 0.4, z, tb));
    [-1.6, 1.6].forEach((x) => { const ch = new THREE.Group(); ch.position.set(x, 0, 0); tb.add(ch); blk(0.6, 0.1, 0.6, '#C8925A', 0, 0.5, 0, ch); blk(0.1, 0.9, 0.6, '#C8925A', x < 0 ? -0.28 : 0.28, 0.9, 0, ch); [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].forEach(([a, b]) => blk(0.06, 0.5, 0.06, '#8A5A3A', a, 0.25, b, ch)); });
    const ct = new THREE.Group(); ct.position.set(-w / 2 + 0.5, 0, -depth / 2); ct.rotation.y = Math.PI / 2; scene.add(ct);
    blk(4, 0.9, 0.8, '#FFFFFF', 0, 0.45, 0, ct); blk(4.1, 0.08, 0.85, '#5C6B7A', 0, 0.93, 0, ct); blk(0.9, 2.0, 0.8, '#E8E8EC', 2.6, 1.0, 0, ct);
    out.table = tb;
  }
  if (kind === 'living') {
    { const ct = new THREE.Group(); ct.position.set(w / 2 - 2.6, 0, -depth / 2 - 1.6); scene.add(ct); blk(1.2, 0.08, 0.7, '#C8925A', 0, 0.45, 0, ct); [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]].forEach(([a, b]) => blk(0.06, 0.45, 0.06, '#8A5A3A', a, 0.22, b, ct)); }
    { const sofa = new THREE.Group(); sofa.position.set(w / 2 - 1.2, 0, -depth / 2); sofa.rotation.y = -Math.PI / 2; scene.add(sofa); blk(2.6, 0.5, 1, '#8E6CCF', 0, 0.35, 0, sofa); blk(2.6, 0.8, 0.3, '#8E6CCF', 0, 0.8, -0.4, sofa); [-1, 1].forEach((sd) => blk(0.3, 0.7, 1, '#7A5AB8', sd * 1.3, 0.45, 0, sofa)); out.sofa = sofa; }
  }
  if (kind === 'classroom') {
    const bd = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.6, 0.08), [plastic('#8A5A3A'), plastic('#8A5A3A'), plastic('#8A5A3A'), plastic('#8A5A3A'), plastic('#FFFFFF', { map: textTex(board, { w: 840, h: 320, bg: '#2F5D46', fg: '#F4F1EA', font: '700 72px Inter' }) }), plastic('#8A5A3A')]);
    bd.position.set(0, 2.0, -depth + 0.15); scene.add(bd); view.visible = false; out.board = bd;
    blk(ww, wh, 0.2, wm, 0, wy + wh / 2, bz, scene, 0.02);
    const td = new THREE.Group(); td.position.set(-2.2, 0, -depth + 1.4); scene.add(td); blk(1.8, 0.85, 0.8, '#C8925A', 0, 0.42, 0, td);
    out.desks = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const d = new THREE.Group(); d.position.set(-2.2 + c * 2.2, 0, -depth + 3.2 + r * 1.8); scene.add(d); blk(1.1, 0.08, 0.7, '#E8C88A', 0, 0.72, 0, d); [[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]].forEach(([a, b]) => blk(0.06, 0.72, 0.06, '#5C6B7A', a, 0.36, b, d)); out.desks.push(d); }
  }
  return out;
}
