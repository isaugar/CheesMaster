{
const $=id=>document.getElementById(id);
const SP={n:'C',b:'A',r:'T',q:'D',k:'R'};
const NAME={k:'rey',q:'dama',r:'torre',b:'alfil',n:'caballo',p:'peón'};
// Por debajo de 1320: jugador «humano» (rootHuman). blunder = probabilidad de jugar sin pensar.
// Calibrado con tools/calibrar_niveles.js (partidas entre niveles y contra Stockfish 1320).
const PROF=[{elo:400,lab:'Principiante absoluto',h:1,blunder:.30,d:0,noise:100,seeMate:.5,ms:300},{elo:600,lab:'Principiante',h:1,blunder:.14,d:1,noise:140,ms:300},
 {elo:800,lab:'Novato',h:1,blunder:.10,d:2,noise:120,ms:400},{elo:1000,lab:'Aficionado',h:1,blunder:.07,d:2,noise:80,ms:500},{elo:1150,lab:'Aficionado avanzado',h:1,blunder:.07,d:3,noise:78,ms:700},
 {elo:1320,lab:'Jugador de club',sf:1},{elo:1500,lab:'Jugador de club fuerte',sf:1},{elo:1700,lab:'Experto de club',sf:1},{elo:1900,lab:'Experto',sf:1},{elo:2100,lab:'Candidato a maestro',sf:1},
 {elo:2300,lab:'Maestro FIDE',sf:1},{elo:2500,lab:'Gran maestro',sf:1},{elo:2800,lab:'Campeón del mundo',sf:1},{elo:3190,lab:'Stockfish sin límite',sf:1}];
const FALLBACK={d:40,ms:1800,noise:0};
/*LES*/const LES=[
{g:'Mates famosos',t:'Mate del Pastor',side:'w',intro:'El mate más famoso entre principiantes: dama y alfil atacan f7, la casilla más débil de las negras.',mv:[
['e2e4','Abres el centro y liberas la dama y el alfil.'],['e7e5','Las negras responden igual en el centro.'],['f1c4','El alfil apunta directamente a f7.'],['b8c6','Las negras desarrollan un caballo sin ver el peligro.'],['d1h5','La dama se une al ataque: ya hay dos piezas apuntando a f7.'],['g8f6','Error: el caballo ataca a tu dama pero no defiende f7. Lo correcto era ...g6 o ...De7.'],['h5f7','¡Jaque mate! La dama, protegida por el alfil, toma f7 y el rey no tiene escapatoria.']],
end:'Si juegas con negras, defiéndete cubriendo f7 con ...De7 o expulsando a la dama con ...g6.'},
{g:'Mates famosos',t:'Mate del Loco',side:'b',intro:'El mate más rápido posible, en solo dos jugadas. Ocurre cuando las blancas abren la diagonal de su rey.',mv:[
['f2f3','Las blancas mueven el peón f y abren la diagonal e1–h4.'],['e7e5','Abres camino a tu dama.'],['g2g4','Segundo error: la diagonal hacia el rey queda totalmente abierta.'],['d8h4','¡Jaque mate! La dama ataca al rey y nada puede taparla ni capturarla.']],
end:'Moraleja: al principio de la partida, no muevas los peones f y g sin motivo.'},
{g:'Mates famosos',t:'Mate de Legal',side:'w',intro:'Una trampa clásica del siglo XVIII: entregas la dama y das mate con tres piezas menores.',mv:[
['e2e4','Peón al centro.'],['e7e5','Las negras responden en el centro.'],['g1f3','El caballo ataca el peón de e5.'],['d7d6','Las negras lo defienden con un peón (Defensa Philidor).'],['f1c4','Alfil activo apuntando a f7.'],['c8g4','El alfil negro clava tu caballo contra la dama.'],['b1c3','Desarrollas otro caballo y preparas la trampa.'],['g7g6','Jugada floja de las negras: no ven la amenaza.'],['f3e5','¡El sacrificio! Rompes la clavada y entregas la dama.'],['g4d1','Las negras se comen la dama y caen en la trampa.'],['c4f7','Jaque. El alfil toma f7, protegido por el caballo de e5.'],['e8e7','Es la única casilla para el rey.'],['c3d5','¡Jaque mate! Tres piezas menores vencen a todo el ejército negro.']],
end:'La clave: la clavada del alfil en g4 era falsa, porque al quitar el caballo quedaba un mate.'},
{g:'Mates famosos',t:'Mate del pasillo',side:'w',fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w',intro:'El rey negro está encerrado tras sus propios peones. Una torre en la última fila basta para dar mate.',mv:[
['d1d8','¡Jaque mate! El rey no puede escapar porque sus propios peones le tapan las salidas.']],
end:'Para evitarlo en tus partidas, abre una «ventana» al rey moviendo un peón (por ejemplo, h3 o h6).'},
{g:'Aperturas',t:'Apertura Italiana',side:'w',intro:'Una de las aperturas más antiguas: desarrollo rápido y el alfil apuntando a f7.',mv:[
['e2e4','Controlas el centro con el peón de rey.'],['e7e5','Respuesta simétrica.'],['g1f3','El caballo sale y ataca e5.'],['b8c6','Las negras defienden e5 con el caballo.'],['f1c4','El alfil italiano: apunta a f7 y controla d5.'],['f8c5','Las negras copian la idea (Giuoco Piano).'],['c2c3','Preparas d4 para dominar el centro.'],['g8f6','Las negras desarrollan y atacan e4.'],['d2d4','¡Golpe central! Ahora tienes dos peones en el centro.']],
end:'Ideas clave: enroca pronto, apoya el centro con c3 y d4 y no pierdas de vista f7.'},
{g:'Aperturas',t:'Ruy López (Española)',side:'w',intro:'La apertura favorita de muchos campeones del mundo: presionas al caballo que defiende e5.',mv:[
['e2e4','Peón de rey al centro.'],['e7e5','Las negras responden en el centro.'],['g1f3','Atacas el peón de e5.'],['b8c6','El caballo lo defiende.'],['f1b5','El alfil amenaza al defensor de e5: esta es la Española.'],['a7a6','Las negras le preguntan al alfil (Defensa Morphy).'],['b5a4','El alfil se retira, pero mantiene la presión.'],['g8f6','Las negras desarrollan y atacan e4.'],['e1g1','¡Enroque corto! Rey a salvo y torre en juego.'],['f8e7','Las negras preparan su propio enroque.']],
end:'Plan típico: c3 y d4, con una partida larga y estratégica.'},
{g:'Aperturas',t:'Gambito de Dama',side:'w',intro:'La gran apertura con d4: ofreces un peón para ganar el centro.',mv:[
['d2d4','Peón de dama al centro.'],['d7d5','Las negras responden igual.'],['c2c4','¡El gambito! Ofreces el peón de c4 para desviar el de d5.'],['e7e6','Las negras lo rechazan y sostienen el centro (Gambito de Dama Rehusado).'],['b1c3','Más presión sobre d5.'],['g8f6','El caballo defiende d5.'],['c1g5','Clavas el caballo contra la dama.'],['f8e7','Las negras rompen la clavada y preparan el enroque.']],
end:'Continuaciones típicas: e3, Cf3 y enroque. Un juego sólido y posicional.'},
{g:'Aperturas',t:'Gambito de Rey',side:'w',intro:'La apertura romántica del siglo XIX: sacrificas un peón para atacar desde el primer momento.',mv:[
['e2e4','Peón de rey al centro.'],['e7e5','Respuesta clásica.'],['f2f4','¡El gambito! Ofreces el peón f para abrir la columna f.'],['e5f4','Las negras aceptan el peón.'],['g1f3','Desarrollas y evitas el jaque ...Dh4+.'],['g7g5','Las negras defienden el peón de más.'],['h2h4','Atacas enseguida la cadena de peones negra.']],
end:'Es una apertura arriesgada y muy divertida: buscas ataque a cambio de material.'},
{g:'Defensas',t:'Defensa Siciliana',side:'b',intro:'La respuesta más popular contra 1.e4: luchas por el centro desde un lado.',mv:[
['e2e4','Las blancas abren con el peón de rey.'],['c7c5','¡La Siciliana! Controlas d4 sin copiar la jugada.'],['g1f3','Las blancas preparan d4.'],['d7d6','Controlas e5 y abres el alfil.'],['d2d4','Las blancas rompen en el centro.'],['c5d4','Cambias tu peón lateral por uno central.'],['f3d4','Las blancas recuperan el peón.'],['g8f6','Desarrollas atacando e4.'],['b1c3','Las blancas defienden e4.'],['a7a6','La Najdorf: controlas b5 y preparas ...e5 o ...b5.']],
end:'Has llegado a una posición desequilibrada y llena de posibilidades, típica de la Siciliana.'},
{g:'Defensas',t:'Defensa Caro-Kann',side:'b',intro:'Una defensa muy sólida: preparas ...d5 apoyándolo con el peón de c.',mv:[
['e2e4','Las blancas abren con e4.'],['c7c6','Preparas d5 con apoyo.'],['d2d4','Las blancas toman el centro.'],['d7d5','Desafías el peón de e4.'],['b1c3','Las blancas defienden e4.'],['d5e4','Cambias en el centro.'],['c3e4','Las blancas recuperan el peón.'],['c8f5','Tu alfil sale antes de quedar encerrado por ...e6. ¡Esa es la idea clave!']],
end:'Estructura sólida y sin debilidades: la Caro-Kann es ideal para jugar seguro.'},
{g:'Defensas',t:'Defensa Francesa',side:'b',intro:'Construyes una cadena de peones sólida y contraatacas el centro.',mv:[
['e2e4','Las blancas abren con e4.'],['e7e6','Preparas ...d5.'],['d2d4','Las blancas toman el centro.'],['d7d5','Atacas e4.'],['e4e5','Las blancas avanzan (Variante del Avance).'],['c7c5','¡Golpeas la base de la cadena blanca, en d4!'],['c2c3','Las blancas refuerzan d4.'],['b8c6','Más presión sobre d4.']],
end:'Plan de las negras: seguir presionando d4 con ...Db6 y ...Cge7–f5.'},
{g:'Tácticas',t:'La horquilla',side:'w',fen:'r3k3/8/8/3N4/8/8/8/4K3 w',intro:'Un ataque doble: una pieza amenaza dos objetivos a la vez. El caballo es el rey de las horquillas.',mv:[
['d5c7','¡Jaque! El caballo ataca a la vez al rey y a la torre.'],['e8e7','El rey tiene que apartarse.'],['c7a8','Te comes la torre gratis.']],
end:'Busca siempre casillas desde las que tu caballo ataque a dos piezas valiosas.'},
{g:'Tácticas',t:'La clavada',side:'w',fen:'4k3/8/2n5/3P4/B7/8/8/4K3 w',intro:'Una pieza clavada no puede moverse sin dejar a su rey en jaque. Tu peón de d5 ya ataca al caballo: ¡impide que huya!',mv:[
['a4b5','El alfil clava el caballo contra el rey: ya no puede moverse.'],['e8e7','Las negras apartan el rey, pero es demasiado tarde.'],['d5c6','Te comes el caballo con el peón.']],
end:'Una clavada contra el rey es absoluta: la pieza clavada no puede moverse. Ataca a esa pieza con algo más barato, como un peón.'},
{g:'Planes',t:'Sveshnikov: la casilla débil d5',side:'w',intro:'En la Siciliana Sveshnikov las negras juegan ...e5 y dejan un agujero en d5: ningún peón negro podrá echar de allí a una pieza blanca. Todo el plan blanco gira en torno a esa casilla.',mv:[
['e2e4','Peón de rey al centro.'],['c7c5','Siciliana.'],['g1f3','Desarrollas.'],['b8c6','Las negras también.'],['d2d4','Abres el centro.'],['c5d4','Las negras cambian.'],['f3d4','Recuperas el peón.'],['g8f6','Las negras atacan e4.'],['b1c3','Lo defiendes.'],['e7e5','La Sveshnikov: las negras ganan espacio, pero d5 queda débil para siempre.'],['d4b5','El caballo apunta a d6 y a c7.'],['d7d6','Las negras tapan d6.'],['c1g5','Amenazas cambiar el caballo de f6, el que defiende d5.'],['a7a6','Las negras echan al caballo de b5.'],['b5a3','El caballo se retira, pero volverá por c4 o c2.'],['b7b5','Las negras ganan espacio en el flanco de dama.'],['g5f6','¡Eliminas al defensor de d5!'],['g7f6','Las negras recapturan y doblan sus peones.'],['c3d5','El caballo se instala en d5: un puesto avanzado que ningún peón puede atacar.']],
end:'Una casilla débil es la que ya no puede defender ningún peón. Ocúpala con una pieza, mejor un caballo, y elimina a las piezas rivales que la vigilan.'},
{g:'Planes',t:'Francesa: cambia tu alfil malo',side:'b',intro:'En la Francesa los peones negros quedan en casillas blancas (e6 y d5), y el alfil de casillas blancas se queda encerrado: es el «alfil malo». Un plan clásico es cambiarlo por el alfil bueno del rival.',mv:[
['e2e4','Las blancas abren con e4.'],['e7e6','Francesa.'],['d2d4','Las blancas toman el centro.'],['d7d5','Atacas e4.'],['e4e5','Variante del Avance: tu alfil de c8 se queda tras la cadena e6-d5.'],['b7b6','Preparas ...Aa6 para cambiar ese alfil.'],['c2c3','Las blancas sostienen d4.'],['d8d7','La dama apoya la maniobra y deja libre b8 para el caballo.'],['g1f3','Las blancas desarrollan.'],['c8a6','Ofreces el cambio de alfiles.'],['f1a6','Las blancas aceptan.'],['b8a6','Fuera tu alfil malo. El caballo irá a c7 o b4.']],
end:'Alfil malo es el que tiene sus propios peones en casillas de su color. Cámbialo por el alfil bueno del rival o saca los peones de su camino.'},
{g:'Planes',t:'Gambito de Dama: el ataque de minorías',side:'w',intro:'Con la estructura del cambio, las blancas avanzan dos peones (a y b) contra tres negros (a, b y c). Parece raro atacar con menos, pero sirve para abrir columnas y dejar al rival con un peón débil en c6.',mv:[
['d2d4','Peón de dama.'],['d7d5','Respuesta simétrica.'],['c2c4','Gambito de Dama.'],['e7e6','Las negras sostienen d5.'],['b1c3','Presionas d5.'],['g8f6','El caballo lo defiende.'],['c4d5','La variante del Cambio: fijas la estructura de peones.'],['e6d5','Las negras recapturan con el peón e.'],['c1g5','Clavas el caballo.'],['f8e7','Las negras rompen la clavada.'],['e2e3','Abres el alfil de f1.'],['c7c6','Las negras refuerzan d5.'],['f1d3','Alfil activo.'],['e8g8','Las negras enrocan.'],['d1c2','La dama controla h7 y la columna c.'],['b8d7','Las negras desarrollan.'],['g1f3','Completas el desarrollo.'],['f8e8','Las negras preparan ...Cf8.'],['e1g1','Rey a salvo.'],['d7f8','El caballo defiende h7.'],['a1b1','La torre se coloca detrás del peón b: preparas b4-b5.'],['a7a5','Las negras frenan el avance.'],['a2a3','Insistes: b4 llegará igualmente y se abrirán las columnas b y c.']],
end:'Las torres van a las columnas abiertas o a las que vas a abrir. Con el ataque de minorías abres la columna c y tus torres atacan el peón c6.'},
{g:'Planes',t:'India de Rey: espacio contra contraataque',side:'b',intro:'Las blancas montan un gran centro y ganan espacio. Las negras lo permiten para atacarlo después: cuando el centro se cierra, cada bando ataca en el flanco hacia el que apuntan sus peones.',mv:[
['d2d4','Las blancas abren con d4.'],['g8f6','Caballo a f6.'],['c2c4','Más espacio.'],['g7g6','Preparas el fianchetto.'],['b1c3','Las blancas desarrollan.'],['f8g7','Tu alfil apunta al centro desde lejos.'],['e2e4','Las blancas ocupan el centro con tres peones.'],['d7d6','Controlas e5.'],['g1f3','Desarrollo.'],['e8g8','Rey a salvo.'],['f1e2','Las blancas preparan el enroque.'],['e7e5','Golpeas el centro.'],['e1g1','Las blancas enrocan.'],['b8c6','Presionas d4.'],['d4d5','Las blancas cierran el centro y ganan más espacio.'],['c6e7','El caballo se prepara para ir hacia el flanco de rey.'],['f3e1','Las blancas reorganizan el caballo para apoyar c4-c5.'],['f6d7','Despejas el camino del peón f.'],['f2f3','Las blancas refuerzan e4.'],['f7f5','¡El contraataque! Las blancas atacarán por el flanco de dama y tú por el de rey.']],
end:'Tener más espacio da más casillas para maniobrar. Contra un rival con espacio, no te quedes pasivo: ataca su cadena de peones por la base.'},
{g:'Planes',t:'Caro-Kann del avance: ganar espacio',side:'w',intro:'Con 3.e5 las blancas ganan espacio en el flanco de rey y dejan a las negras con menos casillas. El plan negro es atacar la cadena con ...c5.',mv:[
['e2e4','Peón de rey.'],['c7c6','Caro-Kann.'],['d2d4','Centro.'],['d7d5','Las negras atacan e4.'],['e4e5','El avance: tu peón de e5 quita la casilla f6 al caballo negro.'],['c8f5','Las negras sacan el alfil antes de jugar ...e6.'],['g1f3','Desarrollo tranquilo (sistema Short).'],['e7e6','Las negras completan su cadena.'],['f1e2','Preparas el enroque.'],['c6c5','Las negras golpean la base de tu cadena.'],['c1e3','Refuerzas d4 y mantienes el espacio.']],
end:'El espacio se gana con peones avanzados y bien apoyados. Detrás de ellos, tus piezas se mueven con comodidad.'},
{g:'Planes',t:'Najdorf: el Ataque Inglés',side:'w',intro:'Preparar una apertura a fondo no es memorizar jugadas: es entender el plan. En el Ataque Inglés las blancas enrocan largo y lanzan los peones del flanco de rey contra el rey negro.',mv:[
['e2e4','Peón de rey.'],['c7c5','Siciliana.'],['g1f3','Desarrollas.'],['d7d6','Las negras controlan e5 y abren paso a su alfil.'],['d2d4','Abres el centro.'],['c5d4','Las negras cambian.'],['f3d4','Recuperas el peón.'],['g8f6','Las negras atacan e4.'],['b1c3','Lo defiendes.'],['a7a6','La Najdorf: controla b5 y prepara ...e5 o ...b5.'],['c1e3','El Ataque Inglés empieza con Ae3, f3, Dd2 y enroque largo.'],['e7e5','Las negras ganan espacio en el centro.'],['d4b3','El caballo se retira a una casilla segura.'],['c8e6','Las negras vigilan d5.'],['f2f3','Refuerzas e4 y preparas g4.'],['f8e7','Las negras se preparan para enrocar.'],['d1d2','La dama conecta con el enroque largo.'],['e8g8','Las negras enrocan corto.'],['e1c1','Enroque largo: los reyes en flancos opuestos, ¡carrera de ataques!'],['b8d7','Las negras completan el desarrollo.'],['g2g4','Lanzas los peones contra el enroque negro.'],['b7b5','Las negras atacan en el otro flanco.'],['g4g5','Expulsas al caballo de f6.'],['b5b4','Las negras atacan a tu caballo de c3. Gana quien llegue antes.']],
end:'Con los reyes en flancos opuestos, cada tiempo cuenta: avanza tus peones contra el rey rival y no te defiendas sin necesidad.'}
];/*END*/
const RUTA=/*RUTA*/[{"n":1,"t":"Fundamentos","rango":"hasta ~800","intro":"Lo imprescindible: cuánto vale cada pieza, cómo se gana una partida y el hábito que más partidas salva: no dejar piezas colgadas.","temas":[{"id":"valor","t":"El valor de las piezas","tipo":"ej","intro":"Peón 1 · Caballo 3 · Alfil 3 · Torre 5 · Dama 9. El rey no tiene precio: si lo pierdes, pierdes la partida. Cuando puedas capturar, elige casi siempre la pieza que más vale.","ej":[{"fen":"6k1/8/3bpr2/8/4N3/8/5PPP/6K1 w - - 0 1","q":"Tu caballo puede comerse el alfil o la torre. ¿Cuál vale más?","exp":"La torre vale 5 y el alfil 3. Además, ¡le das jaque al rey!","sol":["e4f6"],"acc":[["e4f6"]],"side":"w"},{"fen":"4k3/8/8/3r1n2/4P3/8/8/4K3 w - - 0 1","q":"Tu peón puede comerse una torre o un caballo. Elige bien.","exp":"Un peón que se come una torre es un negocio redondo: ganas 5 puntos.","sol":["e4d5"],"acc":[["e4d5"]],"side":"w"},{"fen":"6k1/8/8/4n3/8/3Q1R2/8/6K1 b - - 0 1","q":"Juegas con negras. Tu caballo puede comerse la dama o la torre.","exp":"Aunque luego te recuperen el caballo, cambias 3 puntos por 9.","sol":["e5d3"],"acc":[["e5d3"]],"side":"b"},{"fen":"6k1/5ppp/2q1r3/8/3N4/8/5PPP/3QR1K1 w - - 0 1","q":"Tu caballo puede comerse la dama o la torre. ¿Cuál vale más?","exp":"La dama vale 9 y la torre 5. Aunque luego la torre te coma el caballo, sales ganando de largo.","sol":["d4c6"],"acc":[["d4c6"]],"side":"w"},{"fen":"4k3/8/8/8/3r1q2/4P3/8/4K2Q w - - 0 1","q":"Tu peón ataca a la vez una torre y la dama. ¿Cuál te comes?","exp":"Siempre la que más vale: la dama (9) antes que la torre (5).","sol":["h1c6"],"acc":[["h1c6","e3f4"]],"side":"w"},{"fen":"6k1/5ppp/8/1b6/8/8/1r2QPPP/6K1 w - - 0 1","q":"Tu dama puede comerse la torre o el alfil. ¿Cuál?","exp":"La torre vale más (5 contra 3). Y además, si te comes el alfil, la torre de b2 te come la dama.","sol":["e2b2"],"acc":[["e2b2"]],"side":"w"},{"fen":"6k1/5ppp/8/8/1q2R2b/8/5PPP/3K4 w - - 0 1","q":"Tu torre ataca la dama y un alfil. ¿Con cuál te quedas?","exp":"La dama vale 9: es, con diferencia, la mejor captura.","sol":["e4b4"],"acc":[["e4b4"]],"side":"w"}],"end":"Cuenta siempre: antes de capturar, suma lo que ganas y resta lo que puedes perder."},{"id":"mates1","t":"Jaque, mate y ahogado","tipo":"ej","intro":"Jaque: el rey está atacado. Jaque mate: está atacado y no tiene escapatoria; se acaba la partida. Ahogado: no está en jaque pero no puede mover nada; ¡son tablas!","ej":[{"fen":"7k/8/6K1/8/8/8/Q7/8 w - - 0 1","q":"Da jaque mate en una jugada.","exp":"Tu rey le quita las casillas de escape y la dama da el golpe final.","mate":1,"sol":["a2a8"],"acc":[["a2a8"]],"side":"w"},{"fen":"6k1/8/6K1/8/8/8/8/R7 w - - 0 1","q":"Da jaque mate con la torre.","exp":"Mate en la última fila: la torre ataca toda la fila y tu rey vigila las casillas de delante.","mate":1,"sol":["a1a8"],"acc":[["a1a8"]],"side":"w"},{"fen":"7k/5K2/8/8/8/8/8/6Q1 w - - 0 1","q":"Da mate en una. ¡Ojo! Hay una jugada que parece buena y es ahogado.","exp":"Si juegas Dg6, el rey negro no puede moverse pero tampoco está en jaque: tablas. Hay que dar jaque.","mate":1,"sol":["g1g7"],"acc":[["g1g7","g1h2","g1g8","g1h1"]],"side":"w"},{"fen":"6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1","q":"El rey negro está rodeado por sus propias piezas. Dale mate.","exp":"¡El mate de la coz! El caballo salta por encima y el rey no tiene adónde ir.","mate":1,"sol":["g5f7"],"acc":[["g5f7"]],"side":"w"},{"fen":"6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1","q":"Mate en una: el rey negro no tiene adónde ir.","exp":"Sus propios peones lo encierran: la dama en la última fila da mate.","sol":["d1d8"],"acc":[["d1d8"]],"side":"w"},{"fen":"6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1","q":"Mate en una con el caballo.","exp":"¡Mate ahogado! El caballo da jaque desde f7 y el rey no puede moverse: sus propias piezas le quitan todas las casillas.","sol":["g5f7"],"acc":[["g5f7"]],"side":"w"},{"fen":"3k4/8/8/5p2/8/8/6rp/5K2 b - - 1 1","q":"Juegan las negras: da jaque mate en una jugada.","exp":"h1=D#: el rey no tiene ninguna casilla libre ni nada que pueda taparle el jaque.","mate":1,"sol":["h2h1q"],"acc":[["h2h1q"]],"side":"b"},{"fen":"6k1/5R2/6PK/8/8/B7/8/8 w - - 15 1","q":"Juegan las blancas: da jaque mate en una jugada.","exp":"Tf8#: el rey no tiene ninguna casilla libre ni nada que pueda taparle el jaque.","mate":1,"sol":["f7f8"],"acc":[["f7f8"]],"side":"w"},{"fen":"8/4k3/7K/8/8/5pq1/8/1r6 b - - 23 1","q":"Juegan las negras: da jaque mate en una jugada.","exp":"Th1#: el rey no tiene ninguna casilla libre ni nada que pueda taparle el jaque.","mate":1,"sol":["b1h1"],"acc":[["b1h1"]],"side":"b"}],"end":"Antes de dar mate, comprueba que es jaque. Si el rival no puede moverse y no está en jaque, es ahogado."},{"id":"rapidos","t":"Mates rápidos que debes evitar","tipo":"lecciones","les":["Mate del Pastor","Mate del Loco"],"intro":"Dos mates que caen en cuanto empieza la partida. Apréndelos para no caer en ellos y para castigar a quien se descuide."},{"id":"colgadas","t":"No dejes piezas colgadas","tipo":"ej","intro":"Una pieza «colgada» es una pieza atacada y sin defensa. Es el error que más partidas decide hasta los 1200 de Elo. Antes de mover, pregúntate siempre: ¿qué me está atacando el rival?","ej":[{"fen":"4k3/5ppp/8/3p4/4N3/8/5PPP/6K1 w - - 0 1","q":"El peón negro ataca tu caballo. Ponlo a salvo.","exp":"Cualquier casilla segura vale. Cuidado con f6: allí te lo come el peón de g7.","sol":["e4c3"],"acc":[["e4c3","e4g3","e4d2","e4g5","e4c5","e4d6"]],"side":"w"},{"fen":"4k3/8/8/2b5/8/8/8/2R1K3 w - - 0 1","q":"El rival ha dejado una pieza sin defender. Aprovéchalo.","exp":"El alfil no tenía ninguna defensa: 3 puntos gratis.","sol":["c1c5"],"acc":[["c1c5"]],"side":"w"},{"fen":"4k3/8/2n5/8/3Q4/8/8/4K3 w - - 0 1","q":"El caballo negro ataca tu dama. ¡Sálvala!","exp":"La dama es tu pieza más valiosa: muévela a una casilla donde nadie la ataque.","sol":["d4h8"],"acc":[["d4h8","d4g1","d4a4","d4d1","d4e3","d4g4","d4f6","d4b6","d4f4","d4a1","d4b2","d4c5","d4c3","d4d3","d4d2","d4h4","d4c4","d4d5","d4d6","d4g7","d4e4","d4f2"]],"side":"w"},{"fen":"4k3/3n4/8/8/6b1/8/8/3QK3 w - - 0 1","q":"Tu dama puede comerse el caballo o el alfil. Uno está defendido y el otro no.","exp":"El caballo lo defiende el rey: si te lo comes, pierdes la dama. El alfil, en cambio, estaba colgado.","sol":["d1g4"],"acc":[["d1g4"]],"side":"w"},{"fen":"4k3/8/8/4p3/3B4/8/5PPP/6K1 w - - 0 1","q":"Un peón ataca tu alfil. Ponlo a salvo.","exp":"Puedes retirarlo o, mejor aún, comerte el peón que lo ataca: estaba sin defender.","sol":["d4e5"],"acc":[["d4e5","d4c3","g2g4","d4b2","h2h4","h2h3","g1h1","g2g3","d4c5","d4a7","f2f3","d4e3","d4b6","g1f1","d4a1","f2f4"]],"side":"w"},{"fen":"8/8/6k1/4B1P1/4b3/8/K7/b7 b - - 1 1","q":"Juegan las negras. Hay una pieza rival sin defender: ¿la ves?","exp":"Axe5: te comes su alfil gratis, porque nadie lo defendía.","sol":["a1e5"],"acc":[["a1e5"]],"side":"b"},{"fen":"5k2/8/8/3p2PP/8/2rB4/5PK1/8 b - - 0 1","q":"Juegan las negras. Hay una pieza rival sin defender: ¿la ves?","exp":"Txd3: te comes su alfil gratis, porque nadie lo defendía.","sol":["c3d3"],"acc":[["c3d3"]],"side":"b"},{"fen":"3K4/4r3/1pPkBP2/8/2P5/8/8/8 b - - 0 1","q":"Juegan las negras. Hay una pieza rival sin defender: ¿la ves?","exp":"Txe6: te comes su alfil gratis, porque nadie lo defendía.","sol":["e7e6"],"acc":[["e7e6"]],"side":"b"}],"end":"El hábito clave: antes de cada jugada, mira qué atacan las piezas del rival."},{"id":"kq","t":"Mate con dama y rey","tipo":"practica","fen":"8/8/8/4k3/8/8/8/3QK3 w - - 0 1","max":15,"intro":"Rey y dama contra el rey solo: tienes que saber ganarlo siempre. Usa la dama para encerrar al rey enemigo poco a poco y acerca tu rey para ayudar. Cuidado con el ahogado: deja siempre al rey rival alguna casilla hasta el golpe final.","end":"¡Bien hecho! Recuerda: la dama encierra, el rey ayuda."},{"id":"kr","t":"Mate con torre y rey","tipo":"practica","fen":"8/8/8/4k3/8/8/8/R3K3 w - - 0 1","max":30,"intro":"Más difícil que con la dama. La torre corta al rey en una fila o columna y tu rey se pone enfrente del rival (la «oposición»). Entonces, jaque con la torre y el rey enemigo retrocede una fila. Repite hasta llegar al borde.","end":"Ya sabes dar mate con torre: en tus partidas, cambiar piezas cuando tienes una torre de más es una buena idea."}],"examen":{"min":6,"de":8,"rango":[500,800],"temas":["mate1","colgada","material"],"elo":600}},{"n":2,"t":"Táctica básica","rango":"800–1200","intro":"La táctica decide la mayoría de las partidas: golpes que ganan material o dan mate. Aprende a reconocer los patrones y a abrir bien la partida.","temas":[{"id":"apertura","t":"Principios de apertura","tipo":"lecciones","les":["Apertura Italiana"],"intro":"Cuatro reglas para empezar bien: 1) ocupa el centro con peones, 2) saca caballos y alfiles, 3) enroca pronto, 4) no saques la dama al principio ni muevas la misma pieza dos veces sin motivo. La Italiana las cumple todas."},{"id":"horquilla","t":"La horquilla","tipo":"ej","lecciones":["La horquilla"],"tema":"horquilla","intro":"Una pieza ataca dos a la vez y el rival solo puede salvar una. El caballo es el gran especialista, pero los peones y la dama también la hacen.","ej":[{"fen":"6k1/3q1p1p/8/8/4N3/8/5PPP/6K1 w - - 0 1","q":"Busca una casilla desde la que tu caballo ataque al rey y a la dama.","exp":"Jaque y ataque a la dama: el rey se aparta y la dama cae.","sol":["e4f6"],"acc":[["e4f6"]],"side":"w"},{"fen":"4k3/pp4pp/2n1n3/8/3P4/8/PP4PP/4K2R w K - 0 1","q":"Un peón también hace horquillas. ¡Ataca a los dos caballos!","exp":"El peón vale 1 y ataca dos piezas de 3: una de ellas cae seguro.","sol":["d4d5"],"acc":[["d4d5"]],"side":"w"},{"fen":"2r3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1","q":"Gana la torre con una horquilla del caballo.","exp":"Jaque al rey y ataque a la torre a la vez.","sol":["d5e7"],"acc":[["d5e7"]],"side":"w"},{"fen":"3q1k2/8/8/2N5/8/8/5PPP/6K1 w - - 0 1","q":"Busca la casilla desde la que tu caballo ataca a la vez al rey y a la dama.","exp":"Desde e6, el caballo da jaque y ataca la dama: el rey se aparta y la dama cae.","sol":["c5e6"],"acc":[["c5e6"]],"side":"w"},{"fen":"5k2/1R5B/1p2P3/6r1/8/7K/1p3P2/2b5 b - - 2 1","q":"Juegan las negras. Busca una jugada que ataque dos piezas a la vez.","exp":"Th5+: tu torre da jaque y, a la vez, ataca a su alfil. El rey tiene que apartarse y su alfil cae.","sol":["g5h5"],"acc":[["g5h5"]],"side":"b"},{"fen":"6k1/2p3p1/3b4/8/p1K1nP2/P4R2/8/8 b - - 2 1","q":"Juegan las negras. Busca una jugada que ataque dos piezas a la vez.","exp":"Cd2+: tu caballo da jaque y, a la vez, ataca a su torre. El rey tiene que apartarse y su torre cae.","sol":["e4d2"],"acc":[["e4d2"]],"side":"b"},{"fen":"8/8/3N2p1/p2K2k1/P1p5/7P/3b2P1/8 w - - 2 1","q":"Juegan las blancas. Busca una jugada que ataque dos piezas a la vez.","exp":"Ce4+: tu caballo da jaque y, a la vez, ataca a su alfil. El rey tiene que apartarse y su alfil cae.","sol":["d6e4"],"acc":[["d6e4"]],"side":"w"},{"fen":"4r3/q1Nn1kb1/3P1np1/8/1P6/8/3r1RQ1/2B3K1 b - - 1 1","q":"Juegan las negras. Busca una jugada que ataque dos piezas a la vez.","exp":"Te1+: tu torre da jaque y, a la vez, ataca a su alfil. El rey tiene que apartarse y su alfil cae.","sol":["e8e1"],"acc":[["e8e1"]],"side":"b"}],"end":"Busca casillas desde las que tus piezas ataquen dos objetivos valiosos, sobre todo si uno es el rey."},{"id":"clavada","t":"La clavada","tipo":"ej","lecciones":["La clavada"],"tema":"clavada","intro":"Una pieza clavada no puede moverse porque dejaría al descubierto otra más valiosa detrás. Si detrás está el rey, la clavada es absoluta: está prohibido moverla.","ej":[{"fen":"r3k3/pp3ppp/2n5/1B6/3P4/8/PP3PPP/R3K3 w Qq - 0 1","q":"El caballo está clavado contra el rey. Atácalo con algo barato.","exp":"El caballo no puede huir: el peón lo gana. Llevar la torre a c1 para presionarlo también es buena idea.","sol":["d4d5"],"acc":[["d4d5","a1c1"]],"side":"w"},{"fen":"4k3/3q1ppp/8/8/P7/8/5PPP/4KB2 w - - 0 1","q":"Clava la dama contra el rey.","exp":"La dama no puede apartarse: el rival tendrá que darla a cambio de tu alfil.","sol":["f1b5"],"acc":[["f1b5"]],"side":"w"},{"fen":"3q2k1/5ppp/8/3n4/8/4P3/4QPPP/3R2K1 w - - 0 1","q":"El caballo de d5 tapa a su dama de tu torre. Atácalo con un peón.","exp":"Si el caballo se aparta, tu torre se come la dama; si se queda, se lo come tu peón.","sol":["e2h5"],"acc":[["e2h5","e2c4","e2d3","e2a2","e2b5","e2d2"]],"side":"w"},{"fen":"8/8/8/8/k2q4/6K1/5P2/7R w - - 0 1","q":"Clava la dama contra su rey con la torre.","exp":"La dama no puede apartarse: si se come la torre, tu rey la recupera.","sol":["h1h4"],"acc":[["h1h4"]],"side":"w"},{"fen":"8/2k1r3/p2p4/1pp5/4q3/PP4PQ/2P1r1RP/2R4K b - - 0 1","q":"Juegan las negras. Busca una clavada: una pieza que no pueda apartarse sin dejar algo más valioso detrás.","exp":"Df3 clava su torre contra su rey: no puede moverse.","sol":["e4f3"],"acc":[["e4f3"]],"side":"b"},{"fen":"r1b1k2r/2q2p2/7p/2N1bBp1/1p1P4/4P2P/PRP2QP1/4K2R b Kkq - 0 1","q":"Juegan las negras. Busca una clavada: una pieza que no pueda apartarse sin dejar algo más valioso detrás.","exp":"Ag3 clava su dama contra su rey: no puede moverse.","sol":["e5g3"],"acc":[["e5g3"]],"side":"b"},{"fen":"5bk1/pR3p2/2q1rnp1/6Rb/3p3P/1Q1P3P/PP2NP2/3K1B2 b - - 2 1","q":"Juegan las negras. Busca una clavada: una pieza que no pueda apartarse sin dejar algo más valioso detrás.","exp":"Dh1 clava su alfil contra su rey: no puede moverse.","sol":["c6h1"],"acc":[["c6h1"]],"side":"b"},{"fen":"8/5p1k/R5p1/PP1b4/5P1p/r4P2/4B1K1/8 b - - 0 1","q":"Juegan las negras. Busca una clavada: una pieza que no pueda apartarse sin dejar algo más valioso detrás.","exp":"Ta2 clava su alfil contra su rey: no puede moverse.","sol":["a3a2"],"acc":[["a3a2"]],"side":"b"},{"fen":"2rq1rk1/1p4pp/pb3p2/2n5/b1P2P1N/2QPPNPP/1B6/R3KB1R b KQ - 1 1","q":"Juegan las negras. Busca una clavada: una pieza que no pueda apartarse sin dejar algo más valioso detrás.","exp":"Aa5 clava su dama contra su rey: no puede moverse.","sol":["b6a5"],"acc":[["b6a5"]],"side":"b"},{"fen":"r1b2b1r/pp1nkppp/5n2/2q5/8/1P2P3/P1PN1PPP/RNBQKB1R w KQ - 0 1","q":"Juegan las blancas. Busca una clavada: una pieza que no pueda apartarse sin dejar algo más valioso detrás.","exp":"Aa3 clava su dama contra su rey: no puede moverse.","sol":["c1a3"],"acc":[["c1a3"]],"side":"w"}],"end":"Cuando veas una clavada, ataca a la pieza clavada con más fuerza de la que tiene para defenderse."},{"id":"enfilada","t":"La enfilada","tipo":"ej","tema":"enfilada","intro":"Es una clavada al revés: atacas a una pieza valiosa que, al apartarse, deja expuesta la que tiene detrás.","ej":[{"fen":"1q6/8/8/1k6/8/8/8/R5K1 w - - 0 1","q":"El rey y la dama negros están en la misma columna. Aprovéchalo.","exp":"Jaque: el rey tiene que apartarse y la dama queda indefensa.","sol":["a1b1"],"acc":[["a1b1"]],"side":"w"},{"fen":"8/5ppp/6q1/8/4k3/8/5PPP/R2B2K1 w - - 0 1","q":"El rey y la dama negros están en la misma diagonal. ¡Aprovéchalo con el alfil!","exp":"Jaque con el alfil: el rey se aparta y la dama queda a tiro.","sol":["d1c2"],"acc":[["d1c2"]],"side":"w"},{"fen":"r3k3/8/8/8/8/8/8/4K2R w K - 0 1","q":"El rey y la torre negros están en la misma fila. Aprovéchalo.","exp":"Jaque desde h8: el rey tiene que salir de la fila y tu torre se come la de a8.","sol":["h1h8"],"acc":[["h1h8"]],"side":"w"},{"fen":"8/4q3/8/2k5/8/8/6P1/2B3K1 w - - 0 1","q":"Da jaque con el alfil de forma que detrás del rey quede la dama.","exp":"Jaque desde a3: el rey tiene que salir de la diagonal y el alfil se come la dama.","sol":["c1a3"],"acc":[["c1a3"]],"side":"w"},{"fen":"5k2/8/8/b7/7R/5PK1/1r6/8 b - - 6 1","q":"Juegan las negras. Busca una enfilada: ataca una pieza valiosa que tenga otra detrás.","exp":"Ae1+: atacas a su rey (es jaque) y, cuando se aparte, su torre, que estaba detrás, queda a tiro.","sol":["a5e1"],"acc":[["a5e1"]],"side":"b"},{"fen":"3k3r/3r1p1P/2Qp3R/4p3/P3P1b1/2B5/5P2/2K1n3 w - - 4 1","q":"Juegan las blancas. Busca una enfilada: ataca una pieza valiosa que tenga otra detrás.","exp":"Da8+: atacas a su rey (es jaque) y, cuando se aparte, su torre, que estaba detrás, queda a tiro.","sol":["c6a8"],"acc":[["c6a8"]],"side":"w"},{"fen":"r1q2k2/3b2pQ/p4p2/1p6/1nN5/1P2pPP1/PK2N3/7R w - b6 0 1","q":"Juegan las blancas. Busca una enfilada: ataca una pieza valiosa que tenga otra detrás.","exp":"Dh8+: atacas a su rey (es jaque) y, cuando se aparte, su dama, que estaba detrás, queda a tiro.","sol":["h7h8"],"acc":[["h7h8"]],"side":"w"},{"fen":"8/7R/2r1k2p/1p1p1p1P/5P2/3KP1P1/8/8 w - - 2 1","q":"Juegan las blancas. Busca una enfilada: ataca una pieza valiosa que tenga otra detrás.","exp":"Txh6+: atacas a su rey (es jaque) y, cuando se aparte, su torre, que estaba detrás, queda a tiro.","sol":["h7h6"],"acc":[["h7h6"]],"side":"w"},{"fen":"2r2knr/1b2bppp/4p3/p2qn1N1/8/P5PP/1PP1QP1R/R1B1KBN1 w Q - 4 1","q":"Juegan las blancas. Busca una enfilada: ataca una pieza valiosa que tenga otra detrás.","exp":"Ag2: atacas a su dama y, cuando se aparte, su alfil, que estaba detrás, queda a tiro.","sol":["f1g2"],"acc":[["f1g2"]],"side":"w"}],"end":"Busca piezas del rival alineadas en una fila, columna o diagonal, con la más valiosa delante."},{"id":"doble","t":"El ataque doble","tipo":"ej","tema":"material","intro":"La dama es la reina del ataque doble: se mueve en todas direcciones y puede amenazar dos piezas sueltas a la vez.","ej":[{"fen":"1r2k3/7p/8/2n3b1/8/8/6PP/Q5K1 w - - 0 1","q":"Con un solo movimiento de la dama, da jaque y ataca otra pieza a la vez.","exp":"El rey tiene que salir del jaque y la pieza atacada cae.","sol":["a1h8"],"acc":[["a1h8","a1e5"]],"side":"w"},{"fen":"r5k1/6pp/8/8/8/8/6PP/3Q2K1 w - - 0 1","q":"Da jaque y ataca la torre a la vez.","exp":"El rey tiene que salir del jaque y la torre se queda sola.","sol":["d1d5"],"acc":[["d1d5"]],"side":"w"},{"fen":"6k1/5ppp/8/n6b/8/8/5PPP/3Q2K1 w - - 0 1","q":"El alfil ataca tu dama. Escápate a una casilla desde la que ataque las dos piezas sueltas.","exp":"Desde d5, la dama ataca el caballo y el alfil a la vez: el rival solo puede salvar uno.","sol":["d1d8"],"acc":[["d1d8"]],"side":"w"},{"fen":"8/5p1k/1p6/1B1P2QP/P5P1/1q6/2r2P2/3K1R2 w - - 29 1","q":"Juegan las blancas. Con un solo movimiento de la dama puedes atacar dos cosas a la vez.","exp":"Df5+: tu dama da jaque y, a la vez, ataca a su torre. El rey tiene que apartarse y su torre cae.","sol":["g5f5"],"acc":[["g5f5"]],"side":"w"},{"fen":"6rk/2p1Q3/1qp5/p4p1r/3P3n/5P2/PPP1NK2/7R w - - 3 1","q":"Juegan las blancas. Con un solo movimiento de la dama puedes atacar dos cosas a la vez.","exp":"Df6+: tu dama da jaque y, a la vez, ataca a su caballo. El rey tiene que apartarse y su caballo cae.","sol":["e7f6"],"acc":[["e7f6"]],"side":"w"}],"end":"Las piezas sin defender son blancos perfectos para un ataque doble."},{"id":"descubierta","t":"El ataque a la descubierta","tipo":"ej","tema":"descubierta","intro":"Al mover una pieza, destapas el ataque de otra que estaba detrás. Si la que se mueve también ataca algo (o da jaque), el rival no puede atender a las dos amenazas.","ej":[{"fen":"3k3q/5p1p/8/8/3N4/8/5PPP/B5K1 w - - 0 1","q":"Tu alfil apunta a la dama, pero el caballo está en medio. Muévelo dando jaque.","exp":"Jaque del caballo y, a la vez, el alfil ataca la dama: ¡la ganas!","sol":["d4e6"],"acc":[["d4e6","d4c6"]],"side":"w"},{"fen":"4k3/7q/8/8/4B3/8/8/4RK2 w - - 0 1","q":"Tu torre apunta al rey a través de tu alfil. ¿Adónde va el alfil?","exp":"Jaque a la descubierta de la torre y el alfil se come la dama.","sol":["e4g6"],"acc":[["e4g6","e4h7"]],"side":"w"},{"fen":"4k3/8/8/3q4/8/4N3/8/4RK2 w - - 0 1","q":"Tu torre apunta al rey a través de tu caballo. Muévelo… y cómete algo por el camino.","exp":"Jaque a la descubierta de la torre y el caballo se come la dama: el rival solo puede atender al jaque.","sol":["e3d5"],"acc":[["e3d5"]],"side":"w"},{"fen":"k6r/pp6/2n5/8/3P4/8/1B4PP/5RK1 w - - 0 1","q":"Tu alfil de b2 apunta a la torre de h8, pero tu peón está en medio. Muévelo con una amenaza.","exp":"d5 ataca al caballo y a la vez destapa el alfil contra la torre: una de las dos cae.","sol":["d4d5"],"acc":[["d4d5"]],"side":"w"},{"fen":"8/5p2/p1b1k1p1/1r2p1P1/K7/4Bp2/5P2/7R b - - 6 1","q":"Juegan las negras. Una de tus piezas tapa a otra: muévela con una amenaza.","exp":"Al jugar Tb1+, tu torre se aparta y destapa tu alfil, que ahora ataca a su rey (¡jaque a la descubierta!): dos amenazas a la vez.","sol":["b5b1"],"acc":[["b5b1"]],"side":"b"},{"fen":"8/1q2kp1p/pB4r1/2P1np2/5b2/PQ4P1/1P2P2P/1K6 w - - 0 1","q":"Juegan las blancas. Una de tus piezas tapa a otra: muévela con una amenaza.","exp":"Al jugar Ad8+, tu alfil se aparta y destapa tu dama, que ahora ataca a su dama, y encima con jaque: dos amenazas a la vez.","sol":["b6d8"],"acc":[["b6d8"]],"side":"w"},{"fen":"8/1b5k/3q1pp1/p1p1R2p/P2p1Q1P/1P3PN1/2P3P1/4K3 w - - 1 1","q":"Juegan las blancas. Una de tus piezas tapa a otra: muévela con una amenaza.","exp":"Al jugar Txh5+, tu torre se aparta y destapa tu dama, que ahora ataca a su dama, y encima con jaque: dos amenazas a la vez.","sol":["e5h5"],"acc":[["e5h5"]],"side":"w"}],"end":"Las descubiertas son de las armas más potentes: busca tus piezas de largo alcance tapadas por otras tuyas."},{"id":"mates2","t":"Mates en dos","tipo":"ej","lecciones":["Mate del pasillo","Mate de Legal"],"tema":"mate2","intro":"Muchos mates necesitan una jugada de preparación: un sacrificio, cortar al rey o desviar a un defensor.","ej":[{"fen":"1r4k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1","q":"Mate en dos. Pista: el rey está encerrado tras sus peones.","exp":"Sacrificas una torre para atraer a la torre negra y la otra da mate en la última fila.","mate":2,"sol":["d2d8","b8d8","d1d8"],"acc":[["d2d8"],["d1d8"]],"side":"w"},{"fen":"4k3/8/8/8/8/8/R7/1R4K1 w - - 0 1","q":"Mate en dos con las dos torres (la «escalera»).","exp":"Una torre corta la séptima fila y la otra da mate en la octava.","mate":2,"sol":["a2a7","e8f8","b1b8"],"acc":[["a2a7","b1b7"],["b1b8"]],"side":"w"},{"fen":"5r1k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1","q":"Mate en dos. Pista: el rey está muy apretado.","exp":"¡El mate de Philidor! Ofreces la dama para que la torre tape la última salida y el caballo da mate.","mate":2,"sol":["d5g8","f8g8","h6f7"],"acc":[["d5g8"],["h6f7"]],"side":"w"},{"fen":"8/4PK1k/3q4/8/8/8/8/8 b - - 4 1","q":"Juegan las negras: mate en dos.","exp":"Empieza con Dg6+. Por ejemplo, si responde Rf8, Dg8# es mate.","mate":2,"sol":["d6g6","f7f8","g6g8"],"acc":[["d6g6"],["g6g8"]],"side":"b"},{"fen":"8/8/8/8/8/4pR2/7k/5K2 w - - 0 1","q":"Juegan las blancas: mate en dos.","exp":"Empieza con Txe3. Por ejemplo, si responde Rh1, Th3# es mate.","mate":2,"sol":["f3e3","h2h1","e3h3"],"acc":[["f3e3"],["e3h3"]],"side":"w"},{"fen":"8/8/3k4/3p4/8/P1p5/7r/4K3 b - - 3 1","q":"Juegan las negras: mate en dos.","exp":"Empieza con c2. Por ejemplo, si responde a4, c1=D# es mate.","mate":2,"sol":["c3c2","a3a4","c2c1q"],"acc":[["c3c2"],["c2c1q","c2c1r"]],"side":"b"},{"fen":"4k3/2b1P3/1p6/8/8/5q2/8/6K1 b - - 0 1","q":"Juegan las negras: mate en dos.","exp":"Empieza con De2. Por ejemplo, si responde Rh1, Df1# es mate.","mate":2,"sol":["f3e2","g1h1","e2h2"],"acc":[["f3e2"],["e2h2","e2f1"]],"side":"b"}],"end":"Si el rey rival tiene pocas casillas, busca jaques aunque cuesten material."}],"examen":{"min":8,"de":10,"rango":[800,1250],"temas":["horquilla","clavada","enfilada","descubierta","mate2","material","mate1","sacrificio"],"elo":1000}},{"n":3,"t":"Cálculo y finales","rango":"1200–1500","intro":"Ahora toca calcular combinaciones de varias jugadas, dominar los finales de peones y tener un repertorio de aperturas propio.","temas":[{"id":"comb","t":"Combinaciones: desviación, atracción y eliminar al defensor","tipo":"ej","tema":"sacrificio","intro":"Una combinación es una serie de jugadas forzadas, a menudo con un sacrificio, que gana material o da mate. Tres ideas clave: desviar a un defensor de su puesto, atraer una pieza (o el rey) a una casilla mala y eliminar la pieza que defiende algo importante.","ej":[{"fen":"2r3k1/5ppp/2q5/8/4Q3/8/5PPP/3R2K1 w - - 0 1","q":"Desviación: la torre de c8 defiende la dama y también la última fila. ¿Puede con las dos cosas?","exp":"Si la torre recaptura en c6, abandona la última fila y Td8 es mate. Las negras tienen que dejar la dama.","sol":["e4c6"],"acc":[["e4c6"]],"side":"w"},{"fen":"6k1/2q3pp/8/6N1/8/8/6PP/5RK1 w - - 0 1","q":"Atracción: lleva al rey negro a una casilla donde tu caballo le haga una horquilla.","exp":"Tf8+ obliga a Rxf8, y entonces Ce6+ ataca a la vez al rey y a la dama.","sol":["f1f8"],"acc":[["f1f8"]],"side":"w"},{"fen":"3q1bk1/5pp1/8/4N3/8/8/5PP1/2B3KR w - - 0 1","q":"Atracción: sacrifica la torre para que el rey caiga en una horquilla.","exp":"Th8+ atrae al rey a h8, y Cxf7+ ataca al rey y a la dama.","sol":["h1h8"],"acc":[["h1h8"]],"side":"w"},{"fen":"r5k1/5ppp/5n2/7Q/8/3B4/1B3PPP/6K1 w - - 0 1","q":"Eliminar al defensor: el caballo de f6 es lo único que protege h7.","exp":"Tras Axf6 gxf6, Dxh7+ y Dh8+ ganan la torre de a8. Sin su defensor, el rey se queda desprotegido.","sol":["b2f6"],"acc":[["b2f6"]],"side":"w"},{"fen":"8/8/8/1pR4p/1r5P/3P3k/5Q2/5K2 w - - 8 1","q":"Juegan las blancas: hay una combinación que gana. A veces hay que entregar algo primero.","exp":"La clave es Df3+. Sigue así: Df3+ Rxh4 Txh5#.","sol":["f2f3"],"acc":[["f2f3"]],"side":"w"},{"fen":"7k/r7/4P3/pp3BN1/P4K1P/1PP5/8/6R1 w - - 0 1","q":"Juegan las blancas: hay una combinación que gana. A veces hay que entregar algo primero.","exp":"La clave es Cf7+. Sigue así: Cf7+ Txf7 exf7 b4 f8=D#.","sol":["g5f7"],"acc":[["g5f7"]],"side":"w"},{"fen":"R7/P5k1/1K4P1/8/8/7r/5n2/8 w - - 1 1","q":"Juegan las blancas: hay una combinación que gana. A veces hay que entregar algo primero.","exp":"La clave es Tg8+. Sigue así: Tg8+ Rxg8 a8=D+.","sol":["a8g8"],"acc":[["a8g8"]],"side":"w"},{"fen":"3R4/p7/1p2p2p/2pbk3/8/P1PB1r1P/4K3/8 w - - 10 1","q":"Juegan las blancas: hay una combinación que gana. A veces hay que entregar algo primero.","exp":"La clave es Txd5+. Sigue así: Txd5+ exd5 Rxf3.","sol":["d8d5"],"acc":[["d8d5"]],"side":"w"}],"end":"Antes de descartar un sacrificio, pregúntate qué hace cada pieza del rival. Si una defiende dos cosas o su rey puede ser atraído a una casilla mala, puede haber una combinación."},{"id":"cuadrado","t":"Finales de peones: la regla del cuadrado","tipo":"ej","tema":"final","intro":"¿Puede el rey alcanzar a un peón que corre a coronar? Imagina un cuadrado desde el peón hasta su casilla de coronación. Si el rey puede entrar en ese cuadrado en su turno, lo alcanza; si no, el peón corona.","ej":[{"fen":"8/8/8/P3k3/8/8/8/6K1 w - - 0 1","q":"Tu rey está muy lejos. ¿Corona el peón? Juega la mejor jugada.","exp":"El rey negro está fuera del cuadrado: si avanzas ya, no llega a tiempo. Mover tu rey sería un error, porque el rey negro entraría en el cuadrado.","sol":["a5a6"],"acc":[["a5a6"]],"side":"w"},{"fen":"8/8/8/P3k3/8/8/8/6K1 b - - 0 1","q":"Juegas con negras. ¿Puedes alcanzar el peón?","exp":"Entrando en el cuadrado del peón (d5 o d6) lo alcanzas a tiempo y son tablas. Cualquier otra jugada llega tarde.","tablas":1,"sol":["e5d6"],"acc":[["e5d6","e5d5"]],"side":"b"},{"fen":"8/8/8/8/1P6/6k1/8/7K b - - 0 1","q":"Juegas con negras. ¿Llegas a tiempo de parar el peón? Entra en su cuadrado.","exp":"El cuadrado del peón va de b4 a f8: con Rf4 tu rey entra en él y lo alcanza. Desde cualquier otra casilla llegarías tarde.","tablas":1,"sol":["g3f4"],"acc":[["g3f4"]],"side":"b"},{"fen":"8/8/8/8/k7/8/6P1/K7 w - - 0 1","q":"Tu rey está lejos y solo te queda el peón. ¿Corona? Cuenta bien: el rey negro está cerca del cuadrado.","exp":"Avanza dos casillas: con g4 el cuadrado se encoge (de c4 a g8) y el rey negro, desde a4, ya no entra. Con g3 o moviendo tu rey, entraría a tiempo.","sol":["g2g4"],"acc":[["g2g4"]],"side":"w"}],"end":"La regla del cuadrado te ahorra calcular: cuenta casillas y sabrás al instante si el peón corona."},{"id":"oposicion","t":"Finales de peones: la oposición","tipo":"ej","intro":"Cuando los dos reyes están frente a frente con una casilla en medio, el que no tiene que mover «tiene la oposición»: obliga al otro a ceder el paso. En rey y peón contra rey, la oposición decide si se gana o son tablas.","ej":[{"fen":"8/8/3k4/8/8/3K4/3P4/8 b - - 0 1","q":"Juegas con negras: el rey blanco quiere abrir paso a su peón. ¿Cómo lo frenas?","exp":"Rd5 pone tu rey frente al blanco: tomas la oposición y no puede avanzar. Cualquier otra jugada pierde.","tablas":1,"sol":["d6d5"],"acc":[["d6d5"]],"side":"b"},{"fen":"8/8/4k3/8/8/4K3/4P3/8 w - - 0 1","q":"Rey y peón contra rey. ¿Cómo empiezas: con el peón o con el rey?","exp":"Con el rey: Rd4, Re4 o Rf4. Tu rey tiene que ir delante del peón para abrirle paso. Si empujas el peón primero, el rey negro se planta delante y son tablas.","sol":["e3e4"],"acc":[["e3e4","e3d4","e3f4"]],"side":"w"},{"fen":"3k4/8/8/3K4/3P4/8/8/8 b - - 0 1","q":"Juegas con negras. El rey blanco quiere abrir paso a su peón. ¿Dónde pones tu rey?","exp":"Rd7: te pones enfrente del rey blanco con una casilla en medio (la oposición) y le toca mover a él, así que no puede avanzar. Cualquier otra jugada pierde.","tablas":1,"sol":["d8d7"],"acc":[["d8d7"]],"side":"b"}],"end":"Regla práctica: el defensor se pone delante del peón y toma la oposición; el atacante adelanta su rey por delante del peón."},{"id":"kp","t":"Corona con rey y peón","tipo":"practica","goal":"corona","fen":"4k3/8/8/8/8/8/4P3/4K3 w - - 0 1","max":30,"intro":"Gana este final contra la máquina, que defiende perfectamente. La clave: adelanta primero el rey, por delante del peón, y usa la oposición. Si empujas el peón demasiado pronto, son tablas.","end":"Rey delante del peón y oposición: es la receta de todos los finales de peones."},{"id":"kpd","t":"Aguanta las tablas con el rey","tipo":"practica","goal":"tablas","fen":"8/8/3k4/8/8/3K4/3P4/8 b - - 0 1","max":25,"intro":"Ahora defiendes tú, con negras. Ponte delante del peón y toma la oposición cada vez que puedas. Si aguantas 25 jugadas sin que corone (o te comes el peón, o te ahogan), lo has conseguido.","end":"¡Tablas! Delante del peón y con la oposición, el rey solo no pierde."},{"id":"repertorio","t":"Tu repertorio de aperturas","tipo":"lecciones","les":["Ruy López (Española)","Gambito de Dama","Gambito de Rey","Defensa Siciliana","Defensa Caro-Kann","Defensa Francesa"],"intro":"Con una apertura para las blancas y una defensa contra 1.e4 y otra contra 1.d4 tienes para años. Prueba todas y quédate con las que más te gusten."}],"examen":{"min":8,"de":10,"rango":[1200,1600],"temas":null,"elo":1320}},{"n":4,"t":"Estrategia","rango":"1500–1800","intro":"Cuando ya no regalas piezas, las partidas se ganan con planes: qué estructura de peones te conviene, dónde colocar cada pieza y qué debilidades del rival atacar.","temas":[{"id":"estructuras","t":"Estructuras de peones: aislados, doblados y pasados","tipo":"ej","tema":"final","intro":"Peón aislado: no tiene peones propios en las columnas de al lado, así que ningún peón puede defenderlo; a cambio, si está en el centro, controla casillas importantes. Peones doblados: dos en la misma columna, se estorban. Peón pasado: ningún peón rival puede frenarlo, ni en su columna ni en las de al lado; en el final vale oro. A veces se puede crear uno con una rotura.","ej":[{"fen":"8/ppp5/8/PPP5/8/5k2/8/7K w - - 0 1","q":"Tres peones contra tres y el rey negro lejos. ¿Puedes crear un peón pasado que corone?","exp":"La rotura b6: si axb6, c6 y luego a6; si cxb6, a6 y luego c6. Siempre corona uno de tus peones.","sol":["b5b6"],"acc":[["b5b6"]],"side":"w"},{"fen":"8/8/5k2/3P4/4K3/8/8/8 b - - 0 1","q":"Juegas con negras. El peón blanco de d5 está pasado. ¿Cómo lo frenas?","exp":"Pon tu rey delante del peón: Re7 o Rf7, camino de d7 y d8. Con tu rey bloqueando la casilla de delante son tablas; si te alejas, corona.","tablas":1,"sol":["f6f7"],"acc":[["f6f7","f6e7"]],"side":"b"},{"fen":"8/8/3k4/p2P4/2P5/8/8/4K3 w - - 0 1","q":"Tienes un peón pasado protegido en d5. ¿Cuál es el plan?","exp":"Lleva el rey al flanco de dama (Rd2, Re2 o Rd1) a por el peón de a5. El rey negro no puede ir a defenderlo: si se aleja, tu peón de d5 corona. No empujes c5: perderías la protección y serían tablas.","sol":["e1d2"],"acc":[["e1d2","e1d1","e1e2"]],"side":"w"},{"fen":"8/8/8/4k3/8/3p4/8/4K3 w - - 0 1","q":"El peón negro de d3 está pasado y su rey viene a ayudarlo. ¿Dónde pones tu rey?","exp":"Delante del peón: Rd2 o Rd1. Mientras tu rey tape la casilla por la que tiene que pasar, no puede coronar y son tablas. Si te apartas, el rey negro lo escolta hasta el final.","tablas":1,"sol":["e1d2"],"acc":[["e1d2","e1d1"]],"side":"w"}],"end":"Valora los peones antes de cambiar piezas: un peón pasado o una mayoría sana pueden decidir el final."},{"id":"casillas","t":"Casillas débiles y puestos avanzados","tipo":"lecciones","les":["Sveshnikov: la casilla débil d5"],"intro":"Una casilla débil es la que ningún peón puede defender. Si una pieza tuya se instala allí (un puesto avanzado), no habrá forma de echarla con un peón."},{"id":"alfiles","t":"Alfil bueno y alfil malo","tipo":"lecciones","les":["Francesa: cambia tu alfil malo"],"intro":"Un alfil es «malo» cuando sus propios peones están en casillas de su color y le cortan el paso. Mejora tus peones o cambia ese alfil."},{"id":"columnas","t":"Columnas abiertas y torres en séptima","tipo":"lecciones","les":["Gambito de Dama: el ataque de minorías"],"intro":"Las torres quieren columnas abiertas, sin peones. Desde ahí suelen llegar a la séptima fila, donde atacan los peones rivales y encierran al rey."},{"id":"lucena","t":"Finales de torres: la posición de Lucena","tipo":"practica","goal":"corona","fen":"1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1","max":30,"intro":"Rey y peón en séptima contra torre: es la posición ganadora más importante. Primero aleja al rey rival con un jaque de torre; luego «construye el puente»: lleva tu torre a la cuarta fila para tapar los jaques laterales. Gana contra la máquina coronando el peón.","end":"El puente de Lucena: con la torre en la cuarta fila, tu rey sale del rincón sin que lo molesten los jaques."},{"id":"philidor","t":"Finales de torres: la defensa de Philidor","tipo":"practica","goal":"tablas","fen":"4k3/8/r7/4PK2/8/8/8/7R b - - 0 1","max":25,"intro":"Defiendes con negras. Mantén la torre en la sexta fila (tu tercera fila) para que el rey blanco no avance. Cuando el peón llegue a la sexta, baja la torre al fondo, a la primera fila, y da jaques al rey desde atrás. Aguanta 25 jugadas.","end":"¡Tablas! La defensa de Philidor salva muchísimos finales de torre y peón contra torre."}],"examen":{"min":7,"de":10,"rango":[1300,1900],"temas":null,"elo":1700}},{"n":5,"t":"Avanzado","rango":"1800 en adelante","intro":"Pensar también en los planes del rival, ganar espacio, saber cuándo pasar a un final y preparar las aperturas a fondo.","temas":[{"id":"profi","t":"Profilaxis: piensa en lo que quiere el rival","tipo":"ej","intro":"Antes de cada jugada, pregúntate: ¿qué haría el rival si fuera su turno? La profilaxis consiste en impedir su mejor idea antes de que la juegue, aunque eso retrase la tuya.","ej":[{"fen":"3r2k1/5ppp/8/n7/8/2Q5/5PPP/6K1 w - - 0 1","q":"El caballo negro está sin defensa. ¿Te lo comes ya?","exp":"Si comes el caballo, Td1+ termina en mate: tu rey no tiene casillas de escape. Primero abre una salida al rey; el caballo seguirá ahí.","sol":["g2g3"],"acc":[["g2g3","h2h4","f2f3","f2f4","g1f1","h2h3","g2g4"]],"side":"w"},{"fen":"r3k2r/ppp2ppp/8/8/1n6/8/PPP2PPP/R3KB1R w KQkq - 0 1","q":"Las negras amenazan algo muy fuerte. ¿Qué es y cómo lo evitas?","exp":"Las negras amenazan Cxc2+, con horquilla al rey y a la torre. El enroque largo pone a salvo al rey y defiende c2; Ad3 o Rd2 también lo evitan.","tablas":1,"sol":["e1c1"],"acc":[["e1c1","e1d2","f1d3"]],"side":"w"},{"fen":"4r1k1/5pp1/7p/8/8/8/PP3PPP/3R2K1 w - - 0 1","q":"Tienes dos peones de más. ¿Metes la torre en la séptima con Td7?","exp":"No: Td7 permite Te1#, porque tu rey no tiene salida. Antes de atacar, mira qué quiere el rival: abre una casilla a tu rey (h3, g3) o acércalo (Rf1). Luego habrá tiempo de atacar.","sol":["g1f1"],"acc":[["g1f1","a2a4","d1b1","g2g3","d1c1","d1a1","h2h4","h2h3","a2a3","d1f1","g2g4","b2b4","g1h1","f2f3","b2b3","f2f4","d1d8"]],"side":"w"},{"fen":"r1b2rk1/ppq2ppp/2n5/6NQ/8/8/PPP2PPP/R1B1R1K1 b - - 0 1","q":"Juegas con negras. ¿Qué amenaza el blanco? Páralo.","exp":"Amenaza Dxh7#: la dama y el caballo de g5 apuntan a h7. Af5 lo para (el alfil defiende h7 desde f5) y es lo mejor; h6, echando al caballo, también vale.","tablas":1,"sol":["c8f5"],"acc":[["c8f5","h7h6"]],"side":"b"}],"end":"La profilaxis es la marca de los jugadores fuertes: impedir el plan del rival vale tanto como ejecutar el tuyo."},{"id":"espacio","t":"La ventaja de espacio","tipo":"lecciones","les":["Caro-Kann del avance: ganar espacio","India de Rey: espacio contra contraataque"],"intro":"Quien controla más casillas tiene más sitio para maniobrar. Ganar espacio con los peones es útil si puedes mantenerlo; si no, se convierte en un blanco."},{"id":"transicion","t":"Cuándo pasar a un final","tipo":"ej","tema":"final","intro":"Cambiar piezas lleva a un final. Hazlo si el final que queda es ganador para ti (más peones, un peón pasado, mejor rey) y evítalo si es perdedor. En los finales de peones no hay vuelta atrás: calcúlalos bien.","ej":[{"fen":"3rk3/pp4p1/8/8/8/8/PP4PP/3R1K2 w - - 0 1","q":"Tienes un peón de más. ¿Cambias las torres?","exp":"Sí: en el final de peones tu mayoría en el flanco de rey crea un peón pasado lejano, y el rey negro no puede atender a los dos flancos.","sol":["d1d8"],"acc":[["d1d8"]],"side":"w"},{"fen":"3rk3/pp4p1/8/8/8/8/PP4PP/3RK3 b - - 0 1","q":"Juegas con negras y tienes un peón menos. ¿Cambias las torres?","exp":"No: el final de peones estaría perdido. Con las torres en el tablero tienes opciones de tablas.","tablas":1,"sol":["d8c8"],"acc":[["d8c8","d8b8","d8a8"]],"side":"b"},{"fen":"3rk3/5ppp/8/8/8/8/4PPPP/3R2K1 w - - 0 1","q":"Tienes un peón de más y todos los peones están en el mismo flanco. ¿Cambias las torres?","exp":"Sí: con torres, un peón de más en el mismo flanco suele acabar en tablas; el final de peones, en cambio, está ganado: tu rey y tu peón de más acaban abriéndose paso.","sol":["d1d8"],"acc":[["d1d8"]],"side":"w"},{"fen":"3qk3/5ppp/8/8/3Q4/8/4PPPP/6K1 w - - 0 1","q":"Tienes un peón de más. ¿Cambias las damas?","exp":"Sí: Dxd8+. Con damas, el rival tiene jaques y contraataques por todas partes y es muy difícil ganar; el final de peones que queda está ganado.","sol":["d4d8"],"acc":[["d4d8"]],"side":"w"},{"fen":"3rk3/5ppp/8/8/8/8/4PPPP/3RK3 b - - 0 1","q":"Juegas con negras y tienes un peón menos, con todos los peones en el mismo flanco. ¿Cambias las torres?","exp":"No: el final de peones está perdido, pero con torres son tablas casi seguras. Saca tu torre de la columna d (Tc8, Tb8 o Ta8) para que no te la puedan cambiar.","tablas":1,"sol":["d8b8"],"acc":[["d8b8","d8a8","d8c8"]],"side":"b"}],"end":"Regla de oro: con ventaja, cambia piezas (no peones); en desventaja, cambia peones (no piezas)."},{"id":"prep","t":"Preparar aperturas a fondo","tipo":"lecciones","les":["Najdorf: el Ataque Inglés"],"intro":"Preparar una apertura no es memorizar jugadas: es entender sus planes típicos, sus estructuras de peones y sus golpes tácticos. Estudia partidas de maestros con esa apertura y repasa tus propias partidas con el Entrenador."}],"examen":{"min":7,"de":10,"rango":[1500,2300],"temas":null,"elo":1900}}]/*FINRUTA*/;
// la clave de cada desafío no cambia aunque se añadan más (la usan tus desafíos hechos y tu historial)
const puzKey=(fen,om)=>{let h=2166136261;for(const ch of fen+' '+om){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h.toString(36)};
const PUZ=/*PUZ*/[["3Qbk2/6R1/5P1B/8/2p5/P7/7K/8 b - - 0 1","c4c3","d8e7",550,"mate1"],["1rbq4/2p1bBk1/1pn1p1Q1/p3P3/3P4/2P5/PP4PP/R1B3K1 b - - 0 1","g7h8","g6h6",550,"mate1"],["8/5k2/2p4p/8/P7/1N1Kr3/8/4q3 w - - 0 1","d3c4","e1c3",550,"mate1"],["6k1/6p1/7p/4p1PP/7K/5P2/5n2/6q1 w - - 0 1","f3f4","g1g4",550,"mate1"],["8/8/2p5/3b4/8/2q4r/3K2kB/8 w - - 0 1","d2d1","d5f3",550,"mate1"],["8/k2R1P2/4P2p/1PP4P/2B3P1/1K6/8/8 b - - 0 1","a7a8","f7f8q",550,"mate1"],["8/8/5Q2/8/1P5k/3B3P/P4KP1/8 b - - 0 1","h4h5","d3e2",550,"mate1"],["1r3k1r/2p2pp1/2pb1P2/p3q2p/P6P/1P1b4/5PK1/2B3NR w - - 0 1","g2h3","d3f1",550,"mate1"],["5r2/7q/4k3/3pp1P1/P3p2K/4r3/Q5P1/8 w - - 0 1","h4g4","f8f4",550,"mate1"],["5B1Q/5r2/5k2/P3Rpp1/2Bp2Pp/2P5/1P1N3P/RN4K1 b - - 0 1","f6g6","h8h6",550,"mate1"],["5r1k/p2P2pp/8/5p2/P5P1/2n5/2P1r2q/6K1 w - - 0 1","g1f1","f5g4",550,"mate1"],["2k2b2/ppp3p1/b1n2p2/6q1/P7/2Kr4/1P3P1P/1R6 w - - 0 1","c3c2","c6b4",550,"mate1"],["3R4/1p3R1k/p1r5/P3N1pp/7P/4B3/5K1P/8 b - - 0 1","h7h6","h4g5",550,"mate1"],["7k/5B2/8/r5b1/1P3q1P/6K1/5PP1/8 w - - 0 1","g3h3","f4h4",550,"mate1"],["7k/8/8/6b1/1P4PP/8/B4q1K/r7 w - - 0 1","h2h3","a1h1",550,"mate1"],["3rr1k1/pp3pp1/1b5p/5n2/3p2bP/P2P1q2/1PPK3B/2R2B2 w - - 0 1","h4h5","f3e3",550,"mate1"],["8/6pp/4R3/3pP3/7k/5q1P/P1P1n2K/8 w - - 0 1","e6c6","f3h3",550,"mate1"],["5r2/2R2k2/pQ6/3p1pp1/6q1/1P1NP1Pp/r4P1P/5RK1 b - - 0 1","f7e8","b6b8",550,"mate1"],["4Q3/6k1/8/4N2p/5K1P/5p2/5P2/8 b - - 0 1","g7f6","e8f7",550,"mate1"],["5k2/8/5Q2/7P/2B3P1/8/6K1/8 b - - 0 1","f8e8","c4b5",550,"mate1"],["3Q2nr/5k1p/8/5Q1P/2pP1P2/4P3/PP4P1/R1B1K2R b KQ - 0 1","f7g7","f5f8",550,"mate1"],["6k1/8/6p1/2pP3p/5P2/4n1b1/6P1/r4NK1 w - - 0 1","g1h1","a1f1",550,"mate1"],["7r/3Rk3/3R1p1p/1pB1p1pQ/4P3/1P6/P1P2PPP/1NK5 b - - 0 1","e7f8","h5f7",550,"mate1"],["8/2p4k/1p4p1/7p/1p1bB2q/8/4nP2/6K1 w - - 0 1","g1f1","h4f2",550,"mate1"],["8/2p4k/1p4p1/7p/4qP2/2b5/1p2n3/3K4 w - - 0 1","f4f5","b2b1q",550,"mate1"],["6r1/p1p4k/P6p/1p3r1P/2p5/4p3/7K/8 w - - 0 1","h2h1","f5h5",550,"mate1"],["rnb1k2r/pp3p1p/3pp1p1/8/1Pq5/2b3PP/P1PK1P2/5BNR w kq - 0 1","d2c1","c4f1",550,"mate1"],["5R2/1ppk4/6Q1/3pP3/1p5P/8/P5P1/6K1 b - - 0 1","c7c6","g6f7",550,"mate1"],["r4rk1/pp1bb1pp/4p3/5p2/n2qn3/P4K1P/R4PP1/1NB2BNR w - - 0 1","f1e2","d4f2",550,"mate1"],["5rk1/4b1p1/1p2r2p/p1p1p2P/P2p4/BP1P1q2/3PKPn1/RQ4R1 w - - 0 1","e2f1","f3f2",550,"mate1"],["1k1r4/pp5R/8/2p2b2/2P5/1Bb4P/P1r5/2RK4 w - - 0 1","h7d7","d8d7",550,"mate1"],["r1b5/1ppn1Q2/4P1Bp/p2R2k1/8/4P3/PP3PPP/4K2R b K - 0 1","g5g4","f7f4",550,"mate1"],["8/7q/2p3K1/pp4n1/5k2/1P1B4/P7/8 w - - 0 1","g6f6","h7f7",550,"mate1"],["3rr1k1/p1p2ppp/2p5/4P3/1PBP1qb1/P1N1b3/1QP3PP/R4K1R w - - 0 1","f1e1","f4f2",550,"mate1"],["6k1/6p1/p7/1p5R/Pp3r1P/6PK/2P5/1N3q2 w - - 0 1","h3h2","f4f2",550,"mate1"],["7k/6p1/p7/1p6/P6P/2p3PK/2P1qr2/8 w - - 0 1","a4b5","f2h2",550,"mate1"],["2Rr3k/1P1R4/p6p/P3B2P/3p4/4p3/8/4K3 b - - 0 1","h8g8","c8d8",550,"mate1"],["5Q2/8/5k2/2p5/2P1Q2p/1P5P/5P2/5K2 b - - 0 1","f6g5","e4g4",550,"mate1"],["rn3bnr/pb1pkQp1/7p/1NP1N3/4P3/1B5P/PBPq1PP1/R4RK1 b - - 0 1","e7d8","f7f8",550,"mate1"],["r1bqr3/1p1p2Pp/p1nppp2/2n3kR/2B2N2/2NP4/PPP2PP1/R2QK3 b Q - 0 1","g5f4","d1f3",550,"mate1"],["1q4k1/5p2/8/6pp/6P1/5PK1/2r4P/8 w - - 0 1","g3h3","c2h2",550,"mate1"],["8/p4kp1/8/5bp1/8/P7/2r3Kp/8 w - - 0 1","g2f1","h2h1q",550,"mate1"],["2r5/p3kp2/1p3np1/3Rp3/1P3r2/P6P/3KB1PR/2q5 w - - 0 1","d2d3","c8c3",550,"mate1"],["5k2/3R2p1/5p2/1NN2P2/p6Q/PP5P/2P2BP1/6K1 b - - 0 1","a4b3","h4h8",550,"mate1"],["4k3/1p3p1p/3Pp3/5q2/b1Pp3P/5P2/r4r2/2QKNR2 w - - 0 1","c1c2","a2a1",550,"mate1"],["6Q1/7p/5p1k/5p2/p7/PP6/4P3/1KQ5 b - - 0 1","f5f4","c1h1",550,"mate1"],["8/8/Rp4k1/1Pb1r3/P4pp1/5b2/6NP/7K w - - 0 1","a4a5","e5e1",550,"mate1"],["8/5k2/Pp6/1Pb1r3/5p1P/5bp1/6N1/7K w - - 0 1","a6a7","e5e1",550,"mate1"],["5k2/pb4p1/7p/5P2/P7/6qP/1p1Q4/6K1 w - - 0 1","d2g2","g3g2",550,"mate1"],["8/1p1k4/1Ppb2p1/7P/6P1/2K2P2/r2R4/2q5 w - - 0 1","c3b3","a2a3",550,"mate1"],["6R1/2b3k1/4PN2/5K2/p7/8/6P1/2r5 b - - 0 1","g7h6","g8g6",550,"mate1"],["1R6/8/8/3P4/5r2/p3K3/8/k1Q5 b - - 0 1","a1a2","c1b1",550,"mate1"],["1n4r1/7p/7k/p6P/Pp6/4R2K/8/3r4 w - - 0 1","e3f3","d1h1",550,"mate1"],["2krr3/ppp4p/1b6/4Pp1Q/3n2nP/PKPq4/RP4P1/2B4R w - - 0 1","b3b4","d3b5",550,"mate1"],["8/4Q2k/8/p1p4N/P6P/1P3b2/2P3P1/4K3 b - - 0 1","h7g8","e7g7",550,"mate1"],["7k/8/7P/6K1/3p4/5q2/7r/8 w - - 0 1","g5g6","h2g2",550,"mate1"],["4k3/1pp2ppp/3r4/5P2/Pp5P/3Bb1P1/2P2q2/1RB1K3 w - - 0 1","e1d1","f2f1",550,"mate1"],["8/6p1/1p6/p4k2/P1p5/6K1/4q3/8 w - - 0 1","g3h4","e2h2",550,"mate1"],["8/3k1p2/1p5p/2p2p2/P1n4P/8/3r1p2/2K5 w - - 0 1","c1b1","f2f1q",550,"mate1"],["2kB4/1R3p2/1bPp4/8/2q2K1P/2P5/5P2/6r1 w - - 0 1","f4f3","c4g4",550,"mate1"],["2b1k2q/r1Q2B1r/p1p3p1/7p/1B2N2P/1P3P2/P5P1/3R2NK b - - 0 1","h7f7","c7c8",550,"mate1"],["1Q2R3/3k4/8/1P3p2/5P1p/8/5P1P/6K1 b - - 0 1","h4h3","b8d8",550,"mate1"],["3r1R2/1p3R1p/2bkP1n1/p7/2BQP1p1/1PN3P1/7P/6K1 b - - 0 1","c6d5","d4d5",550,"mate1"],["6k1/R7/6Np/2p1P2P/4P3/7B/6K1/8 b - - 0 1","c5c4","h3e6",550,"mate1"],["6k1/p5p1/1pb1p3/P1p1P2p/7b/2q4P/1B5R/K2r4 w - - 0 1","a1a2","c6d5",550,"mate1"],["1R6/8/1P2N1P1/7k/8/p5K1/P7/1B6 b - - 0 1","h5h6","b8h8",550,"mate1"],["6R1/1R6/1P5k/8/N7/p5K1/P7/1B6 b - - 0 1","h6h5","b7h7",550,"mate1"],["7r/3k2p1/P2P4/5pq1/2p1P3/P6n/5P2/2R3bK w - - 0 1","a6a7","h3f2",550,"mate1"],["8/8/5R2/1k6/p2Q4/P7/8/4K3 b - - 0 1","b5a5","d4c5",550,"mate1"],["8/1bk1r2p/P4ppK/2P1b3/6PP/8/7r/8 w - - 0 1","a6a7","h2h4",550,"mate1"],["1k6/n1p5/PpR5/1r2P3/3p2p1/q2r2b1/B7/K7 w - - 0 1","c6h6","d3d1",550,"mate1"],["k4r2/Pb6/8/1p6/4r3/1K1P4/2R5/1q6 w - - 0 1","b3c3","b1b4",550,"mate1"],["r7/3P4/8/6p1/1p2Q1k1/1P6/8/5R1K b - - 0 1","g4h3","f1f3",550,"mate1"],["8/K7/8/5r1k/2b2b2/8/8/1r6 w - - 0 1","a7a8","f5a5",550,"mate1"],["6k1/1rpN1R2/bpP2Q2/p2B1P1p/P1P5/7p/PB1R4/7K b - - 0 1","b7a7","f6h8",550,"mate1"],["6k1/1R6/4K3/8/2P5/2B2p2/5P2/8 b - - 0 1","g8f8","b7b8",550,"mate1"],["6k1/3Q4/7p/3p4/4p3/R5P1/KP6/5B2 b - - 0 1","e4e3","a3a8",550,"mate1"],["8/p5pk/2p4p/3nR3/P7/2rK4/1r4b1/8 w - - 0 1","d3d4","c6c5",550,"mate1"],["1r6/1R3p1k/p1R5/P5Qp/4P1p1/P7/5PBP/6K1 b - - 0 1","b8h8","b7f7",550,"mate1"],["2r4k/p6p/1p2p1p1/4P2P/4b1P1/4q3/8/6K1 w - - 0 1","g1h2","c8c2",550,"mate1"],["B2kb2Q/4R3/8/2B1p3/2P2p1R/1p6/1K3P2/8 b - - 0 1","d8c8","h8e8",550,"mate1"],["8/2kP1R1p/P2R4/1p6/1B3P2/P7/2P1K2P/5B2 b - - 0 1","c7b8","d7d8q",550,"mate1"],["1r3r2/4N2k/3P4/2pN2Pp/2P5/1pQBP3/8/4K3 b - - 0 1","f8f5","d3f5",550,"mate1"],["3n1N2/2r1kp2/8/P4p1p/3b2PP/3r4/1q5K/8 w - - 0 1","h2h1","c7c1",550,"mate1"],["8/5ppp/2Q5/5Nk1/7P/3qN3/5PP1/4K2R b - h3 0 1","g5h5","f5g7",550,"mate1"],["8/2Q3k1/1r3pp1/6Np/7P/5P1K/8/6q1 b - - 0 1","g7h8","c7h7",550,"mate1"],["8/8/7p/K6P/8/1q2b3/8/7k w - - 0 1","a5a6","b3b6",550,"mate1"],["8/4nk2/5pp1/3pp2p/1b5B/nb3BPP/2r1NP2/K4N2 w - - 0 1","f3g2","c2a2",550,"mate1"],["2k5/3R3R/p1B5/1pp1p3/P7/2NP4/1PP2P2/1K6 b - - 0 1","a6a5","h7h8",550,"mate1"],["8/6Q1/1Q5p/p6P/P7/2pb4/1Pk3P1/4R1K1 b - - 0 1","d3f5","g7c3",550,"mate1"],["6k1/8/5R1P/5B2/8/P1P3P1/2P2P2/5K2 b - - 0 1","g8h8","f6f8",550,"mate1"],["R5k1/5pb1/p4B2/4p2p/q2pP1Q1/8/1r1N2PK/8 b - - 0 1","a4e8","g4g7",550,"mate1"],["8/6R1/4Q3/2P3k1/p3P3/P4pPp/1B3P1K/8 b - - 0 1","g5h5","e6h3",550,"mate1"],["8/8/p3B2p/P3K2P/7P/5Q2/1k6/3R4 b - - 0 1","b2c2","f3b3",550,"mate1"],["r3R1k1/7q/3P4/1Bp1Q1Pp/P7/2P3P1/P4P2/6K1 b - - 0 1","g8f7","e5f6",550,"mate1"],["7Q/1b6/p1pQ2k1/2P1p3/p1P5/5K2/8/8 b - - 0 1","g6f7","d6f6",550,"mate1"],["1k4r1/1Pp2p2/8/8/P6p/2P3qR/6r1/5QK1 w - - 0 1","g1h1","g3h3",550,"mate1"],["5r1k/1b2Q2p/4p1pP/p1p1Rp2/2Np1P2/RP1P3N/6P1/2K5 b - - 0 1","b7e4","e7f8",550,"mate1"],["4k3/8/4B3/2Q2p2/5P1p/B6P/6PK/8 b - - 0 1","e8d8","c5c8",550,"mate1"],["1r4kr/1R6/8/3B1ppp/2PP4/1P6/1B2RKP1/1N6 b - - 0 1","g8f8","b2a3",550,"mate1"],["6N1/4N3/5R2/4N2k/3K2p1/6PP/4B3/8 b - - 0 1","h5g5","f6f5",550,"mate1"],["2k5/2P5/4p3/8/p7/1P6/4qpp1/1K6 w - - 0 1","b1c1","g2g1q",550,"mate1"],["8/4p1k1/2q2p2/p6r/P1n1Pp2/3B1b2/1P3P2/2RR1K2 w - - 0 1","d3b1","h5h1",550,"mate1"],["8/5k2/3p4/p1p3P1/P7/1q6/1r3b2/3K4 w - - 0 1","d1c1","b3c2",550,"mate1"],["6k1/2RP4/4P3/6N1/4Bp1p/5P2/6P1/6K1 b - - 0 1","h4h3","d7d8q",550,"mate1"],["7k/3R2pp/p3p3/2p2P2/2P5/5q2/Pr1K4/6n1 w - - 0 1","d2e1","f3e2",550,"mate1"],["r4b1r/P2q2pp/3k1p2/1QBpp2b/8/6PB/5P1P/4R1K1 b - - 0 1","d6c7","b5d7",550,"mate1"],["3R4/8/5B2/8/7p/5k1P/3K4/6Q1 b - - 0 1","f3e4","g1g4",550,"mate1"],["4r1k1/pp3ppp/8/3KnP2/bP6/P2Bq2P/2P3P1/bQ6 w - - 0 1","h3h4","e3d4",550,"mate1"],["1r3bN1/1p1R1k1p/pB6/8/2p2pQ1/8/PP6/2K5 b - - 0 1","f7e8","g8f6",550,"mate1"],["r3k3/2pR4/4B3/ppbPP3/6P1/5Q1p/PPPB3P/7K b - - 0 1","c5g1","f3f7",550,"mate1"],["4r2k/1p6/4pQR1/p3Pp2/P2P2p1/BP4P1/5P2/4K3 b - - 0 1","h8h7","f6g7",550,"mate1"],["b7/4kr2/p1Pp3p/N7/N7/P3K2P/6P1/3r1q2 w - - 0 1","g2g4","f1e1",550,"mate1"],["5r1k/p4p1p/1pN3p1/3P4/n7/7P/3q1P2/1K5R w - - 0 1","c6d8","d2b2",550,"mate1"],["6Q1/8/p7/P7/2Q3Pp/7P/3k1K2/8 b - - 0 1","d2d1","g8d5",550,"mate1"],["5b1r/2Q1ppp1/k3b3/p6p/3PPB2/P5PP/1P3P2/1R2KBR1 b - - 0 1","e6c4","f1c4",550,"mate1"],["rnk1n2Q/p1p5/1p6/8/P1PPq3/4r3/1P6/3K2r1 w - - 0 1","d1d2","e4d3",550,"mate1"],["2r1r1k1/p4ppp/6n1/6P1/3P4/bpQ2N1P/4qP2/2K4R w - - 0 1","c1b1","e2a2",550,"mate1"],["2Nk4/8/p3p3/P7/4B1R1/6pp/8/r6K w - - 0 1","e4b1","a1b1",550,"mate1"],["3Rbk2/R7/8/1p3p2/1P5p/2P5/B6P/5KB1 b - - 0 1","h4h3","g1c5",550,"mate1"],["8/8/5p2/p1p2P1p/3n4/2q1K1k1/8/8 w - - 0 1","e3e4","c3f3",550,"mate1"],["4r3/Q1R5/3k1p2/2p1p3/4P3/P7/1P2KP1P/8 b - - 0 1","e8e6","a7c5",550,"mate1"],["8/8/1n4p1/4p2k/4Pbp1/8/rp4K1/8 w - - 0 1","g2f2","b2b1q",550,"mate1"],["R3Q3/8/2N2bkp/4p3/4PB2/P4P2/2B4P/3K4 b - - 0 1","g6g7","e8g8",550,"mate1"],["8/1R6/5p1k/p6p/1b5P/3B4/PP3PP1/5K2 b - - 0 1","a5a4","b7h7",550,"mate1"],["2Q5/6p1/5P1p/p6P/7R/5Nk1/P5P1/3R2K1 b - - 0 1","g7f6","c8g4",550,"mate1"],["7R/4R3/p2P2k1/5pP1/2p2B2/6K1/P7/8 b - - 0 1","a6a5","h8h6",550,"mate1"],["5rk1/2p3pp/p2p2n1/B2Pp1P1/2P1P3/2N2r1q/1P6/5R1K w - - 0 1","h1g1","f3f1",550,"mate1"],["8/8/8/8/1n1P4/2p5/5k1p/3K4 w - - 0 1","d1c1","h2h1q",550,"mate1"],["5k1r/1p3p2/p5p1/1P5p/3q1K1P/P3r1P1/R1P4R/8 w - - 0 1","f4g5","e3g3",550,"mate1"],["6k1/4q1p1/3p2Q1/BP5R/P1p1P3/5R2/1P4K1/8 b - - 0 1","c4c3","g6h7",550,"mate1"],["8/6k1/2N3Q1/7p/p2R1r1P/P2B4/KP6/5R2 b - - 0 1","g7f8","f1f4",550,"mate1"],["5r2/4p2k/6pb/B6p/Pn1P4/RPp4P/K1P1q3/5rR1 w - - 0 1","a5b4","e2c2",550,"mate1"],["8/8/6pk/3b4/8/5qp1/8/4R1K1 w - - 0 1","e1b1","f3f2",550,"mate1"],["3r2nr/2p1k1p1/8/1B3p2/P3qb1P/1P4p1/4P3/6KR w - - 0 1","b5a6","d8d1",550,"mate1"],["5B1k/2p2Qp1/p4p2/Pp5p/3P4/8/3KBPbP/8 b - - 0 1","c7c6","f7g7",550,"mate1"],["8/2k1n3/1p1b2p1/1p1p1pP1/3P4/n3P2K/1r6/8 w - - 0 1","h3h4","b2h2",550,"mate1"],["8/3R3Q/4k3/8/1P3K2/6P1/8/6N1 b - - 0 1","e6f6","d7d6",550,"mate1"],["3b1k2/5p2/3Q2pp/5N2/5P2/pP5P/6K1/8 b - - 0 1","f8e8","f5g7",550,"mate1"],["2k5/2p5/6p1/1p4P1/PP3nP1/5bb1/3rp3/R5K1 w - - 0 1","a1c1","f4h3",550,"mate1"],["7r/1b4k1/5n1p/3p4/1B2r1q1/7p/7K/8 w - - 0 1","b4d2","g4g2",550,"mate1"],["3k4/5p2/8/3r2p1/6P1/8/1q2K3/8 w - - 0 1","e2f1","d5d1",550,"mate1"],["4k3/7R/R7/p5pp/8/1P1p4/3K2B1/8 b - - 0 1","a5a4","a6a8",550,"mate1"],["1K6/3q1pk1/p6r/P7/1p3pp1/8/8/8 w - - 0 1","b8a8","h6h8",550,"mate1"],["3k2r1/p4p1p/1p3P2/3p4/1P3b1p/P1q2K2/4P3/R1q1N3 w - - 0 1","e1d3","c1e3",550,"mate1"],["8/8/1p6/4b3/2P5/4k3/5n1p/5K2 w - - 0 1","f1g2","h2h1q",550,"mate1"],["B5k1/8/1p3Q2/pPp1B3/5P2/8/b4K2/8 b - - 0 1","a2b3","f6g7",550,"mate1"],["6k1/6p1/1p3p2/1P1p2p1/6P1/8/p1r5/7K w - - 0 1","h1g1","a2a1q",550,"mate1"],["8/5p2/7p/p1kb4/1n3P1P/K7/2r5/8 w - - 0 1","a3a4","c2a2",550,"mate1"],["1k3b2/p3rn2/2p2r1p/3p4/KP6/4q3/7P/8 w - - 0 1","a4a5","e3a3",550,"mate1"],["rnbqkb1r/pp2pppp/5n2/3p4/2pPP3/P2BBP2/1PP4P/RN1QK1NR w KQkq - 0 1","b1c3","c4d3",600,"colgada"],["5r1k/ppq3pp/4Q3/2r4b/P1N2n1P/1BRP3P/1P6/2B1K2R w - - 0 1","c1f4","c7f4",600,"colgada"],["r2qkb1r/pp3ppp/2n5/2pnp3/6b1/1PN1PNP1/P2P1PBP/R1BQK2R w KQkq - 0 1","a2a3","d5c3",600,"colgada"],["r1b1k2r/pppp1ppp/2n2n2/8/3N4/P7/PBP1BPqP/R2QK2R w KQkq - 0 1","e2f1","g2h1",600,"colgada"],["2r2r1k/6p1/B3p2p/3b4/N6P/4PN2/1Pp3Pq/R1Q2KR1 w - - 0 1","a6c8","d5f3",600,"colgada"],["2k1r2r/1p3ppp/pB1n4/3B4/2b5/5N1P/PPP2PP1/1K4R1 w - - 0 1","g1c1","c4d5",600,"colgada"],["r1bqkb1r/pppp1ppp/2n2n2/8/3pP3/2N2N2/PPP2PPP/R1BQKB1R w KQkq - 0 1","f1d3","d4c3",600,"colgada"],["r1b1k1r1/pp3ppp/2n2n2/q1bp4/N7/1PB2N2/P1P2PPP/R2QKB1R b KQq - 0 1","a5c7","a4c5",600,"colgada"],["r1b1kb1r/pppqppp1/2n2n2/3P3p/6P1/2N2N2/PP2PPBP/R1BQK2R b KQ - 0 1","d7g4","d5c6",600,"colgada"],["r2Q1rk1/ppp2ppp/2n2n2/2B2b2/2N5/2N4P/PPP1pPP1/R3K2R b KQ - 0 1","a8d8","c5f8",600,"colgada"],["8/1p6/5pp1/P1p4p/2P1r1kP/1PpK2R1/5P2/8 b - - 0 1","g4h4","d3e4",600,"colgada"],["r3kb1r/1pp1qppp/8/3P4/Pn6/B1QpPb2/P2N1PPP/R3KB1R b KQkq - 0 1","e7f6","a3b4",600,"colgada"],["4r1k1/3rpp2/p1n3pp/1pp2q2/5PP1/PP1P1N2/2Q1B2P/bR3R1K b - g3 0 1","c6d4","f3d4",600,"colgada"],["r1r3k1/1b3p1p/p1nNpp2/3n4/1p6/1P2PN2/P3BPPP/R2R2K1 b - - 0 1","d5c3","d6c8",600,"colgada"],["4r3/1k1r4/1pp3p1/p2N1p2/2P1nP1P/PP1pPN2/1RnP3P/3R2K1 w - - 0 1","d5b6","b7b6",600,"colgada"],["3q1rk1/5ppp/5b2/2pP4/PpP3n1/1N1b4/4NPPP/R2Q1K1R b - - 0 1","g4e3","f2e3",600,"colgada"],["6k1/5pp1/1q3n1p/1Nn5/r1Q1p2P/1p4P1/1B2PPB1/4R1K1 w - - 0 1","b5d6","a4c4",600,"colgada"],["7k/5p2/5p1p/2q1rB2/4p1QP/4P1P1/5P2/6K1 w - - 0 1","g4f4","e5f5",600,"colgada"],["8/p7/1pr1k1p1/3Rpp1p/7P/P3PKP1/8/8 w - - 0 1","a3a4","e6d5",600,"colgada"],["rn1qkb1r/pp2pppp/2p5/3nN3/3Pb1P1/8/PP2PP1P/RNBQKB1R w KQkq - 0 1","e5f7","e8f7",600,"colgada"],["2b1k3/p2pqpb1/2p5/1r4Rn/1n1PN2r/Q3P2P/PP2NPB1/R1B1K3 w Q - 0 1","g5c5","b5c5",600,"colgada"],["r1b1k2r/1pp1bp2/2n3p1/4p3/p7/P1nP3P/1PQ2P1P/R1B1KBNR b KQkq - 0 1","c6d4","c2c3",600,"colgada"],["4k1nr/Nb3pb1/2p1p2p/q7/4P3/5N2/PP1P1PPP/R1B1KB1R w KQk - 0 1","a7c6","b7c6",600,"colgada","a5a4"],["2rqk2r/p3bppp/1pbp4/1Qn5/P7/3N1N1P/1P1P1PP1/R1B1R1K1 w k - 0 1","d3c5","c6b5",600,"colgada"],["1rr3k1/p1q2pbp/6p1/3p4/n2P2P1/P1P1NN2/1B1Q1PP1/K2R1b1R w - - 0 1","d1f1","b8b2",600,"colgada"],["8/4rp2/6p1/4p2p/p3Pk2/p2R1P2/1PR2K2/8 b - - 0 1","e7c7","c2c7",600,"colgada"],["q5k1/5r1p/r3QP2/1pppP3/p2P4/BPP1P3/P5R1/2K5 b - - 0 1","g8h8","e6f7",600,"colgada"],["RQ6/4rpk1/7p/5p2/p3qP2/P6P/1P4PK/8 b - - 0 1","e4g2","h2g2",600,"colgada"],["4rrk1/2p1b1p1/1p5q/3Pp1Np/p6B/PnP1P2P/5PB1/3Q1R1K w - - 0 1","g5e6","e7h4",600,"colgada"],["b2qk2r/2p1bpp1/1p1pp3/1N3n2/8/5PPp/1BPP1PBP/3Q1RK1 w k - 0 1","f1e1","h3g2",600,"colgada","c7c6"],["r1bqkb1r/pppp1ppp/4p2n/8/3P2n1/2N5/PPP1NPPP/R1BQKB1R w KQkq - 0 1","c1h6","g4h6",600,"colgada"],["brr4k/3pqpbp/p3p3/8/1p1N1Pnp/P1N4P/1PP3P1/R3KBQR w - - 0 1","f1a6","b4c3",600,"colgada"],["2r1r1k1/p4ppp/1p3q2/2b5/5B2/1P3Q2/P1P2RPP/RN5K w - - 0 1","c2c3","c5f2",600,"colgada"],["4r1k1/pp1q1r1p/3p1Bp1/2pPn3/P1P1P3/2P2b2/2Q1B3/2K3RR w - - 0 1","e2f3","f7f6",600,"colgada"],["1b6/6pk/2pP1p1p/2B2q2/1Q6/6PP/5P2/6K1 b - - 0 1","f5d5","b4b8",600,"colgada","b4b1"],["r1bqkbnr/1pp1p1pp/2n5/pN3pN1/8/3Q4/PPP2PPP/R1B1KB1R b KQkq - 0 1","d8d3","f1d3",600,"colgada"],["r1bqk1nr/pppp1ppp/2n5/4N3/1b2PP2/2N5/PPPP2PP/R1BQKB1R b KQkq e3 0 1","b4c3","e5c6",600,"colgada"],["3r2k1/pp1rp2p/2n3p1/3b1p2/P2P2BQ/4B2P/1q3PP1/R2R2K1 w - - 0 1","g4f5","g6f5",600,"colgada"],["r1bqk2r/1pP2ppp/7n/p2pP3/4nP1b/N1P1P1P1/P6P/R1BQKBNR b KQkq - 0 1","h4g3","h2g3",600,"colgada"],["8/2k5/8/p1rB3p/1b1PpP1P/2n2b2/2R4K/2R5 w - - 0 1","d4c5","c3d5",600,"colgada"],["4rr2/p1pb1q1k/P2p3p/1p3PpP/4P3/1RPQ4/1B4P1/5RK1 w - - 0 1","b3b5","d7b5",600,"colgada"],["7r/p2n2pk/2Q5/1R5p/3P4/b1P3P1/P1P2PKP/2B1q3 b - - 0 1","d7f6","c1a3",600,"colgada"],["4r1k1/1pB2rpp/2p3b1/p3n3/2P5/2N4P/PP3PP1/2R2BK1 w - - 0 1","c7e5","e8e5",600,"colgada"],["2k2b2/Qpp4p/r7/3P4/2P2q1p/2P2B2/P3KpP1/3R4 w - - 0 1","a7b7","c8b7",600,"colgada"],["r1b2r2/p1pp2pk/2n4p/1p1B1p1P/6n1/1PqpP3/P4PP1/R1BQK1NR w KQ - 0 1","d1d2","c3a1",600,"colgada"],["2bq2k1/p4pp1/2P2n2/pr1N4/4P2p/3Q1BP1/1P5P/2R3K1 b - - 0 1","f6d5","d3b5",600,"colgada"],["r2qkbnr/8/2p2p2/2n3pp/1pN1P1N1/3p2B1/P4PPP/1R1QKB1R w Kkq - 0 1","b1a1","h5g4",600,"colgada"],["3r1rk1/1bq2pp1/p3pn1p/1pp1P3/1P5P/1NP1nNP1/PBQ1B3/3R1RK1 w - - 0 1","d1d8","e3c2",600,"colgada"],["Q1b2rk1/p4pp1/2P5/b2qP1Np/7P/4p3/PP1B1PP1/R3KB1R w KQ - 0 1","d2a5","d5a5",600,"colgada"],["3r4/P1b5/2R1p2k/6p1/P2P1pp1/6P1/5P1P/5K2 b - - 0 1","c7d6","c6d6",600,"colgada"],["r3k2r/1ppbbpp1/p1n1q2p/3P4/1P6/P3PN1P/2Q1BPP1/R1B2RK1 b - - 0 1","e7f6","d5e6",600,"colgada"],["2kr4/2p2n1r/2p3p1/p3Bp2/3Pp3/P5P1/1P3P2/1NR3K1 w - - 0 1","c1c6","f7e5",600,"colgada"],["2r4r/2b2kp1/1Rn1pp2/2p5/4PN2/2P5/3PK2P/2B3R1 w - - 0 1","g1g7","f7g7",600,"colgada"],["4rk1r/p4ppp/5B2/qp2p3/2pnP3/N1P2PP1/PP2B3/R1Q1K2b w Q - 0 1","c1g5","g7f6",600,"colgada"],["8/6RP/kp1r4/p1b1K1B1/P7/1P6/3R3r/8 b - - 0 1","h2h1","d2d6",600,"colgada"],["2r2b1k/7p/6p1/1p2p3/8/N6P/P1qN1PP1/3R2K1 w - - 0 1","a3b5","c2d1",600,"colgada"],["r3k3/pp1b3r/5B1p/5p2/Pn3P2/1B2p1KP/1P4P1/4R2R b q - 0 1","d7a4","b3a4",600,"colgada"],["4Br2/4q1k1/1pb2p2/p1p1p3/PnPp4/1P4pP/3N1RPK/1Q2R3 w - - 0 1","h2g1","g3f2",600,"colgada"],["r3k1nr/1pp1b1p1/2b2q2/p2Np1p1/4PpQ1/3P3P/PPPB1P2/2KR2NR b kq - 0 1","f6d6","d5e7",600,"colgada"],["2r2rk1/3p1pb1/Q2Pp1p1/8/1PN4p/P3P3/2R3q1/2R1K3 b - - 0 1","h4h3","c2g2",600,"colgada"],["r1bq1rk1/2pn2pp/p2bpn2/5p2/1p1Pp3/2N3PP/PPPBQPB1/1K1R2NR w - - 0 1","d4d5","b4c3",600,"colgada"],["rnb1kbnr/pppp1pp1/4p2p/8/3PPP2/3B4/PPP3qP/RNBQK1NR w KQkq - 0 1","c1e3","g2h1",600,"colgada"],["r1b3kr/pp1p1pbp/3P1nq1/2P1p1p1/1BP1PnNP/4QP2/P3B1P1/RN4KR b - - 0 1","f4e2","e3e2",600,"colgada"],["r2q4/p4pkp/b3r3/2P4n/2P2R2/3N1Pn1/P1QP2P1/R4BK1 w - - 0 1","a1e1","h5f4",600,"colgada"],["8/4N3/4n1P1/5k1K/1p5P/4R3/8/7r b - - 0 1","f5f4","e3e6",600,"colgada"],["1n1qk2r/r2bpp2/2pn4/pP2P2p/P2b1Bp1/2NB1P2/1PQ3PP/R3K1NR b KQk - 0 1","c6b5","e5d6",600,"colgada"],["1r1qkr2/1bp1npbp/pp1p1np1/3P4/1PP5/P2B1N2/2QBNPPP/RR4K1 b - - 0 1","f6d5","c4d5",600,"colgada"],["r1b3k1/p2Np2r/5pp1/1PP5/3Rp2p/2P5/4KPPP/7R b - - 0 1","c8d7","d4d7",600,"colgada"],["1r1q3r/pb2k1pp/8/pR2n3/Q7/6P1/1P2BP1P/R5K1 b - - 0 1","h8e8","b5e5",600,"colgada"],["4k2r/3b1pp1/2pPpn1p/q1PpN3/8/8/5PPP/Q4RK1 b - - 0 1","a5a1","f1a1",600,"colgada"],["2krr3/2pqb3/1pn4p/p5p1/P2pp1n1/1Q1P1NP1/1P1BBP1P/2R1R1K1 w - - 0 1","c1c6","d7c6",600,"colgada"],["2bqk2r/rpp2pp1/1nn1p3/6Np/p2PPP1P/P1PB4/2Q3P1/R1B2RK1 b k f3 0 1","c6d4","c3d4",600,"colgada"],["1r1r2k1/p4ppp/Q1n3q1/4p3/4P2P/5NP1/PP1B1K2/R6R b - - 0 1","d8d2","f3d2",600,"colgada"],["4k2r/2p1np1p/p3p1p1/8/4q3/Q5P1/Pr1R1P1P/4R1K1 w k - 0 1","a3b2","e4e1",600,"colgada"],["r1b1kb1r/1pqp2p1/p1n2p2/1R2p2p/P1P5/7P/1P2NPP1/2BQKB1R w Kkq - 0 1","e2c3","a6b5",600,"colgada"],["3r1r1k/2p3b1/2P3Pp/4P3/2N2p2/R1P4P/1P1N1PK1/1QBq3R b - - 0 1","d8d2","h1d1",600,"colgada"],["r2n1rk1/p1p1bppp/8/1Pq1pb2/2P5/3PBN2/1P2BPPP/R2QK2R b KQ - 0 1","c5b6","e3b6",600,"colgada"],["r4k2/pp3p1p/q2Bpnr1/1N5Q/2p1P3/5R1P/P1P2PP1/R3K3 b - - 0 1","a6d6","h5g6",600,"colgada"],["6r1/1r1kn3/p2b1p2/2pR2B1/3p4/N2P4/PPP5/R5K1 w - - 0 1","a3c4","e7d5",600,"colgada"],["1b1q1k1r/r2pn1pp/4p3/pNp1Pp2/P1b2P2/4B2Q/1PPR2PP/2KR4 b - - 0 1","a7c7","b5c7",600,"colgada"],["5bk1/5ppp/2B5/2pP4/1rN2BP1/p7/P4P1P/1q3QK1 w - - 0 1","f1b1","b4b1",600,"colgada"],["3q1k1r/1r1bnpb1/6p1/pp1p4/P2P2p1/2N1PnN1/1PKBQPBP/2R4R w - - 0 1","g2f3","g4f3",600,"colgada"],["1rq2rk1/7p/pB2p1p1/3B1p2/2N2b2/1PP2Q2/n4PPP/5RK1 w - - 0 1","f1e1","e6d5",600,"colgada"],["r2k1br1/1n3p1p/3p3q/pPp2p2/2P1bN2/1Q3PP1/1B2N2P/R3R1K1 b - - 0 1","d6d5","f3e4",600,"colgada"],["r2q1k1r/pppn1pb1/5np1/3PNbBp/5P2/P1N1pQ1P/1PP3P1/2KR1B1R b - - 0 1","d7e5","f4e5",600,"colgada"],["r1b1kb1r/ppqnppp1/6p1/2p1N2n/Q7/2P1p3/PP1P1PBP/RNB2RK1 w kq - 0 1","e5f7","e8f7",600,"colgada"],["8/3n1k1r/1p6/6p1/pP5r/P4RK1/2P1RP2/B7 b - - 0 1","d7f6","f3f6",600,"colgada"],["2r1k2r/p4p1p/1p2p1p1/3pPn2/b4P2/1NbB4/qPPQ2PP/2B1K2R w Kk - 0 1","d3f5","c3d2",600,"colgada"],["2kr2r1/pppn1p2/4q3/6pQ/1P2p3/P2PB3/1KP1B2P/3R3R b - - 0 1","d7b6","e3b6",600,"colgada"],["1rbq3r/1pp1np1k/3p1Bp1/p2N3p/2Pp3P/PP1n2P1/3Q4/R4RK1 b - - 0 1","d3c5","f6e7",600,"colgada"],["r1b1r1k1/p4pp1/1pq2n1p/B3n3/7P/P1P2N2/2P1BPP1/R2QK2R w KQ - 0 1","a5b4","e5f3",600,"colgada"],["1r3rk1/1Qp2pp1/5q1p/p3p3/P1N1PB1P/3P1n2/5P2/R2K1BR1 w - - 0 1","f4g5","h6g5",600,"colgada"],["r3kb1r/2p2p2/n3p2p/p2pP1p1/q2P1n2/2P1NNP1/P2B1P1P/R3RQK1 b k - 0 1","h8g8","g3f4",600,"colgada"],["r3k3/2p1b1p1/2p1Q3/p1Nq1p1r/7n/3P1P2/PPP1NK2/R6R w q - 0 1","a1g1","d5c5",600,"colgada"],["1r3k2/1P3Rp1/8/5n1p/2B1p1PP/pP3P2/b7/2K5 b - - 0 1","f8e8","g4f5",600,"colgada"],["4kn2/3r1N2/2p5/ppp1p2r/N3P3/1P1PP2b/P2K1R2/6R1 w - - 0 1","f7e5","h5e5",600,"colgada"],["rnb1k2r/1ppp1pbp/3q1n2/p2N2P1/P2QP3/8/1PP1N1PP/R1B1KB1R b KQkq - 0 1","f6d5","d4g7",600,"colgada"],["r1bqk2r/pp1pbppp/2p5/n7/PP1P4/4Q3/3N1PPP/RN2KB1R b KQkq - 0 1","b7b6","b4a5",600,"colgada"],["4kb1r/1r2npp1/p3b2p/1q5P/3p4/P3P1P1/1PP2PB1/R1BQK2R w KQk - 0 1","g2b7","b5b7",600,"colgada"],["4kbr1/r2nq2p/pp1pb1p1/2p2p2/2P1nN2/2NB4/PPQ2PPP/R1B1R1K1 b - - 0 1","e4c3","e1e6",600,"colgada"],["rnbqk2r/ppppbppp/7n/8/3QP3/2N4P/PPP2PP1/R1B1KBNR b KQkq - 0 1","f7f5","c1h6",600,"colgada"],["1k2r1b1/p2q3r/Pppp3B/4pp2/N1P3nP/8/1P1QB1P1/2KR3R b - - 0 1","g8c4","e2g4",600,"colgada"],["7Q/pp2nkp1/6n1/3p1p2/1P1R4/P5b1/2P3P1/1KBq4 w - - 0 1","d4d1","g6h8",600,"colgada"],["r6r/1p3ppp/1b4k1/p2P4/1PPp1N2/3b2B1/P5PP/5RK1 b - - 0 1","g6f6","f4d3",600,"colgada"],["2kr2nr/ppp2p1p/8/3qP1N1/P2n3P/2b5/1PQ2PP1/R1BK1B1R w - - 0 1","e5e6","d4c2",600,"colgada"],["r1b1kb1r/1pppqp1p/p1n1pn2/6p1/2P4N/P1N1P3/1P1P1PPP/R1BQKB1R w KQkq g6 0 1","g2g3","g5h4",600,"colgada"],["r1bqkb1r/pppppp2/2n2npp/6N1/8/BP6/P1PPPPPP/RN1QKB1R w KQkq - 0 1","h2h3","h6g5",600,"colgada"],["1r4k1/1p3p1N/p1np1r2/2p2p1p/P1B4P/2qP4/2P2PP1/2Q2K1R w - - 0 1","c1g5","g8h7",600,"colgada"],["2r1kb1r/p1p2p1p/2p1p3/3q2pn/3N4/8/PPPP1PPP/R1BQ2KR w k - 0 1","d4e6","d5e6",600,"colgada"],["r1bqkbnr/ppp2ppp/2n1p3/8/3PP3/P2B4/1PP1N1PP/RNBQK2R b KQkq - 0 1","c6d4","e2d4",600,"colgada"],["2kr1b1r/ppp1nppp/6q1/3Ppb2/6P1/P1NP1P2/1PP1N2P/R1BQK2R b KQ - 0 1","f5g4","f3g4",600,"colgada"],["r1bqkb1r/1p1n3p/pnppppp1/8/PP1PP2P/2NR2PN/2P1BP2/1RBQK3 b - a3 0 1","d7e5","d4e5",600,"colgada"],["r1b1k2r/ppN2pp1/8/7p/1b1Bn2n/P1P5/1P3PPP/R3KB1R b KQkq - 0 1","e8f8","a3b4",600,"colgada"],["r1bqk2r/ppppbppp/2n2n2/4N3/3PP3/5P2/PPP3PP/RNBQKB1R b KQkq - 0 1","c6e5","d4e5",600,"colgada"],["2rqkb1r/p2np2p/1pppb1p1/1B6/2PPp3/7P/PP1BKPP1/RNQ3NR w k - 0 1","b1c3","c6b5",600,"colgada"],["2r3k1/Q3rppp/4qn2/pB6/8/1p2BP1P/PPn2KP1/2R4R w - - 0 1","b5c4","c8c4",600,"colgada"],["B1b2b1r/r3kppp/5n1n/p3q3/1p1NN2P/4P1P1/PPP5/R1BQKR2 b - - 0 1","c8b7","a8b7",600,"colgada"],["rnbqk1nr/1p3ppp/p3pb2/1Npp4/2PP4/1P4P1/P3PPBP/R1BQK1NR w KQkq - 0 1","e2e3","a6b5",600,"colgada"],["r1b1kb1r/npP1qppp/3pp3/p2nB3/3P4/P4N2/2P1PPPP/RN1QKB1R w KQkq - 0 1","h1g1","d6e5",600,"colgada"],["6k1/1R6/6n1/1p5P/4K3/r4PB1/8/8 b - - 0 1","g6h4","g3h4",600,"colgada"],["3r2r1/pQ1k1p2/3Pq2p/4P3/3n4/PP5P/1B4P1/5R1K b - - 0 1","d7e8","b2d4",600,"colgada"],["r3r1k1/pp3bpp/2q2b2/4NP2/2Pp4/PP1P3P/4Q1P1/R1B2RK1 w - - 0 1","e5f7","e8e2",600,"colgada"],["1r3k2/1R1qnr1p/B1p1p2b/2PpPpp1/3P3P/1Q2P1P1/4K3/1R2B3 b - - 0 1","d7b7","a6b7",600,"colgada"],["8/5pk1/6p1/1pN4p/3R3P/P2Bn3/6P1/2r2RK1 b - - 0 1","e3g2","f1c1",600,"colgada"],["4brk1/ppr3p1/2n1p1P1/q2pnp1p/1P6/P1N1PP2/1BPQ2B1/1K1R2R1 b - - 0 1","c6b4","a3b4",600,"colgada"],["5rk1/3r1p2/1pn1p3/p1b2p1p/1P2P3/P4NP1/3N1P1P/2RR2K1 b - - 0 1","f8d8","b4c5",600,"colgada"],["r1k1r3/2p2R1R/ppnb4/6B1/P6p/8/1p2N2P/1K6 w - - 0 1","g5h4","e8e2",600,"colgada"],["r2qkbnr/1ppb1pp1/p1n5/8/5Bp1/2P4B/PP2PP1P/RN1QK1NR w KQkq - 0 1","d1d7","d8d7",600,"colgada"],["r4rk1/2q1p1bp/bp2n1p1/p2pN2n/P2p4/2P1BNPP/1P3PBK/R2Q1R2 w - - 0 1","e5g6","h7g6",600,"colgada"],["r1bq1rk1/ppp1bppp/2n5/3p1N2/P3p1P1/2N5/1PP2PP1/R1BQKB1R b KQ - 0 1","c8f5","g4f5",600,"colgada"],["N3r1k1/4bppp/p4n2/8/1P1p2bP/P4N2/1B3PP1/R3KB1R b KQ - 0 1","g4f3","g2f3",600,"colgada"],["1r2kb2/p1p1nppQ/2p1q3/4p3/P7/BP2P1N1/2PP1P2/2K4R b - - 0 1","e7c8","a3f8",600,"colgada"],["3R4/5pk1/1p4p1/8/2P2r2/1p6/P3K2P/5N2 b - - 0 1","f4f1","e2f1",600,"colgada"],["rn2kbnr/pp3pp1/2pP4/P4b2/2N1q2p/2N5/1PP1QPPP/R1B1KB1R b KQkq - 0 1","e4e7","d6e7",600,"colgada"],["3r1qkr/1p4p1/5n1p/8/P2n1P2/3Q2P1/5N1P/1R3RK1 w - - 0 1","d3b3","d4b3",600,"colgada"],["r1bqkb1r/pp2pppp/2n5/2PpP3/6n1/2N4P/PPP2PP1/R1BQKBNR b KQkq - 0 1","g4f2","e1f2",600,"colgada"],["1rb3k1/p1q2pb1/1p1pr1p1/2pP3p/8/1PB1P3/P1QN1PPP/1R1R2K1 b - - 0 1","g7c3","d5e6",600,"colgada"],["r4r2/4kpQN/b1n1p3/1p1pP3/p1qP3P/1PB4R/2P2PP1/R3K3 b Q - 0 1","c4e2","e1e2",600,"colgada"],["2kr2nr/ppp1q1pp/2b5/2P2p2/1P1Np1P1/P6P/1BPNBP2/R2QK2R b KQ - 0 1","d8d4","b2d4",600,"colgada"],["r4rk1/pbp1bppp/npq5/n7/1P1P4/P1N1BN2/2Q2PPP/R3KB1R b - b3 0 1","e7b4","a3b4",600,"colgada"],["1r2k3/pp2ppb1/3p1np1/q1p4r/1n1PP1b1/P1N1BB2/1PPQNP2/R3K1R1 w Q - 0 1","g1g3","g4f3",600,"colgada"],["r1bqk2r/p2n1ppp/1pQb4/3pp3/3P4/2N2PP1/PP2P3/R1B1K1NR b KQkq - 0 1","d6b4","c6a8",600,"colgada"],["r3k2r/pp1bppbp/B4np1/2p2q2/3P4/1P2PN2/PB3PPP/RNQ1K2R b KQkq - 0 1","f5f3","g2f3",600,"colgada"],["1r3bkr/1bp3p1/4q3/p1p4p/2Pp2n1/PQ1P1N2/1P1NPP1P/R1B1K1R1 w Q - 0 1","d2e4","b7e4",600,"colgada"],["1q5k/4rrb1/1p4P1/pN1R2B1/N1P1p2P/P3p3/1P3pKQ/2R5 b - - 0 1","e3e2","h2b8",600,"colgada"],["5rk1/3Q1r2/1q5p/2pB1p2/5p2/1P1P2P1/2P2P1P/R5K1 b - - 0 1","g8h8","d5f7",600,"colgada"],["r3kbnr/pppqpb2/2n2p2/3P3p/3P2p1/P3PN1P/1P1N1PPB/R2QKB1R b KQkq - 0 1","g4f3","d5c6",600,"colgada"],["1k1r3r/pb2p1b1/1qn1B1p1/1Pp4n/7p/2PPpN1P/1P2N1P1/R1BQ1RK1 b - - 0 1","c6b4","c3b4",600,"colgada"],["rq5r/3bkp1Q/4pp2/2bp4/1n6/pN2P3/P1P1NPPP/1K1R1B1R w - - 0 1","h7h8","b8h8",600,"colgada"],["r1b1kb1r/ppp1nppp/2n5/3pP3/5NqP/2P5/PP1NPPP1/R1BQKB1R w KQkq - 0 1","h1h3","g4f4",600,"colgada"],["8/1p6/p1p1r1p1/P7/1PP2K1k/7P/4p3/4R3 w - - 0 1","e1e2","e6e2",600,"colgada"],["5k2/5pbr/r2p3p/2p1pNpR/p1P1P1P1/P5P1/1P1K1P2/2B5 w - - 0 1","f5g7","f8g7",600,"colgada"],["r2kbR1r/4n3/pppq3P/3p2PQ/4p3/P7/1PP1N1P1/1K3R2 b - - 0 1","h8f8","f1f8",600,"colgada"],["r2qk1nr/pp3ppp/2b1p3/2b5/6P1/5Q2/PPP2P1P/RNB1KBNR w KQkq - 0 1","f1b5","c6b5",600,"colgada"],["3rk2r/p5pp/b1p1pp1n/8/1bP1P2P/2N2N2/PPPB1PP1/R3K2R b KQk - 0 1","b4c3","d2c3",600,"colgada"],["7r/1bq2pk1/pp2p3/2n2B2/4P3/2b1BP1N/PPP3P1/2Q2R1K b - - 0 1","c5e4","f5e4",600,"colgada"],["7r/1p3k2/3p1pn1/2pN3p/P6P/1pPb1P2/1P1BrKR1/3R4 w - - 0 1","f2f1","e2d2",600,"colgada"],["r3kB1r/pp3ppp/5n2/3Pp3/8/5N2/Pqb1PPPP/R2QKB1R w KQkq - 0 1","a1b1","c2b1",600,"colgada"],["r1b5/1p4k1/1Np2p2/p5b1/P2N4/4PP1p/1P1K3P/6R1 b - - 0 1","c6c5","b6a8",600,"colgada"],["8/8/2N5/k2K4/b7/6P1/1P6/8 b - - 0 1","a4c6","d5c6",600,"colgada"],["r3k2r/4qpbp/1p4p1/3p4/3N1Q2/P2n2PB/3NbP1P/R1R3K1 w kq - 0 1","d2b3","d3f4",600,"colgada"],["3q1rk1/1p2ppb1/p1r2npp/2p3N1/Pn3P2/NP1PP3/1B1PQ1PP/2R2K1R w - - 0 1","b2f6","g7f6",600,"colgada"],["r1b1kr2/pp6/2p2b2/7p/P3Pp1P/3R1p2/BPP2n2/1N2K1R1 w q - 0 1","b1d2","f2d3",600,"colgada"],["r1b1kr2/p2n2p1/3bpn1p/3pN3/1PpP1P2/4P3/qPPQB1PP/1RB1K2R w K - 0 1","e5c4","d5c4",600,"colgada"],["r1b1k2r/pp3p1p/2pB1n1b/2n2B2/3Q3N/2P3P1/PP1N3P/2KR3q b kq - 0 1","h1d5","d4f6",600,"colgada"],["7r/p4pk1/q5p1/2pPn2p/P3bN2/7P/1r1B1PP1/2RQ2K1 w - - 0 1","f4e6","f7e6",600,"colgada"],["1r3n2/2N5/2R1p3/2P2k2/5p2/4r2p/2K5/7R w - - 0 1","c7b5","b8b5",600,"colgada"],["r1bqk2r/ppp2pp1/5n1p/2bp2B1/6nP/N1P1P2N/PP3PP1/R2QKB1R w KQkq - 0 1","f1e2","h6g5",600,"colgada"],["3k2r1/1p4pb/1r1p2n1/2pp1RN1/1P4P1/P5R1/4PP2/3K1B2 b - - 0 1","g6e7","g5h7",600,"colgada"],["1nr1kb1r/pp1b1p1p/1q3pp1/3P4/4BP2/4BN2/PP4PP/2RQR1K1 b k - 0 1","c8c1","d1c1",600,"colgada"],["2kr1b1r/pb3p1B/3Np1p1/4P3/2pq1PP1/P3Q3/1PPP2PR/R1B1K3 b Q - 0 1","d4d6","e5d6",600,"colgada"],["3r2k1/pp3pb1/8/q1p1r3/4p1N1/1P3n2/PBPP1Q2/R1K4R b - - 0 1","e5h5","h1h5",600,"colgada"],["4r2k/3b2bp/3p4/6p1/1pP1N2n/pN2pr1P/P4RP1/4RQK1 w - - 0 1","e1e3","f3e3",600,"colgada"],["8/1kp5/8/p2nB2Q/7P/1P2r1PK/5q2/2R5 w - - 0 1","e5c7","d5c7",600,"colgada"],["r2r1k2/p4p2/1pp2P1p/2n1pb1P/P3PRp1/1PR1K3/2P3B1/8 w - - 0 1","e4f5","e5f4",600,"colgada"],["r1k5/5rp1/2p1q2p/p2pB3/8/1P2P3/P1QN1P2/2R3K1 b - - 0 1","f7f6","e5f6",600,"colgada"],["r3r1k1/3b1p2/1n5p/1p1p2b1/1N6/2NR2B1/1nP1BPP1/4K2R w - - 0 1","d3d5","b6d5",740,"colgada"],["r1b2rk1/pp1n1p1p/4pnpB/1B1p4/3Q3P/q1P1PN2/2P2PP1/1R2K2R b K - 0 1","f8d8","b5d7",740,"colgada"],["8/7Q/8/8/5P1P/3pp3/R1p1b1PK/1r1k4 w - - 0 1","h7e4","c2c1q",900,"coronacion"],["2k5/2P5/1P6/2K4p/7P/3Nn3/2b1p3/8 w - - 0 1","d3e5","e2e1q",980,"coronacion final"],["4r1k1/pQ3p2/4p2b/2p5/2P4P/P7/RPK3PP/2q2B1R w - - 0 1","c2b3","c1d1 b3c3 h6g7",1050,"mate2"],["8/4kp2/p6R/2R1P3/r1PP4/1b4r1/3K4/8 w - - 0 1","h6h2","a4a2 d2c1 g3g1",1050,"mate2"],["r1bq1bkr/pp1np1p1/5n2/2p3N1/P1BP3p/2P5/1PQ2PPP/R1B1K2R b KQ - 0 1","f6d5","c4d5 e7e6 d5e6",1050,"mate2"],["r1b2QQ1/p1p2N2/qp2p2p/1k1p4/P7/3P4/1P1N1PPP/R1B1K2R b KQ a3 0 1","b5c6","f7d8 c6d7 g8e6",1050,"mate2"],["r2B1b1r/3R1Bp1/4pk1p/1pp1N3/2pn4/2K5/1Pb2PPP/4R3 b - - 0 1","f6f5","f7g6 f5f4 g2g3",1050,"mate2"],["r2r2k1/1pp2ppp/5qb1/p3n3/P1n1P1P1/2NN1B2/2P4P/R1KQ1R2 w - - 0 1","c3b5","e5d3 c2d3 f6b2",1050,"mate2"],["r3k2r/1pq1pp2/p3b1pp/2n5/2P1p1PP/1Nb1B3/P1p1KP2/5BR1 w kq - 0 1","b3c5","e6c4 c5d3 c4d3",1050,"mate2"],["rn1q1br1/2p1k3/p3Bp2/1p2N1pQ/3Pp3/1PN3P1/P2B1P1P/2R1K2R b K - 0 1","e7e6","h5f7 e6d6 c3e4",1050,"mate2"],["5k1r/p4pp1/3p3p/3Np3/q3P3/3b4/3b2PP/2B1K2R w K - 0 1","e1d2","a4c2 d2e3 c2e2",1050,"mate2"],["1r3k1r/3R3p/p3Q1p1/q3P3/P1P2P2/1p6/1P5P/1K5R b - - 0 1","a5e1","h1e1 a6a5 e6f7",1050,"mate2"],["8/p3b1R1/6Bk/1p3K1N/1P2P2P/P2p1PP1/2P5/2q5 b - - 0 1","c1f4","g3f4 d3d2 g7h7",1050,"mate2"],["rnbqrk1Q/5p2/R5B1/1p1pP3/3P1p1P/2P5/2P3P1/6K1 b - - 0 1","f8e7","h8f6 e7f8 f6f7",1050,"mate2"],["3q2k1/pp3pp1/2b3rp/2P1pQ2/2P5/P5PP/5P2/R1B3K1 w - - 0 1","a1a2","d8d1 g1h2 d1h1",1050,"mate2"],["5r1k/3Q2pp/8/8/p2B4/R7/P5PP/6K1 b - - 0 1","f8f1","g1f1 h8g8 d7g7",1050,"mate2"],["6k1/R1P5/7p/4N1p1/5P2/8/4P2P/5K2 b - - 0 1","g8g7","c7c8q g7f6 a7f7",1050,"mate2"],["r1b1r3/pp4pp/1k1B4/2Rp1p2/7P/1N6/PP2PPP1/4KB1R b K - 0 1","f5f4","d6c7 b6a6 c5a5",1050,"mate2"],["r2r2k1/p4pp1/b1pb3p/2K5/3NP3/P6P/1PP1NqP1/R1B3QR w - - 0 1","c5c6","a8c8 c6d5 c8c5",1050,"mate2"],["B5r1/p1p2nk1/Pp2p3/5p2/6Pq/8/1P1NQb2/R1B2R1K w - - 0 1","h1g2","h4g3 g2h1 g8h8",1050,"mate2"],["8/8/8/2p2K1p/P1P3P1/2R4k/8/8 b - - 0 1","h3h4","g4h5 h4h5 c3h3",1050,"mate2"],["3R4/p1p3pk/p1q1p2p/1bP1n2N/n5P1/B6P/Pr6/7K w - - 0 1","d8d5","c6d5 h1g1 d5g2",1050,"mate2"],["1Q6/8/8/k7/2q3P1/1Q2B3/3K1P2/8 b - - 0 1","c4b3","b8b3 a5a6 b3b6",1050,"mate2"],["8/6k1/5P2/1r3B1p/3BPn2/2p5/5P1P/4R1K1 b - - 0 1","g7h8","f6f7 b5e5 d4e5",1050,"mate2"],["5bkr/1p4p1/8/3P3P/4pq2/8/r2P2P1/1R3K1R w - - 0 1","f1g1","f8c5 d2d4 c5d4",1050,"mate2"],["r1bk3r/pp1n2p1/3bp3/3N2Q1/P2P3p/3B3P/1P3PP1/R3K2R b KQ - 0 1","d8e8","d3g6 e8f8 g5d8",1050,"mate2"],["3k4/p2brp2/8/1Q2P2p/8/2P5/PP4B1/3R1RK1 b - - 0 1","d8e8","b5b8 d7c8 b8c8",1050,"mate2"],["3r1r1k/4p3/1q5p/8/4N3/4K1P1/1P6/R3Q2R w - - 0 1","e4c5","b6c5 e3e4 c5d4",1050,"mate2"],["b5r1/4Q3/pp6/4ppP1/P1PPk3/2P3R1/4B3/6K1 b - - 0 1","g8e8","e7e8 f5f4 e8e5",1050,"mate2"],["r5nr/ppk3p1/2p3Pp/3p4/4b3/b6B/P1q1PP1P/R2K3R w - - 0 1","d1e1","c2c3 e1d1 e4c2",1050,"mate2"],["2R2b1r/r5pp/1p1k4/1p2pB2/8/qp2P1QP/P4PP1/3R2K1 b - - 0 1","d6e7","g3e5 e7f7 e5e6",1050,"mate2"],["2r5/5kp1/p4p2/1p1rPP2/1N6/3KP3/Pq6/3R3R w - - 0 1","b4d5","b2c2 d3d4 c8c4",1050,"mate2"],["8/7p/p4p2/1p4p1/k4P2/PpPb2P1/4r1P1/5KR1 w - - 0 1","f4g5","b3b2 c3c4 b2b1q",1050,"mate2"],["k5r1/bppN1p2/8/7p/4P3/3B4/PPP1Kr1P/R1R5 w - - 0 1","e2d1","g8g1 d3f1 g1f1",1050,"mate2"],["4N3/3r1k2/3B2n1/4p1pp/3p1p2/5P2/Q1PK3P/8 b - - 0 1","f7e8","a2g8 g6f8 g8f8",1050,"mate2"],["1R6/4Np1k/8/8/5P2/2b3pp/r6P/4K3 w - - 0 1","e1f1","g3g2 f1g1 c3d4",1050,"mate2"],["6k1/5p1p/1p2p1p1/3n2N1/bb6/3P3P/3B1PP1/r3KB1R w - - 0 1","e1e2","a4d1 e2e1 d1h5",1050,"mate2"],["3R3r/5Rbk/8/6Np/2r4P/4P1P1/5PK1/8 b - - 0 1","h7g6","d8d6 g7f6 d6f6",1050,"mate2"],["6r1/pp2Q1k1/6pp/2B5/8/8/PP3PPP/6K1 b - - 0 1","g7h8","c5d4 g8g7 e7g7",1050,"mate2"],["8/5kbQ/5pp1/2P2b2/P1N2P2/2P1r2P/1Kq4P/R4B1R w - - 0 1","b2a3","c2c3 a3a2 c3b3",1050,"mate2"],["8/r3k3/3pp2p/4p3/1p2q3/4b3/1P3P2/1K1Q3R w - - 0 1","d1c2","e4h1 c2c1 h1c1",1050,"mate2"],["6k1/2p3b1/p5P1/p4b2/P3p2R/NP6/3B4/1RK3q1 w - - 0 1","c1c2","e4e3 h4e4 f5e4",1050,"mate2"],["5b2/pR5p/4k3/3p3p/PP1Kp2P/6r1/8/8 w - - 0 1","b7e7","f8e7 a4a5 g3d3",1050,"mate2"],["2k5/ppp5/7n/4P3/P5qP/4R3/6PK/5bBR w - - 0 1","e3g3","g4h4 g3h3 h6g4",1050,"mate2"],["5k2/2PQ4/3p2p1/p2q1p2/7P/2B1P3/P3BPP1/2R2RK1 b - - 0 1","d5g2","g1g2 a5a4 c7c8q",1050,"mate2"],["4r1k1/p1q2R1p/1p1r2p1/2p3Q1/4P3/1P1P3P/P5P1/5RK1 b - - 0 1","c7d8","g5h6 c5c4 h6h7",1050,"mate2"],["r5k1/p2n2pp/1pp5/4q1r1/5K2/3B4/PPP2P1P/R6R w - - 0 1","f4f3","a8f8 d3f5 f8f5",1050,"mate2"],["rn2k3/p4Q1p/1p2q2p/1p1p2N1/7P/4R3/PPP2PP1/5K2 b - - 0 1","e8d8","g5e6 d8c8 f7c7",1050,"mate2"],["2r1n3/p1k2prb/6n1/PpR3B1/2p2P2/2P4N/4P1B1/2KR4 b - - 0 1","c7b8","c5b5 b8c7 b5b7",1050,"mate2"],["5kn1/8/3p4/2p3p1/4P3/1p6/5q2/7K w - - 0 1","e4e5","b3b2 e5e6 b2b1q",1050,"mate2"],["5bk1/8/2P1P1P1/2q4p/8/2P1NQ2/1P1B1P2/4R1K1 b - - 0 1","f8h6","f3f7 g8h8 f7h7",1050,"mate2"],["6k1/p4pP1/1p6/P7/1K1q3n/2rP3P/R4P2/8 w - - 0 1","b4b5","d4d3 b5a4 d3c4",1050,"mate2"],["2k4r/R3Q3/1pp1p3/4q1B1/7P/6RN/6PK/8 b - - 0 1","e5g3","h2g3 b6b5 a7a8",1050,"mate2"],["rBb1kb1N/pp2p3/5n1p/4QPp1/N1Bn4/1P1P4/P5PP/R4RK1 b q - 0 1","g5g4","c4f7 e8d7 e5c7",1050,"mate2"],["2k5/2pn2p1/p7/3b1p1p/PP1P3P/3p1PP1/3br3/1RrK1R2 w - - 0 1","b1c1","d5b3 c1c2 b3c2",1050,"mate2"],["4R3/p2r2pk/npp5/7p/1P4nP/P6N/6P1/6K1 w - - 0 1","b4b5","d7d1 e8e1 d1e1",1050,"mate2"],["8/1q3kp1/8/5p2/P2r1KnQ/7P/P2p3P/2rR3R w - - 0 1","f4g5","b7e7 g5h5 g7g6",1050,"mate2"],["6Q1/5p1p/p5k1/4B3/8/nPPq2P1/P6P/2R1K2R b K - 0 1","g6h6","e5f4 h6h5 g8g5",1050,"mate2"],["rk6/4R2N/q2N2p1/1p1Q4/2p2p2/P1B5/1PR2P1P/3K1B2 b - - 0 1","a8a7","d5g8 a6c8 g8c8",1050,"mate2"],["3qk2r/rpp4p/p1nbP2Q/3p1p2/PP1P4/2P2P1N/3NB1PP/R3K2R b KQk - 0 1","a6a5","h6h5 e8f8 h5f7",1050,"mate2"],["r3kbr1/pp1np1pp/3pbp2/P7/3P1P2/1Nq4P/2P3P1/R1BQKB1R w KQq - 0 1","c1d2","c3g3 e1e2 e6c4",1050,"mate2"],["2r3k1/6pp/p7/8/1bbP2Q1/8/3B1P1P/1q2KRN1 w - - 0 1","g4d1","c8e8 g1e2 e8e2",1050,"mate2"],["2b3k1/1p3n1p/r5p1/p1p2p2/Pnpq1P1P/Q5K1/3pr1P1/R3N3 w - - 0 1","e1f3","d4f2 g3h3 f2g2",1050,"mate2"],["4kb2/1pp1pp2/2n3pr/r2p1n1p/3PqP1P/P7/1PPB1KP1/RN6 w - - 0 1","d2a5","e4e3 f2f1 f5g3",1050,"mate2"],["6r1/pppq4/3np2Q/P2p1p2/5P2/2N1k2K/1PP1B2P/3R1R2 b - - 0 1","g8g3","h2g3 d5d4 d1d3",1050,"mate2"],["r1b2kr1/npqpnNb1/3Np1p1/p6p/2PpPQ1P/1P6/P3BPP1/1RB2RK1 b - - 0 1","e6e5","f7e5 e7f5 e5g6",1050,"mate2"],["1rb3k1/1p3n1P/p3pB2/P4p1B/5P2/1p2P3/1K6/3R4 b - - 0 1","g8h7","h5f7 e6e5 d1h1",1050,"mate2"],["5k1r/rb1n2p1/p1pB2p1/P1p3N1/2P3P1/3P3P/2P5/1RK1R3 b - - 0 1","f8g8","e1e8 d7f8 e8f8",1050,"mate2"],["r6r/p1kP2bp/1pP2p1p/3Q4/PqNPP3/8/5PPP/1R3RK1 b - - 0 1","b4a4","d5d6 c7d8 c6c7",1050,"mate2"],["r1b4r/p1Q2p1p/p1k1pnp1/3p4/4PB2/5N2/PqP2PPP/RN2K2R b KQ - 0 1","c6b5","a2a4 b5b4 f4d6",1050,"mate2"],["2b5/1rP1pk2/2Q5/p3pP1p/4pb1p/7P/P5P1/3R2K1 b - - 0 1","e4e3","c6g6 f7f8 d1d8",1050,"mate2"],["r3k2r/1pp2p2/p1n4p/3p3P/P3n3/4P3/3NKqP1/R2Q1B1R w kq - 0 1","e2d3","c6b4 d3d4 f2f6",1050,"mate2"],["2kr3r/1pp1npbp/p7/4Pq2/1P2n3/P5pP/4B1K1/RNr3R1 w - - 0 1","g1c1","f5f2 g2h1 f2h2",1050,"mate2"],["r1bk3r/ppq2pp1/2p4p/P7/1PNNn3/2n1QPb1/2P3PP/R1B1KB1R w - - 0 1","h2g3","c7g3 e3f2 g3f2",1050,"mate2"],["1nq1k2r/rb2b3/p1p1N2P/1pN2p2/1P5p/P2PP2P/3P2P1/R1BQKBR1 b k - 0 1","e8f7","d1h5 f7g8 h5g6",1050,"mate2"],["r3r1k1/p1pbq1B1/1p2pN2/n2pp3/P1nP2Q1/2PB4/R4PPP/5RK1 b - - 0 1","e7f6","g7f6 g8f7 g4g7",1050,"mate2"],["2kr4/pp3p1p/5p2/2p1p3/2P5/1P1K2PP/PQ3P2/R1B1q1NR w - - 0 1","d3c2","e1e4 c2c3 e4d3",1050,"mate2"],["4kb2/1ppqpp2/1n1p1np1/7r/r2P3P/2P2b2/PQ1BKP1P/RN3B1R w - - 0 1","e2f3","d7g4 f3e3 g4e4",1050,"mate2"],["r1b1k1nr/2ppbppp/ppn1p3/8/2PP3N/5P1P/PP1NP1P1/R1BQKB1R w KQkq - 0 1","a1b1","e7h4 g2g3 h4g3",1050,"mate2"],["Q5k1/2q2p2/5Bp1/6P1/2B4P/8/4KP2/8 b - - 0 1","c7b8","a8b8 g8h7 b8h8",1050,"mate2"],["8/8/3p1pk1/2pP1p1p/2Pr2PQ/q6P/2RK1P2/8 w - - 0 1","d2e2","a3d3 e2e1 d3d1",1050,"mate2"],["8/1B6/7Q/5k2/p5p1/P3PPP1/7K/8 b - - 0 1","f5e5","f3f4 e5f5 e3e4",1050,"mate2"],["8/2R5/4p1k1/4B2p/pb3P2/7P/8/3B1K2 b - f3 0 1","a4a3","d1c2 g6h6 e5g7",1050,"mate2"],["1rnQ4/2p2p2/2pk4/p4R2/P7/1P2P3/2PP1P2/2K5 b - - 0 1","d6e6","f5f6 e6e5 d8d4",1050,"mate2"],["1r3kr1/5p2/p1bQ3p/Ppp3p1/1n2P3/1B5P/1bP3PN/5R1K b - - 0 1","f8g7","f1f7 g7h8 d6h6",1050,"mate2"],["4N2k/5pn1/7R/p2PR2p/PP5P/6P1/5PK1/3B4 b - - 0 1","h8g8","e8f6 g8f8 h6h8",1050,"mate2"],["7k/7p/4P1pP/p3Pp2/1b6/3QBN1P/5KP1/1R5R b - - 0 1","f5f4","d3d8 b4f8 d8f8",1050,"mate2"],["1r4k1/pb2R1n1/1q1p2pQ/p7/2p5/2BP2PP/1PP2RB1/3N2K1 b - - 0 1","b6f2","d1f2 a5a4 h6g7",1050,"mate2"],["7k/5p1p/p5r1/8/p7/7R/1P4rK/8 w - - 0 1","h2h1","g2g1 h1h2 g6g2",1050,"mate2"],["2b3k1/rp1pn2P/p2Bp3/2P3p1/4B1P1/1P6/P4R2/6K1 b - - 0 1","g8g7","d6e5 g7h6 h7h8q",1050,"mate2"],["8/2q3k1/5n2/5PP1/1p3K1p/1P6/3r4/8 w - - 0 1","f4e3","c7c3 e3f4 d2f2",1050,"mate2"],["4k3/7p/1bp3P1/4p3/Pr6/5PPP/RP1q2K1/4R3 w - - 0 1","g2h1","d2e1 h1h2 e1g1",1050,"mate2"],["r1bk4/1p3Q2/2p1N3/p1N4p/6nP/P7/1PP2PP1/2K5 b - - 0 1","c8e6","c5e6 d8c8 f7e8",1050,"mate2"],["2r4r/4Bp2/1pp1k3/p2N3p/4Q3/1P2PP2/P5PP/2R2BK1 b - - 0 1","e6d7","e4f5 d7e8 f5c8",1050,"mate2"],["1r1b4/1bpq1N2/2n2npk/1p5p/1P1p4/PB1P2NP/3Q1PP1/4R1K1 b - - 0 1","h6h7","d2h6 h7g8 h6h8",1050,"mate2"],["3r1k2/7p/7p/5p1P/p5b1/P2Bq3/NP4P1/1RK4R w - - 0 1","c1c2","e3d3 c2c1 d3d2",1050,"mate2"],["r7/ppq1k2r/2nN1Qp1/7p/P3P2P/1B6/1PP3P1/1K3R2 b - - 0 1","e7d7","f6e6 d7d8 e6e8",1050,"mate2"],["3r2k1/p3pp1p/b5p1/2n1P3/P7/5N2/1PPR3P/R1K2q1B w - - 0 1","f3e1","f1e1 d2d1 d8d1",1050,"mate2"],["1k6/5RP1/1pP4P/4b3/p7/4P1P1/5K2/8 b - - 0 1","e5g3","f2g3 a4a3 g7g8q",1050,"mate2"],["4k3/1r6/3n3P/4P3/8/q4P2/2K5/8 w - - 0 1","e5d6","b7b2 c2d1 a3a1",1050,"mate2"],["5q2/p1p3k1/2p5/P3p1p1/8/KP6/5r2/2Q5 w - - 0 1","a3a4","f2a2 c1a3 a2a3",1050,"mate2"],["2k4r/2p2p2/p3p3/1pbpP3/P3n1p1/1BPNP2q/1P1B1P2/3RRK2 w - - 0 1","f1e2","h3f3 e2f1 h8h1",1050,"mate2"],["r1k3nr/ppp2p2/q5p1/4N2p/1P4B1/P1NQP3/1B1P2PP/R3K2R b KQ - 0 1","h5g4","d3d7 c8b8 d7e8",1050,"mate2"],["2b1kr2/1p1p3p/4p3/4p3/1bP1P3/rp2NnqP/1R6/2RQ1B1K w - - 0 1","b2g2","g3h3 g2h2 h3h2",1050,"mate2"],["3k4/5p2/1p5p/5r1p/1P1p1P1P/P2q4/K5r1/RNR5 w - - 0 1","b1d2","g2d2 c1c2 d3c2",1050,"mate2"],["rnb4r/pppp1nk1/5NBp/1P3Q2/2Pp4/B7/P4PP1/R3K3 b Q - 0 1","f7g5","f6h5 g7g8 f5f8",1050,"mate2"],["r3r1k1/1pp2p1p/8/p2p2B1/bnq5/5N2/1P2PQPP/R1K2B1R w - - 0 1","c1d2","c4c2 d2e1 b4d3",1050,"mate2"],["5bkr/2pnp1p1/2q5/1p1p2Pp/3P4/r1P2PPB/P1Q1P1NR/3R2K1 b - - 0 1","a3c3","c2c3",1090,"colgada"],["8/5P2/k2N1P2/b6p/7P/5K2/8/3q2r1 w - - 0 1","f3e4","g1e1 e4f5 d1g4",1120,"mate2"],["r5k1/pp3ppp/4p3/1q1p4/1P6/3KPN2/P2N1PPP/b1r2B1R w - - 0 1","d2c4","b5c4 d3d2 c4c2",1120,"mate2"],["5r1k/p5pp/5p2/2qP4/P5P1/2nR3P/2P1r3/5K2 w - - 0 1","d3e3","c5e3 h3h4 e3f2",1120,"mate2"],["4r2r/3k1pp1/5P2/ppQ4p/3q3P/PPP5/4BB2/2KR1R2 b - - 0 1","e8e2","d1d4 d7e8 c5c8",1120,"mate2"],["4r3/p1p4k/Ppp2p1p/5P1P/5r2/8/1B6/5K2 w - - 0 1","f1g1","e8g8 g1h2 f4h4",1120,"mate2"],["R6Q/5pkp/3r4/6p1/1P4P1/8/5PP1/6K1 b - - 0 1","g7g6","a8g8 g6h6 h8g7",1120,"mate2"],["7k/7p/1p4p1/8/pP3qPP/P1N3R1/R5P1/1K3r2 w - - 0 1","c3d1","f1d1 b1c2 f4d2",1120,"mate2"],["1k4r1/1b6/1R4n1/1R6/P1p2P2/2P1B2p/1P3K1P/8 b - - 0 1","b8a8","b6b7 g6f4 b7a7",1120,"mate2"],["2b5/2p1k2r/p5p1/2P4p/2p1p2P/5b2/5P1K/7r w - - 0 1","h2g3","h7f7 c5c6 h1h3",1120,"mate2"],["5r2/1k1p1p2/R1pB4/1PP2p2/1P3P1p/8/4R2P/5K2 b - - 0 1","f8a8","a6b6 b7c8 e2e8",1120,"mate2"],["2r1qb1r/k3p1p1/2p1p3/1pQ1B2p/PP2BP1P/8/3P1RP1/1K6 b - - 0 1","a7a6","e5d4 e6e5 c5b6",1120,"mate2"],["7n/5pk1/5p1p/4r2q/2p2Q2/2Rp2P1/5P1K/8 w - - 0 1","h2g1","e5e1 g1g2 h5h1",1120,"mate2"],["8/1p3kR1/pPb5/P6p/7P/2Q2P2/q7/4K3 b - - 0 1","f7f8","c3f6 a2f7 f6f7",1120,"mate2"],["1r3k2/2p4p/2p1p1pQ/4p3/q3P3/3R1P2/6PK/8 b - - 0 1","f8g8","d3d7 c6c5 h6g7",1120,"mate2"],["3N4/1p4pp/pP1kp3/P2p2p1/8/R3nr1P/8/2r3K1 w - - 0 1","g1h2","c1c2 h2g1 f3f1",1120,"mate2"],["r1bq1b1r/pN2k3/4pnQ1/2B2p2/3Pp3/7P/PPP2PP1/R3KB1R b KQ - 0 1","d8d6","c5d6 e7d7 f1b5",1120,"mate2"],["1r2k3/5p2/2p4b/p1Rp1q2/1n1P4/2N1P3/PP2Kr2/R1BQ3n w - - 0 1","e2e1","f2f1 e1e2 f5f2",1120,"mate2"],["b5r1/p2Q4/1p2pk2/2p2pP1/P1P5/2P1P1R1/4B3/R5K1 b - - 0 1","f6e5","d7c7 e5e4 c7f4",1120,"mate2"],["2r1k3/pp1n2Q1/3B2p1/3p4/2q3P1/2P2P2/P7/2K1R3 b - - 0 1","c4e4","e1e4 d5e4 g7e7",1120,"mate2"],["8/8/p1p2nk1/P7/1p2b3/4r1pp/8/3R2K1 w - - 0 1","g1f1","h3h2 d1a1 h2h1q",1120,"mate2"],["6k1/1r1b3p/2p5/1p4Q1/p6B/P2P4/1PP2PPP/4R1K1 b - - 0 1","g8f8","e1e7 b5b4 g5g7",1120,"mate2"],["r2nR3/1b3pk1/p2Q2p1/3P4/5PB1/P7/1KP3P1/8 b - - 0 1","f7f6","d6f8 g7h7 f8h8",1120,"mate2"],["2r4k/5pp1/4p2p/p3P2P/Pp3P2/1q4P1/2b2Q2/K6R w - - 0 1","f2c2","c8c2 g3g4 b3b2",1120,"mate2"],["5k2/8/6R1/7p/7P/1P6/8/2K1Q3 b - - 0 1","f8f7","e1e6 f7f8 g6g8",1120,"mate2"],["3r1k2/1p4p1/p7/Pp1N1QP1/2rp4/N7/5K1P/R5R1 b - - 0 1","f8g8","d5e7 g8h8 f5h3",1120,"mate2"],["8/1R2N3/5p2/4P2k/2p5/2Pn3r/3PK3/2r5 w - - 0 1","b7b1","c1b1 e5e6 b1e1",1120,"mate2"],["4k2r/1Np2p2/p3b3/r3P3/4nP2/2p1n3/K3P3/4R3 w - - 0 1","a2b1","e4d2 b1c1 a5a1",1120,"mate2"],["r1b1k2r/pp2pp1p/6p1/1P1p4/Qn3q1P/N7/P5P1/bB3K1R w kq - 0 1","f1e2","c8g4 e2e1 a1c3",1120,"mate2"],["1rb1k3/8/p2Q4/1P1pp1B1/3P4/P6r/1P2B3/1KR2R2 b - - 0 1","c8f5","f1f5 e5e4 d6e7",1120,"mate2"],["4k3/6Rp/2pB4/r6p/5R2/8/PKP5/8 b - - 0 1","a5f5","f4f5 h5h4 f5f8",1120,"mate2"],["1k3br1/1p4p1/2p4p/N3p2P/4p3/8/4qP2/1Kr5 w - - 0 1","b1c1","f8a3 c1b1 e2b2",1120,"mate2"],["7k/8/5p2/3N3P/4P3/p2p4/6R1/K7 b - - 0 1","a3a2","d5f6 d3d2 g2g8",1120,"mate2"],["r5kr/4n1pp/5p2/8/P4P2/1Q1pR3/1B1P1NPP/4R1K1 b - - 0 1","g8f8","e3e7 f6f5 b3f7",1120,"mate2"],["8/p2r3k/R4p2/p1p2P1p/P1P2P1P/7K/2r5/8 w - - 0 1","a6d6","d7d6 h3g3 d6d3",1120,"mate2"],["3r2k1/6pp/5p2/P3p3/1P1q4/4b2P/3r2P1/R3QK1R w - - 0 1","e1d2","d4d2 g2g3 d2f2",1120,"mate2"],["r1k2b1r/n1p1qpp1/Qp5p/3RP3/1P5P/P4B1R/1B3PP1/5K2 b - - 0 1","c8b8","d5d8 a7c8 a6a8",1120,"mate2"],["1R6/5kr1/R7/4pp1p/2B4p/1pK1P3/1P3P2/8 b - - 0 1","f7e7","b8b7 e7f8 a6a8",1120,"mate2"],["R7/2k2pr1/2Bb4/1NpP4/2p2Bb1/P5P1/1P6/R5K1 b - - 0 1","c7b6","b5d6 c4c3 d6c4",1120,"mate2"],["1k6/6q1/5p2/pR1Q4/4B3/P5p1/K1P4P/8 b - - 0 1","b8c8","e4f5 g7d7 d5d7",1120,"mate2"],["1b1n2k1/6p1/5p1p/3p1Q1P/1PpP2P1/r1K1R2N/4NP2/3q4 w - - 0 1","c3b2","d1a1 b2c2 a3a2",1120,"mate2"],["5rk1/R5R1/4prp1/3p4/1n3p2/5N2/4PPB1/5K2 b - - 0 1","g8h8","g7h7 h8g8 a7g7",1120,"mate2"],["kb3Q2/8/pp1n4/3PB2P/P7/1P2P3/6NR/R1K5 b - - 0 1","d6c8","f8c8 a6a5 c8b8",1120,"mate2"],["6k1/1pp2p1p/p5pb/8/1n2r1B1/P4P2/q6P/4K1R1 w - - 0 1","f3e4","b4d3 e1d1 a2d2",1120,"mate2"],["5k2/5p2/7p/4n2P/1P3RP1/6PK/3r4/6b1 w - - 0 1","f4f2","d2f2 b4b5 f2h2",1120,"mate2"],["2R5/8/6k1/8/P6p/8/7P/4R2K b - - 0 1","g6h5","e1g1 h4h3 c8h8",1120,"mate2"],["5rk1/p1b5/2p3p1/K2p3p/1P6/2P1P3/P1bq4/R7 w - - 0 1","a5a6","d2e3 a2a3 e3b6",1120,"mate2"],["8/8/2B4Q/4k3/p5p1/P3P1P1/5P1K/8 b - - 0 1","e5f5","c6d5 f5e5 h6e6",1120,"mate2"],["4k3/6R1/3bp2P/3p3N/2r1b1P1/4P3/p5K1/5R2 w - - 0 1","g2f2","c4c2 f2e1 a2a1q",1120,"mate2"],["3B1b1q/5Qpp/kp1p4/p1pBp3/P1P5/1P4PP/5N2/6K1 b - - 0 1","f8e7","f7e7 e5e4 e7b7",1120,"mate2"],["8/7k/4p2b/3P2pp/P6P/RPB5/K1P1qr2/6r1 w - - 0 1","c3d2","e2d2 a2b2 d2c2",1120,"mate2"],["8/4rkpR/5p2/5P2/2p1bnP1/3n2B1/7K/5r2 w - - 0 1","g3h4","f1h1 h2g3 f4e2",1120,"mate2"],["5k1r/2N2qpp/B1pQ4/6B1/8/8/PrP2PPP/R3K2R b KQ - 0 1","f8g8","d6d8 f7e8 d8e8",1120,"mate2"],["r4b2/pp1q4/8/k1n3N1/PPQ2B2/2P5/5PPP/R4RK1 b - b3 0 1","a5b6","a4a5 b6c6 b4b5",1120,"mate2"],["8/kpQ5/4N3/r1p2p1p/2P2P2/1P2P3/3PNK1P/8 b - - 0 1","a5a2","e6c5 h5h4 c7b7",1120,"mate2"],["2k5/7p/pp6/8/P2n4/5p2/KR2r1rP/8 w - - 0 1","h2h3","e2b2 a2a1 d4b3",1120,"mate2"],["2B5/p2p2Q1/1pnkp3/8/P3P2P/5P2/2P1K1p1/3R4 b - - 0 1","d6c7","g7d7 c7b8 d7b7",1120,"mate2"],["8/6p1/4p2p/4P2P/1Pk1P3/4n3/2r5/4K3 w - - 0 1","b4b5","c4d3 b5b6 c2e2",1120,"mate2"],["8/6pk/p4b2/p4p2/8/P2K1qP1/7P/3R4 w - - 0 1","d3c2","f3c3 c2b1 c3b2",1120,"mate2"],["8/6pk/p4b2/8/p5p1/P1q5/7P/1K1R4 w - - 0 1","d1d2","c3d2 h2h3 d2b2",1120,"mate2"],["1r6/p4ppp/3P1k2/1B6/P1nq4/2K1bp1P/7P/1R5R w - - 0 1","c3b3","d4d3 b3a2 d3a3",1120,"mate2"],["8/1B2q3/p6p/P6P/1R4P1/K1k5/8/8 w - - 0 1","a3a2","e7b4 g4g5 b4b2",1120,"mate2"],["5bk1/5pp1/4p2p/3p3P/3P1Pn1/2P1P3/p5P1/1qQ2bK1 w - - 0 1","c1f1","a2a1q g2g3 b1f1",1120,"mate2"],["2kr4/1p3p1p/p2ppb2/1N2P2P/2P2P2/P3q1r1/K5P1/1R2QB1R b - - 0 1","a6b5","e1e3 g3e3 e5f6",1150,"material"],["4r3/2k5/P7/8/4n3/3K4/1R6/6B1 b - - 0 1","c7c6","a6a7 e4c5 g1c5",1150,"material"],["7r/8/3pk2B/p2bbp2/R1p4P/5r2/1PP3P1/3KR3 w - - 0 1","g2f3","d5f3 d1c1 h8h6",1150,"material"],["6bk/1p1n2pp/pP6/P5q1/1B6/2r2P2/2B1Q2P/3R3K b - - 0 1","c3c8","d1d7 c8c2 e2c2",1150,"material"],["r1bqkb1r/1p1n1ppp/4pn2/pPPp4/3Q4/B1N1PN2/P1P2PPP/3RKB1R b Kkq - 0 1","d7c5","a3c5 f8c5 d4c5",1150,"material"],["r1bqk2r/ppp3pp/2nbPn2/3p2N1/3P4/2N5/PPP1BPPP/R1BQK2R b KQkq - 0 1","h7h6","g5f7 d8e7 f7h8",1150,"horquilla"],["4r3/4n3/1p3k2/2pbN2p/P1P1Pp2/8/2B2PP1/3R1K2 b - - 0 1","d5e4","e5d7 f6g5 c2e4",1150,"material"],["4k2r/1pp1qppp/2n4n/3rpb2/P2pP3/N2P1N2/2PQ1PPP/R3KB1R b KQk e3 0 1","d5a5","a3c4 a5c5 e4f5",1150,"material"],["1rb2rk1/1p3p2/p2b2p1/2q3Np/Pn2PPnP/3pN2B/1P6/R1B2QKR w - - 0 1","g1g2","g4e3 c1e3 c5e3",1150,"horquilla","c5e3"],["1nr3k1/1p1r1pb1/1n2p1p1/p1p4p/P2PN2P/2P1P1P1/1P2BP2/R1BR2K1 b - - 0 1","g7f8","e4f6 g8g7 f6d7",1150,"horquilla","c1d2"],["2r4r/pb1pkpp1/1p2pn2/4q2p/PQP5/2P1N3/3PBPPP/RR4K1 b - - 0 1","c8c5","d2d4 e5f4 d4c5",1150,"horquilla"],["r3kbnr/pp4p1/1qp3Pp/3pNb2/8/2N5/PPP1PP1P/R2QKB1R w KQkq - 0 1","e5f7","b6b2 c3d5 c6d5",1150,"material"],["4k3/5p2/2bbp1rp/4q3/4P3/3P3P/PPB2PP1/R1BR1K2 w - - 0 1","f2f3","e5h2 c1g5 g6g5",1150,"material"],["r3kb1r/pp3ppp/n1p1b3/4PP2/1n2P2P/2N5/PP4P1/R1BK1BNR b kq - 0 1","e8c8","c1d2 e6b3 a2b3",1150,"material"],["8/4ppbk/2N5/1P6/2n2Pp1/2P4p/r3N2P/1R3K2 w - - 0 1","b5b6","c4d2 f1f2 d2b1",1150,"horquilla"],["rnb1kb1r/pp3ppp/1qp2n2/3PB3/4p3/1P3NP1/P2PPP1P/RN1QKB1R w KQkq - 0 1","e5d4","c6c5 d4b2 e4f3",1150,"material"],["r1b1k2r/1ppnqp2/p7/3p2pp/P2P4/R1nNBP2/2P3PP/2Q1KB1R b Kkq - 0 1","c7c5","e1f2 c3e4 f3e4",1150,"material"],["r1bqkb1r/p1p1npp1/1pnp4/4p1Pp/1PPP3P/N1N1P3/PB3PB1/R2QK2R b KQkq - 0 1","a7a5","b4b5 c6b4 g2a8",1150,"material"],["r1bqk2r/pppp1ppp/2n2n2/6P1/1bPP4/4p3/PP1BPP1P/RN1QKBNR w KQkq - 0 1","g5f6","d8f6 g1f3 e3d2",1150,"material"],["8/r3k3/2qpp2p/4p3/1p2Pb2/1K2NQ1R/1P3P2/8 w - - 0 1","f3h1","c6a4 b3c4 f4e3",1150,"material","f4e3"],["rnbqk1nr/pp4pp/8/2bp1p2/P2Np3/7P/2PPPPP1/RNBQKB1R w KQkq - 0 1","c1b2","d8b6 e2e3 b6b2",1150,"material"],["7Q/1r1k1p2/1p1q2rp/p7/R1P3P1/1B1bR2P/1K6/8 b - - 0 1","d6h2","b2c3 b7b8 e3d3",1150,"material"],["r2qkb1r/1pp1n1p1/p6p/2Pn3P/2B1N1b1/P1N5/3Q2P1/1R3RK1 b kq - 0 1","d5f6","d2e3 d8d7 f1f6",1150,"material"],["r5kr/1b1p1pbp/1p1P1n2/4N2q/2P1P1Pp/2B1QP2/P7/RN4KR b - g3 0 1","h5h6","g4g5 h6h5 g5f6",1150,"horquilla"],["1k2Q3/5p2/1p2p3/2p5/8/P1P5/1P3Pq1/2KR3r b - - 0 1","b8c7","e8f7 c7b8 f7e6",1150,"material"],["3r2k1/8/2R2p1p/1R1p4/3P1r2/1N6/4n1K1/8 w - - 0 1","b5b4","g8h8 b4b8 d8b8",1150,"material"],["3r3r/p1p3kp/1pn2p2/2p1pP2/5n1R/P4N2/1P3PP1/3RKB2 w - - 0 1","f1b5","f4g2 e1e2 g2h4",1150,"horquilla"],["r1qr1b1k/1pp2bpp/p4p2/P2Pp3/Nn2P3/N1Q4P/1P2BPP1/R1R3K1 b - - 0 1","b7b5","a5b6 b4d5 e4d5",1150,"material"],["4kb2/1pp2q2/p1n1b3/3rN1Q1/4p2R/2B5/PPP2PP1/R3K3 b - - 0 1","e4e3","e5f7 d5g5 f7g5",1150,"material"],["3k4/1pp2p1p/2nnr3/r7/P2p4/2bN1KP1/PBB1RP1P/R7 w - - 0 1","c2b3","a5f5 d3f4 e6e2",1150,"material"],["rnbqkb1r/p1p1pppp/1p1p4/3P4/P3P1n1/2N5/1PP2PPP/R1BQKBNR b KQkq - 0 1","g7g6","f1b5 c8d7 d1g4",1150,"material"],["8/5pk1/7p/6p1/8/4K2P/5PQ1/4q3 w - - 0 1","e3f3","f7f5 g2g1 e1g1",1150,"material"],["rn2kbnr/ppp2p1p/8/1P2p1p1/2Pq2b1/2N5/P2P1PPP/R1BQKBNR w KQkq - 0 1","f1e2","f8c5 g1h3 g4h3",1150,"material"],["4k3/p3p2p/1rpn1r1p/p2p1b1P/3P1R2/2P2P2/4PK2/Q4B2 b - - 0 1","d6c4","e2e4 f5h3 f4f6",1150,"material"],["5k2/2R2p1R/pr1pb3/2r5/5N2/1Pb1P1PB/5P2/4K3 w - - 0 1","e1f1","e6h3 h7h3 c5c7",1150,"material"],["3r1r2/4R2p/kq6/1pnp3Q/p7/6B1/PP4PP/K2R4 b - - 0 1","f8f6","g3c7 b6c6 c7d8",1150,"horquilla"],["r3k1nr/pbpp1ppp/1pn4q/4p3/3PPP2/2NQK3/PPP3PP/R4BNR w kq - 0 1","g1h3","e5d4 e3d2 d4c3",1150,"horquilla"],["2r1r2k/2p3q1/1p1n4/pP1P1n2/P3N1pP/3Q4/4R1P1/3RB1K1 b - - 0 1","g7d4","d3d4 f5d4 d1d4",1150,"material"],["2b2rk1/1ppp1pp1/2n1q2p/rN5P/p2NP1P1/8/PP1b1P2/1R1QKB1R w K - 0 1","d1d2","e6e4 d2e3 e4b1",1150,"horquilla"],["2r5/1p3p2/4k3/p2pPppr/Pn1P4/1Pp4P/2P2RPN/5RK1 b - - 0 1","h5h4","h2f3 c8g8 f3h4",1150,"material"],["r2q1knr/ppb3p1/5pQ1/3pn2B/1P6/P3B2P/2P2PP1/2KR2NR w - - 0 1","g6f5","g8e7 f5e6 h8h5",1150,"material"],["r1bkr3/1p3pb1/2nppqpn/p7/2P1PN1p/P1N1QBPP/1P3P2/RKB3R1 b - - 0 1","e6e5","f4d5 c6d4 d5f6",1150,"material"],["rn2k1r1/p4ppp/2p1b3/4P1q1/1Np1P3/1P6/P1P3PP/R2QK1NR w KQq - 0 1","g1e2","a7a5 b4d5 c6d5",1150,"material"],["rnbqkb1r/pppp1p2/4p3/7p/P5np/1P1PP3/2P1BPP1/RNBQK1NR w KQkq - 0 1","e1d2","g4f2 d1f1 f2h1",1150,"horquilla"],["r1b2k1r/1p1p2pp/p1qNpp2/4P1N1/5Q1P/8/Pp2BbPK/5R2 b - - 0 1","c6b6","e5f6 b6d4 f6g7",1150,"material"],["rnbqkb1r/pp2ppp1/5n2/2PpP2p/8/8/PPP2PPP/RNBQKBNR b KQkq - 0 1","c8g4","f2f3 g4e6 e5f6",1150,"material"],["rr4k1/2q2p2/p1bppbp1/P1p3Bn/4P3/7P/1PPQBPP1/R2NR1K1 b - - 0 1","c6e4","e2h5 f6g5 d2g5",1150,"material"],["3rk3/pp1qppb1/8/2pn2n1/P5P1/1P2P1P1/1BQ1KPB1/1N5R w - - 0 1","h1h4","g7b2 g2d5 d7d5",1150,"material"],["3b4/3P4/8/P3p3/1P2P1k1/1R1R4/2q5/6K1 w - - 0 1","a5a6","d8b6 d3d4 b6d4",1150,"material"],["3r2k1/5pbp/2N3p1/5b2/1B1Pp2P/r7/P4PP1/4KB1R b K - 0 1","d8c8","c6e7 g8h8 b4a3",1150,"horquilla"],["8/3Pk3/2B1p3/r4p2/2PK1P2/8/6R1/1r6 b - - 0 1","b1f1","g2g7 e7f6 d7d8q",1150,"material"],["r1b1k2r/1p4b1/1p3n2/2ppp2p/2Pn4/3P1P2/PP4PP/RNB1KBNR w kq - 0 1","g1e2","d4c2 e1d1 c2a1",1150,"horquilla"],["5br1/1r3k2/p1q2n1p/1pP2n2/1P1p1P2/P6P/2PQN1P1/1RB3KR w - - 0 1","g2g4","f6g4 e2g3 f5g3",1150,"material"],["rn2k2N/pp4p1/3b4/2p2b1p/2Bpn3/P6P/1PP2PP1/R1BK3R w q - 0 1","f2f3","e4f2 d1e2 f2h1",1150,"horquilla"],["6k1/5p2/1rR1pn1p/6p1/1q1N4/1P2P2P/5PP1/Q5K1 b - - 0 1","g8h7","d4c2 b4e4 c6b6",1150,"material"],["rn1qk2r/pbpp1pp1/1p1bpn1p/8/2PPP3/3B1N2/PP1N1PPP/R1BQK2R b KQkq - 0 1","b8a6","e4e5 d6e7 e5f6",1150,"horquilla"],["1rq1kbr1/2p1ppp1/2p1bn2/p5Bp/3PP2P/2NN1Q2/PPP3P1/R4RK1 b - - 0 1","f6g4","d4d5 f7f6 d5e6",1150,"material"],["8/1k6/pP6/2p1p3/2PpPprq/1P1P1K2/8/1Q4R1 w - - 0 1","b1e1","h4h3 e1g3 g4g3",1150,"material"],["r3k2r/1pp2ppp/p1nb4/8/3Pp3/PP2Q3/1BP1BPqP/2KR3R b kq - 0 1","c6e7","d1g1 e7d5 g1g2",1150,"material"],["r1bqk1nr/p1pp1pb1/1p6/6pp/P2nP3/3N4/1PPPQPPP/RNB1KB1R w KQkq - 0 1","e2e3","d4c2 e1d1 c2e3",1150,"horquilla"],["5k2/8/B5R1/P3rp2/3N1b2/3K3p/8/8 b - - 0 1","e5a5","d4e6 f8e7 e6f4",1150,"horquilla"],["2k1r3/1q6/pBp2R2/3p2pp/4p1b1/1PQ1P3/P6P/1K6 b - - 0 1","g4e6","f6e6",1160,"colgada"],["2bk1br1/p1N2ppp/1p1P1n2/1B2Bq2/3Q4/8/PPP2PPP/3RR1K1 b - - 0 1","f5g6","e5f6 g7f6 e1e8",1190,"mate2"],["8/5k2/p7/P3Q1P1/3B3P/1P1K4/8/8 b - - 0 1","f7g6","e5e8 g6f5 e8e4",1190,"mate2"],["8/4k3/3R1P2/1P2P2p/1P2B2P/1K6/8/r7 b - - 0 1","e7e8","e4g6 e8f8 d6d8",1190,"mate2"],["5rk1/pp3p1p/nbp5/4r3/5P2/P5PP/qPPP1K2/1RB4R w - - 0 1","f2g2","a2d5 g2f1 d5h1",1190,"mate2"],["6rr/3k2p1/2p1p2p/ppNn3P/3P1B2/P6Q/1PP3P1/1K2RR2 b - - 0 1","d7c8","h3e6 c8d8 e6d7",1190,"mate2"],["8/4k1R1/1Pp5/p7/P6p/4P3/1BP3Pn/2K5 b - - 0 1","e7e8","b6b7 h4h3 b7b8q",1190,"mate2"],["r1k5/1p2bpp1/pPPp1n2/3Pp3/2Q1P3/6P1/5PK1/2R5 b - - 0 1","c8b8","c6b7 a6a5 c4c7",1190,"mate2"],["8/1p4pk/7p/3P4/1P1Pb2P/8/p5q1/3R1K2 w - - 0 1","f1e1","e4f3 b4b5 g2e2",1190,"mate2"],["1b1n2k1/3q2p1/2n2p1p/3p1Q1P/1PpP2P1/2P1R2N/4NP2/r2K4 w - - 0 1","d1c2","c6d4 c2b2 d4f5",1220,"horquilla"],["3k3r/R4R2/8/pp1pP1r1/Pn1P2P1/1Pp3K1/2P5/8 b - - 0 1","d8e8","f7c7 b4c6 c7c6",1220,"material"],["5R2/4k3/2p5/pp4np/8/1P1B2pK/P4P2/8 w - - 0 1","h3h4","g3g2 f8g8 g2g1q",1230,"final"],["3k3r/rp3Q2/3b1p2/P1p2P2/3pR1b1/3P2N1/6pP/4R1K1 b - - 0 1","c5c4","e4e8 h8e8 e1e8",1250,"mate2 sacrificio"],["4r1k1/1bq3pp/8/bP2r3/Q4PP1/8/PP1N3P/R1B1KR2 w Q - 0 1","f4e5","c7e5 a4e4 e5e4",1250,"clavada"],["r3qbkr/1p2p3/1nppb1Pp/5N2/3P2B1/p1NQB3/PPP2P2/2KR3R b - - 0 1","e8g6","f5e7 g8f7 d3g6",1250,"horquilla descubierta"],["rnbqkb1r/p2p2pp/1pp1P3/5p2/3Qn3/4KN2/PPP2PPP/RNB2B1R w kq - 0 1","b1d2","f8c5 e3e2 c5d4",1250,"clavada"],["4k1nr/4bp2/bppqn1p1/1r2N3/3PP3/p2P2N1/PP1Q1PBP/R1B1K2R w KQk - 0 1","b2a3","d6d4 e5c6 d4a1",1250,"clavada"],["2k3rb/p2q1b2/1p1n4/2pp1p1p/3p3N/PP2PPP1/1K1B3P/1N1RQ1R1 w - - 0 1","e1e2","d4d3 d2c3 d3e2",1250,"descubierta"],["5r2/P3b1pk/8/4p3/1p5P/2prNqP1/3P2R1/3RK3 w - - 0 1","a7a8r","d3e3 d2e3 f3f1",1250,"mate2 sacrificio"],["r1bqk2r/pp2n1pp/2np4/1BpNbpB1/4p3/6N1/PPP2PPP/R2Q1RK1 b kq - 0 1","e8f7","b5c6 b7c6 d5e7",1250,"clavada"],["r3kbnr/ppqnpppp/2p1b3/P2pN3/3P1B1P/2N5/1PP1PPP1/R2QKB1R b KQkq - 0 1","g8h6","e5g6 c7c8 g6h8",1250,"horquilla descubierta"],["r7/2p1kp2/1p1p2pb/4p3/P1PnP2q/P2PKP2/2Q4P/5R1R w - - 0 1","f3f4","h6f4 f1f4 h4f4",1250,"mate2 sacrificio"],["4kb1r/ppp4p/2n1b3/6p1/5P2/4B3/Ppqr3P/1R2K2R w - - 0 1","h2h3","c2c1 b1c1 b2c1q",1250,"mate2 sacrificio"],["rn1q1b1r/pb1pkp1p/4pPp1/1pp5/1PP5/P2P3N/5PPP/RNBQKB1R b KQ - 0 1","e7f6","c1g5 f6g7 g5d8",1250,"enfilada"],["r1bqk2r/p3bppp/2p1pn2/1p6/2pP1Q1P/8/NP2PPP1/R1B1KBNR w KQkq b6 0 1","h1h2","e7d6 f4f3 d6h2",1250,"enfilada"],["rnb1k2r/pp1p1pp1/3b1q2/2p1pN1p/2P5/3BP2Q/PP1P1PPP/RNB1K2R b KQkq - 0 1","f6e6","f5g7 e8d8 g7e6",1250,"horquilla descubierta"],["k3r3/rpRN4/pP1pBp1b/P4Np1/8/4B2p/2R4K/8 b - - 0 1","g5g4","c7c8 e8c8 c2c8",1250,"mate2 sacrificio"],["rn1k2r1/p1p1b1pp/1pb2p2/1P3p2/4NP2/P2P1B2/1BP3PP/2KR2R1 b - - 0 1","f5e4","d3e4 d8c8 b5c6",1250,"descubierta"],["1k3b1r/1p2r1p1/4p3/p4qQ1/P2PpP2/1P2B3/7P/1R3K1R w - - 0 1","b1d1","f5h3 g5g2 h3e3",1250,"horquilla clavada"],["2r3k1/7p/8/p1p1Rp2/P2p2q1/2P5/6PK/5b2 w - - 0 1","g2g3","g4h3 h2g1 h3g2",1260,"mate2"],["4k3/1pr5/p3B1N1/P3pQ2/4P3/1P4P1/3p1PK1/n7 b - - 0 1","c7f7","f5f7 e8d8 f7d7",1260,"mate2"],["1rb1rN2/1p3Bpk/1qn2n1p/p1b1p3/8/PPB1P2P/2Q2PP1/3R1RK1 b - - 0 1","h7h8","c2h7 f6h7 f8g6",1320,"mate2 sacrificio"],["3b4/r1p4p/ppN1k3/P3Qp2/1BP5/4P2P/1P6/RN2K1R1 b Q - 0 1","e6d7","e5f5 d7c6 f5d5",1320,"mate2 sacrificio"],["3r1k1r/1p2bp2/p1p3p1/7p/1PP1b3/B1PnN3/P4p2/R2Q1K1q w - - 0 1","f1e2","d3f4 e2f2 e7h4",1320,"mate2 sacrificio"],["r1bq1rk1/1p2bppp/p3p3/1N1pn3/3NnK2/P7/1PP1BPPP/R1B2QR1 w - - 0 1","d4b3","e7g5 f4e5 d8f6",1320,"mate2 sacrificio"],["r1b1k2r/1pp2pp1/2n1pn1p/p7/2Pq4/P3Kp1P/3B1PPQ/5BR1 w kq - 0 1","e3f3","d4e4 f3g3 f6h5",1330,"mate2"],["r3k3/1b1n1pQB/p2ppn2/P2p2N1/3P3P/1P6/RP3PP1/5KR1 b - - 0 1","f6h7","g7f7 e8d8 g5e6 d8c8 f7e8",1350,"mate3"],["r1bk4/bpp4p/p2p4/4n2B/4P1p1/1PPp2PP/P2r4/RN4K1 w - - 0 1","g1h1","d2d1 h1h2 e5f3 h2g2 d1g1",1350,"mate3"],["k1r5/p4p2/1R4r1/3B3p/P5p1/3R2P1/P4P1P/6K1 b - - 0 1","c8c6","d5c6 g6c6 d3d8 c6c8 d8c8",1350,"mate3"],["r2qk1nr/1p3ppp/4p3/1bnpP3/1b6/1P3N1P/2Q2PP1/5KNR w kq - 0 1","g1e2","a8a1 c2d1 a1d1 f3e1 d1e1",1350,"mate3"],["r3k1r1/2p1qp2/p2p3p/2p1p3/1PN1PnbP/P2PQN2/2P2P2/R1B4K w q - 0 1","b4c5","g4f3 e3f3 e7h4 f3h3 h4h3",1350,"mate3"],["r2qr2k/1pp5/2np1n1p/p1b3B1/4Pp2/2N2N1P/PP4P1/R2Q1R1K b - - 0 1","d8e7","c3d5 h6g5 d5e7",1350,"horquilla sacrificio"],["1r2r1k1/p1p2ppp/2pb3q/8/1PBP2b1/P1N1P3/2P3PP/R1Q3KR w - - 0 1","e3e4","d6f4 c1f4 h6f4",1350,"sacrificio"],["r3kb1r/pp3ppp/8/2ppP3/3Kn3/4P1Pb/PPP3qP/RNBQ3R w kq c6 0 1","d4d3","c5c4 d3d4 f8c5 d4d5 h3e6",1350,"mate3"],["4R3/2P1kpp1/p7/7p/5PP1/8/P2B3P/3b2K1 b - - 0 1","e7e8","c7c8q e8e7 d2b4 e7f6 c8a6",1350,"mate3"],["2bqk1r1/r1p1bp2/p2p4/3B1p1Q/2Pp1B2/7P/PP3PP1/RN2R1K1 b - - 0 1","g8g6","d5c6 c8d7 h5h8 g6g8 h8g8",1350,"mate3"],["1r2k2r/p1Bb1ppp/1pn5/3Q4/2NP4/2P5/PP2q1PP/R4RK1 b - - 0 1","h8f8","c4d6 e8e7 f1f7 f8f7 d5f7",1350,"mate3"],["5R2/1p4pk/2b2p1p/p1P5/P1P1p3/4BqP1/8/6K1 w - - 0 1","e3c1","e4e3 f8h8 h7h8 g3g4 f3g2",1350,"mate3"],["r1b2bnr/pppp3p/3k4/3P1qp1/4R3/2P1Bp2/PPB2P1P/R2QK3 b Q - 0 1","f5f7","d1d4 f7d5 d4h8",1350,"sacrificio","e3c5"],["4n3/1p4k1/p1q5/b1p1pbN1/3pP3/1P1P4/2PKQPP1/r7 w - - 0 1","b3b4","a5b4 c2c3 b4c3 d2c2 c6a4",1350,"mate3"],["B5r1/p1p2nk1/Pp2p3/5p2/3q1PP1/8/1P1NQbKr/R1B2R2 w - - 0 1","g2h2","d4f4 h2g2 f4g3 g2h1 g8h8",1350,"mate3"],["8/1p3pk1/p5p1/P3n3/1P6/2P1b2p/K1Q1R3/3r1q2 w - - 0 1","e2e3","d1a1 a2b3 f1c4 b3b2 c4a2",1350,"mate3"],["r1b1k3/1pp2p2/p3ppq1/P1N3P1/3P4/2P3Q1/KP3P1r/6R1 b q - 0 1","g6h5","g5f6 h5c5 d4c5",1350,"sacrificio"],["6kr/2r2p2/bp2p1pb/1q6/p2P2N1/P4Q2/5PP1/1R3K1R w - - 0 1","f1g1","b5b1 f3d1 b1d1 g1h2 h6f4",1350,"mate3"],["5K1k/8/1n6/6N1/p5P1/4PB2/5r2/8 b - - 0 1","b6c8","g5f7 h8h7 f3e4 f2f5 e4f5",1350,"mate3"],["5r2/p4rk1/P1b3p1/2p5/2P1p2p/6qP/1PRN2P1/4nBKR w - - 0 1","h1h2","g3e3 g1h1 f7f1 d2f1 f8f1",1350,"mate3","g3f2"],["3rk1r1/2p1p3/1p6/pP4qp/P3p3/8/4Q1PK/8 w - - 0 1","e2e4","g5g3 h2g1 d8d1 e4e1 d1e1",1350,"mate3"],["2k4r/2n1pp2/1p5p/2b1p3/p1P3P1/8/3r3P/1qBQ3K w - - 0 1","d1d2","b1e4 d2g2 e4e1 g2f1 e1f1",1350,"mate3"],["r1bkr3/1ppp2p1/p4B1p/3QR3/3N2P1/2P4P/P4P2/R2K4 b - - 0 1","g7f6","e5e8 d8e8 d5g8 e8e7 d4f5",1350,"mate3"],["1k6/p1p1qpp1/1p2p2r/8/Q2Pb2P/P1P3R1/1BP2r2/1K4R1 w - - 0 1","b2c1","e4c2 a4c2 f2c2",1350,"horquilla sacrificio","h6h8 h6h5"],["r1b1k1nr/pp1q1pb1/3P4/3Pn3/4P3/4B1Np/PPQ2PB1/R3K2R w KQkq - 0 1","e1c1","h3g2 h1h8 g7h8",1350,"sacrificio"],["rnbq1b2/2ppk3/pn2p1Qp/1p1PP3/2P2P2/1P6/P4BPP/R3K1NR b KQ - 0 1","f8g7","g6g7 e7e8 g7g8 e8e7 f2h4",1350,"mate3"],["1r3r2/1b3pkp/p4n2/Pp6/3B4/4P1P1/4Bq1P/RNR4K w - - 0 1","c1c6","b7c6 e3e4 c6e4 e2f3 e4f3",1350,"mate3"],["3k3r/2Qr1n1p/8/3N1Pp1/8/8/PPP2PPP/3RR1K1 b - - 0 1","d7c7","d5b6 f7d6 d1d6 c7d7 d6d7",1350,"mate3"],["rnbq1k1r/pp1p1p2/8/2BP1N1p/6n1/P1N5/1PPQ1PP1/R3KBb1 b Q - 0 1","f8g8","f5e7 d8e7 c5e7",1350,"horquilla sacrificio"],["r3k1nr/p1p2ppp/2p5/2b1p1B1/2Q3bP/1N1P2P1/Pq2PP2/R3K1NR b KQkq - 0 1","g4e6","c4c5 b2a1 b3a1",1350,"sacrificio"],["rn4k1/1b2rpq1/p2p2p1/3P4/4RPB1/P1Q3N1/1KP3P1/7R b - - 0 1","e7e4","g3e4 g7c3 b2c3",1350,"sacrificio"],["5b1r/2Q3p1/4p2p/1p2N3/1Pk5/7P/4nPP1/3R3K b - - 0 1","c4b3","d1b1 b3a2 c7c2 a2a3 c2b3",1350,"mate3"],["r1b2br1/pp2kpp1/3p1n2/q1pPp2p/P1N1P2P/5N2/RPP2PP1/1QK2B1R b - - 0 1","a5b4","c2c3 b4c4 f1c4",1350,"sacrificio","b1a1"],["8/4qp2/2p1p1k1/5p1p/p6N/r6P/6P1/3RQ2K b - - 0 1","g6g7","h4f5 e6f5 e1e7",1350,"horquilla sacrificio"],["2bq2r1/1p1k1p2/r3nn1p/pNP3p1/P2Q1P2/BP4P1/6BP/3RR1K1 b - - 0 1","e6d4","d1d4 f6d5 d4d5 a6d6 d5d6",1350,"mate3"],["1r1b1kn1/1q3pp1/bpnp3r/p1pNp2p/Q1P1P2P/PP1PR1B1/3NBPP1/R1K5 w - - 0 1","c1b2","b6b5 a4b5 a6b5",1350,"sacrificio"],["r3r1k1/3pqnpp/b1p2b2/pP3n2/2P5/1P1P1N1P/R3BPP1/2BQK1NR b K - 0 1","e7b4","c1d2 c6b5 d2b4",1350,"sacrificio"],["rn2kb1r/pbq1p2p/1pp2ppn/3PN1N1/3P3P/3B4/PPP2PP1/R1BQK2R b KQkq h3 0 1","f8g7","g5e6 c7e5 d4e5",1350,"horquilla sacrificio"],["1nbk1B2/R7/1p6/p1pnp3/P1P1P1q1/7r/2P4P/4QR1K b - - 0 1","d5c7","f8d6 h3h2 h1h2",1350,"sacrificio"],["2rq1rk1/p4ppp/8/1pQ1p3/3n4/P2P1P2/P2P2PP/R1BK2NR w - - 0 1","c5e5","f8e8 e5e8 d8e8",1350,"sacrificio"],["r1bqk1nr/1p1pbppp/p1n1p3/3N4/4PB2/P2B1N2/1P3PPP/R2QR1K1 b kq - 0 1","g8f6","d5c7 d8c7 f4c7",1350,"horquilla sacrificio","f4c7"],["r2qkb1r/1ppb3p/2np2p1/4np2/p1PNP3/4Q3/PP1BBPPP/RN2K2R w KQkq f6 0 1","b1c3","f5f4 e3f4 c6d4",1350,"sacrificio"],["r3k2r/1pp1q1p1/4bb1p/2P1np2/pP2p2P/P3Q1P1/2RNPPB1/2N1KR2 w q - 0 1","b4b5","e5g4 d2e4 g4e3",1350,"sacrificio"],["5r1k/1p1b2p1/p2P3p/P7/1b6/3Q1P2/1P1Nr3/R1BK2q1 w - - 0 1","d1e2","f8e8 d3e4 d7b5 d2c4 b5c4",1350,"mate3"],["r1bqkb1r/ppp2ppp/3p4/4n1Pn/4P3/2N5/PPPP1P1P/R1BQKB1R w KQkq - 0 1","d1h5","c8g4 h5g4 e5g4",1350,"sacrificio"],["r4b1k/pp2r2p/4bpn1/q1pp1p2/P4P2/1PNB2R1/2PQN1PP/3R3K w - - 0 1","g3h3","c5c4 d3f5 e6f5",1350,"sacrificio"],["2r3k1/8/6p1/p3ppNb/Pp5P/1P1P1P1B/5R2/2rK4 w - - 0 1","d1d2","c8c2 d2e3 c1e1 f2e2 e1e2",1350,"mate3"],["rn1qkb1r/ppp2ppp/4b2n/3pp2Q/3P4/2N1P3/PPP2PPP/R1B1KBNR w KQkq - 0 1","d4e5","e6g4 h5g4 h6g4",1350,"sacrificio"],["r2q1rk1/p3bppp/1p1p4/2p3B1/1n2b2P/5N2/PPP2PP1/R2QKB1R w KQ - 0 1","a2a3","b4c2 d1c2 e4c2",1350,"horquilla sacrificio"],["2r2rk1/pP3ppp/4b3/q2p4/n7/Q7/PB2PPPP/R2K1BNR b - - 0 1","c8c3","a3f8 g8f8 b7b8q",1350,"sacrificio"],["2b2rk1/r1b1qpp1/1n5p/1B2p3/2p1P1nP/1N3N2/PB2QPP1/2RR2K1 w - - 0 1","b3d2","e7b4 b5c4 b4b2",1350,"sacrificio"],["4kbr1/5p1Q/p3p3/1P6/6p1/3nP1PN/1P1q1P1P/R4K1R w - - 0 1","h7g8","g4h3 g8f7 e8f7 b2b3 d2f2",1350,"mate3"],["r1b1r1k1/p1pp1pbp/6P1/Q1p5/1n6/1N3N2/PPq3PP/R1B1KB1R w - - 0 1","f3e5","e8e5 c1e3 e5e3 f1e2 c2e2",1350,"mate3"],["r1b2k2/1pR5/p1B5/P1B2p1p/2p5/2N5/1P3RPP/6K1 b - - 0 1","f8g8","c6d5 c8e6 d5e6 g8h8 c5d4",1350,"mate3"],["r1bqkbnr/pp3ppp/2n1p3/2p5/3Pp3/2N2N2/PPP1BPPP/R1BQK2R w KQkq - 0 1","c1g5","f7f6 c3e4 f6g5",1350,"sacrificio"],["rnk2r2/1b2Q2p/2p5/3n4/p1q5/P5NP/1PB2PP1/2KRR3 w - - 0 1","g3e4","c4c2 c1c2 d5e7",1350,"horquilla sacrificio"],["rn1qk2r/4bppp/1ppp1n2/p3P3/1P2P3/P1PB2Pb/1B2NP1P/RN1QK2R b KQkq - 0 1","f6g4","e2f4 g4f2 e1f2",1350,"sacrificio"],["1n2kr2/1pq1bn1p/r1p1Q1p1/p3p3/4P1BR/P3B3/1PP2P2/3RK3 w - - 0 1","e3c5","f7g5 h4h7 g5e6",1350,"sacrificio"],["1q6/5kp1/2p2pp1/p1pb1n2/N3Q3/P3P3/1PPP1PPb/R1B2R1K w - - 0 1","e4d3","b8h8 d3d5 c6d5",1350,"sacrificio"],["r2q1rk1/1bpPn1bp/1p4p1/6Bn/p1P5/3B1N2/PP3PPP/R2QRNK1 b - - 0 1","d8d7","e1e7 d7e7 g5e7",1350,"horquilla sacrificio"],["4r1k1/5pp1/4r1q1/4n2p/8/Q6P/2PNR1P1/5RK1 w - - 0 1","a3b3","e5f3 d2f3 e6e2",1350,"horquilla sacrificio"],["4r3/1pp3kp/4R3/4Qp2/p4NPq/2P4P/PP3P2/6K1 b - - 0 1","g7g8","e6e8 g8f7 e5e6 f7g7 e8g8",1350,"mate3"],["1r3r2/4qppk/np2p2p/2ppPn2/p2P3P/P1P2N2/1P3PPQ/R3RNK1 b - - 0 1","b6b5","g2g4 f5d4 c3d4",1350,"sacrificio"],["r2k3r/2N3p1/8/p4b1p/5P2/PP2P3/2qKRnPP/R1B5 w - - 0 1","d2e1","f2d3 e1f1 c2d1 e2e1 d1e1",1350,"mate3"],["r1bqkb1r/4pp1p/2p3p1/pp6/2BPN2Q/5N1P/PPP3P1/R1B1K2n w kq b6 0 1","c4b3","a5a4 b3f7 e8f7",1350,"sacrificio"],["1r4k1/3b1p2/5np1/4q3/1p1Np3/4P3/1P2BP1P/R2Q3K b - - 0 1","b8d8","d4c6 d7c6 d1d8",1350,"horquilla sacrificio"],["1rN2k1r/3n1ppp/pq2p3/1b1n4/3N4/Q3P3/5PPP/1RR3K1 b - - 0 1","d5e7","a3e7 f8g8 e7e8 d7f8 c8e7",1350,"mate3"],["5k2/8/5R2/4KN2/8/6p1/8/8 b - - 0 1","f8e8","e5d6 g3g2 f5g7 e8d8 f6f8",1350,"mate3"],["r2r2k1/1p3p1p/1b2q1p1/1P4Pb/p3B2P/P2p4/2PPNK2/R1NQ3R w - - 0 1","f2g3","e6g4 g3h2 b6c7 e2g3 g4g3",1350,"mate3"],["RB6/2p1k3/B1P1bp2/6pp/5b2/5P2/5P2/3r2K1 w - - 0 1","a6f1","e6h3 a8a1 d1a1 g1h1 a1f1",1350,"mate3"],["4Q3/2R3p1/6kp/1P5b/4p3/3rP3/6PP/R3K3 b - - 0 1","g6f5","c7c5 d3d5 c5d5 f5f6 a1a6",1350,"mate3"],["r1b2k1r/pp3pbp/q4np1/2BPp3/2P1P3/2N2N1P/1P2BPP1/3Q1RK1 b - - 0 1","f8e8","c3b5 a6b5 c4b5",1350,"sacrificio","f3e5 c5a3"],["2k4r/5p1p/2Qp1npb/1N3b2/3Pp3/7P/PPP2PP1/1K1R3R b - - 0 1","c8d8","c6c7 d8e8 b5d6 e8f8 c7f7",1350,"mate3"],["2b1r1k1/1p4Pp/r1p2q2/p2P4/P7/2b1pP2/1P5P/R2QBKNR w - - 0 1","b2c3","e3e2 d1e2 e8e2",1350,"horquilla sacrificio"],["2br1r1k/6R1/1p1bp2p/p2P1p1N/P7/8/1PQB1PPq/1R4K1 w - - 0 1","g1f1","c8a6 c2d3 a6d3 f1e1 h2h1",1350,"mate3"],["8/R4ppk/8/2p2P1p/3nP2P/1qN1Q1P1/2rrBK2/4R3 w - - 0 1","e4e5","b3c3 e3c3 c2c3",1350,"sacrificio"],["r1b2r1k/7p/4p2P/pp2qn2/1b1nN1Q1/1B1P4/PP3PP1/R1B2K1R w - - 0 1","c1f4","e5b8 b3e6 d4e6",1350,"sacrificio"],["2r2r1k/1p2R3/3p3p/6pP/1Nn5/1qP3P1/6B1/3K3R w - - 0 1","b4c2","b3b1 d1e2 b1c2 e2e1 c2d2",1350,"mate3"],["3k3r/pb1p2p1/8/qp5p/n2Q1p2/P1R1P3/5PPP/4KB1R w K - 0 1","f1b5","a5c3 d4c3 a4c3",1350,"horquilla sacrificio"],["6kr/1pq2p2/7p/PP1b2p1/1Q2p3/5PRP/2r1B1P1/R5K1 w - - 0 1","b4e1","c2e2 e1e2 c7g3",1350,"sacrificio"],["r7/5p1k/3N4/3Pp1p1/4P2p/3n1P1P/3q2P1/5QRK w - - 0 1","d6c4","d3f2 f1f2 d2f2",1350,"sacrificio"],["R6k/7p/4B1p1/3pP3/3R1P2/8/prr4P/5QK1 b - - 0 1","c2c8","a8c8 h8g7 c8g8 g7h6 f1h3",1350,"mate3"],["2b1kr2/p3ppb1/2pp4/7R/3PPP2/PPN1nN2/3K2P1/2B5 b - - 0 1","e3g2","h5g5 g2f4 g5g7",1350,"sacrificio"],["7R/3rkp2/6p1/1pQ1P3/1p3Pb1/8/PPn4K/R1B5 b - - 0 1","e7e6","h8e8 d7e7 e8e7 e6f5 c5c2",1350,"mate3"],["R2bk3/5p2/1q3r2/1P1pp2p/1P4n1/5PK1/2PQN1P1/8 w - - 0 1","d2c3","b6f2 g3h3 f6f3 g2g3 f2h2",1350,"mate3"],["r2qk2r/1pp1n1p1/p2b2p1/3NnpB1/2B1p3/2P4P/PP3PP1/R2QK2R w KQkq - 0 1","d1d4","c7c5 d4e5 d6e5",1350,"sacrificio"],["5R2/8/3p1Rkp/p3p3/P1P1P2P/6P1/5PK1/1q6 b - - 0 1","g6h5","f6f5 h5g6 h4h5 g6h7 f5f7",1350,"mate3"],["r1b1k2r/1pp2q1p/1n2p3/p2pP1B1/P2n3P/2N5/1PP1QP2/R3KBR1 w Qkq - 0 1","e2d1","d4f3 d1f3 f7f3",1350,"horquilla sacrificio"],["2r1k2r/p2p1pp1/1pn1p3/2p5/P3P2p/1PNQ1PbP/2PP2Pq/R1B1RK2 w k - 0 1","e1d1","h2h1 f1e2 h1g2 e2e3 g2f2",1350,"mate3"],["q3k2r/1pp1b1p1/1p2Q2p/4p1p1/8/2NP4/1P3PPP/5RK1 b k - 0 1","a8a5","c3d5 a5d5 e6d5",1350,"sacrificio"],["r2qk1nr/1Q1bpp1p/2np2p1/p7/2PpP3/3B1NP1/PP1b1P1P/R1B2RK1 w kq - 0 1","f3d2","a8b8 b7c6 d7c6",1350,"sacrificio"],["4rbbr/N1pk1p2/1p1p1q1p/3Pp2p/Q3P1P1/P3BP2/1p2K2R/1R6 b - - 0 1","d7e7","a7c6 e7d7 c6e5 d7d8 a4d7",1350,"mate3"],["1k2Rb1R/1pp2pp1/1pq5/8/Q5p1/1NP5/PP1K1P2/8 b - - 0 1","c6e8","a4e8 b8a7 e8a4 a7b8 h8f8",1350,"mate3"],["1r3rk1/ppn2ppp/6q1/2p5/2B2b2/1P1P3Q/PBK1p3/6RR b - - 0 1","f4g5","g1g5 e2e1q g5g6",1350,"sacrificio"],["r4r1k/1pp3p1/pq2b2p/4p3/Pb2PpPP/3P1N2/1P1nQP2/3RKBR1 w - - 0 1","f3d2","f4f3 e2f3 f8f3",1350,"sacrificio"],["1k1r2rb/1p3p1p/2bp4/p3p2p/1Q2B1q1/2P1P1N1/PP3PPP/R2R2K1 w - a6 0 1","h2h3","g4d1 a1d1 a5b4",1350,"horquilla sacrificio"],["r5k1/p4pp1/1p5p/4n3/1B5P/P1PQ4/2P1rq2/R1K5 w - - 0 1","d3d4","e2c2 c1b1 c2b2 b1c1 f2c2",1350,"mate3"],["3rn2Q/1b1qk3/3P1ppN/ppb1p3/P7/1B3R1P/1r3PP1/3R2K1 b - - 0 1","d7d6","h8h7 e8g7 h7g7 e7e8 g7f7",1350,"mate3"],["r2qk2r/1b1p1pp1/ppnb1N1p/2p5/4P2P/P4N1R/1PPBQPP1/R3KB2 b Qkq - 0 1","d8f6","e4e5 d6e5 f3e5",1350,"horquilla sacrificio"],["3r1k2/1Q6/3R1b2/p1p2N1p/5n1P/P7/6P1/3K4 b - - 0 1","a5a4","d6d8 f6d8 b7g7 f8e8 f5d6",1350,"mate3"],["rn1k3r/5pp1/p4n2/P1b4p/1p1q1p2/1P3PPb/2PP2R1/RN2QK2 w - - 0 1","a1a2","d4g1 f1e2 h8e8 e2d1 e8e1",1350,"mate3"],["r1b1kbnr/ppp2pp1/2n1q2p/2BN4/8/PP6/R1P1NPPP/3QKB1R b Kkq - 0 1","e6e5","f2f4 e5d5 d1d5",1350,"sacrificio"],["rn1qk1nr/3bb1pp/1p2pp2/1Pp1P3/p6P/2p3P1/PB1P1P2/RN1QKBNR w KQkq - 0 1","d1h5","g7g6 d2c3 g6h5",1350,"sacrificio"],["2rr1b2/1p3k2/4p1p1/2npP2p/n4P1P/1pPNB3/P6P/R2R1B1K w - - 0 1","e3d4","b3b2 d3b2 a4b2",1350,"sacrificio"],["5rr1/1Rkb2pp/3N4/4pp2/3p4/q2B1P2/2P3PP/1Q2R1K1 b - - 0 1","c7d6","b1b6 d7c6 b6c7 d6c5 e1e5",1350,"mate3"],["r1b4r/3q3p/2p3kb/ppQnpp2/8/P1N5/1P1PKPP1/R1B2B1R w - - 0 1","e2e1","h6f8 c5d5 c6d5",1350,"sacrificio"],["rnbqkb1r/1p2ppn1/p5p1/3N3p/3PPP2/5NP1/PP1B3P/2RQKB1R b Kkq - 0 1","c8e6","d5c7 d8c7 c1c7",1350,"horquilla sacrificio"],["r3k3/pp2npp1/8/2bp1Q2/6p1/2N1P3/PP1BKPP1/3R3q w q - 0 1","c3d5","h1d1 e2d1 e7f5",1350,"horquilla sacrificio"],["1k6/1p3p2/p1r2n2/Pp2q2r/1Bb1P3/2Pp1n1P/3P2B1/4R2K w - - 0 1","g2f3","h5h3 h1g1 e5h2 g1f1 h3f3",1350,"mate3"],["rbbk2nr/1p4p1/p3pp1p/1Np1p3/1qP5/3PBN2/2Q1BPPP/R5K1 b - - 0 1","e5e4","d3e4 a6b5 a1a8",1350,"sacrificio"],["r2k2r1/pRqb2p1/B1p1pn2/2N3Q1/p2PP2p/B1P2P2/6PP/R5K1 b - - 0 1","c7b6","b7d7 d8e8 g5g6 e8f8 c5e6",1350,"mate3"],["1r6/R4p1p/4nk2/2p2b2/4p3/Q5KP/3q4/3B3R w - - 0 1","a3a1","b8b2 a1b2 d2b2",1350,"sacrificio"],["r1bqkb1r/1ppp1pp1/p1n2n1p/3Pp3/2P5/P1N1P3/1P3PPP/R1BQKBNR b KQkq - 0 1","c6a5","b2b4 a5c4 f1c4",1350,"sacrificio"],["1r5r/4p3/5k2/1B1P1p2/1PP2P2/P6p/3R1Kp1/4R3 b - - 0 1","h3h2","f2g2 h2h1q e1h1",1350,"sacrificio"],["r1bqkb1r/pp3p1p/2p2np1/4p3/1npP4/2N1P2P/PP2NPP1/R1BQKB1R w KQkq - 0 1","d4e5","b4d3 d1d3 c4d3",1350,"horquilla sacrificio"],["r1b2rk1/1p2Q1pp/1q6/p1np4/4P3/P5B1/1PP2PPP/R3KB1R b KQ - 0 1","b6b2","g3e5 b2e5 e7e5",1350,"sacrificio"],["rn2kb1r/p1pbqppp/1p1p4/3PP3/4P3/5N2/PPQ2PPP/R1B1KB1R b KQkq - 0 1","g7g6","c1g5 e7g5 f3g5",1350,"sacrificio"],["r2r4/3nkpp1/b1p1p2p/pp3NqP/3R4/3Q2P1/P1P2PB1/3R1K2 b - - 0 1","e6f5","d4d7 d8d7 d3d7",1350,"horquilla sacrificio"],["5rk1/5pp1/2n1p1qp/1Np1P3/QpP2b2/5NnP/PP4PK/3RR3 w - - 0 1","b5d6","c6d4 d1d4 c5d4",1350,"sacrificio"],["br3rk1/p2pbppp/4p3/q2n4/3P2N1/1P1B1NPP/K1R2P2/3Q3R w - - 0 1","a2b2","a5a3 b2b1 b8b3 c2b2 a3b2",1350,"mate3"],["rr4k1/2q1bp1p/p5p1/1pp1p1Pn/P1PnP3/N2P1N1P/b2B1P2/2RQKB1R w - - 0 1","c1a1","a2b3 f3d4 b3d1",1350,"sacrificio"],["1r2q1kb/p2b1p2/3p3p/1ppN4/2P1P2P/3P1pP1/PP1QnP2/1RB3KR w - - 0 1","g1h2","e8e6 d5e7 e6e7",1360,"material"],["1k2r3/6P1/2pb1P1p/2p2R1P/7K/1r1p4/8/3R4 w - - 0 1","f5f1","b3b4 h4h3 e8e3 f1f3 e3f3",1400,"material"],["3n1k2/2r2p2/5bp1/1B5p/P1p1NP2/2pr4/1P2Q1PP/6K1 w - - 0 1","b5c4","f6d4 g1f1 d3e3 b2c3 e3e2",1400,"material"],["1r3rk1/1bQ2ppp/p4q2/Pp1pn3/4n3/4P1P1/1B2BP1P/RNR3K1 w - - 0 1","c7e5","f6f2 g1h1 d5d4 c1c6 b7c6",1400,"horquilla"],["r2r3k/p1q2p1p/2p1p3/2Npb3/4b1P1/2N1Q2P/PPP2R2/4R1K1 w - - 0 1","b2b3","e5c3 e3c3 d5d4 f2f7 c7f7",1400,"material"],["r1b1k2r/2pp1ppp/1pB5/p3p2n/3bP2q/P1N2P2/1PP3PP/R1BQ1KNR w kq - 0 1","g2g3","h5g3 f1g2 g3h5 d1d4 e5d4",1400,"horquilla"],["r4k1r/pQp2pp1/2nb1n1p/4N2q/3P2b1/4P3/PP1BB1PP/RN2K2R b KQ - 0 1","a8b8","e2g4 f6g4 b7c6 g4e5 d4e5",1400,"material"],["5kr1/r4p2/p1Qp4/1p1P1b1p/P3q3/6P1/1PP1BP2/R3K3 w Q - 0 1","c6b6","a7e7 b6e3 e4h1 e2f1 e7e3",1400,"material"],["6k1/2p3b1/p3brP1/p4p1Q/P3P2R/NP1qB3/8/1R1K2N1 w - - 0 1","e3d2","f5e4 h5e2 f6f1 e2f1 d3f1",1400,"material"],["4k3/3n1pp1/1p2p3/1Q1pP1Np/3P3P/qr4PK/8/3R4 w - - 0 1","b5c6","b3g3 h3h2 g3g4 c6a8 a3a8",1400,"horquilla"],["2r5/p4kpp/4bp2/q2pQ3/n7/B7/P3PPPP/R2K1BNR w - - 0 1","e5d6","a4c3 d1c2 c3e4 d6c5 c8c5",1400,"material"],["5rk1/pp3ppp/n2r1b2/R6b/2B2BnP/P1N2N2/1P3PP1/5K1R b - - 0 1","d6c6","c4a6 c6a6 a5h5 f6c3 b2c3",1400,"material"],["r2qkbnr/pp1b2pp/4ppn1/1Bpp4/4P1Q1/PNN5/1PPP1PPP/1RB1K2R b Kkq - 0 1","d7b5","g4e6 d8e7 e6e7 g8e7 c3b5",1400,"horquilla"],["3rr1k1/1ppq2pp/p3b3/5p2/P7/2P2QP1/2PPN2P/R1BK4 w - - 0 1","e2d4","f5f4 d2d3 e6g4 c1f4 g4f3",1400,"material"],["1r3k1r/p1q2ppp/8/2bb4/QnN3P1/5P1P/PP1BN3/R3KB1R w - - 0 1","a4b3","d5c4 b3c4 c5f2 e1f2 c7c4",1400,"horquilla"],["r4b1R/kp6/5pn1/p1pPp3/P3P1b1/N2P1N2/2nBKPp1/1R3B2 w - - 0 1","h8f8","g4f3 e2f3 g6h4 f3g4 g2g1q",1400,"material"],["1r3b1r/pp1q1ppp/2n2B2/3Npk1b/2P4P/P7/1P2P1P1/R2QKB1R b KQ - 0 1","d7e6","g2g4 f5g6 d1d3 e5e4 g4h5",1400,"horquilla"],["r1b1kb1r/ppp2p2/2n4p/4p1p1/1PP4q/3B2N1/P2B1PPP/2RQ1RK1 b kq - 0 1","c6b4","d2b4 f8b4 d1a4 c8d7 a4b4",1400,"material"],["1k2Q3/8/1pp5/nr1pP3/r2P2P1/2P1N3/qB2RP2/2KR4 b - - 0 1","b8c7","d1h1 a5b3 c1c2 a2b2 c2b2",1400,"material","e8e7"],["r2q1rk1/3p1ppp/5n2/N1pb4/1nB5/1P2P2P/1B1P1PP1/R2QK2R w KQ c6 0 1","c4d5","b4d3 e1e2 d3b2 d5a8 b2d1",1400,"horquilla"],["r1b3kr/1p1p1pp1/pqnQ1n1p/8/2B5/2P3NP/P4PP1/R1B1R1K1 b - - 0 1","b6a7","c1a3 c6d8 c4d3 a7c5 a3c5",1400,"material"],["r3k3/2pnppbp/6p1/p1N5/P3R3/1P6/1BK4P/8 w - - 0 1","c5b7","g7b2 c2b2 a8a7 b7a5 a7a5",1400,"material"],["r3k2r/1pp1qpb1/2n3pn/pN3bN1/4pP1p/4P1P1/PPP3BP/R1BQ1RK1 w kq - 0 1","g5e4","h4h3 g2f3 f5e4 f3e4 e7e4",1400,"material"],["7k/3p2pp/p2qp2B/2p2P2/2P5/3B1n2/Pr6/2KR2R1 b - - 0 1","d6h2","h6g7 h8g8 g7e5 f3g1 e5h2",1400,"horquilla"],["r3k2r/pppb2pp/2n1p3/2N2p2/2pP3P/8/PP2PPP1/2R1KB1R b Kkq - 0 1","c6d4","c5d7 e8d7 c1d1 d7e7 d1d4",1400,"material"],["r1b1kb1r/p1p2p2/1pnp1qp1/4p2n/2P1P2P/PP1P1N1N/1BQ1KP1P/R4B1R w kq - 0 1","b2c3","c8h3 f1h3 h5f4 e2f1 f4h3",1400,"material"],["6k1/2p5/1p2p1Np/p4p1P/8/P1P1bN2/1P1r2p1/1K4R1 w - - 0 1","g6h4","e3g1 f3d2 g1e3 h4g2 e3d2",1400,"material"],["4rrk1/pp3ppp/4b3/2B1P3/P4q2/2P3P1/2P1QP1P/R4KR1 b - - 0 1","f4c4","e2c4 e6c4 f1g2 e8e5 c5f8",1400,"material"],["3r2k1/p4n2/bp1b2pB/5q2/P1ppN3/8/1PP1B1PP/4RQ1K w - - 0 1","e2c4","f5f1 c4f1 a6f1 e1f1 f7h6",1400,"horquilla"],["rnbq3r/ppp2kbp/6p1/2Npp3/8/3P1N1P/PPP2PP1/R1BQK2R b KQ - 0 1","h8f8","f3g5 f7g8 c5e6 d8e7 e6f8",1400,"material"],["4r3/5R2/1kp5/3r3p/1b6/1P2P3/1K3P2/R1B5 w - - 0 1","f7g7","d5c5 a1a7 b4c3 b2b1 c3g7",1400,"material"],["4rr1k/7p/5p2/pR1p4/3QPP2/5qp1/P4P1P/3R2K1 w - - 0 1","b5d5","g3f2 g1f1 e8e4 d4e4 f3e4",1400,"material"],["r2qk2r/1pp3pp/2n1b3/p2np3/4B2P/1QN1P3/PP3PP1/R1B1K2R b KQkq - 0 1","c6b4","a2a3 e8f7 a3b4 d5c3 b3c3",1400,"material"],["rnb2rk1/1p3pp1/3bpn1p/q1pp4/4PN2/P1NP4/1BPQ1PPP/R3KB1R w KQ - 0 1","f2f3","d6f4 d2f4 d5d4 f4d2 d4c3",1400,"material"],["r1bqk1nr/2p3pN/pn1p1b2/1p1P1p2/8/2N3Q1/PPPB1PPP/2KR1B1R b kq - 0 1","c8d7","g3g6 e8e7 d1e1 d7e6 h7f6",1400,"horquilla"],["2r3k1/pp5p/2q2Qp1/4pp2/3pb3/2r2N1P/P3BR2/4RK2 w - - 0 1","f6e5","e4f3 f2f3 c3f3 e2f3 c6f3",1400,"material"],["r1b2r2/pp2R3/6k1/3R4/4N3/P7/2P2PKP/8 b - - 0 1","a8b8","d5d6 g6h5 e7g7 f8f2 g2f2",1400,"material"],["1k5r/1pp2pp1/p2bb3/2q5/7p/P2P1N1P/1PK2PB1/QR5R w - - 0 1","c2d1","c5f2 f3d2 d6f4 d2c4 e6c4",1400,"material"],["rnbqk2r/pp2bppp/2ppp3/3nP3/2P1N3/3P1N2/PP3PPP/R1BQKB1R b KQkq c3 0 1","d5b6","e5d6 e7d6 c4c5 d6e7 c5b6",1400,"material"],["r3kb1r/pp4pp/2pPb3/2P1nqP1/8/2N1K2P/P2P1P2/RNBQ3R w kq - 0 1","d1h5","g7g6 h5e2 e5c4 e2c4 e6c4",1400,"material"],["4k2r/1p3pp1/B1bbpn1p/q2p4/p2P4/P3P3/2P2PPP/1R1Q1KNR w k - 0 1","a6b7","c6b7 b1b7 a5a6 c2c4 a6b7",1400,"material"],["1rb5/pp1k1Q1p/n2P4/1Np5/P5Nb/8/1PPP1PPP/2B1KB1R b K - 0 1","d7c6","g4e5 c6b6 e5c4 b6c6 b5a7",1420,"mate3"],["rnbqk2r/5pp1/p3pn1p/1pb5/2p1P3/2N1KN2/PPP1BPPP/R1B2Q1R w kq - 0 1","e3f4","f6h5 f4g4 e6e5 g4h5 g7g6",1420,"mate3"],["8/2R5/4pp2/pp6/2r5/P2k1N1P/1P1Q2PK/8 b - - 0 1","d3e4","c7c4 b5c4 d2d4 e4f5 d4g4",1420,"mate3"],["4r2k/pp6/6p1/1B2nr1p/3p4/2P1bN1b/PP2K1q1/R7 w - - 0 1","e2d1","e5f3 b5e2 d4d3 a2a3 g2e2",1420,"mate3","f5f3"],["8/8/3R4/p4pk1/8/P5P1/4N3/4K3 b - - 0 1","a5a4","e2f4 g5g4 e1f2 g4g5 d6g6",1420,"mate3"],["1rb4Q/1pNpkp2/p1n1p1r1/4P3/1b1P2P1/3B1N1P/2P1KP2/R7 b - - 0 1","c6e5","d4e5 g6g8 h8g8 a6a5 g8e8",1420,"mate3"],["5r2/7k/p2p3p/1p1P4/1P1bP1QP/P2P2r1/2P2q2/1R1R3K w - - 0 1","g4d7","h7h8 d7h7 h8h7 c2c3 f2g2",1420,"mate3"],["5r1k/8/3b2bp/PP6/7K/7P/8/7B w - - 0 1","a5a6","d6h2 h1f3 f8f3 b5b6 f3f4",1420,"mate3"],["1k3b1r/1bp2pp1/1p5p/p5nP/P3n1q1/2NB4/1PP5/RQBKR3 w - - 0 1","e1e2","e4f2 d1d2 g5f3 d2e3 f8c5",1420,"mate3"],["3k4/1p6/1P1Q3p/p3P3/P2P4/4ppP1/8/7K b - - 0 1","d8e8","e5e6 e3e2 d6d7 e8f8 d7f7",1420,"mate3"],["r7/1pp2p1k/p5pp/2bp4/8/1PP2qPb/1P1Q1P2/4R1K1 w - - 0 1","d2d5","f3d5 e1e4 d5e4 g1h2 e4g2",1420,"mate3"],["3R2k1/8/pp4p1/6Nr/8/4B1K1/P7/8 b - - 0 1","g8g7","e3d4 g7h6 g5f7 h6h7 d8h8",1420,"mate3"],["4r3/1kP4R/8/1p3R2/p3P3/P2PK3/1P4b1/8 b - - 0 1","b7c8","f5b5 e8e7 h7e7 g2f1 b5b8",1420,"mate3"],["7k/6r1/p3Q3/8/1P5R/P1r4p/K7/8 b - - 0 1","g7h7","e6f6 h8g8 h4g4 h7g7 f6g7",1420,"mate3"],["4k3/5pr1/5Pp1/1pP4p/p2p1Q1P/P2P2P1/2P2KB1/4r3 b - - 0 1","g6g5","g2c6 e8f8 f4b8 e1e8 b8e8",1420,"mate3","f4d6"],["6n1/k1B5/8/2p3R1/P7/4PB2/2P2P2/5K2 b - - 0 1","g8f6","g5c5 f6e4 f3e4 a7a6 c5a5",1420,"mate3"],["3r4/6pk/4p1bn/p3P3/PpP1n2p/4P2P/R3Q1PK/1N1r4 w - - 0 1","e2b2","e4g3 b2c1 d1c1 e3e4 c1h1",1420,"mate3"],["N7/2R2pp1/3kp1p1/1pp3P1/4PP2/1PbP4/4K3/5R2 b - - 0 1","c3b4","f1a1 b4a5 a1a5 b5b4 a5a6",1420,"mate3"],["5k2/2p1p3/3p4/1p1P2B1/pP2P2P/P2K1r2/1b4r1/8 w - - 0 1","g5e3","b2c1 e4e5 f3e3 d3d4 g2g4",1420,"mate3"],["1B4k1/2Q1R1p1/8/3N4/4P3/7p/PPP2q2/3K4 b - - 0 1","h3h2","e7g7 g8h8 g7h7 h8g8 c7g7",1420,"mate3"],["8/Bp1r1k2/2p1n1p1/p1P2p2/Pb2p3/1P3n2/5K2/8 w - - 0 1","f2g3","b4e1 g3g2 d7d2 g2f1 d2f2",1420,"mate3"],["r6r/2p1R2p/p1P2Qpk/2B5/1p6/2P4P/PPKb1PP1/R7 b - - 0 1","d2g5","c5e3 b4b3 a2b3 a6a5 f6g5",1420,"mate3"],["1r1q3r/1bp1nQ1p/p3k2N/8/1PNp4/3P3P/2P3B1/R2K3R b - - 0 1","e6d7","c4e5 d7c8 f7e6 d8d7 e6d7",1420,"mate3"],["1r6/1r2k1p1/4p3/R3P2p/7P/4P3/P1P5/K4bB1 w - - 0 1","a2a4","b7b1 a1a2 f1c4 a2a3 b1a1",1420,"mate3"],["1r3br1/1p3k1p/pB2N2p/3NPpP1/2p5/5Q2/PP6/2KR4 b - - 0 1","f7e6","d5c7 e6f7 f3f5 f7g7 f5f6",1420,"mate3"],["5rk1/R1R5/4p1p1/3p1r2/1n3p2/5N2/4PPB1/5K2 b - - 0 1","f5f6","c7g7 g8h8 g7h7 h8g8 a7g7",1420,"mate3"],["1r6/r1pk4/4pRP1/p2p4/1p1P2K1/3N4/PP2R1P1/8 b - - 0 1","d7e8","e2e6 e8d7 d3c5 d7d8 f6f8",1420,"mate3"],["4k2r/5p2/5pnp/2Q5/2N4P/B1P1P1Pq/P7/3RK1R1 b - - 0 1","h3d7","d1d7 e8d7 c4b6 d7e8 c5c8",1420,"mate3"],["8/5pk1/7p/4n1bP/6P1/RP4P1/3r4/7K w - - 0 1","a3a4","e5f3 a4a2 d2a2 b3b4 a2h2",1420,"mate3"],["r1b2rk1/1p4p1/pP2p2B/8/3p1Q1P/8/4q3/7K w - - 0 1","f4g5","e2f1 g5g1 f1h3 g1h2 f8f1",1420,"mate3"],["R6k/8/5r1p/1R1B1Np1/P7/q2P3P/5PK1/8 b - - 0 1","f6f8","b5b6 a3d6 b6d6 g5g4 d6h6",1420,"mate3"],["rn1r4/p4kp1/1p2p3/4Pp2/PP5p/3B1b1P/2P3q1/1R2K1BR w - - 0 1","g1e3","d8d3 e3f2 g2h1 f2g1 h1g1",1420,"mate3"],["r1b3r1/pp2kp2/7b/2P5/2NpP3/3p1qnN/P2P4/R1B1K1Q1 w Q - 0 1","h3f4","h6f4 g1f2 f3h1 f2f1 h1f1",1420,"mate3"],["8/p1r5/Pp1kP1P1/5P1p/3q4/3p4/3R4/3K1R2 w - - 0 1","d2f2","d4c3 f2c2 c3c2 d1e1 c2e2",1420,"mate3"],["2r5/1p6/1k6/p2P4/P1pQ1B1P/2N3P1/1P3PR1/3K4 b - - 0 1","b6a6","f4e3 c8c5 d4c5 b7b6 c5b6",1420,"mate3"],["2r5/bp3kpp/2q5/4p3/pn1p3P/P1P2pN1/RP1B1P2/5KR1 w - - 0 1","c3b4","c6c1 d2e1 c1c4 g3e2 c4e2",1420,"mate3"],["2k1r3/1pp2p2/p5q1/8/P1pQn3/2P1P2P/RBP3KP/8 w - - 0 1","g2f1","g6f5 f1e1 f5f2 e1d1 f2f1",1420,"mate3"],["2r2r1k/p3Rp1p/1p5Q/3p2R1/3P2P1/P1P5/5PK1/1q6 b - - 0 1","b1e4","e7e4 f8g8 h6f6 g8g7 f6g7",1420,"mate3"],["rn2kb1r/1b3ppp/p2pp3/qpP5/3Pn3/P7/2PNQPPP/RNBK1B1R b kq - 0 1","a5c3","e2e4 b7e4 b1c3",1450,"clavada sacrificio"],["2r2k1b/p4p1B/b2q4/2p5/1p3N2/3PB3/PPKN1PPP/R3R3 b - - 0 1","d6h6","f4g6 h6g6 h7g6",1450,"horquilla descubierta sacrificio"],["r4rkb/4qp1p/1B1pb1p1/nB6/p3PP2/P1P4P/1PQ3P1/3RR1K1 w - - 0 1","c2a4","a5c4 a4c4 e6c4",1450,"descubierta sacrificio"],["2kr1b1r/pppbpppp/1qn2n2/8/2N1P3/1P3P2/PB1P2PP/2RQKBNR b K - 0 1","b6a6","c4d6 e7d6 f1a6",1450,"descubierta sacrificio"],["r1b4r/ppp1qk1p/3b2p1/3P1pB1/2pn3P/P3P3/1P3P2/RN1QKBR1 b Q - 0 1","e7e5","d1d4 e5d4 e3d4",1450,"enfilada sacrificio"],["7r/1p2qpbk/p3Pn2/3r1pQ1/5N1B/P6P/1PP3P1/2K1R3 w - - 0 1","f4h5","g7h6 g5h6 h7h6",1450,"clavada sacrificio"],["r1bq3r/1pp1k1p1/n2b1p2/p2Q1B1p/3P2nP/P7/1P3PP1/RNB1K1NR w KQ - 0 1","f5c8","d6b4 a3b4 d8d5",1450,"descubierta sacrificio"],["r3brk1/p1q2pp1/1p1bp3/n1P1N3/4PB2/P1N5/1P3P1P/1R1QK1R1 b - - 0 1","d6e5","g1g7 e5g7 f4c7",1450,"clavada sacrificio"],["2b1k2r/3n1pb1/r1q2npp/pN1pp3/P1P5/4P2P/4BPP1/B1RQK1NR b Kk c3 0 1","c8b7","c4d5 c6c1 d1c1",1450,"descubierta sacrificio"],["rn1qkb1r/1bp2ppp/pp2pn2/3P4/3P4/5NP1/PP1NPPBP/R1BQK2R b KQkq - 0 1","d8d5","f3h4 d5g2 h4g2",1450,"descubierta sacrificio"],["r4k1r/pb1p1ppp/n2N4/2pn1N2/8/4P3/PP3PqP/R1BQKB1R b KQ - 0 1","g2h1","d1h5 h1f1 e1f1",1450,"clavada sacrificio"],["2bk4/rB1q1Q2/p4pp1/6b1/5p2/2P2N2/PP2PP2/3RK3 w - - 0 1","b7e4","d7d1 e1d1 a7f7",1450,"descubierta sacrificio"],["r4rk1/pppb1ppp/3p3n/R2p4/2P4P/1PNqP1P1/3P1PB1/3QK2R b K - 0 1","d5c4","g2e4 d3e4 c3e4",1450,"clavada sacrificio"],["1k1r1b1r/2p2p1p/4pn2/pP2nqp1/N3p3/4B3/PPQ1BPPP/R2R2K1 b - - 0 1","e5d7","e3a7 b8c8 c2c6 f5f2 g1f2",1470,"material"],["2qr1rk1/p3bp1p/1p5n/3B1p1P/P1P1N3/1PQ4R/5P2/3R1K2 b - - 0 1","b6b5","h3g3 h6g4 h5h6 e7f6 c3f6",1470,"material"],["4k3/p1R3pr/2R5/7p/3p4/1P3B2/3K4/r7 b - - 0 1","a7a6","c6d6 a1a2 d2d3 a2c2 d3c2",1470,"material"],["8/2r3kp/3p4/P4p2/4p3/R2r2P1/1Pq2PB1/RK3Q2 w - - 0 1","b1a2","c7b7 f1c1 d3a3 a2a3 c2b3",1490,"mate3"],["1Q1nk3/1p6/p1Pr2p1/5R1p/P2qR3/B6P/6PK/8 b - - 0 1","d4e4","b8d6 e4g2 h2g2 h5h4 f5f8",1490,"mate3"],["5bk1/1K3p1p/6p1/q7/5P2/3PQNPB/2r4P/8 w - - 0 1","f3e5","a5c7 b7a6 c2a2 a6b5 a2a5",1490,"mate3"],["1r2r3/5pkp/1q3np1/p2p4/1pp5/2b1PPP1/P1P3BP/RQR1K3 w - - 0 1","e1e2","b6e3 e2f1 c3d4 c1e1 e3f2",1490,"mate3"],["4Q3/4n3/kp6/4P3/p1p2B1p/P1P5/P4PP1/4RK2 b - - 0 1","h4h3","e8a8 a6b5 e1b1 b5c5 f4e3",1490,"mate3"],["8/6r1/6Pk/2Q4P/5K2/8/8/8 b - - 0 1","g7b7","c5g5 h6g7 h5h6 g7h8 g5d8",1490,"mate3"],["rnbqk1nr/1ppp1ppp/p2b4/4N3/3PP3/PP6/2P2PPP/RNBQKB1R b KQkq - 0 1","f7f6","d1h5 g7g6 e5g6 h7g6 h5h8",1500,"clavada"],["r2qkbnr/pbp1p1pp/1p3p2/3P4/P1BP4/8/NPP2PPP/2BQK1NR b Kkq - 0 1","b7d5","d1h5 g7g6 h5d5 d8d5 c4d5",1500,"horquilla clavada"],["rnbk3r/pp1pqppp/4pn2/1N6/3pP3/P5Q1/1PPN1PPP/R3KB1R b KQ - 0 1","b8c6","g3c7 d8e8 b5d6 e8f8 d6c8",1500,"horquilla clavada"],["3r2kr/p3qp1p/6p1/2bb4/Pn3BP1/5P1P/1P1NN3/RQ2KB1R w - - 0 1","d2e4","d5e4 f3e4 b4d3 b1d3 d8d3",1500,"clavada"],["4Q3/8/8/1B1P4/3k3R/2p3p1/3r4/6K1 b - - 0 1","d4d5","h4h5 d5d6 e8d7",1540,"mate2"],["2k5/1p6/3p2p1/p1r2P2/3p2R1/3Br3/1qP1K3/6R1 w - - 0 1","e2f2","c5c2 d3c2 b2c2 f2f1 c2e2",1550,"mate3 sacrificio"],["r1bqkbnr/1pppp1p1/n6p/p4p2/7N/4P3/PPPPBPPP/RNBQK2R b KQkq - 0 1","g8f6","e2h5 f6h5 d1h5 g7g6 h5g6",1550,"mate3 sacrificio"],["1rq2kr1/ppN1npp1/1p1Q3p/5b2/3Rp2P/2P3P1/PP2PPB1/2KR4 b - - 0 1","a7a5","d6d8 c8d8 d4d8 b8d8 d1d8",1550,"mate3 sacrificio"],["r3k2r/pp3p2/1b4p1/3n3P/2bNK2q/P2n3P/1P1PNPQ1/R1B2B1R w kq - 0 1","f2f4","f7f5 d4f5 d5f6 e4f3 c4d5",1550,"mate3 sacrificio"],["3r2k1/2R3pp/4p3/p2q1p2/3pnP2/1P1R2P1/P3Q2P/6K1 b - - 0 1","d8d6","e2h5 h7h6 h5f7 g8h8 f7g7",1560,"mate3"],["r1bqkb1r/pp1npppp/2N5/1Bpp4/4P3/2N5/PPP2PPP/R1BQK2R b KQkq - 0 1","d8b6","c3d5 b7c6 d5b6",1560,"sacrificio","c6e5 e4d5"],["r1b1kb1r/1p3pp1/2Pp4/1B4Bp/p7/2Q5/PPP1KP1P/3R3q b - - 0 1","c8g4","f2f3 g4f3 c3f3 h1f3 e2f3",1600,"sacrificio"],["r3kb1r/ppp1n1p1/2q1p2p/1N2N3/P2pP3/1QP4P/1P3PP1/5RK1 b kq - 0 1","c6b6","a4a5 b6a5 e5c4 a5b5 b3b5",1600,"sacrificio","e5c4"],["1nb1qk1r/r7/1p3p1n/p1pPp1B1/P1P1P3/6R1/2P1B2P/3Q1RK1 b - - 0 1","h6g8","g5f6 g8f6 f1f6 f8e7 f6b6",1600,"sacrificio"],["2kr4/1pp3p1/8/1P2p1q1/3n1nP1/2QP3p/2P2PP1/R4R1K w - - 0 1","a1a8","c8d7 a8d8 d7d8 c3d4 e5d4",1600,"sacrificio"],["r1bR4/pp2k2p/5bp1/2p3q1/2B2BP1/5Q2/2P2PK1/8 b - - 0 1","g5h4","d8c8 a8c8 f3b7 c8c7 b7c7",1600,"sacrificio"],["r1bqkb1r/pp1n1ppp/2p2n2/3ppP2/8/2N1P3/PPPPB1PP/RNBQK2R w KQkq - 0 1","e1g1","d5d4 e3d4 e5d4 d2d3 d4c3",1600,"sacrificio"],["1rb1kb1r/1p1q1pp1/3p3p/p3p3/P6P/1PPNQ3/3P1PB1/4RK1R b k - 0 1","h8h7","d3e5 d6e5 e3e5 e8d8 e5b8",1600,"sacrificio"],["4k3/R3p1b1/6p1/1b3P1r/6pP/8/P2B1PP1/1rN1K2R w K - 0 1","d2g5","h5g5 h4g5 b1c1 e1d2 c1h1",1600,"sacrificio"],["1r2rbk1/p2b1pp1/q4n1p/2P1n3/N2p4/P6P/2B1RPP1/2BQR1K1 w - - 0 1","d1d4","e5f3 g2f3 e8e2 e1e2 a6e2",1600,"horquilla sacrificio"],["r2qk2r/2p1b1p1/2p5/p2pNb1p/N4Pn1/P3P3/1PPK2PP/R1BQR3 w kq - 0 1","e5c6","d8d7 c6e7 g4f2 e7f5 f2d1",1600,"sacrificio"],["r2qk3/pb1p1p1p/1pn3rp/4p3/8/5NPP/PPPQPPB1/2KR3R b q - 0 1","d8e7","f3e5 e7e5 d2d7 e8f8 d7b7",1600,"horquilla sacrificio"],["1q1r2k1/5pp1/2Q1b2p/8/1b6/4N3/r2N1PPP/3RKB1R w K - 0 1","e3c2","d8d2 d1d2 b8d8 c6e8 d8e8",1600,"sacrificio"],["2k1rb2/1ppq1pp1/1p6/3B4/6p1/1NPn3r/PPKN1P2/3R1Q1R b - - 0 1","d7f5","d5e4 e8e4 d2e4 f5e4 h1h3",1600,"horquilla sacrificio"],["2rq1rk1/1Q2bppp/2b3n1/4p3/Pp2P1P1/1P1P1P2/R1PBN2P/4R1K1 w - - 0 1","b7a7","c6e4 f3e4 e7c5 a7c5 c8c5",1600,"sacrificio"],["4r1k1/1b2qpbp/p5p1/1pp3P1/3rN3/PP1B3P/R4PK1/2B1Q2R w - - 0 1","e1e3","d4d3 e3d3 b7e4 d3e4 e7e4",1600,"sacrificio"],["r1k2b1r/1b1p2p1/1pn1n1R1/p1p1p2p/Q1P1P2P/PPq4B/3N1P2/1RB1K1N1 b - - 0 1","c6e7","g6e6 d7e6 c1b2 c3d2 e1d2",1600,"sacrificio"],["r3kb2/p2bpp2/n1Nq3r/1p1P3p/2pBP1n1/8/PPQN1PPP/2R1KB1R w Kq - 0 1","c6a7","e7e5 a7b5 d7b5 f1c4 b5c4",1600,"sacrificio"],["4k3/1r6/1P4p1/K5P1/2R4P/3n1N2/4p3/8 b - - 0 1","b7f7","c4c8 e8d7 c8c7 d7d6 c7f7",1610,"material"],["r1b4r/1p4p1/3p1k1p/p1n1Np1N/1p6/3pPP2/P2P2PP/1RQ3KR b - - 0 1","f6g5","f3f4 g5h5 c1d1 h5h4 e5g6",1620,"mate3 sacrificio"],["r5k1/1bP2p2/6pp/8/P1P3rP/2b5/3n1P2/6K1 w - - 0 1","g1h2","b7g2 c7c8q a8c8 f2f3 d2f3",1620,"mate3 sacrificio","d2f3 c3e5"],["1rbqr1k1/1pp1bpPp/2p1p3/p2nP3/3P4/P4N2/1PPQ1PP1/R1B1KB1R b KQ - 0 1","g8g7","d2h6 g7g8 h6h7 g8f8 h7h8",1630,"mate3"],["1knrr3/2p1q2p/1p2B3/5p2/p1QP3p/P3P3/PB3PR1/K1R5 b - - 0 1","e7e6","c4c7 b8a8 g2g7 c8e7 c1c4 e6d7 c7b6",1650,"horquilla"],["r1b1k1nr/5pp1/p1pb4/2pp2q1/8/P1NPP2p/1PP1N1PP/R1BQ1K1R w kq - 0 1","e2g3","h3g2 f1g2 h8h2 h1h2 g5g3 g2f1 g3h2",1650,"horquilla"],["5b1r/1p1Q1k2/1B3p1p/PP1pqB1P/6p1/6N1/5PP1/2n2K1R b - - 0 1","f8e7","f5g6 f7g7 g3f5 e5f5 d7e7 g7g8 e7f7",1650,"mate4"],["3r1k2/p2qbrpp/1p3p2/2p4P/P7/2B5/1PKp1PP1/5B1R w - - 0 1","c3d2","d7d2 c2b1 d2d1 b1a2 d1a4 a2b1 d8d1",1650,"mate4"],["8/r5pk/3b2Np/3p2p1/1p1P4/2p1PR2/1rP3P1/3K4 w - - 0 1","e3e4","a7a1 d1e2 b2c2 e2e3 a1e1 e3d3 c2d2",1650,"mate4"],["rnbqk2r/1p2bppp/pn2p3/1P2N3/3P4/2PB4/5PPP/RNBQK2R b KQkq - 0 1","f7f6","d1h5 g7g6 d3g6 h7g6 h5g6 e8f8 g6f7",1650,"mate4"],["8/kr6/2K3p1/b7/8/8/3pQ3/8 w - - 0 1","c6c5","b7d7 e2d1 d7c7 c5b5 c7c1 d1f3 d2d1q",1650,"material","b7b1"],["5k2/1b3pp1/pp3n1p/4p3/1P4P1/PN1r3N/2r2PKP/3B3R w - - 0 1","d1f3","b7f3 g2g3 f3g4 f2f3 d3f3 g3h4 f3h3",1650,"mate4"],["8/p6R/1p6/1Npk4/P2p4/8/1PP3PP/4R1K1 b - - 0 1","a7a5","b2b3 c5c4 h7d7 d5c6 d7c7 c6d5 b3c4",1650,"mate4"],["7R/1k5r/4p3/p2pB3/P2P3p/2P2Pn1/1P2K3/8 w - - 0 1","e2e1","h7h8 e5h8 h4h3 e1f2 h3h2 f2g3 h2h1q",1650,"material"],["5r2/1p2k3/p7/PP1p4/2rPp1p1/4Pp1q/R2Q2N1/5KR1 w - - 0 1","a2b2","f3g2 f1e2 h3f3 e2e1 f3f1 g1f1 g2f1q",1650,"mate4"],["r7/1p6/3k2R1/1p3p1p/4p3/P1B1Kp1P/1PPN4/7R b - - 0 1","d6c5","c3b4 c5d5 c2c4 b5c4 g6d6 d5e5 d2c4",1650,"mate4"],["6k1/1Q3pp1/r1n1pB1p/8/2P1Pqn1/P4N2/5rPP/R3KB1R w KQ - 0 1","b7c8","g8h7 c8b7 f4e4 e1d1 e4c2 d1e1 a6a3",1650,"material"],["2r3k1/3p4/3Pp1p1/5p2/1PNQ4/r3P3/6K1/7R b - - 0 1","e6e5","d4d5 g8f8 h1h8 f8g7 d5e5 g7f7 e5e7",1650,"mate4"],["1k1rr3/1p3pp1/p1q4p/2p5/8/PbNPpnP1/1P2K2P/RQ3B1R w - - 0 1","f1g2","f3d4 e2f1 c6f6 g2f3 f6f3 f1e1 f3h1",1650,"mate4"],["r1b1k1nr/ppppbppp/2nq4/3Np3/3PP3/P4N2/1PP2PPP/R1BQKB1R b KQkq d3 0 1","g8f6","d4e5 c6e5 c1f4 f6d5 f4e5 d6e5 f3e5",1650,"horquilla"],["5rk1/pp1qbrpp/6p1/P1pP4/4p1n1/2N3P1/1PPPQPKP/R1B4R w - - 0 1","e2e4","f7f2 g2g1 f2f1 g1g2 f8f2 g2h3 f1h1",1650,"material"],["3b2nr/5k2/1pB1n1p1/4P3/P1b5/P4KN1/1Q3Pqr/R1B2R2 w - - 0 1","f3e3","d8g5 f2f4 g2g3 f1f3 g3e1 b2e2 h2e2",1650,"mate4"],["2R2k2/r6p/p4B2/1p2Pp1p/2p2P2/P3NBr1/1P6/5K2 b - - 0 1","f8f7","f3d5 f7g6 c8g8 a7g7 g8g7 g6h6 e3f5",1650,"mate4"],["rnq1kbnr/ppp2ppp/4p3/3b4/3P4/2N2P2/PP1BP1PP/R2QKBNR b KQkq - 0 1","b8d7","e2e4 d5c6 d4d5 e6d5 e4d5 c6d5 c3d5",1650,"material"],["5k1r/p4p2/1p2p1pp/4P3/3pbP1P/8/3RB1q1/5K2 w - - 0 1","f1e1","g2g3 e1f1 e4g2 f1g1 g2h3 g1h1 g3g2",1650,"mate4"],["r2qk1r1/p1ppnBb1/bp2p3/5P2/3NP3/2N4p/PPP3PP/R2Q1R1K b q - 0 1","e8f7","d1h5 e7g6 f5e6 f7e7 f1f7 e7e8 h5g6",1650,"material"],["r1b2b1r/pppkqppp/2n2n2/3p3P/QP6/N1P5/P2PKPP1/R1B2B1R w - - 0 1","e2f3","e7e4 f3g3 f8d6 f2f4 e4f4 g3h3 f4g3",1650,"mate4"],["r4b1r/2q2ppp/bp2pk2/p1p5/N6P/1P1P1NP1/P3K3/R1BQ1B1R b - - 0 1","a8b8","c1g5 f6f5 f1h3 f5g6 h4h5 g6h5 h3f5",1650,"mate4"],["r3kbr1/2qb4/ppn1pp2/3p3p/4nP1P/P1Q2N2/RPP1N1P1/2B1KBR1 w q - 0 1","c3b3","f8c5 c1e3 c6a5 b3d3 d7b5 f3d4 b5d3",1650,"material"],["nrq2b2/4pkP1/p1P3p1/P6p/Bp6/2N1BQ2/1P4PP/3R1RK1 b - - 0 1","f7g7","f3f7 g7h8 e3d4 e7e5 d4e5 f8g7 f7g7",1650,"mate4"],["5rk1/6p1/2n1p2p/p1P1b3/P3p3/1R6/5P2/1R1K3r w - - 0 1","d1d2","f8f2 d2e3 e5d4 e3e4 h1h4 e4d3 c6e5",1650,"mate4"],["2kr3r/pp2b2p/P5p1/2p2p2/3n4/1bN2P2/1P1PKP1P/1RB2B1R w - - 0 1","e2e3","e7g5 f3f4 h8e8 c3e4 e8e4 e3d3 d4e2",1650,"mate4"],["r1bqk1nr/p2n1p2/2p1p3/3p3p/4P1p1/N3NP2/PPPPB1Pb/R1BQ1RK1 w kq - 0 1","g1h2","d8h4 h2g1 g4g3 e3g4 h5g4 b2b3 h4h2",1650,"mate4"],["1r2qrk1/1bb5/2p5/1pP2Bp1/pP1P3p/P3P2P/1BQ5/R4RK1 b - - 0 1","b7a6","d4d5 e8e5 f5e6 g8g7 d5d6 e5b2 c2b2",1650,"material"],["3qrr1k/1b4pp/pp6/2pp4/PB2P3/1PNP3P/2P3P1/2bK1BQR w - - 0 1","b4c5","d8g5 c3b1 b6c5",1670,"clavada"],["1r5k/2R5/1B3p2/4p3/2B1P3/3R4/P1n2PPP/2N3K1 b - - 0 1","c2e3","d3e3 f6f5 e3h3",1680,"mate2"],["5k2/R7/1r5P/4P2K/4n3/8/8/8 b - - 0 1","b6e6","h6h7 e6e5 h5h4 e5h5 h4h5",1680,"final sacrificio"],["Q2qkbnr/p2P4/1p3p2/3B3p/2P2N2/2N1B3/PP3PPP/R4RK1 b - - 0 1","e8d7","a8c6 d7e7 f4g6",1680,"mate2"],["7k/p4p2/Pp2nbpP/2p5/4qPQ1/1P3R1K/3r4/8 w - - 0 1","f3f1","e6f4 f1f4 e4h1 h3g3 h1g2",1690,"mate3 sacrificio"],["r4knr/1p3ppp/1Np5/p3nqBb/1b1p3P/1B1P1P2/PP2QK2/R5NR b - - 0 1","a8b8","e2e5 f5e5 b6d7 f8e8 d7e5",1700,"clavada sacrificio"],["6r1/3k2p1/p1r3bp/3nBp2/7P/6RB/P4K2/4R3 b - - 0 1","d7c8","g3g6 c6g6 h3f5 c8d8 f5g6",1700,"clavada sacrificio"],["2b1n1nk/4q2p/p2p4/2p1p1r1/PpP1P1PQ/1P1PP1N1/6R1/3B3K w - - 0 1","g3f5","g5f5 h4e7 f5f1 h1h2 g8e7",1700,"descubierta sacrificio"],["8/k1r5/1p2p1p1/pP2P2p/P1n2P1P/5qP1/2Q3RK/4B3 w - - 0 1","e1f2","f3g2 h2g2 c4e3 f2e3 c7c2",1700,"horquilla clavada sacrificio"],["r1bqkb1r/ppp2ppp/n2p4/1Q4P1/2PN4/2N4n/PP2PP1P/R1B1KB1R b KQkq - 0 1","d8d7","f1h3 d7b5 c4b5 c8h3 b5a6",1700,"enfilada sacrificio"],["5bk1/p4pp1/8/4nq2/2b1p2P/4P3/P2P1PBP/1RNN2KR w - - 0 1","c1b3","f5g4 b3d4 e5f3 d4f3 e4f3 a2a3 g4g2",1720,"mate4","f5g6 e5f3"],["1kb3r1/1p1p1p1p/r7/pNp1Pq2/1nP5/P2PR3/3Q2P1/6K1 w - - 0 1","g1h1","f5f1 h1h2 a6h6 e3h3 h6h3 g2h3 f1g1",1720,"mate4"],["q6r/4p1k1/5p2/p1N1n1p1/P3Pnb1/6K1/1PB2P2/1RB2R2 w - - 0 1","c1f4","h8h3 g3g2 g4f3 g2h3 a8h8 h3g3 h8h4",1720,"mate4"],["1kr3r1/3p4/3q1p1p/pP1Pp3/P1N3P1/1nR5/5QPP/1R5K b - - 0 1","d6b4","f2b6 b8a8 b6a6 a8b8 b5b6 c8c7 b6c7",1720,"material"],["r3kb1r/1p3ppp/p1P5/Q7/4p2P/PP5B/1BP2q2/1K1R3R b - - 0 1","b7c6","a5e5 f8e7 h3d7 e8d8 e5a5 f2b6 a5b6",1720,"mate4"],["3k4/7Q/p1p5/1p5P/1P6/P6P/6P1/7K b - - 0 1","a6a5","b4a5 b5b4 a5a6 b4b3 a6a7 b3b2 a7a8q",1720,"mate4"],["rnq2b1r/p1pbpkp1/4N2n/3P2p1/1pB1P2P/7P/PB3P2/R2QK1R1 b Q - 0 1","g5h4","d1h5 f7g8 b2g7 d7e6 g7h6 f8g7 g1g7",1750,"horquilla clavada"],["1r2r1k1/1q3p2/4b1p1/p2pP1Pp/P1p2P2/2PpQ3/3R1K1P/5BR1 w - - 0 1","f2f3","d5d4 e3e4 e6g4 g1g4 h5g4 f3g4 b7e4",1750,"descubierta"],["1r6/5kpp/2pp4/p3p3/P2bP1P1/2P5/1K6/1RB1nq2 w - - 0 1","b2a3","e1c2 a3a2 f1c4 b1b3 c4b3",1840,"mate3"],["2r2k2/4Qpr1/2Pp1p2/p4q1p/P1P2b2/8/1P3BBP/4R2K b - - 0 1","f8g8","e7e8 c8e8 e1e8 g8h7 g2e4 f5e4 e8e4",1850,"horquilla sacrificio"],["3r1rk1/1pp3p1/4b2p/p3Q3/Pq6/1P1PP2P/3KB1P1/R6R w - - 0 1","e5c3","d8d3 e2d3 f8f2 d2e1 b4c3 e1f2 c3d3",1850,"horquilla sacrificio"],["rk3n1r/p4ppp/p1QP4/2p1N3/2P2q2/8/PP4PP/R3R1K1 b - - 0 1","f4d4","e1e3 d4e3 g1h1 e3c1 a1c1 a6a5 c6c7",1850,"mate4 sacrificio"],["2r2rk1/p1q1p3/n4p2/P2RP3/1p3N1R/4BbP1/1P3P2/5K2 w - - 0 1","f1g1","c7c1 e3c1 c8c1 d5d1 c1d1 g1h2 d1h1",1850,"mate4 sacrificio"],["5kr1/rq2npp1/p1n1p3/3p3p/PP6/4NN2/1Q3PPP/1RR3K1 b - - 0 1","b7c8","b4b5 a6b5 a4b5 c8b8 b5c6 b8b2 b1b2",1850,"sacrificio"],["6B1/4n3/Q2b1rpk/4p2p/1p2P3/4q3/6PP/3R2NK w - - 0 1","d1d3","e3g1 h1g1 d6c5 d3e3 c5e3 g1h1 f6a6",1850,"sacrificio"],["1R6/8/8/1Nk5/5B2/P6P/5P2/3R2K1 b - - 0 1","c5c4","b8c8 c4b3 d1b1 b3a2 b5c3 a2a3 c8a8",1860,"mate4","f4e3"],["br3k2/7Q/p1Ppqnrp/N7/5R2/2N4P/PP3pP1/5K2 w - - 0 1","h7h8","f8e7 h8f6 g6f6",1870,"descubierta sacrificio"],["r3kbnr/ppp1pppp/2n3b1/5P2/3pP2q/3P3P/PPP3P1/RNBQKBNR w kq - 0 1","g2g3","h4g3 e1e2 g6h5 g1f3 g3f3 e2e1 f3g3 e1d2 g3e3",1900,"mate5"],["2k1r3/pn1p1p1p/1p2q2p/1Q6/4P3/3N2PP/PPP2P2/1K1R4 b - - 0 1","e6h3","d3f4 h3g4 f2f3 g4g8 d1d7 e8e6 b5d5 b7d8 d7a7",1900,"material"],["2bk4/p2pnr2/8/1B2Q1Bp/4P1q1/1P6/8/2KR4 b - - 0 1","g4f3","d1d7 c8d7 e5b8 d7c8 b8d6 c8d7 d6d7",1920,"mate4 sacrificio"],["1r6/3Nkp2/4pp2/3pq3/3R4/p2nP3/P1P1NPPP/1K3B1R w - - 0 1","b1a1","d3e1 d7b8 e5b8 d4b4 b8b4 c2c3 b4b2",1920,"mate4 sacrificio"],["2r1k2r/1pqbbppp/p3p1n1/4n3/3N4/3P2N1/PP2QPPP/R1B1KB1R w Qk - 0 1","h1g1","c7c1 a1c1 c8c1 e1d2 e7g5 e2e3 g5e3",1950,"horquilla enfilada sacrificio","e7b4 e8g8"],["6r1/1p2b2k/p3p3/4Pp1P/3np1rP/7R/1PP2P2/2R2K1Q w - - 0 1","c2c4","g4g1 h1g1 g8g1 f1g1 d4e2 g1f1 e2c1",1950,"horquilla enfilada sacrificio"],["1k6/P4br1/1PPR2p1/7p/4RP1b/8/3P4/5K2 b - - 0 1","b8a8","b6b7 a8a7 e4a4 a7b8 a4a8 b8c7 b7b8q",1990,"mate4 sacrificio"],["1kr5/1pq4p/4p3/1Q2p3/4n1p1/P7/3rN1PP/1R3R1K w - - 0 1","f1c1","c7c1 b1c1 c8c1 e2c1 d2d1 b5f1 d1f1",1990,"mate4 sacrificio"],["2r4k/2b3p1/p3p2p/8/1P6/3B3q/1PP2r2/3RR1K1 w - - 0 1","g1f2","c8f8 d3f5 f8f5 f2e2 h3f3 e2d2 c7f4 e1e3 f3e3",2040,"mate5"],["3k1r2/2Pn1p2/q4b2/pN2pBp1/P3P2p/5P1P/6P1/B1RR3K b - - 0 1","d8c8","f5d7 c8b7 c7c8q f8c8 d7c8 b7b8 c8a6 g5g4 c1c8",2040,"mate5"],["5k2/8/3qPp2/p1pP1P1r/Pp6/1r6/4RQ1p/3R3K w - - 0 1","e2c2","d6d5 d1d5 b3b1 h1g2 h2h1q g2g3 b1b3 c2c3 b3c3",2100,"horquilla sacrificio"],["3rr3/pp3pkP/4b1pB/2p5/n7/P2P2Q1/1PR2PB1/2N2K1R b - - 0 1","g7h8","g3e5 f7f6 e5f6 h8h7 f6g7",2120,"mate3"],["r2q3r/p1Nbpkbp/1pn2ppP/5P2/2BP1B2/P4N2/1PP2PP1/R2QK2R b KQ - 0 1","d7e6","c4e6 f7f8 h6g7 f8g7 f4h6",2120,"mate3"],["2Q1b1nr/p6p/kp1b1p2/3P2pP/P6P/1P2P3/1B4N1/R1K4R b - - 0 1","a6a5","b2c3 d6b4 c3b4 a5b4 c8c4 b4a5 b3b4",2140,"mate4"],["k1qN1R2/7r/1Q1p4/2p2p2/P6p/2P5/1P3B1P/1K6 b - - 0 1","h7e7","d8c6 c8f8 b6a6 e7a7 a6a7",2250,"mate3 sacrificio"],["r1b1qb2/1p1kpp1r/n2P1n1p/p1P5/8/P1N1PNP1/1P3P1P/R1BQKB1R b KQ - 0 1","b7b6","f1b5 d7d8 d6e7 d8c7 d1d6 c7b7 d6b6",2280,"mate4"]]/*FINPUZ*/.map(a=>({id:puzKey(a[0],a[1]),fen:a[0],om:a[1],sol:a[2].split(' '),r:a[3],th:a[4].split(' '),ok1:a[5]?a[5].split(' '):null}));
const PUZ_BY=Object.fromEntries(PUZ.map(p=>[p.id,p]));
const MORE=[];
const LEVELS=RUTA.concat(MORE);
const THN={mate1:'Mate en 1',mate2:'Mate en 2',mate3:'Mate en 3',mate4:'Mate en 4',mate5:'Mate en 5',horquilla:'Horquilla',clavada:'Clavada',enfilada:'Enfilada',descubierta:'Descubierta',sacrificio:'Sacrificio',colgada:'Pieza colgada',material:'Ganar material',final:'Final',coronacion:'Coronación'};
const FILT=[['all','Todos'],['mate','Mates'],['horquilla','Horquillas'],['clavada','Clavadas'],['enfilada','Enfiladas'],['descubierta','Descubiertas'],['sacrificio','Sacrificios'],['colgada','Piezas colgadas'],['material','Ganar material'],['final','Finales']];

// ---------- guardado ----------
const store={get(k,d){try{const v=localStorage.getItem('cm-'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('cm-'+k,JSON.stringify(v))}catch(e){if(!store.full){store.full=1;setTimeout(()=>{try{toast('No queda espacio en este navegador para guardar tu progreso. Haz una copia de seguridad y borra partidas antiguas.')}catch(e2){}},0)}}}};
// La app abierta en dos sitios a la vez (dos pestañas, o la app instalada y el navegador): cada una guarda lo suyo y la
// última pisaría lo que hiciste en la otra (monedas, partidas, progreso). Si la otra guarda algo, esta se pone al día
// al volver a ella (recargando, sin guardar encima) o, si estás mirando las dos, te avisa.
let storeStale=false;
function storeResync(){storeStale=false;try{bkDone=true}catch(e){}location.reload()}
addEventListener('storage',e=>{if(!e.key||!e.key.startsWith('cm-')||e.storageArea!==localStorage)return;if(/[?&]test\b/.test(location.search)&&!window.__cmMulti)return;
  if(!storeStale){storeStale=true;if(!document.hidden)try{toast('Has usado Ajedraco en otra ventana: al volver aquí se pondrá al día.')}catch(e2){}}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&storeStale)storeResync()});
let prog=store.get('prog',{});if(!prog.t)prog.t={};if(!prog.ex)prog.ex={};
let pst=store.get('puz',{});pst=Object.assign({r:1000,n:0,ok:0,st:0,best:0,seen:{},day:'',hist:[]},pst);
// Hasta la versión 2026.12.8, los desafíos se guardaban por su número en la lista de entonces (708): se pasan a su clave fija
if((pst.pv|0)<2){const V1='1ioms12,tr6wqn,1hs7gyk,1r9qwqc,1na0bku,1gjgu1x,4eegvo,10fk3u5,17i25p7,r578fs,1a99lpc,6bv27k,1g56ga7,15p91a0,1ugbrys,xa6qqj,1mawb8z,1vqw6em,1sptmzd,1qobix,1720hqc,1008wzi,ilwsz3,13ib22b,l3zku1,hwhrb2,1cylx2g,qrnch6,1b67ewd,uabex5,pj73v1,1h9h89s,t40xii,16ok9c3,pb5sar,163sq3j,64inn9,4nz0j1,1xek5x9,1fchr58,10lve31,l2l13k,piu7hj,9kbgfo,tdmfv,1h2fveq,3uiyet,nnfr6v,bgch8u,1di4hdi,15cnudh,1tb1jr1,k3idhk,15gjadh,1islyi7,1capgol,1ckty4h,15updmh,l55ycc,19fx682,15cyd2x,1f6f7cf,1rl0gmr,4ozw5m,42dk50,19l8omf,u7l4rv,1l92y7w,1252q57,4pc3jo,vimik4,1tm1iqc,axxiiy,1s0sujn,3b82d,5u0odm,11pdsxx,ycw8c9,1hkz134,faidxi,7cvfy4,qxh3dd,1vpadyg,1xjm1bq,1s2bacs,1io5gkg,177kwui,18lnpvg,1c9l414,1lws4gv,17csrbu,9pwe2e,1l7lkre,1xd4uc3,1gnjwyq,ipy3dc,1o03blp,yeb307,10xcd1t,1d7cjv9,mz9f56,i46mmh,1d5wey1,13vigjc,z7u5gk,12lwdis,1yb7yd6,qhyngf,ot7rg,miqv1f,14n00zj,1ct4pr9,p7dy78,gfhmlz,mfq5wp,larmhc,cfvyjq,1i2036b,35zqnr,dw6bhj,1c8gtrf,1qhnvjf,1bgj761,1eekgye,1zain4,opy0iy,md938o,1wp19yt,8ud0rd,4uwy3n,1xm9n9t,1t2owbu,vewftw,1u1yihk,1ct1iji,1b656un,18l1z3v,xozi1h,4mdh6m,1h7fxds,1cs77th,dgzisd,tgb3zp,2qgh5j,bs7s8x,h2l49a,1k04i3l,pr7nsy,61sjbe,thhb2u,1hoeifw,3tk2g6,rsxttd,1m67rb1,uatnpr,1gtn88b,tfo5b5,a6o3,1n0vzxm,1xt9jps,3x6rfp,vjcvek,1x3cmsu,1da27vw,17mo1li,19qvnc8,1jwp8el,1icetep,x83g94,znean0,1ejhs6a,kfbyy6,123fz4q,lhtvew,302jtu,smvmoy,mdg4aj,10nrld8,xalyos,4885ri,1jlk0je,1d9pk3h,10eje7c,uxbzbc,1uvyhoa,4h1j9m,1vyufqv,iceyj6,a3kyhp,wxaf1c,1rqclev,bzdrld,hg7w02,17wiybu,136gf53,13myrlo,2j5460,njbdbr,1le5q24,pi84qc,15cec15,1ue3hkl,1k9kv97,pyuhi2,1ttzauu,qqjgcu,tyrq1f,1pae2eo,1iuxkso,n08j4p,ksayvd,rp2fpw,1pq8ekj,ks2ymp,ufbhyu,1q3lsci,1aryn83,qdf7hv,4e9b70,1kjnief,jwa5pu,1tv6fjc,1x8b5en,220ef5,90p03h,8v7gbn,1wdz1x0,c3y9f0,1u28wts,1dsku7f,1xppr17,18f3bjc,coiymr,ear33t,n9z40a,u4k5qi,1um8tpo,it1o2p,10roicc,1asazt0,11ts1q2,1hkfnhr,zwvhjr,1sj8ub1,cw91ni,1lau57b,7p4sgx,1uf5xl8,ch4v4l,ht9qg5,1kazv17,yuh5ao,1yttqmt,12k3phl,k65fhm,uyjosy,18pcwsi,msrlk5,h6x4il,1opmj23,12uwf5f,61y51m,1smga0u,ux6xln,jy3amn,kadjbx,l29pcf,14jq4z9,ejnslo,1x7t0cg,j0nqb0,1wzfp66,1xedpew,1q7cxcx,d70z83,kdz7kf,1e2gakv,1dm3b3a,1nc68e4,1nghpr5,1a88prf,11uoij6,opn4tg,7tk7jm,1pen3jo,1yldq0n,1v279wv,11462gg,11ueid2,1jtifsa,12hlty4,guylal,1o2cvtv,1s7r0f7,17v1g0t,117890i,1vy5n50,zhfvg4,125be1b,dbdo59,ee7z34,yw1bna,3kgqkx,s0hfob,id0lvs,1t77tpv,oqsfa1,a9rfzo,p84z5t,1s3hvvl,1d88ffo,1p3itcx,11q1afy,4u8ijc,8hz49m,17y8d8p,12l0amu,8klv5b,2kx8t1,17mzm2o,nvv8um,17y9xto,1lza8on,1ym24ia,r7a60h,17pox1a,1g5mz7b,abn488,102wzm9,f6gwfp,1plptsu,13xw8ur,u3mriv,7wxzly,i96dq7,11qe6y0,7ip8ad,12o3m26,1q2ud24,1tir1m3,1rtai04,120qqza,14poosu,sq5xxm,sioerb,grp0yy,kk34t2,1yt4vog,87l1ve,qx635n,1scys08,1fxzfqq,163jtm9,1jd2jyp,1voc3wo,1fxpt4v,q7rf2e,ndoudb,1se96j0,ugmqu7,kgh1uk,1s2dx61,ug3km,1p7074z,9u8umv,1tf452i,7kczps,45y7ip,exr520,vkkevq,19kcwr9,yohitw,1jy0fi,cn6lbo,12c4rha,1ffm6te,n43tay,133ulnb,1ygwn83,b4lb3u,1v08qj5,seqxvj,88wdp8,10gv987,1188j0a,16xmlb4,orv2tx,1u1zl9r,v4oy1i,13jyr6v,3p5f6k,q8ypxy,1n87ktf,y5axw6,yljn10,1u8c97b,yphpzm,7xjq8e,m2x76c,1tbbu8q,se1ra1,1h0xowo,wntlce,15yiyfm,fbmam9,uudd7n,1oefc8b,1s7tu7p,1jmn19j,w6sey,oxntf1,1fvbgd,1x6rt31,io0405,16h0t3,1shw251,3k2erl,1ct1kgi,sd7x2v,bhtvwc,9epcor,agawns,1h12zhj,1tcn6bx,v20zl2,ogixqn,1kpqqzl,1lqz9ez,1uqnskm,15hp35f,1km7l6r,4inh0y,11vfhh6,1d99v62,aa3qlz,wl3qn9,y7xvun,xyv43f,1kegp3a,kxjurf,5bb3ct,vqqx49,16ceg0e,w2xmcf,svwkve,187ju11,9luia6,1aihq0w,w2bldc,1u1j73y,1skendq,167pcpa,s729fk,5dardd,1fu9ylk,1a46ax4,i0otw7,xqkhyr,rpswyv,1y5jgt8,13952ld,7k37yr,rrkl9h,10qp3l8,ssapfb,3ugsar,16av9cd,1cqgtan,1e4uqp8,8161h,1hj5bwv,1f5p1b1,japx2i,1agu90g,tfz0z5,r5jcgp,6y4e2e,sc7wrq,4iwjen,qgle3r,akumto,nh67ev,1adav5i,l9xpzp,nsamfx,12vpk1j,ckfew5,13hzl2,1qralkj,jtbg8t,kmzufn,18i3vdq,lz6ygp,152e10s,ojis4w,bj1ol6,1qjcxqe,4104mf,10v0zis,d2wpxy,1ie7hlw,1qezgg,1kc85qh,y8dbca,1d159l5,1qbqw07,46be2q,xfvq54,tnmbam,2f9e4g,9pdjof,14207s9,1yopz8a,1uxh4kq,g4zj2x,o11eiu,wknlna,lo122a,1ps3zbt,q0ucvm,1uu75tc,6sfulo,1ghvvh8,1kfryu1,4l3ppp,12l3o92,113w0ua,15n1366,63eniu,ka8zf2,1eppsck,1qk1pm4,q029u0,1ccl5g,qznb1q,s793a9,omt39s,1kg2yi5,1fxyrfm,1b2csr8,ucp4tg,179o24y,opmgu2,1kk3kyv,18hp4dy,tr26rf,s8gwns,ja88na,1ti7h18,pld0nk,vvmxay,1wnbl0r,1cqqvzu,2a9ml6,pwe00,1e66398,1gitaoo,1l40y77,1jdbz03,1jkb3ak,2bb5gd,ee0y4u,5fsijo,1vrswil,vna7my,1f38301,zxebsl,f51ih6,10wd8re,1qskfsr,gkp3z8,cofk6x,18skkxa,lzrfz,fxzkge,12c5f2f,t1w4kc,1bxk7tt,1tzcgaj,zdp8l5,y9dv1a,17eyog3,12kx49x,1qtf07h,1v95tgh,6gej93,5cxh7p,e5b1k6,1qx13a,qg3n7f,1r7ss0o,1d8hkvy,1vtir76,1p83pj7,v0p30q,8r5ta1,1bckcvc,1eamdfu,yfv7wn,ahsxti,poq48y,c2eqaj,1otog7h,dyjz88,1133tht,3pfnrr,o9wmjv,191n7cc,e54v5e,1aahld4,17p8yep,1sq404u,uzvomr,1dg1cj,1hx7bb1,lz3a1v,163ngmc,1dc2su,v6y5x2,vzhu54,lebt98,1oarq8z,1ekubj1,jlo9z3,1w77vcd,1wq33r8,1xygha6,n7hvp3,2444cr,1pfs4zq,ug9r1y,1r47xgh,su0r5o,130xvt7,yqjjrz,cdf06a,rmiibh,qsm5fj,17u51c6,10zm448,z7ngv6,4kzthi,1a8wkwu,n9r0n2,1pyh9db,1bj13c9,1w38ok9,1rj79xd,1sdpj2m,4uvu0o,1w4brbs,1vvcdd5,98aztl,oxbod2,1skxzkd,vc01zb,f3dn2i,95boxa,13dq22x,1trh9x3,172rrem,fhk07l,1cj1j02,1c7ncyh,1cowcvn,1791f0d,1eesxsx,1xsndrr,1si0046,1l5bn8j,1kcobly,4p5hjn,39007n,1lej9pg,zl3eov,1345kpv,4ycfch,1t20nh7,q257lj,biygqs,7lz1o1,2na31w,x7s7md,ybnw80,vl90u8,t9m195,1a170d2,29flij,1577dev,1a069xu,1ybyz5w,1uvhovj,hsunvh,1k8s7fv,560r78,16tbq4s,w0n1jc,1dulvgp,j9qt4a,16qmbpe,1fkr3kd,1fbyq21,o9rz5v,e09rol,1oh88gc,yr0rvf,49f5yq,1ubhrbi'.split(','),k=i=>V1[+i]&&PUZ_BY[V1[+i]]?V1[+i]:null,S={};
  for(const i in pst.seen){const n=/^\d+$/.test(i)?k(i):PUZ_BY[i]?i:null;if(n)S[n]=pst.seen[i]}pst.seen=S;
  pst.hist=(Array.isArray(pst.hist)?pst.hist:[]).map(h=>{const n=h&&(typeof h.id==='number'||/^\d+$/.test(h.id)?k(h.id):PUZ_BY[h.id]?h.id:null);return n?Object.assign({},h,{id:n}):null}).filter(Boolean);
  pst.pv=2;try{localStorage.setItem('cm-puz',JSON.stringify(pst))}catch(e){}}
let doneLines=store.get('lines',{});
try{const old=JSON.parse(localStorage.getItem('ajedrez-hechas')||'{}');for(const i in old)if(LES[i])doneLines[LES[i].t]=1}catch(e){}
let retoTh=store.get('retoTh','all');
let coach=Object.assign({elo:null,n:0,w:0,d:0,l:0,auto:false,deck:[]},store.get('coach',{}));
let games=store.get('games',[]);if(!Array.isArray(games))games=[];
const saveCoach=()=>store.set('coach',coach),saveGames=()=>store.set('games',games);
let game=null,live=store.get('qmode',false),liveMsg=null,livePre=null,qrec=store.get('qrec',{acc:0,pts:0});
const saveProg=()=>store.set('prog',prog),savePst=()=>store.set('puz',pst),saveLines=()=>store.set('lines',doneLines);

let prof=6,sf=null,sfState='loading',sfCur=null,sfQueue=null,sfLimit=-1,sfWait=null,lt=0,cfgPc=/[?&]test\b/.test(location.search)?'w':'r';// color: al azar si no eliges (las pruebas, blancas)
const OLD=[600,900,1100,1320,1500,1700,1900,2100,2300,2500,2800,3190];
const near=e=>PROF.reduce((b,x,i)=>Math.abs(x.elo-e)<Math.abs(PROF[b].elo-e)?i:b,0);
try{const e=store.get('profElo',null);if(e!=null)prof=near(+e);else{const p=localStorage.getItem('ajedrez-perfil');if(p!==null&&OLD[+p])prof=near(OLD[+p]);else if(!/[?&]test\b/.test(location.search)&&!localStorage.getItem('cm-games')&&!localStorage.getItem('cm-coach'))prof=near(800)}}catch(e){prof=6}
let pc='w',moves=[],keys=[],sel=-1,hint=null,busy=false,over=null,evalW=0,promo=null,reqId=0,pending=null,worker=null;
try{const s=JSON.parse(localStorage.getItem('ajedrez-cfg')||'{}');if(s.pc==='w'||s.pc==='b'||s.pc==='r'){cfgPc=s.pc;
  // antes de la v2, «blancas» era lo predeterminado: pasa a «al azar» (si de verdad eliges blancas, se guarda con v2 y se respeta)
  if(!s.v&&s.pc==='w'&&!/[?&]test\b/.test(location.search))cfgPc='r';pc=cfgPc==='b'?'b':'w'}}catch(e){}
function saveCfg(){store.set('profElo',PROF[prof].elo);try{localStorage.setItem('ajedrez-cfg',JSON.stringify({pc:cfgPc,v:2}))}catch(e){}}
let tab='play',act=null,gameExam=0,examProf=0;

// ---------- motores ----------
const WK='onmessage=function(e){var o=e.data;B=o.B.slice();T=o.T;CS=o.CS;EP=o.EP;HM=o.HM;ST=[];VR=o.VR||0;CRS=(o.CRS||[63,56,7,0]).slice();CK=(o.CK||[0,0]).slice();postMessage({id:o.id,r:o.h?rootHuman(o):root(o.d,o.ms,o.noise)})};';
// una sola URL para el código del motor: los workers se recrean a menudo (cada cancelación) y así no se acumulan
let engURL=null;const engUrl=()=>engURL||(engURL=URL.createObjectURL(new Blob([$('eng').textContent+'\n'+WK],{type:'text/javascript'})));
function mkWorker(){
  try{const w=new Worker(engUrl());
    w.onmessage=e=>{if(pending&&e.data.id===pending.id){const p=pending;pending=null;p.cb(e.data.r)}};
    w.onerror=ev=>{if(ev.preventDefault)ev.preventDefault();worker=null;if(pending)runLocal()};
    return w}catch(e){return null}}
let evW=null,evId=0,evT=null,evSkip=false,evSide='w';
function evMk(){try{const w=new Worker(engUrl());
  w.onmessage=e=>{if(!e.data||e.data.id!==evId)return;const r=e.data.r;if(!r||over||act)return;evalW=evSide==='w'?r.s:-r.s;render()};
  w.onerror=ev=>{if(ev.preventDefault)ev.preventDefault();evW=null};return w}catch(e){return null}}
function evalBg(){clearTimeout(evT);if(evSkip){evSkip=false;return}
  evT=setTimeout(()=>{if(act||!game||over||!legal().length)return;if(!evW)evW=evMk();if(!evW)return;evId++;evSide=T;
    evW.postMessage({id:evId,B:B.slice(),T,CS,EP,HM,VR,CRS:CRS.slice(),CK:CK.slice(),d:6,ms:400,noise:0})},150)}
let bFoc=-1,boom=null;
function srMove(m){if(m.fl===3)return 'enroque corto';if(m.fl===4)return 'enroque largo';let t=`${NAME[m.p.toLowerCase()]} ${m.c?'captura en':'a'} ${sqn(m.t)}`;if(m.pr)t+=`, corona ${NAME[m.pr.toLowerCase()]==='dama'?'en dama':'en '+NAME[m.pr.toLowerCase()]}`;return t}
function srSay(t){const e=$('sr');if(!e)return;clearTimeout(srSay.t);e.textContent='';srSay.t=setTimeout(()=>{e.textContent=t},60)}
function runLocal(){const p=pending;if(!p)return;setTimeout(()=>{if(pending!==p)return;const R=()=>p.msg.h?rootHuman(p.msg):root(p.msg.d,p.msg.ms,p.msg.noise);const r=p.st?withSaved(()=>{B=p.st.B.slice();T=p.st.T;CS=p.st.CS;EP=p.st.EP;HM=p.st.HM;ST=[];VR=p.st.VR||0;CRS=(p.st.CRS||[63,56,7,0]).slice();CK=(p.st.CK||[0,0]).slice();return R()}):R();if(pending!==p)return;pending=null;p.cb(r)},40)}
// 1) Stockfish rápido (WASM) si está junto a la página (GitHub Pages lo copia al publicar)
// 2) Versión JavaScript desde CDN, que funciona aunque el navegador bloquee WebAssembly
const SF_FILES=[{url:'stockfish/stockfish-19-lite-single.js',v:'wasm'},
  {url:'https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/stockfish-19-asm.js',v:'asm',blob:1},
  {url:'https://unpkg.com/stockfish@19.0.1/bin/stockfish-19-asm.js',v:'asm',blob:1}];
let sfVer='';
function sfLoad(i){
  let ok=false,w=null,to=0;
  const fail=()=>{if(ok)return;ok=true;clearTimeout(to);try{w&&w.terminate()}catch(e){}if(i+1<SF_FILES.length)sfLoad(i+1);else{sfState='failed';sfReady()}};
  const F=SF_FILES[i];
  try{w=F.blob?new Worker(URL.createObjectURL(new Blob(['importScripts('+JSON.stringify(F.url)+')'],{type:'text/javascript'}))):new Worker(F.url)}catch(e){fail();return}
  to=setTimeout(fail,F.blob?40000:15000);
  w.onerror=ev=>{if(ev.preventDefault)ev.preventDefault();if(!ok)fail();else if(w===sf){sfState='failed';sf=null;if(sfCur){const j=sfCur;sfCur=null;if(!j.dead)j.cb(null)}render()}};
  w.onmessage=e=>{const l=String(e.data);if(ok)return sfLine(l);if(l==='uciok'){ok=true;clearTimeout(to);sf=w;sfState='ready';sfVer=F.v;w.postMessage('setoption name Hash value 16');w.postMessage('isready');sfReady()}};
  w.postMessage('uci')}
function sfReady(){render();if(sfWait){const f=sfWait;sfWait=null;busy=false;f()}}
function sfLine(l){
  const j=sfCur;if(!j)return;
  if(l.startsWith('info')&&l.indexOf(' pv ')>0){const d=l.match(/ depth (\d+)/),cp=l.match(/ score cp (-?\d+)/),mt=l.match(/ score mate (-?\d+)/),mi=l.match(/ multipv (\d+)/),k=mi?+mi[1]:1;
    let s=null;if(cp)s=+cp[1];if(mt){const n=+mt[1];s=n>0?MATE-(2*n-1):-(MATE-2*Math.abs(n))}
    if(s!==null){const pv=l.split(' pv ')[1].trim().split(' ');(j.lines||(j.lines=[]))[k-1]={u:pv[0],s,pv:pv.slice(0,10)};if(k===1){j.s=s;if(d)j.d=+d[1]}}}
  else if(l.startsWith('bestmove')){sfCur=null;const mv=l.split(' ')[1];
    if(!j.dead){if(mv&&mv!=='(none)')j.cb({f:sqi(mv.slice(0,2)),t:sqi(mv.slice(2,4)),pr:mv[4]?(j.T==='w'?mv[4].toUpperCase():mv[4]):'',s:j.s||0,d:j.d||0,sf:1,lines:(j.lines||[]).filter(Boolean)});else j.cb(null)}
    if(sfQueue){const q=sfQueue;sfQueue=null;sfStart(q)}}}
let sfC960=0;
function sfStart(j){
  const lim=j.elo||0;const c9=j.c960?1:0;if(c9!==sfC960){sf.postMessage('setoption name UCI_Chess960 value '+(c9?'true':'false'));sfC960=c9}
  if(lim!==sfLimit){if(lim){sf.postMessage('setoption name UCI_LimitStrength value true');sf.postMessage('setoption name UCI_Elo value '+lim)}else sf.postMessage('setoption name UCI_LimitStrength value false');sfLimit=lim}
  const mp=j.mpv||1;if(mp!==sfMpv){sf.postMessage('setoption name MultiPV value '+mp);sfMpv=mp}
  const cap=j.cap?` movetime ${j.cap}`:'';
  sf.postMessage('position fen '+j.fen);sf.postMessage(j.wt!=null?`go wtime ${j.wt} btime ${j.bt} winc ${j.inc} binc ${j.inc}${cap}`:j.clock?`go wtime ${j.clock} btime ${j.clock} winc 600 binc 600${cap}`:'go movetime '+j.ms);sfCur=j}
let sfMpv=1;
function toFen(){
  let f='';for(let r=0;r<8;r++){let e=0;for(let c=0;c<8;c++){const p=B[r*8+c];if(!p)e++;else{if(e){f+=e;e=0}f+=p}}if(e)f+=e;if(r<7)f+='/'}
  const cs=csStr();
  return f+' '+T+' '+(cs||'-')+' '+(EP>=0?sqn(EP):'-')+' '+HM+' '+(Math.floor(moves.length/2)+1)}
function think(o,cb,st){
  if(o.sf&&sfState==='ready'&&sf){const j={fen:st?st.fen:toFen(),T:st?st.T:T,c960:(st?st.VR:VR)===1,elo:o.elo,ms:o.ms,mpv:o.mpv,clock:o.clock,wt:o.wt,bt:o.bt,inc:o.inc,cap:o.cap,cb};if(sfCur){sfCur.dead=true;sf.postMessage('stop');sfQueue=j}else sfStart(j);return}
  const id=++reqId;pending={id,cb,msg:o,st};if(worker)worker.postMessage(Object.assign({id},st?{B:st.B,T:st.T,CS:st.CS,EP:st.EP,HM:st.HM,VR:st.VR||0,CRS:st.CRS||[63,56,7,0],CK:st.CK||[0,0]}:{B:B.slice(),T,CS,EP,HM,VR,CRS:CRS.slice(),CK:CK.slice()},o));else runLocal()}
function cancel(){reqId++;lt++;sfWait=null;sfQueue=null;if(sfCur){sfCur.dead=true;try{sf.postMessage('stop')}catch(e){}}if(pending){pending=null;if(worker){worker.terminate();worker=mkWorker()}}busy=false}
function later(fn,ms){const my=lt;setTimeout(()=>{if(my===lt)fn()},ms)}
worker=mkWorker();

// ---------- utilidades ----------
const sqn=i=>'abcdefgh'[i&7]+(8-(i>>3));
const sqi=s=>'abcdefgh'.indexOf(s[0])+(8-+s[1])*8;
const uci=m=>sqn(m.f)+sqn(m.t)+(m.pr?m.pr.toLowerCase():'');
const key=()=>B.map(p=>p||'.').join('')+T+CS+EP+(VR===3?'c'+CK.join(''):'');
function san(m,L,SPm){const SPX=SPm||SP;
  let s;
  if(m.fl===3)s='O-O';else if(m.fl===4)s='O-O-O';
  else{const t=m.p.toLowerCase();s='';
    if(t!=='p'){s=SPX[t];const amb=L.filter(x=>x.p===m.p&&x.t===m.t&&x.f!==m.f);
      if(amb.length){const a=amb.some(x=>(x.f&7)===(m.f&7)),b=amb.some(x=>(x.f>>3)===(m.f>>3));
        s+=!a?'abcdefgh'[m.f&7]:!b?String(8-(m.f>>3)):sqn(m.f)}}
    if(m.c){if(t==='p')s+='abcdefgh'[m.f&7];s+='x'}
    s+=sqn(m.t);if(m.pr)s+='='+SPX[m.pr.toLowerCase()]}
  make(m);if(inCheck(T))s+=legal().length?'+':'#';unmake(m);
  return s}
function fmtEval(adv){
  if(Math.abs(adv)>MATE-1000){const n=Math.ceil((MATE-Math.abs(adv))/2);return adv>0?'Mate en '+n:'Mate en contra en '+n}
  const v=(adv/100).toFixed(1).replace('.',',');return (adv>0?'+':'')+v}
function loadStart(f){
  if(f){const p=f.trim().split(/\s+/);B=[];for(const ch of p[0].replace(/\//g,'')){if(/\d/.test(ch))for(let i=0;i<+ch;i++)B.push('');else B.push(ch)}
    T=p[1]||'w';parseCS(p[2]||'-');EP=p[3]&&p[3]!=='-'?sqi(p[3]):-1;HM=+(p[4]||0)}
  else{B=('rnbqkbnr'+'pppppppp').split('').concat(Array(32).fill(''),('PPPPPPPP'+'RNBQKBNR').split(''));T='w';CS=15;EP=-1;HM=0;VR=0;CRS=[63,56,7,0]}
  CK=[0,0];
  ST=[];moves=[];keys=[key()];sel=-1;hint=null;over=null;promo=null;evalW=0}
function uciMove(u){const f=sqi(u.slice(0,2)),t=sqi(u.slice(2,4));return legal().find(m=>m.f===f&&m.t===t&&(!m.pr||m.pr.toLowerCase()===(u[4]||'q')))}
function findMove(r){return legal().find(m=>m.f===r.f&&m.t===r.t&&(m.pr||'')===r.pr)}
function setHash(h){try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch(e){}}
const mateOf=e=>!e?0:e.mate||+((e.th||[]).find(t=>/^mate\d$/.test(t))||'mate0').slice(4);
const lineIdx=t=>LES.findIndex(l=>l.t===t);
const topicOf=(n,id)=>LEVELS.find(l=>l.n===n).temas.find(t=>t.id===id);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};

function checkEnd(){
  const L=legal();over=null;
  const vw=varWin(),vt=VR===2?'Rey en la colina':VR===3?'Tercer jaque':VR===4?'Rey explotado':VR===5?'Sin piezas ni jugadas':VR===6?'Horda aniquilada':'Fin';
  if(vw)over=isDuo()?`¡${vt}! Ganan las ${colN(vw)}.`:vw===pc?`¡${vt}! Has ganado.`:`${vt}. Gana la máquina.`;
  else if(!L.length)over=inCheck(T)?(isDuo()?`¡Jaque mate! Ganan las ${colN(T==='w'?'b':'w')}.`:T===pc?'Jaque mate. Gana la máquina.':'¡Jaque mate! Has ganado.'):'Tablas por rey ahogado.';
  else if(HM>=100)over='Tablas por la regla de los 50 movimientos.';
  else if(keys.filter(k=>k===keys[keys.length-1]).length>=3)over='Tablas por triple repetición.';
  else if(VR<2){const rest=B.filter(p=>p&&p.toLowerCase()!=='k');if(!rest.length||(rest.length===1&&/[nbNB]/.test(rest[0])))over='Tablas por material insuficiente.'}
  if(!act){
    if(over&&over.indexOf('Has ganado')>=0){evalW=pc==='w'?MATE:-MATE;if(gameExam){const e=prog.ex[gameExam]||{};e.g=1;prog.ex[gameExam]=e;saveProg();over+=' Has aprobado la partida del examen de la región '+gameExam+'.'}}
    if(over&&over.indexOf('Gana la máquina')>=0)evalW=pc==='w'?-MATE:MATE;
    if(over&&over.indexOf('Tablas')===0)evalW=0;
    if(over){recordGame();if(game&&game.quesometro&&!game.qdone)qFinish();if(game&&game.ant)antFinish()}}}
function applyMove(m){const L=legal();m.san=san(m,L);const sp=srMove(m);if(VR===4&&m.c){const r=m.t>>3,c=m.t&7,X=[m.t];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const q=(r+a)*8+c+b;if(r+a>=0&&r+a<8&&c+b>=0&&c+b<8&&B[q]&&!/p/i.test(B[q]))X.push(q)}boom={sq:X,t:Date.now()};setTimeout(()=>{if(boom&&Date.now()-boom.t>=650){boom=null;render()}},700)}make(m);moves.push(m);keys.push(key());sel=-1;hint=null;promo=null;repTrack(m);checkEnd();if(!act)evalBg();srSay(`${cOf(m.p)==='w'?'Blancas':'Negras'}: ${sp}.${over?' '+over:inCheck(T)?' Jaque.':''}`);if(game&&game.riv&&!act)rivHook(m);if(clk&&!act)clkMove(cOf(m.p));sfx(over?'end':inCheck(T)?'check':m.c?'capture':'move')}
// ---------- final de partida: primero se ve el tablero; luego, el resultado (que se puede plegar) ----------
let endV={g:null,min:false,t:0,d:0},endFx=!/[?&]test\b/.test(location.search);
function endShow(){
  if(endV.g!==game){endV={g:game,min:false,t:Date.now(),d:endFx?(/mate|colina|jaque/i.test(over||'')?1800:700):0};if(endV.d)setTimeout(()=>{if(endV.g===game&&over)render()},endV.d+40)}
  return Date.now()-endV.t<endV.d?'wait':endV.min?'min':'full'}
// ---------- iconos: un juego propio, del mismo estilo, en lugar de emojis (que cambian según el móvil) ----------
// Los de color son cosas (comida, regalos, trofeos); los de un color (currentColor) son marcas de estado o de categoría.
const ICO_MED={g:['#f2c230','#a87a12'],s:['#d6dbe1','#7f8893'],b:['#de9a60','#94562a'],n:['#e7e1d6','#b3a99b']};
const ICO={
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="15.5" r="1.6" fill="#fff" opacity=".85"/>',
  gift:'<rect x="5" y="12.5" width="14" height="8.5" rx="1.2" fill="#d9542f"/><rect x="3.5" y="8.5" width="17" height="4.5" rx="1.2" fill="#e8674a"/><rect x="10.6" y="8.5" width="2.8" height="12.5" fill="#ffd54a"/><path d="M12 8.5c-1.4-3.4-5.4-4.4-5.4-2S9.9 8.5 12 8.5zm0 0c1.4-3.4 5.4-4.4 5.4-2s-3.3 2-5.4 2z" fill="none" stroke="#e8b923" stroke-width="1.6" stroke-linejoin="round"/>',
  apple:'<path d="M12 7.6c-2-1.6-6.5-1.4-7 3.5-.4 4 2.3 9.4 5 9.4 1 0 1.3-.5 2-.5s1 .5 2 .5c2.7 0 5.4-5.4 5-9.4-.5-4.9-5-5.1-7-3.5z" fill="#e0483d"/><path d="M12 7.6V4.6" stroke="#7a4a2a" stroke-width="1.6" stroke-linecap="round"/><path d="M12.6 5.6c1-2 3.2-2.5 4.5-2-.6 1.8-2.6 2.6-4.5 2z" fill="#5fae4a"/><ellipse cx="8.6" cy="11.2" rx="1.1" ry="2" fill="#fff" opacity=".35"/>',
  fish:'<path d="M2.5 12c3-5 10-6.5 14 0-4 6.5-11 5-14 0z" fill="#4f9bd9"/><path d="M16 12l5-4.2v8.4z" fill="#3a7fc0"/><circle cx="7" cy="11" r="1.2" fill="#1c1410"/><path d="M10.6 9.4c1 1.6 1 3.6 0 5.2" stroke="#3a7fc0" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
  cake:'<path d="M3.5 13.6L20.5 9v10.5h-17z" fill="#f3d9a4"/><path d="M3.5 13.6L20.5 9v3.2L3.5 16.8z" fill="#f28cab"/><path d="M3.5 19.5h17" stroke="#c99a5b" stroke-width="1.4"/><circle cx="16.6" cy="7.4" r="2" fill="#d93a3a"/><path d="M16.6 5.4c.3-1.2 1-2 2-2.4" stroke="#5fae4a" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
  gold:'<path d="M12 7.6c-2-1.6-6.5-1.4-7 3.5-.4 4 2.3 9.4 5 9.4 1 0 1.3-.5 2-.5s1 .5 2 .5c2.7 0 5.4-5.4 5-9.4-.5-4.9-5-5.1-7-3.5z" fill="#f2c230" stroke="#c9961a" stroke-width="1"/><path d="M12 7.6V4.6" stroke="#7a4a2a" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="8.6" cy="11.2" rx="1.1" ry="2" fill="#fff" opacity=".5"/><path d="M19.5 2.3l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="#e8b923"/>',
  egg:'<path d="M12 3c3.6 0 6.5 6.2 6.5 10.3S15.6 21 12 21s-6.5-3.6-6.5-7.7S8.4 3 12 3z" fill="#f4ecd8" stroke="#b8a27a" stroke-width="1.2"/><circle cx="10" cy="10" r="1.4" fill="#d9b25a"/><circle cx="14.5" cy="14" r="1.8" fill="#d9b25a"/><circle cx="9.6" cy="16" r="1" fill="#d9b25a"/>',
  trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="#f2c230"/><path d="M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11" fill="none" stroke="#d9a520" stroke-width="1.6"/><rect x="10.8" y="13.5" width="2.4" height="3.5" fill="#d9a520"/><rect x="7.5" y="17" width="9" height="3" rx="1" fill="#a87a12"/><path d="M9.6 6v3" stroke="#fff3a8" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>',
  pawn:'<circle cx="12" cy="6.5" r="3" fill="currentColor"/><path d="M9.6 10.5h4.8l1.1 6h-7z" fill="currentColor"/><rect x="6.5" y="17.5" width="11" height="3" rx="1" fill="currentColor"/>',
  swords:'<path d="M5 4l10 10M19 4L9 14M7.5 15.5l-3 3M16.5 15.5l3 3M4 16l4 4M20 16l-4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  chart:'<path d="M4 20h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M5 16l4.5-4.5 3.5 3 6-7M15 7.5h4v4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  puzzle:'<path d="M5 8h3.2a2.3 2.3 0 1 1 4.6 0H16v3.2a2.3 2.3 0 1 1 0 4.6V19H5z" fill="currentColor"/>',
  book:'<path d="M3.5 5.5c2.6-1 5.8-1 8.5.8v13.2c-2.7-1.8-5.9-1.8-8.5-.8z" fill="currentColor"/><path d="M20.5 5.5c-2.6-1-5.8-1-8.5.8v13.2c2.7-1.8 5.9-1.8 8.5-.8z" fill="currentColor" opacity=".65"/>',
  crown:'<path d="M4 8l4 4 4-6.5 4 6.5 4-4-1.5 10h-13z" fill="currentColor"/><rect x="5.5" y="18.8" width="13" height="2" rx="1" fill="currentColor"/>',
  cap:'<path d="M12 4L2 9l10 5 10-5z" fill="currentColor"/><path d="M6 11.6v4c3 2.6 9 2.6 12 0v-4l-6 3z" fill="currentColor" opacity=".7"/><path d="M21 9v5.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  flame:'<path d="M12 2.5c1 3.5 5.5 6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.5 1.2-4 2.5-5 0 2 1 3 2 3-.5-3 0-6 1-9z" fill="currentColor"/>',
  flag:'<path d="M6.5 21V3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6.5 4.5h11l-2.6 4 2.6 4h-11z" fill="currentColor"/>',
  key:'<circle cx="8" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 12h9M18.2 12v3.4M15.4 12v2.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  door:'<path d="M6 21V10a6 6 0 0 1 12 0v11z" fill="currentColor"/><circle cx="14.6" cy="15" r="1.1" fill="#fff" opacity=".8"/>',
  heart:'<path d="M12 20.5s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7.3 4.5 4.5 0 0 1 20 10c0 5.7-8 10.5-8 10.5z" fill="currentColor"/>',
  scroll:'<path d="M7 4h10.5a2.5 2.5 0 0 1 0 5H17v9.5a2.5 2.5 0 0 1-2.5 2.5H6.5a2.5 2.5 0 0 1 0-5H7z" fill="currentColor"/><path d="M10 9.6h4.4M10 12.6h4.4" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>',
  shield:'<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z" fill="currentColor"/>'};
function ico(n,cls){let b=ICO[n];
  if(!b&&n&&n.startsWith('med-')){const [f,s]=ICO_MED[n[4]]||ICO_MED.n,r=n[4]==='n'?['#c9c1b4','#c9c1b4']:['#3f6fd9','#d9543f'];
    b=`<path d="M6 2.5h4.2L13 9.5H8.8z" fill="${r[0]}"/><path d="M18 2.5h-4.2L11 9.5h4.2z" fill="${r[1]}"/><circle cx="12" cy="15" r="6" fill="${f}" stroke="${s}" stroke-width="1.3"/>${n[4]==='n'?'':`<path d="M12 11.8l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="${s}" opacity=".6"/>`}`}
  return b?`<svg class="ico${cls?' '+cls:''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${b}</svg>`:''}
// ---------- sonidos (sintetizados, sin archivos) ----------
let snd=store.get('snd',true),actx=null;
function sfx(t){if(!snd)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();const n0=actx.currentTime;
  const tone=(f,d,ty,g,at)=>{const o=actx.createOscillator(),v=actx.createGain();o.type=ty;o.frequency.setValueAtTime(f,n0+at);v.gain.setValueAtTime(.0001,n0+at);v.gain.exponentialRampToValueAtTime(g,n0+at+.006);v.gain.exponentialRampToValueAtTime(.0001,n0+at+d);o.connect(v);v.connect(actx.destination);o.start(n0+at);o.stop(n0+at+d+.02)};
  const glide=(f0,f1,d,ty,g,at)=>{const o=actx.createOscillator(),v=actx.createGain();o.type=ty;o.frequency.setValueAtTime(f0,n0+at);o.frequency.exponentialRampToValueAtTime(f1,n0+at+d);v.gain.setValueAtTime(.0001,n0+at);v.gain.exponentialRampToValueAtTime(g,n0+at+.01);v.gain.exponentialRampToValueAtTime(.0001,n0+at+d);o.connect(v);v.connect(actx.destination);o.start(n0+at);o.stop(n0+at+d+.02)};
  if(t==='move')tone(240,.07,'triangle',.22,0);
  // la voz del dragón: un gorjeo contento, uno triste y el de nacer o crecer
  else if(t==='pet'){glide(880,1480,.09,'sine',.09,0);glide(1100,1760,.08,'sine',.07,.1)}
  else if(t==='petsad')glide(620,360,.28,'triangle',.1,0);
  else if(t==='hatch'){tone(300,.04,'square',.05,0);tone(260,.04,'square',.05,.08);glide(700,1400,.12,'sine',.1,.2);glide(900,1800,.12,'sine',.09,.34);glide(1200,2000,.18,'sine',.07,.48)}
  else if(t==='capture'){tone(170,.09,'square',.08,0);tone(115,.12,'triangle',.22,.015)}
  else if(t==='check'){tone(660,.08,'sine',.16,0);tone(880,.12,'sine',.14,.07)}
  else if(t==='end'){tone(523,.14,'sine',.15,0);tone(659,.14,'sine',.14,.11);tone(784,.3,'sine',.13,.22)}
  else if(t==='lv'){tone(523,.16,'triangle',.17,0);tone(659,.16,'triangle',.16,.1);tone(784,.16,'triangle',.16,.2);tone(1047,.45,'triangle',.15,.3);tone(1568,.5,'sine',.05,.3)}}catch(e){}}
// ---------- nombres de aperturas ----------
const OPN=[['e2e4','Apertura de peón de rey'],['d2d4','Apertura de peón de dama'],['c2c4','Apertura Inglesa'],['g1f3','Apertura Réti'],['f2f4','Apertura Bird'],['b2b3','Apertura Larsen'],['g2g3','Apertura del fianchetto'],['b1c3','Apertura Van Geet'],
 ['e2e4 e7e5','Juego abierto'],['e2e4 c7c5','Defensa Siciliana'],['e2e4 e7e6','Defensa Francesa'],['e2e4 c7c6','Defensa Caro-Kann'],['e2e4 d7d5','Defensa Escandinava'],['e2e4 g8f6','Defensa Alekhine'],['e2e4 d7d6','Defensa Pirc'],['e2e4 g7g6','Defensa Moderna'],['e2e4 b8c6','Defensa Nimzowitsch'],
 ['e2e4 e7e5 g1f3','Apertura del caballo de rey'],['e2e4 e7e5 g1f3 b8c6 f1c4','Apertura Italiana'],['e2e4 e7e5 g1f3 b8c6 f1c4 f8c5','Giuoco Piano'],['e2e4 e7e5 g1f3 b8c6 f1c4 g8f6','Defensa de los dos caballos'],
 ['e2e4 e7e5 g1f3 b8c6 f1b5','Ruy López (Española)'],['e2e4 e7e5 g1f3 b8c6 f1b5 a7a6','Ruy López: defensa Morphy'],['e2e4 e7e5 g1f3 b8c6 f1b5 g8f6','Ruy López: defensa Berlinesa'],['e2e4 e7e5 g1f3 b8c6 d2d4','Apertura Escocesa'],['e2e4 e7e5 g1f3 b8c6 b1c3','Apertura de los tres caballos'],['e2e4 e7e5 g1f3 b8c6 b1c3 g8f6','Apertura de los cuatro caballos'],
 ['e2e4 e7e5 g1f3 g8f6','Defensa Petrov'],['e2e4 e7e5 g1f3 d7d6','Defensa Philidor'],['e2e4 e7e5 f2f4','Gambito de Rey'],['e2e4 e7e5 f2f4 e5f4','Gambito de Rey aceptado'],['e2e4 e7e5 b1c3','Apertura Vienesa'],['e2e4 e7e5 f1c4','Apertura del alfil'],['e2e4 e7e5 d2d4 e5d4 c2c3','Gambito Danés'],['e2e4 e7e5 d1h5','Apertura Parham'],
 ['e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6','Siciliana Najdorf'],['e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 g7g6','Siciliana Dragón'],['e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g8f6 b1c3 e7e5','Siciliana Sveshnikov'],['e2e4 c7c5 c2c3','Siciliana Alapin'],['e2e4 c7c5 b1c3','Siciliana cerrada'],
 ['e2e4 e7e6 d2d4 d7d5 e4e5','Francesa: variante del avance'],['e2e4 e7e6 d2d4 d7d5 b1c3 f8b4','Francesa Winawer'],['e2e4 e7e6 d2d4 d7d5 b1d2','Francesa Tarrasch'],['e2e4 e7e6 d2d4 d7d5 e4d5','Francesa: variante del cambio'],
 ['e2e4 c7c6 d2d4 d7d5 e4e5','Caro-Kann: variante del avance'],['e2e4 c7c6 d2d4 d7d5 b1c3','Caro-Kann clásica'],['e2e4 c7c6 d2d4 d7d5 e4d5','Caro-Kann: variante del cambio'],
 ['d2d4 d7d5','Juego cerrado'],['d2d4 d7d5 c2c4','Gambito de Dama'],['d2d4 d7d5 c2c4 e7e6','Gambito de Dama Rehusado'],['d2d4 d7d5 c2c4 d5c4','Gambito de Dama Aceptado'],['d2d4 d7d5 c2c4 c7c6','Defensa Eslava'],['d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c4d5','Gambito de Dama: variante del Cambio'],
 ['d2d4 d7d5 c1f4','Sistema Londres'],['d2d4 g8f6 c1f4','Sistema Londres'],['d2d4 g8f6','Defensa india'],['d2d4 g8f6 c2c4 g7g6','Defensa India de Rey'],['d2d4 g8f6 c2c4 g7g6 b1c3 d7d5','Defensa Grünfeld'],['d2d4 g8f6 c2c4 e7e6 b1c3 f8b4','Defensa Nimzoindia'],['d2d4 g8f6 c2c4 e7e6 g1f3 b7b6','Defensa India de Dama'],['d2d4 g8f6 c2c4 c7c5','Defensa Benoni'],['d2d4 g8f6 c2c4 e7e6 g2g3','Apertura Catalana'],['d2d4 f7f5','Defensa Holandesa'],
 ['c2c4 e7e5','Inglesa: siciliana invertida']];
function openingOf(u){let best=null;for(const[k,n]of OPN){const p=k.split(' ');if(p.length<=u.length&&p.every((x,i)=>u[i]===x)&&(!best||p.length>best[0]))best=[p.length,n]}return best?best[1]:null}
// ---------- PGN ----------
const SPEN={n:'N',b:'B',r:'R',q:'Q',k:'K'};
function pgnOf(start,ucis,res,pcol,opp,date,tc,names,ev,vn){const VV=vn&&VARS[vn];
  const body=withSaved(()=>{setPos(start||START_FEN);if(VV&&VV.vr>1)VR=VV.vr;let o='',n=+(start||START_FEN).split(' ')[5]||1;
    ucis.forEach((u,i)=>{const m=uciMove(u);if(!m)return;const s=san(m,legal(),SPEN);if(T==='w')o+=n+'. ';else if(i===0)o+=n+'... ';o+=s+' ';if(T==='b')n++;make(m)});return o});
  const R=res==='w'?(pcol==='w'?'1-0':'0-1'):res==='l'?(pcol==='w'?'0-1':'1-0'):res==='d'?'1/2-1/2':'*',me='Tú',cm='Ajedraco '+opp;const WN=names?names[0]:pcol==='w'?me:cm,BN=names?names[1]:pcol==='w'?cm:me;
  const H=[['Event',ev?ev[0]:'Partida en Ajedraco'],['Site',ev?ev[1]:'Ajedraco'],['Date',(date||today()).split('-').map(x=>x.padStart(2,'0')).join('.')],['White',WN],['Black',BN],['Result',R]].concat(tc?[['TimeControl',(()=>{const[a,b]=tc.split('+');return a*60+'+'+b})()]]:[]).concat(VV&&VV.pgn?[['Variant',VV.pgn]]:[]).concat(start?[['SetUp','1'],['FEN',start]]:[]);
  return H.map(([k,v])=>`[${k} "${String(v).replace(/\\/g,'\\\\').replace(/"/g,'\\"')}"]`).join('\n')+'\n\n'+body+R}
// avisos que llegan solos (logros, misiones, metas…): en cola, de uno en uno, para que no se pisen
function toastQ(t){const q=toastQ.q||(toastQ.q=[]);if(!t||q.includes(t))return;q.push(t);if(!toastQ.on)toastQn()}
// los avisos directos (respuesta a lo que acabas de hacer) mandan: los de la cola esperan a que se vean enteros
function toastQn(){const q=toastQ.q||[];if(!q.length){toastQ.on=false;return}toastQ.on=true;const w=(toast.until||0)-Date.now();if(w>0){setTimeout(toastQn,w+150);return}toast(q.shift(),1);setTimeout(toastQn,2700)}
function toast(t,fromQ){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2600);if(!fromQ)toast.until=Date.now()+2600}
function copyText(t,msg,title){
  const fall=()=>{$('pgnTitle').textContent=title||'Tu partida en PGN';$('pgnBox').value=t;$('pgnDlg').hidden=false;$('pgnBox').select()};
  try{navigator.clipboard.writeText(t).then(()=>toast(msg||'Partida copiada en PGN. Pégala en Lichess o Chess.com para analizarla.'),fall)}catch(e){fall()}}
function pgnNow(){if(!game)return'';if(game.duo){const r=over?(over.indexOf('Ganan las blancas')>=0?'w':over.indexOf('Ganan las negras')>=0?'l':'d'):null;return pgnOf(game.start,moves.slice(game.base).map(uci),r,'w',0,game.date,game.tc,['Blancas','Negras'],null,game.var)}const res=over?(over.indexOf('Has ganado')>=0?'w':over.indexOf('Gana la máquina')>=0?'l':'d'):null;return pgnOf(game.start,moves.slice(game.base).map(uci),res,game.pc,game.opp,game.date,game.tc,null,null,game.var)}

// ---------- reloj ----------
const TCS=[[0,0],[180,2],[300,0],[600,0],[900,10]];
let tcI=store.get('tc',0);if(!TCS[tcI])tcI=0;
let clk=null; // {w,b: ms que quedan, inc, run: bando cuyo reloj corre, last: momento en que empezó a correr}
const tcName=i=>TCS[i][0]?`${TCS[i][0]/60}+${TCS[i][1]}`:'Sin reloj';
const clkRem=c=>!clk?0:clk[c]-(clk.run===c?Date.now()-clk.last:0);
function clkMove(mover){ // se llama justo después de una jugada de «mover»
  if(!clk||over&&clk.run==null)return;const now=Date.now();
  if(clk.run===mover){clk[mover]-=now-clk.last;clk[mover]+=clk.inc}
  clk.run=over?null:(mover==='w'?'b':'w');clk.last=now}
const fmtClk=ms=>{ms=Math.max(0,ms);if(ms<10000)return(ms/1000).toFixed(1).replace('.',',');const t=Math.ceil(ms/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const hasMate=c=>{const P=B.filter(p=>p&&cOf(p)===c&&p.toLowerCase()!=='k');return P.some(p=>'pqr'.includes(p.toLowerCase()))||P.length>=2};
function clkTick(){
  if(!clk||over||act||tab!=='play')return;
  for(const c of['w','b']){const el=$(c===boardBottom()?'clkMe':'clkOp');if(!el)continue;const r=clkRem(c);
    el.querySelector('b').textContent=fmtClk(r);el.classList.toggle('on',clk.run===c);el.classList.toggle('low',r<20000)}
  const c=clk.run;if(c&&clkRem(c)<=0){
    clk[c]=0;clk.run=null;cancel();busy=false;const other=c==='w'?'b':'w';
    if(isDuo())over=!hasMate(other)?`Tablas: se acabó el tiempo de las ${colN(c)}, pero las ${colN(other)} no tienen material para dar mate.`:`Se acabó el tiempo de las ${colN(c)}. Ganan las ${colN(other)}.`;
    else over=!hasMate(other)?(c===pc?'Tablas: se te acabó el tiempo, pero la máquina no tiene material para darte mate.':'Tablas: a la máquina se le acabó el tiempo, pero no tienes material para darle mate.')
      :(c===pc?'Se te acabó el tiempo. Gana la máquina.':'¡A la máquina se le acabó el tiempo! Has ganado.');
    if(over.indexOf('Has ganado')>=0)evalW=pc==='w'?MATE:-MATE;else if(over.indexOf('Gana la máquina')>=0)evalW=pc==='w'?-MATE:MATE;
    recordGame();sfx('end');render()}}
setInterval(clkTick,100);

// ---------- jugar desde una posición ----------
function fenError(f,end){
  const p=f.trim().split(/\s+/);if(!p[0])return 'Pega un FEN.';
  const rows=p[0].split('/');if(rows.length!==8)return 'El FEN debe tener 8 filas separadas por «/».';
  for(const r of rows){let n=0;for(const ch of r){if(/[1-8]/.test(ch))n+=+ch;else if(/[prnbqkPRNBQK]/.test(ch))n++;else return `Carácter no válido: «${ch}».`}if(n!==8)return 'Cada fila tiene que sumar 8 casillas.'}
  if(p.length<2)return 'Falta indicar quién mueve: «w» (blancas) o «b» (negras).';
  if(!/^[wb]$/.test(p[1]))return 'Quién mueve debe ser «w» (blancas) o «b» (negras).';
  return withSaved(()=>{setPos(f);
    if(B.filter(x=>x==='K').length!==1||B.filter(x=>x==='k').length!==1)return 'Tiene que haber exactamente un rey de cada color.';
    for(let i=0;i<8;i++)if(/[pP]/.test(B[i]||'')||/[pP]/.test(B[56+i]||''))return 'No puede haber peones en la primera ni en la última fila.';
    if(inCheck(T==='w'?'b':'w'))return 'El bando que no mueve está en jaque: esa posición es imposible.';
    if(!end&&!legal().length)return inCheck(T)?'Esa posición ya es jaque mate.':'Esa posición ya es tablas por ahogado.';
    return null})}
function playFrom(fen,side,label){
  if(!tourLeave())return false;
  abandon();
  cancel();clk=null;tab='play';act=null;gameExam=0;setHash('');
  loadStart(fen);pc=side;liveMsg=null;livePre=null;
  if(!(B[60]==='K'&&B[63]==='R'))CS&=~1;if(!(B[60]==='K'&&B[56]==='R'))CS&=~2;if(!(B[4]==='k'&&B[7]==='r'))CS&=~4;if(!(B[4]==='k'&&B[0]==='r'))CS&=~8;
  if(EP>=0&&(B[EP]||(T==='w'?!(EP>=16&&EP<24&&B[EP+8]==='p'):!(EP>=40&&EP<48&&B[EP-8]==='P'))))EP=-1;keys=[key()];
  game=newRecord(PROF[prof].elo,toFen(),0);game.from={fen:toFen(),side,label:label||'una posición'};
  render();window.scrollTo({top:0,behavior:'smooth'});if(T!==pc)engineMove();else livePreStart()}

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

// ---------- app instalable (en la web publicada) ----------
// En GitHub Pages: service worker para funcionar sin conexión y aviso para instalar. En Claude o en un archivo local, nada.
const onPages=/github\.io$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let instEv=null;
if(onPages&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;render()});
addEventListener('appinstalled',()=>{instEv=null;store.set('instNo','x');toast('¡Ajedraco instalada! Ya la tienes como una app.');render()});
function instCard(){
  const no=store.get('instNo','');if(!onPages||standalone()||no==='x'||(no&&dnum(today())-dnum(no)<30))return'';
  if(instEv)return`<h2>Instala Ajedraco</h2><p class="sub">Tenla como una app: con su icono, a pantalla completa y funcionando sin conexión.</p><div class="lact"><button class="btn pri" data-a="instgo">Instalar</button><button class="btn" data-a="instno">Ahora no</button></div>`;
  if(isIOS)return`<h2>Instala Ajedraco</h2><p class="sub">En iPhone o iPad: toca <b>Compartir</b> (el cuadrado con la flecha) y luego <b>Añadir a pantalla de inicio</b>. Funcionará como una app, también sin conexión.</p><div class="lact"><button class="btn" data-a="instno">Entendido</button></div>`;
  return''}

// ---------- pantalla encendida mientras juegas ----------
// En el móvil la pantalla se apaga sola mientras piensas una jugada larga. Mientras hay una partida en marcha o un
// ejercicio en el tablero, se pide al navegador que no la apague (Wake Lock); al acabar, al salir o al cambiar de app, se suelta.
let wlk=null,wlkWant=false;
function wakeSync(){
  const want=document.visibilityState==='visible'&&!!((tab==='play'&&!act&&game&&!over)||(act&&act.type!=='review'&&act.type!=='exp'));
  if(want===wlkWant)return;wlkWant=want;
  if(want){const W=navigator.wakeLock;if(!W||!W.request)return;W.request('screen').then(l=>{if(!wlkWant){l.release().catch(()=>{});return}wlk=l;l.addEventListener('release',()=>{if(wlk===l)wlk=null})}).catch(()=>{})}
  else if(wlk){const l=wlk;wlk=null;l.release().catch(()=>{})}}
// el navegador lo suelta al ocultar la página: al volver, se pide otra vez
document.addEventListener('visibilitychange',()=>{wlkWant=false;wlk=null;wakeSync()});
// ---------- variantes: Chess960, rey de la colina, tres jaques y niebla ----------
const VARS={'960':{n:'Chess960',vr:1,pgn:'Chess960',d:'Las piezas de atrás empiezan mezcladas (hay 960 posiciones posibles): se acabó la teoría de aperturas. Para enrocar, lleva el rey encima de su torre.'},
 koth:{n:'Rey de la colina',vr:2,pgn:'King of the Hill',d:'Además de con jaque mate, ganas si tu rey llega a una de las cuatro casillas del centro (d4, e4, d5 o e5).'},
 '3c':{n:'Tres jaques',vr:3,pgn:'Three-check',d:'Además de con jaque mate, ganas al dar tu tercer jaque. Cuida tu rey: cada jaque cuenta.'},
 atom:{n:'Atómico',vr:4,pgn:'Atomic',d:'Cada captura es una explosión: desaparecen la pieza que captura y todas las de alrededor menos los peones. Ganas si haces explotar al rey rival. Los reyes no capturan, y si están pegados no pueden darse jaque.'},
 anti:{n:'Pierde-gana',vr:5,pgn:'Antichess',d:'Gana quien se queda sin piezas o sin jugadas. Si puedes capturar, estás obligado. El rey es una pieza más (no hay jaque) y no se enroca.'},
 horde:{n:'Horda',vr:6,pgn:'Horde',fen:'rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1',d:'Las blancas tienen 36 peones y ningún rey; las negras, sus piezas de siempre. Las negras ganan si capturan todos los peones; las blancas, si dan jaque mate. Los peones de la primera fila también pueden avanzar dos.'},
 fog:{n:'Niebla',vr:0,d:'Solo ves las casillas a las que pueden llegar tus piezas: las del rival aparecen cuando entran en tu vista. La máquina sí lo ve todo, así que elige un nivel algo más bajo del habitual.'}};
let vari=store.get('vari','');if(!VARS[vari])vari='';
let varRec=store.get('varRec',{});if(!varRec||typeof varRec!=='object')varRec={};
// posición de Chess960 número n (0-959), con la numeración de Scharnagl (la 518 es la de siempre)
function fen960(n){const r=Array(8).fill('');let k=n;
  r[2*(k%4)+1]='b';k=Math.floor(k/4);r[2*(k%4)]='b';k=Math.floor(k/4);
  const free=()=>r.map((x,i)=>x?-1:i).filter(i=>i>=0);
  let f=free();r[f[k%6]]='q';k=Math.floor(k/6);
  const KN=[[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]][k];f=free();r[f[KN[0]]]='n';r[f[KN[1]]]='n';
  f=free();r[f[0]]='r';r[f[1]]='k';r[f[2]]='r';
  const L='abcdefgh',bk=r.join('');return `${bk}/pppppppp/8/8/8/8/PPPPPPPP/${bk.toUpperCase()} w ${L[f[2]].toUpperCase()+L[f[0]].toUpperCase()+L[f[2]]+L[f[0]]} - 0 1`}
const varOf=()=>tab==='play'&&!act&&game&&game.var?game.var:'';
// con la variante de la colina o de los tres jaques, Stockfish no sirve (no conoce esas reglas): juega el motor propio
const varProf=P=>VR>=2&&P.sf?{d:40,ms:P.elo>=2300?2500:P.elo>=2000?1800:P.elo>=1700?1200:900,noise:P.elo>=2300?0:P.elo>=2000?8:P.elo>=1700?20:35}:P;
// quién ha ganado por la variante (el que acaba de mover), o nadie
function varWin(){if(VR===2){const o=T==='w'?'b':'w';return HILL.includes(kingSq(o))?o:null}if(VR===3)return CK[0]>=3?'w':CK[1]>=3?'b':null;
  if(VR===4)return kingSq('w')<0?'b':kingSq('b')<0?'w':null;if(VR===5)return !pieceN(T)||!legal().length?T:null;if(VR===6)return !pieceN('w')?'b':null;return null}
// niebla: las casillas que ves (las tuyas y a las que pueden ir tus piezas; si te dan jaque, también quien te lo da)
const fogOn=()=>tab==='play'&&!act&&!!game&&game.var==='fog'&&!over&&!isDuo();
function fogVis(){const v=new Set(),t0=T;
  for(let s=0;s<64;s++)if(B[s]&&cOf(B[s])===pc)v.add(s);
  try{T=pc;for(const m of gen())v.add(m.t)}finally{T=t0}
  const k=kingSq(pc);if(k>=0&&inCheck(pc))for(let s=0;s<64;s++)if(B[s]&&cOf(B[s])!==pc&&attacksFrom(s).includes(k))v.add(s);
  return v}
function varCard(){const V=VARS[vari],R=vari&&varRec[vari];
  return V?`${V.d}${R&&(R.w+R.d+R.l)?` Tus partidas: +${R.w} =${R.d} −${R.l}.`:''} No cuenta para tu Elo.`:'Las reglas de siempre.'}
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
// ---------- tu Elo: inicial, previsión y evolución ----------
const ELO0=[[400,'Nunca he jugado'],[800,'Sé mover las piezas'],[1000,'Juego de vez en cuando'],[1200,'Juego a menudo (online)'],[1500,'Juego en un club']];
let eloUI=null;
const eloK=()=>coach.n<15?40:20;
function eloSet(v,quiet){v=Math.max(100,Math.min(2800,Math.round(v)));const first=coach.elo==null&&!coach.n;coach.elo=v;coach.seed=v;coach.eh=(coach.eh||[]).concat([{d:today(),e:v,s:1}]).slice(-100);eloUI=null;
  // la primera vez, la máquina pasa a jugar a tu nivel («Según tu Elo»): elegir «Nunca he jugado» y seguir contra 1500 no tendría sentido
  let now=false;if(first){coach.auto=true;if(!game||over||act||moves.length-(game.base||0)<2){prof=nearestProf(v);saveCfg();now=true}}
  saveCoach();if(!quiet)toast(`Tu Elo inicial: ${v}. Ahora sube o baja con cada partida.${first?` La máquina juega a tu nivel${now?'':' desde la próxima partida'}.`:''}`);render()}
// Bienvenida: la primera vez, una sola pregunta que ajusta tu Elo y el nivel de la máquina, y cómo se mueven las piezas
const helloNeed=()=>!/[?&]test\b/.test(location.search)&&!store.get('hello',0)&&coach.elo==null&&!coach.n&&!coach.skip&&!games.length;
// La primera vez: nace tu dragón (el huevo se abre), le pones nombre y te pregunta cuánto sabes (así la máquina juega a tu nivel).
// A quien ya usaba la app (Cheesmaster), una sola vez: el nombre nuevo y el nacimiento, sin preguntar el Elo.
let helloMode='new';
const ajdNeed=()=>!/[?&]test\b/.test(location.search)&&!store.get('ajd1',0)&&!helloNeed();
function helloShow(mode){helloMode=mode||'new';store.set('ajd1',1);store.set('greet',today());   // hoy ya os habéis saludado
  let el=$('helloDlg');if(!el){el=document.createElement('div');el.id='helloDlg';el.className='sheet';el.innerHTML='<div class="sheetIn" id="helloIn" role="dialog" aria-modal="true" aria-labelledby="helloT"></div>';document.body.appendChild(el)}
  el.hidden=false;document.body.classList.add('noscroll');helloStep(casStage()?'name':'egg')}
function helloStep(k){const I=$('helloIn'),old=helloMode==='old',nm=cas.pet.n||'';
  if(k==='egg'){I.innerHTML=`<div class="hatch"><span class="hegg">${casDragon(110)}</span></div><h2 id="helloT">${old?'Cheesmaster ahora se llama Ajedraco':'¡Mira, un huevo!'}</h2><p class="sub" style="margin:4px 0 12px">${old?'Y tiene protagonista: un dragón que juega a tu lado, te enseña y crece contigo. Su huevo se está moviendo…':'Algo se mueve dentro…'}</p><div class="lact"><button class="btn pri" data-hello="hatch">Ver qué pasa</button></div>`;
    I.querySelector('[data-hello]').focus();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    clearTimeout(helloStep.t);helloStep.t=setTimeout(()=>{if(!$('helloDlg').hidden&&I.querySelector('.hegg'))helloHatch()},2600);return}
  if(k==='name'){I.innerHTML=`<div class="hatch born">${casDragon(casStage()<=1?150:110,true)}</div><h2 id="helloT">${old&&nm?`¡Hola otra vez! Soy ${escH(nm)}`:'¡Hola! Soy tu dragón'}</h2>
      <p class="sub" style="margin:4px 0 10px">${old?'Desde ahora juego a tu lado, te enseño y crezco contigo: cuando aprendes, cuando subes de Elo y cuando cuidas el castillo.':'Voy a jugar a tu lado, enseñarte y crecer contigo.'} ${nm?'':'¿Cómo me llamas?'}</p>
      <label class="vh" for="helloNm">Nombre de tu dragón</label><input id="helloNm" class="rpgnm" maxlength="16" placeholder="Ponme nombre" autocomplete="off" spellcheck="false" value="${escH(nm)}">
      <p class="lab" style="margin:0 0 6px">¿Cómo soy?</p><div class="chips" role="group" aria-label="Su carácter" style="margin-bottom:12px">${PET_CH.map(([c,t,d])=>`<button class="chip${petChMain()===c?' on':''}" data-hello="ch-${c}" aria-pressed="${petChMain()===c}">${t}<small>&nbsp;· ${d}</small></button>`).join('')}</div>
      <div class="lact"><button class="btn pri" data-hello="nm">${old?'¡Vamos!':'Seguir'}</button></div>`;
    const f=$('helloNm');f.focus();f.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();helloClose('nm')}});return}
  if(k==='elo'){const N=cas.pet.n?escH(cas.pet.n):'tu dragón';I.innerHTML=`<div class="hrow">${casDragon(56,true)}<h2 id="helloT">¿Cuánto sabes de ajedrez?</h2></div><p class="sub" style="margin:4px 0 12px">Así ${cas.pet.n?N+' y la máquina':'la máquina'} jugarán a tu nivel desde la primera partida. Después tu Elo sube o baja solo con cada partida.</p>
    <div class="topics elo0">${ELO0.map(([v,t])=>`<button class="topic" data-hello="${v}"><span class="tick">${v}</span><span class="tt">${t}</span></button>`).join('')}</div>
    <p class="note" style="margin:12px 0">Para mover, toca una pieza y luego la casilla adonde va, o arrástrala.</p>
    <div class="lact"><button class="btn" data-hello="0">Ahora no</button></div>`;I.querySelector('[data-hello]').focus()}}
function helloHatch(){clearTimeout(helloStep.t);if(cas.pet.g<CAS_ST[1].g){cas.pet.g=CAS_ST[1].g;casSave()}sfx('hatch');helloStep('name')}
function helloClose(v){
  if(v==='hatch'){helloHatch();return}
  if(v&&v.startsWith('ch-')){const f=$('helloNm');if(f)cas.pet.n=f.value.replace(/[<>&"]/g,'').trim().slice(0,16);cas.pet.ch=v.slice(3);casSave();sfx('pet');helloStep('name');return}
  if(v==='nm'){const f=$('helloNm');if(f){cas.pet.n=f.value.replace(/[<>&"]/g,'').trim().slice(0,16);casSave()}
    if(helloMode==='new'){helloStep('elo');return}v=0;store.set('hello',1)}
  if(v==='pp'||v==='go'){const el=$('helloDlg');if(el)el.hidden=true;document.body.classList.remove('noscroll');if(v==='pp')ppStart(0,0);else render();return}
  clearTimeout(helloStep.t);store.set('hello',1);if(+v)eloSet(+v,+v===400&&typeof ppDone==='function'&&!ppDone());   // si sigue la hoja, sin aviso encima
  // quien nunca ha jugado: antes de la primera partida, ¿aprender a mover las piezas?
  if(+v===400&&typeof ppDone==='function'&&!ppDone()){const N=cas.pet.n?escH(cas.pet.n):'tu dragón';$('helloIn').innerHTML=`<div class="hrow">${casDragon(56,true)}<h2 id="helloT">¿Empezamos por lo básico?</h2></div><p class="sub" style="margin:4px 0 14px">Te enseño yo${cas.pet.n?`, ${N}`:''}: en ${PP.length} lecciones cortas aprendes cómo se mueve cada pieza, cómo se come, las jugadas especiales y a leer las jugadas. Son unos minutos.</p><div class="lact"><button class="btn pri" data-hello="pp">Sí, enséñame</button><button class="btn" data-hello="go">Prefiero jugar ya</button></div><p class="note" style="margin-top:12px">Las tienes siempre en la Ruta: «Primeros pasos».</p>`;$('helloIn').querySelector('[data-hello]').focus();return}
  const el=$('helloDlg');if(el)el.hidden=true;document.body.classList.remove('noscroll');render()}
document.addEventListener('click',e=>{const el=$('helloDlg');if(!el||el.hidden)return;const b=e.target.closest('#helloDlg [data-hello]');if(b){helloClose(b.dataset.hello);return}if(e.target===el)helloClose(0)});
document.addEventListener('keydown',e=>{const el=$('helloDlg');if(!el||el.hidden)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(el.querySelector('.hegg'))helloHatch();else if($('helloNm'))helloClose('nm');else helloClose(0);return}
  if(e.key==='Tab'){const B=[...el.querySelectorAll('[data-hello],input')],i=B.indexOf(document.activeElement);e.preventDefault();B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus()}},true);
function eloPreview(opp){
  if(coach.elo==null)return null;if(coach.seed==null&&coach.n<5)return{prov:5-coach.n};
  const E=1/(1+Math.pow(10,(opp-coach.elo)/400)),K=eloK();return{w:Math.round(K*(1-E)),d:Math.round(K*(.5-E)),l:Math.round(K*E)}}
function eloChart(){
  const H=(coach.eh||[]).filter(x=>x&&typeof x.e==='number').slice(-40);if(H.length<2)return'';
  const W=300,Hh=70,es=H.map(h=>h.e),mn=Math.min(...es),mx=Math.max(...es),sp=Math.max(40,mx-mn),lo=mn-(sp-(mx-mn))/2;
  const pt=(h,i)=>[(i/(H.length-1)*(W-8)+4).toFixed(1),(Hh-6-(h.e-lo)/sp*(Hh-12)).toFixed(1)];
  const path=H.map((h,i)=>(i?'L':'M')+pt(h,i).join(' ')).join(' '),last=pt(H[H.length-1],H.length-1),d=H[H.length-1].e-H[0].e;
  return`<div class="eloch"><svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img" aria-label="Evolución de tu Elo: de ${H[0].e} a ${H[H.length-1].e}"><path d="${path}" fill="none" stroke="var(--acc2)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="${last[0]}" cy="${last[1]}" r="3.5" fill="var(--acc2)"/></svg>
    <div class="elochl"><span>${H.length===(coach.eh||[]).length&&H[0].s?'Inicio':'Hace '+(H.length-1)+' partidas'}: ${H[0].e}</span><span>Máx. ${mx}</span><span>Ahora: <b>${H[H.length-1].e}</b> <b class="${d>=0?'up':'down'}">${d>=0?'+':''}${d}</b></span></div></div>`}
function eloChooser(){
  return`<p class="sub" style="margin:4px 0 10px">${coach.n?'Ajusta tu Elo. A partir de aquí sigue subiendo o bajando con cada partida.':'¿Con qué Elo empiezas? Después sube o baja con cada partida normal contra la máquina.'}</p><div class="topics elo0">${ELO0.map(([v,t])=>`<button class="topic" data-a="eloset" data-v="${v}"><span class="tick">${v}</span><span class="tt">${t}</span></button>`).join('')}</div>
    <div class="elorow"><input id="eloIn" type="number" inputmode="numeric" min="100" max="2800" placeholder="Mi Elo de Lichess, Chess.com o FIDE"><button class="btn" data-a="elonum">Usar</button></div><p class="warn" id="eloErr" hidden></p>
    <div class="lact">${coach.n||coach.elo!=null?btn('elox','Cancelar'):`<button class="chip" data-a="eloskip">No lo sé: calcúlalo con mis 5 primeras partidas</button>`}</div>`}

// ---------- Catador: valoración instantánea de cada jugada ----------
const QPTS={brillante:5,mejor:3,'':2,impre:1,error:0,grave:0,dec:0,forz:0};
// los puntos salen de las notas de las jugadas que siguen en el tablero (deshacer no deja sumar dos veces)
function qRecalc(){if(!game||!game.q)return;const q=game.q;q.pts=0;q.acc=[];q.st=0;q.best=0;q.n={brillante:0,mejor:0,'':0,impre:0,error:0,grave:0};
  for(const m of moves.slice(game.base)){if(cOf(m.p)!==pc||m.mark==null||m.mark==='dec'||m.mark==='forz')continue;q.pts+=QPTS[m.mark];q.n[m.mark]++;q.acc.push(m.qa);if(m.mark==='brillante'||m.mark==='mejor'||m.mark===''){q.st++;q.best=Math.max(q.best,q.st)}else q.st=0}}
function qFinish(){const q=game.q;game.qdone=true;const a=avg(q.acc);q.final=a;
  q.rec=a!=null&&q.acc.length>=5&&(a>qrec.acc||q.pts>qrec.pts);if(q.acc.length>=5){qrec={acc:Math.max(qrec.acc,a||0),pts:Math.max(qrec.pts,q.pts)};store.set('qrec',qrec)}}
// ---------- partida con un amigo (en el mismo móvil) ----------
let duo=store.get('duo',false),duoRot=store.get('duoRot',true);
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
   win:['Cuidado: aquí cada error se paga.'],lose:['Por fin, un rival de verdad.'],endW:['Sigue entrenando. Te espero aquí.'],endL:['Has ganado la liga. Eres el campeón de Ajedraco.'],draw:['Tablas contra mí: eso dice mucho de ti.']}}];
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
// ---------- el clon: una máquina con las aperturas, el nivel y el estilo de un jugador ----------
// Se saca de sus partidas: libro de aperturas (cada posición de sus 10 primeras jugadas con lo que jugó y cuántas veces),
// Elo medio, gustos (capturas, jaques, peones, dama pronto, cambios, ataque al rey, enroque) y, en tu clon, tu ritmo de errores graves.
let clones=store.get('clones',[]);if(!Array.isArray(clones))clones=[];clones=clones.filter(c=>c&&typeof c==='object'&&c.id&&c.tree);
const CLONE_MAX=6,saveClones=()=>store.set('clones',clones);
let clUI={site:store.get('clSite','lichess'),user:'',busy:false,err:'',msg:''};
const CL_COL=['#8e44ad','#16a085','#d35400','#2c3e50','#c0392b','#27ae60','#2980b9','#7f8c8d'];
const CL_TR={cap:'Le encanta capturar',chk:'Da muchos jaques',pawn:'Avanza mucho los peones',q:'Saca pronto la dama',trade:'Cambia piezas a menudo',att:'Va a por el rey',dev:'Enroca pronto',late:'Enroca tarde'};
// fase de la partida: final con poco material, apertura las 10 primeras jugadas, si no, medio juego
function phOf(ply){let np=0;for(const p of B)if(p&&!/[pk]/i.test(p))np+=VBV[p.toLowerCase()];return np<=26?'f':ply<20?'a':'m'}
const pzv=p=>p?VBV[p.toLowerCase()]:0;
// intercambio en una casilla: lo que gana el bando que mueve si empieza a capturar ahí con su pieza de menos valor (0 si no le conviene)
function seeAt(sq,d){if((d||0)>12)return 0;const L=legal().filter(m=>m.t===sq&&m.c&&m.rf==null);if(!L.length)return 0;
  const m=L.reduce((a,b)=>pzv(a.p)<=pzv(b.p)?a:b),g=pzv(m.c)+(m.pr?pzv(m.pr)-1:0);make(m);const r=g-seeAt(sq,(d||0)+1);unmake(m);return Math.max(0,r)}
// lo mejor que puede ganar ya el bando que mueve: material (capturas y coronaciones) y si tiene mate en una
function thrMax(){let g=0,mate=false,bm=null,mm=null;const op=T==='w'?'b':'w';
  for(const m of legal()){make(m);if(m.c||m.pr){const x=pzv(m.c)+(m.pr?pzv(m.pr)-1:0)-seeAt(m.t);if(x>g){g=x;bm=m}}if(!mate&&inCheck(op)&&!legal().length){mate=true;mm=m}unmake(m)}
  return{g,mate,m:mm||bm}}
// sus amenazas, una por jugada: mates en una y capturas o coronaciones que ganan al menos 2 (una pieza menor, la calidad…)
function thrList(){const op=T==='w'?'b':'w',L=legal(),M=new Map();
  for(const m of L){const k=m.f+'-'+m.t;make(m);let mate=inCheck(op)&&!legal().length,gain=0;
    if(!mate&&(m.c||m.pr))gain=pzv(m.c)+(m.pr?pzv(m.pr)-1:0)-seeAt(m.t);unmake(m);
    const o=M.get(k);if(mate){M.set(k,{f:m.f,t:m.t,k,kind:'mate',g:'mate',gain:99,san:san(m,L),p:m.p,c:m.c||''});continue}
    if(gain>=2&&(!o||o.gain<gain))M.set(k,{f:m.f,t:m.t,k,kind:'mat',g:'t'+m.t,gain,san:san(m,L),p:m.p,c:m.c||'',pr:m.pr||''})}
  return[...M.values()]}
function cloneFrom(gs,elo0){// gs: [{start,mv:[uci],me,elo,an?}]
  const tree={},S={n:0,cap:0,chk:0,pawn:0,q10:0,att:0,trade:0,cast:[],g:0},elos=[],ops={w:{},b:{}};let gr=0,own=0;const EPC={a:[0,0,0,0,0],m:[0,0,0,0,0],f:[0,0,0,0,0]};let epN=0;
  for(const g of gs){if(!g.mv||g.mv.length<8)continue;S.g++;if(g.elo)elos.push(g.elo);
    if(!g.start){const o=openingOf(g.mv.slice(0,8));if(o)ops[g.me][o]=(ops[g.me][o]||0)+1}
    withSaved(()=>{try{setPos(g.start||START_FEN)}catch(e){return}let n=0,cs=0;
      for(let i=0;i<g.mv.length;i++){const u=g.mv[i],m=uciMove(u);if(!m)break;const mine=T===g.me;
        if(mine&&g.an&&g.an.done&&g.an.ev[i]&&g.an.ev[i+1]){const e=g.an.ev,d=u===e[i].b?0:Math.max(0,Wp(cpOf(e[i].s))-Wp(cpOf(-e[i+1].s)));EPC[phOf(i)][d<2?0:d<5?1:d<10?2:d<15?3:4]++;epN++}
        if(mine&&i<20&&!g.start){const k=key(),t=tree[k]||(tree[k]={});t[u]=(t[u]||0)+1}
        if(mine&&i<80){n++;S.n++;const P=m.p.toLowerCase();
          if(m.c){S.cap++;if(VBV[m.c.toLowerCase()]===VBV[P]&&P!=='p')S.trade++}
          if(P==='p'&&i>=6)S.pawn++;if(P==='q'&&n<=10)S.q10++;if(P==='k'&&Math.abs(m.t-m.f)===2&&!cs)cs=n;
          make(m);if(inCheck(T))S.chk++;const k=B.indexOf(T==='w'?'K':'k');if(k>=0&&P!=='k'&&Math.max(Math.abs((k>>3)-(m.t>>3)),Math.abs((k&7)-(m.t&7)))<=2)S.att++;unmake(m)}
        make(m)}
      S.cast.push(cs||99)});
    if(g.an&&g.an.done){g.an.cls.forEach(c=>{if(c&&c.side===g.me){own++;if(c.c==='grave')gr++}})}}
  const r=x=>S.n?x/S.n:0,ca=S.cast.length?S.cast.slice().sort((a,b)=>a-b)[S.cast.length>>1]:99;
  const sty={};
  if(r(S.cap)>.24)sty.cap=2;else if(r(S.cap)>.2)sty.cap=1;
  if(r(S.chk)>.08)sty.chk=2;else if(r(S.chk)>.055)sty.chk=1;
  if(r(S.pawn)>.34)sty.pawn=2;else if(r(S.pawn)>.29)sty.pawn=1;
  if(S.g&&S.q10/S.g>=2)sty.q=2;else if(S.g&&S.q10/S.g>=1.2)sty.q=1;
  if(S.cap>=5&&S.trade/S.cap>=.3)sty.trade=1;
  if(r(S.att)>.18)sty.att=2;else if(r(S.att)>.13)sty.att=1;
  if(ca<=7)sty.dev=1;
  const tr=Object.keys(sty).map(k=>CL_TR[k]);if(ca>=14)tr.push(CL_TR.late);
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,2);
  // el libro, como mucho 900 posiciones (las más repetidas)
  let ks=Object.keys(tree);if(ks.length>900){ks.sort((a,b)=>Object.values(tree[b]).reduce((x,y)=>x+y,0)-Object.values(tree[a]).reduce((x,y)=>x+y,0));const T2={};ks.slice(0,900).forEach(k=>T2[k]=tree[k]);ks=T2}else ks=tree;
  const elo=elos.length?Math.round(elos.reduce((a,b)=>a+b,0)/elos.length):elo0||1200;
  return{tree:ks,sty,tr,op:{w:top(ops.w),b:top(ops.b)},elo:Math.max(400,Math.min(2800,elo)),ng:S.g,err:own>=30?Math.min(.12,gr/own):0,ep:epN>=60?EPC:null}}
// tu clon: se rehace cuando cambian tus partidas
let meClone=null,meCloneK='';
function myClone(){const gs=games.filter(g=>g.moves&&g.moves.length>=8),k=gs.length+':'+(gs[0]?gs[0].id:0)+':'+gs.filter(g=>g.an&&g.an.done).length;
  if(gs.length<3)return null;if(k===meCloneK&&meClone)return meClone;
  const c=cloneFrom(gs.map(g=>({start:g.start,mv:g.moves,me:g.pc,elo:null,an:g.an})),coach.elo!=null?coach.elo:1200);
  meClone=Object.assign(c,{id:'c:me',src:'me',user:'',n:'Tu clon',c:'#455a64'});meCloneK=k;return meClone}
const CL_S=(c)=>c.src==='me'?{hi:['Soy tu clon: tus aperturas, tu nivel y tus manías. A ver quién gana.'],cap:['Eso lo habrías hecho tú.','Te conozco: sabía que harías eso.'],lost:['Vaya… eso no lo hago nunca.'],
  win:['Así juegas tú cuando vas ganando.'],lose:['¿Desde cuándo juegas tan bien?'],endW:['Te he ganado con tus propias armas.'],endL:['Has superado a tu clon: has mejorado.'],draw:['Tablas. Lógico: somos iguales.']}
 :{hi:[`Soy el clon de ${c.user}: sus aperturas, su nivel y su estilo.`],cap:[`${c.user} también se la habría comido.`],lost:['Eso no salía en sus partidas.'],
  win:[`Así gana ${c.user}.`],lose:['Hmm, esto no lo tenía previsto.'],endW:[`Así juega ${c.user}.`],endL:[`Le has ganado al clon de ${c.user}. ¿Te atreves con el de verdad?`],draw:['Tablas. Bien defendido.']};
function cloneR(id){const c=id==='c:me'?myClone():clones.find(x=>x.id===id);if(!c)return null;
  return{id:c.id,n:c.n,elo:c.elo,tag:'Clon',c:c.c,sty:Object.keys(c.sty||{}).length?c.sty:null,tree:c.tree,err:c.err||0,clone:true,src:c.src,user:c.user,ng:c.ng,tr:c.tr||[],op:c.op||{w:[],b:[]},
    ep:c.ep||null,d:c.src==='me'?(c.ep?`Juega tus aperturas, con tu estilo y con tus fallos, sacados de ${c.ng} partidas tuyas.`:`Juega tus aperturas, a tu nivel (${c.elo} Elo) y con tu estilo, sacados de ${c.ng} partidas tuyas.`):`Juega las aperturas de ${c.user}, a su nivel (${c.elo} Elo) y con su estilo, sacados de sus ${c.ng} últimas partidas en ${SRCN[c.src]}.`,s:CL_S(c)}}
function cloneSel(){const ids=['c:me'].concat(clones.map(c=>c.id));const id=ids.includes(rivSt.csel)?rivSt.csel:null;return(id&&cloneR(id))||cloneR('c:me')||(clones[0]&&cloneR(clones[0].id))}
// libro del clon: lo que jugó en esa posición, con la misma frecuencia
function cloneBook(R){if(!R.tree||game.start||moves.length>=24)return null;const t=R.tree[key()];if(!t)return null;
  const E=Object.entries(t),tot=E.reduce((a,e)=>a+e[1],0);let x=Math.random()*tot;for(const[u,n]of E){x-=n;if(x<=0)return uciMove(u)}return uciMove(E[0][0])}
// tu clon: Stockfish a plena potencia elige entre sus 5 mejores jugadas la que pierde lo mismo que perderías tú, según cómo repartes
// tus jugadas (perfectas, pequeños fallos, errores y errores graves) en esa fase. Si le toca un error grave y ninguna de sus líneas lo es,
// deja algo colgando, como haría una persona.
const TW_LO=[0,2,5,10,15],TW_HI=[2,5,10,15,101];
function twinBin(ep){const ph=phOf(moves.length),C=ep[ph].reduce((a,b)=>a+b,0)>=15?ep[ph]:[0,1,2,3,4].map(j=>ep.a[j]+ep.m[j]+ep.f[j]);
  let x=Math.random()*C.reduce((a,b)=>a+b,0);for(let j=0;j<5;j++){x-=C[j];if(x<0)return j}return 0}
function hangPick(bin){const L=legal(),out=[],mt=[];
  for(const m of L){if(m.rf!=null)continue;const own=pzv(m.c)+(m.pr?pzv(m.pr)-1:0);make(m);const R=thrMax();unmake(m);
    if(R.mate){mt.push(m);continue}const net=R.g-own;if(bin===4?net>=3:net>=1&&net<=2)out.push(m)}
  const C=out.length?out:bin===4?mt:[];return C.length?C[Math.floor(Math.random()*C.length)]:null}
function twinPick(r,ep,sty){
  if(!r||!r.lines||!r.lines.length)return r;const bin=twinBin(ep);if(!bin)return sty?styPick(r,sty):r;
  const w0=Wp(cpOf(r.lines[0].s)),D=r.lines.map(l=>({u:l.u,d:w0-Wp(cpOf(l.s))})).filter(x=>x.d>0);
  let c=D.filter(x=>x.d>=TW_LO[bin]&&x.d<TW_HI[bin]);
  if(!c.length&&bin>=3){const h=hangPick(bin);if(h)return Object.assign({},r,{f:h.f,t:h.t,pr:h.pr||'',tw:bin})}
  if(!c.length)c=D.filter(x=>x.d<TW_HI[bin]).sort((a,b)=>b.d-a.d).slice(0,1);
  if(!c.length)return r;const m=uciMove(c[Math.floor(Math.random()*c.length)].u);return m?Object.assign({},r,{f:m.f,t:m.t,pr:m.pr||'',tw:bin}):r}
const PHN={a:'la apertura',m:'el medio juego',f:'el final'};
function epTxt(ep){const t=k=>ep[k].reduce((a,b)=>a+b,0),e=k=>ep[k][3]+ep[k][4],N=t('a')+t('m')+t('f'),E=e('a')+e('m')+e('f');if(!N)return'';
  const ph=['a','m','f'].filter(k=>t(k)>=15&&e(k)).sort((x,y)=>e(y)/t(y)-e(x)/t(x))[0];
  return E?`Se equivoca como tú: un error cada ${Math.max(1,Math.round(N/E))} jugadas${ph?`, sobre todo en ${PHN[ph]}`:''}.`:'Como tú, casi nunca comete errores.'}
// a veces, como el jugador, se equivoca: una de las otras líneas que pierde entre 0,8 y 4 peones
function errPick(r){if(!r||!r.lines||r.lines.length<2)return r;const s0=r.lines[0].s,c=r.lines.find(l=>s0-l.s>=80&&s0-l.s<=400);if(!c)return r;const m=uciMove(c.u);return m?Object.assign({},r,{f:m.f,t:m.t,pr:m.pr||''}):r}
async function cloneMake(){
  if(clUI.busy)return;const u=clUI.user.trim(),site=clUI.site;clUI.err='';clUI.msg='';
  if(!/^[\w-]{2,30}$/.test(u)){clUI.err=`Escribe el nombre de usuario de ${SRCN[site]}.`;render();return}
  clUI.busy=true;render();let list;
  try{list=site==='lichess'?await impLichess(u,30):await impChesscom(u,30)}
  catch(e){clUI.busy=false;clUI.err=e==='net'||typeof e!=='string'?`No se ha podido conectar con ${SRCN[site]}. `+(onPages?'Comprueba tu conexión.':'Esta versión no tiene acceso a internet: abre Ajedraco en su web.'):e;render();return}
  const gs=[];for(const o of list){const mv=impGame(o);if(mv&&mv.length>=8)gs.push({start:o.start&&o.start.split(' ')[0]!==START_FEN.split(' ')[0]?o.start:null,mv,me:o.me,elo:o.me==='w'?o.welo:o.belo})}
  clUI.busy=false;if(gs.length<3){clUI.err=`Hacen falta al menos 3 partidas terminadas de «${escH(u)}» en ${SRCN[site]}.`;render();return}
  const c=cloneFrom(gs,1500),id='c:'+site+':'+u.toLowerCase(),old=clones.findIndex(x=>x.id===id);
  Object.assign(c,{id,src:site,user:String(list[0]&&(list[0].me==='w'?list[0].white:list[0].black)||u).replace(/[^\w-]/g,'').slice(0,30)||u,date:today()});c.n=c.user;c.c=CL_COL[parseInt(hashStr(id),36)%CL_COL.length];
  if(old>=0)clones.splice(old,1);clones.unshift(c);if(clones.length>CLONE_MAX)clones=clones.slice(0,CLONE_MAX);
  rivSt.csel=id;rivSave();saveClones();clUI.user='';clUI.msg=`Clon de ${c.user} listo: ${c.ng} partidas, ${c.elo} Elo.`;render()}
function cloneCard(){
  const me=myClone(),S=cloneSel(),all=(me?[cloneR('c:me')]:[]).concat(clones.map(c=>cloneR(c.id)));
  let h=`<div class="rhd"><b>Clones</b><span>juega contra un estilo</span></div>`;
  if(S){const x=rivRec(S),fo=L=>(L||[]).map(o=>`${o[0]} (${o[1]})`).join(', '),op=[S.op.w&&S.op.w.length?'Con blancas: '+fo(S.op.w)+'.':'',S.op.b&&S.op.b.length?'Con negras: '+fo(S.op.b)+'.':''].filter(Boolean);
    h+=`<div class="rsel">${rivAv(S,'rav-l')}<div><h3>${escH(S.n)} <small>${S.elo} Elo</small></h3><span class="rtag">${S.src==='me'?'Tu clon':'Clon · '+SRCN[S.src]}</span></div>
      <p class="rd">${escH(S.d)}</p>${S.tr.length?`<div class="cltr">${S.tr.map(t=>`<span>${t}</span>`).join('')}</div>`:'<div class="cltr"><span>Estilo equilibrado</span></div>'}${S.ep?`<p class="rd">${epTxt(S.ep)}</p>`:''}
      ${op.map(t=>`<p class="rd">${escH(t)}</p>`).join('')}${x.w+x.d+x.l?`<p class="rd">Contra ${escH(S.n)}: ${pl2(x.w,'victoria','victorias')}, ${pl2(x.d,'empate','empates')} y ${pl2(x.l,'derrota','derrotas')}.</p>`:''}</div>
      <button class="btn pri wide" data-a="rivgo">Jugar contra ${S.src==='me'?'tu clon':'el clon de '+escH(S.n)}</button>`}
  else h+=`<p class="note">Juega o importa al menos 3 partidas y aquí aparecerá <b>tu clon</b>: una máquina que juega tus aperturas, a tu nivel y con tu estilo.</p>`;
  if(all.length>1||(all.length===1&&S&&all[0].id!==S.id)){h+=`<div class="cllist">`;for(const R of all)h+=`<div class="clrow${S&&R.id===S.id?' on':''}"><button class="clpick" data-a="clsel" data-id="${escH(R.id)}">${rivAv(R,'')}<span><b>${escH(R.n)}</b><small>${R.elo} Elo · ${R.src==='me'?'tus partidas':SRCN[R.src]}</small></span></button>${R.src==='me'?'':`<button class="chip" data-a="cldel" data-id="${escH(R.id)}" aria-label="Borrar el clon de ${escH(R.n)}">Borrar</button>`}</div>`;h+='</div>'}
  h+=`<div class="clnew"><p class="lab">Clonar a otro jugador</p><div class="seg">${[['lichess','Lichess'],['chesscom','Chess.com']].map(([k,t])=>`<button data-a="clsite" data-v="${k}" class="${clUI.site===k?'on':''}">${t}</button>`).join('')}</div>
    <input id="clUser" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Usuario de ${SRCN[clUI.site]}" aria-label="Usuario de ${SRCN[clUI.site]} al que clonar"><div class="lact"><button class="btn" data-a="clgo"${clUI.busy?' disabled':''}>${clUI.busy?'Leyendo sus partidas…':'Crear el clon'}</button></div>
    ${clUI.err?`<p class="warn">${clUI.err}</p>`:''}${clUI.msg?`<p class="ln okt">${escH(clUI.msg)}</p>`:''}
    <p class="note">Lee sus 30 últimas partidas públicas y guarda solo el resumen en este navegador.</p></div>`;
  return h}
// ---------- torneo de rivales: suizo a 5 rondas, tú y siete rivales de tu nivel ----------
// En cada ronda juegas tu partida; las demás se resuelven solas según el Elo (con un 20 % de tablas y algo de ventaja para blancas).
let tour=store.get('tour',null),tourH=store.get('tourH',[]),tourPend=null,tourQ=false;
if(tour&&(typeof tour!=='object'||!Array.isArray(tour.p)||tour.p.length!==8))tour=null;if(!Array.isArray(tourH))tourH=[];
const TOUR_R=5,tourSave=()=>{store.set('tour',tour);store.set('tourH',tourH)},fmtPts=x=>String(x).replace('.',','),ptsL=x=>fmtPts(x)+(x===1?' punto':' puntos');
function tourNew(){const me=coach.elo!=null?coach.elo:1200,cand=[],mc=myClone();
  if(mc)cand.push({id:'c:me',n:'Tu clon',elo:mc.elo,c:mc.c});
  for(const c of clones)cand.push({id:c.id,n:c.n,elo:c.elo,c:c.c});
  const pick=cand.slice(0,1),rest=cand.slice(1).concat(RIV.map(R=>({id:R.id,n:R.n,elo:R.elo,c:R.c,boss:R.boss||0}))).sort((a,b)=>Math.abs(a.elo-me)-Math.abs(b.elo-me));
  for(const x of rest){if(pick.length>=7)break;if(!pick.some(y=>y.id===x.id))pick.push(x)}
  tour={id:Date.now(),date:today(),round:1,p:[{id:'me',n:'Tú',elo:me,c:'#2f6fed'}].concat(pick).map(x=>Object.assign({},x,{pts:0,opp:[],cols:[],res:[]})),rounds:[],pairs:null,done:false};
  tourPair();tourSave()}
function tourPair(){const T=tour,ord=T.p.map((_,i)=>i).sort((a,b)=>T.p[b].pts-T.p[a].pts||T.p[b].elo-T.p[a].elo),used=new Set(),res=[];
  const bt=allow=>{const a=ord.find(i=>!used.has(i));if(a===undefined)return true;used.add(a);
    for(const b of ord){if(used.has(b)||(!allow&&T.p[a].opp.includes(b)))continue;used.add(b);res.push([a,b]);if(bt(allow))return true;res.pop();used.delete(b)}
    used.delete(a);return false};
  if(!bt(false)){used.clear();res.length=0;bt(true)}
  const nw=i=>T.p[i].cols.filter(c=>c==='w').length,last=i=>T.p[i].cols[T.p[i].cols.length-1];
  T.pairs=res.map(([a,b])=>{const aw=nw(a)<nw(b)||(nw(a)===nw(b)&&(last(a)==='b'&&last(b)!=='b'||last(a)===last(b)&&Math.random()<.5));return aw?{w:a,b,r:null}:{w:b,b:a,r:null}})}
const tourMy=()=>tour&&tour.pairs?tour.pairs.find(x=>x.w===0||x.b===0):null;
function tourSim(x){const W=tour.p[x.w],K=tour.p[x.b],E=1/(1+Math.pow(10,(K.elo-W.elo-35)/400)),d=.2,pw=Math.max(.02,E-d/2),r=Math.random();x.r=r<pw?'1-0':r<pw+d?'½':'0-1'}
const tourBuch=i=>tour.p[i].opp.reduce((a,o)=>a+tour.p[o].pts,0);
const tourStand=()=>tour.p.map((_,i)=>i).sort((a,b)=>tour.p[b].pts-tour.p[a].pts||tourBuch(b)-tourBuch(a)||tour.p[b].elo-tour.p[a].elo);
function tourApply(){const T=tour;for(const x of T.pairs){if(!x.r)tourSim(x);const w=T.p[x.w],b=T.p[x.b],sw=x.r==='1-0'?1:x.r==='½'?.5:0;
    w.pts+=sw;b.pts+=1-sw;w.opp.push(x.b);b.opp.push(x.w);w.cols.push('w');b.cols.push('b');w.res.push(sw);b.res.push(1-sw)}
  T.rounds.push(T.pairs);T.pairs=null;
  if(T.round>=TOUR_R){T.done=true;T.place=tourStand().indexOf(0)+1;rpgGain(T.place===1?120:T.place<=3?80:50,'Torneo terminado');tourH.unshift({date:T.date,place:T.place,pts:T.p[0].pts,n:T.p.length});tourH=tourH.slice(0,10)}
  else{T.round++;tourPair()}}
// tu partida de la ronda ha terminado (res desde tu punto de vista)
function tourResult(res){const x=tourMy();if(!x)return null;const r=tour.round,meW=x.w===0;x.r=res==='d'?'½':(res==='w')===meW?'1-0':'0-1';
  tourApply();tourSave();const pos=tourStand().indexOf(0)+1;return{round:r,res,pos,pts:tour.p[0].pts,done:tour.done}}
// ¿hay una partida del torneo empezada? (en el tablero o guardada para retomarla)
function tourHalf(){if(!tour||tour.done)return false;if(tab==='play'&&!act&&game)return!!(game.tour===tour.round&&(game.tourId==null||game.tourId===tour.id)&&!over&&!game.saved&&moves.length>(game.base||0));
  const c=store.get('cur',null);return!!(c&&c.g&&c.g.tour===tour.round&&(c.g.tourId==null||c.g.tourId===tour.id)&&Array.isArray(c.mv)&&c.mv.length)}
let tourLeaveT=0;
// antes de empezar otra partida: la primera vez avisa; la segunda, la ronda cuenta como derrota
function tourLeave(){if(!tourHalf())return true;
  if(Date.now()-tourLeaveT>8000){tourLeaveT=Date.now();toast(`Tienes a medias la ronda ${tour.round} del torneo: si empiezas otra partida, la pierdes. Vuelve a pulsar para confirmarlo.`);return false}
  tourLeaveT=0;const r=tour.round;store.set('cur',null);if(tab==='play'&&!act&&game&&game.tour===r){cancel();over='Te has rendido. Gana la máquina.';recordGame()}if(!(game&&game.tourEnd)&&tour&&!tour.done&&tour.round===r)tourResult('l');
  toast(`Ronda ${r} del torneo: cuenta como derrota.`);return true}
function tourPlay(){const x=tourMy();if(!x)return;const oi=x.w===0?x.b:x.w,O=tour.p[oi];tourPend={round:tour.round,opp:O.id,snap:O,col:x.w===0?'w':'b'};
  rivOn=true;duo=false;store.set('rivOn',true);store.set('duo',false);newGame();window.scrollTo({top:0,behavior:'smooth'})}
const TROPHY=c=>`<svg class="troph" viewBox="0 0 64 64" aria-hidden="true"><path d="M20 8h24v14c0 9-5 16-12 16s-12-7-12-16z" fill="${c}"/><path d="M20 12H10c0 9 4 14 11 15M44 12h10c0 9-4 14-11 15" fill="none" stroke="${c}" stroke-width="4"/><rect x="29" y="37" width="6" height="10" fill="${c}"/><rect x="20" y="47" width="24" height="7" rx="2" fill="${c}"/></svg>`;
function tourTable(){const st=tourStand();return `<table class="ttab"><thead><tr><th>#</th><th>Jugador</th><th>Elo</th><th>Ptos.</th><th title="Desempate: suma de los puntos de tus rivales">Des.</th></tr></thead><tbody>${st.map((i,k)=>{const P=tour.p[i];
  return `<tr class="${i===0?'me':''}"><td>${k+1}</td><td><span class="tn">${i===0?'':rivAv(P,'rav-s')}<b>${escH(P.n)}</b></span><span class="tr">${P.res.map(r=>`<i class="${r===1?'w':r===0?'l':'d'}">${r===1?'1':r===0?'0':'½'}</i>`).join('')}</span></td><td>${P.elo}</td><td><b>${fmtPts(P.pts)}</b></td><td>${fmtPts(tourBuch(i))}</td></tr>`}).join('')}</tbody></table>`}
function tourCard(){
  const hist=tourH.length?`<p class="lab" style="margin-top:14px">Tus torneos</p><p class="rd">${tourH.slice(0,5).map(h=>`${h.date.split('-').reverse().slice(0,2).join('/')}: ${h.place}.º (${fmtPts(h.pts)} ptos.)`).join(' · ')}</p>`:'';
  if(!tour)return `<div class="rhd"><b>Torneo de rivales</b><span>suizo a ${TOUR_R} rondas</span></div>
    <p class="rd">Tú y siete rivales de tu nivel${myClone()?', con tu clon entre ellos':''}. En cada ronda juegas tu partida; las demás se juegan solas según el Elo de cada uno. Al final, clasificación y trofeo.</p>
    <button class="btn pri wide" data-a="tournew" style="margin-top:12px">Empezar un torneo</button>${hist}`;
  let h=`<div class="rhd"><b>Torneo de rivales</b><span>${tour.done?'terminado':`ronda ${tour.round} de ${TOUR_R}`}</span></div>`;
  if(tour.done){const pl=tour.place,col=pl===1?'#d4af37':pl===2?'#a9b1b8':pl===3?'#c17f3b':null;
    h+=`<div class="tfin">${col?TROPHY(col):''}<p><b>${pl===1?'¡Campeón del torneo!':pl<=3?`¡Podio! Has quedado ${pl}.º`:`Has quedado ${pl}.º de ${tour.p.length}`}</b><br><span class="sub">${fmtPts(tour.p[0].pts)} de ${TOUR_R} puntos</span></p></div>`+tourTable()+
      `<div class="lact">${btn('tournew','Nuevo torneo',1)}${btn('tourclose','Cerrar')}</div>`}
  else{const x=tourMy(),oi=x?(x.w===0?x.b:x.w):-1,O=oi>=0?tour.p[oi]:null;
    if(O)h+=`<div class="rsel">${rivAv(O,'rav-l')}<div><h3>Ronda ${tour.round}: contra ${escH(O.n)} <small>${O.elo} Elo</small></h3><span class="rtag">Juegas con ${x.w===0?'blancas':'negras'}</span></div></div>
      ${tourHalf()?`<p class="rd">Tu partida de esta ronda está a medias${tab==='play'&&!act?' en el tablero':`: la retomas en «Jugar»`}.</p>`:`<button class="btn pri wide" data-a="tourgo">Jugar la ronda ${tour.round}</button>`}`;
    h+=tourTable()+`<div class="cardrow" style="margin-top:8px"><button class="chip" data-a="tourquit">${tourQ?'Pulsa otra vez para abandonar':'Abandonar el torneo'}</button></div>`}
  return h+hist}
// ---------- partidas con ventaja: Stockfish sin límite, pero empieza sin algunas piezas ----------
const ODDS=[['qr','la dama y una torre','Sin dama ni torre'],['q','la dama','Sin dama'],['rn','una torre y un caballo','Sin torre ni caballo'],['r','una torre','Sin torre'],['n','un caballo','Sin caballo'],['p','un peón','Sin peón']];
const ODDS_R=ODDS.map(([k,l,t],i)=>({id:'odds:'+k,n:'Stockfish',elo:3190,tag:t,c:'#1b1b1b',boss:1,sty:null,bk:[],odds:k,lab:l,
  d:`Stockfish al máximo, pero empieza sin ${l}. Si le ganas, la ventaja baja a la siguiente.`,
  s:{hi:[`Te doy ${l} de ventaja. Aun así, pienso ganar.`],cap:['Una pieza menos de diferencia.','La ventaja se te va escapando.'],lost:['Bien cambiado: así se aprovecha una ventaja.'],
   win:['Tanta ventaja y ya la has perdido.'],lose:['Así se juega con ventaja: cambia piezas y simplifica.'],endW:['Con ventaja también hay que saber ganar. Repasa la partida.'],
   endL:['¡Me has ganado! La próxima vez, con menos ventaja.'],draw:['Tablas. Con tanta ventaja, se podía ganar.']}}));
const ODDSM=Object.fromEntries(ODDS_R.map(r=>[r.id,r]));
const oddsBeat=i=>rivRec(ODDS_R[i]).w>0,oddsOpen=i=>i===0||oddsBeat(i-1);
function oddsSel(){let i=ODDS_R.findIndex(r=>r.id===rivSt.osel);if(i<0||!oddsOpen(i)){i=ODDS_R.findIndex((r,k)=>oddsOpen(k)&&!oddsBeat(k));if(i<0)i=ODDS_R.length-1}return ODDS_R[i]}
// posición inicial sin las piezas de la máquina (color mc): torre y caballo del flanco de dama, peón f
const ODDS_SQ={q:['d8','d1'],r:['a8','a1'],n:['b8','b1'],p:['f7','f2']};
function oddsFen(k,mc){const b=START_FEN.split(' ')[0].split('/').map(r=>r.replace(/\d/g,d=>'1'.repeat(+d)).split(''));let cs='KQkq';
  for(const x of k){const sq=ODDS_SQ[x][mc==='b'?0:1],c='abcdefgh'.indexOf(sq[0]),r=8-+sq[1];b[r][c]='1';if(x==='r')cs=cs.replace(mc==='b'?'q':'Q','')}
  return b.map(r=>r.join('').replace(/1+/g,m=>m.length)).join('/')+` w ${cs||'-'} - 0 1`}
const oddsMiss=(k,mc)=>{const L=k.split('').map(x=>`${{q:'la dama',r:'la torre',n:'el caballo',p:'el peón'}[x]}${mc?` de ${ODDS_SQ[x][mc==='b'?0:1]}`:''}`);return(L.length>1?'Le faltan ':'Le falta ')+(L.length>1?L.slice(0,-1).join(', ')+' y '+L[L.length-1]:L[0])};
function oddsCard(){
  const S=oddsSel(),i=ODDS_R.indexOf(S),x=rivRec(S),mc=cfgPc==='r'?null:cfgPc==='w'?'b':'w',n=ODDS_R.filter((r,k)=>oddsBeat(k)).length;
  let h=`<div class="rhd"><b>Con ventaja</b><span>${n} de ${ODDS_R.length} superadas</span></div>
    <div class="rsel">${rivAv(S,'rav-l')}<div><h3>Stockfish <small>sin límite</small></h3><span class="rtag">${S.tag}</span></div>
    <p class="rd">${S.d}</p><p class="rd">${oddsMiss(S.odds,mc)}.</p><p class="rd"><b>Consejo:</b> con ventaja, cambia piezas (no peones): cuantas menos queden, más pesa la diferencia.</p>
    ${x.w+x.d+x.l?`<p class="rd">Así: ${pl2(x.w,'victoria','victorias')}, ${pl2(x.d,'empate','empates')} y ${pl2(x.l,'derrota','derrotas')}.</p>`:''}</div>
    <button class="btn pri wide" data-a="rivgo">Jugar este reto</button><div class="olist">`;
  ODDS_R.forEach((R,k)=>{const op=oddsOpen(k),r=rivRec(R),mk=r.c?'★':r.w?'✓':'';
    h+=`<button data-a="osel" data-id="${R.id}" class="${R===S?'on':''}"${op?'':' disabled'} aria-label="${R.tag}${op?'':', bloqueada'}${r.w?', superada':''}"><span>${R.tag}</span>${mk?`<b class="omk">${mk}</b>`:''}</button>`});
  return h+`</div><p class="note" style="margin:0 0 14px">Empiezas con ${ODDS[0][1]} de ventaja; cada victoria te sube a un reto más difícil. No cuenta para tu Elo.</p>`}
const rivName=()=>{const R=rivOf();return R?R.n:'La máquina'};
const rivOver=t=>{const R=rivOf();if(!R||!t)return t;const n=/^Tu /.test(R.n)?'t'+R.n.slice(1):R.n;return t.replace('Gana la máquina','Gana '+n).replace('¡A la máquina se le acabó el tiempo!',`¡A ${n} se le acabó el tiempo!`)};
const rivAv=(R,cl)=>`<i class="rav${cl?' '+cl:''}${R.boss?' boss':''}" style="background:${R.c}" aria-hidden="true">${R.n[0]}</i>`;
function rivCard(){const tb=['clon','odds','tour'].includes(rivSt.tab)?rivSt.tab:'liga';
  return `<div class="seg" id="segRivT" style="margin-bottom:12px"><button data-a="rivtab" data-v="liga" class="${tb==='liga'?'on':''}">Liga</button><button data-a="rivtab" data-v="clon" class="${tb==='clon'?'on':''}">Clones</button><button data-a="rivtab" data-v="odds" class="${tb==='odds'?'on':''}">Ventaja</button><button data-a="rivtab" data-v="tour" class="${tb==='tour'?'on':''}">Torneo</button></div>`+(tb==='clon'?cloneCard():tb==='odds'?oddsCard():tb==='tour'?tourCard():leagueCard())}
function leagueCard(){
  const S=rivSel(),n=rivBeatN(),x=rivRec(S),i=RIV.indexOf(S);
  let h=`<div class="rhd"><b>Liga de rivales</b><span>${n} de ${RIV.length} vencidos</span></div>
    <div class="rsel">${rivAv(S,'rav-l')}<div><h3>${S.n} <small>${S.elo} Elo</small></h3><span class="rtag">${S.tag}</span></div>
    <p class="rq">«${S.s.hi[0]}»</p><p class="rd">${S.d}</p>${x.w+x.d+x.l?`<p class="rd">Contra ${S.n}: ${pl2(x.w,'victoria','victorias')}, ${pl2(x.d,'empate','empates')} y ${pl2(x.l,'derrota','derrotas')}.</p>`:''}</div>
    <button class="btn pri wide" data-a="rivgo">Jugar contra ${S.n}</button>
    <div class="rlist">`;
  RIV.forEach((R,k)=>{const op=rivOpen(k),r=rivRec(R),mk=r.c?'★':r.w?'✓':'';
    h+=`<button data-a="rivsel" data-id="${R.id}" class="${R===S?'on':''}"${op?'':' disabled'} ><span class="vh">${R.n} ${R.elo} Elo${op?'':', bloqueado'}${r.c?', vencido sin ayudas':r.w?', vencido':''}</span>${rivAv(R,'')}${mk?`<span class="rmk" aria-hidden="true">${mk}</span>`:''}${op?'':'<svg class="rlk" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor"/></svg>'}<span aria-hidden="true">${R.n}</span><small aria-hidden="true">${R.elo}</small></button>`});
  h+=`</div><p class="note" style="margin:0 0 14px">Gana a un rival para desbloquear el siguiente. ✓ vencido · ★ vencido sin pistas ni deshacer. Los rivales hasta tu Elo están abiertos desde el principio.</p>`;
  return h}
const isDuo=()=>!act&&!!(game&&game.duo);
const colN=c=>c==='w'?'blancas':'negras';
const boardBottom=()=>act&&act.type==='amz'&&act.me?act.me:isDuo()&&!duoRot&&tab==='play'?'w':pc;
const liveOn=()=>live&&!gameExam&&!act&&!(game&&(game.duo||game.var||game.jefe));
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

// ---------- lección guiada ----------
function startLine(i,back){
  cancel();clk=null;const L=LES[i];loadStart(L.fen);pc=L.side;
  act={type:'line',li:i,step:0,note:L.intro,wrong:false,back:back||null};render();lineAuto()}
function lineAuto(){
  const L=LES[act.li];if(act.step>=L.mv.length||T===pc)return;
  busy=true;render();
  later(()=>{busy=false;const m=uciMove(L.mv[act.step][0]);if(m)lineDone(m);else render()},850)}
function lineDone(m){
  const L=LES[act.li];applyMove(m);act.note=L.mv[act.step][1];act.step++;act.wrong=false;
  if(act.step>=L.mv.length){doneLines[L.t]=1;saveLines();hoyAdd('learn');if(act.back){const tp=topicOf(act.back[0],act.back[1]);if(tp.tipo==='lecciones'&&tp.les.every(t=>doneLines[t])){prog.t[tp.id]=1;saveProg()}}}
  render();lineAuto()}
const lineExpected=()=>{const L=LES[act.li];return act.step<L.mv.length?uciMove(L.mv[act.step][0]):null};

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
// ---------- ejercicios, exámenes y desafíos ----------
function startEx(o){cancel();clk=null;act=Object.assign({type:'ej',i:0,res:[]},o);exLoad(0)}
function exLoad(i){
  cancel();act.i=i;const e=act.list[i];loadStart(e.fen);
  pc=e.om?(T==='w'?'b':'w'):T;
  Object.assign(act,{k:0,alt:false,altOk:null,tries:0,hinted:false,shown:false,st:e.om?'intro':'ask',msg:'',delta:null,rated:act.kind==='reto'&&(act.norate||act.puz.id in pst.seen)});
  render();
  if(e.om)later(()=>{const m=uciMove(e.om);if(m)applyMove(m);act.st='ask';render()},act.kind==='rush'?380:750)}
// ---------- contrarreloj de desafíos ----------
// 3 minutos, fuera al tercer fallo. Empieza fácil y cada acierto sube la dificultad. No cambia tu Elo de problemas.
const RUSH_MS=180000,RUSH_LIVES=3;
let rushRec=Object.assign({best:0,n:0,hist:[]},store.get('rush',{}));
// la dificultad sube por la lista ordenada de fácil a difícil: cada acierto avanza un 4,5 % de los desafíos
let RS=null;
function rushPick(R){RS=RS||PUZ.slice().sort((a,b)=>a.r-b.r);const used=new Set(R.used),c=Math.round(Math.min(.97,.02+R.score*.045)*(RS.length-1));
  for(let w=6;;w*=2){const L=RS.slice(Math.max(0,c-w),c+w+1).filter(p=>!used.has(p.id));if(L.length||w>RS.length)return L.length?L[Math.floor(Math.random()*L.length)]:RS[c]}}
function startRush(){tab='reto';setHash('desafios');const R={t0:Date.now(),score:0,miss:0,fails:[],used:[],end:null,flash:''};
  const p=rushPick(R);R.used.push(p.id);startEx({kind:'rush',list:[puzToEx(p)],puz:p,rush:R})}
function rushNext(){const R=act.rush,p=rushPick(R);R.used.push(p.id);act.puz=p;act.list.push(puzToEx(p));exLoad(act.list.length-1)}
function rushHit(){const R=act.rush;R.score++;R.flash='ok';act.st='wait';render();
  later(()=>{if(!act||act.rush!==R||R.end)return;R.flash='';rushNext()},380)}
function rushMiss(e){const R=act.rush;R.miss++;R.fails.push(act.puz.id);R.flash='bad';act.st='wait';
  const m=uciMove(e.sol[act.k*2]);hint=m?{m}:null;render();
  later(()=>{hint=null;if(!act||act.rush!==R||R.end)return;R.flash='';if(R.miss>=RUSH_LIVES)rushEnd('fallos');else rushNext()},1300)}
function rushEnd(why){const R=act.rush;if(R.end)return;R.end=why;cancel();busy=false;hint=null;act.st='end';
  R.newBest=R.score>rushRec.best;rushRec.best=Math.max(rushRec.best,R.score);rushRec.n++;rushRec.hist.unshift({d:today(),s:R.score});rushRec.hist=rushRec.hist.slice(0,10);
  store.set('rush',rushRec);sfx('end');render()}
setInterval(()=>{if(!act||act.kind!=='rush'||act.rush.end)return;const left=RUSH_MS-(Date.now()-act.rush.t0),el=$('rushT');
  if(el){el.textContent=fmtClk(left);el.classList.toggle('low',left<20000)}if(left<=0)rushEnd('tiempo')},100);
function rushPanel(){
  const R=act.rush,e=act.list[act.i];
  if(R.end){let x=`<p class="lg">Contrarreloj</p><h2>${R.end==='tiempo'?'¡Tiempo!':'Tres fallos'}</h2><div class="rushbig"><b>${R.score}</b><span>${R.score===1?'desafío resuelto':'desafíos resueltos'}</span></div>`;
    x+=R.newBest&&R.score>0?`<p class="okm">¡Nuevo récord personal!</p>`:`<p class="sub">Tu récord: ${rushRec.best}.</p>`;
    if(R.fails.length)x+=`<p class="lab" style="margin-top:12px">Los que fallaste, para intentarlos con calma</p><div class="chips">${R.fails.map(id=>{const p=PUZ.find(q=>q.id===id);return p?`<button class="chip" data-a="rushf" data-id="${id}">Dificultad ${p.r}</button>`:''}).join('')}</div>`;
    return x+`<div class="lact" style="margin-top:12px">${btn('rush','Otra vez',1)}${btn('rushx','Volver a los desafíos')}</div>`}
  const left=Math.max(0,RUSH_MS-(Date.now()-R.t0));
  let x=`<div class="rushh"><div><p class="lg">Contrarreloj</p><b id="rushT" class="rusht${left<20000?' low':''}">${fmtClk(left)}</b></div><div class="rushs"><b>${R.score}</b><span>resueltos</span></div></div>`;
  x+=`<div class="lives" aria-label="Fallos: ${R.miss} de ${RUSH_LIVES}">${[0,1,2].map(i=>`<span class="${i<R.miss?'x':''}">${i<R.miss?'✗':'●'}</span>`).join('')}</div>`;
  const N=mateOf(e);
  x+=R.flash==='bad'?`<p class="warn">✗ Fallo. La buena era la de la flecha.</p>`:R.flash==='ok'?`<p class="okm">✓ ¡Bien!</p>`:act.st==='intro'?`<p class="ask">Mira la jugada del rival…</p>`:`<p class="ask">${pc==='w'?'Juegan las blancas':'Juegan las negras'}${N?`: mate en ${N}`:''}.</p>`;
  return x+`<p class="sub">Desafío ${R.used.length} · dificultad ${e.r}</p><div class="lact">${btn('rushx','Abandonar')}</div>`}

// ---------- mazmorra: torre de 10 pisos de desafíos ----------
// Cada piso es un problema; eliges puerta (sendero o pasadizo, más difícil pero con cofre). 3 vidas; un fallo quita una
// y pasas al siguiente piso. Cofres con objetos: poción (cura), pergamino (señala la pieza) y escudo (para un fallo).
// En el piso 10 espera el guardián. No cambia tu Elo de problemas.
const MAZ_F=10,MAZ_HP=3,MAZ_IT={poc:['Poción','Recupera una vida.','heart'],pis:['Pergamino','Señala qué pieza hay que mover.','scroll'],esc:['Escudo','Para el próximo fallo: puedes volver a intentarlo.','shield']};
let mazRec=Object.assign({best:0,wins:0,n:0,hist:[]},store.get('maz',{}));
const mazSave=()=>store.set('maz',mazRec);
const mazBase=()=>Math.max(550,Math.min(2000,(pst.n>=5?pst.r:1000)-250));
function mazTarget(M,f,hard){return M.base+(f-1)*55+(hard?160:0)+(f>=MAZ_F?220:0)}
function mazPick(M,r,avoidTh){
  const used=new Set(M.used);let pool=PUZ.filter(p=>!used.has(p.id)&&!(avoidTh&&p.th[0]===avoidTh));if(pool.length<20)pool=PUZ.filter(p=>!used.has(p.id));
  const fresh=pool.filter(p=>!(p.id in pst.seen));if(fresh.length>=8)pool=fresh;
  pool=pool.slice().sort((a,b)=>Math.abs(a.r-r)-Math.abs(b.r-r));const L=pool.slice(0,6);return L[Math.floor(Math.random()*L.length)]}
const mazTh=p=>{const t=p.th[0]||'';return t.startsWith('mate')?'Mate':THN[t]||'Táctica'};
function mazDoors(M){
  if(M.f>=MAZ_F){const p=mazPick(M,mazTarget(M,M.f,false));M.doors=[{p,boss:1}]}
  else{const a=mazPick(M,mazTarget(M,M.f,false)),b=mazPick(M,mazTarget(M,M.f,true),a&&a.th[0]);M.doors=[{p:a},{p:b,hard:1}]}
  M.st='door'}
function startMaz(){
  tab='reto';setHash('desafios');cancel();clk=null;
  const M={f:1,hp:MAZ_HP,inv:{poc:0,pis:1,esc:0},log:[],used:[],base:mazBase(),st:'door',doors:null,chest:null,msg:'',t0:Date.now()};
  const g=RIV.slice().sort((a,b)=>Math.abs(a.elo-mazTarget(M,MAZ_F))-Math.abs(b.elo-mazTarget(M,MAZ_F)))[0];M.guard=g&&g.id;
  mazDoors(M);loadStart();pc='w';act={type:'ej',kind:'maz',list:[],i:0,res:[],maz:M,st:'door'};render()}
function mazEnter(k){
  const M=act&&act.maz;if(!M||M.st!=='door')return;const D=M.doors[k];if(!D||!D.p)return;
  M.cur=D;M.used.push(D.p.id);M.st='play';M.msg='';act.puz=D.p;act.list.push(puzToEx(D.p));exLoad(act.list.length-1)}
function mazHit(){
  const M=act.maz;M.log[M.f-1]='ok';sfx('ok');act.st='wait';
  const boss=M.cur&&M.cur.boss,x=rpgGain(boss?0:12+(M.cur.hard?6:0),'Piso de la mazmorra',1);M.xp=(M.xp||0)+x;
  hoyAdd('puz',act.puz);rpgEv('puz');
  if(boss)return mazEnd(true);
  M.msg=M.cur.hard?'¡Pasadizo superado! Te ganas un cofre.':'¡Piso superado!';
  const chest=M.cur.hard||M.f%3===0;M.f++;
  if(chest){const K=Object.keys(MAZ_IT).filter(k=>!(k==='poc'&&M.hp>=MAZ_HP&&M.inv.poc>=1));const a=K.splice(Math.floor(Math.random()*K.length),1)[0],b=K[Math.floor(Math.random()*K.length)];M.chest=[a,b];M.st='chest'}
  else mazDoors(M);
  render()}
function mazMiss(e){
  const M=act.maz;sel=-1;
  if(M.inv.esc>0){M.inv.esc--;M.msg='El escudo para el golpe. Inténtalo otra vez.';sfx('bad');render();return}
  M.hp--;M.log[M.f-1]='x';M.msg='✗ Te alcanza: pierdes una vida. La buena era la de la flecha.';act.st='wait';sfx('bad');
  const m=uciMove(e.sol[act.k*2]);hint=m?{m}:null;render();
  later(()=>{hint=null;if(!act||act.maz!==M)return;if(M.hp<=0)return mazEnd(false);
    if(M.cur&&M.cur.boss){M.msg='El guardián resiste. Sigue intentándolo mientras te queden vidas.';const p=mazPick(M,mazTarget(M,MAZ_F));M.doors=[{p,boss:1}];mazEnter(0);return}
    M.f++;mazDoors(M);render()},1500)}
function mazItem(k){
  const M=act&&act.maz;if(!M||!M.inv[k])return;
  if(k==='poc'){if(M.hp>=MAZ_HP){toast('Ya tienes todas las vidas.');return}M.inv.poc--;M.hp++;M.msg='Recuperas una vida.';sfx('ok');render();return}
  if(k==='pis'){if(M.st!=='play'||act.st!=='ask'){toast('Úsalo cuando estés resolviendo un piso.');return}const e=act.list[act.i],m=act.alt?null:uciMove(e.sol[act.k*2]);if(!m)return;M.inv.pis--;hint={m,only:true};M.msg='✎ El pergamino señala la pieza que hay que mover.';render();return}
  if(k==='esc')toast('El escudo se usa solo: para tu próximo fallo.')}
function mazPickChest(k){const M=act&&act.maz;if(!M||M.st!=='chest'||!M.chest.includes(k))return;M.inv[k]++;M.chest=null;M.msg=`Guardas: ${MAZ_IT[k][0].toLowerCase()}.`;mazDoors(M);render()}
function mazEnd(win){
  const M=act.maz;if(M.st==='end')return;M.st='end';M.win=win;act.st='end';cancel();busy=false;hint=null;
  const cleared=M.log.filter(x=>x==='ok').length,reach=win?MAZ_F:M.f-1;
  M.newBest=reach>mazRec.best;mazRec.best=Math.max(mazRec.best,reach);mazRec.n++;M.first=win&&!mazRec.wins;if(win)mazRec.wins++;
  mazRec.hist.unshift({d:today(),f:reach,w:win?1:0});mazRec.hist=mazRec.hist.slice(0,10);mazSave();rpgEv('ser');
  if(win){M.xp=(M.xp||0)+rpgGain(150,'Torre conquistada');if(M.first&&rpg){rpg.q.push({k:'maz'});rpgSave()}}
  sfx(win?'win':'end');render()}
function mazTower(M){
  let x='<ol class="mzt" aria-label="Pisos de la torre">';
  for(let f=MAZ_F;f>=1;f--){const s=M.log[f-1],cur=f===M.f&&M.st!=='end';
    x+=`<li class="${s==='ok'?'ok':s==='x'?'x':''}${cur?' cur':''}${f===MAZ_F?' boss':''}"><span>${f===MAZ_F?'♛':f}</span><span class="vh">${f===MAZ_F?'guardián':'piso '+f}${s==='ok'?', superado':s==='x'?', fallado':cur?', estás aquí':''}</span></li>`}
  return x+'</ol>'}
function mazPanel(){
  const M=act.maz,G=M.guard&&RIVM[M.guard];
  const hearts=`<div class="mzh" role="img" aria-label="Vidas: ${M.hp} de ${MAZ_HP}">${[0,1,2].map(i=>`<span class="${i<M.hp?'':'off'}">♥</span>`).join('')}</div>`;
  const inv=`<div class="mzi">${Object.entries(MAZ_IT).map(([k,[n,d,ic]])=>`<button class="mzit${M.inv[k]?'':' none'}" data-a="mazit" data-v="${k}" title="${d}"${M.inv[k]?'':' aria-disabled="true"'}><b aria-hidden="true">${ico(ic)}</b>${n}<small>×${M.inv[k]}</small></button>`).join('')}</div>`;
  let x=`<div class="mzhead"><div><p class="lg">Mazmorra</p><h2>${M.st==='end'?(M.win?'¡Torre conquistada!':'Has caído'):M.f>=MAZ_F?'El guardián':'Piso '+M.f+' de '+MAZ_F}</h2></div>${hearts}</div><div class="mzwrap">${mazTower(M)}<div class="mzmain">`;
  if(M.msg)x+=`<p class="mzmsg ${/^✗/.test(M.msg)?'bad':'good'}">${M.msg}</p>`;
  if(M.st==='end'){
    const reach=M.win?MAZ_F:M.f-1;
    x+=M.win?`<p>Has superado los diez pisos${G?` y vencido a ${G.n}, ${RIV_F[G.id]?'la guardiana':'el guardián'} de la torre`:''}.</p>${M.first?`<p class="okm">Recompensa: título «${rpgGi()?'Señora':'Señor'} de la Torre» y marco Torre.</p>`:''}`:`<p>Llegaste hasta el piso ${reach+1}.</p>`;
    x+=`<p class="sub">${M.newBest&&reach>0?'¡Nuevo récord!':`Tu récord: piso ${mazRec.best}${mazRec.wins?` · ${pl2(mazRec.wins,'torre conquistada','torres conquistadas')}`:''}`}${M.xp&&rpgOn?` · +${M.xp} XP`:''}</p>`;
    return x+`</div></div><div class="lact" style="margin-top:12px">${btn('maz','Otra vez',1)}${btn('mazx','Volver a los desafíos')}</div>`}
  if(M.st==='door'){
    if(M.doors[0].boss)x+=`<p class="ask">${G?`${rivAv(G,'')} `:''}${G?`${G.n} guarda la cima.`:'El guardián te espera.'} Un problema más difícil: si fallas, pierdes una vida y lo intentas con otro.</p><div class="mzdoors">${mzDoor(M.doors[0],0)}</div>`;
    else x+=`<p class="ask">Elige puerta.</p><div class="mzdoors">${M.doors.map((D,i)=>mzDoor(D,i)).join('')}</div>`}
  else if(M.st==='chest')x+=`<p class="ask">Un cofre. Elige un objeto:</p><div class="mzdoors">${M.chest.map(k=>`<button class="mzdoor" data-a="mazch" data-v="${k}"><b aria-hidden="true">${ico(MAZ_IT[k][2])}</b><span>${MAZ_IT[k][0]}<small>${MAZ_IT[k][1]}</small></span></button>`).join('')}</div>`;
  else{const e=act.list[act.i],N=mateOf(e);
    x+=act.st==='intro'?`<p class="ask">Mira la jugada del rival…</p>`:act.st==='ask'?`<p class="ask">${pc==='w'?'Juegan las blancas':'Juegan las negras'}${N?`: mate en ${N}`:''}.</p>`:'';
    x+=`<p class="sub">${M.cur&&M.cur.boss?'Guardián':M.cur&&M.cur.hard?'Pasadizo':'Sendero'} · ${mazTh(act.puz)} · dificultad ${e.r}</p>`}
  return x+`</div></div>${M.st==='end'?'':inv}<div class="lact">${btn('mazx','Abandonar')}</div>`}
function mzDoor(D,i){const p=D.p,st=D.boss?'★★★':D.hard?'★★':'★';
  return `<button class="mzdoor${D.hard?' hard':''}${D.boss?' boss':''}" data-a="mazd" data-v="${i}"><b aria-hidden="true">${ico(D.boss?'crown':D.hard?'key':'door')}</b><span>${D.boss?'La cima':D.hard?'Pasadizo oscuro':'Sendero'}<small>${mazTh(p)} · dificultad ${p.r}${D.hard?' · cofre seguro':''}</small></span><i aria-hidden="true">${st}</i></button>`}

function exMove(m){
  const e=act.list[act.i];if(act.st!=='ask')return;
  const u=uci(m),N=mateOf(e);
  const acc=act.alt?[]:(e.acc?(e.acc[act.k]||[]):[e.sol[act.k*2]].concat(act.k===0&&e.ok1?e.ok1:[]));
  make(m);const nl=legal().length,mates=!nl&&inCheck(T),stale=!nl&&!inCheck(T);unmake(m);
  let good=acc.includes(u)||(N>0&&mates)||(act.kind==='est'&&mates);
  if(N>0&&!mates&&act.k>=N-1)good=false;
  if(!good){
    if(act.kind==='rush'){sel=-1;rushMiss(e);return}
    if(act.kind==='maz'){mazMiss(e);return}
    if(act.kind==='est'&&e.alt&&(e.alt[act.k]||[]).includes(u)){sel=-1;act.msg=e.obj==='draw'?'Esa también hace tablas, pero el estudio busca otra jugada. Prueba otra vez.':'Esa también gana, pero el estudio busca una jugada más precisa. Prueba otra vez.';render();return}
    act.tries++;sel=-1;
    act.msg=stale?'¡Eso es ahogado! El rey rival no está en jaque pero no puede moverse: serían tablas.':(N&&mates===false&&acc.includes(u)?'Buena idea, pero así ya no hay mate a tiempo.':'Esa no es la mejor jugada.');
    if(act.kind==='trp'&&e.trap===u)act.msg='¡Has caído en la trampa! '+e.why;
    if(act.tries===1){exFail();if(act.kind==='reto'&&act.delta!=null)act.msg+=` Solo puntúa el primer intento, pero sigue: resolverlo te enseña y cuenta para tu objetivo del día.`}
    if(act.kind==='repaso')srMark(e,false);
    if(act.kind==='examen'){act.st='bad';act.res[act.i]=false;hint={m:uciMove(e.sol[act.k*2])||m};}
    render();return}
  const main=!act.alt&&u===e.sol[act.k*2];if(!main)act.alt=true;
  // otra jugada que también gana (comprobada con Stockfish): el desafío queda resuelto
  const other=!main&&act.k===0&&e.ok1&&e.ok1.includes(u)?(()=>{const sm=uciMove(e.sol[0]);return sm?san(sm,legal()):'?'})():null;
  applyMove(m);act.k++;act.msg='';
  if(other&&!mates){act.altOk=other;return exSolved()}
  if(mates||(!N&&act.k*2>=e.sol.length))return exSolved();
  busy=true;render();
  const rep=main?e.sol[act.k*2-1]:null;
  if(rep)later(()=>{busy=false;const r=uciMove(rep);if(r)applyMove(r);render()},act.kind==='rush'?350:650);
  else think({d:5,ms:500,noise:0},r=>{busy=false;const mm=r&&findMove(r);if(mm)applyMove(mm);render()})}
function exFail(){
  if(act.kind==='reto'&&!act.rated&&!act.hinted)rate(false);
}
function exSolved(){
  if(act.kind==='rush'){busy=false;rushHit();return}
  if(act.kind==='maz'){busy=false;mazHit();return}
  act.st='ok';busy=false;const clean=act.tries===0&&!act.shown;
  if(act.kind==='est')estDone();
  if(act.kind==='trp')trpDone();
  if(act.kind==='examen')act.res[act.i]=clean;
  if(act.kind==='tema'){act.res[act.i]=act.res[act.i]||clean||'r';if(act.list.every((_,j)=>act.res[j])){prog.t[act.topic]=1;saveProg()}}
  if(act.kind==='reto'){rpgEv('puz');if(!act.rated&&!act.hinted&&!act.shown)rate(true);if(act.daily){pst.day=today();savePst()}hoyAdd('puz',act.puz)}
  else if(['repaso','tema','examen'].includes(act.kind))hoyAdd('learn');
  if(act.kind==='repaso')srMark(act.list[act.i],clean&&!act.hinted);
  render()}
function exShow(){
  const e=act.list[act.i];if(act.st!=='ask'&&act.st!=='bad')return;
  if(act.kind==='reto'&&!act.rated)rate(false);
  act.shown=true;act.msg='';
  if(act.kind==='repaso')srMark(e,false);
  if(act.tries>0)hoyAdd(act.kind==='reto'?'puz':'learn',act.puz);
  if(act.alt){act.st='ok';render();return}
  act.st='play';render();
  const step=()=>{if(act.k*2>=e.sol.length||!legal().length){act.st='ok';render();return}
    const m=uciMove(e.sol[act.k*2]);if(m)applyMove(m);act.k++;render();
    if(act.k*2-1<e.sol.length&&legal().length)later(()=>{const r=uciMove(e.sol[act.k*2-1]);if(r)applyMove(r);render();later(step,800)},800);else{act.st='ok';render()}};
  later(step,500)}
function rate(win){
  const p=act.puz,r0=pst.r,rep0=pst.seen[p.id]===1;act.rated=true;const E=1/(1+Math.pow(10,(p.r-pst.r)/400)),K=pst.n<10?60:pst.n<30?40:24;
  const d=Math.round(K*((win?1:0)-E));pst.r=Math.max(400,pst.r+d);pst.n++;
  if(win){pst.ok++;pst.st++;pst.best=Math.max(pst.best,pst.st)}else pst.st=0;
  pst.seen[p.id]=win?1:-1;pst.hist.unshift({id:p.id,w:win?1:0,d,r:p.r});pst.hist=pst.hist.slice(0,12);savePst();act.delta=d;if(win)act.xp=rpgPuz(p,r0,rep0);if(typeof petOk==='function'&&petOk())later(()=>sfx(win?'pet':'petsad'),220)}
const matchTh=(p,th)=>th==='all'||(th==='mate'?p.th.some(t=>t.startsWith('mate')):p.th.includes(th));
function puzToEx(p){return{fen:p.fen,om:p.om,sol:p.sol,th:p.th,r:p.r,ok1:p.ok1}}
function pickPuz(){
  let pool=PUZ.filter(p=>!(p.id in pst.seen)&&matchTh(p,retoTh));if(pool.length<3)pool=PUZ.filter(p=>matchTh(p,retoTh));if(!pool.length)pool=PUZ;
  for(let w=80;;w*=1.5){const c=pool.filter(p=>Math.abs(p.r-pst.r)<=w);if(c.length>=4||w>2500)return(c.length?c:pool)[Math.floor(Math.random()*(c.length?c:pool).length)]}}
function dailyPuz(){
  const s=today();let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;
  const pool=PUZ.filter(p=>p.r>=900&&p.r<=1700);const L=pool.length?pool:PUZ;return L[h%L.length]}
function startReto(daily){
  tab='reto';setHash('desafios');const p=daily?dailyPuz():pickPuz();if(!p){act=null;render();return}
  startEx({kind:'reto',list:[puzToEx(p)],puz:p,daily:!!daily})}
function startTopic(n,id){
  const tp=topicOf(n,id);if(!tp||tp.prox)return;tab='ruta';setHash('ruta');
  if(tp.tipo==='ej')startEx({kind:'tema',list:tp.ej,topic:id,level:n,tp});
  else if(tp.tipo==='lecciones'){const t=tp.les.find(t=>!doneLines[t])||tp.les[0];startLine(lineIdx(t),[n,id])}
  else if(tp.tipo==='practica'){cancel();loadStart(tp.fen);pc=T;act={type:'prac',topic:id,level:n,tp,n:0,st:'ask',msg:''};render()}}
function startExam(n){
  const lv=LEVELS.find(l=>l.n===n),E=lv.examen;tab='ruta';setHash('ruta');
  let lo=E.rango[0],hi=E.rango[1],pool=[];
  for(let i=0;i<6&&pool.length<E.de;i++){pool=PUZ.filter(p=>p.r>=lo&&p.r<=hi&&(!E.temas||p.th.some(t=>E.temas.includes(t))));lo-=60;hi+=60}
  pool=pool.slice().sort(()=>Math.random()-.5).slice(0,E.de);
  startEx({kind:'examen',list:pool.map(puzToEx),level:n,min:Math.min(E.min,Math.ceil(pool.length*.75))})}

// ---------- práctica contra la máquina ----------
function myMaterial(){let s=0;for(const p of B)if(p&&cOf(p)===pc&&p.toLowerCase()!=='k'&&p.toLowerCase()!=='p')s++;return s}
function pracMove(m){
  if(act.st!=='ask')return;
  const tp=act.tp,goal=tp.goal||'mate',had=myMaterial(),Q=pc==='w'?'Q':'q',Pn=pc==='w'?'P':'p',Qr=pc==='w'?'q':'Q';
  applyMove(m);act.n++;
  const fin=(ok,msg)=>{act.st=ok?'ok':'bad';act.msg=msg||'';if(ok){prog.t[act.topic]=1;saveProg();hoyAdd('learn')}render()};
  const ahog='¡Ahogado! El rey rival no podía moverse pero no estaba en jaque: tablas.';
  if(goal==='mate'){
    if(over&&over.indexOf('Has ganado')>=0)return fin(true);
    if(over)return fin(false,over.indexOf('ahogado')>=0?ahog:over);
    if(act.n>=tp.max)return fin(false,`Has llegado al límite de ${tp.max} jugadas sin dar mate.`)}
  else if(goal==='corona'){
    if(over)return fin(over.indexOf('Has ganado')>=0,over.indexOf('ahogado')>=0?ahog:over);
    if(act.n>=tp.max&&!m.pr)return fin(false,`Has llegado al límite de ${tp.max} jugadas sin coronar.`)}
  else if(goal==='tablas'){
    if(over)return fin(over.indexOf('Tablas')===0,over);
    if(act.n>=tp.max)return fin(true)}
  busy=true;render();
  const go=r=>{busy=false;const mm=r&&findMove(r);if(mm)applyMove(mm);
    if(goal==='mate'){if(myMaterial()<had)return fin(false,'El rey rival se ha comido tu pieza. ¡Mantenla siempre protegida!');if(over)return fin(false,over)}
    else if(goal==='corona'){const q=B.includes(Q);
      if(m.pr)return q?fin(true):fin(false,'Has coronado, pero el rey rival se ha comido la dama nueva.');
      if(!B.includes(Pn))return fin(false,'El rey rival se ha comido tu peón: tablas.');if(over)return fin(false,over)}
    else if(goal==='tablas'){if(B.includes(Qr))return fin(false,'El peón ha coronado. Para aguantar, ponte delante del peón y toma la oposición.');if(over)return fin(over.indexOf('Tablas')===0,over)}
    render()};
  think(sfState==='ready'?{sf:true,elo:0,ms:300}:{d:6,ms:600,noise:0},go)}

// ---------- adivina la jugada (partidas de maestros) ----------
const GM=/*GM*/[{"id":"opera","t":"La partida de la Ópera","w":"Paul Morphy","b":"Duque de Brunswick y conde Isouard","ev":"París","y":1858,"side":"w","lvl":"Fácil","from":6,"res":"1-0","intro":"Morphy jugó contra dos aficionados que pensaban juntos, en un palco de la Ópera de París. Un ejemplo perfecto de desarrollo rápido y ataque.","mv":["e2e4","e7e5","g1f3","d7d6","d2d4","c8g4","d4e5","g4f3","d1f3","d6e5","f1c4","g8f6","f3b3","d8e7","b1c3","c7c6","c1g5","b7b5","c3b5","c6b5","c4b5","b8d7","e1c1","a8d8","d1d7","d8d7","h1d1","e7e6","b5d7","f6d7","b3b8","d7b8","d1d8"],"an":{"6":[[["d4e5",113],["c1e3",100],["b1c3",83],["f1e2",79],["h2h3",76],["h2h3",63]],113,0],"8":[[["d1f3",124],["g2f3",95],["d1d5",-257],["d1d3",-318],["f1b5",-328],["d1d4",-385]],124,0],"10":[[["f1c4",137],["f3b3",137],["b1c3",117],["c1d2",92],["c1e3",97],["c1e3",97]],137,0],"12":[[["f3b3",228],["c1e3",117],["b1d2",107],["c1g5",104],["b1c3",98],["e1g1",95]],228,0],"14":[[["b3b7",314],["b1c3",201],["e1g1",189],["b1d2",113],["c1d2",109],["c4f7",108]],201,0],"16":[[["c1g5",191],["f2f4",171],["a2a4",169],["e1g1",140],["c1d2",112],["a2a3",103]],191,0],"18":[[["c3b5",378],["g5f6",156],["c4b5",73],["c4d3",30],["c4e2",26],["c4d5",0]],378,0],"20":[[["c4b5",590],["b3b5",51],["g5f6",-137],["c4e2",-249],["c4e2",-259],["c4d3",-313]],590,0],"22":[[["e1c1",666],["g5f6",387],["a1d1",196],["a1d1",152],["c2c3",51],["a2a3",43]],666,0],"24":[[["d1d7",737],["d1d5",551],["d1d3",517],["d1d2",448],["g5f6",359],["c1b1",344]],737,0],"26":[[["h1d1",749],["g5f6",289],["b3c3",219],["b5d7",183],["b3c4",186],["c2c3",112]],749,1],"28":[[["b5d7",1144],["g5f6",779],["b3e6",587],["b3c3",573],["d1d3",447],["b5a4",421]],1144,0],"30":[[["b3b8",99997],["b3c3",293],["b3b7",249],["b3a4",15],["b3b5",0],["d1d7",0]],99997,1],"32":[[["d1d8",99999],["d1d3",-936],["g5e3",-991],["a2a3",-993],["h2h4",-1051],["c1b1",-1076]],99999,1]},"hp":11,"hev":-127,"hdrop":146},{"id":"reti","t":"La miniatura de Viena","w":"Richard Réti","b":"Savielly Tartakower","ev":"Viena","y":1910,"side":"w","lvl":"Fácil","from":8,"res":"1-0","intro":"Una partida amistosa que se convirtió en la miniatura más famosa del siglo XX: dura solo 11 jugadas.","mv":["e2e4","c7c6","d2d4","d7d5","b1c3","d5e4","c3e4","g8f6","d1d3","e7e5","d4e5","d8a5","c1d2","a5e5","e1c1","f6e4","d3d8","e8d8","d2g5","d8c7","g5d8"],"an":{"8":[[["e4f6",24],["f1d3",22],["d1d3",22],["e4c3",10],["e4g3",5],["e4c5",0]],22,0],"10":[[["d4e5",74],["e4f6",57],["c1g5",27],["g1f3",25],["c1e3",10],["g1e2",-7]],74,0],"12":[[["c1d2",86],["e4c3",-6],["e4d2",-15],["e1d1",-53],["c2c3",-108],["d3c3",-165]],86,0],"14":[[["e1c1",89],["f2f3",-15],["f1e2",-454],["d3g3",-461],["g1e2",-470],["g1f3",-480]],89,0],"16":[[["d1e1",97],["g1f3",-189],["d2b4",-282],["d2h6",-327],["g1h3",-347],["d2e3",-358]],99996,0],"18":[[["d2g5",99997],["d2f4",-732],["d2c3",-794],["g1f3",-787],["f2f4",-898],["d2e3",-963]],99997,1],"20":[[["g5d8",99999],["g1f3",-916],["g5e3",-998],["f2f4",-1165],["h2h4",-1527],["g5d2",-1634]],99999,1]},"hp":9,"hev":-28,"hdrop":63},{"id":"lasker-thomas","t":"La gran cacería del rey","w":"Edward Lasker","b":"George Thomas","ev":"Londres","y":1912,"side":"w","lvl":"Fácil","from":14,"res":"1-0","intro":"Edward Lasker (no confundir con el campeón del mundo Emanuel) persigue al rey negro de una punta a otra del tablero.","mv":["d2d4","e7e6","g1f3","f7f5","b1c3","g8f6","c1g5","f8e7","g5f6","e7f6","e2e4","f5e4","c3e4","b7b6","f3e5","e8g8","f1d3","c8b7","d1h5","d8e7","h5h7","g8h7","e4f6","h7h6","e5g4","h6g5","h2h4","g5f4","g2g3","f4f3","d3e2","f3g2","h1h2","g2g1","e1d2"],"an":{"14":[[["c2c3",82],["f1d3",77],["f1c4",70],["d1d2",70],["d4d5",58],["h2h4",58]],35,0],"16":[[["d1g4",34],["g2g3",32],["e5g4",16],["h2h4",1],["d1h5",-5],["d1h5",-5]],-103,0],"18":[[["e1g1",42],["d1g4",27],["h2h4",10],["e4f6",10],["d1h5",0],["e5f3",-12]],0,0],"20":[[["h5h7",263],["e1g1",57],["e1c1",46],["e4f6",45],["c2c3",32],["a1d1",26]],263,1],"22":[[["e4f6",99985],["e4g5",-467],["e5d7",-530],["e4c3",-543],["e1c1",-558],["e4d2",-588]],99985,1],"24":[[["e5g4",99987],["f6g4",32],["f6e4",-356],["f6e8",-369],["e5f7",-382],["f6h7",-385]],99987,1],"26":[[["f2f4",99993],["h2h4",99989],["f6h7",-189],["f6e8",-363],["f6e4",-407],["f2f3",-416]],99989,0],"28":[[["g2g3",99995],["g4e5",99991],["g4h2",365],["g4e3",-100],["f2f3",-82],["e1c1",-177]],99995,0],"30":[[["e1g1",99997],["e1f1",99997],["d3e2",99995],["h1g1",99993],["g4e5",99993],["g4h2",135]],99995,0],"32":[[["h1h2",99997],["e1c1",99997],["e2f1",99993],["h1g1",99993],["c2c3",99993],["e1d2",99991]],99997,0],"34":[[["e1c1",99999],["e1d2",99999],["e2d3",99995],["c2c3",99995],["e2f3",99995],["e2c4",99995]],99999,0]},"hp":19,"hev":0,"hdrop":99993},{"id":"inmortal","t":"La Inmortal","w":"Adolf Anderssen","b":"Lionel Kieseritzky","ev":"Londres","y":1851,"side":"w","lvl":"Medio","from":8,"res":"1-0","intro":"Partida amistosa jugada durante el torneo de Londres de 1851. Anderssen entrega muchísimo material a cambio del ataque.","mv":["e2e4","e7e5","f2f4","e5f4","f1c4","d8h4","e1f1","b7b5","c4b5","g8f6","g1f3","h4h6","d2d3","f6h5","f3h4","h6g5","h4f5","c7c6","g2g4","h5f6","h1g1","c6b5","h2h4","g5g6","h4h5","g6g5","d1f3","f6g8","c1f4","g5f6","b1c3","f8c5","c3d5","f6b2","f4d6","c5g1","e4e5","b2a1","f1e2","b8a6","f5g7","e8d8","f3f6","g8f6","d6e7"],"an":{"8":[[["c4b5",32],["g1f3",26],["c4b3",-14],["c4e2",-45],["c4e2",-39],["c4d3",-111]],32,0],"10":[[["g1f3",32],["d1e2",24],["d2d4",-10],["b1c3",-30],["d2d3",-48],["d1f3",-49]],32,0],"12":[[["b1c3",31],["d2d4",29],["b5c4",-13],["e4e5",-13],["b5c4",-16],["d1e2",-21]],-35,0],"14":[[["h1g1",46],["f1e1",37],["b1c3",27],["d1e1",-16],["b5c4",-21],["f1e2",-24]],-72,0],"16":[[["h4f5",-14],["g2g3",-337],["h4f3",-425],["d1e1",-425],["g2g4",-443],["b5d7",-491]],-14,1],"18":[[["b5a4",-16],["h2h4",-58],["b1c3",-83],["g2g4",-97],["b5c4",-165],["h1g1",-187]],-97,0],"20":[[["h1g1",-33],["b5a4",-103],["d1f3",-104],["h2h4",-145],["h2h4",-145],["b1d2",-162]],-33,0],"22":[[["h2h4",129],["d1f3",-74],["b1a3",-91],["b1c3",-114],["b1d2",-136],["b1d2",-145]],129,1],"24":[[["h4h5",167],["c1f4",-96],["b1a3",-99],["b1c3",-131],["f1e1",-185],["d1e2",-189]],167,1],"26":[[["d1f3",221],["b1d2",0],["e4e5",-160],["b1c3",-185],["b1a3",-187],["a2a4",-233]],221,1],"28":[[["c1f4",285],["b1c3",253],["e4e5",89],["e4e5",103],["a2a4",75],["d3d4",58]],285,0],"30":[[["b1c3",271],["f3g3",115],["b1d2",113],["d3d4",70],["c2c3",56],["f4e3",30]],271,0],"32":[[["d3d4",393],["a1e1",382],["g4g5",370],["a1d1",335],["c3b5",327],["c3b5",325]],357,0],"34":[[["a1e1",324],["a1d1",311],["d3d4",298],["f1g2",261],["d5c7",255],["a1c1",231]],12,0],"36":[[["a1e1",238],["f3d1",163],["a1d1",143],["a1d1",147],["d5c7",95],["f1e2",18]],199,0],"38":[[["f1e2",186],["f1g2",0],["f3d1",-2467]],186,1],"40":[[["f5g7",99995],["h5h6",449],["d3d4",418],["a2a3",93],["e2d2",-10],["f3f4",-107]],99995,1],"42":[[["f3f6",99997],["f3f7",99993],["d3d4",99985],["f3f4",675],["a2a3",448],["f3f5",692]],99997,0],"44":[[["d6e7",99999],["d5f6",-1506],["e5f6",-1950],["d5f4",-2115],["d5b4",-2173],["d5e7",-2186]],99999,1]},"hp":21,"hev":65,"hdrop":236},{"id":"siempreviva","t":"La Siempreviva","w":"Adolf Anderssen","b":"Jean Dufresne","ev":"Berlín","y":1852,"side":"w","lvl":"Medio","from":12,"res":"1-0","intro":"Un gambito Evans con una combinación final tan bella que Steinitz la llamó «la siempreviva» de Anderssen.","mv":["e2e4","e7e5","g1f3","b8c6","f1c4","f8c5","b2b4","c5b4","c2c3","b4a5","d2d4","e5d4","e1g1","d4d3","d1b3","d8f6","e4e5","f6g6","f1e1","g8e7","c1a3","b7b5","b3b5","a8b8","b5a4","a5b6","b1d2","c8b7","d2e4","g6f5","c4d3","f5h5","e4f6","g7f6","e5f6","h8g8","a1d1","h5f3","e1e7","c6e7","a4d7","e8d7","d3f5","d7e8","f5d7","e8f8","a3e7"],"an":{"12":[[["d1b3",9],["e1g1",-34],["d1c2",-111],["c1g5",-112],["f3d4",-120],["d1d3",-125]],-34,0],"14":[[["d1b3",18],["f1e1",-19],["b1d2",-31],["f3g5",-49],["b1a3",-50],["c4b3",-60]],18,0],"16":[[["e4e5",35],["c1g5",-14],["f1d1",-23],["c4d3",-27],["b1a3",-28],["f1e1",-12]],35,0],"18":[[["f1d1",55],["c1a3",17],["b1a3",2],["b3d1",-8],["f1e1",-15],["c1f4",-9]],-15,0],"20":[[["b3d1",-8],["e1e3",-38],["b1d2",-50],["c1g5",-51],["a2a4",-72],["b1a3",-71]],-71,0],"22":[[["b3b5",59],["c4b5",53],["a3e7",-216],["c4d5",-221],["e5e6",-469],["b1d2",-476]],59,0],"24":[[["b5a4",35],["f3h4",-209],["b5c5",-430],["c4f7",-436],["b5b8",-461],["b5b3",-510]],35,1],"26":[[["a4d1",120],["a3e7",94],["b1d2",90],["e1e4",80],["f3h4",19],["e1d1",14]],90,0],"28":[[["d2e4",165],["a1d1",141],["a3e7",103],["f3h4",100],["e1e4",96],["a3e7",88]],165,0],"30":[[["c4d3",501],["a1d1",433],["e4g3",375],["a4d1",251],["f3h4",229],["e4g5",192]],501,0],"32":[[["a1d1",562],["g1h1",462],["e4g3",451],["a1b1",440],["d3c2",435],["h2h4",431]],94,0],"34":[[["e5f6",75],["a3e7",-221],["a3e7",-320],["d3b5",-382],["a4f4",-384],["a1b1",-388]],75,0],"36":[[["d3e4",89],["a4d1",0],["a1d1",0],["a4f4",-62],["f3h4",-198],["g1f1",-210]],0,0],"38":[[["e1e7",440],["d3e4",-533],["d3g6",-720],["a4e4",-1036],["a4g4",-2090],["a4c6",-99994]],440,1],"40":[[["a4d7",99993],["d3e4",-99994],["a4e4",-99994],["a4g4",-99994],["a4c6",-99994],["d3f1",-99996]],99993,1],"42":[[["d3f5",99995],["d3e2",-1366],["d3c2",-3022],["d3b5",-4304],["d3f1",-99992],["d3c4",-99994]],99995,1],"44":[[["f5d7",99997],["d1d8",-99994],["g2g3",-99998],["h2h3",-99998],["c3c4",-99998],["g2g4",-99998]],99997,1],"46":[[["a3e7",99999],["f6e7",-542],["g2g3",-99998],["h2h3",-99998],["c3c4",-99998],["g2g4",-99998]],99999,1]},"hp":37,"hev":0,"hdrop":477},{"id":"rubinstein","t":"La Inmortal de Rubinstein","w":"Gersz Rotlewi","b":"Akiba Rubinstein","ev":"Łódź","y":1907,"side":"b","lvl":"Medio","from":19,"res":"0-1","intro":"Juegas con negras. Rubinstein, famoso por su juego posicional, firmó aquí uno de los ataques más bonitos de la historia.","mv":["d2d4","d7d5","g1f3","e7e6","e2e3","c7c5","c2c4","b8c6","b1c3","g8f6","d4c5","f8c5","a2a3","a7a6","b2b4","c5d6","c1b2","e8g8","d1d2","d8e7","f1d3","d5c4","d3c4","b7b5","c4d3","f8d8","d2e2","c8b7","e1g1","c6e5","f3e5","d6e5","f2f4","e5c7","e3e4","a8c8","e4e5","c7b6","g1h1","f6g4","d3e4","e7h4","g2g3","c8c3","g3h4","d8d2","e2d2","b7e4","d2g2","c3h3"],"an":{"19":[[["d5c4",9],["d8e7",8],["d6b8",-21],["d6c7",-25],["c6e7",-28],["d6e7",-32]],8,0],"21":[[["d5c4",67],["f8d8",36],["d6c7",18],["h7h6",17],["d6b8",9],["d6b8",8]],67,0],"23":[[["b7b5",74],["f8d8",69],["b7b6",36],["c6e5",27],["b7b6",23],["h7h6",23]],74,0],"25":[[["f8d8",72],["c6e5",52],["c8b7",42],["d6b8",3],["d6e5",-13],["h7h6",-30]],72,0],"27":[[["c6e5",65],["c8b7",64],["a8b8",31],["e6e5",27],["h7h6",25],["f6g4",14]],64,0],"29":[[["c6e5",69],["a8c8",53],["c6b8",25],["f6d7",25],["h7h6",13],["f6g4",5]],69,0],"31":[[["d6e5",64],["b7g2",-409],["a8c8",-443],["a6a5",-454],["h7h5",-454],["h7h5",-472]],64,0],"33":[[["e5c7",120],["e5b8",111],["e5d6",101],["e5c3",3],["d8d3",-95],["f6g4",-368]],120,0],"35":[[["h7h5",234],["c7b6",213],["f6h5",210],["a8c8",184],["d8d7",176],["e6e5",161]],184,0],"37":[[["f6g4",322],["f6g4",311],["d8d3",304],["e7d7",122],["f6d5",88],["f6h5",83]],317,0],"39":[[["f6g4",389],["d8d3",331],["f6d5",175],["f6h5",123],["e7d7",98],["f6e8",46]],389,0],"41":[[["e7h4",478],["g4h2",365],["c8c3",354],["h7h5",250],["b7e4",245],["g4e3",227]],478,0],"43":[[["c8c3",738],["h4e7",379],["b7e4",166],["h4h2",24],["d8d2",-137],["f7f5",-346]],738,0],"45":[[["d8d2",1170],["c3e3",58],["c3e3",-34],["f7f5",-443],["c3h3",-485],["g4e3",-501]],1170,1],"47":[[["b7e4",1652],["g4f2",-330],["c3c6",-676],["c3c6",-877],["b7c6",-1036],["b7d5",-1086]],1652,1],"49":[[["c3h3",99993],["c3c2",99987],["e4g2",152],["c3c4",-17],["c3e3",-93],["g4f2",-485]],99993,0]},"hp":20,"hev":18,"hdrop":101},{"id":"torre","t":"El molino de Torre","w":"Carlos Torre","b":"Emanuel Lasker","ev":"Moscú","y":1925,"side":"w","lvl":"Medio","from":28,"res":"1-0","intro":"El mexicano Carlos Torre contra el excampeón del mundo Emanuel Lasker. Lasker estaba mejor, pero en la jugada 25 llega una sorpresa.","mv":["d2d4","g8f6","g1f3","e7e6","c1g5","c7c5","e2e3","c5d4","e3d4","f8e7","b1d2","d7d6","c2c3","b8d7","f1d3","b7b6","d2c4","c8b7","d1e2","d8c7","e1g1","e8g8","f1e1","f8e8","a1d1","d7f8","g5c1","f6d5","f3g5","b6b5","c4a3","b5b4","c3b4","d5b4","e2h5","e7g5","c1g5","b4d3","d1d3","c7a5","b2b4","a5f5","d3g3","h7h6","a3c4","f5d5","c4e3","d5b5","g5f6","b5h5","g3g7","g8h8","g7f7","h8g8","f7g7","g8h8","g7b7","h8g8","b7g7","g8h8","g7g5","h8h7","g5h5","h7g6","h5h3","g6f6","h3h6","f6g5","h6h3","e8b8","h3g3","g5f6","g3f3","f6g6","a2a3","a7a5","b4a5","a8a5","e3c4","a5d5","f3f4","f8d7","e1e6","g6g5","g2g3"],"an":{"28":[[["f3g5",-16],["c4a3",-18],["g2g3",-19],["a2a4",-22],["e2c2",-24],["d3b1",-26]],-16,0],"30":[[["c4a3",-19],["d3h7",-422],["d3h7",-437],["c4d6",-414],["c4a5",-440],["g5e6",-482]],-19,1],"32":[[["a3b5",-42],["c3b4",-48],["a3b1",-85],["c3c4",-179],["a3c4",-188],["a3c4",-192]],-48,0],"34":[[["d3b1",-39],["a3b5",-76],["d3b5",-76],["e2h5",-79],["d3c4",-93],["d3e4",-109]],-79,0],"36":[[["h5g5",-53],["c1g5",-146],["a3b5",-422],["d3b5",-527],["d3b5",-518],["d4d5",-603]],-146,0],"38":[[["d1d3",-162],["e1e3",-476],["e1e2",-585],["e1f1",-630],["h2h4",-631],["d4d5",-647]],-162,0],"40":[[["b2b4",-161],["e1e3",-394],["e1b1",-432],["e1c1",-440],["d3c3",-459],["a3c2",-459]],-161,1],"42":[[["d3h3",-167],["d3g3",-286],["a3c4",-415],["d3c3",-466],["e1e3",-499],["e1d1",-506]],-286,0],"44":[[["a3c4",-24],["a3b5",-292],["h2h4",-430],["d4d5",-443],["e1e3",-450],["d4d5",-457]],-24,1],"46":[[["c4e3",88],["g5f6",-106],["c4e5",-325],["c4d6",-326],["g3g4",-353],["e1d1",-365]],88,1],"48":[[["g5f6",528],["a2a4",-58],["e1c1",-76],["d4d5",-256],["h2h4",-283],["e1d1",-288]],528,1],"50":[[["g3g7",549],["f6g7",-448],["e3f5",-608],["e3c4",-676],["d4d5",-733],["a2a3",-879]],549,1],"52":[[["g7g5",554],["g7g6",523],["g7f7",547],["g7g3",537],["g7g4",534],["d4d5",-536]],547,0],"54":[[["f7g7",531],["f7b7",-391],["f7c7",-561],["f7e7",-714],["f7f8",-811],["e3f5",-950]],531,1],"56":[[["g7b7",549],["g7g4",543],["g7f7",540],["g7g3",538],["g7g6",532],["g7g5",538]],549,0],"58":[[["b7g7",538],["e3f5",-317],["e3d5",-343],["h2h4",-355],["e3c4",-363],["f2f3",-440]],538,1],"60":[[["g7b7",553],["g7a7",543],["g7g6",537],["g7g5",535],["g7g3",525],["g7g3",525]],535,0],"62":[[["g5g7",543],["g5h5",530],["g5g3",-370],["g5g4",-437],["g5a5",-476],["e3c4",-525]],530,0],"64":[[["h5a5",526],["h5h3",502],["h5h4",496],["g2g4",486],["h5b5",484],["e3c4",347]],502,0],"66":[[["h3h6",506],["d4d5",493],["e1d1",483],["g1f1",480],["e1b1",466],["a2a3",453]],506,0],"68":[[["h6h3",542],["h6h8",505],["e3g4",141],["h6e6",-299],["h6e6",-293],["e3c4",-333]],542,0],"70":[[["d4d5",546],["h3g3",546],["f2f4",538],["e3c4",533],["e1b1",522],["a2a3",517]],546,0],"72":[[["d4d5",543],["g3f3",540],["e1b1",534],["a2a3",528],["e3c4",527],["h2h3",489]],540,0],"74":[[["d4d5",549],["a2a3",547],["e1b1",538],["e3c4",526],["f3g3",518],["b4b5",494]],547,0],"76":[[["d4d5",509],["h2h3",486],["e3c2",483],["e1c1",451],["b4a5",491],["e3c4",489]],491,0],"78":[[["h2h3",519],["e3c4",515],["d4d5",510],["e3c2",493],["h2h4",488],["f3g3",488]],515,0],"80":[[["f3f4",515],["f3d3",500],["f3g3",457],["h2h3",384],["c4e3",361],["g2g3",345]],515,0],"82":[[["e1e6",676],["g2g3",535],["h2h4",526],["g1f1",521],["f4e4",519],["h2h3",517]],676,0],"84":[[["g2g3",775],["f4g4",539],["f4e4",539],["c4b6",248],["h2h3",7],["g1f1",-63]],775,0]},"hp":47,"hev":-111,"hdrop":447},{"id":"fischer56","t":"La partida del siglo","w":"Donald Byrne","b":"Bobby Fischer","ev":"Nueva York","y":1956,"side":"b","lvl":"Difícil","from":19,"res":"0-1","intro":"Juegas con negras, como Fischer, que tenía 13 años. Prepárate para jugadas que parecen imposibles.","mv":["g1f3","g8f6","c2c4","g7g6","b1c3","f8g7","d2d4","e8g8","c1f4","d7d5","d1b3","d5c4","b3c4","c7c6","e2e4","b8d7","a1d1","d7b6","c4c5","c8g4","f4g5","b6a4","c5a3","a4c3","b2c3","f6e4","g5e7","d8b6","f1c4","e4c3","e7c5","f8e8","e1f1","g4e6","c5b6","e6c4","f1g1","c3e2","g1f1","e2d4","f1g1","d4e2","g1f1","e2c3","f1g1","a7b6","a3b4","a8a4","b4b6","c3d1","h2h3","a4a2","g1h2","d1f2","h1e1","e8e1","b6d8","g7f8","f3e1","c4d5","e1f3","f2e4","d8b8","b7b5","h3h4","h7h5","f3e5","g8g7","h2g1","f8c5","g1f1","e4g3","f1e1","c5b4","e1d1","d5b3","d1c1","g3e2","c1b1","e2c3","b1c1","a2c2"],"an":{"19":[[["c8g4",-8],["c8e6",-35],["f6h5",-49],["a7a5",-52],["b6d7",-57],["f8e8",-60]],-8,0],"21":[[["b6a4",219],["b6d7",25],["h7h6",21],["f8e8",10],["f8e8",3],["g4f3",1]],219,1],"23":[[["a4c3",266],["g4f3",7],["b7b5",3],["a4b6",-53],["a4b2",-361],["h7h6",-373]],266,1],"25":[[["f6e4",259],["d8d6",73],["h7h6",38],["a7a5",20],["b7b5",5],["c6c5",-1]],259,1],"27":[[["d8d5",293],["d8c7",183],["d8e8",176],["d8e8",176],["d8d7",131],["d8c8",43]],285,0],"29":[[["e4c3",275],["f8e8",150],["g4f3",96],["a8e8",37],["c6c5",31],["a8c8",27]],275,0],"31":[[["c3b5",280],["f8e8",230],["a8e8",105],["c3b1",86],["g4f3",7],["c3d1",-159]],230,0],"33":[[["g4e6",230],["c3b5",-85],["g4f3",-147],["c3b1",-150],["b6c7",-255],["c3d1",-282]],230,1],"35":[[["e6c4",576],["c3b5",-461],["c3d1",-476],["c3e4",-549],["c3e4",-555],["c3b1",-582]],576,1],"37":[[["c3e2",559],["c3d1",69],["g7d4",-183],["c3b5",-340],["c4e2",-373],["c3d5",-404]],559,1],"39":[[["e2c1",683],["e2g3",683],["e2d4",666],["e2c3",655],["e2f4",638],["a7b6",514]],666,0],"41":[[["d4e2",645],["a7b6",627],["d4f3",137],["g7f8",-124],["d4b5",-228],["d4b5",-241]],645,0],"43":[[["e2c3",649],["e2d4",643],["e2f4",642],["a7b6",633],["e2c1",631],["e2g3",616]],649,0],"45":[[["a7b6",668],["c3e2",660],["c3d1",293],["h7h5",158],["h7h6",123],["g7f6",86]],668,0],"47":[[["c3e2",662],["a8a4",610],["b6b5",521],["c4d5",455],["c4a2",413],["c4b5",377]],610,0],"49":[[["c3d1",691],["c3e2",624],["a4a2",514],["a4a6",353],["g7f8",336],["a4a8",296]],691,0],"51":[[["c4d5",689],["a4a2",670],["c4a2",603],["d1b2",585],["d1c3",582],["a4a8",581]],670,0],"53":[[["d1f2",739],["d1c3",638],["a2b2",559],["d1b2",532],["c4e2",503],["a2a1",495]],739,0],"55":[[["e8e1",760],["f2e4",737],["e8f8",684],["e8a8",684],["e8e4",680],["e8b8",642]],760,0],"57":[[["g7f8",828],["e1e8",694]],828,0],"59":[[["f2e4",814],["b7b5",788],["c4d5",788],["a2e2",766],["h7h6",743],["h7h5",730]],788,0],"61":[[["f2e4",856],["d5f3",839],["h7h6",830],["b7b5",799],["f2d3",786],["h7h5",781]],856,0],"63":[[["h7h6",936],["e4g5",871],["g8g7",869],["h7h5",867],["b7b5",828],["e4d6",824]],828,0],"65":[[["g8g7",952],["h7h5",923],["e4f6",898],["b5b4",883],["e4d6",866],["h7h6",778]],923,0],"67":[[["g8g7",1078],["e4f6",906],["a2e2",865],["e4c5",816],["b5b4",815],["a2d2",803]],1078,0],"69":[[["a2a1",1309],["f8d6",1295],["f8c5",1276],["a2d2",1148],["b5b4",1135],["a2a4",1084]],1276,0],"71":[[["e4g3",99991],["a2a1",99987],["a2d2",2033],["e4c3",1801],["c5f2",1780],["c5d6",1270]],99991,0],"73":[[["a2e2",99993],["d5b3",99993],["c5e3",99991],["c5b4",99991],["c5f2",99991],["a2a1",99989]],99991,0],"75":[[["d5b3",99993],["a2d2",99991],["b4c3",99989],["b4d6",99987],["g3e2",99985],["g3e4",99981]],99993,0],"77":[[["g3e2",99995],["b4c3",99993],["b3c2",99993],["b4a3",99991],["b4d2",99991],["g3e4",99991]],99995,0],"79":[[["e2c3",99997],["b4a3",99993],["b4d2",99993],["b4c3",99993],["a2c2",99991],["b4d6",99991]],99997,0],"81":[[["b4a3",99999],["a2c2",99999],["c3e2",99995],["c6c5",99993],["g7h7",99993],["b4c5",99993]],99999,0]},"hp":20,"hev":34,"hdrop":279},{"id":"botvinnik","t":"La obra maestra de Botvinnik","w":"Mijaíl Botvinnik","b":"José Raúl Capablanca","ev":"Torneo AVRO, Países Bajos","y":1938,"side":"w","lvl":"Difícil","from":28,"res":"1-0","intro":"El futuro campeón del mundo contra el excampeón cubano. Una lucha estratégica que termina con una de las combinaciones más famosas.","mv":["d2d4","g8f6","c2c4","e7e6","b1c3","f8b4","e2e3","d7d5","a2a3","b4c3","b2c3","c7c5","c4d5","e6d5","f1d3","e8g8","g1e2","b7b6","e1g1","c8a6","d3a6","b8a6","c1b2","d8d7","a3a4","f8e8","d1d3","c5c4","d3c2","a6b8","a1e1","b8c6","e2g3","c6a5","f2f3","a5b3","e3e4","d7a4","e4e5","f6d7","c2f2","g7g6","f3f4","f7f5","e5f6","d7f6","f4f5","e8e1","f1e1","a8e8","e1e6","e8e6","f5e6","g8g7","f2f4","a4e8","f4e5","e8e7","b2a3","e7a3","g3h5","g6h5","e5g5","g7f8","g5f6","f8g8","e6e7","a3c1","g1f2","c1c2","f2g3","c2d3","g3h4","d3e4","h4h5","e4e2","h5h4","e2e4","g2g4","e4e1","h4h5"],"an":{"28":[[["d3c2",-29],["d3d2",-55],["d3d1",-55],["d3b1",-57],["d3f5",-726],["d3h7",-743]],-29,0],"30":[[["e2g3",0],["a1e1",-8],["e2f4",-9],["h2h3",-30],["h2h3",-33],["b2c1",-39]],-8,0],"32":[[["e2g3",14],["e2f4",0],["b2c1",-27],["h2h3",-42],["g1h1",-49],["c2d1",-61]],14,0],"34":[[["f2f3",120],["e1e2",-2],["b2c1",-18],["h2h3",-34],["g1h1",-69],["c2f5",-93]],120,0],"36":[[["e3e4",164],["a4a5",90],["e1e2",87],["c2f2",87],["c2d1",86],["c2d1",48]],164,0],"38":[[["c2f2",163],["c2f2",163],["e4e5",159],["c2e2",138],["c2d1",128],["f1f2",103]],159,0],"40":[[["e1e2",202],["f3f4",191],["g3f5",190],["c2e2",172],["c2f2",169],["e1e3",164]],169,0],"42":[[["f2e3",154],["f2e3",154],["h2h4",121],["g3h1",102],["h2h3",77],["e1e2",63]],145,0],"44":[[["e5f6",178],["g3h1",138],["g3f5",87],["g3f5",54],["h2h3",58],["e1e3",52]],178,0],"46":[[["f4f5",177],["h2h3",57],["e1e5",-16],["e1e8",-60],["e1b1",-65],["h2h4",-127]],177,0],"48":[[["f1e1",172],["f2e1",-39],["f5g6",-473],["h2h4",-537],["h2h3",-550],["f2f4",-560]],172,0],"50":[[["e1e6",253],["f5g6",11],["e1f1",-71],["e1d1",-98],["e1e8",-89],["g3f1",-109]],253,1],"52":[[["f5e6",324],["h2h3",-400],["g3h5",-415],["g3f1",-496],["f2f1",-505],["b2c1",-544]],324,0],"54":[[["f2f4",328],["h2h3",104],["h2h4",75],["f2e2",71],["f2e3",70],["f2e1",0]],328,1],"56":[[["f4c7",328],["f4e5",243],["f4d6",206],["b2a3",-106],["h2h3",-112],["f4e3",-130]],243,0],"58":[[["b2a3",245],["h2h4",188],["h2h3",107],["g3e2",61],["g3f1",41],["g1h1",0]],245,0],"60":[[["g3h5",382],["e5c7",0],["g3f1",-210],["g3e2",-227],["h2h4",-384],["e6e7",-412]],382,1],"62":[[["e5g5",531],["e5c7",-477],["e5c7",-582],["e5g3",-564],["h2h4",-571],["g2g3",-586]],531,1],"64":[[["g5f6",555],["h2h4",-750],["e6e7",-828],["g5h6",-828],["g5f4",-914],["g5f5",-915]],555,1],"66":[[["e6e7",601],["f6d8",603],["f6g5",596],["f6f7",544],["h2h3",65],["h2h4",0]],601,0],"68":[[["g1f2",629],["f6f1",-719]],629,1],"70":[[["f2g3",704],["f2e1",610],["f2e3",617],["f2e3",617],["f2f1",530],["f2f3",479]],704,0],"72":[[["g3h4",964],["g3f2",701],["g3f4",81],["f6f3",-532]],964,0],"74":[[["h4h5",935],["h4g5",25],["h4g3",-113],["f6f4",-1525],["h4h3",-99998],["g2g4",-99998]],935,1],"76":[[["h5h6",1058],["h5h4",1057],["g2g4",815],["h5g5",0],["f6f3",-444]],1057,0],"78":[[["g2g4",1073],["h4h5",1041],["h4g3",364],["h4h3",219],["h4g5",0],["f6f4",-1292]],1073,0],"80":[[["h4h5",99987],["h4g5",1130],["h4h3",953],["f6f2",-1335]],99987,0]},"hp":33,"hev":-5,"hdrop":148},{"id":"fischer72","t":"Fischer–Spasski, sexta partida","w":"Bobby Fischer","b":"Borís Spasski","ev":"Campeonato del Mundo, Reikiavik","y":1972,"side":"w","lvl":"Difícil","from":22,"res":"1-0","intro":"Fischer, que casi siempre abría con 1.e4, sorprendió con 1.c4. Una partida posicional perfecta; al acabar, el propio Spasski aplaudió.","mv":["c2c4","e7e6","g1f3","d7d5","d2d4","g8f6","b1c3","f8e7","c1g5","e8g8","e2e3","h7h6","g5h4","b7b6","c4d5","f6d5","h4e7","d8e7","c3d5","e6d5","a1c1","c8e6","d1a4","c7c5","a4a3","f8c8","f1b5","a7a6","d4c5","b6c5","e1g1","a8a7","b5e2","b8d7","f3d4","e7f8","d4e6","f7e6","e3e4","d5d4","f2f4","f8e7","e4e5","c8b8","e2c4","g8h8","a3h3","d7f8","b2b3","a6a5","f4f5","e6f5","f1f5","f8h7","c1f1","e7d8","h3g3","a7e7","h2h4","b8b7","e5e6","b7c7","g3e5","d8e8","a2a4","e8d8","f1f2","d8e8","f2f3","e8d8","c4d3","d8e8","e5e4","h7f6","f5f6","g7f6","f3f6","h8g8","d3c4","g8h8","e4f4"],"an":{"22":[[["f1d3",16],["f1e2",15],["b2b3",12],["d1d2",2],["h2h3",-1],["d1a4",-6]],-6,0],"24":[[["b2b3",5],["d4c5",-16],["a4a3",-18],["f1d3",-33],["f1e2",-53],["h2h3",-70]],-18,0],"26":[[["f1e2",-18],["f1d3",-20],["f1b5",-21],["d4c5",-20],["b2b3",-29],["h2h3",-34]],-21,0],"28":[[["d4c5",-15],["b5d3",-15],["b5e2",-20],["b5a4",-25],["e1g1",-46],["b5f1",-47]],-15,0],"30":[[["e1g1",-8],["b5e2",-18],["h2h3",-20],["b2b3",-35],["b5a4",-38],["b5d3",-40]],-8,0],"32":[[["b5e2",18],["b5a4",-10],["b5d3",-19],["b5e8",-458],["c1c5",-547],["b5c6",-555]],18,0],"34":[[["f3d4",23],["f1d1",8],["c1c3",8],["b2b3",4],["h2h3",4],["c1c2",0]],23,0],"36":[[["d4e6",30],["a3c3",29],["d4b3",-8],["d4b5",-14],["d4f3",-20],["d4c2",-25]],30,0],"38":[[["e3e4",37],["h2h3",20],["b2b3",16],["a3a5",12],["a3c3",12],["h2h4",10]],37,0],"40":[[["f2f4",94],["h2h3",39],["a3b3",33],["f2f3",35],["e2c4",29],["f2f3",35]],94,0],"42":[[["e4e5",129],["a3h3",125],["a3g3",75],["b2b4",65],["f1d1",40],["h2h4",24]],129,0],"44":[[["e2c4",166],["e2c4",170],["c1c2",159],["f1f2",143],["a3d3",141],["a3f3",135]],166,0],"46":[[["a3h3",187],["h2h3",115],["c4d3",109],["f1f2",155],["a3g3",145],["a3d3",119]],187,0],"48":[[["b2b3",271],["f1f2",264],["c1c2",257],["f1f3",227],["f4f5",201],["c1e1",200]],271,0],"50":[[["a2a4",265],["c1c2",253],["c1e1",249],["f1f2",247],["f1f3",231],["f4f5",217]],217,0],"52":[[["h3f5",310],["f1f5",303],["c1e1",258],["h3g3",236],["e5e6",173],["a2a4",121]],303,0],"54":[[["e5e6",317],["h3g3",316],["c1f1",270],["h3g4",263],["c1e1",241],["h3d3",233]],270,0],"56":[[["h3g3",354],["e5e6",349],["a2a4",342],["h3d3",306],["h3f3",280],["h3g4",269]],354,0],"58":[[["h2h4",444],["e5e6",407],["e5e6",429],["h2h3",348],["c4d3",328],["g3d3",326]],444,0],"60":[[["e5e6",417],["g3g6",415],["g3d3",403],["g3f4",395],["g3f3",373],["f1f4",363]],417,0],"62":[[["a2a4",511],["f1f3",497],["f5d5",493],["a2a3",487],["f1f2",471],["f5f3",493]],477,0],"64":[[["f1f3",511],["a2a3",511],["a2a4",510],["c4d3",507],["f5f3",499],["e5g3",496]],510,0],"66":[[["f1f3",518],["e5g3",505],["c4d3",498],["e5e4",481],["f5f3",490],["f5f4",483]],502,0],"68":[[["f2f1",546],["e5g3",500],["f2f3",518],["f5f4",511],["f5f3",508],["f2f4",505]],518,0],"70":[[["c4d3",537],["g1f1",531],["f3f2",532],["f3f1",525],["e5g3",515],["f5h5",509]],537,0],"72":[[["e5e4",685],["f5f7",672],["d3c4",548],["d3b5",538],["f3f1",488],["f3f4",533]],685,0],"74":[[["f5f6",682],["e4e5",590],["e4f4",559],["e4e1",25],["h4h5",-1],["e4g4",-11]],682,0],"76":[[["f3f6",713],["e4f4",392],["d3c4",266],["f3g3",148],["g1h2",111],["e4f5",59]],713,0],"78":[[["d3b5",838],["d3c4",838],["f6h6",655],["e4d5",577],["e4f4",483],["e4f3",469]],838,0],"80":[[["e4f4",1056],["e4f5",985],["e4e5",985],["e4f3",957],["c4d3",689],["e4g4",674]],1056,0]},"hp":39,"hev":-42,"hdrop":78},{"id":"kasparov","t":"La Inmortal de Kaspárov","w":"Garri Kaspárov","b":"Veselin Topálov","ev":"Wijk aan Zee","y":1999,"side":"w","lvl":"Difícil","from":26,"res":"1-0","intro":"Para muchos, la mejor partida de la historia. Hasta la jugada 23 parece tranquila; después, el rey negro tendrá que viajar muy lejos.","mv":["e2e4","d7d6","d2d4","g8f6","b1c3","g7g6","c1e3","f8g7","d1d2","c7c6","f2f3","b7b5","g1e2","b8d7","e3h6","g7h6","d2h6","c8b7","a2a3","e7e5","e1c1","d8e7","c1b1","a7a6","e2c1","e8c8","c1b3","e5d4","d1d4","c6c5","d4d1","d7b6","g2g3","c8b8","b3a5","b7a8","f1h3","d6d5","h6f4","b8a7","h1e1","d5d4","c3d5","b6d5","e4d5","e7d6","d1d4","c5d4","e1e7","a7b6","f4d4","b6a5","b2b4","a5a4","d4c3","d6d5","e7a7","a8b7","a7b7","d5c4","c3f6","a4a3","f6a6","a3b4","c2c3","b4c3","a6a1","c3d2","a1b2","d2d1","h3f1","d8d2","b7d7","d2d7","f1c4","b5c4","b2h8","d7d3","h8a8","c4c3","a8a4","d1e1","f3f4","f7f5","b1c1","d3d2","a4a7"],"an":{"26":[[["d4e5",61],["h6e3",51],["h6d2",39],["c1b3",30],["g2g4",17],["c1e2",15]],30,0],"28":[[["b3d4",25],["d1d4",17],["c3a2",-250],["c3e2",-272],["c3b5",-394],["f1b5",-420]],17,0],"30":[[["d4d1",31],["d4d2",26],["d4d3",-315],["h6d2",-328],["c3b5",-330],["h6e3",-356]],31,0],"32":[[["h6f4",36],["h6h4",33],["h6e3",32],["a3a4",25],["g2g3",14],["h6h3",11]],14,0],"34":[[["h6e3",26],["h6f4",24],["g3g4",13],["b3a5",11],["f1g2",3],["f1h3",1]],11,0],"36":[[["f1h3",7],["b2b4",-16],["f1d3",-25],["h6f4",-28],["g3g4",-30],["h6g5",-43]],7,0],"38":[[["c3d5",-30],["e4d5",-49],["h1e1",-73],["h6f4",-74],["h6c1",-84],["h6d2",-95]],-74,0],"40":[[["h1e1",-66],["h1f1",-106],["b1a1",-102],["h3g2",-102],["h1g1",-106],["b2b3",-109]],-66,0],"42":[[["c3a2",-75],["c3d5",-93],["c3e2",-112],["b2b4",-326],["e4e5",-431],["c3b5",-461]],-93,0],"44":[[["a5c6",-76],["e4d5",-92],["f4d2",-583],["f4c1",-632],["f4g5",-647],["f4h6",-656]],-92,0],"46":[[["d1d4",-40],["a5c6",-88],["c2c4",-111],["f4d6",-138],["e1e5",-205],["e1e4",-233]],-40,0],"48":[[["e1e7",11],["f4d4",-163],["a5c6",-570],["a5c6",-587],["f4d2",-622],["c2c4",-629]],11,1],"50":[[["f4d4",30],["a5c4",-197],["f4d2",-498],["f4d2",-507],["e7e6",-560],["e7e5",-589]],30,1],"52":[[["b2b4",11],["d4c3",-200],["e7a7",-276],["b1c1",-297],["e7f7",-334],["b2b3",-322]],11,1],"54":[[["d4c3",67],["d4e3",-189],["e7a7",-220],["h3e6",-327],["d4d3",-330],["e7f7",-435]],67,1],"56":[[["e7a7",2],["c3c7",0],["h3e6",0],["h3f1",-225],["e7e1",-298],["c3f6",-363]],2,0],"58":[[["a7b7",11],["a7a6",0],["c3c7",0],["c3f6",-126],["h3e6",-341],["b1c1",-408]],11,0],"60":[[["c3f6",49],["c3c4",-418],["c3e5",-480],["b7a7",-519],["b7c7",-562],["c3e1",-644]],49,1],"62":[[["f6a6",64],["f6b2",-35],["f6b2",-33],["b1c1",-452],["f6d8",-99992],["b7d7",-99994]],64,0],"64":[[["h3d7",68],["c2c3",-21],["a6f6",-321],["b7d7",-319],["b1b2",-808],["b1c1",-817]],-21,0],"66":[[["a6a1",-5],["a6a3",-552],["a6a5",-625],["a6f6",-1438],["a6a4",-99982],["b1c1",-99996]],-5,1],"68":[[["a1b2",-9],["a1a5",-554],["a1a3",-617],["a1a2",-645],["a1a2",-635],["a1a6",-670]],-9,1],"70":[[["h3f1",-10],["b2a3",-573],["b7c7",-679],["b7a7",-809],["b7d7",-857],["h3e6",-855]],-10,1],"72":[[["b7d7",273],["f1c4",-13],["b2d2",-244],["f1e2",-915],["b7a7",-1505],["b7b5",-99986]],273,1],"74":[[["f1c4",268],["f1e2",-826],["h2h4",-973],["b1a1",-1077],["g3g4",-1132],["h2h3",-1168]],268,1],"76":[[["b2h8",278],["b2c2",260],["b2c1",242],["f3f4",-266],["g3g4",-281],["h2h4",-310]],278,0],"78":[[["f3f4",335],["h8f6",300],["h8a8",292],["h8a8",298],["h8e8",266],["h8a1",264]],292,0],"80":[[["a8a4",379],["a8c6",367],["a8a1",220],["a8c8",211],["a8a2",99],["b1a2",0]],379,0],"82":[[["f3f4",432],["a4e4",417],["a4f4",391],["a4c6",349],["a4h4",311],["b1c2",304]],432,0],"84":[[["a4a7",488],["b1c1",450],["a4e8",389],["g3g4",349],["a4c6",330],["a4c4",313]],450,0],"86":[[["a4a7",511],["h2h3",378],["a4e8",314],["h2h4",300],["a4c6",297],["g3g4",277]],511,0]},"hp":61,"hev":-76,"hdrop":160},{"id":"carlsen","t":"Carlsen retiene el título","w":"Magnus Carlsen","b":"Serguéi Kariakin","ev":"Campeonato del Mundo (desempate rápido), Nueva York","y":2016,"side":"w","lvl":"Difícil","from":56,"res":"1-0","intro":"Última partida del desempate, el día del 26.º cumpleaños de Carlsen. Le bastaban unas tablas, pero lo remató con estilo.","mv":["e2e4","c7c5","g1f3","d7d6","d2d4","c5d4","f3d4","g8f6","f2f3","e7e5","d4b3","f8e7","c2c4","a7a5","c1e3","a5a4","b3c1","e8g8","b1c3","d8a5","d1d2","b8a6","f1e2","a6c5","e1g1","c8d7","a1b1","f8c8","b2b4","a4b3","a2b3","a5d8","c1d3","c5e6","d3b4","d7c6","f1d1","h7h5","e2f1","h5h4","d2f2","f6d7","g2g3","a8a3","f1h3","c8a8","b4c2","a3a6","c2b4","a6a5","b4c2","b7b6","d1d2","d8c7","b1d1","e7f8","g3h4","e6f4","e3f4","e5f4","h3d7","c7d7","c2b4","a5a3","b4c6","d7c6","c3b5","a3b3","b5d4","c6c4","d4b3","c4b3","f2e2","f8e7","g1g2","b3e6","h4h5","a8a3","d2d3","a3a2","d3d2","a2a3","d2d3","a3a7","d3d5","a7c7","e2d2","e6f6","d5f5","f6h4","d1c1","c7a7","d2f4","a7a2","g2h1","h4f2","c1c8","g8h7","f4h6"],"an":{"56":[[["g1h1",197],["h3f5",181],["c3d5",180],["g3h4",179],["h3f5",175],["h3e6",180]],179,0],"58":[[["h3f5",174],["h3d7",169],["f2f1",157],["e3f4",145],["f2f1",154],["h3f1",129]],145,0],"60":[[["h3d7",158],["c2d4",128],["b3b4",122],["f2e1",92],["g1h1",92],["c3e2",87]],158,0],"62":[[["c3e2",159],["f2b6",149],["g1h1",153],["c2d4",129],["f2g2",101],["b3b4",95]],63,0],"64":[[["c3d5",86],["c3d5",68],["d2b2",74],["b4c6",75],["c3e2",54],["b4d5",8]],75,0],"66":[[["c3b5",47],["c3d5",45],["g1h1",40],["d2b2",33],["d1b1",3],["f2g2",1]],47,0],"68":[[["b5d4",109],["d2c2",-47],["f2e2",-86],["f2f1",-72],["g1g2",-115],["g1h1",-116]],109,0],"70":[[["d4b3",112],["g1g2",-123],["d2c2",-130],["f2e2",-139],["g1h1",-143],["f2f1",-150]],112,1],"72":[[["d2d3",108],["f2e2",106],["g1g2",96],["f2f1",61],["g1h1",52],["g1f1",38]],106,0],"74":[[["h4h5",96],["g1g2",94],["d2b2",73],["e2d3",71],["g1h1",57],["d2d5",49]],94,0],"76":[[["h4h5",119],["d2d5",111],["e2b5",80],["d2b2",54],["d2b2",52],["e2f2",35]],119,0],"78":[[["d2d5",150],["d2d5",141],["e2f2",117],["e2b5",110],["d2d4",93],["d2c2",87]],148,0],"80":[[["d3d2",128],["d1d2",125],["e2a2",-563],["e2d2",-570],["d1e1",-624],["e2f2",-645]],128,0],"82":[[["d2d3",148],["d2d5",130],["e2b5",103],["e2f2",96],["d2d4",89],["d2c2",84]],148,0],"84":[[["d3d5",169],["d1d2",154],["d3d2",146],["d3d4",144],["e2f2",132],["e2e1",56]],169,0],"86":[[["e2d2",197],["e2b2",183],["d1d2",178],["e2d3",160],["e2b5",128],["d1d3",117]],197,0],"88":[[["d5f5",285],["d2d4",173],["d1b1",168],["d2a2",159],["d1c1",162],["d1f1",162]],285,0],"90":[[["d2f4",267],["d2f2",265],["d2a2",245],["d2d5",218],["d1c1",217],["g2h1",189]],217,0],"92":[[["c1c8",320],["d2f4",295],["c1c2",286],["c1c6",274],["c1d1",261],["c1d1",262]],295,0],"94":[[["g2h1",356],["c1c2",-99994],["f4d2",-99994],["g2g1",-99996],["g2f1",-99998]],356,1],"96":[[["c1g1",364],["f5g5",261],["f4g3",240],["c1c8",-557],["f4d2",-99992],["c1c2",-99998]],-557,0],"98":[[["f4h6",99997],["f5g5",-711],["c8h8",-99992],["f4g3",-99994],["f4h4",-99998],["c8c2",-99998]],99997,1]},"hp":51,"hev":-99,"hdrop":74}]/*FINGM*/;
const GM_LV=['Fácil','Medio','Difícil'];
let gmP=store.get('gm',{});
const saveGm=()=>store.set('gm',gmP);
const gmWp=s=>{const c=Math.max(-1500,Math.min(1500,s));return 50+50*(2/(1+Math.exp(-0.00368208*c))-1)};
// puntos de una jugada: 5 si coincide (10 en las jugadas clave); si no, según lo que pierde frente a la del maestro
function gmPts(same,gs,ms,key,hinted){
  let p,lab;
  if(same){p=5;lab='same'}
  else{const d=gmWp(ms)-gmWp(gs);
    if(d<=-3){p=5;lab='better'}else if(d<=2){p=4;lab='equal'}else if(d<=5){p=3;lab='good'}else if(d<=10){p=2;lab='ok'}else if(d<=20){p=1;lab='inacc'}else{p=0;lab='bad'}}
  if(key)p*=2;if(hinted)p=Math.floor(p/2);return{p,lab}}
function gmList(){cancel();clk=null;tab='reto';setHash('adivina');loadStart();pc='w';act={type:'gm',st:'pick'};render()}
function startGm(id){
  const G=GM.find(g=>g.id===id);if(!G)return;
  cancel();clk=null;tab='reto';setHash('adivina');loadStart();pc=G.side;
  act={type:'gm',G,id,p:0,n:0,max:0,pts:0,hit:0,st:'ask',fb:null,hint:false,N:Object.keys(G.an).length,M:(G.side==='w'?G.w:G.b).split(' ').pop()};
  // las jugadas de apertura se hacen solas
  while(act.p<G.mv.length&&!G.an[act.p]){const m=uciMove(G.mv[act.p]),L=legal();m.san=san(m,L);make(m);moves.push(m);keys.push(key());act.p++}
  sel=-1;hint=null;checkEnd();render()}
function gmMove(m){
  if(!act||act.st!=='ask'||busy)return;
  const G=act.G,p=act.p,exp=G.mv[p],[c,ms,key]=G.an[p],u=uci(m),me=act;
  const done=gs=>{
    if(act!==me)return;busy=false;
    const same=u===exp,r=gmPts(same,gs,ms,key,act.hint),L=legal(),em=uciMove(exp);
    act.n++;act.max+=key?10:5;act.pts+=r.p;if(same)act.hit++;
    act.fb={same,sanG:san(m,L),sanM:san(em,L),p:r.p,lab:r.lab,key,gs,ms,hinted:act.hint,auto:[],gm:same?null:m};
    act.hint=false;hint=null;applyMove(em);act.p++;act.st='wait';render();later(gmAdvance,900)};
  if(u===exp)return done(ms);
  const f=c.find(x=>x[0]===u);if(f)return done(f[1]);
  // jugada fuera de la lista: la valora Stockfish
  make(m);const L2=legal(),chk=inCheck(T),st={fen:toFen(),T,B:B.slice(),CS,EP,HM};unmake(m);
  if(!L2.length)return done(chk?MATE-1:0);
  busy=true;act.st='eval';render();
  think(sfState==='ready'?{sf:true,elo:0,ms:500}:{d:6,ms:700,noise:0},r=>done(r?-r.s:0),st)}
function gmAdvance(){
  if(!act||act.type!=='gm'||act.st==='done')return;const G=act.G;
  if(act.p>=G.mv.length)return gmEnd();
  if(G.an[act.p]){act.st='ask';render();return}
  const m=uciMove(G.mv[act.p]);applyMove(m);act.p++;
  if(act.fb)act.fb.auto.push({san:m.san,mine:cOf(m.p)===pc});
  act.fb&&(act.fb.gm=null);render();
  later(gmAdvance,act.p>=G.mv.length?400:G.an[act.p]?0:700)}
function gmEnd(){
  act.st='done';const pct=act.max?Math.round(100*act.pts/act.max):0,p=gmP[act.id]||{};
  act.pct=pct;act.rec=p.best!=null&&pct>p.best;p.best=Math.max(p.best||0,pct);p.n=(p.n||0)+1;gmP[act.id]=p;saveGm();render()}
function gmHint(){
  if(!act||act.type!=='gm'||act.st!=='ask'||busy||act.hint)return;
  act.hint=true;const m=uciMove(act.G.mv[act.p]);if(m)hint={m,only:true};render()}
const GM_LAB={same:'',better:'Según Stockfish, la tuya es incluso mejor.',equal:'Tan buena como la del maestro.',good:'Buena jugada.',ok:'Algo peor que la del maestro.',inacc:'Imprecisa.',bad:'Era un error.'};
function gmFb(){
  const f=act.fb;if(!f)return '';const M=act.M,pts=`<b class="gmp">+${f.p}</b>`;
  let x=f.same?`<p class="ln"><b>¡Igual que ${M}!</b> ${f.sanM} ${pts}${f.key?' · ¡era la jugada clave!':''}</p>`
    :`<p class="ln">Tú: <b>${f.sanG}</b> · ${M}: <b>${f.sanM}</b> ${pts}</p><p class="sub">${GM_LAB[f.lab]}${f.key&&f.lab!=='better'?' Era la jugada clave: la única buena.':''} Stockfish: la tuya ${fmtEval(f.gs)}, la de ${M} ${fmtEval(f.ms)}.</p>`;
  if(f.hinted)x+=`<p class="sub">Con pista: la mitad de puntos.</p>`;
  const opp=f.auto.filter(a=>!a.mine).map(a=>a.san);if(opp.length)x+=`<p class="sub">Responden las ${pc==='w'?'negras':'blancas'}: <b>${opp.join(', ')}</b>.</p>`;
  return `<div class="why">${x}</div>`}
function gmPanel(){
  if(act.st==='pick'){
    let x=`<button class="back" data-a="gmx">← Volver a los desafíos</button><h2>Adivina la jugada</h2><p class="ln">Juegas una partida famosa en el lugar del maestro: en cada turno, intenta adivinar su jugada. Si coincides, 5 puntos (10 en las jugadas clave); si no, Stockfish valora la tuya y te da puntos según lo buena que sea.</p>`;
    GM_LV.forEach(lv=>{const L=GM.filter(g=>g.lvl===lv);if(!L.length)return;
      x+=`<p class="lab" style="margin-top:6px">${lv}</p><div class="topics">`;
      L.forEach(g=>{const r=gmP[g.id];x+=`<button class="topic${r?' hecho':''}" data-gm="${g.id}"><span class="tick">${r?'✓':GM.indexOf(g)+1}</span><span class="tt">${g.t}<small>${g.w} – ${g.b} · ${g.y} · con ${g.side==='w'?'blancas':'negras'}</small></span><span class="gmrec">${r?r.best+' %':''}</span></button>`});
      x+='</div>'});
    return x}
  const G=act.G,me=G.side==='w'?'blancas':'negras';
  const who=`<p class="ln">${G.w} – ${G.b} · ${G.ev}, ${G.y}. Juegas con las ${me}, como ${act.M}.</p>`;
  let x=`<button class="back" data-a="gmlist">← Otras partidas</button><p class="lg">Adivina la jugada · ${G.lvl}</p><h2>${G.t}</h2>`;
  if(act.st==='done'){
    const v=act.pct>=85?'¡Excelente! Piensas como un maestro.':act.pct>=65?'Muy bien: has encontrado casi todas sus ideas.':act.pct>=45?'Bien: has visto muchas de sus ideas.':'Cuesta, ¿verdad? Repítela cuando quieras: se aprende mucho.';
    const fin=over&&over.indexOf('mate')>=0?'La partida terminó en jaque mate.':`${G.res==='1-0'?'Las negras abandonaron':G.res==='0-1'?'Las blancas abandonaron':'Tablas'} (${G.res}).`;
    x+=gmFb()+who+`<p class="okm">${act.pct} %</p><p class="ln">${act.pts} de ${act.max} puntos · has coincidido con ${act.M} en ${act.hit} de ${act.n} jugadas. ${v}</p><p class="sub">${fin}${act.rec?' ¡Nuevo récord en esta partida!':''}</p>`+
      `<div class="lact">${btn('gmlist','Otra partida',1)}${btn('gmre','Repetir')}${legal().length?btn('fromhere','Jugar desde aquí'):''}</div>`;
    return x}
  if(act.n===0&&!act.fb)x+=who+`<p class="sub">${G.intro} Las primeras jugadas ya están hechas: empiezas en la jugada ${Math.floor(act.p/2)+1}.</p>`;
  else x+=gmFb();
  x+=`<p class="sub">Jugada ${act.n+(act.st==='ask'||act.st==='eval'?1:0)} de ${act.N} · <b>${act.pts}</b> puntos de ${act.max} · ${act.hit} ${act.hit===1?'acierto':'aciertos'}</p>`;
  if(act.st==='eval')x+=`<p class="sub">Stockfish valora tu jugada…</p>`;
  if(act.hint&&act.st==='ask')x+=`<p class="sub">Pista: ${act.M} movió la pieza marcada. Esta jugada vale la mitad.</p>`;
  x+=`<div class="lact">${act.st==='ask'&&!act.hint?btn('gmhint','Pista'):''}${btn('gmre','Reiniciar')}</div>`;
  return x}

// ---------- escuela de finales ----------
const FIN=/*FIN*/[{"id":"dama","t":"Mate con dama","lvl":"Básico","goal":"mate","max":20,"obj":"Da mate con rey y dama.","tech":["Pon la dama a un salto de caballo del rey rival: así lo encierras en una caja sin darle jaque.","Ve encogiendo la caja con la dama, siempre a salto de caballo, hasta que el rey quede en el borde.","Entonces acerca tu rey: la dama sola no puede dar mate.","¡Cuidado con el ahogado! Si el rey rival no tiene ninguna casilla y no está en jaque, son tablas."],"pos":[{"fen":"8/8/8/4k3/8/8/8/3QK3 w - - 0 1","par":7},{"fen":"8/8/3k4/8/8/2Q5/8/6K1 w - - 0 1","par":8},{"fen":"8/5k2/8/8/8/8/1Q6/K7 w - - 0 1","par":9},{"fen":"8/8/8/8/3k4/8/8/1Q2K3 w - - 0 1","par":7},{"fen":"8/8/4k3/8/8/8/6Q1/2K5 w - - 0 1","par":8},{"fen":"8/8/8/3k4/8/8/8/3KQ3 w - - 0 1","par":7},{"fen":"8/8/4k3/8/8/5Q2/8/1K6 w - - 0 1","par":8},{"fen":"8/2k5/8/8/8/8/6Q1/7K w - - 0 1","par":9},{"fen":"8/8/8/8/4k3/8/8/3K2Q1 w - - 0 1","par":7},{"fen":"8/8/3k4/8/8/8/1Q6/5K2 w - - 0 1","par":8},{"fen":"8/8/8/8/8/8/k7/4K2Q w - - 0 1","par":5},{"fen":"8/8/8/8/8/8/7k/Q2K4 w - - 0 1","par":5},{"fen":"8/3k4/8/8/8/8/8/4K2Q w - - 0 1","par":8},{"fen":"8/4k3/8/8/8/8/8/Q2K4 w - - 0 1","par":8},{"fen":"8/8/8/8/8/3k4/8/Q6K w - - 0 1","par":7},{"fen":"8/8/8/8/8/4k3/8/K6Q w - - 0 1","par":7}]},{"id":"torres","t":"Mate de la escalera (dos torres)","lvl":"Básico","goal":"mate","max":14,"obj":"Da mate con las dos torres.","tech":["Una torre corta el paso al rey en una fila; la otra da jaque en la fila siguiente.","Se van turnando, como una escalera, y empujan al rey fila a fila hasta el borde.","Si el rey se acerca a una torre, llévala lejos por el otro lado: las torres funcionan mejor a distancia."],"pos":[{"fen":"8/8/3k4/8/8/8/8/R3K2R w - - 0 1","par":5},{"fen":"8/8/8/4k3/8/8/8/RR4K1 w - - 0 1","par":6},{"fen":"8/8/8/2k5/8/8/8/5KRR w - - 0 1","par":6},{"fen":"8/8/4k3/8/8/8/8/R2K3R w - - 0 1","par":5},{"fen":"8/8/8/3k4/8/8/8/1K4RR w - - 0 1","par":6},{"fen":"8/8/8/5k2/8/8/8/RRK5 w - - 0 1","par":6},{"fen":"8/8/8/8/3k4/8/8/R5RK w - - 0 1","par":6},{"fen":"8/8/8/8/4k3/8/8/KR5R w - - 0 1","par":6},{"fen":"2k5/8/8/8/8/8/8/R3K2R w - - 0 1","par":3},{"fen":"5k2/8/8/8/8/8/8/R2K3R w - - 0 1","par":3}]},{"id":"torre","t":"Mate con torre","lvl":"Básico","goal":"mate","max":32,"obj":"Da mate con rey y torre.","tech":["La torre hace una caja: corta al rey rival por una fila y una columna.","Acerca tu rey al rival. Cuando los reyes quedan enfrentados con una casilla en medio (oposición), el jaque de la torre empuja al rey rival hacia atrás.","Haz la caja cada vez más pequeña. Si no puedes encogerla, haz una jugada de espera con la torre.","El mate llega en el borde, con los reyes enfrentados y la torre dando jaque."],"pos":[{"fen":"8/8/8/4k3/8/8/8/R3K3 w - - 0 1","par":17},{"fen":"8/8/3k4/8/8/8/8/5RK1 w - - 0 1","par":16},{"fen":"8/8/8/3k4/8/8/8/K6R w - - 0 1"},{"fen":"8/2k5/8/8/8/8/6R1/6K1 w - - 0 1"},{"fen":"8/8/8/3k4/8/8/8/3K3R w - - 0 1"},{"fen":"8/8/4k3/8/8/8/8/1KR5 w - - 0 1"},{"fen":"8/8/8/4k3/8/8/8/R6K w - - 0 1"},{"fen":"8/5k2/8/8/8/8/1R6/1K6 w - - 0 1"},{"fen":"8/8/8/8/8/4k3/8/K6R w - - 0 1"},{"fen":"8/8/8/8/8/3k4/8/R6K w - - 0 1"},{"fen":"8/8/8/2k5/8/8/8/3RK3 w - - 0 1"},{"fen":"8/8/8/5k2/8/8/8/3KR3 w - - 0 1"}]},{"id":"peon","t":"Rey y peón: coronar","lvl":"Intermedio","goal":"corona","max":30,"obj":"Corona el peón (y que no te coman la dama).","tech":["Tu rey va delante del peón, no detrás: es él quien le abre el camino.","Busca la oposición: reyes enfrentados con una casilla en medio y que le toque mover al rival. Así tu rey avanza.","Si tu rey llega a la sexta fila delante del peón (tercera si juegas con negras), la partida está ganada.","Guarda las jugadas de peón: un paso de peón cambia a quién le toca mover y te da la oposición."],"pos":[{"fen":"8/8/4k3/8/4K3/8/4P3/8 w - - 0 1"},{"fen":"4k3/8/4K3/4P3/8/8/8/8 w - - 0 1","par":11},{"fen":"8/8/2k5/8/2K5/8/2P5/8 w - - 0 1","par":20},{"fen":"8/8/5k2/8/5K2/8/5P2/8 w - - 0 1"},{"fen":"3k4/8/3K4/3P4/8/8/8/8 w - - 0 1","par":11},{"fen":"8/8/3k4/8/3K4/8/3P4/8 w - - 0 1","par":20}]},{"id":"peon-def","t":"Rey y peón: defender","lvl":"Intermedio","goal":"tablas","max":25,"obj":"Aguanta las tablas con tu rey solo.","tech":["Ponte delante del peón, en su camino.","Cuando el rey rival avanza, enfréntate a él (oposición) para no dejarle pasar.","Si el peón llega a la séptima dando jaque, ponte justo delante de él, en la casilla de coronación: el rival tendrá que ahogarte o dejar el peón.","Si te empujan atrás, retrocede en línea recta hacia la casilla de coronación."],"pos":[{"fen":"8/8/3k4/8/8/3K4/3P4/8 b - - 0 1"},{"fen":"4k3/8/8/4P3/4K3/8/8/8 b - - 0 1"},{"fen":"8/8/2k5/8/2PK4/8/8/8 b - - 0 1"},{"fen":"8/5k2/8/5P2/5K2/8/8/8 b - - 0 1"},{"fen":"8/8/4k3/8/8/4K3/4P3/8 b - - 0 1"},{"fen":"3k4/8/8/3P4/3K4/8/8/8 b - - 0 1"},{"fen":"8/8/5k2/8/4KP2/8/8/8 b - - 0 1"},{"fen":"8/2k5/8/2P5/2K5/8/8/8 b - - 0 1"}]},{"id":"rotura","t":"Peones: la rotura","lvl":"Intermedio","goal":"corona","max":12,"obj":"Rompe la cadena de peones y corona uno.","tech":["Con tres peones contra tres frente a frente, empuja el del centro hasta la sexta: el rival tiene que comérselo.","Si te lo come con un peón, avanza tu peón del lado contrario; si te lo come con el otro, el del otro lado. Ese peón ya no lo para nadie.","Antes de romper, cuenta: si el rey rival está cerca de los peones, no funciona."],"pos":[{"fen":"8/5ppp/8/5PPP/8/1k6/8/K7 w - - 0 1"},{"fen":"8/1ppp4/8/1PPP4/8/6k1/8/6K1 w - - 0 1"},{"fen":"8/3ppp2/8/3PPP2/8/8/k7/7K w - - 0 1"},{"fen":"8/2ppp3/8/2PPP3/8/7k/8/K7 w - - 0 1"}]},{"id":"lucena","t":"Torres: la posición de Lucena","lvl":"Avanzado","goal":"corona","max":30,"obj":"Corona el peón y no lo pierdas.","tech":["Tu rey está atrapado delante del peón. Primero aleja al rey rival con un jaque de torre por la columna, para que no pueda acercarse al peón.","Lleva la torre a la cuarta fila: es la clave para «construir el puente».","Sal con el rey; cuando la torre rival dé jaques, tu torre se interpone y para los jaques.","Con los jaques parados, el peón corona."],"pos":[{"fen":"1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1"},{"fen":"3K4/3P1k2/8/8/8/8/7r/4R3 w - - 0 1"},{"fen":"2K5/2P1k3/8/8/8/8/1r6/5R2 w - - 0 1"},{"fen":"5K2/5P2/3k4/8/8/8/6r1/1R6 w - - 0 1"},{"fen":"4k1K1/6P1/8/8/8/8/7r/5R2 w - - 0 1"},{"fen":"4K3/2k1P3/8/8/8/8/r7/3R4 w - - 0 1"},{"fen":"5K2/3k1P2/8/8/8/8/6r1/2R5 w - - 0 1"},{"fen":"2K5/2P5/4k3/8/8/8/1r6/6R1 w - - 0 1"}]},{"id":"philidor","t":"Torres: la defensa de Philidor","lvl":"Avanzado","goal":"tablas","max":30,"thr":300,"obj":"Aguanta las tablas con torre contra torre y peón.","tech":["Tu rey va delante del peón. Tu torre se queda en tu tercera fila (la sexta del rival) para que su rey no avance.","No muevas la torre de esa fila hasta que el peón avance a ella.","En cuanto el peón avance, lleva la torre al fondo y da jaques al rey desde atrás: ya no tiene dónde esconderse."],"pos":[{"fen":"4k3/8/r7/4PK2/8/8/8/7R b - - 0 1"},{"fen":"3k4/8/1r6/3PK3/8/8/8/7R b - - 0 1"},{"fen":"5k2/8/r7/5PK1/8/8/8/1R6 b - - 0 1"},{"fen":"4k3/7r/8/3KP3/8/8/8/R7 b - - 0 1"},{"fen":"3k4/8/7r/2KP4/8/8/8/R7 b - - 0 1"},{"fen":"4k3/8/6r1/3KP3/8/8/8/R7 b - - 0 1"},{"fen":"2k5/8/7r/1KP5/8/8/8/6R1 b - - 0 1"},{"fen":"3k4/r7/8/3PK3/8/8/8/7R b - - 0 1"}]},{"id":"dama-peon","t":"Dama contra peón en séptima","lvl":"Avanzado","goal":"mate","max":45,"known":true,"thr":150,"obj":"Gana con la dama contra un peón a punto de coronar.","tech":["Da jaques o ataca el peón hasta obligar al rey a ponerse delante de su peón: así el peón no puede coronar.","Cada vez que el rey tapa su peón ganas un tiempo: úsalo para acercar tu rey.","Repite la maniobra hasta que tu rey llegue: entonces te comes el peón y das mate con la dama.","Ojo: con peón de alfil o de torre suele haber tablas por ahogado; aquí practicas con los demás peones."],"pos":[{"fen":"K7/8/8/8/8/8/3pk3/7Q w - - 0 1","par":25},{"fen":"7K/8/8/8/8/8/2kp4/6Q1 w - - 0 1","par":26},{"fen":"K7/8/8/8/8/8/4pk2/7Q w - - 0 1","par":24},{"fen":"K7/8/8/8/8/8/1pk5/7Q w - - 0 1","par":21},{"fen":"7K/8/8/8/8/8/5kp1/Q7 w - - 0 1","par":21},{"fen":"8/K7/8/8/8/8/4pk2/1Q6 w - - 0 1","par":21}]},{"id":"alfiles","t":"Mate con dos alfiles","lvl":"Avanzado","goal":"mate","max":40,"obj":"Da mate con rey y dos alfiles.","tech":["Los dos alfiles juntos, uno al lado del otro, forman una barrera de dos diagonales que el rey no puede cruzar.","Usa tu rey para quitarle casillas al rival y empújalo hacia el borde y luego a una esquina.","Mueve los alfiles poco a poco: cada jugada debe quitarle una casilla más.","El mate llega en la esquina. Vigila el ahogado cuando le queden pocas casillas."],"pos":[{"fen":"8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1"},{"fen":"8/8/3k4/8/8/8/8/2BBK3 w - - 0 1"},{"fen":"8/8/8/8/3k4/8/3BB3/4K3 w - - 0 1"},{"fen":"8/8/8/3k4/8/8/8/2BK1B2 w - - 0 1"},{"fen":"8/8/4k3/8/8/8/8/3KBB2 w - - 0 1"},{"fen":"8/8/8/8/4k3/8/3BB3/3K4 w - - 0 1"},{"fen":"8/8/2k5/8/8/8/8/2B1KB2 w - - 0 1"},{"fen":"8/8/5k2/8/8/8/8/2BK1B2 w - - 0 1"}]},{"id":"alfil-caballo","t":"Mate de alfil y caballo","lvl":"Experto","goal":"mate","max":50,"known":true,"thr":60,"obj":"Da mate con rey, alfil y caballo.","tech":["El mate solo es posible en una esquina del color de tu alfil.","Primero lleva el rey rival al borde con tu rey, el alfil y el caballo juntos.","Si se escapa a la esquina del otro color, sácalo por el borde hacia la buena con la «maniobra en W» del caballo.","Coordina las tres piezas: el rey quita casillas de frente, el alfil una diagonal y el caballo cubre las del otro color."],"pos":[{"fen":"8/8/8/4k3/8/8/8/1N2KB2 w - - 0 1"},{"fen":"7k/8/8/8/8/8/8/4KBN1 w - - 0 1"},{"fen":"8/8/8/8/8/2k5/8/2B1K1N1 w - - 0 1"},{"fen":"8/8/8/3k4/8/8/8/2BK2N1 w - - 0 1"},{"fen":"k7/8/8/8/8/8/8/1NBK4 w - - 0 1"},{"fen":"8/8/8/8/8/5k2/8/1N1K1B2 w - - 0 1"},{"fen":"8/8/3k4/8/8/8/8/3NKB2 w - - 0 1"},{"fen":"8/8/4k3/8/8/8/8/2BKN3 w - - 0 1"}]}]/*FINFIN*/;
const FIN_LV=['Básico','Intermedio','Avanzado','Experto'];
const FIN_OF={kq:'dama',kr:'torre',kp:'peon',kpd:'peon-def',lucena:'lucena',philidor:'philidor'};
let finP=store.get('fin',{}),rutaV=['fin','estr'].includes(store.get('rutaV','niv'))?store.get('rutaV'):'niv';
const saveFin=()=>store.set('fin',finP);
const finStars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const finThr=F=>F.thr||(F.goal==='tablas'?250:200);
const FIN_AHOG='¡Ahogado! El rey rival no podía moverse pero no estaba en jaque: tablas. Deja siempre una casilla libre al rey rival hasta el jaque final.';
function finNext(id){const i=FIN.findIndex(f=>f.id===id);return FIN[i+1]||null}
function startFin(id,pi){
  const F=FIN.find(f=>f.id===id);if(!F)return;
  cancel();clk=null;tab='ruta';rutaV='fin';store.set('rutaV',rutaV);setHash('finales');
  const p=finP[id]||{};
  if(pi==null||pi<0||pi>=F.pos.length){pi=Math.floor(Math.random()*F.pos.length);if(F.pos.length>1&&pi===p.last)pi=(pi+1)%F.pos.length}
  p.last=pi;finP[id]=p;saveFin();
  loadStart(F.pos[pi].fen);pc=T;
  act={type:'fin',F,id,pi,n:0,err:0,hints:0,st:'ask',msg:'',pend:null,conf:0,stars:0,undo:false,mat0:myMaterial(),techOpen:!p.s};
  render()}
// ¿la jugada del usuario ha tirado la victoria (o las tablas)? r: búsqueda de Stockfish para el rival
function finBad(r){
  if(!r||!r.sf||!r.d)return false;const F=act.F,u=-r.s;
  return F.goal==='tablas'?u<=-finThr(F):u<finThr(F)}
function finWhy(r,mm){
  const F=act.F,rs=mm?`<b>${san(mm,legal())}</b>`:'',u=r?-r.s:0;
  if(F.goal==='tablas')return `Así se pierde: la máquina responde ${rs} y ya gana.`;
  if(mm&&mm.c)return `Así ya no se gana: la máquina responde ${rs} y se come tu ${NAME[mm.c.toLowerCase()]}.`;
  if(u<=-200)return `Así ya no se gana, y encima la máquina queda mejor: responde ${rs}.`;
  return `Así ya no se gana: con la mejor defensa (${rs}) la posición queda en tablas.`}
function finMove(m){
  if(act.st!=='ask')return;
  const F=act.F,goal=F.goal;
  applyMove(m);act.n++;act.lastPr=!!m.pr;
  if(over){
    if(goal==='tablas')return finEnd(over.indexOf('Tablas')===0,over);
    if(over.indexOf('Has ganado')>=0)return finEnd(true);
    return finEnd(false,over.indexOf('ahogado')>=0?FIN_AHOG:over,true)}
  if(goal==='mate'&&act.n>=F.max)return finEnd(false,`Has llegado al límite de ${F.max} jugadas sin dar mate.`);
  if(goal==='corona'&&act.n>=F.max&&!m.pr)return finEnd(false,`Has llegado al límite de ${F.max} jugadas sin coronar.`);
  if(goal==='tablas'&&act.n>=F.max)return finEnd(true);
  finReply()}
function finReply(){
  busy=true;render();
  const me=act,ask=ms=>think(sfState==='ready'?{sf:true,elo:0,ms}:{d:6,ms:600,noise:0},go);
  const go=r=>{
    if(act!==me)return;
    const b=finBad(r);
    if(b&&!act.conf){act.conf=1;ask(1500);return}
    act.conf=0;busy=false;
    const mm=r&&findMove(r);
    if(b){act.err++;act.st='warn';act.pend=mm||null;act.msg=finWhy(r,mm);render();return}
    finApply(mm)};
  if(sfState==='loading'){sfBoot();sfWait=()=>{if(act!==me)return;busy=true;ask(300)};return}
  ask(300)}
function finApply(mm){
  const F=act.F,goal=F.goal;
  act.st='ask';act.pend=null;
  if(mm)applyMove(mm);
  if(goal==='corona'&&act.lastPr)return myMaterial()>act.mat0?finEnd(true):finEnd(false,'Has coronado, pero la máquina se ha comido la pieza nueva.',true);
  if(over){
    if(goal==='tablas'){const ok=over.indexOf('Tablas')===0;return finEnd(ok,ok?over:'Jaque mate: esta vez gana la máquina.',!ok)}
    return finEnd(false,over,true)}
  if(goal==='corona'&&!B.includes(pc==='w'?'P':'p'))return finEnd(false,'Has perdido el peón: así ya no se puede ganar.',true);
  if(goal==='tablas'&&B.includes(pc==='w'?'q':'Q'))return finEnd(false,'El peón ha coronado: así se pierde.',true);
  render()}
function finEnd(ok,msg,canUndo){
  busy=false;act.st=ok?'ok':'bad';act.msg=msg||'';act.undo=!!canUndo&&moves.length>0;
  if(ok){const F=act.F,par=F.pos[act.pi].par;
    act.slow=F.goal==='mate'&&par&&act.n>par+Math.max(3,Math.round(par*.5))?1:0;
    act.stars=3-Math.min(2,act.err+act.hints+act.slow);
    const p=finP[act.id]||{};act.best=p.s>0&&act.stars>p.s;act.techOpen=false;p.s=Math.max(p.s||0,act.stars);p.n=(p.n||0)+1;finP[act.id]=p;saveFin();hoyAdd('learn')}
  render()}
function finUndo(){
  if(!act||act.type!=='fin'||busy)return;
  if(act.st==='warn'){const m=moves.pop();keys.pop();unmake(m);act.n--}
  else if(act.st==='bad'&&act.undo){act.err++;do{const m=moves.pop();keys.pop();unmake(m)}while(moves.length&&T!==pc);act.n--}
  else return;
  over=null;hint=null;sel=-1;promo=null;act.pend=null;act.st='ask';act.msg='';render()}
function finGoOn(){if(!act||act.type!=='fin'||act.st!=='warn')return;finApply(act.pend)}
function finHint(){
  if(!act||act.type!=='fin'||act.st!=='ask'||busy||T!==pc)return;
  const me=act;busy=true;act.hints++;render();
  think(sfState==='ready'?{sf:true,elo:0,ms:800}:{d:40,ms:1500,noise:0},r=>{if(act!==me)return;busy=false;const m=r&&findMove(r);if(m)hint={m,san:san(m,legal())};render()})}
function finPanel(){
  const F=act.F,me=pc==='w'?'blancas':'negras',par=F.pos[act.pi].par,nx=finNext(F.id),many=F.pos.length>1;
  let x=`<button class="back" data-a="finback">← Volver a los finales</button><p class="lg">Escuela de finales · ${F.lvl}</p><h2>${F.t}</h2><p class="ln">${F.obj} Juegas con las ${me}.</p><p class="sub">Jugada ${act.n} de ${F.max}${F.goal==='tablas'?' · aguanta hasta el final':' como máximo'}${par&&F.goal==='mate'?` · se puede en ${par}`:''} · errores ${act.err} · pistas ${act.hints}</p>`;
  if(act.st==='ask'){
    if(hint&&hint.san)x+=`<p class="ln">Pista: juega <b>${hint.san}</b> (la flecha azul).</p>`;
    x+=`<div class="lact">${btn('finhint','Pista')}${btn('finre','Reiniciar')}${many?btn('finother','Otra posición'):''}</div>`}
  else if(act.st==='warn')x+=`<div class="why"><p class="warn">${act.msg}</p><p class="ln">La flecha roja es su respuesta. Cuenta como un error, pero puedes deshacer la jugada y buscar otra.</p><div class="lact">${btn('finundo','Deshacer la jugada',1)}${btn('fingo','Seguir igualmente')}</div></div>`;
  else if(act.st==='ok'){
    const g=F.goal==='corona'?`¡Has coronado en ${pl2(act.n,'jugada','jugadas')}!`:F.goal==='tablas'?'¡Tablas! Has aguantado.':`¡Jaque mate en ${pl2(act.n,'jugada','jugadas')}!`;
    const lost=[act.err?`${act.err} ${act.err===1?'error':'errores'}`:'',act.hints?`${act.hints} ${act.hints===1?'pista':'pistas'}`:'',act.slow?`más jugadas de la cuenta (se podía en ${par})`:''].filter(Boolean);
    x+=`<p class="okm">${g} <span class="stars">${finStars(act.stars)}</span></p><p class="ln">${lost.length?'Te han restado estrellas: '+lost.join(', ')+'.':'Limpio: sin errores, sin pistas y sin dar vueltas.'}${act.best?' ¡Mejoras tu marca en este final!':''}</p>`+
      `<div class="lact">${nx?btn('finnext','Siguiente final',1):''}${many?btn('finother','Otra posición',!nx):''}${btn('finre','Repetir')}</div>`}
  else x+=`<p class="warn">${act.msg}</p><div class="lact">${act.undo?btn('finundo','Deshacer la última jugada',1):''}${btn('finre','Intentarlo otra vez',!act.undo)}${many?btn('finother','Otra posición'):''}</div>`;
  x+=`<details class="tech"${act.techOpen?' open':''}><summary data-a="fintech">Cómo se hace</summary><ol>${F.tech.map(t=>`<li>${t}</li>`).join('')}</ol></details>`;
  if(sfState==='failed')x+=`<p class="note">Stockfish no ha cargado: la máquina defiende algo peor y no puede avisarte de los errores.</p>`;
  return x}
function finMap(){
  let x=`<p class="lead">Los finales se ganan con técnica. Aquí tienes los ${FIN.length} que todo jugador debería saber. Stockfish defiende a la perfección y te avisa en cuanto una jugada tira la victoria (o las tablas). Cuanto más limpio lo hagas, más estrellas: hasta 3.</p>`;
  FIN_LV.forEach((lv,i)=>{const L=FIN.filter(f=>f.lvl===lv);if(!L.length)return;
    const s=L.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0);
    x+=`<article class="lvl${s===L.length*3?' done':''}"><header><span class="num">${s===L.length*3?'✓':i+1}</span><div><h2>${lv}</h2><p>${s} de ${L.length*3} estrellas</p></div></header><div class="topics">`;
    L.forEach(f=>{const n=(finP[f.id]||{}).s||0;
      x+=`<button class="topic${n?' hecho':''}" data-fin="${f.id}"><span class="tick">${n?'✓':FIN.indexOf(f)+1}</span><span class="tt">${f.t}<small>${f.obj}</small></span><span class="stars${n?'':' off'}" aria-label="${n} de 3 estrellas">${finStars(n)}</span></button>`});
    x+='</div></article>'});
  return x}
function finSide(){
  const tot=FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0);
  let x=`<h2>Escuela de finales</h2><div class="elo"><b>${tot}</b><span>de ${FIN.length*3} estrellas</span></div>`;
  for(const lv of FIN_LV){const L=FIN.filter(f=>f.lvl===lv);if(!L.length)continue;x+=`<div class="prow2"><span>${lv}</span><b>${L.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0)}/${L.length*3}</b></div>`}
  const nx=FIN.find(f=>!(finP[f.id]||{}).s)||FIN.find(f=>((finP[f.id]||{}).s||0)<3);
  if(nx&&!(act&&act.type==='fin'))x+=`<button class="btn pri wide" style="margin-top:14px" data-fin="${nx.id}">${(finP[nx.id]||{}).s?'Mejorar':'Continuar'}: ${nx.t}</button>`;
  x+=`<p class="note" style="margin-top:12px">Tu progreso se guarda en este navegador.</p>`;
  return x}

// ---------- entrenador: análisis de partidas ----------
const START_FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const V1={p:1,n:3,b:3,r:5,q:9,k:0};
function withSaved(fn){const sv=[B.slice(),T,CS,EP,HM,ST.slice(),moves.slice(),keys.slice(),VR,CRS.slice(),CK.slice()];try{return fn()}finally{B=sv[0];T=sv[1];CS=sv[2];EP=sv[3];HM=sv[4];ST=sv[5];moves=sv[6];keys=sv[7];VR=sv[8];CRS=sv[9];CK=sv[10]}}
function setPos(f){const p=f.trim().split(/\s+/);B=[];for(const ch of p[0].replace(/\//g,'')){if(/\d/.test(ch))for(let i=0;i<+ch;i++)B.push('');else B.push(ch)}
  T=p[1]||'w';parseCS(p[2]||'-');EP=p[3]&&p[3]!=='-'?sqi(p[3]):-1;HM=+(p[4]||0);ST=[];CK=[0,0]}
const snap=()=>({fen:toFen(),B:B.slice(),T,CS,EP,HM,VR,CRS:CRS.slice(),CK:CK.slice()});
// posiciones de una partida: se calculan una vez y se guardan en memoria
const GPC=new WeakMap();
function gamePos(g){const c=GPC.get(g);if(c&&c.n===g.moves.length&&g.sans)return c.P;
  const P=withSaved(()=>{setPos(g.start||START_FEN);moves=[];const out=[snap()],sans=[];
  for(const u of g.moves){const m=uciMove(u);if(!m)break;sans.push(san(m,legal()));make(m);moves.push(m);out.push(snap())}g.sans=sans;return out});
  GPC.set(g,{n:g.moves.length,P});return P}
const matFor=col=>{let s=0;for(const p of B)if(p){const v=V1[p.toLowerCase()];s+=cOf(p)===col?v:-v}return s};
function attacksFrom(sq){const p=B[sq];if(!p)return[];const r=sq>>3,c=sq&7,t=p.toLowerCase(),w=p<'a',out=[];
  if(t==='p'){const rr=r+(w?-1:1);for(const dc of[-1,1])if(on(rr,c+dc))out.push(rr*8+c+dc);return out}
  if(t==='n'||t==='k'){for(const[dr,dc]of(t==='n'?KN:KG))if(on(r+dr,c+dc))out.push((r+dr)*8+c+dc);return out}
  for(const[dr,dc]of(t==='b'?DB:t==='r'?DR:DQ)){let rr=r+dr,cc=c+dc;while(on(rr,cc)){out.push(rr*8+cc);if(B[rr*8+cc])break;rr+=dr;cc+=dc}}return out}
function rayPairs(sq){const t=B[sq].toLowerCase(),r=sq>>3,c=sq&7,res=[];
  for(const[dr,dc]of(t==='b'?DB:t==='r'?DR:t==='q'?DQ:[])){let rr=r+dr,cc=c+dc,first=-1;while(on(rr,cc)){const x=rr*8+cc;if(B[x]){if(first<0)first=x;else{res.push([first,x]);break}}rr+=dr;cc+=dc}}return res}
function tacticThemes(m){
  const me=T,enemy=x=>B[x]&&cOf(B[x])!==me,th=[],before={};
  for(let s=0;s<64;s++)if(B[s]&&cOf(B[s])===me&&'brq'.includes(B[s].toLowerCase()))before[s]=attacksFrom(s).filter(enemy).map(x=>B[x].toLowerCase());
  make(m);const to=m.t,mv=V1[m.p.toLowerCase()];
  const hit=attacksFrom(to).filter(enemy).map(x=>B[x].toLowerCase()),big=hit.filter(t=>t==='k'||V1[t]>=3);
  if(big.length>=2&&(hit.includes('k')||big.some(t=>V1[t]>mv)))th.push('horquilla');
  if('brq'.includes(m.p.toLowerCase()))for(const[a,b]of rayPairs(to)){if(!enemy(a)||!enemy(b))continue;const ta=B[a].toLowerCase(),tb=B[b].toLowerCase();
    if((ta==='k'||ta==='q')&&V1[tb]<(ta==='k'?99:V1[ta])&&tb!=='p')th.push('enfilada');if((tb==='k'||tb==='q'||tb==='r')&&(tb==='k'?99:V1[tb])>V1[ta])th.push('clavada')}
  for(let s=0;s<64;s++){if(s===to||!B[s]||cOf(B[s])!==me||!'brq'.includes(B[s].toLowerCase()))continue;
    if(attacksFrom(s).filter(enemy).map(x=>B[x].toLowerCase()).some(t=>(t==='k'||t==='q')&&!(before[s]||[]).includes(t))){th.push('descubierta');break}}
  unmake(m);return th}
const cpOf=s=>Math.abs(s)>MATE-1000?(s>0?1000:-1000):Math.max(-1000,Math.min(1000,s));
const Wp=cp=>50+50*(2/(1+Math.exp(-0.00368208*cp))-1);
// precisión de la partida como en Lichess: media entre la media normal y la armónica (castiga los errores gordos)
const avg=a=>{if(!a.length)return null;const m=a.reduce((x,y)=>x+y,0)/a.length,h=a.length/a.reduce((x,y)=>x+1/Math.max(y,1),0);return Math.round((m+h)/2)};
function errTheme(g,P,i){
  const ev=g.an.ev,aft=ev[i+1],me=g.pc;
  if(aft.s>MATE-1000)return'mate';
  const r=withSaved(()=>{
    // ¿qué gana el rival tras mi jugada?
    setPos(P[i+1].fen);const m0=matFor(me),pv=aft.pv||[],n=Math.min(4,pv.length);let loss=0,first=null,th=[];
    for(let k=0;k<n;k++){const m=uciMove(pv[k]);if(!m)break;if(k===0){first=m;th=tacticThemes(m)}make(m);if(k%2===1||k===n-1)loss=Math.max(loss,m0-matFor(me))}
    if(loss>=2)return th[0]||(first&&first.c?'colgada':'tactica');
    // ¿qué se me escapó?
    if(ev[i].s>MATE-1000)return'mate';
    setPos(P[i].fen);const g0=matFor(me),bp=ev[i].pv||[],nb=Math.min(4,bp.length);let gain=0,bt=[];
    for(let k=0;k<nb;k++){const m=uciMove(bp[k]);if(!m)break;if(k===0)bt=tacticThemes(m);make(m);if(k%2===1||k===nb-1)gain=Math.max(gain,matFor(me)-g0)}
    if(gain>=2)return bt[0]||'tactica';
    return null});
  if(r)return r;
  if(!g.start&&i<24)return'apertura';
  const npm=withSaved(()=>{setPos(P[i].fen);let n=0;for(const p of B)if(p&&!'pk'.includes(p.toLowerCase()))n+=V1[p.toLowerCase()];return n});
  return npm<=14?'finales':'estrategia'}
let autoAna=null,autoFx=!/[?&]test\b/.test(location.search);
function anaR(g){if(act){render();return}const e=document.querySelector('#endCard .resum .xpb');if(!e||!g.an)return;const n=g.an.ev.length;e.setAttribute('aria-valuenow',n);e.firstElementChild.style.width=(100*n/(g.moves.length+1)).toFixed(0)+'%'}
const anaOn=g=>(act&&act.type==='review'&&act.g===g)||(autoAna===g&&!act&&!!over);
function analyze(g){
  if(!g.an)g.an={ev:[],done:false};if(g.an.done)return;
  const P=gamePos(g);
  const run=()=>{
    if(!anaOn(g))return;
    const i=g.an.ev.length;if(i>=P.length){if(act){finishAnalysis(g,P);return}
      const ae=document.activeElement,k=ae&&ae.closest&&ae.closest('#board .endb,#endCard')?ae.dataset.act||ae.dataset.a:null;
      finishAnalysis(g,P);if(k){const b=document.querySelector(`#board [data-act="${k}"],#board [data-a="${k}"],#endCard [data-a="${k}"]`);if(b)b.focus({preventScroll:true})}
      if(g.an.done)srSay(`Resumen de la partida listo: ${Math.round(g.an.acc[0]||0)} por ciento de precisión.`);return}
    if(sfState==='loading'){sfBoot();sfWait=run;return}
    const st=P[i],term=withSaved(()=>{setPos(st.fen);return legal().length?null:{s:inCheck(T)?-MATE:0}});
    if(term){g.an.ev.push({s:term.s,b:null,pv:[],l:[]});anaR(g);later(run,0);return}
    const mine=st.T===g.pc,o=sfState==='ready'?{sf:true,elo:0,ms:sfVer==='wasm'?220:420,mpv:mine?3:1}:{d:30,ms:350,noise:0};
    think(o,r=>{
      if(!anaOn(g))return;
      const b=r?sqn(r.f)+sqn(r.t)+(r.pr?r.pr.toLowerCase():''):null;
      g.an.ev.push({s:r?r.s:0,b,pv:r&&r.lines&&r.lines[0]?r.lines[0].pv:(b?[b]:[]),l:r&&r.lines?r.lines.map(x=>[x.u,x.s]):(b?[[b,r.s]]:[])});
      if(g.an.ev.length%8===0)saveGames();anaR(g);run()},st)};
  run()}
function finishAnalysis(g,P){
  const ev=g.an.ev,N=g.moves.length,cls=[],aU=[],aM=[];
  for(let i=0;i<N;i++){
    const side=P[i].T,u=g.moves[i],best=ev[i].b;
    let drop=u===best?0:Math.max(0,Wp(cpOf(ev[i].s))-Wp(cpOf(-ev[i+1].s)));
    const a=Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*drop)-3.1669));
    const it={c:drop>=15?'grave':drop>=10?'error':drop>=5?'impre':u===best?'mejor':'',side};
    if(side===g.pc){aU.push(a);if(it.c==='grave'||it.c==='error')it.th=errTheme(g,P,i)}else aM.push(a);
    cls.push(it)}
  g.an.cls=cls;g.an.acc=[avg(aU),avg(aM)];g.an.done=true;if(act&&act.type==='review'&&act.g===g)rpgAna(g.id);else g.an.auto=1;
  cls.forEach((it,i)=>{if(it.side!==g.pc||!(it.c==='grave'||it.c==='error')||!ev[i].b)return;
    const sb=cpOf(ev[i].s),acc=[...new Set([ev[i].b].concat((ev[i].l||[]).filter(x=>cpOf(x[1])>=sb-60).map(x=>x[0])))];
    const ex=coach.deck.find(d=>d.fen===P[i].fen);
    if(!ex)coach.deck.unshift({fen:P[i].fen,best:ev[i].b,acc,th:it.th,played:g.sans[i],g:g.id,box:0,due:today()});
    else if(ex.g!==g.id){ex.box=0;ex.due=today();ex.g=g.id;ex.played=g.sans[i];coach.deck=[ex].concat(coach.deck.filter(d=>d!==ex))}});
  coach.deck=coach.deck.slice(0,60);saveCoach();saveGames();render()}
const WTH={colgada:{t:'Piezas colgadas',d:'dejaste piezas sin defender',ruta:[1,'colgadas'],reto:'colgada'},
  mate:{t:'Mates',d:'se te pasó un mate, a favor o en contra',ruta:[2,'mates2'],reto:'mate'},
  horquilla:{t:'Horquillas',d:'hubo horquillas, tuyas o del rival',ruta:[2,'horquilla'],reto:'horquilla'},
  clavada:{t:'Clavadas',d:'hubo clavadas, tuyas o del rival',ruta:[2,'clavada'],reto:'clavada'},
  enfilada:{t:'Enfiladas',d:'hubo enfiladas, tuyas o del rival',ruta:[2,'enfilada'],reto:'enfilada'},
  descubierta:{t:'Ataques a la descubierta',d:'hubo ataques a la descubierta',ruta:[2,'descubierta'],reto:'descubierta'},
  tactica:{t:'Golpes tácticos',d:'se ganó o perdió material con un golpe táctico',ruta:[3,'comb'],reto:'material'},
  apertura:{t:'Apertura',d:'te equivocaste en las primeras jugadas',ruta:[2,'apertura'],reto:null},
  finales:{t:'Finales',d:'te equivocaste en el final',ruta:[3,'oposicion'],reto:'final'},
  estrategia:{t:'Medio juego',d:'jugadas imprecisas sin pérdida inmediata de material',ruta:null,reto:null}};
function weak(){const w={};let ng=0;for(const g of games){if(!g.an||!g.an.done)continue;if(++ng>10)break;g.an.cls.forEach(c=>{if(c.th)w[c.th]=(w[c.th]||0)+(c.c==='grave'?1.5:1)})}
  return{list:Object.entries(w).sort((a,b)=>b[1]-a[1]),ng}}
function plan(){
  const out=[],W=weak();
  if(!games.length){out.push({t:'Juega una partida completa',d:'Contra la máquina, hasta el final. Luego la analizo contigo.',a:'play'});return out}
  const pend=games.find(g=>!g.an||!g.an.done);if(pend)out.push({t:'Analiza tu última partida',d:'Mira dónde se torció y qué podías haber jugado.',a:'openg',g:pend.id});
  if(coach.deck.length)out.push({t:'Juega desde tu último error',d:`Empieza contra la máquina en la posición donde jugaste ${coach.deck[0].played}, y prueba otra cosa.`,a:'deckplay'});
  {const rt=repToday();if(rt.length)out.push({t:`Entrena tu repertorio: ${rt.length} ${rt.length===1?'línea':'líneas'}`,d:'Repasa tus aperturas para jugarlas sin pensar en tus partidas.',a:'rep'})}
  if(coach.deck.length){const nd=deckDue().length,M=coach.mastered||0,nx=srNext();
    out.push(nd?{t:`Repasa tus errores: ${nd} para hoy`,d:`Posiciones de tus partidas donde había algo mejor. Vuelven a los 1, 3, 7 y 21 días hasta que las dominas.${M?` Ya has dominado ${M}.`:''}`,a:'deck'}
      :{t:'Tus errores están al día',d:`${coach.deck.length} en seguimiento${M?` y ${M} dominados`:''}. El próximo vuelve ${enDias(nx)}. Si quieres, puedes repasarlos ya.`,a:'deck'})}
  const top=W.list.find(([k])=>WTH[k]&&(WTH[k].ruta||WTH[k].reto));
  if(top){const T0=WTH[top[0]],n=Math.round(top[1]);
    if(T0.ruta){const tp=topicOf(T0.ruta[0],T0.ruta[1]);if(tp)out.push({t:'Estudia: '+tp.t,d:`Tu punto débil ahora mismo: ${T0.t.toLowerCase()} (${pl2(n,'error','errores')} en tus últimas partidas).`,a:'topic',lv:T0.ruta[0],tp:T0.ruta[1]})}
    if(T0.reto)out.push({t:'Practica: desafíos de '+T0.t.toLowerCase(),d:'Problemas del mismo tema para fijar el patrón.',a:'retoth',th:T0.reto})}
  const e=coach.elo!=null?coach.elo:PROF[prof].elo,i=nearestProf(e);
  out.push({t:`Juega contra ${PROF[i].elo} Elo`,d:coach.elo!=null?'Una partida a tu nivel, sin deshacer ni pistas, para afinar tu Elo.':'Una partida sin deshacer ni pistas para estimar tu Elo.',a:'playlv',i});
  return out.slice(0,5)}
function openReview(g){cancel();clk=null;tab='coach';coachTo('partidas');setHash('entrenador');pc=g.pc;act={type:'review',g,sel:g.moves.length,arrows:[]};gamePos(g);reviewPos();if(g.an&&g.an.auto){delete g.an.auto;rpgAna(g.id);saveGames()}render();analyze(g)}
// ---------- por qué tu jugada es mala ----------
const isM=s=>Math.abs(s)>MATE-1000,mateN=s=>Math.ceil((MATE-Math.abs(s))/2);
const PNAME={q:['la dama','las dos damas'],r:['una torre','las dos torres'],b:['un alfil','los dos alfiles'],n:['un caballo','los dos caballos'],p:['un peón','dos peones','tres peones','cuatro peones','cinco peones']};
function pieceList(ts){const c={};ts.forEach(t=>c[t]=(c[t]||0)+1);
  const parts='qrbnp'.split('').filter(t=>c[t]).map(t=>PNAME[t][Math.min(c[t],PNAME[t].length)-1]);
  return parts.length>1?parts.slice(0,-1).join(', ')+' y '+parts[parts.length-1]:parts[0]||''}
const pieceCnt=()=>{const c={w:{},b:{}};for(const x of B)if(x){const t=x.toLowerCase();c[cOf(x)][t]=(c[cOf(x)][t]||0)+1}return c};
// juega una línea desde fen y cuenta el material que cambia de manos. Modo 'loss'/'gain': corta donde más pierdes/ganas
// (más la recaptura inmediata); 'all': unas 6 jugadas; 'full': la línea entera
function lineMat(fen,ucis,U,ply0,off,mode){
  return withSaved(()=>{setPos(fen);const c0=pieceCnt(),m0=matFor(U),st=[];
    for(let j=0;j<ucis.length;j++){const m=uciMove(ucis[j]);if(!m)break;
      const q=ply0+j,w=(q+off)%2===0,n=Math.floor((q+off)/2)+1,sn=(w?n+'.':j===0?n+'...':'')+san(m,legal()),cap=!!m.c;
      make(m);st.push({s:sn,u:ucis[j],to:m.t,cap,dm:matFor(U)-m0,cnt:pieceCnt()})}
    let E=st.length;
    if((mode==='loss'||mode==='gain')&&st.length){
      const ds=st.map(x=>x.dm),ex=mode==='loss'?Math.min(...ds):Math.max(...ds),thr=mode==='loss'?Math.min(ex*.75,ex+2):Math.max(ex*.75,ex-2);
      let k=ds.findIndex(d=>mode==='loss'?d<=thr:d>=thr);if(k<0)k=ds.indexOf(ex);E=k+1;
      while(E<st.length&&st[E].cap&&st[E].to===st[E-1].to)E++;
      const rest=st.slice(E).map(x=>x.dm);
      if(rest.length&&(mode==='loss'?Math.max(...rest)>st[E-1].dm+1.5:Math.min(...rest)<st[E-1].dm-1.5))E=st.length}
    else if(mode==='all'){E=Math.min(st.length,6);while(E<st.length&&E<8&&st[E].cap)E++}
    const c1=E?st[E-1].cnt:c0,O=U==='w'?'b':'w',LU=[],LG=[];let promo=false;
    for(const t of 'qrbnp'){const du=(c1[U][t]||0)-(c0[U][t]||0),dg=(c1[O][t]||0)-(c0[O][t]||0);if(du>0||dg>0)promo=true;for(let i=0;i<-du;i++)LU.push(t);for(let i=0;i<-dg;i++)LG.push(t)}
    for(let i=LU.length-1;i>=0;i--){const k=LG.findIndex(t=>V1[t]===V1[LU[i]]);if(k>=0){LG.splice(k,1);LU.splice(i,1)}}
    return{sans:st.slice(0,E).map(x=>x.s),used:st.slice(0,E).map(x=>x.u),LU,LG,promo,dm:E?st[E-1].dm:0}})}
const EVW=cp=>cp>=150?'ganando':cp>=50?'mejor':cp>-50?'igualado':cp>-150?'peor':'perdiendo';
const EVF=cp=>(cp>0?'+':cp<0?'−':'')+(Math.abs(cp)/100).toFixed(1).replace('.',',');
const WHYC=new WeakMap(),stickyBoard=()=>matchMedia('(max-width:899px) and (min-height:560px)').matches;
function whyOf(g,p){if(!g.an||!g.an.done)return null;const c=WHYC.get(g)||{};if(!(p in c)){c[p]=whyOf0(g,p);WHYC.set(g,c)}return c[p]}
function whyOf0(g,p){
  const an=g.an;if(!an||!an.done)return null;const e0=an.ev[p-1],e1=an.ev[p];if(!e0||!e1)return null;
  const P=gamePos(g),U=g.pc,off=(g.start||START_FEN).split(' ')[1]==='b'?1:0,sb=e0.s,sa=-e1.s;
  const pv=(e1.pv||[]).slice(0,10),mate=isM(e1.s)&&e1.s>0;
  const seq=[g.moves[p-1]].concat(pv);let L=lineMat(P[p-1].fen,seq,U,p-1,off,mate?'full':'loss');
  if(!mate&&!(isM(sb)&&sb>0)&&L.dm>-1)L=lineMat(P[p-1].fen,seq,U,p-1,off,'all');
  const sans=L.sans.slice(1),ucis=L.used.slice(1);let t;
  // lo que te perdiste: si la mejor jugada ganaba material
  let M=null;
  if(e0.b&&e0.b!==g.moves[p-1]&&!(isM(sb)&&sb>0)&&e0.pv&&e0.pv[0]===e0.b){const X=lineMat(P[p-1].fen,e0.pv.slice(0,10),U,p-1,off,'gain');if(X.dm>=2&&!X.promo&&X.LG.length&&!X.LU.length)M=X}
  const evs=lead=>{const b=cpOf(sb),a=cpOf(sa);return EVW(b)!==EVW(a)?`${lead?'No pierdes material enseguida, pero pasas':'Pasas'} de estar ${EVW(b)} (${EVF(b)}) a estar ${EVW(a)} (${EVF(a)}).`:`${lead?'No pierdes material enseguida, pero tu':'Tu'} posición empeora (de ${EVF(b)} a ${EVF(a)}).`};
  const bsOf=X=>X.sans[0].replace(/^\d+\.+/,'');
  const stale=withSaved(()=>{setPos(P[p].fen);return!legal().length&&!inCheck(T)});
  if(stale)t=cpOf(sb)>50?`Ahogas al rey rival: la partida acaba en tablas cuando ibas ${EVW(cpOf(sb))} (${EVF(cpOf(sb))}).`:'Ahogas al rey rival: tablas.';
  else if(mate)t=`Permites mate en ${mateN(e1.s)}.`;
  else if(isM(sb)&&sb>0&&!(isM(sa)&&sa>0))t=`Tenías mate en ${mateN(sb)} y se te escapa.`;
  else if(L.dm<=-1){t=L.promo||!L.LU.length?`Pierdes material (${-L.dm} ${L.dm===-1?'punto':'puntos'}).`:L.LG.length?`Das ${pieceList(L.LU)} a cambio de ${pieceList(L.LG)}.`:`Pierdes ${pieceList(L.LU)}.`;
    if(sans.length)t+=' Así:'}
  else if(M)return{t:`Con ${bsOf(M)} ganabas ${pieceList(M.LG)}, y se te escapa. ${evs(false)} Así se ganaba:`,sans:M.sans,ucis:M.used,miss:'',mine:'',from:p-1};
  else{t=evs(true);if(sans.length)t+=' Lo que seguiría:'}
  const miss=M?`Además, con ${bsOf(M)} ganabas ${pieceList(M.LG)}.`:'';
  return{t,sans,ucis,miss,mine:L.sans[0]||'',from:p}}
function whyStep(d){const w=act&&act.why;if(!w)return;w.k=Math.max(0,Math.min(w.mv.length,w.k+d));reviewPos();render()}
function whyPlay(){const w=act.why;clearTimeout(w.tm);if(w.k>=w.mv.length)return;
  w.tm=setTimeout(()=>{if(!act||act.why!==w)return;whyStep(1);const m=moves[moves.length-1];sfx(m&&m.c?'capture':inCheck(T)?'check':'move');whyPlay()},w.k?1100:700)}
function whyStop(){if(act&&act.why){clearTimeout(act.why.tm);act.why=null}}

function reviewPos(){
  if(act.why){const g=act.g;loadStart(g.start);for(const u of g.moves.slice(0,act.why.from).concat(act.why.mv.slice(0,act.why.k))){const m=uciMove(u);if(!m)break;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}act.arrows=[];return}
  const g=act.g,p=act.sel,it=g.an&&g.an.done?g.an.cls[p-1]:null,bad=it&&it.side===g.pc&&['grave','error','impre'].includes(it.c),upto=bad?p-1:p;
  loadStart(g.start);for(let k=0;k<upto;k++){const m=uciMove(g.moves[k]);if(!m)break;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}
  act.arrows=[];if(bad){const pm=uciMove(g.moves[p-1]),b=g.an.ev[p-1].b,bm=b&&b!==g.moves[p-1]?uciMove(b):null;if(pm)act.arrows.push({m:pm,c:'#d0453a'});if(bm)act.arrows.push({m:bm,c:'#2f6fed'})}}
// tus fallos de una partida analizada, como número de jugada (índice + 1), en orden; tipos: grave, error, impre
const errPlies=(g,T)=>g&&g.an&&g.an.done?g.an.cls.map((c,i)=>c&&c.side===g.pc&&(T||['grave','error','impre']).includes(c.c)?i+1:0).filter(Boolean):[];
// abrir el análisis en un fallo concreto, con ese fallo y su explicación arriba del todo
function reviewErr(g,p){openReview(g);if(p){act.em=true;reviewGo(p)}
  // el tablero arriba del todo (en el móvil se queda fijo) y justo debajo el fallo con su explicación
  const f=document.querySelector('.frame');window.scrollTo({top:f?Math.max(0,f.getBoundingClientRect().top+scrollY-6):0,behavior:'smooth'})}
function reviewGo(p){if(!act||act.type!=='review')return;whyStop();act.sel=Math.max(0,Math.min(act.g.moves.length,p));reviewPos();render()}
const RES={w:'Ganaste',l:'Perdiste',d:'Tablas'},CL={grave:['Error grave','??'],error:['Error','?'],impre:['Imprecisión','?!'],mejor:['La mejor jugada',''],'':['Buena jugada','']};
function graphSvg(g){
  const ev=g.an.ev,n=Math.max(1,g.moves.length),s0=(g.start||START_FEN).split(' ')[1];
  const pts=ev.map((e,i)=>{const side=i%2===0?s0:(s0==='w'?'b':'w'),wv=Wp(cpOf(side==='w'?e.s:-e.s));return[i,100-wv]});
  const poly=pts.map(p=>p[0]+','+p[1].toFixed(1)).join(' ');
  const errs=g.an.done?g.an.cls.map((c,i)=>c.side===g.pc&&(c.c==='grave'||c.c==='error')?`<line x1="${i+1}" x2="${i+1}" y1="0" y2="100" stroke="#d0453a" stroke-width="1.5" vector-effect="non-scaling-stroke" opacity=".7"/>`:'').join(''):'';
  return `<svg class="graph" data-graph="1" viewBox="0 0 ${n} 100" preserveAspectRatio="none" role="img" aria-label="Evolución de la ventaja durante la partida"><rect width="${n}" height="100" fill="#2a2018"/>${pts.length>1?`<polygon points="0,100 ${poly} ${pts[pts.length-1][0]},100" fill="#f6ecda"/>`:''}<line x1="0" x2="${n}" y1="50" y2="50" stroke="#a8774f" stroke-width="1" vector-effect="non-scaling-stroke"/>${errs}<line x1="${act.sel}" x2="${act.sel}" y1="0" y2="100" stroke="#2f6fed" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`}
function reviewPanel(){
  const g=act.g,N=g.moves.length,an=g.an||{ev:[]},done=an.done,p=act.sel;let whyTop='';
  let x=`<button class="back" data-a="coach">← Volver al entrenador</button><p class="lg">${g.date.split('-').reverse().join('/')} · con ${g.pc==='w'?'blancas':'negras'} contra ${gOppL(g)}${g.src?' · '+(g.url?`<a href="${escH(g.url)}" target="_blank" rel="noopener">${SRCN[g.src]}</a>`:SRCN[g.src]):''} · ${RES[g.res]}${g.delta!=null?` (${g.delta>=0?'+':''}${g.delta})`:''}</p><h2>Análisis de la partida</h2>${(()=>{const S=sopFind(g);return S?`<div class="sopbox"><p><b>Segunda oportunidad.</b> En la jugada ${S.n} ibas ${sopEv(S.ev)} y jugaste ${S.san}. ¿La ganas esta vez?${sopP[g.id]?' (Ya la recuperaste.)':''}</p><button class="btn pri" data-a="sop" data-v="${g.id}">Jugar desde ahí</button></div>`:''})()}${!g.start&&openingOf(g.moves)?`<p class="sub">${openingOf(g.moves)}</p>`:''}${g.rep?`<p class="warn">Te saliste de tu repertorio en la jugada ${Math.ceil(g.rep.ply/2)}: tocaba ${g.rep.exp}.</p>`:''}`;
  const x0=x;x='';
  if(!done)x+=`<p class="ln">Stockfish está revisando cada jugada… ${an.ev.length} de ${N+1} posiciones.</p><div class="prog"><i style="width:${Math.round(100*an.ev.length/(N+1))}%"></i></div>`;
  else{const c=t=>an.cls.filter(k=>k.side===g.pc&&k.c===t).length;
    const pl=(n,a,b)=>n+' '+(n===1?a:b);
    x+=`<div class="two"><div><b>${an.acc[0]??'—'}%</b><span>tu precisión</span></div><div><b>${an.acc[1]??'—'}%</b><span>precisión de la máquina</span></div></div><p class="sub"><span class="c-impre">${pl(c('impre'),'imprecisión','imprecisiones')}</span> · <span class="c-error">${pl(c('error'),'error','errores')}</span> · <span class="c-grave">${pl(c('grave'),'error grave','errores graves')}</span></p>`}
  if(an.ev.length>1)x+=graphSvg(g);
  const xs=x;x='';
  const E=errPlies(g);
  if(E.length){const k=E.indexOf(p),pv=E.filter(e=>e<p).pop(),nx=E.find(e=>e>p);
    x+=`<div class="errnav" role="group" aria-label="Tus fallos"><button class="btn" data-a="rverrp"${pv?'':' disabled'}>‹ Anterior</button><span>${k>=0?`Fallo ${k+1} de ${E.length}`:`${E.length} ${E.length===1?'fallo tuyo':'fallos tuyos'}`}</span><button class="btn${k<0?' pri':''}" data-a="rverrn"${nx?'':' disabled'}>Siguiente ›</button></div>`}
  if(p===0)x+=`<p class="ln">Posición inicial. Usa las flechas o toca una jugada.</p>`;
  else{const it=done?an.cls[p-1]:null,mine=(p-1)%2===((g.start||START_FEN).split(' ')[1]===g.pc?0:1),who=mine?'Tú':'La máquina',nm=Math.floor((p-1+((g.start||START_FEN).split(' ')[1]==='b'?1:0))/2)+1;
    x+=`<p class="ask">${nm}. ${who}: <b>${g.sans[p-1]}</b>${it?` · <span class="c-${it.c||'ok'}">${CL[it.c][0]}</span>`:''}</p>`;
    if(it&&mine&&['grave','error','impre'].includes(it.c)){const b=an.ev[p-1].b,bs=b?withSaved(()=>{setPos(gamePos(g)[p-1].fen);const m=uciMove(b);return m?san(m,legal()):b}):'';
      x+=`<p class="ln">Lo mejor era <b class="best">${bs}</b>${act.why?'':': <span class="arw b">flecha azul</span>. Tu jugada es la <span class="arw r">flecha roja</span>'}.${it.th&&WTH[it.th]?` Tema: ${WTH[it.th].t.toLowerCase()}.`:''}</p>`;
      const W=whyOf(g,p);
      if(W){const w=act.why;let y=`<div class="why"><p class="ln"><b>¿Por qué es ${it.c==='impre'?'imprecisa':'mala'}?</b> ${W.t}</p>`;
        if(W.sans.length)y+=`<p class="pvl">${W.mine?`<span class="mine${w&&w.k===0?' on':''}">${W.mine}</span> `:''}${W.sans.map((s,j)=>`<span class="${w&&w.k===j+1?'on':''}">${s}</span>`).join(' ')}</p>`;
        if(W.miss)y+=`<p class="ln">${W.miss}</p>`;
        if(W.sans.length)y+=`<div class="lact${w?' whyc':''}">${w?btn('whyp','‹')+btn('whyn','›')+btn('whyx','Volver',1):btn('why','Ver qué pasa en el tablero',1)}</div>`;
        y+='</div>';if(w&&!stickyBoard())whyTop=y;else x+=y}}}
  if(act.em){const bk=x0.startsWith('<button class="back"')?x0.slice(0,x0.indexOf('</button>')+9):'';x=bk+x+x0.slice(bk.length)+xs}else x=x0+xs+x;
  x+=`<div class="nav">${btn('rv0','«')}${btn('rvp','‹ Anterior')}${btn('rvn','Siguiente ›',1)}${btn('rvN','»')}</div>`;
  x+=`<div class="lact">${legal().length?btn('rvplay',act.arrows&&act.arrows.length?'Jugar desde aquí (antes de tu jugada)':'Jugar desde esta posición'):''}${btn('rvana','Analizar en el tablero')}<button class="chip${uDr.on?' on':''}" data-a="udraw" aria-pressed="${uDr.on}" title="Flechas y círculos para pensar. En el ordenador, también con el botón derecho.">${uDr.on?'✎ Dibujar: sí':'✎ Dibujar'}</button>${uDr.sh.length?'<button class="chip" data-a="udclr">Borrar</button>':''}</div>`;
  let ml='';const off=(g.start||START_FEN).split(' ')[1]==='b'?1:0;
  for(let i=0;i<N;i++){const c=done?an.cls[i].c:'';if((i+off)%2===0||i===0)ml+=`${i?'</span>':''}<span class="mrow"><i>${Math.floor((i+off)/2)+1}.</i>${i===0&&off?'<b class="mv">…</b>':''}`;
    ml+=`<button class="mv${p===i+1?' on':''}${c?' c-'+c:''}" data-ply="${i+1}">${g.sans[i]}${CL[c]?CL[c][1]:''}</button>`}
  x+=`<div class="rv">${ml}</span></div>`;
  x+=`<div class="lact">${done&&coach.deck.some(d=>d.g===g.id)?btn('deck','Repasar mis errores',1):''}${btn('pgn','Copiar PGN')}</div>`;
  return whyTop?whyTop+x:x}
// ---------- tus errores vuelven: repetición espaciada ----------
// Cada error pasa por cajas: acertarlo a la primera lo manda a la siguiente (vuelve a los 1, 3, 7 y 21 días);
// fallarlo o necesitar pista lo devuelve al principio (vuelve mañana). Tras el repaso de los 21 días, dominado.
const SRI=[1,3,7,21];
const srDue=d=>!d.due||dnum(d.due)<=dnum(today());
const deckDue=()=>coach.deck.filter(srDue).sort((a,b)=>(a.due?dnum(a.due):0)-(b.due?dnum(b.due):0));
function srNext(){const f=coach.deck.filter(d=>!srDue(d)).map(d=>dnum(d.due));return f.length?Math.min(...f)-dnum(today()):null}
const enDias=n=>n===0?'hoy':n===1?'mañana':`dentro de ${n} días`;
function srMark(e,ok){
  act.srd=act.srd||{};if(act.srd[act.i])return;act.srd[act.i]=1;
  const d=coach.deck.find(x=>x.fen===e.fen);if(!d)return;
  if(!ok){d.box=0;d.due=dstr(dnum(today())+1);e.srMsg='Volverá mañana.'}
  else if(!e.due0)e.srMsg='Bien. Este error no tocaba hoy, así que su próximo repaso no cambia.';
  else{const b=d.box||0;
    if(b>=SRI.length){coach.deck=coach.deck.filter(x=>x!==d);coach.mastered=(coach.mastered||0)+1;e.srMsg='¡Dominado! Ya no volverá.'}
    else{d.box=b+1;d.due=dstr(dnum(today())+SRI[b]);e.srMsg=`Volverá ${enDias(SRI[b])} para comprobar que no se te olvida (${d.box} de ${SRI.length+1}).`}}
  saveCoach()}
function startDeck(gid){
  let L=gid?coach.deck.filter(d=>d.g===gid):deckDue();
  if(!L.length&&!gid)L=coach.deck.slice().sort((a,b)=>(a.due?dnum(a.due):0)-(b.due?dnum(b.due):0));
  if(!L.length)return;tab='coach';coachTo('hoy');setHash('entrenador');
  startEx({kind:'repaso',list:L.slice(0,10).map(d=>({fen:d.fen,sol:[d.best],acc:[d.acc],th:d.th?[d.th]:[],due0:srDue(d),q:'En esta posición de tu partida había algo mejor. ¿Lo encuentras?',exp:`En la partida jugaste ${d.played}.`}))})}
function renderCoach(){
  const M=$('coach');if(tab!=='coach'||act){M.hidden=true;return}M.hidden=false;
  const W=weak(),pr=coach.seed==null&&coach.n<5;
  if(coach.elo==null&&!coach.n&&!coach.skip&&eloUI==null)eloUI='set';
  let x=`<article class="card"><h2>Tu Elo</h2>`+(eloUI==='set'?eloChooser():'')+`<div class="two"><div><b>${coach.elo!=null?coach.elo:'—'}</b><span>Elo en partidas${coach.elo!=null&&pr?' (provisional)':''}</span></div><div><b>${pst.r}</b><span>Elo de problemas${pst.n<10?' (provisional)':''}</span></div></div>
    ${eloChart()}${metaBox()}<p class="sub">${coach.w} ${coach.w===1?'victoria':'victorias'} · ${coach.d} tablas · ${coach.l} ${coach.l===1?'derrota':'derrotas'}. Sube o baja con cada partida normal contra la máquina.${eloUI!=='set'?` <button class="linkb" style="color:var(--acc2)" data-a="eloadj">${coach.elo==null?'Elegir mi Elo inicial':'Ajustar mi Elo'}</button>`:''}</p>
    <details class="how"><summary>¿Cómo se calcula?</summary><p class="sub">Solo cuentan las partidas normales terminadas, de al menos 3 jugadas, sin deshacer, pistas ni cambios de nivel. ${coach.seed!=null?'Empezaste en '+coach.seed+' y sube o baja con cada partida':'En las 5 primeras es tu Elo de rendimiento (como el Elo inicial de la FIDE); después sube o baja con cada partida'}: más si ganas a un nivel superior al tuyo, menos si ganas a uno inferior. Si dejas a medias una partida que cuenta, desde la 3.ª jugada, y empiezas otra, cuenta como derrota por abandono; antes se anula. Es orientativo: usa la escala de la máquina.</p></details>
    <button class="chip${coach.auto?' on':''}" data-a="auto" style="margin-top:10px"${coach.elo==null?' disabled':''} aria-pressed="${coach.auto&&coach.elo!=null?'true':'false'}">Según tu Elo: ${coach.elo==null?'cuando tengas Elo':coach.auto?'sí':'no'}</button><p class="sub" style="margin-top:6px">La máquina juega cada partida nueva con el nivel más parecido al tuyo.</p></article>`;
  x+=sesCard();
  x+=`<article class="card"><h2>Tu plan</h2>${petOk()?`<p class="sub petline"><span class="pm" aria-hidden="true">${casDragon(26,true,true,petLook())}</span><b>${petName()}:</b> ${petT('plan')}</p>`:''}<div class="topics">${plan().map((s,i)=>`<button class="topic" data-a="plan" data-i="${i}"><span class="tick">${i+1}</span><span class="tt">${s.t}<small>${s.d}</small></span></button>`).join('')}</div></article>`;
  // pestañas del Entrenador: Hoy (qué hacer), Partidas, Progreso y Datos
  let wk=`<article class="card"><h2>Tus puntos débiles</h2>`;
  if(!W.ng)wk+=`<p class="sub">Cuando analices tus partidas, aquí verás en qué te equivocas más.</p>`;
  else if(!W.list.length)wk+=`<p class="sub">En ${W.ng===1?'tu última partida analizada':'tus '+W.ng+' últimas partidas analizadas'} no hay errores importantes. ¡Sube el nivel de la máquina!</p>`;
  else{const mx=W.list[0][1];wk+=`<p class="sub" style="margin-bottom:10px">Errores y errores graves de ${W.ng===1?'tu última partida analizada':'tus '+W.ng+' últimas partidas analizadas'}, por tema.</p>`+W.list.map(([k,v])=>`<div class="bar"><span>${WTH[k]?WTH[k].t:k}</span><i style="width:${Math.max(8,Math.round(100*v/mx))}%"></i><b>${Math.round(v)}</b></div>`).join('')+
      (WTH[W.list[0][0]]?`<p class="ln" style="margin-top:10px">Lo que más se repite: ${WTH[W.list[0][0]].d}.</p>`:'')}
  wk+=`</article>`;let gp=`<article class="card"><h2>Tus partidas</h2>`+impCard();
  // tus partidas: las 10 últimas (o todas) y filtros por resultado, color y sin analizar
  const GL=games.filter(g=>(!gF.r||g.res===gF.r)&&(!gF.c||g.pc===gF.c)&&(!gF.na||!(g.an&&g.an.done))),GS=gAll?GL:GL.slice(0,GMAX);
  if(games.length>GMAX){const ch=(k,v,t)=>{const on=gF[k]===v;return`<button class="chip${on?' on':''}" data-a="gf" data-k="${k}" data-v="${on&&v!==''?'':v}" aria-pressed="${on}">${t}</button>`};
    gp+=`<div class="chips gfilt" role="group" aria-label="Filtrar tus partidas">${ch('r','','Todas')}${ch('r','w','Ganadas')}${ch('r','l','Perdidas')}${ch('r','d','Tablas')}</div><div class="chips gfilt">${ch('c','w','Con blancas')}${ch('c','b','Con negras')}<button class="chip${gF.na?' on':''}" data-a="gf" data-k="na" data-v="${gF.na?'':'1'}" aria-pressed="${gF.na}">Sin analizar</button></div>`;
    if(!GL.length)gp+=`<p class="sub">Ninguna partida con ese filtro.</p>`}
  gp+=GL.length?`<div class="topics">${GS.map(g=>`<button class="topic" data-a="openg" data-g="${g.id}"><span class="tick r-${g.res}">${g.res==='w'?'1':g.res==='l'?'0':'½'}</span><span class="tt">${RES[g.res]} contra ${gOppL(g)}${g.src?' · '+SRCN[g.src]:''}${g.exam?' · examen':''}${g.qm?' · Catador':''}${g.tc?' · '+g.tc:''}${g.from?' · desde '+g.from:''}<small>${g.date.split('-').reverse().join('/')} · ${g.pc==='w'?'blancas':'negras'}${!g.start&&openingOf(g.moves)?' · '+openingOf(g.moves):''} · ${pl2(Math.ceil(g.moves.length/2),'jugada','jugadas')}${g.an&&g.an.done?` · precisión ${g.an.acc[0]}%`:' · sin analizar'}${g.delta!=null?` · ${g.delta>=0?'+':''}${g.delta}`:g.rated===false&&!g.qm&&!g.from&&!g.src?' · no cuenta para el Elo':''}</small></span></button>`).join('')}</div>${GL.length>GMAX?`<button class="btn wide" data-a="gall" style="margin-top:8px">${gAll?'Ver solo las 10 últimas':`Ver todas (${GL.length})`}</button>`:''}`:games.length?'':`<p class="sub">Aún no hay partidas. Juega una completa contra la máquina en «Jugar» o importa las tuyas.</p>`;
  gp+=`</article>`;
  const on=k=>coachV==='todo'||coachV===k;let h=coachTabs();
  if(on('hoy'))h+=x+wk+sopCard();
  if(on('partidas'))h+=gp+statsCard()+expCard();
  if(on('progreso'))h+=perfCard()+logCard()+repCard()+wrapCard();
  if(on('datos'))h+=trfCard()+bkCard();
  M.innerHTML=h;const cc=$('cardCoach');if(cc)cc.dataset.v=coachV}
// Las pestañas del Entrenador. Las pruebas ven todo junto («todo»), salvo la que prueba las pestañas.
const GMAX=10;let gF={r:'',c:'',na:false},gAll=/[?&]test\b/.test(location.search);   // las pruebas ven todas las partidas
const CV=[['hoy','Hoy'],['partidas','Partidas'],['progreso','Progreso'],['datos','Datos']],CV_K=CV.map(c=>c[0]);
let coachV=(()=>{const v=store.get('coachV',null);return CV_K.includes(v)?v:/[?&]test\b/.test(location.search)?'todo':'hoy'})();
function coachTabs(){return`<div class="seg" id="segCoach">${CV.map(([k,t])=>`<button data-a="cv" data-v="${k}" class="${coachV===k?'on':''}" aria-pressed="${coachV===k}">${t}</button>`).join('')}</div>`}
function coachTo(v){if(coachV!=='todo'&&CV_K.includes(v)){coachV=v;store.set('coachV',v)}}   // «todo» (pruebas) se queda en todo
// (un clic en una pestaña sí cambia de «todo» a esa pestaña)

// ---------- visualización: desafíos a ciegas ----------
const VIS_LV=[{n:1,h:1,t:'1 jugada a ciegas',d:'Ves la posición antes de la última jugada del rival: imagínala y encuentra la mejor respuesta.'},
  {n:2,h:3,t:'3 jugadas a ciegas',d:'Imagina tres jugadas seguidas (del rival, tuya y del rival) y encuentra cómo sigue la combinación.'},
  {n:3,h:5,t:'5 jugadas a ciegas',d:'Cinco jugadas solo en tu cabeza antes de elegir. Para entrenar el cálculo de verdad.'}];
let visRec=Object.assign({},store.get('vis',{})),visL=store.get('visL',1);
function visIntro(){cancel();clk=null;tab='reto';setHash('ciegas');loadStart();pc='w';act={type:'vis',st:'intro'};render()}
function visPool(h){
  const ok=PUZ.filter(p=>p.sol.length>=h);let lo=pst.r-500,hi=pst.r+50,c=[];
  for(let i=0;i<8&&c.length<12;i++){c=ok.filter(p=>p.r>=lo&&p.r<=hi);lo-=150;hi+=150}
  return(c.length>=10?c:ok).slice().sort(()=>Math.random()-.5).slice(0,10)}
// texto de una serie de jugadas desde una posición, con su numeración: «23… Cxe4 24. Axe4 d5»
function visLine(fen,ucis){return withSaved(()=>{setPos(fen);const out=[];
  ucis.forEach(u=>{const m=uciMove(u);if(!m)return;const w=T==='w',s=san(m,legal());out.push(`<span class="vm"><i class="vd ${w?'vw':'vb'}" aria-label="${w?'blancas':'negras'}"></i>${s}</span>`);make(m)});return out.join('<span class="va" aria-hidden="true">→</span>')})}
function visOpts(fen,hid,solU){return withSaved(()=>{setPos(fen);for(const u of hid){const m=uciMove(u);if(m)make(m)}
  const L=legal(),sol=L.find(m=>uci(m)===solU);if(!sol)return null;
  const mates=m=>{make(m);const r=!legal().length&&inCheck(T);unmake(m);return r},solMate=mates(sol);
  const sc=L.filter(m=>m!==sol&&!(solMate&&mates(m))).map(m=>({m,w:(m.p.toLowerCase()===sol.p.toLowerCase()?3:0)+(m.t===sol.t?3:0)+(m.c?2:0)+(()=>{make(m);const c=inCheck(T);unmake(m);return c?2:0})()+Math.random()*2.5}));
  sc.sort((a,b)=>b.w-a.w);if(sc.length<2)return null;const pick=[sol,...sc.slice(0,3).map(x=>x.m)].sort(()=>Math.random()-.5);
  return{opts:pick.map(m=>({u:uci(m),s:san(m,L).replace(/[+#]+$/,'')})),side:T}})}
function visStart(){
  const L=VIS_LV.find(l=>l.n===visL)||VIS_LV[0],pool=visPool(L.h);
  act={type:'vis',st:'ask',L,list:pool,i:0,ok:0,res:[]};visLoad()}
function visLoad(){
  cancel();const p=act.list[act.i],h=act.L.h,all=[p.om,...p.sol],hid=all.slice(0,h),ans=all[h];
  const o=visOpts(p.fen,hid,ans);if(!o){act.list.splice(act.i,1);if(act.i>=act.list.length)return visEnd();return visLoad()}
  loadStart(p.fen);pc=o.side;act.p=p;act.hid=hid;act.ans=ans;act.opts=o.opts;act.txt=visLine(p.fen,hid);act.st='ask';act.pick=null;hint=null;render()}
function visPick(u){
  if(!act||act.st!=='ask')return;act.pick=u;const good=u===act.ans;act.res.push(good);if(good)act.ok++;act.st='show';act.k=0;render();
  // se juegan en el tablero las jugadas que había que imaginar
  const me=act,step=()=>{if(act!==me||act.k>=me.hid.length){if(act===me){act.shown=true;render()}return}applyMove(uciMove(me.hid[act.k]));act.k++;render();later(step,500)};later(step,350)}
function visEnd(){act.st='done';const k='l'+act.L.n,prev=visRec[k];act.prev=prev;act.rec=prev==null||act.ok>prev;if(act.rec)visRec[k]=act.ok;visRec.n=(visRec.n||0)+1;store.set('vis',visRec);render()}
function visPanel(){
  const recs=VIS_LV.map(l=>`${l.t}: ${visRec['l'+l.n]!=null?visRec['l'+l.n]+' de 10':'—'}`).join('<br>');
  if(act.st==='intro')return `<button class="back" data-a="visx">← Volver a los desafíos</button><h2>A ciegas</h2><p class="ln">Para calcular hay que ver las piezas donde estarán, no donde están. Aquí el tablero no se mueve: lees las jugadas, te las imaginas y eliges la mejor continuación. 10 ejercicios por serie.</p>`+
    `<p class="lab">Nivel</p><div class="llist">${VIS_LV.map(l=>`<button class="lbtn${visL===l.n?' on':''}" data-a="visl" data-v="${l.n}"><span>${l.t}<small>${l.d}</small></span><small>${visRec['l'+l.n]!=null?visRec['l'+l.n]+'/10':''}</small></button>`).join('')}</div>`+
    `<div class="lact">${btn('visgo','Empezar',1)}</div><p class="sub">Tus récords<br>${recs}</p>`;
  if(act.st==='done'){const v=act.ok>=9?'¡Ves el tablero con los ojos cerrados!':act.ok>=7?'Muy bien: calculas con claridad.':act.ok>=4?'Bien. Con práctica lo verás cada vez más claro.':'Cuesta mucho al principio: prueba un nivel más fácil y ve subiendo.';
    return `<button class="back" data-a="visx">← Volver a los desafíos</button><h2>A ciegas · ${act.L.t}</h2><p class="okm">${act.ok} de ${act.list.length}</p><p class="ln">${act.rec?(act.prev!=null?`¡Nuevo récord! (antes ${act.prev})`:'¡Primer récord en este nivel!'):`Tu récord: ${act.prev} de 10.`} ${v}</p><div class="lact">${btn('visgo','Otra serie',1)}${btn('visint','Cambiar de nivel')}</div>`}
  const side=colN(pc),dots=`<div class="dots">${act.list.map((_,j)=>`<span class="${act.res[j]===true?'y':act.res[j]===false?'n':''}${j===act.i?' cur':''}"></span>`).join('')}</div>`;
  let x=`<p class="lg">A ciegas · ${act.L.t} · ${act.i+1} de ${act.list.length}</p>${dots}<p class="ln">${act.hid.length===1?'Sin mover las piezas, imagina la última jugada del rival:':'Sin mover las piezas, imagina estas jugadas, en orden:'}</p><p class="vistxt">${act.txt}</p>`;
  if(act.st==='ask')return x+`<p class="ln">Juegan las ${side}: ¿cuál es la mejor jugada?</p><div class="visopts">${act.opts.map(o=>`<button class="btn" data-a="visp" data-v="${o.u}">${o.s}</button>`).join('')}</div><div class="lact">${btn('visno','No lo veo')}</div>`;
  const good=act.pick===act.ans,a=act.opts.find(o=>o.u===act.ans);
  const full=withSaved(()=>{setPos(act.p.fen);for(const u of act.hid){const m=uciMove(u);if(m)make(m)}const m=uciMove(act.ans);return m?san(m,legal()):'?'});
  x+=`<p class="ln ${good?'okm':'warn'}">${good?`¡Correcto! ${full}`:act.pick?`No: la buena era <b>${full}</b>.`:`La buena era <b>${full}</b>.`}</p>`;
  if(act.shown)x+=`<p class="sub">Ya ves en el tablero la posición que había que imaginar${good?'':' y, con la flecha, la jugada buena'}.</p>`;
  return x+`<div class="lact">${btn('visnext',act.i+1<act.list.length?'Siguiente':'Ver resultado',1)}</div>`}

// ---------- visión del tablero: piezas en peligro, jaques y capturas ----------
const VB_M=[['peligro','Piezas en peligro'],['jaques','Jaques'],['capturas','Capturas']];
let vbRec=store.get('vb',{}),vbMode=store.get('vbMode','peligro');
if(!vbRec||typeof vbRec!=='object')vbRec={};if(!VB_M.some(m=>m[0]===vbMode))vbMode='peligro';
const VBV={p:1,n:3,b:3,r:5,q:9,k:100};
const ART={k:'el rey',q:'la dama',r:'la torre',b:'el alfil',n:'el caballo',p:'el peón'};
const pzC=p=>`${ART[p.toLowerCase()]} ${/[qr]/i.test(p)?(p<'a'?'blanca':'negra'):(p<'a'?'blanco':'negro')}`,pzN=(p,sq)=>pzC(p)+' de '+sqn(sq);
// en peligro: la ataca el rival y nadie la defiende, o la ataca una pieza que vale menos (sin contar clavadas)
function vbDanger(){const out=[];
  for(let s=0;s<64;s++){const P=B[s];if(!P||/k/i.test(P))continue;const c=cOf(P),A=[],D=[];
    for(let x=0;x<64;x++){if(x===s||!B[x])continue;if(!attacksFrom(x).includes(s))continue;(cOf(B[x])===c?D:A).push(x)}
    if(!A.length)continue;const minA=A.reduce((m,x)=>VBV[B[x].toLowerCase()]<VBV[B[m].toLowerCase()]?x:m,A[0]);
    if(!D.length)out.push({s,a:minA,why:'sin'});else if(VBV[B[minA].toLowerCase()]<VBV[P.toLowerCase()])out.push({s,a:minA,why:'menos'})}
  return out}
function vbMoves(mode){const seen=new Set(),out=[];
  for(const m of legal()){const k=m.f+'-'+m.t;if(seen.has(k))continue;let ok;
    if(mode==='capturas')ok=!!m.c;else{make(m);ok=inCheck(T);unmake(m)}
    if(ok){seen.add(k);out.push({f:m.f,t:m.t,k,san:san(m,legal())})}}
  return out}
function vbPool(mode){
  const lim={peligro:[1,4],jaques:[1,5],capturas:[2,6]}[mode],out=[],P=PUZ.slice().sort(()=>Math.random()-.5);
  for(const p of P){if(out.length>=10)break;
    const r=withSaved(()=>{setPos(p.fen);const m=uciMove(p.om);if(!m)return null;make(m);const fen=toFen();
      const ans=mode==='peligro'?vbDanger():vbMoves(mode);return ans.length>=lim[0]&&ans.length<=lim[1]?{fen,ans,T}:null});
    if(r)out.push(r)}
  return out}
function vbIntro(){cancel();clk=null;tab='reto';setHash('vision');loadStart();pc='w';act={type:'vb',st:'intro'};render()}
function vbStart(){cancel();act={type:'vb',st:'run',mode:vbMode,list:vbPool(vbMode),i:0,ok:0,miss:0,bad:0,t0:Date.now()};vbLoad();}
function vbLoad(){const e=act.list[act.i];loadStart(e.fen);pc=T;Object.assign(act,{marks:[],found:[],wrong:[],shown:false,flash:null});render()}
function vbFlash(sq,ok){const me=act;act.flash={sq,ok,until:Date.now()+350};setTimeout(()=>{if(act===me&&me.flash&&Date.now()>=me.flash.until){me.flash=null;renderBoard()}},370)}
function vbTap(sq){// piezas en peligro: tocar marca o desmarca
  if(!act||act.type!=='vb'||act.st!=='run'||act.mode!=='peligro'||act.shown)return;
  if(!B[sq]||/k/i.test(B[sq]))return;const i=act.marks.indexOf(sq);if(i>=0)act.marks.splice(i,1);else act.marks.push(sq);sfx('move');render()}
function vbMove(m){// jaques o capturas: la jugada no se hace, solo se anota
  if(!act||act.shown)return;const e=act.list[act.i],k=m.f+'-'+m.t,a=e.ans.find(x=>x.k===k);sel=-1;promo=null;
  if(a){if(!act.found.includes(k)){act.found.push(k);sfx(act.mode==='capturas'?'capture':'check');if(act.found.length===e.ans.length)vbCheck();}}
  else{if(!act.wrong.includes(k))act.wrong.push(k);vbFlash(m.t,false)}
  render()}
function vbCheck(){// fin de una posición: cuenta aciertos, olvidos y fallos
  if(!act||act.shown)return;const e=act.list[act.i];act.shown=true;
  if(act.mode==='peligro'){const S=e.ans.map(x=>x.s);act.r={ok:act.marks.filter(s=>S.includes(s)).length,miss:S.filter(s=>!act.marks.includes(s)).length,bad:act.marks.filter(s=>!S.includes(s)).length}}
  else act.r={ok:act.found.length,miss:e.ans.length-act.found.length,bad:act.wrong.length};
  act.ok+=act.r.ok;act.miss+=act.r.miss;act.bad+=act.r.bad;render()}
function vbEnd(){
  const tot=act.ok+act.miss+act.bad,pct=tot?Math.round(100*act.ok/tot):0,R=vbRec[act.mode]&&typeof vbRec[act.mode]==='object'?vbRec[act.mode]:{best:0,n:0};
  act.pct=pct;act.prev=R.best||0;act.rec=pct>(R.best||0);act.secs=Math.round((Date.now()-act.t0)/1000);
  vbRec[act.mode]={best:Math.max(R.best||0,pct),n:(R.n||0)+1,perf:(R.perf||0)+(pct===100?1:0)};store.set('vb',vbRec);act.st='done';render()}
function vbClass(sq){// colores de las casillas en «piezas en peligro»
  if(!act||act.type!=='vb')return'';let c='';
  if(act.flash&&act.flash.sq===sq&&Date.now()<act.flash.until)c+=' cbad';
  if(act.mode!=='peligro'||act.st!=='run')return c;const e=act.list[act.i],inA=e.ans.some(x=>x.s===sq),mk=act.marks.includes(sq);
  if(!act.shown)return c+(mk?' vbm':'');
  return c+(mk&&inA?' vbok':inA?' vbmiss':mk?' vbbad':'')}
function vbArrows(){// flechas en jaques y capturas
  if(!act||act.type!=='vb'||act.st!=='run'||act.mode==='peligro')return[];const e=act.list[act.i],out=[];
  for(const a of e.ans){const f=act.found.includes(a.k);if(f||act.shown)out.push({m:{f:a.f,t:a.t},c:f?'#2f9e44':'#e8890c'})}
  return out}
function vbPanel(){
  const tit=VB_M.find(m=>m[0]===(act.mode||vbMode))[1];
  const recs=VB_M.map(([k,t])=>{const R=vbRec[k];return `${t}: ${R&&R.n?R.best+' %':'—'}`}).join(' · ');
  if(act.st==='intro')return `<button class="back" data-a="vbx">← Volver a los desafíos</button><h2>Visión del tablero</h2>
    <p class="ln">La mayoría de partidas entre aficionados se deciden por una pieza que se queda colgando o por un jaque que nadie vio. Aquí entrenas a verlo todo de un vistazo: 10 posiciones de partidas reales.</p>
    <p class="lab">Qué buscas</p><div class="seg" id="segVb">${VB_M.map(([k,t])=>`<button data-a="vbm" data-v="${k}" class="${vbMode===k?'on':''}">${t}</button>`).join('')}</div>
    <p class="sub" style="margin-top:8px">${{peligro:'Toca todas las piezas en peligro, de los dos colores: las que el rival ataca y nadie defiende, y las atacadas por una pieza que vale menos (por ejemplo, un caballo atacado por un peón). Luego pulsa «Comprobar».',jaques:'Encuentra todos los jaques que puede dar el bando que mueve. Haz cada jaque en el tablero: se queda marcado con una flecha y la pieza vuelve a su sitio. Cuando no veas más, pulsa «No hay más».',capturas:'Encuentra todas las capturas que puede hacer el bando que mueve, sean buenas o malas. Haz cada una en el tablero: se queda marcada con una flecha. Cuando no veas más, pulsa «No hay más».'}[vbMode]}</p>
    <div class="lact">${btn('vbgo','Empezar',1)}</div><p class="sub">Tus récords: ${recs}</p>`;
  if(act.st==='done'){const v=act.pct===100?'¡Visión perfecta! No se te ha escapado nada.':act.pct>=85?'Muy bien: ves casi todo.':act.pct>=65?'Bien. Lo que se te escapa es justo lo que decide partidas: repítelo unos días.':'Al principio cuesta. Ve pieza a pieza: ¿quién la ataca?, ¿quién la defiende?';
    return `<button class="back" data-a="vbx">← Volver a los desafíos</button><h2>Visión del tablero</h2><p class="okm">${act.pct} %</p>
      <p class="ln">${tit} · ${pl2(act.ok,'acierto','aciertos')}, ${act.miss} sin ver y ${pl2(act.bad,'fallo','fallos')} en ${Math.floor(act.secs/60)}:${String(act.secs%60).padStart(2,'0')}. ${act.rec?(act.prev?`¡Nuevo récord! (antes ${act.prev} %)`:'Primer récord.'):`Tu récord: ${act.prev} %.`}</p><p class="ln">${v}</p>
      <div class="lact">${btn('vbgo','Otra serie',1)}${btn('vbint','Cambiar de modo')}</div>`}
  if(!act.list.length)return `<button class="back" data-a="vbx">← Volver a los desafíos</button><p class="ln">No he encontrado posiciones para este modo.</p>`;
  const e=act.list[act.i],side=e.T==='w'?'las blancas':'las negras';
  let x=`<p class="lg">Visión del tablero · ${tit} · ${act.i+1} de ${act.list.length}</p>`;
  if(act.mode==='peligro')x+=`<p class="ln">${act.shown?'':`Toca las piezas en peligro, <b>de los dos colores</b>. Mueven ${side}.`}</p>`;
  else x+=`<p class="ln">${act.shown?'':`Mueven ${side}: haz <b>todos los ${act.mode==='jaques'?'jaques':'movimientos que capturan'}</b> que veas.`} ${!act.shown?`<span class="sub">Encontrados: <b>${act.found.length}</b>${act.wrong.length?` · fallos: ${act.wrong.length}`:''}</span>`:''}</p>`;
  if(act.shown){const r=act.r;
    x+=`<p class="okm">${r.miss||r.bad?`${pl2(r.ok,'acierto','aciertos')}${r.miss?`, ${r.miss} sin ver`:''}${r.bad?`, ${pl2(r.bad,'fallo','fallos')}`:''}`:'¡Todas!'}</p>`;
    if(act.mode==='peligro')x+=`<ul class="vbl">${e.ans.map(d=>{const P=B[d.s],A=B[d.a];return `<li class="${act.marks.includes(d.s)?'y':'n'}"><b>${cap1(pzN(P,d.s))}</b>: ${d.why==='sin'?`la ataca ${pzN(A,d.a)} y nadie la defiende`:`la ataca ${pzN(A,d.a)}, que vale menos`}.</li>`}).join('')}${act.marks.filter(s=>!e.ans.some(d=>d.s===s)).map(s=>`<li class="x">${cap1(pzN(B[s],s))} no estaba en peligro.</li>`).join('')}</ul>`;
    else x+=`<p class="ln">${e.ans.map(a=>`<b class="${act.found.includes(a.k)?'vby':'vbn'}">${a.san}</b>`).join(' · ')}</p>${act.r.miss?'<p class="sub">En naranja, las que se te escaparon.</p>':''}`;
    x+=`<div class="lact">${act.i+1<act.list.length?btn('vbnext','Siguiente',1):btn('vbend','Ver resultado',1)}</div>`}
  else x+=`<div class="lact">${act.mode==='peligro'?btn('vbcheck','Comprobar',1):btn('vbcheck','No hay más',1)}${btn('vbquit','Parar')}</div>`;
  return x}
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
// ---------- caza de amenazas: tras cada jugada del rival, ¿qué amenaza? Luego, defiéndete ----------
// Amenaza = un jaque mate o una captura (o coronación) que te gana al menos 2 puntos de material. Posiciones de tus partidas
// (te toca mover, justo después de su jugada) y, si no llegan, de los desafíos. Unas pocas no tienen ninguna amenaza.
let amzRec=store.get('amz',{});if(!amzRec||typeof amzRec!=='object')amzRec={};
function amzThr(fen){return withSaved(()=>{setPos(fen);if(VR||inCheck(T)||!legal().length)return null;const me=T;T=me==='w'?'b':'w';EP=-1;
  const L=thrList();for(const x of L)if(x.kind==='mat')x.def=attacked(x.t,me);return L})}
const amzG=L=>[...new Set(L.map(x=>x.g))];
function amzPool(){
  const TH=[],QU=[],G=games.filter(g=>g.moves&&g.moves.length>=24&&!g.start&&!g.var).sort(()=>Math.random()-.5);let bud=170;
  for(const g of G){if(bud<=0||TH.length>=14&&QU.length>=6)break;let P;try{P=gamePos(g)}catch(e){continue}
    const I=[];for(let i=10;i<g.moves.length;i++)if(P[i]&&P[i].T===g.pc)I.push(i);I.sort(()=>Math.random()-.5);
    for(const i of I.slice(0,5)){bud--;const thr=amzThr(P[i].fen);if(!thr)continue;const n=amzG(thr).length,u=g.moves[i-1];
      const e={fen:P[i].fen,me:g.pc,thr,last:u?{f:sqi(u.slice(0,2)),t:sqi(u.slice(2,4))}:null,src:'g',gl:`contra ${g.src?escH(g.on||'¿?'):g.rivN?escH(/^Tu /.test(g.rivN)?'t'+g.rivN.slice(1):g.rivN):`la máquina (${g.opp} Elo)`}, jugada ${Math.floor(i/2)+1}`};
      if(n>=1&&n<=3)TH.push(e);else if(!n)QU.push(e)}}
  const nT=Math.min(7,TH.length),nQ=Math.min(3,QU.length),out=TH.slice(0,nT).concat(QU.slice(0,nQ));
  if(out.length<10){let need=10-out.length,q=Math.max(0,3-nQ);
    for(const p of PUZ.slice().sort(()=>Math.random()-.5)){if(need<=0)break;const thr=amzThr(p.fen);if(!thr)continue;const n=amzG(thr).length,me=p.fen.split(' ')[1];
      const e={fen:p.fen,me,thr,last:null,src:'p'};if(n>=1&&n<=3&&need>q){out.push(e);need--}else if(!n&&q>0){out.push(e);need--;q--}}}
  return out.sort(()=>Math.random()-.5)}
function amzIntro(){cancel();clk=null;tab='reto';setHash('amenazas');loadStart();pc='w';act={type:'amz',st:'intro'};render()}
function amzStart(){cancel();act={type:'amz',st:'mark',list:amzPool(),i:0,ok:0,dok:0,dn:0,t0:Date.now()};if(act.list.length)amzLoad();else render()}
function amzLoad(){const e=act.list[act.i];loadStart(e.fen);act.me=e.me;Object.assign(act,{st:'mark',marks:[],r:null,tries:0,fail:null,best:null,msg:''});
  T=e.me==='w'?'b':'w';EP=-1;pc=T;render()}
function amzMove(m){// marcar: la jugada del rival no se hace, se queda como flecha (tocarla otra vez la quita)
  sel=-1;promo=null;if(act.st==='def')return amzDefMove(m);if(act.st!=='mark')return;
  const k=m.f+'-'+m.t,i=act.marks.findIndex(x=>x.k===k);
  if(i>=0){act.marks.splice(i,1);srSay('Marca quitada.')}else{const sn=san(m,legal());act.marks.push({f:m.f,t:m.t,k,san:sn,c:m.c||''});sfx('move');srSay(`Marcada: ${sn}.`)}
  render()}
function amzCheck(){if(!act||act.st!=='mark')return;const e=act.list[act.i],Gs=amzG(e.thr),fd=new Set(),bad=[];
  for(const x of act.marks){const h=e.thr.find(y=>y.k===x.k)||e.thr.find(y=>y.kind==='mat'&&y.t===x.t);if(h)fd.add(h.g);else bad.push(x)}
  act.r={ok:fd.size,miss:Gs.filter(g=>!fd.has(g)),bad,fd:[...fd]};const perf=!act.r.miss.length&&!bad.length;if(perf)act.ok++;
  // la mejor defensa (en la posición de verdad, te toca a ti)
  if(e.thr.length)act.best=withSaved(()=>{setPos(e.fen);const L=legal(),tg=new Set(e.thr.map(x=>x.t));let b=null;
    for(const m of L){const own=pzv(m.c)+(m.pr?pzv(m.pr)-1:0);make(m);const R=thrMax();unmake(m);const net=R.mate?-99:own-R.g,sc=net*10+(tg.has(m.f)?1:0);
      if(!b||sc>b.sc)b={f:m.f,t:m.t,pr:m.pr||'',net,sc,san:san(m,L)}}return b});
  act.st='res';sfx(perf?'ok':'bad');srSay(perf?(Gs.length?'Bien visto: has encontrado todas las amenazas.':'Correcto: no amenazaba nada.'):`Se te ${act.r.miss.length===1?'ha escapado una amenaza':act.r.miss.length?'han escapado '+act.r.miss.length+' amenazas':'han colado marcas que no eran amenazas'}.`);render()}
function amzDef(){if(!act||act.st!=='res'||!act.best)return;const e=act.list[act.i];loadStart(e.fen);pc=e.me;act.st='def';act.tries=0;act.fail=null;act.msg='';act.dn++;render()}
function amzDefMove(m){const e=act.list[act.i],own=pzv(m.c)+(m.pr?pzv(m.pr)-1:0);make(m);const R=thrMax();unmake(m);const net=R.mate?-99:own-R.g;
  if(net>=-1){applyMove(m);if(!act.tries)act.dok++;act.st='defok';act.fail=null;act.msg=act.tries?'Ahora sí: ya no te gana nada.':'¡Bien defendido! Ya no te gana nada.';sfx('ok');srSay(act.msg);render();return}
  act.tries++;const r=R.m,sn=r?withSaved(()=>{make(m);const L=legal();const x=L.find(y=>y.f===r.f&&y.t===r.t&&(y.pr||'')===(r.pr||''));return x?san(x,L):''}):'';
  act.fail=r?{f:r.f,t:r.t}:null;act.msg=`Así no: ${R.mate?`te da mate con <b>${sn}</b>`:`responde <b>${sn}</b> y te gana ${pl2(R.g-own,'punto','puntos')} de material`}.${act.tries>=2?'':' Prueba otra jugada.'}`;
  if(act.tries>=2){act.st='sol'}sfx('bad');srSay(act.msg.replace(/<[^>]+>/g,''));render()}
function amzEnd(){const n=act.list.length,R=amzRec;act.prev=R.n?R.best:null;act.rec=act.ok>(R.best||0);act.secs=Math.round((Date.now()-act.t0)/1000);
  amzRec={best:Math.max(R.best||0,act.ok),n:(R.n||0)+1,perf:(R.perf||0)+(act.ok===n?1:0)};store.set('amz',amzRec);hoyAdd('learn');act.st='done';render()}
function amzArrows(){if(!act||act.type!=='amz'||!act.list||!act.list[act.i])return[];const e=act.list[act.i],out=[];
  if(e.last&&act.st!=='defok')out.push({m:e.last,c:'#8a8f98'});
  if(act.st==='mark')for(const x of act.marks)out.push({m:x,c:'#2f6fed'});
  if(act.st==='res'){const r=act.r;for(const g of amzG(e.thr)){const ok=r.fd.includes(g),x=(ok&&act.marks.map(y=>e.thr.find(z=>z.k===y.k&&z.g===g)||(g[0]==='t'&&y.t===+g.slice(1)?y:null)).find(Boolean))||e.thr.find(y=>y.g===g);out.push({m:x,c:ok?'#2f9e44':'#e8890c'})}
    for(const x of r.bad)out.push({m:x,c:'#d04545'})}
  if((act.st==='def'||act.st==='sol')&&act.fail)out.push({m:act.fail,c:'#d04545'});
  if(act.st==='sol'&&act.best)out.push({m:act.best,c:'#2f6fed'});
  return out}
function amzWhy(x,me){if(x.kind==='mate')return `<b>${x.san}</b> es jaque mate.`;
  const what=x.c?`se come ${ART[x.c.toLowerCase()]} de ${sqn(x.t)}${x.def?'':' (no lo defiende nadie)'}`:'corona';
  return `<b>${x.san}</b> ${what} y te gana ${pl2(x.gain,'punto','puntos')} de material.`}
function amzSt(){const s=act.st;if(s==='intro')return 'Caza de amenazas';if(s==='done')return `Caza de amenazas · <b>${act.ok} de ${act.list.length}</b>`;
  if(s==='mark')return `Caza de amenazas · <b>¿qué amenaza el rival?</b>`;if(s==='res')return act.r&&!act.r.miss.length?(act.r.bad.length?'<b>Casi:</b> te sobra alguna marca':'<b>¡Bien visto!</b>'):'<b>Mira lo que se te escapó</b>';
  if(s==='def')return `Defiéndete · juegan las <b>${colN(act.me)}</b>`;if(s==='defok')return '<b>¡Bien defendido!</b>';return 'Mira una defensa'}
function amzPanel(){const back='<button class="back" data-a="amzx">← Volver a los desafíos</button>';
  if(act.st==='intro'){const ng=games.filter(g=>g.moves&&g.moves.length>=24&&!g.start).length;
    return `${back}<h2>Caza de amenazas</h2><p class="ln">El hábito que más partidas salva: cada vez que tu rival mueve, antes de pensar en tu plan, pregúntate <b>qué amenaza</b>.</p>
    <p class="sub">1. Te toca mover. Marca cada amenaza del rival haciendo su jugada en el tablero: se queda como flecha (tócala otra vez para quitarla). Si no amenaza nada, dilo.<br>2. Si había amenazas, defiéndete con una jugada que lo salve todo.</p>
    <p class="sub">Cuenta como amenaza un jaque mate o una captura que te gana material: una pieza, la calidad o más.</p>
    <p class="sub">${ng?'Las posiciones salen de tus partidas, justo después de la jugada del rival.':'Aún no tienes partidas guardadas: de momento uso posiciones de los desafíos.'}</p>
    <div class="lact">${btn('amzgo','Empezar',1)}</div>${amzRec.n?`<p class="sub">Tu récord: ${amzRec.best} de 10.</p>`:''}`}
  if(act.st==='done'){const n=act.list.length,v=act.ok===n?'¡No se te escapa nada!':act.ok>=n*.7?'Muy bien: lo ves casi todo.':act.ok>=n*.4?'Bien. Hazlo unos días seguidos y saldrá solo en tus partidas.':'Al principio cuesta. Tras cada jugada del rival, mira: ¿qué piezas ataca?, ¿me puede dar jaque?';
    return `${back}<h2>Caza de amenazas</h2><p class="okm">${act.ok} de ${n}</p><p class="ln">Has visto todo en ${act.ok} de ${n} posiciones${act.dn?` y te has defendido a la primera en ${act.dok} de ${act.dn}`:''}. ${act.rec?(act.prev!=null?`¡Nuevo récord! (antes ${act.prev})`:'Primer récord.'):`Tu récord: ${act.prev}.`}</p><p class="ln">${v}</p><div class="lact">${btn('amzgo','Otra serie',1)}</div>`}
  if(!act.list.length)return `${back}<p class="ln">No he encontrado posiciones. Juega alguna partida y vuelve.</p>`;
  const e=act.list[act.i],L=act.list.length;let x=`<p class="lg">Caza de amenazas · ${act.i+1} de ${L}</p>`;
  const from=e.src==='g'?`De tu partida ${e.gl}.`:'Posición de una partida real.';
  if(act.st==='mark'){x+=`<p class="ln">${from} Juegas con ${colN(e.me)}${e.last?' y la flecha gris es la última jugada del rival':''}. <b>¿Qué amenaza?</b> Haz sus jugadas peligrosas en el tablero.</p>`;
    if(act.marks.length)x+=`<p class="sub">Tus marcas: ${act.marks.map(m=>`<button class="chip" data-a="amzun" data-k="${m.k}" aria-label="Quitar la marca ${m.san}">${m.san} ✕</button>`).join(' ')}</p>`;
    return x+`<div class="lact">${act.marks.length?btn('amzcheck','Comprobar',1):btn('amzcheck','No amenaza nada',1)}${btn('amzquit','Parar')}</div>`}
  const nx=act.i+1<L?btn('amznext','Siguiente',1):btn('amznext','Ver resultado',1);
  if(act.st==='res'){const r=act.r,perf=!r.miss.length&&!r.bad.length;
    x+=`<p class="okm">${!e.thr.length?(perf?'Correcto: no amenaza nada':'No amenazaba nada'):perf?'¡Las has visto todas!':`${pl2(r.ok,'amenaza vista','amenazas vistas')}${r.miss.length?`, ${r.miss.length} sin ver`:''}`}</p>`;
    const items=amzG(e.thr).map(g=>{const T=e.thr.filter(y=>y.g===g),ok=r.fd.includes(g);return `<li class="${ok?'y':'n'}">${T[0].kind==='mate'?`${T.map(y=>`<b>${y.san}</b>`).join(' o ')} ${T.length>1?'son':'es'} jaque mate.`:amzWhy(T.sort((a,b)=>b.gain-a.gain)[0],e.me)}</li>`});
    for(const b of r.bad)items.push(`<li class="x"><b>${b.san}</b> ${b.c?'no te gana nada: lo tienes bien defendido':'no amenaza nada directo'}.</li>`);
    if(items.length)x+=`<ul class="vbl">${items.join('')}</ul>`;else x+=`<p class="ln">Puedes jugar tranquilo: no hay capturas que te ganen material ni mates.</p>`;
    if(e.thr.length&&act.best&&act.best.net>=-1)return x+`<div class="lact">${btn('amzdef','Defiéndete',1)}${act.i+1<L?btn('amznext','Saltar'):btn('amznext','Ver resultado')}</div>`;
    if(e.thr.length&&act.best)x+=`<p class="ln">Aquí ya no hay forma de salvarlo todo: lo menos malo era <b>${act.best.san}</b>.</p>`;
    return x+`<div class="lact">${nx}</div>`}
  if(act.st==='def')return x+`<p class="ln">Te toca: juega una jugada que <b>lo salve todo</b> (mover la pieza, defenderla, tapar o contraatacar con algo más gordo).</p>${act.msg?`<p class="ln">${act.msg}</p>`:''}<div class="lact">${btn('amzsol','Ver una defensa')}${btn('amzquit','Parar')}</div>`;
  if(act.st==='defok')return x+`<p class="okm">${act.msg}</p><div class="lact">${nx}</div>`;
  return x+`${act.msg?`<p class="ln">${act.msg}</p>`:''}<p class="ln">Una defensa: <b>${act.best.san}</b> (flecha azul).</p><div class="lact">${nx}</div>`}
// ---------- simultáneas: tú contra tres rivales a la vez, con blancas en los tres tableros ----------
const SIM_SETS=[['suave','Suaves',['pepa','toni','lucia']],['media','Intermedios',['ramon','nora','marco']],['fuerte','Fuertes',['sofia','dimitri','elena']]];
let simSet=store.get('simSet','media'),simQ=[],simBusy=false;
if(!SIM_SETS.some(s=>s[0]===simSet))simSet='media';
const simSave=()=>{try{if(act&&act.type==='sim'&&act.st==='run')store.set('sim',{set:act.set,cur:act.cur,boards:act.boards.map(b=>({rid:b.rid,mv:b.mv,st:b.st==='think'?'think':b.st,res:b.res,why:b.why,gid:b.gid}))});else store.set('sim',null)}catch(e){}};
function simIntro(){cancel();clk=null;tab='play';setHash('simultaneas');loadStart();pc='w';const sv=store.get('sim',null);
  act={type:'sim',st:'intro',saved:sv&&Array.isArray(sv.boards)&&sv.boards.length===3?sv:null};game=null;over=null;render()}
function simStart(sv){cancel();simQ=[];simBusy=false;const S=SIM_SETS.find(s=>s[0]===(sv?sv.set:simSet))||SIM_SETS[1];
  act={type:'sim',st:'run',set:S[0],cur:0,boards:(sv?sv.boards:S[2].map(rid=>({rid,mv:[],st:'you'}))).map(b=>Object.assign({rid:b.rid,mv:b.mv||[],st:b.st||'you',res:b.res||null,why:b.why||'',gid:b.gid||null}))};
  game=null;over=null;pc='w';const c=sv?Math.max(0,act.boards.findIndex(b=>b.st==='you')):0;act.boards.forEach((b,i)=>{if(b.st==='think')simQ.push(i)});simGo(c<0?0:c);simRun()}
// carga un tablero en el tablero de verdad (con su lista de jugadas)
function simLoad(b){loadStart();for(const u of b.mv){const m=uciMove(u);if(!m)break;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}}
// lo mismo para un tablero que no se ve (dentro de withSaved): sin tocar la selección ni lo que se ve
function simReplay(b){setPos(START_FEN);moves=[];keys=[key()];for(const u of b.mv){const m=uciMove(u);if(!m)break;make(m);moves.push(m);keys.push(key())}}
const simPos=b=>{if(b._k!==b.mv.length){b._pos=withSaved(()=>{simReplay(b);return B.slice()});b._k=b.mv.length}return b._pos};
let simTok=0;
function simGo(i){if(!act||act.type!=='sim')return;act.cur=i;const b=act.boards[i];simLoad(b);over=b.st==='over'?b.why:null;sel=-1;hint=null;promo=null;render()}
// ¿se ha acabado? (mismas reglas que una partida normal)
function simEndOf(b){const ov=over;const r=withSaved(()=>{simReplay(b);checkEnd();return over});over=ov;return r}
function simFinish(i,why){const b=act.boards[i];b.st='over';b.why=why;b.res=/Has ganado/.test(why)?'w':/Gana la máquina/.test(why)?'l':'d';
  b.why=why.replace('Gana la máquina','Gana '+RIVM[b.rid].n);
  // se guarda como una partida más (no cuenta para el Elo: en una simultánea la atención está repartida)
  if(b.mv.length>=2){const g={id:Date.now()+i,date:today(),pc:'w',opp:RIVM[b.rid].elo,start:null,moves:b.mv.slice(),res:b.res,aids:true,exam:0,qm:false,tc:null,why:b.why,rep:null,from:null,rated:false,sim:1,riv:b.rid,rivN:RIVM[b.rid].n};
    coach[b.res]++;games.unshift(g);games=games.slice(0,GAMES_MAX);saveGames();saveCoach();b.gid=g.id}
  sfx('end');if(act.boards.every(x=>x.st==='over')){act.st='done';store.set('sim',null)}}
function simMove(m){// tu jugada en el tablero que ves
  const i=act.cur,b=act.boards[i];if(b.st!=='you')return;applyMove(m);b.mv.push(uci(m));
  if(over){simFinish(i,over);simSave();render();return}
  b.st='think';simQ.push(i);simSave();render();simRun();
  const nx=simNextYou(i);if(nx>=0)later(()=>{if(act&&act.type==='sim'&&act.cur===i&&act.boards[nx].st==='you')simGo(nx)},450)}
function simNextYou(i){for(let k=1;k<=3;k++){const j=(i+k)%3;if(act.boards[j].st==='you')return j}return -1}
// los rivales piensan de uno en uno
function simRun(){
  if(simBusy&&Date.now()-simBusy<25000)return;if(!simQ.length||!act||act.type!=='sim')return;const i=simQ.shift(),b=act.boards[i],R=RIVM[b.rid],P=rivProf(R),me=act,tok=++simTok;
  const h=b.mv,bk=(()=>{if(h.length>=16)return null;const c=R.bk.map(l=>l.split(' ')).filter(l=>l.length>h.length&&h.every((u,k)=>l[k]===u)).map(l=>l[h.length]);return c.length?c[Math.floor(Math.random()*c.length)]:null})();
  simBusy=Date.now();
  const done=u=>{if(tok!==simTok)return;simBusy=false;if(act!==me)return;if(u){b.mv.push(u);if(act.cur===i){const m=uciMove(u);if(m){applyMove(m)}}else sfx('move')}
    const e=simEndOf(b);if(e)simFinish(i,e);else b.st='you';
    if(act.cur!==i&&act.boards[act.cur].st!=='you'&&b.st==='you')simGo(i);else render();
    simSave();simRun()};
  if(bk){later(()=>done(bk),300);return}
  const st=withSaved(()=>{simReplay(b);return snap()});
  const lv=P.sf?(sfState==='ready'?{sf:true,elo:P.elo,clock:60000,cap:P.elo>=2300?1200:700}:FALLBACK):P;
  if(P.sf&&sfState==='loading'){sfBoot();simBusy=false;simQ.unshift(i);sfWait=()=>simRun();return}
  think(lv,r=>done(r?rUci(r):null),st)}
function simBar(){if(!act||act.type!=='sim'||act.st==='intro')return'';
  return act.boards.map((b,i)=>{const R=RIVM[b.rid],tx=b.st==='over'?(b.res==='w'?'Ganas':b.res==='l'?'Pierdes':'Tablas'):b.st==='you'?'Te toca':'Piensa…';
    const pos=simPos(b);let g='';for(let s=0;s<64;s++){const p=pos[s];g+=`<i class="${((s>>3)+(s&7))&1?'d':''}">${p?glyph(p):''}</i>`}
    return `<button class="simb${i===act.cur?' on':''} st-${b.st}${b.res?' r-'+b.res:''}" data-a="simgo" data-i="${i}"><span class="vh">Tablero ${i+1}, contra ${R.n}: ${tx}</span><span class="simg" aria-hidden="true">${g}</span><span class="simt" aria-hidden="true">${rivAv(R,'rav-s')}<b>${R.n}</b></span><span class="sims" aria-hidden="true">${tx}</span></button>`}).join('')}
function simPanel(){
  const S=SIM_SETS.find(s=>s[0]===(act.set||simSet))||SIM_SETS[1];
  if(act.st==='intro'){
    return `<button class="back" data-a="simx">← Volver a jugar</button><h2>Simultáneas</h2><p class="ln">Juegas a la vez contra tres rivales de la liga, con blancas en los tres tableros, como los maestros en las exhibiciones. Después de cada jugada tuya pasas al siguiente tablero mientras ese rival piensa.</p>
      <p class="lab">Rivales</p><div class="seg" id="segSim">${SIM_SETS.map(([k,t])=>`<button data-a="simset" data-v="${k}" class="${simSet===k?'on':''}">${t}</button>`).join('')}</div>
      <p class="sub" style="margin-top:8px">${(SIM_SETS.find(s=>s[0]===simSet)||S)[2].map(id=>`${RIVM[id].n} (${RIVM[id].elo})`).join(' · ')}</p>
      <div class="lact">${btn('simgo0','Empezar',1)}${act.saved?btn('simres','Continuar la que dejaste'):''}</div><p class="note">Las partidas se guardan en tu historial para analizarlas, pero no cuentan para tu Elo: en una simultánea la atención está repartida.</p>`}
  const B3=act.boards,w=B3.filter(b=>b.res==='w').length,d=B3.filter(b=>b.res==='d').length,l=B3.filter(b=>b.res==='l').length;
  if(act.st==='done'){
    const v=w===3?'¡Pleno! Has ganado los tres tableros.':w>l?'Buena simultánea: ganas más de lo que pierdes.':w===l?'Simultánea igualada.':'Los rivales han ganado esta vez. Prueba con un grupo más suave.';
    return `<button class="back" data-a="simx">← Volver a jugar</button><h2>Simultáneas</h2><p class="okm">+${w} =${d} −${l}</p><p class="ln">${v}</p>
      <ul class="siml">${B3.map((b,i)=>`<li><b>${RIVM[b.rid].n}</b>: ${escH(b.why)}${b.gid?` <button class="linkb" data-a="simrev" data-g="${b.gid}">Analizar</button>`:''}</li>`).join('')}</ul>
      <div class="lact">${btn('simagain','Otra simultánea',1)}${btn('simx','Volver a jugar')}</div>`}
  const b=B3[act.cur],R=RIVM[b.rid];
  return `<p class="lg">Simultánea · tablero ${act.cur+1} de 3 · ${S[1].toLowerCase()}</p><h2>Contra ${R.n} <small class="sub">${R.elo} Elo</small></h2>
    <p class="ln">${b.st==='over'?`<b>${escH(b.why)}</b>`:b.st==='you'?'Te toca. Al mover pasarás al siguiente tablero.':`${R.n} está pensando…`}</p>
    <p class="sub">Marcador: +${w} =${d} −${l}${B3.some(x=>x.st!=='over')?` · quedan ${B3.filter(x=>x.st!=='over').length} partidas`:''}</p>
    <div class="lact">${btn('simquit','Abandonar la simultánea')}</div>`}
// ---------- reescribe la historia: juegas el bando que perdió una partida famosa, desde su error decisivo ----------
// hp (en GM) es la media jugada en la que el perdedor cometió el error que más le costó (calculado con Stockfish en build_historia.js).
const HIST_LV=[[1600,'Suave'],[2000,'Fuerte'],[2600,'Maestro']];
let histLv=store.get('histLv',2000),histB=store.get('histB',{});if(!HIST_LV.some(l=>l[0]===histLv))histLv=2000;if(!histB||typeof histB!=='object')histB={};
const HISTC={};
function histR(id){if(HISTC[id])return HISTC[id];const p=String(id).split(':'),g=GM.find(x=>x.id===p[1]);if(!g)return null;
  const win=g.res==='1-0'?g.w:g.b;
  return HISTC[id]={id,n:win,elo:+p[2]||2000,tag:'Reescribe la historia',c:'#5d4037',sty:null,bk:[],hist:g.id,
    s:{hi:[`Soy ${win}. Esta partida ya la gané una vez.`],cap:['Como en la partida original.','Esto ya lo viví.'],lost:['Esto no pasó en la partida original…'],
     win:['La historia se repite.'],lose:['Estás cambiando la historia.'],endW:['La historia se repite.'],endL:['Has cambiado la historia. Bien jugado.'],draw:['Tablas… eso no lo cuentan los libros.']}}}
const histLoser=g=>g.res==='1-0'?'b':'w',histLN=g=>g.res==='1-0'?g.b:g.w;
function histList(){cancel();clk=null;tab='reto';setHash('historia');loadStart();pc='w';act={type:'hist'};render()}
function histStart(id){const g=GM.find(x=>x.id===id);if(!g||g.hp==null)return;
  const fen=withSaved(()=>{setPos(START_FEN);for(let i=0;i<g.hp;i++){const m=uciMove(g.mv[i]);if(!m)break;make(m)}return toFen().replace(/ \d+$/,' '+(Math.floor(g.hp/2)+1))});
  if(playFrom(fen,histLoser(g),`«${g.t}»`)===false)return;game.riv='h:'+g.id+':'+histLv;game.opp=histLv;game.hist=g.id;rivSay('hi',1);render()}
function histRealSan(g){return withSaved(()=>{setPos(START_FEN);for(let i=0;i<g.hp;i++){const m=uciMove(g.mv[i]);if(!m)return'?';make(m)}const m=uciMove(g.mv[g.hp]);return m?san(m,legal()):'?'})}
function histPanel(){
  const RES={w:['¡Ganada!','up'],d:['Salvada','up'],l:['Perdida','down']};
  let x=`<button class="back" data-a="histx">← Volver a los desafíos</button><h2>Reescribe la historia</h2>
    <p class="ln">Doce partidas famosas, justo antes del error que decidió cada una. Juegas en el lugar del que perdió, contra Stockfish en el papel del ganador. ¿Lo habrías hecho mejor?</p>
    <p class="lab">Fuerza del ganador</p><div class="seg" id="segHist">${HIST_LV.map(([e,t])=>`<button data-a="histlv" data-v="${e}" class="${histLv===e?'on':''}">${t} · ${e}</button>`).join('')}</div><div class="hlist">`;
  for(const g of GM){if(g.hp==null)continue;const b=histB[g.id],L=histLoser(g);
    x+=`<div class="hcard"><div><b>${g.t}</b><span class="sub">${g.w} – ${g.b} · ${g.y}</span>
      <span class="sub">Juegas con ${L==='w'?'blancas':'negras'} desde la jugada ${Math.floor(g.hp/2)+1}, contra ${L==='w'?g.b:g.w}.</span></div>
      ${b?`<span class="hres ${RES[b][1]}">${RES[b][0]}</span>`:''}<button class="btn" data-a="histgo" data-id="${g.id}">Jugar</button></div>`}
  return x+'</div>'}
// ---------- ¿cuál es mejor?: dos jugadas con flechas, eliges la buena en 60 segundos ----------
// Posiciones de los desafíos (la solución contra la jugada «tentadora» más parecida que no gana) y de las partidas de maestros
// (la jugada del maestro contra una de las que Stockfish da al menos 2 peones peor).
let cmbRec=store.get('cmb',{best:0,n:0});if(!cmbRec||typeof cmbRec!=='object')cmbRec={best:0,n:0};
const CMB_T=60000,CMB_PEN=5000;
// ¿las dos flechas salen de la misma casilla en la misma dirección? (una taparía a la otra)
const cmbSame=(a,b)=>{if(!a||!b||a.f!==b.f)return false;const r1=(a.t>>3)-(a.f>>3),c1=(a.t&7)-(a.f&7),r2=(b.t>>3)-(b.f>>3),c2=(b.t&7)-(b.f&7);return r1*c2===r2*c1&&Math.sign(r1)===Math.sign(r2)&&Math.sign(c1)===Math.sign(c2)};
const cmbU=u=>({f:sqi(u.slice(0,2)),t:sqi(u.slice(2,4))});
function cmbDecoy(sol,ok){const L=legal(),s=L.find(m=>uci(m)===sol);if(!s)return null;
  const C=L.filter(m=>uci(m)!==sol&&!(ok||[]).includes(uci(m))&&!cmbSame(m,s)).map(m=>{let w=Math.random();if(m.c)w+=3;make(m);if(inCheck(T))w+=2;unmake(m);if(m.p===s.p)w+=1;if(m.t===s.t)w+=1.5;return{m,w}}).sort((a,b)=>b.w-a.w);
  return C[0]?C[0].m:null}
function cmbPool(){const out=[];
  withSaved(()=>{for(const p of PUZ.slice().sort(()=>Math.random()-.5).slice(0,60)){setPos(p.fen);const o=uciMove(p.om);if(!o)continue;make(o);const d=cmbDecoy(p.sol[0],p.ok1);if(!d)continue;
      out.push({fen:toFen(),good:p.sol[0],bad:uci(d)})}
    for(const g of GM){for(const k of Object.keys(g.an||{}).sort(()=>Math.random()-.5).slice(0,8)){const a=g.an[k],p=+k;if(!a||!a[0]||a[0][0][0]!==g.mv[p])continue;const top=a[0][0][1],bad=a[0].find(x=>x[1]<=top-200&&x[0]!==g.mv[p]&&!cmbSame(cmbU(x[0]),cmbU(g.mv[p])));if(!bad)continue;
      setPos(START_FEN);let okp=true;for(let i=0;i<p;i++){const m=uciMove(g.mv[i]);if(!m){okp=false;break}make(m)}if(!okp)continue;out.push({fen:toFen(),good:g.mv[p],bad:bad[0],gm:g.t})}}});
  return out.sort(()=>Math.random()-.5)}
function cmbIntro(){cancel();clk=null;tab='reto';setHash('cualesmejor');loadStart();pc='w';act={type:'cmb',st:'intro'};render()}
let cmbTick=0;
function cmbStart(){cancel();act={type:'cmb',st:'run',list:cmbPool(),i:0,pts:0,bad:0,streak:0,best:0,t0:Date.now(),pen:0,ans:null};cmbLoad();
  clearInterval(cmbTick);const me=act;cmbTick=setInterval(()=>{if(act!==me||me.st!=='run'){clearInterval(cmbTick);return}const left=cmbLeft();const t2=$('cmbT2');if(t2)t2.textContent=Math.max(0,Math.ceil(left/1000));const el=$('cmbT');if(el){el.textContent=Math.max(0,Math.ceil(left/1000));const bar=$('cmbBar');if(bar)bar.style.width=Math.max(0,100*left/CMB_T)+'%'}if(left<=0&&!me.ans){clearInterval(cmbTick);cmbEnd()}},200)}
const cmbLeft=()=>CMB_T-(Date.now()-act.t0)-act.pen;
function cmbLoad(){const e=act.list[act.i];if(!e){cmbEnd();return}loadStart(e.fen);pc=T;
  const g=uciMove(e.good),b=uciMove(e.bad);act.cur={g,b,gs:g?san(g,legal()):e.good,bs:b?san(b,legal()):e.bad,left:Math.random()<.5};act.ans=null;render()}
// también se contesta tocando la flecha en el tablero (su casilla de llegada o de salida) o con el teclado
function cmbTapSq(sq){if(!act||act.st!=='run'||act.ans||!act.cur)return;const c=act.cur,A=[[c.g,true],[c.b,false]].filter(x=>x[0]);
  let h=A.filter(x=>x[0].t===sq);if(h.length!==1)h=A.filter(x=>x[0].f===sq);if(h.length===1)cmbAnswer(h[0][1])}
function cmbKey(k){if(!act||act.type!=='cmb'||act.st!=='run'||act.ans||!act.cur)return false;const blue=/^(a|1|arrowleft)$/i.test(k),orange=/^(n|2|arrowright)$/i.test(k);if(!blue&&!orange)return false;
  cmbAnswer(blue===act.cur.left);return true}
function cmbAnswer(pickGood){if(!act||act.st!=='run'||act.ans)return;const ok=pickGood;act.ans={ok};
  if(ok){act.pts++;act.streak++;act.best=Math.max(act.best,act.streak);sfx('move')}else{act.bad++;act.streak=0;act.pen+=CMB_PEN}
  render();const me=act;later(()=>{if(act!==me||me.st!=='run')return;if(cmbLeft()<=0){cmbEnd();return}me.i++;if(me.i>=me.list.length){me.list=me.list.concat(cmbPool());}cmbLoad()},ok?450:1300)}
function cmbEnd(){if(!act||act.type!=='cmb'||act.st==='done')return;clearInterval(cmbTick);act.st='done';act.rec=act.pts>(cmbRec.best||0);act.prev=cmbRec.best||0;
  cmbRec={best:Math.max(cmbRec.best||0,act.pts),n:(cmbRec.n||0)+1};store.set('cmb',cmbRec);loadStart();render()}
function cmbArrows(){if(!act||act.type!=='cmb'||act.st!=='run'||!act.cur)return[];const c=act.cur,A=[];
  if(!act.ans){if(c.g)A.push({m:c.g,c:c.left?'#2f6fed':'#e8890c'});if(c.b)A.push({m:c.b,c:c.left?'#e8890c':'#2f6fed'})}
  else{if(c.g)A.push({m:c.g,c:'#2f9e44'});if(!act.ans.ok&&c.b)A.push({m:c.b,c:'#d0453a'})}
  return A}
function cmbPanel(){
  if(act.st==='intro')return `<button class="back" data-a="cmbx">← Volver a los desafíos</button><h2>¿Cuál es mejor?</h2>
    <p class="ln">Una posición y dos jugadas marcadas con flechas: una azul y otra naranja. Elige la mejor lo más rápido que puedas. Tienes 60 segundos; cada fallo te quita ${CMB_PEN/1000} segundos.</p>
    <p class="sub">Para elegir, toca el botón de su color o la flecha en el tablero (en el ordenador también vale la tecla A para la azul y N para la naranja). Las posiciones salen de los desafíos y de las partidas de maestros: entrena el primer vistazo.</p>
    <div class="lact">${btn('cmbgo','Empezar',1)}</div>${cmbRec.best?`<p class="sub">Tu récord: ${pl2(cmbRec.best,'acierto','aciertos')}.</p>`:''}`;
  if(act.st==='done')return `<button class="back" data-a="cmbx">← Volver a los desafíos</button><h2>¿Cuál es mejor?</h2><p class="okm">${pl2(act.pts,'acierto','aciertos')}</p>
    <p class="ln">${pl2(act.bad,'fallo','fallos')} · mejor racha ${act.best}. ${act.rec?(act.prev?`¡Nuevo récord! (antes ${act.prev})`:'Primer récord.'):`Tu récord: ${act.prev}.`}</p>
    <div class="lact">${btn('cmbgo','Otra vez',1)}${btn('cmbx','Volver')}</div>`;
  const c=act.cur,L=Math.max(0,cmbLeft());
  const opt=(sanTxt,col,nm,good)=>`<button class="cmbo${act.ans?(good?' ok':act.ans&&!act.ans.ok&&!good?' ko':''):''}" data-a="cmbp" data-g="${good?1:0}"${act.ans?' disabled':''}><i style="background:${col}" aria-hidden="true"></i><span>Flecha ${nm}</span><b>${sanTxt}</b></button>`;
  const first=c.left?[c.gs,'#2f6fed','azul',true]:[c.bs,'#2f6fed','azul',false],second=c.left?[c.bs,'#e8890c','naranja',false]:[c.gs,'#e8890c','naranja',true];
  return `<div class="cmbtop"><span class="cmbbar"><i id="cmbBar" style="width:${100*L/CMB_T}%"></i></span><b id="cmbT">${Math.ceil(L/1000)}</b></div>
    <p class="lg">¿Cuál es mejor? · ${pl2(act.pts,'acierto','aciertos')}${act.streak>1?` · racha ${act.streak}`:''}</p>
    <p class="ln">Mueven las ${colN(T)}.${act.list[act.i]&&act.list[act.i].gm?` <span class="sub">De «${act.list[act.i].gm}».</span>`:''}</p>
    <div class="cmbopts">${opt(...first)}${opt(...second)}</div>${act.ans&&!act.ans.ok?`<p class="ln">La buena era <b>${c.gs}</b>.</p>`:''}`}
// ---------- adivina la valoración: ¿quién está mejor y por cuánto? ----------
// Posiciones valoradas con Stockfish (tools/build_valor.js): [fen, centipeones desde las blancas, mejor jugada, origen]
const VALP=/*VAL*/[["1r3k2/2p2P1p/b1p3p1/8/2qbPP1P/P7/3R2P1/4K2R w - - 0 1",-99998,"d2d3",0],["3k4/8/8/5p2/8/8/6rp/4K3 w - - 0 1",-99999,"e1d1",0],["1k6/p1p1qpp1/1p2p2r/8/Q2Pb2P/P1P3R1/1BP2r2/1K4R1 w - - 0 1",-447,"g1c1",0],["8/2k5/1pp5/p5p1/P5P1/1P2p1n1/7r/3K4 w - - 0 1",-99995,"d1c1",0],["5r2/1p2k3/p7/PP1p4/2rPp1p1/4Pp1q/R2Q2N1/5KR1 w - - 0 1",-1586,"d2e1",0],["4k3/5p2/2bbp1rp/4q3/4P3/3P3P/PPB2PP1/R1BR1K2 w - - 0 1",-547,"c1e3",0],["1r3k1r/2p2pp1/2pb1P2/p3q2p/P6P/1P1b4/5PK1/2B3NR w - - 0 1",-2569,"g1f3",0],["6r1/p1p4k/P6p/1p3r1P/2p5/4p3/7K/8 w - - 0 1",-99999,"h2h3",0],["8/5k2/Pp6/1Pb1r3/5p1P/5bp1/6N1/7K w - - 0 1",-99999,"a6a7",0],["5K1k/8/1n6/6N1/p5P1/4PB2/5r2/8 b - - 0 1",-424,"b6d7",0],["r3k1r1/2p1qp2/p2p3p/2p1p3/1PN1PnbP/P2PQN2/2P2P2/R1B4K w q - 0 1",-639,"f3g5",0],["8/8/3k4/3p4/8/P1p5/7r/3K4 w - - 0 1",-1122,"d1c1",0],["5r2/7k/p2p3p/1p1P4/1P1bP1QP/P2P2r1/2P2q2/1R1R3K w - - 0 1",-99993,"d1d2",0],["8/4kp2/p6R/2R1P3/r1PP4/1b4r1/3K4/8 w - - 0 1",-660,"h6f6",0],["3r1k2/p2qbrpp/1p3p2/2p4P/P7/2B5/1PKp1PP1/5B1R w - - 0 1",-3053,"f1e2",0],["8/7p/4k2P/P2n4/8/3p1bb1/2pP4/5K2 w - - 0 1",-99999,"a5a6",0],["1rr3k1/p1q2pbp/6p1/3p4/n2P2P1/P1P1NN2/1B1Q1PP1/K2R1b1R w - - 0 1",-390,"d1b1",0],["b2qk2r/2p1bpp1/1p1pp3/1N3n2/8/5PPp/1BPP1PBP/3Q1RK1 w k - 0 1",-363,"g2h1",0],["8/p7/1pr1k1p1/3Rpp1p/7P/P3PKP1/8/8 w - - 0 1",-477,"d5d8",0],["8/Bp1r1k2/2p1n1p1/p1P2p2/Pb2p3/1P3n2/5K2/8 w - - 0 1",-3044,"a7b6",0],["5kr1/r4p2/p1Qp4/1p1P1b1p/P3q3/6P1/1PP1BP2/R3K3 w Q - 0 1",-548,"a1a3",0],["2k2b2/Qpp4p/r7/3P4/2P2q1p/2P2B2/P3KpP1/3R4 w - - 0 1",-442,"a7e3",0],["1r3rk1/1bQ2ppp/p4q2/Pp1pn3/4n3/4P1P1/1B2BP1P/RNR3K1 w - - 0 1",-439,"c1f1",0],["8/3k4/2pn4/p2P4/8/8/5rp1/2K5 w - - 0 1",-99998,"d5c6",0],["2r1k1nr/pB2npp1/1p2p3/2q1P1N1/b4P1p/2p3B1/2PQ1RPP/3R2K1 w k - 0 1",-360,"d2e1",0],["r3k2r/1pq1pp2/p3b1pp/2n5/2P1p1PP/1Nb1B3/P1p1KP2/5BR1 w kq - 0 1",-3075,"f2f4",0],["5bk1/p4pp1/8/4nq2/2b1p2P/4P3/P2P1PBP/1RNN2KR w - - 0 1",-668,"d2d3",0],["2r5/p4kpp/4bp2/q2pQ3/n7/B7/P3PPPP/R2K1BNR w - - 0 1",-641,"e5h5",0],["r3k2r/4bppp/1p2p3/pb1pq3/3n3P/P4P2/Q1nK4/RN4NR w kq - 0 1",-4408,"a2c2",0],["6r1/p1p4k/Pp5p/2p1pr1P/8/8/7K/8 w - - 0 1",-99999,"h2h3",0],["1Q6/5pk1/2p3p1/1p1bN2p/1b5P/6n1/r5P1/3K4 b - - 0 1",-99996,"d5b3",1],["3r4/6pk/4p1bn/p3P3/PpP1n2p/4P2P/R3Q1PK/1N1r4 w - - 0 1",-1412,"g2g3",0],["r2r2k1/1pp2ppp/5qb1/p3n3/P1n1P1P1/2NN1B2/2P4P/R1KQ1R2 w - - 0 1",-790,"f3e2",0],["4k1nr/Nb3pb1/2p1p2p/q7/4P3/5N2/PP1P1PPP/R1B1KB1R w KQk - 0 1",-395,"f1c4",0],["1n4r1/7p/7k/p6P/Pp6/4R2K/8/3r4 w - - 0 1",-1010,"h3h2",0],["2k4r/2n1pp2/1p5p/2b1p3/p1P3P1/8/3r3P/1qBQ3K w - - 0 1",-99997,"d1e1",0],["r4k2/6p1/2P3p1/1P1p2Pp/3P3P/3p4/1P2qP2/1K5R w - - 0 1",-99997,"h1c1",0],["r2q1rk1/p3bppp/1p1p4/2p3B1/1n2b2P/5N2/PPP2PP1/R2QKB1R w KQ - 0 1",-447,"f1d3",0],["5r1k/p5pp/5p2/2qP4/P5P1/2nR3P/2P1r3/5K2 w - - 0 1",-99998,"d3f3",0],["5r2/p4rk1/P1b3p1/2p5/2P1p2p/6qP/1PRN2P1/4nBKR w - - 0 1",-99997,"h1h2",0],["1r2k2r/1bp2pp1/5n1p/pPn5/P7/4p2N/1P1BPPBP/3RK2R w Kk - 0 1",-177,"d2e3",0],["2rqk2r/p3bppp/1pbp4/1Qn5/P7/3N1N1P/1P1P1PP1/R1B1R1K1 w k - 0 1",-232,"b5c4",0],["7r/8/3pk2B/p2bbp2/R1p4P/5r2/1PP3P1/3KR3 w - - 0 1",-248,"h6g7",0],["r2qkb2/pb1p1p1r/1pN3pp/2pN4/4PB2/8/PPP1BPPP/3RK2R b Kq - 0 1",-255,"d7c6",0],["8/5kpp/pB2qr2/8/2P3QP/8/P4PP1/6K1 w - - 0 1",-207,"g4h5",0],["rn2kb1r/1b3ppp/p2pp3/qpP5/3Pn3/P7/2PNQPPP/RNBK1B1R b kq - 0 1",-217,"e4d2",0],["8/2k5/8/p1rB3p/1b1PpP1P/2n2b2/2R4K/2R5 w - - 0 1",-191,"d5f7",0],["4rrk1/2p1b1p1/1p5q/3Pp1Np/p6B/PnP1P2P/5PB1/3Q1R1K w - - 0 1",-252,"f2f4",0],["r2qr2k/1pp5/2np1n1p/p1b3B1/4Pp2/2N2N1P/PP4P1/R2Q1R1K b - - 0 1",-202,"h6g5",0],["r4b1k/pp2r2p/4bpn1/q1pp1p2/P4P2/1PNB2R1/2PQN1PP/3R3K w - - 0 1",-216,"c3b1",0],["r1b1k3/1pp2p2/p3ppq1/P1N3P1/3P4/2P3Q1/KP3P1r/6R1 b q - 0 1",-268,"h2h5",0],["3r2k1/pp1rp2p/2n3p1/3b1p2/P2P2BQ/4B2P/1q3PP1/R2R2K1 w - - 0 1",-222,"d1b1",0],["r1b1k1nr/pp1q1pb1/3P4/3Pn3/4P3/4B1Np/PPQ2PB1/R3K2R w KQkq - 0 1",-253,"g2f1",0],["r2r2k1/1bb1qppp/p3pn2/1p6/1P2PP2/P1NB4/1B2Q1PP/R4RK1 b - - 0 1",-186,"f6h5",1],["1r1b1kn1/1q3pp1/bpnp3r/p1pNp2p/Q1P1P2P/PP1PR1B1/3NBPP1/R1K5 w - - 0 1",-191,"b3b4",0],["5rk1/pp3ppp/n2r1b2/R6b/2B2BnP/P1N2N2/1P3PP1/5K1R b - - 0 1",-149,"f6c3",0],["4k3/3n1pp1/1p2p3/1Q1pP1Np/3P3P/qr4PK/8/3R4 w - - 0 1",-270,"b5f1",0],["3q2k1/pp3pp1/2b3rp/2P1pQ2/2P5/P5PP/5P2/R1B3K1 w - - 0 1",-147,"c1e3",0],["rn1qk2r/4bppp/1ppp1n2/p3P3/1P2P3/P1PB2Pb/1B2NP1P/RN1QK2R b KQkq - 0 1",-189,"d6e5",0],["r3rnk1/pb3ppp/3pp3/q5BQ/3P4/N2R4/PP3PPP/4R1K1 w - - 0 1",-155,"b2b4",1],["2rq1knr/1b2bppp/4p3/p3n1N1/8/P5PP/1PP1QP1R/R1B1KBN1 b Q - 0 1",-141,"e5c4",0],["r2r2k1/ppp2ppp/2p5/2P1P3/2b4q/8/P1P1QPPP/R1B2RK1 w - - 0 1",-260,"c1g5",0],["2kr4/1p3p1p/p2ppb2/1N2P2P/2P2P2/P3q1r1/K5P1/1R2QB1R b - - 0 1",-195,"d6e5",0],["r4rk1/pp2Bpbp/1qp3p1/8/2BP2b1/Q1n2N2/P4PPP/3RK2R w K - 0 1",-262,"e7c5",1],["r1b1k2r/pppp1ppp/2n2n2/8/3N4/P7/PBP1BPqP/R2QK2R w KQkq - 0 1",-134,"e2f3",0],["2k1r2r/1p3ppp/pB1n4/3B4/2b5/5N1P/PPP2PP1/1K4R1 w - - 0 1",-155,"d5c4",0],["4r3/1k1r4/1pp3p1/p2N1p2/2P1nP1P/PP1pPN2/1RnP3P/3R2K1 w - - 0 1",-214,"d5c3",0],["1n2kr2/1pq1bn1p/r1p1Q1p1/p3p3/4P1BR/P3B3/1PP2P2/3RK3 w - - 0 1",-184,"h4h7",0],["7k/5p2/5p1p/2q1rB2/4p1QP/4P1P1/5P2/6K1 w - - 0 1",-155,"f5d7",0],["r2qk2r/2p1b1p1/2p5/p2pNb1p/N4Pn1/P3P3/1PPK2PP/R1BQR3 w kq - 0 1",-203,"e5f3",0],["r1b2rk1/pp3qpp/2n5/b2pp1B1/8/1Q3N2/PPPN1PPP/3RR1K1 w - - 0 1",-206,"g5e3",0],["r1bqkb1r/pp1n1ppp/2p2n2/3ppP2/8/2N1P3/PPPPB1PP/RNBQK2R w KQkq - 0 1",-134,"d2d3",0],["r2q1rk1/pp2ppbp/2p2np1/6B1/3PP1b1/Q1P2N2/P4PPP/3RKB1R b K - 0 1",-230,"f6e4",1],["rn2r1k1/p2q1ppp/1p3n2/3p4/P1pP4/2P1P3/1BQ1NPPP/R4RK1 w - - 0 1",5,"a1e1",1],["r1q2k2/1p1b2pQ/p4p2/8/1nN5/1P2pPP1/PK2N3/7R b - - 0 1",23,"d7e6",0],["rn3rk1/p3qpp1/1p2b2p/2pp4/3P4/Q3PN2/PP3PPP/2R1KB1R b K - 0 1",-12,"f8c8",1],["rnb1kb1r/p2p1ppp/2p2n2/1B3Nq1/4PpP1/3P4/PPP4P/RNBQ1K1R w kq - 0 1",-38,"h1g1",1],["r2qkbnr/pbp1p1pp/1p3p2/3P4/P1BP4/8/NPP2PPP/2BQK1NR b Kkq - 0 1",-34,"e7e6",0],["r1b2rk1/1p2bppp/3p1n2/q1n1p3/p1P1P3/2N1BP2/PP1QB1PP/R1N2RK1 b - - 0 1",60,"c8e6",1],["r1b2rk1/4qppp/p1nbpn2/1p6/1P6/P1NBPN2/1B1Q1PPP/R3K2R b KQ - 0 1",-66,"f8d8",1],["r1bqkb1r/pppp1ppp/2n2n2/8/3pP3/2N2N2/PPP2PPP/R1BQKB1R w KQkq - 0 1",1,"f3d4",0],["rnr3k1/4qpp1/p3b2p/1Bpp4/8/Q3PN2/PP3PPP/2R1K2R w K - 0 1",-10,"e1g1",1],["2q5/1B2kp1p/pB4r1/2P1np2/5b2/PQ4P1/1P2P2P/1K6 b - - 0 1",11,"c8b8",0],["4r1k1/5pp1/4r1q1/4n2p/8/Q6P/2PNR1P1/5RK1 w - - 0 1",-17,"e2e3",0],["rn1qkb1r/pp2pppp/2p5/3nN3/3Pb1P1/8/PP2PP1P/RNBQKB1R w KQkq - 0 1",23,"f2f3",0],["rnbq1rk1/p1p1bpp1/1p2pn1p/3P4/3P3B/2N1PN2/PP3PPP/R2QKB1R b KQ - 0 1",12,"f6d5",1],["b2r3r/k3qp1p/pn3np1/Nppp4/4PQ2/P1N2PPB/1PP4P/1K1R3R w - - 0 1",-36,"h1e1",1],["r1b1nrk1/ppp2pb1/3q1n1p/P1NN2p1/4B3/7P/1PP1QPP1/R1B1K2R w K - 0 1",-51,"e2c4",0],["r1b2r2/1pp1bpqk/p2p2pp/4p3/3nP1n1/1PNPBN2/P1PQBPPP/1RR4K w - - 0 1",-68,"e3d4",0],["r2r2k1/1b2qppp/p2bpn2/1p2n3/1P6/P1NBPN2/1B2QPPP/R4RK1 w - - 0 1",-68,"f3e5",1],["r2q1rk1/pp2ppbp/1np2np1/2Q5/3PPBb1/2N2N2/PP3PPP/3RKB1R w K - 0 1",36,"f1e2",1],["1k2r3/6P1/2pb1P1p/2p2R1P/7K/1r1p4/8/3R4 w - - 0 1",23,"f5f3",0],["2b1r1k1/1p4Pp/r1p2q2/p2P4/P7/2b1pP2/1P5P/R2QBKNR w - - 0 1",0,"e1c3",0],["r1b2br1/pp2kpp1/3p1n2/q1pPp2p/P1N1P2P/5N2/RPP2PP1/1QK2B1R b - - 0 1",17,"a5c7",0],["r1b1k2r/2pp1ppp/1pB5/p3p2n/3bP2q/P1N2P2/1PP3PP/R1BQ1KNR w kq - 0 1",-1,"g1h3",0],["4k3/R3p1b1/6p1/1b3P1r/6pP/8/P2B1PP1/1rN1K2R w K - 0 1",-63,"a2a4",0],["r2qk2r/pb1n1p1p/2pp1npQ/1p2p3/3PP3/P1N2P2/1PP1N1PP/R3KB1R w KQkq e6 0 1",44,"d4e5",1],["r1bqk2r/1p3ppp/p1n1pn2/2bp4/1PP5/P1N1PN2/5PPP/R1BQKB1R b KQkq b3 0 1",17,"c5a7",1],["1r4k1/3b1p2/5np1/4q3/1p1Np3/4P3/1P2BP1P/R2Q3K b - - 0 1",-36,"g8g7",0],["6k1/5pp1/1q3n1p/1Nn5/r1Q1p2P/1p4P1/1B2PPB1/4R1K1 w - - 0 1",-49,"c4c3",0],["1r2k2r/pbppnp1p/1bn2P2/7q/Q7/B1PB1N2/P4PPP/R3R1K1 b k - 0 1",65,"h8g8",1],["r3k3/2K2p1p/R4P1P/1P4p1/8/4P2P/5n2/8 b - - 0 1",60,"a8d8",0],["r3rnk1/pb3pp1/3pp2p/5qBQ/1PNP4/6R1/P4PPP/4R1K1 b - - 0 1",-19,"f5g6",1],["r1b2rk1/1p2qppp/p1nbpn2/3p4/1PP5/P1N1PN2/1B1Q1PPP/R3KB1R w KQ - 0 1",-5,"c4d5",1],["r1b1kb1r/ppp2p2/2n4p/4p1p1/1PP4q/3B2N1/P2B1PPP/2RQ1RK1 b kq - 0 1",57,"f8b4",0],["r1b1k1r1/pp3ppp/2n2n2/q1bp4/N7/1PB2N2/P1P2PPP/R2QKB1R b KQq - 0 1",19,"c5b4",0],["1k1r3r/1b2qp1p/pn1p1npQ/Npp5/4P3/P1N2PP1/1PP4P/1K1R1B1R b - - 0 1",5,"d6d5",1],["rnb1kb1r/pp3ppp/1qp2n2/3PB3/4p3/1P3NP1/P2PPP1P/RN1QKB1R w KQkq - 0 1",-67,"e5f6",0],["r1b1k2r/ppppnppp/2n3q1/b3P3/2B5/1QPp1N2/P4PPP/RNB1R1K1 w kq - 0 1",-22,"b3d1",1],["r1bqk2r/pp1nbppp/3ppn2/6B1/3P4/2PB1N2/PP1N1PPP/R2QK2R b KQkq - 0 1",20,"b7b6",1],["r1b1kb1r/1p3pp1/2Pp4/1B4Bp/p7/2Q5/PPP1KP1P/3R3q b - - 0 1",0,"h1e4",0],["2kr3r/1b1nqp1p/p2p1npQ/1pp5/3RP3/PNN2P2/1PP3PP/1K3B1R w - - 0 1",29,"d4d2",1],["r4rk1/1bp2ppp/8/p2N4/8/P1p2Q2/1PqP1PPP/R1B3KR w - - 0 1",0,"d5e3",0],["1r3b1r/pp1q1ppp/2n2B2/3Npk1b/2P4P/P7/1P2P1P1/R2QKB1R b KQ - 0 1",191,"f5e6",0],["r1q2rk1/pp1nppb1/5np1/P6p/3Q4/3P1NPB/1P2PP1P/R1B1K2R b KQ - 0 1",175,"e7e6",0],["r3r1k1/p2q1ppp/1p3n2/n2p4/P1pP4/2P1PPN1/1BQ3PP/4RRK1 b - - 0 1",169,"e8e6",1],["r4bk1/2qn1pp1/1pbp4/r7/2P1Pp1P/1PN2P1B/2NR1Q1P/3R2K1 w - - 0 1",153,"h3d7",1],["rnb1kb1r/pp3ppp/2p2n2/4q3/4N3/3Q4/PPPB1PPP/2KR1BNR b kq - 0 1",147,"f8e7",1],["1knrr3/2p1q2p/1p2B3/5p2/p1QP3p/P3P3/PB3PR1/K1R5 b - - 0 1",254,"h4h3",0],["2r2r1k/6p1/B3p2p/3b4/N6P/4PN2/1Pp3Pq/R1Q2KR1 w - - 0 1",154,"a6e2",0],["r1b1kbnr/ppp2ppp/n3pq2/3p4/3PP3/5N2/PPPN1PPP/R1BQKB1R w KQkq - 0 1",212,"c2c3",0],["r3r1k1/p2n1ppp/1p6/3pP3/q1pP4/1nP2PN1/1BQ3PP/4RRK1 w - - 0 1",207,"f3f4",1],["8/p5kp/1p2Pnp1/3p4/q1pP1Q2/1nP3N1/1B4PP/6K1 b - - 0 1",261,"a4e8",1],["rn2kb1r/ppp1qppp/5n2/4p3/2B1P3/1QN5/PPP2PPP/R1B1K2R b KQkq - 0 1",247,"c7c6",1],["1r4k1/r2nq1p1/p3p2p/2p1P3/2Bp1P2/Q7/PP4PP/2R2RK1 b - - 0 1",203,"g8h8",1],["1k1r1b1r/2p2p1p/4pn2/pP2nqp1/N3p3/4B3/PPQ1BPPP/R2R2K1 b - - 0 1",223,"f6d5",0],["r2qk3/pb1p1p1p/1pn3rp/4p3/8/5NPP/PPPQPPB1/2KR3R b q - 0 1",153,"d8c7",0],["r3r1k1/p2n3p/1p3Pp1/3p4/q1pP1P2/1nP3N1/1B3QPP/4RRK1 b - - 0 1",166,"d7f6",1],["r4k1r/pR3pp1/p6p/3pq3/8/N2QPP2/3n2PP/2R3K1 b - - 0 1",138,"d2c4",0],["rnb1kb1r/p2p1ppp/5nq1/1p3N1P/4PpP1/3P4/PPP5/RNBQ1KR1 b kq - 0 1",178,"f6h5",1],["rnbqk2r/ppp1bppp/4p3/3pP1n1/3P1P2/4Q3/PPPN2PP/R1B1KBNR b KQkq f3 0 1",137,"g5e4",0],["6bk/1p1n2pp/pP6/P5q1/1B6/2r2P2/2B1Q2P/3R3K b - - 0 1",183,"c3e3",0],["r3kb1r/pp3ppp/n1p1b3/4PP2/1n2P2P/2N5/PP4P1/R1BK1BNR b kq - 0 1",157,"a8d8",0],["rn2qrk1/5pp1/5nbp/pNbp1P2/8/P1N1P3/1B2B1PP/R2Q1RK1 b - - 0 1",246,"e8e3",0],["rnb2rk1/p1p1qpp1/5n1p/1pbpp3/4P1P1/2NP1N2/PPP1KP1P/R1B1QBR1 w - d6 0 1",141,"g4g5",0],["rn2kb1r/pbq1p2p/1pp2ppn/3PN1N1/3P3P/3B4/PPP2PP1/R1BQK2R b KQkq h3 0 1",227,"f6e5",0],["6k1/r3bpp1/1p1pq3/3R3P/4Pp2/5P2/4Q1KP/3R4 b - - 0 1",159,"a7a3",1],["1r3n1k/r3q1p1/4p2p/p1p1P3/2Bp1P2/1P5Q/P5PP/2R2RK1 w - - 0 1",270,"a2a4",1],["2kr1b1r/pppbpppp/1qn2n2/8/2N1P3/1P3P2/PB1P2PP/2RQKBNR b K - 0 1",216,"b6c5",0],["2k1r3/pn1p1p1p/1p2q2p/1Q6/4P3/3N2PP/PPP2P2/1K1R4 b - - 0 1",181,"e6e4",0],["r4r2/1p1q2kp/3n1pB1/3p1b1P/p1nP1B2/2P5/P1Q2PPN/4RRK1 w - - 0 1",235,"g6f5",0],["6k1/4bpp1/1p1pq3/7P/4Pp2/3R1P2/r3Q1KP/3R4 w - - 0 1",143,"d1d2",1],["r1bqk2r/ppp3pp/2nbPn2/3p2N1/3P4/2N5/PPP1BPPP/R1BQK2R b KQkq - 0 1",256,"d8e7",0],["r4k1r/pQp2pp1/2nb1n1p/4N2q/3P2b1/4P3/PP1BB1PP/RN2K2R b KQ - 0 1",186,"c6e5",0],["r1b1k1nr/p2p1ppp/n2B4/1p1NPN1P/6P1/3P1Q2/P1P1K3/q5b1 w kq - 0 1",99997,"f5g7",1],["6n1/k1B5/8/2p3R1/P7/4PB2/2P2P2/5K2 b - - 0 1",99997,"g8e7",0],["6k1/3Q4/7p/3p4/4p3/R5P1/KP6/5B2 b - - 0 1",99999,"g8f8",0],["r3rnk1/pb3pp1/3ppB1p/7q/1P1P4/4N1R1/P4PPP/4R1K1 w - - 0 1",543,"g3g7",1],["rr3n2/p7/3pp1k1/8/1P1P4/P3NR2/5PPP/4R1K1 b - - 0 1",518,"a7a5",1],["2k3nr/ppp3pp/4P3/4n3/3r2P1/2NBq3/PPP1Q2P/R4KNR b - - 0 1",332,"d4f4",0],["3q3k/1r2r1pn/7p/p1p1PR2/2Bp3P/1P4Q1/P5P1/5RK1 w - - 0 1",370,"e5e6",1],["4r2r/3k1pp1/5P2/ppQ4p/3q3P/PPP5/4BB2/2KR1R2 b - - 0 1",99995,"e8e5",0],["rn3r2/pbppq1p1/1p2pN2/8/3P2NP/3B1kP1/PPP2P2/R3K2R w KQ - 0 1",99998,"e1g1",1],["8/p6R/1p6/1Npk4/P2p4/8/1PP3PP/4R1K1 b - - 0 1",1503,"d5c4",0],["r1bqkbnr/1pp1p1pp/2n5/pN3pN1/8/3Q4/PPP2PPP/R1B1KB1R b KQkq - 0 1",365,"g8h6",0],["1rb4Q/1pNpkp2/p1n1p1r1/4P3/1b1P2P1/3B1N1P/2P1KP2/R7 b - - 0 1",99997,"g6g8",0],["r3k1nr/p1p2ppp/2p5/2b1p1B1/2Q3bP/1N1P2P1/Pq2PP2/R3K1NR b KQkq - 0 1",529,"a8b8",0],["8/5k2/p7/P3Q1P1/3B3P/1P1K4/8/8 b - - 0 1",99998,"f7f8",0],["5k2/8/3qPp2/p1pP1P1r/Pp6/1r6/4RQ1p/3R3K w - - 0 1",541,"e6e7",0],["8/8/3R4/p4pk1/8/P5P1/4N3/4K3 b - - 0 1",940,"g5g4",0],["8/p3b1R1/6Bk/1p3K1N/1P2P2P/P2p1PP1/2P5/2q5 b - - 0 1",99998,"c1f4",0],["6k1/1rpN1R2/bpP2Q2/p2B1P1p/P1P5/7p/PB1R4/7K b - - 0 1",99999,"b6b5",0],["r3rn2/p7/3ppBkp/8/1P1P4/4N2R/P4PPP/4R1K1 b - - 0 1",511,"g6f6",1],["k1qN1R2/7r/1Q1p4/2p2p2/P6p/2P5/1P3B1P/1K6 b - - 0 1",1546,"h7b7",0],["1r3k1r/3R3p/p3Q1p1/q3P3/P1P2P2/1p6/1P5P/1K5R b - - 0 1",99998,"a5e1",0],["1k4r1/1b6/1R4n1/1R6/P1p2P2/2P1B2p/1P3K1P/8 b - - 0 1",840,"g8g7",0],["4k2r/3nbpp1/1p2pP2/r2p1b2/2P3N1/P3qP1p/1B1NB2P/R2QK2R b KQk - 0 1",368,"f5g4",0],["rn1q1br1/2p1k3/p3Bp2/1p2N1pQ/3Pp3/1PN3P1/P2B1P1P/2R1K2R b K - 0 1",1709,"d8d4",0],["7k/1p5p/4B1pP/4r2R/p2B4/P3N3/1PP2P2/2KR4 b - - 0 1",99999,"g6g5",0],["kr6/1p3R2/pQ6/7p/8/6PK/PP6/8 b - - 0 1",99998,"h5h4",0],["r3k3/1b1n1pQB/p2ppn2/P2p2N1/3P3P/1P6/RP3PP1/5KR1 b - - 0 1",1705,"e8d8",0],["5k2/3R2p1/5p2/1NN2P2/p6Q/PP5P/2P2BP1/6K1 b - - 0 1",99998,"f8g8",0],["8/2kP1R1p/P2R4/1p6/1B3P2/P7/2P1K2P/5B2 b - - 0 1",99999,"c7d8",0],["1r3n2/8/3pp1k1/3r4/2NP4/P4R2/5PPP/4R1K1 w - - 0 1",520,"f3f4",1],["1r6/1R3p1k/p1R5/P5Qp/4P1p1/P7/5PBP/6K1 b - - 0 1",99999,"g4g3",0],["r1bqkb1r/pppn1ppp/1n2P3/1B6/3P4/2P2N2/PP3PPP/RNBQK2R b KQkq - 0 1",454,"f7e6",0],["r3rn1k/p5R1/3ppB1p/7q/1P1P4/4N3/P4PPP/4R1K1 w - - 0 1",533,"g7g5",1],["5r1k/3Q2pp/8/8/p2B4/R7/P5PP/6K1 b - - 0 1",99997,"f8g8",0],["r2nR3/1b3pk1/p2Q2p1/3P4/5PB1/P7/1KP3P1/8 b - - 0 1",1487,"d8e6",0],["3R4/pkp5/2r4n/1PPBp3/4N2p/6p1/1K3P2/8 b - - 0 1",99998,"a7a6",0],["2bk4/p2pnr2/8/1B2Q1Bp/4P1q1/1P6/8/2KR4 b - - 0 1",594,"d8e8",0],["rn2kb1r/p3qppp/5n2/1p2p1B1/2B1P3/1Q6/PPP2PPP/R3K2R w KQkq - 0 1",607,"c4b5",1],["3k3r/rp3Q2/3b1p2/P1p2P2/3pR1b1/3P2N1/6pP/4R1K1 b - - 0 1",1029,"d6e5",0],["1B4k1/2Q1R1p1/8/3N4/4P3/7p/PPP2q2/3K4 b - - 0 1",1333,"f2g1",0]]/*FINVAL*/;
const VAL_B=[['Ganan las negras','−−'],['Mejor las negras','−'],['Igualada','='],['Mejor las blancas','+'],['Ganan las blancas','++']];
const valBand=v=>v<=-300?0:v<=-100?1:v<100?2:v<300?3:4;
let valRec=store.get('valRec',{best:0,n:0});if(!valRec||typeof valRec!=='object')valRec={best:0,n:0};
function valIntro(){cancel();clk=null;tab='reto';setHash('valoracion');loadStart();pc='w';act={type:'val',st:'intro'};render()}
function valStart(){cancel();const by=[[],[],[],[],[]];for(const e of VALP)by[valBand(e[1])].push(e);
  const L=[];for(const b of by){const x=b.slice().sort(()=>Math.random()-.5);L.push(...x.slice(0,2))}
  act={type:'val',st:'ask',list:L.sort(()=>Math.random()-.5),i:0,pts:0,res:[]};valLoad()}
function valLoad(){const e=act.list[act.i];loadStart(e[0]);pc='w';act.st='ask';act.pick=null;render()}
function valAnswer(k){if(!act||act.type!=='val'||act.st!=='ask')return;const e=act.list[act.i],b=valBand(e[1]),d=Math.abs(k-b),p=d===0?2:d===1?1:0;
  act.pick=k;act.pts+=p;act.res.push(p);act.st='shown';sfx(p===2?'move':p?'check':'capture');render()}
function valNext(){if(act.i+1<act.list.length){act.i++;valLoad();return}
  act.st='done';act.prev=valRec.best||0;act.rec=act.pts>act.prev;valRec={best:Math.max(act.prev,act.pts),n:(valRec.n||0)+1};store.set('valRec',valRec);loadStart();render()}
function valEvalTxt(v){return Math.abs(v)>MATE-1000?`mate en ${Math.ceil((MATE-Math.abs(v))/2)} para las ${v>0?'blancas':'negras'}`:(v>0?'+':v<0?'−':'')+(Math.abs(v)/100).toFixed(1).replace('.',',')}
function valArrows(){if(!act||act.type!=='val'||act.st!=='shown')return[];const m=uciMove(act.list[act.i][2]);return m?[{m,c:'#2f9e44'}]:[]}
function valPanel(){
  if(act.st==='intro')return `<button class="back" data-a="valx">← Volver a los desafíos</button><h2>Adivina la valoración</h2>
    <p class="ln">Mira la posición y di quién está mejor y por cuánto, como haría un entrenador antes de calcular nada. Luego Stockfish te dice la verdad y la jugada clave.</p>
    <p class="sub">10 posiciones de partidas reales. Acertar la franja exacta vale 2 puntos; quedarte a una, 1. Fíjate en el material, pero también en los reyes, las piezas activas y las amenazas.</p>
    <div class="lact">${btn('valgo','Empezar',1)}</div>${valRec.best?`<p class="sub">Tu récord: ${valRec.best} de 20.</p>`:''}`;
  if(act.st==='done'){const v=act.pts>=17?'¡Ojo de analista!':act.pts>=13?'Muy buen criterio.':act.pts>=9?'Vas bien: el material no lo es todo.':'Al principio cuesta: cuenta material y luego mira qué rey está peor.';
    return `<button class="back" data-a="valx">← Volver a los desafíos</button><h2>Adivina la valoración</h2><p class="okm">${act.pts} de 20</p>
      <p class="ln">${v} ${act.rec?(act.prev?`¡Nuevo récord! (antes ${act.prev})`:'Primer récord.'):`Tu récord: ${act.prev}.`}</p>
      <div class="lact">${btn('valgo','Otra serie',1)}${btn('valx','Volver')}</div>`}
  const e=act.list[act.i],b=valBand(e[1]),mat=(()=>{let s=0;for(const p of B)if(p){const v=V1[p.toLowerCase()];s+=p<'a'?v:-v}return s})();
  let x=`<p class="lg">Adivina la valoración · ${act.i+1} de ${act.list.length} · ${pl2(act.pts,'punto','puntos')}</p><p class="ln">Mueven las <b>${colN(T)}</b>. ¿Cómo está la posición?</p>`;
  x+=`<div class="valopts">${VAL_B.map(([t,s],k)=>`<button class="valo${act.st==='shown'?(k===b?' ok':k===act.pick?' ko':''):''}" data-a="valp" data-k="${k}"${act.st==='shown'?' disabled':''}><b>${s}</b><span>${t}</span></button>`).join('')}</div>`;
  if(act.st==='shown'){const p=act.res[act.res.length-1],m=uciMove(e[2]),bs=m?san(m,legal()):e[2],pw=Math.abs(e[1])>MATE-1000?(e[1]>0?100:0):Math.round(Wp(cpOf(e[1])));
    x+=`<p class="okm">${p===2?'¡Exacto!':p===1?'Casi: te has quedado a una.':'No: era otra cosa.'}</p>
      <div class="anaev"><div class="anabar" role="img" aria-label="Valoración: ${valEvalTxt(e[1])}"><i style="width:${pw}%"></i></div><p class="ln">Stockfish: <b>${valEvalTxt(e[1])}</b> · ${VAL_B[b][0].toLowerCase()}. La jugada clave: <b>${bs}</b> (flecha verde).</p></div>
      <p class="sub">Material: ${mat===0?'igualado':`${mat>0?'blancas':'negras'} +${Math.abs(mat)}`}.${Math.abs(e[1])<MATE-1000&&Math.abs(e[1]-mat*100)>=200?' Aquí pesa más otra cosa que el material: el rey, la actividad de las piezas o una táctica.':''}</p>
      <div class="lact">${btn('valnext',act.i+1<act.list.length?'Siguiente':'Ver resultado',1)}</div>`}
  return x}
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
// ---------- entrenar las coordenadas ----------
let coRec=Object.assign({},store.get('coord',{})),coMode=store.get('coMode','find'),coSide=store.get('coSide','w');
const coBest=()=>Math.max(0,...Object.values(coRec).filter(v=>typeof v==='number'));
function coordIntro(){cancel();clk=null;tab='reto';setHash('coordenadas');loadStart();pc=coSide==='b'?'b':'w';act={type:'coord',st:'intro'};render()}
function coNext(prev){let t;do t=Math.floor(Math.random()*64);while(t===prev);return t}
function coOpts(t){
  const r=t>>3,c=t&7,o=new Set([t,63-t]);
  const add=x=>{if(o.size<4&&x>=0&&x<64)o.add(x)};
  add(r*8+((c+1+Math.floor(Math.random()*7))%8));add(((r+1+Math.floor(Math.random()*7))%8)*8+c);
  while(o.size<4)o.add(Math.floor(Math.random()*64));
  return [...o].sort(()=>Math.random()-.5)}
function coordStart(){
  cancel();loadStart();const side=coSide==='r'?(Math.random()<.5?'w':'b'):coSide;pc=side;
  act={type:'coord',st:'run',mode:coMode,side,score:0,miss:0,end:Date.now()+30000,target:coNext(-1),flash:null};
  if(act.mode==='name')act.opts=coOpts(act.target);
  const me=act;me.tm=setInterval(()=>{if(act!==me){clearInterval(me.tm);return}const left=me.end-Date.now();
    const el=$('coordT');if(el)el.textContent=Math.max(0,left/1000).toFixed(1).replace('.',',');if(left<=0){clearInterval(me.tm);coordEnd()}},100);
  render()}
function coFlash(sq,ok){const me=act;act.flash={sq,ok,until:Date.now()+300};setTimeout(()=>{if(act===me&&me.flash&&Date.now()>=me.flash.until){me.flash=null;renderBoard()}},320)}
function coordTap(sq){
  if(!act||act.st!=='run'||act.mode!=='find')return;
  if(sq===act.target){act.score++;coFlash(sq,true);act.target=coNext(sq);sfx('move')}
  else{act.miss++;coFlash(sq,false)}
  render()}
function coordPick(v){
  if(!act||act.st!=='run'||act.mode!=='name')return;const t=act.target;
  if(v===t){act.score++;coFlash(t,true);sfx('move')}else{act.miss++;coFlash(t,false);act.wrong={pick:v,t}}
  act.target=coNext(t);act.opts=coOpts(act.target);render()}
function coordEnd(){
  if(!act||act.type!=='coord'||act.st!=='run')return;clearInterval(act.tm);
  const k=act.mode+'_'+act.side;act.prev=coRec[k]||0;act.rec=act.score>act.prev;if(act.rec)coRec[k]=act.score;coRec.n=(coRec.n||0)+1;store.set('coord',coRec);
  act.st='done';act.flash=null;render()}
function coordPanel(){
  const recs=[['find','Encuentra la casilla'],['name','Nombra la casilla']].map(([m,t])=>`${t}: ${['w','b'].map(s=>`${coRec[m+'_'+s]||'—'} con ${s==='w'?'blancas':'negras'}`).join(' · ')}`).join('<br>');
  if(act.st==='intro')return `<button class="back" data-a="coordx">← Volver a los desafíos</button><h2>Entrena las coordenadas</h2><p class="ln">Saber al instante el nombre de cada casilla te ayuda a leer partidas, a seguir las explicaciones y a calcular. Tienes 30 segundos: ¿cuántas aciertas?</p>`+
    `<p class="lab">Modo</p><div class="seg" id="segCoM">${[['find','Encuentra la casilla'],['name','Nombra la casilla']].map(([k,t])=>`<button data-a="com" data-v="${k}" class="${coMode===k?'on':''}">${t}</button>`).join('')}</div>`+
    `<p class="lab">Ves el tablero desde</p><div class="seg" id="segCoS">${[['w','Blancas'],['b','Negras'],['r','Al azar']].map(([k,t])=>`<button data-a="cos" data-v="${k}" class="${coSide===k?'on':''}">${t}</button>`).join('')}</div>`+
    `<div class="lact">${btn('cogo','Empezar',1)}</div><p class="sub">Tus récords<br>${recs}</p>`;
  if(act.st==='run'){
    let x=`<div class="corow"><span class="cot" id="coordT">${Math.max(0,(act.end-Date.now())/1000).toFixed(1).replace('.',',')}</span><span>Aciertos <b>${act.score}</b></span><span>Fallos <b>${act.miss}</b></span></div>`;
    if(act.mode==='find')x+=`<p class="ln">Toca la casilla <b class="cotg">${sqn(act.target)}</b></p>`;
    else x+=`<p class="ln">¿Qué casilla es la marcada?</p><div class="coopts">${act.opts.map(o=>`<button class="btn" data-a="coopt" data-v="${o}">${sqn(o)}</button>`).join('')}</div>${act.wrong?`<p class="sub">La anterior era ${sqn(act.wrong.t)}, no ${sqn(act.wrong.pick)}.</p>`:''}`;
    return x+`<div class="lact">${btn('coquit','Parar')}</div>`}
  const v=act.score>=25?'¡Velocidad de maestro!':act.score>=15?'Muy bien: ya te mueves con soltura por el tablero.':act.score>=8?'Bien. Si lo repites unos días, notarás la diferencia.':'Al principio cuesta. Repítelo unos días y verás cómo mejora.';
  return `<button class="back" data-a="coordx">← Volver a los desafíos</button><h2>Entrena las coordenadas</h2><p class="okm">${act.score} ${act.score===1?'acierto':'aciertos'}</p><p class="ln">${act.miss} ${act.miss===1?'fallo':'fallos'} · ${act.mode==='find'?'Encuentra la casilla':'Nombra la casilla'} con ${act.side==='w'?'blancas':'negras'}. ${act.rec?(act.prev?`¡Nuevo récord! (antes ${act.prev})`:'¡Primer récord!'):`Tu récord: ${act.prev}.`}</p><p class="sub">${v}</p>`+
    `<div class="lact">${btn('cogo','Otra vez',1)}${btn('coint','Cambiar de modo')}</div>`}

// ---------- tablero de análisis ----------
const ANA_MS=[300,1200,3500];
let anaEng=store.get('anaEng',true);
// posición de partida de lo que hay en el tablero (deshaciendo todas las jugadas)
const fen0=()=>withSaved(()=>{while(moves.length){const m=moves.pop();keys.pop();unmake(m)}return toFen()});
function startAna(fen,line,cur,side,tree){
  if(tab==='play'&&!act)saveCur();
  cancel();clk=null;tab='play';setHash('analisis');
  const f=fen&&fen.split(' ')[0]!==START_FEN.split(' ')[0]?fen:null,p=(f||START_FEN).split(' ');
  act={type:'ana',fen:f,line:(line||[]).slice(),cur:0,lines:null,d:0,n0:+p[5]||1,t0:p[1]==='b'?'b':'w',setup:false,err:'',tree:{u:null,ch:[],sh:[]},path:[],draw:false,col:0};
  if(tree)act.tree=tree;else{let n=act.tree;for(const u of act.line){const c={u,ch:[],sh:[]};n.ch.push(c);n=c}}anaSync();
  pc=side==='b'?'b':'w';anaGo(cur==null?act.line.length:cur)}
// árbol de variantes: cada nodo es {u: jugada, ch: hijos, sh: dibujos}; el primer hijo es la continuación principal.
// act.path dice qué hijo se toma en cada paso; act.line es la línea que se ve (el camino y, después, siempre el primer hijo).
const anaNode=p=>{let n=act.tree;for(const i of p){if(!n||!n.ch[i])return null;n=n.ch[i]}return n};
function anaSync(){let n=act.tree;const line=[],lp=[];for(const i of act.path){if(!n.ch[i])break;n=n.ch[i];line.push(n.u);lp.push(i)}
  act.path=lp.slice();while(n.ch.length){lp.push(0);n=n.ch[0];line.push(n.u)}act.line=line;act.lpath=lp}
function anaPromote(){// la variante en la que estás pasa a ser la línea principal en su ramificación
  const k=act.path.map((x,i)=>x>0?i:-1).filter(i=>i>=0).pop();if(k==null)return;const par=anaNode(act.path.slice(0,k)),c=par.ch.splice(act.path[k],1)[0];par.ch.unshift(c);act.path[k]=0;anaSync();render()}
function anaDelete(){if(!act.path.length)return;const par=anaNode(act.path.slice(0,-1));par.ch.splice(act.path[act.path.length-1],1);act.path.pop();anaSync();anaGo(act.path.length)}
// la lista de jugadas con sus variantes entre paréntesis, como en Lichess
function anaTreeH(){const cur=act.path.join('.');return withSaved(()=>{setPos(act.fen||START_FEN);
  const bt=(n,p,k,first)=>{const m=uciMove(n.u);if(!m)return null;const s=san(m,legal()),N=anaNum(k);
    return{m,h:`${N.w?`<span class="anan">${N.n}.</span>`:first?`<span class="anan">${N.n}…</span>`:''}<button class="anam${p.join('.')===cur?' on':''}" data-a="anap" data-p="${p.join('.')}">${s}</button>`}};
  const line=(n,p,k,first)=>{let out='',f=first;const made=[];
    while(n.ch.length){const c=n.ch[0],pc0=p.concat(0),b=bt(c,pc0,k,f);if(!b)break;out+=b.h;f=false;
      for(let j=1;j<n.ch.length;j++){const v=n.ch[j],pv=p.concat(j),bv=bt(v,pv,k,true);if(!bv)continue;make(bv.m);const r=line(v,pv,k+1,false);unmake(bv.m);out+=`<span class="anav">${bv.h}${r}</span>`;f=true}
      make(b.m);made.push(b.m);n=c;p=pc0;k++}
    for(let i=made.length-1;i>=0;i--)unmake(made[i]);return out};
  return line(act.tree,[],0,true)})}
function anaPgnTree(){return withSaved(()=>{setPos(act.fen||START_FEN);
  const mv=(n,k,first)=>{const m=uciMove(n.u);if(!m)return null;const N=anaNum(k);return{m,t:(N.w?N.n+'. ':first?N.n+'... ':'')+san(m,legal(),SPEN)}};
  const line=(n,k,first)=>{const out=[],made=[];let f=first;
    while(n.ch.length){const c=n.ch[0],b=mv(c,k,f);if(!b)break;out.push(b.t);f=false;
      for(let j=1;j<n.ch.length;j++){const v=n.ch[j],bv=mv(v,k,true);if(!bv)continue;make(bv.m);const r=line(v,k+1,false);unmake(bv.m);out.push('('+[bv.t,r].filter(Boolean).join(' ')+')');f=true}
      make(b.m);made.push(b.m);n=c;k++}
    for(let i=made.length-1;i>=0;i--)unmake(made[i]);return out.join(' ')};
  const H=[['Event','Análisis en Ajedraco'],['Site','Ajedraco'],['Date',today().replace(/-/g,'.')],['White','?'],['Black','?'],['Result','*']].concat(act.fen?[['SetUp','1'],['FEN',act.fen]]:[]);
  return H.map(([k,v])=>`[${k} "${v}"]`).join('\n')+'\n\n'+line(act.tree,0,true)+' *'})}
// dibujar flechas y círculos: con el lápiz encendido (o con el botón derecho del ratón)
const ANA_COL=[['#2f9e44','verde'],['#d0453a','rojo'],['#2f6fed','azul'],['#e8a40c','amarillo']];
let anaDraw=null;
// ---------- flechas y círculos en tus partidas y revisiones ----------
// En el ordenador, clic derecho (arrastra para flecha; Mayús: roja, Alt: azul); en el móvil, «✎ Dibujar» y luego tocar o arrastrar.
// Son tuyas y de esa posición: al mover o pasar de jugada se borran.
const uDr={on:false,sh:[],k:''};
const udOk=()=>!!((tab==='play'&&!act&&game)||(act&&act.type==='review'));
const udKey=()=>act&&act.type==='review'?'r'+act.g.id+':'+act.sel:'p'+(game?game.id:0)+':'+moves.length;
function udShape(f,t,c){const i=uDr.sh.findIndex(s=>s.f===f&&s.t===t);if(i>=0)uDr.sh.splice(i,1);else uDr.sh.push({f,t,c});render()}
function udSync(){const k=udOk()?udKey():'';if(k!==uDr.k){uDr.k=k;uDr.sh=[];if(!k)uDr.on=false}}
function anaShape(f,t){const n=anaNode(act.path);if(!n)return;n.sh=n.sh||[];const c=ANA_COL[act.col][0],i=n.sh.findIndex(x=>x.f===f&&x.t===t);
  if(i>=0){if(n.sh[i].c===c)n.sh.splice(i,1);else n.sh[i].c=c}else n.sh.push({f,t,c});render()}
function anaGo(i){
  if(!act||act.type!=='ana')return;cancel();
  i=Math.max(0,Math.min(act.line.length,i));act.path=act.lpath.slice(0,i);loadStart(act.fen);
  for(let k=0;k<i;k++){const m=uciMove(act.line[k]);if(!m){act.line=act.line.slice(0,k);act.path=act.path.slice(0,k);i=k;break}m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}
  act.cur=i;sel=-1;hint=null;promo=null;checkEnd();anaRun()}
function anaMove(m){
  cancel();{const u=uci(m),n=anaNode(act.path);let i=n.ch.findIndex(c=>c.u===u);if(i<0){n.ch.push({u,ch:[],sh:[]});i=n.ch.length-1}act.path.push(i);anaSync()}act.cur++;
  const L=legal();m.san=san(m,L);make(m);moves.push(m);keys.push(key());sel=-1;hint=null;promo=null;checkEnd();
  sfx(over?'end':inCheck(T)?'check':m.c?'capture':'move');anaRun()}
const anaW=s=>T==='w'?s:-s; // valoración desde el lado de las blancas
const toFenN=()=>{const f=toFen().split(' ');if(act&&act.type==='ana')f[5]=String(anaNum(act.cur).n);return f.join(' ')};
function anaRun(){
  act.lines=null;act.d=0;
  if(over||!anaEng){render();return}
  const me=act,k=key();
  const step=si=>think(sfState==='ready'?{sf:true,elo:0,ms:ANA_MS[si],mpv:3}:{d:40,ms:ANA_MS[si]+300,noise:0},r=>{
    if(act!==me||key()!==k)return;busy=false;
    if(r){act.lines=r.lines&&r.lines.length?r.lines:[{u:rUci(r),s:r.s,pv:[rUci(r)]}];act.d=r.d||0;act.sf=!!r.sf}
    render();if(r&&r.sf&&si+1<ANA_MS.length)later(()=>{if(act===me&&key()===k)step(si+1)},30)});
  render();
  if(sfState==='loading'){sfBoot();sfWait=()=>{if(act===me&&key()===k)step(0)};return}
  step(0)}
function anaEval(sw,long){
  if(Math.abs(sw)>MATE-1000){const n=Math.ceil((MATE-Math.abs(sw))/2),w=sw>0;return long?`Mate en ${n} para las ${w?'blancas':'negras'}`:(w?'':'−')+'#'+n}
  const v=Math.abs(sw/100).toFixed(1).replace('.',',');return sw>=5?'+'+v:sw<=-5?'−'+v:'0,0'}
function anaNum(p){const q=p+(act.t0==='b'?1:0);return{w:q%2===0,n:act.n0+Math.floor(q/2)}}
function anaPv(pv,max){return withSaved(()=>{const out=[];let p=act.cur;
  for(const u of pv.slice(0,max)){const m=uciMove(u);if(!m)break;const s=san(m,legal()),N=anaNum(p);out.push(N.w?`${N.n}. ${s}`:out.length?s:`${N.n}… ${s}`);make(m);p++}
  return out.join(' ')})}
// lee un PGN con variantes entre paréntesis y lo convierte en el árbol del tablero de análisis
function pgnTree(mt){
  const toks=mt.replace(/\{[^}]*\}/g,' ').replace(/;[^\n]*/g,' ').replace(/\$\d+/g,' ').replace(/[()]/g,c=>' '+c+' ').replace(/\d+\.(\.\.)?/g,' ').replace(/…/g,' ')
    .split(/\s+/).filter(t=>t&&!/^(1-0|0-1|1\/2-1\/2|½-½|\*)$/.test(t));
  const root={u:null,ch:[],sh:[]};let i=0,n=0,bad=null;
  const seq=node=>{const made=[];let prev=null;
    while(i<toks.length){const t=toks[i++];
      if(t===')')break;
      if(t==='('){if(!prev){let d=1;while(i<toks.length&&d){const x=toks[i++];if(x==='(')d++;else if(x===')')d--}continue}
        unmake(prev.m);const ok=seq(prev.par);make(prev.m);if(!ok)return false;continue}
      const m=sanFind(t);if(!m){bad=[n,t];return false}
      const u=uci(m);let c=node.ch.find(x=>x.u===u);if(!c){c={u,ch:[],sh:[]};node.ch.push(c)}
      prev={par:node,m};make(m);made.push(m);node=c;n++}
    for(let k=made.length-1;k>=0;k--)unmake(made[k]);return true};
  const ok=seq(root);return ok?{tree:root}:{bad}}
function anaLoad(txt){
  const t=String(txt||'').trim();if(!t){act.err='Pega un FEN o un PGN.';render();return}
  if(/^[1-8kqrbnpKQRBNP/]+ [wb]( |$)/.test(t)){const e=fenError(t,1);if(e){act.err=e;render();return}return startAna(t,[],0,t.split(' ')[1])}
  const P=pgnSplit(t)[0];if(!P){act.err='No entiendo ese texto: pega un FEN o un PGN.';render();return}
  const st=P.h.FEN||null;let bad=null;const R=withSaved(()=>{try{setPos(st||START_FEN)}catch(e){return null}return pgnTree(P.mt)});
  if(!R||!R.tree){bad=R&&R.bad;act.err=!bad||bad[0]===0?'No entiendo ese texto: pega un FEN o un PGN.':`Hasta la jugada ${bad[0]} todo bien, pero «${bad[1]}» no es una jugada legal ahí.`;render();return}
  const line=[];for(let n=R.tree;n.ch.length;){n=n.ch[0];line.push(n.u)}
  startAna(st,line,line.length,'w',R.tree)}
function anaPanel(){
  const sideTxt=over?(over.indexOf('mate')>=0?`Jaque mate: ganan las ${colN(T==='w'?'b':'w')}.`:over):`Juegan las ${colN(T)}.`;
  let x=`<button class="back" data-a="anaback">← Volver a jugar</button><h2>Tablero de análisis</h2><p class="sub">Mueve las piezas de los dos bandos; Stockfish te dice cómo está la posición y sus mejores jugadas. Si vuelves atrás y juegas otra cosa, se guarda como variante.</p>`;
  const L=act.lines,sw=L&&L[0]?anaW(L[0].s):null;
  if(anaEng&&!over){
    const pw=sw==null?50:Math.abs(sw)>MATE-1000?(sw>0?100:0):Math.round(Wp(cpOf(sw)));
    x+=`<div class="anaev"><div class="anabar" role="img" aria-label="Ventaja: ${sw==null?'calculando':anaEval(sw,1)}"><i style="width:${pw}%"></i></div><p class="ln"><b>${sw==null?'Calculando…':anaEval(sw,1)}</b>${sw!=null&&Math.abs(sw)<=MATE-1000?` <span class="sub">(${Math.abs(sw)<30?'igualada':sw>0?'mejor las blancas':'mejor las negras'})</span>`:''}${act.d?` <span class="sub">· profundidad ${act.d}</span>`:''}</p></div>`;
    if(L)x+=`<div class="analines">${L.slice(0,3).map((l,i)=>`<button class="anal" data-a="analine" data-i="${i}"><b>${anaEval(anaW(l.s))}</b><span>${anaPv(l.pv||[l.u],8)}</span></button>`).join('')}</div>`;
    if(!act.sf&&L)x+=`<p class="note">Sin Stockfish: es la valoración del motor sencillo, con una sola línea.</p>`}
  if(over)x+=`<p class="ln"><b>${sideTxt}</b></p>`;
  // jugadas de la línea, tocables
  if(act.tree.ch.length){x+=`<div class="anamv">${anaTreeH()}</div>`;
    const inVar=act.path.some(i=>i>0);if(act.path.length)x+=`<div class="anavr">${inVar?'<button class="chip" data-a="anaprom">Hacer principal</button>':''}<button class="chip" data-a="anadel">Borrar desde aquí</button>${inVar?'<span class="sub">Estás en una variante</span>':''}</div>`}
  x+=`<div class="ananav">${[['anago0','⏮','Al principio'],['anaprev','◀','Atrás'],['ananext','▶','Adelante'],['anaend','⏭','Al final']].map(([a,t,l])=>`<button class="btn" data-a="${a}" aria-label="${l}" title="${l}">${t}</button>`).join('')}</div>`;
  {const n=anaNode(act.path),ns=n&&n.sh?n.sh.length:0;
   x+=`<div class="anadr"><button class="chip${act.draw?' on':''}" data-a="anadraw" aria-pressed="${act.draw}">✎ Dibujar: ${act.draw?'sí':'no'}</button>${act.draw?ANA_COL.map(([c,nm],i)=>`<button class="anacol${act.col===i?' on':''}" data-a="anacol" data-i="${i}" style="background:${c}" aria-label="Color ${nm}"></button>`).join(''):''}${ns?'<button class="chip" data-a="anaclr">Borrar dibujos</button>':''}</div>`;
   if(act.draw)x+=`<p class="note" style="margin-top:6px">Toca una casilla para marcarla con un círculo, o arrastra de una casilla a otra para dibujar una flecha. Vuelve a hacerlo para quitarlo. En el ordenador también puedes dibujar con el botón derecho.</p>`}
  x+=`<div class="lact">${btn('anaflip','Girar el tablero')}${btn('anaeng',anaEng?'Apagar Stockfish':'Encender Stockfish')}${btn('anafen','Copiar FEN')}${act.line.length?btn('anapgn','Copiar PGN'):''}${!over?btn('anaplay','Jugar desde aquí'):''}</div>`;
  x+=`<details class="tech"${act.setup?' open':''}><summary data-a="anaset">Cargar otra posición</summary><textarea id="anaIn" rows="3" spellcheck="false" placeholder="Pega un FEN o un PGN (de Lichess, Chess.com…)"></textarea><div class="lact">${btn('anaload','Cargar',1)}${btn('ana0','Posición inicial')}</div>${act.err?`<p class="warn">${escH(act.err)}</p>`:''}</details>`;
  return x}

// ---------- estadísticas ----------
let stF=store.get('stF','all');
const pctOf=(a,b)=>b?Math.round(100*a/b):0,fmt1=x=>(Math.round(x*10)/10).toLocaleString('es-ES');
const stGames=()=>games.filter(g=>stF==='all'||(stF==='imp')===!!g.src);
// barra fina de ganadas / tablas / perdidas (las cifras van escritas al lado)
function stSeg(w,d,l,lab){
  const s=(v,c,t)=>v?`<i class="sg-${c}" style="flex:${v}" title="${t}: ${v}"></i>`:'';
  return `<span class="sgbar" role="img" aria-label="${lab}: ${w} ganadas, ${d} tablas, ${l} perdidas">${s(w,'w','Ganadas')}${s(d,'d','Tablas')}${s(l,'l','Perdidas')}</span>`}
const stMtr=(v,max,lab)=>`<span class="mtr" role="img" aria-label="${lab}"><i style="width:${max&&v>0?Math.max(2,Math.min(100,100*v/max)):0}%"></i></span>`;
// línea de precisión de las últimas partidas analizadas (de la más antigua a la más reciente)
function stSpark(A){
  if(A.length<2)return'';const W=120,H=34,v=A.map(g=>g.an.acc[0]),lo=Math.max(0,Math.min(...v)-5),hi=Math.min(100,Math.max(...v)+5),sp=Math.max(10,hi-lo);
  const P=v.map((a,i)=>[4+i*(W-8)/(v.length-1),H-4-(a-lo)/sp*(H-8)]),last=P[P.length-1];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Precisión de tus últimas ${v.length} partidas analizadas: de ${v[0]} % a ${v[v.length-1]} %"><path d="${P.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')}" fill="none" stroke="var(--acc2)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`+
    `<circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4" fill="var(--acc2)" stroke="var(--bg)" stroke-width="2"/>`+
    P.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="9" fill="transparent"><title>${A[i].date.split('-').reverse().join('/')}: ${v[i]} %</title></circle>`).join('')+`</svg>`}
function statsCard(){
  const hasImp=games.some(g=>g.src);if(!hasImp&&stF!=='all')stF='all';
  let x=`<article class="card"><h2>Estadísticas</h2>`;
  if(hasImp)x+=`<div class="seg" id="segSt">${[['all','Todas'],['here','Máquina'],['imp','Importadas']].map(([k,t])=>`<button data-a="stf" data-v="${k}" class="${stF===k?'on':''}">${t}</button>`).join('')}</div>`;
  const G=stGames();
  if(!G.length)x+=`<p class="sub">Cuando juegues${hasImp||stF!=='all'?'':' o importes'} partidas, aquí verás cómo te va con cada color, con cada apertura y en qué fase fallas más.</p>`;
  else{
    const cnt=L=>({w:L.filter(g=>g.res==='w').length,d:L.filter(g=>g.res==='d').length,l:L.filter(g=>g.res==='l').length,n:L.length});
    const T=cnt(G),sc=c=>pctOf(c.w+c.d/2,c.n);
    const A=G.filter(g=>g.an&&g.an.done&&g.an.acc&&g.an.acc[0]!=null).slice(0,12).reverse();
    const errs=g=>g.an.cls.filter(c=>c.side===g.pc&&(c.c==='error'||c.c==='grave')).length;
    x+=`<p class="sub">${G.length===1?`Con tu última partida${stF==='imp'?' importada':stF==='here'?' contra la máquina':''}`:`Con tus ${G.length} últimas partidas${stF==='imp'?' importadas':stF==='here'?' contra la máquina':' guardadas'}`}. Puntuación: 1 por victoria y ½ por tablas.</p><div class="kpis">`+
      `<div class="kpi"><span>Puntuación</span><b>${sc(T)} %</b><small>${T.w} G · ${T.d} T · ${T.l} P</small></div>`+
      `<div class="kpi"><span>Precisión</span><b>${A.length?Math.round(avg(A.map(g=>g.an.acc[0])))+' %':'—'}</b><small>${A.length?(A.length===1?'media de 1 analizada':'media de '+A.length+' analizadas'):'analiza alguna partida'}</small>${stSpark(A)}</div>`+
      `<div class="kpi"><span>Errores</span><b>${A.length?fmt1(A.reduce((a,g)=>a+errs(g),0)/A.length):'—'}</b><small>por partida (y graves)</small></div></div>`;
    x+=`<p class="lab st-h">Con cada color</p>`;
    for(const c of['w','b']){const C=cnt(G.filter(g=>g.pc===c));if(!C.n)continue;
      x+=`<div class="strow"><div class="strow-t"><span>Con ${colN(c)}</span><b>${sc(C)} %</b></div>${stSeg(C.w,C.d,C.l,'Con '+colN(c))}<small>${C.n===1?'1 partida':C.n+' partidas'} · ganadas ${C.w} · tablas ${C.d} · perdidas ${C.l}</small></div>`}
    x+=`<div class="stleg"><span><i class="sg-w"></i>Ganadas</span><span><i class="sg-d"></i>Tablas</span><span><i class="sg-l"></i>Perdidas</span></div>`;
    const O={};for(const g of G){if(g.start)continue;const k=openingOf(g.moves)||'Otras aperturas';(O[k]=O[k]||[]).push(g)}
    const OL=Object.entries(O).sort((a,b)=>b[1].length-a[1].length||sc(cnt(b[1]))-sc(cnt(a[1]))).slice(0,5);
    if(OL.length){x+=`<p class="lab st-h">Tus aperturas más jugadas</p>`;
      for(const[k,L]of OL){const C=cnt(L);x+=`<div class="strow"><div class="strow-t"><span>${escH(k)}</span><b>${sc(C)} %</b></div>${stMtr(sc(C),100,k+': '+sc(C)+' % de puntuación')}<small>${C.n===1?'1 partida':C.n+' partidas'} · ${C.w} G · ${C.d} T · ${C.l} P</small></div>`}}
    if(A.length){
      const PH=[['Apertura','jugadas 1 a 10',1,10],['Medio juego','jugadas 11 a 30',11,30],['Final','desde la jugada 31',31,999]].map(p=>({t:p[0],s:p[1],a:p[2],b:p[3],m:0,e:0}));
      for(const g of A)g.an.cls.forEach((c,i)=>{if(c.side!==g.pc)return;const mv=Math.floor(i/2)+1,ph=PH.find(p=>mv>=p.a&&mv<=p.b);ph.m++;if(c.c==='error'||c.c==='grave')ph.e++});
      const rate=p=>p.m?p.e/p.m*10:0,mx=Math.max(...PH.map(rate)),worst=PH.filter(p=>p.m>=10).sort((a,b)=>rate(b)-rate(a))[0];
      x+=`<p class="lab st-h">Dónde fallas más</p>`;
      for(const p of PH)x+=`<div class="strow"><div class="strow-t"><span>${p.t} <small>(${p.s})</small></span><b>${p.m?fmt1(rate(p)):'—'}</b></div>${stMtr(rate(p),mx||1,p.t+': '+fmt1(rate(p))+' errores cada 10 jugadas')}<small>${p.m?`${p.e} ${p.e===1?'error':'errores'} en ${p.m} ${p.m===1?'jugada tuya':'jugadas tuyas'}`:'aún sin jugadas en esta fase'}</small></div>`;
      x+=`<p class="note">Errores (y errores graves) cada 10 jugadas tuyas, en tus ${A.length===1?'partida analizada':A.length+' partidas analizadas'}.${worst&&rate(worst)>0?` Donde más fallas: <b>${worst.t.toLowerCase()}</b>.`:''}</p>`}}
  // desafíos: los temas en los que más fallas al primer intento
  const S={};let sn=0,sok=0;
  for(const id in pst.seen){const p=PUZ_BY[id];if(!p)continue;sn++;const ok=pst.seen[id]>0;if(ok)sok++;for(const t of p.th){if(!THN[t])continue;const s=S[t]||(S[t]={n:0,ok:0});s.n++;if(ok)s.ok++}}
  if(sn){x+=`<p class="lab st-h">Desafíos por tema</p><p class="sub">A la primera aciertas el <b>${pctOf(sok,sn)} %</b> (${sn} ${sn===1?'desafío':'desafíos'}).</p>`;
    const TL=Object.entries(S).filter(([,s])=>s.n>=3).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n||b[1].n-a[1].n).slice(0,4);
    if(TL.length){for(const[t,s]of TL)x+=`<div class="strow"><div class="strow-t"><span>${THN[t]}</span><b>${pctOf(s.ok,s.n)} %</b></div>${stMtr(pctOf(s.ok,s.n),100,THN[t]+': '+pctOf(s.ok,s.n)+' % de aciertos')}<small>${s.ok} de ${s.n} a la primera</small></div>`;
      x+=`<p class="note">Los temas que más te cuestan primero (con 3 desafíos o más).</p>`}
    else x+=`<p class="note">Con 3 desafíos o más de un tema verás aquí en cuáles fallas más.</p>`}
  return x+'</article>'}

// ---------- logros ----------
const LOG_CAT={Partidas:'pawn',Rivales:'swords',Elo:'chart',Desafíos:'puzzle',Aprender:'book',Finales:'crown',Maestros:'cap',Constancia:'flame'};
const own=g=>!g.src&&!g.from,anyG=f=>games.some(g=>own(g)&&f(g))?1:0,eloOk=()=>coach.elo!=null&&coach.n>=5?coach.elo:0;
const repN=dom=>Object.entries(repProg).filter(([k,v])=>k[0]!=='_'&&v&&(!dom||v.box>SRI.length)).length;
const finS=f=>(finP[f.id]||{}).s||0;
// [id, categoría, título, descripción, progreso actual, meta]
const LOGROS=[
  ['p1','Partidas','Primera partida','Termina una partida contra la máquina.',()=>coach.w+coach.d+coach.l,1],
  ['w1','Partidas','Primera victoria','Gana una partida a la máquina.',()=>coach.w,1],
  ['w10','Partidas','Diez victorias','Gana 10 partidas a la máquina.',()=>coach.w,10],
  ['w50','Partidas','Cincuenta victorias','Gana 50 partidas a la máquina.',()=>coach.w,50],
  ['mate','Partidas','Jaque mate','Gana una partida dando jaque mate.',()=>anyG(g=>g.res==='w'&&/mate/i.test(g.why||'')),1],
  ['negras','Partidas','Con las negras','Gana una partida jugando con negras.',()=>anyG(g=>g.res==='w'&&g.pc==='b'),1],
  ['reloj','Partidas','Contra el reloj','Gana una partida con reloj.',()=>anyG(g=>g.res==='w'&&g.tc),1],
  ['sf','Partidas','A por Stockfish','Gana a Stockfish (de 1320 Elo en adelante).',()=>anyG(g=>g.res==='w'&&g.opp>=1320),1],
  ['sf2000','Partidas','Cazador de máquinas','Gana a Stockfish de 2000 Elo o más.',()=>anyG(g=>g.res==='w'&&g.opp>=2000),1],
  ['catador','Partidas','Catador','Termina una partida en modo Catador.',()=>anyG(g=>g.qm),1],
  ['acc90','Partidas','Precisión de maestro','Un 90 % de precisión en una partida analizada de 20 jugadas o más.',()=>games.some(g=>g.an&&g.an.done&&g.moves.length>=40&&g.an.acc[0]>=90)?1:0,1],
  ['limpia','Partidas','Partida limpia','Una partida analizada de 20 jugadas o más sin errores tuyos.',()=>games.some(g=>g.an&&g.an.done&&g.moves.length>=40&&!g.an.cls.some(c=>c.side===g.pc&&(c.c==='error'||c.c==='grave')))?1:0,1],
  ['var1','Partidas','Otras reglas','Gana una partida de una variante: 960, Colina, 3 jaques o Niebla.',()=>Object.values(varRec).reduce((a,x)=>a+((x&&x.w)||0),0),1],
  ['imp','Partidas','De visita','Importa una partida de Lichess, Chess.com o PGN.',()=>games.some(g=>g.src)?1:0,1],
  ['riv1','Rivales','Primer rival','Gana a un rival de la liga.',()=>rivBeatN(),1],
  ['riv5','Rivales','Media liga','Gana a 5 rivales de la liga.',()=>rivBeatN(),5],
  ['rivc','Rivales','Sin ayudas','Gana a un rival sin pistas ni deshacer.',()=>RIV.some(R=>rivRec(R).c>0)?1:0,1],
  ['lig1','Constancia','Sube de división','Queda entre los 3 primeros de la liga de la semana y sube de división.',()=>rpg&&rpg.lg?rpg.lg.ups|0:0,1],
  ['lig2','Constancia','Campeón de la semana','Queda primero en la liga de la semana.',()=>rpg&&rpg.lg?rpg.lg.top|0:0,1],
  ['ses1','Constancia','Sesión completa','Termina una sesión de 10 minutos.',()=>sesRec.n||0,1],
  ['nv10','Constancia','Nivel 10','Llega al nivel 10 del modo aventura.',()=>rpg?rpgLv().lv:0,10],
  ['nv25','Constancia','Nivel 25','Llega al nivel 25 del modo aventura.',()=>rpg?rpgLv().lv:0,25],
  ['jefe1','Aprender','Primera región conquistada','Vence al jefe de una región de la Ruta.',()=>rpg?Object.keys(rpg.jefes).length:0,1],
  ['jefe5','Aprender','Las cinco regiones','Conquista todas las regiones de la Ruta.',()=>rpg?Object.keys(rpg.jefes).length:0,5],
  ['meta1','Elo','Meta cumplida','Alcanza la meta de Elo que te pusiste.',()=>meta&&meta.ok?1:0,1],
  ['trp8','Aprender','Cazatrampas','Domina las ocho trampas de apertura: ponlas y no caigas en ellas.',()=>TRP.filter(t=>(trpP[t.id]||{}).p&&(trpP[t.id]||{}).n).length,8],
  ['maz1','Desafíos','La torre conquistada','Supera los diez pisos de la Mazmorra.',()=>mazRec.wins,1],
  ['gri12','Desafíos','Grimorio completo','Descubre las doce cartas del Grimorio de tácticas.',()=>{const D=griData();return GRI.filter(c=>D[c.id].lv).length},12],
  ['est8','Aprender','Estudios clásicos','Resuelve todos los estudios clásicos.',()=>EST.filter(x=>estP[x.id]).length,8],
  ['sop1','Partidas','Segunda oportunidad','Gana una partida que se te había escapado, desde el momento del error.',()=>Object.keys(sopP).length,1],
  ['casa1','Partidas','Torneo en casa','Termina un torneo en casa con familia o amigos.',()=>casaH.length,1],
  ['ses10','Constancia','Diez sesiones','Termina 10 sesiones de 10 minutos.',()=>sesRec.n||0,10],
  ['estr6','Aprender','Conoces los peones','Juega las seis estructuras de peones.',()=>ESTR.filter(E=>estrB[E.id]).length,6],
  ['val16','Desafíos','Ojo de analista','Consigue 16 de 20 puntos en «Adivina la valoración».',()=>valRec.best||0,16],
  ['cmb20','Desafíos','Ojo clínico','Consigue 20 aciertos en «¿Cuál es mejor?».',()=>cmbRec.best||0,20],
  ['hist1','Desafíos','Historia alternativa','Salva o gana una partida famosa en «Reescribe la historia».',()=>Object.values(histB).filter(r=>r!=='l').length,1],
  ['tour1','Rivales','Primer torneo','Termina un torneo de rivales.',()=>tourH.length,1],
  ['tourw','Rivales','Campeón','Gana un torneo de rivales.',()=>tourH.some(h=>h.place===1)?1:0,1],
  ['riv10','Rivales','Campeón de la liga',`Gana a los ${RIV.length} rivales de la liga.`,()=>rivBeatN(),10],
  ...[1000,1200,1500,1800,2000].map(e=>['elo'+e,'Elo',`Elo ${e}`,`Llega a ${e} de Elo en partidas (después de 5 partidas que cuenten).`,eloOk,e]),
  ['z1','Desafíos','Primer desafío','Resuelve un desafío.',()=>pst.ok,1],
  ['z50','Desafíos','50 desafíos','Resuelve 50 desafíos.',()=>pst.ok,50],
  ['z200','Desafíos','200 desafíos','Resuelve 200 desafíos.',()=>pst.ok,200],
  ['zr5','Desafíos','Racha de 5','Resuelve 5 desafíos seguidos sin fallar.',()=>pst.best,5],
  ['zr15','Desafíos','Racha de 15','Resuelve 15 desafíos seguidos sin fallar.',()=>pst.best,15],
  ['ze1500','Desafíos','Problemas: 1500','Llega a 1500 de Elo de problemas (tras 10 desafíos).',()=>pst.n>=10?pst.r:0,1500],
  ['ze1800','Desafíos','Problemas: 1800','Llega a 1800 de Elo de problemas.',()=>pst.n>=10?pst.r:0,1800],
  ['dia','Desafíos','Desafío del día','Haz el desafío del día.',()=>pst.day?1:0,1],
  ['rush10','Desafíos','Contrarreloj: 10','Resuelve 10 en una contrarreloj.',()=>rushRec.best,10],
  ['rush20','Desafíos','Contrarreloj: 20','Resuelve 20 en una contrarreloj.',()=>rushRec.best,20],
  ['vis1','Desafíos','Visión de juego','Termina una serie de desafíos a ciegas.',()=>visRec.n||0,1],
  ['vis3','Desafíos','A ciegas de verdad','Acierta 8 de 10 en el nivel de 5 jugadas a ciegas.',()=>visRec.l3||0,8],
  ['vb1','Desafíos','Buen ojo','Termina una serie de «Visión del tablero».',()=>VB_M.reduce((a,[k])=>a+((vbRec[k]&&vbRec[k].n)||0),0),1],
  ['amz1','Desafíos','Ojo avizor','Termina una serie de «Caza de amenazas».',()=>amzRec.n||0,1],
  ['amz10','Desafíos','No te pillan','Ve todas las amenazas en las 10 posiciones de una serie de «Caza de amenazas».',()=>amzRec.best||0,10],
  ['vb100','Desafíos','Nada se escapa','Consigue un 100 % en una serie de «Visión del tablero».',()=>VB_M.some(([k])=>vbRec[k]&&vbRec[k].best===100)?1:0,1],
  ['co20','Desafíos','Ojo de lince','Acierta 20 coordenadas en 30 segundos.',()=>coBest(),20],
  ['cob','Desafíos','Desde el otro lado','Acierta 15 coordenadas en 30 segundos viendo el tablero desde las negras.',()=>Math.max(coRec.find_b||0,coRec.name_b||0),15],
  ['les1','Aprender','Primera lección','Completa una lección guiada.',()=>LES.filter(l=>doneLines[l.t]).length,1],
  ['lesall','Aprender','Todas las lecciones',`Completa las ${LES.length} lecciones guiadas.`,()=>LES.filter(l=>doneLines[l.t]).length,LES.length],
  ...LEVELS.filter(l=>l.examen).map(l=>['ex'+l.n,'Aprender',`Región ${l.n}: examen aprobado`,`Aprueba las dos partes del examen de la región ${l.n}: ${l.t}.`,()=>{const e=prog.ex[l.n]||{};return(e.p?1:0)+(e.g?1:0)},2]),
  ['rep1','Aprender','Mi repertorio','Aprende tu primera línea de repertorio.',()=>repN(0),1],
  ['rep10','Aprender','Repertorio sólido','Domina 10 líneas de tu repertorio.',()=>repN(1),10],
  ['err1','Aprender','Error corregido','Domina uno de tus errores en el repaso.',()=>coach.mastered||0,1],
  ['err10','Aprender','Aprender de los errores','Domina 10 de tus errores.',()=>coach.mastered||0,10],
  ['fin1','Finales','Primer final','Completa un final de la escuela.',()=>FIN.filter(finS).length,1],
  ['fin3','Finales','Técnica perfecta','Consigue 3 estrellas en un final.',()=>FIN.some(f=>finS(f)>=3)?1:0,1],
  ['finall','Finales','Escuela terminada',`Completa los ${FIN.length} finales.`,()=>FIN.filter(finS).length,FIN.length],
  ['fin27','Finales','Maestro de finales',`Consigue las ${FIN.length*3} estrellas.`,()=>FIN.reduce((a,f)=>a+finS(f),0),FIN.length*3],
  ['gm1','Maestros','En la piel de un maestro','Termina una partida de «Adivina la jugada».',()=>GM.filter(g=>gmP[g.id]).length,1],
  ['gm80','Maestros','Mente de campeón','Consigue un 80 % o más en «Adivina la jugada».',()=>GM.some(g=>gmP[g.id]&&gmP[g.id].best>=80)?1:0,1],
  ['gmall','Maestros','Historia del ajedrez',`Termina las ${GM.length} partidas de maestros.`,()=>GM.filter(g=>gmP[g.id]).length,GM.length],
  ['d1','Constancia','Buen día','Cumple todos tus objetivos de un día.',()=>racha.best,1],
  ['d3','Constancia','Tres días seguidos','Cumple tus objetivos 3 días seguidos.',()=>racha.best,3],
  ['d7','Constancia','Una semana','Cumple tus objetivos 7 días seguidos.',()=>racha.best,7],
  ['d30','Constancia','Un mes entero','Cumple tus objetivos 30 días seguidos.',()=>racha.best,30]];
let logP=store.get('logros',null),logUI=false,logT=0;
const logCur=L=>{try{return +L[4]()||0}catch(e){return 0}};
function logCheck(force){
  const now=Date.now();if(!force&&now-logT<1500)return;logT=now;
  const first=logP==null;if(first)logP={};const nw=[];
  for(const L of LOGROS)if(!logP[L[0]]&&logCur(L)>=L[5]){logP[L[0]]=today();nw.push(L)}
  if(!nw.length&&!first)return;store.set('logros',logP);
  // la primera vez se apuntan en silencio los que ya tenías
  if(first){if(nw.length)toastQ(`Ya tienes ${nw.length} ${nw.length===1?'logro':'logros'}: míralos en el Entrenador.`);return}
  toastQ(`Logro conseguido: ${nw[0][2]}${nw.length>1?` (y ${nw.length-1} más)`:''}`)}
function logItem(L){
  const d=logP&&logP[L[0]],c=Math.min(logCur(L),L[5]),pc=Math.round(100*c/L[5]),num=L[5]>1&&L[1]!=='Elo'&&!/^ze/.test(L[0]);
  return `<div class="lo-it${d?' on':''}"><span class="lo-ic" aria-hidden="true">${ico(LOG_CAT[L[1]])}</span><span class="lo-tx"><b>${L[2]}</b><small>${L[3]}</small>`+
    (d?`<small class="lo-ok">Conseguido el ${d.split('-').reverse().join('/')}</small>`:`<span class="lo-bar"><i style="width:${pc}%"></i></span><small>${num?`${c} de ${L[5]}`:L[1]==='Elo'||/^ze/.test(L[0])?(c?`Ahora: ${c}`:'Aún sin Elo'):pc?'Casi':'Pendiente'}</small>`)+`</span></div>`}
function logCard(){
  const got=LOGROS.filter(L=>logP&&logP[L[0]]).length;
  let x=`<article class="card"><h2>Logros</h2><p class="sub">Tienes <b>${got}</b> de ${LOGROS.length}.</p>`;
  if(!logUI){
    const cand=LOGROS.filter(L=>!(logP&&logP[L[0]])).map(L=>[L,logCur(L)/L[5]]).sort((a,b)=>b[1]-a[1]),seen=new Set(),next=[];
    for(const[L]of cand)if(!seen.has(L[1])&&next.length<3){seen.add(L[1]);next.push(L)}
    const last=LOGROS.filter(L=>logP&&logP[L[0]]).sort((a,b)=>dnum(logP[b[0]])-dnum(logP[a[0]])).slice(0,2);
    if(last.length)x+=`<p class="lab" style="margin-top:10px">Los últimos</p>`+last.map(logItem).join('');
    if(next.length)x+=`<p class="lab" style="margin-top:10px">Los más cercanos</p>`+next.map(logItem).join('');
    x+=`<button class="btn wide" data-a="logall" style="margin-top:12px">Ver todos los logros</button>`}
  else{for(const c in LOG_CAT){const L=LOGROS.filter(l=>l[1]===c);x+=`<p class="lab" style="margin-top:12px">${ico(LOG_CAT[c],'mut')} ${c} · ${L.filter(l=>logP&&logP[l[0]]).length}/${L.length}</p>`+L.map(logItem).join('')}
    x+=`<button class="btn wide" data-a="logall" style="margin-top:12px">Ver menos</button>`}
  return x+'</article>'}

// ---------- importar partidas (Lichess, Chess.com o PGN) ----------
const GAMES_MAX=40,SRCN={lichess:'Lichess',chesscom:'Chess.com',pgn:'PGN'};
let imp=Object.assign({site:'lichess',user:'',me:'w'},store.get('imp',{})),impUI={open:false,busy:false,msg:'',err:'',text:''};
const saveImp=()=>store.set('imp',{site:imp.site,user:imp.user,me:imp.me});
const gOppL=g=>g.src?escH(g.on||'¿?')+(g.opp?` (${g.opp})`:''):g.riv&&(g.rivN||RIVM[g.riv])?`${escH(g.rivN||RIVM[g.riv].n)} (${g.opp})`:g.opp+' Elo';
const ymd=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const hashStr=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
// una jugada en notación algebraica (inglés o español) -> jugada legal de la posición actual
function sanFind(tok){
  const s=tok.replace(/[+#!?]+$/,'').replace(/e\.p\.$/,'').replace(/^0-0-0$/,'O-O-O').replace(/^0-0$/,'O-O'),L=legal();
  if(s==='O-O'||s==='O-O-O'){const c=L.filter(m=>m.fl===(s==='O-O'?3:4));return c.length===1?c[0]:null}
  const x=s.match(/^([A-Z])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([A-Za-z]))?$/);if(!x)return null;
  const tryMap=map=>{const[,pc,ff,fr,to,pr]=x,P=pc?map[pc]:'p',PR=pr?map[pr.toUpperCase()]:'';if(!P||(pr&&!PR))return null;const t=sqi(to);
    const c=L.filter(m=>m.t===t&&m.p.toLowerCase()===P&&(!ff||'abcdefgh'[m.f&7]===ff)&&(!fr||String(8-(m.f>>3))===fr)&&(m.pr||'').toLowerCase()===PR);
    return c.length===1?c[0]:null};
  return tryMap({K:'k',Q:'q',R:'r',B:'b',N:'n'})||tryMap({R:'k',D:'q',T:'r',A:'b',C:'n'})}
function pgnSplit(txt){
  const out=[];let cur=null,mv=false;
  for(const raw of String(txt||'').replace(/\r/g,'').split('\n')){const l=raw.trim();
    const hm=l.match(/^\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]$/);
    if(hm){if(!cur||mv){cur={h:{},mt:''};out.push(cur);mv=false}cur.h[hm[1]]=hm[2];continue}
    if(!l||l[0]==='%')continue;if(!cur){cur={h:{},mt:''};out.push(cur)}mv=true;cur.mt+=' '+l}
  return out.filter(g=>g.mt.trim())}
function pgnToks(mt){
  let s=mt.replace(/\{[^}]*\}/g,' '),p;do{p=s;s=s.replace(/\([^()]*\)/g,' ')}while(s!==p);
  s=s.replace(/;[^{}]*$/,' ').replace(/\$\d+/g,' ').replace(/\d+\.(\.\.)?/g,' ');
  return s.split(/\s+/).filter(t=>t&&!/^(1-0|0-1|1\/2-1\/2|½-½|\*)$/.test(t))}
function pgnObj(P,src,user,meDef){
  const h=P.h,W=h.White||'Blancas',Bk=h.Black||'Negras',u=(user||'').toLowerCase();
  const me=u&&W.toLowerCase()===u?'w':u&&Bk.toLowerCase()===u?'b':meDef||null;if(!me)return null;
  if(h.Variant&&!/^(standard|from position)$/i.test(h.Variant))return null;
  if(!['1-0','0-1','1/2-1/2'].includes(h.Result))return null;
  const ds=(h.UTCDate||h.Date||'').match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/),tm=(h.UTCTime||'').match(/(\d+):(\d+):(\d+)/);
  const tcm=(h.TimeControl||'').match(/^(\d+)(?:\+(\d+))?$/);
  return{src,white:W,black:Bk,welo:+h.WhiteElo||null,belo:+h.BlackElo||null,result:h.Result,date:ds?`${+ds[1]}-${+ds[2]}-${+ds[3]}`:today(),
    tc:tcm?`${+tcm[1]/60}+${+(tcm[2]||0)}`:null,start:h.FEN||null,toks:pgnToks(P.mt),me,
    t:ds?Date.UTC(+ds[1],+ds[2]-1,+ds[3],tm?+tm[1]:12,tm?+tm[2]:0,tm?+tm[3]:0):Date.now()}}
async function impLichess(user,max=10){
  let r;try{r=await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(user)}?max=${max}&moves=true&tags=true&clocks=false&evals=false&opening=false`,{headers:{Accept:'application/x-ndjson'}})}catch(e){throw 'net'}
  if(r.status===404)throw `No encuentro a «${escH(user)}» en Lichess.`;if(r.status===429)throw 'Lichess pide esperar un minuto antes de volver a pedir partidas.';if(!r.ok)throw `Lichess ha respondido con un error (${r.status}).`;
  const out=[],nm=p=>p&&p.user?p.user.name:p&&p.aiLevel?'Stockfish nivel '+p.aiLevel:'Anónimo',u=user.toLowerCase();
  for(const line of (await r.text()).split('\n')){if(!line.trim())continue;let j;try{j=JSON.parse(line)}catch(e){continue}
    if(!['standard','fromPosition'].includes(j.variant)||!j.moves||['created','started','aborted','noStart','unknownFinish'].includes(j.status))continue;
    const W=nm(j.players.white),Bk=nm(j.players.black),me=W.toLowerCase()===u?'w':Bk.toLowerCase()===u?'b':null;if(!me)continue;
    out.push({t:j.createdAt,src:'lichess',ext:'li:'+j.id,url:'https://lichess.org/'+j.id,start:j.initialFen||null,toks:j.moves.split(' '),white:W,black:Bk,
      welo:j.players.white.rating||null,belo:j.players.black.rating||null,result:j.winner==='white'?'1-0':j.winner==='black'?'0-1':'1/2-1/2',
      date:ymd(new Date(j.createdAt)),tc:j.clock?`${j.clock.initial/60}+${j.clock.increment}`:null,me})}
  return out}
async function impChesscom(user,max=10){
  const get=async url=>{let r;try{r=await fetch(url)}catch(e){throw 'net'}return r};
  const r=await get(`https://api.chess.com/pub/player/${encodeURIComponent(user.toLowerCase())}/games/archives`);
  if(r.status===404)throw `No encuentro a «${escH(user)}» en Chess.com.`;if(r.status===429)throw 'Chess.com pide esperar un poco antes de volver a pedir partidas.';if(!r.ok)throw `Chess.com ha respondido con un error (${r.status}).`;
  const A=(await r.json()).archives||[],out=[];
  // de una en una (Chess.com bloquea las peticiones en paralelo), empezando por el mes más reciente
  for(let i=A.length-1;i>=0&&i>=A.length-(max>10?6:3)&&out.length<max;i--){
    const rr=await get(A[i]);if(!rr.ok)break;const gs=((await rr.json()).games||[]).filter(g=>g.rules==='chess'&&g.pgn);
    for(let k=gs.length-1;k>=0&&out.length<max;k--){const g=gs[k],P=pgnSplit(g.pgn)[0],o=P&&pgnObj(P,'chesscom',user);if(!o)continue;
      if(g.end_time)o.t=g.end_time*1000;o.ext='cc:'+g.url;o.url=g.url;out.push(o)}}
  return out}
function impGame(o){return withSaved(()=>{try{setPos(o.start||START_FEN)}catch(e){return null}const mv=[];
  for(const t of o.toks){const m=sanFind(t);if(!m)return null;mv.push(uci(m));make(m)}return mv})}
function impRecord(o,mv){const me=o.me,res=o.result==='1-0'?(me==='w'?'w':'l'):o.result==='0-1'?(me==='w'?'l':'w'):'d';
  return{id:o.t,date:o.date,pc:me,opp:(me==='w'?o.belo:o.welo)||null,on:me==='w'?o.black:o.white,names:[o.white,o.black],src:o.src,ext:o.ext,url:o.url||null,
    start:o.start&&o.start.split(' ')[0]!==START_FEN.split(' ')[0]?o.start:null,moves:mv,res,aids:false,exam:0,tc:o.tc,rated:false}}
function impAdd(recs){
  let nw=0,dup=0;const added=[];
  for(const g of recs){if(games.some(x=>x.ext===g.ext)){dup++;continue}while(games.some(x=>x.id===g.id))g.id++;games.push(g);added.push(g);nw++}
  games.sort((a,b)=>b.id-a.id);games=games.slice(0,GAMES_MAX);saveGames();
  return{nw,dup,kept:added.filter(g=>games.includes(g)).length}}
async function impRun(){
  if(impUI.busy)return;impUI.err='';impUI.msg='';let list=[];
  const site=imp.site,u=imp.user.trim();
  if(site==='pgn'){const P=pgnSplit(impUI.text);if(!P.length){impUI.err='Pega el PGN de una o más partidas.';render();return}
    P.forEach((p,i)=>{const o=pgnObj(p,'pgn',u,imp.me);if(o){o.t+=i;o.ext='pgn:'+hashStr(o.white+'|'+o.black+'|'+o.date+'|'+o.toks.join(' '));list.push(o)}});
    if(!list.length){impUI.err='No he podido leer ninguna partida terminada en ese PGN.';render();return}}
  else{if(!/^[\w-]{2,30}$/.test(u)){impUI.err='Escribe tu nombre de usuario de '+SRCN[site]+'.';render();return}
    saveImp();impUI.busy=true;render();
    try{list=site==='lichess'?await impLichess(u):await impChesscom(u)}
    catch(e){impUI.busy=false;impUI.err=e==='net'||typeof e!=='string'?`No se ha podido conectar con ${SRCN[site]}. `+(onPages?'Comprueba tu conexión e inténtalo de nuevo.':'Esta versión no tiene acceso a internet: abre Ajedraco en su web (isaugar.github.io/CheesMaster) o pega aquí el PGN de tus partidas.'):e;render();return}
    impUI.busy=false;if(!list.length){impUI.err=`No he encontrado partidas terminadas de «${escH(u)}» en ${SRCN[site]}.`;render();return}}
  const recs=[];let bad=0;for(const o of list){const mv=impGame(o);if(!mv||mv.length<2){bad++;continue}recs.push(impRecord(o,mv))}
  const r=impAdd(recs);
  impUI.msg=r.nw?`${r.nw===1?'Importada 1 partida':'Importadas '+r.nw+' partidas'}${r.dup?` (${r.dup} ya las tenías)`:''}${r.kept<r.nw?`; solo caben ${GAMES_MAX} partidas, así que se han quedado fuera las más antiguas`:''}. Toca una para que Stockfish la analice.`:r.dup?'Ya tenías todas esas partidas.':'';
  if(bad)impUI.err=`${bad===1?'Una partida no se ha podido leer':bad+' partidas no se han podido leer'} (variante rara o jugadas que no entiendo).`;
  if(r.nw&&site==='pgn')impUI.text='';render()}
function impCard(){
  if(!impUI.open)return `<button class="btn wide" data-a="impopen" style="margin-bottom:12px">Importar partidas de Lichess, Chess.com o PGN</button>`;
  const s=imp.site;
  let x=`<div class="impbox"><p class="lab">Importar partidas</p><div class="seg" id="segImp">${[['lichess','Lichess'],['chesscom','Chess.com'],['pgn','Pegar PGN']].map(([k,t])=>`<button data-a="impsite" data-v="${k}" class="${s===k?'on':''}">${t}</button>`).join('')}</div>`;
  if(s!=='pgn')x+=`<label class="lab" for="impUser">Tu usuario en ${SRCN[s]}</label><input id="impUser" value="${escH(imp.user)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="por ejemplo, ${s==='lichess'?'DrNykterstein':'hikaru'}"><div class="lact"><button class="btn pri" data-a="impgo"${impUI.busy?' disabled':''}>${impUI.busy?'Buscando partidas…':'Traer las 10 últimas'}</button><button class="btn" data-a="impclose">Cerrar</button></div>`;
  else x+=`<textarea id="impText" rows="5" spellcheck="false" placeholder="Pega aquí una o varias partidas en PGN">${escH(impUI.text)}</textarea><p class="lab">Tú jugabas con</p><div class="seg" id="segImpMe"><button data-a="impme" data-v="w" class="${imp.me==='w'?'on':''}">Blancas</button><button data-a="impme" data-v="b" class="${imp.me==='b'?'on':''}">Negras</button></div><div class="lact"><button class="btn pri" data-a="impgo">Importar</button><button class="btn" data-a="impclose">Cerrar</button></div>${imp.user?`<p class="note">Si en el PGN sale «${escH(imp.user)}», tu color se detecta solo.</p>`:''}`;
  if(impUI.err)x+=`<p class="warn">${impUI.err}</p>`;
  if(impUI.msg)x+=`<p class="ln okt">${impUI.msg}</p>`;
  x+=`<p class="note">Se guardan en este navegador junto a tus partidas (como mucho ${GAMES_MAX}) y no cuentan para tu Elo. Al abrir una, Stockfish la analiza: tus errores pasan al repaso y a tus puntos débiles.</p></div>`;
  return x}

// ---------- explorador de tus aperturas: tus partidas como un árbol, con tus resultados en cada jugada ----------
let expG=store.get('expG',[]);if(!Array.isArray(expG))expG=[];
let expUI={site:store.get('expSite',imp&&imp.site&&imp.site!=='pgn'?imp.site:'lichess'),user:'',busy:false,err:'',msg:''};
const EXP_PLY=30,EXP_MAX=400;
// partidas que cuentan: las tuyas (de aquí e importadas, empezando desde el principio) y las añadidas solo para el explorador
function expGames(col){const seen=new Set(),out=[];
  for(const g of games){if(g.start||g.odds||!g.moves||g.moves.length<2||(col&&g.pc!==col))continue;if(g.ext)seen.add(g.ext);out.push({me:g.pc,r:g.res,u:g.moves.slice(0,EXP_PLY),src:g.src?'imp':'here'})}
  for(const e of expG){if(!e||!e.u||(col&&e.me!==col)||seen.has(e.x))continue;out.push({me:e.me,r:e.r,u:e.u.split(' '),src:'add'})}
  return out}
let expIdx=null,expIdxK='';
function expIndex(col){const k=col+':'+games.length+':'+(games[0]?games[0].id:0)+':'+expG.length;if(expIdx&&expIdxK===k)return expIdx;
  const N=new Map(),E=new Map(),G=expGames(col);
  withSaved(()=>{for(const g of G){setPos(START_FEN);for(let i=0;i<=g.u.length;i++){const k=key(),s=N.get(k)||{w:0,d:0,l:0};s[g.r]++;N.set(k,s);
      if(i===g.u.length)break;const u=g.u[i],m=uciMove(u);if(!m)break;const e=E.get(k)||{};const x=e[u]||(e[u]={w:0,d:0,l:0});x[g.r]++;E.set(k,e);make(m)}}});
  expIdx={N,E,n:G.length,here:G.filter(g=>g.src==='here').length,imp:G.filter(g=>g.src==='imp').length,add:G.filter(g=>g.src==='add').length};expIdxK=k;return expIdx}
const expSc=s=>{const n=s.w+s.d+s.l;return n?Math.round(100*(s.w+s.d/2)/n):0},expN=s=>s.w+s.d+s.l;
function startExp(col){cancel();clk=null;tab='coach';coachTo('partidas');setHash('aperturas');const c=col||(store.get('expCol','w')==='b'?'b':'w');act={type:'exp',col:c,line:[],sf:null};pc=c;expLoad()}
function expLoad(){loadStart();for(const u of act.line){const m=uciMove(u);if(!m)break;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}act.line=moves.map(uci);sel=-1;hint=null;act.sf=null;render()}
function expMove(m){act.line=moves.map(uci).concat(uci(m));expLoad()}
function expAsk(){// lo que propone Stockfish en esta posición (a petición: no gasta batería si no lo pides)
  const me=act,k=key();act.sf={wait:1};render();
  think(sfState==='ready'?{sf:true,elo:0,ms:1200,mpv:1}:{d:40,ms:1200,noise:0},r=>{if(act!==me||key()!==k)return;const m=r&&findMove(r);act.sf=m?{san:san(m,legal()),s:T==='w'?r.s:-r.s,m}:{none:1};render()})}
async function expFetch(){
  if(expUI.busy)return;const u=expUI.user.trim(),site=expUI.site;expUI.err='';expUI.msg='';
  if(!/^[\w-]{2,30}$/.test(u)){expUI.err=`Escribe tu usuario de ${SRCN[site]}.`;render();return}
  expUI.busy=true;render();let list;
  try{list=site==='lichess'?await impLichess(u,100):await impChesscom(u,100)}
  catch(e){expUI.busy=false;expUI.err=e==='net'||typeof e!=='string'?`No se ha podido conectar con ${SRCN[site]}. `+(onPages?'Comprueba tu conexión.':'Esta versión no tiene acceso a internet: abre Ajedraco en su web.'):e;render();return}
  let nw=0;const have=new Set(expG.map(e=>e.x).concat(games.map(g=>g.ext).filter(Boolean)));
  for(const o of list){if(o.start&&o.start.split(' ')[0]!==START_FEN.split(' ')[0])continue;if(have.has(o.ext))continue;const mv=impGame(o);if(!mv||mv.length<2)continue;
    const r=o.result==='1-0'?(o.me==='w'?'w':'l'):o.result==='0-1'?(o.me==='w'?'l':'w'):'d';expG.unshift({x:o.ext,me:o.me,r,u:mv.slice(0,EXP_PLY).join(' ')});have.add(o.ext);nw++}
  expG=expG.slice(0,EXP_MAX);store.set('expG',expG);store.set('expSite',site);expUI.busy=false;expIdx=null;
  expUI.msg=nw?`Añadidas ${nw} partidas de ${SRCN[site]}.`:'No había partidas nuevas.';render()}
function expPanel(){
  const col=act.col,I=expIndex(col),k=key(),S=I.N.get(k)||{w:0,d:0,l:0},n=expN(S),E=I.E.get(k)||{},mine=T===col;
  const rows=Object.entries(E).map(([u,s])=>{const m=uciMove(u);return{u,s,n:expN(s),sc:expSc(s),san:m?san(m,legal()):u}}).sort((a,b)=>b.n-a.n||b.sc-a.sc);
  const opn=moves.length?openingOf(moves.map(uci)):null;
  let x=`<button class="back" data-a="expx">← Volver al entrenador</button><h2>Explorador de tus aperturas</h2>
    <div class="seg" id="segExp">${[['w','Con blancas'],['b','Con negras']].map(([c,t])=>`<button data-a="expcol" data-v="${c}" class="${col===c?'on':''}">${t}</button>`).join('')}</div>
    <p class="sub" style="margin-top:8px">${I.n?`Con ${pl2(I.n,'partida tuya','partidas tuyas')} con ${col==='w'?'blancas':'negras'}${I.add?` (${I.add} añadidas para el explorador)`:''}.`:`Aún no tienes partidas con ${col==='w'?'blancas':'negras'}.`}</p>`;
  // la línea, tocable para volver atrás
  if(moves.length)x+=`<div class="anamv">${moves.map((m,i)=>`${i%2===0?`<span class="anan">${i/2+1}.</span>`:''}<button class="anam${i===moves.length-1?' on':''}" data-a="expto" data-i="${i+1}">${m.san}</button>`).join('')}<button class="anam" data-a="expto" data-i="0" aria-label="Al principio">⟲</button></div>`;
  if(opn)x+=`<p class="lg" style="margin-top:4px">${opn}</p>`;
  if(n)x+=`<p class="ln" style="margin-bottom:4px">${moves.length?'Has llegado aquí en':'Tienes'} <b>${pl2(n,'partida','partidas')}</b>: <b>+${S.w} =${S.d} −${S.l}</b> · ${expSc(S)} %</p>${stSeg(S.w,S.d,S.l,'Tus resultados')}`;
  else x+=`<p class="ln">${moves.length?'No tienes partidas con esta posición.':''}</p>`;
  if(rows.length){x+=`<p class="lab">${mine?'Tus jugadas aquí':'Lo que te juegan aquí'}</p><div class="exrows">`+rows.map(r=>`<button class="exrow" data-a="expmv" data-u="${r.u}"><b>${r.san}</b><span class="exn">${r.n}</span>${stSeg(r.s.w,r.s.d,r.s.l,r.san)}<span class="exs${r.sc>=60?' up':r.sc<40?' down':''}">${r.sc} %</span></button>`).join('')+'</div>'}
  // consejo
  const tips=[];
  if(mine&&rows.length){const top=rows[0],better=rows.filter(r=>r.n>=2&&r.u!==top.u&&r.sc>=top.sc+15)[0];
    if(top.n>=3&&top.sc<45)tips.push(`Aquí sueles jugar <b>${top.san}</b> y puntúas solo un ${top.sc} %.`+(better?` Con <b>${better.san}</b> te va mejor (${better.sc} % en ${better.n} partidas).`:''));
    else if(better)tips.push(`Con <b>${better.san}</b> puntúas más que con tu jugada habitual (${better.sc} % frente a ${top.sc} %).`)}
  if(!mine&&rows.length){const bad=rows.filter(r=>r.n>=2&&r.sc<40).sort((a,b)=>a.sc-b.sc)[0];if(bad)tips.push(`Cuando te juegan <b>${bad.san}</b> puntúas un ${bad.sc} % (${bad.n} partidas): es una línea que te conviene preparar.`)}
  if(mine){const R=repMap(col),rn=R&&R.get(k);if(rn&&rn.my)tips.push(`Tu repertorio dice <b>${rn.mySan}</b>.`)}
  if(tips.length)x+=`<div class="extip">${tips.map(t=>`<p>${t}</p>`).join('')}</div>`;
  if(!over)x+=`<div class="cardrow" style="margin-top:8px">${act.sf&&act.sf.wait?'<span class="sub">Stockfish está mirando…</span>':act.sf&&act.sf.san?`<span class="ln">Stockfish propone <b>${act.sf.san}</b> <span class="sub">(${fmtEval(col==='w'?act.sf.s:-act.sf.s)} para ti)</span></span>`:`<button class="chip" data-a="expsf">¿Qué propone Stockfish?</button>`}</div>`;
  x+=`<p class="note">Toca una jugada para seguir por ella, o mueve en el tablero para ver cualquier posición.</p>`;
  // más partidas
  x+=`<details class="tech"${expUI.open?' open':''}><summary data-a="expmore">Añadir más partidas tuyas</summary><p class="sub">Trae tus últimas 100 partidas de Lichess o Chess.com. Solo se guarda el principio de cada una, para el explorador.</p>
    <div class="seg">${[['lichess','Lichess'],['chesscom','Chess.com']].map(([s,t])=>`<button data-a="expsite" data-v="${s}" class="${expUI.site===s?'on':''}">${t}</button>`).join('')}</div>
    <input id="expUser" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Tu usuario de ${SRCN[expUI.site]}"><div class="lact"><button class="btn" data-a="expgo"${expUI.busy?' disabled':''}>${expUI.busy?'Buscando partidas…':'Traer partidas'}</button>${expG.length?`<button class="btn" data-a="expclr">Quitar las ${expG.length} partidas añadidas</button>`:''}</div>
    ${expUI.err?`<p class="warn">${expUI.err}</p>`:''}${expUI.msg?`<p class="ln okt">${escH(expUI.msg)}</p>`:''}</details>`;
  return x}
// resumen en el entrenador: dónde ganas y dónde pierdes, por apertura
function expCard(){
  const G=expGames(null);if(G.length<3)return '';
  const by={};for(const g of G){const o=openingOf(g.u.slice(0,10));if(!o)continue;const k=g.me+'|'+o,s=by[k]||(by[k]={w:0,d:0,l:0,me:g.me,o});s[g.r]++}
  const L=Object.values(by).filter(s=>expN(s)>=2),worst=L.slice().sort((a,b)=>expSc(a)-expSc(b)||expN(b)-expN(a))[0],best=L.slice().sort((a,b)=>expSc(b)-expSc(a)||expN(b)-expN(a))[0];
  const ln=s=>`${s.o} con ${s.me==='w'?'blancas':'negras'} <span class="sub">(${expSc(s)} % en ${expN(s)} partidas)</span>`;
  return `<article class="card"><h2>Explorador de tus aperturas</h2><p class="sub">Tus ${G.length} partidas como un árbol: en cada jugada ves cuántas veces la has jugado y cómo te ha ido.</p>
    ${worst&&expSc(worst)<50?`<p class="ln">Donde más pierdes: <b>${ln(worst)}</b></p>`:''}${best&&best!==worst&&expSc(best)>=50?`<p class="ln">Donde mejor te va: <b>${ln(best)}</b></p>`:''}
    <div class="lact">${btn('expw','Con blancas',1)}${btn('expb','Con negras')}</div></article>`}
// ---------- tu perfil de jugador: seis habilidades de 0 a 100, sacadas de lo que haces en la app ----------
const PERF_K=[['tac','Táctica'],['calc','Cálculo'],['vis','Visión'],['juic','Juicio'],['aper','Aperturas'],['fin','Finales']];
let perfH=store.get('perfH',[]);if(!Array.isArray(perfH))perfH=[];
function perfData(){const cl=x=>x==null||isNaN(x)?null:Math.max(0,Math.min(100,Math.round(x)));
  const avg=L=>{const v=L.filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
  const vl=VIS_LV.filter(l=>visRec['l'+l.n]!=null);
  const ch=repChosen(),lines=ch.flatMap(r=>r.lines.map((_,i)=>lineSt(r,i)));
  const fs=Object.keys(finP).length?FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0):null;
  const v={tac:pst.n>=5?cl((pst.r-600)/16):null,
    calc:vl.length||rushRec.best?cl(Math.max(VIS_LV.reduce((a,l)=>a+(visRec['l'+l.n]||0)*(l.n===3?4:3),0),(rushRec.best||0)*4)):null,
    vis:cl(avg([...VB_M.map(([k])=>vbRec[k]&&vbRec[k].n?vbRec[k].best:null),antRec.n?antRec.best:null,cmbRec.n?Math.min(100,(cmbRec.best||0)*5):null])),
    juic:valRec.n?cl((valRec.best||0)*5):null,
    aper:lines.length&&lines.some(Boolean)?cl(100*lines.reduce((a,s)=>a+(s?Math.min(s.box||0,SRI.length+1):0),0)/(lines.length*(SRI.length+1))):null,
    fin:fs!=null?cl(100*fs/(FIN.length*3)):null};
  const an=games.filter(g=>g.an&&g.an.done&&g.an.acc&&g.an.acc[0]!=null).slice(0,10);
  return{v,acc:an.length?Math.round(avg(an.map(g=>g.an.acc[0]))):null,accN:an.length}}
// una foto por semana para ver cómo cambias
function perfSnap(v){const t=today(),last=perfH[perfH.length-1];if(last&&dnum(t)-dnum(last.d)<7){if(last.d===t){last.v=v;store.set('perfH',perfH)}return}
  perfH=perfH.concat([{d:t,v}]).slice(-26);store.set('perfH',perfH)}
function perfPrev(){const t=dnum(today());for(let i=perfH.length-1;i>=0;i--)if(t-dnum(perfH[i].d)>=7)return perfH[i];return null}
function perfRadar(v,pv){const W=300,H=250,cx=150,cy=128,R=88,n=PERF_K.length,ang=i=>-Math.PI/2+i*2*Math.PI/n;
  const pt=(i,x)=>[cx+Math.cos(ang(i))*R*x/100,cy+Math.sin(ang(i))*R*x/100],poly=f=>PERF_K.map(([k],i)=>pt(i,f(k)).map(z=>z.toFixed(1)).join(',')).join(' ');
  let g='';for(const r of[25,50,75,100])g+=`<polygon points="${PERF_K.map((_,i)=>pt(i,r).map(z=>z.toFixed(1)).join(',')).join(' ')}" class="pfg"/>`;
  PERF_K.forEach((_,i)=>{const[x,y]=pt(i,100);g+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="pfg"/>`});
  if(pv)g+=`<polygon points="${poly(k=>pv[k]||0)}" class="pfp"/>`;
  g+=`<polygon points="${poly(k=>v[k]||0)}" class="pfn"/>`;
  PERF_K.forEach(([k,t],i)=>{const[x,y]=pt(i,v[k]||0);if(v[k]!=null)g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="pfd"><title>${t}: ${v[k]}</title></circle>`;
    const[lx,ly]=pt(i,122),a=Math.abs(lx-cx)<8?'middle':lx<cx?'end':'start';g+=`<text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" text-anchor="${a}" class="pft${v[k]==null?' off':''}">${t}</text>`});
  return `<svg class="pfr" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de tu perfil: ${PERF_K.map(([k,t])=>`${t} ${v[k]==null?'sin datos':v[k]}`).join(', ')}">${g}</svg>`}
const PERF_GO={tac:['reto','Desafíos'],calc:['vis','A ciegas'],vis:['vb','Visión'],juic:['val','Valoración'],aper:['perfrep','Repertorio'],fin:['perffin','Finales']};
const PERF_TIP={tac:'tu Elo de desafíos',calc:'a ciegas y contrarreloj',vis:'visión del tablero, Anticipa y ¿Cuál es mejor?',juic:'Adivina la valoración',aper:'las líneas de tu repertorio que dominas',fin:'las estrellas de la escuela de finales'};
function perfCard(){const D=perfData(),v=D.v,have=PERF_K.filter(([k])=>v[k]!=null);
  if(have.length<2&&D.acc==null)return `<article class="card"><h2>Tu perfil de jugador</h2><p class="sub">Haz unos cuantos desafíos y algún entrenamiento (a ciegas, visión del tablero, finales…) y aquí verás tus seis habilidades en un gráfico, con cómo cambian cada semana.</p></article>`;
  perfSnap(v);const P=perfPrev(),pv=P&&P.v;
  const rows=PERF_K.map(([k,t])=>{const x=v[k],d=pv&&x!=null&&pv[k]!=null?x-pv[k]:null;
    return `<div class="pfrow"><span class="pfn2">${t}</span><span class="pfbar" aria-hidden="true"><i style="width:${x||0}%"></i></span><b>${x==null?'—':x}</b><span class="pfd2${d>0?' up':d<0?' down':''}">${d?(d>0?'+':'−')+Math.abs(d):''}</span></div>`}).join('');
  const best=have.slice().sort((a,b)=>v[b[0]]-v[a[0]])[0],worst=have.slice().sort((a,b)=>v[a[0]]-v[b[0]])[0],none=PERF_K.filter(([k])=>v[k]==null);
  return `<article class="card"><h2>Tu perfil de jugador</h2><p class="sub">Seis habilidades de 0 a 100, sacadas de lo que haces en Ajedraco.${pv?` En gris, cómo estabas el ${P.d.split('-').reverse().slice(0,2).join('/')}.`:' Cada semana se guarda una foto para que veas cómo cambias.'}</p>
    ${perfRadar(v,pv)}<div class="pfl">${rows}</div>
    ${best&&worst&&best!==worst?`<p class="ln">Tu punto fuerte: <b>${best[1].toLowerCase()}</b>. Lo que más te conviene entrenar: <b>${worst[1].toLowerCase()}</b>.</p><div class="lact"><button class="btn pri" data-a="perfgo" data-k="${worst[0]}">Entrenar ${worst[1].toLowerCase()}</button></div>`:''}
    ${none.length?`<p class="note">Sin datos todavía: ${none.map(([k,t])=>`${t.toLowerCase()} (sale de ${PERF_TIP[k]})`).join('; ')}.</p>`:''}
    ${D.acc!=null?`<p class="ln">Precisión media en tus últimas ${pl2(D.accN,'partida analizada','partidas analizadas')}: <b>${D.acc} %</b>.</p>`:''}</article>`}
// ---------- sesión de 10 minutos: tres pasos cortos elegidos según lo que más necesitas ----------
const SES_N={cmb:'¿Cuál es mejor?',deck:'Tus errores',puz:'Desafíos',vis:'A ciegas',vb:'Visión del tablero',val:'Adivina la valoración',rep:'Tu repertorio',fin:'Un final'};
let ses=null,sesTick=0,sesRec=store.get('sesRec',{n:0,last:''});if(!sesRec||typeof sesRec!=='object')sesRec={n:0,last:''};
function sesPlan(){const S=[{k:'cmb',min:2,why:'para calentar la vista'}],W=weak(),D=perfData().v;
  if(coach.deck.some(srDue))S.push({k:'deck',min:4,why:'los errores de tus partidas que toca repasar'});
  else{const th=W.list.length&&WTH[W.list[0][0]]?WTH[W.list[0][0]].reto:null;S.push({k:'puz',min:4,th,why:th?'del tema en el que más fallas en tus partidas':'para mantener la táctica'})}
  const MAP={tac:'puz',calc:'vis',vis:'vb',juic:'val',aper:'rep',fin:'fin'},ks=PERF_K.map(([k])=>k);
  const order=ks.filter(k=>D[k]!=null).sort((a,b)=>D[a]-D[b]).concat(ks.filter(k=>D[k]==null));
  for(const k of order){const m=MAP[k];if(S.some(x=>x.k===m))continue;if(m==='rep'&&!(repChosen().length&&repToday().length))continue;
    S.push({k:m,min:4,why:D[k]!=null?`tu habilidad más floja ahora mismo (${PERF_K.find(x=>x[0]===k)[1].toLowerCase()}, ${D[k]})`:`aún no tienes datos de ${PERF_K.find(x=>x[0]===k)[1].toLowerCase()}`});break}
  return S}
const sesBase=()=>({pst:pst.n,ok:pst.ok,cmb:cmbRec.n||0,vb:VB_M.reduce((a,[k])=>a+((vbRec[k]&&vbRec[k].n)||0),0),val:valRec.n||0,vis:visRec.n||0,due:coach.deck.filter(srDue).length,
  fin:FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0),rep:Object.values(repProg).reduce((a,v)=>a+((v&&v.n)||0),0)});
function sesStart(){ses={steps:sesPlan(),i:0,t0:0,b0:sesBase(),b:null,done:false,start:Date.now()};sesGo();clearInterval(sesTick);sesTick=setInterval(sesUpd,1000)}
function sesGo(){const st=ses.steps[ses.i];ses.t0=Date.now();ses.b=sesBase();st.hit=false;const k=st.k;
  if(k==='cmb'){cmbIntro();cmbStart()}
  else if(k==='deck')startDeck();
  else if(k==='puz'){if(st.th){retoTh=st.th;store.set('retoTh',retoTh)}loadStart();startReto()}
  else if(k==='vis'){visIntro();visStart()}
  else if(k==='vb'){vbIntro();vbStart()}
  else if(k==='val'){valIntro();valStart()}
  else if(k==='rep')startRepTrain(repToday());
  else if(k==='fin'){const f=FIN.find(f=>((finP[f.id]||{}).s||0)<3)||FIN[0];startFin(f.id)}
  window.scrollTo({top:0,behavior:'smooth'});render()}
// ¿ha cumplido ya el paso su objetivo?
function sesHit(st,b){const n=sesBase();return st.k==='cmb'?n.cmb>b.cmb:st.k==='deck'?n.due===0||n.pst-b.pst>=4:st.k==='puz'?n.pst-b.pst>=5:st.k==='vis'?n.vis>b.vis:st.k==='vb'?n.vb>b.vb:st.k==='val'?n.val>b.val:st.k==='fin'?n.fin>b.fin:st.k==='rep'?n.rep-b.rep>=3:false}
const sesLeft=()=>ses.steps[ses.i].min*60000-(Date.now()-ses.t0);
function sesUpd(){if(!ses){clearInterval(sesTick);return}if(ses.done)return;const st=ses.steps[ses.i];
  if(!st.hit&&sesHit(st,ses.b)){st.hit=true;renderSes()}const el=$('sesTime');if(el){const l=sesLeft();el.textContent=l>0?fmtClk(l):'¡tiempo!';if(l<=0&&!st.up){st.up=true;renderSes()}}}
function sesNext(){if(!ses)return;if(ses.i+1<ses.steps.length){ses.i++;sesGo();return}
  ses.done=true;const a=ses.b0,n=sesBase();ses.sum={min:Math.max(1,Math.round((Date.now()-ses.start)/60000)),puz:n.ok-a.ok,steps:ses.steps.length};
  const t=today();sesRec={n:(sesRec.n||0)+1,last:t,days:Object.assign({},sesRec.days||{},{[t]:1})};store.set('sesRec',sesRec);clearInterval(sesTick);renderSes()}
function sesEnd(){ses=null;clearInterval(sesTick);renderSes()}
function renderSes(){const el=$('sesBar');if(!el)return;if(!ses){el.hidden=true;el.innerHTML='';return}el.hidden=false;
  if(ses.done){el.innerHTML=`<div class="sesin"><b>¡Sesión completada!</b><span>${ses.sum.min} min · ${pl2(ses.steps.length,'paso','pasos')}${ses.sum.puz>0?` · ${pl2(ses.sum.puz,'desafío resuelto','desafíos resueltos')}`:''}</span><button class="chip" data-a="sesx">Cerrar</button></div>`;return}
  const st=ses.steps[ses.i],l=sesLeft();
  el.innerHTML=`<div class="sesin"><span class="sesdots" aria-hidden="true">${ses.steps.map((_,i)=>`<i class="${i<ses.i?'done':i===ses.i?'cur':''}"></i>`).join('')}</span>
    <span class="sest"><b>${ses.i+1}/${ses.steps.length} · ${SES_N[st.k]}</b><small>${st.hit?'¡Hecho!':st.why}</small></span><b class="sestime" id="sesTime">${l>0?fmtClk(l):'¡tiempo!'}</b>
    <button class="btn${st.hit||l<=0?' pri':''}" data-a="sesnext">${ses.i+1<ses.steps.length?'Siguiente':'Terminar'}</button><button class="sesx" data-a="sesx" aria-label="Dejar la sesión">✕</button></div>`}
function sesCard(){const S=sesPlan();
  return `<article class="card"><h2>Sesión de 10 minutos</h2><p class="sub">Tres pasos cortos según lo que más necesitas hoy: ${S.map(s=>`<b>${SES_N[s.k].toLowerCase()}</b>`).join(', ').replace(/, ([^,]*)$/,' y $1')}. Una barra arriba te lleva el tiempo y te dice cuándo pasar al siguiente.</p>
    <div class="lact">${btn('ses',ses&&!ses.done?'Seguir con la sesión':'Empezar la sesión',1)}</div>${sesRec.n?`<p class="note">Sesiones hechas: ${sesRec.n}${sesRec.last===today()?' (hoy ya has hecho una)':''}.</p>`:''}</article>`}
// ---------- tu resumen del ajedrez: diapositivas al estilo «Wrapped» con tus datos ----------
let wrapS=null,wrapI=0,wrapT=0;
const WRAP_BG=['#3b2f7a','#0f5c4d','#7a2f3b','#1f4e79','#6d4c41','#2e7d32','#8e3b5f','#00606b','#5b3f8c','#9a4f12','#263238','#4a3b8f','#1b5e20'];
const fmtD=d=>{const p=String(d||'').split('-');if(p.length<3)return d||'';const M=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];return `${+p[2]} de ${M[+p[1]-1]} de ${p[0]}`};
const wrapOpp=g=>g.rivN?escH(g.rivN):'la máquina';
function wrapData(){
  const G=games.filter(g=>g.moves&&g.moves.length),tot=coach.w+coach.d+coach.l,S=[],PN={p:['El peón','peón'],n:['El caballo','caballo'],b:['El alfil','alfil'],r:['La torre','torre'],q:['La dama','dama'],k:['El rey','rey']};
  const first=[...G.map(g=>g.date),...(coach.eh||[]).map(x=>x.d)].filter(x=>typeof x==='string'&&/^\d+-\d+-\d+$/.test(x)).sort((a,b)=>dnum(a)-dnum(b))[0];
  S.push({k:'intro',big:'Tu ajedrez',t:'en Ajedraco',s:first?`Desde el ${fmtD(first)}. Toca para seguir.`:'Toca para seguir.'});
  if(tot)S.push({k:'part',big:pl2(tot,'partida','partidas'),t:`+${coach.w} =${coach.d} −${coach.l}`,s:`Ganas el ${Math.round(100*coach.w/tot)} % de tus partidas.`,sh:`${pl2(tot,'partida','partidas')} (+${coach.w} =${coach.d} −${coach.l})`});
  const H=(coach.eh||[]).filter(x=>x&&typeof x.e==='number');
  if(coach.elo!=null&&H.length>=2){const e0=H[0].e,pk=Math.max(...H.map(x=>x.e)),df=coach.elo-e0;S.push({k:'elo',big:`${coach.elo}`,t:'de Elo',s:`Empezaste con ${e0}: ${df>=0?'+':''}${df}. Tu máximo: ${pk}.`,sh:`Elo ${coach.elo} (máximo ${pk})`})}
  if(rpg&&rpg.xp>0){const L=rpgLv().lv,n=Object.keys(rpg.jefes).length;S.push({k:'lv',big:`Nivel ${L}`,t:rpgTitle(),s:`${fmtN(rpg.xp)} puntos de experiencia${n?` y ${pl2(n,'región conquistada','regiones conquistadas')}`:''}.`,sh:`Nivel ${L} (${rpgTitle()})`})}
  // apertura favorita
  const op={};for(const g of G){if(g.start)continue;const o=openingOf(g.moves.slice(0,10));if(!o)continue;const x=op[o]||(op[o]={n:0,p:0});x.n++;x.p+=g.res==='w'?1:g.res==='d'?.5:0}
  const fo=Object.entries(op).sort((a,b)=>b[1].n-a[1].n)[0];if(fo&&fo[1].n>=2)S.push({k:'op',big:fo[0],t:'tu apertura',s:`La has jugado ${fo[1].n} veces y puntúas un ${Math.round(100*fo[1].p/fo[1].n)} %.`,sh:`Apertura favorita: ${fo[0]}`});
  // pieza favorita, jaques mate, mejor jugada y remontada (repasando tus partidas)
  const pc={},bestM={gap:0},mates=[],cb={d:0};let mine=0;
  withSaved(()=>{for(const g of G){try{setPos(g.start||START_FEN)}catch(e){continue}const an=g.an&&g.an.done?g.an:null;
    for(let i=0;i<g.moves.length;i++){const m=uciMove(g.moves[i]);if(!m)break;const my=T===g.pc;
      if(my){mine++;const t=m.p.toLowerCase();pc[t]=(pc[t]||0)+1;
        if(an&&an.ev[i]&&an.cls[i]&&an.cls[i].c==='mejor'&&an.ev[i].l&&an.ev[i].l.length>1){const L=an.ev[i].l.map(x=>x[1]).sort((a,b)=>b-a),gap=L[0]-L[1];if(gap>bestM.gap&&gap>=150&&Math.abs(L[0])<MATE-1000){bestM.gap=gap;bestM.san=san(m,legal());bestM.B=B.slice();bestM.f=m.f;bestM.t=m.t;bestM.g=g;bestM.n=Math.floor(i/2)+1}}
        if(an&&an.ev[i]&&(g.res==='w'||g.res==='d')){const s=an.ev[i].s;if(s<cb.d&&Math.abs(s)<MATE-1000){cb.d=s;cb.g=g}}}
      make(m)}
    if(g.res==='w'&&/Jaque mate/.test(g.why||''))mates.push(Math.ceil(g.moves.length/2))}});
  const fp=Object.entries(pc).sort((a,b)=>b[1]-a[1])[0];if(fp&&mine>=20)S.push({k:'pz',big:PN[fp[0]][0],t:'tu pieza favorita',s:`La has movido ${fp[1]} veces: el ${Math.round(100*fp[1]/mine)} % de tus jugadas.`,piece:fp[0],sh:`Pieza favorita: ${PN[fp[0]][1]}`});
  if(pst.n)S.push({k:'puz',big:pl2(pst.ok,'desafío resuelto','desafíos resueltos'),t:`de ${pst.n} intentados`,s:`Tu Elo de desafíos: ${pst.r}. Mejor racha: ${pst.best}.`,sh:`${pl2(pst.ok,'desafío resuelto','desafíos resueltos')}`});
  if(racha.best>=2)S.push({k:'racha',big:pl2(racha.best,'día','días'),t:'seguidos',s:'Tu mejor racha cumpliendo tu objetivo diario.',sh:`Racha de ${pl2(racha.best,'día','días')}`});
  if(bestM.san){const g=bestM.g;S.push({k:'best',big:bestM.san,t:'tu mejor jugada',s:`En la jugada ${bestM.n}, contra ${wrapOpp(g)} (${fmtD(g.date)}): la única que ganaba.`,board:bestM.B,hl:[bestM.f,bestM.t],pc:g.pc,sh:`Mejor jugada: ${bestM.san}`})}
  if(cb.g&&cb.d<=-300){const g=cb.g;S.push({k:'rem',big:'La gran remontada',t:`ibas ${fmtEval(cb.d)}`,s:`Contra ${wrapOpp(g)} (${fmtD(g.date)}) estabas perdido y acabaste ${g.res==='w'?'ganando':'con tablas'}.`,sh:`Mayor remontada: desde ${fmtEval(cb.d)}`})}
  if(mates.length)S.push({k:'mate',big:pl2(mates.length,'jaque mate','jaques mate'),t:mates.length===1?'dado':'dados',s:`El más rápido, en ${Math.min(...mates)} jugadas.`,sh:`${pl2(mates.length,'jaque mate dado','jaques mate dados')}`});
  const rv={};for(const g of G){if(!g.rivN||g.odds)continue;const x=rv[g.rivN]||(rv[g.rivN]={n:0,w:0,d:0,l:0});x.n++;x[g.res]++}
  const fr=Object.entries(rv).sort((a,b)=>b[1].n-a[1].n)[0];if(fr&&fr[1].n>=2){const x=fr[1];S.push({k:'rfav',big:escH(fr[0]),t:'tu rival favorito',s:`${pl2(x.n,'partida','partidas')} entre los dos: +${x.w} =${x.d} −${x.l}. ${x.w>x.l?'Le tienes tomada la medida.':x.w<x.l?'Todavía te la tiene jurada.':'Muy igualados.'}`,sh:`Rival favorito: ${escH(fr[0])}`})}
  const rb=rivBeatN(),tw=tourH.filter(h=>h.place===1).length;if(rb||tourH.length)S.push({k:'riv',big:`${rb} de ${RIV.length}`,t:'rivales de la liga vencidos',s:tourH.length?`Has jugado ${pl2(tourH.length,'torneo','torneos')}${tw?` y has ganado ${tw}`:''}.`:'Sigue subiendo en la liga.',sh:[rb?`${rb} de ${RIV.length} rivales vencidos`:'',tw?pl2(tw,'torneo ganado','torneos ganados'):tourH.length?pl2(tourH.length,'torneo jugado','torneos jugados'):''].filter(Boolean).join(' · ')});
  const nl=LOGROS.filter(L=>{try{return L[4]()>=L[5]}catch(e){return false}}).length;if(nl)S.push({k:'log',big:`${nl} de ${LOGROS.length}`,t:'logros',s:nl>=LOGROS.length/2?'¡Más de la mitad!':'Te quedan unos cuantos por conseguir.',sh:`${nl} de ${LOGROS.length} logros`});
  S.push({k:'fin',big:'¡Sigue así!',t:'tu resumen',s:'',sum:S.filter(x=>x.sh).map(x=>x.sh)});
  return S}
function wrapShareText(){const S=wrapS||wrapData(),L=S.filter(x=>x.sh).map(x=>'· '+x.sh.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'"));
  return `Mi ajedrez en Ajedraco:\n${L.join('\n')}\nhttps://isaugar.github.io/CheesMaster/`}
let wrapRet=null;
function wrapOpen(){wrapS=wrapData();wrapI=0;wrapRet=document.activeElement;let o=$('wrapDlg');
  if(!o){o=document.createElement('div');o.id='wrapDlg';o.className='wrapdlg';o.tabIndex=-1;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Tu resumen del ajedrez');
    o.innerHTML='<div class="wrapbars" aria-hidden="true"></div><button class="wrapx" data-wrap="x" aria-label="Cerrar">✕</button><div class="wrapsl" aria-live="polite"></div><button class="wrapnav prev" data-wrap="prev" aria-label="Anterior"></button><button class="wrapnav next" data-wrap="next" aria-label="Siguiente"></button>';
    document.body.appendChild(o)}
  o.hidden=false;document.body.classList.add('wrapon');wrapShow();o.focus({preventScroll:true})}
function wrapClose(){clearTimeout(wrapT);const o=$('wrapDlg');if(o)o.hidden=true;document.body.classList.remove('wrapon');if(wrapRet&&wrapRet.isConnected)try{wrapRet.focus({preventScroll:true})}catch(e){}wrapRet=null}
function wrapGo(d){const n=wrapI+d;if(n<0)return;if(n>=wrapS.length){wrapClose();return}wrapI=n;wrapShow()}
function wrapMini(Bd,side,hl){let g='';for(let k=0;k<64;k++){const s=side==='b'?63-k:k,p=Bd[s];g+=`<i class="${((s>>3)+(s&7))&1?'d':''}${hl&&hl.includes(s)?' h':''}">${p?glyph(p):''}</i>`}return `<span class="simg wrapb">${g}</span>`}
function wrapShow(){const o=$('wrapDlg'),S=wrapS[wrapI];clearTimeout(wrapT);
  o.style.background=`linear-gradient(160deg,${WRAP_BG[wrapI%WRAP_BG.length]},#111)`;
  o.querySelector('.wrapbars').innerHTML=wrapS.map((_,i)=>`<i class="${i<wrapI?'done':i===wrapI?'cur':''}"><b></b></i>`).join('');
  o.querySelector('.wrapsl').innerHTML=`<div class="wrapin">${S.piece?`<span class="wrappc">${glyph(S.piece.toUpperCase())}</span>`:''}${S.board?wrapMini(S.board,S.pc,S.hl):''}
      <p class="wrapt">${S.k==='fin'?'Tu resumen':S.t}</p><h2 class="wrapbig">${S.big}</h2><p class="wraps">${S.s}</p>
      ${S.sum?`<ul class="wrapsum">${S.sum.map(x=>`<li>${x}</li>`).join('')}</ul><div class="wrapact"><button class="btn pri" data-wrap="share">Compartir</button><button class="btn" data-wrap="x">Cerrar</button></div>`:''}</div>`;
  if(S.k!=='fin')wrapT=setTimeout(()=>wrapGo(1),6000)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wrap]');if(!b)return;e.stopPropagation();const w=b.dataset.wrap;
  if(w==='x')wrapClose();else if(w==='prev')wrapGo(-1);else if(w==='next')wrapGo(1);
  else if(w==='share'){const t=wrapShareText();if(navigator.share)navigator.share({title:'Mi ajedrez en Ajedraco',text:t}).catch(()=>{});else copyText(t,'Resumen copiado.','Tu resumen')}},true);
document.addEventListener('keydown',e=>{const o=$('wrapDlg');if(!o||o.hidden)return;if(e.key==='Escape')wrapClose();else if(e.key==='ArrowRight')wrapGo(1);else if(e.key==='ArrowLeft')wrapGo(-1)});
function wrapCard(){const tot=coach.w+coach.d+coach.l;if(tot<3&&pst.n<10)return'';
  return `<article class="card wrapcard"><h2>Tu resumen</h2><p class="sub">Tu ajedrez en diapositivas: partidas, Elo, tu apertura, tu pieza favorita, tu mejor jugada… listo para compartir.</p><div class="lact">${btn('wrap','Ver tu resumen',1)}</div></article>`}
// ---------- copia de seguridad ----------
let bk={mode:null,text:'',err:'',pend:null,busy:false},bkDone=false;
const bkKeys=()=>{const ks=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(cm-|ajedrez-)/.test(k))ks.push(k)}}catch(e){}return ks};
// en la versión corta (código y enlace) no van los clones ni las partidas añadidas al explorador: pesan mucho y se vuelven a traer en un momento
function bkData(light){const d={};for(const k of bkKeys()){if(light&&(k==='cm-clones'||k==='cm-expG'))continue;let v=localStorage.getItem(k);
  if(light&&k==='cm-games'){try{v=JSON.stringify(JSON.parse(v).map(g=>{const x=Object.assign({},g);delete x.an;return x}))}catch(e){}}d[k]=v}
  return{app:'cheesmaster',v:1,date:new Date().toISOString(),data:d}}
const b64e=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const b64d=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function gz(u8,pack){const cs=pack?new CompressionStream('gzip'):new DecompressionStream('gzip');return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(cs)).arrayBuffer())}
async function bkCode(){const j=new TextEncoder().encode(JSON.stringify(bkData(true)));
  if(typeof CompressionStream==='function'){try{return 'CM1.'+b64e(await gz(j,1))}catch(e){}}return 'CM0.'+b64e(j)}
async function bkParse(t){
  t=(t||'').trim();if(!t)throw 'Pega el código o elige el archivo.';
  {const mm=t.match(/#p=([01][A-Za-z0-9_-]+)/);if(mm)t='CM'+mm[1][0]+'.'+u64(mm[1].slice(1))}
  const bad='Eso no parece una copia de Ajedraco.';let j;
  if(t[0]==='{')j=t;
  else if(/^CM[01]\./.test(t)){try{const u=b64d(t.slice(4).replace(/\s+/g,''));j=new TextDecoder().decode(t[2]==='1'?await gz(u,0):u)}catch(e){throw 'El código está incompleto o dañado. Cópialo entero.'}}
  else throw bad;
  let o;try{o=JSON.parse(j)}catch(e){throw 'El código está incompleto o dañado. Cópialo entero.'}
  if(!o||(o.app!=='cheesmaster'&&o.app!=='ajedraco')||!o.data||typeof o.data!=='object')throw bad;
  for(const k in o.data)if(!/^(cm-|ajedrez-)/.test(k)||typeof o.data[k]!=='string')throw 'La copia está dañada.';
  // ninguna copia buena lleva < ni > (así un enlace preparado no puede colar código en la página)
  for(const k in o.data){if(/[<>]/.test(o.data[k]))throw 'La copia tiene datos que no son válidos.';if(k.startsWith('cm-'))try{JSON.parse(o.data[k])}catch(e){throw 'La copia está dañada.'}}
  return o}
function bkSummary(o){const g=k=>{try{return JSON.parse(o.data['cm-'+k])}catch(e){return null}};
  const c=g('coach')||{},gs=g('games')||[],r=g('racha')||{},p=g('puz')||{},pr=g('prog')||{},d=new Date(o.date);
  return `Copia del ${isNaN(d)?'¿?':d.toLocaleDateString('es-ES')}: Elo ${c.elo!=null?c.elo:'aún sin calcular'}, ${pl2(gs.length,'partida','partidas')}, Elo de problemas ${p.r||1000}, ${pl2(Object.keys(pr.t||{}).length,'tema','temas')} de la Ruta, ${pl2(Object.values(g('fin')||{}).reduce((a,x)=>a+((x&&x.s)||0),0),'estrella','estrellas')} de finales, ${pl2(Object.keys(g('logros')||{}).length,'logro','logros')} y racha de ${pl2(r.cur||0,'día','días')}.`}
function bkRestore(o){
  const old={};for(const k of bkKeys())old[k]=localStorage.getItem(k);
  try{for(const k in old)localStorage.removeItem(k);for(const k in o.data)localStorage.setItem(k,o.data[k])}
  catch(e){for(const k of bkKeys())localStorage.removeItem(k);for(const k in old)try{localStorage.setItem(k,old[k])}catch(e2){}
    bk.err='No se ha podido restaurar (falta espacio en el navegador). Tu progreso sigue como estaba.';bk.mode='restore';render();return}
  bkDone=true;location.reload()}
// dentro del visor de Claude las descargas pasan por su permiso «downloads»; fuera (GitHub Pages, archivo local) un enlace normal
const dlP=(window.claude&&typeof window.claude.use==='function')?Promise.resolve().then(()=>window.claude.use('downloads')).catch(()=>null):Promise.resolve(undefined);
async function bkDownload(){
  const dl=await dlP;
  if(dl!==undefined){
    if(!dl){toast('Aquí no se pueden descargar archivos: usa «Copiar código».');return}
    try{await dl.save({filename:`ajedraco-copia-${today()}.json`,data:JSON.stringify(bkData(false))});bkMark();toast('Copia guardada. Guárdala en un sitio seguro: Drive, correo…');render()}
    catch(e){const c=e&&e.code;if(c==='declined')return;toast(c==='host_unavailable'?'Esta app no puede guardar archivos: usa «Copiar código» o abre Ajedraco en el navegador.':c==='rate_limited'?'Espera un momento y vuelve a intentarlo.':'No se ha podido descargar aquí: usa «Copiar código».')}
    return}
  const s=JSON.stringify(bkData(false)),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));a.download=`ajedraco-copia-${today()}.json`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000);
  bkMark();toast('Copia descargada. Guárdala en un sitio seguro: Drive, correo…');render()}
// ---------- copias sin pensar ----------
// Guardar la copia con un toque: el menú de compartir del móvil (Guardar en Archivos / iCloud, Drive, enviártela…);
// donde no lo hay, o no admite archivos, se descarga. Android solo comparte ciertos tipos: si no acepta .json, va como .txt.
// Un aviso arriba recuerda guardarla: cada semana si has avanzado (dos si el navegador protege tus datos) y, en iPhone o iPad
// sin instalar, desde el primer día, porque Safari puede borrar los datos de una web tras 7 días sin abrirla.
let bkShareFx=!/[?&]test\b/.test(location.search),bkNagFx=bkShareFx;
const actSig=()=>`${games.length}|${pst.n||0}|${(rpg&&rpg.xp)||0}`;
function bkMark(){store.set('bkLast',today());store.set('bkSig',actSig());store.set('bkSnooze',0)}
async function bkShare(){
  if(bkShareFx&&navigator.share&&navigator.canShare){
    const s=JSON.stringify(bkData(false)),n=`ajedraco-copia-${today()}`;let f=null;
    try{for(const [ext,ty] of [['json','application/json'],['txt','text/plain']]){const x=new File([s],`${n}.${ext}`,{type:ty});if(navigator.canShare({files:[x]})){f=x;break}}}catch(e){}
    if(f)try{await navigator.share({files:[f],title:'Copia de Ajedraco'});bkMark();toast('Copia guardada.');render();return}
      catch(e){if(e&&e.name==='AbortError')return}}
  return bkDownload()}
function bkNagH(){
  if(!bkNagFx||store.get('bkSnooze',0)>dnum(today()))return'';
  if(tab==='play'&&game&&!over&&moves.length>(game.base||0))return'';  // nunca a mitad de partida
  if(act&&act.type!=='review')return'';  // ni a mitad de un ejercicio
  const xp=(rpg&&rpg.xp)||0,prog=games.length>=1||(pst.n||0)>=3||xp>=60;if(!prog)return'';
  const last=store.get('bkLast',''),days=last?dnum(today())-dnum(last):null,moved=store.get('bkSig','')!==actSig(),ios=iosWeb();
  if(last&&!moved)return'';
  if(!(ios&&!last||days!=null&&days>=(persistOK&&!ios?14:7)||days==null&&(games.length>=3||(pst.n||0)>=10||xp>=150)))return'';
  const t=ios?`<b>Guarda tu progreso.</b> En el iPhone y el iPad, Safari puede borrarlo si pasas 7 días sin abrir Ajedraco. Guarda una copia${last?' (la última es de hace '+days+' días)':''} o añádela a la pantalla de inicio: Compartir → Añadir a pantalla de inicio.`
    :last?`<b>Guarda una copia de tu progreso.</b> La última es de hace ${days} días y has avanzado desde entonces.`
    :`<b>Guarda una copia de tu progreso.</b> Solo vive en este navegador: si borras sus datos o cambias de móvil, se pierde.`;
  return `<p>${t}</p><div class="lact"><button class="btn pri" data-a="bknow">Guardar copia</button><button class="btn" data-a="bklater">Ahora no</button></div>`}
function bkNagR(){const el=$('bkNag');if(!el)return;const h=bkNagH();el.hidden=!h;if(h!==el.dataset.h){el.innerHTML=h;el.dataset.h=h}}
const escH=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
// ---------- pasar el progreso a otro dispositivo (enlace y QR) ----------
const QRGEN=(()=>{try{var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1})},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}(function(){return qrcode});return qrcode}catch(e){return null}})();
const TRF_BASE=()=>onPages?location.origin+location.pathname:'https://isaugar.github.io/CheesMaster/';
let trf={st:'',link:'',qr:'',ess:false,big:false};
const b64u=s=>s.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),u64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return s};
async function trfCodeOf(o){const j=new TextEncoder().encode(JSON.stringify(o));if(typeof CompressionStream==='function'){try{return '1'+b64u(b64e(await gz(j,1)))}catch(e){}}return '0'+b64u(b64e(j))}
// el QR, como dibujo SVG nítido (con su margen blanco de 4 módulos)
function qrSvg(text){
  if(!QRGEN)return null;let q;try{q=QRGEN(0,'L');q.addData(text,'Byte');q.make()}catch(e){return null}
  const n=q.getModuleCount(),M=4;let d='';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){if(!q.isDark(r,c))continue;let w=1;while(c+w<n&&q.isDark(r,c+w))w++;d+=`M${c+M} ${r+M}h${w}v1h-${w}z`;c+=w-1}
  return `<svg viewBox="0 0 ${n+2*M} ${n+2*M}" shape-rendering="crispEdges" role="img" aria-label="Código QR con el enlace"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
async function trfMake(){
  trf.st='busy';render();
  const full=bkData(true),link=TRF_BASE()+'#p='+await trfCodeOf(full);
  let qr=qrSvg(link),ess=false;const mods=v=>v?+v.match(/viewBox="0 0 (\d+)/)[1]:1e9;
  if(!qr||mods(qr)>125){// para el QR, solo lo esencial: sin la lista de partidas ni el historial de desafíos
    const o=bkData(true);delete o.data['cm-games'];try{const p=JSON.parse(o.data['cm-puz']||'{}');delete p.seen;o.data['cm-puz']=JSON.stringify(p)}catch(e){}
    const q2=qrSvg(TRF_BASE()+'#p='+await trfCodeOf(o));if(q2&&mods(q2)<mods(qr)){qr=q2;ess=true}}
  trf={st:'ok',link,qr:qr||'',ess,big:false};render()}
function trfCard(){
  let x=`<article class="card"><h2>Pasar a otro dispositivo</h2><p class="sub">Lleva tu progreso a otro móvil, tableta u ordenador con un enlace, sin descargar archivos.</p>`;
  if(trf.st!=='ok')return x+`<div class="lact"><button class="btn pri" data-a="trfgo"${trf.st==='busy'?' disabled':''}>${trf.st==='busy'?'Preparando…':'Preparar enlace'}</button></div></article>`;
  if(trf.qr)x+=`<button class="qrbox" data-a="trfbig" aria-label="Ampliar el código QR">${trf.qr}</button><p class="note">Escanéalo con la cámara del otro dispositivo (tócalo para verlo más grande).${trf.ess?' El QR lleva lo esencial, sin la lista de partidas ni el historial de desafíos; para pasarlo todo, usa el enlace.':''}</p>`;
  else x+=`<p class="note">Tu progreso no cabe en un código QR: envíate el enlace.</p>`;
  x+=`<div class="lact">${navigator.share?btn('trfshare','Compartir enlace',1):''}${btn('trfcopy','Copiar enlace',!navigator.share)}</div>`;
  if(clones.length||expG.length)x+=`<p class="note">Los clones y las partidas añadidas al explorador no van en el enlace: en el otro dispositivo se vuelven a traer en un momento.</p>`;
  x+=`<p class="note">En el otro dispositivo, abre el enlace: te enseñará lo que trae y te preguntará antes de sustituir su progreso. Tus datos van dentro del propio enlace, así que no lo compartas con otras personas. En iPhone, si tienes Ajedraco en la pantalla de inicio, abre la app y pega el enlace en «Restaurar», en la copia de seguridad.</p>`;
  if(trf.big)x+=`<div class="qrbig" data-a="trfbig" role="dialog" aria-label="Código QR ampliado">${trf.qr}<p>Toca para cerrar</p></div>`;
  return x+'</article>'}
// al abrir un enlace con progreso (#p=…): enseñar lo que trae y preguntar antes de sustituir nada
let trfIn=null;
async function trfReceive(code){
  try{const o=await bkParse('CM'+code[0]+'.'+u64(code.slice(1)));trfIn=o}catch(e){toast(typeof e==='string'?e.replace('código','enlace'):'Ese enlace está incompleto o dañado.');return}
  trfShow()}
function trfShow(){
  let ov=$('trfOv');if(!trfIn){if(ov)ov.remove();return}
  if(!ov){ov=document.createElement('div');ov.id='trfOv';ov.className='trfov';document.body.appendChild(ov)}
  const here=bkKeys().some(k=>/cm-(games|coach|puz|prog)/.test(k))?bkSummary(bkData(true)).replace(/^Copia del [^:]*: /,''):'';
  ov.innerHTML=`<div class="trfsheet" role="dialog" aria-modal="true" aria-labelledby="trfT"><h2 id="trfT">¿Cargar este progreso?</h2><p class="ln">Has abierto un enlace con progreso de Ajedraco.</p><p class="ln"><b>Trae:</b> ${escH(bkSummary(trfIn).replace(/^Copia del /,'del '))}</p>${here?`<p class="ln"><b>Ahora aquí:</b> ${escH(here)}</p><p class="warn">Cargarlo sustituye todo el progreso de este dispositivo.</p>`:''}<div class="lact"><button class="btn pri" data-a="trfyes">Cargar este progreso</button><button class="btn" data-a="trfno">Ahora no</button></div></div>`;
  try{ov.querySelector('[data-a=trfno]').focus()}catch(e){}}

function bkCard(){
  const last=store.get('bkLast',''),days=last?dnum(today())-dnum(last):null;
  let x=`<article class="card"><h2>Copia de seguridad</h2><p class="sub">Tu progreso (Elo, racha, partidas, errores, Ruta, rivales…) solo está guardado en este navegador: si borras sus datos o cambias de móvil, se pierde.</p>`;
  if(days==null&&games.length>=3||days>30)x+=`<p class="warn">${days==null?'Aún no has guardado ninguna copia.':`Tu última copia es de hace ${days} días.`}</p>`;
  if(iosWeb())x+=`<p class="warn">En iPhone y iPad, añade Ajedraco a la pantalla de inicio (Compartir → Añadir a pantalla de inicio): si la usas solo en Safari, puede borrar tus datos tras unos días sin abrirla.</p>`;
  else if(persistOK)x+=`<p class="sub">Este navegador protege tus datos: no los borrará aunque le falte espacio.</p>`;
  x+=`<div class="lact"><button class="btn pri" data-a="bkfile">Guardar copia</button><button class="btn" data-a="bkcode">Copiar código</button></div>`;
  x+=`<p class="note">El archivo lo guarda todo. El código es más corto, sin los análisis de las partidas${clones.length||expG.length?', los clones ni las partidas añadidas al explorador':''}, para enviártelo por mensaje.${days!=null&&days<=30?` Última copia: ${days===0?'hoy':days===1?'ayer':'hace '+days+' días'}.`:''}</p>`;
  if(bk.mode==='confirm'&&bk.pend)x+=`<div class="tipbox"><p class="ln">${escH(bkSummary(bk.pend))}</p><p class="ln"><b>Esto sustituirá todo tu progreso actual en este navegador.</b></p><div class="lact"><button class="btn pri" data-a="bkyes">Sí, restaurar</button><button class="btn" data-a="bkx">Cancelar</button></div></div>`;
  else if(bk.mode==='restore')x+=`<div class="bkr"><div class="lact"><button class="btn" data-a="bkpick">Elegir archivo</button></div><textarea id="bkIn" rows="3" spellcheck="false" placeholder="…o pega aquí el código o el enlace">${escH(bk.text)}</textarea><div class="lact"><button class="btn pri" data-a="bkgo"${bk.busy?' disabled':''}>Restaurar</button><button class="btn" data-a="bkx">Cancelar</button></div>${bk.err?`<p class="warn">${escH(bk.err)}</p>`:''}</div>`;
  else if(bk.mode==='wipe')x+=`<div class="tipbox wipe"><p class="ln"><b>¿Borrar todo tu progreso en este navegador?</b></p><p class="ln">Se borrarán tu Elo estimado, tus partidas y análisis, tus errores, la racha y los objetivos, la Ruta, los desafíos, tu repertorio y los ajustes. No se puede deshacer.</p><p class="ln">Si quieres conservar una copia, descárgala antes con el botón de arriba.</p><div class="lact"><button class="btn danger" data-a="wipeyes">Sí, borrar todo</button><button class="btn" data-a="bkx">Cancelar</button></div></div>`;
  else x+=`<button class="chip" data-a="bkrest">Restaurar una copia</button>`;
  if(bk.mode!=='wipe')x+=`<p class="note" style="margin-top:14px">Nada de esto se envía a ningún sitio. <button class="linkb" data-a="wipe">Borrar todo mi progreso</button></p>`;
  return x+`</article>`}
async function bkLoad(t){bk.busy=true;bk.err='';render();try{bk.pend=await bkParse(t);bk.mode='confirm'}catch(e){bk.err=typeof e==='string'?e:'No se ha podido leer la copia.';bk.mode='restore'}bk.busy=false;render()}

// ---------- tu repertorio de aperturas ----------
// Seis repertorios revisados con Stockfish (tools/rep_src.js → tools/build_rep.js). Cada línea se aprende con flechas,
// se repite sin ellas y vuelve a los 1, 3, 7 y 21 días. En las partidas, la máquina sigue tus líneas y te avisa si te sales.
const REP=/*REP*/[{"id":"w-e4","side":"w","vs":null,"name":"1.e4 con la Italiana","desc":"Juego abierto y natural: desarrollo rápido, enroque y centro con c3 y d4. Contra la Siciliana, 2.c3 (Alapin) para evitar mucha teoría.","lines":[{"n":"Italiana: Giuoco Piano","m":"e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8 f1e1 a7a6 c4b3 c5a7 b1d2","idea":"c3 y d3 forman un centro sólido que prepara d4 más adelante; el caballo de d2 irá por f1 a g3."},{"n":"Italiana: Dos Caballos con d3","m":"e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8e7 e1g1 e8g8 f1e1 d7d6 c2c3","idea":"Con 4.d3 proteges e4 y evitas las complicaciones del Dos Caballos: la misma estructura tranquila de la Giuoco."},{"n":"Italiana: Dos Caballos con Ac5","m":"e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 c2c3 d7d6 e1g1 e8g8 f1e1","idea":"Si el alfil sale a c5 llegamos a la Giuoco Piano por otro orden de jugadas."},{"n":"Contra la Philidor","m":"e2e4 e7e5 g1f3 d7d6 d2d4 g8f6 b1c3 b8d7 f1c4 f8e7 e1g1 e8g8 f1e1 c7c6 a2a4","idea":"Contra 2...d6, d4 y desarrollo rápido: las negras quedan algo encogidas. a4 frena el avance ...b5."},{"n":"Contra la Petrov","m":"e2e4 e7e5 g1f3 g8f6 f3e5 d7d6 e5f3 f6e4 d2d4 d6d5 f1d3 f8e7 e1g1 b8c6 c2c4","idea":"Tras 3.Cxe5, las negras no deben comer en e4 enseguida. Luego d4, Ad3 y c4 presionan al caballo de e4."},{"n":"Siciliana Alapin: 2...d5","m":"e2e4 c7c5 c2c3 d7d5 e4d5 d8d5 d2d4 g8f6 g1f3 e7e6 f1e2 b8c6 e1g1 c5d4 c3d4 f8e7 b1c3","idea":"2.c3 prepara d4 para quedarte con el centro. Si la dama negra sale pronto, la atacas desarrollando con tiempo (Cc3)."},{"n":"Siciliana Alapin: 2...Cf6","m":"e2e4 c7c5 c2c3 g8f6 e4e5 f6d5 d2d4 c5d4 g1f3 b8c6 c3d4 d7d6 f1c4 d5b6 c4b5","idea":"e5 echa al caballo y ganas espacio; Ac4 y Ab5 lo vuelven a molestar mientras completas el desarrollo."},{"n":"Siciliana Alapin: 2...e6","m":"e2e4 c7c5 c2c3 e7e6 d2d4 d7d5 e4d5 e6d5 g1f3 b8c6 f1b5 f8d6 d4c5 d6c5 e1g1","idea":"Tras el cambio en d5, las negras tienen un peón aislado: juega contra él y bloquéalo."},{"n":"Francesa: avance","m":"e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6 g1f3 d8b6 a2a3 c5c4 b1d2 c6a5 a1b1","idea":"e5 gana espacio en el flanco de rey. Si las negras cierran con ...c4, prepara b4 para abrir el juego en el otro flanco."},{"n":"Caro-Kann: avance","m":"e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6 f1e2 c6c5 c1e3 b8d7 e1g1","idea":"La variante Short: desarrollo sencillo y enroque. Ae3 vigila c5 y d4."},{"n":"Escandinava: 2...Dxd5","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1c4 e7e6 c1d2","idea":"Cc3 gana tiempo atacando a la dama. Desarrolla deprisa: tu ventaja es ir por delante en desarrollo."},{"n":"Escandinava: 3...Dd6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 d2d4 g8f6 g1f3 a7a6 g2g3","idea":"Contra la dama en d6, el fianchetto de rey da al alfil la gran diagonal y deja la dama negra sin objetivos."},{"n":"Escandinava: 2...Cf6","m":"e2e4 d7d5 e4d5 g8f6 d2d4 f6d5 g1f3 c8g4 f1e2 e7e6 e1g1 b8c6 c2c4 d5b6 b1c3","idea":"Recupera el peón con calma: c4 echa al caballo y te quedas con el centro."},{"n":"Pirc","m":"e2e4 d7d6 d2d4 g8f6 b1c3 g7g6 c1e3 f8g7 d1d2 e8g8 e3h6","idea":"Ae3 y Dd2 preparan Ah6 para cambiar el alfil de g7, el mejor defensor del rey negro."},{"n":"Moderna","m":"e2e4 g7g6 d2d4 f8g7 b1c3 d7d6 c1e3 g8f6 d1d2 e8g8 e3h6","idea":"El mismo plan que contra la Pirc: Ae3, Dd2 y Ah6."},{"n":"Alekhine","m":"e2e4 g8f6 e4e5 f6d5 d2d4 d7d6 g1f3 c8g4 f1e2 e7e6 e1g1 f8e7 c2c4 d5b6 h2h3","idea":"Gana espacio con e5, d4 y c4, pero sin pasarte: desarrolla antes de avanzar más peones."}]},{"id":"w-d4","side":"w","vs":null,"name":"1.d4 con el Sistema Londres","desc":"Un sistema: casi siempre las mismas jugadas (Af4, e3, c3, Cd2, Cf3, Ad3) sea cual sea la respuesta. Poca teoría y planes claros.","lines":[{"n":"Londres contra 1...d5 y ...e6","m":"d2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3 c7c5 c2c3 b8c6 b1d2 f8d6 f4g3 e8g8 f1d3","idea":"La estructura típica del Londres. Si el alfil negro sale a d6 para cambiar el tuyo, Ag3: si lo cambia, recapturas con el pe\u00f3n h y abres la columna h para tu torre."},{"n":"Londres contra 1...d5 y ...c5","m":"d2d4 d7d5 c1f4 g8f6 e2e3 c7c5 c2c3 b8c6 b1d2 e7e6 g1f3 f8d6 f4g3 e8g8 f1d3","idea":"c3 apoya d4. El caballo va a d2 (no a c3) para dejar sitio al peón c y apoyar e4 más adelante."},{"n":"Londres contra 2...c5","m":"d2d4 d7d5 c1f4 c7c5 e2e3 b8c6 c2c3 g8f6 b1d2 e7e6 g1f3 f8d6 f4g3 e8g8 f1d3","idea":"El mismo esquema por otro orden de jugadas."},{"n":"Londres contra 2...Af5","m":"d2d4 d7d5 c1f4 c8f5 e2e3 e7e6 g1f3 g8f6 f1d3 f5d3 d1d3 c7c5 c2c3 b8c6 b1d2 f8d6 f4g3","idea":"Si las negras copian con ...Af5, Ad3 ofrece el cambio de alfiles y tu dama queda activa."},{"n":"Londres contra 1...Cf6 y ...d5","m":"d2d4 g8f6 c1f4 d7d5 e2e3 e7e6 g1f3 c7c5 c2c3 b8c6 b1d2 f8d6 f4g3 e8g8 f1d3","idea":"Llegamos a la posición principal del Londres por otro orden."},{"n":"Londres contra ...e6 y ...c5","m":"d2d4 g8f6 c1f4 e7e6 e2e3 c7c5 c2c3 b8c6 b1d2 d7d5 g1f3 f8d6 f4g3 e8g8 f1d3","idea":"Mismo esquema. Mantén el peón de d4 bien sujeto con c3 y e3."},{"n":"Londres contra la India de Rey","m":"d2d4 g8f6 c1f4 g7g6 e2e3 f8g7 g1f3 e8g8 f1e2 d7d6 h2h3","idea":"Contra el fianchetto, Ae2 y h3: el alfil de f4 tiene la casilla h2 para retirarse si las negras juegan ...Ch5."},{"n":"Londres contra 2...c5 y ...Db6","m":"d2d4 g8f6 c1f4 c7c5 e2e3 d8b6 b1c3","idea":"Si las negras comen en b2, Cb5 amenaza Cc7+ y es muy peligroso para ellas."},{"n":"Contra la Benoni","m":"d2d4 c7c5 d4d5 g8f6 b1c3 d7d6 e2e4 g7g6 g1f3 f8g7 f1e2 e8g8 e1g1","idea":"Contra 1...c5 avanza a d5 y construye un gran centro con e4."},{"n":"Contra la Holandesa","m":"d2d4 f7f5 c1f4 g8f6 e2e3 e7e6 g1f3 f8e7 f1e2 e8g8 e1g1","idea":"Contra 1...f5, el mismo esquema tranquilo del Londres."}]},{"id":"b-e4-ck","side":"b","vs":"e2e4","name":"Caro-Kann","desc":"Muy sólida: ...c6 y ...d5 disputan el centro sin debilidades. Buena para jugadores que prefieren posiciones seguras.","lines":[{"n":"Avance: 4.Cf3","m":"e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6 f1e2 c6c5 c1e3 b8d7 e1g1 g8e7","idea":"Tu alfil sale a f5 antes de ...e6 (la gran ventaja de la Caro-Kann). Luego ...c5 ataca la cadena de peones blanca."},{"n":"Avance: 4.Cc3 y g4","m":"e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 b1c3 e7e6 g2g4 f5g6 g1e2 c6c5 h2h4 h7h5 e2f4 g6h7","idea":"Contra el ataque con g4 y h4, ...h5 frena los peones y el alfil se refugia en h7."},{"n":"Avance: 4.Ad3","m":"e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 f1d3 f5d3 d1d3 e7e6 g1f3 d8b6","idea":"Cambia los alfiles. ...Db6 presiona b2 y d4."},{"n":"Clásica con Cc3","m":"e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6 h2h4 h7h6 g1f3 b8d7 h4h5 g6h7 f1d3 h7d3 d1d3 e7e6","idea":"El alfil sale a f5; si las blancas avanzan h4-h5, retírate a h7 y cámbialo en d3."},{"n":"Clásica con Cd2","m":"e2e4 c7c6 d2d4 d7d5 b1d2 d5e4 d2e4 c8f5 e4g3 f5g6 h2h4 h7h6 g1f3 b8d7 h4h5 g6h7 f1d3 h7d3 d1d3 e7e6","idea":"Con 3.Cd2 se llega a la misma posición que con 3.Cc3."},{"n":"Cambio","m":"e2e4 c7c6 d2d4 d7d5 e4d5 c6d5 f1d3 b8c6 c2c3 g8f6 c1f4 c8g4 d1b3 d8d7","idea":"Contra la variante del cambio, desarrolla con ...Cc6, ...Cf6 y ...Ag4; si Db3, Dd7 defiende b7."},{"n":"Panov","m":"e2e4 c7c6 d2d4 d7d5 e4d5 c6d5 c2c4 g8f6 b1c3 e7e6 g1f3 f8e7 c4d5 f6d5 f1d3 b8c6 e1g1 e8g8","idea":"Contra el ataque Panov las blancas tendrán un peón aislado en d4: bloquéalo en d5 y cambia piezas."},{"n":"Dos Caballos","m":"e2e4 c7c6 b1c3 d7d5 g1f3 c8g4 h2h3 g4f3 d1f3 e7e6 d2d4 g8f6","idea":"Cambia el alfil por el caballo de f3 y juega ...e6 y ...Cf6: posición sólida."},{"n":"Contra 2.d3","m":"e2e4 c7c6 d2d3 d7d5 b1d2 e7e5 g1f3 f8d6 g2g3 g8f6 f1g2 e8g8 e1g1 f8e8","idea":"Si las blancas juegan con calma, ocupa el centro con ...d5 y ...e5."},{"n":"Contra 2.c4","m":"e2e4 c7c6 c2c4 d7d5 e4d5 c6d5 c4d5 g8f6 b1c3 f6d5 g1f3 b8c6","idea":"Recupera el peón en d5 y desarrolla: posición tipo Panov."}]},{"id":"b-e4-e5","side":"b","vs":"e2e4","name":"1...e5 clásico","desc":"La respuesta clásica: ...e5 y ...Cc6, juego abierto y desarrollo rápido. Contra la Española, la línea cerrada con ...Ae7.","lines":[{"n":"Española cerrada","m":"e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8 h2h3 c8b7 d2d4 f8e8","idea":"La Española principal: ...a6 y ...b5 echan al alfil; luego enroque, ...Ab7 y ...Te8 presionan e4."},{"n":"Española: cambio","m":"e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6 d7c6 e1g1 f7f6 d2d4 e5d4 f3d4 c6c5 d4b3 d8d1 f1d1 c8g4 f2f3 g4e6","idea":"Tras el cambio en c6 tienes la pareja de alfiles: cambia damas y juega un final con piezas activas."},{"n":"Española: cambio retrasado","m":"e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 a4c6 d7c6 d2d3 f6d7","idea":"Si cambian en c6 más tarde, ...Cd7 protege e5 y prepara ...f6 o ...c5."},{"n":"Española: 5.d3","m":"e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 d2d3 b7b5 a4b3 f8e7 e1g1 d7d6 c2c3 e8g8","idea":"Contra la línea tranquila con d3, el mismo esquema: ...b5, ...Ae7, ...d6 y enroque."},{"n":"Italiana: Giuoco Piano","m":"e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8 f1e1 a7a6 c4b3 c5a7","idea":"El alfil de c5 apunta a f2. ...a6 y ...Aa7 lo guardan de Cb3 o d4 con ganancia de tiempo."},{"n":"Italiana: 4.c3 y 5.d4","m":"e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4 e5d4 c3d4 c5b4 c1d2 b4d2 b1d2 d7d5","idea":"Contra el centro d4, cambia y golpea con ...d5: si cambian en d5, las blancas quedan con un peón aislado en d4."},{"n":"Italiana: 4.O-O","m":"e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 e1g1 g8f6 d2d3 d7d6 c2c3 e8g8","idea":"Llegamos a la estructura de la Giuoco Piano."},{"n":"Gambito Evans","m":"e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b2b4 c5b4 c2c3 b4a5 d2d4 d7d6 d1b3 d8d7","idea":"Acepta el peón y devuélvelo si hace falta: ...d6 y ...Dd7 frenan el ataque sobre f7."},{"n":"Escocesa: 4...Cf6","m":"e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 d4c6 b7c6 e4e5 d8e7 d1e2 f6d5 c2c4 c8a6","idea":"Ataca e4 con ...Cf6. Tras e5, juega ...De7 y ...Cd5; luego el alfil de a6 presiona c4."},{"n":"Escocesa: 5.Cc3","m":"e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 b1c3 f8b4 d4c6 b7c6 f1d3 d7d5","idea":"...Ab4 presiona e4 y ...d5 libera tu juego."},{"n":"Gambito Escocés","m":"e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f1c4 g8f6 e4e5 d7d5 c4b5 f6e4 f3d4 c8d7","idea":"Contesta e5 con ...d5: tu caballo de e4 queda muy activo."},{"n":"Cuatro Caballos: Española","m":"e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1b5 f8b4 e1g1 e8g8 d2d3 d7d6 c1g5 b4c3 b2c3 d8e7","idea":"Copia el desarrollo blanco con cuidado: tras Ag5, cambia en c3 y defiende f6 con la dama."},{"n":"Cuatro Caballos: Escocesa","m":"e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 d2d4 e5d4 f3d4 f8b4 d4c6 b7c6 f1d3 d7d5","idea":"Como en la Escocesa: ...Ab4 y ...d5."},{"n":"Cuatro Caballos: Italiana","m":"e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1c4 f6e4 c3e4 d7d5 c4d3 d5e4 d3e4 f8d6","idea":"El truco de la horquilla: ...Cxe4 y ...d5 recuperan la pieza con buena posición."},{"n":"Gambito de Rey","m":"e2e4 e7e5 f2f4 e5f4 g1f3 d7d5 e4d5 g8f6 f1b5 c7c6 d5c6 b7c6 b5c4 f6d5","idea":"Acepta el gambito y devuelve el peón con ...d5 para desarrollar deprisa."},{"n":"Vienesa","m":"e2e4 e7e5 b1c3 g8f6 f2f4 d7d5 f4e5 f6e4 g1f3 f8e7","idea":"Contra f4, golpea en el centro con ...d5; tu caballo de e4 queda fuerte."},{"n":"Centro","m":"e2e4 e7e5 d2d4 e5d4 d1d4 b8c6 d4e3 g8f6 b1c3 f8b4 c1d2 e8g8 e1c1 f8e8","idea":"La dama blanca sale pronto: desarrolla atacándola y presiona e4."}]},{"id":"b-d4-qgd","side":"b","vs":"d2d4","name":"Gambito de Dama Declinado","desc":"Clásica y muy sólida: ...d5 y ...e6, piezas a casillas naturales. Una de las defensas más fiables contra 1.d4.","lines":[{"n":"Ortodoxa: Tartakower","m":"d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 h7h6 g5h4 b7b6","idea":"...h6 pregunta al alfil y ...b6 prepara ...Ab7: tu alfil malo de c8 sale por b7."},{"n":"Cambio","m":"d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c4d5 e6d5 c1g5 c7c6 e2e3 f8e7 f1d3 b8d7 d1c2 e8g8 g1f3 f8e8","idea":"Tras el cambio en d5 tu centro es sólido. Plan típico: ...Te8, ...Cf8 y ...Ag4 o ...Ce4."},{"n":"Con 5.Af4","m":"d2d4 d7d5 c2c4 e7e6 g1f3 g8f6 b1c3 f8e7 c1f4 e8g8 e2e3 c7c5 d4c5 e7c5","idea":"Contra el alfil en f4, golpea con ...c5 y recupera con el alfil."},{"n":"Catalana","m":"d2d4 d7d5 c2c4 e7e6 g1f3 g8f6 g2g3 f8e7 f1g2 e8g8 e1g1 d5c4 d1c2 a7a6 c2c4 b7b5 c4c2 c8b7","idea":"Contra el fianchetto, toma en c4 y gana tiempos sobre la dama con ...a6 y ...b5 para sacar el alfil a b7."},{"n":"Ortodoxa con 4.Cf3","m":"d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 g1f3 f8e7 c1g5 e8g8 e2e3 h7h6 g5h4 b7b6","idea":"El mismo esquema Tartakower por otro orden."},{"n":"Ortodoxa con 3.Cf3 y Ag5","m":"d2d4 d7d5 c2c4 e7e6 g1f3 g8f6 c1g5 f8e7 e2e3 e8g8 b1c3 h7h6 g5h4 b7b6","idea":"Otra vez la Tartakower."},{"n":"Contra el Londres","m":"d2d4 d7d5 c1f4 g8f6 e2e3 c7c5 c2c3 b8c6 b1d2 e7e6 g1f3 f8d6 f4g3 e8g8","idea":"Contra el Londres, ...c5 y ...Ad6 para cambiar su buen alfil."},{"n":"Contra el Colle","m":"d2d4 d7d5 g1f3 g8f6 e2e3 e7e6 f1d3 c7c5 c2c3 b8c6 b1d2 f8d6 e1g1 e8g8","idea":"Contra el sistema Colle, mismo desarrollo: ...c5, ...Cc6 y ...Ad6."},{"n":"Con 2.Cf3 y 3.c4","m":"d2d4 d7d5 g1f3 g8f6 c2c4 e7e6 b1c3 f8e7 c1f4 e8g8 e2e3 c7c5","idea":"Llegamos al Gambito de Dama con Af4."},{"n":"Cambio temprano","m":"d2d4 d7d5 c2c4 e7e6 c4d5 e6d5 b1c3 g8f6 c1g5 c7c6 e2e3 f8e7","idea":"La variante del cambio por otro orden."}]},{"id":"b-d4-kid","side":"b","vs":"d2d4","name":"India de Rey","desc":"Combativa: dejas a las blancas el centro para atacarlo después con ...e5 o ...c5 y un ataque en el flanco de rey.","lines":[{"n":"Clásica: Mar del Plata","m":"d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2 e7e5 e1g1 b8c6 d4d5 c6e7 f3e1 f6d7","idea":"Tras d5 tu plan es ...f5 y atacar al rey blanco; las blancas atacarán en el flanco de dama."},{"n":"Clásica: Bayoneta","m":"d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2 e7e5 e1g1 b8c6 d4d5 c6e7 b2b4 f6h5","idea":"Contra b4, ...Ch5 prepara ...f5 lo antes posible."},{"n":"Sämisch","m":"d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 f2f3 e8g8 c1e3 e7e5 g1e2 c7c6 d1d2 b8d7","idea":"Contra f3 y Ae3, golpea con ...e5 y prepara ...b5 o ...exd4."},{"n":"Fianchetto","m":"d2d4 g8f6 c2c4 g7g6 g1f3 f8g7 g2g3 e8g8 f1g2 d7d6 e1g1 b8d7 b1c3 e7e5 e2e4 c7c6","idea":"Contra el fianchetto, ...Cbd7, ...e5 y ...c6: estructura sólida."},{"n":"Cuatro Peones","m":"d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 f2f4 e8g8 g1f3 c7c5 d4d5 e7e6 f1e2 e6d5 c4d5 c8g4","idea":"Contra el gran centro de cuatro peones, atácalo deprisa con ...c5 y ...e6."},{"n":"Averbakh","m":"d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 f1e2 e8g8 c1g5 c7c5 d4d5 h7h6 g5e3 e7e6","idea":"Contra Ag5, ...c5 y ...h6 para echar al alfil."},{"n":"Con 5.h3","m":"d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 h2h3 e8g8 g1f3 e7e5 d4d5 b8a6","idea":"...e5 y el caballo va a a6 y luego a c5."},{"n":"Contra el Londres","m":"d2d4 g8f6 c1f4 g7g6 e2e3 f8g7 g1f3 e8g8 f1e2 d7d6 h2h3 b8d7 e1g1 e7e5","idea":"Contra el Londres, prepara ...e5 con ...d6 y ...Cbd7."},{"n":"Con 2.Cf3","m":"d2d4 g8f6 g1f3 g7g6 c2c4 f8g7 b1c3 e8g8 e2e4 d7d6 f1e2 e7e5","idea":"Llegamos a la Clásica."},{"n":"Contra el Trompowsky","m":"d2d4 g8f6 c1g5 f6e4 g5f4 c7c5 f2f3 d8a5 c2c3 e4f6","idea":"Contra 2.Ag5, ...Ce4 ataca el alfil y ...c5 presiona d4."}]}]/*FINREP*/;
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

// ---------- objetivos del día ----------
const HOYT={10:{puz:3,learn:2,game:0},20:{puz:4,learn:3,game:1},40:{puz:8,learn:5,game:2}};
let hoyMin=store.get('hoyMin',20);if(!HOYT[hoyMin])hoyMin=20;
let hoy=store.get('hoy',null),racha=Object.assign({cur:0,best:0,last:'',frz:'',log:{},part:{}},store.get('racha',{}));
const dnum=s=>{const[y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const dstr=n=>{const d=new Date(n*864e5);return d.getUTCFullYear()+'-'+(d.getUTCMonth()+1)+'-'+d.getUTCDate()};
const saveHoy=()=>{store.set('hoy',hoy);store.set('racha',racha)};
const trimLog=o=>{const ks=Object.keys(o).sort((a,b)=>dnum(b)-dnum(a));ks.slice(40).forEach(k=>delete o[k])};
const thName=th=>(FILT.find(f=>f[0]===th)||[0,th])[1].toLowerCase();
function rutaNext(){const rec=recLevel(),lv=LEVELS.find(l=>l.n===rec);const t=lv&&lv.temas.find(t=>!t.prox&&!prog.t[t.id]);return t?{lv:rec,t}:null}
function hoyGoals(){
  const T0=HOYT[hoyMin],W=weak(),out=[];
  const top=W.list.find(([k])=>WTH[k]&&WTH[k].reto&&PUZ.filter(p=>matchTh(p,WTH[k].reto)).length>=12);
  out.push({k:'puz',n:T0.puz,th:top?WTH[top[0]].reto:'all',weak:top?WTH[top[0]].t:null});
  if(deckDue().length||repToday().length||rutaNext())out.push({k:'learn',n:T0.learn});else out[0].n+=T0.learn;
  if(T0.game)out.push({k:'game',n:T0.game});else if(metaBehind())out.push({k:'game',n:1,meta:1});
  return out}
function hoyGet(){
  const d=today();
  if(!hoy||hoy.day!==d){
    if(hoy&&hoy.day&&hoy.goals){racha.part[hoy.day]=hoyFrac();trimLog(racha.part)}
    hoy={day:d,min:hoyMin,goals:hoyGoals(),p:{puz:0,learn:0},ann:{},done:false};saveHoy()}
  else if(hoy.min!==hoyMin){hoy.min=hoyMin;hoy.goals=hoyGoals();hoy.ann={};for(const g of hoy.goals)if(goalSt(g).ok)hoy.ann[g.k]=1;if(!hoy.goals.every(g=>goalSt(g).ok))hoy.done=false;saveHoy()}
  return hoy}
function hoyGames(){return games.filter(g=>g.date===hoy.day&&!g.from&&g.moves.length>=10)}
function goalSt(g){
  if(g.k!=='game'){const v=hoy.p[g.k]||0;return{v:Math.min(v,g.n),n:g.n,ok:v>=g.n}}
  const G=hoyGames(),ana=G.some(x=>x.an&&x.an.done);return{v:Math.min(G.length,g.n)+(ana?1:0),n:g.n+1,ok:G.length>=g.n&&ana,played:G.length,ana}}
const hoyFrac=()=>{const st=hoy.goals.map(goalSt);return st.reduce((a,x)=>a+x.v/x.n,0)/st.length};
function hoyAdd(k,p){
  if(act&&act.type==='ej'){act.cnt=act.cnt||{};if(act.cnt[act.i])return;act.cnt[act.i]=1}
  if(k==='learn'){rpgEv('learn');rpgGain(6,'Ejercicio o repaso',1)}
  hoyGet();const g=hoy.goals.find(g=>g.k===k);if(!g)return;
  if(k==='puz'&&p&&!matchTh(p,g.th))return;
  hoy.p[k]=(hoy.p[k]||0)+1;saveHoy()}
const rachaFrzOk=d=>!racha.frz||(d-1)-dnum(racha.frz)>=7;
function rachaNow(){
  if(!racha.last)return{cur:0};const d=dnum(today()),L=dnum(racha.last);
  if(L>=d-1)return{cur:racha.cur,today:L===d};
  if(L===d-2&&rachaFrzOk(d))return{cur:racha.cur,rest:true};
  return{cur:0}}
function rachaDone(){
  const d=dnum(hoy.day),L=racha.last?dnum(racha.last):-99;if(L===d)return;
  if(L===d-1)racha.cur++;else if(L===d-2&&rachaFrzOk(d)){racha.cur++;racha.frz=dstr(d-1)}else racha.cur=1;
  racha.best=Math.max(racha.best,racha.cur);racha.last=hoy.day;racha.log[hoy.day]=1;trimLog(racha.log)}
const GNAME={puz:'desafíos',learn:'repaso',game:'partida'};
function hoyCheck(){
  hoyGet();let msg=null;
  for(const g of hoy.goals){const s=goalSt(g);
    if(g.k==='game'&&s.played>=g.n&&!s.ana&&!hoy.ann.g1){hoy.ann.g1=1;msg=g.n>1?'Partidas hechas. Ahora analiza una para tu objetivo de hoy.':'Partida hecha. Ahora analízala para cumplir tu objetivo de hoy.'}
    if(s.ok&&!hoy.ann[g.k]){hoy.ann[g.k]=1;const x=rpgMis(g.k);msg='Misión de hoy cumplida: '+GNAME[g.k]+' ✓'+(x&&rpgOn?` · +${x} XP`:'')}}
  if(!hoy.done&&hoy.goals.every(g=>goalSt(g).ok)){hoy.done=true;rachaDone();const x=rpgMis('all');msg=`¡Misiones de hoy cumplidas!${x&&rpgOn?` +${x} XP más.`:''} Racha: ${racha.cur} ${racha.cur===1?'día':'días'}.`}
  if(msg){saveHoy();toastQ(msg)}}
function goalText(g){
  const s=goalSt(g);
  if(g.k==='puz')return{t:`Haz ${g.n} desafíos${g.th!=='all'?' de '+thName(g.th):''}`,d:(g.weak?`Tu punto débil ahora mismo (${g.weak.toLowerCase()}).`:`Cerca de tu Elo de problemas (${pst.r}).`)+' Cuenta hacerlos con calma, no acertarlos todos.',s};
  if(g.k==='learn'){const R=rutaNext(),dl=deckDue().length;
    if(!dl&&repToday().length)return{t:`Entrena ${g.n} líneas de tu repertorio`,d:'Repasa tus aperturas para jugarlas sin pensar en tus partidas.',s};
    if(dl)return{t:dl>=g.n-s.v?`Repasa ${g.n} errores de tus partidas`:`Repasa tus errores y sigue la Ruta (${g.n})`,d:'Lo que más rápido sube el Elo: no repetir tus propios fallos.',s};
    return{t:R?`Ruta: ${g.n} ${R.t.tipo==='lecciones'?'lecciones':'ejercicios'} de «${R.t.t}»`:`Repasa ${g.n} ejercicios`,d:R?`Lo siguiente de la región ${R.lv}. Ejercicios, lecciones o prácticas: todo cuenta.`:'',s}}
  const lv=coach.elo!=null?`Contra ${PROF[nearestProf(coach.elo)].elo} Elo, tu nivel, sin prisa. `:'Elige un nivel que te cueste pero no te arrolle. ';
  return{t:g.n>1?`Juega ${g.n} partidas y analiza una`:'Juega una partida y analízala',d:lv+(s.played>=g.n?(s.ana?'':'Ya la has jugado: falta el análisis.'):'Revisar tus errores es lo que más enseña.'),s}}
function hoyTip(){
  const d=dnum(today()),past=k=>{const s=dstr(d-k);return racha.log[s]?1:racha.part[s]};
  const prev=[1,2,3].map(past).filter(x=>x!=null),i=[10,20,40].indexOf(hoyMin);
  if(i>0&&prev.length>=2&&prev.every(x=>x<.5))return{t:'Los últimos días no te ha dado tiempo a todo. Mejor poco y cada día que mucho de vez en cuando.',v:[10,20,40][i-1]};
  if(i<2&&[1,2,3,4,5,6,7].every(k=>racha.log[dstr(d-k)]))return{t:'Llevas una semana cumpliéndolo todo. Si te sobra tiempo, puedes subir un poco.',v:[10,20,40][i+1]};
  return null}
const pl2=(n,a,b)=>n+' '+(n===1?a:b);
function hoyCard(sheet){
  hoyGet();const R=rachaNow(),d=dnum(today()),DL='DLMXJVS';
  let wk='';for(let k=6;k>=0;k--){const s=dstr(d-k),wd=DL[new Date((d-k)*864e5).getUTCDay()];
    const c=racha.log[s]?'y':s===racha.frz?'r':k===0?'t':(racha.part[s]>0?'p':'n');
    wk+=`<span class="wd ${c}"><i>${c==='y'?'✓':c==='r'?'–':''}</i>${wd}</span>`}
  let x=`<article class="${sheet?'':'card '}hoyc"><div class="hoyh"><h2 id="hoyT">Misiones de hoy</h2><span class="rch${R.cur?' on':''}"><b>${R.cur}</b> ${R.cur===1?'día':'días'} de racha</span>${sheet?'<button class="xbtn" data-a="hoyclose" aria-label="Cerrar">✕</button>':''}</div><div class="week">${wk}</div>`;
  if(R.rest)x+=`<p class="sub">Ayer fue tu día libre. Cumple hoy y mantienes la racha.</p>`;
  x+=`<div class="topics">${hoy.goals.map(g=>{const G=goalText(g);return`<button class="topic${G.s.ok?' hecho':''}" data-a="hoy" data-k="${g.k}"><span class="tick">${G.s.ok?'✓':G.s.v+'/'+G.s.n}</span><span class="tt">${G.t}<small>${G.d}</small></span>${rpgOn&&rpg?`<span class="xpt">${G.s.ok?'✓ ':''}+${RPG_MIS}</span>`:''}</button>`}).join('')}</div>`;
  if(hoy.done)x+=`<p class="okm" style="margin-top:10px">¡Hecho por hoy! Mañana, más.</p>`;
  x+=rpgWeekRow();
  x+=`<p class="lab" style="margin-top:14px">Tiempo al día</p><div class="seg" id="segHoy">${[10,20,40].map(v=>`<button data-a="hoymin" data-v="${v}" class="${v===hoyMin?'on':''}">${v} min</button>`).join('')}</div>`;
  x+=`<p class="sub" style="margin-top:6px">${hoyMin===10?'Desafíos y repaso. Para una partida necesitas algo más de rato.':hoyMin===20?'Desafíos, repaso y una partida analizada.':'Más desafíos y repaso, y dos partidas.'} Un día libre a la semana no rompe la racha.${racha.best>1?' Mejor racha: '+pl2(racha.best,'día','días')+'.':''}</p>`;
  const tip=hoyTip();if(tip)x+=`<div class="tipbox"><p class="ln">${tip.t}</p><button class="btn" data-a="hoymin" data-v="${tip.v}">Cambiar a ${tip.v} min</button></div>`;
  return x+`</article>`}
let hoyOpen=false,hoyFocus=null;
function hoySheet(){const d=$('hoyDlg');if(!d)return;d.hidden=!hoyOpen;document.body.classList.toggle('noscroll',hoyOpen);if(hoyOpen){const h='<div class="grab" aria-hidden="true"></div>'+hoyCard(true);if(h!==hoySheet.last){$('hoyIn').innerHTML=h;hoySheet.last=h}}else hoySheet.last=null}
function hoyShow(v){if(v===hoyOpen)return;hoyOpen=v;if(v)hoyFocus=document.activeElement;render();
  if(v){const x=document.querySelector('#hoyIn .xbtn');if(x)x.focus()}else if(hoyFocus&&hoyFocus.focus)hoyFocus.focus()}
function hoyPill(){
  const e=$('hoyPill');if(!e)return;hoyGet();const st=hoy.goals.map(goalSt),ok=st.filter(x=>x.ok).length,f=hoyFrac(),R=rachaNow(),C=2*Math.PI*15;
  e.innerHTML=`<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="rb"/>${f>0?'':'<!--'}<circle cx="18" cy="18" r="15" class="rf${hoy.done?' ok':''}" stroke-dasharray="${(C*f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 18 18)"/>${f>0?'':'-->'}</svg><b class="pn">${hoy.done?'✓':ok+'/'+st.length}</b> <span>${R.cur?'racha '+R.cur:'misiones'}</span><span class="vh">: misiones de hoy, ${ok} de ${st.length} cumplidas${R.cur?'. Racha de '+pl2(R.cur,'día','días'):''}</span>`;e.removeAttribute('aria-label')}
function hoyLine(){
  if(!act||act.type!=='ej')return'';const k=act.kind==='reto'?'puz':['repaso','tema','examen'].includes(act.kind)?'learn':null;if(!k||!hoy)return'';
  const g=hoy.goals.find(g=>g.k===k);if(!g)return'';if(k==='puz'&&act.puz&&!matchTh(act.puz,g.th))return'';const s=goalSt(g);
  return `<p class="sub hoyl">${s.ok?'Misión de hoy cumplida ✓':`Misión de hoy: ${s.v} de ${s.n}`}</p>`}
function hoyGo(k){
  window.scrollTo({top:0,behavior:'smooth'});const g=hoy.goals.find(g=>g.k===k);if(!g)return;
  if(k==='puz'){retoTh=g.th;store.set('retoTh',retoTh);startReto();return}
  if(k==='learn'){if(deckDue().length){startDeck();return}if(repToday().length){startRepTrain(repToday());return}const R=rutaNext();if(R)startTopic(R.lv,R.t.id);else startReto();return}
  if(tab==='play'&&!act&&game&&!over&&moves.length>(game.base||0)){toast('Ya estás jugando: termina esta partida y luego analízala.');return}
  const pend=hoyGames().find(x=>!x.an||!x.an.done);if(pend&&!hoyGames().some(x=>x.an&&x.an.done)){openReview(pend);return}
  if(store.get('cur',null)&&resumeCur())return;
  if(duo){duo=false;store.set('duo',false)}
  if(coach.elo!=null){prof=nearestProf(coach.elo);saveCfg()}newGame()}

// ---------- modo aventura: experiencia, niveles, títulos, misiones, regiones con jefe y equipo ----------
// El nivel mide la constancia y el trabajo; la fuerza de verdad la sigue midiendo el Elo.
const RPG_MAX=50,RPG_CAP=400,RPG_MIS=30,RPG_MALL=60,RPG_WK=300,RPG_JEFE=300;
const lvXP=L=>L<=1?0:Math.round(80*Math.pow(L-1,1.75));
const fmtN=n=>Math.round(n).toLocaleString('es-ES');
const RPG_T=[[1,'Aprendiz'],[5,'Aspirante'],[10,'Escudero','Escudera'],[15,'Jinete'],[20,'Paladín','Paladina'],[25,'Alfil del reino'],[30,'Guardián de la torre','Guardiana de la torre'],[35,'Estratega'],[40,'Campeón','Campeona'],[45,'Sabio del tablero','Sabia del tablero'],[50,'Leyenda']];
const RPG_PC=L=>L>=45?'k':L>=35?'q':L>=30?'r':L>=25?'b':L>=10?'n':'p';
const RPG_TIER=L=>L>=45?['#5b3fa3','#f3d77a']:L>=30?['#b8901c','#fff6d5']:L>=15?['#7d8794','#f4f6f8']:['#9c6236','#f6dcc2'];
const REG=[
  {n:1,nm:'Pradera de los Peones',c:'Pradera',a:'la',jefe:'lucia',tit:['Héroe de la Pradera','Heroína de la Pradera'],rw:['frm','prad']},
  {n:2,nm:'Bosque de las Tácticas',c:'Bosque',a:'el',jefe:'nora',tit:['Cazador del Bosque','Cazadora del Bosque'],rw:['tab','otono']},
  {n:3,nm:'Desfiladero del Cálculo',c:'Desfiladero',a:'el',jefe:'sofia',tit:['Señor del Desfiladero','Señora del Desfiladero'],rw:['frm','cobre']},
  {n:4,nm:'Fortaleza de la Estrategia',c:'Fortaleza',a:'la',jefe:'elena',tit:['Conquistador de la Fortaleza','Conquistadora de la Fortaleza'],rw:['tab','hielo']},
  {n:5,nm:'Cumbre de los Maestros',c:'Cumbre',a:'la',jefe:'victor',tit:['Rey de la Cumbre','Reina de la Cumbre'],rw:['pcs','mith']}];
const regDe=J=>(J.a==='el'?'del ':'de la ')+J.c;
const RIV_F={pepa:1,lucia:1,nora:1,sofia:1,elena:1};
const RWK={tab:'Tablero',pcs:'Piezas',frm:'Marco',tit:'Título'};
const RWD={
  tab:[{id:'clas',n:'Clásico',lv:1,c:['#efd9b4','#a8774f']},{id:'bosq',n:'Bosque',lv:3,c:['#eeeed2','#769656']},{id:'mar',n:'Mar',lv:6,c:['#dee3e6','#8ca2ad']},
    {id:'arena',n:'Arena',lv:9,c:['#f3e4c7','#c39b6b']},{id:'marm',n:'Mármol',lv:12,c:['#ebebe8','#a3a29c']},{id:'coral',n:'Coral',lv:16,c:['#f6e2d8','#c47e6c']},
    {id:'lav',n:'Lavanda',lv:20,c:['#ebe5f3','#9a87bb']},{id:'noche',n:'Noche',lv:25,c:['#cfd6e0','#74849b']},{id:'jade',n:'Jade',lv:30,c:['#e2efe6','#5f9b7c']},
    {id:'real',n:'Real',lv:40,c:['#f1e7cf','#8a6b9f']},{id:'otono',n:'Otoño',reg:2,c:['#f4e1c6','#b9733f']},{id:'hielo',n:'Hielo',reg:4,c:['#edf5f8','#7ea6bd']}],
  pcs:[{id:'clas',n:'Clásicas',lv:1,w:['#fbf6ea','#2a1a10','#2a1a10'],b:['#2b2019','#0d0805','#efe3cc']},{id:'mad',n:'Madera',lv:7,w:['#f1d9ad','#3a2414','#3a2414'],b:['#6e4528','#1c1009','#f3dcb2']},
    {id:'tinta',n:'Tinta',lv:14,w:['#f4f7fb','#1d2b3d','#1d2b3d'],b:['#22395a','#0b1420','#e3ecf7']},{id:'rubi',n:'Rubí',lv:22,w:['#fbf3ea','#3b1d1d','#3b1d1d'],b:['#7b1f2c','#2a070c','#f8dede']},
    {id:'oro',n:'Oro y ébano',lv:35,w:['#f5df97','#4a3410','#4a3410'],b:['#1d1916','#000','#e7c35f']},{id:'mith',n:'Plata y noche',reg:5,w:['#eef2f6','#2a3442','#2a3442'],b:['#36404e','#0e141b','#dfe7ef']}],
  frm:[{id:'mad',n:'Madera',lv:1,g:'linear-gradient(145deg,#6a452b,#3b2415)'},{id:'nogal',n:'Nogal',lv:4,g:'linear-gradient(145deg,#4b2f1d,#1f120a)'},
    {id:'piedra',n:'Piedra',lv:11,g:'linear-gradient(145deg,#8f8b83,#4f4b45)'},{id:'hierro',n:'Hierro',lv:18,g:'linear-gradient(145deg,#5d6672,#262b32)'},
    {id:'plata',n:'Plata',lv:28,g:'linear-gradient(145deg,#e1e5ea,#8d949d)'},{id:'oro',n:'Oro',lv:45,g:'linear-gradient(145deg,#f0cd68,#8b6416)'},
    {id:'leyenda',n:'Leyenda',lv:50,g:'linear-gradient(145deg,#4a3384,#150c30)'},{id:'prad',n:'Pradera',reg:1,g:'linear-gradient(145deg,#77a356,#365424)'},
    {id:'cobre',n:'Cobre',reg:3,g:'linear-gradient(145deg,#c27a4a,#5e2f16)'},{id:'torre',n:'Torre',maz:1,g:'linear-gradient(145deg,#6b5a8e,#2a2140)'}]};
let rpg=store.get('rpg',null),rpgOn=store.get('rpgOn',true)!==false,rpgQuiet=/[?&]test\b/.test(location.search),jefePend=null;
const rpgNew=()=>({xp:0,snap:null,dd:'',dx:0,log:[],ev:{},eq:{tab:'clas',pcs:'clas',frm:'mad',tit:''},g:'m',name:'',jefes:{},q:[],md:{},wk:null,ana:[],tip:0,ini:0,gl:null});
if(rpg&&typeof rpg==='object'&&typeof rpg.xp==='number'&&isFinite(rpg.xp)){const B=rpgNew();rpg=Object.assign(B,rpg);
  for(const k of['ev','eq','jefes','md'])if(!rpg[k]||typeof rpg[k]!=='object'||Array.isArray(rpg[k]))rpg[k]=rpgNew()[k];
  for(const k of['log','q','ana'])if(!Array.isArray(rpg[k]))rpg[k]=[];rpg.eq=Object.assign(rpgNew().eq,rpg.eq)}
else rpg=null;
const rpgSave=()=>{if(rpg)store.set('rpg',rpg)};
function rpgLv(x){if(x==null)x=rpg?rpg.xp:0;let L=1;while(L<RPG_MAX&&x>=lvXP(L+1))L++;const a=lvXP(L),b=L<RPG_MAX?lvXP(L+1):a;
  return{lv:L,in:x-a,need:b-a,f:L>=RPG_MAX?1:(x-a)/(b-a)}}
const rpgGi=()=>rpg&&rpg.g==='f'?1:0;
function rpgTitleOf(L){let t=RPG_T[0];for(const x of RPG_T)if(L>=x[0])t=x;return t[1+rpgGi()]||t[1]}
function rpgTits(){return[{id:'',n:'Según tu nivel',lv:1,auto:1}].concat(RPG_T.map(t=>({id:'t'+t[0],n:t[1+rpgGi()]||t[1],lv:t[0]})),REG.map(r=>({id:'r'+r.n,n:r.tit[rpgGi()],reg:r.n})),[{id:'maz',n:rpgGi()?'Señora de la Torre':'Señor de la Torre',maz:1}])}
const rpgHas=it=>!!rpg&&(it.maz?mazRec.wins>0:it.reg?!!rpg.jefes[it.reg]:rpgLv().lv>=(it.lv||1));
function rwList(k){return k==='tit'?rpgTits():RWD[k]}
function rwFind(k,id){const L=rwList(k),it=L.find(x=>x.id===id);return it&&rpgHas(it)?it:L[0]}
function rpgTitle(){return rpg&&rpg.eq.tit?rwFind('tit',rpg.eq.tit).n.replace('Según tu nivel',rpgTitleOf(rpgLv().lv)):rpgTitleOf(rpgLv().lv)}
// lo que llevas puesto: colores del tablero, de las piezas y el marco
function rpgApply(){
  let css='';if(rpg){const T=rwFind('tab',rpg.eq.tab),P=rwFind('pcs',rpg.eq.pcs),F=rwFind('frm',rpg.eq.frm);
    if(T.id!=='clas')css+=`:root{--lt:${T.c[0]};--dk:${T.c[1]}}`;
    if(P.id!=='clas')css+=`.pc.w{--pf:${P.w[0]};--ps:${P.w[1]};--pd:${P.w[2]}}.pc.b{--pf:${P.b[0]};--ps:${P.b[1]};--pd:${P.b[2]}}`;
    if(F.id!=='mad')css+=`.frame,.rpgfr{background:${F.g}}`}
  let s=$('rpgSt');if(!s){s=document.createElement('style');s.id='rpgSt';document.head.appendChild(s)}if(s.textContent!==css)s.textContent=css}
// ganar experiencia. «grind»: lo que se puede repetir sin fin (desafíos, partidas, ejercicios, series);
// a partir de RPG_CAP en un día rinde la mitad, y desde el doble, la cuarta parte. Misiones, exámenes, logros y jefes, siempre enteros.
function rpgGain(n,t,grind,k){
  if(!rpg||!(n>0))return 0;const d=today();if(rpg.dd!==d){rpg.dd=d;rpg.dx=0}
  if(grind){const m=rpg.dx<RPG_CAP?1:rpg.dx<2*RPG_CAP?.5:.25;n=Math.max(1,Math.round(n*m));rpg.dx+=n}
  n=Math.round(n);const L0=rpgLv().lv;rpg.xp+=n;ligGain(n);const L1=rpgLv().lv;
  const h=rpg.log[0];if(h&&h.t===t&&h.d===d){h.n+=n;h.k=(h.k||1)+(k||1)}else{rpg.log.unshift({d,t,n,k:k||1});rpg.log=rpg.log.slice(0,24)}
  if(L1>L0){const q=rpg.q.find(x=>x.k==='lv');if(q)q.to=L1;else rpg.q.push({k:'lv',from:L0,to:L1})}
  if(!rpg.tip&&rpgOn&&!rpgQuiet){rpg.tip=1;setTimeout(()=>toastQ('Has ganado experiencia: toca tu nivel, arriba, para ver tu personaje.'),2800)}
  rpgSave();const cn=typeof casEarn==='function'?casEarn(n):0;rpgFx(n,cn);return n}
const rpgEv=(k,d)=>{if(rpg){rpg.ev[k]=(rpg.ev[k]||0)+(d||1);rpgSave()}};
// «+12 XP» que sube desde tu nivel (o desde la esquina si la cabecera no se ve)
function rpgFx(n,cn){if(!rpgOn)return;rpgFx.n=(rpgFx.n||0)+n;rpgFx.c=(rpgFx.c||0)+(cn||0);clearTimeout(rpgFx.t);
  rpgFx.t=setTimeout(()=>{const e=$('lvPill'),v=rpgFx.n,vc=rpgFx.c;rpgFx.n=0;rpgFx.c=0;if(!e||e.hidden||!e.offsetParent)return;const r=e.getBoundingClientRect(),off=r.bottom<8;
    const s=document.createElement('span');s.className='xpfx';s.setAttribute('aria-hidden','true');s.innerHTML='+'+v+' XP'+(vc?' · +'+vc+' <span class="coin"></span>':'');
    s.style.left=(off?window.innerWidth-52:r.left+r.width/2)+'px';s.style.top=(off?10:r.bottom+2)+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),1800);
    e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')},90)}
// contadores que ya guardaba la app: se compara con la última foto y se da experiencia por lo nuevo
const RPG_W={top:[30,'Tema de la Ruta'],ex:[75,'Examen de región'],fin:[20,'Estrella de finales'],log:[40,'Logro'],ser:[10,'Serie de entrenamiento',1],
  ses:[50,'Sesión de 10 minutos'],riv:[60,'Rival de la liga vencido'],hist:[20,'Partida histórica'],estr:[20,'Estructura de peones']};
const finStarN=()=>FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0);
function rpgCnt(){let ex=0;for(const k in prog.ex){const e=prog.ex[k]||{};ex+=(e.p?1:0)+(e.g?1:0)}
  return{top:Object.keys(prog.t).length,ex,fin:finStarN(),log:logP?Object.keys(logP).length:0,
    ser:(cmbRec.n||0)+(valRec.n||0)+(rushRec.n||0)+VB_M.reduce((a,[k])=>a+((vbRec[k]&&vbRec[k].n)||0),0)+(amzRec.n||0),
    ses:sesRec.n||0,riv:rivBeatN(),hist:Object.keys(histB).length,estr:Object.keys(estrB).length}}
// la primera vez: experiencia por todo lo que ya habías hecho, para no empezar de cero
function rpgInit(){
  rpg=rpgNew();const c=rpgCnt();let x=0;for(const k in RPG_W)x+=(c[k]||0)*RPG_W[k][0];
  x+=(pst.ok||0)*10+(coach.w||0)*40+(coach.d||0)*20+(coach.l||0)*8+Object.keys(doneLines).length*6+Object.keys(racha.log||{}).length*RPG_MALL+tourH.length*60;
  for(const k in varRec){const R=varRec[k]||{};x+=(R.w||0)*30+(R.d||0)*15+(R.l||0)*6}
  rpg.snap=c;rpg.xp=Math.round(x);rpg.ini=rpg.xp;rpg.dd=today();
  if(rpg.xp>0){rpg.q.push({k:'ini'});rpg.tip=1;rpg.log=[{d:today(),t:'Lo que ya habías hecho',n:rpg.xp,k:1}]}
  rpgSave()}
function rpgSync(){
  if(!rpg){rpgInit();rpgApply();return}
  const c=rpgCnt(),s=rpg.snap||{};let ch=!rpg.snap;
  for(const k in RPG_W){const d=(c[k]||0)-(s[k]||0);if(d)ch=true;
    if(d>0){const W=RPG_W[k];rpgGain(d*W[0],W[1],W[2],d);if(k==='fin'||k==='ser'||k==='ses')rpg.ev[k]=(rpg.ev[k]||0)+d}}
  if(ch){rpg.snap=c;rpgSave()}rpgWeek()}
// desafíos: más si el problema es difícil para tu Elo de problemas; los repetidos, casi nada
function rpgPuz(p,r0,rep){return rpgGain(rep?2:Math.max(4,Math.min(25,10+(p.r-r0)/25)),'Desafío resuelto',1)}
// partidas: ganar a alguien más fuerte da más; las muy cortas no dan nada (así no se puede abandonar para farmear)
function rpgGame(res,nm,G){
  if(!rpg||nm<10)return 0;const opp=+G.opp||1000,me=coach.elo!=null?coach.elo:opp;
  let x=res==='w'?40+Math.max(-30,Math.min(60,(opp-me)/10)):res==='d'?20+Math.max(-12,Math.min(30,(opp-me)/20)):8;
  if(G.var)x*=.8;else if(G.aids)x*=.5;if(G.from||G.odds)x*=.5;
  rpgEv('game');if(res==='w')rpgEv('win');
  return rpgGain(x,res==='w'?'Partida ganada':res==='d'?'Partida en tablas':'Partida jugada',1)}
function rpgAna(id){if(!rpg||rpg.ana.includes(id))return;rpg.ana=[id].concat(rpg.ana).slice(0,80);rpgEv('ana');rpgGain(10,'Partida analizada',1)}
function rpgMis(k){if(!rpg)return 0;const d=today();if(rpg.md.d!==d)rpg.md={d};if(rpg.md[k])return 0;rpg.md[k]=1;if(k==='all')rpgEv('hoy');
  return rpgGain(k==='all'?RPG_MALL:RPG_MIS,k==='all'?'Todas las misiones de hoy':'Misión de hoy')}
// misión de la semana: una cada semana (de lunes a domingo), por turnos
const WKM=[
  {id:'puz',n:30,t:'Resuelve 30 desafíos',d:'En Desafíos o con el problema del día: cuenta cada desafío que terminas.'},
  {id:'learn',n:25,t:'Completa 25 ejercicios o repasos',d:'De la Ruta, los finales, tus errores o tu repertorio.'},
  {id:'game',n:5,t:'Termina 5 partidas contra la máquina',d:'De al menos 10 jugadas: partida normal, rivales o torneo.'},
  {id:'ana',n:3,t:'Analiza 3 de tus partidas',d:'Abre el análisis de una partida al terminarla o desde el Entrenador.'},
  {id:'ser',n:6,t:'Juega 6 series de entrenamiento',d:'Visión del tablero, ¿Cuál es mejor?, Adivina la valoración o Contrarreloj.'},
  {id:'hoy',n:4,t:'Cumple tus misiones de hoy 4 días',d:'Cuatro días distintos de esta semana.'},
  {id:'win',n:3,t:'Gana 3 partidas',d:'Contra la máquina o tus rivales, de al menos 10 jugadas.'},
  {id:'fin',n:4,t:'Gana 4 estrellas nuevas en finales',d:'En la escuela de finales de la Ruta.'}];
const wkNum=()=>Math.floor((dnum(today())+3)/7);
const wkOk=M=>M.id!=='fin'||FIN.length*3-finStarN()>=M.n;
function rpgWeek(){
  if(!rpg)return null;const n=wkNum();
  if(!rpg.wk||rpg.wk.n!==n){const i=n%WKM.length;let M=WKM[i];for(let j=1;j<WKM.length&&!wkOk(M);j++)M=WKM[(i+j)%WKM.length];
    rpg.wk={n,id:M.id,base:Object.assign({},rpg.ev),done:''};rpgSave()}
  const M=WKM.find(m=>m.id===rpg.wk.id)||WKM[0],v=Math.max(0,Math.min(M.n,(rpg.ev[M.id]||0)-(rpg.wk.base[M.id]||0)));
  if(v>=M.n&&!rpg.wk.done){rpg.wk.done=today();rpgSave();const x=rpgGain(RPG_WK,'Misión de la semana');if(rpgOn)toastQ(`¡Misión de la semana cumplida! +${x} XP`)}
  return{M,v,done:!!rpg.wk.done,left:7-((dnum(today())+3)%7)}}
function rpgWeekRow(){
  const W=rpgOn&&rpgWeek();if(!W)return'';const{M,v,done,left}=W;
  return `<div class="wkm${done?' done':''}"><div class="wkh"><b>Misión de la semana</b><span>${done?'¡Cumplida!':left===1?'Último día':`Quedan ${left} días`}</span></div>
    <p class="wkt">${M.t}</p><p class="sub">${M.d}</p><div class="xpb sm" role="progressbar" aria-label="Misión de la semana" aria-valuemin="0" aria-valuemax="${M.n}" aria-valuenow="${v}"><i style="width:${(100*v/M.n).toFixed(1)}%"></i></div>
    <p class="wkf"><span>${v} de ${M.n}</span><span class="xpt">${done?'✓ ':''}+${RPG_WK} XP</span></p></div>`}
// jefes de región: un rival de la liga, más fuerte que el examen. Hay que ganarle sin deshacer ni pistas.
function jefeGo(n){
  const J=REG[n-1],lv=LEVELS.find(l=>l.n===n);if(!J||!lv)return;
  if(!levelStats(lv).examOk){toast('Primero aprueba el examen de la región.');return}
  rpgShow(false);if(duo){duo=false;store.set('duo',false)}jefePend=n;newGame();window.scrollTo({top:0,behavior:'smooth'})}
function rpgJefe(n,res,clean){
  const J=REG[n-1];if(!J||!rpg)return;const won=res==='w'&&clean,first=won&&!rpg.jefes[n];
  game.jefeEnd={n,res,won,first};
  if(first){rpg.jefes[n]=today();rpgGain(RPG_JEFE,'Jefe vencido: '+J.c);rpg.q.push({k:'jefe',n});rpgSave();if(typeof casTreasure==='function')casTreasure(n)}}
// novedades que trae subir del nivel «a» al «b»
function rpgUnl(a,b){const out=[];for(const k of['tab','pcs','frm'])for(const it of RWD[k])if(!it.reg&&!it.maz&&it.lv>a&&it.lv<=b)out.push([k,it]);
  for(const it of rpgTits())if(!it.reg&&!it.maz&&!it.auto&&it.lv>a&&it.lv<=b)out.push(['tit',it]);return out}
// muestras de color del equipo
function pcSw(p,it,c){const v=it[c]||RWD.pcs[0][c];return `<svg class="pc ${c}" viewBox="3.5 2 38 38" style="--pf:${v[0]};--ps:${v[1]};--pd:${v[2]}" aria-hidden="true"><use href="#pc-${p}"/></svg>`}
function rwSw(k,it){
  if(k==='tab')return `<i class="sw swt" style="--a:${it.c[0]};--b:${it.c[1]}" aria-hidden="true"></i>`;
  if(k==='pcs')return `<i class="sw swp" aria-hidden="true">${pcSw('n',it,'w')}${pcSw('n',it,'b')}</i>`;
  if(k==='frm')return `<i class="sw swf" style="background:${it.g}" aria-hidden="true"><b></b></i>`;
  return `<i class="sw swl" aria-hidden="true">${it.auto?'Aa':'❦'}</i>`}
const rwChip=([k,it])=>`<span class="rwc">${rwSw(k,it)}<span><small>${RWK[k]}</small>${it.n}</span></span>`;
// escudo con la pieza de tu rango y el número de nivel
function rpgEmb(L,s){const T=RPG_TIER(L);
  return `<svg class="emb" width="${s}" height="${Math.round(s*1.125)}" viewBox="0 0 64 72" aria-hidden="true"><path d="M32 2 60 11.5V36c0 17.5-12.4 28.6-28 34C16.4 64.6 4 53.5 4 36V11.5Z" fill="${T[0]}"/><path d="M32 2 60 11.5V36c0 17.5-12.4 28.6-28 34Z" fill="#000" opacity=".12"/>
    <path d="M32 7.5 55 15.4V36c0 14.4-10.2 23.7-23 28.4C19.2 59.7 9 50.4 9 36V15.4Z" fill="none" stroke="${T[1]}" stroke-opacity=".6" stroke-width="1.5"/>
    <svg x="14" y="10" width="36" height="36" viewBox="3.5 2 38 38" style="--pf:${T[1]};--ps:rgba(20,12,6,.7);--pd:rgba(20,12,6,.7)"><use href="#pc-${RPG_PC(L)}"/></svg>
    <path d="M12 47.5h40l-3.5 8.5h-33Z" fill="rgba(15,10,5,.45)"/><text x="32" y="54.4" text-anchor="middle" class="embn">${L}</text></svg>`}
// ---------- cabecera: tu nivel ----------
function lvPill(){
  const e=$('lvPill');if(!e)return;e.hidden=!rpgOn||!rpg;if(e.hidden)return;const P=rpgLv(),C=2*Math.PI*15;
  const h=`<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="rb"/>${P.f>0?`<circle cx="18" cy="18" r="15" class="rf" stroke-dasharray="${(C*P.f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 18 18)"/>`:''}</svg><b class="pn ph">${casHead(24)}</b><span>nivel ${P.lv}</span>${casChestOk()?'<i class="pdot" aria-hidden="true"></i>':''}<span class="vh">: tu personaje y tu castillo, ${rpgTitle()}.${casChestOk()?' Tienes el cofre del día sin abrir.':''} ${P.lv<RPG_MAX?`${fmtN(P.in)} de ${fmtN(P.need)} puntos de experiencia para el nivel ${P.lv+1}.`:'Nivel máximo.'}</span>`;
  if(h!==e.dataset.h){e.innerHTML=h;e.dataset.h=h}}
// ---------- el dibujo de tus dragones y de tu castillo ----------
// Todo vectorial y a mano: una luz que viene de arriba a la izquierda (degradados), contorno del color del dragón más
// oscuro y las mismas posiciones de siempre (sombreros, adornos de cada especie, el nido…).
const artHex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#4fa65b';
function artMix(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(artHex(h).slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const artL=(c,t)=>artMix(c,'#ffffff',t),artD=(c,t)=>artMix(c,'#000000',t);
let artN=0;const artId=()=>'d'+(++artN).toString(36);
// el huevo
function casEgg(sz,c,id){const ol='#9c845a';
  return`<svg class="dragon egg" viewBox="0 0 60 60" width="${sz}" height="${sz}" aria-hidden="true"><defs><radialGradient id="${id}e" cx="23" cy="20" r="34" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="#f2e7cd"/><stop offset="1" stop-color="#d6c29a"/></radialGradient></defs>
    <ellipse cx="30" cy="55" rx="15" ry="3.4" fill="rgba(0,0,0,.16)"/>
    <path d="M30 7.5c11 0 18.5 18 18.5 29.5S40.3 54.5 30 54.5 11.5 48.5 11.5 37 19 7.5 30 7.5z" fill="url(#${id}e)" stroke="${ol}" stroke-width="1.5"/>
    <g fill="${c}" stroke="${artD(c,.35)}" stroke-width=".9"><path d="M22 24.5c2.6-1.6 5.6.6 5 3.4-.6 2.6-4.4 3.2-5.8 1.2-1-1.4-.8-3.6.8-4.6z"/><path d="M35 34c3.4-1.6 6.6 1.4 5.6 4.6-1 3.2-5.6 3.6-7.2 1-1-1.8-.4-4.6 1.6-5.6z"/><circle cx="26.5" cy="44" r="2.6"/><circle cx="37.5" cy="21.5" r="1.8"/><circle cx="19.5" cy="36" r="2"/></g>
    <ellipse cx="22.5" cy="18" rx="2.6" ry="5" fill="#fff" opacity=".65" transform="rotate(-24 22.5 18)"/></svg>`}
// o: otro dragón (de tu colección): {st: etapa, col: color, dec: adorno de su especie}
function casDragon(sz,happy,fit,o){o=o||{};const s=o.st!=null?o.st:casStage(),c=artHex(o.col||casCol()),H=o.hat!=null?o.hat:o.st!=null?'':cas.pet.hat,id=artId();
  if(!s)return casEgg(sz,c,id);
  const k=fit?1:[0,.62,.74,.86,.95,1][s],big=s>=5,adult=s>=4,wing=s>=2;
  const sad=happy==='sad';if(sad)happy=false;
  const ol=artD(c,.5),sh=artD(c,.28),sw=`stroke="${ol}" stroke-width="1.3" stroke-linejoin="round"`,B=`url(#${id}b)`,W=`url(#${id}w)`,V=`url(#${id}v)`,Hh=`url(#${id}h)`;
  const ice=o.dec==='ice',spF=ice?'#e6f6ff':'#f3d896',spS=ice?'#76a9cd':ol;
  const rx=big?22:18,ry=big?17:15,hr=s>=3?15:16,ws=[0,0,.72,.95,1.12,1.36][s];
  // las crestas del lomo: triángulos que salen del contorno del cuerpo (la base queda escondida detrás)
  const spike=(a,L)=>{a*=Math.PI/180;const px=46+rx*Math.cos(a),py=56+ry*Math.sin(a);let nx=Math.cos(a)/rx,ny=Math.sin(a)/ry;const n=Math.hypot(nx,ny);nx/=n;ny/=n;
    const tx=-ny,ty=nx,b=ice?3.2:2.8;L*=ice?1.5:1;return`M${(px-tx*b-nx).toFixed(1)} ${(py-ty*b-ny).toFixed(1)}L${(px+nx*L).toFixed(1)} ${(py+ny*L).toFixed(1)}L${(px+tx*b-nx).toFixed(1)} ${(py+ty*b-ny).toFixed(1)}Z`};
  const L=adult?5.5:4.5,spikes=[252,230,208,188].slice(0,s>=3?4:3).map(a=>spike(a,L)).join('');
  // y dos en la nuca
  const nape=[198,218].map((a,i)=>{a*=Math.PI/180;const px=57+hr*Math.cos(a),py=32+hr*Math.sin(a),nx=Math.cos(a),ny=Math.sin(a),tx=-ny,ty=nx,b=2.6,l=(adult?5:4)-i*.6;
    return`M${(px-tx*b-nx).toFixed(1)} ${(py-ty*b-ny).toFixed(1)}L${(px+nx*l).toFixed(1)} ${(py+ny*l).toFixed(1)}L${(px+tx*b-nx).toFixed(1)} ${(py+ty*b-ny).toFixed(1)}Z`}).join('');
  const wingP='M0 0C-6-12-14-22-26-28C-25-22-27-17-30-12C-24-12-21-9-20-4C-15-6-10-4-8 1Z',wingR='M0 0L-26-28M-1.5-1L-30-12M-3 0L-20-4';
  const eye=happy?`<path d="M55.6 30.4q4.6-5.4 9.4 0" stroke="#2b1d14" stroke-width="2.3" fill="none" stroke-linecap="round"/>`
    :`<ellipse cx="60.3" cy="29.6" rx="4.7" ry="5.3" fill="#fff" stroke="${ol}" stroke-width="1"/><circle cx="${sad?61:61.4}" cy="${sad?31.4:30.2}" r="3.4" fill="#2b1d14"/><circle cx="${sad?62:62.5}" cy="${sad?30:28.8}" r="1.25" fill="#fff"/><circle cx="60.3" cy="31.8" r=".6" fill="#fff" opacity=".8"/>`;
  const brow=sad?`<path d="M55.4 23.4l9.6 3.2" stroke="${ol}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`:happy?'':`<path d="M55.6 24.6q4.6-2.8 9.6-.4" stroke="${ol}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  const mouth=sad?`<path d="M65.2 45.2q4.2-2.8 8.6 0" stroke="${ol}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
    :happy?`<path d="M64.6 42.4q4.6 6 9.4 0z" fill="#7a2c2c" stroke="${ol}" stroke-width="1.1" stroke-linejoin="round"/><path d="M66.6 45q2.6 1.8 5 0" fill="#e8787a"/><path d="M69.4 42.6l1.2 2 1.1-2z" fill="#fff"/>`
    :`<path d="M65 43.4q4.4 2.8 8.8 0" stroke="${ol}" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M70 43.9l1.1 2 1.1-2.1z" fill="#fff" stroke="${ol}" stroke-width=".5"/>`;
  const hO=`stroke="#7a1f1f" stroke-width="1" stroke-linejoin="round"`;
  const hat=H==='h-gorro'?`<path d="M38.5 14q7.5-15 17 0z" fill="#d4523f" ${hO}/><path d="M42 9q4-3 9 0" stroke="#e8786a" stroke-width="1.4" fill="none"/><circle cx="47" cy="3.2" r="3.2" fill="#fff" stroke="#c9b9a6" stroke-width=".8"/><rect x="37" y="11.4" width="19.6" height="4.6" rx="2.3" fill="#fff" stroke="#c9b9a6" stroke-width=".8"/>`
    :H==='h-mago'?`<path d="M36.5 15l10-23 10 23z" fill="#3b3fa3" stroke="#22256b" stroke-width="1" stroke-linejoin="round"/><path d="M40.5 10.5l12 0" stroke="#5257c4" stroke-width="2"/><circle cx="44.5" cy="4" r="1.4" fill="#ffd54a"/><path d="M50 9.6l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="#ffd54a"/><ellipse cx="46.5" cy="15.2" rx="13.5" ry="3.2" fill="#2c2f80" stroke="#1c1e5a" stroke-width=".8"/>`
    :H==='h-corona'?`<path d="M37 14.5l2-10.5 5 6.2 3-8.4 3 8.4 5-6.2 2 10.5z" fill="#f2c230" stroke="#9c7210" stroke-width="1" stroke-linejoin="round"/><rect x="37" y="12.6" width="20" height="2.6" rx="1" fill="#e0a91e" stroke="#9c7210" stroke-width=".7"/><circle cx="47" cy="9.6" r="1.6" fill="#d4523f"/><circle cx="41.4" cy="11" r="1" fill="#3f7fd8"/><circle cx="52.6" cy="11" r="1" fill="#3f7fd8"/>`
    :H==='h-pirata'?`<path d="M34.5 14.6q12.5-16 25 0q-12.5-4.4-25 0z" fill="#23232b" stroke="#000" stroke-width="1" stroke-linejoin="round"/><path d="M33 14.4q14-5 28 0l-1.4 2.2q-12.6-4-25.2 0z" fill="#33333d" stroke="#000" stroke-width=".8"/><circle cx="47" cy="8.6" r="2.4" fill="#fff"/><path d="M45.2 11.6l3.6 0M45.6 10.8l2.8 2.2M48.4 10.8l-2.8 2.2" stroke="#fff" stroke-width=".8"/><path d="M36.5 12.6q10.5-3.6 21 0" stroke="#d9a520" stroke-width=".8" fill="none"/>`
    :H==='h-lazo'?`<path d="M47 11.4l-9-5.4v10.6zM47 11.4l9-5.4v10.6z" fill="#ff7fae" stroke="#b8436f" stroke-width="1" stroke-linejoin="round"/><circle cx="47" cy="11.4" r="2.6" fill="#ff5c95" stroke="#b8436f" stroke-width=".9"/>`
    :H==='h-laurel'?`<path d="M37 14q10 4 20 0" stroke="#4f8a3a" stroke-width="1.4" fill="none"/>${[38.5,42,45.5,49,52.5,56].map((x,i)=>`<ellipse cx="${x}" cy="${13.6-(i===2||i===3?0:.8)}" rx="2.2" ry="1.2" transform="rotate(${i<3?-30:30} ${x} 13.4)" fill="#6dbb52" stroke="#3f7a2e" stroke-width=".6"/>`).join('')}`
    :H==='h-halo'?`<ellipse cx="47" cy="5" rx="10" ry="3" fill="none" stroke="#f2c230" stroke-width="2.4"/><ellipse cx="47" cy="5" rx="10" ry="3" fill="none" stroke="#fff3a8" stroke-width=".8"/>`
    :H==='h-gafas'?`<path d="M54.6 27.6h11.6q.6 6-3.6 7-5.4.8-7.4-2.2z" fill="#1c1c26" stroke="#000" stroke-width=".9"/><path d="M57 28.6l3 0" stroke="#fff" stroke-width="1" opacity=".6"/><path d="M54.8 28.2L46 26.4" stroke="#1c1c26" stroke-width="1.4" stroke-linecap="round"/>`
    :H==='h-flores'?`<path d="M37 14q10 4 20 0" stroke="#4f8a3a" stroke-width="1.4" fill="none"/>${[[38.6,13,'#f26d6d'],[42.6,14.6,'#ffd54a'],[47,15.2,'#c890f0'],[51.4,14.6,'#fff'],[55.4,13,'#f28cab']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="2.3" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width=".6"/><circle cx="${x}" cy="${y}" r=".8" fill="#f5c542"/>`).join('')}`
    :H==='h-vaquero'?`<path d="M33.5 14.4q13.5-4.4 27 0q-1.4 2.6-13.5 2.6t-13.5-2.6z" fill="#a0612f" stroke="#5e3416" stroke-width="1"/><path d="M40 13.6q-1-9 3.4-10 3.6 2.4 3.6 2.4t3.6-2.4q4.4 1 3.4 10z" fill="#b8743a" stroke="#5e3416" stroke-width="1" stroke-linejoin="round"/><path d="M40.4 11.4q6.6 2 13.2 0" stroke="#5e3416" stroke-width="1.4" fill="none"/>`
    :H==='h-bufanda'?`<path d="M33.5 40.5q13 6.5 26 0l1.2 5.2q-14.2 6.6-28.4 0z" fill="#d4523f" ${hO}/><path d="M37 43.4q11 4 22 0" stroke="#f0d0c8" stroke-width="1.2" fill="none" stroke-dasharray="2 2"/><path d="M52.4 44.6l3.2 10.4-5.2 1-2.2-10.2z" fill="#b8432f" ${hO}/>`:'';
  return`<svg class="dragon${happy?' happy':''}${sad?' sad':''}" viewBox="0 0 100 80" width="${sz*1.25}" height="${sz}" aria-hidden="true"><defs>
    <radialGradient id="${id}b" cx="40" cy="26" r="56" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${artL(c,.38)}"/><stop offset=".48" stop-color="${c}"/><stop offset="1" stop-color="${sh}"/></radialGradient>
    <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${artL(c,.42)}"/><stop offset="1" stop-color="${artD(c,.08)}"/></linearGradient>
    <linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcf3d8"/><stop offset="1" stop-color="#e6c784"/></linearGradient>
    <linearGradient id="${id}h" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#cdb27e"/><stop offset="1" stop-color="#fffaf0"/></linearGradient></defs>
    <g transform="translate(50 76) scale(${k}) translate(-50 -76)">
    <ellipse cx="48" cy="76.4" rx="${big?30:24}" ry="3.6" fill="rgba(0,0,0,.17)"/>
    ${wing&&s>=3?`<g transform="translate(50 41) scale(${(ws*.82).toFixed(2)}) rotate(10)"><path d="${wingP}" fill="${artD(c,.22)}" ${sw}/></g>`:''}
    <path d="M33 64C22 71 9 66 6.5 53.5C9.5 57.5 15 59 21 58.6C26 58.3 30 56.6 32.6 54.6Z" fill="${B}" ${sw}/>
    <path d="M8.6 54.4L1.6 47.6 4.4 56.4 .8 61z" fill="${spF}" stroke="${spS}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="${spikes}" fill="${spF}" stroke="${spS}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="52" y="62.5" width="8.4" height="13.5" rx="4.2" fill="${sh}" ${sw}/>
    <ellipse cx="46" cy="56" rx="${rx}" ry="${ry}" fill="${B}" ${sw}/>
    <ellipse cx="49.5" cy="61" rx="${big?13:11}" ry="${big?10.5:9}" fill="${V}" stroke="#d8b46a" stroke-width=".8"/>
    <path d="M41.4 57.6q8.1 2.6 16.2 0M40.6 61.6q8.9 3 17.8 0M42.4 65.6q7.1 2.4 14.2 0" stroke="#d2ab5e" stroke-width=".9" fill="none" opacity=".85"/>
    <rect x="35" y="63" width="9" height="13" rx="4.5" fill="${B}" ${sw}/><path d="M36.4 76.2q.6-2 1.6 0M39 76.4q.6-2 1.6 0M41.6 76.2q.6-2 1.6 0" stroke="#f6ead0" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    ${s>=2?`<path d="M55 52.5q7.4 1 7.4 8.6q-1.2 2-3.4 1q-.6-5.2-5-5.4z" fill="${B}" ${sw}/>`:''}
    ${wing?`<g transform="translate(45 42) scale(${ws})"><path d="${wingP}" fill="${W}" ${sw}/><path d="${wingR}" stroke="${ol}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/><path d="M-26-28l-3.4-2.6 1.2 4z" fill="#f6ead0" stroke="${ol}" stroke-width=".7"/></g>`:''}
    <path d="${nape}" fill="${spF}" stroke="${spS}" stroke-width="1.1" stroke-linejoin="round"/>
    ${adult?`<path d="M50.4 21.4C46.4 15.4 45.2 10 46.2 3.8 49.2 9 52.4 13 56.4 18.4Z" fill="${Hh}" stroke="#9c8152" stroke-width="1" stroke-linejoin="round"/><path d="M59.4 18.2C60.4 12 63.4 7.2 68.4 4.8 66.6 10 65.6 14.2 64.4 19.4Z" fill="${Hh}" stroke="#9c8152" stroke-width="1" stroke-linejoin="round"/>`
      :`<path d="M50.6 19.6l-2.2-6.4 5.6 4.2zM60 17.8l2.2-6.6 3.2 6.6z" fill="${Hh}" stroke="#9c8152" stroke-width=".9" stroke-linejoin="round"/>`}
    <g fill="${ol}" stroke="${ol}" stroke-width="2.6"><circle cx="57" cy="32" r="${hr}"/><ellipse cx="68.4" cy="38.2" rx="9.6" ry="7.3"/></g>
    <g fill="${B}"><circle cx="57" cy="32" r="${hr}"/><ellipse cx="68.4" cy="38.2" rx="9.6" ry="7.3"/></g>
    <ellipse cx="70.2" cy="40.6" rx="6.2" ry="3.8" fill="${artL(c,.3)}" opacity=".35"/>
    <ellipse cx="74.4" cy="35.6" rx="1.2" ry=".85" fill="${ol}"/><ellipse cx="76.4" cy="38" rx="1" ry=".75" fill="${ol}"/>
    ${eye}${brow}${mouth}<ellipse cx="54.6" cy="38.6" rx="3.2" ry="2" fill="#ff9aa8" opacity=".7"/>
    ${o.dec?casDec(o.dec):''}${H==='h-bufanda'||H==='h-gafas'?hat:hat?`<g transform="translate(7.5 4.2)">${hat}</g>`:''}</g></svg>`}
// adornos de cada especie, en las coordenadas del dibujo
function casDec(d){
  if(d==='flame')return'<path d="M3.6 47.6C-1.4 43 -.4 36.4 4.4 33c-.4 3.6 1.4 5.4 3.4 5.2 0 3.6-.8 6.8-4.2 9.4z" fill="#f2a53a" stroke="#b85e1a" stroke-width=".9" stroke-linejoin="round"/><path d="M4.2 45c-2.2-2.4-1.8-5.2 0-6.8 0 1.8.8 2.6 2 2.6-.2 1.8-.8 3.2-2 4.2z" fill="#ffe07a"/>';
  if(d==='ice')return'<path d="M66 20.4l1.6-3.6 1.4 3.4M70.6 24l2.8-2 .2 3" stroke="#9fd2f0" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="38" cy="62" r="1" fill="#fff" opacity=".8"/><circle cx="31" cy="58" r=".8" fill="#fff" opacity=".8"/>';
  if(d==='leaf')return'<path d="M50.4 20.4q-8.4-10 2-16.4q3.2 9.2-2 16.4z" fill="#8fd16a" stroke="#3f7a2e" stroke-width=".9"/><path d="M50.6 19.4q.4-7 1.6-14" stroke="#3f7a2e" stroke-width=".6" fill="none"/><path d="M58.4 18.2q-2-11.2 9.4-12.4q-2.2 9.4-9.4 12.4z" fill="#7cc35a" stroke="#3f7a2e" stroke-width=".9"/><path d="M59.2 17.4q3-6 7.6-10.8" stroke="#3f7a2e" stroke-width=".6" fill="none"/>';
  if(d==='bolt')return'<path d="M48.4 50.4l-5.4 8.4h4.2l-2.2 8.2 8.6-11.4h-4.4l2.4-5.2z" fill="#ffd54a" stroke="#9c7a12" stroke-width=".8" stroke-linejoin="round"/>';
  if(d==='rock')return'<g fill="rgba(0,0,0,.16)" stroke="rgba(0,0,0,.18)" stroke-width=".6"><path d="M35 50.4l3-1.6 2.8 1.6-.6 3-3.4.6z"/><path d="M51 45.6l2.4-1 2 1.4-.6 2.2-2.8.2z"/><path d="M30.6 60.4l2.2-.8 1.8 1.4-.8 2-2.4-.2z"/><path d="M60 25.4l2-1 1.8 1.2-.4 2-2.4.2z"/></g>';
  if(d==='shine')return'<path d="M81 13l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#fff3a8" stroke="#d9b42a" stroke-width=".5"/><path d="M24 22l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#fff3a8" stroke="#d9b42a" stroke-width=".5"/><path d="M87 50l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#fff3a8" stroke="#d9b42a" stroke-width=".5"/>';
  return''}
// la cara (el círculo del nivel, arriba): de frente
function casHead(sz){if(petAway())return petAwayIco().replace('width="34" height="30"',`width="${sz}" height="${sz}"`);const P=petComp(),s=P?3:casStage(),c=artHex(P?P.col:casCol()),id=artId(),ol=artD(c,.5);
  if(!s)return`<svg viewBox="0 0 40 40" width="${sz}" height="${sz}" aria-hidden="true"><defs><radialGradient id="${id}e" cx="15" cy="12" r="26" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="#f2e7cd"/><stop offset="1" stop-color="#d6c29a"/></radialGradient></defs><path d="M20 5.5c7 0 11.5 11 11.5 18.4S26.4 35 20 35 8.5 31.3 8.5 23.9 13 5.5 20 5.5z" fill="url(#${id}e)" stroke="#9c845a" stroke-width="1.4"/><g fill="${c}" stroke="${ol}" stroke-width=".7"><circle cx="16" cy="18" r="2.6"/><circle cx="24" cy="26" r="3.2"/><circle cx="17" cy="29" r="1.6"/></g></svg>`;
  return`<svg viewBox="0 0 40 40" width="${sz}" height="${sz}" aria-hidden="true"><defs><radialGradient id="${id}f" cx="14" cy="11" r="26" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${artL(c,.4)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${artD(c,.26)}"/></radialGradient><linearGradient id="${id}h" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#cdb27e"/><stop offset="1" stop-color="#fffaf0"/></linearGradient></defs>
    <path d="M11.6 12.6 7.4 2.6l8.4 6.2zM28.4 12.6l4.2-10-8.4 6.2z" fill="url(#${id}h)" stroke="#9c8152" stroke-width=".9" stroke-linejoin="round"/>
    <circle cx="20" cy="20.5" r="13.2" fill="url(#${id}f)" stroke="${ol}" stroke-width="1.3"/><ellipse cx="20" cy="27.4" rx="8.4" ry="5.2" fill="${artL(c,.42)}" opacity=".7"/>
    <ellipse cx="17.2" cy="26.6" rx="1.1" ry=".8" fill="${ol}"/><ellipse cx="22.8" cy="26.6" rx="1.1" ry=".8" fill="${ol}"/>
    <ellipse cx="14.6" cy="18.4" rx="3.4" ry="3.9" fill="#fff" stroke="${ol}" stroke-width=".8"/><ellipse cx="25.4" cy="18.4" rx="3.4" ry="3.9" fill="#fff" stroke="${ol}" stroke-width=".8"/>
    <circle cx="15.3" cy="19" r="2.2" fill="#2b1d14"/><circle cx="26.1" cy="19" r="2.2" fill="#2b1d14"/><circle cx="16.1" cy="18" r=".85" fill="#fff"/><circle cx="26.9" cy="18" r=".85" fill="#fff"/>
    <path d="M16.8 30.4q3.2 2.2 6.4 0" stroke="${ol}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <ellipse cx="10.4" cy="23.6" rx="2.2" ry="1.4" fill="#ff9aa8" opacity=".75"/><ellipse cx="29.6" cy="23.6" rx="2.2" ry="1.4" fill="#ff9aa8" opacity=".75"/></svg>`}
// ---------- la escena del castillo (340 × 220): crece con cada mejora ----------
const CS_DEFS=`<defs>
  <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86c6ee"/><stop offset=".62" stop-color="#cfe9f8"/><stop offset="1" stop-color="#f1f7ef"/></linearGradient>
  <radialGradient id="cs-sun"><stop offset="0" stop-color="#fff6c4"/><stop offset=".35" stop-color="#ffe58a" stop-opacity=".9"/><stop offset="1" stop-color="#ffe58a" stop-opacity="0"/></radialGradient>
  <linearGradient id="cs-mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c4da"/><stop offset="1" stop-color="#c9dbe6"/></linearGradient>
  <linearGradient id="cs-h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8d483"/><stop offset="1" stop-color="#8fc46a"/></linearGradient>
  <linearGradient id="cs-h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc565"/><stop offset="1" stop-color="#6aa64b"/></linearGradient>
  <linearGradient id="cs-st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1e8d6"/><stop offset=".7" stop-color="#d9ccb2"/><stop offset="1" stop-color="#bfae90"/></linearGradient>
  <linearGradient id="cs-wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2d6bf"/><stop offset="1" stop-color="#c3b496"/></linearGradient>
  <linearGradient id="cs-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2c22"/><stop offset="1" stop-color="#5a4535"/></linearGradient>
  <linearGradient id="cs-lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd877"/><stop offset="1" stop-color="#f0a948"/></linearGradient>
  <linearGradient id="cs-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a34"/><stop offset="1" stop-color="#6a4226"/></linearGradient>
  <linearGradient id="cs-roof" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a64bc"/><stop offset="1" stop-color="#6a3c88"/></linearGradient>
  <linearGradient id="cs-tile" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9704e"/><stop offset="1" stop-color="#9c4c31"/></linearGradient>
  <radialGradient id="cs-dome" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9cc3ea"/><stop offset="1" stop-color="#3f6ea6"/></radialGradient>
  <linearGradient id="cs-wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6f7"/><stop offset="1" stop-color="#6fb8de"/></linearGradient>
  <pattern id="cs-bk" width="12" height="8" patternUnits="userSpaceOnUse"><path d="M0 .5h12M0 4.5h12M3 .5v4M9 4.5v4" stroke="#8c7a5a" stroke-opacity=".22" stroke-width=".7" fill="none"/></pattern>
</defs>`;
function csCloud(x,y,s){return`<g transform="translate(${x} ${y}) scale(${s})" opacity=".95"><ellipse cx="0" cy="3" rx="26" ry="7" fill="#dbe8f1"/><circle cx="-12" cy="-1" r="9" fill="#fff"/><circle cx="2" cy="-5" r="12" fill="#fff"/><circle cx="15" cy="0" r="8" fill="#fff"/><ellipse cx="0" cy="2" rx="25" ry="6" fill="#fff"/></g>`}
// una pieza de piedra con su sombra a la derecha, ladrillos y almenas
function csStone(x,y,w,h,cren){let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cs-st)" stroke="#8f7f63" stroke-width="1"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cs-bk)"/><rect x="${x+w-Math.max(4,w*.16)}" y="${y}" width="${Math.max(4,w*.16)}" height="${h}" fill="#000" opacity=".07"/>`;
  if(cren){const n=Math.max(2,Math.round(w/9)),mw=w/(2*n-1);for(let i=0;i<n;i++){const mx=x+i*2*mw;s+=`<rect x="${mx.toFixed(1)}" y="${y-5}" width="${mw.toFixed(1)}" height="5.5" fill="url(#cs-st)" stroke="#8f7f63" stroke-width=".8"/>`}
    s+=`<rect x="${x-1.5}" y="${y-1}" width="${w+3}" height="3" fill="#cdbd9f" stroke="#8f7f63" stroke-width=".8"/>`}
  return s}
const csWin=(x,y,w,h,lit)=>`<path d="M${x} ${y+h}v-${h-w/2}a${w/2} ${w/2} 0 0 1 ${w} 0v${h-w/2}z" fill="${lit?'url(#cs-lit)':'url(#cs-win)'}" stroke="#7d6b50" stroke-width="1.2"/>${lit?`<path d="M${x+w/2} ${y+1}v${h-1}" stroke="#c98a2e" stroke-width=".8"/>`:''}`;
function csFlag(x,y,c){return`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-19}" stroke="#5b4a3a" stroke-width="1.6" stroke-linecap="round"/><circle cx="${x}" cy="${y-19.5}" r="1.3" fill="#e0ad2c"/><path d="M${x+.8} ${y-18}q7-2.4 14 1.2q-2.4 2.6 0 5.2q-7-3.4-14-1.2z" fill="${c}" stroke="${artD(artHex(c),.35)}" stroke-width=".8" stroke-linejoin="round"/>`}
function csTree(x,y,s,c1,c2){return`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2.4 0h4.8l-.8-20h-3.2z" fill="#7a5030"/><circle cx="0" cy="-26" r="14" fill="${c2}"/><circle cx="-7" cy="-20" r="9" fill="${c2}"/><circle cx="7" cy="-21" r="9.5" fill="${c2}"/><circle cx="-3" cy="-30" r="9" fill="${c1}"/><circle cx="5" cy="-27" r="6" fill="${c1}"/><circle cx="-6" cy="-31" r="3" fill="#fff" opacity=".18"/></g>`}
function casScene(){const T=casLv('torre'),M=casLv('mur'),N=casLv('nido'),Bi=casLv('bib'),J=casLv('jar'),Ba=casLv('band'),bc=casBan();
  const th=66+T*18,tx=150,tw=46,ty=168-th;
  let x=`<svg class="casscene" viewBox="0 0 340 220" role="img" aria-label="Tu castillo: torre nivel ${T}, murallas ${M}, nido ${N}, biblioteca ${Bi}, jardín ${J}, estandartes ${Ba}${casLv('trof')?', sala de trofeos '+casLv('trof'):''}${Object.keys(cas.dec||{}).filter(decoOn).length?', '+Object.keys(cas.dec).filter(decoOn).length+' decoraciones':''}${Object.keys(cas.drs||{}).length?', y '+Object.keys(cas.drs).length+' dragones de tu colección en el jardín':''}">${CS_DEFS}
    <rect width="340" height="220" fill="url(#cs-sky)"/><circle cx="292" cy="38" r="34" fill="url(#cs-sun)"/><circle cx="292" cy="38" r="14" fill="#ffe27a" stroke="#f5c548" stroke-width="1.2"/>
    ${csCloud(78,40,1)}${csCloud(206,26,.75)}${csCloud(330,70,.6)}
    <path d="M232 24q3-3 6 0q3-3 6 0M250 33q2-2 4 0q2-2 4 0" stroke="#5d6f7c" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".6"/>
    ${decoLayer('cielo')}
    <path d="M0 150L34 118 58 134 98 100 136 132 176 108 214 136 262 104 300 128 340 112V180H0Z" fill="url(#cs-mt)"/><path d="M98 100l-9 8 6-1 3 4 4-5 6 2zM262 104l-8 7 5-1 3 4 3-4 6 1z" fill="#f4f8fb"/>
    <path d="M0 170q60-24 130-14t130 0 80 4v60H0z" fill="url(#cs-h1)"/>${decoLayer('colina')}
    <path d="M0 188q86-18 170-8t170-2v42H0z" fill="url(#cs-h2)"/>
    <path d="M158 220q6-18 12-28h10q6 10 14 28z" fill="#e6d4a6" stroke="#c9b27e" stroke-width="1"/>`;
  // jardín (derecha): flores, árboles y, al final, una fuente (izquierda)
  if(J>=2)x+=csTree(298,174,1,'#6dbb52','#4f9a3e')+csTree(322,178,.74,'#79c75c','#58a845');
  if(J>=1)for(const[fx,fy,fc]of[[252,195,'#f26d6d'],[262,190,'#ffd54a'],[272,194,'#c890f0'],[284,189,'#f26d6d'],[242,191,'#ffffff']])x+=`<path d="M${fx} ${fy+6}v-5" stroke="#3f7a2e" stroke-width="1.2"/><circle cx="${fx}" cy="${fy}" r="2.8" fill="${fc}" stroke="rgba(0,0,0,.18)" stroke-width=".6"/><circle cx="${fx}" cy="${fy}" r="1" fill="#f5c542"/>`;
  if(J>=3)x+=`<ellipse cx="40" cy="206" rx="18" ry="5.5" fill="#a8a196" stroke="#7e776b" stroke-width="1.2"/><ellipse cx="40" cy="205" rx="14.5" ry="3.8" fill="url(#cs-wat)"/><rect x="37.6" y="190" width="4.8" height="14" rx="1.5" fill="#bdb6a9" stroke="#7e776b" stroke-width=".9"/><ellipse cx="40" cy="190" rx="6" ry="2" fill="#bdb6a9" stroke="#7e776b" stroke-width=".9"/><path d="M40 189q-7-10-12-1M40 189q7-10 12-1M40 189v-7" stroke="#8fd0ef" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  // biblioteca (izquierda)
  if(Bi>=1){const by=150-(Bi>=3?14:0),bh=30+(Bi>=3?14:0);x+=csStone(70,by,52,bh,false)+csWin(88,164,14,16,false).replace('url(#cs-win)','url(#cs-wood)');
    x+=Bi>=2?`<path d="M72 ${by}q24-32 48 0z" fill="url(#cs-dome)" stroke="#2f5584" stroke-width="1.1"/><path d="M96 ${by-16}v-6" stroke="#2f5584" stroke-width="1.4"/><circle cx="96" cy="${by-22.5}" r="1.8" fill="#e0ad2c"/><path d="M80 ${by}q16-22 32 0" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.2"/>`
      :`<path d="M65 ${by+1}l31-17 31 17z" fill="url(#cs-tile)" stroke="#7a3a24" stroke-width="1.1" stroke-linejoin="round"/><path d="M75 ${by-4}h42M84 ${by-9}h24" stroke="#7a3a24" stroke-opacity=".35" stroke-width=".8"/>`;
    if(Bi>=3)x+=`<circle cx="96" cy="152" r="6.5" fill="#ffd54a" stroke="#8f7f63" stroke-width="1.1"/><path d="M96 145.5v13M89.5 152h13M91.4 147.4l9.2 9.2M100.6 147.4l-9.2 9.2" stroke="#d98a2e" stroke-width=".7"/>${csWin(76,150,8,12,true)}${csWin(108,150,8,12,true)}`}
  x+=casTrofScene();
  // torre del homenaje
  x+=`<rect x="${tx-3}" y="164" width="${tw+6}" height="6" fill="#bfae90" stroke="#8f7f63" stroke-width=".9"/>`+csStone(tx,ty,tw,th,T<3)+csWin(tx+16,ty+16,14,20,T>=1);
  if(T>=2)x+=csWin(tx+7,ty+50,8,13,false)+csWin(tx+31,ty+50,8,13,true);
  if(T>=3)x+=`<path d="M${tx-5} ${ty+1}L${tx+tw/2} ${ty-30}L${tx+tw+5} ${ty+1}z" fill="url(#cs-roof)" stroke="#4c2a63" stroke-width="1.1" stroke-linejoin="round"/><path d="M${tx+tw/2} ${ty-30}L${tx+tw/2-8} ${ty+1}M${tx+tw/2} ${ty-30}L${tx+tw/2+9} ${ty+1}" stroke="#fff" stroke-opacity=".18" stroke-width="1"/><rect x="${tx-6}" y="${ty}" width="${tw+12}" height="3.4" rx="1" fill="#5d3577"/>`;
  if(Ba)x+=csFlag(tx+tw/2,T>=3?ty-30:ty-5,bc);
  // murallas
  if(M>=1){const wh=M>=2?22:12;x+=csStone(108,170,130,wh,true)}
  if(M>=2){for(const wx of[100,230])x+=csStone(wx,146,18,46,true)+csWin(wx+6,158,6,10,false);if(Ba>=2)x+=csFlag(109,141,bc)+csFlag(239,141,bc)}
  if(M>=3)x+=`<path d="M159 192v-14q14-15 28 0v14z" fill="url(#cs-wood)" stroke="#4a2f1a" stroke-width="1.1"/><path d="M165 192v-17M173 192v-20M181 192v-17M160 182h26M161 187h24" stroke="#3a2718" stroke-width="1" opacity=".8"/><path d="M157 178q16-18 32 0" fill="none" stroke="#8f7f63" stroke-width="2"/>`;
  if(Ba>=3)for(const bx of[124,208])x+=`<rect x="${bx-1}" y="171" width="14" height="2" rx="1" fill="#6a4a2e"/><path d="M${bx} 172v17l6-4 6 4v-17z" fill="${bc}" stroke="${artD(artHex(bc),.35)}" stroke-width=".8"/><path d="M${bx+6} 176l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" fill="#ffe7a0" opacity=".85"/>`;
  // nido
  const nx=270,ny=212;
  if(N>=1){const rw=18+N*6,rh=6+N;x+=`<ellipse cx="${nx}" cy="${ny-5}" rx="${rw}" ry="${rh}" fill="#7d5532" stroke="#55381f" stroke-width="1"/><ellipse cx="${nx}" cy="${ny-8}" rx="${rw-4}" ry="${rh-2}" fill="#a87b4a"/>`;
    for(let i=0;i<7;i++){const a=-rw+6+i*(2*rw-12)/6;x+=`<path d="M${nx+a-5} ${ny-4+(i%2)}q5-${3+i%3} 10 0" stroke="#5e3d20" stroke-width="1" fill="none" opacity=".7"/>`}}
  // juguetes
  if(cas.pet.toy==='t-pelota')x+=`<circle cx="228" cy="205" r="6.5" fill="#e85d5d" stroke="#a83a3a" stroke-width="1"/><path d="M221.6 205h12.8M228 198.6q-4 6.4 0 12.8" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="225.6" cy="202.4" r="1.6" fill="#fff" opacity=".6"/>`;
  if(cas.pet.toy==='t-cometa')x+=`<path d="M300 98q-8 36-30 82" stroke="#6b5a4a" stroke-width=".9" fill="none" stroke-dasharray="3 2.4"/><path d="M300 68l11 15-11 15-11-15z" fill="#f2a53a" stroke="#b8701e" stroke-width="1" stroke-linejoin="round"/><path d="M300 68v30M289 83h22" stroke="#b8701e" stroke-width=".8"/><path d="M300 98l-4 6 5 1-4 6" stroke="#d4523f" stroke-width="1.4" fill="none"/>`;
  if(cas.pet.toy==='t-tesoro')x+=`<rect x="213" y="197" width="20" height="12" rx="2" fill="#9a5c2c" stroke="#5e3416" stroke-width="1"/><path d="M213 199q10-8 20 0v2h-20z" fill="#c47a3a" stroke="#5e3416" stroke-width="1"/><path d="M213 202h20M218 197v12M228 197v12" stroke="#e0ad2c" stroke-width="1.2"/><rect x="221" y="201" width="4" height="4.4" rx="1" fill="#f2c230" stroke="#8c6510" stroke-width=".6"/>`;
  x+=decoLayer('suelo');
  // matas de hierba
  x+=`<path d="M20 214l2-6 2 6M60 218l2-5 2 5M120 212l1.6-5 1.8 5M206 216l2-6 2 6M318 214l2-5 2 5" stroke="#4f8a3a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  x+=casDrScene()+`</svg>`;return x}
// la sala de trofeos (izquierda): un pequeño templo; con las mejoras, la copa y un estandarte
function casTrofScene(){const l=casLv('trof');if(!l)return'';
  let x=`<rect x="6" y="180" width="56" height="4" fill="#cdbd9f" stroke="#8f7f63" stroke-width=".8"/><rect x="9" y="177" width="50" height="4" fill="#ddd0b6" stroke="#8f7f63" stroke-width=".8"/>`;
  x+=`<rect x="10" y="150" width="48" height="27" fill="url(#cs-st)" stroke="#8f7f63" stroke-width="1"/>`;
  for(const cx of[15,25,35,45,54])x+=`<rect x="${cx-2.4}" y="152" width="4.8" height="25" fill="#fbf6ea" stroke="#b9a98d" stroke-width=".7"/><path d="M${cx-2.4} 157h4.8M${cx-2.4} 172h4.8" stroke="#d9ccb2" stroke-width=".6"/>`;
  x+=`<rect x="8" y="147" width="52" height="4" fill="#ddd0b6" stroke="#8f7f63" stroke-width=".8"/><path d="M5 147.5L34 132 63 147.5z" fill="url(#cs-wl)" stroke="#8f7f63" stroke-width="1" stroke-linejoin="round"/><circle cx="34" cy="141.5" r="3" fill="#f2c230" stroke="#a87a12" stroke-width=".7"/>`;
  if(l>=2)x+=`<path d="M28.4 120h11.2v4.6a5.6 5.6 0 0 1-11.2 0z" fill="#f2c230" stroke="#a87a12" stroke-width=".9"/><path d="M28.4 121.4h-2.4a2.6 2.6 0 0 0 2.8 3.4M39.6 121.4h2.4a2.6 2.6 0 0 1-2.8 3.4" fill="none" stroke="#a87a12" stroke-width=".9"/><rect x="32.6" y="130" width="2.8" height="2.4" fill="#a87a12"/>`;
  if(l>=3)x+=csFlag(57,147,casBan());
  return x}
// ---------- decoraciones del castillo (se compran en «Construir») ----------
// Cada una con su sitio en la escena; capa: 'cielo' (detrás de las montañas), 'colina' (entre las colinas) o 'suelo'.
const DECO_ART={
  arcoiris:['cielo','0 80 140 80',()=>['#e8574a','#f2a53a','#f5d547','#6cbf4a','#4f9bd9','#7a5cc9'].map((c,i)=>`<path d="M${4+i*5} 152A${62-i*5} ${62-i*5} 0 0 1 ${128-i*5} 152" fill="none" stroke="${c}" stroke-width="5" opacity=".6"/>`).join('')],
  globo:['cielo','204 44 48 52',()=>`<g transform="translate(78 30)"><path d="M150 18c-9 0-14 7-14 14 0 8 8 14 11 20h6c3-6 11-12 11-20 0-7-5-14-14-14z" fill="#e8574a" stroke="#8a2a22" stroke-width="1"/><path d="M150 18c-4 0-6 7-6 14 0 8 3 14 4 20h4c1-6 4-12 4-20 0-7-2-14-6-14z" fill="#f5d547"/><path d="M147 52l-2 6M153 52l2 6" stroke="#6b4a2e" stroke-width=".8"/><rect x="144.5" y="58" width="11" height="7" rx="1.5" fill="#a0612f" stroke="#5e3416" stroke-width=".8"/></g>`],
  molino:['colina','246 100 48 70',()=>`<g transform="translate(-46 0)"><path d="M308 168l3-34h10l3 34z" fill="#efe3cf" stroke="#8f7f63" stroke-width="1"/><path d="M309 136l7-9 7 9z" fill="#c9704e" stroke="#7a3a24" stroke-width="1"/><rect x="313.5" y="154" width="5" height="14" rx="2" fill="#6a4226"/><g stroke="#6b5a4a" stroke-width="1" fill="#f8f3e8"><path d="M316 134l-2-18 4 0z"/><path d="M316 134l18-2 0 4z"/><path d="M316 134l2 18-4 0z"/><path d="M316 134l-18 2 0-4z"/></g><circle cx="316" cy="134" r="2" fill="#5e3416"/></g>`],
  estanque:['suelo','0 196 56 24',()=>`<ellipse cx="25" cy="213" rx="24" ry="6.5" fill="#6fb8de" stroke="#4f8a3a" stroke-width="1.6"/><ellipse cx="22" cy="211.6" rx="15" ry="3" fill="#bfe6f7" opacity=".6"/><g><ellipse cx="16" cy="211" rx="4" ry="2.4" fill="#fff" stroke="#9a9a9a" stroke-width=".6"/><circle cx="19" cy="208.4" r="1.9" fill="#fff" stroke="#9a9a9a" stroke-width=".6"/><path d="M20.6 208.4l2 .5-2 .6z" fill="#f2a53a"/></g><g><ellipse cx="33" cy="213.4" rx="3.4" ry="2" fill="#f5d547" stroke="#b8901a" stroke-width=".6"/><circle cx="35.4" cy="211.2" r="1.6" fill="#f5d547" stroke="#b8901a" stroke-width=".6"/><path d="M36.8 211.2l1.6.4-1.6.5z" fill="#f2a53a"/></g>`],
  tablero:['suelo','84 198 72 22',()=>{let s='';for(let r=0;r<2;r++)for(let c=0;c<6;c++){const x=92+c*9-r*4,y=206+r*6;s+=`<path d="M${x} ${y}h9l-4 6h-9z" fill="${(r+c)&1?'#8a5a34':'#f0dcb4'}"/>`}
    return`<path d="M92 206h54l-8 12h-54z" fill="none" stroke="#5e3d20" stroke-width="1.2"/>${s}<path d="M119 204c0-2.4 1.4-4 3-4s3 1.6 3 4c1.6.6 2.4 2 2.4 3.6h-10.8c0-1.6.8-3 2.4-3.6z" fill="#fbf6ea" stroke="#5e3d20" stroke-width=".9"/><circle cx="122" cy="198.6" r="2.2" fill="#fbf6ea" stroke="#5e3d20" stroke-width=".9"/>`}],
  farol:['suelo','144 186 64 30',()=>[154,199].map(x=>`<path d="M${x} 214v-20" stroke="#3a3a44" stroke-width="1.8"/><path d="M${x-3.4} 194h6.8l-1.2-6h-4.4z" fill="#ffe08a" stroke="#3a3a44" stroke-width="1"/><path d="M${x-4} 188h8l-4-3z" fill="#3a3a44"/><circle cx="${x}" cy="191" r="7" fill="#ffe08a" opacity=".25"/>`).join('')],
  estatua:['suelo','112 164 28 34',()=>`<rect x="117" y="186" width="18" height="10" fill="url(#cs-st)" stroke="#8f7f63" stroke-width="1"/><rect x="115.5" y="184" width="21" height="3" fill="#cdbd9f" stroke="#8f7f63" stroke-width=".8"/><path d="M120 184c0-5 2-7 3-9-2-1-3-3-2-5 2-3 6-5 9-4 3 1 4 5 3 9-1 3-1 6 1 9z" fill="#bfb3a0" stroke="#6f6553" stroke-width="1" stroke-linejoin="round"/><circle cx="127.4" cy="170.6" r=".9" fill="#6f6553"/>`],
  arco:['suelo','150 160 46 34',()=>{let s=`<path d="M156 193v-14a17 17 0 0 1 34 0v14" fill="none" stroke="#4f8a3a" stroke-width="3"/>`;for(let i=0;i<=10;i++){const a=Math.PI*(1-i/10),x=173+17*Math.cos(a),y=179-17*Math.sin(a);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="${['#f26d6d','#ffd54a','#c890f0','#fff'][i%4]}" stroke="rgba(0,0,0,.2)" stroke-width=".5"/>`}
    for(const y of[184,189])for(const x of[156,190])s+=`<circle cx="${x}" cy="${y}" r="1.8" fill="#f26d6d"/>`;return s}],
  columpio:['suelo','292 150 40 52',()=>`<path d="M306 158v30M318 158v30" stroke="#6b5a4a" stroke-width="1"/><rect x="303" y="187" width="18" height="3.4" rx="1" fill="#a0612f" stroke="#5e3416" stroke-width=".8"/>`]};
const decoOn=id=>!!(cas.dec&&cas.dec[id]===1);
const decoLayer=k=>Object.entries(DECO_ART).filter(([id,a])=>a[0]===k&&decoOn(id)).map(([,a])=>a[2]()).join('');
// el dibujo pequeño (para la tienda): la misma decoración, recortada
function decoPrev(id){const a=DECO_ART[id];if(!a)return'';return`<svg viewBox="${a[1]}" width="64" height="40" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${CS_DEFS}<rect x="-10" y="-10" width="400" height="300" fill="#e9f4f9"/>${a[0]==='suelo'?'<rect x="0" y="196" width="340" height="30" fill="#8cc565"/>':''}${a[2]()}</svg>`}
// ---------- tu castillo y tu dragón ----------
// Monedas: salen de todo lo que da experiencia (1 por cada 4 XP; ganar a un rival más fuerte da más XP y, por tanto,
// más monedas), y de un cofre al día cuando ya has hecho algo. Se gastan en mejorar el castillo, en comida para que el
// dragón crezca y en aspectos. Nada se pierde por no jugar: el dragón te espera.
// Requisitos: algunas mejoras y cosas de la tienda piden, además de monedas, haber aprendido o jugado algo.
// [qué, cuántos, texto]; casReqVal da tu marca actual.
function casReqVal(k){try{switch(k){
  case'games':return games.filter(g=>!g.src).length;case'wins':return games.filter(g=>!g.src&&g.res==='w').length;
  case'puz':return pst.ok|0;case'ana':return games.filter(g=>g.an&&g.an.done).length;
  case'topics':return Object.keys(prog.t).filter(k=>prog.t[k]).length;case'learn':return Object.keys(prog.t).filter(k=>prog.t[k]).length+ppDone();
  case'exam':return Object.values(prog.ex).filter(e=>e&&e.p&&e.g).length;case'reg':return rpg?Object.keys(rpg.jefes).filter(k=>rpg.jefes[k]).length:0;
  case'racha':return Math.max(racha.best|0,racha.cur|0);case'logros':return Object.keys(logP||{}).length;case'jar':return casLv('jar')}}catch(e){}return 0}
const casReqOk=r=>!r||casReqVal(r[0])>=r[1];
const casReqTxt=r=>`${r[2]} (${Math.min(casReqVal(r[0]),r[1])} de ${r[1]})`;
const CAS_B=[  // edificios: tres mejoras cada uno (r: requisito de cada mejora)
  {id:'torre',n:'Torre del homenaje',d:'El corazón del castillo: cada mejora la hace más alta.',c:[30,90,220],r:[null,['games',5,'Juega 5 partidas contra la máquina'],['wins',10,'Gana 10 partidas']]},
  {id:'mur',n:'Murallas',d:'Primero una cerca, luego murallas con torres y, al final, la gran puerta.',c:[40,110,250],r:[null,['puz',25,'Resuelve 25 desafíos'],['puz',100,'Resuelve 100 desafíos']]},
  {id:'nido',n:'Nido del dragón',d:'Cuanto más grande el nido, más puede crecer tu dragón.',c:[50,140,300],r:[null,['ana',3,'Analiza 3 de tus partidas'],['reg',1,'Conquista una región de la Ruta (vence a su jefe)']]},
  {id:'bib',n:'Biblioteca',d:'Donde se guardan tus lecciones: crece con cúpula y vidrieras.',c:[35,100,240],r:[['learn',1,'Completa un tema de la Ruta o una lección de Primeros pasos'],['topics',5,'Completa 5 temas de la Ruta'],['exam',1,'Aprueba el examen de una región']]},
  {id:'jar',n:'Jardín',d:'Hierba, árboles y una fuente para que juegue tu dragón.',c:[25,80,200],r:[null,['racha',3,'Consigue una racha de 3 días'],['racha',7,'Consigue una racha de 7 días']]},
  {id:'trof',n:'Sala de trofeos',d:'Donde se ven tus logros y las regiones que conquistas.',c:[60,150,320],r:[['logros',5,'Consigue 5 logros'],['reg',1,'Conquista una región de la Ruta'],['reg',3,'Conquista tres regiones']]},
  {id:'band',n:'Estandartes',d:'Banderas en las torres, del color que elijas.',c:[20,60,150],r:[null,['logros',10,'Consigue 10 logros'],['logros',25,'Consigue 25 logros']]}];
const CAS_F=[{id:'manz',n:'Manzana',c:5,g:4,e:'apple'},{id:'pez',n:'Pescado',c:12,g:10,e:'fish'},{id:'tarta',n:'Tarta',c:25,g:22,e:'cake'},{id:'oro',n:'Fruta dorada',c:60,g:55,e:'gold',r:['learn',3,'Completa 3 temas de la Ruta o lecciones de Primeros pasos']}];
const CAS_ST=[{n:'Huevo',g:0},{n:'Cría',g:10},{n:'Pequeño',g:60},{n:'Joven',g:160},{n:'Adulto',g:350},{n:'Gran dragón',g:700}];
const CAS_CAP=[1,2,3,5];   // etapa máxima según el nivel del nido
const CAS_SH=[  // tienda: solo aspecto
  {id:'c-verde',k:'col',n:'Verde',c:0,v:'#4fa65b'},{id:'c-azul',k:'col',n:'Azul',c:40,v:'#3f7fd8'},{id:'c-rojo',k:'col',n:'Rojo',c:40,v:'#d4523f'},
  {id:'c-morado',k:'col',n:'Morado',c:60,v:'#8a5cc9'},{id:'c-dorado',k:'col',n:'Dorado',c:200,v:'#e0ad2c',r:['wins',25,'Gana 25 partidas']},
  {id:'h-gorro',k:'hat',n:'Gorro de lana',c:30},{id:'h-mago',k:'hat',n:'Sombrero de mago',c:70,r:['topics',3,'Completa 3 temas de la Ruta']},{id:'h-corona',k:'hat',n:'Corona',c:150,r:['reg',1,'Conquista una región de la Ruta']},{id:'h-bufanda',k:'hat',n:'Bufanda',c:35},
  {id:'b-rojo',k:'ban',n:'Estandarte rojo',c:0,v:'#c8402f'},{id:'b-azul',k:'ban',n:'Estandarte azul',c:25,v:'#2f62b8'},{id:'b-verde',k:'ban',n:'Estandarte verde',c:25,v:'#2f8a46'},
  {id:'b-oro',k:'ban',n:'Estandarte dorado',c:80,v:'#d9a520',r:['logros',20,'Consigue 20 logros']},
  {id:'x-prad',k:'col',n:'Verde pradera',v:'#6cbf4a',tr:1},{id:'x-bosq',k:'ban',n:'Estandarte del bosque',v:'#3c6e2f',tr:2},{id:'x-cobre',k:'col',n:'Cobre del desfiladero',v:'#c4703a',tr:3},
  {id:'x-hielo',k:'ban',n:'Estandarte de hielo',v:'#8fc6e8',tr:4},{id:'x-plata',k:'col',n:'Plata de la cumbre',v:'#b9c3cc',tr:5},
  {id:'t-pelota',k:'toy',n:'Pelota',c:20},{id:'t-cometa',k:'toy',n:'Cometa',c:45},{id:'t-tesoro',k:'toy',n:'Cofre de juguete',c:90,r:['puz',50,'Resuelve 50 desafíos']}];
const CAS_TRM=n=>40+n*20;   // monedas del tesoro de la región n
const casTr=n=>CAS_SH.find(x=>x.tr===n);
// al vencer a un jefe por primera vez (y, para quien ya los había vencido, la primera vez que abre esta versión)
function casTreasure(n,quiet){if(!cas.trs)cas.trs={};if(cas.trs[n])return;const it=casTr(n),m=CAS_TRM(n),J=REG[n-1];cas.trs[n]=today();if(it)cas.own[it.id]=1;cas.m+=m;cas.tot+=m;casSave();
  const eg=DR_REG[n]&&casEggGive(DR_REG[n],true);
  if(!quiet)toastQ(`¡Tesoro ${J?regDe(J):''}! ${it?it.n+', ':''}${eg?'un huevo raro y ':''}${m} monedas para tu castillo.`)}
const CAS_TIPS=['¿Sabías que el caballo es la única pieza que salta?','Antes de mover, mira qué amenaza tu rival.','Saca los caballos y los alfiles antes que la dama.',
  'Enroca pronto: tu rey estará más seguro.','Una pieza sin defender es una pieza en peligro.','En el final, el rey también ataca: ¡úsalo!',
  'Si no sabes qué hacer, mejora tu peor pieza.','Jaques, capturas y amenazas: míralos siempre, los tuyos y los del rival.',
  'Controla el centro: e4, d4, e5 y d5 son las mejores casillas.','No muevas la misma pieza dos veces en la apertura si no hace falta.','Un caballo en el borde se aburre: llévalo al centro.','Las torres quieren columnas abiertas.','Dos torres en la séptima fila son un peligro para el rival.','Cambia piezas cuando vas ganando material; evítalo cuando vas perdiendo.','El alfil y el caballo valen más o menos lo mismo: unos 3 peones.','La dama vale como nueve peones: no la saques demasiado pronto.','Un peón pasado hay que empujarlo.','En los finales, el rey va al centro.','Antes de capturar, mira si te pueden devolver la captura.','Si el rival hace una jugada rara, pregúntate qué amenaza.','Una horquilla ataca dos piezas a la vez con una sola.','Una pieza clavada no puede moverse sin perder algo detrás.','Los peones no vuelven atrás: piensa antes de moverlos.','Un rey sin enrocar en el centro es un blanco fácil.','Si tienes ventaja, simplifica; si vas perdiendo, complica.','La pareja de alfiles es muy fuerte en posiciones abiertas.','No regales tiempo: cada jugada de apertura debe sacar una pieza.','Mira el tablero entero, no solo donde está la acción.','Rey y dama contra rey: empuja al rey rival al borde.','Para dar mate con torre y rey, el rey también ayuda.','Una amenaza bien hecha obliga al rival a contestar.','Si no hay nada urgente, mejora tu posición poco a poco.','Los peones doblados suelen ser débiles.','Un peón aislado necesita que lo defiendan piezas.','Cuando ganes material, no te relajes: mira si el rival tiene contragolpe.','El enroque largo es más agresivo, pero el rey queda más expuesto.','Juega rápido las jugadas que conoces; piensa en las que no.','Si dudas entre dos jugadas, elige la que deja tus piezas mejor coordinadas.','Revisa tus partidas perdidas: ahí está lo que más aprendes.','Respira antes de una jugada importante.'];
const casNew=()=>({m:0,tot:0,b:{},pet:{n:'',g:0,col:'c-verde',hat:'',toy:''},own:{'c-verde':1,'b-rojo':1},ban:'b-rojo',chest:'',act:'',pd:'',pr:null,epk:null,pend:0});
// lo guardado, saneado: números de verdad (no texto), nada negativo ni roto, y lo que lleva puesto, suyo
function casFix(c){const N=casNew(),obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),num=v=>{v=Number(v);return Number.isFinite(v)&&v>0?Math.floor(v):0};
  if(!obj(c))return N;const r=Object.assign(N,c);
  r.m=num(r.m);r.tot=Math.max(num(r.tot),r.m);r.pend=num(r.pend);
  if(r.bond!=null&&!obj(r.bond))delete r.bond;if(r.dec!=null&&!obj(r.dec))delete r.dec;if(typeof r.hn!=='string')r.hn='';
  for(const k of['b','own','trs','eggs','drs','rk','hs'])if(!obj(r[k]))r[k]=k==='own'?casNew().own:{};
  for(const k in r.b)r.b[k]=Math.min(3,num(r.b[k]));
  r.own['c-verde']=1;r.own['b-rojo']=1;
  r.pet=Object.assign(casNew().pet,obj(r.pet)?r.pet:{});r.pet.g=num(r.pet.g);r.pet.n=typeof r.pet.n==='string'?r.pet.n.replace(/[<>&"]/g,'').slice(0,16):'';
  for(const k of['col','hat','toy','ch'])if(r.pet[k]!=null&&typeof r.pet[k]!=='string')delete r.pet[k];
  if(!r.own[r.pet.col])r.pet.col='c-verde';if(r.pet.hat&&!r.own[r.pet.hat])r.pet.hat='';if(r.pet.toy&&!r.own[r.pet.toy])r.pet.toy='';if(!r.own[r.ban])r.ban='b-rojo';
  for(const id in r.eggs){const e=r.eggs[id];if(!obj(e))delete r.eggs[id];else e.xp0=num(e.xp0)}
  for(const id in r.drs)if(!obj(r.drs[id]))delete r.drs[id];
  if(typeof r.comp!=='string'||(r.comp&&!r.drs[r.comp]))r.comp='';
  if(r.exp&&!(obj(r.exp)&&[1,4,8].includes(r.exp.h)&&Number.isFinite(+r.exp.back)&&+r.exp.back<Date.now()+9*3600e3))r.exp=null;
  return r}
const casRawS=(()=>{try{return localStorage.getItem('cm-cas')}catch(e){return null}})();
let cas=casFix(store.get('cas',null));
let casUI={tip:'',tipT:0,buy:''};
const casSave=()=>store.set('cas',cas);
if(casRawS&&casRawS!==JSON.stringify(cas))casSave();   // si había que arreglar algo, se guarda ya arreglado
const casLv=id=>Math.max(0,Math.min(3,cas.b[id]|0));
const casStage=()=>{let s=0;CAS_ST.forEach((x,i)=>{if(cas.pet.g>=x.g)s=i});return s};
const casCap=()=>CAS_CAP[casLv('nido')];
const casCoins=xp=>xp>0?Math.max(1,Math.round(xp/4)):0;
// lo llama rpgGain con la experiencia que acabas de ganar
function casEarn(xp){const n=casCoins(xp);if(!n)return 0;cas.m+=n;cas.tot+=n;cas.act=today();casSave();return n}
const casChestOk=()=>cas.act===today()&&cas.chest!==today();
function casChest(){if(!casChestOk())return;const n=15+Math.floor(Math.random()*26);cas.m+=n;cas.tot+=n;cas.chest=today();
  // a veces, además, un regalo de la tienda que aún no tienes (de los baratos)
  let gift=null;if(Math.random()<.25){const L=CAS_SH.filter(x=>!x.tr&&!x.mer&&!x.rk&&!cas.own[x.id]&&x.c>0&&x.c<=45&&casReqOk(x.r));if(L.length){gift=L[Math.floor(Math.random()*L.length)];cas.own[gift.id]=1}}
  casSave();sfx('lv');casUI.tip=`¡Cofre del día: ${n} monedas${gift?` y ${gift.n.toLowerCase()}`:''}!`;casUI.tipT=Date.now();render()}
function casUp(id){const B=CAS_B.find(b=>b.id===id),l=casLv(id);if(!B||l>=3)return;const c=B.c[l],rq=B.r[l];
  if(!casReqOk(rq)){toast(`Para mejorarlo: ${casReqTxt(rq).replace(/^./,m=>m.toLowerCase())}.`);return}
  if(cas.m<c){toast(`Te faltan ${c-cas.m} monedas.`);return}
  cas.m-=c;cas.b[id]=l+1;casSave();sfx('end');casUI.tip=id==='nido'?'¡Nido más grande! Ahora puedo crecer más.':`¡${B.n}: nivel ${l+1}!`;casUI.tipT=Date.now();render()}
function casFeed(id){const F=CAS_F.find(f=>f.id===id);if(!F)return;if(casAway()){toast(`${cas.pet.n||'Tu dragón'} está explorando: dale de comer cuando vuelva.`);return}if(!casReqOk(F.r)){toast(`Para la ${F.n.toLowerCase()}: ${casReqTxt(F.r).replace(/^./,m=>m.toLowerCase())}.`);return}const s0=casStage();
  if(s0>=casCap()&&(s0===CAS_ST.length-1||cas.pet.g+F.g>=CAS_ST[s0+1].g)){toast(s0===CAS_ST.length-1?'Tu dragón ya es un gran dragón.':'Para seguir creciendo necesita un nido más grande: mejóralo en «Construir».');return}
  if(cas.m<F.c){toast(`Te faltan ${F.c-cas.m} monedas.`);return}
  cas.m-=F.c;cas.pet.g+=F.g;const s1=casStage();casSave();bondAdd('come');sfx(s1>s0?'lv':'move');if(s1>s0)later(()=>casCelebrate(s1),250);
  casUI.tip=s1>s0?(s0===0?'¡Ha nacido tu dragón! Ponle nombre.':`¡Ha crecido! Ya es ${CAS_ST[s1].n.toLowerCase()}.`):['¡Ñam!','¡Qué rico!','¡Gracias!','¡Más, más!'][Math.floor(Math.random()*4)];casUI.tipT=Date.now();render()}
function casBuy(id){const it=CAS_SH.find(x=>x.id===id);if(!it)return;
  if(it.rk&&!cas.own[id]){toast(`Es el premio por una racha de ${it.rk} días seguidos.`);return}
  if(it.mer&&!cas.own[id]){toast('Solo lo vende el mercader ambulante, algunos días.');return}
  if(it.tr&&!cas.own[id]){const J=REG[it.tr-1];toast(`Es el tesoro ${J?regDe(J):''}: vence a su jefe en la Ruta.`);return}
  if(!cas.own[id]&&!casReqOk(it.r)){toast(`Para conseguirlo: ${casReqTxt(it.r).replace(/^./,m=>m.toLowerCase())}.`);return}
  if(!cas.own[id]){if(cas.m<it.c){toast(`Te faltan ${it.c-cas.m} monedas.`);return}cas.m-=it.c;cas.own[id]=1;sfx('end')}
  // comprar o tocar algo tuyo: te lo pones (tocar lo que llevas puesto en sombreros o juguetes: te lo quitas)
  if(it.k==='col')cas.pet.col=id;else if(it.k==='ban')cas.ban=id;else if(it.k==='hat')cas.pet.hat=cas.pet.hat===id?'':id;else if(it.k==='toy')cas.pet.toy=cas.pet.toy===id?'':id;
  casSave();render()}
function casPet(){if(casAway()){casUI.tip=`Está explorando ${cas.exp.lug}. Vuelve ${casHora(cas.exp.back)}.`;casUI.tipT=Date.now();render();return}const s=casStage();if(s)bondAdd('toca');if(!s){casUI.tip='Todavía es un huevo: dale de comer para que nazca.';casUI.tipT=Date.now();render();return}
  // tocarlo: te cuenta algo; con un juguete, juega (y crece un poquito, una vez al día)
  if(cas.pet.toy&&cas.pd!==today()&&s<casCap()+1){cas.pd=today();cas.pet.g+=2;casSave();casUI.tip='¡Qué bien lo paso jugando contigo!'}
  else casUI.tip=CAS_TIPS[Math.floor(Math.random()*CAS_TIPS.length)];
  casUI.tipT=Date.now();render()}
// ---------- dibujo ----------
const casCol=()=>(CAS_SH.find(x=>x.id===cas.pet.col)||CAS_SH[0]).v,casBan=()=>(CAS_SH.find(x=>x.id===cas.ban)||CAS_SH.find(x=>x.k==='ban')).v;
// la pestaña «Castillo» de la hoja del personaje, en cinco partes (en las pruebas, todas a la vez)
const CASV=[['drag','Dragón'],['cons','Construir'],['tien','Tienda'],['col','Colección'],['trof','Trofeos']],CASV_K=CASV.map(v=>v[0]);
let casV=(()=>{const v=store.get('casV',null);return CASV_K.includes(v)?v:/[?&]test\b/.test(location.search)?'todo':'drag'})();
function casTo(v){if(casV!=='todo'&&CASV_K.includes(v)){casV=v;store.set('casV',v)}}
function casSeg(){return`<div class="seg casseg" id="segCas">${CASV.map(([k,t])=>`<button data-a="casv" data-v="${k}" class="${casV===k?'on':''}" aria-pressed="${casV===k}">${t}</button>`).join('')}</div>`}
function casTab(){const on=k=>casV==='todo'||casV===k;const s=casStage(),cap=casCap(),nx=CAS_ST[s+1],P=cas.pet,tip=casUI.tip&&Date.now()-casUI.tipT<6000?casUI.tip:'';
  const coin=n=>`<span class="coin" aria-hidden="true"></span><b>${fmtN(n)}</b>`;
  let x=`<div class="casbar"><span class="casm" aria-label="${cas.m} monedas">${coin(cas.m)} <span>monedas</span></span>${casChestOk()?`<button class="btn pri" data-a="caschest">${ico('gift')} Abrir el cofre del día</button>`:cas.chest===today()?'<span class="sub">Cofre de hoy abierto ✓</span>':'<span class="sub">Haz algo hoy y abrirás el cofre del día</span>'}</div>`;
  x+=`<div class="casview">${casScene()}<button class="caspet${casTrickNow()?' trk-'+casTrickNow():''}" data-a="caspet" aria-label="Tocar a tu dragón">${casTrickFx(casTrickNow())}${casAway()?petAwayIco().replace('width="34" height="30"','width="64" height="56"'):casDragon(s>=4?86:72,!!tip)}</button>${tip?`<p class="castip" role="status">${escH(tip)}</p>`:''}</div>`;
  x+=casSeg();
  // el dragón
  if(on('drag'))x+=`<h3 class="lab">Tu dragón</h3><div class="caspc"><label class="vh" for="casName">Nombre de tu dragón</label><input id="casName" class="rpgnm" maxlength="16" placeholder="${s?'Ponle nombre':'(cuando nazca, ponle nombre)'}" autocomplete="off" spellcheck="false" value="${escH(P.n||'')}"${s?'':' disabled'}>
    ${s?`<div class="chips" role="group" aria-label="Su carácter" style="margin:2px 0 8px">${PET_CH.map(([c,t,d])=>`<button class="chip${petChMain()===c?' on':''}" data-a="casch" data-v="${c}" aria-pressed="${petChMain()===c}" title="Habla ${d}">${t}</button>`).join('')}</div>`:''}
    <p class="sub">${CAS_ST[s].n}${nx?` · ${fmtN(Math.max(0,nx.g-P.g))} de comida para ${nx.n.toLowerCase()}`:' · ¡ya no puede crecer más!'}</p>
    ${nx?`<div class="xpb"><i style="width:${Math.min(100,(P.g-CAS_ST[s].g)/(nx.g-CAS_ST[s].g)*100).toFixed(0)}%"></i></div>`:''}
    ${s>=cap&&nx?`<p class="warn">Para que siga creciendo, mejora el nido del dragón.${cas.pend>0?` Tiene guardados ${fmtN(cas.pend)} de crecimiento para entonces.`:''}</p>`:''}</div>
    <div class="casfood">${CAS_F.map(f=>{const lk=!casReqOk(f.r);return`<button class="casf${lk?' lk':''}" data-a="casfeed" data-v="${f.id}"${cas.m<f.c||lk?' aria-disabled="true"':''}${lk?` title="${escH(casReqTxt(f.r))}"`:''}><span class="e" aria-hidden="true">${ico(lk?'lock':f.e,lk?'mut':'')}</span><span>${f.n}</span><small>${coin(f.c)} · +${f.g}</small></button>`}).join('')}</div>`;
  if(on('drag'))x+=bondSection()+casExpSection()+histSection();if(on('col'))x+=casDrSection();
  // construir
  if(on('cons'))x+=`<h3 class="lab">Construir</h3><p class="sub" style="margin:-2px 0 8px">Algunas mejoras piden, además de monedas, algo de lo que aprendes o juegas.</p><div class="topics">${CAS_B.map(B=>{const l=casLv(B.id),c=B.c[l],rq=l<3?B.r[l]:null,lk=!casReqOk(rq);return`<button class="topic casb${lk?' lk':''}" data-a="casup" data-v="${B.id}"${l>=3?' disabled':cas.m<c||lk?' aria-disabled="true"':''}><span class="tick" aria-label="nivel ${l} de 3">${l}/3</span><span class="tt">${B.n}<small>${lk?`${ico('lock','mut')} Para el nivel ${l+1}: ${casReqTxt(rq).replace(/^./,m=>m.toLowerCase())}`:B.d}</small></span><span class="rr">${l>=3?'✓':coin(c)}</span></button>`}).join('')}</div>`;
  if(on('cons'))x+=decoSection();
  // tienda
  const grp=(k,t)=>`<p class="lab" style="margin-top:12px">${t}</p><div class="chips casshop">${CAS_SH.filter(i=>i.k===k&&(!i.mer||cas.own[i.id])).map(i=>{const own=!!cas.own[i.id],on=i.k==='col'?P.col===i.id:i.k==='ban'?cas.ban===i.id:i.k==='hat'?P.hat===i.id:P.toy===i.id;
    if(i.rk&&!own)return`<button class="chip" data-a="casbuy" data-v="${i.id}" aria-disabled="true">${ico('lock','mut')} ${i.v?`<i class="sw" style="background:${i.v}" aria-hidden="true"></i>`:''}${i.n} · racha de ${i.rk} días</button>`;
    if(i.tr&&!own){const J=REG[i.tr-1];return`<button class="chip" data-a="casbuy" data-v="${i.id}" aria-disabled="true" title="Tesoro ${J?regDe(J):''}">${ico('lock','mut')} ${i.v?`<i class="sw" style="background:${i.v}" aria-hidden="true"></i>`:''}${i.n} · tesoro</button>`}
    const lk=!own&&!casReqOk(i.r);return`<button class="chip${on?' on':''}" data-a="casbuy" data-v="${i.id}" aria-pressed="${on}"${!own&&(cas.m<i.c||lk)?' aria-disabled="true"':''}${lk?` title="${escH(casReqTxt(i.r))}"`:''}>${lk?ico('lock','mut')+' ':''}${i.v?`<i class="sw" style="background:${i.v}" aria-hidden="true"></i>`:''}${i.n}${own?'':` · ${coin(i.c)}`}</button>`}).join('')}</div>`;
  if(on('trof'))x+=casTrofSection();
  if(on('tien'))x+=merSection()+`<h3 class="lab">Tienda</h3>${grp('col','Color del dragón')}${grp('hat','Para ponerse')}${grp('toy','Juguetes (tócalo para jugar)')}${grp('ban','Estandartes')}`;
  if(on('tien')||on('drag'))x+=`<details class="rpgd"><summary>Cómo se ganan monedas</summary><ul><li>Con todo lo que te da experiencia: 1 moneda por cada 4 XP. Ganar a un rival más fuerte que tú da más.</li><li>Cada día, cuando hayas hecho algo (una partida, un desafío, una lección…), puedes abrir el <b>cofre del día</b>: de 15 a 40 monedas y, a veces, un regalo.</li><li>Lo que lleva ${ico('lock','mut')} pide algo más: completar temas de la Ruta, resolver desafíos, ganar partidas, analizarlas, mantener la racha o conseguir logros. Tócalo y te dice qué falta.</li><li>Tu dragón crece comiendo y también con tu ajedrez: cada tema de la Ruta (+8), examen aprobado (+25), región conquistada (+40), lección de Primeros pasos (+5) y cada récord de Elo.</li><li>Cada jefe de la Ruta guarda un tesoro para tu castillo: un color o un estandarte que no se compran, y monedas.</li><li>Nada se pierde si no juegas: tu dragón te espera.</li></ul></details>`;
  return x}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='casName'){cas.pet.n=e.target.value.replace(/[<>&"]/g,'').trim().slice(0,16);casSave();render()}});
// ---------- tu dragón junto al tablero ----------
// Mira la partida contigo y reacciona: tus capturas y las de la máquina, el enroque, el jaque, una jugada tuya que
// empeora mucho la posición (lo dice después de que la máquina haya respondido: no avisa antes) y el final.
// Solo con el modo aventura y si no lo has quitado en «Más opciones». Tocarlo: un consejo.
let petOn=store.get('petOn',true)!==false;
const petUI={n:-1,g:null,ev:null,last:-9,cast:false,said:'',mood:'',t:0,over:''};
const PET_PN={p:'peón',n:'caballo',b:'alfil',r:'torre',q:'dama'},PET_V={p:1,n:3,b:3,r:5,q:9};
const petShow=()=>!!(rpgOn&&petOn&&tab==='play'&&!act&&game);
function petSay(t,mood){petUI.said=t;petUI.mood=mood||'';petUI.t=Date.now();petUI.last=moves.length;sfx(mood==='sad'?'petsad':'pet');
  clearTimeout(petSay.h);petSay.h=setTimeout(()=>{petUI.said='';petUI.mood='';const e=$('petSay');if(e)e.hidden=true;petPaint()},3800)}
const petPick=L=>L[Math.floor(Math.random()*L.length)];
// mira qué ha cambiado desde el último pintado (una vez por jugada) y elige qué decir
function petWatch(){if(petAway())return;
  if(!game||game!==petUI.g){petUI.g=game;petUI.n=moves.length;petUI.ev=null;petUI.cast=false;petUI.over='';petUI.last=-9;
    if(game&&casStage()&&!over&&moves.length<=(game.base||0)+1)petSay(petT('start'),'happy');return}
  if(over&&petUI.over!==over){petUI.over=over;const w=over.indexOf('Has ganado')>=0,l=over.indexOf('Gana la máquina')>=0||/rendido|abandonado/.test(over);
    petSay(petT(w?'win':l?'lose':'draw'),w?'happy':l?'sad':'');if(!petComp()&&moves.length-(game.base||0)>=10)bondAdd('juega');return}
  if(over||moves.length===petUI.n)return;
  const n=moves.length,m=moves[n-1],mine=m&&cOf(m.p)===pc,duoG=!!game.duo;petUI.n=n;if(!m||duoG)return;
  const cap=m.c?m.c.toLowerCase():'',cv=PET_V[cap]||0,yev=e=>e==null?null:(pc==='w'?e:-e);
  let say=null,mood='',hi=false;
  if(!mine&&T===pc){const ev=yev(evalW);   // ya ha respondido la máquina: ¿tu jugada anterior era mala?
    if(petUI.ev!=null&&ev!=null&&petUI.ev-ev>=250&&petUI.ev>-600&&Math.abs(ev)<MATE/2){say=petT('blunder');mood='sad';hi=true}
    petUI.ev=ev}
  if(!say&&!mine&&cv>=3){say=petT('lost',{p:cap});mood='sad';hi=true}
  if(!say&&mine&&cv>=3){say=petT('cap',{p:cap});mood='happy';hi=cv>=5}
  if(!say&&mine&&(m.fl===3||m.fl===4)&&!petUI.cast){petUI.cast=true;say=petT('castle');mood='happy'}
  if(!say&&mine&&m.pr){say=petT('promo');mood='happy';hi=true}
  if(!say&&mine&&/[+]$/.test(m.san||'')&&Math.random()<.5){say=petT('check');mood='happy'}
  if(say&&(hi||n-petUI.last>=4))petSay(say,mood)}
function petPaint(){const b=$('petMini'),s=$('petSay'),row=$('evalrow');if(!b)return;const on=petShow();b.hidden=!on;row.classList.toggle('pet',on);
  if(!on){s.hidden=true;return}
  const mood=petUI.said?petUI.mood:'';b.innerHTML=petAway()?petAwayIco():casDragon(30,mood==='happy'?true:mood==='sad'?'sad':false,true,petLook());
  b.setAttribute('aria-label',`${petComp()?petComp().nm:(cas.pet.n||'Tu dragón')}: tócalo y te da un consejo`);
  s.hidden=!petUI.said;if(petUI.said)s.textContent=petUI.said}
function petAwayIco(){return'<svg viewBox="0 0 40 34" width="34" height="30" aria-hidden="true"><path d="M4 8l10-4 12 4 10-4v22l-10 4-12-4-10 4z" fill="#f3e4c7" stroke="#8c7a5a" stroke-width="1.5"/><path d="M14 4v22M26 8v22" stroke="#c9b48c" stroke-width="1.2"/><path d="M9 18l6-4 6 5 7-6" fill="none" stroke="#d4523f" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M27 10l3 3m0-3l-3 3" stroke="#d4523f" stroke-width="1.6"/></svg>'}
function petSync(){casSync();const dlgOpen=($('petDlg')&&!$('petDlg').hidden)||($('helloDlg')&&!$('helloDlg').hidden);
  if(rpgOn&&!dlgOpen&&!casBusy()){if(!rpgQuiet){if(casBackOk()){casExpBack();return}if(cas.celD){casDrCelShow(cas.celD);return}}if(cas.cel&&!casAway()){casCelShow(cas.cel);return}if(engPending())return}
  if(petShow())petWatch();petPaint()}
function petPoke(){if(!petComp()&&!casAway())bondAdd('toca');if(petAway()){petSay(`Estoy explorando ${cas.exp.lug}. ¡Vuelvo ${casHora(cas.exp.back)}!`);petPaint();return}if(!casStage()){petSay('¡Dame de comer en el castillo y naceré!');petPaint();return}petSay(petT('tip')+petPick(CAS_TIPS),'happy');petPaint()}

// ---------- tu dragón crece con tu ajedrez ----------
// Además de la comida: cada tema de la Ruta (+8), examen aprobado (+25), región conquistada (+40), lección de Primeros
// pasos (+5) y cada récord de Elo (+1 por cada 2 puntos por encima del anterior). Si el nido no le deja crecer más,
// lo que sobra se guarda (cas.pend) y llega al mejorar el nido.
const casPts=()=>Object.keys(prog.t).filter(k=>prog.t[k]).length*8+Object.values(prog.ex).filter(e=>e&&e.p&&e.g).length*25+(rpg?Object.keys(rpg.jefes).filter(k=>rpg.jefes[k]).length:0)*40+(typeof ppDone==='function'?ppDone():0)*5;
const casMaxG=()=>{const c=casCap();return c>=CAS_ST.length-1?Infinity:CAS_ST[c+1].g-1};
function casGrow(n){if(!(n>0))return 0;const room=Math.max(0,casMaxG()-cas.pet.g),add=Math.min(n,room);cas.pet.g+=add;cas.pend=(cas.pend||0)+n-add;return add}
function casSync(){casEggSync();let n=0,why='';
  if(rpg){const L=REG.filter(J=>rpg.jefes[J.n]&&!(cas.trs&&cas.trs[J.n]));   // tesoros de jefes que ya habías vencido
    if(L.length){for(const J of L)casTreasure(J.n,true);toastQ(`Tesoros de ${L.length===1?'la región que ya conquistaste':'las regiones que ya conquistaste'}: míralos en la tienda de tu castillo.`)}}
  const P=casPts();if(cas.pr==null)cas.pr=0;
  if(P>cas.pr){n+=P-cas.pr;cas.pr=P;why='con lo que has aprendido'}
  const e=coach.elo;if(e!=null){if(cas.epk==null)cas.epk=e;else if(e>cas.epk){n+=Math.round((e-cas.epk)/2);cas.epk=e;if(!why)why='con tu récord de Elo'}}
  const s0=casStage();
  if(!s0){if(n){cas.pend=(cas.pend||0)+n;casSave()}return}   // aún es un huevo: lo ganado le espera
  // lo guardado (el nido no le dejaba, o aún era un huevo) llega cuando ya cabe
  if(cas.pend>0&&casMaxG()>cas.pet.g){n+=cas.pend;cas.pend=0;if(!why)why='ahora que tiene sitio para crecer'}
  if(!n){if(P!==cas.pr)casSave();return}
  const add=casGrow(n);casSave();   // lo que no cabe, casGrow lo guarda en cas.pend
  const s1=casStage(),N=cas.pet.n||'Tu dragón';
  if(s1>s0){toastQ(`¡${N} ha crecido ${why}!`);casCelebrate(s1)}else if(add>=5)toastQ(`${N} crece ${why} (+${add}).`)}
// ---------- tu dragón en toda la app ----------
// La cabeza (para la cabecera): el huevo si aún no ha nacido.
// Lo que dice tu dragón en un panel (desafíos, temas, repaso): solo si ya ha nacido y está el modo aventura
const petOk=()=>rpgOn&&!petAway()&&(!!petComp()||casStage()>0);
const mainName=()=>escH(cas.pet.n||'Tu dragón');
const petName=()=>{const C=petComp();return C?escH(C.nm):mainName()};
function petLine(t,mood){return petOk()?`<p class="sub petline"><span class="pm" aria-hidden="true">${casDragon(26,mood,true,petLook())}</span><b>${petName()}:</b> ${t}</p>`:''}
// la misma frase mientras no cambia el ejercicio (render pinta muchas veces)
const petPickS=(L,k)=>L[Math.abs(k|0)%L.length];
function petEx(e,ok){if(!petOk()||!act)return'';const k=(act.i||0)+(e&&e.r||0)+(pst.n||0);
  if(act.st==='ok'){if(act.kind==='reto'){if(act.shown)return petLine(petT('puzShown',0,k),false);
      if(act.hinted)return petLine(petT('puzHint',0,k),true);
      if(ok&&pst.st>=3)return petLine(petT('puzStreak',{n:pst.st},k),true);
      return petLine(petT(ok?'puzOk':'puzSlow',0,k),ok)}
    return petLine(petT('exOk',0,k),true)}
  if(act.st==='ask'&&act.msg)return petLine(petT('puzFail',0,k),'sad');
  if(act.st==='bad')return petLine(petT('exBad',0,k),'sad');
  return''}
// ---------- celebración cuando crece ----------
// Al pasar de etapa: una ventana con su forma nueva y lo que le falta para la siguiente. Si estás en medio de una partida,
// espera a que acabe. En las pruebas (rpgQuiet) no sale sola.
const casBusy=()=>!!(tab==='play'&&!act&&game&&!over&&moves.length>(game.base||0));   // en mitad de una partida (con alguna jugada)
function casCelebrate(s1){if(rpgQuiet&&!casCelebrate.force)return;if(casBusy()||casAway()){cas.cel=Math.max(cas.cel||0,s1);casSave();return}casCelShow(s1)}
function casCelShow(s1){cas.cel=0;casSave();sfx('hatch');const N=mainName(),nx=CAS_ST[s1+1],cap=casCap();
  petDlg(`<div class="hatch born">${casDragon(s1>=4?120:110,true)}</div><h2 id="petT">${s1===1?`¡Ha nacido ${cas.pet.n?N:'tu dragón'}!`:`¡${N} ha crecido!`}</h2>
    <p class="ln">Ya es <b>${CAS_ST[s1].n.toLowerCase()}</b>.${nx?` Para ser ${nx.n.toLowerCase()} le faltan ${fmtN(Math.max(0,nx.g-cas.pet.g))} de crecimiento: comida y, sobre todo, lo que aprendes (temas, exámenes, regiones y récords de Elo).`:' ¡Ya es un gran dragón! Más no puede crecer.'}</p>
    ${nx&&s1>=cap?'<p class="warn">Para la siguiente etapa necesita un nido más grande: mejóralo en el castillo.</p>':''}
    <div class="lact"><button class="btn pri" data-pd="ok">¡Genial!</button><button class="btn" data-pd="cas-drag">Ver el castillo</button></div>`)}
// ventana del dragón (celebración y saludo): Escape o tocar fuera la cierra
function petDlg(h){{const o=$('petDlg');if(o&&!o.hidden){(petDlg.q||(petDlg.q=[])).push(h);return}}petDlg.n=(petDlg.n||0)+1;let el=$('petDlg');if(!el){el=document.createElement('div');el.id='petDlg';el.className='sheet';el.innerHTML='<div class="sheetIn" id="petIn" role="dialog" aria-modal="true" aria-labelledby="petT"></div>';document.body.appendChild(el)}
  $('petIn').innerHTML=h;el.hidden=false;document.body.classList.add('noscroll');const b=el.querySelector('[data-pd]');if(b)b.focus()}
function petDlgClose(go){const el=$('petDlg');if(el)el.hidden=true;document.body.classList.remove('noscroll');
  if(petDlg.q&&petDlg.q.length){const h=petDlg.q.shift();setTimeout(()=>{const o=$('petDlg');if(o&&!o.hidden)petDlg.q.unshift(h);else petDlg(h)},220)}
  if(go&&go.startsWith('comp-')){casCompSet(go.slice(5));return}
  if(go&&go.startsWith('cas-')){casTo(go.slice(4));rpgShow(true,'cas');return}
  if(go&&go.startsWith('hist-')){histShow(+go.slice(5));return}
  if(go==='mis'){rpgShow(true,'mis');return}
  if(go==='cas')rpgShow(true,'cas');else if(go&&go.startsWith('plan')){const t=document.createElement('button');t.dataset.a='plan';t.dataset.i=go.slice(4);t.hidden=true;document.body.appendChild(t);t.click();t.remove()}else render()}
document.addEventListener('click',e=>{const el=$('petDlg');if(!el||el.hidden)return;const b=e.target.closest('#petDlg [data-pd]');if(b){petDlgClose(b.dataset.pd);return}if(e.target===el)petDlgClose()});
document.addEventListener('keydown',e=>{const el=$('petDlg');if(!el||el.hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();petDlgClose();return}
  if(e.key==='Tab'){const B=[...el.querySelectorAll('[data-pd]')],i=B.indexOf(document.activeElement);e.preventDefault();B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus()}},true);
// ---------- saludo del día ----------
// La primera vez que abres la app cada día: te saluda, te recuerda la racha y te propone por dónde empezar (tu plan).
const greetNeed=()=>!rpgQuiet&&petOk()&&!petAway()&&store.get('greet','')!==today()&&!location.hash&&!helloNeed()&&!ajdNeed();
function greetShow(){store.set('greet',today());const h=new Date().getHours(),R=rachaNow(),P=plan()[0];
  const hola=h<6?'¡Buenas noches!':h<13?'¡Buenos días!':h<21?'¡Buenas tardes!':'¡Buenas noches!';
  const rt=R.cur>0?(R.today?`Hoy ya llevamos racha: ${R.cur} ${R.cur===1?'día':'días'}.`:`Llevamos ${R.cur} ${R.cur===1?'día':'días'} seguidos: ¡hoy no la rompamos!`):'Hoy empezamos racha nueva.';
  petDlg(`<div class="hrow">${casDragon(60,true,false,petLook())}<h2 id="petT">${hola} Soy ${petName()}.</h2></div><p class="ln">${rt}${casChestOk()?' Y el cofre del día te espera en el castillo.':''}</p>
    ${P?`<p class="lab" style="margin-top:12px">Hoy te propongo</p><div class="topics"><button class="topic" data-pd="plan0"><span class="tick">1</span><span class="tt">${P.t}<small>${P.d}</small></span></button></div>`:''}
    <div class="lact"><button class="btn" data-pd="ok">Ahora no</button></div>`)}
// ---------- el carácter de tu dragón: cómo habla ----------
// valiente (con energía), sabio (con calma y consejos) o bromista (con humor). {un} «un caballo»/«una torre»,
// {mi} «mi caballo», {su} «su caballo» (con mayúscula: {Un}, {Mi}, {Su}); {n} un número.
const PET_CH=[['valiente','Valiente','con energía'],['sabio','Sabio','con calma y consejos'],['bromista','Bromista','con humor']];
const PET_TXT={
 valiente:{start:['¡A por ellos!','¡Vamos allá! Esta la ganamos.','¡A jugar! Estoy contigo.','¡En guardia! Hoy toca ganar.','¡Que se prepare la máquina!'],
  win:['¡Victoria! ¡Somos imparables!','¡Hemos ganado! ¡Qué batalla!','¡Toma ya! ¡Ganamos!','¡Lo sabía! ¡Eres un campeón!','¡Ganada con todo! ¡Así se juega!'],
  lose:['¡La próxima es nuestra!','Hemos perdido una batalla, no la guerra.','¡Ánimo! Mira tus fallos y volvemos más fuertes.','¡Esto no se queda así! ¡Otra!','Hoy no ha salido. ¡Mañana atacamos más fuerte!'],
  draw:['Tablas: nadie ha podido con nadie.','¡Bien defendido! Tablas.','¡Empate! La próxima la rompemos.'],
  blunder:['¡Uf! Esa nos ha costado cara.','Ay… ahí nos han pillado. ¡Concéntrate!','Hmm, mal paso. ¡A recuperarnos!'],
  lost:['¡Ay, {mi}!','¡Nos han quitado {un}! ¡Venganza!','¡Grr! Se ha llevado {mi}.','¡Se han atrevido con {mi}!','¡Me las pagarán por {mi}!'],
  cap:['¡Ñam! {Un} menos para ellos.','¡Toma! Nos llevamos {su}.','¡Bien! {Un} para la colección.','¡Zas! {Su} ya es nuestro.','¡Al ataque! {Un} fuera.'],
  castle:['¡Bien enrocado! Tu rey está a salvo.','¡Al castillo! Tu rey ya está protegido.','¡Rey protegido! ¡Ahora, al ataque!'],
  promo:['¡Coronación! ¡Qué poder!','¡Una dama nueva! ¡A por todas!'],check:['¡Jaque!','¡Jaque! ¡Que tiemble su rey!','¡Jaque! ¡No le dejes respirar!','¡Jaque! ¡Sigue apretando!'],
  puzOk:['¡Bien visto!','¡Eso es! ¡Rápido como el rayo!','¡Toma ya!','¡Directo al blanco!','¡Imparable!'],puzSlow:['Resuelto. A la próxima, a la primera.','¡Lo has sacado! La próxima, sin dudar.'],
  puzStreak:['¡{n} seguidos! ¡Somos imparables!','¡{n} seguidos! ¡Qué racha llevamos!'],puzHint:['Con pista también vale. La próxima, sin ella.','Con pista, pero lo has sacado. ¡Bien!'],
  puzShown:['Mírala bien: la próxima la vemos a la primera.','Esta era difícil. Fíjate en la primera jugada: es la clave.'],
  puzFail:['Casi… mira otra vez qué amenaza el rival.','¡Esa no! Busca jaques, capturas y amenazas.','No pasa nada: vuelve a mirarlo con calma.','¡No te rindas! Mira qué piezas están sin defender.','¡Otra vez! Esta vez, a por el rey.'],
  exOk:['¡Eso es!','¡Muy bien!','¡Así se hace!','¡Perfecto!','¡Bravo, campeón!'],exBad:['No te preocupes: con la flecha lo ves. Seguimos.','¡Arriba! Un fallo no nos para.'],
  plan:'esto es lo que más te ayudará hoy. ¡Vamos!',tip:'¡Escucha! '},
 sabio:{start:['Respira, mira el tablero y piensa cada jugada.','Empecemos con calma: primero, el centro.','Buena suerte. Piensa antes de mover.','Desarrolla tus piezas y cuida a tu rey.','Antes de cada jugada, mira qué hace el rival.'],
  win:['Bien jugado. La paciencia tiene premio.','Victoria merecida: has jugado con cabeza.','Has ganado. Repasa la partida: siempre se aprende algo.','Has jugado con calma y con plan. Así se gana.','Buena partida. Recuerda lo que funcionó.'],
  lose:['Perder enseña más que ganar. Miremos los fallos.','Una derrota es una lección. Revísala con calma.','Hoy no, pero cada partida te hace más fuerte.','Los grandes maestros también perdieron mucho al empezar.','Mira el momento en que cambió la partida: ahí está la lección.'],
  draw:['Tablas: un resultado justo.','Tablas. Ninguno encontró el camino a la victoria.','Tablas: a veces, defender bien es todo un mérito.'],
  blunder:['Esa jugada nos ha debilitado. Piensa en qué ha cambiado.','Hmm… antes de mover, pregúntate qué amenaza el rival.','De ese error se aprende. Sigamos con cuidado.'],
  lost:['Hemos perdido {un}. ¿Estaba defendido?','Adiós, {mi}. Cuida las piezas que quedan.','{Mi} se ha ido. Mira por qué.','{Un} perdido. Pregúntate si podías haberlo defendido.','Perder {un} no es el final: piensa en la siguiente jugada.'],
  cap:['Buena captura: {un} menos.','Bien: {su} era valioso.','{Un} ganado. Ahora, a no regalar nada.','{Un} ganado. Comprueba que no te devuelvan el golpe.','Captura limpia: {su} se va.'],
  castle:['Buen enroque: la seguridad del rey es lo primero.','Rey a salvo. Ahora, a desarrollar las piezas.','Enrocar a tiempo es de buenos jugadores.'],
  promo:['Coronación: el peón ha cumplido su viaje.','Un peón que llega al final vale una dama. Recuérdalo.'],check:['Jaque. ¿Qué puede hacer su rey?','Jaque. Bien, pero piensa en el plan.','Jaque. Un jaque sin plan a veces no ayuda: piensa el siguiente paso.','Jaque. ¿Puedes mejorar otra pieza a la vez?'],
  puzOk:['Bien visto: ese es el camino.','Correcto. Has visto la idea.','Exacto. Ese patrón te servirá en tus partidas.','Bien pensado. Ese es el patrón.','Correcto. Así se calcula.'],puzSlow:['Lo has encontrado. La próxima, a la primera.','Bien: lo has encontrado pensando. Eso cuenta.'],
  puzStreak:['{n} seguidos. Tu visión mejora.','{n} seguidos: así se entrena.'],puzHint:['La pista ayuda a aprender. La próxima, inténtalo sin ella.','Usar la pista es aprender. La próxima vez, recuérdala.'],
  puzShown:['Estudia la solución: la primera jugada es la clave.','Mira por qué funciona: la próxima vez la reconocerás.'],
  puzFail:['No es esa. Mira jaques, capturas y amenazas, en ese orden.','Piensa qué quiere hacer el rival.','Tómate tu tiempo: la buena está ahí.','Busca primero las jugadas forzadas: jaques y capturas.','Mira todas las piezas del rival, no solo las cercanas.'],
  exOk:['Correcto.','Muy bien pensado.','Exacto.','Bien razonado.','Así es.'],exBad:['Mira la flecha y entiende por qué. Eso es aprender.','Equivocarse es parte de aprender. Mira la idea.'],
  plan:'esto es lo que más te ayudará hoy.',tip:'Un consejo: '},
 bromista:{start:['¡A jugar! He traído palomitas.','¡Vamos! Prometo no comerme tus piezas… mucho.','¡Que empiece el espectáculo!','¡Atención! El dragón más gracioso del tablero entra en juego.','¡Que la máquina se ponga el casco!'],
  win:['¡Ganamos! ¡Esto hay que celebrarlo con tarta!','¡Victoria! Voy a hacer el baile del dragón.','¡Hemos ganado! La máquina está llorando aceite.','¡Ganamos! La máquina quiere hablar con su abogado.','¡Victoria! Hoy ceno doble.'],
  lose:['Bueno… la máquina ha tenido suerte. ¿Revancha?','¡Ay! Mañana la máquina no sabrá ni por dónde le vienen.','Perder también es de campeones… de vez en cuando.','He perdido… digo, hemos perdido… digo, ¡revancha!','La máquina ha hecho trampas. Seguro. Bueno, quizá no.'],
  draw:['Tablas: empate técnico de dragones.','Tablas. Nadie gana, nadie llora.','Tablas. Como cuando dos dragones se miran fijamente.'],
  blunder:['Uy, uy, uy… esa jugada no me la esperaba ni yo.','¡Ups! Creo que el tablero se ha movido solo.','Esa ha dolido. Me tapo los ojos con las alas.'],
  lost:['¡Nooo, {mi}! ¡Era mi favorito!','¡Se ha llevado {mi}! ¡Ladrón!','Adiós, {mi}… te echaré de menos.','¡Eh! ¡Devuélveme {mi}!','{Mi} se ha ido de vacaciones sin avisar.'],
  cap:['¡Ñam, ñam! {Un} riquísimo.','¡Para mi colección! {Un}.','¡Toma! Eso le pasa por dejarse {su}.','¡Crunch! {Un} con patatas.','¡Ja! {Su} estaba despistado.'],
  castle:['¡Rey a su castillo! Como yo cuando llueve.','¡Enroque! El rey se esconde en su torre.','¡Enroque! El rey se ha ido a echar la siesta.'],
  promo:['¡Peón a dama! Igual que yo, de huevo a dragón.','¡Coronación! Ese peón ya no me saluda.'],check:['¡Jaque! ¡Corre, rey, corre!','¡Jaque! Ese rey está sudando.','¡Jaque! El rey está buscando la salida de emergencia.','¡Jaque! Se oye llorar a un rey.'],
  puzOk:['¡Bien visto! ¿Tienes ojos de dragón?','¡Eso es! ¡Ni yo lo habría visto!','¡Toma ya! Me quito el sombrero.','¡Bien! ¿Me enseñas el truco?','¡Eso es! Voy a llamarte maestro.'],puzSlow:['¡Resuelto! A la segunda también cuenta… casi.','¡Resuelto! Con calma, como las tortugas ninja.'],
  puzStreak:['¡{n} seguidos! ¿Seguro que no eres un dragón?','¡{n} seguidos! Me estás dejando sin palabras.'],puzHint:['Con pista vale, pero no se lo digo a nadie.','Con pista… nuestro secreto.'],
  puzShown:['La solución era esa. Yo tampoco la había visto, tranquilo.','¡Era esa! La próxima te la sabes de memoria.'],
  puzFail:['Uy, esa no. ¡Prueba otra!','Casi… le has dado al de al lado.','Esa no era. ¡Pero me encanta tu valor!','Esa no… ¿probamos con los ojos abiertos?','¡Uy! El dragón dice: inténtalo otra vez.'],
  exOk:['¡Eso es!','¡Genial!','¡Bravo!','¡Toma ya!','¡Fenomenal!'],exBad:['No pasa nada: yo también me equivoco… a veces… mucho.','¡Error! Pero un error con estilo.'],
  plan:'si haces esto hoy, te invito a tarta.',tip:'Psst… '}};
const petChMain=()=>PET_TXT[cas.pet.ch]?cas.pet.ch:'valiente';
// quién te acompaña (en la cabecera, junto al tablero, en los desafíos…): tu primer dragón o uno de tu colección
const petComp=()=>{const id=cas.comp;return id&&cas.drs&&cas.drs[id]?DRS.find(d=>d.id===id)||null:null};
const petLook=()=>{const C=petComp();return C?{st:3,col:C.col,dec:C.dec}:undefined};
const petAway=()=>casAway()&&!petComp();
const petCh=()=>{const C=petComp();return C?C.ch:petChMain()};
// una frase del carácter de tu dragón; k: para que no cambie mientras no cambia lo que pasa (render pinta muchas veces)
function petT(ctx,v,k,ch){const B=PET_TXT[ch||petCh()][ctx];if(!B)return'';if(typeof B==='string')return B;
  let t=k==null?B[Math.floor(Math.random()*B.length)]:B[Math.abs(k|0)%B.length];v=v||{};
  const P=v.p?PET_PN[v.p]:'',f=v.p==='r'||v.p==='q',U=s=>s.charAt(0).toUpperCase()+s.slice(1);
  return t.replace(/\{(un|mi|su|n)\}/gi,(m,w)=>{const x=w.toLowerCase(),r=x==='n'?String(v.n):x==='un'?(f?'una ':'un ')+P:(x==='mi'?'mi ':'su ')+P;return w[0]===w[0].toUpperCase()&&x!=='n'?U(r):r})}
// ---------- tu colección de dragones (huevos raros) ----------
// Cada especie sale de un sitio (un tesoro de la Ruta, logros o una expedición). El huevo se incuba con la experiencia
// que ganas (150 XP) y el dragón nace y vive en tu castillo. Tu compañero sigue siendo el primero.
const DRS=[{id:'bosque',n:'Dragón del bosque',nm:'Musgo',col:'#3f7d3a',dec:'leaf',ch:'sabio',how:'el tesoro del Bosque (región 2) o una expedición'},
  {id:'roca',n:'Dragón de roca',nm:'Pedrusco',col:'#a07850',dec:'rock',ch:'valiente',how:'el tesoro del Desfiladero (región 3) o una expedición'},
  {id:'hielo',n:'Dragón de hielo',nm:'Escarcha',col:'#7fc0e8',dec:'ice',ch:'sabio',how:'el tesoro de la Fortaleza (región 4) o una expedición'},
  {id:'fuego',n:'Dragón de fuego',nm:'Brasa',col:'#d9542f',dec:'flame',ch:'valiente',how:'conseguir 10 logros o una expedición'},
  {id:'tormenta',n:'Dragón de tormenta',nm:'Trueno',col:'#7a5cc9',dec:'bolt',ch:'bromista',how:'conseguir 25 logros o una expedición'},
  {id:'dorado',n:'Dragón dorado',nm:'Oro',col:'#e0ad2c',dec:'shine',ch:'sabio',leg:1,how:'conquistar la Cumbre (región 5)'}];
const EGG_XP=150,DR_REG={2:'bosque',3:'roca',4:'hielo',5:'dorado'};
const casEggs=()=>cas.eggs||(cas.eggs={}),casDrs=()=>cas.drs||(cas.drs={});
const casDrHas=id=>!!(casEggs()[id]||casDrs()[id]);
function casEggGive(id,quiet){if(casDrHas(id))return false;const D=DRS.find(d=>d.id===id);if(!D)return false;casEggs()[id]={d:today(),xp0:rpg?rpg.xp:0};casSave();
  if(!quiet)toastQ(`¡Un huevo de ${D.n.toLowerCase()}! Se incuba en la colección de tu castillo con lo que juegas y aprendes.`);return true}
const casEggPct=id=>{const e=casEggs()[id];return e?Math.max(0,Math.min(1,((rpg?rpg.xp:0)-e.xp0)/EGG_XP)):0};
// de dónde salen los huevos (también para quien ya lo había conseguido antes de esta versión) y cuándo nacen
function casEggSync(){if(!rpg)return;let got=0;
  for(const n in DR_REG)if(rpg.jefes[n]&&casEggGive(DR_REG[n],true))got++;
  const L=Object.keys(logP||{}).length;if(L>=10&&casEggGive('fuego',true))got++;if(L>=25&&casEggGive('tormenta',true))got++;
  if(got)toastQ(got===1?'¡Tienes un huevo raro! Míralo en la colección de tu castillo.':`¡Tienes ${got} huevos raros! Míralos en la colección de tu castillo.`);
  for(const id in casEggs())if(casEggPct(id)>=1){delete cas.eggs[id];casDrs()[id]={d:today()};casSave();cas.celD=id}}
function casDrCelShow(id){const D=DRS.find(d=>d.id===id);cas.celD='';casSave();if(!D)return;sfx('hatch');
  petDlg(`<div class="hatch born">${casDragon(110,true,true,{st:3,col:D.col,dec:D.dec})}</div><h2 id="petT">¡Ha nacido ${D.nm}!</h2><p class="ln">Es un <b>${D.n.toLowerCase()}</b>, ${petChTxt(D.ch)}, y ya vive en tu castillo, con ${mainName()}. Si quieres, puede acompañarte en las partidas.</p><div class="lact"><button class="btn pri" data-pd="comp-${D.id}">Que me acompañe</button><button class="btn" data-pd="ok">¡Hola, ${D.nm}!</button></div>`)}
function casDrSection(){const E=casEggs(),H=casDrs(),n=Object.keys(H).length;
  const C=petComp(),mini=o=>casDragon(22,false,true,o).replace('class="dragon','class="dragon dmini');
  const who=n?`<p class="lab" style="margin:4px 0 6px">Te acompaña en las partidas</p><div class="chips" role="group" aria-label="Quién te acompaña">${[['',mainName()+(casAway()?' · explorando':''),undefined],...DRS.filter(D=>H[D.id]).map(D=>[D.id,D.nm,{st:3,col:D.col,dec:D.dec}])].map(([id,nm,o])=>{const on=(C?C.id:'')===id;return`<button class="chip pchip${on?' on':''}" data-a="cascomp" data-v="${id}" aria-pressed="${on}">${mini(o)}${nm}</button>`}).join('')}</div>`:'';
  return`<h3 class="lab">Tu colección de dragones <small>${n} de ${DRS.length}</small></h3>${who}<div class="drgrid">${DRS.map(D=>{
    if(H[D.id])return`<div class="drc on${C&&C.id===D.id?' comp':''}">${casDragon(54,false,true,{st:3,col:D.col,dec:D.dec})}<b>${D.nm}</b><small>${D.n} · ${PET_CH.find(c=>c[0]===D.ch)[1].toLowerCase()}</small>${C&&C.id===D.id?'<small class="drw">Te acompaña</small>':''}</div>`;
    if(E[D.id]){const p=casEggPct(D.id);return`<div class="drc egg">${casDragon(44,false,true,{st:0,col:D.col})}<b>Huevo</b><small>${D.n}</small><div class="xpb sm" role="progressbar" aria-label="Incubación" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p*100)}"><i style="width:${Math.round(p*100)}%"></i></div></div>`}
    return`<div class="drc no"><span class="drsil" aria-hidden="true">${casDragon(46,false,true,{st:D.leg?5:3,col:'#888888'})}</span><b>${D.leg?'Legendario':'¿?'}</b><small>Con ${D.how}</small></div>`}).join('')}</div>
    <p class="sub" style="margin-top:6px">Los huevos se incuban con la experiencia que ganas (${EGG_XP} XP) y nacen solos.</p>`}
// los de tu colección, paseando por el jardín del castillo
function casDrScene(){const P=[[205,214],[128,215],[96,212],[72,216],[150,218],[184,219]];let x='',i=0;
  for(const D of DRS){if(!casDrs()[D.id])continue;const [px,py]=P[i++%P.length];x+=casDragon(30,false,true,{st:3,col:D.col,dec:D.dec}).replace('<svg ',`<svg x="${px-19}" y="${py-30}" `)}
  return x}
// ---------- expediciones ----------
// Lo mandas a explorar 1, 4 u 8 horas; al volver trae monedas, crecimiento y, a veces, un regalo o un huevo raro.
// Si lo llamas antes, vuelve sin nada. Mientras está fuera, no reacciona en las partidas.
const EXP=[{h:1,m:[15,30],g:[3,6],gift:.1,egg:.03},{h:4,m:[50,90],g:[10,18],gift:.25,egg:.08},{h:8,m:[100,160],g:[20,35],gift:.4,egg:.15}];
const EXP_LUG=['el Bosque de las Tácticas','las cuevas del Desfiladero','las nubes de la Cumbre','la orilla del lago','las ruinas de la vieja torre','el valle de los peones',
  'la playa de las 64 conchas','el mercado de las piezas perdidas','el faro del norte','la biblioteca abandonada','el lago helado','las colinas de los caballos',
  'la isla de las torres','el jardín de los alfiles','las minas de cristal','el puente de los reyes','el volcán dormido','la aldea de los peones'];
const casAway=()=>!!(cas.exp&&cas.exp.back),casBackOk=()=>casAway()&&Date.now()>=cas.exp.back;
const rndI=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function casHora(t){const d=new Date(t),h=d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});return new Date().toDateString()===d.toDateString()?`a las ${h}`:`mañana a las ${h}`}
function casExpGo(h){const E=EXP.find(x=>x.h===h);if(!E||!casStage()||casAway())return;bondAdd('explora');
  cas.exp={h,t0:Date.now(),back:Date.now()+h*3600e3,lug:EXP_LUG[rndI(0,EXP_LUG.length-1)]};casSave();sfx('pet');casUI.tip='';render()}
function casExpCall(){if(!casAway())return;if(casBackOk()){casExpBack();return}cas.exp=null;casSave();toast(`${cas.pet.n||'Tu dragón'} ha vuelto antes de tiempo, sin traer nada.`);render()}
function casExpBack(){const E=EXP.find(x=>x.h===cas.exp.h)||EXP[0],lug=cas.exp.lug;cas.exp=null;
  const m=rndI(...E.m),g=rndI(...E.g),s0=casStage();cas.m+=m;cas.tot+=m;const add=casGrow(g),s1=casStage();
  let gift=null,egg=null;
  if(Math.random()<E.gift){const L=CAS_SH.filter(x=>!x.tr&&!x.mer&&!x.rk&&!cas.own[x.id]&&x.c>0&&x.c<=70&&casReqOk(x.r));if(L.length){gift=L[rndI(0,L.length-1)];cas.own[gift.id]=1}}
  if(Math.random()<E.egg){const L=DRS.filter(d=>!d.leg&&!casDrHas(d.id));if(L.length){egg=L[rndI(0,L.length-1)];casEggGive(egg.id,true)}}
  casSave();sfx('hatch');
  const li=[`<li><span class="coin" aria-hidden="true"></span> ${m} monedas</li>`,`<li>${ico('apple')} Comida: ${add?`+${add} de crecimiento`:`+${g} de crecimiento, guardado hasta que tenga un nido más grande`}</li>`];
  if(gift)li.push(`<li>${ico('gift')} Un regalo: ${gift.n.toLowerCase()}</li>`);if(egg)li.push(`<li>${ico('egg')} ¡Un huevo de ${egg.n.toLowerCase()}!</li>`);
  petDlg(`<div class="hatch born">${casDragon(100,true)}</div><h2 id="petT">¡${mainName()} ha vuelto!</h2><p class="ln">Ha explorado ${lug} y trae:</p><ul class="explist">${li.join('')}</ul>
    <div class="lact"><button class="btn pri" data-pd="ok">¡Gracias!</button><button class="btn" data-pd="cas-drag">Ver el castillo</button></div>`);
  if(s1>s0)casCelebrate(s1)}
function casExpSection(){const N=mainName();if(!casStage())return'';
  if(casAway()){const left=Math.max(0,cas.exp.back-Date.now()),hh=Math.floor(left/3600e3),mm=Math.ceil(left%3600e3/60e3);
    return`<h3 class="lab">Expedición</h3><div class="expbox"><p class="ln">${N} está explorando ${cas.exp.lug}. Vuelve <b>${casHora(cas.exp.back)}</b> (${hh?`${hh} h `:''}${mm} min).</p><div class="lact"><button class="btn" data-a="casexpx">Llamarlo ya (vuelve sin nada)</button></div></div>`}
  return`<h3 class="lab">Expedición</h3><div class="expbox"><p class="sub">Manda a ${N} a explorar. Vuelve con monedas, comida y, a veces, un regalo o un huevo raro. Cuanto más tiempo, más trae.</p><div class="chips">${EXP.map(E=>`<button class="chip" data-a="casexp" data-v="${E.h}">${E.h===1?'1 hora':E.h+' horas'}</button>`).join('')}</div></div>`}
// ---------- sala de trofeos ----------
function casTrofSection(){const l=casLv('trof');
  if(!l)return`<h3 class="lab">Sala de trofeos</h3><p class="sub">Constrúyela en «Construir» y aquí verás las regiones que conquistas y tus logros.</p>`;
  let x=`<h3 class="lab">Sala de trofeos</h3><p class="lab" style="margin-top:4px">Regiones</p><div class="trreg">${REG.map(J=>{const w=rpg&&rpg.jefes[J.n];return`<span class="trb${w?' on':''}" title="${escH(J.nm)}${w?': conquistada el '+fmtD(w):': sin conquistar'}">${ico('flag',w?'':'mut')} ${J.c}<span class="vh">${w?', conquistada':', sin conquistar'}</span></span>`}).join('')}</div>`;
  {const L=ligSt();if(L&&L.n)x+=`<p class="lab" style="margin-top:10px">Liga de la semana</p><p class="sub trlig">${ico('trophy')} Mejor división: <b style="color:${LIG_DIV[L.best].c}">${LIG_DIV[L.best].n}</b> · ${L.top} ${L.top===1?'vez':'veces'} primero · ${L.n} ${L.n===1?'semana':'semanas'}</p>`}
  const got=logP||{};
  if(l>=2){const C={};for(const L of LOGROS){const c=C[L[1]]||(C[L[1]]={n:0,t:0});c.t++;if(got[L[0]])c.n++}
    x+=`<p class="lab" style="margin-top:10px">Medallas</p><div class="trmed">${Object.entries(C).map(([k,c])=>`<span class="trm" title="${c.n} de ${c.t}">${ico('med-'+(c.n>=c.t?'g':c.n*2>=c.t?'s':c.n?'b':'n'))}${k}<small>${c.n}/${c.t}</small></span>`).join('')}</div>`}
  const R=LOGROS.filter(L=>got[L[0]]).sort((a,b)=>String(got[b[0]]).localeCompare(String(got[a[0]]))),k=l>=3?R.length:l>=2?6:3;
  x+=`<p class="lab" style="margin-top:10px">${l>=3?'Todos tus logros':'Tus últimos logros'}</p>${R.length?`<div class="trlog">${R.slice(0,k).map(L=>`<span class="trl">${ico('trophy')}<b>${L[2]}</b><small>${fmtD(got[L[0]])}</small></span>`).join('')}</div>`:'<p class="sub">Aún no tienes logros: llegarán al jugar y aprender.</p>'}`;
  return x}
// elegir quién te acompaña
const petChTxt=c=>{const x=PET_CH.find(k=>k[0]===c);return x?x[1].toLowerCase():''};
function casCompSet(id){id=id&&casDrs()[id]?id:'';if((cas.comp||'')===id)return;cas.comp=id;casSave();petUI.said='';sfx('pet');
  const C=petComp();toast(C?`${C.nm} te acompaña ahora en las partidas.`:casAway()?`${mainName()} está explorando: te acompañará cuando vuelva.`:`${mainName()} vuelve a acompañarte.`);render()}
// ---------- hoja del personaje ----------
let rpgUI={open:false,tab:'cas',eq:'tab',ret:null};
const RPG_AB={tac:'TÁC',calc:'CÁL',vis:'VIS',juic:'JUI',aper:'APE',fin:'FIN'};
function rpgDay(d){const t=dnum(today()),x=dnum(d);return x===t?'hoy':x===t-1?'ayer':fmtD(d).replace(/ de \d{4}$/,'')}
function rpgCard(){
  const P=rpgLv(),t=rpgUI.tab;
  let x=`<div class="rpgh">${rpgEmb(P.lv,60)}<div class="rpgw"><h2 id="rpgT">Tu personaje</h2><label class="vh" for="rpgName">Nombre de tu personaje</label><input id="rpgName" class="rpgnm" maxlength="20" placeholder="Ponle nombre" autocomplete="off" spellcheck="false"><p class="rpgt"><b>Nivel ${P.lv}</b> · ${rpgTitle()}</p></div><button class="xbtn" data-a="rpgclose" aria-label="Cerrar">✕</button></div>
    <div class="xpb" role="progressbar" aria-label="Experiencia para el nivel ${Math.min(RPG_MAX,P.lv+1)}" aria-valuemin="0" aria-valuemax="${P.need||1}" aria-valuenow="${P.need?P.in:1}"><i style="width:${(100*P.f).toFixed(1)}%"></i></div>
    <p class="xpl">${P.lv<RPG_MAX?`<span>${fmtN(P.in)} / ${fmtN(P.need)} XP</span><span>${fmtN(rpg.xp)} XP en total</span>`:`<span>Nivel máximo</span><span>${fmtN(rpg.xp)} XP en total</span>`}</p>
    <div class="seg rpgtabs" role="group" aria-label="Secciones">${[['cas','Castillo'],['ficha','Ficha'],['mis','Misiones'],['eq','Equipo'],['gri','Grimorio']].map(([k,l])=>`<button data-a="rpgtab" data-v="${k}" class="${t===k?'on':''}" aria-pressed="${t===k}">${l}</button>`).join('')}</div>`;
  if(t==='cas')x+=casTab();
  else if(t==='ficha'){
    const D=perfData(),v=D.v;
    x+=`<h3 class="lab">Atributos</h3><div class="pfl rpga">${PERF_K.map(([k,n])=>`<div class="pfrow"><span class="pfn2"><abbr title="${n}" aria-hidden="true">${RPG_AB[k]}</abbr><span>${n}</span></span><span class="pfbar" aria-hidden="true"><i style="width:${v[k]||0}%"></i></span><b>${v[k]==null?'—':v[k]}</b></div>`).join('')}</div>
      <p class="note">Salen de cómo juegas y entrenas, como tu perfil del Entrenador: suben cuando mejoras de verdad, no con la experiencia. Tu fuerza la mide tu Elo${coach.elo!=null?` (${coach.elo})`:''}; el nivel mide tu constancia.</p>
      <h3 class="lab">Regiones</h3><div class="rgl">${REG.map(J=>{const w=rpg.jefes[J.n];return `<span class="rgc${w?' won':''}">${w?'<i aria-hidden="true">⚑</i>':''}${J.c}<span class="vh">${w?': conquistada':': sin conquistar'}</span></span>`}).join('')}</div>
      <div class="lact"><button class="btn" data-a="rpgmap">Ver el mapa de la Ruta</button></div>`;
    if(rpg.log.length)x+=`<h3 class="lab">Últimas ganancias</h3><ul class="xpls">${rpg.log.slice(0,6).map(h=>`<li><span>${h.t}${h.k>1?` <small>×${h.k}</small>`:''}</span><small>${rpgDay(h.d)}</small><b>+${fmtN(h.n)}</b></li>`).join('')}</ul>`;
    x+=`<details class="rpgd"><summary>Cómo se gana experiencia</summary><ul>
      <li><b>Desafíos:</b> de 4 a 25, más cuanto más difícil sea para ti (2 si ya lo habías resuelto).</li>
      <li><b>Partidas:</b> ganar da de 10 a 100, más cuanto más fuerte sea el rival; tablas, hasta 50; perder, 8. Las de menos de 10 jugadas no cuentan, y con deshacer o pistas, la mitad.</li>
      <li><b>Aprender:</b> cada ejercicio o repaso, 6; cada tema de la Ruta, 30; cada parte de un examen, 75; cada estrella de finales, 20; analizar una partida, 10.</li>
      <li><b>Misiones:</b> 30 cada misión de hoy y 60 más si las cumples todas; la de la semana, 300; cada jefe de región, 300.</li>
      <li><b>Mazmorra:</b> 12 por piso (18 en un pasadizo) y 150 por conquistar la torre. <b>Estudios clásicos:</b> 30, o 50 a la primera. <b>Grimorio:</b> 25 por cada nivel que sube una carta. <b>Segunda oportunidad:</b> 40 por partida recuperada.</li>
      <li><b>Otros:</b> cada logro, 40; cada sesión de 10 minutos, 50; cada serie de entrenamiento, 10.</li>
      <li>Para premiar la constancia y no el atracón, a partir de ${RPG_CAP} XP de práctica en un día lo que ganas rinde la mitad (y la cuarta parte desde ${2*RPG_CAP}). Las misiones, los exámenes, los logros y los jefes siempre cuentan enteros.</li></ul></details>
      <p class="lab" style="margin-top:14px">Títulos en</p><div class="seg" id="segRpgG"><button data-a="rpgg" data-v="m" class="${rpg.g!=='f'?'on':''}" aria-pressed="${rpg.g!=='f'}">Masculino</button><button data-a="rpgg" data-v="f" class="${rpg.g==='f'?'on':''}" aria-pressed="${rpg.g==='f'}">Femenino</button></div>
      <button class="chip on" data-a="rpgon" style="margin-top:12px">Modo aventura: sí</button><p class="sub" style="margin-top:6px">Si lo desactivas, desaparecen tu nivel de la cabecera, la experiencia y las misiones semanales. Lo que ganes se sigue guardando.</p>`}
  else if(t==='mis'){
    hoyGet();const R=rachaNow();
    x+=`<h3 class="lab">Misiones de hoy <span class="rch${R.cur?' on':''}"><b>${R.cur}</b> ${R.cur===1?'día':'días'} de racha</span></h3><div class="topics">${hoy.goals.map(g=>{const G=goalText(g);return`<button class="topic${G.s.ok?' hecho':''}" data-a="hoy" data-k="${g.k}"><span class="tick">${G.s.ok?'✓':G.s.v+'/'+G.s.n}</span><span class="tt">${G.t}<small>${G.d}</small></span><span class="xpt">${G.s.ok?'✓ ':''}+${RPG_MIS}</span></button>`}).join('')}</div>
      <p class="sub" style="margin-top:6px">${hoy.done?'¡Todas cumplidas! Mañana, más.':`Si las cumples todas, ${RPG_MALL} XP más y un día más de racha.`}</p>${rpgWeekRow()}${rkLine()}${ligCard()}`}
  else if(t==='gri')x+=griTab();
  else{
    const k=rpgUI.eq,L=rwList(k),cur=k==='tit'?rpg.eq.tit:rwFind(k,rpg.eq[k]).id,B='r..k.pp..N..P..K'.split('');
    x+=`<div class="rpgpv"><div class="rpgfr"><div class="rpgmb" aria-hidden="true">${B.map((p,i)=>`<i class="${((i>>2)+(i&3))&1?'d':''}">${p!=='.'?glyph(p):''}</i>`).join('')}</div></div><div><p class="rpgt"><b>${rpg.name?rpg.name.replace(/[<>&"]/g,''):'Tú'}</b></p><p class="sub">${rpgTitle()}</p><p class="sub">${['tab','pcs','frm'].map(q=>`${RWK[q]}: ${rwFind(q,rpg.eq[q]).n.toLowerCase()}`).join(' · ')}</p></div></div>
      <div class="seg" id="segEq" role="group" aria-label="Qué equipar">${Object.entries(RWK).map(([q,l])=>`<button data-a="rpgeqt" data-v="${q}" class="${k===q?'on':''}" aria-pressed="${k===q}">${l}</button>`).join('')}</div>
      <div class="rwg">${L.map(it=>{const has=rpgHas(it),on=it.id===cur,req=it.maz?'Conquista la Mazmorra':it.reg?`Jefe ${regDe(REG[it.reg-1])}`:`Nivel ${it.lv}`;
        return `<button class="rwi${on?' on':''}${has?'':' lock'}" data-a="rpgeq" data-k="${k}" data-v="${it.id}" aria-pressed="${on}"${has?'':' aria-disabled="true"'}>${rwSw(k,it)}<span class="rwn">${it.n}<small>${on?'Equipado':has?(it.maz?'Mazmorra':it.reg?REG[it.reg-1].c:'Disponible'):ico('lock','mut')+' '+req}</small></span></button>`}).join('')}</div>
      <p class="note">Subiendo de nivel y venciendo a los jefes de las regiones consigues más tableros, piezas, marcos y títulos.</p>`}
  return x}
function rpgSheet(){const d=$('rpgDlg');if(!d)return;const on=rpgUI.open&&!!rpg;d.hidden=!on;if(!on){rpgSheet.last=null;return}
  document.body.classList.add('noscroll');const In=$('rpgIn'),h='<div class="grab" aria-hidden="true"></div>'+rpgCard();
  if(h!==rpgSheet.last){const sc=In.scrollTop;In.innerHTML=h;In.scrollTop=sc;rpgSheet.last=h}
  const i=$('rpgName');if(i&&document.activeElement!==i)i.value=rpg.name||''}
function rpgShow(v,tab){if(tab)rpgUI.tab=tab;if(v===rpgUI.open){if(v)render();return}rpgUI.open=v;
  if(v){if(hoyOpen)hoyOpen=false;rpgUI.ret=document.activeElement}render();
  if(v){const x=document.querySelector('#rpgIn .xbtn');if(x)x.focus()}else if(rpgUI.ret&&rpgUI.ret.isConnected&&rpgUI.ret.focus)rpgUI.ret.focus()}
const rpgRefocus=sel=>{const b=document.querySelector(sel);if(b)b.focus()};
// ---------- para volver cada día: liga de la semana, mercader, premios por racha, cariño y trucos, la historia ----------
// Todo sale de cuentas que no necesitan servidor: un generador de números con semilla (la semana, el día).
function engHash(s){let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function engRng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const engDlgOk=()=>rpgOn&&!rpgQuiet;
// ===== cosas nuevas para tu dragón: del mercader (mer) y premios por racha (rk) =====
CAS_SH.push(
  {id:'m-turq',k:'col',n:'Turquesa',c:90,v:'#2bb3a8',mer:1},{id:'m-coral',k:'col',n:'Coral',c:90,v:'#f07a64',mer:1},{id:'m-noche',k:'col',n:'Azul noche',c:110,v:'#34407a',mer:1},
  {id:'h-pirata',k:'hat',n:'Sombrero pirata',c:120,mer:1},{id:'h-lazo',k:'hat',n:'Lazo',c:60,mer:1},{id:'h-gafas',k:'hat',n:'Gafas de sol',c:80,mer:1},
  {id:'m-negro',k:'ban',n:'Estandarte negro',c:70,v:'#2b2b33',mer:1},{id:'m-rosa',k:'ban',n:'Estandarte rosa',c:70,v:'#e27aa8',mer:1},
  {id:'m-menta',k:'col',n:'Menta',c:90,v:'#5fc7a5',mer:1},{id:'m-lavanda',k:'col',n:'Lavanda',c:100,v:'#a38fd6',mer:1},{id:'m-cereza',k:'col',n:'Cereza',c:110,v:'#b8304f',mer:1},
  {id:'m-arena',k:'col',n:'Arena',c:90,v:'#d4b47e',mer:1},{id:'m-grafito',k:'col',n:'Grafito',c:120,v:'#5b6270',mer:1},{id:'m-oceano',k:'col',n:'Océano',c:120,v:'#1f7fa6',mer:1},
  {id:'m-turqb',k:'ban',n:'Estandarte turquesa',c:70,v:'#2bb3a8',mer:1},{id:'m-lila',k:'ban',n:'Estandarte lila',c:70,v:'#a38fd6',mer:1},{id:'m-bosqueb',k:'ban',n:'Estandarte musgo',c:80,v:'#4f7a3a',mer:1},
  {id:'h-flores',k:'hat',n:'Corona de flores',c:110,mer:1},{id:'h-vaquero',k:'hat',n:'Sombrero vaquero',c:130,mer:1},
  {id:'b-racha',k:'ban',n:'Estandarte de la racha',c:0,v:'#ff8a3d',rk:7},{id:'c-llama',k:'col',n:'Llama',c:0,v:'#f06a2b',rk:14},
  {id:'h-laurel',k:'hat',n:'Corona de laurel',c:0,rk:30},{id:'h-halo',k:'hat',n:'Halo dorado',c:0,rk:100});

// ===== liga de la semana =====
// Tu experiencia de la semana contra 19 jugadores simulados de tu división. Los 3 primeros suben; los 3 últimos bajan,
// pero solo si has jugado esa semana (si no juegas, no pierdes nada). Premio en monedas para los 10 primeros.
const LIG_DIV=[{n:'Bronce',c:'#b87333',p:40},{n:'Plata',c:'#8f99a4',p:75},{n:'Oro',c:'#d9a520',p:120},{n:'Zafiro',c:'#2f62b8',p:175},{n:'Rubí',c:'#c8402f',p:240},{n:'Diamante',c:'#3fb5cf',p:320}];
const LIG_N=20,LIG_ZONE=3,LIG_PR=[120,80,50],LIG_P10=20;
const LIG_NM=['Lucía','Mateo','Sofía','Hugo','Martina','Leo','Valeria','Daniel','Paula','Álex','Carla','Pablo','Julia','Marcos','Irene','Bruno','Noa','Iker','Vega','Diego','Elsa','Nico','Alba','Gael','Lola','Óscar','Aitana','Rubén','Claudia','Adrián','Mía','Unai','Sara','Enzo','Olivia','Íñigo','Marta','Raúl','Nora','Teo'];
const ligSt=()=>{if(!rpg)return null;if(!rpg.lg||typeof rpg.lg!=='object')rpg.lg={};const L=rpg.lg;
  for(const[k,v]of[['wk',-1],['xp',0],['div',0],['best',0],['top',0],['ups',0],['n',0]])if(typeof L[k]!=='number'||!isFinite(L[k]))L[k]=v;
  L.div=Math.max(0,Math.min(LIG_DIV.length-1,L.div|0));return L};
function ligRivals(w,d){const R=engRng(engHash('liga'+w+'/'+d)),P=LIG_DIV[d].p,used=new Set(),L=[];
  for(let i=0;i<LIG_N-1;i++){let nm;do nm=LIG_NM[Math.floor(R()*LIG_NM.length)];while(used.has(nm));used.add(nm);
    const u=R(),pace=P*(u<.22?R()*.45:u<.86?.55+R()*.75:1.45+R()*.75),days=[];
    for(let k=0;k<7;k++)days.push(R()<.16?0:Math.round(pace*(.35+R()*1.3)));
    L.push({nm,h:Math.floor(R()*360),days})}
  return L}
const ligDay=()=>((dnum(today())+3)%7+7)%7;   // 0 = lunes
const ligFrac=()=>{const d=new Date();return Math.min(1,(d.getHours()*60+d.getMinutes())/(22*60))};   // casi todo se juega antes de las 22 h
const ligXpAt=(r,day,f)=>{let x=0;for(let k=0;k<Math.min(day,7);k++)x+=r.days[k];return x+(day<7?Math.round(r.days[day]*f):0)};
// cierra la semana anterior (si jugaste) y empieza la nueva
function ligSync(){const L=ligSt();if(!L)return;const w=wkNum();if(L.wk===w)return;
  if(L.wk>=0&&L.xp>0){const R=ligRivals(L.wk,L.div),pos=1+R.filter(r=>ligXpAt(r,7,0)>L.xp).length,d0=L.div;
    const up=pos<=LIG_ZONE&&L.div<LIG_DIV.length-1,dn=pos>LIG_N-LIG_ZONE&&L.div>0,m=pos<=3?LIG_PR[pos-1]:pos<=10?LIG_P10:0;
    if(up){L.div++;L.ups++}else if(dn)L.div--;if(pos===1)L.top++;L.best=Math.max(L.best,L.div);L.n++;
    if(m){cas.m+=m;cas.tot+=m;casSave()}
    L.res={wk:L.wk,d0,div:L.div,pos,xp:L.xp,m,up,dn}}
  L.wk=w;L.xp=0;rpgSave()}
function ligGain(n){const L=ligSt();if(!L||!(n>0))return;ligSync();L.xp+=n}   // rpgGain guarda después
function ligTable(){const L=ligSt();ligSync();const day=ligDay(),f=ligFrac();
  const T=ligRivals(L.wk,L.div).map(r=>({nm:r.nm,h:r.h,xp:ligXpAt(r,day,f)}));T.push({me:1,nm:rpg.name?rpg.name.replace(/[<>&"]/g,''):'Tú',xp:L.xp});
  T.sort((a,b)=>b.xp-a.xp||(a.me?-1:b.me?1:0));return T}
function ligCard(){const L=ligSt();if(!L)return'';const T=ligTable(),D=LIG_DIV[L.div],me=T.findIndex(r=>r.me)+1,left=7-ligDay();
  const top=L.div===LIG_DIV.length-1;
  return`<div class="liga"><div class="ligh"><b>Liga de la semana</b><span class="ligd" style="--c:${D.c}">${ico('trophy')} División ${D.n}</span></div>
    <p class="sub">Vas <b>${me}.º</b> de ${LIG_N} con ${L.xp} XP · ${left===1?'último día':`quedan ${left} días`}. ${top?'Estás en la división más alta: los 3 primeros ganan más monedas.':'Los 3 primeros suben de división'}; los 3 últimos bajan, solo si has jugado esta semana.</p>
    <ol class="ligl">${T.map((r,i)=>{const z=i<LIG_ZONE&&!top?' up':i>=LIG_N-LIG_ZONE&&L.div>0?' dn':'';
      return`<li class="${r.me?'me':''}${z}"><span class="lp">${i+1}</span><span class="la" style="background:${r.me?'var(--acc2)':`hsl(${r.h} 45% 52%)`}" aria-hidden="true">${r.nm[0]}</span><span class="lnm">${r.nm}${r.me?' (tú)':''}</span><span class="lx">${r.xp} XP</span></li>`}).join('')}</ol>
    <p class="sub">Premios: 1.º, ${LIG_PR[0]} monedas; 2.º, ${LIG_PR[1]}; 3.º, ${LIG_PR[2]}; hasta el 10.º, ${LIG_P10}. Cuenta toda la experiencia que ganas.</p></div>`}
function ligResShow(){const L=ligSt();const r=L&&L.res;if(!r)return;L.res=null;rpgSave();const D=LIG_DIV[r.div],D0=LIG_DIV[r.d0];sfx(r.up?'hatch':'pet');
  petDlg(`<div class="hatch born"><span class="ligbig" style="--c:${D.c}">${ico('trophy')}</span></div><h2 id="petT">Liga de la semana: ${r.pos}.º puesto</h2>
    <p class="ln">${r.up?`¡Subes a la <b>División ${D.n}</b>!`:r.dn?`Bajas a la División ${D.n}. Esta semana, a por todas.`:`Sigues en la División ${D0.n}.`} Hiciste ${r.xp} XP.${r.m?` Premio: <b>${r.m} monedas</b> para tu castillo.`:''}</p>
    ${petLine(r.up||r.pos<=3?'¡Somos los mejores! Vamos a por la siguiente.':'La próxima semana, más. ¡Yo te ayudo!',r.up||r.pos<=3)}
    <div class="lact"><button class="btn pri" data-pd="ok">¡Vamos!</button><button class="btn" data-pd="mis">Ver la liga</button></div>`)}

// ===== mercader ambulante =====
// Cada día trae tres cosas: una de las suyas (no se compran en la tienda) y dos de la tienda, un 30 % más baratas.
const MER_OFF=.3;
function merOffers(){const R=engRng(engHash('mer'+today())),ex=CAS_SH.filter(i=>i.mer),no=CAS_SH.filter(i=>!i.mer&&!i.tr&&!i.rk&&!i.r&&i.c>0);
  const pick=L=>L.splice(Math.floor(R()*L.length),1)[0],O=[];O.push({it:pick(ex.slice()),c:0,ex:1});
  for(let k=0;k<2;k++){const it=pick(no);O.push({it,c:Math.round(it.c*(1-MER_OFF)/5)*5})}
  O[0].c=O[0].it.c;return O}
function merBuy(id){const O=merOffers().find(o=>o.it.id===id);if(!O)return;const it=O.it;
  if(cas.own[id]){casBuy(id);return}
  if(cas.m<O.c){toast(`Te faltan ${O.c-cas.m} monedas.`);return}
  cas.m-=O.c;cas.own[id]=1;sfx('end');
  if(it.k==='col')cas.pet.col=id;else if(it.k==='ban')cas.ban=id;else if(it.k==='hat')cas.pet.hat=id;else if(it.k==='toy')cas.pet.toy=id;
  casSave();casUI.tip=O.ex?'¡Esto no lo tiene nadie! ¿Me queda bien?':'¡Qué buena compra!';casUI.tipT=Date.now();render()}
function merSection(){const O=merOffers(),nx=new Date();nx.setHours(24,0,0,0);const hh=Math.ceil((nx-Date.now())/3600e3);
  const TOY={'t-pelota':'<circle cx="17" cy="17" r="12" fill="#e85d5d" stroke="#a83a3a" stroke-width="1.4"/><path d="M5 17h24M17 5q-7 12 0 24" stroke="#fff" stroke-width="2.4" fill="none"/>','t-cometa':'<path d="M17 3l10 13-10 13-10-13z" fill="#f2a53a" stroke="#b8701e" stroke-width="1.4"/><path d="M17 3v26M7 16h20" stroke="#b8701e" stroke-width="1"/>','t-tesoro':'<rect x="5" y="12" width="24" height="15" rx="2" fill="#9a5c2c" stroke="#5e3416" stroke-width="1.2"/><path d="M5 14q12-10 24 0v2H5z" fill="#c47a3a" stroke="#5e3416" stroke-width="1.2"/><rect x="15" y="17" width="4" height="5" rx="1" fill="#f2c230"/>'};
  const pv=it=>it.k==='hat'?casDragon(40,false,true,{st:3,col:casCol(),hat:it.id}):it.k==='toy'?`<svg viewBox="0 0 34 34" width="34" height="34" style="margin:4px 0" aria-hidden="true">${TOY[it.id]||''}</svg>`:`<i class="sw big" style="background:${it.v}" aria-hidden="true"></i>`;
  return`<div class="mer"><div class="merh"><span class="mert" aria-hidden="true"><svg viewBox="0 0 40 34" width="40" height="34"><path d="M4 14L20 3l16 11z" fill="#d4523f" stroke="#7a2a1f" stroke-width="1"/><path d="M8 14l4-8M16 14l2-10M24 14l-2-10M32 14l-4-8" stroke="#fff" stroke-width="2.4" opacity=".8"/><rect x="6" y="14" width="28" height="16" fill="#e9d8b4" stroke="#8c7a5a" stroke-width="1"/><rect x="6" y="20" width="28" height="3" fill="#a0612f"/><circle cx="14" cy="17" r="2" fill="#f2c230"/><circle cx="26" cy="17" r="2" fill="#6cbf4a"/></svg></span>
    <div><b>El mercader ambulante</b><p class="sub">Hoy trae esto. En unas ${hh} h se va y mañana trae otras cosas.</p></div></div>
    <div class="merl">${O.map(o=>{const own=!!cas.own[o.it.id];return`<button class="merit${own?' own':''}" data-a="merbuy" data-v="${o.it.id}"${!own&&cas.m<o.c?' aria-disabled="true"':''}>${pv(o.it)}<b>${o.it.n}</b><small>${own?'Ya es tuyo ✓':o.ex?'Solo del mercader':`<s>${o.it.c}</s> −30 %`}</small>${own?'':`<span class="merc"><span class="coin" aria-hidden="true"></span>${o.c}</span>`}</button>`}).join('')}</div></div>`}

// ===== premios por racha =====
const RK=[{d:3,m:30},{d:7,m:80,it:'b-racha'},{d:14,m:150,it:'c-llama'},{d:30,m:300,it:'h-laurel'},{d:60,m:500},{d:100,m:1000,it:'h-halo'}];
const rkGot=()=>cas.rk||(cas.rk={});
const rkNext=()=>RK.find(r=>!rkGot()[r.d]);
function rkSync(quiet){const best=Math.max(rachaNow().cur|0,racha.best|0),L=RK.filter(r=>r.d<=best&&!rkGot()[r.d]);if(!L.length)return false;
  let m=0;const its=[];for(const r of L){rkGot()[r.d]=today();m+=r.m;if(r.it){cas.own[r.it]=1;its.push(CAS_SH.find(x=>x.id===r.it))}}
  cas.m+=m;cas.tot+=m;casSave();if(quiet)return true;sfx('hatch');const top=L[L.length-1].d;
  petDlg(`<div class="hatch born">${ico('gift','rkbig')}</div><h2 id="petT">¡Premio de racha: ${top} días!</h2><p class="ln">${L.length>1?'Por la racha que ya llevabas: ':''}<b>${m} monedas</b>${its.length?` y ${its.map(i=>`<b>${i.n.toLowerCase()}</b>`).join(' y ')}, que no se consigue${its.length>1?'n':''} de otra forma`:''}.</p>
    ${petLine(`¡${top} días seguidos! Somos imparables.`,true)}<div class="lact"><button class="btn pri" data-pd="ok">¡Genial!</button>${its.length?'<button class="btn" data-pd="cas-tien">Verlo en la tienda</button>':''}</div>`);return true}
function rkLine(){const n=rkNext();if(!n)return'<p class="sub">Tienes todos los premios de racha. ¡Leyenda!</p>';const cur=rachaNow().cur|0,it=n.it&&CAS_SH.find(x=>x.id===n.it);
  return`<p class="sub rkl">${ico('gift')} Próximo premio de racha: <b>${n.d} días</b> (${cur>=n.d?'¡ya!':`te falta${n.d-cur===1?'':'n'} ${n.d-cur}`}): ${n.m} monedas${it?` y ${it.n.toLowerCase()}`:''}.</p>`}

// ===== cariño y trucos =====
// Cuidarlo cada día sube su cariño (con un tope al día; nunca baja). Con cada nivel aprende un truco.
const BOND_LV=[0,10,30,60,100,160,240],BOND_ACT={toca:[1,3],come:[2,2],juega:[3,1],explora:[2,1]};
const TRICKS=[['saludo','Saludar'],['volt','Voltereta'],['fuego','Echar fuego'],['vuelo','Volar'],['baile','Bailar'],['estrellas','Lluvia de estrellas']];
const bond=()=>{const b=cas.bond&&typeof cas.bond==='object'?cas.bond:(cas.bond={p:0,d:'',n:{}});if(!(b.p>=0))b.p=0;if(!b.n||typeof b.n!=='object')b.n={};return b};
const bondLv=()=>{const p=bond().p;let l=0;while(l<BOND_LV.length-1&&p>=BOND_LV[l+1])l++;return l};
function bondAdd(k){if(!casStage()||!BOND_ACT[k])return 0;const b=bond(),d=today();if(b.d!==d){b.d=d;b.n={}}const[pt,mx]=BOND_ACT[k];if((b.n[k]|0)>=mx)return 0;
  const l0=bondLv();b.n[k]=(b.n[k]|0)+1;b.p+=pt;casSave();const l1=bondLv();
  if(l1>l0&&!rpgQuiet){const T=TRICKS[l1-1];sfx('hatch');toastQ(`¡${cas.pet.n||'Tu dragón'} te quiere más y ha aprendido un truco: ${T[1].toLowerCase()}! Pruébalo en el castillo.`)}return pt}
function casTrick(k){if(!TRICKS.slice(0,bondLv()).some(t=>t[0]===k)||casAway())return;casUI.trick={k,t:Date.now()};sfx(k==='fuego'?'hatch':'pet');render();setTimeout(()=>{if(casUI.trick&&Date.now()-casUI.trick.t>=1700){casUI.trick=null;render()}},1800)}
const casTrickNow=()=>casUI.trick&&Date.now()-casUI.trick.t<1700?casUI.trick.k:'';
function casTrickFx(k){if(k==='fuego')return`<svg class="trkfx fire" viewBox="0 0 60 30" aria-hidden="true"><path d="M2 15C12 6 26 4 40 8c8 2 14 5 18 7-4 2-10 5-18 7-14 4-28 2-38-7z" fill="#f2a53a"/><path d="M10 15c8-5 18-6 28-4 4 1 8 3 10 4-2 1-6 3-10 4-10 2-20 1-28-4z" fill="#ffd54a"/><path d="M20 15c5-2 10-2 15 0-5 2-10 2-15 0z" fill="#fff6c4"/></svg>`;
  if(k==='estrellas')return`<svg class="trkfx stars" viewBox="0 0 100 80" aria-hidden="true">${[[20,20],[50,8],[80,22],[30,50],[70,46],[55,30]].map(([x,y],i)=>`<path style="animation-delay:${i*.12}s" d="M${x} ${y-6}l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z" fill="#ffe27a" stroke="#d9a520" stroke-width=".6"/>`).join('')}</svg>`;
  return''}
function bondSection(){const s=casStage();if(!s)return'';const l=bondLv(),p=bond().p,nx=BOND_LV[l+1],cur=BOND_LV[l];
  return`<h3 class="lab">Cariño</h3><div class="bond"><span class="hearts" role="img" aria-label="Cariño: nivel ${l} de ${BOND_LV.length-1}">${BOND_LV.slice(1).map((_,i)=>ico('heart',i<l?'hon':'hoff')).join('')}</span>
    ${nx!=null?`<div class="xpb sm" role="progressbar" aria-label="Cariño hasta el siguiente nivel" aria-valuemin="0" aria-valuemax="${nx-cur}" aria-valuenow="${p-cur}"><i style="width:${Math.round(100*(p-cur)/(nx-cur))}%"></i></div>`:'<p class="sub">¡Cariño al máximo!</p>'}
    <p class="sub">Sube al cuidarlo cada día: tocarlo, darle de comer, jugar una partida con él al lado o mandarlo de expedición. Nunca baja.</p>
    <p class="lab" style="margin:8px 0 6px">Trucos</p><div class="chips">${TRICKS.map(([k,t],i)=>i<l?`<button class="chip" data-a="castrick" data-v="${k}">${t}</button>`:`<span class="chip lk" aria-disabled="true">${ico('lock','mut')} ${t} <small>· nivel ${i+1}</small></span>`).join('')}</div></div>`}

// ===== la historia de tu dragón =====
const HIST=[
 {t:'El huevo de la torre',ok:()=>casStage()>=1,how:'Cuando nazca',bg:'night',st:1,p:['Hace mucho tiempo, los dragones del tablero cuidaban las 64 casillas. Enseñaban a los peones a soñar con coronar y a los reyes a no quedarse solos.','Un día se marcharon todos. Solo quedó un huevo, escondido en lo alto de una torre vieja, esperando a alguien que jugara de verdad.','Lo encontraste tú. Con cada partida le diste calor, hasta que el huevo se abrió y salió {N}, que te miró como si te conociera de siempre.']},
 {t:'Primeras alas',ok:()=>casStage()>=2,how:'Cuando sea pequeño',bg:'meadow',st:2,p:['A {N} le han salido alas. Todavía no vuela, pero da saltos de casilla en casilla, como un caballo con prisa.','Por las noches sueña con una montaña altísima con un tablero de piedra en la cima.','—Allí está mi familia —te dice—. Llévame contigo por la Ruta y la encontraremos.']},
 {t:'El trozo de la Pradera',ok:()=>!!(rpg&&rpg.jefes[1]),how:'Conquista la Pradera (región 1)',bg:'meadow',p:['Después de vencer a Lucía, {N} encuentra entre la hierba un trozo de pergamino. Tiene dibujadas unas casillas y una flecha.','—¡Es parte de un mapa! —grita—. El Mapa de las 64 casillas. Mi abuela me lo contaba en el huevo.','En el borde se lee: «Cada pieza cuenta. Un peón que llega al final puede ser una dama».']},
 {t:'El susurro del Bosque',ok:()=>!!(rpg&&rpg.jefes[2]),how:'Conquista el Bosque (región 2)',bg:'forest',p:['En el Bosque de las Tácticas los árboles hablan bajito. Uno le dice a {N}: «Una horquilla ataca dos cosas a la vez; una clavada no deja moverse».','Tras vencer al jefe, entre las raíces aparece el segundo trozo del mapa.','{N} aprende que la astucia vale más que la fuerza. Y tú también.']},
 {t:'El eco del Desfiladero',ok:()=>!!(rpg&&rpg.jefes[3]),how:'Conquista el Desfiladero (región 3)',bg:'canyon',p:['En el Desfiladero del Cálculo hay que pensar varias jugadas por delante para no caer al vacío.','{N} vuela por primera vez de verdad, de un lado a otro del barranco, porque tú calculaste el camino.','El tercer trozo del mapa señala una fortaleza de muros altos.']},
 {t:'Los muros de la Fortaleza',ok:()=>!!(rpg&&rpg.jefes[4]),how:'Conquista la Fortaleza (región 4)',bg:'fortress',p:['En la Fortaleza de la Estrategia nadie gana con prisas: aquí cuentan los planes, los peones bien colocados y las casillas débiles.','Detrás del último muro está el último trozo. {N} los junta todos y el mapa se ilumina.','El camino a la Cumbre está abierto.']},
 {t:'En la Cumbre',ok:()=>!!(rpg&&rpg.jefes[5]),how:'Conquista la Cumbre (región 5)',bg:'summit',p:['En la cima hay un tablero de piedra enorme y, alrededor, las huellas de cientos de dragones. No hay nadie: se fueron por el mundo a enseñar ajedrez.','Pero dejaron un mensaje grabado: «Quien llegue hasta aquí con un amigo de verdad ya es uno de los nuestros».','{N} te mira. Ese amigo eres tú.']},
 {t:'Guardián del tablero',ok:()=>casStage()>=5,how:'Cuando sea un gran dragón',bg:'castle',st:5,p:['{N} ya es un gran dragón. Las 64 casillas vuelven a tener guardián.','Desde lo alto de tu castillo mira cada partida que juegas y se le escapa una chispa de orgullo.','Esta historia no acaba aquí: sigue cada vez que abres el tablero. Es la vuestra.']}];
const histSeen=()=>cas.hs||(cas.hs={});
const histNew=()=>HIST.map((h,i)=>i).filter(i=>HIST[i].ok()&&!histSeen()[i]);
const histNewN=()=>histNew().filter(i=>i>0);   // el primero se ve en el castillo: no hace falta otra ventana justo después de nacer
function histArt(h){const bgs={night:['#1d2b52','#3a4f86'],meadow:['#9fd3f2','#e8f5e0'],forest:['#a9d7c4','#dff0e4'],canyon:['#f3c58c','#f8e6cc'],fortress:['#b9c6d6','#e9eef3'],summit:['#7fb7e6','#eef6fb'],castle:['#ffd9a8','#fff4e2']}[h.bg]||['#9fd3f2','#eef6fb'];
  const id=artId();let x=`<svg class="hart" viewBox="0 0 300 130" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bgs[0]}"/><stop offset="1" stop-color="${bgs[1]}"/></linearGradient></defs><rect width="300" height="130" rx="12" fill="url(#${id})"/>`;
  if(h.bg==='night')x+=`${[[30,20],[70,40],[120,15],[250,30],[200,50],[280,12]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="1.3" fill="#fff"/>`).join('')}<circle cx="250" cy="34" r="12" fill="#f4f0d0"/><rect x="40" y="30" width="44" height="100" fill="#6d6a80"/><rect x="36" y="24" width="52" height="8" fill="#5d5a70"/><path d="M54 60a8 8 0 0 1 16 0v14H54z" fill="#ffd877"/>`;
  else if(h.bg==='forest')x+=`${[20,60,240,280].map((a,i)=>csTree(a,128,1.2-i%2*.25,'#5aa847','#3f7a2e')).join('')}<rect y="112" width="300" height="18" fill="#6aa64b"/>`;
  else if(h.bg==='canyon')x+=`<path d="M0 50L60 60 90 130H0z" fill="#c9844a"/><path d="M300 40L230 56 200 130H300z" fill="#b87339"/><path d="M90 130q55-30 110 0z" fill="#8a5a2e" opacity=".5"/>`;
  else if(h.bg==='fortress')x+=`<rect x="0" y="70" width="300" height="60" fill="#9aa6b4"/>${[0,40,80,120,160,200,240,280].map(a=>`<rect x="${a}" y="62" width="20" height="10" fill="#9aa6b4"/>`).join('')}<rect x="130" y="40" width="40" height="90" fill="#8592a2"/><rect y="118" width="300" height="12" fill="#7aa85a"/>`;
  else if(h.bg==='summit')x+=`<path d="M0 130L90 50 150 90 210 30 300 130z" fill="#a9bed0"/><path d="M210 30l-14 14 8-2 6 6 6-8 8 2z" fill="#fff"/><g transform="translate(120 96) skewX(-20)"><rect width="60" height="22" fill="#d6d0c4" stroke="#8a8478"/>${[0,1,2,3,4,5].map(i=>`<rect x="${i*10}" y="${i%2?11:0}" width="10" height="11" fill="#8a8478"/>`).join('')}</g>`;
  else if(h.bg==='castle')x+=`<rect x="130" y="40" width="40" height="90" fill="#e2d6bf" stroke="#8f7f63"/><path d="M126 42l24-28 24 28z" fill="#7d4b9c"/><rect y="118" width="300" height="12" fill="#79b257"/>`;
  else x+=`<path d="M0 100q80-26 160-10t140 0v40H0z" fill="#8fc46a"/>`;
  const st=h.st||casStage();x+=casDragon(76,true,false,{st:Math.max(1,Math.min(st,casStage()||1)),col:casCol()}).replace('<svg ','<svg x="196" y="46" ');
  return x+'</svg>'}
function histShow(i){const h=HIST[i];if(!h||!h.ok())return;histSeen()[i]=today();casSave();const nx=HIST[i+1],N=mainName();
  const body=h.p.map(t=>`<p class="ln">${t.replace(/\{N\}/g,N)}</p>`).join('');
  petDlg(`${histArt(h)}<h2 id="petT"><small class="hcap">Capítulo ${i+1}</small> ${h.t}</h2>${body}<div class="lact">${nx&&nx.ok()?`<button class="btn pri" data-pd="hist-${i+1}">Siguiente capítulo</button><button class="btn" data-pd="ok">Cerrar</button>`:`<button class="btn pri" data-pd="ok">Cerrar</button>${nx?`<p class="sub" style="width:100%;margin:6px 0 0">Siguiente capítulo: ${nx.how.toLowerCase()}.</p>`:''}`}</div>`)}
function histNotify(){const L=histNewN();if(!L.length||casAway())return false;const N=mainName(),first=L[0];
  if(cas.hn===L.join())return false;cas.hn=L.join();casSave();sfx('pet');
  petDlg(`<div class="hrow">${casDragon(60,true)}<h2 id="petT">${L.length>1?`${L.length} capítulos nuevos`:'Un capítulo nuevo'} de la historia de ${N}</h2></div><p class="ln">«${HIST[first].t}»${L.length>1?' y más':''}. ¿Lo leemos?</p>
    <div class="lact"><button class="btn pri" data-pd="hist-${first}">Leer ahora</button><button class="btn" data-pd="ok">Luego</button></div>`);return true}
function histSection(){if(!casStage())return'';const S=histSeen();
  return`<h3 class="lab">Su historia</h3><div class="topics">${HIST.map((h,i)=>{const ok=h.ok();return ok?`<button class="topic${S[i]?' hecho':''}" data-a="histcap" data-v="${i}"><span class="tick">${S[i]?'✓':i+1}</span><span class="tt">${h.t}<small>${S[i]?'Leído':'¡Nuevo! Tócalo para leerlo'}</small></span></button>`
    :`<div class="topic prox" aria-disabled="true"><span class="tick">${ico('lock','mut')}</span><span class="tt">Capítulo ${i+1}<small>${h.how}</small></span></div>`}).join('')}</div>`}

// ===== en orden, una cosa cada vez (la llama petSync) =====
// como mucho dos ventanas del dragón al abrir la app: lo demás (premios, la liga, capítulos) espera a la próxima vez
function engPending(){if(!engDlgOk()||(petDlg.n|0)>=2)return false;if(rkSync())return true;ligSync();const L=ligSt();if(L&&L.res){ligResShow();return true}return histNotify()}

// ===== decoraciones del castillo =====
// Para gastar monedas cuando ya has construido mucho: cada una aparece en la escena. Tocar una tuya la quita o la pone.
const DECO=[{id:'farol',n:'Farolas',d:'A los lados del camino.',c:120},{id:'estanque',n:'Estanque con patos',d:'En la esquina del jardín.',c:300},
  {id:'columpio',n:'Columpio',d:'Colgado del árbol, para tu dragón.',c:250,r:['jar',2,'Mejora el jardín al nivel 2']},{id:'estatua',n:'Estatua del caballo',d:'La pieza que salta, en piedra.',c:320,r:['wins',10,'Gana 10 partidas']},
  {id:'arco',n:'Arco de flores',d:'En la entrada del castillo.',c:280,r:['racha',7,'Consigue una racha de 7 días']},{id:'globo',n:'Globo',d:'Sobre el castillo, de colores.',c:400,r:['reg',1,'Conquista una región de la Ruta']},
  {id:'molino',n:'Molino',d:'En la colina, al fondo.',c:450,r:['topics',10,'Completa 10 temas de la Ruta']},{id:'tablero',n:'Tablero gigante',d:'En la hierba, para tus dragones.',c:600,r:['wins',25,'Gana 25 partidas']},
  {id:'arcoiris',n:'Arcoíris',d:'Siempre encima de tu castillo.',c:800,r:['racha',30,'Consigue una racha de 30 días']}];
const decos=()=>cas.dec&&typeof cas.dec==='object'?cas.dec:(cas.dec={});
function decoBuy(id){const D=DECO.find(d=>d.id===id);if(!D)return;const o=decos();
  if(o[id]){o[id]=o[id]===1?2:1;casSave();casUI.tip=o[id]===1?`${D.n}: otra vez en su sitio.`:`${D.n}: guardado. Tócalo para volver a ponerlo.`;casUI.tipT=Date.now();render();return}
  if(!casReqOk(D.r)){toast(`Para conseguirlo: ${casReqTxt(D.r).replace(/^./,m=>m.toLowerCase())}.`);return}
  if(cas.m<D.c){toast(`Te faltan ${D.c-cas.m} monedas.`);return}
  cas.m-=D.c;o[id]=1;casSave();sfx('end');casUI.tip=`¡${D.n} nuevo! Míralo en tu castillo.`;casUI.tipT=Date.now();render()}
function decoSection(){const o=decos(),n=DECO.filter(d=>o[d.id]).length;
  return`<h3 class="lab" style="margin-top:14px">Decoraciones <small>${n} de ${DECO.length}</small></h3><p class="sub" style="margin:-2px 0 8px">Cosas para tu castillo. Tocar una que ya tienes la quita o la vuelve a poner.</p>
    <div class="decg">${DECO.map(D=>{const own=o[D.id],lk=!own&&!casReqOk(D.r);return`<button class="decc${own?' own':''}${own===2?' off':''}${lk?' lk':''}" data-a="decbuy" data-v="${D.id}"${!own&&(lk||cas.m<D.c)?' aria-disabled="true"':''}${own?` aria-pressed="${own===1}"`:''}>
      ${decoPrev(D.id)}<b>${D.n}</b><small>${own?(own===1?'En tu castillo ✓':'Guardado'):lk?`${ico('lock','mut')} ${casReqTxt(D.r)}`:D.d}</small>${own?'':`<span class="merc"><span class="coin" aria-hidden="true"></span>${D.c}</span>`}</button>`}).join('')}</div>`}
// ---------- ventana de «¡Subes de nivel!», bienvenida y región conquistada ----------
let rpgMod=false,rpgModRet=null;
function rpgIdle(){
  if(rpgUI.open||hoyOpen||rpgMod)return false;if(document.querySelector('.sheet:not([hidden]),.dlg:not([hidden]),.wrapdlg:not([hidden]),.trfov,.qrbig'))return false;
  if(ses&&!ses.done)return false;if(act&&act.kind==='rush')return false;
  if(tab==='play'&&!act&&game&&!over&&moves.length>(game.base||0))return false;return true}
const rpgT0=Date.now();
// espera a que no haya nada a medias (partida, contrarreloj, otra ventana) y a que la app termine de arrancar
function rpgModalTick(){if(!rpg||!rpg.q.length||rpgQuiet&&!rpgModalTick.on)return;if(!rpgOn){rpg.q=[];rpgSave();return}
  if(Date.now()-rpgT0<1500||!rpgIdle()){clearTimeout(rpgModalTick.t);rpgModalTick.t=setTimeout(rpgModalTick,1000);return}const it=rpg.q.shift();rpgSave();rpgModalOpen(it)}
function rpgModalOpen(it){
  const P=rpgLv();let h='',eq=false;
  if(it.k==='ini')h=`<p class="lvk">Modo aventura</p><h2 id="lvT">Empiezas en el nivel ${P.lv}</h2>${rpgEmb(P.lv,92)}<p class="lvt">${rpgTitleOf(P.lv)}</p>
    <p class="sub">Lo que ya habías hecho cuenta: ${fmtN(rpg.ini)} puntos de experiencia por tus desafíos, partidas, la Ruta, tus logros… Desde ahora, todo lo que entrenes te hace subir de nivel y desbloquea tableros, piezas, marcos y títulos.</p>`;
  else if(it.k==='lv'){const t0=rpgTitleOf(it.from),t1=rpgTitleOf(it.to),U=rpgUnl(it.from,it.to);eq=U.length>0;rpgModalOpen.eq=U.length?U[0][0]:null;
    h=`<p class="lvk">¡Subes de nivel!</p><h2 id="lvT">Nivel ${it.to}</h2>${rpgEmb(it.to,92)}<p class="lvt">${t1!==t0?`Nuevo título: <b>${t1}</b>`:t1}</p>${U.length?`<p class="lab">Desbloqueas</p><div class="lvu">${U.map(rwChip).join('')}</div>`:''}`}
  else if(it.k==='jefe'){const J=REG[it.n-1],R=J&&RIVM[J.jefe];if(!J||!R)return;const rk=J.rw[0],ri=RWD[rk].find(x=>x.id===J.rw[1]);eq=true;rpgModalOpen.eq=rk;
    h=`<p class="lvk">¡Región conquistada!</p><h2 id="lvT">${J.nm}</h2><div class="lvav">${rivAv(R,'')}</div><p class="lvt">Has vencido a ${R.n}, ${RIV_F[R.id]?'la jefa':'el jefe'} de la región.</p>
      <p class="lab">Recompensas</p><div class="lvu">${rwChip(['tit',{n:J.tit[rpgGi()]}])}${ri?rwChip([rk,ri]):''}<span class="rwc"><i class="sw swx" aria-hidden="true">XP</i><span><small>Experiencia</small>+${RPG_JEFE}</span></span></div>`}
  else if(it.k==='maz'){const F=RWD.frm.find(x=>x.id==='torre');eq=true;rpgModalOpen.eq='frm';
    h=`<p class="lvk">¡Torre conquistada!</p><h2 id="lvT">La Mazmorra</h2>${rpgEmb(P.lv,80)}<p class="lvt">Has superado los diez pisos de la torre.</p><p class="lab">Recompensas</p><div class="lvu">${rwChip(['tit',{n:rpgGi()?'Señora de la Torre':'Señor de la Torre'}])}${rwChip(['frm',F])}<span class="rwc"><i class="sw swx" aria-hidden="true">XP</i><span><small>Experiencia</small>+150</span></span></div>`}
  if(!h)return;
  let o=$('lvDlg');if(!o){o=document.createElement('div');o.id='lvDlg';o.className='lvdlg';o.innerHTML='<div class="lvin" role="dialog" aria-modal="true" aria-labelledby="lvT"></div>';document.body.appendChild(o)}
  o.querySelector('.lvin').innerHTML=`<div class="lvray" aria-hidden="true"></div>${h}<div class="lact">${it.k==='ini'?'<button class="btn" data-a="lvok">Seguir</button><button class="btn pri" data-a="lvgo">Ver mi personaje</button>':eq?'<button class="btn" data-a="lvok">Seguir</button><button class="btn pri" data-a="lveq">Equipar</button>':'<button class="btn pri" data-a="lvok">¡Bien!</button>'}</div>`;
  rpgModRet=document.activeElement;rpgMod=true;o.hidden=false;document.body.classList.add('noscroll');sfx('lv');
  const b=o.querySelector('.btn.pri');if(b)b.focus({preventScroll:true})}
function rpgModalClose(){const o=$('lvDlg');if(o)o.hidden=true;rpgMod=false;if(!hoyOpen&&!rpgUI.open)document.body.classList.remove('noscroll');
  if(rpgModRet&&rpgModRet.isConnected)try{rpgModRet.focus({preventScroll:true})}catch(e){}rpgModRet=null;setTimeout(()=>{if(!rpgMod)rpgModalTick()},350)}
// ---------- mapa de la Ruta: cinco regiones ----------
const REG_P=[[13,79],[34,47],[54,75],[73,42],[89,16]];
function regMap(rec){
  const W=340,H=220,pt=REG_P.map(([x,y])=>[x*W/100,y*H/100]),f=p=>p.map(v=>v.toFixed(1)).join(',');
  const seg=i=>{const p0=pt[i-1]||pt[i],p1=pt[i],p2=pt[i+1],p3=pt[i+2]||p2;return `C${f([p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6])} ${f([p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6])} ${f(p2)}`};
  let all='M'+f(pt[0]),dn='M'+f(pt[0]);for(let i=0;i<pt.length-1;i++){all+=seg(i);if(i<rec-1)dn+=seg(i)}
  const tree=(x,y,s)=>`<path d="M${x} ${y-14*s}l${7*s} ${11*s}h-${3*s}l${5*s} ${8*s}h-${18*s}l${5*s} -${8*s}h-${3*s}z" class="mt"/><rect x="${x-1.2*s}" y="${y+5*s}" width="${2.4*s}" height="${4*s}" class="mtk"/>`;
  const svg=`<svg class="rmsvg" viewBox="0 0 ${W} ${H}" aria-hidden="true" preserveAspectRatio="none">
    <defs><clipPath id="rmclip"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs><rect width="${W}" height="${H}" rx="16" class="mbg"/><g clip-path="url(#rmclip)">
    <path d="M0 ${H}V176Q34 156 74 168T150 182Q132 204 110 ${H}Z" class="mg"/><path d="M0 ${H}V196Q50 182 96 198T168 ${H}Z" class="mg2"/>
    ${tree(62,92,1)}${tree(80,76,1.2)}${tree(150,92,.9)}${tree(166,80,1.1)}${tree(136,68,.8)}
    <path d="M150 ${H}l14-30 10 8 12-22 14 26 8-6 16 24Z" class="mr"/><path d="M196 ${H}l10-16 9 6 9-12 12 22Z" class="mr2"/>
    <path d="M268 118v-26h6v6h5v-6h6v6h5v-6h6v26Z" class="mc"/><path d="M279 92v-10h12v10" class="mc"/><path d="M285 82v-8l7 3-7 3" class="mcf"/>
    <path d="M238 70 296 2 ${W} 52V70Z" class="mm"/><path d="M286 14 296 2 306 14l-5 4-5-5-5 6Z" class="ms"/>
    </g><path d="${all}" class="mp"/><path d="${dn}" class="mpd"/></svg>`;
  const nodes=REG.map((J,i)=>{const lv=LEVELS.find(l=>l.n===J.n);if(!lv)return'';const s=levelStats(lv),w=rpg&&rpg.jefes[J.n],cur=J.n===rec&&!w,boss=s.examOk&&!w;
    const fly=J.n===rec&&petOk()?`<span class="rdrag" aria-hidden="true">${casDragon(24,false,true,petLook())}</span>`:'';
    return `<button class="rnode${w?' won':''}${cur?' cur':''}${boss?' boss':''}" style="left:${REG_P[i][0]}%;top:${REG_P[i][1]}%" data-a="regto" data-v="${J.n}">${fly}<span class="rn" aria-hidden="true">${w?'⚑':J.n}</span><span class="rl">${J.c}</span><span class="vh">: región ${J.n}, ${J.nm}${w?', conquistada':cur?', estás aquí':boss?', jefe esperando':''}</span>${boss?'<i class="rbadge" aria-hidden="true">⚔</i>':''}</button>`}).join('');
  return `<div class="rmapv">${svg}${nodes}</div>`}
function jefeBox(lv,s){
  const J=REG[lv.n-1],R=J&&RIVM[J.jefe];if(!R)return'';const w=rpg&&rpg.jefes[J.n],f=RIV_F[R.id],rk=J.rw[0],ri=RWD[rk].find(x=>x.id===J.rw[1]);
  const tr=typeof casTr==='function'&&casTr(J.n),rw=`título «${J.tit[rpgGi()]}»${ri?`, ${RWK[rk].toLowerCase()} ${ri.n}`:''}, ${RPG_JEFE} XP${tr?` y, para tu castillo, el tesoro: ${tr.n.toLowerCase()} y ${CAS_TRM(J.n)} monedas`:''}`;
  return `<div class="jefe${w?' won':''}">${rivAv(R,'')}<div class="jt"><p class="lab">${f?'Jefa':'Jefe'} de la región</p><b>${R.n} · ${R.elo} Elo</b><small>${w?`Conquistada el ${fmtD(w)}. Recompensa: ${rw}.`:s.examOk?`Gána${f?'la':'le'} sin deshacer ni pistas para conquistar la región. Recompensa: ${rw}.`:`Aprueba el examen para desafiar${f?'la':'le'}. Recompensa: ${rw}.`}</small></div>${w?'<span class="jok" aria-hidden="true">⚑</span>':`<button class="btn${s.examOk?' pri':''}" data-a="jefe" data-v="${J.n}"${s.examOk?'':' aria-disabled="true"'}>Desafiar</button>`}</div>`}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='rpgName'&&rpg){rpg.name=e.target.value.replace(/[<>&"]/g,'').trim().slice(0,20);rpgSave();render()}});
rpgApply();
// ---------- grimorio de tácticas: una carta por motivo, que sube de nivel con los desafíos resueltos de ese tema ----------
const GRI=[
  {id:'mate1',n:'Mate en 1',th:['mate1'],ra:0,pc:'k',d:'Dar jaque mate en una jugada. Repasa todos los jaques: casi siempre está en uno de ellos.'},
  {id:'colgada',n:'Pieza colgada',th:['colgada'],ra:0,pc:'p',d:'Una pieza sin defensa, o mal defendida, que se puede capturar gratis. Antes de jugar, pregúntate qué ha dejado sin proteger tu rival.'},
  {id:'mate2',n:'Mate en 2',th:['mate2'],ra:1,pc:'k',d:'Una jugada que obliga (jaque, captura o amenaza) y después, el mate. Busca la jugada que no deja respirar al rey.'},
  {id:'material',n:'Ganar material',th:['material'],ra:1,pc:'r',d:'Una secuencia que acaba con más material para ti: cambios que te favorecen, piezas atrapadas o amenazas dobles.'},
  {id:'horquilla',n:'Horquilla',th:['horquilla'],ra:1,pc:'n',d:'Una pieza ataca a dos a la vez. El caballo es el rey de las horquillas, pero cualquier pieza, hasta un peón, puede darlas.'},
  {id:'final',n:'Finales y coronación',th:['final','coronacion'],ra:1,pc:'p',d:'Llevar un peón a la última fila o ganar un final con técnica: rey activo, peón pasado y cuidado con el ahogado.'},
  {id:'mate3',n:'Mate en 3',th:['mate3'],ra:2,pc:'q',d:'Hay que calcular la respuesta del rival a cada jugada forzada. Jaques primero, capturas después, amenazas al final.'},
  {id:'sacrificio',n:'Sacrificio',th:['sacrificio'],ra:2,pc:'q',d:'Entregar material a propósito para abrir al rey, desviar a un defensor o ganar más después.'},
  {id:'clavada',n:'Clavada',th:['clavada'],ra:2,pc:'b',d:'Una pieza no puede moverse sin dejar expuesta otra más valiosa detrás. Ataca a la pieza clavada: no puede escapar.'},
  {id:'descubierta',n:'Descubierta',th:['descubierta'],ra:2,pc:'b',d:'Al mover una pieza destapas el ataque de otra que estaba detrás. Si la que mueves también amenaza algo, el rival no llega a todo.'},
  {id:'enfilada',n:'Enfilada',th:['enfilada'],ra:3,pc:'r',d:'Como una clavada al revés: atacas a una pieza valiosa que, al apartarse, deja otra detrás a tiro.'},
  {id:'matelargo',n:'Mate largo',th:['mate4','mate5'],ra:3,pc:'k',d:'Mates en cuatro o más: una cadena de jugadas forzadas que el rival no puede romper. Paciencia y cálculo.'}];
const GRI_RA=[['Común','#7d8794'],['Rara','#2f6fed'],['Épica','#8a4fd1'],['Legendaria','#c58b00']],GRI_B=[1,3,8,20,40];
let griCache=null;
function griData(){
  const key=Object.keys(pst.seen).length+':'+pst.ok;if(griCache&&griCache.key===key)return griCache.D;const D={};
  for(const c of GRI){let pool=0,ok=0,ko=0;for(const p of PUZ)if(p.th.some(t=>c.th.includes(t))){pool++;const s=pst.seen[p.id];if(s===1)ok++;else if(s===-1)ko++}
    const T=[];for(let k=0;k<5;k++)T.push(Math.min(pool,Math.max(k+1,(T[k-1]||0)+1,Math.round(GRI_B[k]*Math.min(1,pool/100)))));
    let lv=0;while(lv<5&&ok>=T[lv])lv++;D[c.id]={pool,ok,ko,lv,next:lv<5?T[lv]:null}}
  griCache={key,D};return D}
const griLvls=()=>{const D=griData(),L={};for(const c of GRI)L[c.id]=D[c.id].lv;return L};
function griSync(){if(!rpg)return;const L=griLvls();if(!rpg.gl){rpg.gl=L;rpgSave();return}const up=[];
  for(const c of GRI){const a=rpg.gl[c.id]||0,b=L[c.id]||0;if(b>a)up.push([c,b,b-a])}
  if(!up.length)return;for(const[,,d]of up)rpgGain(25*d,'Carta del grimorio',0,d);rpg.gl=L;rpgSave();
  const[c,b]=up[0];if(rpgOn)toast(b===1?`Grimorio: nueva carta, ${c.n}.`:`Grimorio: ${c.n} sube a nivel ${b}.`)}
function griCardH(c,D,on){
  const R=GRI_RA[c.ra],lk=!D.lv;
  return `<button class="gcard${lk?' lock':''}${on?' on':''}" style="--ra:${R[1]}" data-a="gric" data-v="${c.id}" aria-pressed="${!!on}"><span class="gra">${R[0]}</span>
    <span class="gart" aria-hidden="true">${lk?'<b>?</b>':`<svg class="pc w" viewBox="3.5 2 38 38"><use href="#pc-${c.pc}"/></svg>`}</span><b class="gn">${c.n}</b>
    <span class="gst" aria-label="Nivel ${D.lv} de 5">${'★'.repeat(D.lv)}<span>${'★'.repeat(5-D.lv)}</span></span><small>${lk?'Sin descubrir':`${D.ok} ${D.ok===1?'resuelto':'resueltos'}`}</small></button>`}
function griTab(){
  const D=griData(),n=GRI.filter(c=>D[c.id].lv).length,tot=GRI.reduce((a,c)=>a+D[c.id].lv,0),sel=GRI.find(c=>c.id===rpgUI.gc);
  let x=`<p class="sub" style="margin-top:12px">${n} de ${GRI.length} cartas descubiertas · ${tot} de ${GRI.length*5} estrellas. Cada carta sube de nivel con los desafíos que resuelves de su tema.</p>`;
  if(sel){const d=D[sel.id],ac=d.ok+d.ko?Math.round(100*d.ok/(d.ok+d.ko)):null;
    x+=`<div class="gdet" style="--ra:${GRI_RA[sel.ra][1]}"><div class="gdh"><b>${sel.n}</b><span>${GRI_RA[sel.ra][0]} · nivel ${d.lv} de 5</span></div><p>${sel.d}</p>
      <p class="sub">${d.ok} de ${d.pool} desafíos resueltos${ac!=null?` · ${ac} % a la primera`:''}${d.next?` · siguiente nivel: ${d.next}`:' · ¡nivel máximo!'}</p>
      <div class="lact"><button class="btn pri" data-a="grigo" data-v="${sel.id}">Entrenar ${sel.n.toLowerCase()}</button></div></div>`}
  else{const w=GRI.filter(c=>D[c.id].pool>=5).sort((a,b)=>(D[a.id].lv-D[b.id].lv)||(D[b.id].ko-D[a.id].ko))[0];if(w)x+=`<p class="note">Tu carta más floja: <b>${w.n}</b>. Tócala para entrenarla.</p>`}
  return x+`<div class="ggrid">${GRI.map(c=>griCardH(c,D[c.id],c.id===rpgUI.gc)).join('')}</div>`}
function griGo(id){const c=GRI.find(x=>x.id===id);if(!c)return;rpgShow(false);retoTh=c.th[0];store.set('retoTh',retoTh);startReto();window.scrollTo({top:0,behavior:'smooth'})}
// ---------- segunda oportunidad: vuelve al momento en que se te escapó una victoria ----------
// En tus partidas analizadas busca la primera jugada tuya que bajó una ventaja ganadora (≥ +3) a menos de +1,2
// en una partida que no ganaste. Juegas desde ahí contra la máquina, con tu nivel actual.
let sopP=store.get('sop',{});
function sopFind(g){
  if(!g||g.from||g.var||g.res==='w'||!g.an||!g.an.done||!g.an.cls)return null;const ev=g.an.ev,cls=g.an.cls;let P;try{P=gamePos(g)}catch(e){return null}
  for(let i=0;i<g.moves.length;i++){if(!P[i]||P[i].T!==g.pc||!ev[i]||!ev[i+1])continue;
    const a=cpOf(ev[i].s),b=-cpOf(ev[i+1].s);
    if(a>=300&&b<120&&cls[i]&&(cls[i].c==='grave'||cls[i].c==='error')){
      const f=P[i].fen.split(' '),n=+f[5]||Math.floor(i/2)+1;let s='';try{s=(g.sans&&g.sans[i])||withSaved(()=>{setPos(P[i].fen);const L=legal(),m=uciMove(g.moves[i]);return m?san(m,L):g.moves[i]})}catch(e){s=g.moves[i]}
      return{i,fen:P[i].fen,ev:a,n,san:(g.pc==='b'?n+'… ':n+'. ')+s}}}
  return null}
const sopEv=cp=>cp>=1000?'ganando':(cp>=0?'+':'−')+(Math.abs(cp)/100).toFixed(1).replace('.',',');
function sopList(){return games.filter(g=>sopFind(g))}
function sopGo(id){const g=games.find(x=>String(x.id)===String(id)),S=sopFind(g);if(!S){toast('Esa partida ya no está.');return}
  if(playFrom(S.fen,g.pc,`la jugada ${S.n} de tu partida contra ${gOppL(g)}`)===false)return;game.sop=g.id;render()}
function sopResult(res,clean){const id=game.sop,won=res==='w'&&clean,first=won&&!sopP[id];
  if(won){sopP[id]=today();store.set('sop',sopP)}if(first)rpgGain(40,'Segunda oportunidad');game.sopEnd={won,res,first}}
function sopCard(){
  const L=sopList();if(!L.length)return'';const n=L.filter(g=>sopP[g.id]).length;
  return `<article class="card"><h2>Segunda oportunidad</h2><p class="sub">Partidas en las que tuviste la victoria en la mano y se te escapó. Vuelve a ese momento y gánala esta vez${n?` · ${n} de ${L.length} recuperadas`:''}.</p><div class="topics" style="margin-top:10px">${L.slice(0,8).map(g=>{const S=sopFind(g),ok=sopP[g.id];
    return `<button class="topic${ok?' hecho':''}" data-a="sop" data-v="${g.id}"><span class="tick">${ok?'✓':'↺'}</span><span class="tt">Contra ${gOppL(g)} · jugada ${S.n}<small>${ok?'Recuperada. Puedes volver a jugarla.':`Ibas ${sopEv(S.ev)} y jugaste ${S.san}`}</small></span></button>`}).join('')}</div></article>`}
// ---------- torneo en casa: liguilla o eliminatoria para jugar en el mismo móvil ----------
let casa=store.get('casa',null),casaH=store.get('casaH',[]),casaPend=null;
let casaUI={open:false,ret:null,names:['','',''],fmt:'liga',v:1,pick:null,end:false};
if(casa&&(!Array.isArray(casa.P)||!Array.isArray(casa.R)))casa=null;
const casaSave=()=>store.set('casa',casa);
const casaNm=i=>i<0?'':casa.P[i];
function casaRR(n,v){
  const ids=[...Array(n).keys()];if(n%2)ids.push(-1);const m=ids.length,R=[];let a=ids.slice();
  for(let r=0;r<m-1;r++){const pr=[];for(let k=0;k<m/2;k++){const x=a[k],y=a[m-1-k];if(x===-1||y===-1){pr.push({w:x===-1?y:x,b:-1,res:'bye'});continue}
      const sw=k===0?r%2===1:k%2===1;pr.push(sw?{w:y,b:x,res:null}:{w:x,b:y,res:null})}
    R.push(pr.sort((p,q)=>(p.b===-1)-(q.b===-1)));a=[a[0],a[m-1]].concat(a.slice(1,m-1))}
  if(v===2)R.push(...R.map(pr=>pr.map(p=>p.b===-1?{w:p.w,b:-1,res:'bye'}:{w:p.b,b:p.w,res:null})));return R}
function casaKO0(n){let S=1;while(S<n)S*=2;const pr=[];for(let k=0;k<S/2;k++){const x=k,y=S-1-k;pr.push(y>=n?{w:x,b:-1,res:'bye'}:{w:x,b:y,res:null})}return[pr]}
const casaWin=p=>p.res==='bye'?p.w:p.res==='1-0'?p.w:p.res==='0-1'?p.b:p.res==='½'&&p.pass!=null?p.pass:null;
function casaStand(){
  const S=casa.P.map((nm,i)=>({i,nm,pts:0,pj:0,w:0,sb:0})),res=[];
  for(const R of casa.R)for(const p of R){if(p.b<0||!p.res)continue;const a=p.res==='1-0'?1:p.res==='0-1'?0:.5;S[p.w].pts+=a;S[p.b].pts+=1-a;S[p.w].pj++;S[p.b].pj++;if(a===1)S[p.w].w++;if(a===0)S[p.b].w++;res.push([p.w,p.b,a])}
  for(const[x,y,a]of res){S[x].sb+=a*S[y].pts;S[y].sb+=(1-a)*S[x].pts}
  return S.sort((a,b)=>b.pts-a.pts||b.sb-a.sb||b.w-a.w||a.i-b.i)}
function casaCheck(){
  if(casa.fmt==='liga'){if(casa.R.every(R=>R.every(p=>p.res))){casa.done=true;casa.champ=casaStand()[0].i}}
  else{const L=casa.R[casa.R.length-1];if(L.some(p=>casaWin(p)==null))return;const W=L.map(casaWin);
    if(W.length===1){casa.done=true;casa.champ=W[0]}else{const pr=[];for(let k=0;k<W.length;k+=2)pr.push(casa.R.length%2?{w:W[k+1],b:W[k],res:null}:{w:W[k],b:W[k+1],res:null});casa.R.push(pr)}}
  if(casa.done&&!casa.hist){casa.hist=1;casaH.unshift({d:today(),fmt:casa.fmt,n:casa.P.length,champ:casa.P[casa.champ]});casaH=casaH.slice(0,10);store.set('casaH',casaH)}}
function casaSet(r,k,res,pass){
  const p=casa&&casa.R[r]&&casa.R[r][k];if(!p||p.b<0)return;
  if(casa.fmt==='ko'&&r<casa.R.length-1&&casaWin(p)!=null){toast('Esa eliminatoria ya cuenta para la ronda siguiente.');return}
  p.res=res;p.pass=res==='½'&&casa.fmt==='ko'?(pass!=null?pass:null):undefined;casaUI.pick=res==='½'&&casa.fmt==='ko'&&pass==null?r+'-'+k:null;casaCheck();casaSave()}
function casaStart(){
  const N=[...document.querySelectorAll('#casaIn .casain')].map((e,i)=>e.value.replace(/[<>&"]/g,'').trim().slice(0,16)||'Jugador '+(i+1));
  if(N.length<2){toast('Hacen falta al menos dos jugadores.');return}
  if(new Set(N.map(s=>s.toLowerCase())).size<N.length){toast('Hay dos jugadores con el mismo nombre.');return}
  casaUI.names=N.slice();casa={id:Date.now(),d:today(),fmt:casaUI.fmt,v:casaUI.fmt==='liga'?casaUI.v:1,P:N,R:casaUI.fmt==='liga'?casaRR(N.length,casaUI.v):casaKO0(N.length),done:false};
  casaCheck();casaSave();render();const h=$('casaT');if(h)h.focus()}
function casaPlay(r,k){
  const p=casa&&casa.R[r]&&casa.R[r][k];if(!p||p.b<0)return;casaShow(false);
  duo=true;rivOn=false;store.set('duo',true);store.set('rivOn',false);casaPend={id:casa.id,r,k,w:p.w,b:p.b};newGame();window.scrollTo({top:0,behavior:'smooth'})}
function casaFromGame(){
  const C=game.casa,p=casa&&casa.id===C.id&&casa.R[C.r]&&casa.R[C.r][C.k];if(!over||!p||p.w!==C.w||p.b!==C.b||p.res)return;
  const res=over.indexOf('Ganan las blancas')>=0?'1-0':over.indexOf('Ganan las negras')>=0?'0-1':'½';casaSet(C.r,C.k,res);game.casaEnd={res}}
const casaRN=(r)=>{if(casa.fmt==='liga')return `Ronda ${r+1}`;const n=casa.R[r].length;return n===1?'Final':n===2?'Semifinales':n===4?'Cuartos de final':`Ronda ${r+1}`};
function casaCard(){
  let x=`<div class="rpgh"><div class="rpgw"><h2 id="casaT" tabindex="-1" class="casat">Torneo en casa</h2></div><button class="xbtn" data-a="casaclose" aria-label="Cerrar">✕</button></div>`;
  if(!casa){
    const N=casaUI.names,np=N.length,ng=casaUI.fmt==='liga'?np*(np-1)/2*casaUI.v:np-1;
    x+=`<p class="sub">Para jugar en familia o con amigos en este mismo móvil: os pasáis el teléfono en cada jugada, o jugáis en un tablero de verdad y apuntáis el resultado.</p><p class="lab" style="margin-top:14px">Jugadores</p><div class="casaps">`;
    N.forEach((v,i)=>{x+=`<div class="casap"><span class="casan" aria-hidden="true">${i+1}</span><label class="vh" for="cp${i}">Jugador ${i+1}</label><input id="cp${i}" class="casain" data-i="${i}" maxlength="16" placeholder="Jugador ${i+1}" autocomplete="off" value="${v.replace(/"/g,'')}">${np>2?`<button class="xbtn" data-a="casadel" data-v="${i}" aria-label="Quitar al jugador ${i+1}">✕</button>`:''}</div>`});
    x+=`</div>${np<8?'<button class="chip" data-a="casaadd" style="margin-top:8px">+ Añadir jugador</button>':''}
      <p class="lab" style="margin-top:14px">Formato</p><div class="seg" role="group" aria-label="Formato"><button data-a="casafmt" data-v="liga" class="${casaUI.fmt==='liga'?'on':''}" aria-pressed="${casaUI.fmt==='liga'}">Liguilla</button><button data-a="casafmt" data-v="ko" class="${casaUI.fmt==='ko'?'on':''}" aria-pressed="${casaUI.fmt==='ko'}">Eliminatoria</button></div>
      ${casaUI.fmt==='liga'?`<p class="lab" style="margin-top:12px">Vueltas</p><div class="seg" role="group" aria-label="Vueltas"><button data-a="casav" data-v="1" class="${casaUI.v===1?'on':''}" aria-pressed="${casaUI.v===1}">Una</button><button data-a="casav" data-v="2" class="${casaUI.v===2?'on':''}" aria-pressed="${casaUI.v===2}">Ida y vuelta</button></div>`:''}
      <p class="sub" style="margin-top:10px">${casaUI.fmt==='liga'?`Todos contra todos: ${pl2(ng,'partida','partidas')}. Victoria, 1 punto; tablas, medio. Desempate: Sonneborn-Berger.`:`Quien pierde, fuera: ${pl2(ng,'partida','partidas')}. Si hay tablas, decidís quién pasa (otra partida rápida, por ejemplo).`}</p>
      <button class="btn pri wide" data-a="casago" style="margin-top:12px">Empezar el torneo</button>`;
    if(casaH.length)x+=`<p class="lab" style="margin-top:16px">Torneos anteriores</p><ul class="xpls">${casaH.slice(0,5).map(h=>`<li><span>${ico('trophy')} ${h.champ}<small> · ${h.fmt==='liga'?'liguilla':'eliminatoria'} de ${h.n}</small></span><small>${rpgDay(h.d)}</small></li>`).join('')}</ul>`;
    return x}
  const tot=casa.R.reduce((a,R)=>a+R.filter(p=>p.b>=0).length,0),jug=casa.R.reduce((a,R)=>a+R.filter(p=>p.b>=0&&p.res).length,0);
  x+=`<p class="sub">${casa.fmt==='liga'?(casa.v===2?'Liguilla a ida y vuelta':'Liguilla'):'Eliminatoria'} · ${casa.P.length} jugadores${casa.fmt==='liga'?` · ${jug} de ${tot} partidas jugadas`:''}</p>`;
  if(casa.done)x+=`<div class="casachamp"><b aria-hidden="true">${ico('trophy')}</b><div><p class="lab">Campeón del torneo</p><strong>${casa.P[casa.champ]}</strong></div></div>`;
  if(casa.fmt==='liga'){const S=casaStand();
    x+=`<table class="casatb"><caption class="vh">Clasificación</caption><thead><tr><th scope="col">#</th><th scope="col">Jugador</th><th scope="col" title="Partidas jugadas">PJ</th><th scope="col">Puntos</th><th scope="col" title="Desempate Sonneborn-Berger">SB</th></tr></thead><tbody>${S.map((s,j)=>`<tr${j===0&&s.pj?' class="top1"':''}><td>${j+1}</td><th scope="row">${s.nm}</th><td>${s.pj}</td><td><b>${String(s.pts).replace('.5','½').replace(/^0½$/,'½')}</b></td><td>${s.sb.toLocaleString('es-ES',{maximumFractionDigits:2})}</td></tr>`).join('')}</tbody></table>`}
  casa.R.forEach((R,r)=>{x+=`<p class="lab" style="margin-top:14px">${casaRN(r)}</p><div class="casars">`;
    R.forEach((p,k)=>{
      if(p.b<0){x+=`<div class="casar bye"><span>${casaNm(p.w)} ${casa.fmt==='liga'?'descansa':'pasa directamente'}</span></div>`;return}
      const key=r+'-'+k,pick=casaUI.pick===key,res=p.res,wn=casaWin(p),lock=casa.fmt==='ko'&&r<casa.R.length-1;
      x+=`<div class="casar${res?' hecho':''}"><div class="casam"><span class="${wn===p.w?'cw':''}">${casaNm(p.w)}</span><b>${res?res.replace('½','½–½'):'–'}</b><span class="${wn===p.b?'cw':''}">${casaNm(p.b)}</span></div>`;
      if(pick){x+=res==='½'&&casa.fmt==='ko'?`<p class="sub">Tablas. ¿Quién pasa?</p><div class="casab"><button class="btn" data-a="casapass" data-r="${r}" data-k="${k}" data-v="${p.w}">${casaNm(p.w)}</button><button class="btn" data-a="casapass" data-r="${r}" data-k="${k}" data-v="${p.b}">${casaNm(p.b)}</button></div>`
        :`<div class="casab">${[['1-0','Ganan blancas'],['½','Tablas'],['0-1','Ganan negras']].map(([v,l])=>`<button class="btn${res===v?' pri':''}" data-a="casares" data-r="${r}" data-k="${k}" data-v="${v}">${v==='½'?'½–½':v}<small>${l}</small></button>`).join('')}</div>`}
      else if(!res&&!casa.done)x+=`<div class="casab"><button class="btn pri" data-a="casaplay" data-r="${r}" data-k="${k}">Jugar aquí</button><button class="btn" data-a="casapick" data-v="${key}">Apuntar resultado</button></div>`;
      else if(!lock&&!casa.done)x+=`<div class="casab"><button class="btn sm" data-a="casapick" data-v="${key}">Cambiar</button></div>`;
      if(p.pass!=null&&res==='½')x+=`<p class="sub">Pasa ${casaNm(p.pass)} tras el desempate.</p>`;
      x+='</div>'});x+='</div>'});
  x+=`<div class="lact" style="margin-top:16px">${casaUI.end?`<button class="btn" data-a="casaend0">No</button><button class="btn pri" data-a="casaend">${casa.done?'Sí, nuevo torneo':'Sí, borrar el torneo'}</button>`:`<button class="btn" data-a="casaend1">${casa.done?'Nuevo torneo':'Terminar el torneo'}</button>`}</div>${casaUI.end&&!casa.done?'<p class="sub">Se perderán los resultados de este torneo.</p>':''}`;
  return x}
function casaSheet(){const d=$('casaDlg');if(!d)return;d.hidden=!casaUI.open;if(!casaUI.open){casaSheet.last=null;return}
  document.body.classList.add('noscroll');const In=$('casaIn'),h='<div class="grab" aria-hidden="true"></div>'+casaCard();
  if(h!==casaSheet.last){const sc=In.scrollTop,f=document.activeElement&&In.contains(document.activeElement)?document.activeElement.id:null;In.innerHTML=h;In.scrollTop=sc;casaSheet.last=h;if(f&&$(f))$(f).focus()}}
function casaShow(v){if(v===casaUI.open){if(v)render();return}casaUI.open=v;if(v){hoyOpen=false;rpgUI.open=false;casaUI.ret=document.activeElement}render();
  if(v){const x=document.querySelector('#casaIn .xbtn');if(x)x.focus()}else if(casaUI.ret&&casaUI.ret.isConnected&&casaUI.ret.focus)casaUI.ret.focus()}
function casaKeep(){const I=[...document.querySelectorAll('#casaIn .casain')];if(I.length)casaUI.names=I.map(e=>e.value)}
const EST=[{"id":"saavedra","t":"La coronación en torre","aut":"Fernando Saavedra","an":1895,"obj":"win","fen":"8/8/1KP5/3r4/8/8/8/k7 w - - 0 1","sol":["c6c7","d5d6","b6b5","d6d5","b5b4","d5d4","b4b3","d4d3","b3c2","d3d4","c7c8r","d4a4","c2b3"],"alt":{"2":["b5b6"],"3":["b4c3","b4b5"],"5":["c2c3","c2b3"]},"i":"Fernando Saavedra, un cura sevillano que vivía en Glasgow, encontró en 1895 la idea que hizo famoso este final. El peón llega a coronar… pero piensa bien en qué.","f":"Si coronas dama, las negras juegan Tc4+ y, tras Dxc4, el rey negro queda ahogado: tablas. Con torre no hay ahogado, y Rb3 amenaza a la vez Tc1 mate y la torre de a4. Ganas."},{"id":"reti","t":"El rey que persigue dos liebres","aut":"Richard Réti","an":1921,"obj":"draw","fen":"7K/8/k1P5/7p/8/8/8/8 w - - 0 1","sol":["h8g7","h5h4","g7f6","a6b6","f6e5","b6c6","e5f4"],"alt":{"3":["e5e4"]},"i":"Parece imposible: el peón de h5 corona y tu rey está lejísimos. Richard Réti demostró en 1921 que no lo es. Juegan las blancas y hacen tablas.","f":"El rey va en diagonal hacia los dos peones a la vez. Si las negras toman c6, el rey alcanza al peón de h; si corren con el peón, el rey apoya al de c6 y también corona. Tablas."},{"id":"lasker","t":"Casillas conjugadas","aut":"Emanuel Lasker y Gustavus Reichhelm","an":1901,"obj":"win","fen":"8/k7/3p4/p2P1p2/P2P1P2/8/8/K7 w - - 0 1","sol":["a1b1","a7b7","b1c1"],"alt":{},"i":"Todo está bloqueado y parece que nadie puede avanzar. Emanuel Lasker, campeón del mundo, y Gustavus Reichhelm lo publicaron en 1901. Juegan las blancas y ganan, pero solo hay una primera jugada que lo consigue.","f":"Cada casilla de tu rey «corresponde» a una del rey negro: si llegas tú primero, él se queda sin jugadas buenas. Con esta maniobra el rey blanco acaba entrando por el flanco de rey y gana un peón. Stockfish lo da ganado."},{"id":"bolton","t":"Dos caballos y un peón","aut":"Horatio Bolton","an":1840,"obj":"win","fen":"8/8/8/5K2/7k/7p/7N/7N w - - 0 1","sol":["h1f2","h4h5","f2g4","h5h4","f5g6","h4g3","g6g5","g3g2","g5f4","g2h1","f4f3","h1g1","f3g3","g1h1","h2f3","h3h2","g4f2"],"alt":{"0":["f5f6","h2f3","f5f4"],"1":["f5f6","f2d1","f2e4"],"2":["g4e3","f5f4","f5f6"],"3":["g6f5"],"4":["g5h4","g5f5","g5g6"],"5":["f4g3","f4f5","f4e5"],"6":["g4e3","f3e4","f3e3"],"7":["g3f3","g4e5","g4e3"]},"i":"Con dos caballos solos no se puede dar mate a un rey… salvo que el rival tenga un peón que le quite el ahogado. Horatio Bolton lo mostró en 1840. Juegan las blancas y dan mate.","f":"Mientras el peón negro puede moverse, el rey negro no está ahogado: un caballo bloquea el peón, el rey blanco encierra al negro y el otro caballo da el mate."},{"id":"tro1895","t":"La dama atrapada","aut":"Alexéi Troitzky","an":1895,"obj":"win","fen":"8/1p3pp1/3k2p1/7P/pq3P2/3B3P/P1PN2P1/3K4 w - - 0 1","sol":["h5h6","g7h6","c2c3","b4f4","g2g3","f4d2","d1d2"],"alt":{},"i":"Alexéi Troitzky, el padre del estudio moderno, lo publicó en 1895. La dama negra parece muy activa, pero mira cuántas casillas tiene de verdad. Juegan las blancas y ganan.","f":"Tras g3 la dama negra no tiene ninguna casilla segura y tiene que entregarse por el caballo. Con alfil de más, el final está ganado."},{"id":"tro1896","t":"El caballo que tapa","aut":"Alexéi Troitzky","an":1896,"obj":"win","fen":"2k5/1p5p/3p1P1P/4P3/r7/8/4K3/1N6 w - - 0 1","sol":["b1c3","a4a5","f6f7","a5e5","c3e4","c8d7","f7f8q"],"alt":{},"i":"Troitzky, 1896. Tu peón de f6 quiere coronar, pero la torre negra lo vigila todo. Juegan las blancas y ganan.","f":"El caballo tapa el jaque en e4 y el peón corona: dama contra torre, un final ganado."},{"id":"tro1901","t":"La horquilla final","aut":"Alexéi Troitzky","an":1901,"obj":"win","fen":"5b2/1k1p1P2/p1R5/8/8/1NP5/K1P4p/8 w - - 0 1","sol":["b3a5","b7a7","c6c7","a7a8","c7c8","a8a7","c8f8","h2h1q","f8b8","h1d5","a2b2","d5f7","b8b7","a7a8","a5c6","a8b7","c6d8"],"alt":{"3":["c8c7"]},"i":"Troitzky, 1901. Las negras van a coronar en h1; las blancas tienen que darse prisa a base de jaques. Juegan y ganan.","f":"Tras Cc6 la torre se deja tomar para que el caballo dé jaque en d8 y gane la dama con una horquilla. El final de caballo y peones está ganado."},{"id":"tro1935","t":"Dos damas al final","aut":"Alexéi Troitzky","an":1935,"obj":"win","fen":"3k4/3p4/P2P2P1/p1p1P3/K3p3/3P3B/P3p2P/3N3b w - - 0 1","sol":["d1c3","e2e1q","g6g7","e1g1","a6a7","e4d3","h3g2","g1d4","a4b5","d4b4","b5a6","b4c4","a6b6","h1g2","c3d5","c4d5","a7a8q","d5a8","g7g8q"],"alt":{"8":["a7a8r"]},"i":"Troitzky, primer premio en 1935. Todos los peones quieren coronar y las negras van a tener dama antes. Juegan las blancas y ganan.","f":"El caballo se sacrifica en d5 para desviar a la dama negra, y las dos coronaciones blancas acaban en mate."}];
// ---------- estudios clásicos: finales compuestos famosos, comprobados con Stockfish ----------
// Juegas las jugadas del estudio y la máquina responde con la mejor defensa. Si juegas otra que también gana
// (las «duales»), se te avisa y puedes volver a intentarlo sin que cuente como fallo.
let estP=store.get('est',{}),estUI=false;
function estEx(S){return{fen:S.fen,sol:S.sol,alt:S.alt,est:S.id,obj:S.obj,q:`Juegan las blancas y ${S.obj==='draw'?'hacen tablas':'ganan'}.`,th:[]}}
function startEst(id){const S=EST.find(s=>s.id===id);if(!S)return;estUI=false;tab='reto';setHash('desafios');startEx({kind:'est',list:[estEx(S)],est:S});window.scrollTo({top:0,behavior:'smooth'})}
function estDone(){const S=act.est,clean=act.tries===0&&!act.shown&&!act.hinted,old=estP[S.id];
  if(!act.shown){const v=clean?2:1;if(!old||v>old){if(!old)rpgGain(clean?50:30,'Estudio clásico');else rpgGain(20,'Estudio clásico');estP[S.id]=v;store.set('est',estP)}}
  hoyAdd('learn')}
function estNext(){const i=EST.findIndex(s=>s.id===act.est.id),L=EST.slice(i+1).concat(EST.slice(0,i+1));return L.find(s=>!estP[s.id])||EST[(i+1)%EST.length]}
function estPanel(){
  const S=act.est,e=act.list[act.i],back=`<button class="back" data-a="estl">← Estudios clásicos</button>`;
  let x=`${back}<p class="lg">Estudio clásico · ${S.aut}, ${S.an}</p><h2>${S.t}</h2>`;
  if(act.st!=='ok')x+=`<p class="ln">${S.i}</p>`;
  if(act.st==='intro')x+=`<p class="ask">Mira la jugada del rival…</p>`;
  else if(act.st==='ask'){x+=`<p class="ask">${e.q}</p>`;if(act.msg)x+=`<p class="warn">${act.msg}</p>`;x+=`<div class="lact">${btn('hint','Pista')}${btn('show','Ver solución')}</div>`}
  else if(act.st==='play')x+='<p class="ask">Así se resolvía…</p>';
  else if(act.st==='ok'){const ok=act.tries===0&&!act.shown&&!act.hinted;
    x+=`<p class="okm">${act.shown?'Esta era la solución.':ok?'¡Resuelto a la primera!':'¡Resuelto!'}</p><p class="ln">${S.f}</p>${hoyLine()}<div class="lact">${btn('estgo:'+estNext().id,'Siguiente estudio',1)}${btn('estl','Ver todos')}</div>`}
  return x}
function estList(){
  const n=EST.filter(s=>estP[s.id]).length;
  return `<button class="back" data-a="estx">← Desafíos</button><h2>Estudios clásicos</h2><p class="sub">Finales compuestos por grandes autores, de 1840 a 1935: cada uno esconde una idea sorprendente. ${n} de ${EST.length} resueltos.</p><div class="topics" style="margin-top:10px">${EST.map((s,j)=>{const v=estP[s.id];
    return `<button class="topic${v?' hecho':''}" data-a="estgo:${s.id}"><span class="tick">${v===2?'★':v?'✓':j+1}</span><span class="tt">${s.t}<small>${s.aut}, ${s.an} · ${s.obj==='draw'?'tablas':'ganan las blancas'}${v===2?' · a la primera':''}</small></span></button>`}).join('')}</div>`}

const TRP=[{"id":"pastor","n":"Mate del pastor","ap":"Apertura de alfil","lado":"w","om":null,"sol":["e2e4","e7e5","f1c4","b8c6","d1h5","g8f6","h5f7"],"guide":3,"pre":"r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 1","best":"g7g6","safe":["g7g6","d8e7","d8f6","g8h6"],"trap":"g8f6","i":"La dama y el alfil apuntan a f7, la casilla más débil de las negras: solo la defiende el rey.","c":"Si las negras se olvidan de f7 y atacan la dama con Cf6, Dxf7 es mate.","e":"Defiende f7: g6 tapa a la dama (De7, Df6 y Ch6 también valen). Ojo después con Dxe5+ o con Dxf7 si vuelves a descuidarte."},{"id":"legal","n":"Trampa de Légal","ap":"Defensa Philidor","lado":"w","om":null,"sol":["e2e4","e7e5","g1f3","d7d6","f1c4","c8g4","b1c3","g7g6","f3e5","g4d1","c4f7","e8e7","c3d5"],"guide":5,"pre":"rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P1b1/2N5/PPPP1PPP/R1BQK2R b KQkq - 0 1","best":"d6e5","safe":["d6e5"],"trap":"g4d1","i":"Las blancas parecen regalar la dama con Cxe5: el alfil de g4 la está atacando.","c":"Si las negras se comen la dama, Axf7+ y Cd5 dan mate solo con las piezas menores.","e":"No te comas la dama: dxe5 pierde un peón, pero evita el mate. Las negras ya estaban mal tras g6."},{"id":"carokann","n":"Mate ahogado en la Caro-Kann","ap":"Defensa Caro-Kann","lado":"w","om":null,"sol":["e2e4","c7c6","d2d4","d7d5","b1c3","d5e4","c3e4","b8d7","d1e2","g8f6","e4d6"],"guide":5,"pre":"r1bqkbnr/pp1npppp/2p5/8/3PN3/8/PPP1QPPP/R1B1KBNR b KQkq - 2 1","best":"d7f6","safe":["d7f6","d8c7","d7b6","e7e6","d8a5"],"trap":"g8f6","i":"La dama blanca en e2 está delante del rey negro: el peón de e7 está clavado.","c":"Si las negras juegan Cgf6, el caballo da mate ahogado en d6: nadie puede capturarlo.","e":"Antes de desarrollar el caballo de g8, mira la columna e: Cdf6 o e6 no dejan d6 sin defender."},{"id":"blackburne","n":"Trampa de Blackburne","ap":"Apertura italiana","lado":"b","om":"e2e4","sol":["e7e5","g1f3","b8c6","f1c4","c6d4","f3e5","d8g5","e5f7","g5g2","h1f1","g2e4","c4e2","d4f3"],"guide":4,"pre":"r1b1kbnr/pppp1ppp/8/4N1q1/2BnP3/8/PPPP1PPP/RNBQK2R w KQkq - 1 1","best":"c4f7","safe":["c4f7","e1g1"],"trap":"e5f7","i":"Cd4 parece dejar caer el peón de e5, pero prepara una trampa con la dama.","c":"Si las blancas toman en e5 y luego atacan f7, Dxg2 y la dama y el caballo dan mate en f3.","e":"Con la dama negra mirando a g2, no ataques f7 con el caballo: Axf7+ o el enroque cubren g2."},{"id":"elefante","n":"Trampa del elefante","ap":"Gambito de dama declinado","lado":"b","om":"d2d4","sol":["d7d5","c2c4","e7e6","b1c3","g8f6","c1g5","b8d7","c4d5","e6d5","c3d5","f6d5","g5d8","f8b4"],"guide":5,"pre":"r1bqkb1r/pppn1ppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR w KQkq - 0 1","best":"e2e3","safe":["e2e3","d1c2","g1f3","a1c1","a2a3","g5h4","g5f4","d1b3"],"trap":"c3d5","i":"Parece que Cxd5 gana un peón porque el caballo de f6 está clavado a la dama… pero no lo está de verdad.","c":"Cxd5 y, si las blancas se comen la dama, Ab4+ gana la dama blanca: las negras se quedan con una pieza de más.","e":"El caballo de f6 no está clavado de verdad: no tomes en d5 y sigue desarrollando, con e3 o Cf3."},{"id":"englund","n":"Trampa del gambito Englund","ap":"Gambito Englund","lado":"b","om":"d2d4","sol":["e7e5","d4e5","b8c6","g1f3","d8e7","c1f4","e7b4","f4d2","b4b2","d2c3","f8b4","d1d2","b4c3","d2c3","b2c1"],"guide":5,"pre":"r1b1kbnr/pppp1ppp/2n5/4P3/8/5N2/PqPBPPPP/RN1QKB1R w KQkq - 0 1","best":"b1c3","safe":["b1c3"],"trap":"d2c3","i":"Las negras sacrifican un peón y llevan pronto la dama a b4 a por el peón de b2.","c":"Si las blancas defienden con Ac3, Ab4 clava, y tras los cambios Dc1 es mate.","e":"Cc3 cubre a la vez b1 y c1: así la dama negra no tiene mate."},{"id":"lasker","n":"Trampa de Lasker","ap":"Contragambito Albin","lado":"b","om":"d2d4","sol":["d7d5","c2c4","e7e5","d4e5","d5d4","e2e3","f8b4","c1d2","d4e3","d2b4","e3f2","e1e2","f2g1n"],"guide":5,"pre":"rnbqk1nr/ppp2ppp/8/4P3/1bP5/4p3/PP1B1PPP/RN1QKBNR w KQkq - 0 1","best":"f2e3","safe":["f2e3"],"trap":"d2b4","i":"En el contragambito Albin, el peón negro de d4 molesta mucho.","c":"Si las blancas toman el alfil de b4, exf2+ y el peón corona en caballo con jaque (¡no en dama!) y gana material.","e":"fxe3 devuelve el peón y evita el desastre: el peón negro no llega a coronar."},{"id":"noe","n":"El arca de Noé","ap":"Apertura española","lado":"b","om":"e2e4","sol":["e7e5","g1f3","b8c6","f1b5","a7a6","b5a4","d7d6","d2d4","b7b5","a4b3","c6d4","f3d4","e5d4","d1d4","c7c5","d4d5","c8e6","d5c6","e6d7","c6d5","c5c4"],"guide":7,"pre":"r1bqkbnr/2p2ppp/p2p4/1p6/3pP3/1B6/PPP2PPP/RNBQK2R w KQkq - 0 1","best":"a2a4","safe":["a2a4","c2c3","e1g1","b3d5","d1f3","c1f4"],"trap":"d1d4","i":"Las negras dejan un peón en d4 como cebo para la dama blanca.","c":"Si la dama se lo come, c5 y c4 encierran al alfil de b3: es el arca de Noé.","e":"No tomes en d4 con la dama: c3 o a4 mantienen a salvo el alfil de b3."}];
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

// ---------- meta de Elo: objetivo con fecha, ritmo necesario, previsión y misiones que se ajustan ----------
let meta=store.get('meta',null),metaUI=false;
const metaSave=()=>store.set('meta',meta);
function metaRate(){ // puntos de Elo por semana en las últimas 4 semanas (regresión lineal); null si no hay datos
  const t=dnum(today()),P=(coach.eh||[]).filter(h=>h.d&&t-dnum(h.d)<=28).map(h=>[dnum(h.d),h.e]);if(P.length<4)return null;
  const span=P[P.length-1][0]-P[0][0];if(span<7)return null;const n=P.length,mx=P.reduce((a,p)=>a+p[0],0)/n,my=P.reduce((a,p)=>a+p[1],0)/n;
  const sxx=P.reduce((a,p)=>a+(p[0]-mx)**2,0);return sxx?7*P.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0)/sxx:null}
function metaSt(){
  if(!meta||coach.elo==null)return null;const t=dnum(today()),left=Math.max(0,dnum(meta.f)-t),need=meta.e-coach.elo,r=metaRate(),wk=left/7;
  const proj=r==null?null:Math.round(coach.elo+r*wk),onTrack=need<=0||(proj!=null&&proj>=meta.e);
  return{left,need,r,proj,onTrack,done:need<=0,late:left<=0&&need>0,pct:Math.max(0,Math.min(100,100*(coach.elo-meta.e0)/Math.max(1,meta.e-meta.e0))),perWk:wk>0?need/wk:need}}
function metaCheck(){if(!meta||meta.ok||coach.elo==null||coach.elo<meta.e)return;meta.ok=today();metaSave();const x=rpgGain(200,'Meta de Elo cumplida');toastQ(`¡Meta cumplida: ${meta.e} de Elo!${x&&rpgOn?` +${x} XP`:''}`)}
function metaBox(){
  if(coach.elo==null)return'';const S=metaSt();
  if(metaUI||!meta){
    if(!metaUI)return `<div class="metab"><p class="lab">Tu meta</p><p class="sub">Ponte un objetivo de Elo con fecha: te digo el ritmo que necesitas, si vas en camino y ajusto tus misiones.</p><button class="btn" data-a="metaed" style="margin-top:6px">Ponerme una meta</button></div>`;
    const def=meta&&!meta.ok?meta.e:Math.round((coach.elo+150)/50)*50,dl=meta&&!meta.ok?Math.max(7,dnum(meta.f)-dnum(today())):90;
    return `<div class="metab"><p class="lab">Tu meta</p><div class="metaf"><label for="metaE">Elo que quieres alcanzar</label><input id="metaE" type="number" inputmode="numeric" min="${coach.elo+25}" max="2800" step="25" value="${def}">
      <label for="metaP">Plazo</label><select id="metaP">${[[30,'1 mes'],[90,'3 meses'],[180,'6 meses'],[365,'1 año']].map(([d,l])=>`<option value="${d}"${Math.abs(d-dl)<15?' selected':''}>${l}</option>`).join('')}</select></div>
      <div class="lact"><button class="btn pri" data-a="metago">Guardar meta</button><button class="btn" data-a="metax">Cancelar</button></div></div>`}
  const fe=fmtD(meta.f).replace(/ de \d{4}$/,'');
  let x=`<div class="metab${S.done?' ok':S.onTrack?'':' late'}"><div class="metah"><p class="lab">Tu meta: ${meta.e} de Elo</p><span>${S.done?'¡Cumplida!':S.late?'Plazo terminado':`quedan ${pl2(S.left,'día','días')}`}</span></div>
    <div class="xpb sm" role="progressbar" aria-label="Progreso hacia tu meta" aria-valuemin="${meta.e0}" aria-valuemax="${meta.e}" aria-valuenow="${coach.elo}"><i style="width:${S.pct.toFixed(1)}%"></i></div>
    <p class="metal"><span>Empezaste en ${meta.e0}</span><span>Ahora: <b>${coach.elo}</b></span><span>Meta: ${meta.e} (${fe})</span></p>`;
  if(S.done)x+=`<p class="mzmsg good">¡Lo has conseguido${meta.ok?` el ${fmtD(meta.ok).replace(/ de \d{4}$/,'')}`:''}! ¿A por la siguiente?</p><div class="lact"><button class="btn pri" data-a="metaed">Nueva meta</button></div>`;
  else if(S.late)x+=`<p class="sub">Llegaste a ${coach.elo}. Ponte otra fecha o una meta nueva.</p><div class="lact"><button class="btn pri" data-a="metaed">Cambiar la meta</button><button class="btn" data-a="metadel">Quitarla</button></div>`;
  else{x+=`<p class="sub">Te faltan <b>${S.need}</b> puntos: unos <b>${Math.max(1,Math.round(S.perWk))}</b> por semana.</p>`;
    x+=S.r==null?`<p class="sub">Aún no sé a qué ritmo subes: juega partidas normales unos días y te diré si vas en camino.</p>`
      :S.onTrack?`<p class="mzmsg good">Vas en camino: a tu ritmo (${S.r>=0?'+':''}${Math.round(S.r)} por semana) llegarías a unos ${S.proj} el ${fe}.</p>`
      :`<p class="mzmsg bad">A tu ritmo (${S.r>=0?'+':''}${Math.round(S.r)} por semana) te quedarías en unos ${S.proj}. Tus misiones de hoy añaden una partida y se centran en tu punto más débil.</p>`;
    x+=`<div class="lact"><button class="btn" data-a="metaed">Cambiar</button><button class="btn" data-a="metadel">Quitar</button></div>`}
  return x+'</div>'}
const metaBehind=()=>{const S=metaSt();return!!S&&!S.done&&!S.late&&S.r!=null&&!S.onTrack};

// en la ventana del final, una línea que lleva a la tarjeta del resumen (bajo el tablero)
function resumTz(){const g=autoAna;if(!g||!over||act||games[0]!==g)return'';
  if(!g.an||!g.an.done)return `<button class="restz" data-act="resgo">Analizando cómo has jugado… <span aria-hidden="true">↓</span></button>`;
  const me=g.an.cls.filter(c=>c&&c.side===g.pc),G=me.filter(c=>c.c==='grave').length,M=me.filter(c=>c.c==='error'||c.c==='impre').length;
  return `<button class="restz" data-act="resgo">Precisión ${Math.round(g.an.acc[0]||0)}\u00a0% · ${G} ${G===1?'error grave':'errores graves'} · ${M} ${M===1?'fallo menor':'fallos menores'} · <u>Ver detalle</u> <span aria-hidden="true">↓</span></button>`}
function resumH(){
  const g=autoAna;if(!g||!over||act||games[0]!==g)return'';
  if(!g.an||!g.an.done){const n=g.an?g.an.ev.length:0,N=g.moves.length+1;
    return `<div class="resum"><p class="lab">Cómo has jugado</p><div class="xpb sm" role="progressbar" aria-label="Analizando tu partida" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${n}"><i style="width:${(100*n/N).toFixed(0)}%"></i></div><p class="sub">Analizando tu partida…</p></div>`}
  const cls=g.an.cls,ev=g.an.ev,me=cls.map((c,i)=>[c,i]).filter(([c])=>c.side===g.pc),cnt=k=>me.filter(([c])=>c.c===k).length;
  const G=cnt('grave'),E=cnt('error'),I=cnt('impre'),Bm=cnt('mejor'),acc=Math.round(g.an.acc[0]||0),accM=Math.round(g.an.acc[1]||0);
  const v=acc>=90?'¡Partidón!':acc>=80?'Muy bien jugada.':acc>=70?'Bien jugada, con algún despiste.':acc>=55?'Partida irregular.':'Partida difícil: mira tus errores con calma.';
  // lo dice tu dragón (si ya ha nacido y está el modo aventura)
  const PV=petOk()?`<span class="pm" aria-hidden="true">${casDragon(26,acc>=70?true:G?'sad':false,true,petLook())}</span><b>${petName()}:</b> `:'';
  let x=`<div class="resum"><p class="lab">Cómo has jugado</p><div class="resg"><div><b>${acc} %</b><small>precisión</small></div>${G?'<button class="resb" data-a="reserr" data-k="grave"><span class="vh">Ver en el tablero: </span>':'<div>'}<b>${G}</b><small>${G===1?'error grave':'errores graves'}</small>${G?'</button>':'</div>'}${E+I?'<button class="resb" data-a="reserr" data-k="menor"><span class="vh">Ver en el tablero: </span>':'<div>'}<b>${E+I}</b><small>${E+I===1?'fallo menor':'fallos menores'}</small>${E+I?'</button>':'</div>'}<div><b>${Bm}</b><small>${Bm===1?'jugada perfecta':'jugadas perfectas'}</small></div></div><p class="sub${PV?' petline':''}">${PV}${v} ${g.riv==='c:me'?`Tu clon: ${accM} %. ${acc>=accM+3?'Has jugado mejor que tu versión de siempre.':accM>=acc+3?'Hoy tu clon ha estado más fino que tú.':'Igualados, como era de esperar.'}`:`La máquina: ${accM} %.`}</p>`;
  const W=me.find(([c])=>c.c==='grave')||me.find(([c])=>c.c==='error');
  if(W){const i=W[1];let P;try{P=gamePos(g)}catch(e){P=null}
    if(P&&P[i]&&ev[i]&&ev[i].b){const f=P[i].fen.split(' '),n=+f[5]||1,bs=withSaved(()=>{setPos(P[i].fen);const m=uciMove(ev[i].b);return m?san(m,legal()):ev[i].b});
      x+=`<p class="sub">Momento clave: jugada ${n}${g.pc==='b'?'…':''}, <b>${g.sans[i]}</b>; era mejor <b>${bs}</b>. <button class="linkb" data-a="reserr" data-k="p" data-p="${i+1}">Verlo en el tablero</button></p>`}}
  const T={};for(const[c]of me)if(c.th&&WTH[c.th])T[c.th]=(T[c.th]||0)+1;const th=Object.keys(T).sort((a,b)=>T[b]-T[a])[0];
  if(th)x+=`<p class="sub">A practicar: ${WTH[th].reto?`<button class="linkb" data-a="resreto" data-v="${WTH[th].reto}">${WTH[th].t.toLowerCase()}</button>`:`<b>${WTH[th].t.toLowerCase()}</b>`} (${WTH[th].d}).</p>`;
  else if(!G&&!E)x+=`<p class="sub">Sin errores de verdad: ¡así se juega!</p>`;
  return x+'</div>'}

// ---------- acerca de: privacidad, créditos y licencias ----------
let aboutUI={open:false,ret:null};
const APP_VER='2026.12.8';
function aboutCard(){return `<div class="grab" aria-hidden="true"></div><div class="rpgh"><div class="rpgw"><h2 id="aboutT" class="casat">Acerca de Ajedraco</h2></div><button class="xbtn" data-a="aboutclose" aria-label="Cerrar">✕</button></div>
  <p>Ajedrez para aprender jugando, en español. Gratis, sin anuncios y sin cuentas.</p>
  <p class="sub">Versión ${APP_VER} · <a href="https://github.com/isaugar/CheesMaster/blob/main/CHANGELOG.md" target="_blank" rel="noopener">novedades</a></p>
  <h3 class="lab">Privacidad</h3><ul>
  <li>No hay cuentas ni servidor propio: tu progreso se guarda solo en este navegador. Por eso conviene hacer copias de seguridad (en el Entrenador).</li>
  <li>No usa cookies ni herramientas de analítica, y no envía tus datos a nadie.</li>
  <li>Solo se conecta a otros sitios cuando hace falta: a Lichess o Chess.com si importas tus partidas, y a una copia pública de Stockfish si tu navegador no puede usar la que trae la app.</li></ul>
  <h3 class="lab">Créditos y licencias</h3><ul>
  <li><b>Stockfish</b>, el motor de ajedrez, con licencia GPL v3: <a href="https://github.com/official-stockfish/Stockfish" target="_blank" rel="noopener">código de Stockfish</a> y versión para navegador de <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">stockfish.js</a>.</li>
  <li>Letras <b>Inter</b> y <b>Archivo</b>, con licencia SIL Open Font License 1.1.</li>
  <li>Los desafíos salen de partidas de práctica analizadas con Stockfish. Los estudios clásicos y las partidas históricas son de dominio público.</li>
  <li>Ajedraco (antes Cheesmaster) © 2026 Iván Saugar Peinado (isaugar). Todos los derechos reservados: la app se puede usar gratis, pero su código no se puede copiar ni reutilizar sin permiso (<a href="https://github.com/isaugar/CheesMaster/blob/main/LICENSE" target="_blank" rel="noopener">licencia</a>).</li></ul>`}
function aboutSheet(){const d=$('aboutDlg');if(!d)return;d.hidden=!aboutUI.open;if(!aboutUI.open){aboutSheet.last=null;return}document.body.classList.add('noscroll');
  const h=aboutCard();if(h!==aboutSheet.last){$('aboutIn').innerHTML=h;aboutSheet.last=h}}
function aboutShow(v){if(v===aboutUI.open)return;aboutUI.open=v;if(v){hoyOpen=false;rpgUI.open=false;casaUI.open=false;aboutUI.ret=document.activeElement}render();
  if(v){const x=document.querySelector('#aboutIn .xbtn');if(x)x.focus()}else if(aboutUI.ret&&aboutUI.ret.isConnected)aboutUI.ret.focus()}
// que el navegador no borre el progreso cuando le falte espacio: se pide una vez, cuando ya hay algo que perder
let persistOK=null;
function persistAsk(){if(persistOK!==null||!navigator.storage||!navigator.storage.persisted)return;persistOK=false;
  navigator.storage.persisted().then(p=>{persistOK=p;if(p||store.get('persistAsk',false))return;
    if(games.length>=1||(pst.n||0)>=5||(rpg&&rpg.xp>=150)){store.set('persistAsk',true);navigator.storage.persist().then(q=>{persistOK=q}).catch(()=>{})}}).catch(()=>{})}
const iosWeb=()=>/iP(hone|ad|od)/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;

// ---------- pintado ----------
const xy=sq=>{let r=sq>>3,c=sq&7;if(boardBottom()==='b'){r=7-r;c=7-c}return[c+.5,r+.5]};
const glyph=p=>`<svg class="pc ${p<'a'?'w':'b'}" viewBox="3.5 2 38 38" aria-hidden="true"><use href="#pc-${p.toLowerCase()}"/></svg>`;
function canMove(){if(act&&act.type==='pp')return act.st==='run'&&!promo&&T==='w'&&!act.sqs;if(act&&(act.type==='cmb'||act.type==='hist'||act.type==='val'||act.type==='estr'))return false;
  if(act&&act.type==='exp')return!busy&&!over&&!promo;
  if(act&&act.type==='sim')return act.st==='run'&&act.boards[act.cur].st==='you'&&!over&&!promo&&T===pc;
  if(act&&act.type==='ana')return!busy&&!over&&!promo&&!act.draw;// en el análisis se mueven los dos bandos
  if(busy||over||promo)return false;if(T!==pc&&!(antWait&&!act))return false;if(!act)return true;if(act.type==='amz')return act.st==='mark'||act.st==='def';if(act.type==='vb')return act.st==='run'&&!act.shown&&act.mode!=='peligro';if(act.type==='rep')return act.st==='ask';if(act.type==='ej')return act.st==='ask';if(act.type==='prac')return act.st==='ask';if(act.type==='fin')return act.st==='ask';if(act.type==='gm')return act.st==='ask';if(act.type==='ana')return true;if(act.type==='vis')return false;if(act.type==='line')return act.step<LES[act.li].mv.length;return false}
// Piezas comidas: lo que falta de cada bando respecto a un juego completo (las coronaciones cuentan como peones que siguen vivos)
const CAPV={q:9,r:5,b:3,n:3,p:1},CAPN={q:['dama','damas'],r:['torre','torres'],b:['alfil','alfiles'],n:['caballo','caballos'],p:['peón','peones']};
function capInfo(){
  const n={w:{q:0,r:0,b:0,n:0,p:0},b:{q:0,r:0,b:0,n:0,p:0}},g=act?(act.type==='review'?act.g:null):tab==='play'?game:null,od=g&&g.odds||'',oc=g&&g.pc==='w'?'b':'w';
  for(const p of B)if(p&&!/k/i.test(p))n[p<'a'?'w':'b'][p.toLowerCase()]++;
  const lost={};for(const c of['w','b']){const k=n[c],STD={q:1,r:2,b:2,n:2,p:8};if(c===oc)for(const t of od)STD[t]--;let pr=0;const L={};for(const t of'qrbn'){pr+=Math.max(0,k[t]-STD[t]);L[t]=Math.max(0,STD[t]-k[t])}L.p=Math.max(0,STD.p-k.p-pr);lost[c]=L}
  const mat=c=>Object.keys(CAPV).reduce((a,t)=>a+n[c][t]*CAPV[t],0);
  return{lost,diff:mat('w')-mat('b')}}
function capOn(){return(tab==='play'&&!act)||!!(act&&(['review','ana','gm'].includes(act.type)||act.type==='sim'&&act.st!=='intro'))}
function capRow(side,ci){
  const o=side==='w'?'b':'w',L=ci.lost[o],adv=(side==='w'?1:-1)*ci.diff;let g='',d=[];
  for(const t of'pnbrq')if(L[t]){g+=`<span class="cg">${glyph(side==='w'?t:t.toUpperCase()).repeat(L[t])}</span>`;d.push(L[t]+' '+CAPN[t][L[t]>1?1:0])}
  const lab=(d.length?`Las ${colN(side)} han comido ${d.length>1?d.slice(0,-1).join(', ')+' y '+d[d.length-1]:d[0]}`:`Las ${colN(side)} aún no han comido nada`)+(adv>0?`; van ganando por ${adv}`:'');
  return`<span class="tray"${g?'':' hidden'} role="img" aria-label="${lab}" title="${lab}">${g}</span>${adv>0?`<b aria-hidden="true">+${adv}</b>`:''}`}
function renderCaps(){
  const on=capOn(),ci=on?capInfo():null;for(const id of['capOp','capMe']){const el=$(id);if(!el)continue;el.hidden=!on;if(!on)continue;
    const bb=boardBottom(),side=id==='capMe'?bb:(bb==='w'?'b':'w'),RR=id==='capOp'?(tab==='play'&&!act?rivOf():act&&act.type==='sim'&&act.boards?RIVM[act.boards[act.cur].rid]:null):null,h=(RR?`<span class="rvn">${rivAv(RR,'rav-s')}<b>${RR.n}</b><small>${RR.elo}</small></span>`:'')+capRow(side,ci);
    if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}}
function renderBoard(){
  const my=canMove(),L=my?legal():[],flip=boardBottom()==='b',last=moves[moves.length-1],fog=fogOn()?fogVis():null;
  const chk=inCheck(T)?kingSq(T):-1,tg=sel>=0?L.filter(m=>m.f===sel):[];
  const SYM={brillante:'!!',mejor:'!','':'✓',impre:'?!',error:'?',grave:'??'};
  let bq=null;if(!act&&tab==='play'&&liveOn()){for(let i=moves.length-1;i>=0;i--){const m=moves[i];if(cOf(m.p)===pc){if(m.mark!=null&&SYM[m.mark]!=null&&B[m.t]&&cOf(B[m.t])===pc)bq={sq:m.t,c:m.mark};break}}}
  let h='',cg='';const bTab=bFoc>=0?bFoc:sel>=0?sel:flip?11:52,bHad=!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#board [data-sq]'));
  for(let di=0;di<64;di++){
    const sq=flip?63-di:di,r=sq>>3,c=sq&7,fh=fog&&!fog.has(sq),p=fh&&B[sq]&&cOf(B[sq])!==pc?'':B[sq],t=tg.find(m=>m.t===sq);
    const cl='sq'+((r+c)&1?' d':'')+(fh?' fog':'')+(VR===2&&tab==='play'&&!act&&HILL.includes(sq)?' hill':'')+(last&&(last.f===sq||last.t===sq)&&!fh?' last':'')+(hint&&(hint.m.f===sq||(!hint.only&&hint.m.t===sq))?' hl':'')+(sq===sel?' sel':'')+(boom&&boom.sq.includes(sq)&&Date.now()-boom.t<700?' boom':'')+(sq===chk?' chk':'')+(t?' tg'+(p||t.fl===1?' cap':''):'')+(act&&act.type==='vb'?vbClass(sq):'')+(act&&act.type==='coord'?(act.flash&&act.flash.sq===sq&&Date.now()<act.flash.until?(act.flash.ok?' cok':' cbad'):'')+(act.st==='run'&&act.mode==='name'&&sq===act.target?' ctg':''):'');
    let co='';if(act&&act.type==='coord'){}else if((di>>3)===7)co+=`<span class="co f" aria-hidden="true">${'abcdefgh'[c]}</span>`;if((di&7)===0&&!(act&&act.type==='coord'))co+=`<span class="co r" aria-hidden="true">${8-r}</span>`;cg+=`<i class="${(r+c)&1?'d':''}${fh?' fog':''}">${co}</i>`;
    h+=`<button class="${cl}" data-sq="${sq}" tabindex="${sq===bTab?0:-1}" aria-label="${sqn(sq)}${p?' '+NAME[p.toLowerCase()]+(/[qr]/i.test(p)?(p<'a'?' blanca':' negra'):(p<'a'?' blanco':' negro')):''}">${p?glyph(p):''}${act&&act.type==='pp'&&act.stars.includes(sq)?'<span class="ppstar" aria-label="estrella">★</span>':''}${bq&&bq.sq===sq?`<span class="mk sym-${bq.c}" aria-label="${bq.c||'buena'}">${SYM[bq.c]}</span>`:''}</button>`}
  h+=`<div class="cog" aria-hidden="true">${cg}</div>`;
  udSync();const US=udOk()?uDr.sh:[];
  const AR=act&&act.type==='cmb'?cmbArrows():act&&act.type==='val'?valArrows():act&&act.type==='estr'?estrArrows():act&&act.type==='vb'?vbArrows():act&&act.type==='amz'?amzArrows():hint&&!hint.only?[{m:hint.m,c:'#2f6fed'}]:act&&act.type==='review'?act.arrows:act&&act.type==='fin'&&act.st==='warn'&&act.pend?[{m:act.pend,c:'#d0453a'}]:act&&act.type==='gm'&&act.fb&&act.fb.gm?[{m:act.fb.gm,c:'#8a8f98'}]:act&&act.type==='ana'?(anaEng&&act.lines&&act.lines[0]&&!over?[uciMove(act.lines[0].u)].filter(Boolean).map(m=>({m,c:'#2f6fed'})):[]).concat(((anaNode(act.path)||{}).sh||[]).filter(x=>x.f!==x.t).map(x=>({m:{f:x.f,t:x.t},c:x.c}))):act&&act.type==='vis'&&act.shown?[uciMove(act.ans)].filter(Boolean).map(m=>({m,c:act.pick===act.ans?'#2f9e44':'#2f6fed'})):[];
  const AR2=AR.concat(US.filter(x=>x.f!==x.t).map(x=>({m:{f:x.f,t:x.t},c:x.c})));
  const CI=(act&&act.type==='ana'?((anaNode(act.path)||{}).sh||[]).filter(x=>x.f===x.t):[]).concat(US.filter(x=>x.f===x.t));
  if(AR2.length||CI.length){h+='<svg class="arrow" viewBox="0 0 8 8" aria-hidden="true">';for(const c of CI){const[cx,cy]=xy(c.f);h+=`<circle cx="${cx}" cy="${cy}" r=".43" fill="none" stroke="${c.c}" stroke-opacity=".9" stroke-width=".08"/>`}for(const a of AR2){const[x1,y1]=xy(a.m.f),[x2,y2]=xy(a.m.t),dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;
    const ex=x2-ux*.18,ey=y2-uy*.18,bx=ex-ux*.42,by=ey-uy*.42,px=-uy*.27,py=ux*.27;
    h+=`<line x1="${x1+ux*.15}" y1="${y1+uy*.15}" x2="${bx}" y2="${by}" stroke="${a.c}" stroke-opacity=".88" stroke-width=".2" stroke-linecap="round"/><polygon points="${ex},${ey} ${bx+px},${by+py} ${bx-px},${by-py}" fill="${a.c}" fill-opacity=".88"/>`}h+='</svg>'}
  if(act&&act.type==='coord'&&act.st==='run'&&act.mode==='find')h+=`<div class="coordov" aria-live="polite">${sqn(act.target)}</div>`;
  if(promo){const w=T==='w';h+=`<div class="ov"><div class="pbox"><p>¿En qué quieres coronar?</p><div class="prow">${['q','r','b','n'].map(x=>`<button data-pr="${x}" aria-label="${NAME[x]}">${glyph(w?x.toUpperCase():x)}</button>`).join('')}</div><button class="btn" data-act="nopromo">Cancelar</button></div></div>`}
  if(over&&!act){const R=game&&game.eloRes;var eloL=!R?'':R.why?`<span class="elod">No cuenta para tu Elo: ${R.why}.</span>`:R.old==null||R.prov?`<span class="elod">Elo provisional: <b>${R.now}</b>${R.prov?` · ${R.prov===1?'falta 1 partida':'faltan '+R.prov+' partidas'} para fijarlo`:''}</span>`:`<span class="elod">Tu Elo: ${R.old} → <b>${R.now}</b> <b class="${R.delta>=0?'up':'down'}">${R.delta>=0?'+':''}${R.delta}</b></span>`}
  {const R=rivOf();if(R&&rivMsg&&!over&&tab==='play'&&!act&&!antWait)h+=`<div class="rmsg" role="status">${rivAv(R,'rav-s')}<span><b>${R.n}:</b> ${rivMsg.t}</span></div>`}
  const RE=over&&!act&&rivOf()&&game.rivEnd?rivOf():null,REN=RE&&game.rivEnd.next?rivGet(game.rivEnd.next):null;
  const HE=over&&!act&&game&&game.histEnd,histEndH=HE?`<p class="rnew">${HE.res==='w'?'¡Has reescrito la historia! Ganas donde él perdió.':HE.res==='d'?'¡Has salvado la partida! En la historia, perdió.':'La historia se repite: también pierdes.'} En la partida real se jugó <b>${HE.real}</b>.</p>`:'',TE=over&&!act&&game&&game.tourEnd,tourEndH=TE?`<p class="rnew">Torneo, ronda ${TE.round}: ${TE.res==='w'?'ganas':TE.res==='l'?'pierdes':'tablas'} · ${TE.done?'terminas':'vas'} ${TE.pos}.º (${ptsL(TE.pts)})</p>`:'';
  const JE=over&&!act&&game&&game.jefeEnd,JEJ=JE&&REG[JE.n-1],xpB=over&&!act&&game&&game.xp&&rpgOn?`<b class="xpd">+${game.xp} XP · +${casCoins(game.xp)} <span class="coin" aria-label="monedas"></span></b>`:'',xpL=!xpB?eloL:eloL&&eloL.endsWith('</span>')?eloL.slice(0,-7)+` · ${xpB}</span>`:eloL+`<span class="elod">${xpB}</span>`;
  const jefeEndH=JE&&JEJ?`<p class="rnew">${JE.won?(JE.first?`¡Has conquistado ${JEJ.a} ${JEJ.nm}!`:'¡Vuelves a vencer al jefe de la región!'):JE.res==='w'?'Has ganado, pero con ayudas: para conquistar la región, gana sin deshacer ni pedir pistas.':`${RIVM[JEJ.jefe].n} sigue invict${RIV_F[JEJ.jefe]?'a':'o'}. Repasa la región y vuelve a intentarlo.`}</p>`:'';
  const rivEndH=RE?`<div class="rend">${rivAv(RE,'')}<p><b>${RE.n}:</b> «${game.rivEnd.t}»</p></div>${TE||JE?'':REN?(REN.odds?`<p class="rnew">Siguiente reto: <b>${REN.tag.toLowerCase()}</b>.</p>`:`<p class="rnew">¡Has desbloqueado a <b>${REN.n}</b>!</p>`):game.rivEnd.last?'<p class="rnew">¡Has ganado la liga de rivales!</p>':game.rivEnd.lastT?`<p class="rnew">${game.rivEnd.lastT}</p>`:''}`:'';
  const ES=over&&!act?endShow():'';
  if(ES==='full')h+=`<div class="endb${RE?' riv':''}"><button class="endtog" data-act="endmin">Ver el tablero</button><strong>${rivOver(over)}</strong>${xpL}${resumTz()}${rivEndH}${jefeEndH}${over&&!act&&game&&game.casaEnd&&casa?`<p class="rnew">Apuntado en el torneo: ${casa.P[game.casa.w]} ${game.casaEnd.res.replace('½','½–½')} ${casa.P[game.casa.b]}.</p>`:''}${over&&!act&&game&&game.sopEnd?`<p class="rnew">${game.sopEnd.won?(game.sopEnd.first?'¡Partida recuperada! Esta vez sí la has ganado.':'¡La vuelves a ganar!'):game.sopEnd.res==='w'?'Has ganado, pero con ayudas: para recuperarla, gana sin deshacer ni pistas.':'Se te ha vuelto a escapar. Prueba otra vez.'}</p>`:''}${tourEndH}${histEndH}<div class="lact">${over&&!act&&game&&game.casa&&casa?'<button class="btn pri" data-act="casa">Volver al torneo</button>':''}${over&&!act&&game&&game.sopEnd&&!game.sopEnd.won?`<button class="btn pri" data-act="sop" data-v="${game.sop}">Otra vez</button>`:''}${game&&game.saved&&games[0]&&games[0].id===game.id?'<button class="btn" data-act="analyze">'+(autoAna&&autoAna===games[0]&&autoAna.an&&autoAna.an.done?(errPlies(autoAna).length?'Ver mis fallos':'Ver el análisis'):'Analizar')+'</button>':''}<button class="btn" data-act="pgn">PGN</button>${JE?(JE.won?'<button class="btn pri" data-act="rpgmap">Ver el mapa</button>':`<button class="btn" data-act="rpgmap">Ver el mapa</button><button class="btn pri" data-act="jefe" data-v="${JE.n}">Revancha</button>`):TE?(TE.done?'<button class="btn pri" data-act="tourv">Clasificación final</button>':`<button class="btn" data-act="tourv">Clasificación</button><button class="btn pri" data-act="tourgo">Ronda ${tour?tour.round:''}</button>`):game&&game.from?'<button class="btn pri" data-act="replaypos">Repetir posición</button>':REN?`<button class="btn" data-act="rivre">Revancha</button><button class="btn pri" data-act="new">${REN.odds?REN.tag:'Contra '+REN.n}</button>`:RE?'<button class="btn pri" data-act="rivre">Revancha</button>':'<button class="btn pri" data-act="new">Jugar otra</button>'}</div></div>`;
  $('board').innerHTML=h;if(bHad){const f=$('board').querySelector(`[data-sq="${bTab}"]`);if(f)f.focus({preventScroll:true})}boardSlide(last)}
// La jugada del rival (la máquina, un rival o el de un ejercicio) se desliza desde su casilla, para que se vea qué ha movido;
// también al avanzar jugada a jugada en una revisión. Las tuyas no (ya las has hecho tú). Sin animación si se pide menos movimiento.
function boardSlide(last){
  const n=moves.length,k=last?n+':'+last.f+'-'+last.t:'',pk=boardSlide.k,pn=boardSlide.n;boardSlide.k=k;boardSlide.n=n;
  if(!last||k===pk||n!==pn+1||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const rev=!!(act&&act.type==='review');if(!rev&&(isDuo()||cOf(B[last.t]||'')===pc))return;
  const bd=$('board'),a=bd.querySelector(`[data-sq="${last.f}"]`),b=bd.querySelector(`[data-sq="${last.t}"]`),p=b&&b.querySelector('.pc');if(!a||!p||!p.animate)return;
  const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();if(!rb.width)return;
  b.style.zIndex='5';b.style.overflow='visible';boardSlide.on=(boardSlide.on||0)+1;
  const an=p.animate([{transform:`translate(${ra.left-rb.left}px,${ra.top-rb.top}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.7,.3,1)'});
  an.onfinish=an.oncancel=()=>{b.style.zIndex='';b.style.overflow=''}}
const btn=(a,t,pri)=>`<button class="btn${pri?' pri':''}" data-a="${a}">${t}</button>`;
function dots(){return `<div class="dots">${act.list.map((_,j)=>`<span class="${act.res[j]===true?'y':act.res[j]===false?'n':act.res[j]?'y':''}${j===act.i?' cur':''}"></span>`).join('')}</div>`}
function renderPanel(){
  const P=$('panel');if(!act){P.hidden=true;return}P.hidden=false;let x='';
  if(act.type==='review'){P.innerHTML=reviewPanel();return}
  if(act.type==='pp'){P.innerHTML=ppPanel();return}
  const back=act.kind==='reto'?'':act.kind==='repaso'?`<button class="back" data-a="coach">← Volver al entrenador</button>`:`<button class="back" data-a="ruta">← Volver a la ruta</button>`;
  if(act.type==='line'){
    const L=LES[act.li],N=L.mv.length,done=act.step>=N,ex=!done&&T===pc&&!busy?lineExpected():null;
    x=`${act.back?back:''}<p class="lg">${L.g} · ${Math.min(act.step,N)} de ${N} jugadas</p><h2>${L.t}</h2><div class="prog"><i style="width:${(act.step/N*100).toFixed(0)}%"></i></div><p class="ln">${act.note}</p>`;
    if(act.wrong)x+='<p class="warn">Esa no es la jugada de la lección. Prueba otra vez o pulsa «Ver flecha».</p>';
    if(done){x+=`<p class="ln done">${L.end}</p><div class="lact">`;
      if(act.back){const tp=topicOf(act.back[0],act.back[1]),nx=tp.les?tp.les.find(t=>!doneLines[t]):null;if(tp.tipo==='ej')x+=btn('totopic','Volver a los ejercicios',1);else if(nx)x+=btn('nextline','Siguiente: '+nx,1);else x+=btn('ruta','Volver a la ruta',1)}
      x+=btn('again','Repetir')+(over?'':btn('free','Seguir contra la máquina'))+'</div>'}
    else if(ex)x+=`<p class="ask">Ahora juega: <b>${san(ex,legal())}</b></p><div class="lact">${btn('arrow','Ver flecha',1)}${btn('again','Reiniciar')}</div>`;
    else x+='<p class="ask">El rival está pensando su jugada…</p>';
    if(act.back){const tp=topicOf(act.back[0],act.back[1]);const others=(tp.les||tp.lecciones||[]);if(others.length>1)x+=`<div class="llist sm">${others.map(t=>`<button class="lbtn${LES[act.li].t===t?' on':''}" data-line="${lineIdx(t)}"><span>${t}</span><small>${doneLines[t]?'Hecha':(LES[lineIdx(t)].side==='w'?'Con blancas':'Con negras')}</small></button>`).join('')}</div>`}}
  else if(act.type==='rep')x=repPanel();
  else if(act.type==='ej'&&act.kind==='rush')x=rushPanel();
  else if(act.type==='ej'&&act.kind==='maz')x=mazPanel();
  else if(act.type==='ej'&&act.kind==='est')x=estPanel();
  else if(act.type==='ej'&&act.kind==='trp')x=trpPanel();
  else if(act.type==='ej'){
    const e=act.list[act.i],N=mateOf(e),side=pc==='w'?'Juegan las blancas':'Juegan las negras';
    const q=e.q||(N?`${side}: mate en ${N}.`:`${side}. Encuentra la mejor jugada.`);
    if(act.kind==='repaso')x=`${back}<p class="lg">Repaso de tus errores · ${act.i+1} de ${act.list.length}</p><h2>¿Qué había que jugar?</h2>${dots()}`;
    if(act.kind==='tema'){const tp=act.tp;
      x=`${back}<p class="lg">Región ${act.level} · ejercicio ${act.i+1} de ${act.list.length}</p><h2>${tp.t}</h2>${act.i===0&&act.st!=='ok'?`<p class="ln">${tp.intro}</p>`:''}${dots()}`}
    else if(act.kind==='examen')x=`${back}<p class="lg">Examen de la región ${act.level} · problema ${act.i+1} de ${act.list.length}</p><h2>Demuestra lo que sabes</h2><p class="ln">Necesitas ${act.min} aciertos a la primera. Sin pistas.</p>${dots()}`;
    else if(act.kind!=='repaso')x=`<p class="lg">${act.daily?'Desafío del día':'Desafío'}${act.st==='ok'||act.shown||act.rated?` · dificultad ${e.r}`:''}</p>`;
    if(act.st==='intro')x+=`<p class="ask">Mira la última jugada del rival…</p>`;
    else if(act.st==='ask'){x+=`<p class="ask">${q}</p>`;if(act.msg)x+=`<p class="warn">${act.msg}${act.kind==='reto'&&act.delta!=null?` (${act.delta} puntos)`:''}</p>`;x+=petEx(e,false);
      x+='<div class="lact">';
      if(act.kind!=='examen')x+=(act.hinted?'':btn('hint',act.kind==='reto'?'Pista':'Ver flecha'))+btn('show','Ver solución');   // una pista por problema
      x+='</div>'}
    else if(act.st==='play')x+='<p class="ask">Así se resolvía…</p>';
    else if(act.st==='bad'){x+=`<p class="warn">${act.msg} La buena era la de la flecha.</p>${petEx(e,false)}<div class="lact">${act.i<act.list.length-1?btn('next','Siguiente problema',1):btn('finish','Ver resultado',1)}</div>`}
    else if(act.st==='ok'){
      const ok=act.tries===0&&!act.shown;
      const PE=act.kind==='examen'?'':petEx(e,ok);
      if(act.kind==='reto'){x+=`<p class="okm">${ok?(act.hinted?'¡Resuelto con pista!':'¡Correcto!'):act.shown?'Esta era la solución.':'¡Resuelto! Aunque no a la primera.'}${act.delta!=null?` <b class="${act.delta>=0?'up':'down'}">${act.delta>=0?'+':''}${act.delta}</b>`:''}</p>${PE}${act.altOk?`<p class="sub">Tu jugada también ${mateOf(e)?'lleva al mate':'gana'}. La del problema era <b>${act.altOk}</b>.</p>`:''}${!ok&&!act.shown&&act.delta<0?'<p class="sub">Tu Elo de problemas solo cuenta el primer intento, como en Lichess o Chess.com: mide lo que ves a la primera, que es lo que importa en una partida.</p>':''}<p class="sub">Temas: ${e.th.map(t=>THN[t]||t).join(', ')}</p>${hoyLine()}<div class="lact">${btn('nextreto','Siguiente desafío',1)}${legal().length?btn('fromhere','Seguir jugando desde aquí'):''}${btn('ejana','Analizar')}</div>`}
      else if(act.kind==='repaso'){x+=`<p class="okm">${ok?'¡Eso es!':'¡Resuelto!'}</p>${PE}<p class="ln">${e.exp} ${e.srMsg||''}</p>${hoyLine()}<div class="lact">${act.i<act.list.length-1?btn('next','Siguiente',1):btn('coach','Volver al entrenador',1)}${legal().length?btn('fromhere','Seguir jugando desde aquí'):''}</div>`}
      else if(act.kind==='tema'){x+=`<p class="okm">${ok?'¡Correcto!':'¡Resuelto!'}</p>${PE}${e.exp?`<p class="ln">${e.exp}</p>`:''}${hoyLine()}<div class="lact">`;
        const pend=act.list.findIndex((_,j)=>!act.res[j]);
        if(act.i<act.list.length-1)x+=btn('next','Siguiente ejercicio',1);else if(pend>=0)x+=btn('goto'+pend,'Ejercicio pendiente',1);else x+=btn('ruta','Volver a la ruta',1);
        x+=btn('retry','Repetir')+(legal().length?btn('fromhere','Seguir jugando desde aquí'):'')+'</div>';
        if(act.list.every((_,j)=>act.res[j]))x+=`<p class="ln done">${act.tp.end}</p>`}
      else{x+=`<p class="okm">${ok?'¡Correcto!':'Resuelto, pero no a la primera.'}</p><div class="lact">${act.i<act.list.length-1?btn('next','Siguiente problema',1):btn('finish','Ver resultado',1)}</div>`}}
    if(act.kind==='tema'){const tp=act.tp;const ls=tp.lecciones||[];const extra=ls.map(t=>`<button class="lbtn" data-line="${lineIdx(t)}" data-back="1"><span>Lección guiada: ${t}</span><small>${doneLines[t]?'Hecha':'Ver'}</small></button>`).join('');
      const more=tp.tema?`<button class="lbtn" data-a="morereto" data-th="${tp.tema}"><span>Más práctica en Desafíos</span><small>${THN[tp.tema]||''}</small></button>`:'';
      if(extra||more)x+=`<div class="llist sm">${extra}${more}</div>`}
    if(act.kind==='examen'&&act.st==='done'){}
  }
  else if(act.type==='fin')x=finPanel();
  else if(act.type==='gm')x=gmPanel();
  else if(act.type==='ana')x=anaPanel();
  else if(act.type==='coord')x=coordPanel();
  else if(act.type==='vis')x=visPanel();
  else if(act.type==='vb')x=vbPanel();
  else if(act.type==='amz')x=amzPanel();
  else if(act.type==='sim')x=simPanel();
  else if(act.type==='exp')x=expPanel();
  else if(act.type==='hist')x=histPanel();
  else if(act.type==='cmb')x=cmbPanel();
  else if(act.type==='val')x=valPanel();
  else if(act.type==='estr')x=estrPanel();
  else if(act.type==='prac'){const tp=act.tp;
    x=`${back}<p class="lg">Región ${act.level} · práctica contra la máquina</p><h2>${tp.t}</h2><p class="ln">${tp.intro}</p><p class="sub">Jugada ${act.n} de ${tp.max}${(tp.goal||'mate')==='tablas'?'':' como máximo'}. La máquina juega lo mejor posible.</p>`;
    if(act.st==='ok')x+=`<p class="okm">${(tp.goal||'mate')==='corona'?`¡Has coronado en ${pl2(act.n,'jugada','jugadas')}!`:(tp.goal||'mate')==='tablas'?'¡Tablas! Has aguantado.':`¡Jaque mate en ${pl2(act.n,'jugada','jugadas')}!`}</p><p class="ln">${tp.end}</p><div class="lact">${btn('ruta','Volver a la ruta',1)}${btn('retry','Repetir')}</div>`;
    else if(act.st==='bad')x+=`<p class="warn">${act.msg}</p><div class="lact">${btn('retry','Intentarlo otra vez',1)}</div>`;
    else x+=`<div class="lact">${btn('retry','Reiniciar')}</div>`;
    const fo=FIN.find(f=>f.id===FIN_OF[act.topic]);if(fo)x+=`<div class="llist sm"><button class="lbtn" data-fin="${fo.id}"><span>Más práctica en la Escuela de finales</span><small>${finStars((finP[fo.id]||{}).s||0)}</small></button></div>`}
  if(act.type==='ej'&&act.kind==='examen'&&act.st==='result'){
    const ok=act.res.filter(r=>r===true).length,pass=ok>=act.min,e=prog.ex[act.level]||{};
    x=`${back}<p class="lg">Examen de la región ${act.level}</p><h2>${pass?'¡Aprobado!':'Casi…'}</h2>${dots()}<p class="ln">Has acertado ${ok} de ${act.list.length} a la primera${pass?'.':`; necesitabas ${act.min}. Repasa los temas del nivel y vuelve a intentarlo.`}</p>`+
      (pass&&!e.g?`<p class="ln">Te falta la segunda parte: ganar una partida a la máquina de ${LEVELS.find(l=>l.n===act.level).examen.elo} Elo.</p>`:'')+
      `<div class="lact">${pass&&!e.g?btn('examgame','Jugar la partida del examen',1):''}${pass?'':btn('examagain','Repetir el examen',1)}${btn('ruta','Volver a la ruta')}</div>`}
  P.innerHTML=x;{const ei=$('expUser');if(ei)ei.value=expUI.user}}
function levelStats(lv){
  const avail=lv.temas.filter(t=>!t.prox),done=avail.filter(t=>prog.t[t.id]).length,e=prog.ex[lv.n]||{};
  const examOk=lv.examen?(e.p&&e.g):false;return{avail:avail.length,done,e,examOk,complete:lv.examen?examOk:false}}
function recLevel(){for(const lv of LEVELS){const s=levelStats(lv);if(!s.complete)return lv.n}return LEVELS[LEVELS.length-1].n}
function renderMap(){
  const M=$('rmap');if(tab!=='ruta'||act){M.hidden=true;return}M.hidden=false;
  let x0=`<div class="seg" id="segRuta"><button data-a="rv" data-v="niv" class="${rutaV==='niv'?'on':''}">Regiones</button><button data-a="rv" data-v="fin" class="${rutaV==='fin'?'on':''}">Finales</button><button data-a="rv" data-v="estr" class="${rutaV==='estr'?'on':''}">Estructuras</button></div>`;
  if(rutaV==='fin'){M.innerHTML=x0+finMap();return}
  if(rutaV==='estr'){M.innerHTML=x0+estrMap();return}
  const rec=recLevel(),Rg=REG[rec-1],fly=petOk()&&Rg;let x=x0+ppCard()+regMap(rec)+(fly?`<p class="lead petline"><span class="pm" aria-hidden="true">${casDragon(26,false,true,petLook())}</span><span>De viaje con ${petComp()?petName():escH(cas.pet.n||'tu dragón')} por ${Rg.a==='el'?'el':'la'} <b>${Rg.nm}</b>. Termina sus temas, aprueba su examen y vence a su jefe para conquistarla: cada jefe guarda un tesoro para tu castillo.</span></p>`:`<p class="lead">Recorre las regiones en orden: cada una prepara la siguiente. Termina sus temas, aprueba su examen y vence a su jefe para conquistarla. Si ya tienes experiencia, puedes ir directamente al examen.</p>`);
  for(const lv of LEVELS){const s=levelStats(lv),pct=s.avail?Math.round(100*(s.done+(s.e.p?1:0)+(s.e.g?1:0))/(s.avail+(lv.examen?2:0))):0;
    const J=REG[lv.n-1],jw=J&&rpg&&rpg.jefes[lv.n];
    const open=rutaAll||lv.n===rec||rutaOpen.has(lv.n),tg=lv.n===rec?'':`<button class="regtg" data-a="regop" data-v="${lv.n}" aria-expanded="${open}" aria-controls="regb-${lv.n}">${open?'Ocultar':'Ver temas'}</button>`;
    x+=`<article class="lvl${lv.n===rec?' cur':''}${s.complete?' done':''}${open?'':' shut'}" id="reg-${lv.n}" tabindex="-1"><header><span class="num">${jw?'⚑':s.complete?'✓':lv.n}</span><div><h2>${J?J.nm:lv.t}</h2><p>${J?`Región ${lv.n} · ${lv.t} · `:''}${lv.rango} Elo</p></div>${jw?'<span class="badge won">Conquistada</span>':lv.n===rec?'<span class="badge">Estás aquí</span>':''}</header>
      ${s.avail?`<div class="prog"><i style="width:${pct}%"></i></div>`:''}${open?'':`<div class="regsum"><span>${s.done} de ${s.avail} temas${lv.examen?` · examen ${s.e.p&&s.e.g?'aprobado':s.e.p||s.e.g?'a medias':'pendiente'}`:''}</span>${tg}</div></article>`}`;
    if(!open)continue;
    x+=`<div id="regb-${lv.n}"><p class="lintro">${lv.intro}</p><div class="topics">`;
    lv.temas.forEach((t,j)=>{const d=prog.t[t.id];const kind=t.prox?'Próximamente':t.tipo==='ej'?(t.ej.length===1?'1 ejercicio':`${t.ej.length} ejercicios`)+(t.lecciones?' + lección':''):t.tipo==='practica'?'Práctica contra la máquina':(t.les.length===1?'1 lección guiada':`${t.les.length} lecciones guiadas`);
      x+=`<button class="topic${d?' hecho':''}${t.prox?' prox':''}" ${t.prox?'disabled':''} data-lv="${lv.n}" data-tp="${t.id}"><span class="tick">${d?'✓':j+1}</span><span class="tt">${t.t}<small>${kind}</small></span></button>`});
    x+='</div>';
    if(lv.examen){const g=lv.examen.elo;
      x+=`<div class="exam"><p><b>Examen de la región</b></p><div class="ex2"><button class="topic${s.e.p?' hecho':''}" data-exam="${lv.n}"><span class="tick">${s.e.p?'✓':'1'}</span><span class="tt">Problemas<small>${lv.examen.min} de ${lv.examen.de} a la primera</small></span></button>
        <button class="topic${s.e.g?' hecho':''}" data-examg="${lv.n}"><span class="tick">${s.e.g?'✓':'2'}</span><span class="tt">Partida<small>Gana a la máquina de ${g} Elo</small></span></button></div></div>`+jefeBox(lv,s)}
    else x+=`<p class="sub">Examen: próximamente.</p>`;
    x+=`${tg?`<div class="regsum end">${tg}</div>`:''}</div></article>`}
  M.innerHTML=x}
// Ruta: la región en la que estás, abierta; las demás, cerradas con su resumen (se abren al tocarlas o en el mapa)
const rutaOpen=new Set(),rutaAll=/[?&]test\b/.test(location.search);
// Desafíos: los entrenamientos agrupados por tipo, con una línea de qué es cada uno y tu marca a la derecha
function retoGroups(){
  const it=(a,t,d,r,cls)=>`<button class="rli${cls?' '+cls:''}" data-a="${a}"><span class="tt">${t}<small>${d}</small></span>${r?`<span class="rr">${r}</span>`:''}</button>`;
  const vbB=Math.max(0,...VB_M.map(([k])=>vbRec[k]&&vbRec[k].n?vbRec[k].best:0)),hN=Object.values(histB).filter(r=>r!=='l').length,griN=(()=>{const D=griData();return GRI.filter(c=>D[c.id].lv).length})();
  const G=[
    ['Táctica','Encuentra la jugada que gana',[
      it('rush','Contrarreloj','Todos los desafíos que puedas en 3 minutos',rushRec.best?`récord ${rushRec.best}`:''),
      it('maz','Mazmorra','Una torre de 10 pisos de desafíos',mazRec.wins?pl2(mazRec.wins,'conquista','conquistas'):mazRec.best?`récord: piso ${mazRec.best}`:''),
      it('gri','Grimorio de tácticas','Una carta por táctica, que sube de nivel',`${griN} de ${GRI.length} cartas`),
      it('trpl','Trampas de apertura','Tiéndelas y aprende a no caer',`${TRP.filter(t=>(trpP[t.id]||{}).p&&(trpP[t.id]||{}).n).length} de ${TRP.length}`),
      it('estl','Estudios clásicos','Finales con una idea sorprendente',`${Object.keys(estP).filter(k=>EST.some(s=>s.id===k)).length} de ${EST.length}`)]],
    ['Visión','Ver lo que pasa antes de calcular',[
      it('amz','Caza de amenazas','Tras su jugada, ¿qué amenaza el rival?',amzRec.n?`récord ${amzRec.best} de 10`:''),
      it('vb','Visión del tablero','Jaques, capturas y piezas en peligro',vbB?`récord ${vbB} %`:''),
      it('vis','A ciegas','Imagina las jugadas sin verlas en el tablero',''),
      it('coord','Coordenadas','Encuentra casillas en 30 segundos',coBest()?`récord ${coBest()}`:'')]],
    ['Criterio','Pensar como un maestro',[
      it('gmlist','Adivina la jugada','Juega en el lugar de un maestro',''),
      it('cmb','¿Cuál es mejor?','Elige entre dos jugadas en 60 segundos',cmbRec.best?`récord ${cmbRec.best}`:''),
      it('val','Adivina la valoración','¿Quién está mejor, y por cuánto?',valRec.best?`récord ${valRec.best} de 20`:''),
      it('hist','Reescribe la historia','Corrige el error que decidió una partida famosa',hN?`${hN} de ${GM.filter(g=>g.hp!=null).length}`:'')]]];
  return G.map(([h,d,L])=>`<div class="rgrp"><p class="lab">${h}</p><p class="rgd">${d}</p>${L.join('')}</div>`).join('')}
function renderSide(){
  const anaOn=!!(act&&act.type==='ana'),simOn=!!(act&&act.type==='sim');$('cardPlay').hidden=tab!=='play'||anaOn||simOn;$('cardMoves').hidden=tab!=='play'||anaOn;$('cardReto').hidden=tab!=='reto';$('cardRuta').hidden=tab!=='ruta';$('cardCoach').hidden=tab!=='coach';
  if(tab==='reto'){
    const pr=pst.n<10;
    let x=`<h2>Tu Elo de problemas</h2><div class="elo"><b>${pst.r}</b><span>${pr?'provisional':'tras '+pst.n+' desafíos'}</span></div>
      <div class="stats"><div><b>${pst.st}</b><span>racha</span></div><div><b>${pst.best}</b><span>mejor racha</span></div><div><b>${pst.ok}/${pst.n}</b><span>resueltos</span></div></div>
      <p class="lab" style="margin-top:4px">Desafíos del tablero: elige un tema</p><div class="chips">`;
    for(const[k,t]of FILT){const n=PUZ.filter(p=>matchTh(p,k)).length;if(!n)continue;x+=`<button class="chip${retoTh===k?' on':''}" data-th="${k}">${t} <small>${n}</small></button>`}
    x+='</div>';
    const PH=(pst.hist||[]).filter(h=>h&&typeof h.d==='number').slice(0,12);
    if(PH.length)x+=`<p class="lab" style="margin-top:16px">Últimos desafíos</p><div class="hist">${PH.map(h=>`<span class="${h.w?'y':'n'}" title="${h.r}">${h.d>=0?'+':''}${h.d}</span>`).join('')}</div>`;
    x+=`<button class="btn${pst.day===today()?'':' pri'} wide" style="margin-top:16px" data-a="daily">${pst.day===today()?'Desafío del día: hecho ✓':'Desafío del día'}</button>
      <p class="lab" style="margin-top:20px">Más entrenamientos</p>${retoGroups()}`;
    $('cardReto').innerHTML=trpUI&&!act?trpList():estUI&&!act?estList():x}
  if(tab==='ruta'&&(rutaV==='fin'||act&&act.type==='fin'))$('cardRuta').innerHTML=finSide();
  else if(tab==='ruta'&&(rutaV==='estr'&&!act||act&&act.type==='estr'))$('cardRuta').innerHTML=estrSide();
  else if(tab==='ruta'){
    const rec=recLevel(),lv=LEVELS.find(l=>l.n===rec),s=levelStats(lv);
    const next=lv.temas.find(t=>!t.prox&&!prog.t[t.id]);
    let x=`<h2>Tu progreso</h2>`;
    for(const l of LEVELS){const st=levelStats(l),J=REG[l.n-1],w=J&&rpg&&rpg.jefes[l.n];x+=`<div class="prow2"><span>${J?J.c:'Región '+l.n} · ${l.t}</span><b>${w?'⚑ Conquistada':st.complete?'Falta el jefe':st.avail?st.done+'/'+st.avail:'—'}</b></div>`}
    if(next)x+=`<button class="btn pri wide" style="margin-top:14px" data-lv="${rec}" data-tp="${next.id}">Continuar: ${next.t}</button>`;
    else if(lv.examen&&!s.complete)x+=`<button class="btn pri wide" style="margin-top:14px" ${s.e.p?`data-examg="${rec}"`:`data-exam="${rec}"`}>Hacer el examen de la región ${rec}</button>`;
    {const pj=LEVELS.find(l=>REG[l.n-1]&&levelStats(l).examOk&&!(rpg&&rpg.jefes[l.n]));if(pj){const J=REG[pj.n-1],R=RIVM[J.jefe];x+=`<button class="btn wide" style="margin-top:10px" data-a="jefe" data-v="${pj.n}">Desafiar a ${R.n}, ${RIV_F[R.id]?'jefa':'jefe'} ${regDe(J)}</button>`}}
    x+=`<p class="note" style="margin-top:12px">Tu progreso se guarda en este navegador.</p>`;
    $('cardRuta').innerHTML=x}}
// en pantallas anchas, el tablero de análisis pone su panel en la columna de la derecha
const panelHome={p:null,n:null},wideMQ=matchMedia('(min-width:900px)');
function placePanel(){const P=$('panel'),side=document.querySelector('.side');if(!P||!side)return;if(!panelHome.p){panelHome.p=P.parentNode;panelHome.n=P.nextSibling}
  const toSide=!!(act&&act.type==='ana')&&wideMQ.matches;
  if(toSide&&P.parentNode!==side)side.prepend(P);else if(!toSide&&P.parentNode!==panelHome.p)panelHome.p.insertBefore(P,panelHome.n)}
try{wideMQ.addEventListener('change',()=>render())}catch(e){}
function render(){trpGuide();
  if(!drag)clearGhosts();
  document.body.classList.toggle('coachw',tab==='coach'&&!act);
  placePanel();renderBoard();renderCaps();
  // final de partida: el resumen, entero, en su tarjeta bajo el tablero; los botones de jugar sobran mientras se ve la ventana del final
  {const es=tab==='play'&&over&&!act?endShow():'',full=es==='full',el=$('endCard'),h=full||es==='min'?resumH():'';el.hidden=!h;if(h!==el.dataset.h){el.innerHTML=h;el.dataset.h=h}$('actPlay').classList.toggle('endoff',full)}renderPanel();renderMap();renderSide();
  metaCheck();hoyCheck();logCheck();rpgSync();griSync();persistAsk();bkNagR();hoyPill();lvPill();hoySheet();rpgSheet();casaSheet();aboutSheet();rpgModalTick();renderCoach();renderSes();saveCur();
  {const el=$('instBox');if(el){const h=tab==='play'&&!act?instCard():'';el.hidden=!h;if(h!==el.dataset.h){el.innerHTML=h;el.dataset.h=h}}}
  document.body.classList.toggle('rev',!!(act&&act.type==='review'));
  $('boardWrap').hidden=(tab==='ruta'||tab==='coach')&&!act;
  const play=!act&&tab==='play';
  $('evalrow').hidden=!play;$('actPlay').hidden=!play;
  {const P=$('actPlay2'),rs=play&&rsOk()&&moves.length>(game.base||0),ud=play&&!!game;P.hidden=!(rs||ud);
    P.querySelector('[data-a=resign]').hidden=!rs;const dr=P.querySelector('[data-a=draw]');dr.hidden=!rs;dr.disabled=busy||T!==pc;
    const u=P.querySelector('[data-a=udraw]');u.classList.toggle('on',uDr.on);u.setAttribute('aria-pressed',uDr.on);u.textContent=uDr.on?'✎ Dibujar: sí':'✎ Dibujar';
    const uc=P.querySelector('[data-a=udclr]');uc.hidden=!uDr.sh.length}
  wakeSync();petSync();
  let st;const chk=inCheck(T);
  if(act&&act.type==='pp'){const S=PP[act.i].S[act.s];st=`Primeros pasos · <b>${PP[act.i].t}</b>`+(act.st==='done'?' · ¡bien!':'')}
  else if(act&&act.type==='rep')st=`Tu repertorio · <b>${act.x.L.n}</b>`+(act.st==='ask'?' · te toca':act.st==='ok'?' · ¡línea terminada!':'');
  else if(act&&act.type==='line'){const L=LES[act.li];st=act.step>=L.mv.length?'<b>¡Lección completada!</b>':busy?'Mueve el rival…':`Lección: <b>${L.t}</b>`}
  else if(act&&act.type==='ej'&&!act.list[act.i])st='<b>Mazmorra</b> · elige puerta';
  else if(act&&act.type==='ej'){const e=act.list[act.i],N=mateOf(e),side=pc==='w'?'Juegan las blancas':'Juegan las negras';
    const pre=act.kind==='trp'?`Trampa · ${act.trp.n}`:act.kind==='maz'?`Mazmorra · ${act.maz.f>=MAZ_F?'el guardián':'piso '+act.maz.f}`:act.kind==='est'?`Estudio clásico · ${act.est.aut}`:act.kind==='rush'?`Contrarreloj · ${act.rush.score} resueltos`:act.kind==='reto'?`Tu Elo de problemas: ${pst.r}`:act.kind==='examen'?`Examen de la región ${act.level}`:act.kind==='repaso'?'Repaso de tus errores':`Región ${act.level}`;
    st=act.st==='ask'?`${pre} · <b>${e.q||(N?side+': mate en '+N+'.':side+'.')}</b>`:act.st==='intro'?`${pre} · mira la jugada del rival…`:act.st==='ok'?`${pre} · <b>¡Bien!</b>`:pre}
  else if(act&&act.type==='cmb')st=act.st==='run'?`¿Cuál es mejor? · <b>${pl2(act.pts,'acierto','aciertos')}</b> · quedan <b id="cmbT2">${Math.max(0,Math.ceil(cmbLeft()/1000))}</b> s`:'¿Cuál es mejor?';
  else if(act&&act.type==='hist')st='Reescribe la historia';
  else if(act&&act.type==='estr')st=`Estructuras de peones · <b>${(ESTR.find(x=>x.id===act.id)||{}).t||''}</b>`;
  else if(act&&act.type==='val')st=act.st==='intro'?'Adivina la valoración':act.st==='done'?`Adivina la valoración · <b>${act.pts} de 20</b>`:`Adivina la valoración · ${act.st==='ask'?`mueven las <b>${colN(T)}</b>`:'<b>la respuesta</b>'}`;
  else if(act&&act.type==='exp')st='Explorador de tus aperturas';
  else if(act&&act.type==='sim')st=act.st==='intro'?'Simultáneas':act.st==='done'?'Simultánea terminada':(()=>{const b=act.boards[act.cur];return `Simultánea · tablero ${act.cur+1} · ${b.st==='you'?'<b>te toca</b>':b.st==='over'?escH(b.why):RIVM[b.rid].n+' piensa…'}`})();
  else if(act&&act.type==='amz')st=amzSt();
  else if(act&&act.type==='vb')st=act.st==='intro'?'Visión del tablero':act.st==='done'?`Visión del tablero · <b>${act.pct} %</b>`:act.shown?`Visión del tablero · <b>${act.r&&!act.r.miss&&!act.r.bad?'¡todas!':'mira la solución'}</b>`:`Visión del tablero · <b>${VB_M.find(m=>m[0]===act.mode)[1]}</b>`;
  else if(act&&act.type==='vis')st=act.st==='intro'?'A ciegas: entrena la visualización':act.st==='done'?`A ciegas · <b>${act.ok} de ${act.list.length}</b>`:act.st==='ask'?`Imagina las jugadas · juegan las <b>${colN(pc)}</b>`:(act.pick===act.ans?'<b>¡Correcto!</b>':'<b>Casi.</b> Mira la posición real.');
  else if(act&&act.type==='coord')st=act.st==='run'?(act.mode==='find'?`Coordenadas · toca <b>${sqn(act.target)}</b>`:'Coordenadas · <b>¿qué casilla es?</b>'):act.st==='done'?`Coordenadas · <b>${pl2(act.score,'acierto','aciertos')}</b>`:'Entrena las coordenadas';
  else if(act&&act.type==='ana')st='<b>Tablero de análisis</b> · '+(over?over.indexOf('mate')>=0?`Jaque mate: ganan las ${colN(T==='w'?'b':'w')}.`:over:`Juegan las ${colN(T)}.`);
  else if(act&&act.type==='gm')st=act.st==='pick'?'Elige una partida famosa.':act.st==='done'?'<b>Partida terminada.</b>':act.st==='eval'?'Stockfish valora tu jugada…':(act.fb&&act.st!=='eval'?`<b>${act.fb.same?'¡Igual que '+act.M+'!':act.M+' jugó '+act.fb.sanM}</b> +${act.fb.p} · `:'')+(act.st==='ask'?`¿Qué jugó ${act.fb?'ahora':'<b>'+act.M+'</b>'}?`:act.st==='eval'?'Stockfish valora tu jugada…':'responde el rival…');
  else if(act&&act.type==='fin')st=busy?'La máquina defiende…':act.st==='warn'?'<b>Cuidado:</b> esa jugada lo estropea.':act.st==='ok'?'<b>¡Conseguido!</b> '+finStars(act.stars):act.st==='bad'?'<b>Esta vez no ha salido.</b> Prueba otra vez.':({corona:'Te toca: corona el peón.',tablas:'Te toca: aguanta las tablas.'}[act.F.goal]||'Te toca: da mate.');
  else if(act&&act.type==='prac')st=busy?'La máquina defiende…':act.st==='ok'?'<b>¡Conseguido!</b>':act.st==='bad'?'<b>Esta vez no ha salido.</b> Prueba otra vez.':({corona:'Te toca: corona el peón.',tablas:'Te toca: aguanta las tablas.'}[act.tp.goal]||'Te toca: da mate.');
  else if(act&&act.type==='review')st=act.g.an&&act.g.an.done?'Análisis de la partida':'Analizando la partida…';
  else if(tab==='ruta')st='Tu ruta para mejorar el Elo, paso a paso.';
  else if(tab==='coach')st='Tu entrenador: análisis, puntos débiles y plan.';
  else if(tab==='reto')st='Desafíos';
  else if(over)st=`<b>${rivOver(over)}</b>`+(!act&&endV.g===game&&endV.min?' <button class="linkb" data-a="endmax">Ver el resultado</button>':'');
  else if(busy&&sfWait)st='Cargando Stockfish…';
  else if(isDuo())st=(game.casa&&casa&&casa.id===game.casa.id?`<b>Torneo en casa</b> · ${casa.P[game.casa.w]} (blancas) contra ${casa.P[game.casa.b]} (negras) · `:'<b>Con un amigo</b> · ')+(game.var?`${VARS[game.var].n} · `+(VR===3?`jaques: blancas ${CK[0]}, negras ${CK[1]} · `:''):'')+(()=>{const o=!game.start&&moves.length&&moves.length<=40?openingOf(moves.map(uci)):null;return o?`<span class="opn">${o}</span> · `:''})()+(chk?'<b>¡Jaque!</b> ':'')+`Mueven las ${colN(T)}.`;
  else if(antWait&&!act)st='<b>Anticipa</b> · ¿Qué jugará tu rival?';
  else if(busy)st=(game&&game.from&&!act?`<b>Práctica</b> · `:'')+(T===pc?'Buscando la mejor jugada…':rivName()+' está pensando…');
  else st=(gameExam?`<b>Examen de la región ${gameExam}:</b> gana a la máquina de ${PROF[examProf].elo} Elo. `:game&&game.jefe&&REG[game.jefe-1]?`<b>Jefe ${regDe(REG[game.jefe-1])}</b> · gana sin deshacer ni pistas · `:game&&game.casa&&casa&&casa.id===game.casa.id?`<b>${casa.P[game.casa.w]}</b> (blancas) contra <b>${casa.P[game.casa.b]}</b> (negras) · `:game&&game.sop?'<b>Segunda oportunidad</b> · ':liveOn()?'<b>Catador</b> · ':'')+(varOf()?`<b>${VARS[varOf()].n}</b> · `+(VR===3?`jaques: ${CK[pc==='w'?0:1]} tuyos y ${CK[pc==='w'?1:0]} de la máquina · `:''):'')+(game&&game.hist?'<b>Reescribe la historia</b> · ':game&&game.from?`<b>Práctica</b> desde ${game.from.label} · `:'')+(()=>{const o=game&&!game.start&&!fogOn()&&moves.length&&moves.length<=40?openingOf(moves.map(uci)):null;return o?`<span class="opn">${o}</span> · `:''})()+(T===pc?(chk?'<b>¡Estás en jaque!</b> Te toca mover.':'Te toca mover.'):'Turno de la máquina.');
  $('status').innerHTML=st;
  const adv=pc==='w'?evalW:-evalW,mate=Math.abs(adv)>MATE-1000;
  const pct=mate?(adv>0?100:0):50+50*Math.tanh(adv/600);
  $('efill').style.width=pct.toFixed(1)+'%';$('ebar').classList.toggle('inv',pc==='b');
  $('etxt').textContent=over&&over.indexOf('Tablas')===0?'0,0':(mate?(adv>0?'Ganas':'Pierdes'):fmtEval(adv));
  const LV={brillante:['brillante','!!'],mejor:['la mejor','!'],'':['buena','✓'],impre:['imprecisión','?!'],error:['error','?'],grave:['error grave','??'],dec:['la partida ya está decidida: no puntúa',''],forz:['forzada: no había otra','']};
  const lb=$('live');
  if(play&&liveOn()&&game&&game.q){const q=game.q,a=avg(q.acc);lb.hidden=false;lb.className='live'+(liveMsg&&!liveMsg.wait?' lv-'+(liveMsg.c||'ok'):'');
    let x=`<div class="qtop"><span class="qname">Catador</span><div class="qmeter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${a??0}" aria-label="Precisión"><i style="width:${a??0}%"></i></div><b class="qpct">${a!=null?a+'%':'—'}</b></div>
      <div class="qstats"><span><b>${q.pts}</b> puntos</span><span><b>${q.st}</b> racha</span><span><b>${q.n.mejor+q.n.brillante}</b> <i class="sym sym-mejor">!</i></span>${q.n.brillante?`<span><b>${q.n.brillante}</b> <i class="sym sym-brillante">!!</i></span>`:''}</div>`;
    if(over&&game.qdone)x+=`<p class="qfb">Fin de la partida: precisión <b>${q.final??'—'}%</b>, <b>${q.pts}</b> puntos y una racha máxima de <b>${q.best}</b>.${q.rec?' <b class="up">¡Nuevo récord!</b>':''} Tu récord: ${qrec.acc}% y ${qrec.pts} puntos.</p>`;
    else if(!liveMsg)x+=`<p class="qfb">Haz tu jugada: el Catador la prueba al instante. <i class="sym sym-brillante">!!</i> +5 · <i class="sym sym-mejor">!</i> +3 · <i class="sym sym-">✓</i> +2 · <i class="sym sym-impre">?!</i> +1 · <i class="sym sym-error">?</i> <i class="sym sym-grave">??</i> 0</p>`;
    else if(liveMsg.wait)x+='<p class="qfb">Valorando tu jugada…</p>';
    else x+=`<p class="qfb">${LV[liveMsg.c][1]?`<i class="sym sym-${liveMsg.c}">${LV[liveMsg.c][1]}</i> `:''}<b>${liveMsg.san}</b> <span class="sub">${LV[liveMsg.c][0]}</span>${q.last&&liveMsg.c!=='dec'&&liveMsg.c!=='forz'?` <span class="qplus">+${q.last}</span>`:''}${liveMsg.best?` · lo mejor era <b>${liveMsg.best}</b>`:''}</p>${(liveMsg.c==='error'||liveMsg.c==='grave')&&!over?'<button class="btn" data-a="liveundo">Deshacer y probar otra</button>':''}`;
    lb.innerHTML=x}
  else if(play&&antOn()){lb.hidden=false;lb.className='live ant';lb.innerHTML=antBox()}
  else lb.hidden=true;
  const hb=$('hint');
  if(hint&&play&&hint.san){hb.hidden=false;hb.innerHTML=`<div><p class="big">Mejor jugada: <b>${hint.san}</b></p><p class="sub">${Math.abs(hint.s)>MATE-1000?fmtEval(hint.s):'Evaluación '+fmtEval(hint.s)+' para ti'} · ${hint.sf?'Stockfish, ':''}profundidad ${hint.d}</p></div><button class="btn pri" data-act="play">Jugarla</button>`}
  else hb.hidden=true;
  const mk=m=>m.mark!=null&&m.mark!==''&&LV[m.mark]&&LV[m.mark][1]?`<i class="c-${m.mark}">${LV[m.mark][1]}</i>`:'';
  // al acabar la partida, cada jugada abre el análisis en esa posición
  const canRev=!act&&over&&game&&game.saved&&games[0]&&games[0].id===game.id,gb=game?game.base||0:0;
  const fogM=fogOn();
  const cell=i=>{const m=moves[i];if(!m)return'<span></span>';const cur=i===moves.length-1;if(fogM&&cOf(m.p)!==pc)return`<span${cur?' class="cur"':''} aria-label="Jugada oculta por la niebla">?</span>`;
    return canRev&&i>=gb?`<button class="mvb${cur?' cur':''}" data-a="mvrev" data-ply="${i-gb+1}">${m.san}${mk(m)}</button>`:`<span${cur?' class="cur"':''}>${m.san}${mk(m)}</span>`};
  const bo=moves.length&&cOf(moves[0].p)==='b'?1:0;
  let ml='';for(let i=-bo;i<moves.length;i+=2)ml+=`<li>${i<0?'<span>…</span>':cell(i)}${cell(i+1)}</li>`;
  $('mvNote').hidden=!canRev;
  $('moves').innerHTML=ml;$('empty').hidden=moves.length>0;const ol=$('moves');ol.scrollTop=ol.scrollHeight;
  $('bHint').disabled=!(play&&canMove())||!!gameExam||antWait||fogOn();$('bUndo').disabled=!moves.some(m=>cOf(m.p)===pc)||!!gameExam||!!clk;
  $('bHint').textContent=busy&&T===pc&&play?'Analizando…':'Mejor jugada';
  {const sb=$('simBar'),on=!!(act&&act.type==='sim'&&act.st!=='intro');sb.hidden=!on;if(on){const h=simBar();if(sb.dataset.h!==h){sb.innerHTML=h;sb.dataset.h=h}}}
  const showClk=!!clk&&play;$('clkOp').hidden=!showClk;$('clkMe').hidden=!showClk;
  if(showClk){for(const c of['w','b']){const el=$(c===boardBottom()?'clkMe':'clkOp'),r=clkRem(c);el.querySelector('b').textContent=fmtClk(r);el.classList.toggle('on',clk.run===c&&!over);el.classList.toggle('low',r<20000)}
    if(isDuo()){const bb=boardBottom();$('clkMe').querySelector('span').textContent=bb==='w'?'Blancas':'Negras';$('clkOp').querySelector('span').textContent=bb==='w'?'Negras':'Blancas'}
    else{$('clkOp').querySelector('span').textContent=(rivOf()?rivOf().n:'Máquina')+' · '+gameProf().elo;$('clkMe').querySelector('span').textContent='Tú'}}
  document.querySelectorAll('#segVs button').forEach(b=>b.classList.toggle('on',+b.dataset.vs===(duo?1:rivOn?2:0)));
  {const rv=rivOn&&!duo;$('vsRiv').hidden=!rv;$('eloBox').hidden=rv;if(rv){const h=rivCard();if($('vsRiv').dataset.h!==h){$('vsRiv').innerHTML=h;$('vsRiv').dataset.h=h;const ci=$('clUser');if(ci)ci.value=clUI.user}}
   $('eOpp').textContent=tab==='play'&&!act&&rivOf()?rivOf().n:'Máquina'}
  $('vsMach').hidden=duo;$('vsMach2').hidden=duo;$('vsNote').hidden=!duo;$('rotBtn').hidden=!duo;$('rotBtn').classList.toggle('on',duoRot);$('rotBtn').textContent='Girar el tablero en cada jugada: '+(duoRot?'sí':'no');
  {const fb=document.querySelector('.fenbox');if(fb)fb.hidden=duo||rivOn}$('helpNote').textContent=duo?'Toca una pieza y luego la casilla de destino, o arrástrala. Al acabar la partida, «PGN» la copia para analizarla en Lichess o Chess.com.':'Toca una pieza y luego la casilla de destino. «Mejor jugada» analiza la posición unos segundos y te dibuja la flecha; puedes jugarla con un toque.';$('engNote').hidden=duo;if(duo)$('autoNote').hidden=true;
  $('bHint').hidden=isDuo();if(isDuo())$('bUndo').disabled=!moves.length||!!clk;$('evalrow').hidden=$('evalrow').hidden||isDuo()||fogOn();
  document.querySelectorAll('#segTc button').forEach(b=>{b.classList.toggle('on',+b.dataset.tc===tcI);b.disabled=(live||ant)&&!duo});
  $('tcNote').textContent=duo?(TCS[tcI][0]?`Cada uno tiene ${TCS[tcI][0]/60} min${TCS[tcI][1]?` y suma ${TCS[tcI][1]} s por jugada`:''}. Si a uno se le acaba el tiempo, gana el otro.`:'Sin prisas.'):live||ant?'El reloj solo está en las partidas normales.':TCS[tcI][0]?`Cada uno tiene ${TCS[tcI][0]/60} min${TCS[tcI][1]?` y suma ${TCS[tcI][1]} s por jugada`:''}. Si se acaba tu tiempo, pierdes. No se puede deshacer.`:'Piensa todo lo que quieras.';
  $('autoNote').hidden=!(coach.auto&&coach.elo!=null)||rivOn;
  {const el=$('eloNote'),P=eloPreview(PROF[prof].elo);let t='';
    if(!duo){if(coach.elo==null)t=`Tu Elo: sin calcular. <button class="linkb" style="color:var(--acc2)" data-a="elogo">Elige tu Elo inicial</button> o juega 5 partidas.`;
      else if(P&&P.prov)t=`Tu Elo: <b>${coach.elo}</b> (provisional: ${P.prov===1?'falta 1 partida':'faltan '+P.prov+' partidas'}).`;
      else if(P)t=`Tu Elo: <b>${coach.elo}</b> · contra ${PROF[prof].elo}: si ganas <b class="up">+${P.w}</b>, tablas <b class="${P.d>=0?'up':'down'}">${P.d>=0?'+':''}${P.d}</b>, si pierdes <b class="down">−${P.l}</b>${live?'. Con el Catador no cuenta':''}.`}
    el.hidden=!t;if(el.dataset.t!==t){el.innerHTML=t;el.dataset.t=t}}
  {const p=[];if(vari&&!(rivOn&&!duo))p.push(VARS[vari]?VARS[vari].n:vari);if(!(rivOn&&!duo)&&(live||ant))p.push(live?'Catador':'Anticipa');if(!snd)p.push('sin sonido');$('moreSum').textContent=p.length?' · '+p.join(' · '):''}
  $('sndBtn').classList.toggle('on',snd);$('sndBtn').textContent='Sonido: '+(snd?'sí':'no');{const p=$('petBtn');p.hidden=!rpgOn;p.classList.toggle('on',petOn);p.textContent='Dragón junto al tablero: '+(petOn?'sí':'no')}{const c=$('casaBtn');if(c){c.hidden=!duo;c.textContent=casa&&!casa.done?'Torneo en casa · en curso':'Torneo en casa'}}{const b=$('rpgBtn');if(b){b.classList.toggle('on',rpgOn);b.textContent='Modo aventura: '+(rpgOn?'sí':'no')}}$('pgnNowBtn').hidden=!moves.length||!game;
  {const vb=$('varBox'),vOn=!!vari&&!(rivOn&&!duo);if(vb){vb.hidden=rivOn&&!duo;document.querySelectorAll('#segVar button').forEach(b=>{b.classList.toggle('on',b.dataset.var===vari);b.disabled=b.dataset.var==='fog'&&duo});
    $('varNote').textContent=duo&&vari==='fog'?'La niebla es para jugar contra la máquina: con un amigo, en el mismo móvil, los dos lo veríais todo.':varCard()}
   document.querySelectorAll('#segQ button').forEach(b=>{if(b.dataset.q!=='0')b.disabled=vOn})}
  document.querySelectorAll('#segQ button').forEach(b=>b.classList.toggle('on',+b.dataset.q===(live?1:ant?2:0)));$('qNote').textContent=vari&&!(rivOn&&!duo)?'Con una variante se juega en modo normal, sin Catador ni Anticipa, y no cuenta para tu Elo.':live?'Catador: cada jugada tuya recibe su nota al instante (!!, !, ✓, ?!, ?, ??). Puedes deshacer. No cuenta para tu Elo.':ant?`Anticipa: antes de cada jugada de tu rival, adivina cuál será. Al final ves tu radar de amenazas: qué jugadas rivales se te escapan. Cuenta para tu Elo.${antRec.n?` Tu récord: ${antRec.best} %.`:''}`:'Partida normal: sin ayudas, cuenta para tu Elo estimado.';
  const P=PROF[prof];$('eloR').max=PROF.length-1;$('eloR').value=prof;$('eloN').textContent=P.elo;
  $('eloL').textContent=P.lab+(P.sf?'':' · Elo estimado');
  $('engNote').textContent=P.sf?(sfState==='ready'?'Motor: Stockfish 19'+(sfVer==='wasm'?'':' (versión JavaScript)')+' con su limitador oficial de Elo.':sfState==='loading'?'Cargando Stockfish 19…':'No se pudo cargar Stockfish aquí: juega el motor básico (unos 1500 Elo como mucho).'):'Por debajo de 1320 juega un rival «humano»: a veces no calcula y deja piezas colgadas, como un jugador de ese nivel. Elo aproximado.';
  $('examNote').hidden=!gameExam;if(gameExam)$('examNote').textContent=`Partida de examen contra ${PROF[examProf].elo} Elo. Si sales a otra pestaña, al volver sigue donde la dejaste. Para dejarla y jugar a tu nivel normal, pulsa «Nueva partida».`;
  document.querySelectorAll('#segMode button').forEach(b=>b.classList.toggle('on',b.dataset.m===tab));
  document.querySelectorAll('#segCol button').forEach(b=>b.classList.toggle('on',b.dataset.c===(cfgPc==='r'?'r':pc)));
  {const cn=$('colNote'),t=cfgPc==='r'&&game&&!gameExam?`En esta partida te han tocado las ${pc==='w'?'blancas':'negras'}.`:'';cn.hidden=!t;cn.textContent=t}
  {const ab=$('autoBtn'),on=coach.auto&&coach.elo!=null;ab.classList.toggle('on',on);ab.disabled=coach.elo==null;ab.setAttribute('aria-pressed',on?'true':'false');$('eloR').disabled=on;
   ab.textContent=coach.elo==null?'Según tu Elo: aún no lo tienes':`Según tu Elo (${coach.elo}): ${on?'sí':'no'}`}}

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
