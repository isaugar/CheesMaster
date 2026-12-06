// ---------- reloj ----------
const TCS=[[0,0],[180,2],[300,0],[600,0],[900,10]];
let tcI=store.get('tc',0);if(!TCS[tcI])tcI=0;
let clk=null; // {w,b: ms que quedan, inc, run: bando cuyo reloj corre, last: momento en que empezó a correr}
const tcName=i=>TCS[i][0]?`${TCS[i][0]/60}+${TCS[i][1]}`:'Sin reloj';
const clkRem=c=>!clk?0:clk[c]-(clk.run===c?Date.now()-clk.last:0);
function clkMove(mover){ // se llama justo después de una jugada de «mover»
  if(!clk||over&&clk.run==null)return;const now=Date.now();
  if(clk.run===mover){clk[mover]-=now-clk.last;clk[mover]+=clk.inc}
  clk.run=over?null:(mover==='w'?'b':'w');clk.last=now}
const fmtClk=ms=>{ms=Math.max(0,ms);if(ms<10000)return(ms/1000).toFixed(1).replace('.',',');const t=Math.ceil(ms/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const hasMate=c=>{const P=B.filter(p=>p&&cOf(p)===c&&p.toLowerCase()!=='k');return P.some(p=>'pqr'.includes(p.toLowerCase()))||P.length>=2};
function clkTick(){
  if(!clk||over||act||tab!=='play')return;
  for(const c of['w','b']){const el=$(c===boardBottom()?'clkMe':'clkOp');if(!el)continue;const r=clkRem(c);
    el.querySelector('b').textContent=fmtClk(r);el.classList.toggle('on',clk.run===c);el.classList.toggle('low',r<20000)}
  const c=clk.run;if(c&&clkRem(c)<=0){
    clk[c]=0;clk.run=null;cancel();busy=false;const other=c==='w'?'b':'w';
    if(isDuo())over=!hasMate(other)?`Tablas: se acabó el tiempo de las ${colN(c)}, pero las ${colN(other)} no tienen material para dar mate.`:`Se acabó el tiempo de las ${colN(c)}. Ganan las ${colN(other)}.`;
    else over=!hasMate(other)?(c===pc?'Tablas: se te acabó el tiempo, pero la máquina no tiene material para darte mate.':'Tablas: a la máquina se le acabó el tiempo, pero no tienes material para darle mate.')
      :(c===pc?'Se te acabó el tiempo. Gana la máquina.':'¡A la máquina se le acabó el tiempo! Has ganado.');
    if(over.indexOf('Has ganado')>=0)evalW=pc==='w'?MATE:-MATE;else if(over.indexOf('Gana la máquina')>=0)evalW=pc==='w'?-MATE:MATE;
    recordGame();sfx('end');render()}}
setInterval(clkTick,100);

