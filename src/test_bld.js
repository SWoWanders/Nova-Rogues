const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const file=(/^http/.test(process.argv[2])?'':'file://')+process.argv[2],shots=process.argv[3];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const ctx=await b.newContext({viewport:{width:900,height:700}});const p=await ctx.newPage();const errs=[];
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(file);await p.waitForTimeout(300);await p.click('#newBtn');await p.click('#mp [data-close]');
const S=()=>p.evaluate(()=>JSON.parse(JSON.stringify(window.__nr.S)));
const open=async id=>{await p.evaluate(()=>document.getElementById('modal').classList.remove('on'));await p.evaluate(id=>window.__nr.enter(window.__nr.BLD.find(b=>b.id===id)),id);await p.waitForTimeout(80)};
await p.evaluate(()=>{const s=window.__nr.S;s.credits=400;s.lastMug=1e9;s.pod={found:true,choice:'part'};s.shipParts=['Pod Cooling Coil'];s.hull=60;s.cargo.parts=3;s.cargo.medicine=3;s.heat=12});
await open('parts');await p.screenshot({path:shots+'/30_parts.png'});
await p.click('#pCoil');await p.click('[data-u="cargo"]');await p.click('[data-u="weapon"]');await p.click('[data-u="scanner"]');await p.click('#pFix');
let s=await S();console.log('parts',s.ship,s.hull,s.credits,s.shipParts);
await open('bank');await p.click('#bD10');await p.click('#bD10');s=await S();console.log('bank',s.credits,s.bank);await p.screenshot({path:shots+'/31_bank.png'});
await open('tavern');await p.screenshot({path:shots+'/32_tavern.png'});await p.click('#t5');await p.click('.die[data-d="0"]');await p.click('#tRe');console.log('dice',await p.textContent('#mp'));
if(await p.$('#tBelt'))await p.click('#tBelt'); 
await open('tithe');await p.click('#tiPay');s=await S();console.log('tithe heat',s.heat,s.credits);
await open('outfitter');await p.click('#oB');await p.click('#oS');await p.click('#oS');s=await S();console.log('gear',s.gear);await p.screenshot({path:shots+'/33_outfit.png'});
await open('warehouseB');for(let i=0;i<12;i++){const c=await p.$('[data-c]:not([disabled])');if(!c)break;await c.click();await p.waitForTimeout(30)}s=await S();console.log('whB',s.whB.opened.length,s.cargo,s.codex);
await p.evaluate(()=>{window.__nr.S.bruised=true});await open('clinic');await p.click('#cH');await p.click('#cD');s=await S();console.log('clinic',s.bruised,s.folk,s.cargo.medicine);
await open('school');await p.click('[data-l="hollow"]');await p.click('#sP');s=await S();console.log('school',s.codex,s.schoolParts,s.folk);await p.screenshot({path:shots+'/34_school.png'});
// mugging with bank: bank safe
await p.evaluate(()=>document.getElementById('modal').classList.remove('on'));await p.evaluate(()=>window.__nr.startMugging());await p.waitForTimeout(100);await p.screenshot({path:shots+'/35_wig.png'});
await p.click('#ws');s=await S();await p.waitForTimeout(300);await p.screenshot({path:shots+'/36_smoke.png'});console.log('smoke escape',await p.textContent('#esc .eh b'),s.gear.smoke);
await p.click('#escOk');await p.waitForFunction(()=>!PAIR);await p.evaluate(()=>window.__nr.startMugging());await p.waitForTimeout(9000);s=await S();console.log('lost mug: bank',s.bank,'bruised',s.bruised,'credits',s.credits);
await p.click('#escOk');
// scanner on map
await open('lark');await p.click('#flyB');console.log('scan',(await p.textContent('#mp')).includes('Scanner:'));await p.screenshot({path:shots+'/36_map.png'});
// migration: v1 save
await p.evaluate(()=>{const s=JSON.parse(JSON.stringify(window.__nr.S));for(const k of ['bank','ship','hull','gear','bruised','whB','codex','schoolParts','flight','podInstalled'])delete s[k];s.schema=1;localStorage.setItem('novaRogues.slice.save',JSON.stringify(s))});
await p.close();const q=await ctx.newPage();q.on('pageerror',e=>errs.push('q '+e.message));await q.goto(file);await q.waitForTimeout(300);await q.click('#contBtn');await q.waitForTimeout(200);
  await q.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
console.log('migrated',await q.evaluate(()=>[window.__nr.S.schema,window.__nr.S.hull,window.__nr.S.bank]));
// reload mid-flight refunds fuel at origin
await q.evaluate(()=>{const s=window.__nr.S;s.flags.flightHelp=true;s.loc='hollow';s.tank=9;document.getElementById('modal').classList.remove('on');window.__nr.launchFlight('brass')});await q.waitForTimeout(500);
console.log('tank in flight',await q.evaluate(()=>window.__nr.S.tank));await q.reload();await q.waitForTimeout(300);await q.click('#contBtn');await q.waitForTimeout(200);
console.log('after reload',await q.evaluate(()=>[window.__nr.scene(),window.__nr.S.loc,window.__nr.S.tank,window.__nr.S.flight]));
// phone flight
const ph=await ctx.newPage();await ph.setViewportSize({width:360,height:740});await ph.goto(file);await ph.waitForTimeout(300);await ph.click('#contBtn');await ph.waitForTimeout(200);
  await ph.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
await ph.evaluate(()=>{document.getElementById('modal').classList.remove('on');window.__nr.launchFlight('brass')});await ph.waitForTimeout(1200);await ph.screenshot({path:shots+'/37_phoneflight.png'});
await ph.evaluate(()=>{document.getElementById('modal').classList.remove('on');});await ph.evaluate(()=>window.__nr.enter(window.__nr.BLD.find(b=>b.id==='parts'))).catch(()=>{});
console.log('ERR',errs);await b.close()})();
