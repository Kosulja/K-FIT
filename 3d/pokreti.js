// K-FIT: 3D pokreti za sve vježbe s weba. Ključevi su isti kao id vježbe u figura.js.
// d = položaj u pokretu (0 početni položaj, 1 krajnji), ph = faza (0 početak, 1 prvi dio, 2 zadrži, 3 povratak), bad = česta greška.
import { V3, dir, footQ, EQ, alongX, setLine } from './igrac.js';

const lerp = (a, b, t) => a + (b - a) * t, sin = Math.sin, cos = Math.cos, PI = Math.PI, R = PI / 180;
const S = s => s == 'L' ? -1 : 1;
const both = f => ({ L: f('L', -1), R: f('R', 1) });

/* kontekst: tijelo, mjerilo i pomoćne funkcije */
export function ctx(pl) {
  const P = pl.b.P, k = P.pelvis.y / .8952, H = pl.b.H;
  const c = {
    P, k, pl,
    v: (x, y, z) => new V3(x * k, y * k, z * k),
    lu: P.fore0R.distanceTo(P.upperR), lf: P.gripR.distanceTo(P.fore0R),
    hand: H.gripR.c.distanceTo(P.gripR), leg: P.shinR.distanceTo(P.thighR) + P.footR.distanceTo(P.shinR),
    sh: s => pl.at('chest', P['upper' + s]),
    shM: () => pl.at('chest', P.upperL).add(pl.at('chest', P.upperR)).multiplyScalar(.5),
    hip: () => pl.at('pelvis', P.pelvis),
    head: p => pl.at('head', p || P.head),
    dry: sp => { pl.solve(sp); return c; },
    /* pomakni root dok točka get() ne dođe na cilj (samo osi u mask) */
    fit(sp, get, target, mask = [1, 1, 1], n = 3) { for (let i = 0; i < n; i++) { pl.solve(sp); const d = target.clone().sub(get()); sp.root.x += d.x * mask[0]; sp.root.y += d.y * mask[1]; sp.root.z += d.z * mask[2]; } pl.solve(sp); return sp; }
  };
  c.reach = c.lu + c.lf + c.hand;
  return c;
}
/* stopalo na prstima: gležanj se okreće oko jastučića stopala */
function onToes(c, x, z, pitch, y0 = 0) {
  const ball = c.v(x, y0 + .012, z + .1), ank = new V3(0, .085 * c.k - .012 * c.k, -.135 * c.k);
  ank.applyQuaternion(footQ(pitch, 0)); return ball.add(ank);
}
const stand = (c, w = .165, z = -.035) => both((s, g) => ({ A: c.v(g * w, .085, z), knee: new V3(g * .25, 0, 1) }));
const hangArms = (c, dx = .02, dz = .03, ax = 'n') => both((s, g) => { const S0 = c.sh(s); return { W: S0.clone().add(new V3(g * dx * c.k, -c.reach * .97, dz * c.k)), ax: ax == 'n' ? new V3(0, 0, 1) : new V3(1, 0, 0), elbow: new V3(g * .2, 0, -1) }; });
const dbAt = (pl, g) => { const a = pl.handAt('L'), b = pl.handAt('R'); return [a, b]; };

/* oprema: svaka vježba vraća {g, up(pl,sp,c)} */
function dumbbells(axis) {
  const g = { L: EQ.dumbbell(), R: EQ.dumbbell() };
  return {
    list: [g.L, g.R],
    up(pl, sp) { for (const s of 'LR') { const h = pl.handAt(s), ax = (sp.arms[s].ax || new V3(1, 0, 0)).clone(); const q = pl.jointQ('grip' + s), a0 = new V3(1, 0, 0).applyQuaternion(q); alongX(g[s], h.clone().sub(a0.clone().multiplyScalar(.1)), h.clone().add(a0.clone().multiplyScalar(.1))); } }
  };
}
function barbellProp(len, pr) {
  const b = EQ.barbell(len, pr);
  return { list: [b], up(pl) { const a = pl.handAt('L'), c2 = pl.handAt('R'); alongX(b, a, c2); } };
}
const fixed = (o, x, y, z, ry = 0, k = 1) => { o.position.set(x * k, y * k, z * k); o.rotation.y = ry; o.scale.setScalar(k); return o; };

