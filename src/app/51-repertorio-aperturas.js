// ---------- tu repertorio de aperturas ----------
// Seis repertorios revisados con Stockfish (tools/rep_src.js → tools/build_rep.js). Cada línea se aprende con flechas,
// se repite sin ellas y vuelve a los 1, 3, 7 y 21 días. En las partidas, la máquina sigue tus líneas y te avisa si te sales.
const REP=/*REP*/@@REP@@/*FINREP*/;
const REPG=[{k:'w',t:'Con blancas',ids:['w-e4','w-d4']},{k:'be4',t:'Con negras contra 1.e4',ids:['b-e4-ck','b-e4-e5']},{k:'bd4',t:'Con negras contra 1.d4',ids:['b-d4-qgd','b-d4-kid']}];
let repSel=Object.assign({w:null,be4:null,bd4:null},store.get('rep',{})),repProg=store.get('repProg',{}),repUI=null;
const saveRep=()=>{store.set('rep',repSel);store.set('repProg',repProg)};
const repById=id=>REP.find(r=>r.id===id);
const repChosen=()=>['w','be4','bd4'].map(k=>repSel[k]&&repById(repSel[k])).filter(Boolean);
const lineSt=(r,i)=>repProg[r.id+':'+i]||null;
let RMC={};const LSC={};
// posición → tu jugada y las del rival previstas
function repMap(side){const ids=side==='w'?[repSel.w]:[repSel.be4,repSel.bd4],ck=side+ids.join();if(ck in RMC)return RMC[ck];
  const M=new Map();
  withSaved(()=>{for(const id of ids){const R=id&&repById(id);if(!R)continue;
    for(const L of R.lines){setPos(START_FEN);moves=[];for(const u of L.m.split(' ')){const k=key(),m=uciMove(u);if(!m)break;
      const n=M.get(k)||{my:null,mySan:'',opp:new Set()};M.set(k,n);if(T===side){n.my=u;n.mySan=san(m,legal())}else n.opp.add(u);make(m)}}}});
  return RMC[ck]=M.size?M:null}
function lineSan(r,i){const k=r.id+':'+i;if(LSC[k])return LSC[k];
  return LSC[k]=withSaved(()=>{setPos(START_FEN);moves=[];let o='';r.lines[i].m.split(' ').forEach((u,j)=>{const m=uciMove(u);if(!m)return;o+=(j%2?'':(j/2+1)+'.')+san(m,legal())+' ';make(m)});return o.trim()})}
function repToday(){
  const all=repChosen().flatMap(r=>r.lines.map((L,i)=>({r,i,L})));
  const due=all.filter(x=>{const s=lineSt(x.r,x.i);return s&&srDue(s)}).sort((a,b)=>dnum(lineSt(a.r,a.i).due)-dnum(lineSt(b.r,b.i).due));
  const nw=all.filter(x=>!lineSt(x.r,x.i)).sort((a,b)=>a.i-b.i),used=repProg._newDay===today()?repProg._newN||0:0;
  const d=due.slice(0,8);return d.concat(nw.slice(0,Math.max(0,Math.min(3-used,8-d.length))))}
function repMark(x,ok){
  const k=x.r.id+':'+x.i,isNew=!repProg[k],s=repProg[k]||{box:0,due:today()};
  if(isNew){if(repProg._newDay===today())repProg._newN=(repProg._newN||0)+1;else{repProg._newDay=today();repProg._newN=1}}
  let msg;
  if(!ok){s.box=0;s.due=dstr(dnum(today())+1);msg='Volverá mañana para que la fijes.'}
  else if(!isNew&&!srDue(s))msg='Bien. Esta línea no tocaba hoy, así que su próximo repaso no cambia.';
  else{const b=s.box||0;
    if(b>=SRI.length){s.box=SRI.length+1;s.due=dstr(dnum(today())+60);msg='¡Dominada! Volverá dentro de dos meses, para que no se te olvide.'}
    else{s.box=b+1;s.due=dstr(dnum(today())+SRI[b]);msg=`Volverá ${enDias(SRI[b])}.`}}
  repProg[k]=s;saveRep();return msg}
