// The style meter: cosmetic, decays constantly, never touches the score.
export const STYLE_RANKS = [
  ['D', 'OMESTICATED', '#5fa8ff'], ['C', 'URIOUS', '#4dff88'], ['B', 'ITEY', '#ffe94d'], ['A', 'PEX', '#ff9a2e'],
  ['S', 'AVAGE', '#ff3b3b'], ['SS', 'NARLING', '#ff2a2a'], ['SSS', 'KINWALKER', '#ff1414'], ['HELL', 'HOUND', '#ffd23f'],
];
const STEP = 100;

export class StyleMeter {
  constructor() { this.reset(); }
  reset() { this.v = 0; this.log = []; this.chain = 0; this.sinceKill = 9; this.peak = -1; this.t = 0; }
  get rank() { return this.v < 20 ? -1 : Math.min(STYLE_RANKS.length - 1, Math.floor(this.v / STEP)); }
  get fill() { return this.rank < 0 ? 0 : this.v >= STEP * STYLE_RANKS.length ? 1 : (this.v % STEP) / STEP; }
  add(points, text, color = '#fff') {
    this.v = Math.min(STEP * STYLE_RANKS.length + 60, this.v + points);
    this.peak = Math.max(this.peak, this.rank);
    if (text) { this.log.unshift({ text, color, t: 1.6 }); if (this.log.length > 6) this.log.pop(); }
  }
  kill(ev) {
    this.chain = this.sinceKill < 0.75 ? this.chain + 1 : 1;
    const quick = this.sinceKill < 0.3; this.sinceKill = 0;
    this.add(15 + Math.min(this.chain, 12) * 1.4);
    if (this.chain === 2) this.add(3, 'DOUBLE POUNCE', '#4dff88');
    else if (this.chain === 3) this.add(5, 'TRIPLE POUNCE', '#4dff88');
    else if (this.chain > 3 && this.chain % 5 === 0) this.add(12, `FERAL x${this.chain}`, '#ff9a2e');
    else if (quick) this.add(6, 'TWITCH REFLEX', '#5fd8ff');
    else if (ev && ev.age < 0.45) this.add(5, 'DEAD ON ARRIVAL', '#ff5f5f');
    else this.add(0, 'MAULED');
  }
  miss() { this.v = Math.max(0, this.v - 26); this.chain = 0; }
  track(dt, on) {
    if (on) { this.t += dt; this.v = Math.min(STEP * STYLE_RANKS.length + 60, this.v + dt * 95); this.peak = Math.max(this.peak, this.rank); if (this.t > 1.2) { this.t = 0; this.add(4, 'LATCHED ON', '#5fd8ff'); } }
    else this.t = 0;
  }
  update(dt) {
    this.sinceKill += dt;
    this.v = Math.max(0, this.v - dt * (22 + Math.max(0, this.rank) * 6.5));
    for (const l of this.log) l.t -= dt;
    this.log = this.log.filter((l) => l.t > 0);
  }
}
