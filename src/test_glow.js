// Moving light over still paint: node test_glow.js <html> <shots folder> <desk|phone> [cities]
const { chromium } = require('playwright');
(async () => {
  const [, , html, shots, mode] = process.argv, phone = mode === 'phone', http = require('http'), fs = require('fs'), path = require('path'), root = path.dirname(path.resolve(html));
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'image/webp' }); r.end(d) }) }).listen(0); await new Promise(r => setTimeout(r, 100));
  const b = await chromium.launch(), p = await b.newPage(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  let bad = 0; const ok = (v, n, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x) }, E = (f, a) => p.evaluate(f, a), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/${path.basename(html)}`); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 60000 }); await p.click('#newBtn'); await p.click('#mp [data-close]'); await p.waitForFunction(() => scene === 'city');
  // the clock is held by the test, so two pictures differ only by what moves with it
  await E(() => { window.T0 = null; const real = performance.now.bind(performance); performance.now = () => T0 ?? real(); window.requestAnimationFrame = () => 0; window.real = real;
    window.snap = t => { T0 = t; render(); T0 = null; return cx.getImageData(0, 0, cv.width, cv.height) };
    window.moved = (a, b, x, y, w, h) => { const s = DPR * ZOOM, X = Math.round(((x - cam.x) * ZOOM + VW / 2) * DPR), Y = Math.round(((y - cam.y) * ZOOM + VH / 2) * DPR); let d = 0, n = 0; for (let j = Math.max(0, Y); j < Math.min(cv.height, Y + h * s); j += 2) for (let i = Math.max(0, X); i < Math.min(cv.width, X + w * s); i += 2) { const o = (j * cv.width + i) * 4; d += Math.abs(a.data[o] - b.data[o]) + Math.abs(a.data[o + 1] - b.data[o + 1]) + Math.abs(a.data[o + 2] - b.data[o + 2]); n++ } return n ? d / n / 3 : -1 } });
  const grab = async n => fs.writeFileSync(`${shots}/glow_${n}${phone ? '_phone' : ''}.jpg`, Buffer.from((await E(() => cv.toDataURL('image/jpeg', .9))).split(',')[1], 'base64'));
  const settle = () => E(() => { closeModal(); MUG = []; mugCalm = 1e9; TRP = []; S.heat = 0 });
  ok(await E(() => Object.keys(GLOW.rooms).every(k => ROOM_ART[k])) && await E(() => Object.keys(ROOM_ART).every(k => GLOW.rooms[k]?.length)), 'every room has moving light');
  ok(await E(() => Object.entries(GLOW.pieces).every(([c, o]) => c === 'story' || Object.keys(o).every(n => ART_SRC[c][n]))), 'every street piece exists');
  for (const c of (process.argv[5] || 'hollow,moss,rime,cinder,vesper,halfway').split(',')) {
    if (c !== 'hollow') { await E(c => { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 5); arrive(c) }, c); await p.waitForFunction(c => scene === 'city' && CUR === c, c, { timeout: 60000 }); await E(() => { window.requestAnimationFrame = () => 0 }) }
    await settle();
    await E(() => { const n = { rime: 'brazier', cinder: 'slag', vesper: 'fountain', halfway: 'coral', moss: 'lamp', hollow: 'lamp' }[CUR], d = DECOR.find(d => d.img === n); window.D = d; P.x = d.cx + 60; P.y = d.base + 40; P.path = null });
    const r = await E(() => { const a = [5000, 5700, 6400, 7100].map(snap); return Math.max(...a.slice(1).map(b => moved(a[0], b, D.cx - D.sw / 2, D.base - D.sh, D.sw, D.sh))) }); await grab(c + '_street'); ok(r > .8, `${c}: ${await E(() => D.img)} moves`, r.toFixed(1));
    for (const id of ['food', 'tavern', 'clinic', 'parts']) {
      await E(id => enter(BLD.find(b => b.id === id)), id); await p.waitForFunction(() => ROOM && roomImg(ROOM.key).complete); await E(() => { ROOM.npc = []; render(); ROOM.t = 1; P.x = 450 * ROOM.k; P.y = 560 * ROOM.k; P.path = null });
      const q = await E(() => { const k = ROOM.k, floor = moved(snap(5000), snap(5450), 400 * k, 500 * k, 80 * k, 30 * k), g = GLOW.rooms[ROOM.key], f = g.find(q => 'FG'.includes(q[0])) || g[0], box = 'FGKNJ'.includes(f[0]); P.x = f[1] * k; P.y = 420 * k; const a = snap(5000), b = snap(5450); return { k: ROOM.key, kind: f[0], hot: moved(a, b, (f[1] - (box ? 0 : 20)) * k, (f[2] - (box ? 0 : 20)) * k, (box ? f[3] : 40) * k, (box ? f[4] : 40) * k), floor } });
      ok(q.hot > .8 && q.floor >= 0 && q.floor < 1, `${q.k}: ${q.kind} moves, the floor does not`, `${q.hot.toFixed(1)} ${q.floor.toFixed(2)}`); if (id !== 'parts' || c === 'cinder') await grab(q.k); await E(() => leaveRoom()); await settle() } }
  // how long the light takes to ask for, against the whole frame
  const ms = await E(() => { const n = 300, t = f => { const a = real(); for (let i = 0; i < n; i++) f(); return (real() - a) / n }; let m = 0, w = ''; for (const k in GLOW.rooms) { const v = t(() => drawGlow(GLOW.rooms[k], 0, 0, .77, 13)); cx.getImageData(0, 0, 1, 1); if (v > m) { m = v; w = k } } return [m, w] });
  ok(ms[0] < 4, 'the dearest room costs little', `${ms[0].toFixed(2)} ms a frame, ${ms[1]}`);
  await p.emulateMedia({ reducedMotion: 'reduce' }); ok(await E(() => { T0 = 1; const a = glowTime(); T0 = 9999; const b = glowTime(); T0 = null; return a === b }), 'reduce motion holds it still');
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | ')); console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); await b.close(); srv.close(); process.exit(bad ? 1 : 0)
})().catch(e => { console.error(e); process.exit(1) });
