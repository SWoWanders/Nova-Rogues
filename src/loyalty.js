/* ---------------- crew loyalty ----------------
   Each crew member has a loyalty from 0 to 100. Choices Nova makes move it, each kind once a day.
   The one thing that wears it down by itself is a mess left lying (SWoWanders, 2026-12-28): see CHORE in gimbal.js.
   At LOYAL_WARN they ask for a word. At 0 they leave (decided 2026-12-18), but never before that talk has happened.
   Leaving: S.<id>.st becomes 'left', which switches off everything their being aboard gives. They wait in their home city, and one task wins them back. */
const LOYAL_START=60,LOYAL_WARN=25,LOYAL_CALM=40,LOYAL_GIFT=90,LOYAL_BACK=55,HURT_HULL=45;
const newLoyal=()=>({v:LOYAL_START,w:false,go:false,ask:false,gift:false,clue:'',log:[],on:{}});
function addV12(o){o.loyal={late:0,p:Object.fromEntries(['jon','benny','will','zev','maren'].map(k=>[k,newLoyal()]))};o.schema=12;return o}
const badLoyal=l=>!l||!Number.isFinite(l.late)||!l.p||Object.keys(CREW).some(k=>{const p=l.p[k];return !p||!Number.isFinite(p.v)||p.v<0||p.v>100||typeof p.clue!=='string'||!p.on||typeof p.on!=='object'||!Array.isArray(p.log)||p.log.some(e=>!Array.isArray(e)||!Number.isFinite(e[0])||!CREW[k].care[e[1]])});
// what happened, as the notice on screen names it
const FEEL={fed:'Gift delivered',built:'A job finished',turned:'Needed goods kept aboard',crash:'Crash landing',hurt:'Landed badly damaged',late:'Worn part left in',mend:'Worn part replaced',hull:'Hull repaired',ran:'Ran from the Tithe',paid:'Paid the Tithe',fooled:'Fooled the Tithe',find:"Will's find opened",song:'Zev played',dice:'Bet at the tavern',freed:'Somebody woke up',free:'A town set free',tidy:'A clean ship',dishes:'Dirty dishes everywhere',laundry:'A mountain of laundry',dirt:'Dirt on the decks',beds:'Nobody made the bunks'};
const CREW={
  jon:{name:'Big Jon',home:'hollow',face:JON_FACE,ok:'steady',glad:'laugh',sad:'stern',npc:()=>jonNPC(),say:JON_SAY,post:()=>jonPost(),takes:'food',
    likes:'Feeding people and finishing what was started.',minds:'Leaving people short, and paying the Tithe.',job:()=>`Room for ${JON_CARGO} more cargo`,
    care:{fed:[5,'We brought people what they needed.'],built:[9,'We finished the job.'],freed:[5,'We brought somebody home.'],free:[12,'A whole town, Nova. A whole town.'],turned:[-8,'We flew off with what they needed still in the hold.'],crash:[-8,'We hit the ground.'],paid:[-3,'We paid the people who tax bread.'],mend:[2,'The ship was looked after.'],tidy:[2,'The hold is swept. I walked round it twice.'],dirt:[-2,'I stood in something. It was the floor.'],dishes:[-1,'My mug is under there somewhere.']},
    warn:'"Nova. Sit down a minute." The chair complains. He does not. "I carry things. That is fine. Lately I am carrying a bad feeling, and I cannot find where to put it down."',
    heard:'He nods for a long time. "Good. That is lighter already."',stand:'"Then you stand by it." He picks up a crate that did not need moving. "I will stand over here for a bit."',
    bye:'His bag is packed. It is still a very small bag. "I am not angry. If I were angry, you would need a new door." He puts a hand on the ramp, gently. "Look after her. Lift with your legs."',
    low:'"The crates are square. That is all I have to say about the crates."',
    left:['Crates here are heavier. Nobody complains, though.','I heard your engine from two streets away. It still coughs.'],
    back:'"You came a long way to stand there and look sorry." He almost smiles. "The dock families lost a shipment to the Tithe this week. Bring them six Food. Do not tell them who sent it. That is the part I want to see."',
    task:'Bring Big Jon 6 Food for the dock families.',need:{food:6},wait:'"Six Food. I can wait. I am good at standing."',
    won:'He carries all six crates in one trip, sets them outside a door, knocks, and walks away quite fast for a man his size. "There. Now we are both sneaking about doing good. Which bunk is mine?"',
    thanks:'"My mother sent a parcel. I told her about you." He holds out a loaf the size of a boot. "She says you are too thin. She has not met you. She says it anyway."',gift:'food'},
  benny:{name:'Brother Benny',home:'cinder',face:BENNY_FACE,ok:'gentle',glad:'laugh',sad:'frown',npc:()=>bennyNPC(),say:BENNY_SAY,post:()=>padPost(-1),takes:'food',
    likes:'Full kitchens, full people, and repairs.',minds:'Food that sits in a hold, and landings that spill the soup.',job:()=>'Mends bruises and hull, makes spare parts',
    care:{fed:[6,'Somebody ate because of us.'],built:[9,'Another kitchen is running.'],freed:[5,'Thirty years without soup. We fixed that.'],free:[12,'They sang at supper. I had seconds.'],turned:[-8,'We left a kitchen short with the goods in our hold.'],crash:[-9,'The landing put lunch on the ceiling.'],hurt:[-3,'I cooked around a hole in the wall.'],mend:[3,'The new part went in.'],hull:[2,'The draught is gone.'],tidy:[3,'Somebody washed my pots. Properly.'],dishes:[-3,'I cannot cook in a kitchen I cannot find.'],dirt:[-1,'There was grit in the soup. It was not pepper.']},
    warn:'He sets a bowl in front of Nova and does not say what is in it. That has never happened before. "I need a word, and I would like you to be chewing, so I can finish."',
    heard:'"That is all I wanted. And for you to finish the carrots." He takes the bowl back. It is empty. He checks twice.',stand:'"Hm." He puts the lid on the pot. It is a very final sort of lid.',
    bye:'The galley is spotless. That is how Nova knows. "She sulks if you light her from the left," says Benny, handing over the stove key. "I am going where people tell me they are hungry, and somebody listens."',
    low:'"Soup is on. It is a quiet soup today."',
    left:['The girl with the gloves runs the boiler better than I did. It is very annoying.','I made too much. I still cook for a ship.'],
    back:'"You look thin. Do not tell me you are fine, I can see your elbows." He clears a space on the bench. "Bring me four Food and we cook it here, tonight, for Soot Row. You peel. While you peel, you talk. That is how sorry works."',
    task:'Bring Brother Benny 4 Food and cook for Soot Row with him.',need:{food:4},wait:'"Four Food. And wash your hands. I will know."',
    won:'Nova peels for two hours. Soot Row eats for three. By the end Benny is telling the ladder story again, and Jon owes him two ladders. "Your peeling is a disgrace," he says. "Somebody had better come along and supervise."',
    thanks:'"I have been hiding something in the flour bin." It is a tin of proper medicine, wrapped in a clean cloth. "For a bad day. You have had fewer of those lately. I noticed."',gift:'medicine'},
  will:{name:'Will',home:'vesper',face:WILL_FACE,ok:'grin',glad:'grin',sad:'sheepish',npc:()=>willNPC(),say:WILL_SAY,post:()=>willPost(),takes:'medicine',
    likes:'Fooling troopers, running for it, and getting finds opened.',minds:'Paying the Tithe when there was a way out.',job:()=>'Maps each city and finds one crate',
    care:{find:[5,'My find got opened.'],fooled:[5,'You talked a trooper into going the wrong way.'],laundry:[-2,'I hid in the laundry. I got lost.'],beds:[-1,'Somebody took my pillow. I think it was the pile.'],ran:[4,'We ran for it. In the correct direction.'],paid:[-7,'We paid them. We had legs, and we paid them.'],crash:[-8,'I scouted that landing. We did not use it.'],built:[2,'The kitchen lights came on.'],freed:[3,'Best lock we ever opened.'],free:[12,'They left by the front door. I checked.']},
    warn:'Will is sitting on top of the cargo door, which is locked from the other side. "So. Funny thing. I was looking at the exits. I always look at the exits. But this time I started counting the steps to the nearest one."',
    heard:'"Okay. Good. It was nine steps, by the way." A pause. "Eleven, if I stopped for a ladle."',stand:'"Right. No, fair. Your ship." Will goes back to looking at the exits.',
    bye:'There is a neat chalk arrow on the ramp, pointing away. Will is standing on the end of it. "I wanted to sneak off, but I am too good at it. You would have worried." The bag clinks. It is mostly ladles.',
    low:'"I marked the map. I also marked it for me. In case."',
    left:['I am not waiting for anybody. I am leaning.','This lock again. We have an understanding.'],
    back:'"You found me. I was hiding properly this time, so, well done." Will nods at the old locker. "They have locked it again. New pins. You open it, and I do not say a word to help. I want to know if you were listening the first time."',
    task:"Open the kitchen's locker in Vesper City again.",game:'Pick the lock',play:()=>pinGame(),wait:'"Still five pins. Still beating people."',
    won:'The door swings open. Behind the grow lamps sits a small packed bag. "That is mine," says Will. "I put it in there on Tuesday. I was hoping somebody would come and let it out."',
    thanks:'"I did not steal this." Will puts a crate down and thinks about it. "No, I really did not. I bought it. With money. I wanted to see what it was like. It is slow."',gift:'parts'},
  zev:{name:'Zev',home:'halfway',face:ZEV_FACE,ok:'smile',glad:'smile',sad:'sly',npc:()=>zevNPC(),say:ZEV_SAY,post:()=>zevPost(),takes:'fuel',
    likes:'Being asked to play, a good trick, and a bad bet.',minds:'Paying the Tithe, and crashing before the last verse.',job:()=>'Three songs that each do something once a day',
    care:{song:[5,'You asked for a song.'],fooled:[4,'That trooper believed every word. Beautiful.'],laundry:[-3,'My good jacket is at the bottom of that.'],beds:[-2,'I cannot write on a floor full of quilts.'],ran:[3,'We ran, and I had music for it.'],dice:[2,'You bet on a bad roll with a straight face.'],built:[4,'There was a party. I was the party.'],freed:[3,'New audience. Very well rested.'],free:[12,'I have a song about it already. It is long.'],paid:[-5,'We paid the critics.'],crash:[-8,'We landed on the second verse.']},
    warn:'Zev is tuning, which would be normal, except that he is not making any noise. "I wrote a song about this ship. Funny song. Lately I keep rewriting the ending, and it keeps getting less funny."',
    heard:'He plays one chord. It is a warm one. "There. That is the ending I wanted. Do not make me write the other."',stand:'"Strong exit line," says Zev. "Pity about the audience."',
    bye:'"I do a farewell tour every year," says Zev. "This one has no other dates on it." He bows to Gimbal, who bows back and gets stuck. "Come and hear me sometime. I will be the one who is loud."',
    low:'"I am between songs. It is a long between."',
    left:['The clerk and I are getting along. It is terrible for my work.','I wrote a sad one. Everybody danced. Nobody listens.'],
    back:'"Do not say sorry. It does not scan." He slides the old fuel can over with one boot. "Two people is an ensemble. Play it with me again, the whole way through, and I will know what you mean."',
    task:'Play the duet with Zev again on Halfway Station.',game:'Play the duet',play:()=>beatGame(),wait:'"The can is where you left it. I have been introducing it to people."',
    won:'The last note hangs there, and Zev lets it. "You were late on the ninth beat," he says at last. "You were late the first time, too. I would have been worried if you had fixed it." The clerk, very quietly, stamps something.',
    thanks:'"They paid me," says Zev, holding a crate at arm\'s length. "Actual payment. For music. I do not know what to do with it. You had better have it. I would only trade it for strings."',gift:'fuel'},
  maren:{name:'Lady Maren',home:'rime',face:MAREN_FACE,ok:'thinking',glad:'confident',sad:'exasperated',npc:()=>marenNPC(),say:MAREN_SAY,post:()=>marenPost(),takes:'parts',
    likes:'A ship that is looked after, and a clever lie on the radio.',minds:'Crashes, damage, worn parts left in, and gambling.',job:()=>'Flight lanes, longer-lasting parts, better bluffs',
    care:{mend:[8,'You replaced the worn part.'],hull:[4,'You had the hull seen to.'],tidy:[2,'I can read the dials again.'],dirt:[-3,'Dust gets into bearings. And into me.'],laundry:[-1,'There is a sock on my toolbox. It is not my sock.'],freed:[4,'The pod seals held. So did you.'],free:[12,'I took a page out of my list.'],fooled:[4,'That was a very tidy lie.'],late:[-5,'That worn part is still in there. I can hear it.'],hurt:[-5,'We landed with more holes than hull.'],crash:[-14,'You hit a planet. They are not small.'],ran:[-4,'You ran the engine past the red line.'],dice:[-2,'You bet money we need for bolts.']},
    warn:'"I keep a list of what is wrong with this ship." Maren turns the page around so Nova can read it. Under Engine, Hull and Scanner there is a new heading. It says Captain. "It has three sections."',
    heard:'She draws a line through one section. "I am leaving the other two. They are about your handwriting."',stand:'"Noted," says Maren, and she writes it down, and underlines it.',
    bye:'The wrench is on the console, which means she has already packed the other eleven. "I have left labels on everything. Red means do not. Blue means really do not." She stops at the hatch. "She is a good ship. Please fly her like one."',
    low:'"I have no comment about the engine. I wrote it down instead."',
    left:['The beacon has not moved. It is very restful.','I can hear your ship from here. Third beat. Still.'],
    back:'"You flew her here. I listened to the landing." Her arms are folded. "I do not want flowers. I want to look at that ship and find nothing to say. Hull at 95 or better, nothing worn out. Then ask me again."',
    task:'Show Lady Maren the ship with the hull at 95% or better and nothing worn out.',ready:()=>S.hull>=95&&!S.wear.sys,shows:'Show her the ship',wait:'"I can see it from here, you know. The dents wave at me."',
    won:'She walks the whole hull, twice, with a torch. She opens her mouth. She closes it. "The paint," she says finally, "is a little uneven by the ramp." She is already carrying her tools aboard.',
    thanks:'"I went through my list last night." Maren holds it up. It is one page. It used to have sections. "I had some parts put by for the rest of it. You had better have them. I will only start fixing things that work."',gift:'parts'}};
