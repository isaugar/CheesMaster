// ---------- eventos ----------
let drag=null,noClickUntil=0;
const clearGhosts=()=>document.querySelectorAll('.ghost').forEach(g=>g.remove());
// arrastrar piezas: sin redibujar el tablero mientras se arrastra (en Android el toque queda enganchado
// a la casilla donde empezó) y limpiando cualquier figura flotante que pudiera quedar suelta
$('board').addEventListener('pointerdown',e=>{
  if(act&&act.type==='ana'&&(act.draw||e.button===2)&&e.isPrimary!==false){const b=e.target.closest('[data-sq]');if(b){e.preventDefault();anaDraw={from:+b.dataset.sq,id:e.pointerId}}return}
  if(udOk()&&(uDr.on||e.button===2)&&e.isPrimary!==false){const b=e.target.closest('[data-sq]');if(b){e.preventDefault();anaDraw={from:+b.dataset.sq,id:e.pointerId,u:1,c:e.shiftKey?'#d0453a':e.altKey?'#2f6fed':'#2f9e44'}}return}
  if(e.button>0||e.isPrimary===false)return;
  if(act&&act.type==='coord'){const b=e.target.closest('[data-sq]');if(b){e.preventDefault();coordTap(+b.dataset.sq)}return}
  if(act&&act.type==='vb'&&act.mode==='peligro'){const b=e.target.closest('[data-sq]');if(b){e.preventDefault();vbTap(+b.dataset.sq)}return}
  if(act&&act.type==='cmb'){const b=e.target.closest('[data-sq]');if(b){e.preventDefault();cmbTapSq(+b.dataset.sq)}return}
  if(drag){clearGhosts();drag=null}
  const b=e.target.closest('[data-sq]');if(!b||!canMove())return;const sq=+b.dataset.sq;
  if(!B[sq]||cOf(B[sq])!==T)return;drag={from:sq,x:e.clientX,y:e.clientY,on:false,id:e.pointerId}});
document.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;if(!canMove()){drag=null;return}
    drag.on=true;sel=drag.from;clearGhosts();
    const bd=$('board'),r=bd.getBoundingClientRect(),w=r.width/8,g=document.createElement('div');
    g.className='ghost';g.style.width=g.style.height=w+'px';g.innerHTML=glyph(B[drag.from]);document.body.appendChild(g);drag.g=g;drag.w=w;
    const f=bd.querySelector(`[data-sq="${drag.from}"]`);if(f)f.classList.add('sel','dragfrom');
    for(const m of legal().filter(m=>m.f===drag.from)){const t=bd.querySelector(`[data-sq="${m.t}"]`);if(t){t.classList.add('tg');if(B[m.t]||m.fl===1)t.classList.add('cap')}}}
  drag.g.style.transform=`translate(${e.clientX-drag.w/2}px,${e.clientY-drag.w*.62}px) scale(1.12)`;e.preventDefault()},{passive:false});
document.addEventListener('pointerup',e=>{if(!anaDraw||e.pointerId!==anaDraw.id)return;const d=anaDraw;anaDraw=null;noClickUntil=Date.now()+200;
  const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest('#board [data-sq]');if(d.u){if(udOk())udShape(d.from,t?+t.dataset.sq:d.from,d.c)}else if(act&&act.type==='ana')anaShape(d.from,t?+t.dataset.sq:d.from)});
document.addEventListener('pointercancel',()=>{anaDraw=null});
$('board').addEventListener('contextmenu',e=>{if(act&&act.type==='ana'||udOk()&&e.target.closest&&e.target.closest('#board'))e.preventDefault()});
const endDrag=e=>{
  if(!drag||(e&&e.pointerId!=null&&e.pointerId!==drag.id))return;const d=drag;drag=null;clearGhosts();
  if(!d.on)return;noClickUntil=Date.now()+150;
  const el=e&&e.type==='pointerup'?document.elementFromPoint(e.clientX,e.clientY):null,t=el&&el.closest('#board [data-sq]');
  if(t&&canMove()){const to=+t.dataset.sq,c=movesTo(legal(),d.from,to);if(c.length){if(c.length>1){promo=c;render()}else userMove(c[0]);return}}
  sel=-1;render()};
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);
window.addEventListener('blur',()=>{if(drag)endDrag({type:'cancel'})});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&drag)endDrag({type:'cancel'})});
$('board').addEventListener('click',e=>{
  if(Date.now()<noClickUntil||uDr.on&&udOk()||act&&act.type==='ana'&&act.draw||act&&act.type==='coord'||act&&act.type==='vb'&&act.mode==='peligro')return;
  const a=e.target.closest('[data-act]');
  if(a){if(a.dataset.act==='resgo'){const c=$('endCard');if(c&&!c.hidden){c.scrollIntoView({behavior:'smooth',block:'start'});c.focus({preventScroll:true})}return}
    if(a.dataset.act==='resreto'){retoTh=a.dataset.v;store.set('retoTh',retoTh);autoAna=null;startReto();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a.dataset.act==='endmin'){endV.min=true;render();const b=document.querySelector('[data-a="endmax"]');if(b)b.focus();return}
  if(a.dataset.act==='casa'){casaShow(true);return}if(a.dataset.act==='sop'){sopGo(a.dataset.v);return}if(a.dataset.act==='jefe'){jefeGo(+a.dataset.v);return}if(a.dataset.act==='rpgmap'){rpgShow(false);cancel();clk=null;act=null;tab='ruta';rutaV='niv';store.set('rutaV',rutaV);setHash('ruta');render();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a.dataset.act==='analyze'&&games[0]){const g=games[0],E=autoAna===g?errPlies(g):[];if(E.length)reviewErr(g,E[0]);else openReview(g);return}
  if(a.dataset.act==='reserr'&&games[0]){const g=games[0],k=a.dataset.k,E=errPlies(g,k==='grave'?['grave']:k==='menor'?['error','impre']:null);reviewErr(g,k==='p'?+a.dataset.p:E[0]);return}if(a.dataset.act==='pgn'){copyText(pgnNow());return}if(a.dataset.act==='replaypos'&&game&&game.hist){histStart(game.hist);return}if(a.dataset.act==='replaypos'&&game&&game.from){const f=game.from;playFrom(f.fen,f.side,f.label);return}if(a.dataset.act==='tourgo'){tourPlay();return}if(a.dataset.act==='tourv'){rivOn=true;store.set('rivOn',true);rivSt.tab='tour';rivSave();render();const v=$('vsRiv');if(v)v.scrollIntoView({behavior:'smooth',block:'start'});return}if(a.dataset.act==='rivre'&&game&&game.riv){rivSt.sel=game.riv;rivSave();newGame();return}if(a.dataset.act==='new')newGame(gameExam&&over&&over.indexOf('Has ganado')<0?gameExam:0);if(a.dataset.act==='nopromo'){promo=null;sel=-1;render()}return}
  const pb=e.target.closest('[data-pr]');
  if(pb&&promo){const m=promo.find(x=>x.pr.toLowerCase()===pb.dataset.pr);if(m)userMove(m);return}
  const b=e.target.closest('[data-sq]');if(b&&ppSqClick(+b.dataset.sq))return;if(!b||!canMove())return;
  const sq=+b.dataset.sq,L=legal();
  if(sel>=0){const c=movesTo(L,sel,sq);if(c.length){if(c.length>1){promo=c;render()}else userMove(c[0]);return}}
  sel=(B[sq]&&cOf(B[sq])===T&&sel!==sq)?sq:-1;render()});
