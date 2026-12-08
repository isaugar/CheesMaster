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
  case'racha':return Math.max(racha.best|0,racha.cur|0);case'logros':return Object.keys(logP||{}).length;case'jar':return casLv('jar')}}catch(e){}return 0}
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
  'Si no sabes qué hacer, mejora tu peor pieza.','Jaques, capturas y amenazas: míralos siempre, los tuyos y los del rival.',
  'Controla el centro: e4, d4, e5 y d5 son las mejores casillas.','No muevas la misma pieza dos veces en la apertura si no hace falta.','Un caballo en el borde se aburre: llévalo al centro.','Las torres quieren columnas abiertas.','Dos torres en la séptima fila son un peligro para el rival.','Cambia piezas cuando vas ganando material; evítalo cuando vas perdiendo.','El alfil y el caballo valen más o menos lo mismo: unos 3 peones.','La dama vale como nueve peones: no la saques demasiado pronto.','Un peón pasado hay que empujarlo.','En los finales, el rey va al centro.','Antes de capturar, mira si te pueden devolver la captura.','Si el rival hace una jugada rara, pregúntate qué amenaza.','Una horquilla ataca dos piezas a la vez con una sola.','Una pieza clavada no puede moverse sin perder algo detrás.','Los peones no vuelven atrás: piensa antes de moverlos.','Un rey sin enrocar en el centro es un blanco fácil.','Si tienes ventaja, simplifica; si vas perdiendo, complica.','La pareja de alfiles es muy fuerte en posiciones abiertas.','No regales tiempo: cada jugada de apertura debe sacar una pieza.','Mira el tablero entero, no solo donde está la acción.','Rey y dama contra rey: empuja al rey rival al borde.','Para dar mate con torre y rey, el rey también ayuda.','Una amenaza bien hecha obliga al rival a contestar.','Si no hay nada urgente, mejora tu posición poco a poco.','Los peones doblados suelen ser débiles.','Un peón aislado necesita que lo defiendan piezas.','Cuando ganes material, no te relajes: mira si el rival tiene contragolpe.','El enroque largo es más agresivo, pero el rey queda más expuesto.','Juega rápido las jugadas que conoces; piensa en las que no.','Si dudas entre dos jugadas, elige la que deja tus piezas mejor coordinadas.','Revisa tus partidas perdidas: ahí está lo que más aprendes.','Respira antes de una jugada importante.'];
const casNew=()=>({m:0,tot:0,b:{},pet:{n:'',g:0,col:'c-verde',hat:'',toy:''},own:{'c-verde':1,'b-rojo':1},ban:'b-rojo',chest:'',act:'',pd:'',pr:null,epk:null,pend:0});
// lo guardado, saneado: números de verdad (no texto), nada negativo ni roto, y lo que lleva puesto, suyo
function casFix(c){const N=casNew(),obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),num=v=>{v=Number(v);return Number.isFinite(v)&&v>0?Math.floor(v):0};
  if(!obj(c))return N;const r=Object.assign(N,c);
  r.m=num(r.m);r.tot=Math.max(num(r.tot),r.m);r.pend=num(r.pend);
  if(r.bond!=null&&!obj(r.bond))delete r.bond;if(r.dec!=null&&!obj(r.dec))delete r.dec;if(typeof r.hn!=='string')r.hn='';
  for(const k of['b','own','trs','eggs','drs','rk','hs'])if(!obj(r[k]))r[k]=k==='own'?casNew().own:{};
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
  let gift=null;if(Math.random()<.25){const L=CAS_SH.filter(x=>!x.tr&&!x.mer&&!x.rk&&!cas.own[x.id]&&x.c>0&&x.c<=45&&casReqOk(x.r));if(L.length){gift=L[Math.floor(Math.random()*L.length)];cas.own[gift.id]=1}}
  casSave();sfx('lv');casUI.tip=`¡Cofre del día: ${n} monedas${gift?` y ${gift.n.toLowerCase()}`:''}!`;casUI.tipT=Date.now();render()}
