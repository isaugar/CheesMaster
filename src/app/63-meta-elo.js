// ---------- meta de Elo: objetivo con fecha, ritmo necesario, previsión y misiones que se ajustan ----------
let meta=store.get('meta',null),metaUI=false;
const metaSave=()=>store.set('meta',meta);
function metaRate(){ // puntos de Elo por semana en las últimas 4 semanas (regresión lineal); null si no hay datos
  const t=dnum(today()),P=(coach.eh||[]).filter(h=>h.d&&t-dnum(h.d)<=28).map(h=>[dnum(h.d),h.e]);if(P.length<4)return null;
  const span=P[P.length-1][0]-P[0][0];if(span<7)return null;const n=P.length,mx=P.reduce((a,p)=>a+p[0],0)/n,my=P.reduce((a,p)=>a+p[1],0)/n;
  const sxx=P.reduce((a,p)=>a+(p[0]-mx)**2,0);return sxx?7*P.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0)/sxx:null}
function metaSt(){
  if(!meta||coach.elo==null)return null;const t=dnum(today()),left=Math.max(0,dnum(meta.f)-t),need=meta.e-coach.elo,r=metaRate(),wk=left/7;
  const proj=r==null?null:Math.round(coach.elo+r*wk),onTrack=need<=0||(proj!=null&&proj>=meta.e);
  return{left,need,r,proj,onTrack,done:need<=0,late:left<=0&&need>0,pct:Math.max(0,Math.min(100,100*(coach.elo-meta.e0)/Math.max(1,meta.e-meta.e0))),perWk:wk>0?need/wk:need}}
function metaCheck(){if(!meta||meta.ok||coach.elo==null||coach.elo<meta.e)return;meta.ok=today();metaSave();const x=rpgGain(200,'Meta de Elo cumplida');toastQ(`¡Meta cumplida: ${meta.e} de Elo!${x&&rpgOn?` +${x} XP`:''}`)}
function metaBox(){
  if(coach.elo==null)return'';const S=metaSt();
  if(metaUI||!meta){
    if(!metaUI)return `<div class="metab"><p class="lab">Tu meta</p><p class="sub">Ponte un objetivo de Elo con fecha: te digo el ritmo que necesitas, si vas en camino y ajusto tus misiones.</p><button class="btn" data-a="metaed" style="margin-top:6px">Ponerme una meta</button></div>`;
    const def=meta&&!meta.ok?meta.e:Math.round((coach.elo+150)/50)*50,dl=meta&&!meta.ok?Math.max(7,dnum(meta.f)-dnum(today())):90;
    return `<div class="metab"><p class="lab">Tu meta</p><div class="metaf"><label for="metaE">Elo que quieres alcanzar</label><input id="metaE" type="number" inputmode="numeric" min="${coach.elo+25}" max="2800" step="25" value="${def}">
      <label for="metaP">Plazo</label><select id="metaP">${[[30,'1 mes'],[90,'3 meses'],[180,'6 meses'],[365,'1 año']].map(([d,l])=>`<option value="${d}"${Math.abs(d-dl)<15?' selected':''}>${l}</option>`).join('')}</select></div>
      <div class="lact"><button class="btn pri" data-a="metago">Guardar meta</button><button class="btn" data-a="metax">Cancelar</button></div></div>`}
  const fe=fmtD(meta.f).replace(/ de \d{4}$/,'');
  let x=`<div class="metab${S.done?' ok':S.onTrack?'':' late'}"><div class="metah"><p class="lab">Tu meta: ${meta.e} de Elo</p><span>${S.done?'¡Cumplida!':S.late?'Plazo terminado':`quedan ${pl2(S.left,'día','días')}`}</span></div>
    <div class="xpb sm" role="progressbar" aria-label="Progreso hacia tu meta" aria-valuemin="${meta.e0}" aria-valuemax="${meta.e}" aria-valuenow="${coach.elo}"><i style="width:${S.pct.toFixed(1)}%"></i></div>
    <p class="metal"><span>Empezaste en ${meta.e0}</span><span>Ahora: <b>${coach.elo}</b></span><span>Meta: ${meta.e} (${fe})</span></p>`;
  if(S.done)x+=`<p class="mzmsg good">¡Lo has conseguido${meta.ok?` el ${fmtD(meta.ok).replace(/ de \d{4}$/,'')}`:''}! ¿A por la siguiente?</p><div class="lact"><button class="btn pri" data-a="metaed">Nueva meta</button></div>`;
  else if(S.late)x+=`<p class="sub">Llegaste a ${coach.elo}. Ponte otra fecha o una meta nueva.</p><div class="lact"><button class="btn pri" data-a="metaed">Cambiar la meta</button><button class="btn" data-a="metadel">Quitarla</button></div>`;
  else{x+=`<p class="sub">Te faltan <b>${S.need}</b> puntos: unos <b>${Math.max(1,Math.round(S.perWk))}</b> por semana.</p>`;
    x+=S.r==null?`<p class="sub">Aún no sé a qué ritmo subes: juega partidas normales unos días y te diré si vas en camino.</p>`
      :S.onTrack?`<p class="mzmsg good">Vas en camino: a tu ritmo (${S.r>=0?'+':''}${Math.round(S.r)} por semana) llegarías a unos ${S.proj} el ${fe}.</p>`
      :`<p class="mzmsg bad">A tu ritmo (${S.r>=0?'+':''}${Math.round(S.r)} por semana) te quedarías en unos ${S.proj}. Tus misiones de hoy añaden una partida y se centran en tu punto más débil.</p>`;
    x+=`<div class="lact"><button class="btn" data-a="metaed">Cambiar</button><button class="btn" data-a="metadel">Quitar</button></div>`}
  return x+'</div>'}
