/* ---------------- sci-fi sound effects ----------------
   Recorded sounds (sounds/scifi, prepared by scifi_sounds.py from four CC0 packs: "50 Free SciFi Sound FX"
   by Black Lodge Games, "Sci-Fi Sounds" by Kenney, "60 CC0 Sci-Fi SFX" by rubberduck and "Theremin Sci-Fi Sparkles" by Zane Little Music, and a CC0 recording of retro computer bleeps).
   They live inside the page and are unpacked one at a time once sound is allowed. Until then sci() answers false and the caller's old sound plays.
   Gimbal never uses any of these: his voice is his own recording (gimbal.js). The robo sounds belong to radios, Speaking Panels and drones. */
const SCI_SRC=__SCIFI__;
const clips=(p,...n)=>n.map(i=>p+'_'+String(i).padStart(2,'0'));
const SCI={   // what happens: [sounds to choose from, volume]. All the sounds are equally loud to the ear
  launch:[clips('flyby',11),1.3],boost:[clips('flyby',8),1.2],land:[clips('field',15),.9],ramp:[clips('ramp',1,2),.8],touch:[clips('thud',2),1],rumble:[clips('rumble',1),1],
  jet:[clips('jet',1,2,3),.35],brake:[clips('brake',1,2,3),.5],near:[clips('whoosh',1,2,3),.9],autoOn:[clips('chime',1),.5],autoOff:[clips('chime',2),.5],map:[clips('ping',1),.5],pick:[clips('tick',1,2,3),.35],clamp:[clips('clamp',1,2,3),1.2],
  snap:[clips('snap',1,2,3,4),.5],smoke:[clips('smoke',1),1],click:[clips('switch',1,2),.8],crash:[clips('wreck',1),1.6],go:[clips('flyby',5),1],
  cutter:[clips('flyby',3,6),1],raider:[clips('flyby',4,10),1.1],ram:[clips('field',1),1.4],rock:[clips('hit',1,2),1.5],ring:[clips('clang',1,3,4),1],sun:[['wobble'],1.2],shield:[[...clips('bong',1,2,3,4,5),'field_11'],1],
  hull:[clips('alarm',1),.9],siren:[clips('alarm',2),.7],stun:[clips('beam',1,2,3),1.2],stunned:[clips('field',14),1],
  cloak:[clips('field',7),1.1],slip:[[...clips('pass',1,2),'field_13'],.8],part:[clips('clang',1,2,4),.5],join:[clips('field',2),.5],bay:[clips('field',4),1],
  radio:[clips('robo',1,2,3,4,5,6,7),.75],panel:[clips('robo',10),.8],zap:[[...clips('spark',1,2),'robo_09'],1],mended:[clips('robo',8),.9],
  lamp:[clips('field',5),1],scan:[clips('field',3),.8],pod:[clips('field',6),1],advert:[clips('field',10),1.3],ship:[clips('flyby',7),1],drive:[clips('field',9),1.3],
  open:[clips('dopen',1,2,3),.5],close:[clips('dclose',1,2,3),.5],bump:[clips('clang',1,3,4),1.3],buff:[clips('thud',1),1.2],slop:[clips('slop',1),.9],arcade:[clips('retro',1),1],
  find:[clips('find',1,2,3,4,5),.5],good:[clips('good',1,2,3,4),.3],wink:[clips('wink',1,2,3,4),.3],veil:[clips('veil',1,2,3),.7],star:[clips('star',1,2),.7],wisp:[clips('wisp',1,2,3,4,5,6,7,8),.3],   // theremin
  bleep:[clips('bleep',1,2,3,4,5,6,7,8,9),.3],chart:[clips('chart',1,2),.35],tele:[clips('tele',1,2,3,4),.25],boot:[clips('boot',1),.6],   // the retro computer
  pipes:[['pipes'],.9],wild:[[...clips('wild',1,2,3,4),...clips('ghost',1,2)],.3],beast:[clips('wild',5,6),.9],sky:[clips('flyby',1,2,9),.3]};
