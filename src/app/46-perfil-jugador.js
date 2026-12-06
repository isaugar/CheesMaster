// ---------- tu perfil de jugador: seis habilidades de 0 a 100, sacadas de lo que haces en la app ----------
const PERF_K=[['tac','Táctica'],['calc','Cálculo'],['vis','Visión'],['juic','Juicio'],['aper','Aperturas'],['fin','Finales']];
let perfH=store.get('perfH',[]);if(!Array.isArray(perfH))perfH=[];
function perfData(){const cl=x=>x==null||isNaN(x)?null:Math.max(0,Math.min(100,Math.round(x)));
  const avg=L=>{const v=L.filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
  const vl=VIS_LV.filter(l=>visRec['l'+l.n]!=null);
  const ch=repChosen(),lines=ch.flatMap(r=>r.lines.map((_,i)=>lineSt(r,i)));
  const fs=Object.keys(finP).length?FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0):null;
  const v={tac:pst.n>=5?cl((pst.r-600)/16):null,
    calc:vl.length||rushRec.best?cl(Math.max(VIS_LV.reduce((a,l)=>a+(visRec['l'+l.n]||0)*(l.n===3?4:3),0),(rushRec.best||0)*4)):null,
    vis:cl(avg([...VB_M.map(([k])=>vbRec[k]&&vbRec[k].n?vbRec[k].best:null),antRec.n?antRec.best:null,cmbRec.n?Math.min(100,(cmbRec.best||0)*5):null])),
    juic:valRec.n?cl((valRec.best||0)*5):null,
    aper:lines.length&&lines.some(Boolean)?cl(100*lines.reduce((a,s)=>a+(s?Math.min(s.box||0,SRI.length+1):0),0)/(lines.length*(SRI.length+1))):null,
    fin:fs!=null?cl(100*fs/(FIN.length*3)):null};
  const an=games.filter(g=>g.an&&g.an.done&&g.an.acc&&g.an.acc[0]!=null).slice(0,10);
  return{v,acc:an.length?Math.round(avg(an.map(g=>g.an.acc[0]))):null,accN:an.length}}
// una foto por semana para ver cómo cambias
function perfSnap(v){const t=today(),last=perfH[perfH.length-1];if(last&&dnum(t)-dnum(last.d)<7){if(last.d===t){last.v=v;store.set('perfH',perfH)}return}
  perfH=perfH.concat([{d:t,v}]).slice(-26);store.set('perfH',perfH)}
function perfPrev(){const t=dnum(today());for(let i=perfH.length-1;i>=0;i--)if(t-dnum(perfH[i].d)>=7)return perfH[i];return null}
function perfRadar(v,pv){const W=300,H=250,cx=150,cy=128,R=88,n=PERF_K.length,ang=i=>-Math.PI/2+i*2*Math.PI/n;
  const pt=(i,x)=>[cx+Math.cos(ang(i))*R*x/100,cy+Math.sin(ang(i))*R*x/100],poly=f=>PERF_K.map(([k],i)=>pt(i,f(k)).map(z=>z.toFixed(1)).join(',')).join(' ');
  let g='';for(const r of[25,50,75,100])g+=`<polygon points="${PERF_K.map((_,i)=>pt(i,r).map(z=>z.toFixed(1)).join(',')).join(' ')}" class="pfg"/>`;
  PERF_K.forEach((_,i)=>{const[x,y]=pt(i,100);g+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="pfg"/>`});
  if(pv)g+=`<polygon points="${poly(k=>pv[k]||0)}" class="pfp"/>`;
  g+=`<polygon points="${poly(k=>v[k]||0)}" class="pfn"/>`;
  PERF_K.forEach(([k,t],i)=>{const[x,y]=pt(i,v[k]||0);if(v[k]!=null)g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="pfd"><title>${t}: ${v[k]}</title></circle>`;
    const[lx,ly]=pt(i,122),a=Math.abs(lx-cx)<8?'middle':lx<cx?'end':'start';g+=`<text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" text-anchor="${a}" class="pft${v[k]==null?' off':''}">${t}</text>`});
  return `<svg class="pfr" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de tu perfil: ${PERF_K.map(([k,t])=>`${t} ${v[k]==null?'sin datos':v[k]}`).join(', ')}">${g}</svg>`}
const PERF_GO={tac:['reto','Desafíos'],calc:['vis','A ciegas'],vis:['vb','Visión'],juic:['val','Valoración'],aper:['perfrep','Repertorio'],fin:['perffin','Finales']};
const PERF_TIP={tac:'tu Elo de desafíos',calc:'a ciegas y contrarreloj',vis:'visión del tablero, Anticipa y ¿Cuál es mejor?',juic:'Adivina la valoración',aper:'las líneas de tu repertorio que dominas',fin:'las estrellas de la escuela de finales'};
function perfCard(){const D=perfData(),v=D.v,have=PERF_K.filter(([k])=>v[k]!=null);
  if(have.length<2&&D.acc==null)return `<article class="card"><h2>Tu perfil de jugador</h2><p class="sub">Haz unos cuantos desafíos y algún entrenamiento (a ciegas, visión del tablero, finales…) y aquí verás tus seis habilidades en un gráfico, con cómo cambian cada semana.</p></article>`;
  perfSnap(v);const P=perfPrev(),pv=P&&P.v;
  const rows=PERF_K.map(([k,t])=>{const x=v[k],d=pv&&x!=null&&pv[k]!=null?x-pv[k]:null;
    return `<div class="pfrow"><span class="pfn2">${t}</span><span class="pfbar" aria-hidden="true"><i style="width:${x||0}%"></i></span><b>${x==null?'—':x}</b><span class="pfd2${d>0?' up':d<0?' down':''}">${d?(d>0?'+':'−')+Math.abs(d):''}</span></div>`}).join('');
  const best=have.slice().sort((a,b)=>v[b[0]]-v[a[0]])[0],worst=have.slice().sort((a,b)=>v[a[0]]-v[b[0]])[0],none=PERF_K.filter(([k])=>v[k]==null);
  return `<article class="card"><h2>Tu perfil de jugador</h2><p class="sub">Seis habilidades de 0 a 100, sacadas de lo que haces en Cheesmaster.${pv?` En gris, cómo estabas el ${P.d.split('-').reverse().slice(0,2).join('/')}.`:' Cada semana se guarda una foto para que veas cómo cambias.'}</p>
    ${perfRadar(v,pv)}<div class="pfl">${rows}</div>
    ${best&&worst&&best!==worst?`<p class="ln">Tu punto fuerte: <b>${best[1].toLowerCase()}</b>. Lo que más te conviene entrenar: <b>${worst[1].toLowerCase()}</b>.</p><div class="lact"><button class="btn pri" data-a="perfgo" data-k="${worst[0]}">Entrenar ${worst[1].toLowerCase()}</button></div>`:''}
    ${none.length?`<p class="note">Sin datos todavía: ${none.map(([k,t])=>`${t.toLowerCase()} (sale de ${PERF_TIP[k]})`).join('; ')}.</p>`:''}
    ${D.acc!=null?`<p class="ln">Precisión media en tus últimas ${pl2(D.accN,'partida analizada','partidas analizadas')}: <b>${D.acc} %</b>.</p>`:''}</article>`}
