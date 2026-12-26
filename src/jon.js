/* ================= Big Jon: the first meeting, then crew =================
   S.jon.st: 'new' (waiting in the Starport with a crate) -> 'walk' (carrying it to the Food Cupboard beside Nova) -> 'done' (settled near the Cupboard)
   -> 'crew' (once Hollow Rock's first phase is complete and Nova asks him). Aboard, his stacking adds JON_CARGO to the hold.
   S.jon.with: true walks behind Nova in every city, false minds the ship by the landing pad. */
function addV7(o){o.jon={st:'new',met:false,x:0,y:0,joke:false,asked:false};o.schema=7;return o}
const JON_FACE=__JON_FACE__;
const JON_AT={x:575,y:640},JON_PACE=112,JON_WAIT=230,JON_GUARD=165,JON_CARGO=8,JON_EYE=1.35;
const jonAlong=()=>S.jon.st==='crew'&&S.jon.with;
const JON_SAY={
  get left(){return CREW.jon.left},
  new:['Excuse me. Red collar. Do you have a minute, and a poor opinion of paperwork?'],
  walk:['Six sacks of flour. That is about nine hundred buns, if nobody sneezes.','People step around me. I used to think it was manners.','You walk fast for a man in debt.','My mother said: lift with your legs, argue with your face.','Mind the bridge. It complains, but it holds.'],
  wait:['No hurry. The flour is not going anywhere without me.'],
  crew:['Ramp is swept. Crates are square. I may have tidied your charts.','Nobody has touched the ship. One man looked at it. We talked.','Eight more crates fit if you turn the first one sideways. Nobody ever turns the first one.'],
  done:['Mother Ansel has me on shelves. I can reach the top one. I am very popular.','Still thinking about that ship of yours. I think slowly. It saves doing it twice.','Trouble finds you? Stand here a while. It usually changes its mind.']};
const JON_HELLO={hollow:'Home. It smells of bread. That was us.',moss:'The houses have legs. Sensible.',rime:'I am told this is the warm season. By whom, I would like to know.',cinder:'I worked a foundry once. I left it cleaner than this.',vesper:'Everything is lit up and nobody is reading.',halfway:'The floor is turning. I will stand still and let it.'};
const jonNPC=()=>NPC.find(n=>n.who==='big_jon');
// he is in Hollow Rock until he joins, and wherever the ship is after that
function jonHere(){const n=jonNPC(),want=CUR==='hollow'||S.jon.st==='crew';if(want&&!n)NPC.push(makeJon());else if(!want&&n)NPC=NPC.filter(o=>o!==n)}
const makeJon=()=>({img:null,who:'big_jon',far:130,x:JON_AT.x,y:JON_AT.y,hx:JON_AT.x,hy:JON_AT.y,h:FOLK_META.big_jon.top*NOVA_SCALE,say:JON_SAY.new,st:'stand',t:0,wait:3,path:null,sector:2,moving:false,ph:0,idleT:0,speed:36});
function jonDrop(){const b=BLD.find(b=>b.id==='food'),f=nearestFree(b.door.x+118,b.door.y+34);return{x:f[0]*CELL+5,y:f[1]*CELL+5}}
// a new game or a loaded save puts him where that story left him
function jonSettle(n){n.forS=S;const j=S.jon,at=j.st==='crew'?(j.with?{x:P.x-34,y:P.y+4}:jonPost()):j.st==='done'||j.st==='left'?jonDrop():j.st==='walk'&&j.x?j:JON_AT,f=nearestFree(at.x,at.y);
  n.x=n.hx=f[0]*CELL+5;n.y=n.hy=f[1]*CELL+5;n.path=null;n.st='stand';n.t=0;n.moving=false;n.say=JON_SAY[j.st];n.i=null;n.near=false;n.hush=0;n.trail=[];if(j.st==='crew')folkFace(n,P.x,P.y+40)}
