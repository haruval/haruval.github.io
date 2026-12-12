import { BoxGeometry, ShaderMaterial } from '/portfolio/vendor/three/three.module.js';

// Subdivide each face so the corners can roll smoothly onto the sides.
// The vertex shader sizes the fillet in layout pixels as the panel resizes.
export const jellyBox = new BoxGeometry(1, 1, 1, 32, 32, 16);

const vertexShader = `
    uniform vec3 dimensions;
    varying vec3 point, surface, viewNormal, eye;

    void main() {
        vec3 p = position;
        #ifdef LETTERS
            point = position;
            surface = normal;
            viewNormal = normalMatrix * normal;
        #else
            vec3 halfSize = dimensions * .5;
            #if defined(CAP) || defined(TRACK) || defined(BEAD)
                float radius = .48 * dimensions.z;
            #else
                float radius = min(.46 * dimensions.z, .14 * min(dimensions.x, dimensions.y));
            #endif
            vec3 grid = position * 4.;
            vec3 core = clamp(grid, -1., 1.);
            surface = normalize(grid - core);
            vec3 rounded = (halfSize - radius) * core + radius * surface;

            // A slight crown on each face gives the gel a soft silhouette.
            point = rounded / halfSize;
            vec3 curve = 1. - point * point;
            rounded.xy *= 1. + .024 * curve.yx;
            rounded.z += .28 * radius * curve.x * curve.y * surface.z;
            vec3 crown = vec3(point.xy * curve.yx * radius / halfSize.xy, 0.);
            viewNormal = normalMatrix * (dimensions * (surface + .56 * crown));
            p = rounded / dimensions - vec3(0., 0., .5);
        #endif
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        eye = -mv.xyz;
        gl_Position = projectionMatrix * mv;
    }
`;

