import { ExtrudeGeometry, Mesh, ShapePath, ShaderMaterial } from '/portfolio/vendor/three/three.module.js';

// Keep the heading's HTML for layout, selection and screen readers. The
// outline subset contains just the letters used by these three headings.
export async function makeLettering(heading, white) {
    const response = await fetch('/portfolio/fonts/zen-headings.json');
    if (!response.ok) throw new Error('Missing heading outlines');
    const { glyphs, unitsPerEm } = await response.json();
    const style = getComputedStyle(heading);
    const em = parseFloat(style.fontSize);
    const tracking = parseFloat(style.letterSpacing) * unitsPerEm / em;
    const leading = parseFloat(style.lineHeight) * unitsPerEm / em;
    const lines = heading.children.length ? Array.from(heading.children) : [heading];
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
        depth: unitsPerEm * 0.24,
        curveSegments: 6,
        bevelThickness: 6,
        bevelSize: 4,
        bevelSegments: 2,
    });
    geometry.center();
    geometry.scale(1 / unitsPerEm, 1 / unitsPerEm, 1 / unitsPerEm);

    // Lit cut edges, with the original flat ink color on the front.
    const material = new ShaderMaterial({
        uniforms: { white: { value: white } },
        vertexShader: `
            varying float light;
            varying float front;
            void main() {
                vec3 n = normalize(normalMatrix * normal);
                light = 0.5 + 0.5 * dot(n, normalize(vec3(-0.5, 0.8, 0.4)));
                front = smoothstep(0.84, 1.0, normal.z);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            }
        `,
        fragmentShader: `
            uniform bool white;
            varying float light;
            varying float front;
            void main() {
                vec3 face = white ? vec3(1.) : vec3(0., 0., 1.);
                vec3 edge = mix(vec3(0.09, 0.12, 0.71), vec3(0.65, 0.78, 1.), light);
                gl_FragColor = vec4(mix(edge, face, front), 1.);
            }
        `,
    });
    return new Mesh(geometry, material);
}
