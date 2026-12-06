// ---------- adivina la jugada (partidas de maestros) ----------
const GM=/*GM*/@@GM@@/*FINGM*/;
const GM_LV=['Fácil','Medio','Difícil'];
let gmP=store.get('gm',{});
const saveGm=()=>store.set('gm',gmP);
const gmWp=s=>{const c=Math.max(-1500,Math.min(1500,s));return 50+50*(2/(1+Math.exp(-0.00368208*c))-1)};
// puntos de una jugada: 5 si coincide (10 en las jugadas clave); si no, según lo que pierde frente a la del maestro
function gmPts(same,gs,ms,key,hinted){
  let p,lab;
  if(same){p=5;lab='same'}
  else{const d=gmWp(ms)-gmWp(gs);
    if(d<=-3){p=5;lab='better'}else if(d<=2){p=4;lab='equal'}else if(d<=5){p=3;lab='good'}else if(d<=10){p=2;lab='ok'}else if(d<=20){p=1;lab='inacc'}else{p=0;lab='bad'}}
  if(key)p*=2;if(hinted)p=Math.floor(p/2);return{p,lab}}
function gmList(){cancel();clk=null;tab='reto';setHash('adivina');loadStart();pc='w';act={type:'gm',st:'pick'};render()}
function startGm(id){
  const G=GM.find(g=>g.id===id);if(!G)return;
  cancel();clk=null;tab='reto';setHash('adivina');loadStart();pc=G.side;
  act={type:'gm',G,id,p:0,n:0,max:0,pts:0,hit:0,st:'ask',fb:null,hint:false,N:Object.keys(G.an).length,M:(G.side==='w'?G.w:G.b).split(' ').pop()};
  // las jugadas de apertura se hacen solas
  while(act.p<G.mv.length&&!G.an[act.p]){const m=uciMove(G.mv[act.p]),L=legal();m.san=san(m,L);make(m);moves.push(m);keys.push(key());act.p++}
  sel=-1;hint=null;checkEnd();render()}
function gmMove(m){
  if(!act||act.st!=='ask'||busy)return;
  const G=act.G,p=act.p,exp=G.mv[p],[c,ms,key]=G.an[p],u=uci(m),me=act;
  const done=gs=>{
    if(act!==me)return;busy=false;
    const same=u===exp,r=gmPts(same,gs,ms,key,act.hint),L=legal(),em=uciMove(exp);
    act.n++;act.max+=key?10:5;act.pts+=r.p;if(same)act.hit++;
    act.fb={same,sanG:san(m,L),sanM:san(em,L),p:r.p,lab:r.lab,key,gs,ms,hinted:act.hint,auto:[],gm:same?null:m};
    act.hint=false;hint=null;applyMove(em);act.p++;act.st='wait';render();later(gmAdvance,900)};
  if(u===exp)return done(ms);
  const f=c.find(x=>x[0]===u);if(f)return done(f[1]);
  // jugada fuera de la lista: la valora Stockfish
  make(m);const L2=legal(),chk=inCheck(T),st={fen:toFen(),T,B:B.slice(),CS,EP,HM};unmake(m);
  if(!L2.length)return done(chk?MATE-1:0);
  busy=true;act.st='eval';render();
  think(sfState==='ready'?{sf:true,elo:0,ms:500}:{d:6,ms:700,noise:0},r=>done(r?-r.s:0),st)}
function gmAdvance(){
  if(!act||act.type!=='gm'||act.st==='done')return;const G=act.G;
  if(act.p>=G.mv.length)return gmEnd();
  if(G.an[act.p]){act.st='ask';render();return}
  const m=uciMove(G.mv[act.p]);applyMove(m);act.p++;
  if(act.fb)act.fb.auto.push({san:m.san,mine:cOf(m.p)===pc});
  act.fb&&(act.fb.gm=null);render();
  later(gmAdvance,act.p>=G.mv.length?400:G.an[act.p]?0:700)}
function gmEnd(){
  act.st='done';const pct=act.max?Math.round(100*act.pts/act.max):0,p=gmP[act.id]||{};
  act.pct=pct;act.rec=p.best!=null&&pct>p.best;p.best=Math.max(p.best||0,pct);p.n=(p.n||0)+1;gmP[act.id]=p;saveGm();render()}
function gmHint(){
  if(!act||act.type!=='gm'||act.st!=='ask'||busy||act.hint)return;
  act.hint=true;const m=uciMove(act.G.mv[act.p]);if(m)hint={m,only:true};render()}
