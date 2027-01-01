// RULE 13 TOWN Â· THE RULE FILES Â· CASE 03 â€” "In This Town, Every Note From Home Comes True"
// Original shot list (original story: Tess, 12, Year Seven; Mum a night nurse; Wren, 10 months; a pre-signed blank, a maths test, a note cough).
// A shot: { id, at, note, draw(lt, d, t, blit) }. Every shot moves the camera. Times come from the voice:
// cut(i) = just before line i, Wd('word', i) = when it is said. Palette: school-day cream + ink navy + signature red.
import * as THREE from 'three';
import { clamp, lerp, seg, eo, eio, eob, ctx, W, H } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { CAM, makeCameraKit, eyeLead } from './core/camera.js';
import * as TW from './core/town.js';
import { Blocky, POSE, SKIN, naturalBlink, setIdleEnv } from './core/blocky.js';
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
const mix2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const ease = (t, a, b) => eio(clamp(seg(t, a, b)));

// â”€â”€ the cast (one look each; Tess / Mum / Wren carried from Case 02) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const LOOK = {
  tess: { kid: true, skin: SKIN.fair, hair: 'ponytail', hairCol: '#2B1B12', top: 'jacket', shirt: '#E0A62A', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#C8302E', extra: ['freckles'] },
  mum: { skin: SKIN.tan, hair: 'bun', hairCol: '#1B1410', top: 'jacket', shirt: '#2F6B4F', shirt2: '#E9DFC8', sleeves: 'long', pants: '#3A3F4A', shoes: '#E8E2D4', extra: ['blush'] },
  wren: { kid: true, skin: SKIN.fair, hair: 'fringe', hairCol: '#7A5630', top: 'tee', shirt: '#F3E6CC', shirt2: '#E7D6B4', sleeves: 'long', pants: '#EAD9BC', shoes: '#F3E6CC', extra: ['blush'] },
  danny: { kid: true, skin: SKIN.light, hair: 'short', hairCol: '#3A2A1C', top: 'sweater', shirt: '#3E7CB8', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#E8E2D4', extra: ['freckles'] },
  callum: { skin: SKIN.brown, hair: 'spiky', hairCol: '#141414', top: 'hoodie', shirt: '#8E3B3B', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#1E1E24' },
  secretary: { skin: SKIN.tan, hair: 'bun', hairCol: '#5A4632', top: 'sweater', shirt: '#C2708A', shirt2: '#F3EAD8', sleeves: 'long', pants: '#3A3F4A', shoes: '#2A1D16', extra: ['glasses'] },
  head: { skin: SKIN.deep, hair: 'curly', hairCol: '#1E1712', top: 'dress', shirt: '#3A4E8A', shirt2: '#F3EAD8', sleeves: 'long', pants: '#3A4E8A', shoes: '#2A1D16', extra: ['glasses'] },
  caretaker: { skin: SKIN.light, hair: 'none', hat: 'cap', hatCol: '#2E6FB0', top: 'overalls', shirt: '#E8B21C', shirt2: '#2E5A52', sleeves: 'short', pants: '#2E5A52', shoes: '#2A1D16', extra: ['mustache'] },
  canteen: { skin: SKIN.fair, hair: 'bun', hairCol: '#7A4A2A', top: 'dress', shirt: '#E06A3A', shirt2: '#FFFFFF', sleeves: 'short', pants: '#E06A3A', shoes: '#E8E2D4', extra: ['blush'] },
  teacher: { skin: SKIN.brown, hair: 'long', hairCol: '#221712', top: 'dress', shirt: '#2F6B4F', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2F6B4F', shoes: '#2A1D16', extra: ['glasses'] },
  sam: { kid: true, skin: SKIN.brown, hair: 'curly', hairCol: '#141414', top: 'tee', shirt: '#5AA86A', shirt2: '#F3EAD8', sleeves: 'short', pants: '#2B3550', shoes: '#E8E2D4' },
  priya: { kid: true, skin: SKIN.tan, hair: 'long', hairCol: '#1B1410', top: 'hoodie', shirt: '#7A5AB8', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#E8E2D4' },
  kidA: { kid: true, skin: SKIN.light, hair: 'spiky', hairCol: '#B9763A', top: 'stripes', shirt: '#3FB5B0', shirt2: '#F3EAD8', sleeves: 'short', pants: '#2B3550', shoes: '#E8E2D4' },
  kidB: { kid: true, skin: SKIN.deep, hair: 'curly', hairCol: '#141414', top: 'tee', shirt: '#E2673A', shirt2: '#F3EAD8', sleeves: 'short', pants: '#2B3550', shoes: '#E8E2D4' },
  kidC: { kid: true, skin: SKIN.fair, hair: 'ponytail', hairCol: '#D9A440', top: 'hoodie', shirt: '#4A8AD8', shirt2: '#F3EAD8', sleeves: 'long', pants: '#2B3550', shoes: '#E8E2D4' },
  kidD: { kid: true, skin: SKIN.brown, hair: 'short', hairCol: '#141414', top: 'tee', shirt: '#E8B21C', shirt2: '#F3EAD8', sleeves: 'short', pants: '#2B3550', shoes: '#E8E2D4' },
  recep: { skin: SKIN.fair, hair: 'short', hairCol: '#B9763A', top: 'uniform', shirt: '#E8F0F2', shirt2: '#3FA7A0', sleeves: 'short', pants: '#E8F0F2', shoes: '#E8E2D4' },
  granny: { skin: SKIN.fair, hair: 'bun', hairCol: '#C9C4BC', top: 'sweater', shirt: '#8A6AA8', shirt2: '#F3EAD8', sleeves: 'long', pants: '#3A3F4A', shoes: '#2A1D16', extra: ['glasses'] },
};

// â”€â”€ 2D helpers (drawn on the 2D canvas after blit, under the captions) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
function snow2D(t, { n = 110, a = 1 } = {}) {
  if (a <= 0.01) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const r1 = P.rnd(i * 2.1 + 3), r2 = P.rnd(i * 5.3 + 7), sp = 0.11 + 0.16 * P.rnd(i * 7.7 + 1);
    const py = (((t * sp + r2) % 1) * 1.08 - 0.04) * H;
    const px = (r1 + Math.sin(t * 1.4 + i * 1.7) * 0.018 + (t * 0.012 * (r1 - 0.5))) * W;
    const rad = (2.2 + 4.8 * P.rnd(i * 9.1 + 2)) * (W / 1080);
    ctx.fillStyle = `rgba(255,255,255,${(a * (0.55 + 0.4 * P.rnd(i))).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(px, py, rad, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function rain2D(t, { x0 = 0.04, y0 = 0.06, x1 = 0.96, y1 = 0.56, n = 80, a = 0.6 } = {}) {
  if (a <= 0.01) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x0 * W, y0 * H, (x1 - x0) * W, (y1 - y0) * H); ctx.clip();
  ctx.strokeStyle = `rgba(214,232,248,${a})`; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const r1 = P.rnd(i * 3.1 + 5), r2 = P.rnd(i * 7.3 + 2), sp = 1.5 + 1.2 * P.rnd(i * 1.3 + 9);
    const ph = (t * sp + r2) % 1, len = (0.04 + 0.07 * P.rnd(i * 5.9 + 4)) * (y1 - y0) * H / H;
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
function ping2D(t, at, { x = 0.62, y = 0.36, col = '255,230,150', a = 1 } = {}) {
  const k = p01(t, at, 0.9); if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const kk = clamp(k * 1.4 - i * 0.16); if (kk <= 0 || kk >= 1) continue;
    ctx.strokeStyle = `rgba(${col},${((1 - kk) * a).toFixed(3)})`; ctx.lineWidth = 5 * (1 - kk * 0.6);
    ctx.beginPath(); ctx.arc(x * W, y * H, (30 + 190 * kk) * (W / 1080), 0, 7); ctx.stroke();
  }
  ctx.restore();
}
function vignette2D(a = 0.3, col = '0,0,0') {
  const g = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.28, W / 2, H * 0.46, W * 0.82);
  g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function glowRing2D() { /* disabled: the Rule Files look (Case 01 v2) has no glow rings */ }
function softSun(a = 0.4, x = 0.82, y = 0.1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const sg = ctx.createRadialGradient(W * x, H * y, 10, W * x, H * y, W * 0.55);
  sg.addColorStop(0, `rgba(255,230,170,${a})`); sg.addColorStop(0.4, `rgba(255,190,100,${(a * 0.3).toFixed(3)})`); sg.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H); ctx.restore();
}

export function buildShots(E) {
  let curShotId = 'X', curDur = 1;
  const S = [], CUES = [], add = (o) => { const d0 = o.draw; o.draw = function (lt, d, t, blit) { curShotId = o.id; curDur = d; return d0.call(this, lt, d, t, blit); }; S.push(o); return o; };
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.02);
  const cam = camera(36);
  const LOOKS = {
    day: { bloom: 0.08, bloomThreshold: 0.94, exposure: 1.02, aperture: 0.0010, maxblur: 0.008, vignette: 0.2, grain: 0.008 },
    room: { bloom: 0.10, bloomThreshold: 0.93, exposure: 1.03, aperture: 0.0010, maxblur: 0.008, vignette: 0.24, grain: 0.010 },
    snow: { bloom: 0.08, bloomThreshold: 0.94, exposure: 1.04, aperture: 0.0010, maxblur: 0.008, vignette: 0.18, grain: 0.008 },
    night: { bloom: 0.10, bloomThreshold: 0.93, exposure: 1.0, aperture: 0.0009, maxblur: 0.007, vignette: 0.3, grain: 0.012 },
    paper: { bloom: 0.06, bloomThreshold: 0.95, exposure: 1.03, aperture: 0.0010, maxblur: 0.008, vignette: 0.2, grain: 0.008, macro: true },
  };
  // 2026-12-31 camera pass (owner: zoom out, more movement / angles; S58 fix):
  // - every people shot sits at fov >= 36 and minD >= 1.0 (the old tight 30-34Â° framing was a telephoto crop);
  // - every people shot travels at least 0.70 m and its authored move is amplified 1.25x, with a small alternating
  //   lateral arc (left/right) so the camera changes ANGLE during the shot, not only distance;
  // - macro inserts (notes / wall / phone screen / tray) carry macro: true and keep their tight authored framing.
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
  const person = (k, o) => new Blocky({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, k === 'wren' ? { height: 0.84, ...(o || {}) } : (o || {}));
  const pg = (scene, k, x = 0, z = 0, deg = 0, o = {}) => { const p = person(k, o); scene.add(p.group); p.at(x, 0, z).turn(deg); return p; };
  const box = (w, h, d, col, x, y, z, parent, r = 0.03) => P.blk(w, h, d, col, x, y, z, parent, r);
  const panel = (key, lines, opt = {}) => P.textPanel(key, lines, opt);
  // Wren on Mum's hip: Mum at (x,z) facing deg; side = +1 is Mum's left (screen right of her) / -1 the other side
  const putHip = (w, x, z, deg, side = 1, y = 0.34, fwd = 0.06, wdeg = 0) => {
    const th = deg * D2R, rx = Math.cos(th), rz = -Math.sin(th), fx = Math.sin(th), fz = Math.cos(th);
    w.group.visible = true;
    w.at(x + rx * side * 0.34 + fx * fwd, y, z + rz * side * 0.34 + fz * fwd).turn(deg + wdeg);
  };

  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  //  SETS
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

  // â”€â”€ school front: day / snow / night (the night one carries the brass hatch) â”€â”€
  function mkSchool(E2, { key, mode = 'day' }) {
    const day = mode === 'day', snow = mode === 'snow', night = mode === 'night';
    const sc = new THREE.Scene();
    sc.background = new THREE.Color(snow ? '#C9D8E6' : night ? '#0A1226' : '#9FBAD6');
    sc.environment = E2.envMap; sc.environmentIntensity = night ? 0.18 : 0.3;
    if (night) sc.fog = new THREE.Fog('#0A1226', 26, 72);
    const gcol = snow ? '#E9EFF6' : night ? '#26324A' : '#8C9686';
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), mat({ color: gcol, roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; sc.add(gr);
    const pth = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 16), mat({ color: snow ? '#DDE6EE' : night ? '#4A5568' : '#B9BEC6', roughness: 0.9 })); pth.rotation.x = -Math.PI / 2; pth.position.set(0, 0.012, 1.2); pth.receiveShadow = true; sc.add(pth);
    // building
    const brick = mat({ map: P.wallpaperTex(night ? '#3E3A5A' : snow ? '#B07A62' : '#B96A4C', key + 'b', [11, 4]), roughness: 0.85 });
    box(22, 8.2, 4.4, brick, 0, 4.1, -12.0, sc, 0.05);
    box(22.8, 0.46, 5.0, night ? '#1F2438' : '#5A4A40', 0, 8.4, -12.0, sc, 0.05);
    box(22.2, 0.26, 0.26, '#E6DCC6', 0, 4.25, -9.82, sc, 0.04);
    box(22.3, 0.62, 0.3, night ? '#3A4058' : '#8E97A0', 0, 0.31, -9.82, sc, 0.04);
    // windows
    const winM = (lit) => night ? (lit ? P.glow('#FFE0A8', 1.05) : P.glow('#B8C8E8', 0.25)) : new THREE.MeshStandardMaterial({ color: '#9FC4E2', roughness: 0.18, metalness: 0.25, emissive: '#3A4E66', emissiveIntensity: 0.25 });
    [-7.6, -4.6, 4.6, 7.6].forEach((wx) => {
      [1.95, 5.85].forEach((wy, row) => {
        const lit = night && (row === 0 ? wx === -4.6 : wx === -7.6 || wx === -4.6);
        box(row ? 1.9 : 2.0, row ? 1.6 : 2.2, 0.1, '#E6DCC6', wx, wy, -9.82, sc, 0.04);
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(row ? 1.64 : 1.74, row ? 1.34 : 1.94), winM(lit)); pane.position.set(wx, wy, -9.75); sc.add(pane);
        box(0.07, row ? 1.34 : 1.94, 0.06, '#E6DCC6', wx, wy, -9.72, sc, 0.02); box(row ? 1.74 : 1.84, 0.07, 0.06, '#E6DCC6', wx, wy, -9.72, sc, 0.02);
        if (lit) { const wl = new THREE.PointLight('#FFD9A0', 3.0, 7, 2); wl.position.set(wx, wy, -8.9); sc.add(wl); }
      });
    });
    // entrance: step, surround, double doors, sign
    box(4.6, 0.24, 1.3, night ? '#5A6478' : '#C6CBD2', 0, 0.12, -9.35, sc, 0.05);
    box(3.4, 3.6, 0.3, '#E6DCC6', 0, 1.8, -9.86, sc, 0.06);
    [-0.55, 0.55].forEach((dx) => {
      box(1.02, 2.7, 0.1, mat({ color: '#2E5A52', roughness: 0.5 }), dx, 1.45, -9.7, sc, 0.04);
      box(0.56, 0.5, 0.06, night ? P.glow('#FFE6B8', 0.7) : mat({ color: '#B9D4E6', roughness: 0.15 }), dx, 1.95, -9.63, sc, 0.04);
      box(0.05, 0.2, 0.06, P.plateMat(), dx > 0 ? 0.12 : -0.12, 1.32, -9.63, sc, 0.02);
    });
    box(4.0, 0.62, 0.32, '#22315A', 0, 4.62, -9.8, sc, 0.05);
    const sg = panel(key + 'sign', ['TOWN SCHOOL'], { w: 3.6, h: 0.5, bg: '#22315A', fg: '#F2D37A', font: '900 140px Inter' }); sg.position.set(0, 4.62, -9.62); sc.add(sg);
    // gate pillars + side walls
    [-2.15, 2.15].forEach((gx) => {
      box(0.62, 2.35, 0.62, brick, gx, 1.175, 3.15, sc, 0.05);
      box(0.82, 0.18, 0.82, '#E6DCC6', gx, 2.44, 3.15, sc, 0.05);
      if (snow) box(0.86, 0.07, 0.86, '#F4F8FC', gx, 2.56, 3.15, sc, 0.03);
    });
    // left wall (short, railings)
    box(8.4, 1.1, 0.32, brick, -6.6, 0.55, 3.15, sc, 0.05); box(8.5, 0.1, 0.42, '#E6DCC6', -6.6, 1.14, 3.15, sc, 0.03);
    if (!night) { for (let i = 0; i < 15; i++) box(0.05, 0.72, 0.05, '#28303E', -10.5 + i * 0.54, 1.55, 3.15, sc, 0.02); box(8.2, 0.05, 0.06, '#28303E', -6.6, 1.9, 3.15, sc, 0.02); }
    // right wall: taller gatehouse wall in the night version (carries the hatch)
    const wallH = night ? 2.6 : 1.1, wallX = night ? 5.4 : 6.6, wallW = night ? 6.4 : 8.4;
    box(wallW, wallH, 0.32, brick, wallX, wallH / 2, 3.15, sc, 0.05);
    box(wallW + 0.1, 0.12, 0.44, night ? '#2A3048' : '#E6DCC6', wallX, wallH + 0.06, 3.15, sc, 0.03);
    if (snow) { box(wallW, 0.1, 0.44, '#F4F8FC', wallX, wallH + 0.1, 3.15, sc, 0.03); box(8.5, 0.1, 0.42, '#F4F8FC', -6.6, 1.22, 3.15, sc, 0.03); }
    if (!night) { for (let i = 0; i < 6; i++) box(0.05, 0.72, 0.05, '#28303E', 2.75 + i * 0.66, 1.55, 3.15, sc, 0.02); box(3.4, 0.05, 0.06, '#28303E', 4.4, 1.9, 3.15, sc, 0.02); }
    // street lamp inside the wall + trees outside
    const lampPost = new THREE.Group(); box(0.08, 3.3, 0.08, '#28303E', 0, 1.65, 0, lampPost, 0.02); box(0.5, 0.07, 0.07, '#28303E', 0.22, 3.3, 0, lampPost, 0.02);
    const lampHead = box(0.34, 0.12, 0.2, night ? P.glow('#FFE2A0', 1.5) : P.glow('#FFF2D8', 0.6), 0.46, 3.24, 0, lampPost, 0.05);
    lampPost.position.set(-3.0, 0, 4.3); sc.add(lampPost);
    [[-8.5, -3.2], [8.6, -3.6], [-10.5, 1.2]].forEach(([tx, tz], i) => {
      box(0.34, 2.2, 0.34, '#5A3E2A', tx, 1.1, tz, sc, 0.05);
      const leaf = box(2.5, 2.0, 2.3, snow ? '#DCE6EE' : night ? '#1B2E3E' : ['#3E7A4E', '#4A8A56', '#3E7A4E'][i % 3], tx, 3.0, tz, sc, 0.9);
    });
    // lights
    sc.add(new THREE.HemisphereLight(snow ? '#E8F0F8' : night ? '#3A4C8A' : '#DCEAF6', snow ? '#8A94A4' : night ? '#141822' : '#6A6454', night ? 0.55 : snow ? 1.15 : 1.05));
    const sun = new THREE.DirectionalLight(night ? '#9FB4E8' : snow ? '#FFFFFF' : '#FFF3DC', night ? 0.7 : snow ? 1.45 : 1.7);
    sun.position.set(night ? -5 : 6, 12, night ? 8 : 10); sun.target.position.set(0, 1, -3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.5, far: 40 }); sc.add(sun, sun.target);
    let hatch = null, hoodL = null;
    if (night) {
      // closed gate bars between the pillars
      for (let i = 0; i < 11; i++) box(0.05, 1.62, 0.05, '#1F2733', -1.66 + i * 0.33, 0.86, 3.15, sc, 0.02);
      [0.35, 1.52].forEach((ry) => box(4.0, 0.07, 0.07, '#1F2733', 0, ry, 3.15, sc, 0.02));
      // brass hatch on the gatehouse wall
      hatch = P.makeHatch(); hatch.position.set(3.3, 1.42, 3.36); sc.add(hatch);
      box(1.5, 0.24, 0.12, '#22315A', 3.3, 2.34, 3.33, sc, 0.03);
      const nb = panel(key + 'notice', ['OFFICE BOX Â· AFTER HOURS'], { w: 1.42, h: 0.18, bg: '#22315A', fg: '#F2D37A', font: '800 70px Inter' }); nb.position.set(3.3, 2.34, 3.4); sc.add(nb);
      hoodL = new THREE.PointLight('#FFD9A0', 9, 6, 2); hoodL.position.set(3.3, 2.15, 4.1); sc.add(hoodL);
      const gl = new THREE.PointLight('#FFD9A0', 26, 16, 1.8); gl.position.set(0.4, 3.2, 4.4); sc.add(gl);
    } else {
      // open gate: one leaf swung inward to the left
      const leaf = new THREE.Group(); leaf.position.set(-2.05, 0, 3.15); leaf.rotation.y = -1.15; sc.add(leaf);
      for (let i = 0; i < 11; i++) box(0.05, 1.6, 0.05, '#28303E', 0.18 + i * 0.33, 0.85, 0, leaf, 0.02);
      [0.35, 1.5].forEach((ry) => box(3.5, 0.07, 0.07, '#28303E', 1.85, ry, 0, leaf, 0.02));
    }
    return { sc, hatch, mode };
  }
  const SC = mkSchool(E, { key: 'sc', mode: 'day' });
  const SN = mkSchool(E, { key: 'sn', mode: 'snow' });
  const GN = mkSchool(E, { key: 'gn', mode: 'night' });

  // â”€â”€ COR: the school corridor (lockers left, head teacher's door + 1987 note back-left, noticeboard right) â”€â”€
  const COR = P.makeHall(E, { wall: '#E4D2A2', key: 'cor', wallKind: 'paper', floor: '#6A5238', ceil: '#EDE6D6', trim: '#3E5C8C', w: 8.6, depth: 10, h: 3.25, holes: [], lampCol: '#FFF1DC', lampI: 16, hemiSky: '#D6E4F4', hemiGround: '#6A6050', hemiI: 0.95, dirCol: '#FFF6E8', dirI: 1.35, dirPos: [2.4, 4.2, 2.6], dirTgt: [0, 1.0, -4], runner: '#2E4E8A', shadowBox: 7, amb: 0.26, bg: '#DCE6F0', lampX: 0, lampZ: -4.4 });
  { const sc = COR.scene, B = COR.BACK;
    // ceiling strip lights
    [-1.6, -4.8, -8.0].forEach((z) => box(0.26, 0.05, 1.5, P.glow('#FFF6E6', 1.1), 0, 3.19, z, sc, 0.03));
    // lockers along the left wall
    for (let i = 0; i < 11; i++) {
      const z = -8.6 + i * 0.62, col = ['#3E7CA8', '#3E9A8E', '#4A78B0'][i % 3];
      box(0.34, 1.5, 0.56, col, -4.0, 0.78, z, sc, 0.04);
      box(0.03, 0.5, 0.3, P.shade(col, 0.84), -3.82, 0.82, z, sc, 0.02);
      box(0.04, 0.1, 0.05, P.alumMat(), -3.82, 1.05, z + 0.18, sc, 0.015);
      box(0.36, 0.05, 0.58, P.shade(col, 0.72), -4.0, 1.55, z, sc, 0.02);
    }
    // head teacher's door on the back wall, left
    const hd = P.makeFrontDoor({ w: 1.1, h: 2.25, color: '#6A4A30', plate: null }); hd.position.set(-2.55, 0, B + 0.08); sc.add(hd);
    const hp = panel('corHead', ['HEAD TEACHER'], { w: 1.1, h: 0.2, bg: '#22315A', fg: '#F2D37A', font: '900 92px Inter', border: '#D8A93C' }); hp.position.set(-2.55, 2.48, B + 0.14); sc.add(hp);
    // the 1987 note pinned to the door (large enough to read in a close-up)
    const note87 = P.makePinnedNote('87', { header: 'NOTE FROM HOME', date: '1987', lines: [{ t: 'Please excuse the whole', size: 44 }, { t: 'school. Snow day.', size: 48, col: '#5A1A14' }], sign: 'mum', top: 0.31 }, { w: 0.8, h: 0.57 });
    note87.position.set(-2.42, 1.62, B + 0.2); note87.rotation.y = 0.05; note87.rotation.z = -0.045; sc.add(note87);
    // noticeboard on the right
    box(1.9, 1.25, 0.08, '#8A5A3A', 2.1, 1.75, B + 0.06, sc, 0.03); box(1.7, 1.05, 0.04, '#C79A62', 2.1, 1.75, B + 0.1, sc, 0.02);
    const p1 = P.makePoster('corP1', 'NOTICES', ['SCHOOL OFFICE', 'ALL NOTES', 'STAMPED HERE'], { w: 0.62, h: 0.8, bg: '#F6EEDB', fg: '#2A2A33', accent: '#B22A20' }); p1.position.set(1.75, 1.78, B + 0.14); sc.add(p1);
    const p2 = P.makePoster('corP2', 'CROSS-COUNTRY', ['FRIDAY Â· 11:00', 'ALL YEARS', 'RUN IN THE RAIN'], { w: 0.62, h: 0.8, bg: '#EAF2F8', fg: '#22315A', accent: '#2E6FB0' }); p2.position.set(2.48, 1.72, B + 0.14); p2.rotation.z = 0.04; sc.add(p2);
    // small table with trophy + register
    const rt = P.makeTable({ w: 1.1, d: 0.5, h: 0.78, col: '#B5703F' }); rt.position.set(0.4, 0, B + 0.7); sc.add(rt);
  }
  const corTess = pg(COR.scene, 'tess', 0.3, -3.6, -8);
  const corSec = pg(COR.scene, 'secretary', 1.6, -6.2, -22);
  const corHead = pg(COR.scene, 'head', -1.55, -8.6, 12);
  const corSam = pg(COR.scene, 'sam', -1.5, -4.3, 16);
  const corPriya = pg(COR.scene, 'priya', 1.35, -4.4, -12);
  const corCallum = pg(COR.scene, 'callum', 0.9, -3.2, -18);
  const corTeacher = pg(COR.scene, 'teacher', -2.6, -5.4, 24);
  const corPhone = P.makePhone('lock', 'mum'); corPhone.visible = false; COR.scene.add(corPhone);
  const BAG_COL = '#C0483A';
  const corBag = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.16), mat({ color: BAG_COL, roughness: 0.8 })); corBag.position.set(0.62, 0.86, -3.95); corBag.visible = false; COR.scene.add(corBag);

  // â”€â”€ CLS: the maths classroom (chalkboard + clock back, six desks, teacher's desk left) â”€â”€
  const CLS = P.makeHall(E, { wall: '#F0E2BE', key: 'cls', wallKind: 'plain', floor: '#8A6A46', ceil: '#F0EAD8', trim: '#3E5C8C', w: 9.2, depth: 8.6, h: 3.3, holes: [], lampCol: '#FFF2DE', lampI: 18, hemiSky: '#DCE8F6', hemiGround: '#7A6A52', hemiI: 0.95, dirCol: '#FFF4E0', dirI: 1.35, dirPos: [-2.6, 4.4, 3.2], dirTgt: [0.4, 1.0, -4], runner: null, shadowBox: 7, amb: 0.26, bg: '#E4ECF4', lampX: 0, lampZ: -3.6 });
  const clsBoard = P.makeBoardMesh('clsBoard', ['MATHS TEST', 'FRIDAY Â· 10:30'], { w: 4.3, h: 1.45 }); clsBoard.position.set(0.3, 2.2, -8.48); CLS.scene.add(clsBoard);
  const clsBoard2 = P.makeBoardMesh('clsBoard2', ['REVISE!', 'p. 42 â€“ 57'], { w: 4.3, h: 1.45 }); clsBoard2.position.set(0.3, 2.2, -8.47); clsBoard2.visible = false; CLS.scene.add(clsBoard2);
  const clsClock = P.makeWallClock(); clsClock.position.set(3.55, 2.62, -8.5); clsClock.scale.setScalar(0.82); CLS.scene.add(clsClock);
  { const sc = CLS.scene, B = CLS.BACK;
    [-2.4, -5.2].forEach((z) => box(0.24, 0.05, 1.4, P.glow('#FFF8EA', 1.0), 0, CLS.h - 0.06, z, sc, 0.03));
    // teacher's desk left
    box(1.6, 0.08, 0.8, '#C8925A', -3.2, 0.82, -6.4, sc, 0.04); box(0.08, 0.8, 0.08, '#8A5A3A', -3.9, 0.4, -6.6, sc, 0.02); box(0.08, 0.8, 0.08, '#8A5A3A', -2.5, 0.4, -6.6, sc, 0.02); box(0.08, 0.8, 0.08, '#8A5A3A', -3.9, 0.4, -6.2, sc, 0.02); box(0.08, 0.8, 0.08, '#8A5A3A', -2.5, 0.4, -6.2, sc, 0.02); box(1.5, 0.5, 0.06, '#B5703F', -3.2, 0.55, -6.05, sc, 0.03);
    // posters
    const pp = P.makePoster('clsP', 'MATHS', ['TEST Â· FRIDAY', '10:30', 'NO NOTES'], { w: 0.85, h: 1.1, bg: '#F6EEDB', fg: '#2A2A33', accent: '#22315A' }); pp.position.set(-3.6, 2.1, B + 0.06); sc.add(pp);
    const pp2 = P.makePoster('clsP2', 'TIMES TABLES', ['7 Ã— 8 = 56', '9 Ã— 6 = 54', '12 Ã— 12 = 144'], { w: 0.85, h: 1.1, bg: '#EAF2F8', fg: '#22315A', accent: '#2E6FB0' }); pp2.position.set(3.75, 2.0, B + 0.06); pp2.rotation.z = -0.03; sc.add(pp2);
    // clock face on the back wall right
  }
  const clsDesks = [[-0.35, -2.65], [1.35, -2.95], [-1.95, -3.15], [-0.35, -4.25], [1.35, -4.55], [-1.95, -4.75]];
  clsDesks.forEach(([x, z]) => { const dk = P.makeDesk(); dk.position.set(x, 0, z); CLS.scene.add(dk); const ch = P.makeKidChair(); ch.position.set(x, 0, z - 0.34); CLS.scene.add(ch); });
  const clsTess = pg(CLS.scene, 'tess', -0.35, -2.98, 0);
  const clsDanny = pg(CLS.scene, 'danny', 1.35, -3.28, 0);
  const clsSam = pg(CLS.scene, 'sam', -1.95, -3.48, 0);
  const clsPriya = pg(CLS.scene, 'priya', -0.35, -4.58, 0);
  const clsKidA = pg(CLS.scene, 'kidA', 1.35, -4.88, 0);
  const clsKidB = pg(CLS.scene, 'kidB', -1.95, -5.08, 0);
  const clsTeacher = pg(CLS.scene, 'teacher', -3.1, -7.6, 6);
  const clsCallum = pg(CLS.scene, 'callum', 1.4, -2.95, 0); clsCallum.group.visible = false;
  // desk-test sheet + C-grade sheet on Tess's desk
  const clsSheet = P.makeSheet('clsTest', { header: 'MATHS TEST', sub: 'Name: Tess', lines: ['1.  47 + 68 =', '2.  9 Ã— 7 =', '3.  144 Ã· 12 =', '4.  â…œ of 64 ='] }, { w: 0.42, h: 0.3 }); clsSheet.rotation.x = -Math.PI / 2; clsSheet.position.set(-0.35, 0.635, -2.5); CLS.scene.add(clsSheet);
  const clsSheetC = P.makeSheet('clsTestC', { header: 'MATHS TEST', sub: 'Name: Tess', lines: ['1.  47 + 68 = 115  âœ“', '2.  9 Ã— 7 = 63  âœ“', '3.  144 Ã· 12 = 12  âœ“', '4.  â…œ of 64 = 24  '], grade: 'C' }, { w: 0.42, h: 0.3 }); clsSheetC.rotation.x = -Math.PI / 2; clsSheetC.position.set(-0.35, 0.637, -2.5); clsSheetC.visible = false; CLS.scene.add(clsSheetC);
  // register on the teacher's desk
  const clsReg = P.makeRegister(); clsReg.position.set(-3.2, 0.86, -6.35); clsReg.rotation.y = 0.2; CLS.scene.add(clsReg);

  // â”€â”€ OFF: the school office (counter, pigeonholes, secretary, stamp) â”€â”€
  const OFF = P.makeHall(E, { wall: '#DDE6E2', key: 'off', wallKind: 'plain', floor: '#8A7A66', ceil: '#F2F0EA', trim: '#3E5C8C', w: 8.4, depth: 6.8, h: 3.05, holes: [], lampCol: '#FFF2DE', lampI: 18, hemiSky: '#DCE8F6', hemiGround: '#7A6A56', hemiI: 0.95, dirCol: '#FFF4E0', dirI: 1.3, dirPos: [-2.2, 4.0, 2.4], dirTgt: [0.2, 1.1, -3.4], runner: null, shadowBox: 6, amb: 0.26, bg: '#E4ECF4', lampX: 0.2, lampZ: -3.2 });
  { const sc = OFF.scene, B = OFF.BACK;
    [-1.8, -4.6].forEach((z) => box(0.24, 0.05, 1.3, P.glow('#FFF8EA', 1.0), 0.2, OFF.h - 0.06, z, sc, 0.03));
    // counter across the room centre
    box(3.6, 1.06, 0.7, '#B5703F', 0.3, 0.53, -4.3, sc, 0.05); box(3.76, 0.08, 0.86, '#E3D2B4', 0.3, 1.1, -4.3, sc, 0.04);
    box(3.4, 0.5, 0.04, '#9A5F34', 0.3, 0.52, -3.94, sc, 0.03);
    // glass screen posts + rail above the counter
    [-1.4, 2.0].forEach((px) => box(0.09, 1.05, 0.09, '#E6DCC6', px, 1.66, -4.6, sc, 0.03));
    box(3.5, 0.09, 0.09, '#E6DCC6', 0.3, 2.19, -4.6, sc, 0.03);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.98), new THREE.MeshStandardMaterial({ color: '#CFE6F2', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.22 })); glass.position.set(0.3, 1.66, -4.6); sc.add(glass);
    // pigeonhole cabinet on the back wall
    box(2.9, 1.5, 0.3, '#C8925A', 0.3, 2.0, B + 0.16, sc, 0.04);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) box(0.38, 0.36, 0.06, '#7A5638', -0.82 + c * 0.45, 2.42 - r * 0.44, B + 0.32, sc, 0.01);
    // sign above
    box(3.2, 0.46, 0.14, '#22315A', 0.3, 2.88, B + 0.2, sc, 0.04);
    const so = panel('offSign', ['SCHOOL OFFICE'], { w: 2.9, h: 0.36, bg: '#22315A', fg: '#F2D37A', font: '900 140px Inter' }); so.position.set(0.3, 2.88, B + 0.28); sc.add(so);
    // tray of forms + bell on the counter
    box(0.42, 0.05, 0.3, '#2E4E8A', -0.5, 1.165, -4.3, sc, 0.02); box(0.4, 0.03, 0.28, '#F3EAD8', -0.5, 1.2, -4.3, sc, 0.01);
    const bell = new THREE.Group(); box(0.1, 0.03, 0.1, '#22315A', 0, 0.015, 0, bell, 0.02); const bd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), P.plateMat()); bd.position.y = 0.06; bell.add(bd); bell.position.set(1.35, 1.14, -4.25); sc.add(bell);
    // filing cabinet + plant left
    box(0.7, 1.35, 0.6, '#C9CED2', -3.3, 0.675, -5.6, sc, 0.04);
    // notice: ALL NOTES STAMPED
    const pn = P.makePoster('offNotice', 'ALL NOTES', ['MUST BE', 'STAMPED', 'AT THE OFFICE'], { w: 0.72, h: 0.95, bg: '#F6EEDB', fg: '#2A2A33', accent: '#B22A20' }); pn.position.set(2.4, 1.86, B + 0.06); sc.add(pn);
    // rubber stamp on its pad, on the counter
    const stamp = P.makeStamp(); stamp.position.set(0.75, 1.14, -4.18); sc.add(stamp);
    OFF.stamp = stamp;
  }
  const offSec = pg(OFF.scene, 'secretary', 0.55, -5.35, 4);
  const offTess = pg(OFF.scene, 'tess', 0.35, -2.75, 172);
  const offMum = pg(OFF.scene, 'mum', -1.35, -1.9, 24); offMum.group.visible = false;
  // the note Tess hands in (counter)
  const offNote = P.makeNote('offNote', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Please excuse Tess from the', size: 40 }, { t: 'maths test at ten thirty.', size: 40 }, { t: 'Wren has a bad coughâ€¦', size: 40 }], sign: 'mum' }, { w: 0.36, h: 0.255 });
  offNote.position.set(0.42, 1.16, -4.28); offNote.rotation.x = -Math.PI / 2; offNote.rotation.z = 0.08; OFF.scene.add(offNote); offNote.visible = false;

  // â”€â”€ KIT: Tess's kitchen (fridge back-right, table left, high chair, door on the left wall, window + clock back) â”€â”€
  const KIT = P.makeHall(E, { wall: '#E8D8A8', key: 'kit', wallKind: 'paper', floor: '#8A5A36', ceil: '#F2EBDC', trim: '#F3EAD8', w: 8.4, depth: 6.8, h: 2.95, holes: [], lampCol: '#FFF2DC', lampI: 18, hemiSky: '#E6EEF8', hemiGround: '#8A7A62', hemiI: 0.95, dirCol: '#FFF6E4', dirI: 1.45, dirPos: [-2.6, 4.2, 3.4], dirTgt: [0.2, 1.0, -4], runner: null, shadowBox: 6.5, amb: 0.28, bg: '#F0EEE6', lampX: 0, lampZ: -3.4 });
  const KITB = KIT.BACK;
  const kitFridge = P.makeFridge(); kitFridge.position.set(1.75, 0, -5.86); KIT.scene.add(kitFridge);
  const kitClock = P.makeWallClock(); kitClock.position.set(-0.25, 2.38, KITB + 0.06); kitClock.scale.setScalar(0.66); KIT.scene.add(kitClock);
  { const sc = KIT.scene, B = KIT.BACK;
    // window back-left with a bright day sky
    box(1.45, 1.2, 0.08, '#F3EAD8', -2.25, 1.92, B + 0.06, sc, 0.05);
    const skyT = P.paperTex('kitSky', { w: 128, h: 128, draw: (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8FC0EA'); gr.addColorStop(0.62, '#CFE6F6'); gr.addColorStop(1, '#EAF2D8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(20 + i * 30, 28 + (i % 2) * 16, 16, 7, 0, 0, 7); g.fill(); } g.fillStyle = '#7FA86A'; g.fillRect(0, h - 26, w, 26); g.fillStyle = '#B5703F'; g.fillRect(0, h - 44, w * 0.4, 20); } });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.0), new THREE.MeshBasicMaterial({ map: skyT, toneMapped: false })); sky.position.set(-2.25, 1.92, B + 0.11); sc.add(sky);
    box(0.05, 1.0, 0.05, '#F3EAD8', -2.25, 1.92, B + 0.13, sc, 0.01); box(1.24, 0.05, 0.05, '#F3EAD8', -2.25, 1.92, B + 0.13, sc, 0.01);
    box(1.6, 0.08, 0.22, '#F3EAD8', -2.25, 1.3, B + 0.1, sc, 0.03);
    // counter run along the back wall left of the fridge (back-left) with kettle + fruit bowl
    box(2.3, 0.9, 0.62, '#E9E2D2', -0.05, 0.45, B + 0.34, sc, 0.04); box(2.4, 0.07, 0.7, '#5C6B7A', -0.05, 0.93, B + 0.34, sc, 0.03);
    box(0.9, 0.7, 0.36, '#DDE3E8', -0.7, 1.9, B + 0.2, sc, 0.04); box(0.9, 0.7, 0.36, '#DDE3E8', 0.35, 1.9, B + 0.2, sc, 0.04);
    box(0.3, 0.28, 0.3, '#C2504A', 0.5, 1.11, B + 0.38, sc, 0.08);
    box(1.9, 0.5, 0.05, '#C6D2D8', -0.05, 1.42, B + 0.64, sc, 0.02);
    // tiled splashback strip
    box(2.3, 0.3, 0.03, '#F3F4EE', -0.05, 1.22, B + 0.66, sc, 0.01);
    // table + two chairs (left)
    const tb = P.makeTable({ w: 1.35, d: 0.82, h: 0.77, col: '#C8925A' }); tb.position.set(-1.55, 0, -3.3); sc.add(tb);
    const chL = P.makeChair('#B5703F'); chL.position.set(-1.9, 0, -3.95); sc.add(chL);
    const chR = P.makeChair('#B5703F'); chR.position.set(-1.15, 0, -3.95); sc.add(chR);
    // high chair
    const hc = P.makeHighChair('#C8925A'); hc.position.set(0.75, 0, -3.15); sc.add(hc); KIT.highChair = hc;
    // door on the left wall
    const kd = P.makeFrontDoor({ w: 1.05, h: 2.2, color: '#6A4A30', plate: null, openTo: 1 }); kd.position.set(-4.12, 0, -4.7); kd.rotation.y = Math.PI / 2; sc.add(kd); KIT.door = kd;
    box(0.14, 2.36, 1.3, '#F3EAD8', -4.16, 1.18, -4.7, sc, 0.04);
    // calendar
    const cal = panel('kitCal', ['DEC', '12'], { w: 0.46, h: 0.58, bg: '#FBF7EC', fg: ['#B22A20', '#22315A'], font: '900 150px Inter', border: '#B22A20' }); cal.position.set(0.95, 2.05, B + 0.05); sc.add(cal);
    // fridge door dressing: drawings + magnets + notes
    const d1 = P.makeFridgeDrawing(); d1.position.set(1.52, 1.5, -5.53); sc.add(d1);
    const d2 = P.makeFridgeDrawing(); d2.position.set(2.02, 1.22, -5.53); d2.rotation.z = 0.08; d2.scale.setScalar(0.8); sc.add(d2);
    // ten blank pre-signed notes under the magnet (small on the fridge door)
    const stack = new THREE.Group(); stack.position.set(1.78, 1.42, -5.534); sc.add(stack); KIT.stack = stack;
    for (let i = 0; i < 10; i++) {
      const r = i % 2, c = Math.floor(i / 2) % 2, row = Math.floor(i / 4);
      const nt = P.makeNote('kblank' + i, { header: 'NOTE FROM HOME', lines: [], sign: 'mum', date: 'Sun' }, { w: 0.25, h: 0.176 });
      nt.position.set((c ? 0.13 : -0.13), -row * 0.185 + 0.06, 0.002 * i); nt.rotation.z = (r ? 0.05 : -0.04); stack.add(nt);
    }
    const mag = P.makeMagnet('#E23B2E', 1.9); mag.position.set(0.0, 0.27, 0.03); stack.add(mag);
    // the old yellowed note low on the lower door
    const old = P.makeNote('kold', { yellow: true, header: 'NOTE FROM HOME', lines: [{ t: 'Please excuse ______', size: 48 }, { t: 'for Rule 13.', size: 56, col: '#5A1A14' }], sign: 'none', top: 0.33 }, { w: 0.27, h: 0.19 });
    old.position.set(2.14, 0.84, -5.532); old.rotation.z = 0.07; sc.add(old); KIT.oldNote = old;
    // the note Tess writes on Friday (on the upper door, left side)
    const mine = P.makeNote('kmine', { header: 'NOTE FROM HOME', lines: [{ t: 'Please excuse Tess from the', size: 44 }, { t: 'maths test at ten thirty.', size: 44 }], sign: 'mum', top: 0.33 }, { w: 0.3, h: 0.21 });
    mine.position.set(1.52, 1.36, -5.53); mine.visible = false; sc.add(mine); KIT.mineNote = mine;
    // black pen on the table
    const pen = P.makePen('#1F3A8A'); pen.rotation.x = Math.PI / 2; pen.position.set(-1.2, 0.79, -3.15); pen.visible = false; sc.add(pen); KIT.pen = pen;
  }
  const kitMum = pg(KIT.scene, 'mum', 0.95, -4.55, 8);
  const kitTess = pg(KIT.scene, 'tess', 1.45, -4.35, 6);
  const kitWren = pg(KIT.scene, 'wren', 0.75, -3.25, 0);
  const kitChWren = pg(KIT.scene, 'wren', -1.15, -3.5, 0); kitChWren.group.visible = false;
  const kitSteth = P.makeStethoscope(); kitSteth.visible = false; KIT.scene.add(kitSteth);
  const kitPhone = P.makePhone('lock', 'mum'); kitPhone.visible = false; KIT.scene.add(kitPhone);
  KIT.steth = kitSteth; KIT.phone = kitPhone;

  // â”€â”€ FR: the fridge door, flat and BIG, for close-ups of the notes â”€â”€
  const FR = new THREE.Scene(); FR.background = new THREE.Color('#E9DDB8'); FR.environment = E.envMap; FR.environmentIntensity = 0.3;
  { const wall = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), mat({ map: P.wallpaperTex('#E6D6A6', 'frw', [3, 2]), roughness: 0.85 })); wall.position.set(0, 1.8, -0.12); FR.add(wall);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.3), mat({ color: '#F1F3EE', roughness: 0.42 })); door.position.set(0, 1.62, 0); FR.add(door);
    box(2.6, 0.05, 0.02, '#D3D8D2', 0, 3.28, 0.012, FR, 0.01); box(2.62, 0.045, 0.03, '#BFC6C0', 0, 1.06, 0.014, FR, 0.01);
    box(0.1, 0.7, 0.08, P.alumMat(), 1.15, 1.78, 0.05, FR, 0.03);
    FR.add(new THREE.HemisphereLight('#FFF6E4', '#8A7A62', 1.0));
    const keyL = new THREE.DirectionalLight('#FFF6E8', 1.45); keyL.position.set(1.4, 3.6, 4.4); keyL.target.position.set(0, 1.7, 0); FR.add(keyL, keyL.target);
    const fillL = new THREE.PointLight('#FFE9C8', 5, 8, 1.8); fillL.position.set(-1.8, 2.6, 2.8); FR.add(fillL);
  }
  // unsigned + signed note (rule beat: "only works with a parent's signature")
  const frUnsigned = P.makeNote('frUns', { header: 'NOTE FROM HOME', lines: [{ t: 'Please excuse ______', size: 46 }, { t: 'for ______.', size: 46 }], sign: 'none', top: 0.33 }, { w: 0.86, h: 0.61 }); frUnsigned.position.set(0, 1.9, 0.03); FR.add(frUnsigned);
  const frSigned = P.makeNote('frSig', { header: 'NOTE FROM HOME', lines: [{ t: 'Please excuse ______', size: 46 }, { t: 'for ______.', size: 46 }], sign: 'mum', top: 0.33 }, { w: 0.86, h: 0.61 }); frSigned.position.set(0, 1.9, 0.035); frSigned.visible = false; FR.add(frSigned);
  // a sample signed note for "any reason" (dentist / bad cold)
  const frAny = P.makeNote('frAny', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Please excuse Tess for', size: 46 }, { t: 'any reason at all.', size: 46 }], sign: 'mum', top: 0.33 }, { w: 0.86, h: 0.61 }); frAny.position.set(0, 1.9, 0.04); frAny.visible = false; FR.add(frAny);
  // ten blank pre-signed notes grid + magnet
  const frStack = new THREE.Group(); FR.add(frStack);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) {
    const i = r * 2 + c;
    const nt = P.makeNote('frb' + i, { header: 'NOTE FROM HOME', date: 'Sunday', lines: [{ t: 'Please excuse ______', size: 46 }, { t: 'for ______.', size: 46 }], sign: 'mum', top: 0.33 }, { w: 0.56, h: 0.4 });
    nt.position.set(c ? 0.31 : -0.31, 2.2 - r * 0.3, 0.02 + i * 0.001); nt.rotation.z = (i % 3 - 1) * 0.025; frStack.add(nt);
  }
  const frMag = P.makeMagnet('#E23B2E', 4.2); frMag.position.set(0, 2.5, 0.07); frStack.add(frMag);
  // the old yellowed Rule 13 note (special texture: name scribbled out)
  const oldTex = canvasTex('c3oldNote13', 780, 560, (g, w, h) => {
    g.fillStyle = '#E2C988'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(110,80,26,${(0.04 + P.rnd(i) * 0.06).toFixed(3)})`; g.beginPath(); g.arc(P.rnd(i * 2.3 + 1) * w, P.rnd(i * 4.1 + 3) * h, 8 + P.rnd(i) * 34, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(120,90,40,0.5)'; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = 'rgba(80,60,30,0.22)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.5, 20); g.lineTo(w * 0.5 + 6, h - 20); g.stroke();
    g.fillStyle = '#2A3A6A'; g.font = '800 36px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NOTE FROM HOME', w / 2, 62);
    g.fillStyle = '#B22A20'; g.fillRect(w * 0.22, 86, w * 0.56, 4);
    g.textAlign = 'left'; g.fillStyle = '#22315A'; g.font = 'italic 700 46px Caladea, Georgia, serif';
    g.fillText('Please excuse', 84, 208);
    // scribbled-out name over the blank line
    g.strokeStyle = '#22315A'; g.lineWidth = 4; g.beginPath(); g.moveTo(84, 268); g.lineTo(w - 76, 268); g.stroke();
    g.strokeStyle = '#1A1A1E'; g.lineWidth = 8; g.lineCap = 'round';
    for (let i = 0; i < 12; i++) { g.beginPath(); const yy = 232 + i * 6; g.moveTo(408, yy + (i % 2 ? 3 : -3)); g.bezierCurveTo(470, yy - 18, 560, yy + 18, 690, yy + (i % 2 ? -4 : 4)); g.stroke(); }
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(420 + i * 42, 222); g.lineTo(436 + i * 42, 280); g.stroke(); }
    g.fillStyle = '#5A1A14'; g.font = 'italic 700 58px Caladea, Georgia, serif'; g.fillText('for Rule 13.', 84, 356);
    g.fillStyle = 'rgba(40,50,80,0.5)'; g.font = 'italic 700 30px Caladea, Georgia, serif'; g.fillText('(no signature)', 84, 486);
  });
  const frOld = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.605), new THREE.MeshStandardMaterial({ map: oldTex, roughness: 0.92, side: THREE.DoubleSide })); frOld.position.set(0, 0.92, 0.04); frOld.rotation.z = 0.025; FR.add(frOld); frOld.visible = false;
  // Tess's Friday note: first line only, then both lines
  const frMineA = P.makeNote('frMineA', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Please excuse Tess from the', size: 46 }, { t: 'maths test at ten thirty.', size: 46 }], sign: 'mum', top: 0.33 }, { w: 0.88, h: 0.62 }); frMineA.position.set(0, 1.9, 0.04); frMineA.visible = false; FR.add(frMineA);
  const frMineB = P.makeNote('frMineB', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Please excuse Tess from the', size: 44 }, { t: 'maths test at ten thirty.', size: 44 }, { t: 'Wren has a bad cough and kept', size: 44 }, { t: 'Tess awake all night.', size: 44 }], sign: 'mum', top: 0.3 }, { w: 0.88, h: 0.62 }); frMineB.position.set(0, 1.9, 0.045); frMineB.visible = false; FR.add(frMineB);
  // Mum's Monday note: as written (two lines)
  const frMumA = P.makeNote('frMumA', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Wren has finished coughing.', size: 46 }, { t: 'She will sleep tonight.', size: 46 }], sign: 'mum', top: 0.33 }, { w: 0.88, h: 0.62 }); frMumA.position.set(0, 1.9, 0.04); frMumA.visible = false; FR.add(frMumA);
  const frMumB = P.makeNote('frMumB', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Wren has finished coughing.', size: 44 }, { t: 'She will sleep tonight.', size: 44 }, { t: 'And Tess will sit her maths', size: 44 }, { t: 'test on Monday.', size: 44 }], sign: 'mum', top: 0.3 }, { w: 0.88, h: 0.62 }); frMumB.position.set(0, 1.9, 0.045); frMumB.visible = false; FR.add(frMumB);
  const frPen = P.makePen('#B22A20'); frPen.position.set(0.34, 1.84, 0.08); frPen.rotation.z = -0.7; frPen.rotation.x = 0.5; frPen.visible = false; FR.add(frPen);
  const frKnee = P.makeNote('frKnee', { header: 'NOTE FROM HOME', date: 'Friday', lines: [{ t: 'Please excuse Tess from', size: 46 }, { t: 'cross-country.', size: 46 }, { t: 'Tess has a bad knee.', size: 52, col: '#5A1A14' }], sign: 'mum', top: 0.3 }, { w: 0.88, h: 0.62 }); frKnee.position.set(0, 1.9, 0.04); frKnee.visible = false; FR.add(frKnee);
  const frThroat = P.makeNote('frThroat', { header: 'NOTE FROM HOME', date: 'November', lines: [{ t: 'Please excuse Tess from', size: 46 }, { t: 'school.', size: 46 }, { t: 'Tess has a sore throat.', size: 52, col: '#5A1A14' }], sign: 'mum', top: 0.3 }, { w: 0.88, h: 0.62 }); frThroat.position.set(0, 1.9, 0.04); frThroat.visible = false; FR.add(frThroat);

  // â”€â”€ WAIT: the dentist waiting room (mint walls, row of chairs, tooth poster, TUESDAY calendar, fish tank, clock) â”€â”€
  const WAIT = P.makeHall(E, { wall: '#BFD8D2', key: 'wait', wallKind: 'plain', floor: '#B9BEC4', ceil: '#EEF4F2', trim: '#F3EAD8', w: 7.6, depth: 5.4, h: 2.85, holes: [], lampCol: '#F0FAFF', lampI: 18, hemiSky: '#D8ECF0', hemiGround: '#6A6A60', hemiI: 1.0, dirCol: '#FFF8F0', dirI: 1.3, dirPos: [-2.4, 3.8, 2.6], dirTgt: [0, 1.0, -3], runner: null, shadowBox: 5.5, amb: 0.3, bg: '#E4EEF0', lampX: 0, lampZ: -2.6 });
  { const sc = WAIT.scene, B = WAIT.BACK;
    for (let i = 0; i < 6; i++) {
      const ch = P.makeHallChair(i % 2 ? '#3FA7A0' : '#3C7BD8'); ch.position.set(-1.35 + i * 0.56, 0, B + 0.62); sc.add(ch);
    }
    const wc = P.makeWallClock(); wc.position.set(0.2, 2.35, B + 0.06); wc.scale.setScalar(0.72); sc.add(wc); wc.userData.set(10, 15);
    const tp = P.makePoster('waitTooth', 'BRUSH TWICE', ['FLOSS DAILY', 'SEE YOU IN SIX', 'MONTHS'], { w: 0.86, h: 1.08, bg: '#F6FBF8', fg: '#22315A', accent: '#3FA7A0' }); tp.position.set(-2.3, 1.75, B + 0.06); sc.add(tp);
    const cal = panel('waitCal', ['TUESDAY', 'DENTIST'], { w: 1.15, h: 0.72, bg: '#FBF7EC', fg: ['#B22A20', '#22315A'], font: '900 110px Inter', border: '#B22A20' }); cal.position.set(1.9, 1.95, B + 0.06); cal.rotation.z = 0.02; sc.add(cal);
    // fish tank on a stand, left corner
    box(1.0, 0.55, 0.55, '#8A5A3A', -2.65, 0.275, -1.4, sc, 0.04); box(0.94, 0.55, 0.5, '#7FC8E8', -2.65, 0.86, -1.4, sc, 0.06);
    box(0.98, 0.06, 0.54, '#22315A', -2.65, 1.16, -1.4, sc, 0.02);
    WAIT.fish = new THREE.Group(); WAIT.fish.position.set(-2.65, 0.86, -1.4); sc.add(WAIT.fish);
    [[-0.22, 0.08], [0.15, -0.06], [0.02, 0.12]].forEach(([fx, fy], i) => { const f = box(0.11, 0.055, 0.03, i ? '#E2673A' : '#F2C230', fx, fy, 0.2, WAIT.fish, 0.02); f.rotation.z = i ? 0.08 : -0.06; });
    // low table with magazines, centre front
    box(1.1, 0.06, 0.6, '#B5703F', 0.3, 0.4, -2.9, sc, 0.04); [[-0.2, -2.66], [0.8, -2.66], [-0.2, -3.14], [0.8, -3.14]].forEach(([x, z]) => box(0.06, 0.4, 0.06, '#8A5A3A', x, 0.2, z, sc, 0.02));
    const mg1 = panel('waitMg', ['THE WEEKLY', 'TEETH'], { w: 0.32, h: 0.22, bg: '#E8F2F8', fg: '#22315A', font: '900 90px Inter', border: '#2E6FB0' }); mg1.rotation.x = -Math.PI / 2; mg1.position.set(0.18, 0.44, -2.9); mg1.rotation.z = 0.2; sc.add(mg1);
    // reception window (glass) on the right side
    box(0.1, 1.1, 1.8, '#F3EAD8', 3.35, 1.55, -2.4, sc, 0.04); box(0.06, 0.86, 1.56, P.glow('#DCF0F4', 0.5), 3.28, 1.55, -2.4, sc, 0.03);
    const rec = panel('waitRec', ['RECEPTION'], { w: 1.0, h: 0.2, bg: '#22315A', fg: '#F2D37A', font: '900 90px Inter' }); rec.rotation.y = -Math.PI / 2; rec.position.set(3.28, 2.28, -2.4); sc.add(rec);
  }
  const waitDanny = pg(WAIT.scene, 'danny', -0.79, -4.72, 0);
  const waitRecep = pg(WAIT.scene, 'recep', 2.75, -3.6, -70); waitRecep.group.visible = false;
  const waitGranny = pg(WAIT.scene, 'granny', 0.33, -4.73, 0);
  const waitKidC = pg(WAIT.scene, 'kidC', 1.45, -4.74, 0);

  // â”€â”€ HALL: the school hall on a rainy cross-country afternoon (big window back, chairs) â”€â”€
  const HALL = P.makeHall(E, { wall: '#D9C7A4', key: 'hall', wallKind: 'plain', floor: '#A9793F', ceil: '#EFE7D6', trim: '#3E5C8C', w: 8.4, depth: 8.0, h: 3.75, holes: [], lampCol: '#FFF2DE', lampI: 12, hemiSky: '#C6D6E8', hemiGround: '#5E5A50', hemiI: 0.8, dirCol: '#DCE8F8', dirI: 0.85, dirPos: [1.5, 4.2, 2.5], dirTgt: [0.5, 1.4, -4], runner: null, shadowBox: 7, amb: 0.22, bg: '#C8D4E0', lampX: 0, lampZ: -4.0 });
  { const sc = HALL.scene, B = HALL.BACK;
    // big window
    box(3.5, 2.15, 0.1, '#F3EAD8', 0.65, 2.15, B + 0.06, sc, 0.05);
    const rainTex = P.paperTex('rainGlass', { w: 320, h: 200, draw: (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7E96B4'); gr.addColorStop(0.6, '#9FB2C6'); gr.addColorStop(1, '#B8C6D0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(60,84,110,0.55)'; for (let i = 0; i < 9; i++) g.fillRect((i * 47) % w, h * 0.52 - (i % 3) * 8, 30, h * 0.5);
      g.fillStyle = '#6A8A5A'; g.fillRect(0, h - 26, w, 26);
      g.strokeStyle = 'rgba(230,240,250,0.55)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = (i * 53.3) % w, y = (i * 31.7) % (h - 30); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + 22); g.stroke(); }
      // tiny runners in the rain
      g.fillStyle = '#E8B21C'; for (let i = 0; i < 4; i++) g.fillRect(70 + i * 46, h - 62 - (i % 2) * 3, 8, 16);
    } });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(3.26, 1.92), new THREE.MeshBasicMaterial({ map: rainTex, toneMapped: false })); glass.position.set(0.65, 2.15, B + 0.12); sc.add(glass);
    box(0.07, 1.92, 0.07, '#F3EAD8', 0.65, 2.15, B + 0.14, sc, 0.02); box(3.26, 0.07, 0.07, '#F3EAD8', 0.65, 2.15, B + 0.14, sc, 0.02);
    box(3.7, 0.1, 0.24, '#F3EAD8', 0.65, 1.03, B + 0.12, sc, 0.03);
    // benches / chairs along the left
    [[-1.55, -3.35], [-1.0, -3.4], [-2.1, -3.3]].forEach(([x, z]) => { const ch = P.makeHallChair('#3C7BD8'); ch.position.set(x, 0, z); sc.add(ch); });
    // wall bars + notice on right
    const pn = P.makePoster('hallP', 'SPORTS DAY', ['CROSS-COUNTRY', 'FRIDAY Â· RAIN OR SHINE'], { w: 0.95, h: 1.2, bg: '#EAF2F8', fg: '#22315A', accent: '#2E6FB0' }); pn.position.set(3.1, 1.9, B + 0.06); sc.add(pn);
    // ceiling lights
    box(0.26, 0.05, 1.5, P.glow('#FFF8EA', 1.0), 0, 3.69, -3.0, sc, 0.03);
  }
  const hallTess = pg(HALL.scene, 'tess', -1.28, -3.56, 14);

  // â”€â”€ CANT: the school canteen from the yard (serving hatch with Callum's mum, clock 10:10, ambulance pulls up) â”€â”€
  const CANT = new THREE.Scene(); CANT.background = new THREE.Color('#9FBAD6'); CANT.environment = E.envMap; CANT.environmentIntensity = 0.3;
  { const gr = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), mat({ color: '#7E8790', roughness: 0.95 })); gr.rotation.x = -Math.PI / 2; gr.position.set(0, 0, 6); gr.receiveShadow = true; CANT.add(gr);
    box(26, 0.14, 9, '#B9BEC6', 0, 0.07, -2.4, CANT, 0.03);
    box(16, 3.7, 3.2, mat({ map: P.wallpaperTex('#C98A5A', 'cant', [8, 2]), roughness: 0.85 }), 0, 1.85, -8.2, CANT, 0.05);
    box(16.7, 0.34, 3.6, '#4A4038', 0, 3.87, -8.2, CANT, 0.05);
    // serving hatch
    box(3.0, 1.5, 0.12, '#2A2A33', 0, 1.72, -6.56, CANT, 0.05);
    box(3.2, 0.1, 0.6, '#E3D2B4', 0, 1.02, -6.36, CANT, 0.04);
    box(0.5, 0.42, 0.4, '#C6D0D8', -1.05, 1.28, -6.2, CANT, 0.08); box(0.44, 0.4, 0.36, '#C6D0D8', 0.95, 1.27, -6.2, CANT, 0.08);
    const mn = panel('cantMenu', ['CHIPS Â· SOUP Â· JACKETS'], { w: 2.7, h: 0.2, bg: '#22315A', fg: '#F2D37A', font: '800 64px Inter' }); mn.position.set(0, 2.62, -6.52); CANT.add(mn);
    box(4.6, 0.55, 0.16, '#22315A', 0, 3.22, -6.56, CANT, 0.05);
    const sg = panel('cantSign', ['SCHOOL CANTEEN'], { w: 4.3, h: 0.44, bg: '#22315A', fg: '#F2D37A', font: '900 130px Inter' }); sg.position.set(0, 3.22, -6.46); CANT.add(sg);
    const cc = P.makeWallClock(); cc.position.set(-3.9, 2.7, -6.56); cc.scale.setScalar(0.9); CANT.add(cc); cc.userData.set(10, 10);
    // windows either side + door
    [-4.6, 4.6].forEach((wx) => { box(2.0, 1.3, 0.1, '#E6DCC6', wx, 2.0, -6.56, CANT, 0.04); box(1.74, 1.04, 0.08, new THREE.MeshStandardMaterial({ color: '#9FC4E2', roughness: 0.2 }), wx, 2.0, -6.5, CANT, 0.03); });
    [-5.2, 5.4].forEach((tx) => { box(0.12, 0.72, 1.5, '#B5703F', tx, 0.74, -3.4, CANT, 0.04); box(0.9, 0.08, 0.08, '#8A5A3A', tx, 0.08, -3.9, CANT, 0.03); box(0.9, 0.08, 0.08, '#8A5A3A', tx, 0.08, -2.9, CANT, 0.03); });
    CANT.add(new THREE.HemisphereLight('#DCEAF6', '#6A6454', 1.05));
    const sun = new THREE.DirectionalLight('#FFF3DC', 1.75); sun.position.set(7, 12, 10); sun.target.position.set(0, 1, -2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.5, far: 40 }); CANT.add(sun, sun.target);
  }
  const cantMum = pg(CANT, 'canteen', 0.05, -6.05, 0);
  const cantAmb = P.makeAmbulance(); cantAmb.position.set(2.0, 0, 1.4); cantAmb.rotation.y = -0.22; cantAmb.visible = false; CANT.add(cantAmb);
  const cantCallum = pg(CANT, 'callum', 3.9, -5.35, 0, { height: 1.72 });
  const cantNote = P.makeNote('cantNote', { header: 'NOTE FROM HOME', date: 'Friday', lines: [{ t: 'Please excuse Callum,', size: 48 }, { t: "his mum's in hospital.", size: 48 }], sign: 'mum', top: 0.33 }, { w: 0.62, h: 0.44 }); cantNote.position.set(3.9, 1.2, -5.55); cantNote.visible = false; CANT.add(cantNote);
  { const ct = P.makeTable({ w: 1.15, d: 0.66, h: 0.74, col: '#C8925A' }); ct.position.set(4.35, 0, -4.05); CANT.add(ct);
    const cc = P.makeChair('#B5703F'); cc.position.set(4.35, 0, -4.62); CANT.add(cc);
    const cs = P.makeSheet('cantTest', { header: 'MATHS TEST', sub: 'Name: Callum', lines: ['1.  12 ? 8 =', '2.  144 ? 12 =', '3.  ? of 48 ='] }, { w: 0.4, h: 0.28 }); cs.rotation.x = -Math.PI / 2; cs.rotation.z = 0.12; cs.position.set(4.35, 0.748, -4.0); cs.visible = false; CANT.add(cs); CANT.testSheet = cs; }

  // â”€â”€ SNOW: school front snowed under (SN = same builder, snow mode) â”€â”€
  const snHead = pg(SN.sc, 'head', -1.1, 1.6, 14);
  const snCaretaker = pg(SN.sc, 'caretaker', 0.55, 2.4, -18);
  const snShovel = P.makeShovel(); snShovel.position.set(1.06, 0, 2.3); snShovel.rotation.set(0.2, 0.1, -0.55); snShovel.visible = false; SN.sc.add(snShovel);
  const snKids = [pg(SN.sc, 'kidA', -2.2, 0.6, 20), pg(SN.sc, 'kidC', -1.5, 0.1, 8), pg(SN.sc, 'kidD', -0.3, -0.4, -6), pg(SN.sc, 'kidB', 0.9, -0.9, -10), pg(SN.sc, 'priya', 2.0, 0.3, -16)];
  const snTess = pg(SN.sc, 'tess', -0.7, 1.9, 12);

  // â”€â”€ SC cast (day school front) â”€â”€
  const scTess = pg(SC.sc, 'tess', 1.05, 2.2, -12);
  const scTeacher = pg(SC.sc, 'teacher', -1.5, 1.5, 20);
  const scSam = pg(SC.sc, 'sam', -3.0, 1.2, 8);
  const scPriya = pg(SC.sc, 'priya', 2.9, 1.4, -16);
  const scMum = pg(SC.sc, 'mum', -2.1, 3.4, 10); scMum.group.visible = false;
  const scWren = pg(SC.sc, 'wren', -1.6, 2.9, 10); scWren.group.visible = false;
  const scCallum = pg(SC.sc, 'callum', -0.6, 1.3, 10);
  const scTess2 = pg(SC.sc, 'tess', 1.05, 2.2, -12);   // used as the running-kit / second Tess pose when needed
  // cross-country start bib for scTess (a little paper number on the jacket)
  const scBib = panel('scBib', ['27'], { w: 0.26, h: 0.2, bg: '#F3EAD8', fg: '#22315A', font: '900 130px Inter', border: '#22315A' }); scBib.position.set(1.05, 1.0, 2.34); scBib.visible = false; SC.sc.add(scBib);

  // â”€â”€ GN cast (night at the gate) â”€â”€
  const gnMum = pg(GN.sc, 'mum', 1.35, 4.75, 12);
  const gnTess = pg(GN.sc, 'tess', 2.3, 4.95, -4);
  const gnWren = pg(GN.sc, 'wren', 1.7, 4.8, 12);
  // location-aware idle: Wren is carried/held almost every shot -> gentle rock; seated long-wait kids shift a little
  [kitWren, kitChWren, scWren, gnWren].forEach((w) => (w.idleMode = 'rock'));
  const gnNote = P.makeNote('gnNote', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Wren has finished coughing.', size: 44 }, { t: 'She will sleep tonight.', size: 44 }, { t: 'And Tess will sit her maths', size: 44 }, { t: 'test on Monday.', size: 44 }], sign: 'mum', top: 0.3 }, { w: 0.44, h: 0.31 }); gnNote.position.set(1.62, 1.2, 4.6); gnNote.visible = false; GN.sc.add(gnNote);
  const gnNote2 = P.makeNote('gnNote2', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Wren has finished coughing.', size: 44 }, { t: 'She will sleep tonight.', size: 44 }], sign: 'mum', top: 0.33 }, { w: 0.44, h: 0.31 }); gnNote2.position.set(1.62, 1.2, 4.6); gnNote2.visible = false; GN.sc.add(gnNote2);
  // the big readable version of Mum's note, flat in front of the hatch for the writing close-up
  const gnBigA = P.makeNote('gnBigA', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Wren has finished coughing.', size: 46 }, { t: 'She will sleep tonight.', size: 46 }], sign: 'mum', top: 0.33 }, { w: 0.8, h: 0.57 }); gnBigA.position.set(3.3, 1.5, 4.3); gnBigA.visible = false; GN.sc.add(gnBigA);
  const gnBigB = P.makeNote('gnBigB', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Wren has finished coughing.', size: 44 }, { t: 'She will sleep tonight.', size: 44 }, { t: 'And Tess will sit her maths', size: 44 }, { t: 'test on Monday.', size: 44 }], sign: 'mum', top: 0.3 }, { w: 0.8, h: 0.57 }); gnBigB.position.set(3.3, 1.5, 4.32); gnBigB.visible = false; GN.sc.add(gnBigB);
  const gnSlip = P.makeNote('gnSlip', { header: 'NOTE FROM HOME', date: 'Friday 12', lines: [{ t: 'Wren has finished coughing.', size: 44 }, { t: 'She will sleep tonight.', size: 44 }, { t: 'And Tess will sit her maths', size: 44 }, { t: 'test on Monday.', size: 44 }], sign: 'mum', top: 0.3 }, { w: 0.36, h: 0.255 }); gnSlip.position.set(3.3, 1.27, 4.9); gnSlip.visible = false; GN.sc.add(gnSlip);

  // ==== SHOTS ====


  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  //  SHOTS
  // â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
  const STAND = (o = {}) => ({ legs: 'stand', mood: 'neutral', armL: POSE.down, armR: POSE.down, talk: 0, blink: 0, look: [0, 0], bob: 0.02, ...o });
  const SIT = (o = {}) => ({ legs: 'sit', mood: 'neutral', armL: [52, -8], armR: [52, 8], talk: 0, blink: 0, look: [0, 0], ...o });
  const SC_ALL = [scTess, scTeacher, scSam, scPriya, scMum, scWren, scCallum, scTess2, scBib];
  const COR_ALL = [corTess, corSec, corHead, corSam, corPriya, corCallum, corTeacher, corPhone, corBag];
  const CLS_ALL = [clsTess, clsDanny, clsSam, clsPriya, clsKidA, clsKidB, clsTeacher, clsCallum];
  const OFF_ALL = [offSec, offTess, offMum, offNote];
  const KIT_ALL = [kitMum, kitTess, kitWren, kitChWren, kitSteth, kitPhone, KIT.pen];
  const WAIT_ALL = [waitDanny, waitRecep, waitGranny, waitKidC];
  const CANT_ALL = [cantMum, cantAmb, cantCallum, cantNote, CANT.testSheet];
  const SN_ALL = [snHead, snCaretaker, snShovel, ...snKids, snTess];
  const GN_ALL = [gnMum, gnTess, gnWren, gnNote, gnNote2, gnBigA, gnBigB, gnSlip];
  const FR_ALL = [frUnsigned, frSigned, frAny, frStack, frOld, frMineA, frMineB, frMumA, frMumB, frPen, frKnee, frThroat];
  const hide = (arr) => arr.forEach((o) => { if (o && (o.group || o).visible !== undefined) (o.group || o).visible = false; });
  // Wren on Mum's hip: Mum at (x,z) facing deg; side +1 is Mum's left; y = Wren's root height (0 = dangling feet at floor)
  const putHipG = (w, self, x, z, deg, side = 1, y = 0.40, fwd = 0.06, wdeg = 0) => {
    const th = deg * D2R, rx = Math.cos(th), rz = -Math.sin(th), fx = Math.sin(th), fz = Math.cos(th);
    w.group.visible = true;
    w.at(x + rx * side * 0.34 + fx * fwd, y, z + rz * side * 0.34 + fz * fwd).turn(deg + wdeg);
  };
  // the rest of the class in the maths room
  const clsFill = (t) => {
    clsSam.at(-1.95, -0.04, -3.48).turn(0).set(SIT({ mood: 'neutral', look: [0.2, 0] }));
    clsPriya.at(-0.35, -0.04, -4.58).turn(0).set(SIT({ mood: 'neutral', look: [0, 0] }));
    clsKidA.at(1.35, -0.04, -4.88).turn(0).set(SIT({ mood: 'happy', look: [0, 0] }));
    clsKidB.at(-1.95, -0.04, -5.08).turn(0).set(SIT({ mood: 'neutral', look: [0, 0] }));
    clsTeacher.at(-2.75, 0, -5.85).turn(8).set(STAND({ mood: 'happy', armL: POSE.hips, armR: [70, 10], look: [0.3, 0], blink: bio(t, 'clsTeacher') }));
  };
  const clsReset = () => { clsBoard.visible = true; clsBoard2.visible = false; clsSheet.visible = true; clsSheetC.visible = false; clsCallum.group.visible = false; clsTess.group.visible = true; };

  // â”€â”€ S00 Â· "In this town, whatever reason you write on a note from home comes true." â”€â”€
  { const st = cut(0);
    add({ id: 'S00', at: st, note: 'crane-down over the school gates on a bright day: Tess walks in, the TOWN SCHOOL sign behind her', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(SC_ALL); const k = eio(clamp(lt / d));
      const z = lerp(4.4, 2.2, k);
      scTess.at(1.05, 0, z).turn(-8).set({ legs: 'walk', phase: lt * 6, mood: 'neutral', armL: POSE.forward, armR: POSE.forward, talk: 0, blink: bio(t, 'scTess'), look: [0, 0] });
      scTeacher.at(-1.6, 0, 0.9).turn(16).set(STAND({ mood: 'happy', look: [0.2, 0], blink: bio(t, 'scTeacher') }));
      scSam.at(-3.0, 0, 1.3).turn(10).set(STAND({ mood: 'happy', armR: [40, 10], blink: bio(t, 'scSam') }));
      scPriya.at(2.7, 0, 0.7).turn(-14).set(STAND({ mood: 'happy', armL: POSE.forward, blink: bio(t, 'scPriya') }));
      shoot(SC.sc, V3(1.35, 3.4, 8.0), V3(0.6, 2.0, 5.9), V3(0.9, 1.32, 2.6), V3(0.9, 1.15, 2.2), k, { ...LOOKS.day, fov: 40 }, t);
      blit(); softSun(0.32, 0.84, 0.1);
    } });
    cue(st + 0.12, 'whoosh', { gain: 0.35, dur: 1.4 }); cue(st + 0.5, 'birds', { gain: 0.28, dur: 1.8 }); }

  // â”€â”€ S01 Â· "The school believes it. So does your body." â”€â”€
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'fridge close-up: a signed NOTE FROM HOME, the blank reason waiting; push in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(FR_ALL); frStack.visible = false; frUnsigned.visible = false; frSigned.visible = true;
      const k = eo(clamp(lt / d));
      shoot(FR, V3(0.14, 2.0, 3.5), V3(-0.04, 1.95, 2.55), V3(0, 1.9, 0), V3(0, 1.9, 0), k, { ...LOOKS.paper, fov: 34, minD: 0.8 }, t);
      blit(); vignette2D(0.16, '20,14,4');
    } });
    cue(st + 0.1, 'slide', { gain: 0.3 }); cue(Wd('body', 1), 'thud', { gain: 0.35 }); }

  // â”€â”€ S02 Â· "Write 'bad cold', and you get the cold before the register." â”€â”€
  { const st = cut(2), tr = Wd('register', 2);
    add({ id: 'S02', at: st, note: 'the Year Seven maths room: Tess at her desk mid-sneeze, the register on the teacher desk, the class looking round', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CLS_ALL); clsReset();
      const k = eo(clamp(lt / d)), sn = clamp((t - (tr - 0.55)) / 0.16) * (1 - clamp((t - (tr - 0.36)) / 0.3));
      clsTess.at(-0.35, -0.04, -2.98).turn(0).set(SIT({ mood: 'worried', armL: [108 + 26 * sn, -34], armR: [50, 8], head: [0, 10 + 14 * sn, 3], sweat: sn, look: [0, 0.1], blink: sn > 0.3 ? 1 : bio(t, 'clsTess') }));
      clsFill(t);
      const ll = Wd('bad', 2);
      clsDanny.at(1.35, -0.04, -3.28).turn(-12).set(SIT({ look: [-0.5, 0], mood: t > ll ? 'worried' : 'neutral' }));
      clsSam.at(-1.95, -0.04, -3.48).turn(12).set(SIT({ look: [0.5, 0], mood: 'worried' }));
      shoot(CLS.scene, V3(0.55, 1.65, 0.9), V3(-0.05, 1.35, -0.6), V3(-0.3, 1.05, -3.2), V3(-0.35, 1.0, -3.0), k, { ...LOOKS.room, fov: 36 }, t);
      blit();
      puffs2D(t, { x: 0.42, y: 0.42, n: 10, a: 0.5, spread: 0.11, rise: 0.16, seed: 4 });
    } });
    cue(st + 0.25, 'inhale', { gain: 0.45, dur: 0.5 }); cue(tr - 0.2, 'pop', { gain: 0.45 }); }

  // â”€â”€ S03 Â· "Write 'dodgy knee', and you get the limp before the bell." â”€â”€
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'corridor: Tess limps toward camera holding her right knee, other kids streaming past the lockers', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(COR_ALL); const k = eo(clamp(lt / d));
      const z = lerp(-6.3, -4.2, k), x = 0.35;
      corTess.at(x, 0, z).turn(2).set({ legs: 'walk', phase: lt * 4.6, mood: 'worried', armL: [22, -8], armR: [64, -24], lean: 7, look: [0, 0.15], blink: bio(t, 'corTess'), head: [0, 8, 4] });
      corSam.at(-1.55, 0, lerp(-7.6, -4.9, k)).turn(4).set({ legs: 'walk', phase: lt * 6 + 1, mood: 'neutral', armL: POSE.down, armR: POSE.down, look: [0.3, 0] });
      corPriya.at(1.75, 0, lerp(-8.2, -5.4, k)).turn(-6).set({ legs: 'walk', phase: lt * 6 + 2, mood: 'neutral', look: [-0.3, 0] });
      corCallum.at(0.95, 0, lerp(-9.2, -6.9, k)).turn(-8).set({ legs: 'walk', phase: lt * 5.4 + 0.6, mood: 'neutral', look: [0, 0] });
      shoot(COR.scene, V3(0.65, 1.5, 0.5), V3(0.3, 1.22, -1.1), V3(0.3, 0.95, -4.6), V3(0.35, 0.92, -4.3), k, { ...LOOKS.room, fov: 38 }, t);
      blit();
    } });
    cue(st + 0.15, 'steps', { gain: 0.3, dur: 1.2 }); cue(Wd('bell', 3), 'ding', { gain: 0.25 }); }

  // â”€â”€ S04 Â· "But a note only works with a parent's signature. Sign it, and any reason becomes a note from home." â”€â”€
  { const st = cut(4), tSign = Wd('Sign', 5);
    add({ id: 'S04', at: st, note: 'fridge close-up: the blank note with no signature; as the line says "sign it", the red signature and the SIGNED stamp land; camera pushes in on the signature', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(FR_ALL); frStack.visible = false;
      const signed = t >= tSign;
      frUnsigned.visible = !signed; frSigned.visible = signed;
      const k = eo(clamp(lt / d)), k2 = eio(clamp((t - tSign + 0.15) / 1.3));
      shoot(FR, V3(0.16, 2.0, 3.5), V3(0.28, 1.72, 2.35), V3(0, 1.9, 0), V3(0.24, 1.54, 0), k * 0.45 + k2 * 0.55, { ...LOOKS.paper, fov: 34, minD: 0.8 }, t);
      blit(); vignette2D(0.16, '20,14,4');
    } });
    cue(st + 0.05, 'slide', { gain: 0.3 }); cue(tSign, 'stamp', { gain: 0.7 }); cue(tSign + 0.12, 'ding', { gain: 0.3 }); }

  // â”€â”€ S05 Â· "It stays true until the hand that signed it writes another one. That's the rule." â”€â”€
  { const st = cut(6), tr = Wd('rule', 7);
    add({ id: 'S05', at: st, note: 'the kitchen: Mum beside the fridge, hand on the magnet, Tess under her arm; the signed notes stay put; push in as the rule lands', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = false; KIT.door.userData.setOpen(0); kitClock.userData.set(8, 5);
      const k = eo(clamp(lt / d));
      kitMum.at(1.02, 0, -4.62).turn(14).set(STAND({ mood: 'happy', armL: [76, -18], armR: POSE.down, talk: 0, look: [0.25, 0.1], blink: bio(t, 'kitMum'), bob: 0.02 + 0.015 * Math.sin(t * 3) }));
      kitTess.at(0.36, 0, -4.2).turn(-12).set(STAND({ mood: 'neutral', armL: POSE.hips, armR: [76, 14], talk: 0, look: [0.5, 0.15], blink: bio(t, 0.4) }));
      shoot(KIT.scene, V3(-0.1, 1.6, 2.9), V3(0.45, 1.4, 1.6), V3(0.72, 1.18, -4.9), V3(1.1, 1.28, -5.3), k, { ...LOOKS.room, fov: 38 }, t);
      blit();
      if (t > tr - 0.5) sparkles2D(t, { x: 0.7, y: 0.36, n: 8, spread: 0.06, dy: 0.06, a: 0.55 * clamp((t - (tr - 0.5)) / 0.5), seed: 7, col: '255,220,140' });
    } });
    cue(st + 0.1, 'whoosh', { gain: 0.3, dur: 0.7 }); cue(tr - 0.05, 'tock', { gain: 0.6 }); }

  // â”€â”€ S06 Â· "Danny in my maths class wrote 'dentist appointment' in October." â”€â”€
  { const st = cut(8);
    add({ id: 'S06', at: st, note: 'the maths room: Danny two desks back has his hand up, very pleased with himself; Tess turns in her seat', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CLS_ALL); clsReset(); clsSheet.visible = true;
      const k = eo(clamp(lt / d));
      clsFill(t);
      clsTess.at(-0.35, -0.04, -2.98).turn(0).set(SIT({ mood: 'neutral', look: [0.4, 0], armL: [50, -6], armR: [50, 8] }));
      clsDanny.at(1.35, -0.04, -3.28).turn(-4).set(SIT({ mood: 'grin', armR: [126, -10], armL: [52, 8], look: [0, 0.1], talk: 0, blink: bio(t, 0.6), bob: 0.02 }));
      clsTeacher.at(-2.7, 0, -5.9).turn(26).set(STAND({ mood: 'neutral', armR: [70, 10], look: [0.5, 0] }));
      shoot(CLS.scene, V3(0.25, 1.5, 0.55), V3(0.72, 1.32, -0.5), V3(1.15, 1.05, -3.3), V3(1.32, 1.08, -3.28), k, { ...LOOKS.room, fov: 36 }, t);
      blit();
    } });
    cue(st + 0.1, 'whoosh', { gain: 0.25, dur: 0.6 }); cue(st + 0.4, 'tock', { gain: 0.25 }); }

  // â”€â”€ S07 Â· "His jaw locked open at the first bell." â”€â”€
  { const st = cut(9), tb = Wd('bell', 9);
    add({ id: 'S07', at: st, note: 'snap close-up on Danny: jaw wide open, hands flying to his face, eyes round; the class turns as one', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CLS_ALL); clsReset();
      const k = eio(clamp(lt / d)), jolt = clamp((t - (tb - 0.45)) / 0.12);
      clsTess.at(-0.35, -0.04, -2.98).turn(20).set(SIT({ mood: 'shock', look: [0.5, 0], armL: [60, -10], armR: [60, 10], blink: 0 }));
      clsDanny.at(1.35, -0.04, -3.28).turn(-8).set(SIT({ mood: 'shock', talk: 0.85 + 0.15 * Math.sin(t * 22), armL: [96 + 8 * jolt, -46], armR: [96 + 8 * jolt, 46], look: [0, 0], blink: 0, head: [0, -8, 0], sweat: 0.8 * clamp((t - tb + 0.9) / 0.5), bob: 0.03 * jolt }));
      clsSam.at(-1.95, -0.04, -3.48).turn(10).set(SIT({ mood: 'shock', look: [0.6, 0], blink: 0 }));
      shoot(CLS.scene, V3(1.02, 1.38, -1.15), V3(1.3, 1.32, -1.95), V3(1.36, 1.2, -3.28), V3(1.36, 1.22, -3.28), k, { ...LOOKS.room, fov: 30, minD: 0.7 }, t);
      blit(); vignette2D(0.24, '0,0,0');
    } });
    cue(st + 0.08, 'inhale', { gain: 0.4, dur: 0.35 }); cue(tb - 0.25, 'zip', { gain: 0.35, dur: 0.3 }); cue(tb, 'thud', { gain: 0.55 }); }

  // â”€â”€ S08 Â· "He's been in that waiting room every Tuesday since. His teeth are perfect. He still has to go." â”€â”€
  { const st = cut(10), tp = Wd('perfect', 11);
    add({ id: 'S08', at: st, note: 'dentist waiting room: Danny sits between a granny and a small kid under the TUESDAY calendar; push in on his perfect teeth as they sparkle', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(WAIT_ALL); const k = eo(clamp(lt / d)), k2 = eio(clamp((t - tp + 0.35) / 1.2));
      waitDanny.at(-0.79, -0.018, -4.72).turn(0).set(SIT({ mood: t > tp - 0.15 ? 'grin' : 'neutral', armL: [46, -6], armR: [46, 6], look: [0.08, 0.05], blink: bio(t, 0.2), talk: 0.55 * clamp((t - tp) / 0.3) * (t < tp + 1.2 ? 1 : 0) }));
      waitGranny.at(0.33, -0.018, -4.73).turn(0).set(SIT({ mood: 'neutral', armL: [64, -6], armR: [64, 6], look: [0, 0.15], blink: bio(t, 0.5) }));
      waitKidC.at(1.45, -0.018, -4.74).turn(0).set(SIT({ mood: 'happy', armL: [48, -6], armR: [48, 6], look: [-0.4, 0] }));
      shoot(WAIT.scene, V3(0.35, 1.38, 0.9), V3(-0.62, 1.28, -1.5), V3(-0.4, 1.08, -4.8), V3(-0.79, 1.1, -4.72), k * 0.4 + k2 * 0.6, { ...LOOKS.room, fov: 36 }, t);
      blit();
      sparkles2D(t, { x: 0.42, y: 0.56, n: 12, spread: 0.09, dy: 0.06, a: clamp((t - tp + 0.2) / 0.3), seed: 3, col: '255,244,210' });
    } });
    cue(st + 0.1, 'whoosh', { gain: 0.3, dur: 0.7 }); cue(st + 0.35, 'tock', { gain: 0.45 }); cue(tp, 'ding', { gain: 0.45 }); cue(tp + 0.1, 'sparkle', { gain: 0.3, dur: 0.9 }); }

  // â”€â”€ S09 Â· "The head teacher keeps a 1987 note pinned to her door." â”€â”€
  { const st = cut(12);
    add({ id: 'S09', at: st, note: 'corridor: the head teacher stands beside her door, pointing up at the yellowed 1987 note pinned there; slow push toward the door', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(COR_ALL); const k = eo(clamp(lt / d));
      corHead.at(-1.55, 0, -8.85).turn(18).set(STAND({ mood: 'neutral', armL: [112, 12], armR: POSE.down, look: [-0.3, 0.15], blink: bio(t, 'corHead'), talk: 0 }));
      shoot(COR.scene, V3(-0.35, 1.78, -1.9), V3(-1.65, 1.66, -4.7), V3(-2.3, 1.62, -9.6), V3(-2.42, 1.62, -9.7), k, { ...LOOKS.room, fov: 34, minD: 0.9 }, t);
      blit(); vignette2D(0.2, '0,0,0');
    } });
    cue(st + 0.1, 'whoosh', { gain: 0.32, dur: 0.8 }); }

  // â”€â”€ S10 Â· "Please excuse the whole school. Snow day." â”€â”€
  { const st = cut(13);
    add({ id: 'S10', at: st, note: 'close on the 1987 note: yellowed paper, red pin, "Please excuse the whole school. Snow day."; slow push in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(COR_ALL); const k = eo(clamp(lt / d));
      shoot(COR.scene, V3(-2.2, 1.8, -6.7), V3(-2.32, 1.7, -7.15), V3(-2.42, 1.6, -9.8), V3(-2.42, 1.6, -9.8), k, { ...LOOKS.paper, fov: 31, minD: 0.8 }, t);
      blit(); vignette2D(0.22, '10,8,0');
    } });
    cue(st + 0.05, 'slide', { gain: 0.3 }); cue(Wd('snow', 13), 'ding', { gain: 0.25 }); }

  // â”€â”€ S11 Â· "It still works. In June, every kid in town got a snow day." â”€â”€
  { const st = cut(14), tSnow = Wd('snow', 14);
    add({ id: 'S11', at: st, note: 'the same school gates in June, buried in snow: five kids jump and run in the drifts, snow falling hard', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(SN_ALL); const k = eo(clamp(lt / d));
      snKids.forEach((p, i) => { const ph = lt * (2.2 + i * 0.17) + i; p.at(-2.3 + i * 1.05, 0.05 + 0.16 * Math.abs(Math.sin(ph)), 0.9 - (i % 2) * 0.5).turn(-16 + i * 8).set({ legs: 'jump', phase: ph, mood: 'grin', armL: [128 + 20 * Math.sin(ph), -26], armR: [128 - 20 * Math.sin(ph), 26], talk: 0.6 + 0.4 * Math.abs(Math.sin(ph)), blink: 0, look: [0, 0.15], bob: 0 }); });
      snTess.at(0.2, 0, 2.1).turn(-8).set(STAND({ mood: 'laugh', armL: [118, -24], armR: [118, 24], look: [0, -0.15], blink: 0, talk: 0.5, bob: 0.04 * Math.abs(Math.sin(lt * 5)) }));
      shoot(SN.sc, V3(0.9, 3.7, 8.8), V3(0.2, 2.5, 6.4), V3(0.0, 1.35, 0.6), V3(0.0, 1.25, 0.4), k, { ...LOOKS.snow, fov: 40 }, t);
      blit(); snow2D(t, { n: 150, a: 0.95 }); vignette2D(0.12, '30,40,60');
    } });
    cue(st + 0.08, 'whoosh', { gain: 0.35, dur: 0.8 }); cue(st + 0.3, 'cheer', { gain: 0.28, dur: 1.3 }); cue(tSnow, 'sparkle', { gain: 0.25, dur: 1.0 }); }

  // â”€â”€ S12 Â· "The caretaker shovelled it in his shorts." â”€â”€
  { const st = cut(15);
    add({ id: 'S12', at: st, note: 'the caretaker in shorts and a cap digs a path out of the snow, shovel swinging, breath steaming; kids play behind him', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(SN_ALL); const k = eo(clamp(lt / d)), sw = Math.sin(lt * 4.2);
      snCaretaker.at(0.55, 0, 1.5).turn(0).set(STAND({ mood: 'grin', armL: [56 + 34 * sw, -18], armR: [56 - 34 * sw, 18], lean: 6 + 6 * sw, look: [0, 0.1], blink: bio(t, 'snCaretaker'), talk: 0, head: [0, 6, 0] }));
      snShovel.visible = true; snShovel.position.set(0.55 + 0.62, 0.66 + 0.05 * sw, 1.1 + 0.34 * sw); snShovel.rotation.set(0.9 + 0.35 * sw, 0.1, -0.35 - 0.3 * sw);
      snKids[0].at(-1.8, 0, 0.7).turn(18).set({ legs: 'walk', phase: lt * 5, mood: 'laugh', armL: POSE.forward, armR: POSE.forward, blink: 0, talk: 0.5 });
      snKids[3].at(-0.9, 0.05 + 0.1 * Math.abs(Math.sin(lt * 6)), 0.2).turn(-8).set({ legs: 'jump', phase: lt * 6, mood: 'grin', armL: [120, -24], armR: [120, 24], blink: 0 });
      shoot(SN.sc, V3(1.2, 1.75, 5.6), V3(0.75, 1.4, 4.5), V3(0.4, 1.0, 1.4), V3(0.45, 1.0, 1.5), k, { ...LOOKS.snow, fov: 36 }, t);
      blit(); snow2D(t, { n: 120, a: 0.85 }); vignette2D(0.14, '30,40,60');
      puffs2D(t, { x: 0.5, y: 0.55, n: 8, a: 0.35, spread: 0.09, rise: 0.14, col: '245,250,255', seed: 9 });
    } });
    cue(st + 0.1, 'whoosh', { gain: 0.35, dur: 0.6 }); cue(st + 0.55, 'whoosh', { gain: 0.35, dur: 0.6 }); cue(st + 0.5, 'chirp', { gain: 0.2 }); }

  // â”€â”€ S13 Â· "Then there was Callum's note. Year Ten." â”€â”€
  { const st = cut(16);
    add({ id: 'S13', at: st, note: 'the canteen hatch: Callum, Year Ten, tall in his hoodie, walks up holding a note out in front of him; his mum behind the hatch', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CANT_ALL); const k = eo(clamp(lt / d));
      cantMum.at(0.05, 0, -6.05).turn(0).set(STAND({ mood: 'happy', armL: [74, -12], armR: [64, 12], look: [0.35, 0.05], blink: bio(t, 'cantMum'), talk: 0 }));
      const x = lerp(3.9, 1.95, k);
      cantCallum.at(x, 0, -5.15).turn(-8).set({ legs: 'walk', phase: lt * 5.2, mood: 'neutral', armL: POSE.down, armR: [86, 12], look: [0, 0], talk: 0, blink: bio(t, 'cantCallum') });
      cantNote.visible = true; cantNote.position.set(x - 0.12, 1.3, -4.72); cantNote.rotation.set(-0.06, -0.1, 0.03);
      shoot(CANT, V3(4.6, 1.65, 0.9), V3(2.7, 1.5, -0.3), V3(3.0, 1.25, -5.25), V3(1.85, 1.25, -5.2), k, { ...LOOKS.day, fov: 38 }, t);
      blit(); vignette2D(0.14, '0,0,0');
    } });
    cue(st + 0.1, 'steps', { gain: 0.28, dur: 1.0 }); cue(st + 0.4, 'whoosh', { gain: 0.25, dur: 0.5 }); }

  // â”€â”€ S14 Â· "Please excuse Callum, his mum's in hospital." â”€â”€
  { const st = cut(17);
    add({ id: 'S14', at: st, note: 'close-up on Callum note held up to camera: NOTE FROM HOME, "Please excuse Callum, his mum is in hospital." signed; slow push', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CANT_ALL); const k = eo(clamp(lt / d));
      cantCallum.at(1.72, 0, -5.45).turn(-4).set(STAND({ mood: 'neutral', armR: [84, 14], armL: POSE.down, look: [0, 0] }));
      cantMum.at(0.05, 0, -6.05).turn(0).set(STAND({ mood: 'happy', look: [0.5, 0], blink: bio(t, 'cantMum') }));
      cantNote.visible = true; cantNote.position.set(1.62, 1.28, -4.72); cantNote.rotation.set(-0.02, 0.04, -0.015);
      shoot(CANT, V3(1.66, 1.36, -1.8), V3(1.64, 1.32, -2.3), V3(1.62, 1.28, -4.72), V3(1.62, 1.28, -4.72), k, { ...LOOKS.paper, fov: 31, minD: 0.7 }, t);
      blit(); vignette2D(0.18, '10,6,0');
    } });
    cue(st + 0.05, 'slide', { gain: 0.3 }); cue(Wd('hospital', 17), 'thud', { gain: 0.3 }); }

  // â”€â”€ S15 Â· "He only wanted to miss a maths test." â”€â”€
  { const st = cut(18);
    add({ id: 'S15', at: st, note: 'the maths room: Callum (too tall for the desk) slumped over the test paper, chin on hand, bored out of his skull', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CLS_ALL); clsReset();
      const k = eo(clamp(lt / d));
      clsFill(t);
      clsTess.group.visible = false; clsCallum.group.visible = true;
      clsCallum.at(-0.35, -0.04, -2.98).turn(0).set(SIT({ mood: 'sleepy', armL: [58, -34], armR: [52, 6], head: [16, 6, 9], look: [0, 0.2], blink: bio(t, 0.7), talk: 0 }));
      shoot(CLS.scene, V3(0.45, 1.55, 0.5), V3(-0.15, 1.38, -0.55), V3(-0.3, 1.1, -3.0), V3(-0.35, 1.12, -3.0), k, { ...LOOKS.room, fov: 36 }, t);
      blit();
    } });
    cue(st + 0.12, 'tock', { gain: 0.3 }); cue(st + 0.5, 'whoosh', { gain: 0.22, dur: 0.5 }); }

  // â”€â”€ S16 Â· "At ten past ten, an ambulance pulled up at the canteen." â”€â”€
  { const st = cut(19), tt = Wd('ten', 19);
    add({ id: 'S16', at: st, note: 'outside the canteen: an ambulance swings in past the serving hatch and stops, beacons up; the wall clock reads 10:10; Callum stands frozen with his note', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CANT_ALL); const k = eo(clamp(lt / d)), ka = eio(clamp(lt / (d * 0.55)));
      cantAmb.visible = true; cantAmb.position.set(lerp(6.2, 1.3, ka), 0, lerp(3.6, -1.6, ka)); cantAmb.rotation.y = lerp(-0.9, -0.32, ka);
      cantMum.at(0.05, 0, -6.05).turn(0).set(STAND({ mood: 'shock', armL: [40, -18], armR: [40, 18], look: [0.6, 0], blink: 0 }));
      cantCallum.at(1.35, 0, -5.1).turn(-26).set(STAND({ mood: 'shock', armR: [70, 12], armL: POSE.down, look: [0.55, 0.05], blink: 0 }));
      cantNote.visible = true; cantNote.position.set(1.12, 1.24, -4.72); cantNote.rotation.set(-0.08, -0.32, 0.05);
      shoot(CANT, V3(0.5, 2.1, 5.4), V3(0.8, 1.8, 4.0), V3(1.1, 1.3, -3.6), V3(1.05, 1.25, -3.4), k, { ...LOOKS.day, fov: 42 }, t);
      blit(); softSun(0.2, 0.15, 0.1); vignette2D(0.14, '0,0,0');
    } });
    cue(st + 0.12, 'alarm', { gain: 0.42, dur: 1.5 }); cue(tt - 0.05, 'whoosh', { gain: 0.4, dur: 0.5 }); cue(tt + 0.15, 'thud', { gain: 0.45 }); }

  // â”€â”€ S17 Â· "Callum's mum runs the canteen." â”€â”€
  { const st = cut(20);
    add({ id: 'S17', at: st, note: 'the canteen hatch: Callum mum leans out of the serving hatch and waves, cheerful, apron on, ambulance parked to the side', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CANT_ALL); const k = eo(clamp(lt / d));
      cantAmb.visible = true; cantAmb.position.set(3.1, 0, -2.6); cantAmb.rotation.y = -0.45;
      cantMum.at(0.05, 0, -6.02).turn(0).set(STAND({ mood: 'happy', armL: [70, -10], armR: [132 + 16 * Math.sin(t * 9), 24], look: [0, 0], blink: bio(t, 'cantMum'), talk: 0, bob: 0.025 }));
      cantCallum.at(-1.5, 0, -4.9).turn(10).set(STAND({ mood: 'worried', look: [0.5, 0] }));
      shoot(CANT, V3(0.35, 1.65, 2.4), V3(0.2, 1.48, 1.5), V3(-0.15, 1.25, -5.4), V3(-0.2, 1.25, -5.2), k, { ...LOOKS.day, fov: 38 }, t);
      blit(); vignette2D(0.16, '0,0,0');
    } });
    cue(st + 0.08, 'ding', { gain: 0.3 }); }

  // â”€â”€ S18 Â· "She's fine. Callum still had to sit the test." â”€â”€
  { const st = cut(21);
    add({ id: 'S18', at: st, note: 'canteen: Mum is fine and smiling at the hatch on the left; on the right Callum sits at a canteen table over a maths test paper, head on hand', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CANT_ALL); const k = eo(clamp(lt / d));
      cantAmb.visible = false;
      cantMum.at(0.05, 0, -6.02).turn(0).set(STAND({ mood: 'happy', armL: [70, -10], armR: [128 + 10 * Math.sin(t * 7), 20], look: [0.45, 0.1], blink: bio(t, 'cantMum'), talk: 0 }));
      cantCallum.at(4.35, -0.19, -4.62).turn(0).set(SIT({ mood: 'sleepy', armL: [58, -30], armR: [52, 6], head: [10, 6, 8], look: [0, 0.25], blink: bio(t, 0.4) }));
      CANT.testSheet.visible = true; CANT.testSheet.position.set(4.35, 0.748, -4.0); CANT.testSheet.rotation.z = 0.12;
      shoot(CANT, V3(2.0, 1.95, 6.9), V3(2.3, 1.82, 6.0), V3(2.05, 1.1, -5.0), V3(2.4, 1.05, -4.8), k, { ...LOOKS.day, fov: 48 }, t);
      blit(); vignette2D(0.14, '0,0,0');
    } });
    cue(st + 0.1, 'tock', { gain: 0.35 }); cue(Wd('test', 21), 'pop', { gain: 0.3 }); }

  // â”€â”€ S19 Â· "But me?" â”€â”€
  { const st = cut(22);
    add({ id: 'S19', at: st, note: 'school gate, day: Tess stops on the path and turns to the camera, one eyebrow up', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(SC_ALL); const k = eo(clamp(lt / d));
      scTess.at(0.65, 0, 2.15).turn(-6).set(STAND({ mood: 'neutral', armL: POSE.down, armR: POSE.hips, look: [0.1, 0.05], blink: 0, head: [6, 0, 0] }));
      shoot(SC.sc, V3(0.45, 1.55, 5.6), V3(0.55, 1.38, 4.7), V3(0.65, 1.08, 2.1), V3(0.65, 1.08, 2.1), k, { ...LOOKS.day, fov: 34, minD: 0.8 }, t);
      blit(); softSun(0.25, 0.85, 0.12);
    } });
    cue(st + 0.04, 'whoosh', { gain: 0.25, dur: 0.45 }); }

  // â”€â”€ S20 Â· "I'm Tess. I'm twelve. Year Seven." â”€â”€
  { const st = cut(23), ty = Wd('Year', 23);
    add({ id: 'S20', at: st, note: 'Tess, front and centre at the gate: she waves hello, then hooks her thumbs in her bag straps; school behind her, kids drifting in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(SC_ALL); const k = eo(clamp(lt / d)), waveK = 1 - clamp((t - ty + 0.2) / 0.35);
      scTess.at(0.65, 0, 2.15).turn(-4).set(STAND({ mood: 'happy', armL: POSE.down, armR: waveK > 0.05 ? [136 + 14 * Math.sin(t * 13), -28] : [72, -10], look: [0, 0], blink: bio(t, 0.3), talk: talk(t) * 0.9, bob: 0.025 }));
      scSam.at(-1.5, 0, 0.8).turn(12).set({ legs: 'walk', phase: t * 5, mood: 'neutral', look: [0.2, 0] });
      scPriya.at(2.3, 0, 0.4).turn(-14).set({ legs: 'walk', phase: t * 5 + 1.2, mood: 'happy', look: [-0.2, 0] });
      scTeacher.at(-2.6, 0, -2.0).turn(10).set(STAND({ mood: 'happy', look: [0, 0], blink: bio(t, 'scTeacher') }));
      shoot(SC.sc, V3(0.5, 1.42, 4.95), V3(0.25, 1.32, 4.05), V3(0.6, 1.04, 2.15), V3(0.6, 1.04, 2.15), k, { ...LOOKS.day, fov: 34, minD: 0.8 }, t);
      blit(); softSun(0.24, 0.86, 0.1);
    } });
    cue(st + 0.06, 'chirp', { gain: 0.28 }); cue(st + 0.2, 'birds', { gain: 0.2, dur: 1.4 }); }

  // â”€â”€ S21 Â· "Mum's a nurse. She works nights. She's never here when I leave." â”€â”€
  { const st = cut(24), tN = Wd('nights', 24), tL = Wd('leave', 25);
    add({ id: 'S21', at: st, note: 'kitchen, early morning: Mum in her nurse coat slips out of the side door with her bag (clock 6:40), Tess sits alone at the table with her cereal', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = false;
      kitClock.userData.set(6, 40); KIT.door.userData.setOpen(0.55 + 0.3 * clamp(lt / 1.2));
      const k = eo(clamp(lt / d));
      const mx = lerp(-2.35, -3.55, clamp((lt - 0.1) / d));
      kitMum.at(mx, 0, -4.45).turn(-86).set({ legs: 'walk', phase: lt * 5.5, mood: 'sleepy', armL: POSE.down, armR: [40, 10], look: [0, 0.05], blink: bio(t, 0.3), talk: 0, lean: 4 });
      kitTess.at(-1.2, 0.022, -3.95).turn(10).set(SIT({ mood: 'sleepy', armL: [58, -10], armR: [58, 10], head: [0, 8, 4], look: [0, 0.2], blink: bio(t, 0.6), talk: 0 }));
      shoot(KIT.scene, V3(1.25, 1.55, 1.9), V3(0.15, 1.35, 1.05), V3(-1.15, 1.08, -3.8), V3(-1.45, 1.08, -3.85), k, { ...LOOKS.room, fov: 40 }, t);
      blit(); cold2D(0.12 + 0.12 * clamp((t - tN) / 0.8));
    } });
    cue(st + 0.08, 'whoosh', { gain: 0.3, dur: 0.7 }); cue(st + 0.35, 'tock', { gain: 0.3 }); cue(tL - 0.05, 'tock', { gain: 0.35 }); }

  // â”€â”€ S22 Â· "So on Sundays she signs ten blank notes. She leaves them on the fridge under the magnet." â”€â”€
  { const st = cut(26), tm = Wd('magnet', 27);
    add({ id: 'S22', at: st, note: 'the fridge door fills the frame: ten blank signed notes in two columns under one red magnet; slow push toward the magnet', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(FR_ALL); frStack.visible = true;
      const k = eo(clamp(lt / d));
      shoot(FR, V3(0.1, 2.3, 4.4), V3(0.0, 2.2, 3.7), V3(0, 1.9, 0), V3(0, 2.3, 0), k, { ...LOOKS.paper, fov: 40, minD: 0.8 }, t);
      blit(); vignette2D(0.16, '20,14,4');
      sparkles2D(t, { x: 0.5, y: 0.3, n: 10, spread: 0.08, dy: 0.05, a: clamp((t - tm + 0.2) / 0.3), seed: 5, col: '255,236,170' });
    } });
    cue(st + 0.08, 'slide', { gain: 0.35 }); cue(tm, 'ding', { gain: 0.35 }); cue(tm + 0.08, 'sparkle', { gain: 0.25, dur: 0.8 }); }

  // â”€â”€ S23 Â· "Just fill in the reason, love." â”€â”€
  { const st = cut(28);
    add({ id: 'S23', at: st, note: 'kitchen: Mum pats the stack of notes on the fridge and smiles down at Tess, who has her school bag on; the clock says Sunday morning', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = false; kitClock.userData.set(8, 20); KIT.door.userData.setOpen(0);
      const k = eo(clamp(lt / d));
      kitMum.at(1.15, 0, -4.45).turn(6).set(STAND({ mood: 'happy', armL: POSE.down, armR: [96 + 6 * Math.sin(t * 6), 14], look: [0.2, 0.15], blink: bio(t, 'kitMum'), talk: talk(t), bob: 0.025 }));
      kitTess.at(0.28, 0, -4.0).turn(-10).set(STAND({ mood: 'happy', armL: [56, -8], armR: [56, 8], look: [0.55, 0.15], blink: bio(t, 0.3), talk: 0 }));
      shoot(KIT.scene, V3(0.25, 1.58, 1.75), V3(0.7, 1.36, 0.55), V3(0.82, 1.16, -4.35), V3(0.9, 1.16, -4.35), k, { ...LOOKS.room, fov: 38 }, t);
      blit();
    } });
    cue(st + 0.06, 'pop', { gain: 0.3 }); cue(st + 0.3, 'tock', { gain: 0.3 }); }

  // â”€â”€ S24 Â· "An old yellowed note sits at the bottom. It says: 'Please excuse ______ for Rule 13.' The name is scribbled out." â”€â”€
  { const st = cut(29), tR = Wd('Rule', 30);
    add({ id: 'S24', at: st, note: 'the fridge door, low: the old yellowed note, the blank before "for Rule 13." scribbled out in black ink; slow push in on the scribble', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(FR_ALL); frOld.visible = true;
      const k = eo(clamp(lt / d));
      shoot(FR, V3(-0.05, 1.3, 3.1), V3(0.0, 1.08, 2.65), V3(0, 0.97, 0), V3(0, 0.93, 0), k, { ...LOOKS.paper, fov: 34, minD: 0.6 }, t);
      blit(); vignette2D(0.26, '24,14,0');
      if (t > tR - 0.2) cold2D(0.18 * clamp((t - (tR - 0.2)) / 0.5));
    } });
    cue(st + 0.06, 'slide', { gain: 0.3 }); cue(tR - 0.1, 'thud', { gain: 0.4 }); }

  // â”€â”€ S25 Â· "I've never asked. And Wren? Wren is my sister." â”€â”€
  { const st = cut(31), tS = Wd('sister', 32);
    add({ id: 'S25', at: st, note: 'kitchen: Wren sits in her high chair; Tess leans in and tickles her, grinning; the fridge behind them', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = false; kitClock.userData.set(9, 15);
      const k = eo(clamp(lt / d)), tk = 0.5 + 0.5 * Math.sin(lt * 7);
      kitWren.at(0.75, 0.082, -3.2).turn(0).set({ legs: 'sit', mood: 'laugh', armL: [120 + 14 * tk, -30], armR: [120 - 14 * tk, 30], talk: 0.5, blink: 0, look: [-0.3, 0.1], bob: 0.02 * tk });
      kitTess.at(-0.12, 0, -3.05).turn(42).set(STAND({ mood: 'grin', armL: POSE.down, armR: [88 + 6 * tk, -18], look: [0.15, 0.15], blink: bio(t, 0.2), talk: 0, lean: 6, head: [0, 8, 0] }));
      shoot(KIT.scene, V3(-0.3, 1.52, 1.5), V3(0.05, 1.28, 0.45), V3(0.42, 0.82, -3.1), V3(0.5, 0.84, -3.12), k, { ...LOOKS.room, fov: 36 }, t);
      blit();
    } });
    cue(st + 0.08, 'chirp', { gain: 0.28 }); cue(tS + 0.05, 'boing', { gain: 0.22 }); }

  // â”€â”€ S26 Â· "Ten months old. One tooth. She laughs at the ceiling light." â”€â”€
  { const st = cut(33), tT = Wd('tooth', 33);
    add({ id: 'S26', at: st, note: 'low close-up on Wren in the high chair, laughing up at the ceiling light, one tooth showing; camera tilts up toward the light', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = false;
      const k = eo(clamp(lt / d)), lg = 0.4 + 0.6 * clamp((t - tT + 0.3) / 0.4);
      kitWren.at(0.75, 0.082, -3.2).turn(0).set({ legs: 'sit', mood: 'laugh', armL: [128 + 10 * Math.sin(lt * 8), -28], armR: [128 - 10 * Math.sin(lt * 8), 28], talk: 0.55, blink: 0, look: [-0.35, -0.75], bob: 0.03 * Math.abs(Math.sin(lt * 6)), head: [-10, -26, 0] });
      shoot(KIT.scene, V3(0.3, 0.98, -0.9), V3(0.5, 1.05, -1.55), V3(0.74, 0.82, -3.2), V3(0.72, 1.95, -3.45), clamp((lt / d - 0.55) / 0.45), { ...LOOKS.room, fov: 36, minD: 0.8 }, t);
      blit();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(W * 0.5, H * 0.06, 10, W * 0.5, H * 0.06, W * 0.62);
      g.addColorStop(0, `rgba(255,236,180,${(0.6 * lg).toFixed(3)})`); g.addColorStop(0.4, `rgba(255,214,140,${(0.22 * lg).toFixed(3)})`); g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
      sparkles2D(t, { x: 0.5, y: 0.16, n: 12, spread: 0.16, dy: 0.08, a: lg, seed: 8, col: '255,240,190' });
    } });
    cue(st + 0.1, 'boing', { gain: 0.28 }); cue(tT, 'sparkle', { gain: 0.35, dur: 1.0 }); }

  // â”€â”€ S27 Â· "I'm not a bad kid. I'm just a kid who doesn't revise." â”€â”€
  { const st = cut(34), tJ = Wd('just', 35);
    add({ id: 'S27', at: st, note: 'Tess at the gate, day: she shrugs with both palms up, a little sheepish, then drops her hands and looks straight at camera', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(SC_ALL); const k = eo(clamp(lt / d)), sh = 1 - clamp((t - tJ + 0.25) / 0.35);
      scTess.at(0.55, 0, 2.2).turn(0).set(STAND({ mood: t > tJ ? 'neutral' : 'worried', armL: sh > 0.05 ? [50 + 30 * sh, -52 * sh] : POSE.down, armR: sh > 0.05 ? [50 + 30 * sh, 52 * sh] : POSE.down, look: [0, 0.02], blink: bio(t, 0.1), talk: talk(t) * 0.9, bob: 0.02 }));
      scTeacher.at(-2.4, 0, -1.8).turn(10).set(STAND({ mood: 'happy', look: [0, 0], blink: bio(t, 'scTeacher') }));
      scSam.at(2.1, 0, 0.9).turn(-12).set(STAND({ mood: 'happy', look: [0, 0] }));
      shoot(SC.sc, V3(0.42, 1.5, 5.2), V3(0.55, 1.3, 4.2), V3(0.55, 1.04, 2.2), V3(0.55, 1.04, 2.2), k, { ...LOOKS.day, fov: 34, minD: 0.8 }, t);
      blit(); softSun(0.24, 0.86, 0.1);
    } });
    cue(st + 0.05, 'pop', { gain: 0.25 }); cue(tJ, 'whoosh', { gain: 0.22, dur: 0.4 }); }

  // â”€â”€ S28 Â· "My first note was for cross-country. 'Tess has a bad knee.'" â”€â”€
  { const st = cut(36), tk = Wd('knee', 36);
    add({ id: 'S28', at: st, note: 'fridge close-up: NOTE FROM HOME â€” "Please excuse Tess from cross-country. Tess has a bad knee."; push in on the last line', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(FR_ALL); frKnee.visible = true;
      const k = eo(clamp(lt / d));
      shoot(FR, V3(0.08, 1.96, 4.1), V3(0.04, 1.82, 3.4), V3(0, 1.9, 0), V3(0, 1.72, 0), k, { ...LOOKS.paper, fov: 32, minD: 0.8 }, t);
      blit(); vignette2D(0.18, '20,14,4');
    } });
    cue(st + 0.06, 'slide', { gain: 0.3 }); cue(tk, 'thud', { gain: 0.35 }); }

  // â”€â”€ S29 Â· "I sat in the hall while my class ran in the rain. My knee ached all day." â”€â”€
  { const st = cut(37), ta = Wd('ached', 38);
    add({ id: 'S29', at: st, note: 'the school hall: Tess sits on a blue plastic chair hugging her knee, rain streaking the big window behind her; slow push in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      const k = eo(clamp(lt / d)), th = 0.4 + 0.6 * clamp((t - ta + 0.3) / 0.5);
      hallTess.group.visible = true;
      hallTess.at(-1.28, -0.018, -3.56).turn(14).set({ legs: 'sit', mood: 'sad', armL: [72 + 6 * th, -30], armR: [72 + 6 * th, 30], look: [-0.1, 0.2], blink: bio(t, 0.2), talk: 0, head: [0, 10, 0], tears: 0 });
      shoot(HALL.scene, V3(0.15, 1.5, 1.1), V3(-0.65, 1.25, -0.2), V3(-0.85, 1.12, -3.6), V3(-1.1, 1.05, -3.58), k, { ...LOOKS.room, fov: 38 }, t);
      blit(); rain2D(t, { x0: 0.3, y0: 0.13, x1: 0.68, y1: 0.47, n: 60, a: 0.55 }); cold2D(0.14);
    } });
    cue(st + 0.08, 'rain', { gain: 0.4, dur: 2.2 }); cue(st + 0.3, 'tock', { gain: 0.3 }); cue(ta - 0.05, 'heartbeat', { gain: 0.3, dur: 0.9 }); }

  // â”€â”€ S30 Â· "In November I wrote 'Tess has a sore throat'." â”€â”€
  { const st = cut(39), tt = Wd('throat', 39);
    add({ id: 'S30', at: st, note: 'fridge close-up: NOTE FROM HOME â€” "Please excuse Tess from school. Tess has a sore throat."; push in on the last line', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(FR_ALL); frThroat.visible = true;
      const k = eo(clamp(lt / d));
      shoot(FR, V3(0.08, 1.96, 4.1), V3(0.04, 1.82, 3.4), V3(0, 1.9, 0), V3(0, 1.72, 0), k, { ...LOOKS.paper, fov: 32, minD: 0.8 }, t);
      blit(); vignette2D(0.18, '20,14,4');
    } });
    cue(st + 0.06, 'slide', { gain: 0.3 }); cue(tt, 'gulp', { gain: 0.4 }); }

  // â”€â”€ S31 Â· "The school believed it. So did my throat. I croaked for a week. 'You've gone quiet,' said Mum. 'Just a sore throat,' I said. She didn't ask." â”€â”€
  { const st = cut(40), tQ = Wd('quiet', 41), tJ = Wd('Just', 42), tA = Wd('ask', 42);
    add({ id: 'S31', at: st, note: 'kitchen: Tess stands by the counter croaking, hand at her throat; Mum beside her, tired from nights, looks at her then away; slow push', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = false; kitClock.userData.set(15, 40);
      const k = eo(clamp(lt / d));
      const mTalk = t > tQ && t < tJ - 0.1, tTalk = t > tJ && t < tA - 0.05;
      kitTess.at(-0.45, 0, -4.05).turn(4).set(STAND({ mood: 'sad', armL: POSE.down, armR: [t > tJ - 0.1 ? 58 : 112, 12], look: [0.35, 0.05], blink: bio(t, 0.2), talk: tTalk ? talk(t) * 0.8 : 0, head: [0, 4, 0], bob: 0.015 }));
      kitMum.at(0.95, 0, -4.45).turn(-12).set(STAND({ mood: t > tQ ? 'worried' : 'neutral', armL: [56, -8], armR: [56, 8], look: t > tQ && t < tQ + 0.8 ? [-0.55, 0.05] : [-0.2, 0.1], blink: bio(t, 0.5), talk: mTalk ? talk(t) : 0, head: [0, 0, 0], bob: 0.015 }));
      shoot(KIT.scene, V3(0.05, 1.6, 2.2), V3(0.1, 1.38, 1.0), V3(0.1, 1.16, -4.2), V3(0.28, 1.16, -4.2), k, { ...LOOKS.room, fov: 39 }, t);
      blit();
    } });
    cue(st + 0.1, 'gulp', { gain: 0.35 }); cue(Wd('throat', 40) + 0.1, 'chirp', { gain: 0.18 }); cue(tQ - 0.05, 'tock', { gain: 0.3 }); cue(tA - 0.05, 'whoosh', { gain: 0.2, dur: 0.4 }); }

  // â”€â”€ S32 Â· "On Friday, we had a maths test. I had not revised. Not one line." â”€â”€
  { const st = cut(43), tr = Wd('revised', 44);
    add({ id: 'S32', at: st, note: 'the maths room, Friday: MATHS TEST FRIDAY 10:30 on the board; Tess at her desk staring at the blank test paper, everyone else writing', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CLS_ALL); clsReset();
      const k = eo(clamp(lt / d));
      clsFill(t);
      clsTess.at(-0.35, -0.04, -2.98).turn(0).set(SIT({ mood: t > tr ? 'scared' : 'worried', armL: [56, -10], armR: [56, 10], look: [0, 0.35], blink: bio(t, 0.3), head: [0, 12, 0], sweat: 0.35 * clamp((t - tr) / 0.6), talk: 0 }));
      clsDanny.at(1.35, -0.04, -3.28).turn(0).set(SIT({ mood: 'sleepy', armL: [58, -8], armR: [58, 8], look: [0, 0.35], head: [0, 10, 0] }));
      shoot(CLS.scene, V3(0.2, 1.95, 0.2), V3(-0.25, 1.5, -0.7), V3(-0.25, 1.15, -3.3), V3(-0.35, 1.08, -3.05), k, { ...LOOKS.room, fov: 38 }, t);
      blit(); cold2D(0.12);
    } });
    cue(st + 0.08, 'tock', { gain: 0.45 }); cue(st + 0.4, 'tock', { gain: 0.35 }); cue(tr, 'heartbeat', { gain: 0.4, dur: 1.3 }); }

  // â”€â”€ S33 Â· "I stood at the fridge with a pen." â”€â”€
  { const st = cut(45);
    add({ id: 'S33', at: st, note: 'kitchen: Tess at the fridge door, pen in hand, the blank note under the magnet; side-on shot from the kitchen', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(8, 45); KIT.door.userData.setOpen(0);
      const k = eo(clamp(lt / d));
      const wp = 0.5 + 0.5 * Math.sin(lt * 10);
      kitTess.at(1.08, 0, -4.86).turn(142).set(STAND({ mood: 'determined', armL: POSE.down, armR: [86 + 5 * wp, 8], look: [0, 0.15], blink: bio(t, 0.6), talk: 0, head: [0, 4, 0] }));
      kitMum.group.visible = false;
      KIT.pen.visible = true; KIT.pen.position.set(1.63 + 0.03 * wp, 1.34, -5.43); KIT.pen.rotation.set(1.2, 0.2, 0.5);
      shoot(KIT.scene, V3(3.4, 1.55, -2.9), V3(3.05, 1.45, -3.4), V3(0.98, 1.16, -5.25), V3(1.02, 1.22, -5.4), k, { ...LOOKS.room, fov: 36, minD: 0.8 }, t);
      blit(); vignette2D(0.2, '0,0,0');
    } });
    cue(st + 0.08, 'slide', { gain: 0.35 }); cue(st + 0.3, 'tock', { gain: 0.25 }); }

  // â”€â”€ S34 Â· I wrote: "Please excuse Tess from the maths test at ten thirty." â”€â”€
  { const st = cut(46), tt = Wd('thirty', 46);
    add({ id: 'S34', at: st, note: 'fridge close-up: the note reading "Please excuse Tess from the maths test at ten thirty."; the red pen moves across it as the line is spoken', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(FR_ALL); frMineA.visible = true; frPen.visible = true;
      const k = eo(clamp(lt / d)), kk = clamp((t - L(46)) / (tt - L(46)));
      frPen.position.set(lerp(0.32, -0.28, kk), lerp(1.7, 1.82, kk) + 0.05 * Math.sin(kk * 26), 0.09); frPen.rotation.set(0.4, 0.2, -0.8);
      shoot(FR, V3(0.06, 1.96, 4.0), V3(0.02, 1.88, 3.3), V3(0, 1.88, 0), V3(0, 1.8, 0), k, { ...LOOKS.paper, fov: 33, minD: 0.7 }, t);
      blit(); vignette2D(0.18, '20,14,4');
    } });
    cue(st + 0.05, 'slide', { gain: 0.35 }); cue(st + 0.25, 'tock', { gain: 0.22 }); cue(Wd('ten', 46), 'tock', { gain: 0.22 }); }

  // â”€â”€ S35 Â· Then: "Wren has a bad cough and kept Tess awake all night." â”€â”€
  { const st = cut(47), tW = Wd('Wren', 47);
    add({ id: 'S35', at: st, note: 'fridge close-up: the same note now carries a second paragraph â€” "Wren has a bad cough and kept Tess awake all night."; camera drifts down to the new words', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(FR_ALL); frMineB.visible = true; frPen.visible = true;
      const k = eo(clamp(lt / d)), kk = clamp((t - tW) / (Le(47) - tW));
      frPen.position.set(lerp(-0.3, 0.3, kk), 1.58 + 0.04 * Math.sin(kk * 30), 0.09); frPen.rotation.set(0.4, 0.2, -0.8);
      shoot(FR, V3(-0.02, 1.96, 4.1), V3(0.02, 1.78, 3.45), V3(0, 1.88, 0), V3(0, 1.7, 0), k, { ...LOOKS.paper, fov: 33, minD: 0.7 }, t);
      blit(); vignette2D(0.18, '20,14,4');
    } });
    cue(st + 0.05, 'slide', { gain: 0.35 }); cue(tW, 'tock', { gain: 0.25 }); cue(Wd('cough', 47) || st, 'gulp', { gain: 0.25 }); }

  // â”€â”€ S36 Â· "I handed it in. The secretary stamped it and smiled. 'Off you go, Tess. Look after that little sister.'" â”€â”€
  { const st = cut(48), tStamp = Wd('stamped', 48), tGo = Wd('Off', 49);
    add({ id: 'S36', at: st, note: 'school office: Tess at the counter with her back to us, the secretary behind the glass lifts the rubber stamp and brings it down â€” STAMP â€” then beams at Tess', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(OFF_ALL); offNote.visible = true; OFF.stamp.visible = true;
      const k = eo(clamp(lt / d));
      const lift = clamp((t - (tStamp - 0.42)) / 0.2) * (1 - clamp((t - (tStamp - 0.06)) / 0.1));
      OFF.stamp.position.set(0.75, 1.14 + 0.24 * lift, -4.18);
      offSec.at(0.55, 0, -5.35).turn(4).set(STAND({ mood: t > tStamp ? 'happy' : 'neutral', armL: POSE.down, armR: [74 + 22 * lift, 14], look: [-0.15, 0.3], blink: bio(t, 0.3), talk: t > tGo ? talk(t) * 0.9 : 0, bob: 0.02 }));
      offTess.at(-0.15, 0, -2.7).turn(170).set(STAND({ mood: 'worried', armL: POSE.down, armR: [74, -10], look: [0, 0], blink: bio(t, 'offTess'), talk: 0, bob: 0.015 }));
      shoot(OFF.scene, V3(1.35, 1.74, 0.8), V3(1.05, 1.58, 0.0), V3(0.45, 1.28, -4.6), V3(0.48, 1.3, -4.9), k, { ...LOOKS.room, fov: 38 }, t);
      blit(); vignette2D(0.16, '0,0,0');
    } });
    cue(st + 0.08, 'whoosh', { gain: 0.3, dur: 0.5 }); cue(tStamp - 0.06, 'stamp', { gain: 0.78 }); cue(tGo - 0.05, 'chirp', { gain: 0.2 }); }

  // â”€â”€ S37 Â· "At ten thirty-two, my phone buzzed." â”€â”€
  { const st = cut(50), tB = Wd('buzzed', 50);
    add({ id: 'S37', at: st, note: 'corridor close-up: Tess pulls her phone out of her blazer; the lock screen lights up â€” FRIDAY 12, 10:32, MUM, Voice note, with the red mic dot; the phone buzzes in her hand', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(COR_ALL); const k = eo(clamp(lt / d)), bz = t > tB - 0.5 ? Math.sin((t - tB + 0.5) * 46) * Math.exp(-Math.max(0, t - tB + 0.5) * 2.2) : 0;
      corTess.at(0.3, 0, -4.2).turn(0).set(STAND({ mood: 'neutral', armL: POSE.down, armR: [92, -6], look: [0.05, 0.3], blink: bio(t, 0.2), talk: 0 }));
      corPhone.visible = true; corPhone.position.set(0.47 + 0.012 * bz, 1.02, -3.6); corPhone.rotation.set(0, -0.08 + 0.05 * bz, 0.04 * bz); corPhone.scale.setScalar(2.3); corPhone.userData.setScreen('lock', 'mum');
      shoot(COR.scene, V3(0.5, 1.16, -2.35), V3(0.46, 1.08, -2.9), V3(0.47, 1.03, -3.6), V3(0.47, 1.03, -3.6), k, { ...LOOKS.room, macro: true, fov: 34 }, t);
      blit(); vignette2D(0.24, '0,0,0');
    } });
    cue(tB - 0.42, 'tock', { gain: 0.3 }); cue(tB - 0.38, 'tock', { gain: 0.3 }); cue(tB - 0.05, 'ding', { gain: 0.35 }); }

  // â”€â”€ S38 Â· "A voice note from Mum. Behind her voice, a cough. Small and rough. Going on, and on." â”€â”€
  { const st = cut(51), tC = Wd('cough', 51), tOn = Wd('on', 52);
    add({ id: 'S38', at: st, note: 'extreme close-up on the phone: the voice note playing, waveform bars jumping, 0:07 / 0:14; the phone shakes a little at each cough behind Mum voice', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(COR_ALL); const k = eo(clamp(lt / d));
      const jit = t > tC ? Math.sin((t - tC) * 38) * Math.exp(-Math.max(0, t - tC) * 4) * 0.012 + (t > tOn ? Math.sin((t - tOn) * 34) * Math.exp(-Math.max(0, t - tOn) * 3) * 0.012 : 0) : 0;
      corTess.at(0.3, 0, -4.2).turn(0).set(STAND({ mood: 'worried', armL: POSE.down, armR: [92, -6], look: [0.05, 0.3], blink: bio(t, 'corTess'), talk: 0 }));
      corPhone.visible = true; corPhone.position.set(0.44 + jit, 1.05 + 0.4 * jit, -3.55); corPhone.rotation.set(0, -0.06, 0.03 + jit * 2); corPhone.scale.setScalar(3.3); corPhone.userData.setScreen('play', 'mum');
      shoot(COR.scene, V3(0.46, 1.1, -2.95), V3(0.45, 1.07, -3.12), V3(0.44, 1.05, -3.55), V3(0.44, 1.05, -3.55), k, { ...LOOKS.room, macro: true, fov: 34, minD: 0.35 }, t);
      blit(); vignette2D(0.26, '0,0,0');
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const ph = ((t * 1.3 + i * 0.4) % 1); ctx.strokeStyle = `rgba(255,214,120,${(0.35 * (1 - ph)).toFixed(3)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.44, (60 + 280 * ph) * (W / 1080), 0, 7); ctx.stroke(); }
      ctx.restore();
    } });
    cue(st + 0.08, 'pop', { gain: 0.3 }); cue(tC, 'gulp', { gain: 0.35 }); cue(tOn, 'gulp', { gain: 0.3 }); cue(tOn + 0.45, 'gulp', { gain: 0.25 }); }

  // â”€â”€ S39 Â· "Tess." Mum sounded frightened. "Wren hasn't stopped since ten." "It sounds like it's coming from the bottom of a note." â”€â”€
  { const st = cut(53), tH = Wd('hasn', 53), tB = Wd('bottom', 54);
    add({ id: 'S39', at: st, note: 'corridor: Tess has the phone pressed to her ear, frozen; kids blur past behind her; the colour drains from the frame as Mum says it sounds like it is coming from the bottom of a note', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(COR_ALL); const k = eo(clamp(lt / d));
      corTess.at(0.3, 0, -4.25).turn(0).set(STAND({ mood: t > tH - 0.1 ? 'scared' : 'worried', armL: [54, -6], armR: [t > tH - 0.3 ? 126 : 92, -14], look: [0, 0.05], blink: 0, talk: 0, head: [0, 0, 0], sweat: 0.4 * clamp((t - tB) / 0.6) }));
      corPhone.visible = true; corPhone.position.set(0.55, 1.1, -4.02); corPhone.rotation.set(0, -0.4, 0.1); corPhone.scale.setScalar(1.6); corPhone.userData.setScreen('play', 'mum');
      corSam.at(-1.5, 0, -7.6).turn(4).set({ legs: 'walk', phase: lt * 6, mood: 'neutral', look: [0, 0] });
      corPriya.at(1.65, 0, -7.2).turn(-6).set({ legs: 'walk', phase: lt * 6 + 1, mood: 'neutral', look: [0, 0] });
      shoot(COR.scene, V3(-0.5, 1.42, -1.5), V3(-0.1, 1.28, -2.5), V3(0.28, 1.08, -4.25), V3(0.3, 1.1, -4.25), k, { ...LOOKS.room, fov: 34, minD: 0.7 }, t);
      blit(); cold2D(0.12 + 0.42 * clamp((t - tB + 0.2) / 0.9)); vignette2D(0.24, '0,0,10');
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.3, dur: 0.4 }); cue(tB - 0.05, 'heartbeat', { gain: 0.45, dur: 1.3 }); cue(tH, 'tock', { gain: 0.25 }); }

  // â”€â”€ S40 Â· "I went cold. The school believed the note. So did Wren's body." â”€â”€
  { const st = cut(55), tW = Wd('Wren', 57);
    add({ id: 'S40', at: st, note: 'kitchen: Tess stands rigid with her arms hugged round herself, cold blue; behind her Wren in the high chair coughs and shakes', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = false; kitClock.userData.set(10, 50);
      const k = eo(clamp(lt / d)), cg = 0.45 + 0.35 * Math.abs(Math.sin(t * 9));
      kitTess.at(0.5, 0, -4.3).turn(4).set(STAND({ mood: 'scared', armL: [70, -42], armR: [70, 42], look: [0.05, 0.15], blink: 0, talk: 0, head: [0, 8, 0], bob: 0.012 }));
      kitWren.at(0.75, 0.082, -3.2).turn(0).set({ legs: 'sit', mood: 'sad', armL: [70 + 20 * cg, -30], armR: [70 + 20 * cg, 30], talk: t > tW - 0.2 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 17)) : 0, blink: bio(t, 'kitWren'), look: [0, 0.1], bob: 0.03 * cg, head: [0, 8, 0] });
      shoot(KIT.scene, V3(0.25, 1.5, 1.5), V3(0.55, 1.24, 0.1), V3(0.72, 0.98, -3.6), V3(0.62, 0.95, -3.5), k, { ...LOOKS.room, fov: 36 }, t);
      blit(); cold2D(0.62); puffs2D(t, { x: 0.56, y: 0.42, n: 8, a: 0.4 * clamp((t - tW + 0.2) / 0.3), spread: 0.07, rise: 0.13, col: '235,242,255', seed: 12 });
    } });
    cue(st + 0.06, 'heartbeat', { gain: 0.5, dur: 1.6 }); cue(tW - 0.05, 'gulp', { gain: 0.4 }); cue(tW + 0.35, 'gulp', { gain: 0.35 }); }

  // â”€â”€ S41 Â· "I got home by ten past twelve." â”€â”€
  { const st = cut(58);
    add({ id: 'S41', at: st, note: 'kitchen, lunchtime: the side door swings open and Tess bursts in, bag still on; across the room Mum stands facing her with Wren on her hip; the wall clock reads 12:10', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 10); KIT.door.userData.setOpen(0.55 + 0.35 * clamp(lt / 0.8));
      const k = eo(clamp(lt / d));
      const tx = lerp(-2.6, -1.8, clamp(lt / d));
      kitTess.at(tx, 0, -4.2).turn(104).set({ legs: 'walk', phase: lt * 7, mood: 'scared', armL: POSE.forward, armR: POSE.forward, look: [0, 0.05], blink: 0, talk: 0, lean: 5 });
      kitMum.at(1.1, 0, -4.2).turn(-62).set(STAND({ mood: 'worried', armL: [78, -32], armR: [78, 32], look: [0, 0.1], blink: bio(t, 'kitMum'), talk: 0 }));
      putHipG(kitWren, kitMum, 1.1, -4.2, -62, 1, 0.42, 0.05, 168);
      kitWren.set({ legs: 'stand', mood: 'sad', talk: talk(t) * 0.8, armL: [80, -20], armR: [80, 20], look: [0, 0], blink: bio(t, 0.3), bob: 0.03 * Math.abs(Math.sin(t * 15)) });
      shoot(KIT.scene, V3(0.05, 1.72, 3.6), V3(-0.15, 1.52, 2.6), V3(-0.45, 1.12, -4.4), V3(-0.5, 1.12, -4.5), k, { ...LOOKS.room, fov: 50 }, t);
      blit(); vignette2D(0.16, '0,0,10');
    } });
    cue(st + 0.06, 'whoosh', { gain: 0.38, dur: 0.6 }); cue(st + 0.12, 'tock', { gain: 0.4 }); cue(st + 0.2, 'gulp', { gain: 0.3 }); }

  // â”€â”€ S42 Â· "Wren was coughing into Mum's shoulder." â”€â”€
  { const st = cut(59);
    add({ id: 'S42', at: st, note: 'close two-shot: Wren held at Mum hip, face buried in her shoulder, coughing in little jerks; Mum pats her back, eyes on Tess off-screen', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 10);
      const k = eo(clamp(lt / d)), cg = Math.abs(Math.sin(t * 15));
      kitMum.at(0.95, 0, -4.3).turn(12).set(STAND({ mood: 'worried', armL: [78, -36], armR: [78, 36], look: [-0.35, 0.15], blink: bio(t, 0.3), talk: 0, bob: 0.012 + 0.012 * cg, head: [0, 6, 0] }));
      putHipG(kitWren, kitMum, 0.95, -4.3, 12, 1, 0.43, 0.05, 168);
      kitWren.set({ legs: 'stand', mood: 'sad', talk: 0.5 + 0.5 * cg, armL: [84, -16], armR: [84, 16], look: [0, 0], blink: 1, bob: 0.035 * cg, head: [0, 16, 0] });
      shoot(KIT.scene, V3(0.15, 1.36, -1.2), V3(0.62, 1.22, -2.1), V3(1.03, 1.26, -4.3), V3(1.05, 1.24, -4.3), k, { ...LOOKS.room, fov: 34, minD: 0.7 }, t);
      blit(); vignette2D(0.2, '0,0,10');
    } });
    cue(st + 0.06, 'gulp', { gain: 0.42 }); cue(st + 0.42, 'gulp', { gain: 0.4 }); cue(Wd('shoulder', 59), 'gulp', { gain: 0.35 }); }

  // â”€â”€ S43 Â· "Mum listened to her chest with her stethoscope." â”€â”€
  { const st = cut(60);
    add({ id: 'S43', at: st, note: 'kitchen: Mum holds the stethoscope bell to Wren chest while Wren sits on her hip; Tess hovers at the left, hands clasped, watching', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 12); KIT.highChair.visible = false;
      const k = eo(clamp(lt / d));
      kitMum.at(0.95, 0, -4.3).turn(8).set(STAND({ mood: 'worried', armL: [74, -26], armR: [78, 36], look: [0.25, 0.25], blink: bio(t, 0.3), talk: 0, head: [0, 8, 0], bob: 0.015 }));
      putHipG(kitWren, kitMum, 0.95, -4.3, 8, 1, 0.43, 0.05, 172);
      kitWren.set({ legs: 'stand', mood: 'sad', talk: 0.35 + 0.25 * Math.sin(t * 9), armL: [70, -14], armR: [70, 14], look: [0, 0], blink: bio(t, 'kitWren'), bob: 0.02 * Math.abs(Math.sin(t * 11)) });
      kitSteth.visible = true; kitSteth.position.set(1.06, 0.93, -4.0); kitSteth.rotation.set(0.15, 0.25, 0.8); kitSteth.scale.setScalar(1.3);
      kitTess.at(-0.32, 0, -3.95).turn(24).set(STAND({ mood: 'scared', armL: [70, 6], armR: [70, -6], look: [0.5, 0.05], blink: bio(t, 0.4), talk: 0, bob: 0.012 }));
      shoot(KIT.scene, V3(0.42, 1.58, -0.7), V3(0.48, 1.5, -1.15), V3(0.9, 1.24, -4.3), V3(0.95, 1.25, -4.3), k, { ...LOOKS.room, fov: 36, minD: 0.7 }, t);
      blit(); vignette2D(0.2, '0,0,10');
    } });
    cue(st + 0.08, 'inhale', { gain: 0.3, dur: 0.4 }); cue(st + 0.4, 'heartbeat', { gain: 0.32, dur: 1.2 }); }

  // â”€â”€ S44 Â· "Nothing in her chest," she said. "It's a note cough." â”€â”€
  { const st = cut(61);
    add({ id: 'S44', at: st, note: 'close on Mum and Wren: Mum straightens up from listening, stethoscope in hand, and says it quietly â€” nothing in her chest, it is a note cough', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 12); KIT.highChair.visible = false;
      const k = eo(clamp(lt / d));
      kitMum.at(0.95, 0, -4.3).turn(8).set(STAND({ mood: 'worried', armL: [72, -24], armR: [70, 34], look: [0.12, 0.2], blink: bio(t, 0.3), talk: talk(t), head: [0, 4, 0], bob: 0.02 }));
      putHipG(kitWren, kitMum, 0.95, -4.3, 8, 1, 0.43, 0.05, 172);
      kitWren.set({ legs: 'stand', mood: 'sad', talk: 0, armL: [76, -18], armR: [76, 18], look: [0, 0], blink: bio(t, 'kitWren'), bob: 0.01 });
      kitSteth.visible = true; kitSteth.position.set(0.86, 0.86, -4.06); kitSteth.rotation.set(0.1, 0.2, 1.1); kitSteth.scale.setScalar(1.2);
      kitTess.group.visible = false;
      shoot(KIT.scene, V3(0.45, 1.58, -0.7), V3(0.5, 1.5, -1.15), V3(1.0, 1.26, -4.3), V3(1.0, 1.26, -4.3), k, { ...LOOKS.room, fov: 34, minD: 0.7 }, t);
      blit(); vignette2D(0.2, '0,0,10');
    } });
    cue(st + 0.05, 'tock', { gain: 0.3 }); cue(Wd('cough', 61), 'thud', { gain: 0.35 }); }

  // night props created on first use: a red pen for Mum's note at the hatch, and Tess's phone
  let gnPen = null, kitPenRed = null;
  const makeGnPen = () => { const p = P.makePen('#B22A20'); p.visible = false; GN.sc.add(p); return p; };
  const gnPhone = P.makePhone('lock', 'mum'); gnPhone.visible = false; GN.sc.add(gnPhone);

  // â”€â”€ S45 Â· "Then she looked at me. 'What did you write?'" â”€â”€
  { const st = cut(62), tW = Wd('What', 62);
    add({ id: 'S45', at: st, note: 'kitchen, close on Mum: Wren on her hip, Mum lifts her head and looks straight across at Tess, stethoscope still in her hand; camera pushes in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 12); KIT.highChair.visible = false;
      const k = eo(clamp(lt / d));
      kitMum.at(0.95, 0, -4.3).turn(8).set(STAND({ mood: t > tW - 0.1 ? 'sad' : 'worried', armL: [72, -24], armR: [70, 34], look: [lerp(0.1, -0.45, clamp((t - tW + 0.5) / 0.4)), 0.12], blink: bio(t, 0.2), talk: t > tW + 0.35 ? talk(t) * 0.9 : 0, head: [lerp(0, -14, clamp((t - tW + 0.5) / 0.4)), 2, 0], bob: 0.018 }));
      putHipG(kitWren, kitMum, 0.95, -4.3, 8, 1, 0.42, 0.05, 172);
      kitWren.set({ legs: 'stand', mood: 'sad', talk: 0, armL: [74, -18], armR: [74, 18], look: [0, 0], blink: bio(t, 'kitWren'), bob: 0.012 });
      kitSteth.visible = true; kitSteth.position.set(0.86, 0.86, -4.06); kitSteth.rotation.set(0.1, 0.2, 1.1); kitSteth.scale.setScalar(1.2);
      shoot(KIT.scene, V3(0.45, 1.58, -0.7), V3(0.5, 1.5, -1.15), V3(0.95, 1.27, -4.3), V3(0.97, 1.27, -4.3), k, { ...LOOKS.room, fov: 34, minD: 0.7 }, t);
      blit(); vignette2D(0.22, '0,0,10');
    } });
    cue(st + 0.06, 'whoosh', { gain: 0.25, dur: 0.5 }); cue(tW, 'tock', { gain: 0.35 }); }

  // â”€â”€ S46 Â· "I told her. Every word." â”€â”€
  { const st = cut(63), tE = Wd('Every', 63);
    add({ id: 'S46', at: st, note: 'kitchen, close on Tess: she looks down at her socks, then up at Mum, and says it all in a rush, hands twisting together', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 12); KIT.highChair.visible = false;
      const k = eo(clamp(lt / d));
      kitTess.at(-0.42, 0, -4.0).turn(10).set(STAND({ mood: t > tE ? 'sad' : 'scared', armL: [56, 6], armR: [56, -6], look: [0.05, lerp(0.35, 0.0, clamp((t - tE + 0.4) / 0.5))], blink: bio(t, 0.3), talk: talk(t) * 0.95, head: [0, lerp(12, 0, clamp((t - tE + 0.4) / 0.5)), 0], bob: 0.014 }));
      shoot(KIT.scene, V3(-0.45, 1.42, -1.25), V3(-0.44, 1.4, -1.65), V3(-0.42, 1.12, -4.0), V3(-0.42, 1.13, -4.0), k, { ...LOOKS.room, fov: 34, minD: 0.7 }, t);
      blit(); vignette2D(0.22, '0,0,10');
    } });
    cue(st + 0.05, 'heartbeat', { gain: 0.3, dur: 1.0 }); }

  // â”€â”€ S47 Â· "Mum shut her eyes. 'I signed it. You wrote the reason.'" â”€â”€
  { const st = cut(64), tSig = Wd('signed', 64);
    add({ id: 'S47', at: st, note: 'kitchen, close on Mum: she shuts her eyes and holds Wren a little tighter; Wren rests her head on her shoulder; camera steady push', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 13); KIT.highChair.visible = false;
      const k = eo(clamp(lt / d)), shut = clamp((t - (L(64) + 0.3)) / 0.3) * (1 - clamp((t - tSig + 0.5) / 0.4) * 0 + 0);
      kitMum.at(0.95, 0, -4.3).turn(6).set(STAND({ mood: 'sad', armL: [76, -30], armR: [78, 34], look: [0, 0.15], blink: shut > 0.5 ? 1 : bio(t, 0.2), talk: t > tSig - 0.05 ? talk(t) * 0.85 : 0, head: [0, 8, 0], bob: 0.016 }));
      putHipG(kitWren, kitMum, 0.95, -4.3, 6, 1, 0.43, 0.05, 168);
      kitWren.set({ legs: 'stand', mood: 'sad', talk: 0, armL: [84, -18], armR: [84, 18], look: [0, 0], blink: 1, head: [-10, 12, 0], bob: 0.008 });
      kitSteth.visible = false;
      shoot(KIT.scene, V3(0.45, 1.58, -0.7), V3(0.5, 1.5, -1.15), V3(0.98, 1.27, -4.3), V3(0.98, 1.27, -4.3), k, { ...LOOKS.room, fov: 34, minD: 0.7 }, t);
      blit(); vignette2D(0.24, '0,0,10');
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.22, dur: 0.5 }); cue(tSig - 0.05, 'tock', { gain: 0.35 }); }

  // â”€â”€ S48 Â· "'Can I write that she's better?'" â”€â”€
  { const st = cut(65), tC = Wd('Can', 65);
    add({ id: 'S48', at: st, note: 'kitchen, close on Tess: she leans forward, hands open and hopeful, eyes wide', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 13); KIT.highChair.visible = false;
      const k = eo(clamp(lt / d));
      kitTess.at(-0.42, 0, -4.0).turn(10).set(STAND({ mood: 'worried', armL: [62, -22], armR: [62, 22], look: [0.05, 0], blink: bio(t, 0.2), talk: talk(t) * 0.95, lean: 5, bob: 0.02 }));
      shoot(KIT.scene, V3(-0.45, 1.44, -1.25), V3(-0.44, 1.42, -1.65), V3(-0.42, 1.12, -4.0), V3(-0.42, 1.13, -4.0), k, { ...LOOKS.room, fov: 34, minD: 0.7 }, t);
      blit(); vignette2D(0.2, '0,0,10');
    } });
    cue(st + 0.04, 'whoosh', { gain: 0.22, dur: 0.4 }); }

  // â”€â”€ S49 Â· "'No.' Mum shook her head. 'It has to be the hand that signed it.'" â”€â”€
  { const st = cut(66), tNo = Wd('No', 66), tHand = Wd('hand', 66);
    add({ id: 'S49', at: st, note: 'kitchen, two-shot: Mum shakes her head, Wren on her hip; Tess at the left, arms dropping; the fridge with the signed note behind them', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 14); KIT.highChair.visible = false;
      const k = eo(clamp(lt / d)), shk = t > tNo - 0.05 && t < tNo + 0.75 ? Math.sin((t - tNo) * 15) : 0;
      kitMum.at(0.95, 0, -4.3).turn(-4).set(STAND({ mood: 'sad', armL: [74, -28], armR: [76, 32], look: [-0.4, 0.1], blink: bio(t, 0.3), talk: t > tHand - 0.3 ? talk(t) * 0.85 : t > tNo - 0.02 && t < tNo + 0.3 ? 0.6 : 0, head: [shk * 16, 6, 0], bob: 0.015 }));
      putHipG(kitWren, kitMum, 0.95, -4.3, -4, 1, 0.42, 0.05, 172);
      kitWren.set({ legs: 'stand', mood: 'sad', talk: 0, armL: [76, -16], armR: [76, 16], look: [-0.2, 0], blink: bio(t, 'kitWren'), bob: 0.02 * Math.abs(shk) });
      kitTess.at(-0.42, 0, -4.0).turn(12).set(STAND({ mood: 'sad', armL: [50, 4], armR: [50, -4], look: [0.35, 0], blink: bio(t, 0.4), talk: 0, head: [0, 10 + 4 * Math.abs(shk), 0], bob: 0.01 }));
      shoot(KIT.scene, V3(0.12, 1.62, 1.7), V3(0.18, 1.46, 1.0), V3(0.28, 1.15, -4.2), V3(0.3, 1.15, -4.2), k, { ...LOOKS.room, fov: 38 }, t);
      blit(); vignette2D(0.2, '0,0,10');
    } });
    cue(tNo, 'tock', { gain: 0.45 }); cue(tNo + 0.25, 'tock', { gain: 0.3 }); cue(tHand - 0.1, 'thud', { gain: 0.3 }); }

  // â”€â”€ S50 Â· "'Then write it!'" â”€â”€
  { const st = cut(67), tTh = Wd('Then', 67);
    add({ id: 'S50', at: st, note: 'kitchen, close on Tess: she throws her hands out, determined, almost shouting; snap push on the word', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 14); KIT.highChair.visible = false;
      const k = eio(clamp(lt / d)), thr = clamp((t - (tTh - 0.1)) / 0.18);
      kitTess.at(-0.42, 0, -4.0).turn(10).set(STAND({ mood: t > tTh - 0.05 ? 'determined' : 'sad', armL: [lerp(52, 78, thr), lerp(4, -44, thr)], armR: [lerp(52, 78, thr), lerp(-4, 44, thr)], look: [0.05, 0], blink: 0, talk: t > tTh - 0.05 ? talk(t) : 0, lean: 4 * thr, bob: 0.022 }));
      shoot(KIT.scene, V3(-0.45, 1.44, -1.25), V3(-0.44, 1.42, -1.65), V3(-0.42, 1.12, -4.0), V3(-0.42, 1.13, -4.0), k, { ...LOOKS.room, fov: 34, minD: 0.7 }, t);
      blit(); vignette2D(0.22, '0,0,10');
    } });
    cue(tTh - 0.05, 'pop', { gain: 0.45 }); cue(tTh + 0.05, 'whoosh', { gain: 0.3, dur: 0.4 }); }

  // â”€â”€ S51 Â· "Mum looked at the clock. Then at Wren. 'The office box. Before the caretaker locks the gate.'" â”€â”€
  { const st = cut(68), tCl = Wd('clock', 68), tWr = Wd('Wren', 68), tBox = Wd('office', 69), tLock = Wd('locks', 69);
    add({ id: 'S51', at: st, note: 'kitchen: Mum glances up at the wall clock (12:14), then down at Wren on her hip, then at Tess; the camera tilts up to include the clock, then settles back on the three of them', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(12, 14); KIT.highChair.visible = false;
      const k = eo(clamp(lt / d)), up = clamp((t - (tCl - 0.45)) / 0.3) * (1 - clamp((t - tWr + 0.2) / 0.35));
      kitMum.at(0.95, 0, -4.3).turn(-6).set(STAND({ mood: 'sad', armL: [74, -28], armR: [76, 32], look: [lerp(-0.3, 0.3, up), lerp(0.08, -0.35, up)], blink: bio(t, 0.2), talk: t > tBox - 0.05 ? talk(t) * 0.9 : 0, head: [lerp(-8, 4, up), lerp(4, -16, up), 0], bob: 0.016 }));
      putHipG(kitWren, kitMum, 0.95, -4.3, -6, 1, 0.42, 0.05, 168);
      kitWren.set({ legs: 'stand', mood: 'sad', talk: t < 113 ? 0 : 0.15, armL: [78, -18], armR: [78, 18], look: [0, 0], blink: bio(t, 'kitWren'), bob: 0.012 });
      kitTess.at(-0.42, 0, -4.0).turn(14).set(STAND({ mood: 'worried', armL: [52, 4], armR: [52, -4], look: [0.35, -0.1 * up], blink: bio(t, 0.4), talk: 0, bob: 0.014 }));
      const tgt = mix(V3(0.25, 1.75, -5.54), V3(0.3, 1.16, -4.15), clamp((t - tWr + 0.2) / 0.7));
      const tg0 = V3(0.28, 1.5, -4.3);
      shoot(KIT.scene, V3(0.15, 1.66, 1.9), V3(0.15, 1.52, 1.3), tg0, tgt, k, { ...LOOKS.room, fov: 40, minD: 1.2 }, t);
      blit(); vignette2D(0.18, '0,0,10');
      if (t > tLock - 0.2) sparkles2D(t, { x: 0.5, y: 0.42, n: 8, spread: 0.08, dy: 0.05, a: 0.4 * clamp((t - (tLock - 0.2)) / 0.4), seed: 11, col: '255,220,140' });
    } });
    cue(st + 0.05, 'tock', { gain: 0.4 }); cue(tCl - 0.1, 'whoosh', { gain: 0.25, dur: 0.4 }); cue(tBox - 0.05, 'tock', { gain: 0.45 }); cue(tLock, 'ding', { gain: 0.3 }); }

  // â”€â”€ S52 Â· "At eight that night, we stood at the school gate. The office light was still on." â”€â”€
  { const st = cut(70), tL = Wd('light', 71);
    add({ id: 'S52', at: st, note: 'night: the school gate under the lamp, the tall brick gatehouse on the right; one office window still glows warm; Mum, Tess and Wren stand small at the gate looking at it; slow crane push in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(GN_ALL); const k = eo(clamp(lt / d)), lit = 0.6 + 0.4 * clamp((t - tL + 0.6) / 0.6);
      gnMum.at(2.7, 0, 4.65).turn(10).set(STAND({ mood: 'worried', armL: [70, -24], armR: [74, 26], look: [-0.2, 0.1], blink: bio(t, 'gnMum'), talk: 0, bob: 0.015 }));
      putHipG(gnWren, gnMum, 2.7, 4.65, 10, 1, 0.42, 0.05, 170);
      gnWren.set({ legs: 'stand', mood: 'neutral', talk: 0, armL: [74, -16], armR: [74, 16], look: [0, 0], blink: bio(t, 'gnWren'), bob: 0.01 });
      gnTess.at(1.88, 0, 4.9).turn(-6).set(STAND({ mood: 'worried', armL: POSE.down, armR: POSE.down, look: [0.1, 0.15], blink: bio(t, 0.4), talk: 0, bob: 0.016 }));
      shoot(GN.sc, V3(1.5, 2.05, 9.7), V3(1.95, 1.75, 8.2), V3(2.4, 1.62, 3.9), V3(2.7, 1.45, 3.7), k, { ...LOOKS.night, fov: 40, exposure: 1.5, vignette: 0.22 }, t);
      blit(); vignette2D(0.3, '0,0,8');
    } });
    cue(st + 0.12, 'whoosh', { gain: 0.35, dur: 1.4 }); cue(st + 0.5, 'tock', { gain: 0.3 }); cue(tL - 0.1, 'ding', { gain: 0.28 }); }

  // â”€â”€ S53 Â· "Under the brass hatch, the sign read NOTES FROM HOME." â”€â”€
  { const st = cut(72), tSig = Wd('NOTES', 72);
    add({ id: 'S53', at: st, note: 'night, close on the brass hatch in the gatehouse wall: the plate under the lamp reads OFFICE BOX Â· AFTER HOURS and the hatch itself is engraved NOTES FROM HOME; slow push in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(GN_ALL); const k = eo(clamp(lt / d));
      shoot(GN.sc, V3(2.55, 1.78, 6.2), V3(2.95, 1.62, 5.35), V3(3.28, 1.62, 3.36), V3(3.3, 1.56, 3.36), k, { ...LOOKS.night, macro: true, fov: 34, minD: 0.8 }, t);
      blit(); vignette2D(0.28, '0,0,8');
      sparkles2D(t, { x: 0.46, y: 0.52, n: 8, spread: 0.1, dy: 0.06, a: 0.45 * clamp((t - tSig + 0.5) / 0.4), seed: 4, col: '255,226,150' });
    } });
    cue(st + 0.06, 'whoosh', { gain: 0.3, dur: 0.7 }); cue(tSig - 0.1, 'ding', { gain: 0.35 }); }

  // â”€â”€ S54 Â· "Mum wrote on her knee, Wren on her hip. Wren coughed at every line. I read it upside down." â”€â”€
  { const st = cut(73), tW1 = Wd('Wren', 74), tC = Wd('coughed', 74);
    add({ id: 'S54', at: st, note: 'night at the hatch: Mum holds the note flat on her raised knee and writes with a pen, Wren on her hip; the paper is tilted toward us; every few words Wren coughs and the page jumps', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(GN_ALL); gnBigA.visible = true; gnBigA.position.set(3.42, 1.12, 4.42); gnBigA.rotation.set(-0.62, 0.02, -0.03);
      const k = eo(clamp(lt / d)), cg = clamp((t - (tC - 0.1)) / 0.15) * (1 - clamp((t - (tC + 0.35)) / 0.3)), cg2 = clamp((t - (L(74) + 0.1)) / 0.15) * (1 - clamp((t - (L(74) + 0.4)) / 0.3));
      const c = Math.max(cg, cg2), wp = 0.5 + 0.5 * Math.sin(lt * 11);
      gnMum.at(3.5, 0, 4.9).turn(-8).set(STAND({ mood: 'sad', armL: POSE.down, armR: [64 + 4 * wp, -6], look: [0, 0.35], blink: bio(t, 0.3), talk: 0, head: [0, 10, 0], bob: 0.012 + 0.02 * c }));
      putHipG(gnWren, gnMum, 3.5, 4.9, -8, -1, 0.42, 0.04, 170);
      gnWren.set({ legs: 'stand', mood: 'sad', talk: c > 0.2 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 17)) : 0, armL: [84, -18], armR: [84, 18], look: [0, 0], blink: c > 0.2 ? 1 : bio(t, 'gnWren'), bob: 0.03 * c, sweat: 0.3 });
      gnTess.at(2.55, 0, 5.1).turn(14).set(STAND({ mood: 'worried', armL: [70, -6], armR: [86, 8], look: [0.35, -0.1], blink: bio(t, 0.4), talk: 0, bob: 0.012 }));
      gnTess.hold('R', gnPhone); gnPhone.visible = true;
      const jig = 0.006 * Math.sin(lt * 30) * (0.4 + c);
      shoot(GN.sc, V3(2.1 + jig, 1.72, 8.0), V3(2.55 + jig, 1.52, 7.3), V3(3.35, 1.2, 4.55), V3(3.4, 1.16, 4.5), k, { ...LOOKS.night, fov: 40, minD: 1.0, exposure: 1.2 }, t);
      blit(); vignette2D(0.26, '0,0,8');
      if (c > 0.15) puffs2D(t, { x: 0.66, y: 0.42, n: 7, a: 0.3 * c, spread: 0.05, rise: 0.09, col: '235,242,255', seed: 14 });
    } });
    cue(st + 0.06, 'tock', { gain: 0.25 }); cue(tC - 0.08, 'gulp', { gain: 0.4 }); cue(L(74) + 0.08, 'gulp', { gain: 0.35 }); }

  // â”€â”€ S55 Â· "'Wren has finished coughing. She will sleep tonight.'" â”€â”€
  { const st = cut(75);
    add({ id: 'S55', at: st, note: 'close on the note in Mum hand, lit by the lamp: NOTE FROM HOME, Friday 12 â€” "Wren has finished coughing. She will sleep tonight."; the pen touches the page; slow push', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(GN_ALL); gnBigA.visible = true; gnBigA.position.set(3.3, 1.42, 4.35); gnBigA.rotation.set(-0.1, 0.03, -0.02);
      const k = eo(clamp(lt / d));
      if (!gnPen) gnPen = makeGnPen(); gnPen.visible = true;
      gnPen.position.set(3.46 - 0.36 * clamp(lt / d), 1.38 + 0.03 * Math.sin(lt * 16), 4.28); gnPen.rotation.set(0.5, 0.2, 0.7);
      shoot(GN.sc, V3(3.3, 1.52, 7.9), V3(3.3, 1.46, 7.4), V3(3.3, 1.42, 4.35), V3(3.3, 1.42, 4.35), k, { ...LOOKS.night, macro: true, fov: 32, minD: 0.7, exposure: 1.15 }, t);
      blit(); vignette2D(0.26, '0,0,8');
    } });
    cue(st + 0.05, 'slide', { gain: 0.3 }); cue(Wd('sleep', 75), 'tock', { gain: 0.3 }); }

  // â”€â”€ S56 Â· "'And Tess will sit her maths test on Monday.'" â”€â”€
  { const st = cut(76), tM = Wd('Monday', 76);
    add({ id: 'S56', at: st, note: 'close on the note: a third and fourth line appear â€” "And Tess will sit her maths test on Monday." The pen rests on Monday; a tiny sparkle as it lands', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(GN_ALL); gnBigB.visible = true; gnBigB.position.set(3.3, 1.42, 4.35); gnBigB.rotation.set(-0.1, 0.03, -0.02);
      const k = eo(clamp(lt / d));
      if (!gnPen) gnPen = makeGnPen(); gnPen.visible = true;
      gnPen.position.set(3.56, 1.22 + 0.025 * Math.sin(lt * 18), 4.28); gnPen.rotation.set(0.5, 0.2, 0.7);
      shoot(GN.sc, V3(3.3, 1.5, 7.9), V3(3.3, 1.44, 7.4), V3(3.3, 1.42, 4.35), V3(3.3, 1.41, 4.35), k, { ...LOOKS.night, macro: true, fov: 32, minD: 0.7, exposure: 1.15 }, t);
      blit(); vignette2D(0.26, '0,0,8');
      sparkles2D(t, { x: 0.56, y: 0.56, n: 9, spread: 0.08, dy: 0.05, a: clamp((t - tM + 0.15) / 0.25), seed: 6, col: '255,232,160' });
    } });
    cue(st + 0.05, 'slide', { gain: 0.3 }); cue(tM, 'ding', { gain: 0.4 }); cue(tM + 0.08, 'sparkle', { gain: 0.25, dur: 0.8 }); }

  // â”€â”€ S57 Â· "Mum posted it through the brass slot." â”€â”€
  { const st = cut(77), tPo = Wd('posted', 77);
    add({ id: 'S57', at: st, note: 'night at the gatehouse wall: Mum steps to the hatch and slides the folded note into the brass slot; Wren on her hip, Tess watching from the side; slow push toward the slot as the note goes in', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(GN_ALL); gnSlip.visible = true;
      const k = eo(clamp(lt / d)), kp = clamp((t - (tPo - 0.55)) / 0.7);
      gnSlip.position.set(3.3, lerp(1.44, 1.47, kp), lerp(4.05, 3.36, kp)); gnSlip.rotation.set(0.02, 0.02, 0.04 * (1 - kp));
      const sx = lerp(2.72, 3.02, eo(kp));
      gnMum.at(sx, 0, lerp(4.75, 4.18, eo(kp))).turn(168).set(STAND({ mood: 'worried', armL: [72, -20], armR: [78 + 10 * kp, 10], look: [0, 0.1], blink: bio(t, 0.3), talk: 0, lean: 4 * kp, bob: 0.015 }));
      putHipG(gnWren, gnMum, sx, lerp(4.75, 4.18, eo(kp)), 168, 1, 0.42, 0.05, 170);
      gnWren.set({ legs: 'stand', mood: 'sad', talk: 0, armL: [76, -16], armR: [76, 16], look: [0, 0], blink: bio(t, 'gnWren'), bob: 0.01 });
      gnTess.at(2.0, 0, 5.4).turn(24).set(STAND({ mood: 'worried', armL: [66, -6], armR: [86, 8], look: [0, 0.1], blink: bio(t, 0.4), talk: 0, bob: 0.012 }));
      shoot(GN.sc, V3(5.3, 1.62, 5.7), V3(4.7, 1.52, 5.05), V3(3.45, 1.38, 3.8), V3(3.32, 1.42, 3.45), k, { ...LOOKS.night, fov: 36, minD: 0.9, exposure: 1.2 }, t);
      blit(); vignette2D(0.28, '0,0,8');
    } });
    cue(st + 0.06, 'slide', { gain: 0.35 }); cue(tPo - 0.05, 'tock', { gain: 0.45 }); cue(tPo + 0.18, 'zip', { gain: 0.3, dur: 0.3 }); }

  // â”€â”€ S58 Â· "Ping. Wren stopped. Mid-cough. Just stopped." â”€â”€
  { const st = cut(78), tPing = Wd('Ping', 78), tMid = Wd('Mid', 79);
    add({ id: 'S58', at: st, note: 'night: Wren on Mum hip, mid-cough, mouth open, eyes squeezed â€” PING rings out from the brass hatch behind her â€” and she freezes: mouth shuts, eyes snap open, body still', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(GN_ALL); gnNote.visible = false;
      const k = eo(clamp(lt / d)), after = t > tPing, cg = after ? 0 : 0.5 + 0.5 * Math.abs(Math.sin(t * 17));
      gnMum.at(3.05, 0, 4.55).turn(-8).set(STAND({ mood: 'worried', armL: [72, -26], armR: [76, 30], look: [0.15, 0.05], blink: bio(t, 0.3), talk: 0, bob: 0.012 }));
      putHipG(gnWren, gnMum, 3.05, 4.55, -8, 1, 0.46, 0.05, 0); // 2026-12-31: wdeg was 172 = back of Wren's head to camera; face her out so the cough/stop acts
      gnWren.set({ legs: 'stand', mood: after ? 'neutral' : 'sad', talk: after ? 0 : 0.55 + 0.45 * Math.abs(Math.sin(t * 18)), armL: [82 + 10 * cg, -18], armR: [82 + 10 * cg, 18], look: after ? [0.1, -0.35] : [0, 0], blink: after ? 0 : 1, head: after ? [0, -12, 0] : [0, 6, 0], bob: 0.035 * cg });
      // S58 fix (2026-12-31): camera pulled back and to Wren's right (camera x 4.4), aimed at Wren's FACE on Mum's hip
      // (y 1.12), wider 39 deg lens, minD 1.1 so Wren is never hidden by Mum's forearm; slow right-to-left push-in.
      shoot(GN.sc, V3(4.05, 1.4, 7.0), V3(3.85, 1.3, 6.3), V3(3.36, 1.1, 4.6), V3(3.38, 1.12, 4.6), k, { ...LOOKS.night, fov: 38, minD: 1.15, exposure: 1.25 }, t);
      blit(); ping2D(t, tPing, { x: 0.5, y: 0.46, col: '255,226,150', a: 0.95 }); vignette2D(0.26, '0,0,8');
    } });
    cue(tPing, 'ding', { gain: 0.6 }); cue(tPing + 0.05, 'sparkle', { gain: 0.3, dur: 0.9 }); cue(tMid - 0.02, 'pop', { gain: 0.35 }); }

  // â”€â”€ S59 Â· "She looked at the ceiling light. And laughed." â”€â”€
  { const st = cut(80), tL = Wd('light', 80), tLa = Wd('laughed', 80);
    add({ id: 'S59', at: st, note: 'night: Wren lifts her head, looks up at the warm lamp over the hatch, and laughs â€” one tooth showing â€” the camera tilts up after her gaze into the light', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(GN_ALL); const k = eo(clamp(lt / d)), up = eio(clamp((t - tL + 0.35) / 0.8)), la = clamp((t - tLa + 0.1) / 0.25);
      gnMum.at(3.05, 0, 4.55).turn(-8).set(STAND({ mood: 'neutral', armL: [72, -26], armR: [76, 30], look: [0.1, -0.3 * up], blink: bio(t, 0.3), talk: 0, bob: 0.012 }));
      putHipG(gnWren, gnMum, 3.05, 4.55, -8, 1, 0.5, 0.05, 0); // 2026-12-31: face Wren out so the look-up + laugh (one tooth) is visible
      gnWren.set({ legs: 'stand', mood: la > 0.4 ? 'laugh' : 'happy', talk: 0.5 + 0.4 * la * Math.abs(Math.sin(t * 16)), armL: [104 + 16 * Math.sin(t * 12) * la, -28], armR: [104 - 16 * Math.sin(t * 12) * la, 28], look: [0.08, -0.8], blink: 0, head: [-8, -24, 0], bob: 0.03 * la * Math.abs(Math.sin(t * 12)) });
      const at = mix(V3(3.3, 1.1, 4.6), V3(3.25, 1.95, 4.45), up);
      shoot(GN.sc, V3(3.2, 1.0, 7.4), V3(3.16, 1.08, 6.9), V3(3.3, 1.1, 4.6), at, k * 0.6, { ...LOOKS.night, fov: 36, minD: 0.8, exposure: 1.2 }, t);
      blit();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(W * 0.52, H * 0.1, 10, W * 0.52, H * 0.1, W * 0.6);
      g.addColorStop(0, `rgba(255,226,160,${(0.55 * up + 0.12).toFixed(3)})`); g.addColorStop(0.45, `rgba(255,206,130,${(0.2 * up).toFixed(3)})`); g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
      sparkles2D(t, { x: 0.5, y: 0.2, n: 12, spread: 0.16, dy: 0.08, a: la, seed: 9, col: '255,238,180' });
      vignette2D(0.24, '0,0,8');
    } });
    cue(st + 0.05, 'boing', { gain: 0.25 }); cue(tL, 'whoosh', { gain: 0.25, dur: 0.5 }); cue(tLa, 'chirp', { gain: 0.3 }); cue(tLa + 0.08, 'sparkle', { gain: 0.28, dur: 1.0 }); }

  // â”€â”€ S60 Â· "'Monday?' I said. 'The test was Friday.' 'Then you'd better revise,' said Mum." â”€â”€
  { const st = cut(81), tTh = Wd('Then', 82), tRev = Wd('revise', 82);
    add({ id: 'S60', at: st, note: 'night at the gate: two-shot of Tess on the left (phone still in hand, indignant) and Mum on the right with Wren on her hip (calm, one eyebrow up); the lit hatch glows behind them', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 1 });
      hide(GN_ALL); const k = eo(clamp(lt / d));
      const tessTalk = t < tTh - 0.15, mumTalk = t > tTh + 0.25 && t < tRev + 0.35;
      gnTess.at(2.12, 0, 4.9).turn(20).set(STAND({ mood: 'shock', armL: [58, -10], armR: [96 + 6 * Math.sin(t * 6), 10], look: [0.45, 0.02], blink: bio(t, 0.2), talk: tessTalk ? talk(t) * 0.95 : 0, head: [0, 0, 0], bob: 0.022 }));
      gnTess.hold('R', gnPhone); gnPhone.visible = true;
      gnMum.at(3.12, 0, 4.72).turn(-16).set(STAND({ mood: 'neutral', armL: [72, -26], armR: [76, 30], look: [-0.45, 0.05], blink: bio(t, 0.5), talk: mumTalk ? talk(t) * 0.9 : 0, head: [4, 2, 0], bob: 0.016 }));
      putHipG(gnWren, gnMum, 3.12, 4.72, -16, 1, 0.43, 0.05, 168);
      gnWren.set({ legs: 'stand', mood: 'happy', talk: 0, armL: [72, -14], armR: [72, 14], look: [-0.2, 0], blink: bio(t, 0.3), bob: 0.01 });
      shoot(GN.sc, V3(2.2, 1.55, 8.4), V3(2.4, 1.42, 7.8), V3(2.6, 1.15, 4.8), V3(2.65, 1.15, 4.78), k, { ...LOOKS.night, fov: 38, minD: 1.15, exposure: 1.25 }, t);
      blit(); vignette2D(0.28, '0,0,8');
    } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(tTh, 'tock', { gain: 0.4 }); cue(tRev, 'ding', { gain: 0.25 }); }

  // â”€â”€ S61 Â· "I did. I got a C. Wren hasn't coughed since." â”€â”€
  { const st = cut(83), tC = Wd('C', 83), tW = Wd('Wren', 83);
    add({ id: 'S61', at: st, note: 'the maths room, Monday: Tess at her desk holds up her test paper â€” a big red C â€” grinning; the rest of the class writing; push in on the C', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(CLS_ALL); clsReset(); clsBoard.visible = false; clsBoard2.visible = true; clsSheet.visible = false; clsSheetC.visible = true;
      const k = eo(clamp(lt / d)), k2 = eio(clamp((t - tC + 0.35) / 0.9));
      clsFill(t); clsClock.userData.set(10, 5);
      clsTess.at(-0.35, -0.04, -2.98).turn(0).set(SIT({ mood: t > tC - 0.1 ? 'grin' : 'happy', armL: [58, -8], armR: [58, 8], look: [0, 0.32], blink: bio(t, 0.2), talk: 0, bob: 0.02 }));
      const tgt = mix(V3(-0.32, 1.08, -3.2), V3(-0.35, 0.72, -2.6), k2 * 0.7);
      shoot(CLS.scene, V3(0.1, 1.55, 0.5), V3(-0.15, 1.3, -0.7), V3(-0.3, 1.1, -3.0), tgt, k * 0.5 + k2 * 0.5, { ...LOOKS.room, fov: 36 }, t);
      blit(); vignette2D(0.16, '0,0,0');
      sparkles2D(t, { x: 0.48, y: 0.6, n: 10, spread: 0.09, dy: 0.05, a: clamp((t - tC + 0.2) / 0.3), seed: 21, col: '255,232,160' });
    } });
    cue(st + 0.08, 'whoosh', { gain: 0.3, dur: 0.7 }); cue(tC, 'ding', { gain: 0.45 }); cue(tC + 0.08, 'sparkle', { gain: 0.25, dur: 0.9 }); }

  // â”€â”€ S62 Â· "In this town, whatever reason you write on a note from home comes true." â”€â”€
  { const st = cut(84);
    add({ id: 'S62', at: st, note: 'late-afternoon sun at the school gate: Tess with her bag grinning at the camera, Mum beside her with Wren on her hip; kids spill out of the school behind them; the camera cranes up and pulls back', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(SC_ALL); const k = eio(clamp(lt / d));
      scTess.at(0.86, 0, 2.15).turn(-6).set(STAND({ mood: 'grin', armL: POSE.down, armR: [70, -10], look: [0, 0], blink: bio(t, 0.2), talk: 0, bob: 0.025 }));
      scMum.at(-0.08, 0, 1.7).turn(6).set(STAND({ mood: 'happy', armL: [72, -26], armR: [76, 30], look: [0.1, 0], blink: bio(t, 0.4), talk: 0, bob: 0.018 }));
      putHipG(scWren, scMum, -0.08, 1.7, 6, 1, 0.5, 0.27, 0); // 2026-12-31: Wren on Mum's left (camera side), raised + forward so her face clears Mum's arm, facing out so her laugh is seen in the final family shot
      scWren.set({ legs: 'stand', mood: 'laugh', talk: 0.4, armL: [86, -20], armR: [86, 20], look: [-0.2, 0], blink: 0, bob: 0.022 * Math.abs(Math.sin(t * 7)) });
      scTeacher.at(1.9, 0, 0.4).turn(-14).set(STAND({ mood: 'happy', look: [0, 0], blink: bio(t, 'scTeacher') }));
      scSam.at(-2.0, 0, 0.6).turn(14).set({ legs: 'walk', phase: t * 5.5, mood: 'happy', look: [0.2, 0] });
      scPriya.at(3.0, 0, 0.2).turn(-16).set({ legs: 'walk', phase: t * 5 + 1, mood: 'grin', look: [-0.2, 0] });
      shoot(SC.sc, V3(0.36, 1.5, 6.7), V3(0.2, 3.4, 8.6), V3(0.36, 1.22, 2.2), V3(0.38, 1.4, 1.4), k, { ...LOOKS.day, fov: 38 }, t);
      blit(); softSun(0.34, 0.8, 0.12); vignette2D(0.1, '40,24,0');
    } });
    cue(st + 0.1, 'whoosh', { gain: 0.35, dur: 1.4 }); cue(st + 0.4, 'birds', { gain: 0.24, dur: 1.8 }); cue(Wd('comes', 84) || st, 'sparkle', { gain: 0.28, dur: 1.2 }); }

  // â”€â”€ S63 Â· "So Mum writes the reasons now. I'm only allowed to write the date." â”€â”€
  { const st = cut(85), tD = Wd('date', 86);
    add({ id: 'S63', at: st, note: 'kitchen, Sunday morning: Mum stands at the fridge writing a fresh note with the red pen, a little stack of blank signed notes under the magnet; Tess stands beside her holding the pen, sheepish, and taps the date at the top of the note; warm morning light', draw(lt, d, t, blit) {
      setIdleEnv({ cold: 0 });
      hide(KIT_ALL); KIT.stack.visible = true; KIT.oldNote.visible = true; KIT.mineNote.visible = true; kitClock.userData.set(10, 20); KIT.door.userData.setOpen(0);
      const k = eio(clamp(lt / d)), wp = 0.5 + 0.5 * Math.sin(lt * 9), td = clamp((t - (tD - 0.25)) / 0.25);
      kitMum.at(1.12, 0, -4.62).turn(158).set(STAND({ mood: 'happy', armL: POSE.down, armR: [96 + 5 * wp, 8], look: [0, 0.15], blink: bio(t, 0.3), talk: Wd('writes', 85) && t > Wd('writes', 85) - 0.1 && t < Wd('writes', 85) + 0.7 ? talk(t) * 0.85 : 0, bob: 0.016 }));
      kitTess.at(0.42, 0, -4.2).turn(-14).set(STAND({ mood: 'happy', armL: POSE.down, armR: [td > 0.2 ? 104 : 64, -6], look: [0.45 + 0.1 * td, 0.1], blink: bio(t, 0.2), talk: t > tD - 0.35 ? talk(t) * 0.9 : 0, bob: 0.02, head: [6, 0, 0] }));
      if (!kitPenRed) { kitPenRed = P.makePen('#B22A20'); KIT.scene.add(kitPenRed); }
      kitPenRed.visible = true; kitPenRed.position.set(1.62 + 0.03 * wp, 1.32, -5.46); kitPenRed.rotation.set(1.2, 0.2, 0.5);
      shoot(KIT.scene, V3(-0.35, 1.6, 1.5), V3(0.25, 1.42, 0.5), V3(0.9, 1.22, -4.9), V3(0.95, 1.25, -5.0), k, { ...LOOKS.room, fov: 40 }, t);
      blit(); softSun(0.16, 0.78, 0.1); vignette2D(0.16, '10,6,0');
      if (t > tD - 0.1) sparkles2D(t, { x: 0.52, y: 0.36, n: 8, spread: 0.07, dy: 0.05, a: 0.45 * td, seed: 17, col: '255,226,150' });
    } });
    cue(st + 0.08, 'chirp', { gain: 0.26 }); cue(st + 0.35, 'tock', { gain: 0.3 }); cue(tD - 0.05, 'ding', { gain: 0.35 }); cue(tD + 0.05, 'sparkle', { gain: 0.22, dur: 0.8 }); }


  return { shots: S, cues: CUES, camReport: () => kit.report() };
}
