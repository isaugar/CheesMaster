// ---------- explorador de tus aperturas: tus partidas como un árbol, con tus resultados en cada jugada ----------
let expG=store.get('expG',[]);if(!Array.isArray(expG))expG=[];
let expUI={site:store.get('expSite',imp&&imp.site&&imp.site!=='pgn'?imp.site:'lichess'),user:'',busy:false,err:'',msg:''};
const EXP_PLY=30,EXP_MAX=400;
// partidas que cuentan: las tuyas (de aquí e importadas, empezando desde el principio) y las añadidas solo para el explorador
function expGames(col){const seen=new Set(),out=[];
  for(const g of games){if(g.start||g.odds||!g.moves||g.moves.length<2||(col&&g.pc!==col))continue;if(g.ext)seen.add(g.ext);out.push({me:g.pc,r:g.res,u:g.moves.slice(0,EXP_PLY),src:g.src?'imp':'here'})}
  for(const e of expG){if(!e||!e.u||(col&&e.me!==col)||seen.has(e.x))continue;out.push({me:e.me,r:e.r,u:e.u.split(' '),src:'add'})}
  return out}
let expIdx=null,expIdxK='';
function expIndex(col){const k=col+':'+games.length+':'+(games[0]?games[0].id:0)+':'+expG.length;if(expIdx&&expIdxK===k)return expIdx;
  const N=new Map(),E=new Map(),G=expGames(col);
  withSaved(()=>{for(const g of G){setPos(START_FEN);for(let i=0;i<=g.u.length;i++){const k=key(),s=N.get(k)||{w:0,d:0,l:0};s[g.r]++;N.set(k,s);
      if(i===g.u.length)break;const u=g.u[i],m=uciMove(u);if(!m)break;const e=E.get(k)||{};const x=e[u]||(e[u]={w:0,d:0,l:0});x[g.r]++;E.set(k,e);make(m)}}});
  expIdx={N,E,n:G.length,here:G.filter(g=>g.src==='here').length,imp:G.filter(g=>g.src==='imp').length,add:G.filter(g=>g.src==='add').length};expIdxK=k;return expIdx}
const expSc=s=>{const n=s.w+s.d+s.l;return n?Math.round(100*(s.w+s.d/2)/n):0},expN=s=>s.w+s.d+s.l;
function startExp(col){cancel();clk=null;tab='coach';coachTo('partidas');setHash('aperturas');const c=col||(store.get('expCol','w')==='b'?'b':'w');act={type:'exp',col:c,line:[],sf:null};pc=c;expLoad()}
function expLoad(){loadStart();for(const u of act.line){const m=uciMove(u);if(!m)break;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}act.line=moves.map(uci);sel=-1;hint=null;act.sf=null;render()}
function expMove(m){act.line=moves.map(uci).concat(uci(m));expLoad()}
function expAsk(){// lo que propone Stockfish en esta posición (a petición: no gasta batería si no lo pides)
  const me=act,k=key();act.sf={wait:1};render();
  think(sfState==='ready'?{sf:true,elo:0,ms:1200,mpv:1}:{d:40,ms:1200,noise:0},r=>{if(act!==me||key()!==k)return;const m=r&&findMove(r);act.sf=m?{san:san(m,legal()),s:T==='w'?r.s:-r.s,m}:{none:1};render()})}
