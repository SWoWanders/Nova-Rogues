/* ================= Gimbal at work =================
   Tap Gimbal aboard the Merry Lark to talk, send him to minor repairs or chores, or open his brain plate.
   A minor fault turns up every few days. Nobody on it for FUSE days, and it becomes a real breakdown: a worn-out ship part (ship.js), hull damage or lost fuel.
   Gimbal repairs for free. Crew who can repair (FIXERS) do it too, slower, and for 1 Parts each.
   Work is measured in seconds of play; a day going by is worth NIGHT_WORK seconds. Everything lives in S.gim.
   On stand-by (S.gim.rest) he rests on his charging pad and says nothing by himself; a job he is sent to still gets done. His mute and volume are settings of the device (SET.gimMute, SET.gimVol). */
const FUSE=4,NIGHT_WORK=90,FAULT_MAX=4;
// at: where Gimbal stands, fx: where it sparks, both in ship units; hits: what breaks if it is left
const FAULT={
  belt:{t:'Slipping pump belt',at:[585,1535],fx:[590,1585],k:'steam',w:62,hits:'engine',see:'It squeals like a gull with a grudge.',did:'The pump belt is tight. It has stopped singing. I will miss the high part.'},
  clamp:{t:'Loose exhaust clamp',at:[680,1535],fx:[715,1545],k:'steam',w:60,hits:'engine',see:'Two turns of a wrench. Or one turn of a planet, if it falls off.',did:'Exhaust clamp: clamped. It put up a small argument.'},
  fuse:{t:'Flickering shield fuse',at:[745,1535],fx:[800,1540],k:'spark',w:40,hits:'shield',see:'On, off, on, off. It cannot make up its mind.',did:'New shield fuse in. The old one is in a drawer, resting.'},
  tube:{t:'Foggy scanner tube',at:[655,330],fx:[665,170],k:'spark',w:54,hits:'scanner',see:'Everything on it looks like soup. Some of it might be soup.',did:'The scanner tube is clear. I can see for miles. It is mostly nothing.'},
  wire:{t:'Crackling radio wire',at:[255,745],fx:[246,640],k:'spark',w:50,hits:'comms',see:'The radio is picking up somebody else\'s supper order.',did:'Radio wire mended. Nobody else\'s supper is our business now.'},
  cord:{t:'Frayed headset cord',at:[585,325],fx:[560,190],k:'spark',w:44,hits:'comms',see:'Something chewed it. I am not accusing anyone. I have no teeth.',did:'The headset cord is whole. I tied a bow in it. The bow is structural.'},
  seam:{t:'Whistling hull seam',at:[450,1325],fx:[470,1150],k:'steam',w:62,hits:'hull',see:'The hull should not whistle. It does not know any tunes.',did:'The hull seam is shut. I drew a small smile on the weld.'},
  drip:{t:'Dripping fuel line',at:[600,1440],fx:[572,1420],k:'drip',w:46,hits:'tank',see:'One drop every nine seconds. I have been counting. All night.',did:'The fuel line is dry. I put the drops back. All of them.'}};
const HULL_LEAK=20,TANK_LEAK=3;
const hitText=h=>h==='hull'?`the seam opens, and the hull loses ${HULL_LEAK}%`:h==='tank'?`the line splits, and up to ${TANK_LEAK} fuel is lost`:`the ${BAYS[h].name.toLowerCase()} breaks down and needs a new part`;
// every: days until it needs doing again; at: the places he works his way round; sour: what the crew feels about a big pile (CREW care in loyalty.js)
// mess: what lies about at each of the three stages, as [picture, x, y of its foot, width on screen], in ship units
const CHORE={
  sweep:{t:'Sweep the decks',every:3,at:[[560,890],[680,900],[675,1045],[565,1035]],sour:'dirt',pic:'dirt',due:['Dust, crumbs, one sock.','Somebody swept it into a pile and left. The pile is settling in.','The pile is so big that it has its own weather. I have given it a name.'],did:'The decks are swept.',
    mess:[[['dirt1',560,900,44],['dirt1',682,1052,40]],[['dirt2',680,905,58],['dirt1',560,1050,46],['dirt2',610,700,50],['dirt1',650,1250,44]],[['dirt3',566,915,84],['dirt2',686,1056,62],['dirt3',612,705,76],['dirt2',650,1262,60],['dirt1',640,470,46],['dirt1',605,1345,46]]]},
  dishes:{t:'Wash the dishes',every:2,at:[[850,955],[800,1030]],sour:'dishes',pic:'dish',due:['A few plates by the sink.','The sink is full. I can no longer find the taps.','The stack is taller than I am, and it leans. We all walk past it very quietly.'],did:'The dishes are clean. One cup was only a cup-shaped stain.',
    mess:[[['dish1',842,897,34]],[['dish2',845,902,54]],[['dish3',845,908,72],['dish2',955,905,46]]]},
  laundry:{t:'Do the laundry',every:3,at:[[215,1040],[385,1040]],sour:'laundry',pic:'wash',due:['Two socks and a shirt, in the sickbay. They are not well.','The sickbay is filling up. I took its temperature. It is damp.','The pile is a mountain now. There is a boot on the summit. I do not know whose.'],did:'The laundry is done. There were eleven socks. There are now nine.',
    mess:[[['wash1',300,1040,46]],[['wash2',300,1046,80]],[['wash3',300,1052,116]]]},
  dials:{t:'Dust the cockpit',every:4,at:[[585,325],[660,325]],pic:'web',due:['Somebody has drawn a face in the dust on the fuel gauge.','There is a cobweb on the console. Its owner looks settled.','I think the spider is flying the ship.'],did:'The cockpit shines. We are lower on fuel than we thought, but beautifully.',
    mess:[[['web',478,205,34]],[['web',480,215,52],['web',764,205,-38]],[['web',484,228,72],['web',758,222,-64],['dirt1',620,330,44]]]},
  bunks:{t:'Make the bunks',every:3,at:[[850,1330],[930,1330]],sour:'beds',pic:'bed',due:['A quilt is on the floor. The floor looks comfortable.','Two quilts, and nobody remembers which is whose.','It is a nest now. I looked for eggs.'],did:'The bunks are made. The corners are so square that one of them is a cube.',
    mess:[[['bed1',866,1338,72]],[['bed2',872,1344,92]],[['bed2',872,1346,116],['bed1',790,1290,56]]]}};
// 0 clean, 1 due, 2 a big pile (2 days late, and the crew starts to mind), 3 out of hand (4 days late)
const messStage=k=>{const n=choreIn(k);return n>0?0:n>-2?1:n>-4?2:3};
const MINDS=k=>Object.keys(CREW).filter(w=>crewOn(w)&&(CREW[w].care[CHORE[k].sour]?.[0]||0)<0).map(w=>CREW[w].name);
const FIXERS={maren:{n:'Lady Maren',s:140,on:()=>marenAboard(),go:'"Finally," she says, and has the panel open before you finish asking.',did:'"Done properly. Nobody touch it."'},
  benny:{n:'Brother Benny',s:200,on:()=>bennyAboard(),go:'He tucks a spoon behind one ear and a wrench behind the other. "Watch the soup."',did:'"Mended. If it smells of onions, that is normal."'}};
