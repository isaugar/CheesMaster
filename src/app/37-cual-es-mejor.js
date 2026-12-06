// ---------- ¿cuál es mejor?: dos jugadas con flechas, eliges la buena en 60 segundos ----------
// Posiciones de los desafíos (la solución contra la jugada «tentadora» más parecida que no gana) y de las partidas de maestros
// (la jugada del maestro contra una de las que Stockfish da al menos 2 peones peor).
let cmbRec=store.get('cmb',{best:0,n:0});if(!cmbRec||typeof cmbRec!=='object')cmbRec={best:0,n:0};
const CMB_T=60000,CMB_PEN=5000;
// ¿las dos flechas salen de la misma casilla en la misma dirección? (una taparía a la otra)
const cmbSame=(a,b)=>{if(!a||!b||a.f!==b.f)return false;const r1=(a.t>>3)-(a.f>>3),c1=(a.t&7)-(a.f&7),r2=(b.t>>3)-(b.f>>3),c2=(b.t&7)-(b.f&7);return r1*c2===r2*c1&&Math.sign(r1)===Math.sign(r2)&&Math.sign(c1)===Math.sign(c2)};
const cmbU=u=>({f:sqi(u.slice(0,2)),t:sqi(u.slice(2,4))});
function cmbDecoy(sol,ok){const L=legal(),s=L.find(m=>uci(m)===sol);if(!s)return null;
  const C=L.filter(m=>uci(m)!==sol&&!(ok||[]).includes(uci(m))&&!cmbSame(m,s)).map(m=>{let w=Math.random();if(m.c)w+=3;make(m);if(inCheck(T))w+=2;unmake(m);if(m.p===s.p)w+=1;if(m.t===s.t)w+=1.5;return{m,w}}).sort((a,b)=>b.w-a.w);
  return C[0]?C[0].m:null}
function cmbPool(){const out=[];
  withSaved(()=>{for(const p of PUZ.slice().sort(()=>Math.random()-.5).slice(0,60)){setPos(p.fen);const o=uciMove(p.om);if(!o)continue;make(o);const d=cmbDecoy(p.sol[0],p.ok1);if(!d)continue;
      out.push({fen:toFen(),good:p.sol[0],bad:uci(d)})}
    for(const g of GM){for(const k of Object.keys(g.an||{}).sort(()=>Math.random()-.5).slice(0,8)){const a=g.an[k],p=+k;if(!a||!a[0]||a[0][0][0]!==g.mv[p])continue;const top=a[0][0][1],bad=a[0].find(x=>x[1]<=top-200&&x[0]!==g.mv[p]&&!cmbSame(cmbU(x[0]),cmbU(g.mv[p])));if(!bad)continue;
      setPos(START_FEN);let okp=true;for(let i=0;i<p;i++){const m=uciMove(g.mv[i]);if(!m){okp=false;break}make(m)}if(!okp)continue;out.push({fen:toFen(),good:g.mv[p],bad:bad[0],gm:g.t})}}});
  return out.sort(()=>Math.random()-.5)}
function cmbIntro(){cancel();clk=null;tab='reto';setHash('cualesmejor');loadStart();pc='w';act={type:'cmb',st:'intro'};render()}
let cmbTick=0;
function cmbStart(){cancel();act={type:'cmb',st:'run',list:cmbPool(),i:0,pts:0,bad:0,streak:0,best:0,t0:Date.now(),pen:0,ans:null};cmbLoad();
  clearInterval(cmbTick);const me=act;cmbTick=setInterval(()=>{if(act!==me||me.st!=='run'){clearInterval(cmbTick);return}const left=cmbLeft();const t2=$('cmbT2');if(t2)t2.textContent=Math.max(0,Math.ceil(left/1000));const el=$('cmbT');if(el){el.textContent=Math.max(0,Math.ceil(left/1000));const bar=$('cmbBar');if(bar)bar.style.width=Math.max(0,100*left/CMB_T)+'%'}if(left<=0&&!me.ans){clearInterval(cmbTick);cmbEnd()}},200)}
const cmbLeft=()=>CMB_T-(Date.now()-act.t0)-act.pen;
function cmbLoad(){const e=act.list[act.i];if(!e){cmbEnd();return}loadStart(e.fen);pc=T;
  const g=uciMove(e.good),b=uciMove(e.bad);act.cur={g,b,gs:g?san(g,legal()):e.good,bs:b?san(b,legal()):e.bad,left:Math.random()<.5};act.ans=null;render()}
// también se contesta tocando la flecha en el tablero (su casilla de llegada o de salida) o con el teclado
function cmbTapSq(sq){if(!act||act.st!=='run'||act.ans||!act.cur)return;const c=act.cur,A=[[c.g,true],[c.b,false]].filter(x=>x[0]);
  let h=A.filter(x=>x[0].t===sq);if(h.length!==1)h=A.filter(x=>x[0].f===sq);if(h.length===1)cmbAnswer(h[0][1])}
