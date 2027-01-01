/* ================= ship bays: every ship function is a bay of parts that must be found and fitted =================
   A bay is a grid of sockets. Each part has a wire on each side (N, E, S, W); every wire must meet its match in the
   next part or on the frame. The cloak starts empty (its six parts are hidden, one in each walkable city). The other
   bays start whole; now and then a part wears out, and a spare has to be found and fitted. */
const SHIP_ART=__SHIP_ART__;
const WIRES=[['●','#F2C14E','round yellow'],['▲','#46d3cc','triangle teal'],['■','#ff7a63','square red'],['◆','#c79bff','diamond violet']];
const BAYS={
  cloak:{name:'Cloaking Device',w:3,h:2,parts:['spool','coil','prism','valve','gyro','drum'],works:'Slip past patrols and raiders and land unseen.'},
  engine:{name:'Engine',w:2,h:2,parts:['nozzle','pump','plugs','fan'],works:'Normal fuel use.',worn:'Every hop burns 1 more fuel.'},
  shield:{name:'Shield',w:2,h:2,parts:['fieldcoil','lens','plate','cell'],works:'Normal hull protection.',worn:'Hits do half as much hull damage again.'},
  scanner:{name:'Scanner',w:2,h:2,parts:['dish','tube','dial','comb'],works:'The flight arrow points the way.',worn:'No arrow in flight, and no prices on the system map.'},
  comms:{name:'Comms',w:2,h:2,parts:['horn','board','bulb','code'],works:'Patrols can be answered.',worn:'Every flight meets a patrol, and a bluff never works.'}};
const PART={
  spool:{t:'Veil Spool',b:'Wound with thread that is hard to look at directly.'},
  coil:{t:'Hush Coil',b:'Years under the river, and still perfectly silent.'},
  prism:{t:'Singing Prism',b:'It holds one long note, just below hearing.'},
  valve:{t:'Mirror Valve',b:'The mirror shows the room, but never the person holding it.'},
  gyro:{t:'Star Gyro',b:'It keeps pointing at a star that is not on any chart.'},
  drum:{t:'Echo Drum',b:'Tap it, and the sound comes back from somewhere else.'},
  nozzle:{t:'Flame Nozzle'},pump:{t:'Fuel Pump'},plugs:{t:'Spark Ring'},fan:{t:'Cooling Fan'},
  fieldcoil:{t:'Field Coil'},lens:{t:'Amber Lens'},plate:{t:'Grounding Plate'},cell:{t:'Pulse Cell'},
  dish:{t:'Scanner Dish'},tube:{t:'Crystal Tube'},dial:{t:'Signal Dial'},comb:{t:'Comb Aerial'},
  horn:{t:'Speaker Horn'},board:{t:'Switchboard'},bulb:{t:'Radio Valve'},code:{t:'Code Drum'}};
// where each cloak part hides, how it is won, and what is known about it before and after the right document turns up
const CLOAK_AT={
  hollow:{part:'spool',x:240,y:1086,game:'dig',act:'Search the scrap heap',hint:'The fork is already humming, out on the landing field at Hollow Rock.'},
  moss:{part:'coil',x:1150,y:1960,game:'winch',act:'Search the river bed',hint:'Something under the water on Mosswater answers the fork.',doc:'river',more:'The river chart marks a wreck in the channel between the market island and the Clinic.'},
  rime:{part:'prism',x:1990,y:1130,game:'tune',act:'Listen to the lake',hint:'The lake on Rimefall is humming a tune.',doc:'singing',more:'The ice recording was made by the bench on the north shore. The lake plays a tune, then waits for an answer.'},
  cinder:{part:'valve',x:1000,y:1396,game:'doors',act:'Open the tunnel hatch',hint:'Something warm is turning under Cindergate.',doc:'tunnels',more:'The tunnel map shows a hatch at a vent between the Ship Parts Shop and the Tavern.'},
  vesper:{part:'gyro',x:1800,y:1742,game:'favour',act:'Look closely at the fountain',hint:'Vesper City has a part on show and does not know what it is.',doc:'recorder',more:'Under the static on the flight recorder: "The star went to Vesper, for the big fountain. Nobody there will look twice."'},
  halfway:{part:'drum',x:1930,y:2436,game:'tree',act:'Search the tree dome',hint:'Everything on Halfway Station hums, so the fork is no use there. You will need to be told where to look.',doc:'courier',more:'The courier\'s notebook says: "Halfway. Third tree on the left." Couriers land, cross the Star Market, then walk south through the Garden.'}};
