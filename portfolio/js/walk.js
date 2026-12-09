import * as THREE from '/portfolio/vendor/three/three.module.js';
import { makeStraightFrame, makeArcFrame } from '/fun/forest/js/builders.js';
import { makeRng } from '/fun/forest/js/utils.js';
import { createForest } from './spring.js';
import { season } from './seasons.js';

export function mountWalk({ canvas, seed, paused, onFrame }) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const rng = makeRng(seed);
    const camera = new THREE.PerspectiveCamera(rng.range(57, 69), 1, .08, 65);
    const scene = new THREE.Scene();
    const style = season(seed);
    const forest = createForest(scene, seed, style);
    const viewDistance = Math.max(36, 2.25 / style.fog);
    const eye = rng.range(1.45, 1.85);
    const pieces = [];
    const target = new THREE.Vector2();
    const look = new THREE.Vector2();
    const ahead = new THREE.Vector3();
    let turn = rng.sign();
    let index = 0;
    let elapsed = 0;
    let distance = 0;
    let last = 0;
    let request;

    // The frame's right vector also gives the tangent and exit heading.
    // Place the next stretch in the previous one's local coordinate system.
    function extend() {
        const previous = pieces.at(-1);
        const curve = index === 1 || (index > 1 && (!previous.curve || rng.chance(.5)));
        const frame = curve
            ? makeArcFrame(rng.range(15, 24), turn, rng.range(.54, 1.04))
            : makeStraightFrame(index === 0 ? rng.range(6.3, 13.5) : rng.range(6, 15));
        if (curve) turn *= -1;
        const start = previous?.end ?? -6;
        const piece = forest.makeChunk(frame, ++index, start);
        const group = piece.group;
        if (previous) {
            const exit = previous.frame.at(previous.frame.len);
            group.position.set(exit.x, 0, exit.z).applyQuaternion(previous.group.quaternion).add(previous.group.position);
            group.rotation.y = previous.group.rotation.y - Math.atan2(exit.rz, exit.rx);
        } else {
            group.position.z = 6;
        }
        pieces.push({ ...piece, frame, curve, start, end: start + frame.len });
        scene.add(group);
    }

    function sample(s, point, sideways) {
        const piece = pieces.find(p => s <= p.end);
        const f = piece.frame.at(s - piece.start);
        point.set(f.x + sideways * f.rx, eye + forest.elevation(s), f.z + sideways * f.rz);
        point.applyQuaternion(piece.group.quaternion).add(piece.group.position);
    }

    function draw(dt) {
        elapsed += dt;
        distance += dt * .52;
        while (!pieces.length || pieces.at(-1).end < distance + viewDistance) extend();
        if (pieces[0].end < distance - 10) {
            const old = pieces.shift();
            scene.remove(old.group);
            old.dispose();
        }
        look.lerp(target, 1 - Math.exp(-dt * 3));
        sample(distance, camera.position, .045 * Math.sin(elapsed * .8));
        sample(distance + 5, ahead, look.x);
        camera.position.y += Math.sin(elapsed * 1.6) * .02;
        ahead.y += look.y - .08;
        camera.lookAt(ahead);
        forest.update(elapsed, camera);
        renderer.render(scene, camera);
        onFrame?.(canvas, dt === 0);
    }

    function animate(now) {
        const dt = Math.min((now - last) / 1000, .06);
        last = now;
        draw(dt);
        request = requestAnimationFrame(animate);
    }

    function sync() {
        cancelAnimationFrame(request);
        if (paused || document.hidden) return;
        last = performance.now();
        request = requestAnimationFrame(animate);
    }

    function resize() {
        const { clientWidth: width, clientHeight: height } = canvas;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35, Math.sqrt(2400000 / (width * height))));
        renderer.setSize(width, height, false);
        draw(0);
    }

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pagehide', onHide);
    function onHide(event) {
        if (!event.persisted) dispose();
    }

    function dispose() {
        window.removeEventListener('pagehide', onHide);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', sync);
        cancelAnimationFrame(request);
        for (const piece of pieces) piece.dispose();
        forest.dispose();
        renderer.dispose();
    }
    sync();
    return {
        biome: style.kind,
        evening: style.evening,
        dispose,
        lookAt: (x, y) => target.set(x, y),
        setPaused(value) {
            paused = value;
            sync();
        },
    };
}
