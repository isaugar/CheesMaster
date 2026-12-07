// ---------- tablero de análisis ----------
const ANA_MS=[300,1200,3500];
let anaEng=store.get('anaEng',true);
// posición de partida de lo que hay en el tablero (deshaciendo todas las jugadas)
const fen0=()=>withSaved(()=>{while(moves.length){const m=moves.pop();keys.pop();unmake(m)}return toFen()});
function startAna(fen,line,cur,side,tree){
  if(tab==='play'&&!act)saveCur();
  cancel();clk=null;tab='play';setHash('analisis');
  const f=fen&&fen.split(' ')[0]!==START_FEN.split(' ')[0]?fen:null,p=(f||START_FEN).split(' ');
  act={type:'ana',fen:f,line:(line||[]).slice(),cur:0,lines:null,d:0,n0:+p[5]||1,t0:p[1]==='b'?'b':'w',setup:false,err:'',tree:{u:null,ch:[],sh:[]},path:[],draw:false,col:0};
  if(tree)act.tree=tree;else{let n=act.tree;for(const u of act.line){const c={u,ch:[],sh:[]};n.ch.push(c);n=c}}anaSync();
  pc=side==='b'?'b':'w';anaGo(cur==null?act.line.length:cur)}
// árbol de variantes: cada nodo es {u: jugada, ch: hijos, sh: dibujos}; el primer hijo es la continuación principal.
// act.path dice qué hijo se toma en cada paso; act.line es la línea que se ve (el camino y, después, siempre el primer hijo).
const anaNode=p=>{let n=act.tree;for(const i of p){if(!n||!n.ch[i])return null;n=n.ch[i]}return n};
function anaSync(){let n=act.tree;const line=[],lp=[];for(const i of act.path){if(!n.ch[i])break;n=n.ch[i];line.push(n.u);lp.push(i)}
  act.path=lp.slice();while(n.ch.length){lp.push(0);n=n.ch[0];line.push(n.u)}act.line=line;act.lpath=lp}
function anaPromote(){// la variante en la que estás pasa a ser la línea principal en su ramificación
  const k=act.path.map((x,i)=>x>0?i:-1).filter(i=>i>=0).pop();if(k==null)return;const par=anaNode(act.path.slice(0,k)),c=par.ch.splice(act.path[k],1)[0];par.ch.unshift(c);act.path[k]=0;anaSync();render()}
function anaDelete(){if(!act.path.length)return;const par=anaNode(act.path.slice(0,-1));par.ch.splice(act.path[act.path.length-1],1);act.path.pop();anaSync();anaGo(act.path.length)}
// la lista de jugadas con sus variantes entre paréntesis, como en Lichess
function anaTreeH(){const cur=act.path.join('.');return withSaved(()=>{setPos(act.fen||START_FEN);
  const bt=(n,p,k,first)=>{const m=uciMove(n.u);if(!m)return null;const s=san(m,legal()),N=anaNum(k);
    return{m,h:`${N.w?`<span class="anan">${N.n}.</span>`:first?`<span class="anan">${N.n}…</span>`:''}<button class="anam${p.join('.')===cur?' on':''}" data-a="anap" data-p="${p.join('.')}">${s}</button>`}};
  const line=(n,p,k,first)=>{let out='',f=first;const made=[];
    while(n.ch.length){const c=n.ch[0],pc0=p.concat(0),b=bt(c,pc0,k,f);if(!b)break;out+=b.h;f=false;
      for(let j=1;j<n.ch.length;j++){const v=n.ch[j],pv=p.concat(j),bv=bt(v,pv,k,true);if(!bv)continue;make(bv.m);const r=line(v,pv,k+1,false);unmake(bv.m);out+=`<span class="anav">${bv.h}${r}</span>`;f=true}
      make(b.m);made.push(b.m);n=c;p=pc0;k++}
    for(let i=made.length-1;i>=0;i--)unmake(made[i]);return out};
  return line(act.tree,[],0,true)})}
