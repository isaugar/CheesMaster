// ---------- logros ----------
const LOG_CAT={Partidas:'pawn',Rivales:'swords',Elo:'chart',Desafíos:'puzzle',Aprender:'book',Finales:'crown',Maestros:'cap',Constancia:'flame'};
const own=g=>!g.src&&!g.from,anyG=f=>games.some(g=>own(g)&&f(g))?1:0,eloOk=()=>coach.elo!=null&&coach.n>=5?coach.elo:0;
const repN=dom=>Object.entries(repProg).filter(([k,v])=>k[0]!=='_'&&v&&(!dom||v.box>SRI.length)).length;
const finS=f=>(finP[f.id]||{}).s||0;
// [id, categoría, título, descripción, progreso actual, meta]
const LOGROS=[
  ['p1','Partidas','Primera partida','Termina una partida contra la máquina.',()=>coach.w+coach.d+coach.l,1],
  ['w1','Partidas','Primera victoria','Gana una partida a la máquina.',()=>coach.w,1],
  ['w10','Partidas','Diez victorias','Gana 10 partidas a la máquina.',()=>coach.w,10],
  ['w50','Partidas','Cincuenta victorias','Gana 50 partidas a la máquina.',()=>coach.w,50],
  ['mate','Partidas','Jaque mate','Gana una partida dando jaque mate.',()=>anyG(g=>g.res==='w'&&/mate/i.test(g.why||'')),1],
  ['negras','Partidas','Con las negras','Gana una partida jugando con negras.',()=>anyG(g=>g.res==='w'&&g.pc==='b'),1],
  ['reloj','Partidas','Contra el reloj','Gana una partida con reloj.',()=>anyG(g=>g.res==='w'&&g.tc),1],
  ['sf','Partidas','A por Stockfish','Gana a Stockfish (de 1320 Elo en adelante).',()=>anyG(g=>g.res==='w'&&g.opp>=1320),1],
  ['sf2000','Partidas','Cazador de máquinas','Gana a Stockfish de 2000 Elo o más.',()=>anyG(g=>g.res==='w'&&g.opp>=2000),1],
  ['catador','Partidas','Catador','Termina una partida en modo Catador.',()=>anyG(g=>g.qm),1],
  ['acc90','Partidas','Precisión de maestro','Un 90 % de precisión en una partida analizada de 20 jugadas o más.',()=>games.some(g=>g.an&&g.an.done&&g.moves.length>=40&&g.an.acc[0]>=90)?1:0,1],
  ['limpia','Partidas','Partida limpia','Una partida analizada de 20 jugadas o más sin errores tuyos.',()=>games.some(g=>g.an&&g.an.done&&g.moves.length>=40&&!g.an.cls.some(c=>c.side===g.pc&&(c.c==='error'||c.c==='grave')))?1:0,1],
  ['var1','Partidas','Otras reglas','Gana una partida de una variante: 960, Colina, 3 jaques o Niebla.',()=>Object.values(varRec).reduce((a,x)=>a+((x&&x.w)||0),0),1],
  ['imp','Partidas','De visita','Importa una partida de Lichess, Chess.com o PGN.',()=>games.some(g=>g.src)?1:0,1],
  ['riv1','Rivales','Primer rival','Gana a un rival de la liga.',()=>rivBeatN(),1],
  ['riv5','Rivales','Media liga','Gana a 5 rivales de la liga.',()=>rivBeatN(),5],
  ['rivc','Rivales','Sin ayudas','Gana a un rival sin pistas ni deshacer.',()=>RIV.some(R=>rivRec(R).c>0)?1:0,1],
  ['lig1','Constancia','Sube de división','Queda entre los 3 primeros de la liga de la semana y sube de división.',()=>rpg&&rpg.lg?rpg.lg.ups|0:0,1],
  ['lig2','Constancia','Campeón de la semana','Queda primero en la liga de la semana.',()=>rpg&&rpg.lg?rpg.lg.top|0:0,1],
  ['ses1','Constancia','Sesión completa','Termina una sesión de 10 minutos.',()=>sesRec.n||0,1],
  ['nv10','Constancia','Nivel 10','Llega al nivel 10 del modo aventura.',()=>rpg?rpgLv().lv:0,10],
  ['nv25','Constancia','Nivel 25','Llega al nivel 25 del modo aventura.',()=>rpg?rpgLv().lv:0,25],
  ['jefe1','Aprender','Primera región conquistada','Vence al jefe de una región de la Ruta.',()=>rpg?Object.keys(rpg.jefes).length:0,1],
  ['jefe5','Aprender','Las cinco regiones','Conquista todas las regiones de la Ruta.',()=>rpg?Object.keys(rpg.jefes).length:0,5],
  ['meta1','Elo','Meta cumplida','Alcanza la meta de Elo que te pusiste.',()=>meta&&meta.ok?1:0,1],
  ['trp8','Aprender','Cazatrampas','Domina las ocho trampas de apertura: ponlas y no caigas en ellas.',()=>TRP.filter(t=>(trpP[t.id]||{}).p&&(trpP[t.id]||{}).n).length,8],
  ['maz1','Desafíos','La torre conquistada','Supera los diez pisos de la Mazmorra.',()=>mazRec.wins,1],
  ['gri12','Desafíos','Grimorio completo','Descubre las doce cartas del Grimorio de tácticas.',()=>{const D=griData();return GRI.filter(c=>D[c.id].lv).length},12],
  ['est8','Aprender','Estudios clásicos','Resuelve todos los estudios clásicos.',()=>EST.filter(x=>estP[x.id]).length,8],
  ['sop1','Partidas','Segunda oportunidad','Gana una partida que se te había escapado, desde el momento del error.',()=>Object.keys(sopP).length,1],
  ['casa1','Partidas','Torneo en casa','Termina un torneo en casa con familia o amigos.',()=>casaH.length,1],
  ['ses10','Constancia','Diez sesiones','Termina 10 sesiones de 10 minutos.',()=>sesRec.n||0,10],
  ['estr6','Aprender','Conoces los peones','Juega las seis estructuras de peones.',()=>ESTR.filter(E=>estrB[E.id]).length,6],
  ['val16','Desafíos','Ojo de analista','Consigue 16 de 20 puntos en «Adivina la valoración».',()=>valRec.best||0,16],
  ['cmb20','Desafíos','Ojo clínico','Consigue 20 aciertos en «¿Cuál es mejor?».',()=>cmbRec.best||0,20],
  ['hist1','Desafíos','Historia alternativa','Salva o gana una partida famosa en «Reescribe la historia».',()=>Object.values(histB).filter(r=>r!=='l').length,1],
  ['tour1','Rivales','Primer torneo','Termina un torneo de rivales.',()=>tourH.length,1],
  ['tourw','Rivales','Campeón','Gana un torneo de rivales.',()=>tourH.some(h=>h.place===1)?1:0,1],
  ['riv10','Rivales','Campeón de la liga',`Gana a los ${RIV.length} rivales de la liga.`,()=>rivBeatN(),10],
  ...[1000,1200,1500,1800,2000].map(e=>['elo'+e,'Elo',`Elo ${e}`,`Llega a ${e} de Elo en partidas (después de 5 partidas que cuenten).`,eloOk,e]),
  ['z1','Desafíos','Primer desafío','Resuelve un desafío.',()=>pst.ok,1],
  ['z50','Desafíos','50 desafíos','Resuelve 50 desafíos.',()=>pst.ok,50],
  ['z200','Desafíos','200 desafíos','Resuelve 200 desafíos.',()=>pst.ok,200],
  ['zr5','Desafíos','Racha de 5','Resuelve 5 desafíos seguidos sin fallar.',()=>pst.best,5],
  ['zr15','Desafíos','Racha de 15','Resuelve 15 desafíos seguidos sin fallar.',()=>pst.best,15],
  ['ze1500','Desafíos','Problemas: 1500','Llega a 1500 de Elo de problemas (tras 10 desafíos).',()=>pst.n>=10?pst.r:0,1500],
  ['ze1800','Desafíos','Problemas: 1800','Llega a 1800 de Elo de problemas.',()=>pst.n>=10?pst.r:0,1800],
  ['dia','Desafíos','Desafío del día','Haz el desafío del día.',()=>pst.day?1:0,1],
  ['rush10','Desafíos','Contrarreloj: 10','Resuelve 10 en una contrarreloj.',()=>rushRec.best,10],
  ['rush20','Desafíos','Contrarreloj: 20','Resuelve 20 en una contrarreloj.',()=>rushRec.best,20],
  ['vis1','Desafíos','Visión de juego','Termina una serie de desafíos a ciegas.',()=>visRec.n||0,1],
  ['vis3','Desafíos','A ciegas de verdad','Acierta 8 de 10 en el nivel de 5 jugadas a ciegas.',()=>visRec.l3||0,8],
  ['vb1','Desafíos','Buen ojo','Termina una serie de «Visión del tablero».',()=>VB_M.reduce((a,[k])=>a+((vbRec[k]&&vbRec[k].n)||0),0),1],
  ['amz1','Desafíos','Ojo avizor','Termina una serie de «Caza de amenazas».',()=>amzRec.n||0,1],
  ['amz10','Desafíos','No te pillan','Ve todas las amenazas en las 10 posiciones de una serie de «Caza de amenazas».',()=>amzRec.best||0,10],
  ['vb100','Desafíos','Nada se escapa','Consigue un 100 % en una serie de «Visión del tablero».',()=>VB_M.some(([k])=>vbRec[k]&&vbRec[k].best===100)?1:0,1],
  ['co20','Desafíos','Ojo de lince','Acierta 20 coordenadas en 30 segundos.',()=>coBest(),20],
  ['cob','Desafíos','Desde el otro lado','Acierta 15 coordenadas en 30 segundos viendo el tablero desde las negras.',()=>Math.max(coRec.find_b||0,coRec.name_b||0),15],
  ['les1','Aprender','Primera lección','Completa una lección guiada.',()=>LES.filter(l=>doneLines[l.t]).length,1],
  ['lesall','Aprender','Todas las lecciones',`Completa las ${LES.length} lecciones guiadas.`,()=>LES.filter(l=>doneLines[l.t]).length,LES.length],
  ...LEVELS.filter(l=>l.examen).map(l=>['ex'+l.n,'Aprender',`Región ${l.n}: examen aprobado`,`Aprueba las dos partes del examen de la región ${l.n}: ${l.t}.`,()=>{const e=prog.ex[l.n]||{};return(e.p?1:0)+(e.g?1:0)},2]),
  ['rep1','Aprender','Mi repertorio','Aprende tu primera línea de repertorio.',()=>repN(0),1],
  ['rep10','Aprender','Repertorio sólido','Domina 10 líneas de tu repertorio.',()=>repN(1),10],
  ['err1','Aprender','Error corregido','Domina uno de tus errores en el repaso.',()=>coach.mastered||0,1],
  ['err10','Aprender','Aprender de los errores','Domina 10 de tus errores.',()=>coach.mastered||0,10],
  ['fin1','Finales','Primer final','Completa un final de la escuela.',()=>FIN.filter(finS).length,1],
  ['fin3','Finales','Técnica perfecta','Consigue 3 estrellas en un final.',()=>FIN.some(f=>finS(f)>=3)?1:0,1],
  ['finall','Finales','Escuela terminada',`Completa los ${FIN.length} finales.`,()=>FIN.filter(finS).length,FIN.length],
  ['fin27','Finales','Maestro de finales',`Consigue las ${FIN.length*3} estrellas.`,()=>FIN.reduce((a,f)=>a+finS(f),0),FIN.length*3],
  ['gm1','Maestros','En la piel de un maestro','Termina una partida de «Adivina la jugada».',()=>GM.filter(g=>gmP[g.id]).length,1],
  ['gm80','Maestros','Mente de campeón','Consigue un 80 % o más en «Adivina la jugada».',()=>GM.some(g=>gmP[g.id]&&gmP[g.id].best>=80)?1:0,1],
  ['gmall','Maestros','Historia del ajedrez',`Termina las ${GM.length} partidas de maestros.`,()=>GM.filter(g=>gmP[g.id]).length,GM.length],
  ['d1','Constancia','Buen día','Cumple todos tus objetivos de un día.',()=>racha.best,1],
  ['d3','Constancia','Tres días seguidos','Cumple tus objetivos 3 días seguidos.',()=>racha.best,3],
  ['d7','Constancia','Una semana','Cumple tus objetivos 7 días seguidos.',()=>racha.best,7],
  ['d30','Constancia','Un mes entero','Cumple tus objetivos 30 días seguidos.',()=>racha.best,30]];
