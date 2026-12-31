/* Light, dark or black, plus text size, spacing and which hand. The colors themselves are in css/app.css. */
(function (root) {
'use strict';
const T = { skin: 'light' }, BG = { light: '#ffffff', dark: '#121212', black: '#000000' };
T.apply = () => {
  const s = root.D.set().look, r = document.documentElement, host = r.getAttribute('data-theme'), sys = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; T.skin = s.theme === 'auto' ? (host === 'dark' || host === 'light' ? host : sys) : s.theme;
  r.dataset.skin = T.skin; r.dataset.density = s.density; r.dataset.hand = s.hand; r.style.setProperty('--fs', s.size); r.style.colorScheme = T.skin === 'light' ? 'light' : 'dark'; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = BG[T.skin];
};
T.watch = () => { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => root.App.repaint()); new MutationObserver(() => { const t = document.documentElement.getAttribute('data-theme'); if (t !== T.last) { T.last = t; root.App.repaint(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); T.last = document.documentElement.getAttribute('data-theme'); };
root.Theme = T;
})(window);
