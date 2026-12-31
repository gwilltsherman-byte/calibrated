/* DOM helpers, icons, sheets, dates. Text always goes in as text nodes, so user text can never become markup. */
(function (root) {
'use strict';
const U = {};
const add = (el, k) => { if (k == null || k === false || k === true) return; if (Array.isArray(k)) k.forEach(x => add(el, x)); else el.append(k instanceof Node ? k : document.createTextNode(String(k))); };
U.h = (tag, a, ...kids) => {
  const el = document.createElement(tag);
  if (a) for (const k in a) { const v = a[k]; if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'style' && typeof v === 'object') for (const p in v) { if (v[p] != null) el.style.setProperty(p, v[p]); }
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'svg') el.innerHTML = v; /* only ever called with drawings made in this app */
    else if (k in el && ['value', 'checked', 'disabled', 'selected', 'open', 'hidden', 'indeterminate'].includes(k)) el[k] = v; else el.setAttribute(k, v === true ? '' : v); }
  add(el, kids); return el;
};
const h = U.h;
U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const I = {
  today: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z', plan: 'M9 4.5H6a1 1 0 0 0-1 1V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5.5a1 1 0 0 0-1-1h-3M9 3h6v3.5H9zM8.5 11h7M8.5 15h4.5',
  exercises: 'M3 10v4M6.5 7v10M17.5 7v10M21 10v4M6.5 12h11', progress: 'M4 19.5h16M5 15l4.5-5 3.5 3L19 6M19 6h-4M19 6v4', evidence: 'M9 3.5h6M10 3.5V9.5L5.2 18a1.7 1.7 0 0 0 1.5 2.5h10.6a1.7 1.7 0 0 0 1.5-2.5L14 9.5v-6M7.6 14.5h8.8',
  tune: 'M4 7.5h8M17 7.5h3M4 16.5h3M12 16.5h8M14.5 5v5M9.5 14v5', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6L6 18',
  left: 'M14.5 5.5L8 12l6.5 6.5', right: 'M9.5 5.5L16 12l-6.5 6.5', down: 'M5.5 9.5L12 16l6.5-6.5', up: 'M5.5 14.5L12 8l6.5 6.5', drag: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', more: 'M5.5 12h.01M12 12h.01M18.5 12h.01',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.3 15.3L20 20', star: 'M12 4l2.4 5.1 5.6.7-4.1 3.9 1 5.5L12 16.5l-4.9 2.7 1-5.5L4 9.8l5.6-.7z', hide: 'M4 4l16 16M9.9 5.4A9.6 9.6 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.4-2.6 3.7M6.2 7.3C4.2 8.6 2.9 10.6 2.5 12c1 2.5 4.5 7 9.5 7 1.5 0 2.9-.4 4.1-1M10 10a2.8 2.8 0 0 0 4 4',
  swap: 'M7 4L3.5 7.5 7 11M3.5 7.5H17M17 13l3.5 3.5L17 20M20.5 16.5H7', timer: 'M12 8.5V13l3 2M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9.5 2.5h5', play: 'M8 5.5v13L18.5 12z', note: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8 8.5h8M8 12h5', warm: 'M4 19v-3.5h4v-4h4v-4h4V4h4',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1', trash: 'M5 7h14M10 4h4M7 7l1 13h8l1-13M10 11v5M14 11v5', edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', copy: 'M9 9h10v11H9zM5 15V4h10',
  down2: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14', up2: 'M12 15V4M7.5 8.5L12 4l4.5 4.5M5 20h14', trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5c0 3 1 4.5 3.2 4.8M16 6h3c0 3-1 4.5-3.2 4.8M12 13v4M8.5 20h7M10 17h4', info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.5M12 7.7h.01',
  undo: 'M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-3', ext: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5', cal: 'M5 6h14v14H5zM5 10.5h14M9 3.5V7M15 3.5V7', scale: 'M5 4h14v16H5zM8.5 9a5 5 0 0 1 7 0M12 8.5l1.5 2.5', moon: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z',
  list: 'M8.5 6H20M8.5 12H20M8.5 18H20M4 6h.01M4 12h.01M4 18h.01', focus: 'M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4M8.5 12h7', filter: 'M4 6.5h16M7 12h10M10 17.5h4', flag: 'M6 21V4h12l-2.5 4L18 12H6', body: 'M12 3.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM5 10.5h14M9.5 10.5V21M14.5 10.5V21M9.5 15.5h5', back: 'M20 12H4M10 6l-6 6 6 6', table: 'M4 5h16v14H4zM4 10h16M10 10v9'
};
U.icon = (n, size) => h('span', { class: 'ic', 'aria-hidden': 'true', svg: `<svg width="${size || 22}" height="${size || 22}" viewBox="0 0 24 24" focusable="false"><path${n === 'more' || n === 'drag' ? ' stroke-width="3.2"' : ''} d="${I[n] || I.info}"/></svg>` });
U.draw = (svg, cls) => h('span', { class: 'draw ' + (cls || ''), svg });

