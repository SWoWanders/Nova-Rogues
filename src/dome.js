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
function addV20(o){if(o.dome)o.dome.orch={st:'none',lamps:[false,false,false],seed:0,card:false,tune:false,fruit:false,caught:0};o.schema=20;return o}
function addV21(o){if(o.dome)o.dome.pump={st:'none',valves:[false,false,false],fixed:[],tune:false,parts:false};o.schema=21;return o}
function addV22(o){if(o.dome){o.dome.arch={st:'none',door:false,sw:[false,false,false],cab:[],tune:false,brann:null};o.dome.end=null}o.schema=22;return o}
const badArch=o=>!o||!['none','in','verse','done'].includes(o.st)||typeof o.door!=='boolean'||!Array.isArray(o.sw)||o.sw.length!==3||o.sw.some(v=>typeof v!=='boolean')||!Array.isArray(o.cab)||o.cab.some(c=>!'abcdef'.includes(c)||c.length!==1)||typeof o.tune!=='boolean'||![null,'ally','foe'].includes(o.brann);
const badPump=o=>!o||!['none','open','done'].includes(o.st)||!Array.isArray(o.valves)||o.valves.length!==3||o.valves.some(v=>typeof v!=='boolean')||!Array.isArray(o.fixed)||o.fixed.some(i=>!Number.isInteger(i)||i<0||i>1)||typeof o.tune!=='boolean'||typeof o.parts!=='boolean';
const badOrch=o=>!o||!['none','told','done'].includes(o.st)||!Array.isArray(o.lamps)||o.lamps.length!==3||o.lamps.some(v=>typeof v!=='boolean')||![0,1,2].includes(o.seed)
  ||typeof o.card!=='boolean'||typeof o.tune!=='boolean'||typeof o.fruit!=='boolean'||!Number.isFinite(o.caught);
const badDome=r=>!r||badOrch(r.orch)||badPump(r.pump)||badArch(r.arch)||![null,'founders','city'].includes(r.end)||!['none','heard','drain','hall','free'].includes(r.st)||!Array.isArray(r.got)||r.got.some(g=>!DM_GOT.includes(g))||!Array.isArray(r.fixed)||r.fixed.some(i=>!Number.isInteger(i)||i<0||i>2)||!DM_WAYS.includes(r.way)
  ||typeof r.will!=='boolean'||typeof r.panel!=='boolean'||!Number.isFinite(r.shut)||!Number.isFinite(r.tries)||!Array.isArray(r.party);
const domeOnMap=()=>!!S?.dome&&S.dome.st!=='none',domeHasWill=()=>!!S?.dome&&S.dome.will,dmGot=g=>S.dome.got.includes(g);
const DM_CREW={will:{who:'will',name:'Will',on:()=>willAboard()},jon:{who:'big_jon',name:'Big Jon',on:()=>S.jon.st==='crew'},benny:{who:'brother_benny',name:'Brother Benny',on:()=>bennyAboard()},zev:{who:'zev',name:'Zev',on:()=>zevAboard()},maren:{who:'lady_maren',name:'Lady Maren',on:()=>marenAboard()}};
const dmIn=k=>!!DR&&DR.party.includes(k);
const dmBig=(title,art,text,opts,note='')=>{libPage(title,null,text,opts,note,false);$('mp').querySelector('.gim').insertAdjacentHTML('beforebegin',`<img class="rvw" src="${DM_ART[art]}" alt="" width="900" height="600">`)};
const DM_CODEX={vesperhold:{t:'Vesperhold',b:'A glass-domed harbour town on Corrow, a storm-sea world at the edge of the Tallow System. It was built on old water works and glasshouses, and it keeps a Cold Vault of stasis pods: its seed bank and its frozen founding engineers.'},
  long_dusk:{t:'The Long Dusk',b:'Governor Selwyn Dray locked the dome\'s sky panels at sunset and turned the climate engine down. Frost grows on the inside of the glass. A low broadcast tone called the Hush keeps people indoors and quiet.'},
  dray:{t:'Governor Selwyn Dray',b:'Appointed by the Meridian Combine. He will lift the seal on Vesperhold when the citizens sign their Cold Vault over to the Combine, as collateral on a debt that grows every day the city is shut.'},
  harbour_bell:{t:'The Harbour Bell',b:'Poured before the dome was raised. It rang for every birth and every burial in Vesperhold, and it has been silent since the dusk began. The Speaking Panels remember it. Its records are kept in the Bell Archive.'}};
function dmLearn(k){if(!CODEX[k])Object.assign(CODEX,{[k]:DM_CODEX[k]});learnRiver(k)}
function domeCodex(){for(const k in DM_CODEX)if(S.codex.includes(k)&&!CODEX[k])CODEX[k]=DM_CODEX[k]}
/* ---- the call: once Will is aboard, a city goes quiet ---- */
function domeCall(){const r=S?.dome;if(!r||r.st!=='none'||S.will.st!=='crew'||S.loc==='corrow')return false;r.st='heard';save(true);sciRadio(3)||sfx('alarm');
  libPage('A call on the Lark\'s comms',WILL_FACE.alert,'The comms set coughs, then speaks in a voice with frost on it. "...to any ship. This is Vesperhold, on Corrow. The dome has been sealed for our own good. We are told it is for our own good." A pause. "It has been dusk here for two months." The line goes dead. Will is already at the system map. "Corrow is out past the edge of the usual lanes. Sealed means somebody has the key."',
    [['Plot a course for Corrow',()=>{closeModal();toast('Corrow is on the system map now',3400)}]],'Fly to Corrow from the Merry Lark\'s system map. Will needs to be aboard.');return true}
function domeTodo(){const r=S?.dome;if(!r)return'';const here=S.loc==='corrow';
  if(r.st==='heard')return here?' Vesperhold is sealed. Look around the landing apron.':' A call came in from Vesperhold, on Corrow: the dome is sealed. Fly there from the Merry Lark.';
  if(r.st==='drain')return here?' Will went into the storm drain and was taken. Follow his chalk through the Drain Lines.':' Will is held in Vesperhold, on Corrow. Go back through the Drain Lines.';
  if(r.st==='hall')return dmVerses()===3?' Vesperhold: all three verses of the Founding Hymn are found. Up the Lantern Spire, from Lamplight Hall.':orTodo()+pmTodo()+arTodo();return''}
/* ---- the landing apron ---- */
function domeApron(){scene='apron';showHUD(true);$('act').style.display='none';const r=S.dome;domeCodex();
  if(r.st==='heard'||r.st==='none')return dmSealed();
  if(r.st==='drain')return dmBig('Vesperhold · the landing apron','dome','The dome hums. Frost has grown another inch down the inside of the glass. The storm drain\'s grate hangs open, and a chalk arrow on the lip points in. It is Will\'s arrow.',
    [['Into the Drain Lines',dmParty],['Back to the Merry Lark',dmLark]],`${dmGot('satchel')?'You have Will\'s satchel.':'Will\'s satchel is somewhere in the drains.'} ${dmGot('valve')?'You carry the Valve Key.':''}`);
  if(r.st==='free'){dmBig('Vesperhold · morning','dome','The sun has come up over Vesperhold for the first time in two months, and the dome stands open to it. People are out on the apron in their coats, just looking at the sky. Somebody has hung washing on the Wardens\' barriers.',[['Up to Lamplight Hall',dmHall],['Back to the Merry Lark',dmLark]],'Vesperhold is free. Its streets are not built as a town to walk, and it has no Exchange yet.');$('mp').querySelector('.rvw')?.style.setProperty('filter','brightness(1.3) saturate(1.25) hue-rotate(-12deg)');return}
  dmBig('Vesperhold · the landing apron','dome','The storm drain is the way in and out now. Hester Wick has chalked a lamp on the grate, which means: friends this way.',
    [['Up to Lamplight Hall',dmHall],['Into the Drain Lines',()=>dmParty()],...(r.pump.st==='open'?[['Through the sluice to the Pump Cathedral',()=>dmParty('pump')]]:[]),['Back to the Merry Lark',dmLark]],`Verses of the Founding Hymn found: ${dmVerses()} of 3.`)}
function dmLark(){$('modal').classList.remove('on');onClose=null;enter({id:'lark',open:true,name:'The Merry Lark'})}
function dmSealed(){const r=S.dome;
  dmBig('Vesperhold, on Corrow','dome','The sun sits on the sea and does not move. Behind the glass the city is blue and mostly dark. Yellow and black barriers stand across the only door, and a loudspeaker on a pole clears its throat. "Vesperhold is closed for its own protection. Your concern has been noted. Governor Dray thanks you for not knocking."',
    [['What now?',()=>libPage('Will',WILL_FACE.grin,'Will is lying flat on the wet apron, looking over the edge. "Storm drain. Big one, with a grate that does not shut properly. Cities always forget their drains." He is already climbing down. "Give me ten minutes. I will chalk the way."',
      [['Ten minutes, Will',()=>libPage('Ten minutes later',WILL_FACE.alert,'The radio clicks. "Arrow, star, three dots," Will whispers. "Dry way, three of them. Wardens, Nova. Lights coming. I am going to go up a hatch and..." There is a scuffle, a clang, and a polite voice: "You are trespassing in a public drain." Then nothing.',
        [['Go after him',()=>{r.st='drain';r.will=true;dmLearn('vesperhold');save(true);dmParty()}],['Get the crew first',()=>{r.st='drain';r.will=true;dmLearn('vesperhold');save(true);domeApron()}]],'Will is held somewhere in Vesperhold. He does not walk with the crew until he is out.')]],'',false)]])}
/* ---- who goes in ---- */
function dmParty(kind='drain'){const r=S.dome,orch=kind==='orch',ks=Object.keys(DM_CREW).filter(k=>DM_CREW[k].on()),pick=new Set(r.party.filter(k=>ks.includes(k)).slice(0,3));
  const help=orch?{will:'keeps to the shadows: Wardens see him coming one step later, and he can talk one of them round',jon:'keeps a seedling warm inside his coat',benny:'can mend an old machine that has stopped',zev:'can learn a tune by ear',maren:'draws a map of where you have been'}
    :{will:'chalks as he goes',jon:'lifts heavy things',benny:'mends drones in fewer steps and can wake a panel without a power cell',zev:'plays, and people stop to listen',maren:'reads the old pipe plans: a map of where you have been'};
  const draw=()=>{openModal(`${orch?`<h2 class="h">Up to the Glass Orchard</h2><p>Up to three of the crew can come. The glasshouses are frozen and Dray's Wardens walk them. Wardens see through glass but not through trees, beds or ice: keep out of the yellow light they throw ahead of them. Gimbal stays with the ship.</p>`:kind==='arch'?`<h2 class="h">Across to the Bell Archive</h2><p>Up to three of the crew can come. The Archive is warm and quiet, too quiet: Dray's Hush plays from loudspeakers in every room, and standing near one empties your Wits. Switch them off where you can. Zev can hum against it.</p>`:kind==='pump'?`<h2 class="h">Down to the Pump Cathedral</h2><p>Up to three of the crew can come, through the drains and the sluice. The old pump halls are cold and half flooded. Three big valve wheels move the water from hall to hall. Two of the pump drones are still on guard.</p>`:`<h2 class="h">Into the Drain Lines</h2><p>Up to three of the crew can come. The drains are cold: Warmth runs down, faster in water, and a steam vent fills it up again. Gimbal stays with the ship.</p>`}
    ${ks.length?`<div class="row">${ks.map(k=>`<button data-k="${k}" aria-pressed="${pick.has(k)}" class="${pick.has(k)?'teal':''}">${pick.has(k)?'✓ ':''}${DM_CREW[k].name}</button>`).join('')}</div><p class="small">${ks.map(k=>`<b>${DM_CREW[k].name}</b> ${help[k]}.`).join(' ')}</p>`:'<p class="small">Nobody else is aboard, so Nova goes alone.</p>'}
    <div class="row"><button class="pri" id="dmGo">${orch?'Up the stair':'Climb down'} (${pick.size?'Nova and '+pick.size:'Nova alone'})</button><button id="dmNo">Not yet</button></div>`,{closable:false});
    $('mp').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(pick.has(k))pick.delete(k);else if(pick.size<3)pick.add(k);else return toast('Three is the most the drains will take');draw()});
    $('dmGo').onclick=()=>{r.party=[...pick];save(true);crawlStart(kind)};$('dmNo').onclick=()=>{closeModal();orch||kind==='arch'?dmHall():domeApron()}};draw()}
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
let DR_W=30,DR_H=DR_MAP.length;const DR_I=(x,y)=>y*DR_W+x,DR_D=[[0,-1],[1,0],[0,1],[-1,0]];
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
const drainStart=()=>crawlStart('drain');
function crawlStart(kind){closeModal();showHUD(false);$('menuBtn').style.display='block';$('act').style.display='none';P.path=null;keys.clear();hideEsc();
  const r=S.dome,orch=kind==='orch',pump=kind==='pump',arch=kind==='arch',rows=orch?OR_MAP:pump?PM_MAP:arch?AR_MAP:DR_MAP;DR_W=rows[0].length;DR_H=rows.length;const L=orch?orLoad():pump?pmLoad():arch?arLoad():drLoad(),party=r.party.filter(k=>DM_CREW[k]?.on()).slice(0,3);
  DR={kind,rows,L,solid:orch?orOpen(L):pump?pmOpen(L):arch?arOpen(L):drOpen(L,r),p:L.start,sec:0,q:[],mv:null,t:0,walkT:0,idleT:0,warm:100,seen:new Set(),msg:'',msgT:0,zap:0,leave:0,told:new Set(),map:false,party,
    bots:orch||arch?[]:(pump?PM_BOTS:DR_BOTS).map((b,i)=>({i,path:b.path.map(([x,y])=>DR_I(x,y)),loop:!!b.loop,k:0,dir:1,t:Math.random()*.5,p:DR_I(...b.path[0]),from:DR_I(...b.path[0]),ok:(pump?r.pump.fixed:r.fixed).includes(i),off:false})),
    fol:party.map((k,j)=>({k,who:DM_CREW[k].who,p:L.start,from:L.start,sec:0,ph:0,idleT:j*.7}))};
  const fb=DR.bots.find(b=>b.ok);if(fb)fb.follow=true;
  for(const f of DR.fol)if(FOLK_META[f.who]&&!FOLK_IMG[f.who]){const o=FOLK_IMG[f.who]={};loadFolkSheets(f.who,['walk','idle'],o)}
  scene='drain';drBar(true);sfx('open');if(orch)return orBegin();if(pump)return pmBegin();if(arch)return arBegin();drSee();
  drSay(r.tries?'Back in the Drain Lines. The cold is waiting where you left it.':party.includes('maren')?'"Old pipe plans," says Lady Maren, unrolling nothing at all. "In my head. I will draw as we go."':'It smells of rust and old rain. Somewhere ahead, water drips in threes.',5)}
