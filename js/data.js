/* Everything the screens read: library, evidence, settings, plans, history. Cached until something changes. */
(function (root) {
'use strict';
const D = { lib: [], fams: {}, topics: [], trials: [], refs: {}, cats: [], grades: {} }, T = root.TAX, S = root.Store, Sci = root.Sci, U = root.U;
let logVer = 0, setVer = 0, base = {}, eff = {}, words = {};
const region = (() => { try { return new Intl.Locale(navigator.language).maximize().region; } catch (e) { return ''; } })(), LB = ['US', 'LR', 'MM'].includes(region);
S.on(k => { if (k === 'status') return; if (k === 'sync' || k === 'batch' || k === 'wipe' || k.startsWith('log/')) logVer++; if (k === 'sync' || k === 'batch' || k === 'wipe' || k === 'settings' || k === 'exprefs' || k.startsWith('c-')) { setVer++; eff = {}; } });
const memo = (ver, fn) => { let v = -1, r; return () => { const n = ver(); if (n !== v) { v = n; r = fn(); } return r; }; };

D.load = async () => {
  const get = async (f, kind) => { const r = await fetch('data/' + f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r[kind](); };
  const [csv, fams, ev, refs] = await Promise.all([get('exercises.csv', 'text'), get('families.json', 'json'), get('evidence.json', 'json'), get('refs.json', 'json')]);
  D.lib = root.readLibrary(csv); D.lib.forEach((x, i) => { x.i = i; base[x.id] = x; }); fams.forEach(f => { D.fams[f.id] = f; }); Object.assign(D, { topics: ev.topics, trials: ev.trials, cats: ev.cats, grades: ev.grades, refs });
  D.topic = Object.fromEntries(ev.topics.map(t => [t.id, t])); D.trialsFor = {}; ev.trials.forEach(t => t.ex.forEach(id => { (D.trialsFor[id] = D.trialsFor[id] || []).push(t); }));
};

/* ---------- settings ---------- */
const inv0 = { kg: '25:4 20:4 15:2 10:2 5:2 2.5:2 1.25:1 0.5:0', lb: '55:0 45:6 35:2 25:2 10:3 5:2 2.5:1' };
D.newGym = (name, kit) => ({ id: U.id(), name, kit: kit || 'full', items: root.Plan.KIT[kit] || null, steps: { kg: { db: 2, kb: 4, cb: 2.5, mc: 5 }, lb: { db: 5, kb: 10, cb: 5, mc: 10 } }, bars: U.clone(Sci.BARS), inv: Object.assign({}, inv0) });
const DEF = {
  v: 1, onboarded: 0, unit: LB ? 'lb' : 'kg', len: LB ? 'in' : 'cm', dist: LB || region === 'GB' ? 'mi' : 'km', weekStart: ['US', 'CA', 'MX', 'JP', 'BR', 'IN', 'IL', 'KR', 'ZA'].includes(region) ? 0 : 1,
  look: { theme: 'auto', size: 1, density: 'cozy', hand: 'right', days: 'tabs' }, /* days: how a plan shows its days */
  tabs: ['today', 'plan', 'exercises', 'progress', 'evidence'], tabsOff: [], home: ['next', 'week', 'sets', 'records', 'weight', 'evidence'], homeOff: [],
  log: { view: 'focus', effort: 'rir', suggest: true, prev: true, timer: true, /* view: focus = tabs, list = one page */ sound: 'beep', vibrate: true, awake: true, keypad: 'app', sleep: true },
  rest: { heavy: 180, comp: 120, iso: 90, hold: 60 }, count: { half: .5, maxRir: 5, level: 'std', targets: {}, tracked: T.tracked }, formula: 'nuzzo',
  gyms: [Object.assign(D.newGym('My gym', 'full'), { id: 'g1' })], gym: 'g1', food: { lo: 1.6, hi: 2.2 }, standards: true, prog: null, easy: 0
};
D.DEF = DEF;
D.set = memo(() => setVer, () => { const s = S.get('settings') || {}, o = U.clone(DEF); for (const k in s) o[k] = s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) && DEF[k] && typeof DEF[k] === 'object' ? Object.assign(o[k], s[k]) : s[k]; for (const l of ['tabs', 'home']) DEF[l].forEach(x => { if (!o[l].includes(x)) o[l].push(x); }); if (!o.gyms.length) o.gyms = U.clone(DEF.gyms); const G = DEF.gyms[0], two = (a, b) => ({ kg: Object.assign({}, a.kg, b && b.kg), lb: Object.assign({}, a.lb, b && b.lb) }); o.gyms = o.gyms.map(g => Object.assign({}, g, { items: g.items || null, steps: two(G.steps, g.steps), bars: two(G.bars, g.bars), inv: Object.assign({}, G.inv, g.inv) })); return o; });
D.save = (key, val) => { /* 'look.theme', 'dark' */ const s = U.clone(S.get('settings') || {}), p = key.split('.'); if (p.length === 1) s[key] = val; else { const cur = s[p[0]] || {}; cur[p[1]] = val; s[p[0]] = cur; } S.put('settings', s); };
D.prefs = () => S.get('exprefs') || {}; D.pref = id => D.prefs()[id] || {};
D.setPref = (id, patch) => { const p = U.clone(D.prefs()), o = Object.assign({}, p[id], patch); for (const k in o) if (o[k] == null || o[k] === '' || o[k] === false) delete o[k]; if (Object.keys(o).length) p[id] = o; else delete p[id]; S.put('exprefs', p); };

/* ---------- exercises ---------- */
D.customs = memo(() => setVer, () => S.keys('c-').map(k => S.get(k)));
const full = c => Object.assign({ fam: '', needs: [], s: [], uni: false, len: 'M', spine: 0, level: 1, rank: 0, note: '', aka: [], motion: 'stand', type: 'I', mine: true }, c);
D.ex = id => { if (eff[id]) return eff[id]; let x = base[id]; if (!x) { const c = S.get('c-' + id); if (!c) return null; x = full(c); } const p = D.pref(id); if (p.p || p.s) x = Object.assign({}, x, { p: p.p || x.p, s: p.s || [] , edited: true }); if (p.name) x = Object.assign({}, x, { name: p.name, was: x.name }); return (eff[id] = x); };
D.name = id => (D.ex(id) || {}).name || 'Removed exercise';
D.all = memo(() => setVer, () => D.customs().map(c => D.ex(c.id)).concat(D.lib.map(x => D.ex(x.id))));
D.pool = memo(() => setVer, () => { const p = D.prefs(); return D.all().filter(x => !(p[x.id] || {}).hide); });
D.hidden = () => new Set(Object.keys(D.prefs()).filter(k => D.prefs()[k].hide));
D.saveCustom = c => { S.put('c-' + c.id, c); delete words[c.id]; };
D.muscles = ids => ids.map(m => (T.muscles[m] || [m])[0]);
D.where = x => `${D.muscles(x.p).join(', ')} · ${T.equip[x.eq] || 'Other'}`;

const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const SYN = { bb: 'barbell', db: 'dumbbell', dbs: 'dumbbell', dumbell: 'dumbbell', kb: 'kettlebell', bw: 'body weight', bodyweight: 'body weight', calisthenics: 'body weight', pecs: 'chest', pec: 'chest', delts: 'delt', shoulders: 'shoulder', abdominals: 'abs', core: 'abs', quadriceps: 'quads', hamstring: 'hamstrings', hams: 'hamstrings', butt: 'glutes', bum: 'glutes', traps: 'traps', calf: 'cal', legs: 'leg', triceps: 'tricep', biceps: 'bicep', pullup: 'pull up', pullups: 'pull up', pushup: 'push up', pushups: 'push up', pressup: 'push up', chinup: 'chin up', chinups: 'chin up', situp: 'sit up', benchpress: 'bench press', tricep: 'tricep', bicep: 'bicep', rows: 'row', squats: 'squat', curls: 'curl', lunges: 'lunge', dips: 'dip', planks: 'plank', deadlifts: 'deadlift', flys: 'fly', flies: 'fly', flyes: 'fly', smith: 'smith', ups: 'up', raises: 'raise', extensions: 'extension', presses: 'press', pulldowns: 'pulldown', swings: 'swing', carries: 'carry', thrusts: 'thrust', skullcrusher: 'skull crusher', skullcrushers: 'skull crusher' };
const bag = x => (words[x.id] || 0).nm === x.name ? words[x.id] : (words[x.id] = { nm: x.name, n: norm(x.name), a: x.aka.concat(x.was || []).map(norm), all: ' ' + norm([x.name, x.was || '', x.aka.join(' '), T.equip[x.eq], D.muscles(x.p).join(' '), (D.fams[x.fam] || {}).name || '', T.patterns[x.pat] || ''].join(' ')) });
const near = (a, b) => { /* one typo */ if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; } else if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } return e + (a.length - i) + (b.length - j) <= 1; };
D.search = (q, f, list) => {
  f = f || {}; const have = f.fit ? D.have() : null, prefs = D.prefs(), used = D.history(), groups = T.groups; let l = (list || (f.hidden ? D.all().filter(x => (prefs[x.id] || {}).hide) : D.pool())).filter(x => {
    if (f.m && !(groups[f.m] ? groups[f.m][1].some(m => x.p.includes(m)) : x.p.includes(f.m))) return false; if (f.eq && x.eq !== f.eq) return false; if (f.pat && x.pat !== f.pat) return false; if (f.type && x.type !== f.type) return false; if (f.uni && !x.uni) return false; if (f.len && x.len !== 'L') return false; if (f.back && x.spine > 0) return false; if (f.easy && x.level > 1) return false; if (f.fav && !(prefs[x.id] || {}).fav) return false; if (f.mine && !x.mine) return false; if (f.done && !used[x.id]) return false; if (f.tested && !D.trialsFor[x.id]) return false; if (f.fit && !root.Plan.canDo(x, have)) return false; return true; });
  const own = x => ((prefs[x.id] || {}).fav ? 6 : 0) + (used[x.id] ? Math.min(6, 2 + used[x.id].length * .5) : 0) + (x.mine ? 3 : 0), qn = norm(q || '');
  if (!qn) { if (f.sort === 'name') return l.slice().sort((a, b) => a.name.localeCompare(b.name)); if (f.sort === 'recent') return l.slice().sort((a, b) => ((used[b.id] || [{ at: 0 }])[0].at) - ((used[a.id] || [{ at: 0 }])[0].at)); return l.map(x => [x, x.rank + own(x)]).sort((a, b) => b[1] - a[1] || a[0].i - b[0].i).map(a => a[0]); }
  const tk = qn.split(' ').flatMap(t => (SYN[t] || t).split(' ')), run = loose => l.map(x => { const b = bag(x); let s = 0; for (const t of tk) { const w = (' ' + b.n).indexOf(' ' + t); if (w >= 0) s += 10 - Math.min(w / 12, 3); else if (b.all.includes(' ' + t)) s += 5; else if (t.length > 2 && b.all.includes(t)) s += 2; else if (loose && t.length > 3 && b.all.split(' ').some(v => near(t, v) || near(t, v.slice(0, t.length)))) s += 3; else return null; } if (b.n === qn || b.a.includes(qn)) s += 30; else if (b.n.startsWith(qn) || b.a.some(a => a.startsWith(qn))) s += 9; else if (b.n.includes(qn)) s += 5; return [x, s + x.rank * .8 + own(x) - b.n.length * .05]; }).filter(Boolean);
  let r = run(false); if (!r.length) r = run(true); return r.sort((a, b) => b[1] - a[1]).map(a => a[0]);
};
/* names Strong and Hevy use that a search would miss or get wrong */
const KNOWN = { 'ab wheel': 'kneeling-ab-wheel-rollout', 'bent over row barbell': 'barbell-row', 'bent over one arm row dumbbell': 'one-arm-dumbbell-row', 'dumbbell row': 'one-arm-dumbbell-row', 'calf press on leg press': 'leg-press-calf-raise', 'calf press on seated leg press': 'leg-press-calf-raise', 'cycling indoor': 'stationary-bike', 'spinning': 'stationary-bike', 'incline bench press dumbbell': 'incline-dumbbell-press', 'iso lateral row machine': 'machine-row', 'kettlebell swing': 'two-hand-kettlebell-swing', 'kneeling pulldown band': 'band-pulldown', 'reverse fly dumbbell': 'bent-over-dumbbell-reverse-fly', 'rear delt reverse fly dumbbell': 'bent-over-dumbbell-reverse-fly', 'running treadmill': 'treadmill-run', 'seated calf raise': 'seated-calf-raise-machine', 'seated calf raise plate loaded': 'seated-calf-raise-machine', 'seated palms up wrist curl': 'dumbbell-wrist-curl', 'seated palms up wrist curl dumbbell': 'dumbbell-wrist-curl', 'shoulder press plate loaded': 'machine-shoulder-press', 'shoulder press machine plates': 'machine-shoulder-press', 'seated shoulder press machine': 'machine-shoulder-press', 'skullcrusher barbell': 'barbell-skull-crusher', 'skullcrusher dumbbell': 'dumbbell-skull-crusher', 'standing calf raise barbell': 'barbell-calf-raise', 'standing calf raise bodyweight': 'bodyweight-calf-raise', 'standing calf raise smith': 'smith-machine-calf-raise', 'standing calf raise dumbbell': 'two-leg-dumbbell-calf-raise', 'straight leg deadlift band': 'band-romanian-deadlift', 'triceps extension dumbbell': 'two-hand-dumbbell-overhead-extension', 'triceps extension cable': 'overhead-rope-extension', 'triceps pushdown': 'bar-pushdown', 'triceps pushdown cable straight bar': 'bar-pushdown', 'seated cable row v grip cable': 'seated-cable-row', 'single arm lateral raise cable': 'cable-lateral-raise', 'rear delt reverse fly machine': 'reverse-pec-deck', 'low cable fly crossovers': 'low-to-high-cable-fly', 'bayesian curl': 'bayesian-cable-curl', 'step up': 'dumbbell-step-up', 'inverted row bodyweight': 'inverted-row', 'clean barbell': 'clean', 'lunge barbell': 'barbell-walking-lunge', 'reverse grip lat pulldown cable': 'underhand-lat-pulldown', 'incline bench press smith machine': 'incline-smith-machine-press', 'seated incline curl dumbbell': 'incline-dumbbell-curl', 'cable core palloff press': 'pallof-press', 'single arm triceps pushdown cable': 'single-arm-pushdown', 'rear delt reverse fly cable': 'cable-reverse-fly', 'meadows rows barbell': 'single-arm-landmine-row', 'meadows row': 'single-arm-landmine-row', 'band pullaparts': 'band-pull-apart', 'leg raise parallel bars': 'captains-chair-leg-raise', 'l sit hold': 'l-sit', 'walking outdoor': 'walking', 'deadlift high pull': 'clean-high-pull', 'back extension weighted hyperextension': 'weighted-back-extension', 'single leg standing calf raise dumbbell': 'single-leg-dumbbell-calf-raise', 'incline push ups': 'incline-push-up', 'clap push ups': 'clap-push-up', 'decline bench press dumbbell': 'decline-dumbbell-press', 'glute kickback on floor': 'quadruped-hip-extension', 'frog pumps dumbbell': 'frog-pump', 'hip thrust': 'barbell-hip-thrust' };
D.match = name => { /* for imports: the closest library exercise, or null */ const kn = KNOWN[norm(name)]; if (kn && D.ex(kn)) return D.ex(kn); const m = name.match(/^(.*?)\s*\(([^)]*)\)\s*(.*)$/), tries = m ? [`${m[2]} ${m[1]} ${m[3]}`, `${m[1]} ${m[2]}`, name] : [name]; for (const t of tries) { const n = norm(t); for (const x of D.all()) { const b = bag(x); if (b.n === n || b.a.includes(n)) return x; } } for (const t of tries) { const tk = norm(t).split(' ').map(w => SYN[w] || w), r = D.search(t, {}, D.all())[0]; if (r) { const w = bag(r).n.split(' '); if (Math.abs(w.length - tk.join(' ').split(' ').length) <= 1) return r; } } return null; };