const jonPost=()=>padPost(1);
// a spot beside the landing pad, on the side asked for if possible, that no tree or roof hides
function padPost(side,not=[]){const d=BLD[0].door,free=(x,y)=>{const f=nearestFree(x,y);return f&&{x:f[0]*CELL+5,y:f[1]*CELL+5}};let first=null;
  for(const [dx,dy] of [[118,30],[96,46],[140,20],[84,64],[160,50],[74,10],[190,30],[60,90],[-160,60],[170,80],[-60,120],[230,40],[110,130],[40,140],[170,140],[240,110],[-140,130],[280,70],[90,190],[200,190]]){const q=free(d.x+side*dx,d.y+dy);if(!q||not.some(o=>Math.hypot(o.x-q.x,o.y-q.y)<54))continue;first=first||q;if(!folkHid(q.x,q.y)&&Math.hypot(q.x-d.x,q.y-d.y)>50)return q}return first||d}
/* Nobody robs a man who is standing next to Big Jon. */
function jonGuard(n){for(const m of MUG)if((m.st==='notice'||m.st==='chase'||m.st==='walk')&&Math.hypot(m.x-n.x,m.y-n.y)<JON_GUARD&&Math.hypot(P.x-n.x,P.y-n.y)<JON_GUARD){
    if(m.st!=='walk'){n.say=['Evening.'];n.i=0;n.hush=3}m.st='flee';m.t=0}}
// returns true when it has moved him this step; otherwise he behaves like any other townsperson
function stepJon(n,dt){if(n.forS!==S)jonSettle(n);jonGuard(n);const j=S.jon,d=Math.hypot(P.x-n.x,P.y-n.y);
  if(n.hush>0){n.hush-=dt;if(n.hush<=0){n.say=JON_SAY[j.st];n.i=0}}
  n.mute=jonAlong()&&!(n.hush>0);
  if(j.st==='crew')return j.with?jonFollow(n,dt):false;
  if(j.st!=='walk')return false;
  const g=jonDrop();
  if(Math.hypot(n.x-g.x,n.y-g.y)<6){n.moving=false;n.idleT+=dt;folkFace(n,P.x,P.y);if(d<150&&!(wig&&wig.live)&&!modalOpen())jonArrive(n);return true}
  if(d>JON_WAIT)n.lag=true;else if(d<150)n.lag=false;
  if(n.lag){if(n.say!==JON_SAY.wait){n.say=JON_SAY.wait;n.i=0}n.moving=false;n.idleT+=dt;folkFace(n,P.x,P.y);return true}
  if(n.say===JON_SAY.wait){n.say=JON_SAY.walk;n.i=0}
  n.talkT=(n.talkT||0)+dt;if(n.talkT>7){n.talkT=0;n.i=((n.i??0)+1)%n.say.length}
  if(!n.path||!n.path.length){n.path=findPath(n.x,n.y,g.x,g.y);if(!n.path||!n.path.length){n.x=g.x;n.y=g.y;return true}}
  let s=JON_PACE*dt;n.moving=true;n.ph+=s/(STRIDE_M*FOLK_META.big_jon.leg/.86*SPR_META.ppu*NOVA_SCALE*1.25);
  while(s>0&&n.path.length){const q=n.path[0],dx=q.x-n.x,dy=q.y-n.y,l=Math.hypot(dx,dy);if(l>.5)n.sector=((Math.round(Math.atan2(dy,dx)/(Math.PI/4))%8)+8)%8;
    if(l<=s){n.x=q.x;n.y=q.y;s-=l;n.path.shift()}else{n.x+=dx/l*s;n.y+=dy/l*s;s=0}}
  j.x=Math.round(n.x);j.y=Math.round(n.y);return true}
