/* ================= Lady Maren: a crooked star chart, then navigator and engineer =================
   S.maren.st: 'new' (at the landing beacon on Rimefall) -> 'done' (chart lined up, offer waiting) -> 'crew'.
   Aboard she plots a lane for every hop (LANES), makes ship parts last longer, and knows the patrol codes. She minds the ship. */
function addV11(o){o.maren={st:'new',met:false,turns:0,told:null};o.schema=11;return o}
const badMaren=m=>!m||!['new','done','crew','left'].includes(m.st)||typeof m.turns!=='number'||![null,'all','few'].includes(m.told);
const MAREN_FACE=__MAREN_FACE__;
const MAREN_AT={x:1176,y:1034},MAREN_FUEL=4,MAREN_WEAR=3;
const MAREN_SAY={
  get left(){return CREW.maren.left},
  new:['The stars are where I left them. The chart is not.','Do not lean on the beacon. It is leaning enough.'],
  done:['The beacon is right again. Ships will land where they meant to, for once.','I have been listening to your engine. We should talk.'],
  crew:['I retightened everything you tightened.','Your compass was upside down. You were compensating very well.','There is a list. It has sections.']};
const marenNPC=()=>NPC.find(n=>n.who==='lady_maren'),marenAboard=()=>!!S&&S.maren.st==='crew';
const makeMaren=()=>({img:null,who:'lady_maren',far:60,x:MAREN_AT.x,y:MAREN_AT.y,hx:MAREN_AT.x,hy:MAREN_AT.y,h:FOLK_META.lady_maren.top*NOVA_SCALE,say:MAREN_SAY.new,st:'stand',t:0,wait:4,path:null,sector:2,moving:false,ph:0,idleT:0,speed:42});
function marenHere(){const n=marenNPC(),want=CUR==='rime'||marenAboard();if(want&&!n)NPC.push(makeMaren());else if(!want&&n)NPC=NPC.filter(o=>o!==n)}
const marenPost=()=>{const a=padPost(1),b=padPost(-1),c=padPost(1,[a,b]),d=padPost(-1,[a,b,c]);return padPost(1,[a,b,c,d])};
function marenSettle(n){n.forS=S;const at=marenAboard()?marenPost():MAREN_AT,f=nearestFree(at.x,at.y);n.x=n.hx=f[0]*CELL+5;n.y=n.hy=f[1]*CELL+5;n.path=null;n.st='stand';n.t=0;n.moving=false;n.say=MAREN_SAY[S.maren.st];n.i=null;n.near=false}
const marenTodo=()=>S.maren.st==='crew'||S.maren.st==='left'?'':S.loc==='rime'?(S.maren.st==='new'?' Somebody with a wrench is glaring at the landing beacon, just east of the landing field.':' Lady Maren is waiting by the landing beacon.'):S.maren.st==='new'&&zevAboard()?' Zev knows a navigator on Rimefall who is arguing with the sky.':'';
function marenSpot(){const n=marenNPC();return!n||n.forS!==S||Math.hypot(P.x-n.x,P.y-n.y)>64?null:{t:S.maren.met?'Talk to Lady Maren':'Talk to the woman with the wrench',go:marenTalk}}