function casUp(id){const B=CAS_B.find(b=>b.id===id),l=casLv(id);if(!B||l>=3)return;const c=B.c[l],rq=B.r[l];
  if(!casReqOk(rq)){toast(`Para mejorarlo: ${casReqTxt(rq).replace(/^./,m=>m.toLowerCase())}.`);return}
  if(cas.m<c){toast(`Te faltan ${c-cas.m} monedas.`);return}
  cas.m-=c;cas.b[id]=l+1;casSave();sfx('end');casUI.tip=id==='nido'?'¡Nido más grande! Ahora puedo crecer más.':`¡${B.n}: nivel ${l+1}!`;casUI.tipT=Date.now();render()}
function casFeed(id){const F=CAS_F.find(f=>f.id===id);if(!F)return;if(casAway()){toast(`${cas.pet.n||'Tu dragón'} está explorando: dale de comer cuando vuelva.`);return}if(!casReqOk(F.r)){toast(`Para la ${F.n.toLowerCase()}: ${casReqTxt(F.r).replace(/^./,m=>m.toLowerCase())}.`);return}const s0=casStage();
  if(s0>=casCap()&&(s0===CAS_ST.length-1||cas.pet.g+F.g>=CAS_ST[s0+1].g)){toast(s0===CAS_ST.length-1?'Tu dragón ya es un gran dragón.':'Para seguir creciendo necesita un nido más grande: mejóralo en «Construir».');return}
  if(cas.m<F.c){toast(`Te faltan ${F.c-cas.m} monedas.`);return}
  cas.m-=F.c;cas.pet.g+=F.g;const s1=casStage();casSave();bondAdd('come');sfx(s1>s0?'lv':'move');if(s1>s0)later(()=>casCelebrate(s1),250);
  casUI.tip=s1>s0?(s0===0?'¡Ha nacido tu dragón! Ponle nombre.':`¡Ha crecido! Ya es ${CAS_ST[s1].n.toLowerCase()}.`):['¡Ñam!','¡Qué rico!','¡Gracias!','¡Más, más!'][Math.floor(Math.random()*4)];casUI.tipT=Date.now();render()}
function casBuy(id){const it=CAS_SH.find(x=>x.id===id);if(!it)return;
  if(it.rk&&!cas.own[id]){toast(`Es el premio por una racha de ${it.rk} días seguidos.`);return}
  if(it.mer&&!cas.own[id]){toast('Solo lo vende el mercader ambulante, algunos días.');return}
  if(it.tr&&!cas.own[id]){const J=REG[it.tr-1];toast(`Es el tesoro ${J?regDe(J):''}: vence a su jefe en la Ruta.`);return}
  if(!cas.own[id]&&!casReqOk(it.r)){toast(`Para conseguirlo: ${casReqTxt(it.r).replace(/^./,m=>m.toLowerCase())}.`);return}
  if(!cas.own[id]){if(cas.m<it.c){toast(`Te faltan ${it.c-cas.m} monedas.`);return}cas.m-=it.c;cas.own[id]=1;sfx('end')}
  // comprar o tocar algo tuyo: te lo pones (tocar lo que llevas puesto en sombreros o juguetes: te lo quitas)
  if(it.k==='col')cas.pet.col=id;else if(it.k==='ban')cas.ban=id;else if(it.k==='hat')cas.pet.hat=cas.pet.hat===id?'':id;else if(it.k==='toy')cas.pet.toy=cas.pet.toy===id?'':id;
  casSave();render()}
function casPet(){if(casAway()){casUI.tip=`Está explorando ${cas.exp.lug}. Vuelve ${casHora(cas.exp.back)}.`;casUI.tipT=Date.now();render();return}const s=casStage();if(s)bondAdd('toca');if(!s){casUI.tip='Todavía es un huevo: dale de comer para que nazca.';casUI.tipT=Date.now();render();return}
  // tocarlo: te cuenta algo; con un juguete, juega (y crece un poquito, una vez al día)
  if(cas.pet.toy&&cas.pd!==today()&&s<casCap()+1){cas.pd=today();cas.pet.g+=2;casSave();casUI.tip='¡Qué bien lo paso jugando contigo!'}
  else casUI.tip=CAS_TIPS[Math.floor(Math.random()*CAS_TIPS.length)];
  casUI.tipT=Date.now();render()}
