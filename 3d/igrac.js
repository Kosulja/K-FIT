// K-FIT 3D igrač: naš kostur, naši pokreti, naša oprema.
// Modeli tijela i anatomska karta mišića: TalktoFit 3D Exercises (MIT), vidi LICENSE-modeli-tijela.txt.
import * as THREE from './three.module.min.js';

export const V3 = THREE.Vector3, Q = THREE.Quaternion;
const rad = d => d * Math.PI / 180;
/* smjer u svijetu: a = kut od okomice prema naprijed (+z), b = otklon u stranu (s: -1 lijevo, +1 desno) */
export const dir = (a, b = 0, s = 1) => new V3(s * Math.sin(rad(b)), Math.cos(rad(a)) * Math.cos(rad(b)), Math.sin(rad(a)) * Math.cos(rad(b))).normalize();
export const v = (x, y, z) => new V3(x, y, z);
/* rotacija koja bazu (a1,b1) prevodi u bazu (a2,b2): a je glavna os, b sporedna */
export function basisQ(a1, b1, a2, b2) {
  const m = (a, b) => { const x = a.clone().normalize(), z = new V3().crossVectors(x, b).normalize(), y = new V3().crossVectors(z, x); return new THREE.Matrix4().makeBasis(x, y, z); };
  const M1 = m(a1, b1), M2 = m(a2, b2);
  return new Q().setFromRotationMatrix(M2.multiply(M1.transpose()));
}
const from = (a, b) => new Q().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
/* stopalo: nagib (+ = peta gore, prsti prema dolje), zakret oko okomice, nagib u stranu */
export const footQ = (pitch = 0, yaw = 0, roll = 0) => new Q().setFromEuler(new THREE.Euler(rad(pitch), rad(yaw), rad(roll), 'YXZ'));

export async function loadBody(base, sex) {
  const [meta, bin] = await Promise.all([
    fetch(`${base}/tijelo-${sex}.json`).then(r => r.json()),
    fetch(`${base}/tijelo-${sex}.bin`).then(r => r.arrayBuffer())]);
  const L = meta.layout, g = (k, T) => new T(bin, L[k][0], L[k][1] / T.BYTES_PER_ELEMENT);
  const b = { meta, ref: g('ref', Float32Array), refP: g('refP', Float32Array), w: g('w', Float32Array), wP: g('wP', Float32Array),
    bones: g('bones', Uint8Array), spans: g('spans', Uint8Array), weld: g('weld', Uint16Array), uv: g('uv', Uint16Array), idx: g('idx', Uint16Array), mus: {} };
  for (const [name, key] of Object.entries(meta.muscles)) b.mus[name] = { i: g(`m_${key}_i`, Uint16Array), w: g(`m_${key}_w`, Uint8Array) };
  const P = {}; for (const k in meta.pivot) P[k] = new V3(...meta.pivot[k]);
  for (const s of 'LR') P['foot' + s].set(P['foot' + s].x, 0.085, -0.035); // gležanj
  P.top = new V3(0, P.head.y + .2, P.head.z + .02);
  b.P = P; b.H = {};
  for (const s of 'LR') {
    const gr = meta.hand['grip' + s], pa = meta.hand['palm' + s];
    b.H['grip' + s] = { c: new V3(...gr.c), fwd: new V3(...gr.fwd), ax: new V3(1, 0, 0) };
    b.H['palm' + s] = { c: new V3(...pa.c), fwd: new V3(...pa.fwd), n: new V3(0, 0, 1) };
  }
  b.tex = await new THREE.TextureLoader().loadAsync(`${base}/koza-${sex}.jpg`);
  b.tex.colorSpace = THREE.SRGBColorSpace; b.tex.flipY = false; b.tex.anisotropy = 4;
  return b;
}

function ik2(A, C, la, lb, hint) {
  const d = C.clone().sub(A); let L = d.length(); L = Math.min(L, la + lb - 1e-4); L = Math.max(L, Math.abs(la - lb) + 1e-4);
  const u = d.clone().normalize(), x = (la * la - lb * lb + L * L) / (2 * L), h = Math.sqrt(Math.max(0, la * la - x * x));
  let n = hint.clone().sub(u.clone().multiplyScalar(hint.dot(u)));
  if (n.lengthSq() < 1e-8) n = new V3(0, 0, 1).sub(u.clone().multiplyScalar(u.z));
  n.normalize();
  return A.clone().add(u.multiplyScalar(x)).add(n.multiplyScalar(h));
}

