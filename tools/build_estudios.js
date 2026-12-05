// Comprueba los estudios con Stockfish: legalidad, resultado y que cada jugada tuya sea la única buena.
// Con auto:1 la línea se alarga con la mejor defensa y la jugada única mientras no haya duales (hasta que la victoria es clara).
const fs=require('fs'),C=require('./chess'),{createSF,score}=require('./sf'),G=C.G;
const S=require('./estudios_src');
const toU=s0=>{let s=s0.replace(/[+#!?x]/g,''),pr='';const q=s.match(/=?([QRBN])$/);if(q&&/[a-h][18]=?[QRBN]$/.test(s)){pr=q[1];s=s.replace(/=?[QRBN]$/,'')}
  const pc=/^[KQRBN]/.test(s)?s[0]:'P';if(pc!=='P')s=s.slice(1);const to=s.slice(-2),dis=s.slice(0,-2);
  const L=G.legal().filter(m=>{const P=G.B[m.f].toUpperCase();const fr=C.sqn(m.f);return P===pc&&C.sqn(m.t)===to&&(!pr||(m.pr&&m.pr.toUpperCase()===pr))&&(!m.pr||pr)&&[...dis].every(ch=>fr.includes(ch))});
  if(L.length!==1)throw new Error('SAN '+s0+' ('+L.length+') en '+C.getFen());return C.uci(L[0])};
(async()=>{
  const sf=await createSF().init();const out=[];
  for(const e of S){
    C.setFen(e.fen);const me=G.T,sol=[];let notes=[],ok=true;
    const moves=e.san.split(/\s+/);
    const good=l=>e.obj==='win'?(l.mate>0||(l.mate==null&&l.cp>=250)):(l.mate==null?l.cp>=-60:l.mate>0);
    const check=async(fen)=>{const L=await sf.analyse(fen,{depth:30,movetime:6000,multipv:4});return L};
    let i=0;
    for(;;){
      const fen=C.getFen(),mine=G.T===me;let u=null;
      if(i<moves.length)u=toU(moves[i]);
      if(mine){
        if(!G.legal().length)break;
        const L=await check(fen),G1=L.filter(good);
        if(!u){ // alargar
          if(!e.auto||G1.length!==1||sol.length>=40)break;
          if(e.obj==='win'&&L[0].mate!=null&&L[0].mate<=1){u=L[0].move}else u=L[0].move;
        }
        const mine1=L.find(l=>l.move===u);
        const alts=G1.filter(l=>l.move!==u).map(l=>l.move+'('+(l.mate!=null?'#'+l.mate:l.cp)+')');
        notes.push(`${moves[i]||u}: ${mine1?(mine1.mate!=null?'#'+mine1.mate:mine1.cp):'?'}${alts.length?' DUAL '+alts.join(' '):''}`);
        if(!mine1||!good(mine1)){ok=false;notes.push('✗ NO MANTIENE');}
        if(alts.length&&i>=moves.length)break; // al alargar, parar antes del primer dual
      }else if(!u){const L=await check(fen);if(!L.length)break;u=L[0].move}
      C.play(u);sol.push(u);i++;
      if(i>=moves.length&&!e.auto&&!mine)break;
      if(i>=moves.length&&!e.auto)break;
      if(!G.legal().length)break;
    }
    const fin=await sf.analyse(C.getFen(),{movetime:4000});
    console.log(`\n${e.id} ${ok?'✓':'✗'} plies ${sol.length} final ${fin[0]?(fin[0].mate!=null?'#'+fin[0].mate:fin[0].cp):'fin'}\n  `+notes.join('\n  '));
    out.push({...e,sol});
  }
  fs.writeFileSync(__dirname+'/estudios_check.json',JSON.stringify(out,null,1));sf.quit();
})();
