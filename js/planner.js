/* Builds training plans: fixed slots for the big lifts, then the most useful extra sets per minute until time or targets run out.
   "Useful" follows the square-root dose-response curve of the largest volume analysis [pelland]. No screen code in here. */
(function (root) {
'use strict';
const S = root.Sci, P = {}, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const SCOPE = {
  full: ['chest', 'lat', 'ubk', 'fde', 'sde', 'rde', 'bic', 'tri', 'qua', 'ham', 'glu', 'cal', 'abs', 'utr', 'for', 'obl', 'add', 'abd', 'lbk', 'nec', 'tib'],
  upper: ['chest', 'lat', 'ubk', 'fde', 'sde', 'rde', 'bic', 'tri', 'utr', 'for', 'nec'], lower: ['qua', 'ham', 'glu', 'cal', 'abs', 'add', 'abd', 'lbk', 'obl', 'tib'],
  push: ['chest', 'fde', 'sde', 'tri'], pull: ['lat', 'ubk', 'rde', 'bic', 'utr', 'for', 'nec'], legs: ['qua', 'ham', 'glu', 'cal', 'abs', 'add', 'abd', 'lbk', 'obl', 'tib']
};
const DAYNAME = { full: 'Full body', upper: 'Upper', lower: 'Lower', push: 'Push', pull: 'Pull', legs: 'Legs' };
const SLOT = {
  squat: ['squat', 'hacksquat', 'legpress', 'bulgarian', 'split', 'pistol', 'lunge'], quad2: ['legpress', 'bulgarian', 'hacksquat', 'lunge', 'split', 'stepup', 'squat', 'pistol'],
  rdl: ['rdl', 'deadlift', 'legcurl', 'hipthrust', 'swing'], hinge: ['hipthrust', 'deadlift', 'rdl', 'swing'],
  hpush: ['bench', 'cpress', 'dip', 'pushup'], incline: ['incline', 'bench', 'cpress', 'pushup'], vpush: ['ohp', 'hspu'],
  hpull: ['seatrow', 'chestrow', 'onerow', 'bentrow', 'invrow'], vpull: ['pulldown', 'pullup', 'sapd']
};
/* a slot is only worth filling while one of these muscles is in the plan */
const FOR = { hpush: ['chest'], incline: ['chest'], vpush: ['fde', 'sde'], hpull: ['lat', 'ubk'], vpull: ['lat', 'ubk'], squat: ['qua', 'glu'], quad2: ['qua', 'glu'], rdl: ['ham', 'glu'], hinge: ['ham', 'glu'] };
const SLOTS = {
  full: [['squat', 'hpush', 'hpull'], ['rdl', 'vpush', 'vpull'], ['quad2', 'incline', 'hpull']],
  upper: [['hpush', 'hpull', 'vpush', 'vpull'], ['incline', 'vpull', 'hpush', 'hpull']], lower: [['squat', 'rdl'], ['hinge', 'quad2']],
  push: [['hpush', 'vpush'], ['incline', 'hpush']], pull: [['vpull', 'hpull'], ['hpull', 'vpull']], legs: [['squat', 'rdl'], ['hinge', 'quad2']]
};
const LAYOUT = {
  auto: { 1: ['full'], 2: ['full', 'full'], 3: ['full', 'full', 'full'], 4: ['upper', 'lower', 'upper', 'lower'], 5: ['upper', 'lower', 'push', 'pull', 'legs'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] },
  full: ['full'], ul: ['upper', 'lower'], ppl: ['push', 'pull', 'legs']
};
P.LAYOUTS = { auto: 'Best fit for your days', full: 'Full body', ul: 'Upper and lower', ppl: 'Push, pull, legs' };
P.GOALS = { size: ['Build muscle', 'Mostly 6 to 15 reps, volume spread over every muscle'], strength: ['Get stronger', 'Heavy sets of 3 to 5 on the big lifts, first in the workout'], both: ['Both', 'Heavy first lift each day, then muscle-building work'], health: ['General health', 'Two or three simple workouts with stable exercises'] };
P.EXP = { new: ['New', 'Less than about 6 months of regular lifting'], some: ['Some', '6 months to 3 years'], lots: ['Plenty', 'More than 3 years'] };
const IMPORT = { chest: 1, lat: 1, ubk: .95, qua: 1, ham: .95, glu: .9, sde: .85, bic: .8, tri: .75, rde: .55, cal: .55, abs: .5, fde: .35, utr: .12, lbk: .12, for: .12, obl: .15, add: .15, abd: .15, nec: 0, tib: 0, hfl: 0, rot: 0, ser: 0 };
/* families the builder may add as extra work; everything else is yours to add by hand */
const EXTRA_C = new Set(['cpress', 'incline', 'dip', 'pushup', 'pulldown', 'pullup', 'seatrow', 'chestrow', 'onerow', 'invrow', 'legpress', 'hacksquat', 'split', 'bulgarian', 'lunge', 'stepup', 'hipthrust', 'legraise', 'rollout']);
const EXTRA_I = new Set(['fly', 'latraise', 'frontraise', 'reardelt', 'facepull', 'sapd', 'curl', 'curlinc', 'curlpre', 'hammer', 'pushdown', 'ohext', 'skull', 'legext', 'legcurl', 'calfraise', 'crunch', 'plank', 'kickback', 'abduction', 'adduction', 'backext', 'shrug', 'wrist', 'neck', 'tib', 'serratus', 'cuff']);
const MAIN = { sq: 'barbell-back-squat', bp: 'barbell-bench-press', dl: 'barbell-deadlift', op: 'standing-barbell-overhead-press' };
const MAINALT = { sq: 'squat', bp: 'hpush', dl: 'rdl', op: 'vpush' };
/* h = heavy day, l = lighter day for the same lift: at least two exposures a week [acsm26], heavy and light rotated [moesgaard22] */
const STRENGTH = {
  1: [['sq-h', 'bp-h', 'hpull', 'dl-l']], 2: [['sq-h', 'bp-h', 'hpull'], ['dl-h', 'op-h', 'vpull', 'sq-l', 'bp-l']], 3: [['sq-h', 'bp-l', 'hpull'], ['dl-h', 'op-h', 'vpull'], ['bp-h', 'sq-l', 'hpull']],
  4: [['sq-h', 'dl-l'], ['bp-h', 'op-l', 'hpull'], ['dl-h', 'sq-l'], ['op-h', 'bp-l', 'vpull']], 5: [['sq-h', 'dl-l'], ['bp-h', 'op-l', 'hpull'], ['dl-h', 'sq-l'], ['op-h', 'bp-l', 'vpull'], ['sq-l', 'incline', 'hpull']],
  6: [['sq-h', 'dl-l'], ['bp-h', 'op-l', 'hpull'], ['dl-h', 'sq-l'], ['op-h', 'bp-l', 'vpull'], ['quad2', 'hinge'], ['incline', 'hpull', 'vpull']]
};
const STYPE = { 1: ['full'], 2: ['full', 'full'], 3: ['full', 'full', 'full'], 4: ['lower', 'upper', 'lower', 'upper'], 5: ['lower', 'upper', 'lower', 'upper', 'full'], 6: ['lower', 'upper', 'lower', 'upper', 'lower', 'upper'] };

/* Leaving muscle groups out. 2: the exercise is mainly for them, so it goes too. 1: it trains them next to something else. 0: it does not. */
P.goes = (ex, skip) => { const g = ex.p.map(m => root.TAX.muscles[m][1]), n = g.filter(k => skip.has(k)).length; return !n ? 0 : skip.has(g[0]) || n > g.length / 2 ? 2 : 1; };
/* body parts as people name them; the plan builder offers the ones it can fill */
P.PARTS = () => Object.entries(root.TAX.parts).map(([k, [name, g]]) => ({ k, name, g, main: g.some(x => IMPORT[x] >= .3) }));
P.canPlan = g => IMPORT[g] > 0;
P.canDo = (ex, have) => { if (!have) return true; const ok = i => have.has(i); if (!['bw', 'ot', 'sg', 'cd', 'mc'].includes(ex.eq) && !ok(ex.eq)) return false; return ex.needs.every(ok); };
P.scheme = (ex, goal, role, exp) => {
  const nw = exp === 'new', H = goal === 'health';
  if (role === 'h') return { sets: 3, lo: 3, hi: 5, rir: nw ? 3 : 2 };
  if (role === 'l') return { sets: 3, lo: 6, hi: 8, rir: 3 };
  if (ex.log === 't' || ex.log === 'wt') return { lo: 20, hi: 45, rir: 1 };
  if (ex.log === 'r') return { lo: 8, hi: 20, rir: nw ? 2 : 1 };
  if (role === 'first' && goal === 'both') return { lo: 4, hi: 6, rir: 2 };
  if (ex.fam === 'pullup' || ex.fam === 'dip') return { lo: 5, hi: 10, rir: nw ? 2 : 1 };
  if (ex.fam === 'pushup' || ex.fam === 'invrow') return { lo: 8, hi: 15, rir: nw ? 2 : 1 };
  if (ex.type === 'C') return ex.spine > 0 && !H ? { lo: 6, hi: 10, rir: 2 } : { lo: 8, hi: 12, rir: nw || H ? 2 : 1 };
  return { lo: 10, hi: 15, rir: nw || H ? 2 : 1 };
};
/* exercises that can share a superset: small ones, and pushes with pulls [zhang25super] */
const PAIRS = { hpush: 'pull', vpush: 'pull', hpull: 'push', vpull: 'push' };
P.canPair = (ex, lo) => ex.type === 'I' || (PAIRS[ex.pat] && !(lo <= 5));
P.setSeconds = (ex, sch, pair) => { const rest = S.restFor(ex, sch.lo), work = ex.uni ? 75 : 40; return work + (pair && P.canPair(ex, sch.lo) ? rest * 0.45 : rest); };
P.minutes = (day, lookup, pair, restOf) => {
  let t = 180; day.ex.forEach((e, i) => { const x = lookup(e.id); if (!x) return; const rest = restOf ? restOf(e, x) : null; const per = rest != null ? (x.uni ? 75 : 40) + (e.ss ? rest * 0.45 : rest) : P.setSeconds(x, e, pair || !!e.ss); t += e.sets * per + 60 + (x.type === 'C' && i < 3 ? (e.lo <= 5 ? 240 : 90) : 0); });
  return Math.round(t / 60);
};

P.plan = (inp, lib) => {
  const groups = root.TAX.groups, half = inp.half == null ? 0.5 : inp.half, days = S.clamp(inp.days || 3, 1, 6), goal = inp.goal || 'size', exp = inp.exp || 'some', mins = inp.mins || 60, level = inp.level || (goal === 'health' ? 'eff' : exp === 'new' ? 'eff' : 'std');
  const byId = {}; lib.forEach(x => { byId[x.id] = x; });
  const avoid = inp.avoid || new Set(), have = inp.have, skip = new Set(inp.skip || []), focus = (inp.focus || []).filter(g => !skip.has(g)), notes = [], out0 = x => skip.size > 0 && P.goes(x, skip) > 0;
  const all = lib.filter(x => x.rank > 0 && !avoid.has(x.id) && P.canDo(x, have) && !(exp === 'new' && x.level > 2) && !(exp === 'some' && x.level > 2 && x.rank < 5) && !(inp.easyBack && x.spine > 0) && !['mobility', 'cond', 'plyo', 'power', 'carry'].includes(x.pat)), usable = all.filter(x => !out0(x));
  const strength = goal === 'strength', kind = slot => { const m = slot.match(/^(sq|bp|dl|op)-/); return m ? MAINALT[m[1]] : slot; }, live = slot => FOR[kind(slot)].some(g => !skip.has(g)), cands = (slot, from) => { const fams = SLOT[kind(slot)]; return from.filter(y => fams.includes(y.fam) && (y.type === 'C' || y.fam === 'legcurl' || y.fam === 'sapd')); };
  let types, scope = SCOPE, plans = strength ? STRENGTH[days] : null, thin = false, label = '';
  if (strength) types = STYPE[days]; else { const l = inp.layout || 'auto'; types = l === 'auto' ? LAYOUT.auto[days] : Array.from({ length: days }, (_, i) => LAYOUT[l][i % LAYOUT[l].length]); }
  if (skip.size) { /* With parts left out, days that have little left make room for the others, and the number of days stays the same. */
    const has = g => !skip.has(g) && IMPORT[g] > 0, worth = t => SCOPE[t].filter(has).reduce((a, g) => a + IMPORT[g], 0), noLegs = !['qua', 'ham', 'glu'].some(has), noTop = !['chest', 'lat', 'ubk', 'sde', 'bic', 'tri'].some(has); thin = worth('full') < 1.7;
    const as = t => (t !== 'full' ? t : thin ? 'some' : noLegs ? 'upper' : noTop ? 'lower' : 'full'), fill = l => Array.from({ length: days }, (_, i) => l[i % l.length]);
    if (thin) types = fill(['some']);
    else if (strength) { const l = types.map((t, i) => [t, plans[i]]).filter(x => x[1].some(s => live(s) && cands(s, usable).length)), r = fill(l.length ? l : [[types[0], plans[0]]]); types = r.map(x => as(x[0])); plans = r.map(x => x[1]); }
    else { let l = types.map(as).filter(t => worth(t) >= 1.7); if (l.length && l.every(t => t === 'upper') && days > 3 && worth('push') >= 1.7 && worth('pull') >= 1.7) l = ['push', 'pull']; if (!l.length) l = [noLegs ? 'upper' : noTop ? 'lower' : 'full']; types = l.concat(fill(l.includes('push') && l.includes('pull') ? l.filter(t => t !== 'upper') : l)).slice(0, days); }
    const lost = SCOPE.full.filter(g => has(g) && !types.some(t => t === 'some' || SCOPE[t].includes(g))); scope = { some: SCOPE.full.filter(has) }; for (const t in SCOPE) scope[t] = SCOPE[t].filter(has).concat(lost);
    const left = P.PARTS().filter(p => p.g.some(has)).map(p => p.name); label = left.length < 3 ? cap(left.join(' and ').toLowerCase()) : thin || lost.some(g => ['chest', 'lat', 'ubk', 'qua', 'ham', 'glu'].includes(g)) ? 'Day' : '';
  }
  const used = {}, usedFam = {}, week = {}, target = {}, per = [];
  for (const g in groups) { week[g] = 0; const base = S.LEVELS[level][1]; target[g] = focus.includes(g) ? Math.min(20, Math.round(base * 1.5)) : g === 'fde' ? base * 0.6 : ['cal', 'abs', 'rde'].includes(g) ? base * 0.75 : base; }
  const imp = g => (skip.has(g) ? 0 : thin ? (IMPORT[g] > 0 ? Math.max(.6, IMPORT[g]) : 0) : focus.includes(g) ? Math.max(0.9, IMPORT[g] || 0) * 2.8 : IMPORT[g] || 0);
  const hits = {}; for (const g in groups) hits[g] = types.filter(t => scope[t].includes(g)).length || 1;
  const eqBonus = x => (exp === 'new' ? ({ mc: 1.2, cb: .8, db: .6, sm: .4, bw: 0, bb: -1 }[x.eq] || 0) : exp === 'lots' ? ({ bb: .6 }[x.eq] || 0) : 0) + (goal === 'health' ? ({ mc: 1, cb: .5, db: .5, bb: -1.5 }[x.eq] || 0) : 0);
  const share = {}; const sh = x => share[x.id] || (share[x.id] = S.countsForVolume(x) ? S.groupShare(x, half, groups) : {});
  /* when a muscle has a good exercise you can add weight to, body-weight, band and hold versions step back */
  const mainOf = x => Object.keys(sh(x)).filter(g => sh(x)[g] === 1), loadable = new Set(); usable.forEach(x => { if (x.type === 'I' && x.log === 'wr' && x.rank >= 5 && x.eq !== 'bd') mainOf(x).forEach(g => loadable.add(g)); });
  const soft = x => (x.type === 'I' && (x.log !== 'wr' || x.eq === 'bd') && mainOf(x).some(g => loadable.has(g)) ? (goal === 'health' || exp === 'new' ? 1.5 : 3) : 0);
  const fit = (x, d) => x.rank + eqBonus(x) - soft(x) - (exp !== 'new' && x.log === 'r' && x.level === 1 && x.type === 'C' ? 2.5 : 0) - (used[x.id] ? 5 + 2 * (used[x.id] - 1) : 0) - (usedFam[x.fam] ? 1.2 : 0) - (exp === 'new' && x.level > 1 ? 1.5 : 0) - (d.ex.some(e => byId[e.id].fam === x.fam) ? 4 : 0) - (x.type === 'C' && d.ex.some(e => byId[e.id].pat === x.pat && byId[e.id].type === 'C') ? 3 : 0) - (d.ex.some(e => byId[e.id].eq === x.eq && x.eq === 'bb') ? .3 : 0);
  const addVol = (d, x, n) => { const o = sh(x); for (const g in o) { week[g] += o[g] * n; d.vol[g] = (d.vol[g] || 0) + o[g] * n; } };
  const put = (d, x, sch, sets, role) => { d.ex.push({ id: x.id, sets, lo: sch.lo, hi: sch.hi, rir: sch.rir, role }); d.time += sets * P.setSeconds(x, sch, inp.pair) + 60 + (x.type === 'C' && d.ex.length <= 3 ? (sch.lo <= 5 ? 240 : 90) : 0); used[x.id] = (used[x.id] || 0) + 1; usedFam[x.fam] = (usedFam[x.fam] || 0) + 1; addVol(d, x, sets); };
  const baseSets = level === 'min' || mins <= 35 || goal === 'health' ? 2 : 3;
  const count = {}; const letters = types.map(t => { const i = count[t] = (count[t] == null ? 0 : count[t] + 1); return i; });
  types.forEach((type, i) => {
    const d = { type, name: label ? label + (days > 1 ? ' ' + 'ABCDEF'[i] : '') : DAYNAME[type] + (types.filter(t => t === type).length > 1 ? ' ' + 'ABCDEF'[letters[i]] : ''), ex: [], vol: {}, time: 180 }; per.push(d);
    const slots = type === 'some' ? [] : strength ? plans[i] : SLOTS[type][letters[i] % SLOTS[type].length];
    slots.forEach((slot, k) => { if (!live(slot)) return;
      const m = slot.match(/^(sq|bp|dl|op)-(h|l)$/); let x = null, role = k === 0 || (skip.size && !d.ex.length) ? 'first' : 'big';
      if (m) { role = m[2]; const main = byId[MAIN[m[1]]]; if (main && !avoid.has(main.id) && !out0(main) && P.canDo(main, have) && !(inp.easyBack && main.spine > 0)) x = main; if (x && role === 'l' && m[1] === 'dl') { const alt = byId['barbell-romanian-deadlift']; if (alt && P.canDo(alt, have) && !avoid.has(alt.id) && !out0(alt)) x = alt; } }
      if (!x) { const fams = SLOT[m ? MAINALT[m[1]] : slot], cand = cands(slot, usable).filter(y => !d.ex.some(e => e.id === y.id)); cand.sort((a, b) => fit(b, d) - fams.indexOf(b.fam) * .9 - (fit(a, d) - fams.indexOf(a.fam) * .9)); x = cand[0]; }
      if (!x) { if (skip.size && cands(slot, all).length) return; const lack = 'No ' + ({ vpull: 'pulldown or pull-up', hpull: 'row', vpush: 'overhead press', hpush: 'press', incline: 'incline press', squat: 'squat', quad2: 'second leg exercise', rdl: 'hinge', hinge: 'hinge' }[m ? MAINALT[m[1]] : slot]) + ' fits your equipment.'; if (!notes.includes(lack)) notes.push(lack); return; }
      const sch = P.scheme(x, goal, role, exp); let n = sch.sets || (focus.length && baseSets > 2 && !focus.some(g => sh(x)[g] === 1) ? 2 : baseSets); const cost = n * P.setSeconds(x, sch, inp.pair) + 150;
      if (d.time + cost > mins * 60 + 120 && d.ex.length >= 2) return;
      put(d, x, sch, n, role);
    });
  });
  /* extra work: best gain per second */
  const gain = (g, add) => { let v = week[g], s = 0; for (let k = 0; k < add; k += .5) { const m = .5 / Math.sqrt(Math.max(v, 1)); s += .5 * m * (v < target[g] ? 1 : v < target[g] * 1.25 ? .12 : .01); v += .5; } return s * imp(g); };
  const pool = {}; for (const g in groups) if (imp(g) > 0) pool[g] = usable.filter(x => x.rank >= 3 && sh(x)[g] === 1 && (x.type === 'I' ? EXTRA_I.has(x.fam) && (x.fam !== 'backext' || focus.includes('lbk')) : EXTRA_C.has(x.fam) && x.rank >= 5)).sort((a, b) => b.rank - a.rank).slice(0, 26);
  const maxPer = level === 'high' ? 5 : goal === 'health' ? 3 : 4, limit = g => Math.min(S.SESSION_CAP, thin ? Math.max(2, Math.ceil(target[g] / hits[g])) : Math.max(3, Math.ceil(target[g] / hits[g]) + 2));
  const minor = x => mainOf(x).every(g => (IMPORT[g] || 0) <= .15 && !focus.includes(g));
  const okDay = (d, x, n) => { const o = sh(x); if (minor(x) && d.ex.filter(e => minor(byId[e.id])).reduce((a, e) => a + e.sets, 0) + n > 3) return false; for (const g in o) { const v = (d.vol[g] || 0) + o[g] * n; if (v > 12.5 || (o[g] === 1 && v > limit(g))) return false; } return true; };
  const score = (x, n) => { const o = sh(x); let s = 0; for (const g in o) s += gain(g, o[g] * n); return s; };
  for (let guard = 0; guard < 160; guard++) {
    let best = null;
    per.forEach(d => {
      const left = mins * 60 - d.time; if (left < 90) return;
      d.ex.forEach(e => { if (e.role === 'h' || e.role === 'l' || e.sets >= maxPer) return; const x = byId[e.id], c = P.setSeconds(x, e, inp.pair); if (c > left || !okDay(d, x, 1)) return; const v = score(x, 1) / c; if (!best || v > best.v) best = { v, d, e, x, c }; });
      if (d.ex.length >= 10) return;
      scope[d.type].forEach(g => (pool[g] || []).forEach(x => {
        if (d.ex.some(e => e.id === x.id)) return; const sch = P.scheme(x, goal, 'iso', exp), n = 2, c = n * P.setSeconds(x, sch, inp.pair) + 60; if (c > left || !okDay(d, x, n)) return;
        const q = Math.max(.05, .3 + fit(x, d) / 13), v = score(x, n) / c * q; if (!best || v > best.v) best = { v, d, x, sch, n, c };
      }));
    });
    if (!best || best.v < 2.2e-5) break;
    if (best.e) { best.e.sets++; best.d.time += best.c; addVol(best.d, best.x, 1); } else put(best.d, best.x, best.sch, best.n, 'iso');
  }
  const last = { cal: 3, abs: 4, obl: 4 };
  per.forEach(d => {
    const pos = e => { const x = byId[e.id], g = Object.keys(sh(x)).find(k => sh(x)[k] === 1); if (e.role !== 'iso') return 0; if (focus.includes(g)) return .5; return last[g] ? 2 + last[g] * .2 : x.type === 'C' ? 1 : 2; };
    d.ex = d.ex.map((e, i) => [e, i]).sort((a, b) => pos(a[0]) - pos(b[0]) || a[1] - b[1]).map(a => a[0]);
    if (inp.pair) {
      let n = 0; const free = d.ex.filter(e => P.canPair(byId[e.id], e.lo));
      free.forEach((e, i) => { if (e.ss) return; const x = byId[e.id], kind = PAIRS[x.pat];
        const mate = free.find((f, k) => { if (k <= i || f.ss) return false; const y = byId[f.id]; return x.type === 'C' ? y.type === 'C' && PAIRS[y.pat] && PAIRS[y.pat] !== kind : y.type === 'I' && !y.p.some(m => x.p.includes(m)); });
        if (!mate) return; e.ss = mate.ss = 'S' + (++n); d.ex.splice(d.ex.indexOf(mate), 1); d.ex.splice(d.ex.indexOf(e) + 1, 0, mate); });
    }
  });
  /* unpaired leftovers can run long: trim sets, then exercises, until the day fits */
  const lk = id => byId[id];
  per.forEach(d => { for (let k = 0; k < 30 && P.minutes(d, lk) > mins * 1.1 + 2; k++) { const big = d.ex.filter(e => e.sets > 2 && e.role !== 'h').sort((a, b) => b.sets - a.sets)[0]; if (big) { big.sets--; addVol(d, byId[big.id], -1); } else if (d.ex.length > 2) { const e = d.ex.pop(); addVol(d, byId[e.id], -e.sets); if (e.ss) d.ex.forEach(f => { if (f.ss === e.ss) delete f.ss; }); } else break; } });
  let out = per.map((d, i) => ({ id: 'd' + (i + 1), name: d.name, ex: d.ex.map(e => { const o = { id: e.id, sets: e.sets, lo: e.lo, hi: e.hi, rir: e.rir }; if (e.ss) o.ss = e.ss; return o; }) })); out.forEach(d => { d.mins = P.minutes(d, id => byId[id]); });
  const low = root.TAX.tracked.filter(g => week[g] < 4 && imp(g) > .3 && g !== 'fde').map(g => groups[g][0].toLowerCase());
  if (low.length && low.length < 9) notes.push(`${low.length === 1 ? 'One muscle stays' : 'Some muscles stay'} under 4 weekly sets in this much time: ${low.join(', ')}.`);
  if (skip.size && out.some(d => !d.ex.length)) { out = out.filter(d => d.ex.length); if (label) out.forEach((d, i) => { d.name = label + (out.length > 1 ? ' ' + 'ABCDEF'[i] : ''); }); notes.push(out.length ? `With these body parts there is enough to do for ${out.length === 1 ? 'one day' : out.length + ' days'} a week.` : 'No exercise fits these body parts and this equipment.'); } skip.forEach(g => { delete target[g]; });
  const kinds = [...new Set(types)], KN = { full: 'Full body', upper: 'Upper body', lower: 'Lower body', legs: 'Lower body', push: 'Push', pull: 'Pull', some: 'Mixed' };
  const LN = strength ? 'Strength' : label && label !== 'Day' ? label : skip.size && kinds.length === 1 ? KN[kinds[0]] : skip.size && kinds.length === 2 && kinds.includes('push') && kinds.includes('pull') ? 'Push and pull' : skip.size && !kinds.includes('lower') && !kinds.includes('legs') ? cap(kinds.join(', ')) : types.every(t => t === 'full') ? 'Full body' : types.includes('push') && types.includes('upper') ? 'Upper, lower, push, pull, legs' : types.includes('push') ? 'Push, pull, legs' : 'Upper and lower';
  return { name: `${LN}, ${out.length} ${out.length === 1 ? 'day' : 'days'}`, days: out, week, target, notes, level, made: { goal, days, mins, exp, level, layout: inp.layout || 'auto', focus: focus.slice(), skip: [...skip], easyBack: !!inp.easyBack, pair: !!inp.pair } };
};

/* Take muscle groups out of a finished plan. gone: which exercises go, as 'day id:position'. A day left with nothing goes too. p.out keeps their places, for P.addBack. Both change p. */
P.leaveOut = (p, groups, gone, lookup) => {
  const at = (d, i) => gone.has(d.id + ':' + i), out = p.out || [], had = new Set(p.days.filter(d => d.ex.length).map(d => d.id)), next = p.days[p.next || 0], before = p.days.slice(0, p.next || 0);
  p.days.forEach((d, k) => { d.ex.forEach((e, i) => { if (!at(d, i)) return; const x = lookup(e.id), g = x ? x.p.map(m => root.TAX.muscles[m][1]).filter(z => groups.includes(z)) : [], o = { g: g.length ? [...new Set(g)] : groups.slice(), day: d.id, name: d.name, d: k, b: d.ex.slice(0, i).map(z => z.id), e }; if (d.wd) o.wd = d.wd; out.push(o); }); });
  p.days.forEach(d => { d.ex = d.ex.filter((e, i) => !at(d, i)); }); p.days = p.days.filter(d => d.ex.length || !had.has(d.id));
  p.next = !p.days.length ? 0 : p.days.includes(next) ? p.days.indexOf(next) : before.filter(d => p.days.includes(d)).length % p.days.length; p.skip = [...new Set([...(p.skip || []), ...groups])]; if (out.length) p.out = out; return p;
};
P.addBack = (p, groups) => { /* returns how many exercises came back */
  let n = 0; const stay = [], back = [], next = p.days[p.next || 0]; (p.out || []).forEach(o => { o.g = o.g.filter(g => !groups.includes(g)); (o.g.length ? stay : back).push(o); });
  back.sort((a, b) => a.d - b.d || a.b.length - b.b.length).forEach(o => { let d = p.days.find(x => x.id === o.day); if (!d) { d = { id: o.day, name: o.name, ex: [] }; if (o.wd) d.wd = o.wd; p.days.splice(Math.min(o.d, p.days.length), 0, d); } if (d.ex.some(e => e.id === o.e.id)) return; d.ex.splice(d.ex.reduce((k, e, i) => (o.b.includes(e.id) ? i + 1 : k), 0), 0, o.e); n++; });
  p.next = Math.max(0, p.days.indexOf(next)); p.skip = (p.skip || []).filter(g => !groups.includes(g)); if (!p.skip.length) delete p.skip; p.out = stay; if (!stay.length) delete p.out; return n;
};

/* exercises that could stand in for this one: same main muscle, then same movement, then rank */
P.alternatives = (ex, lib, have, n) => {
  const g = new Set(ex.p); return lib.filter(x => x.id !== ex.id && x.p.some(m => g.has(m)) && P.canDo(x, have) && (S.countsForVolume(x) === S.countsForVolume(ex)))
    .map(x => { const over = x.p.filter(m => g.has(m)).length / Math.max(x.p.length, ex.p.length); return { x, s: over * 6 + (x.fam === ex.fam ? 3 : 0) + (x.pat === ex.pat ? 3 : 0) + (x.type === ex.type ? 2 : 0) + x.rank * .55 - Math.abs(x.level - ex.level) - (x.log === ex.log ? 0 : 1) }; })
    .sort((a, b) => b.s - a.s).slice(0, n || 12).map(o => o.x);
};

const KIT = {
  full: null,
  home: ['db', 'incline', 'bench', 'bd', 'box'], body: ['pullup', 'box', 'bench', 'sl'], none: ['box', 'bd'],
  garage: ['bb', 'rack', 'bench', 'incline', 'pl', 'pullup', 'dips', 'db', 'ez', 'box', 'bd']
};
P.KIT = KIT;
P.TEMPLATES = [
  ['min2', 'Bare minimum', 'Two short days with exercises paired. Close to the least that still works.', { goal: 'size', days: 2, mins: 35, exp: 'some', level: 'min', pair: true }, 'full'],
  ['start3', 'First three months', 'Three full-body days on stable exercises, stopping 2 reps short of failure.', { goal: 'size', days: 3, mins: 50, exp: 'new', level: 'eff' }, 'full'],
  ['full3', 'Full body, three days', 'Every muscle three times a week. Miss a day and you still trained everything.', { goal: 'size', days: 3, mins: 65, exp: 'some', level: 'std', layout: 'full' }, 'full'],
  ['ul4', 'Upper and lower, four days', 'The usual middle ground between time and volume.', { goal: 'size', days: 4, mins: 60, exp: 'some', level: 'std' }, 'full'],
  ['hyb5', 'Five-day hybrid', 'Upper, lower, push, pull, legs. More volume in shorter workouts.', { goal: 'size', days: 5, mins: 60, exp: 'lots', level: 'std' }, 'full'],
  ['ppl6', 'Push, pull, legs, six days', 'High volume for people who like being in the gym.', { goal: 'size', days: 6, mins: 65, exp: 'lots', level: 'high' }, 'full'],
  ['str3', 'Strength, three days', 'Squat, bench and deadlift each twice a week, one heavy and one lighter.', { goal: 'strength', days: 3, mins: 75, exp: 'some', level: 'eff' }, 'full'],
  ['str4', 'Strength, four days', 'The big four with a heavy and a lighter day each.', { goal: 'strength', days: 4, mins: 75, exp: 'lots', level: 'eff' }, 'full'],
  ['both4', 'Strength and size, four days', 'Heavy first lift of 4 to 6 reps, then muscle work.', { goal: 'both', days: 4, mins: 70, exp: 'some', level: 'std' }, 'full'],
  ['home3', 'Dumbbells at home', 'Dumbbells, an adjustable bench and bands.', { goal: 'size', days: 3, mins: 50, exp: 'some', level: 'std' }, 'home'],
  ['garage4', 'Garage barbell plan', 'Barbell, rack, bench and a pull-up bar.', { goal: 'both', days: 4, mins: 65, exp: 'some', level: 'std' }, 'garage'],
  ['body3', 'Body weight only', 'A pull-up bar, a sturdy chair and socks on a smooth floor.', { goal: 'size', days: 3, mins: 45, exp: 'some', level: 'eff' }, 'body'],
  ['glute4', 'Glutes and legs focus', 'Four days, with extra sets for glutes, hamstrings and quads.', { goal: 'size', days: 4, mins: 60, exp: 'some', level: 'std', focus: ['glu', 'ham', 'qua'] }, 'full'],
  ['arms4', 'Arms and shoulders focus', 'Four days, with extra sets for biceps, triceps and side delts.', { goal: 'size', days: 4, mins: 65, exp: 'some', level: 'std', focus: ['bic', 'tri', 'sde'] }, 'full'],
  ['back3', 'Easy on the lower back', 'No loaded hinging or bars on your back.', { goal: 'size', days: 3, mins: 60, exp: 'some', level: 'std', easyBack: true }, 'full'],
  ['health2', 'General health, two days', 'Meets the guideline of two strength days a week. Machines and dumbbells.', { goal: 'health', days: 2, mins: 45, exp: 'new', level: 'eff' }, 'full'],
  ['fast3', 'Superset plan', 'Pushes paired with pulls and small exercises paired with each other, so three days fit into 45 minutes each.', { goal: 'size', days: 3, mins: 45, exp: 'some', level: 'std', pair: true }, 'full']
];
P.template = (id, lib, extra) => { const t = P.TEMPLATES.find(x => x[0] === id), kit = KIT[t[4]]; const p = P.plan(Object.assign({ have: kit ? new Set(kit) : null }, t[3], extra || {}), lib); p.name = t[1]; p.tpl = id; return p; };
root.Plan = P;
})(typeof window !== 'undefined' ? window : globalThis);
