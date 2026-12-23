/* Novo sučelje preko postojeće K-FIT logike. Sve funkcije (plan, progresija, odmor, PR, poruke...) ostaju iz izvornih datoteka. */
DEF_SET.acc='bordo';DEF_SET.theme='dark'; /* kao kfit.hr; svijetla tema ostaje u postavkama */
{const old=applyTheme;applyTheme=function(s){s={theme:DEF_SET.theme,acc:'bordo',...s};old(s);document.documentElement.classList.toggle('bordo',s.acc=='bordo')};
 if(!LS.get('kfitn-brend',0)){LS.del('kfitn-theme');LS.set('kfitn-brend',1)}applyTheme(LS.get('kfitn-theme',{}));
 if(!DEMO||window.KFIT_MOJA)document.documentElement.classList.add('proba')}
const pl3=(k,a,b,c)=>k+' '+(k%10==1&&k%100!=11?a:k%10>1&&k%10<5&&(k%100<10||k%100>20)?b:c);
const TR3=k=>pl3(k,'trening','treninga','treninga'),SER=k=>pl3(k,'serija','serije','serija');

/* demo: dodani ciljevi prehrane da se vidi i taj dio */
{const seed=demoSeed;demoSeed=function(){const d=seed(),id=Object.keys(d.prog)[0];Object.values(d.prog).forEach(p=>{if(p.days&&p.days.length&&!p.kT)Object.assign(p,{kT:2400,pT:180,cT:250,fT:75,kR:2150,pR:180,cR:190,fR:75,foodNote:'Proteine rasporedi u 4 obroka. Na dan treninga više ugljikohidrata prije i poslije treninga.'})});
 const t=today(),L=d.logs[id];if(L)for(let i=0;i<7;i++)L.push({id:'food-'+addD(t,-i),kind:'food',day:addD(t,-i),data:i?{kcal:2050+i*67,p:158+i*5,c:195+i*7,f:62+i*2}:{kcal:1139,p:84,c:140,f:27}});return d}}

/* ---------- zaglavlje svakog ekrana ---------- */
let LASTDONE=null;
function barbell(k,n){n=Math.max(1,Math.min(7,n));k=Math.min(k,n);const w=Math.min(20,96/n-3),neu=LASTDONE!=null&&k>LASTDONE;LASTDONE=k;let x=118,o='';
 for(let i=0;i<n;i++){x-=w+3;const h=58-i*34/Math.max(3,n-1),a=i<k?'fill="#e5d2ba"':'fill="none" stroke="#e5d2ba" stroke-opacity=".6" stroke-width="2" stroke-dasharray="4 4"',c=neu&&i==k-1?'class="new"':'';
  o+=`<rect ${c} style="--d:-60px" x="${x}" y="${66-h}" width="${w}" height="${2*h}" rx="4" ${a}/><rect ${c} style="--d:60px" x="${360-x-w}" y="${66-h}" width="${w}" height="${2*h}" rx="4" ${a}/>`}
 return `<svg class="bb" viewBox="0 0 360 132" role="img" aria-label="Ovaj tjedan ${k} od ${n} treninga"><rect x="4" y="61" width="352" height="10" rx="5" fill="#cbb9a2"/><path d="M118 54h8v24h-8zM234 54h8v24h-8z" fill="#a08d78"/>${o}<text x="180" y="46" text-anchor="middle" fill="#fff" font-size="34" font-weight="700">${k} od ${n}</text><text x="180" y="96" text-anchor="middle" fill="#fff" font-size="17">ovaj tjedan</text></svg>`}