let logP=store.get('logros',null),logUI=false,logT=0;
const logCur=L=>{try{return +L[4]()||0}catch(e){return 0}};
function logCheck(force){
  const now=Date.now();if(!force&&now-logT<1500)return;logT=now;
  const first=logP==null;if(first)logP={};const nw=[];
  for(const L of LOGROS)if(!logP[L[0]]&&logCur(L)>=L[5]){logP[L[0]]=today();nw.push(L)}
  if(!nw.length&&!first)return;store.set('logros',logP);
  // la primera vez se apuntan en silencio los que ya tenías
  if(first){if(nw.length)toastQ(`Ya tienes ${nw.length} ${nw.length===1?'logro':'logros'}: míralos en el Entrenador.`);return}
  toastQ(`Logro conseguido: ${nw[0][2]}${nw.length>1?` (y ${nw.length-1} más)`:''}`)}
function logItem(L){
  const d=logP&&logP[L[0]],c=Math.min(logCur(L),L[5]),pc=Math.round(100*c/L[5]),num=L[5]>1&&L[1]!=='Elo'&&!/^ze/.test(L[0]);
  return `<div class="lo-it${d?' on':''}"><span class="lo-ic" aria-hidden="true">${ico(LOG_CAT[L[1]])}</span><span class="lo-tx"><b>${L[2]}</b><small>${L[3]}</small>`+
    (d?`<small class="lo-ok">Conseguido el ${d.split('-').reverse().join('/')}</small>`:`<span class="lo-bar"><i style="width:${pc}%"></i></span><small>${num?`${c} de ${L[5]}`:L[1]==='Elo'||/^ze/.test(L[0])?(c?`Ahora: ${c}`:'Aún sin Elo'):pc?'Casi':'Pendiente'}</small>`)+`</span></div>`}
