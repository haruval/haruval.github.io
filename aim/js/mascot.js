// The menu mascot: a hellhound who runs the night shift. Ash-grey coat, charcoal limbs, long silver hair dipped in
// crimson, and a wardrobe that is all black leather, buckles and spikes. Origin is her hips, facing +z; +x is her left.
import * as THREE from '../vendor/three.min.js';
import { Builder, geo, xf, mix, retroMaterial } from './mesh.js';
import { mulberry32 } from './sim.js';

export const PAL = {
  fur: '#767184', soot: '#37323f', bone: '#f3efee', singe: '#8c1535', ember: '#ff3357', ink: '#0b090e', ear: '#7c3346', hair: '#e4e1ea', strand: '#b7b2c3',
  cloth: '#2f2a38', jacket: '#28242f', lining: '#a3173a', hose: '#37323f', leather: '#3b3542', strap: '#1d1a22', brass: '#d3d6e2', steel: '#a4a9bb', glow: '#ff4766',
};
const { fur, soot, bone, singe, ember, ink, hair, strand, cloth, jacket, lining, hose, leather, strap, brass, steel, glow } = PAL;
const FUR = { jitter: 0.1, warp: 0.02 };
/** `c` dipped in crimson: 0 is untouched, 1 is lit */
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
  const face = (pts, c) => b.face(pts, c, core), smoke = mix(soot, ink, 0.25);
  for (const s of [-1, 1]) {
    const v = (x, y, z) => [s * x, y, z], C = (y, z) => [0, y, z];
    const crown = C(0.47, 0.05), fore = C(0.39, 0.33), stop = C(0.07, 0.45), tip = C(-0.125, 0.78), lip = C(-0.235, 0.735), chin = C(-0.27, 0.36);
    const top = v(0.28, 0.41, 0.05), browO = v(0.38, 0.29, 0.24), browI = v(0.075, 0.23, 0.43), eyeI = v(0.085, -0.06, 0.455), eyeO = v(0.345, -0.09, 0.29), side = v(0.43, 0.18, 0), cheek = v(0.41, -0.07, 0.05), jaw = v(0.18, -0.29, 0.12);
    const root = v(0.14, -0.215, 0.38), m1 = v(0.042, -0.125, 0.765), m2 = v(0.064, -0.172, 0.75), m3 = v(0.046, -0.235, 0.715);
    face([crown, top, browO, fore], fur); face([fore, browO, browI, stop], fur); face([top, side, browO], fur); face([browO, side, cheek, eyeO], fur);
    face([browI, browO, eyeO, eyeI], smoke); face([stop, browI, eyeI], bone); face([stop, eyeI, m1, tip], bone); // smoky eyes, white blaze
    face([eyeI, eyeO, root], bone); face([eyeO, cheek, jaw, root], bone); face([eyeI, root, m3, m2], bone); face([eyeI, m2, m1], bone); face([tip, m1, m2, m3, lip], bone);
    face([root, jaw, C(-0.33, 0.1), chin], bone); face([lip, m3, root, chin], ink);
    // lip line, curling up into the cheek; one side smirks
    const up = s > 0 ? 0.085 : 0.03, strip = [v(0.012, -0.228, 0.75), v(0.056, -0.228, 0.728), v(0.15, -0.21, 0.405), v(0.25, -0.175 + up, 0.32)];
    for (let i = 1; i < 4; i++) { const [p, q] = [strip[i - 1], strip[i]], h = i === 3 ? 0.022 : 0.028; face([p, q, [q[0], q[1] - h, q[2]], [p[0], p[1] - h, p[2]]], ink); }
    // cheek ruff, brushed back
    for (const [y, x2, y2, r, c] of [[0.0, 0.66, -0.2, 0.12, fur], [-0.12, 0.6, -0.42, 0.13, bone], [-0.21, 0.4, -0.52, 0.1, bone]]) b.tube([[s * 0.28, y, 0.12, r], [s * (0.28 + (x2 - 0.28) * 0.55), y + (y2 - y) * 0.42, 0.1, r * 0.7], [s * x2, y2, 0, 0]], c, { sides: 4, flat: 1.8, n: [s * 0.4, 0, 1], jitter: 0.06 });
  }
  b.add(geo.cone4, xf({ p: [0.118, -0.248, 0.545], r: [Math.PI, 0.3, 0.1], s: [0.017, 0.062, 0.017] }), '#ffffff', { glow: 0.3 }); // one fang never quite stays in
  // lower jaw and nose
  b.tube([[0, -0.26, 0.18, 0.13], [0, -0.285, 0.42, 0.082], [0, -0.285, 0.61, 0.04], [0, -0.28, 0.665, 0]], mix(bone, fur, 0.5), { sides: 6, flat: 2.2, n: [0, 1, 0], jitter: 0.05 });
  b.add(geo.octa, xf({ p: [0, -0.128, 0.775], s: [0.064, 0.046, 0.045] }), ink); b.add(geo.octa, xf({ p: [-0.013, -0.106, 0.796], s: [0.022, 0.01, 0.013] }), '#8b86a0');
  // ears: folded sheets, dark at the back. The left one has lost an argument.
  for (const s of [-1, 1]) {
    const rim = s < 0 ? [[0.09, 0.38], [0.12, 0.84], [0.33, 1.36], [0.47, 0.88], [0.46, 0.26]] : [[0.12, 0.4], [0.18, 0.86], [0.46, 1.3], [0.53, 1.06], [0.43, 0.98], [0.56, 0.84], [0.5, 0.28]];
    const F = ([x, y], z = 0) => [s * x, y, z - (x - 0.3) * 0.3], mid = s < 0 ? [0.29, 0.62] : [0.34, 0.68], back = F(mid, -0.2), inn = rim.map(([x, y]) => [mid[0] + (x - mid[0]) * 0.62, mid[1] + (y - mid[1]) * 0.7]);
    const T = (A, B, D, c) => { const j = 1 + (rng() - 0.5) * 0.12, k = mix(c, c, 0).map((v) => v * j); s > 0 ? b.tri(A, B, D, k) : b.tri(A, D, B, k); };
    rim.forEach((p, i) => { const q = (i + 1) % rim.length, c = mix(fur, soot, p[1] > 0.8 ? 0.85 : 0.35); T(F(p), F(inn[i], -0.03), F(rim[q]), c); T(F(rim[q]), F(inn[i], -0.03), F(inn[q], -0.03), c); T(F(inn[i], -0.03), F(mid, -0.12), F(inn[q], -0.03), PAL.ear); T(F(p), F(rim[q]), back, soot); });
  }
  const ring = (x, y, z, r) => { for (let q = 0; q < 6; q++) { const a = q * 1.0472; b.add(geo.box, xf({ p: [x + Math.cos(a) * r, y + Math.sin(a) * r, z], r: [0, 0, a], s: [r * 0.42, r * 1.1, 0.026] }), brass, { glow: 0.4 }); } };
  ring(-0.475, 0.42, -0.03, 0.048); ring(-0.485, 0.57, -0.035, 0.048); ring(-0.48, 0.72, -0.035, 0.042); ring(0.53, 0.62, -0.05, 0.05);

  // ---- hair: parted on her right, swept over in long straight layers, every end dipped in crimson
  const lock = (pts, { c = hair, flat = 1.8, tip = 0.8 } = {}) => b.tube(pts, (t) => burning(c, (t - tip) / (1 - tip + 1e-6) * 1.1 + (t > tip ? 0.3 : 0)), { sides: 5, flat, n: [pts[1][0] * 0.9, 0.2, 1], jitter: 0.07, warp: 0.01 });
  const shade = mix(strand, soot, 0.45), p = [-0.17, 0.46, 0.13];
  b.add(geo.ico1, xf({ p: [0.0, 0.13, -0.13], s: [0.445, 0.435, 0.4] }), hair, { jitter: 0.06, warp: 0.02 });
  // the sweep, front to back
  lock([[...p, 0.08], [0.05, 0.6, 0.17, 0.12], [0.34, 0.56, 0.15, 0.14], [0.52, 0.28, 0.12, 0.13], [0.565, -0.08, 0.12, 0.115], [0.55, -0.46, 0.17, 0.095], [0.62, -0.82, 0.2, 0.06], [0.55, -1.12, 0.2, 0]]);
  lock([[...p.slice(0, 2), 0.02, 0.1], [0.12, 0.64, 0.02, 0.15], [0.46, 0.55, -0.03, 0.17], [0.67, 0.2, -0.05, 0.165], [0.73, -0.24, -0.04, 0.15], [0.7, -0.68, 0.0, 0.12], [0.8, -1.06, 0.03, 0.07], [0.72, -1.42, 0.04, 0]], { c: strand });
  // fringe: three points, the longest just missing her eye
  lock([[...p, 0.07], [0.02, 0.51, 0.35, 0.085], [0.23, 0.42, 0.41, 0.075], [0.42, 0.27, 0.32, 0.05], [0.52, 0.09, 0.24, 0]], { tip: 0.86 });
  lock([[...p, 0.06], [-0.07, 0.48, 0.36, 0.07], [0.04, 0.38, 0.46, 0.055], [0.155, 0.26, 0.475, 0]], { c: strand, tip: 1 });
  lock([[...p, 0.05], [-0.17, 0.43, 0.34, 0.055], [-0.14, 0.33, 0.43, 0.04], [-0.07, 0.24, 0.47, 0]], { tip: 1 });
  // her right side, tucked behind the ear with one strand loose
  lock([[-0.22, 0.42, 0.16, 0.07], [-0.4, 0.22, 0.16, 0.065], [-0.44, -0.08, 0.17, 0.055], [-0.4, -0.38, 0.22, 0.036], [-0.44, -0.62, 0.24, 0]], { tip: 0.78 });
  lock([[-0.28, 0.36, -0.12, 0.14], [-0.44, 0.04, -0.15, 0.14], [-0.47, -0.36, -0.12, 0.115], [-0.55, -0.76, -0.08, 0.07], [-0.5, -1.08, -0.06, 0]], { c: strand });
  // flicked-out layers
  for (const [a, m, e] of [[[0.22, 0.6, -0.08, 0.1], [0.5, 0.74, -0.14, 0.065], [0.76, 0.7, -0.16, 0]], [[0.6, 0.36, -0.08, 0.11], [0.86, 0.18, -0.1, 0.07], [1.02, -0.06, -0.1, 0]], [[0.7, -0.12, -0.06, 0.11], [0.92, -0.38, -0.06, 0.065], [1.05, -0.68, -0.04, 0]], [[-0.44, 0.02, -0.16, 0.09], [-0.62, -0.18, -0.18, 0.055], [-0.74, -0.44, -0.16, 0]]]) lock([a, m, e], { c: strand, tip: 0.62 });
  // down her back
  for (const [x, r, l, c] of [[-0.26, 0.2, 1.36, shade], [0.02, 0.23, 1.62, strand], [0.3, 0.22, 1.5, shade], [0.52, 0.2, 1.3, strand]]) lock([[x * 0.7, 0.34, -0.3, r * 0.8], [x, 0, -0.42, r], [x * 1.12, -0.45, -0.42, r * 0.95], [x * 1.05, -l * 0.62, -0.38, r * 0.66], [x * 1.3, -l * 0.95, -0.36, 0]], { c, flat: 1.7 });
  return b.build();
}