// the two halves of his brain, and what each level costs and gives (seconds a job)
const WIRE_COST=[25,50,90,150,225];
const LOBE=[{id:'fix',t:'Repairs',s:[80,60,44,32,22,14],col:'#5ff2e4',say:'"My hands feel quicker. Look. Look. You missed it."'},{id:'tidy',t:'Chores',s:[60,45,33,24,16,10],col:'#ffc04d',say:'"I can suddenly see all the dust. ALL the dust. Thank you?"'}];
const MOODS=['Quiet hum','Awake','Curious','Busy','Bright ideas','Sparkling','Humming in chords','Lightning','Fireworks','Brilliant','A whole galaxy'];

/* ---------------- state ---------------- */
function addV23(o){o.gim={met:false,next:3,faults:[],jobs:[],left:0,crew:{},did:{sweep:-2,dishes:0,laundry:0,dials:-1,bunks:0},up:[0,0],told:[],n:0};o.schema=23;return o}
const jobOk=j=>typeof j==='string'&&(j[0]==='f'?!!FAULT[j.slice(2)]:j[0]==='c'&&!!CHORE[j.slice(2)]);
const badGim=g=>{const num=Number.isFinite;return !g||g.rest!==undefined&&typeof g.rest!=='boolean'||!num(g.next)||!num(g.left)||!num(g.n)||!Array.isArray(g.faults)||g.faults.some(f=>!f||!FAULT[f.k]||!num(f.day))||!Array.isArray(g.jobs)||!g.jobs.every(jobOk)||!Array.isArray(g.told)||!g.told.every(jobOk)
  ||!Array.isArray(g.up)||g.up.length!==2||g.up.some(u=>!Number.isInteger(u)||u<0||u>5)||!g.did||Object.keys(CHORE).some(k=>!num(g.did[k]))||!g.crew||Object.entries(g.crew).some(([w,c])=>!FIXERS[w]||!c||!FAULT[c.k]||!num(c.left))};
const jobSecs=j=>LOBE[j[0]==='f'?0:1].s[S.gim.up[j[0]==='f'?0:1]];
const jobName=j=>(j[0]==='f'?FAULT:CHORE)[j.slice(2)].t,jobDid=j=>(j[0]==='f'?FAULT:CHORE)[j.slice(2)].did;
const fixerOf=k=>Object.keys(S.gim.crew).find(w=>S.gim.crew[w].k===k),faultBusy=k=>S.gim.jobs.includes('f:'+k)||!!fixerOf(k);
const faultsOpen=()=>S.gim.faults.filter(f=>!faultBusy(f.k)),daysLeft=f=>Math.max(1,f.day+FUSE-S.day);
const choreIn=k=>S.gim.did[k]+CHORE[k].every-S.day,choreDue=k=>choreIn(k)<=0;
const aboard=()=>scene==='room'&&!!ROOM?.ship;
const jobPic=n=>`<img class="gpic" src="${SHIP_ART[n]}" alt="" width="74" height="74">`;
const roughTime=s=>s>=55?`about ${Math.max(1,Math.round(s/30)/2)} minute${s>=75?'s':''}`:`about ${Math.max(5,Math.round(s/5)*5)} seconds`;

/* ---------------- the days ---------------- */
let GIM_NEWS=[],WEAR_WHY='';
function gimDay(){const G=S.gim;if(!G)return;gimWork(NIGHT_WORK,true);
  for(const k in CHORE)if(CHORE[k].sour&&messStage(k)>1)feel(CHORE[k].sour);   // big piles wear the crew down, day by day
  // nobody on it for too long: it breaks. Hollow Rock's first deliveries come first, so nothing breaks before those are done
  for(const f of [...G.faults]){if(S.day-f.day<FUSE||faultBusy(f.k)||S.colony.phase===1)continue;const F=FAULT[f.k],h=F.hits;
    if(h==='hull'){S.hull=Math.max(Math.min(S.hull,15),S.hull-HULL_LEAK);GIM_NEWS.push(f.k)}
    else if(h==='tank'){S.tank=Math.max(Math.min(S.tank,hopFuel(true)),S.tank-TANK_LEAK);GIM_NEWS.push(f.k)}
    else{if(S.wear.sys)continue;WEAR_WHY=`${F.t}: left too long. `;wearOut(h);WEAR_DUE=true}   // only one part is ever worn out at a time
    dropFaults(q=>q===f.k||FAULT[q].hits===h&&BAYS[h])}
  if(S.day<G.next||S.colony.phase===1&&S.day<5&&!(S.colony.given.food+S.colony.given.fuel))return;
  const r=mulberry((S.seed^Math.imul(S.day+11,0x9e3779b1))>>>0),ks=Object.keys(FAULT).filter(k=>!G.faults.some(f=>f.k===k||FAULT[f.k].hits===FAULT[k].hits)&&S.wear.sys!==FAULT[k].hits);
  const grubby=Object.keys(CHORE).filter(k=>choreIn(k)<=-2).length>=2;G.next=S.day+(grubby?2:3);
  if(!ks.length||G.faults.length>=FAULT_MAX)return;
  const k=ks[r()*ks.length|0];G.faults.push({k,day:S.day});gimCard('worried',`Minor repair: ${FAULT[k].t.toLowerCase()}`)}
function dropFaults(is){const G=S.gim,j0=G.jobs[0];G.faults=G.faults.filter(f=>!is(f.k));G.jobs=G.jobs.filter(j=>j[0]!=='f'||!is(j.slice(2)));if(G.jobs[0]!==j0)G.left=G.jobs.length?jobSecs(G.jobs[0]):0;for(const w in G.crew)if(is(G.crew[w].k))delete G.crew[w]}
function gimBroke(k){const h=FAULT[k].hits;sfx('lose');if(!S.gim.rest)gimBeep('sad');save(true);
  openModal(`<h2 class="h">${h==='hull'?'The seam has opened':'The fuel line has split'}</h2>${gimbal('worried',h==='hull'?'"The whistling has stopped. That is because it is now a hole. I have put a cushion in it."':'"It is not dripping any more. It was more of a waterfall. I have tied it in a knot."')}<p>The ${FAULT[k].t.toLowerCase()} was left for ${FUSE} days. ${h==='hull'?`The hull is down to <b>${S.hull}%</b>. The Ship Parts Shop can mend it.`:`The tank is down to <b>${S.tank}/${TANK_MAX}</b>.`}</p><p class="small">Send Gimbal while a repair is still minor, and this does not happen.</p><div class="row"><button class="pri" data-close>Next time, sooner</button></div>`)}

/* ---------------- the work ---------------- */
function gimSend(j){const G=S.gim;if(G.jobs.includes(j))return;
  // repairs go ahead of chores, but he finishes what is in his hands first
  let i=G.jobs.length;if(j[0]==='f'){const c=G.jobs.findIndex((q,n)=>n>0&&q[0]==='c');if(c>0)i=c}
  G.jobs.splice(i,0,j);if(G.jobs.length===1)G.left=jobSecs(j)}
function gimRecall(){S.gim.jobs=[];S.gim.left=0}
function crewSend(w,k){if(S.cargo.parts<1||S.gim.crew[w])return;S.cargo.parts--;S.gim.crew[w]={k,left:FIXERS[w].s}}
function gimWork(dt,night){const G=S.gim;let left=dt;
  while(left>0&&G.jobs.length){if(!night&&aboard()&&ROOM.g?.mode!=='work')break;const u=Math.min(left,G.left);G.left-=u;left-=u;if(G.left>1e-6)break;gimDone()}
  for(const w in G.crew){const c=G.crew[w];if(!FIXERS[w].on()){delete G.crew[w];continue}if((c.left-=dt)>0)continue;delete G.crew[w];G.faults=G.faults.filter(f=>f.k!==c.k);sfx('reward');crewCard(w,`${FAULT[c.k].t}: mended`);if(!night)save(true)}}