const drSay=(m,t=3.6)=>{DR.msg=m;DR.msgT=t};
function drBar(on){let e=$('drb');if(!e){e=document.createElement('div');e.id='drb';e.className='tbar';e.innerHTML='<button id="drA" class="pri" style="display:none"></button><button id="drM" aria-pressed="false">Map</button><button id="drL">Leave</button>';document.body.append(e);
    $('drA').onclick=drAct;$('drM').onclick=()=>{if(DR){DR.map=!DR.map;$('drM').setAttribute('aria-pressed',DR.map)}};$('drL').onclick=()=>{if(DR&&!modalOpen()&&!DR.leave)drOut('You climb back out to the apron. Everything you found stays found.')}}
  e.style.display=on?'flex':'none';if(on)$('drM').style.display=DR?.party.includes('maren')?'':'none'}
function drOut(note){if(DR?.kind==='arch'){DR=null;drBar(false);save(true);dmHall();return toast('Back across the square to Lamplight Hall. The switches stay as you left them.',3600)}const o=DR?.kind==='orch';if(DR?.kind==='pump')note='Back through the sluice and out through the Drain Lines. The valves stay as you left them.';DR=null;drBar(false);save(true);if(o){dmHall();toast('Back down the service stair to Lamplight Hall. The lamps you lit stay lit.',3600)}else{domeApron();if(note)toast(note,3600)}}
/* what Nova can do from where he stands */
function drNear(){const b=DR;if(!b||b.mv)return null;if(b.kind==='orch')return orNear();if(b.kind==='pump')return pmNear();if(b.kind==='arch')return arNear();const L=b.L,r=S.dome,p=b.p,adj=i=>DR_D.some(([dx,dy])=>p+dx+dy*DR_W===i)&&Math.abs(i%DR_W-p%DR_W)<=1;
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
function drSee(){const b=DR,R=b.kind==='orch'?4.2:b.bots.some(q=>q.follow)?4.3:3.2,x0=b.p%DR_W,y0=b.p/DR_W|0;for(let y=Math.max(0,y0-5);y<=Math.min(DR_H-1,y0+5);y++)for(let x=Math.max(0,x0-5);x<=Math.min(DR_W-1,x0+5);x++)if(Math.hypot(x-x0,y-y0)<=R)b.seen.add(DR_I(x,y))}
function drTry(d){const b=DR,to=b.p+DR_D[d][0]+DR_D[d][1]*DR_W,x=b.p%DR_W+DR_D[d][0];b.sec=[6,0,2,4][d];if(x<0||x>=DR_W||to<0||to>=DR_W*DR_H||b.solid[to]){if(!b.bump||b.t-b.bump>.5){b.bump=b.t;sfx('tap')}return false}
  b.mv={from:b.p,to,t:0,dur:DR_STEP};let prev=b.p;for(const f of b.fol){f.from=f.p;if(f.p!==prev){f.sec=drSec(f.p,prev);f.p=prev}prev=f.from}return true}
const drSec=(a,c)=>{const d=c-a;return d===1?0:d===-1?4:d>0?2:6};
function stepDrain(dt){const b=DR;if(!b)return;b.t+=dt;b.msgT-=dt;b.idleT+=dt;b.zap=Math.max(0,b.zap-dt);if(b.tap){b.tap.t+=dt;if(b.tap.t>.35)b.tap=null}
  if(b.leave){b.leave+=dt;if(b.leave>.8){b.leave=0;drHallUp()}return}
  const L=b.L,cold=(L.water[b.mv?b.mv.to:b.p]?DR_WET:DR_COLD)*(b.kind==='orch'&&S.dome.orch.seed===1&&!b.party.includes('jon')?1.5:1),px=b.p%DR_W,py=b.p/DR_W|0,warmNear=L.vent.some(v=>Math.abs(v%DR_W-px)<=1&&Math.abs((v/DR_W|0)-py)<=1);
  b.warm=clamp(b.warm+(warmNear?DR_WARM:-cold*(b.party.includes('benny')&&!L.water[b.p]?.85:1))*dt,0,100);
  if(b.kind==='arch')b.warm=clamp(b.warm+DR_COLD*dt+arHush(dt),0,100);
  if(warmNear&&!b.told.has('vent')&&b.kind!=='orch'){b.told.add('vent');drSay('A steam vent. Everybody stands on it at once, which is not how vents are meant to be used. Warmth fills up.')}
  if(b.warm<=0&&b.kind==='arch')return arDoze();
  if(b.warm<=0&&b.kind==='orch'){keys.clear();b.q=[];sfx('lose');DR=null;drBar(false);save(true);return dmBig('Too cold','hall','The frost gets into everybody\'s boots at once. You go back down the service stair and stand so close to Hester\'s stove that '+(b.party.includes('jon')?'Big Jon\'s':'Nova\'s')+' eyebrows smell of toast.',[['Warm again. Back up',()=>crawlStart('orch')],['Stay by the stove',()=>{closeModal();dmHall()}]],'Lit lamps stay lit, and they are warm to stand beside.')}
  if(b.warm<=0){S.dome.tries++;save(true);keys.clear();b.q=[];sfx('lose');DR=null;drBar(false);return dmBig('Too cold','dome','Nova\'s fingers will not bend any more, and somebody\'s teeth are chattering in Morse. You climb back out of the drain and sit in the Lark\'s engine wash until you can feel your ears.',[['Warm again. Back in',()=>crawlStart(b.kind)],['Later',()=>{closeModal();domeApron()}]],'What you found and fixed stays found and fixed. Steam vents fill Warmth; water empties it fast.')}
  for(const q of b.bots)drBotStep(q,dt);if(b.kind==='orch'){orStep(dt);if(DR!==b||modalOpen())return}
  for(const f of b.fol){f.idleT+=dt}
  if(!b.mv){const K=[['w','arrowup'],['d','arrowright'],['s','arrowdown'],['a','arrowleft']],h=K.findIndex(q=>q.some(c=>keys.has(c)));if(h>=0)b.q=[];const d=h>=0?h:b.q.shift();if(d!==undefined&&!drTry(d))b.q=[]}
  const m=b.mv;if(m){m.t+=dt;b.walkT+=dt;b.idleT=0;for(const f of b.fol)f.ph+=dt*1.4;if(m.t>=m.dur){b.mv=null;b.p=m.to;drSee();drArrive()}}
  drZapCheck();
  const n=drNear(),a=$('drA');if(a){const t=n?n.t:'';if(a.textContent!==t)a.textContent=t;a.style.display=n?'':'none'}}
function drBotStep(q,dt){const b=DR;if(q.off)return;if(q.follow){const f=b.fol.length?b.fol[b.fol.length-1]:null,tgt=f?f.from:b.mv?b.mv.from:b.p;q.t+=dt;if(q.t>=.3&&q.p!==tgt&&q.p!==(b.mv?b.mv.to:b.p)){q.t=0;q.from=q.p;q.p=tgt}return}
  if(q.ok)return;q.t+=dt;const T=.5;if(q.t<T)return;q.t=0;q.from=q.p;const n=q.path.length;
  if(q.loop)q.k=(q.k+1)%n;else{if(q.k+q.dir<0||q.k+q.dir>=n)q.dir=-q.dir;q.k+=q.dir}q.p=q.path[q.k]}
function drZapCheck(){const b=DR;if(b.zap>0)return;const me=b.mv?(b.mv.t/b.mv.dur>.5?b.mv.to:b.mv.from):b.p;const q=b.bots.find(q=>!q.ok&&!q.off&&q.p===me);if(!q)return;
  b.zap=1.6;b.warm=Math.max(0,b.warm-DR_ZAP);sci('zap')||sfx('wig');b.q=[];keys.clear();const back=b.mv?b.mv.from:b.p;
  const away=DR_D.map(([dx,dy])=>me+dx+dy*DR_W).find(j=>!b.solid[j]&&j!==q.p&&j!==q.path[(q.k+1)%q.path.length]);if(b.mv)b.mv=null;b.p=me===q.p&&back!==q.p?back:away??back;drSee();
  drSay(['ZAP. The drone\'s lamp swings round and a fat blue spark jumps across. Warmth drops.','The drone is not angry, exactly. It is just very sure that Nova is a leak. ZAP.','"Get close from the side and mend it," says Nova, smoking slightly.'][S.dome.tries++%3],3)}
function drArrive(){const b=DR,L=b.L,r=S.dome,p=b.p;if(b.kind==='orch')return orArrive();if(b.kind==='pump')return pmArrive();if(b.kind==='arch')return arArrive();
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
      if(w===seq[at]){at++;if(at>=n){q.ok=true;if(b.kind==='pump')S.dome.pump.fixed=[...new Set([...S.dome.pump.fixed,q.i])];else S.dome.fixed=[...new Set([...S.dome.fixed,q.i])];if(!b.bots.some(z=>z.follow)){q.follow=true;q.from=q.p}feel('built');sci('mended');sfx('discover');save(true);closeModal();drSee();drSay(q.follow?'The drone\'s eye turns teal. It shakes itself, swivels its lamp, and falls in behind the crew. Everything ahead is brighter.':'The eye turns teal. The drone settles where it is and lights the tunnel, very proudly.',4.4)}else draw()}
      else{miss++;at=0;b.warm=Math.max(0,b.warm-8);sfx('wig');for(let i=0;i<n;i++)seq[i]=Math.random()*4|0;show=true;draw();toast('A spark. Warmth -8. It shows a new pattern',2400)}});
    if($('dmAgain'))$('dmAgain').onclick=()=>{show=true;at=0;draw()};if($('dmOff'))$('dmOff').onclick=()=>{q.off=true;closeModal();sfx('close');drSay('Nova finds the off switch, which was on the bottom, which is where off switches always are. The drone sinks to the floor and sulks.',4)}};draw()}
