// Arenas: a low-poly shrine to a very large, very dead wolf.
import * as THREE from '../vendor/three.min.js';
import { Builder, geo, xf, retroMaterial } from './mesh.js';
import { mulberry32 } from './sim.js';

export const THEMES = {
  Clicking:  { name: 'THE ABATTOIR', skyTop: '#0a0105', skyLow: '#5a0a12', fog: '#2a060b', stone: '#3a1a20', stone2: '#24101a', wall: '#1d0d14', lava: '#ff3b14', key: [1.1, 0.86, 0.84], sun: '#ff5a2a', accent: '#ff2a2a' },
  Tracking:  { name: 'THE DROWNED DEN', skyTop: '#02040d', skyLow: '#0b3350', fog: '#07182a', stone: '#1c2c3f', stone2: '#111c2c', wall: '#0d1723', lava: '#19c6ff', key: [0.84, 0.96, 1.12], sun: '#8fe8ff', accent: '#2a9dff' },
  Reactive:  { name: 'THE THICKET', skyTop: '#020a07', skyLow: '#0f4a30', fog: '#06200f', stone: '#22382a', stone2: '#14241b', wall: '#0f1b14', lava: '#6dff3b', key: [0.92, 1.1, 0.9], sun: '#d6ff7a', accent: '#4dff88' },
  Switching: { name: 'THE MOULT', skyTop: '#07020f', skyLow: '#3c1160', fog: '#1a0730', stone: '#30204a', stone2: '#1d1230', wall: '#160c24', lava: '#c23bff', key: [1.0, 0.88, 1.12], sun: '#ff7af0', accent: '#a64dff' },
};