// en Chess960 el enroque se hace llevando el rey encima de su torre; también vale soltarlo en su casilla final
const movesTo=(L,f,t)=>{const c=L.filter(m=>m.f===f&&m.t===t);return c.length?c:L.filter(m=>m.f===f&&m.rf!=null&&m.kd===t)};
function userMove(m){
  promo=null;
  if(!act&&antWait&&T!==pc){antGuess(m);return}
  if(!act){
    if(isDuo()){applyMove(m);if(!over)pc=T;render();return}
    const before=snap(),k=key(),played=uci(m);applyMove(m);render();
    const next=()=>{if(!over&&T!==pc){if(antOn()){antWait=true;antMsg=null;render()}else engineMove()}};
    if(liveOn()&&!over)liveJudge(before,k,played,next);else{liveMsg=null;next()}
    return}
  if(act.type==='pp')return ppMove(m);
  if(act.type==='line'){const ex=lineExpected();if(ex&&ex.f===m.f&&ex.t===m.t)lineDone(ex);else{act.wrong=true;sel=-1;render()}return}
  if(act.type==='ej')return exMove(m);
  if(act.type==='rep')return repMove(m);
  if(act.type==='prac')return pracMove(m);
  if(act.type==='fin')return finMove(m);
  if(act.type==='gm')return gmMove(m);
  if(act.type==='ana')return anaMove(m);
  if(act.type==='vb')return vbMove(m);
  if(act.type==='amz')return amzMove(m);
  if(act.type==='sim')return simMove(m);
  if(act.type==='exp')return expMove(m)}
$('hint').addEventListener('click',e=>{if(e.target.closest('[data-act="play"]')&&hint&&!busy){const m=hint.m;applyMove(m);render();if(!over&&T!==pc)engineMove()}});
$('bHint').addEventListener('click',askHint);
$('bUndo').addEventListener('click',undo);
$('bNew').addEventListener('click',()=>newGame());
document.addEventListener('input',e=>{if(e.target.id==='bkIn')bk.text=e.target.value;if(e.target.id==='impUser')imp.user=e.target.value;if(e.target.id==='impText')impUI.text=e.target.value;if(e.target.id==='clUser')clUI.user=e.target.value;if(e.target.id==='expUser')expUI.user=e.target.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='impUser'){e.preventDefault();impRun()}if(e.key==='Enter'&&e.target.id==='clUser'){e.preventDefault();cloneMake()}if(e.key==='Enter'&&e.target.id==='expUser'){e.preventDefault();expFetch()}});
$('bkFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>8e6){bk.err='Ese archivo es demasiado grande para ser una copia.';render();return}f.text().then(bkLoad,()=>{bk.err='No se ha podido leer el archivo.';render()})});
$('eloR').addEventListener('input',e=>{if(coach.auto&&coach.elo!=null){render();return}// con «Según tu Elo» el nivel no se toca
  prof=+e.target.value;if(game&&!over&&moves.length>game.base)game.aids=true;saveCfg();render()});
$('segTc').addEventListener('click',e=>{const b=e.target.closest('[data-tc]');if(!b||b.disabled)return;const v=+b.dataset.tc;if(v===tcI&&tab==='play'&&!act&&!moves.length)return;tcI=v;store.set('tc',tcI);newGame()});
$('segQ').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const v=+b.dataset.q;if(v===(live?1:ant?2:0)&&tab==='play'&&!act)return;live=v===1;ant=v===2;store.set('qmode',live);store.set('antMode',ant);newGame()});
$('segVar').addEventListener('click',e=>{const b=e.target.closest('[data-var]');if(!b||b.disabled)return;const v=b.dataset.var;if(v===vari&&tab==='play'&&!act&&!moves.length)return;vari=v;store.set('vari',vari);newGame()});
$('segVs').addEventListener('click',e=>{const b=e.target.closest('[data-vs]');if(!b)return;const v=+b.dataset.vs;if(v===(duo?1:rivOn?2:0)&&tab==='play'&&!act)return;duo=v===1;rivOn=v===2;store.set('duo',duo);store.set('rivOn',rivOn);newGame()});
$('segCol').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;cfgPc=b.dataset.c;saveCfg();newGame()});
$('segMode').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;saveCur();
  if(m==='play'){if(tab!=='play'||act)goPlay()}
  else if(m==='ruta'){cancel();clk=null;tab='ruta';act=null;setHash('ruta');render()}
  else if(m==='reto'){if(!(tab==='reto'&&act))startReto()}
  else if(m==='coach'){cancel();clk=null;tab='coach';act=null;setHash('entrenador');render()}});
