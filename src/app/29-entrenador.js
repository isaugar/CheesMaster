// ---------- entrenador: análisis de partidas ----------
const START_FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const V1={p:1,n:3,b:3,r:5,q:9,k:0};
function withSaved(fn){const sv=[B.slice(),T,CS,EP,HM,ST.slice(),moves.slice(),keys.slice(),VR,CRS.slice(),CK.slice()];try{return fn()}finally{B=sv[0];T=sv[1];CS=sv[2];EP=sv[3];HM=sv[4];ST=sv[5];moves=sv[6];keys=sv[7];VR=sv[8];CRS=sv[9];CK=sv[10]}}
function setPos(f){const p=f.trim().split(/\s+/);B=[];for(const ch of p[0].replace(/\//g,'')){if(/\d/.test(ch))for(let i=0;i<+ch;i++)B.push('');else B.push(ch)}
  T=p[1]||'w';parseCS(p[2]||'-');EP=p[3]&&p[3]!=='-'?sqi(p[3]):-1;HM=+(p[4]||0);ST=[];CK=[0,0]}
const snap=()=>({fen:toFen(),B:B.slice(),T,CS,EP,HM,VR,CRS:CRS.slice(),CK:CK.slice()});
// posiciones de una partida: se calculan una vez y se guardan en memoria
const GPC=new WeakMap();
function gamePos(g){const c=GPC.get(g);if(c&&c.n===g.moves.length&&g.sans)return c.P;
  const P=withSaved(()=>{setPos(g.start||START_FEN);moves=[];const out=[snap()],sans=[];
  for(const u of g.moves){const m=uciMove(u);if(!m)break;sans.push(san(m,legal()));make(m);moves.push(m);out.push(snap())}g.sans=sans;return out});
  GPC.set(g,{n:g.moves.length,P});return P}
const matFor=col=>{let s=0;for(const p of B)if(p){const v=V1[p.toLowerCase()];s+=cOf(p)===col?v:-v}return s};
function attacksFrom(sq){const p=B[sq];if(!p)return[];const r=sq>>3,c=sq&7,t=p.toLowerCase(),w=p<'a',out=[];
  if(t==='p'){const rr=r+(w?-1:1);for(const dc of[-1,1])if(on(rr,c+dc))out.push(rr*8+c+dc);return out}
  if(t==='n'||t==='k'){for(const[dr,dc]of(t==='n'?KN:KG))if(on(r+dr,c+dc))out.push((r+dr)*8+c+dc);return out}
  for(const[dr,dc]of(t==='b'?DB:t==='r'?DR:DQ)){let rr=r+dr,cc=c+dc;while(on(rr,cc)){out.push(rr*8+cc);if(B[rr*8+cc])break;rr+=dr;cc+=dc}}return out}
function rayPairs(sq){const t=B[sq].toLowerCase(),r=sq>>3,c=sq&7,res=[];
  for(const[dr,dc]of(t==='b'?DB:t==='r'?DR:t==='q'?DQ:[])){let rr=r+dr,cc=c+dc,first=-1;while(on(rr,cc)){const x=rr*8+cc;if(B[x]){if(first<0)first=x;else{res.push([first,x]);break}}rr+=dr;cc+=dc}}return res}
function tacticThemes(m){
  const me=T,enemy=x=>B[x]&&cOf(B[x])!==me,th=[],before={};
  for(let s=0;s<64;s++)if(B[s]&&cOf(B[s])===me&&'brq'.includes(B[s].toLowerCase()))before[s]=attacksFrom(s).filter(enemy).map(x=>B[x].toLowerCase());
  make(m);const to=m.t,mv=V1[m.p.toLowerCase()];
  const hit=attacksFrom(to).filter(enemy).map(x=>B[x].toLowerCase()),big=hit.filter(t=>t==='k'||V1[t]>=3);
  if(big.length>=2&&(hit.includes('k')||big.some(t=>V1[t]>mv)))th.push('horquilla');
  if('brq'.includes(m.p.toLowerCase()))for(const[a,b]of rayPairs(to)){if(!enemy(a)||!enemy(b))continue;const ta=B[a].toLowerCase(),tb=B[b].toLowerCase();
    if((ta==='k'||ta==='q')&&V1[tb]<(ta==='k'?99:V1[ta])&&tb!=='p')th.push('enfilada');if((tb==='k'||tb==='q'||tb==='r')&&(tb==='k'?99:V1[tb])>V1[ta])th.push('clavada')}
  for(let s=0;s<64;s++){if(s===to||!B[s]||cOf(B[s])!==me||!'brq'.includes(B[s].toLowerCase()))continue;
    if(attacksFrom(s).filter(enemy).map(x=>B[x].toLowerCase()).some(t=>(t==='k'||t==='q')&&!(before[s]||[]).includes(t))){th.push('descubierta');break}}
  unmake(m);return th}
const cpOf=s=>Math.abs(s)>MATE-1000?(s>0?1000:-1000):Math.max(-1000,Math.min(1000,s));
const Wp=cp=>50+50*(2/(1+Math.exp(-0.00368208*cp))-1);
// precisión de la partida como en Lichess: media entre la media normal y la armónica (castiga los errores gordos)
const avg=a=>{if(!a.length)return null;const m=a.reduce((x,y)=>x+y,0)/a.length,h=a.length/a.reduce((x,y)=>x+1/Math.max(y,1),0);return Math.round((m+h)/2)};
function errTheme(g,P,i){
  const ev=g.an.ev,aft=ev[i+1],me=g.pc;
  if(aft.s>MATE-1000)return'mate';
  const r=withSaved(()=>{
    // ¿qué gana el rival tras mi jugada?
    setPos(P[i+1].fen);const m0=matFor(me),pv=aft.pv||[],n=Math.min(4,pv.length);let loss=0,first=null,th=[];
    for(let k=0;k<n;k++){const m=uciMove(pv[k]);if(!m)break;if(k===0){first=m;th=tacticThemes(m)}make(m);if(k%2===1||k===n-1)loss=Math.max(loss,m0-matFor(me))}
    if(loss>=2)return th[0]||(first&&first.c?'colgada':'tactica');
    // ¿qué se me escapó?
    if(ev[i].s>MATE-1000)return'mate';
    setPos(P[i].fen);const g0=matFor(me),bp=ev[i].pv||[],nb=Math.min(4,bp.length);let gain=0,bt=[];
    for(let k=0;k<nb;k++){const m=uciMove(bp[k]);if(!m)break;if(k===0)bt=tacticThemes(m);make(m);if(k%2===1||k===nb-1)gain=Math.max(gain,matFor(me)-g0)}
    if(gain>=2)return bt[0]||'tactica';
    return null});
  if(r)return r;
  if(!g.start&&i<24)return'apertura';
  const npm=withSaved(()=>{setPos(P[i].fen);let n=0;for(const p of B)if(p&&!'pk'.includes(p.toLowerCase()))n+=V1[p.toLowerCase()];return n});
  return npm<=14?'finales':'estrategia'}
let autoAna=null,autoFx=!/[?&]test\b/.test(location.search);
function anaR(g){if(act){render();return}const e=document.querySelector('#endCard .resum .xpb');if(!e||!g.an)return;const n=g.an.ev.length;e.setAttribute('aria-valuenow',n);e.firstElementChild.style.width=(100*n/(g.moves.length+1)).toFixed(0)+'%'}
const anaOn=g=>(act&&act.type==='review'&&act.g===g)||(autoAna===g&&!act&&!!over);
function analyze(g){
  if(!g.an)g.an={ev:[],done:false};if(g.an.done)return;
  const P=gamePos(g);
  const run=()=>{
    if(!anaOn(g))return;
    const i=g.an.ev.length;if(i>=P.length){if(act){finishAnalysis(g,P);return}
      const ae=document.activeElement,k=ae&&ae.closest&&ae.closest('#board .endb,#endCard')?ae.dataset.act||ae.dataset.a:null;
      finishAnalysis(g,P);if(k){const b=document.querySelector(`#board [data-act="${k}"],#board [data-a="${k}"],#endCard [data-a="${k}"]`);if(b)b.focus({preventScroll:true})}
      if(g.an.done)srSay(`Resumen de la partida listo: ${Math.round(g.an.acc[0]||0)} por ciento de precisión.`);return}
    if(sfState==='loading'){sfBoot();sfWait=run;return}
    const st=P[i],term=withSaved(()=>{setPos(st.fen);return legal().length?null:{s:inCheck(T)?-MATE:0}});
    if(term){g.an.ev.push({s:term.s,b:null,pv:[],l:[]});anaR(g);later(run,0);return}
    const mine=st.T===g.pc,o=sfState==='ready'?{sf:true,elo:0,ms:sfVer==='wasm'?220:420,mpv:mine?3:1}:{d:30,ms:350,noise:0};
    think(o,r=>{
      if(!anaOn(g))return;
      const b=r?sqn(r.f)+sqn(r.t)+(r.pr?r.pr.toLowerCase():''):null;
      g.an.ev.push({s:r?r.s:0,b,pv:r&&r.lines&&r.lines[0]?r.lines[0].pv:(b?[b]:[]),l:r&&r.lines?r.lines.map(x=>[x.u,x.s]):(b?[[b,r.s]]:[])});
      if(g.an.ev.length%8===0)saveGames();anaR(g);run()},st)};
  run()}
function finishAnalysis(g,P){
  const ev=g.an.ev,N=g.moves.length,cls=[],aU=[],aM=[];
  for(let i=0;i<N;i++){
    const side=P[i].T,u=g.moves[i],best=ev[i].b;
    let drop=u===best?0:Math.max(0,Wp(cpOf(ev[i].s))-Wp(cpOf(-ev[i+1].s)));
    const a=Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*drop)-3.1669));
    const it={c:drop>=15?'grave':drop>=10?'error':drop>=5?'impre':u===best?'mejor':'',side};
    if(side===g.pc){aU.push(a);if(it.c==='grave'||it.c==='error')it.th=errTheme(g,P,i)}else aM.push(a);
    cls.push(it)}
  g.an.cls=cls;g.an.acc=[avg(aU),avg(aM)];g.an.done=true;if(act&&act.type==='review'&&act.g===g)rpgAna(g.id);else g.an.auto=1;
  cls.forEach((it,i)=>{if(it.side!==g.pc||!(it.c==='grave'||it.c==='error')||!ev[i].b)return;
    const sb=cpOf(ev[i].s),acc=[...new Set([ev[i].b].concat((ev[i].l||[]).filter(x=>cpOf(x[1])>=sb-60).map(x=>x[0])))];
    const ex=coach.deck.find(d=>d.fen===P[i].fen);
    if(!ex)coach.deck.unshift({fen:P[i].fen,best:ev[i].b,acc,th:it.th,played:g.sans[i],g:g.id,box:0,due:today()});
    else if(ex.g!==g.id){ex.box=0;ex.due=today();ex.g=g.id;ex.played=g.sans[i];coach.deck=[ex].concat(coach.deck.filter(d=>d!==ex))}});
  coach.deck=coach.deck.slice(0,60);saveCoach();saveGames();render()}
