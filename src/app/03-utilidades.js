// ---------- utilidades ----------
const sqn=i=>'abcdefgh'[i&7]+(8-(i>>3));
const sqi=s=>'abcdefgh'.indexOf(s[0])+(8-+s[1])*8;
const uci=m=>sqn(m.f)+sqn(m.t)+(m.pr?m.pr.toLowerCase():'');
const key=()=>B.map(p=>p||'.').join('')+T+CS+EP+(VR===3?'c'+CK.join(''):'');
function san(m,L,SPm){const SPX=SPm||SP;
  let s;
  if(m.fl===3)s='O-O';else if(m.fl===4)s='O-O-O';
  else{const t=m.p.toLowerCase();s='';
    if(t!=='p'){s=SPX[t];const amb=L.filter(x=>x.p===m.p&&x.t===m.t&&x.f!==m.f);
      if(amb.length){const a=amb.some(x=>(x.f&7)===(m.f&7)),b=amb.some(x=>(x.f>>3)===(m.f>>3));
        s+=!a?'abcdefgh'[m.f&7]:!b?String(8-(m.f>>3)):sqn(m.f)}}
    if(m.c){if(t==='p')s+='abcdefgh'[m.f&7];s+='x'}
    s+=sqn(m.t);if(m.pr)s+='='+SPX[m.pr.toLowerCase()]}
  make(m);if(inCheck(T))s+=legal().length?'+':'#';unmake(m);
  return s}
function fmtEval(adv){
  if(Math.abs(adv)>MATE-1000){const n=Math.ceil((MATE-Math.abs(adv))/2);return adv>0?'Mate en '+n:'Mate en contra en '+n}
  const v=(adv/100).toFixed(1).replace('.',',');return (adv>0?'+':'')+v}
function loadStart(f){
  if(f){const p=f.trim().split(/\s+/);B=[];for(const ch of p[0].replace(/\//g,'')){if(/\d/.test(ch))for(let i=0;i<+ch;i++)B.push('');else B.push(ch)}
    T=p[1]||'w';parseCS(p[2]||'-');EP=p[3]&&p[3]!=='-'?sqi(p[3]):-1;HM=+(p[4]||0)}
  else{B=('rnbqkbnr'+'pppppppp').split('').concat(Array(32).fill(''),('PPPPPPPP'+'RNBQKBNR').split(''));T='w';CS=15;EP=-1;HM=0;VR=0;CRS=[63,56,7,0]}
  CK=[0,0];
  ST=[];moves=[];keys=[key()];sel=-1;hint=null;over=null;promo=null;evalW=0}
function uciMove(u){const f=sqi(u.slice(0,2)),t=sqi(u.slice(2,4));return legal().find(m=>m.f===f&&m.t===t&&(!m.pr||m.pr.toLowerCase()===(u[4]||'q')))}
function findMove(r){return legal().find(m=>m.f===r.f&&m.t===r.t&&(m.pr||'')===r.pr)}
function setHash(h){try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch(e){}}
const mateOf=e=>!e?0:e.mate||+((e.th||[]).find(t=>/^mate\d$/.test(t))||'mate0').slice(4);
const lineIdx=t=>LES.findIndex(l=>l.t===t);
const topicOf=(n,id)=>LEVELS.find(l=>l.n===n).temas.find(t=>t.id===id);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};

function checkEnd(){
  const L=legal();over=null;
  const vw=varWin(),vt=VR===2?'Rey en la colina':VR===3?'Tercer jaque':VR===4?'Rey explotado':VR===5?'Sin piezas ni jugadas':VR===6?'Horda aniquilada':'Fin';
  if(vw)over=isDuo()?`¡${vt}! Ganan las ${colN(vw)}.`:vw===pc?`¡${vt}! Has ganado.`:`${vt}. Gana la máquina.`;
  else if(!L.length)over=inCheck(T)?(isDuo()?`¡Jaque mate! Ganan las ${colN(T==='w'?'b':'w')}.`:T===pc?'Jaque mate. Gana la máquina.':'¡Jaque mate! Has ganado.'):'Tablas por rey ahogado.';
  else if(HM>=100)over='Tablas por la regla de los 50 movimientos.';
  else if(keys.filter(k=>k===keys[keys.length-1]).length>=3)over='Tablas por triple repetición.';
  else if(VR<2){const rest=B.filter(p=>p&&p.toLowerCase()!=='k');if(!rest.length||(rest.length===1&&/[nbNB]/.test(rest[0])))over='Tablas por material insuficiente.'}
  if(!act){
    if(over&&over.indexOf('Has ganado')>=0){evalW=pc==='w'?MATE:-MATE;if(gameExam){const e=prog.ex[gameExam]||{};e.g=1;prog.ex[gameExam]=e;saveProg();over+=' Has aprobado la partida del examen de la región '+gameExam+'.'}}
    if(over&&over.indexOf('Gana la máquina')>=0)evalW=pc==='w'?-MATE:MATE;
    if(over&&over.indexOf('Tablas')===0)evalW=0;
    if(over){recordGame();if(game&&game.quesometro&&!game.qdone)qFinish();if(game&&game.ant)antFinish()}}}
function applyMove(m){const L=legal();m.san=san(m,L);const sp=srMove(m);if(VR===4&&m.c){const r=m.t>>3,c=m.t&7,X=[m.t];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const q=(r+a)*8+c+b;if(r+a>=0&&r+a<8&&c+b>=0&&c+b<8&&B[q]&&!/p/i.test(B[q]))X.push(q)}boom={sq:X,t:Date.now()};setTimeout(()=>{if(boom&&Date.now()-boom.t>=650){boom=null;render()}},700)}make(m);moves.push(m);keys.push(key());sel=-1;hint=null;promo=null;repTrack(m);checkEnd();if(!act)evalBg();srSay(`${cOf(m.p)==='w'?'Blancas':'Negras'}: ${sp}.${over?' '+over:inCheck(T)?' Jaque.':''}`);if(game&&game.riv&&!act)rivHook(m);if(clk&&!act)clkMove(cOf(m.p));sfx(over?'end':inCheck(T)?'check':m.c?'capture':'move')}
