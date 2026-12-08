// ---------- tus errores vuelven: repetición espaciada ----------
// Cada error pasa por cajas: acertarlo a la primera lo manda a la siguiente (vuelve a los 1, 3, 7 y 21 días);
// fallarlo o necesitar pista lo devuelve al principio (vuelve mañana). Tras el repaso de los 21 días, dominado.
const SRI=[1,3,7,21];
const srDue=d=>!d.due||dnum(d.due)<=dnum(today());
const deckDue=()=>coach.deck.filter(srDue).sort((a,b)=>(a.due?dnum(a.due):0)-(b.due?dnum(b.due):0));
function srNext(){const f=coach.deck.filter(d=>!srDue(d)).map(d=>dnum(d.due));return f.length?Math.min(...f)-dnum(today()):null}
const enDias=n=>n===0?'hoy':n===1?'mañana':`dentro de ${n} días`;
function srMark(e,ok){
  act.srd=act.srd||{};if(act.srd[act.i])return;act.srd[act.i]=1;
  const d=coach.deck.find(x=>x.fen===e.fen);if(!d)return;
  if(!ok){d.box=0;d.due=dstr(dnum(today())+1);e.srMsg='Volverá mañana.'}
  else if(!e.due0)e.srMsg='Bien. Este error no tocaba hoy, así que su próximo repaso no cambia.';
  else{const b=d.box||0;
    if(b>=SRI.length){coach.deck=coach.deck.filter(x=>x!==d);coach.mastered=(coach.mastered||0)+1;e.srMsg='¡Dominado! Ya no volverá.'}
    else{d.box=b+1;d.due=dstr(dnum(today())+SRI[b]);e.srMsg=`Volverá ${enDias(SRI[b])} para comprobar que no se te olvida (${d.box} de ${SRI.length+1}).`}}
  saveCoach()}
function startDeck(gid){
  let L=gid?coach.deck.filter(d=>d.g===gid):deckDue();
  if(!L.length&&!gid)L=coach.deck.slice().sort((a,b)=>(a.due?dnum(a.due):0)-(b.due?dnum(b.due):0));
  if(!L.length)return;tab='coach';coachTo('hoy');setHash('entrenador');
  startEx({kind:'repaso',list:L.slice(0,10).map(d=>({fen:d.fen,sol:[d.best],acc:[d.acc],th:d.th?[d.th]:[],due0:srDue(d),q:'En esta posición de tu partida había algo mejor. ¿Lo encuentras?',exp:`En la partida jugaste ${d.played}.`}))})}
