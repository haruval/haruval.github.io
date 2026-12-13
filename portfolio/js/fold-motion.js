// Drive the DOM and the meshes from one reversible timeline. The DOM supplies
// both end layouts, including the actual hinge position and the current fonts.
const mix = (a, b, t) => a + (b - a) * t;
function smooth(t, start = 0, end = 1) {
    const x = Math.max(0, Math.min(1, (t - start) / (end - start)));
    return x * x * (3 - 2 * x);
}

function readKey(link, box) {
    const style = getComputedStyle(link);
    return {
        left: link.offsetLeft / box.width, top: link.offsetTop / box.height,
        width: link.offsetWidth / box.width, height: link.offsetHeight / box.height,
        font: parseFloat(style.fontSize), spacing: parseFloat(style.letterSpacing),
    };
}

export function foldMotion(pane, menu, name, reduced) {
    const root = document.documentElement;
    const deck = menu.anchor;
    const header = pane.querySelector('.subpage-forest-header');
    const content = pane.querySelector('.page-content');
    const tagline = pane.querySelector('.tagline');
    let target = Number(root.classList.contains('duo-laptop'));
    let guide = target, phase = target, trail = target;
    let velocity = 0, trailVelocity = 0;
    const motion = { amount: target, lag: 0, squeeze: 0 };
    let previousHeight, flat, laptop, picker;
    const styles = new Map();

    // A half-pixel hinge can change the rounded header height by one pixel.
    // Preserve it across both measurements so a round trip doesn't drift.
    const paneHeight = () => pane.getBoundingClientRect().height;

    // The panel follows the fold. The softer pieces ride a second spring on
    // the panel, so changing direction preserves the momentum of both.
    function advance(dt) {
        for (let left = dt; left > 0; left -= 1 / 120) {
            const h = Math.min(left, 1 / 120);
            guide = Math.max(0, Math.min(1, guide + (target ? h : -h) / .45));
            velocity += (415 * (guide - phase) - 17 * velocity) * h;
            phase += velocity * h;
            trailVelocity += (710 * (phase - trail) - 20 * trailVelocity) * h;
            trail += trailVelocity * h;
        }
        motion.amount = phase;
        // Bound the stretch on a sudden reversal, especially at the corners.
        motion.lag = Math.max(-1, Math.min(1, 12 * (trail - phase)));
        motion.squeeze = Math.max(-1, Math.min(1, trailVelocity - velocity));
        return guide === target && Math.abs(phase - target) < .003 && Math.abs(velocity) < .06
            && Math.abs(trail - target) < .006 && Math.abs(trailVelocity) < .09;
    }

    // Only own inline layout properties for the duration of the move. Leave
    // renderer transforms, picker animations and theme variables untouched.
    function set(node, values) {
        if (!styles.has(node)) styles.set(node, Object.keys(values));
        Object.assign(node.style, values);
    }

    function measure(folded) {
        const trackTop = picker.getBoundingClientRect().top;
        if (name) {
            const box = deck.getBoundingClientRect();
            return {
                trackTop, box, title: name.getBoundingClientRect(), text: tagline.getBoundingClientRect(),
                keys: menu.buttons.map(({ link }) => readKey(link, box)),
            };
        }
        return {
            trackTop, height: folded ? paneHeight() : innerHeight,
            limit: root.scrollHeight - innerHeight,
            margin: parseFloat(getComputedStyle(header).marginTop),
            header: header.offsetHeight, padding: parseFloat(getComputedStyle(content).paddingTop),
            scroll: folded ? pane.scrollTop : window.scrollY,
        };
    }

    // WebKit can discard the segment env() values before firing change.
    // Pin the hinge and controls even if the fold reverses mid-animation.
    function pinHinge(height, box) {
        root.style.setProperty('--upper-pane', height + 'px');
        root.style.setProperty('--lower-top', height + 'px');
        root.style.setProperty('--deck-gap', box.top - height + 'px');
        root.style.setProperty('--deck-height', box.height + 'px');
    }

    function begin() {
        picker = document.querySelector('.theme-picker');
        const leaving = !target;
        if (leaving) {
            pinHinge(previousHeight, menu.rect);
            laptop = measure(true);
            root.classList.remove('duo-laptop');
        }
        flat = measure(false);
        root.classList.add('duo-laptop');
        if (!leaving) {
            laptop = measure(true);
            pinHinge(paneHeight(), deck.getBoundingClientRect());
        }

        if (header) {
            // Transfer the reading position when scrolling moves between the
            // window and the upper pane, accounting for the compact header.
            const delta = flat.margin + flat.header + flat.padding
                - laptop.margin - laptop.header - laptop.padding;
            if (leaving) {
                flat.scroll = laptop.scroll ? Math.min(laptop.scroll + delta, Math.max(0, flat.limit)) : 0;
                flat.trackTop -= flat.scroll;
            } else {
                laptop.scroll = Math.max(0, flat.scroll - delta);
            }
        }
        root.classList.add('duo-moving');
        deck.inert = true;
    }

    function finish() {
        root.classList.toggle('duo-laptop', !!target);
        root.classList.remove('duo-moving');
        for (const variable of ['--upper-pane', '--lower-top', '--deck-gap', '--deck-height']) {
            root.style.removeProperty(variable);
        }
        for (const [node, props] of styles) {
            for (const prop of props) node.style[prop] = '';
        }
        styles.clear();
        deck.inert = false;
        if (header) {
            if (target) pane.scrollTop = laptop.scroll;
            else window.scrollTo(0, flat.scroll);
        }
        flat = laptop = null;
        velocity = trailVelocity = motion.lag = motion.squeeze = 0;
        guide = phase = trail = motion.amount = target;
        previousHeight = target ? paneHeight() : innerHeight;
    }

    function moveHome(t) {
        const a = flat.box, b = laptop.box;
        const arc = Math.sin(Math.PI * t) ** 2;
        // Separate the two vertically before expanding them across the hinge.
        const spread = smooth(t, .24, 1);
        set(deck, {
            left: mix(a.left, b.left, spread) + 'px',
            top: mix(a.top, b.top, t) + 38 * arc + 'px',
            width: mix(a.width, b.width, spread) + 'px',
            height: mix(a.height, b.height, t) + 'px',
        });

        // Open the gap between About and GitHub before Projects rises into it.
        // On the way back the same path makes space for the wide key first.
        menu.buttons.forEach(({ link, corner }, i) => {
            const from = flat.keys[i], to = laptop.keys[i];
            const x = corner ? t : smooth(t, .03, .6);
            const y = corner ? t : smooth(t, .45, 1);
            const spacing = mix(from.spacing, to.spacing, t) + 'px';
            set(link, {
                left: mix(from.left, to.left, x) * 100 + '%',
                top: mix(from.top, to.top, y) * 100 + '%',
                width: mix(from.width, to.width, x) * 100 + '%',
                height: mix(from.height, to.height, y) * 100 + '%',
                fontSize: mix(from.font, to.font, t) + 'px',
                letterSpacing: spacing, textIndent: spacing,
            });
        });

        const start = flat.title, end = laptop.title;
        const dx = start.left - end.left + (start.width - end.width) / 2;
        const dy = start.top - end.top + (start.height - end.height) / 2;
        set(name, {
            position: 'fixed', top: end.top + 'px', left: end.left + 'px', width: end.width + 'px',
            translate: dx * (1 - spread) + 'px ' + (dy * (1 - t) - 48 * arc) + 'px',
            scale: String(mix(start.height / end.height, 1, spread)),
        });
        const text = t < .4 ? flat.text : laptop.text;
        set(tagline, {
            position: 'fixed', left: text.left + 'px', top: text.top + 'px',
            margin: '0', width: text.width + 'px', textAlign: t < .4 ? 'left' : 'center',
            opacity: String(1 - smooth(t, 0, .35) + smooth(t, .7, .98)),
            translate: '0 ' + (t < .4 ? -24 * smooth(t, 0, .4) : 20 * (1 - t)) + 'px',
        });
        const slide = mix(t, smooth(t), .67) + .022 * motion.lag;
        const x = Math.min(185, innerWidth * .28) * Math.sin(Math.PI * slide);
        set(picker, { translate: x + 'px ' + (flat.trackTop - laptop.trackTop) * (1 - slide) + 'px' });
    }

    function movePage(t) {
        // Overshoot the hinge with the jelly only. Keep the reading position
        // within the two measured layouts, even during the rebound.
        const amount = mix(t, smooth(t), .55);
        const scroll = Math.max(0, Math.min(1, amount));
        const clip = mix(flat.height, laptop.height, scroll);
        set(pane, { height: clip + 'px' });
        set(header, {
            marginTop: mix(flat.margin, laptop.margin, amount) + 'px',
            height: mix(flat.header, laptop.header, amount) + 'px',
        });
        set(content, { paddingBlock: mix(flat.padding, laptop.padding, amount) + 'px' });
        const offset = (innerHeight - laptop.height + 32) * (1 - amount);
        set(deck, { translate: '0 ' + offset + 'px' });
        // Slip out above the header and ride back in with the controls,
        // keeping the swatches clear of the text at any scroll position.
        const travel = amount < .13 ? flat.trackTop - laptop.trackTop - 90 * smooth(amount, 0, .13)
            : offset - 9 * motion.lag;
        set(picker, { translate: '0 ' + travel + 'px' });
        pane.scrollTop = mix(flat.scroll, laptop.scroll, scroll);
    }

    document.addEventListener('duopose', event => {
        target = Number(event.detail);
        if (!previousHeight || (!flat && !target && !menu.rect)) return;
        if (!flat && phase !== target) begin();
        if (!flat) return;
        event.preventDefault();
        if (reduced.matches) finish();
    });

    // Don't strand inert controls if the render loop is suspended.
    function stop() {
        if (flat) finish();
        previousHeight = 0;
    }
    window.addEventListener('pagehide', stop);
    document.addEventListener('webglcontextlost', stop, true);

    return dt => {
        if (!flat) {
            guide = phase = trail = motion.amount = Number(root.classList.contains('duo-laptop'));
            previousHeight = phase ? paneHeight() : innerHeight;
        } else if (reduced.matches || advance(dt)) {
            finish();
        } else if (name) {
            moveHome(phase);
        } else {
            movePage(phase);
        }
        return motion;
    };
}
