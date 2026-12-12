import { MathUtils, Object3D, Vector2 } from '/portfolio/vendor/three/three.module.js';
import { createCrane } from './crane.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 820px), (max-height: 540px)');
const pointer = new Vector2();
const target = new Vector2();

window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    target.set(2 * event.clientX / innerWidth - 1, 2 * event.clientY / innerHeight - 1);
});
document.documentElement.addEventListener('pointerleave', () => target.set(0, 0));
window.addEventListener('blur', () => target.set(0, 0));

// A small CSS 3D renderer. Let the browser compose each object's local
// matrix with its parent's and the layout offsets. That keeps native links,
// selection, scrolling and hit testing on the same planes as the artwork.
const objects = new Map();
const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) objects.get(entry.target).visible = entry.isIntersecting;
}, { rootMargin: '100px' });

function float(element, pose, trigger) {
    const object = new Object3D();
    object.rotation.order = 'ZYX';
    let lift = 0;
    object.render = (time, dt, x, y, scale) => {
        const active = trigger?.matches(':hover, :focus-within');
        lift = reduced.matches ? 0 : MathUtils.damp(lift, active ? 1 : 0, 12, dt);
        pose(object, time, x, y, scale, lift);
        object.updateMatrix();
        element.style.transform = 'perspective(var(--distance, 1600px)) matrix3d(' +
            object.matrix.elements.join(',') + ')';
    };
    objects.set(element, object);
    visibility.observe(element);
}

const menu = document.querySelector('.forest-nav');
if (menu) {
    float(menu, (stack, t, x, y, s) => {
        stack.position.set(9 * x * s, (6 * y + 4 * Math.sin(t * 0.9)) * s, 0);
        stack.rotation.set((0.26 - y * 0.13) * s, (0.31 + x * 0.19) * s, -0.078 * s);
    });
    // Leave the anchor at rest within the stack so raising a tile never
    // moves its original hit area out from under the pointer.
    menu.querySelectorAll('a').forEach((link, i) => {
        float(link.querySelector('.tile'), (tile, t, x, y, s, lift) => {
            const wave = Math.sin(t * 1.22 - i * 0.7);
            // Counter some of the stack's pitch as the tile comes forward.
            tile.position.set(3 * wave * s, (2 * wave + 6 * lift) * s, (6 * wave + 32 * lift) * s);
            tile.rotation.set(-0.08 * lift * s, (0.025 * wave - 0.075 * lift) * s, 0.02 * lift * s);
        }, link);
    });
}

document.querySelectorAll('.main-name, .page-title, .tagline, .about-subtitle').forEach((element, i) => {
    float(element, (type, t, x, y, s) => {
        const depth = i === 0 ? 1 : 0.55;
        type.rotation.set((0.075 - 0.09 * y) * s, (-0.14 + x * 0.13) * s, -0.025 * s);
        type.position.set(x * 12 * depth * s, (y * 9 + Math.sin(t + i) * 4) * depth * s, 0);
    });
});

const crane = document.querySelector('.crane');
const fold = createCrane(crane);
float(crane, (bird, t, x, y, s) => {
    fold(t, x, y);
    bird.position.set(x * 20 * s, (y * 14 + 8 * Math.sin(t * 1.25)) * s, 0);
    bird.rotation.z = -0.09 + 0.05 * Math.sin(t * 0.9);
});

function button(element) {
    float(element, (panel, t, x, y, s, lift) => {
        panel.rotation.set(0.21 - y * 0.09, 0.21 + x * 0.09, -0.028 * s);
        panel.position.set(3 * x * s, (2 * Math.sin(t * 1.2) - 3 * lift) * s, 20 * lift);
    }, element);
}

function sheet(element, i) {
    float(element, (panel, t, x, y, s, lift) => {
        const wave = Math.sin(t * 0.85 + i * 1.7);
        const tilt = i % 2 === 0 ? -1 : 1;
        panel.position.set(5 * x * s, (wave * 4 + 5 * y - 4 * lift) * s, 15 * lift * s);
        panel.rotation.set(0.07 - y * 0.05 * s, 0.07 + x * 0.05 * s, tilt * 0.015 * s);
    }, element);
}

document.querySelectorAll('.back-link').forEach(button);
document.querySelectorAll('.about-copy, .about-image, .about-valorant-images li').forEach(sheet);

// Project cards arrive together after the existing JSON request.
const projects = document.querySelector('#projects');
if (projects) {
    const loaded = new MutationObserver(() => {
        loaded.disconnect();
        projects.querySelectorAll('.project-link').forEach(sheet);
        projects.querySelectorAll('.project-actions a').forEach(button);
        if (reduced.matches) render(performance.now());
    });
    loaded.observe(projects, { childList: true });
}

let frame;
let last = 0;
let time = 0;
function render(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    if (reduced.matches) {
        pointer.set(0, 0);
        time = 0;
    } else {
        pointer.lerp(target, 1 - Math.exp(-6 * dt));
        frame = requestAnimationFrame(render);
    }
    const scale = compact.matches ? 0.55 : 1;
    for (const object of objects.values()) {
        if (object.visible || reduced.matches) {
            object.render(time, dt, pointer.x, pointer.y, scale);
        }
    }
}

function start() {
    cancelAnimationFrame(frame);
    last = performance.now();
    render(last);
}
reduced.addEventListener('change', start);
compact.addEventListener('change', start);
start();
