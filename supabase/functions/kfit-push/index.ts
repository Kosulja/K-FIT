// K-FIT: push obavijesti klijentima.
// Poziva ga pg_cron svaki sat (zaglavlje x-cron); klijent ga može pozvati sa svojom prijavom za probnu obavijest ({test:true}).
import webpush from 'npm:web-push@3.6.7';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };
let APP = 'https://kosulja.github.io/K-FIT/klijent/'; // zamjenjuje se s kfit_secrets.app_url (npr. https://app.kfit.hr/klijent/)
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };

const q = async (p: string) => { const r = await fetch(`${URL_}/rest/v1/${p}`, { headers: H }); if (!r.ok) throw new Error(await r.text()); return await r.json(); };
const rpc = async (f: string, body: unknown) => { const r = await fetch(`${URL_}/rest/v1/rpc/${f}`, { method: 'POST', headers: H, body: JSON.stringify(body) }); return r.ok ? await r.json() : null; };
const addD = (d: string, n: number) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);

function zagreb() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zagreb', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false, weekday: 'short' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const today = `${p.year}-${p.month}-${p.day}`, wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday);
  return { today, hour: +p.hour % 24, wd, mon: addD(today, -wd) };
}

function plannedOn(day: string, prog: any, logs: any[]) {
  const wdi = (new Date(day + 'T12:00:00Z').getUTCDay() + 6) % 7, mon = addD(day, -wdi);
  const plan = prog.lockPlan ? null : logs.find((l) => l.id === 'plan-' + mon)?.data?.wd;
  const mv = logs.find((l) => l.id === 'move-' + mon)?.data?.map || {};
  const out: any[] = [];
  for (const d of prog.days || []) {
    const wds: number[] = plan ? (plan[d.id] || []) : (d.wd || []);
    for (const i of wds) { const orig = addD(mon, i), to = mv[orig + '|' + d.id]; if (to === 'skip') continue; if ((to || orig) === day) out.push(d); }
  }
  for (const k of Object.keys(mv)) { const [orig, id] = k.split('|'); if (mv[k] === day && orig !== day) { const d = (prog.days || []).find((x: any) => x.id === id); if (d && !out.includes(d)) out.push(d); } }
  return out;
}

