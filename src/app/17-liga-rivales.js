// ---------- liga de rivales con personalidad ----------
// sty: gustos al elegir entre jugadas parecidas (q dama, cap capturas, chk jaques, pawn avanzar peones,
// trade cambiar piezas iguales, att acercarse al rey rival, dev desarrollar y enrocar). bk: sus aperturas.
// Frases: hi al empezar, cap cuando come, lost cuando pierde una pieza, win/lose cuando va ganando o perdiendo,
// endW cuando gana, endL cuando pierde, draw en tablas.
const RIV=[
 {id:'pepa',n:'Pepa',elo:400,tag:'Novata',c:'#c2185b',sty:{q:3},
  d:'Acaba de aprender. Le encanta sacar la dama muy pronto.',
  bk:['e2e4 e7e5 d1h5','e2e4 c7c5 d1h5','d2d4 d7d5 d1d3','e2e4 e7e5 g1f3 d8f6','d2d4 d7d5 c2c4 d8d6','e2e4 d7d5 e4d5 d8d5'],
  s:{hi:['¡Hola! Acabo de aprender a mover las piezas. ¡La dama es mi favorita!'],cap:['¡Ñam! Esa me la quedo.','¡Uy, qué bien!'],lost:['¡Ay! No la había visto.','¿Eso se puede hacer?'],
   win:['¿Voy ganando? ¡Qué ilusión!'],lose:['Esto se está poniendo feo…'],endW:['¡He ganado! No me lo creo.'],endL:['¡Bien jugado! Me has enseñado mucho.'],draw:['Tablas… ¡no está mal para mí!']}},
 {id:'toni',n:'Toni',elo:600,tag:'Comilón',c:'#d35400',sty:{cap:3,chk:1},
  d:'Si puede comer algo, lo come. Aunque no le convenga.',
  bk:['e2e4 e7e5 d2d4 e5d4 d1d4','e2e4 d7d5 e4d5 d8d5','d2d4 d7d5 c2c4 d5c4','e2e4 e7e5 g1f3 b8c6 d2d4 e5d4'],
  s:{hi:['Yo lo tengo claro: si se puede comer, se come.'],cap:['¡Al saco!','¡Para la colección!'],lost:['¡Eh! Que esa era mía.','Vaya, ahora comes tú.'],
   win:['Contando piezas, voy ganando yo.'],lose:['Me estoy quedando sin nada que comer…'],endW:['¡Me lo he comido todo!'],endL:['Vale, vale: a veces es mejor no comer.'],draw:['Tablas. Nos hemos comido de todo, ¿eh?']}},
 {id:'lucia',n:'Lucía',elo:800,tag:'Tramposa',c:'#7b1fa2',sty:{chk:2},
  d:'Se sabe trampas de apertura y busca jaques. No piques.',
  bk:['e2e4 e7e5 f1c4 b8c6 d1h5','e2e4 e7e5 f1c4 g8f6 d1f3','e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 f3g5','e2e4 e7e5 g1f3 b8c6 f1c4 c6d4','e2e4 e7e5 g1f3 g8f6 f3e5 b8c6','d2d4 e7e5 d4e5 b8c6 g1f3 d8e7','c2c4 e7e5'],
  s:{hi:['Te aviso: me sé unas cuantas trampas.'],cap:['¡Has caído!','Justo lo que esperaba.'],lost:['Vaya, esa trampa no ha funcionado.','Hmm, conoces el truco.'],
   win:['Te dije que tuvieras cuidado.'],lose:['Has visto mis trucos…'],endW:['¡Otra víctima de mis trampas!'],endL:['Has esquivado todas mis trampas. Te respeto.'],draw:['Tablas. La próxima vez te pillo.']}},
 {id:'ramon',n:'Ramón',elo:1000,tag:'Clásico',c:'#6d4c41',sty:{dev:2},
  d:'Juega la Italiana de toda la vida: desarrolla y enroca pronto.',
  bk:['e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3','e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6','d2d4 d7d5 c2c4 e7e6 b1c3 g8f6','d2d4 d7d5 g1f3 g8f6'],
  s:{hi:['En mis tiempos se jugaba la Italiana. Y se sigue jugando.'],cap:['Paciencia y buena letra.','Esto ya lo había visto yo.'],lost:['Ay, estos ojos…','Bien visto, joven.'],
   win:['La experiencia es un grado.'],lose:['Juegas mejor que mi nieto.'],endW:['Buena partida. Vuelve cuando quieras.'],endL:['¡Bravo! Ya me ganas a mí.'],draw:['Tablas. Como en los viejos tiempos.']}},
 {id:'nora',n:'Nora',elo:1150,tag:'Peonera',c:'#2e7d32',sty:{pawn:3},
  d:'Avanza los peones sin miedo para encerrar tus piezas.',
  bk:['f2f4 d7d5 g1f3 g8f6 e2e3','f2f4 g8f6 g1f3','e2e4 g7g6 d2d4 f8g7','d2d4 f7f5','e2e4 e7e6 d2d4 d7d5','c2c4 f7f5'],
  s:{hi:['Los peones son el alma del ajedrez. Y yo tengo ocho.'],cap:['Paso a paso.','Otro avance.'],lost:['¡Mis peones!','Eso no estaba en mis planes.'],
   win:['Mira cómo avanzan.'],lose:['Mis peones se han quedado solos…'],endW:['¡Ocho peones, una victoria!'],endL:['Me has ganado. Mis peones necesitan entrenar.'],draw:['Tablas: todo bloqueado.']}},
 {id:'marco',n:'Marco',elo:1320,tag:'Gambitero',c:'#c62828',sty:{chk:1,att:2},
  d:'Regala peones a cambio de ataque. Gambitos y a por tu rey.',
  bk:['e2e4 e7e5 f2f4','e2e4 e7e5 d2d4 e5d4 c2c3','e2e4 c7c5 d2d4 c5d4 c2c3','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b2b4','d2d4 d7d5 c2c4 e7e5','d2d4 g8f6 c2c4 e7e5','e2e4 e7e5 g1f3 b8c6 f1b5 f7f5','e2e4 e7e5 g1f3 b8c6 f1c4 g8f6'],
  s:{hi:['Un peón no es nada si a cambio tengo ataque.'],cap:['¡Al ataque!','Esto se pone interesante.'],lost:['Era un sacrificio… creo.','Bueno, el ataque sigue.'],
   win:['¡Huele a mate!'],lose:['El ataque no ha salido como esperaba.'],endW:['¡Así se juega un gambito!'],endL:['Me has refutado el gambito. Lo apunto.'],draw:['Tablas. Demasiado tranquilo para mí.']}},
 {id:'sofia',n:'Sofía',elo:1500,tag:'Muralla',c:'#455a64',sty:{trade:2},
  d:'Muy sólida: cambia piezas, se defiende y espera tu error.',
  bk:['d2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3','d2d4 g8f6 c1f4','d2d4 d7d5 c1f4','e2e4 c7c6 d2d4 d7d5','d2d4 d7d5 c2c4 c7c6','g1f3 d7d5','c2c4 c7c6'],
  s:{hi:['Para ganarme vas a tener que sudar.'],cap:['Cambiamos y simplificamos.','Una pieza menos de la que preocuparse.'],lost:['Un descuido. No volverá a pasar.'],
   win:['Paso a paso.'],lose:['Me defenderé hasta el final.'],endW:['La paciencia siempre gana.'],endL:['Has derribado la muralla. Enhorabuena.'],draw:['Tablas. Lo que yo decía: muy sólida.']}},
 {id:'dimitri',n:'Dimitri',elo:1700,tag:'Táctico',c:'#1565c0',sty:{chk:1,cap:1,att:1},
  d:'Busca posiciones afiladas, llenas de tácticas.',
  bk:['e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1e3','e2e4 e7e5 g1f3 b8c6 d2d4','e2e4 e7e6 d2d4 d7d5 b1c3','e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6','d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6'],
  s:{hi:['Calcula bien: aquí cada jugada cuenta.'],cap:['Táctica, amigo.','Lo tenía calculado.'],lost:['Interesante… muy interesante.','No esperaba esa jugada.'],
   win:['Ya lo he calculado todo.'],lose:['Me has pillado en mi propio terreno.'],endW:['Las combinaciones no perdonan.'],endL:['Me has superado en tácticas. Bravo.'],draw:['Tablas. Un buen duelo.']}},
 {id:'elena',n:'Elena',elo:1900,tag:'Estratega',c:'#00838f',sty:{dev:1},
  d:'Juego posicional: buenas casillas, peones sanos y planes largos.',
  bk:['d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5','d2d4 g8f6 c2c4 e7e6 g2g3 d7d5 f1g2','d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6','d2d4 d7d5 c2c4 e7e6 b1c3 g8f6','c2c4 e7e5'],
  s:{hi:['El ajedrez se gana con un buen plan, no con prisas.'],cap:['Todo según el plan.'],lost:['Hmm. Tendré que cambiar de plan.'],
   win:['Tu posición se va cerrando.'],lose:['Bien planteado. Muy bien.'],endW:['Un plan claro vale más que mil trucos.'],endL:['Tu plan ha sido mejor que el mío.'],draw:['Tablas: posición equilibrada.']}},
 {id:'victor',n:'Víctor',elo:2300,tag:'Maestro',c:'#212121',boss:1,sty:null,
  d:'El jefe final de la liga. Juega de todo y casi no falla.',
  bk:['e2e4 e7e5 g1f3 b8c6 f1b5','e2e4 c7c5 g1f3','d2d4 g8f6 c2c4','e2e4 c7c5','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6','d2d4 g8f6 c2c4 e7e6 b1c3 f8b4','d2d4 d7d5 c2c4 e7e6'],
  s:{hi:['Has llegado lejos. Veamos qué has aprendido.'],cap:['Correcto.'],lost:['Buena jugada. Muy buena.'],
   win:['Cuidado: aquí cada error se paga.'],lose:['Por fin, un rival de verdad.'],endW:['Sigue entrenando. Te espero aquí.'],endL:['Has ganado la liga. Eres el campeón de Cheesmaster.'],draw:['Tablas contra mí: eso dice mucho de ti.']}}];
