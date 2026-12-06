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
