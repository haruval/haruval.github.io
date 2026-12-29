// FANG: half wolf, half war machine. Lives on the menu.
import * as THREE from '../vendor/three.min.js';
import { Builder, geo, xf, retroMaterial } from './mesh.js';
import { mulberry32 } from './sim.js';

const FUR = '#b8483a', FUR2 = '#7a2430', CREAM = '#f0dcc2', INK = '#0b070c', STEEL = '#767c92', STEEL2 = '#3a3d4e', GOLD = '#ffce3a', EYE = '#ffe23a';

function headGeo() {
  const b = new Builder(mulberry32(21)), o = { jitter: 0.1, warp: 0.05 };
  b.add(geo.ico1, xf({ s: [0.82, 0.76, 0.84] }), FUR, o);
  // muzzle
  b.add(geo.taper6, xf({ p: [0, -0.2, 0.86], r: [Math.PI / 2 + 0.12, 0, 0], s: [0.36, 0.9, 0.25] }), CREAM, o);
  b.add(geo.taper5, xf({ p: [0, -0.02, 0.76], r: [Math.PI / 2 + 0.2, Math.PI, 0], s: [0.23, 0.84, 0.13] }), FUR, o);
  b.add(geo.octa, xf({ p: [0, -0.05, 1.3], s: [0.12, 0.09, 0.09] }), INK);
  b.add(geo.taper6, xf({ p: [0, -0.44, 0.74], r: [Math.PI / 2 + 0.24, 0, 0], s: [0.25, 0.78, 0.1] }), FUR2, o);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) b.add(geo.cone4, xf({ p: [s * 0.18, -0.42, 1.12 - i * 0.14], r: [Math.PI, 0, 0], s: [0.035, i ? 0.11 : 0.22, 0.035] }), '#fff6e4');
    // ears
    b.add(geo.cone4, xf({ p: [s * 0.46, 0.98, -0.12], r: [-0.1, 0.78, -s * 0.24], s: [0.3, 0.95, 0.2] }), FUR, o);
    b.add(geo.cone4, xf({ p: [s * 0.45, 0.92, 0.0], r: [-0.04, 0.78, -s * 0.24], s: [0.17, 0.7, 0.12] }), FUR2, o);
    // cheek fluff
    for (let i = 0; i < 6; i++) b.add(geo.cone3, xf({ p: [s * (0.72 - i * 0.05), -0.12 - i * 0.12, 0.2 - i * 0.07], r: [0.3, 0, -s * (1.75 + i * 0.14)], s: [0.13, 0.52, 0.1] }), i % 2 ? CREAM : FUR, o);
  }
  // machine half: visor slab over one eye, and a single burning eye on the other side
  b.add(geo.box, xf({ p: [0.4, 0.2, 0.58], r: [0, 0.5, 0.06], s: [0.6, 0.44, 0.34] }), STEEL2, { jitter: 0.08 });
  b.add(geo.box, xf({ p: [0.45, 0.2, 0.75], r: [0, 0.5, 0.06], s: [0.42, 0.13, 0.08] }), EYE, { glow: 1 });
  b.add(geo.cyl6, xf({ p: [0.82, 0.1, 0.1], r: [0, 0, Math.PI / 2], s: [0.24, 0.14, 0.24] }), STEEL, { jitter: 0.08 });
  b.add(geo.octa, xf({ p: [-0.36, 0.2, 0.72], r: [0, -0.4, 0.42], s: [0.24, 0.15, 0.08] }), INK);
  b.add(geo.octa, xf({ p: [-0.36, 0.2, 0.77], r: [0, -0.4, 0.42], s: [0.1, 0.1, 0.05] }), EYE, { glow: 1 });
  b.add(geo.box, xf({ p: [-0.38, 0.42, 0.68], r: [0.3, -0.4, 0.36], s: [0.42, 0.1, 0.14] }), FUR2, o);
  return b.build();
}