function gimDone(){const G=S.gim,j=G.jobs.shift(),k=j.slice(2);G.n++;
  if(j[0]==='f')G.faults=G.faults.filter(f=>f.k!==k);
  else{G.did[k]=S.day;if(!Object.keys(CHORE).some(choreDue))feel('tidy')}
  if(k==='sweep')S.credits+=G.coins=2+(S.day*7+G.n)%4;
  if(!G.rest){G.told.push(j);if(G.told.length>8)G.told.shift()}G.left=G.jobs.length?jobSecs(G.jobs[0]):0;
  if(!aboard()||G.rest)gimCard('happy',`${jobName(j)}: done${G.rest&&k==='sweep'?`, ${G.coins} credits found`:''}`);if(G.rest)G.coins=0;save(true)}
let gimT=0;
function gimTick(dt){if(!S||modalOpen()||scene!=='city'&&scene!=='room'&&scene!=='flight')return;gimWork(dt);
  if(scene==='flight'||wig&&wig.live||scene==='city'&&(TRP.some(m=>m.st==='chase')||MUG.some(m=>m.st==='chase'||m.st==='notice'))){gimT=1.2;return}
  if((gimT-=dt)>0)return;gimT=.6;
  if(WEAR_DUE){WEAR_DUE=false;P.path=null;keys.clear();return wearNote()}
  if(GIM_NEWS.length){P.path=null;keys.clear();gimBroke(GIM_NEWS.shift())}}
function noteCard(img,alt,t){const d=document.createElement('div');d.className='fl';d.innerHTML=`<img src="${img}" alt="${alt}" width="34" height="28"><b>${esc(t)}</b>`;const w=$('feel');w.appendChild(d);while(w.children.length>3)w.firstChild.remove();setTimeout(()=>d.remove(),4200)}
function gimCard(mood,t){noteCard(SHIP_ART['gimbal_'+mood],'Gimbal',t);if(!S.gim.rest)gimBeep(mood==='happy'?'done':mood)}
const crewCard=(w,t)=>noteCard(CREW[w].face[CREW[w].glad],FIXERS[w].n,t);
// what he says when he is back at Nova's side
function gimReport(){const G=S.gim,t=G.told;G.told=[];const l=t[t.length-1],coin=t.includes('c:sweep')&&G.coins?` I found ${G.coins} credits and a button. You may have the credits.`:'';G.coins=0;save(true);
  gimBeep('done');roomSay(t.length===1?`Bweep! ${jobDid(l)}${coin}`:`Bweep! ${t.length} jobs done. ${jobDid(l)}${coin}`,'gimbal')}
function gimTodo(){const o=faultsOpen();if(!o.length)return '';const f=o.reduce((a,b)=>daysLeft(b)<daysLeft(a)?b:a);return ` ${o.length>1?`${o.length} minor repairs`:`Minor repair`} aboard the Merry Lark: ${FAULT[f.k].t.toLowerCase()}${S.colony.phase>1&&daysLeft(f)===1?', about to break':''}. Send Gimbal.`}

/* ---------------- his voice ----------------
   Recorded robot sounds (sounds/gimbal, cut by gimbal_voice.py), a few for each mood, never the same one twice running.
   They live inside the page. Until the browser has unpacked them he uses the older chirps in TUNE. */
const VOICE_SRC=__GIM_VOICE__;
const VOICE={hello:['hello','hey'],ask:['ponder','huh','oh'],happy:['whoop','warble','yip'],curious:['curious','ponder','huh'],worried:['grumble','pop'],sleepy:['sigh','mm','hum'],
  story:['tale','whoop','warble'],done:['whoop','warble','yip'],sad:['sigh','grumble'],wow:['wow'],warn:['zip','yip'],murmur:['hum','oh','huh','mm']};
const TUNE={hello:[7,12,10,14,19],ask:[12,9,14],chat:[5,9,7,12,4,10],done:[12,16,19,24],sad:[9,7,4],wow:[0,7,12,16,19,24,28,31]},TUNE_AS={happy:'done',worried:'sad',sleepy:'sad',warn:'ask',murmur:'ask'};
const GV={buf:{},load:null,src:null,gain:null,last:{},said:[]},GV_VOL=.9;
function voiceLoad(){if(GV.load||!AU.ctx)return;
  GV.load=Promise.all(Object.entries(VOICE_SRC).map(([k,b])=>new Promise(y=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    AU.ctx.decodeAudioData(u.buffer,d=>{GV.buf[k]=d;y()},()=>y())})))}
// everything he sounds goes through one gain of his own, so a change is heard at once, also in the middle of a sound
const gimVol=()=>SET.gimMute?0:Number.isFinite(SET.gimVol)?clamp(SET.gimVol,0,100)/100:1;
function gimBus(){if(!AU.gim){AU.gim=AU.ctx.createGain();AU.gim.gain.value=gimVol();AU.gim.connect(AU.sfx)}return AU.gim}
function gimSetVol(){saveSet();if(AU.ctx)gimBus().gain.setTargetAtTime(gimVol(),AU.ctx.currentTime,.02)}
function gimBeep(k,vol=1){if(!AU.ctx||!SET.sound||!gimVol()||AU.ctx.state!=='running')return;voiceLoad();
  const t=AU.ctx.currentTime,ready=VOICE[k].filter(n=>GV.buf[n]);if(!ready.length)return gimChirp(TUNE[k]||TUNE[TUNE_AS[k]]||TUNE.chat,t);
  const L=ready.length>1?ready.filter(n=>n!==GV.last[k]):ready,n=GV.last[k]=L[Math.random()*L.length|0];
  if(GV.src){GV.gain.gain.setTargetAtTime(0,t,.015);GV.src.stop(t+.09)}   // one mouth: a new sound cuts off the old one
  const s=AU.ctx.createBufferSource(),g=AU.ctx.createGain();s.buffer=GV.buf[n];s.playbackRate.value=.96+Math.random()*.08;g.gain.value=GV_VOL*vol;s.connect(g);g.connect(gimBus());
  s.onended=()=>{g.disconnect();if(GV.src===s)GV.src=GV.gain=null};s.start(t);GV.src=s;GV.gain=g;GV.said.push(n);if(GV.said.length>20)GV.said.shift()}
function gimChirp(n,t){n.forEach((s,i)=>{const f=330*Math.pow(2,s/12),a=t+i*.085;tone(i%3===1?'triangle':'square',f,a,.075,i%3===1?.1:.035,gimBus(),f*(i%2?.86:1.16))})}
const gimSays=(mood,beep,t)=>`<div class="gim"><img src="${SHIP_ART['gimbal_'+mood]}" alt="Gimbal" width="112" height="92"><div class="bubble"><span class="beep">${beep}</span>${t}</div></div>`;

