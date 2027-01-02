// Vesperhold, part 2, the Glass Orchard: node test_orchard.js <http address of the page> <shots> <desk|phone>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [, , html, shots, size] = process.argv; let bad = 0;
const ok = (c, m, x = '') => { console.log(c ? 'ok  ' : 'FAIL', m, x === '' ? '' : JSON.stringify(x)); if (!c) bad++ };
(async () => {
  const ph = size === 'phone', c = await chromium.launchPersistentContext(require('fs').mkdtempSync(require('os').tmpdir() + '/nr'), { executablePath: '/usr/bin/google-chrome', viewport: ph ? { width: 360, height: 740 } : { width: 1100, height: 720 }, hasTouch: ph }); c.setDefaultTimeout(9000);
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !m.location().url.endsWith('favicon.ico') && errs.push(m.text()));
  await p.addInitScript(() => { try { localStorage.setItem('novaRogues.slice.settings', '{"quick":true}') } catch (e) { } });
  await p.goto(html); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 30000 });
  await p.click('#newBtn'); await p.waitForTimeout(200); await p.click('#mp [data-close]');
  const shot = n => p.screenshot({ path: `${shots}/or_${n}_${size}.png` }), ev = (f, a) => p.evaluate(f, a);
  const fits = async n => { await p.waitForTimeout(150); const r = await ev(() => { const m = document.getElementById('mp'); return [m.scrollWidth - m.clientWidth, [...m.querySelectorAll('button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)] }); ok(r[0] <= 1 && !r[1].length, 'fits: ' + n, r[0] <= 1 && !r[1].length ? '' : r); await shot(n) };
  const press = async t => { await p.locator('#mp button', { hasText: t }).first().click(); await p.waitForTimeout(150) };
  const has = t => ev(t => document.getElementById('modal').classList.contains('on') && document.getElementById('mp').textContent.includes(t), t);
  const near = () => ev(() => __nr.drNear()?.t);
  // walk by tapping, with the Wardens looking the other way
  const walk = async (x, y) => { await ev(([x, y]) => { const b = __nr.DR; for (let i = 0; i < 28 * 16; i++)b.seen.add(i); b.warm = 100; b.grace = 1e9; const v = __nr.drView(); __nr.drTap(v.x + (x + .5) * v.T, v.y + (y + .5) * v.T) }, [x, y]);
    await p.waitForFunction(([x, y]) => { const b = __nr.DR; return !b || (b.p === y * 28 + x && !b.mv) || document.getElementById('modal').classList.contains('on') }, [x, y], { timeout: 30000 }); await p.waitForTimeout(150);
    const at = await ev(() => __nr.DR && [__nr.DR.p % 28, __nr.DR.p / 28 | 0]); ok(at && at[0] === x && at[1] === y, `walked to ${x},${y}`, at) };
  const act = async () => { await ev(() => __nr.drAct()); await p.waitForTimeout(200) };
  await ev(() => { const N = __nr, S = N.S; N.calm && N.calm(true); for (const k of ['will', 'jon']) S[k].st = 'crew'; S.zev && (S.zev.st = 'crew');
    S.loc = 'corrow'; const d = S.dome; d.st = 'hall'; d.will = false; d.got = ['cell', 'satchel', 'valve']; d.way = 'jon'; d.panel = true; S.cargo = { food: 0, fuel: 3, parts: 0, medicine: 0 }; N.dmHall() });
  ok(await ev(() => __nr.S.schema) >= 20, 'save version 20 or later');
  await p.waitForTimeout(300); await fits('01_hall'); ok(await has('Ask about the Glass Orchard'), 'Hester knows about the Orchard');
  ok((await ev(() => __nr.jobs().list.join(' '))).includes('first verse'), 'the note points to the Hall', await ev(() => __nr.jobs().list));
  await press('Ask about the Glass Orchard'); await fits('02_tell'); await press('Up to the Glass Orchard'); await fits('03_party');
  const ks = await ev(() => [...document.querySelectorAll('#mp [data-k]')].map(b => b.dataset.k)); ok(ks.includes('will'), 'Will can come now', ks);
  for (const k of ['will', 'jon', 'zev']) if (ks.includes(k)) { await p.click(`#mp [data-k="${k}"]`); await p.waitForTimeout(80) }
  const party = await ev(() => [...document.querySelectorAll('#mp [data-k][aria-pressed="true"]')].map(b => b.dataset.k));
  await p.click('#dmGo'); await p.waitForTimeout(900); ok(await ev(() => __nr.scene() === 'drain' && __nr.DR.kind === 'orch'), 'in the Glass Orchard'); await shot('04_orchard');
  // sight: through glass yes, through a bed no
  ok(await ev(() => { const b = __nr.DR, w = { p: 10 + 12 * 28, face: 3 }; return __nr.orSees(w, 7 + 12 * 28) && !__nr.orSees(w, 10 + 14 * 28) }), 'a Warden sees along the walk, not through a bed');
  ok(await ev(() => { const w = { p: 5 + 12 * 28, face: 0 }; return __nr.orSees(w, 5 + 10 * 28) }), 'a Warden sees through the glass wall');
  // caught: Will talks the first one round, the second walks Nova out
  const catchMe = () => ev(() => { const b = __nr.DR; if (!b) return; const w = b.wd[0]; b.grace = 0; b.p = 20 + 14 * 28; b.mv = null; w.p = w.from = 22 + 14 * 28; w.face = 3; w.wait = 5; __nr.stepDrain(.016) });
  await catchMe(); await p.waitForTimeout(200);
  if (party.includes('will')) { ok(await ev(() => !!__nr.DR && __nr.DR.passes === 0), 'Will talks the first Warden round'); await shot('05_will'); await ev(() => { __nr.DR.grace = 0 }); await catchMe(); await p.waitForTimeout(300) }
  ok(await has('Go quietly'), 'the next Warden walks Nova out'); await fits('06_caught'); await press('Go quietly'); ok(await ev(() => __nr.S.dome.orch.caught) === 1, 'counted'); await press('Up to the Glass Orchard'); await p.click('#dmGo'); await p.waitForTimeout(800);
  // lamp 1, then the middle house opens
  await walk(4, 11); await walk(6, 5); ok(await near() === 'Light the heat lamp', 'at the first lamp', await near()); await act(); ok(await ev(() => __nr.S.dome.orch.lamps[0] && !__nr.DR.solid[8 + 6 * 28]), 'lamp lit, the doorway ice melts'); await shot('07_lamp');
  await walk(16, 8); ok(await ev(() => __nr.S.dome.orch.seed) === 1, 'carrying the seedling'); await walk(2, 3); ok(await near() === 'Plant the seedling', 'at the nursery', await near()); await act(); ok(await ev(() => __nr.S.dome.orch.seed) === 2, 'planted');
  await walk(3, 6); ok(await near() === 'Talk to the Gardener', 'at the Gardener'); await act(); await fits('08_gardener'); ok(await has('BELL ARCHIVE'), 'keycard offered'); await press('Take the keycard'); ok(await ev(() => __nr.S.dome.orch.card), 'have the keycard');
  await walk(15, 4); ok(await near() === 'Light the heat lamp', 'at the second lamp', await near()); await act(); ok(await ev(() => !__nr.DR.solid[17 + 4 * 28]), 'the east doorway opens');
  await walk(22, 4); ok(await near() === 'Look at the frosted glass', 'the Mother Tree is still frosted', await near()); await act(); await fits('09_frost'); await press('Keep going');
  await walk(25, 7); await act(); ok(await ev(() => __nr.S.dome.orch.lamps.every(Boolean)), 'all three lamps'); await p.waitForTimeout(400); await shot('10_thawed');
  await walk(22, 3); ok(await near() === 'Read the Mother Tree\'s glass', 'can read the glass', await near()); await act(); await fits('11_verse'); ok(await has('roof of glass'), 'the first verse');
  ok(await ev(() => __nr.S.dome.orch.st === 'done' && __nr.S.dome.orch.tune === __nr.DR.party.includes('zev')), 'verse kept, tune if Zev came', await ev(() => __nr.S.dome.orch));
  await press('Back down'); await fits('12_hester'); await press('Talk to Hester'); await fits('13_hester2'); ok(await has('still missing'), 'says which verses are still missing'); await press('Back');
  // the fruit, on a second visit
  await press('Up to the Glass Orchard'); await p.click('#dmGo'); await p.waitForTimeout(800); await walk(4, 11); await walk(3, 6); await act(); await fits('14_fruit'); ok(await ev(() => __nr.S.cargo.food) === 3 && await ev(() => __nr.S.dome.orch.fruit), 'the Orchard gives Food');
  await press('Thank you');
  // a reload keeps it all
  await p.reload(); await p.waitForFunction(() => !document.getElementById('contBtn')?.disabled, null, { timeout: 30000 }).catch(() => { }); await p.click('#contBtn'); await p.waitForTimeout(900);
  ok(await ev(() => { const o = __nr.S.dome.orch; return __nr.S.schema >= 20 && o.st === 'done' && o.card && o.fruit && o.lamps.every(Boolean) && o.seed === 2 }), 'the save kept the Orchard', await ev(() => __nr.S.dome.orch));
  ok(!(await ev(() => __nr.jobs().list.join(' '))).includes('Orchard'), 'no Orchard step left');
  ok(!errs.length, 'no page errors', errs.slice(0, 5));
  await c.close(); console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0)
})().catch(e => { console.log('CRASH', e.message); process.exit(2) });
