// ---------- por qué tu jugada es mala ----------
const isM=s=>Math.abs(s)>MATE-1000,mateN=s=>Math.ceil((MATE-Math.abs(s))/2);
const PNAME={q:['la dama','las dos damas'],r:['una torre','las dos torres'],b:['un alfil','los dos alfiles'],n:['un caballo','los dos caballos'],p:['un peón','dos peones','tres peones','cuatro peones','cinco peones']};
function pieceList(ts){const c={};ts.forEach(t=>c[t]=(c[t]||0)+1);
  const parts='qrbnp'.split('').filter(t=>c[t]).map(t=>PNAME[t][Math.min(c[t],PNAME[t].length)-1]);
  return parts.length>1?parts.slice(0,-1).join(', ')+' y '+parts[parts.length-1]:parts[0]||''}
const pieceCnt=()=>{const c={w:{},b:{}};for(const x of B)if(x){const t=x.toLowerCase();c[cOf(x)][t]=(c[cOf(x)][t]||0)+1}return c};
// juega una línea desde fen y cuenta el material que cambia de manos. Modo 'loss'/'gain': corta donde más pierdes/ganas
// (más la recaptura inmediata); 'all': unas 6 jugadas; 'full': la línea entera
function lineMat(fen,ucis,U,ply0,off,mode){
  return withSaved(()=>{setPos(fen);const c0=pieceCnt(),m0=matFor(U),st=[];
    for(let j=0;j<ucis.length;j++){const m=uciMove(ucis[j]);if(!m)break;
      const q=ply0+j,w=(q+off)%2===0,n=Math.floor((q+off)/2)+1,sn=(w?n+'.':j===0?n+'...':'')+san(m,legal()),cap=!!m.c;
      make(m);st.push({s:sn,u:ucis[j],to:m.t,cap,dm:matFor(U)-m0,cnt:pieceCnt()})}
    let E=st.length;
    if((mode==='loss'||mode==='gain')&&st.length){
      const ds=st.map(x=>x.dm),ex=mode==='loss'?Math.min(...ds):Math.max(...ds),thr=mode==='loss'?Math.min(ex*.75,ex+2):Math.max(ex*.75,ex-2);
      let k=ds.findIndex(d=>mode==='loss'?d<=thr:d>=thr);if(k<0)k=ds.indexOf(ex);E=k+1;
      while(E<st.length&&st[E].cap&&st[E].to===st[E-1].to)E++;
      const rest=st.slice(E).map(x=>x.dm);
      if(rest.length&&(mode==='loss'?Math.max(...rest)>st[E-1].dm+1.5:Math.min(...rest)<st[E-1].dm-1.5))E=st.length}
    else if(mode==='all'){E=Math.min(st.length,6);while(E<st.length&&E<8&&st[E].cap)E++}
    const c1=E?st[E-1].cnt:c0,O=U==='w'?'b':'w',LU=[],LG=[];let promo=false;
    for(const t of 'qrbnp'){const du=(c1[U][t]||0)-(c0[U][t]||0),dg=(c1[O][t]||0)-(c0[O][t]||0);if(du>0||dg>0)promo=true;for(let i=0;i<-du;i++)LU.push(t);for(let i=0;i<-dg;i++)LG.push(t)}
    for(let i=LU.length-1;i>=0;i--){const k=LG.findIndex(t=>V1[t]===V1[LU[i]]);if(k>=0){LG.splice(k,1);LU.splice(i,1)}}
    return{sans:st.slice(0,E).map(x=>x.s),used:st.slice(0,E).map(x=>x.u),LU,LG,promo,dm:E?st[E-1].dm:0}})}