function logCard(){
  const got=LOGROS.filter(L=>logP&&logP[L[0]]).length;
  let x=`<article class="card"><h2>Logros</h2><p class="sub">Tienes <b>${got}</b> de ${LOGROS.length}.</p>`;
  if(!logUI){
    const cand=LOGROS.filter(L=>!(logP&&logP[L[0]])).map(L=>[L,logCur(L)/L[5]]).sort((a,b)=>b[1]-a[1]),seen=new Set(),next=[];
    for(const[L]of cand)if(!seen.has(L[1])&&next.length<3){seen.add(L[1]);next.push(L)}
    const last=LOGROS.filter(L=>logP&&logP[L[0]]).sort((a,b)=>dnum(logP[b[0]])-dnum(logP[a[0]])).slice(0,2);
    if(last.length)x+=`<p class="lab" style="margin-top:10px">Los últimos</p>`+last.map(logItem).join('');
    if(next.length)x+=`<p class="lab" style="margin-top:10px">Los más cercanos</p>`+next.map(logItem).join('');
    x+=`<button class="btn wide" data-a="logall" style="margin-top:12px">Ver todos los logros</button>`}
  else{for(const c in LOG_CAT){const L=LOGROS.filter(l=>l[1]===c);x+=`<p class="lab" style="margin-top:12px">${ico(LOG_CAT[c],'mut')} ${c} · ${L.filter(l=>logP&&logP[l[0]]).length}/${L.length}</p>`+L.map(logItem).join('')}
    x+=`<button class="btn wide" data-a="logall" style="margin-top:12px">Ver menos</button>`}
  return x+'</article>'}

