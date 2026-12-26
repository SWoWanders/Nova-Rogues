// Does a save survive a reload and a closed tab?  node test_savekeep.js <url of index.html> [tries]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{const F=process.argv[2],N=+process.argv[3]||10,b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const lost={reload:0,tab:0};
const up=p=>p.waitForFunction(()=>!document.getElementById('newBtn').disabled,null,{timeout:30000}),len=p=>p.evaluate(()=>(localStorage.getItem('novaRogues.slice.save')||'').length);
const T0=Date.now();let r=0;for(;r<N&&Date.now()-T0<75000;r++){const c=await b.newContext();let p=await c.newPage();await p.goto(F);await up(p);await p.click('#newBtn');await p.waitForTimeout(300);const a=await len(p);
 await p.reload();await up(p);const x=await len(p);if(!x)lost.reload++;
 await p.evaluate(()=>localStorage.setItem('novaRogues.slice.save','{"schema":1,"seed":"x'));await p.close();p=await c.newPage();await p.goto(F);await up(p);await p.click('#contBtn',{timeout:2000}).then(()=>p.click('#cbNew',{timeout:2000})).catch(()=>console.log('  broken save gone too, try',r));
 await p.waitForTimeout(300);await p.close();p=await c.newPage();await p.goto(F);await up(p);const y=await len(p);if(!y)lost.tab++;if(!a||!x||!y)console.log('try',r,a,x,y);await c.close()}
console.log("tries",r,'lost on reload',lost.reload,'lost in a new tab',lost.tab,lost.reload+lost.tab?'FAIL':'ALL PASSED');await b.close()})()
