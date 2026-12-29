// Valorant crosshair model: the same options, sections, limits and profile codes as
// Settings > Crosshair in the game. Pure module apart from the canvas drawing.

export const CH_COLORS = [
  ['White', '#ffffff'], ['Green', '#00ff00'], ['Yellow Green', '#7fff00'], ['Green Yellow', '#dfff00'],
  ['Yellow', '#ffff00'], ['Cyan', '#00ffff'], ['Pink', '#ff00ff'], ['Red', '#ff0000'],
];

const lines = (o) => ({ show: true, opacity: 1, length: 0, vlength: 0, unlinked: false, thickness: 2, offset: 0, move: false, moveMul: 1, fire: true, fireMul: 1, ...o });

// Valorant's defaults. A profile code only lists values that differ from these.
export const DEFAULT_LAYER = {
  color: 0, custom: '#ffffff',
  outline: true, outlineOpacity: 0.5, outlineThickness: 1,
  dot: false, dotThickness: 2, dotOpacity: 1,
  fade: true,            // Fade Crosshair With Firing Error
  spectated: true,       // Show Spectated Player's Crosshair
  overrideOffset: false, // Override Firing Error Offset With Crosshair Offset
  inner: lines({ opacity: 0.8, length: 6, vlength: 6, offset: 3, move: false, fire: true }),
  outer: lines({ opacity: 0.35, length: 2, vlength: 2, offset: 10, move: true, fire: true }),
};
export const DEFAULT_SNIPER = { color: 7, custom: '#ffffff', dot: true, dotOpacity: 0.75, dotThickness: 1 };
export const DEFAULT_PROFILE = {
  name: 'Crosshair Profile 1',
  sameColor: false,      // Override All Primary Crosshairs With My Primary Crosshair
  adsPrimary: true,      // Copy Primary Crosshair for ADS
  advanced: false,       // Use Advanced Options
  primary: DEFAULT_LAYER, ads: DEFAULT_LAYER, sniper: DEFAULT_SNIPER,
};

export const clone = (o) => JSON.parse(JSON.stringify(o));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const hexOk = (s) => /^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s);

// key -> [property, kind, min, max]
const LAYER_KEYS = {
  c: ['color', 'i', 0, 8], u: ['custom', 'hex'], h: ['outline', 'b'], t: ['outlineThickness', 'n', 1, 6], o: ['outlineOpacity', 'n', 0, 1],
  d: ['dot', 'b'], z: ['dotThickness', 'n', 1, 6], a: ['dotOpacity', 'n', 0, 1], f: ['fade', 'b'], s: ['spectated', 'b'], m: ['overrideOffset', 'b'],
};
const lineKeys = (maxLen, maxOff) => ({
  b: ['show', 'b'], a: ['opacity', 'n', 0, 1], l: ['length', 'n', 0, maxLen], v: ['vlength', 'n', 0, maxLen], g: ['unlinked', 'b'],
  t: ['thickness', 'n', 0, 10], o: ['offset', 'n', 0, maxOff], m: ['move', 'b'], s: ['moveMul', 'n', 0, 3], f: ['fire', 'b'], e: ['fireMul', 'n', 0, 3],
});
const INNER_KEYS = lineKeys(20, 20), OUTER_KEYS = lineKeys(10, 40);
const SNIPER_KEYS = { c: ['color', 'i', 0, 8], t: ['custom', 'hex'], d: ['dot', 'b'], o: ['dotOpacity', 'n', 0, 1], s: ['dotThickness', 'n', 0, 4] };
const GENERAL_KEYS = { c: ['sameColor', 'b'], p: ['adsPrimary', 'b'], s: ['advanced', 'b'] };

function assign(obj, def, raw) {
  const [prop, kind, lo, hi] = def;
  if (kind === 'hex') { if (!hexOk(raw)) return false; obj[prop] = '#' + raw.slice(0, 6).toLowerCase(); return true; }
  const n = Number(raw);
  if (raw === '' || !Number.isFinite(n)) return false;
  obj[prop] = kind === 'b' ? n !== 0 : clamp(kind === 'i' ? Math.trunc(n) : n, lo, hi);
  return true;
}

/** Parse a Valorant profile code. Returns null if it isn't one. */
export function parseCode(code) {
  const tok = String(code).trim().replace(/;+$/, '').split(';');
  if (tok[0] !== '0') return null;
  const p = clone(DEFAULT_PROFILE);
  let sec = '', sawAds = false;
  for (let i = 1; i < tok.length; i++) {
    const k = tok[i];
    if (k === 'P' || k === 'A' || k === 'S') { sec = k; if (k === 'A') sawAds = true; continue; }
    const raw = tok[++i];
    if (raw === undefined) return null;
    let ok = true;
    if (sec === '') ok = !GENERAL_KEYS[k] || assign(p, GENERAL_KEYS[k], raw);
    else if (sec === 'S') ok = !SNIPER_KEYS[k] || assign(p.sniper, SNIPER_KEYS[k], raw);
    else {
      const L = sec === 'P' ? p.primary : p.ads;
      if (/^[01][a-z]$/.test(k)) {
        const isIn = k[0] === '0', def = (isIn ? INNER_KEYS : OUTER_KEYS)[k[1]];
        ok = !def || assign(isIn ? L.inner : L.outer, def, raw);
      } else ok = !LAYER_KEYS[k] || assign(L, LAYER_KEYS[k], raw);
    }
    if (!ok) return null;
  }
  for (const L of [p.primary, p.ads]) for (const ln of [L.inner, L.outer]) if (!ln.unlinked) ln.vlength = ln.length;
  if (sawAds) p.adsPrimary = false;
  return p;
}

