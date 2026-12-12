import { Euler, Quaternion, Vector3 } from '/portfolio/vendor/three/three.module.js';

// Folded paper in model space. The camera stays on the same side of every
// fold, so the faces can be painted from the far wing to the near one.
export function createCrane(svg) {
    svg.setAttribute('viewBox', '-96 -64 192 128');
    svg.setAttribute('stroke', '#0000ff');
    svg.setAttribute('stroke-width', '1.3');
    svg.setAttribute('stroke-linejoin', 'round');

    const points = [
        [-28, -22, 0], [31, -22.1, 0], [0, -43, 0], [-3, 8, 0], // body
        [0, -25, -16], [0, -25, 16],
        [-74, 25, 0], [-67, 12, 3], [-60, 23, 0], [-94, 0, 0], // head
        [-12, -21, 3], [95, 21, 0], [13, -9, -3], // neck and tail folds
        [16, 42, -75], [16, 42, 75], // wing tips
    ].map(p => new Vector3(...p));
    const projected = [];
    const point = new Vector3();
    const view = new Euler();
    const rotation = new Quaternion();
    const faces = [];
    function fold(color, ...corners) {
        const polygon = document.createElementNS(svg.namespaceURI, 'polygon');
        polygon.setAttribute('fill', color);
        svg.append(polygon);
        faces.push({ polygon, corners });
    }

    fold('#c3ceff', 0, 13, 4);
    fold('#8f9cff', 4, 13, 1);
    fold('#f7faff', 6, 8, 10, 7);
    fold('#a4b3ff', 7, 10, 0);
    fold('#ffffff', 9, 6, 7);
    fold('#cad6ff', 2, 11, 12);
    fold('#f7faff', 0, 3, 5);
    fold('#a4b3ff', 3, 1, 5);
    fold('#8f9cff', 0, 5, 2);
    fold('#546aff', 1, 2, 5);
    fold('#ffffff', 0, 14, 5);
    fold('#d8dfff', 5, 14, 1);

    return (time, x, y) => {
        // The tips trace matching arcs around the body's two wing folds.
        const lift = 0.77 + 0.08 * Math.sin(time * 1.8);
        points[13].set(16, 92 * Math.sin(lift) - 22, -92 * Math.cos(lift) - 8);
        points[14].set(16, points[13].y, -points[13].z);
        view.set(0.1 + y * 0.06, 0.46 + x * 0.14, 0.03 * Math.sin(time));
        rotation.setFromEuler(view);
        for (let i = 0; i < points.length; i++) {
            point.copy(points[i]).applyQuaternion(rotation);
            projected[i] = `${point.x.toFixed(2)},${(4 - point.y).toFixed(2)}`;
        }
        for (const { polygon, corners } of faces) {
            polygon.setAttribute('points', corners.map(i => projected[i]).join(' '));
        }
    };
}
