import * as THREE from '/portfolio/vendor/three/three.module.js';
import { mountForestScene } from '/fun/forest/js/main.js?v=20260826-17';
import { inkMat } from '/fun/forest/js/builders.js';
import { makeLettering, animateLetters } from './lettering.js?v=4';
import { jellyBox, jellyMaterial } from './jelly.js?v=7';

const canvas = document.querySelector('.forest-canvas-page');
const mainName = document.querySelector('.main-name');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const canHover = matchMedia('(any-hover: hover)');
const pointer = new THREE.Vector2();
const target = new THREE.Vector2();
const cursor = new THREE.Vector2(Infinity, Infinity);

window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') {
        cursor.set(Infinity, Infinity);
        return;
    }
    cursor.set(event.clientX, event.clientY);
    target.set(2 * event.clientX / innerWidth - 1, 2 * event.clientY / innerHeight - 1);
});
function clearPointer() {
    target.set(0, 0);
    cursor.set(Infinity, Infinity);
}
document.documentElement.addEventListener('pointerleave', clearPointer);
window.addEventListener('blur', clearPointer);

// A box's origin is the center of its front face. Its interactive HTML
// shares this plane, so browser hit testing follows the projected surface.
const box = new THREE.BoxGeometry().translate(0, 0, -0.5);
const camera = new THREE.PerspectiveCamera(45, 1, 10, 20000);
const flipY = new THREE.Matrix4().makeScale(1, -1, 1);
const css = new THREE.Matrix4();
const ink = { value: null };
const resolution = { value: new THREE.Vector2() };

// All panels and the name share these color uniforms.
const palette = {};
for (const key of ['light', 'face', 'accent', 'paper', 'page', 'glint']) {
    palette[key] = { value: new THREE.Color() };
}

// The custom shaders write display colors directly to the canvas.
function readPalette(element, uniforms) {
    const style = getComputedStyle(element);
    for (const [key, uniform] of Object.entries(uniforms)) {
        uniform.value.set(style.getPropertyValue('--' + key).trim()).convertLinearToSRGB();
    }
}

function syncPalette() {
    inkMat.color.set(getComputedStyle(document.documentElement).getPropertyValue('--forest').trim());
    readPalette(document.documentElement, palette);
}

document.addEventListener('themechange', syncPalette);

const paper = new THREE.ShaderMaterial({
    uniforms: palette,
    vertexShader: `
        varying vec2 coords;
        varying vec3 side;
        void main() {
            coords = uv;
            side = normal;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }
    `,
    fragmentShader: `
        varying vec2 coords;
        varying vec3 side;
        uniform vec3 face, paper, accent;
        void main() {
            vec2 distancePx = min(coords, 1. - coords) / max(fwidth(coords), vec2(.00001));
            float border = 1. - smoothstep(.4, 1.4, min(distancePx.x, distancePx.y));
            vec3 color = side.z > .5 ? paper : mix(face, paper, .22 + .46 * coords.y);
            gl_FragColor = vec4(mix(color, accent, border * .76), 1.);
        }
    `,
});
const objects = [];

function makeJelly(kind, colors = palette) {
    const material = jellyMaterial({ ink, resolution, ...colors }, kind);
    const mesh = new THREE.Mesh(jellyBox, material);
    material.uniforms.dimensions = { value: mesh.scale };
    return mesh;
}

function addButtons(item, links) {
    item.buttons = Array.from(links, link => {
        const group = new THREE.Group();
        const mesh = makeJelly('cap');
        mesh.material.uniforms.lift = { value: 0 };
        group.add(mesh);
        item.root.add(group);
        return { link, group, mesh, lift: 0, layoutY: 0 };
    });
    const { material } = item.mesh;
    if (item.kind === 'menu') {
        material.uniforms.menuLayout = { value: new THREE.Vector4() };
    } else {
        material.defines.HAS_CAP = 1;
        material.uniforms.capSize = { value: item.buttons[0].mesh.scale };
    }
}

function addObject(anchor, kind, index = 0) {
    const scene = new THREE.Scene();
    const root = new THREE.Group();
    scene.add(root);
    const item = { anchor, kind, index, root, scene, lift: 0, active: false, contactTime: -2 };
    if (kind !== 'name') {
        item.face = anchor.firstElementChild;
        item.mesh = kind === 'photo' ? new THREE.Mesh(box, paper) : makeJelly(kind);
        root.add(item.mesh);
        const links = item.face.querySelectorAll('.back-link, .forest-nav a');
        if (links.length) addButtons(item, links);
    }
    objects.push(item);
    return item;
}

