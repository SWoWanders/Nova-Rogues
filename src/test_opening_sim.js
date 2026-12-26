// follow the note's advice by the numbers alone, 300 different games: does it always reach phase 2?
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();await p.goto(process.argv[2]);await p.waitForFunction(()=>!document.getElementById('newBtn').disabled);
await p.click('#newBtn');await p.click('#mp .pri');
console.log(await p.evaluate(()=>{const days=[],bad=[];const keep=scene;scene='sim';
for(const loss of [0,1])for(let i=0;i<150;i++){S=freshState(1000+i*77);if(i%3===0)S.jon.met=true;const log=[];let n=0;
 for(;S.colony.phase===1&&n<400;n++){const s=nextStep();log.push(s.t);const h=s.hl||[];
  if(s.jon){S.jon.st='done';S.jon.met=true;continue}
  const real=h.find(k=>{const [a,g]=k.split(':');return a==='sa'?S.cargo[g]>0:a==='shift'?true:S.credits>=buyPrice(S.loc,g)&&cargoRoom()>0});
  if(real){const [a,g]=real.split(':');if(a==='sa')while(sell(g));else if(a==='shift'){S.credits+=SHIFT_PAY;newDay();}else for(let k=0;k<(a==='b5'?5:1);k++)if(!buy(g))break;continue}
  if(s.to==='food'){const need=PHASES[1].need;for(const g in need){const k=Math.min(S.cargo[g],need[g]-S.colony.given[g]);S.cargo[g]-=k;S.colony.given[g]+=k}if(Object.keys(need).every(g=>S.colony.given[g]>=need[g]))S.colony.phase=2;continue}
  if(s.to==='lark'){if(S.tank<hopFuel()){if(S.cargo.fuel){while(S.cargo.fuel>0&&S.tank<hopFuel()){S.cargo.fuel--;S.tank+=3}}else{S.tank+=hopFuel();S.credits-=EMERGENCY_DEBT}continue}
   if(!s.dest){bad.push([i,'no dest',s.t]);break}S.tank-=hopFuel();S.loc=s.dest;newDay();if(loss&&Math.random()<.35){S.credits=Math.max(0,Math.floor(S.credits*.7));for(const g in S.cargo)if(S.cargo[g]>2&&Math.random()<.5)S.cargo[g]-=2}continue}
  if(s.to==='exchange'&&S.credits<0){for(const g in S.cargo)while(S.cargo[g]&&S.credits<0)sell(g);continue}
  bad.push([i,'no action',s.t,S.credits,JSON.stringify(S.cargo)]);break}
 if(S.colony.phase===1&&!bad.some(b=>b[0]===i))bad.push([i,'400 steps',log.slice(-6)]);days.push(S.day)}
 const d=x=>{x.sort((a,b)=>a-b);return [x[0],x[x.length>>1],x[x.length-1]]};return JSON.stringify({smooth:d(days.slice(0,150)),robbed:d(days.slice(150)),bad:bad.slice(0,8),nbad:bad.length})}));
await b.close()})()