/* ---------------- talking to him ---------------- */
const pages=(html,opts)=>{if(modalOpen())$('modal').classList.remove('on');onClose=null;keys.clear();P.path=null;openModal(html,{close:()=>save(true),...opts})};
const leaveBtn=t=>`<button data-close>${t}</button>`;
let gimHi=0;
function openGimbal(){const G=S.gim,o=faultsOpen(),due=Object.keys(CHORE).filter(k=>choreDue(k)&&!G.jobs.includes('c:'+k)),busy=G.jobs.length,rest=G.rest;G.met=true;gimBeep(rest?'sleepy':busy?'curious':'hello');
  const hi=[['Bweep! Boop-a-doop?','What can I do for you?'],['Beep-beep. Boooop?','You called? I was right here. I am always right here.'],['Boop. Bip-bip-bweee?','How may I be useful, or at least decorative?'],['Bzzt. Beep! Boop?','Ready. One eye is readier than the other.']][gimHi++%4];
  pages(`<h2 class="h">Gimbal</h2>${rest?gimSays('sleepy','Mm. Bip... mm.',busy?'"One job. Then back to the pad. You will not even notice me."':'"Resting. One eye is open. It is the one that does not work."'):busy?gimSays('curious','Bip. Bip. Bip.','"Working! I can listen and work. Watch me."'):gimSays('happy',hi[0],`"${hi[1]}"`)}
  ${busy?`<p><b>Now:</b> ${jobName(G.jobs[0])}, ${roughTime(G.left)} left.${busy>1?` Then: ${G.jobs.slice(1).map(jobName).join(', ')}.`:''}</p>`:''}
  ${rest?'<p class="small">Gimbal is on stand-by. He keeps quiet and stays on his charging pad, but he still does a job if you send him.</p>':''}
  <div class="gmenu">${rest?'<button class="pri" id="gmW">Wake him up</button>':''}<button ${rest?'':'class="pri"'} id="gmC">Chat with him</button><button id="gmF">Minor repairs${o.length?` <b class="cnt">${o.length}</b>`:''}</button><button id="gmT">Ship chores${due.length?` <b class="cnt">${due.length}</b>`:''}</button><button class="teal" id="gmB">Brain plate, stand-by and sound</button>${busy?'<button id="gmX">Call him back</button>':''}${leaveBtn('Nothing for now')}</div>`);
  $('gmC').onclick=()=>gimChat();$('gmF').onclick=()=>gimRepairs();$('gmT').onclick=()=>gimChores();$('gmB').onclick=()=>gimBrain();
  if($('gmW'))$('gmW').onclick=()=>gimRest(false);
  if($('gmX'))$('gmX').onclick=()=>{gimRecall();sfx('tap');closeModal()}}
// stand-by on or off. The window closes, so Nova can see him go or come
function gimRest(on){const G=S.gim,busy=G.jobs.length;G.rest=on;G.met=true;closeModal();save(true);
  const t=on?busy?'I will finish this first. Then my pad. Then quiet.':'Stand-by. My pad is by the engine room, if you want me.':['Bweep! I dreamed about a very large battery.','Bweep! Awake. Did I miss a birthday?','Bweep! Fully charged. Both eyes. Well. One and a half.'][S.day%3];
  gimBeep(on?'sleepy':'happy');if(aboard())roomSay(t,'gimbal');else toast(on?'Gimbal is on stand-by':'Gimbal is awake')}
const TALK=[
  {q:'How are you?',a:()=>[['happy','Boop! Beep-a-deep.','I am at ninety-four percent. The other six percent is dents, and I like the dents.'],['curious','Bip? Boop. Boop.','I checked. I am fine. I checked again, because you asked so nicely.'],
    S.hull<50?['worried','Bzzzt. Boo-oop.','I am fine. The ship is not. I can feel the wind in places where there should be no wind.']:['happy','Bweee!','The hull is whole, the kettle is on, and nobody is chasing us. I have written down the time.']]},
  {q:'What is wrong with your eye?',a:()=>[['sleepy','Bzt. Bip... bzt.','The left one? It sees things slightly late. So I always get to look at you twice.'],['curious','Boop-bzt!','Somebody offered to fix it once. But it is the eye I had when I first saw the stars. I am keeping it.'],['sleepy','Bip. Bzzzt. Bip.','It sees things late. Right now it is still showing me last Tuesday.']]},
  {q:'What do you do all day?',a:()=>[['happy','Beep, beep, boop!',S.gim.n?`I have finished ${S.gim.n} job${S.gim.n>1?'s':''} for you. I keep the list under my lid, next to the warm part.`:'I wait for something to break. Nothing personal. I just like being asked.'],['curious','Bip-bip-bip.','I count the rivets. Yesterday there was one more. I am not worried. I am a little worried.'],['happy','Boo-weep.','I follow you. You walk like somebody with a plan. Is there a plan?']]},
  {q:'Tell me a joke',a:()=>[['happy','Bweep-bweep-BWEEP!','Why did the bolt leave the ship? It was tired of the same old turns. I will wait while you laugh.'],['happy','Bip! Boop?','Knock knock. No, wait, do not open it. We are in space.'],['curious','Boop. Boop. ...Boop.','A robot walks into a bar. It was a low bar. I have a dent from it, here.']]},
  {q:'What do you think of the crew?',a:()=>{const L=[];if(crewOn('jon'))L.push(['happy','BOOP. Boop.','Big Jon says good morning to me. Every morning. He bends down for it.']);if(crewOn('benny'))L.push(['curious','Bip-a-bip!','Brother Benny gives me a bowl at supper. I hold it. It is my favourite part of the day.']);if(crewOn('will'))L.push(['curious','Bip? Bip!','Will and I are playing hide and seek. It started eleven days ago.']);if(crewOn('zev'))L.push(['happy','Bwee-ooo-eee!','Zev taught me a song. I know all of the beeps.']);if(crewOn('maren'))L.push(['happy','Beep. Beep. Beep.','Lady Maren labelled me. It says "Mostly Reliable". I polish it.']);
    return L.length?L:[['sleepy','Boop.','It is just you and me. That is a good size for a crew. There is room for more, though. I kept some chairs.']]}}];
const talkAt={};
function gimChat(i){let say=null;if(i!==undefined){const A=TALK[i].a(),n=talkAt[i]=(talkAt[i]??-1)+1;say=A[n%A.length]}gimBeep(!say?'curious':say[0]==='happy'&&say[2].length>90?'story':say[0]);
  pages(`<h2 class="h">Gimbal</h2>${say?gimSays(say[0],say[1],`"${say[2]}"`):gimSays('curious','Bip-bip?','"A chat? With me? I have been practising for this."')}<div class="gmenu">${TALK.map((t,n)=>`<button data-q="${n}">${t.q}</button>`).join('')}<button id="gmK">Something else</button>${leaveBtn('Thank you, Gimbal')}</div>`);
  $('mp').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>gimChat(+b.dataset.q));$('gmK').onclick=()=>openGimbal()}
