// ---------- tu castillo y tu dragón ----------
// Monedas: salen de todo lo que da experiencia (1 por cada 4 XP; ganar a un rival más fuerte da más XP y, por tanto,
// más monedas), y de un cofre al día cuando ya has hecho algo. Se gastan en mejorar el castillo, en comida para que el
// dragón crezca y en aspectos. Nada se pierde por no jugar: el dragón te espera.
// Requisitos: algunas mejoras y cosas de la tienda piden, además de monedas, haber aprendido o jugado algo.
// [qué, cuántos, texto]; casReqVal da tu marca actual.
function casReqVal(k){try{switch(k){
  case'games':return games.filter(g=>!g.src).length;case'wins':return games.filter(g=>!g.src&&g.res==='w').length;
  case'puz':return pst.ok|0;case'ana':return games.filter(g=>g.an&&g.an.done).length;
  case'topics':return Object.keys(prog.t).filter(k=>prog.t[k]).length;case'learn':return Object.keys(prog.t).filter(k=>prog.t[k]).length+ppDone();
  case'exam':return Object.values(prog.ex).filter(e=>e&&e.p&&e.g).length;case'reg':return rpg?Object.keys(rpg.jefes).filter(k=>rpg.jefes[k]).length:0;
  case'racha':return Math.max(racha.best|0,racha.cur|0);case'logros':return Object.keys(logP||{}).length}}catch(e){}return 0}
const casReqOk=r=>!r||casReqVal(r[0])>=r[1];
const casReqTxt=r=>`${r[2]} (${Math.min(casReqVal(r[0]),r[1])} de ${r[1]})`;
const CAS_B=[  // edificios: tres mejoras cada uno (r: requisito de cada mejora)
  {id:'torre',n:'Torre del homenaje',d:'El corazón del castillo: cada mejora la hace más alta.',c:[30,90,220],r:[null,['games',5,'Juega 5 partidas contra la máquina'],['wins',10,'Gana 10 partidas']]},
  {id:'mur',n:'Murallas',d:'Primero una cerca, luego murallas con torres y, al final, la gran puerta.',c:[40,110,250],r:[null,['puz',25,'Resuelve 25 desafíos'],['puz',100,'Resuelve 100 desafíos']]},
  {id:'nido',n:'Nido del dragón',d:'Cuanto más grande el nido, más puede crecer tu dragón.',c:[50,140,300],r:[null,['ana',3,'Analiza 3 de tus partidas'],['reg',1,'Conquista una región de la Ruta (vence a su jefe)']]},
  {id:'bib',n:'Biblioteca',d:'Donde se guardan tus lecciones: crece con cúpula y vidrieras.',c:[35,100,240],r:[['learn',1,'Completa un tema de la Ruta o una lección de Primeros pasos'],['topics',5,'Completa 5 temas de la Ruta'],['exam',1,'Aprueba el examen de una región']]},
  {id:'jar',n:'Jardín',d:'Hierba, árboles y una fuente para que juegue tu dragón.',c:[25,80,200],r:[null,['racha',3,'Consigue una racha de 3 días'],['racha',7,'Consigue una racha de 7 días']]},
  {id:'trof',n:'Sala de trofeos',d:'Donde se ven tus logros y las regiones que conquistas.',c:[60,150,320],r:[['logros',5,'Consigue 5 logros'],['reg',1,'Conquista una región de la Ruta'],['reg',3,'Conquista tres regiones']]},
  {id:'band',n:'Estandartes',d:'Banderas en las torres, del color que elijas.',c:[20,60,150],r:[null,['logros',10,'Consigue 10 logros'],['logros',25,'Consigue 25 logros']]}];
const CAS_F=[{id:'manz',n:'Manzana',c:5,g:4,e:'apple'},{id:'pez',n:'Pescado',c:12,g:10,e:'fish'},{id:'tarta',n:'Tarta',c:25,g:22,e:'cake'},{id:'oro',n:'Fruta dorada',c:60,g:55,e:'gold',r:['learn',3,'Completa 3 temas de la Ruta o lecciones de Primeros pasos']}];
const CAS_ST=[{n:'Huevo',g:0},{n:'Cría',g:10},{n:'Pequeño',g:60},{n:'Joven',g:160},{n:'Adulto',g:350},{n:'Gran dragón',g:700}];
const CAS_CAP=[1,2,3,5];   // etapa máxima según el nivel del nido
const CAS_SH=[  // tienda: solo aspecto
  {id:'c-verde',k:'col',n:'Verde',c:0,v:'#4fa65b'},{id:'c-azul',k:'col',n:'Azul',c:40,v:'#3f7fd8'},{id:'c-rojo',k:'col',n:'Rojo',c:40,v:'#d4523f'},
  {id:'c-morado',k:'col',n:'Morado',c:60,v:'#8a5cc9'},{id:'c-dorado',k:'col',n:'Dorado',c:200,v:'#e0ad2c',r:['wins',25,'Gana 25 partidas']},
  {id:'h-gorro',k:'hat',n:'Gorro de lana',c:30},{id:'h-mago',k:'hat',n:'Sombrero de mago',c:70,r:['topics',3,'Completa 3 temas de la Ruta']},{id:'h-corona',k:'hat',n:'Corona',c:150,r:['reg',1,'Conquista una región de la Ruta']},{id:'h-bufanda',k:'hat',n:'Bufanda',c:35},
  {id:'b-rojo',k:'ban',n:'Estandarte rojo',c:0,v:'#c8402f'},{id:'b-azul',k:'ban',n:'Estandarte azul',c:25,v:'#2f62b8'},{id:'b-verde',k:'ban',n:'Estandarte verde',c:25,v:'#2f8a46'},
  {id:'b-oro',k:'ban',n:'Estandarte dorado',c:80,v:'#d9a520',r:['logros',20,'Consigue 20 logros']},
  {id:'x-prad',k:'col',n:'Verde pradera',v:'#6cbf4a',tr:1},{id:'x-bosq',k:'ban',n:'Estandarte del bosque',v:'#3c6e2f',tr:2},{id:'x-cobre',k:'col',n:'Cobre del desfiladero',v:'#c4703a',tr:3},
  {id:'x-hielo',k:'ban',n:'Estandarte de hielo',v:'#8fc6e8',tr:4},{id:'x-plata',k:'col',n:'Plata de la cumbre',v:'#b9c3cc',tr:5},
  {id:'t-pelota',k:'toy',n:'Pelota',c:20},{id:'t-cometa',k:'toy',n:'Cometa',c:45},{id:'t-tesoro',k:'toy',n:'Cofre de juguete',c:90,r:['puz',50,'Resuelve 50 desafíos']}];
