/* ================= Will: the five-pin lock, then the crew's scout =================
   S.will.st: 'new' (picking a locker outside the Roof Garden Kitchen in Vesper City) -> 'done' (locker open, offer waiting) -> 'crew'.
   Aboard, Will scouts every city the ship lands in: a map of the place with the useful things chalked on it, and one small stash per landing.
   Hidden ship parts are only circled, so the tuning fork still has work to do. */
function addV9(o){o.will={st:'new',met:false,drops:0,find:null};o.schema=9;return o}
const badWill=w=>!w||!['new','done','crew','left'].includes(w.st)||typeof w.drops!=='number'||(w.find&&(!CITY[w.find.city]||!GOODS.some(g=>g.id===w.find.g)||![w.find.x,w.find.y,w.find.n].every(Number.isFinite)));
const WILL_FACE=__WILL_FACE__;
const WILL_AT={x:712,y:1556},WILL_CASH=40;
const WILL_SAY={
  get left(){return CREW.will.left},
  new:['Act natural. No. More natural than that.','I am not breaking in. This locker belongs to the kitchen. They want it open.'],
  done:['Five pins, and we got them all. Best lock in the city.','So. About that ship of yours. My bag is packed.'],
  crew:['I walked the whole place already. Twice. It is on the map.','Two ways in, five ways out. I like this town.','If anyone asks, I have been here all day.']};
const willNPC=()=>NPC.find(n=>n.who==='will'),willAboard=()=>S.will.st==='crew'&&!domeHasWill();
const makeWill=()=>({img:null,who:'will',far:90,x:WILL_AT.x,y:WILL_AT.y,hx:WILL_AT.x,hy:WILL_AT.y,h:FOLK_META.will.top*NOVA_SCALE,say:WILL_SAY.new,st:'stand',t:0,wait:4,path:null,sector:2,moving:false,ph:0,idleT:0,speed:44});
function willHere(){const n=willNPC(),want=CUR==='vesper'||willAboard();if(want&&!n)NPC.push(makeWill());else if(!want&&n)NPC=NPC.filter(o=>o!==n)}
const willPost=()=>{const a=padPost(1),b=padPost(-1);return padPost(1,[a,b])};
function willSettle(n){n.forS=S;const at=willAboard()?willPost():WILL_AT,f=nearestFree(at.x,at.y);n.x=n.hx=f[0]*CELL+5;n.y=n.hy=f[1]*CELL+5;n.path=null;n.st='stand';n.t=0;n.moving=false;n.say=WILL_SAY[S.will.st];n.i=null;n.near=false}
const willTodo=()=>S.will.st==='crew'||S.will.st==='left'?'':S.loc==='vesper'?(S.will.st==='new'?' Somebody in a yellow hoodie is arguing with a lock by the Roof Garden Kitchen.':' Will is waiting by the Roof Garden Kitchen.'):S.will.st==='new'&&bennyAboard()?' Benny knows a kitchen in Vesper City that needs help with a lock.':'';
function willSpot(){const f=S.will.find;if(willAboard()&&f&&f.city===S.loc&&Math.hypot(P.x-f.x,P.y-f.y)<46)return{t:"Open Will's find",go:takeFind};
  const n=willNPC();return!n||n.forS!==S||Math.hypot(P.x-n.x,P.y-n.y)>64?null:{t:S.will.met?'Talk to Will':'Talk to the lock picker',go:willTalk}}
function drawLocker(){const q=drawLocker.at||(drawLocker.at=(f=>({x:f[0]*CELL+5,y:f[1]*CELL+5}))(nearestFree(WILL_AT.x-44,WILL_AT.y-10))),open=S.will.st!=='new';
  cx.save();cx.translate(q.x,q.y);cx.lineJoin='round';cx.strokeStyle='#18181B';cx.lineWidth=2.5;cx.fillStyle='rgba(24,24,27,.35)';cx.beginPath();cx.ellipse(2,0,27,7,0,0,7);cx.fill();
  cx.fillStyle='#4a5a8c';cx.fillRect(-20,-74,40,74);cx.strokeRect(-20,-74,40,74);
  if(open){cx.fillStyle='#1c1830';cx.fillRect(-16,-69,32,64);cx.strokeRect(-16,-69,32,64);cx.fillStyle='#6a7ab4';cx.beginPath();cx.moveTo(20,-74);cx.lineTo(34,-68);cx.lineTo(34,5);cx.lineTo(20,0);cx.closePath();cx.fill();cx.stroke()}
  else{cx.fillStyle='#6a7ab4';cx.fillRect(-15,-69,30,64);cx.strokeRect(-15,-69,30,64);cx.lineWidth=1.8;for(let i=0;i<3;i++){cx.beginPath();cx.moveTo(-8,-61+i*5);cx.lineTo(8,-61+i*5);cx.stroke()}
    cx.fillStyle='#F2C14E';cx.beginPath();cx.arc(7,-32,5,0,7);cx.fill();cx.stroke();cx.save();cx.translate(-3,-24);cx.rotate(-.12);cx.fillStyle='#D93829';cx.fillRect(-14,-5,26,10);cx.strokeRect(-14,-5,26,10);cx.fillStyle='#FAF3E0';cx.fillRect(-10,-1.5,18,3);cx.restore()}
  cx.restore()}
