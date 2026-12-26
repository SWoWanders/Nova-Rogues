/* ---------------- Vesperhold on Corrow: Operation 08, Dome City. Part 1: the Drain Lines ----------------
   Governor Selwyn Dray has sealed the dome and stuck its sky at sunset (the Long Dusk), to make the city sign its Cold Vault over to the Meridian Combine.
   Will slips in through the storm drain to scout and is taken. Nova follows with up to three crew, through a top-down crawl of the Drain Lines,
   to Will's satchel, the Valve Key and a ladder up to Lamplight Hall.
   S.dome.st: 'none' -> 'heard' (the call came in, Corrow is on the map) -> 'drain' (Will is taken; the Drain Lines are open) -> 'hall' (Lamplight Hall reached: the end of part 1).
   S.dome.got: things picked up (cell, satchel, valve, cache). S.dome.fixed: drones repaired. S.dome.way: how the scavengers' barricade was passed (null: not yet).
   S.dome.will: Will is held in the Lantern Spire. S.dome.panel: the Speaking Panel's riddle is answered. S.dome.shut: the day a wrong answer closed the panel.
   Later parts (the Glass Orchard, the Pump Cathedral, the Bell Archive, the Lantern Spire, the Cold Vault) are not built. */
const DM_FACE=__DM_FACE__,DM_ART=__DM_ART__;
const DM_GOT=['cell','satchel','valve','cache'],DM_WAYS=[null,'jon','zev','paid','food','grate'];
function addV19(o){o.dome={st:'none',got:[],fixed:[],way:null,grate:false,will:false,panel:false,shut:-1,tries:0,party:[]};
  if(o.mult&&!o.mult.corrow){const r=mulberry((o.seed^0x2f6b1d3)>>>0);o.mult.corrow={};for(const g of GOODS)o.mult.corrow[g.id]=+(0.92+r()*0.16).toFixed(3)}o.schema=19;return o}
const badDome=r=>!r||!['none','heard','drain','hall'].includes(r.st)||!Array.isArray(r.got)||r.got.some(g=>!DM_GOT.includes(g))||!Array.isArray(r.fixed)||r.fixed.some(i=>!Number.isInteger(i)||i<0||i>2)||!DM_WAYS.includes(r.way)
  ||typeof r.will!=='boolean'||typeof r.panel!=='boolean'||!Number.isFinite(r.shut)||!Number.isFinite(r.tries)||!Array.isArray(r.party);
const domeOnMap=()=>!!S?.dome&&S.dome.st!=='none',domeHasWill=()=>!!S?.dome&&S.dome.will,dmGot=g=>S.dome.got.includes(g);
const DM_CREW={jon:{who:'big_jon',name:'Big Jon',on:()=>S.jon.st==='crew'},benny:{who:'brother_benny',name:'Brother Benny',on:()=>bennyAboard()},zev:{who:'zev',name:'Zev',on:()=>zevAboard()},maren:{who:'lady_maren',name:'Lady Maren',on:()=>marenAboard()}};
const dmIn=k=>!!DR&&DR.party.includes(k);
const dmBig=(title,art,text,opts,note='')=>{libPage(title,null,text,opts,note,false);$('mp').querySelector('.gim').insertAdjacentHTML('beforebegin',`<img class="rvw" src="${DM_ART[art]}" alt="" width="900" height="600">`)};
const DM_CODEX={vesperhold:{t:'Vesperhold',b:'A glass-domed harbour town on Corrow, a storm-sea world at the edge of the Tallow System. It was built on old water works and glasshouses, and it keeps a Cold Vault of stasis pods: its seed bank and its frozen founding engineers.'},
  long_dusk:{t:'The Long Dusk',b:'Governor Selwyn Dray locked the dome\'s sky panels at sunset and turned the climate engine down. Frost grows on the inside of the glass. A low broadcast tone called the Hush keeps people indoors and quiet.'},
  dray:{t:'Governor Selwyn Dray',b:'Appointed by the Meridian Combine. He will lift the seal on Vesperhold when the citizens sign their Cold Vault over to the Combine, as collateral on a debt that grows every day the city is shut.'},
  harbour_bell:{t:'The Harbour Bell',b:'Poured before the dome was raised. It rang for every birth and every burial in Vesperhold, and it has been silent since the dusk began. The Speaking Panels remember it. Its records are kept in the Bell Archive.'}};
function dmLearn(k){if(!CODEX[k])Object.assign(CODEX,{[k]:DM_CODEX[k]});learnRiver(k)}
function domeCodex(){for(const k in DM_CODEX)if(S.codex.includes(k)&&!CODEX[k])CODEX[k]=DM_CODEX[k]}
/* ---- the call: once Will is aboard, a city goes quiet ---- */
function domeCall(){const r=S?.dome;if(!r||r.st!=='none'||S.will.st!=='crew'||S.loc==='corrow')return false;r.st='heard';save(true);sfx('alarm');
  libPage('A call on the Lark\'s comms',WILL_FACE.alert,'The comms set coughs, then speaks in a voice with frost on it. "...to any ship. This is Vesperhold, on Corrow. The dome has been sealed for our own good. We are told it is for our own good." A pause. "It has been dusk here for two months." The line goes dead. Will is already at the system map. "Corrow is out past the edge of the usual lanes. Sealed means somebody has the key."',
    [['Plot a course for Corrow',()=>{closeModal();toast('Corrow is on the system map now',3400)}]],'Fly to Corrow from the Merry Lark\'s system map. Will needs to be aboard.');return true}
function domeTodo(){const r=S?.dome;if(!r)return'';const here=S.loc==='corrow';
  if(r.st==='heard')return here?' Vesperhold is sealed. Look around the landing apron.':' A call came in from Vesperhold, on Corrow: the dome is sealed. Fly there from the Merry Lark.';
  if(r.st==='drain')return here?' Will went into the storm drain and was taken. Follow his chalk through the Drain Lines.':' Will is held in Vesperhold, on Corrow. Go back through the Drain Lines.';
  return''}
/* ---- the landing apron ---- */
function domeApron(){scene='apron';showHUD(true);$('act').style.display='none';const r=S.dome;domeCodex();
  if(r.st==='heard'||r.st==='none')return dmSealed();
  if(r.st==='drain')return dmBig('Vesperhold · the landing apron','dome','The dome hums. Frost has grown another inch down the inside of the glass. The storm drain\'s grate hangs open, and a chalk arrow on the lip points in. It is Will\'s arrow.',
    [['Into the Drain Lines',dmParty],['Back to the Merry Lark',dmLark]],`${dmGot('satchel')?'You have Will\'s satchel.':'Will\'s satchel is somewhere in the drains.'} ${dmGot('valve')?'You carry the Valve Key.':''}`);
  dmBig('Vesperhold · the landing apron','dome','The storm drain is the way in and out now. Hester Wick has chalked a lamp on the grate, which means: friends this way.',
    [['Up to Lamplight Hall',dmHall],['Into the Drain Lines',dmParty],['Back to the Merry Lark',dmLark]],'The rest of Vesperhold (the Glass Orchard, the Pump Cathedral, the Bell Archive and the Lantern Spire) comes in a later build.')}
