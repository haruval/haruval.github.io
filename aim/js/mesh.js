// Tiny low-poly toolkit: merges flat-shaded, vertex-coloured primitives into one geometry.
import * as THREE from '../vendor/three.min.js';

const _c = new THREE.Color(), _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();

export function hexRgb(hex) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}

export const mix = (a, b, t) => { const p = Array.isArray(a) ? a : hexRgb(a), q = Array.isArray(b) ? b : hexRgb(b); return p.map((v, i) => v + (q[i] - v) * t); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };

export function xf({ p = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) {
  _e.set(r[0], r[1], r[2]);
  return new THREE.Matrix4().compose(
    new THREE.Vector3(...p), _q.setFromEuler(_e).clone(),
    Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
}

export class Builder {
  constructor(rng = Math.random) { this.pos = []; this.col = []; this.rng = rng; this.root = null; }

  /** tone jitter per face gives the hand-painted facet look; `warp` displaces vertices. `color` may be a function of the face centre. */
  add(geo, matrix, color, { glow = 0, jitter = 0, warp = 0 } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position;
    const pick = typeof color === 'function' ? color : null;
    let [r0, g0, b0] = pick ? [1, 1, 1] : Array.isArray(color) ? color : hexRgb(color);
    const seen = new Map();
    const off = (x, y, z) => {
      const k = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
      if (!seen.has(k)) seen.set(k, [(this.rng() - 0.5) * warp, (this.rng() - 0.5) * warp, (this.rng() - 0.5) * warp]);
      return seen.get(k);
    };
    _m.copy(matrix); if (this.root) _m.premultiply(this.root);
    for (let i = 0; i < p.count; i += 3) {
      const j = 1 + (this.rng() - 0.5) * 2 * jitter;
      for (let k = 0; k < 3; k++) {
        _v.fromBufferAttribute(p, i + k);
        if (warp) { const o = off(_v.x, _v.y, _v.z); _v.x += o[0]; _v.y += o[1]; _v.z += o[2]; }
        _v.applyMatrix4(_m);
        this.pos.push(_v.x, _v.y, _v.z);
        this.col.push(r0 * j, g0 * j, b0 * j, glow);
      }
      if (pick) {
        const q = this.pos.slice(-9), c = pick((q[0] + q[3] + q[6]) / 3, (q[1] + q[4] + q[7]) / 3, (q[2] + q[5] + q[8]) / 3), [r, g1, b] = Array.isArray(c) ? c : hexRgb(c), o = this.col.length - 12;
        for (let k = 0; k < 3; k++) { this.col[o + k * 4] = r * j; this.col[o + k * 4 + 1] = g1 * j; this.col[o + k * 4 + 2] = b * j; }
      }
    }
    return this;
  }

  quad(a, b, c, d, color, glow = 0, jitter = 0) {
    const base = Array.isArray(color) ? color : hexRgb(color), tone = () => { const j = 1 + (this.rng() - 0.5) * 2 * jitter; return base.map((v) => v * j); };
    return this.tri(a, b, c, tone(), glow).tri(a, c, d, tone(), glow);
  }

  /**
   * A limb, a lock of hair, a tail: few-sided tube through `pts` ([x, y, z, radius]). `flat` > 1
   * squashes it along `n`. A radius of 0 closes to a point. `color` may be a function of (t along, side).
   */
  tube(pts, color, { sides = 6, flat = 1, n = null, turn = 0, jitter = 0.1, warp = 0, glow = 0 } = {}) {
    const N = pts.length, rings = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const u = n || (Math.abs(t[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0]), d = u[0] * t[0] + u[1] * t[1] + u[2] * t[2], e = unit(u.map((v, j) => v - t[j] * d)), f = cross(t, e);
      return Array.from({ length: sides }, (_, s) => { const q = (s / sides) * 6.28318 + turn, c = Math.cos(q) / flat, w = Math.sin(q); return [0, 1, 2].map((j) => p[j] + (e[j] * c + f[j] * w) * p[3] + (p[3] ? (this.rng() - 0.5) * warp : 0)); });
    });
    for (let i = 1; i < N; i++) for (let s = 0; s < sides; s++) {
      const q = (s + 1) % sides, col = typeof color === 'function' ? color((i - 0.5) / (N - 1), s) : color, A = rings[i - 1], B = rings[i];
      if (!pts[i][3]) this.quad(A[s], A[q], B[s], B[s], col, glow, jitter); else if (!pts[i - 1][3]) this.quad(A[s], B[q], B[s], B[s], col, glow, jitter);
      else this.quad(A[s], A[q], B[q], B[s], col, glow, jitter);
    }
    return this;
  }

  /** Cloth and straps: a grid of points at(angle, row), seen from both sides. The inside takes `lining`. */
  cloth(at, { from = 0, to = 6.28318, cols = 16, rows = 1, color, lining = color, jitter = 0.09 }) {
    const P = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => at(from + (to - from) * i / cols, j, i)));
    for (let j = 1; j <= rows; j++) for (let i = 1; i <= cols; i++) {
      const a = P[j - 1][i - 1], b = P[j][i - 1], c = P[j][i], d = P[j - 1][i];
      this.quad(a, b, c, d, color, 0, jitter); if (lining) this.quad(a, d, c, b, lining, 0, jitter);
    }
    return this;
  }

  /** A flat shape in the xy plane of `matrix`, fanned from its first point. */
  poly(pts, matrix, color, { glow = 0, z = 0 } = {}) {
    const w = pts.map(([x, y]) => new THREE.Vector3(x, y, z).applyMatrix4(matrix).toArray());
    for (let i = 2; i < w.length; i++) this.tri(w[0], w[i - 1], w[i], color, glow);
    return this;
  }

  /** A convex side view, [z, y, half width] per corner, mirrored across x = 0: gun parts, blades. */
  prism(side, color, { glow = 0, jitter = 0 } = {}) {
    const P = side.reduce((a, [z, y], i) => { const [z2, y2] = side[(i + 1) % side.length]; return a + z2 * y - z * y2; }, 0) > 0 ? side : [...side].reverse(), R = P.map(([z, y, w]) => [w, y, z]), L = P.map(([z, y, w]) => [-w, y, z]);
    for (let i = 2; i < P.length; i++) { this.tri(R[0], R[i - 1], R[i], color, glow); this.tri(L[0], L[i], L[i - 1], color, glow); }
    P.forEach((_, i) => { const k = (i + 1) % P.length; this.quad(R[i], L[i], L[k], R[k], color, glow, jitter); });
    return this;
  }

  /** raw triangle */
  tri(a, b, c, color, glow = 0) {
    const [r, g, bl] = Array.isArray(color) ? color : hexRgb(color);
    for (const v of [a, b, c]) {
      _v.set(...v); if (this.root) _v.applyMatrix4(this.root);
      this.pos.push(_v.x, _v.y, _v.z); this.col.push(r, g, bl, glow);
    }
    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('aCol', new THREE.Float32BufferAttribute(this.col, 4));
    g.computeVertexNormals(); // non-indexed, so this is one normal per face
    return g;
  }
}

