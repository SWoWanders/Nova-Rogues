/* ================= pictures at the size they are shown =================
   The painted sheets hold more pixels than a phone shows. Shrinking one again for every drawing, and unpacking it again whenever the browser
   lets it go, is what made the game slow. So the first time a picture is drawn small, a copy near that size is made in the background,
   and from then on the copy is drawn. Nothing on screen loses detail: no copy is ever smaller than it is shown.
   This sits on the game canvas itself (cx.drawImage and cx.createPattern), so every scene gets it without asking. */
const FITS=new Map(),FIT_QUEUE=[],FIT_MAX=(navigator.deviceMemory||8)<=4?110e6:200e6;   // picture -> its copies, newest last; bytes the copies may hold
const FIT_OVER=1.25;   // copies are a little larger than shown: people stand between screen pixels, and that keeps their lines crisp
const fitOver=im=>im.nova??=/nova_/.test(im.src.slice(0,300))?FIT_MAX>150e6?1.7:1.45:FIT_OVER;   // Nova keeps nearly his whole sheet, for his face
let fitBusy=0,fitBytes=0,fitFetch=location.protocol!=='file:';
const rawDraw=cx.drawImage.bind(cx),rawPattern=cx.createPattern.bind(cx);
// a copy for `f` screen pixels per picture pixel. `sw` is the width of one cell: a cell always comes out a whole number of pixels wide
function fitWant(im,f,sw){
  f=Math.min(1,Math.ceil(sw*f*fitOver(im)-.01)/sw);let l=FITS.get(im);if(!l)FITS.set(im,l=[]);
  let c=l.find(c=>c.f>=f*.85&&c.f<=f*1.25);if(c)return c;
  c={im,f,bmp:null,used:performance.now()};c.done=new Promise(r=>c.ok=r);l.push(c);FIT_QUEUE.push(c);fitNext();return c}
function fitNext(){while(fitBusy<2&&FIT_QUEUE.length){const c=FIT_QUEUE.shift();fitBusy++;fitMake(c).catch(()=>{}).then(()=>{fitBusy--;c.ok();fitTidy();fitNext()})}}
async function fitMake(c){
  const im=c.im,o={resizeWidth:Math.max(1,Math.round(im.naturalWidth*c.f)),resizeHeight:Math.max(1,Math.round(im.naturalHeight*c.f)),resizeQuality:'high'};
  let b=null;if(fitFetch)try{b=await createImageBitmap(await(await fetch(im.src,{signal:AbortSignal.timeout?.(12000)})).blob(),o)}catch(e){fitFetch=false}   // from the file itself the browser does all the work beside the game
  if(!b){await im.decode();b=await createImageBitmap(im,o)}                 // opened from disk, or fetch not allowed. If this fails too, the picture itself goes on being drawn
  c.bmp=b;c.used=performance.now();fitBytes+=b.width*b.height*4}
// over the limit: let go of the copies nobody has drawn for longest
function fitTidy(){if(fitBytes<=FIT_MAX)return;const now=performance.now(),all=[...FITS.values()].flat().filter(c=>c.bmp&&now-c.used>4000).sort((a,b)=>a.used-b.used);
  for(const c of all){if(fitBytes<=FIT_MAX)break;fitBytes-=c.bmp.width*c.bmp.height*4;c.bmp.close();const l=FITS.get(c.im);l.splice(l.indexOf(c),1);if(!l.length)FITS.delete(c.im)}}
