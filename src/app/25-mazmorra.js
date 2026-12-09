// ---------- mazmorra: torre de 10 pisos de desafíos ----------
// Cada piso es un problema; eliges puerta (sendero o pasadizo, más difícil pero con cofre). 3 vidas; un fallo quita una
// y pasas al siguiente piso. Cofres con objetos: poción (cura), pergamino (señala la pieza) y escudo (para un fallo).
// En el piso 10 espera el guardián. No cambia tu Elo de problemas.
const MAZ_F=10,MAZ_HP=3,MAZ_IT={poc:['Poción','Recupera una vida.','heart'],pis:['Pergamino','Señala qué pieza hay que mover.','scroll'],esc:['Escudo','Para el próximo fallo: puedes volver a intentarlo.','shield']};
let mazRec=Object.assign({best:0,wins:0,n:0,hist:[]},store.get('maz',{}));
const mazSave=()=>store.set('maz',mazRec);
const mazBase=()=>Math.max(550,Math.min(2000,(pst.n>=5?pst.r:1000)-250));
function mazTarget(M,f,hard){return M.base+(f-1)*55+(hard?160:0)+(f>=MAZ_F?220:0)}
function mazPick(M,r,avoidTh){
  const used=new Set(M.used);let pool=PUZ.filter(p=>!used.has(p.id)&&!(avoidTh&&p.th[0]===avoidTh));if(pool.length<20)pool=PUZ.filter(p=>!used.has(p.id));
  const fresh=pool.filter(p=>!(p.id in pst.seen));if(fresh.length>=8)pool=fresh;
  pool=pool.slice().sort((a,b)=>Math.abs(a.r-r)-Math.abs(b.r-r));const L=pool.slice(0,6);return L[Math.floor(Math.random()*L.length)]}
const mazTh=p=>{const t=p.th[0]||'';return t.startsWith('mate')?'Mate':THN[t]||'Táctica'};
function mazDoors(M){
  if(M.f>=MAZ_F){const p=mazPick(M,mazTarget(M,M.f,false));M.doors=[{p,boss:1}]}
  else{const a=mazPick(M,mazTarget(M,M.f,false)),b=mazPick(M,mazTarget(M,M.f,true),a&&a.th[0]);M.doors=[{p:a},{p:b,hard:1}]}
  M.st='door'}
function startMaz(){
  tab='reto';setHash('desafios');cancel();clk=null;
  const M={f:1,hp:MAZ_HP,inv:{poc:0,pis:1,esc:0},log:[],used:[],base:mazBase(),st:'door',doors:null,chest:null,msg:'',t0:Date.now()};
  const g=RIV.slice().sort((a,b)=>Math.abs(a.elo-mazTarget(M,MAZ_F))-Math.abs(b.elo-mazTarget(M,MAZ_F)))[0];M.guard=g&&g.id;
  mazDoors(M);loadStart();pc='w';act={type:'ej',kind:'maz',list:[],i:0,res:[],maz:M,st:'door'};render()}
function mazEnter(k){
  const M=act&&act.maz;if(!M||M.st!=='door')return;const D=M.doors[k];if(!D||!D.p)return;
  M.cur=D;M.used.push(D.p.id);M.st='play';M.msg='';act.puz=D.p;act.list.push(puzToEx(D.p));exLoad(act.list.length-1)}
function mazHit(){
  const M=act.maz;M.log[M.f-1]='ok';sfx('ok');act.st='wait';
  const boss=M.cur&&M.cur.boss,x=rpgGain(boss?0:12+(M.cur.hard?6:0),'Piso de la mazmorra',1);M.xp=(M.xp||0)+x;
  hoyAdd('puz',act.puz);rpgEv('puz');
  if(boss)return mazEnd(true);
  M.msg=M.cur.hard?'¡Pasadizo superado! Te ganas un cofre.':'¡Piso superado!';
  const chest=M.cur.hard||M.f%3===0;M.f++;
  if(chest){const K=Object.keys(MAZ_IT).filter(k=>!(k==='poc'&&M.hp>=MAZ_HP&&M.inv.poc>=1));const a=K.splice(Math.floor(Math.random()*K.length),1)[0],b=K[Math.floor(Math.random()*K.length)];M.chest=[a,b];M.st='chest'}
  else mazDoors(M);
  render()}