export const geo = {
  box: new THREE.BoxGeometry(1, 1, 1),
  ico0: new THREE.IcosahedronGeometry(1, 0),
  ico1: new THREE.IcosahedronGeometry(1, 1),
  ico2: new THREE.IcosahedronGeometry(1, 2),
  octa: new THREE.OctahedronGeometry(1, 0),
  tetra: new THREE.TetrahedronGeometry(1, 0),
  dodeca: new THREE.DodecahedronGeometry(1, 0),
  cone3: new THREE.ConeGeometry(1, 1, 3),
  cone4: new THREE.ConeGeometry(1, 1, 4),
  cone6: new THREE.ConeGeometry(1, 1, 6),
  cyl5: new THREE.CylinderGeometry(1, 1, 1, 5),
  cyl6: new THREE.CylinderGeometry(1, 1, 1, 6),
  cyl8: new THREE.CylinderGeometry(1, 1, 1, 8),
  taper6: new THREE.CylinderGeometry(0.7, 1, 1, 6),
  taper5: new THREE.CylinderGeometry(0.75, 1, 1, 5),
};

// Procedural stand-in for 64px textures: chunky world-locked texels, projected along the
// face's dominant axis. uFur stretches them into hair. Fades out where texels go sub-pixel.
export const TEXEL_GLSL = /* glsl */`
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float texel(vec3 p, vec3 n, float d, float fur){
    vec3 a = abs(n);
    vec2 q = (a.x > a.y && a.x > a.z ? p.zy : a.y > a.z ? p.xz : p.xy) * d;
    vec2 fw = fwidth(q); float vis = clamp(1.6 - 1.4 * max(fw.x, fw.y), 0.0, 1.0);
    vec2 c = floor(q);
    float fine = h21(c), coarse = h21(floor(q * 0.25) + 7.0);
    float hair = h21(vec2(c.x + floor(c.y * 0.34) * 0.0, floor(q.y * 0.22 + h21(vec2(c.x, 3.0)) * 3.0)));
    float k = mix(0.72 + 0.30 * fine + 0.20 * coarse, 0.66 + 0.62 * hair, fur);
    return mix(1.0, k, vis);
  }`;

