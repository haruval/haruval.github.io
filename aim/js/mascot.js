// The menu mascot: a hellhound. Charcoal coat, pale muzzle, ash-white hair with the ends still burning,
// dressed like a gunslinger who robbed a coven. Origin is her hips, facing +z; +x is her left.
import * as THREE from '../vendor/three.min.js';
import { Builder, geo, xf, mix, retroMaterial } from './mesh.js';
import { mulberry32 } from './sim.js';

export const PAL = {
  fur: '#5b4e66', soot: '#3f3543', bone: '#f3e4d2', singe: '#c8602e', ember: '#ff8a30', ink: '#0d0810', ear: '#a8524a', hair: '#ece0d6', strand: '#cdbcb9',
  cloth: '#4a5a80', cowl: '#a01c30', lining: '#6d1228', hose: '#2f2d3d', leather: '#8a5233', strap: '#5e3524', brass: '#ffc23a', steel: '#8e93a8', glow: '#4dffd8',
};
const { fur, soot, bone, singe, ember, ink, hair, strand, cloth, cowl, lining, hose, leather, strap, brass, steel, glow } = PAL;
const FUR = { jitter: 0.1, warp: 0.02 };
/** `c` catching fire: 0 is untouched, 1 is glowing */
const burning = (c, k) => (k <= 0 ? c : k < 0.5 ? mix(c, singe, k * 2) : mix(singe, ember, Math.min(1, k * 2 - 1)));
/** fur darkening to soot between a and b along a limb, breaking up face by face */
const sooty = (rng, a, b) => (t) => mix(fur, soot, Math.max(0, Math.min(1, (t - a) / (b - a) + (rng() - 0.5) * 0.45)));

/**
 * Silenced pistol, pointing down -z. Shared with the first-person view. Long boxy suppressor, stepped slide,
 * a deep angular frame ahead of the trigger and a raked grip.
 */
export function addGun(b) {
  const slide = '#6a6e80', frame = '#4d505f', dark = '#2b2c38', edge = '#9da2b6', J = { jitter: 0.07 };
  // suppressor: eight-sided box, dark sleeve at the back, bore in front
  const can = (z0, z1, w, c) => b.prism([[z0, 0.02, w * 0.62], [z0, 0.036, w], [z0, 0.072, w], [z0, 0.09, w * 0.62], [z1, 0.09, w * 0.62], [z1, 0.072, w], [z1, 0.036, w], [z1, 0.02, w * 0.62]], c, J);
  can(-0.8, -0.79, 0.022, dark); can(-0.79, -0.53, 0.032, frame); can(-0.53, -0.425, 0.034, dark);
  for (const z of [-0.505, -0.48, -0.455]) for (const s of [-1, 1]) b.add(geo.box, xf({ p: [s * 0.034, 0.055, z], r: [-0.5, 0, 0], s: [0.004, 0.04, 0.008] }), edge);
  b.add(geo.box, xf({ p: [0, 0.055, -0.415], s: [0.03, 0.03, 0.03] }), dark);
  // slide, thicker over the chamber, serrated at the back
  b.prism([[-0.405, 0.014], [-0.405, 0.062], [-0.395, 0.078, 0.02], [0.16, 0.078, 0.02], [0.17, 0.062], [0.165, 0.014]].map(([z, y, w = 0.03]) => [z, y, w]), slide, J);
  b.prism([[-0.16, 0.03, 0.035], [-0.115, 0.07, 0.035], [-0.1, 0.092, 0.022], [0.15, 0.092, 0.022], [0.172, 0.07, 0.035], [0.168, 0.03, 0.035]], slide, J);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.add(geo.box, xf({ p: [s * 0.036, 0.055, 0.075 + i * 0.023], r: [0.3, 0, 0], s: [0.004, 0.044, 0.01] }), dark);
  for (const s of [-1, 1]) b.add(geo.box, xf({ p: [s * 0.031, 0.024, -0.23], s: [0.005, 0.008, 0.33] }), edge);
  // sights
  b.add(geo.box, xf({ p: [0, 0.092, -0.375], s: [0.014, 0.028, 0.05] }), edge); b.add(geo.octa, xf({ p: [0, 0.1, -0.348], s: 0.011 }), '#ffe23a', { glow: 1 });
  for (const s of [-1, 1]) b.add(geo.box, xf({ p: [s * 0.014, 0.102, 0.14], s: [0.011, 0.024, 0.03] }), dark);
  // frame, trigger guard, trigger, grip
  b.prism([[-0.275, 0.014, 0.027], [-0.23, -0.062, 0.024], [-0.115, -0.066, 0.024], [-0.115, 0.014, 0.027]], frame, J);
  b.prism([[-0.12, 0.014, 0.026], [-0.12, -0.012, 0.026], [0.16, -0.004, 0.026], [0.165, 0.014, 0.026]], frame, J);
  b.prism([[-0.12, -0.054, 0.014], [-0.12, -0.066, 0.014], [-0.045, -0.066, 0.014], [-0.03, -0.054, 0.014]], frame, J); b.prism([[-0.045, -0.06, 0.014], [-0.03, -0.066, 0.014], [0.012, -0.01, 0.014], [-0.004, -0.01, 0.014]], frame, J);
  b.add(geo.box, xf({ p: [0, -0.03, -0.058], r: [0.35, 0, 0], s: [0.01, 0.045, 0.012] }), edge);
  for (const s of [-1, 1]) { b.add(geo.octa, xf({ p: [s * 0.027, -0.006, -0.235], s: 0.012 }), '#8fc4ff', { glow: 0.8 }); b.add(geo.box, xf({ p: [s * 0.0265, -0.032, -0.165], s: [0.004, 0.036, 0.08] }), dark); }
  b.prism([[-0.005, -0.004, 0.027], [0.088, -0.215, 0.027], [0.178, -0.2, 0.027], [0.118, -0.004, 0.027]], dark, J);
}
/** square buckle lying in the xy plane of (p, r) */
export function addBuckle(b, p, r, w, h, t = 0.018) {
  const m = xf({ p, r }), at = (x, y, sx, sy) => b.add(geo.box, m.clone().multiply(xf({ p: [x, y, 0], s: [sx, sy, t * 1.4] })), brass, { glow: 0.45 });
  at(0, h, w * 2 + t, t); at(0, -h, w * 2 + t, t); at(-w, 0, t, h * 2); at(w, 0, t, h * 2); at(w * 0.3, 0, w * 1.4, t * 0.7);
}