const heroEl=(meta,h,p,x='')=>`<section class="nh"><div>${meta?`<div class="meta">${meta}</div>`:''}<h1>${h}</h1>${p?`<p>${p}</p>`:''}${x}</div></section>`;
function weekNums(){const W=weekItems(),done=W.filter(x=>x.done).length,plan=Math.max(done,W.filter(x=>x.date).length||(PROG.days||[]).length);return{done,plan}}
function heroClient(){const c=(ME&&ME.client)||{},t=today();
 if(VIEW=='home'){const T=todayPlan(),{done,plan}=weekNums(),dt=new Date().toLocaleDateString('hr-HR',{weekday:'long',day:'numeric',month:'long'}),meta=(c.f?'Bok, '+esc(c.f)+'. ':'')+dt.replace(/^./,x=>x.toUpperCase()),bb=(PROG.days||[]).length?barbell(done,plan):'';
  if(IND()){const nx=nextSession();return heroEl(meta,nx?`Trening ${daysTo(nx.d)==0?'danas':daysTo(nx.d)==1?'sutra':WD[wdi(nx.d)]+' '+fmt(nx.d)}${nx.tm?' u '+esc(nx.tm):''}.`:'Još nema dogovorenog termina.','Trening vodi trener, a ti pratiš navike.')}
  if(T.done)return heroEl(meta,'Trening je odrađen.',`${esc(T.done.data.name)}: ${T.done.data.dur||'—'} min, ${vol(T.done).toLocaleString('hr-HR')} kg${(T.done.data.prs||[]).length?', rekorda: '+T.done.data.prs.length:''}.`,bb+`<button class="lnk" onclick="resumeW('${T.done.id}')">Nastavi trening</button>`);
  if(T.day)return heroEl(meta,esc(T.day.name),`${pl3(T.day.ex.length,'vježba','vježbe','vježbi')}, ${SER(T.day.ex.reduce((s,e)=>s+(+e.s||1),0))}, oko ${estMin(T.day)} min${T.tm?', u '+T.tm:''}.${T.moved?' Termin je promijenjen.':''}`,bb+`<button class="btn acc full" onclick="${getDr()?"VIEW='workout';render()":`startW('${T.day.id}')`}">${I('play')} ${getDr()?'Nastavi trening':'Kreni s treningom'}</button>${T.k?`<button class="lnk" onclick="itemM('${T.k}')">Promijeni termin</button>`:''}`);
  if((PROG.days||[]).length)return heroEl(meta,'Danas se odmaraš.',`Šetnja, istezanje i dovoljno vode.${T.next?' Sljedeće: '+esc(T.next.day.name)+' ('+WD[wdi(T.next.date)]+').':''}`,bb+`<button class="lnk" onclick="go('train')">Ipak treniraj ili premjesti trening</button>`);
  return heroEl(meta,'Program uskoro stiže.','Do tada možeš pratiti vodu, korake i težinu.')}
 if(VIEW=='train'){const{done,plan}=weekNums(),l=plan-done;return heroEl('Trening',l>0?`Još ${TR3(l)} ovaj tjedan.`:'Tjedan je odrađen.',`Odrađeno ${done} od ${plan}.`)}
 if(VIEW=='food'){const g=foodGoal(t),v=foodOf(t),l=g.p-(+v.p||0);return heroEl(g.train?'Dan treninga':'Dan odmora',!g.p?'Današnja prehrana':l>0?`Još ${n1(l)} g proteina.`:'Proteini su ispunjeni.',g.kcal?`Upisano ${(+v.kcal||0).toLocaleString('hr-HR')} od ${g.kcal.toLocaleString('hr-HR')} kcal.`:'')}
 if(VIEW=='prog'){if(PV.tab=='tij'||IND()){const W=byKind('weight').sort((a,b)=>a.day.localeCompare(b.day)),a=W[0],b=W[W.length-1];if(a&&b&&a!=b){const d=+b.data.kg-a.data.kg;return heroEl('Napredak',`${d>0?'+':d<0?'−':''}${n1(Math.abs(d))} kg od početka.`,`Sad ${n1(b.data.kg)} kg, prvi unos ${n1(a.data.kg)} kg (${fmt(a.day)}).`)}}
  if(PV.tab=='zna')return heroEl('Napredak','Tvoje značke.','Dodirni značku za detalje i sljedeću razinu.');
  if(PV.tab=='sna'){const m=workouts().filter(r=>r.day>=addD(t,-29)).reduce((s,r)=>s+(r.data.prs||[]).length,0);return heroEl('Napredak',m?`${pl3(m,'rekord','rekorda','rekorda')} u 30 dana.`:'Snaga se gradi.','Prati težine, volumen i rad po mišićima.')}
  const A=adherence(LOGS,PROG,4),dn=A.reduce((s,w)=>s+Math.min(w.dn,w.pl),0),p=A.reduce((s,w)=>s+w.pl,0);if(!workouts().length)return heroEl('Napredak','Ovdje raste tvoj napredak.','Prvi podaci se pojave nakon prvog treninga.');return heroEl('Napredak',p?`${dn} od ${TR3(p)}.`:'Tvoj napredak',p?'Toliko si odradio u zadnja 4 tjedna.':'')}
 if(VIEW=='pack'){const k=((ME&&ME.packs)||[]).filter(k=>k.e>=t&&(!k.t||k.used<k.t)).sort((a,b)=>b.e.localeCompare(a.e))[0];return heroEl('Moj račun',k?`Još ${pl3(daysTo(k.e),'dan','dana','dana')} suradnje.`:'Nema aktivnog paketa.',k?`${esc(k.n)}, do ${fmt(k.e)}.`:'Za produljenje se javi treneru.')}
 return''}
{const old=shell;shell=function(inner,tb){old(inner,tb);const top=$('#top');if(!top)return;let h='';
 if(ROLE=='client'&&PROG&&/^(home|train|food|prog|pack|ses)$/.test(VIEW))h=heroClient();
 else if(ROLE=='coach'&&!COACH.sel&&(!COACH.top||COACH.top=='cl')){const on=COACH.list.filter(c=>COACH.links[c.id]).length;h=heroEl('Trener',`${pl3(on,'klijent','klijenta','klijenata')} u aplikaciji.`,`Ukupno u evidenciji: ${COACH.list.length}.`)}
 if(h){top.insertAdjacentHTML('afterend',h);if(VIEW!='pack'||ROLE=='coach'){const x=$('#main h1');if(x)x.remove()}}}}