// Everything is authored and lit directly in display (sRGB) space, the way a PS1 would.
export function retroMaterial(extra = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uFog: { value: new THREE.Color(0x120206) }, uFogDensity: { value: 0.012 },
      uSun: { value: new THREE.Vector3(0.35, 0.8, 0.5).normalize() },
      uKey: { value: new THREE.Color(1, 1, 1) }, uAmb: { value: 0.45 },
      uSnap: { value: 0 }, uTime: { value: 0 }, uDim: { value: 1 },
      uTexel: { value: 1.6 }, uFur: { value: 0 }, uBack: { value: 0 },
    },
    vertexShader: /* glsl */`
      attribute vec4 aCol;
      uniform vec3 uSun, uKey; uniform float uAmb, uSnap, uFogDensity, uTime, uBack;
      varying vec3 vCol, vP, vN; varying float vFog, vGlow;
      void main(){
        vP = position; vN = normal; vGlow = aCol.a;
        vec3 n = normalize(mat3(modelMatrix) * normal);
        float l = max(dot(n, uSun), 0.0) * 0.8 + max(dot(n, vec3(-0.6, 0.1, 0.5)), 0.0) * 0.25;
        l = uAmb + l;
        float pulse = 0.95 + 0.05 * sin(uTime * 2.3 + position.x * 0.7 + position.z);
        vec3 fire = vec3(1.0, 0.34, 0.12) * uBack * (max(dot(n, vec3(-0.80, 0.30, -0.52)), 0.0) + max(dot(n, vec3(0.80, 0.30, -0.52)), 0.0)); // the sky behind
        vCol = mix(aCol.rgb * l * uKey + fire * (0.25 + aCol.rgb), aCol.rgb * pulse, aCol.a);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float d = length(mv.xyz) * uFogDensity;
        vFog = (1.0 - exp(-d * d)) * (1.0 - 0.55 * aCol.a);
        vec4 p = projectionMatrix * mv;
        if (uSnap > 0.0 && p.w > 0.1) { p.xy = floor(p.xy / p.w * uSnap + 0.5) / uSnap * p.w; }
        gl_Position = p;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uFog; uniform float uDim, uTexel, uFur; varying vec3 vCol, vP, vN; varying float vFog, vGlow;
      ${TEXEL_GLSL}
      void main(){
        float k = texel(vP, vN, uTexel, uFur);
        gl_FragColor = vec4(mix(vCol * mix(k, 1.0, vGlow), uFog, vFog) * uDim, 1.0);
      }`,
    ...extra,
  });
}

// The bundled three.js is trimmed down and does not export Texture, but render targets carry one.
const Texture = new THREE.WebGLRenderTarget(1, 1).texture.constructor;
/**
 * Pixel art from canvas 2D: (0, 0) is the centre, y points up, the edges are at +-half. Every texel ends
 * up solid, empty or one-third shade (soft edges turn into dither), and it is magnified unfiltered.
 */
export function pixelPaint(size, half, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true }); g.translate(size / 2, size / 2); g.scale(size / 2 / half, -size / 2 / half); g.lineCap = g.lineJoin = 'round'; draw(g);
  const im = g.getImageData(0, 0, size, size), d = im.data, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let i = 0; i < d.length; i += 4) { const n = i / 4, t = (B[(n % size & 3) + (Math.floor(n / size) & 3) * 4] + 0.5) / 16; const a = d[i + 3] / 255; d[i + 3] = a > 0.28 && a < 0.42 ? 87 : a > 0.25 + t * 0.5 ? 255 : 0; for (let j = 0; j < 3; j++) d[i + j] = Math.round(d[i + j] / 17) * 17; }
  g.putImageData(im, 0, 0);
  const t = new Texture(c);
  t.magFilter = 1003; t.minFilter = 1008; t.generateMipmaps = true; t.premultiplyAlpha = true; t.needsUpdate = true; // nearest up close, smooth far away
  return t;
}