function startRepTrain(list){
  if(!list.length)return;cancel();clk=null;tab='coach';coachTo('progreso');setHash('entrenador');
  act={type:'rep',list:list.map(x=>Object.assign({},x,{learn:!lineSt(x.r,x.i)})),i:0};repLoad(0)}
function repLoad(i){const x=act.list[i];Object.assign(act,{i,x,mv:x.L.m.split(' '),k:0,bad:0,st:'opp',msg:'',res:''});loadStart();pc=x.r.side;hint=null;render();repStep()}
function repStep(){
  if(!act||act.type!=='rep')return;
  if(act.k>=act.mv.length){repEnd();return}
  if(T!==pc){act.st='opp';busy=true;render();later(()=>{busy=false;if(!act||act.type!=='rep')return;const m=uciMove(act.mv[act.k]);if(m)applyMove(m);act.k++;repStep()},act.k?450:650);return}
  act.st='ask';const em=uciMove(act.mv[act.k]);hint=act.x.learn&&em?{m:em}:null;render()}
function repMove(m){
  if(act.st!=='ask')return;const exp=act.mv[act.k];
  if(uci(m)===exp){applyMove(m);act.k++;act.msg='';hint=null;repStep();return}
  sel=-1;const em=uciMove(exp);if(!act.x.learn)act.bad++;
  act.msg=`En tu repertorio aquí se juega <b>${em?san(em,legal()):exp}</b>: la de la flecha. Juégala para seguir.`;hint=em?{m:em}:null;render()}
function repEnd(){
  act.st='ok';hint=null;const x=act.x;
  if(x.learn){act.res='Ahora repítela tú, sin flechas.';act.list.splice(act.i+1,0,Object.assign({},x,{learn:false}))}
  else{act.res=repMark(x,act.bad===0);hoyAdd('learn')}
  render()}
function repPanel(){
  const x=act.x,n=act.list.length;
  let h=`<button class="back" data-a="coach">← Volver al entrenador</button><p class="lg">Tu repertorio · ${act.i+1} de ${n}</p><h2>${x.L.n}</h2>`;
  const done=moves.map((m,j)=>(j%2?'':(j/2+1)+'.')+m.san).join(' ');
  if(act.st==='ok'){
    h+=`<p class="okm">${x.learn?'Así se juega esta línea.':act.bad?`Terminada, con ${act.bad===1?'un fallo':act.bad+' fallos'}.`:'¡Perfecta, sin fallos!'}</p><p class="pvl" style="font-weight:500">${done}</p><p class="ln">${x.L.idea}</p><p class="ln"><b>${act.res}</b></p>`;
    h+=`<div class="lact">${act.i<n-1?btn('repnext',x.learn?'Repetirla sin flechas':'Siguiente línea',1):btn('coach','Volver al entrenador',1)}${!x.learn&&legal().length?btn('fromhere','Seguir jugando desde aquí'):''}</div>`}
  else{
    h+=`<p class="ask">${x.learn?'Línea nueva: juega la jugada de la flecha y fíjate en el plan.':act.st==='opp'?'Juega el rival…':'Te toca. ¿Qué juegas en tu repertorio?'}</p>`;
    if(x.learn)h+=`<p class="ln">${x.L.idea}</p>`;
    if(act.msg)h+=`<p class="warn">${act.msg}</p>`;
    if(done)h+=`<p class="pvl" style="font-weight:500">${done}</p>`;
    if(!x.learn&&act.st==='ask'&&!act.msg)h+=`<div class="lact">${btn('rephint','No me acuerdo')}</div>`}
  return h}
