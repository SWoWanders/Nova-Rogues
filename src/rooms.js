/* ================= walk-in interiors =================
   Every building and the Merry Lark herself is a painted room Nova walks around in (scene 'room').
   A room borrows the city's grid (W, GW, GH, BLOCK) and Nova's position while he is inside, and hands both back when he leaves.
   City rooms: 900 x 675 plan units. The ship: 1240 x 1860. Pieces are [name, x, y, w, h]; nothing can be walked through. */
const ROOM_ART=__ROOM_ART__,GIMBAL=__GIMBAL__;
const ROOM_PLAN={
exchange:{keep:[696,300],guest:[[470,430],[610,540]],p:[['board',280,36,340,120],['counter',250,212,400,80],['scales',62,206,140,90],['sacks',58,340,135,150],['barrels',712,345,132,150]]},
parts:{keep:[440,322],guest:[[420,470],[260,560]],p:[['bench',60,208,330,92],['shelves',430,60,412,200],['engine',600,362,236,160],['trolley',62,400,110,110]]},
bank:{keep:[700,325],guest:[[330,420],[560,520]],p:[['counter',230,150,440,145],['vault',705,60,140,190],['bench',60,372,100,150],['plant',752,430,84,120]]},
tavern:{keep:[530,300],guest:[[250,350],[430,470]],p:[['bar',60,120,420,172],['jukebox',712,95,120,165],['dice',604,372,190,125],['table',100,415,165,125]]},
hotel:{keep:[372,300],guest:[[520,400],[330,540]],p:[['desk',60,205,262,90],['keys',90,60,200,100],['stairs',640,60,204,215],['sofa',84,418,200,110],['lamp',700,425,110,105]]},
tithe:{keep:[640,315],guest:[[380,400],[500,520]],p:[['desk',300,140,300,160],['files',58,90,190,185],['ticket',720,190,74,120],['bench',100,430,190,72]]},
outfitter:{keep:[318,305],guest:[[470,400],[260,540]],p:[['dummies',64,95,200,190],['counter',370,205,256,86],['wall',650,60,190,180],['booth',706,340,136,180]]},
warehouse:{keep:[640,325],guest:[[380,430],[520,540]],p:[['crates',58,75,560,206],['desk',680,205,162,86],['left',58,365,170,170],['right',676,375,166,170]]},
food:{keep:[646,310],guest:[[180,360],[720,470]],p:[['oven',58,85,132,195],['counter',205,205,410,88],['shelves',668,60,174,200],['table',250,392,400,138]]},
clinic:{keep:[588,320],guest:[[430,420],[320,520]],p:[['cabinet',330,55,230,190],['bed1',60,212,170,112],['bed2',60,404,170,112],['desk',626,206,214,88],['scanner',690,372,152,160]]},
school:{keep:[604,305],guest:[[450,440],[210,540]],p:[['board',270,48,360,120],['desk',360,208,190,82],['books',58,65,170,200],['globe',700,150,135,130],['pupil1',120,382,180,100],['pupil2',600,382,180,100]]},
ship:{w:1240,h:1860,k:.9,
  walk:[[462,232,316,120],[562,330,115,160],[526,474,188,950],[508,830,224,240],[562,1400,115,146],[466,1504,304,42],
    [142,660,340,112],[470,648,60,100],[762,660,336,112],[712,648,60,100],[142,930,340,128],[470,926,60,102],[762,940,336,118],[712,926,60,102],[142,1218,340,140],[470,1220,60,110],[762,1218,336,140],[712,1220,60,110]],
  p:[['chairL',503,205,72,102],['chairR',670,205,74,102],['console',440,90,360,140],['cabL',502,350,60,90],['cabR',677,350,60,90],
    ['tape',140,560,100,125],['speaker',222,570,48,104],['records',362,610,100,60],['trunk',140,690,100,85],['armchair',380,714,93,64],
    ['barrel',778,625,45,62],['hold',808,575,200,116],['green',972,655,130,120],
    ['bed',140,875,160,115],['stool',305,880,28,68],['medicine',338,835,110,100],['stove',785,850,300,92],['table',860,952,160,104],['plant',1062,955,38,90],
    ['cage',150,1125,175,225],['desk',355,1160,90,95],['bunks',858,1120,235,182],['night',775,1175,38,86],['coat',815,1190,35,90],['redtrunk',975,1275,120,85],
    ['bench',358,1490,100,112],['pad',666,1377,46,17],['engine',482,1550,288,150],['fuses',772,1455,106,150]]}};
const ROOM_K=.77;
// [zone name, x, y, w, h] in ship units, and what Gimbal says the first time Nova walks in on a visit
const SHIP_ZONE=[['Cockpit',440,90,360,340,'Please do not press the third button. It is not wired to anything. It would only upset us both.'],['Music nook',130,540,380,240,'I dusted the tapes. In alphabetical order. By smell.'],['Cargo hold',730,540,380,240,'Everything here is tied down except me.'],
  ['Sickbay',130,820,378,245,'The bed is clean. I ironed it. With my hand.'],['Galley',732,820,378,245,'I have counted the spoons. We have one more than last week. I am very pleased.'],['Brig',130,1100,380,265,'Nobody has ever been locked in here, except Nova, once, by himself. I dust it anyway.'],
  ['Bunks',732,1100,380,265,'I do not sleep. I stand here and hum, quietly. Everybody says it is fine.'],['Engine room',335,1420,575,280,'That noise is normal. That noise is new. That noise was me.']];
