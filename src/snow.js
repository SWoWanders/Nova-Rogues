/* ---------------- footsteps on snow (Rimefall) ----------------
   Recorded steps (sounds/snow, cut by snow_steps.py), one set for each kind of ground, never the same one twice running.
   They live inside the page and are unpacked when Nova first walks in Rimefall. Until then the ordinary step is used. */
const SNOW_SRC=__SNOW_STEPS__;
const SN={buf:{},load:null,last:'',foot:0,said:[]},SNOW_VOL=.45;
function snowLoad(){if(SN.load||!AU.ctx)return;
  SN.load=Promise.all(Object.entries(SNOW_SRC).map(([k,b])=>new Promise(y=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    AU.ctx.decodeAudioData(u.buffer,d=>{SN.buf[k]=d;y()},()=>y())})))}
// what is underfoot: deep snow, the trodden paths, ice by the lake, or slush once the town is warm. Null is bare ground: the landing pad, the bridge, indoors, any other world
function snowAt(x,y){if(scene!=='city'||CUR!=='rime'||onBridge(x,y)||Math.hypot(x-SHIP.x-SHIP.w/2,y-SHIP.y-SHIP.h/2)<310)return null;
  const path=pathDist(x,y)<50||BLD.some(b=>!b.pad&&Math.abs(x-b.cx)<62&&y>b.base-14&&y<b.base+42);
  if(thawFree()&&(path||Math.hypot(x-3140,y-2620)<330))return'wet';
  if(inRiver(x,y,90))return'ice';
  return path?'packed':'deep'}
// true when it has played, so that the ordinary step stays quiet
function snowStep(t){const g=snowAt(P.x,P.y);if(!g)return false;snowLoad();
  const all=Object.keys(SN.buf).filter(k=>k.startsWith(g)),L=all.length>1?all.filter(k=>k!==SN.last):all;if(!L.length)return false;
  const k=SN.last=L[Math.random()*L.length|0],s=AU.ctx.createBufferSource(),v=AU.ctx.createGain();SN.foot^=1;
  s.buffer=SN.buf[k];s.playbackRate.value=(SN.foot?.97:1.02)+(Math.random()-.5)*.08;v.gain.value=SNOW_VOL*(SN.foot?1:.88)*(.92+Math.random()*.16);
  s.connect(v);v.connect(AU.sfx);s.onended=()=>v.disconnect();s.start(t);SN.said.push(k);if(SN.said.length>40)SN.said.shift();return true}
