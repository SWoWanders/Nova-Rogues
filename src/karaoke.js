/* ---------------- sing along: the words crawl up the screen and light up as they are sung ----------------
   One entry in SING per song with lyrics. A line is written as: start word start word ... end, in seconds from the start of the recording.
   clock() gives the place in the song (or null when silent), play() starts it from the top, leave() is called on the way out. */
const SING={
  theme:{t:'Nova Rogues',beat:.4575,clock:()=>themeTime(),play:()=>themeSing(),leave:()=>{},lines:[
    '4.00 Nova 5.08 Rogues! 5.75','5.87 Nova 6.90 Rogues! 7.55',
    '7.82 Blast 8.27 off 8.68 in 9.01 the 9.11 Merry 9.58 Lark! 10.45',
    '11.42 Rob 12.21 the 12.36 rich 13.10 to 13.22 feed 14.03 the 14.18 poor! 14.80',
    '15.07 Light 15.50 up 15.86 the 16.04 rim 16.44 like 16.75 a 16.83 spark! 17.85',
    '18.54 Ride 19.40 the 19.58 stars! 20.30','20.45 Beat 21.22 the 21.37 Tithe! 21.95',
    '22.25 Steal 22.83 it 23.16 back 23.55 and 23.72 save 24.25 the 24.48 day! 25.25',
    '25.94 Nova 26.94 Rogues! 27.60','27.77 Nova 28.77 Rogues! 29.33',
    '29.62 Heroes 30.51 flying 30.98 on 31.24 their 31.43 merry 32.37 way! 32.95']}
};
for(const o of Object.values(SING))o.L=o.lines.map(l=>{const p=l.split(' '),w=[];for(let i=0;i+2<p.length;i+=2)w.push({a:+p[i],b:+p[i+2],w:p[i+1]});return{a:w[0].a,b:w[w.length-1].b,w}});
let KA=null,kaRaf=0,kaStrip=-2;
const kaStill=matchMedia('(prefers-reduced-motion:reduce)');
const kaLine=(L,t)=>{let i=-1;while(i+1<L.length&&t>=L[i+1].a)i++;return i};
const kaWords=l=>l.w.map(w=>`<span>${w.w}</span>`).join(' ');
function kaFill(el,l,t){for(let i=0;i<l.w.length;i++){const w=l.w[i],p=clamp((t-w.a)/Math.max(.08,Math.min(w.b-w.a,.5)),0,1),s=el.children[i];s.style.setProperty('--p',(p*100).toFixed(0)+'%');s.className=t>=w.a&&t<w.b?'now':p?'sung':''}}
function singOpen(k){
  const o=SING[k];if(!o||KA)return;
  const d=document.createElement('div');d.id='sing';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Sing along: '+o.t);
  if(ART.sky)d.style.backgroundImage=`linear-gradient(#1a0d2acc,#1a0d2a66 45%,#1a0d2ae6),url(${ART.sky.src})`;
  d.innerHTML=`<div class="kv"><div class="kt"><div class="kc">${o.L.map(l=>`<p>${kaWords(l)}</p>`).join('')}<i class="ks" aria-hidden="true">★</i></div></div></div><b class="kn h" aria-hidden="true"></b><div class="row"><button id="kaAgain" hidden>Sing it again</button><button class="pri" id="kaBack">Back</button></div>`;
  document.body.appendChild(d);
  KA={k,o,d,c:d.querySelector('.kc'),P:[...d.querySelectorAll('.kc p')],star:d.querySelector('.ks'),n:d.querySelector('.kn'),begun:false,done:false,t:0,from:document.activeElement};
  $('kaBack').onclick=singClose;$('kaAgain').onclick=singPlay;$('kaBack').focus();addEventListener('keydown',kaKey,true);
  singPlay();kaWake();
}
function singPlay(){KA.begun=KA.done=false;KA.t=0;KA.wait=performance.now()+15000;$('kaAgain').hidden=true;KA.o.play()}
function singClose(){if(!KA)return;const q=KA;KA=null;removeEventListener('keydown',kaKey,true);q.d.remove();q.o.leave();if(q.from&&q.from.focus)q.from.focus()}
function kaKey(e){if(e.key==='Escape'){e.preventDefault();singClose()}if(e.key!=='Tab'&&e.key!=='Enter'&&e.key!==' ')e.stopPropagation();if(e.key==='Tab'){e.preventDefault();e.stopPropagation();const a=$('kaAgain'),b=$('kaBack');(document.activeElement===b&&!a.hidden?a:b).focus()}}
function kaWake(){if(!kaRaf)kaRaf=requestAnimationFrame(kaFrame)}
function kaFrame(){
  kaRaf=0;
  if(KA){kaStage();kaRaf=requestAnimationFrame(kaFrame)}
  // the title screen shows the line being sung, on its panel; long lines wrap, in room kept for two rows
  const t=scene==='title'&&!KA?SING.theme.clock():null,L=SING.theme.L,el=$('singLine');let i=t===null?-1:kaLine(L,t);
  if(i>=0&&t>L[L.length-1].b+.4)i=-1;
  if(i!==kaStrip){kaStrip=i;el.innerHTML=i<0?'':`<div>${kaWords(L[i])}</div>`}
  if(i>=0)kaFill(el.firstChild,L[i],t);
  if(t!==null&&!kaRaf)kaRaf=requestAnimationFrame(kaFrame);
}
function kaStage(){
  const q=KA,L=q.o.L,ct=q.o.clock();
  if(ct===null){if(q.begun&&!q.done){q.done=true;$('kaAgain').hidden=false}
    else if(!q.begun&&performance.now()>q.wait){singClose();toast('The song did not load. Check the connection and try again',2600);return}}
  else{q.begun=true;q.t=ct}
  const t=q.done?L[L.length-1].b+9:q.t,i=kaLine(L,t),mid=n=>q.P[n].offsetTop+q.P[n].offsetHeight/2;
  // the crawl never stops: from the middle of one line to the middle of the next, in the time that the line lasts
  let y;if(i<0)y=mid(0)-(kaStill.matches?0:Math.min(1,(L[0].a-t)/4)*120);
  else if(i===L.length-1||kaStill.matches)y=mid(i);
  else y=mid(i)+(mid(i+1)-mid(i))*clamp((t-L[i].a)/(L[i+1].a-L[i].a),0,1)**2;
  q.c.style.transform=`translateY(${(-y).toFixed(1)}px)`;
  q.P.forEach((p,n)=>{kaFill(p,L[n],t);p.className=n===i&&!q.done?'on':n<i?'past':''});
  // a star hops along the words
  const s=q.star;let on=false;
  if(!q.done&&t>L[0].a-q.o.beat*3){
    const W=[];L.forEach((l,n)=>l.w.forEach((w,m)=>W.push([w.a,q.P[n].children[m],w.b])));let j=-1;while(j+1<W.length&&t>=W[j+1][0])j++;
    const at=e=>[e.offsetLeft+e.offsetWidth/2,e.offsetTop],A=j<0?at(W[0][1]):at(W[j][1]),B=j+1<W.length&&j>=0?at(W[j+1][1]):A,end=j+1<W.length?W[j+1][0]:W[j][2]+.5,from=j<0?t-(t%.4575):Math.max(W[j][0],end-.45),f=j<0?0:clamp((t-from)/(end-from),0,1);
    if(j<W.length-1||t<end){on=true;s.style.transform=`translate(${A[0]+(B[0]-A[0])*f}px,${A[1]+(B[1]-A[1])*f-Math.sin(f*Math.PI)*(kaStill.matches?0:26)}px)`}
  }
  s.style.opacity=on?1:0;
  const left=Math.ceil((L[0].a-t)/q.o.beat),txt=q.done?'':!q.begun?'Loading the record…':t<L[0].a?(left>3?'Get ready to sing!':String(left)):'';if(q.n.textContent!==txt)q.n.textContent=txt;
}
$('singBtn').onclick=()=>{unlockAudio();SET.sound=SET.music=true;saveSet();syncMute();singOpen('theme')};
