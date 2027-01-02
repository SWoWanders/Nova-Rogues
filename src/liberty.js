/* ---------------- Phase 3: the charter, the Stasis Pods and the liberation of Hollow Rock ----------------
   Six people signed Hollow Rock's charter. The Authority froze five of them and sold the pods for scrap; Mother Ansel, the sixth, hid.
   Five of the six awake make the charter good again, so Nova needs four of the five pods.
   S.lib.st: 'none' -> 'pods' (Ansel has told Nova) -> 'gather' (Warden Kess has come: bring the signers past the patrols) -> 'free'.
   S.lib.pod[city]: 0 still out there, 1 aboard (POD_ROOM cargo each), 2 awake on Hollow Rock.
   S.lib.fol: signers walking behind Nova. S.lib.in: signers safe at the Food Cupboard. */
const LIB_FACE=__LIB_FACE__,LIB_ART=__LIB_ART__;
const POD_ROOM=3,POD_NEED=4,LIB_TROOPS=3,LIB_SAFE=135;
function addV13(o){o.lib={st:'none',pod:{moss:0,rime:0,cinder:0,vesper:0,halfway:0},fol:[],in:[],lost:0,end:null,day:0,fuel:0};o.schema=13;return o}
const badLib=l=>!l||!['none','pods','gather','free'].includes(l.st)||!l.pod||Object.keys(SIGN).some(k=>![0,1,2].includes(l.pod[k]))||![l.fol,l.in].every(a=>Array.isArray(a)&&a.every(k=>SIGN[k]))||![null,'hero','heat','even'].includes(l.end)||![l.lost,l.day,l.fuel].every(Number.isFinite);
/* One signer to a city. at: where the pod stands. home: where they are found on Hollow Rock. ways: how to get the pod; each has at most one catch.
   plate: what is written on the pod, which is the clue for waking them. fact: what they tell Nova, which is the answer to one of Kess's claims. */