/* ---- the beacon she is mending ---- */
const beaconAt=()=>beaconAt.at||(beaconAt.at=(f=>({x:f[0]*CELL+5,y:f[1]*CELL+5}))(nearestFree(MAREN_AT.x+62,MAREN_AT.y-14)));
function drawBeacon(){const q=beaconAt(),fixed=S.maren.st!=='new',t=performance.now()/1000;cx.save();cx.translate(q.x,q.y);cx.lineJoin=cx.lineCap='round';
  cx.fillStyle='rgba(24,24,27,.35)';cx.beginPath();cx.ellipse(0,1,28,8,0,0,7);cx.fill();
  for(const [w,c] of [[8,'#18181B'],[4,'#b98a2c']]){cx.lineWidth=w;cx.strokeStyle=c;cx.beginPath();cx.moveTo(0,-46);cx.lineTo(-20,-1);cx.moveTo(0,-46);cx.lineTo(20,-1);cx.moveTo(0,-46);cx.lineTo(0,2);cx.stroke()}
  if(fixed){const g=cx.createLinearGradient(0,-70,0,-190);g.addColorStop(0,'rgba(159,243,236,.55)');g.addColorStop(1,'rgba(159,243,236,0)');cx.fillStyle=g;cx.beginPath();cx.moveTo(-12,-80);cx.lineTo(-34+Math.sin(t)*4,-190);cx.lineTo(34+Math.sin(t)*4,-190);cx.lineTo(12,-80);cx.closePath();cx.fill()}
  cx.translate(0,-70);if(!fixed)cx.rotate(.16+Math.sin(t*2.2)*.02);cx.lineWidth=2.5;cx.strokeStyle='#18181B';cx.fillStyle='#F2C14E';cx.beginPath();cx.arc(0,0,27,0,7);cx.fill();cx.stroke();
  cx.fillStyle='#1c1840';cx.beginPath();cx.arc(0,0,22,0,7);cx.fill();cx.stroke();cx.save();cx.beginPath();cx.arc(0,0,21,0,7);cx.clip();chartDisc(cx,21,fixed?[0,0,0]:[2.4,-1.1,.8],false);cx.restore();
  cx.fillStyle='#b98a2c';cx.beginPath();cx.rect(-6,25,12,7);cx.fill();cx.stroke();cx.restore()}
const marenDraw=act=>{if(CUR==='rime')act.push({base:beaconAt().y,go:drawBeacon})};

