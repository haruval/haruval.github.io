// Menus. Plain template strings plus delegated events.
import { cmPer360, sensFromCm360, countsPer360, VFOV, HFOV } from './aim.js';
import { evaluate, cellFill, rankIndex, rankPos } from './ranks.js';
import { STYLE_RANKS } from './style.js';
import { CH_COLORS, DEFAULT_PROFILE, clone, parseCode, toCode, drawLayer, drawSniperDot, layerColor } from './crosshair.js';
import { BENCHMARKS, ROWS } from './data.js';
import { SPECIES_NAMES } from './critters.js';
import { hexRgb } from './mesh.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (v) => (v >= 1000 ? Math.round(v).toLocaleString('en-US') : String(Math.round(v * 100) / 100));
const lum = (hex) => { const [r, g, b] = hexRgb(hex); return 0.3 * r + 0.59 * g + 0.11 * b; };
// some ranks are very dark; lift them for text on black
const readable = (hex) => { const l = lum(hex); if (l > 0.42) return hex; const k = 0.42 / Math.max(l, 0.02), c = hexRgb(hex); return '#' + c.map((x) => Math.round(Math.min(1, x * 0.6 + 0.4 * Math.min(1, x * k) + 0.16) * 255).toString(16).padStart(2, '0')).join(''); };
const ICON = {
  play: '<svg width="16" height="18" viewBox="0 0 16 18"><path fill="currentColor" d="M1 0l14 9L1 18z"/></svg>',
  graph: '<svg width="18" height="18" viewBox="0 0 18 18"><path fill="currentColor" d="M1 11h3v6H1zM7 6h3v11H7zM13 1h3v16h-3z"/></svg>',
};