const CAS_TRM=n=>40+n*20;   // monedas del tesoro de la región n
const casTr=n=>CAS_SH.find(x=>x.tr===n);
// al vencer a un jefe por primera vez (y, para quien ya los había vencido, la primera vez que abre esta versión)
function casTreasure(n,quiet){if(!cas.trs)cas.trs={};if(cas.trs[n])return;const it=casTr(n),m=CAS_TRM(n),J=REG[n-1];cas.trs[n]=today();if(it)cas.own[it.id]=1;cas.m+=m;cas.tot+=m;casSave();
  const eg=DR_REG[n]&&casEggGive(DR_REG[n],true);
  if(!quiet)toastQ(`¡Tesoro ${J?regDe(J):''}! ${it?it.n+', ':''}${eg?'un huevo raro y ':''}${m} monedas para tu castillo.`)}
const CAS_TIPS=['¿Sabías que el caballo es la única pieza que salta?','Antes de mover, mira qué amenaza tu rival.','Saca los caballos y los alfiles antes que la dama.',
  'Enroca pronto: tu rey estará más seguro.','Una pieza sin defender es una pieza en peligro.','En el final, el rey también ataca: ¡úsalo!',
  'Si no sabes qué hacer, mejora tu peor pieza.','Jaques, capturas y amenazas: míralos siempre, los tuyos y los del rival.'];
