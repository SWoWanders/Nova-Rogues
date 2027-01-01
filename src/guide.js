/* ================= the opening: one clear step at a time =================
   Until Hollow Rock's first phase is complete, nextStep() names the single most useful thing to do now. The note under the status bar shows it,
   and tapping the note (or G) walks Nova there: the usual tap-to-walk with its brief sparkle, never a line. The other jobs wait behind "+2 more".
   Afterwards the note leads with the story of the town Nova is in. A step: t the words, to the place, hl the trade button to light up, dest the world to light up. */
const TOUCH=matchMedia('(pointer:coarse)').matches;
const listOf=(o)=>Object.entries(o).filter(e=>e[1]>0).map(([g,n])=>`${n} ${GOODS.find(x=>x.id===g).name}`).join(' and ');
// what the tank still needs for a trip there and back, in credits at Brasshaven
const tankBill=()=>Math.ceil(Math.max(0,2*hopFuel()-S.tank)/FUEL_PER_UNIT)*8;
function nextStep(){
  if(!S||S.colony.phase!==1)return null;
  const c=S.colony,C=S.cargo,need={food:PHASES[1].need.food-c.given.food,fuel:PHASES[1].need.fuel-c.given.fuel},home=S.loc==='hollow',low=S.tank<hopFuel(),
    carry={food:Math.min(C.food,Math.max(0,need.food)),fuel:Math.min(C.fuel,Math.max(0,need.fuel))},has=carry.food+carry.fuel>0,
    lack={food:Math.max(0,need.food-C.food),fuel:Math.max(0,need.fuel-C.fuel)},room=cargoRoom()>0,can=g=>S.credits>=buyPrice(S.loc,g)&&room;
  if(home){
    if(S.jon.st==='walk')return{t:'Walk with Big Jon to the Food Cupboard, south across the canal.',to:'jonDrop',jon:1};
    if(S.credits<0){
      if(C.medicine>0)return{t:`Nova owes ${-S.credits} credits. Sell the Medicine at the Commodity Exchange, just east of the ship.`,to:'exchange',tip:'Medicine is scarce here. Press Sell all beside it and the debt is gone.',hl:['sa:medicine']};
      if(cargoUsed()>podsAboard()*POD_ROOM)return{t:`Still ${-S.credits} credits in debt. Sell some cargo at the Commodity Exchange.`,to:'exchange'};
      return{t:`Still ${-S.credits} credits in debt. Work a dock shift at the Commodity Exchange: ${SHIFT_PAY} credits a day.`,to:'exchange',hl:['shift']}}
    if(C.medicine>0&&S.jon.met)return{t:'Sell the Medicine at the Commodity Exchange. It pays for the next trip.',to:'exchange',tip:'Medicine from Brasshaven sells here for nearly double. Press Sell all.',hl:['sa:medicine']};
    if(has)return{t:`Take the ${listOf(carry)} to the Food Cupboard, south across the canal.`,to:'food'};
    if(S.jon.st==='new'&&!S.jon.met)return{t:'A very tall man south of the ship is asking for help. Go and see.',to:'jon',jon:1};
    const here=Object.entries(lack).filter(e=>e[1]>0),last=here.reduce((n,[g,k])=>n+k*buyPrice('hollow',g)*1.1,0);
    if(!C.parts&&last<=S.credits&&last<45)return{t:`Nearly there. Buy the last ${listOf(lack)} at the Exchange here.`,to:'exchange',hl:here.map(([g])=>'b:'+g)};
    if(low)return can('fuel')?{t:'The Lark is too low on fuel to fly. Buy 1 Fuel at the Exchange, then top up the tank on board.',to:'exchange',hl:['b:fuel']}:{t:'The Lark is too low on fuel to fly. Ask for emergency fuel at her controls.',to:'lark'};
    const afford=S.credits>=lack.food*9+lack.fuel*8+tankBill();
    if(!C.parts&&!afford){
      if(can('parts'))return{t:'Earn the money for Food and Fuel: buy Parts at the Exchange here, and sell them for double at Brasshaven.',to:'exchange',tip:'Fill up on Parts here, then sell them at Brasshaven for about double.',hl:['b5:parts']};
      return{t:`Nearly broke. Work a dock shift at the Commodity Exchange: ${SHIFT_PAY} credits a day.`,to:'exchange',hl:['shift']}}
    return{t:ROOM?.ship?'Take the controls in the cockpit, at the top of the ship, and pick Brasshaven.':'Board the Merry Lark and fly to Brasshaven.',to:'lark',dest:'brass',
      tip:!afford&&can('parts')?'Buy as many Parts as you can, then board the Merry Lark and fly to Brasshaven.':undefined,hl:!afford&&can('parts')?['b5:parts']:[]}}
  if(S.loc==='brass'){
    if(C.parts>0)return{t:'Sell the Parts at the Exchange, then buy Food and Fuel.',to:'exchange',tip:'Parts are worth double here. Press Sell all beside them.',hl:['sa:parts']};
    const spare=low&&!C.fuel,bill=lack.food*9+lack.fuel*8+tankBill();
    if(bill>S.credits&&C.medicine<3&&!C.food&&!spare&&can('medicine')&&S.credits>=buyPrice('brass','medicine')+(low?8:0))return{t:'Buy a little Medicine at the Exchange, then Food and Fuel for Hollow Rock.',to:'exchange',tip:'Start with 3 Medicine. Hollow Rock pays nearly double for it, and that buys the next trip.',hl:['b:medicine']};
    if((lack.food||lack.fuel||spare)&&(lack.food&&can('food')||(lack.fuel||spare)&&can('fuel')))return{t:`Buy Food and Fuel at the Exchange. Hollow Rock needs ${listOf(need)}.`,to:'exchange',tip:`Hollow Rock still needs ${listOf(lack)||'nothing more'}. Part of it helps too.${S.tank<hopFuel()*2?' Buy one Fuel more for the Lark\'s own tank.':''}`,hl:[...(lack.food?[(lack.food<5?'b:':'b5:')+'food']:[]),...(lack.fuel||spare?[(lack.fuel<5?'b:':'b5:')+'fuel']:[])]};
    if(low)return{t:'Top up the tank at the ship\'s controls, then fly home to Hollow Rock.',to:'lark',dest:'hollow'};
    return{t:ROOM?.ship?'Take the controls in the cockpit and fly home to Hollow Rock.':'Back to the Merry Lark, and home to Hollow Rock.',to:'lark',dest:'hollow'}}
  return has?{t:`Hollow Rock is waiting for the ${listOf(carry)}. Fly there from the Merry Lark.`,to:'lark',dest:'hollow'}:{t:`Hollow Rock needs ${listOf(need)}. Both are cheap at Brasshaven.`,to:'lark',dest:'brass'}}