function cmbKey(k){if(!act||act.type!=='cmb'||act.st!=='run'||act.ans||!act.cur)return false;const blue=/^(a|1|arrowleft)$/i.test(k),orange=/^(n|2|arrowright)$/i.test(k);if(!blue&&!orange)return false;
  cmbAnswer(blue===act.cur.left);return true}
function cmbAnswer(pickGood){if(!act||act.st!=='run'||act.ans)return;const ok=pickGood;act.ans={ok};
  if(ok){act.pts++;act.streak++;act.best=Math.max(act.best,act.streak);sfx('move')}else{act.bad++;act.streak=0;act.pen+=CMB_PEN}
  render();const me=act;later(()=>{if(act!==me||me.st!=='run')return;if(cmbLeft()<=0){cmbEnd();return}me.i++;if(me.i>=me.list.length){me.list=me.list.concat(cmbPool());}cmbLoad()},ok?450:1300)}
function cmbEnd(){if(!act||act.type!=='cmb'||act.st==='done')return;clearInterval(cmbTick);act.st='done';act.rec=act.pts>(cmbRec.best||0);act.prev=cmbRec.best||0;
  cmbRec={best:Math.max(cmbRec.best||0,act.pts),n:(cmbRec.n||0)+1};store.set('cmb',cmbRec);loadStart();render()}
function cmbArrows(){if(!act||act.type!=='cmb'||act.st!=='run'||!act.cur)return[];const c=act.cur,A=[];
  if(!act.ans){if(c.g)A.push({m:c.g,c:c.left?'#2f6fed':'#e8890c'});if(c.b)A.push({m:c.b,c:c.left?'#e8890c':'#2f6fed'})}
  else{if(c.g)A.push({m:c.g,c:'#2f9e44'});if(!act.ans.ok&&c.b)A.push({m:c.b,c:'#d0453a'})}
  return A}
function cmbPanel(){
  if(act.st==='intro')return `<button class="back" data-a="cmbx">← Volver a los desafíos</button><h2>¿Cuál es mejor?</h2>
    <p class="ln">Una posición y dos jugadas marcadas con flechas: una azul y otra naranja. Elige la mejor lo más rápido que puedas. Tienes 60 segundos; cada fallo te quita ${CMB_PEN/1000} segundos.</p>
    <p class="sub">Para elegir, toca el botón de su color o la flecha en el tablero (en el ordenador también vale la tecla A para la azul y N para la naranja). Las posiciones salen de los desafíos y de las partidas de maestros: entrena el primer vistazo.</p>
    <div class="lact">${btn('cmbgo','Empezar',1)}</div>${cmbRec.best?`<p class="sub">Tu récord: ${pl2(cmbRec.best,'acierto','aciertos')}.</p>`:''}`;
  if(act.st==='done')return `<button class="back" data-a="cmbx">← Volver a los desafíos</button><h2>¿Cuál es mejor?</h2><p class="okm">${pl2(act.pts,'acierto','aciertos')}</p>
    <p class="ln">${pl2(act.bad,'fallo','fallos')} · mejor racha ${act.best}. ${act.rec?(act.prev?`¡Nuevo récord! (antes ${act.prev})`:'Primer récord.'):`Tu récord: ${act.prev}.`}</p>
    <div class="lact">${btn('cmbgo','Otra vez',1)}${btn('cmbx','Volver')}</div>`;
  const c=act.cur,L=Math.max(0,cmbLeft());
  const opt=(sanTxt,col,nm,good)=>`<button class="cmbo${act.ans?(good?' ok':act.ans&&!act.ans.ok&&!good?' ko':''):''}" data-a="cmbp" data-g="${good?1:0}"${act.ans?' disabled':''}><i style="background:${col}" aria-hidden="true"></i><span>Flecha ${nm}</span><b>${sanTxt}</b></button>`;
  const first=c.left?[c.gs,'#2f6fed','azul',true]:[c.bs,'#2f6fed','azul',false],second=c.left?[c.bs,'#e8890c','naranja',false]:[c.gs,'#e8890c','naranja',true];
  return `<div class="cmbtop"><span class="cmbbar"><i id="cmbBar" style="width:${100*L/CMB_T}%"></i></span><b id="cmbT">${Math.ceil(L/1000)}</b></div>
    <p class="lg">¿Cuál es mejor? · ${pl2(act.pts,'acierto','aciertos')}${act.streak>1?` · racha ${act.streak}`:''}</p>
    <p class="ln">Mueven las ${colN(T)}.${act.list[act.i]&&act.list[act.i].gm?` <span class="sub">De «${act.list[act.i].gm}».</span>`:''}</p>
    <div class="cmbopts">${opt(...first)}${opt(...second)}</div>${act.ans&&!act.ans.ok?`<p class="ln">La buena era <b>${c.gs}</b>.</p>`:''}`}
