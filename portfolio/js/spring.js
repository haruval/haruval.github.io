import * as THREE from '/portfolio/vendor/three/three.module.js';
import { makeRng, hashSeed } from '/fun/forest/js/utils.js';
import { growTree } from './trees.js';
import { atmosphere } from './atmosphere.js';
import { populateMeadow } from './meadow.js';
import { layTrail } from './trail.js';

// Paint a spray of flowers once, then instance it around the branch tips.
// Opaque cutouts allow the depth buffer to sort the overlapping sprays.
function foliage(rng, style) {
    const shades = style.leaves.map(hex => new THREE.Color(hex));
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    for (let i = 0; i < 125; i++) {
        const a = rng.range(0, Math.PI * 2);
        const r = Math.sqrt(rng.next()) * 96;
        const x = 128 + Math.cos(a) * r;
        const y = 128 + Math.sin(a) * r;
        const light = rng.range(-.25, .25) + (256 - y) / 256;
        const base = shades[0].clone().lerp(shades[1], Math.min(1, light * 1.6));
        const palette = [0, .22, .52].map(v => base.clone().lerp(shades[2], Math.max(0, v + light - .7)).getStyle());
        for (let j = 0; j < 56; j++) {
            const dx = rng.range(-1, 1);
            const dy = rng.range(-1, 1) * Math.sqrt(1 - dx * dx);
            ctx.fillStyle = palette[dy > .4 ? 0 : rng.int(0, 2)];
            ctx.beginPath();
            ctx.ellipse(x + dx * 27, y + dy * 22, rng.range(2, 7), rng.range(1.5, 4), rng.range(-2, 2), 0, Math.PI * 2);
            ctx.fill();
        }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function terrainMaterial() {
    const material = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true });
    material.onBeforeCompile = shader => {
        shader.vertexShader = 'varying vec3 world;\n' + shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nworld = (modelMatrix * vec4(position, 1.)).xyz;'
        );
        shader.fragmentShader = `
            varying vec3 world;
            float hash(vec2 p) {
                vec3 v = fract(p.xyx * vec3(.1031, .103, .0973));
                v += dot(v, v.yzx + 33.33);
                return fract((v.x + v.y) * v.z);
            }
            float noise(vec2 p) {
                vec2 f = fract(p);
                vec2 i = floor(p);
                f = f * f * (3. - 2. * f);
                return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
                           mix(hash(i + vec2(0,1)), hash(i + 1.), f.x), f.y);
            }
        ` + shader.fragmentShader.replace('#include <color_fragment>', `
            #include <color_fragment>
            vec2 p = world.xz + world.y * vec2(.8, .3);
            float patches = noise(p * .85) * .55 + noise(p * 3.) * .28 + noise(p * 11.) * .17;
            float sun = smoothstep(.45, .55, patches);
            float grain = noise(p * 48.) - .5;
            diffuseColor.rgb *= mix(vec3(.79, .77, .92), vec3(1.12, 1.08, 1.), sun) + grain * .19;
        `);
    };
    return material;
}