const WTH={colgada:{t:'Piezas colgadas',d:'dejaste piezas sin defender',ruta:[1,'colgadas'],reto:'colgada'},
  mate:{t:'Mates',d:'se te pasó un mate, a favor o en contra',ruta:[2,'mates2'],reto:'mate'},
  horquilla:{t:'Horquillas',d:'hubo horquillas, tuyas o del rival',ruta:[2,'horquilla'],reto:'horquilla'},
  clavada:{t:'Clavadas',d:'hubo clavadas, tuyas o del rival',ruta:[2,'clavada'],reto:'clavada'},
  enfilada:{t:'Enfiladas',d:'hubo enfiladas, tuyas o del rival',ruta:[2,'enfilada'],reto:'enfilada'},
  descubierta:{t:'Ataques a la descubierta',d:'hubo ataques a la descubierta',ruta:[2,'descubierta'],reto:'descubierta'},
  tactica:{t:'Golpes tácticos',d:'se ganó o perdió material con un golpe táctico',ruta:[3,'comb'],reto:'material'},
  apertura:{t:'Apertura',d:'te equivocaste en las primeras jugadas',ruta:[2,'apertura'],reto:null},
  finales:{t:'Finales',d:'te equivocaste en el final',ruta:[3,'oposicion'],reto:'final'},
  estrategia:{t:'Medio juego',d:'jugadas imprecisas sin pérdida inmediata de material',ruta:null,reto:null}};