// en las partidas: ¿sigues tu repertorio?
function repTrack(m){
  if(act||!game||game.duo||game.start)return;const R=game.rep;if(!R||R.st!=='in')return;
  const M=repMap(game.pc);if(!M){R.st='none';return}
  const n=M.get(keys[keys.length-2]),u=uci(m),mine=cOf(m.p)===game.pc;
  if(!n){R.st='end';return}
  if(mine){if(n.my&&u!==n.my){R.st='dev';R.ply=moves.length;R.exp=n.mySan;toast(`Te has salido de tu repertorio: aquí juegas ${n.mySan}.`);return}if(!n.my){R.st='end';return}}
  else if(!n.opp.has(u)){R.st=moves.length===1?'none':'opp';R.ply=moves.length;if(R.st==='opp')toast('La máquina se sale de tu repertorio: a partir de aquí, piensa tú.');return}
  if(!M.get(keys[keys.length-1])){R.st='end';R.ply=moves.length;toast('Fin de tu preparación en esta línea: ¡a jugar!')}}
function repBook(){
  if(!game||game.duo||game.start||act||!game.rep||game.rep.st!=='in')return null;
  const M=repMap(pc),n=M&&M.get(key());if(!n||!n.opp.size||Math.random()<.2)return null;
  const o=[...n.opp];return uciMove(o[Math.floor(Math.random()*o.length)])}
function repCard(){
  const ch=repChosen();let x=`<article class="card" id="repCardEl"><h2>Tu repertorio de aperturas</h2>`;
  if(repUI==='choose'){
    x+=`<p class="sub">Elige qué quieres jugar. Cada línea se aprende con flechas, luego la repites tú y vuelve a los 1, 3, 7 y 21 días. En tus partidas la máquina seguirá tus líneas.</p>`;
    for(const g of REPG){x+=`<p class="lab" style="margin-top:14px">${g.t}</p><div class="topics">`;
      for(const id of g.ids.concat([''])){const r=id&&repById(id),on=(repSel[g.k]||'')===id;
        x+=`<button class="topic${on?' hecho':''}" data-a="repsel" data-g="${g.k}" data-id="${id}"><span class="tick">${on?'✓':''}</span><span class="tt">${r?r.name:'Ninguno'}${r?`<small>${r.desc} ${r.lines.length} líneas.</small>`:''}</span></button>`}
      x+='</div>'}
    return x+`<div class="lact" style="margin-top:12px">${btn('repok','Listo',1)}</div></article>`}
  if(!ch.length)return x+`<p class="sub">Aprende qué jugar en la apertura con blancas y con negras: líneas cortas, revisadas con Stockfish, que se te quedan si las repasas de vez en cuando.</p><div class="lact">${btn('repch','Elegir mi repertorio',1)}</div></article>`;
  const T0=repToday();
  for(const r of ch){const st=r.lines.map((_,i)=>lineSt(r,i)),ok=st.filter(s=>s&&s.box>=1).length,ms=st.filter(s=>s&&s.box>SRI.length).length;
    x+=`<div class="repr"><b>${r.side==='w'?'Blancas':'Negras'}: ${r.name}</b><span>${ok} de ${r.lines.length} líneas aprendidas${ms?` · ${ms} dominadas`:''}</span><div class="rbar"><i style="width:${Math.round(100*ok/r.lines.length)}%"></i></div></div>`}
  x+=`<div class="lact" style="margin-top:12px">${T0.length?btn('reptrain',`Entrenar (${T0.length})`,1):''}${btn('replist',repUI==='list'?'Ocultar líneas':'Ver líneas')}${btn('repch','Cambiar')}</div>`;
  if(!T0.length)x+=`<p class="note">Todo al día por hoy. Mañana vuelve lo que toque repasar.</p>`;
  if(repUI==='list')for(const r of ch){x+=`<p class="lab" style="margin-top:14px">${r.name}</p><div class="topics">`;
    r.lines.forEach((L,i)=>{const s=lineSt(r,i),tk=!s?'·':s.box>SRI.length?'✓':s.box||'!';
      x+=`<button class="topic${s&&s.box>SRI.length?' hecho':''}" data-a="repone" data-id="${r.id}" data-i="${i}"><span class="tick" title="${!s?'Nueva':s.box>SRI.length?'Dominada':'Aprendiendo'}">${tk}</span><span class="tt">${L.n}<small>${lineSan(r,i)}</small></span></button>`});
    x+='</div>'}
  return x+'</article>'}