/* What each piece does. [prompt, action or lines]. 'shop' opens the counter's own window. */
const LOOK={
exchange:{counter:['Trade at the counter','shop'],board:['Read the price board','shop'],scales:['Look at the scales',['Nova puts one finger on the scales. He is worth forty credits, apparently.','Perfectly balanced. Which is suspicious, in here.']],sacks:['Look at the sacks',['Grain. And one very comfortable mouse, who has seniority.','Every sack is stamped twice. The second stamp says "honest".']],barrels:['Look at the barrels',['It sloshes. The label says "dry goods".','Somebody has scratched a tiny ship into the lid. It looks a lot like the Lark.']]},
parts:{bench:['Ask about ship parts','shop'],shelves:['Look along the shelves','shop'],engine:['Look at the engine parts',['It has more dents than the Lark. That takes effort.','A tag says "RUNS". Smaller, underneath: "away".']],trolley:['Look in the tool trolley',['Eleven spanners and a sandwich. The sandwich is filed under S.','Everything is in its place, except the drawer handle.']]},
bank:{counter:['Speak to the teller','shop'],vault:['Look at the vault',['Nova leans on it, casually. It is not that kind of door.','You can hear the money in there, doing nothing.']],bench:['Look at the bench',['Polished by a hundred years of people waiting to hear no.','There is a coin wedged down the side. It is chained to the bench.']],plant:['Look at the plant',['It is real. It has its own account.','Somebody has been watering it with coffee. It looks wide awake.']]},
tavern:{bar:['Lean on the bar','shop'],dice:['Sit down for Rattle','shop'],jukebox:['Try the jukebox','jukebox'],table:['Look at the table',['Somebody carved "ZEV WAS HERE". Somebody else carved "WE KNOW".','Three mugs, one lamp, and a very old argument about who pays.']]},
hotel:{desk:['Ask for a room','shop'],stairs:['Go up to bed','shop'],sofa:['Look at the sofa',['It swallows coins, combs and, according to the manager, one accountant.','Nova sits for a second. The sofa has to be talked into giving him back.']],lamp:['Look at the lamp table',['A guest book. Under "Reason for visit", most people wrote "lost".','The lamp hums the same tune as the Lark. Nova hums back.']]},
tithe:{desk:['Go up to the desk','shop'],files:['Look at the filing cabinets',['Drawer after drawer of forms about forms.','One drawer is marked "Lost Property: Hope". It is locked.']],ticket:['Take a ticket','ticket'],bench:['Look at the bench',['The bench is bolted down. So is the notice saying it is not.','Built for waiting. Not for comfort. There is a form to complain on.']]},
outfitter:{counter:['Look at the counter','shop'],booth:['Step into the changing booth','wardrobe'],dummies:['Look at the clothes',['The one on the left has better posture than Nova.','A price tag, a hat, no head. Nova has met pilots like that.']],wall:['Look at the gadget wall','shop']},
warehouse:{crates:['Search the crates','shop'],desk:['Look at the ledger',['Every crate is written down. Most of them are written down as "some".','The last entry is a drawing of a cat.']],left:['Look at the old stack',['FRAGILE, it says. It stopped being true a while ago.','Something ticks inside. Then it stops, embarrassed.']],right:['Look behind the crates',['Dust, a broom, and a note: "I will be back in five minutes." The paper is yellow.','A bootprint, a biscuit, no other clues.']]},
food:{counter:['Go to the counter','shop'],oven:['Look in the oven',['Bread. It smells like somebody else\'s childhood.','Hot enough to bend a spoon. There is a bent spoon.']],shelves:['Look along the shelves',['Forty jars, one of them labelled "do not ask Benny".','Every shelf is nearly empty, and very, very tidy.']],table:['Look at the long table',['One table, because then nobody eats alone.','Names are cut into the edge, small and close together. There is room for more.']]},
clinic:{desk:['See the doctor','shop'],cabinet:['Look at the cabinets',['Half the bottles are empty. They are kept at the front, so it looks like more.','One jar just says "for the brave ones". It is full of sweets.']],bed1:['Look at the bed',['Clean sheets, and a drawing of a rocket pinned where you would see it lying down.','The pillow has been turned over to the cool side. That is medicine too.']],bed2:['Look at the second bed',['Somebody left a thank-you note. Somebody else corrected the spelling.','Nova is not tired. Nova is not tired. Nova could lie down for a minute.']],scanner:['Stand in front of the scanner',['It beeps twice, thinks about it, and prints "MOSTLY PILOT".','On the screen is a small green Nova, waving. Nova was not waving.']]},
school:{desk:['Ask about lessons','shop'],board:['Look at the board',['Somebody has drawn the Merry Lark, with far too many fins. Nova likes it better.','Today\'s question: how far is far? There are nine answers, and all of them have a tick.']],books:['Read the Codex','codex'],globe:['Look at the globe',['A globe of a world nobody here has seen. It has been touched so often the seas are wearing off.','The telescope points at Brasshaven. A label says "Do not wave. They charge."']],pupil1:['Look at the desk',['There is a paper ship folded into the hinge. It is ready for launch.','Carved, very small: "I will fly". Nova leaves it alone.']],pupil2:['Look at the other desk',['An apple with one bite out of it. The bite is square.','Gum, under the desk, in the shape of a planet. It has rings.']]}};
// the same furniture is painted as something else in two schools and three parts shops
const LOOK_AS={cinder_school:{books:['Try the cupboard',['It sticks, and then it opens. Somebody has oiled one hinge and forgotten the other.','Coats, forty pegs, one very long scarf.']],globe:['Read the Codex','codex']},halfway_school:{books:['Try the hatch',['It leads to the other side of the wall, which is outside. It stays shut.','The porthole has forty nose prints on it, at forty heights.']],globe:['Read the Codex','codex']}};
const JOB={parts:['If it rattles, I have the part. If it has stopped rattling, I have the part, and my sympathies.','Everything on the shelf has flown. Some of it landed.'],clinic:['Sit anywhere that is not a bed. Those are for people who need one.','Tell me where it hurts. Then tell me what you did.'],
  school:['Mind the desks. They are smaller than you remember.','They all want to be pilots. This week. Last week it was frogs.'],food:['Hungry, or helping? Both is fine. Both is best.','Wipe your boots, wash your hands, then we will talk.'],
  warehouse:['A look costs a little. What you find is yours. What finds you is also yours.','I only guard the crates. I never said I knew what was in them.']};
