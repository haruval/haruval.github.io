import * as THREE from '/portfolio/vendor/three/three.module.js';

export function atmosphere(scene, style, rng) {
    scene.background = style.haze;
    scene.fog = new THREE.FogExp2(style.haze, style.fog);
    const ambient = new THREE.HemisphereLight(
        style.evening ? 0xb9b0ee : 0xfffaff, style.evening ? 0xba83ac : 0xe4c8cd, style.evening ? 1.85 : 2.45
    );
    const sun = new THREE.DirectionalLight(style.evening ? 0xffb689 : 0xffecd2, style.mist ? 1.1 : 2.3);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(1536);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: .1, far: 62 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = .025;
    sun.shadow.bias = -.0004;
    sun.shadow.autoUpdate = false;
    const direction = style.sun.clone().normalize();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(52, 32, 16), new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
            horizon: { value: style.haze }, zenith: { value: style.sky }, sun: { value: direction }
        },
        vertexShader: `
            varying vec3 ray;
            void main() {
                ray = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            }
        `,
        fragmentShader: `
            uniform vec3 horizon, zenith, sun;
            varying vec3 ray;
            void main() {
                vec3 d = normalize(ray);
                float light = max(0., dot(d, sun));
                vec3 color = mix(horizon, zenith, smoothstep(.015, .68, d.y));
                color += vec3(1.,.8,.53) * (.48 * pow(light, 18.) + 1.6 * pow(light, 540.));
                gl_FragColor = vec4(color, 1.);
                #include <colorspace_fragment>
            }
        `
    }));
    scene.add(sky, ambient, sun, sun.target);

    // A radial sprite gives each firefly a crisp core and a faint halo.
    const glow = style.glow && !style.snow;
    const stamp = document.createElement('canvas');
    stamp.width = stamp.height = 64;
    const ctx = stamp.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(glow ? .12 : .48, 'white');
    gradient.addColorStop(glow ? .2 : .8, 'rgba(255,255,255,.28)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    const texture = new THREE.CanvasTexture(stamp);
    const color = style.snow ? 0xffffff : glow ? 0xffef87 : style.leaves[1];
    const particles = new THREE.InstancedMesh(new THREE.PlaneGeometry(), new THREE.MeshBasicMaterial({
        map: texture, color, side: THREE.DoubleSide, transparent: true, depthWrite: false,
        blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending,
    }), style.snow ? 1350 : glow ? 230 : 480);
    particles.frustumCulled = false;
    scene.add(particles);
    const drift = Array.from({ length: particles.count }, () => ({
        x: rng.range(-12, 12), y: rng.range(0, 8), z: rng.range(-12, 12),
        speed: rng.range(.38, 1.05), scale: rng.range(.5, 1.4)
    }));
    const dummy = new THREE.Object3D();
    const wrap = x => x - 24 * Math.floor((x + 12) / 24);
    let shadowCenter;

    function update(t, camera) {
        sky.position.copy(camera.position);
        // Shadows stay fixed in world space between atlas updates.
        if (!shadowCenter || shadowCenter.distanceToSquared(camera.position) > 16) {
            shadowCenter = camera.position.clone();
            camera.getWorldDirection(sun.target.position).multiplyScalar(7).add(shadowCenter);
            sun.position.copy(sun.target.position).addScaledVector(direction, 28);
            sun.shadow.needsUpdate = true;
        }
        drift.forEach((p, i) => {
            const phase = t * p.speed + i;
            dummy.position.set(
                camera.position.x + wrap(p.x + t * style.wind + Math.sin(phase * 2) * .42 - camera.position.x),
                glow ? .42 + p.y * .46 + Math.sin(phase) * .44 : 8 - (p.y + t * p.speed) % 8,
                camera.position.z + wrap(p.z + Math.sin(phase) * .64 - camera.position.z)
            );
            if (glow || style.snow) {
                dummy.quaternion.copy(camera.quaternion);
                dummy.scale.setScalar(p.scale * (glow ? .18 + .13 * Math.sin(phase * 2) : .047));
            } else {
                dummy.rotation.set(phase * 3, phase * 2, phase);
                dummy.scale.set(.062 * p.scale, .11 * p.scale, 1);
            }
            dummy.updateMatrix();
            particles.setMatrixAt(i, dummy.matrix);
        });
        particles.instanceMatrix.needsUpdate = true;
    }
    function dispose() {
        sun.shadow.dispose();
        sky.geometry.dispose();
        sky.material.dispose();
        texture.dispose();
        particles.geometry.dispose();
        particles.material.dispose();
        particles.dispose();
    }
    return { update, dispose };
}