async function send(subs: any[], msg: { title: string; body: string; tag: string; url?: string }) {
  let n = 0;
  for (const s of subs) {
    try { await webpush.sendNotification(s.sub, JSON.stringify({ url: APP, ...msg }), { TTL: 3600 }); n++; }
    catch (e: any) { if (e?.statusCode === 404 || e?.statusCode === 410) await fetch(`${URL_}/rest/v1/kfit_push?endpoint=eq.${encodeURIComponent(s.endpoint)}`, { method: 'DELETE', headers: H }); }
  }
  return n;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const S = Object.fromEntries((await q('kfit_secrets?select=k,v')).map((x: any) => [x.k, x.v]));
    if (S.app_url) APP = S.app_url;
    webpush.setVapidDetails('mailto:domo.kosuljandic98@gmail.com', S.vapid_public, S.vapid_private);
    const body = await req.json().catch(() => ({}));

    // probna obavijest: klijent sa svojom prijavom
    if (body.test) {
      const u = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: KEY, Authorization: req.headers.get('authorization') || '' } });
      if (!u.ok) return new Response('Nisi prijavljen.', { status: 401, headers: CORS });
      const uid = (await u.json()).id, L = await q(`kfit_links?user_id=eq.${uid}&select=client_id`), Co = await q(`kfit_coaches?user_id=eq.${uid}&select=user_id`);
      const cid = Co.length ? '__coach' : L[0]?.client_id;
      if (!cid) return new Response('Nema klijenta.', { status: 404, headers: CORS });
      const subs = await q(`kfit_push?client_id=eq.${encodeURIComponent(cid)}&select=endpoint,sub`);
      const n = await send(subs, { title: 'K-FIT', body: 'Obavijesti rade. Javit ćemo ti se kad nešto bude važno.', tag: 'test' });
      return new Response(JSON.stringify({ sent: n }), { headers: { ...CORS, 'Content-Type': 'application/json' } });
    }

    if (req.headers.get('x-cron') !== S.cron) return new Response('Zabranjeno.', { status: 403 });

    // nova poruka u chatu → obavijest primatelju
    if (body.msg) {
      const M = await q(`kfit_msgs?id=eq.${+body.msg}&select=client_id,from_coach,body`);
      if (!M.length) return new Response('{}');
      const m = M[0], txt = String(m.body).replace(/\s+/g, ' ').slice(0, 140);
      let subs: any[], title: string;
      if (m.from_coach) { subs = await q(`kfit_push?client_id=eq.${encodeURIComponent(m.client_id)}&select=endpoint,sub`); title = 'Poruka od trenera'; }
      else { subs = await q('kfit_push?client_id=eq.__coach&select=endpoint,sub'); const C = await q(`kdocs?col=eq.clients&id=eq.${encodeURIComponent(m.client_id)}&select=data`); const d = C[0]?.data || {}; title = `Poruka: ${[d.f, d.l].filter(Boolean).join(' ') || 'klijent'}`; }
      const n = await send(subs, { title, body: txt, tag: 'chat-' + m.client_id, url: APP + (m.from_coach ? '#chat' : '#chat-' + m.client_id) } as any);
      return new Response(JSON.stringify({ sent: n }), { headers: { 'Content-Type': 'application/json' } });
    }
    const Z = zagreb(), force = body.hour != null ? +body.hour : Z.hour;
    const subs = await q('kfit_push?select=endpoint,client_id,sub');
    const byC: Record<string, any[]> = {};
    subs.forEach((s: any) => (byC[s.client_id] ||= []).push(s));
    if (body.dry && body.cid) byC[body.cid] ||= [];
    let sent = 0; const dry: any[] = [];
    delete byC['__coach'];
    for (const cid of Object.keys(byC)) {
      const until = await rpc('kfit_until', { cid });
      if (!until) continue; // paket istekao: bez obavijesti
      const [P, logs] = await Promise.all([
        q(`kfit_programs?client_id=eq.${encodeURIComponent(cid)}&select=data`),
        q(`kfit_logs?client_id=eq.${encodeURIComponent(cid)}&day=gte.${addD(Z.mon, -7)}&day=lte.${addD(Z.mon, 13)}&select=id,kind,day,data`),
      ]);
      const prog = P[0]?.data || {}, t = Z.today;
      const doneToday = logs.some((l: any) => l.kind === 'workout' && l.day === t);
      const doneWk = (id: string) => logs.some((l: any) => l.kind === 'workout' && l.day >= Z.mon && l.day <= addD(Z.mon, 6) && l.data?.dayId === id);
      // individualni klijent: treninge vodi trener uživo (termini u evidenciji), nema plana treninga u aplikaciji
      const ind = prog.mode === 'ind';
      const SES = ind ? (await q(`kdocs?col=eq.trainings&data->>c=eq.${encodeURIComponent(cid)}&data->>d=gte.${Z.mon}&data->>d=lte.${addD(Z.mon, 6)}&select=data`)).map((x: any) => x.data) : [];
      const sesToday = SES.filter((x: any) => x.d === t && x.s === 'Zakazano').sort((a: any, b: any) => String(a.tm).localeCompare(String(b.tm)))[0];
      const plan = ind ? [] : plannedOn(t, prog, logs).filter((d: any) => !doneWk(d.id) || logs.some((l: any) => l.kind === 'workout' && l.day === t && l.data?.dayId === d.id)), ptx = plan[0]?.name;
      const msgs: { title: string; body: string; tag: string }[] = [];

      // dnevno stanje: što je upisano, koji je cilj, koliko fali
      const day = (k: string) => logs.find((l: any) => l.kind === k && l.day === t)?.data;
      const N = (n: number) => Math.round(n).toLocaleString('hr-HR');
      const L = (ml: number) => (Math.round(ml / 100) / 10).toLocaleString('hr-HR') + ' l';
      const trainDay = doneToday || !!ptx;
      const TR = prog.trk || {}, waterOn = TR.water !== false, stepsOn = TR.steps !== false;
      const hasFood = TR.food !== 'off' && ['kT', 'pT', 'kR', 'pR'].some((k) => +prog[k] > 0);
      const pGoal = +(trainDay ? prog.pT || prog.pR : prog.pR || prog.pT) || 0;
      const W = { goal: +prog.water || 3000, v: +(day('water')?.ml || 0) }, S2 = { goal: stepsOn ? +prog.steps || 0 : 0, d: day('steps') }, F = day('food');
      const mvd = logs.find((l: any) => l.id === 'move-' + Z.mon)?.data || {}, mtm = mvd.tm || {}, mvm = mvd.map || {};
      const tm = (Object.entries(mtm) as [string, string][]).find(([k]) => k.endsWith('|' + plan[0]?.id) && (mvm[k] || k.split('|')[0]) === t)?.[1] || logs.find((l: any) => l.id === 'plan-' + Z.mon)?.data?.tm;

      // ton: poticati, ne prigovarati. Prvo ono što je dobro, onda koliko još fali i kako to lako zatvoriti.
      if (force === 9 && sesToday) msgs.push({ title: 'Danas trening s trenerom', body: `${sesToday.tm ? 'U ' + sesToday.tm + '. ' : ''}Vidimo se, ponesi vodu i ručnik!`, tag: 'trening' });
      if (force === 9 && ptx && !doneToday) {
        const y = addD(t, -1), missedY = plannedOn(y, prog, logs).length && !logs.some((l: any) => l.kind === 'workout' && l.day === y);
        msgs.push({ title: 'Danas je trening', body: `${ptx}${tm ? ' u ' + tm : ''}.${missedY ? ' Novi dan, nova prilika, idemo!' : ' Sretno, javi kako je prošlo!'}`, tag: 'trening' });
      }
      if (force === 18) {
        const list = (a: string[]) => a.length > 1 ? a.slice(0, -1).join(', ') + ' i ' + a[a.length - 1] : a[0];
        const none: string[] = [], good: string[] = [], gaps: string[] = [], tips: string[] = [];
        if (!waterOn) { /* voda isključena */ }
        else if (!W.v) none.push('vodu');
        else if (W.v < W.goal) { good.push(`${L(W.v)} vode`); gaps.push(`${L(W.goal - W.v)} vode`); tips.push('par čaša vode'); }
        if (S2.goal) {
          const n = +(S2.d?.n || 0);
          if (!S2.d) none.push('korake');
          else if (n < S2.goal) { good.push(`${N(n)} koraka`); gaps.push(`${N(S2.goal - n)} koraka`); tips.push(S2.goal - n <= 3000 ? 'kratka šetnja' : 'večernja šetnja'); }
        }
        if (hasFood) {
          const p = +(F?.p || 0);
          if (!F) none.push('prehranu');
          else if (pGoal && p < pGoal * 0.9) { good.push(`${N(p)} g proteina`); gaps.push(`${N(pGoal - p)} g proteina`); tips.push(pGoal - p > 50 ? 'obrok bogat proteinima' : 'proteinski međuobrok'); }
        }
        const trainLeft = ptx && !doneToday;
        const parts: string[] = [];
        let title = '';
        if (trainLeft) { title = 'Danas te čeka trening'; parts.push(`${ptx}${tm ? ' (' + tm + ')' : ''}. Ima još vremena, i kraći trening se računa.`); }
        if (gaps.length) {
          title ||= 'Još malo do cilja';
          parts.push(`Super ide, već imaš ${list(good)}.`, `Do cilja fali još ${list(gaps)}.`, `${list(tips).replace(/^./, (c) => c.toUpperCase())}, pa je dan zaokružen.`);
        }
        if (none.length) { title ||= 'Kako je prošao dan?'; parts.push(`Upiši ${list(none)} za danas, treba ti minuta, a tako vidimo koliko napreduješ.`); }
        if (parts.length) msgs.push({ title, body: parts.join(' '), tag: 'vecer' });
        else if (doneToday || !ptx) msgs.push({ title: 'Svaka čast!', body: doneToday ? 'Trening odrađen i svi današnji ciljevi ispunjeni. Tako se gradi rezultat.' : 'Svi današnji ciljevi su ispunjeni. Tako se gradi rezultat.', tag: 'vecer' });
      }
      // nedjelja 20 h: tjedni sažetak, samo ono što je dobro + poticaj
      if (force === 20 && Z.wd === 6) {
        const days = Array.from({ length: 7 }, (_, i) => addD(Z.mon, i));
        const Wk = ind ? SES.filter((x: any) => x.s === 'Odrađeno').map((x: any) => ({ day: x.d, data: {} })) : logs.filter((l: any) => l.kind === 'workout' && l.day >= Z.mon && l.day <= t);
        const planned = ind ? SES.filter((x: any) => x.s !== 'Otkazano').length : days.reduce((a, d) => a + plannedOn(d, prog, logs).length, 0);
        const on = (k: string, d: string) => logs.find((l: any) => l.kind === k && l.day === d)?.data;
        const wDays = !waterOn ? 0 : days.filter((d) => +(on('water', d)?.ml || 0) >= W.goal).length;
        const pG = (d: string) => +((Wk.some((l: any) => l.day === d) || plannedOn(d, prog, logs).length) ? prog.pT || prog.pR : prog.pR || prog.pT) || 0;
        const pDays = hasFood ? days.filter((d) => { const g = pG(d), f = on('food', d); return g && f && +f.p >= g * 0.9; }).length : 0;
        const prs = Wk.reduce((a: number, l: any) => a + (l.data?.prs || []).length, 0);
        const wt = logs.filter((l: any) => l.kind === 'weight').sort((a: any, b: any) => a.day.localeCompare(b.day));
        const now = [...wt].reverse().find((l: any) => l.day >= Z.mon), before = [...wt].reverse().find((l: any) => l.day < Z.mon);
        const bits = [planned && Wk.length >= planned ? `svi treninzi odrađeni (${Wk.length}/${planned})` : Wk.length ? `${Wk.length} ${Wk.length === 1 ? 'trening odrađen' : Wk.length < 5 ? 'treninga odrađena' : 'treninga odrađeno'}` : ''];
        if (wDays >= 4) bits.push(`cilj vode ${wDays} od 7 dana`);
        if (pDays >= 4) bits.push(`proteini ${pDays} od 7 dana`);
        if (prs) bits.push(`${prs} ${prs === 1 ? 'novi rekord' : prs < 5 ? 'nova rekorda' : 'novih rekorda'}`);
        if (now && before) { const dk = Math.round((+now.data.kg - +before.data.kg) * 10) / 10; bits.push(`kilaža ${(+now.data.kg).toLocaleString('hr-HR')} kg (${dk > 0 ? '+' : ''}${dk.toLocaleString('hr-HR')})`); }
        const b2 = bits.filter(Boolean);
        const end = planned && Wk.length >= planned ? 'Tjedan za pet, samo tako nastavi!' : Wk.length ? 'Dobar posao, sljedeći tjedan još jače.' : 'Novi tjedan je nova prilika, krećemo zajedno.';
        msgs.push({ title: 'Tvoj tjedan', body: (b2.length ? b2.join(', ').replace(/^./, (c) => c.toUpperCase()) + '. ' : '') + end, tag: 'tjedan' });
      }
      if (force === 10 && Z.wd === 6 && !ind && !prog.lockPlan && (prog.days || []).length && !logs.some((l: any) => l.id === 'plan-' + addD(Z.mon, 7)))
        msgs.push({ title: 'Isplaniraj tjedan', body: 'Odaberi dane za treninge sljedeći tjedan. Traje 20 sekundi.', tag: 'plan' });
      if (force === 10) { const d = daysBetween(t, until); if (d === 7 || d === 1) msgs.push({ title: d === 1 ? 'Paket ističe sutra' : 'Paket ističe za tjedan dana', body: 'Ako želiš nastaviti, javi se treneru i idemo dalje bez pauze.', tag: 'paket' }); }

      if (body.dry) { (dry as any[]).push({ cid, msgs }); continue; }
      for (const m of msgs) sent += await send(byC[cid], m);
    }
    // 8 h: jutarnji pregled za trenera
    if (force === 8) {
      const links = await q('kfit_links?select=client_id');
      const ids = [...new Set(links.map((l: any) => l.client_id))] as string[];
      const y = addD(Z.today, -1), done: string[] = [], quiet: string[] = [], exp: string[] = [];
      for (const cid of ids) {
        const until = await rpc('kfit_until', { cid });
        if (!until) continue;
        const [C, Lg] = await Promise.all([
          q(`kdocs?col=eq.clients&id=eq.${encodeURIComponent(cid)}&select=data`),
          q(`kfit_logs?client_id=eq.${encodeURIComponent(cid)}&kind=neq.settings&kind=neq.plan&day=gte.${addD(Z.today, -14)}&select=kind,day&order=day.desc`),
        ]);
        const nm = C[0]?.data?.f || 'Klijent';
        if (Lg.some((l: any) => l.kind === 'workout' && l.day === y)) done.push(nm);
        const last = Lg[0]?.day, gap = last ? daysBetween(last, Z.today) : 99;
        if (gap >= 3) quiet.push(`${nm} (${gap > 14 ? '2+ tjedna' : gap + ' dana'} bez upisa)`);
        const d = daysBetween(Z.today, until);
        if (d <= 7) exp.push(d <= 0 ? `${nm} danas` : `${nm} za ${d} ${d === 1 ? "dan" : "dana"}`);
      }
      const un = (await q('kfit_msgs?from_coach=eq.false&read_at=is.null&select=id')).length;
      const p = [done.length ? `Jučer trenirali: ${done.join(', ')}.` : '', quiet.length ? `Dobro bi došla poruka: ${quiet.join(', ')}.` : '', exp.length ? `Paket ističe: ${exp.join(', ')}.` : '', un ? `${un} ${un === 1 ? 'nepročitana poruka' : 'nepročitane poruke'}.` : ''].filter(Boolean);
      if (p.length) {
        const m = { title: 'Jutarnji pregled', body: p.join(' '), tag: 'coach' };
        if (body.dry) dry.push({ cid: '__coach', msgs: [m] });
        else sent += await send(await q('kfit_push?client_id=eq.__coach&select=endpoint,sub'), m);
      }
    }
    return new Response(JSON.stringify({ hour: force, clients: Object.keys(byC).length, sent, ...(body.dry ? { dry } : {}) }), { headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response('Greška: ' + (e as Error).message, { status: 500, headers: CORS });
  }
});