export const MOVES = {
  /* ================= NOGE ================= */
  cucanj: {
    yaw: 1.05, mus: { Quads: 1, Glutes: .85, Adductors: .5, Hamstrings: .35, 'Lower Back': .3 }, err: { 'Lower Back': 1, Glutes: .6 },
    props(c) { const b = barbellProp(); return b; },
    pose(c, d, bad, ph) {
      let hip = lerp(.895, .5, d), lean = lerp(3, 40, d);
      if (bad && ph == 3) { hip = lerp(.895, .5, Math.pow(d, 2.4)); lean = 3 + 37 * d + 36 * sin(PI * Math.min(1, d * 1.05)); }
      const sp = { root: c.v(0, hip, 0), pelvis: dir(lean), chest: dir(lean + 3), head: dir(lean * .3), legs: stand(c, .17), arms: null };
      sp.legs.L.knee = new V3(-.35, 0, 1); sp.legs.R.knee = new V3(.35, 0, 1);
      sp.arms = both(() => ({ W: new V3(), ax: new V3(1, 0, 0) }));
      const bar = () => c.pl.at('chest', new V3(0, c.P.head.y - .03 * c.k, c.P.head.z - .105 * c.k));
      c.fit(sp, bar, c.v(0, 0, .03), [0, 0, 1]);
      const B = bar(); sp.arms = both((s, g) => ({ W: B.clone().add(new V3(g * .38 * c.k, 0, 0)), ax: new V3(1, 0, 0), wrist: -25, elbow: new V3(g * .3, -1, -.6) }));
      return sp;
    }
  },
  'mrtvo-dizanje': {
    yaw: 1.2, mus: { Glutes: 1, Hamstrings: .85, 'Lower Back': .7, Quads: .5, 'Upper Back': .45, Traps: .35, Forearms: .3 }, err: { 'Lower Back': 1, 'Upper Back': .7 },
    props() { return barbellProp(); },
    pose(c, d, bad, ph) {
      const dd = Math.min(1, d * 1.15), lean = lerp(64, 2, d), hipY = lerp(.62, .895, d) - (d < .25 ? 0 : 0);
      const round = bad ? (1 - d) * 26 : 0;
      const sp = { root: c.v(0, hipY, -.2), pelvis: dir(lean), chest: dir(lean + 4 + round), head: dir(lean * .45 + (bad ? 10 : -12) * (1 - d)), legs: stand(c, .15), arms: both(() => ({ W: new V3() })) };
      const tz = bad ? lerp(.17, .05, d) : .06;
      c.fit(sp, c.shM, c.v(0, 0, tz), [0, 0, 1]);
      sp.arms = both((s, g) => { const S0 = c.sh(s); return { W: new V3(g * .24 * c.k, S0.y - c.reach * .985, S0.z + (bad ? .02 : -.02) * c.k), ax: new V3(1, 0, 0), elbow: new V3(g * .3, 0, -1) }; });
      return sp;
    }
  },
  rumunjsko: {
    yaw: 1.25, mus: { Hamstrings: 1, Glutes: .85, 'Lower Back': .5, Forearms: .3 }, err: { Quads: 1 },
    props() { return barbellProp(); },
    pose(c, d, bad) {
      const lean = lerp(3, bad ? 48 : 76, d), hipY = lerp(.875, bad ? .62 : .82, d);
      const sp = { root: c.v(0, hipY, .02), pelvis: dir(lean), chest: dir(lean + 3), head: dir(lean * .5), legs: stand(c, .15), arms: both(() => ({ W: new V3() })) };
      c.fit(sp, c.shM, c.v(0, 0, bad ? .12 : .1), [0, 0, 1]);
      sp.arms = both((s, g) => { const S0 = c.sh(s); return { W: new V3(g * .22 * c.k, S0.y - c.reach * .985, S0.z - .03 * c.k), ax: new V3(1, 0, 0), elbow: new V3(g * .3, 0, -1) }; });
      return sp;
    }
  },
  iskorak: {
    yaw: 1.4, mus: { Quads: 1, Glutes: .85, Adductors: .45, Hamstrings: .3, Calves: .2 }, err: { Quads: 1 },
    props() { return dumbbells(); },
    pose(c, d, bad) {
      const fz = bad ? .2 : .36, bz = bad ? -.3 : -.46, hipY = lerp(.86, bad ? .56 : .5, d);
      const sp = { root: c.v(0, hipY, lerp(0, -.04, d)), pelvis: dir(3), chest: dir(5), head: dir(2), legs: {}, arms: null };
      sp.legs.R = { A: c.v(.14, .085, fz), knee: new V3(.15, 0, 1), pitch: bad ? 22 * d : 0 };
      if (bad) sp.legs.R.A = onToes(c, .14, fz - .1, 22 * d);
      sp.legs.L = { A: onToes(c, -.14, bz, lerp(38, 62, d)), knee: new V3(-.1, -.4, 1), pitch: lerp(38, 62, d) };
      c.dry(sp); sp.arms = hangArms(c, .1, .02, 'n'); return sp;
    }
  },
  bugarski: {
    yaw: 1.45, mus: { Glutes: 1, Quads: .9, Adductors: .45, Hamstrings: .35 }, err: { 'Hip Flexors': 1, Quads: .5 },
    props(c) { const b = fixed(EQ.box(.42, .45, .38), 0, 0, -.6, 0, c.k), db = dumbbells(); return { list: [b, ...db.list], up: db.up }; },
    pose(c, d, bad) {
      const hipY = lerp(.84, .47, d), hz = bad ? lerp(-.05, -.2, d) : lerp(.02, .0, d);
      const sp = { root: c.v(0, hipY, hz), pelvis: dir(bad ? 0 : lerp(4, 18, d)), chest: dir(bad ? 2 : lerp(6, 20, d)), head: dir(4), legs: {}, arms: null };
      sp.legs.R = { A: c.v(.13, .085, .34), knee: new V3(.15, 0, 1) };
      sp.legs.L = { A: c.v(-.11, .52, -.56), knee: new V3(-.1, -1, .2), pitch: 112 };
      c.dry(sp); sp.arms = hangArms(c, .1, .03, 'n'); return sp;
    }
  },
  'hip-thrust': {
    yaw: .75, pitch: .32, mus: { Glutes: 1, Hamstrings: .55, Quads: .35, Core: .25 }, err: { 'Lower Back': 1 },
    props(c) { const b = fixed(EQ.box(1.1, .43, .36), 0, 0, -.52, 0, c.k); const bar = barbellProp(1.8, .17); return { list: [b, ...bar.list], up: bar.up }; },
    pose(c, d, bad) {
      const top = bad ? 1.12 : 1, hy = lerp(.24, .5, Math.min(d, 1) * top) + (bad ? .04 * d : 0);
      const H = c.v(0, hy, .05), Sh = c.v(0, .5, -.42), pd = Sh.clone().sub(H).normalize();
      const sp = { root: H, pelvis: bad ? pd.clone().add(new V3(0, -.32 * d, 0)).normalize() : pd, chest: pd, head: pd.clone().add(new V3(0, .25 + .6 * d, .3)).normalize(), legs: both((s, g) => ({ A: c.v(g * .17, .085, .5), knee: new V3(g * .3, 1, .5) })) };
      sp.arms = both(() => ({ W: new V3() })); c.dry(sp);
      const bar = c.hip().add(c.v(0, .15, .03));
      sp.arms = both((s, g) => ({ W: bar.clone().add(new V3(g * .34 * c.k, 0, 0)), ax: new V3(1, 0, 0), elbow: new V3(g * .6, 1, -.3) }));
      return sp;
    }
  },
  penjanje: {
    yaw: 1.35, mus: { Glutes: 1, Quads: .9, Hamstrings: .35, Calves: .25 }, err: { Calves: 1 },
    props(c) { const b = fixed(EQ.box(.45, .45, .42), 0, 0, .36, 0, c.k); const db = dumbbells(); return { list: [b, ...db.list], up: db.up }; },
    pose(c, d, bad) {
      const dd = bad ? Math.min(1, d * 1.35) : d, hipY = lerp(.8, .45 + .89, dd), hz = lerp(.0, .3, dd);
      const sp = { root: c.v(.0, hipY, hz), pelvis: dir(lerp(16, 3, dd) + 8 * sin(PI * dd)), chest: dir(lerp(18, 4, dd) + 8 * sin(PI * dd)), head: dir(5), legs: {} };
      sp.legs.R = { A: c.v(.12, .45 + .085, .36), knee: new V3(.15, 0, 1) };
      const lz = lerp(-.2, .34, d), ly = .085 + lerp(0, .45, d) + .14 * sin(PI * d), push = bad ? Math.min(1, d * 4) * (1 - d) : 0;
      sp.legs.L = bad && d < .5 ? { A: onToes(c, -.12, -.2 - .1, 55 * push * 2), knee: new V3(-.1, 0, 1), pitch: 55 * push * 2 } : { A: c.v(-.12, ly, lz), knee: new V3(-.1, 0, 1), pitch: d > .02 && d < .98 ? 20 * sin(PI * d) : 0 };
      c.dry(sp); sp.arms = hangArms(c, .1, .03, 'n'); return sp;
    }
  },
  'listovi-stojeci': {
    yaw: 1.3, mus: { Calves: 1, Tibialis: .2 }, err: { Calves: 1 },
    props(c) { const st = fixed(EQ.box(.6, .08, .22), 0, 0, .05, 0, c.k); const db = dumbbells(); return { list: [st, ...db.list], up: db.up }; },
    pose(c, d, bad) {
      const pit = bad ? lerp(4, 16, d) : lerp(-16, 34, d);
      const sp = { root: c.v(0, .9, 0), pelvis: dir(2), chest: dir(2), head: dir(0), legs: both((s, g) => ({ A: onToes(c, g * .14, .0, pit, .08), pitch: pit, yaw: 4, knee: new V3(g * .2, 0, 1) })) };
      sp.root.y = sp.legs.R.A.y + c.leg * .995 - .004; c.dry(sp); sp.arms = hangArms(c, .1, .02, 'n'); return sp;
    }
  },
  'listovi-sjedeci': {
    yaw: .95, pitch: .2, mus: { Calves: 1 }, err: { Triceps: .8, 'Front Delts': .8 },
    props(c) { const b = fixed(EQ.bench(0, 1.1), 0, 0, -.25, 0, c.k), st = fixed(EQ.box(.5, .08, .2), 0, 0, .24, 0, c.k), bar = barbellProp(1.6, .16); return { list: [b, st, ...bar.list], up: bar.up }; },
    pose(c, d, bad) {
      const pit = bad ? lerp(0, 22, d) : lerp(-14, 32, d);
      const sp = { root: c.v(0, .55, -.22), pelvis: dir(bad ? 8 + 14 * sin(PI * d) : 6), chest: dir(bad ? 12 + 16 * sin(PI * d) : 10), head: dir(10), legs: both((s, g) => ({ A: onToes(c, g * .15, .12, pit, .08), pitch: pit, knee: new V3(g * .1, 1, .6) })) };
      c.dry(sp); const K = c.pl.at('shinR', c.P.shinR), KL = c.pl.at('shinL', c.P.shinL);
      const bar = K.clone().add(KL).multiplyScalar(.5).add(c.v(0, .09, -.06));
      sp.arms = both((s, g) => ({ W: bar.clone().add(new V3(g * .24 * c.k, 0, 0)), ax: new V3(1, 0, 0), elbow: new V3(g * .3, -1, -.6) }));
      return sp;
    }
  },
  kickback: {
    yaw: 1.7, mus: { Glutes: 1, Hamstrings: .45, Core: .3 }, err: { 'Lower Back': 1 },
    props(c) {
      const col = fixed(EQ.cable(2.0), 0, 0, .62, 0, c.k), ln = EQ.line(), st = EQ.strap(), hd = EQ.handle(.5);
      return { list: [col, ln, st, hd], up(pl, sp, cc) { const a = pl.jointAt('footR', cc.P.footR.clone().add(new V3(0, .03, .02))); st.position.copy(a); setLine(ln, cc.v(0, .12, .54), a); const h1 = pl.handAt('L'), h2 = pl.handAt('R'); alongX(hd, h1, h2); col.userData.stack.position.y = .3 + .12 * sp._d; } };
    },
    pose(c, d, bad) {
      const lean = bad ? lerp(28, 12, d) : 30, th = bad ? lerp(-6, 50, d) : lerp(-8, 32, d);
      const sp = { root: c.v(.0, .87, .0), pelvis: dir(lean - (bad ? 16 * d : 0)), chest: dir(lean + 4), head: dir(lean * .5), legs: {} };
      sp.legs.L = { A: c.v(-.12, .085, .02), knee: new V3(-.15, 0, 1) };
      const tdir = dir(180 + th), sdir = dir(180 + th + 12);
      sp.legs.R = { thigh: tdir, shin: sdir, pitch: 15 + 15 * d };
      c.dry(sp); const W = c.v(0, 1.08, .5);
      sp.arms = both((s, g) => ({ W: W.clone().add(new V3(g * .16 * c.k, 0, 0)), ax: new V3(1, 0, 0), elbow: new V3(g * .4, -1, -.2) }));
      sp._d = d; return sp;
    }
  },
  /* ================= PRSA I RAMENA ================= */
  bench: {
    yaw: 1.15, pitch: .3, mus: { Chest: 1, 'Front Delts': .7, Triceps: .7, Forearms: .2 }, err: { 'Front Delts': 1 },
    props(c) { const b = fixed(EQ.bench(0, 1.25), 0, 0, .36, 0, c.k), r = fixed(EQ.rack(1.06), 0, 0, -.44, 0, c.k), bar = barbellProp(); return { list: [b, r, ...bar.list], up: bar.up }; },
    pose(c, d, bad) {
      const sp = { root: c.v(0, .6, .3), pelvis: dir(-90), chest: dir(-96), head: dir(-90), legs: both((s, g) => ({ A: c.v(g * .32, .085, .62), knee: new V3(g * .4, 1, .3) })), arms: both(() => ({ W: new V3() })) };
      c.dry(sp); const S0 = c.shM(), C = c.pl.at('chest', new V3(0, 1.28 * c.k, .2 * c.k));
      const top = new V3(0, S0.y + c.reach * .96, S0.z + .02 * c.k), bot = bad ? new V3(0, C.y + .1 * c.k, S0.z) : new V3(0, C.y + .085 * c.k, S0.z + .1 * c.k);
      const B = top.clone().lerp(bot, d), w = (bad ? .5 : .43) * c.k;
      sp.arms = both((s, g) => ({ W: B.clone().add(new V3(g * w, 0, 0)), ax: new V3(1, 0, 0), elbow: bad ? new V3(g, -.05, -.15) : new V3(g, -.5, .55) }));
      return sp;
    }
  },
  'kosi-potisak': {
    yaw: 1.2, pitch: .25, mus: { Chest: 1, 'Front Delts': .8, Triceps: .65 }, err: { 'Front Delts': 1 },
    props(c) { const b = fixed(EQ.bench(40, 1.2), 0, 0, .18, 0, c.k), b2 = fixed(EQ.bench(62, 1.2), 0, 0, .18, 0, c.k), db = dumbbells(); return { list: [b, b2, ...db.list], up(pl, sp) { db.up(pl, sp); b.visible = sp._inc < 50; b2.visible = !b.visible; } }; },
    pose(c, d, bad) {
      const inc = bad ? 62 : 40, td = dir(-(90 - inc));
      const sp = { root: c.v(0, .6, .16), pelvis: td, chest: td, head: td, legs: both((s, g) => ({ A: c.v(g * .3, .085, .62), knee: new V3(g * .4, 1, .3) })), arms: both(() => ({ W: new V3() })) };
      c.dry(sp);
      sp.arms = both((s, g) => { const S0 = c.sh(s), top = S0.clone().add(new V3(-g * .07 * c.k, c.reach * .95, .04 * c.k)), bot = S0.clone().add(new V3(g * .1 * c.k, .1 * c.k, .1 * c.k)); return { W: top.lerp(bot, d), ax: new V3(1, 0, 0), elbow: new V3(g, -.6, .3) }; });
      sp._inc = inc; return sp;
    }
  },
  razvlacenje: {
    yaw: 1.05, pitch: .35, mus: { Chest: 1, 'Front Delts': .5, Biceps: .2 }, err: { Triceps: 1 },
    props(c) { const db = dumbbells(); return { list: [fixed(EQ.bench(0, 1.25), 0, 0, .36, 0, c.k), ...db.list], up: db.up }; },
    pose(c, d, bad) {
      const sp = { root: c.v(0, .6, .3), pelvis: dir(-90), chest: dir(-95), head: dir(-90), legs: both((s, g) => ({ A: c.v(g * .32, .085, .62), knee: new V3(g * .4, 1, .3) })), arms: both(() => ({ W: new V3() })) };
      c.dry(sp);
      sp.arms = both((s, g) => { const S0 = c.sh(s), ph = lerp(6, 82, d) * R, rr = c.reach * (bad ? lerp(.9, .55, d) : .9); return { W: S0.clone().add(new V3(g * sin(ph) * rr, cos(ph) * rr, .06 * c.k)), ax: new V3(0, 0, 1), elbow: new V3(g, -.2, .25) }; });
      return sp;
    }
  },
  sklek: {
    rig: 'palm', yaw: 1.45, pitch: .22, mus: { Chest: 1, Triceps: .75, 'Front Delts': .6, Core: .45 }, err: { 'Lower Back': 1, Core: .7 },
    props(c) { return { list: [fixed(EQ.mat(2), 0, 0, -.1, 0, c.k)], up() { } }; },
    pose(c, d, bad) {
      const A0 = c.v(0, .11, -.78), h = lerp(.6, .2, d) * c.k, Lx = 1.38 * c.k, zS = A0.z + Math.sqrt(Lx * Lx - (h - A0.y) ** 2);
      const Sx = new V3(0, h, zS), u = Sx.clone().sub(A0).normalize(), sag = bad ? Math.min(1, d * 1.6) * .1 * c.k : 0;
      const root = A0.clone().add(u.clone().multiplyScalar(c.leg * 1.0)).add(new V3(0, -sag, 0));
      const sp = { root, pelvis: bad ? Sx.clone().sub(root).normalize() : u, chest: u, head: u.clone().add(new V3(0, .12, 0)).normalize(), legs: both((s, g) => ({ A: A0.clone().add(new V3(g * .1 * c.k, 0, 0)), pitch: 74, yaw: 0, knee: new V3(g * .1, -1, 0) })), arms: both(() => ({ W: new V3() })) };
      c.dry(sp);
      sp.arms = both((s, g) => ({ W: new V3(g * .27 * c.k, .02 * c.k, zS + .04 * c.k), n: new V3(0, -1, 0), f: new V3(g * .25, 0, 1), elbow: new V3(g * .7, .2, -.7) }));
      return sp;
    }
  },
  potisak: {
    yaw: 1.2, mus: { 'Front Delts': 1, 'Side Delts': .65, Triceps: .75, Traps: .4, Core: .3 }, err: { 'Lower Back': 1 },
    props() { return barbellProp(); },
    pose(c, d, bad) {
      const back = bad ? sin(PI * Math.min(1, d * 1.2)) * 14 : 0;
      const sp = { root: c.v(0, .895, 0), pelvis: dir(-back * .4), chest: dir(-back), head: dir(-14 * sin(PI * Math.min(1, d * 1.6)) * (d < .62 ? 1 : 0)), legs: stand(c, .15), arms: both(() => ({ W: new V3() })) };
      c.fit(sp, c.hip, c.v(0, .895, bad ? .05 * d : 0), [0, 0, 1]); c.dry(sp);
      const S0 = c.shM(), y0 = S0.y + .07 * c.k, y1 = S0.y + c.reach * .97;
      const B = new V3(0, lerp(y0, y1, d), lerp(S0.z + .16 * c.k, S0.z - .01 * c.k, d) + .07 * c.k * sin(PI * d));
      sp.arms = both((s, g) => ({ W: B.clone().add(new V3(g * .26 * c.k, 0, 0)), ax: new V3(1, 0, 0), wrist: lerp(-35, 0, d), elbow: new V3(g * lerp(.2, 1, d), -1, lerp(.9, 0, d)) }));
      return sp;
    }
  },
  /* ================= LEĐA ================= */
  veslanje: {
    yaw: 1.3, mus: { Lats: 1, 'Upper Back': .9, 'Rear Delts': .6, Biceps: .55, Forearms: .3, 'Lower Back': .3 }, err: { 'Lower Back': 1 },
    props() { return barbellProp(); },
    pose(c, d, bad) {
      const lean = bad ? lerp(58, 24, sin(PI / 2 * d)) : 58;
      const sp = { root: c.v(0, .82, -.15), pelvis: dir(lean), chest: dir(lean + 4), head: dir(lean * .5), legs: stand(c, .16), arms: both(() => ({ W: new V3() })) };
      sp.legs.L.knee = new V3(-.2, 0, 1); sp.legs.R.knee = new V3(.2, 0, 1);
      c.fit(sp, c.hip, c.v(0, .82, -.15), [0, 0, 0]);
      const S0 = c.shM(), bel = c.pl.at('pelvis', new V3(0, 1.0 * c.k, .21 * c.k));
      const hang = new V3(0, S0.y - c.reach * .97, S0.z + .05 * c.k), B = hang.clone().lerp(bel.add(c.v(0, -.02, .03)), d);
      sp.arms = both((s, g) => ({ W: B.clone().add(new V3(g * .27 * c.k, 0, 0)), ax: new V3(1, 0, 0), elbow: new V3(g * .25, .25, -1) }));
      return sp;
    }
  },
  zgib: {
    yaw: 1.25, pitch: .05, mus: { Lats: 1, 'Upper Back': .8, Biceps: .7, 'Rear Delts': .5, Forearms: .5, Core: .3 }, err: { Biceps: 1, Lats: .6 },
    props(c) { return { list: [fixed(EQ.pullbar(2.3), 0, 0, 0, 0, c.k)], up() { } }; },
    pose(c, d, bad) {
      const dd = bad ? lerp(.42, 1, d) : d, BY = 2.3 * c.k;
      const sp = { root: c.v(0, 1, 0), pelvis: dir(lerp(-2, -10, dd)), chest: dir(lerp(-3, -16, dd)), head: dir(lerp(0, -12, dd)), legs: both((s, g) => ({ thigh: dir(180 - 10 - 6 * dd, g * 3, 1), shin: dir(180 + 28, 0), pitch: 30 })), arms: both(() => ({ W: new V3() })) };
      const top = BY - .3 * c.k, bot = BY - c.reach * .975;
      c.fit(sp, c.shM, new V3(0, lerp(bot, top, dd), -.03 * c.k), [0, 1, 1]);
      sp.arms = both((s, g) => ({ W: new V3(g * .34 * c.k, BY, 0), ax: new V3(1, 0, 0), elbow: new V3(g, -.2, .15) }));
      return sp;
    }
  },
  /* ================= RUKE ================= */
  biceps: {
    yaw: 1.2, mus: { Biceps: 1, Forearms: .55, 'Front Delts': .2 }, err: { 'Lower Back': 1, 'Front Delts': .8 },
    props() { return dumbbells(); },
    pose(c, d, bad) {
      const sw = bad ? sin(PI * Math.min(1, d * 1.3)) : 0;
      const sp = { root: c.v(0, .895, 0), pelvis: dir(-10 * sw), chest: dir(-16 * sw + 4 * (1 - sw)), head: dir(0), legs: stand(c, .15), arms: both(() => ({ W: new V3() })) };
      c.dry(sp);
      sp.arms = both((s, g) => {
        const S0 = c.sh(s), E = S0.clone().add(new V3(g * .025 * c.k, -c.lu * .98, (-.02 + (bad ? .14 * d : 0)) * c.k)), th = lerp(8, 140, d) * R;
        return { W: E.clone().add(new V3(0, -cos(th), sin(th)).multiplyScalar((c.lf + c.hand) * .97)), ax: new V3(-1, 0, 0), elbow: new V3(g * .15, -1, -.25) };
      });
      return sp;
    }
  },
  'triceps-sajla': {
    yaw: 1.55, mus: { Triceps: 1, Forearms: .35 }, err: { 'Front Delts': 1, Chest: .6 },
    props(c) {
      const col = fixed(EQ.cable(2.1), 0, 0, .52, 0, c.k), ln = EQ.line(), hd = EQ.handle(.42);
      return { list: [col, ln, hd], up(pl, sp, cc) { const a = pl.handAt('L'), b = pl.handAt('R'); alongX(hd, a, b); setLine(ln, cc.v(0, 2.02, .45), a.clone().add(b).multiplyScalar(.5)); col.userData.stack.position.y = .3 + .25 * (1 - sp._d); } };
    },
    pose(c, d, bad) {
      const lean = bad ? lerp(10, 30, d) : 10;
      const sp = { root: c.v(0, .885, -.02), pelvis: dir(lean * .6), chest: dir(lean), head: dir(lean * .4), legs: stand(c, .15), arms: both(() => ({ W: new V3() })) };
      sp.legs.L.A.z -= .05 * c.k; sp.legs.R.A.z += .05 * c.k; c.dry(sp);
      sp.arms = both((s, g) => {
        const S0 = c.sh(s), E = S0.clone().add(new V3(g * (bad ? .13 : .02) * c.k, -c.lu * .97, .04 * c.k + (bad ? .06 * d : 0))), th = lerp(118, 8, d) * R;
        return { W: E.clone().add(new V3(-g * .05 * c.k, -cos(th), sin(th)).multiplyScalar((c.lf + c.hand) * .97)), ax: new V3(1, 0, 0), elbow: new V3(g * (bad ? 1 : .1), 0, -1) };
      });
      sp._d = d; return sp;
    }
  },
  francuski: {
    yaw: 1.1, pitch: .3, mus: { Triceps: 1, Forearms: .3 }, err: { 'Front Delts': 1 },
    props(c) { const db = dumbbells(); return { list: [fixed(EQ.bench(0, 1.25), 0, 0, .36, 0, c.k), ...db.list], up: db.up }; },
    pose(c, d, bad) {
      const sp = { root: c.v(0, .6, .3), pelvis: dir(-90), chest: dir(-95), head: dir(-90), legs: both((s, g) => ({ A: c.v(g * .32, .085, .62), knee: new V3(g * .4, 1, .3) })), arms: both(() => ({ W: new V3() })) };
      c.dry(sp);
      sp.arms = both((s, g) => {
        const S0 = c.sh(s), ua = 12 * R, fl = bad ? .55 * d : 0, E = S0.clone().add(new V3(g * (fl * .3 - .03), cos(ua), -sin(ua)).normalize().multiplyScalar(c.lu * .98)), a = (12 + lerp(4, 112, d)) * R;
        return { W: E.clone().add(new V3(0, cos(a), -sin(a)).multiplyScalar((c.lf + c.hand) * .97)), ax: new V3(0, 0, 1), elbow: new V3(g * (bad ? 1 : .15), 0, .4) };
      });
      return sp;
    }
  },
  propadanja: {
    yaw: 1.4, pitch: .1, mus: { Triceps: 1, Chest: .75, 'Front Delts': .6 }, err: { 'Front Delts': 1, Traps: .7 },
    props(c) { return { list: [fixed(EQ.dips(1.22, .56), 0, 0, 0, 0, c.k)], up() { } }; },
    pose(c, d, bad) {
      const lean = lerp(8, bad ? 42 : 26, d), BY = 1.24 * c.k;
      const sp = { root: c.v(0, 1, 0), pelvis: dir(lean * .5), chest: dir(lean), head: dir(lean * .3), legs: both((s, g) => ({ thigh: dir(180 - 18, g * 3, 1), shin: dir(180 + 75), pitch: 25 })), arms: both(() => ({ W: new V3() })) };
      const top = BY + c.reach * .96, bot = BY + (bad ? -.06 : .05) * c.k;
      c.fit(sp, c.shM, new V3(0, lerp(top, bot, d), lerp(.0, -.08, d) * c.k), [0, 1, 1]);
      sp.arms = both((s, g) => ({ W: new V3(g * .28 * c.k, BY, .04 * c.k), ax: new V3(0, 0, 1), elbow: new V3(g * .15, 0, -1) }));
      return sp;
    }
  },
  /* ================= TRBUH ================= */
  trbusnjak: {
    yaw: 1.5, pitch: .3, mus: { Core: 1, Obliques: .45 }, err: { Neck: 1 },
    props(c) { return { list: [fixed(EQ.mat(), 0, 0, -.1, 0, c.k)], up() { } }; },
    pose(c, d, bad) {
      const a = lerp(0, 36, d) * R, ch = new V3(0, sin(a), -cos(a));
      const hd = bad ? new V3(0, sin(a + 55 * R * d), -cos(a + 55 * R * d)) : new V3(0, sin(a + 12 * R), -cos(a + 12 * R));
      const sp = { root: c.v(0, .1, .05), pelvis: new V3(0, .02, -1).normalize(), chest: ch, head: hd, legs: both((s, g) => ({ A: c.v(g * .15, .085, .5), knee: new V3(g * .2, 1, .3) })), arms: both(() => ({ W: new V3() })) };
      c.dry(sp);
      sp.arms = both((s, g) => ({ W: c.head(c.P.head.clone().add(new V3(g * .1 * c.k, .1 * c.k, -.06 * c.k))), ax: new V3(0, 1, 0), elbow: new V3(g, .3, .2) }));
      return sp;
    }
  },
  obrnuti: {
    rig: 'palm', yaw: 1.55, pitch: .3, mus: { Core: 1, 'Hip Flexors': .5, Obliques: .4 }, err: { 'Hip Flexors': 1 },
    props(c) { return { list: [fixed(EQ.mat(), 0, 0, -.1, 0, c.k)], up() { } }; },
    pose(c, d, bad) {
      const b = lerp(0, 24, d) * R, th = bad ? lerp(-35, 40, d) : lerp(0, 45, d);
      const sp = { root: c.v(0, .1 + .07 * d, .05), pelvis: new V3(0, -sin(b), -cos(b)), chest: new V3(0, .02, -1).normalize(), head: new V3(0, .1, -1).normalize(), legs: both((s, g) => ({ thigh: new V3(g * .04, cos(th * R), -sin(th * R)), shin: new V3(0, cos((th + 90 - 4) * R) * -1 * -1, 0).set(0, sin((th) * R) * -1 + 0, 0) })), arms: both(() => ({ W: new V3() })) };
      sp.legs = both((s, g) => { const t = new V3(g * .04, cos(th * R), -sin(th * R)), sh = new V3(0, -sin(th * R), -cos(th * R)).multiplyScalar(-1).add(new V3(0, -.15, 0)).normalize(); return { thigh: t, shin: sh, pitch: -10 }; });
      c.dry(sp);
      sp.arms = both((s, g) => { const S0 = c.sh(s); return { W: new V3(g * .3 * c.k, .02 * c.k, S0.z + .45 * c.k), n: new V3(0, -1, 0), f: new V3(0, 0, 1), elbow: new V3(g, .5, 0) }; });
      return sp;
    }
  },
  plank: {
    rig: 'palm', yaw: 1.5, pitch: .2, mus: { Core: 1, Obliques: .6, Glutes: .5, Quads: .3, 'Front Delts': .3 }, err: { 'Lower Back': 1 },
    props(c) { return { list: [fixed(EQ.mat(2), 0, 0, -.05, 0, c.k)], up() { } }; },
    pose(c, d, bad) {
      const A0 = c.v(0, .11, -.8), h = .37 * c.k, Lx = 1.38 * c.k, zS = A0.z + Math.sqrt(Lx * Lx - (h - A0.y) ** 2), Sx = new V3(0, h, zS), u = Sx.clone().sub(A0).normalize();
      const up = lerp(.0, 1, d), sag = (bad ? .1 : 0) * c.k * up, drop = (1 - up) * .1 * c.k;
      const root = A0.clone().add(u.clone().multiplyScalar(c.leg)).add(new V3(0, -sag - drop, 0));
      const sp = { root, pelvis: Sx.clone().sub(root).normalize(), chest: u, head: u.clone().add(new V3(0, .1, 0)).normalize(), legs: both((s, g) => ({ A: A0.clone().add(new V3(g * .1 * c.k, 0, 0)), pitch: 74, yaw: 0, knee: new V3(g * .1, -1, 0) })), arms: both(() => ({ W: new V3() })) };
      c.dry(sp);
      sp.arms = both((s, g) => ({ W: new V3(g * .1 * c.k, .03 * c.k, zS + .26 * c.k), n: new V3(0, -1, 0), f: new V3(-g * .4, 0, 1), elbow: new V3(g * .1, -1, -.2) }));
      return sp;
    }
  },
  'noge-u-visu': {
    yaw: 1.35, pitch: .05, mus: { Core: 1, 'Hip Flexors': .8, Obliques: .5, Forearms: .5, Lats: .3 }, err: { 'Lower Back': 1, 'Hip Flexors': .6 },
    props(c) { return { list: [fixed(EQ.pullbar(2.3), 0, 0, 0, 0, c.k)], up() { } }; },
    pose(c, d, bad, ph, t) {
      const BY = 2.3 * c.k, sw = bad ? sin(t * 2.6) * 16 : 0, th = lerp(4, 96, d), sh = lerp(-3, 78, d);
      const sp = { root: c.v(0, 1, 0), pelvis: dir(-lerp(0, 12, d) + sw), chest: dir(sw * .6), head: dir(sw * .3), legs: both((s, g) => ({ thigh: dir(180 - th - sw * 1.4, g * 2, 1), shin: dir(180 - sh - sw * 1.4), pitch: 30 })), arms: both(() => ({ W: new V3() })) };
      c.fit(sp, c.shM, new V3(0, BY - c.reach * .975, (sw * .012) * c.k), [0, 1, 1]);
      sp.arms = both((s, g) => ({ W: new V3(g * .34 * c.k, BY, 0), ax: new V3(1, 0, 0), elbow: new V3(g, -.2, 0) }));
      return sp;
    }
  },
  'dead-bug': {
    rig: 'palm', yaw: 1.35, pitch: .4, mus: { Core: 1, Obliques: .55, 'Hip Flexors': .4 }, err: { 'Lower Back': 1 },
    props(c) { return { list: [fixed(EQ.mat(), 0, 0, -.1, 0, c.k)], up() { } }; },
    pose(c, d, bad) {
      const arch = bad ? d : 0;
      const sp = { root: c.v(0, .1 + .02 * arch, .05), pelvis: new V3(0, .02 + .25 * arch, -1).normalize(), chest: new V3(0, .03 - .05 * arch, -1).normalize(), head: new V3(0, .1, -1).normalize(), legs: {}, arms: both(() => ({ W: new V3() })) };
      const lt = bad ? lerp(0, 80, d) : lerp(0, 70, d);
      sp.legs.R = { thigh: new V3(.03, 1, 0), shin: new V3(0, -.05, 1), pitch: -10 };
      sp.legs.L = { thigh: new V3(-.03, cos(lt * R), sin(lt * R)), shin: new V3(0, cos((lt + 90) * R * (1 - d * .95 / 1) + lt * R * 0), 1).normalize(), pitch: -10 };
      const sL = (90 - lerp(0, 88, d) * 1) * R; sp.legs.L.shin = new V3(0, sin(-lt * R) * d + (1 - d) * -.05, 1).normalize();
      c.dry(sp);
      sp.arms = both((s, g) => { const S0 = c.sh(s), ph = (s == 'R' ? lerp(0, 82, d) : 0) * R; return { W: S0.clone().add(new V3(0, cos(ph), -sin(ph)).multiplyScalar(c.reach * .95)), n: s == 'R' ? new V3(0, sin(ph), cos(ph)).multiplyScalar(-1) : new V3(-g, 0, 0), f: new V3(0, cos(ph), -sin(ph)), elbow: new V3(g, 0, 0) }; });
      return sp;
    }
  },
  kotacic: {
    yaw: 1.45, pitch: .22, mus: { Core: 1, Lats: .6, Obliques: .5, 'Front Delts': .45, Triceps: .3 }, err: { 'Lower Back': 1 },
    props(c) { const w = EQ.wheel(); return { list: [fixed(EQ.mat(2), 0, 0, .2, 0, c.k), w], up(pl) { const a = pl.handAt('L'), b = pl.handAt('R'); alongX(w, a, b); w.position.y = Math.max(w.position.y, .1 * c.k); } }; },
    pose(c, d, bad) {
      const dd = bad ? Math.min(1.12, d * 1.12) : d, ta = lerp(0, 52, dd) * R, K = c.v(0, .06, -.05);
      const H = K.clone().add(new V3(0, cos(ta), sin(ta)).multiplyScalar(c.P.shinR.distanceTo(c.P.thighR)));
      const tor = lerp(38, 80, dd) + (bad ? 10 * Math.max(0, d - .6) : 0), sag = bad ? Math.max(0, d - .5) * .12 * c.k : 0;
      const sp = { root: H.clone().add(new V3(0, -sag, 0)), pelvis: dir(tor + (bad ? 12 * d : 0)), chest: dir(tor - (bad ? 6 * d : 0)), head: dir(tor + 5), legs: both((s, g) => ({ thigh: new V3(g * .05, -cos(ta), -sin(ta)), shin: new V3(0, -.12, -1).normalize(), pitch: 70 })), arms: both(() => ({ W: new V3() })) };
      c.dry(sp); const S0 = c.shM(), dy = S0.y - .1 * c.k, rr = c.reach * .97, dz = Math.sqrt(Math.max(.01, rr * rr - dy * dy));
      const Wc = new V3(0, .1 * c.k, S0.z + dz);
      sp.arms = both((s, g) => ({ W: Wc.clone().add(new V3(g * .12 * c.k, 0, 0)), ax: new V3(1, 0, 0), elbow: new V3(g * .3, -1, 0) }));
      return sp;
    }
  }
};