document.addEventListener('click',e=>{
  saveCur();
  if(hoyOpen&&e.target.id==='hoyDlg'){hoyShow(false);return}
  if(e.target.closest('[data-a="rsclose"]')){resSheetClose();return}
  if(rpgUI.open&&e.target.id==='rpgDlg'){rpgShow(false);return}
  if(casaUI.open&&e.target.id==='casaDlg'){casaShow(false);return}
  if(aboutUI.open&&e.target.id==='aboutDlg'){aboutShow(false);return}
  if(rpgMod&&e.target.id==='lvDlg'){rpgModalClose();return}
  const g0=e.target.closest('[data-graph]');if(g0&&act&&act.type==='review'){const r=g0.getBoundingClientRect();reviewGo(Math.round((e.clientX-r.left)/r.width*act.g.moves.length));return}
  const pl=e.target.closest('[data-ply]');if(pl&&act&&act.type==='review'){reviewGo(+pl.dataset.ply);return}
  const t=e.target.closest('[data-tp],[data-exam],[data-examg],[data-a],[data-line],[data-th],[data-fin],[data-gm],[data-estr]');if(!t||t.closest('#board'))return;
  if(t.dataset.estr){estrOpen(t.dataset.estr);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.gm){startGm(t.dataset.gm);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.fin){startFin(t.dataset.fin);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.tp){startTopic(+t.dataset.lv,t.dataset.tp);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.exam){startExam(+t.dataset.exam);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.examg){newGame(+t.dataset.examg);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.line){const back=act&&act.type==='ej'?[act.level,act.topic]:act&&act.back?act.back:null;startLine(+t.dataset.line,back);return}
  if(t.dataset.th&&!t.dataset.a){retoTh=t.dataset.th;store.set('retoTh',retoTh);startReto();return}
  const a=t.dataset.a;
  if(a==='rpg'){rpgShow(!rpgUI.open);return}
  if(a==='about'){aboutShow(true);return}
  if(a==='metaed'){metaUI=true;render();const i=$('metaE');if(i)i.focus();return}
  if(a==='metax'){metaUI=false;render();return}
  if(a==='metago'){const e=Math.round(+($('metaE')||{}).value||0),d=+($('metaP')||{}).value||90;if(!(e>coach.elo)||e>2800){toast(`La meta tiene que estar por encima de tu Elo actual (${coach.elo}).`);return}
    const f=new Date();f.setDate(f.getDate()+d);meta={e,e0:coach.elo,d0:today(),f:`${f.getFullYear()}-${f.getMonth()+1}-${f.getDate()}`,ok:''};metaSave();metaUI=false;hoy&&(hoy.min=-1);render();toast(`Meta guardada: ${e} de Elo.`);return}
  if(a==='metadel'){meta=null;metaSave();metaUI=false;render();return}
  if(a==='aboutclose'){aboutShow(false);return}
  if(a==='endmax'){endV.min=false;render();const b=document.querySelector('[data-act="endmin"]');if(b)b.focus();return}
  if(a==='maz'){startMaz();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='mazx'){startReto();return}
  if(a==='mazd'){mazEnter(+t.dataset.v);return}
  if(a==='mazch'){mazPickChest(t.dataset.v);return}
  if(a==='mazit'){mazItem(t.dataset.v);return}
  if(a==='gri'){rpgShow(true,'gri');return}
  if(a==='gric'){rpgUI.gc=rpgUI.gc===t.dataset.v?null:t.dataset.v;render();rpgRefocus(`#rpgIn [data-a="gric"][data-v="${t.dataset.v}"]`);return}
  if(a==='grigo'){griGo(t.dataset.v);return}
  if(a==='sop'){sopGo(t.dataset.v);return}
  if(a==='estl'){cancel();clk=null;act=null;estUI=true;trpUI=false;tab='reto';setHash('desafios');const S=EST.find(s=>!estP[s.id])||EST[0];loadStart(S.fen);pc='w';render();const c=$('cardReto');if(c)c.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
  if(a==='estx'){estUI=false;startReto();return}
  if(a==='trpl'){cancel();clk=null;act=null;trpUI=true;estUI=false;tab='reto';setHash('desafios');loadStart();pc='w';render();const c=$('cardReto');if(c)c.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
  if(a==='trpx'){trpUI=false;startReto();return}
  if(a&&a.startsWith('trpgo:')){const[,id,md]=a.split(':');startTrp(id,md==='evi'?'evi':'pon');return}
  if(a&&a.startsWith('estgo:')){startEst(a.slice(6));return}
  if(a==='casa'){casaShow(true);return}
  if(a==='casaclose'){casaShow(false);return}
  if(a==='casaadd'){casaKeep();if(casaUI.names.length<8)casaUI.names.push('');render();const i=$('cp'+(casaUI.names.length-1));if(i)i.focus();return}
  if(a==='casadel'){casaKeep();casaUI.names.splice(+t.dataset.v,1);render();return}
  if(a==='casafmt'){casaKeep();casaUI.fmt=t.dataset.v==='ko'?'ko':'liga';render();rpgRefocus(`#casaIn [data-a="casafmt"][data-v="${casaUI.fmt}"]`);return}
  if(a==='casav'){casaKeep();casaUI.v=t.dataset.v==='2'?2:1;render();rpgRefocus(`#casaIn [data-a="casav"][data-v="${casaUI.v}"]`);return}
  if(a==='casago'){casaStart();return}
  if(a==='casaplay'){casaPlay(+t.dataset.r,+t.dataset.k);return}
  if(a==='casapick'){casaUI.pick=casaUI.pick===t.dataset.v?null:t.dataset.v;render();return}
  if(a==='casares'){casaSet(+t.dataset.r,+t.dataset.k,t.dataset.v);render();return}
  if(a==='casapass'){casaSet(+t.dataset.r,+t.dataset.k,'½',+t.dataset.v);render();return}
  if(a==='casaend1'){casaUI.end=true;render();return}
  if(a==='casaend0'){casaUI.end=false;render();return}
  if(a==='casaend'){casa=null;store.set('casa',null);casaUI.end=false;casaUI.pick=null;render();const h=$('casaT');if(h)h.focus();return}
  if(a==='rpgclose'){rpgShow(false);return}
  if(a==='rpgtab'){rpgUI.tab=t.dataset.v;render();rpgRefocus(`#rpgIn [data-a="rpgtab"][data-v="${rpgUI.tab}"]`);return}
  if(a==='rpgeqt'){rpgUI.eq=t.dataset.v;render();rpgRefocus(`#rpgIn [data-a="rpgeqt"][data-v="${rpgUI.eq}"]`);return}
  if(a==='rpgeq'){const k=t.dataset.k,it=rwList(k).find(x=>x.id===t.dataset.v);if(!it||!rpg)return;if(!rpgHas(it)){toast(it.reg?`Se consigue venciendo al jefe ${regDe(REG[it.reg-1])}.`:`Se desbloquea en el nivel ${it.lv}.`);return}
    rpg.eq[k]=it.id;rpgSave();rpgApply();render();rpgRefocus(`#rpgIn [data-a="rpgeq"][data-k="${k}"][data-v="${it.id}"]`);return}
  if(a==='rpgg'){rpg.g=t.dataset.v==='f'?'f':'m';rpgSave();render();rpgRefocus(`#rpgIn [data-a="rpgg"][data-v="${rpg.g}"]`);return}
  if(a==='rpgon'){rpgOn=!rpgOn;store.set('rpgOn',rpgOn);if(!rpgOn&&rpgUI.open)rpgShow(false);toast(rpgOn?'Modo aventura activado.':'Modo aventura desactivado. Lo puedes activar de nuevo en Jugar.');render();return}
  if(a==='rpgmap'){rpgShow(false);cancel();clk=null;act=null;tab='ruta';rutaV='niv';store.set('rutaV',rutaV);setHash('ruta');render();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='regop'){const n=+t.dataset.v;if(rutaOpen.has(n))rutaOpen.delete(n);else rutaOpen.add(n);render();const b=document.querySelector(`[data-a="regop"][data-v="${n}"]`);if(b)b.focus({preventScroll:!rutaOpen.has(n)});if(!rutaOpen.has(n)){const el=$('reg-'+n);if(el&&el.getBoundingClientRect().top<0)el.scrollIntoView({block:'start'})}return}
  if(a==='regto'){if(+t.dataset.v!==recLevel()&&!rutaOpen.has(+t.dataset.v)){rutaOpen.add(+t.dataset.v);render()}const el=$('reg-'+t.dataset.v);if(el){el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});el.focus({preventScroll:true})}return}
  if(a==='jefe'){if(t.getAttribute('aria-disabled')==='true'){toast('Primero aprueba el examen de la región.');return}jefeGo(+t.dataset.v);return}
  if(a==='lvok'){rpgModalClose();return}
  if(a==='lvgo'){rpgModalClose();rpgShow(true,'ficha');return}
  if(a==='lveq'){const q=rpgModalOpen.eq;rpgModalClose();if(q)rpgUI.eq=q;rpgShow(true,'eq');return}
  if(a==='ruta'){cancel();act=null;tab='ruta';rutaV='niv';store.set('rutaV',rutaV);setHash('ruta');render();return}
  if(a==='rv'){rutaV=['fin','estr'].includes(t.dataset.v)?t.dataset.v:'niv';store.set('rutaV',rutaV);setHash(rutaV==='fin'?'finales':rutaV==='estr'?'estructuras':'ruta');render();return}
  if(a==='estrx'){cancel();act=null;loadStart();tab='ruta';rutaV='estr';setHash('estructuras');render();return}
  if(a==='estrside'&&act&&act.type==='estr'){act.side=t.dataset.v==='b'?'b':'w';pc=act.side;render();return}
  if(a==='estrplay'&&act&&act.type==='estr'){const E=ESTR.find(x=>x.id===act.id),sd=act.side;if(playFrom(E.fen,sd,`la estructura «${E.t}»`)===false)return;game.estr=E.id;render();return}
  if(a==='estrana'&&act&&act.type==='estr'){const E=ESTR.find(x=>x.id===act.id);startAna(E.fen,[],0,act.side);return}
  if(a==='finback'){cancel();act=null;tab='ruta';rutaV='fin';store.set('rutaV',rutaV);setHash('finales');render();return}
  if(a==='fintech'&&act&&act.type==='fin'){e.preventDefault();act.techOpen=!act.techOpen;render();return}
  if(act&&act.type==='fin'){if(a==='finhint')finHint();else if(a==='finundo')finUndo();else if(a==='fingo')finGoOn();else if(a==='finre')startFin(act.id,act.pi);else if(a==='finother')startFin(act.id,(act.pi+1+Math.floor(Math.random()*(act.F.pos.length-1)))%act.F.pos.length);else if(a==='finnext'){const nx=finNext(act.id);if(nx){startFin(nx.id);window.scrollTo({top:0,behavior:'smooth'})}}if(/^fin/.test(a))return}
  if(a==='morereto'){retoTh=t.dataset.th;store.set('retoTh',retoTh);startReto();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='daily'){startReto(true);return}
  if(a==='rush'){startRush();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='gmlist'){gmList();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='gmx'){startReto();return}
  if(a==='gmhint'){gmHint();return}
  if(a==='gmre'&&act&&act.type==='gm'&&act.id){startGm(act.id);return}
  if(a==='fromhere'&&act&&act.type==='gm'&&act.G){playFrom(toFen(),pc,'la partida de '+act.M);return}
  if(a==='rushx'){if(act&&act.kind==='rush')act.rush.end='x';startReto();return}
  if(a==='antskip'){antSkip();return}
  if(a==='expw'||a==='expb'){startExp(a==='expb'?'b':'w');window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='exp'){
    if(a==='expx'){cancel();act=null;tab='coach';coachTo('partidas');setHash('entrenador');loadStart();render();return}
    if(a==='expcol'){const c=t.dataset.v==='b'?'b':'w';store.set('expCol',c);act.col=c;pc=c;act.line=[];expLoad();return}
    if(a==='expmv'){act.line=moves.map(uci).concat(t.dataset.u);expLoad();return}
    if(a==='expto'){act.line=act.line.slice(0,+t.dataset.i||0);expLoad();return}
    if(a==='expsf'){expAsk();return}
    if(a==='expmore'){e.preventDefault();expUI.open=!expUI.open;render();return}
    if(a==='expsite'){expUI.site=t.dataset.v==='chesscom'?'chesscom':'lichess';expUI.err='';render();return}
    if(a==='expgo'){expFetch();return}
    if(a==='expclr'){expG=[];store.set('expG',expG);expIdx=null;expUI.msg='';render();return}}
  if(a==='wrap'){wrapOpen();return}
  if(a==='ses'){if(ses&&!ses.done){sesGo();return}sesStart();return}
  if(a==='sesnext'){sesNext();return}
  if(a==='sesx'){sesEnd();return}
  if(a==='perfgo'){const k=t.dataset.k,g=PERF_GO[k]&&PERF_GO[k][0];
    if(g==='reto'){loadStart();startReto()}else if(g==='vis')visIntro();else if(g==='vb')vbIntro();else if(g==='val')valIntro();
    else if(g==='perffin'){cancel();act=null;loadStart();tab='ruta';rutaV='fin';setHash('finales');render()}
    else if(g==='perfrep'){if(repChosen().length&&repToday){startRepTrain(repToday())}else{const el=$('repCardEl');if(el)el.scrollIntoView({behavior:'smooth'});return}}
    window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='cmb'){cmbIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='cmb'){
    if(a==='cmbx'){clearInterval(cmbTick);cancel();startReto();return}
    if(a==='cmbgo'){cmbStart();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='cmbp'){cmbAnswer(t.dataset.g==='1');return}}
  if(a==='val'){valIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='val'){
    if(a==='valx'){cancel();startReto();return}
    if(a==='valgo'){valStart();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='valp'){valAnswer(+t.dataset.k);return}
    if(a==='valnext'){valNext();return}}
  if(a==='hist'){histList();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='hist'){
    if(a==='histx'){cancel();startReto();return}
    if(a==='histlv'){const v=+t.dataset.v;if(HIST_LV.some(l=>l[0]===v)){histLv=v;store.set('histLv',v)}render();return}
    if(a==='histgo'){histStart(t.dataset.id);return}}
  if(a==='sim'){simIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='sim'){
    if(a==='simx'||a==='simquit'){simSave();cancel();act=null;simQ=[];simBusy=false;goPlay();return}
    if(a==='simset'){simSet=SIM_SETS.some(x=>x[0]===t.dataset.v)?t.dataset.v:'media';store.set('simSet',simSet);render();return}
    if(a==='simgo0'){simStart(null);window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='simres'&&act.saved){simStart(act.saved);window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='simgo'){simGo(+t.dataset.i);return}
    if(a==='simagain'){simIntro();return}
    if(a==='simrev'){const g=games.find(x=>x.id===+t.dataset.g);if(g){act=null;openReview(g)}return}}
  if(a==='rivtab'){rivSt.tab=['clon','odds','tour'].includes(t.dataset.v)?t.dataset.v:'liga';rivSave();render();return}
  if(a==='tournew'){tourNew();tourQ=false;render();return}
  if(a==='tourgo'){tourPlay();return}
  if(a==='tourquit'){if(!tourQ){tourQ=true;render();return}tour=null;tourQ=false;tourSave();render();return}
  if(a==='tourclose'){tour=null;tourSave();render();return}
  if(a==='osel'){if(ODDSM[t.dataset.id]){rivSt.osel=t.dataset.id;rivSave();render()}return}
  if(a==='clsel'){rivSt.csel=t.dataset.id;rivSave();render();return}
  if(a==='cldel'){clones=clones.filter(c=>c.id!==t.dataset.id);saveClones();if(rivSt.csel===t.dataset.id){rivSt.csel=null;rivSave()}render();return}
  if(a==='clsite'){clUI.site=t.dataset.v==='chesscom'?'chesscom':'lichess';store.set('clSite',clUI.site);clUI.err='';render();return}
  if(a==='clgo'){cloneMake();return}
  if(a==='rivsel'){const R=RIVM[t.dataset.id];if(R){rivSt.sel=R.id;rivSave();render()}return}
  if(a==='rivgo'){newGame();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='rushf'){const p=PUZ_BY[t.dataset.id];if(p){tab='reto';startEx({kind:'reto',list:[puzToEx(p)],puz:p,norate:true})}return}
  if(a==='liveundo'){undo();return}
  if(a==='peton'){petOn=!petOn;store.set('petOn',petOn);render();return}
  if(a==='petpoke'){petPoke();return}
  if(a==='snd'){snd=!snd;store.set('snd',snd);if(snd)sfx('move');render();return}
  if(a==='pgnnow'){copyText(pgnNow());return}
  if(a==='instgo'&&instEv){const ev=instEv;instEv=null;ev.prompt();ev.userChoice.then(c=>{if(c&&c.outcome==='accepted')store.set('instNo','x');render()},()=>render());return}
  if(a==='instno'){store.set('instNo',today());render();return}
  if(a==='eloset'){eloSet(+t.dataset.v);return}
  if(a==='elonum'){const v=+($('eloIn').value||0);if(!(v>=100&&v<=2800)){$('eloErr').hidden=false;$('eloErr').textContent='Escribe un número entre 100 y 2800.';return}eloSet(v);return}
  if(a==='eloskip'){coach.skip=true;eloUI=null;saveCoach();render();return}
  if(a==='eloadj'){eloUI='set';render();return}
  if(a==='elox'){eloUI=null;render();return}
  if(a==='elogo'){cancel();clk=null;act=null;tab='coach';coachTo('hoy');setHash('entrenador');eloUI='set';render();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='repch'){repUI='choose';render();return}
  if(a==='repok'){repUI=null;render();return}
  if(a==='replist'){repUI=repUI==='list'?null:'list';render();return}
  if(a==='repsel'){repSel[t.dataset.g]=t.dataset.id||null;RMC={};saveRep();render();return}
  if(a==='reptrain'){startRepTrain(repToday());window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='repone'){const r=repById(t.dataset.id),i=+t.dataset.i;if(r){startRepTrain([{r,i,L:r.lines[i]}]);window.scrollTo({top:0,behavior:'smooth'})}return}
  if(a==='repnext'&&act&&act.type==='rep'){repLoad(act.i+1);return}
  if(a==='rephint'&&act&&act.type==='rep'&&act.st==='ask'){act.bad++;const em=uciMove(act.mv[act.k]);hint=em?{m:em}:null;act.msg=`Se juega <b>${em?san(em,legal()):''}</b>: la de la flecha.`;render();return}
  if(a==='bkfile'||a==='bknow'){bkShare();return}
  if(a==='resreto'){retoTh=t.dataset.v;store.set('retoTh',retoTh);autoAna=null;startReto();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='reserr'&&games[0]){const g=games[0],k=t.dataset.k,E=errPlies(g,k==='grave'?['grave']:k==='menor'?['error','impre']:null);reviewErr(g,k==='p'?+t.dataset.p:E[0]);return}
  if(a==='bklater'){store.set('bkSnooze',dnum(today())+3);toast('Te lo recuerdo dentro de unos días.');render();return}
  if(a==='vb'||a==='vbint'){vbIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='amz'){amzIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='amz'){
    if(a==='amzx'||a==='amzquit'){cancel();startReto();return}
    if(a==='amzgo'){amzStart();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='amzcheck'){amzCheck();return}
    if(a==='amzun'&&act.st==='mark'){act.marks=act.marks.filter(x=>x.k!==t.dataset.k);srSay('Marca quitada.');render();return}
    if(a==='amzdef'){amzDef();return}
    if(a==='amzsol'&&act.st==='def'){act.st='sol';loadStart(act.list[act.i].fen);pc=act.me;render();return}
    if(a==='amznext'&&['res','defok','sol'].includes(act.st)){act.i++;if(act.i<act.list.length)amzLoad();else amzEnd();return}}
  if(act&&act.type==='vb'){
    if(a==='vbx'||a==='vbquit'){cancel();startReto();return}
    if(a==='vbm'){vbMode=VB_M.some(m=>m[0]===t.dataset.v)?t.dataset.v:'peligro';store.set('vbMode',vbMode);render();return}
    if(a==='vbgo'){vbStart();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='vbcheck'){vbCheck();return}
    if(a==='vbnext'&&act.shown){act.i++;vbLoad();return}
    if(a==='vbend'&&act.shown){vbEnd();return}}
  if(a==='vis'||a==='visint'){visIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='vis'){
    if(a==='visx'){cancel();startReto();return}
    if(a==='visl'){visL=+t.dataset.v||1;store.set('visL',visL);render();return}
    if(a==='visgo'){visStart();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='visp'){visPick(t.dataset.v);return}
    if(a==='visno'){visPick(null);return}
    if(a==='visnext'){if(act.i+1<act.list.length){act.i++;act.shown=false;visLoad()}else visEnd();return}}
  if(a==='coord'||a==='coint'){coordIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='coord'){
    if(a==='coordx'){cancel();clearInterval(act.tm);startReto();return}
    if(a==='com'){coMode=t.dataset.v==='name'?'name':'find';store.set('coMode',coMode);render();return}
    if(a==='cos'){coSide=['w','b','r'].includes(t.dataset.v)?t.dataset.v:'w';store.set('coSide',coSide);if(coSide!=='r')pc=coSide;render();return}
    if(a==='cogo'){clearInterval(act.tm);coordStart();return}
    if(a==='coquit'){act.end=Date.now();coordEnd();return}
    if(a==='coopt'){coordPick(+t.dataset.v);return}}
  if(a==='ana'){startAna(over&&!act&&moves.length?fen0():null,over&&!act?moves.map(uci):[],null,pc);window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='ana'){
    if(a==='anaback'){cancel();act=null;goPlay();return}
    if(a==='anap'){act.path=t.dataset.p?t.dataset.p.split('.').map(Number):[];anaSync();anaGo(act.path.length);return}
    if(a==='anaprom'){anaPromote();return}if(a==='anadel'){anaDelete();return}
    if(a==='anadraw'){act.draw=!act.draw;sel=-1;render();return}if(a==='anacol'){act.col=Math.max(0,Math.min(ANA_COL.length-1,+t.dataset.i||0));render();return}if(a==='anaclr'){const n=anaNode(act.path);if(n)n.sh=[];render();return}
    if(a==='anago'){anaGo(+t.dataset.i);return}if(a==='anago0'){anaGo(0);return}if(a==='anaprev'){anaGo(act.cur-1);return}if(a==='ananext'){anaGo(act.cur+1);return}if(a==='anaend'){anaGo(act.line.length);return}
    if(a==='analine'){const l=act.lines&&act.lines[+t.dataset.i],m=l&&uciMove(l.u);if(m)anaMove(m);return}
    if(a==='anaflip'){pc=pc==='w'?'b':'w';render();return}
    if(a==='anaeng'){anaEng=!anaEng;store.set('anaEng',anaEng);cancel();anaRun();return}
    if(a==='anafen'){copyText(toFenN(),'FEN copiado.','FEN de la posición');return}
    if(a==='anapgn'){copyText(anaPgnTree(),'PGN copiado, con las variantes.','El análisis en PGN');return}
    if(a==='anaplay'){playFrom(toFenN(),T,'el tablero de análisis');return}
    if(a==='anaset'){e.preventDefault();act.setup=!act.setup;render();return}
    if(a==='anaload'){anaLoad(($('anaIn')||{}).value);return}
    if(a==='ana0'){startAna(null,[],0,'w');return}}
  if(a==='rvana'&&act&&act.type==='review'){const g=act.g;startAna(g.start,g.moves,act.sel,g.pc);window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='ejana'&&act&&act.type==='ej'){startAna(fen0(),moves.map(uci),moves.length,pc);window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='stf'){stF=t.dataset.v;store.set('stF',stF);render();return}
  if(a==='logall'){logUI=!logUI;render();return}
  if(a==='trfgo'){trfMake();return}
  if(a==='trfbig'){trf.big=!trf.big;render();return}
  if(a==='trfcopy'){copyText(trf.link,'Enlace copiado. Envíatelo y ábrelo en el otro dispositivo.','Tu enlace');return}
  if(a==='trfshare'){navigator.share({title:'Mi progreso en Ajedraco',text:'Ábrelo en el otro dispositivo para cargar mi progreso de Ajedraco.',url:trf.link}).catch(()=>{});return}
  if(a==='trfyes'&&trfIn){const o=trfIn;trfIn=null;trfShow();bkRestore(o);return}
  if(a==='trfno'){trfIn=null;trfShow();return}
  if(a==='impopen'){impUI.open=true;impUI.msg='';impUI.err='';render();const el=$('impUser');if(el)el.focus();return}
  if(a==='impclose'){impUI.open=false;render();return}
  if(a==='impsite'){imp.site=t.dataset.v;impUI.err='';impUI.msg='';saveImp();render();return}
  if(a==='impme'){imp.me=t.dataset.v;saveImp();render();return}
  if(a==='impgo'){impRun();return}
  if(a==='bkcode'){bkCode().then(c=>{copyText(c,'Código copiado. Pégalo en una nota o envíatelo para guardarlo.','Tu copia de seguridad');bkMark();render()});return}
  if(a==='bkrest'){bk.mode='restore';bk.err='';render();return}
  if(a==='bkx'){bk={mode:null,text:'',err:'',pend:null,busy:false};render();return}
  if(a==='bkpick'){$('bkFile').value='';$('bkFile').click();return}
  if(a==='bkgo'){bkLoad(bk.text);return}
  if(a==='bkyes'&&bk.pend){bkRestore(bk.pend);return}
  if(a==='wipe'){bk={mode:'wipe',text:'',err:'',pend:null,busy:false};render();return}
  if(a==='wipeyes'){for(const k of bkKeys())localStorage.removeItem(k);bkDone=true;location.reload();return}
  if(a==='mvrev'){const g=games[0];if(g){openReview(g);reviewGo(+t.dataset.ply);window.scrollTo({top:0,behavior:'smooth'})}return}
  if(a==='rot'){duoRot=!duoRot;store.set('duoRot',duoRot);render();return}
  if(a==='hoy'){hoyShow(false);rpgShow(false);hoyGo(t.dataset.k);return}
  if(a==='hoymin'){hoyMin=+t.dataset.v;store.set('hoyMin',hoyMin);render();return}
  if(a==='hoygo'){hoyShow(true);return}
  if(a==='hoyclose'){hoyShow(false);return}
  if(a==='fromhere'&&act&&act.type==='rep'){playFrom(toFen(),pc,'tu repertorio');return}
  if(a==='fromhere'&&act&&act.type==='ej'){const L=act.kind==='reto'?'este desafío':act.kind==='repaso'?'tu error':'el ejercicio';playFrom(toFen(),pc,L);return}
  if(a==='rvplay'&&act&&act.type==='review'){playFrom(toFen(),act.g.pc,'tu partida');return}
  if(a==='fenw'||a==='fenb'){const f=$('fenIn').value.trim(),err=fenError(f);$('fenErr').hidden=!err;$('fenErr').textContent=err||'';if(!err)playFrom(f,a==='fenw'?'w':'b','tu FEN');return}
  if(a==='pgnclose'){$('pgnDlg').hidden=true;return}
  if(a==='pgn'&&act&&act.type==='review'){const g=act.g;copyText(pgnOf(g.start,g.moves,g.res,g.pc,g.opp,g.date,g.tc,g.names,g.src?[SRCN[g.src],g.url||SRCN[g.src]]:null));return}
  if(a==='coach'){cancel();act=null;tab='coach';setHash('entrenador');render();return}
  if(a==='gf'){const k=t.dataset.k;gF[k]=k==='na'?!!t.dataset.v:t.dataset.v;render();return}
  if(a==='gall'){gAll=!gAll;render();if(!gAll){const h=[...document.querySelectorAll('#coach h2')].find(x=>x.textContent==='Tus partidas');if(h)h.scrollIntoView({block:'start'})}return}
  if(a==='casch'){cas.pet.ch=t.dataset.v;casSave();casUI.tip=petT('start',0,null,petChMain());casUI.tipT=Date.now();sfx('pet');render();return}
  if(a==='casv'){if(CASV_K.includes(t.dataset.v)){casV=t.dataset.v;store.set('casV',casV)}render();rpgRefocus(`#rpgIn [data-a="casv"][data-v="${casV}"]`);const s=$('segCas');if(s&&s.getBoundingClientRect().top<0)s.scrollIntoView({block:'start'});return}
  if(a==='decbuy'){decoBuy(t.dataset.v);return}
  if(a==='merbuy'){merBuy(t.dataset.v);return}
  if(a==='castrick'){casTrick(t.dataset.v);return}
  if(a==='histcap'){histShow(+t.dataset.v);return}
  if(a==='cascomp'){casCompSet(t.dataset.v);return}
  if(a==='casexp'){casExpGo(+t.dataset.v);return}
  if(a==='casexpx'){casExpCall();return}
  if(a==='caschest'){casChest();return}
  if(a==='casup'){casUp(t.dataset.v);return}
  if(a==='casfeed'){casFeed(t.dataset.v);return}
  if(a==='casbuy'){casBuy(t.dataset.v);return}
  if(a==='caspet'){casPet();return}
  if(a==='ppgo'){ppStart(+t.dataset.v||0,0);return}
  if(a==='ppnext'&&act&&act.type==='pp'){const L=PP[act.i];if(act.s<L.S.length-1)ppStart(act.i,act.s+1);else ppStart(act.i+1,0);return}
  if(a==='ppretry'&&act&&act.type==='pp'){ppStart(act.i,act.s);return}
  if(a==='ppplay'){cancel();act=null;goPlay();return}
  if(a==='udraw'){uDr.on=!uDr.on;sel=-1;render();return}
  if(a==='udclr'){uDr.sh=[];render();return}
  if(a==='resign'){resignAsk(t);return}
  if(a==='draw'){drawOffer();return}
  if(a==='cv'){if(CV_K.includes(t.dataset.v)){coachV=t.dataset.v;store.set('coachV',coachV)}render();const s=$('segCoach');if(s&&s.getBoundingClientRect().top<0)s.scrollIntoView({block:'start'});return}
  if(a==='auto'){if(coach.elo==null)return;coach.auto=!coach.auto;saveCoach();
    if(coach.auto){if(game&&!over&&!act&&moves.length>game.base)toast('Desde la próxima partida, la máquina jugará a tu Elo.');else{prof=nearestProf(coach.elo);saveCfg()}}render();return}
  if(a==='deck'){startDeck(act&&act.type==='review'?act.g.id:0);window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='openg'){const g=games.find(g=>String(g.id)===t.dataset.g);if(g){openReview(g);window.scrollTo({top:0,behavior:'smooth'})}return}
  if(a==='plan'){const s=plan()[+t.dataset.i];if(!s)return;window.scrollTo({top:0,behavior:'smooth'});
    if(s.a==='play')newGame();else if(s.a==='openg'){const g=games.find(g=>g.id===s.g);if(g)openReview(g)}else if(s.a==='deck')startDeck();else if(s.a==='rep')startRepTrain(repToday());
    else if(s.a==='deckplay'){const d=coach.deck[0];if(d)playFrom(d.fen,d.fen.split(' ')[1],'tu último error')}else if(s.a==='topic')startTopic(s.lv,s.tp);else if(s.a==='retoth'){retoTh=s.th;store.set('retoTh',retoTh);startReto()}else if(s.a==='playlv'){prof=s.i;saveCfg();newGame()}return}
  if(act&&act.type==='review'&&a&&a.startsWith('why')){
    if(a==='why'){const W=whyOf(act.g,act.sel);if(W&&W.ucis.length){act.why={mv:W.ucis,k:0,from:W.from};reviewPos();render();whyPlay();const fr=document.querySelector('.frame');if(fr&&!stickyBoard()&&(fr.getBoundingClientRect().top<0||fr.getBoundingClientRect().bottom>innerHeight))fr.scrollIntoView({behavior:'smooth',block:'start'})}}
    else if(a==='whyx'){whyStop();reviewPos();render()}
    else if(act.why){clearTimeout(act.why.tm);whyStep(a==='whyn'?1:-1)}
    return}
  if(act&&act.type==='review'&&(a==='rverrp'||a==='rverrn')){const E=errPlies(act.g),q=a==='rverrp'?E.filter(e=>e<act.sel).pop():E.find(e=>e>act.sel);
    if(q){act.em=true;reviewGo(q);const it=act.g.an.cls[q-1];srSay(`Fallo ${E.indexOf(q)+1} de ${E.length}. ${CL[it.c][0]}: ${act.g.sans[q-1]}.`)}return}
  if(act&&act.type==='review'){if(a==='rv0')reviewGo(0);if(a==='rvp')reviewGo(act.sel-1);if(a==='rvn')reviewGo(act.sel+1);if(a==='rvN')reviewGo(act.g.moves.length);return}
  if(!act)return;
  if(act.type==='line'){
    if(a==='arrow'){const ex=lineExpected();if(ex){hint={m:ex};render()}}
    if(a==='again')startLine(act.li,act.back);
    if(a==='nextline'){const tp=topicOf(act.back[0],act.back[1]);const nx=tp.les.find(t=>!doneLines[t]);if(nx)startLine(lineIdx(nx),act.back)}
    if(a==='totopic'){startTopic(act.back[0],act.back[1]);return}
    if(a==='free'){abandon();act=null;tab='play';gameExam=0;hint=null;setHash('');game=newRecord(PROF[prof].elo,toFen(),moves.length);render();if(!over&&T!==pc)engineMove()}
    return}
  if(act.type==='ej'){const ex=act.list[act.i];
    if(a==='hint'&&act.st==='ask'&&!act.hinted){act.hinted=true;const m=act.alt?null:uciMove(ex.sol[act.k*2]);if(m)hint={m,only:act.kind==='reto'||act.kind==='est'||act.kind==='trp'};render()}
    if(a==='show')exShow();
    if(a==='next')exLoad(act.i+1);
    if(a&&a.startsWith('goto'))exLoad(+a.slice(4));
    if(a==='retry')exLoad(act.i);
    if(a==='nextreto')startReto();
    if(a==='finish'){act.st='result';const ok=act.res.filter(r=>r===true).length;if(ok>=act.min){const e=prog.ex[act.level]||{};e.p=1;prog.ex[act.level]=e;saveProg()}render()}
    if(a==='examagain')startExam(act.level);
    if(a==='examgame')newGame(act.level);
    return}
  if(act.type==='prac'&&a==='retry')startTopic(act.level,act.topic)});