/* Walking with Nova: he steps where Nova stepped, a couple of paces behind, so he never needs a path of his own. */
const JON_NEAR=58,JON_START=80;
const jonFollow=(n,dt)=>followNova(n,dt,JON_NEAR,jonSettle,JON_HELLO);
function followNova(n,dt,near,settle,hello){const start=near+JON_START-JON_NEAR;let TRAIL=n.trail||(n.trail=[]);const e=TRAIL[TRAIL.length-1]||n;
  if(Math.hypot(P.x-e.x,P.y-e.y)>90||Math.hypot(P.x-n.x,P.y-n.y)>420){settle(n);TRAIL=n.trail}   // Nova has just landed or loaded in
  const key=CUR+S.day;if(n.hello!==key){n.hello=key;n.say=[hello[CUR]];n.i=0;n.near=true;n.hush=5;n.mute=false}
  const l=TRAIL[TRAIL.length-1]||n;if(Math.hypot(P.x-l.x,P.y-l.y)>10)TRAIL.push({x:P.x,y:P.y});
  let L=0,q=n;for(const t of TRAIL){L+=Math.hypot(t.x-q.x,t.y-q.y);q=t}L+=Math.hypot(P.x-q.x,P.y-q.y);
  if(L>start)n.going=true;else if(L<=near)n.going=false;
  if(!n.going||!TRAIL.length){n.moving=false;n.idleT+=dt;n.still=(n.still||0)+dt;if(n.still>.35&&n.still-dt<=.35)folkFace(n,P.x,P.y+30);if(n.sector>4)folkFace(n,P.x,P.y+60);return true}
  n.still=0;let s=Math.min(L-near+.5,SPEED*clamp(.75+(L-near)/110,.75,1.3)*dt),went=0;
  while(s>0&&TRAIL.length){const t=TRAIL[0],dx=t.x-n.x,dy=t.y-n.y,d=Math.hypot(dx,dy);if(d>.5)n.sector=((Math.round(Math.atan2(dy,dx)/(Math.PI/4))%8)+8)%8;
    if(d<=s){n.x=t.x;n.y=t.y;s-=d;went+=d;TRAIL.shift()}else{n.x+=dx/d*s;n.y+=dy/d*s;went+=s;s=0}}
  n.moving=true;n.hx=n.x;n.hy=n.y;n.ph+=went/(STRIDE_M*FOLK_META[n.who].leg/.86*SPR_META.ppu*NOVA_SCALE*(n.who==='big_jon'?1.25:1));return true}
// the crate rides on his back, so both arms can swing: in front of him when he walks away from us, behind him otherwise. Before the meeting it sits at his feet.
function jonCrate(x,y,k=1){cx.save();cx.translate(x,y);cx.scale(k,1);cx.lineJoin='round';cx.strokeStyle='#18181B';cx.lineWidth=2.5;cx.fillStyle='#b9803f';cx.fillRect(-15,-24,30,24);cx.fillStyle='#8a5a2a';cx.fillRect(-15,-8,30,8);
  cx.strokeRect(-15,-24,30,24);cx.lineWidth=1.5;cx.beginPath();cx.moveTo(-15,-16);cx.lineTo(15,-16);cx.moveTo(-15,-8);cx.lineTo(15,-8);cx.stroke();
  cx.fillStyle='#D93829';cx.beginPath();cx.arc(0,-12,5,0,7);cx.fill();cx.stroke();cx.restore()}
function drawJon(n){const st=S.jon.st,away=n.sector>=5,side=n.sector===0||n.sector===1?-1:n.sector===3||n.sector===4?1:0,bob=n.moving?Math.abs(Math.sin(n.ph*Math.PI*2))*-1.6:0;
  const pack=()=>jonCrate(n.x+side*(n.sector===1||n.sector===3?9:15),n.y-(n.sector===2?41:36)+bob,side&&n.sector!==1&&n.sector!==3?.62:n.sector===2?1.3:1);
  if(st==='new'&&n.forS===S){const f=n.crate||(n.crate={x:n.hx+34,y:n.hy+4});if(f.y<=n.y)jonCrate(f.x,f.y);drawFolk(n);if(f.y>n.y)jonCrate(f.x,f.y);return}
  if(st==='walk'){if(away){drawFolk(n);pack()}else{pack();drawFolk(n)}return}
  drawFolk(n)}
