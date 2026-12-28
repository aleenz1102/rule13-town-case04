// RULE 13 TOWN · THE RULE FILES · CASE 02 — "In This Town, New Year's Day Takes Your Trash"
// Original shot list (original story: Tess, 12; Wren, 10 months; Mum's wheelchair; a boiler fire at ten to midnight).
// A shot: { id, at, note, draw(lt, d, t, blit) }. Every shot moves the camera. Times come from the voice:
// cut(i) = just before line i, Wd('word', i) = when it is said. Palette: night navy + ember orange + sodium amber.
import * as THREE from 'three';
import { clamp, lerp, seg, eo, eio, eob, ctx, W, H } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as TW from './core/town.js';
import { Blocky, POSE, SKIN } from './core/blocky.js';
import { mat } from './core/world.js';
import * as P from './props13.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const C3 = (h) => new THREE.Color(h);
const D2R = Math.PI / 180;
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.2) < 0.12 ? 1 : 0);
const pop = (t, at, d = 0.24) => eob(clamp(seg(t, at - 0.03, at + d)));
const p01 = (t, at, d) => clamp((t - at) / d);
const mix2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const bio = (t) => blink(t, 0.33);
const flick = (t, s = 1) => 0.72 + 0.28 * Math.abs(Math.sin(t * 17 * s) * Math.sin(t * 7.3 * s + 1));

