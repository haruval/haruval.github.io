// Apply the preference before first paint, even while Three.js is loading.
(() => {
    const themes = ['wisteria', 'guava', 'honey', 'matcha', 'ramune', 'dusk'];
    const key = 'portfolio-theme';
    const root = document.documentElement;

    function preference() {
        try {
            const saved = localStorage.getItem(key);
            if (themes.includes(saved)) return saved;
        } catch { /* Storage can be disabled. */ }
        return root.dataset.theme || themes[0];
    }

    root.dataset.theme = preference();
    document.addEventListener('DOMContentLoaded', () => {
        const picker = document.createElement('div');
        picker.className = 'theme-picker';
        picker.setAttribute('role', 'radiogroup');
        picker.setAttribute('aria-label', 'Color theme');
        for (const theme of themes) {
            const label = document.createElement('label');
            label.dataset.theme = theme;
            label.innerHTML = `
                <input type="radio" name="theme" value="${theme}" aria-label="${theme}">
                <svg viewBox="0 0 24 26" aria-hidden="true">
                    <path fill="var(--light)" d="M1 7L12 1L23 7L12 13Z"/>
                    <path fill="var(--face)" d="M1 7L12 13V25L1 19Z"/>
                    <path fill="var(--accent)" d="M12 13L23 7V19L12 25Z"/>
                </svg>`;
            picker.append(label);
        }
        document.body.prepend(picker);

        function apply(theme) {
            picker.querySelector(`input[value="${theme}"]`).checked = true;
            if (root.dataset.theme === theme) return;
            root.dataset.theme = theme;
            document.dispatchEvent(new Event('themechange'));
        }

        picker.addEventListener('change', event => {
            const theme = event.target.value;
            apply(theme);
            try { localStorage.setItem(key, theme); } catch { /* Keep the in-page choice. */ }
        });
        window.addEventListener('pageshow', () => apply(preference()));
        apply(root.dataset.theme);
    });
})();
