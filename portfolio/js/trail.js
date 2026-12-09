// Build directly in trail coordinates so boards and stones follow every bend.
export function layTrail(frame, style, rng, triangle) {
    if (style.surface === 'earth') return;
    const width = style.pathWidth;
    function point(t, d, y) {
        const f = frame.at(t);
        return [f.x + f.rx * d, y, f.z + f.rz * d];
    }
    function quad(a, b, c, d, color) {
        triangle(a, b, c, color);
        triangle(a, c, d, color);
    }
    if (style.surface === 'stone') {
        const steps = Math.round(frame.len / .8);
        for (let i = 0; i < steps; i++) {
            const t = (i + .5) / steps * frame.len;
            const center = (i % 2 ? .14 : -.14) + rng.range(-.13, .13);
            const shade = rng.pick([0xc7b8ad, 0xc4ada3, 0xbfaea5, 0xd1c0b7]);
            const rim = [];
            for (let j = 0; j < 9; j++) {
                const angle = j * 2 * Math.PI / 9;
                const z = t + Math.cos(angle) * rng.range(.28, .38);
                const x = center + Math.sin(angle) * width * rng.range(.42, .65);
                rim.push(point(z, x, .049));
            }
            const mid = point(t, center, .067);
            for (let j = 0; j < rim.length; j++) {
                const a = rim[j], b = rim[(j + 1) % rim.length];
                triangle(mid, a, b, shade);
                quad(a, b, [b[0], 0, b[2]], [a[0], 0, a[2]], 0x97897e);
            }
        }
        return;
    }

    const count = Math.ceil(frame.len / .32);
    for (let i = 0; i < count; i++) {
        const t = frame.len * i / count;
        const end = frame.len * (i + 1) / count - .016;
        const half = width * .85 + rng.range(-.03, .03);
        const y = .11 + rng.range(-.006, .006);
        const wood = rng.pick([0xc49373, 0xb0836c, 0xc49980, 0xb58b72, 0xbe947a]);
        quad(point(t,-half,y), point(t,half,y), point(end,half,y), point(end,-half,y), wood);
        quad(point(t,-half,0), point(t,half,0), point(t,half,y), point(t,-half,y), 0x6b514e);
        for (const side of [-1, 1]) {
            const d = side * half;
            quad(point(t,d,0), point(end,d,0), point(end,d,y), point(t,d,y), 0x88695b);
            const nail = side * (half - .11);
            const center = (t + end) / 2;
            quad(point(center-.015,nail,y+.005), point(center,nail+.015,y+.005),
                point(center+.015,nail,y+.005), point(center,nail-.015,y+.005), 0x594f54);
        }
        for (let k = 0; k < 4; k++) {
            const strip = rng.range(t + .02, end - .02);
            const x = rng.range(-half, half * .43);
            triangle(point(strip,x,y+.003), point(strip+.011,x+.17,y+.003),
                point(strip, x + rng.range(.24, half * .55), y+.003), 0x926956);
        }
    }
}