const EVW=cp=>cp>=150?'ganando':cp>=50?'mejor':cp>-50?'igualado':cp>-150?'peor':'perdiendo';
const EVF=cp=>(cp>0?'+':cp<0?'−':'')+(Math.abs(cp)/100).toFixed(1).replace('.',',');
const WHYC=new WeakMap(),stickyBoard=()=>matchMedia('(max-width:899px) and (min-height:560px)').matches;
function whyOf(g,p){if(!g.an||!g.an.done)return null;const c=WHYC.get(g)||{};if(!(p in c)){c[p]=whyOf0(g,p);WHYC.set(g,c)}return c[p]}
function whyOf0(g,p){
  const an=g.an;if(!an||!an.done)return null;const e0=an.ev[p-1],e1=an.ev[p];if(!e0||!e1)return null;
  const P=gamePos(g),U=g.pc,off=(g.start||START_FEN).split(' ')[1]==='b'?1:0,sb=e0.s,sa=-e1.s;
  const pv=(e1.pv||[]).slice(0,10),mate=isM(e1.s)&&e1.s>0;
  const seq=[g.moves[p-1]].concat(pv);let L=lineMat(P[p-1].fen,seq,U,p-1,off,mate?'full':'loss');
  if(!mate&&!(isM(sb)&&sb>0)&&L.dm>-1)L=lineMat(P[p-1].fen,seq,U,p-1,off,'all');
  const sans=L.sans.slice(1),ucis=L.used.slice(1);let t;
  // lo que te perdiste: si la mejor jugada ganaba material
  let M=null;
  if(e0.b&&e0.b!==g.moves[p-1]&&!(isM(sb)&&sb>0)&&e0.pv&&e0.pv[0]===e0.b){const X=lineMat(P[p-1].fen,e0.pv.slice(0,10),U,p-1,off,'gain');if(X.dm>=2&&!X.promo&&X.LG.length&&!X.LU.length)M=X}
  const evs=lead=>{const b=cpOf(sb),a=cpOf(sa);return EVW(b)!==EVW(a)?`${lead?'No pierdes material enseguida, pero pasas':'Pasas'} de estar ${EVW(b)} (${EVF(b)}) a estar ${EVW(a)} (${EVF(a)}).`:`${lead?'No pierdes material enseguida, pero tu':'Tu'} posición empeora (de ${EVF(b)} a ${EVF(a)}).`};
  const bsOf=X=>X.sans[0].replace(/^\d+\.+/,'');
  const stale=withSaved(()=>{setPos(P[p].fen);return!legal().length&&!inCheck(T)});
  if(stale)t=cpOf(sb)>50?`Ahogas al rey rival: la partida acaba en tablas cuando ibas ${EVW(cpOf(sb))} (${EVF(cpOf(sb))}).`:'Ahogas al rey rival: tablas.';
  else if(mate)t=`Permites mate en ${mateN(e1.s)}.`;
  else if(isM(sb)&&sb>0&&!(isM(sa)&&sa>0))t=`Tenías mate en ${mateN(sb)} y se te escapa.`;
  else if(L.dm<=-1){t=L.promo||!L.LU.length?`Pierdes material (${-L.dm} ${L.dm===-1?'punto':'puntos'}).`:L.LG.length?`Das ${pieceList(L.LU)} a cambio de ${pieceList(L.LG)}.`:`Pierdes ${pieceList(L.LU)}.`;
    if(sans.length)t+=' Así:'}
  else if(M)return{t:`Con ${bsOf(M)} ganabas ${pieceList(M.LG)}, y se te escapa. ${evs(false)} Así se ganaba:`,sans:M.sans,ucis:M.used,miss:'',mine:'',from:p-1};
  else{t=evs(true);if(sans.length)t+=' Lo que seguiría:'}
  const miss=M?`Además, con ${bsOf(M)} ganabas ${pieceList(M.LG)}.`:'';
  return{t,sans,ucis,miss,mine:L.sans[0]||'',from:p}}
function whyStep(d){const w=act&&act.why;if(!w)return;w.k=Math.max(0,Math.min(w.mv.length,w.k+d));reviewPos();render()}
function whyPlay(){const w=act.why;clearTimeout(w.tm);if(w.k>=w.mv.length)return;
  w.tm=setTimeout(()=>{if(!act||act.why!==w)return;whyStep(1);const m=moves[moves.length-1];sfx(m&&m.c?'capture':inCheck(T)?'check':'move');whyPlay()},w.k?1100:700)}
function whyStop(){if(act&&act.why){clearTimeout(act.why.tm);act.why=null}}

function reviewPos(){
  if(act.why){const g=act.g;loadStart(g.start);for(const u of g.moves.slice(0,act.why.from).concat(act.why.mv.slice(0,act.why.k))){const m=uciMove(u);if(!m)break;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}act.arrows=[];return}
  const g=act.g,p=act.sel,it=g.an&&g.an.done?g.an.cls[p-1]:null,bad=it&&it.side===g.pc&&['grave','error','impre'].includes(it.c),upto=bad?p-1:p;
  loadStart(g.start);for(let k=0;k<upto;k++){const m=uciMove(g.moves[k]);if(!m)break;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}
  act.arrows=[];if(bad){const pm=uciMove(g.moves[p-1]),b=g.an.ev[p-1].b,bm=b&&b!==g.moves[p-1]?uciMove(b):null;if(pm)act.arrows.push({m:pm,c:'#d0453a'});if(bm)act.arrows.push({m:bm,c:'#2f6fed'})}}
