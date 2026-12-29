/* K-FIT: crtani prikaz vježbi. Zajedničko za početnu i stranicu vježbi. */
(function(){
var R=Math.PI/180,LS=40,LT=42,TR=47,UA=28,FA=25,NS='http://www.w3.org/2000/svg';
function L(a,b,d){return a+(b-a)*d}
function LP(a,b,d){return[L(a[0],b[0],d),L(a[1],b[1],d)]}
function pol(p,l,g){return[p[0]+l*Math.sin(g*R),p[1]+l*Math.cos(g*R)]}
function ik(a,b,l1,l2,s){var x=b[0]-a[0],y=b[1]-a[1],D=Math.hypot(x,y)||.01,m=Math.max(Math.abs(l1-l2)+.01,Math.min(l1+l2-.01,D)),q=(l1*l1-l2*l2+m*m)/(2*m),h=Math.sqrt(Math.max(0,l1*l1-q*q));return[a[0]+x/D*q+s*y/D*h,a[1]+y/D*q-s*x/D*h]}
function leg(s,h,ax){var an=[ax||0,5],k=pol(an,LS,s);return{an:an,k:k,h:pol(k,LT,-h)}}
function hang(sh,x){return[x,sh[1]-Math.sqrt(Math.max(1,53*53-(sh[0]-x)*(sh[0]-x)))]}
function hinge(s,h,t,x){var o=leg(s,h);o.sh=pol(o.h,TR,t);o.ha=hang(o.sh,x);o.el=LP(o.sh,o.ha,.53);o.bar=o.ha;return o}
function split(d,r){var o={an:[20,5],h:LP([-6,82],[-8,46],d)};o.k=ik(o.an,o.h,LS,LT,1);o.an2=r;o.k2=ik(o.h,r,LT,LS,-1);o.sh=pol(o.h,TR,L(3,r[1]>30?14:6,d));o.ha=[o.sh[0]+1,o.sh[1]-53];o.el=LP(o.sh,o.ha,.53);return o}
var EX=[
{id:'cucanj',n:'Čučanj',g:'Noge',w:'Prednja loža i stražnjica',m:['quad','glute'],b:[2,186],j:'k',l:'koljeno',pl:1,t:[3,1,1.2],f:'dolje',
 p:function(d){var o=leg(L(2,29,d),L(2,93,d)),t=Math.asin((5-o.h[0])/TR);o.bar=[5,o.h[1]+TR*Math.cos(t)];o.sh=[5+5*Math.cos(t),o.bar[1]-5-5*Math.sin(t)];o.el=[o.sh[0]-9-8*Math.sin(t),o.sh[1]-17+3*Math.sin(t)];o.ha=[4,o.bar[1]];return o},
 c:[['Namjesti se.','Šipka iznad sredine stopala. Udah, trbuh čvrst.'],['Dolje polako.','Ti spuštaš kilažu, ne ona tebe.'],['Zadrži.','Cijelo stopalo na podu, koljena prate prste.'],['Gore, snažno.','Kukovi i prsa idu gore zajedno.']],e:'Kukovi krenu gore prvi, a prsa padnu naprijed. Smanji kilažu i kreni gore cijelim tijelom odjednom.'},
{id:'mrtvo-dizanje',n:'Mrtvo dizanje',g:['Noge','Leđa'],w:'Stražnjica, stražnja loža i leđa',m:['glute','ham','back'],b:[0,186],j:'h',l:'kuk',pl:1,t:[1.4,.8,2.4],f:'gore',
 p:function(d){return hinge(L(15,2,Math.min(1,d*1.5)),L(75,2,d),L(65,3,d),10)},
 c:[['Zategni se.','Šipka uz potkoljenicu, ruke ravne, leđa ravna.'],['Odgurni pod.','Šipka ide gore uz noge, cijelo vrijeme blizu.'],['Uspravi se.','Stisni stražnjicu. Ne naginji se unatrag.'],['Spusti kontrolirano.','Prvo kukovi natrag, onda koljena.']],e:'Šipka se odmakne od nogu i leđa se zaoble. Drži je uz tijelo od poda do kraja.'},
{id:'rumunjsko',n:'Rumunjsko mrtvo dizanje',s:'Rumunjsko MD',g:['Noge','Gluteus'],w:'Stražnja loža i stražnjica',m:['ham','glute'],b:[0,186],j:'h',l:'kuk',pl:1,t:[3,.8,1.4],f:'dolje',
 p:function(d){return hinge(L(2,4,d),L(2,42,d),L(3,75,d),11)},
 c:[['Stani uspravno.','Koljena malo popuštena i takva ostaju.'],['Kukovi natrag.','Kao da stražnjicom zatvaraš vrata.'],['Stani na istezanju.','Osjetiš stražnju ložu. Leđa su i dalje ravna.'],['Kukovi naprijed.','Vrati se gore stražnjicom, ne leđima.']],e:'Pretvori se u čučanj. Koljena jedva mijenjaju kut, a kukovi rade sav posao.'},
{id:'iskorak',n:'Iskorak',g:['Noge','Gluteus'],w:'Prednja loža i stražnjica',m:['quad','glute'],b:[-6,186],j:'k',l:'koljeno',db:1,t:[2.4,.8,1.2],f:'dolje',
 p:function(d){var o=split(d,[-46,14]);o.f2=[[-52,14],[-39,0]];return o},
 c:[['Zakorači dugo.','Stopala u širini kukova, ne na istoj crti.'],['Spusti se ravno dolje.','Stražnje koljeno ide prema podu.'],['Stani iznad poda.','Prednja peta ostaje na podu.'],['Gurni prednjom nogom.','Stražnja služi samo za ravnotežu.']],e:'Prekratak korak, pa se peta diže i sve ode u koljeno. Zakorači malo dalje.'},
{id:'bugarski',n:'Bugarski čučanj',g:['Noge','Gluteus'],w:'Stražnjica i prednja loža',m:['glute','quad'],b:[-8,186],j:'k',l:'koljeno',db:1,bx:[-70,-34,36],t:[3,.8,1.3],f:'dolje',
 p:function(d){var o=split(d,[-46,43]);o.f2=[[-41,49],[-62,44]];return o},
 c:[['Nađi razmak.','Gornji dio stopala je na klupi, prednja noga dovoljno daleko.'],['Dolje polako.','Trup je lagano naprijed, kuk ide natrag i dolje.'],['Drži ravnotežu.','Težina je na cijelom prednjem stopalu.'],['Gurni kroz petu.','Stražnja noga ne pomaže.']],e:'Previše guranja stražnjom nogom. Ako te ona peče, prednja ne radi dovoljno.'},
{id:'hip-thrust',n:'Hip thrust',g:'Gluteus',w:'Stražnjica',m:['glute','ham'],b:[4,170],lo:[0,43],j:'h',l:'kuk',pl:1,bx:[-64,-30,37],t:[1.2,1.2,2.4],f:'gore',
 p:function(d){var sh=[-38,47],a=L(42,-1,d)*R,h=[sh[0]+TR*Math.cos(a),sh[1]-TR*Math.sin(a)],an=[50,5];return{an:an,h:h,k:ik(h,an,LT,LS,-1),sh:sh,n:L(-58,-62,d),bar:[h[0]+1,h[1]+11],el:[h[0]-26,L(34,40,d)],ha:[h[0]-1,h[1]+11]}},
 c:[['Osloni lopatice.','Rub klupe je ispod lopatica, šipka na kukovima.'],['Gurni kukove gore.','Pete u pod, brada malo prema prsima.'],['Stisni gore.','Trup i natkoljenica su u ravnoj crti.'],['Spusti polako.','Ne padaj, zadrži napetost do kraja.']],e:'Izvijanje u križima na vrhu. Stani kad su kukovi ravni i stisni stražnjicu.'},
{id:'bench',n:'Bench press',g:'Prsa',w:'Prsa, ramena i triceps',m:['chest','delt','tri'],b:[4,170],lo:[38,34],j:'e',l:'lakat',pl:1,bx:[-58,30,42],t:[2.6,.8,1.2],f:'dolje',
 p:function(d){var o={sh:[-26,52],h:[21,50],an:[50,5]};o.k=ik(o.h,o.an,LT,LS,-1);o.n=-88;o.ha=[L(-26,-13,d),L(105,65,d)];o.el=[L(-26,-12,d),L(80,40,d)];o.bar=o.ha;return o},
 c:[['Napravi čvrstu bazu.','Lopatice skupi i spusti, stopala na podu.'],['Spusti na prsa.','Laktovi idu koso od tijela, ne ravno u stranu.'],['Dotakni, ne odbijaj.','Šipka dotakne donji dio prsa.'],['Gurni gore i natrag.','Završi iznad ramena.']],e:'Laktovi rašireni u visini ramena. Privuci ih malo prema tijelu i ramena će ti zahvaliti.'},
{id:'sklek',n:'Sklek',g:'Prsa',w:'Prsa, triceps i trbuh',m:['chest','tri','abs'],b:[-3,186],lo:[-20,44],j:'e',l:'lakat',t:[2.4,.6,1],f:'dolje',
 p:function(d){var an=[-74,15],y=L(54,19,d),g=Math.asin((y-15)/129),u=[Math.cos(g),Math.sin(g)],q=function(l){return[an[0]+u[0]*l,an[1]+u[1]*l]},sh=q(129);return{an:an,k:q(40),h:q(82),sh:sh,n:L(66,80,d),ha:[48,3],el:LP([48,29],[31,26],Math.sin(d*Math.PI/2)),f1:[[-79,18],[-72,0]],tr:sh}},
 c:[['Tijelo kao daska.','Dlanovi ispod ramena, stražnjica stisnuta.'],['Spusti cijelo tijelo.','Prsa i kukovi idu dolje zajedno.'],['Stani nisko.','Prsa su tik iznad poda, laktovi koso.'],['Odgurni pod.','Gore u jednom komadu.']],e:'Kukovi propadnu prije prsa. Ako se to dogodi, stavi ruke na klupu i radi kvalitetno.'},
{id:'potisak',n:'Potisak iznad glave',s:'Potisak iznad glave',g:'Ramena',w:'Ramena i triceps',m:['delt','tri'],b:[4,222],j:'e',l:'lakat',pl:1,t:[1.3,.8,2.4],f:'gore',
 p:function(d){var o=leg(1,1);o.sh=pol(o.h,TR,2);o.ha=[L(13,3,d)+9*Math.sin(Math.PI*d),L(o.sh[1]+3,o.sh[1]+52,d)];o.el=ik(o.sh,o.ha,UA,FA,1);o.bar=o.ha;o.n=L(-6,3,d);return o},
 c:[['Stani čvrsto.','Šipka na gornjem dijelu prsa, stražnjica stisnuta.'],['Gurni gore.','Makni glavu malo natrag da šipka prođe.'],['Zaključaj iznad glave.','Šipka je iznad ramena i sredine stopala.'],['Spusti uz lice.','Isti put natrag, pod kontrolom.']],e:'Naginjanje unatrag i izvijanje u križima. Stisni trbuh ili uzmi manju kilažu.'},
{id:'veslanje',n:'Veslanje u pretklonu',s:'Veslanje u pretklonu',g:'Leđa',w:'Leđa i biceps',m:['back','bi'],b:[4,186],la:[56,72],j:'e',l:'lakat',pl:1,t:[1.2,.8,2.2],f:'gore',
 p:function(d){var o=leg(8,36);o.sh=pol(o.h,TR,62);o.ha=LP(hang(o.sh,17),[4,78],d);o.el=ik(o.sh,o.ha,UA,FA,1);o.bar=o.ha;return o},
 c:[['Nagni se i zaključaj.','Leđa su ravna i trup miruje cijelu seriju.'],['Povuci laktovima.','Šipka ide prema donjem dijelu trbuha.'],['Skupi lopatice.','Kratko zadrži na vrhu.'],['Pusti do kraja.','Ruke se skroz isprave, trup ostaje isti.']],e:'Trzanje trupom. Ako moraš zamahnuti, kilaža je prevelika.'},
{id:'zgib',n:'Zgib',g:'Leđa',w:'Leđa i biceps',m:['back','bi'],b:[0,222],j:'e',l:'lakat',hb:[2,198],t:[1.4,.7,2.6],f:'gore',
 p:function(d){var ha=[2,198],sh=LP([0,146],[-7,176],d),h=pol(sh,TR,L(181,174,d)),k=pol(h,LT,L(174,166,d)),an=pol(k,LS,L(212,216,d));return{sh:sh,h:h,k:k,an:an,ha:ha,el:ik(sh,ha,UA,FA,1),n:L(2,-10,d),f1:[[an[0]-6,an[1]+1],[an[0]-5,an[1]-20]],tr:sh}},
 c:[['Objesi se.','Ruke ravne, ramena odmaknuta od ušiju.'],['Laktovi u džepove.','Vuci laktove dolje, ne bradu gore.'],['Prsa prema šipki.','Brada je iznad šipke, vrat opušten.'],['Dolje polako.','Do ravnih ruku, bez pada.']],e:'Pola pokreta. Bolje tri zgiba do ravnih ruku nego deset napola.'},
{id:'biceps',n:'Biceps pregib',g:'Ruke',w:'Biceps',m:['bi'],b:[4,186],lo:[-27,0],j:'e',l:'lakat',dc:1,t:[1.2,.6,2.6],f:'gore',
 p:function(d){var o=leg(1,1);o.sh=pol(o.h,TR,2);o.el=[o.sh[0]-1,o.sh[1]-28];o.ha=pol(o.el,FA,180-L(12,142,d));return o},
 c:[['Laktovi uz tijelo.','Tu ostaju do kraja serije.'],['Podigni bez zamaha.','Miče se samo podlaktica.'],['Stisni gore.','Zglob šake ostaje ravan.'],['Spuštaj sporo.','Do skoro ravne ruke.']],e:'Njihanje tijelom i laktovi koji bježe naprijed. Nasloni se na zid i odmah ćeš osjetiti razliku.'},
{id:'kickback',n:'Zamah unatrag na sajli',s:'Zamah na sajli',g:'Gluteus',w:'Stražnjica',m:['glute'],b:[6,186],j:'h',l:'kuk',cb:[58,10,62,150,1],t:[1.2,.9,2.2],f:'gore',lo:[-30,8],
 p:function(d){var h=[0,86],k=pol(h,LT,L(172,212,d)),an=pol(k,LS,L(180,222,d)),sh=pol(h,TR,L(16,26,d)),ha=[61,108];return{h:h,k:k,an:an,f1:toe(an,k,-16),an2:[2,5],k2:[3,45],sh:sh,ha:ha,el:ik(sh,ha,UA,FA,1),tr:an}},
 c:[['Uhvati se i nagni.','Trup je lagano naprijed, trbuh čvrst.'],['Gurni petu unatrag.','Noga ide iz kuka, koljeno je gotovo ravno.'],['Stisni.','Stani kad osjetiš stražnjicu, ne križa.'],['Vrati polako.','Sajla te vuče, ti je kočiš.']],e:'Prevelik zamah i izvijanje u križima. Kraći pokret i čvrst trbuh rade više.'},
{id:'penjanje',n:'Penjanje na klupu',g:['Gluteus','Noge'],w:'Stražnjica i prednja loža',m:['glute','quad'],b:[14,224],j:'k',l:'koljeno',db:1,bx:[14,62,32],t:[1.4,.8,2.4],f:'gore',
 p:function(d){var h=LP([2,85],[33,117.5],d),an=[34,37],a2=[L(-6,22,d),5+40*Math.sin(d*Math.PI/2)],sh=pol(h,TR,L(17,3,d)+8*Math.sin(d*Math.PI));return{an:an,h:h,k:ik(an,h,LS,LT,1),an2:a2,k2:ik(a2,h,LS,LT,1),sh:sh,ha:[sh[0]+1,sh[1]-53],el:[sh[0]+.5,sh[1]-28]}},
 c:[['Cijelo stopalo na klupu.','Koljeno gleda u smjeru prstiju.'],['Popni se gornjom nogom.','Guraš kroz petu, donja noga ne odguruje.'],['Uspravi se gore.','Kukovi su ravni, ne žuri dolje.'],['Spusti se polako.','Tu je pola posla. Bez padanja.']],e:'Odguravanje donjom nogom. Digni prste te noge i odmah ćeš osjetiti razliku.'},
{id:'listovi-stojeci',n:'Podizanje na prste',s:'Podizanje na prste',g:'Listovi',w:'Listovi',m:['calf'],b:[4,206],j:'a',l:'gležanj',db:1,bl:1,t:[1.2,1,2.6],f:'gore',lo:[-26,-2],
 p:function(d){var a=L(-16,36,d)*R,u=[Math.cos(a),-Math.sin(a)],n=[Math.sin(a),Math.cos(a)],t=[22,13],h=[t[0]-23*u[0],t[1]-23*u[1]],an=[h[0]+6*u[0]+5*n[0],h[1]+6*u[1]+5*n[1]],k=pol(an,LS,L(3,1,d)),hp=pol(k,LT,L(-2,-1,d)),sh=pol(hp,TR,2);return{an:an,f1:[h,t],k:k,h:hp,sh:sh,ha:[sh[0]+1,sh[1]-53],el:[sh[0]+.5,sh[1]-28],tr:h}},
 c:[['Prednji dio stopala na rub.','Peta visi, koljeno je gotovo ravno.'],['Digni se visoko.','Težina ide preko palca, ne preko vanjskog ruba.'],['Zadrži gore.','Jedna puna sekunda.'],['Spusti petu ispod ruba.','Polako, dok ne osjetiš istezanje.']],e:'Poskakivanje kratkim pokretom. Manje kilaže, puni opseg i pauza gore.'},
{id:'listovi-sjedeci',n:'Podizanje na prste sjedeći',s:'Listovi sjedeći',g:'Listovi',w:'Listovi, donji dio',m:['calf'],b:[-4,176],j:'a',l:'gležanj',pl:1,pr:13,nd:1,bl:1,bx:[-62,-18,41],t:[1.2,1,2.4],f:'gore',lo:[30,6],
 p:function(d){var a=L(-14,32,d)*R,u=[Math.cos(a),-Math.sin(a)],n=[Math.sin(a),Math.cos(a)],t=[22,13],h=[t[0]-23*u[0],t[1]-23*u[1]],an=[h[0]+6*u[0]+5*n[0],h[1]+6*u[1]+5*n[1]],k=pol(an,LS,L(0,-4,d)),hp=[-36,50],sh=pol(hp,TR,3);return{an:an,f1:[h,t],k:k,h:hp,sh:sh,bar:[k[0]-9,k[1]+17],ha:[k[0]-13,k[1]+15],el:[-24,sh[1]-26],tr:h}},
 c:[['Sjedni uspravno.','Uteg je na koljenima, prsti na povišenju.'],['Gurni prste u pod.','Pete idu gore koliko mogu.'],['Zadrži gore.','Osjetiš donji dio lista.'],['Spusti ispod razine.','Puno istezanje prije novog ponavljanja.']],e:'Guranje rukama ili trupom. Ruke samo drže uteg.'},
{id:'kosi-potisak',n:'Kosi potisak bučicama',s:'Kosi potisak',g:'Prsa',w:'Gornji dio prsa, ramena i triceps',m:['chest','delt','tri'],b:[2,176],j:'e',l:'lakat',dc:1,inc:1,t:[2.6,.8,1.2],f:'dolje',lo:[32,16],
 p:function(d){var h=[8,46],sh=[-25,79],an=[48,5];return{h:h,sh:sh,an:an,k:ik(h,an,LT,LS,-1),n:-42,ha:[L(-20,-6,d),L(131,96,d)],el:[L(-21,-7,d),L(106,72,d)]}},
 c:[['Klupa na blagi kut.','Oko 30 stupnjeva. Lopatice skupljene.'],['Spusti uz prsa.','Laktovi idu koso, podlaktice su okomite.'],['Osjeti istezanje.','Bučice su u visini gornjih prsa.'],['Gurni gore.','Bučice se približe, ali ne lupaju.']],e:'Prestrma klupa, pa sve preuzmu ramena. Spusti naslon.'},
{id:'razvlacenje',n:'Razvlačenje bučicama',s:'Razvlačenje',g:'Prsa',w:'Prsa',m:['chest'],kraj:1,b:[0,176],t:[3,.8,1.6],f:'dolje',
 c:[['Bučice iznad prsa.','Laktovi malo savijeni i takvi ostaju.'],['Otvori ruke u luku.','Kao da grliš veliko stablo.'],['Stani u visini prsa.','Osjetiš istezanje, ramena su mirna.'],['Zatvori istim lukom.','Stisni prsa, ne guraj rukama.']],e:'Preteške bučice, pa se pokret pretvori u potisak. Ovdje je kilaža manja nego što misliš.'},
{id:'triceps-sajla',n:'Triceps potisak na sajli',s:'Triceps na sajli',g:'Ruke',w:'Triceps',m:['tri'],b:[14,206],j:'e',l:'lakat',cb:[26,184,50,190],dc0:1,t:[1.2,.8,2.2],f:'dolje',lo:[-28,2],
 p:function(d){var o=leg(3,4);o.sh=pol(o.h,TR,9);o.el=[o.sh[0]-3,o.sh[1]-27.8];o.ha=pol(o.el,FA,180-L(112,8,d));return o},
 c:[['Laktovi uz tijelo.','Trup lagano naprijed, ramena dolje.'],['Gurni do ravnih ruku.','Miče se samo podlaktica.'],['Stisni dolje.','Kratko zadrži triceps napetim.'],['Pusti do prsa.','Laktovi ostaju na mjestu.']],e:'Laktovi se šire i trup gura kilažu. Smanji teret i zalijepi laktove uz tijelo.'},
{id:'francuski',n:'Francuski potisak',g:'Ruke',w:'Triceps',m:['tri'],b:[2,170],j:'e',l:'lakat',dc:1,bx:[-58,30,42],t:[2.6,.6,1.2],f:'dolje',lo:[27,8],
 p:function(d){var o={sh:[-26,52],h:[21,50],an:[50,5],n:-88};o.k=ik(o.h,o.an,LT,LS,-1);o.el=[-32,79.4];o.ha=pol(o.el,FA,L(-12,-112,d));return o},
 c:[['Ruke iznad prsa.','Laktovi gledaju u strop.'],['Spusti iza čela.','Nadlaktice miruju, savija se samo lakat.'],['Stani iznad klupe.','Osjetiš istezanje tricepsa.'],['Ispruži ruke.','Gore bez širenja laktova.']],e:'Laktovi bježe u stranu. Uži hvat i manja kilaža to obično riješe.'},
{id:'propadanja',n:'Propadanja',g:['Ruke','Prsa'],w:'Triceps i prsa',m:['tri','chest'],b:[0,206],j:'e',l:'lakat',rail:1,t:[2.4,.6,1.2],f:'dolje',lo:[-34,4],
 p:function(d){var sh=[L(1,13,d),L(147,119,d)],ha=[0,96],h=pol(sh,TR,L(183,200,d)),k=pol(h,LT,L(178,172,d)),an=pol(k,LS,L(236,258,d));return{sh:sh,ha:ha,h:h,k:k,an:an,f1:toe(an,k,40),el:d<.03?[0,120]:ik(sh,ha,UA,FA,1),tr:sh}},
 c:[['Ruke ravne, ramena dolje.','Prsa otvorena, noge mirne.'],['Spusti se kontrolirano.','Laktovi idu unatrag, trup lagano naprijed.'],['Stani kod pravog kuta.','Dublje samo ako ramena to podnose.'],['Gurni gore.','Do ravnih ruku, bez trzaja.']],e:'Ramena se dignu do ušiju. Ako se to dogodi, kreni s klupom ili gumom.'},
{id:'trbusnjak',n:'Trbušnjak',g:'Trbuh',w:'Trbuh, gornji dio',m:['abs'],b:[2,154],t:[1.4,1,2.2],f:'gore',
 p:function(d){var h=[10,8],an=[50,5],a=L(1,42,d)*R,mid=[L(-13.4,-12.6,d),L(8.5,13,d)],sh=[mid[0]-23.5*Math.cos(a),mid[1]+23.5*Math.sin(a)],n=L(-86,-42,d),u=[Math.sin(n*R),Math.cos(n*R)],f=[Math.cos(n*R),-Math.sin(n*R)];return{h:h,mid:mid,sh:sh,an:an,k:ik(h,an,LT,LS,-1),n:n,ha:[sh[0]+17*u[0]-2*f[0],sh[1]+17*u[1]-2*f[1]],el:[sh[0]+9*u[0]+17*f[0],sh[1]+9*u[1]+17*f[1]],tr:sh}},
 c:[['Križa na podu.','Koljena savijena, ruke uz glavu bez povlačenja.'],['Podigni lopatice.','Rebra idu prema kukovima, uz izdah.'],['Stisni gore.','Mali pokret, ali puna napetost.'],['Spusti kralježak po kralježak.','Ne odmaraj glavu na podu.']],e:'Povlačenje glave rukama. Gledaj u strop i drži razmak između brade i prsa.'},
{id:'obrnuti',n:'Obrnuti trbušnjak',g:'Trbuh',w:'Trbuh, donji dio',m:['abs'],b:[-1,168],t:[1.4,.8,2.6],f:'gore',
 p:function(d){var sh=[-46,10],h=LP([1,9],[-8,27],d),mid=LP([-22.5,9],[-25,11],d),k=LP([6,50.5],[-37,56],d),an=pol(k,LS,L(94,48,d));return{sh:sh,mid:mid,h:h,k:k,an:an,f1:toe(an,k,25),n:-88,ha:[4,4],el:[-22,4.5],tr:k}},
 c:[['Lezi i digni noge.','Koljena iznad kukova, ruke uz tijelo.'],['Zarolaj zdjelicu.','Koljena idu prema prsima, kukovi se odvoje od poda.'],['Zadrži kratko.','Trbuh drži, ne ruke.'],['Spusti polako.','Križa dodirnu pod prije nego noge odu dalje.']],e:'Zamah nogama. Ako se njišeš, uspori i skrati pokret.'},
{id:'plank',n:'Plank',g:'Trbuh',w:'Cijeli trbuh i stražnjica',m:['abs'],b:[-8,186],t:[1,4,1],f:'gore',
 p:function(d){var sh=[44,31],an=[-83,L(9,15,d)],h=LP([0,13.5],[-2.8,26],d),k=LP([-42,7.5],[-43.8,20.5],d);return{sh:sh,h:h,k:k,an:an,n:L(82,82,d),el:[44,3.5],ha:[67,4],f1:d>.5?[[-88,18],[-81,0]]:[[-88,L(12,18,d*2)],[-81,0]],tr:h}},
 c:[['Laktovi ispod ramena.','Koljena su još na podu.'],['Digni koljena.','Tijelo je jedna ravna crta.'],['Zategni sve i diši.','Stražnjica stisnuta, rebra dolje. 20 do 40 sekundi.'],['Spusti koljena.','Stani prije nego križa popuste.']],e:'Propadanje u križima. Bolje 20 sekundi čvrsto nego minuta viseći.'},
{id:'noge-u-visu',n:'Podizanje nogu u visu',s:'Noge u visu',g:'Trbuh',w:'Trbuh, donji dio',m:['abs'],b:[10,222],j:'h',l:'kuk',hb:[2,198],t:[1.4,.8,2.6],f:'gore',lo:[-30,0],
 p:function(d){var sh=[0,146],h=LP([-1,99],[7,100.5],d),k=pol(h,LT,L(176,76,d)),an=pol(k,LS,L(184,104,d));return{sh:sh,mid:LP([-.5,122.5],[-1.5,122],d),h:h,k:k,an:an,f1:toe(an,k,35),ha:[2,198],el:[1,174],n:2,tr:an}},
 c:[['Objesi se mirno.','Ramena aktivna, tijelo se ne njiše.'],['Podigni koljena i zdjelicu.','Trbuhom, ne zamahom.'],['Zadrži gore.','Zdjelica je blago podvučena.'],['Spusti kontrolirano.','Do kraja, ali bez njihanja.']],e:'Njihanje cijelim tijelom. Kreni sa savijenim koljenima i sporije.'},
{id:'dead-bug',n:'Dead bug',g:'Trbuh',w:'Duboki trbuh i stabilnost',m:['abs'],b:[-8,206],t:[2.2,.8,1.8],f:'dolje',
 p:function(d){var h=[0,9],sh=[-47,10],k=[1,51],an=[41,49],k2=LP([5,51],[38,27],d),a2=LP([44,49],[74,15],d),ha=LP([-44,63],[-94,31],d);return{h:h,sh:sh,k:k,an:an,f1:toe(an,k,15),k2:k2,an2:a2,f2:toe(a2,k2,15),n:-88,ha:ha,el:LP(sh,ha,.53),ha2:[-41,63],el2:[-44,37],tr:ha}},
 c:[['Križa pritisnuta u pod.','Ruke gore, koljena iznad kukova.'],['Ispruži suprotnu ruku i nogu.','Polako, uz izdah.'],['Stani iznad poda.','Križa se nisu pomaknula.'],['Vrati i zamijeni stranu.','Trup je miran cijelo vrijeme.']],e:'Križa se odvoje od poda. Spusti nogu samo dokle možeš držati leđa dolje.'},
{id:'kotacic',n:'Trbušni kotačić',s:'Kotačić',g:'Trbuh',w:'Cijeli trbuh',m:['abs'],b:[8,216],wh:1,t:[2.6,.6,1.6],f:'dolje',
 p:function(d){var k=[-30,6],an=[-69,6],h=LP([-35,47.5],[1,34.5],d),sh=LP([9,65],[47,22],d),ha=LP([20,11],[97,11],d);return{k:k,an:an,f1:[[-73,10],[-92,3]],h:h,mid:LP([-13,62],[24,30],d),sh:sh,ha:ha,el:LP(sh,ha,.53),n:L(74,80,d)}},
 c:[['Klekni i zaobli leđa.','Kotačić ispod ramena, trbuh čvrst.'],['Kotrljaj naprijed.','Kukovi idu zajedno s rukama.'],['Stani dok držiš.','Prije nego križa propadnu.'],['Povuci trbuhom natrag.','Ne sjedaj na pete.']],e:'Prevelik raspon prerano. Kreni pola metra i produljuj iz tjedna u tjedan.'}];

// --- crtanje lika: obrisi u lokalnim osima segmenta, zaglađeni u krivulje ---
function N(n){return n.toFixed(1)}
function curve(p){var n=p.length,r='M'+N(p[0][0])+' '+N(-p[0][1]);for(var i=0;i<n;i++){var a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n],k=.17;r+='C'+N(b[0]+(c[0]-a[0])*k)+' '+N(-(b[1]+(c[1]-a[1])*k))+' '+N(c[0]-(d[0]-b[0])*k)+' '+N(-(c[1]-(d[1]-b[1])*k))+' '+N(c[0])+' '+N(-c[1])}return r+'Z'}
function circ(c,r){return'M'+N(c[0]-r)+' '+N(-c[1])+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+-2*r+' 0Z'}
// s=1: prednja strana desno od smjera a->b; s=-1 obrnuto
function ax(a,b,s){var x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||.01;return{at:function(t,o){return[a[0]+x*t+s*y/l*o,a[1]+y*t-s*x/l*o]}}}
function wid(P,t,i){for(var k=1;k<P.length;k++)if(t<=P[k][0]||k==P.length-1){var a=P[k-1],b=P[k],q=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));q=q*q*(3-2*q);return a[i]+(b[i]-a[i])*q}}
function limb(a,b,s,P){var A=ax(a,b,s),f=[],k=[];P.forEach(function(p){f.push(A.at(p[0],p[1]));k.unshift(A.at(p[0],-p[2]))});return curve(f.concat(k))}
function mus(a,b,s,P,sd,t0,t1,inn){var A=ax(a,b,s),o=[],n=[],K=7;for(var i=0;i<=K;i++){var q=i/K,t=t0+(t1-t0)*q,w=Math.pow(Math.sin(Math.PI*(.04+.92*q)),.55),u=wid(P,t,sd>0?1:2)-.55,m=(u+inn)/2,h=(u-inn)/2*w;m+=(1-w)*(u-inn)*.22;o.push(A.at(t,sd*(m+h)));n.unshift(A.at(t,sd*(m-h)))}return curve(o.concat(n))}
var TH=[[-.04,3.6,3.4],[.05,5.3,4.5],[.2,5.7,5.1],[.42,7.4,6.6],[.68,8.5,7.6],[.9,8,8.2],[1.05,5.6,6]],
SH=[[-.02,2.6,2.7],[.12,2.8,3],[.32,3.4,4],[.55,4.1,6.3],[.72,4.4,6.8],[.9,4.8,5],[1.03,3.6,3.4]],
TO=[[-.12,5,5.4],[0,7.4,7.6],[.16,7.1,6.3],[.32,6.8,5.7],[.5,7.7,6.6],[.68,9.3,8],[.82,9.3,8.4],[.95,7,7.8],[1.08,3.6,5.6]],
UP=[[-.16,3.4,3.4],[-.04,5.6,5.4],[.14,6.1,5.8],[.4,5.3,5.2],[.62,4.9,4.9],[.85,3.7,3.9],[1.04,2.7,2.9]],
FO=[[-.06,2.8,2.8],[.08,3.9,3.6],[.28,4.4,3.9],[.55,3.4,3.1],[.85,2.3,2.2],[1,2.1,2]];
var TA1=[[-.24,5,5.4],[0,7.4,7.6],[.32,7.1,6.3],[.64,6.8,5.7],[1.04,7.6,6.5]],TA2=[[-.06,7.5,6.5],[.36,9.3,8],[.64,9.3,8.4],[.9,7,7.8],[1.16,3.6,5.6]];
// stopalo prema potkoljenici: p = koliko su prsti ispruženi (0 = pod pravim kutom)
function toe(an,k,p){var x=k[0]-an[0],y=k[1]-an[1],l=Math.hypot(x,y),fx=y/l,fy=-x/l,sx=-x/l,sy=-y/l,c=Math.cos(p*R),q=Math.sin(p*R),tx=c*fx+q*sx,ty=c*fy+q*sy,h=[an[0]+5*sx-5.5*tx,an[1]+5*sy-5.5*ty];return[h,[h[0]+23*tx,h[1]+23*ty]]}
function shoe(an,f){var h=f?f[0]:[an[0]-6,an[1]-5],t=f?f[1]:[an[0]+17,an[1]-5],x=t[0]-h[0],y=t[1]-h[1],l=Math.hypot(x,y),k=l/23,u=[x/l,y/l],n=[-u[1],u[0]];if((an[0]-h[0])*n[0]+(an[1]-h[1])*n[1]<0)n=[-n[0],-n[1]];var m=function(p){return[h[0]+(u[0]*p[0]+n[0]*p[1])*k,h[1]+(u[1]*p[0]+n[1]*p[1])*k]};
 return[curve([[-.6,1.6],[-.4,5],[.6,8.2],[4,8.9],[8.6,8.4],[12.5,6.2],[17,4.7],[21.4,3.7],[23.2,1.9],[20,1.1],[10,1.2]].map(m)),curve([[-.9,.1],[-.8,1.7],[4,2],[11,1.7],[18,1.9],[23.4,2.1],[23.3,.5],[18,0],[8,0]].map(m))]}
