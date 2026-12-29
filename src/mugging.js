/* ---------------- muggings played by two characters together ----------------
   Each mugger has a wrestling hold with Nova in the same picture, so hands and bodies really meet.
   A sheet runs: intro, loop (the struggle), then win and lose, 24 frames a second. Drawn with the mugger on the left and mirrored for the other side.
   sprites/mug/<mugger>_hold.webp is the pair; <mugger>_hold_<disguise>.webp is Nova alone in that disguise, drawn over it.
   Made by art/mugging/ (see README). A mugger does not go for Nova until his sheet is here, so no mugging runs without its animation. */
const PAIR_META=__MUG_PAIR_META__,PAIR_SRC=__MUG_PAIR_SRC__,PAIR_PIC={},PAIR_SIDE=-1,PAIR_FPS=24,PAIR_REACH=44;
let PAIR=null;   // {m,key,side,f,ph:'step'|'intro'|'loop'|'win'|'lose',t,out,kick}
const pairKey=ty=>ty+'_hold';
function pairPic(k){let q=PAIR_PIC[k];if(!q&&PAIR_SRC[k]){q=PAIR_PIC[k]={i:null,ok:false};const m=PAIR_META[k.replace(/_hold.*/,'_hold')];
  loadSheet(PAIR_SRC[k],i=>fitSheet(i,m.rows,m.w,m.h),i=>{q.i=i;q.ok=i.width===m.w*2*m.cols&&i.height===m.h*2*m.rows})}return q}   // another size: this page is older than the pictures
const pairGuise=()=>{const g=S&&S.guise&&S.guise.on;return g&&PAIR_SRC['sluggo_hold_'+g]?g:null};
// the pictures for this mugger and what Nova is wearing: asks for them, and says if they are all here
function pairFetch(ty){const g=pairGuise();return[pairKey(ty),g&&pairKey(ty)+'_'+g].filter(Boolean).map(pairPic)}
const pairReady=ty=>pairFetch(ty).every(q=>q&&q.ok);
// where the mugger stands (index 2,3) on a side of Nova, in the street
function pairSpot(ty,side,at='start'){const m=PAIR_META[pairKey(ty)];if(!m)return null;const f=side===PAIR_SIDE?1:-1,q=m[at];return{x:P.x+q[2]*f*NOVA_SCALE,y:P.y+q[3]*NOVA_SCALE,nx:P.x+q[0]*f*NOVA_SCALE,ny:P.y+q[1]*NOVA_SCALE}}
const pairFree=(ty,side)=>{const s=pairSpot(ty,side);if(!s)return false;for(let i=2;i<=6;i++)if(blockedPx(P.x+(s.x-P.x)*i/6,P.y+(s.y-P.y)*i/6))return false;return true};
// his own side of Nova if there is room, else the other, else 0: never inside a wall
function pairPlan(m){const near=m.x>=P.x?1:-1;return pairFree(m.ty,near)?near:pairFree(m.ty,-near)?-near:0}
function pairStart(m,side){const s=pairSpot(m.ty,side);
  PAIR={m,key:pairKey(m.ty),side,f:0,ph:'step',t:0,out:null,kick:0};P.sector=side>0?3:1;   // a hold comes from behind
  m.was=m.st;m.path=[{x:s.x,y:s.y}]}
function pairEnd(r){if(PAIR)PAIR.out=r==='win'||r==='smoke'?'win':'lose'}
function pairStep(dt){const q=PAIR,m=q.m,M=PAIR_META[q.key];q.t+=dt;q.kick=Math.max(0,q.kick-dt*3);
  if(!q.out&&!(wig&&wig.live))q.out='win';   // the escape panel was closed some other way: let Nova go
  if(q.ph==='step'){   // the last step or two into place, with his walk
    const g=m.path&&m.path[0],there=!g||mugWalk(m,Math.max(SPEED*1.15,Math.hypot(g.x-m.x,g.y-m.y)/Math.max(dt,.55-q.t)),dt);   // as fast as it takes to be there in half a second: no jump
    if(there){const s=pairSpot(m.ty,q.side);m.x=s.x;m.y=s.y;m.path=null;m.moving=false;m.sector=q.side>0?3:1;m.face=-q.side;
      if(pairReady(m.ty)){q.ph='intro';q.f=0;[q.pic,q.over]=pairFetch(m.ty)}else if(q.out)pairDone(null)}
    return}
  const [a,b]=M.loop;let v=dt*PAIR_FPS*(q.ph==='loop'?1+.6*q.kick:1);
  if(q.ph==='intro'){if(q.out)v*=1.8;q.f+=v;if(q.f>=a)q.ph='loop'}
  if(q.ph==='loop'){
    if(!q.out){q.f+=v;if(q.f>=b)q.f=a+(q.f-b)%(b-a)}
    else{   // both endings leave from the loop's first pose: go there the short way round
      const back=q.f-a<(b-a)/2;q.f+=(back?-1:1)*dt*PAIR_FPS*2.2;if(q.f<=a||q.f>=b){q.ph=q.out;q.f=b}}
  }else if(q.ph==='win'||q.ph==='lose'){q.f+=v;if(q.f>=M.end)pairDone(q.ph)}
}
// both step out of the picture just where it leaves them
function pairDone(at){const q=PAIR,m=q.m;PAIR=null;if(at){const s=pairSpot(m.ty,q.side,at),px=P.x,py=P.y;if(!blockedPx(s.nx,s.ny)){P.x=s.nx;P.y=s.ny}
    let u=1;while(u>0&&blockedPx(px+(s.x-px)*u,py+(s.y-py)*u))u-=.1;m.x=px+(s.x-px)*u;m.y=py+(s.y-py)*u}
  else if(blockedPx(m.x,m.y)){m.x=P.x;m.y=P.y}
  if(q.out||!(wig&&wig.live)){m.st='flee';m.t=0}}
const pairOn=()=>PAIR&&PAIR.ph!=='step';
function drawPair(){const q=PAIR,M=PAIR_META[q.key];let f=Math.floor(q.f);
  if(q.ph==='intro')f=Math.min(f,M.loop[0]-1);else if(q.ph==='loop')f=Math.max(M.loop[0],Math.min(f,M.loop[1]-1));else{f=Math.min(f,M.end);if(q.ph==='lose')f+=M.end-M.loop[1]+1}
  const s=NOVA_SCALE,w=M.w*2,h=M.h*2,sx=f%M.cols*w,sy=Math.floor(f/M.cols)*h;cx.save();cx.translate(P.x,P.y);if(q.side!==PAIR_SIDE)cx.scale(-1,1);cx.imageSmoothingEnabled=true;
  for(const p of [q.pic,q.over])if(p&&p.ok)cx.drawImage(p.i,sx,sy,w,h,-M.px*s,-M.py*s,M.w*s,M.h*s);cx.restore()}
// what is said
const PAIR_SAY={
  mugger_two:`An arm locks round Nova's neck: "Easy now. Credits or cargo, flyboy."`,
  mugger_one:`Scaly arms clamp round Nova from behind: "Empty your pockets and I let go."`,
  sluggo:`Nova's boots leave the ground: "Kick all you like. Credits or cargo, then I put you down."`};
const PAIR_WIN={
  mugger_two:'Nova drops his weight, twists out of the headlock, and the mugger bolts into an alley.',
  mugger_one:'Nova drops his weight, slips under the scaly arms, and the mugger bolts into an alley.',
  sluggo:'Nova kicks free, lands on his feet, and the mugger lumbers off into an alley.'};