/* ---------- buttons and fields ---------- */
U.btn = (label, on, o) => { o = o || {}; return h('button', Object.assign({ type: 'button', class: 'btn ' + (o.kind || ''), onclick: on, disabled: o.disabled, 'aria-label': o.aria }, o.attrs), o.icon && U.icon(o.icon, o.isize || 20), label != null && h('span', null, label)); };
U.ibtn = (icon, aria, on, o) => { o = o || {}; return h('button', Object.assign({ type: 'button', class: 'ibtn ' + (o.kind || ''), onclick: on, 'aria-label': aria, title: aria, 'aria-pressed': o.pressed == null ? null : String(!!o.pressed), disabled: o.disabled }, o.attrs), U.icon(icon, o.size)); };
/* one choice out of a few. opts: [[value, text, sub?]]. Kinds: side by side, 'fit' (only as wide as its words), 'rows' (one per line, for longer texts) */
U.seg = (label, opts, val, on, o) => { o = o || {}; const id = 'g' + (++uid); const el = h('div', { class: 'seg ' + (o.kind || ''), role: 'radiogroup', 'aria-label': label, 'data-k': o.k || label }); opts.forEach(([v, t, sub]) => { const inp = h('input', { type: 'radio', name: id, value: String(v), checked: v === val, onchange: () => on(v) }); el.append(h('label', null, inp, h('span', { class: 'segb' }, h('span', { class: 'segx' }, h('span', null, t), sub && h('small', null, sub))))); }); return el; };
/* a row of tabs. list: [[key, text, sub?]]. Arrow keys move between them, and the open one is scrolled into sight. */
U.tabs = (label, list, cur, on, cls) => { const el = h('div', { class: 'tabs ' + (cls || ''), role: 'tablist', 'aria-label': label }, list.map(([k, t, sub]) => h('button', { type: 'button', class: 'tab', role: 'tab', 'data-k': label + k, 'aria-selected': String(k === cur), tabindex: k === cur ? '0' : '-1', onclick: () => on(k) }, h('span', { class: 'tabt' }, t), sub && h('small', null, sub))));
  el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], l = [...el.children], i = l.indexOf(document.activeElement); if (!d || i < 0) return; e.preventDefault(); const t = l[(i + d + l.length) % l.length]; t.focus(); t.click(); });
  /* where more tabs follow, the strip fades out instead of cutting through a letter */
  const edge = () => { const l = el.scrollLeft; el.classList.toggle('cut-l', l > 1); el.classList.toggle('cut-r', el.scrollWidth - el.clientWidth - l > 1); }; el.addEventListener('scroll', edge, { passive: true }); new ResizeObserver(edge).observe(el);
  queueMicrotask(() => { const c = el.querySelector('[aria-selected=true]'); if (c && el.scrollWidth > el.clientWidth) el.scrollLeft = c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2; }); return el; };
/* a box to tick, with its words */
U.tick = (label, val, on, o) => { o = o || {}; const inp = h('input', { type: 'checkbox', checked: !!val, 'data-k': o.k, onchange: e => on(e.target.checked) }); return h('label', { class: 'tick ' + (o.cls || '') }, inp, h('span', null, label, o.sub && h('small', null, o.sub))); };
/* Tick many things at once: all, none, a whole group, or one by one. The bar with the count and the two big switches stays in sight.
   o: {title, groups: [[name, [[key, text]]]], value: [keys], start: [[text, keys]], intro, save: n => button text, min, on: keys => …} */