// ---- head. Modelled plane by plane and mirrored, so it stays readable at 60 pixels tall.
function headGeo() {
  const rng = mulberry32(31), b = new Builder(rng), core = [0, -0.05, 0.12];
  // any flat face, turned outwards by itself
  const face = (pts, c) => {
    const j = 1 + (rng() - 0.5) * 0.1, col = mix(c, c, 0).map((v) => v * j);
    for (let i = 2; i < pts.length; i++) {
      const [p, q, r] = [pts[0], pts[i - 1], pts[i]], u = q.map((v, k) => v - p[k]), w = r.map((v, k) => v - p[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const out = n.reduce((a, v, k) => a + v * ((p[k] + q[k] + r[k]) / 3 - core[k]), 0) > 0; out ? b.tri(p, q, r, col) : b.tri(p, r, q, col);
    }
  };
  for (const s of [-1, 1]) {
    const v = (x, y, z) => [s * x, y, z], C = (y, z) => [0, y, z];
    const crown = C(0.47, 0.05), fore = C(0.39, 0.33), stop = C(0.1, 0.46), tip = C(-0.135, 0.87), lip = C(-0.27, 0.82), chin = C(-0.28, 0.36);
    const top = v(0.29, 0.41, 0.05), browO = v(0.39, 0.29, 0.25), browI = v(0.09, 0.24, 0.44), eyeI = v(0.1, -0.05, 0.47), eyeO = v(0.36, -0.08, 0.3), side = v(0.45, 0.18, 0), cheek = v(0.45, -0.05, 0.05), jaw = v(0.21, -0.3, 0.12);
    const root = v(0.165, -0.24, 0.39), m1 = v(0.05, -0.135, 0.85), m2 = v(0.08, -0.195, 0.835), m3 = v(0.06, -0.27, 0.8);
    face([crown, top, browO, fore], fur); face([fore, browO, browI, stop], fur); face([top, side, browO], fur); face([browO, side, cheek, eyeO], fur);
    face([browI, browO, eyeO, eyeI], fur); face([stop, browI, eyeI], fur); face([stop, eyeI, m1, tip], fur);
    face([eyeI, eyeO, root], bone); face([eyeO, cheek, jaw, root], bone); face([eyeI, root, m3, m2], bone); face([eyeI, m2, m1], bone); face([tip, m1, m2, m3, lip], bone);
    face([root, jaw, C(-0.34, 0.1), chin], bone); face([lip, m3, root, chin], ink);
    // lip line, curling up into the cheek; one side smirks
    const up = s > 0 ? 0.08 : 0.03, strip = [v(0.015, -0.262, 0.835), v(0.07, -0.262, 0.81), v(0.175, -0.235, 0.42), v(0.28, -0.19 + up, 0.33)];
    for (let i = 1; i < 4; i++) { const [p, q] = [strip[i - 1], strip[i]], h = 0.034; face([p, q, [q[0], q[1] - h, q[2]], [p[0], p[1] - h, p[2]]], ink); }
    // cheek points: they turn the head into a diamond
    for (const [y, x2, y2, r, c] of [[0.02, 0.84, -0.1, 0.13, fur], [-0.1, 0.8, -0.36, 0.15, bone], [-0.2, 0.54, -0.5, 0.11, bone]]) b.tube([[s * 0.3, y, 0.13, r], [s * (0.3 + (x2 - 0.3) * 0.5), y + (y2 - y) * 0.4, 0.12, r * 0.72], [s * x2, y2, 0.02, 0]], c, { sides: 4, flat: 1.7, n: [s * 0.4, 0, 1], jitter: 0.08 });
  }
  // lower jaw and nose
  b.tube([[0, -0.27, 0.18, 0.14], [0, -0.3, 0.44, 0.09], [0, -0.31, 0.68, 0.045], [0, -0.305, 0.74, 0]], mix(bone, fur, 0.62), { sides: 6, flat: 2.2, n: [0, 1, 0], jitter: 0.06 });
  b.add(geo.octa, xf({ p: [0, -0.14, 0.86], s: [0.082, 0.06, 0.055] }), ink); b.add(geo.octa, xf({ p: [-0.015, -0.112, 0.884], s: [0.028, 0.012, 0.016] }), '#8b86a0');
  // ears: folded sheets. The tip of her left one has given up.
  for (const s of [-1, 1]) {
    const rim = s < 0 ? [[0.07, 0.38], [0.12, 0.86], [0.34, 1.34], [0.47, 0.86], [0.47, 0.26]] : [[0.1, 0.42], [0.17, 0.96], [0.32, 1.18], [0.62, 1.14], [0.88, 0.86], [0.6, 0.86], [0.55, 0.36]];
    const F = ([x, y], z = 0) => [s * x, y, z - (x - 0.3) * 0.3], mid = s < 0 ? [0.29, 0.6] : [0.36, 0.78], back = F(mid, -0.2), inn = rim.map(([x, y]) => [mid[0] + (x - mid[0]) * 0.62, mid[1] + (y - mid[1]) * 0.68]);
    const T = (A, B, D, c) => { const j = 1 + (rng() - 0.5) * 0.14, k = mix(c, c, 0).map((v) => v * j); s > 0 ? b.tri(A, B, D, k) : b.tri(A, D, B, k); };
    rim.forEach((p, i) => { const q = (i + 1) % rim.length; T(F(p), F(inn[i], -0.03), F(rim[q]), fur); T(F(rim[q]), F(inn[i], -0.03), F(inn[q], -0.03), fur); T(F(inn[i], -0.03), F(mid, -0.12), F(inn[q], -0.03), PAL.ear); T(F(p), F(rim[q]), back, fur); });
  }
  for (const [x, y] of [[-0.48, 0.46], [-0.48, 0.64]]) for (let q = 0; q < 6; q++) { const a = q * 1.0472; b.add(geo.box, xf({ p: [x + Math.cos(a) * 0.055, y - 0.03 + Math.sin(a) * 0.055, -0.03], r: [0, 0, a], s: [0.026, 0.06, 0.03] }), brass, { glow: 0.55 }); }

  // ---- hair: parted on her right and thrown right over, one ragged mane down to her waist, the ends still burning
  const lock = (pts, { c = hair, flat = 1.5, tip = 1 } = {}) => b.tube(pts, (t) => burning(c, (t - tip) / (1 - tip + 1e-6) * 1.3 + (t > tip ? 0.35 : 0)), { sides: 5, flat, n: [pts[1][0] * 0.9, 0.2, 1], jitter: 0.1, warp: 0.015 });
  const shade = mix(strand, soot, 0.5), p = [-0.2, 0.47, 0.12];
  b.add(geo.ico1, xf({ p: [0.03, 0.12, -0.14], s: [0.47, 0.46, 0.42] }), hair, { jitter: 0.08, warp: 0.03 });
  lock([[...p, 0.09], [0.06, 0.64, 0.08, 0.15], [0.42, 0.63, 0.03, 0.19], [0.71, 0.38, -0.04, 0.21], [0.88, -0.02, -0.06, 0.21], [0.92, -0.42, -0.04, 0.17], [1.06, -0.8, -0.02, 0.1], [1.0, -1.22, 0, 0]], { tip: 0.84 });
  lock([[...p, 0.09], [0.04, 0.58, 0.26, 0.12], [0.36, 0.54, 0.26, 0.13], [0.57, 0.32, 0.14, 0.12], [0.71, 0.0, 0.08, 0.11], [0.73, -0.36, 0.1, 0.075], [0.9, -0.66, 0.12, 0]], { c: strand, tip: 0.84 });
  lock([[...p, 0.08], [-0.05, 0.53, 0.35, 0.085], [0.1, 0.42, 0.45, 0.065], [0.26, 0.35, 0.42, 0]]); // fringe
  for (const [a, m, e] of [[[0.36, 0.6, -0.06, 0.13], [0.68, 0.72, -0.14, 0.09], [1.0, 0.68, -0.18, 0]], [[0.62, 0.42, -0.06, 0.15], [0.98, 0.32, -0.1, 0.1], [1.28, 0.08, -0.1, 0]], [[0.82, 0.0, -0.08, 0.15], [1.1, -0.24, -0.1, 0.09], [1.36, -0.58, -0.08, 0]], [[0.86, -0.42, -0.06, 0.13], [1.12, -0.74, -0.06, 0.07], [1.26, -1.08, -0.04, 0]]]) lock([a, m, e], { c: strand, tip: 0.6 });
  lock([[0.3, 0.2, -0.2, 0.3], [0.5, -0.18, -0.24, 0.34], [0.6, -0.62, -0.22, 0.24], [0.6, -1.14, -0.16, 0]], { c: shade, flat: 1.2, tip: 0.76 });
  lock([[0.06, 0.24, -0.3, 0.2], [0.16, -0.3, -0.36, 0.19], [0.26, -0.72, -0.34, 0.12], [0.14, -1.08, -0.28, 0]], { c: shade, flat: 1.2, tip: 0.76 });
  lock([[-0.32, 0.36, -0.12, 0.13], [-0.45, 0.06, -0.18, 0.12], [-0.48, -0.26, -0.16, 0.08], [-0.6, -0.56, -0.12, 0]], { c: shade, tip: 0.76 });
  return b.build();
}

// Eyes are flat shapes laid on the face: ink rim, lit eye, pupil. x points away from the nose.
const eyeAt = (s) => xf({ p: [s * 0.232, 0.088, 0.385], r: [-0.03, s * 0.5, s * 0.2], s: [s * 1.24, 1.24, 1] });
const flip = (pts, s) => (s > 0 ? pts : [...pts].reverse());
function eyeGeo(part) {
  const b = new Builder(mulberry32(33));
  for (const s of [-1, 1]) {
    const m = eyeAt(s), put = (pts, c, z, g = 0) => b.poly(flip(pts, s), m, c, { z, glow: g });
    if (part === 'shut') { put([[-0.15, -0.05], [0.02, -0.105], [0.16, -0.03], [0.02, -0.06]], ink, 0.03); put([[0.1, -0.075], [0.27, 0.03], [0.13, -0.025]], ink, 0.031); }
    if (part !== 'iris') put([[-0.15, 0.125], [0.02, 0.165], [0.2, 0.17], [0.08, 0.215], [-0.13, 0.18]], singe, 0.045); // brow
    if (part === 'rim') {
      put([[0.11, -0.01], [0.28, 0.13], [0.1, 0.11]], ink, 0.022); // lashes
      put([[-0.15, 0.0], [-0.11, -0.095], [0.02, -0.14], [0.13, -0.1], [0.165, 0.03], [0.13, 0.13], [-0.04, 0.115]], ink, 0.02);
      put([[-0.12, -0.015], [-0.085, -0.08], [0.02, -0.115], [0.105, -0.08], [0.135, 0.02], [0.115, 0.045], [-0.02, 0.03]], glow, 0.026, 1);
      put([[-0.12, -0.015], [0.137, 0.008], [0.115, 0.045], [-0.02, 0.03]], '#1f8f92', 0.03, 1); // shadow of a heavy lid
      put([[-0.135, 0.012], [-0.02, 0.055], [0.12, 0.07], [0.12, 0.115], [-0.03, 0.1]], mix(fur, ink, 0.35), 0.074); // the lid itself, over the pupil
    }
    if (part === 'iris') { put([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [Math.cos(i * 0.7854 + 0.39) * 0.05, Math.sin(i * 0.7854 + 0.39) * 0.066 - 0.028]), ink, 0.034); put([[-0.05, -0.025], [-0.012, -0.025], [-0.012, 0.012], [-0.05, 0.012]], '#ffffff', 0.042, 1); }
  }
  return b.build();
}

// Her figure as rings: y, centre x, centre z, half width, half depth. In heads: shoulders 1.2, waist 0.6, hips 1.3.
const RINGS = [[-0.12, 0.06, -0.03, 0.54, 0.31], [0.1, 0.065, -0.04, 0.595, 0.345], [0.3, 0.055, -0.035, 0.535, 0.31], [0.5, 0.04, -0.02, 0.41, 0.25], [0.68, 0.02, -0.01, 0.31, 0.2], [0.84, 0.005, 0.0, 0.27, 0.18], [1.0, -0.01, 0.0, 0.295, 0.2], [1.18, -0.02, 0.02, 0.345, 0.235], [1.34, -0.03, 0.01, 0.375, 0.22], [1.47, -0.03, -0.02, 0.345, 0.165], [1.58, -0.03, -0.03, 0.14, 0.12], [1.95, -0.01, 0.0, 0.105, 0.105]];
function figure(y) { let i = 0; while (i < RINGS.length - 2 && y > RINGS[i + 1][0]) i++; const a = RINGS[i], b = RINGS[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return a.map((v, j) => v + (b[j] - v) * t); }
const on = (a, y, grow = 0) => { const r = figure(y); return [r[1] + Math.sin(a) * (r[3] + grow), y, r[2] + Math.cos(a) * (r[4] + grow)]; };

const LEG_R = [[-0.2, 0.12, -0.02, 0.3], [-0.28, -0.18, 0.06, 0.318], [-0.37, -0.52, 0.16, 0.268], [-0.44, -0.88, 0.25, 0.186], [-0.45, -1.03, 0.2, 0.184], [-0.48, -1.29, 0.0, 0.192], [-0.52, -1.68, -0.22, 0.124], [-0.57, -2.28, 0.0, 0.142]];
const LEG_L = [[0.34, 0.12, -0.03, 0.305], [0.4, -0.18, 0.02, 0.322], [0.41, -0.54, 0.06, 0.272], [0.39, -0.92, 0.1, 0.188], [0.385, -1.07, 0.05, 0.186], [0.37, -1.33, -0.14, 0.193], [0.35, -1.72, -0.36, 0.124], [0.37, -2.3, -0.14, 0.142]];
const ARM_R = [[-0.42, 1.4, -0.03, 0.142], [-0.62, 1.17, 0.0, 0.126], [-0.86, 0.87, 0.05, 0.108], [-0.88, 1.03, 0.13, 0.124], [-0.86, 1.27, 0.23, 0.106], [-0.83, 1.5, 0.32, 0.08]];
const ARM_L = [[0.36, 1.4, -0.03, 0.142], [0.6, 1.15, -0.09, 0.126], [0.93, 0.86, -0.15, 0.108], [0.89, 0.7, -0.05, 0.122], [0.79, 0.53, 0.09, 0.104], [0.7, 0.41, 0.19, 0.08]];
/** resize something modelled around `from` and put it at `to` */
const moved = (from, to, k) => xf({ p: to, s: k }).multiply(xf({ p: from.map((v) => -v) }));
const HAND_L = moved([0.5, 0.55, 0.15], [0.695, 0.41, 0.2], 1.3);
const along = (pts, t, grow = 0) => { const f = Math.min(pts.length - 1.001, t * (pts.length - 1)), i = Math.floor(f), k = f - i; return pts[i].map((v, j) => v + (pts[i + 1][j] - v) * k + (j === 3 ? grow : 0)); };
const cuff = (b, limb, t, w, grow, c) => { const m = along(limb, t, grow); b.tube([[...along(limb, t - w).slice(0, 3), m[3] * 0.6], [...along(limb, t - w).slice(0, 3), m[3]], [...along(limb, t + w).slice(0, 3), m[3]], [...along(limb, t + w).slice(0, 3), m[3] * 0.6]].map((q, i) => (i === 0 || i === 3 ? along(limb, t + (i ? w * 1.02 : -w * 1.02)).slice(0, 3).concat(q[3]) : q)), c, { sides: 6, jitter: 0.08 }); return m; };

function furGeo() {
  const rng = mulberry32(34), b = new Builder(rng);
  // bare midriff, neck and shoulders
  b.cloth((a, j) => on(a, [1.95, 1.58, 1.47, 1.34][j]), { cols: 9, rows: 3, color: fur, lining: null }); b.cloth((a, j) => on(a, [1.1, 1.0, 0.84, 0.68, 0.57, 0.46][j], [-0.03, -0.005, 0, 0, -0.005, -0.03][j]), { cols: 12, rows: 5, color: bone, lining: null });
  b.tube(ARM_R, sooty(rng, 0.3, 0.6), { sides: 6, ...FUR }); b.tube(ARM_L, sooty(rng, 0.3, 0.6), { sides: 6, ...FUR });
  for (const s of [-1, 1]) b.add(geo.ico1, xf({ p: [s * 0.39 - 0.03, 1.4, -0.03], s: 0.16 }), fur, FUR);
  // shins, hocks and paws
  for (const [leg, x, z] of [[LEG_R, -0.58, 0.02], [LEG_L, 0.37, -0.12]]) {
    b.root = null; b.tube(leg.slice(3), sooty(rng, 0.0, 0.5), { sides: 7, ...FUR }); b.root = moved([x, -1.93, z], [x, -2.36, z], 1.38);
    b.add(geo.ico1, xf({ p: [x, -1.93, z + 0.08], s: [0.15, 0.1, 0.22] }), soot, FUR);
    for (const i of [-1, 0, 1]) { b.add(geo.ico0, xf({ p: [x + i * 0.09, -1.96, z + 0.27 - Math.abs(i) * 0.04], s: [0.055, 0.06, 0.09] }), soot, FUR); b.add(geo.cone4, xf({ p: [x + i * 0.1, -1.98, z + 0.39 - Math.abs(i) * 0.04], r: [1.9, 0, 0], s: [0.022, 0.12, 0.022] }), glow, { glow: 0.7 }); }
  }
  b.root = null;
  // elbow tufts
  for (const [A, s] of [[ARM_R, -1], [ARM_L, 1]]) for (const i of [0, 1, 2]) { const q = along(A, 0.36 + i * 0.04); b.tube([[q[0], q[1], q[2] - 0.02, 0.05], [q[0] + s * (0.12 - i * 0.03), q[1] - 0.13 - i * 0.02, q[2] - 0.08, 0]], i ? soot : fur, { sides: 4 }); }
  // her left hand, on her hip
  b.root = HAND_L;
  b.add(geo.ico1, xf({ p: [0.48, 0.47, 0.19], r: [-0.3, 0.6, 0], s: [0.055, 0.095, 0.085] }), soot, FUR);
  for (let i = 0; i < 4; i++) {
    const z = 0.14 + i * 0.045, x = 0.505 - i * 0.026; b.tube([[x, 0.43, z, 0.032], [x + 0.03, 0.31, z + 0.035, 0.03], [x + 0.01, 0.2 + Math.abs(i - 1.3) * 0.02, z + 0.05, 0.02]], soot, { sides: 5 });
    b.tube([[x + 0.01, 0.22, z + 0.05, 0.02], [x - 0.005, 0.1 + Math.abs(i - 1.3) * 0.02, z + 0.055, 0]], glow, { sides: 4, glow: 0.7, jitter: 0 });
  }
  b.tube([[0.46, 0.53, 0.2, 0.036], [0.39, 0.5, 0.25, 0.034], [0.34, 0.44, 0.265, 0.026]], soot, { sides: 5 });
  return b.build();
}

function gearGeo() {
  const rng = mulberry32(35), b = new Builder(rng), J = { jitter: 0.1 };
  // shredded hose: a face here and there is missing
  const holes = (set) => (t, s) => (set.includes(Math.floor(t * 9) * 10 + s) ? mix(fur, bone, 0.3) : hose);
  const fine = (leg) => Array.from({ length: 10 }, (_, i) => along(leg.slice(0, 5), i / 9, 0.012));
  b.tube(fine(LEG_R), holes([40, 45, 70, 76]), { sides: 7, jitter: 0.12, warp: 0.014 }); b.tube(fine(LEG_L), holes([50, 56, 71]), { sides: 7, jitter: 0.12, warp: 0.014 });
  b.cloth((a, j) => on(a, [0.5, 0.3, 0.1, -0.1, -0.24][j], j === 4 ? -0.2 : 0.012), { cols: 11, rows: 4, color: hose, lining: null });
  // bodice with a torn hem
  b.cloth((a, j, i) => on(a, [1.46 - 0.07 * Math.max(0, Math.cos(a)), 1.34, 1.2, 1.08, 0.97 - (i % 2) * 0.05][j], 0.02), { cols: 12, rows: 4, color: cloth, lining: ink, jitter: 0.1 });
  // belts
  const belt = (y, tilt, h, grow, c, at, w = h * 1.1) => {
    const Y = (a, d) => { const r = figure(y); return y + d + tilt * Math.sin(a) * r[3]; };
    b.cloth((a, j) => on(a, Y(a, [h, h, -h, -h][j]), [0, grow, grow, 0][j]), { cols: 12, rows: 3, color: c, lining: null, jitter: 0.07 });
    if (at !== null) { const p = on(at, Y(at, 0), grow + 0.012); addBuckle(b, p, [0, at * 0.8, tilt], w, h * 1.35); }
  };
  belt(0.47, -0.05, 0.046, 0.045, leather, null); belt(0.31, 0.32, 0.04, 0.06, strap, 0.75);
  // the big buckle is a gunsight
  const [cx, cy, cz] = on(-0.15, 0.47, 0.065);
  b.root = moved([cx, cy, cz], [cx, cy, cz], 1.3);
  for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.3927; b.add(geo.box, xf({ p: [cx + Math.cos(a) * 0.072, cy + Math.sin(a) * 0.072, cz], r: [0, 0, a], s: [0.026, 0.062, 0.03] }), brass, { glow: 0.6 }); }
  for (let i = 0; i < 4; i++) { const a = i * 1.5708; b.add(geo.box, xf({ p: [cx + Math.cos(a) * 0.09, cy + Math.sin(a) * 0.09, cz + 0.005], r: [0, 0, a], s: [0.075, 0.022, 0.03] }), brass, { glow: 0.6 }); }
  b.add(geo.octa, xf({ p: [cx, cy, cz + 0.01], s: 0.022 }), glow, { glow: 1 });
  b.root = null;
  // bandolier, left shoulder to right hip
  const band = (t, side, g) => { const y = 1.45 - t * 0.96 - side * 0.034, x = 0.27 - t * 0.6 + side * 0.062, r = figure(y), k = Math.max(-0.98, Math.min(0.98, (x - r[1]) / (r[3] + g))); return [x, y, r[2] + Math.sqrt(1 - k * k) * (r[4] + g)]; };
  for (let i = 0; i < 9; i++) { const p = [i / 9, (i + 1) / 9]; b.quad(band(p[0], -1, 0.045), band(p[1], -1, 0.045), band(p[1], 1, 0.045), band(p[0], 1, 0.045), leather, 0, 0.1); b.quad(band(p[0], 1, 0.045), band(p[1], 1, 0.045), band(p[1], -1, 0.045), band(p[0], -1, 0.045), leather); }
  for (let i = 0; i < 7; i++) { const t = 0.17 + i * 0.115, q = band(t, 0, 0.065); b.add(geo.box, xf({ p: q, r: [0, 0, -0.55], s: [0.115, 0.048, 0.045] }), brass, { glow: 0.35 }); b.add(geo.cone4, xf({ p: [q[0] + 0.07, q[1] - 0.043, q[2]], r: [0, 0, -0.55 - Math.PI / 2], s: [0.022, 0.05, 0.022] }), '#ff5a2a', { glow: 0.6 }); }
  // empty holster on her right thigh
  for (const t of [0.15, 0.24]) cuff(b, LEG_R, t, 0.016, 0.035, strap);
  b.add(geo.box, xf({ p: [-0.63, -0.26, 0.12], r: [-0.26, -0.35, -0.24], s: [0.13, 0.42, 0.23] }), leather, { jitter: 0.1, warp: 0.05 }); b.add(geo.box, xf({ p: [-0.585, -0.05, 0.07], r: [-0.26, -0.35, -0.24], s: [0.15, 0.06, 0.25] }), strap);
  b.tube([[...on(-1.25, 0.42, 0.04), 0.035], [...on(-1.25, 0.2, 0.05), 0.035], [-0.585, -0.06, 0.1, 0.035]], strap, { sides: 4, flat: 2, n: [-1, 0, 0.4] });
  // torn half skirt, swept back so both legs show
  const tatter = [0.36, 0.05, 0.3, 0.12, 0.44, 0.02, 0.26, 0.1, 0.4, 0.0, 0.32, 0.14];
  b.cloth((a, j, i) => { const v = j / 4, hem = -0.86 - 0.24 * Math.cos(a - 2.4) - tatter[i % 12] * (j === 4 ? 1 : 0), y = 0.45 + (hem - 0.45) * v, r = (y > 0.1 ? figure(y)[3] + 0.035 : 0.63 + (0.1 - y) * 0.16) + (i % 2 ? 0.035 : -0.02) * v * 2; return [0.065 + Math.sin(a) * r, y, -0.035 + Math.cos(a) * r * 0.62]; }, { from: 1.0, to: 4.2, cols: 16, rows: 4, color: cloth, lining, jitter: 0.12 });
  // gaiters
  for (const leg of [LEG_R, LEG_L]) {
    b.tube([0.58, 0.65, 0.72, 0.79, 0.86].map((t) => along(leg, t, 0.03)), strap, { sides: 6, jitter: 0.12, warp: 0.01 });
    { const m = cuff(b, leg, 0.63, 0.022, 0.05, leather); addBuckle(b, [m[0], m[1] + 0.012, m[2] + m[3] + 0.012], [-0.35, 0, 0], 0.066, 0.068, 0.03); }
  }
  // wrapped forearms
  for (const [arm, from] of [[ARM_R, 0.62], [ARM_L, 0.5]]) {
    b.tube([from, 0.7, 0.8, 0.9, 1].map((t) => along(arm, t, 0.016)), cloth, { sides: 6, ...J, warp: 0.008 });
    { const m = cuff(b, arm, 0.8, 0.03, 0.03, strap); addBuckle(b, [m[0], m[1], m[2] + m[3]], [arm === ARM_R ? -0.4 : 0.4, 0, 0], 0.054, 0.058, 0.028); }
  }
  b.root = HAND_L; b.add(geo.ico1, xf({ p: [0.485, 0.51, 0.18], r: [-0.3, 0.6, 0], s: [0.062, 0.07, 0.09] }), cloth, J); b.root = null;
  // cowl, pulled down round her shoulders and longer over the left one
  const rip = [0.14, 0.02, 0.1, 0.03, 0.17, 0.0, 0.08, 0.05, 0.13, 0.01, 0.16, 0.04, 0.11, 0.0, 0.15, 0.03];
  b.cloth((a, j, i) => { const v = j / 2, hem = 1.33 - 0.16 * Math.max(0, Math.sin(a + 0.15)) + 0.04 * Math.cos(a) - (j === 2 ? rip[i % 16] : 0), y = 1.58 + (hem - 1.58) * v, r = 0.18 + 0.5 * Math.sqrt((1.58 - y) / 0.5) + (i % 2 ? 0.018 : 0) * j; return [-0.03 + Math.sin(a) * r, y, -0.03 + Math.cos(a) * r * 0.7]; }, { cols: 16, rows: 2, color: cowl, lining, jitter: 0.12 });
  for (const [r, y, w] of [[0.215, 1.55, 0.075], [0.185, 1.63, 0.055]]) b.tube(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * 6.28318; return [-0.03 + Math.sin(a) * r, y - 0.05 * Math.cos(a), -0.02 + Math.cos(a) * r * 0.85, w]; }), cowl, { sides: 5, jitter: 0.12, n: [0, 1, 0] });
  // spiked collar with a spent casing on it
  b.cloth((a, j) => on(a, [1.79, 1.79, 1.72, 1.72][j] - 0.02 * Math.cos(a), [0, 0.022, 0.022, 0][j]), { cols: 8, rows: 3, color: strap, lining: null });
  for (let i = -2; i <= 2; i++) if (i) { const a = i * 0.62, q = on(a, 1.755, 0.05); b.add(geo.cone4, xf({ p: q, r: [Math.PI / 2 * Math.cos(a), 0, -Math.PI / 2 * Math.sin(a)], s: [0.02, 0.085, 0.02] }), steel); }
  b.add(geo.box, xf({ p: [on(0, 1.68, 0)[0], 1.675, 0.15], s: [0.046, 0.115, 0.046] }), brass, { glow: 0.5 });
  return b.build();
}

