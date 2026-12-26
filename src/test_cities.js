// every walkable city: doors reachable, crossings clear, people on open ground, all buildings open, kitchen + crates, muggers, save and continue, phone.  usage: test_cities.js <html> <shots> [city,city]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const file=(/^http/.test(process.argv[2])?'':'file://')+process.argv[2],shots=process.argv[3],list=(process.argv[4]||'moss,rime,cinder,vesper,halfway').split(',');const fails=[];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
await Promise.all(list.map(async city=>{const ok=(n,v,x='')=>{if(!v){fails.push(city+' '+n);console.log('FAIL',city,n,x)}};
const ctx=await b.newContext({viewport:{width:1100,height:720}}),p=await ctx.newPage(),errs=[];p.setDefaultTimeout(30000);
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errs.push('NETWORK '+r.url())});
const ready=q=>q.waitForFunction(()=>window.__nr&&document.getElementById('title').style.display==='flex'),town=q=>q.waitForFunction(()=>__nr.scene()==='city');
await p.goto(file);await ready(p);await p.click('#newBtn');await p.click('#mp [data-close]');
const t=Date.now();await p.evaluate(c=>__nr.arrive(c),city);await town(p);const ms=Date.now()-t;await p.evaluate(()=>__nr.calm(1e9));
const r=await p.evaluate(()=>{const n=__nr,s=n.BLD[0].door,o={};
  o.doors=n.BLD.map(b=>{const q=n.findPath(s.x,s.y+4,b.door.x,b.door.y),e=q&&q.length?q[q.length-1]:null;return [b.id,b.pad?0:e?Math.round(Math.hypot(e.x-b.door.x,e.y-b.door.y)):-1]}).filter(d=>d[1]<0||d[1]>30);
  o.cross=n.BRIDGES.filter(b=>{for(let k=-b.len/2-6;k<=b.len/2+6;k+=8)if(n.blockedPx(b.flat?b.cx+k:b.cx,b.flat?b.cy:b.cy+k))return true}).map(b=>[Math.round(b.cx),Math.round(b.cy)]);
  o.people=n.NPC.filter(a=>{const f=n.nearestFree(a.x,a.y+16);return n.inRiver(a.x,a.y)||!f||Math.hypot(f[0]*10+5-a.x,f[1]*10+5-a.y-16)>25||!n.FOLK_META[a.who]}).map(a=>[a.img,a.x,a.y]);
  o.hidden=n.NPC.filter(a=>[...n.BLD,...n.DECOR].some(d=>d.sh&&d.base>a.y&&d.base-d.sh*.85<a.y-20&&Math.abs(d.cx-a.x)<d.sw*.42)).map(a=>[a.img,a.x,a.y]);
  o.noart=n.DECOR.filter(d=>!n.ART[d.img]).map(d=>d.img);
  o.wet=n.DECOR.filter(d=>n.CITY[n.S.loc].open&&n.inRiver(d.cx,d.base-6)).map(d=>[d.img,d.cx,d.base]);
  o.onroad=n.DECOR.filter(d=>n.CITY[n.S.loc].roadsH.some(([a,b])=>d.base>a+4&&d.base<b)).map(d=>[d.img,d.cx,d.base]);return o});
for(const k in r)ok(k,!r[k].length,JSON.stringify(r[k]));
// walk to the Exchange for real
await p.evaluate(()=>{const n=__nr,b=n.BLD.find(b=>b.id==='exchange');n.P.path=n.findPath(n.P.x,n.P.y,b.door.x,b.door.y);n.P.goal='exchange'});await p.waitForSelector('#modal.on [data-sa]',{timeout:60000});await p.keyboard.press('Escape');
for(const id of await p.evaluate(()=>__nr.BLD.map(b=>b.id))){await p.evaluate(id=>__nr.enter(__nr.BLD.find(b=>b.id===id)),id);const x=await p.textContent('#mp');ok('open '+id,!/undefined|NaN|Dorrit|Varga|Marlowe|Ansel/.test(x),x.slice(0,200));await p.keyboard.press('Escape')}
await p.evaluate(()=>{for(const g in __nr.S.cargo)__nr.S.cargo[g]=0;for(const [g,n] of Object.entries(__nr.LOCAL[__nr.S.loc].need))__nr.S.cargo[g]=n+1;__nr.S.credits=200;__nr.enter(__nr.BLD.find(b=>b.id==='food'))});await p.screenshot({path:`${shots}/c_${city}_kitchen.png`});
for(const g of await p.evaluate(()=>Object.keys(__nr.LOCAL[__nr.S.loc].need)))await p.click(`[data-g="${g}"]`);
ok('kitchen',await p.evaluate(()=>{const S=__nr.S,L=__nr.LOCAL[S.loc].need;return S.local[S.loc].done&&S.credits===200&&S.folk===10+Object.values(L).reduce((a,b)=>a+b)&&Object.keys(L).every(g=>S.cargo[g]===1)}));await p.keyboard.press('Escape');
await p.evaluate(()=>__nr.enter(__nr.BLD.find(b=>b.id==='warehouse')));for(let i=0;i<12;i++)await p.click('[data-c]:not([disabled])');ok('crates',await p.evaluate(()=>__nr.S.local[__nr.S.loc].wh.opened.length===12&&__nr.S.credits===140&&__nr.S.codex.includes(__nr.LOCAL[__nr.S.loc].doc)));await p.keyboard.press('Escape');
await p.evaluate(()=>__nr.spawnMuggers());ok('muggers',await p.evaluate(()=>__nr.MUG.length===3&&__nr.MUG.every(m=>__nr.riskyAt(m.x,m.y))));await p.evaluate(()=>__nr.calm(1e9));
const at=await p.evaluate(()=>{const n=__nr.NPC[0];const f=__nr.nearestFree(n.x-40,n.y+20);__nr.P.x=f[0]*10+5;__nr.P.y=f[1]*10+5;__nr.P.path=null;return[__nr.P.x,__nr.P.y]});await p.waitForTimeout(300);await p.screenshot({path:`${shots}/c_${city}.png`});
await p.click('#menuBtn');await p.click('#mSave');await p.reload();await ready(p);await p.click('#contBtn');await town(p);ok('continue',await p.evaluate(([c,x,y])=>__nr.S.loc===c&&Math.hypot(__nr.P.x-x,__nr.P.y-y)<12,[city,...at]));
await p.close();
const c2=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}),q=await c2.newPage();q.setDefaultTimeout(30000);q.on('pageerror',e=>errs.push('phone '+e.message));await q.goto(file);await ready(q);await q.tap('#newBtn');await q.tap('#mp [data-close]');await q.evaluate(c=>__nr.arrive(c),city);await town(q);
  await q.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
await q.evaluate(([x,y])=>{__nr.calm(1e9);__nr.P.x=x;__nr.P.y=y},at);await q.waitForTimeout(400);await q.screenshot({path:`${shots}/c_${city}_phone.png`});
const x0=await q.evaluate(()=>[__nr.P.x,__nr.P.y]);for(const [x,y] of [[300,430],[90,430],[195,600]]){await q.touchscreen.tap(x,y);await q.waitForTimeout(700)}ok('phone walk',await q.evaluate(o=>Math.hypot(__nr.P.x-o[0],__nr.P.y-o[1])>15,x0));await q.close();
ok('errors',!errs.length,JSON.stringify(errs));console.log('done',city,'landing',ms,'ms');}));
console.log(fails.length?'FAILED '+fails.join('; '):'ALL PASSED');await b.close();process.exit(fails.length?1:0)})();
