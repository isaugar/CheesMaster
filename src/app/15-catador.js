// ---------- Catador: valoración instantánea de cada jugada ----------
const QPTS={brillante:5,mejor:3,'':2,impre:1,error:0,grave:0,dec:0,forz:0};
// los puntos salen de las notas de las jugadas que siguen en el tablero (deshacer no deja sumar dos veces)
function qRecalc(){if(!game||!game.q)return;const q=game.q;q.pts=0;q.acc=[];q.st=0;q.best=0;q.n={brillante:0,mejor:0,'':0,impre:0,error:0,grave:0};
  for(const m of moves.slice(game.base)){if(cOf(m.p)!==pc||m.mark==null||m.mark==='dec'||m.mark==='forz')continue;q.pts+=QPTS[m.mark];q.n[m.mark]++;q.acc.push(m.qa);if(m.mark==='brillante'||m.mark==='mejor'||m.mark===''){q.st++;q.best=Math.max(q.best,q.st)}else q.st=0}}
function qFinish(){const q=game.q;game.qdone=true;const a=avg(q.acc);q.final=a;
  q.rec=a!=null&&q.acc.length>=5&&(a>qrec.acc||q.pts>qrec.pts);if(q.acc.length>=5){qrec={acc:Math.max(qrec.acc,a||0),pts:Math.max(qrec.pts,q.pts)};store.set('qrec',qrec)}}
