import {
    Box3, BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Group, Mesh, Vector3,
} from '/portfolio/vendor/three/three.module.js';

// Stroke radii and centerlines in hundredths of an em. The baseline is y = 0.
const bowl = [[40, 33], [31, 43], [18, 45], [5, 38], [0, 22], [5, 7], [18, 0], [31, 3], [40, 13]];
const glyphs = {
    a: [11, bowl, [[40, 44], [40, 0]]],
    r: [11, [[0, 0], [0, 44]], [[0, 20], [6, 36], [16, 43], [26, 45]]],
    i: [11.5, [[0, 0], [0, 43]], [[0, 74]]],
    g: [10.5, bowl, [[40, 44], [40, 0], [37, -16], [26, -26], [14, -27], [5, -24]]],
    l: [11.5, [[0, 0], [0, 72]]],
    d: [11, bowl, [[40, 72], [40, 0]]],
    s: [9.25, [[33, 44], [19, 47], [5, 43], [2, 35], [8, 28], [29, 19],
        [35, 11], [30, 2], [15, -2], [0, 2]]],
    t: [10.5, [[11, 62], [11, 15], [16, 3], [30, 1]], [[0, 43], [28, 43]]],
    o: [11, [[42, 22], [36, 39], [21, 45], [6, 39], [0, 22], [6, 6], [21, 0], [36, 6], [42, 22]]],
    n: [11, [[0, 0], [0, 44]], [[0, 21], [6, 38], [20, 45], [35, 39], [40, 23], [40, 0]]],
    e: [8.65, [[2, 22], [31, 22], [41, 25], [37, 37], [29, 45], [18, 47],
        [5, 39], [0, 22], [6, 6], [19, -2], [33, 0]]],
};

// A stroke sweeps a ball along a path. Store its squared depth in the XY plane
// so overlapping strokes can melt into one continuous surface at junctions.
function strokeProfile(radius, strokes, grid) {
    const { width, height, step, left, bottom } = grid;
    const field = new Float32Array(width * height).fill(-radius * radius);
    const reach = Math.ceil(radius * 1.5 / step);
    for (const stroke of strokes) {
        let points = stroke.map(([x, y]) => new Vector3(x, y, 0));
        if (points.length > 1) {
            const closed = points[0].equals(points.at(-1));
            if (closed) points.pop();
            const path = new CatmullRomCurve3(points, closed);
            points = path.getPoints(Math.ceil(path.getLength() * 1.5));
        }
        for (const point of points) {
            const cx = Math.round((point.x - left) / step);
            const cy = Math.round((point.y - bottom) / step);
            for (let y = cy - reach; y <= cy + reach; y++) {
                const depth = radius * radius - (bottom + y * step - point.y) ** 2;
                for (let x = cx - reach; x <= cx + reach; x++) {
                    const i = y * width + x;
                    field[i] = Math.max(field[i], depth - (left + x * step - point.x) ** 2);
                }
            }
        }
    }
    // Smooth the ridges where two strokes meet, retaining the stroke thickness.
    for (const stride of [1, width, 1, width]) {
        const copy = field.slice();
        for (let i = stride; i < field.length - stride; i++) {
            field[i] = (copy[i - stride] + 2 * copy[i] + copy[i + stride]) / 4 + step * step / 2;
        }
    }
    return field;
}