const SIGN={
  moss:{who:'baker',town:'I am teaching the ovens some manners.',name:'The Baker',at:[850,2596],home:[2190,1150],lead:'Mosswater. Sold to a kitchen as "bench, cold, one".',spot:'Look at the cold bench',
    title:'The best bench in Mosswater',scene:'It is lying on its side, down the path from the River Kitchen, with a cushion on it. Three people are sitting along it, looking very comfortable. "In summer there is a queue," says the cook. "What do you mean, somebody is in it?"',
    ways:[{t:'Swap it for 2 Parts, so they can build a cooler',parts:2,say:'The cook has the cooler half built before the pod is on the trolley. "Tell whoever it is that they were a very good bench."'},
      {t:'Just take it. There is a person in there',folk:-6,say:'Nobody stops Nova. Nobody helps, either. Somebody picks up the cushion and holds it.'}],
    crew:{k:'benny',t:'Let Brother Benny talk to the cook',say:'Benny comes back an hour later with the pod, two recipes and a jar of something green. "Lovely people. They cried. I may have made it sound sadder than it is."'},
    plate:'BAKER. UP AT FOUR EVERY MORNING.',wake:['Hold a warm loaf by the glass','Play the pod some loud music','Read out the price of flour'],
    miss:['The frost shakes a little. He seems to be counting the beats, and finding them wrong.','One eyebrow moves. It is not a good price.'],
    up:'His nose wakes first. Then the rest of him follows it out of the pod. "Too dark on the bottom," says the Baker, and he eats the whole thing. He looks at Mother Ansel for a long time. "Little Ansel. You have got old." "You were always old," she says. "I caught up."',
    fact:'"They will offer to buy you. They tried it with us. A free pardon each, if we gave up one name. I told them: we sell bread here. We do not sell people."',
    claim:'"Hand me these five, and your debts are gone, Nova. Your file, too. Nobody would ever know."',good:'We sell bread here. We do not sell people',bad:['How many debts, exactly?','You would have to ask my robot'],
    gather:'"Four in the morning and nobody else is up? Good. I will bring rolls."',follow:'I am right behind you. I smell a trooper. Wool, and disappointment.',safe:'Whose oven is this? It is all wrong. I love it.',free:['Rolls at four. Do not be late. Do not be early, either.','Thirty years asleep, and I still woke up before the rest of them.']},
  rime:{who:'well_digger',town:'Walking to my well and back. Nobody is allowed to open it. Yet.',name:'The Well Digger',at:[770,2636],home:[520,1600],lead:'Rimefall. Sold to a cold store, "for shelving".',spot:'Look at the frozen shelf',
    title:'Frozen to the floor',scene:'It stands outside the Cold Store with boxes of fish on top. The ice has grown up round its feet and shaken hands with the ground. "Take it if you can move it," says the storekeeper. "We gave up in the spring."',
    ways:[{t:'Melt it loose with 2 Fuel',fuel:2,say:'The ice lets go with a noise like a sigh. The storekeeper moves the fish without a word, one box at a time.'},
      {t:'Dig it out by hand',bruise:true,say:'It takes three hours and most of the skin on both hands. Inside the glass, the moustache looks impressed. Nova is bruised.'}],
    crew:{k:'jon',t:'Ask Big Jon to lift it',say:'Jon bends his knees. He argues with his face. The pod comes up, with a good piece of Rimefall still attached. "That will melt," he says.'},
    plate:'WELL DIGGER. FOUND WATER AT 212 FEET, WHERE THERE WAS NONE.',wake:['Shout into the hoses','Drip water by the glass, slowly','Tickle the moustache'],
    miss:['The moustache folds its arms. Nova did not know a moustache could do that.','It does nothing for him. It was quite nice for the moustache.'],
    up:'Drip. Drip. One eye opens. "Two hundred and twelve feet," says the Well Digger, in a voice like a bucket coming up. "I told them there was water down there. Nobody believed me until their feet were wet." He shakes hands with Mother Ansel, then with the pod, then with Nova.',
    fact:'"They sealed my well the week they took us. Sealed it, stamped it, wrote it down. So nobody has drawn one drop on their books since. Remember that when they want paying for it."',
    claim:'"There is the matter of the well. Thirty years of water, untaxed. The bill is larger than the town."',good:'You sealed that well yourselves. It is on your own books',bad:['We only drink soup','Can we pay it in water?'],
    gather:'"Lead on. I will walk behind, so nobody trips over me."',follow:'I walk quietly. It is the boots that talk.',safe:'Good floor, this. You could dig here. I will not. But you could.',free:['Took the seal off. Sweetest thing you ever heard, water with nobody\'s name on it.','I dug one hole in my life worth talking about. I talk about it.']},
  cinder:{who:'lamplighter',town:'Eleven lamps out on this street. Not for long.',name:'The Lamplighter',at:[1416,1642],home:[1930,1730],lead:'Cindergate. Sold to a tavern, to keep the drinks cold.',spot:'Look at the drinks cooler',
    title:'The coldest drinks in Cindergate',scene:'The pod is behind the Tavern\'s back door with forty bottles stacked against the glass. "Best cooler I ever had," says the landlord. "It hums at night. I thought that was the motor." It has no motor.',
    ways:[{t:'Buy it for 35 credits',cr:35,say:'The landlord counts the coins twice and then gives five of them back. "For whoever it is. Buy them something warm."',back:5},
      {t:'Tell the whole bar who is in it',heat:8,say:'There is a silence. Then the whole night shift carries the pod to the landing field, singing. It is very kind of them, and very loud. Heat +8.'}],
    crew:{k:'maren',t:'Let Maren build a better cooler',say:'Maren takes one look, borrows a fan and a bucket, and is done in nine minutes. "It is colder than the old one, and there is nobody in it," she says. "Both of those are improvements."'},
    plate:'LAMPLIGHTER. NOT AFRAID OF ANYTHING. LEAVE A LIGHT ON.',wake:['Tell him everything is fine','Knock three times','Light a lamp and hold it close'],
    miss:['He frowns in his sleep. People only say that when it is not.','Something in the pod knocks back, once. That is all.'],
    up:'The little flame shows twice, once in the lamp and once in each of his eyes. "Oh," says the Lamplighter. "You left one on." He is still as tall and as young as the day they shut the lid. Mother Ansel has to sit down. "We used to go dancing," she tells Nova. "I will explain it to him later."',
    fact:'"I read the charter aloud, that night, because I had the lamp. I know the last line by heart. It does not run out while the people who signed it are asleep. It waits."',
    claim:'"That paper ran out decades ago. Nobody renewed it. The law is quite clear."',good:'Read the last line. It waits for the people who signed it',bad:['Paper keeps very well out here','It is only one decade, if you round down'],
    gather:'"I know every dark street in this town. I used to be the reason they were not dark."',follow:'Mind the step. There used to be a step. Mind where it was.',safe:'One lamp in the window. There. Now it is a house.',free:['I do the whole town by nine. People keep coming out to watch.','Ansel is teaching me the new dances. She calls them the new dances.']},
  vesper:{who:'bell_ringer',town:'THEY PAINTED THE BELL TOWER. IT LOOKS NICE. WHERE IS THE ROPE?',name:'The Bell Ringer',at:[1880,616],home:[1890,2590],lead:'Vesper City. Sold to a collector, as art.',spot:'Look at the sculpture',
    title:'"Cold Comfort", artist unknown',scene:'It has a rope round it, a small light under it, and a card. A person in a silver scarf is explaining it to another person in a silver scarf. "You feel that she is about to say something," says the scarf. "But she never does. Seventy credits."',
    ways:[{t:'Buy the sculpture for 70 credits',cr:70,say:'They wrap it in tissue. All of it. It takes an hour. "You have a wonderful eye," says the scarf.'},
      {t:'Carry it out, dressed for the job',guise:['docker','clerk'],say:'Nova frowns at a piece of paper, sighs, and says "Sign here." The scarf signs. It is remarkable what a person will sign.'},
      {t:'Pick it up and run',heat:15,say:'It is not a subtle plan. The applause is unexpected. "He is part of the piece!" cries the scarf, for almost a full minute. Heat +15.'}],
    crew:{k:'zev',t:'Ask Zev to give it a farewell concert',say:'Zev plays the sculpture a slow goodbye. Both scarves weep. By the last note they are begging Nova to take it, because it can never be this good again.'},
    plate:'BELL RINGER. DO NOT SHOUT. SHE CANNOT HEAR YOU, AND SHE WILL SHOUT BACK.',wake:['Shout her name','Tap a slow beat on the pod, so she can feel it','Ring a small bell'],
    miss:['Nothing. The plate did say.','Not a flicker. She has rung bells bigger than this Cupboard. This one is a spoon with ideas.'],
    up:'Tap. Tap. Her fingers find the beat on the inside of the glass. "WHO STOPPED THE BELL?" says the Bell Ringer. Dust comes down from the ceiling. She picks up Mother Ansel in both arms, looks at her, and puts her down very gently. "LITTLE ANSEL," she whispers. They hear it at the Starport.',
    fact:'"IT IS NOT A SIGNING WITHOUT A WITNESS. SAYS SO IN THE LAW. THEIR LAW. THREE STROKES OF THE BELL, AND EVERYBODY WHO HEARS IT HAS SEEN IT."',
    claim:'"Five signatures, and no witness. I see a room full of people with an opinion."',good:'Ring the bell. Everybody who hears it is a witness',bad:['The onions saw everything','I could close my eyes and be a different person'],
    gather:'"QUIETLY? I CAN DO QUIETLY."',follow:'THIS IS ME BEING QUIET.',safe:'NICE CUPBOARD. GOOD ECHO.',free:['NOON, SIX AND MIDNIGHT. AND WHENEVER I FEEL LIKE IT.','THE CHILDREN HAVE ASKED ME TO DO IT AGAIN. SO I DO IT AGAIN.']},
  halfway:{who:'surveyor',town:'That doorstep is crooked. I am not supposed to touch it. Yet.',name:'The Surveyor',at:[540,2066],home:[2440,640],lead:'Halfway Station. Never sold. Lost in the post.',spot:'Ask at lost property',
    title:'Lost property',scene:'The pod is on a shelf between an umbrella and a very large tooth. "I can only release an item to a person who can describe it," says the clerk. "In full. On the form. People will say anything to get a tooth."',
    ways:[{t:'"One surveyor. Asleep. Glasses."',say:'The clerk looks at the pod. The clerk looks at the form. "It does say glasses," says the clerk, and stamps it so hard that the umbrella falls over.'},
      {t:'"A sort of large bottle?"',wrong:true},{t:'"It is a gift for my aunt"',wrong:true}],
    crew:{k:'will',t:'Ask Will',say:'"Ask me what?" says Will, who is already outside, leaning on the pod. "Oh, this. It was just standing there. On a shelf. In a cupboard. Behind two locks."'},
    plate:'SURVEYOR. TAKEN HALF WAY THROUGH A MEASUREMENT.',wake:['Say Hollow Rock is nine miles round','Wind a clock beside the pod','Unroll a map, noisily'],
    miss:['The eyelids do not move. The clock is four seconds slow, and she would like it known.','One finger straightens the edge of a map that is not there. Then it stops.'],
    up:'"Nine and a QUARTER," says the Surveyor, before her eyes are open. She puts her glasses straight. She looks at Mother Ansel, then at a mark on the door frame, very low down. "You have grown four inches," she says. Then her voice goes, and for a while nobody measures anything.',
    fact:'"They struck us off the charts, but I had already set the town marker. Stone, this high. I know exactly where it is. They built the step of their own Tithe Office on top of it."',
    claim:'"Look at a chart. There is no Hollow Rock. One cannot free a town that is not there."',good:'Then why is your front step standing on our town marker?',bad:['Charts are more of a suggestion','We could move it somewhere more convenient'],
    gather:'"I was just measuring their doorstep. It is crooked. It has been bothering me for thirty years."',follow:'Four hundred and six paces to the Cupboard. Four hundred and five, if we hurry.',safe:'This room is not square. I will say nothing. It is not square, though.',free:['Nine and a quarter miles round. I have walked it again, to be polite.','We are back on the charts. I drew them myself. You are the small red dot.']}};