addObject(document.querySelector('.forest-viewport, .subpage-forest-header'), mainName ? 'menu' : 'header');
if (mainName) {
    const nameObject = addObject(mainName, 'name');
    try {
        nameObject.letters = makeLettering(mainName, jellyMaterial({ ink, resolution, ...palette }, 'name'));
        nameObject.root.add(nameObject.letters);
    } catch (error) {
        console.warn('Using the HTML heading', error);
    }
}

document.querySelectorAll('.about-copy, .about-image, .about-valorant-images li')
    .forEach((element, i) => {
        if (element.matches('.about-valorant-banner')) addObject(element, 'header', i);
        else if (element.matches('.about-copy')) addObject(element, 'bio', i);
        else addObject(element, 'photo', i);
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

// themes.js inserts the native slider on DOMContentLoaded. Each little jelly
// keeps its own palette even as the rest of the scene changes color.
function addPicker() {
    const picker = document.querySelector('.theme-picker');
    if (!picker) return;
    const item = addObject(picker, 'track');
    item.beads = Array.from(item.face.children, element => {
        const colors = THREE.UniformsUtils.clone(palette);
        readPalette(element, colors);
        const bead = makeJelly('bead', colors);
        item.root.add(bead);
        return bead;
    });
    item.thumbElement = picker.querySelector('.theme-jelly');
    item.thumb = makeJelly('thumb');
    item.thumb.renderOrder = 1;
    item.scene.add(item.thumb);
}
if (document.querySelector('.theme-picker')) addPicker();
else document.addEventListener('DOMContentLoaded', addPicker, { once: true });

function posePicker(item, rect) {
    const { thumb, beads } = item;
    const step = rect.width / beads.length;
    item.distance = rect.width * 14;
    item.mesh.scale.set(rect.width, item.face.offsetHeight, 38);
    item.root.rotation.x = -.10;

    // Follow the face's actual slide and squeeze, including intermediate frames.
    // The thumb faces the camera independently of the tilt of the white base.
    const bounds = item.thumbElement.getBoundingClientRect();
    const x = bounds.left - rect.left + (bounds.width - rect.width) / 2;
    const y = rect.top - bounds.top + (rect.height - bounds.height) / 2;
    const depth = .83 * Math.min(bounds.width, bounds.height);
    const z = 28 + depth / 2;
    const scale = 1 - z / item.distance;
    thumb.scale.set(bounds.width * scale, bounds.height * scale, depth);
    thumb.rotation.set(-.13 + pointer.y * .09, -.16 + pointer.x * .14, 0);
    thumb.position.set(x * scale, y * scale, z);
    thumb.translateZ(depth / 2); // The mesh origin is on its front surface.

    beads.forEach((bead, i) => {
        const center = (i + .5) * step - rect.width / 2;
        // Tuck the covered swatch away so it doesn't show through the smile.
        const size = step * .52 * THREE.MathUtils.smoothstep(Math.abs(center - x), 5, step * .78);
        bead.visible = size > 1;
        bead.scale.setScalar(size);
        // Seat the sphere's equator at the crown of the white base.
        bead.position.set(center, 0, 5);
    });
}

function poseButton(button, rect, dt, menu) {
    const { group, link, mesh } = button;
    const width = link.offsetWidth;
    const height = link.offsetHeight;
    const depth = height * .76;
    const active = link.matches(':focus-visible') || (canHover.matches && link.matches(':hover'));
    const target = link.matches(':active') ? -.65 : active ? 1 : 0;
    button.lift = reduced.matches ? target : THREE.MathUtils.damp(button.lift, target, 13, dt);
    mesh.material.uniforms.lift.value = button.lift;
    const lift = reduced.matches ? 0 : button.lift;

    mesh.scale.set(width, height, depth);
    if (menu) {
        // The CSS grid determines row spacing. Let each key rise out of the curved face.
        button.layoutY = (link.offsetParent.clientHeight - height) / 2 - link.offsetTop;
        group.position.set(rect.width * .052, button.layoutY - rect.height * .026,
            depth + rect.width * .018 + height * .23 * lift);
        group.rotation.set(.03 + .09 * lift, .025 * lift, 0, 'ZYX');
        group.scale.set(1 + .045 * lift, 1 + .065 * lift, 1 - .08 * lift);
    } else {
        // Seat the back of the cap just inside the header's rounded corner.
        group.position.set((width - rect.width) / 2 + 2, (rect.height - height) / 2 + 2 + 3 * lift, depth - 5 + 9 * lift);
        group.rotation.set(.06 + .09 * lift, .06, .04 + .055 * lift, 'ZYX');
        group.scale.set(1 + .055 * lift, 1 + .085 * lift, 1 - .08 * lift);
    }
}

function pose(item, rect, time, dt) {
    const { root, kind, index } = item;
    const { x, y } = pointer;
    const { width, height } = rect;
    const small = innerWidth <= 820;
    if (kind === 'name') {
        // Use unsmoothed pointer coordinates in the lettering's local em units.
        item.distance = width * 12;
        if (!item.letters) return;
        const em = parseFloat(getComputedStyle(item.anchor).fontSize);
        item.letters.scale.setScalar(em);
        root.position.x = -width * .02;
        animateLetters(item.letters,
            (cursor.x - rect.left - width / 2 - root.position.x) / em,
            (rect.top + height / 2 - cursor.y) / em, dt, reduced.matches);
        return;
    }
    const active = item.anchor.matches(':hover, :focus-within');
    item.lift = reduced.matches ? 0 : THREE.MathUtils.damp(item.lift, active ? 1 : 0, 5, dt);
    const wave = reduced.matches ? 0 : Math.sin(time * 0.94 + index * 1.8);
    const lift = item.lift;

    if (kind === 'menu') {
        const depth = width * (small ? 0.19 : 0.26);
        item.mesh.scale.set(width, height, depth);
        root.position.set(-depth * 0.24 + 4 * x, 5 + 6 * wave + 4 * lift - 4 * y, lift * 14);
        root.rotation.set(-0.21 + y * 0.08, (small ? -0.41 : -0.51) + x * 0.1 + 0.025 * wave, 0.035, 'ZYX');
        item.distance = 3.5 * width;
        for (const button of item.buttons) poseButton(button, rect, dt, true);
        const first = item.buttons[0];
        const pitch = 2 * first.layoutY / (item.buttons.length - 1);
        item.mesh.material.uniforms.menuLayout.value.set(first.mesh.scale.x, first.mesh.scale.y, pitch, first.layoutY);
    } else if (kind === 'track') {
        posePicker(item, rect);
    } else if (kind === 'header') {
        const depth = Math.min(width * 0.14, 110);
        item.mesh.scale.set(width, height, depth);
        root.position.set(-0.1 * depth, 4 * wave + 4 * lift, 0);
        root.rotation.set(-0.22 + y * 0.08, -0.24 + x * 0.09, 0.018, 'ZYX');
        item.distance = 3.8 * width;
        if (item.buttons) poseButton(item.buttons[0], rect, dt, false);
    } else {
        const sign = index % 2 === 0 ? 1 : -1;
        const yaw = kind === 'bio' ? -0.27 : sign * 0.16;
        const depth = kind === 'photo' ? Math.min(width * .1, 62) : Math.min(width * .19, 92);
        item.mesh.scale.set(width, height, depth);
        root.position.set(3 * x, 3 * wave + 4 * lift, 16 * lift);
        root.rotation.set(-0.14 + y * 0.06, yaw + x * 0.07, sign * 0.012, 'ZYX');
        item.distance = Math.max(2400, width * 5);
    }

    if (kind !== 'photo' && kind !== 'track') {
        // A brief, volume-preserving squeeze. The HTML buttons share this transform.
        if (active !== item.active) {
            item.active = active;
            item.contactTime = time;
        }
        const age = time - item.contactTime;
        const spring = reduced.matches || age > 1 ? 0 : .018 * Math.sin(21 * age) * Math.exp(-6 * age);
        const scale = kind === 'menu' ? (small ? .93 : .87) : 1;
        root.scale.set(scale * (1 + spring), scale / (1 + spring), scale);
    }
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
        for (const button of item.buttons || []) {
            // The parent supplies perspective, and the grid already supplies the row offset.
            css.copy(flipY).multiply(button.group.matrix).multiply(flipY);
            css.elements[13] += button.layoutY;
            button.link.style.transform = 'matrix3d(' + css.elements.join(',') + ')';
        }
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
    if (objects.some(item => item.visible && item.kind !== 'photo')) {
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
    for (const { face, buttons } of objects) {
        face?.classList.remove('rendered-face');
        for (const { link } of buttons || []) link.style.removeProperty('transform');
    }
});

start();
window.addEventListener('pageshow', event => {
    if (event.persisted) start();
});
