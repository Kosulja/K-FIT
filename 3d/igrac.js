// K-FIT 3D prikaz pokreta – naš igrač i naši pokreti.
// Modeli tijela: TalktoFit 3D Exercises (MIT), vidi LICENSE-modeli-tijela.txt.
import * as THREE from './three.module.min.js';

const V3 = THREE.Vector3, Q = THREE.Quaternion;
const rad = d => d * Math.PI / 180;
/* smjer: a = kut od okomice prema naprijed (+z), b = otklon u stranu (s = -1 lijevo, +1 desno) */
export const dir = (a, b = 0, s = 1) => new V3(s * Math.sin(rad(b)), Math.cos(rad(a)) * Math.cos(rad(b)), Math.sin(rad(a)) * Math.cos(rad(b))).normalize();

export async function loadBody(base, sex) {
  const [meta, bin] = await Promise.all([
    fetch(`${base}/tijelo-${sex}.json`).then(r => r.json()),
    fetch(`${base}/tijelo-${sex}.bin`).then(r => r.arrayBuffer())]);
  const L = meta.layout, g = (k, T) => new T(bin, L[k][0], L[k][1] / T.BYTES_PER_ELEMENT);
  const body = { meta, ref: g('ref', Float32Array), w: g('w', Float32Array), bones: g('bones', Uint8Array), spans: g('spans', Uint8Array),
    grp: g('grp', Uint8Array), weld: g('weld', Uint16Array), uv: g('uv', Uint16Array), idx: g('idx', Uint16Array) };
  const P = {}; for (const k in meta.pivot) P[k] = new V3(...meta.pivot[k]);
  for (const s of 'LR') P['foot' + s].set(P['foot' + s].x, 0.085, -0.03); // gležanj iznad pete
  P.top = new V3(0, 1.76, 0.03);
  body.P = P;
  body.tex = await new THREE.TextureLoader().loadAsync(`${base}/koza-${sex}.jpg`);
  body.tex.colorSpace = THREE.SRGBColorSpace; body.tex.flipY = false;
  return body;
}

/* dvozglobna IK: vraća koljeno/lakat */
function ik2(A, C, la, lb, hint) {
  const d = C.clone().sub(A); let L = d.length(); L = Math.min(L, la + lb - 1e-4); L = Math.max(L, Math.abs(la - lb) + 1e-4);
  const u = d.clone().normalize(), x = (la * la - lb * lb + L * L) / (2 * L), h = Math.sqrt(Math.max(0, la * la - x * x));
  const n = hint.clone().sub(u.clone().multiplyScalar(hint.dot(u))).normalize();
  return A.clone().add(u.multiplyScalar(x)).add(n.multiplyScalar(h));
}

