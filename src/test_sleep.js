// Nova asleep in his bunk: node test_sleep.js <index.html> <shots folder> <phone|desk>
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const [, , html, shots, mode] = process.argv, phone = mode === 'phone', http = require('http'), fs = require('fs'), path = require('path'), root = path.dirname(path.resolve(html));
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'image/webp' }); r.end(d) }) }).listen(0); await new Promise(r => setTimeout(r, 100));
  const b = await chromium.launch(), p = await b.newPage(phone ? { viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  p.setDefaultTimeout(20000); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x) }, E = (f, a) => p.evaluate(f, a), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/${path.basename(html)}`); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 40000 }); await p.click('#newBtn'); await p.click('#mp [data-close]'); await p.waitForFunction(() => scene === 'city');
  await E(() => { MUG = []; mugCalm = 1e9; TRP = []; enter(BLD[0]) }); await p.waitForFunction(() => ROOM && ROOM.img && ROOM.t > .4);
  const near = () => E(() => { P.x = 850 * ROOM.k; P.y = 1330 * ROOM.k; P.path = null });
  const tap = async (u, v) => { await near(); await p.waitForTimeout(150); const [x, y] = await E(([u, v]) => [(u * ROOM.k - cam.x) * ZOOM + VW / 2, (v * ROOM.k - cam.y) * ZOOM + VH / 2], [u, v]); await p.mouse.click(x, y); await p.waitForFunction(() => modalOpen()) };
  const text = () => p.textContent('#mp');
  const night = async (n, skip) => { const day = await E(() => S.day), t0 = Date.now(); await p.click('#buS'); await p.waitForFunction(() => sleepIn()); ok(n + ': no buttons over the bed', await E(() => ['hud', 'menuBtn', 'act'].every(i => document.getElementById(i).style.display === 'none')) && await E(d => S.day === d, day));
    if (skip) { await p.waitForFunction(() => SLEEP.t > 1.2); await p.mouse.click(150, 300) } else { await p.waitForFunction(() => SLEEP.t > 3.3); await p.screenshot({ path: `${shots}/sleep_${n}_${mode}.png` }) }
    const game = await E(() => new Promise(r => { let l = 0; const f = () => SLEEP ? (l = SLEEP.end - SLEEP_DIP, requestAnimationFrame(f)) : r(l); f() }));
    ok(n + ': the day turns and is saved', await E(d => S.day === d + 1 && JSON.parse(localStorage.getItem(SAVE_KEY)).day === d + 1 && !SLEEP && scene === 'room', day)); ok(n + (skip ? ': a tap wakes him early' : ': five seconds asleep'), skip ? game < 2.5 : Math.abs(game - 5) < .01, game.toFixed(2) + ' s');
    await p.waitForTimeout(400); await E(() => { if (modalOpen()) closeModal() }); ok(n + ': buttons back, zoom back', await E(() => document.getElementById('hud').style.display === 'block' && ZOOM === roomZoom())) };
  await tap(1000, 1150); ok('top tap', /top one/.test(await text())); await night('top');
  await tap(1045, 1262); ok('tap on the lower pillow is the bunk, not the trunk', /bottom one/.test(await text())); await night('low');
  await E(() => S.crew.push(POD_RECRUIT.name)); await tap(1000, 1150); ok('top bunk is taken once Orla is aboard', /bottom one/.test(await text())); await night('key', true);
  await near(); await E(() => { P.sector = 6; const s = ROOM.spots.find(s => s.id === 'redtrunk'); roomTap(1040 * ROOM.k, 1320 * ROOM.k) }); await p.waitForFunction(() => ROOM.say); ok('the red trunk still answers', !await E(() => modalOpen()));
  await p.screenshot({ path: `${shots}/sleep_after_${mode}.png` });
  ok('no page errors', !errs.length, errs.slice(0, 3).join(' | ')); console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message); process.exit(1) });
