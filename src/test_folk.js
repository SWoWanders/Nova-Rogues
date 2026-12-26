// townspeople walk: node test_folk.js <html> <shots folder> [phone] <city...>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const [, , html, shots, ...rest] = process.argv, phone = rest.includes('phone'), cities = rest.filter(x => x !== 'phone');
  const http = require('http'), fs = require('fs'), path = require('path'), root = path.dirname(html);
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'image/webp' }); r.end(d) }) }).listen(0); await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
  let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x) };
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() === 404 && !r.url().includes('favicon')) errs.push('404 ' + r.url()) });
  await p.goto(`http://127.0.0.1:${srv.address().port}/${path.basename(html)}`); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 40000 }); await p.click('#newBtn'); await p.click('#mp [data-close]'); await p.waitForFunction(() => scene === 'city', null, { timeout: 30000 });
  for (const c of cities) {
    await p.evaluate(async c => { S.heat = 0; if (S.loc !== c) __nr.arrive(c); MUG = []; mugCalm = 1e9 }, c); await p.waitForFunction(c => scene === 'city' && CUR === c, c, { timeout: 40000 }); await p.evaluate(() => { closeModal(); MUG = []; mugCalm = 1e9 }); await p.waitForTimeout(300);
    await p.waitForFunction(() => __nr.NPC.filter(n => Math.hypot(P.x - n.x, P.y - n.y) < 1200).every(n => __nr.FOLK_IMG[n.who]?.walk && __nr.FOLK_IMG[n.who]?.idle), null, { timeout: 20000 }).catch(() => {});
    const r = await p.evaluate(() => { const n = __nr, o = { n: n.NPC.length }; o.meta = n.NPC.every(a => n.FOLK_META[a.who]); o.img = n.NPC.filter(a => Math.hypot(P.x - a.x, P.y - a.y) < 1200).every(a => n.FOLK_IMG[a.who]?.walk); o.keep = n.NPC.filter(a => a.keeps).map(a => { const b = BLD.find(b => b.id === a.keeps); return [a.who, Math.round(Math.hypot(a.hx - b.door.x, a.hy - b.door.y))] }); o.dup = new Set(n.NPC.map(a => a.x + ',' + a.y)).size === n.NPC.length;
      o.hidden = n.NPC.filter(a => [...BLD, ...DECOR].some(d => d.sh && d.base > a.y && d.base - d.sh * .85 < a.y - 20 && Math.abs(d.cx - a.x) < d.sw * .42)).map(a => a.who);
      const save = [n.P.x, n.P.y]; n.P.x = -9999; const log = n.NPC.filter(a => a.who !== 'zev' && !a.zc && !a.riv).map(a => ({ who: a.who, walked: 0, far: 0, sect: new Set(), bad: 0, max: 0, x: a.x, y: a.y }));
      let t0 = performance.now(), worst = 0; for (let i = 0; i < 120 * 30; i++) { const s = performance.now(); n.stepFolk(1 / 30); worst = Math.max(worst, performance.now() - s);
        n.NPC.filter(a => a.who !== 'zev' && !a.zc && !a.riv).forEach((a, j) => /* Zev and his clerk stand still on purpose */ { const l = log[j], d = Math.hypot(a.x - l.x, a.y - l.y); l.walked += d; l.max = Math.max(l.max, d); l.x = a.x; l.y = a.y; l.far = Math.max(l.far, Math.hypot(a.x - a.hx, a.y - a.hy)); if (a.moving) l.sect.add(a.sector); if (false) l.bad++; if (BLOCK[(a.y / CELL | 0) * GW + (a.x / CELL | 0)]) { const f = nearestFree(a.x, a.y); if (!f || Math.hypot(f[0] * 10 + 5 - a.x, f[1] * 10 + 5 - a.y) > 22) l.bad++ } }) }
      n.P.x = save[0]; n.P.y = save[1]; o.log = log.map(l => ({ ...l, sect: l.sect.size })); o.worst = worst; return o });
    ok(c + ': everyone has a model and sprites', r.meta && r.img && r.n > 2, r.n);
    ok(c + ': shopkeepers start near their doors, in plain sight', r.keep.length >= 6 && r.keep.every(k => k[1] < 190) && r.dup && !r.hidden.length, JSON.stringify([Math.max(...r.keep.map(k => k[1])), r.hidden]));
    ok(c + ': everyone walks', r.log.every(l => l.walked > 200), r.log.map(l => Math.round(l.walked)).join(' '));
    ok(c + ': in several directions', r.log.every(l => l.sect >= 2), r.log.map(l => l.sect).join(' '));
    ok(c + ': stay near home, no jumps, not in walls or water', r.log.every(l => l.far < 1250 && l.max < 4 && !l.bad), JSON.stringify(r.log.map(l => [Math.round(l.far), +l.max.toFixed(1), l.bad])));
    console.log('     slowest step', r.worst.toFixed(1), 'ms');
    // a look outside two shops, with a word from each keeper
    for (const id of ['parts', 'tavern']) { await p.evaluate(id => { closeModal(); const a = NPC.find(n => n.keeps === id) || NPC.find(n => n.keeps); const f = nearestFree(a.x - 50, a.y + 12); P.x = f[0] * 10 + 5; P.y = f[1] * 10 + 5; P.path = null }, id); await p.waitForTimeout(1500); await p.screenshot({ path: `${shots}/keep_${c}_${id}${phone ? '_phone' : ''}.png` }) }
    // Nova walks up: they stop, face him and talk
    const i = await p.evaluate(() => { const n = __nr, a = n.NPC[0], f = n.nearestFree(a.x - 48, a.y + 14); n.P.x = f[0] * 10 + 5; n.P.y = f[1] * 10 + 5; n.P.path = null; return [n.P.x, n.P.y] });
    await p.waitForTimeout(500);
    const t = await p.evaluate(() => { const a = __nr.NPC[0]; return { moving: a.moving, near: a.near || NPC.some(o => o.near && Math.hypot(P.x - o.x, P.y - o.y) <= Math.hypot(P.x - a.x, P.y - a.y) + 14), x: a.x, i: a.i, s: a.sector } }); ok(c + ': stops and talks when Nova is close', !t.moving && t.near, JSON.stringify(t));
    await p.screenshot({ path: `${shots}/folk_${c}${phone ? '_phone' : ''}.png` });
  }
  ok('no page errors', !errs.length, errs.slice(0, 3).join(' | ')); console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); await b.close(); srv.close();
})();
