/* ================= Zev: a duet in the Star Market, then songs that do things =================
   S.zev.st: 'new' (arguing with a clerk on Halfway Station) -> 'done' (the duet is played, offer waiting) -> 'crew'.
   S.zev.with: true walks with Nova, false waits by the landing pad. Aboard, each song in SONGS can be played once a day.
   S.zev.fuel / S.zev.hymn: that song has been played and its effect has not been used up yet. S.zev.on: the day each song was last played. */
function addV10(o){o.zev={st:'new',met:false,tries:0,encore:null,with:true,last:null,on:{},fuel:false,hymn:false};o.schema=10;return o}
const badZev=z=>!z||!['new','done','crew','left'].includes(z.st)||typeof z.tries!=='number'||(z.last!==null&&!SONGS[z.last])||!z.on||typeof z.on!=='object'||Object.entries(z.on).some(([k,v])=>!SONGS[k]||typeof v!=='number');
const ZEV_FACE=__ZEV_FACE__;
const ZEV_AT={x:1676,y:1120},ZEV_CLERK={x:1772,y:1126},ZEV_COINS=20,SONG_REACH=640,SONG_HOLD=10;
const ZEV_SAY={
  get left(){return CREW.zev.left},
  new:['The clerk says I am loitering. I say I am playing.','They cannot fine me if somebody plays along. I have read the form.'],
  done:['Registered ensemble. Look at the stamp. It is slightly upside down.','So. This ship of yours. Does it hum?'],
  crew:['Your engine hums in B flat. I have worked with worse.','I wrote a song about waiting here. It is quite long.','Somebody asked me to keep it down. I asked which part.']};
const ZEV_HELLO={hollow:'Good echo off that canal. Bad echo off that Tithe Office.',moss:'The frogs here are flat. All of them, and together. I respect it.',rime:'My strings hate this cold. So do my fingers, when I can feel them.',cinder:'Hear that hammer? Four-four. Somebody down there can count.',
  vesper:'Every sign in this town buzzes in a different key.',halfway:'Hello, station. Still turning. Still slightly sharp.'};
const zevNPC=()=>NPC.find(n=>n.who==='zev'),zevAboard=()=>S.zev.st==='crew',zevAlong=()=>zevAboard()&&S.zev.with;
const makeZev=()=>({img:null,who:'zev',far:70,x:ZEV_AT.x,y:ZEV_AT.y,hx:ZEV_AT.x,hy:ZEV_AT.y,h:FOLK_META.zev.top*NOVA_SCALE,say:ZEV_SAY.new,st:'stand',t:0,wait:4,path:null,sector:2,moving:false,ph:0,idleT:0,speed:42,playT:0});
const makeZevClerk=()=>({img:null,who:'tithe_clerk_halfway',zc:true,far:40,x:ZEV_CLERK.x,y:ZEV_CLERK.y,hx:ZEV_CLERK.x,hy:ZEV_CLERK.y,h:FOLK_META.tithe_clerk_halfway.top*NOVA_SCALE,st:'stand',t:0,wait:1e9,path:null,sector:3,moving:false,ph:0,idleT:0,speed:30,
  get say(){return S.zev.st==='new'?['One person playing music is loitering. Two is an ensemble. I have the form right here.']:['I stamped the form, so they may play. I regret it already.']}});
function zevHere(){const n=zevNPC(),c=NPC.find(n=>n.zc),want=CUR==='halfway'||zevAboard();if(want&&!n)NPC.push(makeZev());else if(!want&&n)NPC=NPC.filter(o=>o!==n);
  if(CUR==='halfway'&&!c&&!zevAboard())NPC.push(makeZevClerk());else if(CUR!=='halfway'&&c)NPC=NPC.filter(o=>o!==c)}
