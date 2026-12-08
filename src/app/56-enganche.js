// ---------- para volver cada día: liga de la semana, mercader, premios por racha, cariño y trucos, la historia ----------
// Todo sale de cuentas que no necesitan servidor: un generador de números con semilla (la semana, el día).
function engHash(s){let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function engRng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const engDlgOk=()=>rpgOn&&!rpgQuiet;
// ===== cosas nuevas para tu dragón: del mercader (mer) y premios por racha (rk) =====
CAS_SH.push(
  {id:'m-turq',k:'col',n:'Turquesa',c:90,v:'#2bb3a8',mer:1},{id:'m-coral',k:'col',n:'Coral',c:90,v:'#f07a64',mer:1},{id:'m-noche',k:'col',n:'Azul noche',c:110,v:'#34407a',mer:1},
  {id:'h-pirata',k:'hat',n:'Sombrero pirata',c:120,mer:1},{id:'h-lazo',k:'hat',n:'Lazo',c:60,mer:1},{id:'h-gafas',k:'hat',n:'Gafas de sol',c:80,mer:1},
  {id:'m-negro',k:'ban',n:'Estandarte negro',c:70,v:'#2b2b33',mer:1},{id:'m-rosa',k:'ban',n:'Estandarte rosa',c:70,v:'#e27aa8',mer:1},
  {id:'m-menta',k:'col',n:'Menta',c:90,v:'#5fc7a5',mer:1},{id:'m-lavanda',k:'col',n:'Lavanda',c:100,v:'#a38fd6',mer:1},{id:'m-cereza',k:'col',n:'Cereza',c:110,v:'#b8304f',mer:1},
  {id:'m-arena',k:'col',n:'Arena',c:90,v:'#d4b47e',mer:1},{id:'m-grafito',k:'col',n:'Grafito',c:120,v:'#5b6270',mer:1},{id:'m-oceano',k:'col',n:'Océano',c:120,v:'#1f7fa6',mer:1},
  {id:'m-turqb',k:'ban',n:'Estandarte turquesa',c:70,v:'#2bb3a8',mer:1},{id:'m-lila',k:'ban',n:'Estandarte lila',c:70,v:'#a38fd6',mer:1},{id:'m-bosqueb',k:'ban',n:'Estandarte musgo',c:80,v:'#4f7a3a',mer:1},
  {id:'h-flores',k:'hat',n:'Corona de flores',c:110,mer:1},{id:'h-vaquero',k:'hat',n:'Sombrero vaquero',c:130,mer:1},
  {id:'b-racha',k:'ban',n:'Estandarte de la racha',c:0,v:'#ff8a3d',rk:7},{id:'c-llama',k:'col',n:'Llama',c:0,v:'#f06a2b',rk:14},
  {id:'h-laurel',k:'hat',n:'Corona de laurel',c:0,rk:30},{id:'h-halo',k:'hat',n:'Halo dorado',c:0,rk:100});

// ===== liga de la semana =====
// Tu experiencia de la semana contra 19 jugadores simulados de tu división. Los 3 primeros suben; los 3 últimos bajan,
// pero solo si has jugado esa semana (si no juegas, no pierdes nada). Premio en monedas para los 10 primeros.
const LIG_DIV=[{n:'Bronce',c:'#b87333',p:40},{n:'Plata',c:'#8f99a4',p:75},{n:'Oro',c:'#d9a520',p:120},{n:'Zafiro',c:'#2f62b8',p:175},{n:'Rubí',c:'#c8402f',p:240},{n:'Diamante',c:'#3fb5cf',p:320}];
const LIG_N=20,LIG_ZONE=3,LIG_PR=[120,80,50],LIG_P10=20;
const LIG_NM=['Lucía','Mateo','Sofía','Hugo','Martina','Leo','Valeria','Daniel','Paula','Álex','Carla','Pablo','Julia','Marcos','Irene','Bruno','Noa','Iker','Vega','Diego','Elsa','Nico','Alba','Gael','Lola','Óscar','Aitana','Rubén','Claudia','Adrián','Mía','Unai','Sara','Enzo','Olivia','Íñigo','Marta','Raúl','Nora','Teo'];
const ligSt=()=>{if(!rpg)return null;if(!rpg.lg||typeof rpg.lg!=='object')rpg.lg={};const L=rpg.lg;
  for(const[k,v]of[['wk',-1],['xp',0],['div',0],['best',0],['top',0],['ups',0],['n',0]])if(typeof L[k]!=='number'||!isFinite(L[k]))L[k]=v;
  L.div=Math.max(0,Math.min(LIG_DIV.length-1,L.div|0));return L};
function ligRivals(w,d){const R=engRng(engHash('liga'+w+'/'+d)),P=LIG_DIV[d].p,used=new Set(),L=[];
  for(let i=0;i<LIG_N-1;i++){let nm;do nm=LIG_NM[Math.floor(R()*LIG_NM.length)];while(used.has(nm));used.add(nm);
    const u=R(),pace=P*(u<.22?R()*.45:u<.86?.55+R()*.75:1.45+R()*.75),days=[];
    for(let k=0;k<7;k++)days.push(R()<.16?0:Math.round(pace*(.35+R()*1.3)));
    L.push({nm,h:Math.floor(R()*360),days})}
  return L}
const ligDay=()=>((dnum(today())+3)%7+7)%7;   // 0 = lunes
const ligFrac=()=>{const d=new Date();return Math.min(1,(d.getHours()*60+d.getMinutes())/(22*60))};   // casi todo se juega antes de las 22 h
const ligXpAt=(r,day,f)=>{let x=0;for(let k=0;k<Math.min(day,7);k++)x+=r.days[k];return x+(day<7?Math.round(r.days[day]*f):0)};
// cierra la semana anterior (si jugaste) y empieza la nueva
function ligSync(){const L=ligSt();if(!L)return;const w=wkNum();if(L.wk===w)return;
  if(L.wk>=0&&L.xp>0){const R=ligRivals(L.wk,L.div),pos=1+R.filter(r=>ligXpAt(r,7,0)>L.xp).length,d0=L.div;
    const up=pos<=LIG_ZONE&&L.div<LIG_DIV.length-1,dn=pos>LIG_N-LIG_ZONE&&L.div>0,m=pos<=3?LIG_PR[pos-1]:pos<=10?LIG_P10:0;
    if(up){L.div++;L.ups++}else if(dn)L.div--;if(pos===1)L.top++;L.best=Math.max(L.best,L.div);L.n++;
    if(m){cas.m+=m;cas.tot+=m;casSave()}
    L.res={wk:L.wk,d0,div:L.div,pos,xp:L.xp,m,up,dn}}
  L.wk=w;L.xp=0;rpgSave()}
function ligGain(n){const L=ligSt();if(!L||!(n>0))return;ligSync();L.xp+=n}   // rpgGain guarda después
function ligTable(){const L=ligSt();ligSync();const day=ligDay(),f=ligFrac();
  const T=ligRivals(L.wk,L.div).map(r=>({nm:r.nm,h:r.h,xp:ligXpAt(r,day,f)}));T.push({me:1,nm:rpg.name?rpg.name.replace(/[<>&"]/g,''):'Tú',xp:L.xp});
  T.sort((a,b)=>b.xp-a.xp||(a.me?-1:b.me?1:0));return T}
function ligCard(){const L=ligSt();if(!L)return'';const T=ligTable(),D=LIG_DIV[L.div],me=T.findIndex(r=>r.me)+1,left=7-ligDay();
  const top=L.div===LIG_DIV.length-1;
  return`<div class="liga"><div class="ligh"><b>Liga de la semana</b><span class="ligd" style="--c:${D.c}">${ico('trophy')} División ${D.n}</span></div>
    <p class="sub">Vas <b>${me}.º</b> de ${LIG_N} con ${L.xp} XP · ${left===1?'último día':`quedan ${left} días`}. ${top?'Estás en la división más alta: los 3 primeros ganan más monedas.':'Los 3 primeros suben de división'}; los 3 últimos bajan, solo si has jugado esta semana.</p>
    <ol class="ligl">${T.map((r,i)=>{const z=i<LIG_ZONE&&!top?' up':i>=LIG_N-LIG_ZONE&&L.div>0?' dn':'';
      return`<li class="${r.me?'me':''}${z}"><span class="lp">${i+1}</span><span class="la" style="background:${r.me?'var(--acc2)':`hsl(${r.h} 45% 52%)`}" aria-hidden="true">${r.nm[0]}</span><span class="lnm">${r.nm}${r.me?' (tú)':''}</span><span class="lx">${r.xp} XP</span></li>`}).join('')}</ol>
    <p class="sub">Premios: 1.º, ${LIG_PR[0]} monedas; 2.º, ${LIG_PR[1]}; 3.º, ${LIG_PR[2]}; hasta el 10.º, ${LIG_P10}. Cuenta toda la experiencia que ganas.</p></div>`}
function ligResShow(){const L=ligSt();const r=L&&L.res;if(!r)return;L.res=null;rpgSave();const D=LIG_DIV[r.div],D0=LIG_DIV[r.d0];sfx(r.up?'hatch':'pet');
  petDlg(`<div class="hatch born"><span class="ligbig" style="--c:${D.c}">${ico('trophy')}</span></div><h2 id="petT">Liga de la semana: ${r.pos}.º puesto</h2>
    <p class="ln">${r.up?`¡Subes a la <b>División ${D.n}</b>!`:r.dn?`Bajas a la División ${D.n}. Esta semana, a por todas.`:`Sigues en la División ${D0.n}.`} Hiciste ${r.xp} XP.${r.m?` Premio: <b>${r.m} monedas</b> para tu castillo.`:''}</p>
    ${petLine(r.up||r.pos<=3?'¡Somos los mejores! Vamos a por la siguiente.':'La próxima semana, más. ¡Yo te ayudo!',r.up||r.pos<=3)}
    <div class="lact"><button class="btn pri" data-pd="ok">¡Vamos!</button><button class="btn" data-pd="mis">Ver la liga</button></div>`)}

// ===== mercader ambulante =====
// Cada día trae tres cosas: una de las suyas (no se compran en la tienda) y dos de la tienda, un 30 % más baratas.
const MER_OFF=.3;
function merOffers(){const R=engRng(engHash('mer'+today())),ex=CAS_SH.filter(i=>i.mer),no=CAS_SH.filter(i=>!i.mer&&!i.tr&&!i.rk&&!i.r&&i.c>0);
  const pick=L=>L.splice(Math.floor(R()*L.length),1)[0],O=[];O.push({it:pick(ex.slice()),c:0,ex:1});
  for(let k=0;k<2;k++){const it=pick(no);O.push({it,c:Math.round(it.c*(1-MER_OFF)/5)*5})}
  O[0].c=O[0].it.c;return O}
function merBuy(id){const O=merOffers().find(o=>o.it.id===id);if(!O)return;const it=O.it;
  if(cas.own[id]){casBuy(id);return}
  if(cas.m<O.c){toast(`Te faltan ${O.c-cas.m} monedas.`);return}
  cas.m-=O.c;cas.own[id]=1;sfx('end');
  if(it.k==='col')cas.pet.col=id;else if(it.k==='ban')cas.ban=id;else if(it.k==='hat')cas.pet.hat=id;else if(it.k==='toy')cas.pet.toy=id;
  casSave();casUI.tip=O.ex?'¡Esto no lo tiene nadie! ¿Me queda bien?':'¡Qué buena compra!';casUI.tipT=Date.now();render()}
function merSection(){const O=merOffers(),nx=new Date();nx.setHours(24,0,0,0);const hh=Math.ceil((nx-Date.now())/3600e3);
  const TOY={'t-pelota':'<circle cx="17" cy="17" r="12" fill="#e85d5d" stroke="#a83a3a" stroke-width="1.4"/><path d="M5 17h24M17 5q-7 12 0 24" stroke="#fff" stroke-width="2.4" fill="none"/>','t-cometa':'<path d="M17 3l10 13-10 13-10-13z" fill="#f2a53a" stroke="#b8701e" stroke-width="1.4"/><path d="M17 3v26M7 16h20" stroke="#b8701e" stroke-width="1"/>','t-tesoro':'<rect x="5" y="12" width="24" height="15" rx="2" fill="#9a5c2c" stroke="#5e3416" stroke-width="1.2"/><path d="M5 14q12-10 24 0v2H5z" fill="#c47a3a" stroke="#5e3416" stroke-width="1.2"/><rect x="15" y="17" width="4" height="5" rx="1" fill="#f2c230"/>'};
  const pv=it=>it.k==='hat'?casDragon(40,false,true,{st:3,col:casCol(),hat:it.id}):it.k==='toy'?`<svg viewBox="0 0 34 34" width="34" height="34" style="margin:4px 0" aria-hidden="true">${TOY[it.id]||''}</svg>`:`<i class="sw big" style="background:${it.v}" aria-hidden="true"></i>`;
  return`<div class="mer"><div class="merh"><span class="mert" aria-hidden="true"><svg viewBox="0 0 40 34" width="40" height="34"><path d="M4 14L20 3l16 11z" fill="#d4523f" stroke="#7a2a1f" stroke-width="1"/><path d="M8 14l4-8M16 14l2-10M24 14l-2-10M32 14l-4-8" stroke="#fff" stroke-width="2.4" opacity=".8"/><rect x="6" y="14" width="28" height="16" fill="#e9d8b4" stroke="#8c7a5a" stroke-width="1"/><rect x="6" y="20" width="28" height="3" fill="#a0612f"/><circle cx="14" cy="17" r="2" fill="#f2c230"/><circle cx="26" cy="17" r="2" fill="#6cbf4a"/></svg></span>
    <div><b>El mercader ambulante</b><p class="sub">Hoy trae esto. En unas ${hh} h se va y mañana trae otras cosas.</p></div></div>
    <div class="merl">${O.map(o=>{const own=!!cas.own[o.it.id];return`<button class="merit${own?' own':''}" data-a="merbuy" data-v="${o.it.id}"${!own&&cas.m<o.c?' aria-disabled="true"':''}>${pv(o.it)}<b>${o.it.n}</b><small>${own?'Ya es tuyo ✓':o.ex?'Solo del mercader':`<s>${o.it.c}</s> −30 %`}</small>${own?'':`<span class="merc"><span class="coin" aria-hidden="true"></span>${o.c}</span>`}</button>`}).join('')}</div></div>`}

// ===== premios por racha =====
const RK=[{d:3,m:30},{d:7,m:80,it:'b-racha'},{d:14,m:150,it:'c-llama'},{d:30,m:300,it:'h-laurel'},{d:60,m:500},{d:100,m:1000,it:'h-halo'}];
const rkGot=()=>cas.rk||(cas.rk={});
const rkNext=()=>RK.find(r=>!rkGot()[r.d]);
function rkSync(quiet){const best=Math.max(rachaNow().cur|0,racha.best|0),L=RK.filter(r=>r.d<=best&&!rkGot()[r.d]);if(!L.length)return false;
  let m=0;const its=[];for(const r of L){rkGot()[r.d]=today();m+=r.m;if(r.it){cas.own[r.it]=1;its.push(CAS_SH.find(x=>x.id===r.it))}}
  cas.m+=m;cas.tot+=m;casSave();if(quiet)return true;sfx('hatch');const top=L[L.length-1].d;
  petDlg(`<div class="hatch born">${ico('gift','rkbig')}</div><h2 id="petT">¡Premio de racha: ${top} días!</h2><p class="ln">${L.length>1?'Por la racha que ya llevabas: ':''}<b>${m} monedas</b>${its.length?` y ${its.map(i=>`<b>${i.n.toLowerCase()}</b>`).join(' y ')}, que no se consigue${its.length>1?'n':''} de otra forma`:''}.</p>
    ${petLine(`¡${top} días seguidos! Somos imparables.`,true)}<div class="lact"><button class="btn pri" data-pd="ok">¡Genial!</button>${its.length?'<button class="btn" data-pd="cas-tien">Verlo en la tienda</button>':''}</div>`);return true}
function rkLine(){const n=rkNext();if(!n)return'<p class="sub">Tienes todos los premios de racha. ¡Leyenda!</p>';const cur=rachaNow().cur|0,it=n.it&&CAS_SH.find(x=>x.id===n.it);
  return`<p class="sub rkl">${ico('gift')} Próximo premio de racha: <b>${n.d} días</b> (${cur>=n.d?'¡ya!':`te falta${n.d-cur===1?'':'n'} ${n.d-cur}`}): ${n.m} monedas${it?` y ${it.n.toLowerCase()}`:''}.</p>`}

// ===== cariño y trucos =====
// Cuidarlo cada día sube su cariño (con un tope al día; nunca baja). Con cada nivel aprende un truco.
const BOND_LV=[0,10,30,60,100,160,240],BOND_ACT={toca:[1,3],come:[2,2],juega:[3,1],explora:[2,1]};
const TRICKS=[['saludo','Saludar'],['volt','Voltereta'],['fuego','Echar fuego'],['vuelo','Volar'],['baile','Bailar'],['estrellas','Lluvia de estrellas']];
const bond=()=>{const b=cas.bond&&typeof cas.bond==='object'?cas.bond:(cas.bond={p:0,d:'',n:{}});if(!(b.p>=0))b.p=0;if(!b.n||typeof b.n!=='object')b.n={};return b};
const bondLv=()=>{const p=bond().p;let l=0;while(l<BOND_LV.length-1&&p>=BOND_LV[l+1])l++;return l};
function bondAdd(k){if(!casStage()||!BOND_ACT[k])return 0;const b=bond(),d=today();if(b.d!==d){b.d=d;b.n={}}const[pt,mx]=BOND_ACT[k];if((b.n[k]|0)>=mx)return 0;
  const l0=bondLv();b.n[k]=(b.n[k]|0)+1;b.p+=pt;casSave();const l1=bondLv();
  if(l1>l0&&!rpgQuiet){const T=TRICKS[l1-1];sfx('hatch');toastQ(`¡${cas.pet.n||'Tu dragón'} te quiere más y ha aprendido un truco: ${T[1].toLowerCase()}! Pruébalo en el castillo.`)}return pt}
function casTrick(k){if(!TRICKS.slice(0,bondLv()).some(t=>t[0]===k)||casAway())return;casUI.trick={k,t:Date.now()};sfx(k==='fuego'?'hatch':'pet');render();setTimeout(()=>{if(casUI.trick&&Date.now()-casUI.trick.t>=1700){casUI.trick=null;render()}},1800)}
const casTrickNow=()=>casUI.trick&&Date.now()-casUI.trick.t<1700?casUI.trick.k:'';
function casTrickFx(k){if(k==='fuego')return`<svg class="trkfx fire" viewBox="0 0 60 30" aria-hidden="true"><path d="M2 15C12 6 26 4 40 8c8 2 14 5 18 7-4 2-10 5-18 7-14 4-28 2-38-7z" fill="#f2a53a"/><path d="M10 15c8-5 18-6 28-4 4 1 8 3 10 4-2 1-6 3-10 4-10 2-20 1-28-4z" fill="#ffd54a"/><path d="M20 15c5-2 10-2 15 0-5 2-10 2-15 0z" fill="#fff6c4"/></svg>`;
  if(k==='estrellas')return`<svg class="trkfx stars" viewBox="0 0 100 80" aria-hidden="true">${[[20,20],[50,8],[80,22],[30,50],[70,46],[55,30]].map(([x,y],i)=>`<path style="animation-delay:${i*.12}s" d="M${x} ${y-6}l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z" fill="#ffe27a" stroke="#d9a520" stroke-width=".6"/>`).join('')}</svg>`;
  return''}
function bondSection(){const s=casStage();if(!s)return'';const l=bondLv(),p=bond().p,nx=BOND_LV[l+1],cur=BOND_LV[l];
  return`<h3 class="lab">Cariño</h3><div class="bond"><span class="hearts" role="img" aria-label="Cariño: nivel ${l} de ${BOND_LV.length-1}">${BOND_LV.slice(1).map((_,i)=>ico('heart',i<l?'hon':'hoff')).join('')}</span>
    ${nx!=null?`<div class="xpb sm" role="progressbar" aria-label="Cariño hasta el siguiente nivel" aria-valuemin="0" aria-valuemax="${nx-cur}" aria-valuenow="${p-cur}"><i style="width:${Math.round(100*(p-cur)/(nx-cur))}%"></i></div>`:'<p class="sub">¡Cariño al máximo!</p>'}
    <p class="sub">Sube al cuidarlo cada día: tocarlo, darle de comer, jugar una partida con él al lado o mandarlo de expedición. Nunca baja.</p>
    <p class="lab" style="margin:8px 0 6px">Trucos</p><div class="chips">${TRICKS.map(([k,t],i)=>i<l?`<button class="chip" data-a="castrick" data-v="${k}">${t}</button>`:`<span class="chip lk" aria-disabled="true">${ico('lock','mut')} ${t} <small>· nivel ${i+1}</small></span>`).join('')}</div></div>`}

// ===== la historia de tu dragón =====
const HIST=[
 {t:'El huevo de la torre',ok:()=>casStage()>=1,how:'Cuando nazca',bg:'night',st:1,p:['Hace mucho tiempo, los dragones del tablero cuidaban las 64 casillas. Enseñaban a los peones a soñar con coronar y a los reyes a no quedarse solos.','Un día se marcharon todos. Solo quedó un huevo, escondido en lo alto de una torre vieja, esperando a alguien que jugara de verdad.','Lo encontraste tú. Con cada partida le diste calor, hasta que el huevo se abrió y salió {N}, que te miró como si te conociera de siempre.']},
 {t:'Primeras alas',ok:()=>casStage()>=2,how:'Cuando sea pequeño',bg:'meadow',st:2,p:['A {N} le han salido alas. Todavía no vuela, pero da saltos de casilla en casilla, como un caballo con prisa.','Por las noches sueña con una montaña altísima con un tablero de piedra en la cima.','—Allí está mi familia —te dice—. Llévame contigo por la Ruta y la encontraremos.']},
 {t:'El trozo de la Pradera',ok:()=>!!(rpg&&rpg.jefes[1]),how:'Conquista la Pradera (región 1)',bg:'meadow',p:['Después de vencer a Lucía, {N} encuentra entre la hierba un trozo de pergamino. Tiene dibujadas unas casillas y una flecha.','—¡Es parte de un mapa! —grita—. El Mapa de las 64 casillas. Mi abuela me lo contaba en el huevo.','En el borde se lee: «Cada pieza cuenta. Un peón que llega al final puede ser una dama».']},
 {t:'El susurro del Bosque',ok:()=>!!(rpg&&rpg.jefes[2]),how:'Conquista el Bosque (región 2)',bg:'forest',p:['En el Bosque de las Tácticas los árboles hablan bajito. Uno le dice a {N}: «Una horquilla ataca dos cosas a la vez; una clavada no deja moverse».','Tras vencer al jefe, entre las raíces aparece el segundo trozo del mapa.','{N} aprende que la astucia vale más que la fuerza. Y tú también.']},
 {t:'El eco del Desfiladero',ok:()=>!!(rpg&&rpg.jefes[3]),how:'Conquista el Desfiladero (región 3)',bg:'canyon',p:['En el Desfiladero del Cálculo hay que pensar varias jugadas por delante para no caer al vacío.','{N} vuela por primera vez de verdad, de un lado a otro del barranco, porque tú calculaste el camino.','El tercer trozo del mapa señala una fortaleza de muros altos.']},
 {t:'Los muros de la Fortaleza',ok:()=>!!(rpg&&rpg.jefes[4]),how:'Conquista la Fortaleza (región 4)',bg:'fortress',p:['En la Fortaleza de la Estrategia nadie gana con prisas: aquí cuentan los planes, los peones bien colocados y las casillas débiles.','Detrás del último muro está el último trozo. {N} los junta todos y el mapa se ilumina.','El camino a la Cumbre está abierto.']},
 {t:'En la Cumbre',ok:()=>!!(rpg&&rpg.jefes[5]),how:'Conquista la Cumbre (región 5)',bg:'summit',p:['En la cima hay un tablero de piedra enorme y, alrededor, las huellas de cientos de dragones. No hay nadie: se fueron por el mundo a enseñar ajedrez.','Pero dejaron un mensaje grabado: «Quien llegue hasta aquí con un amigo de verdad ya es uno de los nuestros».','{N} te mira. Ese amigo eres tú.']},
 {t:'Guardián del tablero',ok:()=>casStage()>=5,how:'Cuando sea un gran dragón',bg:'castle',st:5,p:['{N} ya es un gran dragón. Las 64 casillas vuelven a tener guardián.','Desde lo alto de tu castillo mira cada partida que juegas y se le escapa una chispa de orgullo.','Esta historia no acaba aquí: sigue cada vez que abres el tablero. Es la vuestra.']}];
const histSeen=()=>cas.hs||(cas.hs={});
const histNew=()=>HIST.map((h,i)=>i).filter(i=>HIST[i].ok()&&!histSeen()[i]);
const histNewN=()=>histNew().filter(i=>i>0);   // el primero se ve en el castillo: no hace falta otra ventana justo después de nacer
function histArt(h){const bgs={night:['#1d2b52','#3a4f86'],meadow:['#9fd3f2','#e8f5e0'],forest:['#a9d7c4','#dff0e4'],canyon:['#f3c58c','#f8e6cc'],fortress:['#b9c6d6','#e9eef3'],summit:['#7fb7e6','#eef6fb'],castle:['#ffd9a8','#fff4e2']}[h.bg]||['#9fd3f2','#eef6fb'];
  const id=artId();let x=`<svg class="hart" viewBox="0 0 300 130" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bgs[0]}"/><stop offset="1" stop-color="${bgs[1]}"/></linearGradient></defs><rect width="300" height="130" rx="12" fill="url(#${id})"/>`;
  if(h.bg==='night')x+=`${[[30,20],[70,40],[120,15],[250,30],[200,50],[280,12]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="1.3" fill="#fff"/>`).join('')}<circle cx="250" cy="34" r="12" fill="#f4f0d0"/><rect x="40" y="30" width="44" height="100" fill="#6d6a80"/><rect x="36" y="24" width="52" height="8" fill="#5d5a70"/><path d="M54 60a8 8 0 0 1 16 0v14H54z" fill="#ffd877"/>`;
  else if(h.bg==='forest')x+=`${[20,60,240,280].map((a,i)=>csTree(a,128,1.2-i%2*.25,'#5aa847','#3f7a2e')).join('')}<rect y="112" width="300" height="18" fill="#6aa64b"/>`;
  else if(h.bg==='canyon')x+=`<path d="M0 50L60 60 90 130H0z" fill="#c9844a"/><path d="M300 40L230 56 200 130H300z" fill="#b87339"/><path d="M90 130q55-30 110 0z" fill="#8a5a2e" opacity=".5"/>`;
  else if(h.bg==='fortress')x+=`<rect x="0" y="70" width="300" height="60" fill="#9aa6b4"/>${[0,40,80,120,160,200,240,280].map(a=>`<rect x="${a}" y="62" width="20" height="10" fill="#9aa6b4"/>`).join('')}<rect x="130" y="40" width="40" height="90" fill="#8592a2"/><rect y="118" width="300" height="12" fill="#7aa85a"/>`;
  else if(h.bg==='summit')x+=`<path d="M0 130L90 50 150 90 210 30 300 130z" fill="#a9bed0"/><path d="M210 30l-14 14 8-2 6 6 6-8 8 2z" fill="#fff"/><g transform="translate(120 96) skewX(-20)"><rect width="60" height="22" fill="#d6d0c4" stroke="#8a8478"/>${[0,1,2,3,4,5].map(i=>`<rect x="${i*10}" y="${i%2?11:0}" width="10" height="11" fill="#8a8478"/>`).join('')}</g>`;
  else if(h.bg==='castle')x+=`<rect x="130" y="40" width="40" height="90" fill="#e2d6bf" stroke="#8f7f63"/><path d="M126 42l24-28 24 28z" fill="#7d4b9c"/><rect y="118" width="300" height="12" fill="#79b257"/>`;
  else x+=`<path d="M0 100q80-26 160-10t140 0v40H0z" fill="#8fc46a"/>`;
  const st=h.st||casStage();x+=casDragon(76,true,false,{st:Math.max(1,Math.min(st,casStage()||1)),col:casCol()}).replace('<svg ','<svg x="196" y="46" ');
  return x+'</svg>'}
function histShow(i){const h=HIST[i];if(!h||!h.ok())return;histSeen()[i]=today();casSave();const nx=HIST[i+1],N=mainName();
  const body=h.p.map(t=>`<p class="ln">${t.replace(/\{N\}/g,N)}</p>`).join('');
  petDlg(`${histArt(h)}<h2 id="petT"><small class="hcap">Capítulo ${i+1}</small> ${h.t}</h2>${body}<div class="lact">${nx&&nx.ok()?`<button class="btn pri" data-pd="hist-${i+1}">Siguiente capítulo</button><button class="btn" data-pd="ok">Cerrar</button>`:`<button class="btn pri" data-pd="ok">Cerrar</button>${nx?`<p class="sub" style="width:100%;margin:6px 0 0">Siguiente capítulo: ${nx.how.toLowerCase()}.</p>`:''}`}</div>`)}
function histNotify(){const L=histNewN();if(!L.length||casAway())return false;const N=mainName(),first=L[0];
  if(cas.hn===L.join())return false;cas.hn=L.join();casSave();sfx('pet');
  petDlg(`<div class="hrow">${casDragon(60,true)}<h2 id="petT">${L.length>1?`${L.length} capítulos nuevos`:'Un capítulo nuevo'} de la historia de ${N}</h2></div><p class="ln">«${HIST[first].t}»${L.length>1?' y más':''}. ¿Lo leemos?</p>
    <div class="lact"><button class="btn pri" data-pd="hist-${first}">Leer ahora</button><button class="btn" data-pd="ok">Luego</button></div>`);return true}
function histSection(){if(!casStage())return'';const S=histSeen();
  return`<h3 class="lab">Su historia</h3><div class="topics">${HIST.map((h,i)=>{const ok=h.ok();return ok?`<button class="topic${S[i]?' hecho':''}" data-a="histcap" data-v="${i}"><span class="tick">${S[i]?'✓':i+1}</span><span class="tt">${h.t}<small>${S[i]?'Leído':'¡Nuevo! Tócalo para leerlo'}</small></span></button>`
    :`<div class="topic prox" aria-disabled="true"><span class="tick">${ico('lock','mut')}</span><span class="tt">Capítulo ${i+1}<small>${h.how}</small></span></div>`}).join('')}</div>`}

// ===== en orden, una cosa cada vez (la llama petSync) =====
// como mucho dos ventanas del dragón al abrir la app: lo demás (premios, la liga, capítulos) espera a la próxima vez
function engPending(){if(!engDlgOk()||(petDlg.n|0)>=2)return false;if(rkSync())return true;ligSync();const L=ligSt();if(L&&L.res){ligResShow();return true}return histNotify()}

// ===== decoraciones del castillo =====
// Para gastar monedas cuando ya has construido mucho: cada una aparece en la escena. Tocar una tuya la quita o la pone.
const DECO=[{id:'farol',n:'Farolas',d:'A los lados del camino.',c:120},{id:'estanque',n:'Estanque con patos',d:'En la esquina del jardín.',c:300},
  {id:'columpio',n:'Columpio',d:'Colgado del árbol, para tu dragón.',c:250,r:['jar',2,'Mejora el jardín al nivel 2']},{id:'estatua',n:'Estatua del caballo',d:'La pieza que salta, en piedra.',c:320,r:['wins',10,'Gana 10 partidas']},
  {id:'arco',n:'Arco de flores',d:'En la entrada del castillo.',c:280,r:['racha',7,'Consigue una racha de 7 días']},{id:'globo',n:'Globo',d:'Sobre el castillo, de colores.',c:400,r:['reg',1,'Conquista una región de la Ruta']},
  {id:'molino',n:'Molino',d:'En la colina, al fondo.',c:450,r:['topics',10,'Completa 10 temas de la Ruta']},{id:'tablero',n:'Tablero gigante',d:'En la hierba, para tus dragones.',c:600,r:['wins',25,'Gana 25 partidas']},
  {id:'arcoiris',n:'Arcoíris',d:'Siempre encima de tu castillo.',c:800,r:['racha',30,'Consigue una racha de 30 días']}];
const decos=()=>cas.dec&&typeof cas.dec==='object'?cas.dec:(cas.dec={});
function decoBuy(id){const D=DECO.find(d=>d.id===id);if(!D)return;const o=decos();
  if(o[id]){o[id]=o[id]===1?2:1;casSave();casUI.tip=o[id]===1?`${D.n}: otra vez en su sitio.`:`${D.n}: guardado. Tócalo para volver a ponerlo.`;casUI.tipT=Date.now();render();return}
  if(!casReqOk(D.r)){toast(`Para conseguirlo: ${casReqTxt(D.r).replace(/^./,m=>m.toLowerCase())}.`);return}
  if(cas.m<D.c){toast(`Te faltan ${D.c-cas.m} monedas.`);return}
  cas.m-=D.c;o[id]=1;casSave();sfx('end');casUI.tip=`¡${D.n} nuevo! Míralo en tu castillo.`;casUI.tipT=Date.now();render()}
function decoSection(){const o=decos(),n=DECO.filter(d=>o[d.id]).length;
  return`<h3 class="lab" style="margin-top:14px">Decoraciones <small>${n} de ${DECO.length}</small></h3><p class="sub" style="margin:-2px 0 8px">Cosas para tu castillo. Tocar una que ya tienes la quita o la vuelve a poner.</p>
    <div class="decg">${DECO.map(D=>{const own=o[D.id],lk=!own&&!casReqOk(D.r);return`<button class="decc${own?' own':''}${own===2?' off':''}${lk?' lk':''}" data-a="decbuy" data-v="${D.id}"${!own&&(lk||cas.m<D.c)?' aria-disabled="true"':''}${own?` aria-pressed="${own===1}"`:''}>
      ${decoPrev(D.id)}<b>${D.n}</b><small>${own?(own===1?'En tu castillo ✓':'Guardado'):lk?`${ico('lock','mut')} ${casReqTxt(D.r)}`:D.d}</small>${own?'':`<span class="merc"><span class="coin" aria-hidden="true"></span>${D.c}</span>`}</button>`}).join('')}</div>`}