const fragmentShader = `
    uniform sampler2D ink;
    uniform vec2 resolution;
    uniform vec3 dimensions;
    uniform vec3 light, face, accent, page, glint, paper;
    #ifdef HAS_CAP
        uniform vec3 capSize;
    #endif
    #ifdef CAP
        uniform float lift;
    #endif
    #ifdef MENU
        uniform vec4 menuLayout;
    #endif
    varying vec3 point, surface, viewNormal, eye;

    // Highlights from a broad window and its brighter inner reflection.
    float shine(vec3 n, vec3 h, float sharpness) {
        return pow(max(dot(n, normalize(h)), 0.), sharpness);
    }

    #ifndef LETTERS
    // Small pockets of air suspended inside the gel, with a lit lower rim.
    float bubbles(vec2 uv) {
        vec2 cell = floor(uv);
        vec3 seed = fract(vec3(cell.xyx) * vec3(.1031, .1030, .0973));
        seed += dot(seed, seed.yzx + 33.33);
        seed = fract((seed.xxy + seed.yxx) * seed.zyx);
        vec2 offset = fract(uv) - (.18 + .64 * seed.xy);
        float radius = .024 + .088 * pow(seed.z, 4.);
        float d = length(offset) / radius;
        float ring = 1. - smoothstep(.68, 1.08, d);
        float spark = 1. - smoothstep(.10, .46, length(offset / radius - vec2(-.28, .39)));
        return ring * (.14 + .50 * smoothstep(.36, .92, d) + .72 * spark);
    }
    #endif

    void main() {
        vec3 n = normalize(viewNormal);
        vec3 v = normalize(eye);
        vec3 local = normalize(surface);
        vec2 screen = gl_FragCoord.xy / resolution;
        float grazing = 1. - clamp(dot(n, v), 0., 1.);
        vec3 key = v + vec3(-.68, .70, .22);
        vec3 fill = v + vec3(.88, .24, .40);
        vec3 color;
        float opacity = 1.;

        #ifdef LETTERS
            // Diffuse candy center, deeper edges and a bright reflection in each stroke.
            float top = .5 + .5 * cos(5.93 * point.y + 2.1);
            color = mix(accent, face, .12 + .28 * top + .16 * n.y);
            color *= 1. - .44 * grazing;
            color = mix(color, light, .46 * pow(max(-n.y, 0.), 4.));
            float gleam = .52 * shine(n, key, 10.) + .95 * shine(n, key, 72.)
                        + .74 * shine(n, v + vec3(-.85, .1, .25), 64.)
                        + .84 * shine(n, v + vec3(-.12, .96, .22), 56.)
                        + .26 * shine(n, fill, 26.);
            color = mix(color, vec3(1.), min(.98, gleam + .50 * pow(grazing, 4.)));
            color = mix(color, page, .08 * texture2D(ink, screen).a);
        #elif defined(BEAD)
            color = mix(face, accent, (.28 + .32 * grazing - .23 * n.y) * smoothstep(.1, .8, page.g));
            color = mix(color, light, .64 * smoothstep(.3, .9, -n.y));
            color *= 1. - .42 * grazing;
            float gleam = .32 * shine(n, key, 12.) + 1.2 * shine(n, key, 75.)
                        + .92 * shine(n, v + vec3(.5, .86, .22), 158.)
                        + .54 * shine(n, v + vec3(.62, -.94, .08), 28.);
            color = mix(color, vec3(1.), min(1., gleam + .75 * pow(grazing, 3.)));
        #else
            float side = 1. - smoothstep(.25, 1., local.z);
            float height = .5 + .5 * point.y;
            float edge = max(abs(point.x), abs(point.y));
            float rim = smoothstep(.62, 1., edge);
            float depth = .08 + .32 * rim + .24 * side;

            // Let light pool toward the bottom, with denser color at the edges.
            color = mix(face, light, smoothstep(.18, 1.25, height - .12 * point.x));
            color = mix(color, accent, depth);
            color = mix(color, page, .20 * (1. - rim));
            color *= 1. - .20 * side;
            float pool = smoothstep(.44, .99, -point.y) * (1. - .80 * abs(local.y));
            color = mix(color, light, .67 * pool);

            // Bend the existing forest image through the curved surface.
            vec3 ray = refract(-v, n, .74);
            vec2 shift = (ray.xy + v.xy) * vec2(resolution.y / resolution.x, 1.);
            float line = texture2D(ink, screen + .09 * shift).a;
            float clearEdge = smoothstep(.32, .94, length(point.xy));
            color = mix(color, glint, line * (.10 + .52 * clearEdge));

            vec2 uv = point.xy * dimensions.xy / sqrt(dimensions.x * dimensions.y);
            float air = bubbles(uv * 3.7 + vec2(.76, .13) * point.z + .6 * v.xy);
            color = mix(color, vec3(1.), air * clearEdge * smoothstep(.68, .99, local.z));

            // A soft white perimeter, curved reflections and narrow glints.
            float fresnel = pow(grazing, 3.);
            float gloss = .32 * shine(n, key, 18.) * rim + .15 * shine(n, fill, 14.);
            gloss += .88 * shine(n, key, 154.) * (1. - smoothstep(.06, .74, abs(point.x + .34)));
            gloss += .84 * shine(n, fill, 148.) * (1. - smoothstep(.14, .83, abs(point.y - .28)));

            // Narrow reflections wrap around the bevels and taper at their ends.
            float bevel = local.z + .06 * n.x;
            float arc = 1. - smoothstep(.02, .10, abs(bevel - .76));
            float upper = 1. - smoothstep(.13, .44, distance(point.xy, vec2(-.74, .82)));
            float lower = 1. - smoothstep(.18, .72, distance(point.xy, vec2(.66, -.84)));
            gloss += arc * (.94 * upper + .62 * lower);
            gloss += .37 * pow(max(-local.y, 0.), 2.) * (1. - smoothstep(.2, .98, abs(point.x)));
            #ifdef TRACK
                // A milky, transparent base with a denser rim and light pooling underneath.
                float shade = .56 * max(-n.y, 0.) + .34 * side;
                color = mix(vec3(1.), vec3(.61, .62, .76), shade);
                color = mix(color, vec3(1.), .47 * pool + .18 * air);
                gloss += .64 * (1. - smoothstep(.02, .16, abs(n.y - .66)));
                opacity = min(1., .44 + .24 * rim + .22 * side + .66 * gloss + fresnel + .24 * air);
            #endif
            #ifdef CAP
                // A saturated center under the white label, with light caught in the edges.
                vec3 tint = mix(face * .58, accent * .86, smoothstep(.3, .8, page.g));
                float border = smoothstep(.48, .98, edge);
                color = mix(tint, color, .07 + .43 * border + .14 * pool + .10 * lift);
                color *= 1. - .32 * side;
                gloss *= .06 + (.94 + .37 * lift) * border;
            #endif
            #ifdef FROSTED
                // Preserve the glossy rim while diffusing lines behind longer copy.
                vec2 inset = (1. - abs(point.xy)) * dimensions.xy * .5;
                float feather = min(52., .14 * min(dimensions.x, dimensions.y));
                float frost = smoothstep(.04 * feather, feather, min(inset.x, inset.y));
                color = mix(color, paper, .79 * frost);
                gloss *= 1. - .94 * frost;
            #endif
            color = mix(color, vec3(1.), min(.98, gloss + .84 * fresnel));
            #ifdef MENU
                // Repeat one soft shadow at the measured spacing of the HTML links.
                vec2 p = (point.xy * .5 - vec2(.028, -.016)) * dimensions.xy;
                float pitch = menuLayout.z;
                float row = clamp((floor(p.y / pitch) + .5) * pitch, -menuLayout.w, menuLayout.w);
                vec2 d = abs(p - vec2(0., row)) - .5 * menuLayout.xy;
                float radius = .36 * menuLayout.y;
                float dist = length(max(d + radius, 0.)) - radius;
                color *= .77 + .23 * smoothstep(-.14, .23, dist / menuLayout.y);
            #endif
            #ifdef HAS_CAP
                // A soft contact shadow on the header just below the smaller jelly.
                vec2 corner = (vec2(1. + point.x, 1. - point.y) * dimensions.xy - capSize.xy) * .5;
                vec2 d = abs(corner - vec2(4., 3.)) - capSize.xy * .5 + 17.;
                color *= .76 + .24 * smoothstep(8., 32., length(max(d, 0.)));
            #endif
        #endif
        gl_FragColor = vec4(color, opacity);
    }
`;

export function jellyMaterial(uniforms, kind) {
    const defines = {};
    if (kind === 'name') defines.LETTERS = 1;
    if (kind === 'cap') defines.CAP = 1;
    if (kind === 'menu') defines.MENU = 1;
    if (kind === 'track') defines.TRACK = 1;
    if (kind === 'bead') defines.BEAD = 1;
    if (kind === 'bio' || kind === 'card') defines.FROSTED = 1;
    return new ShaderMaterial({
        uniforms,
        defines,
        transparent: kind === 'track',
        vertexShader,
        fragmentShader,
    });
}