/* ---- the conversations ---- */
const LANES={open:{t:'Open lane',b:'The usual way. Whatever is out there is out there.'},quiet:{t:'Quiet lane',b:'No raiders, and half the patrols. Takes 1 more fuel.'},short:{t:'Short lane',b:'You start more than half way there, but the cutters use it too: expect a patrol.'}};
const MAREN_TERMS='She plots a lane for every hop: pick <b>Quiet</b> or <b>Short</b> on the system map. Ship parts last longer in her care, and she knows a courier code for bluffing patrols.';
function marenPage(face,text,opts,note=''){$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">${S.maren.met?'Lady Maren':'A woman with a wrench'}</h2><div class="gim"><img src="${MAREN_FACE[face]}" width="92" height="92" alt="Lady Maren, ${face}"><div class="bubble">${text}</div></div>${note?`<p>${note}</p>`:''}<div class="row">${opts.map((o,i)=>`<button data-j="${i}" ${i?'':'class="pri"'}>${o[0]}</button>`).join('')}</div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const f=opts[+b.dataset.j][1];f?f():closeModal()})}
function marenTalk(){const st=S.maren.st;if(st==='left')return goneTalk('maren');if(st==='crew')return marenCrewChat();if(st==='done')return S.maren.told?marenOffer('confident','"Your engine coughs on the third beat. I have been standing here trying not to mind."'):marenTell();
  if(S.maren.met)return marenAsk('thinking','"Good. You have steady hands. Mine are full of wrench."');
  marenPage('exasperated','"Which way did you come in? No. Which way did you think you were coming in?" She points the wrench at the beacon. "The Authority sent a new chart. Every ship that trusts it drifts three miles east. Guess who parks a cutter three miles east."',
    [['Can it be put right?',()=>marenAsk('thinking','"It was right for ninety years. They turned the glass, that is all. Three plates, one sky. I am Maren. Lady Maren, on the licence. There was a box for a title and I was in a mood."')],
     ['I thought I was just bad at landing',()=>marenAsk('confident','"You are also bad at landing. I watched. But some of it was the chart." She holds out a hand. "Maren. Lady Maren, on the licence. There was a box for a title and I was in a mood."')]])}
function marenAsk(face,text){S.maren.met=true;const z=zevAboard()&&!S.maren.turns?' She looks past Nova. "Is that Zev? Tell him the answer is still no. He will know which song."':'';
  marenPage(face,text+z,[['Line up the chart',chartGame],['Not right now',null]],'"The lines make a bird. When it is one bird and not three pieces of bird, we are done."')}
/* The chart: one drawing of the sky cut into three rings. Turning a ring drags the next one in with it, so work from the outside.
   No timer. After a while Maren pins the outer ring, then the middle one. */
const BIRD=[[[-1.05,.27],[-.62,.18],[-.2,.05],[.22,-.1],[.55,-.3],[1.05,-.44]],[[-.2,.05],[-.12,-.52],[-.4,-.98]],[[.22,-.1],[.44,.42],[.62,.86]],[[-.12,-.52],[.22,-.1]]],BIRD_STARS=[[-.62,.18],[-.2,.05],[.22,-.1],[.55,-.3],[-.12,-.52],[.44,.42]];
const RING_R=[1,.74,.42],RING_N=8;   // outer, middle, inner
const SPECKS=(()=>{const r=mulberry(1961);return Array.from({length:70},()=>[r()*2-1,r()*2-1,.5+r()*1.3])})();
function chartDisc(x,R,ang,big=true){for(let i=0;i<3;i++){x.save();x.beginPath();x.arc(0,0,R*RING_R[i],0,Math.PI*2);if(i<2){x.moveTo(R*RING_R[i+1],0);x.arc(0,0,R*RING_R[i+1],0,Math.PI*2)}x.clip('evenodd');x.fillStyle=['#2b2468','#3a2a78','#4b3390'][i];x.fillRect(-R,-R,R*2,R*2);x.rotate(ang[i]);
    if(big){x.fillStyle='rgba(250,243,224,.45)';for(const [a,b,s] of SPECKS){x.beginPath();x.arc(a*R,b*R,s,0,7);x.fill()}}
    x.lineJoin=x.lineCap='round';for(const [w,c] of big?[[9,'rgba(24,24,27,.55)'],[4,'#9ff3ec']]:[[2,'#9ff3ec']]){x.lineWidth=w;x.strokeStyle=c;for(const L of BIRD){x.beginPath();L.forEach(([a,b],k)=>x[k?'lineTo':'moveTo'](a*R,b*R));x.stroke()}}
    if(big)for(const [a,b] of BIRD_STARS){x.save();x.translate(a*R,b*R);x.beginPath();for(let k=0;k<10;k++){const u=k*Math.PI/5-Math.PI/2,v=k%2?4.5:10;x.lineTo(Math.cos(u)*v,Math.sin(u)*v)}x.closePath();x.fillStyle='#ffd84a';x.fill();x.lineWidth=2;x.strokeStyle='#18181B';x.stroke();x.restore()}
    x.restore()}}
function chartGame(){let live=true,raf=0,turns=0,won=0;const pin=[!!SET.easyWiggle,false,false],pos=[0,0,0],show=[0,0,0],end=()=>{live=false;cancelAnimationFrame(raf)};
  do{for(let i=0;i<3;i++)pos[i]=pin[i]?0:1+Math.floor(Math.random()*(RING_N-1))}while(pos.filter((p,i)=>!pin[i]&&!p).length);pos.forEach((p,i)=>show[i]=p);
  $('modal').classList.remove('on');onClose=null;const N=['Outer','Middle','Inner'];
  openModal(`<h2 class="h">One sky, three plates</h2><p id="chT" aria-live="polite">Turn the plates until the lines join up into one bird.</p><canvas id="chC" role="img" aria-label="A round star chart cut into three rings"></canvas>
  <div class="chb">${N.map((n,i)=>`<div><b>${n}</b><button data-r="${i}" data-d="-1" aria-label="${n} plate, turn left">⟲</button><button data-r="${i}" data-d="1" aria-label="${n} plate, turn right">⟳</button></div>`).join('')}</div><p class="small" id="chH">Maren: "The outer plate drags the middle one. The middle one drags the inner one. Start outside."</p><div class="row"><button data-close>Step back</button></div>`,{close:()=>{end();save(true)}});
  const c=$('chC'),d=Math.min(2,devicePixelRatio||1),w=Math.round(Math.min($('mp').clientWidth-34,300,innerHeight*.4)),R=w/2-15;c.style.cssText=`width:${w}px;height:${w}px;display:block;margin:4px auto;touch-action:manipulation`;c.width=c.height=w*d;const x=c.getContext('2d');
  const right=i=>((pos[i]%RING_N)+RING_N)%RING_N===0,btns=()=>$('mp').querySelectorAll('[data-r]').forEach(b=>b.disabled=!!won||pin[+b.dataset.r]);
  const pinIt=(i,line)=>{const was=pos[i];while(!right(i))pos[i]++;const by=pos[i]-was;if(i<2&&!pin[i+1])pos[i+1]+=by;pin[i]=true;$('chH').textContent=line;btns()};
  const check=()=>{const n=[0,1,2].filter(right).length;$('chT').textContent=n===3?'One bird.':`${n} of 3 plates in the right place.`;if(n===3&&!won){won=1;btns();sfx('discover');setTimeout(()=>{if(!live)return;end();marenWin()},900)}};
  const turn=(i,s)=>{if(!live||won||pin[i])return;pos[i]+=s;if(i<2&&!pin[i+1])pos[i+1]+=s;turns++;S.maren.turns++;sfx('tap');if(turns===18&&!pin[0])pinIt(0,'Maren has pinned the outer plate with her wrench. "That one is right. Leave it."');else if(turns===32&&!pin[1])pinIt(1,'Maren has pinned the middle plate too. "Now you cannot miss. Please do not take that as a challenge."');check()};
  chartGame.state=()=>({pos,pin,won});chartGame.turn=turn;
  $('mp').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>turn(+b.dataset.r,+b.dataset.d));
  c.onpointerdown=e=>{const r=c.getBoundingClientRect(),X=e.clientX-r.left-w/2,Y=e.clientY-r.top-w/2,q=Math.hypot(X,Y)/R;if(q<=1.05)turn(q<RING_R[2]?2:q<RING_R[1]?1:0,X<0?-1:1)};
  if(pin[0])$('chH').textContent='Maren has already pinned the outer plate. "The middle one drags the inner one. Start with the middle."';btns();check();let last=performance.now();
  const draw=now=>{if(!live)return;const dt=Math.min(.05,(now-last)/1000);last=now;for(let i=0;i<3;i++)show[i]+=(pos[i]-show[i])*(1-Math.exp(-dt*13));
    x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,w);x.translate(w/2,w/2);x.fillStyle='#18181B';x.beginPath();x.arc(0,0,R+13,0,7);x.fill();x.fillStyle=won?'#ffd84a':'#c9962f';x.beginPath();x.arc(0,0,R+10,0,7);x.fill();
    chartDisc(x,R,show.map(p=>p*Math.PI*2/RING_N));for(let i=0;i<3;i++){x.lineWidth=pin[i]?5:3;x.strokeStyle=pin[i]?'#F2C14E':'#18181B';x.beginPath();x.arc(0,0,R*RING_R[i],0,7);x.stroke()}
    x.fillStyle='#9ff3ec';x.strokeStyle='#18181B';x.lineWidth=2;for(const [a,b] of [[-1.05,.27],[1.05,-.44],[-.4,-.98],[.62,.86]]){const u=Math.atan2(b,a);x.save();x.rotate(u);x.beginPath();x.moveTo(R+1,0);x.lineTo(R+11,-6);x.lineTo(R+11,6);x.closePath();x.fill();x.stroke();x.restore()}   // where the lines leave the frame
    raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw)}