// Surface nets: place a vertex in each cell that crosses the jelly's surface,
// then connect the four cells sharing each crossing edge.
function inflate([radius, ...strokes]) {
    const grid = { width: 48, height: 80, step: 1.8, left: -21, bottom: -46 };
    const { width, height, step, left, bottom } = grid;
    const field = strokeProfile(radius, strokes, grid);
    const plane = width * height;
    const stride = [1, width, plane];
    const layers = Math.ceil(radius / step) + 2;
    const cells = new Uint32Array(plane * layers * 2);
    const corners = new Float32Array(8);
    const positions = [], indices = [];
    for (let z = -layers; z < layers; z++) {
        const back = (z * step) ** 2, front = ((z + 1) * step) ** 2;
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                const i = x + width * y;
                for (let c = 0; c < 4; c++) {
                    const value = field[i + (c & 1) + (c >> 1) * width];
                    corners[c] = value - back;
                    corners[c + 4] = value - front;
                }
                let mask = 0;
                for (let c = 0; c < 8; c++) if (corners[c] > 0) mask |= 1 << c;
                if (mask === 0 || mask === 255) continue;

                const cell = i + (z + layers) * plane;
                const vertex = cells[cell] = positions.length / 3;
                let px = 0, py = 0, pz = 0, count = 0;
                for (let axis = 0; axis < 3; axis++) {
                    const bit = 1 << axis;
                    for (let c = 0; c < 8; c++) {
                        if (c & bit) continue;
                        const a = corners[c], b = corners[c | bit];
                        if ((a > 0) === (b > 0)) continue;
                        const t = a / (a - b);
                        px += axis === 0 ? t : c & 1;
                        py += axis === 1 ? t : (c >> 1) & 1;
                        pz += axis === 2 ? t : c >> 2;
                        count++;
                        if (c !== 0) continue;
                        const u = stride[(axis + 1) % 3], v = stride[(axis + 2) % 3];
                        const j = cells[cell - u], k = cells[cell - u - v], l = cells[cell - v];
                        if (a > 0) indices.push(vertex, j, k, vertex, k, l);
                        else indices.push(vertex, l, k, vertex, k, j);
                    }
                }
                positions.push((left + (x + px / count) * step) / 100,
                    (bottom + (y + py / count) * step) / 100, (z + pz / count) * step / 100);
            }
        }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    const baseline = geometry.boundingBox.getCenter(new Vector3()).y;
    geometry.center();
    return { geometry, baseline };
}

export function makeLettering(heading, material) {
    const group = new Group();
    const shapes = new Map();
    Array.from(heading.children).forEach((line, row) => {
        let x = 0;
        for (const letter of line.textContent.trim().toLowerCase()) {
            if (!shapes.has(letter)) shapes.set(letter, inflate(glyphs[letter]));
            const { geometry, baseline } = shapes.get(letter);
            const mesh = new Mesh(geometry, material);
            const half = geometry.boundingBox.getSize(new Vector3()).multiplyScalar(.5);
            mesh.name = letter;
            mesh.position.set(x + half.x, baseline - row * 1.14, 0);
            mesh.userData = { half, lift: 0, velocity: 0, tilt: 0, active: false };
            group.add(mesh);
            x += 2 * half.x + .095;
        }
    });
    const center = new Box3().setFromObject(group).getCenter(new Vector3());
    for (const mesh of group.children) {
        mesh.position.sub(center);
        mesh.userData.home = mesh.position.clone();
    }
    return group;
}

// Test the resting bounds, so a letter can't lift itself out from under the pointer.
export function animateLetters(group, x, y, dt, reduced, motion) {
    const previous = group.userData;
    for (const mesh of group.children) {
        const state = mesh.userData;
        const { home, half } = state;
        const dx = x - home.x, dy = y - home.y;
        const active = !reduced && Math.abs(dx) < half.x + .03 && Math.abs(dy) < half.y + .025;
        if (reduced) {
            state.lift = state.velocity = state.tilt = 0;
        } else {
            // A fast sweep can cross a thin letter entirely between two frames.
            const t = (home.x - previous.x) / (x - previous.x);
            const crossed = t > 0 && t < 1 && Math.abs(previous.y + (y - previous.y) * t - home.y) < half.y;
            if (!state.active && (active || crossed)) state.velocity = active ? 9 : 13;
            const goal = active ? 1 : 0;
            for (let t = dt; t > 0; t -= 1 / 120) {
                const h = Math.min(t, 1 / 120);
                state.velocity += (420 * (goal - state.lift) - 22 * state.velocity) * h;
                state.lift += state.velocity * h;
            }
            const lean = active ? dx / (half.x + .03) : 0;
            state.tilt += (lean - state.tilt) * (1 - Math.exp(-18 * dt));
        }
        state.active = active;
        const { lift, tilt, velocity } = state;
        mesh.position.set(home.x, home.y + .092 * lift, .21 * lift);
        mesh.rotation.set(-.19 * lift, .3 * tilt, -.09 * tilt, 'ZYX');
        const stretch = .005 * velocity;
        mesh.scale.set(1 + .07 * lift - stretch, 1 + .09 * lift + stretch, 1 - .08 * lift);
        // Ripple across the word as the name catches up with the fold.
        const ripple = .14 * motion.lag + .038 * home.x * motion.squeeze;
        mesh.position.x += .1 * motion.lag;
        mesh.position.y += ripple;
        mesh.rotation.z += .42 * ripple;
        mesh.scale.x *= 1 + .052 * motion.squeeze;
        mesh.scale.y *= 1 - .11 * motion.squeeze;
    }
    previous.x = reduced ? Infinity : x;
    previous.y = reduced ? Infinity : y;
}