/** The wolf's skull, facing +z, about 2.6 wide. Built plane by plane and mirrored: braincase, brow, sockets, cheek arches, snout, jaw. */
export function beastSkull(b, T) {
  const bone = '#94867e', pale = '#a89a8e', shade = '#6f625e', dark = '#0c0407', tooth = '#ddd2c0', core = [0, 0.2, 0.2], C = (y, z) => [0, y, z];
  for (const s of [-1, 1]) {
    const v = (x, y, z) => [s * x, y, z], F = (pts, c = bone, k = core) => b.face(pts, c, k, 0.09), T3 = (p, a, c = tooth) => b.add(geo.cone4, xf(p), c, { jitter: 0.06, ...a });
    // braincase, with a crest along the top
    const nape = C(0.75, -1.25), crest = C(1.24, -0.6), top = C(1.14, 0.05), fore = C(0.86, 0.6), stop = C(0.42, 1.0), nose = C(0.2, 1.7), tip = C(0.02, 2.26);
    const temB = v(0.62, 0.55, -1.0), temT = v(0.56, 0.98, -0.35), brow = v(0.7, 0.74, 0.46), browI = v(0.2, 0.5, 0.92), side = v(0.76, 0.35, -0.35), ear = v(0.66, -0.1, -0.7);
    F([nape, crest, temT, temB]); F([crest, top, temT], pale); F([top, fore, brow, temT], pale); F([fore, stop, browI], pale); F([fore, browI, brow]); F([temT, brow, side]); F([temT, side, temB]); F([temB, side, ear], shade); F([nape, temB, ear, C(-0.1, -1.0)], shade);
    // eye socket: a ring of bone round a dark pit with something still burning in it
    const out = v(0.88, 0.32, 0.5), low = v(0.62, 0.0, 0.84), inn = v(0.27, 0.12, 1.06), pit = v(0.46, 0.34, 0.42), ring = [browI, brow, out, low, inn];
    ring.forEach((p, i) => { const q = ring[(i + 1) % 5]; b.tri(...(s > 0 ? [p, pit, q] : [p, q, pit]), dark); b.tri(...(s > 0 ? [p, q, pit] : [p, pit, q]), dark); });
    b.add(geo.octa, xf({ p: v(0.5, 0.33, 0.66), r: [0, 0, s * 0.45], s: [0.15, 0.1, 0.1] }), T.lava, { glow: 1 });
    // cheekbone: one arch from under the eye to the back of the skull, close to the head
    const arch = v(1.04, 0.16, 0.1), archB = v(0.9, 0.18, -0.5), archL = v(0.98, -0.1, 0.12), molar = v(0.56, -0.3, 0.86);
    F([brow, out, arch, side]); F([out, low, archL, arch], pale); F([arch, archL, archB], shade); F([arch, archB, side]); F([archB, archL, ear], shade); F([low, molar, archL], shade);
    // snout
    const n1 = v(0.17, 0.24, 1.7), n2 = v(0.17, 0.0, 2.2), m1 = v(0.4, -0.32, 1.45), m2 = v(0.31, -0.32, 1.98), m3 = v(0.14, -0.34, 2.32), mid = C(-0.33, 2.38), cx = [0, -0.1, 1.2];
    F([stop, nose, n1, browI], pale, cx); F([browI, n1, inn], bone, cx); F([nose, tip, n2, n1], pale, cx); F([inn, n1, m1, molar, low], bone, cx); F([n1, n2, m2, m1], bone, cx); F([n2, m3, m2], bone, cx);
    // nose hole, split by a sliver of bone
    const hole = v(0.04, -0.03, 2.27), holeO = v(0.15, -0.1, 2.25), holeL = v(0.07, -0.22, 2.35); F([n2, tip, hole, holeO], bone, cx); F([tip, C(-0.24, 2.38), holeL, hole], pale, cx); F([hole, holeO, holeL], dark, cx); F([holeO, n2, m3, holeL], bone, cx); F([C(-0.24, 2.38), mid, m3, holeL], bone, cx);
    // mouth, dark all the way back, so nothing shows between the jaws
    b.face([molar, m1, m2, m3, mid, C(-0.3, 0.8)], dark, [0, 0.5, 1.5], 0);
    const hinge = v(0.7, -0.2, -0.2), j0 = v(0.52, -0.52, 0.72), j1 = v(0.36, -0.66, 1.4), j2 = v(0.2, -0.72, 1.92), chin = C(-0.74, 2.1), jx = [0, -0.8, 0.9];
    b.face([molar, j0, j1, j2, chin, mid, m3, m2, m1], dark, [0, -0.45, 1.0], 0); b.face([molar, hinge, j0], dark, [0, -0.4, 0.4], 0);
    // lower jaw: a single wedge that starts behind the cheek and runs to the chin
    const k0 = v(0.6, -0.72, 0.1), k1 = v(0.46, -0.94, 0.8), k2 = v(0.28, -0.98, 1.5), kc = C(-1.0, 1.86), kb = C(-0.86, 0.3);
    F([hinge, j0, k1, k0], shade, jx); F([j0, j1, k2, k1], bone, jx); F([j1, j2, k2], bone, jx); F([j2, chin, kc, k2], pale, jx); F([k0, k1, kb], shade, jx); F([k1, k2, kc, kb], shade, jx); F([ear, archB, hinge], shade); F([archL, molar, hinge], shade); F([hinge, archB, archL], shade); F([ear, hinge, k0], shade, jx);
    // teeth: a long fang each side, small ones in front, a saw edge behind
    T3({ p: v(0.24, -0.58, 2.1), r: [Math.PI, 0, s * 0.05], s: [0.1, 0.56, 0.1] }); T3({ p: v(0.25, -0.52, 1.8), r: [-0.1, 0, 0], s: [0.085, 0.42, 0.085] });
    for (const [x, z, h] of [[0.05, 2.33, 0.15], [0.125, 2.29, 0.18]]) T3({ p: v(x, -0.33 - h / 2, z), r: [Math.PI, 0, 0], s: [0.045, h, 0.045] });
    for (const [x, z] of [[0.05, 2.04], [0.12, 2.0]]) T3({ p: v(x, -0.66, z), s: [0.04, 0.14, 0.04] });
    for (let i = 0; i < 5; i++) { const t = i / 4, h = 0.17 + 0.1 * Math.sin(t * 3); T3({ p: v(0.3 + t * 0.19, -0.27 - h / 2, 1.72 - t * 0.78), r: [Math.PI, 0, 0], s: [0.055, h, 0.1] }); if (i < 4) T3({ p: v(0.3 + t * 0.14, -0.62 + t * 0.1, 1.5 - t * 0.62), s: [0.05, 0.16, 0.085] }); }
    // stone ears: a leaf of three planes with a hollow front
    const e0 = v(0.3, 0.98, -0.2), e1 = v(0.8, 0.5, -0.3), eb = v(0.55, 0.62, -0.8), eh = v(0.58, 0.95, -0.4), et = v(0.98, 2.3, -0.7), ex = [s * 0.68, 1.3, -0.52];
    F([e0, et, eb], T.stone, ex); F([e1, et, eb], T.stone, ex); b.face([e0, eh, et], T.stone, [s * 0.68, 1.3, -1.5], 0.05); b.face([e1, eh, et], T.stone2, [s * 0.68, 1.3, -1.5], 0.05);
  }
  // a crack down the brow, still hot
  const crack = [[0.02, 1.08, 0.3], [-0.09, 0.93, 0.56], [0.03, 0.78, 0.74], [-0.05, 0.62, 0.88]];
  for (let i = 1; i < 4; i++) { const [p, q] = [crack[i - 1], crack[i]], w = 0.035 * (1 - i * 0.2), up = 0.035; b.tri([p[0] - w, p[1] + up, p[2] + up], [q[0], q[1] + up, q[2] + up], [p[0] + w, p[1] + up, p[2] + up], T.lava, 0.9); }
}

