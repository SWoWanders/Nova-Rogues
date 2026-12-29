/* ---------------- muggings played by two characters together ----------------
   Each mugger has two moves with Nova in the same picture, so hands and bodies really meet:
   hold (kind 'headlock', a wrestling hold from behind) and threat (a weapon drawn from the belt, a pouch or the jacket).
   A sheet runs: intro, loop (the struggle), then win and lose, 24 frames a second. Drawn with the mugger on one side and mirrored for the other.
   sprites/mug/<mugger>_<move>.webp is the pair; <mugger>_<move>_<disguise>.webp is Nova alone in that disguise, drawn over it.
   Made by art/mugging/ (see README). If a sheet is missing, the older drawing is used. */
const PAIR_META=__MUG_PAIR_META__,PAIR_SRC=__MUG_PAIR_SRC__,PAIR_PIC={},PAIR_SIDE={hold:-1,threat:1},PAIR_FPS=24;
const PAIR_REACH={headlock:44,threat:58};
let PAIR=null;   // {m,k,key,side,f,ph:'step'|'intro'|'loop'|'win'|'lose',t,out,kick}
const pairMove=kind=>kind==='headlock'?'hold':'threat',pairKey=(ty,kind)=>ty+'_'+pairMove(kind);
function pairPic(k){let q=PAIR_PIC[k];if(!q&&PAIR_SRC[k]){const i=new Image();q=PAIR_PIC[k]={i,ok:false,bad:false};i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>{const m=PAIR_META[k.split('_').slice(0,k.startsWith('sluggo')?2:3).join('_')];
  if(m&&i.width===m.w*2*m.cols&&i.height===m.h*2*m.rows)q.ok=true;else q.bad=true});i.onerror=()=>{q.bad=true};i.src=PAIR_SRC[k]}return q}
const pairGuise=()=>{const g=S&&S.guise&&S.guise.on;return g&&PAIR_SRC['sluggo_hold_'+g]?g:null};
// asked for when a mugger notices Nova, so it is there by the time he arrives
function pairFetch(ty,kinds=['headlock','threat']){const g=pairGuise();for(const k in PAIR_PIC)if(PAIR_PIC[k].bad)delete PAIR_PIC[k];   // a dropped connection gets another try
  for(const k of kinds){pairPic(pairKey(ty,k));if(g)pairPic(pairKey(ty,k)+'_'+g)}}
const pairState=(ty,kind)=>{const a=pairPic(pairKey(ty,kind)),g=pairGuise(),b=g?pairPic(pairKey(ty,kind)+'_'+g):null;return!a||a.bad?'none':a.ok&&(!b||b.ok||b.bad)?'ready':'coming'};
// where the mugger stands (index 2,3) for a move on a side, in the street
function pairSpot(ty,kind,side,at='start'){const m=PAIR_META[pairKey(ty,kind)];if(!m)return null;const f=side===PAIR_SIDE[pairMove(kind)]?1:-1,q=m[at];return{x:P.x+q[2]*f*NOVA_SCALE,y:P.y+q[3]*NOVA_SCALE,nx:P.x+q[0]*f*NOVA_SCALE,ny:P.y+q[1]*NOVA_SCALE}}
const pairFree=(ty,kind,side)=>{const s=pairSpot(ty,kind,side);if(!s)return false;for(let i=2;i<=6;i++)if(blockedPx(P.x+(s.x-P.x)*i/6,P.y+(s.y-P.y)*i/6))return false;return true};
// the wanted move on his own side of Nova if there is room; else his other move; else the other side
function pairPlan(m,kind){const near=m.x>=P.x?1:-1,other=kind==='headlock'?'threat':'headlock';for(const s of [near,-near])for(const k of [kind,other])if(pairFree(m.ty,k,s))return{kind:k,side:s};return null}
function pairStart(m,kind,side){
  const st=pairState(m.ty,kind);if(st==='none')return false;const s=pairSpot(m.ty,kind,side);
  PAIR={m,kind,key:pairKey(m.ty,kind),side,f:0,ph:'step',t:0,out:null,kick:0};
  P.sector=kind==='threat'?(side>0?1:3):(side>0?3:1);   // he meets a weapon face to face; a hold comes from behind
  m.was=m.st;m.path=[{x:s.x,y:s.y}];return true}
