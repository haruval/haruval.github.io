// Scores live in cookies, scoped to this folder of the site. Settings and the
// per-scenario run history (graphs) are bulkier and stay in localStorage.
//
// A cookie is sent to the server with every request and hosts reject oversized
// headers, so scores are packed tightly: every benchmark tier in one string of
// base-36 numbers. The full set for every benchmark is a couple of kilobytes.

const YEAR = 400 * 24 * 3600; // Chrome's maximum cookie lifetime; refreshed on every visit
const CHUNK = 3600;
const PRE = 'uf_s';
// Limits on what a pasted save code may hold. A full set of scores is about 2,000 characters, with every run about
// 200,000. Without a limit a doctored code could set so many cookies that the host refuses to serve the page.
const MAX_SCORES = 2 * CHUNK, MAX_CODE = 1e6;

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

/** {"vt1:3": 712.4} -> "vt1!...jts" style string. Keys are `${tier}:${index}`. */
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

const CODE = 'haru1';
const checksum = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return (h >>> 0).toString(36); };

function readCode(text) {
  const tok = text.replace(/\s+/g, '').replace(/;+$/, '').split(';');
  if (tok[0] !== CODE) throw new Error('That is not a save code');
  const sum = tok.pop();
  if (checksum(tok.join(';')) !== sum) throw new Error('That code is incomplete or was changed');
  const packed = [], history = {};
  for (let i = 1, sec = ''; i < tok.length; i++) {
    if (tok[i] === 'S' || tok[i] === 'H') { sec = tok[i]; continue; }
    const key = tok[i], body = tok[++i] || '';
    if (sec === 'S') packed.push(`${key}!${body}`);
    else if (sec === 'H' && /^[a-z0-9]+\.\d+$/.test(key)) {
      let at = 0;
      history[key.replace('.', ':')] = body.split('.').map((r) => r.split('-').map((x) => parseInt(x, 36)))
        .filter((r) => r.length === 3 && r.every(Number.isFinite))
        .map(([score, acc, min]) => [score / 100, acc / 1000, (at += min) * 60000]);
    }
  }
  return { scores: unpackScores(packed.join('~')), history };
}
/** The JSON files older versions exported still work if you paste their contents. */
function readLegacy(text) {
  let d; try { d = JSON.parse(text); } catch { /* handled below */ }
  if (d?.ultrafang !== 1) throw new Error('That is not a save code');
  const history = {};
  for (const [k, h] of Object.entries(d.history || {})) if (Array.isArray(h) && /^[a-z0-9]+:\d+$/.test(k)) history[k] = h.map((r) => [0, 1, 2].map((i) => Number(r?.[i]) || 0));
  return { scores: unpackScores(d.scores), history };
}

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

  /**
   * The whole save as one line of text, in the style of a Valorant profile code:
   *   haru1;S;<tier>;<scores>;...;H;<tier>.<row>;<runs>;...;<checksum>
   * Numbers are base 36. A run is score-accuracy-minutes, minutes counted from the run before it.
   */
  toCode(withRuns = true) {
    const out = [CODE, 'S'], b36 = (n) => Math.round(n).toString(36);
    for (const part of packScores(this.scores).split('~')) if (part) out.push(...part.split('!'));
    if (withRuns) {
      out.push('H');
      for (const [id, runs] of Object.entries(this.history)) {
        let last = 0;
        const body = runs.map(([score, acc, at]) => {
          const min = Math.max(last, Math.round(at / 60000)), r = `${b36(score * 100)}-${b36(acc * 1000)}-${b36(min - last)}`;
          last = min; return r;
        });
        if (body.length) out.push(id.replace(':', '.'), body.join('.'));
      }
    }
    const text = out.join(';');
    return `${text};${checksum(text)}`;
  }

  /** Merge a save code into this one: best scores and the longer run history win. Throws if it can't be read. */
  fromCode(code) {
    const text = String(code).trim();
    if (text.length > MAX_CODE) throw new Error('That code is too long to be a save');
    const { scores, history } = text.startsWith('{') ? readLegacy(text) : readCode(text);
    const all = { ...this.scores };
    for (const [k, v] of Object.entries(scores)) if (v > this.best(k)) all[k] = v;
    if (packScores(all).length > MAX_SCORES) throw new Error('That code holds more scores than there are scenarios');
    this.scores = all;
    for (const [k, h] of Object.entries(history)) if (h.length > (this.history[k]?.length || 0)) this.history[k] = h.slice(-40);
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
