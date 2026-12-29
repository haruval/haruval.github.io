// Rank maths for both benchmark families. Pure module.

/** Rank position of a score: 0 = unranked, 1.25 = a quarter of the way from rank 1 to rank 2. */
export function rankPos(score, t) {
  if (!(score > 0)) return 0;
  if (score < t[0]) return score / t[0];
  for (let i = 1; i < t.length; i++) if (score < t[i]) return i + (score - t[i - 1]) / (t[i] - t[i - 1]);
  return t.length;
}
export const rankIndex = (score, t) => { let i = 0; while (i < t.length && score >= t[i]) i++; return i; }; // 0 = unranked

/** How full each rank cell is, 0..1. */
export const cellFill = (score, t, i) => {
  const lo = i ? t[i - 1] : 0;
  return Math.max(0, Math.min(1, ((score || 0) - lo) / (t[i] - lo)));
};

/**
 * Voltaic scenario energy. Each rank is worth 100; the first rank of a tier starts at
 * `base` (Novice 100, Intermediate 500, Advanced 900) and scores between two
 * thresholds interpolate. Scores past the last threshold stay capped at that rank.
 */
export function vtEnergy(score, t, base) {
  if (!(score > 0)) return 0;
  if (score < t[0]) return (base * Math.round((score / t[0]) * 100)) / 100;
  for (let i = 1; i < t.length; i++) {
    if (score < t[i]) return base + (i - 1) * 100 + Math.round(((score - t[i - 1]) / (t[i] - t[i - 1])) * 100);
  }
  return base + (t.length - 1) * 100;
}

export const harmonicMean = (v) => (v.length && v.every((x) => x > 0) ? v.length / v.reduce((a, x) => a + 1 / x, 0) : 0);

/**
 * Evaluate a whole difficulty tier.
 * scoreOf(scenario) returns the best score or 0.
 */
export function evaluate(tier, calc, scoreOf) {
  const subs = [], all = [];
  for (const cat of tier.cats) for (const sub of cat.subs) {
    const rows = sub.rows.map((row) => {
      const score = scoreOf(row) || 0;
      const r = { row, score, pos: rankPos(score, row.t), rank: rankIndex(score, row.t) };
      if (calc === 'vt-energy') r.energy = vtEnergy(score, row.t, tier.base);
      all.push(r);
      return r;
    });
    subs.push({
      cat, sub, rows,
      pos: Math.max(...rows.map((r) => r.pos)),
      energy: calc === 'vt-energy' ? Math.max(...rows.map((r) => r.energy)) : undefined,
    });
  }
  const played = all.filter((r) => r.score > 0).length;
  const n = tier.ranks.length;
  const complete = Math.min(...all.map((r) => r.rank));
  const out = { subs, all, played, total: all.length };
  if (calc === 'vt-energy') {
    // Voltaic: harmonic mean of the best scenario in every subcategory
    out.energy = harmonicMean(subs.map((s) => s.energy));
    const steps = out.energy >= tier.base ? Math.floor((out.energy - tier.base) / 100) + 1 : 0;
    out.rank = Math.min(n, steps);
    const lo = out.rank ? tier.base + (out.rank - 1) * 100 : 0, hi = tier.base + out.rank * 100;
    out.progress = out.rank >= n ? 1 : Math.max(0, (out.energy - lo) / (hi - lo));
  } else {
    // "basic": weakest subcategory decides, judged on the best scenario in each
    out.rank = Math.floor(Math.min(...subs.map((s) => s.pos)) + 1e-9);
    out.progress = out.rank >= n ? 1 : subs.reduce((a, s) => a + Math.max(0, Math.min(1, s.pos - out.rank)), 0) / subs.length;
  }
  out.complete = out.rank > 0 && complete >= out.rank;
  return out;
}
