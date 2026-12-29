// Renderer. Two passes per frame:
//   1. arena, gore, mascot and viewmodel into a low-res buffer, then dithered and upscaled (the crunchy bit)
//   2. targets, at native resolution with MSAA, on top (the bit you aim at)
import * as THREE from '../vendor/three.min.js';
import { VFOV, ASPECT } from './aim.js';
import { buildArena } from './arena.js';
import { buildViewmodel, buildFx } from './viewmodel.js';
import { critterGeometry, critterFor } from './critters.js';
import { buildMascot } from './mascot.js';
import { hexRgb } from './mesh.js';

export class Engine {
  constructor(canvas, settings) {
    this.canvas = canvas; this.settings = settings;
    const attrs = { antialias: true, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance', desynchronized: !!settings.lowLatency };
    const gl = canvas.getContext('webgl2', attrs);
    if (!gl) throw new Error('WebGL2 is not available in this browser');
    this.gl = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true });
    this.gl.autoClear = false;
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace; // shaders already write display values
    this.gl.toneMapping = THREE.NoToneMapping;

    this.camera = new THREE.PerspectiveCamera(VFOV, ASPECT, 0.05, 900);
    this.camera.rotation.order = 'YXZ';
    this.vmCamera = new THREE.PerspectiveCamera(50, ASPECT, 0.01, 10);
    this.menuCamera = new THREE.PerspectiveCamera(30, ASPECT, 0.1, 30);
    this.back = new THREE.Scene(); this.front = new THREE.Scene(); this.vmScene = new THREE.Scene(); this.menuScene = new THREE.Scene();
    this.vm = buildViewmodel(); this.vmScene.add(this.vm.group);
    this.fx = buildFx(); this.back.add(this.fx.mesh);
    this.arena = null; this.pool = []; this.time = 0;