const GM_LAB={same:'',better:'Según Stockfish, la tuya es incluso mejor.',equal:'Tan buena como la del maestro.',good:'Buena jugada.',ok:'Algo peor que la del maestro.',inacc:'Imprecisa.',bad:'Era un error.'};
function gmFb(){
  const f=act.fb;if(!f)return '';const M=act.M,pts=`<b class="gmp">+${f.p}</b>`;
  let x=f.same?`<p class="ln"><b>¡Igual que ${M}!</b> ${f.sanM} ${pts}${f.key?' · ¡era la jugada clave!':''}</p>`
    :`<p class="ln">Tú: <b>${f.sanG}</b> · ${M}: <b>${f.sanM}</b> ${pts}</p><p class="sub">${GM_LAB[f.lab]}${f.key&&f.lab!=='better'?' Era la jugada clave: la única buena.':''} Stockfish: la tuya ${fmtEval(f.gs)}, la de ${M} ${fmtEval(f.ms)}.</p>`;
  if(f.hinted)x+=`<p class="sub">Con pista: la mitad de puntos.</p>`;
  const opp=f.auto.filter(a=>!a.mine).map(a=>a.san);if(opp.length)x+=`<p class="sub">Responden las ${pc==='w'?'negras':'blancas'}: <b>${opp.join(', ')}</b>.</p>`;
  return `<div class="why">${x}</div>`}
function gmPanel(){
  if(act.st==='pick'){
    let x=`<button class="back" data-a="gmx">← Volver a los desafíos</button><h2>Adivina la jugada</h2><p class="ln">Juegas una partida famosa en el lugar del maestro: en cada turno, intenta adivinar su jugada. Si coincides, 5 puntos (10 en las jugadas clave); si no, Stockfish valora la tuya y te da puntos según lo buena que sea.</p>`;
    GM_LV.forEach(lv=>{const L=GM.filter(g=>g.lvl===lv);if(!L.length)return;
      x+=`<p class="lab" style="margin-top:6px">${lv}</p><div class="topics">`;
      L.forEach(g=>{const r=gmP[g.id];x+=`<button class="topic${r?' hecho':''}" data-gm="${g.id}"><span class="tick">${r?'✓':GM.indexOf(g)+1}</span><span class="tt">${g.t}<small>${g.w} – ${g.b} · ${g.y} · con ${g.side==='w'?'blancas':'negras'}</small></span><span class="gmrec">${r?r.best+' %':''}</span></button>`});
      x+='</div>'});
    return x}
  const G=act.G,me=G.side==='w'?'blancas':'negras';
  const who=`<p class="ln">${G.w} – ${G.b} · ${G.ev}, ${G.y}. Juegas con las ${me}, como ${act.M}.</p>`;
  let x=`<button class="back" data-a="gmlist">← Otras partidas</button><p class="lg">Adivina la jugada · ${G.lvl}</p><h2>${G.t}</h2>`;
  if(act.st==='done'){
    const v=act.pct>=85?'¡Excelente! Piensas como un maestro.':act.pct>=65?'Muy bien: has encontrado casi todas sus ideas.':act.pct>=45?'Bien: has visto muchas de sus ideas.':'Cuesta, ¿verdad? Repítela cuando quieras: se aprende mucho.';
    const fin=over&&over.indexOf('mate')>=0?'La partida terminó en jaque mate.':`${G.res==='1-0'?'Las negras abandonaron':G.res==='0-1'?'Las blancas abandonaron':'Tablas'} (${G.res}).`;
    x+=gmFb()+who+`<p class="okm">${act.pct} %</p><p class="ln">${act.pts} de ${act.max} puntos · has coincidido con ${act.M} en ${act.hit} de ${act.n} jugadas. ${v}</p><p class="sub">${fin}${act.rec?' ¡Nuevo récord en esta partida!':''}</p>`+
      `<div class="lact">${btn('gmlist','Otra partida',1)}${btn('gmre','Repetir')}${legal().length?btn('fromhere','Jugar desde aquí'):''}</div>`;
    return x}
  if(act.n===0&&!act.fb)x+=who+`<p class="sub">${G.intro} Las primeras jugadas ya están hechas: empiezas en la jugada ${Math.floor(act.p/2)+1}.</p>`;
  else x+=gmFb();
  x+=`<p class="sub">Jugada ${act.n+(act.st==='ask'||act.st==='eval'?1:0)} de ${act.N} · <b>${act.pts}</b> puntos de ${act.max} · ${act.hit} ${act.hit===1?'acierto':'aciertos'}</p>`;
  if(act.st==='eval')x+=`<p class="sub">Stockfish valora tu jugada…</p>`;
  if(act.hint&&act.st==='ask')x+=`<p class="sub">Pista: ${act.M} movió la pieza marcada. Esta jugada vale la mitad.</p>`;
  x+=`<div class="lact">${act.st==='ask'&&!act.hint?btn('gmhint','Pista'):''}${btn('gmre','Reiniciar')}</div>`;
  return x}