/* ---- the scavengers' barricade ---- */
function drJunk(){const r=S.dome,F=DM_FACE.boss,b=DR,jon=b.party.includes('jon'),zev=b.party.includes('zev');
  libPage('Nell Culvert',F,'A woman in an oilskin coat steps out from behind a bed frame, a traffic cone and most of a tram. "Nell Culvert. These are my drains. Since the dusk, the city throws away more than it used to, and I keep it. Passing costs." She looks at the crew. "Thirty credits. Or something to eat."',
    [...(jon?[['Big Jon moves the barricade',()=>{r.way='jon';drPass('Big Jon looks at the barricade the way other people look at a hedge. He lifts the tram. He puts it down a little to the left. Nell Culvert claps, twice, slowly. "Fine. That is a toll in a manner of speaking."')}]]:[]),
     ...(zev?[['Zev plays her a tune',()=>{r.way='zev';feel('fed');drPass('Zev tunes the Veyra to the drip of the drain and plays something low and slow. Three scavengers come out from behind the junk to listen. When it stops, Nell blows her nose. "My mother sang that. Go on. Go through."')}]]:[]),
     [`Pay 30 credits`,()=>{S.credits-=30;r.way='paid';sfx('coin');drPass('She bites the credit chip to see if it is real. It does not tell her anything, but she seems happier. "Pleasure doing business."')},S.credits<30],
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
  sci('panel');const order=[2,0,3,1];
  libPage('A Speaking Panel',null,`${dmGot('cell')?'The power cell clicks into the back.':'Brother Benny licks two fingers, touches two wires and says a short prayer to the patron saint of fuses.'} The screen lights. "Good evening. This is a civic announcement. Answer the riddle for the emergency cupboard." A cough. "<i>I was poured before the glass was raised. I ring for births and burials. I have been silent since the dusk began.</i>"`,
    order.map(i=>[DR_RIDDLE[i],()=>{if(i===0){r.panel=true;b.solid[L.wall6]=false;dmLearn('harbour_bell');sci('panel');sfx('discover');save(true);closeModal();drSay('"Correct," says the panel, sounding moved. Something heavy unbolts in the wall beside it.',4)}else{r.shut=S.day;sci('panel')||sfx('lose');save(true);closeModal();drSay('"Incorrect," says the panel. "This panel will now sulk until tomorrow."',3.6)}}]))}
function drSluice(){const r=S.dome;if(dmGot('valve')&&r.st==='hall')return libPage('The sluice gate',null,r.pump.st==='none'?'A great rusty sluice gate, and a socket the exact shape of the Valve Key. Nova fits the key and leans on it. Nothing. '+(DR.party.includes('jon')?'Then Big Jon leans on it too':DR.party.length?'Then the whole crew leans on it':'So he hangs his whole weight on it')+', and with a shriek like a cat in a lift it turns. The gate lifts. Beyond it, steps go down to a hall full of pipes.':'The sluice gate stands open, with the Valve Key still in its socket. The steps go down to the Pump Cathedral.',
    [['Down to the Pump Cathedral',()=>{r.pump.st=r.pump.st==='none'?'open':r.pump.st;dmLearn('pump_cathedral');save(true);DR=null;drBar(false);crawlStart('pump')}],['Not yet',null]]);
  libPage('The sluice gate',null,dmGot('valve')?'A great rusty sluice gate, and a socket the exact shape of the Valve Key. Beyond it the water runs down to the Pump Cathedral, where the city\'s old organ is. The key fits. It turns a quarter of the way, and the whole drain groans.':'A great rusty sluice gate with a round socket in the middle, the shape of a big T-handled key. Water runs under it, down towards somewhere that hums.',
  [['Leave it for now',null]],dmGot('valve')?'Get Will out first: Lamplight Hall, up the ladder in the pump room.':'')}
/* ---- up the ladder: Lamplight Hall ---- */
// what Hester says about the verses that are still missing; they can be found in any order
function dmStill(){const r=S.dome,L=[];if(r.orch.st!=='done')L.push('in the Glass Orchard, up the service stair');if(r.pump.st!=='done')L.push('at the Pump Cathedral, past the sluice in the drains');const arch=!['verse','done'].includes(r.arch.st);if(arch)L.push('in the Bell Archive, across the square');
  return L.length?`"${L.length===1?'One verse is':'Two verses are'} still missing. ${L.length===1?'It is':'One is'} ${L.join('. The other is ')}."${arch?r.orch.card?' She looks at the Gardener\'s keycard. "And you have a way into the Archive."':' "The Archive is locked tight. The Gardener in the Orchard used to have a key."':''}`:'"That makes all three. It is time to go up the Lantern Spire."'}
function drLadder(){const b=DR;if(!dmGot('satchel'))return libPage('The ladder',null,'It goes up to a hatch, and from the other side comes the smell of soup. Will\'s chalk arrow at the junction pointed this way too, but his satchel is still somewhere back in the drains.',[['Climb up anyway',()=>{closeModal();b.leave=.01;sfx('open')}],['Look for the satchel first',null]]);
  closeModal();b.leave=.01;sfx('open')}
function drHallUp(){const k=DR?.kind;DR=null;drBar(false);k==='pump'?pmHester():dmHall()}
function dmHall(){const r=S.dome,F=DM_FACE.hester;if(r.st==='free'){scene='apron';return dmBig('Lamplight Hall','hall','The Hall is full of daylight, which nobody here is used to. Somebody has opened every window. Hester Wick is outside on the step with her face turned up to the sun, and the soup is burning, and she does not care.',[['Talk to Hester',()=>libPage('Hester Wick',F,['"The founders asked for soup. Three hundred years asleep and the first thing they asked for was soup."','"The bell rang this morning. Somebody climbed up and rang it. We all knew what time it was."','"Come back any time. There is always soup. There was always soup."'][S.day%3],[['Back',dmHall]])],['Down to the apron',()=>{closeModal();domeApron()}]])}
  const first=r.st!=='hall',crew=['Nova',...S.dome.party.map(k=>DM_CREW[k].name)].join(', ');scene='apron';
  if(!first)return dmBig('Lamplight Hall','hall','The heaters tick. Somebody is teaching a child to play cards, badly. Hester Wick waves her ladle without looking round. "Soup is on. It is always on. That is the one thing he cannot seal."',[...orHallOpts(),['Talk to Hester',()=>libPage('Hester Wick',F,['"The Hush is louder tonight. You get used to it, and then you notice you have got used to it."','"Will says the Lark\'s soup is better. He is wrong, and he knows he is wrong."','"When the bell rang, we knew what time it was. Now it is always the same time. That is the cruellest thing he did."'][S.day%3],[['Back',dmHall]])],['Down to the drains',()=>{closeModal();domeApron()}]]);
  dmBig('Lamplight Hall','hall',`The hatch comes up behind a stove the size of a car. ${esc(crew)} ${S.dome.party.length?'climb':'climbs'} out into warm air, lanterns and the smell of onions. Forty people stop eating and stare. A tall woman in a patched green coat puts her ladle down. "If you are Wardens, you are very wet ones."`,
    [['We are looking for Will',()=>libPage('Hester Wick',F,'"The fair lad with the chalk." Hester Wick nods. "Nell said. They took him to the Lantern Spire, where the Governor keeps everybody he is being polite to." She is pouring soup before anybody asks. "Sit. Eat. Then I will tell you what Dray has done to us."',
      [['What has he done?',()=>libPage('Hester Wick',F,'"He shut the dome and stopped the sky at sunset, so the climate engine runs cold and the glasshouses freeze. He plays the Hush, so nobody feels like doing anything about it. And every day it stays shut, the city owes the Combine more." She points a ladle at the floor. "Under the Spire is the Cold Vault: our seed bank, and the engineers who built this place, asleep. He wants us to sign it over. Then the sky moves again. Then nothing is ours."',
        [['How do we open the dome?',()=>libPage('Hester Wick',F,'"The seal was built to answer a song. The Founding Hymn. Every child knew it, and Dray had it scrubbed out of every record and every music box." '+(S.dome.party.includes('zev')?'She looks at the Veyra on Zev\'s back.':'She looks round the Hall, as if somebody might have brought a piano.')+' "Three verses survive, they say. One in the Glass Orchard. One at the Pump Cathedral. One in the Bell Archive. Find them, and somebody who can play."',
          [['And Will?',dmWill]])]])]])]])}
function dmWill(){const r=S.dome,F=DM_FACE.hester;libPage('Hester Wick',F,'"Will is a guest of the Spire, and guests do the Spire\'s laundry." She almost smiles. "Every night a cart comes down to my wash-house. Every night it goes back up with one fewer sheet than it should. Tonight, it might come down with one more guest than it should."',
  [['Get Will out in the laundry',()=>{r.will=false;r.st='hall';feel('freed');S.folk=clamp(S.folk+5,-100,100);dmLearn('dray');sfx('discover');save(true);
    libPage('Will',WILL_FACE.grin,'An hour later a laundry cart rolls into the wash-house and a pile of sheets sits up. "They gave me tea," says Will, picking a pillowcase off his head. "Polite people. Terrible locks." He sees the satchel. "You found my sandwich."',[['Back to work',()=>{closeModal();domeApron();toast('Operation 08, part 1 done: Lamplight Hall is a friend',4200)}]],
      'Hester Wick knows more about the three verses. Ask her about the Glass Orchard, in Lamplight Hall.')}]])}
/* ================= drawing ================= */
const DM_IMG={};function dmImg(k){let i=DM_IMG[k];if(!i){i=DM_IMG[k]=new Image();i.src=DM_ART[k]}return i.complete&&i.naturalWidth?i:null}
function drView(){const b=DR,T=Math.round(clamp(Math.min(VW/(VW<620?7.5:11),(VH-150)/(VW<620?9:8)),40,88)),m=b.mv,u=m?Math.min(1,m.t/m.dur):0,px=(m?(m.from%DR_W)+(m.to%DR_W-m.from%DR_W)*u:b.p%DR_W)+.5,py=(m?(m.from/DR_W|0)+((m.to/DR_W|0)-(m.from/DR_W|0))*u:b.p/DR_W|0)+.5;
  const cxm=clamp(px*T,VW/2,Math.max(VW/2,DR_W*T-VW/2)),cym=clamp(py*T,VH/2-40,Math.max(VH/2-40,DR_H*T-VH/2+80));return{T,x:Math.round(VW/2-cxm),y:Math.round(VH/2-cym)}}
function renderDrain(){const b=DR;if(!b)return;const L=b.L,{T,x:X0,y:Y0}=drView(),t=b.t,at=i=>[X0+(i%DR_W)*T,Y0+(i/DR_W|0)*T],lerp=(a,c,k)=>[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k],m=b.mv,u=m?Math.min(1,m.t/m.dur):0;
  cx.setTransform(DPR,0,0,DPR,0,0);cx.fillStyle='#0b0812';cx.fillRect(0,0,VW,VH);cx.imageSmoothingEnabled=true;
  const put=(k,x,y,w,h)=>{const im=dmImg(k);if(im)cx.drawImage(im,x,y,w,h)},vis=i=>{const [x,y]=at(i);return x>-T*2&&y>-T*2&&x<VW+T&&y<VH+T*2};
  const x0=Math.max(0,Math.floor(-X0/T)-1),x1=Math.min(DR_W-1,Math.ceil((VW-X0)/T)+1),y0=Math.max(0,Math.floor(-Y0/T)-1),y1=Math.min(DR_H-1,Math.ceil((VH-Y0)/T)+1);
  const act=[];if(b.kind==='orch')orDraw(act,{T,at,put,t,x0,x1,y0,y1,lerp});else if(b.kind==='arch')arDraw(act,{T,at,t,x0,x1,y0,y1});else{
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=DR_I(x,y),[sx,sy]=at(i),c=b.rows[y][x];if(b.solid[i]&&!'JgPG!@%KLNOc'.includes(c))continue;
    put(L.water[i]?'v_water':'v_floor',sx-.5,sy-.5,T+1,T+1);if(L.water[i]){cx.fillStyle=`rgba(80,255,230,${.05+.04*Math.sin(t*2+x+y)})`;cx.fillRect(sx,sy,T,T)}
    if('!@%'.includes(c)&&b.solid[i]){cx.fillStyle='rgba(10,40,70,.82)';cx.fillRect(sx-.5,sy-.5,T+1,T+1);cx.strokeStyle=`rgba(140,230,255,${.25+.15*Math.sin(t*3+x)})`;cx.lineWidth=2;for(let k=0;k<3;k++){cx.beginPath();cx.arc(sx+T*(.25+k*.25),sy+T*(.3+(k%2)*.35),T*.08+((t*.6+k*.3)%1)*T*.12,0,7);cx.stroke()}}
    if(c==='V')put('v_vent',sx+T*.04,sy+T*.04,T*.92,T*.92);if(c==='U')put('v_hatch',sx+T*.06,sy+T*.06,T*.88,T*.88);
    if(c==='S'){cx.fillStyle='rgba(255,150,90,.18)';cx.fillRect(sx,sy,T,T);cx.fillStyle='#FAF3E0';cx.font=`bold ${Math.round(T*.2)}px Impact,"Arial Black",sans-serif`;cx.textAlign='center';cx.fillText('OUT',sx+T/2,sy+T*.6);cx.textAlign='left'}
    if(L.chalk[i]){cx.globalAlpha=.75;put('v_chalk',sx+T*.18,sy+T*.15,T*.64,T*.7);cx.globalAlpha=1}}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=DR_I(x,y),c=b.rows[y][x],[sx,sy]=at(i);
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
  if(b.kind==='drain'){const [sx,sy]=at(DR_I(23,7));act.push({y:sy+T*.8,go:()=>put('v_boss',sx+T*.1,sy-T*.75,T*.8,T*1.6)})}
  if(b.kind==='pump')pmDraw(act,{T,at,t});
  for(const [x,y] of (b.kind==='pump'?PM_LAMPS:DR_LAMPS)){const [sx,sy]=at(DR_I(x,y));act.push({y:sy+T*.05,go:()=>{put('v_lantern',sx+T*.35,sy-T*.55,T*.3,T*.72);drawPieceGlow('story','v_lantern',sx+T*.35,sy-T*.55,T*.3,x+y)}})}
  for(const q of b.bots){const k=q.ok||q.off?1:Math.min(1,q.t/.35),[sx,sy]=lerp(at(q.from),at(q.p),q.follow?Math.min(1,q.t/.3):k),bob=q.off?0:Math.sin(t*4+q.i)*T*.06;
    act.push({y:sy+T*.7,go:()=>{cx.fillStyle='rgba(8,4,14,.4)';cx.beginPath();cx.ellipse(sx+T/2,sy+T*.82,T*.22,T*.07,0,0,7);cx.fill();if(q.off)cx.globalAlpha=.6;put(q.ok?'v_drone_ok':'v_drone',sx+T*.15,sy-T*.38+bob+(q.off?T*.35:0),T*.7,T*.92);cx.globalAlpha=1;
      if(!q.ok&&!q.off&&Math.random()<.08){cx.strokeStyle='#9fd8ff';cx.lineWidth=2;cx.beginPath();cx.moveTo(sx+T*.5,sy);for(let j=0;j<3;j++)cx.lineTo(sx+T*(.3+Math.random()*.4),sy+T*(.1+j*.2));cx.stroke()}}})}
  }
  const fs=T*1.16/76,[nx,ny]=m?lerp(at(m.from),at(m.to),u):at(b.p);
  b.fol.forEach((f,j)=>{const [fx,fy]=m?lerp(at(f.from),at(f.p),u):at(f.p),M=FOLK_META[f.who];if(!M)return;const mov=!!m&&f.from!==f.p;
    act.push({y:fy+T*.7-j*.01,go:()=>{cx.save();cx.translate(fx+T/2,fy+T*.8);const k=fs/NOVA_SCALE*(f.who==='big_jon'?1:1);cx.scale(k,k);drawFolk({who:f.who,x:0,y:0,moving:mov,ph:f.ph,idleT:f.idleT,sector:f.sec});cx.restore()}})});
  act.push({y:ny+T*.7+.01,go:()=>{const M=SPR_META,X=nx+T/2,Y=ny+T*.8,mov=!!m,img=novaSprite(mov?'walk':'idle');cx.fillStyle='rgba(8,4,14,.45)';cx.beginPath();cx.ellipse(X,Y,T*.24,T*.09,0,0,7);cx.fill();if(b.leave)cx.globalAlpha=clamp(1-b.leave*1.6,0,1);
    if(img)blitCell(img,mov?Math.floor(b.walkT*M.fps*1.15)%M.walkFrames:Math.floor(b.idleT*M.fps)%M.idleFrames,rowForSector(b.sec),8,M.W,M.H,X-M.pivot.x*fs,Y-M.pivot.y*fs,M.W*fs,M.H*fs);cx.globalAlpha=1;
    if(b.zap>1.2){cx.strokeStyle='#bfe8ff';cx.lineWidth=3;cx.beginPath();cx.arc(X,Y-T*.6,T*(.4+(1.6-b.zap)),0,7);cx.stroke()}}});
  act.sort((a,c)=>a.y-c.y);for(const a of act)a.go();
  // dark: what was never seen is black, what was seen is dim, and lights push the dark back
  const lights=[[nx+T/2,ny+T*.4,(b.kind==='orch'?3.8:b.bots.some(q=>q.follow)?4.3:3.2)*T]];if(b.kind==='orch')orLights(lights,T,at);else if(b.kind==='arch')arLights(lights,T,at);else{for(const q of b.bots)if(q.ok&&!q.follow){const [sx,sy]=at(q.p);lights.push([sx+T/2,sy+T*.3,2.2*T])}for(const v of L.vent){const [sx,sy]=at(v);lights.push([sx+T/2,sy+T/2,1.6*T])}for(const [x,y] of (b.kind==='pump'?PM_LAMPS:DR_LAMPS)){const [sx,sy]=at(DR_I(x,y));lights.push([sx+T/2,sy,2*T])}}
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=DR_I(x,y),[sx,sy]=at(i);if(!b.seen.has(i)){cx.fillStyle='#07040c';cx.fillRect(sx-.5,sy-T*.25,T+1,T*1.25+.5);continue}
    let l=0;for(const [lx,ly,lr] of lights){const d=Math.hypot(sx+T/2-lx,sy+T/2-ly);l=Math.max(l,clamp(1.25-d/lr,0,1))}const a=(b.kind==='orch'?.5:.72)*(1-l);if(a>.02){cx.fillStyle=`rgba(10,6,20,${a})`;cx.fillRect(sx-.5,sy-.5,T+1,T+1)}}
  if(b.kind==='orch')orCones(T,at);if(b.kind==='arch')arRings(T,at,t);
  cx.save();cx.globalCompositeOperation='lighter';for(const v of L.vent){const [sx,sy]=at(v);if(!vis(v))continue;const g=cx.createRadialGradient(sx+T/2,sy+T/2,1,sx+T/2,sy+T/2,T*1.3);g.addColorStop(0,`rgba(255,140,60,${.22+.05*Math.sin(t*3)})`);g.addColorStop(1,'rgba(255,140,60,0)');cx.fillStyle=g;cx.fillRect(sx-T,sy-T,T*3,T*3)}cx.restore();
  if(b.tap){const [sx,sy]=at(b.tap.i),k=b.tap.t/.35;cx.strokeStyle=`rgba(250,243,224,${1-k})`;cx.lineWidth=2;for(let j=0;j<6;j++){const a=j*1.047+k*2,r1=T*.1+k*T*.3;cx.beginPath();cx.moveTo(sx+T/2+Math.cos(a)*r1,sy+T/2+Math.sin(a)*r1);cx.lineTo(sx+T/2+Math.cos(a)*(r1+T*.12),sy+T/2+Math.sin(a)*(r1+T*.12));cx.stroke()}}
  drHud(T);if(b.map)drMap();cx.setTransform(DPR,0,0,DPR,0,-62*DPR);moTalk(b);cx.setTransform(DPR,0,0,DPR,0,0)}
