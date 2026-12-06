// ---------- final de partida: primero se ve el tablero; luego, el resultado (que se puede plegar) ----------
let endV={g:null,min:false,t:0,d:0},endFx=!/[?&]test\b/.test(location.search);
function endShow(){
  if(endV.g!==game){endV={g:game,min:false,t:Date.now(),d:endFx?(/mate|colina|jaque/i.test(over||'')?1800:700):0};if(endV.d)setTimeout(()=>{if(endV.g===game&&over)render()},endV.d+40)}
  return Date.now()-endV.t<endV.d?'wait':endV.min?'min':'full'}