function dmLark(){$('modal').classList.remove('on');onClose=null;enter({id:'lark',open:true,name:'The Merry Lark'})}
function dmSealed(){const r=S.dome;
  dmBig('Vesperhold, on Corrow','dome','The sun sits on the sea and does not move. Behind the glass the city is blue and mostly dark. Yellow and black barriers stand across the only door, and a loudspeaker on a pole clears its throat. "Vesperhold is closed for its own protection. Your concern has been noted. Governor Dray thanks you for not knocking."',
    [['What now?',()=>libPage('Will',WILL_FACE.grin,'Will is lying flat on the wet apron, looking over the edge. "Storm drain. Big one, with a grate that does not shut properly. Cities always forget their drains." He is already climbing down. "Give me ten minutes. I will chalk the way."',
      [['Ten minutes, Will',()=>libPage('Ten minutes later',WILL_FACE.alert,'The radio clicks. "Arrow, star, three dots," Will whispers. "Dry way, three of them. Wardens, Nova. Lights coming. I am going to go up a hatch and..." There is a scuffle, a clang, and a polite voice: "You are trespassing in a public drain." Then nothing.',
        [['Go after him',()=>{r.st='drain';r.will=true;dmLearn('vesperhold');save(true);dmParty()}],['Get the crew first',()=>{r.st='drain';r.will=true;dmLearn('vesperhold');save(true);domeApron()}]],'Will is held somewhere in Vesperhold. He does not walk with the crew until he is out.')]],'',false)]])}
/* ---- who goes in ---- */
function dmParty(){const r=S.dome,ks=Object.keys(DM_CREW).filter(k=>DM_CREW[k].on()),pick=new Set(r.party.filter(k=>ks.includes(k)).slice(0,3));
  const help={jon:'lifts heavy things',benny:'mends drones in fewer steps and can wake a panel without a power cell',zev:'plays, and people stop to listen',maren:'reads the old pipe plans: a map of where you have been'};
  const draw=()=>{openModal(`<h2 class="h">Into the Drain Lines</h2><p>Up to three of the crew can come. The drains are cold: Warmth runs down, faster in water, and a steam vent fills it up again. Gimbal stays with the ship.</p>
    ${ks.length?`<div class="row">${ks.map(k=>`<button data-k="${k}" aria-pressed="${pick.has(k)}" class="${pick.has(k)?'teal':''}">${pick.has(k)?'✓ ':''}${DM_CREW[k].name}</button>`).join('')}</div><p class="small">${ks.map(k=>`<b>${DM_CREW[k].name}</b> ${help[k]}.`).join(' ')}</p>`:'<p class="small">Nobody else is aboard, so Nova goes alone.</p>'}
    <div class="row"><button class="pri" id="dmGo">Climb down (${pick.size?'Nova and '+pick.size:'Nova alone'})</button><button id="dmNo">Not yet</button></div>`,{closable:false});
    $('mp').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(pick.has(k))pick.delete(k);else if(pick.size<3)pick.add(k);else return toast('Three is the most the drains will take');draw()});
    $('dmGo').onclick=()=>{r.party=[...pick];save(true);drainStart()};$('dmNo').onclick=()=>{closeModal();domeApron()}};draw()}
/* ================= the Drain Lines: a top-down crawl =================
   # rock or brick, . floor, ~ cold water (walkable), S the outfall (the way out), V a warm steam vent, P the Speaking Panel, x the wall it opens,
   c the power cell, w Will's satchel, k the Valve Key, m a chalk mark, J the scavengers' barricade, g a loose grate, G the sluice to the Pump Cathedral, U the ladder up */
const DR_MAP=[
'##############################',
'#####....c##########~~~~~~~###',
'#####.~~~.##########~#####~###',
'#####.~~..##########~#####~###',
'######.#############g#####~###',
'#V....m.....l......w.####.~~##',
'S..........#####..V...J.....##',
'#...m......#####.#####.......#',
'####.###########.#####...k...G',
'####.###########.#####.....U.#',
'###...x########...############',
'###.P..########...############',
'###....########...############',
'##############################'];
const DR_W=30,DR_H=DR_MAP.length,DR_I=(x,y)=>y*DR_W+x,DR_D=[[0,-1],[1,0],[0,1],[-1,0]];
/* drones: a loop of tiles each walks round, back and forth */
const DR_BOTS=[{path:[[13,5],[14,5],[15,5],[16,5],[17,5],[18,5]]},{path:[[15,10],[16,10],[17,10],[17,11],[17,12],[16,12],[15,12],[15,11]],loop:1},{path:[[22,7],[23,7],[24,7],[25,7],[26,7],[27,7],[28,7],[28,8],[28,9],[27,9],[26,9],[25,9],[24,9],[23,9],[22,9],[22,8]],loop:1}];
const DR_LAMPS=[[12,5],[3,7],[25,8],[16,11]];
const DR_CHALK={'6,5':'Will\'s chalk: an arrow east, a star, three dots. Star means the dry way. Three dots means three of them, somewhere ahead.','4,7':'Will\'s chalk: a cross, and a small face with its tongue out. Not this way, unless you are curious.','20,5':'Will\'s chalk, smudged: an arrow up at the hatch above, then a scratch, as if somebody pulled his arm.'};
const DR_STEP=.26,DR_COLD=1.7,DR_WET=4.6,DR_WARM=32,DR_ZAP=22;
let DR=null;
function drLoad(){const L={solid:[],water:[],vent:[],chalk:{},item:{},start:0,exit:0,panel:0,wall6:0,junk:0,grate:0,sluice:0};
  DR_MAP.forEach((row,y)=>{for(let x=0;x<DR_W;x++){const c=row[x],i=DR_I(x,y);L.solid[i]='#PxJgG'.includes(c);L.water[i]=c==='~';if(c==='V')L.vent.push(i);
    if(c==='S')L.start=i;if(c==='U')L.exit=i;if(c==='P')L.panel=i;if(c==='x')L.wall6=i;if(c==='J')L.junk=i;if(c==='g')L.grate=i;if(c==='G')L.sluice=i;
    if(c==='m')L.chalk[i]=DR_CHALK[x+','+y];if(c==='c')L.item[i]='cell';if(c==='w')L.item[i]='satchel';if(c==='k')L.item[i]='valve'}});
  L.item[L.wall6]='cache';return L}