function mazMiss(e){
  const M=act.maz;sel=-1;
  if(M.inv.esc>0){M.inv.esc--;M.msg='El escudo para el golpe. Inténtalo otra vez.';sfx('bad');render();return}
  M.hp--;M.log[M.f-1]='x';M.msg='✗ Te alcanza: pierdes una vida. La buena era la de la flecha.';act.st='wait';sfx('bad');
  const m=uciMove(e.sol[act.k*2]);hint=m?{m}:null;render();
  later(()=>{hint=null;if(!act||act.maz!==M)return;if(M.hp<=0)return mazEnd(false);
    if(M.cur&&M.cur.boss){M.msg='El guardián resiste. Sigue intentándolo mientras te queden vidas.';const p=mazPick(M,mazTarget(M,MAZ_F));M.doors=[{p,boss:1}];mazEnter(0);return}
    M.f++;mazDoors(M);render()},1500)}
function mazItem(k){
  const M=act&&act.maz;if(!M||!M.inv[k])return;
  if(k==='poc'){if(M.hp>=MAZ_HP){toast('Ya tienes todas las vidas.');return}M.inv.poc--;M.hp++;M.msg='Recuperas una vida.';sfx('ok');render();return}
  if(k==='pis'){if(M.st!=='play'||act.st!=='ask'){toast('Úsalo cuando estés resolviendo un piso.');return}const e=act.list[act.i],m=act.alt?null:uciMove(e.sol[act.k*2]);if(!m)return;M.inv.pis--;hint={m,only:true};M.msg='✎ El pergamino señala la pieza que hay que mover.';render();return}
  if(k==='esc')toast('El escudo se usa solo: para tu próximo fallo.')}
function mazPickChest(k){const M=act&&act.maz;if(!M||M.st!=='chest'||!M.chest.includes(k))return;M.inv[k]++;M.chest=null;M.msg=`Guardas: ${MAZ_IT[k][0].toLowerCase()}.`;mazDoors(M);render()}
function mazEnd(win){
  const M=act.maz;if(M.st==='end')return;M.st='end';M.win=win;act.st='end';cancel();busy=false;hint=null;
  const cleared=M.log.filter(x=>x==='ok').length,reach=win?MAZ_F:M.f-1;
  M.newBest=reach>mazRec.best;mazRec.best=Math.max(mazRec.best,reach);mazRec.n++;M.first=win&&!mazRec.wins;if(win)mazRec.wins++;
  mazRec.hist.unshift({d:today(),f:reach,w:win?1:0});mazRec.hist=mazRec.hist.slice(0,10);mazSave();rpgEv('ser');
  if(win){M.xp=(M.xp||0)+rpgGain(150,'Torre conquistada');if(M.first&&rpg){rpg.q.push({k:'maz'});rpgSave()}}
  sfx(win?'win':'end');render()}
function mazTower(M){
  let x='<ol class="mzt" aria-label="Pisos de la torre">';
  for(let f=MAZ_F;f>=1;f--){const s=M.log[f-1],cur=f===M.f&&M.st!=='end';
    x+=`<li class="${s==='ok'?'ok':s==='x'?'x':''}${cur?' cur':''}${f===MAZ_F?' boss':''}"><span>${f===MAZ_F?'♛':f}</span><span class="vh">${f===MAZ_F?'guardián':'piso '+f}${s==='ok'?', superado':s==='x'?', fallado':cur?', estás aquí':''}</span></li>`}
  return x+'</ol>'}
