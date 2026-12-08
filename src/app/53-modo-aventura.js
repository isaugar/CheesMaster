// ---------- modo aventura: experiencia, niveles, títulos, misiones, regiones con jefe y equipo ----------
// El nivel mide la constancia y el trabajo; la fuerza de verdad la sigue midiendo el Elo.
const RPG_MAX=50,RPG_CAP=400,RPG_MIS=30,RPG_MALL=60,RPG_WK=300,RPG_JEFE=300;
const lvXP=L=>L<=1?0:Math.round(80*Math.pow(L-1,1.75));
const fmtN=n=>Math.round(n).toLocaleString('es-ES');
const RPG_T=[[1,'Aprendiz'],[5,'Aspirante'],[10,'Escudero','Escudera'],[15,'Jinete'],[20,'Paladín','Paladina'],[25,'Alfil del reino'],[30,'Guardián de la torre','Guardiana de la torre'],[35,'Estratega'],[40,'Campeón','Campeona'],[45,'Sabio del tablero','Sabia del tablero'],[50,'Leyenda']];
const RPG_PC=L=>L>=45?'k':L>=35?'q':L>=30?'r':L>=25?'b':L>=10?'n':'p';
const RPG_TIER=L=>L>=45?['#5b3fa3','#f3d77a']:L>=30?['#b8901c','#fff6d5']:L>=15?['#7d8794','#f4f6f8']:['#9c6236','#f6dcc2'];
const REG=[
  {n:1,nm:'Pradera de los Peones',c:'Pradera',a:'la',jefe:'lucia',tit:['Héroe de la Pradera','Heroína de la Pradera'],rw:['frm','prad']},
  {n:2,nm:'Bosque de las Tácticas',c:'Bosque',a:'el',jefe:'nora',tit:['Cazador del Bosque','Cazadora del Bosque'],rw:['tab','otono']},
  {n:3,nm:'Desfiladero del Cálculo',c:'Desfiladero',a:'el',jefe:'sofia',tit:['Señor del Desfiladero','Señora del Desfiladero'],rw:['frm','cobre']},
  {n:4,nm:'Fortaleza de la Estrategia',c:'Fortaleza',a:'la',jefe:'elena',tit:['Conquistador de la Fortaleza','Conquistadora de la Fortaleza'],rw:['tab','hielo']},
  {n:5,nm:'Cumbre de los Maestros',c:'Cumbre',a:'la',jefe:'victor',tit:['Rey de la Cumbre','Reina de la Cumbre'],rw:['pcs','mith']}];
