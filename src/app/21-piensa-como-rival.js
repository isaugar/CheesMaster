// ---------- piensa como tu rival: antes de cada jugada de la máquina, adivinas cuál será ----------
let ant=store.get('antMode',false)&&!live,antWait=false,antMsg=null,antRec=store.get('antRec',{best:0,n:0});
if(!antRec||typeof antRec!=='object')antRec={best:0,n:0};
const antOn=()=>ant&&!gameExam&&!act&&!!game&&!game.duo&&!!game.ant;
const ANT_C=[['jaque','Jaques'],['captura','Capturas'],['amenaza','Amenazas'],['tranquila','Tranquilas']];
const antNew=()=>({n:0,ok:0,st:0,best:0,c:{jaque:[0,0],captura:[0,0],amenaza:[0,0],tranquila:[0,0]},miss:[]});
function antGuess(m){// tu predicción: no se juega, se guarda y la máquina mueve
  if(!game||!game.ant)return;game.antG=uci(m);antWait=false;sel=-1;promo=null;antMsg=null;engineMove()}
function antSkip(){if(!antWait)return;antWait=false;game.antG=null;antMsg={skip:1};engineMove()}
// la jugada real de la máquina (antes de hacerla): qué tipo es y si la habías adivinado
function antJudge(m){const A=game&&game.ant;if(!A||game.antG===undefined)return;const g=game.antG;game.antG=undefined;if(g==null)return;
  const L=legal(),gm=uciMove(g),gs=gm?san(gm,L):g,rs=san(m,L),mine=x=>B[x]&&cOf(B[x])===pc,bef=vbDanger().filter(d=>mine(d.s)).map(d=>d.s);
  make(m);const chk=inCheck(T),thr=vbDanger().some(d=>mine(d.s)&&!bef.includes(d.s));unmake(m);
  const cat=chk?'jaque':m.c?'captura':thr?'amenaza':'tranquila',ok=g===uci(m);
  A.n++;A.c[cat][1]++;if(ok){A.ok++;A.c[cat][0]++;A.st++;A.best=Math.max(A.best,A.st)}else{A.st=0;A.miss.unshift({s:rs,cat});A.miss=A.miss.slice(0,4)}
  antMsg={ok,g:gs,r:rs,cat}}
function antFinish(){const A=game.ant;if(!A||game.antDone||A.n<3)return;game.antDone=true;const p=Math.round(100*A.ok/A.n);A.pct=p;A.first=!antRec.n;A.rec=p>(antRec.best||0);A.prev=antRec.best||0;
  antRec={best:Math.max(antRec.best||0,p),n:(antRec.n||0)+1};store.set('antRec',antRec)}
function antBox(){const A=game.ant,pc0=x=>x[1]?Math.round(100*x[0]/x[1]):null,CN={jaque:'jaque',captura:'captura',amenaza:'amenaza',tranquila:'tranquila'};
  let x=`<div class="qtop"><span class="qname">Anticipa</span><div class="qmeter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${A.n?Math.round(100*A.ok/A.n):0}" aria-label="Aciertos"><i style="width:${A.n?Math.round(100*A.ok/A.n):0}%"></i></div><b class="qpct">${A.n?Math.round(100*A.ok/A.n)+'%':'—'}</b>
    <div class="qstats"><span><b>${A.ok}</b> de ${A.n}</span><span><b>${A.st}</b> racha</span><span><b>${A.best}</b> mejor racha</span></div></div>`;
  if(over&&A.n>=3){const R=ANT_C.filter(([k])=>A.c[k][1]).map(([k,t])=>[k,t,pc0(A.c[k])]);const worst=R.filter(r=>A.c[r[0]][1]>=2).sort((a,b)=>a[2]-b[2])[0];
    x+=`<p class="qfb"><b>Tu radar de amenazas</b>${A.pct!=null?` · ${A.pct} %${A.first?'':A.rec?` <b class="up">¡Récord! (antes ${A.prev} %)</b>`:` · tu récord: ${A.prev} %`}`:''}</p><div class="antr">${R.map(([k,t,p])=>`<div><span>${t}</span><span class="antb"><i style="width:${p}%"></i></span><b>${A.c[k][0]}/${A.c[k][1]}</b></div>`).join('')}</div>`+
      (worst&&worst[2]<60?`<p class="qfb">Lo que más se te escapa: <b>${{jaque:'los jaques',captura:'las capturas',amenaza:'las amenazas',tranquila:'las jugadas tranquilas'}[worst[0]]}</b>. Antes de mover, pregúntate qué ${{jaque:'jaques',captura:'capturas',amenaza:'amenazas',tranquila:'planes'}[worst[0]]} tiene tu rival.</p>`:'<p class="qfb">Buen radar: ves venir casi todo.</p>')}
  else if(over)x+='<p class="qfb">Partida terminada.</p>';
  else if(antWait)x+=`<p class="qfb"><b>¿Qué jugará ${rivOf()?rivOf().n:'la máquina'}?</b> Haz su jugada en el tablero (mueves las ${colN(T)}).</p><div class="cardrow"><button class="chip" data-a="antskip">No lo sé</button></div>`;
  else if(antMsg&&antMsg.skip)x+='<p class="qfb">Sin predicción esta vez.</p>';
  else if(antMsg)x+=`<p class="qfb">${antMsg.ok?`<b class="up">¡Leído!</b> Jugó <b>${antMsg.r}</b>, como dijiste.`:`Jugó <b>${antMsg.r}</b> <span class="sub">(${CN[antMsg.cat]})</span>; tú dijiste <b>${antMsg.g}</b>.`}</p>`;
  else x+='<p class="qfb">Haz tu jugada. Después, antes de que mueva tu rival, adivina qué jugará.</p>';
  if(!over&&A.miss.length&&!antWait)x+=`<p class="sub" style="margin:4px 0 0">Se te escaparon: ${A.miss.map(m=>`${m.s} (${CN[m.cat]})`).join(', ')}</p>`;
  return x}
