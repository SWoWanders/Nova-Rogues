const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
await Promise.all(process.argv.slice(2).map(async arg=>{const [city,pts]=arg.split('@');const p=await b.newPage({viewport:{width:1200,height:760}});
p.on('pageerror',e=>console.log(city,'ERR',e.message,e.stack.split('\n')[1]));p.on('console',m=>{if(m.type()==='error')console.log(city,'C',m.text())});
await p.goto('file:///tmp/w/site/index.html');await p.waitForFunction(()=>window.__nr&&document.getElementById('title').style.display==='flex',null,{timeout:30000});
await p.click('#newBtn');await p.click('#mp [data-close]');await p.evaluate(c=>__nr.arrive(c),city);await p.waitForFunction(()=>__nr.scene()==='city',null,{timeout:30000});
await p.evaluate(()=>{__nr.calm(1e9);document.getElementById('hud').style.opacity=.0});
const bad=await p.evaluate(()=>{const n=__nr,s=n.BLD[0].door;return n.BLD.map(b=>{const q=n.findPath(s.x,s.y+4,b.door.x,b.door.y),e=q&&q.length?q[q.length-1]:null;return [b.id,b.pad?0:e?Math.round(Math.hypot(e.x-b.door.x,e.y-b.door.y)):-1]}).filter(d=>d[1]<0||d[1]>30)});console.log(city,'unreachable',JSON.stringify(bad));
for(const [i,q] of pts.split(';').entries()){const [x,y,z]=q.split(',').map(Number);await p.evaluate(([x,y,z])=>{const n=window.__nr;n.P.x=x;n.P.y=y;n.P.path=null;n.setZoom(z||1)},[x,y,z]);await p.waitForTimeout(400);await p.screenshot({path:`/tmp/w/u_${city}_${i}.jpg`,quality:80,type:'jpeg'})}
await p.close()}));await b.close()})()
