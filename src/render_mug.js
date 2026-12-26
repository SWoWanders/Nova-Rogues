// Renders a mugger's walk, idle (with blinks and glances) and alert (wide eyes) sheets; eye states are texture swaps, Sluggo's eye stalks sway.
// Renders a character's walk (4 key poses blended at 24 fps) + idle sheets through the cel studio, headless.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs');
(async () => {
  const out = process.argv[2], NAME = process.argv[3] || 'nova', GLB = process.argv[4] || '/nova.glb';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()) });
  p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto('http://127.0.0.1:8765/rstudio.html');
  await p.waitForFunction(() => window.__X, null, { timeout: 60000 });
  const res = await p.evaluate(async (OVR) => { const GLB = OVR.__GLB;
    const X = window.__X, $ = X.$, T = X.THREE;
    const buf = await (await fetch(GLB)).arrayBuffer();
    const g = await new X.GLTFLoader().parseAsync(buf, '');
    X.setModel(g.scene, GLB.slice(1), g.animations || []);
    const eyeTex = {}, EYES = OVR.__eyes;
    if (EYES) for (const k of ['open','half','closed','lookL','lookR','wide','wideL','wideR']) {
      const im = new Image(); im.src = EYES + k + '.png'; await im.decode(); const t = new T.Texture(im); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.needsUpdate = true; eyeTex[k] = t }
    let headMesh = null; g.scene.traverse(o => { if (o.isMesh && /_head$/.test(o.material.name || '')) headMesh = o });
    const stalks = ['EyeStalk_L', 'EyeStalk_R'].map(n => g.scene.getObjectByName(n)).filter(Boolean);
    const maskCache = {};
    const setEye = k => { if (!EYES || !headMesh) return; const e = X.celMats.get(headMesh); if (!e) { window.__eyeMiss = 1; return }
      const t = eyeTex[k]; e.basic.map = t; e.basic.needsUpdate = true;
      if (!maskCache[k]) { const fake = headMesh.material.clone(); fake.map = t; maskCache[k] = X.maskMat(fake) } e.mask = maskCache[k] };
    const sway = (a, b) => { if (stalks[0]) { stalks[0].rotation.set(b, 0, a); stalks[1].rotation.set(b, 0, -a * 0.8 + 0.02) } };
    const set = (id, v) => { const e = $(id); if (e.type === 'checkbox') e.checked = v; else e.value = String(v); e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')) };
    set('dirs', 8); set('cw', 96); set('ch', 120); set('elev', 40); set('scale', 70); set('piv', 13);
    set('handL', 'relaxed'); set('handR', 'relaxed');
    for (const [k, v] of Object.entries(OVR)) if (!k.startsWith('__')) set(k, v);
    // same world scale as Nova (46.3 px per metre): the studio fits the model's own height, so scale by height
    if (OVR.__ppu) { const e = (+$('elev').value) * Math.PI / 180, rh = X.restH; set('scale', Math.round(OVR.__ppu * rh * (Math.cos(e) + 0.3 * Math.sin(e)) / 120 * 100)) }
    const P = X.profile(), ppu = X.camSetup(P), pi = X.getPalette(P), ds = X.dirSet();
    const sheet = (nF) => { const c = document.createElement('canvas'); c.width = P.W * nF; c.height = P.H * ds.length; return c };
    // SWoWanders 2026-12-19: legs read bow/A-framed (feet wider than hips). Put knees and feet straight under the hip joints
    // in the front view (lateral x only), keeping the stride from the synthetic pose. FOOT_IN pulls feet a touch toward the midline.
    const FOOT_IN = +(OVR.__footIn ?? 0.012);
    const fixLegs = fr => { const w = fr.w, im = fr.i;
      for (const [h, k, a, he, t, sgn] of [[23, 25, 27, 29, 31, 1], [24, 26, 28, 30, 32, -1]]) {
        const hx = w[3 * h], dk = hx - w[3 * k], da = hx - sgn * FOOT_IN - w[3 * a];
        w[3 * k] += dk; im[2 * k] += dk * .3;
        for (const j of [a, he, t]) { w[3 * j] += da; im[2 * j] += da * .3 }
      }
      // face brightening: lift the chin a little so the top-down camera sees the face, not just the hair
      if (OVR.__noLegFix) return fr; const UP = +(OVR.__chinUp || 0); w[1] -= UP; w[2] -= UP * 0.3; im[1] -= UP * .3;
      return fr };
    // ---- walk: 4 key poses, blended ----
    const keys = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2];   // Pass (mirrored), Step A, Pass, Step B
    X.setSource({ fps: 4, frames: keys.map(ph => fixLegs(X.synthPose('walk', ph))), start: 0, loop: true, synthetic: true, name: 'Walk keys', id: 'walk' });
    const rig = X.rig, bk = X.baked, D = rig.drv.length, K = 4;
    const NW = +(window.__NW || 20);  // 0.833 s cycle at 24 fps
    const cr = (p0, p1, p2, p3, t) => 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
    const walk = sheet(NW), wx = walk.getContext('2d');
    const q = new T.Quaternion();
    for (let f = 0; f < NW; f++) {
      const u = f / NW * K, i = Math.floor(u), t = u - i;
      for (let j = 0; j < D; j++) {
        const Qs = [-1, 0, 1, 2].map(o => { const k = ((i + o) % K + K) % K; return Array.from(bk.q[j].slice(k * 4, k * 4 + 4)) });
        for (let a = 0; a < 4; a++) if (a !== 1) { const d = Qs[a].reduce((s, v, c) => s + v * Qs[1][c], 0); if (d < 0) Qs[a] = Qs[a].map(v => -v) }
        const r = [0, 1, 2, 3].map(c => cr(Qs[0][c], Qs[1][c], Qs[2][c], Qs[3][c], t));
        q.fromArray(r).normalize(); rig.drv[j].quaternion.copy(q);
      }
      const ps = [-1, 0, 1, 2].map(o => { const k = ((i + o) % K + K) % K; return Array.from(bk.p.slice(k * 3, k * 3 + 3)) });
      X.map.hips.position.fromArray([0, 1, 2].map(c => cr(ps[0][c], ps[1][c], ps[2][c], ps[3][c], t)));
      X.applyHands(); setEye('open'); const wp = 2 * Math.PI * f / NW; sway(0.10 * Math.sin(wp), -0.10 * Math.cos(2 * wp));
      for (let d = 0; d < ds.length; d++) wx.putImageData(X.celFrame(P, ds[d][1], pi), f * P.W, d * P.H);
    }
    // ---- idle breathing: 2 s at 24 fps ----
    const NI = +(OVR.__ni || 48);
    X.setSource({ fps: 24, frames: Array.from({ length: NI }, (_, i) => fixLegs(X.synthPose('idle', 2 * Math.PI * i / NI))), start: 0, loop: true, synthetic: true, name: 'Idle', id: 'idle' });
    const idle = sheet(NI), ix = idle.getContext('2d'), bi = X.baked;
    for (let f = 0; f < NI; f++) {
      rig.drv.forEach((bn, j) => bn.quaternion.fromArray(bi.q[j], f * 4)); X.map.hips.position.fromArray(bi.p, f * 3); X.applyHands();
      const u = f / NI; setEye(u < .16 ? 'open' : u < .36 ? 'lookL' : u < .46 ? 'open' : u < .48 ? 'half' : u < .52 ? 'closed' : u < .54 ? 'half' : u < .66 ? 'open' : u < .86 ? 'lookR' : 'open');
      sway(0.12 * Math.sin(2 * Math.PI * u) + (u > .16 && u < .36 ? 0.10 : u > .66 && u < .86 ? -0.10 : 0), 0.05 * Math.sin(4 * Math.PI * u));
      for (let d = 0; d < ds.length; d++) ix.putImageData(X.celFrame(P, ds[d][1], pi), f * P.W, d * P.H);
    }
    // ---- alert: spotted Nova, eyes wide, stalks stand up and tremble (1 s) ----
    const NA = 24, alert = sheet(NA), ax2 = alert.getContext('2d');
    for (let f = 0; f < NA; f++) {
      rig.drv.forEach((bn, j) => bn.quaternion.fromArray(bi.q[j], (f % NI) * 4)); X.map.hips.position.fromArray(bi.p, (f % NI) * 3); X.applyHands();
      setEye(f < 10 ? 'wide' : f < 17 ? 'wideL' : 'wideR'); sway(0.05 * Math.sin(2 * Math.PI * f / 6), -0.22);
      for (let d = 0; d < ds.length; d++) ax2.putImageData(X.celFrame(P, ds[d][1], pi), f * P.W, d * P.H);
    }
    // stride: hip-to-ankle geometry of the synthetic walk (legs 0.86 m, amplitude 0.40 rad) => step = 2*0.86*sin(.40)
    return { eyeMiss: !!window.__eyeMiss, stalks: stalks.length, head: !!headMesh, walk: walk.toDataURL('image/png'), idle: idle.toDataURL('image/png'), alert: alert.toDataURL('image/png'), meta: { alertFrames: NA, W: P.W, H: P.H, ppu, pivot: { x: P.W / 2, y: Math.round(P.H * (1 - P.piv)) }, dirs: ds.map(d => d[0]), walkFrames: NW, idleFrames: NI, fps: 24, restH: X.restH, palette: pi.pal } };
  }, Object.assign(JSON.parse(process.env.OVR || '{}'), { __GLB: GLB }));
  for (const k of ['walk', 'idle', 'alert']) fs.writeFileSync(`${out}/${NAME}_${k}.png`, Buffer.from(res[k].split(',')[1], 'base64'));
  fs.writeFileSync(`${out}/${NAME}_meta.json`, JSON.stringify(res.meta, null, 1));
  console.log(JSON.stringify(res.meta).slice(0,80), 'eyeMiss', res.eyeMiss, 'stalks', res.stalks, 'head', res.head);
  await b.close();
})();