function body(o){var M=o.mid,B0=M||o.h,t=Math.atan2(o.sh[0]-B0[0],o.sh[1]-B0[1]),n=o.n==null?t*.45:o.n*R,u=[Math.sin(n),Math.cos(n)],f=[Math.cos(n),-Math.sin(n)],
 T=ax(o.h,M||o.sh,1),nb=ax(B0,o.sh,1).at(1,-.8),c=[o.sh[0]+1.2*f[0]+20.8*u[0],o.sh[1]+1.2*f[1]+20.8*u[1]],H=function(p){return[c[0]+f[0]*p[0]+u[0]*p[1],c[1]+f[1]*p[0]+u[1]*p[1]]},
 TA=ax(o.k,o.h,1),g1=TA.at(1,0),gt=T.at(0,0),gl=[(TA.at(.97,-3.4)[0]+T.at(.06,-3.2)[0])/2,(TA.at(.97,-3.4)[1]+T.at(.06,-3.2)[1])/2],s=shoe(o.an,o.f1);
 var B={shoe:s[0],sole:s[1],shin:limb(o.an,o.k,1,SH),knee:circ(o.k,4.9),thigh:limb(o.k,o.h,1,TH),hip:circ(o.h,7.3)+circ(gl,7.7),torso:M?limb(o.h,M,1,TA1)+limb(M,o.sh,1,TA2)+circ(M,6.4):limb(o.h,o.sh,1,TO),
  neck:limb(nb,H([-2.4,-5]),1,[[-.1,4.6,5.4],[.3,3.9,4.7],[.7,3.8,4.3],[1.1,3.8,4]]),
  head:curve([[-3.6,-6.4],[-7,-2.6],[-8.3,2.2],[-6.6,7.4],[-1.4,10.3],[4,9.3],[7,5.6],[7.5,2.2],[8.1,.6],[10,-1.9],[8.3,-3.2],[8.6,-5],[8,-6.4],[8.1,-8.6],[5.6,-10],[1.6,-8.6]].map(H)),
  hair:curve([[-7.4,-1.8],[-8.6,2.4],[-6.8,7.8],[-1.4,10.9],[4.2,9.8],[7.2,6.2],[5.2,6],[1.4,5.6],[.6,2.4],[-2,2],[-3.6,-1.6],[-5.4,-3.4]].map(H)),
  beard:curve([[.2,1.4],[-1,-2.6],[-.4,-6.4],[1.8,-9],[5.6,-10.5],[8.5,-9],[8.4,-6.5],[8.7,-4.4],[7,-3.4],[5.4,-4.6],[3,-4.4],[1.4,-1.4]].map(H)),
  eye:(function(){var a=H([4.1,2.2]),b=H([6.7,2]);return'M'+N(a[0])+' '+N(-a[1])+'L'+N(b[0])+' '+N(-b[1])})(),
  ear:curve([[-1.6,1.9],[-3.4,1.6],[-3.6,-.6],[-2.2,-2.2],[-1,-.6]].map(H)),
  uarm:limb(o.sh,o.el,-1,UP),elb:circ(o.el,3.2),farm:limb(o.el,o.ha,-1,FO),hand:circ(o.ha,3.3),
  shorts:limb(o.k,o.h,1,[[.6,8.7,7.9],[.64,8.7,8],[.7,8.8,8.1],[.9,8.3,8.6],[1.05,6,6.4]])+circ(o.h,7.5)+circ(gl,7.9)+limb(o.h,M||o.sh,1,(M?[[-.2,5,5.4],[0,7.6,7.8],[.24,7.4,6.8],[.34,7.2,6.4]]:[[-.1,5,5.4],[0,7.6,7.8],[.12,7.4,6.8],[.17,7.2,6.4]]))};
 B.m={quad:mus(o.k,o.h,1,TH,1,.1,.98,-1.2),ham:mus(o.k,o.h,1,TH,-1,.08,.92,.6),calf:mus(o.an,o.k,1,SH,-1,.36,.98,-.4),glute:(function(){var A=ax(o.k,o.h,1),b=ax(o.h,M||o.sh,1);return curve([A.at(.7,-7.1),A.at(.84,-8),[gl[0]*2-A.at(1,2)[0]+(A.at(1,2)[0]-gl[0])*.0+(o.h[0]-gl[0])*.0,gl[1]*2-A.at(1,2)[1]],b.at(.1,-7),b.at(.17,-4.6),b.at(.06,-.4),A.at(.94,-.6),A.at(.8,-3)])})(),
  abs:M?mus(o.h,M,1,TA1,1,.3,1.08,1.6)+mus(M,o.sh,1,TA2,1,-.08,.34,1.6):mus(o.h,o.sh,1,TO,1,.18,.62,1.6),chest:M?mus(M,o.sh,1,TA2,1,.2,1,-.6):mus(o.h,o.sh,1,TO,1,.58,1,-.6),back:M?mus(o.h,M,1,TA1,-1,.4,1.05,-1)+mus(M,o.sh,1,TA2,-1,-.05,1.05,-1):mus(o.h,o.sh,1,TO,-1,.26,1.04,-1),
  delt:mus(o.sh,o.el,-1,UP,1,-.16,.46,-4.9),bi:mus(o.sh,o.el,-1,UP,1,.34,.98,.2),tri:mus(o.sh,o.el,-1,UP,-1,.3,.98,.4)};return B}