/* ---------- navigacija + prehrana ---------- */
{const old=tabs;tabs=function(){const h=old();if(!hasFood())return h;const b=`<button class="${VIEW=='food'?'on':''}" ${VIEW=='food'?'aria-current="page"':''} onclick="go('food')">${I('fork')}<span>Prehrana</span></button>`,i=h.lastIndexOf('<button');return h.slice(0,i)+b+h.slice(i)}
 P.fork='<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 5-4 9h4"/>';
 const r=render;render=function(){if(ROLE=='client'&&VIEW=='food'&&PROG)return shell(foodView(),tabs());return r()}}
const QM=[['Skyr i banana',{p:22,c:38,f:1}],['Whey s vodom',{p:25,c:4,f:2}],['Tuna i kruh',{p:34,c:40,f:8}],['Jaja i tost',{p:24,c:28,f:17}]];let QU=null;
const qk=m=>m.p*4+m.c*4+m.f*9;
function quickMeal(i){const m={...QM[i][1],kcal:qk(QM[i][1])},v=clone(foodOf(today()));QU=v;FMt().forEach(([k])=>foodSet(k,String((+v[k]||0)+(m[k]||0))));keepScroll(render)}
function quickUndo(){if(!QU)return;const v=QU;QU=null;FMt().forEach(([k])=>foodSet(k,v[k]==null?'':String(v[k])));keepScroll(render)}
function foodView(){return `<div class="stack">${foodCard()}
${DEMO?`<div class="card stack"><h3>Dodaj jednim dodirom</h3><div class="nmeals">${QM.map(([n,m],i)=>`<button onclick="quickMeal(${i})">${n}<br><span class="xs mute">${m.p} g proteina, ${qk(m)} kcal</span></button>`).join('')}</div>${QU?'<button class="btn ghost" onclick="quickUndo()">Poništi zadnji obrok</button>':''}</div>`:''}
${slipsFold()}${foodSection(LOGS,PROG)}${waterCard()}</div>`}

