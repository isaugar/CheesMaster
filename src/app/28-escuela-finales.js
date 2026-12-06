// ---------- escuela de finales ----------
const FIN=/*FIN*/@@FIN@@/*FINFIN*/;
const FIN_LV=['Básico','Intermedio','Avanzado','Experto'];
const FIN_OF={kq:'dama',kr:'torre',kp:'peon',kpd:'peon-def',lucena:'lucena',philidor:'philidor'};
let finP=store.get('fin',{}),rutaV=['fin','estr'].includes(store.get('rutaV','niv'))?store.get('rutaV'):'niv';
const saveFin=()=>store.set('fin',finP);
const finStars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const finThr=F=>F.thr||(F.goal==='tablas'?250:200);
const FIN_AHOG='¡Ahogado! El rey rival no podía moverse pero no estaba en jaque: tablas. Deja siempre una casilla libre al rey rival hasta el jaque final.';
function finNext(id){const i=FIN.findIndex(f=>f.id===id);return FIN[i+1]||null}
function startFin(id,pi){
  const F=FIN.find(f=>f.id===id);if(!F)return;
  cancel();clk=null;tab='ruta';rutaV='fin';store.set('rutaV',rutaV);setHash('finales');
  const p=finP[id]||{};
  if(pi==null||pi<0||pi>=F.pos.length){pi=Math.floor(Math.random()*F.pos.length);if(F.pos.length>1&&pi===p.last)pi=(pi+1)%F.pos.length}
  p.last=pi;finP[id]=p;saveFin();
  loadStart(F.pos[pi].fen);pc=T;
  act={type:'fin',F,id,pi,n:0,err:0,hints:0,st:'ask',msg:'',pend:null,conf:0,stars:0,undo:false,mat0:myMaterial(),techOpen:!p.s};
  render()}
// ¿la jugada del usuario ha tirado la victoria (o las tablas)? r: búsqueda de Stockfish para el rival
function finBad(r){
  if(!r||!r.sf||!r.d)return false;const F=act.F,u=-r.s;
  return F.goal==='tablas'?u<=-finThr(F):u<finThr(F)}
function finWhy(r,mm){
  const F=act.F,rs=mm?`<b>${san(mm,legal())}</b>`:'',u=r?-r.s:0;
  if(F.goal==='tablas')return `Así se pierde: la máquina responde ${rs} y ya gana.`;
  if(mm&&mm.c)return `Así ya no se gana: la máquina responde ${rs} y se come tu ${NAME[mm.c.toLowerCase()]}.`;
  if(u<=-200)return `Así ya no se gana, y encima la máquina queda mejor: responde ${rs}.`;
  return `Así ya no se gana: con la mejor defensa (${rs}) la posición queda en tablas.`}
function finMove(m){
  if(act.st!=='ask')return;
  const F=act.F,goal=F.goal;
  applyMove(m);act.n++;act.lastPr=!!m.pr;
  if(over){
    if(goal==='tablas')return finEnd(over.indexOf('Tablas')===0,over);
    if(over.indexOf('Has ganado')>=0)return finEnd(true);
    return finEnd(false,over.indexOf('ahogado')>=0?FIN_AHOG:over,true)}
  if(goal==='mate'&&act.n>=F.max)return finEnd(false,`Has llegado al límite de ${F.max} jugadas sin dar mate.`);
  if(goal==='corona'&&act.n>=F.max&&!m.pr)return finEnd(false,`Has llegado al límite de ${F.max} jugadas sin coronar.`);
  if(goal==='tablas'&&act.n>=F.max)return finEnd(true);
  finReply()}
function finReply(){
  busy=true;render();
  const me=act,ask=ms=>think(sfState==='ready'?{sf:true,elo:0,ms}:{d:6,ms:600,noise:0},go);
  const go=r=>{
    if(act!==me)return;
    const b=finBad(r);
    if(b&&!act.conf){act.conf=1;ask(1500);return}
    act.conf=0;busy=false;
    const mm=r&&findMove(r);
    if(b){act.err++;act.st='warn';act.pend=mm||null;act.msg=finWhy(r,mm);render();return}
    finApply(mm)};
  if(sfState==='loading'){sfBoot();sfWait=()=>{if(act!==me)return;busy=true;ask(300)};return}
  ask(300)}
