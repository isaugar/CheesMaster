// ---------- visión del tablero: piezas en peligro, jaques y capturas ----------
const VB_M=[['peligro','Piezas en peligro'],['jaques','Jaques'],['capturas','Capturas']];
let vbRec=store.get('vb',{}),vbMode=store.get('vbMode','peligro');
if(!vbRec||typeof vbRec!=='object')vbRec={};if(!VB_M.some(m=>m[0]===vbMode))vbMode='peligro';
const VBV={p:1,n:3,b:3,r:5,q:9,k:100};
const ART={k:'el rey',q:'la dama',r:'la torre',b:'el alfil',n:'el caballo',p:'el peón'};
const pzC=p=>`${ART[p.toLowerCase()]} ${/[qr]/i.test(p)?(p<'a'?'blanca':'negra'):(p<'a'?'blanco':'negro')}`,pzN=(p,sq)=>pzC(p)+' de '+sqn(sq);
// en peligro: la ataca el rival y nadie la defiende, o la ataca una pieza que vale menos (sin contar clavadas)
function vbDanger(){const out=[];
  for(let s=0;s<64;s++){const P=B[s];if(!P||/k/i.test(P))continue;const c=cOf(P),A=[],D=[];
    for(let x=0;x<64;x++){if(x===s||!B[x])continue;if(!attacksFrom(x).includes(s))continue;(cOf(B[x])===c?D:A).push(x)}
    if(!A.length)continue;const minA=A.reduce((m,x)=>VBV[B[x].toLowerCase()]<VBV[B[m].toLowerCase()]?x:m,A[0]);
    if(!D.length)out.push({s,a:minA,why:'sin'});else if(VBV[B[minA].toLowerCase()]<VBV[P.toLowerCase()])out.push({s,a:minA,why:'menos'})}
  return out}
function vbMoves(mode){const seen=new Set(),out=[];
  for(const m of legal()){const k=m.f+'-'+m.t;if(seen.has(k))continue;let ok;
    if(mode==='capturas')ok=!!m.c;else{make(m);ok=inCheck(T);unmake(m)}
    if(ok){seen.add(k);out.push({f:m.f,t:m.t,k,san:san(m,legal())})}}
  return out}
function vbPool(mode){
  const lim={peligro:[1,4],jaques:[1,5],capturas:[2,6]}[mode],out=[],P=PUZ.slice().sort(()=>Math.random()-.5);
  for(const p of P){if(out.length>=10)break;
    const r=withSaved(()=>{setPos(p.fen);const m=uciMove(p.om);if(!m)return null;make(m);const fen=toFen();
      const ans=mode==='peligro'?vbDanger():vbMoves(mode);return ans.length>=lim[0]&&ans.length<=lim[1]?{fen,ans,T}:null});
    if(r)out.push(r)}
  return out}
function vbIntro(){cancel();clk=null;tab='reto';setHash('vision');loadStart();pc='w';act={type:'vb',st:'intro'};render()}
function vbStart(){cancel();act={type:'vb',st:'run',mode:vbMode,list:vbPool(vbMode),i:0,ok:0,miss:0,bad:0,t0:Date.now()};vbLoad();}
function vbLoad(){const e=act.list[act.i];loadStart(e.fen);pc=T;Object.assign(act,{marks:[],found:[],wrong:[],shown:false,flash:null});render()}
function vbFlash(sq,ok){const me=act;act.flash={sq,ok,until:Date.now()+350};setTimeout(()=>{if(act===me&&me.flash&&Date.now()>=me.flash.until){me.flash=null;renderBoard()}},370)}
function vbTap(sq){// piezas en peligro: tocar marca o desmarca
  if(!act||act.type!=='vb'||act.st!=='run'||act.mode!=='peligro'||act.shown)return;
  if(!B[sq]||/k/i.test(B[sq]))return;const i=act.marks.indexOf(sq);if(i>=0)act.marks.splice(i,1);else act.marks.push(sq);sfx('move');render()}