/* ---------- Danas ---------- */
const RQ=[['san','Kako si spavao?','loše','odlično'],['en','Koliko imaš energije?','malo','puno'],['mis','Kako su ti mišići?','bolni','svježi']];
function readySet(k,v){const t=today(),r=LOGS.find(x=>x.id=='ready-'+t);put({id:'ready-'+t,kind:'ready',day:t,data:{...(r?r.data:{}),[k]:v}});keepScroll(render)}
function readyCard(){const r=LOGS.find(x=>x.id=='ready-'+today()),d=r?r.data:{},V=RQ.map(q=>d[q[0]]).filter(Boolean),a=V.reduce((x,y)=>x+y,0)/3;
 return `<div class="card stack"><h3>Kako si danas?</h3>${RQ.map(([k,q,lo,hi])=>`<div class="rq"><div class="between s"><b>${q}</b><span class="xs mute">${lo} → ${hi}</span></div><div class="scale" role="group" aria-label="${q}">${[1,2,3,4,5].map(n=>`<button aria-pressed="${d[k]==n}" onclick="readySet('${k}',${n})">${n}</button>`).join('')}</div></div>`).join('')}<p class="s">${V.length<3?'<span class="mute">Tri dodira i znaš kako danas trenirati.</span>':a>=3.6?'<b>Spreman si.</b> Kreni po planu.':a>=2.5?'<b>Solidan dan.</b> Kreni po planu i ostavi jedno ponavljanje u rezervi.':'<b>Danas malo lakše.</b> Ostavi više ponavljanja u rezervi i javi treneru kako si.'}</p></div>`}
homeView=function(){const nx=nextSession(),T=todayPlan(),st=streak(),pc=IND()?'':planCard(),v=foodOf(today()),g=hasFood()?foodGoal(today()):null,
 ci=TRK().ci&&!byKind('checkin').some(r=>r.day>=addD(today(),-6))&&wdi(today())>=4?`<button class="card tap" onclick="checkinM()">${I('heart')}<div style="flex:1"><div class="b">Tjedni check-in</div><p class="s mute">2 minute: san, energija, apetit, bilješka za trenera</p></div>${I('chev')}</button>`:'';
 if(!IND())planNudge();
 return `<div class="stack">${expiryCard()||pc||ci}${IND()?(/^\s*<div class="card/.test(sesCard())?sesCard():`<div class="card">${sesCard()}</div>`):''}
${PROG.msg?`<div class="card"><div class="kick" style="color:var(--acc)">Poruka trenera</div><p style="margin-top:4px;white-space:pre-line">${esc(PROG.msg)}</p><div class="between" style="margin-top:10px"><div class="sig" style="margin:0">${esc(CFG.coach)}</div><button class="btn sm ghost" onclick="chatM(CID)">${I('msg','sm')} Odgovori</button></div></div>`:''}
${T.done||IND()?'':readyCard()}
${!IND()&&!pc&&(PROG.days||[]).length?weekStrip():''}
${st>1?`<p class="s mute" style="padding:0 4px">Aktivan si ${pl3(st,'dan','dana','dana')} zaredom.</p>`:''}
${waterCard()}
<div class="grid2">${g&&g.p?statCard('flame','Proteini',n1(+v.p||0)+' g','cilj '+g.p+' g',"go('food')"):''}${TRK().steps?statCard('steps','Koraci',dayVal('steps',today(),'n'),PROG.steps?'cilj '+PROG.steps.toLocaleString('hr-HR'):'','logSteps()'):''}${statCard('scale','Težina',lastW()?n1(lastW().data.kg)+' kg':null,goalLine(),'logWeight()')}</div>
${hasFood()?'':slipsFold()}
${nx&&!IND()&&daysTo(nx.d)<=2?`<div class="card"><div class="row">${I('cal')}<div style="flex:1"><div class="kick">Trening s trenerom</div><p class="b">${WD[wdi(nx.d)]} ${fmt(nx.d)}, ${esc(nx.tm||'')}</p></div><span class="chip">${daysTo(nx.d)==0?'danas':daysTo(nx.d)==1?'sutra':'za '+daysTo(nx.d)+' d'}</span></div></div>`:''}</div>`};

