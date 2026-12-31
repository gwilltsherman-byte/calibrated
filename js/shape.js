/* Every record is checked on its way in, whether it comes from this device, the account or a backup file:
   numbers are numbers, choices are known choices, text has a length. What does not fit is left out.
   Fields this version does not know are kept as they are. */
(function (root) {
'use strict';
const T = root.TAX, NO = undefined, keys = Object.keys, UNSAFE = ['__proto__', 'constructor', 'prototype'], COLORS = ['red', 'blue', 'yellow', 'green', 'black', 'white'];
const num = (lo, hi) => v => { if (v === '' || (typeof v !== 'number' && typeof v !== 'string')) return NO; const n = +v; return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : NO; };
const whole = (lo, hi) => { const f = num(lo, hi); return v => { const n = f(v); return n === NO ? NO : Math.round(n); }; };
const text = max => v => (typeof v === 'string' ? v.slice(0, max) : typeof v === 'number' ? String(v) : NO);
const id = v => (typeof v === 'string' && /^[\w.~:@+-]{1,120}$/.test(v) && !UNSAFE.includes(v) ? v : NO);
const one = list => v => (list.includes(v) ? v : NO), flag = v => (typeof v === 'boolean' || typeof v === 'number' ? v : NO), nul = f => v => (v === null ? null : f(v)), obj = v => v && typeof v === 'object' && !Array.isArray(v);
const list = (f, max) => v => (Array.isArray(v) ? v.slice(0, max || 500).map(x => f(x)).filter(x => x !== NO && x !== null) : NO);
const map = (f, known) => v => { if (!obj(v)) return NO; const o = {}; for (const k of keys(v)) { if (UNSAFE.includes(k) || (known && !known.includes(k))) continue; const x = f(v[k]); if (x !== NO) o[k] = x; } return o; };
/* fields: checks by name. need: without these the record is useless. fill: used when a field is missing or wrong */
const rec = (fields, need, fill) => v => { if (!obj(v)) return NO; const o = {}; for (const k of keys(v)) { if (UNSAFE.includes(k)) continue; if (!Object.prototype.hasOwnProperty.call(fields, k)) { o[k] = v[k]; continue; } const x = fields[k](v[k]); if (x !== NO) o[k] = x; } if (fill) for (const k of keys(fill)) if (o[k] === NO || o[k] === null) o[k] = JSON.parse(JSON.stringify(fill[k])); return (need || []).every(k => o[k] !== NO && o[k] !== null) ? o : NO; };

const time = num(0, 9e13), sec = num(0, 3600), HEX = /^#[0-9a-f]{6}$/i, color = v => (COLORS.includes(v) || (typeof v === 'string' && HEX.test(v)) ? v : NO), unit = one(['kg', 'lb']), muscles = list(one(keys(T.muscles)), 40), groups = keys(T.groups), hex = v => (typeof v === 'string' && HEX.test(v) ? v : NO), both = f => rec({ kg: f, lb: f });
const LOOK = rec({ theme: one(['auto', 'light', 'dark', 'black']), accent: one(COLORS.concat('custom')), custom: hex, size: num(.8, 1.4), density: one(['cozy', 'compact']), corners: one(['sharp', 'soft', 'round']), motion: one(['auto', 'on', 'off']), hand: one(['left', 'right']), plates: one(['comp', 'iron']) });
const TABS = list(one(['today', 'plan', 'exercises', 'progress', 'evidence'])), HOME = list(one(['next', 'week', 'sets', 'records', 'weight', 'evidence']));
const GYM = rec({ id, name: text(80), kit: id, items: nul(list(one(keys(T.items)))), steps: both(map(num(.01, 200), ['db', 'kb', 'cb', 'mc'])), bars: both(map(num(0, 500), ['bb', 'ez', 'tb', 'sm'])), inv: both(v => (typeof v === 'string' && /^(\d+(\.\d+)?:\d+( |$))*$/.test(v) ? v : NO)) }, ['id'], { name: 'Gym' });
const SETTINGS = rec({ v: flag, onboarded: time, unit, len: one(['cm', 'in']), dist: one(['km', 'mi']), weekStart: whole(0, 6), look: LOOK, tabs: TABS, tabsOff: TABS, home: HOME, homeOff: HOME,
  log: rec({ view: one(['focus', 'list']), effort: one(['rir', 'rpe', 'off']), suggest: flag, prev: flag, draw: one(['load', 'figure', 'none']), timer: flag, sound: one(['beep', 'bell', 'low', 'off']), vibrate: flag, awake: flag, keypad: one(['app', 'phone']), sleep: flag }),
  rest: map(sec, ['heavy', 'comp', 'iso', 'hold']), count: rec({ half: num(0, 1), maxRir: num(0, 10), level: one(keys(root.Sci.LEVELS)), targets: map(num(0, 100), groups), tracked: list(one(groups)) }), formula: one(keys(root.Sci.FORMULAS)), gyms: list(GYM, 40), gym: id, food: map(num(0, 10), ['lo', 'hi']), standards: flag, prog: nul(id), before: nul(id), easy: time });
const PREFS = map(rec({ name: text(120), note: text(4000), fav: flag, hide: flag, rest: sec, step: num(.01, 200), bar: num(0, 500), unit, p: muscles, s: muscles }));
const SLOT = { sets: whole(1, 40), lo: nul(num(0, 1e5)), hi: nul(num(0, 1e5)), rir: nul(num(0, 10)), rest: nul(sec) };
const LEVEL = nul(one(keys(root.Sci.LEVELS)));
const PLAN = rec({ id, name: text(120), made: time, next: whole(0, 100), level: LEVEL, target: map(num(0, 200), groups), demo: flag, days: list(rec({ id, name: text(80), color, wd: list(whole(0, 6), 7), ex: list(rec(Object.assign({ id, ss: nul(id), note: text(4000) }, SLOT), ['id'], { sets: 3, lo: 8, hi: 12 }), 100) }, ['id'], { name: 'Day', color: 'red', ex: [] }), 40) }, ['id'], { name: 'Plan', days: [] });
const SET = rec({ k: one(['n', 'w', 'd', 'f']), done: flag, w: nul(num(-5000, 5000)), r: nul(num(0, 1e5)), t: nul(num(0, 1e6)), d: nul(num(0, 1e7)), rir: nul(num(0, 20)), at: time }, [], { k: 'n' });
const entry = fill => rec({ id, u: unit, slot: rec(SLOT), sets: list(SET, 300), ss: id, note: text(4000), du: one(['m', 'yd', 'km', 'mi']), from: id, rest: sec }, ['id'], Object.assign({ u: 'kg', sets: [] }, fill));
const work = f => ({ id, start: time, end: time, name: text(120), color, prog: id, day: id, sleep: one(['good', 'ok', 'bad', 'skip']), note: text(8000), gym: id, easy: flag, demo: flag, ex: list(f, 200) });
const LOG = rec(work(entry()), ['id', 'start'], { name: 'Workout', color: 'red', ex: [] });
const at = rec({ e: whole(0, 199), s: whole(0, 299) }, ['e', 's']), LIVE = rec(Object.assign(work(entry({ slot: { sets: 3, lo: 8, hi: 12, rir: 2 } })), { cur: whole(0, 199), units: text(12), ask: nul(v => (obj(v) ? at(v) : NO)), rest: nul(rec({ end: time, total: num(0, 7200), e: whole(0, 199) }, ['end'])) }), ['id', 'start'], { name: 'Workout', color: 'red', ex: [], cur: 0 });
const OWN = rec({ id, name: text(120), eq: one(keys(T.equip)), pat: one(keys(T.patterns)), p: muscles, s: muscles, log: one(keys(T.logs)), uni: flag, type: one(['C', 'I']), motion: v => (root.Fig && root.Fig.has(v) ? v : NO), note: text(4000), fam: text(80), needs: list(one(keys(T.items))), len: one(['S', 'M', 'L']), spine: whole(0, 2), level: whole(1, 3), rank: whole(0, 9), aka: list(text(120), 40), mine: flag }, ['id'], { name: 'My exercise', eq: 'ot', pat: 'hpush', p: [], s: [], log: 'wr', type: 'I', motion: 'stand' });
const BODY = rec({ list: list(rec({ id, t: time, k: id, v: num(0, 1e5), demo: flag }, ['id', 't', 'k', 'v']), 5000) }, [], { list: [] }), META = rec({ years: list(whole(1970, 2200), 200) });

const own = (f, k, pre) => d => (obj(d) ? f(Object.assign({}, d, { id: k.slice(pre) })) : NO); /* a record is always called what its key says */
const pick = k => (k === 'settings' ? SETTINGS : k === 'exprefs' ? PREFS : k === 'meta' ? META : k === 'active' ? LIVE : k.startsWith('p-') ? own(PLAN, k, 2) : k.startsWith('c-') ? own(OWN, k, 2) : k.startsWith('log/') ? own(LOG, k, k.lastIndexOf('/') + 1) : k.startsWith('body-') ? BODY : null);
/* the checked record, or undefined when nothing useful is left */
const check = (k, d) => { const f = pick(k); if (!f) return d; let o; try { o = f(d); } catch (e) { return NO; } if (!o) return NO;
  if (k === 'active') { const n = o.ex.length; if (o.cur >= n) o.cur = Math.max(0, n - 1); if (o.ask && !(o.ex[o.ask.e] && o.ex[o.ask.e].sets[o.ask.s])) o.ask = null; if (o.rest && o.rest.e >= n) o.rest = null; }
  if (k.startsWith('log/') && !(o.end >= o.start)) o.end = o.start; return o; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
root.Shape = { check, esc, color: c => (COLORS.includes(c) || c === 'chrome' ? c : 'black'), hex: c => hex(c) !== NO };
})(typeof window !== 'undefined' ? window : globalThis);
