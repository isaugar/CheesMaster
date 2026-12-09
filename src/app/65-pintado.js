// ---------- pintado ----------
const xy=sq=>{let r=sq>>3,c=sq&7;if(boardBottom()==='b'){r=7-r;c=7-c}return[c+.5,r+.5]};
const glyph=p=>`<svg class="pc ${p<'a'?'w':'b'}" viewBox="3.5 2 38 38" aria-hidden="true"><use href="#pc-${p.toLowerCase()}"/></svg>`;
function canMove(){if(act&&act.type==='pp')return act.st==='run'&&!promo&&T==='w'&&!act.sqs;if(act&&(act.type==='cmb'||act.type==='hist'||act.type==='val'||act.type==='estr'))return false;
  if(act&&act.type==='exp')return!busy&&!over&&!promo;
  if(act&&act.type==='sim')return act.st==='run'&&act.boards[act.cur].st==='you'&&!over&&!promo&&T===pc;
  if(act&&act.type==='ana')return!busy&&!over&&!promo&&!act.draw;// en el análisis se mueven los dos bandos
  if(busy||over||promo)return false;if(T!==pc&&!(antWait&&!act))return false;if(!act)return true;if(act.type==='amz')return act.st==='mark'||act.st==='def';if(act.type==='vb')return act.st==='run'&&!act.shown&&act.mode!=='peligro';if(act.type==='rep')return act.st==='ask';if(act.type==='ej')return act.st==='ask';if(act.type==='prac')return act.st==='ask';if(act.type==='fin')return act.st==='ask';if(act.type==='gm')return act.st==='ask';if(act.type==='ana')return true;if(act.type==='vis')return false;if(act.type==='line')return act.step<LES[act.li].mv.length;return false}
// Piezas comidas: lo que falta de cada bando respecto a un juego completo (las coronaciones cuentan como peones que siguen vivos)
const CAPV={q:9,r:5,b:3,n:3,p:1},CAPN={q:['dama','damas'],r:['torre','torres'],b:['alfil','alfiles'],n:['caballo','caballos'],p:['peón','peones']};
function capInfo(){
  const n={w:{q:0,r:0,b:0,n:0,p:0},b:{q:0,r:0,b:0,n:0,p:0}},g=act?(act.type==='review'?act.g:null):tab==='play'?game:null,od=g&&g.odds||'',oc=g&&g.pc==='w'?'b':'w';
  for(const p of B)if(p&&!/k/i.test(p))n[p<'a'?'w':'b'][p.toLowerCase()]++;
  const lost={};for(const c of['w','b']){const k=n[c],STD={q:1,r:2,b:2,n:2,p:8};if(c===oc)for(const t of od)STD[t]--;let pr=0;const L={};for(const t of'qrbn'){pr+=Math.max(0,k[t]-STD[t]);L[t]=Math.max(0,STD[t]-k[t])}L.p=Math.max(0,STD.p-k.p-pr);lost[c]=L}
  const mat=c=>Object.keys(CAPV).reduce((a,t)=>a+n[c][t]*CAPV[t],0);
  return{lost,diff:mat('w')-mat('b')}}
function capOn(){return(tab==='play'&&!act)||!!(act&&(['review','ana','gm'].includes(act.type)||act.type==='sim'&&act.st!=='intro'))}
function capRow(side,ci){
  const o=side==='w'?'b':'w',L=ci.lost[o],adv=(side==='w'?1:-1)*ci.diff;let g='',d=[];
  for(const t of'pnbrq')if(L[t]){g+=`<span class="cg">${glyph(side==='w'?t:t.toUpperCase()).repeat(L[t])}</span>`;d.push(L[t]+' '+CAPN[t][L[t]>1?1:0])}
  const lab=(d.length?`Las ${colN(side)} han comido ${d.length>1?d.slice(0,-1).join(', ')+' y '+d[d.length-1]:d[0]}`:`Las ${colN(side)} aún no han comido nada`)+(adv>0?`; van ganando por ${adv}`:'');
  return`<span class="tray"${g?'':' hidden'} role="img" aria-label="${lab}" title="${lab}">${g}</span>${adv>0?`<b aria-hidden="true">+${adv}</b>`:''}`}
function renderCaps(){
  const on=capOn(),ci=on?capInfo():null;for(const id of['capOp','capMe']){const el=$(id);if(!el)continue;el.hidden=!on;if(!on)continue;
    const bb=boardBottom(),side=id==='capMe'?bb:(bb==='w'?'b':'w'),RR=id==='capOp'?(tab==='play'&&!act?rivOf():act&&act.type==='sim'&&act.boards?RIVM[act.boards[act.cur].rid]:null):null,h=(RR?`<span class="rvn">${rivAv(RR,'rav-s')}<b>${RR.n}</b><small>${RR.elo}</small></span>`:'')+capRow(side,ci);
    if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}}