// the nearest open ground to a point that no building or tree stands in front of
function inView(x,y){for(let r=0;r<=240;r+=30)for(let i=0;i<(r?12:1);i++){const f=nearestFree(x+Math.cos(i*Math.PI/6)*r,y+Math.sin(i*Math.PI/6)*r),q={x:f[0]*CELL+5,y:f[1]*CELL+5};if(!folkHid(q.x,q.y)&&!folkHid(q.x,q.y-40))return q}
  const f=nearestFree(x,y);return{x:f[0]*CELL+5,y:f[1]*CELL+5}}
const SIGNS=Object.keys(SIGN),podAt=(k=S.loc)=>SIGN[k]&&(podAt[k]||(CUR===k&&(podAt[k]=inView(...SIGN[k].at))));
const awake=()=>SIGNS.filter(k=>S.lib.pod[k]===2),podsAboard=()=>S?.lib?SIGNS.filter(k=>S.lib.pod[k]===1).length:0,podOut=k=>(S.lib.st==='pods'||S.lib.st==='free')&&S.lib.pod[k]===0;
const gathering=()=>!!S&&S.lib.st==='gather'&&S.loc==='hollow',allIn=()=>S.lib.in.length>=POD_NEED,isFree=()=>!!S&&S.lib.st==='free',safeTown=()=>isFree()&&S.loc==='hollow'||riverFree()&&S.loc==='moss'||thawFree()&&S.loc==='rime'||forgeFree()&&S.loc==='cinder'||darkFree()&&S.loc==='vesper'||awayFree()&&S.loc==='halfway';
const guards=()=>gathering()?(allIn()?0:LIB_TROOPS):safeTown()?0:null;   // null: as usual
const paradeSee=r=>gathering()&&S.lib.fol.length?Math.max(r,TROOP_SEE*.34)*(1+S.lib.fol.length*.07):r;   // a line of people is easier to notice, whatever Nova is wearing
/* Prosperity and Oppression follow from what has been done, so they need no saving. Freed: at least 80 and under 20. */
function meters(){const c=S.colony,f=p=>c.phase>p?1:c.phase<p?0:Object.entries(PHASES[p].need).reduce((s,[g,n])=>s+c.given[g]/n,0)/2,a=awake().length,w=isFree()?1:0;
  return [Math.round(clamp(10+25*f(1)+20*f(2)+5*a+15*w,0,100)),Math.round(clamp(90-20*f(1)-20*f(2)-5*a-25*w,0,100))]}
const metersHTML=(m=meters())=>{const [p,o]=m;return `<div class="mt"><div><b>Prosperity ${p}</b><div class="bar" role="meter" aria-label="Prosperity" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i><u style="left:80%"></u></div></div><div><b>Oppression ${o}</b><div class="bar op" role="meter" aria-label="Oppression" aria-valuenow="${o}" aria-valuemin="0" aria-valuemax="100"><i style="width:${o}%"></i><u style="left:20%"></u></div></div></div>`};
function libPage(title,img,text,opts,note='',closable=true){$('toast').classList.remove('on');$('modal').classList.remove('on');onClose=null;
  openModal(`<h2 class="h">${title}</h2><div class="gim">${img?`<img src="${img}" width="92" height="92" alt=""${img===LIB_ART.pod?' style="object-fit:contain;background:#dcebf2"':''}>`:''}<div class="bubble">${text}</div></div>${note?`<p>${note}</p>`:''}<div class="row">${opts.map((o,i)=>`<button data-j="${i}" ${i?'':'class="pri"'} ${o[2]?'disabled':''}>${o[0]}</button>`).join('')}</div>`,{closable,close:()=>save(true)});
  $('mp').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const f=opts[+b.dataset.j][1];f?f():closeModal()})}
