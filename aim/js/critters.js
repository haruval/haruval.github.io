// The targets. Each is a low-poly animal head whose skull is EXACTLY the unit-sphere hitbox, with a
// pixel-art face. Ears, horns and fins poke outside it and are drawn dark so that the bright part
// is always the part you can hit.
import * as THREE from '../vendor/three.min.js';
import { Builder, geo, xf, mix, pixelPaint, TEXEL_GLSL } from './mesh.js';
import { mulberry32 } from './sim.js';

// ---- faces
const INK = '#1d1322', CREAM = '#fff3e2', SHADE = 'rgba(52, 14, 58, .34)';
const both = (g, fn) => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); fn(s); g.restore(); } };
const blob = (g, x, y, rx, ry, fill, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fillStyle = fill; g.fill(); };
const line = (g, w, pts, color = INK) => { g.lineWidth = w; g.strokeStyle = color; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(...pts.slice(i, i + 4)); g.stroke(); };
const wedge = (g, x0, y0, x1, y1, w, color = SHADE) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w; g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.quadraticCurveTo(x0 + dx * 0.6 + nx, y0 + dy * 0.6 + ny, x1, y1); g.quadraticCurveTo(x0 + dx * 0.6 - nx, y0 + dy * 0.6 - ny, x0 - nx, y0 - ny); g.fillStyle = color; g.fill(); };

function eyes(g, { x = 0.45, y = 0.02, rx = 0.225, ry = 0.285, tilt = 0, hi = '#8a4b12', lo = '#ffc54a', slit = false, lash = 1, lid = 0 } = {}) {
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * x, y); g.rotate(s * tilt);
    blob(g, 0, 0, rx, ry, INK);
    const ir = g.createLinearGradient(0, ry, 0, -ry); ir.addColorStop(0.1, hi); ir.addColorStop(0.85, lo);
    blob(g, 0, -ry * 0.05, rx * 0.84, ry * 0.86, ir);
    blob(g, 0, 0, slit ? rx * 0.24 : rx * 0.5, slit ? ry * 0.68 : ry * 0.54, INK);
    if (lid) { g.save(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.clip(); g.fillStyle = INK; g.fillRect(-rx, ry * (1 - lid), rx * 2, ry); g.restore(); }
    blob(g, -rx * 0.3, ry * (0.4 - lid * 0.5), rx * 0.34, ry * 0.27, '#fff', 0.3); blob(g, rx * 0.34, -ry * 0.44, rx * 0.17, ry * 0.13, '#fff');
    if (lash) { line(g, 0.055, [-s * rx * 0.86, ry * 0.62, s * rx * 0.1, ry * 1.3, s * rx * 1.12, ry * 0.6]); line(g, 0.045, [s * rx * 0.98, ry * 0.66, s * rx * 1.25, ry * 0.75, s * rx * 1.45, ry * 1.08]); }
    g.restore();
  }
}
const blush = (g, x = 0.66, y = -0.3, r = 0.17) => { for (const s of [-1, 1]) { const c = g.createRadialGradient(s * x, y, 0, s * x, y, r); c.addColorStop(0, '#ff4f7fb0'); c.addColorStop(0.55, '#ff4f7f80'); c.addColorStop(1, '#ff4f7f00'); blob(g, s * x, y, r, r, c); } };
const mouth = (g, y, w = 0.15, d = 0.1) => { line(g, 0.035, [0, y + 0.08, 0, y + 0.04, 0, y]); both(g, () => line(g, 0.04, [0, y, w * 0.45, y - d * 1.5, w, y - d * 0.35])); };
const fang = (g, x, y, h = 0.1) => { g.beginPath(); g.moveTo(x - 0.036, y); g.lineTo(x, y - h); g.lineTo(x + 0.036, y); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 0.014; g.strokeStyle = INK; g.stroke(); };
const mask = (g, color, top = 0.02) => both(g, () => { g.beginPath(); g.moveTo(0, -1.1); g.lineTo(0, -0.1); g.bezierCurveTo(0.1, top - 0.24, 0.3, -0.36, 0.46, -0.34); g.bezierCurveTo(0.66, -0.3, 0.84, -0.12, 1.02, top + 0.1); g.lineTo(1.1, -1.1); g.closePath(); g.fillStyle = color; g.fill(); });

