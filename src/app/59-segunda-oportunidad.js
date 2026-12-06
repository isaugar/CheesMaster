// ---------- segunda oportunidad: vuelve al momento en que se te escapó una victoria ----------
// En tus partidas analizadas busca la primera jugada tuya que bajó una ventaja ganadora (≥ +3) a menos de +1,2
// en una partida que no ganaste. Juegas desde ahí contra la máquina, con tu nivel actual.
let sopP=store.get('sop',{});
function sopFind(g){
  if(!g||g.from||g.var||g.res==='w'||!g.an||!g.an.done||!g.an.cls)return null;const ev=g.an.ev,cls=g.an.cls;let P;try{P=gamePos(g)}catch(e){return null}
  for(let i=0;i<g.moves.length;i++){if(!P[i]||P[i].T!==g.pc||!ev[i]||!ev[i+1])continue;
    const a=cpOf(ev[i].s),b=-cpOf(ev[i+1].s);
    if(a>=300&&b<120&&cls[i]&&(cls[i].c==='grave'||cls[i].c==='error')){
      const f=P[i].fen.split(' '),n=+f[5]||Math.floor(i/2)+1;let s='';try{s=(g.sans&&g.sans[i])||withSaved(()=>{setPos(P[i].fen);const L=legal(),m=uciMove(g.moves[i]);return m?san(m,L):g.moves[i]})}catch(e){s=g.moves[i]}
      return{i,fen:P[i].fen,ev:a,n,san:(g.pc==='b'?n+'… ':n+'. ')+s}}}
  return null}
const sopEv=cp=>cp>=1000?'ganando':(cp>=0?'+':'−')+(Math.abs(cp)/100).toFixed(1).replace('.',',');
function sopList(){return games.filter(g=>sopFind(g))}
function sopGo(id){const g=games.find(x=>String(x.id)===String(id)),S=sopFind(g);if(!S){toast('Esa partida ya no está.');return}
  if(playFrom(S.fen,g.pc,`la jugada ${S.n} de tu partida contra ${gOppL(g)}`)===false)return;game.sop=g.id;render()}
function sopResult(res,clean){const id=game.sop,won=res==='w'&&clean,first=won&&!sopP[id];
  if(won){sopP[id]=today();store.set('sop',sopP)}if(first)rpgGain(40,'Segunda oportunidad');game.sopEnd={won,res,first}}
function sopCard(){
  const L=sopList();if(!L.length)return'';const n=L.filter(g=>sopP[g.id]).length;
  return `<article class="card"><h2>Segunda oportunidad</h2><p class="sub">Partidas en las que tuviste la victoria en la mano y se te escapó. Vuelve a ese momento y gánala esta vez${n?` · ${n} de ${L.length} recuperadas`:''}.</p><div class="topics" style="margin-top:10px">${L.slice(0,8).map(g=>{const S=sopFind(g),ok=sopP[g.id];
    return `<button class="topic${ok?' hecho':''}" data-a="sop" data-v="${g.id}"><span class="tick">${ok?'✓':'↺'}</span><span class="tt">Contra ${gOppL(g)} · jugada ${S.n}<small>${ok?'Recuperada. Puedes volver a jugarla.':`Ibas ${sopEv(S.ev)} y jugaste ${S.san}`}</small></span></button>`}).join('')}</div></article>`}