const SC={buf:{},load:null,last:{},said:[],loop:{},due:0,where:''};
function sciLoad(){if(SC.load||!AU.ctx)return;
  SC.load=Object.keys(SCI_SRC).reduce((p,k)=>p.then(()=>new Promise(y=>{const s=atob(SCI_SRC[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);SCI_SRC[k]='';
    AU.ctx.decodeAudioData(u.buffer,d=>{SC.buf[k]=d;y()},()=>y())})),Promise.resolve())}
// play one. at: seconds from now. vol: times the usual volume. far: muffled, and drifting from one side to the other. True when it has played
function sci(k,{at=0,vol=1,far=false}={}){if(!AU.ctx||!SET.sound||AU.ctx.state!=='running')return false;sciLoad();
  const [names,v]=SCI[k],all=names.filter(n=>SC.buf[n]),L=all.length>1?all.filter(n=>n!==SC.last[k]):all;if(!L.length)return false;
  const c=AU.ctx,t=c.currentTime+at,n=SC.last[k]=L[Math.random()*L.length|0],s=c.createBufferSource(),g=c.createGain();
  s.buffer=SC.buf[n];s.playbackRate.value=far?.7+Math.random()*.15:.97+Math.random()*.06;g.gain.value=v*vol;let end=g;s.connect(g);
  if(far){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=900;end.connect(f);end=f;
    if(c.createStereoPanner){const p=c.createStereoPanner(),d=Math.random()<.5?-.8:.8;p.pan.setValueAtTime(d,t);p.pan.linearRampToValueAtTime(-d,t+2);end.connect(p);end=p}}
  end.connect(AU.sfx);s.onended=()=>end.disconnect();s.start(t);SC.said.push(k+':'+n);if(SC.said.length>40)SC.said.shift();return true}
// a voice on a radio: a few squawks in a row, no words
function sciRadio(n=3,at=0){let ok=false;for(let i=0;i<n;i++)ok=sci('radio',{at:at+i*.5})||ok;return ok}

// hatches and sliding doors: the Merry Lark, and the towns whose doors are machines. Elsewhere a door is a door
const SCI_DOORS=['rime','vesper','halfway'],sciDoor=(k,ship)=>(ship||SCI_DOORS.includes(S.loc))&&sci(k)||sfx(k);

/* ---- sounds that go on: how loud each should be right now, and the now-and-then sounds of a place ---- */
function sciPlace(){   // [loops {name: volume}, now-and-then sound, its shortest and longest wait in seconds, far away?, volume]
  if(!S||document.hidden||!SET.sound)return[{}];
  const quiet=modalOpen();
  const near=(d,r)=>Math.max(0,1-d/r);   // 1 beside it, 0 from r away
  if(scene==='flight'&&F){const w={ship:.06,space:.22};if(quiet)return[w];w.sizzle=.5*near(Math.max(0,Math.hypot(F.x,F.y)-200),300);const fl=Math.min(1,F.flame);w.engine=fl*.5;if(F.boost>0)w.boost=.6;
    for(const e of F.enemies)if(e.on&&!(e.stun>0)){const k=e.kind==='patrol'?'cutter':'raider';w[k]=Math.max(w[k]||0,.6*near(Math.hypot(e.x-F.x,e.y-F.y),900))}return[w,'wisp',22,65]}
  if(scene==='slip')return[{ship:.08,space:.22},'wisp',3,7];
  if(scene==='room'){const c=ROOM?.ship&&ROOM.spots.find(s=>s.id==='console');if(!ROOM?.ship)return[{}];
    const n=c?near(Math.hypot(c.x+c.w/2-P.x,c.y+c.h-P.y),260):0,w={ship:.14,computer:.16*n};return quiet||SLEEP?[w]:n>.15?[w,'bleep',9,24,false,.4+.6*n]:[w,'pipes',45,110,false,.25]}   // the console thinks aloud when Nova is beside it
  if(scene==='sky')return[{screens:.09},quiet?null:'tele',14,34];
  if(scene==='away'&&FLY)return[{city:quiet||FLY.end?0:.4}];
  if(scene==='apron')return S.dome.st==='free'?[{}]:[{dome:.2}];
  if(scene==='drain')return DR&&(DR.kind==='drain'||DR.kind==='pump')?[{drains:.14,steam:.4*Math.max(0,...DR.L.vent.map(v=>near(Math.hypot(v%DR_W-DR.p%DR_W,(v/DR_W|0)-(DR.p/DR_W|0)),4)))},quiet?null:'pipes',14,34,false,.5]:[{}];
  if(scene==='boat'&&BOAT)return[{launch:quiet?0:.5*Math.max(0,...BOAT.T.filter(o=>o.k==='launch').map(o=>near(Math.abs(o.s-BOAT.s),760)))},quiet?null:'wild',7,18];
  if(scene==='ski'&&SKI){const w={mobile:quiet?0:.5*Math.max(0,...SKI.T.filter(o=>o.k==='mob'&&o.busy<=0).map(o=>near(Math.hypot(o.x-SKI.x,o.y-SKI.y),850)))},d=Math.min(1e9,...SKI.T.filter(o=>o.k==='beast').map(o=>Math.hypot(o.x-SKI.x,o.y-SKI.y)));return d<450?[w,quiet?null:'beast',3.5,5,false,1-d/520]:[w]}
  if(scene==='city'&&CUR==='moss')return[{},quiet?null:'wild',12,32];
  if(scene==='brass'||scene==='city'&&['hollow','cinder','vesper','halfway'].includes(CUR))return[{},quiet&&scene==='city'?null:'sky',28,75,true];
  return[{}]}
const SCI_LOOPS=Object.keys(SCI_SRC).filter(k=>k.startsWith('loop_')).map(k=>k.slice(5)),SLOW=['ship','dome','screens','space','drains'];   // those that fade in and out gently
function sciTick(){const c=AU.ctx;if(!c||c.state!=='running')return;const t=c.currentTime,[want,k,lo,hi,far,vol]=sciPlace();
  for(const n of SCI_LOOPS){const v=Math.round((want[n]||0)*50)/50;let l=SC.loop[n];
    if(!l){if(!v||!SC.buf['loop_'+n])continue;const s=c.createBufferSource(),g=c.createGain();s.buffer=SC.buf['loop_'+n];s.loop=true;s.loopStart=.1;s.loopEnd=s.buffer.duration>10?12.1:4.1;g.gain.value=0;s.connect(g);g.connect(AU.sfx);s.start(t,.1+Math.random()*3);l=SC.loop[n]={s,g,v:0,off:0}}
    if(v!==l.v){l.v=v;l.g.gain.cancelScheduledValues(t);l.g.gain.setTargetAtTime(v,t,SLOW.includes(n)?.5:.1)}
    if(n==='engine'&&F)l.s.playbackRate.setTargetAtTime((F.boost>0?1.1:.85)+.2*Math.min(1,Math.hypot(F.vx,F.vy)/175),t,.2);
    if(v)l.off=0;else if(!l.off)l.off=t+3;else if(t>l.off){l.s.stop();l.g.disconnect();delete SC.loop[n]}}
  if(!k){if(SC.where)SC.where=SC.due=0;return}
  if(SC.where!==k){SC.where=k;SC.due=t+lo*(.3+Math.random()*.5);return}   // just arrived: the first one comes a little sooner
  if(k==='bleep'&&GV.src){SC.due=Math.max(SC.due,t+4);return}   // never over Gimbal: nobody should mistake the computer for him
  if(t<SC.due)return;SC.due=t+lo+Math.random()*(hi-lo);sci(k,{far:!!far,vol:vol??1})}
document.addEventListener('visibilitychange',sciTick);
