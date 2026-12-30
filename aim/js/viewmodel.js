// First-person hand and silenced pistol: the mascot's own. Drawn behind the targets, never over them.
import * as THREE from '../vendor/three.min.js';
import { Builder, geo, xf, mix, retroMaterial } from './mesh.js';
import { PAL, addGun, addBuckle } from './mascot.js';
import { mulberry32 } from './sim.js';

function handGeo() { // fur
  const rng = mulberry32(5), b = new Builder(rng), o = { jitter: 0.1, warp: 0.02 }, { fur, soot, glow } = PAL;
  // forearm, with tufts
  b.tube([[0.17, -0.5, 1.0, 0.17], [0.13, -0.4, 0.78, 0.16], [0.09, -0.29, 0.58, 0.145], [0.05, -0.18, 0.4, 0.125], [0.02, -0.1, 0.24, 0.1]], fur, { sides: 7, jitter: 0.1, warp: 0.01 });
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, z = 0.56 + (i % 6) * 0.07;
    b.add(geo.cone3, xf({ p: [0.09 + (z - 0.58) * 0.19 + Math.cos(a) * 0.14, -0.29 - (z - 0.58) * 0.5 + Math.sin(a) * 0.135, z], r: [1.95 * Math.sin(a) + 0.3, 0, -1.95 * Math.cos(a)], s: [0.055, 0.17, 0.05] }), i % 3 ? fur : soot, o);
  }
  // paw, fingers, claws
  b.add(geo.ico1, xf({ p: [0.01, -0.07, 0.14], s: [0.135, 0.12, 0.155] }), soot, o);
  for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.42; b.add(geo.cone3, xf({ p: [0.012 + Math.sin(a) * 0.115, -0.075 + Math.cos(a) * 0.105, 0.17 + (i % 3) * 0.03], r: [1.95 * Math.cos(a) + 0.2, 0, -1.95 * Math.sin(a)], s: [0.045, 0.13, 0.04] }), i % 3 ? soot : fur, o); }
  for (let i = 0; i < 4; i++) {
    b.add(geo.ico0, xf({ p: [-0.08, -0.03 - i * 0.055, 0.05 + i * 0.012], s: [0.075, 0.037, 0.055] }), i % 2 ? soot : mix(soot, fur, 0.4), o);
    b.add(geo.cone4, xf({ p: [-0.15, -0.045 - i * 0.055, 0.03 + i * 0.012], r: [-0.5, 0, Math.PI / 2 + 0.4], s: [0.019, 0.095, 0.019] }), glow, { glow: 0.75 });
  }
  b.add(geo.ico0, xf({ p: [0.085, 0.01, 0.06], r: [0, 0, 0.4], s: [0.034, 0.034, 0.085] }), soot, o);
  return b.build();
}
function gearGeo() { // gun, torn sleeve, straps
  const b = new Builder(mulberry32(6)), { cloth, lining, strap, leather, brass } = PAL;
  addGun(b);
  // sleeve, shredded at both ends
  const C = [[0.015, -0.095, 0.225, 0.132], [0.03, -0.13, 0.3, 0.132], [0.05, -0.18, 0.4, 0.15], [0.085, -0.275, 0.56, 0.172]], rip = [0, 0.1, 0.02, 0.13, 0.05, 0.09, 0.0, 0.12, 0.03, 0.1, 0.06];
  const at = (a, j, i, g = 0) => { const [x, y, z, r] = C[j], q = j === 3 ? rip[i % 11] : j === 0 ? -rip[(i + 4) % 11] * 0.35 : 0; return [x + Math.sin(a) * (r + g) + q * 0.2, y + Math.cos(a) * (r + g) * 0.95 - q * 0.55, z + q]; };
  b.cloth(at, { cols: 11, rows: 3, color: cloth, lining, jitter: 0.12 });
  const mid = (z) => { let i = 0; while (i < 2 && z > C[i + 1][2]) i++; const k = (z - C[i][2]) / (C[i + 1][2] - C[i][2]); return C[i].map((v, j) => v + (C[i + 1][j] - v) * k); };
  // striped like the mascot's arm warmers, with a spiked cuff
  for (const z of [0.355, 0.49]) b.cloth((a, j) => { const [x, y, , r] = mid(z + j * 0.05); return [x + Math.sin(a) * (r + 0.005), y + Math.cos(a) * (r + 0.005) * 0.95, z + j * 0.05]; }, { cols: 11, color: lining, lining: null, jitter: 0.1 });
  for (let i = 0; i < 7; i++) { const a = -1.9 + i * 0.5, [x, y, z, r] = mid(0.255), q = (g) => [x + Math.sin(a) * (r + g), y + Math.cos(a) * (r + g) * 0.95, z]; b.tube([[...q(0), 0.013], [...q(0.045), 0]], brass, { sides: 4, glow: 0.2 }); }
  // straps, buckled on top where you can see them
  for (const [z, w, c] of [[0.29, 0.024, leather], [0.42, 0.02, strap]]) {
    const ring = (a, j) => { const [x, y, , r] = mid(z + [-w, -w, w, w][j]), g = [0, 0.018, 0.018, 0][j]; return [x + Math.sin(a) * (r + g), y + Math.cos(a) * (r + g) * 0.95, z + [-w, -w, w, w][j]]; };
    b.cloth(ring, { cols: 9, rows: 3, color: c, lining: c, jitter: 0.08 });
    const [x, y, , r] = mid(z), a = -0.45; addBuckle(b, [x + Math.sin(a) * (r + 0.022), y + Math.cos(a) * (r + 0.022) * 0.95, z], [-1.2, a * 0.9, 0], w * 1.25, w * 1.45, 0.013);
  }
  return b.build();
}