function drHud(){const b=DR,w=Math.min(220,VW*.42),x=12,y=VW<620?60:16;cx.fillStyle='rgba(24,24,27,.75)';cx.beginPath();cx.roundRect(x,y,w+16,40,8);cx.fill();cx.fillStyle='#FAF3E0';cx.font='600 13px "Trebuchet MS",sans-serif';cx.fillText(b.kind==='arch'?'Wits':'Warmth',x+8,y+16);
  cx.fillStyle='#2a2236';cx.fillRect(x+8,y+22,w,10);const k=b.warm/100;cx.fillStyle=k>.5?'#f2a23a':k>.25?'#e06a3a':'#7fb8ff';cx.fillRect(x+8,y+22,w*k,10);cx.strokeStyle='#FAF3E0';cx.lineWidth=1;cx.strokeRect(x+8,y+22,w,10);
  const got=b.kind==='arch'?arGot():b.kind==='orch'?orGot():['satchel','valve'].filter(dmGot).map(g=>({satchel:'satchel',valve:'Valve Key'}[g]));if(got.length){cx.fillStyle='#FAF3E0';cx.fillText(got.join(' · '),x+70,y+16)}}
function drMap(){const b=DR,s=Math.max(4,Math.min(9,(VW-40)/DR_W/2.2)),w=DR_W*s,h=DR_H*s,x=VW-w-14,y=VW<620?110:16;cx.fillStyle='rgba(250,243,224,.92)';cx.fillRect(x-6,y-6,w+12,h+24);cx.strokeStyle='#18181B';cx.lineWidth=2;cx.strokeRect(x-6,y-6,w+12,h+24);
  for(const i of b.seen){const X=i%DR_W,Y=i/DR_W|0,c=b.rows[Y][X];if(b.solid[i]&&c==='#')continue;cx.fillStyle=b.L.water[i]?'#7cc7c0':c==='V'?'#f2a23a':c==='U'?'#2b7f86':c==='S'?'#e06a3a':b.solid[i]?'#8a7a6a':'#c9bfb0';cx.fillRect(x+X*s,y+Y*s,s-.5,s-.5)}
  cx.fillStyle='#b3261a';cx.beginPath();cx.arc(x+(b.p%DR_W+.5)*s,y+((b.p/DR_W|0)+.5)*s,s*.6,0,7);cx.fill();cx.fillStyle='#18181B';cx.font='italic 11px "Trebuchet MS",sans-serif';cx.fillText('Lady Maren\'s map',x,y+h+13)}
function drawApronBG(){const im=dmImg('dome'),free=S?.dome?.st==='free';if(im){if(free)cx.filter='brightness(1.3) saturate(1.25) hue-rotate(-12deg)';coverImg(cx,im,VW,VH);cx.filter='none';if(free){const g=cx.createLinearGradient(0,0,0,VH);g.addColorStop(0,'rgba(255,214,150,.28)');g.addColorStop(.6,'rgba(255,240,200,.08)');g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(0,0,VW,VH)}}else{cx.fillStyle='#2a1838';cx.fillRect(0,0,VW,VH)}}
/* ================= Vesperhold, part 2: the Glass Orchard =================
   The glasshouses above Lamplight Hall fed the city. Dray had their heat lamps put out. Light the three lamps: each melts the ice that shuts the next house,
   and when all three burn the frost on the Mother Tree's glass melts and shows the first verse of the Founding Hymn. Dray's Wardens walk the paths:
   they see through glass, not through trees, beds or ice. The old Gardener gives its Bell Archive keycard for the last seedling, carried to its nursery bed.
   S.dome.orch: st 'none' -> 'told' (Hester has explained) -> 'done' (the verse is read). lamps: lit or not. seed: 0 in its pot, 1 carried, 2 planted.
   card: the Archive keycard. tune: Zev heard the tune, not only the words. fruit: the Orchard's first Food has been given. caught: times escorted out. */
const OR_MAP=[
'############################',
'#.......#........#...fff...#',
'#.n.....#..BB....#...fMf...#',
'#.......#......H.#...fff...#',
'#..TT...#........*.........#',
'#.......#..TT....#....TT...#',
'#.....H.*........#.......H.#',
'#..G....#...BB...#.........#',
'#.......#.......s#..BB.....#',
'#.BB....#........#.........#',
'#.......#........#.........#',
'####.#######################',
'#..........................#',
'#.B..B..B..B..B..B..B..B...#',
'#.........................E#',
'############################'];
const OR_LAMPS=[[6,6],[15,3],[25,6]],OR_ICE={'8,6':0,'17,4':1},OR_WSTEP=.55,OR_THAW=4.6;
const OR_WARD=[{pts:[[2,12],[25,12]]},{pts:[[10,1],[14,1],[14,9],[10,9],[10,1]],loop:1},{pts:[[19,9],[26,9]]}];
const OR_VERSE='<i>Where the sea runs grey and the wind runs long,<br>we raised a roof of glass and we raised a song.<br>Let the sun go down, let the sun come round:<br>what we grow, we keep, and what we keep is found.</i>';
Object.assign(DM_CODEX,{glass_orchard:{t:'The Glass Orchard',b:'Forty glasshouses above Lamplight Hall that once fed Vesperhold. Governor Dray had their heat lamps put out "to save power". The old gardening machines still tend them, slowly.'},
  founding_hymn:{t:'The Founding Hymn',b:'Sung when the dome was raised, and built into the dome\'s seal: the seal opens to it. Dray had it scrubbed from every record and music box. Three verses survive. The first was cut into the glass of the Mother Tree\'s house in the Glass Orchard.'}});
const orLine=(pts,loop)=>{const o=[];for(let k=0;k+1<pts.length;k++){const [a,b]=pts[k],[c,d]=pts[k+1],n=Math.max(Math.abs(c-a),Math.abs(d-b));for(let j=0;j<n;j++)o.push(DR_I(a+Math.sign(c-a)*j,b+Math.sign(d-b)*j))}if(!loop)o.push(DR_I(...pts[pts.length-1]));return o};
function orLoad(){const L={solid:[],opaque:[],water:[],vent:[],item:{},chalk:{},start:0,exit:0,lamp:{},ice:{},frost:[],nursery:0,gard:0,mother:0,seed:0};
  OR_MAP.forEach((row,y)=>{for(let x=0;x<DR_W;x++){const c=row[x],i=DR_I(x,y);L.solid[i]='#BnTH*fMG'.includes(c);L.opaque[i]='BnTH*fMG'.includes(c);L.water[i]=false;
    if(c==='E')L.start=L.exit=i;if(c==='n')L.nursery=i;if(c==='G')L.gard=i;if(c==='M')L.mother=i;if(c==='s')L.seed=i;if(c==='f')L.frost.push(i);if(c==='*')L.ice[i]=OR_ICE[x+','+y]}});
  OR_LAMPS.forEach(([x,y],k)=>L.lamp[DR_I(x,y)]=k);return L}
const orLit=()=>S.dome.orch.lamps,orAll=()=>orLit().every(Boolean);
function orOpen(L){const s=[...L.solid],o=S.dome.orch;for(const i in L.ice)if(o.lamps[L.ice[i]])s[i]=false;if(orAll())for(const i of L.frost)s[i]=false;
  L.vent=OR_LAMPS.filter((_,k)=>o.lamps[k]).map(([x,y])=>DR_I(x,y));return s}
const orThawed=i=>{const x=i%DR_W,y=i/DR_W|0;return OR_LAMPS.some(([a,c],k)=>orLit()[k]&&Math.hypot(a-x,c-y)<=OR_THAW)};
function orBegin(){const b=DR,o=S.dome.orch;b.passes=b.party.includes('will')?1:0;b.grace=0;
  b.wd=OR_WARD.map(w=>{const path=orLine(w.pts,w.loop);return{path,loop:!!w.loop,k:0,dir:1,p:path[0],from:path[0],t:0,wait:.6,face:orFace(path[0],path[1])}});drSee();
  drSay(o.caught?'Back up the service stair. The Wardens are still walking, still polite.':Object.values(o.lamps).some(Boolean)?'The glass ticks as it warms. Somewhere a gardening machine is humming to itself.':'Rows of glasshouses, white with frost. Lanterns move along the paths below: Dray\'s Wardens. Keep out of the yellow light they throw ahead.',5)}
const orFace=(a,c)=>{const d=c-a;return d===1?1:d===-1?3:d>0?2:0};
function orStep(dt){const b=DR;b.grace=Math.max(0,b.grace-dt);
  for(const w of b.wd){if(w.wait>0){w.wait-=dt;continue}w.t+=dt;if(w.t<OR_WSTEP)continue;w.t=0;const n=w.path.length;
    if(w.loop)w.k=(w.k+1)%n;else{if(w.k+w.dir<0||w.k+w.dir>=n){w.dir=-w.dir;w.wait=1.4;w.face=(w.face+2)%4;continue}w.k+=w.dir}w.from=w.p;w.p=w.path[w.k];w.face=orFace(w.from,w.p)}
  if(b.grace>0)return;const me=b.mv?(b.mv.t/b.mv.dur>.5?b.mv.to:b.mv.from):b.p;if(me===b.L.start)return;const w=b.wd.find(w=>orSees(w,me));if(w)orCaught(w)}
function orSees(w,i){const b=DR,R=b.party.includes('will')?3:4,wx=w.p%DR_W,wy=w.p/DR_W|0,ix=i%DR_W,iy=i/DR_W|0,[fx,fy]=DR_D[w.face],dx=ix-wx,dy=iy-wy;if(!dx&&!dy)return true;
  const f=dx*fx+dy*fy,l=Math.abs(dx*fy-dy*fx);if(f<1||f>R||l>Math.floor(f/2))return false;
  for(let k=1;k<10;k++){const x=Math.round(wx+dx*k/10),y=Math.round(wy+dy*k/10),t=DR_I(x,y);if(t!==i&&t!==w.p&&b.solid[t]&&b.L.opaque[t])return false}return true}
function orCaught(w){const b=DR,o=S.dome.orch;keys.clear();b.q=[];
  if(b.passes>0){b.passes--;b.grace=3.5;w.wait=2.5;sfx('cloak');return drSay('Will steps into the lantern light before the Warden can speak. "Evening. Frost inspection, for the Governor." The Warden thanks him for his diligence and walks on. "That one only works once," Will whispers.',5)}
  o.caught++;S.heat=clamp(S.heat+2,0,100);save(true);sfx('alarm');DR=null;drBar(false);
  libPage('A Warden',OUTFIT_ART.trooper,['"Good evening. This glasshouse is closed for its own protection. I will walk you out. Mind the step."','"You again. The Governor appreciates your interest in horticulture. This way, please."','"We could do this every night, you know. I do not mind. It is very peaceful up here."'][(o.caught-1)%3],
    [['Go quietly',()=>{closeModal();dmHall();toast('Walked back down to Lamplight Hall. Heat +2',3200)}]],'Lamps you lit stay lit. Wardens see through glass, not through trees, beds or ice.')}
