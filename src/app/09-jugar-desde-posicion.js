// ---------- jugar desde una posición ----------
function fenError(f,end){
  const p=f.trim().split(/\s+/);if(!p[0])return 'Pega un FEN.';
  const rows=p[0].split('/');if(rows.length!==8)return 'El FEN debe tener 8 filas separadas por «/».';
  for(const r of rows){let n=0;for(const ch of r){if(/[1-8]/.test(ch))n+=+ch;else if(/[prnbqkPRNBQK]/.test(ch))n++;else return `Carácter no válido: «${ch}».`}if(n!==8)return 'Cada fila tiene que sumar 8 casillas.'}
  if(p.length<2)return 'Falta indicar quién mueve: «w» (blancas) o «b» (negras).';
  if(!/^[wb]$/.test(p[1]))return 'Quién mueve debe ser «w» (blancas) o «b» (negras).';
  return withSaved(()=>{setPos(f);
    if(B.filter(x=>x==='K').length!==1||B.filter(x=>x==='k').length!==1)return 'Tiene que haber exactamente un rey de cada color.';
    for(let i=0;i<8;i++)if(/[pP]/.test(B[i]||'')||/[pP]/.test(B[56+i]||''))return 'No puede haber peones en la primera ni en la última fila.';
    if(inCheck(T==='w'?'b':'w'))return 'El bando que no mueve está en jaque: esa posición es imposible.';
    if(!end&&!legal().length)return inCheck(T)?'Esa posición ya es jaque mate.':'Esa posición ya es tablas por ahogado.';
    return null})}
function playFrom(fen,side,label){
  if(!tourLeave())return false;
  abandon();
  cancel();clk=null;tab='play';act=null;gameExam=0;setHash('');
  loadStart(fen);pc=side;liveMsg=null;livePre=null;
  if(!(B[60]==='K'&&B[63]==='R'))CS&=~1;if(!(B[60]==='K'&&B[56]==='R'))CS&=~2;if(!(B[4]==='k'&&B[7]==='r'))CS&=~4;if(!(B[4]==='k'&&B[0]==='r'))CS&=~8;
  if(EP>=0&&(B[EP]||(T==='w'?!(EP>=16&&EP<24&&B[EP+8]==='p'):!(EP>=40&&EP<48&&B[EP-8]==='P'))))EP=-1;keys=[key()];
  game=newRecord(PROF[prof].elo,toFen(),0);game.from={fen:toFen(),side,label:label||'una posición'};
  render();window.scrollTo({top:0,behavior:'smooth'});if(T!==pc)engineMove();else livePreStart()}

