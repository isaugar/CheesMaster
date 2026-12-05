// Trampas de apertura clásicas. «bl» es el índice (en medias jugadas) del error de la víctima; desde ahí, el resto es el castigo.
// build_trampas.js comprueba con Stockfish que el castigo es la mejor jugada y que gana, y busca las jugadas seguras para «No caigas».
module.exports=[
 {id:'pastor',n:'Mate del pastor',ap:'Apertura de alfil',lado:'w',san:'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#',bl:5},
 {id:'legal',n:'Trampa de Légal',ap:'Defensa Philidor',lado:'w',san:'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#',bl:9},
 {id:'carokann',n:'Mate ahogado en la Caro-Kann',ap:'Defensa Caro-Kann',lado:'w',san:'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#',bl:9},
 {id:'blackburne',n:'Trampa de Blackburne',ap:'Apertura italiana',lado:'b',san:'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#',bl:8},
 {id:'elefante',n:'Trampa del elefante',ap:'Gambito de dama declinado',lado:'b',san:'d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8',bl:10},
 {id:'englund',n:'Trampa del gambito Englund',ap:'Gambito Englund',lado:'b',san:'d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#',bl:10},
 {id:'lasker',n:'Trampa de Lasker',ap:'Contragambito Albin',lado:'b',san:'d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+',bl:10},
 {id:'noe',n:'El arca de Noé',ap:'Apertura española',lado:'b',san:'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4',bl:14}
];
