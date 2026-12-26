// Hollow Rock Phase 3: node test_liberty.js <html> <shots folder> <phone|desk>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const [, , html, shots, mode, half] = process.argv, phone = mode === 'phone', tag = phone ? '_phone' : '';
  const http = require('http'), fs = require('fs'), path = require('path'), root = path.dirname(html);
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'image/webp' }); r.end(d) }) }).listen(0); await new Promise(r => setTimeout(r, 100));
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
  p.setDefaultTimeout(8000); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x) }, E = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: `${shots}/lib_${n}${tag}.png` });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() === 404 && !r.url().includes('favicon')) errs.push('404 ' + r.url()) });
  const url = `http://127.0.0.1:${srv.address().port}/${path.basename(html)}`, title = () => E(() => document.querySelector('#mp h2')?.textContent), press = t => p.locator('#mp [data-j]', { hasText: t }).click();
  await p.goto(url); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 40000 }); await p.click('#newBtn'); await p.click('#mp [data-close]'); await p.waitForFunction(() => scene === 'city');
  // part 1 (pods) and part 2 (signing) are separate runs: the last argument is pods or sign
  const calm = () => E(() => { closeModal(); MUG = []; mugCalm = 1e9; S.heat = 0; if (S.lib.st !== 'gather') TRP = [] }), land = async c => { await E(c => __nr.arrive(c), c); await p.waitForFunction(c => scene === 'city' && CUR === c, c, { timeout: 40000 }); await calm() };
  const go = (x, y) => E(([x, y]) => { const f = nearestFree(x, y); P.x = f[0] * 10 + 5; P.y = f[1] * 10 + 5; P.path = null }, [x, y]), txt = () => E(() => document.querySelector('#mp').innerText), wait = n => p.waitForTimeout(n);
  const fits = async n => ok('fits: ' + n, await E(() => { const r = $('mp').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && $('mp').scrollWidth <= $('mp').clientWidth + 1 }));
  await E(() => { S.jon.st = S.benny.st = S.will.st = S.zev.st = S.maren.st = 'crew'; S.jon.with = S.zev.with = false; S.crew.push('Big Jon', 'Brother Benny', 'Will', 'Zev', 'Lady Maren'); S.credits = 300; S.guise.seen = true; S.colony.phase = 2; S.colony.given = { food: 0, fuel: 0, parts: 0, medicine: 0 }; const n = PHASES[2].need; for (const g in n) { S.colony.given[g] = n[g] - 1; S.cargo[g] = 1 } hudKey = '' });
  await calm(); const res = await E(() => { const out = []; S.colony.phase = 3; for (const k of ['moss','rime','cinder','halfway']) S.lib.pod[k] = 2; const t0 = performance.now();
    for (let run = 0; run < 6; run++) { S.lib.st = 'gather'; S.lib.fol = []; S.lib.in = []; S.lib.lost = 0; for (const n of NPC) if (n.lib) n.forS = null; const d = LIB_EXIT(); P.x = d.x; P.y = d.y + 60; P.path = null; resetTroopers(); mugCalm = 1e9; let t = 0, seen = 0;
      const tgt = () => { const l = S.lib, all = run % 2 ? 2 : 4, left = ['cinder','rime','moss','halfway'].filter(k => !l.in.includes(k) && !l.fol.includes(k)); return l.fol.length && (l.fol.length >= all || !left.length) ? null : left[0] };
      while (!allIn() && t < 900) { const k = tgt(), n = k && NPC.find(n => n.lib === k), q = n ? { x: n.x, y: n.y } : { x: d.x, y: d.y + 60 }; if (!P.path || !P.path.length) { const f = nearestFree(q.x, q.y); P.path = findPath(P.x, P.y, f[0]*10+5, f[1]*10+5) }
        for (let i = 0; i < 20; i++) { step(1/30); t += 1/30 } if (TRP.some(m => m.st === 'chase')) seen++; if (modalOpen()) { closeModal(); P.path = null }
        if (n && Math.hypot(P.x - n.x, P.y - n.y) < 64) { S.lib.fol.push(k); n.trail = []; n.forS = S; P.path = null } if (performance.now() - t0 > 6500 * (run + 1)) { break } }
      out.push([run % 2 ? 'pairs' : 'all four', 'seconds ' + Math.round(t), 'stopped ' + S.lib.lost, 'chased ' + seen, 'in ' + S.lib.in.length]) } return out });
  console.log(res.map(r => r.join(', ')).join('\n'));
  ok('no page errors', !errs.length, errs.slice(0, 3).join(' | ')); console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); await b.close(); srv.close();
})();