const zevPost=()=>{const a=padPost(1),b=padPost(-1),c=padPost(1,[a,b]);return padPost(-1,[a,b,c])};
function zevSettle(n){n.forS=S;const at=zevAlong()?{x:P.x+30,y:P.y+8}:zevAboard()?zevPost():ZEV_AT,f=nearestFree(at.x,at.y);n.x=n.hx=f[0]*CELL+5;n.y=n.hy=f[1]*CELL+5;n.path=null;n.st='stand';n.t=0;n.moving=false;n.say=ZEV_SAY[S.zev.st];n.i=null;n.near=false;n.hush=0;n.trail=[];n.playT=0;if(zevAboard())folkFace(n,P.x,P.y+40)}
// returns true when it has moved him this step
function stepZev(n,dt){if(n.forS!==S)zevSettle(n);if(n.playT>0)n.playT-=dt;if(n.hush>0){n.hush-=dt;if(n.hush<=0){n.say=ZEV_SAY[S.zev.st];n.i=0}}
  n.playing=S.zev.st==='new'||n.playT>0;n.mute=zevAlong()&&!(n.hush>0);
  if(zevAlong())return followNova(n,dt,jonAlong()?JON_NEAR+56:JON_NEAR,zevSettle,ZEV_HELLO);
  if(n.playing&&n.playT>0||S.zev.st==='new'){n.moving=false;n.idleT+=dt;folkFace(n,Math.hypot(P.x-n.x,P.y-n.y)<FOLK_TALK?P.x:n.x+20,Math.hypot(P.x-n.x,P.y-n.y)<FOLK_TALK?P.y:n.y+80);return true}
  return false}
const zevTodo=()=>S.zev.st==='crew'||S.zev.st==='left'?'':S.loc==='halfway'?(S.zev.st==='new'?' Somebody with a glowing instrument is arguing with a clerk in the Star Market.':' Zev is waiting in the Star Market.'):S.zev.st==='new'&&willAboard()?' Will hears there is trouble over a song on Halfway Station.':'';
function zevSpot(){const n=zevNPC();return!n||n.forS!==S||zevAlong()||Math.hypot(P.x-n.x,P.y-n.y)>64?null:{t:S.zev.met?'Talk to Zev':'Talk to the musician',go:zevTalk}}
/* the tin at his feet, and notes in the air while he plays */
function drawTin(){const x=ZEV_AT.x-34,y=ZEV_AT.y+16;cx.save();cx.lineJoin='round';cx.strokeStyle='#18181B';cx.lineWidth=2.2;cx.fillStyle='rgba(24,24,27,.35)';cx.beginPath();cx.ellipse(x+1,y+1,14,5,0,0,7);cx.fill();
  cx.fillStyle='#D93829';cx.fillRect(x-10,y-13,20,13);cx.strokeRect(x-10,y-13,20,13);cx.fillStyle='#FAF3E0';cx.fillRect(x-10,y-9,20,4);cx.fillStyle='#4a2a2a';cx.beginPath();cx.ellipse(x,y-13,10,4,0,0,7);cx.fill();cx.stroke();cx.fillStyle='#F2C14E';for(const [a,b] of [[-4,-14],[2,-13],[5,-15]]){cx.beginPath();cx.arc(x+a,y+b,2.6,0,7);cx.fill()}cx.restore()}
