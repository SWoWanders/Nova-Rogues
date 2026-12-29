const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const file = (/^http/.test(process.argv[2])?'':'file://')+process.argv[2], shots = process.argv[3];
const log = (...a) => console.log(...a);
// the title buttons come on once the pictures have loaded; anything over 30 s is a real stall
const ready = async (pg, n) => { const t = Date.now(); await pg.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 30000 }); log('title ready', n, Date.now() - t, 'ms, save', await pg.evaluate(() => (localStorage.getItem('novaRogues.slice.save') || '').length)) };
(async () => {
  // a real profile folder: the throwaway kind sometimes loses all file:// storage on a reload, which looks like a lost save
  const dir = require('fs').mkdtempSync(require('os').tmpdir() + '/nr-');
  const ctx = await chromium.launchPersistentContext(dir, { executablePath: '/usr/bin/google-chrome', viewport: { width: 1100, height: 720 } }), b = ctx;
  ctx.setDefaultTimeout(8000);
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()) });
  p.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) errs.push('NETWORK ' + r.url()) });
  await p.goto(file); await p.waitForTimeout(800);
  await p.screenshot({ path: shots + '/01_title.png' });
  await p.click('#newBtn'); await p.waitForTimeout(300);
  await p.screenshot({ path: shots + '/02_intro.png' });
  await p.click('#mp [data-close]'); await p.waitForTimeout(200);
  const S = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__nr.S)));
  let s = await S(); log('start', s.credits, s.cargo, s.tank, s.seed);
  // keyboard walk
  await p.keyboard.down('d'); await p.waitForTimeout(700); await p.screenshot({ path: shots + '/03_walk.png' }); await p.keyboard.up('d');
  let pos = await p.evaluate(() => ({ x: window.__nr.P.x, y: window.__nr.P.y })); log('after D', pos);
  // tap Exchange: compute screen coords from world
  const tapB = async id => {
    const pt = await p.evaluate(id => { const b = window.__nr.BLD.find(b => b.id === id); return { x: b.x + b.w / 2, y: b.y + b.h / 2 } }, id);
    // world->screen via the page camera: replicate transform
    const sc = await p.evaluate(pt => { const c = document.getElementById('world'); return null }, pt);
    return pt;
  };
  // walk to a building by calling the same path logic as a tap
  const goto = async id => {
    const t0 = Date.now(); await p.evaluate(() => window.__nr.calm(1e9)); // street muggers off for the scripted walk
    await p.evaluate(id => { const N = window.__nr, b = N.BLD.find(b => b.id === id); N.P.path = N.findPath(N.P.x, N.P.y, b.door.x, b.door.y); N.P.goal = id }, id);
    await p.waitForFunction(() => document.getElementById('modal').classList.contains('on'), null, { timeout: 60000 });
    log('reached', id, ((Date.now() - t0) / 1000).toFixed(1) + 's', await p.evaluate(() => window.__nr.S.walked | 0));
  };
  const flyAuto = async () => { for (let i = 0; i < 160; i++) { await p.waitForTimeout(500);
      const st = await p.evaluate(() => ({ sc: window.__nr.scene(), m: document.getElementById('modal').classList.contains('on'), h: document.querySelector('#mp h2')?.textContent }));
      if (st.sc !== 'flight') { log('flight ended', st.sc, st.h, i / 2 + 's'); if (st.h && st.h !== 'Brasshaven · Dome Docks') await p.click('#mp [data-close]').catch(()=>{}); return }
      if (st.m) { log('flight event', st.h); await p.screenshot({ path: shots + '/09d_event.png' }); if (await p.$('#hC')) await p.click('#hC'); else await p.click('#mp [data-close]'); await p.waitForTimeout(200); await p.evaluate(()=>{ if (window.__nr.F) window.__nr.F.auto = true }) } } log('FLIGHT TIMEOUT') };
  // prevent muggings during the scripted run except the explicit test
  await p.evaluate(() => { window.__nr.S.lastMug = 1e9 });
  // real tap test on the canvas: tap a spot to the right on screen
  await p.mouse.click(800, 360); await p.waitForTimeout(80); await p.screenshot({ path: shots + '/04_sparkle.png' }); await p.waitForTimeout(1500);
  pos = await p.evaluate(() => ({ x: window.__nr.P.x | 0, y: window.__nr.P.y | 0 })); log('after tap', pos);
  await goto('exchange'); await p.screenshot({ path: shots + '/05_exchange.png' });
  await p.click('[data-sa="medicine"]'); s = await S(); log('sold med', s.credits, s.cargo);
  for (let i = 0; i < 30; i++) { const d = await p.$('[data-b="parts"]:not([disabled])'); if (!d) break; await d.click() }
  s = await S(); log('bought parts', s.credits, s.cargo);
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  log('modal closed by Esc', !(await p.evaluate(() => document.getElementById('modal').classList.contains('on'))));
  await goto('warehouse'); await p.screenshot({ path: shots + '/06_warehouse.png' });
  // inspect crates until pod
  for (let i = 0; i < 12; i++) {
    const c = await p.$('[data-c]:not([disabled])'); if (!c) break; await c.click(); await p.waitForTimeout(50);
    if (await p.$('#pRec')) { await p.screenshot({ path: shots + '/07_pod.png' }); await p.click('#pRec'); await p.click('#mp [data-close]'); }
  }
  s = await S(); log('warehouse', s.credits, s.pod, s.crew, s.warehouse.opened.length);
  await p.keyboard.press('Escape');
  await goto('lark'); await p.screenshot({ path: shots + '/08_lark.png' });
  await p.click('#flyB'); await p.waitForTimeout(200); await p.screenshot({ path: shots + '/09_sysmap.png' });
  await p.click('[data-dest="brass"]'); await p.waitForTimeout(300); await p.screenshot({ path: shots + '/09b_flighthelp.png' });
  await p.click('#mp [data-close]'); await p.click('#fAuto'); await p.waitForTimeout(1500); await p.screenshot({ path: shots + '/09c_flight.png' });
  await flyAuto();
  await p.screenshot({ path: shots + '/10_brass.png' });
  s = await S(); log('at brass', s.loc, s.day, s.tank);
  await p.click('#bEx'); await p.waitForTimeout(100);
  await p.click('[data-sa="parts"]');
  for (const g of ['food', 'fuel']) for (let i = 0; i < 9; i++) { const d = await p.$(`[data-b="${g}"]:not([disabled])`); if (!d) break; await d.click() }
  s = await S(); log('brass trade', s.credits, s.cargo);
  await p.screenshot({ path: shots + '/11_brass_ex.png' });
  await p.click('#mp .x'); await p.waitForTimeout(100);
  log('back to brass menu', !!(await p.$('#bLark')));
  await p.click('#bLark'); await p.click('#flyB'); await p.click('[data-dest="hollow"]'); await p.waitForTimeout(200); await p.click('#fAuto'); await flyAuto();
  s = await S(); log('home', s.loc, s.day, s.tank, s.cargo);
  await goto('food'); await p.screenshot({ path: shots + '/12_food.png' });
  for (let i = 0; i < 2; i++) { const g = await p.$('[data-g]:not([disabled])'); if (g) { await g.click(); await p.waitForTimeout(50) } }
  await p.screenshot({ path: shots + '/13_phase.png' });
  s = await S(); log('colony', s.colony, s.credits, s.folk);
  await p.keyboard.press('Escape');
  // mugging
  await p.evaluate(() => window.__nr.startMugging()); await p.waitForTimeout(150); await p.screenshot({ path: shots + '/14_escape.png' });
  for (let i = 0; i < 30; i++) { await p.keyboard.press(i % 2 ? 'ArrowRight' : 'ArrowLeft'); await p.waitForTimeout(40) }
  await p.waitForTimeout(200); log('escape result', await p.textContent('#esc .eh b'));
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !PAIR); await p.evaluate(() => window.__nr.startMugging()); await p.waitForTimeout(9000); log('escape idle result', await p.textContent('#esc .eh b'), (await S()).cargo, (await S()).credits);
  await p.keyboard.press('Escape');
  // reload keeps state
  const before = await S();
  await p.reload(); await ready(p, 'reload');
  log('continue label', await p.textContent('#contBtn'));
  await p.click('#contBtn'); await p.waitForTimeout(200);
  const after = await S();
  log('reload same', JSON.stringify([before.seed, before.cargo, before.credits, before.colony, before.pod]) === JSON.stringify([after.seed, after.cargo, after.credits, after.colony, after.pod]));
  // corrupt save
  await p.close(); const p2 = await ctx.newPage(); p2.on('pageerror', e => errs.push('p2 ' + e.message)); await p2.goto(file); await ready(p2, 'second tab');
  await p2.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
  await p2.evaluate(() => localStorage.setItem('novaRogues.slice.save', '{"schema":1,"seed":"x'));
  await p2.click('#contBtn'); await p2.waitForTimeout(150); const p_ = p2;
  log('corrupt', await p_.textContent('#mp h2')); await p_.screenshot({ path: shots + '/15_corrupt.png' });
  await p_.click('#cbNew'); await p_.waitForTimeout(150); log('fresh after corrupt', await p_.evaluate(() => window.__nr.S.credits)); await p_.click('#mp [data-close]').catch(()=>{});
  await p_.evaluate(() => { window.__nr.S.lastMug = 1e9 }); await p_.waitForTimeout(300); await p_.close();
  // phone
  const ph = await ctx.newPage(); await ph.setViewportSize({ width: 360, height: 740 });
  await ph.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
  ph.on('pageerror', e => errs.push('phone ' + e.message));
  await ph.goto(file); await ready(ph, 'phone'); await ph.click('#contBtn'); await ph.waitForTimeout(300);
  await ph.click('#mp [data-close]').catch(() => { }); await ph.waitForTimeout(200);
  await ph.screenshot({ path: shots + '/16_phone.png' });
  await ph.evaluate(() => { const N = window.__nr, b = N.BLD[1]; N.P.x = b.door.x; N.P.y = b.door.y }); await ph.waitForTimeout(200);
  await ph.click('#act'); await ph.waitForTimeout(200); await ph.screenshot({ path: shots + '/17_phone_ex.png' });
  log('ERRORS', errs);
  await b.close(); require('fs').rmSync(dir, { recursive: true, force: true });
})();
