import * as THREE from '/portfolio/vendor/three/three.module.js';
import { makeRng, hashSeed, resolveSeed } from '/fun/forest/js/utils.js';

// Keep the seed-to-species mapping stable for saved links.
const habitats = [
    { kind: 'cherry', leaves: [0xae618d, 0xf3a6bd, 0xffe9de], grass: 0x9cbe90, trail: 0xf6c9ad, haze: 0xffecdd, sky: 0xffbdcd },
    { kind: 'birch', leaves: [0x698240, 0xcdd763, 0xfff6ad], grass: 0x98b573, trail: 0xdbc290, haze: 0xfff2ca, sky: 0x9ddddd },
    { kind: 'maple', leaves: [0x983048, 0xf47142, 0xffc660], grass: 0xc79f61, trail: 0xe6b583, haze: 0xffcfaa, sky: 0xf68d83 },
    { kind: 'pine', leaves: [0x204765, 0x417b8d, 0x8cbebe], grass: 0xc7dfed, trail: 0xf1f6ff, haze: 0xdfeeff, sky: 0x949ad6, snow: true },
    { kind: 'willow', leaves: [0x276362, 0x72b38b, 0xc9ed95], grass: 0x76ae88, trail: 0xd6c59c, haze: 0xc0efe0, sky: 0x85c9d0 },
    { kind: 'cedar', leaves: [0x1e394c, 0x3b696b, 0x7eab87], grass: 0x71957b, trail: 0xc89c84, haze: 0xc2c4ed, sky: 0x8b80c7 },
];

export function visitSeed(current) {
    let seed = current === undefined ? resolveSeed() : crypto.getRandomValues(new Uint32Array(1))[0];
    if (current === undefined && new URLSearchParams(location.search).get('seed')) return seed;
    // Avoid back-to-back repeats while leaving shared seeds independent of history.
    try {
        const previous = current !== undefined ? current % habitats.length : Number(sessionStorage.getItem('lastGrove') ?? -1);
        if (seed % habitats.length === previous) seed = (seed + 1 + hashSeed(seed, 72) % (habitats.length - 1)) >>> 0;
        sessionStorage.setItem('lastGrove', seed % habitats.length);
    } catch { /* Private browsers may disable storage. */ }
    return seed;
}

export function season(seed) {
    const rng = makeRng(hashSeed(seed, 961));
    const habitat = habitats[seed % habitats.length];
    const evening = rng.chance(.25);
    const mist = rng.chance(.26);
    const hue = rng.range(-.06, .06);
    const shift = color => new THREE.Color(color).offsetHSL(hue, rng.range(-.04, .06), 0).getHex();
    const haze = new THREE.Color(habitat.haze);
    const sky = new THREE.Color(habitat.sky);
    if (evening) {
        haze.lerp(new THREE.Color(0xa18fce), .68);
        sky.lerp(new THREE.Color(0x434079), .85);
    }
    const trail = rng.next();
    let surface = 'earth';
    if (habitat.kind === 'willow' || (habitat.kind === 'cedar' && trail < .39)) surface = 'boards';
    else if (!habitat.snow && trail > .62) surface = 'stone';
    return {
        ...habitat, haze, sky, evening, mist,
        surface,
        companion: rng.pick(habitat.snow ? ['cedar', 'birch'] : ['cherry', 'birch', 'maple']),
        mixture: rng.range(.03, .34),
        clearingSide: rng.sign(),
        leaves: habitat.leaves.map(shift),
        grass: shift(habitat.grass),
        density: rng.range(.74, 1.23),
        slope: rng.range(.22, .88),
        phase: rng.range(0, Math.PI * 2),
        pathWidth: rng.range(1.04, 1.65),
        fog: mist ? rng.range(.072, .087) : rng.range(.042, .062),
        sun: new THREE.Vector3(rng.sign() * rng.range(5, 14), rng.range(7, 17), -rng.range(2, 12)),
        wind: rng.range(.12, .65) * rng.sign(),
        glow: evening || habitat.kind === 'willow',
    };
}