// ---------- dibujo ----------
const casCol=()=>(CAS_SH.find(x=>x.id===cas.pet.col)||CAS_SH[0]).v,casBan=()=>(CAS_SH.find(x=>x.id===cas.ban)||CAS_SH.find(x=>x.k==='ban')).v;
// la pestaña «Castillo» de la hoja del personaje, en cinco partes (en las pruebas, todas a la vez)
const CASV=[['drag','Dragón'],['cons','Construir'],['tien','Tienda'],['col','Colección'],['trof','Trofeos']],CASV_K=CASV.map(v=>v[0]);
let casV=(()=>{const v=store.get('casV',null);return CASV_K.includes(v)?v:/[?&]test\b/.test(location.search)?'todo':'drag'})();
function casTo(v){if(casV!=='todo'&&CASV_K.includes(v)){casV=v;store.set('casV',v)}}
function casSeg(){return`<div class="seg casseg" id="segCas">${CASV.map(([k,t])=>`<button data-a="casv" data-v="${k}" class="${casV===k?'on':''}" aria-pressed="${casV===k}">${t}</button>`).join('')}</div>`}
function casTab(){const on=k=>casV==='todo'||casV===k;const s=casStage(),cap=casCap(),nx=CAS_ST[s+1],P=cas.pet,tip=casUI.tip&&Date.now()-casUI.tipT<6000?casUI.tip:'';
  const coin=n=>`<span class="coin" aria-hidden="true"></span><b>${fmtN(n)}</b>`;
  let x=`<div class="casbar"><span class="casm" aria-label="${cas.m} monedas">${coin(cas.m)} <span>monedas</span></span>${casChestOk()?`<button class="btn pri" data-a="caschest">${ico('gift')} Abrir el cofre del día</button>`:cas.chest===today()?'<span class="sub">Cofre de hoy abierto ✓</span>':'<span class="sub">Haz algo hoy y abrirás el cofre del día</span>'}</div>`;
  x+=`<div class="casview">${casScene()}<button class="caspet${casTrickNow()?' trk-'+casTrickNow():''}" data-a="caspet" aria-label="Tocar a tu dragón">${casTrickFx(casTrickNow())}${casAway()?petAwayIco().replace('width="34" height="30"','width="64" height="56"'):casDragon(s>=4?86:72,!!tip)}</button>${tip?`<p class="castip" role="status">${escH(tip)}</p>`:''}</div>`;
  x+=casSeg();
  // el dragón
  if(on('drag'))x+=`<h3 class="lab">Tu dragón</h3><div class="caspc"><label class="vh" for="casName">Nombre de tu dragón</label><input id="casName" class="rpgnm" maxlength="16" placeholder="${s?'Ponle nombre':'(cuando nazca, ponle nombre)'}" autocomplete="off" spellcheck="false" value="${escH(P.n||'')}"${s?'':' disabled'}>
    ${s?`<div class="chips" role="group" aria-label="Su carácter" style="margin:2px 0 8px">${PET_CH.map(([c,t,d])=>`<button class="chip${petChMain()===c?' on':''}" data-a="casch" data-v="${c}" aria-pressed="${petChMain()===c}" title="Habla ${d}">${t}</button>`).join('')}</div>`:''}
    <p class="sub">${CAS_ST[s].n}${nx?` · ${fmtN(Math.max(0,nx.g-P.g))} de comida para ${nx.n.toLowerCase()}`:' · ¡ya no puede crecer más!'}</p>
    ${nx?`<div class="xpb"><i style="width:${Math.min(100,(P.g-CAS_ST[s].g)/(nx.g-CAS_ST[s].g)*100).toFixed(0)}%"></i></div>`:''}
    ${s>=cap&&nx?`<p class="warn">Para que siga creciendo, mejora el nido del dragón.${cas.pend>0?` Tiene guardados ${fmtN(cas.pend)} de crecimiento para entonces.`:''}</p>`:''}</div>
    <div class="casfood">${CAS_F.map(f=>{const lk=!casReqOk(f.r);return`<button class="casf${lk?' lk':''}" data-a="casfeed" data-v="${f.id}"${cas.m<f.c||lk?' aria-disabled="true"':''}${lk?` title="${escH(casReqTxt(f.r))}"`:''}><span class="e" aria-hidden="true">${ico(lk?'lock':f.e,lk?'mut':'')}</span><span>${f.n}</span><small>${coin(f.c)} · +${f.g}</small></button>`}).join('')}</div>`;
  if(on('drag'))x+=bondSection()+casExpSection()+histSection();if(on('col'))x+=casDrSection();
  // construir
  if(on('cons'))x+=`<h3 class="lab">Construir</h3><p class="sub" style="margin:-2px 0 8px">Algunas mejoras piden, además de monedas, algo de lo que aprendes o juegas.</p><div class="topics">${CAS_B.map(B=>{const l=casLv(B.id),c=B.c[l],rq=l<3?B.r[l]:null,lk=!casReqOk(rq);return`<button class="topic casb${lk?' lk':''}" data-a="casup" data-v="${B.id}"${l>=3?' disabled':cas.m<c||lk?' aria-disabled="true"':''}><span class="tick" aria-label="nivel ${l} de 3">${l}/3</span><span class="tt">${B.n}<small>${lk?`${ico('lock','mut')} Para el nivel ${l+1}: ${casReqTxt(rq).replace(/^./,m=>m.toLowerCase())}`:B.d}</small></span><span class="rr">${l>=3?'✓':coin(c)}</span></button>`}).join('')}</div>`;
  if(on('cons'))x+=decoSection();
  // tienda
  const grp=(k,t)=>`<p class="lab" style="margin-top:12px">${t}</p><div class="chips casshop">${CAS_SH.filter(i=>i.k===k&&(!i.mer||cas.own[i.id])).map(i=>{const own=!!cas.own[i.id],on=i.k==='col'?P.col===i.id:i.k==='ban'?cas.ban===i.id:i.k==='hat'?P.hat===i.id:P.toy===i.id;
    if(i.rk&&!own)return`<button class="chip" data-a="casbuy" data-v="${i.id}" aria-disabled="true">${ico('lock','mut')} ${i.v?`<i class="sw" style="background:${i.v}" aria-hidden="true"></i>`:''}${i.n} · racha de ${i.rk} días</button>`;
    if(i.tr&&!own){const J=REG[i.tr-1];return`<button class="chip" data-a="casbuy" data-v="${i.id}" aria-disabled="true" title="Tesoro ${J?regDe(J):''}">${ico('lock','mut')} ${i.v?`<i class="sw" style="background:${i.v}" aria-hidden="true"></i>`:''}${i.n} · tesoro</button>`}
    const lk=!own&&!casReqOk(i.r);return`<button class="chip${on?' on':''}" data-a="casbuy" data-v="${i.id}" aria-pressed="${on}"${!own&&(cas.m<i.c||lk)?' aria-disabled="true"':''}${lk?` title="${escH(casReqTxt(i.r))}"`:''}>${lk?ico('lock','mut')+' ':''}${i.v?`<i class="sw" style="background:${i.v}" aria-hidden="true"></i>`:''}${i.n}${own?'':` · ${coin(i.c)}`}</button>`}).join('')}</div>`;
  if(on('trof'))x+=casTrofSection();
  if(on('tien'))x+=merSection()+`<h3 class="lab">Tienda</h3>${grp('col','Color del dragón')}${grp('hat','Para ponerse')}${grp('toy','Juguetes (tócalo para jugar)')}${grp('ban','Estandartes')}`;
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
    petSay(petT(w?'win':l?'lose':'draw'),w?'happy':l?'sad':'');if(!petComp()&&moves.length-(game.base||0)>=10)bondAdd('juega');return}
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
  if(rpgOn&&!dlgOpen&&!casBusy()){if(!rpgQuiet){if(casBackOk()){casExpBack();return}if(cas.celD){casDrCelShow(cas.celD);return}}if(cas.cel&&!casAway()){casCelShow(cas.cel);return}if(engPending())return}
  if(petShow())petWatch();petPaint()}