export class Player {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.r.setPixelRatio(Math.min(2, devicePixelRatio)); this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.05;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(28, 1, .1, 40);
    this.scene.add(new THREE.HemisphereLight(0xf3e7d6, 0x2a1715, 1.25));
    const key = new THREE.DirectionalLight(0xfff4ea, 2.6); key.position.set(2.2, 4.2, 3); this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xe5d2ba, .55); fill.position.set(-3, 1.5, 2); this.scene.add(fill);
    const rim = new THREE.DirectionalLight(0xd0485a, 2.0); rim.position.set(-2.5, 2.5, -3); this.scene.add(rim);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.98, .99, 128), new THREE.MeshBasicMaterial({ color: 0xE5D2BA, transparent: true, opacity: .1 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .001; this.scene.add(ring); this.ring = ring;
    const sc = document.createElement('canvas'); sc.width = sc.height = 128; const cx = sc.getContext('2d'), gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = .002; this.scene.add(this.shadow);
    this.props = new THREE.Group(); this.scene.add(this.props);
    this.yaw = rad(55); this.pitch = rad(10); this.dist = 4.2; this.center = new V3(0, .85, 0);
    this.accent = new THREE.Color('#d42a3b'); this.badc = new THREE.Color('#ff8a33'); this.base = new THREE.Color('#ddd2c6');
    this.smooth = .045; this.mi = {};
    this._drag(canvas);
  }
  _drag(c) {
    let px = null, py = null;
    c.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (px == null) return; this.yaw -= (e.clientX - px) * .01; this.pitch = Math.max(-.15, Math.min(1.25, this.pitch + (e.clientY - py) * .006)); px = e.clientX; py = e.clientY; this.userTurned = true; });
    c.addEventListener('pointerup', () => px = null); c.addEventListener('pointercancel', () => px = null);
  }
  setBody(b, rig = 'grip') {
    const same = this.mesh && this.mesh.userData.b === b;
    this.b = b; this.rig = rig; this.refA = rig == 'palm' ? b.refP : b.ref; this.wA = rig == 'palm' ? b.wP : b.w;
    if (same) return;
    if (this.mesh) { this.scene.remove(this.mesh); this.mesh.geometry.dispose(); }
    const n = b.weld.length, ns = b.spans.length, geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.col = new Float32Array(n * 3).fill(1); this.glo = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2); for (let i = 0; i < n * 2; i++) uv[i] = b.uv[i] / 65535;
    const A = (a, k) => new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', A(this.pos, 3)); geo.setAttribute('normal', A(this.nor, 3)); geo.setAttribute('color', A(this.col, 3)); geo.setAttribute('glow', A(this.glo, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(b.idx, 1));
    const mat = new THREE.MeshStandardMaterial({ map: b.tex, vertexColors: true, roughness: .58, metalness: .04 });
    mat.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow;\nvarying vec3 vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow;');
    };
    this.mesh = new THREE.Mesh(geo, mat); this.mesh.frustumCulled = false; this.mesh.userData.b = b; this.scene.add(this.mesh);
    this.sv = new Float32Array(ns * 3); this.sn = new Float32Array(ns * 3); this.sw = new Float32Array(ns); this.sb = new Float32Array(ns);
    this.vid = new Uint32Array(b.w.length); let k = 0; for (let i = 0; i < ns; i++) for (let j = 0; j < b.spans[i]; j++) this.vid[k++] = i;
    const J = b.meta.joints; this.ji = Object.fromEntries(J.map((n, i) => [n, i]));
    this.jq = J.map(() => new Q()); this.jt = J.map(() => new V3()); this.sq = null; this.st = null;
  }
  at(name, p) { const i = this.ji[name]; return p.clone().applyQuaternion(this.jq[i]).add(this.jt[i]); }
  /* točke u (izglađenoj) prikazanoj pozi */
  handAt(s) { const H = this.b.H[(this.rig == 'palm' ? 'palm' : 'grip') + s], i = this.ji['grip' + s]; return H.c.clone().applyQuaternion(this.sq[i]).add(this.st[i]); }
  jointAt(name, p) { const i = this.ji[name]; return p.clone().applyQuaternion(this.sq[i]).add(this.st[i]); }
  jointQ(name) { return this.sq[this.ji[name]].clone(); }

  solve(p) {
    const P = this.b.P, ji = this.ji, jq = this.jq, jt = this.jt;
    const set = (name, q, pivRef, pivWorld) => { const i = ji[name]; jq[i].copy(q); jt[i].copy(pivWorld).sub(pivRef.clone().applyQuaternion(q)); };
    const tr = (name, x) => x.clone().applyQuaternion(jq[ji[name]]).add(jt[ji[name]]);
    const tw = (d, a) => a ? new Q().setFromAxisAngle(d.clone().normalize(), rad(a)) : new Q();
    const qPel = tw(p.pelvis, p.twist).multiply(from(P.chest.clone().sub(P.pelvis), p.pelvis));
    set('pelvis', qPel, P.pelvis, p.root);
    const C = tr('pelvis', P.chest), cd = p.chest || p.pelvis;
    set('chest', tw(cd, p.twistC ?? p.twist).multiply(from(P.head.clone().sub(P.chest), cd)), P.chest, C);
    const Hd = tr('chest', P.head), hd = p.head || cd;
    set('head', tw(hd, p.twistC ?? p.twist).multiply(from(P.top.clone().sub(P.head), hd)), P.head, Hd);
    for (const s of 'LR') {
      const sg = s == 'L' ? -1 : 1, lg = p.legs[s];
      const Hp = tr('pelvis', P['thigh' + s]);
      const lt = P['shin' + s].distanceTo(P['thigh' + s]), ls = P['foot' + s].distanceTo(P['shin' + s]);
      let K, A;
      if (lg.A) { A = lg.A; K = ik2(Hp, A, lt, ls, lg.knee || new V3(sg * .15, 0, 1)); }
      else { K = Hp.clone().add(lg.thigh.clone().normalize().multiplyScalar(lt)); A = K.clone().add(lg.shin.clone().normalize().multiplyScalar(ls)); }
      set('thigh' + s, from(P['shin' + s].clone().sub(P['thigh' + s]), K.clone().sub(Hp)), P['thigh' + s], Hp);
      set('shin' + s, from(P['foot' + s].clone().sub(P['shin' + s]), A.clone().sub(K)), P['shin' + s], K);
      set('foot' + s, lg.footQ || footQ(lg.pitch || 0, (lg.yaw ?? 8) * sg), P['foot' + s], A);
      // ruka: meta je točka hvata (sredina šake), ne zglob
      const am = p.arms && p.arms[s]; if (!am) continue;
      const S = tr('chest', P['upper' + s]);
      const lu = P['fore0' + s].distanceTo(P['upper' + s]), lf = P['grip' + s].distanceTo(P['fore0' + s]);
      const palm = this.rig == 'palm', H = this.b.H[(palm ? 'palm' : 'grip') + s];
      const refFore = P['grip' + s].clone().sub(P['fore0' + s]).normalize();
      let W = am.W.clone(), E, qH, foreDir = am.W.clone().sub(S).normalize();
      for (let it = 0; it < 3; it++) {
        if (palm) {
          const n = (am.n || new V3(0, -1, 0)).clone().normalize(); let f = (am.f || foreDir).clone(); f.sub(n.clone().multiplyScalar(f.dot(n)));
          qH = basisQ(H.fwd, H.n, f, n);
        } else {
          const ax = (am.ax || new V3(1, 0, 0)).clone().normalize();
          const fw = foreDir.clone().applyAxisAngle(ax, rad(am.wrist || 0));
          qH = basisQ(H.fwd, H.ax, fw, ax);
        }
        W = am.W.clone().sub(H.c.clone().sub(P['grip' + s]).applyQuaternion(qH));
        E = ik2(S, W, lu, lf, am.elbow || new V3(sg * .4, -1, -.3));
        foreDir = W.clone().sub(E).normalize();
      }
      set('upper' + s, from(P['fore0' + s].clone().sub(P['upper' + s]), E.clone().sub(S)), P['upper' + s], S);
      const swing = from(refFore, foreDir), fq = from(refFore.clone().applyQuaternion(qH), foreDir).multiply(qH);
      [['fore0', .25], ['fore1', .6], ['fore2', .95]].forEach(([f, k]) => set(f + s, swing.clone().slerp(fq, k), P['fore0' + s], E));
      set('grip' + s, qH, P['grip' + s], W);
    }
  }
  pose(p, dt = 1 / 60) {
    this.solve(p);
    const n = this.jq.length;
    if (!this.sq || p.snap) { this.sq = this.jq.map(q => q.clone()); this.st = this.jt.map(t => t.clone()); }
    else { const k = 1 - Math.exp(-dt / this.smooth); for (let i = 0; i < n; i++) { this.sq[i].slerp(this.jq[i], k); this.st[i].lerp(this.jt[i], k); } }
    const kk = p.snap ? 1 : 1 - Math.exp(-dt / .16), T = p.act || {};
    for (const m in this.b.mus) { const t = T[m] || 0, c = this.mi[m] || 0; this.mi[m] = c + (t - c) * kk; }
    this.badT = p.bad || null;
    this._skin();
  }
  _skin() {
    const b = this.b, ref = this.refA, w = this.wA, bo = b.bones, vid = this.vid, sv = this.sv.fill(0);
    const M = this.sq.map((q, i) => new THREE.Matrix4().makeRotationFromQuaternion(q).setPosition(this.st[i]).elements);
    for (let e = 0; e < w.length; e++) {
      const m = M[bo[e]], x = ref[3 * e], y = ref[3 * e + 1], z = ref[3 * e + 2], ww = w[e], o = 3 * vid[e];
      sv[o] += m[0] * x + m[4] * y + m[8] * z + m[12] * ww; sv[o + 1] += m[1] * x + m[5] * y + m[9] * z + m[13] * ww; sv[o + 2] += m[2] * x + m[6] * y + m[10] * z + m[14] * ww;
    }
    const sn = this.sn.fill(0), idx = b.idx, wl = b.weld;
    for (let t = 0; t < idx.length; t += 3) {
      const a = 3 * wl[idx[t]], c = 3 * wl[idx[t + 1]], d = 3 * wl[idx[t + 2]];
      const ux = sv[c] - sv[a], uy = sv[c + 1] - sv[a + 1], uz = sv[c + 2] - sv[a + 2], vx = sv[d] - sv[a], vy = sv[d + 1] - sv[a + 1], vz = sv[d + 2] - sv[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      sn[a] += nx; sn[a + 1] += ny; sn[a + 2] += nz; sn[c] += nx; sn[c + 1] += ny; sn[c + 2] += nz; sn[d] += nx; sn[d + 1] += ny; sn[d + 2] += nz;
    }
    const sw = this.sw.fill(0), sb = this.sb.fill(0);
    for (const m in this.mi) { const k = this.mi[m]; if (k < .01) continue; const M2 = b.mus[m]; for (let j = 0; j < M2.i.length; j++) { const val = M2.w[j] / 255 * k; if (val > sw[M2.i[j]]) sw[M2.i[j]] = val; } }
    if (this.badT) for (const m in this.badT) { const M2 = b.mus[m]; if (!M2) continue; const k = this.badT[m]; for (let j = 0; j < M2.i.length; j++) { const val = M2.w[j] / 255 * k; if (val > sb[M2.i[j]]) sb[M2.i[j]] = val; } }
    const pos = this.pos, nor = this.nor, col = this.col, glo = this.glo, B0 = this.base, A = this.accent, BD = this.badc;
    for (let i = 0; i < wl.length; i++) {
      const si = wl[i], s = 3 * si, o = 3 * i; pos[o] = sv[s]; pos[o + 1] = sv[s + 1]; pos[o + 2] = sv[s + 2];
      const l = Math.hypot(sn[s], sn[s + 1], sn[s + 2]) || 1; nor[o] = sn[s] / l; nor[o + 1] = sn[s + 1] / l; nor[o + 2] = sn[s + 2] / l;
      const a = sw[si], bd = sb[si];
      let r = B0.r + (A.r - B0.r) * a, g = B0.g + (A.g - B0.g) * a, bb = B0.b + (A.b - B0.b) * a;
      if (bd) { r += (BD.r - r) * bd; g += (BD.g - g) * bd; bb += (BD.b - bb) * bd; }
      col[o] = r; col[o + 1] = g; col[o + 2] = bb;
      glo[o] = A.r * a * .2 + BD.r * bd * .32; glo[o + 1] = A.g * a * .2 + BD.g * bd * .32; glo[o + 2] = A.b * a * .2 + BD.b * bd * .32;
    }
    const G = this.mesh.geometry; for (const k of ['position', 'normal', 'color', 'glow']) G.attributes[k].needsUpdate = true;
  }
  bbox() { const bx = new THREE.Box3(), p = this.pos, t = new V3(); for (let i = 0; i < p.length; i += 12) bx.expandByPoint(t.set(p[i], p[i + 1], p[i + 2])); return bx; }
  /* kadriranje prema okviru cijelog pokreta */
  frame(box, yaw, pitch = .14) {
    const c = box.getCenter(new V3()), s = box.getSize(new V3());
    const fov = rad(this.cam.fov), asp = this.cam.aspect || 1;
    const span = Math.max(s.y * 1.05, Math.max(s.x, s.z) / Math.min(1.4, Math.max(asp, .75)));
    this.dist = Math.max(2.6, span * 1.25 / 2 / Math.tan(fov / 2) + Math.max(s.x, s.z) * .35);
    if (!this.userTurned) { this.yaw = yaw; this.pitch = pitch; }
    this.center.copy(c);
    this.ring.position.set(c.x, .001, c.z); this.ring.scale.setScalar(Math.max(.85, Math.hypot(s.x, s.z) * .6));
    this.shadow.position.set(c.x, .002, c.z); this.shadow.scale.set(Math.max(.9, s.x * 1.5), Math.max(.9, s.z * 1.5), 1);
  }
  render() {
    const c = this.r.domElement, w = c.clientWidth, h = c.clientHeight, pr = this.r.getPixelRatio();
    if (c.width !== Math.round(w * pr) || c.height !== Math.round(h * pr)) { this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
    const cp = Math.cos(this.pitch);
    this.cam.position.set(this.center.x + Math.sin(this.yaw) * cp * this.dist, this.center.y + Math.sin(this.pitch) * this.dist, this.center.z + Math.cos(this.yaw) * cp * this.dist);
    this.cam.lookAt(this.center); this.r.render(this.scene, this.cam);
  }
}

/* ===== oprema ===== */
const mat = (c, m = .2, r = .5) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
const MET = () => mat(0xc2bbb3, .85, .3), DARK = () => mat(0x161211, .45, .55), PAD = () => mat(0x2c211e, .05, .8), PL = () => mat(0x5a1820, .3, .45);
const cyl = (r, h, m, seg = 24) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
const bx = (x, y, z, m) => new THREE.Mesh(new THREE.BoxGeometry(x, y, z), m);
function plate(r, w) {
  const g = new THREE.Group(), p = cyl(r, w, PL(), 48); p.rotation.z = Math.PI / 2; g.add(p);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r - .006, .008, 8, 48), DARK()); rim.rotation.y = Math.PI / 2; g.add(rim);
  const hub = cyl(.05, w + .006, MET()); hub.rotation.z = Math.PI / 2; g.add(hub); return g;
}
/* sva oprema ima glavnu os po lokalnoj x */
export const EQ = {
  barbell(len = 2.0, pr = .225) {
    const g = new THREE.Group(), bar = cyl(.0145, len, MET(), 16); bar.rotation.z = Math.PI / 2; g.add(bar);
    for (const s of [-1, 1]) { const p = plate(pr, .055); p.position.x = s * (len / 2 - .2); g.add(p); const c = cyl(.02, .03, MET()); c.rotation.z = Math.PI / 2; c.position.x = s * (len / 2 - .15); g.add(c); }
    return g;
  },
  dumbbell(len = .34, pr = .08) {
    const g = new THREE.Group(), h = cyl(.016, len, MET(), 16); h.rotation.z = Math.PI / 2; g.add(h);
    for (const s of [-1, 1]) { const p = cyl(pr, .065, PL(), 6); p.rotation.z = Math.PI / 2; p.position.x = s * (len / 2 - .02); g.add(p); }
    return g;
  },
  bench(incline = 0, len = 1.2) {
    const g = new THREE.Group(), seat = bx(.3, .07, .42, PAD()), back = bx(.3, .07, len - .42, PAD());
    seat.position.set(0, .45, .21); g.add(seat);
    back.geometry.translate(0, 0, -(len - .42) / 2); back.position.set(0, .45, 0); back.rotation.x = -rad(incline); g.add(back);
    if (incline) { const s = bx(.05, .05, .5, DARK()); s.position.set(0, .3, -.25); s.rotation.x = -rad(incline) * .7; g.add(s); }
    for (const z of [-len + .5, .36]) { const l = bx(.06, .42, .06, DARK()); l.position.set(0, .21, z); g.add(l); }
    const rail = bx(.06, .05, len - .1, DARK()); rail.position.set(0, .03, .36 - (len - .1) / 2); g.add(rail);
    return g;
  },
  rack(h = 1.06) { const g = new THREE.Group(); for (const s of [-1, 1]) { const u = bx(.05, h + .1, .05, DARK()); u.position.set(s * .56, (h + .1) / 2, 0); g.add(u); const k = bx(.05, .04, .12, DARK()); k.position.set(s * .56, h, .05); g.add(k); } return g; },
  box(w = .4, h = .45, d = .4) { const b = bx(w, h, d, PAD()); b.position.y = h / 2; const g = new THREE.Group(); g.add(b); return g; },
  pullbar(h = 2.3) { const g = new THREE.Group(), b = cyl(.016, 1.4, MET()); b.rotation.z = Math.PI / 2; b.position.y = h; g.add(b); for (const s of [-1, 1]) { const p = bx(.06, h + .06, .06, DARK()); p.position.set(s * .72, (h + .06) / 2, 0); g.add(p); } return g; },
  dips(h = 1.22, w = .54) { const g = new THREE.Group(); for (const s of [-1, 1]) { const r = cyl(.021, .75, MET()); r.rotation.x = Math.PI / 2; r.position.set(s * w / 2, h, .05); g.add(r); for (const z of [-.3, .4]) { const p = bx(.05, h, .05, DARK()); p.position.set(s * w / 2, h / 2, z); g.add(p); } } return g; },
  cable(h = 2.1) { const g = new THREE.Group(), c = bx(.18, h, .16, DARK()); c.position.y = h / 2; g.add(c); const st = bx(.12, .42, .05, PL()); st.position.set(0, .3, .1); g.add(st); g.userData.stack = st; return g; },
  handle(w = .46) { const g = new THREE.Group(), b = cyl(.014, w, MET()); b.rotation.z = Math.PI / 2; g.add(b); return g; },
  strap() { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.TorusGeometry(.06, .02, 8, 20), mat(0x1c1716, .1, .8)); s.rotation.y = Math.PI / 2; g.add(s); return g; },
  wheel() { const g = new THREE.Group(), w = new THREE.Mesh(new THREE.TorusGeometry(.095, .032, 14, 36), mat(0x1a1514, .1, .7)); w.rotation.y = Math.PI / 2; g.add(w); const d = cyl(.075, .05, PL(), 28); d.rotation.z = Math.PI / 2; g.add(d); const a = cyl(.014, .42, MET()); a.rotation.z = Math.PI / 2; g.add(a); return g; },
  mat(len = 1.9) { const m = bx(.62, .012, len, mat(0x1e1716, 0, .95)); m.position.y = .006; const g = new THREE.Group(); g.add(m); return g; },
  line() { const geo = new THREE.BufferGeometry().setFromPoints([new V3(), new V3(0, 1, 0)]); return new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x9a928a })); }
};
export function alongX(o, a, b, up) { o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.copy(from(new V3(1, 0, 0), b.clone().sub(a))); }
export function setLine(l, a, b) { const p = l.geometry.attributes.position; p.setXYZ(0, a.x, a.y, a.z); p.setXYZ(1, b.x, b.y, b.z); p.needsUpdate = true; l.geometry.computeBoundingSphere(); }
