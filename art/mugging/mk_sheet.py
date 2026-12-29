"""mk_sheet.py : sheet.html is pair.html with an ending that draws every frame, then Nova alone in each disguise."""
import os
W=os.path.dirname(os.path.abspath(__file__));rd=lambda n:open(os.path.join(W,n),encoding='utf8').read()
def wr(n,s):open(os.path.join(W,n),'w',encoding='utf8',newline='\n').write(s)
c=rd('clips.js').replace("mx:-.2,","mx:-.3,");wr('clips.js',c)
p=rd('props.js').replace("cel('#7c2350','#54143a','#96346a')","cel('#6f1d48','#4c1235','#7f2a57')");wr('props.js',p)
h=rd('pair.html');a=h.index("const list=[]");b=h.index("function spark(");c2=h.index("const t0=performance.now();",b);z=h.index("}catch(e)")
END=r'''
let hat=null;const list=[];for(const s of ['intro','loop','win','lose'])for(let f=SEG[s][0];f<SEG[s][1]+(s==='win'||s==='lose'?1:0);f++)list.push([s,f]);
const cols=10,rows=Math.ceil(list.length/cols),t0=performance.now();E.camera(W,H,px,py,E.PPU);
const cv=document.createElement('canvas');cv.width=W*z*cols;cv.height=H*z*rows;const x=cv.getContext('2d',{willReadFrequently:true});const ends={};
const gp=a=>{const o=a.b.Hips.getWorldPosition(new V());o.y=0;return o};
for(const g of ['', ...(q.get('guises')||'docker,trader,local,clerk').split(',').filter(Boolean)]){
  if(g){N.bake=await(await fetch(`/out/nova_${g}_bake.json`)).json();N.raw=await(await fetch(`/out/nova_${g}_bake.bin`)).arrayBuffer();N.paint(face(clip.yaw+(clip.nYaw||0)));if(hat)stage.remove(hat);hat=makeHat(g,1);stage.add(hat)}
  x.clearRect(0,0,cv.width,cv.height);
  list.forEach(([s,f],i)=>{HATS=hat;pose(s,f);const X=(i%cols)*W*z,Y=Math.floor(i/cols)*H*z;
    if(!g){const A=E.project(gp(N),W*z,H*z),B=E.project(gp(M),W*z,H*z);x.fillStyle='rgba(24,24,27,.35)';x.beginPath();for(const [p,r,q2] of [[A,31,12.5],[B,40,14.5]]){x.moveTo(X+p.x+r,Y+p.y);x.ellipse(X+p.x,Y+p.y,r,q2,0,0,7)}x.fill();
      const e=[(A.x/z-px),(A.y/z-py),(B.x/z-px),(B.y/z-py)].map(v=>+v.toFixed(1));if(i===0)ends.start=e;if(f===SEG[s][1]&&(s==='win'||s==='lose'))ends[s]=e}
    put(E.shot(W,H,g?{only:1}:{}),x,X,Y);if(!g&&TIP)spark(x,X,Y,f)});
  await save(`raw_${kind}_${who}${g?'_'+g:''}.png`,await E.blob(cv))}
await save(`raw_${kind}_${who}.json`,JSON.stringify({W,H,px,py,cols,n:list.length,seg:SEG,ends}));say(`${who} ${kind} ${list.length} frames ${((performance.now()-t0)/1000).toFixed(1)}s ${JSON.stringify(ends)}`);
'''
h=h[:a]+"const z=2;"+h[b:c2]+END+h[z:]
h=h.replace("const HAT=q.get('guise')?makeHat(q.get('guise'),1):null;if(HAT)stage.add(HAT);","let HATS=null;").replace("if(HAT){HAT.position","if(HATS){const HAT=HATS;HAT.position")
wr('sheet.html',h);print('ok')