const quad = (b, p, q, r, s, c) => { b.tri(p, q, r, c); b.tri(p, r, s, c); b.tri(p, r, q, c); b.tri(p, s, r, c); }; // seen from both sides

/**
 * The map round the targets. A spec's `arena` says what the real scenario is played in; whatever it leaves out follows
 * from where its targets can go. Metres, the player's eye at 0, and all but `wedge` and `open` stand exactly where targets stop.
 *
 *   box     x, y, z: [from, to] each. Open toward the player unless z reaches behind them
 *   round   r, y: a room round the player
 *   tube    n, w, h, cy, z, twist: a tunnel with n flat sides, running up to an end wall at z
 *   wall    x, y, z: a flat wall. `side` metres of wall come forward at its ends, `lanes` cuts it into rows, `free` hangs it in the air
 *   disc    r, cy, z: a round target board
 *   roof    beams overhead where the real one has a ceiling (never solid: something up there likes to watch)
 *   dish    [height in the middle, height at the rim] of a floor that is not flat
 *   frame   [half width, half height] of an outline on the wall, or of a ring on the disc
 */
export function plan(spec) {
  const R = spec?.room, far = Array.isArray(spec?.dist) ? spec.dist[1] : spec?.dist, floor = spec?.floor ?? R?.y[0] ?? -16;
  let p = { shape: 'open', floor };
  if (spec?.menu || spec?.range) return p;
  if (spec?.move === 'bounce') p = { shape: 'wedge', angle: spec.wall, r: spec.far + 1.5, floor };
  else if (spec?.w) { const cy = spec.cy || 0; p = { shape: 'wall', x: [-spec.w / 2 - 3.5, spec.w / 2 + 3.5], y: [cy - spec.h / 2 - 3.5, cy + spec.h / 2 + 3.5], z: -far - 2.2, floor }; if (spec.sides) p = { shape: 'tube', n: spec.sides, w: spec.w, h: spec.h, cy, z: -far - 1.5, twist: spec.twist ?? 0.5, floor: cy - spec.h / 2 - 2 }; }
  else if (R?.x) p = { shape: 'box', x: R.x, y: R.y, z: spec.bands ? [Math.min(...spec.bands.flat()), -2.5] : R.z, floor };
  else if (R?.r) p = { shape: 'round', r: R.r, y: R.y, dish: R.dish, floor };
  p = { ...p, ...spec?.arena };
  if ((p.shape === 'box' || p.shape === 'round') && spec?.arena?.floor === undefined) p.floor = p.y[0];
  return p;
}

