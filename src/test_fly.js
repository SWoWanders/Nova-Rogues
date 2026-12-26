const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const [R0,R1]=(process.argv[3]||'0-8').split('-').map(Number);   // legs to fly: all seven worlds in 8 legs
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1000,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);await p.click('#newBtn');await p.click('#mp [data-close]');
for(let run=R0;run<R1;run++){
  const to=['rime','cinder','vesper','halfway','moss','brass','rime','hollow'][run%8];
  await p.evaluate(to=>{const S=window.__nr.S;S.flags.flightHelp=true;S.tank=12;S.hull=100;S.cargo.food=5;S.credits=200;window.__nr.launchFlight(to);window.__nr.F.auto=true},to);
  let t=0,ev=[];
  for(;t<120;t++){await p.waitForTimeout(500);const st=await p.evaluate(()=>({sc:window.__nr.scene(),m:document.getElementById('modal').classList.contains('on'),h:document.querySelector('#mp h2')?.textContent}));
    if(st.sc!=='flight')break;
    if(st.m){ev.push(st.h);if((run===2||run===6)&&await p.$('#hR')){await p.click('#hR')}else if(await p.$('#hC'))await p.click('#hC');else await p.click('#mp [data-close]');await p.evaluate(()=>{if(window.__nr.F)window.__nr.F.auto=true})}}
  const S=await p.evaluate(()=>window.__nr.S);console.log(run,to,'took',t/2,'s hull',S.hull,'heat',S.heat,'loc',S.loc,'events',ev.join(','));if(S.loc!==to)errs.push('not at '+to);
  await p.evaluate(()=>{const m=document.getElementById('modal');m.classList.remove('on')});
}
console.log('ERR',errs);await b.close()})();