function orNear(){const b=DR,L=b.L,o=S.dome.orch,p=b.p,adj=i=>DR_D.some(([dx,dy])=>p+dx+dy*DR_W===i)&&Math.abs(i%DR_W-p%DR_W)<=1,ad=f=>DR_D.map(([dx,dy])=>p+dx+dy*DR_W).find(i=>Math.abs(i%DR_W-p%DR_W)<=1&&f(i));
  const lamp=ad(i=>L.lamp[i]!==undefined&&!o.lamps[L.lamp[i]]);if(lamp!==undefined)return{t:'Light the heat lamp',go:()=>orLight(L.lamp[lamp])};
  if(adj(L.gard))return{t:'Talk to the Gardener',go:orGardener};
  if(adj(L.nursery)&&o.seed===1)return{t:'Plant the seedling',go:orPlant};
  if(adj(L.mother)&&!b.solid[L.frost[0]])return{t:'Read the Mother Tree\'s glass',go:orMother};
  if(ad(i=>b.solid[i]&&L.frost.includes(i))!==undefined)return{t:'Look at the frosted glass',go:()=>libPage('The Mother Tree\'s house',null,`A little glasshouse inside the big one, so thick with frost that it is white. Something is cut into the glass, but the frost has filled it in. ${orLit().filter(Boolean).length} of the Orchard's 3 heat lamps are lit.`,[['Keep going',null]],'When the whole Orchard is warm, this frost will go.')};
  if(ad(i=>b.solid[i]&&L.ice[i]!==undefined)!==undefined)return{t:'Look at the ice',go:()=>libPage('Ice',null,'The doorway into the next glasshouse is a block of ice a foot thick, with a frozen watering can inside it like a fly in amber.',[['Keep going',null]],'A heat lamp close by would melt it.')};
  if(p===L.start)return{t:'Back down to the Hall',go:()=>drOut()};
  return null}
function orArrive(){const b=DR,o=S.dome.orch;if(b.p===b.L.seed&&o.seed===0){o.seed=1;save(true);sfx('reward');drSay(b.party.includes('jon')?'A seedling in a pot, three leaves, very brave. Big Jon tucks it inside his coat, where it is warm.':'A seedling in a pot, three leaves, very brave. Nova tucks it inside his coat. It is cold in there too: Warmth runs down faster while you carry it.',5)}
  if(!b.told.has('wd')&&b.p/DR_W>=11){b.told.add('wd');drSay('A Warden\'s lantern sweeps the long walk. The beds of frozen cabbages are tall enough to hide behind.',4)}}
function orLight(k){const b=DR,o=S.dome.orch;o.lamps[k]=true;b.solid=orOpen(b.L);save(true);sci('lamp');sfx('discover');drSee();
  drSay(orAll()?'The third lamp catches. All over the Orchard the glass sighs and runs with water, and the frost on the Mother Tree\'s little house slides off in one sheet.':['The heat lamp coughs, then roars. The ice in the doorway beside it starts to drip.','The lamp catches. Frost runs down the glass in rivers, and the ice in the eastern doorway gives way with a crack.'][k]||'The lamp catches.',5);
  if(orAll()&&!o.fruit)setTimeout(()=>{if(DR)drSay('Everything in the Orchard that was asleep is waking up. The Gardener is waving a pruning arm, quite urgently.',4)},5200)}
function orPlant(){const b=DR,o=S.dome.orch;if(!o.lamps[0])return libPage('The nursery bed',null,'The soil is frozen as hard as a step. The seedling would not last a night in it.',[['Keep looking',null]],'The heat lamp in this glasshouse would warm it.');
  o.seed=2;save(true);sfx('reward');drSay('Nova plants the seedling in the warm bed and pats the soil down. It does not do anything, which is what seedlings do. The Gardener makes a happy noise.',4.4)}
function orGardener(){const b=DR,o=S.dome.orch,G=DM_ART.v_drone_ok,give=t=>{o.card=true;save(true);sfx('reward');dmLearn('glass_orchard');libPage('The Gardener',G,t+' It holds out a plastic card on the end of a pruning arm. BELL ARCHIVE · WINDOW BOXES · STAFF.',[['Take the keycard',()=>{closeModal();orFruit()}]],'The card opens the staff door of the Bell Archive, across from Lamplight Hall.')};
  if(o.card)return orFruit(true);
  if(b.party.includes('benny')&&o.seed<2)return libPage('The Gardener',G,'"GOOD. EVENING. GARDENER. THREE. OF. FORTY." It is stuck halfway through a bow. Brother Benny tuts, finds the stuck joint, and oils it with something from his hip flask. The Gardener straightens up for the first time in two months.',[['Ask about the seedling',()=>give('"Thank you, brother. The seedling can wait for spring. You have given me back my back."')]]);
  if(o.seed===2)return give('"YOU. PLANTED. IT." The Gardener does a small, careful spin. "The founders\' apple. Their last one. I could not carry it through the cold. I am an old machine."');
  libPage('The Gardener',G,'"GOOD. EVENING. GARDENER. THREE. OF. FORTY." The old machine is stuck halfway through a bow. "The heat is off. Everything sleeps. The last seedling of the founders\' apple is in a pot in the middle house, by the far glass. Its nursery bed is here, and it is frozen." A light blinks. "Light my lamp. Bring the seedling. I have a keycard you will want. I used to water the window boxes at the Bell Archive."',
    [['We will find it',null]],o.seed===1?'You have the seedling. The nursery bed is beside the Gardener.':'')}
function orFruit(chat){const o=S.dome.orch,G=DM_ART.v_drone_ok;if(orAll()&&!o.fruit){const n=Math.min(3,cargoRoom());o.fruit=true;S.cargo.food+=n;S.folk=clamp(S.folk+2,-100,100);save(true);sfx('coin');
    return libPage('The Gardener',G,`"THE LAMPS. ARE LIT." It whirs away and comes back with a basket: early beans, a cabbage the size of a head, and some very small, very sour apples. "For the kitchen downstairs. And for your ship."`,[['Thank you',null]],n?`${n} Food goes to the Merry Lark. The rest goes to Hester's kitchen.`:'The Lark\'s hold is full, so it all goes to Hester\'s kitchen.')}
  if(chat)libPage('The Gardener',G,['"THE SEEDLING. IS WELL. IT HAS GROWN. A MILLIMETRE."','"WARDENS. DO NOT LOOK. AT CABBAGES. NOBODY DOES."','"THE WINDOW BOXES. AT THE ARCHIVE. WILL BE VERY DRY."'][S.day%3],[['Goodnight',null]])}
function orMother(){const b=DR,o=S.dome.orch,zev=b.party.includes('zev'),first=o.st!=='done';
  if(first){o.st='done';if(zev)o.tune=true;S.folk=clamp(S.folk+3,-100,100);dmLearn('founding_hymn');dmLearn('glass_orchard');feel('built');sfx('discover');save(true);
    if(zev&&sfxOn())[392,440,494,523,494,440,392,330,349,392].forEach((f,i)=>tone('triangle',f,AU.ctx.currentTime+.4+i*.34,.32,.07,AU.sfx))}
  libPage('The first verse',null,`The frost has gone, and the words cut into the glass catch the lamplight. Behind them the Mother Tree is putting out one white flower.<br><br>${OR_VERSE}<br><br>${o.tune?first?'Zev has his eyes shut. He hums it once, then again, and on the third time it is a tune. "Got it. It goes up where you think it goes down."':'Zev hums the tune under his breath.':'Nova copies the words down. Nobody here knows how the tune goes. Zev might, if he could hear the glass ring.'}`,
    [['Back down to Lamplight Hall',()=>{DR=null;drBar(false);orHester()}],['Stay in the Orchard',null]],first?`Verses of the Founding Hymn found: ${dmVerses()} of 3.`:'')}
function orHester(){const o=S.dome.orch,F=DM_FACE.hester;scene='apron';
  dmBig('Lamplight Hall','hall','Hester Wick reads the verse off Nova\'s notebook with her lips moving. Then she reads it again out loud, and the whole Hall goes quiet, and somebody at the back starts to sing it, badly, and stops.',
    [['Talk to Hester',()=>libPage('Hester Wick',F,`"That is the first verse. I had forgotten I knew it." She blows her nose on a tea towel. ${o.tune?'"And your musician has the tune. Good. The seal wants the tune, not only the words."':'"The seal wants the tune, though, not only the words. Somebody will have to hear it."'} ${dmStill()}`,[['Back',dmHall]],`Verses of the Founding Hymn found: ${dmVerses()} of 3.`)],['Back',dmHall]])}
function orTell(){const r=S.dome,F=DM_FACE.hester;r.orch.st='told';dmLearn('glass_orchard');save(true);
  libPage('Hester Wick',F,'"The Glass Orchard. Up the service stair, behind the pantry. Forty glasshouses. They fed this city." She stirs. "When the sky stopped, Dray had the heat lamps put out, to save power, he said. The first verse of the Hymn was cut into the glass round the Mother Tree. The frost has covered it since." She lowers her voice. "His Wardens walk the paths up there. They are polite, and they can see straight through glass. They cannot see through a cabbage."',
    [['Up to the Glass Orchard',()=>dmParty('orch')],['Later',dmHall]],'Light the Orchard\'s three heat lamps. The Wardens walk you out if they see you; nothing you have done is lost.')}
function orHallOpts(){const r=S.dome;if(r.st!=='hall')return[];const o=[r.orch.st==='none'?['Ask about the Glass Orchard',orTell]:['Up to the Glass Orchard',()=>dmParty('orch')]];
  if(r.orch.card)o.push(['Across to the Bell Archive',()=>dmParty('arch')]);if(dmVerses()===3)o.unshift(['Up the Lantern Spire',spStart]);return o}
function orTodo(){const o=S?.dome?.orch;if(!o||S.dome.st!=='hall')return'';if(o.st==='none')return' Lamplight Hall, in Vesperhold: Hester Wick knows where the first verse of the Founding Hymn is.';
  if(o.st==='told')return` The Glass Orchard, above Lamplight Hall: ${orLit().filter(Boolean).length} of 3 heat lamps lit. Then read the first verse of the Founding Hymn.`;
  if(!o.card)return' The Glass Orchard\'s Gardener has a keycard for whoever saves its last seedling.';return''}
const orGot=()=>{const o=S.dome.orch;return[`lamps ${o.lamps.filter(Boolean).length}/3`,o.seed===1?'seedling':'',o.card?'Archive keycard':''].filter(Boolean)};
/* drawing */
const OR_IMG={};function orArt(set,n){const k=set+'/'+n;let i=OR_IMG[k];if(!i){i=OR_IMG[k]=new Image();i.src=ART_SRC[set]?.[n]||''}return i.complete&&i.naturalWidth?i:null}
function orLights(lights,T,at){const b=DR;for(const [x,y] of OR_LAMPS.filter((_,k)=>orLit()[k])){const [sx,sy]=at(DR_I(x,y));lights.push([sx+T/2,sy+T*.2,3.4*T])}
  for(const w of b.wd){const [sx,sy]=orWAt(w,at);lights.push([sx+T/2,sy+T*.3,1.7*T])}}
