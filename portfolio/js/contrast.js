// Read a small copy immediately after WebGL draws, before its buffer is cleared.
const sample = document.createElement('canvas');
sample.width = 128;
sample.height = 96;
const ctx = sample.getContext('2d', { willReadFrequently: true });
const labels = document.querySelectorAll('.identity-panel h1, .identity-panel p');
const range = document.createRange();
const linear = Array.from({ length: 256 }, (_, i) => {
    const v = i / 255;
    return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
});
let next = 0;

export function updateContrast(canvas, force) {
    const now = performance.now();
    if (!ctx || (!force && now < next)) return;
    next = now + 350;
    const { width, height } = sample;
    ctx.drawImage(canvas, 0, 0, width, height);

    // The portrait layout tints the forest between the canvas and the text.
    if (getComputedStyle(document.body, '::before').content !== 'none') {
        const tint = ctx.createLinearGradient(0, 0, 0, height);
        if (document.body.classList.contains('evening')) {
            const color = getComputedStyle(document.body).getPropertyValue('--accent').trim();
            tint.addColorStop(0, color);
            tint.addColorStop(.65, color + '00');
        } else {
            tint.addColorStop(0, '#fff2ebf2');
            tint.addColorStop(.28, '#fff2ebc9');
            tint.addColorStop(.61, '#fff2eb0f');
            tint.addColorStop(.86, '#fff2eb33');
            tint.addColorStop(1, '#fff2ebdd');
        }
        ctx.fillStyle = tint;
        ctx.fillRect(0, 0, width, height);
    }

    const pixels = ctx.getImageData(0, 0, width, height).data;
    const sx = width / canvas.clientWidth;
    const sy = height / canvas.clientHeight;
    for (const label of labels) {
        // Measure the actual lines, excluding empty space beside the shorter line.
        range.selectNodeContents(label);
        let sum = 0, count = 0;
        for (const rect of range.getClientRects()) {
            if (!rect.width) continue;
            for (let y = Math.max(0, Math.floor(rect.top * sy)); y < Math.min(height, rect.bottom * sy); y++) {
                for (let x = Math.max(0, Math.floor(rect.left * sx)); x < Math.min(width, rect.right * sx); x++) {
                    const i = 4 * (y * width + x);
                    sum += .2126 * linear[pixels[i]] + .7152 * linear[pixels[i + 1]] + .0722 * linear[pixels[i + 2]];
                    count++;
                }
            }
        }
        if (!count) continue;
        // Separate switching thresholds prevent flicker as branches pass by.
        const threshold = force ? .22 : label.dataset.light === 'true' ? .26 : .18;
        const light = String(sum / count < threshold);
        if (label.dataset.light !== light) label.dataset.light = light;
    }
}
