// Rule 13 Town / In This Town camera kit (engine default, v2 2026-12-31).
//
// WHY THIS EXISTS: the first "camera pass" in Case 03/04 multiplied each shot's authored move by 1.25 and
// added an alternating +-0.20 m sideways kick (camSign). Cut to cut, the camera swung left-right-left and
// fought the staging - the owner's "break dancing". This kit replaces that guesswork with PLANS built around
// the subject:
//   * every move is ONE smooth eased path (no per-frame snapping, no alternating side bias, no jitter);
//   * poses are polar around the focus point (azimuth, distance, height), so the subject stays readable in
//     9:16 and the lens stays in the people range (fov 34-42; wides 42-50; true prop macros tighter);
//   * people shots hold >= 1.15 m from the focus point and every shot travels or arcs; speed, arc, fov and
//     subject-in-frame are validated per plan and printed by `capture.mjs check`;
//   * the move vocabulary: push / pull (dolly), orbit (arc around the subject), crane / craneUp (rise or
//     descend + dolly), track (follow a moving subject, optional arc), through (push past a foreground prop),
//     pullback (macro prop close-up -> town wide).
//
// USAGE (in an episode's src/shots.js):
//   import { CAM, makeCameraKit, eyeLead, ANGLE } from './core/camera.js';
//   const cam = camera(36), kit = makeCameraKit(E, cam);
//   const about = V3(1.2, 1.42, 4.6);                                  // the subject's face / focus point
//   const mv = CAM.push(about, { id: 'S01', dur: d, az: 22, d: 3.6, d1: 2.5, angle: 'eye', angle1: 'low', fov: 37 });
//   // or CAM.orbit(about, { id, dur, az: 8, az0: -28, az1: 18, d: 3.4, angle: 'eye', fov: 38 })
//   //    CAM.crane(about,  { id, dur, az: 18, d: 7.2, h: 5.6, d1: 4.2, h1: 1.4, fov: 44, wide: true })  // descend
//   //    CAM.craneUp(about,{ id, dur, az: 4, d: 4.0, h: 1.3, d1: 7.2, h1: 5.2, fov: 46, wide: true })   // rise + back
//   //    CAM.track(a0, a1, { id, dur, az: 70, arc: 14, d: 3.5, hRel: -0.08, fov: 38 })
//   //    CAM.through(about,{ id, dur, az: 14, d: 4.8, d1: 2.2, angle: 'low', fov: 37 })                  // past a prop
//   //    CAM.pullback(CAM.pose(prop,{ az: 12, d: 0.75, h: 1.30 }), CAM.pose(town,{ az: 12, d: 8.4, h: 2.6 }),
//   //                 { id, dur, hold: 0.32, fov: 42, wide: true })
//   add({ id: 'S01', at: st, note: '...', draw(lt, d, t, blit) {
//     ...pose characters...
//     kit.shoot(SCENE, mv, lt / d, { ...LOOKS.day, keyWarm: 0.9, rimCool: 0.8 }, t, d);
//     blit();
//   } });
//
//   `dur` is required on the plan (or passed as the 6th argument of shoot) so speed can be checked.
//   Eye-lead: p.set({ ...base, ...eyeLead(t, tTurn, 26) }) - eyes go first, head follows.
//   Warm key / cool rim: look.keyWarm / look.rimCool (0..~2) drive two rig lights that follow the camera;
//   the set's own lights are untouched. `look` may still carry exposure, aperture, bloom, warm etc.
//
// Every plan shot is recorded once; report() (OP.camReport in main.js, printed by capture.mjs check) lists
// fov, distances, travel, arc, speed and any contract issues.
import * as THREE from 'three';
import { clamp, eio, eo } from './lib.js';

const D2R = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _t = new THREE.Vector3();

/** Height of the camera relative to the subject for each named angle (metres above/below `about`). */
export const ANGLE = { eye: 0.02, low: -0.55, high: 2.35, mid: -0.05 };