const GUEST={exchange:['I am waiting for the price to drop. I have been waiting since breakfast.','He says it is a fair price. He always says that. It never is.'],parts:['I only came in for a bolt. That was an hour ago.','My ship and I have an agreement. She breaks, I pay.'],bank:['I am here to look at my money. They will not let me look at my money.','Is this the queue? I have been standing in it, just in case.'],
  tavern:['The dice like you or they do not. They have never liked me.','I tell everybody I used to be a pilot. Do not tell them otherwise.'],hotel:['I booked for one night. That was in spring.','The stairs creak in a tune. Listen for it.'],tithe:['Ticket four thousand and six. They just called nine.','I came to pay a fine for being late to pay a fine.'],
  outfitter:['Does this hat say "trust me"? It needs to say "trust me".','I want something that says I was never here.'],warehouse:['One of these is mine. I would know it anywhere. It is brown.','Did you hear ticking? No? Good. Me neither.'],food:['Sit, sit. There is always one more bowl.','It is soup. It is always soup. It has never once been the same soup.'],
  clinic:['It only hurts when I laugh, so I came somewhere quiet.','I am just here with a friend. The friend is my knee.'],school:['I left forty years ago. I still get nervous near that board.','My daughter teaches the teacher now, some days.']};
const SHIP_LOOK={
  console:['Take the controls','shop'],cabL:['Look in the chart cabinet',['Star charts, folded wrong. Every single one.','A drawer full of parking notices, from every world on the map.']],cabR:['Look in the red cabinet',['Emergency biscuits. The seal is broken. It was an emergency.','Spare fuses, spare gloves, one spare moustache. Nobody has explained the moustache.']],
  tape:['Put on a tape','tape'],records:['Flip through the records',['Forty records and one plate. The plate has been played.','Zev\'s section is labelled "Good". Everything else is labelled "Other".']],trunk:['Open the wardrobe trunk','wardrobe'],armchair:['Try the armchair',['The best seat on the ship, and it faces the window. Whoever built the Lark knew what mattered.','Nova sits. Eleven seconds later something beeps.']],
  hold:['Check the hold','hold'],green:['Look in the green trunk',['Rope, a net, a second net for the first net.','A folded flag from a place that is not on the maps any more.']],
  bed:['Use the sickbay bed','heal'],medicine:['Look in the medicine cabinet',['Bandages, plasters, and a bottle marked "for Nova, again".','Everything is labelled in Gimbal\'s neat square writing. "THIS ONE STINGS."']],
  stove:['See what is cooking','galley'],table:['Look at the galley table',['One round table. It is hard to have a head of the table when there is no head.','A bowl of nuts and bolts. Some of the nuts are nuts.']],
  cage:['Look at the brig',['The lock is newer than the ship. The dust is older than the lock.','There is a cushion in there. Gimbal put it in, "for morale".']],desk:['Look at the brig desk',['The prisoner log. One entry: "Nova, four minutes, locked himself in."','The key hangs on a hook, well within reach of the cell. Nobody has mentioned it.']],
  bunks:['Turn in for the night','sleep'],redtrunk:['Look in the red trunk',['Everything Nova owned before the Lark. It does not fill the trunk.','A photograph, face down. Nova leaves it face down.']],coat:['Look at the coat',['Nobody knows whose coat it is. It was here first.','There is a ticket stub in the pocket, for a show on a world that has no theatres.']],
  pad:['Look at Gimbal\'s pad','pad'],engine:['Open the ship bays','bays'],bench:['Look at the workbench','todo'],fuses:['Look at the fuse board',['One of these does the lights. One of them does the other lights.','A label: "If this one goes, run." It is held on with chewing gum.']]};
const SHIP_CREW={jon:{who:'big_jon',name:'Big Jon',at:[905,722],on:()=>S.jon.st==='crew',go:()=>jonChat(),say:['Lift with the knees. Mine are at about your ribs, but it still works.','I tied it all twice. The hold does not move. I had a word with it.']},
  benny:{who:'brother_benny',name:'Brother Benny',at:[812,985],on:()=>bennyAboard(),go:()=>bennyCrewChat(),say:['Out of my galley. No, come back. Taste this. Now out.','That stove and I have come to an understanding. It wins.']},
  will:{who:'will',name:'Will',at:[395,1312],on:()=>willAboard(),go:()=>willCrewChat(),say:['I can open that cell in nine seconds. Eight, if somebody is watching.','I like it in here. It is the first brig I ever walked into on purpose.']},
  zev:{who:'zev',name:'Zev',at:[318,748],on:()=>zevAboard(),go:()=>zevCrewChat(),say:['Hear that? The whole hull is in tune. Slightly flat. I love her.','I sleep in the armchair. It is closer to the songs.']},
  maren:{who:'lady_maren',name:'Lady Maren',at:[764,336],on:()=>marenAboard(),go:()=>marenCrewChat(),say:['Four of these dials are decoration. I will not tell you which four.','I have moved your seat two notches. You were flying like a man on a stool.']}};