    this.post = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { tMap: { value: null }, uRes: { value: new THREE.Vector2() }, uLevels: { value: 24 }, uDither: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */`
        uniform sampler2D tMap; uniform vec2 uRes; uniform float uLevels, uDither; varying vec2 vUv;
        float bayer(ivec2 p){ int x = p.x & 3, d = x ^ (p.y & 3); return (float(((d & 1) << 3) | ((p.y & 1) << 2) | (d & 2) | ((p.y & 2) >> 1)) + 0.5) / 16.0 - 0.5; }
        void main(){
          vec3 c = texture2D(tMap, vUv).rgb;
          if (uDither > 0.0) c = floor(c * uLevels + bayer(ivec2(vUv * uRes)) + 0.5) / uLevels;
          vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.55;
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    this.quadScene = new THREE.Scene(); this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const quad = new THREE.Mesh(tri, this.post); quad.frustumCulled = false; this.quadScene.add(quad);
    this.rt = new THREE.WebGLRenderTarget(16, 16, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
    this.post.uniforms.tMap.value = this.rt.texture;
  }

  resize(cssW, cssH) {
    const s = this.settings, dpr = (window.devicePixelRatio || 1) * s.renderScale;
    this.gl.setPixelRatio(dpr); this.gl.setSize(cssW, cssH, false);
    this.w = Math.round(cssW * dpr); this.h = Math.round(cssH * dpr);
    // The vertical FOV never changes, so 16:9 always gives exactly 103 degrees across.
    this.camera.fov = VFOV; this.camera.aspect = cssW / cssH; this.camera.updateProjectionMatrix();
    this.vmCamera.aspect = cssW / cssH; this.vmCamera.updateProjectionMatrix();
    // the mascot stands in the right half of the window, whatever its shape
    const a = cssW / cssH, half = Math.tan(this.menuCamera.fov * Math.PI / 360) * 9.4; this.menuCamera.aspect = a; this.menuCamera.updateProjectionMatrix(); this.menuCamera.position.set(-half * a * 0.415, 1.09, 9.4);
    const k = Math.max(1, s.pixelSize * (this.h / 1080));
    const rw = Math.max(2, Math.round(this.w / k)), rh = Math.max(2, Math.round(this.h / k));
    this.rt.setSize(rw, rh); this.post.uniforms.uRes.value.set(rw, rh);
    this.post.uniforms.uDither.value = s.pixelSize > 1 ? 1 : 0;
  }

  setMenu(on) {
    this.menu = on;
    if (on) {
      this.setArena('Clicking', { floor: -7, menu: true, az: 60 });
      if (!this.mascot) { this.mascot = buildMascot(); this.menuScene.add(this.mascot.group); }
    }
  }

  /** Small crunchy portrait of a critter, as a data URL. */
  thumb(kind, color, size = 72) {
    const key = kind + color; this.thumbs ||= {};
    if (this.thumbs[key]) return this.thumbs[key];
    const rt = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50), mat = critterFor(kind, 'thumb');
    mat.uniforms.uTint.value.setRGB(...hexRgb(color));
    const m = new THREE.Mesh(critterGeometry(kind), mat);
    const box = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox), top = box.max.y; // frame head and ears
    m.rotation.set(0.06, -0.36, 0); m.position.y = (1 - top) / 2; sc.add(m); cam.position.z = 1.95 * (Math.max(top, 1.4) + 1) + 0.5;
    const old = this.gl.getClearAlpha();
    this.gl.setClearColor(0x000000, 0); this.gl.setRenderTarget(rt); this.gl.clear(); this.gl.render(sc, cam);
    const px = new Uint8Array(size * size * 4);
    this.gl.readRenderTargetPixels(rt, 0, 0, size, size, px); this.gl.setRenderTarget(null); this.gl.setClearColor(0x000000, old);
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), im = g.createImageData(size, size);
    for (let y = 0; y < size; y++) im.data.set(px.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
    g.putImageData(im, 0, 0); rt.dispose();
    return (this.thumbs[key] = c.toDataURL());
  }

  setArena(category, spec) {
    if (this.arena) { this.back.remove(this.arena.group); this.arena.dispose(); }
    this.arena = buildArena(category, spec); this.back.add(this.arena.group);
    this.fx.clear();
  }

  setTargets(sim, species) {
    for (const m of this.pool) this.front.remove(m);
    this.pool = [];
    if (!sim) return;
    const kind = this.settings.targetStyle === 'orb' ? 'orb' : species, g = critterGeometry(kind);
    for (let i = 0; i < sim.targets.length; i++) {
      const m = new THREE.Mesh(g, critterFor(kind, i)); m.frustumCulled = false;
      m.material.uniforms.uTint.value.setRGB(...hexRgb(this.settings.targetColor));
      this.front.add(m); this.pool.push(m);
    }
  }

  syncTargets(sim) {
    const held = sim.spec.mode !== 'click';
    for (let i = 0; i < this.pool.length; i++) {
      const m = this.pool[i], T = sim.targets[i], u = m.material.uniforms;
      m.visible = T.alive;
      if (!T.alive) continue;
      m.position.set(T.x, T.y, T.z); m.scale.setScalar(T.r); m.lookAt(0, 0, 0);
      const recent = T.lastHit >= 0 && sim.t - T.lastHit < 0.05;
      u.uHit.value = held && recent ? 0.55 : Math.max(0, 1 - T.age / 0.07) * 0.5;
      u.uHurt.value = held && T.maxHp > 0 && sim.spec.mode === 'switch' ? 1 - T.hp / T.maxHp : 0;
    }
  }

  render(dt, view, opts = {}) {
    const s = this.settings, r = this.gl;
    this.time += dt;
    const snap = s.jitter && s.pixelSize > 1 ? this.rt.height * 0.34 : 0, lady = opts.menu && opts.mascot && this.camera.aspect > 1.05;
    if (opts.menu) {
      this.camera.rotation.set(0.02 + (opts.my || 0) * -0.02, Math.sin(this.time * 0.08) * 0.05 - (opts.mx || 0) * 0.03, 0);
      if (lady) { this.mascot.update(dt, this.time, opts.mx, opts.my); this.mascot.setSnap(snap); }
    } else this.camera.rotation.set(view.pitch * Math.PI / 180, -view.yaw * Math.PI / 180, 0);
    this.arena?.update(this.time, s.backdrop, snap);
    this.fx.update(dt);
    r.setRenderTarget(this.rt); r.clear();
    r.render(this.back, this.camera);
    if (lady) { r.clearDepth(); r.render(this.menuScene, this.menuCamera); }
    if (s.viewmodel !== 'off' && opts.viewmodel) {
      this.vm.update(dt, opts.dyaw || 0, opts.dpitch || 0, this.time, s.viewmodel === 'left');
      r.clearDepth(); r.render(this.vmScene, this.vmCamera);
    }
    r.setRenderTarget(null); r.clear();
    r.render(this.quadScene, this.quadCam);
    if (this.pool.length) { r.clearDepth(); r.render(this.front, this.camera); }
  }
}
