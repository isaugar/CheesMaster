// ---------- partida libre ----------
function newGame(exam){
  if(!tourLeave()){render();return}
  abandon();
  cancel();tab='play';act=null;gameExam=exam||0;pc=exam?'w':duo?'w':cfgPc==='r'?(Math.random()<.5?'w':'b'):cfgPc;examProf=exam?eloIdx(LEVELS.find(l=>l.n===exam).examen.elo):0;setHash('');
  if(!exam&&coach.auto&&coach.elo!=null)prof=nearestProf(coach.elo);
  clearTimeout(rivMsgT);rivMsg=null;const TP=exam?null:tourPend;tourPend=null;if(TP)pc=TP.col;const JP=exam||TP?null:jefePend;jefePend=null;const CP=exam||TP||JP?null:casaPend;casaPend=null;
  const RV=JP?rivGet(REG[JP-1].jefe):TP?(rivGet(TP.opp)||Object.assign({sty:null,bk:[],s:{}},TP.snap)):rivOn&&!duo&&!exam?(rivSt.tab==='clon'&&cloneSel()?cloneSel():rivSt.tab==='odds'?oddsSel():rivSel()):null;
  const V=!exam&&!TP&&!JP&&!CP&&!(rivOn&&!duo)?(vari==='fog'&&duo?'':vari):'',n960=V==='960'?Math.floor(Math.random()*960):null;
  loadStart(RV&&RV.odds?oddsFen(RV.odds,pc==='w'?'b':'w'):n960!=null?fen960(n960):V&&VARS[V].fen?VARS[V].fen:undefined);if(V&&VARS[V].vr>1){VR=VARS[V].vr;keys=[key()]}
  liveMsg=null;livePre=null;antWait=false;antMsg=null;game=newRecord(RV?RV.elo:PROF[exam?examProf:prof].elo,(RV&&RV.odds)||n960!=null?toFen():null,0);if(V){game.var=V;game.aids=true;game.quesometro=false;if(n960!=null)game.n960=n960}if(RV){game.riv=RV.id;if(TP){game.tour=TP.round;game.tourId=tour.id}else if(RV.odds){game.odds=RV.odds;rivSt.osel=RV.id}else if(RV.clone)rivSt.csel=RV.id;else if(!JP)rivSt.sel=RV.id;rivSave();rivSay('hi',1)}if(duo&&!exam)Object.assign(game,{duo:true,aids:true,quesometro:false});else if(!V&&repMap(pc))game.rep={st:'in'};
  if(JP)Object.assign(game,{jefe:JP,aids:false,quesometro:false});if(CP)game.casa=CP;
  if(ant&&!game.duo&&!exam&&!V&&!JP)game.ant=antNew();
  clk=!exam&&((!live&&!ant)||game.duo||V)&&TCS[tcI][0]?{w:TCS[tcI][0]*1000,b:TCS[tcI][0]*1000,inc:TCS[tcI][1]*1000,run:null,last:0}:null;if(clk)game.tc=tcName(tcI);
  render();if(T!==pc)engineMove();else livePreStart()}