const RIVM=Object.fromEntries(RIV.map(r=>[r.id,r]));
let rivOn=store.get('rivOn',false)&&!duo,rivSt=store.get('riv',null);
if(!rivSt||typeof rivSt!=='object'||!rivSt.r||typeof rivSt.r!=='object')rivSt={sel:null,r:{}};
const rivSave=()=>store.set('riv',rivSt);
const rivRec=R=>{const x=rivSt.r[R.id];return x&&typeof x==='object'?x:{w:0,d:0,l:0,c:0}};
const rivBeat=R=>rivRec(R).w>0;
const rivBeatN=()=>RIV.filter(rivBeat).length;
// abierto: el primero, el siguiente a uno vencido y los que no pasan de tu Elo
const rivOpen=i=>i===0||rivBeat(RIV[i-1])||(coach.elo!=null&&RIV[i].elo<=coach.elo);
function rivSel(){let i=RIV.findIndex(r=>r.id===rivSt.sel);if(i<0||!rivOpen(i)){i=RIV.findIndex((r,k)=>rivOpen(k)&&!rivBeat(r));if(i<0)i=RIV.length-1}return RIV[i]}
const rivGet=id=>RIVM[id]||ODDSM[id]||(String(id).startsWith('h:')?histR(id):cloneR(id));
const rivOf=()=>game&&game.riv?rivGet(game.riv):null;
function rivProf(R){const e=R.elo;if(R.ep&&sfState!=='failed')return{elo:Math.min(3190,e),lab:R.n,sf:1,sty:R.sty,ep:R.ep};if(e>=1320)return{elo:Math.min(3190,e),lab:R.n,sf:1,sty:R.sty,err:R.err||0};const H=PROF.filter(p=>!p.sf),b=H.reduce((x,p)=>Math.abs(p.elo-e)<Math.abs(x.elo-e)?p:x,H[0]);return Object.assign({},b,{sty:R.sty})}
// el rival juega sus aperturas mientras le sigas la línea
function rivBook(){const R=rivOf();if(!R)return null;if(R.tree)return cloneBook(R);if(game.start||moves.length>=16)return null;const h=moves.map(uci);
  const c=R.bk.map(l=>l.split(' ')).filter(l=>l.length>h.length&&h.every((u,i)=>l[i]===u)).map(l=>l[h.length]);
  return c.length?uciMove(c[Math.floor(Math.random()*c.length)]):null}
