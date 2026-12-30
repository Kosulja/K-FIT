// K-FIT vježbe: crtež (s weba) + 3D prikaz za sve vježbe.
import { Player, loadBody } from './igrac.js';
import { MOVES, ctx } from './pokreti.js';
import * as THREE from './three.module.min.js';

const { EX, Fig, times, tot, at } = window.KFV;
const $ = q => document.querySelector(q), rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const T3 = MOVES;

/* ===== popis ===== */
const grid = $('.grid'), flt = $('.flt'), cards = [];
EX.forEach((x, i) => {
  const b = document.createElement('button'); b.className = 'card'; b.type = 'button';
  const f = new Fig(x, b, false), sp = document.createElement('span'); sp.innerHTML = '<b></b><small></small>';
  sp.firstChild.textContent = x.s || x.n; sp.lastChild.textContent = x.w; b.appendChild(sp);
  if (T3[x.id]) { const t = document.createElement('i'); t.className = 'b3'; t.textContent = '3D'; b.appendChild(t); }
  b.onclick = () => location.hash = x.id; grid.appendChild(b); cards.push({ x, b, f, on: false, o: i * 1.7 }); f.draw(.75, false);
});
['Sve', 'Noge', 'Gluteus', 'Listovi', 'Prsa', 'Leđa', 'Ramena', 'Ruke', 'Trbuh'].forEach((g, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = g; b.setAttribute('aria-pressed', !i);
  b.onclick = () => { [...flt.children].forEach(c => c.setAttribute('aria-pressed', c === b)); cards.forEach(c => c.b.hidden = g != 'Sve' && [].concat(c.x.g).indexOf(g) < 0); };
  flt.appendChild(b);
});
const io = new IntersectionObserver(es => es.forEach(e => cards.forEach(c => { if (c.b === e.target) c.on = e.isIntersecting })));
cards.forEach(c => io.observe(c.b));

/* ===== detalj ===== */
const det = $('.det'), rg = $('#rg'), plb = $('#pl'), stage = $('#stage');
let FRZ = false, cur = -1, fig, pos = 0, play = !rm, lastI = -1, lastF = null, lt = 0, mode = '2d', bad = false, speed = 1, sex = 'male', pl = null, C = null, PR = null, clock = 0;
const bodies = {}, canvas = document.createElement('canvas');
const tag = document.createElement('span'), hint = document.createElement('span'), load = document.createElement('div');
tag.className = 'tg'; hint.className = 'hint'; hint.textContent = 'Povuci prstom za okretanje'; load.className = 'load'; load.textContent = 'Učitavam 3D…';
canvas.setAttribute('aria-label', '3D prikaz vježbe'); canvas.addEventListener('pointerdown', () => hint.style.opacity = 0, { once: true });

