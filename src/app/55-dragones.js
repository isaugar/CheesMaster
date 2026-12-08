// ---------- el carácter de tu dragón: cómo habla ----------
// valiente (con energía), sabio (con calma y consejos) o bromista (con humor). {un} «un caballo»/«una torre»,
// {mi} «mi caballo», {su} «su caballo» (con mayúscula: {Un}, {Mi}, {Su}); {n} un número.
const PET_CH=[['valiente','Valiente','con energía'],['sabio','Sabio','con calma y consejos'],['bromista','Bromista','con humor']];
const PET_TXT={
 valiente:{start:['¡A por ellos!','¡Vamos allá! Esta la ganamos.','¡A jugar! Estoy contigo.','¡En guardia! Hoy toca ganar.','¡Que se prepare la máquina!'],
  win:['¡Victoria! ¡Somos imparables!','¡Hemos ganado! ¡Qué batalla!','¡Toma ya! ¡Ganamos!','¡Lo sabía! ¡Eres un campeón!','¡Ganada con todo! ¡Así se juega!'],
  lose:['¡La próxima es nuestra!','Hemos perdido una batalla, no la guerra.','¡Ánimo! Mira tus fallos y volvemos más fuertes.','¡Esto no se queda así! ¡Otra!','Hoy no ha salido. ¡Mañana atacamos más fuerte!'],
  draw:['Tablas: nadie ha podido con nadie.','¡Bien defendido! Tablas.','¡Empate! La próxima la rompemos.'],
  blunder:['¡Uf! Esa nos ha costado cara.','Ay… ahí nos han pillado. ¡Concéntrate!','Hmm, mal paso. ¡A recuperarnos!'],
  lost:['¡Ay, {mi}!','¡Nos han quitado {un}! ¡Venganza!','¡Grr! Se ha llevado {mi}.','¡Se han atrevido con {mi}!','¡Me las pagarán por {mi}!'],
  cap:['¡Ñam! {Un} menos para ellos.','¡Toma! Nos llevamos {su}.','¡Bien! {Un} para la colección.','¡Zas! {Su} ya es nuestro.','¡Al ataque! {Un} fuera.'],
  castle:['¡Bien enrocado! Tu rey está a salvo.','¡Al castillo! Tu rey ya está protegido.','¡Rey protegido! ¡Ahora, al ataque!'],
  promo:['¡Coronación! ¡Qué poder!','¡Una dama nueva! ¡A por todas!'],check:['¡Jaque!','¡Jaque! ¡Que tiemble su rey!','¡Jaque! ¡No le dejes respirar!','¡Jaque! ¡Sigue apretando!'],
  puzOk:['¡Bien visto!','¡Eso es! ¡Rápido como el rayo!','¡Toma ya!','¡Directo al blanco!','¡Imparable!'],puzSlow:['Resuelto. A la próxima, a la primera.','¡Lo has sacado! La próxima, sin dudar.'],
  puzStreak:['¡{n} seguidos! ¡Somos imparables!','¡{n} seguidos! ¡Qué racha llevamos!'],puzHint:['Con pista también vale. La próxima, sin ella.','Con pista, pero lo has sacado. ¡Bien!'],
  puzShown:['Mírala bien: la próxima la vemos a la primera.','Esta era difícil. Fíjate en la primera jugada: es la clave.'],
  puzFail:['Casi… mira otra vez qué amenaza el rival.','¡Esa no! Busca jaques, capturas y amenazas.','No pasa nada: vuelve a mirarlo con calma.','¡No te rindas! Mira qué piezas están sin defender.','¡Otra vez! Esta vez, a por el rey.'],
  exOk:['¡Eso es!','¡Muy bien!','¡Así se hace!','¡Perfecto!','¡Bravo, campeón!'],exBad:['No te preocupes: con la flecha lo ves. Seguimos.','¡Arriba! Un fallo no nos para.'],
  plan:'esto es lo que más te ayudará hoy. ¡Vamos!',tip:'¡Escucha! '},
 sabio:{start:['Respira, mira el tablero y piensa cada jugada.','Empecemos con calma: primero, el centro.','Buena suerte. Piensa antes de mover.','Desarrolla tus piezas y cuida a tu rey.','Antes de cada jugada, mira qué hace el rival.'],
  win:['Bien jugado. La paciencia tiene premio.','Victoria merecida: has jugado con cabeza.','Has ganado. Repasa la partida: siempre se aprende algo.','Has jugado con calma y con plan. Así se gana.','Buena partida. Recuerda lo que funcionó.'],
  lose:['Perder enseña más que ganar. Miremos los fallos.','Una derrota es una lección. Revísala con calma.','Hoy no, pero cada partida te hace más fuerte.','Los grandes maestros también perdieron mucho al empezar.','Mira el momento en que cambió la partida: ahí está la lección.'],
  draw:['Tablas: un resultado justo.','Tablas. Ninguno encontró el camino a la victoria.','Tablas: a veces, defender bien es todo un mérito.'],
  blunder:['Esa jugada nos ha debilitado. Piensa en qué ha cambiado.','Hmm… antes de mover, pregúntate qué amenaza el rival.','De ese error se aprende. Sigamos con cuidado.'],
  lost:['Hemos perdido {un}. ¿Estaba defendido?','Adiós, {mi}. Cuida las piezas que quedan.','{Mi} se ha ido. Mira por qué.','{Un} perdido. Pregúntate si podías haberlo defendido.','Perder {un} no es el final: piensa en la siguiente jugada.'],
  cap:['Buena captura: {un} menos.','Bien: {su} era valioso.','{Un} ganado. Ahora, a no regalar nada.','{Un} ganado. Comprueba que no te devuelvan el golpe.','Captura limpia: {su} se va.'],
  castle:['Buen enroque: la seguridad del rey es lo primero.','Rey a salvo. Ahora, a desarrollar las piezas.','Enrocar a tiempo es de buenos jugadores.'],
  promo:['Coronación: el peón ha cumplido su viaje.','Un peón que llega al final vale una dama. Recuérdalo.'],check:['Jaque. ¿Qué puede hacer su rey?','Jaque. Bien, pero piensa en el plan.','Jaque. Un jaque sin plan a veces no ayuda: piensa el siguiente paso.','Jaque. ¿Puedes mejorar otra pieza a la vez?'],
  puzOk:['Bien visto: ese es el camino.','Correcto. Has visto la idea.','Exacto. Ese patrón te servirá en tus partidas.','Bien pensado. Ese es el patrón.','Correcto. Así se calcula.'],puzSlow:['Lo has encontrado. La próxima, a la primera.','Bien: lo has encontrado pensando. Eso cuenta.'],
  puzStreak:['{n} seguidos. Tu visión mejora.','{n} seguidos: así se entrena.'],puzHint:['La pista ayuda a aprender. La próxima, inténtalo sin ella.','Usar la pista es aprender. La próxima vez, recuérdala.'],
  puzShown:['Estudia la solución: la primera jugada es la clave.','Mira por qué funciona: la próxima vez la reconocerás.'],
  puzFail:['No es esa. Mira jaques, capturas y amenazas, en ese orden.','Piensa qué quiere hacer el rival.','Tómate tu tiempo: la buena está ahí.','Busca primero las jugadas forzadas: jaques y capturas.','Mira todas las piezas del rival, no solo las cercanas.'],
  exOk:['Correcto.','Muy bien pensado.','Exacto.','Bien razonado.','Así es.'],exBad:['Mira la flecha y entiende por qué. Eso es aprender.','Equivocarse es parte de aprender. Mira la idea.'],
  plan:'esto es lo que más te ayudará hoy.',tip:'Un consejo: '},
 bromista:{start:['¡A jugar! He traído palomitas.','¡Vamos! Prometo no comerme tus piezas… mucho.','¡Que empiece el espectáculo!','¡Atención! El dragón más gracioso del tablero entra en juego.','¡Que la máquina se ponga el casco!'],
  win:['¡Ganamos! ¡Esto hay que celebrarlo con tarta!','¡Victoria! Voy a hacer el baile del dragón.','¡Hemos ganado! La máquina está llorando aceite.','¡Ganamos! La máquina quiere hablar con su abogado.','¡Victoria! Hoy ceno doble.'],
  lose:['Bueno… la máquina ha tenido suerte. ¿Revancha?','¡Ay! Mañana la máquina no sabrá ni por dónde le vienen.','Perder también es de campeones… de vez en cuando.','He perdido… digo, hemos perdido… digo, ¡revancha!','La máquina ha hecho trampas. Seguro. Bueno, quizá no.'],
  draw:['Tablas: empate técnico de dragones.','Tablas. Nadie gana, nadie llora.','Tablas. Como cuando dos dragones se miran fijamente.'],
  blunder:['Uy, uy, uy… esa jugada no me la esperaba ni yo.','¡Ups! Creo que el tablero se ha movido solo.','Esa ha dolido. Me tapo los ojos con las alas.'],
  lost:['¡Nooo, {mi}! ¡Era mi favorito!','¡Se ha llevado {mi}! ¡Ladrón!','Adiós, {mi}… te echaré de menos.','¡Eh! ¡Devuélveme {mi}!','{Mi} se ha ido de vacaciones sin avisar.'],
  cap:['¡Ñam, ñam! {Un} riquísimo.','¡Para mi colección! {Un}.','¡Toma! Eso le pasa por dejarse {su}.','¡Crunch! {Un} con patatas.','¡Ja! {Su} estaba despistado.'],
  castle:['¡Rey a su castillo! Como yo cuando llueve.','¡Enroque! El rey se esconde en su torre.','¡Enroque! El rey se ha ido a echar la siesta.'],
  promo:['¡Peón a dama! Igual que yo, de huevo a dragón.','¡Coronación! Ese peón ya no me saluda.'],check:['¡Jaque! ¡Corre, rey, corre!','¡Jaque! Ese rey está sudando.','¡Jaque! El rey está buscando la salida de emergencia.','¡Jaque! Se oye llorar a un rey.'],
  puzOk:['¡Bien visto! ¿Tienes ojos de dragón?','¡Eso es! ¡Ni yo lo habría visto!','¡Toma ya! Me quito el sombrero.','¡Bien! ¿Me enseñas el truco?','¡Eso es! Voy a llamarte maestro.'],puzSlow:['¡Resuelto! A la segunda también cuenta… casi.','¡Resuelto! Con calma, como las tortugas ninja.'],
  puzStreak:['¡{n} seguidos! ¿Seguro que no eres un dragón?','¡{n} seguidos! Me estás dejando sin palabras.'],puzHint:['Con pista vale, pero no se lo digo a nadie.','Con pista… nuestro secreto.'],
  puzShown:['La solución era esa. Yo tampoco la había visto, tranquilo.','¡Era esa! La próxima te la sabes de memoria.'],
  puzFail:['Uy, esa no. ¡Prueba otra!','Casi… le has dado al de al lado.','Esa no era. ¡Pero me encanta tu valor!','Esa no… ¿probamos con los ojos abiertos?','¡Uy! El dragón dice: inténtalo otra vez.'],
  exOk:['¡Eso es!','¡Genial!','¡Bravo!','¡Toma ya!','¡Fenomenal!'],exBad:['No pasa nada: yo también me equivoco… a veces… mucho.','¡Error! Pero un error con estilo.'],
  plan:'si haces esto hoy, te invito a tarta.',tip:'Psst… '}};