const regDe=J=>(J.a==='el'?'del ':'de la ')+J.c;
const RIV_F={pepa:1,lucia:1,nora:1,sofia:1,elena:1};
const RWK={tab:'Tablero',pcs:'Piezas',frm:'Marco',tit:'Título'};
const RWD={
  tab:[{id:'clas',n:'Clásico',lv:1,c:['#efd9b4','#a8774f']},{id:'bosq',n:'Bosque',lv:3,c:['#eeeed2','#769656']},{id:'mar',n:'Mar',lv:6,c:['#dee3e6','#8ca2ad']},
    {id:'arena',n:'Arena',lv:9,c:['#f3e4c7','#c39b6b']},{id:'marm',n:'Mármol',lv:12,c:['#ebebe8','#a3a29c']},{id:'coral',n:'Coral',lv:16,c:['#f6e2d8','#c47e6c']},
    {id:'lav',n:'Lavanda',lv:20,c:['#ebe5f3','#9a87bb']},{id:'noche',n:'Noche',lv:25,c:['#cfd6e0','#74849b']},{id:'jade',n:'Jade',lv:30,c:['#e2efe6','#5f9b7c']},
    {id:'real',n:'Real',lv:40,c:['#f1e7cf','#8a6b9f']},{id:'otono',n:'Otoño',reg:2,c:['#f4e1c6','#b9733f']},{id:'hielo',n:'Hielo',reg:4,c:['#edf5f8','#7ea6bd']}],
  pcs:[{id:'clas',n:'Clásicas',lv:1,w:['#fbf6ea','#2a1a10','#2a1a10'],b:['#2b2019','#0d0805','#efe3cc']},{id:'mad',n:'Madera',lv:7,w:['#f1d9ad','#3a2414','#3a2414'],b:['#6e4528','#1c1009','#f3dcb2']},
    {id:'tinta',n:'Tinta',lv:14,w:['#f4f7fb','#1d2b3d','#1d2b3d'],b:['#22395a','#0b1420','#e3ecf7']},{id:'rubi',n:'Rubí',lv:22,w:['#fbf3ea','#3b1d1d','#3b1d1d'],b:['#7b1f2c','#2a070c','#f8dede']},
    {id:'oro',n:'Oro y ébano',lv:35,w:['#f5df97','#4a3410','#4a3410'],b:['#1d1916','#000','#e7c35f']},{id:'mith',n:'Plata y noche',reg:5,w:['#eef2f6','#2a3442','#2a3442'],b:['#36404e','#0e141b','#dfe7ef']}],
  frm:[{id:'mad',n:'Madera',lv:1,g:'linear-gradient(145deg,#6a452b,#3b2415)'},{id:'nogal',n:'Nogal',lv:4,g:'linear-gradient(145deg,#4b2f1d,#1f120a)'},
    {id:'piedra',n:'Piedra',lv:11,g:'linear-gradient(145deg,#8f8b83,#4f4b45)'},{id:'hierro',n:'Hierro',lv:18,g:'linear-gradient(145deg,#5d6672,#262b32)'},
    {id:'plata',n:'Plata',lv:28,g:'linear-gradient(145deg,#e1e5ea,#8d949d)'},{id:'oro',n:'Oro',lv:45,g:'linear-gradient(145deg,#f0cd68,#8b6416)'},
    {id:'leyenda',n:'Leyenda',lv:50,g:'linear-gradient(145deg,#4a3384,#150c30)'},{id:'prad',n:'Pradera',reg:1,g:'linear-gradient(145deg,#77a356,#365424)'},
    {id:'cobre',n:'Cobre',reg:3,g:'linear-gradient(145deg,#c27a4a,#5e2f16)'},{id:'torre',n:'Torre',maz:1,g:'linear-gradient(145deg,#6b5a8e,#2a2140)'}]};
let rpg=store.get('rpg',null),rpgOn=store.get('rpgOn',true)!==false,rpgQuiet=/[?&]test\b/.test(location.search),jefePend=null;
const rpgNew=()=>({xp:0,snap:null,dd:'',dx:0,log:[],ev:{},eq:{tab:'clas',pcs:'clas',frm:'mad',tit:''},g:'m',name:'',jefes:{},q:[],md:{},wk:null,ana:[],tip:0,ini:0,gl:null});
if(rpg&&typeof rpg==='object'&&typeof rpg.xp==='number'&&isFinite(rpg.xp)){const B=rpgNew();rpg=Object.assign(B,rpg);
  for(const k of['ev','eq','jefes','md'])if(!rpg[k]||typeof rpg[k]!=='object'||Array.isArray(rpg[k]))rpg[k]=rpgNew()[k];
  for(const k of['log','q','ana'])if(!Array.isArray(rpg[k]))rpg[k]=[];rpg.eq=Object.assign(rpgNew().eq,rpg.eq)}
else rpg=null;
const rpgSave=()=>{if(rpg)store.set('rpg',rpg)};
function rpgLv(x){if(x==null)x=rpg?rpg.xp:0;let L=1;while(L<RPG_MAX&&x>=lvXP(L+1))L++;const a=lvXP(L),b=L<RPG_MAX?lvXP(L+1):a;
  return{lv:L,in:x-a,need:b-a,f:L>=RPG_MAX?1:(x-a)/(b-a)}}