function marenWin(){if(S.maren.st!=='new')return;S.maren.st='done';const n=marenNPC();if(n){n.say=MAREN_SAY.done;n.i=0}save(true);marenTell()}
function marenTell(){marenPage('confident','The beacon stops leaning. A thin green light goes straight up. "There she is. On the old charts she is called the Lark. On theirs she is Tax District Nine." Maren wipes the glass with her sleeve. "So. Who do we tell?"',
    [['Everyone. Send it to every ship',()=>marenShare('all')],['Just the pilots we know',()=>marenShare('few')]],`Tell everyone, and the Authority will notice too. Tell a few, and they will fill Nova's tank by ${MAREN_FUEL} to say thank you.`)}
function marenShare(k){if(S.maren.told)return;S.maren.told=k;if(k==='all'){S.folk=clamp(S.folk+7,-100,100);S.heat=clamp(S.heat+5,0,100);sfx('reward')}else{S.folk=clamp(S.folk+3,-100,100);S.tank=Math.min(TANK_MAX,S.tank+MAREN_FUEL);sfx('coin')}save(true);
  marenOffer(k==='all'?'confident':'thinking',k==='all'?'She flips one switch. Somewhere above the snow, forty radios click at once. "They will send somebody to turn it back. I would rather not be standing next to it." She looks at the Merry Lark. "And somebody should do something about that engine."'
    :'"Quiet and useful. My favourite kind of anything." She folds the old chart four times and puts it in her pocket. "They will be back to turn it again, so I should be somewhere else by then. Your ship goes somewhere else quite often, I think. And somebody should do something about that engine."',k==='all'?'Folk Hero +7, Heat +5.':`Folk Hero +3, and up to ${MAREN_FUEL} fuel in the tank.`)}