function finApply(mm){
  const F=act.F,goal=F.goal;
  act.st='ask';act.pend=null;
  if(mm)applyMove(mm);
  if(goal==='corona'&&act.lastPr)return myMaterial()>act.mat0?finEnd(true):finEnd(false,'Has coronado, pero la máquina se ha comido la pieza nueva.',true);
  if(over){
    if(goal==='tablas'){const ok=over.indexOf('Tablas')===0;return finEnd(ok,ok?over:'Jaque mate: esta vez gana la máquina.',!ok)}
    return finEnd(false,over,true)}
  if(goal==='corona'&&!B.includes(pc==='w'?'P':'p'))return finEnd(false,'Has perdido el peón: así ya no se puede ganar.',true);
  if(goal==='tablas'&&B.includes(pc==='w'?'q':'Q'))return finEnd(false,'El peón ha coronado: así se pierde.',true);
  render()}
function finEnd(ok,msg,canUndo){
  busy=false;act.st=ok?'ok':'bad';act.msg=msg||'';act.undo=!!canUndo&&moves.length>0;
  if(ok){const F=act.F,par=F.pos[act.pi].par;
    act.slow=F.goal==='mate'&&par&&act.n>par+Math.max(3,Math.round(par*.5))?1:0;
    act.stars=3-Math.min(2,act.err+act.hints+act.slow);
    const p=finP[act.id]||{};act.best=p.s>0&&act.stars>p.s;act.techOpen=false;p.s=Math.max(p.s||0,act.stars);p.n=(p.n||0)+1;finP[act.id]=p;saveFin();hoyAdd('learn')}
  render()}
function finUndo(){
  if(!act||act.type!=='fin'||busy)return;
  if(act.st==='warn'){const m=moves.pop();keys.pop();unmake(m);act.n--}
  else if(act.st==='bad'&&act.undo){act.err++;do{const m=moves.pop();keys.pop();unmake(m)}while(moves.length&&T!==pc);act.n--}
  else return;
  over=null;hint=null;sel=-1;promo=null;act.pend=null;act.st='ask';act.msg='';render()}
function finGoOn(){if(!act||act.type!=='fin'||act.st!=='warn')return;finApply(act.pend)}
function finHint(){
  if(!act||act.type!=='fin'||act.st!=='ask'||busy||T!==pc)return;
  const me=act;busy=true;act.hints++;render();
  think(sfState==='ready'?{sf:true,elo:0,ms:800}:{d:40,ms:1500,noise:0},r=>{if(act!==me)return;busy=false;const m=r&&findMove(r);if(m)hint={m,san:san(m,legal())};render()})}
