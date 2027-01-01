/* =====================================================================
   Heat on foot: Tithe troopers on patrol, and disguises to walk past them.
   Included into game.src.html by build_game.py at the GUISE marker.
   ===================================================================== */
const OUTFIT_ART=__OUTFIT_ART__,OUTFIT_SPR=__OUTFIT_SPR__;
const ZONE={work:'the docks and yards',trade:'the markets',power:'the Tithe streets',home:'the back streets'};
// what kind of street each district is; anything not listed counts as homes
const ZONE_OF={work:['Starport District','Warehouse District','Freight Side','Landing Field','Skyport','Boathouse Row','Boiler Yards','Smelter Field','Foundry Side','Docking Ring','Salvage Deck','Service Quarter','North Landing'],
  trade:['Market District','Market Island','Furnace Market','Star Market','Aurora Row','Lantern Court','Upper Arcade','The Halo','The Garden','Lakeside','Med Deck'],
  power:['Tithe / Citadel','Authority Heights','Authority Pod','Citadel Gate','Tithe Hill']};
const GUISE={
  docker:{t:'Dock hand',fit:{work:2,home:2,trade:1,power:0},get:`Sold at ${OUTFITTERS}.`,cost:30},
  trader:{t:'Travelling trader',fit:{trade:2,power:2,work:1,home:0},get:`Sold at ${OUTFITTERS}.`,cost:55},
  local:{t:'Local',fit:{home:2,trade:2,work:1,power:0},get:'Not for sale. A community kitchen might find you one, once people know you (Folk Hero 10).'},
  clerk:{t:'Tithe clerk',fit:{power:2,work:2,trade:1,home:0},get:'Not for sale in shops. Clerks travel, and stay in hotels, and forget things.',cost:35}};
const FIT=['stands out','gets by','blends in'],FIT_SEE=[1.1,.6,.3];
const TROOP_SEE=230,TROOP_WALK=46,HEAT_STREET=15;
function addV6(o){o.guise={on:null,own:[],burned:{},pass:{},seen:false,file:{}};o.schema=6;return o}
const badGuise=o=>{const g=o.guise;return !g||!Array.isArray(g.own)||g.own.some(k=>!GUISE[k])||(g.on!==null&&!g.own.includes(g.on))||[g.burned,g.pass,g.file].some(q=>!q||typeof q!=='object'||Object.values(q).some(v=>typeof v!=='number'))};

/* ---------------- how well a disguise works here ---------------- */
function zoneAt(x,y){const t=BLD.find(b=>b.id==='tithe');if(t&&Math.hypot(x-t.door.x,y-t.door.y)<330)return 'power';
  const d=districtAt(x,y);return Object.keys(ZONE_OF).find(z=>ZONE_OF[z].includes(d))||'home'}
const burnedHere=k=>(S.guise.burned[S.loc+':'+k]||0)>S.day;
const fitNow=k=>k&&!burnedHere(k)?GUISE[k].fit[zoneAt(P.x,P.y)]:-1;   // -1: no disguise, or this one is known here
const passHere=()=>S.guise.pass[S.loc]===S.day&&!!S.guise.on&&!burnedHere(S.guise.on);
function troopRange(){return paradeSee(troopRange0())}
function troopRange0(){if(passHere())return 0;const f=fitNow(S.guise.on);return TROOP_SEE*(f<0?1:FIT_SEE[f])*(jonAlong()?JON_EYE:1)}
// muggers leave a uniform alone and like the look of a rich coat
const mugEye=()=>S.guise.on==='clerk'?.45:S.guise.on==='trader'?1.2:1;

/* ---------------- sprites ---------------- */
const IMGO={};
function outfitSprites(k){if(IMGO[k])return IMGO[k];const o=IMGO[k]={};for(const [n,src] of Object.entries(OUTFIT_SPR[k]))loadSheet(src,i=>fitSheet(i,8,SPR_META.W,SPR_META.H),i=>o[n]=i);return o}
const novaSprite=n=>{const k=S&&S.guise.on;return k&&outfitSprites(k)[n]||IMG[n]};