/* trener vidi odgovore klijenta za zadnjih 7 dana */
{const old=coachLog;coachLog=function(){const R=COACH.logs.filter(x=>x.kind=='ready'&&x.day>=addD(today(),-6)).sort((a,b)=>b.day.localeCompare(a.day));
 return `<div class="stack">${R.length?`<div class="card stack"><h3>Kako je klijent?</h3><div class="list">${R.map(x=>`<div class="between" style="gap:10px"><b>${WD[wdi(x.day)]} ${fmt(x.day)}</b><span class="s mute">san ${+x.data.san||'–'}, energija ${+x.data.en||'–'}, mišići ${+x.data.mis||'–'}</span></div>`).join('')}</div><p class="xs mute">Od 1 (loše) do 5 (odlično).</p></div>`:''}${old()}</div>`}}

/* ---------- vođeni trening: jedna vježba na ekranu ---------- */
let FOC=null;
const wGroups=dr=>{const G=[];dr.ex.forEach((e,i)=>{const g=G[G.length-1];if(e.ss&&g&&dr.ex[g[0]].ss==e.ss)g.push(i);else G.push([i])});return G};
const exDone=e=>e.type=='cardio'?e.cardio.ok:e.sets.every(x=>x.ok);
function nFoc(i){FOC=i;workoutView();scrollTo(0,0)}
function nStep(ei,si,f,dir){upd(d=>{const e=d.ex[ei],x=e.sets[si],src=(PROG.days||[]).flatMap(y=>y.ex).find(y=>y.id==e.id)||{};
 if(f=='kg'){const v=String(Math.max(0,Math.round(((num(x.kg)||0)+dir*(+src.inc||2.5))*100)/100));e.sets.forEach((s,i)=>{if(i>=si&&!s.ok)s.kg=v})}
 else{x.st=1;x.r=String(Math.max(0,(num(x.r)??num(x.tr)??parseR(e.r).lo??0)+dir))}});keepScroll(workoutView)}
function nEff(ei,si,v){upd(d=>{const x=d.ex[ei].sets[si];x.e=String(x.e)===v?'':v});keepScroll(workoutView)}
const exLeft=e=>!exDone(e)&&!e.skp;
/* sljedeća otvorena vježba nakon f, pa one prije nje; preskočene se ne vraćaju same */
function nNext(d,f){const G=wGroups(d),op=G.map(g=>g.some(i=>exLeft(d.ex[i])));for(let i=f+1;i<G.length;i++)if(op[i])return i;const j=op.indexOf(true);return j<0?G.length:j}
function nAfter(ei){const d=getDr();if(!d||VIEW!='workout')return;const G=wGroups(d),f=G.findIndex(g=>g.includes(ei));if(f<0||!G[f].every(i=>exDone(d.ex[i])))return;
 const n=nNext(d,f);if(n==G.length)restDone(true,true);nFoc(n)}
