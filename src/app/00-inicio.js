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
@@LES@@
const RUTA=/*RUTA*/@@RUTA@@/*FINRUTA*/;
// la clave de cada desafío no cambia aunque se añadan más (la usan tus desafíos hechos y tu historial)
const puzKey=(fen,om)=>{let h=2166136261;for(const ch of fen+' '+om){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h.toString(36)};
const PUZ=/*PUZ*/@@PUZ@@/*FINPUZ*/.map(a=>({id:puzKey(a[0],a[1]),fen:a[0],om:a[1],sol:a[2].split(' '),r:a[3],th:a[4].split(' '),ok1:a[5]?a[5].split(' '):null}));
const PUZ_BY=Object.fromEntries(PUZ.map(p=>[p.id,p]));
const MORE=[];
const LEVELS=RUTA.concat(MORE);
const THN={mate1:'Mate en 1',mate2:'Mate en 2',mate3:'Mate en 3',mate4:'Mate en 4',mate5:'Mate en 5',horquilla:'Horquilla',clavada:'Clavada',enfilada:'Enfilada',descubierta:'Descubierta',sacrificio:'Sacrificio',colgada:'Pieza colgada',material:'Ganar material',final:'Final',coronacion:'Coronación'};
const FILT=[['all','Todos'],['mate','Mates'],['horquilla','Horquillas'],['clavada','Clavadas'],['enfilada','Enfiladas'],['descubierta','Descubiertas'],['sacrificio','Sacrificios'],['colgada','Piezas colgadas'],['material','Ganar material'],['final','Finales']];