function mazPanel(){
  const M=act.maz,G=M.guard&&RIVM[M.guard];
  const hearts=`<div class="mzh" role="img" aria-label="Vidas: ${M.hp} de ${MAZ_HP}">${[0,1,2].map(i=>`<span class="${i<M.hp?'':'off'}">♥</span>`).join('')}</div>`;
  const inv=`<div class="mzi">${Object.entries(MAZ_IT).map(([k,[n,d,ic]])=>`<button class="mzit${M.inv[k]?'':' none'}" data-a="mazit" data-v="${k}" title="${d}"${M.inv[k]?'':' aria-disabled="true"'}><b aria-hidden="true">${ico(ic)}</b>${n}<small>×${M.inv[k]}</small></button>`).join('')}</div>`;
  let x=`<div class="mzhead"><div><p class="lg">Mazmorra</p><h2>${M.st==='end'?(M.win?'¡Torre conquistada!':'Has caído'):M.f>=MAZ_F?'El guardián':'Piso '+M.f+' de '+MAZ_F}</h2></div>${hearts}</div><div class="mzwrap">${mazTower(M)}<div class="mzmain">`;
  if(M.msg)x+=`<p class="mzmsg ${/^✗/.test(M.msg)?'bad':'good'}">${M.msg}</p>`;
  if(M.st==='end'){
    const reach=M.win?MAZ_F:M.f-1;
    x+=M.win?`<p>Has superado los diez pisos${G?` y vencido a ${G.n}, ${RIV_F[G.id]?'la guardiana':'el guardián'} de la torre`:''}.</p>${M.first?`<p class="okm">Recompensa: título «${rpgGi()?'Señora':'Señor'} de la Torre» y marco Torre.</p>`:''}`:`<p>Llegaste hasta el piso ${reach+1}.</p>`;
    x+=`<p class="sub">${M.newBest&&reach>0?'¡Nuevo récord!':`Tu récord: piso ${mazRec.best}${mazRec.wins?` · ${pl2(mazRec.wins,'torre conquistada','torres conquistadas')}`:''}`}${M.xp&&rpgOn?` · +${M.xp} XP`:''}</p>`;
    return x+`</div></div><div class="lact" style="margin-top:12px">${btn('maz','Otra vez',1)}${btn('mazx','Volver a los desafíos')}</div>`}
  if(M.st==='door'){
    if(M.doors[0].boss)x+=`<p class="ask">${G?`${rivAv(G,'')} `:''}${G?`${G.n} guarda la cima.`:'El guardián te espera.'} Un problema más difícil: si fallas, pierdes una vida y lo intentas con otro.</p><div class="mzdoors">${mzDoor(M.doors[0],0)}</div>`;
    else x+=`<p class="ask">Elige puerta.</p><div class="mzdoors">${M.doors.map((D,i)=>mzDoor(D,i)).join('')}</div>`}
  else if(M.st==='chest')x+=`<p class="ask">Un cofre. Elige un objeto:</p><div class="mzdoors">${M.chest.map(k=>`<button class="mzdoor" data-a="mazch" data-v="${k}"><b aria-hidden="true">${ico(MAZ_IT[k][2])}</b><span>${MAZ_IT[k][0]}<small>${MAZ_IT[k][1]}</small></span></button>`).join('')}</div>`;
  else{const e=act.list[act.i],N=mateOf(e);
    x+=act.st==='intro'?`<p class="ask">Mira la jugada del rival…</p>`:act.st==='ask'?`<p class="ask">${pc==='w'?'Juegan las blancas':'Juegan las negras'}${N?`: mate en ${N}`:''}.</p>`:'';
    x+=`<p class="sub">${M.cur&&M.cur.boss?'Guardián':M.cur&&M.cur.hard?'Pasadizo':'Sendero'} · ${mazTh(act.puz)} · dificultad ${e.r}</p>`}
  return x+`</div></div>${M.st==='end'?'':inv}<div class="lact">${btn('mazx','Abandonar')}</div>`}
function mzDoor(D,i){const p=D.p,st=D.boss?'★★★':D.hard?'★★':'★';
  return `<button class="mzdoor${D.hard?' hard':''}${D.boss?' boss':''}" data-a="mazd" data-v="${i}"><b aria-hidden="true">${ico(D.boss?'crown':D.hard?'key':'door')}</b><span>${D.boss?'La cima':D.hard?'Pasadizo oscuro':'Sendero'}<small>${mazTh(p)} · dificultad ${p.r}${D.hard?' · cofre seguro':''}</small></span><i aria-hidden="true">${st}</i></button>`}

