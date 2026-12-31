/* dev only: swaps from the plan editor, in a workout and on the summary, end to end through the real buttons */
window.swaps = async () => {
  const out = [], ok = (c, m) => out.push((c ? 'ok   ' : 'FAIL ') + m), w = t.w, day = () => D.prog().days[0].ex, ids = () => day().map(e => e.id).join(' '), act = () => Store.get('active');
  const btn = (txt, from) => [...(from || document).querySelectorAll('button')].filter(b => b.offsetParent !== null || b.closest('#toast')).find(b => b.textContent.trim() === txt), toast = () => { const e = document.getElementById('toast'); return e && e.classList.contains('on') ? e.textContent : ''; };
  const choose = async q => { const inp = document.querySelector('dialog[open] input[type=search]'); inp.value = q; inp.dispatchEvent(new Event('input', { bubbles: true })); await w(350); [...document.querySelectorAll('dialog[open] .rows .xrow')].find(r => r.querySelector('.xn').textContent === q).click(); await w(450); };
  const wkSwap = async q => { [...document.querySelectorAll('button[aria-label="Swap exercise"]')].find(b => b.offsetParent !== null).click(); await w(400); await choose(q); }, planSwap = async (k, q) => { document.querySelectorAll('.eday')[0].querySelectorAll('.swp')[k].click(); await w(400); await choose(q); };
  const reset = async () => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); await Store.wipe(); await w(200); await IO.demo(); await w(500); };
  /* 1 plan editor */
  await reset(); await t.go('p-' + D.prog().id, 300); let was = JSON.stringify(day());
  await planSwap(1, 'Barbell row'); ok(day()[1].id === 'barbell-row' && day()[1].sets === 4 && day()[1].lo === 8, 'plan button swaps the right row and keeps its numbers: ' + JSON.stringify(day()[1]));
  btn('Undo').click(); await w(300); ok(JSON.stringify(day()) === was, 'undo restores the plan');
  { const p = U.clone(D.prog()); p.days[0].ex[0].rest = 200; D.saveProg(p); await w(200); await planSwap(0, 'Dumbbell bench press'); ok(day()[0].rest === 200, 'your own rest time stays with a similar exercise'); await planSwap(0, 'Side plank'); ok(day()[0].rest == null && day()[0].lo === 20, 'a hold takes its own numbers and automatic rest: ' + JSON.stringify(day()[0])); }
  { Store.put('c-gone1', { id: 'gone1', name: 'My own press', p: ['mch'], s: [], eq: 'bb', log: 'wr', pat: 'hpush', type: 'C', made: Date.now() }); const p = U.clone(D.prog()); p.days[0].ex[0].id = 'gone1'; D.saveProg(p); await w(150); Store.del('c-gone1'); await w(300); document.querySelector('.elist .xm').click(); await w(400); ok(/You deleted this exercise/.test((document.querySelector('dialog[open]') || {}).textContent), 'a deleted exercise still opens in the plan'); btn('Done').click(); await w(400); await planSwap(0, 'Barbell bench press'); ok(day()[0].id === 'barbell-bench-press' && day()[0].lo === 8, 'and can be swapped: ' + JSON.stringify(day()[0])); }
  /* 2 in a workout */
  await reset(); Workout.start(D.prog(), 0); await w(400); was = ids(); await wkSwap('Dumbbell bench press');
  ok(/Swapped for today.*Keep in plan/.test(toast()), 'the offer: ' + toast()); ok(ids() === was, 'the plan is untouched until you say so'); ok(act().ex[0].id === 'dumbbell-bench-press' && act().ex[0].from === 'barbell-bench-press', 'today uses the new one');
  btn('Keep in plan').click(); await w(400); ok(day()[0].id === 'dumbbell-bench-press' && day()[0].sets === 3 && day()[0].lo === 8 && day().length === 5, 'kept in the same slot: ' + JSON.stringify(day()[0])); ok(/Upper A updated.*Undo/.test(toast()), 'says so: ' + toast()); ok(location.hash === '#workout' && !!act(), 'the workout goes on');
  btn('Undo').click(); await w(300); ok(ids() === was, 'undo puts the plan back'); 
  await wkSwap('Push-up'); ok(act().ex[0].from === 'barbell-bench-press', 'a second swap still knows the plan exercise'); btn('Keep in plan').click(); await w(300); ok(day()[0].id === 'push-up', 'and replaces that one: ' + day()[0].id);
  await wkSwap('Machine chest press'); ok(act().ex[0].from === 'push-up' && /Keep in plan/.test(toast()), 'after keeping, the next swap starts from the new plan exercise'); 
  await wkSwap('Push-up'); ok(!act().ex[0].from && !/Keep/.test(toast()), 'swapping back needs no offer: ' + toast());
  await wkSwap('Side plank'); btn('Keep in plan').click(); await w(300); ok(day()[0].id === 'side-plank' && day()[0].lo === 20 && day()[0].hi === 45, 'a hold is kept with its own numbers: ' + JSON.stringify(day()[0]));
  await wkSwap('Seated cable row'); ok(!/Keep/.test(toast()), 'no offer when that day already has it: ' + toast());
  /* 3 summary */
  await reset(); Workout.start(D.prog(), 0); await w(300); await wkSwap('Dumbbell bench press'); { const a = U.clone(act()); a.ex.forEach(e => e.sets.forEach(s => { s.done = true; s.w = 50; s.r = 10; s.at = Date.now(); })); a.start = Date.now() - 36e5; Store.put('active', a); } await w(300); btn('Finish').click(); await w(700);
  const note = () => [...document.querySelectorAll('.note')].map(n => n.textContent).find(x => /Keep/.test(x)) || ''; ok(/You did Dumbbell bench press instead of Barbell bench press.*Keep it in Upper A/.test(note()), 'summary: ' + note()); const wid = D.workouts()[0].id;
  await t.go('today', 300); await t.go('w-' + wid, 400); ok(/Keep it in Upper A/.test(note()), 'still offered when opened again'); App.justShown = Workout.just = null; await t.go('today', 200); await t.go('w-' + wid, 400); ok(/Keep it in Upper A/.test(note()), 'and after a restart');
  const nx = D.prog().next; btn('Keep it in Upper A').click(); await w(400); ok(day()[0].id === 'dumbbell-bench-press' && !note(), 'kept from there, offer gone'); ok(D.prog().next === nx, 'next session unchanged'); btn('Undo').click(); await w(300); ok(day()[0].id === 'barbell-bench-press' && !!note(), 'undo brings both back');
  { const p = U.clone(D.prog()); p.days[0].ex.splice(2, 1); D.saveProg(p); await t.go('today', 200); await t.go('w-' + wid, 300); ok(/^You did Dumbbell/.test(note()), 'an exercise you took out of the plan later is not offered back'); }
  { const old = D.workouts().filter(z => z.day === D.prog().days[0].id)[1]; const o = U.clone(old); o.ex[0].id = 'push-up'; o.ex[0].from = 'barbell-bench-press'; D.saveWorkout(o); await t.go('w-' + o.id, 300); ok(!note(), 'older sessions do not ask'); }
  /* 4 no plan */
  await reset(); Workout.empty(); await w(300); Workout.add(['barbell-bench-press']); await w(300); await wkSwap('Push-up'); ok(toast() === 'Swapped to Push-up', 'outside a plan there is nothing to offer: ' + toast());
  Store.del('active'); await w(100); const bad = out.filter(x => x.startsWith('FAIL')); return { checks: out.length, failed: bad.length, bad, sample: out.filter(x => /offer|says so|summary|nothing/.test(x)) };
};