function newRecord(opp,start,base){const q=live&&!gameExam;return{id:Date.now(),date:today(),pc,opp,start,base,aids:q,quesometro:q,exam:gameExam,saved:false,q:{pts:0,acc:[],st:0,best:0,n:{brillante:0,mejor:0,'':0,impre:0,error:0,grave:0}}}}
const eloIdx=e=>Math.max(0,PROF.findIndex(p=>p.elo===e));
const gameProf=()=>gameExam?PROF[examProf]:rivOf()?rivProf(rivOf()):PROF[prof];
const nearestProf=e=>PROF.reduce((b,p,i)=>Math.abs(p.elo-e)<Math.abs(PROF[b].elo-e)?i:b,0);
// ---------- abandonar: empezar otra con una partida a medias que cuenta para el Elo ----------
// Desde la 3.ª jugada (6 medias jugadas), dejar a medias una partida que cuenta para tu Elo y empezar otra cuenta como
// derrota por abandono, como en cualquier web de ajedrez. Antes se anula sin más: tampoco contaría si terminara tan pronto
// (desde la 3.ª jugada cuenta cualquier partida que cuenta para el Elo, termine como termine).
// Vale también para la que dejaste a medias al irte a otra pantalla (guardada en «cur»). Desde Jugar y desde los botones que
// llevan a otra partida se pregunta antes; por cualquier otro camino se apunta igual y se avisa.
const ABN=6;
const abnOk=(g,n,ex)=>!!(g&&!g.saved&&!g.duo&&!g.var&&!g.aids&&!g.from&&!g.odds&&!g.casa&&!g.tour&&!ex&&n>=ABN);
const abnLive=()=>!!(game&&!over&&!act&&abnOk(game,moves.length-(game.base||0),gameExam));
function abnCur(){if(game&&!act&&tab==='play'&&!over)return null;const c=store.get('cur',null);return c&&c.g&&Array.isArray(c.mv)&&abnOk(c.g,c.mv.length,c.gameExam)?c:null}
function abnDelta(opp){const old=coach.elo,n=coach.n+1;if(old==null||(coach.seed==null&&n<=5))return null;const E=1/(1+Math.pow(10,(opp-old)/400));return Math.round((n<15?40:20)*(0-E))}
function abandon(){let G=null;
  if(abnLive()){over='Has abandonado. Gana la máquina.';recordGame();G=game;store.set('cur',null)}
  else{const c=abnCur();if(!c)return false;const sv={game,over,clk,pc,gameExam,examProf,sel,hint,promo,evalW};
    try{withSaved(()=>{loadStart(c.g.start);for(const u of c.mv){const m=uciMove(u);if(!m)return;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}
      game=G=Object.assign({},c.g,{base:0,saved:false});pc=c.pc==='b'?'b':'w';gameExam=0;clk=null;over='Has abandonado. Gana la máquina.';recordGame()})}
    finally{({game,over,clk,pc,gameExam,examProf,sel,hint,promo,evalW}=sv)}
    store.set('cur',null)}
  const r=G&&G.eloRes;toast(r&&r.delta!=null?`Partida abandonada: cuenta como derrota (Elo ${r.old} → ${r.now}).`:'Partida abandonada: cuenta como derrota.');return true}
// la pregunta, antes de que el botón haga nada
let abnPend=null;
const ABN_SEL='#bNew,#segCol [data-c],#segTc [data-tc],#segQ [data-q],#segVar [data-var],#segVs [data-vs],'+
  ['anaplay','casaplay','examagain','examgame','fromhere','histgo','rivgo','rvplay','tourgo','free','jefe','estrplay','fenw','fenb','sop'].map(a=>`[data-a="${a}"]`).join(',');
function abnSel(t){if(t.id)return'#'+t.id;const p=t.parentElement&&t.parentElement.closest('[id]');return(p?'#'+p.id+' ':'')+t.tagName.toLowerCase()+[...t.attributes].filter(x=>x.name.startsWith('data-')).map(x=>`[${x.name}="${CSS.escape(x.value)}"]`).join('')}
function abnAsk(t){const live=abnLive(),c=live?null:abnCur(),G=live?game:c.g,n=live?moves.length-(game.base||0):c.mv.length,d=abnDelta(G.opp),R=G.riv&&rivGet(G.riv),who=R?R.n:'la máquina';
  abnPend={sel:abnSel(t),ret:t,live};
  let el=$('abDlg');if(!el){el=document.createElement('div');el.id='abDlg';el.className='sheet';el.innerHTML='<div class="sheetIn" id="abIn" role="alertdialog" aria-modal="true" aria-labelledby="abT" aria-describedby="abD"></div>';document.body.appendChild(el)}
  $('abIn').innerHTML=`<h2 id="abT">¿Abandonar la partida?</h2><p id="abD" class="ln">${live?`Tu partida contra ${escH(who)} lleva`:`Tienes a medias una partida contra ${escH(who)}: lleva`} ${pl2(Math.floor(n/2),'jugada','jugadas')} y cuenta para tu Elo. Si empiezas otra, cuenta como derrota${d!=null?`: tu Elo bajaría ${pl2(-d,'punto','puntos')} (${coach.elo} → ${coach.elo+d})`:''}.</p>
    <div class="lact"><button class="btn pri" data-ab="no">${live?'Seguir jugando':'Volver a mi partida'}</button><button class="btn" data-ab="yes">Abandonar y empezar otra</button></div>`;
  el.hidden=false;el.querySelector('[data-ab="no"]').focus()}
function abnClose(go){const p=abnPend;abnPend=null;const el=$('abDlg');if(el)el.hidden=true;if(!p)return;
  if(go==='yes'){abandon();const t=document.querySelector(p.sel);if(t)t.click();else render();return}
  if(go==='no'&&!p.live&&abnCur()){goPlay();return}
  if(p.ret&&p.ret.isConnected)p.ret.focus()}
