// ---------- estructuras de peones: el plan de cada bando en seis estructuras típicas ----------
// Posiciones sacadas de aperturas reales (comprobadas con Stockfish: todas cerca del equilibrio). Flechas: ideas del plan.
const ESTR=[
 {id:'iqp',t:'Peón aislado de dama',fen:'r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 b - - 5 10',side:'w',from:'Caro-Kann, ataque Panov',
  intro:'El peón de d4 no tiene peones vecinos en las columnas c y e: ningún peón puede defenderlo. En el final es una debilidad, pero en el medio juego da espacio y dos casillas muy buenas, e5 y c5, para tus piezas.',
  w:['Juega activo y ataca: un caballo en e5, el alfil apuntando a h7 y la torre por la tercera fila.','La ruptura d4-d5 abre el juego cuando tus piezas están mejor colocadas que las del rival.','Evita los cambios: cada pieza que sale del tablero acerca el final, donde el peón aislado solo es una debilidad.'],
  b:['Bloquea el peón: un caballo en d5 es la pieza ideal, porque ningún peón puede echarlo.','Cambia piezas, sobre todo las que atacan a tu rey.','En el final, ataca el peón con las torres y el rey: es tu objetivo.'],
  aw:['f3e5','d4d5','d1d3'],ab:['e7f6','b7b6']},
 {id:'carlsbad',t:'Carlsbad: el ataque de minorías',fen:'r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 b - - 5 11',side:'w',from:'Gambito de Dama, variante del cambio',
  intro:'Tras el cambio en d5, las blancas tienen dos peones contra tres en el flanco de dama (a y b contra a, b y c). Parece raro, pero atacar allí con menos peones sirve para dejarle al rival un peón débil.',
  w:['Ataque de minorías: b4 y b5 para cambiar en c6 y dejar a las negras un peón retrasado o aislado.','La torre de b1 apoya el avance; cuando se abra la columna c, llévala allí para atacar ese peón.','Otra idea: f3 y e4 para romper en el centro si las negras atacan tu rey.'],
  b:['Juega en el flanco de rey: caballo a e4, ...Cg6 y ...f5, a por el rey blanco.','Cuando llegue b5, a veces conviene responder ...c5 o recapturar con el peón de a6 para no dejar c6 débil.','Cambia tu alfil de c8 por el de d3 (por f5 o g4): es el mejor defensor blanco.'],
  aw:['b2b4','b4b5'],ab:['f6e4','f8g6','f7f5']},
 {id:'cadena',t:'La cadena de peones',fen:'r1b1kb1r/pp3ppp/1qn1p3/3pPn2/3P4/2N2N2/PP2BPPP/R1BQK2R w KQkq - 3 9',side:'b',from:'Defensa Francesa, variante del avance',
  intro:'Una cadena: los peones blancos e5 y d4 contra los negros e6 y d5. La regla clásica dice que una cadena se ataca por su base, el peón que sostiene a los demás (aquí, d4).',
  w:['Sostén d4: si cae, toda la cadena se viene abajo. Ca4 gana tiempo atacando a la dama.','Tienes más espacio en el flanco de rey: ataca allí, por ejemplo con g4 para echar al caballo de f5.','Coloca el alfil de c1 en e3 para defender d4 y meter más piezas en la lucha.'],
  b:['Presiona d4, la base de la cadena, con los caballos de c6 y f5 y la dama en b6.','Después, ...f6 golpea la cabeza de la cadena (e5) y abre la columna f para tu torre.','Tu alfil de c8 está encerrado detrás de e6: sácalo por d7 o cámbialo.'],
  aw:['g2g4','c3a4'],ab:['f7f6','f5d4']},
 {id:'sicil',t:'El pequeño centro siciliano',fen:'r1bq1rk1/1p2bppp/p1nppn2/8/3NPP2/2N1B3/PPP1B1PP/R3QRK1 b - - 4 10',side:'b',from:'Defensa Siciliana, Scheveningen',
  intro:'Las negras tienen un centro pequeño pero muy sólido (peones de d6 y e6) y la columna c semiabierta. Las blancas tienen más espacio y apuntan al rey negro.',
  w:['Ataca en el flanco de rey: Dg3, f5 o e5, y a veces g4-g5 para echar al caballo de f6.','La ruptura e4-e5 abre líneas contra el rey: prepárala bien.','Vigila tu caballo de c3: es el blanco del contraataque negro.'],
  b:['Contraataca en el flanco de dama: ...Dc7, ...b5 y ...b4 para echar al caballo de c3, y presión en la columna c.','Las rupturas ...d5 o ...e5 liberan tu juego en el momento justo.','No te quedes esperando: si solo ataca uno, su ataque llega primero.'],
  aw:['f4f5','e4e5','e1g3'],ab:['b7b5','d8c7','d6d5']},
 {id:'stonewall',t:'El Stonewall',fen:'r2q1rk1/pb3ppp/1pnbpn2/2ppN3/3P1P2/2PBP3/PP1N2PP/R1BQ1RK1 w - - 2 10',side:'w',from:'Apertura de peón de dama, sistema Stonewall',
  intro:'Las blancas levantan un muro con los peones de c3, d4, e3 y f4. La casilla e5 es un puesto fijo para el caballo; a cambio, e4 queda como un agujero para las negras.',
  w:['El caballo de e5 es la pieza clave: apóyalo y no lo cambies sin motivo.','Ataca al rey: Df3 o Tf3-h3, y g4-g5 para echar al caballo de f6.','Tu alfil de c1 es el «malo» (detrás de tus peones): sácalo por d2 y e1 hasta h4.'],
  b:['Ocupa e4 con un caballo: es tu casilla fuerte, ningún peón blanco puede echarlo.','Desafía al caballo de e5 con ...Cd7 o cámbialo en el momento justo.','Juega en el flanco de dama: ...c4 y ...b5-b4.'],
  aw:['f1f3','g2g4','d1f3'],ab:['f6e4','c5c4']},
 {id:'mayoria',t:'Mayorías en el final',fen:'2r3k1/pp3ppp/4n3/8/8/2N5/PPP2PP1/3R2K1 w - - 0 22',side:'w',from:'Final de torre y caballo',
  intro:'En el final cuentan las mayorías: las blancas tienen tres peones contra dos en el flanco de dama y las negras, tres contra dos en el de rey. Quien antes consiga un peón pasado suele ganar.',
  w:['Activa el rey: en el final es una pieza fuerte. Rf1, Re2 y Rd3.','Avanza la mayoría empezando por el peón sin rival delante (el candidato, aquí el de c) y apóyalo con los demás: b4, c4, c5…','Las torres, detrás de los peones pasados: los empujan y los defienden.'],
  b:['Haz lo mismo en tu flanco: rey al centro y avanza los peones de f, g y h.','Frena la mayoría blanca con el rey y la torre en la columna c.','Cambia piezas solo si tu peón pasado llega antes que el suyo.'],
  aw:['g1f1','b2b4','c2c4'],ab:['g8f8','f7f5']}];