let ROOM=null;const ROOM_IMG={},LOOK_I={};
const roomKey=b=>b.id==='lark'?'ship':`${S.loc}_${b.id}`,roomType=k=>k==='ship'?'ship':k.split('_')[1].replace('warehouseB','warehouse');
function roomImg(k){let i=ROOM_IMG[k];if(!i&&ROOM_ART[k]){for(const o of Object.keys(ROOM_IMG).slice(0,-2))delete ROOM_IMG[o];i=ROOM_IMG[k]=new Image();i.onerror=()=>{if(i.again){i.bad=true;setTimeout(()=>{if(ROOM_IMG[k]===i)delete ROOM_IMG[k]},8000)}else{i.again=true;setTimeout(()=>{i.src=ROOM_ART[k]+'?r=1'},300)}};i.src=ROOM_ART[k]}return i}
let roomNearT=0;
function roomAhead(dt){if((roomNearT-=dt)>0||SET.quick)return;roomNearT=.4;const b=BLD.find(b=>Math.hypot(P.x-b.door.x,P.y-b.door.y)<170);if(b&&b.open!==false)roomImg(roomKey(b))}   // fetch a room as Nova walks up to it
// returns true when Nova walks in; false leaves it to the building's own window
function walkIn(b){
  if(SET.quick||wig||ROOM||!b.open&&b.id!=='lark')return false;
  if(b.id==='tithe'&&safeTown())return false;   // Hollow Rock is free: that door stays locked
  const k=roomKey(b);if(!ROOM_ART[k])return false;const i=roomImg(k);if(!i||i.bad)return false;
  openRoom(k,b);return true}
function openRoom(key,b){const type=roomType(key),pl=ROOM_PLAN[type],ship=type==='ship',k=pl.k||ROOM_K,w=(pl.w||900)*k,h=(pl.h||675)*k;
  const ret={scene,W,GW,GH,BLOCK,x:P.x,y:P.y};
  const R=ROOM={key,type,b,ship,k,ret,t:0,npc:[],spots:[],say:null,trail:[],g:null,been:{},exit:false};
  if(ship){const pad=(q,x,y,a,c)=>x>q[1]*k-a&&x<(q[1]+q[3])*k+a&&y>q[2]*k-3&&y<(q[2]+q[4])*k+c;const pile=S.cargo&&GOODS.some(g=>S.cargo[g.id]>0);
    R.wall=(x,y)=>!pl.walk.some(q=>x>q[0]*k&&x<(q[0]+q[2])*k&&y>q[1]*k&&y<(q[1]+q[3])*k)||pl.p.some(q=>pad(q,x,y,5,5))||pile&&pad([0,800,748,168,22],x,y,5,2)||R.npc.some(n=>Math.hypot(n.x-x,(n.y-y)*1.6)<15)}
  else R.wall=(x,y)=>{const u=x/k,v=y/k;if(v>636)return u<404||u>496||v>674;if(u<52||u>848||v<204||v>628)return !(v>=628&&u>=404&&u<=496);
    return pl.p.some(q=>u>q[1]-9&&u<q[1]+q[3]+9&&v>q[2]-3&&v<q[2]+q[4]+9)||R.npc.some(n=>!n.path&&Math.hypot(n.x-x,(n.y-y)*1.6)<17)};
  roomPeople(R,pl);
  W={w,h};GW=Math.ceil(w/CELL);GH=Math.ceil(h/CELL);BLOCK=new Uint8Array(GW*GH);P.path=null;P.goal=null;
  P.x=(ship?620:450)*k;P.y=(ship?1046:612)*k;P.sector=6;P.moving=false;
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(R.wall(x*CELL+5,y*CELL+5))BLOCK[y*GW+x]=1;
  // floor nobody can reach counts as wall, so every tap leads somewhere
  const seen=new Uint8Array(GW*GH),q=[(P.y/CELL|0)*GW+(P.x/CELL|0)];seen[q[0]]=1;while(q.length){const i=q.pop(),x=i%GW,y=i/GW|0;for(const [a,b2] of [[1,0],[-1,0],[0,1],[0,-1]])if(freeCell(x+a,y+b2)&&!seen[i+a+b2*GW]){seen[i+a+b2*GW]=1;q.push(i+a+b2*GW)}}
  for(let i=0;i<seen.length;i++)if(!seen[i])BLOCK[i]=1;
  const L=ship?SHIP_LOOK:{...LOOK[type],...LOOK_AS[key]};
  for(const [n,x,y,pw,ph] of pl.p)if(L[n])R.spots.push({id:n,x:x*k,y:y*k,w:pw*k,h:ph*k,t:L[n][0],go:roomDo(key,n,L[n][1])});
  for(const n of R.npc)if(n.go)R.spots.push({id:'npc_'+n.who,n,x:n.x-12,y:n.y-10,w:24,h:12,t:n.label,go:n.go});
  if(ship)R.spots.push({id:'out',x:570*k,y:915*k,w:100*k,h:84*k,t:S.loc==='brass'?'Climb down to the docks':S.loc==='corrow'?'Climb down to the landing apron':'Climb down to the city',go:()=>leaveRoom(),sx:620*k,sy:1010*k});
  else R.spots.push({id:'out',x:404*k,y:618*k,w:92*k,h:40*k,t:'Go back outside',go:()=>leaveRoom(),sx:450*k,sy:668*k});
  scene='room';hudKey='';resize();if(ship)R.g={x:P.x+34,y:P.y+8,sector:2,idle:0,ph:0};else P.path=[{x:450*k,y:566*k}];
  R.folk=.01;roomFolk()}
