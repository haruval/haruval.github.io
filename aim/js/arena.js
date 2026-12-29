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

function beastSkull(b, T) {
  // big wolf skull, faces +z
  const bone = '#8d7f78', dark = '#0a0306', o = { jitter: 0.12, warp: 0.12 };
  b.add(geo.ico1, xf({ p: [0, 0.35, -0.3], s: [1.15, 0.95, 1.2] }), bone, o);
  b.add(geo.box, xf({ p: [0, -0.05, 1.1], r: [0.16, 0, 0], s: [0.8, 0.55, 1.7] }), bone, o);
  for (const s of [-1, 1]) b.add(geo.cone3, xf({ p: [s * 0.13, -0.08, 1.96], r: [0.2, 0, s * 0.35], s: [0.13, 0.34, 0.1] }), dark);
  for (const s of [-1, 1]) {
    b.add(geo.octa, xf({ p: [s * 0.56, 0.36, 0.62], r: [0, s * 0.5, s * 0.5], s: [0.34, 0.24, 0.24] }), dark);
    b.add(geo.octa, xf({ p: [s * 0.56, 0.36, 0.78], r: [0, 0, s * 0.4], s: [0.13, 0.1, 0.1] }), T.lava, { glow: 1 });
    b.add(geo.box, xf({ p: [s * 0.95, 0.0, 0.2], r: [0, s * 0.35, 0], s: [0.2, 0.25, 1.1] }), bone, o);      // cheekbones
    b.add(geo.cone4, xf({ p: [s * 0.8, 1.5, -0.55], r: [-0.25, 0.4, -s * 0.35], s: [0.36, 1.5, 0.26] }), T.stone, o);     // stone ears
    b.add(geo.box, xf({ p: [s * 0.36, -0.82, 0.95], r: [0.38, -s * 0.08, 0], s: [0.18, 0.24, 1.9] }), bone, o); // jaw
    for (let i = 0; i < 5; i++) {
      const big = i === 0 ? 2 : 1;
      b.add(geo.cone4, xf({ p: [s * (0.3 + i * 0.03), -0.42 - 0.05 * big, 1.82 - i * 0.3], r: [Math.PI, 0, 0], s: [0.08 * big ** 0.5, 0.3 * big, 0.08 * big ** 0.5] }), '#d8cdbd', { jitter: 0.06 });
      b.add(geo.cone4, xf({ p: [s * 0.36, -0.78 + i * 0.09, 1.72 - i * 0.28], s: [0.07, 0.26 * big ** 0.5, 0.07] }), '#cbbfae', { jitter: 0.06 });
    }
  }
}

const quad = (b, p, q, r, s, c) => { b.tri(p, q, r, c); b.tri(p, r, s, c); b.tri(p, r, q, c); b.tri(p, s, r, c); }; // seen from both sides

