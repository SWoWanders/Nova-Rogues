/* ================= Nova asleep in his bunk =================
   Sleeping aboard: the screen dips, Nova lies in the bunk that was tapped, breathes and snores for SLEEP_S seconds, and the day turns when he wakes.
   Pictures come from sleep_art.py: 'bed' is the sheet and his head, 'quilt' the cover raised over him. Boxes are in ship plan units. */
const SLEEP_ART=__SLEEP_ART__,SLEEP_IMG={},SLEEP_S=5,SLEEP_DIP=.4;
const BUNK={top:{x:864,y:1109,w:222,h:80,chest:52,head:[888,1146],to:1},low:{x:909,y:1210,w:174,h:68,chest:106,head:[1044,1236],to:-1}};
let SLEEP=null,bunkPick='low';
const bunkTaken=()=>S.crew.includes(POD_RECRUIT.name);   // the top bunk is hers once she is aboard
const bunkFor=()=>bunkTaken()?'low':bunkPick;
for(const k in SLEEP_ART){SLEEP_IMG[k]=new Image();SLEEP_IMG[k].src=SLEEP_ART[k]}
function sleepStart(bunk){if(SLEEP||!ROOM)return;P.path=null;P.goal=null;P.moving=false;keys.clear();ROOM.say=null;SLEEP={bunk,t:0,snore:0,end:SLEEP_DIP+SLEEP_S};showHUD(false)}
function sleepSkip(){if(SLEEP&&SLEEP.t>SLEEP_DIP+.5)SLEEP.end=Math.min(SLEEP.end,SLEEP.t)}   // a tap or a key wakes him early; the night still counts
function stepSleep(dt){const q=SLEEP;q.t+=dt;if(ROOM.g)ROOM.g.ph+=dt;
  const b=sleepBreath(q.t);if(b.n>q.snore&&q.t<q.end-.6){q.snore=b.n;sfx('snore')}
  if(q.t<q.end+SLEEP_DIP)return;
  SLEEP=null;ZOOM=roomZoom();ROOM.t=0;P.sector=2;P.idleT=0;showHUD(true);newDay();save(true);toast(`Day ${S.day}. Game saved.`);sfx('reward')}
// one breath is 2.5 seconds: in, then a slower way out. up runs 0 to 1, n counts the breaths
function sleepBreath(t){const u=Math.max(0,t-SLEEP_DIP)/2.5,p=u%1;return{n:Math.floor(u)+(t>SLEEP_DIP?1:0),up:p<.4?.5-.5*Math.cos(p/.4*Math.PI):.5+.5*Math.cos((p-.4)/.6*Math.PI)}}
const sleepIn=()=>!!SLEEP&&SLEEP.t>=SLEEP_DIP;   // true once he is in bed
// after the dip the view sits close on the bunks and creeps in a little
function sleepCam(){const k=ROOM.k,z=clamp(Math.min(VW/250,VH/330),.8,2.6);ZOOM=z*(1+.012*(SLEEP.t-SLEEP_DIP));cam.x=975*k;cam.y=1192*k}
function drawSleeper(){const B=BUNK[SLEEP.bunk],k=ROOM.k,bed=SLEEP_IMG[SLEEP.bunk+'_bed'],im=SLEEP_IMG[SLEEP.bunk+'_quilt'];if(!im.naturalWidth||!bed.naturalWidth)return;
  const up=GLOW_STILL.matches?0:sleepBreath(SLEEP.t).up,x=B.x*k,y=B.y*k,w=B.w*k,h=B.h*k,n=74,sw=im.width/n,dw=w/n;
  cx.drawImage(bed,x,y,w,h);
  // thin strips, each stretched up from the front edge of the bed: most over the chest, hardly at all at the feet
  for(let i=0;i<n;i++){const u=((i+.5)/n*B.w-B.chest)/48,a=up*2.6*k*Math.exp(-u*u),o=i<n-1?.4:0;cx.drawImage(im,i*sw,0,sw*(1+o),im.height,x+i*dw,y-a,dw*(1+o),h+a)}}
// night over the room, thinner around the sleeper and the lamp, then the Zs
function drawNight(){const B=BUNK[SLEEP.bunk],k=ROOM.k,hx=B.head[0]*k,hy=B.head[1]*k,R=280*k,g=cx.createRadialGradient(hx,hy,20*k,hx,hy,R);
  g.addColorStop(0,'rgba(22,18,62,.05)');g.addColorStop(.35,'rgba(22,18,62,.3)');g.addColorStop(1,'rgba(14,11,44,.68)');cx.fillStyle=g;cx.fillRect(cam.x-VW/ZOOM,cam.y-VH/ZOOM,VW/ZOOM*2,VH/ZOOM*2);
  const t=SLEEP.t-SLEEP_DIP,still=GLOW_STILL.matches;cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
  for(let i=0;i<9;i++){const age=still?(i<3?.7+i*.8:-1):t-.3-i*.8,life=2.6;if(age<0||age>life)continue;const p=age/life,z=(8+15*p)*k;
    cx.save();cx.translate(hx+B.to*(3+38*p+Math.sin(age*2.4+i)*3.5)*k,hy-(17+56*p)*k);cx.rotate(B.to*(.1+Math.sin(age*1.9+i*1.3)*.16));cx.globalAlpha=Math.min(1,p*7,(1-p)*3.2);
    cx.font=`bold ${z*1.35}px Impact,"Arial Black",sans-serif`;cx.lineWidth=z*.24;cx.strokeStyle='#18181B';cx.fillStyle=i%2?'#F2C14E':'#FAF3E0';const c=p<.25?'z':'Z';cx.strokeText(c,0,0);cx.fillText(c,0,0);cx.restore()}
  cx.textAlign='left';cx.textBaseline='alphabetic'}
function sleepDip(){const q=SLEEP,a=q.t<SLEEP_DIP?q.t/SLEEP_DIP:q.t<q.end?1-(q.t-SLEEP_DIP)/.45:(q.t-q.end)/SLEEP_DIP;if(a<=0)return;cx.setTransform(DPR,0,0,DPR,0,0);cx.fillStyle=`rgba(18,12,24,${Math.min(1,a)})`;cx.fillRect(0,0,VW,VH)}
