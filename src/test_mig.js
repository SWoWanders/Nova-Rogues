const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();await p.goto('file://'+process.argv[2]);await p.waitForTimeout(300);
  await p.addInitScript(() => { try { const k = 'novaRogues.slice.settings', s = JSON.parse(localStorage.getItem(k) || '{}'); s.quick = true; localStorage.setItem(k, JSON.stringify(s)) } catch (e) { } });   // these tests open the plain windows
console.log(await p.evaluate(()=>{const s=freshState(123);for(const k of ['bank','ship','hull','gear','bruised','whB','codex','schoolParts','flight','podInstalled'])delete s[k];s.schema=1;
 localStorage.setItem(SAVE_KEY,JSON.stringify(s));const r=readSave();return [!!r.ok,r.err,r.ok&&r.ok.schema,r.ok&&r.ok.whB.crates.length]}));
await p.reload();await p.waitForTimeout(300);console.log(await p.textContent('#contBtn'));await p.click('#contBtn');await p.waitForTimeout(200);console.log(await p.evaluate(()=>[window.__nr.S.schema,window.__nr.S.hull]));await b.close()})();