const rpgGi=()=>rpg&&rpg.g==='f'?1:0;
function rpgTitleOf(L){let t=RPG_T[0];for(const x of RPG_T)if(L>=x[0])t=x;return t[1+rpgGi()]||t[1]}
function rpgTits(){return[{id:'',n:'Según tu nivel',lv:1,auto:1}].concat(RPG_T.map(t=>({id:'t'+t[0],n:t[1+rpgGi()]||t[1],lv:t[0]})),REG.map(r=>({id:'r'+r.n,n:r.tit[rpgGi()],reg:r.n})),[{id:'maz',n:rpgGi()?'Señora de la Torre':'Señor de la Torre',maz:1}])}
const rpgHas=it=>!!rpg&&(it.maz?mazRec.wins>0:it.reg?!!rpg.jefes[it.reg]:rpgLv().lv>=(it.lv||1));
function rwList(k){return k==='tit'?rpgTits():RWD[k]}
function rwFind(k,id){const L=rwList(k),it=L.find(x=>x.id===id);return it&&rpgHas(it)?it:L[0]}
function rpgTitle(){return rpg&&rpg.eq.tit?rwFind('tit',rpg.eq.tit).n.replace('Según tu nivel',rpgTitleOf(rpgLv().lv)):rpgTitleOf(rpgLv().lv)}
// lo que llevas puesto: colores del tablero, de las piezas y el marco
function rpgApply(){
  let css='';if(rpg){const T=rwFind('tab',rpg.eq.tab),P=rwFind('pcs',rpg.eq.pcs),F=rwFind('frm',rpg.eq.frm);
    if(T.id!=='clas')css+=`:root{--lt:${T.c[0]};--dk:${T.c[1]}}`;
    if(P.id!=='clas')css+=`.pc.w{--pf:${P.w[0]};--ps:${P.w[1]};--pd:${P.w[2]}}.pc.b{--pf:${P.b[0]};--ps:${P.b[1]};--pd:${P.b[2]}}`;
    if(F.id!=='mad')css+=`.frame,.rpgfr{background:${F.g}}`}
  let s=$('rpgSt');if(!s){s=document.createElement('style');s.id='rpgSt';document.head.appendChild(s)}if(s.textContent!==css)s.textContent=css}
// ganar experiencia. «grind»: lo que se puede repetir sin fin (desafíos, partidas, ejercicios, series);
// a partir de RPG_CAP en un día rinde la mitad, y desde el doble, la cuarta parte. Misiones, exámenes, logros y jefes, siempre enteros.
function rpgGain(n,t,grind,k){
  if(!rpg||!(n>0))return 0;const d=today();if(rpg.dd!==d){rpg.dd=d;rpg.dx=0}
  if(grind){const m=rpg.dx<RPG_CAP?1:rpg.dx<2*RPG_CAP?.5:.25;n=Math.max(1,Math.round(n*m));rpg.dx+=n}
  n=Math.round(n);const L0=rpgLv().lv;rpg.xp+=n;ligGain(n);const L1=rpgLv().lv;
  const h=rpg.log[0];if(h&&h.t===t&&h.d===d){h.n+=n;h.k=(h.k||1)+(k||1)}else{rpg.log.unshift({d,t,n,k:k||1});rpg.log=rpg.log.slice(0,24)}
  if(L1>L0){const q=rpg.q.find(x=>x.k==='lv');if(q)q.to=L1;else rpg.q.push({k:'lv',from:L0,to:L1})}
  if(!rpg.tip&&rpgOn&&!rpgQuiet){rpg.tip=1;setTimeout(()=>toastQ('Has ganado experiencia: toca tu nivel, arriba, para ver tu personaje.'),2800)}
  rpgSave();const cn=typeof casEarn==='function'?casEarn(n):0;rpgFx(n,cn);return n}