if(/[?&]test\b/.test(location.search))window.__cm={x:s=>eval(s),ses:()=>ses?{i:ses.i,n:ses.steps.length,k:ses.steps.map(s=>s.k),hit:ses.steps[ses.i]&&ses.steps[ses.i].hit,done:ses.done,act:act&&act.type}:null,val:()=>act&&act.type==='val'?{st:act.st,i:act.i,n:act.list&&act.list.length,pts:act.pts,band:act.list&&act.list[act.i]?valBand(act.list[act.i][1]):null,rec:valRec}:null,wrap:()=>({open:!!($('wrapDlg')&&!$('wrapDlg').hidden),i:wrapI,keys:(wrapS||wrapData()).map(x=>x.k),cur:wrapS&&wrapS[wrapI]&&{big:wrapS[wrapI].big,t:wrapS[wrapI].t,s:wrapS[wrapI].s},share:wrapShareText()}),cmb:()=>act&&act.type==='cmb'?{st:act.st,pts:act.pts,bad:act.bad,i:act.i,n:act.list&&act.list.length,left:act.st==='run'?cmbLeft():0,cur:act.cur&&{gs:act.cur.gs,bs:act.cur.bs,left:act.cur.left},ans:act.ans,rec:cmbRec,gm:act.list&&act.list.filter(x=>x.gm).length}:null,cmbEnd:()=>cmbEnd(),hist:()=>({act:act&&act.type,game:game&&game.hist,riv:game&&game.riv,fen:game&&game.start,pc,he:game&&game.histEnd,best:histB,prof:gameProf()}),tour:()=>tour&&{round:tour.round,done:tour.done,place:tour.place,p:tour.p.map(x=>({id:x.id,n:x.n,elo:x.elo,pts:x.pts,opp:x.opp,cols:x.cols})),pairs:tour.pairs,game:game&&game.tour,te:game&&game.tourEnd,h:tourH},expl:()=>act&&act.type==='exp'?(()=>{const I=expIndex(act.col),k=key();return{col:act.col,line:act.line.slice(),n:I.n,add:I.add,here:I.N.get(k)||null,next:I.E.get(k)||null,sf:act.sf&&{san:act.sf.san,wait:act.sf.wait},ui:expUI,expG:expG.length}})():null,odds:()=>({sel:oddsSel().id,fen:game&&game.start,odds:game&&game.odds,riv:game&&game.riv,st:ODDS_R.map(r=>rivRec(r).w),prof:gameProf()}),simForce:(i,why)=>{simFinish(i,why);simSave();render()},sim:()=>act&&act.type==='sim'?{st:act.st,cur:act.cur,boards:act.boards&&act.boards.map(b=>({rid:b.rid,n:b.mv.length,st:b.st,res:b.res,why:b.why})),q:simQ.slice(),busy:simBusy}:null,ant:()=>({on:ant,wait:antWait,msg:antMsg,st:game&&game.ant,rec:antRec,clk:!!clk}),clon:()=>({me:myClone()&&{elo:meClone.elo,ng:meClone.ng,sty:meClone.sty,tr:meClone.tr,op:meClone.op,err:meClone.err,nk:Object.keys(meClone.tree).length},list:clones.map(c=>({id:c.id,n:c.n,elo:c.elo,ng:c.ng,sty:c.sty,tr:c.tr,nk:Object.keys(c.tree).length})),sel:cloneSel()&&cloneSel().id,ui:clUI,game:game&&game.riv}),ana2:()=>act&&act.type==='ana'?{path:act.path.slice(),line:act.line.slice(),cur:act.cur,tree:JSON.parse(JSON.stringify(act.tree)),draw:act.draw,col:act.col,pgn:anaPgnTree()}:null,vb:()=>act&&act.type==='vb'?{st:act.st,mode:act.mode,i:act.i,n:act.list&&act.list.length,shown:act.shown,ans:act.list&&act.list[act.i]?act.list[act.i].ans:null,marks:act.marks,found:act.found,wrong:act.wrong,r:act.r,pct:act.pct,ok:act.ok,miss:act.miss,bad:act.bad}:null,riv:()=>({on:rivOn,sel:rivSel().id,st:rivSt,game:game&&game.riv,msg:rivMsg&&rivMsg.t,end:game&&game.rivEnd,prof:gameProf()}),rivForce:res=>{for(const u of['e2e4','e7e5']){const m=uciMove(u);if(m)applyMove(m)}over=res==='w'?'¡Jaque mate! Has ganado.':res==='l'?'Jaque mate. Gana la máquina.':'Tablas por triple repetición.';recordGame();render()},rivUnlock:n=>{RIV.slice(0,n).forEach(R=>rivSt.r[R.id]={w:1,d:0,l:0,c:0});rivSave();render()},retoId:id=>{const p=PUZ_BY[id]||PUZ[id];tab='reto';startEx({kind:'reto',list:[puzToEx(p)],puz:p,norate:true});render()},exSt:()=>act&&{st:act.st,altOk:act.altOk,k:act.k,tries:act.tries,ok1:act.list&&act.list[act.i]&&act.list[act.i].ok1},puzN:()=>PUZ.length,puzAlt:()=>PUZ.filter(p=>p.ok1).map(p=>[p.id,p.th.join(' '),p.sol.length,p.ok1.join(' '),p.sol.join(' ')]),caps:()=>({op:$('capOp').hidden?null:$('capOp').textContent+'|'+($('capOp').querySelector('.tray')||{}).ariaLabel,me:$('capMe').hidden?null:$('capMe').textContent+'|'+($('capMe').querySelector('.tray')||{}).ariaLabel,nop:$('capOp').querySelectorAll('.pc').length,nme:$('capMe').querySelectorAll('.pc').length}),vis:()=>act&&act.type==='vis'?{st:act.st,i:act.i,n:act.list&&act.list.length,ok:act.ok,ans:act.ans,opts:act.opts&&act.opts.map(o=>o.u+'='+o.s),txt:act.txt,hid:act.hid,shown:!!act.shown,fen:toFen(),pc,L:act.L&&act.L.n,rec:act.rec}:null,visRec:()=>visRec,visCheck:()=>VIS_LV.map(L=>{const P=PUZ.filter(p=>p.sol.length>=L.h);let bad=0,few=0;for(const p of P){const all=[p.om,...p.sol],o=visOpts(p.fen,all.slice(0,L.h),all[L.h]);if(!o)bad++;else if(o.opts.length<4)few++}return[P.length,bad,few]}),trf:()=>({st:trf.st,link:trf.link,qr:!!trf.qr,ess:trf.ess,inc:!!trfIn}),trfMake:()=>trfMake(),co:()=>act&&act.type==='coord'?{st:act.st,mode:act.mode,side:act.side,score:act.score,miss:act.miss,target:act.target!=null?sqn(act.target):null,opts:act.opts&&act.opts.map(sqn),rec:act.rec,pc}:null,coRec:()=>coRec,coEnd:()=>{if(act&&act.type==='coord'){act.end=Date.now();coordEnd()}},ana:()=>act&&act.type==='ana'?{cur:act.cur,n:act.line.length,line:act.line.slice(),lines:act.lines&&act.lines.map(l=>[l.u,l.s]),d:act.d,err:act.err,fen:toFenN(),pc}:null,anaStart:(f,l,c)=>startAna(f,l,c),log:{p:()=>logP,check:()=>logCheck(true),list:()=>LOGROS.map(L=>[L[0],logCur(L),L[5]])},imp:{run:()=>impRun(),ui:()=>impUI,set:o=>Object.assign(imp,o),split:t=>pgnSplit(t),toks:t=>pgnToks(t)},gm:()=>act&&act.type==='gm'?{st:act.st,p:act.p,n:act.n,N:act.N,pts:act.pts,max:act.max,hit:act.hit,exp:act.G&&act.G.mv[act.p],fb:act.fb&&{p:act.fb.p,lab:act.fb.lab,same:act.fb.same,key:act.fb.key,sanG:act.fb.sanG,sanM:act.fb.sanM},pct:act.pct,busy}:null,gmStart:id=>startGm(id),gmP:()=>gmP,GM:()=>GM.map(g=>({id:g.id,an:Object.keys(g.an).length,from:g.from,n:g.mv.length})),fin:()=>act&&act.type==='fin'?{id:act.id,pi:act.pi,st:act.st,n:act.n,err:act.err,hints:act.hints,stars:act.stars,msg:act.msg,undo:act.undo,pend:act.pend&&uci(act.pend),hint:hint&&uci(hint.m),busy,sf:sfState}:null,finP:()=>finP,finStart:(id,pi)=>startFin(id,pi),FIN:()=>FIN,eloPrev:o=>eloPreview(o),gameElo:()=>game&&game.eloRes,inst:()=>({onPages,standalone:standalone(),ev:!!instEv,card:instCard()}),rep:()=>act&&act.type==='rep'?{st:act.st,k:act.k,mv:act.mv,bad:act.bad,learn:act.x.learn,i:act.i,n:act.list.length}:null,repSel:()=>repSel,repProg:()=>repProg,gameRep:()=>game&&game.rep,rush:()=>act&&act.rush&&Object.assign({st:act.st,sol:act.list[act.i].sol,left:RUSH_MS-(Date.now()-act.rush.t0)},act.rush),rushT0:ms=>{if(act&&act.rush)act.rush.t0=Date.now()-RUSH_MS+ms},rec:()=>rushRec,bk:{code:()=>bkCode(),parse:t=>bkParse(t),data:l=>bkData(l)},hoy:()=>(hoyGet(),{hoy,racha,frac:hoyFrac(),st:hoy.goals.map(goalSt)}),clk:()=>clk&&{w:clkRem('w'),b:clkRem('b'),run:clk.run},setClk:(c,ms)=>{if(clk){clk[c]=ms+(clk.run===c?Date.now()-clk.last:0)}},puz:i=>{tab='reto';startEx({kind:'reto',list:[puzToEx(PUZ[i])],puz:PUZ[i],daily:false})},npuz:()=>PUZ.length,fenPlay:(f,c)=>{cancel();tab='play';act=null;gameExam=0;loadStart(f);pc=c||T;liveMsg=null;livePre=null;game=newRecord(PROF[prof].elo,f,0);render();if(T!==pc)engineMove();else livePreStart()},state:()=>({tab,act:act&&act.type,kind:act&&act.kind,st:act&&act.st,promo:!!promo}),lv:()=>LEVELS.map(l=>({n:l.n,t:l.temas.map(t=>({id:t.id,tipo:t.tipo,n:t.ej?t.ej.length:t.les?t.les.length:1}))})),wth:()=>Object.entries(WTH).map(([k,v])=>[k,v.ruta,v.ruta?!!topicOf(v.ruta[0],v.ruta[1]):null]),exp:()=>act&&act.type==='line'?(lineExpected()?uci(lineExpected()):null):act&&act.type==='ej'?act.list[act.i].sol[act.k*2]:null,legal:()=>legal().map(uci),over:()=>over,busy:()=>busy,turn:()=>T===pc,coach:()=>coach,games:()=>games,inject:g=>{games.unshift(g);saveGames()},review:i=>openReview(games[i]),act:()=>act,tab:()=>tab,pst:()=>pst,prog:()=>prog,fen:()=>toFen(),uci:u=>{const m=uciMove(u);if(m)userMove(m);return !!m}};
document.addEventListener('keydown',e=>{if(rpgMod){if(e.key==='Escape'){e.preventDefault();rpgModalClose();return}if(e.key==='Tab'){const B=[...document.querySelectorAll('#lvDlg .btn')];if(B.length){e.preventDefault();const i=B.indexOf(document.activeElement);B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus()}return}return}
  {const sqB=e.target.closest&&e.target.closest('#board [data-sq]');if(sqB&&/^Arrow(Up|Down|Left|Right)$/.test(e.key)){e.preventDefault();const fl=boardBottom()==='b',sq=+sqB.dataset.sq,di=fl?63-sq:sq,r=(di>>3)+(e.key==='ArrowDown')-(e.key==='ArrowUp'),c=(di&7)+(e.key==='ArrowRight')-(e.key==='ArrowLeft');if(r<0||r>7||c<0||c>7)return;const ns=fl?63-(r*8+c):r*8+c;bFoc=ns;for(const b of $('board').querySelectorAll('[data-sq]'))b.tabIndex=+b.dataset.sq===ns?0:-1;const t=$('board').querySelector(`[data-sq="${ns}"]`);if(t)t.focus();return}}
  if(aboutUI.open&&e.key==='Escape'){aboutShow(false);return}if(casaUI.open&&e.key==='Escape'){casaShow(false);return}if(rpgUI.open&&e.key==='Escape'){rpgShow(false);return}if(hoyOpen&&e.key==='Escape'){hoyShow(false);return}if(!e.target.closest('input,textarea')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&cmbKey(e.key)){e.preventDefault();return}if(act&&act.type==='ana'&&!e.target.closest('input,textarea')){if(e.key==='ArrowLeft'){anaGo(act.cur-1);e.preventDefault();return}if(e.key==='ArrowRight'){anaGo(act.cur+1);e.preventDefault();return}}if(act&&act.type==='review'&&!e.target.closest('input,textarea')){if(e.key==='ArrowLeft'){reviewGo(act.sel-1);e.preventDefault()}if(e.key==='ArrowRight'){reviewGo(act.sel+1);e.preventDefault()}}});
