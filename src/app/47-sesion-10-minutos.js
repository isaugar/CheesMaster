// ---------- sesión de 10 minutos: tres pasos cortos elegidos según lo que más necesitas ----------
const SES_N={cmb:'¿Cuál es mejor?',deck:'Tus errores',puz:'Desafíos',vis:'A ciegas',vb:'Visión del tablero',val:'Adivina la valoración',rep:'Tu repertorio',fin:'Un final'};
let ses=null,sesTick=0,sesRec=store.get('sesRec',{n:0,last:''});if(!sesRec||typeof sesRec!=='object')sesRec={n:0,last:''};
function sesPlan(){const S=[{k:'cmb',min:2,why:'para calentar la vista'}],W=weak(),D=perfData().v;
  if(coach.deck.some(srDue))S.push({k:'deck',min:4,why:'los errores de tus partidas que toca repasar'});
  else{const th=W.list.length&&WTH[W.list[0][0]]?WTH[W.list[0][0]].reto:null;S.push({k:'puz',min:4,th,why:th?'del tema en el que más fallas en tus partidas':'para mantener la táctica'})}
  const MAP={tac:'puz',calc:'vis',vis:'vb',juic:'val',aper:'rep',fin:'fin'},ks=PERF_K.map(([k])=>k);
  const order=ks.filter(k=>D[k]!=null).sort((a,b)=>D[a]-D[b]).concat(ks.filter(k=>D[k]==null));
  for(const k of order){const m=MAP[k];if(S.some(x=>x.k===m))continue;if(m==='rep'&&!(repChosen().length&&repToday().length))continue;
    S.push({k:m,min:4,why:D[k]!=null?`tu habilidad más floja ahora mismo (${PERF_K.find(x=>x[0]===k)[1].toLowerCase()}, ${D[k]})`:`aún no tienes datos de ${PERF_K.find(x=>x[0]===k)[1].toLowerCase()}`});break}
  return S}
const sesBase=()=>({pst:pst.n,ok:pst.ok,cmb:cmbRec.n||0,vb:VB_M.reduce((a,[k])=>a+((vbRec[k]&&vbRec[k].n)||0),0),val:valRec.n||0,vis:visRec.n||0,due:coach.deck.filter(srDue).length,
  fin:FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0),rep:Object.values(repProg).reduce((a,v)=>a+((v&&v.n)||0),0)});
function sesStart(){ses={steps:sesPlan(),i:0,t0:0,b0:sesBase(),b:null,done:false,start:Date.now()};sesGo();clearInterval(sesTick);sesTick=setInterval(sesUpd,1000)}
function sesGo(){const st=ses.steps[ses.i];ses.t0=Date.now();ses.b=sesBase();st.hit=false;const k=st.k;
  if(k==='cmb'){cmbIntro();cmbStart()}
  else if(k==='deck')startDeck();
  else if(k==='puz'){if(st.th){retoTh=st.th;store.set('retoTh',retoTh)}loadStart();startReto()}
  else if(k==='vis'){visIntro();visStart()}
  else if(k==='vb'){vbIntro();vbStart()}
  else if(k==='val'){valIntro();valStart()}
  else if(k==='rep')startRepTrain(repToday());
  else if(k==='fin'){const f=FIN.find(f=>((finP[f.id]||{}).s||0)<3)||FIN[0];startFin(f.id)}
  window.scrollTo({top:0,behavior:'smooth'});render()}
// ¿ha cumplido ya el paso su objetivo?
function sesHit(st,b){const n=sesBase();return st.k==='cmb'?n.cmb>b.cmb:st.k==='deck'?n.due===0||n.pst-b.pst>=4:st.k==='puz'?n.pst-b.pst>=5:st.k==='vis'?n.vis>b.vis:st.k==='vb'?n.vb>b.vb:st.k==='val'?n.val>b.val:st.k==='fin'?n.fin>b.fin:st.k==='rep'?n.rep-b.rep>=3:false}
const sesLeft=()=>ses.steps[ses.i].min*60000-(Date.now()-ses.t0);
function sesUpd(){if(!ses){clearInterval(sesTick);return}if(ses.done)return;const st=ses.steps[ses.i];
  if(!st.hit&&sesHit(st,ses.b)){st.hit=true;renderSes()}const el=$('sesTime');if(el){const l=sesLeft();el.textContent=l>0?fmtClk(l):'¡tiempo!';if(l<=0&&!st.up){st.up=true;renderSes()}}}
function sesNext(){if(!ses)return;if(ses.i+1<ses.steps.length){ses.i++;sesGo();return}
  ses.done=true;const a=ses.b0,n=sesBase();ses.sum={min:Math.max(1,Math.round((Date.now()-ses.start)/60000)),puz:n.ok-a.ok,steps:ses.steps.length};
  const t=today();sesRec={n:(sesRec.n||0)+1,last:t,days:Object.assign({},sesRec.days||{},{[t]:1})};store.set('sesRec',sesRec);clearInterval(sesTick);renderSes()}
function sesEnd(){ses=null;clearInterval(sesTick);renderSes()}
function renderSes(){const el=$('sesBar');if(!el)return;if(!ses){el.hidden=true;el.innerHTML='';return}el.hidden=false;
  if(ses.done){el.innerHTML=`<div class="sesin"><b>¡Sesión completada!</b><span>${ses.sum.min} min · ${pl2(ses.steps.length,'paso','pasos')}${ses.sum.puz>0?` · ${pl2(ses.sum.puz,'desafío resuelto','desafíos resueltos')}`:''}</span><button class="chip" data-a="sesx">Cerrar</button></div>`;return}
  const st=ses.steps[ses.i],l=sesLeft();
  el.innerHTML=`<div class="sesin"><span class="sesdots" aria-hidden="true">${ses.steps.map((_,i)=>`<i class="${i<ses.i?'done':i===ses.i?'cur':''}"></i>`).join('')}</span>
    <span class="sest"><b>${ses.i+1}/${ses.steps.length} · ${SES_N[st.k]}</b><small>${st.hit?'¡Hecho!':st.why}</small></span><b class="sestime" id="sesTime">${l>0?fmtClk(l):'¡tiempo!'}</b>
    <button class="btn${st.hit||l<=0?' pri':''}" data-a="sesnext">${ses.i+1<ses.steps.length?'Siguiente':'Terminar'}</button><button class="sesx" data-a="sesx" aria-label="Dejar la sesión">✕</button></div>`}
function sesCard(){const S=sesPlan();
  return `<article class="card"><h2>Sesión de 10 minutos</h2><p class="sub">Tres pasos cortos según lo que más necesitas hoy: ${S.map(s=>`<b>${SES_N[s.k].toLowerCase()}</b>`).join(', ').replace(/, ([^,]*)$/,' y $1')}. Una barra arriba te lleva el tiempo y te dice cuándo pasar al siguiente.</p>
    <div class="lact">${btn('ses',ses&&!ses.done?'Seguir con la sesión':'Empezar la sesión',1)}</div>${sesRec.n?`<p class="note">Sesiones hechas: ${sesRec.n}${sesRec.last===today()?' (hoy ya has hecho una)':''}.</p>`:''}</article>`}