U.picker = o => U.sheet({ title: o.title, cls: 'tall', body: api => {
  const all = o.groups.flatMap(g => g[1].map(x => x[0])), on = new Set(o.value.filter(k => all.includes(k))), sync = [], n = h('b', { role: 'status' }), put = l => { on.clear(); l.forEach(k => on.add(k)); show(); };
  const full = U.btn('Select all', () => put(all), { kind: 'small' }), none = U.btn('Clear all', () => put([]), { kind: 'small' }), save = U.btn('', () => { api.close(); o.on(all.filter(k => on.has(k))); }, { kind: 'main' });
  const show = () => { n.textContent = `${on.size} of ${all.length} selected`; full.disabled = on.size === all.length; none.disabled = !on.size; save.disabled = on.size < (o.min || 0); save.lastChild.textContent = o.save(on.size, all.length); sync.forEach(f => f()); };
  const group = ([name, items]) => { const ks = items.map(x => x[0]), num = h('small'), head = U.tick([name, num], false, v => { ks.forEach(k => (v ? on.add(k) : on.delete(k))); show(); }, { cls: 'pg' }), box = head.firstChild; box.setAttribute('aria-label', `All of ${name}`);
    sync.push(() => { const c = ks.filter(k => on.has(k)).length; box.checked = c === ks.length; box.indeterminate = c > 0 && c < ks.length; num.textContent = ks.length > 1 ? `${c} of ${ks.length}` : ''; });
    return h('section', { class: 'pickgroup', 'aria-label': name }, head, (items.length > 1 || items[0][1] !== name) && h('div', { class: 'ticks' }, items.map(([k, t]) => { const l = U.tick(t, on.has(k), v => { if (v) on.add(k); else on.delete(k); show(); }, { k: 'i' + k }); sync.push(() => { l.firstChild.checked = on.has(k); }); return l; }))); };
  api.set([h('div', { class: 'sheet-bar pickbar' }, n, h('span', { class: 'btns' }, full, none)), o.intro && h('p', { class: 'mut' }, o.intro), o.start && h('div', { class: 'pickstart' }, h('span', { class: 'b' }, 'Start from'), h('div', { class: 'chips wrap' }, o.start.map(([t, l]) => h('button', { type: 'button', class: 'chip', onclick: () => put(l || all) }, t)))), o.groups.map(group)], [U.btn('Cancel', () => api.close(), { kind: 'quiet' }), save]); show(); } });
U.toggle = (label, val, on, sub, k) => { const inp = h('input', { type: 'checkbox', role: 'switch', checked: !!val, onchange: e => on(e.target.checked) }); return h('label', { class: 'set-row', 'data-k': k || 't-' + label }, h('span', { class: 'set-l' }, h('span', null, label), sub && h('small', null, sub)), h('span', { class: 'sw' }, inp, h('span', { class: 'swb' }))); };
U.select = (label, opts, val, on, o) => { const s = h('select', { 'aria-label': label, 'data-k': o && o.k, class: (o && o.cls) || '', onchange: e => on(opts[e.target.selectedIndex][0]) }, opts.map(([v, t]) => h('option', { value: String(v), selected: v === val }, t))); return s; };
U.field = (label, control, sub) => { const id = 'f' + (++uid); if (control.matches('input,select,textarea')) control.id = id; return h('div', { class: 'field' }, h('label', control.id ? { for: id } : null, label), control, sub && h('small', null, sub)); };
U.row = (label, control, sub) => h('div', { class: 'set-row' }, h('span', { class: 'set-l' }, h('span', null, label), sub && h('small', null, sub)), control);
let uid = 0; U.uid = () => 'u' + (++uid);
U.num = (val, on, o) => { /* plain number box with minus and plus */ o = o || {}; const fmt = v => (o.fmt ? o.fmt(v) : String(+(+v).toFixed(2))), st = o.step || 1, whole = !['kg', 'lb', 'g/kg'].includes(o.unit), cl = v => Math.min(o.max == null ? Infinity : o.max, Math.max(o.min == null ? -Infinity : o.min, whole ? Math.round(v) : v)); let cur = val;
  const inp = h('input', { type: 'text', inputmode: 'decimal', value: val == null ? '' : fmt(val), 'aria-label': o.label || 'Value', onfocus: e => e.target.select(), onchange: e => { const v = U.parse(e.target.value); set(v == null ? cur : v); } });
  const set = v => { cur = +cl(v).toFixed(2); inp.value = fmt(cur); on(cur); };
  return h('span', { class: 'numbox', 'data-k': 'n-' + (o.label || 'value') }, U.ibtn('minus', `Less: ${o.label || 'value'}`, () => set((cur || 0) - st), { size: 18 }), inp, U.ibtn('plus', `More: ${o.label || 'value'}`, () => set((cur || 0) + st), { size: 18 }), o.unit && h('span', { class: 'unit' }, o.unit)); };
U.parse = s => { const v = parseFloat(String(s).replace(',', '.').replace(/[^\d.\-]/g, '')); return isFinite(v) ? v : null; };

