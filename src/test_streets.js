// Everyone on the street, by the numbers and without drawing: does anybody play the walk without travelling, and do muggers mug?
// node test_streets.js <http address of index.html> [seconds per city]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(process.argv[2]);await p.waitForFunction(()=>!document.getElementById('newBtn').disabled&&mugReady,null,{timeout:60000});await p.click('#newBtn');await p.click('#mp .pri');
const secs=+(process.argv[3]||180);let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,x);if(!v)bad++};
for(const k of ['hollow','moss','rime','cinder','vesper','halfway']){
 const r=await p.evaluate(([k,secs])=>{const D=1/60;S=freshState(77);S.loc=k;S.heat=50;S.credits=500;S.jon.met=true;setLayout(k);P.x=BLD[0].door.x;P.y=BLD[0].door.y+4;P.path=null;hideEsc();closeModal();scene='sim';
  const out={stuck:{},frames:{},notice:0,grab:0};let mem=new Map();
  const watch=all=>{for(const [w,l] of all?[['mugger',MUG],['folk',NPC],['trooper',TRP]]:[['mugger',MUG]])for(const m of l){let q=mem.get(m);if(!q)mem.set(m,q={x:m.x,y:m.y,ph:m.ph,n:0,d:0,f:0});
    const d=Math.hypot(m.x-q.x,m.y-q.y),f=m.ph-q.ph;q.x=m.x;q.y=m.y;q.ph=m.ph;
    if(m.st==='gone'||m.st==='grab'||!m.moving||d>60){q.n=q.d=q.f=0;continue}
    out.frames[w]=(out.frames[w]||0)+1;q.n++;q.d+=d;q.f+=f;if(q.n>=20){if(q.d<3)out.stuck[w]=(out.stuck[w]||0)+1;if(q.f>q.d/25)out.skate=(out.skate||0)+1;q.n=q.d=q.f=0}}};
  // 1. nobody near: Nova stands in a safe street, off to one side
  spawnMuggers();for(let i=0;i<secs*60;i++){trpCalm=9;stepMuggers(D);stepTroopers(D);stepFolk(D);if(modalOpen())closeModal();watch(true)}
  // 2. a fresh game: Nova walks about the risky streets as a player taps, resting now and then
  S.heat=0;resetTroopers();spawnMuggers();mem=new Map();scene='city';const s0=riskySpot(0);P.x=s0.x;P.y=s0.y;let rest=0,seen=new Set();
  for(let i=0;i<secs*60;i++){if(!P.path&&(rest-=D)<0){const g=riskySpot(150);P.path=g&&findPath(P.x,P.y,g.x,g.y);P.goal=null;rest=2}
   stepMuggers(D);walk(D);watch();for(const m of MUG)if(m.st==='notice'){if(!seen.has(m)){seen.add(m);out.notice++}}else seen.delete(m);
   if(wig&&wig.live){out.grab++;endWig('win');hideEsc()}S.bruised=false}
  scene='sim';return out},[k,secs]);
 const n=Object.values(r.stuck).reduce((a,c)=>a+c,0);ok(k+': nobody walks in place',!n&&!r.skate,JSON.stringify(r));ok(k+': muggers mug',r.grab>=1,`${r.notice} chases, ${r.grab} grabs in ${secs} s`)}
ok('no page errors',!errs.length,errs.slice(0,2).join());await b.close();process.exit(bad?1:0)})();