const crewOn=k=>S[k].st==='crew',crewGone=k=>S[k].st==='left',MOOD=v=>v>=85?'Would follow you anywhere':v>=65?'Happy aboard':v>=LOYAL_CALM?'Settled':v>LOYAL_WARN?'Uneasy':v>0?'Thinking of leaving':'Leaving';
/* Something happened that the crew has feelings about. Each kind counts once a day. */
function feel(what){if(!S||!S.loyal)return;const hit=[];
  for(const k in CREW){const c=CREW[k].care[what],p=S.loyal.p[k];if(!c||!crewOn(k)||p.go||p.on[what]===S.day)continue;
    p.on[what]=S.day;const was=p.v;p.v=clamp(p.v+c[0],0,100);
    if(p.v<=0){if(p.w)p.go=true;else p.v=1}   // nobody leaves before they have asked for a word
    if(p.v>=LOYAL_CALM)p.w=false;p.log.unshift([S.day,what]);p.log.length=Math.min(p.log.length,6);if(p.v!==was||p.go)hit.push([k,c[0]])}
  if(hit.length)feelShow(what,hit)}
function feelShow(what,hit){const d=document.createElement('div');d.className='fl';
  d.innerHTML=`<b>${FEEL[what]}</b>${hit.map(([k,n])=>`<span class="${n>0?'up':'dn'}"><img src="${CREW[k].face[n>0?CREW[k].glad:CREW[k].sad]}" alt="${CREW[k].name}" width="28" height="28">${n>0?'▲':'▼'}<i class="vh">${n>0?'pleased':'not pleased'}</i></span>`).join('')}`;
  const w=$('feel');w.appendChild(d);while(w.children.length>3)w.firstChild.remove();setTimeout(()=>d.remove(),4200)}