function drOpen(L,r){const s=[...L.solid];if(r.panel)s[L.wall6]=false;if(r.way&&r.way!=='grate')s[L.junk]=false;if(r.way==='grate'||r.grate)s[L.grate]=false;return s}
function drainStart(){closeModal();showHUD(false);$('menuBtn').style.display='block';$('act').style.display='none';P.path=null;keys.clear();hideEsc();
  const r=S.dome,L=drLoad(),party=r.party.filter(k=>DM_CREW[k]?.on()).slice(0,3);
  DR={L,solid:drOpen(L,r),p:L.start,sec:0,q:[],mv:null,t:0,walkT:0,idleT:0,warm:100,seen:new Set(),msg:'',msgT:0,zap:0,leave:0,told:new Set(),map:false,party,
    bots:DR_BOTS.map((b,i)=>({i,path:b.path.map(([x,y])=>DR_I(x,y)),loop:!!b.loop,k:0,dir:1,t:Math.random()*.5,p:DR_I(...b.path[0]),from:DR_I(...b.path[0]),ok:r.fixed.includes(i),off:false})),
    fol:party.map((k,j)=>({k,who:DM_CREW[k].who,p:L.start,from:L.start,sec:0,ph:0,idleT:j*.7}))};
  const fb=DR.bots.find(b=>b.ok);if(fb)fb.follow=true;
  for(const f of DR.fol)if(FOLK_META[f.who]&&!FOLK_IMG[f.who]){const o=FOLK_IMG[f.who]={};for(const a of ['walk','idle']){const i=new Image();i.onload=()=>fitSheet(i,a==='walk'?8:5,FOLK_META[f.who].W,FOLK_META[f.who].H).then(()=>o[a]=i);i.src=FOLK_META[f.who][a]}}
  scene='drain';drBar(true);sfx('open');drSee();
  drSay(r.tries?'Back in the Drain Lines. The cold is waiting where you left it.':party.includes('maren')?'"Old pipe plans," says Lady Maren, unrolling nothing at all. "In my head. I will draw as we go."':'It smells of rust and old rain. Somewhere ahead, water drips in threes.',5)}
const drSay=(m,t=3.6)=>{DR.msg=m;DR.msgT=t};
function drBar(on){let e=$('drb');if(!e){e=document.createElement('div');e.id='drb';e.className='tbar';e.innerHTML='<button id="drA" class="pri" style="display:none"></button><button id="drM" aria-pressed="false">Map</button><button id="drL">Leave</button>';document.body.append(e);
    $('drA').onclick=drAct;$('drM').onclick=()=>{if(DR){DR.map=!DR.map;$('drM').setAttribute('aria-pressed',DR.map)}};$('drL').onclick=()=>{if(DR&&!modalOpen()&&!DR.leave)drOut('You climb back out to the apron. Everything you found stays found.')}}
  e.style.display=on?'flex':'none';if(on)$('drM').style.display=DR?.party.includes('maren')?'':'none'}
function drOut(note){const r=S.dome;DR=null;drBar(false);save(true);domeApron();if(note)toast(note,3600)}
/* what Nova can do from where he stands */
function drNear(){const b=DR;if(!b||b.mv)return null;const L=b.L,r=S.dome,p=b.p,adj=i=>DR_D.some(([dx,dy])=>p+dx+dy*DR_W===i)&&Math.abs(i%DR_W-p%DR_W)<=1;
  const bot=b.bots.find(q=>!q.ok&&!q.off&&adj(q.p));if(bot)return{t:'Mend the drone',go:()=>drRepair(bot)};
  if(adj(L.junk)&&b.solid[L.junk])return{t:'Talk to the scavengers',go:drJunk};
  if(adj(L.junk)&&!b.solid[L.junk]&&r.way&&r.way!=='grate'||p===L.junk)return{t:'Talk to Nell Culvert',go:drNell};
  if(adj(L.grate)&&b.solid[L.grate])return{t:'Pull at the grate',go:drGrate};
  if(adj(L.panel))return{t:r.panel?'Listen to the panel':'Wake the panel',go:drPanel};
  if(adj(L.sluice))return{t:'Look at the sluice gate',go:drSluice};
  if(p===L.exit)return{t:'Climb the ladder',go:drLadder};
  if(p===L.start)return{t:'Climb out to the apron',go:()=>drOut()};
  return null}
function drAct(){if(!DR||modalOpen()||DR.leave)return;const n=drNear();if(n){keys.clear();DR.q=[];sfx('tap');n.go()}}
function drTap(x,y){const b=DR;if(!b||modalOpen()||b.leave)return;const v=drView(),X=Math.floor((x-v.x)/v.T),Y=Math.floor((y-v.y)/v.T);if(X<0||Y<0||X>=DR_W||Y>=DR_H)return;
  const i=DR_I(X,Y),at=b.mv?b.mv.to:b.p;if(i===at){const n=drNear();if(n)drAct();return}
  if(b.solid[i]){const n=drNear();if(n&&DR_D.some(([dx,dy])=>at+dx+dy*DR_W===i))drAct();else{const t=DR_D.map(([dx,dy])=>i+dx+dy*DR_W).find(j=>!b.solid[j]&&b.seen.has(j));if(t!==undefined)drPath(at,t,i)}return}
  if(!b.seen.has(i))return;drPath(at,i)}
function drPath(at,i,face){const b=DR,from=new Map([[at,-1]]),q=[at];for(let k=0;k<q.length&&!from.has(i);k++)for(const [dx,dy] of DR_D){const n=q[k]+dx+dy*DR_W;if(n>=0&&n<DR_W*DR_H&&!from.has(n)&&!b.solid[n]&&b.seen.has(n)){from.set(n,q[k]);q.push(n)}}
  if(!from.has(i))return;const o=[];for(let c=i;c!==at;c=from.get(c))o.unshift(DR_D.findIndex(([dx,dy])=>from.get(c)+dx+dy*DR_W===c));b.q=o;b.tap={i,t:0};sfx('tap')}
function drSee(){const b=DR,R=b.bots.some(q=>q.follow)?4.3:3.2,x0=b.p%DR_W,y0=b.p/DR_W|0;for(let y=Math.max(0,y0-5);y<=Math.min(DR_H-1,y0+5);y++)for(let x=Math.max(0,x0-5);x<=Math.min(DR_W-1,x0+5);x++)if(Math.hypot(x-x0,y-y0)<=R)b.seen.add(DR_I(x,y))}
function drTry(d){const b=DR,to=b.p+DR_D[d][0]+DR_D[d][1]*DR_W,x=b.p%DR_W+DR_D[d][0];b.sec=[6,0,2,4][d];if(x<0||x>=DR_W||to<0||to>=DR_W*DR_H||b.solid[to]){if(!b.bump||b.t-b.bump>.5){b.bump=b.t;sfx('tap')}return false}
  b.mv={from:b.p,to,t:0,dur:DR_STEP};let prev=b.p;for(const f of b.fol){f.from=f.p;if(f.p!==prev){f.sec=drSec(f.p,prev);f.p=prev}prev=f.from}return true}