function roomPeople(R,pl){const k=R.k,add=(who,x,y,say,o={})=>{const M=FOLK_META[who];if(M)R.npc.push({who,x:x*k,y:y*k,hx:x*k,hy:y*k,say,h:M.top*NOVA_SCALE,sector:2,idleT:(x+y)%7,moving:false,ph:0,path:null,wait:3+(x%5),i:(S.day+x)%say.length-1,room:true,...o})};
  if(R.ship){for(const c of Object.values(SHIP_CREW))if(c.on())add(c.who,c.at[0],c.at[1],c.say,{go:c.go,label:`Talk to ${c.name}`});return}
  const id=R.b.id,K=KEEPERS[S.loc]?.[id],town=Object.values(FOLK_OF[S.loc]||{}),go=roomDo(R.key,'keep','shop'),t0=LOOK[R.type][{exchange:'counter',parts:'bench',bank:'counter',tavern:'bar',hotel:'desk',tithe:'desk',outfitter:'counter',warehouse:'crates',food:'counter',clinic:'desk',school:'desk'}[R.type]][0];
  if(K){const role=KEEP_WHO[K[0]];add(role?(S.loc==='hollow'?role:role+'_'+S.loc):K[0],...pl.keep,role?[K[1],KEEP_SAY[K[0]]]:K[1],{go,label:t0,keeper:true})}
  else add(R.type==='warehouse'&&S.loc==='hollow'?'colony_dockworker':town[1]||town[0],...pl.keep,JOB[R.type]||JOB.warehouse,{go,label:t0,keeper:true});
  // a customer or two, different from day to day
  const r=mulberry(S.day*31+R.key.length*97+R.key.charCodeAt(R.key.length-2)),n=r()<.3?0:1,who=town.filter(w=>!R.npc.some(o=>o.who===w));
  for(let i=0;i<n&&i<who.length;i++){const g=pl.guest[(r()*pl.guest.length)|0];add(who[i],...g,GUEST[R.type],{stroll:pl.guest,wait:2+r()*5})}}
function roomFolk(){if(!ROOM)return;for(const w in FOLK_IMG)if(!ROOM.npc.some(n=>n.who===w)&&Object.keys(FOLK_IMG).length>24)delete FOLK_IMG[w];
  for(const {who:w} of ROOM.npc)if(FOLK_META[w]&&!FOLK_IMG[w]){const o=FOLK_IMG[w]={};loadFolkSheets(w,['walk','idle'],o)}}
// give the city back exactly as it was
function dropRoom(){SLEEP=null;if(!ROOM)return;const r=ROOM.ret;ROOM=null;W=r.W;GW=r.GW;GH=r.GH;BLOCK=r.BLOCK;P.x=r.x;P.y=r.y;P.sector=2;P.path=null;P.goal=null;P.moving=false;keys.clear();hudKey='';resize();
  for(const n of NPC)if(n.who==='big_jon'&&jonAlong()||n.who==='zev'&&zevAlong())n.forS=null}   // whoever is walking along steps out beside him
function leaveRoom(){if(!ROOM)return;const to=ROOM.ret.scene,ship=ROOM.ship;dropRoom();sciDoor('close',ship);scene=to;save(true);if(to==='brass')openBrass();else if(to==='apron')domeApron();else{calmTroopers(6);mugCalm=Math.max(mugCalm,3)}}
const roomSay=(text,who)=>{if(ROOM)ROOM.say={text,t:0,who}};
function roomDo(key,id,a){
  if(Array.isArray(a))return()=>{const n=LOOK_I[key+id]=((LOOK_I[key+id]??-1)+1)%a.length;sfx('tap');roomSay(id==='records'&&n===1&&!zevAboard()?'Forty records. Nova knows every scratch on every one.':a[n])};
  return{shop:()=>enter(ROOM.b,true),wardrobe:()=>openWardrobe(),codex:()=>openCodex(),bays:()=>openBays(),
    jukebox:()=>{SET.music=!SET.music;saveSet();syncMute();sfx('coin');roomSay(SET.music?'It coughs, clears its throat, and plays.':'Nova gives it a friendly thump. Quiet at last.')},
    tape:()=>{if(zevAboard())return openSongs();SET.music=!SET.music;saveSet();syncMute();sfx('tap');roomSay(SET.music?'The reels turn. There it is. That one.':'The tape runs out and flaps. Nova lets it.')},
    ticket:()=>{const n=LOOK_I.ticket=(LOOK_I.ticket||0)+1;sfx('tap');roomSay(`Ticket ${4005+S.day*7+n}. Now serving: ${8+S.day%3}.`)},
    pad:()=>padLook(),hold:openHold,galley:openGalley,heal:openSickbay,sleep:openBunks,todo:()=>{if(faultsOpen().length)return gimRepairs();const t=(shipTodo()||'').trim();sfx('tap');roomSay(t||'Nothing on the job list. Nova checks the back of the list. Nothing there either.')}}[a]}
/* ---- pages that only exist aboard ---- */
function openHold(){const pods=podsAboard();
  openModal(`<h2 class="h">Cargo hold</h2><p><b>${cargoUsed()} of ${cargoMax()}</b> spaces used.</p>${GOODS.map(g=>`<p><span class="gi" style="background:${g.col}"></span><b>${g.name}</b> ${S.cargo[g.id]}<div class="bar"><i style="width:${Math.min(100,S.cargo[g.id]/cargoMax()*100)}%"></i></div></p>`).join('')}${pods?`<p><b>Stasis Pods:</b> ${pods}, taking ${pods*POD_ROOM} spaces.</p>`:''}
  <p><b>Tank:</b> ${S.tank}/${TANK_MAX}</p><div class="row"><button id="hdT" ${S.cargo.fuel<=0||S.tank>=TANK_MAX?'disabled':''}>Top up the tank from cargo Fuel</button><button data-close>Close the hold</button></div>`,{close:()=>save(true)});
  $('hdT').onclick=()=>{while(S.cargo.fuel>0&&S.tank<TANK_MAX){S.cargo.fuel--;S.tank=Math.min(TANK_MAX,S.tank+FUEL_PER_UNIT)}sfx('reward');save(true);reopen(openHold)}}
