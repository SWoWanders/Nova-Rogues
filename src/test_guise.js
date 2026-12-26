// disguises: zones, trooper numbers, being spotted, every way out, shops and gifts, wardrobe, tithe file, saves
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const file='file://'+process.argv[2],shots=process.argv[3],phone=process.argv[4]==='phone';let bad=0;
const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
const c=await b.newContext(phone?{viewport:{width:360,height:740},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{viewport:{width:1100,height:760}});const p=await c.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
const shot=n=>shots&&p.screenshot({path:`${shots}/guise_${phone?'p':'d'}_${n}.png`}),E=(f,a)=>p.evaluate(f,a),city=()=>p.waitForFunction(()=>scene==='city',null,{timeout:30000});
await p.goto(file);await p.waitForFunction(()=>!document.getElementById('newBtn').disabled,null,{timeout:30000});await p.click('#newBtn');await p.click('#mp [data-close]');await city();
ok('no troopers when calm',await E(()=>TRP.length===0&&getComputedStyle($('guC')).display==='none'));
const z=await E(()=>{const o={},keep=CUR,x=P.x,y=P.y;for(const k in CITY){setLayout(k);o[k]=Object.fromEntries(CITY[k].districts.map(d=>[d.n,zoneAt(d.x+d.w/2,d.y+d.h/2)]));const t=BLD.find(b=>b.id==='tithe');o[k].office=zoneAt(t.door.x,t.door.y)}setLayout(keep);return o});
for(const k in z){const v=new Set(Object.values(z[k]));ok(k+' has all four kinds of street',v.size===4&&z[k].office==='power',JSON.stringify(z[k]))}
await E(()=>{MUG=[];mugCalm=1e9;S.heat=20;S.credits=500;resetTroopers()});await p.waitForFunction(()=>modalOpen());ok('first warning shown',/heat is on/i.test(await p.textContent('#mp')));await shot('note');await p.click('#mp [data-close]');
ok('trooper numbers follow Heat',await E(()=>{const r=[];for(const h of[0,14,15,45,80]){S.heat=h;resetTroopers();r.push(TRP.length)}return r.join()==='0,0,1,2,3'}));
ok('troopers start far away',await E(()=>TRP.every(m=>Math.hypot(m.x-P.x,m.y-P.y)>500)));
// they really walk
const w=await E(()=>{MUG=[];mugCalm=1e9;const a=TRP.map(m=>[m.x,m.y]);for(let i=0;i<1800;i++)stepTroopers(1/60);return TRP.map((m,i)=>Math.round(Math.hypot(m.x-a[i][0],m.y-a[i][1])))});ok('troopers walk their rounds',w.some(d=>d>60),w.join());
const place=(k,d=90)=>E(([k,d])=>{closeModal();MUG=[];mugCalm=1e9;S.heat=20;S.guise.own=Object.keys(GUISE);S.guise.on=k;S.guise.pass={};S.guise.burned={};TRP=[newTrooper()];trpCalm=0;trpT=99;const t=TRP[0];
  // an open bit of street: Nova stands east of the trooper, who faces east
  for(let i=0;i<4000;i++){const x=200+Math.random()*(W.w-400),y=200+Math.random()*(W.h-400);if(zoneAt(x,y)!==(window.Z||'trade')||!los(x,y,x+d+10,y))continue;t.x=x;t.y=y;P.x=x+d;P.y=y;P.path=null;if(BLD.some(b=>Math.hypot(P.x-b.door.x,P.y-b.door.y)<60)||zoneAt(P.x,P.y)!==(window.Z||'trade'))continue;t.st='stand';t.wait=1e9;t.t=0;t.sector=0;return true}return false},[k,d]);
const seen=()=>E(()=>{const t=TRP[0];let n=0;while(t.st!=='chase'&&n<600){stepTroopers(1/60);n++}return n<600?+(n/60).toFixed(1):null});
await place(null);const s0=await seen();await place('trader');const s1=await seen();await place('docker');const s2=await seen();ok('seen without a disguise, not in a good one',s0&&s0<4&&s1===null&&s2>s0,[s0,s2,s1].join());
await place(null);await E(()=>{TRP[0].sector=4});ok('nobody has eyes in the back of the head',await seen()===null);
await place('trader');await E(()=>{TRP[0].see=.45});await p.waitForTimeout(500);await shot('blend');
await place(null,150);await p.waitForTimeout(450);await shot('spotted');
await p.waitForFunction(()=>modalOpen(),null,{timeout:15000});await shot('caught');const m0=await E(()=>[S.credits,S.heat]);await p.click('#trPay');const m1=await E(()=>[S.credits,S.heat,TRP[0].st]);ok('paying costs credits and cools Heat',m1[0]<m0[0]&&m1[1]===m0[1]-10&&m1[2]!=='chase',m0+' > '+m1);
// questions
const right=async()=>{for(let i=0;i<3;i++){if(!await p.$('[data-o]'))break;const a=await E(()=>{const t=TRP[0],txt=$('mp').textContent,q=t.qs.find(q=>txt.includes(q.q.replace(/&#39;/g,"'").replace(/&amp;/g,'&')));return [...document.querySelectorAll('[data-o]')].findIndex(b=>b.textContent===q.a)});await p.click(`[data-o="${a}"]`)}};
for(const k of['docker','trader','local','clerk']){await place(k);await E(()=>stopped(TRP[0]));if(k==='docker')await shot('question');await right();ok(k+' answers and is waved on',await E(()=>passHere()&&/Waved on/.test($('mp').textContent)));if(k==='clerk')await shot('waved');await p.click('#mp [data-close]')}
await E(()=>{TRP[0].st='stand';trpCalm=0});ok('waved on lasts the day',await seen()===null);ok('and ends tomorrow',await E(()=>{S.day++;const r=!passHere();S.day--;return r}));
await place('docker');await E(()=>{window.Z='power'});await place('docker');await E(()=>stopped(TRP[0]));ok('standing out means two questions',await E(()=>TRP[0].qs.length===2));const q1=await p.textContent('#mp');await p.keyboard.press('Escape');await E(()=>stopped(TRP[0]));ok('escaping the window keeps the question',await E(()=>TRP[0].qs.length===2));
const wrong=await E(()=>{const t=TRP[0],q=t.qs[0];return [...document.querySelectorAll('[data-o]')].findIndex(b=>b.textContent!==q.a)});await p.click(`[data-o="${wrong}"]`);ok('wrong answer spoils the disguise here',await E(()=>burnedHere('docker')&&fitNow('docker')===-1&&/no use on/.test($('mp').textContent)));await shot('wrong');
await p.click('#trRun');ok('running',await E(()=>TRP[0].st==='chase'&&TRP[0].run&&S.heat===25));
const c1=await E(()=>{const t=TRP[0];P.x=t.x>W.w/2?60:W.w-60;let n=0;while(t.st==='chase'&&n<400){stepTroopers(1/60);n++}return [t.st,S.heat]});ok('getting far away ends it',c1[0]==='stand'&&c1[1]===28,c1.join());
await E(()=>{TRP[0].st='chase';TRP[0].t=0;enter(BLD.find(b=>b.id==='hotel'))});ok('going indoors ends a chase',await E(()=>TRP[0].st==='stand'));await p.click('#mp [data-close]');
await E(()=>{S.credits=-20;S.heat=20;GOODS.forEach(g=>S.cargo[g.id]=0);S.cargo.food=2;S.guise.on=null;stopped(TRP[0])});await p.click('#trPay');ok('broke: they take a crate, no deeper debt',await E(()=>S.credits===-20&&S.cargo.food===1&&S.heat===10));
// getting them
await E(()=>{closeModal();S.guise=addV6({}).guise;S.guise.seen=true;S.credits=300;S.folk=0;TRP=[];S.heat=20;trpCalm=1e9;openWardrobe()});await shot('wardrobe_empty');await p.click('#mp [data-close]');
await E(()=>openOutfitter());await shot('outfitter');await p.click('[data-g="docker"]');await shot('new');await p.click('#gwN');await p.click('[data-w="docker"]');ok('bought and worn',await E(()=>S.guise.on==='docker'&&S.credits===270));await shot('wardrobe');await p.click('#mp [data-close]');
await E(()=>openHotel());await shot('hotel');await p.click('#hoT');ok('clerk uniform from the hotel',await E(()=>S.guise.own.includes('clerk')&&S.credits===235));await p.click('#mp [data-close]');
await E(()=>enter(BLD.find(b=>b.id==='food')));ok('kitchen gives nothing to a stranger',await E(()=>!S.guise.own.includes('local')));await p.click('#mp [data-close]');
await E(()=>{S.folk=12;enter(BLD.find(b=>b.id==='food'))});ok('kitchen gift for a friend',await E(()=>S.guise.own.includes('local')));await p.click('#mp [data-close]');
await E(()=>{S.guise.on='clerk';S.cloak.unlisted=true;S.heat=40;openTithe()});await shot('tithe');await p.click('#tiF');ok('clerk loses the file, once',await E(()=>S.heat===25&&S.cloak.unlisted&&$('tiF').disabled));await p.click('#mp [data-close]');
await E(()=>{TRP=[newTrooper()];const t=TRP[0];t.x=P.x-60;t.y=P.y;t.sector=0;t.see=.5;openWardrobe()});await p.click('[data-w="docker"]');ok('no changing in front of a trooper',await E(()=>S.guise.on==='clerk'));await p.click('#mp [data-close]');
if(phone)await E(()=>{TRP=[]}),await p.waitForTimeout(150),await p.tap('#guC'),ok('chip opens the wardrobe',/Wardrobe/.test(await p.textContent('#mp')));
// all outfits side by side for the eye
if(!phone){await E(()=>{closeModal();TRP=[];window.Z='trade'});for(const k of['docker','trader','local','clerk'])await E(k=>new Promise(r=>{outfitSprites(k);setTimeout(r,250)}),k),await E(k=>{S.guise.on=k;P.sector=2;P.y=BLD[0].door.y+60},k),await p.waitForTimeout(120),await p.screenshot({path:`${shots}/guise_w_${k}.png`,clip:{x:350,y:120,width:400,height:320}})}
// saves
ok('save round trip',await E(()=>{save(true);const r=readSave();return !!r.ok&&r.ok.guise.own.length===3}));
ok('v5 save upgrades',await E(()=>{const o=freshState(5);delete o.guise;o.schema=5;o.credits=9;const m=migrate(JSON.parse(JSON.stringify(o)));return validSave(m)===null&&m.guise.on===null&&m.credits===9}));
ok('broken disguise save refused',await E(()=>{const o=freshState(5);o.guise.on='king';return validSave(o)==='bad disguises'}));
// every walkable world draws with troopers on it
await E(()=>{closeModal();S.heat=80;S.guise.on='local';S.wear.next=99;arrive('rime')});await city();await E(()=>{closeModal();trpCalm=0;TRP[0].x=P.x+120;TRP[0].y=P.y+40;TRP[0].sector=4;TRP[0].st='stand';TRP[0].wait=99;TRP[0].t=0});await p.waitForTimeout(250);await shot('rime');ok('three troopers on Rimefall',await E(()=>TRP.length===3));
ok('no page errors',!errs.length,errs.slice(0,3).join(' | '));console.log(bad?bad+' FAILED':'ALL PASSED');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1)});