const orWAt=(w,at)=>{const k=w.wait>0?1:Math.min(1,w.t/OR_WSTEP*1.6),a=at(w.from),c=at(w.p);return[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k]};
function orDraw(act,{T,at,put,t,x0,x1,y0,y1}){const b=DR,L=b.L,o=S.dome.orch,img=(s,n,x,y,w,h)=>{const i=orArt(s,n);if(i)cx.drawImage(i,x,y,w,h)};
  const path=orArt('moss','path'),soil=orArt('moss','ground');
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=DR_I(x,y),c=b.rows[y][x],[sx,sy]=at(i);
    if(c==='#'){cx.fillStyle='#1b1230';cx.fillRect(sx-.5,sy-.5,T+1,T+1);act.push({y:sy+T*.55,go:()=>{cx.fillStyle='rgba(185,222,245,.2)';cx.fillRect(sx,sy-T*.35,T,T*1.3);const g=cx.createLinearGradient(0,sy-T*.35,0,sy+T*.95);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,orThawed(i)?'rgba(235,248,255,.12)':'rgba(240,250,255,.42)');cx.fillStyle=g;cx.fillRect(sx,sy-T*.35,T,T*1.3);
      cx.strokeStyle='rgba(210,232,240,.7)';cx.lineWidth=Math.max(1.5,T*.045);cx.strokeRect(sx+.5,sy-T*.35,T-1,T*1.3);cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=1;cx.beginPath();cx.moveTo(sx+T*.2,sy+T*.8);cx.lineTo(sx+T*.7,sy-T*.2);cx.stroke()}});continue}
    const bed='BnT'.includes(c);if(bed&&soil)cx.drawImage(soil,(x*137)%780,(y*137)%780,120,120,sx-.5,sy-.5,T+1,T+1);else if(path)cx.drawImage(path,(x*131)%500,(y*131)%500,110,110,sx-.5,sy-.5,T+1,T+1);else{cx.fillStyle='#4a4038';cx.fillRect(sx,sy,T,T)}
    const warm=orThawed(i);if(!warm){cx.fillStyle='rgba(205,230,255,.34)';cx.fillRect(sx-.5,sy-.5,T+1,T+1)}
    if(c==='E'){cx.fillStyle='rgba(255,170,90,.22)';cx.fillRect(sx,sy,T,T);cx.fillStyle='#FAF3E0';cx.font=`bold ${Math.round(T*.2)}px Impact,"Arial Black",sans-serif`;cx.textAlign='center';cx.fillText('HALL',sx+T/2,sy+T*.6);cx.textAlign='left'}
    if(c==='B')act.push({y:sy+T*.8,go:()=>img(warm?'moss':'rime','bush',sx-T*.05,sy-T*.35,T*1.1,T*1.1)});
    if(c==='n')act.push({y:sy+T*.8,go:()=>{if(o.seed===2)img('moss','fern',sx+T*.2,sy-T*.05,T*.6,T*.6);else if(!o.lamps[0]){cx.fillStyle='rgba(235,248,255,.5)';cx.fillRect(sx+T*.1,sy+T*.1,T*.8,T*.8)}}});
    if(c==='T')act.push({y:sy+T*.92,go:()=>img(warm?'moss':'rime','tree',sx-T*.3,sy-T*1.35,T*1.6,T*2.3)});
    if((c==='*'||c==='f')&&b.solid[i])act.push({y:sy+T*.85,go:()=>img('rime','crystal',sx+T*.02,sy-T*.25,T*.96,T*1.15)});
    if(c==='H'){const k=L.lamp[i],lit=o.lamps[k];act.push({y:sy+T*.85,go:()=>{img('rime','brazier',sx+T*.05,sy-T*.3,T*.9,T*1.15);if(lit){cx.save();cx.globalCompositeOperation='lighter';const fx=sx+T/2,fy=sy-T*.05,g=cx.createRadialGradient(fx,fy,1,fx,fy,T*(.9+.08*Math.sin(t*9+k)));g.addColorStop(0,'rgba(255,200,90,.75)');g.addColorStop(1,'rgba(255,120,40,0)');cx.fillStyle=g;cx.fillRect(fx-T,fy-T,T*2,T*2);cx.restore()}
      else{cx.fillStyle='rgba(235,248,255,.6)';cx.fillRect(sx+T*.3,sy-T*.02,T*.4,T*.06)}}})}
    if(c==='M')act.push({y:sy+T*.9,go:()=>{const open=!b.solid[L.frost[0]];img(open?'moss':'rime',open?'palm':'tree',sx-T*.35,sy-T*1.5,T*1.7,T*2.4);cx.fillStyle=open?'rgba(190,225,245,.15)':'rgba(240,250,255,.72)';cx.fillRect(sx-T*.05,sy-T*.6,T*1.1,T*1.5);cx.strokeStyle='#d8e6ee';cx.lineWidth=2;cx.strokeRect(sx-T*.05,sy-T*.6,T*1.1,T*1.5);
      if(open){cx.fillStyle=`rgba(255,215,120,${.55+.25*Math.sin(t*2)})`;for(let r=0;r<4;r++)cx.fillRect(sx+T*.1,sy-T*.4+r*T*.22,T*(.8-r%2*.2),T*.05)}}});
    if(c==='G'){const bob=Math.sin(t*2)*T*.04;act.push({y:sy+T*.85,go:()=>{cx.fillStyle='rgba(8,4,14,.35)';cx.beginPath();cx.ellipse(sx+T/2,sy+T*.85,T*.3,T*.09,0,0,7);cx.fill();put('v_drone_ok',sx-T*.05,sy-T*.6+bob,T*1.1,T*1.4)}})}
    if(c==='s'&&o.seed===0)act.push({y:sy+T*.7,go:()=>{cx.fillStyle='#9a5b34';cx.beginPath();cx.moveTo(sx+T*.32,sy+T*.5);cx.lineTo(sx+T*.68,sy+T*.5);cx.lineTo(sx+T*.62,sy+T*.82);cx.lineTo(sx+T*.38,sy+T*.82);cx.fill();img('moss','fern',sx+T*.27,sy+T*.08,T*.46,T*.46);const q=.5+.5*Math.sin(t*3);cx.strokeStyle=`rgba(255,240,170,${q})`;cx.lineWidth=2;cx.beginPath();cx.arc(sx+T/2,sy+T*.5,T*.42,0,7);cx.stroke()}})}
  const M=SPR_META,s=T*1.16/76,o2=outfitSprites('trooper');
  for(const w of b.wd){const [sx,sy]=orWAt(w,at),mv=w.wait<=0;act.push({y:sy+T*.7,go:()=>{const X=sx+T/2,Y=sy+T*.8,im=mv?o2.walk:o2.idle;cx.fillStyle='rgba(8,4,14,.4)';cx.beginPath();cx.ellipse(X,Y,T*.24,T*.09,0,0,7);cx.fill();
    if(im)blitCell(im,mv?Math.floor(t*M.fps*1.1)%M.walkFrames:Math.floor(t*M.fps)%M.idleFrames,rowForSector([6,0,2,4][w.face]),8,M.W,M.H,X-M.pivot.x*s,Y-M.pivot.y*s,M.W*s,M.H*s);
    cx.fillStyle='#ffd35a';cx.beginPath();cx.arc(X+DR_D[w.face][0]*T*.25+T*.12,Y-T*.55+DR_D[w.face][1]*T*.1,T*.07,0,7);cx.fill()}})}}
function orCones(T,at){const b=DR;cx.save();for(const w of b.wd){const R=b.party.includes('will')?3:4,wx=w.p%DR_W,wy=w.p/DR_W|0;
  for(let y=wy-R;y<=wy+R;y++)for(let x=wx-R;x<=wx+R;x++){if(x<0||y<0||x>=DR_W||y>=DR_H)continue;const i=DR_I(x,y);if(b.solid[i]||!b.seen.has(i)||!orSees(w,i))continue;const [sx,sy]=at(i),d=Math.hypot(x-wx,y-wy);cx.fillStyle=`rgba(255,214,90,${.3-.05*d})`;cx.fillRect(sx+1,sy+1,T-2,T-2)}}cx.restore()}
/* ================= Vesperhold, part 3: the Pump Cathedral =================
   Through the drains' sluice, with the Valve Key. Three halls in a row and the organ loft. Three valve wheels move the water:
   opening wheel I drains the door into the second hall, II the door into the third, III the door into the organ loft.
   The organ only sounds with I and II open and III shut, so III, which stands in the wall between the third hall and the loft,
   has to be shut again from the loft side once Nova is through. The organ plays the second verse; a ladder goes up to Lamplight Hall.
   S.dome.pump: st 'none' -> 'open' (the sluice is open) -> 'done' (the verse is heard). valves: open or shut. fixed: drones mended. tune: Zev heard it. parts: the spares cupboard is emptied. */
const PM_MAP=[
'########################',
'#.....#..~~L~..#....#.O#',
'#.V...#..~~~~..#....#..#',
'#.....#........#....N..#',
'#..K..#..##....#....#..#',
'#S....!........#....#..#',
'#.....#........#....%..#',
'#..~~.#..##..~.#....#..#',
'#..~~.#........@..V.#c.#',
'#.....#..V.....#....#..#',
'#.....#........#....#.U#',
'########################'];
const PM_WHEEL={K:0,L:1,N:2},PM_GATE={'!':0,'@':1,'%':2},PM_WANT=[true,true,false],PM_LAMPS=[[4,1],[12,5],[18,2],[22,7]];
const PM_BOTS=[{path:[[8,6],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6]]},{path:[[17,1],[17,2],[17,3],[17,4],[17,5],[17,6],[17,7],[17,8],[17,9],[17,10]]}];
const PM_VERSE='<i>When the dark comes down and the cold comes in,<br>we will hold the lamp, we will hold our kin.<br>Turn the water round, turn the wheel again:<br>what was stopped will start, and the dusk will end.</i>';
Object.assign(DM_CODEX,{pump_cathedral:{t:'The Pump Cathedral',b:'The old water works under Vesperhold, as tall as a church, with an organ that the founders built into the pumps: when the water ran, the organ played. Three great valve wheels send the water from hall to hall.'}});
function pmLoad(){const L={solid:[],water:[],vent:[],chalk:{},item:{},start:0,exit:0,wheel:{},gate:{},organ:0,cup:0};
  PM_MAP.forEach((row,y)=>{for(let x=0;x<DR_W;x++){const c=row[x],i=DR_I(x,y);L.solid[i]='#KLNOc'.includes(c);L.water[i]=c==='~';if(c==='V')L.vent.push(i);
    if(c==='S')L.start=i;if(c==='U')L.exit=i;if(c==='O')L.organ=i;if(c==='c')L.cup=i;if(c in PM_WHEEL)L.wheel[i]=PM_WHEEL[c];if(c in PM_GATE)L.gate[i]=PM_GATE[c]}});return L}
function pmOpen(L){const s=[...L.solid],v=S.dome.pump.valves;for(const i in L.gate){const open=v[L.gate[i]];s[i]=!open;L.water[i]=open}return s}
function pmBegin(){const b=DR,o=S.dome.pump;drSee();drSay(o.valves.some(Boolean)?'Back in the Pump Cathedral. The water is where you left it, sulking.':'A hall as tall as a church, all pipes. Water stands in the doorways, black and still. Up in the dark, something huge breathes in and out: the organ, waiting for the water.',5)}
function pmTurn(k){const b=DR,o=S.dome.pump;o.valves[k]=!o.valves[k];b.solid=pmOpen(b.L);save(true);sci('pipes')||sfx('engine');drSee();
  const at=[...Object.keys(b.L.gate)].find(i=>b.L.gate[i]===k);
  drSay(`Wheel ${['I','II','III'][k]} turns with a groan you feel in your teeth. ${o.valves[k]?'Somewhere the water drops away with a long gurgle.':'Water comes back up through the floor, cold and quick.'}`,3.6);
  if(at!==undefined&&+at===(b.mv?b.mv.to:b.p)&&!o.valves[k]){b.warm=Math.max(0,b.warm-30);drSay('The water comes up round Nova\'s knees. Warmth drops fast.',3)}}
function pmNear(){const b=DR,L=b.L,o=S.dome.pump,p=b.p,ad=f=>DR_D.map(([dx,dy])=>p+dx+dy*DR_W).find(i=>Math.abs(i%DR_W-p%DR_W)<=1&&f(i));
  const bot=b.bots.find(q=>!q.ok&&!q.off&&ad(i=>i===q.p)!==undefined);if(bot)return{t:'Mend the drone',go:()=>drRepair(bot)};
  const w=ad(i=>L.wheel[i]!==undefined);if(w!==undefined){const k=L.wheel[w];return{t:`${o.valves[k]?'Shut':'Open'} wheel ${['I','II','III'][k]}`,go:()=>pmTurn(k)}}
  if(ad(i=>i===L.organ)!==undefined)return{t:'Play the organ',go:pmOrgan};
  if(ad(i=>i===L.cup)!==undefined&&!o.parts)return{t:'Open the cupboard',go:pmCup};
  if(ad(i=>b.solid[i]&&L.gate[i]!==undefined)!==undefined)return{t:'Look at the flooded door',go:()=>{const k=L.gate[ad(i=>b.solid[i]&&L.gate[i]!==undefined)];libPage('A flooded doorway',null,`The doorway is full to the lintel with black water. A brass plate over it says: <b>WHEEL ${['I','II','III'][k]}</b>.`,[['Keep going',null]],'Open that wheel to drain it.')}};
  if(p===L.exit)return{t:'Climb the ladder',go:()=>{if(S.dome.pump.st!=='done')return libPage('The ladder',null,'A service ladder, going up and up. At the top, a long way off, somebody is frying onions. The organ is still silent.',[['Climb up anyway',()=>{closeModal();b.leave=.01;sfx('open')}],['Stay',null]]);closeModal();b.leave=.01;sfx('open')}};
  if(p===L.start)return{t:'Back to the drains',go:()=>drOut()};
  return null}
function pmArrive(){const b=DR;if(b.p===b.L.exit&&!b.told.has('u')){b.told.add('u');drSay('A ladder up. Lamplight Hall\'s stove pipe runs right beside it, warm to the touch.',3.4)}
  if(b.p%DR_W>=21&&!b.told.has('loft')){b.told.add('loft');drSay('The organ loft. Five great brass pipes go up into the dark, and the console has a pressure gauge with three needles.',4)}}
function pmGauge(){const v=S.dome.pump.valves;return `<div class="row">${v.map((o,k)=>`<span class="tag" style="padding:4px 10px;border:2px solid #18181B;border-radius:6px;background:${o===PM_WANT[k]?'#2bb5a8':'#e06a3a'}">${['I','II','III'][k]}: ${o?'open':'shut'} ${o===PM_WANT[k]?'✓':'✗'}</span>`).join('')}</div>`}
function pmOrgan(){const b=DR,o=S.dome.pump,ok=o.valves.every((v,k)=>v===PM_WANT[k]);
  if(!ok)return libPage('The pump organ',null,`Nova presses a key. The organ wheezes like a sleeping dog and nothing else. The gauge on the console has three needles, one for each wheel, and a little enamel sign: <b>FOR MUSIC: I OPEN · II OPEN · III SHUT. FOR FLOODS: ANY OTHER WAY.</b>${pmGauge()}`,[['Keep going',null]],'Wheel III is in the wall between the third hall and this loft, so it can be turned from either side.');
  const first=o.st!=='done',zev=b.party.includes('zev');
  if(first){o.st='done';if(zev)o.tune=true;S.folk=clamp(S.folk+3,-100,100);dmLearn('founding_hymn');feel('built');save(true)}
  if(sfxOn())[330,349,392,440,392,349,330,294,330,262].forEach((f,i)=>{tone('triangle',f,AU.ctx.currentTime+.3+i*.42,.4,.06,AU.sfx);tone('sine',f/2,AU.ctx.currentTime+.3+i*.42,.4,.05,AU.sfx)});
  sfx('discover');libPage('The second verse',null,`The water reaches the pipes, and the whole Cathedral takes a breath. Then the organ plays, by itself, the way it was built to whenever the water ran: slow and very loud. Cut into the brass of the biggest pipe are the words.<br><br>${PM_VERSE}<br><br>${zev?first?'Zev stands right under the pipes with his eyes shut and lets it go through him. "Same tune as the first verse, a fourth lower. Sneaky." He has it.':'Zev hums along.':'Nova copies the words down. The tune fills the hall and is gone again. Zev would have had it.'}`,
    [['Up the ladder to Lamplight Hall',()=>{closeModal();const e=b.L.exit;b.p=e;b.mv=null;b.leave=.01;sfx('open')}],['Stay here',null]],first?`Verses of the Founding Hymn found: ${dmVerses()} of 3.`:'')}
