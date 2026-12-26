/* ================= Brother Benny: the soup boiler, then crew =================
   S.benny.st: 'new' (outside the Soup Hall in Cindergate, boiler whistling) -> 'done' (boiler calmed; he wants BENNY_ASK Parts so somebody else can run it) -> 'crew'.
   Aboard he cooks (every landing mends a bruise and a little hull) and can make a worn part from BENNY_SPARE Parts. */
function addV8(o){o.benny={st:'new',met:false,burst:0};o.schema=8;return o}
const BENNY_FACE=__BENNY_FACE__;
const BENNY_AT={x:318,y:2634},BENNY_ASK=2,BENNY_SPARE=3,BENNY_HULL=8;
const BENNY_SAY={
  get left(){return CREW.benny.left},
  new:['Stand clear of the whistle! No, the other whistle!','Can anyone hold a wheel and a conversation at the same time?'],
  done:['One note. Hear it? That is the sound of soup behaving.','Two Parts and she would run for anyone. Even for a man with no patience.'],
  crew:['Mind the step, mind the pan, and wipe your boots.','There is always a bowl left. That is not luck. That is arithmetic.','I found four spoons in the engine. I did not ask.']};
const bennyNPC=()=>NPC.find(n=>n.who==='brother_benny'),bennyAboard=()=>S.benny.st==='crew';
const makeBenny=()=>({img:null,who:'brother_benny',far:90,x:BENNY_AT.x,y:BENNY_AT.y,hx:BENNY_AT.x,hy:BENNY_AT.y,h:FOLK_META.brother_benny.top*NOVA_SCALE,say:BENNY_SAY.new,st:'stand',t:0,wait:4,path:null,sector:2,moving:false,ph:0,idleT:0,speed:30});
// Cindergate until he joins, then wherever the ship is
function bennyHere(){const n=bennyNPC(),want=CUR==='cinder'||bennyAboard();if(want&&!n)NPC.push(makeBenny());else if(!want&&n)NPC=NPC.filter(o=>o!==n)}
function bennySettle(n){n.forS=S;const at=bennyAboard()?padPost(-1):BENNY_AT,f=nearestFree(at.x,at.y);
  n.x=n.hx=f[0]*CELL+5;n.y=n.hy=f[1]*CELL+5;n.path=null;n.st='stand';n.t=0;n.moving=false;n.say=BENNY_SAY[S.benny.st];n.i=null;n.near=false}
const bennyTodo=()=>S.benny.st==='done'?(S.loc==='cinder'||S.cargo.parts>=BENNY_ASK?` Take Brother Benny ${BENNY_ASK} Parts for the soup boiler in Cindergate.`:''):S.benny.st==='new'?(S.loc==='cinder'?' Something is whistling outside the Soup Hall.':S.jon.st==='crew'?' Big Jon knows a cook in Cindergate.':''):'';
function bennySpot(){const n=bennyNPC();return!n||n.forS!==S||Math.hypot(P.x-n.x,P.y-n.y)>64?null:{t:S.benny.met?'Talk to Brother Benny':'Help the cook',go:bennyTalk}}
/* the boiler stands where he works, and stays there when he leaves */

