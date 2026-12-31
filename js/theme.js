/* Colors are computed, so any accent stays readable on any background. */
(function (root) {
'use strict';
const T = {}, PL = { red: '#C8202F', blue: '#1B4DB1', yellow: '#F5C400', green: '#0B7A43', black: '#1A1A1A', white: '#FFFFFF' };
T.PL = PL; T.NAMES = { red: 'Red', blue: 'Blue', yellow: 'Yellow', green: 'Green', black: 'Black', white: 'White' };
const SKIN = { light: { bg: '#FFFFFF', ink: '#141414', scheme: 'light' }, dark: { bg: '#131313', ink: '#F4F4F0', scheme: 'dark' }, black: { bg: '#000000', ink: '#F4F4F0', scheme: 'dark' } };
const rgb = x => { const n = parseInt(x.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const lum = x => { const [r, g, b] = rgb(x).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
T.contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * k)); }; T.mix = mix;
T.on = c => ['#FFFFFF', '#141414', '#000000'].find(t => T.contrast(c, t) >= 4.55) || '#FFFFFF'; /* black or white always clears 4.55 */
const quieter = (on, c) => { for (let k = .22; k > 0; k -= .02) { const m = mix(on, c, k); if (T.contrast(m, c) >= 4.6) return m; } return on; };
T.read = (c, bg, min) => { const to = lum(bg) > .4 ? '#000000' : '#FFFFFF'; for (let k = 0; k <= 1; k += .04) { const m = mix(c, to, k); if (T.contrast(m, bg) >= (min || 4.6)) return m; } return to; };
T.skin = 'light';
T.solve = key => { /* the variables one plate color needs on the current background */
  let c = PL[key] || (/^#[0-9a-f]{6}$/i.test(key || '') ? key : PL.red); const bg = SKIN[T.skin].bg, dark = T.skin !== 'light'; if (key === 'black' && dark) c = '#3B3B39'; if (key === 'white' && dark) c = '#E9E9E4';
  const on = T.on(c), text = key === 'black' || key === 'white' ? SKIN[T.skin].ink : T.read(c, T.skin === 'light' ? '#F1F1EF' : '#262625'), mark = key === 'white' && !dark ? '#8B8B86' : T.read(c, bg, 3);
  return { '--c': c, '--on-c': on, '--on-c2': quieter(on, c), '--c-text': text, '--c-mark': mark, '--c-line': key === 'white' && !dark ? '#141414' : c, '--c-soft': mix(c, bg, dark ? .78 : .88), '--m1': mix(mark, bg, .68), '--m2': mix(mark, bg, .42), '--m3': mark, '--m4': mix(mark, dark ? '#FFFFFF' : '#000000', .28) };
};
T.apply = () => {
  const s = root.D.set().look, r = document.documentElement, host = r.getAttribute('data-theme'), sys = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; T.skin = s.theme === 'auto' ? (host === 'dark' || host === 'light' ? host : sys) : s.theme;
  r.dataset.skin = T.skin; r.dataset.density = s.density; r.dataset.corners = s.corners; r.dataset.motion = s.motion; r.dataset.hand = s.hand; r.dataset.plates = s.plates; r.style.setProperty('--fs', s.size); r.style.colorScheme = SKIN[T.skin].scheme;
  const v = T.solve(s.accent === 'custom' ? s.custom : s.accent); for (const k in v) r.style.setProperty(k, v[k]); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = SKIN[T.skin].bg;
};
T.watch = () => { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => root.App.repaint()); new MutationObserver(() => { const t = document.documentElement.getAttribute('data-theme'); if (t !== T.last) { T.last = t; root.App.repaint(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); T.last = document.documentElement.getAttribute('data-theme'); };
root.Theme = T;
})(window);