const fmt = (v) => (typeof v === 'boolean' ? (v ? '1' : '0') : String(Math.round(v * 1000) / 1000));

export function toCode(p) {
  const out = ['0'];
  const emit = (obj, def, keys, prefix = '') => {
    for (const [k, [prop, kind]] of Object.entries(keys)) {
      if (kind === 'hex') { if (obj.color === 8) out.push(prefix + k, obj[prop].slice(1).toUpperCase() + 'FF', 'b', '1'); continue; }
      if (prop === 'vlength' && !obj.unlinked) continue;
      if (obj[prop] !== def[prop] || (prop === 'vlength' && obj.unlinked)) out.push(prefix + k, fmt(obj[prop]));
    }
  };
  if (p.adsPrimary !== DEFAULT_PROFILE.adsPrimary) out.push('p', '0');
  if (p.sameColor) out.push('c', '1');
  if (p.advanced) out.push('s', '1');
  const layer = (L) => {
    emit(L, DEFAULT_LAYER, LAYER_KEYS);
    emit(L.inner, DEFAULT_LAYER.inner, INNER_KEYS, '0');
    emit(L.outer, DEFAULT_LAYER.outer, OUTER_KEYS, '1');
  };
  out.push('P'); layer(p.primary);
  if (!p.adsPrimary) { out.push('A'); layer(p.ads); }
  const n = out.length;
  emit(p.sniper, DEFAULT_SNIPER, SNIPER_KEYS);
  if (out.length > n) out.splice(n, 0, 'S');
  return out.join(';');
}

export const layerColor = (L) => (L.color === 8 ? L.custom : (CH_COLORS[L.color] || CH_COLORS[0])[1]);

/**
 * Rectangles relative to the exact centre, in device pixels.
 * err = {fire, move}: current spread in crosshair pixels.
 */
export function layerRects(L, scale = 1, err = { fire: 0, move: 0 }) {
  const px = (v) => Math.max(0, Math.round(v * scale));
  const rects = [];
  const fade = L.fade ? Math.max(0, 1 - err.fire / 14) : 1;
  const add = (ln, isInner) => {
    if (!ln.show || ln.thickness <= 0) return;
    const spread = (ln.fire ? err.fire * ln.fireMul : 0) + (ln.move ? err.move * ln.moveMul : 0);
    const base = L.overrideOffset && ln.fire && err.fire > 0 ? Math.max(ln.offset, spread) : ln.offset + spread;
    const t = Math.max(1, px(ln.thickness)), off = px(base), h = px(ln.length), v = px(ln.unlinked ? ln.vlength : ln.length);
    const a = -Math.floor(t / 2), far = t % 2; // odd widths take the pixel right of / below centre
    const o = ln.opacity * (isInner ? 1 : fade);
    if (h > 0) rects.push({ x: -off - h, y: a, w: h, h: t, o }, { x: off + far, y: a, w: h, h: t, o });
    if (v > 0) rects.push({ x: a, y: -off - v, w: t, h: v, o: isInner ? ln.opacity * fade : o }, { x: a, y: off + far, w: t, h: v, o });
  };
  add(L.outer, false);
  add(L.inner, true);
  if (L.dot) {
    const t = Math.max(1, px(L.dotThickness));
    rects.push({ x: -Math.floor(t / 2), y: -Math.floor(t / 2), w: t, h: t, o: L.dotOpacity });
  }
  return rects;
}

export function drawLayer(ctx, cx, cy, L, scale = 1, err) {
  const rects = layerRects(L, scale, err);
  cx = Math.round(cx); cy = Math.round(cy);
  if (L.outline && L.outlineOpacity > 0) {
    const o = Math.max(1, Math.round(L.outlineThickness * scale));
    ctx.fillStyle = '#000'; ctx.globalAlpha = L.outlineOpacity;
    for (const r of rects) { // a frame around each bar, so it never tints a see-through bar
      ctx.fillRect(cx + r.x - o, cy + r.y - o, r.w + 2 * o, o);
      ctx.fillRect(cx + r.x - o, cy + r.y + r.h, r.w + 2 * o, o);
      ctx.fillRect(cx + r.x - o, cy + r.y, o, r.h);
      ctx.fillRect(cx + r.x + r.w, cy + r.y, o, r.h);
    }
  }
  ctx.fillStyle = layerColor(L);
  for (const r of rects) { ctx.globalAlpha = r.o; ctx.fillRect(cx + r.x, cy + r.y, r.w, r.h); }
  ctx.globalAlpha = 1;
}

export function drawSniperDot(ctx, cx, cy, S, scale = 1) {
  if (!S.dot || S.dotThickness <= 0) return;
  ctx.fillStyle = layerColor(S); ctx.globalAlpha = S.dotOpacity;
  ctx.beginPath(); ctx.arc(cx, cy, Math.max(0.75, S.dotThickness * 2 * scale), 0, 7); ctx.fill();
  ctx.globalAlpha = 1;
}