function gimRepairs(){const G=S.gim,o=faultsOpen(),helpers=Object.keys(FIXERS).filter(w=>FIXERS[w].on());gimBeep(o.length?'worried':G.faults.length?'happy':'sleepy');
  const row=f=>{const F=FAULT[f.k],by=fixerOf(f.k),q=G.jobs.indexOf('f:'+f.k),n=daysLeft(f),safe=S.colony.phase===1;
    return `<div class="gjob ${!by&&q<0&&n===1&&!safe?'hot':''}">${jobPic('broke_'+f.k)}<b>${F.t}</b><p>${F.see}</p>${by?`<p class="on">${FIXERS[by].n} is on it: ${roughTime(G.crew[by].left)} left.</p>`:q===0?`<p class="on">Gimbal is on it: ${roughTime(G.left)} left.</p>`:q>0?'<p class="on">Next on Gimbal\'s list.</p>'
      :`<p class="small">${safe?'Can wait a while. Later on, if a repair is left':n===1?'<b>About to break.</b> If nobody starts today':`If nobody starts within ${n} days`}, ${hitText(F.hits)}.</p><div class="row"><button class="pri" data-g="${f.k}">Send Gimbal</button>${helpers.map(w=>`<button data-w="${w}" data-k="${f.k}" ${S.cargo.parts<1||G.crew[w]?'disabled':''}>${FIXERS[w].n} (1 Parts)</button>`).join('')}</div>`}</div>`};
  pages(`<h2 class="h">Minor repairs</h2>${G.faults.length?gimSays(o.length?'worried':'happy',o.length?'Bip! Bip! Bzzt!':'Bweep!',o.length?'"Small troubles. They turn into big troubles if nobody mends them. Send me."':'"Everything broken has somebody on it."'):gimSays('sleepy','Boop...','"Nothing is broken. I have looked twice. I am trying to be happy about it."')}
  ${G.faults.length?`<p class="small">Gimbal works for free and takes ${roughTime(jobSecs('f:belt'))} a repair.${helpers.length?` ${helpers.map(w=>FIXERS[w].n).join(' and ')} can repair too, but ${helpers.length>1?'take':'takes'} longer and use${helpers.length>1?'':'s'} 1 Parts each time (you have ${S.cargo.parts}).`:''}</p>`:''}
  ${G.faults.map(row).join('')}<div class="row">${o.length>1?'<button class="pri" id="gmA">Send Gimbal to all of them</button>':''}<button id="gmK">Something else</button>${leaveBtn('Close')}</div>`);
  const sent=()=>{save(true);if(faultsOpen().length)gimRepairs();else{gimBeep('done');closeModal();if(!aboard())toast('Gimbal is on his way')}};
  $('mp').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{gimSend('f:'+b.dataset.g);sent()});
  $('mp').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const w=b.dataset.w;crewSend(w,b.dataset.k);save(true);sfx('tap');
    pages(`<h2 class="h">${FIXERS[w].n}</h2><div class="gim"><img src="${CREW[w].face[CREW[w].ok]}" width="92" height="92" alt="${FIXERS[w].n}"><div class="bubble">${FIXERS[w].go}</div></div><p>${FAULT[b.dataset.k].t}: ${roughTime(FIXERS[w].s)}.</p><div class="row">${faultsOpen().length?'<button id="gmR">More repairs</button>':''}${leaveBtn('Good')}</div>`);if($('gmR'))$('gmR').onclick=()=>gimRepairs()});
  if($('gmA'))$('gmA').onclick=()=>{for(const f of faultsOpen().sort((a,b)=>a.day-b.day))gimSend('f:'+f.k);sent()};$('gmK').onclick=()=>openGimbal()}
function gimChores(){const G=S.gim,ks=Object.keys(CHORE),due=ks.filter(k=>choreDue(k)&&!G.jobs.includes('c:'+k));gimBeep(due.length?'happy':'sleepy');
  pages(`<h2 class="h">Ship chores</h2>${due.length?gimSays('happy','Bweep-a-bweep!','"Chores! I have a cloth. I have always had a cloth."'):gimSays('sleepy','Boooop.','"All clean, or about to be. I may look at it for a while."')}
  <p class="small">A clean ship breaks less often. Big piles bring the crew's morale down, day by day. ${roughTime(jobSecs('c:sweep')).replace('a','A')} a chore.</p>
  ${ks.map(k=>{const C=CHORE[k],q=G.jobs.indexOf('c:'+k),n=choreIn(k),st=messStage(k),who=st>1?MINDS(k):[];return `<div class="gjob ${st===3&&q<0?'hot':''}">${st?jobPic('mess_'+C.pic+(C.pic==='web'?'':Math.min(st,C.pic==='bed'?2:3))):''}<b>${C.t}</b>${q===0?`<p class="on">Gimbal is on it: ${roughTime(G.left)} left.</p>`:q>0?'<p class="on">On Gimbal\'s list.</p>':n<=0?`<p>${C.due[st-1]}</p>${who.length?`<p class="small down">▼ Getting on the nerves of ${who.length>1?who.slice(0,-1).join(', ')+' and ':''}${who[who.length-1]}.</p>`:''}<div class="row"><button class="pri" data-c="${k}">Send Gimbal</button></div>`:`<p class="small">Done. Needs it again in ${n} day${n>1?'s':''}.</p>`}</div>`}).join('')}
  <div class="row">${due.length>1?'<button class="pri" id="gmA">Do all of them</button>':''}<button id="gmK">Something else</button>${leaveBtn('Close')}</div>`);
  const sent=()=>{save(true);if(Object.keys(CHORE).some(k=>choreDue(k)&&!G.jobs.includes('c:'+k)))gimChores();else{gimBeep('done');closeModal()}};
  $('mp').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{gimSend('c:'+b.dataset.c);sent()});
  if($('gmA'))$('gmA').onclick=()=>{due.forEach(k=>gimSend('c:'+k));sent()};$('gmK').onclick=()=>openGimbal()}

/* ---------------- the brain plate ----------------
   His brain display is also where he is upgraded: five sockets on each half, repairs on the left and chores on the right.
   The more of them are wired, the more rings, lit cells, links and sparks the display shows, and the faster they move. */
let brainT=0,brainZap=0,brainLobe=0;
const nodeAt=(l,i)=>{const a=(l?-52+i*26:232-i*26)*Math.PI/180;return[50+Math.cos(a)*41,50+Math.sin(a)*41]};   // in percent of the display
const CELLS=(()=>{const r=mulberry(70719),c=[];while(c.length<96){const a=r()*6.283,d=Math.sqrt(r())*.33;if(d<.07)continue;const x=.5+Math.cos(a)*d,y=.5+Math.sin(a)*d;if(c.every(q=>Math.hypot(q.x-x,q.y-y)>.036))c.push({x,y,p:r()*6.283,o:r(),l:x<.5?0:1})}
  for(const q of c)q.to=c.filter(z=>z!==q&&z.l===q.l).sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y)).slice(0,2);return c})();