const drSec=(a,c)=>{const d=c-a;return d===1?0:d===-1?4:d>0?2:6};
function stepDrain(dt){const b=DR;if(!b)return;b.t+=dt;b.msgT-=dt;b.idleT+=dt;b.zap=Math.max(0,b.zap-dt);if(b.tap){b.tap.t+=dt;if(b.tap.t>.35)b.tap=null}
  if(b.leave){b.leave+=dt;if(b.leave>.8){b.leave=0;drHallUp()}return}
  const L=b.L,cold=L.water[b.mv?b.mv.to:b.p]?DR_WET:DR_COLD,px=b.p%DR_W,py=b.p/DR_W|0,warmNear=L.vent.some(v=>Math.abs(v%DR_W-px)<=1&&Math.abs((v/DR_W|0)-py)<=1);
  b.warm=clamp(b.warm+(warmNear?DR_WARM:-cold*(b.party.includes('benny')&&!L.water[b.p]?.85:1))*dt,0,100);
  if(warmNear&&!b.told.has('vent')){b.told.add('vent');drSay('A steam vent. Everybody stands on it at once, which is not how vents are meant to be used. Warmth fills up.')}
  if(b.warm<=0){S.dome.tries++;save(true);keys.clear();b.q=[];sfx('lose');DR=null;drBar(false);return dmBig('Too cold','dome','Nova\'s fingers will not bend any more, and somebody\'s teeth are chattering in Morse. You climb back out of the drain and sit in the Lark\'s engine wash until you can feel your ears.',[['Warm again. Back in',drainStart],['Later',()=>{closeModal();domeApron()}]],'What you found and fixed stays found and fixed. Steam vents fill Warmth; water empties it fast.')}
  for(const q of b.bots)drBotStep(q,dt);
  for(const f of b.fol){f.idleT+=dt}
  if(!b.mv){const K=[['w','arrowup'],['d','arrowright'],['s','arrowdown'],['a','arrowleft']],h=K.findIndex(q=>q.some(c=>keys.has(c)));if(h>=0)b.q=[];const d=h>=0?h:b.q.shift();if(d!==undefined&&!drTry(d))b.q=[]}
  const m=b.mv;if(m){m.t+=dt;b.walkT+=dt;b.idleT=0;for(const f of b.fol)f.ph+=dt*1.4;if(m.t>=m.dur){b.mv=null;b.p=m.to;drSee();drArrive()}}
  drZapCheck();
  const n=drNear(),a=$('drA');if(a){const t=n?n.t:'';if(a.textContent!==t)a.textContent=t;a.style.display=n?'':'none'}}
function drBotStep(q,dt){const b=DR;if(q.off)return;if(q.follow){const f=b.fol.length?b.fol[b.fol.length-1]:null,tgt=f?f.from:b.mv?b.mv.from:b.p;q.t+=dt;if(q.t>=.3&&q.p!==tgt&&q.p!==(b.mv?b.mv.to:b.p)){q.t=0;q.from=q.p;q.p=tgt}return}
  if(q.ok)return;q.t+=dt;const T=.5;if(q.t<T)return;q.t=0;q.from=q.p;const n=q.path.length;
  if(q.loop)q.k=(q.k+1)%n;else{if(q.k+q.dir<0||q.k+q.dir>=n)q.dir=-q.dir;q.k+=q.dir}q.p=q.path[q.k]}
function drZapCheck(){const b=DR;if(b.zap>0)return;const me=b.mv?(b.mv.t/b.mv.dur>.5?b.mv.to:b.mv.from):b.p;const q=b.bots.find(q=>!q.ok&&!q.off&&q.p===me);if(!q)return;
  b.zap=1.6;b.warm=Math.max(0,b.warm-DR_ZAP);sfx('wig');b.q=[];keys.clear();const back=b.mv?b.mv.from:b.p;
  const away=DR_D.map(([dx,dy])=>me+dx+dy*DR_W).find(j=>!b.solid[j]&&j!==q.p&&j!==q.path[(q.k+1)%q.path.length]);if(b.mv)b.mv=null;b.p=me===q.p&&back!==q.p?back:away??back;drSee();
  drSay(['ZAP. The drone\'s lamp swings round and a fat blue spark jumps across. Warmth drops.','The drone is not angry, exactly. It is just very sure that Nova is a leak. ZAP.','"Get close from the side and mend it," says Nova, smoking slightly.'][S.dome.tries++%3],3)}
function drArrive(){const b=DR,L=b.L,r=S.dome,p=b.p;
  if(L.chalk[p]&&!b.told.has('c'+p)){b.told.add('c'+p);drSay(L.chalk[p],5)}
  const it=L.item[p];if(it&&!dmGot(it)){r.got.push(it);save(true);sfx('reward');
    if(it==='cell')drSay('A power cell, still humming, wedged in a drain cover. Somebody was saving it for something.',4);
    if(it==='valve')drSay('A big brass Valve Key, hung on a hook by the sluice. It fits the Pump Cathedral\'s gates. Nova takes it.',4.4);
    if(it==='cache'){S.cargo.medicine+=2;drSay('Behind the panel\'s wall: the old Civic Defence cupboard. Two crates of Medicine, labelled FOR EMERGENCIES. It counts. They go to the Lark.',5)}
    if(it==='satchel'){dmLearn('long_dusk');libPage('Will\'s satchel',WILL_FACE.sheepish,'It is under the hatch, where it fell. Chalk, a pencil, string, a very squashed sandwich, and his notebook. The last page says: "Wardens use the hatch by the pump room. It comes up behind a soup kitchen. Lamplight Hall. People there are kind. Find Hester." Underneath, smaller: "If you are reading this, I am fine. I am probably not fine."',[['Keep going',null]],'East, past the scavengers, there is a pump room and a ladder.')}}
  if(p===L.exit&&!b.told.has('u')){b.told.add('u');drSay(dmGot('satchel')?'A ladder up. Will\'s notes say it comes up behind Lamplight Hall.':'A ladder up, slick with frost.',3.4)}}
