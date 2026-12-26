const { chromium } = require('/opt/node22/lib/node_modules/playwright');
// plays the opening only by doing what the note says: tap the note, press lit-up buttons
const [,,page,out,kind,patch,tag='']=process.argv;const desk=kind==='desk',vp=desk?{width:1280,height:720}:{width:+(kind.match(/\d+/)||[390])[0],height:kind==='p360'?640:844};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const c=await b.newContext({viewport:vp,hasTouch:!desk,isMobile:!desk});const p=await c.newPage();
p.on('pageerror',e=>console.log(tag+kind,'ERR',e.message,e.stack.split('\n')[1]));let n=0;const shot=async l=>{await p.screenshot({path:`${out}/${tag}${kind}_${String(n++).padStart(2,'0')}_${l}.jpg`,type:'jpeg',quality:70})};
const t0=Date.now();await p.goto(page);await p.waitForFunction(()=>!document.getElementById('newBtn').disabled,null,{timeout:40000});await shot('title');
await p.click('#newBtn');await p.waitForTimeout(400);await shot('intro');await p.click('#mp .pri');await p.waitForTimeout(600);await shot('start');
if(patch)await p.evaluate(x=>{const N=__nr;(0,eval)('window.__f=(S,N)=>{'+x+'}');__f(N.S,N)},patch);
let prev='',same=0;const start=Date.now();
for(let i=0;i<400&&Date.now()-start<(patch?75000:150000);i++){
 const st=await p.evaluate(()=>{const N=__nr,m=document.getElementById('modal').classList.contains('on');return{sc:N.scene(),m,h:m?document.querySelector('#mp h2')?.textContent:'',step:N.nextStep()?.t,ph:N.S.colony.phase,mv:!!N.P.path,esc:document.getElementById('esc').classList.contains('on'),act:document.getElementById('act').style.display!=='none'?document.getElementById('act').textContent:'',s:[N.S.day,N.S.credits,N.S.tank,JSON.stringify(N.S.cargo),JSON.stringify(N.S.colony.given)].join(' ')}});
 const k=[st.sc,st.h,st.step].join(' | ');if(k!==prev){console.log(tag+kind,((Date.now()-start)/1000).toFixed(0)+'s',k,'||',st.s);prev=k;same=0;await shot((st.h||st.sc).replace(/\W+/g,'').slice(0,14))}else same++;
 if(st.ph>1){console.log(tag+kind,'PHASE 1 DONE',((Date.now()-start)/1000)|0);break}
 if(same>45&&st.sc!=='flight'){console.log(tag+kind,'STUCK',JSON.stringify(st));await shot('stuck');break}
 if(st.esc){const ok=await p.$('#escOk');if(ok)await ok.click().catch(()=>{});else{await p.evaluate(()=>{for(const i of ['wl','wr'])document.getElementById(i)?.dispatchEvent(new PointerEvent('pointerdown',{cancelable:true}))});await p.waitForTimeout(120)}continue}
 if(st.m){const lit=p.locator('#mp table .pri:not(:disabled), #mp [data-g]:not(:disabled), #shiftB.pri:not(:disabled), #topB:not(:disabled)').first();
  if(await lit.count())await lit.click();
  else if(await p.locator('#emB').count())await p.click('#emB');
  else{const x=st.h.includes('Exchange')?p.locator('#mp .x'):st.h.includes('Dome Docks')?p.locator(/Back to the/.test(st.step)||/Top up/.test(st.step)?'#bLark':'#bEx'):(await p.locator('#emB').count()?p.locator('#emB'):p.locator('#mp .row .pri:not(:disabled)')).or(p.locator('#mp .row button:not(:disabled)')).first();await x.click({timeout:3000}).catch(e=>console.log(tag+kind,'click fail',st.h))}
  await p.waitForTimeout(150);continue}
 if(st.sc==='flight'&&!st.m)await p.evaluate(()=>{if(!__nr.F.auto)document.getElementById('fAuto').click()});
 if((st.sc==='city'||st.sc==='room')&&!st.mv){if(/tall/.test(st.act)&&/tall/.test(st.step||''))await p.click('#act');else if(!(/Walk with/.test(st.step)&&same>2))await p.click('#objGo').catch(()=>{})}
 await p.waitForTimeout(700)}
await shot('end');await b.close()})()
