// Renders townsfolk GLBs through the cel studio, headless: a 20-frame walk (8 directions) and a 48-frame breathing idle.
// node render_folk.js <glb folder> <out folder> [--preview] name name ...
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), pv = argv.includes('--preview'), [DIR, OUT, ...names] = argv.filter(a => a !== '--preview');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const NAME of names) {
    const p = await b.newPage({ viewport: { width: 1000, height: 700 } });
    p.on('console',m=>console.log(m.text()));p.on('pageerror', e => console.log('pageerror', e.message));
    await p.goto('http://127.0.0.1:8765/rstudio.html'); await p.waitForFunction(() => window.__X, null, { timeout: 60000 });
    const side = JSON.parse(fs.readFileSync(`${DIR}/${NAME}.json`)), b64 = fs.readFileSync(`${DIR}/${NAME}.glb`).toString('base64');
    const res = await p.evaluate(async ({ NAME, side, b64, pv, OVR }) => {
      const X = window.__X, $ = X.$, T = X.THREE;
      const g = await new X.GLTFLoader().parseAsync(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer, '');
      g.scene.traverse(o=>{const m=o.material;if(!m)return;for(const a of [].concat(m)){console.log(a.name,!!a.map,!!a.emissiveMap);if(/eye_R|eye_L|chest|brain/.test(a.name)){if(a.emissiveMap&&!a.map)a.map=a.emissiveMap;if(/eye_R/.test(a.name)){a.map=null;a.color.set('#8ff0e8')}if(/eye_L/.test(a.name)){a.map=null;a.color.set('#3f8f96')}if(/chest/.test(a.name)){a.map=null;a.color.set('#4aa3a0')}a.emissive&&a.emissive.set('#000');}}});X.setModel(g.scene, NAME, []);
      const set = (id, v) => { const e = $(id); if (e.type === 'checkbox') e.checked = v; else e.value = String(v); e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')) };
      const Z = 3, elev = 32, E = elev * Math.PI / 180;
      set('dirs', 8); set('cw', 96 * Z); set('ch', 120 * Z); set('elev', elev); set('piv', 13); set('handL', 'relaxed'); set('handR', 'relaxed'); set('fl', .4); set('pal', side.palette.join(', ')); set('ol', 1.5); set('il', 1); 
      for (const [k, v] of Object.entries(OVR)) set(k, v);
      const P = X.profile(); P.scale = 46.34 * X.restH * (Math.cos(E) + .3 * Math.sin(E)) / 120;   // same pixels per metre as Nova
      const ppu = X.camSetup(P), pi = X.getPalette(P), ds = X.dirSet();
      const fix = fr => { const w=fr.w,im=fr.i;w[1]-=.08;w[2]-=.02;im[1]-=.025;return fr;   // knees and feet straight under the hips, chin up a touch
        for (const [h, k, a, he, t, s] of [[23, 25, 27, 29, 31, 1], [24, 26, 28, 30, 32, -1]]) { const hx = w[3 * h], dk = hx - w[3 * k], da = hx - s * .012 - w[3 * a]; w[3 * k] += dk; im[2 * k] += dk * .3; for (const j of [a, he, t]) { w[3 * j] += da; im[2 * j] += da * .3 } }
        w[1] -= .05; w[2] -= .015; im[1] -= .015; return fr };
      const mk = (n, r) => { const c = document.createElement('canvas'); c.width = P.W * n; c.height = P.H * r; return c };
      const keys = [0, 1, 2, 3].map(k => k * Math.PI / 2);
      X.setSource({ fps: 4, frames: keys.map(ph => fix(X.synthPose('walk', ph))), start: 0, loop: true, synthetic: true, name: 'Walk', id: 'walk' });
      const rig = X.rig, bk = X.baked, D = rig.drv.length, K = 4, q = new T.Quaternion();
      // wide coats: hold the arms a little further out so they don't sink into the body
      const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      const tb = ['Tail1', 'Tail2'].map(k => g.scene.getObjectByName(k)).filter(Boolean), tail = a => tb.forEach((o, i) => o.rotation.set(0, .32 * Math.sin(a - i * .9), .06 * Math.cos(a)));
      const pose = u => { const i = Math.floor(u), t = u - i;
        for (let j = 0; j < D; j++) { const Q = [-1, 0, 1, 2].map(o => { const k = ((i + o) % K + K) % K; return Array.from(bk.q[j].slice(k * 4, k * 4 + 4)) });
          for (const a of [0, 2, 3]) if (Q[a].reduce((s, v, c) => s + v * Q[1][c], 0) < 0) Q[a] = Q[a].map(v => -v);
          rig.drv[j].quaternion.copy(q.fromArray([0, 1, 2, 3].map(c => cr(Q[0][c], Q[1][c], Q[2][c], Q[3][c], t))).normalize()) }
        const ps = [-1, 0, 1, 2].map(o => { const k = ((i + o) % K + K) % K; return Array.from(bk.p.slice(k * 3, k * 3 + 3)) });
        X.map.hips.position.fromArray([0, 1, 2].map(c => cr(ps[0][c], ps[1][c], ps[2][c], ps[3][c], t))); X.applyHands(); tail(Math.PI / 2 * u) };
      const NW = 1, order = pv ? ds.filter((d, i) => [0, 1, 2, 4].includes(i)) : ds;
      const walk = mk(NW, order.length), wx = walk.getContext('2d');
      for (let f = 0; f < NW; f++) {  order.forEach((d, r) => wx.putImageData(X.celFrame(P, d[1], pi), f * P.W, r * P.H)) }
      const NI = pv ? 1 : 48, idS = pv ? ds.filter((d, i) => [0, 1, 2, 4].includes(i)) : true ? ds : ds.filter((d, i) => [0, 1, 2, 6, 7].includes(i));
      X.setSource({ fps: 24, frames: Array.from({ length: NI }, (_, i) => fix(X.synthPose('idle', 2 * Math.PI * i / NI))), start: 0, loop: true, synthetic: true, name: 'Idle', id: 'idle' });
      const idle = mk(NI, idS.length), ix = idle.getContext('2d'), bi = X.baked;
      for (let f = 0; f < NI; f++) { rig.drv.forEach((bn, j) => bn.quaternion.fromArray(bi.q[j], f * 4)); X.map.hips.position.fromArray(bi.p, f * 3); X.applyHands(); tail(2 * Math.PI * f / NI); idS.forEach((d, r) => ix.putImageData(X.celFrame(P, d[1], pi), f * P.W, r * P.H)) }
      return { walk: walk.toDataURL(), idle: idle.toDataURL(), meta: { name: NAME, W: P.W, H: P.H, ppu, pivot: { x: 48, y: 104 }, walkDirs: order.map(d => d[0]), idleDirs: idS.map(d => d[0]), walkFrames: NW, idleFrames: NI, fps: 24, height: side.height, leg: side.leg, palette: side.palette } };
    }, { NAME, side, b64, pv, OVR: JSON.parse(process.env.OVR || '{}') });
    for (const k of ['walk', 'idle']) fs.writeFileSync(`${OUT}/${NAME}_${k}.png`, Buffer.from(res[k].split(',')[1], 'base64'));
    fs.writeFileSync(`${OUT}/${NAME}_meta.json`, JSON.stringify(res.meta)); console.log(NAME, res.meta.ppu.toFixed(2)); await p.close();
  }
  await b.close();
})();
