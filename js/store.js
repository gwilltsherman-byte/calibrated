/* Your data. Saved on this device first. Inside claude.ai it is also copied to your account; on the website this device has the only copy.
   Every record is {d: data, u: time of last change, del: 1 when deleted}. The newest change wins on every device. */
(function (root) {
'use strict';
const S = { docs: {}, ver: 0, status: 'local', why: '', mode: 'memory' }, subs = new Set(), dirty = new Map(), PFX = 'calibrated:';
let idb = null, remote = null, base = '', timer = 0, busy = false, lastU = 0, tries = 0;
S.on = fn => { subs.add(fn); return () => subs.delete(fn); };
let held = 0; const tell = why => { S.ver++; if (held) return; subs.forEach(f => { try { f(why); } catch (e) { console.error(e); } }); };
const status = (s, why) => { if (S.status === s && S.why === (why || '')) return; S.status = s; S.why = why || ''; subs.forEach(f => { try { f('status'); } catch (e) { console.error(e); } }); };
const now = () => (lastU = Math.max(Date.now(), lastU + 1));
const alone = () => (S.mode === 'memory' ? 'memory' : 'local'); /* the status when there is no account copy */

/* ---- this device ---- */
const open = () => new Promise(res => { try { const r = indexedDB.open('calibrated', 1); r.onupgradeneeded = () => r.result.createObjectStore('docs'); r.onsuccess = () => { r.result.onclose = () => { if (idb === r.result) idb = null; }; res(r.result); }; r.onerror = r.onblocked = () => res(null); setTimeout(() => res(null), 2500); } catch (e) { res(null); } });
const readAll = db => new Promise(res => { try { const out = {}, t = db.transaction('docs').objectStore('docs').openCursor(); t.onsuccess = () => { const c = t.result; if (!c) return res(out); out[c.key] = c.value; c.continue(); }; t.onerror = () => res(null); } catch (e) { res(null); } });
/* Phones close the storage connection while the screen is locked. Whatever failed to save is kept and saved again on a new connection. */
const lost = new Map(); let opening = null, fails = 0;
const write = (k, v) => { const t = idb.transaction('docs', 'readwrite'), s = t.objectStore('docs'); if (v === undefined) s.delete(k); else s.put(v, k); t.oncomplete = () => { fails = 0; }; t.onabort = () => { if (!lost.has(k)) lost.set(k, v); revive(); }; if (t.commit) t.commit(); };
const revive = () => opening || (opening = (async () => {
  try { if (idb) idb.close(); } catch (e) {} idb = null; for (let n = 0; ++fails < 6 && !idb; n++) { if (n) await new Promise(r => setTimeout(r, 300 * n)); idb = await open(); } opening = null;
  if (!idb) { S.mode = 'memory'; if (S.status === 'local') status('memory'); return; } const l = [...lost]; lost.clear(); l.forEach(([k, v]) => keep(k, (v && S.docs[k]) || v)); /* the latest version, not the one that failed */
})());
const keep = (k, v) => {
  if (S.mode === 'indexed') { try { write(k, v); } catch (e) { lost.set(k, v); revive(); } return; }
  if (S.mode === 'local') { try { if (v === undefined) localStorage.removeItem(PFX + k); else localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) { S.mode = 'memory'; if (S.status === 'local') status('memory'); } }
};
/* the same page open in two tabs */
let tabs = null; try { tabs = new BroadcastChannel('calibrated'); tabs.onmessage = e => { const m = e.data || {}; if (m.acct !== (S.acct || '') || !m.k || !m.r || (S.docs[m.k] && S.docs[m.k].u >= m.r.u) || !fit(m.k, m.r)) return; S.docs[m.k] = m.r; lastU = Math.max(lastU, m.r.u); tell('sync'); }; } catch (e) {}
const fit = (k, r) => { if (r.del) return true; r.d = root.Shape.check(k, r.d); return r.d !== undefined; }; /* see shape.js */
const save = (k, r) => { S.docs[k] = r; keep(k, r); if (tabs) try { tabs.postMessage({ acct: S.acct || '', k, r }); } catch (e) {} };
const aside = {}; /* records of another account that used this browser */
S.boot = async () => {
  idb = await open(); let all = idb && await readAll(idb); if (all) S.mode = 'indexed'; else { idb = null; all = {}; try { const k = PFX + 'probe'; localStorage.setItem(k, '1'); localStorage.removeItem(k); S.mode = 'local'; for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (n.startsWith(PFX)) all[n.slice(PFX.length)] = JSON.parse(localStorage.getItem(n)); } } catch (e) { S.mode = 'memory'; } }
  for (const k in all) { const r = all[k]; if (!r) continue; if (k === '#acct') S.acct = r.id; else if (k[0] === '@') aside[k] = r; else if (r.u && fit(k, r)) { S.docs[k] = r; lastU = Math.max(lastU, r.u); } }
  if (S.mode === 'memory') status('memory'); return S;
};
S.get = k => { const r = S.docs[k]; return r && !r.del ? r.d : undefined; };
/* Outside claude.ai this browser holds the only copy. After the first change, ask it once not to clear that by itself. */
let asked = false; const hold = () => { if (asked || root.claude) return; asked = true; try { navigator.storage.persisted().then(yes => yes || navigator.storage.persist()).catch(() => {}); } catch (e) {} };
S.put = (k, d, quiet) => { hold(); const old = S.docs[k], r = { d: JSON.parse(JSON.stringify(d)), u: now() }; if (!fit(k, r)) return console.warn('Not a valid record', k); if (!S.synced && (!old || old.f)) r.f = 1; /* f: never been to the account */ save(k, r); mark(k); if (!quiet) tell(k); else S.ver++; };
S.del = (k, quiet) => { if (!S.docs[k]) return; save(k, { del: 1, u: now() }); mark(k); if (!quiet) tell(k); };
S.keys = pre => Object.keys(S.docs).filter(k => k.startsWith(pre) && !S.docs[k].del);
S.batch = fn => { held++; try { fn(); } finally { held--; } tell('batch'); };

/* ---- your account ---- */
const GONE = ['revoked', 'not_granted', 'capability_disabled', 'capability_removed'], pause = n => Math.min(60000, 800 * Math.pow(2, Math.min(n, 6))) * (.6 + Math.random() * .8);
const mark = k => { dirty.set(k, S.docs[k].u); if (remote && S.synced && !S.readonly) { status('saving'); clearTimeout(timer); timer = setTimeout(flush, k === 'active' ? 900 : 250); } };
const path = k => base + '/' + k; /* settings, p-xyz, log/2026/xyz */
const flush = async () => {
  if (busy || !remote || !S.synced || S.readonly) return; busy = true; const stop = (s, why) => { busy = false; status(s, why); };
  while (dirty.size && remote) {
    const k = dirty.keys().next().value, r = S.docs[k]; if (!r) { dirty.delete(k); continue; } const body = r.del ? { u: r.u, del: 1 } : { u: r.u, d: r.d };
    try { await remote.doc(path(k)).set(body); } catch (e) {
      const c = e && e.code;
      if ((e && e.name === 'TypeError') || c === 'transform_error' || (c === 'invalid_argument' && JSON.stringify(body).length > 2e5)) { console.warn('This record cannot be copied to the account', k); dirty.delete(k); continue; }
      if (c === 'invalid_argument') { S.readonly = true; return stop(alone()); } /* somebody who may look at this page but not save to it */
      if (c === 'quota_exceeded') return stop('failed', 'Your account storage for this page is full.');
      if (GONE.includes(c)) { remote = null; return stop('failed', 'This page can no longer save to your account.'); }
      tries++; stop('waiting'); clearTimeout(timer); timer = setTimeout(flush, pause(tries)); return;
    }
    tries = 0; const q = S.docs[k]; if (q && q.f) { delete q.f; keep(k, q); } if (dirty.get(k) === r.u) dirty.delete(k);
  }
  if (remote) stop('saved'); else busy = false;
};
/* This device wrote something before it ever saw the account copy: join the two instead of letting the newer clock win. */
const join = (k, mine, theirs) => {
  if (k === 'exprefs') return Object.assign({}, mine, theirs); if (k === 'meta') return Object.assign({}, mine, theirs, { years: [...new Set([...(mine.years || []), ...(theirs.years || [])])].sort() });
  if (k.startsWith('body-')) { const m = new Map(); [...(mine.list || []), ...(theirs.list || [])].forEach(e => m.set(e.id, e)); return { list: [...m.values()].sort((a, b) => a.t - b.t) }; }
  if (k === 'active') return (mine.start || 0) > (theirs.start || 0) ? mine : theirs; /* two workouts running: the later one is the one you are in */
  return theirs;
};
const take = (k, v) => { /* one record from the account; true when it changed something here */
  if (!v || typeof v.u !== 'number') return false; const mine = S.docs[k], got = { del: v.del, d: v.del ? undefined : JSON.parse(JSON.stringify(v.d === undefined ? null : v.d)) }; if (!fit(k, got)) return false; const theirs = () => got.d;
  if (mine && mine.f && !mine.del && !v.del && mine.u !== v.u) { const d = join(k, mine.d, theirs()), same = JSON.stringify(d) === JSON.stringify(v.d); save(k, { d, u: same ? v.u : now() }); if (same) dirty.delete(k); else dirty.set(k, S.docs[k].u); return true; }
  if (mine && mine.u === v.u) { dirty.delete(k); return false; } if (mine && mine.u > v.u) { dirty.set(k, mine.u); return false; }
  lastU = Math.max(lastU, v.u); dirty.delete(k); save(k, v.del ? { del: 1, u: v.u } : { d: theirs(), u: v.u }); return true;
};
/* The account has never heard of this record: send it, or forget it when it was deleted before it ever got there. */
const missing = k => { if (!S.docs[k].del) return dirty.set(k, S.docs[k].u); delete S.docs[k]; dirty.delete(k); keep(k); };
/* Somebody else signed in on this browser: put the last person's records aside, never mix the two. */
const swap = id => {
  if (S.acct && S.acct !== id) { for (const k in S.docs) { aside[`@${S.acct}/${k}`] = S.docs[k]; keep(`@${S.acct}/${k}`, S.docs[k]); keep(k); } S.docs = {}; dirty.clear(); const pre = `@${id}/`; for (const a in aside) if (a.startsWith(pre)) { const k = a.slice(pre.length); S.docs[k] = aside[a]; keep(k, aside[a]); keep(a); delete aside[a]; } S.acct = id; tell('wipe'); }
  S.acct = id; keep('#acct', { id });
};
/* Nothing is sent until the account has answered in full. An error or a saved copy is not an answer, so an old device can never overwrite newer data. */
S.connect = async () => {
  if (!root.claude || typeof root.claude.use !== 'function') return; status('connecting'); const slow = setTimeout(() => { if (S.status === 'connecting') status('waiting'); }, 12000), off = (s, why) => { clearTimeout(slow); status(s || alone(), why); };
  let db, id; try { const [d, user] = await Promise.all([root.claude.use('db'), root.claude.use('user')]); if (!d || !user) return off(); id = await user.id(); if (!id) return off(); if (typeof user.can === 'function') S.readonly = await user.can('data.write') === false; db = d; } catch (e) { console.warn('connect', e && e.code); return off(); }
  swap(id); base = 'data/users/' + id; remote = db; const year = new Date().getFullYear(), seen = new Set(), send = () => { if (S.readonly) return status(alone()); if (dirty.size) { status('saving'); flush(); } else if (!busy) status('saved'); }; let need = 2;
  const answered = () => { if (--need) return; clearTimeout(slow); for (const k in S.docs) if (!seen.has(k) && (!k.startsWith('log/') || k.startsWith(`log/${year}/`))) missing(k); S.synced = true; tell('sync'); older(0); send(); };
  const listen = (coll, pre, n, done) => {
    let stop = null, over = false; const fail = e => { if (over) return; over = true; if (stop) stop(); const c = e && e.code; console.warn('sync', c); if (GONE.includes(c) || c === 'invalid_argument') { remote = null; return off(S.synced ? 'failed' : '', S.synced ? 'This page can no longer reach your account.' : ''); } if (S.status !== 'saving') status('waiting'); setTimeout(() => { if (remote) listen(coll, pre, n + 1, done); }, pause(n + 1)); };
    try { stop = db.collection(coll).limit(1000).onSnapshot(snap => { if (snap.metadata && snap.metadata.fromCache) return; let ch = false; snap.docs.forEach(x => { const k = pre + x.id; seen.add(k); if (!(x.metadata && x.metadata.hasPendingWrites) && take(k, x.data())) { ch = true; if (k === 'meta') read.clear(); } }); if (!done.yes) { done.yes = true; answered(); } else if (S.synced) { if (ch) { tell('sync'); older(0); } if (dirty.size || S.status === 'waiting') send(); } }, fail); } catch (e) { fail(e); }
  };
  /* earlier years change rarely, so they are read once per visit, and again when a year is added or everything is deleted */
  const read = new Set(), older = async n => {
    const ys = new Set((S.get('meta') || {}).years || []); Object.keys(S.docs).forEach(k => { if (k.startsWith('log/')) ys.add(+k.split('/')[1]); }); let ch = false, again = false;
    for (const y of ys) { if (y === year || read.has(y) || !remote) continue; try { const snap = await remote.collection(`${base}/log/${y}`).limit(1000).get(); if (snap.metadata && snap.metadata.fromCache) { again = true; continue; } const got = new Set(); snap.docs.forEach(x => { const k = `log/${y}/${x.id}`; got.add(k); if (take(k, x.data())) ch = true; }); for (const k in S.docs) if (k.startsWith(`log/${y}/`) && !got.has(k)) missing(k); read.add(y); } catch (e) { if (GONE.includes(e && e.code)) return; again = true; } }
    if (ch) tell('sync'); if (dirty.size) send(); if (again) setTimeout(() => older(n + 1), pause(n + 2)); };
  listen(base, '', 0, {}); listen(`${base}/log/${year}`, `log/${year}/`, 0, {});
};
S.wipe = () => { Object.keys(S.docs).sort((a, b) => (a === 'meta') - (b === 'meta')).forEach(k => { if (!S.docs[k].del) S.del(k, true); }); tell('wipe'); };
root.Store = S;
})(window);
