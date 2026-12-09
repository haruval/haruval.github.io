try {
    document.documentElement.classList.toggle('dark', localStorage.getItem('theme') === 'dark');
} catch { /* Storage can be disabled in private browsing. */ }

document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme');
    if (!button) return;
    const root = document.documentElement;
    button.setAttribute('aria-pressed', root.classList.contains('dark'));
    button.onclick = () => {
        const dark = root.classList.toggle('dark');
        button.setAttribute('aria-pressed', dark);
        document.dispatchEvent(new Event('themechange'));
        try {
            localStorage.setItem('theme', dark ? 'dark' : 'light');
        } catch { /* Keep this page's theme in memory. */ }
    };
});
