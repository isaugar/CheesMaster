// ---------- reescribe la historia: juegas el bando que perdió una partida famosa, desde su error decisivo ----------
// hp (en GM) es la media jugada en la que el perdedor cometió el error que más le costó (calculado con Stockfish en build_historia.js).
const HIST_LV=[[1600,'Suave'],[2000,'Fuerte'],[2600,'Maestro']];
let histLv=store.get('histLv',2000),histB=store.get('histB',{});if(!HIST_LV.some(l=>l[0]===histLv))histLv=2000;if(!histB||typeof histB!=='object')histB={};
const HISTC={};
function histR(id){if(HISTC[id])return HISTC[id];const p=String(id).split(':'),g=GM.find(x=>x.id===p[1]);if(!g)return null;
  const win=g.res==='1-0'?g.w:g.b;
  return HISTC[id]={id,n:win,elo:+p[2]||2000,tag:'Reescribe la historia',c:'#5d4037',sty:null,bk:[],hist:g.id,
    s:{hi:[`Soy ${win}. Esta partida ya la gané una vez.`],cap:['Como en la partida original.','Esto ya lo viví.'],lost:['Esto no pasó en la partida original…'],
     win:['La historia se repite.'],lose:['Estás cambiando la historia.'],endW:['La historia se repite.'],endL:['Has cambiado la historia. Bien jugado.'],draw:['Tablas… eso no lo cuentan los libros.']}}}
const histLoser=g=>g.res==='1-0'?'b':'w',histLN=g=>g.res==='1-0'?g.b:g.w;
function histList(){cancel();clk=null;tab='reto';setHash('historia');loadStart();pc='w';act={type:'hist'};render()}
function histStart(id){const g=GM.find(x=>x.id===id);if(!g||g.hp==null)return;
  const fen=withSaved(()=>{setPos(START_FEN);for(let i=0;i<g.hp;i++){const m=uciMove(g.mv[i]);if(!m)break;make(m)}return toFen().replace(/ \d+$/,' '+(Math.floor(g.hp/2)+1))});
  if(playFrom(fen,histLoser(g),`«${g.t}»`)===false)return;game.riv='h:'+g.id+':'+histLv;game.opp=histLv;game.hist=g.id;rivSay('hi',1);render()}
function histRealSan(g){return withSaved(()=>{setPos(START_FEN);for(let i=0;i<g.hp;i++){const m=uciMove(g.mv[i]);if(!m)return'?';make(m)}const m=uciMove(g.mv[g.hp]);return m?san(m,legal()):'?'})}
function histPanel(){
  const RES={w:['¡Ganada!','up'],d:['Salvada','up'],l:['Perdida','down']};
  let x=`<button class="back" data-a="histx">← Volver a los desafíos</button><h2>Reescribe la historia</h2>
    <p class="ln">Doce partidas famosas, justo antes del error que decidió cada una. Juegas en el lugar del que perdió, contra Stockfish en el papel del ganador. ¿Lo habrías hecho mejor?</p>
    <p class="lab">Fuerza del ganador</p><div class="seg" id="segHist">${HIST_LV.map(([e,t])=>`<button data-a="histlv" data-v="${e}" class="${histLv===e?'on':''}">${t} · ${e}</button>`).join('')}</div><div class="hlist">`;
  for(const g of GM){if(g.hp==null)continue;const b=histB[g.id],L=histLoser(g);
    x+=`<div class="hcard"><div><b>${g.t}</b><span class="sub">${g.w} – ${g.b} · ${g.y}</span>
      <span class="sub">Juegas con ${L==='w'?'blancas':'negras'} desde la jugada ${Math.floor(g.hp/2)+1}, contra ${L==='w'?g.b:g.w}.</span></div>
      ${b?`<span class="hres ${RES[b][1]}">${RES[b][0]}</span>`:''}<button class="btn" data-a="histgo" data-id="${g.id}">Jugar</button></div>`}
  return x+'</div>'}