function gimBrain(note){const G=S.gim;if(!note)gimBeep('ask');const L=LOBE[brainLobe],lv=G.up[brainLobe],cost=WIRE_COST[lv],sum=G.up[0]+G.up[1];
  pages(`<h2 class="h">Gimbal's brain plate</h2><div class="gim"><img src="${SHIP_ART.gimbal_open}" alt="Gimbal with his lid open" width="112" height="112"><div class="bubble"><span class="beep">${note?'Bweee-oooo-WEEP!':'Bip? Hoo-hoo!'}</span>${note||(sum?'"It tickles where the light is."':'"The lid is open. I can hear the room. Please do not sneeze."')}</div></div>
  <div class="brain"><canvas id="brC" width="600" height="600" role="img" aria-label="Brain display: ${MOODS[sum]}"></canvas>${LOBE.map((B,l)=>[0,1,2,3,4].map(i=>{const [x,y]=nodeAt(l,i),n=G.up[l];return `<button class="bn ${i<n?'lit':i===n?'nx':''}" data-l="${l}" style="left:${x}%;top:${y}%;--c:${B.col}" aria-label="${B.t}, wire ${i+1}: ${i<n?'fitted':i===n?`next, ${WIRE_COST[i]} credits`:'not yet'}">${i+1}</button>`}).join('')).join('')}</div>
  <p class="brm"><b>Brain activity:</b> ${MOODS[sum]}</p>
  <div class="tabs2">${LOBE.map((B,l)=>`<button data-l="${l}" aria-pressed="${l===brainLobe}">${B.t} ${G.up[l]}/5</button>`).join('')}</div>
  <p>${lv<5?`A ${L.id==='fix'?'minor repair':'chore'} takes him <b>${L.s[lv]} seconds</b>. With the next wire: <b>${L.s[lv+1]} seconds</b>.`:`Every wire on this side is fitted. A ${L.id==='fix'?'minor repair':'chore'} takes him <b>${L.s[5]} seconds</b>.`}</p>
  <div class="row">${lv<5?`<button class="pri" id="brB" ${S.credits<cost?'disabled':''}>Fit wire ${lv+1} (${cost} credits)</button>`:''}<button id="gmK">Something else</button>${leaveBtn('Close the lid')}</div><p class="small">You have ${S.credits} credits.</p>
  <div class="gset"><h3>Stand-by and sound</h3><button id="gsR" class="${G.rest?'pri':'teal'}">${G.rest?'Wake him up':'Put Gimbal on stand-by'}</button><p class="small">${G.rest?'He is on stand-by: quiet, and charging on his pad by the engine room.':'He goes to his pad by the engine room, charges there and keeps quiet until you wake him.'} Jobs you send him to still get done.</p>
  <div class="gvol"><button id="gsM" aria-pressed="${!!SET.gimMute}">${SET.gimMute?'🔇 Muted':'🔊 Mute'}</button><label for="gsV">Gimbal's volume <b id="gsN"></b></label><input type="range" id="gsV" min="0" max="100" step="5"></div>${SET.sound?'':'<p class="small">All sound in the game is off at the moment.</p>'}</div>`);
  gimSound();$('gsR').onclick=()=>gimRest(!G.rest);
  $('mp').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{brainLobe=+b.dataset.l;sfx('tap');const y=$('mp').scrollTop;gimBrain(note||' ');$('mp').scrollTop=y});
  if($('brB'))$('brB').onclick=()=>{if(S.credits<cost)return;const was=S.gim.jobs[0]&&jobSecs(S.gim.jobs[0]);S.credits-=cost;G.up[brainLobe]++;if(was)G.left*=jobSecs(G.jobs[0])/was;brainZap=1;gimBeep('wow');save(true);const y=$('mp').scrollTop;gimBrain(L.say);$('mp').scrollTop=y};
  $('gmK').onclick=()=>openGimbal();
  const c=$('brC'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let t0=performance.now();
  const go=t=>{if(!c.isConnected||!modalOpen())return;const dt=Math.min(.05,Math.max(0,(t-t0)/1000));t0=t;brainT+=dt;brainZap=Math.max(0,brainZap-dt*.8);drawBrain(c.getContext('2d'),600,brainT,G.up,still?0:brainZap);if(!still)requestAnimationFrame(go)};go(t0)}
// his mute button and volume slider: only his own sounds, never the rest of the game
function gimSound(){const m=$('gsM'),v=$('gsV'),show=()=>{const n=Math.round(gimVol()*100);m.textContent=SET.gimMute?'🔇 Muted':'🔊 Mute';m.setAttribute('aria-pressed',!!SET.gimMute);v.value=n;$('gsN').textContent=n+'%'};show();
  m.onclick=()=>{SET.gimMute=!SET.gimMute;if(!SET.gimMute&&SET.gimVol===0)SET.gimVol=50;gimSetVol();show();gimBeep('happy')};
  v.oninput=()=>{SET.gimVol=+v.value;SET.gimMute=!SET.gimVol;gimSetVol();show()};v.onchange=()=>gimBeep('curious')}
function drawBrain(x,Z,t,up,zap){const sum=up[0]+up[1],act=sum/10,C=Z/2;x.globalAlpha=1;x.globalCompositeOperation='source-over';
  const bg=x.createRadialGradient(C,C,10,C,C,C);bg.addColorStop(0,'#0f4a57');bg.addColorStop(.55,'#08262f');bg.addColorStop(1,'#040d12');x.fillStyle=bg;x.fillRect(0,0,Z,Z);x.globalCompositeOperation='lighter';x.lineCap='round';
  // rings going out from the core
  const n=3+Math.round(act*5);for(let i=0;i<n;i++){const u=(t*(.1+act*.28)+i/n)%1;x.globalAlpha=(1-u)*(.28+act*.4);x.strokeStyle=i%3===2&&sum>3?'#ffc04d':'#4fe6da';x.lineWidth=3+act*3;x.beginPath();const a=t*(i%2?.6:-.5)+i;x.arc(C,C,40+u*230,a,a+3.6+act*2.4);x.stroke()}
  // cells and their links: each half lights up with its own wires
  for(const q of CELLS){const L=up[q.l],on=q.o<.1+L*.18,f=.5+.5*Math.sin(t*(1.2+L*1.3)+q.p),X=q.x*Z,Y=q.y*Z,col=LOBE[q.l].col;
    if(on)for(const z of q.to){if(z.o>=.1+L*.18)continue;x.globalAlpha=.16+.3*f*(.3+L*.14);x.strokeStyle=col;x.lineWidth=2.4;x.beginPath();x.moveTo(X,Y);x.lineTo(z.x*Z,z.y*Z);x.stroke();
      if(L){const u=(t*(.5+L*.32)+q.p)%1;x.globalAlpha=.9;x.fillStyle='#fff';x.beginPath();x.arc(X+(z.x*Z-X)*u,Y+(z.y*Z-Y)*u,2.2+L*.35,0,7);x.fill()}}
    x.fillStyle=on?col:'#2b6670';x.globalAlpha=on?.18+.2*f:.25;x.beginPath();x.arc(X,Y,on?13:5,0,7);x.fill();if(on){x.globalAlpha=.6+.4*f;x.beginPath();x.arc(X,Y,4.5+f*2,0,7);x.fill()}}
  // each fitted wire feeds the core
  for(let l=0;l<2;l++)for(let i=0;i<up[l];i++){const [a,b]=nodeAt(l,i),X=a/100*Z,Y=b/100*Z,mx=(X+C)/2+Math.sin(t*2+i*2)*16,my=(Y+C)/2+Math.cos(t*1.7+i)*16;x.strokeStyle=LOBE[l].col;x.globalAlpha=.35;x.lineWidth=4;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(mx,my,C,C);x.stroke();
    const u=(t*(.45+up[l]*.12)+i*.27)%1,v=1-u;x.globalAlpha=1;x.fillStyle='#fff';x.beginPath();x.arc(v*v*X+2*v*u*mx+u*u*C,v*v*Y+2*v*u*my+u*u*C,5,0,7);x.fill()}
  // sparks: a crooked line that jumps a few times a second. Slow enough never to strobe
  const bolts=Math.round(act*7)+(zap>0?6:0),k=Math.floor(t*3.5),fade=1-(t*3.5)%1;for(let i=0;i<bolts;i++){const r=mulberry(k*131+i*977);let a=r()*6.283,d=30;x.strokeStyle=i%2?'#ffe2a0':'#d6fffb';x.globalAlpha=fade*(.45+act*.4);x.lineWidth=2.6;x.beginPath();x.moveTo(C+Math.cos(a)*d,C+Math.sin(a)*d);while(d<205){d+=22+r()*20;a+=(r()-.5)*.42;x.lineTo(C+Math.cos(a)*d,C+Math.sin(a)*d)}x.stroke()}
  if(zap>0){x.globalAlpha=zap*.7;x.strokeStyle='#fff';x.lineWidth=16*zap;x.beginPath();x.arc(C,C,(1-zap)*290+20,0,7);x.stroke()}
  const R=26+act*16+Math.sin(t*(2+act*3))*4,g=x.createRadialGradient(C,C,2,C,C,R*2.4);g.addColorStop(0,'#fff');g.addColorStop(.35,'#8ffff2');g.addColorStop(1,'rgba(40,200,190,0)');x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.arc(C,C,R*2.4,0,7);x.fill();
  x.globalCompositeOperation='source-over';x.globalAlpha=1}