// tus fallos de una partida analizada, como número de jugada (índice + 1), en orden; tipos: grave, error, impre
const errPlies=(g,T)=>g&&g.an&&g.an.done?g.an.cls.map((c,i)=>c&&c.side===g.pc&&(T||['grave','error','impre']).includes(c.c)?i+1:0).filter(Boolean):[];
// abrir el análisis en un fallo concreto, con ese fallo y su explicación arriba del todo
function reviewErr(g,p){openReview(g);if(p){act.em=true;reviewGo(p)}
  // el tablero arriba del todo (en el móvil se queda fijo) y justo debajo el fallo con su explicación
  const f=document.querySelector('.frame');window.scrollTo({top:f?Math.max(0,f.getBoundingClientRect().top+scrollY-6):0,behavior:'smooth'})}
function reviewGo(p){if(!act||act.type!=='review')return;whyStop();act.sel=Math.max(0,Math.min(act.g.moves.length,p));reviewPos();render()}
const RES={w:'Ganaste',l:'Perdiste',d:'Tablas'},CL={grave:['Error grave','??'],error:['Error','?'],impre:['Imprecisión','?!'],mejor:['La mejor jugada',''],'':['Buena jugada','']};
function graphSvg(g){
  const ev=g.an.ev,n=Math.max(1,g.moves.length),s0=(g.start||START_FEN).split(' ')[1];
  const pts=ev.map((e,i)=>{const side=i%2===0?s0:(s0==='w'?'b':'w'),wv=Wp(cpOf(side==='w'?e.s:-e.s));return[i,100-wv]});
  const poly=pts.map(p=>p[0]+','+p[1].toFixed(1)).join(' ');
  const errs=g.an.done?g.an.cls.map((c,i)=>c.side===g.pc&&(c.c==='grave'||c.c==='error')?`<line x1="${i+1}" x2="${i+1}" y1="0" y2="100" stroke="#d0453a" stroke-width="1.5" vector-effect="non-scaling-stroke" opacity=".7"/>`:'').join(''):'';
  return `<svg class="graph" data-graph="1" viewBox="0 0 ${n} 100" preserveAspectRatio="none" role="img" aria-label="Evolución de la ventaja durante la partida"><rect width="${n}" height="100" fill="#2a2018"/>${pts.length>1?`<polygon points="0,100 ${poly} ${pts[pts.length-1][0]},100" fill="#f6ecda"/>`:''}<line x1="0" x2="${n}" y1="50" y2="50" stroke="#a8774f" stroke-width="1" vector-effect="non-scaling-stroke"/>${errs}<line x1="${act.sel}" x2="${act.sel}" y1="0" y2="100" stroke="#2f6fed" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`}