function openGalley(){if(bennyAboard())return bennyCrewChat();sfx('tap');roomSay(['One onion and a tin with no label. Nova has eaten worse. Nova has cooked worse.','The stove is spotless. That is not a good sign, in a stove.'][S.day%2])}
function openSickbay(){if(!S.bruised){sfx('tap');return roomSay(S.gim.rest?'Nova is in one piece. He checks twice, since Gimbal is asleep.':'Nova is in one piece. Gimbal checks anyway, and writes down "one piece".')}
  const ok=S.cargo.medicine>0;openModal(`<h2 class="h">Sickbay</h2>${gimbal('worried','"Hold still. This will hurt me more than it hurts you. I have read that you are supposed to say that."')}<p>Nova is bruised, and walks slower until he is patched up. You have ${S.cargo.medicine} Medicine in the hold.</p>
  <div class="row"><button class="pri" id="sbH" ${ok?'':'disabled'}>Use 1 Medicine</button><button data-close>Not now</button></div>${ok?'':'<p class="small">No Medicine aboard. The clinic in town can help too.</p>'}`);
  $('sbH').onclick=()=>{S.cargo.medicine--;S.bruised=false;sfx('reward');save(true);closeModal();toast('Patched up')}}
function openBunks(){const orla=bunkTaken(),bunk=bunkFor();bunkPick='low';
  openModal(`<h2 class="h">The bunks</h2><p>${orla?`The top bunk is ${POD_RECRUIT.name}'s. She has labelled it, and the ladder, and Nova's pillow.`:'Two bunks, one quilt each, both mended by somebody with more patience than thread.'} Nova takes the ${bunk==='top'?'top':'bottom'} one.</p><p class="small">Sleeping ends the day, lets prices drift back and saves the game, the same as the hotel.</p>
  <div class="row"><button class="pri" id="buS">Sleep (Day ${S.day} → ${S.day+1})</button>${S.crew.length?'<button id="buC">The crew</button>':''}<button data-close>Stay up</button></div>`);
  $('buS').onclick=()=>{closeModal();sleepStart(bunk)};if($('buC'))$('buC').onclick=()=>reopen(openCrew)}

/* ---- moving about ---- */
const spotGap=s=>Math.hypot(Math.max(s.x-P.x,0,P.x-s.x-s.w),Math.max(s.y-P.y,0,P.y-s.y-s.h));
function roomNear(){if(!ROOM||SLEEP||modalOpen())return null;let b=null,d=ROOM.ship?30:27;for(const s of ROOM.spots){const g=spotGap(s)+(s.n?-3:s.id==='out'?6:0);if(g<d){d=g;b=s}}return b||(ROOM.ship?gimNear():null)}
function roomWalkTo(x,y,goal){const p=findPath(P.x,P.y,x,y);if(!p||!p.length){if(goal)roomArrive(goal);return}P.path=p;P.goal=goal||null;const e=p[p.length-1];sparkle={x:e.x,y:e.y,t:0}}
function roomArrive(id){const s=ROOM.spots.find(s=>s.id===id);if(!s)return;P.sector=s.id==='out'?2:s.n?((Math.round(Math.atan2(s.n.y-P.y,s.n.x-P.x)/(Math.PI/4))%8)+8)%8:6;if(spotGap(s)<(s.id==='board'?130:95)){sfx('open');s.go()}}
function roomTap(wx,wy){const R=ROOM;if(R.ship&&gimHit(wx,wy))return openGimbal();if(R.ship&&faultHit(wx,wy))return gimRepairs();if(R.ship&&messHit(wx,wy))return gimChores();const n=R.npc.find(n=>Math.abs(wx-n.x)<22&&wy<n.y+8&&wy>n.y-n.h-6);
  let s=n&&R.spots.find(s=>s.n===n);if(!s&&!n)s=R.spots.filter(s=>!s.n&&wx>=s.x-3&&wx<=s.x+s.w+3&&wy>=s.y-26&&wy<=s.y+s.h+4).sort((a,b)=>a.w*a.h-b.w*b.h)[0];
  if(!s&&!R.ship&&wy>W.h*.955)s=R.spots.find(s=>s.id==='out');
  if(n&&!s)return roomWalkTo(n.x+(P.x<n.x?-34:34),n.y+6);
  if(!s)return roomWalkTo(wx,wy);
  if(R.ship){const u=wx/R.k,v=wy/R.k;if(!n&&u>858&&u<1090&&v>1112&&v<1273)s=R.spots.find(s=>s.id==='bunks');bunkPick=s.id==='bunks'&&v<1210?'top':'low'}   // which bunk was tapped; the red trunk starts below the lower pillow
  roomGo(s)}
function roomGo(s){if(s.id!=='out'&&spotGap(s)<16)return roomArrive(s.id);
  roomWalkTo(s.sx??(s.n?s.n.x+(P.x<s.n.x?-30:30):clamp(P.x,s.x+12,s.x+s.w-12)),s.sy??(s.n?s.n.y+8:s.y+s.h+13),s.id)}
function roomKeyDown(k,e){if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);P.path=null;P.goal=null;e.preventDefault()}
  else if((k==='e'||k===' ')&&!e.repeat){const s=roomNear();if(s){e.preventDefault();P.path=null;keys.clear();sfx('open');s.go()}}}