/* ---------------- troopers ---------------- */
let TRP=[],trpT=0,trpCalm=0;
const troopsWanted=()=>guards()!==null?guards():S.heat<HEAT_STREET||!CITY[S.loc]?0:S.heat<40?1:S.heat<70?2:3;
function newTrooper(){const d=BLD.filter(b=>Math.hypot(b.door.x-P.x,b.door.y-P.y)>620&&!onScreen(b.door.x,b.door.y));const far=d.length?d:BLD,b=far[Math.random()*far.length|0];
  const c=nearestFree(b.door.x,b.door.y+14);if(!c)return null;return{x:(c[0]+.5)*CELL,y:(c[1]+.5)*CELL,st:'stand',t:0,wait:1+Math.random()*2,see:0,path:null,sector:2,moving:false,ph:0,idleT:Math.random()*2,lost:0}}
function resetTroopers(){TRP=[];trpCalm=3;trpT=0;for(let i=0;i<troopsWanted();i++){const m=newTrooper();if(m)TRP.push(m)}}
const trooperPic=m=>{const o=outfitSprites('trooper');return m.moving?o.walk||o.idle:o.idle||o.walk};   // either sheet will do while the other is on its way
function trooperSees(m){const r=troopRange();if(!r||!trooperPic(m))return 0;const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy);if(d>r)return 0;
  const a=m.sector*Math.PI/4,front=d<1?1:(Math.cos(a)*dx+Math.sin(a)*dy)/d;if(front<.42&&d>r*.35)return 0;
  if(BLD.some(b=>{for(let i=1;i<8;i++){const x=m.x+dx*i/8,y=m.y+dy*i/8;if(x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h)return true}return false}))return 0;
  return .4+.8*(1-d/r)}
function troopStep(m,sp,dt){const g=m.path&&m.path[0];if(!g){m.moving=false;return}
  const dx=g.x-m.x,dy=g.y-m.y,d=Math.hypot(dx,dy),s=sp*dt;if(d<=s){m.x=g.x;m.y=g.y;m.path.shift()}else{m.x+=dx/d*s;m.y+=dy/d*s}
  if(d>.5)m.sector=((Math.round(Math.atan2(dy,dx)/(Math.PI/4))%8)+8)%8;m.moving=true;m.ph+=Math.min(d,s)/(STRIDE_M*SPR_META.ppu*NOVA_SCALE)}
const facePlayer=m=>{m.sector=((Math.round(Math.atan2(P.y-m.y,P.x-m.x)/(Math.PI/4))%8)+8)%8};
function stepTroopers(dt){
  if(trpCalm>0)trpCalm-=dt;trpT-=dt;
  if(trpT<=0){trpT=2;if(heatNote())return;const w=troopsWanted();if(TRP.length<w){const m=newTrooper();if(m)TRP.push(m)}
    else if(TRP.length>w){const i=TRP.findIndex(m=>Math.hypot(m.x-P.x,m.y-P.y)>620&&!onScreen(m.x,m.y));if(i>=0)TRP.splice(i,1)}}
  for(const m of TRP){if(m.ent>0){m.ent-=dt;m.moving=false;m.idleT+=dt;m.see=0;const z=zevNPC();if(z)m.sector=((Math.round(Math.atan2(z.y-m.y,z.x-m.x)/(Math.PI/4))%8)+8)%8;continue}   // listening to the Distraction Song
    m.t+=dt;const d=Math.hypot(P.x-m.x,P.y-m.y),busy=!!wig||trpCalm>0;
    if(!m.moving)m.idleT+=dt;
    if(m.st==='chase'){
      if(wig){m.st='stand';m.t=0;m.wait=2;m.see=0;m.path=null;continue}
      m.rep=(m.rep||0)-dt;if(m.rep<=0){m.rep=.35;const p=findPath(m.x,m.y,P.x,P.y);m.path=p&&p.length?p:[{x:P.x,y:P.y}]}
      if(m.t>(m.run?1.1:.5))troopStep(m,SPEED*(m.run?.86:.8),dt);else{m.moving=false;facePlayer(m)}
      if(d<36&&m.t>.5&&!modalOpen()){stopped(m);return}
      m.lost=d>330?m.lost+dt:0;if(m.lost>1||m.t>14){m.st='stand';m.t=0;m.wait=3;m.see=0;m.path=null;trpCalm=5;S.heat=clamp(S.heat+3,0,100);toast('You lost the trooper. Heat +3')}
      continue}
    const s=busy||TRP.some(o=>o!==m&&o.st==='chase')?0:trooperSees(m);
    if(s)m.see=Math.min(1,m.see+dt*s);else m.see=Math.max(0,m.see-dt*.45);
    if(m.see>=1){m.st='chase';m.run=false;m.t=0;m.rep=0;m.lost=0;m.path=null;facePlayer(m);sciRadio(2)||sfx('alarm');toast('"You there. Halt!"');continue}
    if(m.see>.4&&s){m.moving=false;facePlayer(m);continue}
    if(m.st==='stand'){m.moving=false;if(m.t>m.wait){const b=BLD[Math.random()*BLD.length|0];m.path=findPath(m.x,m.y,b.door.x,b.door.y+14);m.st='walk';m.t=0}}
    else{troopStep(m,TROOP_WALK,dt);if(!m.path||!m.path.length||m.t>40){m.st='stand';m.t=0;m.wait=1.5+Math.random()*2.5;m.path=null}}
  }}