let estrB=store.get('estr',{});if(!estrB||typeof estrB!=='object')estrB={};
function estrMap(){
  let x=`<p class="lead">Los peones marcan el plan. Aquí tienes seis estructuras típicas: qué busca cada bando y, cuando lo tengas claro, a jugarlas contra la máquina.</p><article class="lvl"><div class="topics">`;
  ESTR.forEach((E,i)=>{const r=estrB[E.id];
    x+=`<button class="topic${r?' hecho':''}" data-estr="${E.id}"><span class="tick">${r?'✓':i+1}</span><span class="tt">${E.t}<small>${E.from}</small></span>${r?`<span class="sub">${r==='w'?'ganada':r==='d'?'tablas':'jugada'}</span>`:''}</button>`});
  return x+'</article>'}
function estrSide(){const n=ESTR.filter(E=>estrB[E.id]).length;return `<h2>Estructuras de peones</h2><div class="elo"><b>${n}</b><span>de ${ESTR.length} jugadas</span></div><p class="sub">Elige una estructura, lee el plan de cada bando y juégala contra la máquina. Se juega al nivel que tengas elegido en «Jugar».</p>`}
function estrOpen(id){const E=ESTR.find(x=>x.id===id);if(!E)return;cancel();clk=null;tab='ruta';setHash('estructuras');loadStart(E.fen);act={type:'estr',id,side:E.side};pc=E.side;render()}
function estrArrows(){if(!act||act.type!=='estr')return[];const E=ESTR.find(x=>x.id===act.id);if(!E)return[];
  return (act.side==='w'?E.aw:E.ab).map(u=>({m:{f:sqi(u.slice(0,2)),t:sqi(u.slice(2,4))},c:act.side==='w'?'#2f6fed':'#e8890c'}))}
function estrPanel(){const E=ESTR.find(x=>x.id===act.id),P=act.side==='w'?E.w:E.b,r=estrB[E.id];
  return `<button class="back" data-a="estrx">← Volver a las estructuras</button><h2>${E.t}</h2><p class="sub">${E.from}</p><p class="ln">${E.intro}</p>
    <div class="seg" id="segEstr" style="margin:6px 0 10px">${[['w','Plan de las blancas'],['b','Plan de las negras']].map(([c,t])=>`<button data-a="estrside" data-v="${c}" class="${act.side===c?'on':''}">${t}</button>`).join('')}</div>
    <ul class="estrl">${P.map(t=>`<li>${t}</li>`).join('')}</ul><p class="note">Las flechas del tablero marcan las ideas del plan de las ${colN(act.side)}.</p>
    <div class="lact">${btn('estrplay','Jugar con '+colN(act.side),1)}${btn('estrana','Analizarla')}</div>${r?`<p class="sub">Ya la has jugado: ${r==='w'?'la ganaste':r==='d'?'acabó en tablas':'esta vez ganó la máquina'}.</p>`:''}`}
