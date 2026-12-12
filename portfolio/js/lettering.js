import { ExtrudeGeometry, Mesh, ShapePath } from '/portfolio/vendor/three/three.module.js';

// Keep the name's HTML for layout, selection and screen readers.
export async function makeLettering(heading, nameMaterial) {
    const response = await fetch('/portfolio/fonts/zen-headings.json');
    if (!response.ok) throw new Error('Missing heading outlines');
    const { glyphs, unitsPerEm } = await response.json();
    const style = getComputedStyle(heading);
    const em = parseFloat(style.fontSize);
    const tracking = parseFloat(style.letterSpacing) * unitsPerEm / em;
    const leading = parseFloat(style.lineHeight) * unitsPerEm / em;
    const lines = Array.from(heading.children);
    const shapes = [];

    lines.forEach((line, i) => {
        let x = 0;
        const y = -i * leading;
        for (const letter of line.textContent.trim().toLowerCase()) {
            const { advance, path } = glyphs[letter];
            const outline = new ShapePath();
            for (const [op, a, b, c, d] of path) {
                if (op === 'M') outline.moveTo(x + a, y + b);
                if (op === 'L') outline.lineTo(x + a, y + b);
                if (op === 'Q') outline.quadraticCurveTo(x + a, y + b, x + c, y + d);
                if (op === 'Z') outline.currentPath.closePath();
            }
            shapes.push(...outline.toShapes());
            x += advance + tracking;
        }
    });

    const geometry = new ExtrudeGeometry(shapes, {
        depth: unitsPerEm * 0.2,
        curveSegments: 6,
        bevelThickness: 28,
        bevelSize: 27,
        bevelOffset: -4,
        bevelSegments: 6,
    });
    geometry.center();
    geometry.scale(1 / unitsPerEm, 1 / unitsPerEm, 1 / unitsPerEm);

    return new Mesh(geometry, nameMaterial);
}