document.addEventListener('click',e=>{
  const ab=e.target.closest('#abDlg [data-ab]');if(ab){e.preventDefault();abnClose(ab.dataset.ab);return}
  if(e.target.id==='abDlg'){abnClose('');return}
  if(abnPend)return;
  const t=e.target.closest(ABN_SEL);if(!t||t.disabled||t.classList.contains('on')||t.getAttribute('aria-disabled')==='true')return;
  if(!abnLive()&&!abnCur())return;
  e.preventDefault();e.stopImmediatePropagation();abnAsk(t)},true);
document.addEventListener('keydown',e=>{if(!abnPend)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();abnClose('');return}
  if(e.key==='Tab'){const B=[...document.querySelectorAll('#abDlg [data-ab]')],i=B.indexOf(document.activeElement);e.preventDefault();B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus()}},true);
// ---------- rendirse y ofrecer tablas (contra la máquina o un rival) ----------
const rsOk=()=>!!(game&&!over&&!act&&tab==='play'&&!game.duo&&!game.tour);
const rsWho=()=>{const R=typeof rivOf==='function'&&rivOf();return R?R.n:'la máquina'};
// una ventana de confirmar sencilla (rendirse); Escape o tocar fuera = no
let okPend=null;
function askSure(o){okPend=o;let el=$('okDlg');if(!el){el=document.createElement('div');el.id='okDlg';el.className='sheet';el.innerHTML='<div class="sheetIn" id="okIn" role="alertdialog" aria-modal="true" aria-labelledby="okT" aria-describedby="okD"></div>';document.body.appendChild(el)}
  $('okIn').innerHTML=`<h2 id="okT">${o.t}</h2><p id="okD" class="ln">${o.d}</p><div class="lact"><button class="btn pri" data-ok="no">${o.no}</button><button class="btn" data-ok="yes">${o.yes}</button></div>`;
  el.hidden=false;el.querySelector('[data-ok="no"]').focus()}
function okClose(yes){const o=okPend;okPend=null;const el=$('okDlg');if(el)el.hidden=true;if(o&&yes)o.go();else if(o&&o.ret&&o.ret.isConnected)o.ret.focus()}
document.addEventListener('click',e=>{if(!okPend)return;const b=e.target.closest('#okDlg [data-ok]');if(b){okClose(b.dataset.ok==='yes');return}if(e.target.id==='okDlg')okClose(false)});
document.addEventListener('keydown',e=>{if(!okPend)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();okClose(false);return}
  if(e.key==='Tab'){const B=[...document.querySelectorAll('#okDlg [data-ok]')],i=B.indexOf(document.activeElement);e.preventDefault();B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus()}},true);
function resignAsk(ret){if(!rsOk())return;const n=moves.length-(game.base||0),counts=abnOk(game,n,gameExam),d=counts?abnDelta(game.opp):null;
  askSure({t:'¿Te rindes?',d:`Pierdes la partida contra ${escH(rsWho())}${counts?(d!=null?`: tu Elo bajaría ${pl2(-d,'punto','puntos')} (${coach.elo} → ${coach.elo+d})`:'. Cuenta para tu Elo como una derrota'):''}.`,yes:'Rendirme',no:'Seguir jugando',go:resign,ret})}
function resign(){if(!rsOk())return;cancel();busy=false;over='Te has rendido. Gana la máquina.';evalW=pc==='w'?-MATE:MATE;store.set('cur',null);recordGame();sfx('end');render()}
// tablas: desde la jugada 10, y la máquina solo acepta si no va mejor (Stockfish mira la posición); si las rechaza, espera 5 jugadas
const DRAW_MIN=20,DRAW_GAP=10;
function drawOffer(){if(!rsOk()||busy||T!==pc)return;const n=moves.length-(game.base||0),W=rsWho(),Wc=W.charAt(0).toUpperCase()+W.slice(1);
  if(n<DRAW_MIN){toast(`${Wc} no acepta tablas antes de la jugada 10.`);return}
  if(game.drawNo!=null&&n-game.drawNo<DRAW_GAP){toast(`${Wc} acaba de rechazarlas: vuelve a ofrecerlas dentro de unas jugadas.`);return}
  busy=true;render();toast(`${Wc} se lo está pensando…`);
  think(sfState==='ready'&&VR<2?{sf:true,elo:0,ms:900}:{d:40,ms:1200,noise:0},r=>{busy=false;if(!game||over||act){render();return}
    // r.s es para quien mueve (tú): la ventaja de la máquina es -r.s
    if(r&&-r.s<=30){over='Tablas de mutuo acuerdo.';evalW=0;store.set('cur',null);recordGame();sfx('end');toast(`${Wc} acepta las tablas.`)}
    else{game.drawNo=n;toast(r?`${Wc} rechaza las tablas: cree que va mejor.`:`${Wc} prefiere seguir jugando.`)}
    render()})}