async function expFetch(){
  if(expUI.busy)return;const u=expUI.user.trim(),site=expUI.site;expUI.err='';expUI.msg='';
  if(!/^[\w-]{2,30}$/.test(u)){expUI.err=`Escribe tu usuario de ${SRCN[site]}.`;render();return}
  expUI.busy=true;render();let list;
  try{list=site==='lichess'?await impLichess(u,100):await impChesscom(u,100)}
  catch(e){expUI.busy=false;expUI.err=e==='net'||typeof e!=='string'?`No se ha podido conectar con ${SRCN[site]}. `+(onPages?'Comprueba tu conexión.':'Esta versión no tiene acceso a internet: abre Cheesmaster en su web.'):e;render();return}
  let nw=0;const have=new Set(expG.map(e=>e.x).concat(games.map(g=>g.ext).filter(Boolean)));
  for(const o of list){if(o.start&&o.start.split(' ')[0]!==START_FEN.split(' ')[0])continue;if(have.has(o.ext))continue;const mv=impGame(o);if(!mv||mv.length<2)continue;
    const r=o.result==='1-0'?(o.me==='w'?'w':'l'):o.result==='0-1'?(o.me==='w'?'l':'w'):'d';expG.unshift({x:o.ext,me:o.me,r,u:mv.slice(0,EXP_PLY).join(' ')});have.add(o.ext);nw++}
  expG=expG.slice(0,EXP_MAX);store.set('expG',expG);store.set('expSite',site);expUI.busy=false;expIdx=null;
  expUI.msg=nw?`Añadidas ${nw} partidas de ${SRCN[site]}.`:'No había partidas nuevas.';render()}
function expPanel(){
  const col=act.col,I=expIndex(col),k=key(),S=I.N.get(k)||{w:0,d:0,l:0},n=expN(S),E=I.E.get(k)||{},mine=T===col;
  const rows=Object.entries(E).map(([u,s])=>{const m=uciMove(u);return{u,s,n:expN(s),sc:expSc(s),san:m?san(m,legal()):u}}).sort((a,b)=>b.n-a.n||b.sc-a.sc);
  const opn=moves.length?openingOf(moves.map(uci)):null;
  let x=`<button class="back" data-a="expx">← Volver al entrenador</button><h2>Explorador de tus aperturas</h2>
    <div class="seg" id="segExp">${[['w','Con blancas'],['b','Con negras']].map(([c,t])=>`<button data-a="expcol" data-v="${c}" class="${col===c?'on':''}">${t}</button>`).join('')}</div>
    <p class="sub" style="margin-top:8px">${I.n?`Con ${pl2(I.n,'partida tuya','partidas tuyas')} con ${col==='w'?'blancas':'negras'}${I.add?` (${I.add} añadidas para el explorador)`:''}.`:`Aún no tienes partidas con ${col==='w'?'blancas':'negras'}.`}</p>`;
  // la línea, tocable para volver atrás
  if(moves.length)x+=`<div class="anamv">${moves.map((m,i)=>`${i%2===0?`<span class="anan">${i/2+1}.</span>`:''}<button class="anam${i===moves.length-1?' on':''}" data-a="expto" data-i="${i+1}">${m.san}</button>`).join('')}<button class="anam" data-a="expto" data-i="0" aria-label="Al principio">⟲</button></div>`;
  if(opn)x+=`<p class="lg" style="margin-top:4px">${opn}</p>`;
  if(n)x+=`<p class="ln" style="margin-bottom:4px">${moves.length?'Has llegado aquí en':'Tienes'} <b>${pl2(n,'partida','partidas')}</b>: <b>+${S.w} =${S.d} −${S.l}</b> · ${expSc(S)} %</p>${stSeg(S.w,S.d,S.l,'Tus resultados')}`;
  else x+=`<p class="ln">${moves.length?'No tienes partidas con esta posición.':''}</p>`;
  if(rows.length){x+=`<p class="lab">${mine?'Tus jugadas aquí':'Lo que te juegan aquí'}</p><div class="exrows">`+rows.map(r=>`<button class="exrow" data-a="expmv" data-u="${r.u}"><b>${r.san}</b><span class="exn">${r.n}</span>${stSeg(r.s.w,r.s.d,r.s.l,r.san)}<span class="exs${r.sc>=60?' up':r.sc<40?' down':''}">${r.sc} %</span></button>`).join('')+'</div>'}
  // consejo
  const tips=[];
  if(mine&&rows.length){const top=rows[0],better=rows.filter(r=>r.n>=2&&r.u!==top.u&&r.sc>=top.sc+15)[0];
    if(top.n>=3&&top.sc<45)tips.push(`Aquí sueles jugar <b>${top.san}</b> y puntúas solo un ${top.sc} %.`+(better?` Con <b>${better.san}</b> te va mejor (${better.sc} % en ${better.n} partidas).`:''));
    else if(better)tips.push(`Con <b>${better.san}</b> puntúas más que con tu jugada habitual (${better.sc} % frente a ${top.sc} %).`)}
  if(!mine&&rows.length){const bad=rows.filter(r=>r.n>=2&&r.sc<40).sort((a,b)=>a.sc-b.sc)[0];if(bad)tips.push(`Cuando te juegan <b>${bad.san}</b> puntúas un ${bad.sc} % (${bad.n} partidas): es una línea que te conviene preparar.`)}
  if(mine){const R=repMap(col),rn=R&&R.get(k);if(rn&&rn.my)tips.push(`Tu repertorio dice <b>${rn.mySan}</b>.`)}
  if(tips.length)x+=`<div class="extip">${tips.map(t=>`<p>${t}</p>`).join('')}</div>`;
  if(!over)x+=`<div class="cardrow" style="margin-top:8px">${act.sf&&act.sf.wait?'<span class="sub">Stockfish está mirando…</span>':act.sf&&act.sf.san?`<span class="ln">Stockfish propone <b>${act.sf.san}</b> <span class="sub">(${fmtEval(col==='w'?act.sf.s:-act.sf.s)} para ti)</span></span>`:`<button class="chip" data-a="expsf">¿Qué propone Stockfish?</button>`}</div>`;
  x+=`<p class="note">Toca una jugada para seguir por ella, o mueve en el tablero para ver cualquier posición.</p>`;
  // más partidas
  x+=`<details class="tech"${expUI.open?' open':''}><summary data-a="expmore">Añadir más partidas tuyas</summary><p class="sub">Trae tus últimas 100 partidas de Lichess o Chess.com. Solo se guarda el principio de cada una, para el explorador.</p>
    <div class="seg">${[['lichess','Lichess'],['chesscom','Chess.com']].map(([s,t])=>`<button data-a="expsite" data-v="${s}" class="${expUI.site===s?'on':''}">${t}</button>`).join('')}</div>
    <input id="expUser" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Tu usuario de ${SRCN[expUI.site]}"><div class="lact"><button class="btn" data-a="expgo"${expUI.busy?' disabled':''}>${expUI.busy?'Buscando partidas…':'Traer partidas'}</button>${expG.length?`<button class="btn" data-a="expclr">Quitar las ${expG.length} partidas añadidas</button>`:''}</div>
    ${expUI.err?`<p class="warn">${expUI.err}</p>`:''}${expUI.msg?`<p class="ln okt">${escH(expUI.msg)}</p>`:''}</details>`;
  return x}