function drawBoiler(){const f=drawBoiler.at||(drawBoiler.at=(q=>({x:q[0]*CELL+5,y:q[1]*CELL+5}))(nearestFree(BENNY_AT.x-46,BENNY_AT.y-6))),x=f.x,y=f.y,hot=S.benny.st==='new',t=performance.now()/1000;
  cx.save();cx.translate(x+(hot?Math.sin(t*41)*.8:0),y);cx.lineJoin=cx.lineCap='round';cx.strokeStyle='#18181B';
  cx.fillStyle='rgba(24,24,27,.35)';cx.beginPath();cx.ellipse(0,0,27,8,0,0,7);cx.fill();cx.lineWidth=2.5;
  cx.fillStyle='#3b3a42';for(const s of [-1,1]){cx.beginPath();cx.rect(s*17-3,-9,6,9);cx.fill();cx.stroke()}
  cx.fillStyle='#e0702a';cx.fillRect(-10,-11,20,7);cx.strokeRect(-10,-11,20,7);
  cx.fillStyle='#b5652c';cx.beginPath();cx.moveTo(-23,-44);cx.bezierCurveTo(-30,3,30,3,23,-44);cx.closePath();cx.fill();cx.stroke();cx.fillStyle='#d98a45';cx.beginPath();cx.moveTo(-18,-42);cx.quadraticCurveTo(-19,-24,-12,-16);cx.lineTo(-7,-14);cx.quadraticCurveTo(-13,-28,-11,-42);cx.closePath();cx.fill();
  cx.fillStyle='#8c8f98';cx.beginPath();cx.ellipse(0,-45,25,8,0,0,7);cx.fill();cx.stroke();cx.fillStyle='#5f626b';cx.fillRect(-4,-62,8,14);cx.strokeRect(-4,-62,8,14);
  cx.fillStyle='#FAF3E0';cx.beginPath();cx.arc(10,-30,7,0,7);cx.fill();cx.stroke();cx.lineWidth=2;cx.strokeStyle='#D93829';const a=hot?-.5+Math.sin(t*9)*.3:-1.6;cx.beginPath();cx.moveTo(10,-30);cx.lineTo(10+Math.cos(a)*5,-30+Math.sin(a)*5);cx.stroke();
  for(let i=0;i<(hot?6:2);i++){const u=(t*(hot?.7:.35)+i/(hot?6:2))%1;cx.fillStyle=`rgba(250,243,224,${(1-u)*(hot?.7:.4)})`;cx.beginPath();cx.arc(Math.sin(i*2.4+u*3)*12*u,-64-u*46,4+u*(hot?13:8),0,7);cx.fill()}
  cx.restore()}
const boilerBase=()=>BENNY_AT.y-6;

