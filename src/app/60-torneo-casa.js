// ---------- torneo en casa: liguilla o eliminatoria para jugar en el mismo móvil ----------
let casa=store.get('casa',null),casaH=store.get('casaH',[]),casaPend=null;
let casaUI={open:false,ret:null,names:['','',''],fmt:'liga',v:1,pick:null,end:false};
if(casa&&(!Array.isArray(casa.P)||!Array.isArray(casa.R)))casa=null;
const casaSave=()=>store.set('casa',casa);
const casaNm=i=>i<0?'':casa.P[i];
function casaRR(n,v){
  const ids=[...Array(n).keys()];if(n%2)ids.push(-1);const m=ids.length,R=[];let a=ids.slice();
  for(let r=0;r<m-1;r++){const pr=[];for(let k=0;k<m/2;k++){const x=a[k],y=a[m-1-k];if(x===-1||y===-1){pr.push({w:x===-1?y:x,b:-1,res:'bye'});continue}
      const sw=k===0?r%2===1:k%2===1;pr.push(sw?{w:y,b:x,res:null}:{w:x,b:y,res:null})}
    R.push(pr.sort((p,q)=>(p.b===-1)-(q.b===-1)));a=[a[0],a[m-1]].concat(a.slice(1,m-1))}
  if(v===2)R.push(...R.map(pr=>pr.map(p=>p.b===-1?{w:p.w,b:-1,res:'bye'}:{w:p.b,b:p.w,res:null})));return R}
function casaKO0(n){let S=1;while(S<n)S*=2;const pr=[];for(let k=0;k<S/2;k++){const x=k,y=S-1-k;pr.push(y>=n?{w:x,b:-1,res:'bye'}:{w:x,b:y,res:null})}return[pr]}
const casaWin=p=>p.res==='bye'?p.w:p.res==='1-0'?p.w:p.res==='0-1'?p.b:p.res==='½'&&p.pass!=null?p.pass:null;
function casaStand(){
  const S=casa.P.map((nm,i)=>({i,nm,pts:0,pj:0,w:0,sb:0})),res=[];
  for(const R of casa.R)for(const p of R){if(p.b<0||!p.res)continue;const a=p.res==='1-0'?1:p.res==='0-1'?0:.5;S[p.w].pts+=a;S[p.b].pts+=1-a;S[p.w].pj++;S[p.b].pj++;if(a===1)S[p.w].w++;if(a===0)S[p.b].w++;res.push([p.w,p.b,a])}
  for(const[x,y,a]of res){S[x].sb+=a*S[y].pts;S[y].sb+=(1-a)*S[x].pts}
  return S.sort((a,b)=>b.pts-a.pts||b.sb-a.sb||b.w-a.w||a.i-b.i)}
function casaCheck(){
  if(casa.fmt==='liga'){if(casa.R.every(R=>R.every(p=>p.res))){casa.done=true;casa.champ=casaStand()[0].i}}
  else{const L=casa.R[casa.R.length-1];if(L.some(p=>casaWin(p)==null))return;const W=L.map(casaWin);
    if(W.length===1){casa.done=true;casa.champ=W[0]}else{const pr=[];for(let k=0;k<W.length;k+=2)pr.push(casa.R.length%2?{w:W[k+1],b:W[k],res:null}:{w:W[k],b:W[k+1],res:null});casa.R.push(pr)}}
  if(casa.done&&!casa.hist){casa.hist=1;casaH.unshift({d:today(),fmt:casa.fmt,n:casa.P.length,champ:casa.P[casa.champ]});casaH=casaH.slice(0,10);store.set('casaH',casaH)}}
function casaSet(r,k,res,pass){
  const p=casa&&casa.R[r]&&casa.R[r][k];if(!p||p.b<0)return;
  if(casa.fmt==='ko'&&r<casa.R.length-1&&casaWin(p)!=null){toast('Esa eliminatoria ya cuenta para la ronda siguiente.');return}
  p.res=res;p.pass=res==='½'&&casa.fmt==='ko'?(pass!=null?pass:null):undefined;casaUI.pick=res==='½'&&casa.fmt==='ko'&&pass==null?r+'-'+k:null;casaCheck();casaSave()}
