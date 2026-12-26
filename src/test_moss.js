// Mosswater: every door reachable in both cities, landing, shops, kitchen, boathouse, muggers' streets, save + reload there, phone size, v2 save upgrade
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const file=(/^http/.test(process.argv[2])?'':'file://')+process.argv[2],shots=process.argv[3];const fails=[];const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)fails.push(n)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const ctx=await chromium.launchPersistentContext(require('fs').mkdtempSync(require('os').tmpdir()+'/nrprof-'),{executablePath:'/usr/bin/google-chrome',viewport:{width:1100,height:720}}),p=await ctx.newPage();
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
let errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errs.push('NETWORK '+r.url())});
const ready=()=>p.waitForFunction(()=>window.__nr&&document.getElementById('title').style.display==='flex',null,{timeout:30000}),city=()=>p.waitForFunction(()=>__nr.scene()==='city',null,{timeout:30000});
await p.goto(file);await ready();await p.click('#newBtn');await p.click('#mp [data-close]');
const doors=()=>p.evaluate(()=>{const n=__nr,s=n.BLD[0].door;return n.BLD.map(b=>{const q=n.findPath(s.x,s.y+4,b.door.x,b.door.y),e=q&&q.length?q[q.length-1]:null;return [b.id,b.pad?0:e?Math.round(Math.hypot(e.x-b.door.x,e.y-b.door.y)):-1]}).filter(d=>d[1]<0||d[1]>30)});
let bad=await doors();ok('hollow doors reachable',!bad.length,JSON.stringify(bad));
// fly there on the real path: system map -> autopilot
await p.evaluate(()=>{__nr.S.flags.flightHelp=true;__nr.enter(__nr.BLD[0])});await p.click('#flyB');await p.screenshot({path:shots+'/m1_map.png'});await p.click('[data-dest="moss"]');await p.click('#fAuto');
for(let i=0;i<120&&await p.evaluate(()=>__nr.scene()==='flight');i++){await p.waitForTimeout(500);if(await p.evaluate(()=>__nr.scene()==='flight'&&document.getElementById('modal').classList.contains('on'))){await p.click(await p.$('#hC')?'#hC':'#mp [data-close]');await p.evaluate(()=>{if(__nr.F)__nr.F.auto=true})}}
await city();await p.evaluate(()=>{const m=document.querySelector('#modal.on [data-close]');m&&m.click();__nr.calm(1e9)});await p.waitForTimeout(400);await p.screenshot({path:shots+'/m2_landed.png'});
ok('landed at Mosswater',await p.evaluate(()=>__nr.S.loc==='moss'&&__nr.S.day===2));
bad=await doors();ok('moss doors reachable',!bad.length,JSON.stringify(bad));
ok('people stand on open ground',await p.evaluate(()=>__nr.NPC.every(n=>{const f=__nr.nearestFree(n.x,n.y+16);return f&&Math.hypot(f[0]*10+5-n.x,f[1]*10+5-n.y-16)<25&&!__nr.inRiver(n.x,n.y)})));
ok('nothing solid on the water crossings',await p.evaluate(()=>{const n=__nr;return CITY.moss.bridges.every(b=>{const v=RIVERS[b.r],m=v.at(b.at),h=v.axis==='h';for(let o=-v.hw-40;o<=v.hw+40;o+=10)if(n.blockedPx(h?b.at:m+o,h?m+o:b.at))return false;return true})}));
// walk for real to the Exchange, by tapping the path code
await p.evaluate(()=>{const n=__nr,b=n.BLD.find(b=>b.id==='exchange');n.P.path=n.findPath(n.P.x,n.P.y,b.door.x,b.door.y);n.P.goal='exchange'});
await p.waitForSelector('#modal.on [data-sa]',{timeout:40000});await p.screenshot({path:shots+'/m3_exchange.png'});ok('walked to the Exchange',(await p.textContent('#mp h2')).includes('Mosswater'));
await p.click('[data-sa="medicine"]');ok('sold Medicine here',await p.evaluate(()=>__nr.S.cargo.medicine===0&&__nr.S.credits>-50),await p.evaluate(()=>__nr.S.credits));await p.keyboard.press('Escape');
for(const id of await p.evaluate(()=>__nr.BLD.map(b=>b.id))){await p.evaluate(id=>__nr.enter(__nr.BLD.find(b=>b.id===id)),id);const t=await p.textContent('#mp');ok('open '+id,!/undefined|NaN|Dorrit|Varga|Marlowe|Ansel/.test(t),t.slice(0,60).replace(/\s+/g,' '));await p.keyboard.press('Escape')}
await p.evaluate(()=>{Object.assign(__nr.S.cargo,{fuel:7,parts:5});__nr.S.credits=200;__nr.enter(__nr.BLD.find(b=>b.id==='food'))});await p.screenshot({path:shots+'/m4_kitchen.png'});
await p.click('[data-g="fuel"]');await p.click('[data-g="parts"]');ok('kitchen finished',await p.evaluate(()=>__nr.S.local.moss.done&&__nr.S.cargo.fuel===1&&__nr.S.cargo.parts===1&&__nr.S.folk===20&&__nr.S.credits===200));await p.keyboard.press('Escape');
await p.evaluate(()=>__nr.enter(__nr.BLD.find(b=>b.id==='warehouse')));for(let i=0;i<12;i++)await p.click('[data-c]:not([disabled])');ok('boathouse crates',await p.evaluate(()=>__nr.S.local.moss.wh.opened.length===12&&__nr.S.credits===140&&__nr.S.codex.includes('river')));await p.keyboard.press('Escape');
await p.evaluate(()=>__nr.spawnMuggers());ok('muggers only on risky streets',await p.evaluate(()=>__nr.MUG.length===3&&__nr.MUG.every(m=>__nr.riskyAt(m.x,m.y))));await p.evaluate(()=>__nr.calm(1e9));
// save there, reload, continue there
await p.evaluate(()=>{__nr.P.x=900;__nr.P.y=1640});await p.click('#menuBtn');await p.click('#mSave');await p.reload();await ready();await p.click('#contBtn');await city();
ok('continue in Mosswater',await p.evaluate(()=>__nr.S.loc==='moss'&&Math.hypot(__nr.P.x-900,__nr.P.y-1640)<30&&__nr.BLD.some(b=>b.name==='River Kitchen')));
// back to Hollow Rock, then quit mid-landing
await p.evaluate(()=>__nr.arrive('hollow'));await city();ok('back in Hollow Rock',await p.evaluate(()=>__nr.BLD.length===13&&!!__nr.ART.cactus&&!__nr.ART.npc_frog));
await p.evaluate(()=>{__nr.arrive('moss');openMenu();document.getElementById('mTitle').click()});await p.waitForTimeout(4500);ok('quit during landing stays on title',await p.evaluate(()=>__nr.scene()==='title'));
await p.click('#contBtn');await city();ok('then continue',await p.evaluate(()=>__nr.S.loc==='moss'));
// old schema 2 save upgrades
await p.evaluate(()=>{const s=freshState(5);delete s.local;s.mult={hollow:s.mult.hollow,brass:s.mult.brass};s.schema=2;localStorage.setItem(SAVE_KEY,JSON.stringify(s))});ok('v2 save upgrades',await p.evaluate(()=>{const r=readSave();return !!r.ok&&r.ok.schema===SCHEMA&&r.ok.mult.rime.food>0&&r.ok.local.halfway.wh.crates.length===12}));
await p.evaluate(()=>{const s=freshState(6);s.moss=s.local.moss;s.moss.done=true;s.moss.wh.opened=[1,2];delete s.local;s.mult={hollow:s.mult.hollow,brass:s.mult.brass,moss:s.mult.moss};s.schema=3;s.loc='moss';localStorage.setItem(SAVE_KEY,JSON.stringify(s))});ok('v3 save upgrades and keeps progress',await p.evaluate(()=>{const r=readSave();return !!r.ok&&r.ok.schema===SCHEMA&&r.ok.local.moss.done&&r.ok.local.moss.wh.opened.length===2}));
// phone
const c2=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}),q=await c2.newPage();q.on('pageerror',e=>errs.push('phone '+e.message));
  await q.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
await q.goto(file);await q.waitForFunction(()=>window.__nr&&document.getElementById('title').style.display==='flex',null,{timeout:30000});await q.tap('#newBtn');await q.tap('#mp [data-close]');await q.evaluate(()=>{__nr.arrive('moss')});await q.waitForFunction(()=>__nr.scene()==='city',null,{timeout:30000});
await q.evaluate(()=>{__nr.calm(1e9);__nr.P.x=1120;__nr.P.y=1680});await q.waitForTimeout(500);await q.screenshot({path:shots+'/m5_phone.png'});const x0=await q.evaluate(()=>__nr.P.x);await q.touchscreen.tap(330,470);await q.waitForTimeout(900);ok('phone tap walks',await q.evaluate(x=>Math.abs(__nr.P.x-x)>20,x0));
ok('no errors',!(errs=errs.filter(e=>!/127\.0\.0\.1|status of 404/.test(e))).length,JSON.stringify(errs));console.log(fails.length?'FAILED '+fails.join('; '):'ALL PASSED');await ctx.close();await b.close();process.exit(fails.length?1:0)})();