function pmCup(){const o=S.dome.pump,n=Math.min(3,cargoRoom());o.parts=true;S.cargo.parts+=n;save(true);sfx('coin');libPage('A spares cupboard',null,`Behind the organ, a steel cupboard stencilled ORGAN SPARES · DO NOT. Somebody did not finish the stencil. Inside: valves, gaskets, a box of reeds, and a lot of good brass.`,[['Take it',null]],n?`${n} Parts go to the Merry Lark.`:'The Lark\'s hold is full.')}
function pmHester(){const F=DM_FACE.hester;scene='apron';
  dmBig('Lamplight Hall','hall',`The ladder comes up behind the stove again. Somebody has been listening at the drains: the whole Hall heard the organ come up through the floor, and nobody is eating. Hester Wick has her ladle held up like a conductor.`,
    [['Talk to Hester',()=>libPage('Hester Wick',F,`"The organ. I have not heard the organ since I was nine." She sits down rather suddenly. ${dmStill()} "Dray will have heard that, too. Be careful."`,[['Back',dmHall]],`Verses of the Founding Hymn found: ${dmVerses()} of 3.`)],['Back',dmHall]])}
function pmTodo(){const o=S?.dome?.pump;if(!o||o.st==='done')return'';return o.st==='open'?' The Pump Cathedral, past the sluice in the Drain Lines: get the organ to play the second verse.':' The second verse of the Founding Hymn is at the Pump Cathedral, past the sluice in the Drain Lines.'}
function pmDraw(act,{T,at,t}){const b=DR,L=b.L,o=S.dome.pump;
  for(const i in L.wheel){const k=L.wheel[i],[sx,sy]=at(+i);act.push({y:sy+T*.85,go:()=>{const X=sx+T/2,Y=sy+T*.45,r=T*.36,a=o.valves[k]?.8:0;cx.fillStyle='#3a2f2a';cx.fillRect(X-T*.06,Y,T*.12,T*.5);cx.strokeStyle='#d9a441';cx.lineWidth=T*.08;cx.beginPath();cx.arc(X,Y,r,0,7);cx.stroke();cx.lineWidth=T*.05;
    for(let j=0;j<4;j++){const q=a+j*Math.PI/4*2;cx.beginPath();cx.moveTo(X+Math.cos(q)*r,Y+Math.sin(q)*r);cx.lineTo(X-Math.cos(q)*r,Y-Math.sin(q)*r);cx.stroke()}cx.fillStyle=o.valves[k]?'#2bb5a8':'#e06a3a';cx.beginPath();cx.arc(X,Y,T*.1,0,7);cx.fill();
    cx.fillStyle='#FAF3E0';cx.font=`bold ${Math.round(T*.22)}px Impact,"Arial Black",sans-serif`;cx.textAlign='center';cx.fillText(['I','II','III'][k],X,Y-r-T*.06);cx.textAlign='left'}})}
  {const [sx,sy]=at(L.organ),on=o.st==='done';act.push({y:sy+T*.9,go:()=>{for(let j=0;j<5;j++){const h=T*(1.4+[0,.5,.9,.5,.2][j]),x=sx-T*.55+j*T*.36,g=cx.createLinearGradient(x,0,x+T*.3,0);g.addColorStop(0,'#7a5a22');g.addColorStop(.5,on?'#ffe08a':'#d9a441');g.addColorStop(1,'#7a5a22');cx.fillStyle=g;cx.fillRect(x,sy+T*.85-h,T*.3,h);cx.fillStyle='#18181B';cx.fillRect(x+T*.08,sy+T*.85-h+T*.25,T*.14,T*.07)}
    cx.fillStyle='#4a2f22';cx.fillRect(sx-T*.6,sy+T*.55,T*1.6,T*.35);if(on){cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle=`rgba(255,220,140,${.12+.08*Math.sin(t*3)})`;cx.fillRect(sx-T*.6,sy-T*1.4,T*1.6,T*2.3);cx.restore()}}})}
  if(!o.parts){const [sx,sy]=at(L.cup);act.push({y:sy+T*.85,go:()=>{cx.fillStyle='#5b6670';cx.fillRect(sx+T*.12,sy-T*.2,T*.76,T*1.05);cx.strokeStyle='#18181B';cx.lineWidth=2;cx.strokeRect(sx+T*.12,sy-T*.2,T*.76,T*1.05);cx.fillStyle='#d9a441';cx.fillRect(sx+T*.62,sy+T*.3,T*.08,T*.14)}})}}
const dmVerses=()=>(S.dome.orch.st==='done')+(S.dome.pump.st==='done')+(['verse','done'].includes(S.dome.arch.st)),dmTunes=()=>S.dome.orch.tune+S.dome.pump.tune+S.dome.arch.tune;
/* ================= Vesperhold, part 4: the Bell Archive =================
   Across the square from Lamplight Hall. The Gardener's keycard opens its staff door. Loudspeakers play the Hush in every room: near one, Wits run down,
   and at nothing Nova nods off and wakes by the door (Zev humming halves it). A wall switch silences each speaker. Three index cards on desks point to one of
   six cabinets; inside it is the founders' wax cylinder of the Harbour Bell, and the player in the east room plays it: the third verse.
   On the way out Marshal Brann is waiting. S.dome.arch: st 'none' -> 'in' -> 'verse' -> 'done' (Brann met). sw: speakers silenced. cab: cabinets opened.
   brann: 'ally' (he heard the cylinder) or 'foe' (Nova ran). */
const AR_MAP=[
'########################',
'#.a.b.c.d.e.f.#........#',
'#.............#..x.....#',
'#.....H.......#.....H..2',
'#..D......D...#........#',
'#............1.........#',
'#...y.........#...D....#',
'##.##########.###.######',
'#......................#',
'3..D......z........H...#',
'#.....................P#',
'#.###########.##########',
'#E.K...................#',
'########################'];
const AR_CAB={a:'Anchor',b:'Wave',c:'Lamp',d:'Bell',e:'Fish',f:'Star'},AR_HUSH=3.2,AR_SW={'1':0,'2':1,'3':2};
const AR_CARD={x:'An index card, in green ink: <i>"Nothing to do with the sea is to be filed in this room. The damp gets into it."</i> Somebody has written underneath: <i>"Except the Bell, which is not to do with the sea, it is to do with us."</i>',
  y:'A typed memo: <i>"From the office of the Governor. The Lamp and Star cabinets hold Spire business and are to be left alone."</i> It has a coffee ring on it, and under the coffee ring, in pencil: <i>"Spire business is boring."</i>',
  z:'An old catalogue card, nearly worn through: <i>"Founding Day cylinder, the Harbour Bell and the singing after. Filed under the thing it recorded."</i>'};
const AR_CABTXT={a:'Shipping registers, in tight rows, and a dried starfish someone filed by mistake.',b:'Tide tables for the last eighty years. The newest pages are the same tide, every day, since the dusk.',c:'Dray\'s orders for the Spire lamps: "Fixed at sunset until further notice." Nova reads it twice.',e:'A drawer of fishing licences, and one actual fish, very old and very flat.',f:'Star charts with Corrow\'s sun pinned in place by a drawing pin. Somebody has a sense of humour, or does not.'};
Object.assign(DM_CODEX,{bell_archive:{t:'The Bell Archive',b:'Vesperhold\'s record office, kept since before the dome. It holds the founders\' wax cylinder of the Harbour Bell on Founding Day, and the singing after it. The Hush plays in every room.'},
  marshal_brann:{t:'Marshal Brann',b:'Head of Governor Dray\'s Wardens: a tidy, patient man who keeps the Governor\'s orders to the letter. Born in Vesperhold. His mother sang in the Hall.'},
  cold_vault:{t:'The Cold Vault',b:'Under the Lantern Spire: Vesperhold\'s seed bank and the stasis pods of its founding engineers, asleep since the dome was raised. Dray wanted it signed over to the Meridian Combine.'}});
function arLoad(){const L={solid:[],water:[],vent:[],chalk:{},item:{},start:0,exit:0,cab:{},card:{},hush:[],sw:{},door:0,play:0};
  AR_MAP.forEach((row,y)=>{for(let x=0;x<DR_W;x++){const c=row[x],i=DR_I(x,y);L.solid[i]='#DHKP123abcdefxyz'.includes(c);L.water[i]=false;
    if(c==='E')L.start=L.exit=i;if(c==='K')L.door=i;if(c==='P')L.play=i;if(c==='H')L.hush.push(i);if(c in AR_CAB)L.cab[i]=c;if(c in AR_CARD)L.card[i]=c;if(c in AR_SW)L.sw[i]=AR_SW[c]}});
  L.hush.sort((a,c)=>a-c);return L}
function arOpen(L){const s=[...L.solid];if(S.dome.arch.door)s[L.door]=false;return s}
const arLive=()=>DR.L.hush.filter((_,k)=>!S.dome.arch.sw[k]);
function arHush(dt){const b=DR,x=b.p%DR_W,y=b.p/DR_W|0,near=arLive().some(h=>Math.hypot(h%DR_W-x,(h/DR_W|0)-y)<=AR_HUSH);b.hushed=near;return(near?-9*(b.party.includes('zev')?.5:1):12)*dt}
function arBegin(){const b=DR,a=S.dome.arch;if(a.st==='none'){a.st='in';dmLearn('bell_archive');save(true)}drSee();
  drSay(a.door?'The Archive again. The Hush hums in the walls like a fridge you only notice when it stops.':'The Archive\'s staff door, with a card slot. Behind it, very faintly, a low steady tone: the Hush.',5)}
function arDoze(){const b=DR;keys.clear();b.q=[];b.mv=null;b.p=b.L.start;for(const f of b.fol){f.p=f.from=b.p}b.warm=100;sfx('lose');drSee();
  drSay(b.party.length?'Nova wakes up on the floor by the door with somebody\'s coat under his head. Nobody remembers lying down. The Hush does that.':'Nova wakes up on the floor by the door. He does not remember lying down. The Hush does that.',5)}
function arNear(){const b=DR,L=b.L,a=S.dome.arch,p=b.p,ad=f=>DR_D.map(([dx,dy])=>p+dx+dy*DR_W).find(i=>Math.abs(i%DR_W-p%DR_W)<=1&&f(i));
  if(ad(i=>i===L.door&&b.solid[i])!==undefined)return{t:'Use the keycard',go:arDoor};
  const sw=ad(i=>L.sw[i]!==undefined&&!a.sw[L.sw[i]]);if(sw!==undefined)return{t:'Switch off the loudspeaker',go:()=>{a.sw[L.sw[sw]]=true;save(true);sci('click')||sfx('close');drSay(['The speaker in the cabinet room clicks and goes quiet. Somebody in the walls sighs.','The speaker in the east room cuts out. The silence rings.','The big speaker in the long room goes off. For a moment everybody can hear their own hearts.'][L.sw[sw]],4)}};
  const c=ad(i=>L.card[i]!==undefined);if(c!==undefined)return{t:'Read the card on the desk',go:()=>libPage('An index card',null,AR_CARD[L.card[c]],[['Put it back',null]])};
  const cb=ad(i=>L.cab[i]!==undefined);if(cb!==undefined)return{t:`Open the ${AR_CAB[L.cab[cb]]} cabinet`,go:()=>arCab(L.cab[cb])};
  if(ad(i=>i===L.play)!==undefined)return{t:'Wind the cylinder player',go:arPlay};
  if(p===L.start)return{t:'Back to Lamplight Hall',go:()=>drOut()};
  return null}
function arDoor(){const a=S.dome.arch,b=DR;if(!S.dome.orch.card)return libPage('The staff door',null,'A card slot, a little red light, and a sign: STAFF ONLY.',[['Keep going',null]],'The Gardener in the Glass Orchard has a keycard.');
  a.door=true;b.solid=arOpen(b.L);save(true);sci('open')||sfx('open');drSay('The Gardener\'s card goes in. The light turns green. A recorded voice says "Good evening, window boxes," and the door opens.',4)}
function arCab(k){const a=S.dome.arch;if(!a.cab.includes(k)){a.cab.push(k);save(true)}sfx('open');
  if(k!=='d')return libPage(`The ${AR_CAB[k]} cabinet`,null,AR_CABTXT[k],[['Shut it',null]]);
  libPage('The Bell cabinet',null,a.st==='in'?'Right at the back, in a cardboard tube padded with somebody\'s old jumper: a wax cylinder. The label says <i>FOUNDING DAY · THE BELL · AND THE SINGING AFTER</i>. Nova carries it like an egg.':'The cylinder\'s tube is still here, with the jumper.',[['Take it to the player',null]],'There is a cylinder player in the east end of the long room.')}
function arPlay(){const b=DR,a=S.dome.arch;if(!a.cab.includes('d'))return libPage('A cylinder player',null,'A wind-up cylinder player with a brass horn, the kind that plays wax recordings. It is empty.',[['Keep looking',null]],'The cards on the desks say where the right cylinder is filed.');
  if(arLive().includes(DR_I(19,9))&&!b.party.includes('zev'))return libPage('A cylinder player',null,'Nova winds it and lowers the needle. Out comes a bell, very faint, and then voices, and then the Hush from the big speaker right beside it swallows them whole.',[['Hm',null]],'Switch off the speaker in the long room first. Its switch is on the far west wall.');
  const first=a.st==='in',zev=b.party.includes('zev');if(first){a.st='verse';if(zev)a.tune=true;S.folk=clamp(S.folk+3,-100,100);dmLearn('founding_hymn');feel('built');save(true)}
  if(sfxOn()){tone('sine',196,AU.ctx.currentTime+.1,2.2,.12,AU.sfx);tone('sine',392,AU.ctx.currentTime+.1,1.6,.05,AU.sfx);[294,330,349,392,349,330,294,262].forEach((f,i)=>tone('triangle',f,AU.ctx.currentTime+1.6+i*.4,.36,.05,AU.sfx))}
  sfx('discover');libPage('The third verse',null,`The needle crackles. Then the Harbour Bell rings, three hundred years ago, so clearly that ${b.party.includes('jon')?'Big Jon looks':'Nova looks'} round for it. After it, a crowd starts to sing, out of time and very happy.<br><br><i>So we sang it out where the harbour lay,<br>and the bell rang once for the founding day.<br>Ring it in the morning, ring it at the end:<br>this is our home, and the home will mend.</i><br><br>${zev?first?'Zev has his hand flat on the horn. "That is the end of the tune. It comes back home." He has all of it now.':'Zev sings the last line with them.':'Nova copies the words down. It is the end of the Hymn.'}`,
    [['Back to Lamplight Hall',()=>{closeModal();drSay('Now back to the door.',3)}],['Play it again',arPlay]],first?'The third and last verse of the Founding Hymn.':'')}
