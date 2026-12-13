import { BoxGeometry, Color, ShaderMaterial, Vector3 } from '/portfolio/vendor/three/three.module.js';

// Subdivide each face so the corners can roll smoothly onto the sides.
// The vertex shader sizes the fillet in layout pixels as the panel resizes.
export const jellyBox = new BoxGeometry(1, 1, 1, 32, 32, 16);

const vertexShader = `
    uniform vec3 dimensions;
    varying vec3 point, surface, viewNormal, eye;

    void main() {
        vec3 p = position;
        #ifdef LETTERS
            point = 2. * position / dimensions;
            surface = normal;
            viewNormal = normalMatrix * normal;
        #elif defined(BEAD)
            // Project the subdivided box onto a sphere with a circular silhouette.
            point = normalize(position);
            surface = point;
            viewNormal = normalMatrix * surface;
            p = .5 * point;
        #else
            vec3 halfSize = dimensions * .5;
            #ifdef ROUNDED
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

// Restore the forest captured before drawing the reading pane. The two
// distances are in framebuffer pixels, measured from the bottom of the canvas.
export const paneFade = `
    uniform vec2 paneEdge;
    vec4 fadeAtHinge(vec4 color) {
        float y = gl_FragCoord.y - paneEdge.x;
        if (paneEdge.y <= 0. || y >= paneEdge.y) return color;
        vec4 forest = texture2D(ink, gl_FragCoord.xy / resolution);
        return mix(forest, color, smoothstep(0., paneEdge.y, y));
    }