function legPaths(o){var A=o.el2?limb(o.sh,o.el2,-1,UP)+limb(o.el2,o.ha2,-1,FO):'';if(!o.an2)return['',A];return[shoe(o.an2,o.f2).join(''),limb(o.an2,o.k2,1,SH)+circ(o.k2,4.9)+limb(o.k2,o.h,1,TH)+A]}
var KR='#E5D2BA',SK='#a67c63',SK2='#b58a70',ACT='#b3202f',SHO='#1b1412',HAIR='#241712';
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function Fig(x,host,big){
 if(x.kraj)return Kraj.call(this,x,host,big);
 var s=x.b[1],v=el('svg',{viewBox:[x.b[0]-s/2,12-s,s,s].join(' '),'aria-hidden':'true'},host),on=function(q){return x.m.indexOf(q)>=0};
 el('path',{d:'M'+(x.b[0]-s*.44)+' .4H'+(x.b[0]+s*.44),stroke:'rgba(229,210,186,.3)','stroke-width':.8},v);
 if(x.hb)el('path',{d:'M-46 0V-'+x.hb[1]+'H'+x.hb[0],stroke:'rgba(229,210,186,.28)','stroke-width':2,fill:'none','stroke-linejoin':'round'},v);
 var ghost=el('path',{fill:'none',stroke:'rgba(229,210,186,.35)','stroke-width':.7,'stroke-dasharray':'2 3'},v),far=x.p(0).an2||x.p(0).el2?[el('path',{fill:'#8d8071'},v),el('path',{fill:'#5f473a'},v)]:null,pl;
 var cab=null;if(x.cb){el('path',{d:'M'+x.cb[2]+' 0V-'+x.cb[3],stroke:'rgba(229,210,186,.28)','stroke-width':3,'stroke-linecap':'round'},v);cab=el('path',{stroke:'rgba(229,210,186,.6)','stroke-width':.9,fill:'none'},v);el('circle',{cx:x.cb[0],cy:-x.cb[1],r:3.4,fill:'#0c0a09',stroke:'rgba(229,210,186,.6)','stroke-width':1.2},v)}
 if(x.rail){el('path',{d:'M-38 0V-93H34V0',stroke:'rgba(229,210,186,.4)','stroke-width':3,fill:'none','stroke-linejoin':'round'},v)}
 if(x.inc)el('path',{d:'M6 -36L-42 -80M-16 -56V0M20 -40V0M2 -36H34',stroke:'#4a3a33','stroke-width':5.5,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},v);
 if(x.bx){var w=x.bx;el('rect',{x:w[0],y:-w[2],width:w[1]-w[0],height:6,rx:2.5,fill:'#3a2d27',stroke:'rgba(229,210,186,.4)','stroke-width':.7},v);el('path',{d:'M'+(w[0]+7)+' '+(6-w[2])+'V0M'+(w[1]-7)+' '+(6-w[2])+'V0',stroke:'rgba(229,210,186,.4)','stroke-width':1.6},v)}
 if(x.pl){pl=el('g',{},v);var pr=x.pr||22;el('circle',{r:pr,fill:'#3f0f15',stroke:'#8d1e2a','stroke-width':1.6},pl);el('circle',{r:pr*.68,fill:'none',stroke:'#6b1a24','stroke-width':.9},pl);el('circle',{r:pr*.27,fill:'#260a0e'},pl)}
 if(x.bl)el('rect',{x:8,y:-13,width:38,height:13,rx:2,fill:'#3a2d27',stroke:'rgba(229,210,186,.4)','stroke-width':.7},v);
 var P={},M={},add=function(k,c,a){P[k]=el('path',Object.assign({fill:c},a||{}),v)},mm=function(k){M[k]=el('path',{fill:on(k)?ACT:SK2,'fill-opacity':on(k)?1:.75},v)};
 P.out=el('path',{fill:'#0c0a09',stroke:'#0c0a09','stroke-width':2.6,'stroke-linejoin':'round'},v);
 add('shin',SK);add('knee',SK);mm('calf');add('sole','#a3222f');add('shoe','#efe4d4');add('neck',SK);add('torso',SK);mm('back');mm('abs');mm('chest');add('thigh',SK);add('hip',SK);
 add('shorts','#2b201d');mm('ham');mm('quad');mm('glute');['ham','quad'].forEach(function(k){if(!on(k))M[k].setAttribute('fill-opacity',.0)});if(!on('glute'))M.glute.setAttribute('fill','none');
 add('line','none',{stroke:'#0c0a09','stroke-width':.9,'stroke-opacity':.55});
 add('head',SK2);add('hair',HAIR);add('eye','none',{stroke:HAIR,'stroke-width':1,'stroke-linecap':'round'});add('beard',HAIR);add('ear',SK);
 var tr=el('path',{fill:'none',stroke:'#ea5a68','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round'},v),dot,db;
 if((x.pl&&!x.nd)||x.hb)dot=el('circle',{r:2.9,fill:'#f7f3ee'},v);
 if(x.db){db=el('g',{},v);el('rect',{x:-12,y:-1.4,width:24,height:2.8,fill:KR},db);el('rect',{x:-14,y:-6,width:8,height:12,rx:2,fill:'#a3222f'},db);el('rect',{x:6,y:-6,width:8,height:12,rx:2,fill:'#a3222f'},db)}
 if(x.wh){db=el('g',{},v);el('circle',{r:11,fill:'#3f0f15',stroke:'#8d1e2a','stroke-width':1.8},db);el('circle',{r:3,fill:'#260a0e'},db)}
 if(x.dc0){db=el('g',{},v);el('rect',{x:-2.4,y:-6,width:4.8,height:12,rx:2,fill:KR},db)}
 if(x.dc){db=el('g',{},v);el('circle',{r:7.5,fill:'#4a1219',stroke:'#a3222f','stroke-width':1.6},db)}
 P.aout=el('path',{fill:'#0c0a09',stroke:'#0c0a09','stroke-width':2.2,'stroke-linejoin':'round'},v);
 add('uarm',SK);add('elb',SK);add('farm',SK);mm('tri');mm('bi');mm('delt');add('hand',SK2);
 var arc,T,U;if(big){arc=el('path',{fill:'none',stroke:'#f7f3ee','stroke-width':1.3},v);var at={'text-anchor':'middle','paint-order':'stroke',stroke:'#0c0a09','stroke-width':2.4,'stroke-linejoin':'round'};T=el('text',Object.assign({fill:'#f7f3ee','font-size':13,'font-weight':700,'font-family':'Barlow Condensed,sans-serif'},at),v);U=el('text',Object.assign({fill:'#c9bcae','font-size':6.6},at),v);U.textContent=x.l||''}
 function tp(o){return o.bar||o.tr||o.ha}
 function path(a,b){var r='';for(var i=0;i<=24;i++){var q=tp(x.p(a+(b-a)*i/24));r+=(i?'L':'M')+q[0].toFixed(1)+' '+(-q[1]).toFixed(1)}return r}
 ghost.setAttribute('d',path(0,1));
 this.draw=function(d,back){var o=x.p(d),b=body(o);
  for(var k in P)if(b[k])P[k].setAttribute('d',b[k]);for(k in M)M[k].setAttribute('d',b.m[k]);
  P.out.setAttribute('d',['shoe','sole','shin','knee','thigh','hip','torso','neck','head','hair','beard'].map(function(q){return b[q]}).join(''));P.aout.setAttribute('d',b.uarm+b.elb+b.farm+b.hand);
  if(far){var l=legPaths(o);far[0].setAttribute('d',l[0]);far[1].setAttribute('d',l[1])}
  if(pl)pl.setAttribute('transform','translate('+o.bar[0]+' '+-o.bar[1]+')');
  if(cab){var z=x.cb[4]?o.an:o.ha;cab.setAttribute('d','M'+x.cb[0]+' '+-x.cb[1]+'L'+z[0]+' '+-z[1])}
  if(dot){var q=o.bar||o.ha;dot.setAttribute('cx',q[0]);dot.setAttribute('cy',-q[1])}
  if(db)db.setAttribute('transform','translate('+o.ha[0]+' '+-o.ha[1]+')');
  tr.setAttribute('d',back?(d<.995?path(1,d):'M0 0'):(d>.005?path(0,d):'M0 0'));tr.setAttribute('stroke',back?KR:'#ea5a68');
  if(arc&&x.j){var J=x.j=='a'?[(o.f1||[0,[o.an[0]+17,o.an[1]-5]])[1],o.an,o.k]:x.j=='k'?[o.an,o.k,o.h]:x.j=='h'?[o.k,o.h,o.sh]:[o.sh,o.el,o.ha],c=J[1],a1=Math.atan2(J[0][1]-c[1],J[0][0]-c[0]),a2=Math.atan2(J[2][1]-c[1],J[2][0]-c[0]),df=Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1)),r=x.j=='e'?9:12;
   arc.setAttribute('d','M'+(c[0]+r*Math.cos(a1))+' '+-(c[1]+r*Math.sin(a1))+'A'+r+' '+r+' 0 0 '+(df>0?0:1)+' '+(c[0]+r*Math.cos(a2))+' '+-(c[1]+r*Math.sin(a2)));
   var m=a1+df/2,z=x.j=='h'?25:22,lx=c[0]-z*Math.cos(m),ly=c[1]-z*Math.sin(m);if(x.lo){lx=c[0]+x.lo[0];ly=c[1]+x.lo[1]}if(x.la){lx=x.la[0];ly=x.la[1]}T.textContent=Math.round(Math.abs(df)/R)+'°';T.setAttribute('x',lx);T.setAttribute('y',-ly+2);U.setAttribute('x',lx);U.setAttribute('y',-ly+9)}
 }}