export function buildViewmodel() {
  const mk = (fur, texel, back) => { const m = retroMaterial(), u = m.uniforms; u.uFogDensity.value = 0; u.uAmb.value = 0.5; u.uTexel.value = texel; u.uFur.value = fur; u.uBack.value = back; return m; };
  const mats = [mk(0.75, 70, 0.2), mk(0.3, 60, 0.06)], mesh = new THREE.Group();
  for (const [g, m] of [[handGeo(), mats[0]], [gearGeo(), mats[1]]]) { const x = new THREE.Mesh(g, m); x.frustumCulled = false; mesh.add(x); }

  const flashB = new Builder(mulberry32(9));
  for (let i = 0; i < 7; i++) flashB.add(geo.cone3, xf({ r: [0, 0, i * 0.9], s: [0.035, 0.2 + (i % 3) * 0.08, 0.035] }), i % 2 ? '#fff3b0' : '#ff9a1f', { glow: 1 });
  const flashMat = retroMaterial(); flashMat.uniforms.uFogDensity.value = 0;
  const flash = new THREE.Mesh(flashB.build(), flashMat);
  flash.position.set(0, 0.055, -0.86); flash.visible = false;

  const rig = new THREE.Group(); rig.add(mesh, flash);
  let kick = 0, kickV = 0, flashT = 0, sx = 0, sy = 0, hum = 0;
  return {
    group: rig,
    fire() { kickV += 13; flashT = 0.045; flash.rotation.z = Math.random() * 6; },
    beam(on) { hum = on ? 1 : 0; },
    update(dt, dyaw, dpitch, time, left) {
      // spring recoil. Cosmetic only: the camera and the aim point never move.
      kickV += (-kick * 260 - kickV * 24) * dt; kick += kickV * dt;
      sx += (Math.max(-2.5, Math.min(2.5, dyaw)) * 0.012 - sx) * Math.min(1, dt * 14);
      sy += (Math.max(-2.5, Math.min(2.5, dpitch)) * 0.012 - sy) * Math.min(1, dt * 14);
      const shake = hum * Math.sin(time * 90) * 0.0025, side = left ? -1 : 1;
      rig.scale.x = side;
      rig.position.set(side * 0.45 - sx, -0.37 - sy + Math.sin(time * 1.6) * 0.003 + shake, -1.34 + kick * 0.16);
      rig.rotation.set(0.1 + kick * 0.24 + sy * 0.6, side * 0.3 + sx * 0.8, side * -0.1);
      flashT -= dt; flash.visible = flashT > 0 || (hum > 0 && Math.sin(time * 60) > 0.1);
      flash.scale.setScalar(hum ? 0.35 : 0.5); // small: it is silenced, and must stay clear of the crosshair
      for (const m of mats) m.uniforms.uTime.value = time;
    },
  };
}

