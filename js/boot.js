(function () {
'use strict';
let begun = false;
const start = async () => {
  if (begun || window.missing) return; begun = true;
  try { await Store.boot(); await D.load(); } catch (e) { console.error(e); begun = false; document.getElementById('main').replaceChildren(h('div', { class: 'view boot' }, h('h1', { class: 't-h2' }, 'The exercise library did not load'), h('p', { class: 'mut' }, 'Check your connection. Nothing you saved is affected.'), U.btn('Try again', start, { kind: 'main' }))); return; }
  Theme.apply(); try { localStorage.setItem('calibrated-skin', Theme.skin); } catch (e) {} App.start(); Store.on(() => { try { localStorage.setItem('calibrated-skin', Theme.skin); } catch (e) {} }); Store.connect();
};
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) try { hot.snapshot(() => ({ hash: location.hash, edit: Workout.keep() })); } catch (e) {}
const go = s => { if (s && s.hash && !location.hash) try { history.replaceState(null, '', s.hash); } catch (e) {} if (s && s.edit) Workout.giveBack(s.edit); start(); };
if (hot && hot.ready) hot.ready(go); else go((hot && hot.data) || {});
/* The website keeps an offline copy of itself, see sw.js. claude.ai serves its own. */
if (!window.claude && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
