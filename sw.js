/* Offline copy of Calibrated.
   The app is kept as one complete set of files, so a page never mixes two versions. Opening the app first looks for a
   published change. When the connection is missing or slow the saved set opens instead, and the change shows next time.
   Cache names start with calibrated- so the other apps on this address keep theirs. */
'use strict';
const PREFIX = 'calibrated-', WAIT = 1200, BASE = new URL('./', self.registration.scope).href, DONE = BASE + '?complete';
const FILES = ['', 'manifest.webmanifest', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'assets/fonts/archivo-latin.woff2', 'assets/fonts/archivo-latin-ext.woff2', 'assets/fonts/archivo-vietnamese.woff2',
  'css/app.css', 'css/screens.css', 'data/exercises.csv', 'data/families.json', 'data/evidence.json', 'data/refs.json',
  'js/taxonomy.js', 'js/csv.js', 'js/science.js', 'js/planner.js', 'js/figure.js', 'js/body.js', 'js/plates.js', 'js/util.js', 'js/shape.js', 'js/store.js',
  'js/data.js', 'js/theme.js', 'js/charts.js', 'js/app.js', 'js/ui-today.js', 'js/ui-workout.js', 'js/ui-plan.js', 'js/ui-exercises.js', 'js/ui-progress.js',
  'js/ui-evidence.js', 'js/ui-tune.js', 'js/io.js', 'js/boot.js'].map(f => BASE + f), ours = new Set(FILES);

const from = (url, set) => caches.match(url, { cacheName: set });
/* the newest set that was saved in full */
const newest = async () => { for (const k of (await caches.keys()).filter(k => k.startsWith(PREFIX)).sort().reverse()) if (await from(DONE, k)) return k; return ''; };
/* Each file is read to the end at once: a browser opens only a few connections, and an unread file keeps one busy. */
const get = async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(`${r.status} ${u}`); const h = {}; ['content-type', 'etag'].forEach(k => { if (r.headers.get(k)) h[k] = r.headers.get(k); }); return { u, h, body: await r.arrayBuffer() }; };
const alike = (a, b) => { const x = new Uint8Array(a), y = new Uint8Array(b); return x.length === y.length && x.every((v, i) => v === y[i]); };
/* Fetch every file and resolve to the set to use. If a file fails nothing changes. If one is new the whole set is saved again,
   after a second look that must give the same files: otherwise a version is being published right now, and waits for the next visit. */
const look = async () => {
  const got = await Promise.all(FILES.map(get)), old = await newest();
  if (old && (await Promise.all(got.map(async f => { const k = await from(f.u, old); return !!k && ((!!f.h.etag && f.h.etag === k.headers.get('etag')) || alike(f.body, await k.arrayBuffer())); }))).every(Boolean)) return old;
  if (!(await Promise.all(FILES.map(get))).every((f, i) => alike(f.body, got[i].body))) throw new Error('A new version is being published');
  await Promise.all((await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== old).map(k => caches.delete(k)));
  const name = PREFIX + Date.now(), c = await caches.open(name); await Promise.all(got.map(f => c.put(f.u, new Response(f.body, { headers: f.h })))); await c.put(DONE, new Response('')); return name;
};
let job = null; const check = () => job || (job = look().finally(() => { job = null; }));
/* The set each open page started with. Some browsers do not say which page is asking, so the last page opened answers for 20 seconds. */
const pages = new Map(); let last = { t: 0, set: '' };

self.addEventListener('install', e => e.waitUntil(check().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request, url = req.url.split(/[?#]/)[0]; if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    if (url !== BASE && url !== BASE + 'index.html') return; const now = check(); e.waitUntil(now.catch(() => {}));
    e.respondWith((async () => {
      const old = await newest(); if (!old) return fetch(req); let set = old; try { set = (await Promise.race([now, new Promise(r => setTimeout(r, WAIT))])) || old; } catch (x) { /* offline */ }
      const page = await from(BASE, set); if (!page) return fetch(req); last = { t: Date.now(), set }; if (e.resultingClientId) pages.set(e.resultingClientId, set); if (pages.size > 20) pages.delete(pages.keys().next().value); return page;
    })()); return;
  }
  if (!ours.has(url)) return;
  e.respondWith((async () => { const mine = pages.get(e.clientId) || (Date.now() - last.t < 20000 && last.set), hit = mine && await from(url, mine); if (hit) return hit; try { return await fetch(req); } catch (x) { const kept = await from(url, await newest()); if (kept) return kept; throw x; } })());
});
