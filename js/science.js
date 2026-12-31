/* The training engine. No screen code in here, so tests/engine.js can run it on its own.
   Numbers marked with a reference key come from data/refs.json. */
(function (root) {
'use strict';
const S = {};
const KG = 0.45359237;
S.toKg = (w, u) => (u === 'lb' ? w * KG : w);
S.fromKg = (w, u) => (u === 'lb' ? w / KG : w);
S.conv = (w, from, to) => (from === to || w == null ? w : S.fromKg(S.toKg(w, from), to));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
S.clamp = clamp;

/* Mean reps to failure at each % of one-rep max [nuzzo24] */
const TABLES = {
  gen: [[1, 100], [3.28, 95], [4.94, 90], [7.15, 85], [9.75, 80], [12.37, 75], [14.80, 70], [17.11, 65], [19.53, 60], [22.43, 55], [25.99, 50], [30.37, 45], [35.75, 40], [42.37, 35], [50.50, 30]],
  bench: [[1, 100], [2.59, 95], [4.11, 90], [6.23, 85], [8.82, 80], [11.51, 75], [14.08, 70], [16.59, 65], [19.34, 60], [22.79, 55], [27.25, 50], [33.01, 45], [40.45, 40], [50.10, 35]],
  legpress: [[1, 100], [7.04, 95], [8.69, 90], [10.69, 85], [13.05, 80], [15.79, 75], [18.96, 70], [22.59, 65], [26.74, 60], [31.47, 55], [36.86, 50], [42.96, 45], [49.87, 40], [57.67, 35]]
};
S.TABLES = TABLES;
S.modelFor = ex => (!ex ? 'gen' : ['bench', 'incline', 'decline'].includes(ex.fam) ? 'bench' : ex.fam === 'legpress' ? 'legpress' : 'gen');
S.pctFor = (reps, model) => {
  const t = TABLES[model] || TABLES.gen;
  if (reps <= 1) return 100;
  for (let i = 1; i < t.length; i++) if (reps <= t[i][0]) { const [r0, p0] = t[i - 1], [r1, p1] = t[i]; return p0 + (p1 - p0) * (reps - r0) / (r1 - r0); }
  return t[t.length - 1][1];
};
S.repsAt = (pct, model) => {
  const t = TABLES[model] || TABLES.gen;
  if (pct >= 100) return 1;
  for (let i = 1; i < t.length; i++) if (pct >= t[i][1]) { const [r0, p0] = t[i - 1], [r1, p1] = t[i]; return r0 + (r1 - r0) * (pct - p0) / (p1 - p0); }
  return t[t.length - 1][0];
};
S.FORMULAS = {
  nuzzo: ['Nuzzo 2024 tables', (w, r, m) => w / (S.pctFor(r, m) / 100)],
  epley: ['Epley', (w, r) => (r <= 1 ? w : w * (1 + r / 30))],
  brzycki: ['Brzycki', (w, r) => (r <= 1 ? w : w * 36 / (37 - Math.min(r, 30)))],
  lombardi: ['Lombardi', (w, r) => w * Math.pow(Math.max(r, 1), 0.10)],
  oconner: ['O’Conner', (w, r) => (r <= 1 ? w : w * (1 + 0.025 * r))]
};
/* reps + reps in reserve = reps to failure. Unknown RIR is treated as 0, which keeps the estimate on the low side. */
S.e1rm = (w, reps, rir, formula, model) => {
  if (!(w > 0) || !(reps > 0)) return null;
  const f = S.FORMULAS[formula] || S.FORMULAS.nuzzo;
  return f[1](w, reps + (rir || 0), model || 'gen');
};
/* People differ: at 80% the spread is 2.51 reps, at 60% it is 4.37 [nuzzo24]. A straight line between those two gives the likely range. */
S.e1rmRange = (w, reps, rir, model) => {
  const r = reps + (rir || 0); if (!(w > 0) || !(reps > 0)) return null;
  if (r <= 1) return [w, w];
  const a = 0.655, b = 0.190, hi = (r + a) / (1 - b), lo = Math.max(1, (r - a) / (1 + b));
  return [w / (S.pctFor(lo, model) / 100), w / (S.pctFor(hi, model) / 100)];
};
S.rough = (reps, rir) => reps + (rir || 0) > 12; /* accuracy falls beyond about 10 reps [reynolds06] and RIR guesses beyond 12 [halperin22] */

/* ---------- counting sets ---------- */
S.TIERS = [[4, 'Minimum to grow'], [5, 'Most growth per set'], [11, 'Solid middle'], [19, 'High'], [30, 'Very high']]; /* [pelland] */
S.tier = v => (v < 4 ? 'below' : v < 5 ? 'min' : v < 11 ? 'eff' : v < 19 ? 'mid' : v < 30 ? 'high' : 'max');
S.TIER_TEXT = {
  below: 'Below the smallest amount shown to grow a muscle, which is about 4 sets.', min: 'At the smallest amount shown to grow a muscle.',
  eff: 'The range with the most growth per set.', mid: 'The solid middle. More growth in total, a little less per set.',
  high: 'High. Each set still adds something, but less.', max: 'Very high. Few studies went here, and each set adds little.'
};
S.LEVELS = { min: ['Minimum', 5, 'About 4 to 6 weekly sets per muscle'], eff: ['Efficient', 8, 'About 7 to 10 weekly sets per muscle'], std: ['Standard', 12, 'About 10 to 14 weekly sets per muscle'], high: ['High', 18, 'About 16 to 20 weekly sets per muscle'] };
S.SESSION_CAP = 11; /* [remmert_session] */
S.countsAsWork = (set, maxRir) => !!set && set.k !== 'w' && (set.r > 0 || set.t > 0 || set.d > 0) && !(set.rir != null && set.rir > (maxRir == null ? 5 : maxRir));
/* share of a set each muscle region gets: 1 for main muscles, `half` for helpers */
S.regionShare = (ex, half) => { const o = {}; (ex.s || []).forEach(m => { o[m] = half; }); (ex.p || []).forEach(m => { o[m] = 1; }); return o; };
S.groupShare = (ex, half, groups) => {
  const reg = S.regionShare(ex, half == null ? 0.5 : half), out = {};
  for (const g in groups) { let v = 0; for (const m of groups[g][1]) v = Math.max(v, reg[m] || 0); if (v) out[g] = v; }
  return out;
};
const NOVOL = { mobility: 1, cond: 1 };
S.countsForVolume = ex => !!ex && !NOVOL[ex.pat] && ex.log !== 'dt' && ex.log !== 'wd';
S.volume = (workouts, lookup, groups, opt) => {
  const half = opt && opt.half != null ? opt.half : 0.5, out = {}; for (const g in groups) out[g] = 0;
  for (const w of workouts) for (const e of w.ex || []) {
    const ex = lookup(e.id); if (!S.countsForVolume(ex)) continue;
    const n = (e.sets || []).filter(s => S.countsAsWork(s, opt && opt.maxRir)).length; if (!n) continue;
    const sh = S.groupShare(ex, half, groups); for (const g in sh) out[g] += sh[g] * n;
  }
  return out;
};
S.planVolume = (days, lookup, groups, half) => {
  const out = {}, per = days.map(() => ({})); for (const g in groups) out[g] = 0;
  days.forEach((d, i) => (d.ex || []).forEach(e => {
    const ex = lookup(e.id); if (!S.countsForVolume(ex)) return;
    const sh = S.groupShare(ex, half == null ? 0.5 : half, groups);
    for (const g in sh) { out[g] += sh[g] * e.sets; per[i][g] = (per[i][g] || 0) + sh[g] * e.sets; }
  }));
  return { week: out, days: per };
};

/* ---------- plates and loads ---------- */
S.PLATES = { kg: [25, 20, 15, 10, 5, 2.5, 1.25, 0.5], lb: [55, 45, 35, 25, 10, 5, 2.5] };
S.DEFAULT_INV = { kg: { 25: 4, 20: 4, 15: 2, 10: 2, 5: 2, 2.5: 2, 1.25: 1, 0.5: 0 }, lb: { 55: 0, 45: 6, 35: 2, 25: 2, 10: 3, 5: 2, 2.5: 1 } };
/* best loadable total at or nearest below target; exact when possible */
S.plates = (target, bar, inv, unit) => {
  const sizes = S.PLATES[unit].filter(p => (inv[p] || 0) > 0), per = (target - bar) / 2;
  if (per <= 1e-9) return { side: [], total: bar, short: target - bar };
  let best = null;
  const walk = (i, left, side) => {
    if (!best || left < best.left - 1e-9 || (Math.abs(left - best.left) < 1e-9 && side.length < best.side.length)) best = { left, side: side.slice() };
    if (i >= sizes.length || left < 1e-9) return;
    const p = sizes[i], max = Math.min(inv[p], Math.floor((left + 1e-9) / p));
    for (let n = max; n >= Math.max(0, max - 2); n--) { walk(i + 1, left - n * p, side.concat(Array(n).fill(p))); if (best.left < 1e-9) return; }
  };
  walk(0, per, []);
  const sum = best.side.reduce((a, b) => a + b, 0);
  return { side: best.side, total: +(bar + 2 * sum).toFixed(3), short: +(2 * (per - sum)).toFixed(3) };
};
S.smallestPlate = (inv, unit) => { const l = S.PLATES[unit].filter(p => (inv[p] || 0) > 0); return l.length ? Math.min.apply(null, l) : (unit === 'kg' ? 1.25 : 2.5); };
S.BARS = { kg: { bb: 20, ez: 10, tb: 25, sm: 15 }, lb: { bb: 45, ez: 20, tb: 55, sm: 25 } };
S.BARBELLS = ['bb', 'ez', 'tb', 'sm'];
/* the step between loads you can actually pick, for this exercise in this gym */
S.stepFor = (ex, gym, unit, pref) => {
  if (pref && pref.step > 0) return pref.step;
  const g = (gym && gym.steps && gym.steps[unit]) || {}, inv = (gym && gym.inv && gym.inv[unit]) || S.DEFAULT_INV[unit];
  if (S.BARBELLS.includes(ex.eq)) return 2 * S.smallestPlate(inv, unit);
  if (ex.eq === 'lm' || ex.eq === 'pl') return S.smallestPlate(inv, unit);
  if (ex.eq === 'db') return g.db || (unit === 'kg' ? 2 : 5);
  if (ex.eq === 'kb') return g.kb || (unit === 'kg' ? 4 : 10);
  if (ex.eq === 'cb') return g.cb || (unit === 'kg' ? 2.5 : 5);
  if (ex.eq === 'mc') return ex.log === 'as' ? (g.mc || 5) : (g.mc || (unit === 'kg' ? 5 : 10));
  return unit === 'kg' ? 2.5 : 5;
};
S.barFor = (ex, gym, unit, pref) => (pref && pref.bar != null ? pref.bar : ((gym && gym.bars && gym.bars[unit]) || S.BARS[unit])[ex.eq] || 0);
S.roundLoad = (w, ex, gym, unit, pref, dir) => {
  const step = S.stepFor(ex, gym, unit, pref), base = S.BARBELLS.includes(ex.eq) ? S.barFor(ex, gym, unit, pref) : 0;
  if (w <= base) return base || step;
  const n = (w - base) / step, k = dir === 'up' ? Math.ceil(n - 1e-6) : dir === 'down' ? Math.floor(n + 1e-6) : Math.round(n);
  return +(base + Math.max(base ? 0 : 1, k) * step).toFixed(2);
};

/* ---------- rest and warm-up ---------- */
S.restFor = (ex, lo, set) => { const r = Object.assign({ heavy: 180, comp: 120, iso: 90, hold: 60 }, set || {}); if (!ex) return r.iso; if (ex.pat === 'mobility') return 15; if (ex.log === 't' || ex.log === 'wt') return r.hold; if (ex.type === 'C') return lo && lo <= 5 ? r.heavy : r.comp; return r.iso; };
S.warmups = (w, ex, lo, gym, unit, pref) => {
  if (!(w > 0) || !['wr', 'bw'].includes(ex.log)) return [];
  const plan = ex.type === 'C' ? (lo <= 5 ? [[.45, 6], [.65, 4], [.8, 2], [.9, 1]] : [[.5, 6], [.8, 3]]) : [[.6, 6]];
  const out = []; for (const [p, r] of plan) { const x = S.roundLoad(w * p, ex, gym, unit, pref, 'down'); if (x < w && !out.some(o => o.w === x)) out.push({ w: x, r }); }
  return out;
};

/* ---------- what to lift today ---------- */
const plural = (n, a, b) => (n === 1 ? a : b || a + 's');
S.working = e => (e && e.sets ? e.sets.filter(s => s.k !== 'w' && s.done !== false && (s.r > 0 || s.t > 0 || s.d > 0)) : []);
S.fmtNum = n => (n == null ? '' : String(+(+n).toFixed(2)));
/* slot: {sets, lo, hi, rir}; hist: newest first [{at, u, sets}] in the same exercise; ctx: {unit, gym, pref, now, formula, bw, rpe: speak of RPE, not RIR} */
S.suggest = (ex, slot, hist, ctx) => {
  const unit = ctx.unit || 'kg', n = slot.sets || 3, lo = slot.lo || 8, hi = Math.max(slot.hi || lo, lo), target = slot.rir == null ? 2 : slot.rir, eff = r => (ctx.rpe ? `RPE ${10 - r}` : `RIR ${r}`);
  const fill = r => Array.from({ length: n }, (_, i) => (Array.isArray(r) ? r[Math.min(i, r.length - 1)] : r));
  const last = (hist || []).find(h => S.working(h).length);
  if (!last) {
    if (ex.log === 't' || ex.log === 'wt') return { kind: 'first', w: null, r: fill(null), t: lo > 5 ? lo : 20, head: 'First time', why: 'Hold until your position is about to slip, then stop. That becomes your starting point.' };
    if (ex.log === 'dt' || ex.log === 'wd') return { kind: 'first', w: null, r: fill(null), head: 'First time', why: 'Pick an easy distance. You will see this result next time.' };
    if (ex.log === 'r' || ex.log === 'bw') return { kind: 'first', w: ex.log === 'bw' ? 0 : null, r: fill(lo), head: 'First time', why: `${target ? `Stop each set with about ${target} good ${plural(target, 'rep')} left (${eff(target)}).` : 'Go on until you cannot do another good rep.'} The app works out the next step from there.` };
    if (ex.log === 'as') return { kind: 'first', w: null, r: fill(hi), head: 'Find your setting', why: `Start with plenty of help and take some off until a set of ${hi} leaves you about ${Math.max(target, 2)} reps short of failure (${eff(Math.max(target, 2))}). More weight here means more help.` };
    return { kind: 'first', w: null, r: fill(hi), head: 'Find your weight', why: `Start light and add weight until a set of ${hi} leaves you about ${Math.max(target, 2)} reps short of failure (${eff(Math.max(target, 2))}). That is your starting weight.` };
  }
  const ws = S.working(last), days = Math.floor(((ctx.now || Date.now()) - last.at) / 864e5);
  const load = w => (w == null || !(w > 0) || (last.u || unit) === unit ? w : S.roundLoad(w, ex, ctx.gym, unit, ctx.pref)); /* 30 lb in the log is not 13.61 kg on the rack */
  if (ex.log === 'dt' || ex.log === 'wd') { const b = ws[0]; return { kind: 'same', w: b.w == null ? null : load(S.conv(b.w, last.u || unit, unit)), r: fill(null), d: b.d, t: b.t, head: 'Match last time', why: 'Go a little further, a little faster or a little heavier. One of the three is enough.' }; }
  if ((ex.log === 't' || ex.log === 'wt') && ws.length >= Math.min(n, 2) && ws.every(s => s.t >= hi) && hi >= 10) {
    const w0 = ws[0].w == null ? null : S.conv(ws[0].w, last.u || unit, unit), st = S.stepFor(ex, ctx.gym, unit, ctx.pref);
    if (ex.log === 'wt') return { kind: 'up', w: +((w0 || 0) + st).toFixed(2), r: fill(null), t: lo, head: `Add ${S.fmtNum(st)} ${unit}`, why: `Every hold reached ${hi} seconds. Add weight and build back up from ${lo}.`, ref: 'progression' };
    return { kind: 'up', w: null, r: fill(null), t: hi, head: 'Time for a harder version', why: `Every hold reached ${hi} seconds, the top of your range. A harder version does more for you than a longer hold.`, ref: 'progression' };
  }
  if (ex.log === 't' || ex.log === 'wt') { const best = Math.max.apply(null, ws.map(s => s.t || 0)), t = Math.round((best + 5) / 5) * 5; return { kind: 'up', w: ws[0].w == null ? null : load(S.conv(ws[0].w, last.u || unit, unit)), r: fill(null), t, head: `Aim for ${t} seconds`, why: `Your longest hold last time was ${best} seconds.` }; }
  const cv = w => S.conv(w || 0, last.u || unit, unit);
  const assist = ex.log === 'as', noLoad = ex.log === 'r';
  const tops = ws.map(s => cv(s.w)), topW = noLoad ? 0 : assist ? Math.min.apply(null, tops) : Math.max.apply(null, tops);
  const at = noLoad ? ws : ws.filter(s => Math.abs(cv(s.w) - topW) < 0.26), reps = at.map(s => s.r), minR = Math.min.apply(null, reps), lastRir = at[at.length - 1].rir;
  const step = S.stepFor(ex, ctx.gym, unit, ctx.pref), body = ex.log === 'bw' && ctx.bw ? S.fromKg(ctx.bw, unit) : 0, big = topW > 0 && ex.log !== 'bw' && step / topW > 0.10, /* on pull-ups and dips the body is most of the load */ need = hi + (big && !assist ? 2 : 0);
  const enough = at.length >= Math.min(n, 2), repsText = reps.join(', ');
  const next = i => fill(at.map(s => clamp(s.r + i, lo, need)).concat([clamp(minR + i, lo, need)]));
  if (days >= 21 && !noLoad && topW > 0 && !assist) {
    const w = S.roundLoad(topW * 0.9, ex, ctx.gym, unit, ctx.pref);
    return { kind: 'back', w: Math.min(w, topW), r: fill(lo + Math.round((hi - lo) / 2)), head: 'Ease back in', why: `It has been ${days} days. Start about 10% lighter and climb back over a week or two.`, ref: 'breaks' };
  }
  const allTop = enough && minR >= need, veryEasy = enough && lastRir != null && lastRir >= target + 2 && minR >= Math.round((lo + hi) / 2);
  if (noLoad || (ex.log === 'bw' && topW === 0)) {
    if (allTop) return ex.log === 'bw' ? { kind: 'up', w: step, r: fill(lo), head: `Add ${S.fmtNum(step)} ${unit}`, why: `You got ${repsText} with body weight only. Add a little weight and work back up from ${lo}.`, ref: 'progression' }
      : { kind: 'up', w: null, r: fill(hi), head: 'Time for a harder version', why: `You got ${repsText}, the top of your range. Try a harder variation, a slower tempo or a pause.`, ref: 'progression' };
    return { kind: 'same', w: ex.log === 'bw' ? 0 : null, r: next(1), head: 'One more rep', why: `Last time you got ${repsText}. Add a rep where you can, up to ${hi}.`, ref: 'progression' };
  }
  if (assist) {
    if (allTop) return { kind: 'up', w: Math.max(0, +(topW - step).toFixed(2)), r: fill(lo), head: `${S.fmtNum(step)} ${unit} less help`, why: `You got ${repsText}. Take some assistance off and work back up from ${lo}.`, ref: 'progression' };
    return { kind: 'same', w: load(topW), r: next(1), head: 'Same help, one more rep', why: `Last time you got ${repsText}.`, ref: 'progression' };
  }
  if (allTop || veryEasy) {
    const w = S.roundLoad(topW + step * 0.5, ex, ctx.gym, unit, ctx.pref, 'up'), m = S.modelFor(ex), one = S.e1rm(topW + body, minR, lastRir == null ? target : lastRir, 'nuzzo', m);
    const r = clamp(Math.floor(S.repsAt(100 * (w + body) / one, m) - target), lo, hi);
    return { kind: 'up', w, r: fill(r), head: `Go up to ${S.fmtNum(w)} ${unit}`, why: allTop ? `You got ${repsText} at ${S.fmtNum(topW)} ${unit}, the top of your range on every set.` : `You got ${repsText} at ${S.fmtNum(topW)} ${unit} and ended at ${eff(lastRir)}. The target was ${eff(target)}, so there is room for more.`, ref: 'progression' };
  }
  const low = reps.filter(r => r < lo).length >= Math.ceil(at.length / 2);
  if (low) {
    const prev = (hist || []).filter(h => S.working(h).length)[1], pw = prev ? S.working(prev) : [], pc = w => S.conv(w || 0, (prev && prev.u) || unit, unit);
    const again = pw.length && Math.max.apply(null, pw.map(s => pc(s.w))) >= topW - 0.26 && pw.filter(s => s.r < lo).length >= Math.ceil(pw.length / 2);
    if (again) { const w = S.roundLoad(topW * 0.93, ex, ctx.gym, unit, ctx.pref, 'down'); return { kind: 'down', w: w < topW ? w : Math.max(step, topW - step), r: fill(Math.min(hi, lo + 2)), head: `Drop to ${S.fmtNum(w < topW ? w : Math.max(step, topW - step))} ${unit}`, why: `Two workouts in a row below ${lo} reps. A small step back usually gets you moving again.` }; }
    return { kind: 'same', w: load(topW), r: fill(lo), head: 'Same weight again', why: `You got ${repsText}, below your range of ${lo} to ${hi}. Give it one more go and rest a little longer.`, ref: 'rest' };
  }
  return { kind: 'same', w: load(topW), r: next(1), head: 'Same weight, one more rep', why: `Last time you got ${repsText}. ${big ? `The next step up is ${Math.round(100 * step / topW)}% heavier, so build to ${need} reps first.` : `Go up in weight once every set reaches ${need}.`}`, ref: 'progression' };
};

/* ---------- trends ---------- */
S.bestSet = (entry, ex, formula, bwKg) => {
  let best = null; const m = S.modelFor(ex);
  for (const s of S.working(entry)) {
    if (!(s.r > 0) || ex.log === 'as' || ex.log === 'r') continue;
    let kg = S.toKg(s.w || 0, entry.u); if (ex.log === 'bw') { if (!bwKg) continue; kg += bwKg; }
    if (!(kg > 0) || s.r + (s.rir || 0) > 20) continue;
    const e = S.e1rm(kg, s.r, s.rir, formula, m); if (e && (!best || e > best.e1)) best = { e1: e, kg, r: s.r, rir: s.rir, rough: S.rough(s.r, s.rir) };
  }
  return best;
};
/* an easier week is suggested only when several lifts fall at once */
S.fatigue = series => {
  let down = 0, seen = 0; const names = [];
  for (const k in series) { const v = series[k]; if (v.length < 4) continue; seen++; const a = v.slice(-4), best = Math.max(a[0].e1, a[1].e1); if (a[2].e1 < best * 0.975 && a[3].e1 < best * 0.975) { down++; names.push(k); } }
  return { suggest: down >= 3 || (seen >= 4 && down / seen >= 0.5), down, seen, names };
};
S.protein = kg => [Math.round(kg * 1.6 / 5) * 5, Math.round(kg * 2.2 / 5) * 5]; /* [morton18] [nunes22protein] */
/* strength trend: the median of all pairwise slopes (Theil-Sen), so one odd session cannot bend it */
S.trend = pts => { if (pts.length < 4) return null; const sl = []; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const dt = (pts[j].t - pts[i].t) / 2629800000; if (dt > .02) sl.push((pts[j].v - pts[i].v) / dt); } if (!sl.length) return null; const med = a => { a = a.slice().sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }; const p = med(sl); return { perMonth: p, pctMonth: 100 * p / med(pts.map(q => q.v)) }; };
/* least-squares slope per week as % of mean body weight */
S.weightTrend = pts => {
  if (pts.length < 3) return null; const t0 = pts[0].t, xs = pts.map(p => (p.t - t0) / 6048e5), ys = pts.map(p => p.v), n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  const den = xs.reduce((a, x) => a + (x - mx) ** 2, 0); if (den < 0.02) return null;
  const k = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / den; return { perWeek: k, pct: 100 * k / my };
};
root.Sci = S;
})(typeof window !== 'undefined' ? window : globalThis);