function recordGame(){
  if(!game||game.saved)return;game.saved=true;if(game.ant)antFinish();if(game.duo){if(game.casa)casaFromGame();return}const repInfo=game.rep&&game.rep.st==='dev'?{ply:game.rep.ply,exp:game.rep.exp}:null;
  const mv=moves.slice(game.base).map(uci);if(mv.length<2)return;
  const res=over.indexOf('Has ganado')>=0?'w':over.indexOf('Gana la máquina')>=0?'l':'d';
  game.xp=rpgGame(res,mv.length,game);
  // las variantes no van a tus partidas (no se pueden analizar con Stockfish) ni cuentan para tu Elo
  if(game.var){const R=varRec[game.var]||{w:0,d:0,l:0};R[res]=(R[res]||0)+1;varRec[game.var]=R;store.set('varRec',varRec);game.eloRes={why:'es una variante'};if(clk)clk.run=null;return}
  const g={id:game.id,date:game.date,pc:game.pc,opp:game.opp,start:game.start,moves:mv,res,aids:game.aids,exam:game.exam,qm:game.quesometro,tc:game.tc||null,why:over,rep:repInfo};
  if(clk)clk.run=null;
  g.from=game.from?game.from.label:null;g.rated=!g.aids&&mv.length>=ABN&&!game.from&&!game.odds;
  if(g.rated){const S=res==='w'?1:res==='d'?.5:0,n=coach.n+1,old=coach.elo;const perf=old==null||(coach.seed==null&&n<=5);
    coach.hist=(coach.hist||[]).concat([{o:g.opp,s:S}]).slice(-50);
    if(perf){// sin Elo inicial elegido: Elo de rendimiento, como el Elo inicial de la FIDE: media de los rivales ± 400·(V−D)/partidas
      // con una partida virtual de tablas contra 1000 para que una sola partida no dé un Elo absurdo
      const H=coach.hist.slice(-n).concat([{o:1000,s:.5}]),ao=H.reduce((a,h)=>a+h.o,0)/H.length,sc=H.reduce((a,h)=>a+h.s,0);
      coach.elo=Math.max(100,Math.round(ao+400*(2*sc-H.length)/H.length))}
    else{const E=1/(1+Math.pow(10,(g.opp-old)/400)),K=n<15?40:20;coach.elo=Math.max(100,Math.round(old+K*(S-E)))}
    g.delta=old==null?null:coach.elo-old;coach.n=n;
    coach.eh=(coach.eh||[]).concat([{d:g.date,e:coach.elo}]).slice(-100);
    game.eloRes={old,now:coach.elo,delta:g.delta,prov:coach.seed==null&&n<5?5-n:0}}
  else if(!g.from&&!game.exam)game.eloRes={why:game.odds?'es una partida con ventaja':mv.length<ABN?'la partida fue muy corta':game.quesometro?'con el Catador no cuenta':'has usado deshacer, pistas o cambiado el nivel'};
  if(game.estr){const o={w:3,d:2,l:1};if(!estrB[game.estr]||o[res]>o[estrB[game.estr]]){estrB[game.estr]=res;store.set('estr',estrB)}}
  if(game.hist){const hg=GM.find(x=>x.id===game.hist);if(hg){const o={w:3,d:2,l:1};if(!histB[hg.id]||o[res]>o[histB[hg.id]]){histB[hg.id]=res;store.set('histB',histB)}game.histEnd={res,real:histRealSan(hg),los:histLN(hg)}}}
  if(game.tour&&tour&&!tour.done&&tour.round===game.tour&&(game.tourId==null||game.tourId===tour.id)){game.tourEnd=tourResult(res);g.tour=1}
  if(game.riv){g.riv=game.riv;g.rivN=game.odds?'Stockfish '+(rivOf()||{tag:''}).tag.toLowerCase():(rivOf()||{}).n||null;if(game.odds)g.odds=game.odds;rivResult(res,!g.aids)}
  if(game.jefe)rpgJefe(game.jefe,res,!g.aids);
  if(game.sop)sopResult(res,!g.aids);
  if(!g.from)coach[res]++;games.unshift(g);games=games.slice(0,GAMES_MAX);saveGames();saveCoach();
  if(g.rated&&autoFx){autoAna=g;setTimeout(()=>{if(autoAna===g&&!act&&over)analyze(g)},2000)}}