function bodyGeo() {
  const b = new Builder(mulberry32(22)), o = { jitter: 0.1, warp: 0.06 };
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 13; i++) { // neck ruff
    const a = (i / 13) * 6.283 + ring * 0.24, r = 0.44 + ring * 0.2;
    b.add(geo.cone3, xf({ p: [Math.sin(a) * r, -0.72 - ring * 0.2, Math.cos(a) * r * 0.85 - 0.1], r: [2.55 * Math.cos(a), 0, -2.55 * Math.sin(a)], s: [0.2, 0.62, 0.15] }), (i + ring) % 3 ? FUR : CREAM, o);
  }
  b.add(geo.taper6, xf({ p: [0, -1.75, -0.12], r: [Math.PI, 0, 0], s: [0.98, 1.5, 0.62] }), STEEL2, o);
  b.add(geo.box, xf({ p: [0, -1.55, 0.46], r: [-0.1, 0, 0], s: [0.8, 0.7, 0.24] }), STEEL, { jitter: 0.08 });
  b.add(geo.octa, xf({ p: [0, -1.5, 0.62], s: [0.17, 0.24, 0.08] }), '#ff3626', { glow: 1 });
  for (const s of [-1, 1]) {
    b.add(geo.dodeca, xf({ p: [s * 1.08, -1.25, -0.1], s: [0.42, 0.38, 0.42] }), STEEL, { jitter: 0.08, warp: 0.04 });
    b.add(geo.cone4, xf({ p: [s * 1.2, -0.82, -0.1], r: [0, 0.78, -s * 0.3], s: [0.1, 0.42, 0.1] }), CREAM);
    b.add(geo.taper5, xf({ p: [s * 1.3, -2.0, 0], r: [0.1, 0, s * 0.18], s: [0.24, 1.2, 0.24] }), FUR, o);
  }
  return b.build();
}

function wingGeo(side) { // four blades per side
  const b = new Builder(mulberry32(23));
  for (let i = 0; i < 4; i++) {
    const a = 0.95 - i * 0.42, L = 2.4 - i * 0.28;
    b.add(geo.box, xf({ p: [side * (0.5 + Math.cos(a) * 0.5), Math.sin(a) * 0.5, 0], r: [0, 0, side * a], s: [0.7, 0.1, 0.1] }), STEEL2);
    b.add(geo.cone4, xf({ p: [side * (0.8 + Math.cos(a) * (L / 2 + 0.3)), Math.sin(a) * (L / 2 + 0.3), 0], r: [0, 0, side * (a - Math.PI / 2)], s: [0.2, L, 0.05] }), i % 2 ? '#ffd23f' : '#ff5a2a', { glow: 0.85 });
  }
  return b.build();
}

export function buildMascot() {
  const mat = retroMaterial();
  Object.assign(mat.uniforms.uFogDensity, { value: 0 }); mat.uniforms.uAmb.value = 0.36; mat.uniforms.uTexel.value = 13; mat.uniforms.uFur.value = 0.8;
  const metal = retroMaterial(); metal.uniforms.uFogDensity.value = 0; metal.uniforms.uTexel.value = 10;
  const mk = (g, m = mat) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; return x; };
  const head = mk(headGeo()), body = mk(bodyGeo()), wl = mk(wingGeo(-1), metal), wr = mk(wingGeo(1), metal);
  wl.position.set(-0.5, -1.0, -0.85); wr.position.set(0.5, -1.0, -0.85);
  const hb = new Builder(mulberry32(24));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; hb.add(geo.box, xf({ p: [Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0], r: [0, 0, a], s: [i % 3 ? 0.14 : 0.42, 0.07, 0.07] }), GOLD, { glow: 1 }); }
  const halo = mk(hb.build(), metal); halo.position.set(0, 0.25, -0.75);
  const g = new THREE.Group(); g.add(head, body, wl, wr, halo);
  return {
    group: g,
    update(t, mx = 0, my = 0) {
      g.position.y = g.userData.y + Math.sin(t * 1.1) * 0.05;
      head.rotation.set(my * 0.22 + Math.sin(t * 0.9) * 0.03, mx * 0.45, Math.sin(t * 0.7) * 0.03);
      halo.rotation.z = t * 0.25;
      wl.rotation.z = -Math.sin(t * 1.3) * 0.07; wr.rotation.z = Math.sin(t * 1.3) * 0.07;
      mat.uniforms.uTime.value = metal.uniforms.uTime.value = t;
    },
    setSnap(v) { mat.uniforms.uSnap.value = metal.uniforms.uSnap.value = v; },
  };
}