cx.drawImage=function(im,...a){
  if(!(im instanceof HTMLImageElement)){cx.imageSmoothingQuality='low';return rawDraw(im,...a)}   // our own canvases are already the right size
  const n=a.length,iw=im.naturalWidth,ih=im.naturalHeight;if(!iw)return;
  const [sx,sy,sw,sh]=n===8?a:[0,0,iw,ih],[x,y,w,h]=n===8?a.slice(4):n===4?a:[a[0],a[1],iw,ih],t=cx.getTransform();
  if(!t.b&&!t.c){const l=t.a*x+t.e,u=t.d*y+t.f,r=l+t.a*w,d=u+t.d*h;if(Math.max(l,r)<0||Math.min(l,r)>cv.width||Math.max(u,d)<0||Math.min(u,d)>cv.height)return}   // off the screen
  const f=Math.max(Math.hypot(t.a,t.b)*Math.abs(w)/sw,Math.hypot(t.c,t.d)*Math.abs(h)/sh);
  if(f>.95){cx.imageSmoothingQuality='low';return rawDraw(im,sx,sy,sw,sh,x,y,w,h)}
  let c=fitWant(im,f,sw);if(!c.bmp)c=FITS.get(im).filter(o=>o.bmp).sort((p,q)=>q.f-p.f)[0];   // not ready: the best other copy, or the picture itself
  if(!c){cx.imageSmoothingQuality='high';return rawDraw(im,sx,sy,sw,sh,x,y,w,h)}
  const kx=c.bmp.width/iw,ky=c.bmp.height/ih;c.used=performance.now();cx.imageSmoothingQuality='low';rawDraw(c.bmp,sx*kx,sy*ky,sw*kx,sh*ky,x,y,w,h)};
// a pattern made straight from a picture file makes Chrome copy the whole painted city out of the graphics chip on every frame; one made from a canvas does not.
// (The ski run draws no painted city, so it uses rawPattern, which is a little cheaper there.)
cx.createPattern=(im,r)=>{if(!(im instanceof HTMLImageElement))return rawPattern(im,r);const c=mkCanvas(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,0,0);return rawPattern(c,r)};
// a character sheet, ready at street size (or room size) before it is first drawn. rows and W, H as in blitCell
// A picture for a character. Phones drop downloads: one that fails, or hangs, is asked for again until it comes or nobody wants it any more.
// `ready` prepares it (usually fitSheet) and may take 3 seconds at the most: after that the picture is used as it is.
function loadSheet(src,ready,ok,wanted=()=>true,n=0){const i=new Image();let over=false;
  const again=()=>{if(over)return;over=true;clearTimeout(t);setTimeout(()=>{if(wanted())loadSheet(src,ready,ok,wanted,n+1)},Math.min(15000,1000*2**n))},t=setTimeout(again,30000);
  i.onload=()=>{if(over)return;over=true;clearTimeout(t);Promise.race([Promise.resolve(ready(i)).catch(()=>{}),new Promise(r=>setTimeout(r,3000))]).then(()=>ok(i))};i.onerror=again;i.src=src}
const loadFolkSheets=(k,acts,o)=>{for(const a of acts)loadSheet(FOLK_META[k][a],i=>fitSheet(i,a==='walk'?8:5,FOLK_META[k].W,FOLK_META[k].H),i=>o[a]=i,()=>FOLK_IMG[k]===o)};
// is a person standing here in view? Nobody may appear or disappear where this is true
const onScreen=(x,y,pad=60)=>Math.abs(x-cam.x)<VW/2/ZOOM+pad&&y>cam.y-VH/2/ZOOM-pad&&y<cam.y+VH/2/ZOOM+pad+90;
const fitSheet=(im,rows,W,H)=>{const sh=im.naturalHeight/rows,f=DPR*ZOOM*NOVA_SCALE*H/sh;if(f>.95)return im.decode().catch(()=>{});const c=fitWant(im,f,sh*W/H);c.used=performance.now();return c.done};
// twice a second in a city: whoever is on the screen or about to walk onto it has their sheets ready, so nobody is unpacked in the middle of a step
function fitAhead(){const hw=VW/2/ZOOM+260,hh=VH/2/ZOOM+260,near=o=>Math.abs(o.x-cam.x)<hw&&Math.abs(o.y-cam.y)<hh,ready=(i,r,M)=>{if(i)fitSheet(i.fresh||i,r,M.W,M.H)};
  for(const n of NPC){const o=near(n)&&FOLK_IMG[n.who],M=FOLK_META[n.who];if(o&&M){ready(o.walk,8,M);ready(o.idle,5,M)}}
  for(const m of MUG){const o=m.st!=='gone'&&near(m)&&IMGM[m.ty];if(o){ready(o.walk,8,MUG_META[m.ty]);ready(o.idle,8,MUG_META[m.ty]);const q=PAIR_PIC[m.ty+'_hold'],M=PAIR_META[m.ty+'_hold'];if(q&&q.ok)fitSheet(q.i,M.rows,M.w,M.h)}}
  for(const n of ['walk','idle'])ready(novaSprite(n),8,SPR_META)}