/* ---- a drone to mend: the lamp blinks a pattern on its four wires, and Nova copies it ---- */
const DR_WIRES=[['#e0473f','red'],['#f2c14e','yellow'],['#2bb5a8','teal'],['#9b6bd6','violet']];
function drRepair(q){const b=DR,n=b.party.includes('benny')?3:4,seq=b.wires=Array.from({length:n},()=>Math.random()*4|0);let at=0,show=true,miss=0;
  const draw=()=>{openModal(`<h2 class="h">A drone to mend</h2><div class="gim"><img src="${DM_ART.v_drone}" width="92" height="92" alt="" style="object-fit:contain"><div class="bubble">${show?`Its lamp blinks a pattern on the loose wires. Watch: <b id="dmSeq">…</b>`:`Now touch the wires in the same order. ${at}/${n}.`}</div></div>
    <div class="row" id="dmW">${DR_WIRES.map(([c,nm],i)=>`<button data-w="${i}" ${show?'disabled':''} style="background:${c};color:#18181B;min-width:72px">${nm}</button>`).join('')}</div>
    ${b.party.includes('benny')?'<p class="small">Brother Benny holds the casing open, so the pattern is one wire shorter.</p>':''}<div class="row">${show?'':'<button id="dmAgain">Show me again</button>'}${miss>=2?'<button id="dmOff">Just switch it off</button>':''}<button data-close>Step back</button></div>`);
    if(show){let k=0;const el=$('dmSeq'),bt=[...$('mp').querySelectorAll('[data-w]')];const tick=()=>{if(!$('dmSeq'))return;bt.forEach(x=>x.style.outline='');if(k>=seq.length*2){show=false;return draw()}if(k%2===0){const w=seq[k/2];bt[w].style.outline='5px solid #FAF3E0';el.textContent=seq.slice(0,k/2+1).map(i=>DR_WIRES[i][1]).join(', ');if(sfxOn())tone('triangle',[262,330,392,523][w],AU.ctx.currentTime,.25,.08,AU.sfx)}k++;setTimeout(tick,k%2?520:220)};setTimeout(tick,500);return}
    $('mp').querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>{const w=+x.dataset.w;if(sfxOn())tone('triangle',[262,330,392,523][w],AU.ctx.currentTime,.2,.07,AU.sfx);
      if(w===seq[at]){at++;if(at>=n){q.ok=true;S.dome.fixed=[...new Set([...S.dome.fixed,q.i])];if(!b.bots.some(z=>z.follow)){q.follow=true;q.from=q.p}feel('built');sfx('discover');save(true);closeModal();drSee();drSay(q.follow?'The drone\'s eye turns teal. It shakes itself, swivels its lamp, and falls in behind the crew. Everything ahead is brighter.':'The eye turns teal. The drone settles where it is and lights the tunnel, very proudly.',4.4)}else draw()}
      else{miss++;at=0;b.warm=Math.max(0,b.warm-8);sfx('wig');for(let i=0;i<n;i++)seq[i]=Math.random()*4|0;show=true;draw();toast('A spark. Warmth -8. It shows a new pattern',2400)}});
    if($('dmAgain'))$('dmAgain').onclick=()=>{show=true;at=0;draw()};if($('dmOff'))$('dmOff').onclick=()=>{q.off=true;closeModal();sfx('close');drSay('Nova finds the off switch, which was on the bottom, which is where off switches always are. The drone sinks to the floor and sulks.',4)}};draw()}
/* ---- the scavengers' barricade ---- */
function drJunk(){const r=S.dome,F=DM_FACE.boss,b=DR,jon=b.party.includes('jon'),zev=b.party.includes('zev');
  libPage('Nell Culvert',F,'A woman in an oilskin coat steps out from behind a bed frame, a traffic cone and most of a tram. "Nell Culvert. These are my drains. Since the dusk, the city throws away more than it used to, and I keep it. Passing costs." She looks at the crew. "Thirty credits. Or something to eat."',
    [...(jon?[['Big Jon moves the barricade',()=>{r.way='jon';drPass('Big Jon looks at the barricade the way other people look at a hedge. He lifts the tram. He puts it down a little to the left. Nell Culvert claps, twice, slowly. "Fine. That is a toll in a manner of speaking."')}]]:[]),
     ...(zev?[['Zev plays her a tune',()=>{r.way='zev';feel('fed');drPass('Zev tunes the Veyra to the drip of the drain and plays something low and slow. Three scavengers come out from behind the junk to listen. When it stops, Nell blows her nose. "My mother sang that. Go on. Go through."')}]]:[]),
     [`Pay 30 credits`,()=>{S.credits-=30;r.way='paid';sfx('coin');drPass('She bites the coin, which is a thing nobody has done to a credit chip before. "Pleasure doing business."')},S.credits<30],
     [`Give 2 Food from the hold`,()=>{S.cargo.food-=2;r.way='food';S.folk=clamp(S.folk+3,-100,100);feel('fed');sfx('reward');drPass('Two crates of Food. The scavengers fall on them like people who have been eating thrown-away dinners for two months. "You are welcome down here," says Nell, with her mouth full.')},S.cargo.food<2],
     ['Have you seen Will?',()=>libPage('Nell Culvert',F,'"Fair hair, too much chalk? The Wardens took him up the pump-room ladder. Polite about it. They are always polite." She jerks her head north. "If you are short of money, there is the old overflow. That grate up there is loose. It is a long way round, and it is all water. Cold enough to stop your heart. Or just your feet."',[['Back',drJunk]])],
     ['Not now',null]],`In the hold: ${S.cargo.food} Food. Credits: ${S.credits}.`)}
function drPass(t){const b=DR;b.solid[b.L.junk]=false;save(true);closeModal();sfx('open');drSay(t,5)}
function drNell(){const r=S.dome,F=DM_FACE.boss;libPage('Nell Culvert',F,['"The Hush is louder down here. Drains carry it. You stop hearing it after a while. That is the worrying part."','"Hester Wick at Lamplight Hall feeds anybody. Even me. Tell her Nell sent you, and she will feed you twice."','"Dray\'s Wardens keep the pump room. Mind the drone in there: it has opinions."'][r.tries%3],[['Thanks, Nell',null]])}
function drGrate(){const b=DR;libPage('A loose grate',null,'The grate is rusted on three sides and has given up on the fourth. Behind it is the old overflow, and the overflow is full of very cold water, going a long way round.',
  [['Pull it open',()=>{b.solid[b.L.grate]=false;S.dome.grate=true;save(true);closeModal();sfx('open');drSay('It comes away with a shriek that echoes for a long time. Cold air breathes out of the dark.',3.4)}],['Leave it',null]])}
/* ---- the Speaking Panel ---- */
const DR_RIDDLE=['The Harbour Bell','The Lantern Spire','The climate engine','A soup pot'];
function drPanel(){const b=DR,r=S.dome,L=b.L;
  if(r.panel)return libPage('A Speaking Panel',null,'"Thank you for listening," says the panel. "Nobody listens to the panels any more. They listen to the Hush." It clicks off, and on again. "The Harbour Bell is in the Bell Archive. Its records, I mean. The bell is in the harbour. It is a very big bell."',[['Goodnight, panel',null]]);
  if(r.shut===S.day)return libPage('A Speaking Panel',null,'The panel\'s little screen shows a closed eye. It is sulking until tomorrow.',[['Fair enough',null]]);
  const powered=dmGot('cell')||b.party.includes('benny');
  if(!powered)return libPage('A Speaking Panel',null,'An old brass civic panel, the kind that once read out tram times and lost dogs. Its screen is dark. The socket on the back is empty.',[['Look for power',null]],'It needs a power cell. There was a hum somewhere in the cold water to the north. Brother Benny could wake it without one.');
  const order=[2,0,3,1];
  libPage('A Speaking Panel',null,`${dmGot('cell')?'The power cell clicks into the back.':'Brother Benny licks two fingers, touches two wires and says a short prayer to the patron saint of fuses.'} The screen lights. "Good evening. This is a civic announcement. Answer the riddle for the emergency cupboard." A cough. "<i>I was poured before the glass was raised. I ring for births and burials. I have been silent since the dusk began.</i>"`,
    order.map(i=>[DR_RIDDLE[i],()=>{if(i===0){r.panel=true;b.solid[L.wall6]=false;dmLearn('harbour_bell');sfx('discover');save(true);closeModal();drSay('"Correct," says the panel, sounding moved. Something heavy unbolts in the wall beside it.',4)}else{r.shut=S.day;sfx('lose');save(true);closeModal();drSay('"Incorrect," says the panel. "This panel will now sulk until tomorrow."',3.6)}}]))}