function weak(){const w={};let ng=0;for(const g of games){if(!g.an||!g.an.done)continue;if(++ng>10)break;g.an.cls.forEach(c=>{if(c.th)w[c.th]=(w[c.th]||0)+(c.c==='grave'?1.5:1)})}
  return{list:Object.entries(w).sort((a,b)=>b[1]-a[1]),ng}}
function plan(){
  const out=[],W=weak();
  if(!games.length){out.push({t:'Juega una partida completa',d:'Contra la máquina, hasta el final. Luego la analizo contigo.',a:'play'});return out}
  const pend=games.find(g=>!g.an||!g.an.done);if(pend)out.push({t:'Analiza tu última partida',d:'Mira dónde se torció y qué podías haber jugado.',a:'openg',g:pend.id});
  if(coach.deck.length)out.push({t:'Juega desde tu último error',d:`Empieza contra la máquina en la posición donde jugaste ${coach.deck[0].played}, y prueba otra cosa.`,a:'deckplay'});
  {const rt=repToday();if(rt.length)out.push({t:`Entrena tu repertorio: ${rt.length} ${rt.length===1?'línea':'líneas'}`,d:'Repasa tus aperturas para jugarlas sin pensar en tus partidas.',a:'rep'})}
  if(coach.deck.length){const nd=deckDue().length,M=coach.mastered||0,nx=srNext();
    out.push(nd?{t:`Repasa tus errores: ${nd} para hoy`,d:`Posiciones de tus partidas donde había algo mejor. Vuelven a los 1, 3, 7 y 21 días hasta que las dominas.${M?` Ya has dominado ${M}.`:''}`,a:'deck'}
      :{t:'Tus errores están al día',d:`${coach.deck.length} en seguimiento${M?` y ${M} dominados`:''}. El próximo vuelve ${enDias(nx)}. Si quieres, puedes repasarlos ya.`,a:'deck'})}
  const top=W.list.find(([k])=>WTH[k]&&(WTH[k].ruta||WTH[k].reto));
  if(top){const T0=WTH[top[0]],n=Math.round(top[1]);
    if(T0.ruta){const tp=topicOf(T0.ruta[0],T0.ruta[1]);if(tp)out.push({t:'Estudia: '+tp.t,d:`Tu punto débil ahora mismo: ${T0.t.toLowerCase()} (${pl2(n,'error','errores')} en tus últimas partidas).`,a:'topic',lv:T0.ruta[0],tp:T0.ruta[1]})}
    if(T0.reto)out.push({t:'Practica: desafíos de '+T0.t.toLowerCase(),d:'Problemas del mismo tema para fijar el patrón.',a:'retoth',th:T0.reto})}
  const e=coach.elo!=null?coach.elo:PROF[prof].elo,i=nearestProf(e);
  out.push({t:`Juega contra ${PROF[i].elo} Elo`,d:coach.elo!=null?'Una partida a tu nivel, sin deshacer ni pistas, para afinar tu Elo.':'Una partida sin deshacer ni pistas para estimar tu Elo.',a:'playlv',i});
  return out.slice(0,5)}
function openReview(g){cancel();clk=null;tab='coach';coachTo('partidas');setHash('entrenador');pc=g.pc;act={type:'review',g,sel:g.moves.length,arrows:[]};gamePos(g);reviewPos();if(g.an&&g.an.auto){delete g.an.auto;rpgAna(g.id);saveGames()}render();analyze(g)}
