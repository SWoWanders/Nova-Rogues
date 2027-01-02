/* ================= townspeople who walk =================
   Each is a rigged 3D model made from its model sheet, rendered to an 8-way walk and a breathing idle (see characters/README.md).
   They keep near their home spot: stroll somewhere, stand a while, and stop to talk when Nova is close. */
const FOLK_META=__FOLK_META__;   // per character: cell size, pivot, height and leg length, and the two image paths
const FOLK_OF={hollow:{npc_a:'desert_townsperson_a',npc_b:'desert_townsperson_b',npc_c:'desert_alien_townsperson'},moss:{npc_frog:'jungle_townsperson_a',npc_fisher:'jungle_townsperson_b'},rime:{npc_a:'ice_townsperson_a',npc_b:'ice_townsperson_b'},
  cinder:{npc_a:'industrial_townsperson_a',npc_b:'industrial_townsperson_b'},vesper:{npc_a:'neon_townsperson_a',npc_b:'neon_townsperson_b'},halfway:{npc_a:'station_townsperson_a',npc_b:'station_townsperson_b'}};
/* Shopkeepers take the air outside their own shops. [building, who, [lines]]; `*` stands for a role that looks different in every city. */
const KEEP_SAY={teller:'I count everything twice. It is not distrust. It is a hobby.',broker:'Buy when they frown, sell when they grin. That is the whole trade.',hotel:'Clean sheets, thick walls, no questions. In that order.',
  outfitter:'My stun batons never killed anybody. A mugger wakes up sore, but he wakes up.',tavern:'First rule of my bar: whoever starts it, sweeps it.',clerk:'I am on my break. It is four minutes long. I have a form that says so.'};
const KEEPERS={
  hollow:{parts:['dorrit',['Hmm hm hmmm. Oh! Sorry. I hum when I think. I think a lot.','Bring me something broken. Fixed things are boring.']],clinic:['dr_teodor_varga',['Eleven patients, one chair. So I am having my break standing up.','If you find Medicine out there, find some more on the way back.']],
    school:['ines_marlowe',['Forty children, and every one of them can draw your ship from memory.','Today was fractions. We cut up one bun forty ways. Nobody complained.']],food:['mother_ansel',['Have you eaten? That was not really a question.','I can feed ten people on nothing. Give me something and I can feed fifty.']],
    bank:['teller','Dust in the vault again. I have fined it.'],exchange:['broker','The Rim always pays in the end. It is getting to the end that costs.'],hotel:['hotel','The room over the kitchen smells of onions. Some guests ask for it by name.'],outfitter:['outfitter','You would be amazed how many arguments end when somebody trips over a net.'],tavern:['tavern','Quiet night, I said. Then I heard your engines.'],tithe:['clerk','Please do not lean on the Tithe Office. We have counted the bricks.']},
  moss:{bank:['teller','River money dries out flat if you iron it. Ask me how I know.'],exchange:['broker','When the river rises, so do the prices. When it falls, only the river does.'],hotel:['hotel','Every room has a river view. Two of them have a river.'],outfitter:['outfitter','Everything I sell floats. People here learned to ask.'],tavern:['tavern','The house special is green. Do not ask which green.'],tithe:['clerk','I filed the damp under Other.']},
  rime:{bank:['teller','A frozen account is just an account here.'],exchange:['broker','Ice is free. Getting anyone to take it is the expensive part.'],hotel:['hotel','Extra blankets are free. Nobody has ever checked out with fewer than four.'],outfitter:['outfitter','The mittens are my best seller. The nets are a distant second.'],tavern:['tavern','We heat the cups first. Otherwise your drink freezes before you can drink it.'],tithe:['clerk','The ink froze. All of today is written in pencil. Do not tell anyone.']},
  cinder:{bank:['teller','I wash every coin. By noon they are black again.'],exchange:['broker','Everything leaves here heavier than it came. Mostly soot.'],hotel:['hotel','White sheets, in this town. I am a very stubborn person.'],outfitter:['outfitter','Fireproof, soot-proof, foreman-proof. Two of those I can promise.'],tavern:['tavern','Night shift drinks at dawn, day shift at dusk. I have not slept in years.'],tithe:['clerk','The Citadel has two hundred windows. I have asked for one.']},
  vesper:{bank:['teller','Our vault is lit in pink. The robbers find it calming.'],exchange:['broker','By the time you hear a price up here, it is already out of date.'],hotel:['hotel','The view costs extra. The curtains cost more.'],outfitter:['outfitter','That jacket would sell for a fortune on the Arcade. Do not sell it.'],tavern:['tavern','I serve drinks that glow. The glow is the cheap part.'],tithe:['clerk','They gave me a desk with a light in it. Now I cannot nap.']},
  halfway:{bank:['teller','Interest here goes up and down with the lift.'],exchange:['broker','Everybody is passing through. That is when people overpay.'],hotel:['hotel','Rooms by the hour, the night or the orbit.'],outfitter:['outfitter','Rule one on a station: nothing that makes holes.'],tavern:['tavern','I pour a little to the left. The floor spins, you see.'],tithe:['clerk','They posted me here for a week. That was nine years ago.']}};
