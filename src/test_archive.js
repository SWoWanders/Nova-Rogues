// Vesperhold, parts 4 and 5, the Bell Archive, the Lantern Spire and the ending: node test_archive.js <http address of the page> <shots> <desk|phone>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [, , html, shots, size] = process.argv; let bad = 0;
const ok = (c, m, x = '') => { console.log(c ? 'ok  ' : 'FAIL', m, x === '' ? '' : JSON.stringify(x)); if (!c) bad++ };
(async () => {
  const ph = size === 'phone', c = await chromium.launchPersistentContext(require('fs').mkdtempSync(require('os').tmpdir() + '/nr'), { executablePath: '/usr/bin/google-chrome', viewport: ph ? { width: 360, height: 740 } : { width: 1100, height: 720 }, hasTouch: ph }); c.setDefaultTimeout(9000);
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !m.location().url.endsWith('favicon.ico') && errs.push(m.text()));
  await p.addInitScript(() => { try { localStorage.setItem('novaRogues.slice.settings', '{"quick":true}') } catch (e) { } });
  await p.goto(html); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 30000 });
  await p.click('#newBtn'); await p.waitForTimeout(200); await p.click('#mp [data-close]');
  const shot = n => p.screenshot({ path: `${shots}/ar_${n}_${size}.png` }), ev = (f, a) => p.evaluate(f, a);
  const fits = async n => { await p.waitForTimeout(150); const r = await ev(() => { const m = document.getElementById('mp'); return [m.scrollWidth - m.clientWidth, [...m.querySelectorAll('button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)] }); ok(r[0] <= 1 && !r[1].length, 'fits: ' + n, r[0] <= 1 && !r[1].length ? '' : r); await shot(n) };
  const press = async t => { await p.locator('#mp button', { hasText: t }).first().click(); await p.waitForTimeout(150) };
  const has = t => ev(t => document.getElementById('modal').classList.contains('on') && document.getElementById('mp').textContent.includes(t), t);
  const near = () => ev(() => __nr.drNear()?.t), act = async () => { await ev(() => __nr.drAct()); await p.waitForTimeout(250) };
  const walk = async (x, y) => { await ev(([x, y]) => { const b = __nr.DR; for (let i = 0; i < 40 * 16; i++)b.seen.add(i); b.warm = 100; for (const q of b.bots) if (!q.ok) q.off = true; const v = __nr.drView(); __nr.drTap(v.x + (x + .5) * v.T, v.y + (y + .5) * v.T) }, [x, y]);
    await p.waitForFunction(([x, y]) => { const b = __nr.DR, W = b && b.rows[0].length; return !b || (b.p === y * W + x && !b.mv) || document.getElementById('modal').classList.contains('on') }, [x, y], { timeout: 30000 }); await p.waitForTimeout(150);
    const at = await ev(() => { const b = __nr.DR, W = b && b.rows[0].length; return b && [b.p % W, b.p / W | 0] }); ok(at && at[0] === x && at[1] === y, `walked to ${x},${y}`, at) };
  await ev(() => { const N = __nr, S = N.S; N.calm && N.calm(true); for (const k of ['will', 'jon']) S[k].st = 'crew'; S.zev && (S.zev.st = 'crew');
    S.loc = 'corrow'; const d = S.dome; d.st = 'hall'; d.will = false; d.got = ['cell', 'satchel', 'valve']; d.way = 'jon'; d.panel = true; d.party = [];
    Object.assign(d.orch, { st: 'done', lamps: [true, true, true], seed: 2, card: true, tune: true, fruit: true }); Object.assign(d.pump, { st: 'done', valves: [true, true, false], tune: false, parts: true }); N.dmHall() });
  ok(await ev(() => __nr.S.schema) === 22, 'save version 22');
  ok((await ev(() => __nr.jobs().list.join(' '))).includes('Bell Archive'), 'the note mentions the Bell Archive');
  await p.waitForTimeout(300); await press('Across to the Bell Archive'); await fits('01_party');
  const ks = await ev(() => [...document.querySelectorAll('#mp [data-k]')].map(b => b.dataset.k)); for (const k of ['zev', 'jon']) if (ks.includes(k)) { await p.click(`#mp [data-k="${k}"]`); await p.waitForTimeout(80) }
  const zev = ks.includes('zev'); await p.click('#dmGo'); await p.waitForTimeout(900); ok(await ev(() => __nr.DR?.kind === 'arch'), 'in the Bell Archive'); await shot('02_door');
  await walk(2, 12); ok(await near() === 'Use the keycard', 'at the staff door', await near()); await act(); ok(await ev(() => __nr.S.dome.arch.door), 'the door opens');
  // the Hush: Wits run out, and Nova wakes by the door
  await ev(() => { const b = __nr.DR; b.p = 6 + 4 * 24; b.warm = .1; __nr.stepDrain(.5) }); ok(await ev(() => __nr.DR.p === __nr.DR.L.start && __nr.DR.warm === 100), 'the Hush sends Nova to sleep by the door'); await shot('03_doze');
  await walk(12, 5); ok(await near() === 'Switch off the loudspeaker', 'at a switch', await near()); await act(); ok(await ev(() => __nr.S.dome.arch.sw[0]), 'speaker off');
  await walk(4, 5); ok(await near() === 'Read the card on the desk', 'at a card', await near()); await act(); await fits('04_card'); await press('Put it back');
  await walk(2, 2); await act(); await fits('05_anchor'); await press('Shut it');
  await walk(8, 2); ok(await near() === 'Open the Bell cabinet', 'at the Bell cabinet', await near()); await act(); await fits('06_bell'); await press('Take it');
  if (!zev) { await walk(21, 10); await act(); ok(await has('Switch off the speaker'), 'the big speaker drowns it'); await press('Hm') }
  await walk(1, 9); await act(); ok(await ev(() => __nr.S.dome.arch.sw[2]), 'long room speaker off');
  await walk(21, 10); ok(await near() === 'Wind the cylinder player', 'at the player'); await act(); await fits('07_verse'); ok(await has('home will mend'), 'the third verse');
  ok(await ev(() => __nr.S.dome.arch.st === 'verse' && __nr.dmVerses() === 3), 'three verses', await ev(() => __nr.S.dome.arch));
  await press('Back to Lamplight Hall'); await walk(13, 11); await ev(() => { const b = __nr.DR, v = __nr.drView(); __nr.drTap(v.x + 6.5 * v.T, v.y + 12.5 * v.T) });
  await p.waitForFunction(() => document.getElementById('modal').classList.contains('on'), null, { timeout: 20000 }); await fits('08_brann'); ok(await has('Marshal Brann'), 'Brann is waiting');
  await press('Play it for him'); await fits('09_brann2'); await press('Thank you, Marshal'); ok(await ev(() => __nr.S.dome.arch.brann === 'ally' && __nr.S.dome.arch.st === 'done'), 'Brann is an ally');
  await p.waitForTimeout(300); ok(await has('Up the Lantern Spire'), 'the Hall offers the Spire'); const cr = await ev(() => __nr.S.credits);
  await press('Up the Lantern Spire'); await fits('10_spire'); await press('Walk in with Brann'); await fits('11_top');
  ok(await has('Radio the Hall'), 'the organ is always a way'); ok(await has('Zev plays') === (zev), 'Zev plays if he knows the tune');
  await press(zev ? 'Zev plays' : 'Radio the Hall'); await fits('12_seal'); await press('After him'); await fits('13_vault'); await press('Wake the founders'); await fits('14_free');
  ok(await ev(() => __nr.S.dome.st === 'free' && __nr.S.dome.end === 'founders'), 'Vesperhold is free'); ok(await ev(() => __nr.S.credits) === cr + 250, '250 credits');
  await press('Out into the morning'); await p.waitForTimeout(500); await fits('15_morning'); ok(await has('morning'), 'the apron in daylight');
  ok(!(await ev(() => __nr.jobs().list.join(' '))).includes('Vesperhold'), 'nothing left to do in Vesperhold', await ev(() => __nr.jobs().list));
  await p.reload(); await p.waitForFunction(() => !document.getElementById('contBtn')?.disabled, null, { timeout: 30000 }).catch(() => { }); await p.click('#contBtn'); await p.waitForTimeout(900);
  ok(await ev(() => __nr.S.schema === 22 && __nr.S.dome.st === 'free' && __nr.scene() === 'apron'), 'the save kept the free city');
  ok(!errs.length, 'no page errors', errs.slice(0, 5));
  await c.close(); console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0)
})().catch(e => { console.log('CRASH', e.message); process.exit(2) });
