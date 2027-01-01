/* ---------------- footsteps ----------------
   Recorded steps, one set for each kind of ground, never the same one twice running: snow (sounds/snow, cut by snow_steps.py)
   and everything else (sounds/steps, prepared by ground_steps.py). They live inside the page and are unpacked at Nova's first step.
   Until then the ordinary step is used. Who recorded them is in STEP_CREDITS: some of them ask to be named. */
const SNOW_SRC=__SNOW_STEPS__,STEP_SRC=__GROUND_STEPS__;
const SN={buf:{},load:null,last:'',foot:0,said:[]},SNOW_VOL=.45;
const STEP_VOL={stone:.27,tile:.24,wood:.33,metal:.24,grass:.34,gravel:.3,water:.32};   // softer than snow: they are heard all the time
function snowLoad(){if(SN.load||!AU.ctx)return;
  SN.load=Promise.all(Object.entries({...SNOW_SRC,...STEP_SRC}).map(([k,b])=>new Promise(y=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
    AU.ctx.decodeAudioData(u.buffer,d=>{SN.buf[k]=d;y()},()=>y())})))}
// what is underfoot: deep snow, the trodden paths, ice by the lake, or slush once the town is warm. Null is no snow: the landing pad, the bridge, indoors, any other world
function snowAt(x,y){if(scene!=='city'||CUR!=='rime'||onBridge(x,y)||Math.hypot(x-SHIP.x-SHIP.w/2,y-SHIP.y-SHIP.h/2)<310)return null;
  const path=pathDist(x,y)<50||BLD.some(b=>!b.pad&&Math.abs(x-b.cx)<62&&y>b.base-14&&y<b.base+42);
  if(thawFree()&&(path||Math.hypot(x-3140,y-2620)<330))return'wet';
  if(inRiver(x,y,90))return'ice';
  return path?'packed':'deep'}
// and everything that is not snow, as it is painted
const HOLLOW_PAVED=[[24,34,730,1090],[890,455,1445,250],[2470,455,900,215],[890,1050,1445,80],[2470,1050,900,80],[890,1630,1445,76],[30,1630,720,60],[2470,1630,900,60],[40,2490,3320,76]];   // the tarmac and pavers of paintCity
function groundAt(x,y){
  if(scene==='room'&&ROOM){if(ROOM.ship)return Math.hypot(x/ROOM.k-620,y/ROOM.k-957)<134?'metal':'wood';   // the round hatch amidships
    return{moss:'wood',vesper:'tile',halfway:'tile'}[S.loc]||'stone'}
  if(scene!=='city')return null;
  if(onBridge(x,y))return{hollow:'stone',moss:'wood'}[CUR]||'metal';
  const pad=Math.hypot(x-SHIP.x-SHIP.w/2,y-SHIP.y-SHIP.h/2);if(pad<318)return{hollow:'stone',cinder:'stone',moss:pad<225?'stone':'wood'}[CUR]||'metal';
  if(CUR==='halfway')return'metal';
  if(CUR==='hollow')return onRoad(x,y,20)||HOLLOW_PAVED.some(([a,b,w,h])=>x>a&&x<a+w&&y>b&&y<b+h)?'stone':'gravel';
  if(CUR==='cinder')return onRoad(x,y,22)?'stone':'gravel';
  const door=BLD.some(b=>!b.pad&&Math.abs(x-b.cx)<62&&y>b.base-14&&y<b.base+42);
  if(CUR==='vesper')return door||pathDist(x,y)<56||CITY.vesper.plazas.some(([a,b,q])=>Math.hypot(x-a,y-b)<q)?'stone':'gravel';
  if(CUR==='moss')return onDeck(x,y)?'wood':!riverLow()&&inRiver(x,y,42)?'water':door||pathDist(x,y)<50?'gravel':'grass';
  return null}
// true when it has played, so that the ordinary step stays quiet
function snowStep(t){const snow=snowAt(P.x,P.y),g=snow||groundAt(P.x,P.y);if(!g)return false;snowLoad();
  const all=Object.keys(SN.buf).filter(k=>k.startsWith(g+'_')),L=all.length>1?all.filter(k=>k!==SN.last):all;if(!L.length)return false;
  const k=SN.last=L[Math.random()*L.length|0],s=AU.ctx.createBufferSource(),v=AU.ctx.createGain();SN.foot^=1;
  s.buffer=SN.buf[k];s.playbackRate.value=(SN.foot?.97:1.02)+(Math.random()-.5)*.08;v.gain.value=(snow?SNOW_VOL:STEP_VOL[g])*(SN.foot?1:.88)*(.92+Math.random()*.16);
  s.connect(v);v.connect(AU.sfx);s.onended=()=>v.disconnect();s.start(t);SN.said.push(k);if(SN.said.length>40)SN.said.shift();return true}
// the recordings whose licence asks for a name, a link and a word on what was changed (Creative Commons Attribution)
const STEP_CREDITS=[['footstep-concrete','swuing','https://freesound.org/people/swuing/sounds/38873/','4.0'],['footstep-wood','swuing','https://freesound.org/people/swuing/sounds/38876/','4.0'],['footstep-grass','swuing','https://freesound.org/people/swuing/sounds/38874/','4.0'],['boots on aluminum ladder 01','Eelke','https://freesound.org/people/Eelke/sounds/462598/','4.0'],
  ['Water Footsteps','EminYILDIRIM','https://freesound.org/people/EminYILDIRIM/sounds/608663/','4.0'],['Squeaky footstep','ceberation','https://freesound.org/people/ceberation/sounds/235524/','3.0']];
function openCredits(){const a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener" style="color:inherit">${t}</a>`;
  openModal(`<h2 class="h">Sound credits</h2><p>Some of Nova's footsteps are made from these recordings. They were cut, filtered and evened out in loudness.</p>${STEP_CREDITS.map(([t,w,u,v])=>`<p><b>${a(u,t)}</b><br>by ${w}, ${a(`https://creativecommons.org/licenses/by/${v}/`,`CC BY ${v}`)}</p>`).join('')}
  <p class="small">With thanks to those who gave their sounds to everybody (Creative Commons 0): Ali_6868, Corsica_S, Iwan Gabovitch, Dekpi, Black Lodge Games, Kenney, rubberduck and Zane Little Music.</p><div class="row"><button data-close>Close</button></div>`)}