function anaPgnTree(){return withSaved(()=>{setPos(act.fen||START_FEN);
  const mv=(n,k,first)=>{const m=uciMove(n.u);if(!m)return null;const N=anaNum(k);return{m,t:(N.w?N.n+'. ':first?N.n+'... ':'')+san(m,legal(),SPEN)}};
  const line=(n,k,first)=>{const out=[],made=[];let f=first;
    while(n.ch.length){const c=n.ch[0],b=mv(c,k,f);if(!b)break;out.push(b.t);f=false;
      for(let j=1;j<n.ch.length;j++){const v=n.ch[j],bv=mv(v,k,true);if(!bv)continue;make(bv.m);const r=line(v,k+1,false);unmake(bv.m);out.push('('+[bv.t,r].filter(Boolean).join(' ')+')');f=true}
      make(b.m);made.push(b.m);n=c;k++}
    for(let i=made.length-1;i>=0;i--)unmake(made[i]);return out.join(' ')};
  const H=[['Event','Análisis en Cheesmaster'],['Site','Cheesmaster'],['Date',today().replace(/-/g,'.')],['White','?'],['Black','?'],['Result','*']].concat(act.fen?[['SetUp','1'],['FEN',act.fen]]:[]);
  return H.map(([k,v])=>`[${k} "${v}"]`).join('\n')+'\n\n'+line(act.tree,0,true)+' *'})}
// dibujar flechas y círculos: con el lápiz encendido (o con el botón derecho del ratón)
const ANA_COL=[['#2f9e44','verde'],['#d0453a','rojo'],['#2f6fed','azul'],['#e8a40c','amarillo']];
let anaDraw=null;
// ---------- flechas y círculos en tus partidas y revisiones ----------
// En el ordenador, clic derecho (arrastra para flecha; Mayús: roja, Alt: azul); en el móvil, «✎ Dibujar» y luego tocar o arrastrar.
// Son tuyas y de esa posición: al mover o pasar de jugada se borran.
const uDr={on:false,sh:[],k:''};
const udOk=()=>!!((tab==='play'&&!act&&game)||(act&&act.type==='review'));
const udKey=()=>act&&act.type==='review'?'r'+act.g.id+':'+act.sel:'p'+(game?game.id:0)+':'+moves.length;
function udShape(f,t,c){const i=uDr.sh.findIndex(s=>s.f===f&&s.t===t);if(i>=0)uDr.sh.splice(i,1);else uDr.sh.push({f,t,c});render()}
function udSync(){const k=udOk()?udKey():'';if(k!==uDr.k){uDr.k=k;uDr.sh=[];if(!k)uDr.on=false}}
function anaShape(f,t){const n=anaNode(act.path);if(!n)return;n.sh=n.sh||[];const c=ANA_COL[act.col][0],i=n.sh.findIndex(x=>x.f===f&&x.t===t);
  if(i>=0){if(n.sh[i].c===c)n.sh.splice(i,1);else n.sh[i].c=c}else n.sh.push({f,t,c});render()}
function anaGo(i){
  if(!act||act.type!=='ana')return;cancel();
  i=Math.max(0,Math.min(act.line.length,i));act.path=act.lpath.slice(0,i);loadStart(act.fen);
  for(let k=0;k<i;k++){const m=uciMove(act.line[k]);if(!m){act.line=act.line.slice(0,k);act.path=act.path.slice(0,k);i=k;break}m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}
  act.cur=i;sel=-1;hint=null;promo=null;checkEnd();anaRun()}
function anaMove(m){
  cancel();{const u=uci(m),n=anaNode(act.path);let i=n.ch.findIndex(c=>c.u===u);if(i<0){n.ch.push({u,ch:[],sh:[]});i=n.ch.length-1}act.path.push(i);anaSync()}act.cur++;
  const L=legal();m.san=san(m,L);make(m);moves.push(m);keys.push(key());sel=-1;hint=null;promo=null;checkEnd();
  sfx(over?'end':inCheck(T)?'check':m.c?'capture':'move');anaRun()}
const anaW=s=>T==='w'?s:-s; // valoración desde el lado de las blancas
const toFenN=()=>{const f=toFen().split(' ');if(act&&act.type==='ana')f[5]=String(anaNum(act.cur).n);return f.join(' ')};
function anaRun(){
  act.lines=null;act.d=0;
  if(over||!anaEng){render();return}
  const me=act,k=key();
  const step=si=>think(sfState==='ready'?{sf:true,elo:0,ms:ANA_MS[si],mpv:3}:{d:40,ms:ANA_MS[si]+300,noise:0},r=>{
    if(act!==me||key()!==k)return;busy=false;
    if(r){act.lines=r.lines&&r.lines.length?r.lines:[{u:rUci(r),s:r.s,pv:[rUci(r)]}];act.d=r.d||0;act.sf=!!r.sf}
    render();if(r&&r.sf&&si+1<ANA_MS.length)later(()=>{if(act===me&&key()===k)step(si+1)},30)});
  render();
  if(sfState==='loading'){sfBoot();sfWait=()=>{if(act===me&&key()===k)step(0)};return}
  step(0)}