function reviewPanel(){
  const g=act.g,N=g.moves.length,an=g.an||{ev:[]},done=an.done,p=act.sel;let whyTop='';
  let x=`<button class="back" data-a="coach">← Volver al entrenador</button><p class="lg">${g.date.split('-').reverse().join('/')} · con ${g.pc==='w'?'blancas':'negras'} contra ${gOppL(g)}${g.src?' · '+(g.url?`<a href="${escH(g.url)}" target="_blank" rel="noopener">${SRCN[g.src]}</a>`:SRCN[g.src]):''} · ${RES[g.res]}${g.delta!=null?` (${g.delta>=0?'+':''}${g.delta})`:''}</p><h2>Análisis de la partida</h2>${(()=>{const S=sopFind(g);return S?`<div class="sopbox"><p><b>Segunda oportunidad.</b> En la jugada ${S.n} ibas ${sopEv(S.ev)} y jugaste ${S.san}. ¿La ganas esta vez?${sopP[g.id]?' (Ya la recuperaste.)':''}</p><button class="btn pri" data-a="sop" data-v="${g.id}">Jugar desde ahí</button></div>`:''})()}${!g.start&&openingOf(g.moves)?`<p class="sub">${openingOf(g.moves)}</p>`:''}${g.rep?`<p class="warn">Te saliste de tu repertorio en la jugada ${Math.ceil(g.rep.ply/2)}: tocaba ${g.rep.exp}.</p>`:''}`;
  const x0=x;x='';
  if(!done)x+=`<p class="ln">Stockfish está revisando cada jugada… ${an.ev.length} de ${N+1} posiciones.</p><div class="prog"><i style="width:${Math.round(100*an.ev.length/(N+1))}%"></i></div>`;
  else{const c=t=>an.cls.filter(k=>k.side===g.pc&&k.c===t).length;
    const pl=(n,a,b)=>n+' '+(n===1?a:b);
    x+=`<div class="two"><div><b>${an.acc[0]??'—'}%</b><span>tu precisión</span></div><div><b>${an.acc[1]??'—'}%</b><span>precisión de la máquina</span></div></div><p class="sub"><span class="c-impre">${pl(c('impre'),'imprecisión','imprecisiones')}</span> · <span class="c-error">${pl(c('error'),'error','errores')}</span> · <span class="c-grave">${pl(c('grave'),'error grave','errores graves')}</span></p>`}
  if(an.ev.length>1)x+=graphSvg(g);
  const xs=x;x='';
  const E=errPlies(g);
  if(E.length){const k=E.indexOf(p),pv=E.filter(e=>e<p).pop(),nx=E.find(e=>e>p);
    x+=`<div class="errnav" role="group" aria-label="Tus fallos"><button class="btn" data-a="rverrp"${pv?'':' disabled'}>‹ Anterior</button><span>${k>=0?`Fallo ${k+1} de ${E.length}`:`${E.length} ${E.length===1?'fallo tuyo':'fallos tuyos'}`}</span><button class="btn${k<0?' pri':''}" data-a="rverrn"${nx?'':' disabled'}>Siguiente ›</button></div>`}
  if(p===0)x+=`<p class="ln">Posición inicial. Usa las flechas o toca una jugada.</p>`;
  else{const it=done?an.cls[p-1]:null,mine=(p-1)%2===((g.start||START_FEN).split(' ')[1]===g.pc?0:1),who=mine?'Tú':'La máquina',nm=Math.floor((p-1+((g.start||START_FEN).split(' ')[1]==='b'?1:0))/2)+1;
    x+=`<p class="ask">${nm}. ${who}: <b>${g.sans[p-1]}</b>${it?` · <span class="c-${it.c||'ok'}">${CL[it.c][0]}</span>`:''}</p>`;
    if(it&&mine&&['grave','error','impre'].includes(it.c)){const b=an.ev[p-1].b,bs=b?withSaved(()=>{setPos(gamePos(g)[p-1].fen);const m=uciMove(b);return m?san(m,legal()):b}):'';
      x+=`<p class="ln">Lo mejor era <b class="best">${bs}</b>${act.why?'':': <span class="arw b">flecha azul</span>. Tu jugada es la <span class="arw r">flecha roja</span>'}.${it.th&&WTH[it.th]?` Tema: ${WTH[it.th].t.toLowerCase()}.`:''}</p>`;
      const W=whyOf(g,p);
      if(W){const w=act.why;let y=`<div class="why"><p class="ln"><b>¿Por qué es ${it.c==='impre'?'imprecisa':'mala'}?</b> ${W.t}</p>`;
        if(W.sans.length)y+=`<p class="pvl">${W.mine?`<span class="mine${w&&w.k===0?' on':''}">${W.mine}</span> `:''}${W.sans.map((s,j)=>`<span class="${w&&w.k===j+1?'on':''}">${s}</span>`).join(' ')}</p>`;
        if(W.miss)y+=`<p class="ln">${W.miss}</p>`;
        if(W.sans.length)y+=`<div class="lact${w?' whyc':''}">${w?btn('whyp','‹')+btn('whyn','›')+btn('whyx','Volver',1):btn('why','Ver qué pasa en el tablero',1)}</div>`;
        y+='</div>';if(w&&!stickyBoard())whyTop=y;else x+=y}}}
  if(act.em){const bk=x0.startsWith('<button class="back"')?x0.slice(0,x0.indexOf('</button>')+9):'';x=bk+x+x0.slice(bk.length)+xs}else x=x0+xs+x;
  x+=`<div class="nav">${btn('rv0','«')}${btn('rvp','‹ Anterior')}${btn('rvn','Siguiente ›',1)}${btn('rvN','»')}</div>`;
  x+=`<div class="lact">${legal().length?btn('rvplay',act.arrows&&act.arrows.length?'Jugar desde aquí (antes de tu jugada)':'Jugar desde esta posición'):''}${btn('rvana','Analizar en el tablero')}<button class="chip${uDr.on?' on':''}" data-a="udraw" aria-pressed="${uDr.on}" title="Flechas y círculos para pensar. En el ordenador, también con el botón derecho.">${uDr.on?'✎ Dibujar: sí':'✎ Dibujar'}</button>${uDr.sh.length?'<button class="chip" data-a="udclr">Borrar</button>':''}</div>`;
  let ml='';const off=(g.start||START_FEN).split(' ')[1]==='b'?1:0;
  for(let i=0;i<N;i++){const c=done?an.cls[i].c:'';if((i+off)%2===0||i===0)ml+=`${i?'</span>':''}<span class="mrow"><i>${Math.floor((i+off)/2)+1}.</i>${i===0&&off?'<b class="mv">…</b>':''}`;
    ml+=`<button class="mv${p===i+1?' on':''}${c?' c-'+c:''}" data-ply="${i+1}">${g.sans[i]}${CL[c]?CL[c][1]:''}</button>`}
  x+=`<div class="rv">${ml}</span></div>`;
  x+=`<div class="lact">${done&&coach.deck.some(d=>d.g===g.id)?btn('deck','Repasar mis errores',1):''}${btn('pgn','Copiar PGN')}</div>`;
  return whyTop?whyTop+x:x}