function renderBoard(){
  const my=canMove(),L=my?legal():[],flip=boardBottom()==='b',last=moves[moves.length-1],fog=fogOn()?fogVis():null;
  const chk=inCheck(T)?kingSq(T):-1,tg=sel>=0?L.filter(m=>m.f===sel):[];
  const SYM={brillante:'!!',mejor:'!','':'✓',impre:'?!',error:'?',grave:'??'};
  let bq=null;if(!act&&tab==='play'&&liveOn()){for(let i=moves.length-1;i>=0;i--){const m=moves[i];if(cOf(m.p)===pc){if(m.mark!=null&&SYM[m.mark]!=null&&B[m.t]&&cOf(B[m.t])===pc)bq={sq:m.t,c:m.mark};break}}}
  let h='',cg='';const bTab=bFoc>=0?bFoc:sel>=0?sel:flip?11:52,bHad=!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#board [data-sq]'));
  for(let di=0;di<64;di++){
    const sq=flip?63-di:di,r=sq>>3,c=sq&7,fh=fog&&!fog.has(sq),p=fh&&B[sq]&&cOf(B[sq])!==pc?'':B[sq],t=tg.find(m=>m.t===sq);
    const cl='sq'+((r+c)&1?' d':'')+(fh?' fog':'')+(VR===2&&tab==='play'&&!act&&HILL.includes(sq)?' hill':'')+(last&&(last.f===sq||last.t===sq)&&!fh?' last':'')+(hint&&(hint.m.f===sq||(!hint.only&&hint.m.t===sq))?' hl':'')+(sq===sel?' sel':'')+(boom&&boom.sq.includes(sq)&&Date.now()-boom.t<700?' boom':'')+(sq===chk?' chk':'')+(t?' tg'+(p||t.fl===1?' cap':''):'')+(act&&act.type==='vb'?vbClass(sq):'')+(act&&act.type==='coord'?(act.flash&&act.flash.sq===sq&&Date.now()<act.flash.until?(act.flash.ok?' cok':' cbad'):'')+(act.st==='run'&&act.mode==='name'&&sq===act.target?' ctg':''):'');
    let co='';if(act&&act.type==='coord'){}else if((di>>3)===7)co+=`<span class="co f" aria-hidden="true">${'abcdefgh'[c]}</span>`;if((di&7)===0&&!(act&&act.type==='coord'))co+=`<span class="co r" aria-hidden="true">${8-r}</span>`;cg+=`<i class="${(r+c)&1?'d':''}${fh?' fog':''}">${co}</i>`;
    h+=`<button class="${cl}" data-sq="${sq}" tabindex="${sq===bTab?0:-1}" aria-label="${sqn(sq)}${p?' '+NAME[p.toLowerCase()]+(/[qr]/i.test(p)?(p<'a'?' blanca':' negra'):(p<'a'?' blanco':' negro')):''}">${p?glyph(p):''}${act&&act.type==='pp'&&act.stars.includes(sq)?'<span class="ppstar" aria-label="estrella">★</span>':''}${bq&&bq.sq===sq?`<span class="mk sym-${bq.c}" aria-label="${bq.c||'buena'}">${SYM[bq.c]}</span>`:''}</button>`}
  h+=`<div class="cog" aria-hidden="true">${cg}</div>`;
  udSync();const US=udOk()?uDr.sh:[];
  const AR=act&&act.type==='cmb'?cmbArrows():act&&act.type==='val'?valArrows():act&&act.type==='estr'?estrArrows():act&&act.type==='vb'?vbArrows():act&&act.type==='amz'?amzArrows():hint&&!hint.only?[{m:hint.m,c:'#2f6fed'}]:act&&act.type==='review'?act.arrows:act&&act.type==='fin'&&act.st==='warn'&&act.pend?[{m:act.pend,c:'#d0453a'}]:act&&act.type==='gm'&&act.fb&&act.fb.gm?[{m:act.fb.gm,c:'#8a8f98'}]:act&&act.type==='ana'?(anaEng&&act.lines&&act.lines[0]&&!over?[uciMove(act.lines[0].u)].filter(Boolean).map(m=>({m,c:'#2f6fed'})):[]).concat(((anaNode(act.path)||{}).sh||[]).filter(x=>x.f!==x.t).map(x=>({m:{f:x.f,t:x.t},c:x.c}))):act&&act.type==='vis'&&act.shown?[uciMove(act.ans)].filter(Boolean).map(m=>({m,c:act.pick===act.ans?'#2f9e44':'#2f6fed'})):[];
  const AR2=AR.concat(US.filter(x=>x.f!==x.t).map(x=>({m:{f:x.f,t:x.t},c:x.c})));
  const CI=(act&&act.type==='ana'?((anaNode(act.path)||{}).sh||[]).filter(x=>x.f===x.t):[]).concat(US.filter(x=>x.f===x.t));
  if(AR2.length||CI.length){h+='<svg class="arrow" viewBox="0 0 8 8" aria-hidden="true">';for(const c of CI){const[cx,cy]=xy(c.f);h+=`<circle cx="${cx}" cy="${cy}" r=".43" fill="none" stroke="${c.c}" stroke-opacity=".9" stroke-width=".08"/>`}for(const a of AR2){const[x1,y1]=xy(a.m.f),[x2,y2]=xy(a.m.t),dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;
    const ex=x2-ux*.18,ey=y2-uy*.18,bx=ex-ux*.42,by=ey-uy*.42,px=-uy*.27,py=ux*.27;
    h+=`<line x1="${x1+ux*.15}" y1="${y1+uy*.15}" x2="${bx}" y2="${by}" stroke="${a.c}" stroke-opacity=".88" stroke-width=".2" stroke-linecap="round"/><polygon points="${ex},${ey} ${bx+px},${by+py} ${bx-px},${by-py}" fill="${a.c}" fill-opacity=".88"/>`}h+='</svg>'}
  if(act&&act.type==='coord'&&act.st==='run'&&act.mode==='find')h+=`<div class="coordov" aria-live="polite">${sqn(act.target)}</div>`;
  if(promo){const w=T==='w';h+=`<div class="ov"><div class="pbox"><p>¿En qué quieres coronar?</p><div class="prow">${['q','r','b','n'].map(x=>`<button data-pr="${x}" aria-label="${NAME[x]}">${glyph(w?x.toUpperCase():x)}</button>`).join('')}</div><button class="btn" data-act="nopromo">Cancelar</button></div></div>`}
  if(over&&!act){const R=game&&game.eloRes;var eloL=!R?'':R.why?`<span class="elod">No cuenta para tu Elo: ${R.why}.</span>`:R.old==null||R.prov?`<span class="elod">Elo provisional: <b>${R.now}</b>${R.prov?` · ${R.prov===1?'falta 1 partida':'faltan '+R.prov+' partidas'} para fijarlo`:''}</span>`:`<span class="elod">Tu Elo: ${R.old} → <b>${R.now}</b> <b class="${R.delta>=0?'up':'down'}">${R.delta>=0?'+':''}${R.delta}</b></span>`}
  {const R=rivOf();if(R&&rivMsg&&!over&&tab==='play'&&!act&&!antWait)h+=`<div class="rmsg" role="status">${rivAv(R,'rav-s')}<span><b>${R.n}:</b> ${rivMsg.t}</span></div>`}
  const RE=over&&!act&&rivOf()&&game.rivEnd?rivOf():null,REN=RE&&game.rivEnd.next?rivGet(game.rivEnd.next):null;
  const HE=over&&!act&&game&&game.histEnd,histEndH=HE?`<p class="rnew">${HE.res==='w'?'¡Has reescrito la historia! Ganas donde él perdió.':HE.res==='d'?'¡Has salvado la partida! En la historia, perdió.':'La historia se repite: también pierdes.'} En la partida real se jugó <b>${HE.real}</b>.</p>`:'',TE=over&&!act&&game&&game.tourEnd,tourEndH=TE?`<p class="rnew">Torneo, ronda ${TE.round}: ${TE.res==='w'?'ganas':TE.res==='l'?'pierdes':'tablas'} · ${TE.done?'terminas':'vas'} ${TE.pos}.º (${ptsL(TE.pts)})</p>`:'';
  const JE=over&&!act&&game&&game.jefeEnd,JEJ=JE&&REG[JE.n-1],xpB=over&&!act&&game&&game.xp&&rpgOn?`<b class="xpd">+${game.xp} XP · +${casCoins(game.xp)} <span class="coin" aria-label="monedas"></span></b>`:'',xpL=!xpB?eloL:eloL&&eloL.endsWith('</span>')?eloL.slice(0,-7)+` · ${xpB}</span>`:eloL+`<span class="elod">${xpB}</span>`;
  const jefeEndH=JE&&JEJ?`<p class="rnew">${JE.won?(JE.first?`¡Has conquistado ${JEJ.a} ${JEJ.nm}!`:'¡Vuelves a vencer al jefe de la región!'):JE.res==='w'?'Has ganado, pero con ayudas: para conquistar la región, gana sin deshacer ni pedir pistas.':`${RIVM[JEJ.jefe].n} sigue invict${RIV_F[JEJ.jefe]?'a':'o'}. Repasa la región y vuelve a intentarlo.`}</p>`:'';
  const rivEndH=RE?`<div class="rend">${rivAv(RE,'')}<p><b>${RE.n}:</b> «${game.rivEnd.t}»</p></div>${TE||JE?'':REN?(REN.odds?`<p class="rnew">Siguiente reto: <b>${REN.tag.toLowerCase()}</b>.</p>`:`<p class="rnew">¡Has desbloqueado a <b>${REN.n}</b>!</p>`):game.rivEnd.last?'<p class="rnew">¡Has ganado la liga de rivales!</p>':game.rivEnd.lastT?`<p class="rnew">${game.rivEnd.lastT}</p>`:''}`:'';
  const ES=over&&!act?endShow():'';
  if(ES==='full')h+=`<div class="endb${RE?' riv':''}"><button class="endtog" data-act="endmin">Ver el tablero</button><strong>${rivOver(over)}</strong>${xpL}${resumTz()}${rivEndH}${jefeEndH}${over&&!act&&game&&game.casaEnd&&casa?`<p class="rnew">Apuntado en el torneo: ${casa.P[game.casa.w]} ${game.casaEnd.res.replace('½','½–½')} ${casa.P[game.casa.b]}.</p>`:''}${over&&!act&&game&&game.sopEnd?`<p class="rnew">${game.sopEnd.won?(game.sopEnd.first?'¡Partida recuperada! Esta vez sí la has ganado.':'¡La vuelves a ganar!'):game.sopEnd.res==='w'?'Has ganado, pero con ayudas: para recuperarla, gana sin deshacer ni pistas.':'Se te ha vuelto a escapar. Prueba otra vez.'}</p>`:''}${tourEndH}${histEndH}<div class="lact">${over&&!act&&game&&game.casa&&casa?'<button class="btn pri" data-act="casa">Volver al torneo</button>':''}${over&&!act&&game&&game.sopEnd&&!game.sopEnd.won?`<button class="btn pri" data-act="sop" data-v="${game.sop}">Otra vez</button>`:''}${game&&game.saved&&games[0]&&games[0].id===game.id?'<button class="btn" data-act="analyze">'+(autoAna&&autoAna===games[0]&&autoAna.an&&autoAna.an.done?(errPlies(autoAna).length?'Ver mis fallos':'Ver el análisis'):'Analizar')+'</button>':''}<button class="btn" data-act="pgn">PGN</button>${JE?(JE.won?'<button class="btn pri" data-act="rpgmap">Ver el mapa</button>':`<button class="btn" data-act="rpgmap">Ver el mapa</button><button class="btn pri" data-act="jefe" data-v="${JE.n}">Revancha</button>`):TE?(TE.done?'<button class="btn pri" data-act="tourv">Clasificación final</button>':`<button class="btn" data-act="tourv">Clasificación</button><button class="btn pri" data-act="tourgo">Ronda ${tour?tour.round:''}</button>`):game&&game.from?'<button class="btn pri" data-act="replaypos">Repetir posición</button>':REN?`<button class="btn" data-act="rivre">Revancha</button><button class="btn pri" data-act="new">${REN.odds?REN.tag:'Contra '+REN.n}</button>`:RE?'<button class="btn pri" data-act="rivre">Revancha</button>':'<button class="btn pri" data-act="new">Jugar otra</button>'}</div></div>`;
  $('board').innerHTML=h;if(bHad){const f=$('board').querySelector(`[data-sq="${bTab}"]`);if(f)f.focus({preventScroll:true})}boardSlide(last)}
