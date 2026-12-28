/* ================= moving light over still paint =================
   Ovens, lanterns, neon, steam: the pictures are still, so soft see-through shapes are laid over them and those move.
   Where they go is in glow_data.json, made by glow_spots.py (the kinds are listed there). Rooms are in plan units, street pieces in hundredths
   of their width. Everything is a smooth function of the clock, so nothing is stored, nothing is stepped, and nothing blinks hard:
   the quickest full swing is about once a second. With "reduce motion" set on the device it all stands still. */
const GLOW=__GLOW__,GLOW_STILL=matchMedia('(prefers-reduced-motion:reduce)'),GLOW_PIC={};
const glowTime=()=>GLOW_STILL.matches?2:performance.now()/1000;
// soft round light and one lick of flame, each painted once per colour and then only stamped
function glowBlob(c){let b=GLOW_PIC[c];if(b)return b;b=GLOW_PIC[c]=mkCanvas(64,64);const x=b.getContext('2d'),n=parseInt(c,16),q=`${n>>16},${n>>8&255},${n&255}`,g=x.createRadialGradient(32,32,0,32,32,32);
  for(const [p,a] of [[0,1],[.18,.72],[.42,.3],[.7,.08],[1,0]])g.addColorStop(p,`rgba(${q},${a})`);x.fillStyle=g;x.fillRect(0,0,64,64);return b}
function glowLick(){let b=GLOW_PIC.lick;if(b)return b;b=GLOW_PIC.lick=mkCanvas(48,96);const x=b.getContext('2d');
  for(let i=0;i<9;i++){const k=1-i*.085,w=22*k,top=94-90*k*(1-i*.02);x.fillStyle=`rgba(255,${70+i*21},${10+i*i*2},${.13+i*.035})`;x.beginPath();x.moveTo(24,top);x.bezierCurveTo(24+w*.3,top+30*k,24+w,58,24+w*.92,76);x.bezierCurveTo(24+w*.8,96,24-w*.8,96,24-w*.92,76);x.bezierCurveTo(24-w,58,24-w*.3,top+30*k,24,top);x.fill()}return b}
// 0 to 1, wandering without a beat, for anything that burns
const glowWave=(t,s)=>.5+.22*Math.sin(t*5.1+s*2.3)+.16*Math.sin(t*8.3+s*4.7)+.12*Math.sin(t*2.7+s*1.3);
function glowAt(c,x,y,rx,ry,a){cx.globalAlpha=a;cx.drawImage(glowBlob(c),x-rx,y-ry,rx*2,ry*2)}
function glowFlames(x,y,w,h,t,s,a,n){const im=glowLick();
  for(let i=0;i<n;i++){const u=(i+.5)/n,mid=1-Math.abs(u-.5)*1.1,v=glowWave(t*1.05,s+i*1.9),lh=h*(.42+.62*v)*mid,lw=w/n*(1.75-.35*v),lean=(Math.sin(t*2.3+i*2.1+s)+.5*Math.sin(t*4.9+i))*.13;
    cx.save();cx.translate(x+w*u,y+h);cx.transform(1,0,lean,1,0,0);cx.globalAlpha=a*(.55+.45*v);cx.drawImage(im,-lw/2,-lh,lw,lh);cx.restore()}
  for(let i=0;i<3;i++){const p=(t*(.62+i*.09)+i*.37+s*.13)%1,lw=w*.2*(1-p*.6),lh=h*.42*(1-p*.5);cx.globalAlpha=a*.8*Math.sin(p*Math.PI);cx.drawImage(im,x+w*(.28+.22*i)+Math.sin(t*3+i*2)*w*.05-lw/2,y+h*(.72-p*.72)-lh/2,lw,lh)}}   // licks that break away and go out
