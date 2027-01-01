// Sci-fi sound effects: node test_scifi.js <http address> <output folder> <desk|phone>
// Give it an http address (http-server in the repository folder). desk also measures loudness and writes scifi_preview.wav.
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), fs = require('fs');
const [, , html, out, size] = process.argv; let bad = 0;
const ok = (c, m, x = '') => { console.log(c ? 'ok  ' : 'FAIL', m, x === '' ? '' : JSON.stringify(x)); if (!c) bad++ };
(async () => {
  const ph = size === 'phone', c = await chromium.launchPersistentContext(fs.mkdtempSync(require('os').tmpdir() + '/nr'), { viewport: ph ? { width: 360, height: 740 } : { width: 1100, height: 720 }, hasTouch: ph, isMobile: ph });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); const E = (f, a) => p.evaluate(f, a), W = t => p.waitForTimeout(t);
  await p.addInitScript(() => { try { localStorage.setItem('novaRogues.slice.settings', '{"quick":true}') } catch (e) { } });
  await p.goto(html); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 60000 });
  await p.click('#newBtn'); await W(200); await p.click('#mp [data-close]');
  // the page may still be unpacking: the old sound must play then
  await E(async () => { sciLoad(); await SC.load });
  ok(await E(() => Object.keys(SC.buf).length === Object.keys(SCI_SRC).length && SC.buf.pipes.duration > .9), 'every sound unpacks', await E(() => Object.keys(SC.buf).length));
  ok(await E(() => Object.values(SCI).every(([n]) => n.length && n.every(k => SC.buf[k]))), 'every event has its sounds');
  ok(await E(() => { const u = new Set([...Object.values(SCI).flatMap(([n]) => n), ...SCI_LOOPS.map(k => 'loop_' + k)]); return Object.keys(SC.buf).filter(k => !u.has(k)).join() }) === '', 'no sound is carried for nothing');
  const said = async (f, a, wait = 60) => { await E(() => { SC.said.length = 0 }); await E(f, a); await W(wait); return E(() => SC.said.map(s => s.split(':')[0])) };
  const has = (s, want, m) => ok(want.every(k => s.includes(k)), m, s);
  const now = async (setup, want, m) => { await E(setup); await W(300); const k = await said(() => { SC.due = 0.001 }, null, 400); has(k, [want], m) };
  // flight
  await E(() => { S.tank = 12; S.flags.flightHelp = true; S.flags.hail = true; S.ship.weapon = 1; S.ship.shield = 2; MUG = []; mugCalm = 1e9 });
  let s = await said(() => { launchFlight('moss'); F.enemies = [] }); has(s, ['launch'], 'launch');
  const key = ph ? null : 'w'; if (ph) await E(() => { FK.w = true }); else await p.keyboard.down(key);
  await W(500); ok(await E(() => SC.loop.engine?.v > 0 && SC.loop.ship?.v > 0), 'engine runs while thrusting', await E(() => Object.fromEntries(Object.entries(SC.loop).map(([k, l]) => [k, l.v]))));
  if (ph) await E(() => { FK.w = false }); else await p.keyboard.up(key); await W(700); ok(await E(() => !SC.loop.engine?.v), 'and stops after');
  s = await said(() => doBoost(), null, 400); has(s, ['boost'], 'boost'); ok(await E(() => SC.loop.boost?.v > 0), 'boost roar');
  s = await said(() => { F.enemies = [{ kind: 'raider', spawnAt: 0, on: false, x: 0, y: 0, vx: 0, vy: 0, ang: 0, stun: 0, hits: 0, done: false }] }, null, 400); has(s, ['raider'], 'raider arrives'); ok(await E(() => SC.loop.raider?.v > 0), 'raider engine, louder when near');
  s = await said(() => { const e = F.enemies[0]; e.x = F.x + 150; e.y = F.y; doStun() }); has(s, ['stun', 'stunned'], 'stun emitter hits'); await W(250); ok(await E(() => !SC.loop.raider?.v), 'a stunned raider goes quiet');
  s = await said(() => { F.enemies = []; F.auto = false; F.boost = 0; F.x = 900; F.y = 0; F.vx = 120; F.vy = 0; FK.a = true }, null, 200); has(s, ['jet'], 'a puff on turning'); s = await said(() => { FK.a = false; F.vx = 120; FK.s = true }, null, 200); has(s, ['brake'], 'brake'); await E(() => { FK.s = false });
  s = await said(() => { const r = ROCKS[0]; F.x = Math.cos(r.a) * r.rr + r.s + 34; F.y = Math.sin(r.a) * r.rr; F.vx = 0; F.vy = 130; F.hitCd = 9; F.nearT = 0 }, null, 500); has(s, ['near'], 'a rock passes close');
  s = await said(() => $('fAuto').click()); has(s, ['autoOn'], 'autopilot on'); s = await said(() => $('fAuto').click()); has(s, ['autoOff'], 'autopilot off');
  await E(() => { F.x = 330; F.y = 0; F.vx = F.vy = 0 }); await W(300); ok(await E(() => SC.loop.sizzle?.v > 0 && SC.loop.space?.v > 0), 'sizzle near the sun, and deep space');
  s = await said(() => { F.enemies = []; F.hitCd = 0; S.hull = 100; hullHit(5, 'Rock strike') }); has(s, ['rock', 'ring', 'shield'], 'rock, with the shield'); ok(!s.includes('hull'), 'no hull alarm at a healthy hull');
  s = await said(() => { S.ship.shield = 1; S.hull = 28; hullHit(5, 'Too close to the sun') }); has(s, ['sun', 'hull'], 'sun and hull alarm'); ok(!s.includes('shield'), 'no shield sound without one');
  s = await said(() => { S.hull = 90; F.enemies = [{ kind: 'patrol', spawnAt: 0, on: true, x: F.x + 200, y: F.y, vx: 0, vy: 0, ang: 0, stun: 0, chase: false, chaseT: 0, done: false }] }, null, 300); has(s, ['siren', 'radio'], 'Tithe cutter hails');
  await W(200); ok(await E(() => modalOpen() && !SC.loop.engine?.v && !SC.loop.cutter?.v), 'engines are quiet under a window');
  s = await said(() => { closeModal(); $('modal').classList.remove('on'); onClose = null; F.enemies = []; S.hull = 3; hullHit(9, 'Rock strike') }); has(s, ['crash', 'rumble', 'land'], 'crash landing');
  await E(() => { closeModal() }); await p.waitForFunction(() => scene === 'city', null, { timeout: 30000 });
  // doors, ship, bays
  const lark = { id: 'lark', open: true, name: 'The Merry Lark' };
  await E(() => { closeModal(); SET.quick = false }); s = await said(l => window.enter(l), lark, 900); has(s, ['open'], 'ship hatch opens');
  ok(await E(() => scene === 'room' && SC.loop.ship?.v > 0), 'the ship hums'); await E(() => { const c = ROOM.spots.find(s => s.id === 'console'); P.x = c.x + c.w / 2; P.y = c.y + c.h + 10 }); await W(300); ok(await E(() => SC.loop.computer?.v > 0), 'the console chatters beside Nova');
  await now(() => { }, 'bleep', 'the console thinks aloud'); s = await said(() => { GV.src = { stop() { } }; SC.due = .001 }, null, 400); ok(!s.includes('bleep'), 'the console waits while Gimbal speaks', s); await E(() => { GV.src = null }); s = await said(() => rollCall(AW_NAMES.length)); has(s, ['ship', 'boot'], 'the old ship wakes up'); await E(() => closeModal());
  s = await said(() => leaveRoom(), null, 400); has(s, ['close'], 'ship hatch closes'); ok(await E(() => !SC.loop.ship?.v), 'no hum outside');
  s = await said(() => { closeModal(); S.loc = 'moss'; window.enter({ id: 'exchange', open: true, name: 'x' }) }); ok(!s.includes('open'), 'an ordinary door in Mosswater'); await E(() => { if (ROOM) leaveRoom(); closeModal() });
  s = await said(() => bayDone('cloak')); has(s, ['bay', 'join'], 'a bay comes alive'); s = await said(() => { closeModal(); S.tank = 12; slipIn('hollow') }, null, 300); has(s, ['cloak', 'slip', 'star'], 'cloaked trip'); await now(() => { closeModal() }, 'wisp', 'theremin wisps in the Slip');
  await p.waitForFunction(() => scene === 'city', null, { timeout: 30000 }); await E(() => { closeModal(); MUG = []; mugCalm = 1e9 });
  // now-and-then sounds
  await now(() => { }, 'sky', 'a ship far off over Hollow Rock');
  await E(() => { const t = S.thaw; arrive('moss') }); await p.waitForFunction(() => scene === 'city' && CUR === 'moss', null, { timeout: 30000 }); await now(() => { closeModal(); MUG = []; mugCalm = 1e9 }, 'wild', 'creatures in Mosswater');
  const pl = await E(() => { const r = {}, keep = scene, k = CUR; for (const q of ['rime']) { CUR = q; r[q] = sciPlace()[1] || null } CUR = k; scene = 'sky'; r.sky = sciPlace()[0]; scene = 'title'; r.title = sciPlace(); scene = keep; return r }); ok(pl.rime === null && pl.sky.screens > 0 && !pl.title[1], 'quiet places stay quiet', pl);
  // the stories' own places, entered through their own starts
  await E(() => { closeModal(); skiStart('gimbal') }); await W(300); await E(() => { closeModal(); const o = SKI.T.find(o => o.k === 'mob'), b = SKI.T.find(o => o.k === 'beast'); window.__b = b; o.busy = 0; SKI.safe = 1e9; SKI.x = o.x + 250; SKI.y = o.y }); await W(300); ok(await E(() => SC.loop.mobile?.v > 0), 'snowmobile near Nova');
  await now(() => { SKI.x = __b.x + 150; SKI.y = __b.y }, 'beast', 'the sleeping beast breathes'); await E(() => { SKI = null; scene = 'city' }); await W(300);
  await E(() => { boatStart(null) }); await W(200); await E(() => { closeModal(); const o = BOAT.T.find(o => o.k === 'launch'); BOAT.s = o.s - 300; BOAT.safe = 1e9 }); await W(300); ok(await E(() => SC.loop.launch?.v > 0), 'patrol launch on the night river'); await E(() => { BOAT = null; scene = 'city' });
  await E(() => { S.will.st = 'crew'; S.dome.st = 'drain'; window.oldLoc = S.loc; S.loc = 'corrow'; drainStart([]) }); await W(300); await E(() => { closeModal(); DR.p = DR.L.vent[0] }); await W(300); ok(await E(() => SC.loop.drains?.v > 0 && SC.loop.steam?.v > 0), 'the Drain Lines, and steam at a vent');
  await now(() => { closeModal() }, 'pipes', 'water pipes'); await E(() => { DR = null; drBar(false); S.loc = window.oldLoc; scene = 'city'; closeModal() });
  s = await said(() => sfx('discover')); has(s, ['find'], 'a theremin sparkle on a discovery'); s = await said(() => sfx('reward')); has(s, ['good'], 'a smaller one on a reward'); await E(() => { closeModal(); SC.said.length = 0 }); await W(300); const v = await E(() => { const a = findPath(P.x, P.y, P.x + 70, P.y + 40)?.length ? [70, 40] : [0, 90]; return [VW / 2 + (P.x + a[0] - cam.x) * ZOOM, VH / 2 + (P.y + a[1] - cam.y) * ZOOM] }); await p.mouse.click(...v); await W(100); s = await E(() => SC.said.map(q => q.split(':')[0])); ok(!s.length && await E(() => P.path?.length > 0), 'Nova sets off, and the destination sparkle makes no sound', s); s = await said(() => openSysMap()); has(s, ['map', 'chart'], 'system map'); await E(() => closeModal());
  // Gimbal
  const gv = await E(() => { const names = Object.keys(VOICE_SRC); SC.said.length = 0; GV.said.length = 0; return new Promise(y => { voiceLoad(); GV.load.then(() => { gimBeep('hello'); y({ gim: [...GV.said], sci: [...SC.said], own: names.length, mixed: names.some(n => SC.buf[n]) }) }) }) }); ok(gv.gim.length === 1 && gv.own === 17 && !gv.sci.length && !gv.mixed, 'Gimbal still speaks with his own voice', gv);
  // off switches
  await E(() => { S.tank = 12; launchFlight('hollow'); F.enemies = []; FK.w = true }); await W(300); await p.click('#muteBtn').catch(() => E(() => $('muteBtn').click())); s = await said(() => sfx('tap') || sci('boost')); await W(300); ok(!s.length && await E(() => Object.values(SC.loop).every(l => !l.v)), 'silent with the sound off', s); await E(() => $('muteBtn').click());
  await W(300); await E(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }); await W(100); ok(await E(() => Object.values(SC.loop).every(l => !l.v)), 'silent in a hidden tab'); await E(() => { delete document.hidden; FK.w = false });
  ok(await E(() => { const b = SC.buf; SC.buf = {}; const r = sci('launch'); SC.buf = b; return r }) === false, 'the old sound plays while the new ones are not ready');
  if (!ph) { const R = await E(async () => { const keep = { ...AU }, SR = 44100, res = {}; let all = [];
      const run = async (k, sec, f) => { const o = new OfflineAudioContext(1, SR * sec, SR), g = o.createGain(); Object.defineProperty(o, 'state', { value: 'running' }); Object.defineProperty(o, 'currentTime', { get: () => 0 }); g.gain.value = .5; g.connect(o.destination); AU.ctx = o; AU.sfx = g; f(o, g); const b = (await o.startRendering()).getChannelData(0); let top = 0, w = SR * .3 | 0, sum = 0; for (let i = 0; i < b.length; i++) { sum += b[i] ** 2 - (i >= w ? b[i - w] ** 2 : 0); top = Math.max(top, sum) } res[k] = [+(10 * Math.log10(top / w + 1e-9)).toFixed(1), +b.reduce((a, v) => Math.max(a, Math.abs(v)), 0).toFixed(2)]; return b };
      for (const k of ['reward', 'alarm', 'lose', 'open', 'engine']) await run('old ' + k, 2, () => sfx(k));
      for (const k in SCI) { const b = await run(k, 2.2, () => sci(k, { far: k === 'sky' })); all.push(b) }
      const vol = { ship: .14, engine: .5, boost: .6, cutter: .6, raider: .6, launch: .5, mobile: .5, city: .4, computer: .16, screens: .1, dome: .2, space: .22, drains: .14, steam: .4, sizzle: .5 };
      for (const k in vol) { const b = await run('~' + k, 6, (o, g) => { const s = o.createBufferSource(), v = o.createGain(); s.buffer = SC.buf['loop_' + k]; s.loop = true; s.loopStart = .1; s.loopEnd = s.buffer.duration > 10 ? 12.1 : 4.1; v.gain.value = vol[k]; s.connect(v); v.connect(g); s.start(0, .1) }); all.push(b) }
      const big = await run('worst moment', 3, () => { S.ship.shield = 2; S.hull = 20; hitSound('Raider ram'); sci('stun'); sci('boost'); sciRadio(3) });
      Object.assign(AU, keep); let wav = ''; for (const b of all) for (const v of b) { const q = Math.round(Math.max(-1, Math.min(1, v)) * 32767) & 65535; wav += String.fromCharCode(q & 255, q >> 8) } return { res, wav: btoa(wav) } });
    console.log('   [loudest 0.3 s in dB, peak]', JSON.stringify(R.res)); ok(Object.values(R.res).every(v => v[1] < 1), 'nothing distorts');
    const d = Buffer.from(R.wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(out + '/scifi_preview.wav', Buffer.concat([h, d])) }
  ok(!errs.length, 'no page errors', errs.length ? errs : ''); console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); await c.close(); process.exit(bad ? 1 : 0)
})().catch(e => { console.log('CRASH', e.message.slice(0, 600)); process.exit(1) });