const faceOf=(k,f)=>LIB_FACE[SIGN[k].who][f];
/* ---- the Food Cupboard in Phase 3 ---- */
function charterHTML(){const l=S.lib;return `<div class="chr"><b>The Charter of Hollow Rock</b><i>"This rock belongs to the people who live on it."</i><ol><li class="on">Mother Ansel <span>awake</span></li>${SIGNS.map(k=>{const v=l.pod[k];return `<li class="${v===2?'on':v===1?'mid':''}">${SIGN[k].name} <span>${v===2?(l.in.includes(k)&&l.st==='gather'?'safe in the Cupboard':'awake'):v===1?'asleep, aboard the Merry Lark':SIGN[k].lead}</span></li>`}).join('')}</ol></div>`}
function libBoard(){const l=S.lib,n=awake().length;if(l.st==='none')return libStory();if(l.st==='free')return libHome();
  const ab=SIGNS.filter(k=>l.pod[k]===1),btn=ab.map(k=>`<button class="pri" data-w="${k}">Open ${SIGN[k].name.replace('The','the')}'s pod</button>`).join('');
  openModal(`<h2 class="h">Food Cupboard</h2><p class="h">Hollow Rock colony board · ${PHASES[3].label}</p>${metersHTML()}${charterHTML()}
  <p>${l.st==='gather'?`Warden Kess has landed. Bring ${POD_NEED} signers here, past the patrols. <b>${l.in.length} of ${POD_NEED}</b> are safe.`:n>=POD_NEED?'Mother Ansel makes five. The charter can be signed again.':`Wake <b>${POD_NEED}</b> of these five, and Mother Ansel makes five of six. So far: <b>${n}</b>. A pod takes the space of ${POD_ROOM} cargo.`}</p>
  <div class="row">${btn}${l.st==='pods'&&n>=POD_NEED?`<button class="${ab.length?'':'pri'}" id="lbGo">Call the signing</button>`:''}<button data-close>Leave</button></div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>wakePage(b.dataset.w));if($('lbGo'))$('lbGo').onclick=libCall}
function libStory(){libPage('Something under the flour',null,'Mother Ansel shuts the door, which she never does. She lifts the lid of the flour bin and takes out a flat tin. "Fed, fuelled, patched and dosed," she says. "So now I can show you this."',[['What is it?',()=>libPage('The charter',null,'It is one sheet of paper with six names on it. "This rock belongs to the people who live on it. We signed it when I was nineteen. The Authority could not burn it, so they froze the people who wrote it. Five of them, in Stasis Pods, sold off for scrap." She looks at the bin. "I was in there. I heard it all."',
  [['Where are they now?',()=>{S.lib.st='pods';if(!S.codex.includes('charter'))S.codex.push('charter');sfx('discover');hudKey='';save(true);libBoard()}]],'"Five of the six, awake, and it is law again. I have spent thirty years finding out where they went. I never had a ship."')]],'',false)}
/* ---- finding a pod ---- */
function podPage(k){const s=SIGN[k],full=cargoUsed()+POD_ROOM>cargoMax(),got=(w)=>()=>{
    if(w.parts)S.cargo.parts-=w.parts;if(w.fuel)S.cargo.fuel-=w.fuel;if(w.cr)S.credits-=w.cr-(w.back||0);if(w.folk)S.folk=clamp(S.folk+w.folk,-100,100);if(w.heat)S.heat=clamp(S.heat+w.heat,0,100);if(w.bruise)S.bruised=true;
    S.lib.pod[k]=1;hudKey='';sfx('discover');save(true);libPage(`${s.name} is aboard`,LIB_ART.pod,w.say,[['Get them home',null]],`${w.folk?`Folk Hero ${w.folk}. `:''}The pod takes the space of ${POD_ROOM} cargo. Take it to Mother Ansel at the Food Cupboard on Hollow Rock.`)};
  const why=w=>w.parts&&S.cargo.parts<w.parts?`you have ${S.cargo.parts}`:w.fuel&&S.cargo.fuel<w.fuel?`the hold has ${S.cargo.fuel}`:w.cr&&S.credits<w.cr?`you have ${S.credits}`:w.guise&&!w.guise.includes(S.guise.on)?'needs a dock hand or clerk disguise':'';
  const wrong=()=>libPage(s.title,LIB_ART.pod,'"Hm," says the clerk, and writes it down, slowly, and reads it back, and it sounds even worse. "Next, please." There is nobody next. The clerk waits anyway.',[['Go to the back of the queue',()=>podPage(k)],['Come back later',null]]);
  const all=[...s.ways.map(w=>[w.t+(why(w)?` (${why(w)})`:''),w.wrong?wrong:got(w),full||!!why(w)]),...(crewOn(s.crew.k)?[[s.crew.t,got(s.crew),full]]:[])],opts=k==='halfway'?[all[1],all[0],...all.slice(2)]:all;
  libPage(s.title,LIB_ART.pod,s.scene,[...opts,['Not now',null]],full?`<b>The pod needs the space of ${POD_ROOM} cargo.</b> The hold is ${cargoUsed()}/${cargoMax()}.`:`On a brass plate under the frost: <b>${s.plate}</b>`)}
/* ---- waking somebody ---- */
function wakePage(k,miss){const s=SIGN[k],right={moss:0,rime:1,cinder:2,vesper:1,halfway:0}[k];let m=0;const opts=s.wake.map((t,i)=>{const j=i===right?-1:m++;return[t,()=>{if(j<0)return wokeUp(k);sfx('tap');wakePage(k,s.miss[j])}]});
  libPage(`${s.name}'s pod`,LIB_ART.pod,miss||'The lid is thawed and the lamps are green, but the person inside sleeps on. "You cannot shake them," says Mother Ansel. "It has to be something they would get up for."',[...opts,['Let them sleep a little longer',libBoard]],`The plate says: <b>${s.plate}</b>`)}
function wokeUp(k){const s=SIGN[k];S.lib.pod[k]=2;S.folk=clamp(S.folk+6,-100,100);feel('freed');sci('pod');sfx('discover');hudKey='';save(true);
  libPage(`${s.name} wakes up`,faceOf(k,'sleepy'),s.up,[['What should I know?',()=>libPage(s.name,faceOf(k,'other'),s.fact,[['I will remember that',libBoard]],awake().length===POD_NEED?'<b>That makes five of six, with Mother Ansel.</b> The charter can be signed whenever you are ready.':'')]],'Folk Hero +6.')}
/* ---- the signing: bring them in past the patrols ---- */
function libCall(){libPage('One small problem',LIB_FACE.warden_kess.cold,'The Lamplighter has been out lighting lamps, and somebody has counted them. A grey ship is coming down over the Tithe Office. "Warden Kess, in person," says Mother Ansel. "We ought to be flattered. I will put the good cups out."'.replace('The Lamplighter has been out lighting lamps',S.lib.pod.cinder===2?'The Lamplighter has been out lighting lamps':'Half the town has been in to say hello'),
  [['Where are the signers?',()=>libPage('All over town, of course',null,'"Thirty years asleep, and they have all gone for a walk." Mother Ansel counts on her fingers. "Get four of them in here with me, and we sign before anybody can stop us. Take them all in one long line, or one at a time. You know the back streets."',[['Start the signing',()=>{S.lib.st='gather';S.lib.fol=[];S.lib.in=[];resetTroopers();sfx('alarm');hudKey='';for(const n of NPC)if(n.lib)n.forS=null;save(true);closeModal();toast('Find the signers and walk them to the Food Cupboard',3600)}],['Not yet',null]],
    `Walk up to a signer and they follow you. Troopers notice a long line from further off. If you are stopped, the last in line goes home and you can fetch them again. ${zevAboard()?'Zev\'s Distraction Song works. ':''}${willAboard()?'Will has marked the signers on the map. ':''}`)],['Not yet',null]])}
const LIB_EXIT=()=>BLD.find(b=>b.id==='food').door;
function libStop(m){const l=S.lib;for(const q of TRP){q.see=0;if(q!==m&&q.st==='chase'){q.st='stand';q.t=0}}
  if(!l.fol.length){m.st='stand';m.t=0;m.wait=3;m.path=null;calmTroopers(5);return libPage('Halt!',OUTFIT_ART.trooper,'"Out for a walk? Tonight? All by yourself?" The trooper looks behind Nova. There is nobody there. It seems to be a disappointment.',[['Lovely evening',null]])}
  const k=l.fol.pop(),n=NPC.find(n=>n.lib===k);l.lost++;m.st='stand';m.t=0;m.wait=4;m.path=null;calmTroopers(6);sfx('lose');if(n)n.forS=null;hudKey='';save(true);
  libPage('Halt!',OUTFIT_ART.trooper,`"You. ${SIGN[k].name}. You are supposed to be frozen." The trooper checks a list, and then the other side of the list. "Go home, and stay there until somebody works out what to do with you."`,[[l.fol.length?'Keep the others moving':'Back to it',null]],`${SIGN[k].name} goes back. You can fetch them again.${l.fol.length?` Still with you: ${l.fol.map(q=>SIGN[q].name.replace('The','the')).join(' and ')}.`:''}`)}
const makeSigner=k=>({img:null,lib:k,who:SIGN[k].who,far:90,x:SIGN[k].home[0],y:SIGN[k].home[1],hx:SIGN[k].home[0],hy:SIGN[k].home[1],h:(FOLK_META[SIGN[k].who]?.top||80)*NOVA_SCALE,say:['...'],st:'stand',t:0,wait:3,path:null,sector:2,moving:false,ph:0,idleT:SIGNS.indexOf(k)*.8,speed:32,trail:[]});
const makeKess=()=>({img:null,lib:'kess',who:'warden_kess',far:1,x:0,y:0,hx:0,hy:0,h:(FOLK_META.warden_kess?.top||90)*NOVA_SCALE,say:['I can wait. I have been waiting for you since the Nine-Gilt sent its first report.'],st:'stand',t:0,wait:1e9,path:null,sector:2,moving:false,ph:0,idleT:0,speed:30});
const kessHere=()=>gathering()&&allIn();
function libHere(){if(!S)return;const want=CUR==='hollow'?awake():[];
  for(const k of want)if(!NPC.some(n=>n.lib===k))NPC.push(makeSigner(k));const kess=CUR==='hollow'&&kessHere();if(kess&&!NPC.some(n=>n.lib==='kess'))NPC.push(makeKess());
  if(NPC.some(n=>n.lib&&(n.lib==='kess'?!kess:!want.includes(n.lib))))NPC=NPC.filter(n=>!n.lib||(n.lib==='kess'?kess:want.includes(n.lib)));
  if(CUR!=='hollow'&&S.lib.fol.length)S.lib.fol=[];
  if(CUR==='hollow'&&isFree())for(const n of NPC)if(n.keeps==='tithe'&&!n.quit){n.quit=true;n.say=['I resigned. I have a form that says so. I stamped it myself.','They went, and left the building behind. I am thinking of turning it into a tea room.'];n.i=0}}
const inSpot=i=>{const d=LIB_EXIT();return{x:d.x+[-150,-104,104,158,-62][i%5],y:d.y+[56,96,66,100,60][i%5]}};
function libSettle(n){n.forS=S;const l=S.lib;let at;
  if(n.lib==='kess'){const d=LIB_EXIT();at={x:d.x+30,y:d.y+176};n.sector=6}
  else{const s=SIGN[n.lib],i=l.in.indexOf(n.lib),f=l.fol.indexOf(n.lib),g=l.st==='gather';at=f>=0?{x:P.x-30-f*26,y:P.y+6}:g&&i>=0?inSpot(i):{x:s.home[0],y:s.home[1]};
    n.say=g?(i>=0?[s.safe]:[s.follow]):l.st==='free'?s.free:[s.town];n.far=g?1:110}
  const f=S.lib.fol.includes(n.lib)?(f=>({x:f[0]*CELL+5,y:f[1]*CELL+5}))(nearestFree(at.x,at.y)):inView(at.x,at.y);n.x=n.hx=f.x;n.y=n.hy=f.y;n.path=null;n.st='stand';n.t=0;n.wait=2;n.moving=false;n.i=null;n.near=false;n.trail=[];n.mute=false;n.hush=0}
// returns true when it has moved them this step
function stepLib(n,dt){if(n.forS!==S)libSettle(n);if(n.lib==='kess'){n.moving=false;n.idleT+=dt;folkFace(n,P.x,Math.max(P.y,n.y+20));return true}
  const f=S.lib.fol.indexOf(n.lib);if(f<0){n.mute=false;if(S.lib.st==='gather'){n.moving=false;n.idleT+=dt;folkFace(n,Math.hypot(P.x-n.x,P.y-n.y)<220?P.x:n.x+10,Math.hypot(P.x-n.x,P.y-n.y)<220?P.y:n.y+90);return true}return false}
  if(n.hush>0)n.hush-=dt;n.mute=!(n.hush>0);
  const d=LIB_EXIT();if(Math.hypot(P.x-d.x,P.y-d.y)<LIB_SAFE&&!modalOpen()){libSafe();return true}
  return followNova(n,dt,JON_NEAR+44*(f+(jonAlong()?1:0)+(zevAlong()?1:0)),libSettle,{hollow:SIGN[n.lib].follow})}
function libSafe(){const l=S.lib,k=l.fol;l.in.push(...k);l.fol=[];for(const n of NPC)if(k.includes(n.lib))n.forS=null;calmTroopers(4);sfx('reward');hudKey='';save(true);
  toast(allIn()?'That is everybody. And Warden Kess is at the door':`${k.length===1?SIGN[k[0]].name+' is':k.length+' signers are'} safe. ${l.in.length} of ${POD_NEED}`,3200);if(allIn()){TRP=[];calmTroopers(1e3)}}
function libSpot(){const l=S.lib,near=(q,r)=>q&&Math.hypot(P.x-q.x,P.y-q.y)<r;
  if(SIGN[S.loc]&&podOut(S.loc)&&near(podAt(),70))return{t:SIGN[S.loc].spot,go:()=>podPage(S.loc)};
  if(!gathering())return null;const w=NPC.find(n=>n.lib==='kess');if(w&&near(w,78))return{t:'Face Warden Kess',go:kessMeet};
  const n=NPC.find(n=>n.lib&&SIGN[n.lib]&&!l.fol.includes(n.lib)&&!l.in.includes(n.lib)&&near(n,64));if(!n||allIn())return null;const k=n.lib;
  return{t:`Fetch ${SIGN[k].name.replace('The','the')}`,go:()=>libPage(SIGN[k].name,faceOf(k,'happy'),SIGN[k].gather,[['This way',()=>{l.fol.push(k);n.trail=[];n.hello=null;n.forS=S;hudKey='';sfx('open');save(true);closeModal();toast(`${SIGN[k].name} is following you`)}],['Wait here a moment',null]],l.fol.length?`Behind you: ${l.fol.length}.`:'')}}
/* ---- Warden Kess ---- */
const KESS_SMALL=['"That," says Kess, "is not what I expected you to say."','A small muscle moves in the Warden\'s jaw. Somebody in the crowd starts to hum.','For a moment the only sound is a trooper turning over a page.'];
function kessMeet(){const ks=[...S.lib.in].sort((a,b)=>['cinder','halfway','vesper','rime','moss'].indexOf(a)-['cinder','halfway','vesper','rime','moss'].indexOf(b)).slice(0,3);let i=0;
  const ask=()=>{const k=ks[i],s=SIGN[k],opts=mix([s.good,...s.bad]).map(o=>[`"${o}"`,()=>answer(o===s.good)]);libPage('Warden Kess',LIB_FACE.warden_kess[i===2?'anger':i?'sneer':'cold'],s.claim,opts,`Claim ${i+1} of 3. The signers are listening.`,false)};
  const answer=ok=>{const k=ks[i],s=SIGN[k],last=++i===3;sfx(ok?'reward':'lose');if(!ok)S.heat=clamp(S.heat+4,0,100);
    libPage(ok?'The crowd likes that':`${s.name} steps in`,ok?LIB_FACE.warden_kess[last?'anger':'sneer']:faceOf(k,'other'),ok?KESS_SMALL[i-1]:`${s.name} leans over and says it for Nova: "${s.good}." It gets a cheer anyway. Kess writes something down.`,[[last?'Bring the pen':'Go on',last?signing:ask]],ok?'':'Heat +4.',false)};
  libPage('Warden Kess',LIB_FACE.warden_kess.cold,'"Nova, of the Merry Lark." Kess has very clean boots for Hollow Rock. "I was told there was a town meeting. There is no town. So I would like to know what I am looking at."',[['You are looking at Hollow Rock',ask]],'Everything you need, somebody has already told you.',false)}
function signing(){const l=S.lib;l.st='free';l.day=S.day;l.fol=[];l.end=S.heat>=40?'heat':S.folk>=60?'hero':'even';S.folk=clamp(S.folk+25,-100,100);feel('free');trpCalm=5;TRP=[];MUG=[];for(const n of NPC)if(n.lib)n.forS=null;hudKey='';save(true);
  for(let i=0;i<3;i++)setTimeout(()=>sfx('bell',196),i*1100);
  const w=l.in.includes('vesper')?'The Bell Ringer goes outside. Everybody covers their ears.':'Somebody runs to the old bell. Everybody holds their breath.';
  libPage('Three strokes',LIB_ART.pod&&faceOf(l.in[0],'happy'),`They sign in the order they signed before. Mother Ansel goes last, because this time nobody has to hide. ${w} One. Two. Three. They hear it at the Starport, and on the grey ship, and, somebody swears later, on Brasshaven.`,
    [['And Kess?',()=>libPage('Under the law',LIB_FACE.warden_kess.cold,'Kess reads the charter twice. "It is in order," says the Warden at last, as if each word costs a tithe. The grey ship is gone by sunset. It leaves behind a doorstep, a filing cabinet and one clerk, who has just resigned.',[['Read the morning paper',libPaper]],'<b>Hollow Rock is free.</b> Folk Hero +25.',false)]],'',false)}
/* ---- the paper ---- */
const PAPERS={hero:{h:'FREE AS A BELL',s:'Five sign. One pilot cries, blames dust.',p:'The pilot, known only as Nova, was carried twice around the square and then asked to help with the washing up. He did.'},
  heat:{h:'WANTED ON SIX WORLDS, WELCOME ON ONE',s:'Rogue pilot frees town, is asked to stay for soup.',p:'The Authority has printed a new poster of the pilot Nova. The town has put it up in the school, next to the times tables, where it is much admired.'},
  even:{h:'TOWN WAKES UP',s:'Charter signed. Rock still here. Onions up.',p:'Asked how he had done it, the pilot Nova said that he had mostly carried things. This newspaper has checked, and it is true.'}};
function libPaper(){const l=S.lib,p=PAPERS[l.end||'even'],out=SIGNS.filter(k=>l.pod[k]!==2),crew=S.crew.length?S.crew.join(', '):'one small robot';$('modal').classList.remove('on');$('feel').replaceChildren();onClose=null;
  openModal(`<div class="np"><div class="nh"><b>The Hollow Rock News</b><span>First edition in thirty years · Day ${l.day} · Price: one onion</span></div><h2>${p.h}</h2><p class="ns">${p.s}</p><img src="${LIB_ART.paper}" alt="A drawing of the whole town cheering in the square, with the Merry Lark behind them" width="900" height="600">
  <div class="nc"><p><b>HOLLOW ROCK.</b> The charter was signed again last night, in the Food Cupboard, by five of the six people who wrote it. Warden Kess was present, briefly.</p><p>${p.p}</p><p>Also thanked: ${esc(crew)}.</p>${out.length&&!isAllAwake()?`<p>${out.map(k=>SIGN[k].name).join(' and ')} ${out.length>1?'are':'is'} still asleep somewhere: ${out.map(k=>SIGN[k].lead).join(' ')} The town would like ${out.length>1?'them':'that one'} back, too.</p>`:'<p>All six signers sat down to supper together. The Baker did not like the bread.</p>'}<p>Director Halven Voss, asked for a comment, sent a bill.</p>
  <p class="ad"><b>FOR SALE.</b> Tithe Office, one owner. Doorstep crooked.</p><p class="ad"><b>FOUND.</b> One hat, after the cheering. Also eleven more hats.</p></div></div>
  <p class="small">${freeLine()}</p><div class="row"><button class="pri" data-close>Keep flying</button></div>`,{close:()=>save(true)});const m=$('mp');m.scrollTop=0;$('modal').scrollTop=0}
const isAllAwake=()=>awake().length===SIGNS.length;
/* ---- afterwards: a safe house, free fuel and repairs ---- */
function libHome(){const l=S.lib,ab=SIGNS.filter(k=>l.pod[k]===1),out=SIGNS.filter(k=>l.pod[k]===0),fu=l.fuel!==S.day&&S.tank<TANK_MAX;
  openModal(`<h2 class="h">Food Cupboard</h2><p class="h">Hollow Rock · a free town</p>${metersHTML()}<div class="bubble">Mother Ansel: "The door is open. It does not shut any more, in fact. ${l.pod.vesper===2?'The Bell Ringer':'The whole town'} leaned on it. Are you hungry? That was not a question."</div>
  <p><b>Safe house:</b> no patrols and no muggers here, hull repairs are free at the Ship Parts Shop, and the town fills your tank once a day.</p>${out.length?`<p>Still asleep: ${out.map(k=>`<b>${SIGN[k].name}</b>. ${SIGN[k].lead}`).join(' ')}</p>`:''}
  <div class="row">${ab.map(k=>`<button class="pri" data-w="${k}">Open ${SIGN[k].name.replace('The','the')}'s pod</button>`).join('')}<button class="${ab.length?'':'pri'}" id="lhF" ${fu?'':'disabled'}>${S.tank>=TANK_MAX?'Tank is full':l.fuel===S.day?'Filled today':'Fill the tank, free'}</button><button id="lhP">Read the paper</button><button data-close>Leave</button></div>`,{close:()=>save(true)});
  $('mp').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>wakePage(b.dataset.w));$('lhP').onclick=libPaper;$('lhF').onclick=()=>{l.fuel=S.day;S.tank=TANK_MAX;hudKey='';sfx('reward');save(true);reopen(libHome)}}
const libTithe=()=>openModal(`<h2 class="h">Tithe Office</h2><p>The door is locked. Somebody has taken down the notice and put up a smaller one: <b>"Gone. Please form a queue somewhere else."</b></p><p>There is a chisel mark all along the front step. Under it, clean and square, sits a stone with the name of the town on it.</p><div class="row"><button data-close>Leave it that way</button></div>`);
/* ---- what to do next ---- */
function libTodo(){const l=S.lib,home=S.loc==='hollow';if(l.st==='none')return home?'Phase 3. Mother Ansel wants to show you something at the Food Cupboard.':'Phase 3. Mother Ansel is waiting at the Food Cupboard on Hollow Rock.';
  if(l.st==='gather'){if(!home)return'The signing has started without you. Get back to Hollow Rock.';return allIn()?'Face Warden Kess outside the Food Cupboard.':`Walk the signers to the Food Cupboard: ${l.in.length} of ${POD_NEED} safe${l.fol.length?`, ${l.fol.length} behind you`:''}. Keep out of the troopers' sight.`}
  const ab=podsAboard(),n=awake().length;if(l.st==='free'){const o=SIGNS.find(k=>l.pod[k]===0);return `Hollow Rock is free.${ab?' Somebody in the hold is still asleep.':o?` ${SIGN[o].name} is still out there: ${SIGN[o].lead}`:''}${(q=>q?` The ${LOCAL[q].kitchen} on ${MARKETS[q].short} could use a hand.`:'')(Object.keys(LOCAL).find(q=>!S.local[q].done))}`}
  if(podOut(S.loc))return `One of the signers is here. The ledger says: ${SIGN[S.loc].lead}`;
  if(n>=POD_NEED)return home?'Five of six are awake. Call the signing at the Food Cupboard.':'Five of six are awake. Mother Ansel is ready at the Food Cupboard.';
  if(ab)return `${ab} signer${ab>1?'s':''} asleep in the hold. ${home?'Wake them at the Food Cupboard.':'Take them to Mother Ansel on Hollow Rock.'}${n+ab<POD_NEED?` ${POD_NEED-n-ab} more to find.`:''}`;
  const nx=SIGNS.find(k=>l.pod[k]===0);return `Find the signers of the charter: ${n} of ${POD_NEED} awake. The ledger says: ${SIGN[nx].lead}`}
function libMarks(M,k){if(SIGN[k]&&podOut(k)){const q=podAt(k);if(q)M.push({k:'✒',c:'#8fd6f2',x:q.x,y:q.y,t:'Something humming, with frost on it'})}
  if(k==='hollow'&&gathering())for(const n of NPC)if(SIGN[n.lib]&&!S.lib.in.includes(n.lib)&&!S.lib.fol.includes(n.lib))M.push({k:'✒',c:'#8fd6f2',x:n.x,y:n.y,t:SIGN[n.lib].name})}
/* ---- drawing ---- */
const LIB_IMG={};function libImg(k){let i=LIB_IMG[k];if(!i){i=LIB_IMG[k]=new Image();i.src=LIB_ART[k]}return i.complete&&i.naturalWidth?i:null}
function drawPod(){const q=podAt(),im=libImg('pod'),t=performance.now()/1000,lie=CUR==='moss',h=104;if(!q)return;cx.save();cx.translate(q.x,q.y);
  cx.fillStyle='rgba(24,24,27,.38)';cx.beginPath();cx.ellipse(lie?0:2,2,lie?56:30,lie?12:9,0,0,7);cx.fill();
  const g=cx.createRadialGradient(0,-40,6,0,-40,82);g.addColorStop(0,`rgba(170,225,250,${.34+.1*Math.sin(t*1.7)})`);g.addColorStop(1,'rgba(170,225,250,0)');cx.fillStyle=g;cx.fillRect(-90,-130,180,180);
  if(im){const w=h*im.naturalWidth/im.naturalHeight;if(lie){cx.save();cx.translate(0,-w*.5+4);cx.rotate(-Math.PI/2);cx.drawImage(im,-w/2,-h/2,w,h);cx.restore();cx.fillStyle='#D93829';cx.strokeStyle='#18181B';cx.lineWidth=2.5;cx.beginPath();cx.roundRect(-20,-w+1,40,10,5);cx.fill();cx.stroke()}else cx.drawImage(im,-w/2,-h+5,w,h)}
  if(CUR==='vesper'){cx.strokeStyle='#18181B';cx.lineWidth=5;cx.beginPath();cx.moveTo(-46,-26);cx.quadraticCurveTo(0,0,46,-26);cx.stroke();cx.strokeStyle='#c8304a';cx.lineWidth=2.5;cx.stroke();cx.lineWidth=2.5;cx.strokeStyle='#18181B';cx.fillStyle='#E5A93B';for(const x of [-46,46]){cx.beginPath();cx.roundRect(x-3,-32,6,38,3);cx.fill();cx.stroke()}}
  for(let i=0;i<5;i++){const a=(t*.22+i*.2)%1,x=(i-2)*(lie?20:11)+Math.sin(t+i)*5;cx.fillStyle=`rgba(235,248,255,${.5*(1-a)})`;cx.beginPath();cx.arc(x,-a*34+2,4+a*8,0,7);cx.fill()}
  cx.restore()}
// flags on the houses, once the town is free: strung across the front, above the doors
function drawFlags(b,s){const t=performance.now()/1000,w=b.sw*.78,x0=b.cx-w/2,y0=b.base-b.sh*.5,n=Math.round(w/25),C=['#D93829','#F2C14E','#1C8B8E','#FAF3E0','#E8742E'],at=u=>[x0+w*u,y0+(1-Math.abs(((u*2)%1)*2-1))*(24+Math.sin(t*1.3+s)*2)];
  cx.save();cx.lineCap='round';cx.lineJoin='round';cx.strokeStyle='#18181B';cx.lineWidth=2;cx.beginPath();for(let i=0;i<=n*2;i++)cx[i?'lineTo':'moveTo'](...at(i/n/2));cx.stroke();
  for(let i=0;i<n;i++){const [x,y]=at((i+.5)/n),q=Math.sin(t*3+i*.8+s)*3;cx.fillStyle=C[(i+s)%5];cx.beginPath();cx.moveTo(x-9,y-1);cx.lineTo(x+9,y+1);cx.lineTo(x+q,y+21);cx.closePath();cx.fill();cx.lineWidth=1.8;cx.stroke()}
  for(const u of [0,.5,1]){const [x,y]=at(u);cx.fillStyle='#8a5a34';cx.beginPath();cx.arc(x,y,3.5,0,7);cx.fill();cx.stroke()}cx.restore()}
function libDraw(act){if(!S)return;if(SIGN[CUR]&&podOut(CUR)){const q=podAt(CUR);if(q)act.push({base:q.y,go:drawPod})}
  if(CUR!=='hollow')return;if(isFree())BLD.forEach((b,i)=>{if(b.id!=='tithe'&&b.sh&&Math.abs(b.cx-cam.x)<VW/2/ZOOM+b.sw/2&&Math.abs(b.base-b.sh/2-cam.y)<VH/2/ZOOM+b.sh/2)act.push({base:b.base+.5,go:()=>drawFlags(b,i)})});
  const w=kessHere()&&NPC.find(n=>n.lib==='kess');if(w)for(const s of [-1,1])act.push({base:w.y+8,go:()=>drawTrooper({x:w.x+s*52,y:w.y+8,sector:6,moving:false,idleT:performance.now()/1000+s,see:0,st:'stand',ph:0})})}
