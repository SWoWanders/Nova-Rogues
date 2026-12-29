"""mk_test.py <work folder> : a copy of the game page with a hand-turned clock and the mugging checks inside. Posts pictures and results to run.py."""
import sys
R=sys.argv[1];s=open(R+'/repo/index.html',encoding='utf8').read()
HEAD=r'''<script>(()=>{let q=[],now=1000,id=0;window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(e=>e[0]!==i)};performance.now=()=>now;
window.PUMP=n=>{for(let i=0;i<n;i++){now+=1000/60;const k=q;q=[];for(const [,f] of k)f(now)}};window.addEventListener('error',e=>{(window.ERRS=window.ERRS||[]).push(e.message+' '+e.lineno)});window.addEventListener('unhandledrejection',e=>{(window.ERRS=window.ERRS||[]).push('rej '+(e.reason&&e.reason.message))})})();
localStorage.clear();localStorage.setItem('novaRogues.slice.settings',JSON.stringify({quick:true,sound:false,music:false}))</script>'''
TEST=r'''<script>(async()=>{
const say=t=>fetch('/log',{method:'POST',body:String(t)}),zz=ms=>new Promise(r=>setTimeout(r,ms)),save=(n,c)=>new Promise(r=>c.toBlob(b=>fetch('/save/'+n,{method:'POST',body:b}).then(r)));
const Q=new URLSearchParams(location.search),tag=Q.get('tag')||'d',part=Q.get('part')||'moves';let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;return say((v?'ok   ':'FAIL ')+n+' '+x)};
try{
 for(let i=0;i<900&&($('newBtn').disabled||!mugReady);i++){PUMP(1);await zz(30)}
 $('newBtn').click();PUMP(3);const c0=document.querySelector('#mp .pri')||document.querySelector('#mp [data-close]');if(c0)c0.click();for(let i=0;i<200&&scene!=='city';i++){PUMP(1);await zz(20)}
 await say('scene '+scene+' '+innerWidth+'x'+innerHeight+' zoom '+ZOOM.toFixed(2));
 const load=async(ty,g)=>{S.guise.on=g||null;pairFetch(ty);for(let i=0;i<300&&['headlock','threat'].some(k=>pairState(ty,k)==='coming');i++)await zz(20)};
 const open=()=>{for(let i=0;i<9000;i++){const s=riskySpot(0);let f=true;for(let a=-100;a<=100&&f;a+=12)for(let b=-30;b<=30&&f;b+=15)if(blockedPx(s.x+a,s.y+b))f=false;if(f)return s}return null};
 const near=(ty,side,d)=>{hideEsc();closeModal();S.bruised=false;PAIR=null;MUG=[];const m=newMugger(0);m.ty=ty;m.x=P.x+side*d;m.y=P.y;MUG=[m];mugCalm=1e9;return m};
 const crop=(x,i,cols,w,h)=>{const k=DPR*ZOOM,X=DPR*(VW/2+(P.x-cam.x)*ZOOM)-w/2*k,Y=DPR*(VH/2+(P.y-cam.y)*ZOOM)-(h-26)*k;x.drawImage(cv,X,Y,w*k,h*k,(i%cols)*w*2,Math.floor(i/cols)*h*2,w*2,h*2)};
 const spot=open();P.x=spot.x;P.y=spot.y;S.credits=500;
 if(part==='load'){for(const k of Object.keys(PAIR_SRC)){const t0=Date.now(),i=new Image();let a=0,b='';i.onload=()=>{a=Date.now()-t0;i.decode().then(()=>b='dec '+(Date.now()-t0),e=>b='rej '+e.name+' '+(Date.now()-t0))};i.onerror=()=>b='err '+(Date.now()-t0);i.src=PAIR_SRC[k]+'?z';for(let n=0;n<150&&!b;n++)await zz(20);await say(k+' load '+a+' '+(b||'NO DECODE after 3 s'))}}
 if(part==='moves'){const T=['mugger_two','mugger_one','sluggo'];
  for(const ty of T){await load(ty);
   for(const kind of ['headlock','threat'])for(const [side,how] of [[-1,'win'],[1,'lose']]){P.x=spot.x;P.y=spot.y;P.path=null;const m=near(ty,side,kind==='headlock'?40:54);PUMP(2);startMugging(kind,m);
     const c=document.createElement('canvas'),W=230,H=150,cols=8;c.width=W*2*cols;c.height=H*2*3;const x=c.getContext('2d');const phs=[],jump=[];let n=0,i=0,lx=null,froze=true,px=P.x;const text=$('esc').querySelector('.es')?.textContent;
     for(;n<520&&(PAIR||n<5);n++){if(n===110)endWig(how);PUMP(1);if(PAIR&&phs[phs.length-1]!==PAIR.ph)phs.push(PAIR.ph);if(n%9===0&&i<24)crop(x,i++,cols,W,H);if(PAIR&&P.x!==px)froze=false;if(lx!==null&&m.st!=='grab'){}lx=m.x}
     for(let k=0;k<3&&i<24;k++){PUMP(4);crop(x,i++,cols,W,H)}
     await ok(`${ty} ${kind} ${side<0?'left':'right'} ${how}`,/^(step>)?intro>loop>/.test(phs.join('>'))&&phs[phs.length-1]===how&&m.st==='flee'&&froze&&m.kind===kind,`${phs.join('>')} ${n} frames, then ${m.st}; "${text}" / "${$('esc').querySelector('.es')?.textContent}"`);
     await save(`game_${tag}_${ty}_${kind}_${how}.png`,c)}}}
 if(part==='rest'){
  // walls: every city, many spots; the mugger never ends in a wall, whatever the ending
  await Promise.all(['mugger_two','mugger_one','sluggo'].map(t=>load(t)));let hit=0,tried=0,sides=0;
  for(const k of ['hollow','moss','rime','cinder','vesper','halfway']){setLayout(k);let h0=0;for(let j=0;j<40;j++){const s=riskySpot(0);if(!s)break;P.x=s.x;P.y=s.y;const ty=['mugger_two','mugger_one','sluggo'][j%3],m=near(ty,j%2?1:-1,10);if(blockedPx(m.x,m.y)){m.x=P.x;m.y=P.y}startMugging(j%4<2?'headlock':'threat',m);const plan=pairPlan(m,m.kind);if(!plan)sides++;tried++;
     let n=0,inw=false;while(PAIR&&n++<400){if(n===70)endWig(['win','lose','bribe','smoke'][j%4]);stepMuggers(1/60);if(PAIR&&PAIR.ph==='loop'){const q=pairSpot(ty,PAIR.kind,PAIR.side);if(blockedPx(q.x,q.y))inw=true}}
     if(m.st!=='flee')h0+=100;if(blockedPx(P.x,P.y)||blockedPx(m.x,m.y))h0+=10;if(inw&&plan)h0++}
   hit+=h0;await ok(k+': no mugging inside a wall',!h0,h0)}
  await say(`${tried} muggings, ${sides} where Nova stood too tight for any move`);
  // real chase, from notice to grab, with nothing preloaded
  setLayout('hollow');scene='city';for(const q in PAIR_PIC)delete PAIR_PIC[q];S.guise.on=null;let got=0,st=[];
  for(let j=0;j<4;j++){const s=open()||riskySpot(0);P.x=s.x;P.y=s.y;P.path=null;hideEsc();PAIR=null;MUG=[newMugger(0)];const m=MUG[0];m.x=P.x+(j%2?90:-90);m.y=P.y;m.path=null;m.rest=0;mugCalm=0;let a=[];for(let n=0;n<700&&!(PAIR&&PAIR.ph==='loop');n++){PUMP(1);await zz(12);const z=PAIR?PAIR.ph:m.st;if(a[a.length-1]!==z)a.push(z)}st.push(a.join('>'));if(PAIR&&PAIR.ph==='loop')got++;endWig('win');for(let n=0;n<200&&PAIR;n++)PUMP(1)}
  await ok('a chase ends in a paired mugging',got===4,st.join(' | '));
  // missing pictures: the old drawing still works
  hideEsc();const keep={...PAIR_SRC};for(const q in PAIR_SRC)delete PAIR_SRC[q];for(const q in PAIR_PIC)delete PAIR_PIC[q];let m=near('sluggo',1,30);startMugging('threat',m);PUMP(20);await ok('without the pictures the old drawing plays',!PAIR&&m.st==='grab'&&wig&&wig.live);endWig('lose');PUMP(5);await ok('...and ends',m.st==='flee'&&!PAIR);Object.assign(PAIR_SRC,keep);
  // disguises
  P.x=spot.x;P.y=spot.y;S.guise.own=Object.keys(GUISE);const c=document.createElement('canvas'),W=230,H=150;c.width=W*8;c.height=H*4;const x=c.getContext('2d');let i=0;
  for(const g of ['docker','trader','local','clerk'])for(const [ty,kind] of [['mugger_two','headlock'],['mugger_one','threat']]){await load(ty,g);const m=near(ty,-1,40);startMugging(kind,m);for(let n=0;n<75;n++)PUMP(1);await ok(g+' '+kind,!!(PAIR&&PAIR.over&&PAIR.over.ok),PAIR?PAIR.ph+' '+(!!PAIR.over):'none');crop(x,i++,4,W,H);endWig('win');for(let n=0;n<200&&PAIR;n++)PUMP(1)}
  await save('game_guises.png',c);
  // leaving the street in the middle of it
  S.guise.on=null;m=near('sluggo',1,30);startMugging('headlock',m);PUMP(30);spawnMuggers();await ok('new street clears it',PAIR===null)}
 await ok('no page errors',!(window.ERRS||[]).length,(window.ERRS||[]).slice(0,3).join(' | '));await say(bad?bad+' FAILED':'all passed');
}catch(e){await say('FAIL '+e.stack)}
(window.parent!==window?window.parent:window).fetch('/done',{method:'POST',body:'x'})})()</script>'''
i=s.index('<head>')+6 if '<head>' in s else s.index('>')+1
o=s[:i]+HEAD+s[i:];j=o.rindex('</body>') if '</body>' in o else len(o);open(R+'/repo/_test.html','w',encoding='utf8',newline='\n').write(o[:j]+TEST+o[j:])
open(R+'/repo/_phone.html','w').write('<body style="margin:0"><script>document.write(`<iframe src="_test.html${location.search}" style="border:0;width:390px;height:740px"></iframe>`)</script>')
print('test page ready')
