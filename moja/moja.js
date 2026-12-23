/* Osobna probna aplikacija: novi izgled + podaci sa sata. Bez prijave, sve je na ovom mobitelu; sa satom razgovara samo testni API. */
const SAT_ON=false; /* sat je na cekanju dok ne bude prave iPhone aplikacije; true vraca karticu */
const SAT_API='https://wkzvnrzaagdxfgtgiajf.supabase.co/functions/v1/wearables';
{const seed=demoSeed;demoSeed=function(){const d=seed(),c=d.clients.find(x=>x.id==d.links[0].client_id);Object.assign(c,{f:'Domagoj',l:'',goal:''});const me=d.me&&d.me[c.id];if(me){Object.assign(me.client,{f:'Domagoj',l:'',goal:''});me.trainings=[]}d.logs[c.id]=[];d.trainings=[];
 d.prog[c.id].msg='Ovo je tvoja probna aplikacija. Kreće prazna, a sve što upišeš ostaje samo na ovom mobitelu. Program mijenjaš preko gumba „Kao trener”.';return d}}
let SAT={token:LS.get('sat-token',null),days:LS.get('sat-days',[]),err:''},SATT;
async function satCall(m,p,body){const r=await fetch(SAT_API+p,{method:m,headers:{...(body?{'content-type':'application/json'}:{}),...(SAT.token&&p!='/pair'?{authorization:'Bearer '+SAT.token}:{})},body:body&&JSON.stringify(body)});
 const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||'Greška '+r.status);e.status=r.status;throw e}return j}
async function satSync(){if(!SAT_ON||!SAT.token||ROLE!='client')return;try{const d=(await satCall('GET','/mine?days=30')).daily,neu=JSON.stringify(d)!=JSON.stringify(SAT.days);SAT.days=d;SAT.err='';LS.set('sat-days',d);
  d.forEach(x=>{const mk=(k,data)=>{const id=k+'-'+x.day,o=LOGS.find(r=>r.id==id);if(o&&(o.data.src!='sat'||JSON.stringify(o.data)==JSON.stringify(data)))return;put({id,kind:k,day:x.day,data})}; /* ručni upis se ne dira */
   if(x.steps!=null)mk('steps',{n:x.steps,src:'sat'});if(x.weight_kg!=null)mk('weight',{kg:+x.weight_kg,src:'sat'})});
  if(neu&&VIEW!='workout'&&!$('.ov'))keepScroll(render)}
 catch(e){SAT.err=e.status==401?'Veza je prekinuta. Spoji sat ponovno.':'Sat se trenutačno ne može osvježiti.'}satStat()}