export const CAM = {
  PEOPLE_FOV: [34, 42],
  WIDE_FOV: [42, 50],
  MACRO_FOV: [26, 46],
  MIN_D: 1.15,          // people focus min distance (m)
  MACRO_MIN_D: 0.25,    // true prop-macro min distance
  MAX_SPEED: 2.6,       // m/s camera speed limit
  MAX_ARC: 55,          // deg total angle change per shot
  MAX_ARC_RATE: 20,     // deg/s
  MIN_TRAVEL: 0.25,     // m (or MIN_ARC degrees, whichever is met)
  MIN_ARC: 8,
  SUBJECT_X: [-0.82, 0.82],   // NDC window the subject's face must stay inside
  SUBJECT_Y: [-0.25, 0.80],   // bottom limit keeps the face clear of the caption band (y = 1530)

  /** A camera pose around a focus point. az 0 = straight in front (+z side of the subject); +az rotates to +x.
   *  h is the absolute camera height (m). `angle` ('eye' | 'low' | 'high' | 'mid') picks h from `about.y`.
   *  aim = offset of the look-at point from `about` (slightly below the face so the face sits above centre). */
  pose(about, { az = 0, d = 3.4, h, angle, aim = [0, -0.18, 0] } = {}) {
    const a = az * D2R;
    const y = h ?? (about.y + (ANGLE[angle] ?? ANGLE.mid));
    return {
      pos: V(about.x + Math.sin(a) * d, y, about.z + Math.cos(a) * d),
      tgt: V(about.x + aim[0], about.y + aim[1], about.z + aim[2]),
    };
  },

  /** Dolly in/out along one azimuth. d -> d1, h -> h1, optional az -> az1. */
  push(about, o = {}) {
    const az = o.az ?? 0, d = o.d ?? 3.7, d1 = o.d1 ?? Math.max(CAM.MIN_D, d * 0.7);
    const p0 = CAM.pose(about, { az, d, angle: o.angle, h: o.h, aim: o.aim });
    const p1 = CAM.pose(about, { az: o.az1 ?? az, d: d1, angle: o.angle1 ?? o.angle, h: o.h1, aim: o.aim });
    return plan(o.kind || 'push', o, p0, p1, about, about);
  },

  /** Push in past a foreground object (the shot places the prop between start and subject). */
  through(about, o = {}) {
    return CAM.push(about, { ...o, kind: 'through' });
  },

  /** Dolly out from the subject. */
  pull(about, o = {}) {
    const d = o.d ?? 2.7, d1 = o.d1 ?? 4.6;
    const p0 = CAM.pose(about, { az: o.az ?? 0, d, angle: o.angle, h: o.h, aim: o.aim });
    const p1 = CAM.pose(about, { az: o.az1 ?? o.az ?? 0, d: d1, angle: o.angle1 ?? o.angle, h: o.h1, aim: o.aim });
    return plan('pull', o, p0, p1, about, about);
  },

  /** Orbit / arc around the focus point at (nearly) constant distance: az0 -> az1. */
  orbit(about, o = {}) {
    const az = o.az ?? 0, span = o.span ?? 34, d = o.d ?? 3.4;
    const p0 = CAM.pose(about, { az: o.az0 ?? az - span / 2, d, angle: o.angle, h: o.h, aim: o.aim });
    const p1 = CAM.pose(about, { az: o.az1 ?? az + span / 2, d: o.d1 ?? d, angle: o.angle1 ?? o.angle, h: o.h1, aim: o.aim });
    return plan('orbit', o, p0, p1, about, about);
  },

  /** Crane DOWN: starts high and far, descends and dollies in (opening move). */
  crane(about, o = {}) {
    const p0 = CAM.pose(about, { az: o.az ?? 0, d: o.d ?? 6.8, h: o.h ?? about.y + 3.4, aim: o.aim });
    const p1 = CAM.pose(about, { az: o.az1 ?? o.az ?? 0, d: o.d1 ?? 4.3, h: o.h1 ?? about.y - 0.05, aim: o.aim });
    return plan('crane', o, p0, p1, about, about);
  },

  /** Crane UP + BACK: starts near and low, rises and pulls back (wide / ending move). */
  craneUp(about, o = {}) {
    const p0 = CAM.pose(about, { az: o.az ?? 0, d: o.d ?? 3.9, h: o.h ?? about.y - 0.08, aim: o.aim });
    const p1 = CAM.pose(about, { az: o.az1 ?? o.az ?? 0, d: o.d1 ?? 7.4, h: o.h1 ?? about.y + 3.7, aim: o.aim });
    return plan('craneUp', o, p0, p1, about, about);
  },

  /** Follow a moving subject: about0 -> about1 is the subject's path (face height, same y). The camera keeps a
   *  constant offset at azimuth `az`; `arc` > 0 swings it around the subject while tracking. */
  track(about0, about1, o = {}) {
    const az = o.az ?? 68, arc = o.arc ?? 12, d = o.d ?? 3.5, hRel = o.hRel ?? -0.08;
    const p0 = CAM.pose(about0, { az: az - arc / 2, d, h: about0.y + hRel, aim: o.aim });
    const p1 = CAM.pose(about1, { az: az + arc / 2, d, h: about1.y + hRel, aim: o.aim });
    return plan('track', o, p0, p1, about0, about1);
  },

  /** Macro-to-town pullback: start on poseA (prop close-up), hold its target for `hold` of the shot, then swing
   *  the target to poseB's wide look. poseA/poseB from CAM.pose(). */
  pullback(poseA, poseB, o = {}) {
    const hold = o.hold ?? 0.35;
    const e = o.tgtEase || eio;
    const kt = (p) => e(clamp((p - hold) / Math.max(0.15, 1 - hold)));
    return plan('pullback', { ...o, macro: true, wide: !!o.wide }, { pos: poseA.pos.clone(), tgt: poseA.tgt.clone() }, { pos: poseB.pos.clone(), tgt: poseB.tgt.clone() }, poseA.tgt, poseB.tgt, { kt, hold });
  },

  /** Free authored move: explicit from/to camera positions and at/at2 look-at points, one eased path.
   *  Used when porting older shot code: the caller already passes an eased progress (set ease: 'linear'). */
  free(from, to, at, at2, o = {}) {
    const p0 = { pos: from.clone(), tgt: at.clone() }, p1 = { pos: to.clone(), tgt: (at2 || at).clone() };
    return plan(o.kind || 'move', o, p0, p1, at, at2 || at);
  },
};