const casNew=()=>({m:0,tot:0,b:{},pet:{n:'',g:0,col:'c-verde',hat:'',toy:''},own:{'c-verde':1,'b-rojo':1},ban:'b-rojo',chest:'',act:'',pd:'',pr:null,epk:null,pend:0});
// lo guardado, saneado: números de verdad (no texto), nada negativo ni roto, y lo que lleva puesto, suyo
function casFix(c){const N=casNew(),obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),num=v=>{v=Number(v);return Number.isFinite(v)&&v>0?Math.floor(v):0};
  if(!obj(c))return N;const r=Object.assign(N,c);
  r.m=num(r.m);r.tot=Math.max(num(r.tot),r.m);r.pend=num(r.pend);
  for(const k of['b','own','trs','eggs','drs'])if(!obj(r[k]))r[k]=k==='own'?casNew().own:{};
  for(const k in r.b)r.b[k]=Math.min(3,num(r.b[k]));
  r.own['c-verde']=1;r.own['b-rojo']=1;
  r.pet=Object.assign(casNew().pet,obj(r.pet)?r.pet:{});r.pet.g=num(r.pet.g);r.pet.n=typeof r.pet.n==='string'?r.pet.n.replace(/[<>&"]/g,'').slice(0,16):'';
  for(const k of['col','hat','toy','ch'])if(r.pet[k]!=null&&typeof r.pet[k]!=='string')delete r.pet[k];
  if(!r.own[r.pet.col])r.pet.col='c-verde';if(r.pet.hat&&!r.own[r.pet.hat])r.pet.hat='';if(r.pet.toy&&!r.own[r.pet.toy])r.pet.toy='';if(!r.own[r.ban])r.ban='b-rojo';
  for(const id in r.eggs){const e=r.eggs[id];if(!obj(e))delete r.eggs[id];else e.xp0=num(e.xp0)}
  for(const id in r.drs)if(!obj(r.drs[id]))delete r.drs[id];
  if(typeof r.comp!=='string'||(r.comp&&!r.drs[r.comp]))r.comp='';
  if(r.exp&&!(obj(r.exp)&&[1,4,8].includes(r.exp.h)&&Number.isFinite(+r.exp.back)&&+r.exp.back<Date.now()+9*3600e3))r.exp=null;
  return r}
const casRawS=(()=>{try{return localStorage.getItem('cm-cas')}catch(e){return null}})();
let cas=casFix(store.get('cas',null));
let casUI={tip:'',tipT:0,buy:''};
const casSave=()=>store.set('cas',cas);
if(casRawS&&casRawS!==JSON.stringify(cas))casSave();   // si había que arreglar algo, se guarda ya arreglado
const casLv=id=>Math.max(0,Math.min(3,cas.b[id]|0));
const casStage=()=>{let s=0;CAS_ST.forEach((x,i)=>{if(cas.pet.g>=x.g)s=i});return s};
const casCap=()=>CAS_CAP[casLv('nido')];
const casCoins=xp=>xp>0?Math.max(1,Math.round(xp/4)):0;
// lo llama rpgGain con la experiencia que acabas de ganar
function casEarn(xp){const n=casCoins(xp);if(!n)return 0;cas.m+=n;cas.tot+=n;cas.act=today();casSave();return n}
const casChestOk=()=>cas.act===today()&&cas.chest!==today();
function casChest(){if(!casChestOk())return;const n=15+Math.floor(Math.random()*26);cas.m+=n;cas.tot+=n;cas.chest=today();
  // a veces, además, un regalo de la tienda que aún no tienes (de los baratos)
  let gift=null;if(Math.random()<.25){const L=CAS_SH.filter(x=>!x.tr&&!cas.own[x.id]&&x.c>0&&x.c<=45&&casReqOk(x.r));if(L.length){gift=L[Math.floor(Math.random()*L.length)];cas.own[gift.id]=1}}
  casSave();sfx('lv');casUI.tip=`¡Cofre del día: ${n} monedas${gift?` y ${gift.n.toLowerCase()}`:''}!`;casUI.tipT=Date.now();render()}
function casUp(id){const B=CAS_B.find(b=>b.id===id),l=casLv(id);if(!B||l>=3)return;const c=B.c[l],rq=B.r[l];
  if(!casReqOk(rq)){toast(`Para mejorarlo: ${casReqTxt(rq).replace(/^./,m=>m.toLowerCase())}.`);return}
  if(cas.m<c){toast(`Te faltan ${c-cas.m} monedas.`);return}
  cas.m-=c;cas.b[id]=l+1;casSave();sfx('end');casUI.tip=id==='nido'?'¡Nido más grande! Ahora puedo crecer más.':`¡${B.n}: nivel ${l+1}!`;casUI.tipT=Date.now();render()}
function casFeed(id){const F=CAS_F.find(f=>f.id===id);if(!F)return;if(!casReqOk(F.r)){toast(`Para la ${F.n.toLowerCase()}: ${casReqTxt(F.r).replace(/^./,m=>m.toLowerCase())}.`);return}const s0=casStage();
  if(s0>=casCap()&&(s0===CAS_ST.length-1||cas.pet.g+F.g>=CAS_ST[s0+1].g)){toast(s0===CAS_ST.length-1?'Tu dragón ya es un gran dragón.':'Para seguir creciendo necesita un nido más grande: mejóralo en «Construir».');return}
  if(cas.m<F.c){toast(`Te faltan ${F.c-cas.m} monedas.`);return}
  cas.m-=F.c;cas.pet.g+=F.g;const s1=casStage();casSave();sfx(s1>s0?'lv':'move');if(s1>s0)later(()=>casCelebrate(s1),250);
  casUI.tip=s1>s0?(s0===0?'¡Ha nacido tu dragón! Ponle nombre.':`¡Ha crecido! Ya es ${CAS_ST[s1].n.toLowerCase()}.`):['¡Ñam!','¡Qué rico!','¡Gracias!','¡Más, más!'][Math.floor(Math.random()*4)];casUI.tipT=Date.now();render()}
function casBuy(id){const it=CAS_SH.find(x=>x.id===id);if(!it)return;
  if(it.tr&&!cas.own[id]){const J=REG[it.tr-1];toast(`Es el tesoro ${J?regDe(J):''}: vence a su jefe en la Ruta.`);return}
  if(!cas.own[id]&&!casReqOk(it.r)){toast(`Para conseguirlo: ${casReqTxt(it.r).replace(/^./,m=>m.toLowerCase())}.`);return}
  if(!cas.own[id]){if(cas.m<it.c){toast(`Te faltan ${it.c-cas.m} monedas.`);return}cas.m-=it.c;cas.own[id]=1;sfx('end')}
  // comprar o tocar algo tuyo: te lo pones (tocar lo que llevas puesto en sombreros o juguetes: te lo quitas)
  if(it.k==='col')cas.pet.col=id;else if(it.k==='ban')cas.ban=id;else if(it.k==='hat')cas.pet.hat=cas.pet.hat===id?'':id;else if(it.k==='toy')cas.pet.toy=cas.pet.toy===id?'':id;
  casSave();render()}
function casPet(){if(casAway()){casUI.tip=`Está explorando ${cas.exp.lug}. Vuelve ${casHora(cas.exp.back)}.`;casUI.tipT=Date.now();render();return}const s=casStage();if(!s){casUI.tip='Todavía es un huevo: dale de comer para que nazca.';casUI.tipT=Date.now();render();return}
  // tocarlo: te cuenta algo; con un juguete, juega (y crece un poquito, una vez al día)
  if(cas.pet.toy&&cas.pd!==today()&&s<casCap()+1){cas.pd=today();cas.pet.g+=2;casSave();casUI.tip='¡Qué bien lo paso jugando contigo!'}
  else casUI.tip=CAS_TIPS[Math.floor(Math.random()*CAS_TIPS.length)];
  casUI.tipT=Date.now();render()}
// ---------- dibujo ----------
const casCol=()=>(CAS_SH.find(x=>x.id===cas.pet.col)||CAS_SH[0]).v,casBan=()=>(CAS_SH.find(x=>x.id===cas.ban)||CAS_SH.find(x=>x.k==='ban')).v;
// o: otro dragón (de tu colección): {st: etapa, col: color, dec: adorno de su especie}
function casDragon(sz,happy,fit,o){o=o||{};const s=o.st!=null?o.st:casStage(),c=o.col||casCol(),dk='rgba(0,0,0,.28)',H=o.st!=null?'':cas.pet.hat;
  if(!s)return`<svg class="dragon egg" viewBox="0 0 60 60" width="${sz}" height="${sz}" aria-hidden="true"><ellipse cx="30" cy="54" rx="15" ry="3.5" fill="rgba(0,0,0,.18)"/><path d="M30 8c11 0 18 18 18 29s-8 17-18 17-18-6-18-17S19 8 30 8z" fill="#f4ecd8" stroke="#8c7a5a" stroke-width="1.5"/><circle cx="24" cy="26" r="4" fill="${c}" opacity=".8"/><circle cx="36" cy="38" r="5" fill="${c}" opacity=".8"/><circle cx="27" cy="44" r="3" fill="${c}" opacity=".8"/></svg>`;
  const k=fit?1:[0,.62,.74,.86,.95,1][s],wing=s>=2,horn=s>=4,big=s>=5;   // fit: llena el sitio (el avatar pequeño)
  const sad=happy==='sad';if(sad)happy=false;
  const eye=happy?'<path d="M-4 -1q4-4 8 0" stroke="#1c1410" stroke-width="2" fill="none" stroke-linecap="round"/>':'<circle cx="0" cy="0" r="3.2" fill="#1c1410"/><circle cx="1" cy="-1.2" r="1.1" fill="#fff"/>'+(sad?'<path d="M-6 -7l7 2" stroke="#1c1410" stroke-width="1.8" stroke-linecap="round"/>':'');
  const hat=H==='h-gorro'?`<path d="M38 13q8-12 16 0z" fill="#d4523f"/><circle cx="46" cy="4" r="3" fill="#fff"/><rect x="37" y="11" width="18" height="4" rx="2" fill="#fff"/>`
    :H==='h-mago'?`<path d="M36 15l10-22 10 22z" fill="#3b3fa3"/><circle cx="44" cy="5" r="1.4" fill="#ffd54a"/><circle cx="49" cy="10" r="1.1" fill="#ffd54a"/><ellipse cx="46" cy="15" rx="13" ry="3" fill="#2c2f80"/>`
    :H==='h-corona'?`<path d="M37 14l2-10 5 6 3-8 3 8 5-6 2 10z" fill="#f2c230" stroke="#a87a12" stroke-width="1"/><circle cx="47" cy="9" r="1.5" fill="#d4523f"/>`
    :H==='h-bufanda'?`<path d="M33 40q13 6 26 0l1 5q-14 6-28 0z" fill="#d4523f"/><path d="M52 44l3 10-5 1-2-10z" fill="#b8432f"/>`:'';
  return`<svg class="dragon${happy?' happy':''}${sad?' sad':''}" viewBox="0 0 100 80" width="${sz*1.25}" height="${sz}" aria-hidden="true"><g transform="translate(50 76) scale(${k}) translate(-50 -76)">
    <ellipse cx="50" cy="76" rx="${big?30:24}" ry="4" fill="rgba(0,0,0,.18)"/>
    <path d="M30 60q-22 0-24-14q6 8 20 6z" fill="${c}"/><path d="M6 46l-4-6 8 2z" fill="${c}"/>
    ${wing?`<path d="M44 36q-14-${big?26:18}-30-${big?16:10}q12 4 14 14q-8-4-14-2q12 6 18 12z" fill="${c}" stroke="${dk}" stroke-width="1"/>`:''}
    <ellipse cx="46" cy="56" rx="${big?22:18}" ry="${big?17:15}" fill="${c}"/><ellipse cx="48" cy="61" rx="11" ry="9" fill="#f6e7b8"/>
    <rect x="34" y="64" width="7" height="12" rx="3.5" fill="${c}"/><rect x="51" y="64" width="7" height="12" rx="3.5" fill="${c}"/>
    <circle cx="57" cy="32" r="${s>=3?15:16}" fill="${c}"/><ellipse cx="68" cy="38" rx="9" ry="7" fill="${c}"/>
    <circle cx="72" cy="36" r="1.3" fill="${dk}"/><circle cx="74" cy="39" r="1.3" fill="${dk}"/>
    ${horn?'<path d="M48 20l-4-12 9 9zM60 18l2-13 5 12z" fill="#f4ecd8" stroke="#8c7a5a" stroke-width=".8"/>':'<path d="M50 19l-1-6 5 4zM60 17l2-6 3 6z" fill="#f4ecd8"/>'}
    <g transform="translate(60 30)">${eye}</g><path d="${sad?'M64 45q4-3 8 0':'M64 43q4 3 8 0'}" stroke="#1c1410" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <circle cx="54" cy="38" r="3" fill="#f28c8c" opacity=".55"/>${o.dec?casDec(o.dec):''}${hat}</g></svg>`}
function casScene(){const T=casLv('torre'),M=casLv('mur'),N=casLv('nido'),Bi=casLv('bib'),J=casLv('jar'),Ba=casLv('band'),bc=casBan();
  const flag=(x,y)=>Ba?`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-18}" stroke="#5b4a3a" stroke-width="1.5"/><path d="M${x} ${y-18}l14 4-14 5z" fill="${bc}"/>`:'';
  const cren=(x,w,y)=>{let h='';for(let i=0;i<w;i+=8)h+=`<rect x="${x+i}" y="${y-5}" width="5" height="5" fill="#b9ad9b"/>`;return h};
  const th=70+T*22,tx=150,tw=46,ty=168-th;
  let x=`<svg class="casscene" viewBox="0 0 340 220" role="img" aria-label="Tu castillo: torre nivel ${T}, murallas ${M}, nido ${N}, biblioteca ${Bi}, jardín ${J}, estandartes ${Ba}${casLv('trof')?', sala de trofeos '+casLv('trof'):''}${Object.keys(cas.drs||{}).length?', y '+Object.keys(cas.drs).length+' dragones de tu colección en el jardín':''}">
    <defs><linearGradient id="csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0f5"/><stop offset="1" stop-color="#eef6fb"/></linearGradient></defs>
    <rect width="340" height="220" fill="url(#csky)"/><circle cx="292" cy="38" r="16" fill="#ffe38a"/>
    <ellipse cx="80" cy="40" rx="26" ry="9" fill="#fff" opacity=".9"/><ellipse cx="210" cy="28" rx="20" ry="7" fill="#fff" opacity=".8"/>
    <path d="M0 176q80-26 170-12t170 4v52H0z" fill="#8fc46a"/><path d="M0 196q90-16 170-6t170 0v30H0z" fill="#79b257"/>`;
  // jardín (derecha)
  if(J>=1)x+=`<circle cx="262" cy="188" r="3" fill="#f26d6d"/><circle cx="272" cy="192" r="3" fill="#ffd54a"/><circle cx="252" cy="194" r="3" fill="#c890f0"/><circle cx="284" cy="187" r="3" fill="#f26d6d"/>`;
  if(J>=2)x+=`<rect x="296" y="150" width="5" height="22" fill="#7a5030"/><circle cx="298" cy="144" r="15" fill="#4f9a3e"/><rect x="318" y="158" width="4" height="16" fill="#7a5030"/><circle cx="320" cy="152" r="11" fill="#5aa847"/>`;
  if(J>=3)x+=`<ellipse cx="40" cy="204" rx="16" ry="5" fill="#9ccfe8" stroke="#8a8478" stroke-width="2"/><rect x="38" y="190" width="4" height="12" fill="#a8a196"/><path d="M40 190q-6-8-10 0M40 190q6-8 10 0" stroke="#7fc3e6" stroke-width="2" fill="none"/>`;
  // biblioteca (izquierda)
  if(Bi>=1){x+=`<rect x="70" y="${150-(Bi>=3?14:0)}" width="52" height="${30+(Bi>=3?14:0)}" fill="#d8cdb9" stroke="#9b8f7c"/><rect x="88" y="164" width="14" height="16" rx="7" fill="#6d4a2e"/>`;
    x+=Bi>=2?`<path d="M70 ${150-(Bi>=3?14:0)}q26-30 52 0z" fill="#5f87b8"/>`:`<path d="M66 ${150}l30-16 30 16z" fill="#a35b3e"/>`;
    if(Bi>=3)x+=`<circle cx="96" cy="152" r="6" fill="#ffd54a" stroke="#9b8f7c"/><rect x="76" y="152" width="8" height="10" fill="#8fc0e8"/><rect x="108" y="152" width="8" height="10" fill="#8fc0e8"/>`}
  x+=casTrofScene();
  // torre del homenaje
  x+=`<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" fill="#cfc4b2" stroke="#9b8f7c"/>${cren(tx,tw,ty)}<rect x="${tx+16}" y="${ty+18}" width="14" height="18" rx="7" fill="#4a3a2c"/>`;
  if(T>=2)x+=`<rect x="${tx+8}" y="${ty+50}" width="8" height="12" rx="4" fill="#4a3a2c"/><rect x="${tx+30}" y="${ty+50}" width="8" height="12" rx="4" fill="#4a3a2c"/>`;
  if(T>=3)x+=`<path d="M${tx-4} ${ty-5}l${tw/2+4} -26 ${tw/2+4} 26z" fill="#7d4b9c"/>`;
  x+=flag(tx+tw/2,T>=3?ty-31:ty-5);
  // murallas
  if(M>=1)x+=`<rect x="108" y="170" width="130" height="${M>=2?22:12}" fill="#c4b8a4" stroke="#9b8f7c"/>${cren(108,130,170)}`;
  if(M>=2){for(const wx of[100,230])x+=`<rect x="${wx}" y="146" width="18" height="46" fill="#c9bea9" stroke="#9b8f7c"/>${cren(wx,18,146)}`;if(Ba>=2)x+=flag(109,141)+flag(239,141)}
  if(M>=3)x+=`<path d="M160 192v-14q13-14 26 0v14z" fill="#5a3d26"/><line x1="166" y1="180" x2="166" y2="192" stroke="#3a2718"/><line x1="173" y1="176" x2="173" y2="192" stroke="#3a2718"/><line x1="180" y1="180" x2="180" y2="192" stroke="#3a2718"/>`;
  if(Ba>=3)x+=`<path d="M124 172v16l6-4 6 4v-16z" fill="${bc}"/><path d="M208 172v16l6-4 6 4v-16z" fill="${bc}"/>`;
  // nido y dragón
  const nx=270,ny=212;
  if(N>=1)x+=`<ellipse cx="${nx}" cy="${ny-6}" rx="${18+N*6}" ry="${6+N}" fill="#8a6239"/><ellipse cx="${nx}" cy="${ny-9}" rx="${14+N*6}" ry="${4+N}" fill="#a87b4a"/>`;
  if(cas.pet.toy==='t-pelota')x+=`<circle cx="228" cy="206" r="6" fill="#e85d5d"/><path d="M222 206h12" stroke="#fff" stroke-width="2"/>`;
  if(cas.pet.toy==='t-cometa')x+=`<path d="M300 70l10 14-10 14-10-14z" fill="#f2a53a"/><path d="M300 98q-6 30 -30 80" stroke="#6b5a4a" fill="none" stroke-dasharray="3 3"/>`;
  if(cas.pet.toy==='t-tesoro')x+=`<rect x="214" y="196" width="18" height="12" rx="2" fill="#a0612f"/><rect x="214" y="194" width="18" height="5" rx="2" fill="#c47a3a"/><rect x="221" y="198" width="4" height="4" fill="#f2c230"/>`;
  x+=casDrScene()+`</svg>`;return x}
// la pestaña «Castillo» de la hoja del personaje, en cinco partes (en las pruebas, todas a la vez)
const CASV=[['drag','Dragón'],['cons','Construir'],['tien','Tienda'],['col','Colección'],['trof','Trofeos']],CASV_K=CASV.map(v=>v[0]);
let casV=(()=>{const v=store.get('casV',null);return CASV_K.includes(v)?v:/[?&]test\b/.test(location.search)?'todo':'drag'})();
function casTo(v){if(casV!=='todo'&&CASV_K.includes(v)){casV=v;store.set('casV',v)}}
function casSeg(){return`<div class="seg casseg" id="segCas">${CASV.map(([k,t])=>`<button data-a="casv" data-v="${k}" class="${casV===k?'on':''}" aria-pressed="${casV===k}">${t}</button>`).join('')}</div>`}
function casTab(){const on=k=>casV==='todo'||casV===k;const s=casStage(),cap=casCap(),nx=CAS_ST[s+1],P=cas.pet,tip=casUI.tip&&Date.now()-casUI.tipT<6000?casUI.tip:'';
  const coin=n=>`<span class="coin" aria-hidden="true"></span><b>${fmtN(n)}</b>`;
  let x=`<div class="casbar"><span class="casm" aria-label="${cas.m} monedas">${coin(cas.m)} <span>monedas</span></span>${casChestOk()?`<button class="btn pri" data-a="caschest">${ico('gift')} Abrir el cofre del día</button>`:cas.chest===today()?'<span class="sub">Cofre de hoy abierto ✓</span>':'<span class="sub">Haz algo hoy y abrirás el cofre del día</span>'}</div>`;
  x+=`<div class="casview">${casScene()}<button class="caspet" data-a="caspet" aria-label="Tocar a tu dragón">${casAway()?petAwayIco().replace('width="34" height="30"','width="64" height="56"'):casDragon(s>=4?86:72,!!tip)}</button>${tip?`<p class="castip" role="status">${escH(tip)}</p>`:''}</div>`;
  x+=casSeg();
  // el dragón
  if(on('drag'))x+=`<h3 class="lab">Tu dragón</h3><div class="caspc"><label class="vh" for="casName">Nombre de tu dragón</label><input id="casName" class="rpgnm" maxlength="16" placeholder="${s?'Ponle nombre':'(cuando nazca, ponle nombre)'}" autocomplete="off" spellcheck="false" value="${escH(P.n||'')}"${s?'':' disabled'}>
    ${s?`<div class="chips" role="group" aria-label="Su carácter" style="margin:2px 0 8px">${PET_CH.map(([c,t,d])=>`<button class="chip${petChMain()===c?' on':''}" data-a="casch" data-v="${c}" aria-pressed="${petChMain()===c}" title="Habla ${d}">${t}</button>`).join('')}</div>`:''}
    <p class="sub">${CAS_ST[s].n}${nx?` · ${fmtN(Math.max(0,nx.g-P.g))} de comida para ${nx.n.toLowerCase()}`:' · ¡ya no puede crecer más!'}</p>
    ${nx?`<div class="xpb"><i style="width:${Math.min(100,(P.g-CAS_ST[s].g)/(nx.g-CAS_ST[s].g)*100).toFixed(0)}%"></i></div>`:''}
    ${s>=cap&&nx?`<p class="warn">Para que siga creciendo, mejora el nido del dragón.${cas.pend>0?` Tiene guardados ${fmtN(cas.pend)} de crecimiento para entonces.`:''}</p>`:''}</div>
    <div class="casfood">${CAS_F.map(f=>{const lk=!casReqOk(f.r);return`<button class="casf${lk?' lk':''}" data-a="casfeed" data-v="${f.id}"${cas.m<f.c||lk?' aria-disabled="true"':''}${lk?` title="${escH(casReqTxt(f.r))}"`:''}><span class="e" aria-hidden="true">${ico(lk?'lock':f.e,lk?'mut':'')}</span><span>${f.n}</span><small>${coin(f.c)} · +${f.g}</small></button>`}).join('')}</div>`;
  if(on('drag'))x+=casExpSection();if(on('col'))x+=casDrSection();
  // construir
  if(on('cons'))x+=`<h3 class="lab">Construir</h3><p class="sub" style="margin:-2px 0 8px">Algunas mejoras piden, además de monedas, algo de lo que aprendes o juegas.</p><div class="topics">${CAS_B.map(B=>{const l=casLv(B.id),c=B.c[l],rq=l<3?B.r[l]:null,lk=!casReqOk(rq);return`<button class="topic casb${lk?' lk':''}" data-a="casup" data-v="${B.id}"${l>=3?' disabled':cas.m<c||lk?' aria-disabled="true"':''}><span class="tick" aria-label="nivel ${l} de 3">${l}/3</span><span class="tt">${B.n}<small>${lk?`${ico('lock','mut')} Para el nivel ${l+1}: ${casReqTxt(rq).replace(/^./,m=>m.toLowerCase())}`:B.d}</small></span><span class="rr">${l>=3?'✓':coin(c)}</span></button>`}).join('')}</div>`;
  // tienda
  const grp=(k,t)=>`<p class="lab" style="margin-top:12px">${t}</p><div class="chips casshop">${CAS_SH.filter(i=>i.k===k).map(i=>{const own=!!cas.own[i.id],on=i.k==='col'?P.col===i.id:i.k==='ban'?cas.ban===i.id:i.k==='hat'?P.hat===i.id:P.toy===i.id;
    if(i.tr&&!own){const J=REG[i.tr-1];return`<button class="chip" data-a="casbuy" data-v="${i.id}" aria-disabled="true" title="Tesoro ${J?regDe(J):''}">${ico('lock','mut')} ${i.v?`<i class="sw" style="background:${i.v}" aria-hidden="true"></i>`:''}${i.n} · tesoro</button>`}
    const lk=!own&&!casReqOk(i.r);return`<button class="chip${on?' on':''}" data-a="casbuy" data-v="${i.id}" aria-pressed="${on}"${!own&&(cas.m<i.c||lk)?' aria-disabled="true"':''}${lk?` title="${escH(casReqTxt(i.r))}"`:''}>${lk?ico('lock','mut')+' ':''}${i.v?`<i class="sw" style="background:${i.v}" aria-hidden="true"></i>`:''}${i.n}${own?'':` · ${coin(i.c)}`}</button>`}).join('')}</div>`;
  if(on('trof'))x+=casTrofSection();
  if(on('tien'))x+=`<h3 class="lab">Tienda</h3>${grp('col','Color del dragón')}${grp('hat','Para ponerse')}${grp('toy','Juguetes (tócalo para jugar)')}${grp('ban','Estandartes')}`;
  if(on('tien')||on('drag'))x+=`<details class="rpgd"><summary>Cómo se ganan monedas</summary><ul><li>Con todo lo que te da experiencia: 1 moneda por cada 4 XP. Ganar a un rival más fuerte que tú da más.</li><li>Cada día, cuando hayas hecho algo (una partida, un desafío, una lección…), puedes abrir el <b>cofre del día</b>: de 15 a 40 monedas y, a veces, un regalo.</li><li>Lo que lleva ${ico('lock','mut')} pide algo más: completar temas de la Ruta, resolver desafíos, ganar partidas, analizarlas, mantener la racha o conseguir logros. Tócalo y te dice qué falta.</li><li>Tu dragón crece comiendo y también con tu ajedrez: cada tema de la Ruta (+8), examen aprobado (+25), región conquistada (+40), lección de Primeros pasos (+5) y cada récord de Elo.</li><li>Cada jefe de la Ruta guarda un tesoro para tu castillo: un color o un estandarte que no se compran, y monedas.</li><li>Nada se pierde si no juegas: tu dragón te espera.</li></ul></details>`;
  return x}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='casName'){cas.pet.n=e.target.value.replace(/[<>&"]/g,'').trim().slice(0,16);casSave();render()}});
// ---------- tu dragón junto al tablero ----------
// Mira la partida contigo y reacciona: tus capturas y las de la máquina, el enroque, el jaque, una jugada tuya que
// empeora mucho la posición (lo dice después de que la máquina haya respondido: no avisa antes) y el final.
// Solo con el modo aventura y si no lo has quitado en «Más opciones». Tocarlo: un consejo.
let petOn=store.get('petOn',true)!==false;
const petUI={n:-1,g:null,ev:null,last:-9,cast:false,said:'',mood:'',t:0,over:''};
const PET_PN={p:'peón',n:'caballo',b:'alfil',r:'torre',q:'dama'},PET_V={p:1,n:3,b:3,r:5,q:9};
const petShow=()=>!!(rpgOn&&petOn&&tab==='play'&&!act&&game);
function petSay(t,mood){petUI.said=t;petUI.mood=mood||'';petUI.t=Date.now();petUI.last=moves.length;sfx(mood==='sad'?'petsad':'pet');
  clearTimeout(petSay.h);petSay.h=setTimeout(()=>{petUI.said='';petUI.mood='';const e=$('petSay');if(e)e.hidden=true;petPaint()},3800)}
const petPick=L=>L[Math.floor(Math.random()*L.length)];
// mira qué ha cambiado desde el último pintado (una vez por jugada) y elige qué decir
function petWatch(){if(petAway())return;
  if(!game||game!==petUI.g){petUI.g=game;petUI.n=moves.length;petUI.ev=null;petUI.cast=false;petUI.over='';petUI.last=-9;
    if(game&&casStage()&&!over&&moves.length<=(game.base||0)+1)petSay(petT('start'),'happy');return}
  if(over&&petUI.over!==over){petUI.over=over;const w=over.indexOf('Has ganado')>=0,l=over.indexOf('Gana la máquina')>=0||/rendido|abandonado/.test(over);
    petSay(petT(w?'win':l?'lose':'draw'),w?'happy':l?'sad':'');return}
  if(over||moves.length===petUI.n)return;
  const n=moves.length,m=moves[n-1],mine=m&&cOf(m.p)===pc,duoG=!!game.duo;petUI.n=n;if(!m||duoG)return;
  const cap=m.c?m.c.toLowerCase():'',cv=PET_V[cap]||0,yev=e=>e==null?null:(pc==='w'?e:-e);
  let say=null,mood='',hi=false;
  if(!mine&&T===pc){const ev=yev(evalW);   // ya ha respondido la máquina: ¿tu jugada anterior era mala?
    if(petUI.ev!=null&&ev!=null&&petUI.ev-ev>=250&&petUI.ev>-600&&Math.abs(ev)<MATE/2){say=petT('blunder');mood='sad';hi=true}
    petUI.ev=ev}
  if(!say&&!mine&&cv>=3){say=petT('lost',{p:cap});mood='sad';hi=true}
  if(!say&&mine&&cv>=3){say=petT('cap',{p:cap});mood='happy';hi=cv>=5}
  if(!say&&mine&&(m.fl===3||m.fl===4)&&!petUI.cast){petUI.cast=true;say=petT('castle');mood='happy'}
  if(!say&&mine&&m.pr){say=petT('promo');mood='happy';hi=true}
  if(!say&&mine&&/[+]$/.test(m.san||'')&&Math.random()<.5){say=petT('check');mood='happy'}
  if(say&&(hi||n-petUI.last>=4))petSay(say,mood)}
function petPaint(){const b=$('petMini'),s=$('petSay'),row=$('evalrow');if(!b)return;const on=petShow();b.hidden=!on;row.classList.toggle('pet',on);
  if(!on){s.hidden=true;return}
  const mood=petUI.said?petUI.mood:'';b.innerHTML=petAway()?petAwayIco():casDragon(30,mood==='happy'?true:mood==='sad'?'sad':false,true,petLook());
  b.setAttribute('aria-label',`${petComp()?petComp().nm:(cas.pet.n||'Tu dragón')}: tócalo y te da un consejo`);
  s.hidden=!petUI.said;if(petUI.said)s.textContent=petUI.said}
function petAwayIco(){return'<svg viewBox="0 0 40 34" width="34" height="30" aria-hidden="true"><path d="M4 8l10-4 12 4 10-4v22l-10 4-12-4-10 4z" fill="#f3e4c7" stroke="#8c7a5a" stroke-width="1.5"/><path d="M14 4v22M26 8v22" stroke="#c9b48c" stroke-width="1.2"/><path d="M9 18l6-4 6 5 7-6" fill="none" stroke="#d4523f" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M27 10l3 3m0-3l-3 3" stroke="#d4523f" stroke-width="1.6"/></svg>'}
function petSync(){casSync();const dlgOpen=($('petDlg')&&!$('petDlg').hidden)||($('helloDlg')&&!$('helloDlg').hidden);
  if(!dlgOpen&&!casBusy()&&!rpgQuiet){if(casBackOk()){casExpBack();return}if(cas.celD){casDrCelShow(cas.celD);return}}
  if(cas.cel&&!casBusy()&&!($('petDlg')&&!$('petDlg').hidden)&&!($('helloDlg')&&!$('helloDlg').hidden))casCelShow(cas.cel);if(petShow())petWatch();petPaint()}
function petPoke(){if(petAway()){petSay(`Estoy explorando ${cas.exp.lug}. ¡Vuelvo ${casHora(cas.exp.back)}!`);petPaint();return}if(!casStage()){petSay('¡Dame de comer en el castillo y naceré!');petPaint();return}petSay(petT('tip')+petPick(CAS_TIPS),'happy');petPaint()}

// ---------- tu dragón crece con tu ajedrez ----------
// Además de la comida: cada tema de la Ruta (+8), examen aprobado (+25), región conquistada (+40), lección de Primeros
// pasos (+5) y cada récord de Elo (+1 por cada 2 puntos por encima del anterior). Si el nido no le deja crecer más,
// lo que sobra se guarda (cas.pend) y llega al mejorar el nido.
const casPts=()=>Object.keys(prog.t).filter(k=>prog.t[k]).length*8+Object.values(prog.ex).filter(e=>e&&e.p&&e.g).length*25+(rpg?Object.keys(rpg.jefes).filter(k=>rpg.jefes[k]).length:0)*40+(typeof ppDone==='function'?ppDone():0)*5;
const casMaxG=()=>{const c=casCap();return c>=CAS_ST.length-1?Infinity:CAS_ST[c+1].g-1};
function casGrow(n){if(!(n>0))return 0;const room=Math.max(0,casMaxG()-cas.pet.g),add=Math.min(n,room);cas.pet.g+=add;cas.pend=(cas.pend||0)+n-add;return add}
function casSync(){casEggSync();let n=0,why='';
  if(rpg){const L=REG.filter(J=>rpg.jefes[J.n]&&!(cas.trs&&cas.trs[J.n]));   // tesoros de jefes que ya habías vencido
    if(L.length){for(const J of L)casTreasure(J.n,true);toastQ(`Tesoros de ${L.length===1?'la región que ya conquistaste':'las regiones que ya conquistaste'}: míralos en la tienda de tu castillo.`)}}
  const P=casPts();if(cas.pr==null)cas.pr=0;
  if(P>cas.pr){n+=P-cas.pr;cas.pr=P;why='con lo que has aprendido'}
  const e=coach.elo;if(e!=null){if(cas.epk==null)cas.epk=e;else if(e>cas.epk){n+=Math.round((e-cas.epk)/2);cas.epk=e;if(!why)why='con tu récord de Elo'}}
  const s0=casStage();
  if(!s0){if(n){cas.pend=(cas.pend||0)+n;casSave()}return}   // aún es un huevo: lo ganado le espera
  // lo guardado (el nido no le dejaba, o aún era un huevo) llega cuando ya cabe
  if(cas.pend>0&&casMaxG()>cas.pet.g){n+=cas.pend;cas.pend=0;if(!why)why='ahora que tiene sitio para crecer'}
  if(!n){if(P!==cas.pr)casSave();return}
  const add=casGrow(n);casSave();   // lo que no cabe, casGrow lo guarda en cas.pend
  const s1=casStage(),N=cas.pet.n||'Tu dragón';
  if(s1>s0){toastQ(`¡${N} ha crecido ${why}!`);casCelebrate(s1)}else if(add>=5)toastQ(`${N} crece ${why} (+${add}).`)}
// ---------- tu dragón en toda la app ----------
// La cabeza (para la cabecera): el huevo si aún no ha nacido.
function casHead(sz){const P=petComp(),s=P?3:casStage(),c=P?P.col:casCol();
  if(!s)return`<svg viewBox="0 0 40 40" width="${sz}" height="${sz}" aria-hidden="true"><path d="M20 6c7 0 11 11 11 18s-5 11-11 11S9 31 9 24 13 6 20 6z" fill="#f4ecd8" stroke="#8c7a5a" stroke-width="1.5"/><circle cx="16" cy="18" r="2.6" fill="${c}" opacity=".8"/><circle cx="24" cy="26" r="3.2" fill="${c}" opacity=".8"/></svg>`;
  return`<svg viewBox="0 0 40 40" width="${sz}" height="${sz}" aria-hidden="true"><path d="M11 13 8 3l8 6zM29 13l3-10-8 6z" fill="#f4ecd8" stroke="#8c7a5a" stroke-width="1"/><circle cx="20" cy="20" r="13" fill="${c}"/><ellipse cx="20" cy="27" rx="8.5" ry="5.5" fill="#f6e7b8" opacity=".55"/>
    <circle cx="15" cy="18" r="3.3" fill="#fff"/><circle cx="25" cy="18" r="3.3" fill="#fff"/><circle cx="15.7" cy="18.6" r="1.9" fill="#1c1410"/><circle cx="25.7" cy="18.6" r="1.9" fill="#1c1410"/>
    <circle cx="17.5" cy="26" r="1" fill="rgba(0,0,0,.35)"/><circle cx="22.5" cy="26" r="1" fill="rgba(0,0,0,.35)"/><circle cx="10.5" cy="23" r="2.2" fill="#f28c8c" opacity=".6"/><circle cx="29.5" cy="23" r="2.2" fill="#f28c8c" opacity=".6"/></svg>`}
// Lo que dice tu dragón en un panel (desafíos, temas, repaso): solo si ya ha nacido y está el modo aventura
const petOk=()=>rpgOn&&casStage()>0;
const mainName=()=>escH(cas.pet.n||'Tu dragón');
const petName=()=>{const C=petComp();return C?escH(C.nm):mainName()};
function petLine(t,mood){return petOk()?`<p class="sub petline"><span class="pm" aria-hidden="true">${casDragon(26,mood,true,petLook())}</span><b>${petName()}:</b> ${t}</p>`:''}
// la misma frase mientras no cambia el ejercicio (render pinta muchas veces)
const petPickS=(L,k)=>L[Math.abs(k|0)%L.length];
function petEx(e,ok){if(!petOk()||!act)return'';const k=(act.i||0)+(e&&e.r||0)+(pst.n||0);
  if(act.st==='ok'){if(act.kind==='reto'){if(act.shown)return petLine(petT('puzShown',0,k),false);
      if(act.hinted)return petLine(petT('puzHint',0,k),true);
      if(ok&&pst.st>=3)return petLine(petT('puzStreak',{n:pst.st},k),true);
      return petLine(petT(ok?'puzOk':'puzSlow',0,k),ok)}
    return petLine(petT('exOk',0,k),true)}
  if(act.st==='ask'&&act.msg)return petLine(petT('puzFail',0,k),'sad');
  if(act.st==='bad')return petLine(petT('exBad',0,k),'sad');
  return''}
// ---------- celebración cuando crece ----------
// Al pasar de etapa: una ventana con su forma nueva y lo que le falta para la siguiente. Si estás en medio de una partida,
// espera a que acabe. En las pruebas (rpgQuiet) no sale sola.
const casBusy=()=>tab==='play'&&!act&&game&&!over;
function casCelebrate(s1){if(rpgQuiet&&!casCelebrate.force)return;if(casBusy()){cas.cel=s1;casSave();return}casCelShow(s1)}
function casCelShow(s1){cas.cel=0;casSave();sfx('hatch');const N=mainName(),nx=CAS_ST[s1+1],cap=casCap();
  petDlg(`<div class="hatch born">${casDragon(s1>=4?120:110,true)}</div><h2 id="petT">${s1===1?`¡Ha nacido ${cas.pet.n?N:'tu dragón'}!`:`¡${N} ha crecido!`}</h2>
    <p class="ln">Ya es <b>${CAS_ST[s1].n.toLowerCase()}</b>.${nx?` Para ser ${nx.n.toLowerCase()} le faltan ${fmtN(Math.max(0,nx.g-cas.pet.g))} de crecimiento: comida y, sobre todo, lo que aprendes (temas, exámenes, regiones y récords de Elo).`:' ¡Ya es un gran dragón! Más no puede crecer.'}</p>
    ${nx&&s1>=cap?'<p class="warn">Para la siguiente etapa necesita un nido más grande: mejóralo en el castillo.</p>':''}
    <div class="lact"><button class="btn pri" data-pd="ok">¡Genial!</button><button class="btn" data-pd="cas-drag">Ver el castillo</button></div>`)}
// ventana del dragón (celebración y saludo): Escape o tocar fuera la cierra
function petDlg(h){let el=$('petDlg');if(!el){el=document.createElement('div');el.id='petDlg';el.className='sheet';el.innerHTML='<div class="sheetIn" id="petIn" role="dialog" aria-modal="true" aria-labelledby="petT"></div>';document.body.appendChild(el)}
  $('petIn').innerHTML=h;el.hidden=false;document.body.classList.add('noscroll');const b=el.querySelector('[data-pd]');if(b)b.focus()}
function petDlgClose(go){const el=$('petDlg');if(el)el.hidden=true;document.body.classList.remove('noscroll');
  if(go&&go.startsWith('comp-')){casCompSet(go.slice(5));return}
  if(go&&go.startsWith('cas-')){casTo(go.slice(4));rpgShow(true,'cas');return}
  if(go==='cas')rpgShow(true,'cas');else if(go&&go.startsWith('plan')){const t=document.createElement('button');t.dataset.a='plan';t.dataset.i=go.slice(4);t.hidden=true;document.body.appendChild(t);t.click();t.remove()}else render()}
document.addEventListener('click',e=>{const el=$('petDlg');if(!el||el.hidden)return;const b=e.target.closest('#petDlg [data-pd]');if(b){petDlgClose(b.dataset.pd);return}if(e.target===el)petDlgClose()});
document.addEventListener('keydown',e=>{const el=$('petDlg');if(!el||el.hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();petDlgClose();return}
  if(e.key==='Tab'){const B=[...el.querySelectorAll('[data-pd]')],i=B.indexOf(document.activeElement);e.preventDefault();B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus()}},true);
// ---------- saludo del día ----------
// La primera vez que abres la app cada día: te saluda, te recuerda la racha y te propone por dónde empezar (tu plan).
const greetNeed=()=>!rpgQuiet&&petOk()&&!petAway()&&store.get('greet','')!==today()&&!location.hash&&!helloNeed()&&!ajdNeed();
function greetShow(){store.set('greet',today());const h=new Date().getHours(),R=rachaNow(),P=plan()[0];
  const hola=h<6?'¡Buenas noches!':h<13?'¡Buenos días!':h<21?'¡Buenas tardes!':'¡Buenas noches!';
  const rt=R.cur>0?(R.today?`Hoy ya llevamos racha: ${R.cur} ${R.cur===1?'día':'días'}.`:`Llevamos ${R.cur} ${R.cur===1?'día':'días'} seguidos: ¡hoy no la rompamos!`):'Hoy empezamos racha nueva.';
  petDlg(`<div class="hrow">${casDragon(60,true,false,petLook())}<h2 id="petT">${hola} Soy ${petName()}.</h2></div><p class="ln">${rt}${casChestOk()?' Y el cofre del día te espera en el castillo.':''}</p>
    ${P?`<p class="lab" style="margin-top:12px">Hoy te propongo</p><div class="topics"><button class="topic" data-pd="plan0"><span class="tick">1</span><span class="tt">${P.t}<small>${P.d}</small></span></button></div>`:''}
    <div class="lact"><button class="btn" data-pd="ok">Ahora no</button></div>`)}