function finPanel(){
  const F=act.F,me=pc==='w'?'blancas':'negras',par=F.pos[act.pi].par,nx=finNext(F.id),many=F.pos.length>1;
  let x=`<button class="back" data-a="finback">← Volver a los finales</button><p class="lg">Escuela de finales · ${F.lvl}</p><h2>${F.t}</h2><p class="ln">${F.obj} Juegas con las ${me}.</p><p class="sub">Jugada ${act.n} de ${F.max}${F.goal==='tablas'?' · aguanta hasta el final':' como máximo'}${par&&F.goal==='mate'?` · se puede en ${par}`:''} · errores ${act.err} · pistas ${act.hints}</p>`;
  if(act.st==='ask'){
    if(hint&&hint.san)x+=`<p class="ln">Pista: juega <b>${hint.san}</b> (la flecha azul).</p>`;
    x+=`<div class="lact">${btn('finhint','Pista')}${btn('finre','Reiniciar')}${many?btn('finother','Otra posición'):''}</div>`}
  else if(act.st==='warn')x+=`<div class="why"><p class="warn">${act.msg}</p><p class="ln">La flecha roja es su respuesta. Cuenta como un error, pero puedes deshacer la jugada y buscar otra.</p><div class="lact">${btn('finundo','Deshacer la jugada',1)}${btn('fingo','Seguir igualmente')}</div></div>`;
  else if(act.st==='ok'){
    const g=F.goal==='corona'?`¡Has coronado en ${pl2(act.n,'jugada','jugadas')}!`:F.goal==='tablas'?'¡Tablas! Has aguantado.':`¡Jaque mate en ${pl2(act.n,'jugada','jugadas')}!`;
    const lost=[act.err?`${act.err} ${act.err===1?'error':'errores'}`:'',act.hints?`${act.hints} ${act.hints===1?'pista':'pistas'}`:'',act.slow?`más jugadas de la cuenta (se podía en ${par})`:''].filter(Boolean);
    x+=`<p class="okm">${g} <span class="stars">${finStars(act.stars)}</span></p><p class="ln">${lost.length?'Te han restado estrellas: '+lost.join(', ')+'.':'Limpio: sin errores, sin pistas y sin dar vueltas.'}${act.best?' ¡Mejoras tu marca en este final!':''}</p>`+
      `<div class="lact">${nx?btn('finnext','Siguiente final',1):''}${many?btn('finother','Otra posición',!nx):''}${btn('finre','Repetir')}</div>`}
  else x+=`<p class="warn">${act.msg}</p><div class="lact">${act.undo?btn('finundo','Deshacer la última jugada',1):''}${btn('finre','Intentarlo otra vez',!act.undo)}${many?btn('finother','Otra posición'):''}</div>`;
  x+=`<details class="tech"${act.techOpen?' open':''}><summary data-a="fintech">Cómo se hace</summary><ol>${F.tech.map(t=>`<li>${t}</li>`).join('')}</ol></details>`;
  if(sfState==='failed')x+=`<p class="note">Stockfish no ha cargado: la máquina defiende algo peor y no puede avisarte de los errores.</p>`;
  return x}
function finMap(){
  let x=`<p class="lead">Los finales se ganan con técnica. Aquí tienes los ${FIN.length} que todo jugador debería saber. Stockfish defiende a la perfección y te avisa en cuanto una jugada tira la victoria (o las tablas). Cuanto más limpio lo hagas, más estrellas: hasta 3.</p>`;
  FIN_LV.forEach((lv,i)=>{const L=FIN.filter(f=>f.lvl===lv);if(!L.length)return;
    const s=L.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0);
    x+=`<article class="lvl${s===L.length*3?' done':''}"><header><span class="num">${s===L.length*3?'✓':i+1}</span><div><h2>${lv}</h2><p>${s} de ${L.length*3} estrellas</p></div></header><div class="topics">`;
    L.forEach(f=>{const n=(finP[f.id]||{}).s||0;
      x+=`<button class="topic${n?' hecho':''}" data-fin="${f.id}"><span class="tick">${n?'✓':FIN.indexOf(f)+1}</span><span class="tt">${f.t}<small>${f.obj}</small></span><span class="stars${n?'':' off'}" aria-label="${n} de 3 estrellas">${finStars(n)}</span></button>`});
    x+='</div></article>'});
  return x}
function finSide(){
  const tot=FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0);
  let x=`<h2>Escuela de finales</h2><div class="elo"><b>${tot}</b><span>de ${FIN.length*3} estrellas</span></div>`;
  for(const lv of FIN_LV){const L=FIN.filter(f=>f.lvl===lv);if(!L.length)continue;x+=`<div class="prow2"><span>${lv}</span><b>${L.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0)}/${L.length*3}</b></div>`}
  const nx=FIN.find(f=>!(finP[f.id]||{}).s)||FIN.find(f=>((finP[f.id]||{}).s||0)<3);
  if(nx&&!(act&&act.type==='fin'))x+=`<button class="btn pri wide" style="margin-top:14px" data-fin="${nx.id}">${(finP[nx.id]||{}).s?'Mejorar':'Continuar'}: ${nx.t}</button>`;
  x+=`<p class="note" style="margin-top:12px">Tu progreso se guarda en este navegador.</p>`;
  return x}

