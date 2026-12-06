// ---------- visualización: desafíos a ciegas ----------
const VIS_LV=[{n:1,h:1,t:'1 jugada a ciegas',d:'Ves la posición antes de la última jugada del rival: imagínala y encuentra la mejor respuesta.'},
  {n:2,h:3,t:'3 jugadas a ciegas',d:'Imagina tres jugadas seguidas (del rival, tuya y del rival) y encuentra cómo sigue la combinación.'},
  {n:3,h:5,t:'5 jugadas a ciegas',d:'Cinco jugadas solo en tu cabeza antes de elegir. Para entrenar el cálculo de verdad.'}];
let visRec=Object.assign({},store.get('vis',{})),visL=store.get('visL',1);
function visIntro(){cancel();clk=null;tab='reto';setHash('ciegas');loadStart();pc='w';act={type:'vis',st:'intro'};render()}
function visPool(h){
  const ok=PUZ.filter(p=>p.sol.length>=h);let lo=pst.r-500,hi=pst.r+50,c=[];
  for(let i=0;i<8&&c.length<12;i++){c=ok.filter(p=>p.r>=lo&&p.r<=hi);lo-=150;hi+=150}
  return(c.length>=10?c:ok).slice().sort(()=>Math.random()-.5).slice(0,10)}
// texto de una serie de jugadas desde una posición, con su numeración: «23… Cxe4 24. Axe4 d5»
function visLine(fen,ucis){return withSaved(()=>{setPos(fen);const out=[];
  ucis.forEach(u=>{const m=uciMove(u);if(!m)return;const w=T==='w',s=san(m,legal());out.push(`<span class="vm"><i class="vd ${w?'vw':'vb'}" aria-label="${w?'blancas':'negras'}"></i>${s}</span>`);make(m)});return out.join('<span class="va" aria-hidden="true">→</span>')})}