// landing: called before the new day starts, while S.loc is still the world we left
function landFeel(){const l=S.loyal,m=S.loc==='hollow'?{need:PHASES[S.colony.phase].need,given:S.colony.given}:LOCAL[S.loc]&&!S.local[S.loc].done?{need:LOCAL[S.loc].need,given:S.local[S.loc].given}:null;
  if(m&&m.need&&Object.entries(m.need).some(([g,n])=>g!=='fuel'&&m.given[g]<n&&S.cargo[g]>=3))feel('turned');
  if(S.hull<HURT_HULL&&!Object.values(l.p).some(p=>p.on.crash===S.day))feel('hurt');
  if(S.wear.sys){if(++l.late>=3)feel('late')}else l.late=0}
const grump=k=>S.loyal.p[k].v<LOYAL_CALM?CREW[k].low:null;
function crewPage(k,face,text,opts,note=''){const c=CREW[k];$('toast').classList.remove('on');$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">${c.name}</h2><div class="gim"><img src="${c.face[face]}" width="92" height="92" alt="${c.name}"><div class="bubble">${text}</div></div>${note?`<p>${note}</p>`:''}<div class="row">${opts.map((o,i)=>`<button data-j="${i}" ${i?'':'class="pri"'} ${o[2]?'disabled':''}>${o[0]}</button>`).join('')}</div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const f=opts[+b.dataset.j][1];f?f():closeModal()})}
/* A word with the captain, a farewell or a thank-you waits for a quiet moment in a city, one at a time. */
let loyalT=0;
function loyalTick(dt){if(scene!=='city'||modalOpen()||(wig&&wig.live)||TRP.some(m=>m.st==='chase')||MUG.some(m=>m.st==='chase'||m.st==='notice')){loyalT=1.6;return}
  if((loyalT-=dt)>0)return;loyalT=1.6;
  for(const k in CREW){const p=S.loyal.p[k];if(!crewOn(k))continue;if(p.go)return crewLeave(k);if(p.v<=LOYAL_WARN&&!p.w)return crewWarn(k);if(p.v>=LOYAL_GIFT&&!p.gift&&cargoUsed()<cargoMax())return crewThanks(k)}}
const sore=k=>[...new Set(S.loyal.p[k].log.map(e=>e[1]).filter(w=>CREW[k].care[w][0]<0))].slice(0,2).map(w=>CREW[k].care[w][1]).join(' ');
function crewWarn(k){const c=CREW[k],p=S.loyal.p[k],why=sore(k);p.w=true;sfx('alarm');save(true);
  const said=(t,n)=>()=>{p.v=clamp(p.v+n,0,100);save(true);crewPage(k,n?c.ok:c.sad,t,[[n?'Thank you for telling me':'So be it',null]],`${c.name} likes: ${c.likes}<br>Minds: ${c.minds}`)};
  crewPage(k,c.sad,c.warn+(why?` A pause. "${why}"`:''),[['You are right. I will do better',said(c.heard,10)],['I stand by what I did',said(c.stand,0)]],`<b>${c.name} is thinking of leaving.</b> If loyalty reaches zero, they go.`)}
// the most useful thing they know: a worn part, then a cloak part, then a good price
function farewellClue(k){if(S.wear.sys&&!S.wear.found){S.cloak.seen=true;return spareLine()}
  const q=Object.entries(CLOAK_AT).filter(([,a])=>!S.cloak.found.includes(a.part));if(q.length&&!S.cloak.built){const [w,a]=q[S.day%q.length];S.cloak.seen=true;return `There is a cloak part on ${MARKETS[w].short}. ${a.more||a.hint}`}
  let b=null;for(const m in MARKETS)for(const g of GOODS){const v=sellPrice(m,g.id)/Math.min(...Object.keys(MARKETS).map(x=>buyPrice(x,g.id)));if(!b||v>b.v)b={v,m,g}}
  return `${MARKETS[b.m].short} was paying ${sellPrice(b.m,b.g.id)} credits for ${b.g.name} on day ${S.day}.`}
const haul=t=>GOODS.filter(g=>t[g.id]).map(g=>`${t[g.id]} ${g.name}`).join(' and ');
function takeFrom(n,first){const t={};while(n-->0&&GOODS.some(g=>S.cargo[g.id]>0)){const g=S.cargo[first]>0?first:GOODS.map(g=>g.id).sort((a,b)=>S.cargo[b]-S.cargo[a])[0];S.cargo[g]--;t[g]=(t[g]||0)+1}return haul(t)}
function crewLeave(k){const c=CREW[k],p=S.loyal.p[k],n=c.npc();p.go=false;p.v=0;p.ask=false;p.clue=farewellClue(k);
  const share=takeFrom(Math.min(4,Math.ceil(cargoUsed()/5)),c.takes);S[k].st='left';if('with' in S[k])S[k].with=false;S.crew=S.crew.filter(x=>x!==c.name);
  const spare=takeFrom(Math.max(0,cargoUsed()-cargoMax()),'food');if(k==='will')S.will.find=null;if(n)n.forS=null;hudKey='';sfx('lose');save(true);
  crewPage(k,c.sad,c.bye,[['Go well',null]],`<b>${c.name} has left the crew${share?`, with a share of the hold: ${share}`:''}.</b>${spare?` With nobody to pack it, ${spare} no longer fits. It goes to the people on the dock.`:''}<br>A note is taped to the console: <b>${esc(p.clue)}</b><br>You can find ${c.name} on ${MARKETS[c.home].short}. It may not be too late.`)}
/* ---- winning somebody back ---- */
function goneTalk(k){const c=CREW[k],p=S.loyal.p[k];
  const can=c.need?Object.entries(c.need).every(([g,n])=>S.cargo[g]>=n):c.ready?c.ready():true,go=c.need?`Here ${Object.values(c.need)[0]===1?'it is':`are ${haul(c.need)}`}`:c.game||c.shows;
  const does=()=>{if(c.play)return c.play();if(c.need)for(const g in c.need)S.cargo[g]-=c.need[g];wonBack(k)};
  const first=!p.ask;p.ask=true;save(true);crewPage(k,first?c.sad:c.ok,first?c.back:c.wait,[...(can?[[go,does]]:[]),[can?'Not right now':'I will be back',null]],c.task+(c.need&&!can?` The hold has ${S.cargo.food} Food.`:c.ready&&!can?` Hull ${S.hull}%${S.wear.sys?`, and the ${BAYS[S.wear.sys].name} has a worn part`:''}.`:''))}
function wonBack(k){const c=CREW[k],p=S.loyal.p[k];if(!crewGone(k))return;Object.assign(p,{v:LOYAL_BACK,w:false,go:false,ask:false,clue:'',log:[]});S[k].st='crew';if('with' in S[k])S[k].with=true;if(!S.crew.includes(c.name))S.crew.push(c.name);if(k==='will')newFind();
  const n=c.npc();if(n){n.say=c.say.crew;n.i=0;n.t=0;n.st='stand';n.path=null;n.trail=[];n.hello=CUR+S.day;if(!('with' in S[k])){const q=c.post();n.hx=q.x;n.hy=q.y;n.speed=105;n.path=findPath(n.x,n.y,q.x,q.y);if(n.path&&n.path.length)n.st='walk'}}
  hudKey='';sfx('discover');save(true);crewPage(k,c.glad,c.won,[[`Welcome home, ${c.name}`,null]],`${c.name} is back aboard the Merry Lark.`)}
function crewThanks(k){const c=CREW[k],p=S.loyal.p[k],n=Math.min(3,cargoRoom());p.gift=true;S.cargo[c.gift]+=n;hudKey='';sfx('reward');save(true);
  crewPage(k,c.glad,c.thanks,[['Thank you',null]],`+${n} ${GOODS.find(g=>g.id===c.gift).name}. ${c.name} would follow you anywhere.`)}
const loyalTodo=()=>{const k=Object.keys(CREW).find(k=>crewGone(k)&&(CREW[k].home===S.loc||S.loyal.p[k].ask));return k?` ${S.loyal.p[k].ask?CREW[k].task:`${CREW[k].name} is here, and might come back.`}`:''};
/* ---- the crew page ---- */
function openCrew(){const ks=Object.keys(CREW).filter(k=>crewOn(k)||crewGone(k)),rest=S.crew.filter(n=>!Object.values(CREW).some(c=>c.name===n));
  const card=k=>{const c=CREW[k],p=S.loyal.p[k];if(crewGone(k))return `<div class="cw gone"><img src="${c.face[c.sad]}" width="64" height="64" alt=""><div><b>${c.name}</b><span>Left the crew. Now on ${MARKETS[c.home].short}.</span></div><p>${p.ask?c.task:'Go and talk. It may not be too late.'}</p>${p.clue?`<p class="small">Left you a note: ${esc(p.clue)}</p>`:''}</div>`;
    const m=p.v<=LOYAL_WARN?'low':p.v<LOYAL_CALM?'mid':'';return `<div class="cw ${m}"><img src="${c.face[p.v<LOYAL_CALM?c.sad:p.v>=65?c.glad:c.ok]}" width="64" height="64" alt=""><div><b>${c.name}</b><span>${MOOD(p.v)}</span><div class="bar" role="meter" aria-label="${c.name}, loyalty" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.v}"><i style="width:${p.v}%"></i></div></div>
    <p>${c.job()}.</p><p><b>Likes:</b> ${c.likes}<br><b>Minds:</b> ${c.minds}</p>${p.log.length?`<ul>${p.log.slice(0,3).map(([d,w])=>`<li class="${c.care[w][0]>0?'up':'dn'}">${c.care[w][0]>0?'▲':'▼'} Day ${d}: ${c.care[w][1]}</li>`).join('')}</ul>`:''}</div>`};
  openModal(`<h2 class="h">The crew</h2>${ks.length?`<div class="cws">${ks.map(card).join('')}</div>`:'<p>Just Nova and Gimbal, so far. Gimbal says it is very peaceful, and that he hates it.</p>'}${rest.length?`<p class="small">Also aboard: ${rest.map(esc).join(', ')}</p>`:''}
  ${ks.length?'<p class="small">Only your choices change how they feel, and each kind counts once a day. Anybody close to leaving will ask for a word first.</p>':''}<div class="row"><button class="pri" data-close>Close</button></div>`,{close:()=>{if(scene==='brass'||openCrew.lark){openCrew.lark=false;openLark()}}})}