function anaEval(sw,long){
  if(Math.abs(sw)>MATE-1000){const n=Math.ceil((MATE-Math.abs(sw))/2),w=sw>0;return long?`Mate en ${n} para las ${w?'blancas':'negras'}`:(w?'':'−')+'#'+n}
  const v=Math.abs(sw/100).toFixed(1).replace('.',',');return sw>=5?'+'+v:sw<=-5?'−'+v:'0,0'}
function anaNum(p){const q=p+(act.t0==='b'?1:0);return{w:q%2===0,n:act.n0+Math.floor(q/2)}}
function anaPv(pv,max){return withSaved(()=>{const out=[];let p=act.cur;
  for(const u of pv.slice(0,max)){const m=uciMove(u);if(!m)break;const s=san(m,legal()),N=anaNum(p);out.push(N.w?`${N.n}. ${s}`:out.length?s:`${N.n}… ${s}`);make(m);p++}
  return out.join(' ')})}
// lee un PGN con variantes entre paréntesis y lo convierte en el árbol del tablero de análisis
function pgnTree(mt){
  const toks=mt.replace(/\{[^}]*\}/g,' ').replace(/;[^\n]*/g,' ').replace(/\$\d+/g,' ').replace(/[()]/g,c=>' '+c+' ').replace(/\d+\.(\.\.)?/g,' ').replace(/…/g,' ')
    .split(/\s+/).filter(t=>t&&!/^(1-0|0-1|1\/2-1\/2|½-½|\*)$/.test(t));
  const root={u:null,ch:[],sh:[]};let i=0,n=0,bad=null;
  const seq=node=>{const made=[];let prev=null;
    while(i<toks.length){const t=toks[i++];
      if(t===')')break;
      if(t==='('){if(!prev){let d=1;while(i<toks.length&&d){const x=toks[i++];if(x==='(')d++;else if(x===')')d--}continue}
        unmake(prev.m);const ok=seq(prev.par);make(prev.m);if(!ok)return false;continue}
      const m=sanFind(t);if(!m){bad=[n,t];return false}
      const u=uci(m);let c=node.ch.find(x=>x.u===u);if(!c){c={u,ch:[],sh:[]};node.ch.push(c)}
      prev={par:node,m};make(m);made.push(m);node=c;n++}
    for(let k=made.length-1;k>=0;k--)unmake(made[k]);return true};
  const ok=seq(root);return ok?{tree:root}:{bad}}
function anaLoad(txt){
  const t=String(txt||'').trim();if(!t){act.err='Pega un FEN o un PGN.';render();return}
  if(/^[1-8kqrbnpKQRBNP/]+ [wb]( |$)/.test(t)){const e=fenError(t,1);if(e){act.err=e;render();return}return startAna(t,[],0,t.split(' ')[1])}
  const P=pgnSplit(t)[0];if(!P){act.err='No entiendo ese texto: pega un FEN o un PGN.';render();return}
  const st=P.h.FEN||null;let bad=null;const R=withSaved(()=>{try{setPos(st||START_FEN)}catch(e){return null}return pgnTree(P.mt)});
  if(!R||!R.tree){bad=R&&R.bad;act.err=!bad||bad[0]===0?'No entiendo ese texto: pega un FEN o un PGN.':`Hasta la jugada ${bad[0]} todo bien, pero «${bad[1]}» no es una jugada legal ahí.`;render();return}
  const line=[];for(let n=R.tree;n.ch.length;){n=n.ch[0];line.push(n.u)}
  startAna(st,line,line.length,'w',R.tree)}