function visOpts(fen,hid,solU){return withSaved(()=>{setPos(fen);for(const u of hid){const m=uciMove(u);if(m)make(m)}
  const L=legal(),sol=L.find(m=>uci(m)===solU);if(!sol)return null;
  const mates=m=>{make(m);const r=!legal().length&&inCheck(T);unmake(m);return r},solMate=mates(sol);
  const sc=L.filter(m=>m!==sol&&!(solMate&&mates(m))).map(m=>({m,w:(m.p.toLowerCase()===sol.p.toLowerCase()?3:0)+(m.t===sol.t?3:0)+(m.c?2:0)+(()=>{make(m);const c=inCheck(T);unmake(m);return c?2:0})()+Math.random()*2.5}));
  sc.sort((a,b)=>b.w-a.w);if(sc.length<2)return null;const pick=[sol,...sc.slice(0,3).map(x=>x.m)].sort(()=>Math.random()-.5);
  return{opts:pick.map(m=>({u:uci(m),s:san(m,L).replace(/[+#]+$/,'')})),side:T}})}
function visStart(){
  const L=VIS_LV.find(l=>l.n===visL)||VIS_LV[0],pool=visPool(L.h);
  act={type:'vis',st:'ask',L,list:pool,i:0,ok:0,res:[]};visLoad()}
function visLoad(){
  cancel();const p=act.list[act.i],h=act.L.h,all=[p.om,...p.sol],hid=all.slice(0,h),ans=all[h];
  const o=visOpts(p.fen,hid,ans);if(!o){act.list.splice(act.i,1);if(act.i>=act.list.length)return visEnd();return visLoad()}
  loadStart(p.fen);pc=o.side;act.p=p;act.hid=hid;act.ans=ans;act.opts=o.opts;act.txt=visLine(p.fen,hid);act.st='ask';act.pick=null;hint=null;render()}
function visPick(u){
  if(!act||act.st!=='ask')return;act.pick=u;const good=u===act.ans;act.res.push(good);if(good)act.ok++;act.st='show';act.k=0;render();
  // se juegan en el tablero las jugadas que había que imaginar
  const me=act,step=()=>{if(act!==me||act.k>=me.hid.length){if(act===me){act.shown=true;render()}return}applyMove(uciMove(me.hid[act.k]));act.k++;render();later(step,500)};later(step,350)}
function visEnd(){act.st='done';const k='l'+act.L.n,prev=visRec[k];act.prev=prev;act.rec=prev==null||act.ok>prev;if(act.rec)visRec[k]=act.ok;visRec.n=(visRec.n||0)+1;store.set('vis',visRec);render()}
function visPanel(){
  const recs=VIS_LV.map(l=>`${l.t}: ${visRec['l'+l.n]!=null?visRec['l'+l.n]+' de 10':'—'}`).join('<br>');
  if(act.st==='intro')return `<button class="back" data-a="visx">← Volver a los desafíos</button><h2>A ciegas</h2><p class="ln">Para calcular hay que ver las piezas donde estarán, no donde están. Aquí el tablero no se mueve: lees las jugadas, te las imaginas y eliges la mejor continuación. 10 ejercicios por serie.</p>`+
    `<p class="lab">Nivel</p><div class="llist">${VIS_LV.map(l=>`<button class="lbtn${visL===l.n?' on':''}" data-a="visl" data-v="${l.n}"><span>${l.t}<small>${l.d}</small></span><small>${visRec['l'+l.n]!=null?visRec['l'+l.n]+'/10':''}</small></button>`).join('')}</div>`+
    `<div class="lact">${btn('visgo','Empezar',1)}</div><p class="sub">Tus récords<br>${recs}</p>`;
  if(act.st==='done'){const v=act.ok>=9?'¡Ves el tablero con los ojos cerrados!':act.ok>=7?'Muy bien: calculas con claridad.':act.ok>=4?'Bien. Con práctica lo verás cada vez más claro.':'Cuesta mucho al principio: prueba un nivel más fácil y ve subiendo.';
    return `<button class="back" data-a="visx">← Volver a los desafíos</button><h2>A ciegas · ${act.L.t}</h2><p class="okm">${act.ok} de ${act.list.length}</p><p class="ln">${act.rec?(act.prev!=null?`¡Nuevo récord! (antes ${act.prev})`:'¡Primer récord en este nivel!'):`Tu récord: ${act.prev} de 10.`} ${v}</p><div class="lact">${btn('visgo','Otra serie',1)}${btn('visint','Cambiar de nivel')}</div>`}
  const side=colN(pc),dots=`<div class="dots">${act.list.map((_,j)=>`<span class="${act.res[j]===true?'y':act.res[j]===false?'n':''}${j===act.i?' cur':''}"></span>`).join('')}</div>`;
  let x=`<p class="lg">A ciegas · ${act.L.t} · ${act.i+1} de ${act.list.length}</p>${dots}<p class="ln">${act.hid.length===1?'Sin mover las piezas, imagina la última jugada del rival:':'Sin mover las piezas, imagina estas jugadas, en orden:'}</p><p class="vistxt">${act.txt}</p>`;
  if(act.st==='ask')return x+`<p class="ln">Juegan las ${side}: ¿cuál es la mejor jugada?</p><div class="visopts">${act.opts.map(o=>`<button class="btn" data-a="visp" data-v="${o.u}">${o.s}</button>`).join('')}</div><div class="lact">${btn('visno','No lo veo')}</div>`;
  const good=act.pick===act.ans,a=act.opts.find(o=>o.u===act.ans);
  const full=withSaved(()=>{setPos(act.p.fen);for(const u of act.hid){const m=uciMove(u);if(m)make(m)}const m=uciMove(act.ans);return m?san(m,legal()):'?'});
  x+=`<p class="ln ${good?'okm':'warn'}">${good?`¡Correcto! ${full}`:act.pick?`No: la buena era <b>${full}</b>.`:`La buena era <b>${full}</b>.`}</p>`;
  if(act.shown)x+=`<p class="sub">Ya ves en el tablero la posición que había que imaginar${good?'':' y, con la flecha, la jugada buena'}.</p>`;
  return x+`<div class="lact">${btn('visnext',act.i+1<act.list.length?'Siguiente':'Ver resultado',1)}</div>`}

