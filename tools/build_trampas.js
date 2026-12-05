// Comprueba las trampas con Stockfish y prepara trampas.json
const fs=require('fs'),C=require('./chess'),{createSF}=require('./sf'),G=C.G;
const S=require('./trampas_src');
const toU=s0=>{let s=s0.replace(/[+#!?x]/g,''),pr='';const q=s.match(/=?([QRBN])$/);if(q&&/[a-h][18]=?[QRBN]$/.test(s)){pr=q[1];s=s.replace(/=?[QRBN]$/,'')}
  if(s==='O-O'||s==='O-O-O'){const L=G.legal().filter(m=>m.fl===(s==='O-O'?3:4));return C.uci(L[0])}
  const pc=/^[KQRBN]/.test(s)?s[0]:'P';if(pc!=='P')s=s.slice(1);const to=s.slice(-2),dis=s.slice(0,-2);
  const L=G.legal().filter(m=>{const P=G.B[m.f].toUpperCase();const fr=C.sqn(m.f);return P===pc&&C.sqn(m.t)===to&&(!pr||(m.pr&&m.pr.toUpperCase()===pr))&&(!m.pr||pr)&&[...dis].every(ch=>fr.includes(ch))});
  if(L.length!==1)throw new Error('SAN '+s0+' ('+L.length+') en '+C.getFen());return C.uci(L[0])};
const sc=l=>l.mate!=null?(l.mate>0?10000-l.mate:-10000-l.mate):l.cp;
(async()=>{const sf=await createSF().init(),out=[];
 for(const t of S){C.setFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');const san=t.san.split(' '),u=[];let pre=null,notes=[];
  for(let i=0;i<san.length;i++){
    if(i===t.bl){pre=C.getFen();const L=await sf.analyse(pre,{depth:20,movetime:3000,multipv:8});const best=sc(L[0]);
      const safe=L.filter(l=>sc(l)>=best-80&&sc(l)>-150).map(l=>l.move);const mv=toU(san[i]);const bad=L.find(l=>l.move===mv);
      notes.push(`error ${san[i]}: best ${L[0].move} ${best} · seguras ${safe.join(',')} · el error vale ${bad?sc(bad):'<multipv'}`);t.safe=safe;t.best=L[0].move}
    if(i>t.bl&&((i-t.bl)%2===1)){const L=await sf.analyse(C.getFen(),{depth:20,movetime:2500,multipv:3});const mv=toU(san[i]);const me=L.find(l=>l.move===mv);
      notes.push(`castigo ${san[i]}: ${me?sc(me):'¿?'} mejor ${L[0].move} ${sc(L[0])}${L[1]?` 2ª ${L[1].move} ${sc(L[1])}`:''}`)}
    u.push(toU(san[i]));C.play(u[u.length-1])}
  const F=await sf.analyse(C.getFen(),{movetime:2000});const f=F[0]?sc(F[0]):'fin';
  console.log(`\n${t.id} final ${f} (para quien mueve)\n  `+notes.join('\n  '));
  out.push({id:t.id,n:t.n,ap:t.ap,lado:t.lado,u,bl:t.bl,pre,safe:t.safe,best:t.best})}
 fs.writeFileSync(__dirname+'/trampas_check.json',JSON.stringify(out,null,1));sf.quit()})();