const KEEP_WHO={teller:'bank_teller',broker:'exchange_broker',hotel:'hotel_keeper',outfitter:'outfitter',tavern:'tavern_keeper',clerk:'tithe_clerk'};
const FOLK_FAR=520,KEEP_FAR=230,FOLK_TALK=95,FOLK_IMG={};
const folkName=(city,img)=>img==='npc_docker'?'colony_dockworker':FOLK_OF[city]?.[img];
// sprites are fetched when Nova is a screen or so away and let go again further off, to stay light on phones
let folkT=0;
function loadFolk(){const near={};for(const n of NPC){const d=Math.hypot(P.x-n.x,P.y-n.y);near[n.who]=Math.min(near[n.who]??1e9,d)}
  if(near.big_jon!=null&&S.jon.st!=='done')near.big_jon_crate=near.big_jon;   // his sheets with the crate in his arms
  for(const k in FOLK_IMG)if(!(near[k]<2000))delete FOLK_IMG[k];
  for(const k in near)if(near[k]<1400&&FOLK_META[k]&&!FOLK_IMG[k]){const o=FOLK_IMG[k]={};loadFolkSheets(k,FOLK_META[k].play?['walk','idle','play']:['walk','idle'],o)}}
function keepersOf(city){return Object.entries(KEEPERS[city]||{}).flatMap(([id,[k,say]],i)=>{const b=BLD.find(b=>b.id===id);if(!b)return [];const role=KEEP_WHO[k],who=role?(city==='hollow'?role:role+'_'+city):k;
  return[{who,x:b.door.x+(i%2?1:-1)*(104+i%3*16),y:b.door.y+22+i%3*8,say:role?[say,KEEP_SAY[k]]:say,far:KEEP_FAR,keeps:id}]})}
function makeFolk(C,city){return [...C.npc.map(([img,x,y,h,say])=>({img,who:folkName(city,img),x,y,h,say,far:FOLK_FAR})),...keepersOf(city)].map(({img,who,x,y,h,say,far,keeps},i)=>{const M=FOLK_META[who];
  return{img,who,far,keeps,x,y,hx:x,hy:y,h:M?M.top*NOVA_SCALE:h||80,say,st:'stand',t:0,wait:1+i*1.3%4,path:null,sector:2,moving:false,ph:i*.23,idleT:i*.7,speed:M?17+M.leg*23:30}}).concat(city==='hollow'?[makeJon()]:city==='cinder'?[makeBenny()]:city==='vesper'?[makeWill()]:city==='halfway'?[makeZev()]:city==='rime'?[makeMaren()]:[])}
// nobody stops behind a stall or a roof, where only their speech would show
const folkHid=(x,y)=>[...BLD,...DECOR].some(d=>d.sh&&d.base>y&&d.base-d.sh*.85<y-20&&Math.abs(d.cx-x)<d.sw*.42+18);
// called once the city's collision grid is ready: nobody starts inside a wall
function placeFolk(){for(const n of NPC){if(n.keeps){const b=BLD.find(b=>b.id===n.keeps);if(!b)continue;const side=Math.sign(n.x-b.door.x);for(const [dx,dy] of [[side*104,0],[-side*104,0],[side*70,0],[-side*70,0],[side*150,0],[-side*150,0],[side*104,34],[-side*104,34],[side*46,30],[-side*46,30],[side*190,0],[-side*190,0],[0,60],[side*90,130],[-side*90,130]]){const x=b.door.x+dx,y=b.door.y+24+dy;if(!folkHid(x,y)&&!BLOCK[(y/CELL|0)*GW+(x/CELL|0)]){n.x=x;n.y=y;break}}}
  const c=nearestFree(n.x,n.y);if(c&&BLOCK[(n.y/CELL|0)*GW+(n.x/CELL|0)]){n.x=(c[0]+.5)*CELL;n.y=(c[1]+.5)*CELL}n.hx=n.x;n.hy=n.y}folkT=0}
const folkFace=(n,x,y)=>{const a=x-n.x,b=y-n.y;let s=((Math.round(Math.atan2(b,a)/(Math.PI/4))%8)+8)%8;if(s>4)s=s===6?(a<0?4:0):s===5?4:0;n.sector=s===0?1:s===4?3:s};   // turned a little to the camera, so the face shows; the idle is drawn for the five directions that show a face
function folkGoal(n){for(let i=0;i<8;i++){const near=BLD.filter(b=>!b.pad&&Math.hypot(b.door.x-n.hx,b.door.y-n.hy)<n.far&&(!n.keeps||b.id===n.keeps));let x,y;
    if(near.length&&Math.random()<.4){const b=near[Math.random()*near.length|0];x=b.door.x+(Math.random()<.5?-1:1)*(52+Math.random()*50);y=b.door.y+22+Math.random()*16}
    else{const a=Math.random()*7,r=n.far*(.17+Math.random()*.56);x=n.hx+Math.cos(a)*r;y=n.hy+Math.sin(a)*r}
    if(x<20||y<20||x>W.w-20||y>W.h-20||BLOCK[(y/CELL|0)*GW+(x/CELL|0)]||folkHid(x,y)||NPC.some(o=>o!==n&&Math.hypot(o.x-x,o.y-y)<46))continue;
    const p=findPath(n.x,n.y,x,y,5000);if(!p||!p.length)continue;let L=0,q=n;for(const g of p){L+=Math.hypot(g.x-q.x,g.y-q.y);q=g}if(L<n.far*2.4)return p}
  return null}
