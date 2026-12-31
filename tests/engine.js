/* Run from the project folder:  jsc tests/engine.js   (JavaScriptCore ships with macOS) */
globalThis.window = globalThis; ['taxonomy', 'csv', 'science', 'planner'].forEach(f => load('js/' + f + '.js'));
const lib = readLibrary(read('data/exercises.csv')), by = {}; lib.forEach(x => { by[x.id] = x; });
const ev = JSON.parse(read('data/evidence.json')), refs = JSON.parse(read('data/refs.json')), fams = JSON.parse(read('data/families.json'));
let ok = 0, bad = 0; const t = (name, cond, extra) => { if (cond) ok++; else { bad++; print('FAIL ' + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); } };
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6), S = Sci, look = id => by[id];
/* data */
t('ids unique', Object.keys(by).length === lib.length); t('families exist', lib.every(x => fams.some(f => f.id === x.fam)));
t('trial links', ev.trials.every(x => x.ex.every(e => by[e]))); t('refs resolve', ev.topics.concat(ev.trials).every(x => x.r.every(r => refs[r] && refs[r].p && refs[r].t)));
/* published anchors */
t('nuzzo 80%', near(S.pctFor(9.75, 'gen'), 80)); t('nuzzo bench', near(S.pctFor(8.82, 'bench'), 80)); t('nuzzo press', near(S.pctFor(13.05, 'legpress'), 80));
t('single = max', S.e1rm(150, 1, 0, 'nuzzo') === 150); for (const m in S.TABLES) { let p = 101; for (let r = 1; r < 50; r += .5) { const q = S.pctFor(r, m); t('monotone ' + m, q <= p); p = q; } for (let r = 1; r < 30; r += 1) t('inverse ' + m + r, near(S.repsAt(S.pctFor(r, m), m), r, .01)); }
const rg = S.e1rmRange(100, 9.75, 0, 'gen'), e = S.e1rm(100, 9.75, 0, 'nuzzo', 'gen'); t('range brackets estimate', rg[0] < e && rg[1] > e, [rg, e]);
t('spread at 80% is 2.5 reps', near(.655 + .19 * 9.75, 2.51, .01) && near(.655 + .19 * 19.53, 4.37, .01));
t('tiers', [3.9, 4, 5, 10.9, 11, 18.9, 19, 29.9, 30].map(S.tier).join() === 'below,min,eff,eff,mid,mid,high,high,max');
/* counting */
const G = TAX.groups, bp = by['barbell-bench-press'], sq = by['barbell-back-squat'];
t('bench counts', JSON.stringify(S.groupShare(bp, .5, G)) === JSON.stringify({ chest: 1, fde: .5, tri: .5 }), S.groupShare(bp, .5, G));
const wk = [{ ex: [{ id: bp.id, u: 'kg', sets: [{ w: 40, r: 10, k: 'w' }, { w: 80, r: 8, rir: 2 }, { w: 80, r: 8, rir: 9 }, { w: 80, r: 7 }, { w: 0, r: 0 }] }] }], v = S.volume(wk, look, G, { half: .5 });
t('warm-ups, empty and easy sets ignored', v.chest === 2 && v.tri === 1, v); t('half slider', S.volume(wk, look, G, { half: .3 }).tri === .6);
/* plates */
const I = S.DEFAULT_INV; for (const [w, b, u] of [[100, 20, 'kg'], [142.5, 20, 'kg'], [225, 45, 'lb'], [300, 20, 'kg'], [22.5, 20, 'kg']]) { const p = S.plates(w, b, I[u], u); t('plates ' + w, near(p.total, w) && near(b + 2 * p.side.reduce((a, c) => a + c, 0), p.total) && p.side.every((x, i) => !i || x <= p.side[i - 1]), p); }
t('odd pairs solved', S.plates(80, 20, { 25: 1, 20: 1, 15: 2 }, 'kg').total === 80, S.plates(80, 20, { 25: 1, 20: 1, 15: 2 }, 'kg')); t('never overshoots', S.plates(61, 20, I.kg, 'kg').total === 60); t('unit round trip', near(S.conv(S.conv(135, 'lb', 'kg'), 'kg', 'lb'), 135));
/* suggestions */
const now = Date.now(), H = (w, r, d, rir, u) => ({ at: now - d * 864e5, u: u || 'kg', sets: r.map(x => ({ w, r: x, rir })) }), sug = (ex, h, slot, c) => S.suggest(ex, Object.assign({ sets: 3, lo: 6, hi: 10, rir: 2 }, slot), h, Object.assign({ unit: 'kg', now }, c));
t('up', sug(bp, [H(80, [10, 10, 10], 3, 2)]).w === 82.5); t('same', sug(bp, [H(80, [10, 9, 8], 3, 1)]).w === 80); t('first miss repeats', sug(bp, [H(80, [5, 5, 4], 3)]).w === 80); t('second miss drops', sug(bp, [H(80, [5, 5, 4], 3), H(80, [5, 5, 5], 6)]).w < 80);
t('break eases', sug(bp, [H(80, [10, 9, 8], 30)]).kind === 'back'); t('easy sets go up early', sug(bp, [H(80, [8, 8, 8], 3, 4)]).kind === 'up'); t('not after one easy set', sug(bp, [H(80, [10], 3, 5)]).kind === 'same');
t('lb history, kg gym', near(sug(bp, [H(176.37, [10, 10, 10], 3, 2, 'lb')]).w, 82.5, .01), sug(bp, [H(176.37, [10, 10, 10], 3, 2, 'lb')]));
const lr = by['dumbbell-lateral-raise']; t('big jump needs extra reps', sug(lr, [H(8, [15, 15, 15], 3, 1)], { lo: 10, hi: 15 }).kind === 'same' && sug(lr, [H(8, [17, 17, 17], 3, 1)], { lo: 10, hi: 15 }).kind === 'up');
t('assisted goes down', sug(by['machine-assisted-pull-up'], [H(30, [10, 10, 10], 3, 1)]).w === 25); t('pull-up adds load', sug(by['pull-up'], [H(0, [10, 10, 10], 3, 1)]).w > 0); { const hs = { lo: 20, hi: 45 }, hd = (...a) => [{ at: now - 864e5, u: 'kg', sets: a.map(t => ({ t, w: 10 })) }]; t('hold adds time', sug(by['forearm-plank'], hd(30, 35), hs).t === 40); t('long holds get harder, not longer', /harder/.test(sug(by['forearm-plank'], hd(45, 50, 45), hs).head)); const wp = sug(by['weighted-plank'], hd(45, 45, 46), hs); t('weighted hold adds weight', wp.w > 10 && wp.t === 20, wp); }
t('assisted starts with help', /plenty of help/.test(sug(by['machine-assisted-pull-up'], []).why)); t('no "0 reps left"', !/about 0/.test(sug(by['pull-up'], [], { rir: 0 }).why));
/* the texts speak of the effort scale that was chosen */
{ const e = by['barbell-bench-press'], h = [H(60, [9, 9, 9], 3, 4)], a = sug(e, h), b = sug(e, h, {}, { rpe: true }); t('an easy last time is told in RIR', a.kind === 'up' && /RIR 4/.test(a.why) && /RIR 2/.test(a.why) && !/RPE/.test(a.why), a.why); t('or in RPE', b.w === a.w && /RPE 6/.test(b.why) && /RPE 8/.test(b.why) && !/RIR/.test(b.why), b.why); t('a first time names the target', /RIR 2/.test(sug(e, []).why) && /RPE 8/.test(sug(e, [], {}, { rpe: true }).why)); }
{ const g = sug(by['pull-up'], [H(5, [10, 10, 10], 3, 2)], {}, { bw: 80 }); t('weighted pull-up: small real step', g.kind === 'up' && g.w > 5 && g.r[0] === 8, g); /* 85 to 87.5 kg in all: 12 reps to failure becomes about 10.6, less 2 in reserve */ t('weighted pull-up without a body weight still answers', sug(by['pull-up'], [H(5, [10, 10, 10], 3, 2)]).kind === 'up'); t('pull-up never talks of a 100% jump', !/% heavier/.test(sug(by['pull-up'], [H(2.5, [10, 10, 9], 3, 2)]).why)); }
t('every log type answers', Object.keys(TAX.logs).every(l => { const x = lib.find(y => y.log === l); return ['first', 'up', 'same'].includes(sug(x, []).kind) && !!sug(x, [{ at: now - 864e5, u: 'kg', sets: [{ w: 20, r: 8, t: 30, d: 1000 }] }]).head; }));
/* a log in the other unit gives weights this gym can load, and says why a rep target runs past the range */
[['barbell-bench-press', 140], ['seated-dumbbell-shoulder-press', 30], ['machine-lateral-raise', 20], ['lat-pulldown', 115], ['barbell-back-squat', 185]].forEach(([id, w]) => { const e = by[id], g = S.suggest(e, { sets: 3, lo: 8, hi: 12, rir: 1 }, [H(w, [10, 10, 10], 5, 2, 'lb')], { unit: 'kg', now }); t('kg from a lb log ' + id + ' ' + g.w, Math.abs(S.roundLoad(g.w, e, null, 'kg') - g.w) < 1e-6 && Math.abs(g.w - w * .45359) < 3); });
{ const e = by['machine-lateral-raise'], g = S.suggest(e, { sets: 3, lo: 10, hi: 15, rir: 1 }, [H(20, [12, 12, 12], 5, 2, 'lb')], { unit: 'lb', now }); t('long rep target is explained', /heavier, so build to 17 reps/.test(g.why)); }
t('warm-ups rise and stay below', S.warmups(140, sq, 3, null, 'kg').every((x, i, a) => x.w < 140 && (!i || x.w > a[i - 1].w))); t('fatigue needs several lifts', !S.fatigue({ a: [{ e1: 100 }, { e1: 101 }, { e1: 95 }, { e1: 94 }] }).suggest);
const f3 = {}; 'abc'.split('').forEach(k => { f3[k] = [{ e1: 100 }, { e1: 101 }, { e1: 95 }, { e1: 94 }]; }); t('fatigue fires', S.fatigue(f3).suggest); { const wk = 6048e5, up = Array.from({ length: 10 }, (_, i) => ({ t: i * wk, v: 100 + i })), odd = up.concat([{ t: 10 * wk, v: 80 }]); t('trend up', near(S.trend(up).perMonth, 4.348, .01), S.trend(up)); t('trend ignores one bad day', S.trend(odd).perMonth > 3, S.trend(odd)); t('trend needs four', S.trend(up.slice(0, 3)) === null); } t('protein', S.protein(80).join() === '130,175');
/* plans */
let n = 0; const kits = [null].concat(Object.values(Plan.KIT).filter(Boolean).map(k => new Set(k)));
/* optional: jsc tests/engine.js -- <days>  builds only the plans for that many days, so the six parts can run side by side */
const only = typeof arguments !== 'undefined' && +arguments[0] || 0;
for (const goal in Plan.GOALS) for (let days = 1; days <= 6; days++) if (!only || only === days) for (const mins of [30, 45, 60, 90]) for (const exp in Plan.EXP) for (const have of kits) for (const pair of [false, true]) {
  const focus = n % 5 === 0 ? ['bic', 'sde'] : n % 7 === 0 ? ['glu'] : [], easyBack = n % 3 === 0; n++;
  const p = Plan.plan({ goal, days, mins, exp, have, pair, focus, easyBack }, lib), at = `${goal} ${days}d ${mins}m ${exp} kit${kits.indexOf(have)} ${pair}`;
  t('days ' + at, p.days.length === days); const pv = S.planVolume(p.days, look, G, .5);
  p.days.forEach((d, i) => {
    t('has work ' + at, d.ex.length >= 2, d); t('no repeats ' + at, new Set(d.ex.map(x => x.id)).size === d.ex.length); t('fits time ' + at, d.mins <= mins * 1.2 + 6, [d.mins, d.ex.length]); t('equipment ' + at, d.ex.every(x => Plan.canDo(by[x.id], have)));
    t('session cap ' + at, Object.values(pv.days[i]).every(x => x <= 13.5), pv.days[i]); if (easyBack) t('easy back ' + at, d.ex.every(x => by[x.id].spine === 0)); if (exp === 'new') t('beginner ' + at, d.ex.every(x => by[x.id].level < 3 || by[x.id].rank >= 9), d.ex.map(x => x.id));
    const ss = {}; d.ex.forEach((x, k) => { if (x.ss) (ss[x.ss] = ss[x.ss] || []).push(k); }); t('pairs adjacent ' + at, Object.values(ss).every(a => a.length === 2 && a[1] === a[0] + 1), ss);
  });
}
/* body parts left out of a plan */
const PT = TAX.parts, grp = (...l) => l.flatMap(k => PT[k][1]), six = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core'];
t('every muscle belongs to one part', Object.keys(G).every(g => Object.values(PT).filter(x => x[1].includes(g)).length === 1));
const cuts = [...six.map(k => grp(k)), ...six.map(k => grp(...six.filter(z => z !== k))), grp('arms', 'core'), grp('chest', 'legs'), grp('back', 'arms', 'core'), ['cal'], ['bic', 'tri'], ['qua', 'lbk']];
for (const goal in Plan.GOALS) for (let days = 1; days <= 6; days++) if (!only || only === days) for (const skip of cuts) for (const have of [null, kits[1], kits[4]]) for (const exp of ['new', 'lots']) {
  const inp = { goal, days, mins: 60, exp, have, focus: ['bic'] }, p = Plan.plan(Object.assign({ skip }, inp), lib), out = new Set(skip), at = `${goal} ${days}d ${exp} kit${kits.indexOf(have)} without ${skip.join('+')}`; n++;
  t('left out: ' + at, p.days.every(d => d.ex.every(e => Plan.goes(by[e.id], out) === 0)), p.days.flatMap(d => d.ex.map(e => e.id)).filter(id => Plan.goes(by[id], out))); t('same number of days, or says why not ' + at, p.days.length === days || p.notes.some(x => /enough to do|No exercise fits/.test(x)), p.days.length); t('nothing is empty ' + at, (have || p.days.length > 0) && p.days.every(d => d.ex.length > 0), p.days.map(d => d.ex.length));
  t('fits time ' + at, p.days.every(d => d.mins <= 78)); t('no target for it ' + at, skip.every(g => p.target[g] == null)); t('keeps a note of it ' + at, p.made.skip.length === out.size); t('names differ ' + at, new Set(p.days.map(d => d.name)).size === p.days.length, p.days.map(d => d.name)); t('never blames the equipment ' + at, have || !p.notes.some(x => /equipment\.$/.test(x) && /^No /.test(x)), p.notes);
}
{ const two = s => JSON.stringify(Plan.plan(Object.assign({ goal: 'size', days: 4, mins: 60, exp: 'some' }, s), lib)); t('leaving nothing out changes nothing', two({}) === two({ skip: [] }));
  const legs = grp('legs'), mk = () => { const p = Plan.template('ul4', lib); p.next = 1; p.days[2].wd = [4]; return JSON.parse(JSON.stringify(p)); }, set = new Set(legs), all = p => new Set(p.days.flatMap(d => d.ex.map((e, i) => (Plan.goes(by[e.id], set) === 2 ? d.id + ':' + i : null)).filter(Boolean)));
  const a = mk(), was = JSON.stringify(a.days), cnt = a.days.reduce((s, d) => s + d.ex.length, 0); Plan.leaveOut(a, legs, all(a), look); t('leg exercises are gone', a.days.every(d => d.ex.every(e => Plan.goes(by[e.id], set) < 2)) && a.skip.length === legs.length, a.days); t('next day still exists', a.next < a.days.length);
  t('their places are kept', a.out.length === cnt - a.days.reduce((s, d) => s + d.ex.length, 0)); Plan.addBack(a, ['cal']); t('one muscle can come back alone', a.days.some(d => d.ex.some(e => by[e.id].p.includes('cal'))) && !a.skip.includes('cal') && a.skip.includes('qua')); Plan.addBack(a, legs); t('adding the part back restores the plan', JSON.stringify(a.days) === was && !a.skip && !a.out, a.days);
  const one = Plan.template('body3', lib), k = new Set(one.days.flatMap(d => d.ex.map((e, i) => d.id + ':' + i))); Plan.leaveOut(one, legs, k, look); t('a plan can be emptied without breaking', one.days.length === 0 && one.next === 0); t('squat goes with legs, a deadlift with legs, a bench press stays', Plan.goes(sq, set) === 2 && Plan.goes(by['barbell-deadlift'], set) === 2 && Plan.goes(bp, set) === 0); }
t('templates', Plan.TEMPLATES.every(x => Plan.template(x[0], lib).days.length > 0)); t('alternatives', Plan.alternatives(bp, lib, null).slice(0, 6).every(x => x.p.includes('mch') && x.id !== bp.id));
print(`${ok} checks passed, ${bad} failed, ${n} plans built`); if (bad) quit(1);