const FACES = {
  fox(g) { mask(g, CREAM); both(g, () => blob(g, 0.36, 0.5, 0.1, 0.055, CREAM, 0.35)); blush(g); eyes(g, { x: 0.46, ry: 0.27, tilt: 0.12, hi: '#7a3a10', lo: '#ffb13d' }); mouth(g, -0.4, 0.15); },
  cat(g) {
    for (const [x, l] of [[0, 0.4], [-0.17, 0.32], [0.17, 0.32]]) wedge(g, x * 1.25, 0.98, x * 0.75, 0.98 - l, 0.06);
    both(g, () => { wedge(g, 1.0, -0.02, 0.76, -0.06, 0.05); wedge(g, 0.98, -0.2, 0.74, -0.2, 0.05); for (const i of [0, 1]) line(g, 0.018, [0.32, -0.4 - i * 0.07, 0.55, -0.38 - i * 0.12, 0.78, -0.42 - i * 0.17], '#fffd'); });
    blush(g, 0.62, -0.28, 0.15); eyes(g, { hi: '#0f6b52', lo: '#8dffb0', slit: true }); mouth(g, -0.37, 0.18); fang(g, 0.1, -0.455, 0.09);
  },
  wolf(g) { mask(g, '#eef0fb', 0.1); both(g, () => wedge(g, 0.24, 0.42, 0.62, 0.52, 0.055, '#eef0fb')); wedge(g, 0, 1.0, 0, 0.22, 0.17); blush(g, 0.68); eyes(g, { ry: 0.24, tilt: 0.2, hi: '#1c4a86', lo: '#8fe3ff', lash: 1 }); mouth(g, -0.42, 0.19); both(g, () => fang(g, 0.13, -0.5, 0.11)); },
  bunny(g) { blob(g, 0, 0.62, 0.17, 0.2, '#ffffff66'); blush(g, 0.64, -0.26, 0.19); eyes(g, { x: 0.46, rx: 0.215, ry: 0.3, hi: '#7c1f46', lo: '#ff8fb4' }); mouth(g, -0.33, 0.17); g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 0.018; for (const x of [-0.055, 0]) { g.beginPath(); g.roundRect(x, -0.535, 0.055, 0.12, 0.015); g.fill(); g.stroke(); } },
  proto(g) {
    const c = '#6ff4ff'; both(g, () => { line(g, 0.115, [0.2, -0.02, 0.4, 0.42, 0.62, 0.0], c); for (const i of [0, 1, 2]) line(g, 0.045, [0.5 + i * 0.09, -0.2, 0.49 + i * 0.09, -0.25, 0.48 + i * 0.09, -0.29], '#ff6fa8'); });
    both(g, () => line(g, 0.06, [0, -0.3, 0.09, -0.46, 0.2, -0.32], c));
  },
  frog(g) {
    const y = g.createLinearGradient(0, -0.35, 0, -1); y.addColorStop(0, '#fffbe000'); y.addColorStop(0.25, '#fffbe0c0'); y.addColorStop(1, '#fffbe0'); blob(g, 0, -0.95, 0.9, 0.66, y);
    blush(g, 0.64, -0.12, 0.18); eyes(g, { x: 0.44, y: 0.64, rx: 0.2, ry: 0.22, hi: '#3b2413', lo: '#c98a3d', lash: 0 });
    line(g, 0.05, [-0.46, -0.1, -0.3, -0.36, 0, -0.24, 0.3, -0.36, 0.46, -0.1]); both(g, () => blob(g, 0.07, 0.08, 0.025, 0.035, INK));
  },
  dragon(g) { for (const [x, y] of [[0, 0.62], [-0.2, 0.74], [0.2, 0.74], [-0.1, 0.5], [0.1, 0.5]]) line(g, 0.028, [x - 0.07, y + 0.03, x, y - 0.07, x + 0.07, y + 0.03], SHADE); mask(g, '#ffe9bd', -0.12); blush(g, 0.68); eyes(g, { ry: 0.25, tilt: 0.16, hi: '#7d1616', lo: '#ffb347', slit: true }); line(g, 0.04, [-0.26, -0.4, -0.12, -0.53, 0, -0.47, 0.12, -0.53, 0.26, -0.4]); both(g, () => fang(g, 0.18, -0.475, 0.1)); },
  bat(g) { g.beginPath(); g.moveTo(-0.95, 0.75); g.quadraticCurveTo(-0.35, 0.62, 0, 0.26); g.quadraticCurveTo(0.35, 0.62, 0.95, 0.75); g.lineTo(0.6, 1.1); g.lineTo(-0.6, 1.1); g.closePath(); g.fillStyle = SHADE; g.fill(); blush(g, 0.64, -0.28, 0.17); eyes(g, { x: 0.45, rx: 0.235, ry: 0.27, hi: '#4a1670', lo: '#d58bff' }); mouth(g, -0.33, 0.17); both(g, () => fang(g, 0.1, -0.41, 0.12)); },
  orb() {},
};

