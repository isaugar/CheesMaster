// ---------- tu resumen del ajedrez: diapositivas al estilo «Wrapped» con tus datos ----------
let wrapS=null,wrapI=0,wrapT=0;
const WRAP_BG=['#3b2f7a','#0f5c4d','#7a2f3b','#1f4e79','#6d4c41','#2e7d32','#8e3b5f','#00606b','#5b3f8c','#9a4f12','#263238','#4a3b8f','#1b5e20'];
const fmtD=d=>{const p=String(d||'').split('-');if(p.length<3)return d||'';const M=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];return `${+p[2]} de ${M[+p[1]-1]} de ${p[0]}`};
const wrapOpp=g=>g.rivN?escH(g.rivN):'la máquina';
function wrapData(){
  const G=games.filter(g=>g.moves&&g.moves.length),tot=coach.w+coach.d+coach.l,S=[],PN={p:['El peón','peón'],n:['El caballo','caballo'],b:['El alfil','alfil'],r:['La torre','torre'],q:['La dama','dama'],k:['El rey','rey']};
  const first=[...G.map(g=>g.date),...(coach.eh||[]).map(x=>x.d)].filter(x=>typeof x==='string'&&/^\d+-\d+-\d+$/.test(x)).sort((a,b)=>dnum(a)-dnum(b))[0];
  S.push({k:'intro',big:'Tu ajedrez',t:'en Cheesmaster',s:first?`Desde el ${fmtD(first)}. Toca para seguir.`:'Toca para seguir.'});
  if(tot)S.push({k:'part',big:pl2(tot,'partida','partidas'),t:`+${coach.w} =${coach.d} −${coach.l}`,s:`Ganas el ${Math.round(100*coach.w/tot)} % de tus partidas.`,sh:`${pl2(tot,'partida','partidas')} (+${coach.w} =${coach.d} −${coach.l})`});
  const H=(coach.eh||[]).filter(x=>x&&typeof x.e==='number');
  if(coach.elo!=null&&H.length>=2){const e0=H[0].e,pk=Math.max(...H.map(x=>x.e)),df=coach.elo-e0;S.push({k:'elo',big:`${coach.elo}`,t:'de Elo',s:`Empezaste con ${e0}: ${df>=0?'+':''}${df}. Tu máximo: ${pk}.`,sh:`Elo ${coach.elo} (máximo ${pk})`})}
  if(rpg&&rpg.xp>0){const L=rpgLv().lv,n=Object.keys(rpg.jefes).length;S.push({k:'lv',big:`Nivel ${L}`,t:rpgTitle(),s:`${fmtN(rpg.xp)} puntos de experiencia${n?` y ${pl2(n,'región conquistada','regiones conquistadas')}`:''}.`,sh:`Nivel ${L} (${rpgTitle()})`})}
  // apertura favorita
  const op={};for(const g of G){if(g.start)continue;const o=openingOf(g.moves.slice(0,10));if(!o)continue;const x=op[o]||(op[o]={n:0,p:0});x.n++;x.p+=g.res==='w'?1:g.res==='d'?.5:0}
  const fo=Object.entries(op).sort((a,b)=>b[1].n-a[1].n)[0];if(fo&&fo[1].n>=2)S.push({k:'op',big:fo[0],t:'tu apertura',s:`La has jugado ${fo[1].n} veces y puntúas un ${Math.round(100*fo[1].p/fo[1].n)} %.`,sh:`Apertura favorita: ${fo[0]}`});
  // pieza favorita, jaques mate, mejor jugada y remontada (repasando tus partidas)
  const pc={},bestM={gap:0},mates=[],cb={d:0};let mine=0;
  withSaved(()=>{for(const g of G){try{setPos(g.start||START_FEN)}catch(e){continue}const an=g.an&&g.an.done?g.an:null;
    for(let i=0;i<g.moves.length;i++){const m=uciMove(g.moves[i]);if(!m)break;const my=T===g.pc;
      if(my){mine++;const t=m.p.toLowerCase();pc[t]=(pc[t]||0)+1;
        if(an&&an.ev[i]&&an.cls[i]&&an.cls[i].c==='mejor'&&an.ev[i].l&&an.ev[i].l.length>1){const L=an.ev[i].l.map(x=>x[1]).sort((a,b)=>b-a),gap=L[0]-L[1];if(gap>bestM.gap&&gap>=150&&Math.abs(L[0])<MATE-1000){bestM.gap=gap;bestM.san=san(m,legal());bestM.B=B.slice();bestM.f=m.f;bestM.t=m.t;bestM.g=g;bestM.n=Math.floor(i/2)+1}}
        if(an&&an.ev[i]&&(g.res==='w'||g.res==='d')){const s=an.ev[i].s;if(s<cb.d&&Math.abs(s)<MATE-1000){cb.d=s;cb.g=g}}}
      make(m)}
    if(g.res==='w'&&/Jaque mate/.test(g.why||''))mates.push(Math.ceil(g.moves.length/2))}});
  const fp=Object.entries(pc).sort((a,b)=>b[1]-a[1])[0];if(fp&&mine>=20)S.push({k:'pz',big:PN[fp[0]][0],t:'tu pieza favorita',s:`La has movido ${fp[1]} veces: el ${Math.round(100*fp[1]/mine)} % de tus jugadas.`,piece:fp[0],sh:`Pieza favorita: ${PN[fp[0]][1]}`});
  if(pst.n)S.push({k:'puz',big:pl2(pst.ok,'desafío resuelto','desafíos resueltos'),t:`de ${pst.n} intentados`,s:`Tu Elo de desafíos: ${pst.r}. Mejor racha: ${pst.best}.`,sh:`${pl2(pst.ok,'desafío resuelto','desafíos resueltos')}`});
  if(racha.best>=2)S.push({k:'racha',big:pl2(racha.best,'día','días'),t:'seguidos',s:'Tu mejor racha cumpliendo tu objetivo diario.',sh:`Racha de ${pl2(racha.best,'día','días')}`});
  if(bestM.san){const g=bestM.g;S.push({k:'best',big:bestM.san,t:'tu mejor jugada',s:`En la jugada ${bestM.n}, contra ${wrapOpp(g)} (${fmtD(g.date)}): la única que ganaba.`,board:bestM.B,hl:[bestM.f,bestM.t],pc:g.pc,sh:`Mejor jugada: ${bestM.san}`})}
  if(cb.g&&cb.d<=-300){const g=cb.g;S.push({k:'rem',big:'La gran remontada',t:`ibas ${fmtEval(cb.d)}`,s:`Contra ${wrapOpp(g)} (${fmtD(g.date)}) estabas perdido y acabaste ${g.res==='w'?'ganando':'con tablas'}.`,sh:`Mayor remontada: desde ${fmtEval(cb.d)}`})}
  if(mates.length)S.push({k:'mate',big:pl2(mates.length,'jaque mate','jaques mate'),t:mates.length===1?'dado':'dados',s:`El más rápido, en ${Math.min(...mates)} jugadas.`,sh:`${pl2(mates.length,'jaque mate dado','jaques mate dados')}`});
  const rv={};for(const g of G){if(!g.rivN||g.odds)continue;const x=rv[g.rivN]||(rv[g.rivN]={n:0,w:0,d:0,l:0});x.n++;x[g.res]++}
  const fr=Object.entries(rv).sort((a,b)=>b[1].n-a[1].n)[0];if(fr&&fr[1].n>=2){const x=fr[1];S.push({k:'rfav',big:escH(fr[0]),t:'tu rival favorito',s:`${pl2(x.n,'partida','partidas')} entre los dos: +${x.w} =${x.d} −${x.l}. ${x.w>x.l?'Le tienes tomada la medida.':x.w<x.l?'Todavía te la tiene jurada.':'Muy igualados.'}`,sh:`Rival favorito: ${escH(fr[0])}`})}
  const rb=rivBeatN(),tw=tourH.filter(h=>h.place===1).length;if(rb||tourH.length)S.push({k:'riv',big:`${rb} de ${RIV.length}`,t:'rivales de la liga vencidos',s:tourH.length?`Has jugado ${pl2(tourH.length,'torneo','torneos')}${tw?` y has ganado ${tw}`:''}.`:'Sigue subiendo en la liga.',sh:[rb?`${rb} de ${RIV.length} rivales vencidos`:'',tw?pl2(tw,'torneo ganado','torneos ganados'):tourH.length?pl2(tourH.length,'torneo jugado','torneos jugados'):''].filter(Boolean).join(' · ')});
  const nl=LOGROS.filter(L=>{try{return L[4]()>=L[5]}catch(e){return false}}).length;if(nl)S.push({k:'log',big:`${nl} de ${LOGROS.length}`,t:'logros',s:nl>=LOGROS.length/2?'¡Más de la mitad!':'Te quedan unos cuantos por conseguir.',sh:`${nl} de ${LOGROS.length} logros`});
  S.push({k:'fin',big:'¡Sigue así!',t:'tu resumen',s:'',sum:S.filter(x=>x.sh).map(x=>x.sh)});
  return S}
