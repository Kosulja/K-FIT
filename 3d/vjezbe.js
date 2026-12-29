// K-FIT vježbe: crtež (s weba) + 3D prikaz za odabrane vježbe.
import { Player, loadBody, dir, barbell, bench } from './igrac.js';
import * as THREE from './three.module.min.js';

const { EX, Fig, times, tot, at } = window.KFV;
const V = THREE.Vector3, lerp = (a, b, t) => a + (b - a) * t;
const $ = q => document.querySelector(q), rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const feet = (w, z = -.03, y = .085) => ({ L: new V(-w, y, z), R: new V(w, y, z) });

/* ===== 3D: naši pokreti. d = položaj u pokretu (0 početak, 1 kraj), i = faza (0 početak, 1 prema dolje/gore, 2 zadrži, 3 povratak) ===== */
let pl = null;
const T3 = {
  cucanj: {
    cam: { yaw: 1.05, y: .92, d: 4.6 }, mus: ['quad', 'glute', 'ham'], mark: 'low',
    pose(d, bad, i) {
      let hip = lerp(.895, .5, d), lean = lerp(3, 38, d);
      if (bad && i == 3) { hip = lerp(.895, .5, Math.pow(d, 2.2)); lean = 3 + 35 * d + 34 * Math.sin(Math.PI * Math.min(1, d * 1.05)); }
      const p = { root: new V(0, hip, 0), pelvis: dir(lean), chest: dir(lean + 2), head: dir(lean * .35), feet: feet(.17), knee: { L: new V(-.35, 0, 1), R: new V(.35, 0, 1) }, hands: { L: new V(), R: new V() }, dry: true };
      const P = pl.b.P, barAt = () => pl.at('chest', new V(0, P.head.y - .02, P.head.z - .1));
      for (let k = 0; k < 2; k++) { pl.pose(p); p.root.z += .03 - barAt().z; }
      pl.pose(p); p.bar = barAt();
      p.hands = { L: p.bar.clone().add(new V(-.4, -.01, -.01)), R: p.bar.clone().add(new V(.4, -.01, -.01)) };
      p.elbow = { L: new V(-.3, -1, -.5), R: new V(.3, -1, -.5) }; p.dry = false; return p;
    }
  },
  bench: {
    cam: { yaw: 1.15, y: .6, d: 4.4, p: .3, z: .05 }, props: 'bench', mus: ['chest', 'tri', 'delt'], mark: 'delt',
    pose(d, bad) {
      const p = { root: new V(0, .58, .3), pelvis: dir(-90), chest: dir(-95), head: dir(-90), feet: feet(.3, .6), knee: { L: new V(-.4, 1, .2), R: new V(.4, 1, .2) }, hands: { L: new V(), R: new V() }, dry: true };
      pl.pose(p); const S = pl.at('chest', pl.b.P.upperR), C = pl.at('chest', new V(0, 1.3, .2));
      const top = new V(0, S.y + .6, S.z + .02), bot = bad ? new V(0, C.y + .09, S.z + .01) : new V(0, C.y + .08, S.z + .1);
      p.bar = new V(0, lerp(top.y, bot.y, d), lerp(top.z, bot.z, d));
      const g = bad ? .5 : .42; p.hands = { L: p.bar.clone().add(new V(-g, 0, 0)), R: p.bar.clone().add(new V(g, 0, 0)) };
      p.elbow = bad ? { L: new V(-1, -.05, -.15), R: new V(1, -.05, -.15) } : { L: new V(-1, -.45, .5), R: new V(1, -.45, .5) };
      p.dry = false; return p;
    }
  },
  veslanje: {
    cam: { yaw: 1.3, y: .8, d: 4.3 }, mus: ['lat', 'mid', 'bic', 'rdelt'], mark: 'low',
    pose(d, bad) {
      const lean = bad ? lerp(58, 24, Math.sin(Math.PI / 2 * d)) : 58;
      const p = { root: new V(0, .82, -.17), pelvis: dir(lean), chest: dir(lean + 4), head: dir(lean * .55), feet: feet(.15), knee: { L: new V(-.2, 0, 1), R: new V(.2, 0, 1) }, hands: { L: new V(), R: new V() }, dry: true };
      pl.pose(p); const S = pl.at('chest', pl.b.P.upperR), bel = pl.at('pelvis', new V(0, 1.0, .2));
      const hang = new V(0, S.y - .64, S.z + .06); p.bar = new V(0, lerp(hang.y, bel.y, d), lerp(hang.z, bel.z + .02, d));
      p.hands = { L: p.bar.clone().add(new V(-.27, 0, 0)), R: p.bar.clone().add(new V(.27, 0, 0)) };
      p.elbow = { L: new V(-.25, .2, -1), R: new V(.25, .2, -1) }; p.dry = false; return p;
    }
  }
};

