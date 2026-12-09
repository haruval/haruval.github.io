import { mountWalk } from './walk.js';
import { updateContrast } from './contrast.js';
import { visitSeed } from './seasons.js';

const motion = document.querySelector('#motion');
const expand = document.querySelector('#expand');
const permalink = document.createElement('a');
const main = document.querySelector('main');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
let forest;

let seed;

function startForest() {
    seed = visitSeed(seed);
    forest?.dispose();
    forest = mountWalk({
        canvas: document.querySelector('#forest-scene'),
        seed,
        paused,
        onFrame: updateContrast,
    });
    document.body.dataset.biome = forest.biome;
    document.body.classList.toggle('evening', forest.evening);
    updateContrast(document.querySelector('#forest-scene'), true);
    permalink.href = '?seed=' + seed;
    permalink.textContent = 'seed ' + seed;
}

try {
    startForest();
    permalink.hidden = true;
    permalink.title = 'Open this forest from the beginning';
    document.querySelector('.forest-controls').append(permalink);
} catch (error) {
    console.warn('Could not render the forest', error);
    document.querySelector('.forest-controls').hidden = true;
}

function setMotion(value) {
    paused = value;
    motion.classList.toggle('paused', paused);
    motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    forest?.setPaused(paused);
}

function toggleView() {
    main.inert = document.body.classList.toggle('immersive');
    permalink.hidden = !main.inert;
    expand.setAttribute('aria-label', main.inert ? 'Show navigation' : 'View forest');
}

setMotion(paused);
document.querySelector('#shuffle').onclick = () => {
    startForest();
    const url = new URL(location.href);
    if (url.searchParams.has('seed')) {
        url.searchParams.set('seed', seed);
        history.replaceState(history.state, '', url);
    }
};
motion.onclick = () => setMotion(!paused);
reduced.onchange = () => setMotion(reduced.matches);
expand.onclick = toggleView;
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && main.inert) toggleView();
});
document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || paused) return;
    const scale = main.inert ? 5 : 1.25;
    forest?.lookAt((event.clientX / innerWidth - .5) * scale, (.5 - event.clientY / innerHeight) * scale);
});
document.documentElement.addEventListener('pointerleave', () => forest?.lookAt(0, 0));