// ── the cast (one look each) ─────────────────────────────────────────────
const LOOK = {
  tess: { kid: true, skin: SKIN.fair, hair: 'ponytail', hairCol: '#2B1B12', top: 'jacket', shirt: '#E0A62A', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#C8302E', extra: ['freckles'] },
  mum: { skin: SKIN.tan, hair: 'bun', hairCol: '#1B1410', top: 'jacket', shirt: '#2F6B4F', shirt2: '#E9DFC8', sleeves: 'long', pants: '#3A3F4A', shoes: '#E8E2D4', extra: ['blush'] },
  wren: { kid: true, skin: SKIN.fair, hair: 'fringe', hairCol: '#7A5630', top: 'tee', shirt: '#F3E6CC', shirt2: '#E7D6B4', sleeves: 'long', pants: '#EAD9BC', shoes: '#F3E6CC', extra: ['blush'] },
  dad: { skin: SKIN.tan, hair: 'short', hairCol: '#2A1D16', hat: 'cap', hatCol: '#D8A21E', top: 'jacket', shirt: '#E8B21C', shirt2: '#2B3550', sleeves: 'long', pants: '#2B3550', shoes: '#1E1E24', extra: ['mustache'] },
  ray: { skin: SKIN.light, hair: 'short', hairCol: '#7A6A5A', top: 'sweater', shirt: '#5E6E46', shirt2: '#46543A', sleeves: 'long', pants: '#4A4030', shoes: '#2A1D16', extra: ['glasses', 'beard'] },
  henderson: { skin: SKIN.fair, hair: 'bun', hairCol: '#C9C4BC', top: 'jacket', shirt: '#5A4A8A', shirt2: '#E8E2D4', sleeves: 'long', pants: '#3A3F4A', shoes: '#1E1E24', extra: ['glasses'] },
  mayor: { skin: SKIN.light, hair: 'short', hairCol: '#C9C9C9', top: 'suit', shirt: '#2B3550', shirt2: '#D8343F', sleeves: 'long', pants: '#2B3550', shoes: '#1E1E24', extra: ['mustache'] },
  bolton: { skin: SKIN.light, hair: 'short', hairCol: '#D9D9D9', top: 'sweater', shirt: '#8A6A5A', shirt2: '#F0E6D2', sleeves: 'long', pants: '#3A3F4A', shoes: '#2A1D16', extra: ['glasses'] },
  wife: { skin: SKIN.fair, hair: 'bun', hairCol: '#B9B4AC', top: 'dress', shirt: '#B84A5A', shirt2: '#F3EAD8', sleeves: 'long', pants: '#B84A5A', shoes: '#E8E2D4' },
  pete: { skin: SKIN.brown, hair: 'short', hairCol: '#141414', top: 'uniform', shirt: '#1F7A5C', shirt2: '#F2D13A', sleeves: 'long', pants: '#22302E', shoes: '#1A1A1E' },
  jo: { skin: SKIN.fair, hair: 'ponytail', hairCol: '#5A3A22', top: 'uniform', shirt: '#1F7A5C', shirt2: '#F2D13A', sleeves: 'long', pants: '#22302E', shoes: '#1A1A1E' },
  fire: { skin: SKIN.light, hair: 'short', hairCol: '#3A2A20', hat: 'cap', hatCol: '#D8A21E', top: 'uniform', shirt: '#2A3340', shirt2: '#E8B21C', sleeves: 'long', pants: '#22262E', shoes: '#141418', extra: ['mustache'] },
  ned: { skin: SKIN.brown, hair: 'short', hairCol: '#141414', top: 'hoodie', shirt: '#3C7BD8', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#E8E2D4' },
  lady: { skin: SKIN.tan, hair: 'long', hairCol: '#3A2A20', hat: 'beanie', hatCol: '#C2504A', top: 'jacket', shirt: '#C2504A', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#2A1D16' },
  jog: { kid: true, skin: SKIN.brown, hair: 'spiky', hairCol: '#141414', top: 'stripes', shirt: '#3FB5B0', shirt2: '#F3EAD8', sleeves: 'short', pants: '#2B3550', shoes: '#E8E2D4' },
};

// ── 2D helpers (drawn on the 2D canvas after blit, under the captions) ──
function smoke2D(t, { low = 0.5, dens = 0.6, tint = '176,184,196', drift = 0.05, seed = 0 } = {}) {
  if (dens <= 0.01) return;
  ctx.save();
  const n = Math.round(9 + dens * 14);
  for (let i = 0; i < n; i++) {
    const r1 = P.rnd(i * 3.7 + seed * 11), r2 = P.rnd(i * 5.3 + 2 + seed);
    const cx = (r1 * 1.5 - 0.25 + Math.sin(t * 0.21 + i * 1.7) * drift + Math.sin(t * 0.07 + i) * drift * 0.6) * W;
    const cy = lerp(H * (low + 0.12), H * 1.08, r2) + Math.sin(t * 0.33 + i * 2.2) * 34;
    const r = W * (0.24 + 0.3 * P.rnd(i * 7.7 + 1));
    const a = dens * 0.34 * (0.6 + 0.4 * Math.sin(t * 0.5 + i * 1.3));
    const g = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    g.addColorStop(0, `rgba(${tint},${a})`); g.addColorStop(1, `rgba(${tint},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  }
  const g2 = ctx.createLinearGradient(0, H * low, 0, H * 1.03);
  g2.addColorStop(0, `rgba(${tint},0)`); g2.addColorStop(0.5, `rgba(${tint},${0.34 * dens})`); g2.addColorStop(1, `rgba(${tint},${0.66 * dens})`);
  ctx.fillStyle = g2; ctx.fillRect(0, H * low, W, H * (1.06 - low));
  ctx.restore();
}
function embers2D(t, { n = 36, x = 0.5, y = 0.8, spread = 0.28, rise = 0.5, col = '255,150,60', a = 1, seed = 1 } = {}) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ph = ((t * (0.22 + 0.25 * P.rnd(i * 2.3 + seed)) + P.rnd(i * 4.1 + seed)) % 1);
    const px = (x + (P.rnd(i * 7.3 + seed) - 0.5) * spread + Math.sin(t * 1.6 + i * 2) * 0.02 + (P.rnd(i) - 0.5) * 0.16 * ph) * W;
    const py = (y - ph * rise * (0.55 + 0.5 * P.rnd(i * 9.1 + seed))) * H;
    const r = (2.5 + 5.5 * P.rnd(i * 3.3 + 1)) * (1 - ph * 0.55) * (W / 1080);
    const al = a * (1 - ph) * (0.55 + 0.45 * Math.sin(t * 9 + i));
    const g = ctx.createRadialGradient(px, py, 0, px, py, r * 3.2);
    g.addColorStop(0, `rgba(${col},${Math.max(0, al)})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r * 3.2, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function glowRing2D(t, at, { x = 0.5, y = 0.62, dur = 0.7, col = '255,140,50' } = {}) {
  const k = p01(t, at, dur); if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 2; j++) {
    const kk = clamp(k - j * 0.18); if (kk <= 0) continue;
    ctx.strokeStyle = `rgba(${col},${(1 - kk) * 0.7})`; ctx.lineWidth = 10 * (1 - kk) + 2;
    ctx.beginPath(); ctx.ellipse(x * W, y * H, (0.12 + kk * 0.34) * W, (0.05 + kk * 0.14) * W, 0, 0, 7); ctx.stroke();
  }
  ctx.restore();
}
function vignette2D(a = 0.35, col = '0,0,0') {
  const g = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.28, W / 2, H * 0.46, W * 0.82);
  g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(36);
  const LOOKS = {
    night: { bloom: 0.34, bloomThreshold: 0.8, exposure: 1.02, aperture: 0.0009, maxblur: 0.007, vignette: 0.3, grain: 0.012 },
    home: { bloom: 0.24, bloomThreshold: 0.84, exposure: 1.05, aperture: 0.0010, maxblur: 0.008, vignette: 0.26, grain: 0.010 },
    fire: { bloom: 0.42, bloomThreshold: 0.74, exposure: 1.06, aperture: 0.0010, maxblur: 0.008, vignette: 0.34, grain: 0.016, sat: 1.05 },
    day: { bloom: 0.2, bloomThreshold: 0.86, exposure: 1.03, aperture: 0.0010, maxblur: 0.008, vignette: 0.2, grain: 0.008 },
    over: { bloom: 0.26, bloomThreshold: 0.82, exposure: 1.02, aperture: 0.0010, maxblur: 0.008, vignette: 0.26, grain: 0.010 },
  };
  const shoot = (scene, from, to, at, at2, k, look, t = 0, sh = 0) => {
    const fov = look.fov || 36;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const tgt = at2 ? mix(at, at2, k) : at;
    const pos = mix(from, to, k);
    // Framing guard: never let the lens crowd a figure closer than minD — wide enough to keep heads and feet in frame.
    const dir = pos.clone().sub(tgt); const dist = dir.length(); const minD = look.minD ?? 3.85;
    if (dist < minD) pos.copy(tgt).addScaledVector(dir.normalize(), minD);
    cam.position.copy(pos);
    if (sh) { cam.position.x += sh; cam.position.y += sh * 0.55; }
    cam.lookAt(tgt);
    E.render(scene, cam, { ...look, t, focus: look.focus ?? cam.position.distanceTo(tgt) });
  };
  const person = (k, o) => new Blocky({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, k === 'wren' ? { height: 0.84, ...(o || {}) } : (o || {}));
  // put a Blocky in a scene: pg(scene, 'tess', x, z, deg).set({...})
  const pg = (scene, k, x = 0, z = 0, deg = 0) => { const p = person(k); scene.add(p.group); p.at(x, 0, z).turn(deg); return p; };
  const box = (w, h, d, col, x, y, z, parent, r = 0.03) => TW.blk(w, h, d, col, x, y, z, parent, r);
  const plane = (w, h, col, x, y, z, parent, rot = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); m.position.set(x, y, z); m.rotation.y = rot; parent.add(m); return m; };

  // ══════════════════════════════════════════════════════════════════════
  //  SETS
  // ══════════════════════════════════════════════════════════════════════

  // ── ST: the town street at night (opening rule beats) ─────────────────
  const ST = TW.street(E, { time: 'night', len: 58, seed: 7, cars: false });
  ST.scene.fog = new THREE.Fog('#070B18', 26, 64);
  const stAmb = new THREE.HemisphereLight('#40508C', '#1A1418', 0.5); ST.scene.add(stAmb);
  const stNed = pg(ST.scene, 'ned', -5.6, -7.2, 14);
  const stBox = new THREE.Group(); box(0.62, 0.5, 0.55, '#B8894A', 0, 0.25, 0, stBox, 0.03); box(0.64, 0.05, 0.2, '#E9DFC8', 0, 0.52, 0, stBox, 0.01); stBox.position.set(0, 0.9, 0.42); stBox.visible = false; ST.scene.add(stBox);
  const stLady = pg(ST.scene, 'lady', -5.5, -8.4, 10);
  const cart = new THREE.Group(); box(0.56, 0.46, 0.5, '#B8C2CC', 0, 0.42, 0, cart, 0.04); [-0.24, 0.24].forEach((x) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 12), mat({ color: '#16181D' })); w.rotation.z = Math.PI / 2; w.position.set(x, 0.09, -0.16); cart.add(w); }); [-0.2, 0.2].forEach((x) => box(0.03, 0.62, 0.03, '#8A93A0', x, 0.62, -0.24, cart, 0.01)); box(0.46, 0.04, 0.04, '#8A93A0', 0, 0.93, -0.24, cart, 0.01); cart.position.set(0, 0, 0.55); cart.visible = false; ST.scene.add(cart);
  const stJog = pg(ST.scene, 'jog', -6.1, -12.0, 6);
  const stRay = pg(ST.scene, 'ray', -5.5, -7.0, 18);
  const stBags = [0, 1].map((i) => { const b = P.makeBinBag(); b.position.set(-1.6 + i * 0.5, 0, 0.4); b.visible = false; ST.scene.add(b); return b; });
  const stBin = P.makeWheelieBin(); stBin.position.set(-7.2, 0, -7.6); stBin.rotation.y = 0.5; stBin.visible = false; ST.scene.add(stBin);
  const stH = pg(ST.scene, 'henderson', -5.6, -7.4, 14);
  const stPiano = P.makePiano(); stPiano.position.set(-6.6, 0, -9.2); stPiano.rotation.y = 0.25; stPiano.visible = false; ST.scene.add(stPiano);
  const stWait = pg(ST.scene, 'lady', -6.4, -14, 8); stWait.group.visible = false;
  const stTaxi = P.makeTaxi(); stTaxi.position.set(-2.4, 0, -9.5); stTaxi.rotation.y = 0.12; stTaxi.visible = false; ST.scene.add(stTaxi);
  const stDad = pg(ST.scene, 'dad', -3.5, -8.2, 20); stDad.group.visible = false;
  const stPay = P.textPanel('paySign', ['DOUBLE', 'PAY'], { w: 0.7, h: 0.42, bg: '#E8B21C', fg: '#1A1410', font: '900 104px Inter', border: '#1A1410' }); stPay.visible = false; ST.scene.add(stPay);
  const torch = new THREE.PointLight('#FFB060', 18, 9, 1.8); torch.position.set(-5.4, 2.2, -6.4); ST.scene.add(torch);

  // ── FAC: Tess's house from the street (door, one step, ramp, porch lamp) ──
  function mkFacade(E2, { key, wall = '#22386A', door = '#2E5A52', plate = '2', day = false, lx = 0 } = {}) {
    const sc = new THREE.Scene(); sc.background = new THREE.Color(day ? '#8FA4BC' : '#070B18'); sc.environment = E.envMap; sc.environmentIntensity = day ? 0.4 : 0.16;
    sc.fog = new THREE.Fog(day ? '#8FA4BC' : '#0A1226', day ? 30 : 18, day ? 70 : 46);
    // ground: road, kerb, path, lawn
    const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 12), mat({ color: day ? '#3E4654' : '#1A2234', roughness: 0.9 })); road.rotation.x = -Math.PI / 2; road.position.set(0, -0.02, 12.5); sc.add(road);
    const kerb = box(60, 0.24, 0.3, day ? '#9AA0A8' : '#3A4254', 0, 0.06, 6.6, sc, 0.03);
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(60, 9), mat({ color: day ? '#4E7A56' : '#16243C', roughness: 1 })); lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0, 2.4); sc.add(lawn);
    box(1.9, 0.06, 5.2, day ? '#B9BEC6' : '#4A5568', 0, 0.03, 3.9, sc, 0.02);
    // house facade with the one doorway
    const wallM = mat({ map: P.wallpaperTex(wall, key, [7, 3.2]), roughness: 0.8 });
    P.wallWithHole(sc, { w: 12, h: 5.0, hole: { x: 0, w: 1.42, h: 2.44 }, matM: wallM, z: 0, thick: 0.3 });
    box(12.4, 0.3, 0.5, shadeC(wall, 0.7), 0, 5.05, 0.05, sc, 0.05);
    box(12.2, 0.14, 0.2, '#E6DCC6', 0, 3.32, 0.19, sc, 0.03);
    // lit windows either side
    [-2.85, 2.85].forEach((wx) => {
      box(1.7, 1.5, 0.1, '#E6DCC6', wx, 2.1, 0.2, sc, 0.04);
      const gm = day ? new THREE.MeshStandardMaterial({ color: '#5C7A98', roughness: 0.2, metalness: 0.2 }) : P.glow('#FFD489', 0.85);
      box(1.44, 1.24, 0.08, gm, wx, 2.1, 0.26, sc, 0.03);
      box(0.06, 1.24, 0.1, '#E6DCC6', wx, 2.1, 0.28, sc, 0.02); box(1.44, 0.06, 0.1, '#E6DCC6', wx, 2.1, 0.28, sc, 0.02);
      if (!day) { const wl = new THREE.PointLight('#FFC27A', 3.2, 5, 2); wl.position.set(wx, 2.1, 0.9); sc.add(wl); }
    });
    // upper windows
    [-2.4, 0, 2.4].forEach((wx) => { box(1.2, 1.05, 0.08, '#E6DCC6', wx, 4.15, 0.2, sc, 0.04); box(0.98, 0.84, 0.07, day ? '#5C7A98' : P.glow('#FFCE7A', 0.45), wx, 4.15, 0.26, sc, 0.03); });
    // door + frame
    const dr = P.makeFrontDoor({ w: 1.26, h: 2.32, color: door, plate, handle: true, pane: true, openTo: -1 });
    dr.position.set(0, 0.2, 0.19); sc.add(dr);
    // the step (one step) + landing
    box(2.3, 0.2, 1.3, day ? '#C6CBD2' : '#6C778C', 0, 0.1, 0.86, sc, 0.04);
    box(2.1, 0.02, 1.1, day ? '#D8DCE2' : '#7E8AA2', 0, 0.21, 0.86, sc, 0.01);
    // brass house number on the wall
    const pn = P.textPanel('facPlaque' + key + plate, [plate], { w: 0.34, h: 0.2, bg: '#D8A93C', fg: '#241708', font: '900 150px Inter', border: '#6E5118', emissive: day ? 0 : 0.25 }); pn.position.set(1.05, 1.9, 0.2); sc.add(pn);
    // porch lamp
    box(0.26, 0.34, 0.2, P.glow(day ? '#F3EAD8' : '#FFE2A0', day ? 0.2 : 2.0), 1.15, 2.75, 0.26, sc, 0.05);
    const pl = new THREE.PointLight(day ? '#FFE8D0' : '#FFB85C', day ? 8 : 38, 15, 1.7); pl.position.set(0.95, 2.6, 1.25); sc.add(pl);
    // hedge + low wall
    [-3.9, 3.9].forEach((hx) => { box(2.4, 0.7, 0.9, day ? '#3E6E48' : '#14283A', hx, 0.4, 1.9, sc, 0.3); });
    // night fill
    sc.add(new THREE.HemisphereLight(day ? '#BFD6F2' : '#3A4C8A', day ? '#5A5060' : '#1A1622', day ? 1.05 : 0.55));
    const moon = new THREE.DirectionalLight(day ? '#FFF4E0' : '#8FA8E0', day ? 1.6 : 0.75); moon.position.set(-4, 8, 7); moon.target.position.set(0, 1, 1); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 }); sc.add(moon, moon.target);
    if (lx) { const fl = new THREE.PointLight('#FF7A2A', lx, 12, 1.8); fl.position.set(0, 2.2, 1.0); sc.add(fl); }
    // distant houses across the street for depth when the camera looks sideways
    return { sc, dr, pl, moon, wallM };
  }
  function shadeC(hex, k) { return P.shade(hex, k); }

  const FA = mkFacade(E, { key: 'fa', wall: '#22386A', door: '#2E5A52', plate: '2' });
  const faRamp = P.makeRamp({ len: 1.3, w: 0.94, slope: 0.2 }); faRamp.position.set(0, 0.21, 1.5); faRamp.visible = false; FA.sc.add(faRamp);
  const faMum = pg(FA.sc, 'mum', 2.2, 1.2, 0); faMum.group.position.y = -0.085;
  const faChair = P.makeWheelchair(); faChair.position.set(2.2, 0, 1.2); FA.sc.add(faChair);
  const faWren = pg(FA.sc, 'wren', 1.5, 2.6, 0);
  const faTess = pg(FA.sc, 'tess', 2.5, 3.0, -8);
  const faDad = pg(FA.sc, 'dad', -1.6, 2.2, 12);
  const faBolts = [0, 1].map((i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), P.plateMat()); b.position.set((i ? 0.4 : -0.4), 0.25, 1.49); b.visible = false; FA.sc.add(b); return b; });
  // paper lanterns / string of New Year bulbs across the porch
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), P.glow(['#FFB547', '#FF6A3D', '#FFE2A0'][i % 3], 2.2)); b.position.set(-2.6 + i * 0.65, 3.05 - Math.sin(i / 8 * Math.PI) * 0.32, 1.55); FA.sc.add(b); }

  // ── FB: Bolton's porch (same builder, different house), night + day ──
  const FBN = mkFacade(E, { key: 'fbn', wall: '#4A3A5A', door: '#3A5A8A', plate: '14' });
  const fbnSlip = P.makeSlippers(); fbnSlip.position.set(0.52, 0.21, 0.72); fbnSlip.rotation.y = -0.3; FBN.sc.add(fbnSlip);
  const fbnBolton = pg(FBN.sc, 'bolton', 1.35, 1.9, -18);
  const FBD = mkFacade(E, { key: 'fbd', wall: '#6A5A78', door: '#3A5A8A', plate: '14', day: true });
  const fbdSlip = P.makeSlippers(); fbdSlip.position.set(0.52, 0.21, 0.72); fbdSlip.rotation.y = -0.3; FBD.sc.add(fbdSlip); fbdSlip.visible = false;
  const fbdBolton = pg(FBD.sc, 'bolton', 0.0, 1.35, 0);
  const fbdWife = pg(FBD.sc, 'wife', 0.0, 1.0, 0); fbdWife.set({ legs: 'sit' }); fbdWife.group.visible = false;

  // ── TH: town hall steps at night ───────────────────────────────────────
  const TH = new THREE.Scene(); TH.background = new THREE.Color('#070B18'); TH.environment = E.envMap; TH.environmentIntensity = 0.18; TH.fog = new THREE.Fog('#0A1226', 22, 56);
  { const gr = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), mat({ color: '#26304A', roughness: 0.92 })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0, 8); gr.receiveShadow = true; TH.add(gr);
    box(13, 5.4, 0.8, mat({ color: '#6A5846', roughness: 0.85 }), 0, 2.7, -0.5, TH, 0.04);
    [0, 1].forEach((i) => box(13.6 + i * 0.3, 0.9, 1.0 + i * 0.3, '#7A6856', 0, 5.2 + i * 0.42, -0.4 + i * 0.1, TH, 0.05));
    [-4.2, -1.9, 1.9, 4.2].forEach((cx) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 4.3, 16), mat({ color: '#CFC6B4', roughness: 0.7 })); c.position.set(cx, 2.55, 1.5); c.castShadow = true; TH.add(c); box(0.9, 0.22, 0.9, '#CFC6B4', cx, 4.7, 1.5, TH, 0.04); box(0.9, 0.24, 0.9, '#CFC6B4', cx, 0.46, 1.5, TH, 0.04); });
    box(13.4, 0.5, 2.6, '#8A7760', 0, 4.85, 1.3, TH, 0.06);
    box(5.2, 2.9, 0.18, '#3A2A1E', 0, 1.85, 0.02, TH, 0.04); box(5.5, 0.3, 0.3, '#D8A93C', 0, 3.42, 0.1, TH, 0.05);
    box(0.1, 2.7, 0.22, '#D8A93C', 0, 1.8, 0.12, TH, 0.03);
    const sg = P.textPanel('thSign', ['TOWN HALL'], { w: 5.2, h: 0.72, bg: '#1D2A4A', fg: '#E8C76A', font: '900 150px Inter', border: '#D8A93C', emissive: 0.35 }); sg.position.set(0, 4.1, 0.28); TH.add(sg);
    [[-2.2, 5.6], [2.2, 5.6]].forEach(([x, z]) => { const fl = new THREE.PointLight('#FFB85C', 22, 14, 1.7); fl.position.set(x, 3.2, z); TH.add(fl); });
    [[-4.4, 2.6], [4.4, 2.6], [0, 2.6]].forEach(([x, z]) => box(2.6, 0.2, 1.5, '#8E8574', x, 0.1, z, TH, 0.05));
    box(9.6, 0.2, 2.2, '#9A907E', 0, 0.3, 2.2, TH, 0.05); box(6.4, 0.2, 1.4, '#A69C8A', 0, 0.1, 3.5, TH, 0.05);
    TH.add(new THREE.HemisphereLight('#44569A', '#1A1822', 0.7));
    const mn = new THREE.DirectionalLight('#9FB4E8', 0.8); mn.position.set(-5, 9, 8); mn.target.position.set(0, 1.5, 1); mn.castShadow = true; mn.shadow.mapSize.set(1024, 1024); Object.assign(mn.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 32 }); TH.add(mn, mn.target);
    [-6.5, 6.5].forEach((x) => { const l = TW.streetLamp(true); l.position.set(x, 0, 4.4); l.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; TH.add(l); });
    // New Year banner
    const bn = P.textPanel('thBanner', ['HAPPY NEW YEAR'], { w: 4.6, h: 0.5, bg: '#B22A20', fg: '#F6EEDB', font: '900 104px Inter' }); bn.position.set(0, 4.48, 0.3); bn.visible = false; TH.add(bn);
  }
  const thMayor = pg(TH, 'mayor', 0, 3.2, 2);
  const thPages = P.makeSpeechPages(8); thPages.position.set(0, 1.05, 3.62); thPages.scale.setScalar(1.1); TH.add(thPages);

  // ── RAY's kitchen ──────────────────────────────────────────────────────
  const RK = P.makeHall(E, { wall: '#4E6A58', key: 'rk', wallKind: 'tile', floor: '#6A5238', ceil: '#16201E', trim: '#E6DCC6', w: 6.6, depth: 5.4, h: 3.0, holes: [{ x: 1.9, w: 1.2, h: 2.3 }], lampCol: '#FFD08A', lampI: 22, hemiSky: '#6E86B8', hemiGround: '#2A2018', hemiI: 0.62, dirCol: '#FFE2BC', dirI: 1.1, dirPos: [-2, 3.6, 2], dirTgt: [0.6, 1.0, -4], runner: null, shadowBox: 6, amb: 0.18, lampX: -0.8, lampZ: -2.2 });
  RK.scene.fog = new THREE.Fog('#0A0E1C', 20, 44);
  const rkB = RK.BACK;
  { const sc = RK.scene;
    const rd = P.makeFrontDoor({ w: 1.12, h: 2.26, color: '#6A4A30', plate: null, handle: true, pane: true, openTo: 1 }); rd.position.set(1.9, 0, rkB + 0.03); sc.add(rd); RK.door = rd;
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map: P.paperTex('yard', { w: 64, h: 64, draw: (g, W2, H2) => { const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#0B1430'); gr.addColorStop(0.6, '#1B2A52'); gr.addColorStop(1, '#2A3048'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2); } }), toneMapped: false })); yard.position.set(1.9, 2.2, rkB - 4.2); sc.add(yard);
    box(3.4, 0.06, 4.0, '#3A4258', 1.9, -0.02, rkB - 2.0, sc, 0.02); box(1.8, 0.16, 0.8, '#6C778C', 1.9, 0.08, rkB - 0.42, sc, 0.03);
    const yl = new THREE.PointLight('#8FB0F0', 10, 9, 1.8); yl.position.set(1.9, 2.3, rkB - 1.6); sc.add(yl);
    // counter along the left wall
    box(0.72, 0.9, 3.0, '#E9E2D2', -2.7, 0.45, rkB + 1.9, sc, 0.04); box(0.8, 0.08, 3.1, '#5C6B7A', -2.7, 0.94, rkB + 1.9, sc, 0.03);
    box(0.6, 0.5, 0.9, '#B8C2CC', -2.74, 1.24, rkB + 2.8, sc, 0.05);
    box(1.2, 1.9, 0.72, '#DDE3E8', -2.5, 0.95, rkB + 0.5, sc, 0.06);
    // table right foreground
    box(1.3, 0.08, 0.8, '#C8925A', 1.1, 0.76, -2.6, sc, 0.04); [[0.55, -2.3], [1.65, -2.3], [0.55, -2.9], [1.65, -2.9]].forEach(([x, z]) => box(0.08, 0.76, 0.08, '#8A5A3A', x, 0.38, z, sc, 0.02));
    // wall calendar
    box(0.62, 0.8, 0.04, '#F3EAD8', -1.2, 1.95, rkB + 0.03, sc, 0.02);
    const cal = P.textPanel('rkCal', ['JAN', '1'], { w: 0.52, h: 0.66, bg: '#F3EAD8', fg: ['#B22A20', '#221712'], font: '900 150px Inter', border: '#B22A20' }); cal.position.set(-1.2, 1.95, rkB + 0.06); sc.add(cal); RK.cal = cal;
  }
  const rkRay = pg(RK.scene, 'ray', -1.4, -3.6, 20);
  const rkBin = P.makeWheelieBin(); rkBin.position.set(0.2, 0, -3.9); rkBin.rotation.y = 0.2; rkBin.visible = false; RK.scene.add(rkBin);
  const rkBags = [0, 1, 2].map((i) => { const b = P.makeBinBag(); b.position.set(0.9 + i * 0.5, 0, -3.9 + (i % 2) * 0.25); RK.scene.add(b); return b; });

  // ── BATH: Uncle Ray's bathroom (the bin lives here) ───────────────────
  const BA = P.makeHall(E, { wall: '#5A8792', key: 'ba', wallKind: 'tile', floor: '#B9C7CC', ceil: '#D8E0E2', trim: '#F3EAD8', w: 4.8, depth: 4.4, h: 2.6, holes: [], lampCol: '#E6F4F8', lampI: 16, hemiSky: '#A8C6D6', hemiGround: '#3E4850', hemiI: 0.8, dirCol: '#F4F8FF', dirI: 1.15, dirPos: [1.4, 3, 2.2], dirTgt: [0, 0.9, -2], runner: null, shadowBox: 4.4, amb: 0.22, lampX: 0, lampZ: -1.2 });
  BA.scene.fog = new THREE.Fog('#0A0E1C', 18, 40);
  { const sc = BA.scene, b = BA.BACK;
    // bathtub
    box(1.9, 0.62, 0.86, '#F3F4F2', -1.25, 0.31, b + 0.62, sc, 0.1);
    box(1.66, 0.06, 0.64, '#BFE0EA', -1.25, 0.6, b + 0.62, sc, 0.04);
    const fx = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 10), P.alumMat()); fx.position.set(-0.42, 0.74, b + 0.62); sc.add(fx); box(0.22, 0.05, 0.06, P.alumMat(), -0.5, 0.9, b + 0.62, sc, 0.02);
    // sink + mirror
    box(0.9, 0.16, 0.5, '#F3F4F2', 1.7, 0.9, b + 0.45, sc, 0.06); box(0.16, 0.82, 0.16, '#E6ECEE', 1.7, 0.41, b + 0.4, sc, 0.03);
    box(0.8, 0.9, 0.05, '#CFE8F2', 1.7, 1.75, b + 0.04, sc, 0.04); box(0.9, 1.0, 0.04, '#D8A93C', 1.7, 1.75, b + 0.02, sc, 0.03);
    // towel rail
    box(0.8, 0.06, 0.06, P.plateMat(), -1.4, 1.55, b + 0.1, sc, 0.02); box(0.52, 0.7, 0.08, '#E9B6C2', -1.4, 1.24, b + 0.12, sc, 0.04);
    // toilet (on the left wall)
    box(0.5, 0.42, 0.68, '#F3F4F2', -1.95, 0.21, -1.9, sc, 0.1); box(0.52, 0.62, 0.2, '#F3F4F2', -1.95, 0.48, -2.28, sc, 0.06);
    // bath mat
    box(1.0, 0.02, 0.6, '#E9B6C2', -1.15, 0.012, b + 1.55, sc, 0.02);
  }
  const baBin = P.makeWheelieBin(); baBin.position.set(0.62, 0, -3.38); baBin.rotation.y = -0.12; BA.scene.add(baBin);
  const baRay = pg(BA.scene, 'ray', 1.72, -2.15, -38);
  const baFire = pg(BA.scene, 'fire', 1.7, -1.1, -30); baFire.group.visible = false;

  // ── HOME: Tess's hallway / kitchen / living corner (rebuilt per act) ──
  function mkHome(key, { doorOpen = 0 } = {}) {
    const H = P.makeHall(E, { wall: '#22386A', key, wallKind: 'paper', floor: '#5A3A26', ceil: '#101827', trim: '#E6DCC6', w: 8, depth: 8.6, h: 3.05, holes: [{ x: 0.35, w: 1.3, h: 2.44 }], lampCol: '#FFC27A', lampI: 26, hemiSky: '#5E6EB8', hemiGround: '#221818', hemiI: 0.6, dirCol: '#FFE0BC', dirI: 1.15, dirPos: [2.2, 3.9, 1.6], dirTgt: [0.2, 1.1, -5], runner: '#7A1E24', shadowBox: 6.5, amb: 0.18, lampX: -0.4, lampZ: -3.4 });
    const sc = H.scene, B = H.BACK;
    H.scene.fog = new THREE.Fog('#080D1E', 24, 56);
    // front door
    const door = P.makeFrontDoor({ w: 1.2, h: 2.26, color: '#2E5A52', plate: null, handle: true, pane: true, openTo: -1 });
    door.position.set(0.35, 0, B + 0.03); door.userData.setOpen(doorOpen); sc.add(door);
    // outside: night yard backdrop + step + path + cool porch light
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(11, 6.4), new THREE.MeshBasicMaterial({ map: P.paperTex('yard2', { w: 128, h: 64, draw: (g, W2, H2) => { const gr = g.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, '#0B1430'); gr.addColorStop(0.55, '#1A2A54'); gr.addColorStop(1, '#2C3450'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 14; i++) { g.fillStyle = '#101A33'; const x = (i * 37) % W2, w = 10 + (i * 13) % 16, h = 8 + (i * 7) % 14; g.fillRect(x, H2 * 0.55 - h * 0.4, w, H2); g.fillStyle = '#FFD489'; for (let j = 0; j < 3; j++) g.fillRect(x + 3 + (j % 2) * 5, H2 * 0.55 - h * 0.25 + j * 5, 3, 4); } } }), toneMapped: false }));
    yard.position.set(0.35, 2.4, B - 5.4); sc.add(yard);
    const yardF = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), mat({ color: '#28324A', roughness: 0.9 })); yardF.rotation.x = -Math.PI / 2; yardF.position.set(0.35, -0.01, B - 3.2); sc.add(yardF);
    box(1.95, 0.2, 0.95, '#6C778C', 0.35, 0.1, B - 0.5, sc, 0.04); box(1.8, 0.02, 0.8, '#7E8AA2', 0.35, 0.21, B - 0.5, sc, 0.01);
    box(1.7, 0.05, 6, '#3A4458', 0.35, 0.03, B - 4.2, sc, 0.02);
    const yardL = new THREE.PointLight('#8FB0F0', 14, 11, 1.8); yardL.position.set(0.35, 2.5, B - 1.9); sc.add(yardL);
    box(0.24, 0.3, 0.18, P.glow('#FFE2A0', 1.8), 1.25, 2.62, B - 0.15, sc, 0.05);
    const porchL = new THREE.PointLight('#FFB85C', 14, 8, 1.8); porchL.position.set(1.15, 2.5, B - 0.6); sc.add(porchL);
    // wall decor: clock, charter (clue), family photo, calendar
    const clock = P.makeWallClock(); clock.position.set(1.9, 2.38, B + 0.05); clock.scale.setScalar(0.8); sc.add(clock);
    box(1.32, 1.78, 0.06, '#3A2A12', -1.82, 1.86, B + 0.03, sc, 0.02);
    const charter = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.68), new THREE.MeshStandardMaterial({ map: P.rulesBoardTex(), roughness: 0.6, emissive: '#FFFFFF', emissiveMap: P.rulesBoardTex(), emissiveIntensity: 0.22 })); charter.position.set(-1.82, 1.86, B + 0.07); sc.add(charter);
    const photo = P.makePhotoFrame(); photo.position.set(-0.86, 1.78, B + 0.06); photo.scale.setScalar(0.8); sc.add(photo);
    // digital clock on the kitchen wall (11:50, later 11:59)
    const dclock = P.makeDigitalClock('11:50'); dclock.position.set(2.72, 1.86, B + 0.07); dclock.scale.setScalar(0.86); sc.add(dclock);
    // kitchen run along the right wall + boiler
    box(0.74, 0.9, 3.3, '#E9E2D2', 3.6, 0.45, B + 2.0, sc, 0.04); box(0.82, 0.08, 3.4, '#5C6B7A', 3.6, 0.94, B + 2.0, sc, 0.03);
    box(0.62, 0.44, 0.86, '#B8C2CC', 3.62, 1.2, B + 2.9, sc, 0.05);
    box(0.7, 0.75, 1.1, '#DDE3E8', 3.62, 1.34, B + 0.82, sc, 0.05);             // wall cabinet
    box(0.4, 0.3, 0.4, '#C2504A', 3.58, 1.1, B + 1.5, sc, 0.08);                  // kettle
    const boiler = P.makeBoiler(); boiler.position.set(3.52, 0.0, B + 2.05); boiler.rotation.y = -Math.PI / 2; sc.add(boiler);
    const bLight = new THREE.PointLight('#FF7A2A', 2.0, 8, 1.9); bLight.position.set(2.75, 1.05, B + 2.05); sc.add(bLight);
    // living corner on the left: sofa, coffee table, cards
    const sofa = new THREE.Group(); sofa.position.set(-3.05, 0, -3.35); sofa.rotation.y = Math.PI / 2; sc.add(sofa);
    box(2.5, 0.46, 0.95, '#2F5E7A', 0, 0.33, 0, sofa, 0.1); box(2.5, 0.82, 0.26, '#2A5270', 0, 0.86, -0.42, sofa, 0.1); [-1.2, 1.2].forEach((x) => box(0.28, 0.62, 0.95, '#2A5270', x, 0.4, 0, sofa, 0.1));
    box(0.42, 0.36, 0.14, '#E9B6C2', -0.7, 0.68, -0.3, sofa, 0.07); box(0.42, 0.36, 0.14, '#E8C76A', 0.72, 0.68, -0.3, sofa, 0.07);
    const ctable = new THREE.Group(); ctable.position.set(-1.72, 0, -3.5); sc.add(ctable);
    box(1.1, 0.07, 0.62, '#8A5A3A', 0, 0.44, 0, ctable, 0.03); [[-0.46, -0.24], [0.46, -0.24], [-0.46, 0.24], [0.46, 0.24]].forEach(([x, z]) => box(0.06, 0.44, 0.06, '#6A4228', x, 0.22, z, ctable, 0.02));
    const cards = P.makeCardFan(5); cards.position.set(-1.72, 0.485, -3.5); sc.add(cards);
    // dust/smoke emitters none — 2D overlay does smoke
    return { sc, B, door, clock, dclock, boiler, bLight, sofa, ctable, cards, lamp: H.lamp, dir: H.dir, hemi: H.hemi, charter, photo, yardL, porchL, wallM: H.wallM };
  }
  const H1 = mkHome('h1', { doorOpen: 0 });          // New Year's Day evening: closed door
  const H2 = mkHome('h2', { doorOpen: 1 });          // fire night: door open
  const HF = mkHome('hf', { doorOpen: 1 });          // finale: ramp bolted

  // people in H1 (closed-door card afternoon)
  const h1Tess = pg(H1.sc, 'tess', -1.15, -3.42, 66);
  const h1Mum = pg(H1.sc, 'mum', 0.55, -3.2, -24);
  const h1Dad = pg(H1.sc, 'dad', 2.2, -4.3, -40); h1Dad.group.visible = false;
  const h1Wren = pg(H1.sc, 'wren', -2.3, -3.35, 94);
  const h1MumChair = P.makeWheelchair(); h1MumChair.position.set(0.55, 0, -3.2); h1MumChair.rotation.y = -24 * D2R; H1.sc.add(h1MumChair); h1Mum.group.position.y = -0.085;
  const h1RampFlat = P.makeRamp({ len: 1.3, w: 0.94, slope: 0.04 }); h1RampFlat.position.set(2.2, 0.42, H1.B + 0.75); h1RampFlat.rotation.y = 0.1; h1RampFlat.visible = false; H1.sc.add(h1RampFlat);

  // people in H2 (fire night)
  const h2Tess = pg(H2.sc, 'tess', -0.15, -4.5, 8);
  const h2Mum = pg(H2.sc, 'mum', 0.95, -5.0, -12); h2Mum.set({ legs: 'sit' }); h2Mum.group.visible = false;
  const h2Chair = P.makeWheelchair(); h2Chair.position.set(0.95, 0, -5.0); h2Chair.rotation.y = -12 * D2R; H2.sc.add(h2Chair); h2Chair.visible = false;
  const h2Wren = pg(H2.sc, 'wren', -2.2, -3.72, 92);
  const h2Pete = pg(H2.sc, 'pete', 0.35, -8.05, 0); h2Pete.group.visible = false;
  const h2Jo = pg(H2.sc, 'jo', 1.55, -8.3, -10); h2Jo.group.visible = false;
  const h2Phone = new THREE.Group(); box(0.11, 0.2, 0.03, P.glow('#9FD8FF', 1.9), 0, 0.05, 0, h2Phone, 0.015); H2.sc.add(h2Phone); h2Phone.visible = false;
  const h2Ramp = P.makeRamp({ len: 1.3, w: 0.94, slope: 0.2 }); h2Ramp.position.set(0.35, 0.205, H2.B - 0.95); h2Ramp.rotation.y = Math.PI; H2.sc.add(h2Ramp); h2Ramp.visible = false;

  // people in HF (finale, ramp bolted)
  const hfTess = pg(HF.sc, 'tess', 1.55, -6.2, -10);
  const hfMum = pg(HF.sc, 'mum', 0.35, -5.2, 0); hfMum.set({ legs: 'sit' }); hfMum.group.position.y = -0.085;
  const hfChair = P.makeWheelchair(); hfChair.position.set(0.35, 0, -5.2); HF.sc.add(hfChair);
  const hfWren = pg(HF.sc, 'wren', -1.15, -5.0, 30);
  const hfDad = pg(HF.sc, 'dad', 2.3, -5.6, -24);
  const hfRamp = P.makeRamp({ len: 1.3, w: 0.94, slope: 0.2 }); hfRamp.position.set(0.35, 0.205, HF.B - 0.95); hfRamp.rotation.y = Math.PI; HF.sc.add(hfRamp);
  const hfBolts = [0, 1].map((i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), P.plateMat()); b.position.set(0.35 + (i ? 0.4 : -0.4), 0.24, HF.B - 0.9); HF.sc.add(b); return b; });

  // ── small helper: pose Mum in her chair ──
  function seatMum(ch, mum, x, z, deg, extra = {}) {
    ch.position.set(x, 0, z); ch.rotation.y = deg * D2R; ch.visible = true;
    mum.group.visible = true; mum.at(x, -0.085, z).turn(deg); mum.set({ legs: 'sit', mood: 'neutral', armL: [42, -6], armR: [42, -6], talk: 0, blink: 0, look: [0, 0], ...extra });
  }
  // a blank-box blanket over Mum's knees (her chair's lap)
  const blanket = (ch) => { const b = box(0.44, 0.07, 0.4, '#E9B6C2', 0, 0.66, 0.24, ch, 0.03); return b; };
  blanket(h1MumChair); blanket(h2Chair); blanket(hfChair);

  // ══════════════════════════════════════════════════════════════════════
  //  SHOTS 0–8 · "IN THIS TOWN" — THE RULE (0:00–0:20)
  // ══════════════════════════════════════════════════════════════════════
  // ── S00 · "In this town, anything you carry out of your house on New Year's Day is gone for good." ──
  { const st = cut(0), tg = Wd('gone', 0) - 0.12;
    add({ id: 'S00', at: st, note: 'night street, crane down: Ned carries a box out of his gate — on "gone" it burns to embers', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), gone = t >= tg, nz = lerp(-8.3, -6.4, k);
      stNed.at(-5.55, 0, nz).turn(10).set({ legs: 'walk', phase: lt * 7, mood: 'happy', armL: POSE.forward, armR: POSE.forward, lean: 6, blink: blink(t, 0.3), talk: 0 });
      stBox.visible = !gone; stBox.position.set(-5.55, 1.06 + Math.abs(Math.sin(lt * 7)) * 0.03, nz + 0.48); stBox.rotation.y = 0.15;
      stLady.group.visible = false; stJog.group.visible = false; stWait.group.visible = false; stRay.group.visible = false; stH.group.visible = false; stBags.forEach((b) => (b.visible = false)); stBin.visible = false; stPiano.visible = false; stTaxi.visible = false; stDad.group.visible = false; stPay.visible = false;
      torch.position.set(-5.2, 2.2, nz + 1.5); torch.intensity = gone ? 6 : 20;
      shoot(ST.scene, V3(-0.6, 4.4, 1.6), V3(-3.2, 1.35, -2.2), V3(-5.4, 1.0, nz - 2.4), V3(-5.55, 1.05, nz), k, { ...LOOKS.night, fov: 38 }, t);
      blit();
      embers2D(t, { x: 0.5, y: 0.7, spread: 0.22, rise: 0.46, n: 46, a: p01(t, tg, 0.25) * (1 - 0.5 * p01(t, tg + 1.2, 1.2)), seed: 3 });
      glowRing2D(lt, tg - st, { x: 0.5, y: 0.7, dur: 0.7 });
    } });
    cue(st + 0.2, 'pop', { gain: 0.35 }); cue(tg, 'sizzle', { gain: 0.9, dur: 0.9 }); }

  // ── S01 · "Carried out. Never comes back." ──
  { const st = cut(1), tg = Wd('never', 1);
    add({ id: 'S01', at: st, note: 'push in on Ned: empty hands, box gone, last embers rising', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      stNed.at(-5.45, 0, -6.35).turn(12).set({ legs: 'stand', mood: 'shock', look: [0, -0.5], armL: [38, 26], armR: [38, 26], blink: 0, talk: 0, sweat: t > tg });
      stBox.visible = false;
      torch.position.set(-4.9, 2.0, -5.0); torch.intensity = 6 + 10 * (1 - k);
      shoot(ST.scene, V3(-3.6, 1.35, -3.4), V3(-4.4, 1.2, -4.4), V3(-5.45, 1.02, -6.35), V3(-5.45, 1.02, -6.35), k, { ...LOOKS.night, fov: 30 }, t);
      blit();
      embers2D(t, { x: 0.56, y: 0.68, spread: 0.14, rise: 0.4, n: 22, a: 0.7 * (1 - k * 0.7), seed: 5 });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.4, dur: 0.5 }); }

  // ── S02 · "But anything that leaves on its own wheels or its own two feet stays." ──
  { const st = cut(2), tw = Wd('wheels', 2), tf = Wd('feet', 2);
    add({ id: 'S02', at: st, note: 'sidewalk: a cart rolls on its own wheels (cyan ring), a kid jogs past on his own two feet', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), lz = lerp(-9.4, -6.6, k);
      stLady.at(-6.0, 0, lz).turn(8).set({ legs: 'walk', phase: lt * 6, mood: 'happy', armL: POSE.forward, armR: POSE.forward, talk: 0, blink: blink(t, 0.4) });
      cart.visible = true; cart.position.set(-6.0, 0, lz + 0.62); cart.rotation.y = 0;
      const jz = lerp(-12.5, -6.9, k);
      stJog.at(-5.0, 0, jz).turn(4).set({ legs: 'run', phase: lt * 12, mood: 'grin', armL: [40, 10], armR: [40, 10], lean: 10, blink: 0, talk: 0 });
      stNed.group.visible = false; stWait.group.visible = false; stRay.group.visible = false; stH.group.visible = false; stBags.forEach((b) => (b.visible = false)); stBin.visible = false; stPiano.visible = false; stTaxi.visible = false; stDad.group.visible = false; stPay.visible = false;
      torch.position.set(-5.2, 2.2, lz + 2.2); torch.intensity = 22;
      shoot(ST.scene, V3(-2.2, 1.25, 0.2), V3(-3.3, 1.1, -2.9), V3(-5.6, 0.95, lz - 1.4), V3(-5.6, 0.95, lz), k, { ...LOOKS.night, fov: 36 }, t);
      blit();
      if (t > tw && t < tw + 0.9) glowRing2D(lt, tw - st, { x: 0.44, y: 0.74, dur: 0.6, col: '110,220,250' });
      if (t > tf) glowRing2D(lt, tf - st, { x: 0.56, y: 0.8, dur: 0.5, col: '110,220,250' });
      embers2D(t, { x: 0.5, y: 0.8, spread: 0.5, rise: 0.2, n: 10, a: 0.3, col: '255,170,90', seed: 9 });
    } });
    cue(st + 0.1, 'slide', { gain: 0.55, dur: 1.2 }); cue(st + 1.0, 'steps', { gain: 0.35, dur: 1.2 }); }

  // ── S03 · "That's the whole rule. It doesn't matter whose hands carry it." ──
  { const st = cut(3), th = Wd('hands', 3);
    add({ id: 'S03', at: st, note: 'two neighbours pass a box hand to hand — the ember glow stays on the box', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), p = eo(clamp(seg(t, th - 0.5, th + 0.25)));
      stLady.at(-6.05, 0, -6.5).turn(26).set({ legs: 'stand', mood: 'happy', armL: mix2(POSE.down, POSE.forward, 1 - p * 0.5), armR: mix2(POSE.down, POSE.forward, 1 - p * 0.5), blink: blink(t, 0.1), talk: 0 });
      stNed.group.visible = true; stNed.at(-5.05, 0, -6.35).turn(-24).set({ legs: 'stand', mood: 'neutral', armL: mix2(POSE.down, POSE.forward, 0.5 + p * 0.5), armR: mix2(POSE.down, POSE.forward, 0.5 + p * 0.5), blink: blink(t, 1.1), talk: 0 });
      stBox.visible = true; stBox.position.set(lerp(-5.68, -5.42, p), 1.04, lerp(-6.15, -6.12, p)); stBox.rotation.y = 0.1;
      stJog.group.visible = false; stWait.group.visible = false; stRay.group.visible = false; stH.group.visible = false; stBags.forEach((b) => (b.visible = false)); stBin.visible = false; stPiano.visible = false; stTaxi.visible = false; stDad.group.visible = false; stPay.visible = false;
      torch.position.set(-5.4, 1.9, -4.6); torch.intensity = 22; torch.color.set('#FF8A3A');
      shoot(ST.scene, V3(-4.0, 1.42, -2.6), V3(-4.55, 1.3, -3.6), V3(-5.42, 1.05, -6.2), V3(-5.36, 1.05, -6.3), k, { ...LOOKS.night, fov: 31 }, t);
      blit();
      embers2D(t, { x: 0.5, y: 0.72, spread: 0.1, rise: 0.22, n: 16, a: 0.55, seed: 4 });
      torch.color.set('#FFB060');
    } });
    cue(st + 0.2, 'pop', { gain: 0.35 }); }

  // ── S04 · "It doesn't matter if you trip on the step." ──
  { const st = cut(4), tt = Wd('trip', 4);
    add({ id: 'S04', at: st, note: 'Ned trips on the porch step, the box tumbles out of his hands and burns off mid-air', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), tr = t >= tt - 0.05, kt = p01(t, tt - 0.05, 0.55);
      faMum.group.visible = false; faWren.group.visible = false; faTess.group.visible = false; faDad.group.visible = false; faRamp.visible = false; FA.dr.userData.setOpen(0.15);
      if (!stNed.group.parent || stNed.group.parent !== FA.sc) { FA.sc.add(stNed.group); }
      stNed.group.visible = true; stNed.at(0.25, lerp(0, 0.2, tr ? clamp(kt * 2) : 0), lerp(3.4, 1.9, eo(clamp(lt / d)))).turn(4).set({ legs: tr ? 'jump' : 'walk', phase: lt * 8, mood: tr ? 'shock' : 'happy', lean: tr ? 26 * Math.sin(clamp(kt) * Math.PI) : 4, armL: tr ? POSE.up : POSE.forward, armR: tr ? POSE.up : POSE.forward, blink: 0, talk: 0 });
      if (!stBox.parent || stBox.parent !== FA.sc) FA.sc.add(stBox);
      stBox.visible = tr ? kt < 0.78 : true;
      const bb = eo(clamp(kt));
      stBox.position.set(tr ? lerp(0.25, 1.25, bb) : 0.25, tr ? 1.05 + Math.sin(bb * Math.PI) * 0.55 - bb * 0.15 : 1.06, tr ? lerp(2.55, 2.2, bb) : 2.5); stBox.rotation.x = tr ? bb * 2.4 : 0; stBox.rotation.y = 0;
      shoot(FA.sc, V3(-1.9, 0.85, 4.9), V3(-0.6, 1.1, 4.3), V3(0.25, 1.0, 2.0), V3(0.4, 1.0, 2.0), k, { ...LOOKS.night, fov: 36 }, t);
      blit();
      if (tr) { embers2D(t, { x: 0.62, y: 0.62, spread: 0.2, rise: 0.36, n: 30, a: p01(t, tt + 0.25, 0.2) }); }
    } });
    cue(st + 0.1, 'steps', { gain: 0.4, dur: 0.7 }); cue(tt + 0.22, 'sizzle', { gain: 0.8, dur: 0.7 }); }

  // ── S05 · "If it crosses your doorway in somebody's arms, it's gone." ──
  { const st = cut(5), tg = Wd('gone', 5);
    add({ id: 'S05', at: st, note: 'Dad carries a box over the threshold — it vanishes the moment it is out the door', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), kt = eo(clamp((t - st) / (tg - st))), gone = t >= tg;
      faMum.group.visible = false; faWren.group.visible = false; faTess.group.visible = false; faRamp.visible = false;
      if (stNed.group.parent !== ST.scene) ST.scene.add(stNed.group);
      if (stBox.parent !== ST.scene) ST.scene.add(stBox);
      FA.dr.userData.setOpen(0.82);
      faDad.group.visible = true; faDad.at(0.35, 0, lerp(-0.6, 2.0, kt)).turn(0).set({ legs: 'walk', phase: lt * 7, mood: 'neutral', armL: POSE.forward, armR: POSE.forward, blink: 0, talk: 0 });
      stBox.visible = !gone; stBox.position.set(0.35, 1.07, lerp(-0.1, 2.55, kt)); stBox.rotation.set(0, 0, 0);
      if (!stBox.parent || stBox.parent !== FA.sc) FA.sc.add(stBox);
      const fl = 1 - p01(t, tg, 0.5);
      shoot(FA.sc, V3(-2.4, 1.4, 5.6), V3(-1.2, 1.3, 4.4), V3(0.2, 1.15, 0.4), V3(0.35, 1.1, 1.8), k, { ...LOOKS.night, fov: 34 }, t);
      blit();
      embers2D(t, { x: 0.5, y: 0.66, spread: 0.16, rise: 0.4, n: 34, a: p01(t, tg, 0.2) * (0.9 - 0.4 * p01(t, tg + 0.6, 1.0)) });
      glowRing2D(lt, tg - st, { x: 0.5, y: 0.66, dur: 0.6 });
    } });
    cue(st + 0.1, 'steps', { gain: 0.35, dur: 0.9 }); cue(tg, 'sizzle', { gain: 0.7, dur: 0.6 }); }

  // ── S06 · "Gone where?" ──
  { const st = cut(6);
    add({ id: 'S06', at: st, note: 'whip push into the empty doorway: embers spiral round a glowing question mark', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      faMum.group.visible = false; faWren.group.visible = false; faTess.group.visible = false; faDad.group.visible = false; faRamp.visible = false; FA.dr.userData.setOpen(0.82);
      stBox.visible = false;
      shoot(FA.sc, V3(0.1, 1.4, 4.6), V3(0.3, 1.45, 2.2), V3(0.35, 1.25, 0.2), V3(0.35, 1.45, 0.1), k, { ...LOOKS.night, fov: 32 }, t);
      blit();
      embers2D(t, { x: 0.5, y: 0.62, spread: 0.34, rise: 0.34, n: 40, a: 0.9, seed: 6 });
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const qa = p01(lt, 0.02, 0.18);
      ctx.globalAlpha = qa; ctx.font = '900 250px Inter'; ctx.fillStyle = '#FFD08A'; ctx.shadowColor = 'rgba(255,140,50,0.95)'; ctx.shadowBlur = 46; ctx.fillText('?', W / 2, H * 0.34); ctx.restore();
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.6, dur: 0.5 }); }

  // ── S07 · "Nobody knows. It just isn't here." ──
  { const st = cut(7), tn = Wd('knows', 7);
    add({ id: 'S07', at: st, note: 'pull back from the closed porch: empty step, one ember, nothing there', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      faMum.group.visible = false; faWren.group.visible = false; faTess.group.visible = false; faDad.group.visible = false; faRamp.visible = false; FA.dr.userData.setOpen(0);
      stBox.visible = false;
      shoot(FA.sc, V3(0.3, 1.3, 3.0), V3(-1.6, 2.2, 7.4), V3(0.35, 1.05, 0.4), V3(0.2, 1.2, 0.4), k, { ...LOOKS.night, fov: 36 }, t);
      blit();
      embers2D(t, { x: 0.5, y: 0.7, spread: 0.12, rise: 0.3, n: 12, a: 0.5 * (1 - k), seed: 2 });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.4, dur: 0.7 }); }

  // ── S08 · "The rule only takes what's carried." ──
  { const st = cut(8), tc = Wd('carried', 8);
    add({ id: 'S08', at: st, note: 'the cart and the jogger pass safely (cyan), while a carried parcel glows ember-red on the kerb', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      stNed.group.visible = true; stNed.at(-6.2, 0, lerp(-6.0, -5.6, k)).turn(10).set({ legs: 'stand', mood: 'neutral', armL: POSE.forward, armR: POSE.forward, blink: blink(t, 0.2), talk: 0 });
      if (stBox.parent !== ST.scene) ST.scene.add(stBox); stBox.visible = true; stBox.position.set(-6.2, 1.06, -5.12); stBox.rotation.set(0, 0.1, 0);
      stLady.group.visible = true; stLady.at(-5.2, 0, lerp(-8.4, -6.6, k)).turn(4).set({ legs: 'walk', phase: lt * 6, mood: 'happy', armL: POSE.forward, armR: POSE.forward, blink: 0, talk: 0 });
      cart.visible = true; cart.position.set(-5.2, 0, lerp(-7.78, -5.98, k));
      stJog.group.visible = true; stJog.at(-4.6, 0, lerp(-11, -7.4, k)).turn(0).set({ legs: 'run', phase: lt * 12, mood: 'grin', armL: [40, 10], armR: [40, 10], lean: 10, blink: 0, talk: 0 });
      stWait.group.visible = false; stRay.group.visible = false; stH.group.visible = false; stBags.forEach((b) => (b.visible = false)); stBin.visible = false; stPiano.visible = false; stTaxi.visible = false; stDad.group.visible = false; stPay.visible = false;
      torch.color.set('#FF8A3A'); torch.position.set(-6.0, 1.8, -4.4); torch.intensity = t > tc ? 26 : 16;
      shoot(ST.scene, V3(-1.8, 3.0, -0.8), V3(-2.6, 1.5, -2.0), V3(-5.5, 0.95, -6.2), V3(-5.7, 0.95, -6.6), k, { ...LOOKS.night, fov: 36 }, t);
      blit();
      if (t > tc) glowRing2D(lt, tc - st, { x: 0.34, y: 0.72, dur: 0.6 });
      torch.color.set('#FFB060');
    } });
    cue(st + 0.1, 'slide', { gain: 0.4, dur: 0.8 }); cue(tc, 'pop', { gain: 0.5 }); }

  // ── S09 · "Uncle Ray carried the bin bags out on New Year's Day." ──
  const rkHeld = [P.makeBinBag(), P.makeBinBag()];
  { const st = cut(9), tc = Wd('carried', 9);
    add({ id: 'S09', at: st, note: "Uncle Ray's tiled kitchen: he marches two bin bags to the back door", draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), z = lerp(-2.5, -4.25, k), x = lerp(-0.35, 1.35, k);
      rkRay.group.visible = true; rkRay.at(x, 0, z).turn(140 - 8 * k).set({ legs: 'walk', phase: lt * 8, mood: 'happy', armL: POSE.forward, armR: POSE.forward, blink: blink(t, 0.3), talk: 0 });
      rkRay.hold('L', rkHeld[0]); rkRay.hold('R', rkHeld[1]);
      RK.door.userData.setOpen(0.9); rkBin.visible = false; rkBags.forEach((b) => (b.visible = false));
      shoot(RK.scene, V3(-2.2, 1.5, 1.6), V3(-0.8, 1.35, 0.4), V3(0.8, 1.0, -4.2), V3(1.2, 1.0, -4.4), k, { ...LOOKS.home, fov: 36 }, t);
      blit();
    } });
    cue(st + 0.1, 'steps', { gain: 0.45, dur: 0.9 }); cue(tc - 1.0, 'pop', { gain: 0.3 }); }

  // ── S10 · "The bags never came back. Neither did the bin." ──
  { const st = cut(10), tb = Wd('bags', 10), tn = Wd('never', 10), tbin = Wd('bin', 10);
    add({ id: 'S10', at: st, note: 'the bags float out through the doorway and burn off; then the wheelie bin slides out after them', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      rkRay.group.visible = false; RK.door.userData.setOpen(1);
      rkBags.forEach((b, i) => { const p = eo(clamp(seg(t, tn + i * 0.12, tn + i * 0.12 + 0.55))); b.visible = p < 1; b.position.set(lerp(1.35 + i * 0.42, 1.9 + i * 0.1, p), 0.02 + Math.sin(p * Math.PI) * 0.7 + p * 0.75, lerp(-4.55, -6.4, p)); b.rotation.z = p * 1.4; });
      const bp = eo(clamp(seg(t, tbin, tbin + 0.8)));
      rkBin.visible = bp < 1; rkBin.position.set(lerp(0.35, 1.95, bp), 0.02 + Math.abs(Math.sin(bp * Math.PI * 2)) * 0.06 + bp * 0.3, lerp(-4.7, -6.3, bp)); rkBin.rotation.y = lerp(0.2, 0.9, bp); rkBin.scale.setScalar(1 - bp * 0.35);
      shoot(RK.scene, V3(-1.4, 1.4, 0.6), V3(0.2, 1.25, -1.2), V3(1.3, 1.05, -4.8), V3(1.6, 1.15, -5.0), k, { ...LOOKS.fire, fov: 36 }, t);
      blit();
      embers2D(t, { x: 0.55, y: 0.6, spread: 0.26, rise: 0.4, n: 34, a: p01(t, tn, 0.25) + p01(t, tbin, 0.2) * 0.8, seed: 8 });
      glowRing2D(lt, tbin - st, { x: 0.55, y: 0.62, dur: 0.7 });
    } });
    cue(tn, 'zip', { gain: 0.5, dur: 0.5 }); cue(tbin, 'sizzle', { gain: 0.8, dur: 0.8 }); }

  // ── S11 · "He keeps the bin in the bathroom now." ──
  { const st = cut(11), tk = Wd('keeps', 11);
    add({ id: 'S11', at: st, note: "Ray's tiled bathroom: pull back past the bath to Ray proudly presenting the wheelie bin by the towel rail", draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      baRay.group.visible = true; baRay.at(1.72, 0, -2.15).turn(-38).set({ legs: 'stand', mood: 'smug', armL: POSE.hips, armR: POSE.point, look: [-0.4, 0], blink: blink(t, 0.2), talk: 0, bob: Math.abs(Math.sin(t * 4)) * 0.04 });
      baFire.group.visible = false; baBin.position.set(0.62, 0, -3.38); baBin.scale.setScalar(1); baBin.rotation.y = -0.12 + Math.sin(t * 2) * 0.02;
      shoot(BA.scene, V3(-0.9, 1.5, -1.2), V3(0.2, 1.3, 2.0), V3(-1.5, 0.9, -3.3), V3(0.3, 0.85, -3.2), k, { ...LOOKS.home, fov: 40 }, t);
      blit();
      if (t > tk) glowRing2D(lt, tk - st, { x: 0.58, y: 0.58, dur: 0.6, col: '170,230,240' });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.35, dur: 0.6 }); cue(tk, 'ding', { gain: 0.35 }); }

  // ── S12 · "Until January second." ──
  const jan2 = P.textPanel('jan2card', ['JAN', '2'], { w: 0.62, h: 0.8, bg: '#F3EAD8', fg: ['#B22A20', '#221712'], font: '900 170px Inter', border: '#B22A20' });
  BA.scene.add(jan2);
  { const st = cut(12), ts = Wd('second', 12);
    add({ id: 'S12', at: st, note: 'Ray hugs the bin and holds up a JAN 2 calendar page like a trophy', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      baRay.group.visible = true; baRay.at(1.62, 0, -2.3).turn(-32).set({ legs: 'stand', mood: 'grin', armL: POSE.forward, armR: POSE.up, look: [-0.2, 0.1], blink: blink(t, 0.5), talk: 0, bob: Math.abs(Math.sin(t * 5)) * 0.05 });
      jan2.visible = true; const hj = baRay.arms[1].userData.hand; if (jan2.parent !== hj) { hj.add(jan2); jan2.scale.setScalar(3.2); jan2.position.set(0, -0.1, 0.06); jan2.rotation.set(0, 0, 0); }
      baFire.group.visible = false; baBin.position.set(0.62, 0, -3.38);
      shoot(BA.scene, V3(0.3, 1.15, -0.1), V3(0.75, 1.3, 0.6), V3(1.3, 1.35, -2.6), V3(1.25, 1.45, -2.7), k, { ...LOOKS.home, fov: 34, minD: 2.2 }, t);
      blit();
      if (t > ts) glowRing2D(lt, ts - st, { x: 0.62, y: 0.36, dur: 0.5, col: '255,210,120' });
    } });
    cue(st + 0.05, 'tock', { gain: 0.5 }); cue(ts - 0.1, 'pop', { gain: 0.4 }); }

  // ── S13 · "Our neighbour Mrs. Henderson carried her old piano out the front door." ──
  { const st = cut(13), tp = Wd('piano', 13);
    add({ id: 'S13', at: st, note: "night street: Mrs. Henderson heaves her upright piano out along the pavement", draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), pz = lerp(-9.6, -7.4, k), px = lerp(-6.7, -6.1, k);
      stNed.group.visible = false; stLady.group.visible = false; cart.visible = false; stJog.group.visible = false; stWait.group.visible = false; stRay.group.visible = false; stBags.forEach((b) => (b.visible = false)); stBin.visible = false; stTaxi.visible = false; stDad.group.visible = false; stPay.visible = false;
      stPiano.visible = true; stPiano.position.set(px, 0.02 + Math.abs(Math.sin(lt * 9)) * 0.015, pz); stPiano.rotation.y = 0.18; stPiano.rotation.z = Math.sin(lt * 9) * 0.012;
      stH.group.visible = true; stH.at(px - 0.95, 0, pz + 0.42).turn(22).set({ legs: 'stand', phase: lt * 9, mood: 'determined', lean: 16 + Math.sin(lt * 9) * 3, armL: POSE.forward, armR: POSE.forward, head: [0, 8, 0], blink: 0, talk: 0 });
      torch.position.set(-5.2, 2.2, pz + 3.0); torch.intensity = 26;
      shoot(ST.scene, V3(-2.6, 1.45, -1.6), V3(-3.6, 1.3, -3.6), V3(-5.9, 0.95, pz), V3(-5.8, 0.95, pz + 0.2), k, { ...LOOKS.night, fov: 36 }, t);
      blit();
      embers2D(t, { x: 0.42, y: 0.72, spread: 0.2, rise: 0.26, n: 16, a: p01(t, st + 0.7, 0.6) * 0.45, seed: 11 });
    } });
    cue(st + 0.1, 'slide', { gain: 0.55, dur: 1.4 }); cue(st + 0.9, 'rumble', { gain: 0.3, dur: 1.6 }); }

  // ── S14 · "By the gate, her arms were empty." ──
  { const st = cut(14), tg = Wd('gate', 14);
    add({ id: 'S14', at: st, note: 'push in on Mrs. Henderson: the piano is gone, her arms hang open and empty', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      stPiano.visible = false; stH.group.visible = true;
      stH.at(-5.6, 0, -7.3).turn(14).set({ legs: 'stand', mood: 'shock', armL: [30, 34], armR: [30, 34], look: [0, -0.5], blink: 0, talk: 0, lean: -4 });
      torch.position.set(-4.9, 2.0, -5.4); torch.intensity = 14;
      shoot(ST.scene, V3(-4.2, 1.3, -4.4), V3(-4.75, 1.22, -5.2), V3(-5.6, 1.05, -7.3), V3(-5.6, 1.05, -7.3), k, { ...LOOKS.night, fov: 30 }, t);
      blit();
      embers2D(t, { x: 0.62, y: 0.68, spread: 0.22, rise: 0.42, n: 30, a: 0.85 * (1 - k * 0.5), seed: 13 });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.4, dur: 0.5 }); cue(tg + 0.2, 'sizzle', { gain: 0.5, dur: 0.6 }); }

  // ── S15 · "Cheapest skip she ever hired, she says." ──
  { const st = cut(15), tc = Wd('cheapest', 15), ts = Wd('says', 15);
    add({ id: 'S15', at: st, note: 'Mrs. Henderson shrugs, dusts her hands and grins up at the ember cloud drifting off like a skip', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      stH.at(-5.6, 0, -7.2).turn(12).set({ legs: 'stand', mood: 'grin', armL: [20, 42], armR: mix2(POSE.down, POSE.forward, 0.5), look: [0.1, 0.3], blink: blink(t, 0.3), talk: talk(t) * (t > tc && t < ts + 0.5 ? 1 : 0), head: [0, -8, 0], bob: Math.abs(Math.sin(t * 6)) * 0.03 });
      torch.position.set(-4.9, 2.0, -5.4); torch.intensity = 20;
      shoot(ST.scene, V3(-4.6, 1.15, -5.0), V3(-4.4, 1.5, -4.4), V3(-5.6, 1.15, -7.2), V3(-5.9, 1.7, -8.2), k, { ...LOOKS.night, fov: 32 }, t);
      blit();
      embers2D(t, { x: 0.32, y: 0.62, spread: 0.3, rise: 0.5, n: 36, a: 0.9, seed: 13 });
      glowRing2D(lt, ts - st, { x: 0.3, y: 0.3, dur: 0.5, col: '255,200,110' });
    } });
    cue(st + 0.05, 'pop', { gain: 0.4 }); cue(tc, 'sparkle', { gain: 0.45, dur: 0.9 }); }

  // ── S16 · "The mayor carries his New Year speech out of the town hall." ──
  { const st = cut(16), ts = Wd('speech', 16);
    add({ id: 'S16', at: st, note: 'town hall steps at night: the mayor strides out with a thick stack of speech pages held high', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), z = lerp(1.2, 2.9, k);
      thMayor.at(0.05, 0.2, z).turn(4).set({ legs: 'walk', phase: lt * 7, mood: 'smug', armL: POSE.forward, armR: POSE.forward, head: [0, -10, 0], blink: blink(t, 0.2), talk: 0 });
      thPages.visible = true; thPages.position.set(0.05, 1.02 + Math.abs(Math.sin(lt * 7)) * 0.02, z + 0.42); thPages.rotation.set(0.12, 0, 0); thPages.scale.setScalar(1.1); thPages.userData.pages.forEach((p) => { p.visible = true; p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(1); });
      shoot(TH, V3(3.4, 1.5, 8.6), V3(2.0, 1.35, 6.6), V3(0.0, 1.2, 1.8), V3(0.05, 1.15, z), k, { ...LOOKS.night, fov: 34 }, t);
      blit();
    } });
    cue(st + 0.1, 'steps', { gain: 0.35, dur: 0.9 }); cue(ts, 'pop', { gain: 0.3 }); }

  // ── S17 · "Page by page. Every January first." ──
  { const st = cut(17), tp = Wd('page', 17);
    add({ id: 'S17', at: st, note: 'close on the stack: pages peel off one by one and curl away as embers', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), z = lerp(2.9, 3.25, k);
      thMayor.at(0.05, 0.2, z).turn(6).set({ legs: 'walk', phase: lt * 6, mood: 'neutral', look: [0.3, 0.2], armL: POSE.forward, armR: POSE.forward, blink: blink(t, 0.1), talk: 0 });
      thPages.visible = true; thPages.position.set(0.05, 1.03 + Math.abs(Math.sin(lt * 6)) * 0.02, z + 0.42); thPages.scale.setScalar(1.12);
      thPages.userData.pages.forEach((p, i) => { const at = st + 0.18 + i * 0.27, q = p01(t, at, 0.8); p.visible = q < 1; p.position.set(q * (0.16 + 0.05 * i) + Math.sin(q * 5 + i) * 0.06, q * 0.8 + q * q * 0.5, 0.008 * i + q * 0.35); p.rotation.set(q * 1.5, q * 2.2, q * (1 + i * 0.3)); p.scale.setScalar(1 - q * 0.4); });
      shoot(TH, V3(1.05, 1.28, z + 1.35), V3(0.85, 1.3, z + 1.05), V3(0.05, 1.16, z + 0.42), V3(0.3, 1.34, z + 0.12), k, { ...LOOKS.fire, fov: 30 }, t);
      blit();
      embers2D(t, { x: 0.62, y: 0.42, spread: 0.3, rise: 0.36, n: 34, a: p01(t, st + 0.25, 0.3), seed: 17 });
    } });
    cue(tp + 0.1, 'zip', { gain: 0.35, dur: 0.4 }); cue(st + 0.4, 'tock', { gain: 0.4 }); cue(st + 1.0, 'tock', { gain: 0.35 }); cue(st + 1.55, 'sizzle', { gain: 0.5, dur: 0.7 }); }

  // ── S18 · "Nobody can remember one promise he made." ──
  { const st = cut(18);
    add({ id: 'S18', at: st, note: 'the mayor stares at his empty hands, scratches his head — a glowing "?" hangs over him', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      thMayor.at(0.05, 0.2, 3.3).turn(4).set({ legs: 'stand', mood: 'worried', look: [0, 0.4], armL: [150, -32], armR: [40, 20], head: [0, 6, 4], blink: blink(t, 0.2), talk: 0, lean: 4 });
      thPages.visible = false;
      shoot(TH, V3(1.6, 1.5, 5.9), V3(0.9, 1.45, 5.0), V3(0.05, 1.35, 3.3), V3(0.05, 1.4, 3.3), k, { ...LOOKS.night, fov: 30 }, t);
      blit();
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = p01(lt, 0.05, 0.2) * 0.95; ctx.font = '900 190px Inter'; ctx.fillStyle = '#F3EAD8'; ctx.shadowColor = 'rgba(255,170,80,0.9)'; ctx.shadowBlur = 36; ctx.fillText('?', W * 0.62, H * 0.29 + Math.sin(t * 2) * 8); ctx.restore();
      embers2D(t, { x: 0.3, y: 0.6, spread: 0.16, rise: 0.3, n: 12, a: 0.4, seed: 19 });
    } });
    cue(st + 0.1, 'pop', { gain: 0.35 }); cue(st + 0.5, 'ding', { gain: 0.3 }); }

  // ── S19 · "Then there's the old man across the street, Mr. Bolton." ──
  { const st = cut(19), tB = Wd('bolton', 19);
    add({ id: 'S19', at: st, note: "Mr. Bolton's porch at night: he stands by the door looking down at a pair of slippers on the step", draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fbnBolton.group.visible = true; fbnBolton.at(1.35, 0, 1.9).turn(-18).set({ legs: 'stand', mood: 'sad', look: [-0.5, -0.7], armL: POSE.down, armR: POSE.down, head: [0, 10, 0], blink: blink(t, 0.4), talk: 0, bob: Math.sin(t * 1.6) * 0.012 });
      fbnSlip.visible = true; fbnSlip.position.set(0.52, 0.21, 0.72);
      shoot(FBN.sc, V3(-1.4, 1.7, 7.6), V3(0.4, 1.3, 4.2), V3(0.75, 0.95, 1.0), V3(0.7, 0.9, 1.0), k, { ...LOOKS.night, fov: 36 }, t);
      blit();
      embers2D(t, { x: 0.32, y: 0.66, spread: 0.08, rise: 0.3, n: 8, a: 0.3 * (1 - k * 0.5), seed: 21 });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.35, dur: 0.6 }); cue(tB, 'tock', { gain: 0.3 }); }

  // ── S20 · "He carried his wife over the threshold." ──
  { const st = cut(20), tc = Wd('carried', 20);
    add({ id: 'S20', at: st, note: 'flashback, New Year morning: Bolton carries his wife in his arms through the open door', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), z = lerp(1.05, 1.95, k);
      FBD.dr.userData.setOpen(0.9); fbdSlip.visible = false;
      fbdBolton.group.visible = true; fbdBolton.at(0.05, 0.18, z).turn(0).set({ legs: 'walk', phase: lt * 6, mood: 'happy', armL: POSE.forward, armR: POSE.forward, lean: -4, blink: blink(t, 0.2), talk: 0, bob: 0 });
      fbdWife.group.visible = true; fbdWife.at(0.05, 0.42, z + 0.56); fbdWife.turn(0); fbdWife.group.rotation.set(-0.62, 0, 0.05); fbdWife.set({ legs: 'sit', mood: 'love', armL: [105, -22], armR: [105, 22], look: [0, -0.1], blink: 0, talk: 0, head: [0, -6, 0] });
      shoot(FBD.sc, V3(2.2, 1.0, 5.0), V3(1.1, 1.15, 4.3), V3(0.05, 1.3, z + 0.3), V3(0.05, 1.35, z + 0.4), k, { ...LOOKS.day, fov: 34 }, t);
      blit();
    } });
    cue(st + 0.1, 'steps', { gain: 0.4, dur: 0.9 }); cue(tc, 'heartbeat', { gain: 0.25 }); }

  // ── S21 · "The wrong way. On New Year's morning." ──
  { const st = cut(21), tw = Wd('wrong', 21) + 0.28;
    add({ id: 'S21', at: st, note: 'the moment it takes effect: his wife vanishes from his arms in a burst of embers; he is left holding air', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), gone = t >= tw;
      FBD.dr.userData.setOpen(0.9); fbdSlip.visible = false;
      fbdBolton.group.visible = true; fbdBolton.at(0.05, 0.18, 2.15).turn(0).set({ legs: 'stand', mood: gone ? 'shock' : 'happy', armL: POSE.forward, armR: POSE.forward, lean: gone ? -6 : -2, look: [0, gone ? -0.3 : 0], blink: 0, talk: 0 });
      fbdWife.group.visible = !gone;
      shoot(FBD.sc, V3(1.9, 1.2, 4.6), V3(0.8, 1.3, 3.5), V3(0.05, 1.38, 2.45), V3(0.05, 1.42, 2.45), k, { ...LOOKS.day, fov: 32 }, t);
      blit();
      embers2D(t, { x: 0.5, y: 0.52, spread: 0.16, rise: 0.42, n: 44, a: p01(t, tw, 0.15) * (0.95 - 0.5 * p01(t, tw + 0.6, 0.9)) });
      glowRing2D(lt, tw - st, { x: 0.5, y: 0.56, dur: 0.6 });
    } });
    cue(tw - 0.25, 'gulp', { gain: 0.4 }); cue(tw, 'sizzle', { gain: 0.9, dur: 0.8 }); }

  // ── S22 · "He still keeps her slippers by the door." ──
  { const st = cut(22), ts = Wd('slippers', 22);
    add({ id: 'S22', at: st, note: 'slow slide-in on the pink slippers on the step, a soft lamp pool around them', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fbnBolton.group.visible = false; fbnSlip.visible = true; fbnSlip.position.set(0.52, 0.21, 0.72); fbnSlip.rotation.y = -0.3 + Math.sin(t * 1.2) * 0.02;
      shoot(FBN.sc, V3(0.1, 0.72, 2.9), V3(0.42, 0.5, 1.9), V3(0.52, 0.3, 0.72), V3(0.52, 0.29, 0.72), k, { ...LOOKS.night, fov: 30, minD: 1.4 }, t);
      blit();
      glowRing2D(lt, ts - st, { x: 0.52, y: 0.66, dur: 0.7, col: '255,190,170' });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.3, dur: 0.5 }); cue(ts, 'sparkle', { gain: 0.3, dur: 0.8 }); }

  // ── S23 · "Nobody asks why." ──
  { const st = cut(23);
    add({ id: 'S23', at: st, note: 'tight on Mr. Bolton: he looks down, swallows, and says nothing', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fbnBolton.group.visible = true; fbnBolton.at(1.15, 0, 1.95).turn(-14).set({ legs: 'stand', mood: 'sad', look: [-0.3, -0.6], armL: POSE.down, armR: POSE.down, head: [0, 12, 0], blink: 0, talk: 0, lean: 3 });
      fbnSlip.visible = false;
      shoot(FBN.sc, V3(0.6, 1.32, 3.9), V3(0.85, 1.3, 3.5), V3(1.15, 1.38, 1.95), V3(1.15, 1.38, 1.95), k, { ...LOOKS.night, fov: 26 }, t);
      blit();
    } });
    cue(st + 0.02, 'pop', { gain: 0.25 }); }

  // ── the family van (for line 30), parked on the night street ──
  const van = new THREE.Group();
  { const body = mat({ color: '#DDE3EA', roughness: 0.4, metalness: 0.15 }), stripe = mat({ color: '#2A6FA8', roughness: 0.4 }), dk = mat({ color: '#16181D', roughness: 0.7 });
    box(2.05, 1.25, 4.7, body, 0, 1.2, 0, van, 0.12); box(2.02, 0.86, 2.9, body, 0, 2.1, -0.55, van, 0.16); box(2.06, 0.22, 4.72, stripe, 0, 1.42, 0, van, 0.05);
    box(1.8, 0.6, 0.06, mat({ color: '#7FA6C8', roughness: 0.15 }), 0, 2.15, 0.95, van, 0.04); box(1.84, 0.5, 0.06, mat({ color: '#1E2A3A' }), 0, 2.15, -2.02, van, 0.04);
    [[-0.95, 1.5], [0.95, 1.5], [-0.95, -1.45], [0.95, -1.45]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 18), dk); w.rotation.z = Math.PI / 2; w.position.set(x, 0.36, z); w.castShadow = true; van.add(w); });
    [-0.62, 0.62].forEach((x) => box(0.34, 0.2, 0.06, P.glow('#FFF2C0', 2.0), x, 0.95, 2.37, van, 0.05));
    box(0.96, 0.06, 1.9, P.alumMat(), 0, 0.52, -3.35, van, 0.03).rotation.x = 0.29;             // folded-out tail ramp
    box(0.96, 0.05, 1.92, mat({ color: '#D8A21E' }), 0, 0.56, -3.35, van, 0.02).rotation.x = 0.29;
    box(1.0, 0.72, 0.07, P.alumMat(), 0, 1.55, -2.36, van, 0.04).rotation.x = -0.2;              // lifted tailgate
    const vl = new THREE.PointLight('#FFE0A8', 8, 7, 1.8); vl.position.set(-0.4, 1.5, -2.9); van.add(vl);
  }
  van.visible = false; ST.scene.add(van);
  const stChairIn = P.makeWheelchair(); stChairIn.position.set(-2.6, 0.32, -11.2); stChairIn.visible = false; ST.scene.add(stChairIn);

  // ══════════════════════════════════════════════════════════════════════
  //  SHOTS 24–40 · "BUT ME?" — TESS, WREN, MUM, THE ONE STEP (0:47–1:25)
  // ══════════════════════════════════════════════════════════════════════
  const hideH1 = () => { h1Dad.group.visible = false; h1RampFlat.visible = false; h1Wren.group.visible = false; h1Tess.group.visible = true; h1MumChair.visible = true; h1Mum.group.visible = true; H1.door.userData.setOpen(0); };

  // ── S24 · "But me?" ──
  { const st = cut(24);
    add({ id: 'S24', at: st, note: 'hard turn to Tess in the hallway, arms crossed, one eyebrow up, looking right down the lens', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hideH1();
      h1Tess.at(-0.85, 0, -5.35).turn(0).set({ legs: 'stand', mood: 'smug', armL: POSE.cross, armR: POSE.cross, look: [0.1, 0.1], blink: 0, talk: 0, head: [0, -4, 3], lean: -2 });
      shoot(H1.sc, V3(0.5, 1.2, -1.3), V3(-0.2, 1.28, -3.4), V3(-0.85, 1.08, -5.35), V3(-0.85, 1.1, -5.35), k, { ...LOOKS.home, fov: 32, minD: 1.5 }, t);
      blit();
    } });
    cue(st + 0.02, 'pop', { gain: 0.7 }); }

  // ── S25 · "I'm Tess. I'm twelve." ──
  { const st = cut(25), tt = Wd('tess', 25);
    add({ id: 'S25', at: st, note: 'Tess close-up: a quick wave, a grin, twelve fingers-up? just a confident grin', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), wv = p01(t, tt - 0.1, 0.18) * (1 - p01(t, tt + 0.45, 0.35)); hideH1();
      h1Tess.at(-0.85, 0, -5.35).turn(0).set({ legs: 'stand', mood: wv > 0.05 ? 'grin' : 'happy', armL: POSE.hips, armR: mix2(POSE.hips, POSE.wave, wv), talk: talk(t), blink: blink(t, 0.6), look: [0, 0.1], head: [0, 4, -3 + wv * 4], bob: Math.abs(Math.sin(t * 5)) * 0.02 });
      shoot(H1.sc, V3(-0.35, 1.28, -3.2), V3(-0.62, 1.32, -3.95), V3(-0.85, 1.14, -5.35), V3(-0.85, 1.15, -5.35), k, { ...LOOKS.home, fov: 28, minD: 2.0 }, t);
      blit();
    } });
    cue(st + 0.02, 'pop', { gain: 0.5 }); }

  // ── S26 · "I've got a baby sister called Wren. She's ten months old." ──
  { const st = cut(26), tw = Wd('wren', 26);
    add({ id: 'S26', at: st, note: 'the camera slides off Tess and finds Wren at the sofa in her cream onesie and one red sock', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), p = eo(clamp(seg(t, st + 0.15, tw + 0.25))); hideH1(); h1Wren.group.visible = true;
      h1Wren.at(-2.38, 0, -3.36).turn(96).set({ legs: 'stand', mood: 'happy', look: [0.6, 0.1], armL: POSE.forward, armR: POSE.forward, blink: blink(t, 0.2), talk: 0, bob: Math.abs(Math.sin(t * 3.2)) * 0.03, head: [10 * p, -6, 0] });
      h1Wren.legs[1].children[1].material.color.set('#C8302E');
      shoot(H1.sc, V3(0.2, 1.25, -1.6), V3(-1.1, 1.0, -1.9), V3(-0.9, 1.15, -5.3), V3(-2.1, 0.78, -3.36), p, { ...LOOKS.home, fov: 34 }, t);
      blit();
    } });
    cue(st + 0.1, 'whoosh', { gain: 0.4, dur: 0.6 }); cue(tw, 'pop', { gain: 0.4 }); }

  // ── S27 · "She can pull herself up on the sofa. She just won't let go." ──
  { const st = cut(27), tl = Wd('let', 27);
    add({ id: 'S27', at: st, note: "Wren bobs up and down on the sofa edge, gripping the cushion with both hands and not letting go", draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hideH1(); h1Wren.group.visible = true;
      const up = 0.5 + 0.5 * Math.sin(lt * 4.2);
      h1Wren.at(-2.42, 0.02 + up * 0.035, -3.36).turn(96).set({ legs: 'stand', mood: up > 0.6 ? 'grin' : 'happy', look: [0.5, 0.1 + up * 0.1], armL: POSE.forward, armR: POSE.forward, blink: blink(t, 0.2), talk: 0, bob: 0.02 * up, head: [0, -4, 4 * up] });
      shoot(H1.sc, V3(-0.9, 0.95, -1.7), V3(-1.55, 0.82, -2.35), V3(-2.38, 0.68, -3.36), V3(-2.38, 0.72, -3.36), k, { ...LOOKS.home, fov: 30, focus: 1.6, minD: 2.3 }, t);
      blit();
      if (t > tl + 0.2) glowRing2D(lt, tl + 0.2 - st, { x: 0.52, y: 0.6, dur: 0.5, col: '255,210,130' });
    } });
    cue(st + 0.05, 'boing', { gain: 0.3 }); cue(st + 0.75, 'boing', { gain: 0.24 }); }

  // ── S28 · "Mum says she'll walk when she's ready." ──
  { const st = cut(28), tr = Wd('ready', 28);
    add({ id: 'S28', at: st, note: 'pan to Mum in her wheelchair by the coffee table, watching Wren with a soft smile', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), p = eo(clamp(seg(t, st + 0.1, st + 0.85))); hideH1(); h1Wren.group.visible = true;
      seatMum(h1MumChair, h1Mum, 0.55, -3.2, -24, { mood: 'happy', talk: talk(t) * p, look: [-0.6, 0.1], blink: blink(t, 0.3), head: [-16 * p, 0, 0], armL: [42, -6], armR: [42, -6], bob: 0 });
      h1Wren.at(-2.38, 0, -3.36).turn(96).set({ legs: 'stand', mood: 'happy', armL: POSE.forward, armR: POSE.forward, look: [0.6, 0], blink: 0 });
      shoot(H1.sc, V3(-1.3, 1.05, -1.2), V3(0.7, 1.18, -0.9), V3(-0.9, 0.95, -3.3), V3(0.42, 1.08, -3.25), p, { ...LOOKS.home, fov: 34 }, t);
      blit();
    } });
    cue(st + 0.1, 'whoosh', { gain: 0.35, dur: 0.7 }); cue(tr - 0.15, 'pop', { gain: 0.3 }); }

  // ── S29 · "Mum's in a wheelchair. She's been in it since I was six." ──
  { const st = cut(29);
    add({ id: 'S29', at: st, note: 'Mum close-up, hands resting on her wheels, small steady smile; the chair frame fills the frame bottom', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hideH1();
      seatMum(h1MumChair, h1Mum, 0.35, -4.1, 6, { mood: 'happy', look: [0.1, 0.1], blink: blink(t, 0.4), talk: 0, head: [0, 4, 0], armL: [28, -20], armR: [28, 20], bob: 0 });
      h1Tess.at(1.32, 0, -4.35).turn(-16).set({ legs: 'stand', mood: 'happy', armL: POSE.down, armR: POSE.down, look: [-0.3, 0], blink: blink(t, 0.2), talk: 0, bob: 0 });
      h1MumChair.userData.setRoll(0);
      shoot(H1.sc, V3(1.9, 1.3, -1.2), V3(0.95, 1.25, -2.2), V3(0.52, 1.05, -4.1), V3(0.5, 1.03, -4.1), k, { ...LOOKS.home, fov: 30 }, t);
      blit();
    } });
    cue(st + 0.05, 'tock', { gain: 0.3 }); }

  // ── S30 · "She has a van with a ramp, and wheels everywhere." ──
  { const st = cut(30), tv = Wd('van', 30);
    add({ id: 'S30', at: st, note: 'the family van parked on the street: tail ramp down, a wheelchair waiting at the top of it, headlights warm', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      stNed.group.visible = false; stLady.group.visible = false; cart.visible = false; stJog.group.visible = false; stH.group.visible = false; stRay.group.visible = false; stTaxi.visible = false; stDad.group.visible = false; stPay.visible = false; stBags.forEach((b) => (b.visible = false)); stBin.visible = false; stPiano.visible = false; stWait.group.visible = true; stWait.at(-5.3, 0, -13.2).turn(10).set({ legs: 'stand', mood: 'happy', armL: POSE.forward, armR: POSE.down, look: [0.3, 0], blink: blink(t, 0.2), talk: 0 });
      van.visible = true; van.position.set(-3.1, 0, -8.2); van.rotation.y = -0.1; stChairIn.visible = true; stChairIn.position.set(-2.35, 0.86, -11.55); stChairIn.rotation.y = 0.35;
      torch.position.set(-3.4, 2.4, -6.8); torch.intensity = 30;
      shoot(ST.scene, V3(4.3, 2.45, -19.2), V3(3.5, 2.15, -17.8), V3(-3.0, 1.1, -8.95), V3(-2.9, 1.05, -9.2), k, { ...LOOKS.night, fov: 36 }, t);
      blit();
    } });
    cue(st + 0.1, 'chug', { gain: 0.4, dur: 0.8 }); cue(tv, 'slide', { gain: 0.45, dur: 0.7 }); }

  // ── S31 · "But our front door has one step. One step is all it takes." ──
  { const st = cut(31), ts = Wd('step', 31), ta = Wd('all', 31);
    add({ id: 'S31', at: st, note: "Tess's front door from the path: the camera creeps toward the single grey step and stops dead on it", draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      van.visible = false; stChairIn.visible = false; stWait.group.visible = false;
      faMum.group.visible = false; faWren.group.visible = false; faTess.group.visible = false; faDad.group.visible = false; faRamp.visible = false; FA.dr.userData.setOpen(0); if (stBox.parent !== ST.scene) ST.scene.add(stBox); stBox.visible = false;
      shoot(FA.sc, V3(1.3, 1.15, 6.2), V3(0.5, 0.42, 2.6), V3(-0.3, 0.1, 0.86), V3(0.05, 0.14, 0.86), k, { ...LOOKS.night, fov: 34 }, t);
      blit();
      glowRing2D(lt, ts - st, { x: 0.5, y: 0.72, dur: 0.7, col: '255,150,70' });
      if (t > ta) { ctx.save(); ctx.globalAlpha = p01(t, ta, 0.15) * 0.9; ctx.textAlign = 'center'; ctx.font = '900 210px Inter'; ctx.fillStyle = '#FFD08A'; ctx.shadowColor = 'rgba(255,120,40,0.9)'; ctx.shadowBlur = 40; ctx.fillText('1', W * 0.5, H * 0.34); ctx.restore(); }
    } });
    cue(st + 0.05, 'slide', { gain: 0.3, dur: 0.9 }); cue(ts, 'thud', { gain: 0.55 }); cue(ta, 'tock', { gain: 0.5 }); }

  // ── S32 · "For Mum's chair to get out, someone has to carry it." ──
  { const st = cut(32), tc = Wd('carry', 32);
    add({ id: 'S32', at: st, note: 'inside the front door: Tess tips Mum\'s chair back on its wheels to lift it over the step — it will not go', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), strain = 0.5 + 0.5 * Math.sin(lt * 5.5); hideH1();
      seatMum(h1MumChair, h1Mum, 0.35, -7.35, 180, { mood: 'worried', look: [0, -0.3], armL: [42, -6], armR: [42, -6], talk: 0, blink: blink(t, 0.2) });
      h1MumChair.rotation.x = 0.12 + strain * 0.12; h1MumChair.position.y = 0.05 + strain * 0.1;
      h1Tess.at(0.35, 0, -8.25).turn(180).set({ legs: 'stand', mood: 'determined', lean: -14 - strain * 6, armL: POSE.forward, armR: POSE.forward, look: [0, 0.2], blink: 0, talk: 0, head: [0, 0, 0] });
      shoot(H1.sc, V3(-2.5, 1.25, -4.9), V3(-1.7, 1.15, -5.5), V3(0.35, 0.95, -7.4), V3(0.35, 0.9, -7.45), k, { ...LOOKS.home, fov: 36 }, t);
      blit();
    } });
    cue(st + 0.1, 'rumble', { gain: 0.35, dur: 1.0 }); cue(tc, 'thud', { gain: 0.5 }); }

  // ── S33 · "So every New Year's Day, Mum stays inside." ──
  { const st = cut(33);
    add({ id: 'S33', at: st, note: 'wide: Mum sits alone in the hallway facing the closed front door, lamp low', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hideH1(); h1Tess.group.visible = false;
      seatMum(h1MumChair, h1Mum, 0.25, -6.4, 172, { mood: 'sad', look: [0, -0.3], armL: [42, -6], armR: [42, -6], talk: 0, blink: blink(t, 0.4), head: [0, 6, 0] });
      shoot(H1.sc, V3(0.2, 1.5, -1.0), V3(-0.5, 1.6, 0.4), V3(0.3, 1.15, -6.6), V3(0.3, 1.05, -6.8), k, { ...LOOKS.home, fov: 38 }, t);
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.35, dur: 0.9 }); }

  // ── S34 · "All day. The whole family stays with her." ──
  { const st = cut(34);
    add({ id: 'S34', at: st, note: 'the family gathers in the lamplight: Mum in her chair, Dad on the sofa arm, Tess beside her, Wren on her feet at the sofa', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hideH1(); h1Wren.group.visible = true; h1Dad.group.visible = true;
      seatMum(h1MumChair, h1Mum, 0.75, -4.6, -28, { mood: 'happy', look: [-0.4, 0], armL: [42, -6], armR: [42, -6], talk: 0, blink: blink(t, 0.2) });
      h1Dad.at(2.1, 0, -4.9).turn(-38).set({ legs: 'stand', mood: 'happy', armL: POSE.hips, armR: POSE.cross, look: [-0.4, 0], blink: blink(t, 0.5), talk: 0, bob: 0 });
      h1Tess.at(-0.35, 0, -4.9).turn(24).set({ legs: 'stand', mood: 'happy', armL: POSE.down, armR: POSE.forward, look: [0.3, 0], blink: blink(t, 0.3), talk: 0 });
      h1Wren.at(-2.15, 0, -3.45).turn(70).set({ legs: 'stand', mood: 'grin', armL: POSE.forward, armR: POSE.forward, look: [0.4, 0], blink: 0 });
      shoot(H1.sc, V3(-1.6, 1.45, -0.4), V3(-0.3, 1.4, 0.9), V3(0.1, 1.0, -4.3), V3(0.2, 1.0, -4.4), k, { ...LOOKS.home, fov: 38 }, t);
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.35, dur: 0.9 }); }

  // ── S35 · "We play cards. We don't answer the door." ──
  { const st = cut(35), tk = Wd('answer', 35), td = Wd('door', 35);
    add({ id: 'S35', at: st, note: 'cards fanned on the coffee table; behind them the front door rattles once — nobody turns round', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), kn = t > td - 0.15 && t < td + 0.45 ? Math.sin((t - td + 0.15) * 46) * 4 * (1 - (t - td + 0.15) / 0.6) : 0; hideH1(); h1Wren.group.visible = true; h1Dad.group.visible = true;
      H1.door.position.x = 0.35 + kn * 0.012; H1.door.rotation.z = kn * 0.004;
      seatMum(h1MumChair, h1Mum, 0.85, -4.9, -32, { mood: 'determined', look: [-0.5, -0.2], armL: [62, -18], armR: [62, 18], talk: 0, blink: 0, head: [0, 14, 0] });
      h1Tess.at(-0.5, 0, -4.95).turn(28).set({ legs: 'stand', mood: 'happy', armL: [62, -18], armR: [62, 18], look: [0.3, -0.2], blink: blink(t, 0.2), talk: 0 });
      h1Dad.at(2.1, 0, -4.95).turn(-40).set({ legs: 'stand', mood: 'neutral', armL: [62, -18], armR: [62, 18], look: [-0.4, -0.2], blink: blink(t, 0.5), talk: 0 });
      h1Wren.group.visible = false; h1RampFlat.visible = false;
      shoot(H1.sc, V3(-1.9, 0.95, -2.2), V3(-1.25, 1.25, -1.5), V3(-1.72, 0.5, -3.5), V3(-0.4, 1.0, -5.6), k, { ...LOOKS.home, fov: 36 }, t);
      blit();
    } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(td, 'thud', { gain: 0.7 }); }

  // ── S36 · ""It's one day," she says. "I'm not losing my chair."" ──
  { const st = cut(36), tn = Wd('not', 36);
    add({ id: 'S36', at: st, note: 'Mum close-up, chin up, cards in her hands, perfectly calm — on "not losing my chair" she taps the push-handle', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), tap = t > tn + 0.3 ? Math.abs(Math.sin((t - tn) * 7)) * 0.25 : 0; hideH1();
      H1.door.position.x = 0.35; H1.door.rotation.z = 0;
      seatMum(h1MumChair, h1Mum, 0.35, -4.6, 2, { mood: 'determined', look: [0, 0.05], armL: [62, -18], armR: [62, 18 + tap * 10], talk: talk(t), blink: blink(t, 0.3), head: [0, 2, 0], lean: 3 });
      shoot(H1.sc, V3(1.25, 1.28, -1.6), V3(0.72, 1.3, -2.7), V3(0.35, 1.1, -4.6), V3(0.35, 1.12, -4.6), k, { ...LOOKS.home, fov: 28, minD: 2.0 }, t);
      blit();
    } });
    cue(st + 0.05, 'pop', { gain: 0.4 }); cue(tn + 0.4, 'tock', { gain: 0.45 }); }

  // ── S37 · "I used to think it was silly." ──
  { const st = cut(37);
    add({ id: 'S37', at: st, note: 'Tess by the sofa, arms crossed, guilty little shrug and a look up at the ceiling', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hideH1(); h1Wren.group.visible = false;
      h1Tess.at(-1.75, 0, -4.55).turn(18).set({ legs: 'stand', mood: 'worried', armL: POSE.cross, armR: POSE.cross, look: [0.2, 0.5], blink: blink(t, 0.4), talk: 0, head: [0, -8, 6], lean: -4, bob: 0 });
      shoot(H1.sc, V3(0.6, 1.3, -2.3), V3(-0.2, 1.2, -3.1), V3(-1.75, 1.08, -4.55), V3(-1.75, 1.12, -4.55), k, { ...LOOKS.home, fov: 32, minD: 1.5 }, t);
      blit();
    } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); }

  // ── S38 · "Dad even bought a ramp for that step two years ago. He never fitted it." ──
  { const st = cut(38), tb = Wd('bought', 38), tn = Wd('never', 38);
    add({ id: 'S38', at: st, note: 'Dad proudly holds up the folding aluminium ramp (mustard side rails, price sticker); on "never fitted it" he shrugs and lets it lean against the wall', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), sh = eo(clamp(seg(t, tn, tn + 0.4))); hideH1(); h1Dad.group.visible = true;
      h1Dad.at(1.75, 0, -4.7).turn(-22).set({ legs: 'stand', mood: sh > 0.3 ? 'worried' : 'grin', armL: mix2(POSE.forward, POSE.shrug, sh), armR: mix2(POSE.forward, POSE.shrug, sh), look: [-0.3, 0], blink: blink(t, 0.3), talk: 0, head: [0, 0, sh * -8], lean: sh * -3 });
      h1RampFlat.visible = true; h1RampFlat.position.set(1.35 - sh * 0.1, 1.12 - sh * 0.62, -4.15 + sh * 0.25); h1RampFlat.rotation.set(0, -0.35, sh * 1.36); h1RampFlat.scale.setScalar(0.92);
      h1Mum.group.visible = false; h1MumChair.visible = false; h1Tess.group.visible = false;
      shoot(H1.sc, V3(3.1, 1.35, -1.4), V3(2.6, 1.25, -2.4), V3(1.7, 1.0, -4.4), V3(1.7, 0.95, -4.5), k, { ...LOOKS.home, fov: 34, minD: 2.2 }, t);
      blit();
    } });
    cue(st + 0.05, 'slide', { gain: 0.4, dur: 0.6 }); cue(tn + 0.2, 'plop', { gain: 0.5 }); }

  // ── S39 · "This year, Dad was driving his taxi. Double pay on New Year's Day." ──
  { const st = cut(39), tp = Wd('double', 39);
    add({ id: 'S39', at: st, note: 'the yellow taxi at the kerb, headlights on; Dad leans on the door holding a hand-painted DOUBLE PAY sign', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      stNed.group.visible = false; stLady.group.visible = false; cart.visible = false; stJog.group.visible = false; stH.group.visible = false; stRay.group.visible = false; stBags.forEach((b) => (b.visible = false)); stBin.visible = false; stPiano.visible = false; stWait.group.visible = false; van.visible = false; stChairIn.visible = false;
      stTaxi.visible = true; stTaxi.position.set(-2.6, 0, -9.2); stTaxi.rotation.y = 0.16;
      stDad.group.visible = true; stDad.at(-3.95, 0, -8.35).turn(22).set({ legs: 'stand', mood: t > tp ? 'grin' : 'happy', armL: POSE.hips, armR: mix2(POSE.down, POSE.up, 1), talk: 0, blink: blink(t, 0.2), bob: Math.abs(Math.sin(t * 5)) * 0.03 });
      stPay.visible = true; stPay.position.set(-3.52, 1.78 + Math.sin(lt * 4) * 0.03, -8.05); stPay.rotation.y = 0.24; stPay.scale.setScalar(t > tp ? 1 + 0.1 * Math.sin(clamp((t - tp) / 0.25) * Math.PI) : 1);
      torch.position.set(-2.6, 1.6, -6.2); torch.intensity = 34;
      shoot(ST.scene, V3(1.4, 1.35, -3.4), V3(-0.4, 1.2, -4.6), V3(-2.9, 1.15, -8.7), V3(-3.3, 1.2, -8.4), k, { ...LOOKS.night, fov: 36 }, t);
      blit();
      if (t > tp) glowRing2D(lt, tp - st, { x: 0.42, y: 0.32, dur: 0.5, col: '255,215,110' });
    } });
    cue(st + 0.1, 'chug', { gain: 0.45, dur: 0.9 }); cue(tp, 'ding', { gain: 0.4 }); }

  // ── S40 · "So it was just Mum, Wren, and me." ──
  { const st = cut(40);
    add({ id: 'S40', at: st, note: 'three of them in the warm hallway: Mum in her chair, Tess standing close, Wren on her feet by the sofa; the lamps glow amber', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)); hideH1(); h1Wren.group.visible = true; h1Dad.group.visible = false;
      seatMum(h1MumChair, h1Mum, 0.55, -4.7, -20, { mood: 'happy', look: [-0.3, 0], armL: [42, -6], armR: [42, -6], talk: 0, blink: blink(t, 0.2) });
      h1Tess.at(-0.55, 0, -4.85).turn(20).set({ legs: 'stand', mood: 'happy', armL: POSE.down, armR: POSE.forward, look: [0.3, 0], blink: blink(t, 0.4), talk: 0 });
      h1Wren.at(-2.2, 0, -3.45).turn(75).set({ legs: 'stand', mood: 'happy', armL: POSE.forward, armR: POSE.forward, look: [0.4, 0], blink: 0 });
      shoot(H1.sc, V3(-1.1, 1.42, -0.2), V3(-0.5, 1.36, -1.5), V3(-0.1, 1.0, -4.3), V3(-0.15, 1.0, -4.35), k, { ...LOOKS.home, fov: 37 }, t);
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.35, dur: 0.9 }); }

  // ══════════════════════════════════════════════════════════════════════
  //  SHOTS 41–74 · "TEN TO MIDNIGHT" — THE BOILER, THE SMOKE, THE RAMP (1:25–2:24)
  // ══════════════════════════════════════════════════════════════════════
  // extra fire-night props
  const h2RampWall = P.makeRamp({ len: 1.35, w: 0.94, slope: 0.05 }); h2RampWall.position.set(2.52, 0.02, H2.B + 0.2); h2RampWall.rotation.x = -1.05; H2.sc.add(h2RampWall);
  const medKit = new THREE.Group(); box(0.56, 0.38, 0.26, '#C8302E', 0, 0.19, 0, medKit, 0.05); box(0.2, 0.06, 0.02, '#FFFFFF', 0, 0.22, 0.14, medKit, 0.01); box(0.06, 0.2, 0.02, '#FFFFFF', 0, 0.22, 0.14, medKit, 0.01); box(0.3, 0.05, 0.04, '#221712', 0, 0.4, 0, medKit, 0.02);
  // H2 defaults: door open, everything off unless a shot turns it on
  const fireHide = (boil = 1.2, dk = '11:50') => {
    H2.door.userData.setOpen(1); H2.dclock.userData.setText(dk); H2.clock.userData.set(11, parseInt(dk.split(':')[1], 10));
    H2.boiler.position.x = 3.52; H2.boiler.rotation.z = 0;
    H2.boiler.userData.flame.emissiveIntensity = boil; H2.bLight.intensity = 5 + boil * 6; H2.bLight.color.set('#FF7A2A');
    h2Tess.group.visible = false; h2Wren.group.visible = false; h2Mum.group.visible = false; h2Chair.visible = false; h2Pete.group.visible = false; h2Jo.group.visible = false; h2Phone.visible = false; h2Ramp.visible = false; h2RampWall.visible = true;
    h2Mum.group.rotation.x = 0; h2Mum.group.position.y = 0;
  };
  const h2BoilerJig = (k) => { H2.boiler.position.x = 3.52 + Math.sin(k * 46) * 0.018 * k; H2.boiler.rotation.z = Math.sin(k * 38) * 0.03 * k; };
  const standPete = (x, z, deg, st, inScene = 'H2') => { if (inScene === 'H2' && h2Pete.group.parent !== H2.sc) H2.sc.add(h2Pete.group); if (inScene === 'FA' && h2Pete.group.parent !== FA.sc) FA.sc.add(h2Pete.group); h2Pete.group.visible = true; h2Pete.at(x, 0, z).turn(deg).set(st); };
  const standJo = (x, z, deg, st, inScene = 'H2') => { if (inScene === 'H2' && h2Jo.group.parent !== H2.sc) H2.sc.add(h2Jo.group); if (inScene === 'FA' && h2Jo.group.parent !== FA.sc) FA.sc.add(h2Jo.group); h2Jo.group.visible = true; h2Jo.at(x, 0, z).turn(deg).set(st); };
  const layMum = (x, z, deg, extra = {}) => { h2Mum.group.visible = true; h2Mum.group.rotation.set(-0.52, deg * D2R, 0); h2Mum.group.position.set(x, 0.04, z); h2Mum.set({ legs: 'sit', mood: 'determined', talk: 0, blink: 0, look: [0, 0.2], armL: [60, -30], armR: [60, 30], head: [0, -22, 0], ...extra }); };

  // ── S41 · "Ten to midnight, the boiler made a sound. Like a cough." ──
  { const st = cut(41), tc = Wd('cough', 41);
    add({ id: 'S41', at: st, note: 'the kitchen boiler at 11:50: the flame window stutters, the pressure needle jumps, a thin wisp of smoke escapes', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), cough = t > tc - 0.12 && t < tc + 0.5 ? Math.exp(-(t - tc + 0.12) * 4) : 0;
      fireHide(0.8 + 0.4 * cough, '11:50'); h2BoilerJig(cough);
      H2.boiler.userData.flame.emissiveIntensity = 0.35 + 0.8 * flick(t, 2.2) * (0.55 + cough);
      H2.bLight.intensity = 0.5 + 1.3 * cough * flick(t, 3);
      H2.boiler.userData.needle.rotation.z = 0.6 + Math.sin(t * 9) * 0.25 * (0.3 + cough);
      shoot(H2.sc, V3(-0.9, 1.4, -3.2), V3(1.25, 1.3, -5.3), V3(3.15, 1.12, -6.55), V3(3.15, 1.12, -6.55), k, { ...LOOKS.fire, fov: 33 }, t);
      blit();
      smoke2D(t, { low: 0.7, dens: 0.1 + 0.28 * p01(t, tc - 0.1, 0.6), tint: '150,156,166', seed: 2 });
      embers2D(t, { x: 0.78, y: 0.7, spread: 0.1, rise: 0.2, n: 10, a: cough });
    } });
    cue(st + 0.1, 'rumble', { gain: 0.45, dur: 1.6 }); cue(tc - 0.1, 'gulp', { gain: 0.55 }); }

  // ── S42 · "Then a bang." ──
  { const st = cut(42), tb = Wd('bang', 42) - 0.1;
    add({ id: 'S42', at: st, note: 'BANG: the boiler housing kicks, white-orange light flashes across the kitchen tiles, the gauge needle slams over', draw(lt, d, t, blit) {
      const bt = Math.max(0, t - tb), hit = t >= tb ? Math.exp(-bt * 7) : 0, k = clamp(lt / d);
      fireHide(0.9, '11:50'); h2BoilerJig(hit * 2.2);
      H2.boiler.userData.flame.emissiveIntensity = 0.45 + 1.1 * hit + 0.5 * flick(t, 3.2);
      H2.bLight.intensity = 0.7 + 4.5 * hit; H2.bLight.color.set('#FFB05A').lerp(C3('#FF6A2A'), 0.5 + 0.5 * hit);
      H2.boiler.userData.needle.rotation.z = 0.7 + hit * 1.5;
      const sh = hit * Math.sin(lt * 70) * 0.07;
      shoot(H2.sc, V3(1.45, 1.25, -4.6), V3(2.1, 1.2, -5.3), V3(3.3, 1.05, -6.55), V3(3.3, 1.05, -6.55), eo(k), { ...LOOKS.fire, fov: 36 }, t, sh);
      blit();
      if (hit > 0.02) { ctx.fillStyle = `rgba(255,190,110,${hit * 0.16})`; ctx.fillRect(0, 0, W, H); }
      smoke2D(t, { low: 0.5, dens: 0.3 + 0.2 * p01(t, tb, 0.5), tint: '140,146,158', seed: 4 });
      embers2D(t, { x: 0.7, y: 0.62, spread: 0.34, rise: 0.5, n: 46, a: hit });
    } });
    cue(st + 0.02, 'sizzle', { gain: 0.5, dur: 0.4 }); cue(tb, 'slam', { gain: 0.95 }); }

  // ── S43 · "Then the hall was full of smoke." ──
  { const st = cut(43);
    add({ id: 'S43', at: st, note: 'wide hallway: grey smoke pours from the kitchen side and fills the upper hall; Tess, Wren and Mum freeze', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fireHide(2.4, '11:52');
      H2.boiler.userData.flame.emissiveIntensity = 2.2 + 1.8 * flick(t, 2.6); H2.bLight.intensity = 26 * flick(t, 2.4);
      seatMum(h2Chair, h2Mum, 0.95, -5.7, -18, { mood: 'scared', look: [0.5, 0.2], blink: 0, talk: 0, head: [16, -18, 0], armL: [42, -6], armR: [42, -6] });
      h2Tess.group.visible = true; h2Tess.at(-0.35, 0, -5.0).turn(10).set({ legs: 'stand', mood: 'scared', armL: [150, -28], armR: [40, 30], look: [0.3, 0.4], blink: 0, talk: 0, lean: -4, head: [0, 12, 0] });
      h2Wren.group.visible = true; h2Wren.at(-2.25, 0, -3.62).turn(86).set({ legs: 'stand', mood: 'scared', look: [0.4, 0.3], armL: POSE.forward, armR: POSE.forward, blink: 0, tears: 0 });
      H2.lamp.intensity = 15;
      shoot(H2.sc, V3(-1.2, 1.6, 0.9), V3(-0.7, 1.35, -1.1), V3(0.35, 1.35, -6.6), V3(0.35, 1.2, -6.2), k, { ...LOOKS.fire, fov: 38 }, t);
      blit();
      smoke2D(t, { low: 0.16, dens: 0.5 + 0.14 * p01(lt, 0, d * 0.6), tint: '168,174,186', seed: 6 });
      embers2D(t, { x: 0.74, y: 0.56, spread: 0.2, rise: 0.34, n: 20, a: 0.7 });
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.55, dur: 0.9 }); cue(st + 0.4, 'gulp', { gain: 0.35 }); }

  // ── S44 · "I called the emergency line. They said, 'Stay on the line. We're coming.'" ──
  { const st = cut(44), ts = Wd('stay', 44), tc = Wd('coming', 44);
    add({ id: 'S44', at: st, note: 'Tess clamps her phone to her ear, eyes on the smoke, talking fast; the screen lights her cheek cyan', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fireHide(2.0, '11:53'); H2.boiler.userData.flame.emissiveIntensity = 2.0 + 1.6 * flick(t, 2.4); H2.bLight.intensity = 22 * flick(t, 2.2); H2.lamp.intensity = 14;
      h2Tess.group.visible = true; h2Tess.at(-0.55, 0, -4.9).turn(12).set({ legs: 'stand', mood: 'worried', armL: POSE.down, armR: POSE.phone, look: [0.25, 0.15], blink: blink(t, 0.3), talk: talk(t), head: [0, 8, -6], lean: 3, bob: Math.sin(t * 9) * 0.008 });
      h2Phone.visible = true; const hr = h2Tess.arms[1].userData.hand; if (h2Phone.parent !== hr) { hr.add(h2Phone); h2Phone.position.set(0, -0.04, 0.05); h2Phone.scale.setScalar(3.3); h2Phone.rotation.set(0, 0, 0.3); }
      shoot(H2.sc, V3(1.3, 1.3, -2.2), V3(0.55, 1.28, -3.2), V3(-0.55, 1.18, -4.9), V3(-0.55, 1.22, -4.9), k, { ...LOOKS.fire, fov: 31 }, t);
      blit();
      smoke2D(t, { low: 0.28, dens: 0.34, tint: '170,176,188', seed: 7 });
      if (t > ts && t < tc + 0.2) glowRing2D(lt, ts - st, { x: 0.58, y: 0.44, dur: 0.5, col: '120,215,250' });
    } });
    cue(st + 0.12, 'tock', { gain: 0.5 }); cue(ts - 0.05, 'ding', { gain: 0.3 }); cue(tc, 'pop', { gain: 0.35 }); }

  // ── S45 · "Mum tried to stand." ──
  { const st = cut(45);
    add({ id: 'S45', at: st, note: 'Mum heaves herself up out of her chair, both hands on the armrests, jaw set', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), up = 0.5 + 0.5 * Math.sin(lt * 3.2);
      fireHide(2.0, '11:53'); H2.bLight.intensity = 20 * flick(t, 2.2); H2.lamp.intensity = 13;
      h2Chair.visible = true; h2Chair.position.set(1.05, 0, -5.1); h2Chair.rotation.set(0, -0.25, 0.05); h2Chair.userData.setRoll(0);
      h2Mum.group.visible = true; h2Mum.group.rotation.set(0, -0.18, 0); h2Mum.at(0.62, 0, -4.72 + up * 0.04).turn(-10).set({ legs: 'stand', mood: 'determined', lean: 22 + up * 8, armL: [70, -16], armR: [70, 16], look: [0.2, 0.1], blink: bio(t), talk: 0, head: [0, 8, 0] });
      shoot(H2.sc, V3(-0.75, 1.25, -0.75), V3(-0.35, 1.15, -1.35), V3(0.62, 0.92, -4.9), V3(0.62, 0.92, -4.9), k, { ...LOOKS.fire, fov: 36 }, t);
      blit();
      smoke2D(t, { low: 0.44, dens: 0.36, tint: '162,168,180', seed: 8 });
    } });
    cue(st + 0.05, 'rumble', { gain: 0.3, dur: 0.8 }); cue(Wd('stand', 45) - 0.05, 'pop', { gain: 0.3 }); }

  // ── S46 · "She made it two steps. Then her legs folded." ──
  { const st = cut(46), tf = Wd('folded', 46);
    add({ id: 'S46', at: st, note: 'two staggering steps from the chair — then Mum\'s knees give and she drops to the hallway floor', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), fall = eo(clamp(seg(t, tf - 0.15, tf + 0.35)));
      fireHide(2.0, '11:54'); H2.bLight.intensity = 20 * flick(t, 2.2); H2.lamp.intensity = 13;
      h2Chair.visible = true; h2Chair.position.set(1.3, 0, -5.5); h2Chair.rotation.set(0, -0.3, 0.08); h2Chair.userData.setRoll(0);
      h2Mum.group.visible = true;
      const wz = lerp(-4.6, -4.1, eo(clamp(lt / 1.2)));
      h2Mum.at(lerp(0.78, 0.35, clamp(lt / 1.2)), 0.04 * fall, wz).turn(-6 + 12 * fall);
      h2Mum.group.rotation.set(-0.52 * fall, (-6 + 12 * fall) * D2R, fall * 0.08);
      h2Mum.set({ legs: fall > 0.6 ? 'sit' : 'walk', phase: lt * 7, mood: fall > 0.2 ? 'scared' : 'determined', lean: 16 * (1 - fall), armL: fall > 0.3 ? [60, -40] : [30, 30], armR: fall > 0.3 ? [60, 40] : [30, -30], look: [0, 0.2], blink: 0, talk: 0 });
      const sh = fall > 0 && fall < 1 ? 0.02 : 0;
      shoot(H2.sc, V3(-0.5, 1.3, -0.5), V3(-0.2, 1.05, -1.1), V3(0.62, 0.95, -4.7), V3(0.3, 0.5, -4.15), k, { ...LOOKS.fire, fov: 36 }, t, sh);
      blit();
      smoke2D(t, { low: 0.46, dens: 0.4, tint: '158,164,176', seed: 9 });
    } });
    cue(st + 0.1, 'steps', { gain: 0.4, dur: 0.6 }); cue(tf + 0.2, 'thud', { gain: 0.75 }); }

  // ── S47 · "I couldn't lift her." ──
  { const st = cut(47), tl = Wd('lift', 47);
    add({ id: 'S47', at: st, note: 'Tess crouches and hauls at Mum under the arms — Mum does not move; Tess\'s arms shake with effort', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), strain = Math.sin(lt * 11);
      fireHide(2.0, '11:54'); H2.bLight.intensity = 20 * flick(t, 2.2); H2.lamp.intensity = 13;
      h2Chair.visible = true; h2Chair.position.set(1.4, 0, -5.4); h2Chair.rotation.set(0, -0.3, 0.08);
      layMum(0.25, -4.55, 14, { mood: 'worried', armL: [95, -34], armR: [95, 34], look: [0, 0.2] });
      h2Tess.group.visible = true; h2Tess.at(0.2, 0, -3.85).turn(10).set({ legs: 'stand', mood: 'cry', lean: 34 + strain * 3, armL: [96, -12], armR: [96, 12], look: [0, 0.3], blink: 0, talk: 0, tears: 1, tearPh: lt * 1.3, head: [0, 0, 0] });
      shoot(H2.sc, V3(0.35, 1.25, -0.7), V3(0.3, 1.05, -1.3), V3(0.23, 0.62, -4.15), V3(0.23, 0.6, -4.1), k, { ...LOOKS.fire, fov: 34 }, t);
      blit();
      smoke2D(t, { low: 0.42, dens: 0.5, tint: '152,158,170', seed: 10 });
    } });
    cue(st + 0.05, 'gulp', { gain: 0.4 }); cue(tl, 'thud', { gain: 0.45 }); }

  // ── S48 · "The smoke came down low, over the rug." ──
  { const st = cut(48);
    add({ id: 'S48', at: st, note: 'floor-level tracking shot along the red runner: grey smoke rolls over the rug towards the lens', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fireHide(1.8, '11:55'); H2.bLight.intensity = 16 * flick(t, 2.0); H2.lamp.intensity = 10;
      h2Chair.visible = true; h2Chair.position.set(1.5, 0, -5.4); h2Chair.rotation.set(0, -0.3, 0.08);
      layMum(0.25, -4.75, 14, { mood: 'worried', armL: [95, -34], armR: [95, 34] });
      h2Tess.group.visible = true; h2Tess.at(0.0, 0, -3.9).turn(14).set({ legs: 'stand', mood: 'cry', lean: 30, armL: [92, -10], armR: [92, 10], look: [0, 0.4], blink: 0, talk: 0, tears: 1, tearPh: lt * 1.2 });
      shoot(H2.sc, V3(-0.5, 0.72, -0.7), V3(0.05, 0.66, -1.4), V3(0.25, 0.62, -4.55), V3(0.25, 0.62, -4.55), k, { ...LOOKS.fire, fov: 36, minD: 4.0 }, t);
      blit();
      smoke2D(t, { low: 0.38, dens: 0.72 + 0.12 * k, tint: '148,154,166', seed: 11 });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5, dur: 1.0 }); }

  // ── S49 · "Over Wren." ──
  { const st = cut(49), tw = Wd('wren', 49);
    add({ id: 'S49', at: st, note: 'Wren at the sofa edge, gripping the cushion, looking up as the smoke rolls down over her head', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fireHide(1.7, '11:55'); H2.bLight.intensity = 14 * flick(t, 2.0); H2.lamp.intensity = 10;
      h2Wren.group.visible = true; h2Wren.at(-2.4, 0.02, -3.38).turn(88).set({ legs: 'stand', mood: 'scared', look: [0.3, 0.8], armL: POSE.forward, armR: POSE.forward, blink: 0, talk: 0, tears: 1, tearPh: lt * 1.1, head: [16, -4, 0], bob: 0.015 });
      shoot(H2.sc, V3(-1.25, 0.98, -1.5), V3(-1.65, 0.9, -2.1), V3(-2.38, 0.58, -3.38), V3(-2.38, 0.62, -3.38), k, { ...LOOKS.fire, fov: 31, minD: 2.05 }, t);
      blit();
      smoke2D(t, { low: 0.36 + 0.1 * k, dens: 0.66, tint: '150,156,168', seed: 12 });
      embers2D(t, { x: 0.3, y: 0.5, spread: 0.2, rise: 0.3, n: 12, a: 0.5 });
    } });
    cue(st + 0.05, 'gulp', { gain: 0.5 }); cue(tw + 0.2, 'heartbeat', { gain: 0.35 }); }

  // ── S50 · "A bang on the door. Two paramedics." ──
  { const st = cut(50), tb = Wd('bang', 50);
    add({ id: 'S50', at: st, note: 'outside: two paramedics in green and hi-vis hammer on the teal front door; smoke seeps from the lit windows', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), hit = t > tb ? Math.exp(-(t - tb) * 6) : 0, kn = t > tb - 0.05 ? Math.abs(Math.sin((t - tb) * 22)) : 0;
      faMum.group.visible = false; faWren.group.visible = false; faTess.group.visible = false; faDad.group.visible = false; faRamp.visible = false; FA.dr.userData.setOpen(0);
      FA.dr.position.x = Math.sin(lt * 60) * hit * 0.02;
      if (medKit.parent !== FA.sc) FA.sc.add(medKit); medKit.visible = true;
      standPete(0.12, 1.55, 6, { legs: 'stand', mood: 'determined', lean: 8, armL: mix2(POSE.down, POSE.down, 1), armR: [150 - kn * 40, 4], look: [0, 0.1], blink: 0, talk: 0 }, 'FA');
      standJo(1.08, 1.72, -10, { legs: 'stand', mood: 'determined', armL: POSE.down, armR: [20, 8], look: [-0.2, 0], blink: 0, talk: 0 }, 'FA');
      medKit.position.set(1.95, 0.0, 1.95); medKit.rotation.y = -0.35;
      shoot(FA.sc, V3(-3.4, 1.62, 2.45), V3(-2.75, 1.48, 2.15), V3(0.55, 1.12, 1.5), V3(0.55, 1.12, 1.5), k, { ...LOOKS.fire, fov: 40, exposure: 1.26, bloom: 0.26 }, t, hit * 0.05);
      blit();
      smoke2D(t, { low: 0.25, dens: 0.22, tint: '120,126,140', seed: 14 });
      if (hit > 0.05) glowRing2D(lt, tb - st, { x: 0.42, y: 0.56, dur: 0.4, col: '255,200,120' });
    } });
    cue(st + 0.05, 'steps', { gain: 0.4, dur: 0.5 }); cue(tb, 'thud', { gain: 0.9 }); cue(tb + 0.22, 'slam', { gain: 0.7 }); }

  // ── S51 · "'Fire's in the kitchen,' one said. 'We need to move you.'" ──
  { const st = cut(51), tm = Wd('move', 51);
    add({ id: 'S51', at: st, note: 'the door swings in: Paramedic Pete fills the doorway, one hand out — behind him Jo; smoke and orange glow come from the kitchen', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fireHide(2.4, '11:56'); H2.bLight.intensity = 26 * flick(t, 2.3); H2.lamp.intensity = 12; H2.door.userData.setOpen(lerp(0.55, 0.95, eo(clamp(lt / 0.5))));
      standPete(0.1, -7.95, 4, { legs: 'walk', phase: 2, mood: 'determined', armL: POSE.down, armR: [70 + Math.sin(t * 4) * 12, 8], look: [0, 0.1], blink: blink(t, 0.2), talk: talk(t) });
      standJo(1.45, -8.15, -8, { legs: 'stand', mood: 'determined', armL: [20, 10], armR: [30, 12], look: [-0.2, 0.1], blink: blink(t, 0.6), talk: 0 });
      h2Tess.group.visible = true; h2Tess.at(-1.15, 0, -5.1).turn(36).set({ legs: 'stand', mood: 'worried', armL: POSE.down, armR: POSE.point, look: [0.5, 0], blink: 0, talk: 0 });
      layMum(0.55, -4.15, 16, { mood: 'worried' });
      shoot(H2.sc, V3(-1.55, 1.5, -1.6), V3(-0.9, 1.35, -2.8), V3(0.2, 1.18, -7.6), V3(0.15, 1.15, -7.6), k, { ...LOOKS.fire, fov: 36 }, t);
      blit();
      smoke2D(t, { low: 0.3, dens: 0.36, tint: '160,166,178', seed: 15 });
      if (t > tm) glowRing2D(lt, tm - st, { x: 0.42, y: 0.4, dur: 0.5, col: '255,170,90' });
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.55, dur: 0.6 }); cue(tm, 'pop', { gain: 0.4 }); }

  // ── S52 · "One knelt down and reached for Wren." ──
  { const st = cut(52), tr = Wd('reached', 52);
    add({ id: 'S52', at: st, note: 'by the sofa Pete drops to one knee and holds both hands out to Wren; Tess whips round in the foreground', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), reach = eo(clamp(seg(t, st + 0.1, tr + 0.2)));
      fireHide(1.8, '11:56'); H2.bLight.intensity = 16 * flick(t, 2.0); H2.lamp.intensity = 12;
      h2Wren.group.visible = true; h2Wren.at(-2.42, 0.02, -3.38).turn(86).set({ legs: 'stand', mood: 'scared', look: [0.3, 0.7], armL: POSE.forward, armR: POSE.forward, blink: 0, tears: 1, tearPh: lt, head: [10, -4, 0] });
      standPete(-1.55, -3.55, 70, { legs: 'stand', mood: 'worried', lean: 26, armL: mix2(POSE.down, POSE.forward, reach), armR: mix2(POSE.down, POSE.forward, reach), look: [0.2, 0.1], blink: 0, talk: 0, head: [0, 6, 0], bob: 0.03 * (1 - reach) });
      h2Tess.group.visible = true; h2Tess.at(-0.75, 0, -4.2).turn(-30).set({ legs: 'stand', mood: 'shock', armL: [40, 30], armR: [60, 20], look: [-0.6, -0.1], blink: 0, talk: 0, lean: 6 });
      shoot(H2.sc, V3(-2.9, 1.05, -1.35), V3(-2.35, 0.92, -2.0), V3(-1.95, 0.72, -3.45), V3(-1.95, 0.68, -3.45), k, { ...LOOKS.fire, fov: 34 }, t);
      blit();
      smoke2D(t, { low: 0.42, dens: 0.46, tint: '156,162,174', seed: 16 });
    } });
    cue(st + 0.05, 'steps', { gain: 0.4, dur: 0.5 }); cue(tr - 0.1, 'whoosh', { gain: 0.35, dur: 0.4 }); }

  // ── S53 · "'Don't carry her!' I shouted." ──
  { const st = cut(53), td = Wd("don't", 53);
    add({ id: 'S53', at: st, note: 'Tess fills the frame, one arm thrown out, eyes blazing — her shout lands like a slap', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), sh = t > td && t < td + 0.3 ? Math.sin((t - td) * 60) * 0.03 * (1 - (t - td) / 0.3) : 0;
      fireHide(1.8, '11:57'); H2.bLight.intensity = 16 * flick(t, 2.0); H2.lamp.intensity = 12;
      h2Wren.group.visible = true; h2Wren.at(-2.42, 0, -3.45).turn(86).set({ legs: 'stand', mood: 'scared', armL: POSE.forward, armR: POSE.forward, look: [0.5, 0.2], blink: 0 });
      h2Tess.group.visible = true; h2Tess.at(-0.75, 0, -4.2).turn(-12).set({ legs: 'stand', mood: 'angry', talk: talk(t), armL: [40, 36], armR: mix2([60, 20], POSE.forward, pop(t, td - 0.05, 0.2)), look: [-0.1, 0.1], blink: 0, lean: 10, head: [0, 0, 0], bob: 0 });
      shoot(H2.sc, V3(0.35, 1.28, -2.35), V3(-0.15, 1.3, -3.05), V3(-0.75, 1.17, -4.2), V3(-0.75, 1.18, -4.2), k, { ...LOOKS.fire, fov: 29 }, t, sh);
      blit();
      smoke2D(t, { low: 0.2, dens: 0.24, tint: '160,166,178', seed: 17 });
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.4, dur: 0.35 }); cue(td, 'slam', { gain: 0.45 }); }

  // ── S54 · "'She's a baby,' he said." ──
  { const st = cut(54), tb = Wd('baby', 54);
    add({ id: 'S54', at: st, note: 'Pete, half-kneeling, hands open — baffled, a little defensive, glancing back at Tess', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fireHide(1.8, '11:57'); H2.bLight.intensity = 16 * flick(t, 2.0); H2.lamp.intensity = 12;
      h2Wren.group.visible = true; h2Wren.at(-2.42, 0, -3.6).turn(86).set({ legs: 'stand', mood: 'scared', armL: POSE.forward, armR: POSE.forward, blink: 0 });
      standPete(-1.5, -3.5, 62, { legs: 'stand', mood: 'worried', lean: 22, armL: [58, 24], armR: [58, 24], look: [0.4, 0.1], blink: blink(t, 0.2), talk: talk(t), head: [0, 16, 0], bob: 0.02 });
      shoot(H2.sc, V3(-0.2, 1.16, -1.55), V3(-0.5, 1.1, -1.95), V3(-1.5, 0.94, -3.55), V3(-1.5, 0.94, -3.55), k, { ...LOOKS.fire, fov: 34, minD: 3.5 }, t);
      blit();
      smoke2D(t, { low: 0.34, dens: 0.36, tint: '156,162,174', seed: 18 });
      if (t > tb) glowRing2D(lt, tb - st, { x: 0.5, y: 0.42, dur: 0.45, col: '255,200,120' });
    } });
    cue(st + 0.02, 'pop', { gain: 0.3 }); cue(tb, 'pop', { gain: 0.45 }); }

  // ── S55 · "'Anything carried out today doesn't come back.'" (music dip) ──
  { const st = cut(55), tc = Wd('carried', 55), tb = Wd('back', 55);
    add({ id: 'S55', at: st, note: 'two-shot by the sofa: Tess, chin up, explains the rule to Pete — Wren between them; the ember glow breathes on "carried out"', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), ember = 0.5 + 0.5 * Math.sin(clamp((t - tc) / (tb - tc)) * Math.PI);
      fireHide(1.8, '11:58'); H2.bLight.intensity = 14 * flick(t, 2.0) + 20 * ember; H2.bLight.color.set('#FF7A2A').lerp(C3('#FF9A4A'), ember); H2.lamp.intensity = 10 + 6 * ember;
      h2Wren.group.visible = true; h2Wren.at(-2.3, 0, -3.5).turn(80).set({ legs: 'stand', mood: 'scared', look: [0.2, 0.3], armL: POSE.forward, armR: POSE.forward, blink: blink(t, 0.4), tears: 1, tearPh: lt });
      h2Tess.group.visible = true; h2Tess.at(-1.25, 0, -4.55).turn(30).set({ legs: 'stand', mood: 'determined', talk: talk(t), armL: POSE.down, armR: [78 + Math.sin(t * 3) * 6, 14], look: [0.3, 0.1], blink: blink(t, 0.2), lean: 5, head: [0, 14, 0] });
      standPete(-0.15, -5.05, -30, { legs: 'stand', mood: 'worried', armL: [30, 20], armR: [30, 20], look: [-0.5, 0.1], blink: blink(t, 0.5), talk: 0, lean: 4, head: [0, -14, 0] });
      shoot(H2.sc, V3(-2.55, 1.22, -1.55), V3(-1.95, 1.12, -2.35), V3(-0.95, 0.95, -4.3), V3(-0.95, 0.95, -4.3), k, { ...LOOKS.fire, fov: 35 }, t);
      blit();
      smoke2D(t, { low: 0.4, dens: 0.34, tint: '150,156,168', seed: 19 });
      embers2D(t, { x: 0.5, y: 0.78, spread: 0.5, rise: 0.55, n: 26, a: ember * 0.8 });
    } });
    cue(st + 0.05, 'pop', { gain: 0.25 }); cue(tc, 'rumble', { gain: 0.4, dur: 1.4 }); }

  // ── S56 · "'She's right,' Mum said from the floor." ──
  { const st = cut(56), tr = Wd('right', 56);
    add({ id: 'S56', at: st, note: 'low angle on Mum flat on the hallway floor, propped on one elbow, calm as a judge', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fireHide(1.8, '11:58'); H2.bLight.intensity = 14 * flick(t, 2.0); H2.lamp.intensity = 11;
      layMum(0.15, -4.55, 16, { mood: 'determined', talk: talk(t), armL: [112, -36], armR: [62, 34], head: [10, -16, 0], look: [0, 0.3], blink: blink(t, 0.3), lean: 0 });
      shoot(H2.sc, V3(1.35, 1.45, 1.3), V3(0.8, 1.25, 0.65), V3(0.15, 0.58, -4.45), V3(0.15, 0.58, -4.45), k, { ...LOOKS.fire, fov: 36 }, t);
      blit();
      smoke2D(t, { low: 0.42, dens: 0.46, tint: '150,156,168', seed: 20 });
      if (t > tr) glowRing2D(lt, tr - st, { x: 0.42, y: 0.56, dur: 0.5, col: '140,230,190' });
    } });
    cue(st + 0.02, 'pop', { gain: 0.3 }); cue(tr, 'ding', { gain: 0.25 }); }

  // ── S57 · "'The smoke will get her first,' he said." ──
  { const st = cut(57), ts = Wd('smoke', 57);
    add({ id: 'S57', at: st, note: 'Pete on his feet between Tess and the sofa, gesturing at the smoke rolling low past his knees', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fireHide(1.8, '11:58'); H2.bLight.intensity = 14 * flick(t, 2.1); H2.lamp.intensity = 10;
      h2Wren.group.visible = true; h2Wren.at(-2.35, 0, -3.55).turn(82).set({ legs: 'stand', mood: 'scared', armL: POSE.forward, armR: POSE.forward, look: [0.4, 0.2], blink: 0 });
      standPete(-0.55, -4.55, -18, { legs: 'stand', mood: 'determined', talk: talk(t), armL: [40, 24], armR: [62 + Math.sin(t * 5) * 10, 18], look: [-0.3, 0], blink: blink(t, 0.2), head: [8, -8, 0], lean: 6 });
      h2Tess.group.visible = true; h2Tess.at(-1.45, 0, -4.7).turn(28).set({ legs: 'stand', mood: 'worried', armL: POSE.down, armR: POSE.down, look: [0.3, 0.1], blink: 0, talk: 0 });
      shoot(H2.sc, V3(1.15, 1.22, -1.75), V3(0.55, 1.12, -2.55), V3(-0.45, 0.95, -4.5), V3(-0.45, 0.92, -4.5), k, { ...LOOKS.fire, fov: 38 }, t);
      blit();
      smoke2D(t, { low: 0.44, dens: 0.6, tint: '146,152,164', seed: 21 });
    } });
    cue(st + 0.02, 'whoosh', { gain: 0.45, dur: 0.6 }); cue(ts, 'sizzle', { gain: 0.35, dur: 0.8 }); }

  // ── S58 · "'Not if she walks,' I said." ──
  { const st = cut(58), tw = Wd('walks', 58);
    add({ id: 'S58', at: st, note: 'Tess close-up, absolutely certain: a small nod on "walks"', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), nod = t > tw - 0.08 ? Math.sin(clamp((t - tw + 0.08) / 0.45) * Math.PI) * 8 : 0;
      fireHide(1.8, '11:59'); H2.bLight.intensity = 14 * flick(t, 2.0); H2.lamp.intensity = 12;
      h2Tess.group.visible = true; h2Tess.at(-1.25, 0, -4.55).turn(26).set({ legs: 'stand', mood: 'determined', talk: talk(t), armL: POSE.down, armR: [40, 22], look: [0.35, 0.1], blink: 0, head: [0, 14 - nod, 0], lean: 6 });
      shoot(H2.sc, V3(0.1, 1.27, -2.65), V3(-0.35, 1.29, -3.3), V3(-1.2, 1.17, -4.55), V3(-1.2, 1.18, -4.55), k, { ...LOOKS.fire, fov: 28, minD: 2.0 }, t);
      blit();
      smoke2D(t, { low: 0.16, dens: 0.22, tint: '160,166,178', seed: 22 });
      if (t > tw) glowRing2D(lt, tw - st, { x: 0.46, y: 0.36, dur: 0.5, col: '255,215,120' });
    } });
    cue(st + 0.02, 'pop', { gain: 0.3 }); cue(tw, 'pop', { gain: 0.55 }); }

  // ── S59 · "'She's ten months old.'" ──
  { const st = cut(59), tt = Wd('ten', 59);
    add({ id: 'S59', at: st, note: 'Pete stares at Tess, then points down at tiny Wren, then back — dead serious, completely lost', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fireHide(1.8, '11:59'); H2.bLight.intensity = 14 * flick(t, 2.0); H2.lamp.intensity = 11;
      h2Wren.group.visible = true; h2Wren.at(-2.35, 0, -3.55).turn(82).set({ legs: 'stand', mood: 'sad', armL: POSE.forward, armR: POSE.forward, look: [0.4, 0.3], blink: 0, tears: 1, tearPh: lt });
      standPete(-0.55, -4.55, -24, { legs: 'stand', mood: 'worried', talk: talk(t), armL: [40, 24], armR: [52, 26], look: [-0.2, -0.1], blink: blink(t, 0.2), head: [0, -10, 4], lean: 6, bob: 0.01 });
      shoot(H2.sc, V3(0.85, 1.24, -2.25), V3(0.35, 1.2, -2.95), V3(-0.55, 1.14, -4.55), V3(-0.55, 1.14, -4.55), k, { ...LOOKS.fire, fov: 29 }, t);
      blit();
      smoke2D(t, { low: 0.24, dens: 0.3, tint: '156,162,174', seed: 23 });
      if (t > tt) glowRing2D(lt, tt - st, { x: 0.3, y: 0.56, dur: 0.4, col: '255,200,120' });
    } });
    cue(st + 0.02, 'pop', { gain: 0.3 }); cue(tt, 'tock', { gain: 0.4 }); }

  // ── S60 · "'She can do it. Mum, I need the ramp.'" ──
  { const st = cut(60), tr = Wd('ramp', 60);
    add({ id: 'S60', at: st, note: 'Tess spins from Mum to the wall — the camera whips with her to the folded aluminium ramp leaning under the kitchen clock', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), p = eo(clamp(seg(t, tr - 0.45, tr + 0.35)));
      fireHide(1.8, '11:47'); H2.dclock.userData.setText('11:59'); H2.bLight.intensity = 16 * flick(t, 2.0); H2.lamp.intensity = 12;
      layMum(0.15, -4.55, 16, { mood: 'worried', armL: [100, -34], armR: [70, 34] });
      h2Tess.group.visible = true; h2Tess.at(-1.0, 0, -4.65).turn(lerp(34, 62, p)).set({ legs: 'stand', mood: 'determined', talk: talk(t), armL: POSE.down, armR: mix2([50, 20], [82, 6], pop(t, st + 0.1, 0.25)), look: [0.5 * p, 0.1], blink: 0, head: [0, 18 * p, 0], lean: 6 });
      h2RampWall.visible = true; h2RampWall.position.set(2.52, 0.02, H2.B + 0.2 + Math.sin(t * 2) * 0.002);
      shoot(H2.sc, V3(-1.95, 1.25, -2.0), V3(1.35, 1.36, -2.35), V3(-0.85, 1.0, -4.65), V3(2.6, 1.12, -8.1), p, { ...LOOKS.fire, fov: 37 }, t);
      blit();
      smoke2D(t, { low: 0.16, dens: 0.3 * (1 - 0.5 * p), tint: '156,162,174', seed: 24 });
      if (t > tr) glowRing2D(lt, tr - st, { x: 0.66, y: 0.5, dur: 0.55, col: '180,220,250' });
    } });
    cue(st + 0.02, 'pop', { gain: 0.35 }); cue(tr - 0.4, 'whoosh', { gain: 0.5, dur: 0.6 }); cue(tr, 'ding', { gain: 0.45 }); }

  // ══════════════════════════════════════════════════════════════════════
  //  SHOTS 61–74 · "WHEELS ARE NOT CARRIED" — THE RAMP, THE DOORWAY, 11:59 (2:02–2:22)
  // ══════════════════════════════════════════════════════════════════════
  const putMum = (mum, ch, x, y, z, deg, st = {}, roll = 0) => {
    ch.position.set(x, y, z); ch.rotation.set(0, deg * D2R, 0); ch.visible = true; ch.userData.setRoll(roll);
    mum.group.visible = true; mum.at(x, y - 0.085, z).turn(deg);
    mum.set({ legs: 'sit', mood: 'neutral', armL: [42, -6], armR: [42, -6], talk: 0, blink: 0, look: [0, 0], head: [0, 0, 0], ...st });
  };
  const hideFA = () => { faMum.group.visible = false; faChair.visible = false; faWren.group.visible = false; faTess.group.visible = false; faDad.group.visible = false; faBolts.forEach((b) => (b.visible = false)); };

  // ── S61 · "The paramedic looked at the wall, then at Mum." ──
  { const st = cut(61), tw = Wd('wall', 61), tm = Wd('mum', 61);
    add({ id: 'S61', at: st, note: 'Pete\'s head turns from the folded ramp on the wall down to Mum on the floor — the idea lands', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), p = eo(clamp(seg(t, st + 0.15, tw + 0.25))), q = eo(clamp(seg(t, tm - 0.2, tm + 0.25)));
      fireHide(1.7, '11:59'); H2.bLight.intensity = 14 * flick(t, 2.0); H2.lamp.intensity = 11;
      layMum(0.15, -4.45, 16, { mood: 'determined', armL: [100, -34], armR: [70, 34], look: [0, 0.2] });
      standPete(-1.05, -3.85, 16, { legs: 'stand', mood: 'worried', head: [10 * p * (1 - q), 46 * p * (1 - q) - 36 * q, 0], look: [p * (1 - q) * 0.7 - q * 0.2, -0.3], armL: [26, 22], armR: [26, 22], blink: blink(t, 0.3), talk: 0, lean: 4 });
      h2Tess.group.visible = true; h2Tess.at(0.82, 0, -4.5).turn(-22).set({ legs: 'stand', mood: 'worried', armL: POSE.down, armR: POSE.down, look: [-0.4, 0.1], blink: 0, talk: 0 });
      shoot(H2.sc, V3(1.45, 1.55, 0.9), V3(1.0, 1.4, 0.3), V3(-0.3, 0.75, -4.15), V3(-0.3, 0.75, -4.15), k, { ...LOOKS.fire, fov: 40 }, t);
      blit();
      smoke2D(t, { low: 0.34, dens: 0.34, tint: '154,160,172', seed: 25 });
      if (t > tw) glowRing2D(lt, tw - st, { x: 0.6, y: 0.26, dur: 0.45, col: '255,210,130' });
    } });
    cue(st + 0.05, 'pop', { gain: 0.3 }); cue(tw, 'tock', { gain: 0.4 }); cue(tm, 'pop', { gain: 0.35 }); }

  // ── S62 · "Hook it on the step," Mum said. "I'll roll." ──
  { const st = cut(62), th = Wd('hook', 62), tr = Wd('roll', 62);
    add({ id: 'S62', at: st, note: 'reverse low angle from the hallway floor: Mum props herself up, points at the step, then taps her wheels', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), hp = eo(clamp(seg(t, th - 0.05, th + 0.28))), rp = eo(clamp(seg(t, tr - 0.05, tr + 0.3)));
      fireHide(1.7, '11:59'); H2.bLight.intensity = 14 * flick(t, 2.0); H2.lamp.intensity = 11;
      layMum(0.15, -4.45, 10, { mood: 'determined', talk: talk(t), head: [0, -26, 0], look: [0, 0.28], armL: mix2([100, -34], [112, -8], hp), armR: mix2([70, 34], [34 + 26 * rp, 18], hp), blink: bio(t) });
      shoot(H2.sc, V3(0.62, 1.5, 1.3), V3(0.28, 1.25, 0.55), V3(0.14, 0.58, -4.45), V3(0.14, 0.58, -4.45), k, { ...LOOKS.fire, fov: 35 }, t);
      blit();
      smoke2D(t, { low: 0.4, dens: 0.42, tint: '150,156,168', seed: 26 });
      if (t > tr) glowRing2D(lt, tr - st, { x: 0.54, y: 0.72, dur: 0.5, col: '255,200,110' });
    } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(th, 'whoosh', { gain: 0.3, dur: 0.35 }); cue(tr, 'ding', { gain: 0.4 }); }

  // ── S63 · "We hooked the ramp onto the step." ──
  { const st = cut(63), th = Wd('hooked', 63) - 0.1;
    add({ id: 'S63', at: st, note: "outside the front door: Tess and Pete swing the aluminium ramp up and hook it over the one step", draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), p = eo(clamp(seg(t, st + 0.12, th + 0.15)));
      hideFA(); h2Pete.group.visible = false; FA.dr.userData.setOpen(0.92);
      faRamp.visible = true; faRamp.position.set(lerp(0.18, 0, p), lerp(0.14, 0.21, p) + Math.sin(p * Math.PI) * 0.2, lerp(2.35, 1.5, p)); faRamp.rotation.set(0, 0.1 * (1 - p), 0);
      faTess.group.visible = true; faTess.at(0.72, 0, lerp(2.75, 2.35, p)).turn(-22).set({ legs: 'stand', mood: 'determined', lean: 18 - 10 * p, armL: POSE.forward, armR: POSE.forward, look: [-0.2, -0.5], blink: 0, talk: 0, bob: 0.02 * Math.sin(p * Math.PI) });
      standPete(-0.18, lerp(2.85, 2.45, p), 22, { legs: 'stand', mood: 'determined', lean: 16 - 8 * p, armL: POSE.forward, armR: POSE.forward, look: [0.2, -0.5], blink: blink(t, 0.2), talk: 0 }, 'FA');
      shoot(FA.sc, V3(-2.1, 1.1, 4.9), V3(-1.2, 1.15, 4.1), V3(0.3, 0.55, 1.6), V3(0.3, 0.5, 1.6), k, { ...LOOKS.night, fov: 35 }, t);
      blit();
      if (t > th) glowRing2D(lt, th - st, { x: 0.48, y: 0.67, dur: 0.55, col: '140,220,250' });
    } });
    cue(st + 0.05, 'slide', { gain: 0.45, dur: 0.6 }); cue(th, 'slam', { gain: 0.55 }); }

  // ── S64 · "Mum rolled herself to the door." ──
  { const st = cut(64), td = Wd('door', 64);
    add({ id: 'S64', at: st, note: 'tracking alongside Mum as she pushes her own wheels down the smoky hall to the open front door', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), roll = eo(clamp(seg(t, st + 0.12, td + 0.35)));
      fireHide(1.6, '11:59'); H2.bLight.intensity = 13 * flick(t, 2.0); H2.lamp.intensity = 12; h2Ramp.visible = true;
      const z = lerp(-5.45, -8.02, roll);
      putMum(h2Mum, h2Chair, 0.35, 0, z, 0, { mood: 'determined', look: [0, -0.1], armL: [56 + 26 * Math.sin(roll * 16), -14], armR: [56 - 26 * Math.sin(roll * 16), 14], talk: 0, blink: bio(t), head: [0, 0, 0] }, roll * 5.2);
      h2Tess.group.visible = true; h2Tess.at(-0.75, 0, lerp(-4.9, -7.4, roll)).turn(18).set({ legs: 'walk', phase: lt * 8, mood: 'worried', armL: POSE.down, armR: [50, 16], look: [0.3, -0.1], blink: blink(t, 0.2), talk: 0 });
      standPete(1.25, lerp(-4.7, -7.3, roll), -20, { legs: 'walk', phase: lt * 8, mood: 'worried', armL: [26, 20], armR: [26, 20], look: [-0.3, -0.1], blink: blink(t, 0.4), talk: 0 });
      shoot(H2.sc, V3(-1.7, 1.35, -3.6), V3(-1.2, 1.25, -5.4), V3(0.48, 0.95, z - 0.4), V3(0.42, 0.95, -7.2), k, { ...LOOKS.fire, fov: 37 }, t);
      blit();
      smoke2D(t, { low: 0.42, dens: 0.48, tint: '150,156,168', seed: 27 });
      if (t > td) glowRing2D(lt, td - st, { x: 0.5, y: 0.52, dur: 0.5, col: '255,200,120' });
    } });
    cue(st + 0.05, 'slide', { gain: 0.4, dur: 1.6 }); cue(td, 'pop', { gain: 0.4 }); }

  // ── S65 · "Wheels are not carried," I said. ──
  { const st = cut(65), tw = Wd('wheels', 65), tc = Wd('carried', 65);
    add({ id: 'S65', at: st, note: 'porch two-shot: Tess plants a hand on the wheel rim and looks Pete dead in the eye; he has a hand on the push-handle', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), pt = eo(clamp(seg(t, tw, tw + 0.3))), off = eo(clamp(seg(t, tc, tc + 0.35)));
      hideFA(); FA.dr.userData.setOpen(0.92); faRamp.visible = true; faRamp.position.set(0, 0.21, 1.5); faRamp.rotation.set(0, 0, 0);
      putMum(faMum, faChair, 0.35, 0.205, 1.56, 0, { mood: 'determined', look: [0.2, 0], armL: [46, -10], armR: [46, 10], talk: 0, blink: bio(t) }, 0.6);
      faTess.group.visible = true; faTess.at(1.02, 0, 2.05).turn(-34).set({ legs: 'stand', mood: 'determined', talk: talk(t), armL: mix2(POSE.down, [74, 20], pt), armR: [30, 18], look: [0.4, 0], blink: 0, lean: 6 });
      standPete(1.28, 1.22, -36, { legs: 'stand', mood: 'worried', armL: mix2([30, 16], [20, 16], off), armR: mix2([68, 8], [30, 24], off), look: [-0.4, 0], blink: blink(t, 0.2), talk: 0, lean: 4 }, 'FA');
      shoot(FA.sc, V3(2.0, 1.05, 3.45), V3(1.45, 1.02, 3.05), V3(0.72, 0.9, 1.72), V3(0.72, 0.92, 1.68), k, { ...LOOKS.night, fov: 32 }, t);
      blit();
      if (t > tc) glowRing2D(lt, tc - st, { x: 0.56, y: 0.67, dur: 0.5, col: '120,220,250' });
    } });
    cue(st + 0.05, 'pop', { gain: 0.4 }); cue(tc, 'ding', { gain: 0.4 }); }

  // ── S66 · "The paramedic let go. She rolled down by herself." ──
  { const st = cut(66), tl = Wd('let', 66), tr = Wd('rolled', 66);
    add({ id: 'S66', at: st, note: 'Pete lifts his hands clear; Mum pushes once and her chair rolls down the ramp on its own wheels', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), go = eo(clamp(seg(t, tr - 0.15, tr + 1.35)));
      hideFA(); FA.dr.userData.setOpen(0.92); faRamp.visible = true; faRamp.position.set(0, 0.21, 1.5); faRamp.rotation.set(0, 0, 0);
      putMum(faMum, faChair, 0.35, lerp(0.205, 0.0, go), lerp(1.56, 3.0, go), 0, { mood: 'determined', look: [0, -0.05], armL: [52 + 22 * Math.sin(go * 13), -12], armR: [52 - 22 * Math.sin(go * 13), 12], talk: 0, blink: bio(t), head: [0, 0, 0], lean: 5 * go }, 0.6 + go * 4.4);
      faChair.rotation.x = -0.16 * (1 - go) * (go > 0.02 ? 1 : 0);
      standPete(1.32, 1.18, -34, { legs: 'stand', mood: 'worried', armL: [140, -22], armR: [140, 22], look: [-0.4, -0.2], blink: blink(t, 0.2), talk: 0, lean: -8 * eo(seg(t, tl, tl + 0.5)) }, 'FA');
      faTess.group.visible = true; faTess.at(1.2, 0, 2.62).turn(-28).set({ legs: 'stand', mood: 'happy', armL: POSE.hips, armR: mix2([40, 16], POSE.cheer, go), look: [-0.4, -0.2], blink: 0, talk: 0, bob: 0.03 * go });
      faWren.group.visible = true; faWren.at(-0.62, 0, 2.95).turn(24).set({ legs: 'stand', mood: 'grin', armL: POSE.forward, armR: POSE.forward, look: [0.5, 0.1], blink: 0 }); faWren.legs[1].children[1].material.color.set('#C8302E');
      shoot(FA.sc, V3(-0.9, 0.8, 4.45), V3(0.3, 0.85, 3.75), V3(0.35, 0.75, 2.0), V3(0.35, 0.62, 2.75), k, { ...LOOKS.night, fov: 36 }, t);
      blit();
      if (t > tl) glowRing2D(lt, tl - st, { x: 0.26, y: 0.54, dur: 0.45, col: '255,205,120' });
    } });
    cue(tl, 'pop', { gain: 0.35 }); cue(tr, 'slide', { gain: 0.5, dur: 1.3 }); cue(tr + 0.9, 'ding', { gain: 0.28 }); }

  // ── S67 · "Then I put Wren on her feet in the doorway." ──
  { const st = cut(67), tf = Wd('feet', 67);
    add({ id: 'S67', at: st, note: 'from inside the smoky hallway: Tess kneels behind Wren in the open doorway, steadying her, and lets her stand on her own red-socked feet', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), set = eo(clamp(seg(t, tf - 0.25, tf + 0.35)));
      fireHide(1.7, '11:59'); H2.bLight.intensity = 13 * flick(t, 2.0); H2.lamp.intensity = 10; h2Ramp.visible = true;
      h2Wren.group.visible = true; h2Wren.at(0.35, lerp(0.03, 0, set), -8.18).turn(0).set({ legs: 'stand', mood: 'scared', armL: mix2([110, -10], [78, -8], set), armR: mix2([110, 10], [78, 8], set), look: [0.1, 0.2], blink: 0, tears: 1, tearPh: lt, lean: 4 * (1 - set), bob: 0 }); h2Wren.legs[1].children[1].material.color.set('#C8302E');
      h2Tess.group.visible = true; h2Tess.at(0.35, -0.14, -7.62).turn(0).set({ legs: 'stand', mood: 'worried', lean: 22, armL: mix2([70, -8], [60, -6], set), armR: mix2([70, 8], [60, 6], set), look: [0, 0.2], blink: 0, talk: 0, head: [-8, 0, 0] });
      shoot(H2.sc, V3(0.2, 1.1, -5.05), V3(0.42, 0.9, -6.15), V3(0.35, 0.7, -8.2), V3(0.35, 0.62, -8.2), k, { ...LOOKS.fire, fov: 33 }, t);
      blit();
      smoke2D(t, { low: 0.42, dens: 0.36, tint: '152,158,170', seed: 28 });
      if (t > tf) glowRing2D(lt, tf - st, { x: 0.5, y: 0.68, dur: 0.5, col: '120,220,250' });
    } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(tf, 'ding', { gain: 0.35 }); }

  // ── S68 · "Come on, Wren. Hold my fingers." ──
  { const st = cut(68), th = Wd('hold', 68);
    add({ id: 'S68', at: st, note: 'tight low angle at the threshold: Wren\'s small hands clamp around Tess\'s fingers; orange smoke glows behind them, cool night air ahead', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), grip = eo(clamp(seg(t, st + 0.1, th + 0.3)));
      fireHide(1.6, '11:59'); H2.bLight.intensity = 12 * flick(t, 2.0); H2.lamp.intensity = 9; h2Ramp.visible = true;
      h2Wren.group.visible = true; h2Wren.at(0.35, 0, -8.16).turn(0).set({ legs: 'stand', mood: 'worried', armL: mix2([96, -16], [112, -8], grip), armR: mix2([96, 16], [112, 8], grip), look: [0, 0.15], blink: 0, tears: 0, head: [4, 0, 0] });
      h2Tess.group.visible = true; h2Tess.at(0.35, -0.12, -7.68).turn(0).set({ legs: 'stand', mood: 'worried', lean: 18, armL: [72, -8], armR: [72, 8], look: [0, 0.2], blink: 0, talk: talk(t), head: [-6, 0, 0] });
      shoot(H2.sc, V3(0.98, 0.92, -6.3), V3(0.74, 0.85, -6.72), V3(0.35, 0.66, -8.0), V3(0.35, 0.64, -8.0), k, { ...LOOKS.fire, fov: 27 }, t);
      blit();
      smoke2D(t, { low: 0.56, dens: 0.24, tint: '150,156,168', seed: 29 });
      if (t > th) glowRing2D(lt, th - st, { x: 0.45, y: 0.6, dur: 0.45, col: '255,205,130' });
    } });
    cue(st + 0.05, 'pop', { gain: 0.3 }); cue(th, 'heartbeat', { gain: 0.4 }); }

  // ── S69 · "Behind us, the smoke pushed forward." ──
  { const st = cut(69), tp = Wd('pushed', 69);
    add({ id: 'S69', at: st, note: 'wide exterior: smoke rolls out of the doorway behind the family and spreads across the porch; Mum is already at the foot of the ramp, Wren and Tess at the top', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), push = eo(clamp(seg(t, st + 0.2, tp + 0.9)));
      hideFA(); FA.dr.userData.setOpen(1); faRamp.visible = true; faRamp.position.set(0, 0.21, 1.5); faRamp.rotation.set(0, 0, 0);
      putMum(faMum, faChair, 0.35, 0, 3.02, 0, { mood: 'worried', look: [0, 0.15], armL: [46, -10], armR: [46, 10], talk: 0, blink: 0, head: [0, -16, 0] }, 4.9);
      faWren.group.visible = true; faWren.at(0.35, 0.205, 1.68).turn(0).set({ legs: 'stand', mood: 'scared', armL: [104, -16], armR: [104, 16], look: [0, -0.2], blink: 0, tears: 1, tearPh: lt }); faWren.legs[1].children[1].material.color.set('#C8302E');
      faTess.group.visible = true; faTess.at(1.02, 0.205, 1.82).turn(-18).set({ legs: 'stand', mood: 'worried', armL: POSE.down, armR: [60, 14], look: [-0.3, -0.1], blink: 0, talk: 0, lean: 5 });
      shoot(FA.sc, V3(3.3, 2.0, 8.8), V3(1.75, 1.45, 6.2), V3(0.35, 1.0, 1.3), V3(0.35, 0.95, 1.45), k, { ...LOOKS.fire, fov: 38 }, t);
      blit();
      smoke2D(t, { low: lerp(0.38, 0.12, push), dens: lerp(0.35, 0.92, push), tint: '136,142,156', seed: 30, drift: 0.09 });
      embers2D(t, { x: 0.5, y: 0.55, spread: 0.42, rise: 0.4, n: 42, a: 0.5 + 0.4 * push, seed: 31 });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.6, dur: 1.2 }); cue(tp, 'rumble', { gain: 0.45, dur: 1.6 }); }

  // ── S70 · "I let go." ──
  { const st = cut(70), tg = st + 0.45;
    add({ id: 'S70', at: st, note: 'close two-shot on Tess and Wren: Tess slowly opens her hands and lifts them away; Wren stays standing, arms out, eyes wide', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), go = eo(clamp(seg(t, st + 0.18, tg + 0.55)));
      hideFA(); FA.dr.userData.setOpen(0.9); faRamp.visible = true; faRamp.position.set(0, 0.21, 1.5);
      faTess.group.visible = true; faTess.at(1.02, 0, lerp(1.95, 2.15, go)).turn(-22).set({ legs: 'stand', mood: 'worried', talk: 0, armL: mix2([72, -8], [150, -34], go), armR: mix2([72, 8], [150, 34], go), look: [-0.3, -0.2], blink: 0, lean: 8 - 10 * go, head: [0, -4, 0] });
      faWren.group.visible = true; faWren.at(0.42, 0.1, 2.2).turn(-10).set({ legs: 'stand', mood: 'scared', armL: mix2([80, -10], [98, -34], go), armR: mix2([80, 10], [98, 34], go), look: [0.5, 0.2], blink: 0, tears: 1, tearPh: lt, lean: Math.sin(lt * 6) * 4, bob: 0 }); faWren.legs[1].children[1].material.color.set('#C8302E');
      shoot(FA.sc, V3(-0.25, 0.96, 3.62), V3(0.15, 0.9, 3.3), V3(0.72, 0.84, 2.15), V3(0.72, 0.86, 2.15), k, { ...LOOKS.night, fov: 28 }, t);
      blit();
      smoke2D(t, { low: 0.5, dens: 0.3, tint: '136,142,156', seed: 32 });
      if (t > tg) glowRing2D(lt, tg - st, { x: 0.52, y: 0.55, dur: 0.6, col: '255,210,130' });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.3, dur: 0.5 }); cue(tg, 'heartbeat', { gain: 0.4 }); }

  // ── S71 · "She wobbled." ──
  { const st = cut(71);
    add({ id: 'S71', at: st, note: 'Wren alone on the path, arms windmilling, knees wobbling — a tiny drunken sailor on two feet', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), wob = Math.sin(lt * 8.2) * (1 - 0.35 * k), wob2 = Math.cos(lt * 6.4);
      hideFA(); FA.dr.userData.setOpen(0.9); faRamp.visible = true;
      faWren.group.visible = true; faWren.at(0.35, 0.02, 2.38).turn(0).set({ legs: 'stand', mood: 'worried', armL: [96 + wob * 20, -38 + wob2 * 14], armR: [96 - wob * 20, 38 - wob2 * 14], look: [wob * 0.3, 0.1], blink: 0, tears: 0, lean: wob * 9, head: [0, wob * 8, wob * 6], bob: Math.abs(wob) * 0.03, talk: 0 }); faWren.legs[1].children[1].material.color.set('#C8302E');
      shoot(FA.sc, V3(0.9, 0.96, 3.52), V3(0.68, 0.86, 3.25), V3(0.35, 0.64, 2.38), V3(0.35, 0.66, 2.38), k, { ...LOOKS.night, fov: 29 }, t, wob * 0.012);
      blit();
      smoke2D(t, { low: 0.6, dens: 0.18, tint: '136,142,156', seed: 33 });
    } });
    cue(st + 0.05, 'boing', { gain: 0.35 }); cue(st + 0.55, 'boing', { gain: 0.28 }); }

  // ── S72 · "One foot. Then the other." ──
  { const st = cut(72), tf = Wd('foot', 72), to = Wd('other', 72);
    add({ id: 'S72', at: st, note: 'floor-level close-up of Wren\'s red-socked shoes: left, right, left — each step a small deliberate stamp toward the camera', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), z = lerp(2.72, 2.42, k), ph = lt * 6.2;
      hideFA(); FA.dr.userData.setOpen(0.9); faRamp.visible = true;
      faWren.group.visible = true; faWren.at(0.35, 0, z).turn(0).set({ legs: 'walk', phase: ph, mood: 'determined', armL: [104, -30], armR: [104, 30], look: [0, 0.3], blink: 0, tearless: 0, lean: 7, head: [8, 0, 0], bob: 0, talk: 0 }); faWren.legs[1].children[1].material.color.set('#C8302E');
      shoot(FA.sc, V3(0.35 + Math.sin(lt * 6.2) * 0.05, 0.3, 3.78), V3(0.35, 0.27, 3.64), V3(0.35, 0.24, z - 0.12), V3(0.35, 0.22, z - 0.12), k, { ...LOOKS.night, fov: 30, minD: 1.4 }, t);
      blit();
      if (t > tf) glowRing2D(lt, tf - st, { x: 0.4, y: 0.68, dur: 0.4, col: '120,220,250' });
      if (t > to) glowRing2D(lt, to - st, { x: 0.6, y: 0.66, dur: 0.4, col: '120,220,250' });
    } });
    cue(st + 0.05, 'tock', { gain: 0.45 }); cue(tf, 'steps', { gain: 0.5 }); cue(to, 'steps', { gain: 0.55 }); }

  // ── S73 · "She stepped over the step on her own two feet." ──
  { const st = cut(73), tt = Wd('step', 73), td = Wd('feet', 73);
    add({ id: 'S73', at: st, note: 'Wren steps down off the porch step onto the path, both feet landing flat; Tess sits back on her heels, beaming', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), go = eo(clamp(seg(t, st + 0.2, tt + 0.55)));
      hideFA(); FA.dr.userData.setOpen(0.9); faRamp.visible = true; faRamp.position.set(0, 0.21, 1.5);
      putMum(faMum, faChair, -0.78, 0, 3.5, 18, { mood: 'happy', look: [0.2, 0.2], armL: [46, -10], armR: [46, 10], talk: 0, blink: bio(t), head: [0, -16, 0] }, 4.9);
      faWren.group.visible = true; faWren.at(0.35, lerp(0.205, 0, go), lerp(1.72, 2.42, go)).turn(0).set({ legs: 'walk', phase: 2.2 + go * 6.5, mood: 'grin', armL: [118, -34], armR: [118, 34], look: [0.1, 0.2], blink: 0, lean: 6, bob: 0, talk: 0 }); faWren.legs[1].children[1].material.color.set('#C8302E');
      faTess.group.visible = true; faTess.at(1.05, lerp(0.205, 0, go), 1.9).turn(-26).set({ legs: 'sit', mood: 'grin', armL: POSE.cheer, armR: POSE.cheer, look: [-0.4, 0.2], blink: 0, talk: 0, bob: 0.04 * go });
      shoot(FA.sc, V3(1.85, 0.72, 4.15), V3(1.0, 0.82, 3.35), V3(0.35, 0.72, 2.0), V3(0.35, 0.68, 2.3), k, { ...LOOKS.night, fov: 36 }, t);
      blit();
      smoke2D(t, { low: 0.52, dens: 0.24, tint: '136,142,156', seed: 34 });
      if (t > td) glowRing2D(lt, td - st, { x: 0.5, y: 0.6, dur: 0.55, col: '120,220,250' });
    } });
    cue(st + 0.05, 'steps', { gain: 0.45, dur: 0.8 }); cue(tt, 'thud', { gain: 0.5 }); cue(td, 'ding', { gain: 0.4 }); }

  // ── S74 · "The clock on the wall said 11:59." ──
  { const st = cut(74), ts = Wd('11:59', 74);
    add({ id: 'S74', at: st, note: 'push in on the glowing kitchen clock: 11:59; smoke drifts past the wall and the edges of the frame glow ember orange', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d));
      fireHide(1.2, '11:59'); H2.bLight.intensity = 10 * flick(t, 1.8); H2.lamp.intensity = 9;
      H2.dclock.userData.setText('11:59'); H2.clock.userData.set(11, 59);
      shoot(H2.sc, V3(1.75, 1.7, -4.3), V3(2.45, 1.86, -6.75), V3(2.72, 1.86, -8.48), V3(2.72, 1.86, -8.48), k, { ...LOOKS.fire, fov: 31 }, t);
      blit();
      smoke2D(t, { low: 0.58, dens: 0.26, tint: '140,146,158', seed: 35 });
      if (t > ts) glowRing2D(lt, ts - st, { x: 0.5, y: 0.44, dur: 0.0, col: '255,200,110' });
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = p01(t, ts, 0.18) * 0.9;
      ctx.font = '900 150px Inter'; ctx.fillStyle = '#FFE0A8'; ctx.shadowColor = 'rgba(255,120,40,0.95)'; ctx.shadowBlur = 36; ctx.fillText('11:59', W / 2, H * 0.74 + Math.sin(t * 3) * 4); ctx.restore();
    } });
    cue(st + 0.05, 'tock', { gain: 0.55 }); cue(ts, 'tock', { gain: 0.6 }); cue(ts + 0.3, 'sparkle', { gain: 0.35, dur: 0.9 }); }

  // ══════════════════════════════════════════════════════════════════════
  //  SHOTS 75–80 · "THE CLOCK SAID 11:59" — BATHROOM BIN, THE BOLTED RAMP, THE BUTTON (2:18–2:32)
  // ══════════════════════════════════════════════════════════════════════
  // fireman + extinguisher in H2
  const h2Fire = pg(H2.sc, 'fire', 2.35, 0, -6.6, 100);
  const ext = new THREE.Group(); box(0.18, 0.52, 0.18, '#C8302E', 0, 0.06, 0, ext, 0.06); box(0.1, 0.12, 0.1, '#1A1A1E', 0, 0.38, 0, ext, 0.04);
  const spray = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.45, 14, 1, true), new THREE.MeshBasicMaterial({ color: '#E8F2F6', transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide }));
  spray.rotation.z = -1.28; spray.visible = false; H2.sc.add(spray);

  // ── S75 · "The firemen put the kitchen out. They found our bin in the bathroom, by the way." ──
  { const st = cut(75), ts = Wd('found', 75) - 0.18;
    add({ id: 'S75', at: st, note: 'first half: a firefighter hoses the boiler down in the kitchen, flame and smoke dying; second half: hard cut to Uncle Ray\'s bathroom, where another firefighter has just found the family wheelie bin beside the bath', draw(lt, d, t, blit) {
      if (t < ts) {
        const k = eo(clamp(lt / 1.4)), out = eo(clamp(seg(t, st + 0.15, ts - 0.15)));
        fireHide(2.4 * (1 - out) + 0.05, '11:59'); H2.bLight.intensity = (5 + 34 * (1 - out)) * flick(t, 2.2) + 3; H2.lamp.intensity = 12; H2.door.userData.setOpen(0.7);
        H2.boiler.userData.flame.emissiveIntensity = 0.1 + 2.6 * (1 - out) * flick(t, 2.6);
        if (h2Fire.group.parent !== H2.sc) H2.sc.add(h2Fire.group);
        h2Fire.group.visible = true; h2Fire.at(2.22, 0, -6.55).turn(100).set({ legs: 'stand', mood: 'determined', lean: 8, armL: [72, 10], armR: [82 + Math.sin(t * 9) * 2, -2], look: [0.2, 0], blink: 0, talk: 0, bob: 0 });
        h2Fire.hold('L', ext);
        spray.visible = out < 0.96; spray.position.set(2.88 + out * 0.2, 1.02, -6.55); spray.scale.set(1, 0.8 + 0.3 * Math.sin(t * 17) + out * 0.5, 1); spray.material.opacity = 0.62 * (1 - out * 0.75) * (0.8 + 0.2 * Math.sin(t * 21)); spray.rotation.z = -1.28 + Math.sin(t * 13) * 0.03;
        shoot(H2.sc, V3(0.55, 1.35, -3.85), V3(1.45, 1.3, -4.75), V3(2.95, 1.15, -6.55), V3(2.95, 1.12, -6.55), k, { ...LOOKS.fire, fov: 35 }, t);
        blit();
        smoke2D(t, { low: 0.32 + 0.25 * out, dens: 0.55 - 0.3 * out, tint: '158,166,178', seed: 36 });
        if (out < 0.95) { // water mist
          ctx.save(); ctx.globalAlpha = 0.35 * (1 - out * 0.6); for (let i = 0; i < 18; i++) { const q = ((t * 1.8 + i * 0.37) % 1); ctx.fillStyle = 'rgba(215,238,248,0.7)'; ctx.beginPath(); ctx.arc(W * (0.35 + q * 0.32) + Math.sin(i * 3 + t * 9) * 22, H * (0.5 + Math.sin(i * 1.7) * 0.05) + Math.cos(i * 2 + t * 12) * 16, 5 + 8 * (1 - q), 0, 7); ctx.fill(); } ctx.restore(); }
        embers2D(t, { x: 0.68, y: 0.54, spread: 0.16, rise: 0.26, n: 16, a: (1 - out) * 0.8 });
      } else {
        // second half: Ray's bathroom, the bin discovery
        baFire.group.visible = true; baRay.group.visible = true; baBin.visible = true;
        baFire.at(2.2, 0, -2.05).turn(-36).set({ legs: 'stand', mood: 'determined', armL: [26, 16], armR: [74, 4], look: [-0.3, 0.2], blink: blink(t, 0.3), talk: 0, lean: 6, head: [0, -18, 0] });
        baRay.at(1.38, 0, -3.02).turn(22).set({ legs: 'stand', mood: 'worried', armL: [20, 28], armR: [20, 28], look: [-0.4, 0.25], blink: 0, talk: 0, lean: -4, head: [4, -8, 4] });
        baBin.position.set(0.52, 0, -3.3); baBin.rotation.y = -0.1 + Math.sin(t * 2.2) * 0.025;
        const k2 = clamp((t - ts) / Math.max(0.2, d - (ts - st)));
        shoot(BA.scene, V3(-1.35, 1.32, -0.15), V3(-0.95, 1.24, -0.75), V3(1.0, 0.86, -3.2), V3(1.0, 0.86, -3.2), eo(k2), { ...LOOKS.home, fov: 36 }, t);
        blit();
        if (t > ts + 0.25) { ctx.save(); ctx.textAlign = 'center'; ctx.font = '900 150px Inter'; ctx.fillStyle = '#F3EAD8'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; ctx.globalAlpha = p01(t, ts + 0.25, 0.18); ctx.fillText('by the way', W * 0.5, H * 0.3); ctx.restore(); }
        glowRing2D(lt, (st + (ts - st)) + 0.3 - st, { x: 0.44, y: 0.56, dur: 0.6, col: '170,230,240' });
      }
    } });
    cue(st + 0.05, 'sizzle', { gain: 0.75, dur: 1.2 }); cue(ts, 'pop', { gain: 0.6 }); cue(ts + 0.08, 'tock', { gain: 0.5 }); cue(ts + 0.25, 'ding', { gain: 0.4 }); }

  // ── FD: the same house on New Year's Day (morning), ramp bolted on ──
  const FD = mkFacade(E, { key: 'fd', wall: '#2E4C7E', door: '#2E5A52', plate: '2', day: true });
  const fdRamp = P.makeRamp({ len: 1.3, w: 0.94, slope: 0.2 }); fdRamp.position.set(0, 0.21, 1.5); FD.sc.add(fdRamp);
  FD.dr.userData.setOpen(0.55);
  const fdBolts = [0, 1].map((i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), P.plateMat()); b.position.set((i ? 0.4 : -0.4), 0.25, 1.49); FD.sc.add(b); return b; });
  const fdMum = pg(FD.sc, 'mum', 2.2, 1.2, 0); fdMum.group.position.y = -0.085;
  const fdChair = P.makeWheelchair(); fdChair.position.set(2.2, 0, 1.2); FD.sc.add(fdChair);
  const fdWren = pg(FD.sc, 'wren', 0.6, 2.2, 0); fdWren.legs[1].children[1].material.color.set('#C8302E');
  const fdTess = pg(FD.sc, 'tess', 1.3, 2.8, -20);
  const fdDad = pg(FD.sc, 'dad', -1.3, 2.5, 18);
  const fdCard = P.textPanel('fdCard', ['JAN 1'], { w: 1.25, h: 0.42, bg: '#B22A20', fg: '#F3EAD8', font: '900 120px Inter', border: '#F3EAD8' }); fdCard.position.set(1.62, 3.02, 0.25); fdCard.rotation.z = -0.05; FD.sc.add(fdCard);
  const hideFD = () => { fdMum.group.visible = false; fdChair.visible = false; fdWren.group.visible = false; fdTess.group.visible = false; fdDad.group.visible = false; fdCard.visible = false; };

  // ── S76 · "Now the ramp is bolted to our step." ──
  { const st = cut(76), tb = Wd('bolted', 76);
    add({ id: 'S76', at: st, note: 'morning after: the ramp is hooked on the step and two steel bolts glint either side; Dad tests it with his boot, Tess grins', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), gl = 0.5 + 0.5 * Math.sin(lt * 9);
      hideFD(); fdCard.visible = true; FD.dr.userData.setOpen(0.55);
      fdTess.group.visible = true; fdTess.at(1.12, 0, 2.35).turn(-24).set({ legs: 'stand', mood: 'grin', armL: POSE.hips, armR: POSE.hips, look: [-0.3, -0.3], blink: blink(t, 0.3), talk: 0, bob: Math.abs(Math.sin(t * 4)) * 0.025 });
      fdDad.group.visible = true; fdDad.at(-0.9, 0, 2.3).turn(24).set({ legs: 'stand', mood: 'happy', armL: POSE.hips, armR: POSE.down, look: [0.4, -0.4], blink: blink(t, 0.5), talk: 0, lean: 4 });
      fdBolts.forEach((b, i) => b.scale.setScalar(1 + 0.45 * Math.max(0, Math.sin(lt * 6 - i * 0.7))));
      shoot(FD.sc, V3(-2.0, 1.35, 6.1), V3(-0.9, 0.92, 4.1), V3(0.3, 0.62, 1.5), V3(0.1, 0.45, 1.5), k, { ...LOOKS.day, fov: 36 }, t);
      blit();
      if (t > tb) glowRing2D(lt, tb - st, { x: 0.48, y: 0.68, dur: 0.55, col: '200,235,255' });
    } });
    cue(st + 0.05, 'sparkle', { gain: 0.4, dur: 0.9 }); cue(tb, 'tock', { gain: 0.5 }); }

  // ── S77 · "Wren walks everywhere. She's showing off." ──
  { const st = cut(77), ts = Wd('showing', 77);
    add({ id: 'S77', at: st, note: 'Wren struts the length of the path, arms swinging, chin high, one red sock flashing — Mum, Dad and Tess watch from the porch', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), wx = lerp(-0.75, 1.25, k), wz = lerp(2.9, 3.45, k), ph = lt * 8.5;
      hideFD(); FD.dr.userData.setOpen(0.55);
      fdWren.group.visible = true; fdWren.at(wx, Math.abs(Math.sin(ph)) * 0.05, wz).turn(64).set({ legs: 'walk', phase: ph, mood: 'smug', armL: [52 + Math.sin(ph) * 30, -22], armR: [52 - Math.sin(ph) * 30, 22], look: [0.5, 0.2], blink: blink(t, 0.4), talk: 0, head: [-8, 10, 4 * Math.sin(ph)], lean: 6, bob: 0 });
      putMum(fdMum, fdChair, 0.35, 0, 2.9, 0, { mood: 'happy', look: [-0.4, 0.1], armL: [42, -6], armR: [46, 14], talk: 0, blink: bio(t), head: [0, -16, 0], bob: 0 }, 4.9);
      fdTess.group.visible = true; fdTess.at(1.45, 0, 2.95).turn(-38).set({ legs: 'stand', mood: 'happy', armL: POSE.hips, armR: POSE.point, look: [-0.5, 0.1], blink: 0, talk: 0, bob: 0.02 });
      fdDad.group.visible = true; fdDad.at(-0.85, 0, 2.55).turn(26).set({ legs: 'stand', mood: 'grin', armL: POSE.hips, armR: POSE.down, look: [0.4, 0.1], blink: blink(t, 0.2), talk: 0, bob: 0.02 });
      shoot(FD.sc, V3(2.55, 0.86, 5.35), V3(2.15, 0.96, 5.05), V3(wx + 0.15, 0.62, 2.95), V3(wx, 0.64, 3.0), k, { ...LOOKS.day, fov: 34, focus: 2.8 }, t);
      blit();
      smoke2D(t, { low: 0.8, dens: 0.06, tint: '255,240,210', seed: 40 });
      if (t > ts) glowRing2D(lt, ts - st, { x: 0.42, y: 0.58, dur: 0.6, col: '255,235,170' });
    } });
    cue(st + 0.05, 'steps', { gain: 0.4, dur: 1.3 }); cue(ts, 'sparkle', { gain: 0.35, dur: 0.9 }); }

  // ── S78 · "And on New Year's Day, Mum rolls out first." ──
  { const st = cut(78), tr = Wd('rolls', 78);
    add({ id: 'S78', at: st, note: 'Mum pushes herself out the front door and rolls neatly down the bolted ramp, wheels humming; Wren waits at the bottom, Tess and Dad flank her', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), go = eo(clamp(seg(t, st + 0.3, tr + 1.05)));
      hideFD(); FD.dr.userData.setOpen(0.95);
      putMum(fdMum, fdChair, 0.35, lerp(0.205, 0, go), lerp(1.56, 3.1, go), 0, { mood: 'happy', look: [0, 0.1], armL: [52 + 22 * Math.sin(go * 13), -12], armR: [52 - 22 * Math.sin(go * 13), 12], talk: 0, blink: bio(t), head: [0, 0, 0], lean: 4 * go, bob: 0 }, 0.6 + go * 4.5);
      fdChair.rotation.x = -0.15 * (1 - go) * (go > 0.02 ? 1 : 0);
      fdWren.group.visible = true; fdWren.at(-0.85, 0, 3.45).turn(28).set({ legs: 'stand', mood: 'grin', armL: POSE.cheer, armR: POSE.cheer, look: [0.5, 0.1], blink: 0, talk: 0, bob: 0.04 * go });
      fdTess.group.visible = true; fdTess.at(1.25, 0, 3.2).turn(-24).set({ legs: 'stand', mood: 'happy', armL: POSE.hips, armR: mix2([40, 16], POSE.cheer, go), look: [-0.4, 0], blink: 0, talk: 0, bob: 0.03 });
      fdDad.group.visible = true; fdDad.at(2.15, 0, 2.95).turn(-34).set({ legs: 'stand', mood: 'grin', armL: POSE.hips, armR: POSE.down, look: [-0.4, -0.1], blink: blink(t, 0.3), talk: 0, bob: 0.02 });
      shoot(FD.sc, V3(-1.3, 1.22, 6.2), V3(0.3, 1.08, 5.1), V3(0.35, 0.86, 2.1), V3(0.35, 0.72, 2.75), k, { ...LOOKS.day, fov: 36 }, t);
      blit();
      if (t > tr) glowRing2D(lt, tr - st, { x: 0.46, y: 0.62, dur: 0.55, col: '200,235,255' });
    } });
    cue(st + 0.05, 'slide', { gain: 0.42, dur: 1.2 }); cue(tr, 'ding', { gain: 0.4 }); cue(tr + 0.6, 'sparkle', { gain: 0.3, dur: 0.8 }); }

  // ── S79 · "In this town, anything you carry out is gone for good." ──
  { const st = cut(79), tg = Wd('gone', 79);
    add({ id: 'S79', at: st, note: 'wide crane up and back: the whole family on their front path in the morning sun — nobody carries anything; Mum is in her chair, Wren is on her own two feet', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), wx = lerp(0.9, -0.55, k), wz = lerp(3.5, 4.35, k), ph = lt * 8;
      hideFD(); FD.dr.userData.setOpen(0.7);
      putMum(fdMum, fdChair, 0.35, 0, 3.05, 0, { mood: 'happy', look: [-0.2, 0.1], armL: [42, -6], armR: [42, 6], talk: 0, blink: bio(t), bob: 0 }, 4.6);
      fdWren.group.visible = true; fdWren.at(wx, Math.abs(Math.sin(ph)) * 0.04, wz).turn(30).set({ legs: 'walk', phase: ph, mood: 'grin', armL: [64 + Math.sin(ph) * 22, -24], armR: [64 - Math.sin(ph) * 22, 24], look: [0.3, 0], blink: 0, talk: 0, lean: 5, bob: 0 });
      fdTess.group.visible = true; fdTess.at(1.35, 0, 2.95).turn(-26).set({ legs: 'stand', mood: 'happy', armL: POSE.hips, armR: POSE.down, look: [-0.4, 0], blink: blink(t, 0.2), talk: 0, bob: 0.02 });
      fdDad.group.visible = true; fdDad.at(-1.35, 0, 2.95).turn(26).set({ legs: 'stand', mood: 'happy', armL: POSE.hips, armR: POSE.down, look: [0.4, 0], blink: blink(t, 0.5), talk: 0, bob: 0.02 });
      fdCard.visible = false;
      shoot(FD.sc, V3(1.9, 1.55, 6.8), V3(3.0, 3.75, 11.4), V3(0.2, 0.95, 2.4), V3(0.2, 0.9, 2.8), k, { ...LOOKS.day, fov: 38 }, t);
      blit();
      // warm sun bloom
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createRadialGradient(W * 0.82, H * 0.12, 10, W * 0.82, H * 0.12, W * 0.55); sg.addColorStop(0, 'rgba(255,225,160,0.5)'); sg.addColorStop(0.4, 'rgba(255,180,90,0.16)'); sg.addColorStop(1, 'rgba(255,180,90,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); ctx.restore();
      if (t > tg) glowRing2D(lt, tg - st, { x: 0.5, y: 0.7, dur: 0.7, col: '255,225,150' });
    } });
    cue(st + 0.1, 'whoosh', { gain: 0.4, dur: 1.2 }); cue(tg, 'sparkle', { gain: 0.35, dur: 1.0 }); cue(st + 0.4, 'birds', { gain: 0.35, dur: 1.4 }); }

  // ── S80 · "So we don't carry anything anymore." ──
  { const st = cut(80);
    add({ id: 'S80', at: st, note: 'final warm push-in: Tess centre with empty hands on her hips, Mum rolling at her side, Wren striding in front, Dad leaning on the porch rail — a family that carries nothing', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / d)), ph = lt * 7;
      hideFD(); FD.dr.userData.setOpen(0.7);
      putMum(fdMum, fdChair, 0.85, 0, 3.25, -6, { mood: 'happy', look: [-0.2, 0], armL: [42, -6], armR: [42, 6], talk: 0, blink: bio(t), bob: 0 }, 4.9);
      fdWren.group.visible = true; fdWren.at(0.15, Math.abs(Math.sin(ph)) * 0.04, 3.55).turn(12).set({ legs: 'walk', phase: ph, mood: 'grin', armL: [72 + Math.sin(ph) * 20, -26], armR: [72 - Math.sin(ph) * 20, 26], look: [0.2, 0], blink: 0, talk: 0, lean: 4, bob: 0 });
      fdTess.group.visible = true; fdTess.at(1.78, 0, 2.85).turn(-18).set({ legs: 'stand', mood: 'happy', armL: POSE.hips, armR: POSE.hips, look: [-0.3, 0], blink: blink(t, 0.2), talk: 0, bob: 0.02 + 0.01 * Math.sin(lt * 4) });
      fdDad.group.visible = true; fdDad.at(-0.42, 0, 2.45).turn(22).set({ legs: 'stand', mood: 'happy', armL: POSE.hips, armR: POSE.down, look: [0.4, 0], blink: blink(t, 0.5), talk: 0, bob: 0.02 });
      shoot(FD.sc, V3(2.0, 2.15, 9.4), V3(1.25, 1.85, 8.6), V3(0.68, 1.02, 3.0), V3(0.68, 1.02, 3.0), k, { ...LOOKS.day, fov: 45 }, t);
      blit();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createRadialGradient(W * 0.8, H * 0.1, 10, W * 0.8, H * 0.1, W * 0.5); sg.addColorStop(0, 'rgba(255,225,160,0.42)'); sg.addColorStop(1, 'rgba(255,180,90,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); ctx.restore();
      vignette2D(0.16, '20,10,0');
    } });
    cue(st + 0.05, 'sparkle', { gain: 0.4, dur: 1.2 }); cue(st + 0.3, 'ding', { gain: 0.3 }); }

  return { shots: S, cues: CUES };
}