/* ---------------- Gimbal in the ship: out to the job, busy there, and back to tell Nova ---------------- */
const jobSpots=j=>(j[0]==='f'?[FAULT[j.slice(2)].at]:CHORE[j.slice(2)].at).map(([x,y])=>{const f=nearestFree(x*ROOM.k,y*ROOM.k);return f?{x:f[0]*CELL+5,y:f[1]*CELL+5}:{x:x*ROOM.k,y:y*ROOM.k}});
const gimFace=(g,dx,dy)=>{g.sector=((Math.round(Math.atan2(dy,dx)/(Math.PI/4))%8)+8)%8};
function gimFly(g,dt){let s=230*dt;while(g.path&&g.path.length&&s>0){const q=g.path[0],dx=q.x-g.x,dy=q.y-g.y,d=Math.hypot(dx,dy);if(d>3)gimFace(g,dx,dy);if(d<=s){g.x=q.x;g.y=q.y;g.path.shift();s-=d}else{g.x+=dx/d*s;g.y+=dy/d*s;s=0}}return !g.path||!g.path.length}
// true while he is away from Nova's side
function gimStep(dt){const g=ROOM.g,G=S.gim,j=G.jobs[0],fresh=!g.mode;
  if(fresh)g.mode='with';
  if(j){if(g.job!==j){g.job=j;g.spots=jobSpots(j);g.at=0;g.t=0;const q=g.spots[0];if(fresh){g.x=q.x;g.y=q.y;g.mode='work'}else{g.mode='go';g.path=findPath(g.x,g.y,q.x,q.y)||[q]}}
    if(g.mode==='go'){if(gimFly(g,dt)){g.mode='work';g.t=0}return true}
    g.t+=dt;if(g.spots.length>1&&g.t>1.8){g.t=0;g.at=(g.at+1)%g.spots.length;const q=g.spots[g.at];g.path=findPath(g.x,g.y,q.x,q.y)||[q]}
    if(g.path&&g.path.length)gimFly(g,dt*.35);else g.sector=j[0]==='f'?(FAULT[j.slice(2)].fx[1]*ROOM.k>g.y?2:6):6;return true}
  g.job=null;
  if(G.rest){const q=padSpot();   // stand-by: out to the pad, then asleep on it
    if(fresh){g.x=q.x;g.y=q.y;g.mode='nap';g.nap=1}
    if(g.mode!=='nap'&&g.mode!=='rest'){g.mode='rest';g.path=[...(findPath(g.x,g.y,q.x,q.y)||[]),q]}
    if(g.mode==='rest'&&gimFly(g,dt*.8)){g.mode='nap';g.path=null}
    if(g.mode==='nap')g.sector=2;return true}
  if(g.mode!=='with'){if(g.mode!=='back'){g.mode='back';g.t=9}g.t+=dt;if(g.t>.4){g.t=0;g.path=findPath(g.x,g.y,P.x+(g.x<P.x?-34:34),P.y+6)}gimFly(g,dt);if(Math.hypot(P.x-g.x,P.y-g.y)>46)return true;g.mode='with';g.path=null;ROOM.trail=[{x:g.x,y:g.y},{x:P.x,y:P.y}]}
  if(G.told.length)gimReport();else if(!G.met&&!ROOM.say&&ROOM.t>.6){G.met=true;gimBeep('hello');roomSay(`Bweep! ${TOUCH?'Tap':'Click'} me whenever you want something mended. Or cleaned. Or just to talk.`,'gimbal')}
  return false}
const gimHit=(x,y)=>{const g=ROOM.g;return !!g&&Math.abs(x-g.x)<21&&y>g.y-66&&y<g.y+8};
const faultHit=(x,y)=>S.gim.faults.some(f=>{const [a,b]=FAULT[f.k].fx;return Math.hypot(x-a*ROOM.k,y-b*ROOM.k)<24});
// what the button offers when nothing else is in reach
function gimNear(){const g=ROOM.g;if(!g)return null;const f=S.gim.faults.find(f=>{const [x,y]=FAULT[f.k].at;return Math.hypot(P.x-x*ROOM.k,P.y-y*ROOM.k)<42&&!faultBusy(f.k)});
  if(f)return{id:'fault',x:0,y:0,w:0,h:0,t:`Look at the ${FAULT[f.k].t.toLowerCase()}`,go:()=>gimRepairs()};
  return Math.hypot(P.x-g.x,P.y-g.y)<80?{id:'gimbal',x:0,y:0,w:0,h:0,t:'Talk to Gimbal',go:()=>openGimbal()}:null}
// a crew member with a repair in hand walks over to it, and back home afterwards
function crewStep(){for(const w in FIXERS){const n=ROOM.npc.find(n=>n.who===SHIP_CREW[w].who);if(!n)continue;const c=S.gim.crew[w],want=c?c.k:'',first=n.fix===undefined;if(n.fix===want)continue;n.fix=want;if(first&&!c)continue;
    const [x,y]=c?FAULT[c.k].at:[n.hx/ROOM.k,n.hy/ROOM.k],f=nearestFree(x*ROOM.k,y*ROOM.k),q=f?{x:f[0]*CELL+5,y:f[1]*CELL+5}:{x:n.hx,y:n.hy};n.speed=95;if(first){n.x=q.x;n.y=q.y}else n.path=findPath(n.x,n.y,q.x,q.y)}
  for(const s of ROOM.spots)if(s.n){s.x=s.n.x-12;s.y=s.n.y-10}}
/* ---------------- his charging pad, in the corner before the engine room ----------------
   art/ship/pad.webp is 60 x 84 ship units with his place at 30,68; art/prep/gimbal_pad.js draws it. It charges only while he is on it. */
const PAD={x:689,y:1386};
const padSpot=()=>({x:PAD.x*ROOM.k,y:PAD.y*ROOM.k}),napping=()=>ROOM?.g?.mode==='nap';
function padLook(){if(S.gim.rest)return openGimbal();sfx('tap');const n=LOOK_I.pad=((LOOK_I.pad??-1)+1)%2;roomSay(['Gimbal\'s charging pad. It is warm, and there is a very small pillow.','Four lights, a cable, and a note: "Reserved for Gimbal". There is nobody else it could be for.'][n])}
function drawPad(act){const k=ROOM.k,x=PAD.x*k,y=PAD.y*k,im=propImg('pad'),n=ROOM.g?.nap||0,t=ROOM.t;if(!im)return;
  act.push({base:y-1,go:()=>{const a=x-30*k,b=y-68*k;cx.drawImage(im,a,b,60*k,84*k);cx.save();
    const lit=t*.7%1.25*4;for(let i=0;i<4;i++){const on=n>.9?clamp(lit-i,0,1):i<3?.55:0;if(!on)continue;cx.globalAlpha=on;cx.fillStyle='#8ff0e8';cx.fillRect(a+(21+i*4.7)*k,b+10*k,3.7*k,5.6*k)}
    if(n>0){const v=.5+.5*Math.sin(t*2);cx.globalCompositeOperation='lighter';cx.globalAlpha=n*(.35+.3*v);cx.strokeStyle='#5ff2e4';cx.lineWidth=2.4*k;cx.beginPath();cx.ellipse(x,y-k,18.8*k,7.6*k,0,0,7);cx.stroke();
      cx.lineWidth=1.3*k;for(let i=0;i<3;i++){const u=(t*.35+i/3)%1;cx.globalAlpha=n*.55*Math.sin(u*Math.PI);cx.beginPath();cx.ellipse(x,y-u*46*k,(17-u*3)*k,(6.6-u*1.4)*k,0,0,7);cx.stroke()}}
    cx.restore()}})}