// La jugada del rival (la máquina, un rival o el de un ejercicio) se desliza desde su casilla, para que se vea qué ha movido;
// también al avanzar jugada a jugada en una revisión. Las tuyas no (ya las has hecho tú). Sin animación si se pide menos movimiento.
function boardSlide(last){
  const n=moves.length,k=last?n+':'+last.f+'-'+last.t:'',pk=boardSlide.k,pn=boardSlide.n;boardSlide.k=k;boardSlide.n=n;
  if(!last||k===pk||n!==pn+1||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const rev=!!(act&&act.type==='review');if(!rev&&(isDuo()||cOf(B[last.t]||'')===pc))return;
  const bd=$('board'),a=bd.querySelector(`[data-sq="${last.f}"]`),b=bd.querySelector(`[data-sq="${last.t}"]`),p=b&&b.querySelector('.pc');if(!a||!p||!p.animate)return;
  const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();if(!rb.width)return;
  b.style.zIndex='5';b.style.overflow='visible';boardSlide.on=(boardSlide.on||0)+1;
  const an=p.animate([{transform:`translate(${ra.left-rb.left}px,${ra.top-rb.top}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.7,.3,1)'});
  an.onfinish=an.oncancel=()=>{b.style.zIndex='';b.style.overflow=''}}
const btn=(a,t,pri)=>`<button class="btn${pri?' pri':''}" data-a="${a}">${t}</button>`;
function dots(){return `<div class="dots">${act.list.map((_,j)=>`<span class="${act.res[j]===true?'y':act.res[j]===false?'n':act.res[j]?'y':''}${j===act.i?' cur':''}"></span>`).join('')}</div>`}
function renderPanel(){
  const P=$('panel');if(!act){P.hidden=true;return}P.hidden=false;let x='';
  if(act.type==='review'){P.innerHTML=reviewPanel();return}
  if(act.type==='pp'){P.innerHTML=ppPanel();return}
  const back=act.kind==='reto'?'':act.kind==='repaso'?`<button class="back" data-a="coach">← Volver al entrenador</button>`:`<button class="back" data-a="ruta">← Volver a la ruta</button>`;
  if(act.type==='line'){
    const L=LES[act.li],N=L.mv.length,done=act.step>=N,ex=!done&&T===pc&&!busy?lineExpected():null;
    x=`${act.back?back:''}<p class="lg">${L.g} · ${Math.min(act.step,N)} de ${N} jugadas</p><h2>${L.t}</h2><div class="prog"><i style="width:${(act.step/N*100).toFixed(0)}%"></i></div><p class="ln">${act.note}</p>`;
    if(act.wrong)x+='<p class="warn">Esa no es la jugada de la lección. Prueba otra vez o pulsa «Ver flecha».</p>';
    if(done){x+=`<p class="ln done">${L.end}</p><div class="lact">`;
      if(act.back){const tp=topicOf(act.back[0],act.back[1]),nx=tp.les?tp.les.find(t=>!doneLines[t]):null;if(tp.tipo==='ej')x+=btn('totopic','Volver a los ejercicios',1);else if(nx)x+=btn('nextline','Siguiente: '+nx,1);else x+=btn('ruta','Volver a la ruta',1)}
      x+=btn('again','Repetir')+(over?'':btn('free','Seguir contra la máquina'))+'</div>'}
    else if(ex)x+=`<p class="ask">Ahora juega: <b>${san(ex,legal())}</b></p><div class="lact">${btn('arrow','Ver flecha',1)}${btn('again','Reiniciar')}</div>`;
    else x+='<p class="ask">El rival está pensando su jugada…</p>';
    if(act.back){const tp=topicOf(act.back[0],act.back[1]);const others=(tp.les||tp.lecciones||[]);if(others.length>1)x+=`<div class="llist sm">${others.map(t=>`<button class="lbtn${LES[act.li].t===t?' on':''}" data-line="${lineIdx(t)}"><span>${t}</span><small>${doneLines[t]?'Hecha':(LES[lineIdx(t)].side==='w'?'Con blancas':'Con negras')}</small></button>`).join('')}</div>`}}
  else if(act.type==='rep')x=repPanel();
  else if(act.type==='ej'&&act.kind==='rush')x=rushPanel();
  else if(act.type==='ej'&&act.kind==='maz')x=mazPanel();
  else if(act.type==='ej'&&act.kind==='est')x=estPanel();
  else if(act.type==='ej'&&act.kind==='trp')x=trpPanel();
  else if(act.type==='ej'){
    const e=act.list[act.i],N=mateOf(e),side=pc==='w'?'Juegan las blancas':'Juegan las negras';
    const q=e.q||(N?`${side}: mate en ${N}.`:`${side}. Encuentra la mejor jugada.`);
    if(act.kind==='repaso')x=`${back}<p class="lg">Repaso de tus errores · ${act.i+1} de ${act.list.length}</p><h2>¿Qué había que jugar?</h2>${dots()}`;
    if(act.kind==='tema'){const tp=act.tp;
      x=`${back}<p class="lg">Región ${act.level} · ejercicio ${act.i+1} de ${act.list.length}</p><h2>${tp.t}</h2>${act.i===0&&act.st!=='ok'?`<p class="ln">${tp.intro}</p>`:''}${dots()}`}
    else if(act.kind==='examen')x=`${back}<p class="lg">Examen de la región ${act.level} · problema ${act.i+1} de ${act.list.length}</p><h2>Demuestra lo que sabes</h2><p class="ln">Necesitas ${act.min} aciertos a la primera. Sin pistas.</p>${dots()}`;
    else if(act.kind!=='repaso')x=`<p class="lg">${act.daily?'Desafío del día':'Desafío'}${act.st==='ok'||act.shown||act.rated?` · dificultad ${e.r}`:''}</p>`;
    if(act.st==='intro')x+=`<p class="ask">Mira la última jugada del rival…</p>`;
    else if(act.st==='ask'){x+=`<p class="ask">${q}</p>`;if(act.msg)x+=`<p class="warn">${act.msg}${act.kind==='reto'&&act.delta!=null?` (${act.delta} puntos)`:''}</p>`;x+=petEx(e,false);
      x+='<div class="lact">';
      if(act.kind!=='examen')x+=(act.hinted?'':btn('hint',act.kind==='reto'?'Pista':'Ver flecha'))+btn('show','Ver solución');   // una pista por problema
      x+='</div>'}
    else if(act.st==='play')x+='<p class="ask">Así se resolvía…</p>';
    else if(act.st==='bad'){x+=`<div class="resblk"><p class="warn">${act.msg} La buena era la de la flecha.</p>${petEx(e,false)}<div class="lact">${act.i<act.list.length-1?btn('next','Siguiente problema',1):btn('finish','Ver resultado',1)}</div></div>`}
    else if(act.st==='ok'){x+='<div class="resblk">';
      const ok=act.tries===0&&!act.shown;
      const PE=act.kind==='examen'?'':petEx(e,ok);
      if(act.kind==='reto'){x+=`<p class="okm">${ok?(act.hinted?'¡Resuelto con pista!':'¡Correcto!'):act.shown?'Esta era la solución.':'¡Resuelto! Aunque no a la primera.'}${act.delta!=null?` <b class="${act.delta>=0?'up':'down'}">${act.delta>=0?'+':''}${act.delta}</b>`:''}</p>${PE}${act.altOk?`<p class="sub">Tu jugada también ${mateOf(e)?'lleva al mate':'gana'}. La del problema era <b>${act.altOk}</b>.</p>`:''}${!ok&&!act.shown&&act.delta<0?'<p class="sub">Tu Elo de problemas solo cuenta el primer intento, como en Lichess o Chess.com: mide lo que ves a la primera, que es lo que importa en una partida.</p>':''}<p class="sub">Temas: ${e.th.map(t=>THN[t]||t).join(', ')}</p>${hoyLine()}<div class="lact">${btn('nextreto','Siguiente desafío',1)}${legal().length?btn('fromhere','Seguir jugando desde aquí'):''}${btn('ejana','Analizar')}</div>`}
      else if(act.kind==='repaso'){x+=`<p class="okm">${ok?'¡Eso es!':'¡Resuelto!'}</p>${PE}<p class="ln">${e.exp} ${e.srMsg||''}</p>${hoyLine()}<div class="lact">${act.i<act.list.length-1?btn('next','Siguiente',1):btn('coach','Volver al entrenador',1)}${legal().length?btn('fromhere','Seguir jugando desde aquí'):''}</div>`}
      else if(act.kind==='tema'){x+=`<p class="okm">${ok?'¡Correcto!':'¡Resuelto!'}</p>${PE}${e.exp?`<p class="ln">${e.exp}</p>`:''}${hoyLine()}<div class="lact">`;
        const pend=act.list.findIndex((_,j)=>!act.res[j]);
        if(act.i<act.list.length-1)x+=btn('next','Siguiente ejercicio',1);else if(pend>=0)x+=btn('goto'+pend,'Ejercicio pendiente',1);else x+=btn('ruta','Volver a la ruta',1);
        x+=btn('retry','Repetir')+(legal().length?btn('fromhere','Seguir jugando desde aquí'):'')+'</div>';
        if(act.list.every((_,j)=>act.res[j]))x+=`<p class="ln done">${act.tp.end}</p>`}
      else{x+=`<p class="okm">${ok?'¡Correcto!':'Resuelto, pero no a la primera.'}</p><div class="lact">${act.i<act.list.length-1?btn('next','Siguiente problema',1):btn('finish','Ver resultado',1)}</div>`}
      x+='</div>'}
    if(act.kind==='tema'){const tp=act.tp;const ls=tp.lecciones||[];const extra=ls.map(t=>`<button class="lbtn" data-line="${lineIdx(t)}" data-back="1"><span>Lección guiada: ${t}</span><small>${doneLines[t]?'Hecha':'Ver'}</small></button>`).join('');
      const more=tp.tema?`<button class="lbtn" data-a="morereto" data-th="${tp.tema}"><span>Más práctica en Desafíos</span><small>${THN[tp.tema]||''}</small></button>`:'';
      if(extra||more)x+=`<div class="llist sm">${extra}${more}</div>`}
    if(act.kind==='examen'&&act.st==='done'){}
  }
  else if(act.type==='fin')x=finPanel();
  else if(act.type==='gm')x=gmPanel();
  else if(act.type==='ana')x=anaPanel();
  else if(act.type==='coord')x=coordPanel();
  else if(act.type==='vis')x=visPanel();
  else if(act.type==='vb')x=vbPanel();
  else if(act.type==='amz')x=amzPanel();
  else if(act.type==='sim')x=simPanel();
  else if(act.type==='exp')x=expPanel();
  else if(act.type==='hist')x=histPanel();
  else if(act.type==='cmb')x=cmbPanel();
  else if(act.type==='val')x=valPanel();
  else if(act.type==='estr')x=estrPanel();
  else if(act.type==='prac'){const tp=act.tp;
    x=`${back}<p class="lg">Región ${act.level} · práctica contra la máquina</p><h2>${tp.t}</h2><p class="ln">${tp.intro}</p><p class="sub">Jugada ${act.n} de ${tp.max}${(tp.goal||'mate')==='tablas'?'':' como máximo'}. La máquina juega lo mejor posible.</p>`;
    if(act.st==='ok')x+=`<p class="okm">${(tp.goal||'mate')==='corona'?`¡Has coronado en ${pl2(act.n,'jugada','jugadas')}!`:(tp.goal||'mate')==='tablas'?'¡Tablas! Has aguantado.':`¡Jaque mate en ${pl2(act.n,'jugada','jugadas')}!`}</p><p class="ln">${tp.end}</p><div class="lact">${btn('ruta','Volver a la ruta',1)}${btn('retry','Repetir')}</div>`;
    else if(act.st==='bad')x+=`<p class="warn">${act.msg}</p><div class="lact">${btn('retry','Intentarlo otra vez',1)}</div>`;
    else x+=`<div class="lact">${btn('retry','Reiniciar')}</div>`;
    const fo=FIN.find(f=>f.id===FIN_OF[act.topic]);if(fo)x+=`<div class="llist sm"><button class="lbtn" data-fin="${fo.id}"><span>Más práctica en la Escuela de finales</span><small>${finStars((finP[fo.id]||{}).s||0)}</small></button></div>`}
  if(act.type==='ej'&&act.kind==='examen'&&act.st==='result'){
    const ok=act.res.filter(r=>r===true).length,pass=ok>=act.min,e=prog.ex[act.level]||{};
    x=`${back}<p class="lg">Examen de la región ${act.level}</p><h2>${pass?'¡Aprobado!':'Casi…'}</h2>${dots()}<p class="ln">Has acertado ${ok} de ${act.list.length} a la primera${pass?'.':`; necesitabas ${act.min}. Repasa los temas del nivel y vuelve a intentarlo.`}</p>`+
      (pass&&!e.g?`<p class="ln">Te falta la segunda parte: ganar una partida a la máquina de ${LEVELS.find(l=>l.n===act.level).examen.elo} Elo.</p>`:'')+
      `<div class="lact">${pass&&!e.g?btn('examgame','Jugar la partida del examen',1):''}${pass?'':btn('examagain','Repetir el examen',1)}${btn('ruta','Volver a la ruta')}</div>`}
  P.innerHTML=x;{const ei=$('expUser');if(ei)ei.value=expUI.user}resSheetSync()}
function levelStats(lv){
  const avail=lv.temas.filter(t=>!t.prox),done=avail.filter(t=>prog.t[t.id]).length,e=prog.ex[lv.n]||{};
  const examOk=lv.examen?(e.p&&e.g):false;return{avail:avail.length,done,e,examOk,complete:lv.examen?examOk:false}}
function recLevel(){for(const lv of LEVELS){const s=levelStats(lv);if(!s.complete)return lv.n}return LEVELS[LEVELS.length-1].n}
function renderMap(){
  const M=$('rmap');if(tab!=='ruta'||act){M.hidden=true;return}M.hidden=false;
  let x0=`<div class="seg" id="segRuta"><button data-a="rv" data-v="niv" class="${rutaV==='niv'?'on':''}">Regiones</button><button data-a="rv" data-v="fin" class="${rutaV==='fin'?'on':''}">Finales</button><button data-a="rv" data-v="estr" class="${rutaV==='estr'?'on':''}">Estructuras</button></div>`;
  if(rutaV==='fin'){M.innerHTML=x0+finMap();return}
  if(rutaV==='estr'){M.innerHTML=x0+estrMap();return}
  const rec=recLevel(),Rg=REG[rec-1],fly=petOk()&&Rg;let x=x0+ppCard()+regMap(rec)+(fly?`<p class="lead petline"><span class="pm" aria-hidden="true">${casDragon(26,false,true,petLook())}</span><span>De viaje con ${petComp()?petName():escH(cas.pet.n||'tu dragón')} por ${Rg.a==='el'?'el':'la'} <b>${Rg.nm}</b>. Termina sus temas, aprueba su examen y vence a su jefe para conquistarla: cada jefe guarda un tesoro para tu castillo.</span></p>`:`<p class="lead">Recorre las regiones en orden: cada una prepara la siguiente. Termina sus temas, aprueba su examen y vence a su jefe para conquistarla. Si ya tienes experiencia, puedes ir directamente al examen.</p>`);
  for(const lv of LEVELS){const s=levelStats(lv),pct=s.avail?Math.round(100*(s.done+(s.e.p?1:0)+(s.e.g?1:0))/(s.avail+(lv.examen?2:0))):0;
    const J=REG[lv.n-1],jw=J&&rpg&&rpg.jefes[lv.n];
    const open=rutaAll||lv.n===rec||rutaOpen.has(lv.n),tg=lv.n===rec?'':`<button class="regtg" data-a="regop" data-v="${lv.n}" aria-expanded="${open}" aria-controls="regb-${lv.n}">${open?'Ocultar':'Ver temas'}</button>`;
    x+=`<article class="lvl${lv.n===rec?' cur':''}${s.complete?' done':''}${open?'':' shut'}" id="reg-${lv.n}" tabindex="-1"><header><span class="num">${jw?'⚑':s.complete?'✓':lv.n}</span><div><h2>${J?J.nm:lv.t}</h2><p>${J?`Región ${lv.n} · ${lv.t} · `:''}${lv.rango} Elo</p></div>${jw?'<span class="badge won">Conquistada</span>':lv.n===rec?'<span class="badge">Estás aquí</span>':''}</header>
      ${s.avail?`<div class="prog"><i style="width:${pct}%"></i></div>`:''}${open?'':`<div class="regsum"><span>${s.done} de ${s.avail} temas${lv.examen?` · examen ${s.e.p&&s.e.g?'aprobado':s.e.p||s.e.g?'a medias':'pendiente'}`:''}</span>${tg}</div></article>`}`;
    if(!open)continue;
    x+=`<div id="regb-${lv.n}"><p class="lintro">${lv.intro}</p><div class="topics">`;
    lv.temas.forEach((t,j)=>{const d=prog.t[t.id];const kind=t.prox?'Próximamente':t.tipo==='ej'?(t.ej.length===1?'1 ejercicio':`${t.ej.length} ejercicios`)+(t.lecciones?' + lección':''):t.tipo==='practica'?'Práctica contra la máquina':(t.les.length===1?'1 lección guiada':`${t.les.length} lecciones guiadas`);
      x+=`<button class="topic${d?' hecho':''}${t.prox?' prox':''}" ${t.prox?'disabled':''} data-lv="${lv.n}" data-tp="${t.id}"><span class="tick">${d?'✓':j+1}</span><span class="tt">${t.t}<small>${kind}</small></span></button>`});
    x+='</div>';
    if(lv.examen){const g=lv.examen.elo;
      x+=`<div class="exam"><p><b>Examen de la región</b></p><div class="ex2"><button class="topic${s.e.p?' hecho':''}" data-exam="${lv.n}"><span class="tick">${s.e.p?'✓':'1'}</span><span class="tt">Problemas<small>${lv.examen.min} de ${lv.examen.de} a la primera</small></span></button>
        <button class="topic${s.e.g?' hecho':''}" data-examg="${lv.n}"><span class="tick">${s.e.g?'✓':'2'}</span><span class="tt">Partida<small>Gana a la máquina de ${g} Elo</small></span></button></div></div>`+jefeBox(lv,s)}
    else x+=`<p class="sub">Examen: próximamente.</p>`;
    x+=`${tg?`<div class="regsum end">${tg}</div>`:''}</div></article>`}
  M.innerHTML=x}
// Ruta: la región en la que estás, abierta; las demás, cerradas con su resumen (se abren al tocarlas o en el mapa)
const rutaOpen=new Set(),rutaAll=/[?&]test\b/.test(location.search);
// Desafíos: los entrenamientos agrupados por tipo, con una línea de qué es cada uno y tu marca a la derecha
function retoGroups(){
  const it=(a,t,d,r,cls)=>`<button class="rli${cls?' '+cls:''}" data-a="${a}"><span class="tt">${t}<small>${d}</small></span>${r?`<span class="rr">${r}</span>`:''}</button>`;
  const vbB=Math.max(0,...VB_M.map(([k])=>vbRec[k]&&vbRec[k].n?vbRec[k].best:0)),hN=Object.values(histB).filter(r=>r!=='l').length,griN=(()=>{const D=griData();return GRI.filter(c=>D[c.id].lv).length})();
  const G=[
    ['Táctica','Encuentra la jugada que gana',[
      it('rush','Contrarreloj','Todos los desafíos que puedas en 3 minutos',rushRec.best?`récord ${rushRec.best}`:''),
      it('maz','Mazmorra','Una torre de 10 pisos de desafíos',mazRec.wins?pl2(mazRec.wins,'conquista','conquistas'):mazRec.best?`récord: piso ${mazRec.best}`:''),
      it('gri','Grimorio de tácticas','Una carta por táctica, que sube de nivel',`${griN} de ${GRI.length} cartas`),
      it('trpl','Trampas de apertura','Tiéndelas y aprende a no caer',`${TRP.filter(t=>(trpP[t.id]||{}).p&&(trpP[t.id]||{}).n).length} de ${TRP.length}`),
      it('estl','Estudios clásicos','Finales con una idea sorprendente',`${Object.keys(estP).filter(k=>EST.some(s=>s.id===k)).length} de ${EST.length}`)]],
    ['Visión','Ver lo que pasa antes de calcular',[
      it('amz','Caza de amenazas','Tras su jugada, ¿qué amenaza el rival?',amzRec.n?`récord ${amzRec.best} de 10`:''),
      it('vb','Visión del tablero','Jaques, capturas y piezas en peligro',vbB?`récord ${vbB} %`:''),
      it('vis','A ciegas','Imagina las jugadas sin verlas en el tablero',''),
      it('coord','Coordenadas','Encuentra casillas en 30 segundos',coBest()?`récord ${coBest()}`:'')]],
    ['Criterio','Pensar como un maestro',[
      it('gmlist','Adivina la jugada','Juega en el lugar de un maestro',''),
      it('cmb','¿Cuál es mejor?','Elige entre dos jugadas en 60 segundos',cmbRec.best?`récord ${cmbRec.best}`:''),
      it('val','Adivina la valoración','¿Quién está mejor, y por cuánto?',valRec.best?`récord ${valRec.best} de 20`:''),
      it('hist','Reescribe la historia','Corrige el error que decidió una partida famosa',hN?`${hN} de ${GM.filter(g=>g.hp!=null).length}`:'')]]];
  return G.map(([h,d,L])=>`<div class="rgrp"><p class="lab">${h}</p><p class="rgd">${d}</p>${L.join('')}</div>`).join('')}
function renderSide(){
  const anaOn=!!(act&&act.type==='ana'),simOn=!!(act&&act.type==='sim');$('cardPlay').hidden=tab!=='play'||anaOn||simOn;$('cardMoves').hidden=tab!=='play'||anaOn;$('cardReto').hidden=tab!=='reto';$('cardRuta').hidden=tab!=='ruta';$('cardCoach').hidden=tab!=='coach';
  if(tab==='reto'){
    const pr=pst.n<10;
    let x=`<h2>Tu Elo de problemas</h2><div class="elo"><b>${pst.r}</b><span>${pr?'provisional':'tras '+pst.n+' desafíos'}</span></div>
      <div class="stats"><div><b>${pst.st}</b><span>racha</span></div><div><b>${pst.best}</b><span>mejor racha</span></div><div><b>${pst.ok}/${pst.n}</b><span>resueltos</span></div></div>
      <p class="lab" style="margin-top:4px">Desafíos del tablero: elige un tema</p><div class="chips">`;
    for(const[k,t]of FILT){const n=PUZ.filter(p=>matchTh(p,k)).length;if(!n)continue;x+=`<button class="chip${retoTh===k?' on':''}" data-th="${k}">${t} <small>${n}</small></button>`}
    x+='</div>';
    const PH=(pst.hist||[]).filter(h=>h&&typeof h.d==='number').slice(0,12);
    if(PH.length)x+=`<p class="lab" style="margin-top:16px">Últimos desafíos</p><div class="hist">${PH.map(h=>`<span class="${h.w?'y':'n'}" title="${h.r}">${h.d>=0?'+':''}${h.d}</span>`).join('')}</div>`;
    x+=`<button class="btn${pst.day===today()?'':' pri'} wide" style="margin-top:16px" data-a="daily">${pst.day===today()?'Desafío del día: hecho ✓':'Desafío del día'}</button>
      <p class="lab" style="margin-top:20px">Más entrenamientos</p>${retoGroups()}`;
    $('cardReto').innerHTML=trpUI&&!act?trpList():estUI&&!act?estList():x}
  if(tab==='ruta'&&(rutaV==='fin'||act&&act.type==='fin'))$('cardRuta').innerHTML=finSide();
  else if(tab==='ruta'&&(rutaV==='estr'&&!act||act&&act.type==='estr'))$('cardRuta').innerHTML=estrSide();
  else if(tab==='ruta'){
    const rec=recLevel(),lv=LEVELS.find(l=>l.n===rec),s=levelStats(lv);
    const next=lv.temas.find(t=>!t.prox&&!prog.t[t.id]);
    let x=`<h2>Tu progreso</h2>`;
    for(const l of LEVELS){const st=levelStats(l),J=REG[l.n-1],w=J&&rpg&&rpg.jefes[l.n];x+=`<div class="prow2"><span>${J?J.c:'Región '+l.n} · ${l.t}</span><b>${w?'⚑ Conquistada':st.complete?'Falta el jefe':st.avail?st.done+'/'+st.avail:'—'}</b></div>`}
    if(next)x+=`<button class="btn pri wide" style="margin-top:14px" data-lv="${rec}" data-tp="${next.id}">Continuar: ${next.t}</button>`;
    else if(lv.examen&&!s.complete)x+=`<button class="btn pri wide" style="margin-top:14px" ${s.e.p?`data-examg="${rec}"`:`data-exam="${rec}"`}>Hacer el examen de la región ${rec}</button>`;
    {const pj=LEVELS.find(l=>REG[l.n-1]&&levelStats(l).examOk&&!(rpg&&rpg.jefes[l.n]));if(pj){const J=REG[pj.n-1],R=RIVM[J.jefe];x+=`<button class="btn wide" style="margin-top:10px" data-a="jefe" data-v="${pj.n}">Desafiar a ${R.n}, ${RIV_F[R.id]?'jefa':'jefe'} ${regDe(J)}</button>`}}
    x+=`<p class="note" style="margin-top:12px">Tu progreso se guarda en este navegador.</p>`;
    $('cardRuta').innerHTML=x}}
// en pantallas anchas, el tablero de análisis pone su panel en la columna de la derecha
const panelHome={p:null,n:null},wideMQ=matchMedia('(min-width:900px)');
function placePanel(){const P=$('panel'),side=document.querySelector('.side');if(!P||!side)return;if(!panelHome.p){panelHome.p=P.parentNode;panelHome.n=P.nextSibling}
  const toSide=!!(act&&act.type==='ana')&&wideMQ.matches;
  if(toSide&&P.parentNode!==side)side.prepend(P);else if(!toSide&&P.parentNode!==panelHome.p)panelHome.p.insertBefore(P,panelHome.n)}
try{wideMQ.addEventListener('change',()=>render())}catch(e){}
function render(){trpGuide();
  if(!drag)clearGhosts();
  document.body.classList.toggle('coachw',tab==='coach'&&!act);
  placePanel();renderBoard();renderCaps();
  // final de partida: el resumen, entero, en su tarjeta bajo el tablero; los botones de jugar sobran mientras se ve la ventana del final
  {const es=tab==='play'&&over&&!act?endShow():'',full=es==='full',el=$('endCard'),h=full||es==='min'?resumH():'';el.hidden=!h;if(h!==el.dataset.h){el.innerHTML=h;el.dataset.h=h}$('actPlay').classList.toggle('endoff',full)}renderPanel();renderMap();renderSide();
  metaCheck();hoyCheck();logCheck();rpgSync();griSync();persistAsk();bkNagR();hoyPill();lvPill();hoySheet();rpgSheet();casaSheet();aboutSheet();rpgModalTick();renderCoach();renderSes();saveCur();
  {const el=$('instBox');if(el){const h=tab==='play'&&!act?instCard():'';el.hidden=!h;if(h!==el.dataset.h){el.innerHTML=h;el.dataset.h=h}}}
  document.body.classList.toggle('rev',!!(act&&act.type==='review'));
  $('boardWrap').hidden=(tab==='ruta'||tab==='coach')&&!act;
  const play=!act&&tab==='play';
  $('evalrow').hidden=!play;$('actPlay').hidden=!play;
  {const P=$('actPlay2'),rs=play&&rsOk()&&moves.length>(game.base||0),ud=play&&!!game;P.hidden=!(rs||ud);
    P.querySelector('[data-a=resign]').hidden=!rs;const dr=P.querySelector('[data-a=draw]');dr.hidden=!rs;dr.disabled=busy||T!==pc;
    const u=P.querySelector('[data-a=udraw]');u.classList.toggle('on',uDr.on);u.setAttribute('aria-pressed',uDr.on);u.textContent=uDr.on?'✎ Dibujar: sí':'✎ Dibujar';
    const uc=P.querySelector('[data-a=udclr]');uc.hidden=!uDr.sh.length}
  wakeSync();petSync();
  let st;const chk=inCheck(T);
  if(act&&act.type==='pp'){const S=PP[act.i].S[act.s];st=`Primeros pasos · <b>${PP[act.i].t}</b>`+(act.st==='done'?' · ¡bien!':'')}
  else if(act&&act.type==='rep')st=`Tu repertorio · <b>${act.x.L.n}</b>`+(act.st==='ask'?' · te toca':act.st==='ok'?' · ¡línea terminada!':'');
  else if(act&&act.type==='line'){const L=LES[act.li];st=act.step>=L.mv.length?'<b>¡Lección completada!</b>':busy?'Mueve el rival…':`Lección: <b>${L.t}</b>`}
  else if(act&&act.type==='ej'&&!act.list[act.i])st='<b>Mazmorra</b> · elige puerta';
  else if(act&&act.type==='ej'){const e=act.list[act.i],N=mateOf(e),side=pc==='w'?'Juegan las blancas':'Juegan las negras';
    const pre=act.kind==='trp'?`Trampa · ${act.trp.n}`:act.kind==='maz'?`Mazmorra · ${act.maz.f>=MAZ_F?'el guardián':'piso '+act.maz.f}`:act.kind==='est'?`Estudio clásico · ${act.est.aut}`:act.kind==='rush'?`Contrarreloj · ${act.rush.score} resueltos`:act.kind==='reto'?`Tu Elo de problemas: ${pst.r}`:act.kind==='examen'?`Examen de la región ${act.level}`:act.kind==='repaso'?'Repaso de tus errores':`Región ${act.level}`;
    st=act.st==='ask'?`${pre} · <b>${e.q||(N?side+': mate en '+N+'.':side+'.')}</b>`:act.st==='intro'?`${pre} · mira la jugada del rival…`:act.st==='ok'?`${pre} · <b>¡Bien!</b>`:pre}
  else if(act&&act.type==='cmb')st=act.st==='run'?`¿Cuál es mejor? · <b>${pl2(act.pts,'acierto','aciertos')}</b> · quedan <b id="cmbT2">${Math.max(0,Math.ceil(cmbLeft()/1000))}</b> s`:'¿Cuál es mejor?';
  else if(act&&act.type==='hist')st='Reescribe la historia';
  else if(act&&act.type==='estr')st=`Estructuras de peones · <b>${(ESTR.find(x=>x.id===act.id)||{}).t||''}</b>`;
  else if(act&&act.type==='val')st=act.st==='intro'?'Adivina la valoración':act.st==='done'?`Adivina la valoración · <b>${act.pts} de 20</b>`:`Adivina la valoración · ${act.st==='ask'?`mueven las <b>${colN(T)}</b>`:'<b>la respuesta</b>'}`;
  else if(act&&act.type==='exp')st='Explorador de tus aperturas';
  else if(act&&act.type==='sim')st=act.st==='intro'?'Simultáneas':act.st==='done'?'Simultánea terminada':(()=>{const b=act.boards[act.cur];return `Simultánea · tablero ${act.cur+1} · ${b.st==='you'?'<b>te toca</b>':b.st==='over'?escH(b.why):RIVM[b.rid].n+' piensa…'}`})();
  else if(act&&act.type==='amz')st=amzSt();
  else if(act&&act.type==='vb')st=act.st==='intro'?'Visión del tablero':act.st==='done'?`Visión del tablero · <b>${act.pct} %</b>`:act.shown?`Visión del tablero · <b>${act.r&&!act.r.miss&&!act.r.bad?'¡todas!':'mira la solución'}</b>`:`Visión del tablero · <b>${VB_M.find(m=>m[0]===act.mode)[1]}</b>`;
  else if(act&&act.type==='vis')st=act.st==='intro'?'A ciegas: entrena la visualización':act.st==='done'?`A ciegas · <b>${act.ok} de ${act.list.length}</b>`:act.st==='ask'?`Imagina las jugadas · juegan las <b>${colN(pc)}</b>`:(act.pick===act.ans?'<b>¡Correcto!</b>':'<b>Casi.</b> Mira la posición real.');
  else if(act&&act.type==='coord')st=act.st==='run'?(act.mode==='find'?`Coordenadas · toca <b>${sqn(act.target)}</b>`:'Coordenadas · <b>¿qué casilla es?</b>'):act.st==='done'?`Coordenadas · <b>${pl2(act.score,'acierto','aciertos')}</b>`:'Entrena las coordenadas';
  else if(act&&act.type==='ana')st='<b>Tablero de análisis</b> · '+(over?over.indexOf('mate')>=0?`Jaque mate: ganan las ${colN(T==='w'?'b':'w')}.`:over:`Juegan las ${colN(T)}.`);
  else if(act&&act.type==='gm')st=act.st==='pick'?'Elige una partida famosa.':act.st==='done'?'<b>Partida terminada.</b>':act.st==='eval'?'Stockfish valora tu jugada…':(act.fb&&act.st!=='eval'?`<b>${act.fb.same?'¡Igual que '+act.M+'!':act.M+' jugó '+act.fb.sanM}</b> +${act.fb.p} · `:'')+(act.st==='ask'?`¿Qué jugó ${act.fb?'ahora':'<b>'+act.M+'</b>'}?`:act.st==='eval'?'Stockfish valora tu jugada…':'responde el rival…');
  else if(act&&act.type==='fin')st=busy?'La máquina defiende…':act.st==='warn'?'<b>Cuidado:</b> esa jugada lo estropea.':act.st==='ok'?'<b>¡Conseguido!</b> '+finStars(act.stars):act.st==='bad'?'<b>Esta vez no ha salido.</b> Prueba otra vez.':({corona:'Te toca: corona el peón.',tablas:'Te toca: aguanta las tablas.'}[act.F.goal]||'Te toca: da mate.');
  else if(act&&act.type==='prac')st=busy?'La máquina defiende…':act.st==='ok'?'<b>¡Conseguido!</b>':act.st==='bad'?'<b>Esta vez no ha salido.</b> Prueba otra vez.':({corona:'Te toca: corona el peón.',tablas:'Te toca: aguanta las tablas.'}[act.tp.goal]||'Te toca: da mate.');
  else if(act&&act.type==='review')st=act.g.an&&act.g.an.done?'Análisis de la partida':'Analizando la partida…';
  else if(tab==='ruta')st='Tu ruta para mejorar el Elo, paso a paso.';
  else if(tab==='coach')st='Tu entrenador: análisis, puntos débiles y plan.';
  else if(tab==='reto')st='Desafíos';
  else if(over)st=`<b>${rivOver(over)}</b>`+(!act&&endV.g===game&&endV.min?' <button class="linkb" data-a="endmax">Ver el resultado</button>':'');
  else if(busy&&sfWait)st='Cargando Stockfish…';
  else if(isDuo())st=(game.casa&&casa&&casa.id===game.casa.id?`<b>Torneo en casa</b> · ${casa.P[game.casa.w]} (blancas) contra ${casa.P[game.casa.b]} (negras) · `:'<b>Con un amigo</b> · ')+(game.var?`${VARS[game.var].n} · `+(VR===3?`jaques: blancas ${CK[0]}, negras ${CK[1]} · `:''):'')+(()=>{const o=!game.start&&moves.length&&moves.length<=40?openingOf(moves.map(uci)):null;return o?`<span class="opn">${o}</span> · `:''})()+(chk?'<b>¡Jaque!</b> ':'')+`Mueven las ${colN(T)}.`;
  else if(antWait&&!act)st='<b>Anticipa</b> · ¿Qué jugará tu rival?';
  else if(busy)st=(game&&game.from&&!act?`<b>Práctica</b> · `:'')+(T===pc?'Buscando la mejor jugada…':rivName()+' está pensando…');
  else st=(gameExam?`<b>Examen de la región ${gameExam}:</b> gana a la máquina de ${PROF[examProf].elo} Elo. `:game&&game.jefe&&REG[game.jefe-1]?`<b>Jefe ${regDe(REG[game.jefe-1])}</b> · gana sin deshacer ni pistas · `:game&&game.casa&&casa&&casa.id===game.casa.id?`<b>${casa.P[game.casa.w]}</b> (blancas) contra <b>${casa.P[game.casa.b]}</b> (negras) · `:game&&game.sop?'<b>Segunda oportunidad</b> · ':liveOn()?'<b>Catador</b> · ':'')+(varOf()?`<b>${VARS[varOf()].n}</b> · `+(VR===3?`jaques: ${CK[pc==='w'?0:1]} tuyos y ${CK[pc==='w'?1:0]} de la máquina · `:''):'')+(game&&game.hist?'<b>Reescribe la historia</b> · ':game&&game.from?`<b>Práctica</b> desde ${game.from.label} · `:'')+(()=>{const o=game&&!game.start&&!fogOn()&&moves.length&&moves.length<=40?openingOf(moves.map(uci)):null;return o?`<span class="opn">${o}</span> · `:''})()+(T===pc?(chk?'<b>¡Estás en jaque!</b> Te toca mover.':'Te toca mover.'):'Turno de la máquina.');
  $('status').innerHTML=st;
  const adv=pc==='w'?evalW:-evalW,mate=Math.abs(adv)>MATE-1000;
  const pct=mate?(adv>0?100:0):50+50*Math.tanh(adv/600);
  $('efill').style.width=pct.toFixed(1)+'%';$('ebar').classList.toggle('inv',pc==='b');
  $('etxt').textContent=over&&over.indexOf('Tablas')===0?'0,0':(mate?(adv>0?'Ganas':'Pierdes'):fmtEval(adv));
  const LV={brillante:['brillante','!!'],mejor:['la mejor','!'],'':['buena','✓'],impre:['imprecisión','?!'],error:['error','?'],grave:['error grave','??'],dec:['la partida ya está decidida: no puntúa',''],forz:['forzada: no había otra','']};
  const lb=$('live');
  if(play&&liveOn()&&game&&game.q){const q=game.q,a=avg(q.acc);lb.hidden=false;lb.className='live'+(liveMsg&&!liveMsg.wait?' lv-'+(liveMsg.c||'ok'):'');
    let x=`<div class="qtop"><span class="qname">Catador</span><div class="qmeter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${a??0}" aria-label="Precisión"><i style="width:${a??0}%"></i></div><b class="qpct">${a!=null?a+'%':'—'}</b></div>
      <div class="qstats"><span><b>${q.pts}</b> puntos</span><span><b>${q.st}</b> racha</span><span><b>${q.n.mejor+q.n.brillante}</b> <i class="sym sym-mejor">!</i></span>${q.n.brillante?`<span><b>${q.n.brillante}</b> <i class="sym sym-brillante">!!</i></span>`:''}</div>`;
    if(over&&game.qdone)x+=`<p class="qfb">Fin de la partida: precisión <b>${q.final??'—'}%</b>, <b>${q.pts}</b> puntos y una racha máxima de <b>${q.best}</b>.${q.rec?' <b class="up">¡Nuevo récord!</b>':''} Tu récord: ${qrec.acc}% y ${qrec.pts} puntos.</p>`;
    else if(!liveMsg)x+=`<p class="qfb">Haz tu jugada: el Catador la prueba al instante. <i class="sym sym-brillante">!!</i> +5 · <i class="sym sym-mejor">!</i> +3 · <i class="sym sym-">✓</i> +2 · <i class="sym sym-impre">?!</i> +1 · <i class="sym sym-error">?</i> <i class="sym sym-grave">??</i> 0</p>`;
    else if(liveMsg.wait)x+='<p class="qfb">Valorando tu jugada…</p>';
    else x+=`<p class="qfb">${LV[liveMsg.c][1]?`<i class="sym sym-${liveMsg.c}">${LV[liveMsg.c][1]}</i> `:''}<b>${liveMsg.san}</b> <span class="sub">${LV[liveMsg.c][0]}</span>${q.last&&liveMsg.c!=='dec'&&liveMsg.c!=='forz'?` <span class="qplus">+${q.last}</span>`:''}${liveMsg.best?` · lo mejor era <b>${liveMsg.best}</b>`:''}</p>${(liveMsg.c==='error'||liveMsg.c==='grave')&&!over?'<button class="btn" data-a="liveundo">Deshacer y probar otra</button>':''}`;
    lb.innerHTML=x}
  else if(play&&antOn()){lb.hidden=false;lb.className='live ant';lb.innerHTML=antBox()}
  else lb.hidden=true;
  const hb=$('hint');
  if(hint&&play&&hint.san){hb.hidden=false;hb.innerHTML=`<div><p class="big">Mejor jugada: <b>${hint.san}</b></p><p class="sub">${Math.abs(hint.s)>MATE-1000?fmtEval(hint.s):'Evaluación '+fmtEval(hint.s)+' para ti'} · ${hint.sf?'Stockfish, ':''}profundidad ${hint.d}</p></div><button class="btn pri" data-act="play">Jugarla</button>`}
  else hb.hidden=true;
  const mk=m=>m.mark!=null&&m.mark!==''&&LV[m.mark]&&LV[m.mark][1]?`<i class="c-${m.mark}">${LV[m.mark][1]}</i>`:'';
  // al acabar la partida, cada jugada abre el análisis en esa posición
  const canRev=!act&&over&&game&&game.saved&&games[0]&&games[0].id===game.id,gb=game?game.base||0:0;
  const fogM=fogOn();
  const cell=i=>{const m=moves[i];if(!m)return'<span></span>';const cur=i===moves.length-1;if(fogM&&cOf(m.p)!==pc)return`<span${cur?' class="cur"':''} aria-label="Jugada oculta por la niebla">?</span>`;
    return canRev&&i>=gb?`<button class="mvb${cur?' cur':''}" data-a="mvrev" data-ply="${i-gb+1}">${m.san}${mk(m)}</button>`:`<span${cur?' class="cur"':''}>${m.san}${mk(m)}</span>`};
  const bo=moves.length&&cOf(moves[0].p)==='b'?1:0;
  let ml='';for(let i=-bo;i<moves.length;i+=2)ml+=`<li>${i<0?'<span>…</span>':cell(i)}${cell(i+1)}</li>`;
  $('mvNote').hidden=!canRev;
  $('moves').innerHTML=ml;$('empty').hidden=moves.length>0;const ol=$('moves');ol.scrollTop=ol.scrollHeight;
  $('bHint').disabled=!(play&&canMove())||!!gameExam||antWait||fogOn();$('bUndo').disabled=!moves.some(m=>cOf(m.p)===pc)||!!gameExam||!!clk;
  $('bHint').textContent=busy&&T===pc&&play?'Analizando…':'Mejor jugada';
  {const sb=$('simBar'),on=!!(act&&act.type==='sim'&&act.st!=='intro');sb.hidden=!on;if(on){const h=simBar();if(sb.dataset.h!==h){sb.innerHTML=h;sb.dataset.h=h}}}
  const showClk=!!clk&&play;$('clkOp').hidden=!showClk;$('clkMe').hidden=!showClk;
  if(showClk){for(const c of['w','b']){const el=$(c===boardBottom()?'clkMe':'clkOp'),r=clkRem(c);el.querySelector('b').textContent=fmtClk(r);el.classList.toggle('on',clk.run===c&&!over);el.classList.toggle('low',r<20000)}
    if(isDuo()){const bb=boardBottom();$('clkMe').querySelector('span').textContent=bb==='w'?'Blancas':'Negras';$('clkOp').querySelector('span').textContent=bb==='w'?'Negras':'Blancas'}
    else{$('clkOp').querySelector('span').textContent=(rivOf()?rivOf().n:'Máquina')+' · '+gameProf().elo;$('clkMe').querySelector('span').textContent='Tú'}}
  document.querySelectorAll('#segVs button').forEach(b=>b.classList.toggle('on',+b.dataset.vs===(duo?1:rivOn?2:0)));
  {const rv=rivOn&&!duo;$('vsRiv').hidden=!rv;$('eloBox').hidden=rv;if(rv){const h=rivCard();if($('vsRiv').dataset.h!==h){$('vsRiv').innerHTML=h;$('vsRiv').dataset.h=h;const ci=$('clUser');if(ci)ci.value=clUI.user}}
   $('eOpp').textContent=tab==='play'&&!act&&rivOf()?rivOf().n:'Máquina'}
  $('vsMach').hidden=duo;$('vsMach2').hidden=duo;$('vsNote').hidden=!duo;$('rotBtn').hidden=!duo;$('rotBtn').classList.toggle('on',duoRot);$('rotBtn').textContent='Girar el tablero en cada jugada: '+(duoRot?'sí':'no');
  {const fb=document.querySelector('.fenbox');if(fb)fb.hidden=duo||rivOn}$('helpNote').textContent=duo?'Toca una pieza y luego la casilla de destino, o arrástrala. Al acabar la partida, «PGN» la copia para analizarla en Lichess o Chess.com.':'Toca una pieza y luego la casilla de destino. «Mejor jugada» analiza la posición unos segundos y te dibuja la flecha; puedes jugarla con un toque.';$('engNote').hidden=duo;if(duo)$('autoNote').hidden=true;
  $('bHint').hidden=isDuo();if(isDuo())$('bUndo').disabled=!moves.length||!!clk;$('evalrow').hidden=$('evalrow').hidden||isDuo()||fogOn();
  document.querySelectorAll('#segTc button').forEach(b=>{b.classList.toggle('on',+b.dataset.tc===tcI);b.disabled=(live||ant)&&!duo});
  $('tcNote').textContent=duo?(TCS[tcI][0]?`Cada uno tiene ${TCS[tcI][0]/60} min${TCS[tcI][1]?` y suma ${TCS[tcI][1]} s por jugada`:''}. Si a uno se le acaba el tiempo, gana el otro.`:'Sin prisas.'):live||ant?'El reloj solo está en las partidas normales.':TCS[tcI][0]?`Cada uno tiene ${TCS[tcI][0]/60} min${TCS[tcI][1]?` y suma ${TCS[tcI][1]} s por jugada`:''}. Si se acaba tu tiempo, pierdes. No se puede deshacer.`:'Piensa todo lo que quieras.';
  $('autoNote').hidden=!(coach.auto&&coach.elo!=null)||rivOn;
  {const el=$('eloNote'),P=eloPreview(PROF[prof].elo);let t='';
    if(!duo){if(coach.elo==null)t=`Tu Elo: sin calcular. <button class="linkb" style="color:var(--acc2)" data-a="elogo">Elige tu Elo inicial</button> o juega 5 partidas.`;
      else if(P&&P.prov)t=`Tu Elo: <b>${coach.elo}</b> (provisional: ${P.prov===1?'falta 1 partida':'faltan '+P.prov+' partidas'}).`;
      else if(P)t=`Tu Elo: <b>${coach.elo}</b> · contra ${PROF[prof].elo}: si ganas <b class="up">+${P.w}</b>, tablas <b class="${P.d>=0?'up':'down'}">${P.d>=0?'+':''}${P.d}</b>, si pierdes <b class="down">−${P.l}</b>${live?'. Con el Catador no cuenta':''}.`}
    el.hidden=!t;if(el.dataset.t!==t){el.innerHTML=t;el.dataset.t=t}}
  {const p=[];if(vari&&!(rivOn&&!duo))p.push(VARS[vari]?VARS[vari].n:vari);if(!(rivOn&&!duo)&&(live||ant))p.push(live?'Catador':'Anticipa');if(!snd)p.push('sin sonido');$('moreSum').textContent=p.length?' · '+p.join(' · '):''}
  $('sndBtn').classList.toggle('on',snd);$('sndBtn').textContent='Sonido: '+(snd?'sí':'no');{const p=$('petBtn');p.hidden=!rpgOn;p.classList.toggle('on',petOn);p.textContent='Dragón junto al tablero: '+(petOn?'sí':'no')}{const c=$('casaBtn');if(c){c.hidden=!duo;c.textContent=casa&&!casa.done?'Torneo en casa · en curso':'Torneo en casa'}}{const b=$('rpgBtn');if(b){b.classList.toggle('on',rpgOn);b.textContent='Modo aventura: '+(rpgOn?'sí':'no')}}$('pgnNowBtn').hidden=!moves.length||!game;
  {const vb=$('varBox'),vOn=!!vari&&!(rivOn&&!duo);if(vb){vb.hidden=rivOn&&!duo;document.querySelectorAll('#segVar button').forEach(b=>{b.classList.toggle('on',b.dataset.var===vari);b.disabled=b.dataset.var==='fog'&&duo});
    $('varNote').textContent=duo&&vari==='fog'?'La niebla es para jugar contra la máquina: con un amigo, en el mismo móvil, los dos lo veríais todo.':varCard()}
   document.querySelectorAll('#segQ button').forEach(b=>{if(b.dataset.q!=='0')b.disabled=vOn})}
  document.querySelectorAll('#segQ button').forEach(b=>b.classList.toggle('on',+b.dataset.q===(live?1:ant?2:0)));$('qNote').textContent=vari&&!(rivOn&&!duo)?'Con una variante se juega en modo normal, sin Catador ni Anticipa, y no cuenta para tu Elo.':live?'Catador: cada jugada tuya recibe su nota al instante (!!, !, ✓, ?!, ?, ??). Puedes deshacer. No cuenta para tu Elo.':ant?`Anticipa: antes de cada jugada de tu rival, adivina cuál será. Al final ves tu radar de amenazas: qué jugadas rivales se te escapan. Cuenta para tu Elo.${antRec.n?` Tu récord: ${antRec.best} %.`:''}`:'Partida normal: sin ayudas, cuenta para tu Elo estimado.';
  const P=PROF[prof];$('eloR').max=PROF.length-1;$('eloR').value=prof;$('eloN').textContent=P.elo;
  $('eloL').textContent=P.lab+(P.sf?'':' · Elo estimado');
  $('engNote').textContent=P.sf?(sfState==='ready'?'Motor: Stockfish 19'+(sfVer==='wasm'?'':' (versión JavaScript)')+' con su limitador oficial de Elo.':sfState==='loading'?'Cargando Stockfish 19…':'No se pudo cargar Stockfish aquí: juega el motor básico (unos 1500 Elo como mucho).'):'Por debajo de 1320 juega un rival «humano»: a veces no calcula y deja piezas colgadas, como un jugador de ese nivel. Elo aproximado.';
  $('examNote').hidden=!gameExam;if(gameExam)$('examNote').textContent=`Partida de examen contra ${PROF[examProf].elo} Elo. Si sales a otra pestaña, al volver sigue donde la dejaste. Para dejarla y jugar a tu nivel normal, pulsa «Nueva partida».`;
  document.querySelectorAll('#segMode button').forEach(b=>b.classList.toggle('on',b.dataset.m===tab));
  document.querySelectorAll('#segCol button').forEach(b=>b.classList.toggle('on',b.dataset.c===(cfgPc==='r'?'r':pc)));
  {const cn=$('colNote'),t=cfgPc==='r'&&game&&!gameExam?`En esta partida te han tocado las ${pc==='w'?'blancas':'negras'}.`:'';cn.hidden=!t;cn.textContent=t}
  {const ab=$('autoBtn'),on=coach.auto&&coach.elo!=null;ab.classList.toggle('on',on);ab.disabled=coach.elo==null;ab.setAttribute('aria-pressed',on?'true':'false');$('eloR').disabled=on;
   ab.textContent=coach.elo==null?'Según tu Elo: aún no lo tienes':`Según tu Elo (${coach.elo}): ${on?'sí':'no'}`}}


// ---------- el resultado de un ejercicio, en una hoja abajo (móvil) ----------
// En el móvil el panel queda debajo del tablero: al acabar un ejercicio, el resultado y sus botones (siguiente,
// repetir…) suben en una hoja desde abajo, sin tapar el tablero, para no tener que bajar a buscarlos. Se cierra
// con la ×, o sola al bajar hasta el panel (que sigue teniendo lo mismo).
let resSheetOn=!/[?&]test\b/.test(location.search),resSheetX='';
const narrowMQ=matchMedia('(max-width:899px)');
const resKey=()=>act?[act.type,act.kind,act.level||'',act.topic||'',act.i,act.st,act.tries||0,act.shown?1:0].join('|'):'';
const resInView=el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight};
function resSheetSync(){const S=$('resSheet');if(!S)return;const blk=document.querySelector('#panel .resblk'),k=resKey();
  if(!(resSheetOn&&blk&&narrowMQ.matches&&k!==resSheetX&&!resInView(blk))){if(!S.hidden)S.hidden=true;return}
  const was=!S.hidden&&S.dataset.k===k;S.querySelector('.rsin').innerHTML=blk.innerHTML;S.dataset.k=k;S.hidden=false;
  if(!was){const b=S.querySelector('.rsin .btn.pri, .rsin .btn');if(b)try{b.focus({preventScroll:true})}catch(e){}}}
function resSheetClose(){const S=$('resSheet');if(S){resSheetX=S.dataset.k||'';S.hidden=true}}
addEventListener('scroll',()=>{const S=$('resSheet');if(!S||S.hidden)return;const blk=document.querySelector('#panel .resblk');if(blk&&resInView(blk))resSheetClose()},{passive:true});
try{narrowMQ.addEventListener('change',()=>resSheetSync())}catch(e){}
