import { View, dirFromAngles, countsPer360, cmPer360, ASPECT } from './aim.js';
import { Sim } from './sim.js';
import { Engine } from './engine.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { StyleMeter, STYLE_RANKS } from './style.js';
import { Store, loadSettings, saveSettings, loadCrosshairs, saveCrosshairs } from './storage.js';
import { drawLayer, DEFAULT_PROFILE, clone, parseCode } from './crosshair.js';
import { cellFill, rankIndex } from './ranks.js';
import { hexRgb } from './mesh.js';
import { BENCHMARKS, ROWS } from './data.js';
import { UI } from './ui.js';

const $ = (id) => document.getElementById(id);
const DEFAULTS = {
  sens: 0.4, dpi: 800, invertY: false,
  aspect: 'exact', pixelSize: 1, jitter: true, backdrop: 0.9, renderScale: 1, lowLatency: false, fps: false, fullscreen: false, countdown: 'default',
  targetColor: '#ffb52e', gore: 'gore', viewmodel: 'right', styleMeter: true,
  volMaster: 0.7, volSfx: 0.8, volMusic: 0,
  name: 'player', bench: 'vt', tier: { vt: 0, vs: 0, v2: 0 },
};
const HUD_STEP = 1 / 30; // the HUD is DOM, and DOM is slow: never touch it at the full frame rate
const RANGE_SPEC = { mode: 'click', move: 'static', count: 5, dist: 24, w: 30, h: 13, cy: 1, radius: 0.5, gap: 5, time: 1e9, points: 1, floor: -9 };