function pairEnd(r){if(PAIR)PAIR.out=r==='win'||r==='smoke'?'win':'lose'}
function pairStep(dt){const q=PAIR,m=q.m,M=PAIR_META[q.key];q.t+=dt;q.kick=Math.max(0,q.kick-dt*3);
  if(!q.out&&!(wig&&wig.live))q.out='win';   // the escape panel was closed some other way: let Nova go
  if(q.ph==='step'){   // the last step or two into place, with his walk
    const there=!m.path||!m.path.length||mugWalk(m,SPEED*1.15,dt);
    if(there||q.t>.7){const s=pairSpot(m.ty,q.kind,q.side);m.x=s.x;m.y=s.y;m.path=null;m.moving=false;m.sector=q.side>0?3:1;m.face=-q.side;
      const st=pairState(m.ty,q.kind);if(st==='ready'){q.ph='intro';q.f=0;q.pic=pairPic(q.key);const g=pairGuise();q.over=g?pairPic(q.key+'_'+g):null}
      else if(q.out||st==='none'||q.t>2){pairDone(null)}}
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
function pairDone(at){const q=PAIR,m=q.m;PAIR=null;if(at){const s=pairSpot(m.ty,q.kind,q.side,at),px=P.x,py=P.y;if(!blockedPx(s.nx,s.ny)){P.x=s.nx;P.y=s.ny}
    let u=1;while(u>0&&blockedPx(px+(s.x-px)*u,py+(s.y-py)*u))u-=.1;m.x=px+(s.x-px)*u;m.y=py+(s.y-py)*u}
  else if(blockedPx(m.x,m.y)){m.x=P.x;m.y=P.y}
  if(q.out||!(wig&&wig.live)){m.st='flee';m.t=0;m.a=1}}
const pairOn=()=>PAIR&&PAIR.ph!=='step';
function drawPair(){const q=PAIR,M=PAIR_META[q.key];let f=Math.floor(q.f);
  if(q.ph==='intro')f=Math.min(f,M.loop[0]-1);else if(q.ph==='loop')f=Math.max(M.loop[0],Math.min(f,M.loop[1]-1));else{f=Math.min(f,M.end);if(q.ph==='lose')f+=M.end-M.loop[1]+1}
  const s=NOVA_SCALE,w=M.w*2,h=M.h*2,sx=f%M.cols*w,sy=Math.floor(f/M.cols)*h;cx.save();cx.translate(P.x,P.y);if(q.side!==PAIR_SIDE[pairMove(q.kind)])cx.scale(-1,1);cx.imageSmoothingEnabled=true;
  for(const p of [q.pic,q.over])if(p&&p.ok)cx.drawImage(p.i,sx,sy,w,h,-M.px*s,-M.py*s,M.w*s,M.h*s);cx.restore()}
// what is said: one line for each mugger and move
const PAIR_SAY={
  mugger_two_headlock:`An arm locks round Nova's neck: "Easy now. Credits or cargo, flyboy."`,
  mugger_one_headlock:`Scaly arms clamp round Nova from behind: "Empty your pockets and I let go."`,
  sluggo_headlock:`Nova's boots leave the ground: "Kick all you like. Credits or cargo, then I put you down."`,
  mugger_two_threat:`The mugger slides a crowbar off his belt and taps it on his palm: "Credits or cargo. Your pick."`,
  mugger_one_threat:`The mugger snaps open a crackling stun prod: "Credits or cargo, or you take a nap."`,
  sluggo_threat:`The mugger draws a padded cosh from inside his jacket: "Nothing personal. Credits or cargo."`};
const PAIR_WIN={
  mugger_two_headlock:'Nova drops his weight, twists out of the headlock, and the mugger bolts into an alley.',
  mugger_one_headlock:'Nova drops his weight, slips under the scaly arms, and the mugger bolts into an alley.',
  sluggo_headlock:'Nova kicks free, lands on his feet, and the mugger lumbers off into an alley.',
  mugger_two_threat:'Nova knocks the crowbar aside and shoves. The mugger loses his nerve and runs.',
  mugger_one_threat:'Nova knocks the prod aside and shoves. The mugger loses his nerve and runs.',
  sluggo_threat:'Nova knocks the cosh aside and shoves. The mugger loses his nerve and runs.'};