const MAX = 260;
export function buildFx() {
  // one instanced cloud of cubes for gore, sparks and fluff
  const g = new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.ShaderMaterial({
    vertexShader: `attribute vec3 iCol; varying vec3 vC; void main(){ vec3 n = normalize(mat3(instanceMatrix)*normal);
      vC = iCol * (0.65 + 0.45 * max(0.0, dot(n, normalize(vec3(-0.3,0.8,0.5))))); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }`,
    fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor = vec4(vC,1.0); }',
  });
  const mesh = new THREE.InstancedMesh(g, mat, MAX);
  const cols = new Float32Array(MAX * 3);
  const attr = new THREE.BufferAttribute(cols, 3); attr.setUsage(THREE.DynamicDrawUsage);
  // instanced per-cube colour
  attr.isInstancedBufferAttribute = true; attr.meshPerAttribute = 1;
  g.setAttribute('iCol', attr);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  const parts = Array.from({ length: MAX }, () => ({ life: 0 }));
  let head = 0;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const GORE = [[0.85, 0.03, 0.06], [0.6, 0.0, 0.04], [1, 0.16, 0.1], [0.98, 0.9, 0.8]];
  let live = 0;
  const put = (o) => { Object.assign(parts[head], o); head = (head + 1) % MAX; live = MAX; };
  return {
    mesh,
    burst(pos, r, mode, tint) {
      if (mode === 'off') return;
      const n = 16;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, e = Math.random() * 2 - 1, q = Math.sqrt(1 - e * e), v = (4 + Math.random() * 11) * Math.max(0.6, r * 1.3);
        const c = mode === 'gore' && i % 4 ? GORE[i % GORE.length] : tint;
        put({ x: pos.x, y: pos.y, z: pos.z, vx: Math.cos(a) * q * v, vy: e * v + 3, vz: Math.sin(a) * q * v, s: r * (0.14 + Math.random() * 0.3), life: 0.45 + Math.random() * 0.35, max: 0.8, g: 26, rx: a, c });
      }
    },
    spark(pos, c) {
      for (let i = 0; i < 4; i++) put({ x: pos.x, y: pos.y, z: pos.z, vx: (Math.random() - 0.5) * 9, vy: Math.random() * 7, vz: Math.random() * 6, s: 0.12, life: 0.22, max: 0.22, g: 20, rx: 0, c });
    },
    clear() { for (const p of parts) p.life = 0; mesh.count = live = 0; },
    update(dt) {
      if (!live) return; // nothing flying, nothing to upload
      let n = 0;
      for (const p of parts) {
        if (p.life <= 0 || (p.life -= dt) <= 0) continue;
        p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += dt * 9;
        const k = Math.min(1, p.life / p.max * 1.6) * p.s;
        M.compose(P.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.rx, p.rx * 0.7, 0)), S.set(k, k, k));
        mesh.setMatrixAt(n, M); cols[n * 3] = p.c[0]; cols[n * 3 + 1] = p.c[1]; cols[n * 3 + 2] = p.c[2]; n++;
      }
      mesh.count = live = n;
      mesh.instanceMatrix.needsUpdate = attr.needsUpdate = true;
    },
  };
}
