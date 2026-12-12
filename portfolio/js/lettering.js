import {
    BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Mesh,
    SphereGeometry, TubeGeometry, Vector3,
} from '/portfolio/vendor/three/three.module.js';

// Rounded centerlines for the two-line wordmark, in hundredths of an em.
// Each stroke starts one radius in from the letter's left edge and baseline.
const bowl = [[39, 32], [30, 40], [17, 42], [4, 35], [0, 21], [5, 6], [18, 0], [31, 3], [39, 12]];
const glyphs = {
    a: [40, bowl, [[40, 42], [40, 0]]],
    r: [26, [[0, 0], [0, 42]], [[0, 20], [5, 33], [15, 40], [26, 42]]],
    i: [0, [[0, 0], [0, 42]], [[0, 69]]],
    g: [40, bowl, [[40, 42], [40, 0], [35, -15], [20, -21], [5, -17]]],
    l: [0, [[0, 0], [0, 69]]],
    d: [40, bowl, [[40, 69], [40, 0]]],
    s: [33, [[31, 40], [17, 44], [4, 40], [1, 32], [7, 25], [25, 19],
        [32, 12], [28, 4], [14, 0], [0, 4]]],
    t: [30, [[10, 61], [10, 15], [15, 3], [29, 1]], [[0, 41], [27, 41]]],
    o: [41, [[41, 21], [35, 36], [20.5, 42], [6, 36], [0, 21], [6, 6], [20.5, 0], [35, 6], [41, 21]]],
    n: [38, [[0, 0], [0, 42]], [[0, 23], [6, 37], [20, 42], [34, 36], [38, 23], [38, 0]]],
    e: [41, [[1, 21], [29, 21], [40, 23], [37, 34], [30, 42], [18, 44],
        [5, 37], [0, 21], [6, 6], [20, 0], [32, 3]]],
};

// Batch the tubes and round ends into one indexed mesh.
export function makeLettering(heading, material) {
    const positions = [], normals = [], indices = [];
    const cap = new SphereGeometry(1, 24, 16);
    function append(geometry, offset, scale) {
        const start = positions.length / 3;
        const { position, normal } = geometry.attributes;
        for (let i = 0; i < position.count; i++) {
            positions.push(offset.x + scale * position.getX(i),
                offset.y + scale * position.getY(i), offset.z + scale * position.getZ(i));
            normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
        }
        for (const i of geometry.index.array) indices.push(start + i);
    }

    Array.from(heading.children).forEach((line, row) => {
        let x = 0;
        for (const letter of line.textContent.trim().toLowerCase()) {
            const [width, ...strokes] = glyphs[letter];
            // The extra turns need a little more space at phone sizes.
            const radius = letter === 's' || letter === 'e' ? 8 : 9;
            for (const stroke of strokes) {
                const points = stroke.map(([px, py]) => new Vector3(x + px, py - row * 106, 0));
                const closed = points.length > 1 && points[0].equals(points.at(-1));
                if (closed) points.pop();
                if (points.length > 1) {
                    const path = new CatmullRomCurve3(points, closed);
                    const steps = points.length === 2 ? 1 : points.length * 6;
                    append(new TubeGeometry(path, steps, radius, 24, closed), new Vector3(), 1);
                }
                if (closed) continue;
                append(cap, points[0], points.length === 1 ? 10.5 : radius);
                if (points.length > 1) append(cap, points.at(-1), radius);
            }
            x += width + 32;
        }
    });

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
    geometry.setIndex(indices);
    geometry.center();
    geometry.scale(.01, .01, .01);
    return new Mesh(geometry, material);
}