function renderCoach(){
  const M=$('coach');if(tab!=='coach'||act){M.hidden=true;return}M.hidden=false;
  const W=weak(),pr=coach.seed==null&&coach.n<5;
  if(coach.elo==null&&!coach.n&&!coach.skip&&eloUI==null)eloUI='set';
  let x=`<article class="card"><h2>Tu Elo</h2>`+(eloUI==='set'?eloChooser():'')+`<div class="two"><div><b>${coach.elo!=null?coach.elo:'—'}</b><span>Elo en partidas${coach.elo!=null&&pr?' (provisional)':''}</span></div><div><b>${pst.r}</b><span>Elo de problemas${pst.n<10?' (provisional)':''}</span></div></div>
    ${eloChart()}${metaBox()}<p class="sub">${coach.w} ${coach.w===1?'victoria':'victorias'} · ${coach.d} tablas · ${coach.l} ${coach.l===1?'derrota':'derrotas'}. Sube o baja con cada partida normal contra la máquina.${eloUI!=='set'?` <button class="linkb" style="color:var(--acc2)" data-a="eloadj">${coach.elo==null?'Elegir mi Elo inicial':'Ajustar mi Elo'}</button>`:''}</p>
    <details class="how"><summary>¿Cómo se calcula?</summary><p class="sub">Solo cuentan las partidas normales terminadas, de al menos 3 jugadas, sin deshacer, pistas ni cambios de nivel. ${coach.seed!=null?'Empezaste en '+coach.seed+' y sube o baja con cada partida':'En las 5 primeras es tu Elo de rendimiento (como el Elo inicial de la FIDE); después sube o baja con cada partida'}: más si ganas a un nivel superior al tuyo, menos si ganas a uno inferior. Si dejas a medias una partida que cuenta, desde la 3.ª jugada, y empiezas otra, cuenta como derrota por abandono; antes se anula. Es orientativo: usa la escala de la máquina.</p></details>
    <button class="chip${coach.auto?' on':''}" data-a="auto" style="margin-top:10px"${coach.elo==null?' disabled':''} aria-pressed="${coach.auto&&coach.elo!=null?'true':'false'}">Según tu Elo: ${coach.elo==null?'cuando tengas Elo':coach.auto?'sí':'no'}</button><p class="sub" style="margin-top:6px">La máquina juega cada partida nueva con el nivel más parecido al tuyo.</p></article>`;
  x+=sesCard();
  x+=`<article class="card"><h2>Tu plan</h2>${rpgOn&&casStage()?`<p class="sub petline"><span class="pm" aria-hidden="true">${casDragon(26,true,true)}</span><b>${escH(cas.pet.n||'Tu dragón')}:</b> esto es lo que más te ayudará hoy.</p>`:''}<div class="topics">${plan().map((s,i)=>`<button class="topic" data-a="plan" data-i="${i}"><span class="tick">${i+1}</span><span class="tt">${s.t}<small>${s.d}</small></span></button>`).join('')}</div></article>`;
  // pestañas del Entrenador: Hoy (qué hacer), Partidas, Progreso y Datos
  let wk=`<article class="card"><h2>Tus puntos débiles</h2>`;
  if(!W.ng)wk+=`<p class="sub">Cuando analices tus partidas, aquí verás en qué te equivocas más.</p>`;
  else if(!W.list.length)wk+=`<p class="sub">En ${W.ng===1?'tu última partida analizada':'tus '+W.ng+' últimas partidas analizadas'} no hay errores importantes. ¡Sube el nivel de la máquina!</p>`;
  else{const mx=W.list[0][1];wk+=`<p class="sub" style="margin-bottom:10px">Errores y errores graves de ${W.ng===1?'tu última partida analizada':'tus '+W.ng+' últimas partidas analizadas'}, por tema.</p>`+W.list.map(([k,v])=>`<div class="bar"><span>${WTH[k]?WTH[k].t:k}</span><i style="width:${Math.max(8,Math.round(100*v/mx))}%"></i><b>${Math.round(v)}</b></div>`).join('')+
      (WTH[W.list[0][0]]?`<p class="ln" style="margin-top:10px">Lo que más se repite: ${WTH[W.list[0][0]].d}.</p>`:'')}
  wk+=`</article>`;let gp=`<article class="card"><h2>Tus partidas</h2>`+impCard();
  // tus partidas: las 10 últimas (o todas) y filtros por resultado, color y sin analizar
  const GL=games.filter(g=>(!gF.r||g.res===gF.r)&&(!gF.c||g.pc===gF.c)&&(!gF.na||!(g.an&&g.an.done))),GS=gAll?GL:GL.slice(0,GMAX);
  if(games.length>GMAX){const ch=(k,v,t)=>{const on=gF[k]===v;return`<button class="chip${on?' on':''}" data-a="gf" data-k="${k}" data-v="${on&&v!==''?'':v}" aria-pressed="${on}">${t}</button>`};
    gp+=`<div class="chips gfilt" role="group" aria-label="Filtrar tus partidas">${ch('r','','Todas')}${ch('r','w','Ganadas')}${ch('r','l','Perdidas')}${ch('r','d','Tablas')}</div><div class="chips gfilt">${ch('c','w','Con blancas')}${ch('c','b','Con negras')}<button class="chip${gF.na?' on':''}" data-a="gf" data-k="na" data-v="${gF.na?'':'1'}" aria-pressed="${gF.na}">Sin analizar</button></div>`;
    if(!GL.length)gp+=`<p class="sub">Ninguna partida con ese filtro.</p>`}
  gp+=GL.length?`<div class="topics">${GS.map(g=>`<button class="topic" data-a="openg" data-g="${g.id}"><span class="tick r-${g.res}">${g.res==='w'?'1':g.res==='l'?'0':'½'}</span><span class="tt">${RES[g.res]} contra ${gOppL(g)}${g.src?' · '+SRCN[g.src]:''}${g.exam?' · examen':''}${g.qm?' · Catador':''}${g.tc?' · '+g.tc:''}${g.from?' · desde '+g.from:''}<small>${g.date.split('-').reverse().join('/')} · ${g.pc==='w'?'blancas':'negras'}${!g.start&&openingOf(g.moves)?' · '+openingOf(g.moves):''} · ${pl2(Math.ceil(g.moves.length/2),'jugada','jugadas')}${g.an&&g.an.done?` · precisión ${g.an.acc[0]}%`:' · sin analizar'}${g.delta!=null?` · ${g.delta>=0?'+':''}${g.delta}`:g.rated===false&&!g.qm&&!g.from&&!g.src?' · no cuenta para el Elo':''}</small></span></button>`).join('')}</div>${GL.length>GMAX?`<button class="btn wide" data-a="gall" style="margin-top:8px">${gAll?'Ver solo las 10 últimas':`Ver todas (${GL.length})`}</button>`:''}`:games.length?'':`<p class="sub">Aún no hay partidas. Juega una completa contra la máquina en «Jugar» o importa las tuyas.</p>`;
  gp+=`</article>`;
  const on=k=>coachV==='todo'||coachV===k;let h=coachTabs();
  if(on('hoy'))h+=x+wk+sopCard();
  if(on('partidas'))h+=gp+statsCard()+expCard();
  if(on('progreso'))h+=perfCard()+logCard()+repCard()+wrapCard();
  if(on('datos'))h+=trfCard()+bkCard();
  M.innerHTML=h;const cc=$('cardCoach');if(cc)cc.dataset.v=coachV}
// Las pestañas del Entrenador. Las pruebas ven todo junto («todo»), salvo la que prueba las pestañas.
const GMAX=10;let gF={r:'',c:'',na:false},gAll=/[?&]test\b/.test(location.search);   // las pruebas ven todas las partidas
const CV=[['hoy','Hoy'],['partidas','Partidas'],['progreso','Progreso'],['datos','Datos']],CV_K=CV.map(c=>c[0]);
let coachV=(()=>{const v=store.get('coachV',null);return CV_K.includes(v)?v:/[?&]test\b/.test(location.search)?'todo':'hoy'})();
function coachTabs(){return`<div class="seg" id="segCoach">${CV.map(([k,t])=>`<button data-a="cv" data-v="${k}" class="${coachV===k?'on':''}" aria-pressed="${coachV===k}">${t}</button>`).join('')}</div>`}
function coachTo(v){if(coachV!=='todo'&&CV_K.includes(v)){coachV=v;store.set('coachV',v)}}   // «todo» (pruebas) se queda en todo
// (un clic en una pestaña sí cambia de «todo» a esa pestaña)

