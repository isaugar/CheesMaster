// ---------- lección guiada ----------
function startLine(i,back){
  cancel();clk=null;const L=LES[i];loadStart(L.fen);pc=L.side;
  act={type:'line',li:i,step:0,note:L.intro,wrong:false,back:back||null};render();lineAuto()}
function lineAuto(){
  const L=LES[act.li];if(act.step>=L.mv.length||T===pc)return;
  busy=true;render();
  later(()=>{busy=false;const m=uciMove(L.mv[act.step][0]);if(m)lineDone(m);else render()},850)}
function lineDone(m){
  const L=LES[act.li];applyMove(m);act.note=L.mv[act.step][1];act.step++;act.wrong=false;
  if(act.step>=L.mv.length){doneLines[L.t]=1;saveLines();hoyAdd('learn');if(act.back){const tp=topicOf(act.back[0],act.back[1]);if(tp.tipo==='lecciones'&&tp.les.every(t=>doneLines[t])){prog.t[tp.id]=1;saveProg()}}}
  render();lineAuto()}
const lineExpected=()=>{const L=LES[act.li];return act.step<L.mv.length?uciMove(L.mv[act.step][0]):null};