/* Nothing on screen may move between finger down and finger up, or the tap misses its button: leaving a number box saves it, and that redraws. Redraws wait here until the press is over. */
let down = false, over = 0, queue = []; addEventListener('pointerdown', e => { if (!e.button) { down = true; clearTimeout(over); } }, true);
['pointerup', 'pointercancel', 'keydown'].forEach(n => addEventListener(n, () => { clearTimeout(over); over = setTimeout(() => { down = false; const l = queue; queue = []; l.forEach(f => f()); }, 40); }, true));
U.settle = fn => { if (down) queue.push(fn); else setTimeout(fn, 0); }; U.pressed = () => down;

/* Remembers which control has the keyboard, by its data-k, and gives it back after a redraw. fill() replaces what is in a box and does just that. */
const FOC = 'button,input,select,textarea,a'; U.holdFocus = box => { const f = document.activeElement, s = f && box.contains(f) ? f.closest('[data-k]') : null; if (!s) return () => false; const k = s.dataset.k, nth = s === f ? -1 : [...s.querySelectorAll(FOC)].indexOf(f), radio = f.type === 'radio'; return () => { const t = box.querySelector(`[data-k="${CSS.escape(k)}"]`), g = t && (t.matches(FOC) ? t : (radio && t.querySelector('input:checked')) || t.querySelectorAll(FOC)[nth] || t.querySelector(FOC)); if (g) g.focus({ preventScroll: true }); return !!g; }; };
U.fill = (box, nodes) => { const back = U.holdFocus(box); box.replaceChildren(); add(box, nodes); back(); };

/* ---------- sheets, menus, toasts ---------- */
U.sheet = o => {
  const d = h('dialog', { class: 'sheet ' + (o.cls || ''), 'aria-label': o.title }), back = document.activeElement; let closed = false;
  const close = v => { if (closed) return; closed = true; const t = d.querySelector('#toast'); if (t) document.body.append(t); try { d.close(); } catch (e) {} d.remove(); if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); if (o.onclose) o.onclose(v); };
  const body = h('div', { class: 'sheet-body' }), foot = h('div', { class: 'sheet-foot' });
  const api = { el: d, body, close, set(nodes, actions) { const y = body.scrollTop, focus = U.holdFocus(d); body.replaceChildren(); add(body, nodes); foot.replaceChildren(); add(foot, actions || []); foot.hidden = !foot.childNodes.length; body.scrollTop = y; focus(); } };
  d.append(h('header', { class: 'sheet-head' }, h('h2', null, o.title), o.tools, U.ibtn('x', 'Close', () => close())), body, foot);
  d.addEventListener('cancel', e => { e.preventDefault(); close(); }); d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) close(); } });
  d.since = Date.now(); document.body.append(d); const c = typeof o.body === 'function' ? o.body(api) : o.body; if (c !== undefined) api.set(c, o.foot && (typeof o.foot === 'function' ? o.foot(api) : o.foot));
  try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } const f = o.focus && d.querySelector(o.focus); if (f) f.focus(); else { d.tabIndex = -1; d.focus({ preventScroll: true }); } return api;
};
/* leaving a screen takes its sheets along; one that was only just opened belongs to the new screen */
U.closeSheets = age => document.querySelectorAll('dialog[open]').forEach(d => { if (!age || Date.now() - d.since > age) d.dispatchEvent(new Event('cancel', { cancelable: true })); });
U.confirm = o => new Promise(res => { let ans = false; U.sheet({ title: o.title, cls: 'small', body: h('p', null, o.text), foot: api => [U.btn(o.no || 'Cancel', () => api.close(), { kind: 'quiet' }), U.btn(o.yes, () => { ans = true; api.close(); }, { kind: o.danger ? 'danger' : 'main', icon: o.icon })], onclose: () => res(ans) }); });
U.menu = (title, items) => U.sheet({ title, cls: 'small', body: api => h('div', { class: 'menu' }, items.filter(Boolean).map(([icon, text, on, sub, off]) => h('button', { type: 'button', class: 'menu-i', disabled: off, onclick: () => { api.close(); on(); } }, U.icon(icon), h('span', null, text, sub && h('small', null, sub))))) });
let tt; let shown = 0; U.leaveToast = () => { const t = document.getElementById('toast'); if (t && Date.now() - shown > 600) t.classList.remove('on'); }; /* an old message does not follow you to the next screen */
U.toast = (msg, act, on, ms) => { shown = Date.now(); let t = document.getElementById('toast'); if (!t) { t = h('div', { id: 'toast', role: 'status' }); document.body.append(t); } const top = [...document.querySelectorAll('dialog[open]')].pop() || document.body; if (t.parentNode !== top) top.append(t); t.replaceChildren(h('span', null, msg)); if (act) t.append(h('button', { type: 'button', onclick: () => { hide(); on(); } }, act)); t.classList.add('on'); clearTimeout(tt); const hide = () => { t.classList.remove('on'); }; tt = setTimeout(hide, ms || (act ? 7000 : 3200)); };

