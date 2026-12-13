// The base stays still for hit testing. Only the handle follows the pointer.
export function scrollJoystick(base, pane, reduced) {
    let pointerId = null;
    let centerX, centerY, travel;
    let targetX = 0, targetY = 0, remainder = 0;
    let released = 0, releaseX = 0, releaseY = 0;
    const handle = { x: 0, y: 0, travel: .23, update };

    function move(event) {
        if (event.pointerId !== pointerId) return;
        const x = (event.clientX - centerX) / travel;
        const y = (event.clientY - centerY) / travel;
        const length = Math.max(1, Math.hypot(x, y));
        targetX = x / length;
        targetY = y / length;
    }

    base.addEventListener('pointerdown', event => {
        if (pointerId !== null || event.button !== 0) return;
        pointerId = event.pointerId;
        base.setPointerCapture(pointerId);
        const rect = base.getBoundingClientRect();
        travel = rect.height * handle.travel;
        centerX = rect.left + rect.width / 2;
        centerY = rect.top + rect.height / 2;
        // Grabbing the ball off-center shouldn't start scrolling. A press on
        // the outer ring, on the other hand, steers it immediately.
        if (Math.hypot(event.clientX - centerX, event.clientY - centerY) <= rect.height * .25) {
            centerX = event.clientX;
            centerY = event.clientY;
        }
        move(event);
        // Respond to a quick tap at the top or bottom of the rim between frames.
        if (Math.abs(targetY) > .75) pane.scrollTop += 32 * Math.sign(targetY);
    });

    function release(event) {
        if (pointerId === null || (event?.pointerId != null && event.pointerId !== pointerId)) return;
        pointerId = null;
        targetX = targetY = remainder = 0;
        releaseX = handle.x;
        releaseY = handle.y;
        released = 0;
    }

    base.addEventListener('pointermove', move);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        base.addEventListener(type, release);
    }
    window.addEventListener('blur', release);
    window.addEventListener('pagehide', release);
    document.addEventListener('visibilitychange', release);

    base.addEventListener('keydown', event => {
        const page = pane.clientHeight * .8;
        const steps = {
            ArrowUp: -40, ArrowDown: 40, PageUp: -page, PageDown: page,
            Home: -pane.scrollHeight, End: pane.scrollHeight,
        };
        if (!Object.hasOwn(steps, event.key)) return;
        event.preventDefault();
        pane.scrollTop += steps[event.key];
    });

    function update(dt, folded) {
        if (!folded) {
            release();
            releaseX = releaseY = 0;
            handle.x = handle.y = 0;
            return;
        }
        // A small dead zone and a progressive speed curve allow fine adjustments.
        // Stop scrolling on release, even while the handle is springing back.
        const strength = Math.max(0, (Math.abs(targetY) - .12) / .88);
        if (strength > 0) {
            const delta = Math.sign(targetY) * strength ** 1.6 * pane.clientHeight * 2.3 * dt + remainder;
            pane.scrollTop += Math.trunc(delta);
            remainder = delta - Math.trunc(delta);
        }
        const range = pane.scrollHeight - pane.clientHeight;
        const percent = range > 0 ? Math.round(100 * Math.min(1, Math.max(0, pane.scrollTop / range))) : 0;
        if (base.getAttribute('aria-valuenow') !== String(percent)) {
            base.setAttribute('aria-valuenow', percent);
        }
        if (pointerId !== null || reduced.matches) {
            handle.x = targetX;
            handle.y = targetY;
        } else {
            released += dt;
            const spring = released < .45 ? Math.exp(-13 * released) * Math.cos(21 * released) : 0;
            handle.x = releaseX * spring;
            handle.y = releaseY * spring;
        }
    }

    return handle;
}