function glowSparks(x,y,w,rise,t,s,n,z){cx.fillStyle='#ffd27a';for(let i=0;i<n;i++){const p=(t*(.22+.05*(i%4))+i*.618+s*.21)%1;cx.globalAlpha=Math.sin(p*Math.PI)*.9;const q=z*(1-p*.5);cx.beginPath();cx.arc(x+w*((i*.381+s*.17)%1)+Math.sin(t*1.8+i*2.4)*w*.07*(1+p),y-rise*p,q,0,7);cx.fill()}}
const GLOW_DRAW={
  F([,x,y,w,h],t,s){const v=glowWave(t*.8,s);   // open fire: the painted flame is dimmed a little, and live ones burn over it
    cx.save();cx.beginPath();cx.moveTo(x,y+h);cx.lineTo(x,y+h*.45);cx.bezierCurveTo(x,y-h*.12,x+w,y-h*.12,x+w,y+h*.45);cx.lineTo(x+w,y+h);cx.clip();
    cx.globalCompositeOperation='source-over';cx.fillStyle='#2a0803';cx.globalAlpha=.3-.12*v;cx.fillRect(x,y,w,h);cx.globalCompositeOperation='lighter';
    glowAt('ff7a1e',x+w/2,y+h*.8,w*.75,h*.7,.3+.3*v);glowFlames(x+w*.04,y,w*.92,h*.94,t,s,.62,6);glowSparks(x+w*.1,y+h*.85,w*.8,h*.9,t,s,6,w*.014);cx.restore();
    glowAt('ff8a32',x+w/2,y+h*.7,w*1.5,h*1.5,.1+.13*v);glowAt('ff9a42',x+w/2,y+h*2.1,w*1.35,h*.75,.06+.12*v)},   // light on the wall and on the floor in front
  G([,x,y,w,h],t,s){const v=glowWave(t*.7,s);cx.save();cx.beginPath();cx.rect(x,y,w,h);cx.clip();   // dodging leaves the black bars black, so the fire moves behind them
    cx.globalCompositeOperation='color-dodge';glowFlames(x,y,w,h,t*.85,s,.5,5);cx.restore();glowAt('ff7a2a',x+w/2,y+h/2,w*1.25,h*1.25,.1+.2*v)},
  K([,x,y,w,h],t,s){for(let i=0;i<5;i++)glowAt(i%2?'ff5a1a':'ff8a2a',x+w*(.15+.175*i),y+h*(.5+.22*Math.sin(i*2.4)),w*.3,h*.38,.1+.34*(.5+.5*Math.sin(t*(1.1+i*.17)+i*1.9+s)));   // each coal breathes at its own pace
    glowSparks(x+w*.1,y+h*.55,w*.8,h*1.1,t,s,6,w*.013)},
  L([,x,y,r,c],t,s){const v=glowWave(t*.75,s*3.1);glowAt(c,x,y,r*(1.25+.2*v),r*(1.25+.2*v),.12+.26*v);glowAt('fff0b8',x+Math.sin(t*3.1+s)*r*.03,y-r*.04*v,r*.24,r*(.3+.1*v),.2+.45*v)},
  C([,x,y,r,c],t,s){const v=.5+.5*Math.sin(t*1.3+s*1.7);glowAt(c,x,y,r*(1.15+.15*v),r*(1.15+.15*v),.1+.24*v)},
  N([,x,y,w,h,c],t,s){const v=.5+.5*Math.sin(t*1.7+s*2.1),dip=s%5===3?.35*Math.max(0,Math.sin(t*.9+s))**12:0,up=h>w,p=(t*.32+s*.29)%1,a=.13+.17*v-dip*.3;   // a hum, a tired tube now and then, and a pulse running along
    glowAt(c,x+w/2,y+h/2,w/2+(up?w*1.3:w*.12),h/2+(up?h*.12:h*1.8),Math.max(.03,a));glowAt(c,up?x+w/2:x+w*p,up?y+h*(1-p):y+h/2,up?w*1.1:w*.12,up?h*.16:h*1.6,.42*Math.sin(p*Math.PI))},
  B([,x,y],t,s,m){const v=Math.max(0,Math.sin(t*2.6+s*1.1))**3;glowAt('ff3a2a',x,y,m*(.5+.6*v),m*(.5+.6*v),.12+.75*v)},
  P([,x,y,r],t,s){for(let i=0;i<7;i++){const a=i*2.4+s,q=r*.82*Math.sqrt((i*.618+.13)%1),v=Math.max(0,Math.sin(t*(.9+.13*i)+i*2.2+s))**2,z=r*(.09+.05*(i%3));glowAt(i%3?'dfeaff':'ffe6c0',x+Math.cos(a)*q,y+Math.sin(a)*q,z,z,.85*v)}},
  V([,x,y,k=1],t,s,m){cx.globalCompositeOperation='source-over';const z=k===1?m:k/2;for(let i=0;i<5;i++){const p=(t*.17+i/5+s*.13)%1,q=z*(.35+p*.85);glowAt('f4efe6',x+Math.sin(t*.8+i*1.9+s)*z*.35*p+p*z*.5,y-p*z*3.1,q,q,.34*Math.min(1,p*5)*(1-p))}cx.globalCompositeOperation='lighter'},
  S([,x,y,r],t,s){const a=t*1.5+s;cx.fillStyle='#6dffa0';for(let i=0;i<10;i++){cx.globalAlpha=.24*(1-i/10);cx.beginPath();cx.moveTo(x,y);cx.arc(x,y,r*.93,a-(i+1)*.09,a-i*.09);cx.fill()}   // radar hand and its tail, and two echoes it lights as it passes
    for(const [q,d] of [[.8,.55],[3.9,.7]])glowAt('b8ffd0',x+Math.cos(q)*r*d,y+Math.sin(q)*r*d,r*.17,r*.17,.8*Math.max(0,1-((a-q)%6.2832+6.2832)%6.2832/3.4))},
  Z([,x,y,r],t,s){const p=Math.sin(t*1.1+s)*.86,w=Math.sqrt(1-p*p)*r;cx.save();cx.beginPath();cx.arc(x,y,r*.94,0,7);cx.clip();glowAt('6dffb0',x,y+p*r,w*1.5,r*.3,.55);cx.globalAlpha=.6;cx.fillStyle='#c8ffe0';cx.fillRect(x-w,y+p*r-r*.018,w*2,r*.036);cx.restore()},
  J([,x,y,w,h,c],t,s){const on=SET.music?1:.35,b=t*2.6,q=['ff5a8a','ffc24a','5ae0ff','a070ff'];   // lights climb both sides and meet at the top, livelier when the music is on
    for(let i=0;i<4;i++){const p=(t*.22*(on+.4)+i/4)%1,k=Math.min(1,p*1.6),up=Math.max(0,(p-.625)/.375);for(const d of [-1,1])glowAt(on<1?c:q[i],x+w/2+d*w*.42*(1-up),y+h*(.95-.7*k-.15*up),w*.24,h*.17,.5*on*Math.sin(p*Math.PI))}
    glowAt(c,x+w/2,y+h*.45,w*.95,h*.8,.1+.12*on*(.5+.5*Math.sin(b)))},
  W([,x,y,w,h],t,s){cx.lineCap='round';cx.strokeStyle='#e6fbff';for(let i=0;i<9;i++){const p=(t*(.75+.06*(i%4))+i*.29)%1,q=x+w*(.18+.64*((i*.618)%1)),z=h*.13;cx.globalAlpha=.55*Math.sin(p*Math.PI);cx.lineWidth=w*.05;cx.beginPath();cx.moveTo(q,y+(h-z)*p*p);cx.lineTo(q,y+(h-z)*p*p+z);cx.stroke()}
    cx.lineWidth=w*.035;for(let i=0;i<3;i++){const p=(t*.55+i/3)%1;cx.globalAlpha=.5*(1-p);cx.beginPath();cx.ellipse(x+w/2,y+h,w*(.3+p*1.4),w*(.09+p*.38),0,0,7);cx.stroke()}}};
/* Lay the light over one picture. list: its places. x, y: its top left corner. k: screen units for one of its units.
   m: how big a puff of steam or a beacon is, in its own units. near: only what is in view, for rooms larger than the screen. */
function drawGlow(list,x,y,k,m=9,seed=0,near=null){if(!list)return;const t=glowTime();cx.save();cx.translate(x,y);cx.scale(k,k);cx.globalCompositeOperation='lighter';
  for(let i=0;i<list.length;i++){const g=list[i];if(near&&!near(g[1]*k,g[2]*k))continue;GLOW_DRAW[g[0]](g,t+seed*.7,i+seed%17,m)}cx.restore()}
const drawPieceGlow=(set,n,x,y,w,seed=0)=>{const l=GLOW.pieces[set]?.[n];if(l)drawGlow(l,x,y,w/100,5,seed)};