const petChMain=()=>PET_TXT[cas.pet.ch]?cas.pet.ch:'valiente';
// quién te acompaña (en la cabecera, junto al tablero, en los desafíos…): tu primer dragón o uno de tu colección
const petComp=()=>{const id=cas.comp;return id&&cas.drs&&cas.drs[id]?DRS.find(d=>d.id===id)||null:null};
const petLook=()=>{const C=petComp();return C?{st:3,col:C.col,dec:C.dec}:undefined};
const petAway=()=>casAway()&&!petComp();
const petCh=()=>{const C=petComp();return C?C.ch:petChMain()};
// una frase del carácter de tu dragón; k: para que no cambie mientras no cambia lo que pasa (render pinta muchas veces)
function petT(ctx,v,k,ch){const B=PET_TXT[ch||petCh()][ctx];if(!B)return'';if(typeof B==='string')return B;
  let t=k==null?B[Math.floor(Math.random()*B.length)]:B[Math.abs(k|0)%B.length];v=v||{};
  const P=v.p?PET_PN[v.p]:'',f=v.p==='r'||v.p==='q',U=s=>s.charAt(0).toUpperCase()+s.slice(1);
  return t.replace(/\{(un|mi|su|n)\}/gi,(m,w)=>{const x=w.toLowerCase(),r=x==='n'?String(v.n):x==='un'?(f?'una ':'un ')+P:(x==='mi'?'mi ':'su ')+P;return w[0]===w[0].toUpperCase()&&x!=='n'?U(r):r})}