function Kraj(x,host,big){
 var s=x.b[1],v=el('svg',{viewBox:[x.b[0]-s/2,12-s,s,s].join(' '),'aria-hidden':'true'},host);
 el('path',{d:'M'+(-s*.44)+' .4H'+(s*.44),stroke:'rgba(229,210,186,.3)','stroke-width':.8},v);
 var gh=[-1,1].map(function(){return el('path',{fill:'none',stroke:'rgba(229,210,186,.35)','stroke-width':.7,'stroke-dasharray':'2 3'},v)});
 el('path',{d:'M-9 0V-36M9 0V-36M-16 0H16',stroke:'rgba(229,210,186,.4)','stroke-width':2.4},v);el('rect',{x:-17,y:-43,width:34,height:8,rx:3,fill:'#3a2d27',stroke:'rgba(229,210,186,.4)','stroke-width':.7},v);
 el('path',{d:curve([[-23,55],[-20,45],[-10,43],[10,43],[20,45],[23,55],[20,64],[10,67],[0,65.5],[-10,67],[-20,64]]),fill:SK},v);
 [-1,1].forEach(function(k){el('path',{d:curve([[1*k,64.4],[8*k,66.4],[17*k,64],[20.5*k,58],[14*k,56.5],[4*k,58.5]]),fill:ACT},v)});
 var A=[-1,1].map(function(k){return{k:k,tr:el('path',{fill:'none',stroke:'#ea5a68','stroke-width':1.8,'stroke-linecap':'round'},v),o:el('path',{fill:'#0c0a09',stroke:'#0c0a09','stroke-width':2.2},v),a:el('path',{fill:SK},v),d:el('path',{fill:SK2},v),b:el('circle',{r:8,fill:'#4a1219',stroke:'#a3222f','stroke-width':1.7},v),h:el('circle',{r:3.3,fill:SK2},v)}});
 el('ellipse',{cx:0,cy:-57,rx:10.6,ry:11.4,fill:'#0c0a09'},v);el('ellipse',{cx:0,cy:-57,rx:9.4,ry:10.2,fill:HAIR},v);el('path',{d:curve([[-7.4,60],[-5,66],[0,67.2],[5,66],[7.4,60],[0,62.4]]),fill:SK2},v);
 function ps(d,k){var a=L(78,-9,d)*R,sh=[20*k,60],e=[sh[0]+k*UA*Math.cos(a),sh[1]+UA*Math.sin(a)],b=a+L(24,20,d)*R,h=[e[0]+k*FA*Math.cos(b),e[1]+FA*Math.sin(b)];return[sh,e,h]}
 function pth(k,a,b){for(var r='',i=0;i<=24;i++){var q=ps(a+(b-a)*i/24,k)[2];r+=(i?'L':'M')+N(q[0])+' '+N(-q[1])}return r}
 gh.forEach(function(g,i){g.setAttribute('d',pth(i?1:-1,0,1))});
 this.draw=function(d,back){A.forEach(function(p){var q=ps(d,p.k),m=limb(q[0],q[1],-p.k,UP)+limb(q[1],q[2],-p.k,FO);p.o.setAttribute('d',m);p.a.setAttribute('d',m);p.d.setAttribute('d',mus(q[0],q[1],-p.k,UP,1,-.16,.46,-4.9));[p.b,p.h].forEach(function(c){c.setAttribute('cx',q[2][0]);c.setAttribute('cy',-q[2][1])});p.tr.setAttribute('d',back?(d<.995?pth(p.k,1,d):'M0 0'):(d>.005?pth(p.k,0,d):'M0 0'));p.tr.setAttribute('stroke',back?KR:'#ea5a68')})}}
function ease(t){return t*t*(3-2*t)}
function times(x){return[1.1,x.t[0],x.t[1],x.t[2]]}
function tot(x){return times(x).reduce(function(a,b){return a+b})}
function at(x,s){var t=times(x),i=0;while(i<3&&s>=t[i]){s-=t[i];i++}var q=Math.min(1,s/t[i]);return{i:i,d:i==0?0:i==1?ease(q):i==2?1:1-ease(q)}}
window.KFV={EX:EX,Fig:Fig,ease:ease,times:times,tot:tot,at:at};
})();