class App {
  constructor() {
    this.settings = loadSettings(DEFAULTS);
    this.settings.tier = { ...DEFAULTS.tier, ...this.settings.tier };
    this.store = new Store();
    const saved = loadCrosshairs();
    this.crosshairs = saved?.list?.length ? saved : { cur: 0, list: [{ ...parseCode('0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0'), name: 'Crosshair Profile 1' }] };
    this.view = new View();
    this.audio = new Audio(this.settings);
    this.style = new StyleMeter();
    this.engine = new Engine($('view'), this.settings);
    this.input = new Input($('stage'), {
      onMove: (dx, dy) => { if (this.live()) this.view.applyCounts(dx, dy, this.settings.sens, this.settings.invertY); },
      onDown: () => this.onDown(),
      onUp: () => {},
      onLock: () => this.onLock(),
      onUnlock: () => this.onUnlock(),
    });
    this.state = 'menu';
    this.queue = null; this.row = null; this.sim = null;
    this.err = 0; this.combo = 0; this.cache = {};
    this.ui = new UI(this, $('ui'));
    $('stage').addEventListener('click', () => { if (this.state === 'arm') this.grab(); });
    addEventListener('resize', () => this.layout());
    addEventListener('keydown', (e) => this.onKey(e));
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(); });
    addEventListener('blur', () => this.pause()); // another window has focus: let go of the mouse at once
    matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener?.('change', () => this.layout());
    this.engine.setMenu(true);
    this.layout();
    this.ui.show('title');
    this.last = performance.now();
    this.loop = (t) => this.frame(t);
    requestAnimationFrame(this.loop);
  }

  live() { return this.state === 'play' || this.state === 'count' || this.state === 'range'; }
  inGame() { return this.live() || this.state === 'arm' || this.state === 'pause'; }
  get crosshair() { return this.crosshairs.list[this.crosshairs.cur] || this.crosshairs.list[0]; }
  saveCrosshairs() { saveCrosshairs(this.crosshairs); this.drawCross(); }
  save() { saveSettings(this.settings); }

  // ---- layout: the frame is 16:9 so that 103 degrees horizontal is exactly Valorant's ----
  layout() {
    let w = innerWidth, h = innerHeight;
    if (this.settings.aspect === 'exact' && this.inGame()) {
      if (w / h > ASPECT) w = Math.round(h * ASPECT); else h = Math.round(w / ASPECT);
    }
    const st = $('stage').style;
    st.width = w + 'px'; st.height = h + 'px'; st.left = Math.floor((innerWidth - w) / 2) + 'px'; st.top = Math.floor((innerHeight - h) / 2) + 'px';
    this.engine.resize(w, h);
    this.stageH = h; this.stageW = w;
    const c = $('cross'), dpr = devicePixelRatio || 1, size = 2 * Math.round(130 * dpr * Math.max(1, h / 1080));
    c.width = c.height = size;
    c.style.width = c.style.height = size / dpr + 'px';
    // land the canvas centre exactly on the projection centre
    c.style.left = (Math.round(w * dpr / 2) - size / 2) / dpr + 'px'; c.style.top = (Math.round(h * dpr / 2) - size / 2) / dpr + 'px';
    this.drawCross();
  }
  /** Pass `moving` when only the firing error changed: skipped unless it shifts the lines by a visible amount. */
  drawCross(moving = false) {
    const step = Math.round(this.err * 4);
    if (moving && step === this.crossStep) return;
    this.crossStep = step;
    const c = $('cross'), g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    if (!this.live()) return;
    drawLayer(g, c.width / 2, c.height / 2, this.crosshair.primary, (this.stageH * (devicePixelRatio || 1)) / 1080, { fire: this.err, move: 0 });
  }

  // ---- flow ----
  start(id, queue = null) {
    const row = ROWS[id];
    if (!row) return;
    this.audio.unlock();
    this.row = row; this.queue = queue;
    this.sim = new Sim(row.spec);
    this.view.reset(); this.style.reset(); this.combo = 0; this.err = 0;
    this.engine.setMenu(false);
    this.engine.setArena(row.theme, row.spec); this.engine.setTargets(this.sim);
    this.sim.events.length = 0;
    this.enterStage(`<h2>${this.ui.esc(row.n)}</h2><p>${row.spec.mode === 'click' ? 'Click the orbs' : row.spec.mode === 'track' ? 'Hold fire and track the orb' : 'Hold fire and switch between orbs'}</p>`);
  }
  startRange() {
    this.audio.unlock();
    this.row = null; this.queue = null;
    this.sim = new Sim(RANGE_SPEC);
    this.view.reset(); this.mark = null;
    this.engine.setMenu(false); this.engine.setArena('Tracking', { ...RANGE_SPEC, range: true }); this.engine.setTargets(this.sim);
    this.enterStage('<h2>KENNEL</h2>');
  }
  enterStage(html) {
    this.armHtml = html; this.state = 'arm'; this.count = 3.2; this.lastBeep = 9;
    this.ui.hide();
    $('hud').hidden = false; $('h-range').hidden = !!this.row; $('h-top').hidden = $('h-gun').hidden = !this.row;
    $('h-style').hidden = !this.row || !this.settings.styleMeter;
    $('h-count').textContent = '';
    if (this.row) this.buildHud();
    this.layout();
    this.veil(html);
    if (this.settings.fullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    this.grab();
  }
  veil(html) { $('veil').hidden = !html; if (html) $('veil').innerHTML = `<div>${html}<p class="blink">[ CLICK TO ENGAGE ]</p></div>`; }
  async grab() { if (this.input.locked) return this.onLock(); if (!(await this.input.lock()) && this.state === 'pause') this.ui.toast('Browser is still releasing the mouse. Click again.'); }

  onLock() {
    this.veil('');
    if (this.state === 'arm') this.state = this.row ? 'count' : 'range';
    else if (this.state === 'pause') { this.ui.hide(); this.count = Math.max(this.count, 1.6); this.lastBeep = 9; this.state = this.row ? 'count' : 'range'; }
    else { this.input.unlock(); return; }
    this.last = performance.now();
    this.drawCross(); this.audio.startMusic();
  }
  onUnlock() { if (this.live()) this.pause(); }

  pause() {
    if (!this.live()) return;
    this.state = 'pause'; this.audio.stopMusic(); this.engine.vm.beam(false);
    this.input.unlock(); this.drawCross();
    this.ui.show('pause');
  }
  resume() { this.audio.unlock(); this.grab(); }
  restart() { if (this.row) this.start(this.row.id, this.queue); else this.startRange(); }

  quit(page = 'play') {
    this.state = 'menu'; this.sim = null; this.queue = null;
    this.input.unlock(); this.audio.stopMusic(); this.veil('');
    $('hud').hidden = true;
    this.engine.setTargets(null); this.engine.setMenu(true); this.layout();
    this.ui.show(page);
  }

  finish() {
    const s = this.sim, id = this.row.id, prev = this.store.record(id, s.score, s.accuracy);
    this.result = {
      row: this.row, score: s.score, prev, acc: s.accuracy, stats: { ...s.stats }, peak: this.style.peak,
      rank: rankIndex(s.score, this.row.t), prevRank: rankIndex(prev, this.row.t), mode: s.spec.mode,
    };
    this.state = 'result'; this.engine.vm.beam(false); this.veil('');
    this.input.unlock(); this.audio.stopMusic(); this.drawCross();
    if (this.result.rank > this.result.prevRank) this.audio.rankUp(); else this.audio.finish();
    $('hud').hidden = true;
    this.ui.show('result');
  }
  next() {
    const q = this.queue;
    if (!q) return this.quit('play');
    const i = q.indexOf(this.row.id);
    if (i + 1 < q.length) this.start(q[i + 1], q); else this.quit('play');
  }

  onDown() {
    if (this.state === 'range') {
      const v = this.view, now = { yaw: v.yaw, counts: v.counts };
      this.lastMark = this.mark; this.mark = now;
    }
    if (this.state !== 'play' && this.state !== 'range') return;
    if (this.sim.spec.mode !== 'click') return;
    if (this.sim.reload > 0) return this.audio.ui();
    // judged against exactly what is on screen: current view angles, last drawn targets
    const T = this.sim.shoot(dirFromAngles(this.view.yaw, this.view.pitch));
    this.engine.vm.fire(); this.audio.shot();
    this.err = Math.min(9, this.err + 4.5);
    if (!T) { this.combo = 0; this.style.miss(); this.audio.miss(); }
  }

  onKey(e) {
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' && e.key !== 'Escape') return; // a slider takes no letters
    const k = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (this.live() || this.state === 'arm') {
      if (k === 'r') { if (this.state === 'range') { this.view.reset(); this.mark = this.lastMark = null; } else this.restart(); e.preventDefault(); }
      else if (k === 'escape' && this.state === 'arm') this.quit(this.row ? 'play' : 'options');
      else if (k === 'p') this.pause();
    } else this.ui.onKey(k, e);
  }

  // ---- HUD ----
  buildHud() {
    const r = this.row, best = this.store.best(r.id);
    $('h-name').textContent = r.n; $('h-best').textContent = best ? 'BEST ' + this.ui.num(best) : 'NO RECORD';
    $('h-pips').innerHTML = r.t.map((_, i) => `<span><i style="--c:${r.tier.ranks[i][1]};transform:scaleX(0)"></i></span>`).join('');
    this.pips = [...$('h-pips').querySelectorAll('i')]; this.cache = {};
    $('h-ammo').textContent = '';
    this.hud(0);
  }
  set(id, v) { if (this.cache[id] !== v) { this.cache[id] = v; $(id).textContent = v; } }
  hud() {
    const s = this.sim, r = this.row, score = s.score, left = s.timeLeft;
    this.set('h-time', left.toFixed(1));
    if (this.cache.low !== left < 10) { this.cache.low = left < 10; $('h-time').className = left < 10 ? 'low' : ''; }
    this.set('h-score', this.ui.num(score));
    this.set('h-acc', Math.round(100 * (s.spec.mode === 'track' ? (s.t ? s.stats.onTime / s.t : 0) : s.accuracy)) + '%');
    $('h-hp').firstElementChild.style.transform = `scaleX(${s.left})`;
    if (s.spec.ammo) this.set('h-ammo', s.reload > 0 ? 'RELOADING' : 'AMMO ' + s.ammo);
    for (let i = 0; i < this.pips.length; i++) this.pips[i].style.transform = `scaleX(${cellFill(score, r.t, i)})`;
    const rk = rankIndex(score, r.t);
    this.set('h-rank', rk ? r.tier.ranks[rk - 1][0] : 'UNRANKED');
    if (this.settings.styleMeter) {
      const st = this.style, k = st.rank;
      if (this.cache.sk !== k) {
        this.cache.sk = k; const w = STYLE_RANKS[k];
        $('s-word').innerHTML = w ? `<em>${w[0]}</em>${w[1]}` : ''; $('h-style').style.color = w ? w[2] : '#fff';
      }
      $('s-bar').firstElementChild.style.transform = `scaleX(${st.fill})`; $('s-bar').style.visibility = k < 0 ? 'hidden' : '';
      const log = st.log.map((l) => `<div style="color:${l.color}">+ ${l.text}</div>`).join('');
      if (this.cache.log !== log) { this.cache.log = log; $('s-log').innerHTML = log; }
    }
  }
  rangeHud() {
    const v = this.view, s = this.settings, per = countsPer360(s.sens), a = this.lastMark, b = this.mark;
    const f = (x, d = 1) => x.toFixed(d);
    const html = `<h3>Sens protractor</h3><table>
      <tr><td>Turned</td><td>${f(v.yaw)}°</td></tr>
      <tr><td>Raw mouse counts</td><td>${v.counts}</td></tr>
      <tr><td>Travel at ${s.dpi} DPI</td><td>${f(Math.abs(v.counts) / s.dpi * 2.54)} cm</td></tr>
      <tr><td>Last click to click</td><td>${a && b ? `${f(Math.abs(b.yaw - a.yaw))}° / ${f(Math.abs(b.counts - a.counts) / s.dpi * 2.54)} cm` : '-'}</td></tr>
      <tr><td>Full 360 at sens ${s.sens}</td><td>${Math.round(per)} counts / ${f(cmPer360(s.sens, s.dpi))} cm</td></tr></table>
      <p>${this.input.raw === false ? 'RAW INPUT OFF: this browser applies system mouse settings.' : 'RAW INPUT ON.'} Click a mark, turn once, click it again, then do the same swipe in Valorant's range. R zeroes, Esc leaves.</p>`;
    if (this.cache.range !== html) { this.cache.range = html; $('h-range').innerHTML = html; }
  }

  // ---- main loop ----
  frame(now) {
    requestAnimationFrame(this.loop);
    const raw = (now - this.last) / 1000; this.last = now;
    const dt = Math.max(0, Math.min(raw, 0.1));
    if (raw > 0.5 && this.state === 'play') this.pause();
    if (this.settings.fps) { this.fa = (this.fa || 60) * 0.95 + (raw > 0 ? 1 / raw : 60) * 0.05; if ((this.fc = (this.fc || 0) + 1) % 20 === 0) $('h-fps').textContent = Math.round(this.fa) + ' FPS'; } else this.set('h-fps', '');

    const v = this.view, dyaw = v.yaw - v.prevYaw, dpitch = v.pitch - v.prevPitch;
    if (this.state === 'count') {
      this.count -= dt * (this.settings.countdown === 'fast' ? 3 : 2); const n = Math.ceil(this.count); // numbers per second
      if (n !== this.lastBeep) { this.lastBeep = n; if (n > 0 && n <= 3) this.audio.beep(false); if (n <= 0) { this.audio.beep(true); this.state = 'play'; } }
      this.set('h-count', this.state === 'play' ? '' : String(Math.min(3, n)));
      v.commit();
    } else if (this.state === 'play') {
      const s = this.sim, held = s.spec.mode !== 'click', firing = held && this.input.firing, d = this._d ||= { x: 0, y: 0, z: 0 };
      s.step(dt, (t) => v.dir(d, t), firing);
      v.commit();
      this.engine.vm.beam(firing);
      if (held) {
        this.style.track(dt, !!s.onTarget);
        if (firing && s.onTarget) { this.tk = (this.tk || 0) + dt; if (this.tk > 0.055) { this.tk = 0; this.audio.tick(); } if (Math.random() < dt * 24) this.engine.fx.spark(s.onTarget, this.tint()); }
        this.err = firing ? Math.min(5, this.err + dt * 40) : this.err;
      }
      this.style.update(dt); this.drain();
      if ((this.hudT = (this.hudT || 0) + dt) >= HUD_STEP) { this.hudT = 0; this.hud(); }
      this.audio.intensity = Math.max(0, this.style.rank);
      if (s.done) this.finish();
    } else if (this.state === 'range') {
      this.sim.step(dt, null, false); this.drain(); v.commit();
      if ((this.hudT = (this.hudT || 0) + dt) >= HUD_STEP) { this.hudT = 0; this.rangeHud(); }
    } else v.commit();

    if (this.err > 0) { this.err = this.input.firing && this.sim?.spec.mode !== 'click' ? this.err : Math.max(0, this.err - dt * 42); if (this.live()) this.drawCross(true); }
    if (this.sim) this.engine.syncTargets(this.sim);
    const mv = this.state === 'menu';
    this.engine.render(dt, v, { viewmodel: this.inGame() || this.state === 'result', dyaw, dpitch, menu: mv, mx: this.ui.mx, my: this.ui.my, mascot: this.ui.page === 'title' });
  }
  tint() { return hexRgb(this.settings.targetColor); }
  drain() {
    const ev = this.sim.events;
    for (const e of ev) if (e.type === 'kill') {
      this.combo++;
      this.engine.fx.burst(e.pos, e.r, this.settings.gore, this.tint());
      this.audio.kill(this.combo); this.style.kill(e);
      if (this.combo % 10 === 0) this.audio.bark();
    }
    ev.length = 0;
  }
}

try {
  new App(); // deliberately not kept on window: no handle for scripts to drive the view or the gun
} catch (err) {
  console.error(err);
  document.getElementById('ui').innerHTML = `<div class="center"><div class="panel pause"><h2>Could not start</h2><p>${String(err.message || err).replace(/</g, '&lt;')}</p><p>haru's aim trainer needs WebGL2. Turn on hardware acceleration, or try another browser.</p></div></div>`;
}