// ---------- tu colección de dragones (huevos raros) ----------
// Cada especie sale de un sitio (un tesoro de la Ruta, logros o una expedición). El huevo se incuba con la experiencia
// que ganas (150 XP) y el dragón nace y vive en tu castillo. Tu compañero sigue siendo el primero.
const DRS=[{id:'bosque',n:'Dragón del bosque',nm:'Musgo',col:'#3f7d3a',dec:'leaf',ch:'sabio',how:'el tesoro del Bosque (región 2) o una expedición'},
  {id:'roca',n:'Dragón de roca',nm:'Pedrusco',col:'#a07850',dec:'rock',ch:'valiente',how:'el tesoro del Desfiladero (región 3) o una expedición'},
  {id:'hielo',n:'Dragón de hielo',nm:'Escarcha',col:'#7fc0e8',dec:'ice',ch:'sabio',how:'el tesoro de la Fortaleza (región 4) o una expedición'},
  {id:'fuego',n:'Dragón de fuego',nm:'Brasa',col:'#d9542f',dec:'flame',ch:'valiente',how:'conseguir 10 logros o una expedición'},
  {id:'tormenta',n:'Dragón de tormenta',nm:'Trueno',col:'#7a5cc9',dec:'bolt',ch:'bromista',how:'conseguir 25 logros o una expedición'},
  {id:'dorado',n:'Dragón dorado',nm:'Oro',col:'#e0ad2c',dec:'shine',ch:'sabio',leg:1,how:'conquistar la Cumbre (región 5)'}];