export class Player {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.r.setPixelRatio(Math.min(2, devicePixelRatio));
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.Fog(0x0f1012, 4, 9);
    this.cam = new THREE.PerspectiveCamera(30, 1, .1, 30);
    this.scene.add(new THREE.HemisphereLight(0xdfe7ef, 0x202428, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(2.5, 4, 3); this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x9fe8e0, 1.1); rim.position.set(-3, 2, -2.5); this.scene.add(rim);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 1 }));
    floor.rotation.x = -Math.PI / 2; this.scene.add(floor);
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(.5, 48), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .35 }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.position.y = .002; this.scene.add(this.shadow);
    this.props = new THREE.Group(); this.scene.add(this.props);
    this.yaw = rad(62); this.pitch = rad(8); this.dist = 3.7; this.center = new V3(0, .85, 0);
    this.accent = new THREE.Color('#4fd1c5'); this.badc = new THREE.Color('#ff6b5e'); this.base = new THREE.Color('#c9ced4');
    this._drag(canvas);
  }
  _drag(c) {
    let px = null, py = null;
    c.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (px == null) return; this.yaw -= (e.clientX - px) * .01; this.pitch = Math.max(-.2, Math.min(1.2, this.pitch + (e.clientY - py) * .006)); px = e.clientX; py = e.clientY; this.userTurned = true; });
    c.addEventListener('pointerup', () => px = null); c.addEventListener('pointercancel', () => px = null);
  }
  setBody(b) {
    if (this.mesh) { this.scene.remove(this.mesh); this.mesh.geometry.dispose(); }
    this.b = b; const n = b.weld.length, ns = b.spans.length;
    const geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3); this.nor = new Float32Array(n * 3); this.col = new Float32Array(n * 3).fill(1);
    const uv = new Float32Array(n * 2); for (let i = 0; i < n * 2; i++) uv[i] = b.uv[i] / 65535;
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(b.idx, 1));
    this.mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: b.tex, vertexColors: true, roughness: .62, metalness: .05 }));
    this.mesh.frustumCulled = false; this.scene.add(this.mesh);
    this.sv = new Float32Array(ns * 3); this.sn = new Float32Array(ns * 3);
    this.vid = new Uint32Array(b.w.length); let k = 0; for (let i = 0; i < ns; i++) for (let j = 0; j < b.spans[i]; j++) this.vid[k++] = i;
    const J = b.meta.joints; this.ji = Object.fromEntries(J.map((n, i) => [n, i]));
    this.jq = J.map(() => new Q()); this.jt = J.map(() => new V3());
  }
  /* poza: root (kuk u svijetu), smjerovi trupa, mete za stopala i šake */
  pose(p) {
    const P = this.b.P, ji = this.ji, jq = this.jq, jt = this.jt;
    const set = (name, q, pivRef, pivWorld) => { const i = ji[name]; jq[i].copy(q); jt[i].copy(pivWorld).sub(pivRef.clone().applyQuaternion(q)); };
    const tr = (name, v) => v.clone().applyQuaternion(jq[ji[name]]).add(jt[ji[name]]);
    const from = (a, b) => new Q().setFromUnitVectors(a.clone().normalize(), b.clone().normalize());
    // trup: zdjelica, prsa, glava
    const base = p.roll ? new Q().setFromAxisAngle(new V3(0, 0, 1), rad(p.roll)) : new Q();
    const qPel = from(P.chest.clone().sub(P.pelvis), p.pelvis).premultiply(base);
    set('pelvis', qPel, P.pelvis, p.root);
    const C = tr('pelvis', P.chest);
    const qCh = from(P.head.clone().sub(P.chest), p.chest);
    set('chest', qCh, P.chest, C);
    const Hd = tr('chest', P.head);
    set('head', from(P.top.clone().sub(P.head), p.head || p.chest), P.head, Hd);
    for (const s of 'LR') {
      const sg = s == 'L' ? -1 : 1;
      // noga
      const Hp = tr('pelvis', P['thigh' + s]), A = p.feet[s];
      const lt = P['shin' + s].distanceTo(P['thigh' + s]), ls = P['foot' + s].distanceTo(P['shin' + s]);
      const K = ik2(Hp, A, lt, ls, (p.knee && p.knee[s]) || new V3(sg * .15, 0, 1));
      const qT = from(P['shin' + s].clone().sub(P['thigh' + s]), K.clone().sub(Hp));
      set('thigh' + s, qT, P['thigh' + s], Hp);
      const qS = from(P['foot' + s].clone().sub(P['shin' + s]), A.clone().sub(K)).multiply(new Q()); set('shin' + s, qS, P['shin' + s], K);
      const qF = p.footRot ? p.footRot : new Q(); set('foot' + s, qF, P['foot' + s], A);
      // ruka
      const S = tr('chest', P['upper' + s]), W = p.hands[s];
      const lu = P['fore0' + s].distanceTo(P['upper' + s]), lf = P['grip' + s].distanceTo(P['fore0' + s]);
      const E = ik2(S, W, lu, lf, (p.elbow && p.elbow[s]) || new V3(sg * .3, -1, -.3));
      const qU = from(P['fore0' + s].clone().sub(P['upper' + s]), E.clone().sub(S)); set('upper' + s, qU, P['upper' + s], S);
      const qFo = from(P['grip' + s].clone().sub(P['fore0' + s]), W.clone().sub(E));
      for (const f of ['fore0', 'fore1', 'fore2']) set(f + s, qFo, P['fore0' + s], E);
      set('grip' + s, qFo, P['grip' + s], W);
    }
    if (!p.dry) this._skin(p);
  }
  at(name, v) { const i = this.ji[name]; return v.clone().applyQuaternion(this.jq[i]).add(this.jt[i]); }
  _skin(p) {
    const b = this.b, ref = b.ref, w = b.w, bo = b.bones, vid = this.vid, sv = this.sv.fill(0), jq = this.jq, jt = this.jt;
    const M = jq.map((q, i) => new THREE.Matrix4().makeRotationFromQuaternion(q).setPosition(jt[i]).elements);
    for (let e = 0; e < w.length; e++) {
      const m = M[bo[e]], x = ref[3 * e], y = ref[3 * e + 1], z = ref[3 * e + 2], ww = w[e], o = 3 * vid[e];
      sv[o] += m[0] * x + m[4] * y + m[8] * z + m[12] * ww; sv[o + 1] += m[1] * x + m[5] * y + m[9] * z + m[13] * ww; sv[o + 2] += m[2] * x + m[6] * y + m[10] * z + m[14] * ww;
    }
    // normale na šavnoj mreži
    const sn = this.sn.fill(0), idx = b.idx, wl = b.weld;
    for (let t = 0; t < idx.length; t += 3) {
      const a = 3 * wl[idx[t]], c = 3 * wl[idx[t + 1]], d = 3 * wl[idx[t + 2]];
      const ux = sv[c] - sv[a], uy = sv[c + 1] - sv[a + 1], uz = sv[c + 2] - sv[a + 2], vx = sv[d] - sv[a], vy = sv[d + 1] - sv[a + 1], vz = sv[d + 2] - sv[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const k of [a, c, d]) { sn[k] += nx; sn[k + 1] += ny; sn[k + 2] += nz; }
    }
    const pos = this.pos, nor = this.nor, col = this.col, act = p.act || {}, bad = p.bad || {}, g = b.grp;
    const base = this.base, A = this.accent, B = this.badc, tmp = new THREE.Color();
    for (let i = 0; i < wl.length; i++) {
      const s = 3 * wl[i]; pos[3 * i] = sv[s]; pos[3 * i + 1] = sv[s + 1]; pos[3 * i + 2] = sv[s + 2];
      const l = Math.hypot(sn[s], sn[s + 1], sn[s + 2]) || 1; nor[3 * i] = sn[s] / l; nor[3 * i + 1] = sn[s + 1] / l; nor[3 * i + 2] = sn[s + 2] / l;
      const gn = b.meta.groups[g[wl[i]]], ka = act[gn] || 0, kb = bad[gn] || 0;
      tmp.copy(base); if (ka) tmp.lerp(A, ka); if (kb) tmp.lerp(B, kb);
      col[3 * i] = tmp.r; col[3 * i + 1] = tmp.g; col[3 * i + 2] = tmp.b;
    }
    const G = this.mesh.geometry; G.attributes.position.needsUpdate = G.attributes.normal.needsUpdate = G.attributes.color.needsUpdate = true;
  }
  render() {
    const c = this.r.domElement, w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * this.r.getPixelRatio())) { this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
    const cp = Math.cos(this.pitch);
    this.cam.position.set(this.center.x + Math.sin(this.yaw) * cp * this.dist, this.center.y + Math.sin(this.pitch) * this.dist, this.center.z + Math.cos(this.yaw) * cp * this.dist);
    this.cam.lookAt(this.center); this.r.render(this.scene, this.cam);
  }
}

