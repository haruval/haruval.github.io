// The targets. Each is a low-poly animal head whose skull is EXACTLY the unit-sphere
// hitbox. Ears, horns and fins poke outside it and are drawn dark so that
// the bright part is always the part you can hit.
import * as THREE from '../vendor/three.min.js';
import { Builder, geo, xf, TEXEL_GLSL } from './mesh.js';
import { mulberry32 } from './sim.js';

// colours: alpha channel of aCol selects "take the player's target colour" (1) or "literal" (0)
const T = 1, L = 0;
const INK = [0.05, 0.03, 0.06], BONE = [1, 0.96, 0.88], EAR = [0.42, 0.36, 0.4];

// Put a feature on the skull surface at (x, y), sunk slightly so it reads as painted-on relief.
const at = (x, y, lift = 0) => [x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y)) + lift];
const CREAM = [1.0, 0.93, 0.8], ROSE = [0.95, 0.35, 0.45];

function eyes(b, { x = 0.4, y = 0.14, w = 0.25, h = 0.27, tilt = 0.35, spark = true, brow = 0 } = {}) {
  for (const s of [-1, 1]) {
    const p = at(s * x, y, 0.02), r = [-y * 0.9, s * x * 1.05, s * tilt];
    b.add(geo.octa, xf({ p, r, s: [w, h, 0.1] }), INK, { glow: L });
    if (spark) b.add(geo.box, xf({ p: at(s * x + 0.07, y + 0.09, 0.12), r, s: [0.09, 0.09, 0.04] }), BONE, { glow: L });
    if (brow) b.add(geo.box, xf({ p: at(s * x * 0.95, y + h * 0.95, 0.03), r: [-0.4, s * 0.35, s * brow], s: [0.5, 0.1, 0.12] }), EAR, { glow: T });
  }
}
function snout(b, { y = -0.27, len = 0.42, w = 0.4, color = CREAM, nose = INK } = {}) {
  b.add(geo.ico1, xf({ p: [0, y, 0.74], s: [w * 1.12, w * 0.8, 0.34 + len * 0.4] }), color, { glow: L, jitter: 0.05 });
  b.add(geo.octa, xf({ p: [0, y + w * 0.42, 1.02 + len * 0.36], s: [0.17, 0.12, 0.1] }), nose, { glow: L });
  b.add(geo.box, xf({ p: [0, y - w * 0.36, 0.98 + len * 0.36], s: [w * 0.9, 0.05, 0.1] }), INK, { glow: L });
}
function fangs(b, { x = 0.13, y = -0.5, z = 1.02, h = 0.2 } = {}) {
  for (const s of [-1, 1]) b.add(geo.cone4, xf({ p: [s * x, y, z], r: [Math.PI, 0, 0], s: [0.06, h, 0.06] }), BONE, { glow: L });
}
function ears(b, { x = 0.55, y = 0.98, len = 0.85, w = 0.34, lean = 0.32, back = -0.1, g = geo.cone4 } = {}) {
  for (const s of [-1, 1]) {
    b.add(g, xf({ p: [s * x, y, back], r: [0, Math.PI / 4, -s * lean], s: [w, len, w * 0.6] }), EAR, { glow: T, jitter: 0.08 });
    b.add(g, xf({ p: [s * x * 0.98, y - len * 0.07, back + w * 0.36], r: [0.06, Math.PI / 4, -s * lean], s: [w * 0.55, len * 0.7, w * 0.3] }), [0.32, 0.1, 0.14], { glow: L });
  }
}
const ruff = (b, n = 5, col = CREAM) => { // cheek fluff, kept inside the silhouette seen from the front
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const a = -0.12 - i * 0.2, r = 0.72;
    b.add(geo.cone3, xf({ p: [s * Math.cos(a) * r, Math.sin(a) * r, 0.7 - i * 0.01], r: [0.4, s * 0.7, s > 0 ? a - Math.PI / 2 : -a + Math.PI / 2], s: [0.13, 0.34, 0.1] }), col, { glow: L, jitter: 0.06 });
  }
};

