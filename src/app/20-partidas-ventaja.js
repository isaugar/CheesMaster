// ---------- partidas con ventaja: Stockfish sin límite, pero empieza sin algunas piezas ----------
const ODDS=[['qr','la dama y una torre','Sin dama ni torre'],['q','la dama','Sin dama'],['rn','una torre y un caballo','Sin torre ni caballo'],['r','una torre','Sin torre'],['n','un caballo','Sin caballo'],['p','un peón','Sin peón']];
const ODDS_R=ODDS.map(([k,l,t],i)=>({id:'odds:'+k,n:'Stockfish',elo:3190,tag:t,c:'#1b1b1b',boss:1,sty:null,bk:[],odds:k,lab:l,
  d:`Stockfish al máximo, pero empieza sin ${l}. Si le ganas, la ventaja baja a la siguiente.`,
  s:{hi:[`Te doy ${l} de ventaja. Aun así, pienso ganar.`],cap:['Una pieza menos de diferencia.','La ventaja se te va escapando.'],lost:['Bien cambiado: así se aprovecha una ventaja.'],
   win:['Tanta ventaja y ya la has perdido.'],lose:['Así se juega con ventaja: cambia piezas y simplifica.'],endW:['Con ventaja también hay que saber ganar. Repasa la partida.'],
   endL:['¡Me has ganado! La próxima vez, con menos ventaja.'],draw:['Tablas. Con tanta ventaja, se podía ganar.']}}));
const ODDSM=Object.fromEntries(ODDS_R.map(r=>[r.id,r]));
const oddsBeat=i=>rivRec(ODDS_R[i]).w>0,oddsOpen=i=>i===0||oddsBeat(i-1);
function oddsSel(){let i=ODDS_R.findIndex(r=>r.id===rivSt.osel);if(i<0||!oddsOpen(i)){i=ODDS_R.findIndex((r,k)=>oddsOpen(k)&&!oddsBeat(k));if(i<0)i=ODDS_R.length-1}return ODDS_R[i]}
// posición inicial sin las piezas de la máquina (color mc): torre y caballo del flanco de dama, peón f
const ODDS_SQ={q:['d8','d1'],r:['a8','a1'],n:['b8','b1'],p:['f7','f2']};
function oddsFen(k,mc){const b=START_FEN.split(' ')[0].split('/').map(r=>r.replace(/\d/g,d=>'1'.repeat(+d)).split(''));let cs='KQkq';
  for(const x of k){const sq=ODDS_SQ[x][mc==='b'?0:1],c='abcdefgh'.indexOf(sq[0]),r=8-+sq[1];b[r][c]='1';if(x==='r')cs=cs.replace(mc==='b'?'q':'Q','')}
  return b.map(r=>r.join('').replace(/1+/g,m=>m.length)).join('/')+` w ${cs||'-'} - 0 1`}
const oddsMiss=(k,mc)=>{const L=k.split('').map(x=>`${{q:'la dama',r:'la torre',n:'el caballo',p:'el peón'}[x]}${mc?` de ${ODDS_SQ[x][mc==='b'?0:1]}`:''}`);return(L.length>1?'Le faltan ':'Le falta ')+(L.length>1?L.slice(0,-1).join(', ')+' y '+L[L.length-1]:L[0])};
function oddsCard(){
  const S=oddsSel(),i=ODDS_R.indexOf(S),x=rivRec(S),mc=cfgPc==='r'?null:cfgPc==='w'?'b':'w',n=ODDS_R.filter((r,k)=>oddsBeat(k)).length;
  let h=`<div class="rhd"><b>Con ventaja</b><span>${n} de ${ODDS_R.length} superadas</span></div>
    <div class="rsel">${rivAv(S,'rav-l')}<div><h3>Stockfish <small>sin límite</small></h3><span class="rtag">${S.tag}</span></div>
    <p class="rd">${S.d}</p><p class="rd">${oddsMiss(S.odds,mc)}.</p><p class="rd"><b>Consejo:</b> con ventaja, cambia piezas (no peones): cuantas menos queden, más pesa la diferencia.</p>
    ${x.w+x.d+x.l?`<p class="rd">Así: ${pl2(x.w,'victoria','victorias')}, ${pl2(x.d,'empate','empates')} y ${pl2(x.l,'derrota','derrotas')}.</p>`:''}</div>
    <button class="btn pri wide" data-a="rivgo">Jugar este reto</button><div class="olist">`;
  ODDS_R.forEach((R,k)=>{const op=oddsOpen(k),r=rivRec(R),mk=r.c?'★':r.w?'✓':'';
    h+=`<button data-a="osel" data-id="${R.id}" class="${R===S?'on':''}"${op?'':' disabled'} aria-label="${R.tag}${op?'':', bloqueada'}${r.w?', superada':''}"><span>${R.tag}</span>${mk?`<b class="omk">${mk}</b>`:''}</button>`});
  return h+`</div><p class="note" style="margin:0 0 14px">Empiezas con ${ODDS[0][1]} de ventaja; cada victoria te sube a un reto más difícil. No cuenta para tu Elo.</p>`}