function pistolGeo() { // fist and gun, barrel up
  const b = new Builder(mulberry32(36));
  addGun(b);
  b.add(geo.ico1, xf({ p: [0.01, -0.09, 0.14], s: [0.085, 0.11, 0.1] }), soot, FUR);
  for (let i = 0; i < 3; i++) { b.add(geo.ico0, xf({ p: [-0.045, -0.06 - i * 0.058, 0.05 + i * 0.012], s: [0.075, 0.036, 0.06] }), soot, FUR); b.add(geo.cone4, xf({ p: [-0.085, -0.055 - i * 0.058, 0.1 + i * 0.012], r: [1.2, 0, 0.5], s: [0.017, 0.075, 0.017] }), glow, { glow: 0.7 }); }
  b.add(geo.ico0, xf({ p: [0.06, 0.0, 0.03], r: [0, 0, 0.4], s: [0.03, 0.032, 0.1] }), soot, FUR);
  b.add(geo.box, xf({ p: [0.012, -0.12, 0.2], r: [0.5, 0, 0], s: [0.15, 0.15, 0.1] }), cloth, { jitter: 0.1, warp: 0.04 });
  return b.build();
}

const TAIL = [[0.0, 0.0, 0.0, 0.1], [0.3, -0.42, -0.2, 0.2], [0.66, -0.86, -0.32, 0.33], [1.06, -1.06, -0.4, 0.43], [1.46, -0.96, -0.42, 0.45], [1.78, -0.62, -0.4, 0.38], [1.94, -0.2, -0.38, 0.26], [1.98, 0.16, -0.36, 0.14], [2.12, 0.54, -0.34, 0]];
function tailGeo() {
  const rng = mulberry32(37), b = new Builder(rng), burn = (t) => burning(fur, (t - 0.68) / 0.26 + (rng() - 0.5) * 0.5);
  b.tube(TAIL, burn, { sides: 7, flat: 1.15, n: [0, 0, 1], jitter: 0.12, warp: 0.03 });
  for (let i = 0; i < 20; i++) { // plume
    const t = 0.3 + i * 0.033, s = i % 2 ? 1 : -1, q = along(TAIL, t), w = along(TAIL, t + 0.04), T = [w[0] - q[0], w[1] - q[1]], l = Math.hypot(...T), tx = T[0] / l, ty = T[1] / l, r = q[3], L = 0.42 + (i * 7 % 5) * 0.05, z = q[2] + (i * 3 % 4 - 1.5) * 0.05;
    const at = (o, f, k) => [q[0] + ty * s * o + tx * f, q[1] - tx * s * o + ty * f, z, k];
    b.tube([at(r * 0.35, -0.05, r * 0.6), at(r * 0.95, L * 0.45, r * 0.42), at(r * 1.5, L, 0)], burn(t + 0.05), { sides: 4, flat: 1.4, n: [0, 0, 1], jitter: 0.14, glow: t > 0.8 ? 0.6 : 0 });
  }
  for (const t of [0.17, 0.225]) cuff(b, TAIL, t, 0.012, 0.024, strap);
  return b.build();
}

