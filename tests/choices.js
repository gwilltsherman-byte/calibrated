/* dev only: leaving out body parts, a workout as tabs or as a list, RIR beside weight and reps, the equipment list, nothing that moves, and one press being enough.
   End to end through the real buttons. Run from the preview console after tests/try.js, in a browser with nothing to keep: like tests/swaps.js it starts from an empty app. */
window.choices = async () => {
  const out = [], w = t.w, ok = (c, m, x) => out.push((c ? 'ok   ' : 'FAIL ') + m + (c || x === undefined ? '' : ': ' + JSON.stringify(x).slice(0, 400)));
  const one = (s, r) => (r || document).querySelector(s), all = (s, r) => [...(r || document).querySelectorAll(s)], main = () => one('#main'), sheet = () => all('dialog[open]').pop(), foot = () => one('.sheet-foot', sheet()), act = () => Store.get('active');
  const tap = async (s, r) => { const l = all('button,a.btn', r || sheet() || document).filter(e => e.checkVisibility()), b = l.find(e => e.textContent.trim() === s) || l.find(e => e.getAttribute('aria-label') === s); if (!b) throw new Error('no button: ' + s); b.click(); await w(130); };
  const key = async (k, r) => { const e = one(`[data-k="${k}"]`, r || sheet() || document); if (!e) throw new Error('nothing with key ' + k); e.click(); await w(130); };
  const choose = async (label, s) => { all('label', one(`[role=radiogroup][aria-label="${label}"]`)).find(l => l.textContent.trim().startsWith(s)).click(); await w(150); };
  const part = n => Plan.PARTS().find(p => p.name === n), of = n => D.prog().days.flatMap(d => d.ex.filter(e => Plan.goes(D.ex(e.id), new Set(part(n).g)) === 2).map(e => D.name(e.id)));
  /* nothing on the page moves by itself, or takes time to change */
  const still = where => { const l = all('*').filter(e => { const c = getComputedStyle(e); return c.transitionDuration.split(',').some(d => parseFloat(d) > 0) || c.animationName !== 'none' || c.scrollBehavior === 'smooth'; }); ok(!l.length && !document.getAnimations().length && !one('animate,animateTransform,animateMotion'), 'nothing moves: ' + where, l.slice(0, 3).map(e => e.tagName + '.' + e.className)); };
  all('dialog[open]').forEach(d => d.close()); await Store.wipe(); await w(250);

  /* 1 the equipment list, and a plan built without legs */
  await t.go('build', 250); await tap('Choose item by item', main());
  const stat = () => one('[role=status]', sheet()).textContent, total = +stat().split(' ')[2];
  ok(total > 20 && stat() === `${total} of ${total} selected`, 'everything is ticked to begin with', stat());
  await tap('Clear all'); ok(stat() === `0 of ${total} selected` && !all('input:checked', sheet()).length, 'one tap clears all of it', stat());
  const g = one('.pickgroup', sheet()), n = all('.ticks input', g).length; one('.pg input', g).click(); await w(60); ok(n > 1 && stat() === `${n} of ${total} selected` && all('.ticks input', g).every(i => i.checked), 'one tap takes a whole group', stat());
  await tap('Select all'); ok(stat() === `${total} of ${total} selected`, 'one tap ticks all of it'); still('a sheet'); await tap('Cancel');
  const legs = /squat|leg press|leg curl/i, seen = () => one('.bprev').textContent; ok(legs.test(seen()), 'the first proposal has legs');
  await key('part' + part('Legs').k, main()); ok(!legs.test(seen()), 'unticking legs takes them out at once', seen().match(legs));
  await tap('Use this plan', main()); ok(D.prog().days.length > 0 && !of('Legs').length, 'and out of the plan', of('Legs')); await t.go('plan', 200); ok(!/Quads|Hamstrings/.test(main().textContent), 'no weekly target for them either');

  /* 2 taking a part out of a plan you already have */
  await IO.demo(); await w(400); await t.go('p-' + D.prog().id, 250); const was = JSON.stringify(D.prog().days); ok(of('Chest').length > 0, 'the plan trains the chest');
  await tap('Remove chest', main()); ok(of('Chest').every(x => sheet().textContent.includes(x)), 'the question names what goes'); await tap('Remove chest', foot());
  ok(!of('Chest').length && D.prog().skip.length > 0, 'the chest is out', of('Chest')); ok(/Chest\s*Left out/.test(main().textContent), 'and marked as left out');
  await tap('Undo', one('#toast')); ok(JSON.stringify(D.prog().days) === was && !(D.prog().skip || []).length, 'undo brings it back');
  await tap('Remove chest', main()); await tap('Remove chest', foot()); await tap('Add back chest', main()); ok(of('Chest').length > 0 && !(D.prog().skip || []).length, 'and so does Add back', D.prog().skip);
  for (const p of Plan.PARTS()) { const s = `Remove ${p.name.toLowerCase()}`, b = all('button', main()).find(e => e.getAttribute('aria-label') === s); if (!b) continue; b.click(); await w(130); await tap(one('.main', foot()).disabled ? 'Cancel' : s, foot()); }
  ok(D.prog().days.length > 0 && D.prog().days.every(d => d.ex.length > 0), 'a plan can never end up empty', D.prog().days);

  /* 3 tabs or a list */
  await IO.dropDemo(); await w(200); await IO.demo(); await w(400); D.save('log.sleep', false); await t.go('plan', 200);
  const heads = () => all('#main h2,#main h3').filter(e => e.checkVisibility()).map(e => e.textContent.trim()), days = D.prog().days.map(d => d.name);
  await choose('Show days as', 'List'); ok(days.every(d => heads().some(s => s.startsWith(d))) && D.set().look.days === 'list', 'the days of a plan as a list', heads());
  await choose('Show days as', 'Tabs'); ok(all('#main [role=tab]').length === days.length, 'and as tabs'); ok(/RIR/.test(one('.pt').textContent) && /\d × \d+–\d+/.test(one('.pt').textContent), 'sets, reps and RIR are in the plan', one('.pt').textContent.slice(0, 120));
  Workout.start(D.prog(), 0); await w(250); const names = act().ex.map(e => D.name(e.id));
  ok(one('.wk-tabs') && heads().filter(x => names.includes(x)).length === 1, 'a workout starts as tabs, one exercise at a time', heads());
  await choose('Show exercises as', 'List'); ok(one('.wlist') && names.every(x => heads().includes(x)), 'the list has them all', heads());
  await t.go('today', 150); await t.go('workout', 150); ok(!!one('.wlist') && D.set().log.view === 'list', 'the choice is remembered'); await choose('Show exercises as', 'Tabs'); ok(!!one('.wk-tabs'), 'and back again');

  /* 4 RIR with every set */
  await key('rir2'); await key('log'); ok(act().ex[0].sets[0].done && act().ex[0].sets[0].rir === 2, 'RIR is saved with the set', act().ex[0].sets[0]); ok(/RIR 2/.test(one('.srow').textContent), 'and shown beside it', one('.srow').textContent);
  await choose('Show exercises as', 'List'); await key('0-1-ck'); ok(!!one('.ask') && /RIR/.test(one('.ask').textContent), 'a tick in the list asks for it'); await key('rir1', one('.ask')); ok(act().ex[0].sets[1].rir === 1 && !one('.ask'), 'one tap answers', act().ex[0].sets[1]); still('a workout');
  await tap('Finish', main()); if (sheet()) await tap('Finish workout'); await w(300); ok(/RIR 2/.test(main().textContent) && /RIR 1/.test(main().textContent), 'the saved workout shows both', main().textContent.slice(0, 200)); ok(D.workouts()[0].ex[0].sets.map(s => s.rir).join() === '2,1', 'and keeps them', D.workouts()[0].ex[0].sets);
  const col = async v => { D.save('log.effort', v); await w(60); await t.go('today', 100); await t.go('plan', 200); return one('.pt').textContent; };
  { const s = await col('rpe'); ok(/RPE/.test(s) && !/RIR/.test(s), 'RPE instead, if you prefer it', s.slice(0, 120)); } ok(!/RPE|RIR/.test(await col('off')), 'or neither'); await col('rir');
  for (const r of ['today', 'exercises', 'x-barbell-bench-press', 'progress', 's-muscles', 'tune']) { await t.go(r, 120); still(r); }

  /* 5 one press is enough: a typed number is saved when you press a button, and the redraw waits until the press is over */
  const lab = (s, r) => one(`[aria-label="${s}"]`, r || main()), press = async (f, v, b) => { f.focus(); f.value = v; b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); f.dispatchEvent(new Event('change', { bubbles: true })); f.blur(); await w(110); const there = b.isConnected; b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); if (there) b.click(); await w(160); return there; };
  await t.go('t-rest', 150); const big = D.set().rest.comp; ok(await press(lab('Heavy sets, rest'), '200', lab('More: Big lifts, rest')) && D.set().rest.heavy === 200 && D.set().rest.comp === big + 15, 'one press after typing, on a page', D.set().rest);
  { const b = lab('More: Isolation, rest'); b.focus(); b.click(); await w(160); ok(document.activeElement === lab('More: Isolation, rest'), 'the keyboard stays on the button it pressed', document.activeElement.outerHTML.slice(0, 80)); }
  await t.go('p-' + D.prog().id, 200); one('.elist .xm').click(); await w(150); ok(await press(lab('lowest reps', sheet()), '6', all('button', foot()).find(b => b.textContent.trim() === 'Done')) && !sheet() && D.prog().days[0].ex[0].lo === 6, 'one press after typing, on a sheet', D.prog().days[0].ex[0]); if (sheet()) await tap('Done');
  { const id = 'barbell-bench-press', l = D.workouts().flatMap(x => x.ex.filter(e => e.id === id).flatMap(e => Sci.working(e).map(s => [Sci.toKg(s.w || 0, e.u), s.r]))), top = Math.max(...l.map(x => x[0])), best = D.records().best[id].w; ok(best.v === top && best.r === Math.max(...l.filter(x => x[0] === top).map(x => x[1])), 'the heaviest set is the one with the most reps', best); }
  const bad = out.filter(x => x.startsWith('FAIL')); return { checks: out.length, failed: bad.length, bad };
};