/* ===== popis ===== */
const grid = $('.grid'), flt = $('.flt'), cards = [];
EX.forEach((x, i) => {
  const b = document.createElement('button'); b.className = 'card'; b.type = 'button';
  const f = new Fig(x, b, false), sp = document.createElement('span'); sp.innerHTML = '<b></b><small></small>';
  sp.firstChild.textContent = x.s || x.n; sp.lastChild.textContent = x.w; b.appendChild(sp);
  if (T3[x.id]) { const t = document.createElement('i'); t.className = 'b3'; t.textContent = '3D'; b.appendChild(t); }
  b.onclick = () => location.hash = x.id; grid.appendChild(b); cards.push({ x, b, f, on: false, o: i * 1.7 }); f.draw(.75, false);
});
['Sve', '3D', 'Noge', 'Gluteus', 'Listovi', 'Prsa', 'Leđa', 'Ramena', 'Ruke', 'Trbuh'].forEach((g, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = g; b.setAttribute('aria-pressed', !i);
  b.onclick = () => { [...flt.children].forEach(c => c.setAttribute('aria-pressed', c === b)); cards.forEach(c => c.b.hidden = g == '3D' ? !T3[c.x.id] : g != 'Sve' && [].concat(c.x.g).indexOf(g) < 0); };
  flt.appendChild(b);
});
const io = new IntersectionObserver(es => es.forEach(e => cards.forEach(c => { if (c.b === e.target) c.on = e.isIntersecting })));
cards.forEach(c => io.observe(c.b));

/* ===== detalj ===== */
const det = $('.det'), rg = $('#rg'), plb = $('#pl'), stage = $('#stage');
let cur = -1, fig, pos = 0, play = !rm, lastI = -1, lastF = null, lt = 0, mode = '2d', bad = false, speed = 1, sex = 'male';
const MK = new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 16), new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: .28, depthTest: false }));
const MARK = { low: () => pl.at('pelvis', pl.b.P.chest.clone().add(new V(0, -.02, -.16))), delt: () => pl.at('chest', pl.b.P.upperR.clone().add(new V(.03, 0, -.02))) };
const bodies = {}, canvas = document.createElement('canvas'), BAR = barbell(), BENCH = bench();
const tag = document.createElement('span'), hint = document.createElement('span'), load = document.createElement('div');
tag.className = 'tg'; hint.className = 'hint'; hint.textContent = 'Povuci prstom za okretanje'; load.className = 'load'; load.textContent = 'Učitavam 3D…';
canvas.setAttribute('aria-label', '3D prikaz vježbe'); canvas.addEventListener('pointerdown', () => hint.style.opacity = 0, { once: true });