function drSluice(){libPage('The sluice gate',null,dmGot('valve')?'A great rusty sluice gate, and a socket the exact shape of the Valve Key. Beyond it the water runs down to the Pump Cathedral, where the city\'s old organ is. The key fits. It turns a quarter of the way, and the whole drain groans.':'A great rusty sluice gate with a round socket in the middle, the shape of a big T-handled key. Water runs under it, down towards somewhere that hums.',
  [['Leave it for now',null]],'The Pump Cathedral comes in a later build of the game.')}
/* ---- up the ladder: Lamplight Hall ---- */
function drLadder(){const b=DR;if(!dmGot('satchel'))return libPage('The ladder',null,'It goes up to a hatch, and from the other side comes the smell of soup. Will\'s chalk arrow at the junction pointed this way too, but his satchel is still somewhere back in the drains.',[['Climb up anyway',()=>{closeModal();b.leave=.01;sfx('open')}],['Look for the satchel first',null]]);
  closeModal();b.leave=.01;sfx('open')}
function drHallUp(){DR=null;drBar(false);dmHall()}
function dmHall(){const r=S.dome,F=DM_FACE.hester,first=r.st!=='hall',crew=['Nova',...S.dome.party.map(k=>DM_CREW[k].name)].join(', ');scene='apron';
  if(!first)return dmBig('Lamplight Hall','hall','The heaters tick. Somebody is teaching a child to play cards, badly. Hester Wick waves her ladle without looking round. "Soup is on. It is always on. That is the one thing he cannot seal."',[['Talk to Hester',()=>libPage('Hester Wick',F,['"The Hush is louder tonight. You get used to it, and then you notice you have got used to it."','"Will says the Lark\'s soup is better. He is wrong, and he knows he is wrong."','"When the bell rang, we knew what time it was. Now it is always the same time. That is the cruellest thing he did."'][S.day%3],[['Back',dmHall]])],['Down to the drains',()=>{closeModal();domeApron()}]]);
  dmBig('Lamplight Hall','hall',`The hatch comes up behind a stove the size of a car. ${esc(crew)} climb out into warm air, lanterns and the smell of onions. Forty people stop eating and stare. A tall woman in a patched green coat puts her ladle down. "If you are Wardens, you are very wet ones."`,
    [['We are looking for Will',()=>libPage('Hester Wick',F,'"The fair lad with the chalk." Hester Wick nods. "Nell said. They took him to the Lantern Spire, where the Governor keeps everybody he is being polite to." She pours four bowls before anybody asks. "Sit. Eat. Then I will tell you what Dray has done to us."',
      [['What has he done?',()=>libPage('Hester Wick',F,'"He shut the dome and stopped the sky at sunset, so the climate engine runs cold and the glasshouses freeze. He plays the Hush, so nobody feels like doing anything about it. And every day it stays shut, the city owes the Combine more." She points a ladle at the floor. "Under the Spire is the Cold Vault: our seed bank, and the engineers who built this place, asleep. He wants us to sign it over. Then the sky moves again. Then nothing is ours."',
        [['How do we open the dome?',()=>libPage('Hester Wick',F,'"The seal was built to answer a song. The Founding Hymn. Every child knew it, and Dray had it scrubbed out of every record and every music box." She looks at Zev\'s chair, or at where somebody musical would sit. "Three verses survive, they say. One in the Glass Orchard. One at the Pump Cathedral. One in the Bell Archive. Find them, and somebody who can play."',
          [['And Will?',dmWill]])]])]])]])}
function dmWill(){const r=S.dome,F=DM_FACE.hester;libPage('Hester Wick',F,'"Will is a guest of the Spire, and guests do the Spire\'s laundry." She almost smiles. "Every night a cart comes down to my wash-house. Every night it goes back up with one fewer sheet than it should. Tonight, it might come down with one more guest than it should."',
  [['Get Will out in the laundry',()=>{r.will=false;r.st='hall';feel('freed');S.folk=clamp(S.folk+5,-100,100);dmLearn('dray');sfx('discover');save(true);
    libPage('Will',WILL_FACE.grin,'An hour later a laundry cart rolls into the wash-house and a pile of sheets sits up. "They gave me tea," says Will, picking a pillowcase off his head. "Polite people. Terrible locks." He sees the satchel. "You found my sandwich."',[['Back to work',()=>{closeModal();domeApron();toast('Operation 08, part 1 done: Lamplight Hall is a friend',4200)}]],
      'This is where part 1 of Vesperhold ends. The Glass Orchard, the Pump Cathedral, the Bell Archive, the Lantern Spire and the Cold Vault come in later builds.')}]])}
/* ================= drawing ================= */
const DM_IMG={};function dmImg(k){let i=DM_IMG[k];if(!i){i=DM_IMG[k]=new Image();i.src=DM_ART[k]}return i.complete&&i.naturalWidth?i:null}
function drView(){const b=DR,T=Math.round(clamp(Math.min(VW/(VW<620?7.5:11),(VH-150)/(VW<620?9:8)),40,88)),m=b.mv,u=m?Math.min(1,m.t/m.dur):0,px=(m?(m.from%DR_W)+(m.to%DR_W-m.from%DR_W)*u:b.p%DR_W)+.5,py=(m?(m.from/DR_W|0)+((m.to/DR_W|0)-(m.from/DR_W|0))*u:b.p/DR_W|0)+.5;
  const cxm=clamp(px*T,VW/2,Math.max(VW/2,DR_W*T-VW/2)),cym=clamp(py*T,VH/2-40,Math.max(VH/2-40,DR_H*T-VH/2+80));return{T,x:Math.round(VW/2-cxm),y:Math.round(VH/2-cym)}}
