/* The loaded bar. Plate heights follow competition plate diameters: 450 mm for 25 and 20 kg, 400 for 15, 325 for 10, 228 for 5, 190 for 2.5, 160 for 1.25. */
(function (root) {
'use strict';
const SPEC = {
  kg: { 25: ['red', 450, 15], 20: ['blue', 450, 13], 15: ['yellow', 400, 12], 10: ['green', 325, 11], 5: ['white', 228, 10], 2.5: ['black', 190, 8], 1.25: ['chrome', 160, 6.5], 0.5: ['chrome', 134, 5] },
  lb: { 55: ['red', 450, 15], 45: ['blue', 450, 13], 35: ['yellow', 400, 12], 25: ['green', 325, 11], 10: ['white', 228, 10], 5: ['black', 190, 8], 2.5: ['chrome', 160, 6.5] }
};
const P = { SPEC }, n1 = x => +x.toFixed(1);
P.color = (p, unit) => (SPEC[unit][p] || ['black'])[0];
/* one of the plate colors, or any color somebody picked for a day */
const col = c => (root.Shape ? root.Shape.color(c) : c), own = c => !!root.Shape && root.Shape.hex(c), esc = s => (root.Shape ? root.Shape.esc(s) : s);
const plate = (x, cy, h, w, col, label) => {
  const fs = Math.min(w * .92, 12), y = n1(cy - h / 2);
  return `<g class="pl-${col}"><rect x="${n1(x)}" y="${y}" width="${n1(w)}" height="${n1(h)}" rx="${n1(Math.min(3, w / 3))}" class="pbody"/><rect x="${n1(x + w * .28)}" y="${n1(y + 4)}" width="${n1(w * .44)}" height="${n1(h - 8)}" rx="1" class="pshade"/>${label && h > 34 && w >= 9 ? `<text transform="translate(${n1(x + w / 2)} ${n1(cy)}) rotate(-90)" text-anchor="middle" dominant-baseline="central" font-size="${n1(fs)}" class="ptext">${label}</text>` : ''}</g>`;
};
/* o: {unit, bar, side:[...], w, h, labels}  draws the whole bar, both ends loaded */
P.bar = o => {
  const W = o.w || 360, H = o.h || 112, cy = H / 2, unit = o.unit || 'kg', sc = (H - 8) / 450, side = o.side || [], gap = 1.4;
  let widths = side.map(p => (SPEC[unit][p] || ['', 200, 8])[2] * (H / 112)); const room = W * .36 - 18, tot = widths.reduce((a, b) => a + b + gap, 0); if (tot > room) widths = widths.map(w => w * room / tot);
  const inner = Math.max(W * .13, W * .5 - Math.max(W * .2, 0) - 0), half = []; const collar = W * .5 + W * .16; let x = collar + 5;
  side.forEach((p, i) => { const s = SPEC[unit][p] || ['black', 200, 8]; half.push(plate(x, cy, s[1] * sc, widths[i], s[0], root.Sci ? root.Sci.fmtNum(p) : p)); x += widths[i] + gap; });
  const end = Math.min(W - 2, Math.max(x + 14, collar + W * .2)), ht = H / 112;
  const R = `<rect x="${n1(W / 2)}" y="${n1(cy - 2.4 * ht)}" width="${n1(collar - W / 2)}" height="${n1(4.8 * ht)}" class="shaft"/><rect x="${n1(collar)}" y="${n1(cy - 4 * ht)}" width="${n1(end - collar)}" height="${n1(8 * ht)}" rx="1.5" class="sleeve"/><rect x="${n1(collar - 1)}" y="${n1(cy - 7.5 * ht)}" width="5" height="${n1(15 * ht)}" rx="1.5" class="collar"/>${half.join('')}${side.length ? `<rect x="${n1(x + .6)}" y="${n1(cy - 7 * ht)}" width="${n1(6 * ht)}" height="${n1(14 * ht)}" rx="1.5" class="collar"/>` : ''}`;
  const Lft = R.replace(/<text transform="translate\(([\d.]+) ([\d.]+)\) rotate\(-90\)"/g, '<text transform="translate($1 $2) scale(-1 1) rotate(-90)"');
  return `<svg class="bar" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><g>${R}</g><g transform="translate(${W} 0) scale(-1 1)">${Lft}</g></svg>`;
};
P.dumbbell = o => {
  const W = o.w || 360, H = o.h || 112, cy = H / 2, k = Math.max(.42, Math.min(1, .42 + Math.sqrt(Math.max(o.kg || 0, 1)) / 13)), hh = 78 * k, hw = 26 + 20 * k, mid = 25; const one = x => `<rect x="${n1(x - mid)}" y="${cy - 4.5}" width="${mid * 2}" height="9" rx="2" class="shaft"/>${[-1, 1].map(s => `<path d="${hex(x + s * (mid + hw / 2 - 2), cy, hw, hh)}" class="dbhead"/>`).join('')}<path d="M${n1(x - 11)} ${cy - 4.5}v9M${n1(x - 5.5)} ${cy - 4.5}v9M${n1(x)} ${cy - 4.5}v9M${n1(x + 5.5)} ${cy - 4.5}v9M${n1(x + 11)} ${cy - 4.5}v9" class="knurl"/>${hh > 30 ? [-1, 1].map(s => `<text x="${n1(x + s * (mid + hw / 2 - 2))}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-size="${n1(11 + 5 * k)}" class="dbtext">${esc(o.label || '')}</text>`).join('') : ''}`;
  return `<svg class="bar" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${o.single ? one(W / 2) : one(W * .27) + one(W * .73)}</svg>`;
};
const hex = (x, y, w, h) => { const a = w / 2, b = h / 2, c = Math.min(a, b) * .42; return `M${n1(x - a + c)} ${n1(y - b)}H${n1(x + a - c)}L${n1(x + a)} ${n1(y - b + c)}V${n1(y + b - c)}L${n1(x + a - c)} ${n1(y + b)}H${n1(x - a + c)}L${n1(x - a)} ${n1(y + b - c)}V${n1(y - b + c)}Z`; };
P.kettlebell = o => { const W = o.w || 360, H = o.h || 112, k = Math.max(.6, Math.min(1, .5 + Math.sqrt(Math.max(o.kg || 0, 1)) / 14)), r = 33 * k, x = W / 2, y = H - r - 5; return `<svg class="bar" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><path d="M${n1(x - r * .56)} ${n1(y - r * .6)}C${n1(x - r * .86)} ${n1(y - r * 1.8)} ${n1(x + r * .86)} ${n1(y - r * 1.8)} ${n1(x + r * .56)} ${n1(y - r * .6)}" class="kbh" stroke-width="${n1(r * .27)}"/><path d="M${n1(x - r * .7)} ${n1(y + r * .94)}H${n1(x + r * .7)}A${n1(r)} ${n1(r)} 0 1 0 ${n1(x - r * .7)} ${n1(y + r * .94)}Z" class="dbhead"/><text x="${x}" y="${n1(y + 2)}" text-anchor="middle" dominant-baseline="central" font-size="${n1(17 * k + 3)}" class="dbtext">${esc(o.label || '')}</text></svg>`; };
/* This week: one plate per planned session on a single sleeve. items: [{color, done, now}] */
P.week = (items, o) => {
  o = o || {}; const n = Math.max(items.length, 1), W = 320, H = 92, cy = H / 2, w = Math.min(30, (W - 96) / n - 5), x0 = 48; let s = `<rect x="0" y="${cy - 3}" width="40" height="6" class="shaft"/><rect x="38" y="${cy - 6}" width="${W - 44}" height="12" rx="2" class="sleeve"/><rect x="36" y="${cy - 12}" width="7" height="24" rx="2" class="collar"/>`;
  items.forEach((it, i) => { const x = x0 + i * (w + 5); s += it.done ? `<g class="pl-${own(it.color) ? 'own' : col(it.color)} wkp" style="--i:${i}${own(it.color) ? ';--own:' + it.color : ''}"><rect x="${n1(x)}" y="4" width="${n1(w)}" height="${H - 8}" rx="4" class="pbody"/><rect x="${n1(x + w * .3)}" y="11" width="${n1(w * .4)}" height="${H - 22}" rx="1.5" class="pshade"/></g>` : `<rect x="${n1(x + 1)}" y="5" width="${n1(w - 2)}" height="${H - 10}" rx="4" class="ghost${it.now ? ' now' : ''}"/>`; });
  return `<svg class="bar week" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || '')}" focusable="false">${s}</svg>`;
};
/* face-on disc: app mark, day markers */
P.disc = (color, size) => `<svg class="disc pl-${own(color) ? `own" style="--own:${color}` : col(color)}" width="${+size || 24}" height="${+size || 24}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11" class="pbody"/><circle cx="12" cy="12" r="7.6" class="pring"/><circle cx="12" cy="12" r="2.6" class="phole"/></svg>`;
root.Plates = P;
})(typeof window !== 'undefined' ? window : globalThis);