function petPoke(){if(!petComp()&&!casAway())bondAdd('toca');if(petAway()){petSay(`Estoy explorando ${cas.exp.lug}. ¡Vuelvo ${casHora(cas.exp.back)}!`);petPaint();return}if(!casStage()){petSay('¡Dame de comer en el castillo y naceré!');petPaint();return}petSay(petT('tip')+petPick(CAS_TIPS),'happy');petPaint()}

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
// Lo que dice tu dragón en un panel (desafíos, temas, repaso): solo si ya ha nacido y está el modo aventura
const petOk=()=>rpgOn&&!petAway()&&(!!petComp()||casStage()>0);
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
const casBusy=()=>!!(tab==='play'&&!act&&game&&!over&&moves.length>(game.base||0));   // en mitad de una partida (con alguna jugada)
function casCelebrate(s1){if(rpgQuiet&&!casCelebrate.force)return;if(casBusy()||casAway()){cas.cel=Math.max(cas.cel||0,s1);casSave();return}casCelShow(s1)}
function casCelShow(s1){cas.cel=0;casSave();sfx('hatch');const N=mainName(),nx=CAS_ST[s1+1],cap=casCap();
  petDlg(`<div class="hatch born">${casDragon(s1>=4?120:110,true)}</div><h2 id="petT">${s1===1?`¡Ha nacido ${cas.pet.n?N:'tu dragón'}!`:`¡${N} ha crecido!`}</h2>
    <p class="ln">Ya es <b>${CAS_ST[s1].n.toLowerCase()}</b>.${nx?` Para ser ${nx.n.toLowerCase()} le faltan ${fmtN(Math.max(0,nx.g-cas.pet.g))} de crecimiento: comida y, sobre todo, lo que aprendes (temas, exámenes, regiones y récords de Elo).`:' ¡Ya es un gran dragón! Más no puede crecer.'}</p>
    ${nx&&s1>=cap?'<p class="warn">Para la siguiente etapa necesita un nido más grande: mejóralo en el castillo.</p>':''}
    <div class="lact"><button class="btn pri" data-pd="ok">¡Genial!</button><button class="btn" data-pd="cas-drag">Ver el castillo</button></div>`)}
