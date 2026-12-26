// Street muggers: a mugger notices Nova, chases, grabs; Nova can outrun to a safe street.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const file='file://'+process.argv[2],shots=process.argv[3];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const vp of [{width:900,height:700},{width:390,height:740}]){
const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(file);await p.waitForTimeout(300);await p.click('#newBtn');await p.click('#mp [data-close]');
const st=()=>p.evaluate(()=>({P:{x:Math.round(window.__nr.P.x),y:Math.round(window.__nr.P.y)},m:window.__nr.MUG.map(m=>({st:m.st,x:Math.round(m.x),y:Math.round(m.y),k:m.kind})),esc:document.getElementById('esc').classList.contains('on')}));
console.log(vp.width,'spawn',JSON.stringify(await st()));
// all spawned muggers stand in risky streets
console.log('in risky',await p.evaluate(()=>window.__nr.MUG.every(m=>window.__nr.riskyAt(m.x,m.y))));
// wander for 4 s: they move
const a=await st();await p.waitForTimeout(4000);const bb=await st();console.log('wandered',a.m.map((m,i)=>Math.round(Math.hypot(m.x-bb.m[i].x,m.y-bb.m[i].y))));
// put Nova near mugger 0 in a risky street and stand still -> notice, chase, grab
await p.evaluate(()=>{const n=window.__nr,m=n.MUG[0];n.S.day=5;n.calm(0);for(const [dx,dy] of [[90,0],[-90,0],[0,90],[0,-90],[70,70],[-70,-70],[70,-70],[-70,70]]){const x=m.x+dx,y=m.y+dy;if(!n.blockedPx(x,y)&&n.riskyAt(x,y)){n.P.x=x;n.P.y=y;break}}m.tgt={x:m.x,y:m.y}});
let grabbed=false,t0=Date.now(),seen=[];
while(Date.now()-t0<6000){const s=await st();const m0=s.m[0].st;if(!seen.includes(m0))seen.push(m0);if(s.esc){grabbed=true;break}await p.waitForTimeout(60)}
console.log('states',seen.join('>'),'grabbed',grabbed,'kind',(await st()).m.find(m=>m.st==='grab')?.k);
await p.waitForTimeout(250);await p.screenshot({path:shots+`/40_grab_${vp.width}.png`});
const box=await p.evaluate(()=>{const r=document.getElementById('esc').getBoundingClientRect();return{top:Math.round(r.top),h:Math.round(r.height),w:Math.round(r.width),vh:innerHeight}});console.log('panel',JSON.stringify(box));
for(let i=0;i<30;i++){await p.keyboard.press(i%2?'ArrowRight':'ArrowLeft');await p.waitForTimeout(40)}
await p.waitForTimeout(150);console.log('result',await p.textContent('#esc .eh b'));
await p.waitForTimeout(500);await p.screenshot({path:shots+`/41_flee_${vp.width}.png`});
await p.keyboard.press('d');await p.waitForTimeout(100);console.log('panel after move',(await st()).esc);
await p.waitForTimeout(2600);console.log('after flee',JSON.stringify((await st()).m.map(m=>m.st)));
await p.click('#escOk');console.log('panel after Carry on',(await st()).esc);
// outrun: Nova sprints away north to safe streets while chased
await p.evaluate(()=>{const n=window.__nr;n.spawnMuggers();n.S.day=5;n.calm(0);const m=n.MUG[0];n.P.x=m.x;n.P.y=m.y-120;if(n.blockedPx(n.P.x,n.P.y)||!n.riskyAt(n.P.x,n.P.y)){n.P.y=m.y+120}m.tgt={x:m.x,y:m.y}});
await p.waitForTimeout(900);const pre=await st();console.log('pre-run m0',pre.m[0].st);
const path=await p.evaluate(()=>{const n=window.__nr,d=n.BLD.find(b=>b.id==='bank')||n.BLD[0];const pa=n.findPath(n.P.x,n.P.y,d.door.x,d.door.y);n.P.path=pa;return pa&&pa.length});
let caught=false,chased=false;t0=Date.now();while(Date.now()-t0<9000){const s=await st();if(s.m.some(m=>m.st==='chase'))chased=true;if(s.esc){caught=true;break}if(chased&&!s.m.some(m=>m.st==='chase'||m.st==='notice'))break;await p.waitForTimeout(80)}console.log('was chased',chased,'risky now',await p.evaluate(()=>window.__nr.riskyAt(window.__nr.P.x,window.__nr.P.y)));
console.log('outrun path',path,'caught',caught,'end',JSON.stringify(await st()));
// headlock + threat drawn
for(const k of ['headlock','threat']){await p.evaluate(()=>{document.getElementById('escOk')?.click()});
 await p.evaluate(k=>{const n=window.__nr;n.S.credits=200;n.P.x=700;n.P.y=700;n.spawnMuggers();n.startMugging(k)},k);await p.waitForTimeout(300);await p.screenshot({path:shots+`/42_${k}_${vp.width}.png`});
 await p.click('#wb').catch(()=>{});await p.waitForTimeout(100);console.log(k,'bribe ->',await p.textContent('#esc .eh b'))}
console.log('errors',errs);await ctx.close()}
await b.close()})();
