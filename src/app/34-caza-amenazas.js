// ---------- caza de amenazas: tras cada jugada del rival, ¿qué amenaza? Luego, defiéndete ----------
// Amenaza = un jaque mate o una captura (o coronación) que te gana al menos 2 puntos de material. Posiciones de tus partidas
// (te toca mover, justo después de su jugada) y, si no llegan, de los desafíos. Unas pocas no tienen ninguna amenaza.
let amzRec=store.get('amz',{});if(!amzRec||typeof amzRec!=='object')amzRec={};
function amzThr(fen){return withSaved(()=>{setPos(fen);if(VR||inCheck(T)||!legal().length)return null;const me=T;T=me==='w'?'b':'w';EP=-1;
  const L=thrList();for(const x of L)if(x.kind==='mat')x.def=attacked(x.t,me);return L})}
const amzG=L=>[...new Set(L.map(x=>x.g))];
function amzPool(){
  const TH=[],QU=[],G=games.filter(g=>g.moves&&g.moves.length>=24&&!g.start&&!g.var).sort(()=>Math.random()-.5);let bud=170;
  for(const g of G){if(bud<=0||TH.length>=14&&QU.length>=6)break;let P;try{P=gamePos(g)}catch(e){continue}
    const I=[];for(let i=10;i<g.moves.length;i++)if(P[i]&&P[i].T===g.pc)I.push(i);I.sort(()=>Math.random()-.5);
    for(const i of I.slice(0,5)){bud--;const thr=amzThr(P[i].fen);if(!thr)continue;const n=amzG(thr).length,u=g.moves[i-1];
      const e={fen:P[i].fen,me:g.pc,thr,last:u?{f:sqi(u.slice(0,2)),t:sqi(u.slice(2,4))}:null,src:'g',gl:`contra ${g.src?escH(g.on||'¿?'):g.rivN?escH(/^Tu /.test(g.rivN)?'t'+g.rivN.slice(1):g.rivN):`la máquina (${g.opp} Elo)`}, jugada ${Math.floor(i/2)+1}`};
      if(n>=1&&n<=3)TH.push(e);else if(!n)QU.push(e)}}
  const nT=Math.min(7,TH.length),nQ=Math.min(3,QU.length),out=TH.slice(0,nT).concat(QU.slice(0,nQ));
  if(out.length<10){let need=10-out.length,q=Math.max(0,3-nQ);
    for(const p of PUZ.slice().sort(()=>Math.random()-.5)){if(need<=0)break;const thr=amzThr(p.fen);if(!thr)continue;const n=amzG(thr).length,me=p.fen.split(' ')[1];
      const e={fen:p.fen,me,thr,last:null,src:'p'};if(n>=1&&n<=3&&need>q){out.push(e);need--}else if(!n&&q>0){out.push(e);need--;q--}}}
  return out.sort(()=>Math.random()-.5)}
function amzIntro(){cancel();clk=null;tab='reto';setHash('amenazas');loadStart();pc='w';act={type:'amz',st:'intro'};render()}
function amzStart(){cancel();act={type:'amz',st:'mark',list:amzPool(),i:0,ok:0,dok:0,dn:0,t0:Date.now()};if(act.list.length)amzLoad();else render()}
function amzLoad(){const e=act.list[act.i];loadStart(e.fen);act.me=e.me;Object.assign(act,{st:'mark',marks:[],r:null,tries:0,fail:null,best:null,msg:''});
  T=e.me==='w'?'b':'w';EP=-1;pc=T;render()}
function amzMove(m){// marcar: la jugada del rival no se hace, se queda como flecha (tocarla otra vez la quita)
  sel=-1;promo=null;if(act.st==='def')return amzDefMove(m);if(act.st!=='mark')return;
  const k=m.f+'-'+m.t,i=act.marks.findIndex(x=>x.k===k);
  if(i>=0){act.marks.splice(i,1);srSay('Marca quitada.')}else{const sn=san(m,legal());act.marks.push({f:m.f,t:m.t,k,san:sn,c:m.c||''});sfx('move');srSay(`Marcada: ${sn}.`)}
  render()}
