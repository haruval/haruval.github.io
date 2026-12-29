// Scenario simulation. Pure module: no DOM, no rendering, seedable RNG.
//
// World units are metres with the player's eye at the origin, looking down -z.
// Every target's hitbox is a sphere. "Planar" movers live on a wall at z = -dist;
// "polar" movers live on a sphere around the player and think in degrees.

import { dirFromAngles } from './aim.js';

const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const SUBSTEP = 1 / 240;

export function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const approach = (v, to, d) => (v < to ? Math.min(to, v + d) : Math.max(to, v - d));

const planarMovers = new Set(['static', 'float', 'pop', 'line', 'poly']);

export class Sim {
  constructor(spec, rng = Math.random) {
    this.spec = spec;
    this.rng = rng;
    this.duration = spec.time || 60;
    this.targets = [];
    this.events = []; // {type:'spawn'|'kill'|'hit'|'miss', ...} drained by the renderer each frame
    this.t = 0;
    this.stats = { shots: 0, hits: 0, kills: 0, dmg: 0, fireTime: 0, onTime: 0 };
    this.ammo = spec.ammo ? spec.ammo[0] : 0; this.reload = 0; // ammo: [magazine, cost of a shot, refund on a hit]
    this.onTarget = null;
    this._d = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < spec.count; i++) {
      const T = { id: i, x: 0, y: 0, z: 0, r: spec.radius, hp: 1, maxHp: 1, alive: false, respawn: 0, age: 0, lastHit: -1, m: {} };
      this.targets.push(T);
    }
    for (const T of this.targets) this.spawn(T, true);
  }

  rand(a, b) { return a + (b - a) * this.rng(); }
  pick(range) { return Array.isArray(range) ? this.rand(range[0], range[1]) : range; }
  sign() { return this.rng() < 0.5 ? -1 : 1; }

  get timeLeft() { return Math.max(0, this.duration - this.t); }
  get done() { return this.t >= this.duration; }

  // ---- spawning -------------------------------------------------------------

  spawn(T, initial = false) {
    const s = this.spec;
    T.r = this.pick(s.radius);
    T.maxHp = T.hp = s.hp || 1;
    T.age = 0; T.lastHit = -1;
    const old = initial ? null : { x: T.x, y: T.y, z: T.z };
    const planar = planarMovers.has(s.move);
    for (let tries = 0; tries < 24; tries++) {
      if (planar) this.placePlanar(T, initial); else if (s.move === 'bounce') this.placeBounce(T); else this.placePolar(T);
      if (tries < 20 && !this.isClear(T, old)) continue;
      break;
    }
    T.alive = true;
    this.events.push({ type: 'spawn', target: T });
  }

  // minimum angular gap (degrees) to living targets and to wherever this one just died
  isClear(T, old) {
    const min = (this.spec.gap ?? 4);
    const far = (a, b) => {
      const la = Math.hypot(a.x, a.y, a.z), lb = Math.hypot(b.x, b.y, b.z);
      return Math.acos(clamp((a.x * b.x + a.y * b.y + a.z * b.z) / (la * lb), -1, 1)) * R2D >= min;
    };
    if (old && !far(T, old)) return false;
    for (const o of this.targets) if (o !== T && o.alive && !far(T, o)) return false;
    return true;
  }

  placePlanar(T, initial) {
    const s = this.spec, m = T.m, W = s.w / 2, H = s.h / 2, cy = s.cy || 0;
    T.z = -this.pick(s.dist);
    m.pauseT = 0;
    switch (s.move) {
      case 'static':
        T.x = this.rand(-W, W); T.y = cy + this.rand(-H, H);
        break;
      case 'float':
        T.x = this.rand(-W, W) * 0.85; T.y = cy + this.rand(-H, H) * 0.8;
        m.dir = this.sign(); m.vx = m.dir * s.speed; m.vy = this.rand(-0.5, 0.5) * s.jump;
        m.turn = this.pick(s.turn); m.hop = this.pick(s.hop);
        break;
      case 'pop': {
        T.x = this.rand(-W, W); T.y = cy - H;
        const apex = this.rand(s.apex[0], s.apex[1]) * s.h;
        m.vy = Math.sqrt(2 * s.g * apex);
        const flight = (2 * m.vy) / s.g;
        // aim the arc so that it lands inside the arena
        m.vx = clamp(this.rand(-1, 1) * s.speed, (-W - T.x) / flight, (W - T.x) / flight);
        if (initial) { // stagger the opening volley
          const t = this.rand(0, flight * 0.7);
          T.x += m.vx * t; T.y += m.vy * t - 0.5 * s.g * t * t; m.vy -= s.g * t;
        }
        break;
      }
      case 'line': { // crosses side to side at a fixed height
        m.dir = this.sign();
        T.x = initial ? this.rand(-W, W) : -m.dir * W;
        if (s.respawnAnywhere) T.x = this.rand(-W, W);
        T.y = cy + this.rand(-H, H);
        m.vx = m.dir * this.pick(s.speed); m.vy = 0;
        break;
      }
      case 'poly': { // straight lines, reflecting off a (regular or flattened) polygon
        const a = this.rand(0, Math.PI * 2), q = Math.sqrt(this.rng()) * 0.8;
        T.x = Math.cos(a) * W * q; T.y = cy + Math.sin(a) * H * q;
        const b = this.launchAngle();
        const v = this.pick(s.speed);
        m.vx = Math.cos(b) * v; m.vy = Math.sin(b) * v;
        break;
      }
    }
  }

  // KovaaK's Popcorn: bots strafing round a wedge-shaped room and jumping off the floor.
  // Each new one takes one of the speed/jump pairs in `sets` and stands on one of the `spots`.
  placeBounce(T) {
    const s = this.spec, m = T.m, one = (a) => a[Math.min(a.length - 1, Math.floor(this.rng() * a.length))];
    const a = one(s.spots) * D2R;
    T.x = Math.sin(a) * s.dist; T.z = -Math.cos(a) * s.dist; T.y = s.floor + T.r;
    [m.run, m.jump] = one(s.sets);
    m.side = this.sign(); m.vy = 0; m.wait = this.pick(s.first); m.air = false;
    this.headBounce(T, this.rng() < s.away ? 1 : 0);
  }

  /** Pick a heading: sideways as seen by the player, or diagonally toward/away. Total speed stays the same. */
  headBounce(T, fb) {
    const m = T.m, d = Math.hypot(T.x, T.z), rx = T.x / d, rz = T.z / d, k = m.run / Math.hypot(1, fb);
    m.vx = (-rz * m.side + rx * fb) * k; m.vz = (rx * m.side + rz * fb) * k;
  }

  launchAngle() {
    // avoid near-vertical launches: they read as standing still
    const lean = (this.spec.lean ?? 60) * D2R;
    return (this.sign() > 0 ? 0 : Math.PI) + this.rand(-lean, lean);
  }

  placePolar(T) {
    const s = this.spec, m = T.m;
    m.az = this.rand(-s.az, s.az) * (s.move === 'dot' ? 1 : 0.7);
    m.el = this.rand(s.el[0], s.el[1]);
    m.dist = this.pick(s.dist);
    m.vaz = 0; m.vel = 0; m.taz = 0; m.tel = 0; m.turn = 0; m.turnV = 0;
    m.phase = this.rand(0, Math.PI * 2); m.phase2 = this.rand(0, Math.PI * 2);
    m.dir = m.az > 0 ? -1 : 1;
    m.hopV = 0; m.hopY = 0; m.hop = s.hop ? this.pick(s.hop) : 0; m.blink = s.blink ? this.pick(s.blink) : 0;
    if (s.move === 'glide') { this.retargetGlide(T); m.vaz = m.taz; m.vel = m.tel; }
    if (s.move === 'orbit') { const a = this.launchAngle(), v = this.pick(s.speed); m.vaz = Math.cos(a) * v; m.vel = Math.sin(a) * v; }
    if (s.move === 'strafe') { m.mag = this.pick(s.speed); m.turn = this.pick(s.turn); }
    if (s.move === 'snake') { m.mag = this.pick(s.speed); m.turn = this.pick(s.turn); }
    this.polarToPos(T);
  }

  polarToPos(T) {
    const m = T.m;
    const d = dirFromAngles(m.az, m.el, this._d);
    T.x = d.x * m.dist; T.y = d.y * m.dist + (m.hopY || 0); T.z = d.z * m.dist;
  }

  // ---- movement -------------------------------------------------------------

  move(T, dt) {
    const s = this.spec, m = T.m;
    const W = s.w / 2, H = s.h / 2, cy = s.cy || 0;
    switch (s.move) {
      case 'static': return;

      case 'float': { // KovaaK's Pasu: strafing, air-jumping balls kept in by soft walls
        m.turn -= dt;
        if (m.pauseT > 0) { m.pauseT -= dt; if (m.pauseT <= 0) m.dir = -m.lastDir; }
        else if (m.turn <= 0) {
          m.lastDir = m.dir; m.turn = this.pick(s.turn); m.pauseT = this.rand(0, s.pause || 0);
          m.dir = m.pauseT > 0 ? 0 : -m.lastDir;
        }
        if (T.x > W) { m.dir = -1; m.pauseT = 0; } else if (T.x < -W) { m.dir = 1; m.pauseT = 0; }
        m.vx = approach(m.vx, m.dir * s.speed, s.accel * dt);
        m.hop -= dt;
        if (m.hop <= 0) { m.hop = this.pick(s.hop); if (this.rng() < s.hopChance) m.vy = s.jump; }
        m.vy = Math.max(m.vy - s.g * dt, -s.jump);
        const y = T.y - cy;
        if (y > H) m.vy = Math.min(m.vy, m.vy - 60 * dt * (1 + (y - H)));
        else if (y < -H) m.vy = Math.max(m.vy, m.vy + 60 * dt * (1 + (-H - y)));
        T.x += m.vx * dt; T.y += m.vy * dt;
        return;
      }

      case 'pop':
        T.x += m.vx * dt; T.y += m.vy * dt - 0.5 * s.g * dt * dt; m.vy -= s.g * dt;
        if (T.y < cy - H - T.r * 2 && m.vy < 0) { this.placePlanar(T, false); T.age = 0; }
        return;

      case 'bounce': {
        T.x += m.vx * dt; T.z += m.vz * dt;
        if (m.air) {
          T.y += m.vy * dt - 0.5 * s.g * dt * dt; m.vy -= s.g * dt;
          if (T.y <= s.floor + T.r && m.vy < 0) { // landed: the only moment it can change its mind
            T.y = s.floor + T.r; m.vy = 0; m.air = false; m.wait = this.pick(s.ground);
            if (this.rng() < s.swap) m.side = -m.side;
            const q = this.rng(), d = Math.hypot(T.x, T.z);
            this.headBounce(T, d > s.roam[1] ? -1 : d < s.roam[0] ? 1 : q < s.fb ? 1 : q < s.fb * 2 ? -1 : 0);
          }
        } else if ((m.wait -= dt) <= 0) { m.air = true; m.vy = m.jump; }
        // side walls run straight out from the player, the back wall curves round them
        const d = Math.hypot(T.x, T.z), rx = T.x / d, rz = T.z / d, across = -rz * m.vx + rx * m.vz, out = rx * m.vx + rz * m.vz;
        if (Math.abs(Math.atan2(T.x, -T.z)) > s.wall * D2R && across * T.x > 0) { m.vx += 2 * across * rz; m.vz -= 2 * across * rx; m.side = -m.side; }
        if ((d > s.far && out > 0) || (d < s.near && out < 0)) { m.vx -= 2 * out * rx; m.vz -= 2 * out * rz; }
        return;
      }

      case 'line':
        T.x += m.vx * dt;
        if (T.x > W) { T.x = 2 * W - T.x; m.vx = -Math.abs(m.vx); }
        if (T.x < -W) { T.x = -2 * W - T.x; m.vx = Math.abs(m.vx); }
        return;

      case 'poly': {
        T.x += m.vx * dt; T.y += m.vy * dt;
        // reflect off the edges of an n-gon squashed to w x h
        const n = s.sides || 8;
        const px = T.x / W, py = (T.y - cy) / H;
        for (let i = 0; i < n; i++) {
          const a = ((i + 0.5) / n) * Math.PI * 2, nx = Math.cos(a), ny = Math.sin(a);
          const over = px * nx + py * ny - Math.cos(Math.PI / n);
          if (over > 0) {
            let gx = nx / W, gy = ny / H; const gl = Math.hypot(gx, gy); gx /= gl; gy /= gl;
            const vn = m.vx * gx + m.vy * gy;
            if (vn > 0) { m.vx -= 2 * vn * gx; m.vy -= 2 * vn * gy; }
          }
        }
        return;
      }

      case 'dot': // hovers on the spot
        if (s.bob) { m.phase += dt * 2; m.hopY = Math.sin(m.phase) * s.bob; this.polarToPos(T); }
        return;

      case 'glide': { // smooth: velocity eases toward a new heading every so often
        m.turn -= dt;
        if (m.turn <= 0) this.retargetGlide(T);
        const k = 1 - Math.exp(-dt / s.ease);
        m.vaz += (m.taz - m.vaz) * k; m.vel += (m.tel - m.vel) * k;
        this.integratePolar(T, dt, true);
        return;
      }

      case 'strafe': { // reactive: hard left/right cuts, optional hops
        m.turn -= dt;
        if (m.turn <= 0) { m.dir = -m.dir; m.turn = this.pick(s.turn); m.mag = this.pick(s.speed); }
        if (m.az > s.az && m.dir > 0) { m.dir = -1; m.turn = this.pick(s.turn); }
        if (m.az < -s.az && m.dir < 0) { m.dir = 1; m.turn = this.pick(s.turn); }
        m.vaz = approach(m.vaz, m.dir * m.mag, s.accel * dt);
        if (s.jump) {
          if (m.hopY <= 0) {
            m.hop -= dt;
            if (m.hop <= 0) { m.hop = this.pick(s.hop); m.hopV = s.jump; m.hopY = 1e-4; }
          } else {
            m.hopV -= s.g * dt; m.hopY = Math.max(0, m.hopY + m.hopV * dt);
          }
        }
        if (s.blink && (m.blink -= dt) <= 0) { // short sideways teleport
          m.blink = this.pick(s.blink);
          if (Math.abs(m.az + m.dir * s.blinkBy) > s.az) m.dir = -m.dir;
          m.az += m.dir * s.blinkBy; m.vaz = m.dir * m.mag;
          this.events.push({ type: 'blink', target: T });
        }
        if (s.drift) { // slow walk toward and away
          m.phase2 += dt * 0.7;
          m.dist = clamp(m.dist + Math.sin(m.phase2) * s.drift * dt, s.dist[0], s.dist[1]);
        }
        m.az += m.vaz * dt;
        this.polarToPos(T);
        return;
      }

      case 'snake': { // a continuous slalom that never stops curving
        m.turn -= dt;
        if (m.turn <= 0) { m.turn = this.pick(s.turn); m.mag = this.pick(s.speed); }
        m.vaz = approach(m.vaz, m.dir * m.mag, m.mag * 2.2 * dt);
        if (m.az > s.az) m.dir = -1; else if (m.az < -s.az) m.dir = 1;
        m.az += m.vaz * dt;
        m.phase += dt * s.wave * Math.PI * 2;
        m.phase2 += dt * s.wave * 0.37 * Math.PI * 2;
        const mid = (s.el[0] + s.el[1]) / 2, amp = (s.el[1] - s.el[0]) / 2;
        m.el = mid + amp * (0.72 * Math.sin(m.phase) + 0.28 * Math.sin(m.phase2));
        this.polarToPos(T);
        return;
      }

      case 'orbit': // constant speed, straight lines, bounce off the box
        this.integratePolar(T, dt, false);
        return;
    }
  }

  retargetGlide(T) {
    const s = this.spec, m = T.m;
    m.turn = this.pick(s.turn);
    const v = this.pick(s.speed);
    // head roughly for a random point, so targets use the whole arena
    let ax = this.rand(-s.az, s.az) - m.az, ay = this.rand(s.el[0], s.el[1]) - m.el;
    ay *= s.flat ?? 1;
    const l = Math.hypot(ax, ay) || 1;
    m.taz = (ax / l) * v; m.tel = (ay / l) * v;
  }

  integratePolar(T, dt, soft) {
    const s = this.spec, m = T.m;
    m.az += m.vaz * dt; m.el += m.vel * dt;
    const bounce = (key, vk, tk, lo, hi) => {
      if (m[key] > hi && m[vk] > 0) { if (soft) m[tk] = -Math.abs(m[tk]); else { m[vk] = -m[vk]; m[key] = 2 * hi - m[key]; } }
      if (m[key] < lo && m[vk] < 0) { if (soft) m[tk] = Math.abs(m[tk]); else { m[vk] = -m[vk]; m[key] = 2 * lo - m[key]; } }
    };
    bounce('az', 'vaz', 'taz', -s.az, s.az);
    bounce('el', 'vel', 'tel', s.el[0], s.el[1]);
    this.polarToPos(T);
  }

  // ---- hit testing ----------------------------------------------------------

  raycast(d) {
    let best = null, bestAlong = Infinity;
    for (const T of this.targets) {
      if (!T.alive) continue;
      const along = T.x * d.x + T.y * d.y + T.z * d.z;
      if (along <= 0 || along >= bestAlong) continue;
      const off2 = T.x * T.x + T.y * T.y + T.z * T.z - along * along;
      if (off2 <= T.r * T.r) { best = T; bestAlong = along; }
    }
    return best;
  }

  /** One click. Only meaningful for 'click' scenarios. */
  shoot(dir) {
    if (this.done || this.reload > 0) return null;
    this.stats.shots++;
    const T = this.raycast(dir), A = this.spec.ammo;
    if (A) {
      this.ammo = Math.min(A[0], this.ammo - A[1] + (T ? A[2] : 0));
      if (this.ammo < A[1]) this.reload = this.spec.reload ?? 1;
    }
    if (!T) { this.events.push({ type: 'miss', dir: { ...dir } }); return null; }
    this.stats.hits++;
    T.lastHit = this.t;
    T.hp -= 1;
    if (T.hp <= 1e-9) this.kill(T); else this.events.push({ type: 'hit', target: T });
    return T;
  }

  kill(T) {
    this.stats.kills++;
    T.alive = false;
    T.respawn = this.spec.respawn ?? 0;
    this.events.push({ type: 'kill', target: T, pos: { x: T.x, y: T.y, z: T.z }, r: T.r, age: T.age });
    if (T.respawn <= 0) this.spawn(T);
  }

  /**
   * Advance the world. `dirAt(t)` gives the view direction at fraction t of this
   * frame, so held-fire scoring is identical at 60 and 360 fps.
   */
  step(dt, dirAt, firing) {
    if (this.done) return;
    dt = Math.min(dt, this.duration - this.t);
    const n = Math.max(1, Math.ceil(dt / SUBSTEP)), h = dt / n;
    const held = this.spec.mode !== 'click';
    this.onTarget = null;
    if (this.reload > 0 && (this.reload -= dt) <= 0) this.ammo = this.spec.ammo[0];
    for (let i = 0; i < n; i++) {
      for (const T of this.targets) {
        if (T.alive) { T.age += h; this.move(T, h); }
        else if ((T.respawn -= h) <= 0) this.spawn(T);
      }
      if (held && firing) {
        this.stats.fireTime += h;
        const T = this.raycast(dirAt((i + 1) / n));
        this.onTarget = T;
        if (T) {
          this.stats.onTime += h;
          T.lastHit = this.t;
          if (this.spec.mode === 'switch') {
            const d = Math.min(h, T.hp);
            this.stats.dmg += d;
            T.hp -= h;
            if (T.hp <= 0) this.kill(T);
          }
        }
      }
      this.t += h;
    }
    if (this.duration - this.t < 1e-9) this.t = this.duration;
  }

  // ---- scoring --------------------------------------------------------------

  get accuracy() {
    const s = this.stats;
    if (this.spec.mode === 'click') return s.shots ? s.hits / s.shots : 0;
    if (this.spec.mode === 'track') return s.onTime / this.duration;
    return s.fireTime ? s.onTime / s.fireTime : 0;
  }

  get score() {
    const s = this.stats, p = this.spec.points;
    if (this.spec.mode === 'click') return s.kills * p * (this.spec.perKill ? 1 : Math.sqrt(this.accuracy)); // perKill: misses cost ammo, not score
    if (this.spec.curve) return p * (s.onTime / this.duration) ** this.spec.curve; // compressed scale: 1000 is perfect
    if (this.spec.mode === 'track') return s.onTime * p;
    return (s.dmg / this.spec.hp) * p; // each kill is worth p, partial damage pro rata
  }
}