const TREES=[[1560,1736],[1880,1736],[1560,1976],[1880,1976],[2740,1516],[1930,2436]];
// places where a spare part can turn up; one is picked when something wears out
const SPARE_AT={hollow:[[1500,1376],[2420,2636],[2060,2420]],moss:[[2030,1247],[700,1500],[2900,2220]],rime:[[930,1556],[2700,1010],[1390,1100]],cinder:[[760,576],[2420,496],[820,2216]],vesper:[[600,2576],[2200,1306],[3000,2576]],halfway:[[620,2206],[2560,1486],[3480,2516]]};
const freshCloak=()=>({seen:false,found:[],bay:Array(6).fill(null),rot:{},built:false,ready:0,used:0,unlisted:false,pulls:0});
// schema 5: ship bays, the cloak and worn parts
function addV5(o){
  const r=mulberry((o.seed^0x2545f491)>>>0);
  o.cloak=freshCloak();o.wear={flights:0,next:4+Math.floor(r()*3),sys:null,part:null,city:null,at:0,found:false,rot:0,done:0};o.bays={};
  for(const k in BAYS)if(k!=='cloak')o.bays[k]=bayPlan(o.seed,k).solution.map(q=>[...q]);
  o.schema=5;return o;
}
const badBays=o=>{const c=o.cloak,w=o.wear;if(!c||!Array.isArray(c.found)||!Array.isArray(c.bay)||c.bay.length!==6||typeof c.ready!=='number'||!w||typeof w.flights!=='number'||typeof w.next!=='number')return true;
  if(c.found.some(p=>!BAYS.cloak.parts.includes(p))||(w.sys&&(!BAYS[w.sys]||!BAYS[w.sys].parts.includes(w.part)||!SPARE_AT[w.city]?.[w.at])))return true;
  return Object.keys(BAYS).some(k=>{const b=k==='cloak'?c.bay:o.bays?.[k];return !Array.isArray(b)||b.length!==BAYS[k].parts.length||b.some(q=>q&&(!BAYS[k].parts.includes(q[0])||![0,1,2,3].includes(q[1])))})};
/* the wiring of a bay comes from the save's seed, and is only used if exactly one arrangement works */
const PLANS={};
function bayPlan(seed,k){
  const key=seed+k;if(PLANS[key])return PLANS[key];
  const {w,h,parts}=BAYS[k],n=w*h;let salt=0;for(const c of k)salt=salt*31+c.charCodeAt(0)|0;
  for(let tryN=0;;tryN++){
    const r=mulberry((seed^salt^Math.imul(tryN+1,0x9e3779b1))>>>0),pick=()=>Math.floor(r()*4);
    const V=Array.from({length:h},()=>Array.from({length:w+1},pick)),H=Array.from({length:h+1},()=>Array.from({length:w},pick));
    const order=[...parts].sort(()=>r()-.5),wires={},solution=[];
    for(let i=0;i<n;i++){const x=i%w,y=i/w|0,rot=Math.floor(r()*4),side=[H[y][x],V[y][x+1],H[y+1][x],V[y][x]];
      wires[order[i]]=[0,1,2,3].map(d=>side[(d+rot)%4]);solution.push([order[i],rot])}
    const plan={w,h,V,H,wires,solution};
    if(countFits(plan,parts)===1||tryN>400)return PLANS[key]=plan}
}
const wireAt=(p,q,d)=>p.wires[q[0]][(d-q[1]+4)%4];   // wire on side d (0 N, 1 E, 2 S, 3 W) of a part turned q[1] quarter turns
function countFits(p,parts){
  const n=p.w*p.h,b=Array(n).fill(null),used=new Set();let c=0;
  const go=i=>{if(c>1)return;if(i===n){c++;return}const x=i%p.w,y=i/p.w|0;
    for(const id of parts){if(used.has(id))continue;for(let rot=0;rot<4;rot++){const q=[id,rot];
      if(wireAt(p,q,0)!==(y?wireAt(p,b[i-p.w],2):p.H[0][x])||wireAt(p,q,3)!==(x?wireAt(p,b[i-1],1):p.V[y][0]))continue;
      if(x===p.w-1&&wireAt(p,q,1)!==p.V[y][p.w])continue;if(y===p.h-1&&wireAt(p,q,2)!==p.H[p.h][x])continue;
      b[i]=q;used.add(id);go(i+1);used.delete(id);b[i]=null}}};
  go(0);return c;
}
const bayOf=k=>k==='cloak'?S.cloak.bay:S.bays[k];
// which wires of the part in socket i are joined: true, false, or null when the next socket is empty
function joined(p,b,i,d){const q=b[i],x=i%p.w,y=i/p.w|0,v=wireAt(p,q,d);
  if(d===0&&y===0)return v===p.H[0][x];if(d===2&&y===p.h-1)return v===p.H[p.h][x];if(d===3&&x===0)return v===p.V[y][0];if(d===1&&x===p.w-1)return v===p.V[y][p.w];
  const j=i+[-p.w,1,p.w,-1][d];return b[j]?v===wireAt(p,b[j],(d+2)%4):null}
const bayWhole=k=>{const p=bayPlan(S.seed,k),b=bayOf(k);return b.every((q,i)=>q&&[0,1,2,3].every(d=>joined(p,b,i,d)))};
const worn=k=>!!S&&S.wear.sys===k;
const pic=(id,s)=>`<img src="${SHIP_ART[id]}" alt="" width="${s}" height="${s}" style="object-fit:contain" draggable="false">`;
const gimbal=(mood,t)=>`<div class="gim"><img src="${SHIP_ART['gimbal_'+mood]}" alt="Gimbal" width="84" height="70"><div class="bubble">${t}</div></div>`;

