// The moves. Pair space: Nova faces +z, x is his left, y up, metres. Frames are 24 a second.
// hold: 0-14 the grab, 14-46 the struggle (loops), then win 46-64 or lose 46-64. Same frame plan for threat.
const S=Math.sin,C=Math.cos,PI=Math.PI;
export const SEG={intro:[0,14],loop:[14,46],win:[46,64],lose:[46,64]};
const B0={x:0,y:-.02,z:0,yaw:0,hp:0,hy:0,hr:0,sp:4,sy:0,sr:0,np:-4,ny:0,nr:0,shL:0,shR:0,sfL:0,sfR:0,tp:0,ty:0,ep:0,er:0};
const feet=(lx,lz,rx,rz,o={})=>({fLx:lx,fLy:0,fLz:lz,fLp:0,fLw:8,fRx:rx,fRy:0,fRz:rz,fRp:0,fRw:-8,...o});
const hang=(k,o)=>['self',k*o[0],o[1],o[2],k*.5,-.1,-1];
const NH=[.32,-.42,.08];
const N_IDLE={...B0,...feet(.13,.0,-.13,-.02),cL:20,cR:20,LH:hang(1,NH),RH:hang(-1,NH)};
export const MUG={
 mugger_two:{hz:-.36,arm:[.52,-.6,.1],lift:0,p:{},RH:['n:Neck',.04,-.03,.17,-.75,-.75,.5],LH:['n:Neck',.16,.02,-.04,.9,-.5,-.3],r1:['n:Neck',-.42,.12,.05,-.7,-.3,-.4],l1:['n:Neck',.42,.0,-.12,.8,-.4,-.4],r2:['n:Neck',-.16,-.1,.34,-.85,-.5,.4]},
 mugger_one:{hz:-.6,mx:-.3,sway:.35,arm:[.62,-.68,.14],lift:0,bend:.45,p:{sp:-10,sy:4,np:2,ny:-30},RH:['n:Spine2',.08,-.13,.25,-.85,-.5,-.1],LH:['n:Spine2',-.02,-.24,.24,.85,-.4,-.1],r1:['n:Spine2',-.5,0,.0,-.7,-.3,-.4],l1:['n:Spine2',.5,-.05,-.05,.8,-.4,-.4],r2:['n:Spine2',-.3,-.1,.34,-.85,-.5,.1]},
 sluggo:{hz:-.68,arm:[.62,-.62,.14],lift:.24,p:{sp:-8,sy:6,np:4,ny:-4},RH:['n:Spine2',.04,-.2,.27,-.85,-.5,-.1],LH:['n:Spine2',-.04,-.3,.25,.85,-.4,-.1],r1:['n:Spine2',-.52,-.1,.0,-.7,-.3,-.4],l1:['n:Spine2',.52,-.1,-.05,.8,-.4,-.4],r2:['n:Spine2',-.32,-.15,.34,-.85,-.5,.1]},
};
export function hold(name){
  const M=MUG[name],hz=M.hz;
  const mIdle={...B0,x:-.12,z:hz-.55,...feet(.12,hz-.35,-.36,hz-.75,{fRp:20,fRy:.05}),LH:['self',M.arm[0],-.35,.35,.6,-.5,-.6],RH:['self',-M.arm[0]+.05,-.2,.45,-.7,-.5,-.5]};
  const w=M.sway??1,mHold={...B0,x:M.mx??-.05,z:hz,y:-.06,sp:4,sy:22,hy:6,np:8,ny:-14,nr:-6,sfR:14,sfL:10,...feet(.26,hz-.02,-.32,hz-.2),
    ...M.p,RH:M.RH,LH:M.LH};const U=M.lift;
  const nHold={...B0,z:-.05,y:-.07+U,sp:-9,hp:-4,np:-10,nr:4,...feet(.16,.12+U*.5,-.14,.02+U*.3,{fLy:U,fRy:U*.9,fLp:U*60,fRp:U*90}),LH:['m:RightForeArm',.10,.10,.03,.7,-.7,.2],RH:['m:RightForeArm',-.05,.10,.05,-.8,-.7,.1],cL:62,cR:62};
  const L=(o,f)=>f; // readability
  return{yaw:52,seg:SEG,
   n:{intro:[[0,N_IDLE],[4,{ny:-6,sp:4,LH:hang(1,NH),RH:hang(-1,NH),z:0,y:-.02,hp:0}],[8,{sp:-14,hp:-7,z:-.09,y:-.03,np:-16,ny:0,fLz:.05,LH:['self',.3,-.15,.3,.8,-.6,-.2],RH:['self',-.3,-.12,.32,-.8,-.6,-.2],cL:-8,cR:-8}],[14,nHold]],
      loop:t=>({...nHold,z:-.05+.03*S(t),y:-.07+U+U*.12*S(2*t)-.035*(1-C(2*t))/2,sy:15*S(t),hy:8*S(t),sr:5*S(t),sp:-9+7*(1-C(2*t))/2,ny:12*S(t+.5)-5.7,np:-10-6*S(2*t),nr:4+6*S(t),
        ...(U?{fLy:U+.1+.14*S(2*t)-.1*C(2*t),fLz:.12+U*.5+.24*S(2*t),fLp:U*60-24*S(2*t),fRy:U*.9+.1-.14*S(2*t)-.1*C(2*t),fRz:.02+U*.3-.24*S(2*t),fRp:U*90+24*S(2*t)}:{fLy:.16*Math.max(0,S(t))**1.5,fLz:.12+.14*Math.max(0,S(t))**1.5,fLp:-14*Math.max(0,S(t)),fRy:.13*Math.max(0,-S(t))**1.5,fRz:.02+.12*Math.max(0,-S(t))**1.5,fRp:-12*Math.max(0,-S(t))})}),
      win:[[46,nHold],[49,{y:-.16+U*.4,fRy:0,fRp:0,sp:16,hp:8,np:10,sy:-10,RH:['n:Spine2',-.36,-.18,.26,-.8,-.2,-.7],cR:88}],[52,{y:-.2,sp:26,hp:14,np:6,sy:-26,z:.1,RH:['n:Spine2',-.3,-.22,-.2,-.8,.1,-.8],LH:['m:RightForeArm',.1,.12,.03,.7,-.7,.2],fLz:.3,fLy:.02,fLp:0}],[56,{y:-.1,sp:12,hp:6,np:0,sy:20,ny:-10,z:.22,fLz:.34,fLy:0,LH:['self',.36,-.1,.34,.8,-.5,-.3],RH:['self',-.34,-.2,.3,-.8,-.5,-.3]}],[64,{...N_IDLE,z:.2,...feet(.13,.22,-.13,.14)}]],
      lose:[[46,nHold],[50,{y:-.1,fLy:0,fRy:0,fLp:0,fRp:0,sp:4,hp:4,z:.02,np:6,LH:['self',.3,-.2,.36,.8,-.5,-.3],RH:['self',-.3,-.2,.36,-.8,-.5,-.3]}],[54,{y:-.2,sp:30,hp:18,np:14,z:.2,nr:0,ny:0,fLz:.42,fLy:.0,fRz:.04,fRp:25,fRy:.04,LH:['self',.26,-.36,.42,.8,-.3,-.5],RH:['self',-.26,-.4,.38,-.8,-.3,-.5],cL:0,cR:0}],[58,{y:-.22,sp:34,hp:20,np:10,z:.24}],[64,{y:-.1,sp:22,hp:8,np:4,z:.24,fLz:.32,fRz:.16,fRp:0,fRy:0,LH:['self',.2,-.34,.24,.8,-.2,-.5],RH:['self',-.22,-.36,.24,-.8,-.2,-.5],cL:30,cR:30}]]},
   m:{intro:[[0,mIdle],[5,{x:(M.mx??-.05)-.05,z:hz-.2,sp:10,np:-4,sy:6,y:-.05,fRy:.12,fRz:hz-.3,fRp:10,RH:M.r1,LH:M.l1}],[9,{...mHold,fRy:0,fRp:0,sp:9,RH:M.r2}],[14,mHold]],
      loop:t=>({...mHold,x:mHold.x+.02*S(t),z:hz+.03*S(t),sy:mHold.sy+9*w*S(t),hy:6+5*w*S(t),sr:4*w*S(t),sp:mHold.sp-5*(1-C(2*t))/2,y:-.06-.02*(1-C(2*t))/2,np:mHold.np+3*S(2*t),ny:mHold.ny+5*S(t),ty:12*S(t),er:9*S(t)}),
      win:[[46,mHold],[49,{sp:8,np:10}],[52,{sp:20*(M.bend||1),hp:8*(M.bend||1),z:hz-.06,np:20*(M.bend||1),sy:4,y:-.12,ny:0,nr:0,ep:14,RH:['n:Neck',-.12,.16,.3,-.8,-.2,.3],LH:['self',.5,-.2,.3,.8,-.4,-.4]}],[57,{sp:26*(M.bend||1),hp:10*(M.bend||1),z:hz-.26,np:14*(M.bend||1),sy:0,hy:0,y:-.13,fLz:hz-.22,fRz:hz-.5,RH:['self',-.14,-.42,.3,-.8,-.2,-.4],LH:['self',.2,-.42,.32,.8,-.2,-.4]}],[64,{...B0,sp:12,z:hz-.36,...feet(.24,hz-.3,-.28,hz-.5),LH:hang(1,M.arm),RH:hang(-1,M.arm)}]],
      lose:[[46,mHold],[50,{sp:8,sy:-6,RH:['n:Spine2',-.14,.02,-.2,-.8,-.4,-.5],LH:['n:Spine2',.14,.02,-.2,.8,-.4,-.5]}],[54,{sp:18,hp:6,z:hz+.06,sy:0,hy:0,ny:0,nr:0,RH:['self',-.2,-.06,.62,-.8,-.4,-.4],LH:['self',.2,-.06,.62,.8,-.4,-.4]}],[64,{...B0,z:hz-.06,...feet(.24,hz,-.28,hz-.2),LH:hang(1,M.arm),RH:hang(-1,M.arm)}]]}};
}
// ---- weapons: drawn from the hip, a belt pouch or inside the jacket ----
export const TSEG={intro:[0,28],loop:[28,60],win:[60,80],lose:[60,80]};
const WEAPON={
 mugger_two:{gap:1.16,prop:'crowbar',grab:9,from:['self',.40,-.46,.26,-.8,-.3,-.3],pd0:[.1,-.95,.1],
   mid:['self',.0,-.22,.62,-.9,-.5,.0],pd1:[.7,.1,.7],rdy:['self',-.2,-.14,.52,-.9,-.5,-.1],pd2:[.5,.8,.1],off:['self',.24,-.2,.5,.9,-.5,-.1],
   loop:t=>{const k=(1-C(2*t))/2;return{RH:['self',-.2-.1*k,-.14+.2*k,.52-.02*k,-.9,-.5,-.1],pdx:.9-.95*k,pdy:.12+.88*k,pdz:.08-.2*k,LH:['self',.24,-.17-.03*(1-k)**3,.5,.9,-.5,-.1]}}},
 mugger_one:{gap:1.36,prop:'prod',grab:9,from:['self',.26,-.56,.42,-.8,-.3,-.3],pd0:[.1,-.95,.2],
   mid:['self',-.15,-.2,.68,-.9,-.5,.0],pd1:[.1,.5,.8],rdy:['self',-.28,.1,.6,-.9,-.5,-.1],pd2:[-.1,.45,.9],off:['self',.56,-.3,.42,.9,-.4,-.4],
   loop:t=>{const k=Math.max(0,S(t))**2;return{RH:['self',-.28+.05*S(t),.06+.04*C(t),.56+.14*k,-.9,-.5,-.1],pdx:-.22+.12*C(t),pdy:.45-.1*k,pdz:.9,LH:['self',.56,-.3+.04*S(t),.42,.9,-.4,-.4]}}},
 sluggo:{gap:1.3,prop:'cosh',grab:10,from:['self',.16,-.14,.44,-.9,-.5,.1],pd0:[.8,-.5,.1],
   mid:['self',-.22,-.1,.66,-.9,-.5,.0],pd1:[.6,.3,.6],rdy:['self',-.5,.24,.4,-.9,-.4,-.1],pd2:[-.1,.98,.0],off:['self',.5,-.4,.4,.9,-.4,-.4],
   loop:t=>{const k=(1-C(t))/2;return{RH:['self',-.5+.05*S(t),.24-.08*k,.4+.1*k,-.9,-.4,-.1],pdx:-.1+.35*S(t),pdy:.98-.1*k,pdz:.4*k,LH:['self',.5,-.4+.05*S(t),.4,.9,-.4,-.4]}}},
};
export function threat(name){
  const M=MUG[name],W=WEAPON[name],g=W.gap,mw=-150,nw=-30; // both turn a little to the camera
  const mF=feet(-.2,g+.05,.24,g-.05),nF=feet(.13,.05,-.13,-.02);
  const pd=v=>({pdx:v[0],pdy:v[1],pdz:v[2]});
  const m0={...B0,yaw:mw,z:g+.12,...feet(-.2,g+.2,.2,g+.08),LH:hang(1,M.arm),RH:hang(-1,M.arm),pe:0,...pd(W.pd0)};
  const mR={...B0,yaw:mw,z:g,y:-.05,sp:8,np:-2,ny:4,sy:6,...mF,RH:W.rdy,LH:W.off,pe:1,...pd(W.pd2)};
  const UP=k=>['self',k*.36,.2,.2,k*.7,-.8,-.1,k*.05,1,.12];
  const n0={...N_IDLE,yaw:nw,...feet(.13,.05,-.13,-.02)};
  const nU={...B0,yaw:nw,z:-.06,y:-.05,sp:-9,hp:-3,np:-2,...feet(.15,.08,-.15,-.14),LH:UP(1),RH:UP(-1),cL:4,cR:4,shL:8,shR:8};
  const l0=W.loop(0),mL={...mR,...l0};
  return{yaw:90,nYaw:nw,mYaw:mw,seg:TSEG,prop:W.prop,grab:W.grab,
   n:{intro:[[0,n0],[7,{ny:-4,sp:0}],[14,{sp:-5,z:-.02,np:-6,LH:['self',.34,-.28,.26,.8,-.6,-.2],RH:['self',-.34,-.28,.26,-.8,-.6,-.2],cL:6,cR:6}],[21,{sp:-13,hp:-5,z:-.09,y:-.07,fRz:-.14,LH:UP(1),RH:UP(-1)}],[28,nU]],
      loop:t=>({...nU,sp:-9-3*S(2*t),sr:2.5*S(t),np:-2+2*S(2*t+1),ny:3*S(t),y:-.05-.012*(1-C(2*t))/2,z:-.06-.015*S(2*t),LH:['self',.36,.2+.018*S(2*t),.2,.7,-.8,-.1,.05,1,.12],RH:['self',-.36,.2+.018*S(2*t+.7),.2,-.7,-.8,-.1,-.05,1,.12]}),
      win:[[60,nU],[63,{sy:18,sp:-4,LH:['self',.36,.02,.4,.8,-.5,-.2]}],[66,{sy:-26,sp:10,z:.2,fLz:.42,fLy:.0,LH:['m:RightForeArm',.02,.02,.06,.8,-.5,-.2],RH:['self',-.3,-.1,.2,-.8,-.4,-.6],cL:10,cR:80}],[70,{sy:24,sp:16,hp:6,z:.34,fLz:.58,fRz:.12,RH:['m:Spine2',.05,-.05,.34,-.8,-.4,-.5],LH:['self',.38,-.1,.3,.8,-.5,-.3],cR:0}],[80,{...n0,z:.24,...feet(.13,.34,-.13,.16)}]],
      lose:[[60,nU],[65,{sp:2,np:10,RH:['self',-.24,-.44,.14,-.8,-.2,-.6],cR:60}],[70,{sp:10,hp:4,z:.04,RH:['self',-.12,-.1,.5,-.8,-.5,-.3],cR:50,LH:['self',.33,.02,.28,.7,-.8,-.1]}],[74,{RH:['self',-.14,-.14,.46,-.8,-.5,-.3],cR:0}],[80,{...n0,sp:12,np:16,sy:0,...feet(.15,.08,-.15,-.14),LH:['self',.3,-.4,.16,.5,-.1,-1],RH:['self',-.3,-.4,.16,-.5,-.1,-1]}]]},
   m:{intro:[[0,m0],[5,{z:g+.06,sp:3,np:4,ny:10}],[W.grab,{z:g+.02,sp:6,sy:-4,hp:2,np:10,ny:16,RH:W.from,LH:hang(1,M.arm),...pd(W.pd0),pe:0}],[W.grab+2,{RH:W.from,pe:0,...pd(W.pd0)}],[17,{sy:14,sp:4,np:0,ny:0,RH:W.mid,...pd(W.pd1),pe:0,fRz:g-.05,fLz:g+.05,z:g}],[22,{sy:4,sp:12,pe:1.06,RH:[...W.rdy.slice(0,3),W.rdy[3]+.08,...W.rdy.slice(4)],LH:W.off,...pd(W.pd2)}],[28,mL]],
      loop:t=>({...mR,...W.loop(t),sp:8+3*S(t),sy:6+4*S(t),np:-2+3*S(2*t),ny:4+5*S(t),y:-.05-.012*(1-C(2*t))/2,ty:10*S(t),er:9*S(t)}),
      win:[[60,mL],[64,{sp:4}],[67,{sy:-34,sp:2,sr:-6,RH:['self',-.7,-.06,.34,-.8,-.4,-.4],pdx:-.7,pdy:.5,pdz:.2,LH:['self',.5,.0,.42,.9,-.4,-.4],np:-8}],[71,{sp:-16,hp:-6,z:g+.14,sy:-14,np:-10,fRz:g+.24,fRy:.03,pe:.4}],[76,{sp:2,z:g+.24,fLz:g+.3,fRy:0,sy:-2,RH:W.from,...pd(W.pd0),pe:0,LH:hang(1,M.arm)}],[80,{...m0,z:g+.28,...feet(-.2,g+.34,.2,g+.22)}]],
      lose:[[60,mL],[66,{sp:12,np:8}],[70,{sp:16,z:g-.04,LH:['n:RightHand',.0,.04,.12,.9,-.5,-.1]}],[73,{LH:['n:RightHand',.0,.03,.1,.9,-.5,-.1],sp:14}],[76,{sp:4,LH:['self',.34,-.3,.4,.9,-.4,-.4],RH:W.from,...pd(W.pd0),pe:0,z:g+.02}],[80,{...m0}]]}};
}