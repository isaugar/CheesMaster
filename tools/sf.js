// Envoltorio sencillo de Stockfish (UCI) para node, con cola de órdenes.
const path=require.resolve('stockfish');
function createSF(flavor='lite-single'){
  let resolve=null,lines=[];
  const eng=require(path)(flavor,line=>{
    lines.push(line);
    if(resolve&&(line.startsWith('bestmove')||line==='readyok'||line==='uciok')){const r=resolve;resolve=null;const l=lines;lines=[];r(l)}
  });
  const cmd=(c,wait)=>new Promise(r=>{if(wait){resolve=r;lines=[]}eng.processCommand(c);if(!wait)r()});
  const api={
    async init(){await cmd('uci',true);await cmd('setoption name Hash value 64');await cmd('isready',true);return api},
    async opt(n,v){await cmd(`setoption name ${n} value ${v}`);await cmd('isready',true)},
    // analiza: devuelve [{move, cp, mate, pv}] ordenado por multipv
    async analyse(fen,{depth=14,movetime=0,multipv=1}={}){
      await cmd(`setoption name MultiPV value ${multipv}`);
      await cmd(`position fen ${fen}`);
      const out=await cmd(movetime?`go movetime ${movetime}`:`go depth ${depth}`,true);
      const best={};
      for(const l of out){
        if(!l.startsWith('info')||l.indexOf(' pv ')<0||l.indexOf(' multipv ')<0)continue;
        const k=+l.match(/ multipv (\d+)/)[1],cp=l.match(/ score cp (-?\d+)/),mt=l.match(/ score mate (-?\d+)/);
        if(/ (upperbound|lowerbound) /.test(l))continue;
        best[k]={move:l.match(/ pv (\S+)/)[1],pv:l.split(' pv ')[1].split(' '),cp:cp?+cp[1]:null,mate:mt?+mt[1]:null,depth:+l.match(/ depth (\d+)/)[1]};
      }
      const bm=out.find(l=>l.startsWith('bestmove')).split(' ')[1];
      const res=Object.keys(best).sort((a,b)=>a-b).map(k=>best[k]);
      if(!res.length&&bm&&bm!=='(none)')res.push({move:bm,pv:[bm],cp:0,mate:null});
      return res;
    },
    // como en la calibración de UCI_Elo: reloj de 60 s + 0,6 s por jugada
    async bestmoveClock(fen,wtime,btime,inc){await cmd('setoption name MultiPV value 1');await cmd(`position fen ${fen}`);const out=await cmd(`go wtime ${Math.max(50,Math.round(wtime))} btime ${Math.max(50,Math.round(btime))} winc ${inc} binc ${inc}`,true);return out.find(l=>l.startsWith('bestmove')).split(' ')[1]},
    async bestmove(fen,ms){await cmd('setoption name MultiPV value 1');await cmd(`position fen ${fen}`);const out=await cmd(`go movetime ${ms}`,true);return out.find(l=>l.startsWith('bestmove')).split(' ')[1]},
    quit(){eng.terminate()}
  };
  return api;
}
// valor comparable de una línea (centipeones; mates muy grandes)
const score=l=>l.mate!=null?(l.mate>0?100000-l.mate*100:-100000-l.mate*100):l.cp;
module.exports={createSF,score};