const satDay=()=>SAT.days.find(x=>x.day==today());
const satRows=x=>[['Koraci',x.steps,''],['Puls u mirovanju',x.resting_hr,'/min'],['HRV',x.hrv_ms,'ms'],['Aktivne kalorije',x.active_kcal,'kcal'],['San',x.sleep_min==null?null:Math.floor(x.sleep_min/60)+' h '+x.sleep_min%60+' min','']].filter(r=>r[1]!=null);
function satCard(){if(!SAT_ON)return'';const x=satDay();if(!SAT.token)return`<button class="card tap" onclick="satM()">${I('steps')}<div style="flex:1"><div class="b">Poveži Apple Watch</div><p class="s mute">Koraci sa sata stižu sami</p></div>${I('chev')}</button>`;
 return`<div class="card stack"><div class="between"><h3>Sa sata danas</h3><button class="btn sm ghost" onclick="satM()">Postavke</button></div>${x?`<div class="grid2">${satRows(x).map(([l,v,u])=>`<div class="card flat" style="padding:12px"><div class="xs mute">${l}</div><div class="big" style="font-size:30px">${l=='San'?v:Math.round(+v).toLocaleString('hr-HR')} <span class="xs mute">${u}</span></div></div>`).join('')}</div>`:`<p class="s mute">${SAT.err||'Danas još nema podataka. Pokreni prečac na iPhoneu.'}</p>`}</div>`}
{const old=homeView;homeView=function(){return old().replace('<div class="stack">','<div class="stack">'+satCard())}}
function satStat(){const e=$('#satst');if(!e)return;const x=satDay();e.innerHTML=x?`<b style="color:var(--ok)">Radi. Stiglo: ${satRows(x).map(r=>(r[0]=='HRV'?'HRV':r[0].toLowerCase())+' '+(r[0]=='San'?r[1]:Math.round(+r[1]).toLocaleString('hr-HR'))).join(', ')}.</b>`:esc(SAT.err||'Čekam prve podatke…')}
async function satCopy(t,b){try{await navigator.clipboard.writeText(t);const o=b.textContent;b.textContent='Kopirano';setTimeout(()=>b.textContent=o,1500)}catch(e){toast('Kopiranje nije uspjelo. Pokušaj ponovno.')}}
async function satPair(b){b.disabled=true;try{const r=await satCall('POST','/pair',{consent:true});SAT.token=r.token;SAT.days=[];SAT.err='';LS.set('sat-token',r.token);LS.set('sat-days',[]);document.querySelectorAll('.ov').forEach(close);keepScroll(render);satM()}catch(e){b.disabled=false;toast(e.status?e.message:'Nema veze. Provjeri internet.')}}
async function satOff(){if(!await ask('Odspojiti sat? Podaci sa sata brišu se s poslužitelja, a ono što je već u aplikaciji ostaje.','Odspoji',1))return;try{await satCall('DELETE','/mine')}catch(e){if(e.status!=401){toast('Nije uspjelo. Provjeri internet.');return}}SAT={token:null,days:[],err:''};LS.del('sat-token');LS.del('sat-days');document.querySelectorAll('.ov').forEach(close);keepScroll(render);toast('Sat je odspojen.')}
function satM(){const st=(n,t,x)=>`<div class="card flat" style="padding:14px"><b>${n}. ${t}</b><div class="s" style="margin-top:6px;display:grid;gap:8px">${x}</div></div>`,cp=(l,v)=>`<button class="btn ghost full" onclick="satCopy(${v},this)">${l}</button>`;
 sheet(SAT.token?`<div class="stack">${sheetHd('Apple Watch')}<p id="satst" class="s mute" role="status"></p>
<a class="btn acc full" href="shortcuts://create-shortcut">Otvori novi prečac</a><p class="xs mute">U aplikaciji Prečaci dodaj ove tri radnje redom. Na hrvatskom iPhoneu nazivi su prevedeni.</p>
${st(1,'Find Health Samples','<span>Vrsta: <b>Steps</b> (koraci)</span><span>Start Date: <b>is today</b></span><span>Dodaj filtar <b>Source</b> i odaberi svoj Apple Watch</span>')}
${st(2,'Calculate Statistics','<span>Odaberi <b>Sum</b> (zbroj)</span>')}
${st(3,'Get Contents of URL','<span>U polje URL zalijepi adresu:</span>'+cp('Kopiraj adresu',"SAT_API+'/ingest'")+'<span>Otvori dodatna polja. Method: <b>POST</b>, Request Body: <b>JSON</b></span><span>Dodaj polje vrste Text, naziv <b>token</b>, a za vrijednost zalijepi:</span>'+cp('Kopiraj token','SAT.token')+'<span>Dodaj još jedno Text polje, naziv <b>steps</b>, a za vrijednost odaberi rezultat iz 2. koraka</span>')}
<p class="s">Pokreni prečac i dopusti pristup Zdravlju. Kad podaci stignu, gore će pisati „Radi”.</p>
<details><summary class="s b" style="min-height:44px;display:flex;align-items:center">Kasnije: puls, HRV i automatsko slanje</summary><div class="s stack"><p>Za svaki podatak ponovi radnje 1 i 2 prije radnje 3, pa dodaj Text polje:</p><p><b>resting_hr</b>: Resting Heart Rate, Average<br><b>hrv_ms</b>: Heart Rate Variability, Average<br><b>active_kcal</b>: Active Energy, Sum</p><p>Automatski: kartica Automation, Time of Day, svaki dan, Run Immediately, pa odaberi ovaj prečac. Odaberi vrijeme kad koristiš mobitel, jer zaključan iPhone možda ne da podatke iz Zdravlja.</p></div></details>
<button class="btn ghost full" style="color:var(--bad)" onclick="satOff()">Odspoji i obriši podatke</button></div>`
 :`<div class="stack">${sheetHd('Poveži Apple Watch')}<p>Tvoj iPhone će jednom dnevno poslati korake, a po želji i puls, HRV i kalorije.</p><p class="s mute">Podaci idu u testnu bazu K-FIT-a u Frankfurtu, odvojenu od klijenata. Možeš ih obrisati kad god želiš.</p><button class="btn acc full" onclick="satPair(this)">Pristajem, poveži</button></div>`);
 satStat();clearInterval(SATT);if(SAT.token){satSync();SATT=setInterval(()=>$('#satst')?satSync():clearInterval(SATT),5000)}}
{const old=loadClient;loadClient=async function(...a){const r=await old(...a);satSync();return r}}
addEventListener('visibilitychange',()=>{if(!document.hidden)satSync()});
boot();