export function buildArena(themeKey, spec) {
  const T = THEMES[themeKey], rng = mulberry32(themeKey.length * 97 + 13), b = new Builder(rng);
  const R = (a, c) => a + (c - a) * rng();
  const box = spec?.room?.x ? spec.room : null, z0 = box && (spec.bands ? Math.min(...spec.bands.flat()) : box.z[0]);
  const hall = box && z0 < 0 && (spec.bands || box.z[1] < 2.5); // the player looks into it from its open end
  const wedge = spec?.move === 'bounce' ? spec.wall : 0; // the player stands in its point
  const floorY = (spec?.floor ?? spec?.room?.y[0] ?? -16) - (spec?.room || wedge ? 0.12 : 0); // cracks stay below what stands on it
  const planar = !!spec?.w;

  // cracked floor
  for (let ring = 0; ring < 9; ring++) {
    const r0 = ring * 9, r1 = r0 + 9, n = 10 + ring * 4;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 6.2832, a1 = ((i + 1) / n) * 6.2832, y = floorY + (ring > 4 ? R(-2, 1.2) : R(-0.12, 0.12));
      const P = (r, a) => [Math.cos(a) * r, y, Math.sin(a) * r];
      const c = rng() < 0.5 ? T.stone2 : T.wall;
      if (ring > 5 && rng() < 0.2) { b.tri(P(r0, a0), P(r1, a1), P(r1, a0), T.lava, 1); b.tri(P(r0, a0), P(r0, a1), P(r1, a1), T.lava, 1); continue; }
      b.tri(P(r0, a0), P(r1, a1), P(r1, a0), c); b.tri(P(r0, a0), P(r0, a1), P(r1, a1), c);
    }
  }

  // broken pillars, kept out of the lane where targets live
  const clear = wedge ? (wedge + 14) * Math.PI / 180 : hall ? Math.atan2(Math.max(-box.x[0], box.x[1]) + 3, -z0) : planar ? Math.atan2(spec.w / 2 + 3, spec.dist) : ((spec?.az ?? 60) + 6) * Math.PI / 180;
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, front = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (front < (spec?.menu ? 0.42 : 0.2)) continue; // keep the idol in view
    const r = front < clear ? R(74, 92) : R(38, 60), h = R(16, 44), w = R(2, 3.6);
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

  // the big fella, watching from behind the lane, with a machine halo
  const by = wedge ? 46 : hall ? Math.min(60, box.y[1] * -112 / z0 + 14) : planar ? (spec.cy || 0) + spec.h / 2 + 24 : 27;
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

  if (planar && !spec.range) { // the wall behind a clicking lane: dark, quiet, faintly tiled for depth
    const w = spec.w + 7, h = spec.h + 7, z = -(Array.isArray(spec.dist) ? spec.dist[1] : spec.dist) - 2.2, cy = spec.cy || 0;
    const nx = Math.max(6, Math.round(w / 4)), ny = Math.max(4, Math.round(h / 4)), tw = w / nx, th = h / ny;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const c = (i + j) % 2 ? T.wall : T.stone2;
      b.add(geo.box, xf({ p: [-w / 2 + (i + 0.5) * tw, cy - h / 2 + (j + 0.5) * th, z - R(0, 0.22)], s: [tw * 0.985, th * 0.985, 0.5] }), c, { jitter: 0.05 });
    }
    b.add(geo.box, xf({ p: [0, cy, z - 0.8], s: [w + 1, h + 1, 0.4] }), '#050103');
    for (const s of [-1, 1]) b.add(geo.taper6, xf({ p: [s * (w / 2 + 1.6), cy - 2, z], s: [1.7, h + 14, 1.7] }), T.stone, { jitter: 0.1, warp: 0.15 });
  }

  if (wedge) { // side walls run out from the player, the back wall curves round them; targets bounce off these
    const D = spec.far + 1.5, W = wedge * Math.PI / 180 + 0.02, th = 4, rows = 6, n = Math.round(2 * W * D / 4.5);
    const P = (a, r, y) => [Math.sin(a) * r, floorY + y, -Math.cos(a) * r];
    for (let j = 0; j < rows; j++) {
      const y0 = j * th, y1 = y0 + th * 0.985;
      for (let i = 0; i < n; i++) { const a0 = -W + 2 * W * i / n, a1 = -W + 2 * W * (i + 0.985) / n; quad(b, P(a0, D, y0), P(a1, D, y0), P(a1, D, y1), P(a0, D, y1), (i + j) % 2 ? T.wall : T.stone2); }
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const r0 = 4 + (D - 4) * i / 9, r1 = 4 + (D - 4) * (i + 0.985) / 9; quad(b, P(s * W, r0, y0), P(s * W, r1, y0), P(s * W, r1, y1), P(s * W, r0, y1), (i + j) % 2 ? T.stone2 : T.wall); }
    }
  }

  if (hall) { // a back wall and two sides, exactly where targets stop
    const [x0, x1] = box.x, y0 = Math.min(floorY, box.y[0]), H = box.y[1] - y0, z1 = -2.5, ny = Math.max(3, Math.round(H / 4)), th = H / ny;
    const nx = Math.max(4, Math.round((x1 - x0) / 4)), nz = Math.max(3, Math.round((z1 - z0) / 4)), tx = (x1 - x0) / nx, tz = (z1 - z0) / nz;
    for (let j = 0; j < ny; j++) {
      const a = y0 + j * th, c = a + th * 0.985;
      for (let i = 0; i < nx; i++) { const p = x0 + i * tx, q = p + tx * 0.985; quad(b, [p, a, z0], [q, a, z0], [q, c, z0], [p, c, z0], (i + j) % 2 ? T.wall : T.stone2); }
      for (const x of [x0, x1]) for (let i = 0; i < nz; i++) { const p = z0 + i * tz, q = p + tz * 0.985; quad(b, [x, a, p], [x, a, q], [x, c, q], [x, c, p], (i + j) % 2 ? T.stone2 : T.wall); }
    }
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