const jonTodo=()=>S.loc!=='hollow'?(S.jon.st==='walk'?' Big Jon is waiting on Hollow Rock with a crate of flour.':''):S.jon.st==='walk'?' Walk with Big Jon to the Food Cupboard.':S.jon.st==='new'&&S.credits>=0?' A very tall man in the Starport is asking for help.':S.jon.st==='done'&&S.colony.phase>1?' Big Jon has packed his bag. He is near the Food Cupboard.':'';
function jonSpot(){const n=jonNPC();if(!n||n.forS!==S||S.jon.st==='walk'||jonAlong()||Math.hypot(P.x-n.x,P.y-n.y)>64)return null;
  return S.jon.st==='new'?{t:S.jon.met?'Talk to Big Jon':'Talk to the tall man',go:jonMeet}:{t:'Talk to Big Jon',go:jonChat}}

/* ---- the conversations ---- */
const jonBox=(face,text)=>`<div class="gim"><img src="${JON_FACE[face]}" width="92" height="92" alt="Big Jon, ${face}"><div class="bubble">${text}</div></div>`;
function jonPage(face,text,opts,note=''){$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">${S.jon.met?'Big Jon':'A very tall man'}</h2>${jonBox(face,text)}${note?`<p>${note}</p>`:''}<div class="row">${opts.map((o,i)=>`<button data-j="${i}" ${i?'':'class="pri"'}>${o[0]}</button>`).join('')}</div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const f=opts[+b.dataset.j][1];f?f():closeModal()})}
function jonMeet(){if(S.jon.met)return jonAsk('steady',S.jon.joke?'"You came back. Is it still a joke about selling it?"':'"You came back. So did the hauler, twice. He is counting on his fingers now."');
  jonPage('steady',`${S.guise.on?'"That is a good disguise. The boots are wrong. ':'"'}This crate fell off a Tithe hauler. Six sacks of flour, right there in the road. Nobody stopped." He thinks about it. "I stopped."`,
    [['Whose flour is it?',()=>{S.jon.met=true;jonAsk('stern','"The lid says Tithe Authority. The sacks say Hollow Rock. They took it from here this morning, so I would call it a round trip. I am Jon. People put a Big in front. I never asked them to."')}],
     ['Nova, of the Merry Lark. Need a hand?',()=>{S.jon.met=true;jonAsk('laugh','"I know who you are. I heard you land. Everybody heard you land." He holds out a hand the size of a dinner plate. "Jon. People put a Big in front. I never asked them to."')}]])}
function jonAsk(face,text){jonPage(face,text,[["I'll walk with you",jonGo],...(S.jon.joke?[]:[['I could sell that for you',()=>{S.jon.joke=true;jonAsk('stern','"No." He waits. The dust settles. "I am going to decide that was a joke. I like jokes."')}]]),['Not right now',null]],
    'He wants to take it to the Food Cupboard, south across the canal. "A man my size with a Tithe crate gets asked questions. Two men with a crate are just moving house."')}
function jonGo(){const n=jonNPC();S.jon.st='walk';S.jon.x=Math.round(n.x);S.jon.y=Math.round(n.y);n.path=null;n.crate=null;n.lag=false;n.say=JON_SAY.walk;n.i=0;n.near=true;sfx('open');closeModal();toast('Big Jon shoulders the crate. Walk with him to the Food Cupboard')}
function jonArrive(n){S.jon.st='done';n.hx=n.x;n.hy=n.y;n.path=null;n.st='stand';n.t=0;n.say=JON_SAY.done;n.i=0;n.near=true;P.path=null;P.moving=false;keys.clear();
  S.folk=clamp(S.folk+4,-100,100);const hurt=S.bruised;S.bruised=false;sfx('reward');save(true);
  jonPage('laugh',`He puts the crate down the way other people put down a hat. Mother Ansel looks at the flour, then at the two of you. "Bread by tonight. Sit. Eat. That was not a question." Big Jon is already sitting.`,
    [['That ship of mine could use you',()=>{if(S.colony.phase>1)return jonAskCrew('"She has a cargo ramp and nobody to walk up it. I noticed." He looks round at the shelves. "I promised Ansel I would see these full first. Somebody has already done it. So that is my excuse gone."');S.jon.asked=true;jonBye('steady','"She has a cargo ramp and nobody to walk up it. I noticed." He chews for a while. "I promised Ansel I would see her shelves full first. Ask me again after that. I will probably have said yes by then."')}],
     ['Thank you for the company',()=>jonBye('steady','"You kept up. Most people do not try." He nods, slowly, as if signing something. "I will be here. If somebody south of the market is following you, walk this way."')]],
    `Folk Hero +4.${hurt?' A hot meal, and Nova is no longer bruised.':''}`)}
function jonBye(face,text){jonPage(face,text,[['See you, Jon',()=>{closeModal();learn('jon')}]])}
function jonChat(){if(S.jon.st==='left')return goneTalk('jon');if(S.jon.st==='crew')return jonCrewChat();
  if(S.colony.phase>1)return jonAskCrew('"Look at those shelves. I had to put a second row in front of the first." He is still smiling. There is a bag at his feet. "I said I would think about your ship. I have finished."');
  jonPage('steady',S.jon.asked?'"I am still thinking about your ship. The thinking is going well." He looks at the shelves behind him. "Fill those up and I will be done sooner."'
    :'"Quiet today. People see me and decide to be somewhere else. It is very restful." He shifts a sack with one finger. "That ship of yours. Who loads her?"',
    [...(S.jon.asked?[]:[['Nobody. Interested?',()=>{S.jon.asked=true;jonBye('laugh','"Ha! You ask like a man holding the heavy end." He thinks it over. "When these shelves are full. Then ask me again."')}]]),['See you, Jon',null]])}
function jonAskCrew(text){jonPage('laugh',text,[['There is a bunk free. It is yours',jonJoin],['Not just yet',()=>{closeModal();learn('jon')}]],`Aboard, Big Jon packs the hold properly: room for ${JON_CARGO} more cargo.`)}
function jonJoin(){S.jon.st='crew';S.jon.with=true;if(!S.crew.includes('Big Jon'))S.crew.push('Big Jon');const n=jonNPC();n.say=JON_SAY.crew;n.i=0;n.path=null;n.st='stand';n.hello=CUR+S.day;n.trail=[];if(!S.codex.includes('jon'))S.codex.push('jon');sfx('discover');save(true);
  jonPage('laugh',`"Good." He picks up the bag. It is a very small bag. Mother Ansel gives him a loaf for the road, then a second one, then stops counting. "Do you want me beside you, or minding the ship?"`,JON_JOBS(),`Big Jon joins the Merry Lark. The hold now carries ${cargoMax()}. ${JON_TERMS}`)}
const JON_JOBS=()=>[['Walk with me',()=>jonSet(true)],['Mind the ship',()=>jonSet(false)]];
const JON_TERMS='Beside Nova, he keeps muggers away, but Tithe troopers notice the pair from further off. Minding the ship, he waits by the landing pad.';
function jonSet(on){const n=jonNPC(),was=S.jon.with;S.jon.with=on;if(n){n.trail=[];n.path=null;n.st='stand';n.t=0;if(on){n.mute=true;if(Math.hypot(P.x-n.x,P.y-n.y)>300)n.forS=null}
    else{const at=jonPost(),f=nearestFree(at.x,at.y);n.hx=f[0]*CELL+5;n.hy=f[1]*CELL+5;n.say=JON_SAY.crew;n.i=0;n.path=findPath(n.x,n.y,n.hx,n.hy);if(n.path&&n.path.length)n.st='walk'}}
  closeModal();toast(on?'Big Jon walks with Nova':'Big Jon is minding the ship')}
function jonCrewChat(){const i=(S.day+S.jon.with)%3;
  jonPage(i===1?'laugh':'steady',grump('jon')||['"Everything is stowed. If something rattles, it is meant to." He pats the hull the way you would pat a horse.','"I taught Gimbal to stack. He taught me to hum. The stacking went better."','"Bunk is a bit short. I sleep in it diagonally. It is like being a very good argument."'][i],
    [...(S.jon.with?[['Mind the ship today',()=>jonSet(false)]]:[['Walk with me',()=>jonSet(true)]]),['As you were',null]],JON_TERMS)}