function plan(kind, o, p0, p1, subj0, subj1, extra = {}) {
  return {
    kind, id: o.id || null, dur: o.dur ?? null, macro: !!o.macro, wide: !!o.wide,
    from: p0.pos.clone(), to: p1.pos.clone(), at: p0.tgt.clone(), at2: p1.tgt.clone(),
    subj0: subj0.clone(), subj1: subj1.clone(),
    fov: o.fov ?? (o.wide ? 44 : 37),
    ease: o.ease || 'io', kt: extra.kt || null, hold: extra.hold ?? null,
    minD: o.minD ?? (o.macro ? CAM.MACRO_MIN_D : CAM.MIN_D),
  };
}

const EASE = { io: eio, out: eo, in: (t) => t * t * t, linear: (t) => t };
const RIG = new WeakMap();
function rig(scene) {
  let r = RIG.get(scene);
  if (!r) {
    r = { key: new THREE.DirectionalLight('#FFD2A6', 0), rim: new THREE.DirectionalLight('#8FB8FF', 0) };
    r.key.target = new THREE.Object3D(); r.rim.target = new THREE.Object3D();
    r.key.castShadow = false; r.rim.castShadow = false;
    scene.add(r.key, r.key.target, r.rim, r.rim.target);
    RIG.set(scene, r);
  }
  return r;
}

