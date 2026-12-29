// Small props with the same flat two-tone paint: crowbar, stun prod, padded cosh, Nova's coin pouch.
import * as THREE from 'three';
const cel=(a,b,h)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{a:{value:new THREE.Color(a)},b:{value:new THREE.Color(b)},h:{value:new THREE.Color(h)}},vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;uniform vec3 a,b,h;void main(){float d=dot(normalize(n),normalize(vec3(-.5,.75,.55)));gl_FragColor=vec4(d>.86?h:d>.15?a:b,1.);}'});
const V=THREE.Vector3;
export function makeProp(kind,who){
  const g=new THREE.Group(),add=(geo,m,line=1)=>{const o=new THREE.Mesh(geo,m);o.frustumCulled=false;o.userData={cel:m,who,line};g.add(o);return o};
  const cyl=(r0,r1,y0,y1,m,s=14)=>{const c=add(new THREE.CylinderGeometry(r1,r0,y1-y0,s),m);c.position.y=(y0+y1)/2;return c};
  if(kind==='crowbar'){const st=cel('#5d646e','#363b44','#a9b3bd'),rd=cel('#b8402f','#7c2520','#e0705a');
    const p=[[0,-.16],[0,.0],[0,.2],[0,.4],[.012,.475],[.06,.515],[.11,.49],[.135,.44]].map(q=>new V(q[0],q[1],0));add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),48,.021,10),st);cyl(.027,.027,-.09,.07,rd);const t=add(new THREE.BoxGeometry(.055,.07,.016),st);t.position.set(.142,.42,0);t.rotation.z=.25;const e=add(new THREE.BoxGeometry(.05,.07,.016),st);e.position.y=-.18}
  if(kind==='prod'){const gr=cel('#3b3f4a','#23262e','#6e7685'),yl=cel('#d9a52c','#9a6c1a','#f6d674'),st=cel('#8f9aa6','#58616c','#d5dee6'),tl=cel('#4fe3d2','#25a89c','#d6fff8');
    cyl(.034,.03,-.12,.12,gr);cyl(.036,.036,.1,.135,yl);const a=new THREE.Group(),b=new THREE.Group();g.add(a);g.add(b);const mk=(par,r,y0,y1,m)=>{const c=cyl(r,r,y0,y1,m);par.add(c);return c};mk(a,.022,0,.17,st);mk(b,.016,0,.17,st);mk(b,.03,.16,.19,yl);for(const s of [-1,1]){const c=mk(b,.0085,.18,.25,tl);c.position.x=s*.022}
    g.ext=e=>{a.position.y=-.04+.165*e;b.position.y=-.05+.32*e};g.tip=e=>new V(0,.2+.32*e,0)}
  if(kind==='cosh'){const lt=cel('#7a4a2a','#4c2c1b','#b67b4a'),bk=cel('#33303a','#1f1d25','#625d6c'),br=cel('#c79a3c','#8a6420','#f0d283');
    cyl(.028,.026,-.12,.1,bk);cyl(.034,.034,.09,.115,br);const pts=[[.026,.11],[.04,.17],[.058,.25],[.066,.33],[.06,.39],[.038,.43],[0,.445]].map(q=>new THREE.Vector2(...q));add(new THREE.LatheGeometry(pts,18),lt);cyl(.066,.068,.285,.3,bk)}
  if(kind==='cosh')g.scale.setScalar(1.35);if(kind==='crowbar')g.scale.setScalar(1.12);
  if(kind==='pouch'){const lt=cel('#a8713a','#6e4522','#d8a868'),br=cel('#e6c04e','#a37d22','#fff0a8');const s=add(new THREE.SphereGeometry(.07,16,12),lt);s.scale.set(1,1.05,.8);cyl(.028,.05,.05,.1,lt);cyl(.036,.036,.055,.07,br)}
  return g}// hats for Nova's disguises, in head space: y=0 is the hairline ring, crown up, face toward +z
export function makeHat(kind,who){
  const g=new THREE.Group(),add=(geo,m,line=2)=>{const o=new THREE.Mesh(geo,m);o.frustumCulled=false;o.userData={cel:m,who,line};g.add(o);return o};
  const lathe=(pts,m,sx=1,sz=1.18)=>{const o=add(new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),28),m);o.scale.set(sx,1,sz);return o};
  if(kind==='docker'){const n=cel('#12305e','#0b1c3c','#24508c');lathe([[.105,-.03],[.12,.0],[.142,.04],[.135,.075],[.09,.1],[0,.108]],n);const b=add(new THREE.SphereGeometry(.085,16,8),n);b.scale.set(1,.16,.75);b.position.set(0,-.012,.125)}
  if(kind==='trader'){const c=cel('#6f1d48','#4c1235','#7f2a57'),y=cel('#e2a02c','#b5761c','#f3c25a');lathe([[.098,-.01],[.2,.0],[.235,.022],[.2,.012],[.1,.012]],c);lathe([[.112,.0],[.112,.045]],y);lathe([[.11,.04],[.1,.13],[.07,.15],[.03,.135],[0,.13]],c)}
  if(kind==='local'){const t=cel('#1f6a5c','#12463e','#2f8a78'),r=cel('#b8302a','#7e1f1d','#d5554a'),w=cel('#f0dfae','#c9b27c','#fff3cf');lathe([[.115,-.035],[.122,.0]],t);lathe([[.123,.0],[.122,.03]],w);lathe([[.122,.03],[.112,.06]],r);lathe([[.113,.058],[.08,.105],[0,.125]],t);const p=add(new THREE.SphereGeometry(.03,12,10),w);p.position.y=.14;for(const s of [-1,1]){const f=add(new THREE.SphereGeometry(.05,12,10),t);f.scale.set(.35,1.5,.9);f.position.set(s*.107,-.075,.0)}}
  if(kind==='clerk'){const d=cel('#5a5a60','#3a3a42','#77777e'),r=cel('#c22a2a','#871a1d','#e04a44'),k=cel('#1d1b22','#121016','#48454f');lathe([[.112,-.03],[.114,.015]],r);lathe([[.114,.014],[.165,.055],[.16,.075],[.08,.09],[0,.092]],d);const b=add(new THREE.SphereGeometry(.09,16,8),k);b.scale.set(1,.16,.7);b.position.set(0,-.03,.125);b.rotation.x=.25}
  return g}