const chalkStar=(c,x,y,r,rot=0)=>{c.beginPath();for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
function drawFind(){const f=S.will.find,t=performance.now()/1000;cx.save();cx.lineJoin='round';cx.strokeStyle='#18181B';cx.lineWidth=2.2;cx.fillStyle='rgba(24,24,27,.35)';cx.beginPath();cx.ellipse(f.x,f.y,19,6,0,0,7);cx.fill();
  cx.fillStyle='#8a6a42';cx.fillRect(f.x-14,f.y-20,28,20);cx.strokeRect(f.x-14,f.y-20,28,20);cx.fillStyle='#a98554';cx.fillRect(f.x-16,f.y-25,32,8);cx.strokeRect(f.x-16,f.y-25,32,8);
  chalkStar(cx,f.x,f.y-(Math.hypot(P.x-f.x,P.y-f.y)<44?94:42)+Math.sin(t*2.4)*2.5,11);cx.fillStyle='#ffd84a';cx.fill();cx.stroke();cx.restore()}
const willDraw=act=>{if(CUR==='vesper')act.push({base:WILL_AT.y-10,go:drawLocker});const f=S.will.find;if(willAboard()&&f&&f.city===CUR)act.push({base:f.y,go:drawFind})};

/* ---- the conversations ---- */
const WILL_TERMS='Will scouts every city you land in. Open the <b>Map</b> button to see what is worth a look, and tap the map to walk there. There is a small stash waiting after each landing too.';
function willPage(face,text,opts,note=''){$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">${S.will.met?'Will':'Somebody in a yellow hoodie'}</h2><div class="gim"><img src="${WILL_FACE[face]}" width="92" height="92" alt="Will, ${face}"><div class="bubble">${text}</div></div>${note?`<p>${note}</p>`:''}<div class="row">${opts.map((o,i)=>`<button data-j="${i}" ${i?'':'class="pri"'}>${o[0]}</button>`).join('')}</div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const f=opts[+b.dataset.j][1];f?f():closeModal()})}
function willTalk(){const st=S.will.st;if(st==='left')return goneTalk('will');if(st==='crew')return willCrewChat();if(st==='done')return willOffer('sheepish','"I have been standing here looking employable. Did it work?"');
  if(S.will.met)return willLock('alert','"You came back. The lock did not miss you."');
  willPage('alert','"Act natural. No, more natural than that." The picks do not stop moving. "This locker belongs to the kitchen. The Authority shut it over one late form. Eleven grow lamps in there, sitting in the dark. It has five pins, and it has beaten me four times."',
    [['Let me try',()=>willLock('grin','"Oh, I like you. Will. Scout, locks, and running away in the correct direction."')],
     ['You are standing in plain sight',()=>willLock('sheepish','"Everybody looks at a person hiding. Nobody looks at a person swearing at a door. I am Will. Scout, locks, and running away in the correct direction."')]])}
function willLock(face,text){S.will.met=true;const b=bennyAboard()&&!S.will.drops?' A pause. "Is Benny with you? Good. He thinks I took his best ladle. I did."':'';
  willPage(face,text+b,[['Pick the lock',pinGame],['Not right now',null]],'"Five pins, and they only stay up in the right order. Push the wrong one and the lot drops. So push, listen, and remember."')}
// five pins that stay up only in the right order; after a few drops Will chalks the ones you know
function pinGame(){const N=5,order=[0,1,2,3,4].sort(()=>Math.random()-.5);let up=0,drops=0,busy=false,live=true;const known=[];pinGame.order=order;$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">Five pins</h2><p id="pnT" aria-live="polite">Push a pin. If it is the right one, it stays up.</p><div class="pins">${order.map((_,i)=>`<button data-n="${i}" aria-label="Pin ${i+1}"><i class="spr"></i><i class="pn"></i><b></b></button>`).join('')}</div><p class="small" id="pnH">Will: "No clock on it. Take your time."</p><div class="row"><button data-close>Step back</button></div>`,{close:()=>{live=false;save(true)}});
  const B=[...$('mp').querySelectorAll('[data-n]')],chalk=()=>SET.easyWiggle||drops>=3;
  const show=()=>B.forEach((b,i)=>{const at=order.indexOf(i),u=at<up;b.classList.toggle('up',u);b.setAttribute('aria-label',`Pin ${i+1}, ${u?'up':'down'}${chalk()&&known[at]?`, number ${at+1} in the order`:''}`);b.lastChild.textContent=chalk()&&known[at]?at+1:''});
  B.forEach((b,i)=>b.onclick=()=>{if(busy||b.classList.contains('up'))return;
    if(order[up]===i){known[up]=true;up++;sfx('tap');show();$('pnT').textContent=up<N?`Click. ${up} of ${N} up.`:'Click. That is all five!';if(up===N){busy=true;setTimeout(()=>live&&willWin(),500)}return}
    busy=true;b.classList.add('up');const had=up;setTimeout(()=>{if(!live)return;up=0;drops++;S.will.drops++;busy=false;sfx('wig');show();$('pnT').textContent=had?`Not yet. All ${had+1} drop.`:'Not that one first. It drops.';if(chalk())$('pnH').textContent='Will has started chalking numbers on the pins you know.'},300)})}
function willWin(){if(S.will.st==='left')return wonBack('will');if(S.will.st!=='new')return;S.will.st='done';const n=willNPC();if(n){n.say=WILL_SAY.done;n.i=0}sfx('discover');save(true);
  willPage('grin','The door swings open. "Ha! Every lamp." Will reaches past them and rattles a tin box with an Authority stamp on it. "And that was not on the form. Somebody has been keeping their fines in here."',
    [['It all goes to the kitchen',()=>willShare(true)],['Lamps to them, tin to us',()=>willShare(false)]],`The tin has ${WILL_CASH} credits in it.`)}
function willShare(all){if(S.will.share)return;S.will.share=all?'all':'tin';if(all)S.folk=clamp(S.folk+7,-100,100);else{S.folk=clamp(S.folk+3,-100,100);S.credits+=WILL_CASH;S.heat=clamp(S.heat+6,0,100)}sfx(all?'reward':'coin');save(true);
  willOffer(all?'sheepish':'grin',all?'Will looks at the tin for a moment, then puts it on top of the lamps. "I was going to say that. Eventually." The kitchen lights go from grey to gold, one row at a time. "You have a ship. I have a bag. The bag is already packed."'
    :'"Practical. I respect it. They will count that tin on Monday, though, so let us not be here on Monday." The kitchen lights go from grey to gold, one row at a time. "You have a ship. I have a bag. The bag is already packed."',all?'Folk Hero +7.':`Folk Hero +3, ${WILL_CASH} credits, Heat +6.`)}
function willOffer(face,text,note=''){if(!S.will.share&&S.will.st==='done')return willWinAgain();
  willPage(face,text,[['Bring the bag',willJoin],['Not just yet',()=>{closeModal();learn('will')}]],note)}
function willWinAgain(){S.will.st='new';willWin()}   // the tin was never settled: ask again
function willJoin(){S.will.st='crew';if(!S.crew.includes('Will'))S.crew.push('Will');sfx('discover');newFind();save(true);const n=willNPC(),pp=willPost();n.hx=pp.x;n.hy=pp.y;n.say=WILL_SAY.crew;n.i=0;n.t=0;n.speed=105;n.path=findPath(n.x,n.y,pp.x,pp.y);n.st=n.path&&n.path.length?'walk':'stand';hudKey='';
  willPage('grin','The bag was behind the locker the whole time. "I looked your ship over when you landed. Three doors, one of them sulks." A folded paper lands in Nova\'s hand. "That is this city. I do one everywhere I go. It is a habit. Some people whistle."',[['Welcome aboard, Will',null]],`Will joins the Merry Lark. ${WILL_TERMS}`)}
function willCrewChat(){const L=['"Your lock on the cargo door is very good. It took me a whole minute."','"I found Gimbal\'s hiding place. I am not telling. He found mine first."','"People draw maps of where things are. I draw where nobody is looking."',...(bennyAboard()?['"Benny has started counting the ladles. Out loud. While looking at me."']:[])];
  willPage(S.day%2?'grin':'sheepish',grump('will')||L[S.day%L.length],[...(CITY[S.loc]&&scene==='city'?[["Show me the map",()=>reopen(openMap)]]:[]),['As you were',null]],WILL_TERMS)}

/* ---- scouting ---- */
// one small stash per landing, on open ground that can be walked to
function newFind(){S.will.find=null;if(!willAboard()||!CITY[S.loc]||CUR!==S.loc)return false;const r=mulberry((S.seed^Math.imul(S.day+31,0x9e3779b1))>>>0),d=BLD[0].door;
  for(let i=0;i<60;i++){const x=80+r()*(W.w-160),y=80+r()*(W.h-160),l=Math.hypot(x-d.x,y-d.y);if(l<450||l>1900||BLOCK[(y/CELL|0)*GW+(x/CELL|0)]||folkHid(x,y)||(x>SHIP.x-110&&x<SHIP.x+SHIP.w+110&&y<SHIP.y+SHIP.h+40)||BLD.some(b=>Math.hypot(b.door.x-x,b.door.y-y)<90))continue;
    const p=findPath(d.x,d.y,x,y),e=p&&p[p.length-1];if(!e||Math.hypot(e.x-x,e.y-y)>24)continue;
    S.will.find={city:S.loc,x:Math.round(x),y:Math.round(y),g:GOODS[Math.floor(r()*GOODS.length)].id,n:1+Math.floor(r()*2)};return true}
  return false}
function takeFind(){const f=S.will.find;if(!f)return;const G=GOODS.find(g=>g.id===f.g),k=Math.min(f.n,cargoRoom());if(k<=0)return toast(`The hold is full (${cargoMax()})`);
  S.cargo[f.g]+=k;S.will.find=null;feel('find');sfx('reward');save(true);hudKey='';toast(`Will's find: +${k} ${G.name}`,2600)}
const crateCount=w=>w.crates.filter((c,i)=>c.c!=='empty'&&!w.opened.includes(i)).length;
// everything worth chalking on the map: {k: symbol, x, y, r: circle, t: what to say about it}
function scoutMarks(){const M=[],k=S.loc,at=id=>BLD.find(b=>b.id===id)?.door,q=spots(),f=S.will.find;
  if(f&&f.city===k)M.push({k:'★',c:'#ffd84a',x:f.x,y:f.y,t:"Will's find: a crate nobody is watching"});
  const store=(id,w,name)=>{const n=crateCount(w),d=at(id);if(n&&d)M.push({k:'▣',c:'#ff9a4a',x:d.x,y:d.y,t:`${name}: ${n} unopened crate${n>1?'s':''} worth the fee`})};
  if(k==='hollow'){store('warehouse',S.warehouse,'Warehouse A');store('warehouseB',S.whB,'Warehouse B')}else store('warehouse',S.local[k].wh,LOCAL[k].store);
  const want=k==='hollow'?S.colony.phase<3&&Object.entries(PHASES[S.colony.phase].need).map(([g,n])=>[g,n-S.colony.given[g]]):!S.local[k].done&&Object.entries(LOCAL[k].need).map(([g,n])=>[g,n-S.local[k].given[g]]),need=want&&want.filter(w=>w[1]>0);
  if(need&&need.length)M.push({k:'♥',c:'#ff6a7a',x:at('food').x,y:at('food').y,t:`${k==='hollow'?'Food Cupboard':LOCAL[k].kitchen} needs ${need.map(([g,n])=>`${n} ${GOODS.find(o=>o.id===g).name}`).join(' and ')}`});
  const ring=(p,seed)=>{const a=(S.seed%628)/100+seed;return{x:clamp(p.x+Math.cos(a)*120,150,W.w-150),y:clamp(p.y+Math.sin(a)*120,150,W.h-150),r:240}};
  if(spareHere())M.push({k:'?',c:'#46d3cc',...ring(q.spare[S.wear.at],1),t:`A spare ${PART[S.wear.part].t}, somewhere in this circle`});
  const a=partHere();if(a){if(a.game==='tree')M.push({k:'?',c:'#c79bff',x:q.trees.reduce((s,t)=>s+t.x,0)/q.trees.length,y:q.trees.reduce((s,t)=>s+t.y,0)/q.trees.length,r:620,t:'A cloak part, in one of these trees'});else M.push({k:'?',c:'#c79bff',...ring(q.part,3),t:'A cloak part, somewhere in this circle'})}
  if(S.jon.st==='new'||S.jon.st==='done'){const n=jonNPC();if(n&&k==='hollow')M.push({k:'☻',c:'#9fe07a',x:n.x,y:n.y,t:S.jon.met?'Big Jon':'A very tall man who wants a word'})}
  if(!bennyAboard()&&k==='cinder'){const n=bennyNPC();if(n)M.push({k:'☻',c:'#9fe07a',x:n.x,y:n.y,t:S.benny.met?'Brother Benny':'A cook with a noisy boiler'})}
  if(!zevAboard()&&k==='halfway'){const n=zevNPC();if(n)M.push({k:'☻',c:'#9fe07a',x:n.x,y:n.y,t:S.zev.met?'Zev':'A musician, mid-argument'})}
  if(!marenAboard()&&k==='rime'){const n=marenNPC();if(n)M.push({k:'☻',c:'#9fe07a',x:n.x,y:n.y,t:S.maren.met?'Lady Maren':'A woman with a wrench and an opinion'})}
  libMarks(M,k);rivMarks(M,k);thMarks(M,k);fgMarks(M,k);dkMarks(M,k);awMarks(M,k);return M}
function openMap(){if(!willAboard()||scene!=='city'||CUR!==S.loc)return;const M=scoutMarks();
  openModal(`<h2 class="h">Will's map · ${MARKETS[S.loc].short}</h2><canvas id="mapC" role="img" aria-label="Map of ${MARKETS[S.loc].short}"></canvas><div class="mapl">${M.map((m,i)=>`<button data-m="${i}"><i style="background:${m.c}">${m.k}</i><span>${m.t}</span></button>`).join('')||'<p>"Nothing left worth chalking. We cleaned this place out."</p>'}</div>
  <p class="small">Tap the map, or a line above, and Nova sets off.</p><div class="row"><button data-m="ship">Back to the ship</button><button data-close>Fold it up</button></div>`);
  const c=$('mapC'),w=Math.min($('mp').clientWidth-34,620),maxH=innerHeight*.46,s=Math.min(w/W.w,maxH/W.h),d=Math.min(2,devicePixelRatio||1);c.style.width=W.w*s+'px';c.style.height=W.h*s+'px';c.width=W.w*s*d;c.height=W.h*s*d;const x=c.getContext('2d');x.scale(s*d,s*d);
  x.fillStyle=CITY[CUR].open?'#1b1430':{cinder:'#4f7a3a',rime:'#9fd0ea'}[CUR]||'#2a8f9a';x.fillRect(0,0,W.w,W.h);if(BG)x.drawImage(BG,0,0,W.w,W.h);for(const o of SCENERY){const im=o.baked||ART[o.img];if(im)x.drawImage(im,o.cx-o.sw/2,o.base-o.sh,o.sw,o.sh)}
  x.fillStyle='rgba(250,243,224,.20)';x.fillRect(0,0,W.w,W.h);x.lineJoin='round';x.textAlign='center';x.textBaseline='middle';const u=1/s;
  const tag=(X,Y,k,col,r=11)=>{x.beginPath();x.arc(X,Y,r*u,0,7);x.fillStyle=col;x.fill();x.lineWidth=2.5*u;x.strokeStyle='#18181B';x.stroke();x.fillStyle='#18181B';x.font=`900 ${r*1.25*u}px system-ui,sans-serif`;x.fillText(k,X,Y+u*.8)};
  tag(BLD[0].door.x,BLD[0].door.y-60,'▲','#dfe6ee',10);for(const m of [...M].reverse()){if(m.r){x.beginPath();x.arc(m.x,m.y,m.r,0,7);x.setLineDash([9*u,6*u]);x.lineWidth=5*u;x.strokeStyle='rgba(24,24,27,.75)';x.stroke();x.lineWidth=2.6*u;x.strokeStyle=m.c;x.stroke();x.setLineDash([])}tag(m.x,m.y,m.k,m.c)}
  tag(P.x,P.y,'N','#FAF3E0',9);
  const go=(X,Y)=>{const b=BLD.find(b=>Math.hypot(b.door.x-X,b.door.y-Y)<40||X>b.x&&X<b.x+b.w&&Y>(b.sh?b.base-b.sh*.9:b.y)&&Y<b.y+b.h),f=b?null:nearestFree(X,Y),tx=b?b.door.x:f?f[0]*CELL+5:X,ty=b?b.door.y:f?f[1]*CELL+5:Y,p=findPath(P.x,P.y,tx,ty);closeModal();
    if(!p||!p.length)return Math.hypot(P.x-tx,P.y-ty)<40?0:toast('Nova cannot get there on foot');P.path=p;P.goal=null;const e=p[p.length-1];sparkle={x:e.x,y:e.y,t:0}};
  openMap.go=go;c.onclick=e=>{const r=c.getBoundingClientRect(),X=(e.clientX-r.left)/s,Y=(e.clientY-r.top)/s,m=M.find(m=>!m.r&&Math.hypot(m.x-X,m.y-Y)<16*u);m?go(m.x,m.y):go(X,Y)};
  $('mp').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=b.dataset.m==='ship'?BLD[0].door:M[+b.dataset.m];go(m.x,m.y)})}