function musicNote(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round';for(const [w,k] of [[6.5,'#18181B'],[2.6,col]]){c.strokeStyle=k;c.fillStyle=k;c.lineWidth=w;c.beginPath();c.ellipse(-3,6,4,3,-.4,0,7);c.stroke();c.fill();c.beginPath();c.moveTo(1,5);c.lineTo(1,-9);c.quadraticCurveTo(7,-7,7,-1);c.stroke()}c.restore()}
function drawZevAir(n){if(!n.playing)return;const t=performance.now()/1000;for(let i=0;i<3;i++){const k=(t*.38+i/3)%1;cx.globalAlpha=k<.15?k/.15:1-Math.max(0,k-.55)/.45;musicNote(cx,n.x+(i-1)*20+Math.sin(t*2+i*2)*6,n.y-n.h*.72-k*58,.95+.25*(i%2),i===1?'#ffd84a':'#46f0dc')}cx.globalAlpha=1}
const zevDraw=act=>{if(CUR==='halfway'&&!zevAboard()&&S.zev.st!=='left')act.push({base:ZEV_AT.y+16,go:drawTin})};

/* ---- the conversations ---- */
const ZEV_TERMS='Walking with Nova, Zev can play from the <b>Songs</b> button (or the J key; hold it for the last song again). Each song works once a day.';
function zevPage(face,text,opts,note=''){$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">${S.zev.met?'Zev':'A musician, mid-argument'}</h2><div class="gim"><img src="${ZEV_FACE[face]}" width="92" height="92" alt="Zev, ${face==='sly'?'up to something':'smiling'}"><div class="bubble">${text}</div></div>${note?`<p>${note}</p>`:''}<div class="row">${opts.map((o,i)=>`<button data-j="${i}" ${i?'':'class="pri"'}>${o[0]}</button>`).join('')}</div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const f=opts[+b.dataset.j][1];f?f():closeModal()})}
function zevTalk(){const st=S.zev.st;if(st==='left')return goneTalk('zev');if(st==='crew')return zevCrewChat();if(st==='done')return S.zev.encore?zevOffer('smile','"Still here. I told the bench I was leaving. It took it very well."'):zevEncore();
  if(S.zev.met)return zevAsk('sly','"My ensemble! Half of it, anyway. Ready?"');
  zevPage('sly','"I am not loitering. I am playing!" A Tithe clerk holds up a form. One person playing music in the Star Market is loitering, it says, and has to leave. Two or more people are a registered ensemble, and may stay. The man in purple reads it, then turns to Nova. "You there! Play one song with me, and we are an ensemble."',
    [['What would I play?',()=>zevAsk('smile','He turns over an empty fuel can and pats it like a good dog. "This. It has one note, and it is always in tune. You hit it on the beat, and I do the rest. I am Zev."')],
     ['What is that thing you are holding?',()=>zevAsk('sly','"It is called a Veyra. This week." He strums it and the teal strip lights up. "I rename it when I get bored. My own name is Zev, and that one stays." He turns over an empty fuel can. "You can play this. Just hit it on the beat."')]])}
function zevAsk(face,text){S.zev.met=true;const w=willAboard()&&!S.zev.tries?' He looks past Nova. "Is Will with you? Do not lend Will anything."':'';
  zevPage(face,text+w,[['Play the duet',beatGame],...(S.zev.tries>=2?[['Just nod along',()=>zevWin(true)]]:[]),['Not right now',null]],S.zev.tries>=2?'"Or you just nod along, and I play both parts. The form says two people. It does not say the second one has to make a noise."':'"I play the tune. You hit the can on the beat. That is all there is to it."')}
/* The duet: notes slide to the ring, tap on the beat. 14 taps, 9 make it an ensemble. Everything can be read by eye with the sound off. */
const DUET=[0,1,2,3,4,6,7,8,9,10,11,12,14,15],DUET_NOTE=[62,65,67,69,67,65,62,60,62,65,67,72,69,67],DUET_BASS=[50,48,46,45],DUET_NEED=9,DUET_BEAT=60/84;
function beatGame(){themeStop();let live=true,raf=0,t0=null,hits=0,flash=0,word='',done=false;const mark=DUET.map(()=>0),win=()=>SET.easyWiggle?.27:.18,LEAD=4,end=()=>{live=false;cancelAnimationFrame(raf);removeEventListener('keydown',key,true);hushSong()};$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">One can, one Veyra</h2><p id="btT" aria-live="polite">Tap when a note reaches the ring.</p><canvas id="btC" height="150" role="img" aria-label="Notes sliding to a ring on the left"></canvas><div class="row"><button class="pri" id="btB">Tap the can</button><button data-close>Stop</button></div><p class="small">Tap the button, the lane, or press Space. ${DUET_NEED} of ${DUET.length} is plenty.</p>`,{close:()=>{end();save(true)}});
  const c=$('btC'),x=c.getContext('2d'),d=Math.min(2,devicePixelRatio||1),w=Math.max(240,$('mp').clientWidth-34),h=130,X0=64;c.style.cssText=`width:${w}px;height:${h}px;display:block;touch-action:none;border:3px solid var(--ink);border-radius:10px`;c.width=w*d;c.height=h*d;x.scale(d,d);
  const now=()=>t0===null?-LEAD*DUET_BEAT:(performance.now()-t0)/1000-LEAD*DUET_BEAT,at=i=>DUET[i]*DUET_BEAT;
  const hit=()=>{if(!live||done||t0===null)return;const t=now();let b=-1;DUET.forEach((_,i)=>{if(!mark[i]&&Math.abs(at(i)-t)<win()&&(b<0||Math.abs(at(i)-t)<Math.abs(at(b)-t)))b=i});flash=1;canHit(b<0?0:DUET_NOTE[b]);
    if(b<0){word='Between beats';return}mark[b]=1;hits++;word=['Yes','Just so','That is it','Ha!'][hits%4]};
  const key=e=>{if(e.key!==' '||e.repeat)return;e.preventDefault();e.stopPropagation();hit()};addEventListener('keydown',key,true);
  $('btB').onpointerdown=e=>{e.preventDefault();hit()};$('btB').onclick=e=>{if(e.detail===0)hit()};c.onpointerdown=e=>{e.preventDefault();hit()};
  beatGame.state=()=>({t:now(),at:DUET.map((_,i)=>at(i)),mark,hits});beatGame.hit=hit;
  const draw=()=>{if(!live)return;const t=now(),pps=(w-X0)/2.6;if(!done)DUET.forEach((_,i)=>{if(!mark[i]&&t-at(i)>win())mark[i]=-1});
    x.fillStyle='#2c2142';x.fillRect(0,0,w,h);x.fillStyle='#3d2c5c';x.fillRect(0,34,w,62);const p=1-((t/DUET_BEAT%1)+1)%1;x.strokeStyle='rgba(250,243,224,.28)';x.lineWidth=2;for(let b=-LEAD;b<17;b++){const X=X0+(b*DUET_BEAT-t)*pps;if(X>0&&X<w){x.beginPath();x.moveTo(X,34);x.lineTo(X,96);x.stroke()}}
    x.beginPath();x.arc(X0,65,25+p*p*5,0,7);x.fillStyle=flash>0?'#ffd84a':'#1c1430';x.fill();x.lineWidth=5;x.strokeStyle='#46f0dc';x.stroke();
    DUET.forEach((_,i)=>{const X=X0+(at(i)-t)*pps;if(X<-20||X>w+20||mark[i]===1)return;x.globalAlpha=mark[i]<0?.35:1;x.beginPath();x.arc(X,65,16,0,7);x.fillStyle=i%2?'#a566c4':'#ffd84a';x.fill();x.lineWidth=3;x.strokeStyle='#18181B';x.stroke();musicNote(x,X-1,66,.85,'#FAF3E0');x.globalAlpha=1});
    x.fillStyle='#FAF3E0';x.font='800 16px "Trebuchet MS",sans-serif';x.textAlign='left';x.fillText(t<-.2?`Ready... ${Math.max(1,Math.ceil(-t/DUET_BEAT))}`:word,12,23);x.textAlign='right';x.fillText(`${hits} / ${DUET_NEED}`,w-12,23);
    for(let i=0;i<DUET.length;i++){x.beginPath();x.arc(w/2+(i-(DUET.length-1)/2)*Math.min(20,w/18),114,5,0,7);x.fillStyle=mark[i]>0?'#46f0dc':mark[i]<0?'#6a4a4a':'#5a4a7a';x.fill()}
    flash=Math.max(0,flash-.12);
    if(!done&&t>16*DUET_BEAT){done=true;setTimeout(()=>{if(!live)return;end();hits>=DUET_NEED?zevWin(false):zevMiss(hits)},350)}
    raf=requestAnimationFrame(draw)};
  t0=performance.now();playNotes([0,1,2,3].flatMap(b=>[[b*4+4,3.6,[DUET_BASS[b],DUET_BASS[b]+7]],[b*4+6,1.8,[DUET_BASS[b]+12,DUET_BASS[b]+15+(b===2?1:0)]]]).concat([0,1,2,3].map(b=>[b,.4,[50]])),DUET_BEAT,.13);draw()}
function zevMiss(n){S.zev.tries++;save(true);zevAsk('sly',n>=6?`"Very nearly an ensemble." The clerk waves a hand from side to side. "${n} good ones. Listen for the beat, and we will have it next time."`:'"That was brave. Next time, try hitting the can when there is a beat." The clerk has written the word <i>noise</i> and underlined it.')}
function zevWin(nod){if(S.zev.st==='left')return wonBack('zev');if(S.zev.st!=='new')return;S.zev.st='done';S.zev.nod=!!nod;const n=zevNPC();if(n){n.say=ZEV_SAY.done;n.i=0;n.playT=0}sfx('discover');save(true);zevEncore()}
function zevEncore(){zevPage('smile',(S.zev.nod?'Nova nods with great feeling. The clerk watches the nod very closely, sighs, and stamps the form.':'The last note lands on the can and on the strings together. The clerk\'s foot has been tapping. The clerk looks at the foot, sighs, and stamps the form.')+' Somebody at the back shouts for another one.',
    [['One more, and loud',()=>zevShare(true)],['Leave while they like us',()=>zevShare(false)]],`Loud, and the whole market will remember it, and so will the Authority. Quiet, and there are ${ZEV_COINS} credits in the tin for Nova.`)}
function zevShare(loud){if(S.zev.encore)return;S.zev.encore=loud?'loud':'quiet';if(loud){S.folk=clamp(S.folk+7,-100,100);S.heat=clamp(S.heat+5,0,100);songSound('distract')}else{S.folk=clamp(S.folk+3,-100,100);S.credits+=ZEV_COINS;sfx('coin')}save(true);
  zevOffer(loud?'sly':'smile',loud?'They play it twice. By the end the stallholders are doing the chorus, and there is no chorus. "Nobody has ever let me do the loud one," says Zev. "I think I had better come with you. Partly because I like you. Partly because of the loud one."'
    :'"Always go while they are still clapping. It is the only trick I know that works." Zev counts out half the tin, exactly. "You have a ship. I have been singing about ships for years. I would like to check the details."',loud?'Folk Hero +7, Heat +5.':`Folk Hero +3, ${ZEV_COINS} credits.`)}
function zevOffer(face,text,note=''){zevPage(face,text,[['There is a bunk free',zevJoin],['Not just yet',()=>{closeModal();learn('zev')}]],note)}
function zevJoin(){S.zev.st='crew';S.zev.with=true;if(!S.crew.includes('Zev'))S.crew.push('Zev');if(!S.codex.includes('zev'))S.codex.push('zev');const n=zevNPC();n.say=ZEV_SAY.crew;n.i=0;n.path=null;n.st='stand';n.trail=[];n.hello=CUR+S.day;sfx('discover');save(true);hudKey='';
  zevPage('smile','"Is it near the engine? Make it near the engine." The Veyra goes over one shoulder, and that is all the packing there is. "I have three songs that do something. The Distraction Song, the Fuel Song and the Colony Hymn. I am bad at titles. I am very good at songs."',[['Walk with me',()=>zevSet(true)],['Wait by the ship',()=>zevSet(false)]],`Zev joins the Merry Lark. ${ZEV_TERMS}`)}
function zevSet(on){const n=zevNPC();S.zev.with=on;hudKey='';if(n){n.path=null;n.st='stand';n.t=0;n.trail=[];if(on){n.mute=true;if(Math.hypot(P.x-n.x,P.y-n.y)>300)n.forS=null}
    else{const at=zevPost();n.hx=at.x;n.hy=at.y;n.say=ZEV_SAY.crew;n.i=0;n.speed=105;n.path=findPath(n.x,n.y,at.x,at.y);if(n.path&&n.path.length)n.st='walk'}}
  closeModal();save(true);toast(on?'Zev walks with Nova':'Zev is waiting by the ship')}
function zevCrewChat(){const L=['"I found the best echo on the ship. It is in the shower. There is a queue now."','"Gimbal asked me what a song is for. So I played him one. He beeped the whole thing back to me."','"I have tuned the galley pipes. When they hum two notes at once, the water is hot."',...(bennyAboard()?['"Benny is missing a ladle again. This time it was not Will. I needed a drumstick."']:[]),...(S.jon.st==='crew'?['"Big Jon hums. Nobody told me Big Jon hums. It is so low that the cups rattle."']:[])];
  zevPage(S.day%2?'smile':'sly',grump('zev')||L[S.day%L.length],[['Play something',()=>reopen(openSongs)],...(scene==='city'?[S.zev.with?['Wait by the ship',()=>zevSet(false)]:['Walk with me',()=>zevSet(true)]]:[]),['As you were',null]],ZEV_TERMS)}

/* ---- the songs ----
   notes: [beat, length in beats, [midi notes]]. All three tunes are original, and stay in the low and middle range. */
const SONGS={
  distract:{t:'Distraction Song',c:'#ffd84a',does:`Every Tithe trooper in earshot stops to listen for ${SONG_HOLD} seconds. A chase ends.`,quote:'"They always look for whoever is singing. Nobody looks at whoever is leaving."',bpm:116,
    notes:[...[0,4,8,12].flatMap((b,i)=>{const r=[50,55,48,50][i];return[[b,1,[r]],[b+1,.5,[r+12,r+16]],[b+2,1,[r+7]],[b+3,.5,[r+12,r+16]]]}),[0,.7,[62]],[.67,.3,[64]],[1,1,[66]],[2,.7,[69]],[2.67,.3,[66]],[3,1,[62]],[4,.7,[67]],[4.67,.3,[66]],[5,1,[64]],[6,1.6,[59]],[8,.7,[60]],[8.67,.3,[64]],[9,1,[67]],[10,.7,[66]],[10.67,.3,[64]],[11,1,[60]],[12,.7,[62]],[12.67,.3,[66]],[13,1,[64]],[14,2.6,[62,66]]]},
  fuel:{t:'Fuel Song',c:'#ff9a4a',does:'The engine hums along. The next hop takes 1 less fuel.',quote:'"It is about fuel. The engine likes songs about itself."',bpm:100,
    notes:[0,4,8,12].flatMap((b,i)=>{const r=[40,40,45,47][i];return[[b,.6,[r,r+7]],[b+.67,.3,[r+12]],[b+1,.6,[r+15]],[b+1.67,.3,[r+12]],[b+2,.6,[r+10,r+17]],[b+2.67,.3,[r+12]],[b+3,1,[r+7]]]}).concat([[2.67,1.2,[59]],[6.67,1.2,[62]],[10.67,1.2,[60]],[14,2.4,[54,59]],[16,3,[40,47,52]]])},
  hymn:{t:'Colony Hymn',c:'#9fe07a',does:'The next gift to a kitchen or colony earns double Folk Hero.',quote:'"Everybody knows this one. Nobody remembers learning it."',bpm:80,
    notes:[[0,3,[41,48,53,57]],[3,3,[38,45,53,57]],[6,3,[46,53,58,62]],[9,3,[36,48,52,55]],[12,4,[41,48,53,57]],[0,1.8,[60]],[2,.9,[62]],[3,1.8,[65]],[5,.9,[62]],[6,1.8,[65]],[8,.9,[67]],[9,1.8,[64]],[11,.9,[60]],[12,3.6,[65]]]}};
const songSecs=k=>Math.max(...SONGS[k].notes.map(n=>n[0]+n[1]))*60/SONGS[k].bpm;
// a plucked string with a soft front: two slightly detuned oscillators through a closing filter
function pluck(f,t,dur,vol){const c=AU.ctx,o=c.createOscillator(),o2=c.createOscillator(),q=c.createBiquadFilter(),g=c.createGain();o.type='triangle';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f*1.005;q.type='lowpass';q.frequency.setValueAtTime(Math.min(2600,f*7),t);q.frequency.exponentialRampToValueAtTime(Math.max(260,f*1.6),t+Math.min(.6,dur));
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0006,t+dur+.35);const h=c.createGain();h.gain.value=.35;o.connect(q);o2.connect(h);h.connect(q);q.connect(g);g.connect(AU.song);o.start(t);o2.start(t);o.stop(t+dur+.4);o2.stop(t+dur+.4)}
const songReady=()=>AU.ctx&&SET.sound&&AU.ctx.state==='running';
function hushSong(){if(AU.song){const g=AU.song,t=AU.ctx.currentTime;g.gain.setTargetAtTime(0,t,.05);setTimeout(()=>g.disconnect(),400);AU.song=null}musicLevel()}
function playNotes(notes,beat,vol){if(!songReady())return;themeStop();hushSong();const c=AU.ctx;AU.song=c.createGain();AU.song.gain.value=.55;AU.song.connect(AU.master);const t=c.currentTime+.02;let end=0;
  for(const [b,l,m] of notes){m.forEach((k,i)=>pluck(mf(k),t+b*beat+i*.018,l*beat,vol*(m.length>2?.7:1)));end=Math.max(end,(b+l)*beat)}
  if(SET.music){const g=AU.music.gain;g.cancelScheduledValues(t);g.setTargetAtTime(.03,t,.35);g.setTargetAtTime(.16,t+end,.9)}}
function canHit(m){if(!songReady())return;const t=AU.ctx.currentTime;noise(t,.05,.5,m?900:320);if(m&&AU.song)pluck(mf(m),t,.5,.2)}
const songSound=k=>playNotes(SONGS[k].notes,60/SONGS[k].bpm,.15);
const inEarshot=()=>TRP.filter(m=>!(m.ent>0)&&Math.hypot(m.x-P.x,m.y-P.y)<SONG_REACH);
// why a song cannot be played right now, or '' if it can
function songNo(k){if(k==='distract'){if(!zevAlong()||scene!=='city')return 'Zev has to be walking with you';if(S.zev.on[k]===S.day)return 'Played today';return inEarshot().length?'':'No troopers in earshot'}
  if(S.zev[k])return 'Still in the air';return S.zev.on[k]===S.day?'Played today':''}
function playSong(k){const no=songNo(k);if(no)return toast(`${SONGS[k].t}: ${no.charAt(0).toLowerCase()+no.slice(1)}`);const n=zevNPC();S.zev.on[k]=S.day;S.zev.last=k;feel('song');
  if(k==='distract'){const L=inEarshot();for(const m of L){m.ent=SONG_HOLD;m.see=0;m.lost=0;m.path=null;m.moving=false;m.qs=null;m.st='stand';m.t=0;m.wait=1}trpCalm=Math.max(trpCalm,SONG_HOLD);toast(`${L.length>1?`${L.length} troopers stop`:'The trooper stops'} to listen. Go`,2600)}
  else{S.zev[k]=true;toast(k==='fuel'?'The Merry Lark is humming. The next hop takes 1 less fuel':'People are humming it already. The next gift counts double',3200)}
  songSound(k);if(n)n.playT=songSecs(k);save(true);hudKey='';if(scene==='city')closeModal();else reopen(openSongs)}
function openSongs(){if(!zevAboard())return;
  openModal(`<h2 class="h">Zev's songs</h2><div class="sg">${Object.entries(SONGS).map(([k,o])=>{const no=songNo(k);return`<div class="sc" style="--c:${o.c}"><b>${o.t}</b><span>${o.does}</span><i>${o.quote}</i><button data-s="${k}" ${no?'disabled':'class="pri"'}>${no||'Play it'}</button></div>`}).join('')}</div><p class="small">Each song works once a day. A new day starts when you land.</p><div class="row">${scene==='city'?'<button data-close>Not now</button>':'<button id="sgB">Back to the ship</button>'}</div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>playSong(b.dataset.s));if($('sgB'))$('sgB').onclick=()=>reopen(openLark)}
// one press opens the list, holding plays the last song again
const songsNow=()=>scene==='city'&&zevAlong()&&!modalOpen()&&!(wig&&wig.live);let songHold=0;
function songDown(){if(!songsNow())return;clearTimeout(songHold);songHold=setTimeout(()=>{songHold=0;if(songsNow())S.zev.last?playSong(S.zev.last):openSongs()},450)}
function songUp(){if(!songHold)return;clearTimeout(songHold);songHold=0;if(songsNow())openSongs()}
// used up by the next hop, and by the next gift
const tuned=()=>{const t=!!S.zev.fuel;S.zev.fuel=false;return t};
const hymnTimes=()=>{const h=S.zev.hymn;S.zev.hymn=false;if(h)toast('The Colony Hymn: that gift counts double',2600);return h?2:1};