function calmTroopers(s){trpCalm=Math.max(trpCalm,s);for(const m of TRP){m.see=0;if(m.st==='chase'){m.st='stand';m.t=0;m.wait=.4;m.path=null;m.qs=null}}}
function drawTrooperEye(m){const r=troopRange();if(!r||!trooperPic(m)||m.ent>0||Math.hypot(P.x-m.x,P.y-m.y)>900||m.st==='chase')return;
  const a=m.sector*Math.PI/4;cx.save();cx.fillStyle=m.see>0?'rgba(217,56,41,.32)':'rgba(255,246,190,.30)';cx.strokeStyle=m.see>0?'rgba(217,56,41,.7)':'rgba(255,250,215,.95)';cx.lineWidth=2;cx.setLineDash([7,6]);
  cx.beginPath();cx.moveTo(m.x,m.y);cx.arc(m.x,m.y,r,a-1.137,a+1.137);cx.closePath();cx.fill();cx.save();cx.setLineDash([]);cx.lineWidth=5;cx.strokeStyle='rgba(24,24,27,.35)';cx.stroke();cx.restore();cx.stroke();cx.restore()}
function drawTrooper(m){const M=SPR_META,o=outfitSprites('trooper'),img=trooperPic(m);if(!img)return;const s=NOVA_SCALE,row=rowForSector(m.sector);
  cx.fillStyle='rgba(24,24,27,.35)';cx.beginPath();cx.ellipse(m.x,m.y,15,6,0,0,7);cx.fill();
  const f=img===o.walk?m.moving?Math.floor(m.ph*M.walkFrames)%M.walkFrames:0:Math.floor(m.idleT*M.fps)%M.idleFrames;
  blitCell(img,f,row,8,M.W,M.H,m.x-M.pivot.x*s,m.y-M.pivot.y*s,M.W*s,M.H*s);
  if(m.ent>0){const t=performance.now()/1000;cx.save();if(m.ent<2)cx.globalAlpha=.45+.55*Math.abs(Math.sin(t*6));musicNote(cx,m.x,m.y-96+Math.sin(t*4)*3,1.25,'#ffd84a');cx.restore()}
  if(m.see>0||m.st==='chase'){const y=m.y-92,k=m.st==='chase'?1:m.see;cx.save();cx.lineWidth=7;cx.strokeStyle='#18181B';cx.fillStyle='#FAF3E0';cx.beginPath();cx.arc(m.x,y,12,0,7);cx.stroke();cx.fill();
    cx.lineWidth=4;cx.strokeStyle=k>=1?'#D93829':'#E5A93B';cx.beginPath();cx.arc(m.x,y,12,-Math.PI/2,-Math.PI/2+k*Math.PI*2);cx.stroke();
    cx.fillStyle='#18181B';cx.font='900 16px system-ui,sans-serif';cx.textAlign='center';cx.fillText(k>=1?'!':'?',m.x,y+6);cx.restore()}}