export function buildMascot() {
  const mk = (fur, texel) => { const m = retroMaterial(), u = m.uniforms; u.uFogDensity.value = 0; u.uAmb.value = 0.42; u.uTexel.value = texel; u.uFur.value = fur; u.uBack.value = 0.55; return m; };
  const fur = mk(0.8, 26), gear = mk(0.15, 22), mats = [fur, gear];
  const mesh = (g, m) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; return x; };
  const group = new THREE.Group(), head = new THREE.Group(), tail = mesh(tailGeo(), fur), gun = mesh(pistolGeo(), gear);
  const open = mesh(eyeGeo('rim'), gear), shut = mesh(eyeGeo('shut'), gear), iris = mesh(eyeGeo('iris'), gear);
  head.add(mesh(headGeo(), fur), iris, open, shut); head.position.set(-0.01, 2.17, 0.04); head.scale.setScalar(1.07);
  tail.position.set(0.1, 0.24, -0.3);
  gun.rotation.set(Math.PI / 2, 0, Math.PI / 2); gun.scale.setScalar(1.45); // barrel up, side on
  const fist = new THREE.Group(); fist.add(gun); fist.position.set(-1.03, 1.755, 0.29); fist.rotation.set(-0.12, 0.45, 0.2);
  group.add(mesh(furGeo(), fur), mesh(gearGeo(), gear), tail, fist, head);

  let hx = 0, hy = 0, blink = 2;
  return {
    group,
    setSnap(v) { for (const m of mats) m.uniforms.uSnap.value = v; },
    update(dt, t, mx = 0, my = 0) {
      const k = 1 - Math.exp(-dt * 7); hx += (mx - hx) * k; hy += (my - hy) * k;
      group.position.y = Math.sin(t * 1.3) * 0.012; group.rotation.y = -0.36;
      head.rotation.set(hy * 0.16 + 0.06 + Math.sin(t * 0.9) * 0.015, -0.24 + hx * 0.22, 0.05 + Math.sin(t * 0.7) * 0.02);
      iris.position.set(hx * 0.022, -hy * 0.014, 0.02); // forward, or a sideways glance sinks into the slanted eye
      if ((blink -= dt) < 0) blink = 2.4 + Math.random() * 3.6;
      shut.visible = blink < 0.12; open.visible = iris.visible = !shut.visible;
      tail.rotation.set(0, Math.sin(t * 0.8) * 0.08, Math.sin(t * 1.1) * 0.05);
      for (const m of mats) m.uniforms.uTime.value = t;
    },
  };
}