const rivName=()=>{const R=rivOf();return R?R.n:'La máquina'};
const rivOver=t=>{const R=rivOf();if(!R||!t)return t;const n=/^Tu /.test(R.n)?'t'+R.n.slice(1):R.n;return t.replace('Gana la máquina','Gana '+n).replace('¡A la máquina se le acabó el tiempo!',`¡A ${n} se le acabó el tiempo!`)};
const rivAv=(R,cl)=>`<i class="rav${cl?' '+cl:''}${R.boss?' boss':''}" style="background:${R.c}" aria-hidden="true">${R.n[0]}</i>`;
function rivCard(){const tb=['clon','odds','tour'].includes(rivSt.tab)?rivSt.tab:'liga';
  return `<div class="seg" id="segRivT" style="margin-bottom:12px"><button data-a="rivtab" data-v="liga" class="${tb==='liga'?'on':''}">Liga</button><button data-a="rivtab" data-v="clon" class="${tb==='clon'?'on':''}">Clones</button><button data-a="rivtab" data-v="odds" class="${tb==='odds'?'on':''}">Ventaja</button><button data-a="rivtab" data-v="tour" class="${tb==='tour'?'on':''}">Torneo</button></div>`+(tb==='clon'?cloneCard():tb==='odds'?oddsCard():tb==='tour'?tourCard():leagueCard())}
function leagueCard(){
  const S=rivSel(),n=rivBeatN(),x=rivRec(S),i=RIV.indexOf(S);
  let h=`<div class="rhd"><b>Liga de rivales</b><span>${n} de ${RIV.length} vencidos</span></div>
    <div class="rsel">${rivAv(S,'rav-l')}<div><h3>${S.n} <small>${S.elo} Elo</small></h3><span class="rtag">${S.tag}</span></div>
    <p class="rq">«${S.s.hi[0]}»</p><p class="rd">${S.d}</p>${x.w+x.d+x.l?`<p class="rd">Contra ${S.n}: ${pl2(x.w,'victoria','victorias')}, ${pl2(x.d,'empate','empates')} y ${pl2(x.l,'derrota','derrotas')}.</p>`:''}</div>
    <button class="btn pri wide" data-a="rivgo">Jugar contra ${S.n}</button>
    <div class="rlist">`;
  RIV.forEach((R,k)=>{const op=rivOpen(k),r=rivRec(R),mk=r.c?'★':r.w?'✓':'';
    h+=`<button data-a="rivsel" data-id="${R.id}" class="${R===S?'on':''}"${op?'':' disabled'} ><span class="vh">${R.n} ${R.elo} Elo${op?'':', bloqueado'}${r.c?', vencido sin ayudas':r.w?', vencido':''}</span>${rivAv(R,'')}${mk?`<span class="rmk" aria-hidden="true">${mk}</span>`:''}${op?'':'<svg class="rlk" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor"/></svg>'}<span aria-hidden="true">${R.n}</span><small aria-hidden="true">${R.elo}</small></button>`});
  h+=`</div><p class="note" style="margin:0 0 14px">Gana a un rival para desbloquear el siguiente. ✓ vencido · ★ vencido sin pistas ni deshacer. Los rivales hasta tu Elo están abiertos desde el principio.</p>`;
  return h}
const isDuo=()=>!act&&!!(game&&game.duo);
const colN=c=>c==='w'?'blancas':'negras';
const boardBottom=()=>act&&act.type==='amz'&&act.me?act.me:isDuo()&&!duoRot&&tab==='play'?'w':pc;
const liveOn=()=>live&&!gameExam&&!act&&!(game&&(game.duo||game.var||game.jefe));