function vbMove(m){// jaques o capturas: la jugada no se hace, solo se anota
  if(!act||act.shown)return;const e=act.list[act.i],k=m.f+'-'+m.t,a=e.ans.find(x=>x.k===k);sel=-1;promo=null;
  if(a){if(!act.found.includes(k)){act.found.push(k);sfx(act.mode==='capturas'?'capture':'check');if(act.found.length===e.ans.length)vbCheck();}}
  else{if(!act.wrong.includes(k))act.wrong.push(k);vbFlash(m.t,false)}
  render()}
function vbCheck(){// fin de una posición: cuenta aciertos, olvidos y fallos
  if(!act||act.shown)return;const e=act.list[act.i];act.shown=true;
  if(act.mode==='peligro'){const S=e.ans.map(x=>x.s);act.r={ok:act.marks.filter(s=>S.includes(s)).length,miss:S.filter(s=>!act.marks.includes(s)).length,bad:act.marks.filter(s=>!S.includes(s)).length}}
  else act.r={ok:act.found.length,miss:e.ans.length-act.found.length,bad:act.wrong.length};
  act.ok+=act.r.ok;act.miss+=act.r.miss;act.bad+=act.r.bad;render()}
function vbEnd(){
  const tot=act.ok+act.miss+act.bad,pct=tot?Math.round(100*act.ok/tot):0,R=vbRec[act.mode]&&typeof vbRec[act.mode]==='object'?vbRec[act.mode]:{best:0,n:0};
  act.pct=pct;act.prev=R.best||0;act.rec=pct>(R.best||0);act.secs=Math.round((Date.now()-act.t0)/1000);
  vbRec[act.mode]={best:Math.max(R.best||0,pct),n:(R.n||0)+1,perf:(R.perf||0)+(pct===100?1:0)};store.set('vb',vbRec);act.st='done';render()}
function vbClass(sq){// colores de las casillas en «piezas en peligro»
  if(!act||act.type!=='vb')return'';let c='';
  if(act.flash&&act.flash.sq===sq&&Date.now()<act.flash.until)c+=' cbad';
  if(act.mode!=='peligro'||act.st!=='run')return c;const e=act.list[act.i],inA=e.ans.some(x=>x.s===sq),mk=act.marks.includes(sq);
  if(!act.shown)return c+(mk?' vbm':'');
  return c+(mk&&inA?' vbok':inA?' vbmiss':mk?' vbbad':'')}
function vbArrows(){// flechas en jaques y capturas
  if(!act||act.type!=='vb'||act.st!=='run'||act.mode==='peligro')return[];const e=act.list[act.i],out=[];
  for(const a of e.ans){const f=act.found.includes(a.k);if(f||act.shown)out.push({m:{f:a.f,t:a.t},c:f?'#2f9e44':'#e8890c'})}
  return out}