// ventana del dragón (celebración y saludo): Escape o tocar fuera la cierra
function petDlg(h){{const o=$('petDlg');if(o&&!o.hidden){(petDlg.q||(petDlg.q=[])).push(h);return}}petDlg.n=(petDlg.n||0)+1;let el=$('petDlg');if(!el){el=document.createElement('div');el.id='petDlg';el.className='sheet';el.innerHTML='<div class="sheetIn" id="petIn" role="dialog" aria-modal="true" aria-labelledby="petT"></div>';document.body.appendChild(el)}
  $('petIn').innerHTML=h;el.hidden=false;document.body.classList.add('noscroll');const b=el.querySelector('[data-pd]');if(b)b.focus()}
function petDlgClose(go){const el=$('petDlg');if(el)el.hidden=true;document.body.classList.remove('noscroll');
  if(petDlg.q&&petDlg.q.length){const h=petDlg.q.shift();setTimeout(()=>{const o=$('petDlg');if(o&&!o.hidden)petDlg.q.unshift(h);else petDlg(h)},220)}
  if(go&&go.startsWith('comp-')){casCompSet(go.slice(5));return}
  if(go&&go.startsWith('cas-')){casTo(go.slice(4));rpgShow(true,'cas');return}
  if(go&&go.startsWith('hist-')){histShow(+go.slice(5));return}
  if(go==='mis'){rpgShow(true,'mis');return}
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