function amzCheck(){if(!act||act.st!=='mark')return;const e=act.list[act.i],Gs=amzG(e.thr),fd=new Set(),bad=[];
  for(const x of act.marks){const h=e.thr.find(y=>y.k===x.k)||e.thr.find(y=>y.kind==='mat'&&y.t===x.t);if(h)fd.add(h.g);else bad.push(x)}
  act.r={ok:fd.size,miss:Gs.filter(g=>!fd.has(g)),bad,fd:[...fd]};const perf=!act.r.miss.length&&!bad.length;if(perf)act.ok++;
  // la mejor defensa (en la posición de verdad, te toca a ti)
  if(e.thr.length)act.best=withSaved(()=>{setPos(e.fen);const L=legal(),tg=new Set(e.thr.map(x=>x.t));let b=null;
    for(const m of L){const own=pzv(m.c)+(m.pr?pzv(m.pr)-1:0);make(m);const R=thrMax();unmake(m);const net=R.mate?-99:own-R.g,sc=net*10+(tg.has(m.f)?1:0);
      if(!b||sc>b.sc)b={f:m.f,t:m.t,pr:m.pr||'',net,sc,san:san(m,L)}}return b});
  act.st='res';sfx(perf?'ok':'bad');srSay(perf?(Gs.length?'Bien visto: has encontrado todas las amenazas.':'Correcto: no amenazaba nada.'):`Se te ${act.r.miss.length===1?'ha escapado una amenaza':act.r.miss.length?'han escapado '+act.r.miss.length+' amenazas':'han colado marcas que no eran amenazas'}.`);render()}
function amzDef(){if(!act||act.st!=='res'||!act.best)return;const e=act.list[act.i];loadStart(e.fen);pc=e.me;act.st='def';act.tries=0;act.fail=null;act.msg='';act.dn++;render()}
function amzDefMove(m){const e=act.list[act.i],own=pzv(m.c)+(m.pr?pzv(m.pr)-1:0);make(m);const R=thrMax();unmake(m);const net=R.mate?-99:own-R.g;
  if(net>=-1){applyMove(m);if(!act.tries)act.dok++;act.st='defok';act.fail=null;act.msg=act.tries?'Ahora sí: ya no te gana nada.':'¡Bien defendido! Ya no te gana nada.';sfx('ok');srSay(act.msg);render();return}
  act.tries++;const r=R.m,sn=r?withSaved(()=>{make(m);const L=legal();const x=L.find(y=>y.f===r.f&&y.t===r.t&&(y.pr||'')===(r.pr||''));return x?san(x,L):''}):'';
  act.fail=r?{f:r.f,t:r.t}:null;act.msg=`Así no: ${R.mate?`te da mate con <b>${sn}</b>`:`responde <b>${sn}</b> y te gana ${pl2(R.g-own,'punto','puntos')} de material`}.${act.tries>=2?'':' Prueba otra jugada.'}`;
  if(act.tries>=2){act.st='sol'}sfx('bad');srSay(act.msg.replace(/<[^>]+>/g,''));render()}
function amzEnd(){const n=act.list.length,R=amzRec;act.prev=R.n?R.best:null;act.rec=act.ok>(R.best||0);act.secs=Math.round((Date.now()-act.t0)/1000);
  amzRec={best:Math.max(R.best||0,act.ok),n:(R.n||0)+1,perf:(R.perf||0)+(act.ok===n?1:0)};store.set('amz',amzRec);hoyAdd('learn');act.st='done';render()}