/* ---------- gym and units ---------- */
const parseInv = s => Object.fromEntries(String(s || '').split(' ').filter(Boolean).map(p => p.split(':').map(Number)));
D.gym = memo(() => setVer, () => { const s = D.set(), g = s.gyms.find(x => x.id === s.gym) || s.gyms[0]; return Object.assign({}, g, { inv: { kg: parseInv(g.inv.kg), lb: parseInv(g.inv.lb) } }); });
D.parseInv = parseInv; D.have = () => { const g = D.gym(); return g.items ? new Set(g.items) : null; };
D.unit = id => D.pref(id).unit || D.set().unit;
D.ctx = id => ({ unit: D.unit(id), gym: D.gym(), pref: D.pref(id), now: Date.now(), bw: D.bw(), rpe: D.set().log.effort === 'rpe' });
D.rest = (id, lo) => { const p = D.pref(id); return p.rest != null ? p.rest : Sci.restFor(D.ex(id), lo, D.set().rest); };

/* ---------- history ---------- */
D.workouts = memo(() => logVer, () => S.keys('log/').map(k => S.get(k)).filter(Boolean).sort((a, b) => b.start - a.start));
D.saveWorkout = w => { const y = new Date(w.start).getFullYear(); S.batch(() => { S.keys('log/').forEach(k => { if (k.endsWith('/' + w.id) && k !== `log/${y}/${w.id}`) S.del(k, true); }); S.put(`log/${y}/${w.id}`, w, true); const m = S.get('meta') || { years: [] }; if (!(m.years || []).includes(y)) S.put('meta', Object.assign({}, m, { years: [...(m.years || []), y].sort() }), true); }); };
D.dropWorkout = id => { const k = S.keys('log/').find(x => x.endsWith('/' + id)); if (k) S.del(k); };
D.workout = id => D.workouts().find(w => w.id === id);
D.history = memo(() => logVer, () => { const o = {}; D.workouts().forEach(w => (w.ex || []).forEach(e => { if (Sci.working(e).length) (o[e.id] = o[e.id] || []).push({ at: w.start, u: e.u, sets: e.sets, wid: w.id, wname: w.name, note: e.note }); })); return o; });
D.hist = id => D.history()[id] || [];
D.bodyLog = memo(() => S.ver, () => S.keys('body-').flatMap(k => (S.get(k) || {}).list || []).sort((a, b) => a.t - b.t));
D.weights = memo(() => S.ver, () => D.bodyLog().filter(e => e.k === 'weight'));
D.addBody = e => { const y = new Date(e.t).getFullYear(), k = 'body-' + y, l = U.clone((S.get(k) || {}).list || []).filter(x => x.id !== e.id && !(x.k === e.k && U.key(x.t) === U.key(e.t))); l.push(Object.assign({ id: U.id() }, e)); l.sort((a, b) => a.t - b.t); S.put(k, { list: l }); };
D.dropBody = id => { S.keys('body-').forEach(k => { const l = S.get(k).list || []; if (l.some(e => e.id === id)) S.put(k, { list: l.filter(e => e.id !== id) }); }); };
D.bw = at => { const l = D.weights(); if (!l.length) return null; let b = l[0]; for (const e of l) if (e.t <= (at || Date.now()) + 432e5) b = e; return b.v; }; /* kg */
/* best set of every session for one lift, oldest first */
D.series = id => { const ex = D.ex(id); if (!ex) return []; return D.hist(id).map(e => { const b = Sci.bestSet(e, ex, D.set().formula, D.bw(e.at)); return b && Object.assign({ t: e.at, wid: e.wid }, b); }).filter(Boolean).reverse(); };
/* every time a lift beat its own past best; the first workout of a lift sets the mark and is not a record. The heaviest set is the one with the most reps at that weight. */
D.records = memo(() => logVer * 1e6 + setVer, () => {
  const best = {}, ev = [], f = D.set().formula; D.workouts().slice().reverse().forEach(w => (w.ex || []).forEach(e => {
    const ex = D.ex(e.id), ws = Sci.working(e); if (!ex || !ws.length) return; const b = best[e.id] || (best[e.id] = {}), had = b.n; b.n = 1; const hit = (k, v, x) => { if (v == null || !(v > 0)) return; if (had && b[k] && v > b[k].v * 1.0005) ev.push(Object.assign({ id: e.id, k, v, old: b[k].v, t: w.start, wid: w.id }, x)); if (!b[k] || v > b[k].v || (k === 'w' && v === b[k].v && x.r > b[k].r)) b[k] = Object.assign({ v, t: w.start }, x); };
    const s = Sci.bestSet(e, ex, f, D.bw(w.start)); if (s && !s.rough) hit('e1', s.e1, { kg: s.kg, r: s.r, u: e.u }); if (ex.log === 'wr' || ex.log === 'bw' || ex.log === 'wd' || ex.log === 'wt') { const t = ws.reduce((a, c) => ((c.w || 0) > (a.w || 0) || ((c.w || 0) === (a.w || 0) && c.r > a.r) ? c : a), ws[0]); if (t.w > 0) hit('w', Sci.toKg(t.w, e.u), { r: t.r, w: t.w, u: e.u }); }
    if (ex.log === 'r' || (ex.log === 'bw' && !ws.some(x => x.w > 0))) hit('r', Math.max(...ws.map(x => x.r || 0)), {}); if (ex.log === 't') hit('t', Math.max(...ws.map(x => x.t || 0)), {}); if (ex.log === 'dt') hit('d', Math.max(...ws.map(x => D.metres(x.d || 0, e.du))), { du: e.du }); })); return { best, ev: ev.reverse() };
});
const METRES = { m: 1, yd: .9144, km: 1000, mi: 1609.344 }; D.metres = (d, u) => d * (METRES[u] || 1);
D.REC = { e1: 'Estimated max', w: 'Heaviest set', r: 'Most reps', t: 'Longest hold', d: 'Longest distance' };
D.vol = (from, to) => { const c = D.set().count; return Sci.volume(D.workouts().filter(w => w.start >= from && w.start < to), D.ex, T.groups, { half: c.half, maxRir: c.maxRir }); };
D.target = g => { const c = D.set().count; if (c.targets[g] != null) return c.targets[g]; const b = Sci.LEVELS[c.level][1]; const p = D.prog(); if (p && p.target && p.level === c.level && p.target[g]) return Math.round(p.target[g]); return g === 'fde' ? Math.round(b * .6) : ['cal', 'abs', 'rde'].includes(g) ? Math.round(b * .75) : b; };
/* the muscles whose weekly sets are shown: the tracked ones, without those left out of the plan in use */
D.tracked = p => { const q = p || D.prog(), out = (q && q.skip) || []; return D.set().count.tracked.filter(g => !out.includes(g)); };
D.groupName = g => T.groups[g][0]; D.week0 = t => U.weekOf(t || Date.now(), D.set().weekStart);
/* strength days this week, for the health guideline */
D.strengthDays = (from, to) => new Set(D.workouts().filter(w => w.start >= from && w.start < to && (w.ex || []).some(e => { const x = D.ex(e.id); return x && Sci.countsForVolume(x) && Sci.working(e).length; })).map(w => U.key(w.start))).size;