const SPECIES = {
  fox(b) { ears(b, { len: 1.05, w: 0.42 }); ruff(b); snout(b, { len: 0.62, w: 0.34 }); eyes(b); },
  cat(b) {
    ears(b, { len: 0.66, w: 0.46, x: 0.6, y: 0.86 });
    snout(b, { len: 0.12, w: 0.3, y: -0.26, nose: ROSE }); eyes(b, { w: 0.27, h: 0.34, tilt: 0.12, x: 0.42 }); fangs(b, { y: -0.52, z: 0.98 });
  },
  wolf(b) { ears(b, { len: 0.85, w: 0.36, lean: 0.18, x: 0.5 }); ruff(b, 6, [0.88, 0.88, 0.95]); snout(b, { len: 0.75, w: 0.4, color: [0.9, 0.9, 0.96] }); eyes(b, { h: 0.17, w: 0.28, tilt: 0.5, brow: 0.4 }); fangs(b, { x: 0.2, y: -0.56, z: 1.1, h: 0.24 }); },
  bunny(b) { ears(b, { len: 1.7, w: 0.28, x: 0.32, y: 1.45, lean: 0.12 }); snout(b, { len: 0.1, w: 0.27, nose: ROSE }); eyes(b, { w: 0.2, h: 0.32, tilt: 0 }); b.add(geo.box, xf({ p: [0, -0.52, 1.0], s: [0.17, 0.2, 0.05] }), BONE, { glow: L }); },
  proto(b) { // visor-faced machine beast
    ears(b, { len: 0.85, w: 0.32, x: 0.74, y: 0.72, lean: 0.75 });
    b.add(geo.ico1, xf({ p: [0, -0.04, 0.46], s: [0.8, 0.64, 0.66] }), INK, { glow: L });
    for (const s of [-1, 1]) {
      b.add(geo.box, xf({ p: [s * 0.36, 0.17, 1.02], r: [0, s * 0.45, s * 0.35], s: [0.36, 0.15, 0.08] }), [1.45, 1.45, 1.45], { glow: T });
      for (let i = 0; i < 3; i++) b.add(geo.box, xf({ p: [s * (0.08 + i * 0.14), -0.24 + (i % 2) * 0.09, 1.1 - i * 0.05], r: [0, 0, s * (i % 2 ? -0.7 : 0.7)], s: [0.16, 0.06, 0.06] }), [1.45, 1.45, 1.45], { glow: T });
    }
  },
  frog(b) {
    for (const s of [-1, 1]) {
      b.add(geo.ico1, xf({ p: [s * 0.5, 0.84, 0.3], s: 0.36 }), EAR, { glow: T });
      b.add(geo.ico0, xf({ p: [s * 0.5, 0.86, 0.5], s: 0.24 }), CREAM, { glow: L });
      b.add(geo.box, xf({ p: [s * 0.5, 0.86, 0.72], s: [0.26, 0.09, 0.08] }), INK, { glow: L });
      b.add(geo.octa, xf({ p: at(s * 0.14, 0.16, 0.02), s: [0.06, 0.07, 0.04] }), INK, { glow: L });
      b.add(geo.octa, xf({ p: at(s * 0.68, -0.16, 0.0), r: [0, s * 0.7, 0], s: [0.16, 0.13, 0.06] }), ROSE, { glow: L });
    }
    b.add(geo.ico1, xf({ p: [0, -0.42, 0.5], s: [0.7, 0.42, 0.52] }), CREAM, { glow: L, jitter: 0.04 });
    b.add(geo.box, xf({ p: [0, -0.16, 0.99], s: [1.0, 0.07, 0.1] }), INK, { glow: L });
  },
  dragon(b) {
    for (const s of [-1, 1]) for (const [y, l, ln] of [[0.9, 0.95, 0.55], [0.5, 0.55, 1.1]])
      b.add(geo.cone4, xf({ p: [s * (0.5 + (ln - 0.5) * 0.6), y, -0.2], r: [0, 0, -s * ln], s: [0.16, l, 0.16] }), EAR, { glow: T });
    snout(b, { len: 0.7, w: 0.44, color: [0.95, 0.9, 0.7] }); eyes(b, { h: 0.18, w: 0.28, tilt: 0.55, brow: 0.45 }); fangs(b, { x: 0.24, y: -0.58, z: 1.04, h: 0.22 });
  },
  bat(b) {
    ears(b, { len: 1.15, w: 0.55, x: 0.72, y: 0.92, lean: 0.55 });
    snout(b, { len: 0.1, w: 0.27, nose: ROSE }); eyes(b, { w: 0.22, h: 0.24, tilt: 0.3 }); fangs(b, { y: -0.52, z: 0.98, h: 0.26 });
  },
  orb() {},
};
export const SPECIES_NAMES = Object.keys(SPECIES);

const cache = {};
export function critterGeometry(kind) {
  if (!cache[kind]) {
    const b = new Builder(mulberry32(7));
    // skull: the exact hitbox. 1.012 cancels the inset of the facets so the drawn
    // silhouette averages out to the true radius.
    b.add(kind === 'orb' ? new THREE.IcosahedronGeometry(1, 3) : geo.ico2, xf({ s: kind === 'orb' ? 1.004 : 1.012 }), [1, 1, 1], { glow: T, jitter: kind === 'orb' ? 0 : 0.05 });
    SPECIES[kind](b);
    cache[kind] = b.build();
  }
  return cache[kind];
}

export function critterMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTint: { value: new THREE.Color(1, 0.7, 0.1) }, uHit: { value: 0 }, uHurt: { value: 0 } },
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
      uniform vec3 uTint; uniform float uHit, uHurt; varying vec4 vCol; varying float vL; varying vec3 vP, vN;
      ${TEXEL_GLSL}
      void main(){
        vec3 tint = mix(uTint, vec3(1.0, 0.16, 0.12), uHurt * 0.75);
        // fur texture, held to a narrow brightness range so the silhouette stays one solid shape
        vec3 c = vCol.rgb * mix(vec3(1.0), tint, vCol.a) * vL * mix(1.0, texel(vP, vN, 7.0, 1.0), 0.42 * vCol.a);
        gl_FragColor = vec4(mix(c, vec3(1.0), uHit * 0.65), 1.0);
      }`,
  });
}