export function buildArena(themeKey, spec) {
  const T = THEMES[themeKey], rng = mulberry32(themeKey.length * 97 + 13), b = new Builder(rng), A = plan(spec);
  const R = (a, c) => a + (c - a) * rng(), is = (...k) => k.includes(A.shape);
  const floorY = A.floor - (spec?.room || is('wedge') ? 0.12 : 0); // cracks stay below what stands on it
  const flatWall = is('wall', 'disc'), back = is('box') ? -A.z[0] : is('round', 'wedge') ? A.r : -A.z || 0; // how far off the far wall is
  // Tall rooms are ruins: their walls end where they would hide what sits behind them.
  const top = is('box', 'round') ? Math.min(A.y[1], back * 0.42) : is('wedge') ? floorY + 24 : is('tube') ? A.cy + A.h / 2 : flatWall ? (A.y ? A.y[1] : (A.cy || 0) + A.r) : 0;
  /** a tiled sheet, P(u, v) with both running from 0 to 1 */
  const tiles = (P, nu, nv, c0 = T.wall, c1 = T.stone2) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = i / nu, v = j / nv, u1 = (i + 0.985) / nu, v1 = (j + 0.985) / nv; quad(b, P(u, v), P(u1, v), P(u1, v1), P(u, v1), (i + j) % 2 ? c0 : c1); } };
  const flat = (p, q, r, size = 4) => { const d = (a, c) => Math.max(1, Math.round(Math.hypot(...a.map((v, k) => v - c[k])) / size)); tiles((u, v) => p.map((x, k) => x + (q[k] - x) * u + (r[k] - x) * v), d(p, q), d(p, r)); }; // corner, and the two next to it
  const beam = (p, q, w, c = T.stone) => { const d = q.map((v, k) => v - p[k]), l = Math.hypot(...d); b.tube([[...p, w], [...q, w]], c, { sides: 4, turn: 0.785, n: Math.abs(d[1]) > l * 0.9 ? [0, 0, 1] : [0, 1, 0], jitter: 0.08 }); };

  // cracked floor
  if (!A.dish) for (let ring = 0; ring < 9; ring++) {
    const r0 = ring * 9, r1 = r0 + 9, n = 10 + ring * 4, calm = is('box', 'round', 'wedge', 'tube') && r0 < back + 4;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 6.2832, a1 = ((i + 1) / n) * 6.2832, y = floorY + (ring > 4 && !calm ? R(-2, 1.2) : R(-0.12, 0.12));
      const P = (r, a) => [Math.cos(a) * r, y, Math.sin(a) * r];
      const c = rng() < 0.5 ? T.stone2 : T.wall;
      if (ring > 5 && !calm && rng() < 0.2) { b.tri(P(r0, a0), P(r1, a1), P(r1, a0), T.lava, 1); b.tri(P(r0, a0), P(r0, a1), P(r1, a1), T.lava, 1); continue; }
      b.tri(P(r0, a0), P(r1, a1), P(r1, a0), c); b.tri(P(r0, a0), P(r0, a1), P(r1, a1), c);
    }
  }
  else { const [c, e] = A.dish, y = (r) => c + (e - c) * (r / A.r) ** 2 - 0.02; for (let k = 0; k < 9; k++) tiles((u, v) => { const r = (k + v * 1.015) * A.r / 9, a = u * 6.2832; return [Math.sin(a) * r, y(r), -Math.cos(a) * r]; }, 6 + k * 4, 1, k % 2 ? T.wall : T.stone2, k % 2 ? T.stone2 : T.wall); }

  // broken pillars, kept out of the room and out of the lane where targets live
  const reach = is('box') ? Math.hypot(Math.max(-A.x[0], A.x[1]), back) : back, clear = is('wedge') ? (A.angle + 14) * Math.PI / 180 : flatWall || is('tube') ? Math.atan2((A.x ? A.x[1] : A.r || A.w / 2) + 3, back) : is('box') ? Math.atan2(Math.max(-A.x[0], A.x[1]) + 3, back) : ((spec?.az ?? 60) + 6) * Math.PI / 180;
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, front = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (front < (spec?.menu ? 0.42 : 0.2)) continue; // keep the idol in view
    const r = Math.max(front < clear ? R(74, 92) : R(38, 60), reach + R(7, 16)), h = R(16, 44), w = R(2, 3.6);
    const x = Math.sin(a) * r, z = -Math.cos(a) * r, o = { jitter: 0.1, warp: 0.18 };
    b.add(geo.taper6, xf({ p: [x, floorY + h / 2, z], r: [R(-0.04, 0.04), R(0, 3), R(-0.05, 0.05)], s: [w, h, w] }), T.stone, o);
    b.add(geo.box, xf({ p: [x, floorY + 1.2, z], r: [0, R(0, 3), 0], s: [w * 2.8, 2.6, w * 2.8] }), T.stone2, o);
    if (rng() < 0.6) b.add(geo.box, xf({ p: [x, floorY + h + 1, z], r: [R(-0.2, 0.2), R(0, 3), R(-0.2, 0.2)], s: [w * 2.4, 2, w * 2.4] }), T.stone2, o);
    if (rng() < 0.45) b.add(geo.octa, xf({ p: [x * 0.93, floorY + h * 0.45, z * 0.93], s: [0.5, 1, 0.5] }), T.lava, { glow: 1 });
  }

  // floating rubble
  for (let i = 0; i < 34; i++) {
    const a = R(0, 6.28), r = R(70, 105), s = R(1.2, 5);
    b.add(geo.ico0, xf({ p: [Math.sin(a) * r, R(8, 52), -Math.cos(a) * r], r: [R(0, 3), R(0, 3), 0], s: [s, s * R(0.5, 1.1), s] }), T.stone2, { jitter: 0.14, warp: 0.3 });
  }

  // the big fella, watching over the far wall, with a machine halo
  const by = is('open') ? 27 : Math.max(27, Math.min(60, top / back * 112 + 16));
  b.root = xf({ p: [0, by, -112], r: [0.12, 0, 0], s: 15 });
  beastSkull(b, T);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    b.add(geo.box, xf({ p: [Math.cos(a) * 2.75, 0.55 + Math.sin(a) * 2.75, -1.6], r: [0, 0, a], s: [i % 2 ? 0.5 : 0.95, 0.1, 0.1] }), T.sun, { glow: 1 });
  }
  b.root = null;

  if (spec?.range) for (let d = 0; d < 360; d += 10) {
    const a = d * Math.PI / 180, big = d % 90 === 0, mid = d % 30 === 0, h = big ? 9 : mid ? 5 : 2;
    b.add(geo.box, xf({ p: [Math.sin(a) * 32, floorY + h / 2, -Math.cos(a) * 32], r: [0, -a, 0], s: [0.3, h, 0.3] }), big ? T.sun : T.lava, { glow: 1 });
  }

  const outline = (z, pts, w = 0.12) => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; beam([...p, z], [...q, z], w, T.sun); });
  if (is('wall')) { // a flat wall behind the lane: dark, quiet, faintly tiled for depth
    const { x: [x0, x1], y: [y0, y1], z } = A, n = A.lanes || 1, h = (y1 - y0) / n;
    for (let k = 0; k < n; k++) flat([x0, y0 + k * h, z], [x1, y0 + k * h, z], [x0, y0 + (k + 1) * h - (n > 1 ? h * 0.05 : 0), z]);
    b.add(geo.box, xf({ p: [(x0 + x1) / 2, (y0 + y1) / 2, z - 0.8], s: [x1 - x0 + 1, y1 - y0 + 1, 0.4] }), '#050103');
    if (A.side) for (const x of [x0, x1]) flat([x, y0, z], [x, y0, z + A.side], [x, y1, z]);
    else if (!A.free) for (const [x, k] of [[x0, -1], [x1, 1]]) b.add(geo.taper6, xf({ p: [x + k * 1.6, (y0 + y1) / 2 - 2, z], s: [1.7, y1 - y0 + 14, 1.7] }), T.stone, { jitter: 0.1, warp: 0.15 });
    if (A.frame) { const [fw, fh] = A.frame, cy = spec.cy || A.cy || 0; outline(z + 0.1, [[-fw, cy - fh], [fw, cy - fh], [fw, cy + fh], [-fw, cy + fh]]); }
  }
  if (is('disc')) {
    const cy = A.cy || 0, at = (r, a) => [Math.sin(a) * r, cy + Math.cos(a) * r, A.z];
    for (let k = 0; k < 5; k++) tiles((u, v) => at((k + v) * A.r / 5, u * 6.2832), 8 + k * 6, 1, k % 2 ? T.wall : T.stone2, k % 2 ? T.stone2 : T.wall);
    if (A.frame) outline(A.z + 0.1, Array.from({ length: 32 }, (_, i) => at(A.frame[0], i / 32 * 6.2832).slice(0, 2)));
  }
  if (is('box')) { // four walls, or three with the player at the open end
    const { x: [x0, x1], z: [z0, z1], y: [y0] } = A, shut = z1 > 2.5, zf = shut ? z1 : -2.5;
    flat([x0, y0, z0], [x1, y0, z0], [x0, top, z0]); if (shut) flat([x0, y0, z1], [x1, y0, z1], [x0, top, z1]);
    for (const x of [x0, x1]) flat([x, y0, z0], [x, y0, zf], [x, top, z0]);
    if (A.roof) { for (let z = z0; z < zf - 1; z += 5) beam([x0, top, z], [x1, top, z], 0.45); for (const x of [x0, x1]) beam([x, top, z0], [x, top, zf], 0.6); }
  }
  if (is('round')) { // one wall all the way round
    const n = Math.max(20, Math.round(A.r * 1.5)), P = (a, r, y) => [Math.sin(a) * r, y, -Math.cos(a) * r], y0 = A.dish ? Math.min(A.y[0], A.dish[1]) : A.y[0];
    tiles((u, v) => P(u * 6.2832, A.r, y0 + (top - y0) * v), n, Math.max(2, Math.round((top - y0) / 4)));
    if (A.roof) for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * 6.2832; beam(P(a, A.r, top), P(a, A.r * 0.35, top + A.r * 0.06), 0.4); }
    for (let i = 0; i < n; i++) beam(P(i / n * 6.2832, A.r, top), P((i + 1) / n * 6.2832, A.r, top), 0.45);
  }
  if (is('tube')) { // corners sit where the targets' polygon has them; the panels overhead are missing
    const c = Math.cos(Math.PI / A.n), corner = (i) => { const a = (i + A.twist - 0.5) / A.n * 6.2832; return [Math.cos(a) * A.w / 2 / c, (A.cy || 0) + Math.sin(a) * A.h / 2 / c]; };
    const V = Array.from({ length: A.n }, (_, i) => corner(i)), mid = [0, A.cy || 0], zf = 3;
    V.forEach((p, i) => {
      const q = V[(i + 1) % A.n], k = 7; // end wall: rings of tiles, so its shape reads at a glance
      for (let r = 0; r < k; r++) tiles((u, v) => { const t = (r + v) / k, e = [0, 1].map((m) => p[m] + (q[m] - p[m]) * u); return [mid[0] + (e[0] - mid[0]) * t, mid[1] + (e[1] - mid[1]) * t, A.z]; }, Math.max(1, Math.round(r * 0.75)), 1, r % 2 ? T.wall : T.stone2, r % 2 ? T.stone2 : T.wall);
      beam([...p, A.z], [...p, zf], 0.35); beam([...p, A.z + 0.05], [...q, A.z + 0.05], 0.3);
      if ((p[1] + q[1]) / 2 - mid[1] < A.h * 0.3) flat([...p, A.z], [...q, A.z], [...p, zf]);
      else for (let z = A.z + 5; z < zf - 1; z += 5) beam([...p, z], [...q, z], 0.3);
    });
  }
  if (is('wedge')) { // side walls run out from the player, the back wall curves round them; targets bounce off these
    const W = A.angle * Math.PI / 180 + 0.02, P = (a, r, v) => [Math.sin(a) * r, floorY + (top - floorY) * v, -Math.cos(a) * r];
    tiles((u, v) => P(-W + 2 * W * u, A.r, v), Math.round(2 * W * A.r / 4.5), 6); for (const s of [-1, 1]) tiles((u, v) => P(s * W, 4 + (A.r - 4) * u, v), 9, 6);
  }

  const mat = retroMaterial();
  const u = mat.uniforms;
  u.uFog.value.setRGB(...rgb(T.fog)); u.uFogDensity.value = 0.0098; u.uKey.value.setRGB(...T.key); u.uAmb.value = 0.5;
  const mesh = new THREE.Mesh(b.build(), mat);
  mesh.frustumCulled = false;

  const sky = new THREE.Mesh(new THREE.IcosahedronGeometry(400, 3), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uTop: { value: col(T.skyTop) }, uLow: { value: col(T.skyLow) }, uSun: { value: col(T.sun) }, uTime: { value: 0 }, uDim: { value: 1 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: /* glsl */`
      uniform vec3 uTop, uLow, uSun; uniform float uTime, uDim; varying vec3 vP;
      void main(){
        vec3 d = normalize(vP);
        float bands = sin(d.y * 26.0 + sin(d.x * 5.0 + uTime * 0.05) * 1.6 + sin(d.z * 7.0)) * 0.5 + 0.5;
        vec3 c = mix(uLow, uTop, smoothstep(-0.08, 0.62, d.y));
        c += uLow * bands * 0.22 * smoothstep(0.75, 0.1, abs(d.y));
        float s = dot(d, normalize(vec3(0.0, 0.27, -1.0)));
        c = mix(c, uSun, smoothstep(0.952, 0.958, s) * 0.26);
        c += uSun * 0.16 * smoothstep(0.80, 0.96, s);
        gl_FragColor = vec4(c * uDim, 1.0);
      }`,
  }));
  sky.renderOrder = -1; sky.frustumCulled = false;

  const group = new THREE.Group();
  group.add(sky, mesh);
  return {
    group, theme: T,
    update(time, dim, snap) {
      u.uTime.value = time; sky.material.uniforms.uTime.value = time;
      u.uDim.value = sky.material.uniforms.uDim.value = dim; u.uSnap.value = snap;
    },
    dispose() { mesh.geometry.dispose(); mat.dispose(); sky.geometry.dispose(); sky.material.dispose(); },
  };
}

function rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
function col(h) { return new THREE.Color().setRGB(...rgb(h)); }
