// ---------- trampas de apertura: ponlas (con la línea guiada hasta el error del rival) y no caigas en ellas ----------
let trpP=store.get('trp',{}),trpUI=false;
const trpSide=t=>t.lado==='w'?'blancas':'negras',trpVic=t=>t.lado==='w'?'negras':'blancas';
function trpEx(t,mode){
  if(mode==='pon')return{fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',om:t.om,sol:t.sol,guide:t.guide,th:[]};
  return{fen:t.pre,sol:[t.best],ok1:t.safe.filter(x=>x!==t.best),trap:t.trap,why:t.c,th:[]}}
function startTrp(id,mode){const t=TRP.find(x=>x.id===id);if(!t)return;trpUI=false;tab='reto';setHash('desafios');startEx({kind:'trp',list:[trpEx(t,mode)],trp:t,mode});window.scrollTo({top:0,behavior:'smooth'})}
function trpDone(){const t=act.trp,ok=!act.shown,clean=act.tries===0&&!act.hinted&&!act.shown,P=trpP[t.id]||{},k=act.mode==='pon'?'p':'n';
  if(ok){const v=clean?2:1;if(!P[k])rpgGain(30,'Trampa de apertura');if(!P[k]||v>P[k]){P[k]=v;trpP[t.id]=P;store.set('trp',trpP)}}hoyAdd('learn')}
// en «Ponla», la flecha guía las jugadas de la trampa hasta que el rival se equivoca; el castigo lo encuentras tú
function trpGuide(){if(!act||act.kind!=='trp'||act.mode!=='pon')return;const e=act.list[act.i];
  if(act.st==='ask'&&!act.alt&&act.k<e.guide){const m=uciMove(e.sol[act.k*2]);if(m&&!(hint&&hint.trp&&uci(hint.m)===uci(m)))hint={m,trp:1}}
  else if(hint&&hint.trp)hint=null}
function trpPanel(){
  const t=act.trp,e=act.list[act.i],pon=act.mode==='pon',back=`<button class="back" data-a="trpl">← Trampas de apertura</button>`;
  let x=`${back}<p class="lg">${t.ap} · ${pon?`juegas con ${trpSide(t)}`:`juegas con ${trpVic(t)}`}</p><h2>${t.n}</h2>`;
  if(act.st!=='ok')x+=`<p class="ln">${t.i}</p>`;
  if(act.st==='intro')x+='<p class="ask">Mira la jugada del rival…</p>';
  else if(act.st==='ask'){
    if(pon)x+=act.k<e.guide?`<p class="ask">Juega la jugada de la flecha: así se prepara la trampa.</p>`:`<p class="ask">¡Ha caído! Encuentra el castigo.</p>`;
    else x+=`<p class="ask">Juegan las ${trpVic(t)}. Cuidado: aquí hay una trampa. ¿Qué juegas?</p>`;
    if(act.msg)x+=`<p class="warn">${act.msg}</p>`;
    x+=`<div class="lact">${pon&&act.k<e.guide?'':btn('hint','Pista')}${btn('show','Ver solución')}</div>`}
  else if(act.st==='play')x+='<p class="ask">Así se jugaba…</p>';
  else if(act.st==='ok'){const ok=act.tries===0&&!act.shown&&!act.hinted;
    x+=`<p class="okm">${act.shown?'Esta era la solución.':pon?(ok?'¡Trampa cazada a la primera!':'¡Trampa cazada!'):(ok?'¡No has caído!':'¡Esquivada!')}</p>${act.altOk?`<p class="sub">También valía ${act.altOk}.</p>`:''}<p class="ln">${pon?t.c:t.e}</p>${hoyLine()}
      <div class="lact">${pon?btn('trpgo:'+t.id+':evi','Ahora, no caigas',1):btn('trpgo:'+t.id+':pon','Ahora, ponla tú',1)}${btn('trpl','Ver todas')}</div>`}
  return x}
function trpList(){
  const n=TRP.filter(t=>(trpP[t.id]||{}).p&&(trpP[t.id]||{}).n).length;
  return `<button class="back" data-a="trpx">← Desafíos</button><h2>Trampas de apertura</h2><p class="sub">Ocho trampas clásicas, comprobadas con Stockfish. En «Ponla» juegas la línea con ayuda hasta que el rival se equivoca, y el castigo lo encuentras tú. En «No caigas» estás en el otro lado. ${n} de ${TRP.length} dominadas.</p>
    <div class="trpl">${TRP.map(t=>{const P=trpP[t.id]||{};return `<div class="trpr${P.p&&P.n?' hecho':''}"><div class="trpt"><b>${t.n}</b><small>${t.ap} · la ponen las ${trpSide(t)}</small></div><div class="trpb"><button class="btn${P.p?' ok':''}" data-a="trpgo:${t.id}:pon">${P.p?'✓ ':''}Ponla</button><button class="btn${P.n?' ok':''}" data-a="trpgo:${t.id}:evi">${P.n?'✓ ':''}No caigas</button></div></div>`}).join('')}</div>`}

