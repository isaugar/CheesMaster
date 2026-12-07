// ---------- tu Elo: inicial, previsión y evolución ----------
const ELO0=[[400,'Nunca he jugado'],[800,'Sé mover las piezas'],[1000,'Juego de vez en cuando'],[1200,'Juego a menudo (online)'],[1500,'Juego en un club']];
let eloUI=null;
const eloK=()=>coach.n<15?40:20;
function eloSet(v){v=Math.max(100,Math.min(2800,Math.round(v)));const first=coach.elo==null&&!coach.n;coach.elo=v;coach.seed=v;coach.eh=(coach.eh||[]).concat([{d:today(),e:v,s:1}]).slice(-100);eloUI=null;
  // la primera vez, la máquina pasa a jugar a tu nivel («Según tu Elo»): elegir «Nunca he jugado» y seguir contra 1500 no tendría sentido
  let now=false;if(first){coach.auto=true;if(!game||over||act||moves.length-(game.base||0)<2){prof=nearestProf(v);saveCfg();now=true}}
  saveCoach();toast(`Tu Elo inicial: ${v}. Ahora sube o baja con cada partida.${first?` La máquina juega a tu nivel${now?'':' desde la próxima partida'}.`:''}`);render()}
// Bienvenida: la primera vez, una sola pregunta que ajusta tu Elo y el nivel de la máquina, y cómo se mueven las piezas
const helloNeed=()=>!/[?&]test\b/.test(location.search)&&!store.get('hello',0)&&coach.elo==null&&!coach.n&&!coach.skip&&!games.length;
function helloShow(){
  let el=$('helloDlg');if(!el){el=document.createElement('div');el.id='helloDlg';el.className='sheet';el.innerHTML='<div class="sheetIn" id="helloIn" role="dialog" aria-modal="true" aria-labelledby="helloT"></div>';document.body.appendChild(el)}
  $('helloIn').innerHTML=`<h2 id="helloT">¡Hola! ¿Cuánto sabes de ajedrez?</h2><p class="sub" style="margin:4px 0 12px">Así la máquina juega a tu nivel desde la primera partida. Después tu Elo sube o baja solo con cada partida.</p>
    <div class="topics elo0">${ELO0.map(([v,t])=>`<button class="topic" data-hello="${v}"><span class="tick">${v}</span><span class="tt">${t}</span></button>`).join('')}</div>
    <p class="note" style="margin:12px 0">Para mover, toca una pieza y luego la casilla adonde va, o arrástrala.</p>
    <div class="lact"><button class="btn" data-hello="0">Ahora no</button></div>`;
  el.hidden=false;document.body.classList.add('noscroll');el.querySelector('[data-hello]').focus()}
function helloClose(v){
  if(v==='pp'||v==='go'){const el=$('helloDlg');if(el)el.hidden=true;document.body.classList.remove('noscroll');if(v==='pp')ppStart(0,0);else render();return}
  store.set('hello',1);if(+v)eloSet(+v);
  // quien nunca ha jugado: antes de la primera partida, ¿aprender a mover las piezas?
  if(+v===400&&typeof ppDone==='function'&&!ppDone()){$('helloIn').innerHTML=`<h2 id="helloT">¿Empezamos por lo básico?</h2><p class="sub" style="margin:4px 0 14px">En ${PP.length} lecciones cortas aprendes cómo se mueve cada pieza, cómo se come, las jugadas especiales y a leer las jugadas. Son unos minutos.</p><div class="lact"><button class="btn pri" data-hello="pp">Sí, enséñame</button><button class="btn" data-hello="go">Prefiero jugar ya</button></div><p class="note" style="margin-top:12px">Las tienes siempre en la Ruta: «Primeros pasos».</p>`;$('helloIn').querySelector('[data-hello]').focus();return}
  const el=$('helloDlg');if(el)el.hidden=true;document.body.classList.remove('noscroll');render()}
document.addEventListener('click',e=>{const el=$('helloDlg');if(!el||el.hidden)return;const b=e.target.closest('#helloDlg [data-hello]');if(b){helloClose(b.dataset.hello);return}if(e.target===el)helloClose(0)});
document.addEventListener('keydown',e=>{const el=$('helloDlg');if(!el||el.hidden)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();helloClose(0);return}
  if(e.key==='Tab'){const B=[...el.querySelectorAll('[data-hello]')],i=B.indexOf(document.activeElement);e.preventDefault();B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus()}},true);
function eloPreview(opp){
  if(coach.elo==null)return null;if(coach.seed==null&&coach.n<5)return{prov:5-coach.n};
  const E=1/(1+Math.pow(10,(opp-coach.elo)/400)),K=eloK();return{w:Math.round(K*(1-E)),d:Math.round(K*(.5-E)),l:Math.round(K*E)}}
function eloChart(){
  const H=(coach.eh||[]).filter(x=>x&&typeof x.e==='number').slice(-40);if(H.length<2)return'';
  const W=300,Hh=70,es=H.map(h=>h.e),mn=Math.min(...es),mx=Math.max(...es),sp=Math.max(40,mx-mn),lo=mn-(sp-(mx-mn))/2;
  const pt=(h,i)=>[(i/(H.length-1)*(W-8)+4).toFixed(1),(Hh-6-(h.e-lo)/sp*(Hh-12)).toFixed(1)];
  const path=H.map((h,i)=>(i?'L':'M')+pt(h,i).join(' ')).join(' '),last=pt(H[H.length-1],H.length-1),d=H[H.length-1].e-H[0].e;
  return`<div class="eloch"><svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img" aria-label="Evolución de tu Elo: de ${H[0].e} a ${H[H.length-1].e}"><path d="${path}" fill="none" stroke="var(--acc2)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="${last[0]}" cy="${last[1]}" r="3.5" fill="var(--acc2)"/></svg>
    <div class="elochl"><span>${H.length===(coach.eh||[]).length&&H[0].s?'Inicio':'Hace '+(H.length-1)+' partidas'}: ${H[0].e}</span><span>Máx. ${mx}</span><span>Ahora: <b>${H[H.length-1].e}</b> <b class="${d>=0?'up':'down'}">${d>=0?'+':''}${d}</b></span></div></div>`}
function eloChooser(){
  return`<p class="sub" style="margin:4px 0 10px">${coach.n?'Ajusta tu Elo. A partir de aquí sigue subiendo o bajando con cada partida.':'¿Con qué Elo empiezas? Después sube o baja con cada partida normal contra la máquina.'}</p><div class="topics elo0">${ELO0.map(([v,t])=>`<button class="topic" data-a="eloset" data-v="${v}"><span class="tick">${v}</span><span class="tt">${t}</span></button>`).join('')}</div>
    <div class="elorow"><input id="eloIn" type="number" inputmode="numeric" min="100" max="2800" placeholder="Mi Elo de Lichess, Chess.com o FIDE"><button class="btn" data-a="elonum">Usar</button></div><p class="warn" id="eloErr" hidden></p>
    <div class="lact">${coach.n||coach.elo!=null?btn('elox','Cancelar'):`<button class="chip" data-a="eloskip">No lo sé: calcúlalo con mis 5 primeras partidas</button>`}</div>`}