function marenOffer(face,text,note=''){marenPage(face,text,[['She is all yours',marenJoin],['Not just yet',()=>{closeModal();learn('maren')}]],note)}
function marenJoin(){S.maren.st='crew';if(!S.crew.includes('Lady Maren'))S.crew.push('Lady Maren');if(!S.codex.includes('maren'))S.codex.push('maren');S.wear.next+=MAREN_WEAR;sfx('discover');save(true);const n=marenNPC(),pp=marenPost();n.hx=pp.x;n.hy=pp.y;n.say=MAREN_SAY.crew;n.i=0;n.t=0;n.speed=105;n.path=findPath(n.x,n.y,pp.x,pp.y);n.st=n.path&&n.path.length?'walk':'stand';hudKey='';
  const all=['Big Jon','Brother Benny','Will','Zev','Lady Maren'].every(k=>S.crew.includes(k));
  marenPage('exasperated','"Nobody is ever all mine. That is a ship. You look after her and she lets you stay." She is already walking. "Third panel on the left is on backwards. I could see it from here."',[['Welcome aboard, Maren',null]],`Lady Maren joins the Merry Lark. ${MAREN_TERMS}${all?' <b>That is all six bunks. The Merry Lark has her full crew.</b>':''}`)}
function marenCrewChat(){const L=['"I fixed the rattle. Then I missed the rattle, so I put a smaller one back."','"Gimbal and I have divided the ship. He has everything that beeps."','"There are two kinds of fuel gauge. Yours is the optimistic kind."',...(zevAboard()?['"Zev wrote me a song. It is about valves. It is, annoyingly, correct."']:[]),...(bennyAboard()?['"Benny hangs his spoons by size. Finally, somebody I can talk to."']:[])];
  marenPage(['confident','thinking'][S.day%2],grump('maren')||L[S.day%L.length],[['As you were',null]],MAREN_TERMS)}

/* ---- lanes: chosen on the system map, for one hop ---- */
let LANE='open';
const laneRow=()=>marenAboard()?`<div class="lanes" role="group" aria-label="Maren's lanes">${Object.entries(LANES).map(([k,l])=>`<button data-lane="${k}" aria-pressed="${LANE===k}"><b>${l.t}</b><span>${l.b}</span></button>`).join('')}</div>`:'';
const wireLanes=()=>$('mp').querySelectorAll('[data-lane]').forEach(b=>b.onclick=()=>{LANE=b.dataset.lane;sfx('tap');reopen(openSysMap)});
const laneFuel=()=>LANE==='quiet'&&marenAboard()?1:0;
// chance of a patrol and of raiders on this hop
const laneOdds=(patrol,raider)=>!marenAboard()||LANE==='open'?[patrol,raider]:LANE==='quiet'?[patrol/2,0]:[1,raider];
function laneStart(a,b){if(!marenAboard()||LANE!=='short')return;let x=a.x+(b.x-a.x)*.55,y=a.y+(b.y-a.y)*.55;const r=Math.hypot(x,y);if(r<540){const u=r>1?Math.atan2(y,x):Math.atan2(b.x-a.x,-(b.y-a.y));x=Math.cos(u)*540;y=Math.sin(u)*540}F.x=x;F.y=y;F.ang=Math.atan2(b.y-y,b.x-x)}
const bluffOdds=()=>marenAboard()?(S.ship.comms>=2?.9:.7):.6;
