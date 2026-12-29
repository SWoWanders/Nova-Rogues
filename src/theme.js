/* ---------------- main theme song: music/nova-rogues-theme.mp3 ----------------
   Loops on the title screen. Pressing New Game or Continue lets the pass that is playing finish, then the town music comes in.
   Browsers allow no sound before the first tap, and that tap is often New Game itself, so in that case it plays once through. */
const THEME_SRC='__THEME__';
const TH={buf:null,load:null,failed:false,src:null,gain:null,until:0,slept:false,plays:0,at:0};
const TH_VOL=.42,TH_FROM=2;   // the record crackles for 3 seconds before the tune; the first play joins it a second before
const themeOn=()=>SET.music&&SET.sound;
const themeHeard=()=>!!(AU.ctx&&AU.ctx.state==='running'),themeInfo=()=>({on:!!TH.src,loop:!!(TH.src&&TH.src.loop),plays:TH.plays,ctx:AU.ctx&&AU.ctx.state,failed:TH.failed,len:TH.buf&&TH.buf.duration,t:themeTime(),sing:!!KA,singDone:!!(KA&&KA.done)});
function themeLoad(){
  if(TH.load||!AU.ctx)return;
  TH.load=fetch(THEME_SRC,{priority:'low'}).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((y,n)=>AU.ctx.decodeAudioData(b,y,n))).then(b=>{TH.buf=b}).catch(()=>{TH.failed=true});   // without the file the town music plays instead
}
function themeStart(from=TH_FROM){
  const c=AU.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=TH.buf;s.loop=scene==='title'&&!KA;g.gain.value=KA?TH_VOL*1.6:TH_VOL;s.connect(g);g.connect(AU.master);
  s.onended=()=>{g.disconnect();if(TH.src===s)TH.src=TH.gain=null};
  s.start(0,from);TH.from=from;TH.src=s;TH.gain=g;TH.until=0;TH.plays++;TH.at=c.currentTime;kaWake();
}
function themeStop(){
  TH.until=0;if(!TH.src)return;const t=AU.ctx.currentTime;TH.gain.gain.setTargetAtTime(0,t,.25);TH.src.stop(t+1.2);TH.src=TH.gain=null;
}
// the place in the song that is being heard now, or null. Wireless headphones play late, and the browser says by how much
function themeTime(){if(!TH.src||AU.ctx.state!=='running')return TH.src?TH.last||0:null;const t=AU.ctx.currentTime-TH.at+TH.from-Math.min(.5,AU.ctx.outputLatency||0);return TH.last=Math.max(0,t)%TH.buf.duration}
// sing along: from the top, once, a little louder
function themeSing(){if(TH.src)themeStop();themeLoad();const q=KA;Promise.resolve(TH.load).then(()=>{if(KA===q&&q&&TH.buf){if(TH.src)themeStop();themeStart(1)}})}
// New Game and Continue call this: finish the pass that is playing, or play one if none could start yet
function themeLeave(){if(TH.src)TH.src.loop=false;else if(themeOn())TH.until=performance.now()+6000}
// runs on the music clock; true while the town music should stay quiet
function themeTick(){
  const title=scene==='title',ok=title||scene==='city'||scene==='room'||scene==='brass'||scene==='apron';
  if(KA&&KA.k==='theme')return true;
  if(TH.src){if(!themeOn()||!ok)themeStop();else if(title){TH.src.loop=true;TH.gain.gain.value=TH_VOL}}
  else if(themeOn()&&ok&&(title||performance.now()<TH.until)){themeLoad();if(TH.buf)themeStart()}
  return !!TH.src||!TH.failed&&(title||performance.now()<TH.until);
}
function themeBtn(){const b=$('themeBtn'),t=!themeHeard()&&themeOn()?'▶ Play the theme song':`♪ Music: ${themeOn()?'on':'off'}`;if(b.textContent!==t)b.textContent=t}
$('themeBtn').onclick=()=>{
  const was=themeHeard()&&TH.src&&AU.ctx.currentTime-TH.at>1;unlockAudio();   // a key press wakes the sound just before its click arrives
  if(!themeOn())SET.sound=SET.music=true;else if(was)SET.music=false;
  saveSet();syncMute();themeBtn();
};
$('title').addEventListener('click',e=>{if(e.target.id!=='themeBtn')unlockAudio()});
document.addEventListener('visibilitychange',()=>{   // no song from a hidden tab
  if(!AU.ctx)return;
  if(document.hidden){if(TH.src&&AU.ctx.state==='running'){TH.slept=true;AU.ctx.suspend()}}
  else if(TH.slept){TH.slept=false;AU.ctx.resume().catch(()=>{})}
});
