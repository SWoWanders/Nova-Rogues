// Nobody is only a shadow, nobody fades or pops in view, and every mugging has its hold.
// node test_vanish.js <http address of index.html> [seconds of street life per city] [folder for pictures]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{const url=process.argv[2],secs=+(process.argv[3]||120),shots=process.argv[4];const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
let bad=0;const errs=[],ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
const open=async(vp,routes=[],ready=true)=>{const p=await b.newPage({viewport:vp});p.on('pageerror',e=>errs.push(e.message));for(const [g,h] of routes)await p.route(g,h);
  await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(r=>!document.getElementById('newBtn').disabled&&(!r||mugReady),ready,{timeout:60000});await p.click('#newBtn');await p.click('#mp .pri');return p};
const shot=(p,n)=>shots&&p.screenshot({path:`${shots}/${n}.png`});
// what drawing the shopkeeper puts on the canvas: a shadow, a body, a speech bubble?
const look=p=>p.evaluate(()=>{const n=NPC.find(n=>n.keeps==='outfitter');let shadow=0,body=0;const e=cx.ellipse,d=cx.drawImage;cx.ellipse=function(...a){shadow++;return e.apply(this,a)};cx.drawImage=function(...a){body++;return d.apply(this,a)};drawFolk(n);delete cx.ellipse;delete cx.drawImage;return{shadow,body,unseen:!!n.unseen,have:Object.keys(FOLK_IMG.outfitter||{}).join()}});
const shop=p=>p.evaluate(()=>{MUG=[];mugCalm=1e9;const n=NPC.find(n=>n.keeps==='outfitter');P.x=n.x-60;P.y=n.y;P.path=null});
const phone={width:390,height:844},desk={width:1920,height:1080};
for(const [what,glob,times] of [['the standing picture fails twice','**/folk/outfitter_idle.webp',2],['the walking picture fails twice','**/folk/outfitter_walk.webp',2],['both fail twice','**/folk/outfitter_*.webp',4]]){
  let n=0;const p=await open(phone,[[glob,r=>++n<=times?r.abort():r.continue()]]);await shop(p);await p.waitForTimeout(900);const a=await look(p);await shot(p,'shop_'+times+(glob.includes('idle')?'i':'w'));
  await p.waitForTimeout(4600);const c=await look(p);ok(what+': never a shadow alone',(!a.shadow||a.body)&&(a.body||a.unseen),JSON.stringify(a));ok(what+': he comes back',c.body&&/idle/.test(c.have)&&/walk/.test(c.have),JSON.stringify(c));await p.close()}
{const held=[];const p=await open(phone,[['**/sprites/mug/*_hold*.webp',r=>{held.push(r)}]]);await p.waitForTimeout(500);
  const sim=n=>p.evaluate(n=>{const D=1/60;S.credits=500;const s=riskySpot(0);P.x=s.x;P.y=s.y;P.path=null;spawnMuggers();mugCalm=0;let chase=0,grab=0,ph=[];for(let i=0;i<n*60;i++){mugCalm=0;stepMuggers(D);if(MUG.some(m=>m.st==='chase'||m.st==='notice'))chase++;if(PAIR&&ph.at(-1)!==PAIR.ph)ph.push(PAIR.ph);if(wig&&wig.live&&PAIR&&PAIR.ph==='loop'&&PAIR.f>30){grab++;endWig('win')}if(!PAIR)hideEsc();S.bruised=false}return{chase,grab,ph:ph.join('>'),asked:Object.keys(PAIR_PIC).length}},n);
  const a=await sim(60);ok('holds not here yet: no mugging starts',!a.chase&&!a.grab&&a.asked>=3,JSON.stringify(a));for(const r of held)await r.continue();await p.unroute('**/sprites/mug/*_hold*.webp');await p.waitForFunction(()=>MUG_KINDS.every(pairReady),null,{timeout:20000});
  const c=await sim(180);ok('holds here: every mugging is acted out',c.grab>1&&/^(step>intro>loop>win>?)+(step(>intro(>loop)?)?)?$/.test(c.ph),JSON.stringify(c));await p.close()}
// the end of a hold is left out of the jumps: there the pair's last picture says where the two stand
let seen=0;for(const [n,vp] of [['phone',phone],['desktop',desk]]){seen=0;const p=await open(vp);await p.waitForFunction(()=>MUG_KINDS.every(pairReady),null,{timeout:20000});
 for(const k of ['hollow','moss','rime','cinder','vesper','halfway']){
  const r=await p.evaluate(([k,secs])=>{const D=1/60;S=freshState(77);S.loc=k;S.credits=500;S.jon.met=true;S.guise.seen=true;S.heat=60;setLayout(k);hideEsc();closeModal();const s0=riskySpot(0);P.x=s0.x;P.y=s0.y;P.path=null;cam.x=P.x;cam.y=P.y;spawnMuggers();let rest=0,mem=new Map();
   const o={vanish:0,pop:0,jump:0,grab:0,calmed:0,see:0};
   for(let i=0;i<secs*60;i++){if(!P.path&&(rest-=D)<0){const g=riskySpot(150);P.path=g&&findPath(P.x,P.y,g.x,g.y);P.goal=null;rest=2}
    const before=new Map([...MUG,...TRP].map(m=>[m,m.st!=='gone'&&onScreen(m.x,m.y,-10)]));const was=PAIR;trpCalm=9;S.heat=i%3600<1800?60:0;stepMuggers(D);stepTroopers(D);if(modalOpen())closeModal();walk(D);cam.x=P.x;cam.y=P.y;
    for(const m of [...MUG,...TRP]){const v=m.st!=='gone'&&onScreen(m.x,m.y,-30);if(v)o.see++;if(v&&!before.has(m)&&i>0)o.pop++;const q=mem.get(m);if(q&&v&&Math.hypot(m.x-q.x,m.y-q.y)>12&&!(was&&was.m===m&&!PAIR))o.jump++;mem.set(m,{x:m.x,y:m.y})}
    for(const [m,v] of before)if(v){if(m.st==='gone'||!MUG.includes(m)&&!TRP.includes(m))o.vanish++}
    if(PAIR&&PAIR.ph==='loop'&&PAIR.t>2&&wig&&wig.live){o.grab++;endWig(o.grab%2?'win':'lose')}for(const m of MUG)if(m.shy===25)o.calmed++;if(!PAIR&&wig)hideEsc();S.bruised=false;S.credits=500}
   return o},[k,secs]);
  ok(`${n} ${k}: nobody vanishes, pops up or jumps in view`,!r.vanish&&!r.pop&&!r.jump,JSON.stringify(r));seen+=r.see}
 ok(n+': there were people to watch',seen>5000,seen)
 await p.close()}
ok('no page errors',!errs.length,errs.slice(0,2).join());await b.close();process.exit(bad?1:0)})();
