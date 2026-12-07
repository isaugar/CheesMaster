// ---------- objetivos del día ----------
const HOYT={10:{puz:3,learn:2,game:0},20:{puz:4,learn:3,game:1},40:{puz:8,learn:5,game:2}};
let hoyMin=store.get('hoyMin',20);if(!HOYT[hoyMin])hoyMin=20;
let hoy=store.get('hoy',null),racha=Object.assign({cur:0,best:0,last:'',frz:'',log:{},part:{}},store.get('racha',{}));
const dnum=s=>{const[y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const dstr=n=>{const d=new Date(n*864e5);return d.getUTCFullYear()+'-'+(d.getUTCMonth()+1)+'-'+d.getUTCDate()};
const saveHoy=()=>{store.set('hoy',hoy);store.set('racha',racha)};
const trimLog=o=>{const ks=Object.keys(o).sort((a,b)=>dnum(b)-dnum(a));ks.slice(40).forEach(k=>delete o[k])};
const thName=th=>(FILT.find(f=>f[0]===th)||[0,th])[1].toLowerCase();
function rutaNext(){const rec=recLevel(),lv=LEVELS.find(l=>l.n===rec);const t=lv&&lv.temas.find(t=>!t.prox&&!prog.t[t.id]);return t?{lv:rec,t}:null}
function hoyGoals(){
  const T0=HOYT[hoyMin],W=weak(),out=[];
  const top=W.list.find(([k])=>WTH[k]&&WTH[k].reto&&PUZ.filter(p=>matchTh(p,WTH[k].reto)).length>=12);
  out.push({k:'puz',n:T0.puz,th:top?WTH[top[0]].reto:'all',weak:top?WTH[top[0]].t:null});
  if(deckDue().length||repToday().length||rutaNext())out.push({k:'learn',n:T0.learn});else out[0].n+=T0.learn;
  if(T0.game)out.push({k:'game',n:T0.game});else if(metaBehind())out.push({k:'game',n:1,meta:1});
  return out}
function hoyGet(){
  const d=today();
  if(!hoy||hoy.day!==d){
    if(hoy&&hoy.day&&hoy.goals){racha.part[hoy.day]=hoyFrac();trimLog(racha.part)}
    hoy={day:d,min:hoyMin,goals:hoyGoals(),p:{puz:0,learn:0},ann:{},done:false};saveHoy()}
  else if(hoy.min!==hoyMin){hoy.min=hoyMin;hoy.goals=hoyGoals();hoy.ann={};for(const g of hoy.goals)if(goalSt(g).ok)hoy.ann[g.k]=1;if(!hoy.goals.every(g=>goalSt(g).ok))hoy.done=false;saveHoy()}
  return hoy}
function hoyGames(){return games.filter(g=>g.date===hoy.day&&!g.from&&g.moves.length>=10)}
function goalSt(g){
  if(g.k!=='game'){const v=hoy.p[g.k]||0;return{v:Math.min(v,g.n),n:g.n,ok:v>=g.n}}
  const G=hoyGames(),ana=G.some(x=>x.an&&x.an.done);return{v:Math.min(G.length,g.n)+(ana?1:0),n:g.n+1,ok:G.length>=g.n&&ana,played:G.length,ana}}
const hoyFrac=()=>{const st=hoy.goals.map(goalSt);return st.reduce((a,x)=>a+x.v/x.n,0)/st.length};
function hoyAdd(k,p){
  if(act&&act.type==='ej'){act.cnt=act.cnt||{};if(act.cnt[act.i])return;act.cnt[act.i]=1}
  if(k==='learn'){rpgEv('learn');rpgGain(6,'Ejercicio o repaso',1)}
  hoyGet();const g=hoy.goals.find(g=>g.k===k);if(!g)return;
  if(k==='puz'&&p&&!matchTh(p,g.th))return;
  hoy.p[k]=(hoy.p[k]||0)+1;saveHoy()}
const rachaFrzOk=d=>!racha.frz||(d-1)-dnum(racha.frz)>=7;
function rachaNow(){
  if(!racha.last)return{cur:0};const d=dnum(today()),L=dnum(racha.last);
  if(L>=d-1)return{cur:racha.cur,today:L===d};
  if(L===d-2&&rachaFrzOk(d))return{cur:racha.cur,rest:true};
  return{cur:0}}
function rachaDone(){
  const d=dnum(hoy.day),L=racha.last?dnum(racha.last):-99;if(L===d)return;
  if(L===d-1)racha.cur++;else if(L===d-2&&rachaFrzOk(d)){racha.cur++;racha.frz=dstr(d-1)}else racha.cur=1;
  racha.best=Math.max(racha.best,racha.cur);racha.last=hoy.day;racha.log[hoy.day]=1;trimLog(racha.log)}
const GNAME={puz:'desafíos',learn:'repaso',game:'partida'};
function hoyCheck(){
  hoyGet();let msg=null;
  for(const g of hoy.goals){const s=goalSt(g);
    if(g.k==='game'&&s.played>=g.n&&!s.ana&&!hoy.ann.g1){hoy.ann.g1=1;msg=g.n>1?'Partidas hechas. Ahora analiza una para tu objetivo de hoy.':'Partida hecha. Ahora analízala para cumplir tu objetivo de hoy.'}
    if(s.ok&&!hoy.ann[g.k]){hoy.ann[g.k]=1;const x=rpgMis(g.k);msg='Misión de hoy cumplida: '+GNAME[g.k]+' ✓'+(x&&rpgOn?` · +${x} XP`:'')}}
  if(!hoy.done&&hoy.goals.every(g=>goalSt(g).ok)){hoy.done=true;rachaDone();const x=rpgMis('all');msg=`¡Misiones de hoy cumplidas!${x&&rpgOn?` +${x} XP más.`:''} Racha: ${racha.cur} ${racha.cur===1?'día':'días'}.`}
  if(msg){saveHoy();toastQ(msg)}}
function goalText(g){
  const s=goalSt(g);
  if(g.k==='puz')return{t:`Haz ${g.n} desafíos${g.th!=='all'?' de '+thName(g.th):''}`,d:(g.weak?`Tu punto débil ahora mismo (${g.weak.toLowerCase()}).`:`Cerca de tu Elo de problemas (${pst.r}).`)+' Cuenta hacerlos con calma, no acertarlos todos.',s};
  if(g.k==='learn'){const R=rutaNext(),dl=deckDue().length;
    if(!dl&&repToday().length)return{t:`Entrena ${g.n} líneas de tu repertorio`,d:'Repasa tus aperturas para jugarlas sin pensar en tus partidas.',s};
    if(dl)return{t:dl>=g.n-s.v?`Repasa ${g.n} errores de tus partidas`:`Repasa tus errores y sigue la Ruta (${g.n})`,d:'Lo que más rápido sube el Elo: no repetir tus propios fallos.',s};
    return{t:R?`Ruta: ${g.n} ${R.t.tipo==='lecciones'?'lecciones':'ejercicios'} de «${R.t.t}»`:`Repasa ${g.n} ejercicios`,d:R?`Lo siguiente de la región ${R.lv}. Ejercicios, lecciones o prácticas: todo cuenta.`:'',s}}
  const lv=coach.elo!=null?`Contra ${PROF[nearestProf(coach.elo)].elo} Elo, tu nivel, sin prisa. `:'Elige un nivel que te cueste pero no te arrolle. ';
  return{t:g.n>1?`Juega ${g.n} partidas y analiza una`:'Juega una partida y analízala',d:lv+(s.played>=g.n?(s.ana?'':'Ya la has jugado: falta el análisis.'):'Revisar tus errores es lo que más enseña.'),s}}
function hoyTip(){
  const d=dnum(today()),past=k=>{const s=dstr(d-k);return racha.log[s]?1:racha.part[s]};
  const prev=[1,2,3].map(past).filter(x=>x!=null),i=[10,20,40].indexOf(hoyMin);
  if(i>0&&prev.length>=2&&prev.every(x=>x<.5))return{t:'Los últimos días no te ha dado tiempo a todo. Mejor poco y cada día que mucho de vez en cuando.',v:[10,20,40][i-1]};
  if(i<2&&[1,2,3,4,5,6,7].every(k=>racha.log[dstr(d-k)]))return{t:'Llevas una semana cumpliéndolo todo. Si te sobra tiempo, puedes subir un poco.',v:[10,20,40][i+1]};
  return null}
const pl2=(n,a,b)=>n+' '+(n===1?a:b);
function hoyCard(sheet){
  hoyGet();const R=rachaNow(),d=dnum(today()),DL='DLMXJVS';
  let wk='';for(let k=6;k>=0;k--){const s=dstr(d-k),wd=DL[new Date((d-k)*864e5).getUTCDay()];
    const c=racha.log[s]?'y':s===racha.frz?'r':k===0?'t':(racha.part[s]>0?'p':'n');
    wk+=`<span class="wd ${c}"><i>${c==='y'?'✓':c==='r'?'–':''}</i>${wd}</span>`}
  let x=`<article class="${sheet?'':'card '}hoyc"><div class="hoyh"><h2 id="hoyT">Misiones de hoy</h2><span class="rch${R.cur?' on':''}"><b>${R.cur}</b> ${R.cur===1?'día':'días'} de racha</span>${sheet?'<button class="xbtn" data-a="hoyclose" aria-label="Cerrar">✕</button>':''}</div><div class="week">${wk}</div>`;
  if(R.rest)x+=`<p class="sub">Ayer fue tu día libre. Cumple hoy y mantienes la racha.</p>`;
  x+=`<div class="topics">${hoy.goals.map(g=>{const G=goalText(g);return`<button class="topic${G.s.ok?' hecho':''}" data-a="hoy" data-k="${g.k}"><span class="tick">${G.s.ok?'✓':G.s.v+'/'+G.s.n}</span><span class="tt">${G.t}<small>${G.d}</small></span>${rpgOn&&rpg?`<span class="xpt">${G.s.ok?'✓ ':''}+${RPG_MIS}</span>`:''}</button>`}).join('')}</div>`;
  if(hoy.done)x+=`<p class="okm" style="margin-top:10px">¡Hecho por hoy! Mañana, más.</p>`;
  x+=rpgWeekRow();
  x+=`<p class="lab" style="margin-top:14px">Tiempo al día</p><div class="seg" id="segHoy">${[10,20,40].map(v=>`<button data-a="hoymin" data-v="${v}" class="${v===hoyMin?'on':''}">${v} min</button>`).join('')}</div>`;
  x+=`<p class="sub" style="margin-top:6px">${hoyMin===10?'Desafíos y repaso. Para una partida necesitas algo más de rato.':hoyMin===20?'Desafíos, repaso y una partida analizada.':'Más desafíos y repaso, y dos partidas.'} Un día libre a la semana no rompe la racha.${racha.best>1?' Mejor racha: '+pl2(racha.best,'día','días')+'.':''}</p>`;
  const tip=hoyTip();if(tip)x+=`<div class="tipbox"><p class="ln">${tip.t}</p><button class="btn" data-a="hoymin" data-v="${tip.v}">Cambiar a ${tip.v} min</button></div>`;
  return x+`</article>`}
let hoyOpen=false,hoyFocus=null;
function hoySheet(){const d=$('hoyDlg');if(!d)return;d.hidden=!hoyOpen;document.body.classList.toggle('noscroll',hoyOpen);if(hoyOpen){const h='<div class="grab" aria-hidden="true"></div>'+hoyCard(true);if(h!==hoySheet.last){$('hoyIn').innerHTML=h;hoySheet.last=h}}else hoySheet.last=null}
function hoyShow(v){if(v===hoyOpen)return;hoyOpen=v;if(v)hoyFocus=document.activeElement;render();
  if(v){const x=document.querySelector('#hoyIn .xbtn');if(x)x.focus()}else if(hoyFocus&&hoyFocus.focus)hoyFocus.focus()}
function hoyPill(){
  const e=$('hoyPill');if(!e)return;hoyGet();const st=hoy.goals.map(goalSt),ok=st.filter(x=>x.ok).length,f=hoyFrac(),R=rachaNow(),C=2*Math.PI*15;
  e.innerHTML=`<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="rb"/>${f>0?'':'<!--'}<circle cx="18" cy="18" r="15" class="rf${hoy.done?' ok':''}" stroke-dasharray="${(C*f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 18 18)"/>${f>0?'':'-->'}</svg><b class="pn">${hoy.done?'✓':ok+'/'+st.length}</b> <span>${R.cur?'racha '+R.cur:'misiones'}</span><span class="vh">: misiones de hoy, ${ok} de ${st.length} cumplidas${R.cur?'. Racha de '+pl2(R.cur,'día','días'):''}</span>`;e.removeAttribute('aria-label')}
function hoyLine(){
  if(!act||act.type!=='ej')return'';const k=act.kind==='reto'?'puz':['repaso','tema','examen'].includes(act.kind)?'learn':null;if(!k||!hoy)return'';
  const g=hoy.goals.find(g=>g.k===k);if(!g)return'';if(k==='puz'&&act.puz&&!matchTh(act.puz,g.th))return'';const s=goalSt(g);
  return `<p class="sub hoyl">${s.ok?'Misión de hoy cumplida ✓':`Misión de hoy: ${s.v} de ${s.n}`}</p>`}
function hoyGo(k){
  window.scrollTo({top:0,behavior:'smooth'});const g=hoy.goals.find(g=>g.k===k);if(!g)return;
  if(k==='puz'){retoTh=g.th;store.set('retoTh',retoTh);startReto();return}
  if(k==='learn'){if(deckDue().length){startDeck();return}if(repToday().length){startRepTrain(repToday());return}const R=rutaNext();if(R)startTopic(R.lv,R.t.id);else startReto();return}
  if(tab==='play'&&!act&&game&&!over&&moves.length>(game.base||0)){toast('Ya estás jugando: termina esta partida y luego analízala.');return}
  const pend=hoyGames().find(x=>!x.an||!x.an.done);if(pend&&!hoyGames().some(x=>x.an&&x.an.done)){openReview(pend);return}
  if(store.get('cur',null)&&resumeCur())return;
  if(duo){duo=false;store.set('duo',false)}
  if(coach.elo!=null){prof=nearestProf(coach.elo);saveCfg()}newGame()}