/* ---------------- being stopped ---------------- */
const trooperSays=t=>`<div class="gim"><img src="${OUTFIT_ART.trooper}" alt="Tithe trooper" width="70" height="80"><div class="bubble">${t}</div></div>`;
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// questions are about the world you are standing in, so looking around is the answer
function askFor(k){const q=[],here=districtAt(P.x,P.y),ds=[...new Set(CITY[S.loc].districts.map(d=>d.n))].filter(n=>n!==here);
  if(here&&ds.length>1)q.push({q:'"What do they call this part of town?"',a:here,w:mix(ds).slice(0,2)});
  const dir=b=>{const dx=b.door.x-P.x,dy=b.door.y-P.y;return Math.abs(dx)>Math.abs(dy)*1.7?(dx>0?'East':'West'):Math.abs(dy)>Math.abs(dx)*1.7?(dy>0?'South':'North'):null};
  const bs=BLD.filter(b=>!b.pad&&Math.hypot(b.door.x-P.x,b.door.y-P.y)>260&&dir(b));if(bs.length){const b=bs[Math.random()*bs.length|0],a=dir(b);q.push({q:`"Which way is the ${esc(b.name)} from here?"`,a,w:mix(['North','South','East','West'].filter(x=>x!==a)).slice(0,2)})}
  if(k==='trader'||k==='docker'){const g=[...GOODS].sort((x,y)=>buyPrice(S.loc,x.id)-buyPrice(S.loc,y.id));q.push({q:'"Everyone in your line knows this. What is the cheapest good at the Exchange here?"',a:g[0].name,w:mix(g.slice(1)).slice(0,2).map(x=>x.name)})}
  if(k==='local'){const names={hollow:'Food Cupboard',...Object.fromEntries(Object.entries(LOCAL).map(([c,l])=>[c,l.kitchen]))},a=names[S.loc];q.push({q:'"Local, are you? Where do people go here for a free meal?"',a,w:mix(Object.values(names).filter(n=>n!==a)).slice(0,2)})}
  if(k==='clerk')q.push({q:'"Whose name is at the bottom of our orders?"',a:'Warden Kess',w:mix(['Captain Orla Venn','Dr. Teodor Varga','Mother Ansel']).slice(0,2)});
  return mix(q)}
const streetFine=()=>10+Math.round(S.heat*.6);
function stopped(m){keys.clear();P.path=null;P.goal=null;m.path=null;m.moving=false;facePlayer(m);if(gathering())return libStop(m);const k=S.guise.on,f=fitNow(k);
  if(f<0)return caught(m,k?`"A ${GUISE[k].t.toLowerCase()}. Again. We have a drawing of that outfit on the wall."`:'"Nova, of the Merry Lark. We have a file on you."');
  const qs=m.qs&&m.qk===k?m.qs:askFor(k).slice(0,f===0?2:1);m.qs=qs;m.qk=k;let i=0;   // closing the window does not change the question
  const ask=()=>{const q=qs[i],opts=mix([q.a,...q.w]);
    openModal(`<h2 class="h">Halt!</h2>${trooperSays(`${i?'"One more."':f===0?`"Funny place to find a ${GUISE[k].t.toLowerCase()}."`:'"Just a moment."'} ${q.q}`)}
    <p class="small">You are dressed as: <b>${GUISE[k].t}</b>. ${f===0?'It stands out here, so there are two questions.':'One right answer and the trooper moves on.'}</p>
    <div class="row">${opts.map((o,j)=>`<button data-o="${j}">${esc(o)}</button>`).join('')}<button class="red" id="trRun">Run (Heat +5)</button></div>`,{closable:false});
    $('mp').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(opts[+b.dataset.o]===q.a){if(++i<qs.length){sfx('tap');return reopen(ask)}return passed()}
      m.qs=null;S.guise.burned[S.loc+':'+k]=S.day+3;sfx('alarm');reopen(()=>caught(m,`"Wrong. It is ${esc(q.a)}. Take the hat off, Nova."`,true))});
    $('trRun').onclick=()=>runFrom(m)};
  const passed=()=>{S.guise.pass[S.loc]=S.day;calmTroopers(4);feel('fooled');sfx('reward');save(true);reopen(()=>openModal(`<h2 class="h">Waved on</h2>${trooperSays('"Fine. On your way."')}<p>While you wear this, no trooper on ${esc(MARKETS[S.loc].short)} will stop you again today.</p><div class="row"><button class="pri" data-close>Walk, do not run</button></div>`))};
  ask()}
