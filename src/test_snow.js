// Footsteps on snow in Rimefall: node test_snow.js <http address> <output folder> <desk|phone>
// Give it an http address (http-server in the repository folder). Writes snow_steps_preview.wav: the game's own sound, one kind of ground after another.
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), fs = require('fs');
const [, , html, out, size] = process.argv; let bad = 0;
const ok = (c, m, x = '') => { console.log(c ? 'ok  ' : 'FAIL', m, x === '' ? '' : JSON.stringify(x)); if (!c) bad++ };
(async () => {
  const ph = size === 'phone', c = await chromium.launchPersistentContext(fs.mkdtempSync(require('os').tmpdir() + '/nr'), { viewport: ph ? { width: 360, height: 740 } : { width: 1100, height: 720 }, hasTouch: ph, isMobile: ph });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); const E = (f, a) => p.evaluate(f, a);
  await p.addInitScript(() => { try { localStorage.setItem('novaRogues.slice.settings', '{"quick":true}') } catch (e) { } });
  await p.goto(html); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 60000 });
  await p.click('#newBtn'); await p.waitForTimeout(200); await p.click('#mp [data-close]');
  // Hollow Rock first: no snow there
  ok(await E(() => __nr.snowAt(__nr.P.x, __nr.P.y)) === null, 'no snow in Hollow Rock');
  const land = () => E(() => { const N = __nr, S = N.S; S.loc = 'rime'; S.pos = null; S.heat = 0; S.lastMug = 1e9; N.calm(true); N.showCity('rime') });
  await land(); await p.waitForFunction(() => __nr.scene() === 'city', null, { timeout: 30000 });
  await E(async () => { __nr.snowLoad(); await __nr.SN.load });
  ok(await E(() => Object.keys(__nr.SN.buf).filter(k => /^(deep|packed|ice|wet)_/.test(k)).length) === 36, 'all 36 snow steps unpack');
  const at = await E(() => { const f = __nr.snowAt; return { path: f(1660, 975), drift: f(1560, 1200), shore: f(2050, 1985), pad: f(440, 450), bridge: f(2860, 1620) } });
  ok(JSON.stringify(at) === JSON.stringify({ path: 'packed', drift: 'deep', shore: 'ice', pad: null, bridge: null }), 'the ground decides the sound', at);
  // really walk, keys down, and hear which steps were played
  const walk = async (x, y, key) => { await E(([x, y]) => { const f = __nr.nearestFree(x, y); __nr.P.x = f[0] * 10 + 5; __nr.P.y = f[1] * 10 + 5; __nr.P.path = null; __nr.SN.said.length = 0 }, [x, y]); await p.keyboard.down(key); await p.waitForTimeout(1600); await p.keyboard.up(key); return E(() => [...__nr.SN.said]) };
  let s = await walk(1660, 975, 'd'); ok(s.length >= 4 && s.every(k => k.startsWith('packed')), 'on the path', s); ok(s.every((k, i) => !i || k !== s[i - 1]), 'never the same step twice running');
  const D = await E(() => { for (let y = 1100; y < 2600; y += 20) for (let x = 1100; x < 3000; x += 20) { let n = 0; while (n < 340 && __nr.snowAt(x + n, y) === 'deep' && !__nr.blockedPx(x + n, y)) n += 10; if (n >= 340) return [x, y] } });   // a clear stretch of deep snow
  s = await walk(...D, 'd'); ok(s.length >= 4 && s.every(k => k.startsWith('deep')), 'off the path', s);
  s = await walk(440, 380, 'd'); ok(s.length >= 4 && s.every(k => k.startsWith('metal')), 'the landing pad is metal', s);
  const snd = await E(() => document.getElementById('muteBtn').click()); s = await walk(1660, 975, 'd'); ok(s.length === 0, 'silent with the sound off', s); await E(() => document.getElementById('muteBtn').click());
  const was = await E(D => { const t = __nr.S.thaw, w = t.st; t.st = 'free'; const r = [__nr.snowAt(1660, 975), __nr.snowAt(...D)]; t.st = w; return r }, D); ok(was.join() === 'wet,deep', 'slush on the paths of the thawed town', was);
  // how loud beside the ordinary step, and a preview to listen to
  ok(!errs.length, 'no page errors', errs.length ? errs : '');   // before the preview, which borrows the game's sound system
  if (!ph) { const R = await E(async () => { const N = __nr, AU = N.AU, keep = { ...AU }, SR = 44100, P = N.P, at = [P.x, P.y], res = {}; let all = [];
      const spots = { pad: [440, 450], packed: [1660, 975], deep: [1560, 1200], ice: [2050, 1985], wet: [1660, 975] };
      for (const k in spots) { const o = new OfflineAudioContext(1, SR * 3.6, SR), g = o.createGain(); Object.defineProperty(o, 'state', { value: 'running' }); g.gain.value = .5; g.connect(o.destination); let now = 0; Object.defineProperty(o, 'currentTime', { get: () => now });
        AU.ctx = o; AU.sfx = g; [P.x, P.y] = spots[k]; const st = N.S.thaw.st; if (k === 'wet') N.S.thaw.st = 'free'; for (let i = 0; i < 11; i++) { now = .05 + i * .269; N.sfx('step') } N.S.thaw.st = st;
        const b = (await o.startRendering()).getChannelData(0); res[k] = { rms: +Math.sqrt(b.reduce((a, v) => a + v * v, 0) / b.length).toFixed(4), peak: +b.reduce((a, v) => Math.max(a, Math.abs(v)), 0).toFixed(3) }; for (const v of b) all.push(v) }
      Object.assign(AU, keep); [P.x, P.y] = at; return { res, all: all.map(v => Math.round(v * 32767)) } });
    console.log('   loudness', JSON.stringify(R.res)); const d = Buffer.from(Int16Array.from(R.all).buffer), h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(out + '/snow_steps_preview.wav', Buffer.concat([h, d])) }
  console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); await c.close(); process.exit(bad ? 1 : 0)
})().catch(e => { console.log('CRASH', e.message.slice(0, 600)); process.exit(1) });