const _pc = new THREE.PerspectiveCamera(37, 1080 / 1920, 0.05, 800);
function subjectNdc(pl, idx) {
  const pos = idx ? pl.to : pl.from, tgt = idx ? pl.at2 : pl.at, subj = idx ? pl.subj1 : pl.subj0;
  _pc.fov = pl.fov; _pc.aspect = 1080 / 1920; _pc.position.copy(pos); _pc.lookAt(tgt); _pc.updateProjectionMatrix(); _pc.updateMatrixWorld(true);
  const v = subj.clone().project(_pc);
  return { x: v.x, y: v.y, z: v.z };
}

export function makeCameraKit(E, cam) {
  const records = new Map();
  const order = [];

  function validate(pl, dur) {
    const issues = [];
    const lo = pl.macro ? CAM.MACRO_FOV[0] : CAM.PEOPLE_FOV[0], hi = pl.macro ? CAM.MACRO_FOV[1] : (pl.wide ? CAM.WIDE_FOV[1] : CAM.PEOPLE_FOV[1]);
    if (pl.fov < lo || pl.fov > hi) issues.push(`fov ${pl.fov} outside ${lo}-${hi}${pl.macro ? ' (macro)' : pl.wide ? ' (wide)' : ''}`);
    const dist = (a, b) => a.distanceTo(b);
    const d0 = dist(pl.from, pl.at), d1 = dist(pl.to, pl.at2);
    // closest approach of the camera path to the mid target
    const ab = pl.to.clone().sub(pl.from), at = pl.at.clone().lerp(pl.at2, 0.5).sub(pl.from);
    const u = clamp(at.dot(ab) / Math.max(1e-6, ab.lengthSq()), 0, 1);
    const dmin = dist(pl.from.clone().addScaledVector(ab, u), pl.from.clone().add(at));
    if (Math.min(d0, d1, dmin) < pl.minD - 1e-6) issues.push(`camera too close: start ${d0.toFixed(2)} / end ${d1.toFixed(2)} / mid ${dmin.toFixed(2)} < ${pl.minD}`);
    const travel = dist(pl.from, pl.to);
    const dir0 = pl.at.clone().sub(pl.from).normalize(), dir1 = pl.at2.clone().sub(pl.to).normalize();
    const arc = Math.acos(clamp(dir0.dot(dir1), -1, 1)) / D2R;
    const d = dur || pl.dur || 0;
    const speed = d ? travel / d : 0, arcRate = d ? arc / d : 0;
    if (!d) issues.push('no duration on plan (cannot check speed)');
    if (pl.kind !== 'pullback') {
      if (travel < CAM.MIN_TRAVEL && arc < CAM.MIN_ARC) issues.push(`barely moves: ${travel.toFixed(2)} m / ${arc.toFixed(1)} deg`);
      if (speed > CAM.MAX_SPEED) issues.push(`too fast: ${speed.toFixed(2)} m/s`);
      if (arc > CAM.MAX_ARC) issues.push(`arc ${arc.toFixed(1)} deg > ${CAM.MAX_ARC}`);
      if (arcRate > CAM.MAX_ARC_RATE) issues.push(`arc rate ${arcRate.toFixed(1)} deg/s > ${CAM.MAX_ARC_RATE}`);
    } else {
      if (travel < 0.6) issues.push(`pullback travel only ${travel.toFixed(2)} m`);
      if (speed > 4.5) issues.push(`pullback too fast: ${speed.toFixed(2)} m/s`);
    }
    if (pl.from.y < 0.3 && !pl.macro) issues.push(`camera start below 0.30 m (${pl.from.y.toFixed(2)})`);
    if (pl.to.y < 0.3 && !pl.macro) issues.push(`camera end below 0.30 m (${pl.to.y.toFixed(2)})`);
    const s0 = subjectNdc(pl, 0), s1 = subjectNdc(pl, 1);
    for (const [when, s] of [['start', s0], ['end', s1]]) {
      if (s.z < -1 || s.z > 1) { issues.push(`subject behind camera at ${when}`); continue; }
      if (s.x < CAM.SUBJECT_X[0] || s.x > CAM.SUBJECT_X[1]) issues.push(`subject off-frame x at ${when}: ${s.x.toFixed(2)}`);
      if (s.y < CAM.SUBJECT_Y[0] || s.y > CAM.SUBJECT_Y[1]) issues.push(`subject off-frame y at ${when}: ${s.y.toFixed(2)}`);
    }
    return { issues, d0, d1, dmin, travel, arc, speed, arcRate, dur: d, s0, s1 };
  }

  function shoot(scene, pl, p, look = {}, t = 0, dur = null) {
    p = clamp(p, 0, 1);
    const k = EASE[pl.ease || 'io'](p);
    const kt = pl.kt ? pl.kt(p) : k;
    const pos = _t.copy(pl.from).lerp(pl.to, k).clone();
    const tgt = pl.at.clone().lerp(pl.at2, kt);
    cam.position.copy(pos);
    if (cam.fov !== pl.fov) { cam.fov = pl.fov; cam.updateProjectionMatrix(); }
    cam.lookAt(tgt);
    // warm key / cool rim rig: follows the camera so the key comes from camera-left high and the rim from behind
    // the subject on the right. Off (0) unless the shot asks for it.
    const kw = look.keyWarm ?? 0, rc = look.rimCool ?? 0;
    const r = rig(scene);
    if (kw > 0 || rc > 0) {
      const f = tgt.clone().sub(pos); f.y = 0; if (f.lengthSq() < 1e-6) f.set(0, 0, -1); f.normalize();
      const right = V(-f.z, 0, f.x);
      r.key.position.copy(tgt).addScaledVector(right, -2.6).addScaledVector(f, 1.8); r.key.position.y = tgt.y + 2.6;
      r.key.target.position.copy(tgt);
      r.rim.position.copy(tgt).addScaledVector(f, -3.2).addScaledVector(right, 1.6); r.rim.position.y = tgt.y + 2.4;
      r.rim.target.position.copy(tgt);
    }
    r.key.intensity = kw; r.rim.intensity = rc;
    const { keyWarm: _k, rimCool: _r, ...rest } = look;
    E.render(scene, cam, { ...rest, fov: pl.fov, t, focus: rest.focus ?? pos.distanceTo(tgt) });

    // record once per shot: plans are often rebuilt inside draw(), so the id (or the plan object) is the key
    const key = pl.id || pl;
    if (!records.has(key)) {
      const v = validate(pl, dur ?? pl.dur ?? 0);
      const rec = { id: pl.id || '', kind: pl.kind, fov: pl.fov, macro: pl.macro, wide: !!pl.wide, ...v };
      records.set(key, rec); order.push(rec);
    }
    return { pos, tgt };
  }

  function report() {
    const rows = order.map((r, i) => ({
      i: i + 1, id: r.id, kind: r.kind, fov: r.fov, macro: r.macro, wide: r.wide, dur: +r.dur.toFixed(2),
      d0: +r.d0.toFixed(2), d1: +r.d1.toFixed(2), travel: +r.travel.toFixed(2), arc: +r.arc.toFixed(1),
      speed: +r.speed.toFixed(2), arcRate: +r.arcRate.toFixed(1),
      subj: [r.s0, r.s1].map((s) => `${s.x.toFixed(2)},${s.y.toFixed(2)}`).join(' > '),
      issues: r.issues,
    }));
    return { count: rows.length, issues: rows.reduce((n, r) => n + r.issues.length, 0), shots: rows };
  }

  return { shoot, report, records, order };
}

/** Eye-lead before a head turn. Spread into Blocky.set(): p.set({ ...base, ...eyeLead(t, tTurn, 26) }).
 *  Eyes move first toward the turn direction, the head follows over ~1.2 * lead seconds. */
export function eyeLead(t, tTurn, yawDeg = 24, { lead = 0.28, pitch = 0 } = {}) {
  const s = Math.sign(yawDeg) || 1;
  const e = eio(clamp((t - (tTurn - lead)) / Math.max(0.05, lead * 0.6)));
  const h = eio(clamp((t - (tTurn - lead * 0.2)) / Math.max(0.08, lead * 1.3)));
  return { look: [s * e, 0], head: [yawDeg * h, pitch, 0] };
}