const rpgEv=(k,d)=>{if(rpg){rpg.ev[k]=(rpg.ev[k]||0)+(d||1);rpgSave()}};
// «+12 XP» que sube desde tu nivel (o desde la esquina si la cabecera no se ve)
function rpgFx(n,cn){if(!rpgOn)return;rpgFx.n=(rpgFx.n||0)+n;rpgFx.c=(rpgFx.c||0)+(cn||0);clearTimeout(rpgFx.t);
  rpgFx.t=setTimeout(()=>{const e=$('lvPill'),v=rpgFx.n,vc=rpgFx.c;rpgFx.n=0;rpgFx.c=0;if(!e||e.hidden||!e.offsetParent)return;const r=e.getBoundingClientRect(),off=r.bottom<8;
    const s=document.createElement('span');s.className='xpfx';s.setAttribute('aria-hidden','true');s.innerHTML='+'+v+' XP'+(vc?' · +'+vc+' <span class="coin"></span>':'');
    s.style.left=(off?window.innerWidth-52:r.left+r.width/2)+'px';s.style.top=(off?10:r.bottom+2)+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),1800);
    e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')},90)}
// contadores que ya guardaba la app: se compara con la última foto y se da experiencia por lo nuevo
const RPG_W={top:[30,'Tema de la Ruta'],ex:[75,'Examen de región'],fin:[20,'Estrella de finales'],log:[40,'Logro'],ser:[10,'Serie de entrenamiento',1],
  ses:[50,'Sesión de 10 minutos'],riv:[60,'Rival de la liga vencido'],hist:[20,'Partida histórica'],estr:[20,'Estructura de peones']};
const finStarN=()=>FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0);
function rpgCnt(){let ex=0;for(const k in prog.ex){const e=prog.ex[k]||{};ex+=(e.p?1:0)+(e.g?1:0)}
  return{top:Object.keys(prog.t).length,ex,fin:finStarN(),log:logP?Object.keys(logP).length:0,
    ser:(cmbRec.n||0)+(valRec.n||0)+(rushRec.n||0)+VB_M.reduce((a,[k])=>a+((vbRec[k]&&vbRec[k].n)||0),0)+(amzRec.n||0),
    ses:sesRec.n||0,riv:rivBeatN(),hist:Object.keys(histB).length,estr:Object.keys(estrB).length}}
// la primera vez: experiencia por todo lo que ya habías hecho, para no empezar de cero
function rpgInit(){
  rpg=rpgNew();const c=rpgCnt();let x=0;for(const k in RPG_W)x+=(c[k]||0)*RPG_W[k][0];
  x+=(pst.ok||0)*10+(coach.w||0)*40+(coach.d||0)*20+(coach.l||0)*8+Object.keys(doneLines).length*6+Object.keys(racha.log||{}).length*RPG_MALL+tourH.length*60;
  for(const k in varRec){const R=varRec[k]||{};x+=(R.w||0)*30+(R.d||0)*15+(R.l||0)*6}
  rpg.snap=c;rpg.xp=Math.round(x);rpg.ini=rpg.xp;rpg.dd=today();
  if(rpg.xp>0){rpg.q.push({k:'ini'});rpg.tip=1;rpg.log=[{d:today(),t:'Lo que ya habías hecho',n:rpg.xp,k:1}]}
  rpgSave()}
function rpgSync(){
  if(!rpg){rpgInit();rpgApply();return}
  const c=rpgCnt(),s=rpg.snap||{};let ch=!rpg.snap;
  for(const k in RPG_W){const d=(c[k]||0)-(s[k]||0);if(d)ch=true;
    if(d>0){const W=RPG_W[k];rpgGain(d*W[0],W[1],W[2],d);if(k==='fin'||k==='ser'||k==='ses')rpg.ev[k]=(rpg.ev[k]||0)+d}}
  if(ch){rpg.snap=c;rpgSave()}rpgWeek()}
// desafíos: más si el problema es difícil para tu Elo de problemas; los repetidos, casi nada
function rpgPuz(p,r0,rep){return rpgGain(rep?2:Math.max(4,Math.min(25,10+(p.r-r0)/25)),'Desafío resuelto',1)}
// partidas: ganar a alguien más fuerte da más; las muy cortas no dan nada (así no se puede abandonar para farmear)
function rpgGame(res,nm,G){
  if(!rpg||nm<10)return 0;const opp=+G.opp||1000,me=coach.elo!=null?coach.elo:opp;
  let x=res==='w'?40+Math.max(-30,Math.min(60,(opp-me)/10)):res==='d'?20+Math.max(-12,Math.min(30,(opp-me)/20)):8;
  if(G.var)x*=.8;else if(G.aids)x*=.5;if(G.from||G.odds)x*=.5;
  rpgEv('game');if(res==='w')rpgEv('win');
  return rpgGain(x,res==='w'?'Partida ganada':res==='d'?'Partida en tablas':'Partida jugada',1)}