if(/^#p=[01]/.test(location.hash)){const c=location.hash.slice(3);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}trfReceive(c)}
$('board').addEventListener('focusin',e=>{const b=e.target.closest('[data-sq]');if(b)bFoc=+b.dataset.sq});$('board').setAttribute('role','group');$('board').setAttribute('aria-label','Tablero de ajedrez. Usa las flechas para moverte por las casillas e Intro para elegir.');
const H=location.hash;
if(H==='#ruta'||H==='#aprender'){loadStart();tab='ruta';rutaV='niv';render()}
else if(H==='#finales'){loadStart();tab='ruta';rutaV='fin';render()}
else if(H==='#estructuras'){loadStart();tab='ruta';rutaV='estr';render()}
else if(H==='#adivina')gmList();
else if(H==='#analisis')startAna(null,[],0,'w');
else if(H==='#coordenadas')coordIntro();
else if(H==='#ciegas')visIntro();
else if(H==='#vision')vbIntro();
else if(H==='#amenazas')amzIntro();
else if(H==='#simultaneas')simIntro();
else if(H==='#aperturas')startExp();
else if(H==='#historia')histList();
else if(H==='#cualesmejor')cmbIntro();
else if(H==='#valoracion')valIntro();
else if(H==='#desafios'){loadStart();startReto()}
else if(H==='#entrenador'){loadStart();tab='coach';render()}
else if(H==='#primeros'){const i=PP.findIndex(l=>!ppP[l.id]);ppStart(i<0?0:i,0)}
else if(H==='#personaje'){loadStart();render();rpgShow(true)}
else if(H==='#mazmorra'){loadStart();startMaz()}
else if(H==='#trampas'){loadStart();tab='reto';trpUI=true;render()}
else if(H==='#estudios'){loadStart();tab='reto';estUI=true;render()}
else if(H==='#torneo'){loadStart();render();casaShow(true)}
else if(H==='#sesion'){loadStart();tab='coach';render();sesStart()}
else if(H==='#resumen'){loadStart();tab='coach';render();wrapOpen()}
else goPlay();
// Stockfish (más de 1 MB) se descarga cuando la página ya se ve y el navegador está libre, o antes si algo lo necesita
function sfBoot(){if(sfBoot.on)return;sfBoot.on=true;sfLoad(0)}
{const m=$('moreBox');m.open=store.get('moreOpen',/[?&]test\b/.test(location.search));m.addEventListener('toggle',()=>store.set('moreOpen',m.open))}
document.documentElement.classList.remove('boot');  // ya está todo pintado: fuera el estado de carga
if(helloNeed()&&tab==='play'&&!act)helloShow('new');else if(ajdNeed()&&!act)helloShow('old');else if(greetNeed()&&!act)greetShow();
addEventListener('load',()=>{window.requestIdleCallback?requestIdleCallback(sfBoot,{timeout:2000}):setTimeout(sfBoot,300)},{once:true});
if(document.readyState==='complete')setTimeout(sfBoot,300);
}