/* ---- the conversations ---- */
const BENNY_TERMS=`His cooking mends bruises and ${BENNY_HULL}% of the hull on every landing. When a ship part wears out, he can make a new one from ${BENNY_SPARE} Parts instead of a search.`;
function bennyPage(face,text,opts,note=''){$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">${S.benny.met?'Brother Benny':'A cook in a cloud of steam'}</h2><div class="gim"><img src="${BENNY_FACE[face]}" width="92" height="92" alt="Brother Benny, ${face}"><div class="bubble">${text}</div></div>${note?`<p>${note}</p>`:''}<div class="row">${opts.map((o,i)=>`<button data-j="${i}" ${i?'':'class="pri"'} ${o[2]?'disabled':''}>${o[0]}</button>`).join('')}</div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const f=opts[+b.dataset.j][1];f?f():closeModal()})}
function bennyTalk(){const st=S.benny.st;if(st==='left')return goneTalk('benny');if(st==='crew')return bennyCrewChat();if(st==='done')return bennyWants();
  if(S.benny.met)return bennyWheel('frown','"Back? Good. She has learned a third note."');
  bennyPage('frown','"Stand on that side. No, that side. If she goes, she goes this way." The boiler beside him is whistling two notes at once. "Four hundred bowls for tonight, and she picks today to have feelings."',
    [['What can I hold?',()=>bennyWheel('laugh','"A volunteer! Benny. Brother Benny, if you are hungry. I am nobody\'s monk and everybody\'s brother."')],
     ['Have you tried switching it off?',()=>bennyWheel('frown','"Off." He says it the way other people say rats. "She has been lit for nineteen years. If she goes cold, so does Soot Row. I am Benny. Brother Benny, if you are hungry."')]])}
function bennyWheel(face,text){S.benny.met=true;const j=jonAlong()&&!S.benny.burst?' He looks past Nova. "Jon! You still owe me a ladder."':'';
  bennyPage(face,text+j,[['Take the wheel',boilerGame],['Not right now',null]],'"Hold the wheel and she lets off steam. Let go and she builds. Not too much, not too little. Think of it as a chat."')}
// keep the needle in the teal band: hold to let steam out, let go to let it build
function boilerGame(){const easy=SET.easyWiggle,lo=easy?.34:.4,hi=easy?.76:.7,need=easy?4:6;let v=.2,got=0,hold=false,on=true,last=0,clock=0;$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">The soup boiler</h2><p>Keep the needle in the teal band until the whistle settles.</p>
  <div class="wig" style="background:#fff"><b style="position:absolute;top:0;bottom:0;left:${lo*100}%;width:${(hi-lo)*100}%;background:var(--teal)"></b><b style="position:absolute;top:0;bottom:0;right:0;width:9%;background:var(--tomato);border-radius:0 16px 16px 0"></b><i id="boN"></i></div>
  <div class="bar" role="progressbar" aria-label="Boiler settling"><i id="boP" style="width:0%"></i></div><p id="boT" aria-live="polite">She is building up. Hold the wheel to let steam out.</p>
  <div class="row"><button class="pri" id="boH" style="touch-action:none;user-select:none;-webkit-user-select:none;min-width:190px">Hold: let steam out</button>${S.benny.burst>1?'<button class="teal" id="boS">Let Benny hit it with a spoon</button>':''}<button data-close>Step back</button></div>`,{close:()=>{on=false;save(true)}});
  const h=$('boH'),set=x=>e=>{if(e.type.startsWith('key')&&e.key!==' '&&e.key!=='Enter')return;e.preventDefault();e.stopPropagation();hold=x;h.setAttribute('aria-pressed',x)};
  h.addEventListener('pointerdown',e=>{set(true)(e);try{h.setPointerCapture(e.pointerId)}catch(_){}});for(const k of ['pointerup','pointercancel','lostpointercapture','blur'])h.addEventListener(k,set(false));h.addEventListener('keydown',set(true));h.addEventListener('keyup',set(false));h.addEventListener('contextmenu',e=>e.preventDefault());
  const win=()=>{on=false;bennyWin()};if($('boS'))$('boS').onclick=win;
  const tell=t=>{if($('boT').textContent!==t)$('boT').textContent=t};
  boilerGame.step=dt=>{clock+=dt;v=clamp(v+dt*(hold?-.34:(easy?.17:.21)+Math.sin(clock*1.7)*.06),0,1);const ok=v>=lo&&v<=hi;got=clamp(got+dt*(ok?1:-.5),0,need);
    if(v>=1){S.benny.burst++;v=.15;got*=.5;sfx('alarm');tell('She blows! Soup on the ceiling. Benny scrapes it back in. "Again."')}else if(ok)tell('That is it. Hold her there.');else if(v>hi)tell('Too high! Let some steam out.');else if(clock>2.5&&v<lo-.04)tell('Too low. Let her build.');
    $('boN').style.left=v*100+'%';$('boP').style.width=got/need*100+'%';if(got>=need)win();return[v,got]};
  const tick=t=>{if(!on||!$('boN'))return;const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!boilerGame.hand)boilerGame.step(dt);requestAnimationFrame(tick)};requestAnimationFrame(tick)}
function bennyWin(){if(S.benny.st!=='new')return;S.benny.st='done';const n=bennyNPC(),hurt=S.bruised;n.say=BENNY_SAY.done;n.i=0;S.bruised=false;S.folk=clamp(S.folk+4,-100,100);sfx('reward');save(true);learn('benny');
  bennyPage('laugh','"Hear that? One note! That is a happy boiler." There is a bowl of soup in Nova\'s hands before he can say anything clever. "Eat. Then tell me what is loose on your ship. I heard you land. Something is loose."',
    [['Come and see for yourself',bennyWants],['That is very good soup',()=>bennyWants('laugh','"Of course it is. It has been on for nineteen years." He leans closer. "Does your ship have a galley? With a window?"')]],`Folk Hero +4.${hurt?' Nova is no longer bruised.':''}`)}
function bennyWants(face='gentle',text='"Do not tempt me. A galley, with a window, that goes places?" He pats the boiler. "But somebody has to stand here. She needs a new valve and a collar. With those, anyone could run her."'){
  const ok=S.cargo.parts>=BENNY_ASK;bennyPage(face,text,[...(ok?[[`Here are ${BENNY_ASK} Parts`,bennyJoin]]:[]),[ok?'Not just yet':'I will find some',null]],`Bring Benny ${BENNY_ASK} Parts and he can leave the boiler to somebody else. ${ok?`There are ${S.cargo.parts} in the hold.`:'The Commodity Exchange sells them.'}`)}
function bennyJoin(){if(S.cargo.parts<BENNY_ASK)return;S.cargo.parts-=BENNY_ASK;S.benny.st='crew';if(!S.crew.includes('Brother Benny'))S.crew.push('Brother Benny');sfx('discover');save(true);const n=bennyNPC();
  const pp=padPost(-1),at=nearestFree(pp.x,pp.y);n.hx=at[0]*CELL+5;n.hy=at[1]*CELL+5;n.say=BENNY_SAY.crew;n.i=0;n.t=0;n.speed=70;n.path=findPath(n.x,n.y,n.hx,n.hy);n.st=n.path&&n.path.length?'walk':'stand';
  bennyPage('laugh',`Both pieces are on before Nova has put the crate down. Benny gives the wheel to a girl in very large gloves. "Talk to her nicely, and never say off." He tucks the spoon back in his apron. "Galley. Do not tell me where it is. I will find it by what is wrong with the smell."${S.jon.st==='crew'?' From somewhere behind: "He still thinks I owe him a ladder."':''}`,[['Welcome aboard, Benny',null]],`Brother Benny joins the Merry Lark. ${BENNY_TERMS}`)}
const bennyCanMake=()=>bennyAboard()&&S.wear.sys&&!S.wear.found;
function bennyMake(){if(!bennyCanMake()||S.cargo.parts<BENNY_SPARE)return;S.cargo.parts-=BENNY_SPARE;S.wear.found=true;S.wear.rot=Math.floor(Math.random()*4);S.cloak.seen=true;sfx('reward');save(true);const k=S.wear.sys;
  bennyPage('laugh',`There is some hammering, and a smell of onions. "One ${PART[S.wear.part].t}. It may taste slightly of soup. Do not lick it."`,[['Fit it now',()=>reopen(()=>openBay(k))],['Later',null]],`${BENNY_SPARE} Parts used.`)}
function bennyCrewChat(){const w=bennyCanMake(),L=['"Two windows, and a stove that sulks. I have cooked in worse. I have been cooked in worse."','"Gimbal asked for a bowl. He has no mouth. I gave him a bowl. We are both happy."','"Two hundred windows on that Citadel, and not one kitchen vent. What do they eat in there? It keeps me awake."',...(S.jon.st==='crew'?['"Jon eats the way he loads a ship. Heavy things first, nothing left on the dock."']:[])];
  bennyPage(w?'frown':'gentle',w?`"I heard it go. That was the ${PART[S.wear.part].t}." He is already rolling up his sleeves. "Give me ${BENNY_SPARE} Parts and one pan you do not like."`:grump('benny')||L[S.day%L.length],[...(w?[[`Make a ${PART[S.wear.part].t} (${BENNY_SPARE} Parts)`,bennyMake,S.cargo.parts<BENNY_SPARE]]:[]),['As you were',null]],w&&S.cargo.parts<BENNY_SPARE?`The hold has ${S.cargo.parts} Parts.`:BENNY_TERMS)}
// once per landing; returns what to add to the landing message
function bennyCooks(){if(!bennyAboard())return '';const b=S.bruised,h=Math.min(BENNY_HULL,100-S.hull);S.bruised=false;S.hull+=h;return b||h?`. Benny's cooking: ${[b?'bruise gone':'',h?`hull +${h}%`:''].filter(Boolean).join(', ')}`:''}