function amzArrows(){if(!act||act.type!=='amz'||!act.list||!act.list[act.i])return[];const e=act.list[act.i],out=[];
  if(e.last&&act.st!=='defok')out.push({m:e.last,c:'#8a8f98'});
  if(act.st==='mark')for(const x of act.marks)out.push({m:x,c:'#2f6fed'});
  if(act.st==='res'){const r=act.r;for(const g of amzG(e.thr)){const ok=r.fd.includes(g),x=(ok&&act.marks.map(y=>e.thr.find(z=>z.k===y.k&&z.g===g)||(g[0]==='t'&&y.t===+g.slice(1)?y:null)).find(Boolean))||e.thr.find(y=>y.g===g);out.push({m:x,c:ok?'#2f9e44':'#e8890c'})}
    for(const x of r.bad)out.push({m:x,c:'#d04545'})}
  if((act.st==='def'||act.st==='sol')&&act.fail)out.push({m:act.fail,c:'#d04545'});
  if(act.st==='sol'&&act.best)out.push({m:act.best,c:'#2f6fed'});
  return out}
function amzWhy(x,me){if(x.kind==='mate')return `<b>${x.san}</b> es jaque mate.`;
  const what=x.c?`se come ${ART[x.c.toLowerCase()]} de ${sqn(x.t)}${x.def?'':' (no lo defiende nadie)'}`:'corona';
  return `<b>${x.san}</b> ${what} y te gana ${pl2(x.gain,'punto','puntos')} de material.`}
function amzSt(){const s=act.st;if(s==='intro')return 'Caza de amenazas';if(s==='done')return `Caza de amenazas · <b>${act.ok} de ${act.list.length}</b>`;
  if(s==='mark')return `Caza de amenazas · <b>¿qué amenaza el rival?</b>`;if(s==='res')return act.r&&!act.r.miss.length?(act.r.bad.length?'<b>Casi:</b> te sobra alguna marca':'<b>¡Bien visto!</b>'):'<b>Mira lo que se te escapó</b>';
  if(s==='def')return `Defiéndete · juegan las <b>${colN(act.me)}</b>`;if(s==='defok')return '<b>¡Bien defendido!</b>';return 'Mira una defensa'}