function casaStart(){
  const N=[...document.querySelectorAll('#casaIn .casain')].map((e,i)=>e.value.replace(/[<>&"]/g,'').trim().slice(0,16)||'Jugador '+(i+1));
  if(N.length<2){toast('Hacen falta al menos dos jugadores.');return}
  if(new Set(N.map(s=>s.toLowerCase())).size<N.length){toast('Hay dos jugadores con el mismo nombre.');return}
  casaUI.names=N.slice();casa={id:Date.now(),d:today(),fmt:casaUI.fmt,v:casaUI.fmt==='liga'?casaUI.v:1,P:N,R:casaUI.fmt==='liga'?casaRR(N.length,casaUI.v):casaKO0(N.length),done:false};
  casaCheck();casaSave();render();const h=$('casaT');if(h)h.focus()}
function casaPlay(r,k){
  const p=casa&&casa.R[r]&&casa.R[r][k];if(!p||p.b<0)return;casaShow(false);
  duo=true;rivOn=false;store.set('duo',true);store.set('rivOn',false);casaPend={id:casa.id,r,k,w:p.w,b:p.b};newGame();window.scrollTo({top:0,behavior:'smooth'})}
function casaFromGame(){
  const C=game.casa,p=casa&&casa.id===C.id&&casa.R[C.r]&&casa.R[C.r][C.k];if(!over||!p||p.w!==C.w||p.b!==C.b||p.res)return;
  const res=over.indexOf('Ganan las blancas')>=0?'1-0':over.indexOf('Ganan las negras')>=0?'0-1':'½';casaSet(C.r,C.k,res);game.casaEnd={res}}
const casaRN=(r)=>{if(casa.fmt==='liga')return `Ronda ${r+1}`;const n=casa.R[r].length;return n===1?'Final':n===2?'Semifinales':n===4?'Cuartos de final':`Ronda ${r+1}`};
function casaCard(){
  let x=`<div class="rpgh"><div class="rpgw"><h2 id="casaT" tabindex="-1" class="casat">Torneo en casa</h2></div><button class="xbtn" data-a="casaclose" aria-label="Cerrar">✕</button></div>`;
  if(!casa){
    const N=casaUI.names,np=N.length,ng=casaUI.fmt==='liga'?np*(np-1)/2*casaUI.v:np-1;
    x+=`<p class="sub">Para jugar en familia o con amigos en este mismo móvil: os pasáis el teléfono en cada jugada, o jugáis en un tablero de verdad y apuntáis el resultado.</p><p class="lab" style="margin-top:14px">Jugadores</p><div class="casaps">`;
    N.forEach((v,i)=>{x+=`<div class="casap"><span class="casan" aria-hidden="true">${i+1}</span><label class="vh" for="cp${i}">Jugador ${i+1}</label><input id="cp${i}" class="casain" data-i="${i}" maxlength="16" placeholder="Jugador ${i+1}" autocomplete="off" value="${v.replace(/"/g,'')}">${np>2?`<button class="xbtn" data-a="casadel" data-v="${i}" aria-label="Quitar al jugador ${i+1}">✕</button>`:''}</div>`});
    x+=`</div>${np<8?'<button class="chip" data-a="casaadd" style="margin-top:8px">+ Añadir jugador</button>':''}
      <p class="lab" style="margin-top:14px">Formato</p><div class="seg" role="group" aria-label="Formato"><button data-a="casafmt" data-v="liga" class="${casaUI.fmt==='liga'?'on':''}" aria-pressed="${casaUI.fmt==='liga'}">Liguilla</button><button data-a="casafmt" data-v="ko" class="${casaUI.fmt==='ko'?'on':''}" aria-pressed="${casaUI.fmt==='ko'}">Eliminatoria</button></div>
      ${casaUI.fmt==='liga'?`<p class="lab" style="margin-top:12px">Vueltas</p><div class="seg" role="group" aria-label="Vueltas"><button data-a="casav" data-v="1" class="${casaUI.v===1?'on':''}" aria-pressed="${casaUI.v===1}">Una</button><button data-a="casav" data-v="2" class="${casaUI.v===2?'on':''}" aria-pressed="${casaUI.v===2}">Ida y vuelta</button></div>`:''}
      <p class="sub" style="margin-top:10px">${casaUI.fmt==='liga'?`Todos contra todos: ${pl2(ng,'partida','partidas')}. Victoria, 1 punto; tablas, medio. Desempate: Sonneborn-Berger.`:`Quien pierde, fuera: ${pl2(ng,'partida','partidas')}. Si hay tablas, decidís quién pasa (otra partida rápida, por ejemplo).`}</p>
      <button class="btn pri wide" data-a="casago" style="margin-top:12px">Empezar el torneo</button>`;
    if(casaH.length)x+=`<p class="lab" style="margin-top:16px">Torneos anteriores</p><ul class="xpls">${casaH.slice(0,5).map(h=>`<li><span>${ico('trophy')} ${h.champ}<small> · ${h.fmt==='liga'?'liguilla':'eliminatoria'} de ${h.n}</small></span><small>${rpgDay(h.d)}</small></li>`).join('')}</ul>`;
    return x}
  const tot=casa.R.reduce((a,R)=>a+R.filter(p=>p.b>=0).length,0),jug=casa.R.reduce((a,R)=>a+R.filter(p=>p.b>=0&&p.res).length,0);
  x+=`<p class="sub">${casa.fmt==='liga'?(casa.v===2?'Liguilla a ida y vuelta':'Liguilla'):'Eliminatoria'} · ${casa.P.length} jugadores${casa.fmt==='liga'?` · ${jug} de ${tot} partidas jugadas`:''}</p>`;
  if(casa.done)x+=`<div class="casachamp"><b aria-hidden="true">${ico('trophy')}</b><div><p class="lab">Campeón del torneo</p><strong>${casa.P[casa.champ]}</strong></div></div>`;
  if(casa.fmt==='liga'){const S=casaStand();
    x+=`<table class="casatb"><caption class="vh">Clasificación</caption><thead><tr><th scope="col">#</th><th scope="col">Jugador</th><th scope="col" title="Partidas jugadas">PJ</th><th scope="col">Puntos</th><th scope="col" title="Desempate Sonneborn-Berger">SB</th></tr></thead><tbody>${S.map((s,j)=>`<tr${j===0&&s.pj?' class="top1"':''}><td>${j+1}</td><th scope="row">${s.nm}</th><td>${s.pj}</td><td><b>${String(s.pts).replace('.5','½').replace(/^0½$/,'½')}</b></td><td>${s.sb.toLocaleString('es-ES',{maximumFractionDigits:2})}</td></tr>`).join('')}</tbody></table>`}
  casa.R.forEach((R,r)=>{x+=`<p class="lab" style="margin-top:14px">${casaRN(r)}</p><div class="casars">`;
    R.forEach((p,k)=>{
      if(p.b<0){x+=`<div class="casar bye"><span>${casaNm(p.w)} ${casa.fmt==='liga'?'descansa':'pasa directamente'}</span></div>`;return}
      const key=r+'-'+k,pick=casaUI.pick===key,res=p.res,wn=casaWin(p),lock=casa.fmt==='ko'&&r<casa.R.length-1;
      x+=`<div class="casar${res?' hecho':''}"><div class="casam"><span class="${wn===p.w?'cw':''}">${casaNm(p.w)}</span><b>${res?res.replace('½','½–½'):'–'}</b><span class="${wn===p.b?'cw':''}">${casaNm(p.b)}</span></div>`;
      if(pick){x+=res==='½'&&casa.fmt==='ko'?`<p class="sub">Tablas. ¿Quién pasa?</p><div class="casab"><button class="btn" data-a="casapass" data-r="${r}" data-k="${k}" data-v="${p.w}">${casaNm(p.w)}</button><button class="btn" data-a="casapass" data-r="${r}" data-k="${k}" data-v="${p.b}">${casaNm(p.b)}</button></div>`
        :`<div class="casab">${[['1-0','Ganan blancas'],['½','Tablas'],['0-1','Ganan negras']].map(([v,l])=>`<button class="btn${res===v?' pri':''}" data-a="casares" data-r="${r}" data-k="${k}" data-v="${v}">${v==='½'?'½–½':v}<small>${l}</small></button>`).join('')}</div>`}
      else if(!res&&!casa.done)x+=`<div class="casab"><button class="btn pri" data-a="casaplay" data-r="${r}" data-k="${k}">Jugar aquí</button><button class="btn" data-a="casapick" data-v="${key}">Apuntar resultado</button></div>`;
      else if(!lock&&!casa.done)x+=`<div class="casab"><button class="btn sm" data-a="casapick" data-v="${key}">Cambiar</button></div>`;
      if(p.pass!=null&&res==='½')x+=`<p class="sub">Pasa ${casaNm(p.pass)} tras el desempate.</p>`;
      x+='</div>'});x+='</div>'});
  x+=`<div class="lact" style="margin-top:16px">${casaUI.end?`<button class="btn" data-a="casaend0">No</button><button class="btn pri" data-a="casaend">${casa.done?'Sí, nuevo torneo':'Sí, borrar el torneo'}</button>`:`<button class="btn" data-a="casaend1">${casa.done?'Nuevo torneo':'Terminar el torneo'}</button>`}</div>${casaUI.end&&!casa.done?'<p class="sub">Se perderán los resultados de este torneo.</p>':''}`;
  return x}
function casaSheet(){const d=$('casaDlg');if(!d)return;d.hidden=!casaUI.open;if(!casaUI.open){casaSheet.last=null;return}
  document.body.classList.add('noscroll');const In=$('casaIn'),h='<div class="grab" aria-hidden="true"></div>'+casaCard();
  if(h!==casaSheet.last){const sc=In.scrollTop,f=document.activeElement&&In.contains(document.activeElement)?document.activeElement.id:null;In.innerHTML=h;In.scrollTop=sc;casaSheet.last=h;if(f&&$(f))$(f).focus()}}
function casaShow(v){if(v===casaUI.open){if(v)render();return}casaUI.open=v;if(v){hoyOpen=false;rpgUI.open=false;casaUI.ret=document.activeElement}render();
  if(v){const x=document.querySelector('#casaIn .xbtn');if(x)x.focus()}else if(casaUI.ret&&casaUI.ret.isConnected&&casaUI.ret.focus)casaUI.ret.focus()}
function casaKeep(){const I=[...document.querySelectorAll('#casaIn .casain')];if(I.length)casaUI.names=I.map(e=>e.value)}
const EST=[{"id":"saavedra","t":"La coronación en torre","aut":"Fernando Saavedra","an":1895,"obj":"win","fen":"8/8/1KP5/3r4/8/8/8/k7 w - - 0 1","sol":["c6c7","d5d6","b6b5","d6d5","b5b4","d5d4","b4b3","d4d3","b3c2","d3d4","c7c8r","d4a4","c2b3"],"alt":{"2":["b5b6"],"3":["b4c3","b4b5"],"5":["c2c3","c2b3"]},"i":"Fernando Saavedra, un cura sevillano que vivía en Glasgow, encontró en 1895 la idea que hizo famoso este final. El peón llega a coronar… pero piensa bien en qué.","f":"Si coronas dama, las negras juegan Tc4+ y, tras Dxc4, el rey negro queda ahogado: tablas. Con torre no hay ahogado, y Rb3 amenaza a la vez Tc1 mate y la torre de a4. Ganas."},{"id":"reti","t":"El rey que persigue dos liebres","aut":"Richard Réti","an":1921,"obj":"draw","fen":"7K/8/k1P5/7p/8/8/8/8 w - - 0 1","sol":["h8g7","h5h4","g7f6","a6b6","f6e5","b6c6","e5f4"],"alt":{"3":["e5e4"]},"i":"Parece imposible: el peón de h5 corona y tu rey está lejísimos. Richard Réti demostró en 1921 que no lo es. Juegan las blancas y hacen tablas.","f":"El rey va en diagonal hacia los dos peones a la vez. Si las negras toman c6, el rey alcanza al peón de h; si corren con el peón, el rey apoya al de c6 y también corona. Tablas."},{"id":"lasker","t":"Casillas conjugadas","aut":"Emanuel Lasker y Gustavus Reichhelm","an":1901,"obj":"win","fen":"8/k7/3p4/p2P1p2/P2P1P2/8/8/K7 w - - 0 1","sol":["a1b1","a7b7","b1c1"],"alt":{},"i":"Todo está bloqueado y parece que nadie puede avanzar. Emanuel Lasker, campeón del mundo, y Gustavus Reichhelm lo publicaron en 1901. Juegan las blancas y ganan, pero solo hay una primera jugada que lo consigue.","f":"Cada casilla de tu rey «corresponde» a una del rey negro: si llegas tú primero, él se queda sin jugadas buenas. Con esta maniobra el rey blanco acaba entrando por el flanco de rey y gana un peón. Stockfish lo da ganado."},{"id":"bolton","t":"Dos caballos y un peón","aut":"Horatio Bolton","an":1840,"obj":"win","fen":"8/8/8/5K2/7k/7p/7N/7N w - - 0 1","sol":["h1f2","h4h5","f2g4","h5h4","f5g6","h4g3","g6g5","g3g2","g5f4","g2h1","f4f3","h1g1","f3g3","g1h1","h2f3","h3h2","g4f2"],"alt":{"0":["f5f6","h2f3","f5f4"],"1":["f5f6","f2d1","f2e4"],"2":["g4e3","f5f4","f5f6"],"3":["g6f5"],"4":["g5h4","g5f5","g5g6"],"5":["f4g3","f4f5","f4e5"],"6":["g4e3","f3e4","f3e3"],"7":["g3f3","g4e5","g4e3"]},"i":"Con dos caballos solos no se puede dar mate a un rey… salvo que el rival tenga un peón que le quite el ahogado. Horatio Bolton lo mostró en 1840. Juegan las blancas y dan mate.","f":"Mientras el peón negro puede moverse, el rey negro no está ahogado: un caballo bloquea el peón, el rey blanco encierra al negro y el otro caballo da el mate."},{"id":"tro1895","t":"La dama atrapada","aut":"Alexéi Troitzky","an":1895,"obj":"win","fen":"8/1p3pp1/3k2p1/7P/pq3P2/3B3P/P1PN2P1/3K4 w - - 0 1","sol":["h5h6","g7h6","c2c3","b4f4","g2g3","f4d2","d1d2"],"alt":{},"i":"Alexéi Troitzky, el padre del estudio moderno, lo publicó en 1895. La dama negra parece muy activa, pero mira cuántas casillas tiene de verdad. Juegan las blancas y ganan.","f":"Tras g3 la dama negra no tiene ninguna casilla segura y tiene que entregarse por el caballo. Con alfil de más, el final está ganado."},{"id":"tro1896","t":"El caballo que tapa","aut":"Alexéi Troitzky","an":1896,"obj":"win","fen":"2k5/1p5p/3p1P1P/4P3/r7/8/4K3/1N6 w - - 0 1","sol":["b1c3","a4a5","f6f7","a5e5","c3e4","c8d7","f7f8q"],"alt":{},"i":"Troitzky, 1896. Tu peón de f6 quiere coronar, pero la torre negra lo vigila todo. Juegan las blancas y ganan.","f":"El caballo tapa el jaque en e4 y el peón corona: dama contra torre, un final ganado."},{"id":"tro1901","t":"La horquilla final","aut":"Alexéi Troitzky","an":1901,"obj":"win","fen":"5b2/1k1p1P2/p1R5/8/8/1NP5/K1P4p/8 w - - 0 1","sol":["b3a5","b7a7","c6c7","a7a8","c7c8","a8a7","c8f8","h2h1q","f8b8","h1d5","a2b2","d5f7","b8b7","a7a8","a5c6","a8b7","c6d8"],"alt":{"3":["c8c7"]},"i":"Troitzky, 1901. Las negras van a coronar en h1; las blancas tienen que darse prisa a base de jaques. Juegan y ganan.","f":"Tras Cc6 la torre se deja tomar para que el caballo dé jaque en d8 y gane la dama con una horquilla. El final de caballo y peones está ganado."},{"id":"tro1935","t":"Dos damas al final","aut":"Alexéi Troitzky","an":1935,"obj":"win","fen":"3k4/3p4/P2P2P1/p1p1P3/K3p3/3P3B/P3p2P/3N3b w - - 0 1","sol":["d1c3","e2e1q","g6g7","e1g1","a6a7","e4d3","h3g2","g1d4","a4b5","d4b4","b5a6","b4c4","a6b6","h1g2","c3d5","c4d5","a7a8q","d5a8","g7g8q"],"alt":{"8":["a7a8r"]},"i":"Troitzky, primer premio en 1935. Todos los peones quieren coronar y las negras van a tener dama antes. Juegan las blancas y ganan.","f":"El caballo se sacrifica en d5 para desviar a la dama negra, y las dos coronaciones blancas acaban en mate."}];