export function createForest(scene, seed, style) {
    const rng = makeRng(hashSeed(seed, 39));
    const light = atmosphere(scene, style, rng);
    const soil = terrainMaterial();
    const wind = { value: 0 };
    const map = foliage(rng, style);
    const flowers = new THREE.MeshBasicMaterial({
        map, alphaTest: .48, color: style.evening ? 0xc6a6d3 : 0xffffff
    });
    flowers.onBeforeCompile = shader => {
        shader.uniforms.time = wind;
        shader.vertexShader = 'uniform float time;\n' + shader.vertexShader.replace('#include <project_vertex>', `
            vec4 mvPosition = modelViewMatrix * instanceMatrix[3];
            mvPosition.xy += mat2(instanceMatrix) * transformed.xy;
            mvPosition.x += .065 * sin(time + instanceMatrix[3].x * .7 + instanceMatrix[3].z);
            gl_Position = projectionMatrix * mvPosition;
        `);
    };
    const card = new THREE.PlaneGeometry();
    const dummy = new THREE.Object3D();

    function update(t, camera) {
        wind.value = t * (1 + Math.abs(style.wind));
        light.update(t, camera);
    }

    // Elevation is continuous in arc length, including at the seams where
    // the trail switches from a straight to a turn. The banks rise separately.
    function elevation(s, d = 0) {
        const phase = style.phase;
        const grade = Math.sin(s * .19 + phase) * .68 + Math.sin(s * .082 - phase) * 1.24;
        const bank = Math.max(0, Math.abs(d) - style.pathWidth);
        const rise = .33 + .22 * Math.sin(s * .31 + d * .39 + phase) + .16 * Math.cos(s * .09 - d * .55);
        return style.slope * (grade + bank * rise);
    }

    function makeChunk(frame, index, start) {
        const random = makeRng(hashSeed(seed, index));
        const group = new THREE.Group();
        const positions = [], colors = [], sprays = [];
        const tint = new THREE.Color();
        const exit = frame.at(frame.len);
        const radius = exit.rx === 1 ? 0 : exit.x / (1 - exit.rx);

        function height(x, z) {
            if (!radius) return elevation(start - z, x);
            const t = radius * Math.atan2(-z / radius, 1 - x / radius);
            const d = radius - Math.sign(radius) * Math.hypot(x - radius, z);
            return elevation(start + t, d);
        }

        function triangle(a, b, c, color) {
            positions.push(...a, ...b, ...c);
            tint.set(color);
            for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b);
        }

        const width = style.pathWidth;
        const steps = Math.ceil(frame.len * 3);
        let previous;
        for (let i = 0; i <= steps; i++) {
            const t = frame.len * i / steps;
            const f = frame.at(t);
            const edge = () => width + (i === 0 || i === steps ? 0 : random.range(-.12, .12));
            const row = [-13,-10,-8,-6,-5,-4,-3,-2,-edge(),0,edge(),2,3,4,5,6,8,10,13].map(d =>
                [f.x + f.rx * d, elevation(start + t, d), f.z + f.rz * d]
            );
            if (previous) {
                for (let j = 1; j < row.length; j++) {
                    const color = j === 9 || j === 10 ? style.trail : style.grass;
                    triangle(previous[j-1], previous[j], row[j-1], color);
                    triangle(row[j-1], previous[j], row[j], color);
                }
            }
            previous = row;
        }

        const groundVertices = positions.length;
        layTrail(frame, style, makeRng(hashSeed(seed, -index)), triangle);
        populateMeadow(frame, random, triangle, style);
        for (let i = groundVertices; i < positions.length; i += 3) {
            positions[i + 1] += height(positions[i], positions[i + 2]);
        }
        for (const side of [-1, 1]) {
            const spacing = (style.kind === 'birch' ? .71 : 1) / style.density;
            for (let row = 0; row < 3; row++) {
                for (let t = random.range(.45, 2.65); t < frame.len; t += spacing * random.range(2.8, 5.4)) {
                    const f = frame.at(t);
                    const opening = Math.sin((start + t) * .22 + style.phase);
                    if (side === style.clearingSide && row < 2 && opening > .68 && random.chance(.82)) continue;
                    const d = side * (width + random.range(.92, 2.5) + row * 3.45);
                    const base = elevation(start + t, d);
                    const begin = positions.length;
                    const first = sprays.length;
                    const size = random.range(.76, 1.37) * (row === 0 ? 1 : random.range(.72, 1.3));
                    const species = row && random.chance(style.mixture) ? style.companion : style.kind;
                    growTree(f.x + f.rx * d, f.z + f.rz * d, size, species, random, triangle, sprays, style);
                    for (let i = begin + 1; i < positions.length; i += 3) positions[i] += base;
                    for (let i = first; i < sprays.length; i++) sprays[i].center.y += base;
                }
            }
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geometry.computeVertexNormals();
        const grove = new THREE.Mesh(geometry, soil);
        grove.castShadow = grove.receiveShadow = true;
        group.add(grove);
        const crown = new THREE.InstancedMesh(card, flowers, sprays.length);
        sprays.forEach(({ center, radius, aspect, angle, tint: color }, i) => {
            dummy.position.copy(center);
            dummy.rotation.set(0, 0, angle);
            dummy.scale.set(radius * aspect, radius, 1);
            dummy.updateMatrix();
            crown.setMatrixAt(i, dummy.matrix);
            crown.setColorAt(i, tint.set(color));
        });
        if (sprays.length) group.add(crown);
        return {
            group,
            dispose() {
                geometry.dispose();
                crown.dispose();
            }
        };
    }

    function dispose() {
        light.dispose();
        for (const resource of [soil, map, flowers, card]) resource.dispose();
    }
    return { makeChunk, update, dispose, elevation };
}
