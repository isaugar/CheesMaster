// ---------- ejercicios, exámenes y desafíos ----------
function startEx(o){cancel();clk=null;act=Object.assign({type:'ej',i:0,res:[]},o);exLoad(0)}
function exLoad(i){
  cancel();act.i=i;const e=act.list[i];loadStart(e.fen);
  pc=e.om?(T==='w'?'b':'w'):T;
  Object.assign(act,{k:0,alt:false,altOk:null,tries:0,hinted:false,shown:false,st:e.om?'intro':'ask',msg:'',delta:null,rated:act.kind==='reto'&&(act.norate||act.puz.id in pst.seen)});
  render();
  if(e.om)later(()=>{const m=uciMove(e.om);if(m)applyMove(m);act.st='ask';render()},act.kind==='rush'?380:750)}