// the note: the first job in full, the rest counted
function jobs(){const s=nextStep(),here={moss:rivTodo,rime:thTodo,cinder:fgTodo,vesper:dkTodo,halfway:awTodo,corrow:domeTodo}[S.loc],side=[shipTodo,gimTodo,s?.jon?null:jonTodo,bennyTodo,willTodo,zevTodo,marenTodo,rivTodo,thTodo,fgTodo,dkTodo,awTodo,domeTodo,loyalTodo].filter(f=>f&&f!==here).map(f=>(f()||'').trim()),
  own=((here&&here())||'').trim(),main=s?s.t:objective();return{step:s,list:(s?[main,own,...side]:[own,main,...side]).filter(Boolean)}}
let jobsSeen=null;
function drawJobs(){const j=jobs(),o=$('obj'),[a,...rest]=j.list,n=rest.length,k=rest.join('|');if(jobsSeen===null||!n)jobsSeen=k;
  const walk=j.step&&stepPlace(j.step);
  o.innerHTML=`<button id="objGo" ${walk?`aria-label="${esc(a)} Walk there"`:''}>${esc(a||'')}${walk?`<span class="og">${ROOM&&walk==='spot'?'Go to it':'Walk there'} ▸</span>`:''}</button>${n?`<button id="objMore" class="${k!==jobsSeen?'hot':''}">+${n} more</button><span hidden>${rest.map(esc).join(' ')}</span>`:''}`;
  $('objGo').onclick=e=>{e.currentTarget.blur();stepGo()};if(n)$('objMore').onclick=e=>{e.currentTarget.blur();openJobs()}}