function icon() { plb.innerHTML = play ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg>'; plb.setAttribute('aria-label', play ? 'Pauziraj' : 'Pokreni'); }
/* koliko mišić radi u kojoj fazi: podizanje najjače, spuštanje i zadržavanje malo manje */
function phaseK(x, i) { const con = x.f == 'gore' ? 1 : 3; return i == con ? 1 : i == 2 ? .85 : i == 0 ? .5 : .78; }
function spec(x, a, dt) {
  const m = T3[x.id], sp = m.pose(C, a.d, bad, a.i, clock);
  // disanje: blago širenje prsa
  const br = Math.sin(clock * 1.6) * .012; if (sp.chest) sp.chest = sp.chest.clone().add(new THREE.Vector3(0, 0, br)).normalize();
  const k = phaseK(x, a.i); sp.act = {};
  if (!bad) for (const n in m.mus) sp.act[n] = m.mus[n] * (.45 + .55 * k);
  else { for (const n in m.mus) sp.act[n] = m.mus[n] * .35; sp.bad = {}; const pu = .78 + .22 * Math.sin(clock * 4.2); for (const n in m.err) sp.bad[n] = m.err[n] * pu; }
  return sp;
}
function draw3(x, a, dt) { const sp = spec(x, a, dt); pl.pose(sp, dt); PR.up(pl, sp, C); pl.render(); }
function show(dt = 1 / 60) {
  const x = EX[cur], a = at(x, pos), v = pos / tot(x);
  if (mode == '3d' && C) draw3(x, a, dt); else if (fig) fig.draw(a.d, a.i == 3);
  rg.value = v * 1000; rg.style.setProperty('--v', v * 100 + '%');
  if (a.i !== lastI) { [...$('#st').children].forEach((l, i) => l.firstChild.classList.toggle('on', i == a.i)); lastI = a.i; }
}
/* priprema vježbe: tijelo, oprema, kadar */
function setup3() {
  const x = EX[cur], m = T3[x.id]; pl.setBody(bodies[sex], m.rig || 'grip'); C = ctx(pl);
  pl.props.clear(); PR = m.props(C); PR.list.forEach(o => pl.props.add(o));
  const box = new THREE.Box3(), was = bad;
  for (const b of [false, true]) for (const d of [0, .5, 1]) { bad = b; const sp = spec(x, { d, i: 1 }, 0); sp.snap = true; pl.pose(sp); box.union(pl.bbox()); }
  bad = was; pl.userTurned = false; pl.frame(box, m.yaw ?? 1.2, m.pitch ?? .14);
  const a = at(x, pos), sp = spec(x, a, 0); sp.snap = true; pl.pose(sp); PR.up(pl, sp, C);
}
async function body(s) {
  sex = s; [...$('#sx').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.s == s));
  if (!bodies[s]) { stage.appendChild(load); bodies[s] = await loadBody('../3d', s); load.remove(); }
  if (mode == '3d') setup3();
}
async function setMode(m) {
  const x = EX[cur]; mode = T3[x.id] ? m : '2d';
  [...$('#mode').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.m == mode));
  $('#sxw').hidden = mode != '3d'; $('#sh').hidden = mode != '3d'; $('#src').hidden = mode != '3d';
  stage.innerHTML = ''; C = null;
  if (mode == '3d') {
    stage.append(canvas, tag, hint);
    if (!pl) pl = new Player(canvas);
    pl.render(); await body(sex);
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
$('#sx').onclick = e => { const s = e.target.closest('button')?.dataset.s; if (s && pl) body(s).then(() => show()); };
$('#sh').onclick = () => { setBad(!bad); pos = 0; play = true; icon(); stage.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'center' }); };
det.addEventListener('keydown', e => {
  if (e.key == 'Escape') $('#cl').click();
  if (e.key == 'Tab') { const f = det.querySelectorAll('button:not([hidden]),input'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});
function loop(t) {
  const dt = Math.min(.1, (t - lt) / 1000); lt = t; clock += dt * speed;
  if (cur >= 0) { if (play) pos = (pos + dt * speed) % tot(EX[cur]); if ((play || mode == '3d') && !FRZ) show(dt * speed || 1 / 60); }
  else if (!rm) cards.forEach(c => { if (c.on && !c.b.hidden) { const a = at(c.x, (t / 1000 + c.o) % tot(c.x)); c.f.draw(a.d, a.i == 3); } });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop); route();
window.__k = { open: id => { FRZ = false; location.hash = id }, set: (p, b) => { play = false; if (b !== bad) { setBad(b); } pos = p * tot(EX[cur]); const x = EX[cur], a = at(x, pos), sp = spec(x, a, 0); sp.snap = true; pl.pose(sp); PR.up(pl, sp, C); pl.render(); }, ready: () => !!C, d: p => { play = false; FRZ = true; const x = EX[cur]; const a = { d: p, i: 1 }, sp = spec(x, a, 0); sp.snap = true; pl.pose(sp); PR.up(pl, sp, C); pl.render(); } };