// con Stockfish: entre las 3 mejores jugadas, la que más le gusta si no es peor (25 centipeones como mucho)
function styPick(r,sty){
  if(!sty||!r||!r.lines||r.lines.length<2)return r;const u0=rUci(r),L=r.lines,l0=L.find(l=>l.u===u0),s0=l0?l0.s:Math.min(...L.map(l=>l.s));
  let best=null,bw=-1;for(const l of L){if(l.s<s0-25)continue;const m=uciMove(l.u);if(!m)continue;const w=styF(m,sty)+(l.u===u0?.5:0);if(w>bw){best=l;bw=w}}
  if(!best||best.u===u0)return r;const m=uciMove(best.u);return Object.assign({},r,{f:m.f,t:m.t,pr:m.pr||''})}
// frases: una cada poco, nunca encima de otra reciente
let rivMsg=null,rivMsgT=0;
function rivSay(k,force){const R=rivOf();if(!R||!R.s[k])return;const now=Date.now();if(!force&&rivMsg&&now-rivMsg.at<6000)return;
  const L=R.s[k];rivMsg={t:L[Math.floor(Math.random()*L.length)],at:now,k};clearTimeout(rivMsgT);
  rivMsgT=setTimeout(()=>{rivMsg=null;if(tab==='play'&&!act)renderBoard()},5200)}
