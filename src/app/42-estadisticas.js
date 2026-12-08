// ---------- estadísticas ----------
let stF=store.get('stF','all');
const pctOf=(a,b)=>b?Math.round(100*a/b):0,fmt1=x=>(Math.round(x*10)/10).toLocaleString('es-ES');
const stGames=()=>games.filter(g=>stF==='all'||(stF==='imp')===!!g.src);
// barra fina de ganadas / tablas / perdidas (las cifras van escritas al lado)
function stSeg(w,d,l,lab){
  const s=(v,c,t)=>v?`<i class="sg-${c}" style="flex:${v}" title="${t}: ${v}"></i>`:'';
  return `<span class="sgbar" role="img" aria-label="${lab}: ${w} ganadas, ${d} tablas, ${l} perdidas">${s(w,'w','Ganadas')}${s(d,'d','Tablas')}${s(l,'l','Perdidas')}</span>`}
const stMtr=(v,max,lab)=>`<span class="mtr" role="img" aria-label="${lab}"><i style="width:${max&&v>0?Math.max(2,Math.min(100,100*v/max)):0}%"></i></span>`;
// línea de precisión de las últimas partidas analizadas (de la más antigua a la más reciente)
function stSpark(A){
  if(A.length<2)return'';const W=120,H=34,v=A.map(g=>g.an.acc[0]),lo=Math.max(0,Math.min(...v)-5),hi=Math.min(100,Math.max(...v)+5),sp=Math.max(10,hi-lo);
  const P=v.map((a,i)=>[4+i*(W-8)/(v.length-1),H-4-(a-lo)/sp*(H-8)]),last=P[P.length-1];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Precisión de tus últimas ${v.length} partidas analizadas: de ${v[0]} % a ${v[v.length-1]} %"><path d="${P.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')}" fill="none" stroke="var(--acc2)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`+
    `<circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4" fill="var(--acc2)" stroke="var(--bg)" stroke-width="2"/>`+
    P.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="9" fill="transparent"><title>${A[i].date.split('-').reverse().join('/')}: ${v[i]} %</title></circle>`).join('')+`</svg>`}
function statsCard(){
  const hasImp=games.some(g=>g.src);if(!hasImp&&stF!=='all')stF='all';
  let x=`<article class="card"><h2>Estadísticas</h2>`;
  if(hasImp)x+=`<div class="seg" id="segSt">${[['all','Todas'],['here','Máquina'],['imp','Importadas']].map(([k,t])=>`<button data-a="stf" data-v="${k}" class="${stF===k?'on':''}">${t}</button>`).join('')}</div>`;
  const G=stGames();
  if(!G.length)x+=`<p class="sub">Cuando juegues${hasImp||stF!=='all'?'':' o importes'} partidas, aquí verás cómo te va con cada color, con cada apertura y en qué fase fallas más.</p>`;
  else{
    const cnt=L=>({w:L.filter(g=>g.res==='w').length,d:L.filter(g=>g.res==='d').length,l:L.filter(g=>g.res==='l').length,n:L.length});
    const T=cnt(G),sc=c=>pctOf(c.w+c.d/2,c.n);
    const A=G.filter(g=>g.an&&g.an.done&&g.an.acc&&g.an.acc[0]!=null).slice(0,12).reverse();
    const errs=g=>g.an.cls.filter(c=>c.side===g.pc&&(c.c==='error'||c.c==='grave')).length;
    x+=`<p class="sub">${G.length===1?`Con tu última partida${stF==='imp'?' importada':stF==='here'?' contra la máquina':''}`:`Con tus ${G.length} últimas partidas${stF==='imp'?' importadas':stF==='here'?' contra la máquina':' guardadas'}`}. Puntuación: 1 por victoria y ½ por tablas.</p><div class="kpis">`+
      `<div class="kpi"><span>Puntuación</span><b>${sc(T)} %</b><small>${T.w} G · ${T.d} T · ${T.l} P</small></div>`+
      `<div class="kpi"><span>Precisión</span><b>${A.length?Math.round(avg(A.map(g=>g.an.acc[0])))+' %':'—'}</b><small>${A.length?(A.length===1?'media de 1 analizada':'media de '+A.length+' analizadas'):'analiza alguna partida'}</small>${stSpark(A)}</div>`+
      `<div class="kpi"><span>Errores</span><b>${A.length?fmt1(A.reduce((a,g)=>a+errs(g),0)/A.length):'—'}</b><small>por partida (y graves)</small></div></div>`;
    x+=`<p class="lab st-h">Con cada color</p>`;
    for(const c of['w','b']){const C=cnt(G.filter(g=>g.pc===c));if(!C.n)continue;
      x+=`<div class="strow"><div class="strow-t"><span>Con ${colN(c)}</span><b>${sc(C)} %</b></div>${stSeg(C.w,C.d,C.l,'Con '+colN(c))}<small>${C.n===1?'1 partida':C.n+' partidas'} · ganadas ${C.w} · tablas ${C.d} · perdidas ${C.l}</small></div>`}
    x+=`<div class="stleg"><span><i class="sg-w"></i>Ganadas</span><span><i class="sg-d"></i>Tablas</span><span><i class="sg-l"></i>Perdidas</span></div>`;
    const O={};for(const g of G){if(g.start)continue;const k=openingOf(g.moves)||'Otras aperturas';(O[k]=O[k]||[]).push(g)}
    const OL=Object.entries(O).sort((a,b)=>b[1].length-a[1].length||sc(cnt(b[1]))-sc(cnt(a[1]))).slice(0,5);
    if(OL.length){x+=`<p class="lab st-h">Tus aperturas más jugadas</p>`;
      for(const[k,L]of OL){const C=cnt(L);x+=`<div class="strow"><div class="strow-t"><span>${escH(k)}</span><b>${sc(C)} %</b></div>${stMtr(sc(C),100,k+': '+sc(C)+' % de puntuación')}<small>${C.n===1?'1 partida':C.n+' partidas'} · ${C.w} G · ${C.d} T · ${C.l} P</small></div>`}}
    if(A.length){
      const PH=[['Apertura','jugadas 1 a 10',1,10],['Medio juego','jugadas 11 a 30',11,30],['Final','desde la jugada 31',31,999]].map(p=>({t:p[0],s:p[1],a:p[2],b:p[3],m:0,e:0}));
      for(const g of A)g.an.cls.forEach((c,i)=>{if(c.side!==g.pc)return;const mv=Math.floor(i/2)+1,ph=PH.find(p=>mv>=p.a&&mv<=p.b);ph.m++;if(c.c==='error'||c.c==='grave')ph.e++});
      const rate=p=>p.m?p.e/p.m*10:0,mx=Math.max(...PH.map(rate)),worst=PH.filter(p=>p.m>=10).sort((a,b)=>rate(b)-rate(a))[0];
      x+=`<p class="lab st-h">Dónde fallas más</p>`;
      for(const p of PH)x+=`<div class="strow"><div class="strow-t"><span>${p.t} <small>(${p.s})</small></span><b>${p.m?fmt1(rate(p)):'—'}</b></div>${stMtr(rate(p),mx||1,p.t+': '+fmt1(rate(p))+' errores cada 10 jugadas')}<small>${p.m?`${p.e} ${p.e===1?'error':'errores'} en ${p.m} ${p.m===1?'jugada tuya':'jugadas tuyas'}`:'aún sin jugadas en esta fase'}</small></div>`;
      x+=`<p class="note">Errores (y errores graves) cada 10 jugadas tuyas, en tus ${A.length===1?'partida analizada':A.length+' partidas analizadas'}.${worst&&rate(worst)>0?` Donde más fallas: <b>${worst.t.toLowerCase()}</b>.`:''}</p>`}}
  // desafíos: los temas en los que más fallas al primer intento
  const S={};let sn=0,sok=0;
  for(const id in pst.seen){const p=PUZ_BY[id];if(!p)continue;sn++;const ok=pst.seen[id]>0;if(ok)sok++;for(const t of p.th){if(!THN[t])continue;const s=S[t]||(S[t]={n:0,ok:0});s.n++;if(ok)s.ok++}}
  if(sn){x+=`<p class="lab st-h">Desafíos por tema</p><p class="sub">A la primera aciertas el <b>${pctOf(sok,sn)} %</b> (${sn} ${sn===1?'desafío':'desafíos'}).</p>`;
    const TL=Object.entries(S).filter(([,s])=>s.n>=3).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n||b[1].n-a[1].n).slice(0,4);
    if(TL.length){for(const[t,s]of TL)x+=`<div class="strow"><div class="strow-t"><span>${THN[t]}</span><b>${pctOf(s.ok,s.n)} %</b></div>${stMtr(pctOf(s.ok,s.n),100,THN[t]+': '+pctOf(s.ok,s.n)+' % de aciertos')}<small>${s.ok} de ${s.n} a la primera</small></div>`;
      x+=`<p class="note">Los temas que más te cuestan primero (con 3 desafíos o más).</p>`}
    else x+=`<p class="note">Con 3 desafíos o más de un tema verás aquí en cuáles fallas más.</p>`}
  return x+'</article>'}

