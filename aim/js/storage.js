// Scores live in cookies, scoped to this folder of the site. Settings and the
// per-scenario run history (graphs) are bulkier and stay in localStorage.
//
// A cookie is sent to the server with every request and hosts reject oversized
// headers, so scores are packed tightly: every benchmark tier in one string of
// base-36 numbers. The full set for every benchmark is a couple of kilobytes.

const YEAR = 400 * 24 * 3600; // Chrome's maximum cookie lifetime; refreshed on every visit
const CHUNK = 3600;
const PRE = 'uf_s';

const path = () => location.pathname.replace(/[^/]*$/, '') || '/';
const secure = () => (location.protocol === 'https:' ? '; Secure' : '');

function readCookies() {
  const jar = {};
  for (const part of document.cookie.split('; ')) {
    const i = part.indexOf('=');
    if (i > 0) jar[part.slice(0, i)] = part.slice(i + 1);
  }
  return jar;
}
const writeCookie = (k, v, age = YEAR) => { document.cookie = `${k}=${v}; Path=${path()}; Max-Age=${age}; SameSite=Lax${secure()}`; };

/** {"vt1:3": 712.4} -> "vt1!3-jts" style string. Keys are `${tier}:${index}`. */
export function packScores(scores) {
  const tiers = {};
  for (const [k, v] of Object.entries(scores)) {
    const [tier, i] = k.split(':');
    if (v > 0) (tiers[tier] ||= [])[+i] = Math.round(v * 100).toString(36);
  }
  return Object.entries(tiers).map(([t, a]) => t + '!' + Array.from(a, (x) => x || '').join('.')).join('~');
}
export function unpackScores(str) {
  const out = {};
  for (const part of (str || '').split('~')) {
    const [tier, body] = part.split('!');
    if (!body || !/^[a-z0-9]+$/i.test(tier)) continue;
    body.split('.').forEach((x, i) => { const n = parseInt(x, 36); if (n > 0) out[`${tier}:${i}`] = n / 100; });
  }
  return out;
}

const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode or full */ } },
};

export class Store {
  constructor() {
    this.cookiesOk = false;
    this.scores = {};
    this.load();
  }

  load() {
    const jar = readCookies();
    let s = '';
    for (let i = 0; jar[PRE + i] !== undefined; i++) s += jar[PRE + i];
    this.scores = unpackScores(s);
    writeCookie('uf_t', '1', 60);
    this.cookiesOk = readCookies().uf_t === '1';
    writeCookie('uf_t', '', 0);
    // localStorage keeps a mirror purely as a safety net for blocked cookies
    for (const [k, v] of Object.entries(unpackScores(ls.get('uf_mirror', '')))) if (v > (this.scores[k] || 0)) this.scores[k] = v;
    this.history = ls.get('uf_history', {});
    if (Object.keys(this.scores).length) this.saveScores(); // renews the expiry date
  }

  saveScores() {
    const s = packScores(this.scores);
    const jar = readCookies(), n = Math.ceil(s.length / CHUNK);
    for (let i = 0; i < n; i++) writeCookie(PRE + i, s.slice(i * CHUNK, (i + 1) * CHUNK));
    for (let i = n; jar[PRE + i] !== undefined; i++) writeCookie(PRE + i, '', 0);
    ls.set('uf_mirror', s);
  }

  best(id) { return this.scores[id] || 0; }

  /** Record a finished run. Returns the previous best. */
  record(id, score, acc) {
    const prev = this.best(id);
    if (score > prev) { this.scores[id] = Math.round(score * 100) / 100; this.saveScores(); }
    const h = (this.history[id] ||= []);
    h.push([Math.round(score * 100) / 100, Math.round(acc * 1000) / 1000, Date.now()]);
    if (h.length > 40) h.splice(0, h.length - 40);
    ls.set('uf_history', this.history);
    return prev;
  }

  get runs() { return Object.values(this.history).reduce((a, h) => a + h.length, 0); }

  export() { return JSON.stringify({ ultrafang: 1, scores: packScores(this.scores), history: this.history }); }
  import(text) {
    const d = JSON.parse(text);
    if (!d || d.ultrafang !== 1) throw new Error('not an ULTRAFANG save');
    for (const [k, v] of Object.entries(unpackScores(d.scores))) if (v > this.best(k)) this.scores[k] = v;
    for (const [k, h] of Object.entries(d.history || {})) if (Array.isArray(h) && h.length > (this.history[k]?.length || 0)) this.history[k] = h.slice(-40);
    this.saveScores(); ls.set('uf_history', this.history);
  }
  wipe() {
    this.scores = {}; this.history = {};
    const jar = readCookies();
    for (const k of Object.keys(jar)) if (k.startsWith(PRE)) writeCookie(k, '', 0);
    ls.set('uf_mirror', ''); ls.set('uf_history', {});
  }
}

export const loadSettings = (defaults) => ({ ...defaults, ...ls.get('uf_settings', {}) });
export const saveSettings = (s) => ls.set('uf_settings', s);
export const loadCrosshairs = () => ls.get('uf_crosshairs', null);
export const saveCrosshairs = (c) => ls.set('uf_crosshairs', c);
