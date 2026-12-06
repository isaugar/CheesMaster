// ---------- partida libre ----------
function newGame(exam){
  if(!tourLeave()){render();return}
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
function recordGame(){
  if(!game||game.saved)return;game.saved=true;if(game.ant)antFinish();if(game.duo){if(game.casa)casaFromGame();return}const repInfo=game.rep&&game.rep.st==='dev'?{ply:game.rep.ply,exp:game.rep.exp}:null;
  const mv=moves.slice(game.base).map(uci);if(mv.length<2)return;
  const res=over.indexOf('Has ganado')>=0?'w':over.indexOf('Gana la máquina')>=0?'l':'d';
  game.xp=rpgGame(res,mv.length,game);
  // las variantes no van a tus partidas (no se pueden analizar con Stockfish) ni cuentan para tu Elo
  if(game.var){const R=varRec[game.var]||{w:0,d:0,l:0};R[res]=(R[res]||0)+1;varRec[game.var]=R;store.set('varRec',varRec);game.eloRes={why:'es una variante'};if(clk)clk.run=null;return}
  const g={id:game.id,date:game.date,pc:game.pc,opp:game.opp,start:game.start,moves:mv,res,aids:game.aids,exam:game.exam,qm:game.quesometro,tc:game.tc||null,why:over,rep:repInfo};
  if(clk)clk.run=null;
  g.from=game.from?game.from.label:null;g.rated=!g.aids&&mv.length>=10&&!game.from&&!game.odds;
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
  else if(!g.from&&!game.exam)game.eloRes={why:game.odds?'es una partida con ventaja':mv.length<10?'la partida fue muy corta':game.quesometro?'con el Catador no cuenta':'has usado deshacer, pistas o cambiado el nivel'};
  if(game.estr){const o={w:3,d:2,l:1};if(!estrB[game.estr]||o[res]>o[estrB[game.estr]]){estrB[game.estr]=res;store.set('estr',estrB)}}
  if(game.hist){const hg=GM.find(x=>x.id===game.hist);if(hg){const o={w:3,d:2,l:1};if(!histB[hg.id]||o[res]>o[histB[hg.id]]){histB[hg.id]=res;store.set('histB',histB)}game.histEnd={res,real:histRealSan(hg),los:histLN(hg)}}}
  if(game.tour&&tour&&!tour.done&&tour.round===game.tour&&(game.tourId==null||game.tourId===tour.id)){game.tourEnd=tourResult(res);g.tour=1}
  if(game.riv){g.riv=game.riv;g.rivN=game.odds?'Stockfish '+(rivOf()||{tag:''}).tag.toLowerCase():(rivOf()||{}).n||null;if(game.odds)g.odds=game.odds;rivResult(res,!g.aids)}
  if(game.jefe)rpgJefe(game.jefe,res,!g.aids);
  if(game.sop)sopResult(res,!g.aids);
  if(!g.from)coach[res]++;games.unshift(g);games=games.slice(0,GAMES_MAX);saveGames();saveCoach();
  if(g.rated&&autoFx){autoAna=g;setTimeout(()=>{if(autoAna===g&&!act&&over)analyze(g)},2000)}}