function renderDrain(){const b=DR;if(!b)return;const L=b.L,{T,x:X0,y:Y0}=drView(),t=b.t,at=i=>[X0+(i%DR_W)*T,Y0+(i/DR_W|0)*T],lerp=(a,c,k)=>[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k],m=b.mv,u=m?Math.min(1,m.t/m.dur):0;
  cx.setTransform(DPR,0,0,DPR,0,0);cx.fillStyle='#0b0812';cx.fillRect(0,0,VW,VH);cx.imageSmoothingEnabled=true;
  const put=(k,x,y,w,h)=>{const im=dmImg(k);if(im)cx.drawImage(im,x,y,w,h)},vis=i=>{const [x,y]=at(i);return x>-T*2&&y>-T*2&&x<VW+T&&y<VH+T*2};
  const x0=Math.max(0,Math.floor(-X0/T)-1),x1=Math.min(DR_W-1,Math.ceil((VW-X0)/T)+1),y0=Math.max(0,Math.floor(-Y0/T)-1),y1=Math.min(DR_H-1,Math.ceil((VH-Y0)/T)+1);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=DR_I(x,y),[sx,sy]=at(i),c=DR_MAP[y][x];if(b.solid[i]&&c!=='J'&&c!=='g'&&c!=='P'&&c!=='G')continue;
    put(L.water[i]?'v_water':'v_floor',sx-.5,sy-.5,T+1,T+1);if(L.water[i]){cx.fillStyle=`rgba(80,255,230,${.05+.04*Math.sin(t*2+x+y)})`;cx.fillRect(sx,sy,T,T)}
    if(c==='V')put('v_vent',sx+T*.04,sy+T*.04,T*.92,T*.92);if(c==='U')put('v_hatch',sx+T*.06,sy+T*.06,T*.88,T*.88);
    if(c==='S'){cx.fillStyle='rgba(255,150,90,.18)';cx.fillRect(sx,sy,T,T);cx.fillStyle='#FAF3E0';cx.font=`bold ${Math.round(T*.2)}px Impact,"Arial Black",sans-serif`;cx.textAlign='center';cx.fillText('OUT',sx+T/2,sy+T*.6);cx.textAlign='left'}
    if(L.chalk[i]){cx.globalAlpha=.75;put('v_chalk',sx+T*.18,sy+T*.15,T*.64,T*.7);cx.globalAlpha=1}}
  const act=[];
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=DR_I(x,y),c=DR_MAP[y][x],[sx,sy]=at(i);
    if(c==='#'||c==='x'&&b.solid[i]){const open=y+1<DR_H&&!b.solid[DR_I(x,y+1)],edge=DR_D.some(([dx,dy])=>{const j=DR_I(x+dx,y+dy);return x+dx>=0&&x+dx<DR_W&&y+dy>=0&&y+dy<DR_H&&!b.solid[j]})||open;
      if(!edge){cx.fillStyle='#120c1c';cx.fillRect(sx,sy,T+.5,T+.5);continue}
      act.push({y:sy+T*.5,go:()=>{const im=dmImg('v_wall');if(!im){cx.fillStyle='#3a2f52';cx.fillRect(sx,sy,T,T);return}if(open)cx.drawImage(im,sx-.5,sy-T*.22,T+1,T*1.22);else cx.drawImage(im,0,0,im.width,im.height*.42,sx-.5,sy-T*.22,T+1,T*.62),cx.fillStyle='#120c1c',cx.fillRect(sx,sy+T*.4,T+.5,T*.6+.5)}})}
    const it=L.item[i];if(it&&!dmGot(it)&&!b.solid[i]){const bob=Math.sin(t*3+x)*T*.03;act.push({y:sy+T*.6,go:()=>{cx.fillStyle='rgba(8,4,14,.4)';cx.beginPath();cx.ellipse(sx+T/2,sy+T*.78,T*.26,T*.08,0,0,7);cx.fill();put({cell:'v_cell',satchel:'v_satchel',valve:'v_valve',cache:'v_cell'}[it],sx+T*.22,sy+T*.08+bob,T*.56,T*.66)}})}
    if(c==='J'&&b.solid[i])act.push({y:sy+T*.8,go:()=>put('v_junk',sx-T*.2,sy-T*.45,T*1.4,T*1.25)});
    if(c==='J'&&!b.solid[i]&&S.dome.way&&S.dome.way!=='grate')act.push({y:sy+T*.2,go:()=>put('v_junk',sx-T*.1,sy-T*.95,T*.9,T*.8)});
    if(c==='g'&&b.solid[i])act.push({y:sy+T*.5,go:()=>{cx.fillStyle='#120c1c';cx.fillRect(sx,sy,T,T);cx.strokeStyle='#8a7a6a';cx.lineWidth=T*.06;for(let k=1;k<5;k++){cx.beginPath();cx.moveTo(sx+k*T/5,sy+T*.1);cx.lineTo(sx+k*T/5,sy+T*.95);cx.stroke()}}});
    if(c==='P')act.push({y:sy+T*.9,go:()=>{put('v_floor',sx-.5,sy-.5,T+1,T+1);put('v_panel',sx+T*.22,sy-T*.35,T*.56,T*1.2);if(S.dome.panel||dmGot('cell')||b.party.includes('benny')){cx.fillStyle=`rgba(120,255,220,${.25+.15*Math.sin(t*4)})`;cx.fillRect(sx+T*.38,sy+T*.25,T*.24,T*.12)}}});
    if(c==='G')act.push({y:sy+T*.9,go:()=>{put('v_floor',sx-.5,sy-.5,T+1,T+1);put('v_sluice',sx-T*.05,sy-T*.3,T*1.1,T*1.25)}})}
  // the scavenger boss stands just past her barricade
  {const [sx,sy]=at(DR_I(23,7));act.push({y:sy+T*.8,go:()=>put('v_boss',sx+T*.1,sy-T*.75,T*.8,T*1.6)})}
  for(const [x,y] of DR_LAMPS){const [sx,sy]=at(DR_I(x,y));act.push({y:sy+T*.05,go:()=>put('v_lantern',sx+T*.35,sy-T*.55,T*.3,T*.72)})}
  for(const q of b.bots){const k=q.ok||q.off?1:Math.min(1,q.t/.35),[sx,sy]=lerp(at(q.from),at(q.p),q.follow?Math.min(1,q.t/.3):k),bob=q.off?0:Math.sin(t*4+q.i)*T*.06;
    act.push({y:sy+T*.7,go:()=>{cx.fillStyle='rgba(8,4,14,.4)';cx.beginPath();cx.ellipse(sx+T/2,sy+T*.82,T*.22,T*.07,0,0,7);cx.fill();if(q.off)cx.globalAlpha=.6;put(q.ok?'v_drone_ok':'v_drone',sx+T*.15,sy-T*.38+bob+(q.off?T*.35:0),T*.7,T*.92);cx.globalAlpha=1;
      if(!q.ok&&!q.off&&Math.random()<.08){cx.strokeStyle='#9fd8ff';cx.lineWidth=2;cx.beginPath();cx.moveTo(sx+T*.5,sy);for(let j=0;j<3;j++)cx.lineTo(sx+T*(.3+Math.random()*.4),sy+T*(.1+j*.2));cx.stroke()}}})}
  const fs=T*1.16/76,[nx,ny]=m?lerp(at(m.from),at(m.to),u):at(b.p);
  b.fol.forEach((f,j)=>{const [fx,fy]=m?lerp(at(f.from),at(f.p),u):at(f.p),M=FOLK_META[f.who];if(!M)return;const mov=!!m&&f.from!==f.p;
    act.push({y:fy+T*.7-j*.01,go:()=>{cx.save();cx.translate(fx+T/2,fy+T*.8);const k=fs/NOVA_SCALE*(f.who==='big_jon'?1:1);cx.scale(k,k);drawFolk({who:f.who,x:0,y:0,moving:mov,ph:f.ph,idleT:f.idleT,sector:f.sec});cx.restore()}})});
  act.push({y:ny+T*.7+.01,go:()=>{const M=SPR_META,X=nx+T/2,Y=ny+T*.8,mov=!!m,img=novaSprite(mov?'walk':'idle');cx.fillStyle='rgba(8,4,14,.45)';cx.beginPath();cx.ellipse(X,Y,T*.24,T*.09,0,0,7);cx.fill();if(b.leave)cx.globalAlpha=clamp(1-b.leave*1.6,0,1);
    if(img)blitCell(img,mov?Math.floor(b.walkT*M.fps*1.15)%M.walkFrames:Math.floor(b.idleT*M.fps)%M.idleFrames,rowForSector(b.sec),8,M.W,M.H,X-M.pivot.x*fs,Y-M.pivot.y*fs,M.W*fs,M.H*fs);cx.globalAlpha=1;
    if(b.zap>1.2){cx.strokeStyle='#bfe8ff';cx.lineWidth=3;cx.beginPath();cx.arc(X,Y-T*.6,T*(.4+(1.6-b.zap)),0,7);cx.stroke()}}});
  act.sort((a,c)=>a.y-c.y);for(const a of act)a.go();
  // dark: what was never seen is black, what was seen is dim, and lights push the dark back
  const lights=[[nx+T/2,ny+T*.4,(b.bots.some(q=>q.follow)?4.3:3.2)*T]];for(const q of b.bots)if(q.ok&&!q.follow){const [sx,sy]=at(q.p);lights.push([sx+T/2,sy+T*.3,2.2*T])}for(const v of L.vent){const [sx,sy]=at(v);lights.push([sx+T/2,sy+T/2,1.6*T])}for(const [x,y] of DR_LAMPS){const [sx,sy]=at(DR_I(x,y));lights.push([sx+T/2,sy,2*T])}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=DR_I(x,y),[sx,sy]=at(i);if(!b.seen.has(i)){cx.fillStyle='#07040c';cx.fillRect(sx-.5,sy-T*.25,T+1,T*1.25+.5);continue}
    let l=0;for(const [lx,ly,lr] of lights){const d=Math.hypot(sx+T/2-lx,sy+T/2-ly);l=Math.max(l,clamp(1.25-d/lr,0,1))}const a=.72*(1-l);if(a>.02){cx.fillStyle=`rgba(10,6,20,${a})`;cx.fillRect(sx-.5,sy-.5,T+1,T+1)}}
  cx.save();cx.globalCompositeOperation='lighter';for(const v of L.vent){const [sx,sy]=at(v);if(!vis(v))continue;const g=cx.createRadialGradient(sx+T/2,sy+T/2,1,sx+T/2,sy+T/2,T*1.3);g.addColorStop(0,`rgba(255,140,60,${.22+.05*Math.sin(t*3)})`);g.addColorStop(1,'rgba(255,140,60,0)');cx.fillStyle=g;cx.fillRect(sx-T,sy-T,T*3,T*3)}cx.restore();
  if(b.tap){const [sx,sy]=at(b.tap.i),k=b.tap.t/.35;cx.strokeStyle=`rgba(250,243,224,${1-k})`;cx.lineWidth=2;for(let j=0;j<6;j++){const a=j*1.047+k*2,r1=T*.1+k*T*.3;cx.beginPath();cx.moveTo(sx+T/2+Math.cos(a)*r1,sy+T/2+Math.sin(a)*r1);cx.lineTo(sx+T/2+Math.cos(a)*(r1+T*.12),sy+T/2+Math.sin(a)*(r1+T*.12));cx.stroke()}}
  drHud(T);if(b.map)drMap();cx.setTransform(DPR,0,0,DPR,0,-62*DPR);moTalk(b);cx.setTransform(DPR,0,0,DPR,0,0)}
