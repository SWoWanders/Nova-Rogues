// Two characters in one 3D scene, posed together and drawn as one cel picture, so their hands and bodies line up.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
THREE.ColorManagement.enabled = false;
export const T = THREE, V = THREE.Vector3, Q = THREE.Quaternion;
export const say = t => fetch('/log', { method: 'POST', body: String(t) }), save = (n, b) => fetch('/save/' + n, { method: 'POST', body: b });
const DIRS = [0, 45, 90, 135, 180, -135, -90, -45], rad = Math.PI / 180;
export const PPU = 46.34, ELEV = 32 * rad;

export const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
export const scene = new THREE.Scene(), stage = new THREE.Group(); scene.add(stage);
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 100);

const euler = (p, y, r) => new Q().setFromEuler(new THREE.Euler(p * rad, y * rad, r * rad, 'YXZ'));
const v3 = a => new V(a[0], a[1], a[2]);

export class Actor {
  static async load(name, id, bk = name) {
    const a = new Actor(); a.name = name; a.id = id;
    const g = await new GLTFLoader().parseAsync(await (await fetch(`/models/${name}.glb`)).arrayBuffer(), '');
    a.bake = await (await fetch(`/out/${bk}_bake.json`)).json(); a.raw = await (await fetch(`/out/${bk}_bake.bin`)).arrayBuffer();
    a.root = new THREE.Group(); a.root.add(g.scene); stage.add(a.root); a.b = {}; a.meshes = []; a.parts = {};
    g.scene.traverse(o => { if (o.isBone) a.b[o.name] = o; if (o.isMesh) { o.frustumCulled = false; a.meshes.push(o); a.parts[o.material.name.replace(name + '_', '')] = o } });
    a.root.updateMatrixWorld(true); a.r = {};
    for (const [n, b] of Object.entries(a.b)) a.r[n] = { q: b.getWorldQuaternion(new Q()), p: b.getWorldPosition(new V()), lq: b.quaternion.clone(), lp: b.position.clone() };
    a.len = (x, y) => a.r[x].p.distanceTo(a.r[y].p); a.D = {}; a.src = a.meshes.map(m => ({ color: m.material.color.clone(), map: m.material.map }));
    a.fingers = []; for (const s of ['Left', 'Right']) { if (!a.b[s + 'HandIndex1']) continue; const w = n => a.r[s + 'Hand' + n].p, f = w('Middle1').clone().sub(a.r[s + 'Hand'].p).normalize(), ac = w('Index1').clone().sub(w('Pinky1')).normalize(), palm = new V().crossVectors(f, ac).multiplyScalar(s === 'Left' ? 1 : -1).normalize();
      for (const fn of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) for (let i = 1; i <= 3; i++) { const d = w(fn + (i + 1)).clone().sub(w(fn + i)).normalize(), ax = new V().crossVectors(d, palm).normalize(); a.fingers.push({ b: a.b[s + 'Hand' + fn + i], s, fn, i, ax: ax.applyQuaternion(a.r[s + 'Hand' + fn + i].q.clone().invert()), q0: a.r[s + 'Hand' + fn + i].lq }) } }
    a.meshes.forEach(m => a.unfuse(m)); return a;
  }
  // the scans fuse hands to hips: cut that skin, so nothing stretches between them
  unfuse(m) {
    const names = m.skeleton.bones.map(b => b.name), grp = names.map(n => /^Left(Fore|Hand)/.test(n) ? 1 : /^Right(Fore|Hand)/.test(n) ? 2 : /Leg|Foot|Toe|Hips/.test(n) ? 3 : /^Tail/.test(n) ? 4 : 0);
    const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, N = si.count, dom = new Uint8Array(N), far = (a, b) => a !== b && a && b && !(a + b === 7);
    for (let i = 0; i < N; i++) { const w = [0, 1, 2, 3].map(k => sw.getComponent(i, k)), g = [0, 1, 2, 3].map(k => grp[si.getComponent(i, k)]), t = [0, 0, 0, 0, 0]; w.forEach((v, k) => t[g[k]] += v); let d = 1; for (let k = 2; k < 5; k++) if (t[k] > t[d]) d = k; if (t[d] < .02) continue; dom[i] = t[d] > .3 ? d : 0; if (dom[i]) { let s = 0; w.forEach((v, k) => { if (far(g[k], d)) w[k] = 0; s += w[k] }); w.forEach((v, k) => sw.setComponent(i, k, w[k] / s)) } }
    const ix = m.geometry.index.array, out = []; for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [dom[ix[i]], dom[ix[i + 1]], dom[ix[i + 2]]]; if (far(a, b) || far(b, c) || far(a, c)) continue; out.push(ix[i], ix[i + 1], ix[i + 2]) }
    this.cut = (this.cut || 0) + (ix.length - out.length) / 3; // drop loose crumbs of mesh
    const p = m.geometry.attributes.position, key = new Map(), par = [], find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i }, id = new Int32Array(N); for (let i = 0; i < N; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if (!key.has(k)) { key.set(k, par.length); par.push(par.length) } id[i] = key.get(k) }
    for (let i = 0; i < out.length; i += 3) { const a = find(id[out[i]]); par[find(id[out[i + 1]])] = a; par[find(id[out[i + 2]])] = a } const cnt = new Map(); for (let i = 0; i < out.length; i += 3) { const r = find(id[out[i]]); cnt.set(r, (cnt.get(r) || 0) + 1) }
    const keep = out.filter((_, i) => cnt.get(find(id[out[i - i % 3]])) >= Math.min(120, ix.length / 12)); this.isl = [...(this.isl || []), m.material.name + ':' + [...cnt.values()].sort((a, b) => b - a).slice(0, 9).join('/')];
    m.geometry.setIndex(keep); sw.needsUpdate = true;
  }
  // colours painted from the finished sprites; `yaw` is the way this actor mostly faces, whose painting then wins
  paint(yaw) {
    let off = 0; const buf = this.raw; const pri = DIRS.map(d => { const c = (1 + Math.cos((d - yaw) * rad)) / 2; return .015 + c ** 5 });
    this.meshes.forEach((m, mi) => {
      const N = this.bake.meshes[mi].n, W = new Float32Array(buf.slice(off, off + N * 32)); off += N * 32; const C = new Uint8Array(buf, off, N * 24); off += N * 24;
      const col = new Float32Array(N * 3), ok = new Float32Array(N), p = m.geometry.attributes.position;
      for (let i = 0; i < N; i++) { let s = 0, r = 0, g = 0, b = 0, best = 0; for (let d = 0; d < 8; d++) { const w = W[i * 8 + d] * pri[d]; if (w > best) best = w } if (best < 1e-7) continue;
        for (let d = 0; d < 8; d++) { const w = (W[i * 8 + d] * pri[d] / best) ** 5, o = (i * 8 + d) * 3; s += w; r += C[o] * w; g += C[o + 1] * w; b += C[o + 2] * w } col[i * 3] = r / s; col[i * 3 + 1] = g / s; col[i * 3 + 2] = b / s; ok[i] = best > 4e-4 ? 1 : .2 }
      // hidden or outline-side points take their neighbours' paint
      const key = new Map(), rep = new Int32Array(N); for (let i = 0; i < N; i++) { const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`; if (!key.has(k)) key.set(k, i); rep[i] = key.get(k) }
      const nb = new Map(), ix = m.geometry.index.array, link = (a, b) => { if (!nb.has(a)) nb.set(a, new Set()); nb.get(a).add(b) };
      for (let i = 0; i < ix.length; i += 3) { const a = rep[ix[i]], b = rep[ix[i + 1]], c = rep[ix[i + 2]]; link(a, b); link(b, a); link(b, c); link(c, b); link(a, c); link(c, a) }
      for (let i = 0; i < N; i++) if (ok[i] === 1 && ok[rep[i]] !== 1) { ok[rep[i]] = 1; for (let c = 0; c < 3; c++) col[rep[i] * 3 + c] = col[i * 3 + c] }
      let todo = [...new Set(rep)].filter(i => ok[i] < 1);
      for (let it = 0; it < 80 && todo.length; it++) { const next = [], set = []; for (const i of todo) { let n = 0, r = 0, g = 0, b = 0; for (const j of nb.get(i) || []) if (ok[j] === 1) { n++; r += col[j * 3]; g += col[j * 3 + 1]; b += col[j * 3 + 2] } if (n) set.push([i, r / n, g / n, b / n]); else next.push(i) } if (!set.length) break; for (const [i, r, g, b] of set) { col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b; ok[i] = 1 } todo = next }
      const f = this.src[mi].color; for (const i of todo) if (!ok[i]) { col[i * 3] = f.r * 255; col[i * 3 + 1] = f.g * 255; col[i * 3 + 2] = f.b * 255 }
      for (let i = 0; i < N; i++) { const j = rep[i]; for (let c = 0; c < 3; c++) col[i * 3 + c] = (ok[i] === 1 ? col[i * 3 + c] : col[j * 3 + c]) / 255 }
      m.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); m.userData.cel = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.userData.who = this.id;
    });
  }
  set(n, D) { const b = this.b[n]; if (!b) return; this.D[n] = D; b.parent.updateWorldMatrix(true, false); const pq = b.parent.getWorldQuaternion(new Q()); b.quaternion.copy(pq.invert().multiply(D).multiply(this.r[n].q)); b.updateMatrixWorld(true) }
  at(n, o = [0, 0, 0]) { const D = this.D[n] || this.D.Spine2; return this.b[n].getWorldPosition(new V()).add(v3(o).applyQuaternion(D)) }
  // hips: [x, height change, z], turn/bend/lean in degrees; the root turn is the way he faces
  body(p) {
    const R = euler(0, p.yaw, 0), h = this.b.Hips; const D0 = R.clone().multiply(euler(p.hp, p.hy, p.hr)); this.R = R;
    const pos = new V(p.x, this.r.Hips.p.y + p.y, p.z); h.parent.updateWorldMatrix(true, false); h.position.copy(h.parent.worldToLocal(pos)); this.set('Hips', D0);
    let D = D0; for (const s of ['Spine', 'Spine1', 'Spine2']) { D = D.clone().multiply(euler(p.sp / 3, p.sy / 3, p.sr / 3)); this.set(s, D) }
    D = D.clone().multiply(euler(p.np * .45, p.ny * .45, p.nr * .45)); this.set('Neck', D); D = D.clone().multiply(euler(p.np * .55, p.ny * .55, p.nr * .55)); this.set('Head', D);
    for (const s of ['Left', 'Right']) { const k = s === 'Left' ? 1 : -1, u = p['sh' + s[0]] || 0, f = p['sf' + s[0]] || 0; this.set(s + 'Shoulder', this.D.Spine2.clone().multiply(euler(0, -f * k, u * k))) }
    if (this.b.Tail1) { let t = this.D.Hips; for (const [i, n] of ['Tail1', 'Tail2', 'Tail3'].entries()) { t = t.clone().multiply(euler(-(p.hp + p.sp * .3) * (i ? 0 : 1) + (p.tp || 0), (p.ty || 0) * (1 + i * .5), 0)); this.set(n, t) } }
    if (this.b.EyeStalk_L) { this.set('EyeStalk_L', this.D.Head.clone().multiply(euler(p.ep || 0, 0, p.er || 0))); this.set('EyeStalk_R', this.D.Head.clone().multiply(euler(p.ep || 0, 0, p.er || 0))) }
  }
  aim(n, child, dir, base) { const d0 = this.r[child].p.clone().sub(this.r[n].p).normalize().applyQuaternion(base); this.set(n, new Q().setFromUnitVectors(d0, dir).multiply(base)) }
  limb(a, b, c, tgt, pole, base) {
    const S = this.b[a].getWorldPosition(new V()), l1 = this.len(a, b), l2 = this.len(b, c), d = tgt.clone().sub(S), L = Math.min(d.length(), (l1 + l2) * .995), z = d.normalize(), x = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * Math.max(L, .01)), cx = Math.max(-1, Math.min(1, x)), h = Math.sqrt(1 - cx * cx) * l1;
    const e = pole.clone().sub(z.clone().multiplyScalar(pole.dot(z))).normalize(), el = z.clone().multiplyScalar(cx * l1).add(e.multiplyScalar(h));
    this.aim(a, b, el.clone().normalize(), base); this.aim(b, c, z.clone().multiplyScalar(L).sub(el).normalize(), this.D[a]);
  }
  // hand: wrist goes to tgt; pole says where the elbow points; dir (optional) which way the hand points
  arm(s, tgt, pole, dir, roll = 0) { this.limb(s + 'Arm', s + 'ForeArm', s + 'Hand', tgt, pole, this.D[s + 'Shoulder']); if (roll) { const n = s + 'ForeArm', ax = this.b[s + 'Hand'].getWorldPosition(new V()).sub(this.b[n].getWorldPosition(new V())).normalize(); this.set(n, new Q().setFromAxisAngle(ax, roll * rad).multiply(this.D[n])) }
    const f = this.D[s + 'ForeArm']; if (dir) this.aim(s + 'Hand', s + 'HandEnd', dir.clone().normalize(), f); else this.set(s + 'Hand', f) }
  leg(s, foot, pitch, yaw, out = 0) { const Rf = this.R.clone().multiply(euler(0, yaw, 0)), k = s === 'Left' ? 1 : -1; const ank = foot.clone(); ank.y += this.r[s + 'Foot'].p.y;
    this.limb(s + 'UpLeg', s + 'Leg', s + 'Foot', ank, new V(k * (.12 + out), .05, 1).applyQuaternion(Rf), this.D.Hips); this.set(s + 'Foot', Rf.clone().multiply(euler(pitch, 0, 0))) }
  curl(s, deg, th = deg * .45) { for (const h of this.fingers) if (h.s === s) h.b.quaternion.copy(h.q0).multiply(new Q().setFromAxisAngle(h.ax, (h.fn === 'Thumb' ? th : deg) * [.75, 1, .8][h.i - 1] * rad)) }
}

// smooth curve through [frame, value] keys; `loop` = [from, to] is handled by giving matching keys
export function curve(keys, f) {
  const n = keys.length; if (f <= keys[0][0]) return keys[0][1]; if (f >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] < f) i++;
  const [x0, y0] = keys[i], [x1, y1] = keys[i + 1], h = x1 - x0, u = (f - x0) / h, s = (y1 - y0) / h, m = j => { if (j <= 0 || j >= n - 1) return 0; const a = (keys[j][1] - keys[j - 1][1]) / (keys[j][0] - keys[j - 1][0]), b = (keys[j + 1][1] - keys[j][1]) / (keys[j + 1][0] - keys[j][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b) };
  const a = m(i), b = m(i + 1), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * a + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * h * b;
}

/* ---------- drawing ---------- */
let RT = null; const idMat = new Map(), nz = c => { const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }); return m };
const depthMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); depthMat.blending = THREE.NoBlending;
export function camera(w, h, px, py, ppu) { // w x h game pixels, ground point at px,py
  const a = w / ppu, b = h / ppu; cam.left = -px / ppu; cam.right = a - px / ppu; cam.top = py / ppu; cam.bottom = -(b - py / ppu); const D = 8; cam.position.set(0, Math.sin(ELEV) * D, Math.cos(ELEV) * D); cam.lookAt(0, 0, 0); cam.near = D - 4; cam.far = D + 4; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
const disc = r => { const o = []; for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (x * x + y * y <= r * r + .01) o.push([x, y]); return o };
export function shot(w, h, { SS = 2, out = 2, ol = 1.9, il = 1.05, ink = [24, 20, 26], only = 0 } = {}) {
  const W = w * out * SS, H = h * out * SS, k = SS * out / 4; if (!RT || RT[0].width !== W || RT[0].height !== H) { RT && RT.forEach(r => r.dispose()); RT = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(W, H, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter })) }
  const ms = []; stage.traverseVisible(o => { if (o.isMesh) ms.push(o) }); const px = [0, 1, 2].map(() => new Uint8Array(W * H * 4));
  const pass = (i, f, c, a) => { for (const m of ms) m.material = f(m); renderer.setClearColor(c, a); renderer.setRenderTarget(RT[i]); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(RT[i], 0, 0, W, H, px[i]) };
  pass(0, m => m.userData.cel, 0, 0); pass(1, () => depthMat, 0xffffff, 1);
  pass(2, m => { const c = (m.userData.who << 16) | ((m.userData.line || 0) << 8); if (!idMat.has(c)) idMat.set(c, nz(c)); return idMat.get(c) }, 0, 0); renderer.setRenderTarget(null);
  const n = W * H, C = px[0], Dp = px[1], I = px[2], inside = new Uint8Array(n), who = new Uint8Array(n), dep = new Float32Array(n).fill(2), at = new Int32Array(n);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, i = y * W + x; at[i] = s; if (C[s + 3] < 128) continue; inside[i] = 1; who[i] = I[s]; dep[i] = (Dp[s] + Dp[s + 1] / 256 + Dp[s + 2] / 65536) / 256 * 8 }
  const inkm = new Uint8Array(n), own = new Uint8Array(n), so = disc(ol * k), io = disc(il * k), th = .075;
  const stamp = (x, y, off, o) => { for (const [dx, dy] of off) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) { const j = Y * W + X; if (!inkm[j]) { inkm[j] = 1; own[j] = o } } } };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!inside[i]) continue; let e = 0; for (const j of [i - 1, i + 1, i - W, i + W]) { if (!inside[j]) { e = 2; break } if (who[i] !== who[j] && dep[i] < dep[j]) e = 2; else if (dep[i] < dep[j] - th) e = Math.max(e, 1) } if (e) stamp(x, y, e === 2 ? so : io, who[i]) }
  const w2 = w * out, h2 = h * out, img = new ImageData(w2, h2), d = img.data;
  for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { let r = 0, g = 0, b = 0, a = 0; for (let v = 0; v < SS; v++) for (let u = 0; u < SS; u++) { const i = (y * SS + v) * W + x * SS + u; if (only && (inkm[i] ? own[i] : who[i]) !== only) continue; if (inkm[i]) { r += ink[0]; g += ink[1]; b += ink[2]; a++ } else if (inside[i]) { const s = at[i]; r += C[s]; g += C[s + 1]; b += C[s + 2]; a++ } }
    if (a) { const q = (y * w2 + x) * 4; d[q] = r / a; d[q + 1] = g / a; d[q + 2] = b / a; d[q + 3] = a / (SS * SS) * 255 } }
  return img;
}
export const blob = c => new Promise(r => c.toBlob(r, 'image/png'));
export const project = (p, w, h) => { const q = p.clone().project(cam); return { x: (q.x + 1) / 2 * w, y: (1 - q.y) / 2 * h } };
