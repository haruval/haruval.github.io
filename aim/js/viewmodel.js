// First-person paw and hand cannon. Drawn behind the targets, never over them.
import * as THREE from '../vendor/three.min.js';
import { Builder, geo, xf, retroMaterial } from './mesh.js';
import { mulberry32 } from './sim.js';

export function buildViewmodel() {
  const b = new Builder(mulberry32(5));
  const fur = '#c4602a', cream = '#f1dcc0', pad = '#2a1016', steel = '#8e93a8', dark = '#2b2c3a', gold = '#ffce3a';
  const o = { jitter: 0.09, warp: 0.02 };
  // forearm with tufts
  b.add(geo.taper6, xf({ p: [0.05, -0.2, 0.52], r: [Math.PI / 2 + 0.34, 0, 0], s: [0.15, 0.8, 0.14] }), fur, o);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, z = 0.24 + (i % 7) * 0.085;
    b.add(geo.cone3, xf({ p: [0.05 + Math.cos(a) * 0.125, -0.1 - (z - 0.24) * 0.34 + Math.sin(a) * 0.12, z], r: [1.95 * Math.sin(a) + 0.3, 0, -1.95 * Math.cos(a)], s: [0.05, 0.16, 0.05] }), i % 3 ? fur : '#8f3d17', o);
  }
  b.add(geo.cyl6, xf({ p: [0.02, -0.1, 0.33], r: [Math.PI / 2 + 0.2, 0, 0], s: [0.125, 0.06, 0.115] }), dark, { jitter: 0.05 });
  for (let i = 0; i < 6; i++) { const a = i * 1.047; b.add(geo.cone4, xf({ p: [0.02 + Math.cos(a) * 0.14, -0.1 + Math.sin(a) * 0.13, 0.33], r: [0, 0, a - Math.PI / 2], s: [0.022, 0.08, 0.022] }), steel); }
  // paw
  b.add(geo.ico1, xf({ p: [0.01, -0.07, 0.14], s: [0.14, 0.12, 0.15] }), fur, o);
  for (let i = 0; i < 4; i++) {
    b.add(geo.ico0, xf({ p: [-0.085, -0.03 - i * 0.055, 0.05 + i * 0.012], s: [0.075, 0.038, 0.055] }), i < 3 ? cream : fur, o);
    b.add(geo.cone4, xf({ p: [-0.15, -0.045 - i * 0.055, 0.03 + i * 0.012], r: [-0.5, 0, Math.PI / 2 + 0.4], s: [0.018, 0.08, 0.018] }), '#f6ead6');
  }
  b.add(geo.ico0, xf({ p: [0.085, 0.01, 0.06], r: [0, 0, 0.4], s: [0.035, 0.035, 0.085] }), cream, o);
  b.add(geo.ico0, xf({ p: [0, -0.03, 0.28], s: [0.05, 0.02, 0.05] }), pad);
  // hand cannon
  b.add(geo.box, xf({ p: [0, -0.12, 0.1], r: [-0.28, 0, 0], s: [0.055, 0.2, 0.09] }), dark, o);
  b.add(geo.box, xf({ p: [0, 0.045, -0.02], s: [0.07, 0.11, 0.3] }), steel, o);
  b.add(geo.cyl6, xf({ p: [0, 0.045, -0.05], r: [Math.PI / 2, 0, 0], s: [0.068, 0.13, 0.068] }), dark, o);
  b.add(geo.box, xf({ p: [0, 0.075, -0.34], s: [0.045, 0.05, 0.46] }), steel, o);
  b.add(geo.box, xf({ p: [0, 0.022, -0.32], s: [0.05, 0.04, 0.4] }), dark, o);
  b.add(geo.box, xf({ p: [0, 0.106, -0.32], s: [0.018, 0.018, 0.42] }), gold, { glow: 1 });
  b.add(geo.box, xf({ p: [0.037, 0.05, -0.02], s: [0.01, 0.03, 0.2] }), gold, { glow: 1 });
  b.add(geo.box, xf({ p: [-0.037, 0.05, -0.02], s: [0.01, 0.03, 0.2] }), gold, { glow: 1 });
  b.add(geo.cone4, xf({ p: [0, 0.03, -0.58], r: [Math.PI, 0.78, 0], s: [0.03, 0.09, 0.03] }), '#e8ddca');

  const mat = retroMaterial();
  mat.uniforms.uFogDensity.value = 0; mat.uniforms.uAmb.value = 0.5; mat.uniforms.uTexel.value = 70; mat.uniforms.uFur.value = 0.75;
  const mesh = new THREE.Mesh(b.build(), mat);
  mesh.frustumCulled = false;

  const flashB = new Builder(mulberry32(9));
  for (let i = 0; i < 7; i++) flashB.add(geo.cone3, xf({ r: [0, 0, i * 0.9], s: [0.045, 0.34 + (i % 3) * 0.12, 0.045] }), i % 2 ? '#fff3b0' : '#ff9a1f', { glow: 1 });
  const flashMat = retroMaterial(); flashMat.uniforms.uFogDensity.value = 0;
  const flash = new THREE.Mesh(flashB.build(), flashMat);
  flash.position.set(0, 0.075, -0.64); flash.visible = false;

  const rig = new THREE.Group(); rig.add(mesh, flash);
  let kick = 0, kickV = 0, flashT = 0, sx = 0, sy = 0, hum = 0;
  return {
    group: rig, mat,
    fire() { kickV += 13; flashT = 0.045; flash.rotation.z = Math.random() * 6; },
    beam(on) { hum = on ? 1 : 0; },
    update(dt, dyaw, dpitch, time, left, accent) {
      // spring recoil. Cosmetic only: the camera and the aim point never move.
      kickV += (-kick * 260 - kickV * 24) * dt; kick += kickV * dt;
      sx += (Math.max(-2.5, Math.min(2.5, dyaw)) * 0.012 - sx) * Math.min(1, dt * 14);
      sy += (Math.max(-2.5, Math.min(2.5, dpitch)) * 0.012 - sy) * Math.min(1, dt * 14);
      const shake = hum * Math.sin(time * 90) * 0.0025, side = left ? -1 : 1;
      rig.scale.x = side;
      rig.position.set(side * 0.45 - sx, -0.37 - sy + Math.sin(time * 1.6) * 0.003 + shake, -1.34 + kick * 0.16);
      rig.rotation.set(0.1 + kick * 0.62 + sy * 0.6, side * 0.3 + sx * 0.8, side * -0.1);
      flashT -= dt; flash.visible = flashT > 0 || (hum > 0 && Math.sin(time * 60) > 0.1);
      flash.scale.setScalar(hum ? 0.45 : 1);
      mat.uniforms.uTime.value = time;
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
  const put = (o) => { Object.assign(parts[head], o); cols.set(o.c, head * 3); attr.needsUpdate = true; head = (head + 1) % MAX; };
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
    clear() { for (const p of parts) p.life = 0; },
    update(dt) {
      for (let i = 0; i < MAX; i++) {
        const p = parts[i];
        if (p.life > 0) {
          p.life -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += dt * 9;
          const k = Math.max(0, Math.min(1, p.life / p.max * 1.6)) * p.s;
          M.compose(P.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.rx, p.rx * 0.7, 0)), S.set(k, k, k));
        } else M.makeScale(0, 0, 0);
        mesh.setMatrixAt(i, M);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