const EGG_XP=150,DR_REG={2:'bosque',3:'roca',4:'hielo',5:'dorado'};
const casEggs=()=>cas.eggs||(cas.eggs={}),casDrs=()=>cas.drs||(cas.drs={});
const casDrHas=id=>!!(casEggs()[id]||casDrs()[id]);
function casEggGive(id,quiet){if(casDrHas(id))return false;const D=DRS.find(d=>d.id===id);if(!D)return false;casEggs()[id]={d:today(),xp0:rpg?rpg.xp:0};casSave();
  if(!quiet)toastQ(`¡Un huevo de ${D.n.toLowerCase()}! Se incuba en la colección de tu castillo con lo que juegas y aprendes.`);return true}
const casEggPct=id=>{const e=casEggs()[id];return e?Math.max(0,Math.min(1,((rpg?rpg.xp:0)-e.xp0)/EGG_XP)):0};
// de dónde salen los huevos (también para quien ya lo había conseguido antes de esta versión) y cuándo nacen
function casEggSync(){if(!rpg)return;let got=0;
  for(const n in DR_REG)if(rpg.jefes[n]&&casEggGive(DR_REG[n],true))got++;
  const L=Object.keys(logP||{}).length;if(L>=10&&casEggGive('fuego',true))got++;if(L>=25&&casEggGive('tormenta',true))got++;
  if(got)toastQ(got===1?'¡Tienes un huevo raro! Míralo en la colección de tu castillo.':`¡Tienes ${got} huevos raros! Míralos en la colección de tu castillo.`);
  for(const id in casEggs())if(casEggPct(id)>=1){delete cas.eggs[id];casDrs()[id]={d:today()};casSave();cas.celD=id}}