function arArrive(){const b=DR,a=S.dome.arch;if(a.st==='verse'&&b.p/DR_W>=12&&b.p%DR_W<=8)arBrann()}
function arBrann(){const b=DR,a=S.dome.arch,F=OUTFIT_ART.trooper;keys.clear();b.q=[];dmLearn('marshal_brann');sfx('alarm');
  libPage('Marshal Brann',F,'A man in a perfect grey coat is waiting at the staff door, with four Wardens behind him and his hands folded. "Marshal Brann. Good evening. You have been in the Archive with a stolen key, playing a recording the Governor had removed from the catalogue." He does not raise his voice. "I would like it, please."',
    [['Play it for him',()=>{a.brann='ally';a.st='done';S.folk=clamp(S.folk+2,-100,100);save(true);
      libPage('Marshal Brann',F,'Nova puts the needle down. The Bell rings. Then the crowd sings, and halfway through the second line Marshal Brann\'s lips start moving. He stops them. He does not manage to stop them for long. When it ends he looks at the floor for a while. "My mother sang that," he says. "In the Hall. I told myself it was only a song." He straightens his coat. "The seal is at the top of the Spire. When you go up, I will be on the door."',[['Thank you, Marshal',()=>{closeModal();drOut()}]],'Marshal Brann will help in the Lantern Spire.')}],
     ['Run for it',()=>{a.brann='foe';a.st='done';S.heat=clamp(S.heat+8,0,100);save(true);
      libPage('Marshal Brann',F,'Nova goes through the Wardens like a cat through a hedge, the crew behind him, the cylinder under his coat. Nobody is hurt. Behind them Marshal Brann does not shout. He only says, quite clearly, "I will see you at the Spire, then."',[['Back to Lamplight Hall',()=>{closeModal();drOut()}]],'Heat +8. The Spire will be harder to get into.')}]],'')}
function arTodo(){const a=S?.dome?.arch,o=S?.dome?.orch;if(!a||!o?.card||a.st==='done')return'';return a.st==='verse'?' The Bell Archive: take the cylinder back out past the staff door.':' The Bell Archive, across from Lamplight Hall: the Gardener\'s keycard opens its staff door, and the third verse is filed inside.'}
const arGot=()=>{const a=S.dome.arch;return[`speakers off ${a.sw.filter(Boolean).length}/3`,a.cab.includes('d')?'cylinder':''].filter(Boolean)};
function arLights(lights,T,at){const b=DR;for(const h of b.L.hush){const [sx,sy]=at(h);lights.push([sx+T/2,sy+T/2,1.4*T])}const [px,py]=at(b.L.play);lights.push([px+T/2,py,2*T])}
function arRings(T,at,t){const b=DR,a=S.dome.arch;cx.save();b.L.hush.forEach((h,k)=>{if(a.sw[k])return;const [sx,sy]=at(h),X=sx+T/2,Y=sy+T/2;for(let j=0;j<3;j++){const q=((t*.5+j/3)%1);cx.strokeStyle=`rgba(190,120,255,${.4*(1-q)})`;cx.lineWidth=3;cx.beginPath();cx.arc(X,Y,T*(.4+q*AR_HUSH),0,7);cx.stroke()}});
  if(b.hushed){cx.fillStyle=`rgba(90,40,140,${.12+.06*Math.sin(t*2)})`;cx.fillRect(0,0,VW,VH)}cx.restore()}
function arDraw(act,{T,at,t,x0,x1,y0,y1}){const b=DR,L=b.L,a=S.dome.arch,P=(k,x,y,w,h)=>{const i=dkImg(k);if(i)cx.drawImage(i,x,y,w,h)},fl=dkImg('o_floor');
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=DR_I(x,y),c=b.rows[y][x],[sx,sy]=at(i);
    if(c==='#'){const open=y+1<DR_H&&!b.solid[DR_I(x,y+1)],edge=DR_D.some(([dx,dy])=>x+dx>=0&&x+dx<DR_W&&y+dy>=0&&y+dy<DR_H&&!b.solid[DR_I(x+dx,y+dy)])||open;
      if(!edge){cx.fillStyle='#120c1c';cx.fillRect(sx,sy,T+.5,T+.5);continue}act.push({y:sy+T*.5,go:()=>P('o_wall',sx-.5,sy-T*.3,T+1,T*1.3)});continue}
    if(fl)cx.drawImage(fl,2,2,fl.width-4,fl.height-4,sx-.5,sy-.5,T+1,T+1);
    if(c==='E'){cx.fillStyle='rgba(255,170,90,.22)';cx.fillRect(sx,sy,T,T);cx.fillStyle='#FAF3E0';cx.font=`bold ${Math.round(T*.2)}px Impact,"Arial Black",sans-serif`;cx.textAlign='center';cx.fillText('HALL',sx+T/2,sy+T*.6);cx.textAlign='left'}
    if(c==='K')act.push({y:sy+T*.5,go:()=>P(b.solid[i]?'o_shut':'o_open',sx-T*.06,sy-T*.24,T*1.12,T*1.24)});
    if(c==='D'||c in AR_CARD)act.push({y:sy+T*.75,go:()=>{P('o_desk',sx-T*.1,sy-T*.1,T*1.2,T*.97);if(c in AR_CARD){cx.fillStyle='#FAF3E0';cx.fillRect(sx+T*.32,sy+T*.12,T*.34,T*.22);cx.strokeStyle=`rgba(255,230,140,${.5+.5*Math.sin(t*3)})`;cx.lineWidth=2;cx.strokeRect(sx+T*.3,sy+T*.1,T*.38,T*.26)}}});
    if(c in AR_CAB)act.push({y:sy+T*.8,go:()=>{P('o_cabinet',sx+T*.2,sy-T*.6,T*.6,T*1.45);cx.fillStyle='#FAF3E0';cx.beginPath();cx.arc(sx+T/2,sy-T*.35,T*.17,0,7);cx.fill();cx.fillStyle='#18181B';cx.font=`bold ${Math.round(T*.2)}px "Trebuchet MS",sans-serif`;cx.textAlign='center';cx.fillText({a:'⚓',b:'≈',c:'☼',d:'🔔',e:'><>',f:'★'}[c],sx+T/2,sy-T*.28);cx.textAlign='left';if(a.cab.includes(c)){cx.fillStyle='rgba(43,181,168,.6)';cx.fillRect(sx+T*.25,sy+T*.7,T*.5,T*.06)}}});
    if(c in AR_SW)act.push({y:sy+T*.5,go:()=>{P('o_switch',sx+T*.1,sy+T*.05,T*.8,T*.8);cx.fillStyle=a.sw[AR_SW[c]]?'#2bb5a8':'#e0473f';cx.beginPath();cx.arc(sx+T*.5,sy+T*.2,T*.08,0,7);cx.fill()}});
    if(c==='H')act.push({y:sy+T*.7,go:()=>{const on=!a.sw[L.hush.indexOf(i)];cx.fillStyle='#3a2f52';cx.fillRect(sx+T*.44,sy+T*.2,T*.12,T*.65);cx.fillStyle=on?'#9b6bd6':'#5b5468';cx.beginPath();cx.moveTo(sx+T*.5,sy+T*.35);cx.lineTo(sx+T*.15,sy-T*.05);cx.lineTo(sx+T*.85,sy-T*.05);cx.closePath();cx.fill();cx.strokeStyle='#18181B';cx.lineWidth=2;cx.stroke()}});
    if(c==='P')act.push({y:sy+T*.8,go:()=>{cx.fillStyle='#5a3a24';cx.fillRect(sx+T*.15,sy+T*.35,T*.7,T*.45);cx.fillStyle='#d9a441';cx.beginPath();cx.moveTo(sx+T*.5,sy+T*.35);cx.lineTo(sx+T*.1,sy-T*.35);cx.lineTo(sx+T*.6,sy-T*.45);cx.closePath();cx.fill();cx.strokeStyle='#18181B';cx.lineWidth=2;cx.stroke();if(['verse','done'].includes(a.st)){cx.fillStyle=`rgba(255,220,140,${.3+.2*Math.sin(t*4)})`;cx.beginPath();cx.arc(sx+T*.35,sy-T*.4,T*.2,0,7);cx.fill()}}})}}
/* ================= Vesperhold, part 5: the Lantern Spire, the seal and the Cold Vault ================= */
function spStart(){const r=S.dome,a=r.arch,F=DM_FACE.hester,ally=a.brann==='ally';
  dmBig('The Lantern Spire','dome',`The Spire stands over Vesperhold with its great lamp fixed at sunset. ${ally?'Marshal Brann is on the door, as he said, in his perfect grey coat. He opens it without a word.':'Wardens on every door, and Marshal Brann on the steps, waiting, patient as a lamppost.'}`,
    [...(ally?[['Walk in with Brann',()=>spTop('Brann walks the crew up two hundred steps as if they were very important prisoners. Wardens salute. Nobody asks.')]]:[]),
     ['Go up in the laundry cart',()=>libPage('Hester Wick',F,'"The cart goes up empty at nine," says Hester, "and tonight it will not be empty." She tucks a sheet over Nova\'s head. "Breathe through your nose. Do not sneeze."',[['Into the cart',()=>spTop('The cart rattles up the service lift. At the top, a Warden lifts the corner of a sheet, looks straight at a pair of boots, and decides he did not see them. The crew climbs out in the lamp room.')]])],
     ['Not yet',dmHall]],ally?'':'Marshal Brann is not on your side, so the front door is shut. Hester\'s laundry cart still goes up every night.')}
function spTop(t){const r=S.dome,zev=zevAboard(),tunes=dmTunes();
  libPage('The lamp room',null,`${t}<br><br>The top of the Spire is all brass and glass: the great lamp, stuck. Beside it, the Hush transmitter hums, and under it is the seal's console, with a grille marked <b>SING</b>.`,
    [...(zev&&tunes?[['Zev plays the Founding Hymn',()=>spSing('Zev unslings the Veyra, finds the note, and plays all three verses straight into the Hush transmitter. Every speaker in Vesperhold plays the Founding Hymn instead of the Hush. In the street below, people stop. Then they sing.')]]:[]),
     ['Radio the Hall: start the organ',()=>spSing('Nova calls Lamplight Hall on the Wardens\' own radio. Down in the Pump Cathedral the wheels are set right, I and II open and III shut, and the organ starts. Hester\'s whole Hall sings the words Nova brought them, and the transmitter carries it to every speaker in the city.')]],
    zev&&tunes?'':zev?'Zev did not hear any verse played, so he does not know the tune. The pump organ does.':'Zev is not aboard. The pump organ in the Cathedral knows the tune.')}
function spSing(t){const r=S.dome;dmLearn('cold_vault');sfx('discover');
  if(sfxOn())[392,440,494,523,494,440,392,330,349,392,330,294,262].forEach((f,i)=>{tone('triangle',f,AU.ctx.currentTime+.2+i*.38,.36,.06,AU.sfx);tone('sine',f/2,AU.ctx.currentTime+.2+i*.38,.36,.04,AU.sfx)});
  libPage('The seal',null,`${t}<br><br>On the last line the console clicks. Far overhead, something enormous unlocks. The dome's sky panels start, very slowly, to turn, and the great lamp on the Spire swings away from sunset for the first time in two months.<br><br>A door slams far below. "Dray," says Will. "Going down. To the Cold Vault."`,
    [['After him',spVault]])}
function spVault(){const r=S.dome,ally=r.arch.brann==='ally';
  dmBig('The Cold Vault','hall',`Under the Spire it is very cold and very blue. Rows of stasis pods, and in them the founding engineers of Vesperhold, asleep since the dome was raised. Governor Selwyn Dray is at the master console with a pen and a long contract, and two Meridian Combine men are uncoupling the first pod. "It is signed," says Dray, pleasantly. "I signed it for the city. Somebody had to."${ally?' Behind the crew, Marshal Brann clears his throat.':''}`,
    [['Wake the founders',()=>spEnd('founders')],['Bring the city down to see',()=>spEnd('city')]],'Either way, Dray loses. The choice is how Vesperhold remembers it.')}
function spEnd(k){const r=S.dome,ally=r.arch.brann==='ally';r.end=k;r.st='free';S.folk=clamp(S.folk+(k==='founders'?12:10),-100,100);S.credits+=250;feel('free');sfx('reward');dmLearn('cold_vault');save(true);
  const t=k==='founders'?'Nova pulls the master wake lever. Forty pods hiss open at once. The founding engineers of Vesperhold sit up, blinking, three hundred years late for breakfast, and the oldest of them reads the contract over Dray\'s shoulder. "This is not your vault to sign," she says. "It was never anybody\'s. That was the point." The Combine men put the pod back very carefully and leave.'
    :'Nova props the Spire doors open and Will runs to the Hall. Twenty minutes later the Cold Vault is full of people in their coats, Hester at the front with her ladle, and Nell Culvert at the back with a bag of somebody\'s rubbish. Nobody says anything. They just look at Dray. Dray puts the pen down. The Combine men leave by the back stairs.';
  libPage('Vesperhold is free',null,`${t}<br><br>${ally?'Marshal Brann takes the contract out of Dray\'s hands, folds it once and puts it in his own pocket. "I will keep this," he says. "As a record." ':''}By morning the sky panels have turned all the way, and for the first time in two months the sun comes up over Vesperhold.`,
    [['Out into the morning',()=>{closeModal();domeApron();toast('Operation 08 complete: Vesperhold is free. Folk Hero and 250 credits',4800)}]],'Operation 08 is complete. Folk Hero +'+(k==='founders'?12:10)+', 250 credits from the city.')}