// Eyes are flat shapes laid on the face: ink rim, lit eye, pupil. x points away from the nose.
const eyeAt = (s) => xf({ p: [s * 0.218, 0.078, 0.378], r: [-0.03, s * 0.52, s * 0.2], s: [s * 1.3, 1.3, 1] });
const flip = (pts, s) => (s > 0 ? pts : [...pts].reverse());
function eyeGeo(part) {
  const b = new Builder(mulberry32(33));
  for (const s of [-1, 1]) {
    const m = eyeAt(s), put = (pts, c, z, g = 0) => b.poly(flip(pts, s), m, c, { z, glow: g });
    if (part === 'shut') { put([[-0.15, -0.05], [0.02, -0.105], [0.16, -0.03], [0.02, -0.06]], ink, 0.03); put([[0.1, -0.075], [0.29, 0.05], [0.13, -0.02]], ink, 0.031); }
    if (part !== 'iris') { // brow, one of them pierced
      put([[-0.12, 0.13], [0.03, 0.165], [0.17, 0.185], [0.07, 0.212], [-0.1, 0.172]], ink, 0.03);
      if (s < 0) for (const [x, y] of [[0.1, 0.16], [0.125, 0.232]]) b.add(geo.octa, m.clone().multiply(xf({ p: [x, y, 0.055], s: 0.019 })), brass, { glow: 0.6 });
    }
    if (part === 'rim') {
      put([[0.1, -0.02], [0.3, 0.16], [0.1, 0.125]], ink, 0.022); put([[0.1, -0.075], [0.23, -0.045], [0.14, 0.0]], ink, 0.021); // wings
      put([[-0.17, -0.01], [-0.12, -0.1], [0.02, -0.145], [0.13, -0.105], [0.17, 0.03], [0.13, 0.135], [-0.04, 0.12]], ink, 0.02);
      put([[-0.13, -0.015], [-0.09, -0.08], [0.02, -0.115], [0.108, -0.08], [0.138, 0.02], [0.115, 0.045], [-0.02, 0.03]], glow, 0.026, 1);
      put([[-0.09, -0.08], [0.02, -0.115], [0.108, -0.08], [0.02, -0.088]], '#ff9aa8', 0.028, 1); // wet lower edge
      put([[-0.13, -0.015], [0.137, 0.008], [0.115, 0.045], [-0.02, 0.03]], '#96102f', 0.03, 1); // shadow of a heavy lid
      put([[-0.145, 0.01], [-0.02, 0.052], [0.125, 0.066], [0.12, 0.118], [-0.03, 0.105]], '#4b3350', 0.074); // the lid itself, over the pupil
    }
    if (part === 'iris') { put([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [Math.cos(i * 0.7854 + 0.39) * 0.046, Math.sin(i * 0.7854 + 0.39) * 0.07 - 0.028]), ink, 0.034); put([[-0.05, -0.025], [-0.012, -0.025], [-0.012, 0.012], [-0.05, 0.012]], '#ffffff', 0.042, 1); }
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
  const rng = mulberry32(35), b = new Builder(rng), J = { jitter: 0.08 };
  const spike = (p, d, h = 0.09, w = 0.024) => { const l = Math.hypot(...d), u = d.map((v) => v / l); b.tube([[...p, w], [p[0] + u[0] * h, p[1] + u[1] * h, p[2] + u[2] * h, 0]], brass, { sides: 4, jitter: 0.05, glow: 0.2 }); };
  const chain = (A, B, sag, n) => { for (let i = 0; i <= n; i++) { const t = i / n, k = 4 * t * (1 - t); b.add(geo.box, xf({ p: [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sag * k, A[2] + (B[2] - A[2]) * t + 0.03 * k], r: [i % 2 ? 0 : 1.2, 0, Math.atan2(B[1] - A[1] - sag * 4 * (1 - 2 * t), B[0] - A[0])], s: [0.052, 0.028, 0.014] }), brass, { glow: 0.3 }); } };
  // tights: laddered on the right, fishnet on the left
  const sheer = mix(hose, fur, 0.32), ripped = (set) => (t, s) => (set.includes(Math.floor(t * 9) * 10 + s) ? mix(fur, bone, 0.25) : hose), net = (t, s) => ((Math.floor(t * 17) + s) % 2 ? strap : sheer);
  const fine = (leg, n) => Array.from({ length: n }, (_, i) => along(leg.slice(0, 5), i / (n - 1), 0.01));
  b.tube(fine(LEG_R, 10), ripped([40, 45, 51, 70, 76]), { sides: 7, jitter: 0.08, warp: 0.01 }); b.tube(fine(LEG_L, 18), net, { sides: 8, jitter: 0.05 });
  // high-waisted leather shorts, hems frayed
  b.cloth((a, j) => on(a, [0.66, 0.5, 0.3, 0.1, -0.1, -0.24][j], j === 5 ? -0.2 : 0.022), { cols: 12, rows: 5, color: jacket, lining: null, jitter: 0.07 });
  const fray = [0, 0.05, 0.015, 0.06, 0.02, 0.045, 0.005, 0.055, 0];
  for (const leg of [LEG_R, LEG_L]) b.cloth((a, j, i) => { const m = along(leg, [0, 0.13, 0.215][j], [0.02, 0.028, 0.036][j]); return [m[0] + Math.sin(a) * m[3], m[1] - (j === 2 ? fray[i % 9] : 0), m[2] + Math.cos(a) * m[3]]; }, { cols: 9, rows: 2, color: jacket, lining: ink, jitter: 0.07 });
  // laced top with a torn hem
  const hem = (i) => 0.99 - (i % 2) * 0.045;
  b.cloth((a, j, i) => on(a, [1.47 - 0.05 * Math.max(0, Math.cos(a)), 1.34, 1.2, 1.08, hem(i)][j], 0.02), { cols: 12, rows: 4, color: cloth, lining: ink, jitter: 0.08 });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = 1.35 - i * 0.085, p = on(0, y, 0.034); b.add(geo.box, xf({ p, r: [0, 0, s * 0.62], s: [0.15, 0.018, 0.016] }), ember, { glow: 0.25 }); }
  for (const s of [-1, 1]) b.tube([[...on(s * 0.62, 1.44, 0.028), 0.024], [...on(s * 0.95, 1.54, 0.05), 0.024], [s * 0.13 - 0.03, 1.62, -0.06, 0.024]], cloth, { sides: 4 });
  // cropped jacket, worn open, collar up
  const open = 0.62, wide = { from: open, to: 6.28318 - open }, zig = [0.0, 0.05, 0.02, 0.06, 0.01, 0.045];
  b.cloth((a, j, i) => { const y = [1.57, 1.45, 1.26, 1.1, 0.93][j] - (j === 4 ? zig[i % 6] : 0), p = on(a, Math.min(y, 1.45), [0, 0.05, 0.055, 0.07, 0.1][j]); return j ? [p[0], y, p[2]] : [-0.03 + Math.sin(a) * 0.25, y, -0.03 + Math.cos(a) * 0.17]; }, { ...wide, cols: 14, rows: 4, color: jacket, lining, jitter: 0.09 });
  b.cloth((a, j, i) => { const r = [0.2, 0.27, 0.34][j]; return [-0.03 + Math.sin(a) * r, [1.54, 1.67, 1.79 + (i % 2) * 0.03][j] - 0.1 * Math.max(0, Math.cos(a)), -0.04 + Math.cos(a) * r * 0.8]; }, { from: 0.8, to: 5.48, cols: 10, rows: 2, color: jacket, lining, jitter: 0.09 });
  for (const s of [-1, 1]) { // lapels
    const q = (a, y, g) => on(s * a, y, g), L = [q(0.62, 1.47, 0.055), q(0.3, 1.33, 0.085), q(0.52, 1.22, 0.08), q(0.62, 1.02, 0.075), q(0.78, 1.3, 0.07)];
    b.face(L, lining, [0, 1.2, -0.4]); b.add(geo.octa, xf({ p: q(0.44, 1.31, 0.095), s: 0.018 }), brass, { glow: 0.5 });
  }
  for (const [arm, s] of [[ARM_R, -1], [ARM_L, 1]]) {
    b.tube([0, 0.1, 0.2, 0.3].map((t, i) => along(arm, t, [0.05, 0.05, 0.045, 0.05][i])), jacket, { sides: 7, jitter: 0.09, warp: 0.012 }); cuff(b, arm, 0.3, 0.03, 0.062, lining);
    b.add(geo.ico1, xf({ p: [s * 0.39 - 0.03, 1.41, -0.03], s: 0.2 }), jacket, { jitter: 0.09, warp: 0.02 });
    for (const [x, y, z] of [[0.35, 1, 0.25], [0.8, 0.8, 0.05], [0.4, 0.9, -0.5], [1, 0.25, 0.3], [0.75, 0.35, 0.75]]) { const l = Math.hypot(x, y, z), d = [s * x / l, y / l, z / l]; spike([s * 0.39 - 0.03 + d[0] * 0.18, 1.41 + d[1] * 0.18, -0.03 + d[2] * 0.18], d, 0.1, 0.028); }
  }
  // belts: one studded, one slung
  const belt = (y, tilt, h, grow, c, at, w = h * 1.1) => {
    const Y = (a, d) => { const r = figure(y); return y + d + tilt * Math.sin(a) * r[3]; };
    b.cloth((a, j) => on(a, Y(a, [h, h, -h, -h][j]), [0, grow, grow, 0][j]), { cols: 12, rows: 3, color: c, lining: null, jitter: 0.06 });
    if (at !== null) { const p = on(at, Y(at, 0), grow + 0.012); addBuckle(b, p, [0, at * 0.8, tilt], w, h * 1.35); }
    return (a, g) => on(a, Y(a, 0), g);
  };
  const waist = belt(0.5, -0.04, 0.045, 0.045, strap, null); for (let i = 0; i < 22; i++) { const a = i * 0.2856; if (Math.cos(a + 0.15) < 0.93) b.add(geo.octa, xf({ p: waist(a, 0.05), r: [0, a, 0], s: [0.026, 0.026, 0.018] }), brass, { glow: 0.35 }); }
  belt(0.32, 0.3, 0.036, 0.06, leather, 0.75);
  // the buckle is a bat
  const bat = [[0, 0.035], [0.022, 0.07], [0.03, 0.035], [0.075, 0.05], [0.16, 0.075], [0.13, 0.0], [0.09, -0.012], [0.055, -0.04], [0.025, -0.03], [0, -0.075]], wing = [...bat.slice().reverse(), ...bat.slice(1, -1).map(([x, y]) => [-x, y])];
  const bp = on(-0.15, 0.49, 0.075), bm = xf({ p: bp, r: [0, -0.12, 0], s: 1.35 }); b.poly([[0, 0], ...wing, wing[0]], bm, brass, { glow: 0.6 }); b.poly([[0, 0], ...wing, wing[0]], xf({ p: [bp[0], bp[1] - 0.006, bp[2] - 0.012], r: [0, -0.12, 0], s: 1.5 }), ink);
  // chains on her right hip
  chain(on(-0.55, 0.45, 0.07), on(-1.75, 0.45, 0.07), 0.2, 15); chain(on(-0.55, 0.45, 0.075), on(-1.9, 0.45, 0.075), 0.34, 20);
  // empty holster on her right thigh
  for (const t of [0.27, 0.35]) cuff(b, LEG_R, t, 0.013, 0.03, strap);
  b.add(geo.box, xf({ p: [-0.66, -0.36, 0.14], r: [-0.26, -0.35, -0.2], s: [0.12, 0.4, 0.21] }), leather, { jitter: 0.08, warp: 0.04 }); b.add(geo.box, xf({ p: [-0.62, -0.15, 0.09], r: [-0.26, -0.35, -0.2], s: [0.14, 0.05, 0.23] }), strap);
  b.tube([[...on(-1.25, 0.42, 0.04), 0.03], [...on(-1.25, 0.16, 0.05), 0.03], [-0.62, -0.16, 0.11, 0.03]], strap, { sides: 4, flat: 2, n: [-1, 0, 0.4] });
  // tattered coat-tail, swept back so both legs show
  const tatter = [0.36, 0.05, 0.3, 0.12, 0.44, 0.02, 0.26, 0.1, 0.4, 0.0, 0.32, 0.14];
  b.cloth((a, j, i) => { const v = j / 4, low = -0.86 - 0.24 * Math.cos(a - 2.4) - tatter[i % 12] * (j === 4 ? 1 : 0), y = 0.45 + (low - 0.45) * v, r = (y > 0.1 ? figure(y)[3] + 0.035 : 0.63 + (0.1 - y) * 0.16) + (i % 2 ? 0.035 : -0.02) * v * 2; return [0.065 + Math.sin(a) * r, y, -0.035 + Math.cos(a) * r * 0.62]; }, { from: 1.25, to: 4.2, cols: 16, rows: 4, color: cloth, lining, jitter: 0.1 });
  // boots: three buckles each, spikes round the top
  for (const leg of [LEG_R, LEG_L]) {
    b.tube([0.55, 0.62, 0.7, 0.78, 0.86, 0.93].map((t, i) => along(leg, t, [0.05, 0.034, 0.03, 0.036, 0.04, 0.05][i])), jacket, { sides: 7, jitter: 0.08, warp: 0.008 });
    { const m = cuff(b, leg, 0.565, 0.02, 0.062, strap); for (let i = 0; i < 7; i++) { const a = i * 0.8976; spike([m[0] + Math.sin(a) * (m[3] - 0.01), m[1], m[2] + Math.cos(a) * (m[3] - 0.01)], [Math.sin(a), 0.25, Math.cos(a)], 0.075, 0.022); } }
    for (const t of [0.66, 0.76, 0.86]) { const m = cuff(b, leg, t, 0.013, 0.052, leather); addBuckle(b, [m[0], m[1] + 0.004, m[2] + m[3] + 0.006], [-0.2, 0, 0], 0.05, 0.046, 0.022); }
  }
  // striped arm warmers
  for (const [arm, from] of [[ARM_R, 0.56], [ARM_L, 0.46]]) {
    const T = [0, 0.16, 0.32, 0.48, 0.64, 0.82, 1].map((k) => along(arm, from + (1 - from) * k, 0.018)); b.tube(T, (t) => (Math.floor(t * 6) % 2 ? lining : cloth), { sides: 7, ...J, warp: 0.006 });
    const m = cuff(b, arm, 0.93, 0.03, 0.034, strap); for (let i = 0; i < 6; i++) { const a = i * 1.0472; spike([m[0] + Math.sin(a) * m[3] * 0.95, m[1], m[2] + Math.cos(a) * m[3] * 0.95], [Math.sin(a), 0, Math.cos(a)], 0.055, 0.02); }
  }
  b.root = HAND_L; b.add(geo.ico1, xf({ p: [0.485, 0.51, 0.18], r: [-0.3, 0.6, 0], s: [0.062, 0.07, 0.09] }), cloth, J); b.root = null;
  // spiked choker, a ring and a crescent moon
  b.cloth((a, j) => on(a, [1.8, 1.8, 1.7, 1.7][j] - 0.02 * Math.cos(a), [0, 0.024, 0.024, 0][j]), { cols: 10, rows: 3, color: ink, lining: null });
  for (let i = -3; i <= 3; i++) if (i) { const a = i * 0.5; spike(on(a, 1.735, 0.02), [Math.sin(a), 0, Math.cos(a)], 0.08, 0.021); }
  const [mx, my, mz] = on(0, 1.72, 0.045); for (let q = 0; q < 8; q++) { const a = q * 0.7854; b.add(geo.box, xf({ p: [mx + Math.cos(a) * 0.036, my + Math.sin(a) * 0.036, mz], r: [0, 0, a], s: [0.014, 0.032, 0.016] }), brass, { glow: 0.5 }); }
  const moon = xf({ p: [mx, my - 0.1, mz + 0.012], r: [0, 0, 0.5], s: 1.25 }), arc = [0, 1, 2, 3, 4, 5, 6].map((i) => -2.5 + i * 0.833);
  for (let i = 1; i < 7; i++) { const O = (a) => [Math.cos(a) * 0.05, Math.sin(a) * 0.05], I = (a) => [0.02 + Math.cos(a) * 0.04 * 0.94, Math.sin(a) * 0.04]; b.poly([I(arc[i - 1] + Math.PI), O(arc[i - 1] + Math.PI), O(arc[i] + Math.PI), I(arc[i] + Math.PI)], moon, brass, { glow: 0.6 }); }
  return b.build();
}

function pistolGeo() { // fist and gun, barrel up
  const b = new Builder(mulberry32(36));
  addGun(b);
  b.add(geo.ico1, xf({ p: [0.01, -0.09, 0.14], s: [0.085, 0.11, 0.1] }), soot, FUR);
  for (let i = 0; i < 3; i++) { b.add(geo.ico0, xf({ p: [-0.045, -0.06 - i * 0.058, 0.05 + i * 0.012], s: [0.075, 0.036, 0.06] }), soot, FUR); b.add(geo.cone4, xf({ p: [-0.085, -0.055 - i * 0.058, 0.1 + i * 0.012], r: [1.2, 0, 0.5], s: [0.017, 0.075, 0.017] }), glow, { glow: 0.7 }); }
  b.add(geo.ico0, xf({ p: [0.06, 0.0, 0.03], r: [0, 0, 0.4], s: [0.03, 0.032, 0.1] }), soot, FUR);
  b.add(geo.box, xf({ p: [0.012, -0.12, 0.2], r: [0.5, 0, 0], s: [0.15, 0.15, 0.1] }), strap, { jitter: 0.1, warp: 0.04 });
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
