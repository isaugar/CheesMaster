// ---------- partida en curso: se guarda sola y se retoma ----------
// Se guarda tras cada jugada (y al salir de la app o de la pestaña). El reloj se pausa mientras no estás.
function saveCur(){
  if(bkDone||tab!=='play'||act||!game)return;
  if(over||game.saved){store.set('cur',null);return}
  const mv=moves.slice(game.base||0);
  if(!mv.length&&!game.from){store.set('cur',null);return}
  const g=Object.assign({},game);delete g.base;
  store.set('cur',{v:1,g,mv:mv.map(uci),mk:mv.map(m=>m.mark==null?0:[m.mark,m.qa]),pc,prof,gameExam,examProf,live,evalW,
    clk:clk?{w:Math.max(0,Math.round(clkRem('w'))),b:Math.max(0,Math.round(clkRem('b'))),inc:clk.inc,run:clk.run}:null})}
function resumeCur(){
  const c=store.get('cur',null);if(!c||!c.g||!Array.isArray(c.mv))return false;
  cancel();tab='play';act=null;setHash('');
  gameExam=c.gameExam||0;examProf=c.examProf||0;pc=c.pc==='b'?'b':'w';if(PROF[c.prof])prof=c.prof;if(typeof c.live==='boolean'&&c.live!==live){live=c.live;store.set('qmode',live)}
  loadStart(c.g.start);if(c.g.var&&VARS[c.g.var]&&VARS[c.g.var].vr>1){VR=VARS[c.g.var].vr;keys=[key()]}
  for(let i=0;i<c.mv.length;i++){const m=uciMove(c.mv[i]);if(!m){store.set('cur',null);newGame();return true}
    m.san=san(m,legal());make(m);moves.push(m);keys.push(key());const k=c.mk&&c.mk[i];if(k){m.mark=k[0];m.qa=k[1]}}
  if(!legal().length){store.set('cur',null);newGame();return true}
  game=Object.assign(c.g,{base:0,saved:false});if(!!c.g.duo!==duo){duo=!!c.g.duo;store.set('duo',duo)}evalW=c.evalW||0;liveMsg=null;livePre=null;
  clk=c.clk&&game.tc?{w:c.clk.w,b:c.clk.b,inc:c.clk.inc||0,run:c.clk.run,last:Date.now()}:null;
  qRecalc();render();toast('Tu partida sigue donde la dejaste.');
  if(T!==pc)engineMove();else livePreStart();
  return true}
const goPlay=()=>{if(!resumeCur())newGame()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveCur()});
addEventListener('pagehide',saveCur);

