// ship bays: puzzle wiring, all six cloak parts won through their games, fitting, wear and spares, cloaked landing, saves
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const file='file://'+process.argv[2],shots=process.argv[3],phone=process.argv[4]==='phone';let bad=0;
const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const c=await b.newContext(phone?{viewport:{width:360,height:740},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{viewport:{width:1100,height:760}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
const shot=n=>shots&&p.screenshot({path:`${shots}/ship_${phone?'p':'d'}_${n}.png`});
const E=(f,a)=>p.evaluate(f,a);
await p.goto(file);await p.waitForFunction(()=>!document.getElementById('newBtn').disabled,null,{timeout:30000});await p.click('#newBtn');await p.click('#mp [data-close]');
ok('every bay has exactly one solution (40 seeds)',await E(()=>{for(let s=1;s<=40;s++)for(const k in BAYS){if(countFits(bayPlan(s*7919,k),BAYS[k].parts)!==1)return false}return true}));
ok('fork is silent before the panel is opened',await E(()=>__nr.forkLevel()===-1&&!nearSpot()));
await E(()=>openLark());await shot('lark');await p.click('#bayB');await shot('panel');await p.click('#forkB');await shot('empty');
await p.click('#bLog');await shot('log');await p.click('#mp [data-close]');
const cities=['hollow','moss','rime','cinder','vesper','halfway'];
for(const k of cities){
  await E(k=>{MUG=[];if(S.loc!==k)arrive(k);S.wear.next=99},k);await p.waitForFunction(()=>scene==='city',null,{timeout:30000});
  await E(()=>{closeModal();MUG=[];mugCalm=1e9});
  const reach=await E(k=>{const q=spots(),t=k==='halfway'?q.trees:[q.part],pts=[...t,...q.spare];return pts.map(s=>{const r=findPath(P.x,P.y,s.x,s.y);const e=r&&r[r.length-1];return !!e&&Math.hypot(e.x-s.x,e.y-s.y)<20})},k);
  ok(k+' spots reachable',reach.every(Boolean),JSON.stringify(reach));
  if(k==='halfway'){await E(()=>{P.x=spots().trees[0].x;P.y=spots().trees[0].y});await p.waitForTimeout(150);await p.click('#act');ok('wrong tree',/Just a tree/.test(await p.textContent('#mp')));await p.click('#mp [data-close]')}
  await E(k=>{const s=k==='halfway'?spots().trees[5]:spots().part;P.x=s.x;P.y=s.y;P.path=null},k);await p.waitForTimeout(250);await shot('spot_'+k);
  ok(k+' button',await p.isVisible('#act'),await p.textContent('#act'));await p.click('#act');await p.waitForTimeout(100);if(k!=='halfway')await shot('game_'+k);
  if(k==='hollow'){for(let i=0;i<12;i++){if(!await p.$('#mp [data-c]'))break;const n=await p.$('#mp [data-c]:not(:disabled)');await n.click()}}
  if(k==='moss'){const t0=Date.now();while(await p.$('#wP')&&Date.now()-t0<40000)await E(()=>{const m=parseFloat($('wM')?.style.left),z=parseFloat($('wZ')?.style.left),w=parseFloat($('wZ')?.style.width);if(m>z+3&&m<z+w-3)$('wP').click()}),await p.waitForTimeout(25)}
  if(k==='rime'){for(let r=0;r<3;r++){await p.waitForFunction(()=>/Your turn/.test($('tT')?.textContent||''),null,{timeout:9000});
      // replay it and watch which bells light, as a player would
      const seq=await E(()=>new Promise(res=>{const got=[],b=[...document.querySelectorAll('[data-n]')];const o=new MutationObserver(ms=>{for(const m of ms)if(m.target.classList.contains('on')&&!(m.oldValue||'').includes('on'))got.push(+m.target.dataset.n)});b.forEach(x=>o.observe(x,{attributes:true,attributeFilter:['class'],attributeOldValue:true}));$('tH').click();const iv=setInterval(()=>{if($('tT').textContent==='Your turn.'){clearInterval(iv);o.disconnect();res(got)}},40)}));
      for(const n of seq){await p.click(`[data-n="${n}"]`);await p.waitForTimeout(40)}await p.waitForTimeout(300)}await p.waitForTimeout(500)}
  if(k==='cinder'){const sol=await E(()=>{const d=[...document.querySelectorAll('[data-d]')].map(b=>+b.classList.contains('hot'));for(let m=1;m<16;m++){const e=[...d];for(let i=0;i<4;i++)if(m>>i&1)for(const j of[i-1,i,i+1])if(j>=0&&j<4)e[j]^=1;if(!e.some(x=>x))return m}});for(let i=0;i<4;i++)if(sol>>i&1)await p.click(`[data-d="${i}"]`)}
  if(k==='vesper'){ok('gyro not free to a stranger',!await p.$('#fvF'));await p.click('#mp [data-close]');await E(()=>{S.folk=25});await p.waitForTimeout(100);await p.click('#act');await p.click('#fvF')}
  const got=await E(k=>S.cloak.found.includes(CLOAK_AT[k].part),k);ok(k+' part won',got);if(k==='hollow')await shot('found');await p.click('#mp [data-close]');
}
ok('six parts',await E(()=>S.cloak.found.length===6));
// fit them by hand from the known solution, one deliberately wrong first
await E(()=>openBay('cloak'));const sol=await E(()=>bayPlan(S.seed,'cloak').solution);
const fit=async(i,[id,rot])=>{await p.click(`[data-p="${id}"]`);await p.click(`[data-i="${i}"]`);for(let t=0;t<4;t++){const st=await E(i=>{const b=document.querySelector('[data-i="0"]')&&S.cloak.bay[i];return b?b[1]:null},i);if(st===rot||!await p.$(`[data-i="${i}"]`))break;await p.click(`[data-i="${i}"]`)}};
await fit(1,sol[0]);await p.click('#bOut');await p.click('[data-i="1"]');ok('part can be taken out',await E(()=>S.cloak.bay[1]===null));
for(let i=0;i<5;i++)await fit(i,sol[i]);await shot('fitting');
const before=await E(()=>localStorage.getItem(SAVE_KEY));ok('half fitted bay is saved',JSON.parse(before).cloak.bay.filter(Boolean).length===5);
await fit(5,sol[5]);ok('cloak works',await E(()=>S.cloak.built&&/disappears/.test($('mp').textContent)));await shot('built');await p.click('#mp [data-close]');
// slip in
const pre=await E(()=>{S.tank=12;S.cargo.food=5;const r=[S.tank,S.day,S.loc,hopFuel()];openSysMap();return r});await p.click('[data-dest="rime"]');await shot('ask');await p.click('#ckY');await p.waitForTimeout(1500);await shot('slip');
await p.waitForFunction(()=>scene==='city',null,{timeout:30000});const aft=await E(()=>[S.tank,S.day,S.loc,S.cloak.ready-S.day,S.cloak.unlisted,S.cargo.food]);ok('slipped in unseen',aft[0]===pre[0]-pre[3]&&aft[1]===pre[1]+1&&aft[2]==='rime'&&aft[3]===3&&aft[4]&&aft[5]===5,JSON.stringify([pre,aft]));
const h=await E(()=>{const h=S.heat;closeModal();openTithe();const r=S.heat-h;closeModal();return r});ok('tithe office notices once',h===10&&await E(()=>{const h=S.heat;openTithe();closeModal();return S.heat===h}));
await E(()=>{closeModal();openBay('cloak');S.cargo.parts=1;S.cargo.fuel=1;reopen(()=>openBay('cloak'))});await p.click('#bFeed');ok('fed cloak is ready',await E(()=>cloakReady()&&S.cargo.parts===0));await p.click('#mp [data-close]');
// cloak in flight
await E(()=>{S.tank=12;S.flags.flightHelp=true;launchFlight('moss');F.enemies=[{kind:'raider',spawnAt:0,on:true,x:F.x+60,y:F.y,vx:0,vy:0,ang:0,stun:0,hits:0,done:false},{kind:'patrol',spawnAt:1,on:false,x:0,y:0,vx:0,vy:0,ang:0,stun:0,done:false}]});
ok('cloak button in flight',await p.isVisible('#fCloak'));await p.click('#fCloak');await p.waitForTimeout(1600);await shot('flight');ok('nobody bothers a cloaked ship',await E(()=>F.cloak&&!modalOpen()&&!F.enemies[1].on&&S.cargo.food===5));
// quit mid flight: fuel and charge come back
const back=await E(()=>{save(true);const o=JSON.parse(localStorage.getItem(SAVE_KEY));startGame(readSave().ok);return [S.loc,S.tank,cloakReady()]});ok('quitting mid flight refunds the cloak',back[0]==='rime'&&back[1]===12&&back[2],JSON.stringify(back));
await p.waitForFunction(()=>scene==='city',null,{timeout:30000});
// wear, each system in turn
for(const k of phone?['engine']:['engine','scanner','shield','comms']){
  const w=await E(()=>{closeModal();hideEsc();MUG=[];mugCalm=1e9;S.wear.flights=S.wear.next;const broke=wearTick();wearNote();return {broke,...S.wear,hop:hopFuel()}});if(k==='engine')await shot('worn');
  ok(k+' wears out',w.broke&&w.sys===k,w.part+' in '+w.city);if(k==='engine')ok('worn engine burns more',w.hop===4);
  await E(()=>{closeModal();S.wear.next=99;arrive(S.wear.city)});await p.waitForFunction(()=>scene==='city',null,{timeout:30000});
  await E(()=>{closeModal();MUG=[];mugCalm=1e9;const s=spots().spare[S.wear.at];P.x=s.x;P.y=s.y;P.path=null});await p.waitForTimeout(200);ok('fork rings',await E(()=>forkLevel()===4));
  await p.click('#act');for(let i=0;i<12;i++){const n=await p.$('#mp [data-c]:not(:disabled)');if(!n)break;await n.click()}ok('spare found',await E(()=>S.wear.found));await p.click('#mp [data-close]');
  await E(k=>openBay(k),k);if(k==='engine')await shot('mend');const id=w.part,so=await E(k=>bayPlan(S.seed,k).solution,k);
  await p.click(`[data-p="${id}"]`);await p.click(`[data-i="${so.findIndex(q=>q[0]===id)}"]`);
  for(let i=0;i<4;i++)for(let t=0;t<4;t++){const st=await E(([k,i])=>S.bays[k][i]?.[1],[k,i]);if(st===so[i][1]||!await p.$(`[data-i="${i}"]`))break;await p.click(`[data-i="${i}"]`)}
  ok(k+' mended',await E(()=>!S.wear.sys&&/mended/.test($('mp').textContent)));await p.click('#mp [data-close]');}
// upgrade a schema 4 save, reject broken bays
ok('v4 save upgrades',await E(()=>{const o=freshState(5);delete o.cloak;delete o.bays;delete o.wear;o.schema=4;o.credits=321;const m=migrate(JSON.parse(JSON.stringify(o)));return validSave(m)===null&&m.schema===SCHEMA&&m.credits===321&&m.bays.engine.length===4}));
ok('broken bay is refused',await E(()=>{const o=freshState(5);o.bays.engine[0]=['bogus',9];return validSave(o)==='bad ship bays'}));
ok('fresh bays work',await E(()=>{S=freshState(77);return ['engine','shield','scanner','comms'].every(bayWhole)&&!bayWhole('cloak')}));
ok('no errors',!errs.length,JSON.stringify(errs));console.log(bad?bad+' FAILED':'ALL PASSED');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,600));process.exit(1)});