`;

const fragmentShader = `
    uniform sampler2D ink;
    uniform vec2 resolution;
    #ifdef READING_PANE
        ${paneFade}
    #endif
    uniform vec3 dimensions;
    uniform vec3 light, face, accent, page, glint, paper;
    #ifdef TRANSLUCENT
        uniform float baseOpacity;
    #endif
    #ifdef HAS_CAP
        uniform vec3 capSize;
    #endif
    #ifdef CAP
        uniform float lift;
    #endif
    #ifdef SOCKET
        uniform vec2 handleOffset;
    #endif
    #ifdef MENU
        uniform vec4 keyBounds[KEY_COUNT];
        uniform vec4 keyShape[KEY_COUNT];
    #endif
    varying vec3 point, surface, viewNormal, eye;

    // Highlights from a broad window and its brighter inner reflection.
    float shine(vec3 n, vec3 h, float sharpness) {
        return pow(max(dot(n, normalize(h)), 0.), sharpness);
    }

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

        float side = 1. - smoothstep(.25, 1., local.z);
        float height = .5 + .5 * point.y;
        #ifdef LETTERS
            float edge = length(local.xy);
        #elif defined(BEAD)
            float edge = length(point.xy);
        #else
            float edge = max(abs(point.x), abs(point.y));
        #endif
        float rim = smoothstep(.62, 1., edge);
        float depth = .08 + .32 * rim + .24 * side;

        // Let light pool toward the bottom, with denser color at the edges.
        color = mix(face, light, smoothstep(.18, 1.25, height - .12 * point.x));
        color = mix(color, accent, depth);
        color = mix(color, page, .20 * (1. - rim));
        color *= 1. - .20 * side;
        float pool = smoothstep(.44, .99, -point.y) * (1. - .80 * abs(local.y));
        color = mix(color, light, .67 * pool);

        #ifdef LETTERS
            // Keep the strokes legible against the pastel forest.
            color = mix(color, accent, .66 + .12 * rim - .13 * point.y);
            color *= 1. - .45 * grazing;
            color = mix(color, light, .46 * pow(max(-n.y, 0.), 4.));
        #endif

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
        #ifdef LETTERS
            // The broad window follows every curve of the inflated strokes.
            gloss += .23 * shine(n, key, 12.) + .83 * shine(n, key, 68.)
                   + .76 * shine(n, v + vec3(-.91, .09, .18), 76.)
                   + .78 * shine(n, v + vec3(-.09, 1., .16), 68.);
        #endif
        #ifdef TRANSLUCENT
            opacity = min(1., baseOpacity + .24 * rim + .22 * side + .66 * gloss + fresnel + .24 * air);
        #endif
        #ifdef CAP
            // A saturated center under the white label, with light caught in the edges.
            vec3 tint = mix(face * .58, accent * .86, smoothstep(.3, .8, page.g));
            float border = smoothstep(.48, .98, edge);
            color = mix(tint, color, .07 + .43 * border + .14 * pool + .10 * lift);
            color *= 1. - .32 * side;
            gloss *= .06 + (.94 + .37 * lift) * border;
        #endif
        #ifdef SOCKET
            // A recessed center with a raised gel rim and a moving contact shadow.
            float lip = smoothstep(.78, .89, edge);
            float shadow = 1. - smoothstep(.31, .63, length(point.xy - handleOffset + vec2(0., .06)));
            color = mix(tint * (.87 - .43 * shadow - .14 * point.y), color, lip);
            gloss = lip * gloss + .48 * exp(-950. * pow(abs(edge - .85), 2.)) * (.55 - .43 * point.y);
        #endif
        #ifdef HANDLE
            color = mix(color, light, .38 * (1. - rim));
            gloss += .9 * shine(n, key, 58.) + .68 * shine(n, fill, 89.);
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
        #ifdef HANDLE
            // The same little smile as the theme picker, wrapped over the ball.
            vec2 q = vec2(abs(point.x), point.y);
            float eyes = length((q - vec2(.30, .02)) * vec2(1., .68)) - .068;
            float smile = length(q - vec2(min(.13, q.x), -.18 + 5. * pow(min(.13, q.x), 2.))) - .034;
            float mark = min(eyes, smile);
            vec3 features = mix(vec3(1.), accent * .34, smoothstep(.3, .8, page.g));
            color = mix(features, color, smoothstep(-.018, .018, mark));
        #endif
        #ifdef MENU
            // Follow each key's position, bevel and angle on the surface.
            vec2 p = point.xy * dimensions.xy * .5;
            float shadow = 0.;
            for (int i = 0; i < KEY_COUNT; i++) {
                vec4 shape = keyShape[i]; // rotation, corner radius, shadow softness
                vec2 center = p - keyBounds[i].xy;
                vec2 localKey = mat2(shape.x, -shape.y, shape.y, shape.x) * center;
                vec2 d = abs(localKey) - keyBounds[i].zw + shape.z;
                float dist = length(max(d, 0.)) - shape.z;
                shadow = max(shadow, 1. - smoothstep(-.35, .56, dist / shape.w));
            }
            color *= 1. - .22 * shadow;
        #endif
        #ifdef HAS_CAP
            // A soft contact shadow on the header just below the smaller jelly.
            vec2 corner = (vec2(1. + point.x, 1. - point.y) * dimensions.xy - capSize.xy) * .5;
            vec2 d = abs(corner - vec2(4., 3.)) - capSize.xy * .5 + 17.;
            if (capSize.x > 0.) color *= .76 + .24 * smoothstep(8., 32., length(max(d, 0.)));
        #endif
        gl_FragColor = vec4(color, opacity);
        #ifdef READING_PANE
            gl_FragColor = fadeAtHinge(gl_FragColor);
        #endif
    }
`;

export function jellyMaterial(uniforms, kind) {
    const defines = {};
    if (uniforms.paneEdge) defines.READING_PANE = 1;
    const transparent = kind === 'track' || kind === 'thumb';
    if (kind === 'bead' || kind === 'handle' || kind === 'socket') defines.BEAD = 1;
    if (kind === 'handle') defines.HANDLE = 1;
    if (kind === 'socket') defines.SOCKET = 1;
    if (transparent || kind === 'cap') defines.ROUNDED = 1;
    if (transparent) {
        defines.TRANSLUCENT = 1;
        uniforms.baseOpacity = { value: kind === 'track' ? .46 : .86 };
    }
    if (kind === 'track') {
        // Use the panel shader with a neutral white palette in every theme.
        const white = { value: new Color(1, 1, 1) };
        Object.assign(uniforms, {
            light: white, face: white, page: white, glint: white,
            accent: { value: new Color(.77, .78, .88) },
        });
    }
    if (kind === 'name') {
        defines.LETTERS = 1;
        uniforms.dimensions = { value: new Vector3(.64, .88, .23) };
    }
    if (kind === 'cap' || kind === 'socket') defines.CAP = 1;
    if (kind === 'menu') defines.MENU = 1;
    if (kind === 'bio' || kind === 'card') defines.FROSTED = 1;
    return new ShaderMaterial({
        uniforms,
        defines,
        transparent,
        vertexShader,
        fragmentShader,
    });
}