/* ---------- drag to reorder, with an optional drop-to-pair zone ---------- */
U.sortable = (list, o) => {
  list.addEventListener('pointerdown', e => {
    const hd = e.target.closest('[data-drag]'); if (!hd || !list.contains(hd)) return; const row = hd.closest('[data-i]'); if (!row || row.parentNode !== list) return; e.preventDefault();
    const rows = [...list.children].filter(r => r.dataset.i != null), from = rows.indexOf(row), y0 = e.clientY, rects = rows.map(r => r.getBoundingClientRect()), sc = list.closest('main,.sheet-body') || document.scrollingElement, s0 = sc.scrollTop; let to = from, pair = -1, y = y0, raf = 0;
    hd.setPointerCapture(e.pointerId); row.classList.add('dragging'); list.classList.add('sorting');
    const place = () => { const ds = sc.scrollTop - s0, dy = y - y0 + ds, mid = rects[from].top + rects[from].height / 2 + dy; row.style.transform = `translateY(${dy}px)`; to = from; pair = -1;
      rects.forEach((r, i) => { if (i === from) return; const c = r.top + r.height / 2; if (o.pair && Math.abs(mid - c) < r.height * .24) pair = i; if (i < from && mid < c) to = Math.min(to, i); if (i > from && mid > c) to = Math.max(to, i); });
      if (pair >= 0) to = from; rows.forEach((r, i) => { if (r === row) return; r.classList.toggle('pairing', i === pair); const mv = i > from && i <= to ? -rects[from].height : i < from && i >= to ? rects[from].height : 0; r.style.transform = mv ? `translateY(${mv}px)` : ''; }); };
    const auto = () => { raf = requestAnimationFrame(auto); const b = sc.getBoundingClientRect ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight }; if (y < b.top + 70) { sc.scrollTop -= 8; place(); } else if (y > b.bottom - 70) { sc.scrollTop += 8; place(); } }; raf = requestAnimationFrame(auto);
    const mv = ev => { y = ev.clientY; place(); }, end = ev => { cancelAnimationFrame(raf); hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', end); hd.removeEventListener('pointercancel', end); rows.forEach(r => { r.style.transform = ''; r.classList.remove('dragging', 'pairing'); }); list.classList.remove('sorting'); if (ev.type === 'pointercancel') return; if (pair >= 0) o.pair(from, pair); else if (to !== from) o.move(from, to); };
    hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end);
  });
};
U.moveIn = (a, from, to) => { const x = a.splice(from, 1)[0]; a.splice(to, 0, x); return a; };

/* ---------- dates and numbers: always local time ---------- */
const loc = () => (/^en/i.test(navigator.language || '') ? navigator.language : 'en-GB'); U.locale = loc;
const p2 = n => String(n).padStart(2, '0'); U.key = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
U.fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); };
U.addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
U.midnight = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
U.weekOf = (t, ws) => { const d = new Date(U.midnight(t)); d.setDate(d.getDate() - ((d.getDay() - ws + 7) % 7)); return d.getTime(); };
U.date = (t, o) => new Date(t).toLocaleDateString(loc(), o || { day: 'numeric', month: 'short' }); U.dateL = t => U.date(t, { weekday: 'long', day: 'numeric', month: 'long' }); U.dateY = t => U.date(t, new Date(t).getFullYear() === new Date().getFullYear() ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
U.time = t => new Date(t).toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit' });
U.ago = t => { const d = Math.round((U.midnight(Date.now()) - U.midnight(t)) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 14 ? `${d} days ago` : d < 60 ? `${Math.round(d / 7)} weeks ago` : `on ${U.dateY(t)}`; };
U.secs = s => (s < 100 ? `${Math.round(s)} s` : U.clock(s)); /* a hold */
U.clock = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), hh = Math.floor(m / 60); return hh ? `${hh}:${p2(m % 60)}:${p2(s % 60)}` : `${m}:${p2(s % 60)}`; };
U.mins = s => { const m = Math.max(1, Math.round(s / 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}`.trim(); };
U.n = (n, one, many) => `${U.int(n)} ${n === 1 ? one : many || one + 's'}`; U.int = n => Number(n).toLocaleString(loc()); U.id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
U.range = (a, b) => (a === b ? String(a) : `${a}–${b}`); U.list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]); U.cap = s => s.charAt(0).toUpperCase() + s.slice(1);
U.clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
U.later = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
root.U = U; root.h = h;
})(window);
