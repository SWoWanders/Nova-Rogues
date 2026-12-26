const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const file='file://'+process.argv[2];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const ctx=await b.newContext({viewport:{width:900,height:700},permissions:['clipboard-read','clipboard-write']});const p=await ctx.newPage();const errs=[];
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(300);await p.click('#newBtn');await p.click('#mp [data-close]');
await p.evaluate(()=>{window.__nr.S.credits=77});
await p.click('#menuBtn');await p.click('#mExp');const txt=await p.inputValue('#exT');await p.click('#exC');await p.click('#mp .x');
await p.evaluate(()=>{window.__nr.S.credits=1});
await p.click('#menuBtn');await p.click('#mImp');await p.fill('#imT',txt);await p.click('#imL');await p.waitForTimeout(200);
console.log('restored credits',await p.evaluate(()=>window.__nr.S.credits));
await p.click('#menuBtn');await p.click('#mImp');await p.fill('#imT','garbage');await p.click('#imL');console.log('bad import toast',await p.textContent('#toast'));
console.log('ERR',errs);await b.close()})();