const liveOpts=()=>sfState==='ready'?{sf:true,elo:0,ms:sfVer==='wasm'?300:450,mpv:1}:{d:30,ms:300,noise:0};
const rUci=r=>r?sqn(r.f)+sqn(r.t)+(r.pr?r.pr.toLowerCase():''):null;
// mientras piensas, Stockfish ya analiza la posición: así la valoración sale al instante
function livePreStart(){
  if(!liveOn()||over||T!==pc||busy)return;const k=key(),st=snap();livePre={k};
  think(liveOpts(),r=>{if(livePre&&livePre.k===k&&r)livePre={k,best:rUci(r),s:r.s}},st)}
function liveJudge(before,k,played,next){
  const after=snap();busy=true;liveMsg={wait:1};render();
  const fin=(sb,best)=>think(liveOpts(),r=>{
    const sa=r?-r.s:sb,drop=played===best?0:Math.max(0,Wp(cpOf(sb))-Wp(cpOf(sa)));
    const wb=Wp(cpOf(sb)),wa=Wp(cpOf(sa));
    // si la partida ya estaba decidida (y lo sigue), la nota no dice nada: sin puntos ni racha
    const nl=withSaved(()=>{setPos(before.fen);return legal().length});
    const c=nl<=1?'forz':wb<5&&wa<5?'dec':played===best?'mejor':wb>95&&wa>95?'dec':drop>=15?'grave':drop>=10?'error':drop>=5?'impre':'';
    let cc=c;
    // ¡brillante!: la mejor jugada y además un sacrificio (pierdes material tras la respuesta) sin estropear la posición
    if(c==='mejor'&&r&&r.lines&&r.lines[0]&&r.lines[0].pv.length>=1&&wa>=45&&wb<92){
      const mb=withSaved(()=>{setPos(before.fen);return matFor(pc)});
      const m2=withSaved(()=>{setPos(after.fen);for(const u of r.lines[0].pv.slice(0,2)){const x=uciMove(u);if(!x)break;make(x)}return matFor(pc)});
      if(m2-mb<=-2)cc='brillante'}
    const lm=moves[moves.length-1];if(lm&&cOf(lm.p)===pc)lm.mark=cc;
    if(lm&&cOf(lm.p)===pc)lm.qa=Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*drop)-3.1669));
    if(game&&game.q){qRecalc();game.q.last=QPTS[cc]}
    const bs=best&&played!==best&&c?withSaved(()=>{setPos(before.fen);const mm=uciMove(best);return mm?san(mm,legal()):''}):'';
    liveMsg={c:cc,san:lm?lm.san:'',best:bs};busy=false;render();next()},after);
  if(livePre&&livePre.k===k&&livePre.best)fin(livePre.s,livePre.best);
  else think(liveOpts(),r=>fin(r?r.s:0,rUci(r)),before)}
function bookMove(){
  const rb=repBook();if(rb)return rb;
  if(VR>=4||moves.length>=12||(game&&game.start))return null;
  const h=moves.map(uci);
  const c=LES.filter(l=>!l.fen&&l.g!=='Mates famosos'&&l.mv.length>h.length&&h.every((u,i)=>l.mv[i][0]===u)).map(l=>l.mv[h.length][0]);
  return c.length?uciMove(c[Math.floor(Math.random()*c.length)]):null}