function rpgAna(id){if(!rpg||rpg.ana.includes(id))return;rpg.ana=[id].concat(rpg.ana).slice(0,80);rpgEv('ana');rpgGain(10,'Partida analizada',1)}
function rpgMis(k){if(!rpg)return 0;const d=today();if(rpg.md.d!==d)rpg.md={d};if(rpg.md[k])return 0;rpg.md[k]=1;if(k==='all')rpgEv('hoy');
  return rpgGain(k==='all'?RPG_MALL:RPG_MIS,k==='all'?'Todas las misiones de hoy':'Misión de hoy')}
// misión de la semana: una cada semana (de lunes a domingo), por turnos
const WKM=[
  {id:'puz',n:30,t:'Resuelve 30 desafíos',d:'En Desafíos o con el problema del día: cuenta cada desafío que terminas.'},
  {id:'learn',n:25,t:'Completa 25 ejercicios o repasos',d:'De la Ruta, los finales, tus errores o tu repertorio.'},
  {id:'game',n:5,t:'Termina 5 partidas contra la máquina',d:'De al menos 10 jugadas: partida normal, rivales o torneo.'},
  {id:'ana',n:3,t:'Analiza 3 de tus partidas',d:'Abre el análisis de una partida al terminarla o desde el Entrenador.'},
  {id:'ser',n:6,t:'Juega 6 series de entrenamiento',d:'Visión del tablero, ¿Cuál es mejor?, Adivina la valoración o Contrarreloj.'},
  {id:'hoy',n:4,t:'Cumple tus misiones de hoy 4 días',d:'Cuatro días distintos de esta semana.'},
  {id:'win',n:3,t:'Gana 3 partidas',d:'Contra la máquina o tus rivales, de al menos 10 jugadas.'},
  {id:'fin',n:4,t:'Gana 4 estrellas nuevas en finales',d:'En la escuela de finales de la Ruta.'}];
const wkNum=()=>Math.floor((dnum(today())+3)/7);
const wkOk=M=>M.id!=='fin'||FIN.length*3-finStarN()>=M.n;
function rpgWeek(){
  if(!rpg)return null;const n=wkNum();
  if(!rpg.wk||rpg.wk.n!==n){const i=n%WKM.length;let M=WKM[i];for(let j=1;j<WKM.length&&!wkOk(M);j++)M=WKM[(i+j)%WKM.length];
    rpg.wk={n,id:M.id,base:Object.assign({},rpg.ev),done:''};rpgSave()}
  const M=WKM.find(m=>m.id===rpg.wk.id)||WKM[0],v=Math.max(0,Math.min(M.n,(rpg.ev[M.id]||0)-(rpg.wk.base[M.id]||0)));
  if(v>=M.n&&!rpg.wk.done){rpg.wk.done=today();rpgSave();const x=rpgGain(RPG_WK,'Misión de la semana');if(rpgOn)toastQ(`¡Misión de la semana cumplida! +${x} XP`)}
  return{M,v,done:!!rpg.wk.done,left:7-((dnum(today())+3)%7)}}
function rpgWeekRow(){
  const W=rpgOn&&rpgWeek();if(!W)return'';const{M,v,done,left}=W;
  return `<div class="wkm${done?' done':''}"><div class="wkh"><b>Misión de la semana</b><span>${done?'¡Cumplida!':left===1?'Último día':`Quedan ${left} días`}</span></div>
    <p class="wkt">${M.t}</p><p class="sub">${M.d}</p><div class="xpb sm" role="progressbar" aria-label="Misión de la semana" aria-valuemin="0" aria-valuemax="${M.n}" aria-valuenow="${v}"><i style="width:${(100*v/M.n).toFixed(1)}%"></i></div>
    <p class="wkf"><span>${v} de ${M.n}</span><span class="xpt">${done?'✓ ':''}+${RPG_WK} XP</span></p></div>`}
