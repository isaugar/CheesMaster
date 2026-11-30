// Calibración de niveles: partidas entre perfiles. Uso: node ladder.js "400-600,600-800" 16
// Calibra los niveles «humanos» jugando partidas entre ellos y contra Stockfish limitado.
// Uso: PROFS='{"600":{...},"800":{...}}' node calibrar_niveles.js "600-800,800-1320" 20
// (los números que no están en PROFS se juegan con Stockfish a ese Elo)
const C=require('./chess');const G=C.G;
const {createSF}=require('./sf');
const P=JSON.parse(process.env.PROFS);
const pairs=process.argv[2].split(',').map(x=>x.split('-')),N=+process.argv[3]||16;
(async()=>{
 const sf=await createSF().init();let lim=-1;
 const move=async(e)=>{
   if(P[e]){const r=G.rootHuman(P[e])||G.root(1,100,0);return C.sqn(r.f)+C.sqn(r.t)+(r.pr?r.pr.toLowerCase():'')}
   if(lim!==e){await sf.opt('UCI_LimitStrength','true');await sf.opt('UCI_Elo',e);lim=e}
   const t0=Date.now(),u=await sf.bestmoveClock(C.getFen(),clock,clock,600);clock+=600-(Date.now()-t0);return u};
 let clock=60000;
 for(const [a,b] of pairs){let sa=0;const res=[];
  for(let g=0;g<N;g++){const W=g%2?b:a,Bk=g%2?a:b;C.setFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
   const keys={};let r=0.5;clock=60000;
   for(let ply=0;ply<240;ply++){
     const L=G.legal();if(!L.length){r=G.inCheck(G.T)?(G.T==='w'?0:1):0.5;break}
     if(G.HM>=100)break;const k=G.B.join(',')+G.T;keys[k]=(keys[k]||0)+1;if(keys[k]>=3)break;
     const rest=G.B.filter(p=>p&&p.toLowerCase()!=='k');if(!rest.length||(rest.length===1&&/[nbNB]/.test(rest[0])))break;
     const fen=C.getFen();const u=await move(G.T==='w'?+W:+Bk);C.setFen(fen);C.play(u)}
   const sA=W===a?r:1-r;sa+=sA;res.push(sA)}
  const S=sa/N,d=S<=0?-800:S>=1?800:Math.round(-400*Math.log10(1/S-1));
  console.log(`${a} vs ${b}: ${a} hace ${sa}/${N} → diferencia estimada ${d>0?'+':''}${d} Elo para ${a} (${res.join(' ')})`)}
 sf.quit()})();
