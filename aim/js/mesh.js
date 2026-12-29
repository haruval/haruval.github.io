// Tiny low-poly toolkit: merges flat-shaded, vertex-coloured primitives into one geometry.
import * as THREE from '../vendor/three.min.js';

const _c = new THREE.Color(), _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();

export function hexRgb(hex) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}

export function xf({ p = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) {
  _e.set(r[0], r[1], r[2]);
  return new THREE.Matrix4().compose(
    new THREE.Vector3(...p), _q.setFromEuler(_e).clone(),
    Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
}

export class Builder {
  constructor(rng = Math.random) { this.pos = []; this.col = []; this.rng = rng; this.root = null; }

  /** tone jitter per face gives the hand-painted facet look; `warp` displaces vertices. */
  add(geo, matrix, color, { glow = 0, jitter = 0, warp = 0 } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position;
    const [r0, g0, b0] = Array.isArray(color) ? color : hexRgb(color);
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
    }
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
      uTexel: { value: 1.6 }, uFur: { value: 0 },
    },
    vertexShader: /* glsl */`
      attribute vec4 aCol;
      uniform vec3 uSun, uKey; uniform float uAmb, uSnap, uFogDensity, uTime;
      varying vec3 vCol, vP, vN; varying float vFog, vGlow;
      void main(){
        vP = position; vN = normal; vGlow = aCol.a;
        vec3 n = normalize(mat3(modelMatrix) * normal);
        float l = max(dot(n, uSun), 0.0) * 0.8 + max(dot(n, vec3(-0.6, 0.1, 0.5)), 0.0) * 0.25;
        l = uAmb + l;
        float pulse = 0.95 + 0.05 * sin(uTime * 2.3 + position.x * 0.7 + position.z);
        vCol = mix(aCol.rgb * l * uKey, aCol.rgb * pulse, aCol.a);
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
