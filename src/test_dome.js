// Vesperhold, part 1 (Operation 08): node test_dome.js <http address of the page> <shots> <desk|phone>
// Give it an http address (python3 -m http.server in the game folder): Chrome often drops all storage of a file:// page on reload.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [, , html, shots, size] = process.argv; let bad = 0;
const ok = (c, m, x = '') => { console.log(c ? 'ok  ' : 'FAIL', m, x === '' ? '' : JSON.stringify(x)); if (!c) bad++ };
(async () => {
  const ph = size === 'phone', c = await chromium.launchPersistentContext(require('fs').mkdtempSync(require('os').tmpdir() + '/nr'), { executablePath: '/usr/bin/google-chrome', viewport: ph ? { width: 360, height: 740 } : { width: 1100, height: 720 }, hasTouch: ph }); c.setDefaultTimeout(9000);
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !m.location().url.endsWith('favicon.ico') && errs.push(m.text()));
  await p.addInitScript(() => { try { localStorage.setItem('novaRogues.slice.settings', '{"quick":true}') } catch (e) { } });
  await p.goto(html); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 30000 });
  await p.click('#newBtn'); await p.waitForTimeout(200); await p.click('#mp [data-close]');
  const shot = n => p.screenshot({ path: `${shots}/dm_${n}_${size}.png` }), ev = (f, a) => p.evaluate(f, a);
  const fits = async n => { await p.waitForTimeout(150); const r = await ev(() => { const m = document.getElementById('mp'); return [m.scrollWidth - m.clientWidth, [...m.querySelectorAll('button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)] }); ok(r[0] <= 1 && !r[1].length, 'fits: ' + n, r[0] <= 1 && !r[1].length ? '' : r); await shot(n) };
  const press = async t => { await p.locator('#mp button', { hasText: t }).first().click(); await p.waitForTimeout(120) };
  const has = t => ev(t => document.getElementById('mp').textContent.includes(t), t);
  // walk to a tile by tapping it, as a player would (the map counts as seen, so the path can be planned)
  const walk = async (x, y) => { await ev(([x, y]) => { const b = __nr.DR; for (let i = 0; i < 30 * 14; i++)b.seen.add(i); b.warm = 100; const v = __nr.drView(); __nr.drTap(v.x + (x + .5) * v.T, v.y + (y + .5) * v.T) }, [x, y]);
    await p.waitForFunction(([x, y]) => { const b = __nr.DR; return !b || (b.p === y * 30 + x && !b.mv) || document.getElementById('modal').classList.contains('on') }, [x, y], { timeout: 30000 }); await p.waitForTimeout(150) };
  const at = () => ev(() => __nr.DR && [__nr.DR.p % 30, __nr.DR.p / 30 | 0]);
  const close = async () => { if (await ev(() => document.getElementById('modal').classList.contains('on'))) { await p.locator('#mp button').first().click(); await p.waitForTimeout(120) } };
  await ev(() => { const N = __nr, S = N.S; S.calm = 1; N.calm && N.calm(true); S.will.st = 'crew'; S.jon.st = 'crew'; S.credits = 20; S.cargo.food = 3; S.loc = 'hollow' });
  ok(await ev(() => !__nr.S.dome || __nr.S.dome.st === 'none'), 'a new game has not heard the call');
  ok(await ev(() => __nr.domeCall()), 'the call comes in once Will is aboard'); await fits('01_call'); await press('Plot a course');
  ok(await ev(() => document.body.innerHTML.length && __nr.S.dome.st === 'heard'), 'heard');
  ok((await ev(() => __nr.jobs().list.join(' '))).includes('Vesperhold'), 'the next-step list mentions Vesperhold', await ev(() => __nr.jobs().list));
  await ev(() => __nr.arrive('corrow')); await p.waitForTimeout(400); ok(await ev(() => __nr.scene()) === 'apron', 'landed on the apron', await ev(() => __nr.scene())); await fits('02_apron');
  await press('What now'); await fits('03_will'); await press('Ten minutes'); await fits('04_taken'); await press('Go after him');
  ok(await ev(() => __nr.S.dome.st === 'drain' && __nr.S.dome.will), 'Will is taken');
  await fits('05_party'); ok(await ev(() => document.querySelectorAll('#mp [data-k]').length) === 1, 'only Jon can come (Will is taken)');
  await p.click('#mp [data-k="jon"]'); await p.waitForTimeout(100); await p.click('#dmGo'); await p.waitForTimeout(900);
  ok(await ev(() => __nr.scene()) === 'drain', 'in the Drain Lines'); await shot('06_drain');
  ok(await ev(() => __nr.DR.fol.length) === 1, 'Big Jon follows');
  // the warmth runs out: the crew goes back and keeps what it found
  await walk(6, 7); await ev(() => { __nr.DR.warm = .2 }); await p.waitForTimeout(400); ok(await has('Too cold'), 'too cold sends the crew out'); await fits('07_cold'); await press('Warm again');
  await p.waitForTimeout(400); ok(await ev(() => __nr.scene()) === 'drain', 'back in');
  // the power cell, north in the cold water
  await walk(9, 1); ok(await ev(() => __nr.S.dome.got.includes('cell')), 'picked up the power cell'); await shot('08_cell');
  // the panel and its riddle
  await walk(5, 11); ok((await ev(() => __nr.drNear()?.t)) === 'Wake the panel', 'the panel is in reach', await ev(() => __nr.drNear()?.t));
  await ev(() => __nr.drAct()); await fits('09_panel'); await press('The Harbour Bell'); ok(await ev(() => __nr.S.dome.panel), 'riddle answered');
  await walk(6, 10); ok(await ev(() => __nr.S.dome.got.includes('cache') && __nr.S.cargo.medicine >= 2), 'emergency cupboard opened');
  // a drone in the long corridor: walk into it, then mend it
  await walk(11, 5); const sp = await ev(() => { const b = __nr.DR, q = b.bots[0]; return q.ok });
  ok(!sp, 'the first drone is rogue');
  await ev(() => { const b = __nr.DR, q = b.bots[0]; q.t = -99; q.p = 12 + 5 * 30; q.from = q.p }); await walk(11, 5);
  ok((await ev(() => __nr.drNear()?.t)) === 'Mend the drone', 'can mend the drone', await ev(() => __nr.drNear()?.t)); await ev(() => __nr.drAct());
  await p.waitForFunction(() => !document.getElementById('dmSeq'), null, { timeout: 15000 }); await fits('10_repair');
  // copy the pattern; the first try misses on purpose
  const ready = () => p.waitForFunction(() => document.querySelector('#mp [data-w]:not([disabled])'), null, { timeout: 15000 });
  await ready(); { const w = await ev(() => __nr.DR.wires[0]); await p.click(`#mp [data-w="${(w + 1) % 4}"]`); await p.waitForTimeout(200) }
  ok(await ev(() => !!document.getElementById('dmSeq')), 'a wrong wire shows a new pattern');
  await ready(); for (const w of await ev(() => [...__nr.DR.wires])) { await p.click(`#mp [data-w="${w}"]`); await p.waitForTimeout(120) }
  ok(await ev(() => __nr.DR.bots[0].follow), 'the mended drone follows'); await p.waitForTimeout(400); await shot('11_mended');
  ok(await ev(() => __nr.DR.bots[0].ok), 'the drone is mended', await ev(() => [__nr.DR.bots[0].ok, __nr.DR.bots[0].off]));
  // Will's satchel
  await ev(() => { for (const q of __nr.DR.bots) if (!q.ok) q.off = true }); await walk(19, 5); ok(await has('satchel'), 'found Will\'s satchel'); await fits('12_satchel'); await close();
  // the barricade: Big Jon moves it
  await walk(21, 6); ok((await ev(() => __nr.drNear()?.t)) === 'Talk to the scavengers', 'at the barricade', await ev(() => __nr.drNear()?.t)); await ev(() => __nr.drAct()); await fits('13_nell');
  ok(await ev(() => [...document.querySelectorAll('#mp button')].find(b => b.textContent.startsWith('Pay')).disabled), 'cannot pay with 20 credits');
  await press('Have you seen Will'); await fits('14_nell_will'); await press('Back'); await press('Big Jon moves'); ok(await ev(() => __nr.S.dome.way) === 'jon', 'Jon moved it');
  await walk(25, 8); ok(await ev(() => __nr.S.dome.got.includes('valve')), 'Valve Key'); await shot('15_valve');
  await walk(28, 8); ok((await ev(() => __nr.drNear()?.t)) === 'Look at the sluice gate', 'sluice in reach'); await ev(() => __nr.drAct()); await fits('16_sluice'); ok(await has('Get Will out first'), 'the sluice waits until Will is free'); await close();
  // save and reload in the drains
  await ev(() => __nr.S && 0); await p.reload(); await p.waitForFunction(() => !document.getElementById('contBtn')?.disabled, null, { timeout: 30000 }).catch(() => { });
  await p.click('#contBtn'); await p.waitForTimeout(900); ok(await ev(() => __nr.scene()) === 'apron', 'a reload in the drains comes back to the apron', await ev(() => __nr.scene()));
  ok(await ev(() => { const d = __nr.S.dome; return d.st === 'drain' && d.got.includes('valve') && d.got.includes('satchel') && d.way === 'jon' && d.panel }), 'the save kept everything', await ev(() => __nr.S.dome));
  await fits('17_back'); await press('Into the Drain Lines'); await p.click('#dmGo'); await p.waitForTimeout(700);
  ok(await ev(() => !__nr.DR.solid[22 + 6 * 30] && !__nr.DR.solid[6 + 10 * 30]), 'opened ways stay open');
  await ev(() => { for (const q of __nr.DR.bots) q.off = true }); await walk(27, 9); ok((await ev(() => __nr.drNear()?.t)) === 'Climb the ladder', 'at the ladder');
  await ev(() => __nr.drAct()); await p.waitForTimeout(1300); await fits('18_hall'); await press('We are looking'); await fits('19_hester'); await press('What has he'); await press('How do we'); await fits('20_hymn'); await press('And Will'); await press('Get Will out');
  ok(await ev(() => __nr.S.dome.st === 'hall' && !__nr.S.dome.will && __nr.S.will.st === 'crew'), 'part 1 done, Will is back'); await fits('21_will'); ok(await has('Ask her about the Glass Orchard'), 'it says what comes next');
  await press('Back to work'); await p.waitForTimeout(300); await fits('22_after'); ok(await has('Lamplight Hall'), 'the apron offers the Hall');
  ok(await ev(() => !__nr.jobs().list.join(' ').includes('chalk')), 'no more drain step');
  ok(!errs.length, 'no page errors', errs.slice(0, 5));
  await c.close(); console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0)
})().catch(e => { console.log('CRASH', e.message); process.exit(2) });
