const TAU = Math.PI * 2;
const grasses = [
    [0x467c77, 0x64988a, 0x91bc98],
    [0x669b83, 0x91bc98, 0xb4d69b],
    [0x92b980, 0xbad488, 0xd8df89],
];
const flowerColors = {
    cherry: [0xfff9dd, 0xff94b5, 0xffc2c9, 0xffdf82],
    birch: [0xfffdf4, 0xffd157, 0xa89be3, 0x8bade9],
    maple: [0xffd779, 0xf39255, 0xf7e6a9],
    willow: [0xb6acfa, 0xecc4ff, 0xfff7ed],
    pine: [0xd7b2ff, 0x9098ee, 0xffe9b4],
    cedar: [0xf98881, 0xfdd99d, 0xffe3a3],
};
const petals = [0xffbcc5, 0xffd4dc, 0xffecdf, 0xea94a7];

export function populateMeadow(frame, rng, addTriangle, style) {
    const { kind, snow, pathWidth, leaves, grass } = style;
    const conifers = kind === 'pine' || kind === 'cedar';
    const meadow = kind === 'cherry' || kind === 'birch';
    const grassColors = snow ? [[0x76879a, 0xb5c4d1, 0xe9faff]]
        : kind === 'maple' ? [[0x95774c, grass, 0xe6b674], [0x8b7648, 0xd3aa5b, 0xffdd97]]
        : [grasses[0], [0x588471, grass, 0xb4d69b], grasses[conifers ? 1 : 2]];
    const flowerPalette = flowerColors[kind];

    function point(t, offset) {
        const { x, z, rx, rz } = frame.at(t);
        return [x + rx * offset, z + rz * offset];
    }

    function tuft(x, z, scale, colors) {
        const count = rng.int(13, 22);
        for (let i = 0; i < count; i++) {
            const angle = rng.next() * TAU;
            const dx = Math.cos(angle), dz = Math.sin(angle);
            const radius = rng.next();
            const bx = x + radius * dx * .31, bz = z + radius * dz * .31;
            const h = scale * rng.range(.5, 1.2) * (1 - radius * .45);
            const w = h * rng.range(.055, .13);
            const bend = (.15 + radius * .7) * h;
            const left = [bx - dz * w, 0, bz + dx * w];
            const right = [bx + dz * w, 0, bz - dx * w];
            const tip = [bx + dx * bend, h, bz + dz * bend];
            const shade = rng.chance(.55) ? 0 : 1;
            if (h < .21) {
                addTriangle(left, right, tip, colors[shade + 1]);
                continue;
            }
            const mx = bx + dx * bend * .27, mz = bz + dz * bend * .27;
            const a = [mx - dz * w * .6, h * .63, mz + dx * w * .6];
            const b = [mx + dz * w * .6, h * .63, mz - dx * w * .6];
            addTriangle(left, right, a, colors[shade]);
            addTriangle(a, right, b, colors[shade]);
            addTriangle(a, b, tip, colors[shade + 1]);
        }
    }

    function fern(x, z) {
        const phase = rng.next() * TAU;
        for (let i = 0; i < 5; i++) {
            const angle = phase + TAU * i / 5 + rng.range(-.35, .35);
            const dx = Math.cos(angle), dz = Math.sin(angle);
            const reach = rng.range(.36, .75), height = rng.range(.26, .54);
            // Leaves alternate along a curved central stem and taper at the tip.
            function leaf(t, side = 0) {
                return [
                    x + dx * reach * t - dz * side,
                    height * t * (3.1 - 2.35 * t) + Math.abs(side) * .32,
                    z + dz * reach * t + dx * side,
                ];
            }
            for (let j = 0; j < 7; j++) {
                const t = j / 7;
                const a = leaf(t), b = leaf(t + 1 / 7);
                addTriangle(a, b, leaf(t + .07, .025), 0x467c77);
                if (!j) continue;
                for (const side of [-1, 1]) {
                    const width = reach * (.29 - .21 * t) * side;
                    const tip = leaf(t + .15, width);
                    const fold = leaf(t + .055, width * .58);
                    addTriangle(a, fold, tip, 0x528d78);
                    addTriangle(fold, tip, b, rng.pick(grasses[1]));
                }
            }
        }
    }

    function flower(x, z, color) {
        const h = rng.range(.26, .61);
        const cx = x + rng.range(-.08, .08);
        const center = [cx, h, z];
        const size = rng.range(.052, .092);
        addTriangle([x - .008, 0, z], [x + .008, 0, z], center, 0x467c77);
        addTriangle([x, 0, z - .008], [x, 0, z + .008], center, 0x669b83);
        const phase = rng.next() * TAU;
        const tilt = rng.range(-.7, .7);
        for (let j = 0; j < 5; j++) {
            const angle = phase + TAU * j / 5;
            const dx = size * Math.cos(angle), dz = size * Math.sin(angle);
            const tip = [cx + dx, h + size * .4 + dz * tilt, z + dz];
            for (const s of [-.38, .38]) {
                const edge = [cx + dx * .7 - dz * s, h + size * .16 + dz * tilt * .7, z + dz * .7 + dx * s];
                addTriangle(center, edge, tip, color);
            }
        }
        const r = size * .35;
        addTriangle([cx - r, h + r, z], [cx + r, h + r, z], [cx, h, z + r], 0xf7ad4f);
    }

    function pebble(x, z, size) {
        const top = [x - size * .2, .018 + size * .6, z];
        const base = [];
        for (let i = 0; i < 6; i++) {
            const angle = TAU * i / 6;
            const r = rng.range(.8, 1.2) * size;
            base.push([x + Math.cos(angle) * r, .012, z + Math.sin(angle) * r * .76]);
        }
        const faces = [0x9e9292, 0xbaabab, 0xe4cfbf, 0xdac6b5, 0xbeb4ac, 0xa79799];
        for (let i = 0; i < 6; i++) addTriangle(base[i], base[(i + 1) % 6], top, faces[i]);
    }

    function boulder(x, z, size) {
        const phase = rng.next() * TAU;
        const height = size * rng.range(.6, 1.25);
        const top = [x + size * .16, height, z];
        const base = [], rim = [];
        const stone = snow ? [0x70869c, 0x7e98ab, 0x99acbf] : [0x645966, 0x847a7c, 0x988785];
        const cap = snow ? [0xcadced, 0xdceafa, 0xfffaff] : [0x708457, 0x8eac65, 0xa9bc78];
        for (let i = 0; i < 8; i++) {
            const angle = phase + TAU * i / 8;
            const radius = size * rng.range(.85, 1.15);
            const dx = Math.cos(angle) * radius, dz = Math.sin(angle) * radius * .83;
            base.push([x + dx, -.06, z + dz]);
            rim.push([x + dx * .76, height * rng.range(.46, .82), z + dz * .76]);
        }
        for (let i = 0; i < 8; i++) {
            const j = (i + 1) % 8;
            addTriangle(base[i], rim[i], base[j], rng.pick(stone));
            addTriangle(rim[i], base[j], rim[j], rng.pick(stone));
            addTriangle(rim[i], top, rim[j], rng.pick(cap));
        }
    }

    function mushroom(x, z, size, color) {
        const radius = size * .57;
        const peak = [x, size, z];
        const center = [x, size * .68, z];
        const edge = [];
        for (let i = 0; i < 8; i++) {
            const a = TAU * i / 8;
            edge.push([x + radius * Math.cos(a), size * .61, z + radius * Math.sin(a)]);
        }
        for (let i = 0; i < 8; i++) {
            const a = edge[i], b = edge[(i + 1) % 8];
            addTriangle(peak, a, b, color);
            addTriangle(center, a, b, 0xffdeb6);
            if (i % 2 === 0) {
                const spot = (u, v) => peak.map((value, axis) =>
                    value + u * (a[axis] - value) + v * (b[axis] - value) + (axis === 1 ? .002 : 0));
                addTriangle(spot(.32, .05), spot(.56, .16), spot(.12, .48), 0xfff4de);
            }
        }
        for (let i = 0; i < 4; i++) {
            const stem = (n, y) => [x + radius * .27 * Math.cos(n * TAU / 4), y, z + radius * .27 * Math.sin(n * TAU / 4)];
            const h = center[1];
            addTriangle(stem(i, 0), stem(i + 1, 0), stem(i, h), 0xead2b8);
            addTriangle(stem(i + 1, 0), stem(i + 1, h), stem(i, h), 0xffe8ca);
        }
    }

    function reed(x, z) {
        const h = rng.range(.65, 1.32);
        const bend = rng.range(-.22, .22);
        const stem = [x + bend, h, z];
        addTriangle([x - .016, 0, z], [x + .016, 0, z], stem, 0x6b8c5e);
        addTriangle([x, 0, z - .016], [x, 0, z + .016], stem, 0x6b8c5e);
        for (let i = 0; i < 4; i++) {
            const a = TAU * i / 4;
            const b = TAU * (i + 1) / 4;
            const head = angle => [stem[0] + .035 * Math.cos(angle), h + .09, z + .035 * Math.sin(angle)];
            addTriangle(stem, head(a), head(b), 0x996044);
            addTriangle(head(a), head(b), [x + bend * 1.08, h + .22, z], 0xbf8f62);
        }
    }

    // Pairs of leaves grow along the shoots. In winter the bare tips
    // break through the snow, carrying small clusters of berries.
    function shrub(x, z, size) {
        const phase = rng.next() * TAU;
        const leafColors = kind === 'maple' ? leaves : rng.pick(grassColors);
        const berry = rng.pick([0xcc4251, 0xff775c, 0xe16b55]);
        for (let i = 0; i < 8; i++) {
            const a = phase + i * 2.4;
            const dx = Math.cos(a), dz = Math.sin(a);
            const reach = rng.range(.15, .8) * size;
            const h = size - reach * .54;
            const shoot = (t, side = 0, rise = 0) => [
                x + dx * reach * t - dz * side, h * t + rise, z + dz * reach * t + dx * side,
            ];
            const top = shoot(1);
            addTriangle(shoot(0, -.016), top, shoot(0, .016), 0x694452);
            for (let j = 2; j < 7; j++) {
                const t = j / 7, side = j % 2 === 0 ? -1 : 1;
                const w = side * size * (snow ? .13 : .28);
                const tip = shoot(t, w, size * .13);
                if (snow) {
                    addTriangle(shoot(t), shoot(t - .034), tip, 0x875c61);
                } else {
                    const mid = shoot(t, w * .5, size * .11);
                    addTriangle(shoot(t), shoot(t + .145, w * .38), mid, leafColors[0]);
                    addTriangle(mid, shoot(t + .145, w * .38), tip, leafColors[1]);
                    addTriangle(shoot(t), shoot(t - .045, w * .47), tip, leafColors[2]);
                }
            }
            if (snow || rng.chance(.35)) {
                const [bx, by, bz] = top;
                const r = .03;
                const back = [bx, by, bz - r], front = [bx, by, bz + r];
                const left = [bx - r, by, bz], right = [bx + r, by, bz];
                const peak = [bx, by + r, bz], bottom = [bx, by - r, bz];
                const ring = [back, right, front, left];
                for (let j = 0; j < 4; j++) {
                    const next = ring[(j + 1) % 4];
                    addTriangle(ring[j], next, peak, berry);
                    addTriangle(ring[j], next, bottom, 0xaf3b52);
                }
            }
        }
    }

    for (const side of [-1, 1]) {
        // Color and height stay consistent within a patch, with gaps between patches.
        const density = snow ? .4 : rng.range(.92, 1.32);
        for (let i = 0; i < frame.len * density; i++) {
            const t = rng.range(0, frame.len);
            const offset = pathWidth + .16 + rng.next() ** 2 * 4.2;
            const scale = snow ? rng.range(.12, .34) : rng.range(.2, kind === 'willow' ? .85 : .56);
            const colors = rng.pick(grassColors);
            for (let j = 0; j < 3; j++) {
                const u = Math.min(frame.len, Math.max(0, t + rng.range(-.5, .5)));
                tuft(...point(u, side * (offset + rng.range(-.13, .42))), scale, colors);
            }
        }

        for (let t = rng.range(.2, 2.2); t < frame.len; t += rng.range(2.1, 4.5)) {
            const size = rng.range(.25, conifers ? 1.15 : .72);
            const [x, z] = point(t, side * (pathWidth + size + rng.range(.15, 3)));
            boulder(x, z, size);
            for (let j = rng.int(2, 5); j > 0; j--) {
                const angle = TAU * rng.next();
                boulder(x + Math.cos(angle) * size, z + Math.sin(angle) * size, size * rng.range(.16, .53));
            }
        }

        const bushes = rng.range(1.9, 3.9);
        for (let t = rng.next() * bushes; t < frame.len; t += bushes * rng.range(.7, 1.4)) {
            const [x, z] = point(t, side * (pathWidth + rng.range(.8, 4.3)));
            shrub(x, z, rng.range(.55, 1.23));
        }

        if (!snow) {
            for (let t = rng.range(.2, 1.5); t < frame.len; t += rng.range(1.4, 3.5)) {
                const [x, z] = point(t, side * (pathWidth + rng.range(.35, 2.6)));
                if (kind === 'willow') {
                    for (let j = rng.int(7, 13); j > 0; j--) reed(x + rng.range(-.4, .4), z + rng.range(-.4, .4));
                } else if (!meadow || rng.chance(.5)) {
                    fern(x, z);
                }
            }
            for (let t = rng.range(0, 1); t < frame.len; t += rng.range(.85, 1.75)) {
                const [x, z] = point(t, side * (pathWidth + rng.range(.18, 1.75)));
                if ((conifers || kind === 'maple') && rng.chance(.5)) {
                    const color = rng.pick([0xbe482e, 0xd87339, 0xe08243]);
                    for (let j = rng.int(2, 5); j > 0; j--) {
                        mushroom(x + rng.range(-.35, .35), z + rng.range(-.35, .35), rng.range(.15, .39), color);
                    }
                } else {
                    const color = rng.pick(flowerPalette);
                    for (let j = rng.int(4, meadow ? 11 : 7); j > 0; j--) {
                        flower(x + rng.range(-.4, .4), z + rng.range(-.45, .45), color);
                    }
                }
            }
        }
        for (let i = 0; i < frame.len * 2; i++) {
            const edge = rng.chance(.8);
            const offset = edge ? pathWidth + rng.range(-.1, .8) : rng.next() * pathWidth;
            pebble(...point(rng.next() * frame.len, side * offset), edge ? rng.range(.05, .22) : rng.range(.025, .06));
        }
    }

    if (snow) return;
    const debris = kind === 'cherry' ? petals : leaves;
    const count = frame.len * (kind === 'maple' ? 24 : rng.range(5, 15));
    for (let i = 0; i < count; i++) {
        const [x, z] = point(rng.next() * frame.len, rng.sign() * (pathWidth + .42) * Math.sqrt(rng.next()));
        const angle = rng.next() * TAU;
        const radius = rng.range(.021, kind === 'maple' ? .11 : .059);
        const dx = radius * Math.cos(angle), dz = radius * Math.sin(angle);
        const a = [x - dx, .014, z - dz], b = [x + dx, .024, z + dz];
        const color = rng.pick(debris);
        const width = conifers ? .15 : .59;
        for (const side of [-width, width]) addTriangle(a, b, [x - side * dz, .017, z + side * dx], color);
    }
}