function caught(m,line,burnt){const fine=streetFine(),pay=Math.min(fine,Math.max(0,S.credits)),top=GOODS.map(g=>g.id).sort((a,b)=>S.cargo[b]-S.cargo[a])[0],crate=pay<fine&&S.cargo[top]>0;
  openModal(`<h2 class="h">Stopped by the Tithe</h2>${trooperSays(line)}${burnt?`<p><b>${GUISE[S.guise.on].t}</b> is no use on ${esc(MARKETS[S.loc].short)} for three days.</p>`:''}
  <p>The fine is ${fine} credits.${pay<fine?` You have ${pay}.${crate?` They will take that and a crate of ${GOODS.find(g=>g.id===top).name}.`:' They will take that and a very long look at you.'}`:''} Paying brings Heat down by 10.</p>
  <div class="row"><button class="pri" id="trPay">Pay up</button><button class="red" id="trRun">Run (Heat +5)</button></div>`,{closable:false});
  $('trPay').onclick=()=>{feel('paid');S.credits-=pay;if(crate)S.cargo[top]--;S.heat=clamp(S.heat-10,0,100);calmTroopers(12);sfx('lose');closeModal();save(true);toast(`Paid ${pay} credits${crate?' and a crate':''}. Heat -10`)};
  $('trRun').onclick=()=>runFrom(m)}
function runFrom(m){feel('ran');S.heat=clamp(S.heat+5,0,100);closeModal();m.st='chase';m.run=true;m.t=0;m.rep=0;m.lost=0;m.see=1;sciRadio(3)||sfx('alarm');toast('Run! Get far away, or get indoors. Heat +5');save(true)}

/* ---------------- the wardrobe ---------------- */
function guiseSmall(k){if(!S.guise.own.includes(k))return GUISE[k].get;const f=GUISE[k].fit,L=n=>Object.keys(f).filter(z=>f[z]===n).map(z=>ZONE[z]).join(' and ');
  return `Blends in: ${L(2)}. Stands out: ${L(0)}.${k==='clerk'?' Muggers keep away.':k==='trader'?' Muggers notice the coat.':''}${burnedHere(k)?` <b style="color:#b3261a">Known on ${esc(MARKETS[S.loc].short)} until day ${S.guise.burned[S.loc+':'+k]}.</b>`:''}`}