function engineMove(){
  if(isDuo())return;
  busy=true;const P=varProf(gameProf()),t0=Date.now();
  if(P.sf&&sfState==='loading'){sfBoot();sfWait=engineMove;render();return}
  render();
  // Stockfish calibra UCI_Elo con un reloj de 60 s + 0,6 s por jugada: le damos ese mismo reloj
  if(game&&game.sfc==null)game.sfc=60000;
  const me=pc==='w'?'b':'w';
  // Con el Elo limitado, Stockfish decide su jugada al llegar a la profundidad 1+nivel (como mucho unas 12 jugadas), que alcanza
  // en una fracción de segundo: pensar más no cambia su fuerza, así que le ponemos un tope para que no haga esperar.
  // (en 2800 necesita profundidad ~19, que no alcanza rápido: ahí se mantiene su reloj sin tope)
  const cap=P.elo>=3190?2500:P.elo>=2800?0:P.elo>=2500?2000:P.elo>=2300?1200:700;
  let lv=P.sf?(sfState==='ready'?{sf:true,elo:P.elo>=3190?0:P.elo,clock:Math.max(1500,Math.round(game?game.sfc:60000)),cap,mpv:P.sty||P.err?3:1}:FALLBACK):P;
  if(clk){// con reloj real: Stockfish recibe los dos relojes; el resto piensa menos si va justo
    const mine=Math.max(100,Math.round(clkRem(me))),his=Math.max(100,Math.round(clkRem(pc)));
    if(lv.sf)lv={sf:true,elo:lv.elo,wt:me==='w'?mine:his,bt:me==='b'?mine:his,inc:clk.inc,cap,mpv:lv.mpv};
    else lv=Object.assign({},lv,{ms:Math.max(80,Math.min(lv.ms,mine/40+clk.inc*.6))})}
  if(P.ep&&lv.sf)lv={sf:true,elo:0,ms:clk?Math.max(150,Math.min(450,clkRem(me)/40)):450,mpv:5};
  const bk=P.elo<3190?(rivBook()||bookMove()):null;
  if(bk){later(()=>{busy=false;antJudge(bk);applyMove(bk);render();livePreStart()},clk?Math.min(500,clkRem(me)/20):500);return}
  think(lv,r=>{
    if(lv.clock&&game)game.sfc=game.sfc+600-(Date.now()-t0);
    if(lv.sf&&P.ep)r=twinPick(r,P.ep,P.sty);else if(lv.sf&&P.sty)r=styPick(r,P.sty);
    if(lv.sf&&P.err&&Math.random()<P.err)r=errPick(r);
    const go=()=>{busy=false;if(!r){render();return}if(!r.h&&!r.tw){evalW=T==='w'?r.s:-r.s;evSkip=true}const m=findMove(r);if(m){antJudge(m);applyMove(m)}render();livePreStart()};
    const wait=clk?0:Math.max(0,350-(Date.now()-t0));wait?later(go,wait):go()})}
// pedir ayuda (mejor jugada o deshacer) saca la partida del Elo: se dice la primera vez, para que no pase sin enterarte
function aidOn(){if(!game||game.aids)return;if(!game.duo&&!game.var&&!game.from&&!game.odds&&!game.casa&&!game.tour&&!gameExam)toast('Has usado una ayuda: esta partida ya no cuenta para tu Elo.');game.aids=true}
function askHint(){
  if(busy||over||T!==pc||act)return;busy=true;sel=-1;aidOn();render();
  think(sfState==='ready'&&VR<2?{sf:true,elo:0,ms:1500}:{d:40,ms:2200,noise:0},r=>{busy=false;if(r){const m=findMove(r);if(m){hint={m,san:san(m,legal()),s:r.s,d:r.d,sf:r.sf};evalW=T==='w'?r.s:-r.s}}render()})}
function undo(){undo0();if(!act&&game&&!over)evalBg()}
function undo0(){
  if(clk)return;
  if(isDuo()){cancel();const m=moves.pop();if(!m){render();return}keys.pop();unmake(m);pc=T;over=null;hint=null;sel=-1;promo=null;render();return}
  cancel();antWait=false;antMsg=null;if(game)game.antG=undefined;if(!moves.length){render();return}
  aidOn();
  do{const m=moves.pop();keys.pop();unmake(m)}while(moves.length&&T!==pc);
  over=null;hint=null;sel=-1;promo=null;liveMsg=null;livePre=null;qRecalc();if(game&&game.q)game.q.last=0;render();if(T!==pc)engineMove();else livePreStart()}

