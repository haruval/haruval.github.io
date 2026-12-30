// The target: a plain orb, or an upright capsule, whose surface is EXACTLY the hitbox at radius 1.
import * as THREE from '../vendor/three.min.js';

const shapes = {};
/** 1.004 cancels the inset of the facets, so the drawn silhouette averages out to the true radius. `tall` is height over width. */
export function orbGeometry(tall = 1) {
  if (shapes[tall]) return shapes[tall];
  if (tall <= 1) return (shapes[tall] = new THREE.IcosahedronGeometry(1.004, 3));
  // a ball pulled apart at the waist. An odd number of rows leaves no vertex on the equator, so the sides come out straight
  const g = new THREE.SphereGeometry(1.004, 24, 17), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sign(p.getY(i)) * (tall - 1));
  return (shapes[tall] = g);
}

function orbMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTint: { value: new THREE.Color(1, 0.7, 0.1) }, uHit: { value: 0 }, uHurt: { value: 0 } },
    vertexShader: /* glsl */`
      varying float vL;
      void main(){
        vec3 n = normalize(mat3(modelMatrix) * normal);
        float l = dot(n, normalize(vec3(-0.35, 0.75, 0.55)));
        // keep contrast low enough that the whole hitbox stays readable
        vL = 0.80 + 0.26 * floor(l * 3.0 + 0.5) / 3.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uTint; uniform float uHit, uHurt; varying float vL;
      void main(){
        vec3 c = mix(uTint, vec3(1.0, 0.16, 0.12), uHurt * 0.75) * vL;
        gl_FragColor = vec4(mix(c, vec3(1.0), uHit * 0.65), 1.0);
      }`,
  });
}

const mats = {};
/** One material per target slot, kept for good: disposing them would recompile the shader on every run. */
export const orbMaterialFor = (slot) => (mats[slot] ||= orbMaterial());