// ---- shapes. Alpha of aCol: 1 takes the player's target colour, 2 receives the painted face.
const T = 1, F = 2, EAR = [0.5, 0.45, 0.48], DARK = [0.27, 0.23, 0.28], PINK = '#9c4a5c', FUZZ = { jitter: 0.08 };

/** Folded ears: a rim, a sunken inside and a back, from an outline of [x, y] points. */
function ears(b, outline, { inner = PINK, dark = 0, tilt = 0.3, deep = 0.3, z = 0.05 } = {}) {
  const n = outline.length, mid = [0, 1].map((j) => outline.reduce((a, p) => a + p[j], 0) / n), tip = Math.max(...outline.map((p) => p[1]));
  for (const s of [-1, 1]) {
    const at = ([x, y], dz = 0) => [s * x, y, z + dz - (x - mid[0]) * tilt], inn = outline.map(([x, y]) => [mid[0] + (x - mid[0]) * 0.6, mid[1] + (y - mid[1]) * 0.66]);
    const tri = (A, B, C, c, g) => { const k = mix(c, c, 0).map((v) => v * (1 + (b.rng() - 0.5) * 0.16)); s > 0 ? b.tri(A, B, C, k, g) : b.tri(A, C, B, k, g); };
    outline.forEach((p, i) => {
      const k = (i + 1) % n, q = outline[k], c = dark && (p[1] + q[1]) / 2 > tip - dark ? DARK : EAR;
      tri(at(p), at(inn[i], -0.04), at(q), c, T); tri(at(q), at(inn[i], -0.04), at(inn[k], -0.04), c, T);
      tri(at(inn[i], -0.04), at(mid, -deep * 0.5), at(inn[k], -0.04), inner, 0); tri(at(p), at(q), at(mid, -deep), c, T);
    });
  }
}
const muzzle = (b, w, h, z) => b.add(geo.ico1, xf({ p: [0, -0.36, 0.78], s: [w, h, 0.14 + z] }), CREAM, { glow: F, jitter: 0.05 });
const puffs = (b, r, y) => { for (const s of [-1, 1]) b.add(geo.ico1, xf({ p: [s * r * 0.75, y, 0.86], s: [r, r * 0.85, 0.18] }), CREAM, { glow: F, jitter: 0.05 }); };
const nose = (b, y, z, r, c = INK) => b.add(geo.octa, xf({ p: [0, y, z - 0.02], s: [r * 1.25, r * 0.9, r] }), c);
const ruff = (b) => { for (const s of [-1, 1]) for (const i of [0, 1, 2]) b.tube([[s * (0.8 - i * 0.1), -0.14 - i * 0.2, 0.3, 0.16], [s * (1.16 - i * 0.14), -0.34 - i * 0.24, 0.12, 0]], i % 2 ? EAR : DARK, { sides: 4, flat: 1.8, n: [0, 0, 1], jitter: 0.1, glow: T }); };