// resumen en el entrenador: dónde ganas y dónde pierdes, por apertura
function expCard(){
  const G=expGames(null);if(G.length<3)return '';
  const by={};for(const g of G){const o=openingOf(g.u.slice(0,10));if(!o)continue;const k=g.me+'|'+o,s=by[k]||(by[k]={w:0,d:0,l:0,me:g.me,o});s[g.r]++}
  const L=Object.values(by).filter(s=>expN(s)>=2),worst=L.slice().sort((a,b)=>expSc(a)-expSc(b)||expN(b)-expN(a))[0],best=L.slice().sort((a,b)=>expSc(b)-expSc(a)||expN(b)-expN(a))[0];
  const ln=s=>`${s.o} con ${s.me==='w'?'blancas':'negras'} <span class="sub">(${expSc(s)} % en ${expN(s)} partidas)</span>`;
  return `<article class="card"><h2>Explorador de tus aperturas</h2><p class="sub">Tus ${G.length} partidas como un árbol: en cada jugada ves cuántas veces la has jugado y cómo te ha ido.</p>
    ${worst&&expSc(worst)<50?`<p class="ln">Donde más pierdes: <b>${ln(worst)}</b></p>`:''}${best&&best!==worst&&expSc(best)>=50?`<p class="ln">Donde mejor te va: <b>${ln(best)}</b></p>`:''}
    <div class="lact">${btn('expw','Con blancas',1)}${btn('expb','Con negras')}</div></article>`}
