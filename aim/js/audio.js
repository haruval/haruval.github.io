// All sound is synthesised, so there are no audio files to host.
export class Audio {
  constructor(settings) { this.s = settings; this.ctx = null; this.music = null; this.intensity = 0; }

  /** Must be called from a user gesture. */
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const c = this.ctx = new C({ latencyHint: 'interactive' });
    this.master = c.createGain(); this.sfx = c.createGain(); this.mus = c.createGain();
    const crush = c.createWaveShaper(); // 6-bit staircase for the console-era grit
    const N = 1024, curve = new Float32Array(N);
    for (let i = 0; i < N; i++) { const x = (i / (N - 1)) * 2 - 1; curve[i] = Math.round(Math.tanh(x * 1.3) * 40) / 40; }
    crush.curve = curve;
    this.mus.connect(crush); crush.connect(this.master);
    this.sfx.connect(this.master); this.master.connect(c.destination);
    const n = c.sampleRate, nb = this.noise = c.createBuffer(1, n, n), d = nb.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.levels();
  }
  levels() {
    if (!this.ctx) return;
    this.master.gain.value = this.s.volMaster; this.sfx.gain.value = this.s.volSfx; this.mus.gain.value = this.s.volMusic * 0.55;
  }

  tone(f0, f1, dur, vol, type = 'square', when = 0, out = this.sfx) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.01);
  }
  hiss(dur, vol, freq, q = 0.8, type = 'bandpass', when = 0, out = this.sfx) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + when, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.7, dur + 0.02);
  }

  shot() { this.hiss(0.09, 0.3, 1800, 0.5); this.tone(260, 60, 0.08, 0.2, 'sawtooth'); }
  kill(combo = 0) { const f = 620 * 2 ** (Math.min(combo, 14) / 12); this.tone(f, f * 1.5, 0.07, 0.24); this.tone(f * 2, f * 2, 0.05, 0.12, 'triangle', 0.02); this.hiss(0.12, 0.2, 500, 0.7); }
  miss() { this.tone(130, 70, 0.07, 0.12, 'triangle'); }
  tick() { this.tone(1500, 1400, 0.018, 0.05); }
  beep(hi) { this.tone(hi ? 880 : 440, hi ? 880 : 440, hi ? 0.3 : 0.12, 0.22); }
  ui() { this.tone(240, 200, 0.04, 0.1); }
  click() { this.tone(180, 420, 0.06, 0.16); }
  bark() { this.tone(300, 120, 0.11, 0.32, 'sawtooth'); this.hiss(0.1, 0.18, 900); }
  rankUp() { [0, 4, 7, 12, 16].forEach((n, i) => this.tone(330 * 2 ** (n / 12), 330 * 2 ** (n / 12), 0.22, 0.18, 'square', i * 0.075)); this.hiss(0.5, 0.12, 3000, 0.5, 'highpass', 0.3); }
  finish() { this.tone(200, 50, 0.6, 0.3, 'sawtooth'); this.hiss(0.5, 0.2, 700); }

  // --- breakbeat ----------------------------------------------------------------
  startMusic() {
    if (!this.ctx || this.music || this.s.volMusic <= 0) return;
    this.step = 0; this.next = this.ctx.currentTime + 0.06;
    this.music = setInterval(() => this.schedule(), 25);
  }
  stopMusic() { clearInterval(this.music); this.music = null; }
  schedule() {
    const c = this.ctx, spb = 60 / 174 / 4;
    if (this.next < c.currentTime - 0.2) this.next = c.currentTime + 0.03; // tab was asleep
    while (this.next < c.currentTime + 0.12) {
      const w = this.next - c.currentTime, s = this.step % 64, b = s % 16, bar = (s / 16) | 0, hot = this.intensity;
      const K = 'x.....x...x.....', K2 = 'x.x...x...x..x..', S = '....x..x.x..x..x', S2 = '....x..x.x.xx.xx';
      if ((bar === 3 ? K2 : K)[b] === 'x') { this.tone(150, 38, 0.14, 0.85, 'sine', w, this.mus); this.hiss(0.02, 0.25, 3000, 0.5, 'bandpass', w, this.mus); }
      if ((bar === 3 ? S2 : S)[b] === 'x') { const v = b === 4 || b === 12 ? 0.5 : 0.17; this.hiss(0.13, v, 1900, 0.6, 'bandpass', w, this.mus); this.tone(210, 150, 0.07, v * 0.6, 'triangle', w, this.mus); }
      if (s % 2 === 0 || hot > 2) this.hiss(0.03, s % 4 === 2 ? 0.17 : 0.08, 8200, 0.6, 'highpass', w, this.mus);
      const root = [41.2, 41.2, 49, 36.7][((this.step / 64) | 0) % 4];
      if ('x..x..x...x.x...'[b] === 'x') for (const det of [1, 1.012]) this.tone(root * det * (b === 12 ? 1.5 : 1), root * det * 0.98, 0.19, 0.24, 'sawtooth', w, this.mus);
      if (hot > 1 && 'x.x.xx.x.x.xx.x.'[b] === 'x') { const n = [0, 3, 7, 10, 12, 10, 7, 3][(this.step >> 1) % 8]; this.tone(root * 8 * 2 ** (n / 12), root * 8 * 2 ** (n / 12), 0.07, 0.045 + hot * 0.008, 'square', w, this.mus); }
      this.next += spb; this.step++;
    }
  }
}
