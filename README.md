<p align="center">
  <img src="logo.svg" alt="Ajedraco: un dragoncito sobre una torre de ajedrez" width="140">
</p>

<h1 align="center">Ajedraco</h1>
<p align="center"><b>Aprende ajedrez con tu dragón.</b> Un ajedrez en el navegador contra la máquina, con niveles por Elo, la mejor jugada calculada por Stockfish, lecciones guiadas y un dragón que nace contigo, juega a tu lado y crece con tu castillo. <i>(Antes se llamaba Cheesmaster; la dirección de la web no cambia.)</i></p>

<p align="center"><a href="https://isaugar.github.io/CheesMaster/">Jugar ahora →</a></p>

---

## Qué tiene

- **Bienvenida con tu dragón**: la primera vez se abre un huevo y nace tu dragón; le pones nombre y te pregunta cuánto sabes de ajedrez (eso fija tu Elo inicial y pone a la máquina a tu nivel; si lo saltas, empieza en 800). Si nunca has jugado, te ofrece Primeros pasos. Quien ya usaba Cheesmaster ve una vez que ahora se llama Ajedraco y cómo nace su dragón.
- **Tu dragón junto al tablero** (con el modo aventura; se quita en «Más opciones»): mira la partida contigo y reacciona a tus capturas y a las de la máquina, al enroque, al jaque, a la coronación, a una jugada tuya que empeora mucho la posición (lo dice después de que la máquina haya respondido) y al final. Tócalo y te da un consejo.
- **Tu dragón crece con tu ajedrez y te habla**: crece comiendo y también con cada tema de la Ruta (+8), examen (+25), región conquistada (+40), lección de Primeros pasos (+5) y récord de Elo; si el nido no le deja, lo guarda para cuando lo mejores. Dice el resumen al acabar la partida, te propone el plan de hoy y en la Ruta vuela contigo: cada jefe guarda un tesoro para tu castillo (un color o un estandarte exclusivos y monedas).
- **Tu dragón en toda la app**: su cara está en la cabecera (el círculo del nivel); te dice algo al acertar o fallar desafíos, ejercicios y repasos; te explica Primeros pasos; cuando pasa de etapa lo celebra con una ventana (si estás jugando, al acabar la partida) y la primera vez que abres la app cada día te saluda, te recuerda la racha y te propone por dónde empezar.
- **Primeros pasos** (en la Ruta, y en la bienvenida si eliges «Nunca he jugado»): 9 lecciones cortas con el tablero para quien no sabe jugar: cómo se mueve cada pieza (recoger estrellas), cómo se come, coronar, el enroque, la captura al paso y cómo se leen las jugadas (casillas por su nombre; juegas lo escrito: e4, Cf3, Axc6, O-O, Dxf7#).
- **Partidas contra la máquina** con todas las reglas: enroque, captura al paso, coronación, jaque mate, rey ahogado, triple repetición, regla de los 50 movimientos y material insuficiente.
- **Niveles por Elo**, de 400 a 3190:
  - Desde **1320** juega **Stockfish 19** con su limitador oficial de fuerza (`UCI_LimitStrength` / `UCI_Elo`).
  - Por debajo (400, 600, 800, 1000 y 1150) juega un rival «humano»: a veces mueve sin pensar y, en los niveles más bajos, ni siquiera ve tu respuesta, así que deja piezas colgadas como un principiante. Los niveles están calibrados jugando partidas entre ellos y contra Stockfish 1320 (`tools/calibrar_niveles.js`): hay unos 150–220 puntos entre uno y el siguiente. Aun así, el Elo es aproximado.
  - **Abandonar**: dejar a medias una partida que cuenta para el Elo, desde la 3.ª jugada, y empezar otra cuenta como derrota; antes se anula. Antes de empezar otra, la app pregunta y dice cuánto bajaría tu Elo.
  - **Según tu Elo**: con esa opción activada (en Jugar o en el Entrenador), cada partida nueva se juega con el nivel más parecido a tu Elo. Si la activas a mitad de partida, se aplica desde la siguiente. Mientras está activada, el deslizador del nivel queda bloqueado: para elegir tú el nivel, desactívala.
- **Juegas con** **al azar** (lo predeterminado: cada partida nueva se sortea y la app te dice qué te ha tocado), blancas o negras.
- **Modo Catador**: corrección instantánea. Tras cada jugada tuya aparece su nota en un círculo sobre la casilla, como en Chess.com: **!!** brillante (la mejor y con sacrificio, +5), **!** la mejor (+3), **✓** buena (+2), **?!** imprecisión (+1), **?** error y **??** error grave, junto con la jugada buena. Lleva puntos, racha y precisión con un medidor de queso, y al final un resumen con tu récord. Stockfish analiza mientras piensas, así que la nota sale al momento. Se puede deshacer y no cuenta para el Elo; las jugadas forzadas o en partidas ya decididas no puntúan.
- **Partidas con reloj**: sin reloj, 3+2, 5+0, 10+0 o 15+10. Si se te acaba el tiempo pierdes (o tablas si la máquina no tiene material para dar mate, como en las reglas FIDE). Stockfish recibe los relojes reales y administra su tiempo; los niveles «humanos» piensan menos si van justos. Con reloj no se puede deshacer.
- **Jugar con un amigo** en el mismo móvil: elige «Un amigo» como rival; os pasáis el móvil, el tablero gira en cada jugada (o no, si lo prefieres), con reloj opcional. No cuenta para el Elo; al acabar puedes copiar el PGN.
- **Tu clon** (en Jugar, Rivales → Clones): una máquina hecha con tus partidas que juega tus aperturas y con tu estilo. Con al menos 60 jugadas tuyas analizadas, además se equivoca como tú: Stockfish elige entre sus 5 mejores jugadas la que pierde lo mismo que perderías tú en esa fase (apertura, medio juego o final), según cómo repartes tus jugadas entre perfectas, pequeños fallos, errores y errores graves; si le toca un error grave, deja una pieza colgando como haría una persona. Al acabar, «Cómo has jugado» compara tu precisión con la suya.
- **Tu partida no se pierde**: se guarda tras cada jugada. Si cierras la app, el móvil cierra la pestaña o te vas a otra pestaña, al volver a «Jugar» sigue donde la dejaste (con las notas del Catador y el reloj, que se pausa mientras no estás). «Nueva partida» empieza otra.
- **El Entrenador, en cuatro pestañas** (recuerda la última): **Hoy** (tu Elo, la sesión de 10 minutos, tu plan, tus puntos débiles y la segunda oportunidad), **Partidas** (tus partidas, estadísticas y explorador de aperturas), **Progreso** (perfil, logros, repertorio y tu resumen) y **Datos** (pasar a otro dispositivo y copia de seguridad). Los atajos llevan a la pestaña que toca: al salir de revisar una partida vuelves a «Partidas».
- **Estadísticas** (en el Entrenador): con tus partidas guardadas (todas, solo contra la máquina o solo las importadas), tu puntuación, tu precisión media con su evolución y tus errores por partida; cómo te va con blancas y con negras; tus aperturas más jugadas con su puntuación; en qué fase fallas más (errores cada 10 jugadas en la apertura, el medio juego y el final), y en los desafíos, qué temas te cuestan más a la primera.
- **Logros** (en el Entrenador): 82 medallas en ocho grupos (partidas, rivales, Elo, desafíos, aprender, finales, maestros y constancia), de «Primera victoria» o «Racha de 5» a «Elo 2000», «Maestro de finales» o «Un mes entero». Cada uno muestra su progreso; al conseguir uno sale un aviso. Se calculan con lo que la app ya guarda, así que la primera vez se apuntan en silencio los que ya tenías.
- **Pasar a otro dispositivo** (en el Entrenador): «Preparar enlace» crea un enlace con tu progreso dentro (en el `#` de la dirección, que no llega a ningún servidor) y un código QR para escanearlo con la cámara del otro dispositivo. Si el progreso es grande, el QR lleva solo lo esencial (sin la lista de partidas ni el historial de desafíos) y el enlace lo lleva todo. Al abrirlo, la app enseña lo que trae y lo que hay en ese dispositivo y pregunta antes de sustituir nada. El enlace también se puede pegar en «Restaurar». El QR se dibuja con [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) de Kazuhiko Arase (licencia MIT), incluido en `tools/vendor/`.
- **Copias sin pensar**: un aviso arriba te recuerda guardar la copia, nunca a mitad de partida. Sale cada semana si has avanzado (cada dos si el navegador protege tus datos) y, en iPhone o iPad sin instalar, desde el primer día, porque Safari puede borrar los datos de una web tras 7 días sin abrirla. «Guardar copia» abre el menú de compartir del móvil (Guardar en Archivos o iCloud, Drive, enviártela…) y, donde no lo hay, la descarga; «Ahora no» lo aplaza tres días.
- **Copia de seguridad** (en el Entrenador): guarda un archivo con todo tu progreso o copia un código corto (sin los análisis) para enviártelo; restáuralo en cualquier navegador. Antes de sustituir nada te enseña qué contiene la copia. El progreso se guarda solo en tu dispositivo (almacenamiento local del navegador, nada en servidores); en la misma tarjeta, «Borrar todo mi progreso» lo elimina tras confirmar.
- **App instalable**: en la web publicada puedes instalar Ajedraco como una app (icono, pantalla completa) y funciona sin conexión, Stockfish incluido. En Chrome o Edge sale un aviso «Instalar»; en iPhone, Compartir → Añadir a pantalla de inicio.
- **Practicar desde una posición**: «Seguir jugando desde aquí» al resolver un desafío, un ejercicio o un error del repaso; «Jugar desde aquí» en cualquier jugada del análisis; «Juega desde tu último error» en el plan del Entrenador; o pega un FEN (de Lichess, Chess.com…) y elige color. Al acabar, «Repetir posición». Estas partidas no cuentan para el Elo estimado.
- **Misiones de hoy** (el círculo «misiones» de arriba a la derecha las abre en una ventana, sin salir de lo que estés haciendo): eliges cuánto tiempo tienes (10, 20 o 40 minutos) y cada día te propone 2–3 misiones ajustadas a ti: desafíos de tu punto débil, repaso de tus errores o lo siguiente de la Ruta, y una partida analizada. Racha de días con un día libre por semana, y te sugiere bajar o subir el tiempo según cómo te vaya.
- **Tu castillo y tu dragón** (en el modo aventura: toca tu nivel, arriba; todo dibujado en vectorial, nítido en cualquier pantalla): todo lo que da experiencia da también monedas (1 por cada 4 XP; ganar a un rival más fuerte da más) y, cada día que haces algo, un cofre con 15–40 monedas y a veces un regalo (el punto rojo en tu nivel avisa). Con las monedas mejoras el castillo (torre, murallas, nido, biblioteca, jardín y estandartes, que se ven crecer), das de comer a tu dragón para que nazca y crezca (huevo, cría, pequeño, joven, adulto y gran dragón; el nido marca hasta dónde) y le compras colores, sombreros y juguetes. Algunas mejoras y cosas de la tienda (🔒) piden además algo de aprender o jugar: partidas, desafíos resueltos, partidas analizadas, temas de la Ruta, un examen, conquistar una región, racha o logros; tocándolas te dice qué falta. Tócalo y te da un consejo. Si no juegas, no pierdes nada: te espera.
- **Tu dragón, a tu manera**: eliges su carácter (valiente, sabio o bromista), que cambia cómo te habla. Puedes mandarlo de **expedición** 1, 4 u 8 horas: vuelve con monedas, comida y, a veces, un regalo o un huevo raro (si lo llamas antes, vuelve sin nada). Los **huevos raros** (bosque, roca, hielo, fuego, tormenta y el dorado, legendario) salen de los tesoros de la Ruta, de los logros (10 y 25) o de las expediciones, se incuban con 150 XP y sus dragones viven en el jardín; los ves en **tu colección**, donde eliges **quién te acompaña** (tu primer dragón o uno de ellos, cada especie con su carácter: sale en la cabecera, junto al tablero y en los desafíos, y sigue contigo aunque tu primer dragón esté de expedición). La **sala de trofeos** enseña las regiones conquistadas, medallas por tipo de logro y tus logros. Hace sonidos al alegrarse, al entristecerse y al nacer.
- **Para volver cada día**: una **liga de la semana** (en Misiones) con tu experiencia contra 19 jugadores simulados de tu división, de Bronce a Diamante (suben los 3 primeros; bajan los 3 últimos solo si has jugado); un **mercader ambulante** en el castillo que cada día trae una cosa exclusiva y dos rebajadas; **premios por racha** a los 3, 7, 14, 30, 60 y 100 días; el **cariño** de tu dragón, que sube al cuidarlo y le enseña trucos (saludar, voltereta, echar fuego, volar, bailar, lluvia de estrellas), y **su historia**, en ocho capítulos que se abren al crecer y al conquistar regiones.
- **Modo aventura**: experiencia y niveles del 1 al 50 al estilo de un JRPG, sin tocar tu Elo (el nivel mide la constancia; la fuerza la sigue midiendo el Elo). Cada desafío, partida, ejercicio, examen, logro o sesión da experiencia (más cuanto más difícil es para ti), con rendimiento decreciente a partir de 400 XP de práctica al día para premiar la constancia y no el atracón. La primera vez cuenta todo lo que ya habías hecho. Al tocar tu nivel (arriba) se abre tu personaje: escudo y título por rango (de Aprendiz a Leyenda, en masculino o femenino), seis atributos sacados de tu juego real, misiones de hoy y una **misión de la semana** (+300 XP), y el **equipo**: 12 tableros, 6 juegos de piezas, 9 marcos y títulos que se desbloquean subiendo de nivel o venciendo a los jefes. Se puede desactivar en Jugar.
- **Mazmorra** (en Desafíos): una torre de 10 pisos de problemas cada vez más difíciles, con 3 vidas. En cada piso eliges puerta: el sendero o el pasadizo oscuro (más difícil, con cofre seguro). Los cofres dan objetos (poción, pergamino que señala la pieza, escudo que para un fallo) y en la cima espera un guardián. Conquistarla da un título y un marco.
- **Grimorio de tácticas**: doce cartas, una por motivo (horquilla, clavada, enfilada, mates…), de común a legendaria. Cada carta sube de nivel con los desafíos que resuelves de su tema, explica el motivo y te deja entrenarlo.
- **Estudios clásicos**: ocho finales compuestos famosos, de Bolton (1840) a Troitzky (1935), con Saavedra, Réti y Lasker. Comprobados con Stockfish: si juegas otra jugada que también gana, te avisa y no cuenta como fallo.
- **Segunda oportunidad** (en el Entrenador): busca en tus partidas analizadas el momento en que se te escapó una victoria y te deja rejugar desde ahí contra la máquina.
- **Torneo en casa** (en Jugar → Un amigo): liguilla (a una vuelta o ida y vuelta, con desempate Sonneborn-Berger) o eliminatoria para 2–8 personas en el mismo móvil. Cada partida se juega en el tablero o se apunta el resultado.
- **Variantes**: Chess960, Rey de la colina, Tres jaques, Niebla, **Atómico** (cada captura explota), **Pierde-gana** (gana quien se queda sin piezas; capturar es obligatorio) y **Horda** (36 peones contra las piezas de siempre). Las reglas del motor propio están comprobadas con los valores de perft de referencia.
- **Trampas de apertura** (en Desafíos): ocho trampas clásicas (Légal, Blackburne, elefante, Englund, Lasker, el arca de Noé…) comprobadas con Stockfish. En «Ponla» juegas la línea con ayuda hasta que el rival cae y el castigo lo encuentras tú; en «No caigas», estás en el otro lado.
- **Meta de Elo** (en el Entrenador): eliges un Elo y un plazo; te dice el ritmo que necesitas, si vas en camino según tu progreso de las últimas semanas, y si vas por detrás añade una partida a tus misiones.
- **Accesible**: el tablero se maneja con el teclado (flechas e Intro, una sola parada de tabulación) y un lector de pantalla anuncia cada jugada. La barra de ventaja tiene su propia valoración, así que también se mueve contra los niveles más bajos.
- **Privacidad**: sin cuentas, sin cookies ni analítica; las letras se sirven desde la propia web. «Acerca de Ajedraco», al pie de la página, explica qué se guarda y los créditos y licencias (Stockfish GPL v3, letras SIL OFL).
- **Rendirse y ofrecer tablas**: rendirse pregunta antes y dice cuánto bajaría tu Elo. Las tablas se pueden ofrecer desde la jugada 10: la máquina las acepta si no va mejor (lo mira Stockfish); si las rechaza, hay que esperar 5 jugadas para volver a ofrecerlas.
- **Dibujar flechas y círculos** en tus partidas y revisiones para pensar: «✎ Dibujar» y tocar (círculo) o arrastrar (flecha); en el ordenador, también con el botón derecho (Mayús: roja, Alt: azul). Se borran al mover.
- **Las jugadas del rival se deslizan** desde su casilla (y al avanzar en una revisión), salvo que el sistema pida menos movimiento. Durante una partida o un ejercicio, la pantalla del móvil no se apaga.
- **Mejor jugada**: Stockfish analiza la posición a plena potencia, dibuja una flecha y te deja jugarla con un toque. Usarla (o deshacer) saca la partida del Elo, y la app te lo dice la primera vez en esa partida.
- **Barra de evaluación**: quién va ganando y por cuánto.
- **Ruta**: qué aprender y en qué orden para subir de Elo, en un mapa de cinco regiones (Pradera de los Peones, Bosque de las Tácticas, Desfiladero del Cálculo, Fortaleza de la Estrategia y Cumbre de los Maestros). La región en la que estás se ve entera y las demás, cerradas con su resumen (se abren al tocarlas o en el mapa). Cada región tiene temas (ejercicios, lecciones guiadas y prácticas contra la máquina), un **examen** en dos partes (resolver problemas a la primera y ganar una partida a la máquina con el Elo de la región) y un **jefe**: un rival de la liga más fuerte que el examen (Lucía, Nora, Sofía, Elena y Víctor). Si le ganas sin deshacer ni pistas, conquistas la región y te llevas un título, un tablero, un marco o unas piezas exclusivas.
  1. *Fundamentos* (hasta ~800): valor de las piezas, jaque, mate y ahogado, mates rápidos que hay que evitar, no dejar piezas colgadas, mate con dama y mate con torre.
  2. *Táctica básica* (800–1200): principios de apertura, horquilla, clavada, enfilada, ataque doble, ataque a la descubierta y mates en dos.
  3. *Cálculo y finales* (1200–1500): combinaciones (desviación, atracción y eliminar al defensor), regla del cuadrado, oposición, prácticas de coronar y de aguantar las tablas contra Stockfish, y repertorio de aperturas (Ruy López, Gambito de Dama, Gambito de Rey, Siciliana, Caro-Kann y Francesa).
  4. *Estrategia* (1500–1800): estructuras de peones (rotura para crear un peón pasado), casillas débiles y puestos avanzados (Sveshnikov), alfil bueno y malo (Francesa), columnas abiertas (Gambito de Dama con ataque de minorías), y las posiciones de Lucena y Philidor como prácticas contra Stockfish.
  5. *Avanzado* (1800 en adelante): profilaxis, ventaja de espacio (Caro-Kann del avance e India de Rey), cuándo pasar a un final y preparación de aperturas (Najdorf, Ataque Inglés).
- **Escuela de finales** (en la Ruta, «Escuela de finales»): los 9 finales que todo jugador debería saber, en cuatro niveles. *Básico*: mate con dama, con dos torres y con torre. *Intermedio*: rey y peón, coronar y defender. *Avanzado*: Lucena, Philidor y mate con dos alfiles. *Experto*: mate de alfil y caballo. Cada uno tiene de 3 a 5 posiciones de salida comprobadas con Stockfish (`tools/build_finales.js`) y la técnica explicada paso a paso. Stockfish defiende a la perfección y, si una jugada tira la victoria (o las tablas), avisa en ese momento («Así ya no se gana: la máquina responde Rxd5 y se come tu dama»), con su respuesta en una flecha roja, y te deja deshacerla o seguir igualmente. Hay pista con la mejor jugada y hasta 3 estrellas según lo limpio que lo hagas: cada error o pista resta una y, en los mates, también dar demasiadas vueltas.
- **Tablero de análisis** (en Jugar, «Tablero de análisis», o `#analisis`): mueves las piezas de los dos bandos y Stockfish analiza cada posición cada vez más a fondo, con la ventaja, la profundidad, sus 3 mejores líneas (toca una para jugarla) y la mejor jugada en flecha. Lista de jugadas tocable, flechas del teclado para ir atrás y adelante, girar el tablero, apagar el motor, copiar FEN o PGN y «Jugar desde aquí». Se puede cargar cualquier FEN o PGN, y se abre desde la revisión de una partida («Analizar en el tablero») o tras un desafío («Analizar»). En pantallas anchas el panel va a la derecha del tablero.
- **Entrenador**: cada partida terminada contra la máquina se guarda.
  - **Cómo has jugado**: al acabar una partida que cuenta para el Elo, la app la analiza sola mientras ves el final y te enseña tu precisión (y la de la máquina), cuántos errores graves, fallos menores y jugadas perfectas has hecho (tócalos para verlos en el tablero), tu momento clave con la jugada mejor y el tema que te conviene practicar (un toque abre desafíos de ese tema). «Ver mis fallos» abre el análisis en el primero: tu jugada con flecha roja, la mejor con flecha azul, por qué era mala y botones para ir de un fallo al siguiente. Si empiezas otra partida, el análisis se pausa y sigue cuando abras esa partida en el Entrenador. Sus errores pasan al repaso como los de cualquier partida analizada.
  - **Análisis con Stockfish**: marca cada jugada como imprecisión, error o error grave (según cuánto baja la probabilidad de ganar, como Lichess), calcula la precisión de los dos bandos, dibuja la evolución de la ventaja y, en cada error, enseña con flechas tu jugada y la mejor.
  - **Importar tus partidas**: escribe tu usuario de Lichess o Chess.com y trae tus 10 últimas partidas, o pega el PGN de una o varias (también en notación española). Se guardan con las tuyas (hasta 40), no cuentan para tu Elo y al abrirlas Stockfish las analiza: sus errores pasan al repaso, a tus puntos débiles y al plan. Usa las API públicas de Lichess (`/api/games/user`) y de Chess.com (archivos mensuales, pedidos de uno en uno); la versión publicada dentro de Claude no tiene acceso a internet, así que allí solo funciona pegar el PGN.
  - **Tu repertorio de aperturas**: elige qué juegas con blancas (1.e4 con la Italiana o 1.d4 con el Sistema Londres), con negras contra 1.e4 (Caro-Kann o 1...e5) y contra 1.d4 (Gambito de Dama Declinado o India de Rey). 73 líneas revisadas con Stockfish. Cada línea nueva se aprende con flechas y se repite sin ellas; luego vuelve a los 1, 3, 7 y 21 días. En tus partidas la máquina sigue tus líneas y te avisa si te sales (también en el análisis).
  - **Tus errores vuelven solos**: cada error de tus partidas vuelve a los 1, 3, 7 y 21 días mientras lo aciertes a la primera; si lo fallas o usas pista, vuelve al día siguiente. Tras el último repaso queda dominado. El plan y los objetivos del día solo te piden los que tocan hoy.
  - **Por qué tu jugada es mala**: en cada error lo explica en palabras (pierdes la dama, das una torre por un alfil, permites mate en 2, se te escapa un mate, o cómo empeora la valoración), con la línea de Stockfish que lo demuestra. «Ver qué pasa en el tablero» la reproduce jugada a jugada. Si la mejor jugada ganaba material, te enseña cómo.
  - **Tema de cada error**: pieza colgada, mate, horquilla, clavada, enfilada, descubierta, golpe táctico, apertura, final o medio juego.
  - **Puntos débiles y plan**: con tus últimas 10 partidas analizadas te propone el tema de la Ruta y los desafíos que más te ayudan.
  - **Repaso de errores**: las posiciones donde te equivocaste vuelven como ejercicios hasta que las resuelves.
  - **Tu Elo**: eliges un Elo inicial (nunca he jugado, sé mover, juego a veces, a menudo, en club, o tu Elo de Lichess/Chess.com/FIDE) y sube o baja con cada partida normal terminada contra la máquina (K=40 en tus 15 primeras, luego 20). En Jugar ves cuánto ganas o pierdes contra el nivel elegido; al acabar, «Tu Elo: 1200 → 1214 (+14)»; en el Entrenador, la gráfica de su evolución. Si no lo eliges, se calcula con tus 5 primeras partidas (Elo de rendimiento). No cuentan las partidas con deshacer, pistas, cambios de nivel, Catador, desde una posición o de menos de 3 jugadas.
- **Desafíos**: 2926 problemas tácticos (de unos 500 a 2300) con tu propio **Elo de problemas**, que sube al acertar y baja al fallar. Los desafíos se adaptan a tu nivel; hay racha, desafío del día y filtro por temas (mates, horquillas, clavadas, sacrificios, piezas colgadas, finales…).
- **Adivina la jugada** (en Desafíos): juegas 12 partidas célebres en el lugar del maestro —la de la Ópera de Morphy, Réti–Tartakower, Lasker–Thomas, la Inmortal, la Siempreviva, la Inmortal de Rubinstein, el molino de Torre, la partida del siglo de Fischer, Botvinnik–Capablanca, Fischer–Spasski de 1972, la Inmortal de Kaspárov y el final del Mundial de Carlsen en 2016— y en cada turno intentas adivinar su jugada. Si coincides, 5 puntos (10 en las «jugadas clave», cuando era la única buena); si no, Stockfish compara tu jugada con la del maestro y te da de 0 a 5 puntos según lo que pierde (a veces la tuya es incluso mejor). Pista con la pieza que movió, a cambio de la mitad de los puntos. Al final, tu porcentaje y tu récord en cada partida. Las jugadas vienen de Wikipedia, ChessBase y Edward Winter; `tools/build_maestros.js` las comprueba con el motor y las analiza con Stockfish.
- **Caza de amenazas** (en Desafíos o `#amenazas`): el hábito de preguntarte, tras cada jugada del rival, qué amenaza. En posiciones de tus partidas (justo después de su jugada, con ella marcada en gris) marcas sus amenazas haciendo sus jugadas en el tablero, o dices que no amenaza nada; cuentan los jaques mate y las capturas o coronaciones que te ganan al menos 2 puntos de material (calculado con el intercambio completo en la casilla). Después te defiendes con una jugada que lo salve todo; si no das con ella, te enseña una. Series de 10, con 2 o 3 posiciones sin amenazas; si aún no tienes partidas, usa posiciones de los desafíos. Récord y dos logros.
- **A ciegas** (en Desafíos o `#ciegas`): series de 10 ejercicios de visualización hechos con los desafíos. El tablero se queda quieto en la posición de partida; lees 1, 3 o 5 jugadas (según el nivel), te las imaginas y eliges la mejor continuación entre 4 (sin pistas de jaque o mate en las opciones). Después se juegan en el tablero para que compares, con la jugada buena en flecha. Récord por nivel y dos logros.
- **Entrenar las coordenadas** (en Desafíos o `#coordenadas`): 30 segundos para acertar todas las casillas que puedas, viendo el tablero desde blancas, desde negras o al azar. Dos modos: *Encuentra la casilla* (sale el nombre grande sobre el tablero y tocas la casilla) y *Nombra la casilla* (se marca una casilla y eliges su nombre entre 4, con trampas como la casilla simétrica). Récord por modo y color, y dos logros nuevos.
- **Contrarreloj de desafíos**: 3 minutos para resolver todos los que puedas; empieza fácil, cada acierto sube la dificultad y al tercer fallo se acaba. Récord personal, y al final puedes intentar con calma los que fallaste. No cambia tu Elo de problemas.
- Hay 19 lecciones guiadas: las 13 de antes (mates del Pastor, del Loco, de Legal y del pasillo; aperturas y defensas; horquilla y clavada) y 6 de planes estratégicos, repartidas por la Ruta.
- El progreso se guarda en el navegador (`localStorage`).
- Mover tocando o **arrastrando** las piezas (ratón o dedo), **nombre de la apertura** mientras juegas, **sonidos** (se pueden quitar), **copiar la partida en PGN** para Lichess o Chess.com, deshacer, jugar con blancas o negras, historial en notación española (R, D, T, A, C) y modo claro u oscuro.
- Funciona en el móvil.

## Cómo está hecho

La web publicada es `index.html` (marcado, estilos y motor) más `app.<huella>.js` (la aplicación y sus datos), sin dependencias externas. Se monta desde `src/` (ver «Código fuente»):

| Pieza | Qué hace |
| --- | --- |
| `<script id="eng">` | Motor propio: generación de jugadas, alfa-beta con quiescencia, movimiento nulo, PVS, jugadas asesinas e historial. Se ejecuta en un Web Worker. |
| Stockfish 19 | Se carga en un Worker y se habla con él por UCI. |
| `LES` | Las lecciones, como listas de jugadas en formato UCI con su explicación. También sirven de libro de aperturas para la máquina. |
| `RUTA` | Niveles 1 y 2: ejercicios con la solución completa y la lista de jugadas aceptadas, verificadas con Stockfish. |
| `PUZ` | Los desafíos: posición, última jugada del rival, solución, dificultad y temas. |
| `GM` | Las partidas de «Adivina la jugada» (`tools/maestros.json`, generado por `tools/build_maestros.js` a partir de `tools/maestros_src.js`): jugadas en UCI y, para cada jugada que se adivina, las 6 mejores de Stockfish con su valoración. |
| `FIN` | La escuela de finales (`tools/finales.json`): técnica, objetivo y posiciones comprobadas con Stockfish. `node tools/build_finales.js` las vuelve a analizar; con `--meta` solo actualiza los textos. `tools/update_data.js` las mete en `index.html`. |

### De dónde salen los desafíos

Se generan con `tools/` siguiendo la idea de Lichess: se juegan partidas entre jugadores imperfectos (Stockfish limitado a distintos Elo y el motor propio) y, cada vez que alguien comete un error, se mira si la posición tiene **una única jugada ganadora**. Si la tiene, la línea se alarga mientras siga siendo única hasta que se gana el material o se da mate. La dificultad se calcula con la profundidad que necesita Stockfish para encontrar la primera jugada y con la longitud de la solución. Los temas (horquilla, clavada, enfilada, descubierta, sacrificio…) se detectan automáticamente.

Los ejercicios de la Ruta están escritos a mano y `tools/verify_ruta.js` los comprueba con Stockfish: que la solución es la mejor jugada, que no hay otra casi igual de buena y qué alternativas se aceptan.

### Qué Stockfish se usa

La página intenta cargar los motores en este orden:

1. `stockfish/stockfish-19-lite-single.js` + `.wasm`: la versión rápida (1,8 MB), incluida en el repositorio con su licencia, para que la web y la app sin conexión la tengan siempre.
2. Si no está o el navegador bloquea WebAssembly, la versión en JavaScript puro desde jsDelivr (o unpkg). Es más lenta, pero funciona en cualquier sitio.
3. Si nada de eso carga, el motor propio (unos 1500 Elo como máximo).

## Probarlo en tu ordenador

```bash
git clone https://github.com/isaugar/cheesmaster
cd cheesmaster
python3 -m http.server 8000
# abre http://localhost:8000
```

Usará la versión rápida de Stockfish que viene en la carpeta `stockfish/`. En `localhost` también se activa el modo sin conexión (service worker).

## Código fuente

`index.html`, `app.<huella>.js` y `sw.js` no se editan a mano: se montan desde `src/` con

```bash
python3 src/build.py
```

| Archivo | Qué es |
|---|---|
| `src/shell.html` | El marcado de la página, con huecos para estilos, motor y aplicación |
| `src/styles.css` | Todos los estilos |
| `src/engine.js` | El motor de ajedrez propio (lo usan la página y su *worker*) |
| `src/app/` | La aplicación, partida en 67 archivos por funciones (`00-inicio.js`, `13-partida-libre.js`, `34-caza-amenazas.js`, `65-pintado.js`, `66-eventos.js`…). Se juntan en orden en un solo script: comparten variables, así que no son módulos independientes |
| `src/lessons.js` | Las lecciones de la Ruta |
| `VERSION` | El número de versión (año.mes.día), que se ve en «Acerca de». Lo nuevo de cada versión va en `CHANGELOG.md` |
| `tools/*.json`, `tools/puzzles.jsonl` | Datos: desafíos, Ruta, finales, maestros, repertorio y valoraciones (los generan los scripts de `tools/`) |

El montaje junta `src/app/`, mete los datos con `tools/update_data.js` y escribe la aplicación en `app.<huella>.js`: la huella cambia con el contenido, así que el navegador nunca mezcla una página nueva con una aplicación vieja. Se conservan la versión actual y la anterior (`app_versions.txt`) para quien tenga la página antigua en caché. Después pone en `sw.js` el archivo de la app y la huella de todo (`tools/sw_version.js`), para que el modo sin conexión se renueve, y comprueba la sintaxis. Se suben `src/` y lo montado.

## Pruebas

```bash
node tests/engine.test.js          # motor: perft, mates, lecciones y desafíos legales
pip install playwright==1.63.0     # una vez
python3 tests/ui/run.py            # 96 pruebas de navegador (unos 40 minutos)
python3 tests/ui/run.py uiamz      # solo una
```

Las de motor comprueban el generador de jugadas con *perft* (posición inicial, Kiwipete y las variantes), que el motor encuentra un mate en una, que todas las lecciones, ejercicios y desafíos son legales, que las soluciones están entre las jugadas aceptadas y que los mates acaban en mate.

Las de navegador (`tests/ui/`, con Playwright y Chrome) juegan de verdad con la app: partidas, análisis, desafíos, entrenamientos, modo aventura, copias de seguridad, accesibilidad del tablero, móvil y escritorio. `uieco` prueba las monedas sin el modo de pruebas, tocando como una persona, con datos guardados rotos y con la app abierta en dos ventanas; `uiraro`, los casos raros del dragón (vuelve con la app cerrada, de expedición cambiando de compañero, vuelve en mitad de una partida). `run.py` sirve la web en `http://127.0.0.1:8805/`, marca como fallo cualquier error de JavaScript, repite una vez las que fallan y deja los registros en `tests/ui/out/`.

## Publicación

Cada cambio ejecuta `.github/workflows/pages.yml`: las pruebas del motor, que lo montado coincide con lo que sale de `src/`, y las pruebas de navegador con Chrome y con WebKit (el motor de Safari), en 4 tandas cada uno, en paralelo. Solo si todo pasa, y solo en `main`, se publica en GitHub Pages. En las *pull requests* se comprueba sin publicar.

## Créditos y licencias

- [Stockfish](https://stockfishchess.org/) y [Stockfish.js](https://github.com/nmrugg/stockfish.js) se distribuyen bajo **GPL v3**. La página publicada incluye su licencia en `stockfish/COPYING.txt`.
- Piezas: símbolos Unicode de ajedrez. Logotipo y código: originales de este proyecto.
- *Ajedraco* (antes *Cheesmaster*) es un proyecto personal, sin relación con el videojuego *Chessmaster* de Ubisoft.

## Licencia

© 2026 Iván Saugar Peinado (isaugar). Todos los derechos reservados. La aplicación se puede usar gratis, pero su código, textos, ejercicios y diseño no se pueden copiar, modificar ni redistribuir sin permiso del autor. Stockfish (GPL v3) y las letras Inter y Archivo (SIL OFL 1.1) mantienen sus propias licencias. Detalles en [LICENSE](LICENSE).