function vbPanel(){
  const tit=VB_M.find(m=>m[0]===(act.mode||vbMode))[1];
  const recs=VB_M.map(([k,t])=>{const R=vbRec[k];return `${t}: ${R&&R.n?R.best+' %':'—'}`}).join(' · ');
  if(act.st==='intro')return `<button class="back" data-a="vbx">← Volver a los desafíos</button><h2>Visión del tablero</h2>
    <p class="ln">La mayoría de partidas entre aficionados se deciden por una pieza que se queda colgando o por un jaque que nadie vio. Aquí entrenas a verlo todo de un vistazo: 10 posiciones de partidas reales.</p>
    <p class="lab">Qué buscas</p><div class="seg" id="segVb">${VB_M.map(([k,t])=>`<button data-a="vbm" data-v="${k}" class="${vbMode===k?'on':''}">${t}</button>`).join('')}</div>
    <p class="sub" style="margin-top:8px">${{peligro:'Toca todas las piezas en peligro, de los dos colores: las que el rival ataca y nadie defiende, y las atacadas por una pieza que vale menos (por ejemplo, un caballo atacado por un peón). Luego pulsa «Comprobar».',jaques:'Encuentra todos los jaques que puede dar el bando que mueve. Haz cada jaque en el tablero: se queda marcado con una flecha y la pieza vuelve a su sitio. Cuando no veas más, pulsa «No hay más».',capturas:'Encuentra todas las capturas que puede hacer el bando que mueve, sean buenas o malas. Haz cada una en el tablero: se queda marcada con una flecha. Cuando no veas más, pulsa «No hay más».'}[vbMode]}</p>
    <div class="lact">${btn('vbgo','Empezar',1)}</div><p class="sub">Tus récords: ${recs}</p>`;
  if(act.st==='done'){const v=act.pct===100?'¡Visión perfecta! No se te ha escapado nada.':act.pct>=85?'Muy bien: ves casi todo.':act.pct>=65?'Bien. Lo que se te escapa es justo lo que decide partidas: repítelo unos días.':'Al principio cuesta. Ve pieza a pieza: ¿quién la ataca?, ¿quién la defiende?';
    return `<button class="back" data-a="vbx">← Volver a los desafíos</button><h2>Visión del tablero</h2><p class="okm">${act.pct} %</p>
      <p class="ln">${tit} · ${pl2(act.ok,'acierto','aciertos')}, ${act.miss} sin ver y ${pl2(act.bad,'fallo','fallos')} en ${Math.floor(act.secs/60)}:${String(act.secs%60).padStart(2,'0')}. ${act.rec?(act.prev?`¡Nuevo récord! (antes ${act.prev} %)`:'Primer récord.'):`Tu récord: ${act.prev} %.`}</p><p class="ln">${v}</p>
      <div class="lact">${btn('vbgo','Otra serie',1)}${btn('vbint','Cambiar de modo')}</div>`}
  if(!act.list.length)return `<button class="back" data-a="vbx">← Volver a los desafíos</button><p class="ln">No he encontrado posiciones para este modo.</p>`;
  const e=act.list[act.i],side=e.T==='w'?'las blancas':'las negras';
  let x=`<p class="lg">Visión del tablero · ${tit} · ${act.i+1} de ${act.list.length}</p>`;
  if(act.mode==='peligro')x+=`<p class="ln">${act.shown?'':`Toca las piezas en peligro, <b>de los dos colores</b>. Mueven ${side}.`}</p>`;
  else x+=`<p class="ln">${act.shown?'':`Mueven ${side}: haz <b>todos los ${act.mode==='jaques'?'jaques':'movimientos que capturan'}</b> que veas.`} ${!act.shown?`<span class="sub">Encontrados: <b>${act.found.length}</b>${act.wrong.length?` · fallos: ${act.wrong.length}`:''}</span>`:''}</p>`;
  if(act.shown){const r=act.r;
    x+=`<p class="okm">${r.miss||r.bad?`${pl2(r.ok,'acierto','aciertos')}${r.miss?`, ${r.miss} sin ver`:''}${r.bad?`, ${pl2(r.bad,'fallo','fallos')}`:''}`:'¡Todas!'}</p>`;
    if(act.mode==='peligro')x+=`<ul class="vbl">${e.ans.map(d=>{const P=B[d.s],A=B[d.a];return `<li class="${act.marks.includes(d.s)?'y':'n'}"><b>${cap1(pzN(P,d.s))}</b>: ${d.why==='sin'?`la ataca ${pzN(A,d.a)} y nadie la defiende`:`la ataca ${pzN(A,d.a)}, que vale menos`}.</li>`}).join('')}${act.marks.filter(s=>!e.ans.some(d=>d.s===s)).map(s=>`<li class="x">${cap1(pzN(B[s],s))} no estaba en peligro.</li>`).join('')}</ul>`;
    else x+=`<p class="ln">${e.ans.map(a=>`<b class="${act.found.includes(a.k)?'vby':'vbn'}">${a.san}</b>`).join(' · ')}</p>${act.r.miss?'<p class="sub">En naranja, las que se te escaparon.</p>':''}`;
    x+=`<div class="lact">${act.i+1<act.list.length?btn('vbnext','Siguiente',1):btn('vbend','Ver resultado',1)}</div>`}
  else x+=`<div class="lact">${act.mode==='peligro'?btn('vbcheck','Comprobar',1):btn('vbcheck','No hay más',1)}${btn('vbquit','Parar')}</div>`;
  return x}
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
