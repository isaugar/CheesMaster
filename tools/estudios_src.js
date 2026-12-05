// Estudios clásicos (finales compuestos). Posiciones y soluciones: Wikipedia, chessprogramming.org y ChessBase («Troitzky: In Memoriam»).
// La línea se comprueba con Stockfish (build_estudios.js): cada jugada tuya debe ser la única que mantiene el resultado.
module.exports=[
 {id:'saavedra',t:'La coronación en torre',aut:'Fernando Saavedra',an:1895,obj:'win',fen:'8/8/1KP5/3r4/8/8/8/k7 w - - 0 1',
  san:'c7 Rd6+ Kb5 Rd5+ Kb4 Rd4+ Kb3 Rd3+ Kc2 Rd4 c8=R Ra4 Kb3'},
 {id:'reti',t:'El rey que persigue dos liebres',aut:'Richard Réti',an:1921,obj:'draw',fen:'7K/8/k1P5/7p/8/8/8/8 w - - 0 1',
  san:'Kg7 h4 Kf6 Kb6 Ke5 Kxc6 Kf4'},
 {id:'lasker',t:'Casillas conjugadas',aut:'Emanuel Lasker y Gustavus Reichhelm',an:1901,obj:'win',fen:'8/k7/3p4/p2P1p2/P2P1P2/8/8/K7 w - - 0 1',
  san:'Kb1',auto:1},
 {id:'bolton',t:'Dos caballos contra un peón',aut:'Horatio Bolton',an:1840,obj:'win',fen:'8/8/8/5K2/7k/7p/7N/7N w - - 0 1',
  san:'Nf2 Kh5 Nfg4 Kh4 Kg6 Kg3 Kg5 Kg2 Kf4 Kh1 Kf3 Kg1 Kg3 Kh1 Nf3 h2 Nf2#'},
 {id:'behting',t:'El rey que vuelve atrás',aut:'Kārlis Bētiņš',an:1906,obj:'win',fen:'8/8/7p/3KNN1k/2p4p/8/3P2p1/8 w - - 0 1',
  san:'Kc6',auto:1},
 {id:'tro1895',t:'La dama atrapada',aut:'Alexéi Troitzky',an:1895,obj:'win',fen:'8/1p3pp1/3k2p1/7P/pq3P2/3B3P/P1PN2P1/3K4 w - - 0 1',
  san:'h6 gxh6 c3 Qxf4 g3',auto:1},
 {id:'tro1896',t:'El caballo que bloquea',aut:'Alexéi Troitzky',an:1896,obj:'win',fen:'2k5/1p5p/3p1P1P/4P3/r7/8/4K3/1N6 w - - 0 1',
  san:'Nc3 Ra5 f7 Rxe5+ Ne4',auto:1},
 {id:'tro1901',t:'La horquilla final',aut:'Alexéi Troitzky',an:1901,obj:'win',fen:'5b2/1k1p1P2/p1R5/8/8/1NP5/K1P4p/8 w - - 0 1',
  san:'Na5+ Ka7 Rc7+ Ka8 Rc8+ Ka7 Rxf8 h1=Q Rb8 Qd5+ Kb2 Qxf7 Rb7+ Ka8 Nc6 Kxb7 Nd8+'},
 {id:'tro1935',t:'Dos damas al final',aut:'Alexéi Troitzky',an:1935,obj:'win',fen:'3k4/3p4/P2P2P1/p1p1P3/K3p3/3P3B/P3p2P/3N3b w - - 0 1',
  san:'Nc3 e1=Q g7 Qg1 a7 exd3 Bg2 Qd4+ Kb5 Qb4+ Ka6 Qc4+ Kb6 Bxg2 Nd5 Qxd5 a8=Q+ Qxa8 g8=Q#'}
];
