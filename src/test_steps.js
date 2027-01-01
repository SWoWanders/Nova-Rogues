// Footsteps on every ground but snow (test_snow.js has that): node test_steps.js <http address> <output folder> <desk|phone>
// Writes steps_preview.wav: the game's own sound, one kind of ground after another, in the order it prints.
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), fs = require('fs');
const [, , html, out, size] = process.argv; let bad = 0;
const ok = (c, m, x = '') => { console.log(c ? 'ok  ' : 'FAIL', m, x === '' ? '' : JSON.stringify(x)); if (!c) bad++ };
(async () => {
  const ph = size === 'phone', c = await chromium.launchPersistentContext(fs.mkdtempSync(require('os').tmpdir() + '/nr'), { viewport: ph ? { width: 360, height: 740 } : { width: 1100, height: 720 }, hasTouch: ph, isMobile: ph });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); const E = (f, a) => p.evaluate(f, a);
  await p.goto(html); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 60000 });
  await p.click('#newBtn'); await p.waitForTimeout(200); await p.click('#mp [data-close]'); await p.waitForFunction(() => scene === 'city', null, { timeout: 30000 });
  await E(async () => { __nr.calm(true); snowLoad(); await SN.load });
  ok(await E(() => Object.keys(STEP_VOL).every(g => Object.keys(SN.buf).filter(k => k.startsWith(g + '_')).length >= 5)), 'every ground has at least five steps');
  // every open spot of every city has a sound, and the right kinds turn up there
  const want = { hollow: 'gravel,stone', moss: 'grass,gravel,stone,water,wood', rime: 'deep,ice,metal,packed', cinder: 'gravel,metal,stone', vesper: 'gravel,metal,stone', halfway: 'metal' };
  for (const k in want) { const r = await E(async k => { S.loc = k; S.pos = null; showCity(k); await new Promise(y => { const f = () => scene === 'city' && CUR === k ? y() : setTimeout(f, 60); f() }); const n = {}; for (let y = 20; y < W.h; y += 22) for (let x = 20; x < W.w; x += 22) if (!blockedPx(x, y)) { const g = snowAt(x, y) || groundAt(x, y); n[g] = (n[g] || 0) + 1 } return n }, k); ok(Object.keys(r).sort().join() === want[k], k, r) }
  // really walk there
  const walk = async (w, key = 'd') => { const at = await E(w => { for (let y = 400; y < W.h - 200; y += 20) for (let x = 400; x < W.w - 600; x += 20) { let n = 0; while (n < 260 && groundAt(x + n, y) === w && !blockedPx(x + n, y)) n += 10; if (n >= 260) { P.x = x; P.y = y; P.path = null; SN.said.length = 0; return [x, y] } } }, w); if (!at) return []; await p.keyboard.down(key); await p.waitForTimeout(1000); await p.keyboard.up(key); return E(() => [...SN.said]) };
  const go = k => E(async k => { S.loc = k; S.pos = null; showCity(k); await new Promise(y => { const f = () => scene === 'city' && CUR === k ? y() : setTimeout(f, 60); f() }) }, k);
  for (const [k, g] of [['hollow', 'stone'], ['moss', 'grass'], ['halfway', 'metal']]) { await go(k); const s = await walk(g); ok(s.length >= 2 && s.every(n => n.startsWith(g)), `walking on ${g} in ${k}`, s) }
  // indoors: a wooden room, and the ship
  for (const [k, id, g] of [['moss', 'exchange', 'wood'], ['vesper', 'exchange', 'tile'], ['hollow', 'lark', 'wood']]) { await go(k);
    await E(id => { const b = BLD.find(b => b.id === id); roomImg(roomKey(b)); SN.said.length = 0; P.path = null; enter(b) }, id); await p.waitForFunction(() => scene === 'room', null, { timeout: 15000 }).catch(() => 0);
    await p.waitForTimeout(500); await p.keyboard.down(id === 'lark' ? 's' : 'a'); await p.waitForTimeout(900); await p.keyboard.up(id === 'lark' ? 's' : 'a'); const s = await E(() => [...SN.said]); ok(s.length > 1 && s.slice(1).every(n => n.startsWith(g)), `${g} inside ${k} ${id}`, s);
    if (id === 'lark') ok(await E(() => groundAt(620 * ROOM.k, 957 * ROOM.k)) === 'metal', 'the round hatch amidships is metal'); await E(() => { dropRoom(); scene = 'city' }) }
  // the people who ask to be named
  await E(() => openMenu()); await p.click('#mCred'); const t = await p.textContent('#mp'); ok(['swuing', 'Eelke', 'EminYILDIRIM', 'ceberation', 'CC BY'].every(w => t.includes(w)), 'sound credits in the menu');
  ok(await E(() => { const m = document.getElementById('mp'); return m.scrollWidth <= m.clientWidth + 1 }), 'the credits fit the screen'); await p.screenshot({ path: `${out}/credits_${size}.png` }); await p.click('#mp [data-close]');
  ok(!errs.length, 'no page errors', errs.length ? errs : '');   // before the preview, which borrows the game's sound system
  if (!ph) { const R = await E(async () => { const keep = { ...AU }, SR = 44100, real = groundAt, res = {}; let all = []; scene = 'title';
      for (const k of Object.keys(STEP_VOL)) { const o = new OfflineAudioContext(1, SR * 2.5, SR), g = o.createGain(); Object.defineProperty(o, 'state', { value: 'running' }); g.gain.value = .5; g.connect(o.destination); let now = 0; Object.defineProperty(o, 'currentTime', { get: () => now });
        AU.ctx = o; AU.sfx = g; groundAt = () => k; for (let i = 0; i < 8; i++) { now = .03 + i * .269; sfx('step') } const b = (await o.startRendering()).getChannelData(0); res[k] = +Math.sqrt(b.reduce((a, v) => a + v * v, 0) / b.length).toFixed(4); for (const v of b) all.push(v) }
      groundAt = real; Object.assign(AU, keep); return { res, all: all.map(v => Math.round(v * 32767)) } });
    console.log('   loudness', JSON.stringify(R.res)); const d = Buffer.from(Int16Array.from(R.all).buffer), h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(out + '/steps_preview.wav', Buffer.concat([h, d])) }
  console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); await c.close(); process.exit(bad ? 1 : 0)
})().catch(e => { console.log('CRASH', e.message.slice(0, 600)); process.exit(1) });