function icon() { plb.innerHTML = play ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg>'; plb.setAttribute('aria-label', play ? 'Pauziraj' : 'Pokreni'); }
const ACT = [.25, .6, .5, 1];
function draw3(x, a) {
  const t = T3[x.id], p = t.pose(a.d, bad, a.i), k = ACT[a.i] ?? .5;
  p.act = {}; if (!bad) t.mus.forEach((m, j) => p.act[m] = (j ? .8 : 1) * (.6 + .4 * k));
  if (bad) p.bad = { [t.mark]: .8 + .2 * Math.sin(performance.now() / 220) };
  pl.pose(p); BAR.position.copy(p.bar);
  if (bad) { if (!MK.parent) pl.scene.add(MK); MK.position.copy(MARK[t.mark]()); MK.material.opacity = .18 + .14 * Math.sin(performance.now() / 220); MK.renderOrder = 9; } else if (MK.parent) pl.scene.remove(MK);
  pl.render();
}
function show() {
  const x = EX[cur], a = at(x, pos), v = pos / tot(x);
  if (mode == '3d' && pl && pl.b) draw3(x, a); else if (fig) fig.draw(a.d, a.i == 3);
  rg.value = v * 1000; rg.style.setProperty('--v', v * 100 + '%');
  if (a.i !== lastI) { [...$('#st').children].forEach((l, i) => l.firstChild.classList.toggle('on', i == a.i)); lastI = a.i; }
}
async function body(s) {
  sex = s; [...$('#sx').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.s == s));
  if (!bodies[s]) { stage.appendChild(load); bodies[s] = await loadBody('../3d', s); load.remove(); }
  pl.setBody(bodies[s]);
}
async function setMode(m) {
  const x = EX[cur]; mode = T3[x.id] ? m : '2d';
  [...$('#mode').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.m == mode));
  $('#sxw').hidden = mode != '3d'; $('#sh').hidden = mode != '3d'; $('#src').hidden = mode != '3d';
  stage.innerHTML = '';
  if (mode == '3d') {
    stage.append(canvas, tag, hint);
    if (!pl) { pl = new Player(canvas); pl.props.add(BAR); }
    const t = T3[x.id]; pl.userTurned = false; pl.yaw = t.cam.yaw; pl.pitch = t.cam.p ?? .12; pl.center.set(0, t.cam.y, t.cam.z || 0); pl.dist = t.cam.d;
    if (t.props == 'bench') pl.props.add(BENCH); else pl.props.remove(BENCH);
    if (!pl.b) await body(sex);
  } else { fig = new Fig(x, stage, true); bad = false; }
  setBad(bad); show();
}
function setBad(b) { bad = b; $('#sh').setAttribute('aria-pressed', b); $('#sh').textContent = b ? 'Vrati pravilnu izvedbu' : 'Pokaži grešku u 3D'; tag.textContent = b ? 'Greška' : 'Pravilno'; tag.className = 'tg' + (b ? ' bad' : ''); }
const sec = n => ('' + n).replace('.', ',') + ' s ';
function open(i) {
  if (cur < 0) lastF = document.activeElement; cur = i; const x = EX[i], o = x.f == 'gore' ? 'dolje' : 'gore';
  $('#dn').textContent = x.n; $('#dw').textContent = x.w; $('#de').textContent = x.e; $('#mode').hidden = !T3[x.id];
  const st = $('#st'); st.innerHTML = '';
  x.c.forEach((c, k) => {
    const l = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span></span><div><b></b></div>';
    b.firstChild.textContent = k == 0 ? 'Početak' : k == 1 ? sec(Math.round(x.t[0])) + x.f : k == 2 ? 'Zadrži' : sec(Math.round(x.t[2])) + o;
    b.lastChild.firstChild.textContent = c[0]; b.lastChild.appendChild(document.createTextNode(c[1]));
    b.onclick = () => { const t = times(x); let s = 0; for (let q = 0; q < k; q++) s += t[q]; pos = s + (k == 0 ? 0 : t[k] * .5); play = false; icon(); show(); };
    l.appendChild(b); st.appendChild(l);
  });
  det.hidden = false; det.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; pos = 0; lastI = -1; play = !rm; bad = false; icon();
  setMode(T3[x.id] ? '3d' : '2d'); $('#cl').focus({ preventScroll: true });
}
function close() { if (cur < 0) return; cur = -1; det.hidden = true; document.documentElement.style.overflow = ''; if (lastF && lastF.focus) lastF.focus({ preventScroll: true }); }
function route() { const h = location.hash.slice(1), i = EX.findIndex(x => x.id == h); i < 0 ? close() : open(i); }
addEventListener('hashchange', route);
const go = n => { history.replaceState(null, '', '#' + EX[(cur + n + EX.length) % EX.length].id); route(); };
$('#cl').onclick = () => { history.replaceState(null, '', location.pathname + location.search); close(); };
$('#pv').onclick = () => go(-1); $('#nx').onclick = () => go(1);
plb.onclick = () => { play = !play; icon(); };
rg.oninput = () => { play = false; icon(); pos = Math.min(.9999, rg.value / 1000) * tot(EX[cur]); show(); };
$('#spd').onclick = () => { speed = speed == 1 ? .5 : speed == .5 ? .25 : 1; $('#spd').textContent = (speed == 1 ? '1' : speed == .5 ? '0,5' : '0,25') + '×'; };
$('#mode').onclick = e => { const m = e.target.closest('button')?.dataset.m; if (m) setMode(m); };
$('#sx').onclick = e => { const s = e.target.closest('button')?.dataset.s; if (s && pl) body(s).then(show); };
$('#sh').onclick = () => { setBad(!bad); pos = 0; play = true; icon(); };
det.addEventListener('keydown', e => {
  if (e.key == 'Escape') $('#cl').click();
  if (e.key == 'Tab') { const f = det.querySelectorAll('button:not([hidden]),input'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});
function loop(t) {
  const dt = Math.min(.1, (t - lt) / 1000); lt = t;
  if (cur >= 0) { if (play) pos = (pos + dt * speed) % tot(EX[cur]); if (play || mode == '3d') show(); }
  else if (!rm) cards.forEach(c => { if (c.on && !c.b.hidden) { const a = at(c.x, (t / 1000 + c.o) % tot(c.x)); c.f.draw(a.d, a.i == 3); } });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop); route();
window.__k = { open: id => { location.hash = id }, set: (p, b) => { play = false; pos = p * tot(EX[cur]); setBad(b); show(); }, ready: () => !!(pl && pl.b) };