// jefes de región: un rival de la liga, más fuerte que el examen. Hay que ganarle sin deshacer ni pistas.
function jefeGo(n){
  const J=REG[n-1],lv=LEVELS.find(l=>l.n===n);if(!J||!lv)return;
  if(!levelStats(lv).examOk){toast('Primero aprueba el examen de la región.');return}
  rpgShow(false);if(duo){duo=false;store.set('duo',false)}jefePend=n;newGame();window.scrollTo({top:0,behavior:'smooth'})}
function rpgJefe(n,res,clean){
  const J=REG[n-1];if(!J||!rpg)return;const won=res==='w'&&clean,first=won&&!rpg.jefes[n];
  game.jefeEnd={n,res,won,first};
  if(first){rpg.jefes[n]=today();rpgGain(RPG_JEFE,'Jefe vencido: '+J.c);rpg.q.push({k:'jefe',n});rpgSave();if(typeof casTreasure==='function')casTreasure(n)}}
// novedades que trae subir del nivel «a» al «b»
function rpgUnl(a,b){const out=[];for(const k of['tab','pcs','frm'])for(const it of RWD[k])if(!it.reg&&!it.maz&&it.lv>a&&it.lv<=b)out.push([k,it]);
  for(const it of rpgTits())if(!it.reg&&!it.maz&&!it.auto&&it.lv>a&&it.lv<=b)out.push(['tit',it]);return out}
// muestras de color del equipo
function pcSw(p,it,c){const v=it[c]||RWD.pcs[0][c];return `<svg class="pc ${c}" viewBox="3.5 2 38 38" style="--pf:${v[0]};--ps:${v[1]};--pd:${v[2]}" aria-hidden="true"><use href="#pc-${p}"/></svg>`}
function rwSw(k,it){
  if(k==='tab')return `<i class="sw swt" style="--a:${it.c[0]};--b:${it.c[1]}" aria-hidden="true"></i>`;
  if(k==='pcs')return `<i class="sw swp" aria-hidden="true">${pcSw('n',it,'w')}${pcSw('n',it,'b')}</i>`;
  if(k==='frm')return `<i class="sw swf" style="background:${it.g}" aria-hidden="true"><b></b></i>`;
  return `<i class="sw swl" aria-hidden="true">${it.auto?'Aa':'❦'}</i>`}
const rwChip=([k,it])=>`<span class="rwc">${rwSw(k,it)}<span><small>${RWK[k]}</small>${it.n}</span></span>`;
// escudo con la pieza de tu rango y el número de nivel
function rpgEmb(L,s){const T=RPG_TIER(L);
  return `<svg class="emb" width="${s}" height="${Math.round(s*1.125)}" viewBox="0 0 64 72" aria-hidden="true"><path d="M32 2 60 11.5V36c0 17.5-12.4 28.6-28 34C16.4 64.6 4 53.5 4 36V11.5Z" fill="${T[0]}"/><path d="M32 2 60 11.5V36c0 17.5-12.4 28.6-28 34Z" fill="#000" opacity=".12"/>
    <path d="M32 7.5 55 15.4V36c0 14.4-10.2 23.7-23 28.4C19.2 59.7 9 50.4 9 36V15.4Z" fill="none" stroke="${T[1]}" stroke-opacity=".6" stroke-width="1.5"/>
    <svg x="14" y="10" width="36" height="36" viewBox="3.5 2 38 38" style="--pf:${T[1]};--ps:rgba(20,12,6,.7);--pd:rgba(20,12,6,.7)"><use href="#pc-${RPG_PC(L)}"/></svg>
    <path d="M12 47.5h40l-3.5 8.5h-33Z" fill="rgba(15,10,5,.45)"/><text x="32" y="54.4" text-anchor="middle" class="embn">${L}</text></svg>`}