const SPECIES = {
  fox(b) { ears(b, [[0.18, 0.78], [0.52, 1.5], [0.8, 1.78], [0.93, 1.2], [0.92, 0.42]], { inner: '#8f7a68', dark: 0.55 }); ruff(b); muzzle(b, 0.3, 0.2, 0.28); nose(b, -0.26, 1.2, 0.085); },
  cat(b) { ears(b, [[0.16, 0.84], [0.5, 1.3], [0.86, 1.52], [0.98, 1.0], [0.94, 0.36]]); puffs(b, 0.18, -0.36); nose(b, -0.25, 1.06, 0.065, '#ff6f91'); },
  wolf(b) { ears(b, [[0.2, 0.82], [0.44, 1.4], [0.66, 1.66], [0.82, 1.2], [0.86, 0.5]], { dark: 0.5 }); ruff(b); muzzle(b, 0.36, 0.24, 0.3); nose(b, -0.24, 1.22, 0.1); },
  bunny(b) { ears(b, [[0.12, 0.9], [0.2, 1.7], [0.4, 2.25], [0.62, 2.3], [0.72, 1.8], [0.56, 0.78]], { deep: 0.2 }); puffs(b, 0.19, -0.34); nose(b, -0.22, 1.06, 0.06, '#ff6f91'); },
  proto(b) {
    ears(b, [[0.5, 0.74], [1.0, 1.12], [1.46, 1.2], [1.3, 0.72], [0.9, 0.2]], { inner: '#2b7f8c' });
    b.add(geo.ico2, xf({ p: [0, -0.06, 0.4], s: [0.84, 0.72, 0.74] }), '#17131f', { glow: F, jitter: 0.25 });
  },
  frog(b) { for (const s of [-1, 1]) { b.add(geo.ico1, xf({ p: [s * 0.45, 0.62, 0.46], s: 0.37 }), [0.82, 0.82, 0.82], { glow: T, ...FUZZ }); b.add(geo.ico1, xf({ p: [s * 0.45, 0.64, 0.6], s: 0.31 }), '#ffffff', { glow: F }); } },
  dragon(b) {
    for (const s of [-1, 1]) {
      b.tube([[s * 0.42, 0.74, -0.1, 0.19], [s * 0.58, 1.18, -0.2, 0.13], [s * 0.96, 1.6, -0.3, 0]], (t) => (t < 0.5 ? CREAM : '#c9965e'), { sides: 5 });
      for (const i of [0, 1, 2]) b.tube([[s * 0.8, 0.24 - i * 0.26, -0.12, 0.17], [s * (1.46 - i * 0.1), 0.52 - i * 0.42, -0.25, 0]], EAR, { sides: 4, flat: 2.2, n: [0, 0, 1], glow: T });
    }
    for (const i of [0, 1, 2]) b.tube([[0, 0.86, 0.3 - i * 0.36, 0.16], [0, 1.34 - i * 0.05, 0.1 - i * 0.36, 0]], DARK, { sides: 4, flat: 1.6, n: [1, 0, 0], glow: T });
    muzzle(b, 0.4, 0.23, 0.24); for (const s of [-1, 1]) b.add(geo.octa, xf({ p: [s * 0.13, -0.26, 1.15], r: [0, 0, s * 0.5], s: [0.04, 0.055, 0.04] }), INK);
  },
  bat(b) { ears(b, [[0.18, 0.84], [0.62, 1.5], [1.16, 1.78], [1.3, 1.2], [0.94, 0.36]]); puffs(b, 0.15, -0.32); nose(b, -0.21, 1.05, 0.08, '#e8557c'); },
  orb() {},
};

const cache = {};
export function critterGeometry(kind) {
  if (!cache[kind]) {
    const b = new Builder(mulberry32(7)), orb = kind === 'orb';
    // skull: the exact hitbox. 1.012 cancels the inset of the facets so the drawn
    // silhouette averages out to the true radius.
    b.add(orb ? new THREE.IcosahedronGeometry(1, 3) : geo.ico2, xf({ s: orb ? 1.004 : 1.012 }), [1, 1, 1], { glow: T + F, jitter: orb ? 0 : 0.05 });
    SPECIES[kind](b);
    cache[kind] = b.build();
  }
  return cache[kind];
}

function critterMaterial(face) {
  return new THREE.ShaderMaterial({
    uniforms: { uTint: { value: new THREE.Color(1, 0.7, 0.1) }, uHit: { value: 0 }, uHurt: { value: 0 }, tFace: { value: face } },
    vertexShader: /* glsl */`
      attribute vec4 aCol; varying vec4 vCol; varying float vL; varying vec3 vP, vN;
      void main(){
        vec3 n = normalize(mat3(modelMatrix) * normal);
        float l = dot(n, normalize(vec3(-0.35, 0.75, 0.55)));
        // keep contrast low enough that the whole hitbox stays readable
        vL = 0.80 + 0.26 * floor(l * 3.0 + 0.5) / 3.0;
        vCol = aCol; vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uTint; uniform float uHit, uHurt; uniform sampler2D tFace; varying vec4 vCol; varying float vL; varying vec3 vP, vN;
      ${TEXEL_GLSL}
      void main(){
        float tinted = mod(floor(vCol.a + 0.5), 2.0), faced = step(1.5, vCol.a) * step(0.05, vP.z);
        vec3 tint = mix(uTint, vec3(1.0, 0.16, 0.12), uHurt * 0.75);
        // fur texture, held to a narrow brightness range so the silhouette stays one solid shape
        vec3 c = vCol.rgb * mix(vec3(1.0), tint, tinted) * mix(1.0, texel(vP, vN, 7.0, 1.0), 0.42 * tinted);
        vec4 f = texture2D(tFace, vP.xy / 2.2 + 0.5) * faced; c = c * (1.0 - f.a) + f.rgb;
        gl_FragColor = vec4(mix(c * mix(vL, 1.0, f.a * 0.5), vec3(1.0), uHit * 0.65), 1.0);
      }`,
  });
}

const faces = {}, mats = {};
/** One material per target slot, kept for good: disposing them would recompile the shader on every run. */
export const critterFor = (kind, slot) => (mats[kind + slot] ||= critterMaterial(faces[kind] ||= pixelPaint(64, 1.1, FACES[kind])));