function anaPanel(){
  const sideTxt=over?(over.indexOf('mate')>=0?`Jaque mate: ganan las ${colN(T==='w'?'b':'w')}.`:over):`Juegan las ${colN(T)}.`;
  let x=`<button class="back" data-a="anaback">← Volver a jugar</button><h2>Tablero de análisis</h2><p class="sub">Mueve las piezas de los dos bandos; Stockfish te dice cómo está la posición y sus mejores jugadas. Si vuelves atrás y juegas otra cosa, se guarda como variante.</p>`;
  const L=act.lines,sw=L&&L[0]?anaW(L[0].s):null;
  if(anaEng&&!over){
    const pw=sw==null?50:Math.abs(sw)>MATE-1000?(sw>0?100:0):Math.round(Wp(cpOf(sw)));
    x+=`<div class="anaev"><div class="anabar" role="img" aria-label="Ventaja: ${sw==null?'calculando':anaEval(sw,1)}"><i style="width:${pw}%"></i></div><p class="ln"><b>${sw==null?'Calculando…':anaEval(sw,1)}</b>${sw!=null&&Math.abs(sw)<=MATE-1000?` <span class="sub">(${Math.abs(sw)<30?'igualada':sw>0?'mejor las blancas':'mejor las negras'})</span>`:''}${act.d?` <span class="sub">· profundidad ${act.d}</span>`:''}</p></div>`;
    if(L)x+=`<div class="analines">${L.slice(0,3).map((l,i)=>`<button class="anal" data-a="analine" data-i="${i}"><b>${anaEval(anaW(l.s))}</b><span>${anaPv(l.pv||[l.u],8)}</span></button>`).join('')}</div>`;
    if(!act.sf&&L)x+=`<p class="note">Sin Stockfish: es la valoración del motor sencillo, con una sola línea.</p>`}
  if(over)x+=`<p class="ln"><b>${sideTxt}</b></p>`;
  // jugadas de la línea, tocables
  if(act.tree.ch.length){x+=`<div class="anamv">${anaTreeH()}</div>`;
    const inVar=act.path.some(i=>i>0);if(act.path.length)x+=`<div class="anavr">${inVar?'<button class="chip" data-a="anaprom">Hacer principal</button>':''}<button class="chip" data-a="anadel">Borrar desde aquí</button>${inVar?'<span class="sub">Estás en una variante</span>':''}</div>`}
  x+=`<div class="ananav">${[['anago0','⏮','Al principio'],['anaprev','◀','Atrás'],['ananext','▶','Adelante'],['anaend','⏭','Al final']].map(([a,t,l])=>`<button class="btn" data-a="${a}" aria-label="${l}" title="${l}">${t}</button>`).join('')}</div>`;
  {const n=anaNode(act.path),ns=n&&n.sh?n.sh.length:0;
   x+=`<div class="anadr"><button class="chip${act.draw?' on':''}" data-a="anadraw" aria-pressed="${act.draw}">✎ Dibujar: ${act.draw?'sí':'no'}</button>${act.draw?ANA_COL.map(([c,nm],i)=>`<button class="anacol${act.col===i?' on':''}" data-a="anacol" data-i="${i}" style="background:${c}" aria-label="Color ${nm}"></button>`).join(''):''}${ns?'<button class="chip" data-a="anaclr">Borrar dibujos</button>':''}</div>`;
   if(act.draw)x+=`<p class="note" style="margin-top:6px">Toca una casilla para marcarla con un círculo, o arrastra de una casilla a otra para dibujar una flecha. Vuelve a hacerlo para quitarlo. En el ordenador también puedes dibujar con el botón derecho.</p>`}
  x+=`<div class="lact">${btn('anaflip','Girar el tablero')}${btn('anaeng',anaEng?'Apagar Stockfish':'Encender Stockfish')}${btn('anafen','Copiar FEN')}${act.line.length?btn('anapgn','Copiar PGN'):''}${!over?btn('anaplay','Jugar desde aquí'):''}</div>`;
  x+=`<details class="tech"${act.setup?' open':''}><summary data-a="anaset">Cargar otra posición</summary><textarea id="anaIn" rows="3" spellcheck="false" placeholder="Pega un FEN o un PGN (de Lichess, Chess.com…)"></textarea><div class="lact">${btn('anaload','Cargar',1)}${btn('ana0','Posición inicial')}</div>${act.err?`<p class="warn">${escH(act.err)}</p>`:''}</details>`;
  return x}

