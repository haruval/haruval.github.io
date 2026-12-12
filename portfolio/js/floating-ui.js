import * as THREE from '/portfolio/vendor/three/three.module.js';
import { mountForestScene } from '/fun/forest/js/main.js?v=20260826-17';
import { inkMat } from '/fun/forest/js/builders.js';
import { makeLettering } from './lettering.js';

const canvas = document.querySelector('.forest-canvas-page');
const mainName = document.querySelector('.main-name');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const canHover = matchMedia('(any-hover: hover)');
const pointer = new THREE.Vector2();
const target = new THREE.Vector2();

window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    target.set(2 * event.clientX / innerWidth - 1, 2 * event.clientY / innerHeight - 1);
});
document.documentElement.addEventListener('pointerleave', () => target.set(0, 0));
window.addEventListener('blur', () => target.set(0, 0));

// A box's origin is the center of its front face. Its interactive HTML
// shares this plane, so browser hit testing follows the projected surface.
const box = new THREE.BoxGeometry().translate(0, 0, -0.5);
const camera = new THREE.PerspectiveCamera(45, 1, 10, 20000);
const flipY = new THREE.Matrix4().makeScale(1, -1, 1);
const css = new THREE.Matrix4();
const ink = { value: null };
const resolution = { value: new THREE.Vector2() };

// Share the palette across all materials, including the asynchronously loaded name.
const palette = {};
for (const key of ['light', 'face', 'accent', 'paper', 'detail', 'page', 'glint']) {
    palette[key] = { value: new THREE.Color() };
}

function syncPalette() {
    const style = getComputedStyle(document.documentElement);
    const color = key => style.getPropertyValue('--' + key).trim();
    inkMat.color.set(color('forest'));
    // The custom shader writes display colors directly to the canvas.
    for (const [key, uniform] of Object.entries(palette)) {
        uniform.value.set(color(key)).convertLinearToSRGB();
    }
}

document.addEventListener('themechange', syncPalette);

function surfaceMaterial(kind) {
    return new THREE.ShaderMaterial({
        uniforms: {
            ink, resolution, ...palette,
            card: { value: kind === 'paper' },
            lettering: { value: kind === 'name' },
        },
        vertexShader: `
            varying vec2 coords;
            varying vec3 side;
            uniform bool lettering;
            void main() {
                coords = lettering ? vec2(.5, .5 + .4 * position.y) : uv;
                side = normal;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            }
        `,
        fragmentShader: `
            varying vec2 coords;
            varying vec3 side;
            uniform sampler2D ink;
            uniform vec2 resolution;
            uniform vec3 light, face, accent, paper, detail, page, glint;
            uniform bool card;
            uniform bool lettering;
            void main() {
                vec2 distancePx = min(coords, 1. - coords) / max(fwidth(coords), vec2(0.00001));
                float border = 1. - smoothstep(0.4, 1.4, min(distancePx.x, distancePx.y));
                // The letters have a curved bevel in place of a box's straight rim.
                if (lettering) {
                    float z = abs(side.z);
                    border = smoothstep(0., .4, z) * (1. - smoothstep(.8, 1., z));
                }
                bool front = side.z > 0.5;
                vec3 color;
                if (card) {
                    color = front ? paper : mix(face, paper, .22 + .46 * coords.y);
                    color = mix(color, accent, border * .76);
                } else {
                    // Read the walk in screen coordinates. A branch stays
                    // continuous even as it crosses a rotating corner.
                    float line = texture2D(ink, gl_FragCoord.xy / resolution).a;
                    if (lettering) {
                        color = mix(accent, light, .07 * smoothstep(.15, 1., coords.y));
                        if (!front) color = mix(color, detail, .65);
                        color = mix(color, page, .26 * line + .22 * border);
                    } else {
                        float blend = smoothstep(0., 1., .75 * coords.y + .25 * (1. - coords.x));
                        color = mix(face, light, blend);
                        if (front) {
                            // Fade the branches behind the type, keeping the edges visible.
                            line *= mix(.24, 1., smoothstep(.12, .46, length(coords - .5)));
                        } else {
                            color = mix(face, accent, .56 - .27 * coords.y);
                            color = mix(color, light, .32 * abs(side.y));
                        }
                        color = mix(color, glint, line * (front ? .84 : .52));
                        color = mix(color, glint, border * .72);
                    }
                }
                gl_FragColor = vec4(color, 1.);
            }
        `,
    });
}

const panel = surfaceMaterial('panel');
const paper = surfaceMaterial('paper');
const objects = [];

function addObject(anchor, kind, index = 0) {
    const scene = new THREE.Scene();
    const root = new THREE.Group();
    scene.add(root);
    const item = { anchor, kind, index, root, scene, lift: 0 };
    if (kind !== 'name') {
        item.face = anchor.firstElementChild;
        item.mesh = new THREE.Mesh(box, kind === 'card' ? paper : panel);
        root.add(item.mesh);
    }
    objects.push(item);
    return item;
}

const prism = addObject(document.querySelector('.forest-viewport, .subpage-forest-header'), mainName ? 'menu' : 'header');
const nameObject = mainName ? addObject(mainName, 'name') : null;

if (nameObject) {
    makeLettering(mainName, surfaceMaterial('name')).then(mesh => {
        nameObject.letters = mesh;
        nameObject.root.add(mesh);
    }).catch(error => console.warn('Using the HTML heading', error));
}

document.querySelectorAll('.about-copy, .about-image, .about-valorant-images li')
    .forEach((element, i) => {
        const card = addObject(element, 'card', i);
        card.isBio = element.matches('.about-section.reverse .about-copy');
    });