function wrapShareText(){const S=wrapS||wrapData(),L=S.filter(x=>x.sh).map(x=>'· '+x.sh.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'"));
  return `Mi ajedrez en Cheesmaster:\n${L.join('\n')}\nhttps://isaugar.github.io/CheesMaster/`}
let wrapRet=null;
function wrapOpen(){wrapS=wrapData();wrapI=0;wrapRet=document.activeElement;let o=$('wrapDlg');
  if(!o){o=document.createElement('div');o.id='wrapDlg';o.className='wrapdlg';o.tabIndex=-1;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Tu resumen del ajedrez');
    o.innerHTML='<div class="wrapbars" aria-hidden="true"></div><button class="wrapx" data-wrap="x" aria-label="Cerrar">✕</button><div class="wrapsl" aria-live="polite"></div><button class="wrapnav prev" data-wrap="prev" aria-label="Anterior"></button><button class="wrapnav next" data-wrap="next" aria-label="Siguiente"></button>';
    document.body.appendChild(o)}
  o.hidden=false;document.body.classList.add('wrapon');wrapShow();o.focus({preventScroll:true})}
function wrapClose(){clearTimeout(wrapT);const o=$('wrapDlg');if(o)o.hidden=true;document.body.classList.remove('wrapon');if(wrapRet&&wrapRet.isConnected)try{wrapRet.focus({preventScroll:true})}catch(e){}wrapRet=null}
function wrapGo(d){const n=wrapI+d;if(n<0)return;if(n>=wrapS.length){wrapClose();return}wrapI=n;wrapShow()}
function wrapMini(Bd,side,hl){let g='';for(let k=0;k<64;k++){const s=side==='b'?63-k:k,p=Bd[s];g+=`<i class="${((s>>3)+(s&7))&1?'d':''}${hl&&hl.includes(s)?' h':''}">${p?glyph(p):''}</i>`}return `<span class="simg wrapb">${g}</span>`}
function wrapShow(){const o=$('wrapDlg'),S=wrapS[wrapI];clearTimeout(wrapT);
  o.style.background=`linear-gradient(160deg,${WRAP_BG[wrapI%WRAP_BG.length]},#111)`;
  o.querySelector('.wrapbars').innerHTML=wrapS.map((_,i)=>`<i class="${i<wrapI?'done':i===wrapI?'cur':''}"><b></b></i>`).join('');
  o.querySelector('.wrapsl').innerHTML=`<div class="wrapin">${S.piece?`<span class="wrappc">${glyph(S.piece.toUpperCase())}</span>`:''}${S.board?wrapMini(S.board,S.pc,S.hl):''}
      <p class="wrapt">${S.k==='fin'?'Tu resumen':S.t}</p><h2 class="wrapbig">${S.big}</h2><p class="wraps">${S.s}</p>
      ${S.sum?`<ul class="wrapsum">${S.sum.map(x=>`<li>${x}</li>`).join('')}</ul><div class="wrapact"><button class="btn pri" data-wrap="share">Compartir</button><button class="btn" data-wrap="x">Cerrar</button></div>`:''}</div>`;
  if(S.k!=='fin')wrapT=setTimeout(()=>wrapGo(1),6000)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wrap]');if(!b)return;e.stopPropagation();const w=b.dataset.wrap;
  if(w==='x')wrapClose();else if(w==='prev')wrapGo(-1);else if(w==='next')wrapGo(1);
  else if(w==='share'){const t=wrapShareText();if(navigator.share)navigator.share({title:'Mi ajedrez en Cheesmaster',text:t}).catch(()=>{});else copyText(t,'Resumen copiado.','Tu resumen')}},true);
document.addEventListener('keydown',e=>{const o=$('wrapDlg');if(!o||o.hidden)return;if(e.key==='Escape')wrapClose();else if(e.key==='ArrowRight')wrapGo(1);else if(e.key==='ArrowLeft')wrapGo(-1)});
function wrapCard(){const tot=coach.w+coach.d+coach.l;if(tot<3&&pst.n<10)return'';
  return `<article class="card wrapcard"><h2>Tu resumen</h2><p class="sub">Tu ajedrez en diapositivas: partidas, Elo, tu apertura, tu pieza favorita, tu mejor jugada… listo para compartir.</p><div class="lact">${btn('wrap','Ver tu resumen',1)}</div></article>`}