/* oprema */
const MET = () => new THREE.MeshStandardMaterial({ color: 0x9aa1a9, metalness: .8, roughness: .35 });
const PLATE = () => new THREE.MeshStandardMaterial({ color: 0x23262b, metalness: .2, roughness: .55 });
export function barbell() {
  const g = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 2.1, 16), MET()); bar.rotation.z = Math.PI / 2; g.add(bar);
  for (const s of [-1, 1]) {
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .05, 40), PLATE()); pl.rotation.z = Math.PI / 2; pl.position.x = s * .74; g.add(pl);
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(.026, .026, .2, 16), MET()); sl.rotation.z = Math.PI / 2; sl.position.x = s * .88; g.add(sl);
  }
  return g;
}
export function bench() {
  const g = new THREE.Group(), pad = new THREE.MeshStandardMaterial({ color: 0x2c3036, roughness: .8 }), fr = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: .6, metalness: .4 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(.3, .08, 1.15), pad); top.position.set(0, .43, -.12); g.add(top);
  for (const z of [-.6, .35]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.06, .39, .06), fr); l.position.set(0, .195, z); g.add(l); }
  for (const s of [-1, 1]) { const u = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.15, .05), fr); u.position.set(s * .55, .575, -.5); g.add(u);
    const h = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .12), fr); h.position.set(s * .55, 1.08, -.46); g.add(h); }
  return g;
}