const projects = document.querySelector('#projects');
if (projects) {
    // The project index builds its content after loading projects.json.
    const observer = new MutationObserver(() => {
        observer.disconnect();
        projects.querySelectorAll('.project-link').forEach((element, i) => addObject(element, 'card', i));
    });
    observer.observe(projects, { childList: true });
}

function pose(item, rect, time, dt) {
    const { root, kind, index } = item;
    const { x, y } = pointer;
    const { width, height } = rect;
    const small = innerWidth <= 820;
    const active = kind === 'name'
        ? canHover.matches && item.anchor.matches(':hover')
        : item.anchor.matches(':hover, :focus-within');
    item.lift = reduced.matches ? 0 : THREE.MathUtils.damp(item.lift, active ? 1 : 0, kind === 'name' ? 9 : 5, dt);
    const wave = reduced.matches ? 0 : Math.sin(time * 0.94 + index * 1.8);
    const lift = item.lift;

    if (kind === 'menu') {
        const depth = width * (small ? 0.19 : 0.26);
        item.mesh.scale.set(width, height, depth);
        root.scale.setScalar(small ? 0.93 : 0.87);
        root.position.set(-depth * 0.24 + 4 * x, 5 + 6 * wave + 4 * lift - 4 * y, lift * 14);
        root.rotation.set(-0.21 + y * 0.08, (small ? -0.41 : -0.51) + x * 0.1 + 0.025 * wave, 0.035, 'ZYX');
        item.distance = 3.5 * width;
    } else if (kind === 'name') {
        // Keep the type square to the camera until a pointer crosses a line.
        const mouseX = (x + 1) * innerWidth / 2;
        const across = THREE.MathUtils.clamp(2 * (mouseX - rect.left) / width - 1, -1, 1);
        root.rotation.set(-0.13 * lift, 0.16 * across * lift, 0, 'ZYX');
        root.position.set(-width * 0.02, 3 * lift, width * 0.2 * lift);
        item.distance = width * 12;
    } else if (kind === 'header') {
        const depth = Math.min(width * 0.14, 110);
        item.mesh.scale.set(width, height, depth);
        root.position.set(-0.1 * depth, 4 * wave + 4 * lift, 0);
        root.rotation.set(-0.22 + y * 0.08, -0.24 + x * 0.09, 0.018, 'ZYX');
        item.distance = 3.8 * width;
    } else {
        const sign = index % 2 === 0 ? 1 : -1;
        const yaw = item.isBio ? -0.27 : sign * 0.16;
        const depth = Math.min(width * 0.1, 62);
        item.mesh.scale.set(width, height, depth);
        root.position.set(3 * x, 3 * wave + 4 * lift, 16 * lift);
        root.rotation.set(-0.14 + y * 0.06, yaw + x * 0.07, sign * 0.012, 'ZYX');
        item.distance = Math.max(2400, width * 5);
    }

    if (item.letters) item.letters.scale.setScalar(parseFloat(getComputedStyle(item.anchor).fontSize));
}

// Use a local vanishing point for each object, matching CSS perspective
// about the center of its layout box. A unit at z = 0 is one CSS pixel.
function draw(renderer, item, rect, width, height) {
    const { distance, scene, root, face } = item;
    camera.position.z = distance;
    camera.fov = 2 * Math.atan(height / (2 * distance)) * THREE.MathUtils.RAD2DEG;
    camera.setViewOffset(width, height, (width - rect.width) / 2 - rect.left,
        (height - rect.height) / 2 - rect.top, width, height);
    renderer.render(scene, camera);

    if (face) {
        css.copy(flipY).multiply(root.matrix).multiply(flipY);
        face.style.transform = 'perspective(' + distance + 'px) matrix3d(' + css.elements.join(',') + ')';
        if (!face.classList.contains('rendered-face')) face.classList.add('rendered-face');
    }
    if (item.letters && !item.anchor.classList.contains('rendered-heading')) item.anchor.classList.add('rendered-heading');
}

let last = performance.now();
let time = 0;
function renderUI(renderer) {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    if (reduced.matches) pointer.set(0, 0);
    else pointer.lerp(target, 1 - Math.exp(-6 * dt));

    const { width, height } = canvas.getBoundingClientRect();
    for (const item of objects) {
        const rect = item.anchor.getBoundingClientRect();
        item.visible = rect.bottom > -100 && rect.top < height + 100 && rect.width > 0;
        if (item.visible) {
            item.rect = rect;
            pose(item, rect, time, dt);
        }
    }

    // Use the forest's own renderer after the walk has drawn. Its alpha
    // channel replaces the rectangular inset on main with a prism silhouette.
    if (prism.visible || nameObject?.visible) {
        if (!ink.value || resolution.value.x !== canvas.width || resolution.value.y !== canvas.height) {
            ink.value?.dispose();
            resolution.value.set(canvas.width, canvas.height);
            ink.value = new THREE.FramebufferTexture(canvas.width, canvas.height);
        }
        renderer.copyFramebufferToTexture(ink.value);
    }
    renderer.autoClear = false;
    try {
        renderer.clearDepth();
        for (const item of objects) {
            if (item.visible) draw(renderer, item, item.rect, width, height);
        }
    } finally {
        renderer.autoClear = true;
    }
}

function start() {
    syncPalette();
    const forest = mountForestScene({
        canvas,
        maxPixelRatio: 1.5,
        transparent: true,
        inkColor: inkMat.color,
    });
    forest.scene.onAfterRender = renderUI;
}

canvas.addEventListener('webglcontextlost', () => {
    mainName?.classList.remove('rendered-heading');
    for (const { face } of objects) face?.classList.remove('rendered-face');
});

start();
window.addEventListener('pageshow', event => {
    if (event.persisted) start();
});