function drHud(){const b=DR,w=Math.min(220,VW*.42),x=12,y=VW<620?60:16;cx.fillStyle='rgba(24,24,27,.75)';cx.beginPath();cx.roundRect(x,y,w+16,40,8);cx.fill();cx.fillStyle='#FAF3E0';cx.font='600 13px "Trebuchet MS",sans-serif';cx.fillText('Warmth',x+8,y+16);
  cx.fillStyle='#2a2236';cx.fillRect(x+8,y+22,w,10);const k=b.warm/100;cx.fillStyle=k>.5?'#f2a23a':k>.25?'#e06a3a':'#7fb8ff';cx.fillRect(x+8,y+22,w*k,10);cx.strokeStyle='#FAF3E0';cx.lineWidth=1;cx.strokeRect(x+8,y+22,w,10);
  const got=['satchel','valve'].filter(dmGot).map(g=>({satchel:'satchel',valve:'Valve Key'}[g]));if(got.length){cx.fillStyle='#FAF3E0';cx.fillText(got.join(' · '),x+70,y+16)}}
function drMap(){const b=DR,s=Math.max(4,Math.min(9,(VW-40)/DR_W/2.2)),w=DR_W*s,h=DR_H*s,x=VW-w-14,y=VW<620?110:16;cx.fillStyle='rgba(250,243,224,.92)';cx.fillRect(x-6,y-6,w+12,h+24);cx.strokeStyle='#18181B';cx.lineWidth=2;cx.strokeRect(x-6,y-6,w+12,h+24);
  for(const i of b.seen){const X=i%DR_W,Y=i/DR_W|0,c=DR_MAP[Y][X];if(b.solid[i]&&c==='#')continue;cx.fillStyle=b.L.water[i]?'#7cc7c0':c==='V'?'#f2a23a':c==='U'?'#2b7f86':c==='S'?'#e06a3a':b.solid[i]?'#8a7a6a':'#c9bfb0';cx.fillRect(x+X*s,y+Y*s,s-.5,s-.5)}
  cx.fillStyle='#b3261a';cx.beginPath();cx.arc(x+(b.p%DR_W+.5)*s,y+((b.p/DR_W|0)+.5)*s,s*.6,0,7);cx.fill();cx.fillStyle='#18181B';cx.font='italic 11px "Trebuchet MS",sans-serif';cx.fillText('Lady Maren\'s map',x,y+h+13)}
function drawApronBG(){const im=dmImg('dome');if(im)coverImg(cx,im,VW,VH);else{cx.fillStyle='#2a1838';cx.fillRect(0,0,VW,VH)}}