function amzPanel(){const back='<button class="back" data-a="amzx">← Volver a los desafíos</button>';
  if(act.st==='intro'){const ng=games.filter(g=>g.moves&&g.moves.length>=24&&!g.start).length;
    return `${back}<h2>Caza de amenazas</h2><p class="ln">El hábito que más partidas salva: cada vez que tu rival mueve, antes de pensar en tu plan, pregúntate <b>qué amenaza</b>.</p>
    <p class="sub">1. Te toca mover. Marca cada amenaza del rival haciendo su jugada en el tablero: se queda como flecha (tócala otra vez para quitarla). Si no amenaza nada, dilo.<br>2. Si había amenazas, defiéndete con una jugada que lo salve todo.</p>
    <p class="sub">Cuenta como amenaza un jaque mate o una captura que te gana material: una pieza, la calidad o más.</p>
    <p class="sub">${ng?'Las posiciones salen de tus partidas, justo después de la jugada del rival.':'Aún no tienes partidas guardadas: de momento uso posiciones de los desafíos.'}</p>
    <div class="lact">${btn('amzgo','Empezar',1)}</div>${amzRec.n?`<p class="sub">Tu récord: ${amzRec.best} de 10.</p>`:''}`}
  if(act.st==='done'){const n=act.list.length,v=act.ok===n?'¡No se te escapa nada!':act.ok>=n*.7?'Muy bien: lo ves casi todo.':act.ok>=n*.4?'Bien. Hazlo unos días seguidos y saldrá solo en tus partidas.':'Al principio cuesta. Tras cada jugada del rival, mira: ¿qué piezas ataca?, ¿me puede dar jaque?';
    return `${back}<h2>Caza de amenazas</h2><p class="okm">${act.ok} de ${n}</p><p class="ln">Has visto todo en ${act.ok} de ${n} posiciones${act.dn?` y te has defendido a la primera en ${act.dok} de ${act.dn}`:''}. ${act.rec?(act.prev!=null?`¡Nuevo récord! (antes ${act.prev})`:'Primer récord.'):`Tu récord: ${act.prev}.`}</p><p class="ln">${v}</p><div class="lact">${btn('amzgo','Otra serie',1)}</div>`}
  if(!act.list.length)return `${back}<p class="ln">No he encontrado posiciones. Juega alguna partida y vuelve.</p>`;
  const e=act.list[act.i],L=act.list.length;let x=`<p class="lg">Caza de amenazas · ${act.i+1} de ${L}</p>`;
  const from=e.src==='g'?`De tu partida ${e.gl}.`:'Posición de una partida real.';
  if(act.st==='mark'){x+=`<p class="ln">${from} Juegas con ${colN(e.me)}${e.last?' y la flecha gris es la última jugada del rival':''}. <b>¿Qué amenaza?</b> Haz sus jugadas peligrosas en el tablero.</p>`;
    if(act.marks.length)x+=`<p class="sub">Tus marcas: ${act.marks.map(m=>`<button class="chip" data-a="amzun" data-k="${m.k}" aria-label="Quitar la marca ${m.san}">${m.san} ✕</button>`).join(' ')}</p>`;
    return x+`<div class="lact">${act.marks.length?btn('amzcheck','Comprobar',1):btn('amzcheck','No amenaza nada',1)}${btn('amzquit','Parar')}</div>`}
  const nx=act.i+1<L?btn('amznext','Siguiente',1):btn('amznext','Ver resultado',1);
  if(act.st==='res'){const r=act.r,perf=!r.miss.length&&!r.bad.length;
    x+=`<p class="okm">${!e.thr.length?(perf?'Correcto: no amenaza nada':'No amenazaba nada'):perf?'¡Las has visto todas!':`${pl2(r.ok,'amenaza vista','amenazas vistas')}${r.miss.length?`, ${r.miss.length} sin ver`:''}`}</p>`;
    const items=amzG(e.thr).map(g=>{const T=e.thr.filter(y=>y.g===g),ok=r.fd.includes(g);return `<li class="${ok?'y':'n'}">${T[0].kind==='mate'?`${T.map(y=>`<b>${y.san}</b>`).join(' o ')} ${T.length>1?'son':'es'} jaque mate.`:amzWhy(T.sort((a,b)=>b.gain-a.gain)[0],e.me)}</li>`});
    for(const b of r.bad)items.push(`<li class="x"><b>${b.san}</b> ${b.c?'no te gana nada: lo tienes bien defendido':'no amenaza nada directo'}.</li>`);
    if(items.length)x+=`<ul class="vbl">${items.join('')}</ul>`;else x+=`<p class="ln">Puedes jugar tranquilo: no hay capturas que te ganen material ni mates.</p>`;
    if(e.thr.length&&act.best&&act.best.net>=-1)return x+`<div class="lact">${btn('amzdef','Defiéndete',1)}${act.i+1<L?btn('amznext','Saltar'):btn('amznext','Ver resultado')}</div>`;
    if(e.thr.length&&act.best)x+=`<p class="ln">Aquí ya no hay forma de salvarlo todo: lo menos malo era <b>${act.best.san}</b>.</p>`;
    return x+`<div class="lact">${nx}</div>`}
  if(act.st==='def')return x+`<p class="ln">Te toca: juega una jugada que <b>lo salve todo</b> (mover la pieza, defenderla, tapar o contraatacar con algo más gordo).</p>${act.msg?`<p class="ln">${act.msg}</p>`:''}<div class="lact">${btn('amzsol','Ver una defensa')}${btn('amzquit','Parar')}</div>`;
  if(act.st==='defok')return x+`<p class="okm">${act.msg}</p><div class="lact">${nx}</div>`;
  return x+`${act.msg?`<p class="ln">${act.msg}</p>`:''}<p class="ln">Una defensa: <b>${act.best.san}</b> (flecha azul).</p><div class="lact">${nx}</div>`}