const watched=()=>scene==='city'&&TRP.some(m=>m.st==='chase'||m.see>0||(Math.hypot(P.x-m.x,P.y-m.y)<TROOP_SEE&&trooperSees(m)));
function openWardrobe(){const G=S.guise,city=scene==='city';
  openModal(`<h2 class="h">Wardrobe</h2><p class="small">${city?`You are in <b>${ZONE[zoneAt(P.x,P.y)]}</b> of ${esc(MARKETS[S.loc].short)}. `:''}From Heat ${HEAT_STREET}, Tithe troopers walk the streets. The right clothes in the right place let you pass much closer.</p>
  <div class="wd"><div class="wc${G.on===null?' on':''}"><div class="wn">Nova's own jacket</div><p class="small">Everybody knows it.</p><button data-w="" ${G.on===null?'disabled':''}>${G.on===null?'Wearing':'Wear'}</button></div>
  ${Object.keys(GUISE).map(k=>{const own=G.own.includes(k),on=G.on===k;return `<div class="wc${on?' on':''}${own?'':' no'}"><img src="${OUTFIT_ART[k]}" alt="" width="77" height="140"><div class="wt"><div class="wn">${GUISE[k].t}</div><p class="small">${guiseSmall(k)}</p>${own?`<button data-w="${k}" ${on?'disabled':''}>${on?'Wearing':'Wear'}</button>${city?` <span class="small">Here it <b>${burnedHere(k)?'is known':FIT[GUISE[k].fit[zoneAt(P.x,P.y)]]}</b></span>`:''}`:''}</div></div>`}).join('')}</div>
  <div class="row"><button data-close>Close</button></div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{if(watched()){sfx('alarm');toast('Not with a trooper watching');return}
    G.on=b.dataset.w||null;if(G.on)outfitSprites(G.on);sfx('open');save(true);reopen(openWardrobe)})}
const gotGuise=(k,line)=>{S.guise.own.push(k);sfx('discover');save(true);openModal(`<h2 class="h">New disguise: ${GUISE[k].t}</h2><div class="gim"><img src="${OUTFIT_ART[k]}" alt="" width="77" height="140"><div class="bubble">${line}</div></div><p>${guiseSmall(k)}</p><div class="row"><button class="pri" id="gwN">Put it on</button><button data-close>Later</button></div>`);$('gwN').onclick=()=>reopen(openWardrobe)};
const outfitterRows=()=>['docker','trader'].map(k=>`<tr><td><b>Disguise: ${GUISE[k].t.toLowerCase()}</b><br><span class="small">${guiseSmall(k).replace(GUISE[k].get,'')||`For walking past Tithe troopers in ${Object.keys(ZONE).filter(z=>GUISE[k].fit[z]===2).map(z=>ZONE[z]).join(' and ')}.`}</span></td><td>${S.guise.own.includes(k)?'Yes':'No'}</td><td><button data-g="${k}" ${S.guise.own.includes(k)||S.credits<GUISE[k].cost?'disabled':''}>${GUISE[k].cost} cr</button></td></tr>`).join('');
const wireOutfitter=()=>$('mp').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const k=b.dataset.g;S.credits-=GUISE[k].cost;reopen(()=>gotGuise(k,'"No refunds. And I never saw you."'))});
// a kitchen gives the local clothes to a friend, once
function kitchenGift(){if(S.guise.own.includes('local')||S.folk<10)return false;gotGuise('local','"You keep turning up with crates and no coat worth the name. Here. Half the street sewed a square."');return true}
const hotelTrunk=()=>S.guise.own.includes('clerk')?'':`<div class="bubble small">A trunk by the desk has a Tithe stamp on it. "A clerk left without paying," says the manager. "Settle the bill for ${GUISE.clerk.cost} credits and it is yours."</div><div class="row"><button id="hoT" ${S.credits<GUISE.clerk.cost?'disabled':''}>Settle the bill (${GUISE.clerk.cost} cr)</button></div>`;
const wireHotel=()=>{if($('hoT'))$('hoT').onclick=()=>{S.credits-=GUISE.clerk.cost;reopen(()=>gotGuise('clerk','One grey uniform, pressed. One cap. One rubber stamp, slightly chewed.'))}};
// inside the Tithe Office the uniform is worth more than money
const asClerk=()=>S.guise.on==='clerk'&&!burnedHere('clerk');
const fileReady=()=>asClerk()&&S.heat>0&&(S.guise.file[S.loc]||0)<=S.day;
const titheFile=()=>asClerk()?`<div class="bubble small">Nobody looks up. To this office you are just another cap.</div><div class="row"><button class="teal" id="tiF" ${fileReady()?'':'disabled'}>${S.heat<=0?'Your file is empty':fileReady()?'Lose your own file (Heat -15)':`Your file is still lost (try again on day ${S.guise.file[S.loc]})`}</button></div>`:'';
const wireTithe=()=>{if($('tiF'))$('tiF').onclick=()=>{S.heat=clamp(S.heat-15,0,100);S.guise.file[S.loc]=S.day+4;sfx('reward');save(true);toast('Filed under "Miscellaneous, Damp". Heat -15');reopen(openTithe)}};
function heatNote(){if(S.guise.seen||S.heat<HEAT_STREET||scene==='brass')return false;S.guise.seen=true;save(true);sfx('alarm');
  openModal(`<h2 class="h">The heat is on</h2>${gimbal('worried','"Nova, there are troopers walking the streets, and they are looking for that jacket of yours. Keep out of the light in front of them, or dress like somebody else."')}
  <p>The shape on the ground is how far a trooper can spot you. A good disguise shrinks it. Get spotted and you can pay, talk your way out if you are in disguise, or run. Going indoors ends a chase.</p>
  <div class="row"><button class="pri" id="hnW">Open the wardrobe</button><button data-close>Got it</button></div>`);$('hnW').onclick=()=>reopen(openWardrobe);return true}
const CLERK_SAY=['Paid already. Twice.','Lovely uniform. Very grey.','No crates here. Never seen a crate.','Is it tithe day again?'];
function guiseChip(){const k=S.guise.on,show=scene==='city'&&(k||S.heat>=HEAT_STREET);$('guC').style.display=show?'':'none';if(!show)return;
  const f=fitNow(k);$('guT').textContent=!k?'None':`${GUISE[k].t}: ${f<0?'known here':passHere()?'waved on':FIT[f]}`;$('guC').className='chip gu'+(f<0?'n':passHere()?2:f)}