// asleep: his two eyes close to a dim line each (places measured on the front view of the sprite, in its own pixels)
function drawNap(ox,oy,s,n){cx.save();cx.globalAlpha=n;for(const [x,y] of [[62,37],[88,37]]){cx.fillStyle='#0c2228';cx.beginPath();cx.roundRect(ox+x*s,oy+y*s,24*s,21*s,3*s);cx.fill();cx.strokeStyle='#5fd8d0';cx.lineWidth=2.6*s;cx.lineCap='round';cx.beginPath();cx.arc(ox+(x+12)*s,oy+(y+7)*s,7.5*s,.5,Math.PI-.5);cx.stroke()}cx.restore();
  const t=ROOM.t;cx.save();cx.font='bold 11px "Trebuchet MS",sans-serif';cx.lineJoin='round';for(let i=0;i<2;i++){const u=(t*.22+i/2)%1;cx.globalAlpha=n*Math.sin(u*Math.PI);cx.strokeStyle='#18181B';cx.lineWidth=2.5;cx.fillStyle='#d9f3ef';const x=ox+(118+Math.sin(u*5)*10+u*22)*s,y=oy+(20-u*80)*s;cx.strokeText('z',x,y);cx.fillText('z',x,y)}cx.restore()}
/* the mess itself, growing by stages and shrinking while Gimbal works on it. Nova can walk through it. */
const PROP={},propImg=n=>{let i=PROP[n];if(!i&&SHIP_ART[n]){i=PROP[n]=new Image();i.src=SHIP_ART[n]}return i&&i.complete&&i.naturalWidth?i:null};
const messLeft=k=>{const G=S.gim,j='c:'+k;return G.jobs[0]===j&&(!ROOM.g||ROOM.g.mode==='work')?clamp(G.left/jobSecs(j),0,1):1};
const messHere=()=>Object.keys(CHORE).flatMap(k=>{const st=messStage(k);return st?CHORE[k].mess[st-1].map(m=>[k,...m]):[]});
function drawMess(act){const k=ROOM.k;for(const [c,n,x,y,w0] of messHere()){const im=propImg('mess_'+n);if(!im)continue;const s=.35+.65*messLeft(c),w=Math.abs(w0)*s,h=w*im.naturalHeight/im.naturalWidth,flat=n==='dirt1'||n==='wash1';
  act.push({base:flat?0:y*k-(n==='web'?60:2),go:()=>{if(w0<0){cx.save();cx.translate(x*k,0);cx.scale(-1,1);cx.drawImage(im,-w/2,y*k-h,w,h);cx.restore()}else cx.drawImage(im,x*k-w/2,y*k-h,w,h);
    if(n==='dish3'||n==='wash3')for(let i=0;i<2;i++){const u=ROOM.t*.8+i*3.1,a=x*k+Math.sin(u)*w*.42,b=y*k-h*.8+Math.sin(u*2.3)*9;cx.fillStyle='#18181B';cx.beginPath();cx.arc(a,b,1.6,0,7);cx.fill()}}})}}
const messHit=(x,y)=>messHere().some(([,n,mx,my,w])=>{const im=propImg('mess_'+n),k=ROOM.k,h=im?Math.abs(w)*im.naturalHeight/im.naturalWidth:30;return Math.abs(x-mx*k)<Math.abs(w)/2+4&&y<my*k+5&&y>my*k-h-5});
/* the faults themselves: the broken part, with sparks, steam or drips, under a small warning sign */
function drawFaults(act){const k=ROOM.k,t=ROOM.t;for(const f of S.gim.faults){const F=FAULT[f.k],x=F.fx[0]*k,y=F.fx[1]*k;act.push({base:Math.max(y,F.at[1]*k-30),go:()=>{const im=propImg('broke_'+f.k);if(im){const q=F.w/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*q,h=im.naturalHeight*q;cx.drawImage(im,x-w/2,y-h/2,w,h)}cx.save();
    if(F.k==='spark'){const r=mulberry((t*7|0)+f.k.length*50);cx.strokeStyle='#fff3b0';cx.lineWidth=2;for(let i=0;i<5;i++){const a=r()*6.283,l=5+r()*11;cx.beginPath();cx.moveTo(x+Math.cos(a)*3,y+Math.sin(a)*3);cx.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);cx.stroke()}cx.fillStyle='#8ff0e8';cx.beginPath();cx.arc(x,y,3,0,7);cx.fill()}
    else if(F.k==='steam')for(let i=0;i<4;i++){const u=(t*.7+i/4)%1;cx.fillStyle=`rgba(240,240,235,${.8*(1-u)})`;cx.beginPath();cx.arc(x+Math.sin(i*2+t*2)*8*u,y-u*38,4+u*11,0,7);cx.fill()}
    else{const u=t*.9%1;cx.fillStyle='#E5A93B';cx.beginPath();cx.ellipse(x,y+26,9+Math.sin(t*2),3.5,0,0,7);cx.fill();cx.beginPath();cx.arc(x,y+u*u*25,2.8,0,7);cx.fill()}
    if(!faultBusy(f.k)){const b=y-(F.k==='steam'?44:26)+Math.sin(t*4)*2;cx.fillStyle=daysLeft(f)===1&&S.colony.phase>1?'#ff7a63':'#F2C14E';cx.strokeStyle='#18181B';cx.lineWidth=2;cx.lineJoin='round';cx.beginPath();cx.moveTo(x,b-13);cx.lineTo(x+11,b+6);cx.lineTo(x-11,b+6);cx.closePath();cx.fill();cx.stroke();cx.fillStyle='#18181B';cx.font='bold 13px "Trebuchet MS",sans-serif';cx.textAlign='center';cx.fillText('!',x,b+4);cx.textAlign='left'}cx.restore()}})}}
function drawGimWork(up){const g=ROOM.g,G=S.gim,j=G.jobs[0];if(!j||g.mode!=='work')return;const t=ROOM.t,u=clamp(1-G.left/jobSecs(j),0,1),y=g.y+up-64;cx.save();
  if(j[0]==='f'){const r=mulberry(t*9|0);cx.strokeStyle='#ffd873';cx.lineWidth=1.8;for(let i=0;i<4;i++){const a=r()*6.283,l=6+r()*9,x=g.x+13,b=g.y+up-26;cx.beginPath();cx.moveTo(x+Math.cos(a)*3,b+Math.sin(a)*3);cx.lineTo(x+Math.cos(a)*l,b+Math.sin(a)*l);cx.stroke()}}
  else for(let i=0;i<5;i++){const v=(t*.5+i/5)%1;cx.strokeStyle=`rgba(190,240,255,${1-v})`;cx.lineWidth=1.5;cx.beginPath();cx.arc(g.x+Math.sin(i*2.4+t)*17,g.y-8-v*38,2.5+i%3*1.6,0,7);cx.stroke()}
  cx.lineWidth=7;cx.strokeStyle='#18181B';cx.beginPath();cx.arc(g.x,y,8,0,7);cx.stroke();cx.lineWidth=3.5;cx.strokeStyle='#6b7f80';cx.beginPath();cx.arc(g.x,y,8,0,7);cx.stroke();cx.strokeStyle='#8ff0e8';cx.beginPath();cx.arc(g.x,y,8,-Math.PI/2,-Math.PI/2+u*6.283);cx.stroke();cx.restore()}