function exMove(m){
  const e=act.list[act.i];if(act.st!=='ask')return;
  const u=uci(m),N=mateOf(e);
  const acc=act.alt?[]:(e.acc?(e.acc[act.k]||[]):[e.sol[act.k*2]].concat(act.k===0&&e.ok1?e.ok1:[]));
  make(m);const nl=legal().length,mates=!nl&&inCheck(T),stale=!nl&&!inCheck(T);unmake(m);
  let good=acc.includes(u)||(N>0&&mates)||(act.kind==='est'&&mates);
  if(N>0&&!mates&&act.k>=N-1)good=false;
  if(!good){
    if(act.kind==='rush'){sel=-1;rushMiss(e);return}
    if(act.kind==='maz'){mazMiss(e);return}
    if(act.kind==='est'&&e.alt&&(e.alt[act.k]||[]).includes(u)){sel=-1;act.msg=e.obj==='draw'?'Esa también hace tablas, pero el estudio busca otra jugada. Prueba otra vez.':'Esa también gana, pero el estudio busca una jugada más precisa. Prueba otra vez.';render();return}
    act.tries++;sel=-1;
    act.msg=stale?'¡Eso es ahogado! El rey rival no está en jaque pero no puede moverse: serían tablas.':(N&&mates===false&&acc.includes(u)?'Buena idea, pero así ya no hay mate a tiempo.':'Esa no es la mejor jugada.');
    if(act.kind==='trp'&&e.trap===u)act.msg='¡Has caído en la trampa! '+e.why;
    if(act.tries===1){exFail();if(act.kind==='reto'&&act.delta!=null)act.msg+=` Solo puntúa el primer intento, pero sigue: resolverlo te enseña y cuenta para tu objetivo del día.`}
    if(act.kind==='repaso')srMark(e,false);
    if(act.kind==='examen'){act.st='bad';act.res[act.i]=false;hint={m:uciMove(e.sol[act.k*2])||m};}
    render();return}
  const main=!act.alt&&u===e.sol[act.k*2];if(!main)act.alt=true;
  // otra jugada que también gana (comprobada con Stockfish): el desafío queda resuelto
  const other=!main&&act.k===0&&e.ok1&&e.ok1.includes(u)?(()=>{const sm=uciMove(e.sol[0]);return sm?san(sm,legal()):'?'})():null;
  applyMove(m);act.k++;act.msg='';
  if(other&&!mates){act.altOk=other;return exSolved()}
  if(mates||(!N&&act.k*2>=e.sol.length))return exSolved();
  busy=true;render();
  const rep=main?e.sol[act.k*2-1]:null;
  if(rep)later(()=>{busy=false;const r=uciMove(rep);if(r)applyMove(r);render()},act.kind==='rush'?350:650);
  else think({d:5,ms:500,noise:0},r=>{busy=false;const mm=r&&findMove(r);if(mm)applyMove(mm);render()})}
function exFail(){
  if(act.kind==='reto'&&!act.rated&&!act.hinted)rate(false);
}
function exSolved(){
  if(act.kind==='rush'){busy=false;rushHit();return}
  if(act.kind==='maz'){busy=false;mazHit();return}
  act.st='ok';busy=false;const clean=act.tries===0&&!act.shown;
  if(act.kind==='est')estDone();
  if(act.kind==='trp')trpDone();
  if(act.kind==='examen')act.res[act.i]=clean;
  if(act.kind==='tema'){act.res[act.i]=act.res[act.i]||clean||'r';if(act.list.every((_,j)=>act.res[j])){prog.t[act.topic]=1;saveProg()}}
  if(act.kind==='reto'){rpgEv('puz');if(!act.rated&&!act.hinted&&!act.shown)rate(true);if(act.daily){pst.day=today();savePst()}hoyAdd('puz',act.puz)}
  else if(['repaso','tema','examen'].includes(act.kind))hoyAdd('learn');
  if(act.kind==='repaso')srMark(act.list[act.i],clean&&!act.hinted);
  render()}