const nVis=()=>{const b=$('.nset>.btn.acc.full'),w=$('#rest.on')||$('.wbar');if(!b||!w)return;const d=b.getBoundingClientRect().bottom+10-w.getBoundingClientRect().top;if(d>0||b.getBoundingClientRect().top<320)scrollBy(0,d)};
{const a=setOk;setOk=function(ei,si,force){a(ei,si,force);const d=getDr(),e=d&&d.ex[ei];if(!e||!e.sets[si].ok)return;if(e.skp){upd(d=>{delete d.ex[ei].skp});keepScroll(workoutView)}nAfter(ei)}
 const c=cardioOk;cardioOk=function(ei){c(ei);const e=getDr().ex[ei];if(!e.cardio.ok)return;if(e.skp)upd(d=>{delete d.ex[ei].skp});nAfter(ei)}}
function nLog(ei,si){setOk(ei,si);nVis()}
function nSkip(f){const d=upd(d=>{wGroups(d)[f].forEach(i=>{const e=d.ex[i];if(exDone(e))return;e.skp=true;(e.sets||[]).forEach(x=>{if(!x.ok){x.r='';x.t='';x.e=''}})})});restDone(true,true);nFoc(nNext(d,f));toast('Preskočeno. Vratiš se dodirom na naziv vježbe.',2600)}
function nBack(f){upd(d=>{wGroups(d)[f].forEach(i=>{delete d.ex[i].skp})});nFoc(f)}
/* spremanje sa završnog ekrana: broji se samo potvrđeno, a ne ono što je samo namješteno tipkama + i − */
function nFin(){upd(d=>d.ex.forEach(e=>(e.sets||[]).forEach(x=>{if(!x.ok&&x.st){x.r=''}})));finishW(true)}
{const old=workoutView;const wv=workoutView=function(){old();const dr=getDr(),main=$('#app main');if(!dr||VIEW!='workout'||!main)return;
 const G=wGroups(dr),cards=[...main.querySelectorAll('.card.ex')],end=main.querySelector('.stack').lastElementChild,fin=G.map(g=>g.every(i=>exDone(dr.ex[i])));
 const skp=G.map((g,i)=>!fin[i]&&g.every(j=>exDone(dr.ex[j])||dr.ex[j].skp));let f=FOC;if(f==null||f>G.length)f=FOC=nNext(dr,-1);
 cards.forEach((c,i)=>c.hidden=i!=f);end.hidden=f!=G.length;const warm=main.querySelector('.warm');if(warm)warm.hidden=f!=0;
 const nm=g=>g.map(i=>esc(exName(dr.ex[i]))).join(' + ');
 main.querySelector('.stack').insertAdjacentHTML('afterbegin',`<div class="nchips" role="group" aria-label="Vježbe">${G.map((g,i)=>`<button class="${i==f?'on':''}" aria-pressed="${i==f}" onclick="nFoc(${i})">${fin[i]?'✓ ':skp[i]?'<span class="xs">Preskočeno: </span>':''}${nm(g)}</button>`).join('')}<button class="${f==G.length?'on':''}" onclick="nFoc(${G.length})">Završetak</button></div>`);
 let head='Kako je bilo?',sub='Ocijeni trening i ostavi bilješku treneru.';
 if(f<G.length){head=nm(G[f]);let act=null;const mx=Math.max(...G[f].map(i=>dr.ex[i].type=='cardio'?1:dr.ex[i].sets.length));
  for(let s=0;s<mx&&!act;s++)for(const i of G[f]){const e=dr.ex[i];if(e.type!='cardio'&&e.sets[s]&&!e.sets[s].ok){act=[i,s];break}}
  const skB=fin[f]?'':skp[f]?`<button class="btn full nsk" onclick="nBack(${f})">${I('back','sm')} Ipak odradi ovu vježbu</button>`:`<button class="btn ghost full nsk" onclick="nSkip(${f})">${I('skip','sm')} ${G[f].some(i=>(dr.ex[i].sets||[]).some(x=>x.ok))?'Preskoči ostatak vježbe':'Preskoči vježbu'}</button>`;
  if(act){const[ei,si]=act,e=dr.ex[ei],x=e.sets[si],s=setts(),eff=s.effort!='off'&&e.type=='reps'?s.effort:null,big=(v,u,fl,a)=>`<div class="nstep"><button aria-label="Manje: ${a}" onclick="nStep(${ei},${si},'${fl}',-1)">−</button><span><span class="big">${v}</span> ${u}</span><button aria-label="Više: ${a}" onclick="nStep(${ei},${si},'${fl}',1)">+</button></div>`;
   sub=`${G[f].length>1?esc(exName(e))+': ':''}serija ${si+1} od ${e.sets.length}`;sub=sub[0].toUpperCase()+sub.slice(1)+'.';
   const lastA=e.tgt&&e.tgt.amrap&&si==e.sets.length-1;
   const panel=`<div class="nset">${G[f].length>1?`<b>${esc(exName(e))}</b>`:''}${big(n1(num(x.kg)||0),e.bw?'kg dodatno':'kg','kg','kilaža')}${e.type=='time'?`<button class="btn acc full" onclick="workTimer(${ei},${si})">${I('timer')} Pokreni ${x.tt||(e.tgt&&e.tgt.t)||30} s</button>`:big((num(x.r)??num(x.tr)??parseR(e.r).lo??0)+(lastA&&x.r===''?'+':''),'pon.','r','ponavljanja')+(eff?`<div class="between s"><b>${eff=='rir'?'Koliko je još ostalo? (RIR)':'Težina serije (RPE)'}</b></div><div class="scale" role="group" aria-label="${eff.toUpperCase()}">${(eff=='rir'?['0','1','2','3','4','5']:['6','7','8','9','10']).map(v=>`<button class="${String(x.e)===v?'on':''}" aria-pressed="${String(x.e)===v}" onclick="nEff(${ei},${si},'${v}')">${v=='5'&&eff=='rir'?'5+':v}</button>`).join('')}</div>`:'')+`<button class="btn acc full" onclick="nLog(${ei},${si})">Upiši seriju</button>`}${skB}</div>`;
   const c=cards[f],hd=c.querySelectorAll('.hd')[G[f].indexOf(ei)];hd.insertAdjacentHTML('afterend',panel)}
  else{sub=fin[f]?'Sve serije su gotove.':'Upiši minute i potvrdi.';cards[f].insertAdjacentHTML('beforeend',skB)}
  if(skp[f])sub='Preskočeno.'}
 else{const L=G.map((g,i)=>[g,i]).filter(([,i])=>!fin[i]);if(L.length)end.insertAdjacentHTML('beforebegin',`<div class="card stack nleft"><h3>Nije odrađeno</h3><div class="list">${L.map(([g,i])=>`<button class="tap between" style="width:100%;gap:10px;text-align:left" onclick="nBack(${i})"><span style="min-width:0"><b>${nm(g)}</b><br><span class="xs mute">${g.map(j=>{const e=dr.ex[j];return e.type=='cardio'?'nije odrađeno':e.sets.filter(x=>x.ok).length+' od '+e.sets.length+' serija'}).join(' + ')}</span></span><span class="s b" style="flex:none">Odradi</span></button>`).join('')}</div></div>`)}
 const fb=main.parentNode.querySelector('.wbar .btn');if(fb){const last=f==G.length;fb.className='btn '+(last?'acc':'ghost');fb.innerHTML=I('check','sm')+(last?' Spremi trening':' Završi trening');fb.onclick=last?nFin:()=>nFoc(G.length)}
 $('#top').insertAdjacentHTML('afterend',heroEl('',head,sub));const on=main.querySelector('.nchips .on');if(on)on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.offsetLeft-16};
 Object.defineProperty(wv,'asked',{get:()=>old.asked,set:v=>old.asked=v})}
{const b=beginW;beginW=function(...a){FOC=null;return b(...a)}}
if(!window.KFIT_MOJA)boot();
