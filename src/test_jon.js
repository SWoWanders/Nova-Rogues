// first meeting with Big Jon: node test_jon.js <html> <shots folder> [phone]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const [, , html, shots, mode] = process.argv, phone = mode === 'phone', tag = phone ? '_phone' : '';
  const http = require('http'), fs = require('fs'), path = require('path'), root = path.dirname(html);
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'image/webp' }); r.end(d) }) }).listen(0); await new Promise(r => setTimeout(r, 100));
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } });
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
  let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x) }, E = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: `${shots}/jon_${n}${tag}.png` });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() === 404 && !r.url().includes('favicon')) errs.push('404 ' + r.url()) });
  const url = `http://127.0.0.1:${srv.address().port}/${path.basename(html)}`, title = () => E(() => document.querySelector('#mp h2')?.textContent), press = t => p.locator('#mp [data-j]', { hasText: t }).click();
  await p.goto(url); await p.waitForFunction(() => !document.getElementById('newBtn').disabled, null, { timeout: 40000 }); await p.click('#newBtn'); await p.click('#mp [data-close]'); await p.waitForFunction(() => scene === 'city');
  await p.waitForFunction(() => FOLK_IMG.big_jon?.walk && FOLK_IMG.big_jon?.idle, null, { timeout: 20000 });
  await E(() => { MUG = []; mugCalm = 1e9; const n = jonNPC(), f = nearestFree(n.x - 48, n.y + 10); P.x = f[0] * 10 + 5; P.y = f[1] * 10 + 5; P.path = null });
  await p.waitForTimeout(700); ok('he offers a word before the meeting', await E(() => $('act').textContent) === 'Talk to the tall man'); await shot('1_waiting');
  await p.click('#act'); ok('no name yet', await title() === 'A very tall man'); await p.waitForTimeout(200); await shot('2_talk');
  ok('fits the screen', await E(() => { const r = $('mp').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight + 1 }));
  await press('Need a hand'); ok('now he has a name', await title() === 'Big Jon'); await press('sell that'); await shot('3_joke'); ok('the joke is offered once', await p.locator('#mp [data-j]').count() === 2);
  await press('Not right now'); ok('can say no', await E(() => !modalOpen() && S.jon.st === 'new' && S.jon.met)); await p.waitForTimeout(150); await p.click('#act'); await press("I'll walk"); ok('walk begins', await E(() => S.jon.st === 'walk' && !modalOpen()));
  ok('objective says so', /Walk with Big Jon/.test(await p.waitForTimeout(100).then(() => E(() => $('obj').textContent))));
  // he waits when Nova stays behind
  let r = await E(() => { const n = jonNPC(); for (let i = 0; i < 1200; i++) stepFolk(1 / 60); return [Math.hypot(P.x - n.x, P.y - n.y), n.moving, n.say[0]] }); ok('waits when Nova lags', r[0] < 290 && !r[1] && /No hurry/.test(r[2]), r[0] | 0);
  // reload in the middle: he is where he was
  const at = await E(() => { save(true); return [S.jon.x, S.jon.y] }); await p.goto(url); await p.waitForFunction(() => !document.getElementById('contBtn')?.disabled, null, { timeout: 40000 }).catch(() => {}); await p.locator('#title button', { hasText: 'Continue' }).click(); await p.waitForFunction(() => scene === 'city'); await p.waitForTimeout(300);
  ok('reload keeps him there', await E(a => { const n = jonNPC(); return S.jon.st === 'walk' && Math.hypot(n.x - a[0], n.y - a[1]) < 30 }, at));
  await p.waitForFunction(() => FOLK_IMG.big_jon?.walk, null, { timeout: 20000 });
  // walk together, Nova a little behind; no muggers get near, and look at a few directions
  r = await E(() => { MUG = []; mugCalm = 1e9; const n = jonNPC(), o = { sect: {}, bad: 0, max: 0, t: 0 }; let x = n.x, y = n.y; while (S.jon.st === 'walk' && o.t < 60 && n.y < 1500) { P.x = n.x - 40; P.y = n.y + 6; stepFolk(1 / 60); o.t += 1 / 60; o.max = Math.max(o.max, Math.hypot(n.x - x, n.y - y)); x = n.x; y = n.y; o.sect[n.sector] = 1; if (BLOCK[(y / CELL | 0) * GW + (x / CELL | 0)]) o.bad++ } return o });
  ok('walks smoothly on open ground', !r.bad && r.max < 3, JSON.stringify(r)); await p.waitForTimeout(400); await shot('4_walk');
  r = await E(() => { const n = jonNPC(); P.x = n.x - 40; P.y = n.y + 6; mugCalm = 0; S.lastMug = -1e9; const m = newMugger(0); m.x = n.x + 90; m.y = n.y; m.st = 'chase'; m.t = 0; MUG = [m]; stepFolk(1 / 60); const o = [m.st, n.say[n.i]]; MUG = []; mugCalm = 1e9; return o }); ok('a mugger thinks better of it', r[0] === 'flee' && r[1] === 'Evening.', r.join(' '));
  if (!phone) { const u = await E(() => { const n = jonNPC(), k = [n.sector, n.moving, n.ph, n.x, n.y]; cx.save(); cx.setTransform(2, 0, 0, 2, 0, 0); cx.fillStyle = '#d9a066'; cx.fillRect(0, 0, 640, 120); n.moving = true; for (let i = 0; i < 8; i++) { n.sector = i; n.ph = .3 + i * .1; n.x = 40 + i * 75; n.y = 108; drawNPC(n) } cx.restore(); [n.sector, n.moving, n.ph, n.x, n.y] = k; return cv.toDataURL() }); fs.writeFileSync(`${shots}/jon_dirs.png`, Buffer.from(u.split(',')[1], 'base64')) }
  await E(() => { S.bruised = true; const n = jonNPC(), f = S.folk; let t = 0; while (S.jon.st === 'walk' && t++ < 60 * 90) { P.x = n.x - 40; P.y = n.y + 6; stepFolk(1 / 60) } P.x = n.x - 44; P.y = n.y + 8; window.__f = f; return f });
  ok('arrives, reward once', await E(() => S.jon.st === 'done' && S.folk === __f + 4 && !S.bruised && modalOpen())); await p.waitForTimeout(400); await shot('5_arrive');
  await press('ship of mine'); await shot('6_ask'); await press('See you'); ok('codex entry, not crew yet', await E(() => S.codex.includes('jon') && S.jon.asked && !S.crew.length && !modalOpen()));
  await p.waitForTimeout(300); ok('can talk again', await E(() => $('act').textContent) === 'Talk to Big Jon', await E(() => $('act').textContent)); await shot('7_after'); await p.click('#act'); await press('See you');
  ok('no second reward', await E(() => { for (let i = 0; i < 600; i++) stepFolk(1 / 60); return S.folk === __f + 4 }));
  // a new game in the same tab starts him over; a schema 6 save gains him
  ok('new game resets him', await E(() => { S = freshState(9); stepFolk(1 / 60); const n = jonNPC(); return S.jon.st === 'new' && Math.hypot(n.x - JON_AT.x, n.y - JON_AT.y) < 60 }));
  ok('old save upgrades', await E(() => { const o = freshState(5); delete o.jon; o.schema = 6; o.credits = 77; const m = migrate(JSON.parse(JSON.stringify(o))); return !validSave(m) && m.credits === 77 && m.jon.st === 'new' && !!validSave({ ...m, jon: null }) }));
  ok('no page errors', !errs.length, errs.slice(0, 3).join(' | ')); console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); await b.close(); srv.close();
})();
