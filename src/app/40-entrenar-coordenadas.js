// ---------- entrenar las coordenadas ----------
let coRec=Object.assign({},store.get('coord',{})),coMode=store.get('coMode','find'),coSide=store.get('coSide','w');
const coBest=()=>Math.max(0,...Object.values(coRec).filter(v=>typeof v==='number'));
function coordIntro(){cancel();clk=null;tab='reto';setHash('coordenadas');loadStart();pc=coSide==='b'?'b':'w';act={type:'coord',st:'intro'};render()}
function coNext(prev){let t;do t=Math.floor(Math.random()*64);while(t===prev);return t}
function coOpts(t){
  const r=t>>3,c=t&7,o=new Set([t,63-t]);
  const add=x=>{if(o.size<4&&x>=0&&x<64)o.add(x)};
  add(r*8+((c+1+Math.floor(Math.random()*7))%8));add(((r+1+Math.floor(Math.random()*7))%8)*8+c);
  while(o.size<4)o.add(Math.floor(Math.random()*64));
  return [...o].sort(()=>Math.random()-.5)}
function coordStart(){
  cancel();loadStart();const side=coSide==='r'?(Math.random()<.5?'w':'b'):coSide;pc=side;
  act={type:'coord',st:'run',mode:coMode,side,score:0,miss:0,end:Date.now()+30000,target:coNext(-1),flash:null};
  if(act.mode==='name')act.opts=coOpts(act.target);
  const me=act;me.tm=setInterval(()=>{if(act!==me){clearInterval(me.tm);return}const left=me.end-Date.now();
    const el=$('coordT');if(el)el.textContent=Math.max(0,left/1000).toFixed(1).replace('.',',');if(left<=0){clearInterval(me.tm);coordEnd()}},100);
  render()}
function coFlash(sq,ok){const me=act;act.flash={sq,ok,until:Date.now()+300};setTimeout(()=>{if(act===me&&me.flash&&Date.now()>=me.flash.until){me.flash=null;renderBoard()}},320)}
function coordTap(sq){
  if(!act||act.st!=='run'||act.mode!=='find')return;
  if(sq===act.target){act.score++;coFlash(sq,true);act.target=coNext(sq);sfx('move')}
  else{act.miss++;coFlash(sq,false)}
  render()}
function coordPick(v){
  if(!act||act.st!=='run'||act.mode!=='name')return;const t=act.target;
  if(v===t){act.score++;coFlash(t,true);sfx('move')}else{act.miss++;coFlash(t,false);act.wrong={pick:v,t}}
  act.target=coNext(t);act.opts=coOpts(act.target);render()}
function coordEnd(){
  if(!act||act.type!=='coord'||act.st!=='run')return;clearInterval(act.tm);
  const k=act.mode+'_'+act.side;act.prev=coRec[k]||0;act.rec=act.score>act.prev;if(act.rec)coRec[k]=act.score;coRec.n=(coRec.n||0)+1;store.set('coord',coRec);
  act.st='done';act.flash=null;render()}
function coordPanel(){
  const recs=[['find','Encuentra la casilla'],['name','Nombra la casilla']].map(([m,t])=>`${t}: ${['w','b'].map(s=>`${coRec[m+'_'+s]||'—'} con ${s==='w'?'blancas':'negras'}`).join(' · ')}`).join('<br>');
  if(act.st==='intro')return `<button class="back" data-a="coordx">← Volver a los desafíos</button><h2>Entrena las coordenadas</h2><p class="ln">Saber al instante el nombre de cada casilla te ayuda a leer partidas, a seguir las explicaciones y a calcular. Tienes 30 segundos: ¿cuántas aciertas?</p>`+
    `<p class="lab">Modo</p><div class="seg" id="segCoM">${[['find','Encuentra la casilla'],['name','Nombra la casilla']].map(([k,t])=>`<button data-a="com" data-v="${k}" class="${coMode===k?'on':''}">${t}</button>`).join('')}</div>`+
    `<p class="lab">Ves el tablero desde</p><div class="seg" id="segCoS">${[['w','Blancas'],['b','Negras'],['r','Al azar']].map(([k,t])=>`<button data-a="cos" data-v="${k}" class="${coSide===k?'on':''}">${t}</button>`).join('')}</div>`+
    `<div class="lact">${btn('cogo','Empezar',1)}</div><p class="sub">Tus récords<br>${recs}</p>`;
  if(act.st==='run'){
    let x=`<div class="corow"><span class="cot" id="coordT">${Math.max(0,(act.end-Date.now())/1000).toFixed(1).replace('.',',')}</span><span>Aciertos <b>${act.score}</b></span><span>Fallos <b>${act.miss}</b></span></div>`;
    if(act.mode==='find')x+=`<p class="ln">Toca la casilla <b class="cotg">${sqn(act.target)}</b></p>`;
    else x+=`<p class="ln">¿Qué casilla es la marcada?</p><div class="coopts">${act.opts.map(o=>`<button class="btn" data-a="coopt" data-v="${o}">${sqn(o)}</button>`).join('')}</div>${act.wrong?`<p class="sub">La anterior era ${sqn(act.wrong.t)}, no ${sqn(act.wrong.pick)}.</p>`:''}`;
    return x+`<div class="lact">${btn('coquit','Parar')}</div>`}
  const v=act.score>=25?'¡Velocidad de maestro!':act.score>=15?'Muy bien: ya te mueves con soltura por el tablero.':act.score>=8?'Bien. Si lo repites unos días, notarás la diferencia.':'Al principio cuesta. Repítelo unos días y verás cómo mejora.';
  return `<button class="back" data-a="coordx">← Volver a los desafíos</button><h2>Entrena las coordenadas</h2><p class="okm">${act.score} ${act.score===1?'acierto':'aciertos'}</p><p class="ln">${act.miss} ${act.miss===1?'fallo':'fallos'} · ${act.mode==='find'?'Encuentra la casilla':'Nombra la casilla'} con ${act.side==='w'?'blancas':'negras'}. ${act.rec?(act.prev?`¡Nuevo récord! (antes ${act.prev})`:'¡Primer récord!'):`Tu récord: ${act.prev}.`}</p><p class="sub">${v}</p>`+
    `<div class="lact">${btn('cogo','Otra vez',1)}${btn('coint','Cambiar de modo')}</div>`}

