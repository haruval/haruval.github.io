import { Vector3 } from '/portfolio/vendor/three/three.module.js';

const tau = Math.PI * 2;
const bark = {
    birch: [0x9d8991, 0xb9b1b0, 0xd5ccc4, 0xeee5d9, 0xfff6e3],
    pine: [0x473f51, 0x624e58, 0x7a5854, 0x966e60, 0xbc9278],
    cedar: [0x433e4e, 0x5d4b50, 0x805f59, 0x986957, 0xb48268],
    cherry: [0x493653, 0x624258, 0x795062, 0x986271, 0xb67979],
    maple: [0x433450, 0x604354, 0x7c5550, 0x925f4f, 0xb88361],
    willow: [0x453d4c, 0x5c5054, 0x74605b, 0x897665, 0xa18770]
};

function offset(point, angle, length, rise) {
    return new Vector3(
        point.x + Math.cos(angle) * length,
        point.y + rise,
        point.z + Math.sin(angle) * length
    );
}

export function growTree(x, z, size, species, random, triangle, sprays, style) {
    const birch = species === 'birch';
    const conifer = species === 'pine' || species === 'cedar';
    const willow = species === 'willow';
    const wood = bark[species];
    const [shadow, middle, light] = style.leaves;
    const phase = random.range(0, tau);
    const base = new Vector3(x, -.07, z);
    const radius = (birch ? .14 : willow ? .39 : .27) * size * random.range(.79, 1.18);
    const height = size * random.range(.88, 1.21) * (conifer ? 10 : birch ? 8.8 : willow ? 5.7 : 6.3);

    function face(a, b, c, color) {
        triangle(a.toArray(), b.toArray(), c.toArray(), color);
    }

    // A shared ring at each bend keeps the wood watertight. Taper and
    // irregular longitudinal ridges follow the entire length of a limb.
    function woodTube(points, radii, sides, trunk = false) {
        const tangent = points.at(-1).clone().sub(points[0]).normalize();
        const axis = Math.abs(tangent.y) > .9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
        const u = axis.cross(tangent).normalize();
        const v = tangent.clone().cross(u);
        const normals = Array.from({ length: sides }, (_, i) => {
            const a = phase + i * tau / sides;
            return u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a))
                .multiplyScalar(random.range(.88, 1.12));
        });
        let previous;
        points.forEach((point, k) => {
            const ring = normals.map(n => point.clone().addScaledVector(n, radii[k]));
            if (previous) {
                for (let i = 0; i < sides; i++) {
                    const j = (i + 1) % sides;
                    const n = normals[i];
                    const strength = n.x * 1.1 + n.y + n.z * .9 + random.range(-.48, .48);
                    const shade = Math.max(0, Math.min(4, Math.round(2 + strength)));
                    const a = previous[i], b = previous[j], c = ring[i], d = ring[j];
                    face(a, b, c, wood[shade]);
                    face(b, c, d, wood[shade]);
                    if (!trunk) continue;
                    // Bark slivers sit on a single triangular face, just above the surface.
                    for (let s = 0; s < (birch ? 4 : 2); s++) {
                        const start = a.clone().lerp(c, random.range(.04, .84));
                        const p = start.lerp(b, random.range(.02, .21)).addScaledVector(n, .002);
                        const q = p.clone().lerp(b, birch ? random.range(.3, .82) : random.range(.04, .16));
                        const r = p.clone().lerp(c, birch ? random.range(.012, .06) : random.range(.3, .94));
                        face(p, q, r, birch ? random.pick([0x66586a, 0x8d7c80, 0x50455a]) : wood[Math.max(0, shade - 1)]);
                    }
                }
            }
            previous = ring;
        });
    }

    const trunkHeight = conifer ? height : Math.max(2.6, height * (birch ? .8 : .53));
    const lean = random.range(.15, willow ? .85 : .55) * size;
    const trunk = [base];
    for (let i = 1; i <= 4; i++) {
        const t = i / 4;
        const point = offset(base, phase, lean * t, trunkHeight * t);
        trunk.push(offset(point, phase + 1.57, Math.sin(t * 5) * (conifer ? .06 : .18) * size, 0));
    }
    woodTube(trunk, [1.56, 1, .85, .67, conifer ? .03 : .53].map(r => r * radius), 9, true);
    for (let i = 0; i < 5; i++) {
        const a = phase + i * tau / 5 + random.range(-.38, .38);
        const start = base.clone().lerp(trunk[1], Math.min(.64, radius * 2.1 / (trunkHeight / 4)));
        const elbow = offset(base, a, radius * 1.8, .15);
        const tip = offset(elbow, a + random.range(-.45, .45), random.range(.32, .73) * size, -.18);
        woodTube([start, elbow, tip], [radius * .74, radius * .53, .012], 4);
    }

    if (conifer) {
        const cedar = species === 'cedar';
        const tiers = cedar ? 6 : 9;
        const bottom = Math.min(.66, random.range(2.7, 3.6) / trunkHeight);
        const width = size * random.range(1.55, 2.45);
        for (let layer = 0; layer < tiers; layer++) {
            const f = layer / tiers;
            const t = bottom + (1 - bottom) * f;
            const k = Math.floor(t * 4);
            const stem = trunk[k].clone().lerp(trunk[k + 1], t * 4 - k);
            const span = width * Math.pow(1 - f, cedar ? .4 : .7);
            const count = cedar ? 8 : 10;
            const top = offset(stem, 0, 0, (1 - bottom) * trunkHeight / tiers * 1.6);
            for (let i = 0; i < count; i++) {
                const angle = phase + i * tau / count + layer * 2.4;
                const reach = span * random.range(.77, 1.13);
                const drop = reach * (cedar ? .06 : .29);
                const ridge = offset(stem, angle, reach * .61, -drop * .35);
                const tip = offset(stem, angle, reach, -drop + random.range(-.08, .09));
                const tint = Math.sin(angle + .8) > random.range(-.65, .7) ? light : middle;
                for (const side of [-1, 1]) {
                    const flank = offset(stem, angle + side * 3.7 / count, reach * .66, -drop - .11 * size);
                    const fringe = offset(stem, angle + side * .18, reach * random.range(.74, .96), -drop - .19 * size);
                    face(top, ridge, flank, style.snow ? 0xfff9f2 : tint);
                    face(ridge, flank, fringe, style.snow ? 0xd7e2ed : middle);
                    face(ridge, fringe, tip, tint);
                    face(stem, flank, tip, shadow);
                    if (cedar) {
                        const curl = offset(fringe, angle + side * .25, .18 * size, .19 * size);
                        face(ridge, fringe, curl, style.snow ? 0xf4f5ef : light);
                    }
                }
            }
        }
        return;
    }

    const branchCount = birch ? 9 : willow ? 6 : 7;
    const spread = size * (birch ? 1.12 : willow ? 2.42 : species === 'maple' ? 2.1 : 2.55);
    const tint = random.pick([0xfffaff, 0xf6e8f4, 0xfff6de, 0xffeeee, 0xe5f1f2]);
    for (let i = 0; i < branchCount; i++) {
        const angle = phase + i * 2.4 + random.range(-.3, .3);
        const f = i / (branchCount - 1);
        const branchLevel = 2.58 + 1.42 * f;
        const segment = Math.min(3, Math.floor(branchLevel));
        const from = trunk[segment].clone().lerp(trunk[segment + 1], branchLevel - segment);
        const reach = spread * random.range(.74, 1.21) * (1 - f * .47);
        const rise = Math.max(1.14, height * (.6 + .4 * f) - from.y);
        const joint = offset(from, angle, reach * .49, rise * random.range(.3, .72));
        const end = offset(joint, angle + random.range(-.6, .6), reach * .34, rise * .32);
        woodTube([from, joint, end], [radius * .53, radius * .33, radius * .17], 5);
        for (const side of [-1, 1]) {
            const tip = offset(end, angle + side * .86, reach * .5, rise * random.range(.08, .42));
            const twig = offset(tip, angle + side * 1.3, reach * .19, .38 * size);
            woodTube([end, tip, twig], [radius * .18, radius * .095, .007], 3);
            const crown = birch ? 1.63 : willow ? 1.87 : 2.14;
            sprays.push({
                center: tip, radius: crown * size * random.range(.82, 1.17),
                aspect: birch ? .83 : 1.36, angle: random.range(-.45, .45), tint
            });
            if (!birch || side === 1) {
                sprays.push({ center: twig, radius: crown * size * .78, aspect: 1.13, angle: side * .36, tint });
            }
            if (!willow) continue;
            // Thin pendulous branchlets, with opposite rows of pointed leaves.
            for (let j = 0; j < 4; j++) {
                const anchor = offset(tip, angle + side * .45, random.range(-.34, .52), .1);
                const length = Math.min(anchor.y - 1.48, random.range(1.1, 3.3) * size);
                let prev = anchor;
                for (let k = 1; k <= 5; k++) {
                    const next = offset(anchor, angle, .26 * Math.sin(k * .69), -length * k / 5);
                    const leaf = offset(next, angle + (k % 2 ? 1.4 : -1.4), random.range(.08, .22), -.19);
                    face(prev, next, leaf, k % 2 ? middle : light);
                    face(prev, next, offset(prev, angle, -.085, -.15), shadow);
                    prev = next;
                }
            }
        }
    }
}