function exShow(){
  const e=act.list[act.i];if(act.st!=='ask'&&act.st!=='bad')return;
  if(act.kind==='reto'&&!act.rated)rate(false);
  act.shown=true;act.msg='';
  if(act.kind==='repaso')srMark(e,false);
  if(act.tries>0)hoyAdd(act.kind==='reto'?'puz':'learn',act.puz);
  if(act.alt){act.st='ok';render();return}
  act.st='play';render();
  const step=()=>{if(act.k*2>=e.sol.length||!legal().length){act.st='ok';render();return}
    const m=uciMove(e.sol[act.k*2]);if(m)applyMove(m);act.k++;render();
    if(act.k*2-1<e.sol.length&&legal().length)later(()=>{const r=uciMove(e.sol[act.k*2-1]);if(r)applyMove(r);render();later(step,800)},800);else{act.st='ok';render()}};
  later(step,500)}
function rate(win){
  const p=act.puz,r0=pst.r,rep0=pst.seen[p.id]===1;act.rated=true;const E=1/(1+Math.pow(10,(p.r-pst.r)/400)),K=pst.n<10?60:pst.n<30?40:24;
  const d=Math.round(K*((win?1:0)-E));pst.r=Math.max(400,pst.r+d);pst.n++;
  if(win){pst.ok++;pst.st++;pst.best=Math.max(pst.best,pst.st)}else pst.st=0;
  pst.seen[p.id]=win?1:-1;pst.hist.unshift({id:p.id,w:win?1:0,d,r:p.r});pst.hist=pst.hist.slice(0,12);savePst();act.delta=d;if(win)act.xp=rpgPuz(p,r0,rep0);if(typeof petOk==='function'&&petOk())later(()=>sfx(win?'pet':'petsad'),220)}
const matchTh=(p,th)=>th==='all'||(th==='mate'?p.th.some(t=>t.startsWith('mate')):p.th.includes(th));
function puzToEx(p){return{fen:p.fen,om:p.om,sol:p.sol,th:p.th,r:p.r,ok1:p.ok1}}
function pickPuz(){
  let pool=PUZ.filter(p=>!(p.id in pst.seen)&&matchTh(p,retoTh));if(pool.length<3)pool=PUZ.filter(p=>matchTh(p,retoTh));if(!pool.length)pool=PUZ;
  for(let w=80;;w*=1.5){const c=pool.filter(p=>Math.abs(p.r-pst.r)<=w);if(c.length>=4||w>2500)return(c.length?c:pool)[Math.floor(Math.random()*(c.length?c:pool).length)]}}
function dailyPuz(){
  const s=today();let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;
  const pool=PUZ.filter(p=>p.r>=900&&p.r<1600);const L=pool.length?pool:PUZ;return L[h%L.length]}   // el del día, de dificultad media para todos
function startReto(daily){
  tab='reto';setHash('desafios');const p=daily?dailyPuz():pickPuz();if(!p){act=null;render();return}
  startEx({kind:'reto',list:[puzToEx(p)],puz:p,daily:!!daily})}
function startTopic(n,id){
  const tp=topicOf(n,id);if(!tp||tp.prox)return;tab='ruta';setHash('ruta');
  if(tp.tipo==='ej')startEx({kind:'tema',list:tp.ej,topic:id,level:n,tp});
  else if(tp.tipo==='lecciones'){const t=tp.les.find(t=>!doneLines[t])||tp.les[0];startLine(lineIdx(t),[n,id])}
  else if(tp.tipo==='practica'){cancel();loadStart(tp.fen);pc=T;act={type:'prac',topic:id,level:n,tp,n:0,st:'ask',msg:''};render()}}
function startExam(n){
  const lv=LEVELS.find(l=>l.n===n),E=lv.examen;tab='ruta';setHash('ruta');
  let lo=E.rango[0],hi=E.rango[1],pool=[];
  for(let i=0;i<6&&pool.length<E.de;i++){pool=PUZ.filter(p=>p.r>=lo&&p.r<=hi&&(!E.temas||p.th.some(t=>E.temas.includes(t))));lo-=60;hi+=60}
  pool=pool.slice().sort(()=>Math.random()-.5).slice(0,E.de);
  startEx({kind:'examen',list:pool.map(puzToEx),level:n,min:Math.min(E.min,Math.ceil(pool.length*.75))})}

