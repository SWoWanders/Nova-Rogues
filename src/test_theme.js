const { chromium } = require('/opt/node22/lib/node_modules/playwright');
// node src/test_theme.js <http address> <shots> <desk|phone>   the main theme on the title, into the game, and its switches
const [,,page,out,kind]=process.argv,desk=kind==='desk';let bad=0;
const ok=(c,m,x)=>{console.log(c?'ok  ':'FAIL',kind,m,c?'':JSON.stringify(x));if(!c)bad++};
(async()=>{const b=await chromium.launch({channel:'chromium',executablePath:'/usr/bin/google-chrome',args:['--headless=new','--autoplay-policy=user-gesture-required']});const errs=[];
const open=async()=>{const c=await b.newContext({viewport:desk?{width:1280,height:720}:{width:360,height:640},hasTouch:!desk,isMobile:!desk}),p=await c.newPage();
 p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{const R=AudioContext.prototype.resume,Real=AudioContext;window.AudioContext=class extends Real{constructor(){super();if(!navigator.userActivation.hasBeenActive){this.suspend();this.held=true}}get state(){return this.held&&!navigator.userActivation.hasBeenActive?'suspended':super.state}resume(){return navigator.userActivation.hasBeenActive?R.call(this):Promise.reject()}};   // the test browser plays without a tap; real ones do not
 const A=AudioContext.prototype.createGain;window.__an=null;AudioContext.prototype.createGain=function(){const g=A.call(this);if(!window.__an){window.__an=this.createAnalyser();__an.fftSize=8192;g.connect(__an)}return g}});   // first gain made is the master
 await p.goto(page);await p.waitForFunction(()=>!document.getElementById('newBtn').disabled,null,{timeout:60000});return p};
const T=p=>p.evaluate(()=>({...__nr.themeInfo(),sc:__nr.scene(),btn:document.getElementById('themeBtn').textContent}));
const level=async p=>{let m=0;for(let i=0;i<8;i++){m=Math.max(m,await level1(p));await p.waitForTimeout(150)}return m};   // the town music has short silences between notes
const level1=p=>p.evaluate(()=>{const d=new Float32Array(8192);__an.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((a,x)=>a+x*x,0)/8192)});
const press=(p,s)=>desk?p.click(s):p.tap(s);
let p=await open(),t=await T(p);
ok(t.ctx==='suspended'&&!t.on&&t.btn.startsWith('▶'),'silent before the first tap',t);await p.screenshot({path:`${out}/theme_${kind}_title.png`});
await press(p,'#themeBtn');await p.waitForFunction(()=>__nr.themeInfo().on,null,{timeout:15000});await p.waitForTimeout(3000);t=await T(p);let v=await level(p);
ok(t.on&&t.loop&&v>.02,'button starts it, looping and audible',{t,v});console.log('     level',v.toFixed(3),'length',t.len.toFixed(1));await p.screenshot({path:`${out}/theme_${kind}_on.png`});
await press(p,'#themeBtn');await p.waitForTimeout(1800);t=await T(p);v=await level1(p);ok(!t.on&&t.btn.endsWith('off')&&v<.001,'button turns music off',{t,v});
await press(p,'#themeBtn');await p.waitForTimeout(400);t=await T(p);ok(t.on&&t.btn.endsWith('on'),'and on again',t);
await press(p,'#newBtn');await p.waitForTimeout(1200);t=await T(p);ok(t.on&&!t.loop&&t.sc!=='title','New Game lets the pass finish',t);
await p.evaluate(()=>__nr.themeSkip(0));await p.waitForTimeout(6000);t=await T(p);v=await level(p);ok(!t.on&&t.plays===2&&v>.0005,'then town music, theme does not restart',{t,v});
await p.evaluate(()=>document.getElementById('modal').classList.remove('on'));await press(p,'#menuBtn');await press(p,'#mTitle');await p.waitForTimeout(900);t=await T(p);ok(t.on&&t.loop&&t.sc==='title','back at the title it plays again',t);

await press(p,'#singBtn');await p.waitForFunction(()=>__nr.themeInfo().t>2.8);await p.screenshot({path:`${out}/sing_${kind}_0.png`});
for(const [s,w,n] of [[8.4,'off',1],[13.6,'feed',2],[21.6,'Tithe!',3],[31.7,'merry',4]]){await p.waitForFunction(s=>__nr.themeInfo().t>=s,s,{timeout:20000,polling:20});const g=await p.evaluate(()=>{const e=document.querySelector('#sing .now'),r=e&&e.getBoundingClientRect(),b=document.querySelector('#kaBack').getBoundingClientRect(),over=[...document.querySelectorAll('#sing p.on span')].some(x=>{const q=x.getBoundingClientRect();return q.left<0||q.right>innerWidth||q.bottom>b.top||q.top<0});return{w:e&&e.textContent,over,t:__nr.themeInfo().t}});ok(g.w===w&&!g.over,`"${w}" lit at ${s}s and on the screen`,g);await p.screenshot({path:`${out}/sing_${kind}_${n}.png`})}
await p.waitForFunction(()=>__nr.themeInfo().singDone,null,{timeout:9000});await p.waitForTimeout(100);ok(await p.isVisible('#kaAgain')&&!await p.textContent('#sing .kn'),'ends with Sing it again and no other text');await p.screenshot({path:`${out}/sing_${kind}_5.png`});
await press(p,'#kaAgain');await p.waitForTimeout(500);t=await T(p);ok(t.on&&!t.singDone,'sings again',t);await press(p,'#kaBack');await p.waitForTimeout(500);t=await T(p);ok(!t.sing&&t.on&&t.loop,'Back leaves the theme playing on the title',t);
await p.waitForFunction(()=>__nr.themeInfo().t>9.2,null,{timeout:15000});ok(/Merry/.test(await p.textContent('#singLine')),'the title shows the line being sung');await p.screenshot({path:`${out}/sing_${kind}_title.png`});
await p.context().close();
p=await open();await press(p,'#newBtn');await p.waitForTimeout(1500);t=await T(p);ok(t.on&&!t.loop&&t.plays===1,'New Game as the very first tap still plays it once',t);await p.context().close();
p=await open();await p.route('**/*.mp3',r=>r.abort());await p.reload();await p.waitForFunction(()=>!document.getElementById('newBtn').disabled,null,{timeout:60000});await press(p,'#title .panel h1');await p.waitForTimeout(6000);t=await T(p);v=await level(p);ok(t.failed&&!t.on&&v>.0005,'missing file falls back to the town music',{t,v});
ok(!errs.length,'no page errors',errs);await b.close();process.exit(bad?1:0)})()