function stepRoom(dt){const R=ROOM;R.t+=dt;if(SLEEP)return stepSleep(dt);if(modalOpen()){P.moving=false;return}
  const im=roomImg(R.key);if((!im||im.bad)&&!R.img){const b=R.b;leaveRoom();if(modalOpen())closeModal();enter(b,true);return}   // the painting would not load: use the plain window
  walk(dt);if(ROOM!==R||modalOpen())return;
  if(!R.ship&&P.y>654*R.k){leaveRoom();return}
  if(R.say&&(R.say.t+=dt)>2.4+R.say.text.length*.045)R.say=null;
  for(const n of R.npc){n.idleT+=dt;const d=Math.hypot(P.x-n.x,P.y-n.y);
    if(n.path&&(d>40||n.speed)){const g=n.path[0],dx=g.x-n.x,dy=g.y-n.y,l=Math.hypot(dx,dy),s=(n.speed||34)*dt;if(l<=s){n.x=g.x;n.y=g.y;n.path.shift();if(!n.path.length){n.path=null;n.wait=4+Math.random()*7}}else{n.x+=dx/l*s;n.y+=dy/l*s;n.sector=((Math.round(Math.atan2(dy,dx)/(Math.PI/4))%8)+8)%8}
      n.moving=true;n.ph+=Math.min(l,s)/(STRIDE_M*(FOLK_META[n.who]?.leg||.86)/.86*SPR_META.ppu*NOVA_SCALE);continue}
    if(n.moving){n.moving=false;folkFace(n,n.x,n.y+9)}
    if(d<FOLK_TALK){folkFace(n,P.x,P.y);continue}
    if(n.stroll&&!n.path&&(n.wait-=dt)<0){const g=n.stroll[Math.random()*n.stroll.length|0];n.path=Math.hypot(g[0]*R.k-n.x,g[1]*R.k-n.y)>30?findPath(n.x,n.y,g[0]*R.k,g[1]*R.k,4000):null;if(!n.path)n.wait=3}}
  if(R.g){crewStep();stepGimbal(dt)}}
// he floats a little way behind, along the way Nova came, so he always uses the doors
function stepGimbal(dt){const R=ROOM,g=R.g,T=R.trail,l=T[T.length-1];if(!l||Math.hypot(P.x-l.x,P.y-l.y)>4)T.push({x:P.x,y:P.y});if(T.length>60)T.shift();g.ph+=dt;const away=gimStep(dt);
  // settling on the pad: he nods on until his loop is back at its first drawing, holds that, and his eyes close
  if(!napping()){if(g.still)g.ph=0;g.still=false}else if(!g.still&&(g.nap||Math.floor(g.ph*GIMBAL.meta.fps)%GIMBAL.meta.frames===0))g.still=true;g.nap=clamp((g.nap||0)+(g.still?dt*1.4:-dt*3),0,1);
  if(away)return;
  let left=44,to=null;for(let i=T.length-1;i>0&&!to;i--){const d=Math.hypot(T[i].x-T[i-1].x,T[i].y-T[i-1].y);if(d>=left)to=T[i-1];left-=d}
  if(to){const dx=to.x-g.x,dy=to.y-g.y,d=Math.hypot(dx,dy);if(d>2){const s=Math.min(d,d*5*dt);g.x+=dx/d*s;g.y+=dy/d*s;if(d>9){g.sector=((Math.round(Math.atan2(dy,dx)/(Math.PI/4))%8)+8)%8;g.idle=0}}}
  g.idle+=dt;if(g.idle>.5&&!P.moving){const a=P.x-g.x;g.sector=a>14?1:a<-14?3:2}
  const z=shipZone();if(z&&!R.been[z[0]]&&!R.say){R.been[z[0]]=1;roomSay(z[5],'gimbal');gimBeep('murmur',.6)}}
const shipZone=()=>{const x=P.x/ROOM.k,y=P.y/ROOM.k;return SHIP_ZONE.find(z=>x>z[1]&&x<z[1]+z[3]&&y>z[2]&&y<z[2]+z[4])};
const roomPlace=()=>ROOM.ship?`The Merry Lark · ${shipZone()?.[0]||(Math.hypot(P.x/ROOM.k-620,P.y/ROOM.k-955)<150?'The hub':'Main passage')}`:`${ROOM.b.name} · ${MARKETS[S.loc].short}`;
const roomZoom=()=>ROOM.ship?clamp(Math.min(VW/640,VH/520),.8,1.6):clamp(Math.min(VW/(W.w+12),(VH-84)/W.h),.74,1.9);

/* ---- drawing ---- */
const GIM_IMG=new Image();
function drawGimbal(){const g=ROOM.g,M=GIMBAL.meta;if(!GIM_IMG.src)GIM_IMG.src=GIMBAL.src;const nap=g.nap||0,up=(Math.sin(g.ph*2.1)*3-6)*(1-nap)+(Math.sin(g.ph*1.3)*.7-3)*nap;
  cx.fillStyle='rgba(24,24,27,.28)';cx.beginPath();cx.ellipse(g.x,g.y,10-up*.12,4,0,0,7);cx.fill();cx.fillStyle='rgba(143,240,232,.35)';cx.beginPath();cx.ellipse(g.x,g.y-1,7,2.6,0,0,7);cx.fill();
  if(GIM_IMG.complete&&GIM_IMG.naturalWidth){const s=M.k*NOVA_SCALE,f=g.still?0:Math.floor(g.ph*M.fps)%M.frames,r=rowForSector(g.sector);blitCell(GIM_IMG,f,r,8,M.W,M.H,g.x-M.px*s,g.y+up-M.py*s,M.W*s,M.H*s);if(nap>0)drawNap(g.x-M.px*s,g.y+up-M.py*s,s,nap)}drawGimWork(up)}