/* ---------- plans ---------- */
D.programs = () => S.keys('p-').map(k => S.get(k)).sort((a, b) => (b.made || 0) - (a.made || 0));
D.prog = () => { const id = D.set().prog; return id ? S.get('p-' + id) || null : null; };
D.saveProg = p => S.put('p-' + p.id, p);
D.useProg = id => D.save('prog', id);
D.adopt = (plan, extra) => { const p = Object.assign({ id: U.id(), name: plan.name, days: plan.days.filter(d => d.ex.length).map(d => ({ id: U.id(), name: d.name, ex: d.ex })), next: 0, made: Date.now(), level: plan.level, target: plan.target, from: plan.made || null }, plan.made && (plan.made.skip || []).length ? { skip: plan.made.skip } : null, extra || {}); S.batch(() => { S.put('p-' + p.id, p, true); const s = U.clone(S.get('settings') || {}); s.prog = p.id; s.onboarded = s.onboarded || Date.now(); s.count = Object.assign({}, s.count, { level: plan.level || 'std' }); S.put('settings', s, true); }); return p; };
/* which day comes next: fixed weekdays when any are set, otherwise simply the next one in line */
D.nextDay = p => { if (!p || !p.days.length) return 0; const wd = p.days.map((d, i) => [d.wd || [], i]).filter(x => x[0].length); if (wd.length) { const t = new Date(), doneToday = new Set(D.workouts().filter(w => U.key(w.start) === U.key(Date.now()) && w.prog === p.id).map(w => w.day)); for (let k = 0; k < 7; k++) { const g = (t.getDay() + k) % 7, hit = wd.find(x => x[0].includes(g) && !(k === 0 && doneToday.has(p.days[x[1]].id))); if (hit) return hit[1]; } } return Math.min(p.next || 0, p.days.length - 1); };
D.dayMins = d => root.Plan.minutes(d, D.ex, false, (e, x) => (e.rest != null ? e.rest : D.rest(e.id, e.lo)));
D.easy = () => D.set().easy > Date.now();
D.fatigue = () => { const s = {}; for (const id in D.history()) { const v = D.series(id).filter(p => p.t > Date.now() - 6048e5 * 8); if (v.length >= 4) s[id] = v; } return Sci.fatigue(s); };
root.D = D;
})(window);