const metaBehind=()=>{const S=metaSt();return!!S&&!S.done&&!S.late&&S.r!=null&&!S.onTrack};

// en la ventana del final, una línea que lleva a la tarjeta del resumen (bajo el tablero)
function resumTz(){const g=autoAna;if(!g||!over||act||games[0]!==g)return'';
  if(!g.an||!g.an.done)return `<button class="restz" data-act="resgo">Analizando cómo has jugado… <span aria-hidden="true">↓</span></button>`;
  const me=g.an.cls.filter(c=>c&&c.side===g.pc),G=me.filter(c=>c.c==='grave').length,M=me.filter(c=>c.c==='error'||c.c==='impre').length;
  return `<button class="restz" data-act="resgo">Precisión ${Math.round(g.an.acc[0]||0)}\u00a0% · ${G} ${G===1?'error grave':'errores graves'} · ${M} ${M===1?'fallo menor':'fallos menores'} · <u>Ver detalle</u> <span aria-hidden="true">↓</span></button>`}
function resumH(){
  const g=autoAna;if(!g||!over||act||games[0]!==g)return'';
  if(!g.an||!g.an.done){const n=g.an?g.an.ev.length:0,N=g.moves.length+1;
    return `<div class="resum"><p class="lab">Cómo has jugado</p><div class="xpb sm" role="progressbar" aria-label="Analizando tu partida" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${n}"><i style="width:${(100*n/N).toFixed(0)}%"></i></div><p class="sub">Analizando tu partida…</p></div>`}
  const cls=g.an.cls,ev=g.an.ev,me=cls.map((c,i)=>[c,i]).filter(([c])=>c.side===g.pc),cnt=k=>me.filter(([c])=>c.c===k).length;
  const G=cnt('grave'),E=cnt('error'),I=cnt('impre'),Bm=cnt('mejor'),acc=Math.round(g.an.acc[0]||0),accM=Math.round(g.an.acc[1]||0);
  const v=acc>=90?'¡Partidón!':acc>=80?'Muy bien jugada.':acc>=70?'Bien jugada, con algún despiste.':acc>=55?'Partida irregular.':'Partida difícil: mira tus errores con calma.';
  // lo dice tu dragón (si ya ha nacido y está el modo aventura)
  const PV=rpgOn&&casStage()?`<span class="pm" aria-hidden="true">${casDragon(26,acc>=70?true:G?'sad':false,true)}</span><b>${escH(cas.pet.n||'Tu dragón')}:</b> `:'';
  let x=`<div class="resum"><p class="lab">Cómo has jugado</p><div class="resg"><div><b>${acc} %</b><small>precisión</small></div>${G?'<button class="resb" data-a="reserr" data-k="grave"><span class="vh">Ver en el tablero: </span>':'<div>'}<b>${G}</b><small>${G===1?'error grave':'errores graves'}</small>${G?'</button>':'</div>'}${E+I?'<button class="resb" data-a="reserr" data-k="menor"><span class="vh">Ver en el tablero: </span>':'<div>'}<b>${E+I}</b><small>${E+I===1?'fallo menor':'fallos menores'}</small>${E+I?'</button>':'</div>'}<div><b>${Bm}</b><small>${Bm===1?'jugada perfecta':'jugadas perfectas'}</small></div></div><p class="sub${PV?' petline':''}">${PV}${v} ${g.riv==='c:me'?`Tu clon: ${accM} %. ${acc>=accM+3?'Has jugado mejor que tu versión de siempre.':accM>=acc+3?'Hoy tu clon ha estado más fino que tú.':'Igualados, como era de esperar.'}`:`La máquina: ${accM} %.`}</p>`;
  const W=me.find(([c])=>c.c==='grave')||me.find(([c])=>c.c==='error');
  if(W){const i=W[1];let P;try{P=gamePos(g)}catch(e){P=null}
    if(P&&P[i]&&ev[i]&&ev[i].b){const f=P[i].fen.split(' '),n=+f[5]||1,bs=withSaved(()=>{setPos(P[i].fen);const m=uciMove(ev[i].b);return m?san(m,legal()):ev[i].b});
      x+=`<p class="sub">Momento clave: jugada ${n}${g.pc==='b'?'…':''}, <b>${g.sans[i]}</b>; era mejor <b>${bs}</b>. <button class="linkb" data-a="reserr" data-k="p" data-p="${i+1}">Verlo en el tablero</button></p>`}}
  const T={};for(const[c]of me)if(c.th&&WTH[c.th])T[c.th]=(T[c.th]||0)+1;const th=Object.keys(T).sort((a,b)=>T[b]-T[a])[0];
  if(th)x+=`<p class="sub">A practicar: ${WTH[th].reto?`<button class="linkb" data-a="resreto" data-v="${WTH[th].reto}">${WTH[th].t.toLowerCase()}</button>`:`<b>${WTH[th].t.toLowerCase()}</b>`} (${WTH[th].d}).</p>`;
  else if(!G&&!E)x+=`<p class="sub">Sin errores de verdad: ¡así se juega!</p>`;
  return x+'</div>'}

