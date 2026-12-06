// ---------- contrarreloj de desafíos ----------
// 3 minutos, fuera al tercer fallo. Empieza fácil y cada acierto sube la dificultad. No cambia tu Elo de problemas.
const RUSH_MS=180000,RUSH_LIVES=3;
let rushRec=Object.assign({best:0,n:0,hist:[]},store.get('rush',{}));
// la dificultad sube por la lista ordenada de fácil a difícil: cada acierto avanza un 4,5 % de los desafíos
let RS=null;
function rushPick(R){RS=RS||PUZ.slice().sort((a,b)=>a.r-b.r);const used=new Set(R.used),c=Math.round(Math.min(.97,.02+R.score*.045)*(RS.length-1));
  for(let w=6;;w*=2){const L=RS.slice(Math.max(0,c-w),c+w+1).filter(p=>!used.has(p.id));if(L.length||w>RS.length)return L.length?L[Math.floor(Math.random()*L.length)]:RS[c]}}
function startRush(){tab='reto';setHash('desafios');const R={t0:Date.now(),score:0,miss:0,fails:[],used:[],end:null,flash:''};
  const p=rushPick(R);R.used.push(p.id);startEx({kind:'rush',list:[puzToEx(p)],puz:p,rush:R})}
function rushNext(){const R=act.rush,p=rushPick(R);R.used.push(p.id);act.puz=p;act.list.push(puzToEx(p));exLoad(act.list.length-1)}
function rushHit(){const R=act.rush;R.score++;R.flash='ok';act.st='wait';render();
  later(()=>{if(!act||act.rush!==R||R.end)return;R.flash='';rushNext()},380)}
function rushMiss(e){const R=act.rush;R.miss++;R.fails.push(act.puz.id);R.flash='bad';act.st='wait';
  const m=uciMove(e.sol[act.k*2]);hint=m?{m}:null;render();
  later(()=>{hint=null;if(!act||act.rush!==R||R.end)return;R.flash='';if(R.miss>=RUSH_LIVES)rushEnd('fallos');else rushNext()},1300)}
function rushEnd(why){const R=act.rush;if(R.end)return;R.end=why;cancel();busy=false;hint=null;act.st='end';
  R.newBest=R.score>rushRec.best;rushRec.best=Math.max(rushRec.best,R.score);rushRec.n++;rushRec.hist.unshift({d:today(),s:R.score});rushRec.hist=rushRec.hist.slice(0,10);
  store.set('rush',rushRec);sfx('end');render()}
setInterval(()=>{if(!act||act.kind!=='rush'||act.rush.end)return;const left=RUSH_MS-(Date.now()-act.rush.t0),el=$('rushT');
  if(el){el.textContent=fmtClk(left);el.classList.toggle('low',left<20000)}if(left<=0)rushEnd('tiempo')},100);
function rushPanel(){
  const R=act.rush,e=act.list[act.i];
  if(R.end){let x=`<p class="lg">Contrarreloj</p><h2>${R.end==='tiempo'?'¡Tiempo!':'Tres fallos'}</h2><div class="rushbig"><b>${R.score}</b><span>${R.score===1?'desafío resuelto':'desafíos resueltos'}</span></div>`;
    x+=R.newBest&&R.score>0?`<p class="okm">¡Nuevo récord personal!</p>`:`<p class="sub">Tu récord: ${rushRec.best}.</p>`;
    if(R.fails.length)x+=`<p class="lab" style="margin-top:12px">Los que fallaste, para intentarlos con calma</p><div class="chips">${R.fails.map(id=>{const p=PUZ.find(q=>q.id===id);return p?`<button class="chip" data-a="rushf" data-id="${id}">Dificultad ${p.r}</button>`:''}).join('')}</div>`;
    return x+`<div class="lact" style="margin-top:12px">${btn('rush','Otra vez',1)}${btn('rushx','Volver a los desafíos')}</div>`}
  const left=Math.max(0,RUSH_MS-(Date.now()-R.t0));
  let x=`<div class="rushh"><div><p class="lg">Contrarreloj</p><b id="rushT" class="rusht${left<20000?' low':''}">${fmtClk(left)}</b></div><div class="rushs"><b>${R.score}</b><span>resueltos</span></div></div>`;
  x+=`<div class="lives" aria-label="Fallos: ${R.miss} de ${RUSH_LIVES}">${[0,1,2].map(i=>`<span class="${i<R.miss?'x':''}">${i<R.miss?'✗':'●'}</span>`).join('')}</div>`;
  const N=mateOf(e);
  x+=R.flash==='bad'?`<p class="warn">✗ Fallo. La buena era la de la flecha.</p>`:R.flash==='ok'?`<p class="okm">✓ ¡Bien!</p>`:act.st==='intro'?`<p class="ask">Mira la jugada del rival…</p>`:`<p class="ask">${pc==='w'?'Juegan las blancas':'Juegan las negras'}${N?`: mate en ${N}`:''}.</p>`;
  return x+`<p class="sub">Desafío ${R.used.length} · dificultad ${e.r}</p><div class="lact">${btn('rushx','Abandonar')}</div>`}