/* ---------------- the bay screen ---------------- */
function trayOf(k){const b=bayOf(k),in_=new Set(b.filter(Boolean).map(q=>q[0]));
  return (k==='cloak'?S.cloak.found:BAYS[k].parts).filter(id=>!in_.has(id)&&!(worn(k)&&S.wear.part===id&&!S.wear.found))}
function openBay(k,sel=null,out=false,focus=null){
  const B=BAYS[k],p=bayPlan(S.seed,k),b=bayOf(k),tray=trayOf(k),done=k==='cloak'?S.cloak.built:!worn(k);
  if(sel&&!tray.includes(sel))sel=null;
  const glyph=(v,cls,st='')=>`<i class="w ${cls}" style="color:${WIRES[v][1]};${st}">${WIRES[v][0]}</i>`;
  let cells='';
  for(let i=0;i<b.length;i++){const q=b[i];let inner='',lab=`Socket ${i+1}, empty`;
    if(q){const lit=[0,1,2,3].map(d=>joined(p,b,i,d));
      inner=`<span class="pt" style="transform:rotate(${q[1]*90}deg)">${pic(q[0],72)}${[0,1,2,3].map(d=>glyph(p.wires[q[0]][d],'w'+d+(lit[(d+q[1])%4]?' lit':'')))
        .join('')}</span>`;lab=`Socket ${i+1}: ${PART[q[0]].t}, ${lit.filter(x=>x).length} of 4 wires joined`}
    cells+=`<button class="sock${q?' full':''}" data-i="${i}" aria-label="${lab}" ${done?'disabled':''}>${inner}</button>`}
  let frame='';const pc=(a,n)=>`${(a+.5)/n*100}%`;
  for(let x=0;x<p.w;x++)frame+=glyph(p.H[0][x],'f',`left:${pc(x,p.w)};top:-13px`)+glyph(p.H[p.h][x],'f',`left:${pc(x,p.w)};top:calc(100% + 13px)`);
  for(let y=0;y<p.h;y++)frame+=glyph(p.V[y][0],'f',`top:${pc(y,p.h)};left:-13px`)+glyph(p.V[y][p.w],'f',`top:${pc(y,p.h)};left:calc(100% + 13px)`);
  const c=S.cloak,left=Math.max(0,c.ready-S.day);let say;
  if(k==='cloak')say=done?gimbal('happy',left?`"Cloak is resting. ${left} day${left>1?'s':''} to go, or feed it 1 Parts and 1 Fuel and it is ready now."`:'"Cloak is ready. Pick a world on the system map and I will hide us all the way down."')
    :c.found.length<6?gimbal('curious',`"Six sockets, ${c.found.length?`${c.found.length} part${c.found.length>1?'s':''} found`:'no parts'}. The old crew scattered them so nobody could take the lot. The fork will hum when you are near one."`)
    :gimbal('happy','"That is all six! Now make every wire meet its match: part to part, and part to frame."');
  else say=worn(k)?gimbal('worried',S.wear.found?`"That is the spare. The rattling shook the others round too, so check every wire."`:`"The ${PART[S.wear.part].t} is worn right through. ${spareLine()}"`):gimbal('happy',`"All good in here. ${B.works}"`);
  openModal(`<h2 class="h">${B.name}</h2>${say}
  <div class="bay" style="background-image:url(${SHIP_ART.bay})"><div class="grid" style="--n:${p.w}">${cells}${frame}</div></div>
  ${done?'':`<div class="tray" role="group" aria-label="Loose parts">${tray.map(id=>`<button data-p="${id}" aria-pressed="${sel===id}">${pic(id,56)}<span>${PART[id].t}</span></button>`).join('')||'<span class="small">No loose parts. Parts you find show up here.</span>'}</div>
  <p class="small">${sel?`Now tap a socket for the ${PART[sel].t}.`:out?'Tap a fitted part to take it out.':'Tap a loose part, then a socket. Tap a fitted part to turn it. A wire glows when it meets its match.'}</p>`}
  <div class="row">${done?'':`<button id="bOut" aria-pressed="${out}">Take a part out</button>`}
  ${k==='cloak'&&done&&left?`<button class="teal" id="bFeed" ${S.cargo.parts&&S.cargo.fuel?'':'disabled'}>Feed it 1 Parts and 1 Fuel</button>`:''}
  ${worn(k)&&bennyCanMake()?`<button class="teal" id="bBen" ${S.cargo.parts<BENNY_SPARE?'disabled':''}>Benny can make one (${BENNY_SPARE} Parts)</button>`:''}${k==='cloak'&&!done?'<button id="bLog">What we know</button>':''}<button id="bBack">All ship bays</button><button data-close>Close</button></div>`,{close:()=>{save(true);if(S.loc==='brass')return}});
  const again=(s,o,f)=>{$('modal').classList.remove('on');onClose=null;openBay(k,s,o,f)};
  const check=i=>{save(true);if(bayWhole(k))return bayDone(k);again(null,false,`[data-i="${i}"]`)};
  $('mp').querySelectorAll('[data-p]').forEach(e=>e.onclick=()=>{sfx('tap');again(sel===e.dataset.p?null:e.dataset.p,false,`[data-p="${e.dataset.p}"]`)});
  $('mp').querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{const i=+e.dataset.i;
    if(sel){b[i]=[sel,k==='cloak'?c.rot[sel]||0:worn(k)&&S.wear.part===sel?S.wear.rot:0];sci('part')||sfx('open');return check(i)}
    if(!b[i])return;
    if(out){if(k==='cloak')c.rot[b[i][0]]=b[i][1];b[i]=null;sfx('close');save(true);return again(null,false,`[data-i="${i}"]`)}
    b[i][1]=(b[i][1]+1)%4;sfx('wig');check(i)});
  if($('bOut'))$('bOut').onclick=()=>again(null,!out,'#bOut');
  if($('bFeed'))$('bFeed').onclick=()=>{S.cargo.parts--;S.cargo.fuel--;c.ready=S.day;sfx('reward');save(true);again()};
  if($('bBen'))$('bBen').onclick=()=>reopen(bennyMake);
  if($('bLog'))$('bLog').onclick=()=>reopen(openCloakLog);
  $('bBack').onclick=()=>reopen(openBays);
  if(focus){const f=$('mp').querySelector(focus);f&&f.focus({preventScroll:true})}
}
function bayDone(k){
  sci('join');sci('bay',{at:.3});sfx('discover');
  if(k==='cloak'){S.cloak.built=true;S.cloak.ready=S.day;learn('cloak');save(true);
    $('modal').classList.remove('on');onClose=null;
    return openModal(`<h2 class="h">The Lark disappears</h2>${gimbal('happy','"Hull: not there. Engine: not there. Me: still here, I checked."')}<p>Every wire lights at once, and the Merry Lark fades from nose to tail. The Cloaking Device works.</p><p>Choose a world on the system map, then <b>Slip in cloaked</b> to skip the flight, patrols and all. You can also switch it on in flight. It rests for ${CLOAK_REST} days after each use.</p><div class="row"><button class="pri" data-close>Not bad for scrap</button></div>`)}
  feel('mend');S.loyal.late=0;const part=S.wear.part;Object.assign(S.wear,{sys:null,part:null,city:null,found:false,done:S.wear.done+1,next:S.wear.flights+5+Math.floor(Math.random()*3)+(marenAboard()?MAREN_WEAR:0)});save(true);
  $('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">${BAYS[k].name} mended</h2>${gimbal('happy',`"${PART[part].t} fitted, wires joined. Listen to that. Actually, do not listen too hard."`)}<p>${BAYS[k].works}</p><div class="row"><button class="pri" data-close>Good as old</button></div>`);
}
function openBays(){
  const c=S.cloak;
  if(!c.seen){return openModal(`<h2 class="h">The rattling panel</h2>${gimbal('curious','"This panel is not on the ship plans. I have dusted it for years. It hums back."')}
    <p>Behind the panel is an empty bay with six sockets, and a note in old grease pencil: <b>"Fit all six and nobody sees you land. We hid them well. One city each."</b></p>
    <div class="findp">${pic('fork',92)}<p>Hanging on a hook is a <b>tuning fork</b>. It hums when a missing part is near.</p></div>
    <div class="row"><button class="pri" id="forkB">Take the fork</button></div>`),$('forkB').onclick=()=>{c.seen=true;sfx('fork');save(true);reopen(()=>openBay('cloak'))}}
  openModal(`<h2 class="h">Ship bays</h2><p>Every part of the Lark that matters sits in a bay like this. Parts wear out. Spares turn up in odd places.</p>
  ${Object.keys(BAYS).map(k=>`<button class="bayb" data-bay="${k}">${pic(BAYS[k].parts[0],46)}<span><b>${BAYS[k].name}</b><br><span class="small">${k==='cloak'?(c.built?(c.ready>S.day?`Resting: ${c.ready-S.day} more day${c.ready-S.day>1?'s':''}`:'Ready'):`${c.found.length} of 6 parts found`):worn(k)?`<b style="color:#b3261a">Worn out:</b> ${BAYS[k].worn} ${S.wear.found?'You have the spare: fit it.':''}`:'Working'}</span></span></button>`).join('')}
  <div class="row"><button data-close>Close</button></div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-bay]').forEach(e=>e.onclick=()=>reopen(()=>openBay(e.dataset.bay)));
}
const spareLine=()=>`A spare ${PART[S.wear.part].t} turned up in ${MARKETS[S.wear.city].short}, near ${spareArea()}. The fork will find it.`;
const spareArea=()=>{const [x,y]=SPARE_AT[S.wear.city][S.wear.at],d=(CITY[S.wear.city].districts||[]).find(d=>x>=d.x&&x<d.x+d.w&&y>=d.y&&y<d.y+d.h);return d?`the ${d.n.replace(/^The /,'')}`:'the edge of town'};
function openCloakLog(){
  const c=S.cloak;
  openModal(`<h2 class="h">What we know</h2>${Object.entries(CLOAK_AT).map(([k,a])=>`<p><b>${MARKETS[k].short}:</b> ${c.found.includes(a.part)?`${PART[a.part].t} found. ${PART[a.part].b}`:`${esc(a.hint)}${a.doc&&S.codex.includes(a.doc)?`<br><b>Clue:</b> ${esc(a.more)}`:''}`}</p>`).join('')}
  ${S.wear.sys&&!S.wear.found?`<p><b>${BAYS[S.wear.sys].name}:</b> ${spareLine()}</p>`:''}
  <p class="small">Better clues are packed in the crates each city lets you search: the Boathouse, the Cold Store and so on.</p><div class="row"><button data-close>Close</button></div>`);
}

/* ---------------- searching on foot ---------------- */
let SPOTS=null,SPOTS_FOR=null,forkL=-1;
function spots(){   // reachable points for this city, worked out once per layout
  if(SPOTS_FOR===CUR)return SPOTS;SPOTS_FOR=CUR;const near=(x,y)=>{const f=nearestFree(x,y);return f?{x:f[0]*CELL+5,y:f[1]*CELL+5}:{x,y}};
  const a=CLOAK_AT[CUR];SPOTS={part:a&&near(a.x,a.y),trees:CUR==='halfway'?TREES.map(([x,y])=>near(x,y)):[],spare:(SPARE_AT[CUR]||[]).map(([x,y])=>near(x,y))};return SPOTS}
const partHere=()=>{const a=CLOAK_AT[S.loc];return S.cloak.seen&&a&&!S.cloak.found.includes(a.part)?a:null};
const spareHere=()=>S.wear.sys&&!S.wear.found&&S.wear.city===S.loc&&S.cloak.seen;
function nearSpot(){
  if(!S||scene!=='city'||CUR!==S.loc)return null;const mate=jonSpot()||bennySpot()||willSpot()||zevSpot()||marenSpot()||libSpot()||rivSpot()||thSpot()||fgSpot()||dkSpot()||awSpot();if(mate)return mate;const q=spots(),at=(s,r=44)=>s&&Math.hypot(P.x-s.x,P.y-s.y)<r;
  if(spareHere()&&at(q.spare[S.wear.at]))return {t:'Search for the spare',go:()=>digGame(S.wear.part,()=>{S.wear.found=true;S.wear.rot=Math.floor(Math.random()*4)})};
  const a=partHere();if(!a)return null;
  if(a.game==='tree'){const i=q.trees.findIndex(t=>at(t));return i<0?null:{t:a.act,go:()=>treeGame(i)}}
  return at(q.part)?{t:a.act,go:()=>({dig:()=>digGame(a.part),winch:winchGame,tune:tuneGame,doors:doorsGame,favour:favourGame})[a.game]()}:null;
}
const FORK=['Silent','Faint','Humming','Strong','Ringing'];
function forkLevel(){   // 0-4, or -1 when there is nothing left to listen for here
  if(!S||!S.cloak.seen||scene!=='city'||CUR!==S.loc)return -1;const q=spots(),d=[],a=partHere();
  if(spareHere())d.push(q.spare[S.wear.at]);if(a&&a.game!=='tree')d.push(q.part);
  if(!d.length)return a?2:-1;
  const m=Math.min(...d.map(s=>Math.hypot(P.x-s.x,P.y-s.y)));const l=m<44?4:m<230?3:m<620?2:m<1300?1:0;return a&&a.game==='tree'?Math.max(2,l):l}
function forkTick(){const l=forkLevel();if(l>forkL&&forkL>=0&&l>=2)sfx('fork',l);forkL=l;return l}
function gotPart(id,extra){
  extra?extra():(S.cloak.found.push(id),S.cloak.rot[id]=Math.floor(Math.random()*4));sfx('discover');save(true);
  const n=S.cloak.found.length;$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">${PART[id].t}</h2><div class="findp">${pic(id,120)}<p>${PART[id].b||`A spare in good shape. It belongs in the ${BAYS[S.wear.sys].name.toLowerCase()} bay.`}</p></div><p>${extra?'Take it back to the Merry Lark and fit it.':n<6?`That is ${n} of 6 parts for the Cloaking Device. Fit it aboard the Merry Lark.`:'That is all six parts. Time to fit them aboard the Merry Lark.'}</p><div class="row"><button class="pri" data-close>Take it</button></div>`);
}
// dig: a heap of scrap; the fork says how many steps away the part is
function digGame(id,extra){
  const w=4,n=12,t=Math.floor(Math.random()*n),seen=new Set();
  const draw=f=>{let c='';for(let i=0;i<n;i++){const s=Math.abs(i%w-t%w)+Math.abs((i/w|0)-(t/w|0));c+=`<button class="crate ${seen.has(i)?'done':''}" data-c="${i}" ${seen.has(i)?'disabled':''}>${seen.has(i)?`${s} step${s>1?'s':''} away`:'Lift'}</button>`}
    openModal(`<h2 class="h">Something is buried here</h2><p>Lift a piece and hold the fork to the gap. It tells you how many steps away the part is, counting across and down.</p><div class="crates">${c}</div><div class="row"><button data-close>Leave it for now</button></div>`);
    $('mp').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const i=+b.dataset.c;if(i===t)return gotPart(id,extra);seen.add(i);sfx('tap');$('modal').classList.remove('on');draw()})};draw();
}
// winch: pull while the marker is in the teal band, three times; a miss slips back one
function winchGame(){
  let ups=S.cloak.pulls||0,x=0,dir=1,last=0,on=true;const wide=SET.easyWiggle?.3:.2;let z=.4;
  openModal(`<h2 class="h">Under the river</h2><p>The fork rings straight down. Nova hooks the boat's winch onto something heavy. Pull when the marker is inside the teal band.</p>
  <div class="wig" style="background:#fff"><b id="wZ" style="position:absolute;top:0;bottom:0;background:var(--teal);width:${wide*100}%"></b><i id="wM"></i></div>
  <p aria-live="polite" id="wT"></p><div class="row"><button class="pri" id="wP">Pull</button><button data-close>Let it sink back</button></div>`,{close:()=>{on=false;save(true)}});
  const show=m=>{$('wT').innerHTML=`<b>Raised: ${ups} of 3.</b> ${m}`;$('wZ').style.left=z*100+'%'};show('');
  const tick=t=>{if(!on||!$('wM'))return;const dt=Math.min(.05,(t-last)/1000||0);last=t;x+=dir*dt*(SET.easyWiggle?.45:.62+ups*.1);if(x>1){x=1;dir=-1}if(x<0){x=0;dir=1}$('wM').style.left=x*100+'%';requestAnimationFrame(tick)};requestAnimationFrame(tick);
  $('wP').onclick=()=>{if(x>=z-.02&&x<=z+wide+.02){ups++;sfx('reward');if(ups>=3){on=false;return gotPart('coil')}z=.1+Math.random()*(.8-wide);show('It moves!')}else{ups=Math.max(0,ups-1);sfx('wig');show('The rope slips.')}S.cloak.pulls=ups};
}
// tune: the lake plays three, four, then five notes, and waits for them back
function tuneGame(){
  const notes=[['Low','#3B6EA5',294],['Mid','#1C8B8E',370],['High','#8E3B8E',440],['Top','#c2452d',587]];let len=3,seq=[],i=0,busy=true,live=true;
  openModal(`<h2 class="h">The singing lake</h2><p>The ice plays a tune, then waits. Play it back on the four ice bells.</p><p id="tT" aria-live="polite"></p>
  <div class="bells">${notes.map((n,j)=>`<button data-n="${j}" style="--c:${n[1]}">${n[0]}</button>`).join('')}</div><div class="row"><button class="pri" id="tH">Hear it again</button><button data-close>Step back</button></div>`,{close:()=>{live=false}});
  const btn=[...$('mp').querySelectorAll('[data-n]')],ring=j=>{sfx('bell',notes[j][2]);btn[j].classList.add('on');setTimeout(()=>btn[j].classList.remove('on'),330)};
  const play=()=>{busy=true;i=0;$('tT').textContent=`Listen: ${seq.length} notes.`;seq.forEach((n,k)=>setTimeout(()=>live&&ring(n),500+k*560));setTimeout(()=>{if(live){busy=false;$('tT').textContent='Your turn.'}},500+seq.length*560)};
  const next=()=>{seq=Array.from({length:len},()=>Math.floor(Math.random()*4));play()};next();
  $('tH').onclick=()=>{if(!busy)play()};
  btn.forEach((b,j)=>b.onclick=()=>{if(busy)return;ring(j);if(j!==seq[i]){busy=true;$('tT').textContent='The lake goes quiet, then starts again.';return void setTimeout(()=>live&&play(),900)}
    if(++i===seq.length){busy=true;if(len===5){live=false;return void setTimeout(()=>gotPart('prism'),420)}len++;$('tT').textContent='The lake likes that. It has more.';setTimeout(()=>live&&next(),900)}});
}
// doors: each lever flips its own furnace door and the ones beside it; shut all four
function doorsGame(){
  const d=[1,1,1,1],flip=i=>{for(const j of [i-1,i,i+1])if(j>=0&&j<4)d[j]^=1};
  do{for(let k=0;k<3;k++)flip(Math.floor(Math.random()*4))}while(d.reduce((a,b)=>a+b)<2);
  const draw=f=>{openModal(`<h2 class="h">Under Cindergate</h2><p>The hatch drops into the old tunnels. Something turns behind four furnace doors, and it is far too hot to reach. Shut all four. Each lever moves its own door <b>and the doors beside it</b>.</p>
    <div class="doors">${d.map((o,i)=>`<button data-d="${i}" class="${o?'hot':''}">Door ${i+1}<br><b>${o?'Open':'Shut'}</b></button>`).join('')}</div><div class="row"><button data-close>Climb out</button></div>`);
    $('mp').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const i=+b.dataset.d;flip(i);sfx('open');if(!d.some(x=>x))return gotPart('valve');$('modal').classList.remove('on');draw(i)});
    if(f!==undefined)$('mp').querySelector(`[data-d="${f}"]`).focus({preventScroll:true})};draw();
}
// favour: the part is on show; it is dear, or free to a friend
function favourGame(){
  const friend=S.local.vesper.done||S.folk>=20,cost=60;
  openModal(`<h2 class="h">The star in the fountain</h2><p>A chrome star spins at the top of the plaza fountain. The plaque says it is a priceless modern sculpture. The fork says it is a gyroscope from a cloaking device.</p>
  ${friend?'<div class="bubble">A plaza sweeper leans on a broom: "You are the pilot who feeds people. I clean that fountain at six. If a star went missing, I would be looking the other way."</div>':`<div class="bubble">A plaza clerk appears at once: "It is for sale, naturally. ${cost} credits."</div><p class="small">The people who sweep the plaza might help a friend. Fill the Roof Garden Kitchen's order, or reach Folk Hero 20.</p>`}
  <div class="row">${friend?'<button class="teal" id="fvF">Wait for six o\'clock</button>':''}<button id="fvB" ${S.credits<cost?'disabled':''}>Buy it (${cost} cr)</button><button data-close>Leave it spinning</button></div>`);
  if($('fvF'))$('fvF').onclick=()=>gotPart('gyro');
  $('fvB').onclick=()=>{S.credits-=cost;sfx('coin');gotPart('gyro')};
}
// tree: six domes, one of them right
function treeGame(i){
  if(i===5)return gotPart('drum');sfx('tap');
  openModal(`<h2 class="h">Just a tree</h2><p>${['A small brass plate says: "Please do not lean on the forest."','Roots, soil and one very surprised snail.','Somebody has tied a paper star to the lowest branch.','The dome is warm, and smells of rain that never fell.','This one belongs to the Clinic. It has its own chart.'][i]} No part here.</p><p class="small">${S.codex.includes('courier')?'The notebook said: "Third tree on the left," walking south from the Star Market.':'It would help to know which tree. Someone, somewhere, must have written it down.'}</p><div class="row"><button data-close>Leave it be</button></div>`);
}

/* ---------------- wear ---------------- */
function wearTick(){   // once per landing, after the day has moved on
  const w=S.wear;w.flights++;if(w.sys||w.flights<w.next)return false;
  const k=['engine','scanner','shield','comms'][w.done%4];wearOut(k);dropFaults(q=>FAULT[q].hits===k);return true;
}
function wearOut(k){   // a part of bay k gives out, and a spare turns up somewhere
  const w=S.wear,r=mulberry((S.seed^Math.imul(w.flights+7,0x9e3779b1))>>>0);
  w.sys=k;const parts=BAYS[w.sys].parts;w.part=parts[Math.floor(r()*parts.length)];
  const cs=Object.keys(SPARE_AT).filter(k=>k!==S.loc);w.city=cs[Math.floor(r()*cs.length)];w.at=Math.floor(r()*SPARE_AT[w.city].length);w.found=false;
  const b=S.bays[w.sys],i=b.findIndex(q=>q&&q[0]===w.part);b[i]=null;b.forEach(q=>{if(q)q[1]=(q[1]+1+Math.floor(r()*3))%4});
}
function wearNote(){const w=S.wear,why=WEAR_WHY;WEAR_WHY='';if(!w.sys)return;sci('hull')||sfx('lose');
  openModal(`<h2 class="h">${BAYS[w.sys].name}: part worn out</h2>${gimbal('worried',`"That noise was the ${PART[w.part].t}. ${spareLine()}"`)}<div class="findp">${pic(w.part,92)}<p>${why}<b>Until it is replaced:</b> ${BAYS[w.sys].worn}</p></div>${bennyAboard()?`<p>Or ask Brother Benny: he can make one from ${BENNY_SPARE} Parts.</p>`:''}
  ${S.cloak.seen?'':'<p>Gimbal hands Nova an old <b>tuning fork</b>. "It hums near ship parts. I found it behind a panel that is not on the plans. We should talk about the panel."</p>'}<div class="row"><button class="pri" data-close>Add it to the list</button></div>`);
  S.cloak.seen=true;save(true)}

/* ---------------- using the cloak ---------------- */
const CLOAK_REST=3;
const cloakReady=()=>S.cloak.built&&S.cloak.ready<=S.day;
const useCloak=()=>{S.cloak.ready=S.day+CLOAK_REST+1;S.cloak.used++;if(S.flight)S.flight.cloak=true};
function askCloak(k){
  openModal(`<h2 class="h">${MARKETS[k].name}</h2>${gimbal('happy','"Cloak is ready. Shall we not be seen?"')}<p>The hop costs ${hopFuel(true)} fuel and one day either way.</p>
  <div class="row"><button class="teal" id="ckY">Slip in cloaked</button><button id="ckN">Fly in the open</button><button data-close>Cancel</button></div><p class="small">Slipping in skips the flight. The cloak then rests for ${CLOAK_REST} days. A ship nobody saw land is not on the landing list, so stay clear of the Tithe Office.</p>`);
  const go=f=>{$('modal').classList.remove('on');onClose=null;f()};
  $('ckN').onclick=()=>go(()=>launchFlight(k));$('ckY').onclick=()=>go(()=>slipIn(k));
}
let SLIP=null;
function slipIn(k){
  const paid=hopFuel(true);LANE='open';S.tank-=paid;S.flight={from:S.loc,to:k,paid,tune:tuned()};useCloak();save(true);if(CITY[k])loadCityArt(k);
  dropRoom();scene='slip';SLIP={k,t:0};showHUD(false);if(sci('cloak')){sci('slip',{at:.6});sci('star',{at:1})}else sfx('cloak')}
function stepSlip(dt){SLIP.t+=dt;if(SLIP.t<3.4)return;const k=SLIP.k;SLIP=null;showHUD(true);S.cloak.unlisted=true;SLIP_IN=true;arrive(k);toast(`Day ${S.day}: landed unseen at ${MARKETS[k].name}`)}
function cloakedLark(x,t,a){x.save();x.globalAlpha=a;drawLark(x,0,0);x.restore();
  x.save();x.setLineDash([26,16]);x.lineDashOffset=-t*40;for(const [c,w] of [['rgba(24,16,40,.75)',13],['#9ff3ec',6]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.ellipse(0,0,70,122,0,0,7);x.stroke()}x.restore();
  for(let i=0;i<4;i++){const u=((t*.45+i/4)%1);x.strokeStyle=['#c79bff','#46d3cc','#F2C14E','#ff7a9e'][i];x.globalAlpha=(1-u)*.6;x.lineWidth=5;x.beginPath();x.ellipse(0,-90+u*190,46-Math.abs(u-.5)*50,9,0,0,7);x.stroke()}x.globalAlpha=1}
function renderSlip(){const t=SLIP.t;cx.fillStyle='#0a0712';cx.fillRect(0,0,VW,VH);if(ART.nebula)coverImg(cx,ART.nebula,VW*1.15,VH*1.15,-t*18-VW*.05,-VH*.05);
  const gl=ART['globe_'+SLIP.k],R=Math.min(VW,VH)*(.16+t*.05);if(gl)cx.drawImage(gl,VW*.5-R,VH*.24-R,R*2,R*2);
  for(let i=0;i<2;i++){const x=(i?VW+60-t*VW*.34:-60+t*VW*.3),y=VH*(i?.5:.4);cx.save();cx.translate(x,y);cx.rotate(i?Math.PI:0);cx.fillStyle='#FAF3E0';cx.strokeStyle='#18181B';cx.lineWidth=3;cx.beginPath();cx.moveTo(30,0);cx.lineTo(-18,-18);cx.lineTo(-9,0);cx.lineTo(-18,18);cx.closePath();cx.fill();cx.stroke();cx.fillStyle='#D93829';cx.fillRect(-7,-4,16,8);cx.restore()}
  cx.save();cx.translate(VW/2,VH*.86-t*VH*.12);const s=1.1-t*.2;cx.scale(s,s);cloakedLark(cx,t,Math.max(.38,1-t*.7));cx.restore();
  cx.textAlign='center';cx.font='bold 26px Impact,"Arial Black",sans-serif';cx.lineWidth=6;cx.strokeStyle='#18181B';cx.fillStyle='#FAF3E0';const m=t<1.2?'Cloak on':'Nobody looks up';cx.strokeText(m,VW/2,VH*.94);cx.fillText(m,VW/2,VH*.94);cx.textAlign='left'}
function flightCloak(){if(!F||F.cloak||!S.cloak.built)return;if(!cloakReady()){toast(`The cloak is resting: ${S.cloak.ready-S.day} more day${S.cloak.ready-S.day>1?'s':''}`);return}
  F.cloak=true;useCloak();save(true);sci('cloak')&&sci('veil',{at:.25})||sfx('cloak');for(const en of F.enemies){en.done=true;if(en.on){en.leave=true;en.chase=false}}toast('Cloak on: nobody can see the Lark');syncCloakBtn()}
function syncCloakBtn(){const b=$('fCloak');b.style.display=S&&S.cloak.built?'':'none';b.disabled=!F||!!F.cloak||!cloakReady();b.setAttribute('aria-pressed',String(!!(F&&F.cloak)))}