function openJobs(){if(modalOpen()||wig&&wig.live)return;const l=jobs().list;jobsSeen=l.slice(1).join('|');P.path=null;keys.clear();sfx('open');
  openModal(`<h2 class="h">Things to do</h2><ul class="jobs">${l.map((t,i)=>`<li${i?'':' class="on"'}>${esc(t)}</li>`).join('')}</ul><div class="row"><button data-close>Close</button></div>`)}
// where a step can walk Nova from here: 'spot' in this room, 'city' outside, or nowhere
function stepSpot(s){if(!ROOM)return null;const id=ROOM.ship?(s.to==='lark'?'console':S.loc==='brass'&&s.to==='exchange'?'out':null):ROOM.b.id===s.to?{exchange:'counter',food:'counter'}[s.to]:null;return id&&ROOM.spots.find(q=>q.id===id)}
const stepPlace=s=>stepSpot(s)?'spot':scene==='city'||scene==='room'&&S.loc!=='brass'?'city':null;
function stepGo(){if(!S||modalOpen()||wig&&wig.live||scene!=='city'&&scene!=='room')return;const s=nextStep();if(!s)return jobs().list.length>1?openJobs():undefined;
  const q=stepSpot(s);if(q)return roomGo(q);if(!stepPlace(s))return;if(ROOM)leaveRoom();keys.clear();
  const b=BLD.find(b=>b.id===s.to),n=s.to==='jon'&&jonNPC(),to=b?b.door:n?{x:n.x-34,y:n.y+8}:s.to==='jonDrop'?jonDrop():null;if(!to)return;
  if(b&&Math.hypot(P.x-b.door.x,P.y-b.door.y)<14)return enter(b);
  const p=findPath(P.x,P.y,to.x,to.y);if(!p||!p.length){if(b)enter(b);return}
  P.path=p;P.goal=b?b.id:null;const e=p[p.length-1];sparkle={x:e.x,y:e.y,t:0};sci('wink')||sfx('tap')}
const tipHTML=plain=>{const s=nextStep();return s?`<p class="tip">${esc(!plain&&s.tip||(s.to==='exchange'?'':'Next: ')+s.t)}</p>`:''};
const lit=k=>nextStep()?.hl?.includes(k)?'class="pri"':'';
// muggers are at work from day 1. The ship and the Exchange are on safe streets, Big Jon sees muggers off, and the first mugging is slower and takes less
const mugRest=()=>!mugReady;
const firstMug=()=>!(S.stats.mugged+S.stats.escaped);
const HOWTO=()=>TOUCH?'Tap the ground to walk, or tap a building to go in. The yellow button does whatever is in front of Nova.':'Click the ground or a building, or walk with <span class="kbd">WASD</span> or the arrows. <span class="kbd">E</span> does whatever is in front of Nova.';
function openHelp(){openModal(`<h2 class="h">How to play</h2><p>${HOWTO()}</p><p>The note at the top always says what to do next. While it offers <b>Walk there</b>, ${TOUCH?'tap it':'click it or press <span class="kbd">G</span>'} and Nova goes by himself.</p>
  <p><b>Trade.</b> Buy where a thing is cheap, fly, and sell where it is scarce. Each flight takes a day and some fuel.</p><p><b>Give.</b> Food, Fuel, Parts and Medicine given to a town pay nothing, but they are how a town gets free. Folk Hero counts them.</p>
  <p><b>Stay out of trouble.</b> Muggers keep to the poorer streets: run for a busy one, or pull free. The Bank keeps credits safe. Heat is how badly the Tithe Authority wants a word.</p><p><b>Look after the ship.</b> ${TOUCH?'Tap':'Click'} Gimbal aboard the Merry Lark to send him to minor repairs and chores. A small fault that nobody mends becomes a big one.</p><p class="small">The game saves by itself in this browser. Export save in the menu keeps a copy.</p><div class="row"><button class="pri" data-close>Got it</button></div>`)}
