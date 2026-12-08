// ---------- primeros pasos: cómo se mueve cada pieza ----------
// Para quien nunca ha jugado. Cada lección tiene una o varias pruebas cortas:
//  - stars: lleva la pieza por todas las estrellas (las piezas negras no se mueven: siempre te toca a ti)
//  - cap:   come todas las piezas negras
//  - move:  haz una jugada concreta (enroque, captura al paso, coronar)
//  - sq:    toca la casilla que te pido (sus nombres)
//  - san:   juega la jugada escrita (las negras responden solas)
const PP=[
  {id:'torre',t:'La torre',d:'La torre va en línea recta: hacia arriba, hacia abajo o hacia los lados, tantas casillas como quiera. No puede saltar por encima de otras piezas.',
   S:[{fen:'8/8/8/8/8/8/8/R7 w - - 0 1',g:'stars',s:['a6','f6','f2'],q:'Recoge las estrellas con la torre.'},
      {fen:'8/8/8/8/3R4/8/8/8 w - - 0 1',g:'stars',s:['d8','h8','h1','a1'],q:'Ahora desde el centro: recoge todas las estrellas.'}]},
  {id:'alfil',t:'El alfil',d:'El alfil va en diagonal, tantas casillas como quiera. Siempre se queda en casillas del mismo color.',
   S:[{fen:'8/8/8/8/8/8/8/2B5 w - - 0 1',g:'stars',s:['e3','g5','d8'],q:'Recoge las estrellas con el alfil.'},
      {fen:'8/8/8/8/8/8/8/5B2 w - - 0 1',g:'stars',s:['b5','e8','h5'],q:'Otra vez, con el otro alfil.'}]},
  {id:'dama',t:'La dama',d:'La dama es la pieza más fuerte: se mueve como la torre y como el alfil a la vez, en línea recta o en diagonal.',
   S:[{fen:'8/8/8/8/8/8/8/3Q4 w - - 0 1',g:'stars',s:['d5','h5','e8','a4'],q:'Recoge las estrellas con la dama.'}]},
  {id:'rey',t:'El rey',d:'El rey va a cualquier casilla de al lado: una sola, en línea recta o en diagonal. Es la pieza que hay que proteger: si le dan jaque mate, se pierde la partida.',
   S:[{fen:'8/8/8/8/8/8/8/4K3 w - - 0 1',g:'stars',s:['d2','c3','c4','d5'],q:'Recoge las estrellas con el rey, casilla a casilla.'}]},
  {id:'caballo',t:'El caballo',d:'El caballo salta en forma de L: dos casillas en una dirección y una hacia el lado. Es la única pieza que salta por encima de las demás.',
   S:[{fen:'8/8/8/8/8/8/8/1N6 w - - 0 1',g:'stars',s:['c3','e4','f6','h7'],q:'Recoge las estrellas con el caballo.'},
      {fen:'8/8/8/8/8/8/PPPPPPPP/6N1 w - - 0 1',g:'stars',s:['f3','g5','e6','d8'],q:'Salta por encima de los peones y recoge las estrellas.',only:'n'}]},
  {id:'peon',t:'El peón',d:'El peón avanza una casilla hacia delante (dos, si aún no se ha movido) y nunca va hacia atrás. Para comer va en diagonal, una casilla hacia delante.',
   S:[{fen:'8/8/8/8/8/8/4P3/8 w - - 0 1',g:'stars',s:['e4','e5','e7'],q:'Lleva el peón por las estrellas. Desde su casilla puede avanzar dos.'},
      {fen:'8/8/8/8/2p5/3p4/4P3/8 w - - 0 1',g:'cap',q:'El peón come en diagonal: come los dos peones negros.'},
      {fen:'8/P7/8/8/8/8/8/8 w - - 0 1',g:'move',k:'promo',q:'Si un peón llega al final del tablero, se convierte en otra pieza (casi siempre en dama). Llévalo hasta arriba.'}]},
  {id:'comer',t:'Comer piezas',d:'Para comer, mueve tu pieza a la casilla de una pieza rival: la quitas del tablero. Cada pieza come como se mueve (el peón, en diagonal).',
   S:[{fen:'8/8/p4p2/8/8/8/5p2/R7 w - - 0 1',g:'cap',q:'Come los tres peones negros con la torre.'},
      {fen:'8/8/8/3p4/8/2p1p3/8/1N6 w - - 0 1',g:'cap',q:'Ahora con el caballo: come las tres piezas.'}]},
  {id:'especial',t:'Jugadas especiales',d:'Tres jugadas que hay que conocer: el enroque (el rey se pone a salvo y la torre sale), la captura al paso y la coronación.',
   S:[{fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1',g:'move',k:'oo',q:'Enroque corto: mueve el rey dos casillas hacia la torre de la derecha. La torre salta al otro lado del rey.'},
      {fen:'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1',g:'move',k:'ooo',q:'Enroque largo: mueve el rey dos casillas hacia la torre de la izquierda.'},
      {fen:'4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',g:'move',k:'ep',q:'El peón negro acaba de avanzar dos casillas y se ha puesto al lado del tuyo. Solo en esta jugada puedes comerlo «al paso»: mueve tu peón en diagonal, detrás de él.'}]},
  {id:'leer',t:'Leer jugadas',d:'Las jugadas se escriben con la inicial de la pieza y la casilla adonde va: Cf3 es «caballo a f3». R rey, D dama, T torre, A alfil, C caballo; el peón no lleva letra.',
   S:[{fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',g:'sq',s:['e4','a1','h8','d5','c6','g2'],q:'Cada casilla tiene nombre: la letra de su columna (a–h, abajo) y el número de su fila (1–8, a la izquierda). Toca la casilla que te pido.'},
      {fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',g:'san',mv:['e4','e5','Cf3','Cc6','Ab5','a6','Axc6','dxc6'],q:'Juega lo que está escrito. La «x» significa que esa pieza come.'},
      {fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',g:'san',mv:['e4','e5','Cf3','Cc6','Ac4','Ac5','O-O'],q:'O-O es el enroque corto (y O-O-O, el largo).'},
      {fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',g:'san',mv:['e4','e5','Dh5','Cc6','Ac4','Cf6','Dxf7#'],q:'«+» quiere decir jaque y «#», jaque mate.'}]}];
// cómo se lee una jugada escrita: «Cxf3+» → caballo come en f3, jaque
const PPN={R:'el rey',D:'la dama',T:'una torre',A:'un alfil',C:'un caballo'};
function ppSanHelp(s){if(/^O-O-O/.test(s))return'enroque largo';if(/^O-O/.test(s))return'enroque corto';
  const m=s.match(/^([RDTAC])?([a-h])?([1-8])?(x)?([a-h][1-8])(=[DTAC])?([+#])?$/);if(!m)return'';
  const who=m[1]?PPN[m[1]]:'un peón';return`${who} ${m[4]?'come en':'va a'} ${m[5]}${m[6]?', y corona':''}${m[7]==='#'?': ¡jaque mate!':m[7]==='+'?': jaque':''}`}
const ppStrip=s=>s.replace(/[+#]/g,'');
const ppFind=t=>{const L=legal();return L.find(m=>ppStrip(san(m,L))===ppStrip(t))};
let ppP=store.get('pp',{});   // {torre:1,…}: lecciones terminadas
const ppDone=()=>PP.filter(l=>ppP[l.id]).length;
const ppSq=n=>(8-(+n[1]))*8+'abcdefgh'.indexOf(n[0]);
function ppStart(i,s){i=Math.max(0,Math.min(PP.length-1,i|0));s=s|0;const L=PP[i],S=L.S[s];
  cancel();clk=null;over=null;hint=null;sel=-1;promo=null;tab='ruta';setHash('primeros');
  loadStart(S.fen);pc='w';moves=[];keys=[];
  act={type:'pp',i,s,st:'run',n:0,stars:S.g==='sq'?[]:(S.s||[]).map(ppSq),sqs:S.g==='sq'?S.s.slice():null,k:0,msg:null};render();window.scrollTo({top:0,behavior:'smooth'})}
// ¿esta jugada se puede hacer en la prueba? (en la del caballo con peones, solo se mueve el caballo)
const ppAllow=m=>{const S=PP[act.i].S[act.s];return!S.only||m.p.toLowerCase()===S.only};
function ppMove(m){const L=PP[act.i],S=L.S[act.s];
  if(S.g==='san'){const want=ppFind(S.mv[act.k]);
    if(!want||want.f!==m.f||want.t!==m.t||(want.pr||'')!==(m.pr||'')){const Lg=legal();act.msg=`Esa sería ${san(m,Lg)}. Busca ${S.mv[act.k]}: ${ppSanHelp(S.mv[act.k])}.`;sel=-1;sfx('move');render();return}
    make(m);m.san=S.mv[act.k];moves.push(m);act.k++;act.n++;sel=-1;act.msg=null;sfx(m.c?'capture':'move');
    if(act.k>=S.mv.length){act.st='done';ppStage();sfx('end');render();return}
    render();const a0=act;later(()=>{if(act!==a0)return;const r=ppFind(S.mv[act.k]);if(r){make(r);r.san=S.mv[act.k];moves.push(r);act.k++;sfx(r.c?'capture':'move')}
      if(act.k>=S.mv.length){act.st='done';ppStage();sfx('end')}render()},550);return}
  if(!ppAllow(m)){act.msg='En esta prueba solo se mueve el caballo.';sel=-1;render();return}
  if(S.g==='move'){const ok=S.k==='promo'?!!m.pr:S.k==='ep'?m.fl===1:S.k==='oo'?m.fl===3||(m.rf!=null&&m.rf>m.f):S.k==='ooo'?m.fl===4||(m.rf!=null&&m.rf<m.f):false;   // fl 3/4: enroque corto/largo (en 960, rf: la torre)
    make(m);moves=[m];act.n++;sel=-1;
    if(ok){act.st='done';ppStage();sfx('end')}else{act.st='bad';act.msg=S.k==='promo'?'Llévalo hasta la última fila.':S.k==='ep'?'Esa no es: come el peón negro en diagonal, pasando detrás de él.':'Esa no es: mueve el rey dos casillas hacia la torre.';sfx('move')}
    render();return}
  make(m);T='w';EP=-1;moves=[m];act.n++;sel=-1;act.msg=null;
  if(S.g==='stars'){const k=act.stars.indexOf(m.t);if(k>=0){act.stars.splice(k,1);sfx(act.stars.length?'check':'end')}else sfx('move');if(!act.stars.length){act.st='done';ppStage()}}
  else if(S.g==='cap'){const left=B.some(p=>p&&cOf(p)==='b');sfx(!left?'end':m.c?'capture':'move');if(!left){act.st='done';ppStage()}
    else if(!legal().some(x=>x.c)&&!B.some((p,q)=>p&&cOf(p)==='w'&&p.toLowerCase()!=='p')){act.st='bad';act.msg='Así ya no puedes comer el que queda: inténtalo otra vez.'}}
  render()}
// al terminar una prueba: si era la última de la lección, se apunta
function ppStage(){const L=PP[act.i];if(act.s<L.S.length-1)return;if(!ppP[L.id]){ppP[L.id]=1;store.set('pp',ppP);const x=typeof rpgGain==='function'?rpgGain(20,'Primeros pasos: '+L.t.toLowerCase()):0;act.xp=x;
  if(ppDone()===PP.length)toast('¡Primeros pasos completados! Ahora, a jugar: la máquina juega a tu nivel.')}}
// la prueba de las casillas: tocar la que se pide (si no, te dice cuál has tocado)
function ppSqClick(sq){if(!act||act.type!=='pp'||act.st!=='run'||!act.sqs)return false;
  if(sqn(sq)===act.sqs[0]){act.sqs.shift();act.msg=null;sfx(act.sqs.length?'check':'end');if(!act.sqs.length){act.st='done';ppStage()}}
  else{act.msg=`Esa es la ${sqn(sq)}. Busca la ${act.sqs[0]}: columna ${act.sqs[0][0]}, fila ${act.sqs[0][1]}.`;sfx('move')}
  render();return true}
function ppPanel(){const L=PP[act.i],S=L.S[act.s],N=L.S.length,last=act.s>=N-1,lastL=act.i>=PP.length-1;
  let x=`<button class="back" data-a="ruta">← Volver a la ruta</button><p class="lg">Primeros pasos · ${act.i+1} de ${PP.length}${N>1?` · prueba ${act.s+1} de ${N}`:''}</p><h2>${L.t}</h2>`;
  x+=`<p class="ln">${L.d}</p>`;
  x+=petOk()?`<div class="petq"><span class="pm" aria-hidden="true">${casDragon(40,act.st==='done',true,petLook())}</span><p class="bub"><b>${S.q}</b></p></div>`:`<p class="ln"><b>${S.q}</b></p>`;
  if(S.g==='sq'&&act.st==='run')x+=`<p class="ppask">Toca la casilla <b>${act.sqs[0]}</b></p><p class="sub">${S.s.length-act.sqs.length} de ${S.s.length}</p>`;
  if(S.g==='san'){if(act.st==='run'&&act.k<S.mv.length&&T==='w')x+=`<p class="ppask">Juega <b>${S.mv[act.k]}</b></p><p class="sub">Es decir: ${ppSanHelp(S.mv[act.k])}.</p>`;
    else if(act.st==='run')x+=`<p class="sub">Las negras juegan ${S.mv[act.k]||''}…</p>`;
    if(act.k)x+=`<p class="ppline">${S.mv.slice(0,act.k).map((s,j)=>(j%2?'':`${j/2+1}. `)+s).join(' ')}</p>`}
  if(S.g==='stars'&&act.st==='run')x+=`<p class="sub">${act.stars.length===1?'Queda 1 estrella':`Quedan ${act.stars.length} estrellas`} · ${pl2(act.n,'jugada','jugadas')}</p>`;
  if(act.msg)x+=`<p class="warn">${act.msg}</p>`;
  if(act.st==='done'){x+=`<p class="okm">${last?'¡Lección terminada!':'¡Bien!'}</p>${last&&act.xp&&rpgOn?`<p class="sub">+${act.xp} XP</p>`:''}<div class="lact">`;
    x+=!last?btn('ppnext','Siguiente prueba',1):!lastL?btn('ppnext',`Siguiente: ${PP[act.i+1].t.toLowerCase()}`,1):btn('ppplay','¡A jugar!',1);
    x+=btn('ppretry','Repetir')+'</div>'}
  else x+=`<div class="lact">${btn('ppretry',act.st==='bad'?'Intentarlo otra vez':'Empezar de nuevo',act.st==='bad')}</div>`;
  x+=`<div class="ppdots" aria-label="Lecciones">${PP.map((l,i)=>`<button class="ppd${ppP[l.id]?' ok':''}${i===act.i?' cur':''}" data-a="ppgo" data-v="${i}" aria-label="${l.t}${ppP[l.id]?': hecha':''}">${i+1}</button>`).join('')}</div>`;
  return x}
// en la Ruta: la tarjeta de Primeros pasos (grande si aún no los has hecho)
function ppCard(){const d=ppDone(),all=d===PP.length,nx=PP.findIndex(l=>!ppP[l.id]);
  if(!all&&!d&&coach.elo!=null&&coach.elo>800)return`<p class="ppmini">¿Nunca has jugado? <button class="linkb" data-a="ppgo" data-v="0">Primeros pasos: cómo se mueve cada pieza</button></p>`;
  if(all)return`<p class="ppmini">Primeros pasos ✓ · <button class="linkb" data-a="ppgo" data-v="0">repasar cómo se mueven las piezas</button></p>`;
  return`<article class="card ppcard"><p class="lg">¿Nunca has jugado?</p><h2>Primeros pasos</h2><p class="ln">Cómo se mueve cada pieza, cómo se come, las jugadas especiales y cómo se leen las jugadas, en ${PP.length} lecciones cortas con el tablero.</p>${d?`<div class="prog"><i style="width:${Math.round(d/PP.length*100)}%"></i></div><p class="sub">${d} de ${PP.length} lecciones</p>`:''}<div class="lact">${btn('ppgo',d?`Seguir: ${PP[nx].t.toLowerCase()}`:'Empezar',1).replace('data-a="ppgo"',`data-a="ppgo" data-v="${nx}"`)}</div></article>`}