function stepFolk(dt){let planned=false;jonHere();bennyHere();willHere();zevHere();marenHere();libHere();rivHere();thHere();fgHere();dkHere();awHere();folkT-=dt;if(folkT<=0){folkT=.5;loadFolk();fitAhead()}
  for(const n of NPC){n.t+=dt;if(n.who==='big_jon'&&stepJon(n,dt))continue;if(n.who==='zev'&&stepZev(n,dt))continue;if(n.lib&&stepLib(n,dt))continue;if(n.who==='lady_maren'&&n.forS!==S)marenSettle(n);if(n.who==='brother_benny'&&n.forS!==S)bennySettle(n);if(n.who==='will'&&n.forS!==S)willSettle(n);const d=Math.hypot(P.x-n.x,P.y-n.y);
    if(d<FOLK_TALK){n.moving=false;n.idleT+=dt;folkFace(n,P.x,P.y);n.held=1.6;continue}
    if(n.held>0){n.held-=dt;n.idleT+=dt;continue}
    if(n.st==='walk'&&n.path&&n.path.length){const g=n.path[0],dx=g.x-n.x,dy=g.y-n.y,l=Math.hypot(dx,dy),s=n.speed*dt;
      if(NPC.some(o=>o!==n&&Math.hypot(o.x-n.x,o.y-n.y)<26&&(o.x-n.x)*dx+(o.y-n.y)*dy>0&&NPC.indexOf(o)<NPC.indexOf(n))){n.moving=false;n.idleT+=dt;if(n.t>30)n.path=null;continue}
      if(l<=s){n.x=g.x;n.y=g.y;n.path.shift()}else{n.x+=dx/l*s;n.y+=dy/l*s}
      if(l>.5)n.sector=((Math.round(Math.atan2(dy,dx)/(Math.PI/4))%8)+8)%8;n.moving=true;n.ph+=Math.min(l,s)/(STRIDE_M*(FOLK_META[n.who]?.leg||.86)/.86*SPR_META.ppu*NOVA_SCALE);continue}
    if(n.st==='walk'){n.st='stand';n.t=0;n.wait=2.5+Math.random()*6;n.path=null;n.moving=false;if(n.sector>4)folkFace(n,n.x+(Math.random()-.5),n.y+.8)}
    n.moving=false;n.idleT+=dt;
    if(n.t>n.wait&&!planned&&(!FOLK_META[n.who]||FOLK_IMG[n.who]?.walk)){planned=true;n.path=folkGoal(n);if(n.path){n.st='walk';n.t=0}else{n.t=0;n.wait=4}}
  }}
const FOLK_IDLE_ROW={2:0,1:1,0:2,4:3,3:4};   // sector -> row of the idle sheet (S, SE, E, W, SW)
const drawNPC=n=>n.who==='big_jon'?drawJon(n):(drawFolk(n),n.who==='zev'&&drawZevAir(n));
// If the sheet for what they are doing has not arrived, the other one stands in; with neither, they are not here yet: no shadow and no speech.
function drawFolk(n){const M=FOLK_META[n.who],o=FOLK_IMG[n.who],w=o&&o.walk&&(n.moving||!o.idle),im=o&&(w?o.walk:n.playing&&o.play||o.idle),s=NOVA_SCALE;
  n.unseen=!im&&!ART[n.img];if(n.unseen)return;
  cx.fillStyle='rgba(24,24,27,.35)';cx.beginPath();cx.ellipse(n.x,n.y,M?M.wide*.34:16,6,0,0,7);cx.fill();
  if(im){const f=w?n.moving?Math.floor(n.ph*M.walkFrames)%M.walkFrames:0:Math.floor(n.idleT*M.fps)%M.idleFrames,r=w?rowForSector(n.sector):FOLK_IDLE_ROW[n.sector]??0;
    blitCell(im,f,r,w?8:5,M.W,M.H,n.x-M.px*s,n.y-M.py*s,M.W*s,M.H*s);return}
  const a=ART[n.img];if(a){const h=n.h,w=h*a.width/a.height;cx.drawImage(a,n.x-w/2,n.y-h,w,h)}}   // the painted cut-out, until the sprites have loaded