export class UI {
  constructor(app, el) {
    this.app = app; this.el = el; this.page = ''; this.mx = 0; this.my = 0; this.esc = esc; this.num = num;
    this.tab = 'primary'; this.bg = 0;
    addEventListener('mousemove', (e) => { this.mx = (e.clientX / innerWidth) * 2 - 1; this.my = (e.clientY / innerHeight) * 2 - 1; });
    for (const root of [el, document.getElementById('modal')]) {
      root.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) this.act(b.dataset.a, b.dataset, b); });
      root.addEventListener('input', (e) => this.onInput(e.target));
      root.addEventListener('change', (e) => this.onInput(e.target, true));
    }
    el.addEventListener('pointerover', (e) => { const b = e.target.closest('.btn, .card'); if (b && b !== this.hov) this.app.audio.ui(); this.hov = b; });
    document.getElementById('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') this.closeModal(); });
  }

  show(page) {
    const keep = page === this.page ? this.el.scrollTop : 0;
    this.page = page; this.el.innerHTML = this[page + 'Page'](); this.el.scrollTop = keep;
    if (page === 'crosshair') this.paintCross();
    if (page === 'options') this.sensInfo();
    if (page === 'title' || page === 'result' || page === 'pause') this.el.querySelector('.btn')?.focus({ preventScroll: true });
  }
  hide() { this.page = ''; this.el.innerHTML = ''; }
  refresh() { this.show(this.page); }
  toast(t) { const el = document.getElementById('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => el.classList.remove('on'), 2600); }
  modal(html) { const m = document.getElementById('modal'); m.innerHTML = `<div class="panel">${html}</div>`; m.hidden = false; }
  closeModal() { document.getElementById('modal').hidden = true; }

  get bench() { return BENCHMARKS.find((b) => b.id === this.app.settings.bench) || BENCHMARKS[0]; }
  get tier() { const b = this.bench; return b.tiers[Math.min(b.tiers.length - 1, this.app.settings.tier[b.id] || 0)]; }
  evalTier(b, t) { return evaluate(t, b.calc, (r) => this.app.store.best(r.id)); }
  rankTag(tier, i, cls = '') { return i > 0 ? `<span class="rk ${cls}" style="color:${readable(tier.ranks[i - 1][1])}">${tier.ranks[i - 1][0]}</span>` : `<span class="rk none ${cls}">--</span>`; }
  thumb(sp) { const s = this.app.settings; return this.app.engine.thumb(s.targetStyle === 'orb' ? 'orb' : sp, s.targetColor); }

  // ---------------------------------------------------------------- title
  titlePage() {
    return `<div class="title"><h1 class="logo">ULTRA<br><i>FANG</i></h1>
      <p class="creed">AIM IS DEAD.<br><b>FUR IS FUEL.</b><br>THE DEN IS FULL.</p>
      <nav class="menu"><button class="btn" data-a="go" data-p="play">Play</button><button class="btn" data-a="go" data-p="ranks">Ranks</button>
      <button class="btn" data-a="go" data-p="crosshair">Crosshair</button><button class="btn" data-a="range">Kennel</button><button class="btn" data-a="go" data-p="options">Options</button></nav>
      <p class="foot">Sens ${this.app.settings.sens} at ${this.app.settings.dpi} DPI, ${cmPer360(this.app.settings.sens, this.app.settings.dpi).toFixed(1)} cm/360. Same numbers as Valorant, set them in Options.</p></div>`;
  }

  top(title, extra = '') { return `<div class="bar"><button class="btn" data-a="back">&lt; Back</button><h2>${title}</h2>${extra}</div>`; }
  picker() {
    const b = this.bench, t = this.tier;
    return `<span class="seg">${BENCHMARKS.map((x) => `<button class="btn ${x === b ? 'on' : ''}" data-a="bench" data-v="${x.id}">${x.name}</button>`).join('')}</span>
      <span class="seg">${b.tiers.map((x, i) => `<button class="btn ${x === t ? 'on' : ''}" data-a="tier" data-v="${i}">${x.name}</button>`).join('')}</span>`;
  }

  // ---------------------------------------------------------------- level select
  playPage() {
    const t = this.tier, ev = this.evalTier(this.bench, t), app = this.app;
    return `<div class="page">${this.top('Play', this.picker() + `<span class="sp"></span>${this.rankTag(t, ev.rank)}<button class="btn red" data-a="runall">Run benchmark (${ev.total})</button>`)}
      ${t.cats.map((c) => `<section class="panel layer" style="--c:${readable(c.color)}"><h3>${c.name}<small>${c.subs.map((s) => s.name + (s.note ? ` (${s.note})` : '')).join(' / ')}</small></h3>
        <div class="cards">${c.subs.flatMap((s) => s.rows.map((r) => {
          const best = app.store.best(r.id);
          return `<button class="card" data-a="play" data-id="${r.id}"><span class="art" style="--c:${s.color}"><img alt="" src="${this.thumb(r.sp)}"></span>
            <span class="nm">${esc(r.short || r.n)}</span><span class="ft"><span>${best ? num(best) : 'no record'}</span>${this.rankTag(t, rankIndex(best, r.t))}</span></button>`;
        })).join('')}</div></section>`).join('')}</div>`;
  }

  // ---------------------------------------------------------------- ranks
  ranksPage() {
    const b = this.bench, t = this.tier, ev = this.evalTier(b, t), app = this.app, cs = `style="grid-template-columns:repeat(${t.ranks.length},1fr);grid-auto-flow:row"`;
    const rc = ev.rank ? readable(t.ranks[ev.rank - 1][1]) : '#8d7a80';
    const vt = b.calc === 'vt-energy', pct = (x) => Math.floor(x * 100 + 1e-6), ink = (h) => (lum(h) > 0.45 ? ' dark' : '');
    let k = 0;
    const body = t.cats.map((c) => `<div class="rcat"><div class="vlab${ink(c.color)}" style="--c:${c.color}">${c.name}</div><div>${c.subs.map((s) => {
      const S = ev.subs[k++];
      return `<div class="rsub"><div class="vlab${ink(s.color)}" style="--c:${s.color}" title="${s.name}${s.note ? ': ' + s.note : ''}">${s.name}</div><div>${S.rows.map(({ row, score, rank, pos, energy }) => {
        const col = rank ? t.ranks[rank - 1][1] : '#1a0d11';
        return `<div class="rrow" style="--rc:${col}"><div class="nm">${esc(row.n)}</div>
          <div class="ic"><button data-a="graph" data-id="${row.id}" title="Run history" aria-label="Run history">${ICON.graph}</button><button data-a="play" data-id="${row.id}" title="Play" aria-label="Play ${esc(row.n)}">${ICON.play}</button></div>
          <div class="sc">${score ? `<span style="color:${rank ? readable(col) : '#fff'}">${num(score)}</span><small${vt ? ' title="Energy"' : ''}>${vt ? Math.round(energy) : (rank >= t.ranks.length ? 100 : pct(pos - Math.floor(pos))) + '%'}</small>` : '<small>--</small>'}</div>
          <div class="cells" ${cs}>${row.t.map((v, i) => `<div class="cell"><i style="--c:${t.ranks[i][1]};--f:${cellFill(score, row.t, i).toFixed(3)}"></i><b>${num(v)}</b></div>`).join('')}</div></div>`;
      }).join('')}</div></div>`;
    }).join('')}</div></div>`).join('');
    const stat = b.calc === 'vt-energy'
      ? `<span>${Math.round(ev.energy)} energy</span>` : '';
    return `<div class="page">${this.top('Ranks', this.picker())}
      <div class="panel rhead"><img alt="" src="${this.thumb('fox')}"><input class="who" type="text" maxlength="18" value="${esc(app.settings.name)}" data-s="name" aria-label="Player name">
        <div class="mid"><span>${b.name} ${t.name}</span><span class="big" style="color:${rc}">${ev.rank ? t.ranks[ev.rank - 1][0] + (ev.complete ? ' Complete' : '') : 'Unranked'}</span><span title="Progress to the next rank">+${pct(ev.progress)}%</span>${stat}</div>
        <span class="chip" title="${b.calc === 'vt-energy' ? 'Harmonic mean of your best scenario energy in each subcategory' : 'Weakest subcategory, judged on your best scenario in each'}">rank calculation: ${b.calc}</span><button class="btn sm" data-a="copy">Copy scores</button></div>
      <div class="gridwrap"><div class="rgrid"><div class="rr hd"><div></div><div></div><div>Scenario <small style="color:var(--mute)">${ev.played}/${ev.total}</small></div><div></div><div style="text-align:right;padding-right:14px">Score${vt ? ' <small style="color:var(--mute)">energy</small>' : ''}</div>
        <div class="cells" ${cs}>${t.ranks.map((r) => `<div style="color:${readable(r[1])}">${r[0]}</div>`).join('')}</div></div>${body}</div></div>
      <p class="foot" style="max-width:100ch">Rank thresholds are the real ones. The scenarios are recreations built for the browser, so treat a rank here as a close estimate of your KovaaK's rank, not a replacement for it.</p></div>`;
  }

  graph(id) {
    const row = ROWS[id], h = this.app.store.history[id] || [], best = this.app.store.best(id), t = row.t, ranks = row.tier.ranks;
    const W = 800, H = 290, L = 58, R = 104, T = 14, B = 26;
    let body = '<p>No runs yet. Go make a mess.</p>';
    if (h.length) {
      const vals = h.map((x) => x[0]);
      let lo = Math.min(...vals), hi = Math.max(...vals);
      const up = t.find((v) => v > hi); if (up) hi = up; const dn = [...t].reverse().find((v) => v < lo); lo = dn ?? lo * 0.8;
      if (hi - lo < 1e-6) { lo *= 0.9; hi = hi * 1.1 + 1; } const pad = (hi - lo) * 0.06; lo -= pad; hi += pad;
      const X = (i) => (h.length === 1 ? (L + W - R) / 2 : L + (i / (h.length - 1)) * (W - L - R)), Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
      const refs = t.map((v, i) => [v, i]).filter(([v]) => v >= lo && v <= hi);
      let lastY = 1e9;
      const labels = refs.map(([v, i]) => { const y = Y(v), show = lastY - y > 17; if (show) lastY = y; return `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="${readable(ranks[i][1])}" stroke-width="1" opacity=".5"/>${show ? `<rect x="${W - R + 6}" y="${y - 5}" width="9" height="9" fill="${ranks[i][1]}"/><text x="${W - R + 20}" y="${y + 5}">${ranks[i][0]}</text><text x="${L - 8}" y="${y + 5}" text-anchor="end">${num(v)}</text>` : ''}`; }).join('');
      const bi = vals.indexOf(Math.max(...vals)), li = vals.length - 1;
      const dot = (i, r) => `<circle cx="${X(i)}" cy="${Y(vals[i])}" r="${r}" fill="#ffd23f" stroke="#0a0406" stroke-width="2"/>`;
      body = `<div class="chart" data-id="${id}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Score over the last ${h.length} runs, best ${num(Math.max(...vals))}">${labels}
        <polyline fill="none" stroke="#ffd23f" stroke-width="2" vector-effect="non-scaling-stroke" points="${vals.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}"/>${dot(li, 5)}${bi !== li ? dot(bi, 5) : ''}
        <line id="g-x" y1="${T}" y2="${H - B}" stroke="#fff" stroke-width="1" visibility="hidden"/><text x="${L}" y="${H - 6}">${h.length > 1 ? 'oldest' : ''}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">latest</text></svg><div class="tip" hidden></div></div>`;
    }
    this.modal(`<div class="bar" style="margin:0 0 8px"><h3 style="font-size:36px">${esc(row.n)}</h3><span class="sp"></span><button class="btn sm" data-a="close">Close</button></div>
      <p style="margin:0 0 8px;color:var(--dim)">Best ${best ? num(best) : '--'}, last ${h.length} runs</p>${body}<div class="row" style="margin-top:12px"><button class="btn" data-a="play" data-id="${id}">Play</button></div>`);
    const ch = document.querySelector('#modal .chart');
    if (ch) {
      const tip = ch.querySelector('.tip'), xl = ch.querySelector('#g-x');
      ch.addEventListener('pointermove', (e) => {
        const r = ch.getBoundingClientRect(), fx = ((e.clientX - r.left) / r.width) * W;
        const i = h.length === 1 ? 0 : Math.max(0, Math.min(h.length - 1, Math.round(((fx - L) / (W - L - R)) * (h.length - 1)))), x = h.length === 1 ? (L + W - R) / 2 : L + (i / (h.length - 1)) * (W - L - R);
        xl.setAttribute('x1', x); xl.setAttribute('x2', x); xl.setAttribute('visibility', 'visible');
        tip.hidden = false; tip.textContent = `${num(h[i][0])}, ${Math.round(h[i][1] * 100)}% acc, ${new Date(h[i][2]).toLocaleDateString()}`;
        tip.style.left = Math.min(r.width - tip.offsetWidth, Math.max(0, (x / W) * r.width + 10)) + 'px'; tip.style.top = '8px';
      });
      ch.addEventListener('pointerleave', () => { tip.hidden = true; xl.setAttribute('visibility', 'hidden'); });
    }
  }

  // ---------------------------------------------------------------- results
  resultPage() {
    const r = this.app.result, row = r.row, t = row.tier, app = this.app, up = r.score > r.prev, next = row.t[r.rank];
    const rc = r.rank ? readable(t.ranks[r.rank - 1][1]) : '#b3a4a8', sr = STYLE_RANKS[r.peak];
    const q = app.queue, qi = q ? q.indexOf(row.id) : -1, dur = row.spec.time || 60;
    const L = (a, b, c = '#fff') => `<div class="line"><span>${a}</span><b style="color:${c}">${b}</b></div>`;
    return `<div class="center"><div class="res"><div class="panel"><h2>${esc(row.n)}</h2>
        ${L('Score', num(r.score), '#ffd23f')}${L('Best', r.prev || up ? `${num(Math.max(r.prev, r.score))}${up ? ` <small style="color:#38e07a">+${num(r.score - r.prev)}</small>` : ''}` : '--')}
        ${L('Accuracy', (r.acc * 100).toFixed(1) + '%')}${r.mode === 'track' ? '' : L('Kills', `${r.stats.kills} <small>${(r.stats.kills / dur).toFixed(2)}/s</small>`)}
        ${L('Peak style', sr ? sr[0] + sr[1] : 'NONE', sr ? sr[2] : '#8d7a80')}${L('Next rank', next ? `${t.ranks[r.rank][0]} in ${num(next - r.score)}` : 'NOTHING LEFT')}
        <div class="row" style="margin-top:16px">${q ? `<button class="btn red" data-a="next">${qi + 1 < q.length ? `Next (${qi + 2}/${q.length})` : 'See ranks'} <kbd>Enter</kbd></button>` : ''}
          <button class="btn" data-a="again">Again <kbd>R</kbd></button><button class="btn" data-a="graph" data-id="${row.id}">History</button><button class="btn" data-a="leave">Leave <kbd>Esc</kbd></button></div></div>
      <div class="panel final" style="--c:${rc}"><div><p style="margin:0;color:var(--dim)">${up && r.rank > r.prevRank ? 'NEW RANK' : 'RANK'}</p><img alt="" src="${this.thumb(row.sp)}"><div class="w">${r.rank ? t.ranks[r.rank - 1][0] : 'Unranked'}</div>
        <p style="color:var(--dim)">${up ? 'PERSONAL BEST' : `${num(r.prev - r.score)} off your best`}</p></div></div></div></div>`;
  }
  pausePage() {
    return `<div class="center"><div class="panel pause"><h2>PAUSED</h2><button class="btn big" data-a="resume">Resume</button><button class="btn big" data-a="again">Restart</button>
      ${this.app.queue ? '<button class="btn big" data-a="skip">Skip scenario</button>' : ''}<button class="btn big red" data-a="leave">Leave</button></div></div>`;
  }

  // ---------------------------------------------------------------- controls
  tog(k, v, on = 'On', off = 'Off') { return `<span class="tog"><button data-a="tog" data-k="${k}" data-v="1" class="${v ? 'on' : ''}">${on}</button><button data-a="tog" data-k="${k}" data-v="0" class="${v ? '' : 'on'}">${off}</button></span>`; }
  sl(k, v, lo, hi, st) { return `<span class="sl"><input type="range" data-s="${k}" min="${lo}" max="${hi}" step="${st}" value="${v}" aria-label="${k}"><input type="number" data-s="${k}" min="${lo}" max="${hi}" step="${st}" value="${v}" aria-label="${k} value"></span>`; }
  sel(k, v, opts) { return `<select data-s="${k}">${opts.map(([a, b]) => `<option value="${a}" ${String(a) === String(v) ? 'selected' : ''}>${b}</option>`).join('')}</select>`; }
  o(label, ctl, hint = '') { return `<div class="o"><span>${label}${hint ? `<small>${hint}</small>` : ''}</span>${ctl}</div>`; }

  // ---------------------------------------------------------------- options
  optionsPage() {
    const s = this.app.settings, raw = this.app.input.raw, st = this.app.store;
    return `<div class="page">${this.top('Options')}<div class="cols"><div>
      <section class="panel opts"><h3>Mouse</h3>
        ${this.o('Sensitivity: Aim', this.sl('sens', s.sens, 0.05, 2, 0.001), 'The number from Valorant, unchanged')}
        ${this.o('Mouse DPI', this.sl('dpi', s.dpi, 100, 6400, 50), 'Only used for the distances below')}
        ${this.o('Invert mouse', this.tog('invertY', s.invertY))}
        <div class="stat" id="sensinfo"></div>
        ${raw === true ? '<p class="note ok">Raw input is on: one mouse count here is one mouse count in Valorant.</p>'
          : raw === false ? '<p class="note bad">This browser has no raw mouse input, so your OS pointer speed and acceleration leak in. Use Chrome or Edge, or set Windows pointer speed to 6/11 with "Enhance pointer precision" off.</p>'
            : '<p class="note">Raw input is checked the first time you enter a scenario.</p>'}
        <div class="row"><button class="btn" data-a="range">Check it in the Kennel</button></div></section>
      <section class="panel opts" style="margin-top:16px"><h3>Sound</h3>
        ${this.o('Master', this.sl('volMaster', s.volMaster, 0, 1, 0.05))}${this.o('Effects', this.sl('volSfx', s.volSfx, 0, 1, 0.05))}${this.o('Breakbeat', this.sl('volMusic', s.volMusic, 0, 1, 0.05), 'Gets angrier with your style rank')}</section>
      <section class="panel opts" style="margin-top:16px"><h3>Save data</h3><p style="color:var(--dim);margin:0 0 10px">${st.cookiesOk ? 'Scores are saved in cookies on this browser.' : 'Cookies are blocked here, so scores are falling back to local storage.'} ${Object.keys(st.scores).length} scenario records, ${st.runs} runs logged.</p>
        <div class="row"><button class="btn" data-a="export">Export</button><button class="btn" data-a="import">Import</button><button class="btn red" data-a="wipe">Wipe scores</button></div></section></div>
      <div><section class="panel opts"><h3>Picture</h3>
        ${this.o('Field of view', this.sel('aspect', s.aspect, [['exact', '16:9, Valorant exact'], ['fill', 'Fill window']]), `${HFOV}° horizontal, ${VFOV.toFixed(2)}° vertical`)}
        ${this.o('Go fullscreen on play', this.tog('fullscreen', s.fullscreen))}
        ${this.o('Pixel crunch', this.sl('pixelSize', s.pixelSize, 1, 6, 1), 'Arena only. Targets are always sharp')}
        ${this.o('Vertex wobble', this.tog('jitter', s.jitter))}
        ${this.o('Arena brightness', this.sl('backdrop', s.backdrop, 0.15, 1.2, 0.05))}
        ${this.o('Render scale', this.sl('renderScale', s.renderScale, 0.5, 2, 0.25))}
        ${this.o('Low latency canvas', this.tog('lowLatency', s.lowLatency), 'Reload to apply. Can tear')}
        ${this.o('Show FPS', this.tog('fps', s.fps))}</section>
      <section class="panel opts" style="margin-top:16px"><h3>Targets and gore</h3>
        ${this.o('Heads', this.sel('targetStyle', s.targetStyle, [['critter', 'Critters'], ['orb', 'Plain orbs']]), 'The skull is the exact hitbox. Ears do not count')}
        ${this.o('Target colour', `<input type="color" data-s="targetColor" value="${s.targetColor}">`)}
        ${this.o('On kill', this.sel('gore', s.gore, [['gore', 'Gore'], ['fluff', 'Fluff only'], ['off', 'Nothing']]))}
        ${this.o('Paw', this.sel('viewmodel', s.viewmodel, [['right', 'Right'], ['left', 'Left'], ['off', 'Hidden']]))}
        ${this.o('Style meter', this.tog('styleMeter', s.styleMeter))}</section></div></div></div>`;
  }
  sensInfo() {
    const s = this.app.settings, el = document.getElementById('sensinfo'); if (!el) return;
    const cm = cmPer360(s.sens, s.dpi);
    el.innerHTML = `<div>cm/360<b>${cm.toFixed(2)}</b></div><div>in/360<b>${(cm / 2.54).toFixed(2)}</b></div><div>eDPI<b>${Math.round(s.sens * s.dpi * 10) / 10}</b></div><div>counts/360<b>${Math.round(countsPer360(s.sens))}</b></div>`;
  }

  // ---------------------------------------------------------------- crosshair editor
  crosshairPage() {
    const X = this.app.crosshairs, P = this.app.crosshair, tab = this.tab;
    const lineSet = (k, name, L, maxL, maxO) => `<h4>${name}</h4>${this.o(`Show ${name}`, this.tog(k + '.show', L.show))}${L.show ? `
      ${this.o(`${name.slice(0, -1)} Opacity`, this.sl(k + '.opacity', L.opacity, 0, 1, 0.01))}
      ${this.o(`${name.slice(0, -1)} Length`, `<span class="link"><span>${this.sl(k + '.length', L.length, 0, maxL, 1)}${L.unlinked ? this.sl(k + '.vlength', L.vlength, 0, maxL, 1) : ''}</span><button data-a="unlink" data-k="${k}" class="${L.unlinked ? '' : 'on'}" title="Link horizontal and vertical length" aria-pressed="${!L.unlinked}">${L.unlinked ? '/' : '='}</button></span>`, L.unlinked ? 'Horizontal, then vertical' : '')}
      ${this.o(`${name.slice(0, -1)} Thickness`, this.sl(k + '.thickness', L.thickness, 0, 10, 1))}
      ${this.o(`${name.slice(0, -1)} Offset`, this.sl(k + '.offset', L.offset, 0, maxO, 1))}
      ${this.o('Movement Error', this.tog(k + '.move', L.move))}${L.move ? this.o('Movement Error Multiplier', this.sl(k + '.moveMul', L.moveMul, 0, 3, 0.1)) : ''}
      ${this.o('Firing Error', this.tog(k + '.fire', L.fire))}${L.fire ? this.o('Firing Error Multiplier', this.sl(k + '.fireMul', L.fireMul, 0, 3, 0.1)) : ''}` : ''}`;
    const color = (k, L) => this.o('Crosshair Color', `<span><span class="sw">${CH_COLORS.map(([n, c], i) => `<button data-a="col" data-k="${k}" data-v="${i}" title="${n}" aria-label="${n}" class="${L.color === i ? 'on' : ''}" style="background:${c}"></button>`).join('')}<button data-a="col" data-k="${k}" data-v="8" title="Custom" aria-label="Custom" class="${L.color === 8 ? 'on' : ''}" style="background:conic-gradient(red,#ff0,#0f0,#0ff,#00f,#f0f,red)"></button></span>${L.color === 8 ? `<input type="color" data-c="${k}.custom" value="${L.custom}">` : ''}</span>`);
    const layer = (k, L) => `<h4>Crosshair</h4>${color(k, L)}
      ${this.o('Outlines', this.tog(k + '.outline', L.outline))}${L.outline ? this.o('Outline Opacity', this.sl(k + '.outlineOpacity', L.outlineOpacity, 0, 1, 0.01)) + this.o('Outline Thickness', this.sl(k + '.outlineThickness', L.outlineThickness, 1, 6, 1)) : ''}
      ${this.o('Center Dot', this.tog(k + '.dot', L.dot))}${L.dot ? this.o('Center Dot Opacity', this.sl(k + '.dotOpacity', L.dotOpacity, 0, 1, 0.01)) + this.o('Center Dot Thickness', this.sl(k + '.dotThickness', L.dotThickness, 1, 6, 1)) : ''}
      ${this.o('Override Firing Error Offset With Crosshair Offset', this.tog(k + '.overrideOffset', L.overrideOffset))}
      ${lineSet(k + '.inner', 'Inner Lines', L.inner, 20, 20)}${lineSet(k + '.outer', 'Outer Lines', L.outer, 10, 40)}`;
    const body = tab === 'general' ? `<h4>General</h4>
        ${this.o('Profile name', `<input type="text" maxlength="28" data-c="name" value="${esc(P.name)}">`)}
        ${this.o('Override All Primary Crosshairs With My Primary Crosshair', this.tog('c:sameColor', P.sameColor))}
        ${this.o("Show Spectated Player's Crosshair", this.tog('c:primary.spectated', P.primary.spectated))}
        ${this.o('Fade Crosshair With Firing Error', this.tog('c:primary.fade', P.primary.fade))}
        ${this.o('Copy Primary Crosshair for ADS', this.tog('c:adsPrimary', P.adsPrimary))}
        ${this.o('Use Advanced Options', this.tog('c:advanced', P.advanced))}`
      : tab === 'primary' ? layer('primary', P.primary)
        : tab === 'ads' ? (P.adsPrimary ? `<p>ADS is using your primary crosshair.</p><button class="btn" data-a="tog" data-k="c:adsPrimary" data-v="0">Give ADS its own</button>` : layer('ads', P.ads))
          : `<h4>Sniper Scope</h4>${this.o('Center Dot', this.tog('sniper.dot', P.sniper.dot))}${P.sniper.dot ? color('sniper', P.sniper) + this.o('Center Dot Opacity', this.sl('sniper.dotOpacity', P.sniper.dotOpacity, 0, 1, 0.01)) + this.o('Center Dot Thickness', this.sl('sniper.dotThickness', P.sniper.dotThickness, 0, 4, 0.01)) : ''}`;
    const fixed = body.replace(/data-k="(?!c:)(primary|ads|sniper)([^"]*)"/g, 'data-k="c:$1$2"').replace(/data-s="(primary|ads|sniper)/g, 'data-c="$1');
    return `<div class="page">${this.top('Crosshair')}<div class="cols">
      <section class="panel opts"><div class="preview" id="xprev"><canvas></canvas></div>
        <div class="row"><button class="btn sm" data-a="xbg">Background</button><button class="btn sm" data-a="xfire">Fire</button></div>
        <h4>Crosshair profile</h4>
        <div class="row" style="margin-bottom:10px"><select data-x="cur" style="flex:1;min-width:200px">${X.list.map((p, i) => `<option value="${i}" ${i === X.cur ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
          <button class="btn sm" data-a="xnew">New</button><button class="btn sm" data-a="xdup">Duplicate</button><button class="btn sm red" data-a="xdel" ${X.list.length < 2 ? 'disabled' : ''}>Delete</button><button class="btn sm" data-a="xreset">Reset</button></div>
        <h4>Profile code</h4><textarea id="xcode" rows="3" spellcheck="false" style="resize:vertical;overflow-wrap:anywhere">${esc(toCode(P))}</textarea>
        <div class="row" style="margin-top:8px"><button class="btn" data-a="xcopy">Copy code</button><button class="btn" data-a="xload">Import code</button></div>
        <p style="color:var(--mute)">Codes work both ways with Valorant. The trainer is hipfire only, so it draws the Primary tab. ADS and Sniper Scope are kept for when you export.</p></section>
      <section class="panel opts"><div class="tabs">${[['general', 'General'], ['primary', 'Primary'], ['ads', 'Aim Down Sights'], ['sniper', 'Sniper Scope']].map(([k, n]) => `<button data-a="xtab" data-v="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${fixed}</section></div></div>`;
  }
  paintCross() {
    const box = document.getElementById('xprev'); if (!box) return;
    const BG = ['linear-gradient(#8fb6c9 0 38%,#c9b591 38% 62%,#8a7350 62%)', 'linear-gradient(#3a0a12 0 45%,#1d0d14 45%)', 'linear-gradient(#e9edf0 0 50%,#b8c4cc 50%)', 'linear-gradient(#3c5a34 0 45%,#5d7a45 45%)'];
    box.style.background = BG[this.bg % BG.length];
    const c = box.firstElementChild, d = devicePixelRatio || 1, r = box.getBoundingClientRect(); c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    const g = c.getContext('2d'), P = this.app.crosshair, k = Math.max(1, Math.round((innerHeight * d) / 1080 * 2) / 2);
    if (this.tab === 'sniper') { // scope picture
      g.fillStyle = '#000c'; g.fillRect(0, 0, c.width, c.height); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(c.width / 2, c.height / 2, c.height * 0.46, 0, 7); g.fill(); g.restore();
      g.fillStyle = '#000'; g.fillRect(c.width / 2 - c.height * 0.46, c.height / 2, c.height * 0.92, d); g.fillRect(c.width / 2, c.height * 0.04, d, c.height * 0.92);
      drawSniperDot(g, c.width / 2, c.height / 2, P.sniper, k); return;
    }
    const L = this.tab === 'ads' && !P.adsPrimary ? P.ads : P.primary;
    drawLayer(g, c.width / 2, c.height / 2, L, k, { fire: this.pe || 0, move: 0 });
    // 4x inset, so single-pixel changes are visible
    const z = Math.round(150 * d), x0 = c.width - z - Math.round(10 * d), y0 = Math.round(10 * d);
    g.save(); g.beginPath(); g.rect(x0, y0, z, z); g.clip(); g.fillStyle = '#0007'; g.fillRect(x0, y0, z, z);
    drawLayer(g, x0 + z / 2, y0 + z / 2, L, k * 4, { fire: this.pe || 0, move: 0 }); g.restore();
    g.strokeStyle = '#fff'; g.lineWidth = 2 * d; g.strokeRect(x0, y0, z, z);
  }
  fireDemo() { this.pe = 9; const t0 = performance.now(); const f = (t) => { this.pe = Math.max(0, 9 - (t - t0) / 45); this.paintCross(); if (this.pe > 0 && this.page === 'crosshair') requestAnimationFrame(f); }; requestAnimationFrame(f); }

  setPath(path, v) { const P = this.app.crosshair, ks = path.split('.'); let o = P; while (ks.length > 1) o = o[ks.shift()]; o[ks[0]] = v; for (const L of [P.primary, P.ads]) for (const n of [L.inner, L.outer]) if (!n.unlinked) n.vlength = n.length; }

  // ---------------------------------------------------------------- events
  onInput(t, commit) {
    const app = this.app, s = app.settings;
    if (t.dataset.s) {
      const k = t.dataset.s; let v = t.value;
      if (t.type === 'range' || t.type === 'number') { v = parseFloat(v); if (!Number.isFinite(v)) return; const lo = k === 'sens' ? 0.001 : +t.min, hi = k === 'sens' ? 10 : k === 'dpi' ? 32000 : +t.max; const cl = Math.min(hi, Math.max(lo, v)); if (cl !== v && !commit) return; v = cl; }
      s[k] = v; app.save();
      for (const o of this.el.querySelectorAll(`[data-s="${k}"]`)) if (o !== t || commit) o.value = v;
      if (k === 'sens' || k === 'dpi') this.sensInfo();
      if (k.startsWith('vol')) app.audio.levels();
      if (['aspect', 'pixelSize', 'renderScale'].includes(k)) app.layout();
      if (commit && k === 'volSfx') { app.audio.unlock(); app.audio.kill(4); }
    } else if (t.dataset.c) {
      const k = t.dataset.c; let v = t.value;
      if (t.type === 'range' || t.type === 'number') { v = parseFloat(v); if (!Number.isFinite(v)) return; v = Math.min(+t.max, Math.max(+t.min, v)); }
      if (k === 'name' && !v.trim()) return;
      this.setPath(k, v);
      for (const o of this.el.querySelectorAll(`[data-c="${k}"]`)) if (o !== t || commit) o.value = v;
      this.crossChanged(k === 'name' && commit);
    } else if (t.dataset.x === 'cur' && commit) { app.crosshairs.cur = +t.value; this.crossChanged(true); }
  }
  crossChanged(redraw) {
    this.app.saveCrosshairs();
    if (redraw) return this.refresh();
    const ta = document.getElementById('xcode'); if (ta) ta.value = toCode(this.app.crosshair);
    this.paintCross();
  }
  download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  async copy(text, ok) { try { await navigator.clipboard.writeText(text); this.toast(ok); } catch { this.modal(`<h3 style="font-size:36px">Copy this</h3><textarea rows="8">${esc(text)}</textarea><div class="row" style="margin-top:10px"><button class="btn" data-a="close">Close</button></div>`); } }

  act(a, d) {
    const app = this.app, s = app.settings, X = app.crosshairs;
    app.audio.unlock(); if (a !== 'tog') app.audio.click();
    switch (a) {
      case 'go': return this.show(d.p);
      case 'back': return this.show('title');
      case 'bench': s.bench = d.v; app.save(); return this.refresh();
      case 'tier': s.tier[this.bench.id] = +d.v; app.save(); return this.refresh();
      case 'play': this.closeModal(); return app.start(d.id);
      case 'runall': { const ids = this.tier.cats.flatMap((c) => c.subs.flatMap((u) => u.rows.map((r) => r.id))); return app.start(ids[0], ids); }
      case 'range': return app.startRange();
      case 'graph': return this.graph(d.id);
      case 'close': return this.closeModal();
      case 'again': return app.restart();
      case 'next': case 'skip': return app.next();
      case 'resume': return app.resume();
      case 'leave': return app.quit(app.row ? (app.queue ? 'ranks' : 'play') : 'title');
      case 'copy': { const rows = this.tier.cats.flatMap((c) => c.subs.flatMap((u) => u.rows)); return this.copy(rows.map((r) => `${r.n}\t${app.store.best(r.id) || ''}`).join('\n'), 'Scores copied'); }
      case 'tog': {
        const v = d.v === '1';
        if (d.k.startsWith('c:')) { this.setPath(d.k.slice(2), v); if (d.k === 'c:adsPrimary' && !v) app.crosshair.ads = clone(app.crosshair.primary); if (d.k === 'c:adsPrimary' || d.k.endsWith('spectated')) { /* stored for export only */ } return this.crossChanged(true); }
        s[d.k] = v; app.save(); app.layout(); return this.refresh();
      }
      case 'unlink': { const k = d.k.replace(/^c:/, '').split('.'); const L = app.crosshair[k[0]][k[1]]; L.unlinked = !L.unlinked; if (!L.unlinked) L.vlength = L.length; return this.crossChanged(true); }
      case 'col': app.crosshair[d.k.replace(/^c:/, '')].color = +d.v; return this.crossChanged(true);
      case 'xtab': this.tab = d.v; return this.refresh();
      case 'xbg': this.bg++; return this.paintCross();
      case 'xfire': return this.fireDemo();
      case 'xnew': X.list.push({ ...clone(DEFAULT_PROFILE), name: `Crosshair Profile ${X.list.length + 1}` }); X.cur = X.list.length - 1; return this.crossChanged(true);
      case 'xdup': X.list.push({ ...clone(app.crosshair), name: app.crosshair.name + ' copy' }); X.cur = X.list.length - 1; return this.crossChanged(true);
      case 'xdel': X.list.splice(X.cur, 1); X.cur = Math.max(0, X.cur - 1); return this.crossChanged(true);
      case 'xreset': X.list[X.cur] = { ...clone(DEFAULT_PROFILE), name: app.crosshair.name }; return this.crossChanged(true);
      case 'xcopy': return this.copy(toCode(app.crosshair), 'Code copied');
      case 'xload': { const p = parseCode(document.getElementById('xcode').value); if (!p) return this.toast('That is not a Valorant crosshair code'); X.list[X.cur] = { ...p, name: app.crosshair.name }; this.crossChanged(true); return this.toast('Crosshair imported'); }
      case 'export': return this.download('ultrafang-save.json', app.store.export());
      case 'import': { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = async () => { try { app.store.import(await f.files[0].text()); this.refresh(); this.toast('Save imported'); } catch { this.toast('That file is not an ULTRAFANG save'); } }; return f.click(); }
      case 'wipe': return this.modal('<h3 style="font-size:40px">Wipe every score?</h3><p>All records and run history on this browser go. Export first if you might want them back.</p><div class="row"><button class="btn red" data-a="wipe2">Wipe them</button><button class="btn" data-a="close">Keep them</button></div>');
      case 'wipe2': app.store.wipe(); this.closeModal(); this.refresh(); return this.toast('Scores wiped');
    }
  }

  onKey(k, e) {
    const m = document.getElementById('modal');
    if (k === 'escape') { if (!m.hidden) return this.closeModal(); if (this.page === 'result') return this.act('leave', {}); if (this.page === 'pause') return this.app.resume(); if (this.page && this.page !== 'title') return this.show('title'); return; }
    if (!m.hidden) return;
    if (this.page === 'result') {
      if (k === 'r' || (k === ' ' && !e.target.closest?.('.btn'))) { e.preventDefault(); this.act('again', {}); }
      else if ((k === 'enter' || k === 'n') && this.app.queue) { e.preventDefault(); this.act('next', {}); }
    } else if (this.page === 'pause' && k === 'r') this.act('again', {});
  }
}