// the hold shows what is really in it: one crate each, up to five high, then a number
function drawHold(act){const k=ROOM.k;let col=0;const pods=Math.min(3,podsAboard()),im=pods&&libImg('pod');
  if(im)for(let i=0;i<pods;i++){const h=78,w=h*im.width/im.height;act.push({base:706*k,go:()=>cx.drawImage(im,(838+i*46)*k-w/2,712*k-h,w,h)})}
  for(const g of GOODS){const n=S.cargo[g.id];if(!n)continue;const x=(806+col++*40)*k,y=770*k;act.push({base:y,go:()=>{const w=32,h=18,top=Math.min(5,n);cx.strokeStyle='#18181B';cx.lineJoin='round';
    cx.fillStyle='rgba(20,10,20,.4)';cx.beginPath();cx.ellipse(x+w/2+4,y,w*.62,5,0,0,7);cx.fill();
    for(let i=0;i<top;i++){const a=x+(i*7%3)-1,b=y-(i+1)*(h-1);cx.fillStyle=['#8f5f36','#7f5230','#98683c'][i%3];cx.fillRect(a,b,w,h);
      cx.strokeStyle='rgba(40,20,14,.7)';cx.lineWidth=1;cx.beginPath();cx.moveTo(a+5,b+h/3);cx.lineTo(a+w-5,b+h/3);cx.moveTo(a+5,b+h*2/3);cx.lineTo(a+w-5,b+h*2/3);cx.stroke();
      cx.fillStyle='rgba(60,32,20,.55)';cx.fillRect(a,b,4.5,h);cx.fillRect(a+w-4.5,b,4.5,h);cx.fillStyle=g.col;cx.beginPath();cx.roundRect(a+w/2-6,b+4,12,h-8,2);cx.fill();cx.strokeStyle='#18181B';cx.lineWidth=1;cx.stroke();cx.lineWidth=1.7;cx.strokeRect(a,b,w,h)
      if(i===top-1){cx.fillStyle='#b58350';cx.beginPath();cx.moveTo(a,b);cx.lineTo(a+4,b-7);cx.lineTo(a+w-4,b-7);cx.lineTo(a+w,b);cx.closePath();cx.fill();cx.stroke()}}
    if(n>5){const t=y-top*(h-1)-16;cx.lineWidth=1.6;cx.fillStyle='#FAF3E0';cx.beginPath();cx.roundRect(x+3,t-8,w-6,15,4);cx.fill();cx.stroke();cx.fillStyle='#18181B';cx.font='bold 11px "Trebuchet MS",sans-serif';cx.textAlign='center';cx.fillText(n,x+w/2,t+3.5);cx.textAlign='left'}}})}}
function renderRoom(){const R=ROOM,hw=VW/2/ZOOM,hh=VH/2/ZOOM,top=(VW<640?168:76)/ZOOM;
  cam.x=W.w<=hw*2?W.w/2:clamp(P.x,hw-6,W.w-hw+6);cam.y=W.h<=hh*2-top?W.h/2-top/2:clamp(P.y-20,hh-top,W.h-hh+(R.ship?10:0));const abed=sleepIn();if(abed)sleepCam();
  cx.fillStyle=R.ship?'#120c1c':'#241a20';cx.fillRect(0,0,VW,VH);
  cx.setTransform(DPR*ZOOM,0,0,DPR*ZOOM,DPR*(VW/2-cam.x*ZOOM),DPR*(VH/2-cam.y*ZOOM));cx.imageSmoothingEnabled=true;
  const im=R.img||roomImg(R.key);if(!im||!im.complete||!im.naturalWidth){cx.setTransform(DPR,0,0,DPR,0,0);cx.fillStyle='#FAF3E0';cx.textAlign='center';cx.font='bold 20px Impact,"Arial Black",sans-serif';if(R.t>.35)cx.fillText('Wiping his boots…',VW/2,VH/2);cx.textAlign='left';return}
  if(!R.img){R.img=im;R.t=0}
  cx.drawImage(im,0,0,W.w,W.h);
  drawGlow(GLOW.rooms[R.key],0,0,R.k,13,0,(x,y)=>Math.abs(x-cam.x)<hw+90&&Math.abs(y-cam.y)<hh+90);if(abed)drawSleeper();   // fire, lanterns, neon and steam move over the still painting
  if(sparkle){const k=sparkle.t/.22,s=6+10*k;cx.save();cx.translate(sparkle.x,sparkle.y);cx.globalAlpha=1-k;cx.fillStyle='#FAF3E0';cx.strokeStyle='#E5A93B';cx.lineWidth=2;cx.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.3:s,a=i*Math.PI/4+k;cx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}cx.closePath();cx.fill();cx.stroke();cx.restore()}
  const act=abed?[]:[{base:P.y,go:drawNova}];for(const n of R.npc)act.push({base:n.y,go:()=>drawFolk(n)});if(R.g)act.push({base:R.g.y,go:drawGimbal});if(R.ship){drawHold(act);drawPad(act);drawMess(act);drawFaults(act)}
  act.sort((a,b)=>a.base-b.base).forEach(a=>a.go());if(SLEEP){if(abed)drawNight();return sleepDip()}
  // a small cream diamond over anything within reach that does something
  const nr=roomNear();for(const s of R.spots){if(s.n||s.id==='out'&&!R.ship&&s!==nr)continue;const d=spotGap(s);if(d>(s===nr?99:120))continue;const x=s.id==='out'?s.x+s.w/2:clamp(P.x,s.x+14,s.x+s.w-14),y=(s.id==='out'?s.y+s.h/2:Math.max(s.y+10,s.y+s.h-64))+Math.sin(P.idleT*3+s.x)*2.5,z=s===nr?8:5;
    cx.globalAlpha=s===nr?1:clamp((120-d)/60,0,.75);cx.fillStyle=s===nr?'#F2C14E':'#FAF3E0';cx.strokeStyle='#18181B';cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y-z);cx.lineTo(x+z*.75,y);cx.lineTo(x,y+z);cx.lineTo(x-z*.75,y);cx.closePath();cx.fill();cx.stroke();cx.globalAlpha=1}
  if(R.say){const g=R.say.who==='gimbal'?R.g:null;drawSay({x:g?g.x:P.x,y:g?g.y:P.y,h:g?58:78,say:[R.say.text],i:0,near:true,lib:true})}
  else{const near=n=>Math.hypot(P.x-n.x,P.y-n.y),one=R.npc.filter(n=>!n.unseen).reduce((a,n)=>!a||near(n)<near(a)-(a.near?14:0)?n:a,null);for(const n of R.npc)if(n!==one)n.near=false;if(one)drawSay(one)}
  if(R.t<.28){cx.setTransform(DPR,0,0,DPR,0,0);cx.fillStyle=`rgba(18,12,24,${1-R.t/.28})`;cx.fillRect(0,0,VW,VH)}}