function casDrCelShow(id){const D=DRS.find(d=>d.id===id);cas.celD='';casSave();if(!D)return;sfx('hatch');
  petDlg(`<div class="hatch born">${casDragon(110,true,true,{st:3,col:D.col,dec:D.dec})}</div><h2 id="petT">¡Ha nacido ${D.nm}!</h2><p class="ln">Es un <b>${D.n.toLowerCase()}</b>, ${petChTxt(D.ch)}, y ya vive en tu castillo, con ${mainName()}. Si quieres, puede acompañarte en las partidas.</p><div class="lact"><button class="btn pri" data-pd="comp-${D.id}">Que me acompañe</button><button class="btn" data-pd="ok">¡Hola, ${D.nm}!</button></div>`)}
function casDrSection(){const E=casEggs(),H=casDrs(),n=Object.keys(H).length;
  const C=petComp(),mini=o=>casDragon(22,false,true,o).replace('class="dragon','class="dragon dmini');
  const who=n?`<p class="lab" style="margin:4px 0 6px">Te acompaña en las partidas</p><div class="chips" role="group" aria-label="Quién te acompaña">${[['',mainName()+(casAway()?' · explorando':''),undefined],...DRS.filter(D=>H[D.id]).map(D=>[D.id,D.nm,{st:3,col:D.col,dec:D.dec}])].map(([id,nm,o])=>{const on=(C?C.id:'')===id;return`<button class="chip pchip${on?' on':''}" data-a="cascomp" data-v="${id}" aria-pressed="${on}">${mini(o)}${nm}</button>`}).join('')}</div>`:'';
  return`<h3 class="lab">Tu colección de dragones <small>${n} de ${DRS.length}</small></h3>${who}<div class="drgrid">${DRS.map(D=>{
    if(H[D.id])return`<div class="drc on${C&&C.id===D.id?' comp':''}">${casDragon(54,false,true,{st:3,col:D.col,dec:D.dec})}<b>${D.nm}</b><small>${D.n} · ${PET_CH.find(c=>c[0]===D.ch)[1].toLowerCase()}</small>${C&&C.id===D.id?'<small class="drw">Te acompaña</small>':''}</div>`;
    if(E[D.id]){const p=casEggPct(D.id);return`<div class="drc egg">${casDragon(44,false,true,{st:0,col:D.col})}<b>Huevo</b><small>${D.n}</small><div class="xpb sm" role="progressbar" aria-label="Incubación" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p*100)}"><i style="width:${Math.round(p*100)}%"></i></div></div>`}
    return`<div class="drc no"><span class="drsil" aria-hidden="true">${casDragon(46,false,true,{st:D.leg?5:3,col:'#888888'})}</span><b>${D.leg?'Legendario':'¿?'}</b><small>Con ${D.how}</small></div>`}).join('')}</div>
    <p class="sub" style="margin-top:6px">Los huevos se incuban con la experiencia que ganas (${EGG_XP} XP) y nacen solos.</p>`}
// los de tu colección, paseando por el jardín del castillo
function casDrScene(){const P=[[205,214],[128,215],[96,212],[72,216],[150,218],[184,219]];let x='',i=0;
  for(const D of DRS){if(!casDrs()[D.id])continue;const [px,py]=P[i++%P.length];x+=casDragon(30,false,true,{st:3,col:D.col,dec:D.dec}).replace('<svg ',`<svg x="${px-19}" y="${py-30}" `)}
  return x}
// ---------- expediciones ----------
// Lo mandas a explorar 1, 4 u 8 horas; al volver trae monedas, crecimiento y, a veces, un regalo o un huevo raro.
// Si lo llamas antes, vuelve sin nada. Mientras está fuera, no reacciona en las partidas.
const EXP=[{h:1,m:[15,30],g:[3,6],gift:.1,egg:.03},{h:4,m:[50,90],g:[10,18],gift:.25,egg:.08},{h:8,m:[100,160],g:[20,35],gift:.4,egg:.15}];
const EXP_LUG=['el Bosque de las Tácticas','las cuevas del Desfiladero','las nubes de la Cumbre','la orilla del lago','las ruinas de la vieja torre','el valle de los peones',
  'la playa de las 64 conchas','el mercado de las piezas perdidas','el faro del norte','la biblioteca abandonada','el lago helado','las colinas de los caballos',
  'la isla de las torres','el jardín de los alfiles','las minas de cristal','el puente de los reyes','el volcán dormido','la aldea de los peones'];
const casAway=()=>!!(cas.exp&&cas.exp.back),casBackOk=()=>casAway()&&Date.now()>=cas.exp.back;
const rndI=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function casHora(t){const d=new Date(t),h=d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});return new Date().toDateString()===d.toDateString()?`a las ${h}`:`mañana a las ${h}`}
function casExpGo(h){const E=EXP.find(x=>x.h===h);if(!E||!casStage()||casAway())return;bondAdd('explora');
  cas.exp={h,t0:Date.now(),back:Date.now()+h*3600e3,lug:EXP_LUG[rndI(0,EXP_LUG.length-1)]};casSave();sfx('pet');casUI.tip='';render()}
function casExpCall(){if(!casAway())return;if(casBackOk()){casExpBack();return}cas.exp=null;casSave();toast(`${cas.pet.n||'Tu dragón'} ha vuelto antes de tiempo, sin traer nada.`);render()}
function casExpBack(){const E=EXP.find(x=>x.h===cas.exp.h)||EXP[0],lug=cas.exp.lug;cas.exp=null;
  const m=rndI(...E.m),g=rndI(...E.g),s0=casStage();cas.m+=m;cas.tot+=m;const add=casGrow(g),s1=casStage();
  let gift=null,egg=null;
  if(Math.random()<E.gift){const L=CAS_SH.filter(x=>!x.tr&&!x.mer&&!x.rk&&!cas.own[x.id]&&x.c>0&&x.c<=70&&casReqOk(x.r));if(L.length){gift=L[rndI(0,L.length-1)];cas.own[gift.id]=1}}
  if(Math.random()<E.egg){const L=DRS.filter(d=>!d.leg&&!casDrHas(d.id));if(L.length){egg=L[rndI(0,L.length-1)];casEggGive(egg.id,true)}}
  casSave();sfx('hatch');
  const li=[`<li><span class="coin" aria-hidden="true"></span> ${m} monedas</li>`,`<li>${ico('apple')} Comida: ${add?`+${add} de crecimiento`:`+${g} de crecimiento, guardado hasta que tenga un nido más grande`}</li>`];
  if(gift)li.push(`<li>${ico('gift')} Un regalo: ${gift.n.toLowerCase()}</li>`);if(egg)li.push(`<li>${ico('egg')} ¡Un huevo de ${egg.n.toLowerCase()}!</li>`);
  petDlg(`<div class="hatch born">${casDragon(100,true)}</div><h2 id="petT">¡${mainName()} ha vuelto!</h2><p class="ln">Ha explorado ${lug} y trae:</p><ul class="explist">${li.join('')}</ul>
    <div class="lact"><button class="btn pri" data-pd="ok">¡Gracias!</button><button class="btn" data-pd="cas-drag">Ver el castillo</button></div>`);
  if(s1>s0)casCelebrate(s1)}
function casExpSection(){const N=mainName();if(!casStage())return'';
  if(casAway()){const left=Math.max(0,cas.exp.back-Date.now()),hh=Math.floor(left/3600e3),mm=Math.ceil(left%3600e3/60e3);
    return`<h3 class="lab">Expedición</h3><div class="expbox"><p class="ln">${N} está explorando ${cas.exp.lug}. Vuelve <b>${casHora(cas.exp.back)}</b> (${hh?`${hh} h `:''}${mm} min).</p><div class="lact"><button class="btn" data-a="casexpx">Llamarlo ya (vuelve sin nada)</button></div></div>`}
  return`<h3 class="lab">Expedición</h3><div class="expbox"><p class="sub">Manda a ${N} a explorar. Vuelve con monedas, comida y, a veces, un regalo o un huevo raro. Cuanto más tiempo, más trae.</p><div class="chips">${EXP.map(E=>`<button class="chip" data-a="casexp" data-v="${E.h}">${E.h===1?'1 hora':E.h+' horas'}</button>`).join('')}</div></div>`}
// ---------- sala de trofeos ----------
function casTrofSection(){const l=casLv('trof');
  if(!l)return`<h3 class="lab">Sala de trofeos</h3><p class="sub">Constrúyela en «Construir» y aquí verás las regiones que conquistas y tus logros.</p>`;
  let x=`<h3 class="lab">Sala de trofeos</h3><p class="lab" style="margin-top:4px">Regiones</p><div class="trreg">${REG.map(J=>{const w=rpg&&rpg.jefes[J.n];return`<span class="trb${w?' on':''}" title="${escH(J.nm)}${w?': conquistada el '+fmtD(w):': sin conquistar'}">${ico('flag',w?'':'mut')} ${J.c}<span class="vh">${w?', conquistada':', sin conquistar'}</span></span>`}).join('')}</div>`;
  {const L=ligSt();if(L&&L.n)x+=`<p class="lab" style="margin-top:10px">Liga de la semana</p><p class="sub trlig">${ico('trophy')} Mejor división: <b style="color:${LIG_DIV[L.best].c}">${LIG_DIV[L.best].n}</b> · ${L.top} ${L.top===1?'vez':'veces'} primero · ${L.n} ${L.n===1?'semana':'semanas'}</p>`}
  const got=logP||{};
  if(l>=2){const C={};for(const L of LOGROS){const c=C[L[1]]||(C[L[1]]={n:0,t:0});c.t++;if(got[L[0]])c.n++}
    x+=`<p class="lab" style="margin-top:10px">Medallas</p><div class="trmed">${Object.entries(C).map(([k,c])=>`<span class="trm" title="${c.n} de ${c.t}">${ico('med-'+(c.n>=c.t?'g':c.n*2>=c.t?'s':c.n?'b':'n'))}${k}<small>${c.n}/${c.t}</small></span>`).join('')}</div>`}
  const R=LOGROS.filter(L=>got[L[0]]).sort((a,b)=>String(got[b[0]]).localeCompare(String(got[a[0]]))),k=l>=3?R.length:l>=2?6:3;
  x+=`<p class="lab" style="margin-top:10px">${l>=3?'Todos tus logros':'Tus últimos logros'}</p>${R.length?`<div class="trlog">${R.slice(0,k).map(L=>`<span class="trl">${ico('trophy')}<b>${L[2]}</b><small>${fmtD(got[L[0]])}</small></span>`).join('')}</div>`:'<p class="sub">Aún no tienes logros: llegarán al jugar y aprender.</p>'}`;
  return x}
// elegir quién te acompaña
const petChTxt=c=>{const x=PET_CH.find(k=>k[0]===c);return x?x[1].toLowerCase():''};
function casCompSet(id){id=id&&casDrs()[id]?id:'';if((cas.comp||'')===id)return;cas.comp=id;casSave();petUI.said='';sfx('pet');
  const C=petComp();toast(C?`${C.nm} te acompaña ahora en las partidas.`:casAway()?`${mainName()} está explorando: te acompañará cuando vuelva.`:`${mainName()} vuelve a acompañarte.`);render()}
