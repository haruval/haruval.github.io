// Apply the layout and theme before first paint, while Three.js is loading.
(() => {
    const themes = ['wisteria', 'guava', 'honey', 'matcha', 'ramune', 'dusk'];
    const key = 'portfolio-theme';
    const root = document.documentElement;
    const paletteOnly = document.currentScript.hasAttribute('data-palette-only');

    // Safari can report the outer screen's dimensions even on the inner display.
    // Stacked segments distinguish an iPhone in laptop pose from a book fold.
    if (!paletteOnly && /\biPhone\b/i.test(navigator.userAgent)) {
        const laptop = matchMedia('(device-posture: folded) and (vertical-viewport-segments: 2)');
        function syncLayout(event) {
            // The renderer can keep the lower pane mounted until it slides away.
            if (event?.type === 'change' && !document.dispatchEvent(new CustomEvent('duopose', {
                detail: laptop.matches, cancelable: true,
            }))) return;
            root.classList.toggle('duo-laptop', laptop.matches);
        }
        syncLayout();
        laptop.addEventListener('change', syncLayout);
        window.addEventListener('pageshow', syncLayout);
    }

    function preference() {
        try {
            const saved = localStorage.getItem(key);
            if (themes.includes(saved)) return saved;
        } catch { /* Storage can be disabled. */ }
        return root.dataset.theme || themes[0];
    }

    root.dataset.theme = preference();
    // The standalone forest shares the saved colors without mounting the menu.
    if (paletteOnly) {
        window.addEventListener('pageshow', () => { root.dataset.theme = preference(); });
        return;
    }

    document.addEventListener('DOMContentLoaded', () => {
        const picker = document.createElement('div');
        picker.className = 'theme-picker';
        picker.innerHTML = `
            <div class="theme-track" aria-hidden="true">
                ${themes.map(theme => `<i data-theme="${theme}"></i>`).join('')}
            </div>
            <div class="theme-jelly" aria-hidden="true">
                <svg viewBox="0 0 48 44" fill="currentColor">
                    <g class="jelly-face">
                        <ellipse cx="17" cy="23" rx="1.65" ry="2.45"/>
                        <ellipse cx="31" cy="23" rx="1.65" ry="2.45"/>
                        <path d="M21 25Q24 29 27 25" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                    </g>
                </svg>
            </div>`;
        const jelly = picker.querySelector('.theme-jelly');
        const face = jelly.querySelector('.jelly-face');
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        let cursor;
        let frame;

        function lookAtCursor() {
            frame = null;
            if (!cursor || reduced.matches) {
                face.style.translate = '';
                face.style.rotate = '';
                return;
            }
            // Measure the moving thumb, so the gaze follows even while changing themes.
            const rect = jelly.getBoundingClientRect();
            const dx = cursor.x - rect.left - rect.width / 2;
            const dy = cursor.y - rect.top - rect.height / 2;
            const distance = Math.hypot(dx, dy, 32);
            face.style.translate = `${6 * dx / distance}px ${5 * dy / distance}px`;
            face.style.rotate = `${5 * dx / distance}deg`;
            if (jelly.getAnimations().length || root.classList.contains('duo-moving')) updateGaze();
        }

        function updateGaze() {
            frame ??= requestAnimationFrame(lookAtCursor);
        }

        function trackCursor(event) {
            cursor = event.pointerType === 'touch' ? null : { x: event.clientX, y: event.clientY };
            updateGaze();
        }

        function resetGaze() {
            cursor = null;
            updateGaze();
        }

        root.addEventListener('pointerenter', trackCursor);
        window.addEventListener('pointermove', trackCursor);
        window.addEventListener('pointerdown', trackCursor);
        root.addEventListener('pointerleave', resetGaze);
        window.addEventListener('blur', resetGaze);
        window.addEventListener('resize', updateGaze);
        window.addEventListener('scroll', updateGaze);
        document.addEventListener('duopose', updateGaze);
        reduced.addEventListener('change', updateGaze);

        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = 0;
        slider.max = themes.length - 1;
        slider.step = 1;
        slider.setAttribute('aria-label', 'Color theme');
        picker.append(slider);

        function hint(index) {
            if (picker.dataset.hint === themes[index]) return;
            picker.dataset.hint = themes[index];
            picker.style.setProperty('--hint', index);
        }

        // Preview a bead's name without moving the slider or changing the palette.
        slider.addEventListener('pointermove', event => {
            if (event.buttons || event.pointerType === 'touch') return;
            const index = Math.floor(event.offsetX / slider.clientWidth * themes.length);
            if (themes[index]) hint(index);
        });
        slider.addEventListener('pointerleave', () => hint(slider.valueAsNumber));
        slider.addEventListener('keydown', () => hint(slider.valueAsNumber));

        function apply(theme) {
            const index = themes.indexOf(theme);
            slider.value = index;
            slider.setAttribute('aria-valuetext', theme);
            picker.style.setProperty('--index', index);
            updateGaze();
            hint(index);
            if (root.dataset.theme === theme) return;
            root.dataset.theme = theme;
            document.dispatchEvent(new Event('themechange'));
        }

        slider.addEventListener('input', () => {
            const theme = themes[slider.valueAsNumber];
            apply(theme);
            if (!reduced.matches) {
                jelly.animate([
                    { transform: 'scale(1.19, .84)' },
                    { transform: 'scale(.89, 1.12)', offset: .38 },
                    { transform: 'scale(1.06, .95)', offset: .62 },
                    { transform: 'scale(.98, 1.02)', offset: .82 },
                    { transform: 'scale(1)' },
                ], { duration: 440, easing: 'ease-out' });
            }
        });
        slider.addEventListener('change', () => {
            const theme = themes[slider.valueAsNumber];
            try { localStorage.setItem(key, theme); } catch { /* Keep the in-page choice. */ }
        });
        window.addEventListener('pageshow', () => apply(preference()));
        apply(root.dataset.theme);
        document.body.prepend(picker);
    });
})();