function rivHook(m){// después de cada jugada de una partida contra un rival
  const R=rivOf();if(!R||over||!m)return;const rc=pc==='w'?'b':'w',byR=cOf(m.p)===rc,v=m.c?({q:9,r:5,b:3,n:3,p:1}[m.c.toLowerCase()]||0):0;
  if(game.d0==null)game.d0=withSaved(()=>{setPos(game.start||START_FEN);return capInfo().diff});const d=(rc==='w'?1:-1)*(capInfo().diff-game.d0);game.rv=game.rv||{};
  if(d>=3&&!game.rv.win){game.rv.win=1;rivSay('win',1);return}
  if(d<=-3&&!game.rv.lose){game.rv.lose=1;rivSay('lose',1);return}
  if(byR&&v>=3&&Math.random()<.6)rivSay('cap');else if(!byR&&v>=3&&Math.random()<.6)rivSay('lost')}
function rivResult(res,clean){// res desde tu punto de vista: w ganas, l pierdes, d tablas
  const R=rivOf();if(!R)return;const x=Object.assign({},rivRec(R)),first=res==='w'&&!x.w;x[res]=(x[res]||0)+1;if(res==='w'&&clean)x.c=(x.c||0)+1;rivSt.r[R.id]=x;
  const i=RIV.indexOf(R),oi=ODDS_R.indexOf(R);game.rivEnd={t:(L=>L[Math.floor(Math.random()*L.length)])(R.s[res==='w'?'endL':res==='l'?'endW':'draw']),next:first&&i>=0&&i<RIV.length-1?RIV[i+1].id:first&&oi>=0&&oi<ODDS_R.length-1?ODDS_R[oi+1].id:null,last:first&&i>=0&&i===RIV.length-1,lastT:first&&oi===ODDS_R.length-1?'¡Has ganado a Stockfish sin límite con solo un peón de ventaja!':''};
  if(game.rivEnd.next){if(oi>=0)rivSt.osel=game.rivEnd.next;else rivSt.sel=game.rivEnd.next}rivSave();clearTimeout(rivMsgT);rivMsg=null}
