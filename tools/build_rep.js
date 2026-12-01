// Convierte rep_src.js (SAN) a rep.json (UCI), comprueba legalidad y coherencia,
// y revisa cada jugada con Stockfish. Uso: node build_rep.js [--sf] [--depth 14]
const C=require('./chess.js');const G=C.G;
const SRC=require('./rep_src.js');
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const posKey=()=>C.getFen().split(' ').slice(0,4).join(' ');
function sanToMove(san){
  let s=san.replace(/[+#!?]/g,'');const L=G.legal();
  if(s==='O-O'||s==='O-O-O')return L.find(m=>G.B[m.f].toLowerCase()==='k'&&Math.abs(m.t-m.f)===2&&(s==='O-O'?m.t>m.f:m.t<m.f));
  let pr=null;const pm=s.match(/=([QRBN])$/);if(pm){pr=pm[1];s=s.slice(0,-2)}
  const piece=/^[KQRBN]/.test(s)?s[0]:'P';if(piece!=='P')s=s.slice(1);
  const dest=s.slice(-2),dis=s.slice(0,-2).replace('x','');
  const c=L.filter(m=>C.sqn(m.t)===dest&&G.B[m.f].toUpperCase()===piece&&(!pr||(m.pr&&m.pr.toUpperCase()===pr))&&(!dis||C.sqn(m.f).includes(dis)));
  if(c.length!==1)throw new Error(`«${san}» ${c.length?'ambigua':'ilegal'} en ${C.getFen()}`);
  return c[0]}
const out=[],errs=[],checks=[];
for(const R of SRC){
  const map=new Map(),lines=[];
  for(const L of R.lines){
    C.setFen(START);const ucis=[];
    try{
      for(const san of L.m.split(/\s+/)){
        const k=posKey(),mine=G.T===R.side,m=sanToMove(san),u=C.uci(m);
        const node=map.get(k)||{my:null,opp:new Set()};map.set(k,node);
        if(mine){if(node.my&&node.my!==u)errs.push(`${R.id} «${L.n}»: en ${k} ya juegas ${node.my}, no ${u}`);node.my=u}else node.opp.add(u);
        checks.push({rid:R.id,line:L.n,fen:C.getFen(),u,san,mine});
        G.make(m);ucis.push(u)}
    }catch(e){errs.push(`${R.id} «${L.n}»: ${e.message}`)}
    if(R.side==='b'&&ucis[0]!==R.vs)errs.push(`${R.id} «${L.n}»: no empieza por ${R.vs}`);
    if(ucis.length%2!==(R.side==='w'?1:0))errs.push(`${R.id} «${L.n}»: debería acabar con una jugada tuya`);
    lines.push({n:L.n,m:ucis.join(' '),idea:L.idea})}
  out.push({id:R.id,side:R.side,vs:R.vs||null,name:R.name,desc:R.desc,lines})}
console.log('repertorios:',out.map(r=>`${r.id} ${r.lines.length} líneas`).join(' · '));
if(errs.length){console.log('ERRORES:\n'+errs.join('\n'));process.exit(1)}
require('fs').writeFileSync(require('path').join(__dirname,'rep.json'),JSON.stringify(out));
console.log('rep.json escrito');
if(!process.argv.includes('--sf'))process.exit(0);
(async()=>{
  const {createSF,score}=require('./sf.js');const sf=await (createSF()).init();
  const depth=+(process.argv[process.argv.indexOf('--depth')+1])||14,seen=new Set();let bad=0;
  for(const c of checks){
    const key=c.fen+' '+c.u;if(seen.has(key))continue;seen.add(key);
    const res=await sf.analyse(c.fen,{depth,multipv:4});const best=score(res[0]);
    const mineLine=res.find(r=>r.move===c.u);let s;
    if(mineLine)s=score(mineLine);
    else{C.setFen(c.fen);G.make(C.find(c.u));const r2=await sf.analyse(C.getFen(),{depth:depth-2});s=-score(r2[0])}
    const drop=best-s,lim=c.mine?60:150;
    if(drop>lim){bad++;console.log(`${c.mine?'TUYA ':'rival'} ${c.rid} «${c.line}» ${c.san}: pierde ${drop} cp (mejor ${res[0].move}, ${best})  ${c.fen}`)}}
  console.log(`revisadas ${seen.size} jugadas con Stockfish (profundidad ${depth}); dudosas: ${bad}`);sf.quit();process.exit(0)})();
