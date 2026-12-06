{
const $=id=>document.getElementById(id);
const SP={n:'C',b:'A',r:'T',q:'D',k:'R'};
const NAME={k:'rey',q:'dama',r:'torre',b:'alfil',n:'caballo',p:'peón'};
// Por debajo de 1320: jugador «humano» (rootHuman). blunder = probabilidad de jugar sin pensar.
// Calibrado con tools/calibrar_niveles.js (partidas entre niveles y contra Stockfish 1320).
const PROF=[{elo:400,lab:'Principiante absoluto',h:1,blunder:.30,d:0,noise:100,seeMate:.5,ms:300},{elo:600,lab:'Principiante',h:1,blunder:.14,d:1,noise:140,ms:300},
 {elo:800,lab:'Novato',h:1,blunder:.10,d:2,noise:120,ms:400},{elo:1000,lab:'Aficionado',h:1,blunder:.07,d:2,noise:80,ms:500},{elo:1150,lab:'Aficionado avanzado',h:1,blunder:.07,d:3,noise:78,ms:700},
 {elo:1320,lab:'Jugador de club',sf:1},{elo:1500,lab:'Jugador de club fuerte',sf:1},{elo:1700,lab:'Experto de club',sf:1},{elo:1900,lab:'Experto',sf:1},{elo:2100,lab:'Candidato a maestro',sf:1},
 {elo:2300,lab:'Maestro FIDE',sf:1},{elo:2500,lab:'Gran maestro',sf:1},{elo:2800,lab:'Campeón del mundo',sf:1},{elo:3190,lab:'Stockfish sin límite',sf:1}];
const FALLBACK={d:40,ms:1800,noise:0};
@@LES@@
const RUTA=/*RUTA*/@@RUTA@@/*FINRUTA*/;
const PUZ=/*PUZ*/@@PUZ@@/*FINPUZ*/.map((a,i)=>({id:i,fen:a[0],om:a[1],sol:a[2].split(' '),r:a[3],th:a[4].split(' '),ok1:a[5]?a[5].split(' '):null}));
const MORE=[];
const LEVELS=RUTA.concat(MORE);
const THN={mate1:'Mate en 1',mate2:'Mate en 2',mate3:'Mate en 3',mate4:'Mate en 4',mate5:'Mate en 5',horquilla:'Horquilla',clavada:'Clavada',enfilada:'Enfilada',descubierta:'Descubierta',sacrificio:'Sacrificio',colgada:'Pieza colgada',material:'Ganar material',final:'Final',coronacion:'Coronación'};
const FILT=[['all','Todos'],['mate','Mates'],['horquilla','Horquillas'],['clavada','Clavadas'],['enfilada','Enfiladas'],['descubierta','Descubiertas'],['sacrificio','Sacrificios'],['colgada','Piezas colgadas'],['material','Ganar material'],['final','Finales']];

// ---------- guardado ----------
const store={get(k,d){try{const v=localStorage.getItem('cm-'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('cm-'+k,JSON.stringify(v))}catch(e){if(!store.full){store.full=1;setTimeout(()=>{try{toast('No queda espacio en este navegador para guardar tu progreso. Haz una copia de seguridad y borra partidas antiguas.')}catch(e2){}},0)}}}};
let prog=store.get('prog',{});if(!prog.t)prog.t={};if(!prog.ex)prog.ex={};
let pst=store.get('puz',{});pst=Object.assign({r:1000,n:0,ok:0,st:0,best:0,seen:{},day:'',hist:[]},pst);
let doneLines=store.get('lines',{});
try{const old=JSON.parse(localStorage.getItem('ajedrez-hechas')||'{}');for(const i in old)if(LES[i])doneLines[LES[i].t]=1}catch(e){}
let retoTh=store.get('retoTh','all');
let coach=Object.assign({elo:null,n:0,w:0,d:0,l:0,auto:false,deck:[]},store.get('coach',{}));
let games=store.get('games',[]);if(!Array.isArray(games))games=[];
const saveCoach=()=>store.set('coach',coach),saveGames=()=>store.set('games',games);
let game=null,live=store.get('qmode',false),liveMsg=null,livePre=null,qrec=store.get('qrec',{acc:0,pts:0});
const saveProg=()=>store.set('prog',prog),savePst=()=>store.set('puz',pst),saveLines=()=>store.set('lines',doneLines);

let prof=6,sf=null,sfState='loading',sfCur=null,sfQueue=null,sfLimit=-1,sfWait=null,lt=0,cfgPc='w';
const OLD=[600,900,1100,1320,1500,1700,1900,2100,2300,2500,2800,3190];
const near=e=>PROF.reduce((b,x,i)=>Math.abs(x.elo-e)<Math.abs(PROF[b].elo-e)?i:b,0);
try{const e=store.get('profElo',null);if(e!=null)prof=near(+e);else{const p=localStorage.getItem('ajedrez-perfil');if(p!==null&&OLD[+p])prof=near(OLD[+p])}}catch(e){prof=6}
let pc='w',moves=[],keys=[],sel=-1,hint=null,busy=false,over=null,evalW=0,promo=null,reqId=0,pending=null,worker=null;
try{const s=JSON.parse(localStorage.getItem('ajedrez-cfg')||'{}');if(s.pc==='w'||s.pc==='b'||s.pc==='r'){cfgPc=s.pc;pc=s.pc==='b'?'b':'w'}}catch(e){}
function saveCfg(){store.set('profElo',PROF[prof].elo);try{localStorage.setItem('ajedrez-cfg',JSON.stringify({pc:cfgPc}))}catch(e){}}
let tab='play',act=null,gameExam=0,examProf=0;

// ---------- motores ----------
const WK='onmessage=function(e){var o=e.data;B=o.B.slice();T=o.T;CS=o.CS;EP=o.EP;HM=o.HM;ST=[];VR=o.VR||0;CRS=(o.CRS||[63,56,7,0]).slice();CK=(o.CK||[0,0]).slice();postMessage({id:o.id,r:o.h?rootHuman(o):root(o.d,o.ms,o.noise)})};';
// una sola URL para el código del motor: los workers se recrean a menudo (cada cancelación) y así no se acumulan
let engURL=null;const engUrl=()=>engURL||(engURL=URL.createObjectURL(new Blob([$('eng').textContent+'\n'+WK],{type:'text/javascript'})));
function mkWorker(){
  try{const w=new Worker(engUrl());
    w.onmessage=e=>{if(pending&&e.data.id===pending.id){const p=pending;pending=null;p.cb(e.data.r)}};
    w.onerror=ev=>{if(ev.preventDefault)ev.preventDefault();worker=null;if(pending)runLocal()};
    return w}catch(e){return null}}
let evW=null,evId=0,evT=null,evSkip=false,evSide='w';
function evMk(){try{const w=new Worker(engUrl());
  w.onmessage=e=>{if(!e.data||e.data.id!==evId)return;const r=e.data.r;if(!r||over||act)return;evalW=evSide==='w'?r.s:-r.s;render()};
  w.onerror=ev=>{if(ev.preventDefault)ev.preventDefault();evW=null};return w}catch(e){return null}}
function evalBg(){clearTimeout(evT);if(evSkip){evSkip=false;return}
  evT=setTimeout(()=>{if(act||!game||over||!legal().length)return;if(!evW)evW=evMk();if(!evW)return;evId++;evSide=T;
    evW.postMessage({id:evId,B:B.slice(),T,CS,EP,HM,VR,CRS:CRS.slice(),CK:CK.slice(),d:6,ms:400,noise:0})},150)}
let bFoc=-1,boom=null;
function srMove(m){if(m.fl===3)return 'enroque corto';if(m.fl===4)return 'enroque largo';let t=`${NAME[m.p.toLowerCase()]} ${m.c?'captura en':'a'} ${sqn(m.t)}`;if(m.pr)t+=`, corona ${NAME[m.pr.toLowerCase()]==='dama'?'en dama':'en '+NAME[m.pr.toLowerCase()]}`;return t}
function srSay(t){const e=$('sr');if(!e)return;clearTimeout(srSay.t);e.textContent='';srSay.t=setTimeout(()=>{e.textContent=t},60)}
function runLocal(){const p=pending;if(!p)return;setTimeout(()=>{if(pending!==p)return;const R=()=>p.msg.h?rootHuman(p.msg):root(p.msg.d,p.msg.ms,p.msg.noise);const r=p.st?withSaved(()=>{B=p.st.B.slice();T=p.st.T;CS=p.st.CS;EP=p.st.EP;HM=p.st.HM;ST=[];VR=p.st.VR||0;CRS=(p.st.CRS||[63,56,7,0]).slice();CK=(p.st.CK||[0,0]).slice();return R()}):R();if(pending!==p)return;pending=null;p.cb(r)},40)}
// 1) Stockfish rápido (WASM) si está junto a la página (GitHub Pages lo copia al publicar)
// 2) Versión JavaScript desde CDN, que funciona aunque el navegador bloquee WebAssembly
const SF_FILES=[{url:'stockfish/stockfish-19-lite-single.js',v:'wasm'},
  {url:'https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/stockfish-19-asm.js',v:'asm',blob:1},
  {url:'https://unpkg.com/stockfish@19.0.1/bin/stockfish-19-asm.js',v:'asm',blob:1}];
let sfVer='';
function sfLoad(i){
  let ok=false,w=null,to=0;
  const fail=()=>{if(ok)return;ok=true;clearTimeout(to);try{w&&w.terminate()}catch(e){}if(i+1<SF_FILES.length)sfLoad(i+1);else{sfState='failed';sfReady()}};
  const F=SF_FILES[i];
  try{w=F.blob?new Worker(URL.createObjectURL(new Blob(['importScripts('+JSON.stringify(F.url)+')'],{type:'text/javascript'}))):new Worker(F.url)}catch(e){fail();return}
  to=setTimeout(fail,F.blob?40000:15000);
  w.onerror=ev=>{if(ev.preventDefault)ev.preventDefault();if(!ok)fail();else if(w===sf){sfState='failed';sf=null;if(sfCur){const j=sfCur;sfCur=null;if(!j.dead)j.cb(null)}render()}};
  w.onmessage=e=>{const l=String(e.data);if(ok)return sfLine(l);if(l==='uciok'){ok=true;clearTimeout(to);sf=w;sfState='ready';sfVer=F.v;w.postMessage('setoption name Hash value 16');w.postMessage('isready');sfReady()}};
  w.postMessage('uci')}
function sfReady(){render();if(sfWait){const f=sfWait;sfWait=null;busy=false;f()}}
function sfLine(l){
  const j=sfCur;if(!j)return;
  if(l.startsWith('info')&&l.indexOf(' pv ')>0){const d=l.match(/ depth (\d+)/),cp=l.match(/ score cp (-?\d+)/),mt=l.match(/ score mate (-?\d+)/),mi=l.match(/ multipv (\d+)/),k=mi?+mi[1]:1;
    let s=null;if(cp)s=+cp[1];if(mt){const n=+mt[1];s=n>0?MATE-(2*n-1):-(MATE-2*Math.abs(n))}
    if(s!==null){const pv=l.split(' pv ')[1].trim().split(' ');(j.lines||(j.lines=[]))[k-1]={u:pv[0],s,pv:pv.slice(0,10)};if(k===1){j.s=s;if(d)j.d=+d[1]}}}
  else if(l.startsWith('bestmove')){sfCur=null;const mv=l.split(' ')[1];
    if(!j.dead){if(mv&&mv!=='(none)')j.cb({f:sqi(mv.slice(0,2)),t:sqi(mv.slice(2,4)),pr:mv[4]?(j.T==='w'?mv[4].toUpperCase():mv[4]):'',s:j.s||0,d:j.d||0,sf:1,lines:(j.lines||[]).filter(Boolean)});else j.cb(null)}
    if(sfQueue){const q=sfQueue;sfQueue=null;sfStart(q)}}}
let sfC960=0;
function sfStart(j){
  const lim=j.elo||0;const c9=j.c960?1:0;if(c9!==sfC960){sf.postMessage('setoption name UCI_Chess960 value '+(c9?'true':'false'));sfC960=c9}
  if(lim!==sfLimit){if(lim){sf.postMessage('setoption name UCI_LimitStrength value true');sf.postMessage('setoption name UCI_Elo value '+lim)}else sf.postMessage('setoption name UCI_LimitStrength value false');sfLimit=lim}
  const mp=j.mpv||1;if(mp!==sfMpv){sf.postMessage('setoption name MultiPV value '+mp);sfMpv=mp}
  const cap=j.cap?` movetime ${j.cap}`:'';
  sf.postMessage('position fen '+j.fen);sf.postMessage(j.wt!=null?`go wtime ${j.wt} btime ${j.bt} winc ${j.inc} binc ${j.inc}${cap}`:j.clock?`go wtime ${j.clock} btime ${j.clock} winc 600 binc 600${cap}`:'go movetime '+j.ms);sfCur=j}
let sfMpv=1;
function toFen(){
  let f='';for(let r=0;r<8;r++){let e=0;for(let c=0;c<8;c++){const p=B[r*8+c];if(!p)e++;else{if(e){f+=e;e=0}f+=p}}if(e)f+=e;if(r<7)f+='/'}
  const cs=csStr();
  return f+' '+T+' '+(cs||'-')+' '+(EP>=0?sqn(EP):'-')+' '+HM+' '+(Math.floor(moves.length/2)+1)}
function think(o,cb,st){
  if(o.sf&&sfState==='ready'&&sf){const j={fen:st?st.fen:toFen(),T:st?st.T:T,c960:(st?st.VR:VR)===1,elo:o.elo,ms:o.ms,mpv:o.mpv,clock:o.clock,wt:o.wt,bt:o.bt,inc:o.inc,cap:o.cap,cb};if(sfCur){sfCur.dead=true;sf.postMessage('stop');sfQueue=j}else sfStart(j);return}
  const id=++reqId;pending={id,cb,msg:o,st};if(worker)worker.postMessage(Object.assign({id},st?{B:st.B,T:st.T,CS:st.CS,EP:st.EP,HM:st.HM,VR:st.VR||0,CRS:st.CRS||[63,56,7,0],CK:st.CK||[0,0]}:{B:B.slice(),T,CS,EP,HM,VR,CRS:CRS.slice(),CK:CK.slice()},o));else runLocal()}
function cancel(){reqId++;lt++;sfWait=null;sfQueue=null;if(sfCur){sfCur.dead=true;try{sf.postMessage('stop')}catch(e){}}if(pending){pending=null;if(worker){worker.terminate();worker=mkWorker()}}busy=false}
function later(fn,ms){const my=lt;setTimeout(()=>{if(my===lt)fn()},ms)}
worker=mkWorker();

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
// ---------- final de partida: primero se ve el tablero; luego, el resultado (que se puede plegar) ----------
let endV={g:null,min:false,t:0,d:0},endFx=!/[?&]test\b/.test(location.search);
function endShow(){
  if(endV.g!==game){endV={g:game,min:false,t:Date.now(),d:endFx?(/mate|colina|jaque/i.test(over||'')?1800:700):0};if(endV.d)setTimeout(()=>{if(endV.g===game&&over)render()},endV.d+40)}
  return Date.now()-endV.t<endV.d?'wait':endV.min?'min':'full'}
// ---------- sonidos (sintetizados, sin archivos) ----------
let snd=store.get('snd',true),actx=null;
function sfx(t){if(!snd)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();const n0=actx.currentTime;
  const tone=(f,d,ty,g,at)=>{const o=actx.createOscillator(),v=actx.createGain();o.type=ty;o.frequency.setValueAtTime(f,n0+at);v.gain.setValueAtTime(.0001,n0+at);v.gain.exponentialRampToValueAtTime(g,n0+at+.006);v.gain.exponentialRampToValueAtTime(.0001,n0+at+d);o.connect(v);v.connect(actx.destination);o.start(n0+at);o.stop(n0+at+d+.02)};
  if(t==='move')tone(240,.07,'triangle',.22,0);
  else if(t==='capture'){tone(170,.09,'square',.08,0);tone(115,.12,'triangle',.22,.015)}
  else if(t==='check'){tone(660,.08,'sine',.16,0);tone(880,.12,'sine',.14,.07)}
  else if(t==='end'){tone(523,.14,'sine',.15,0);tone(659,.14,'sine',.14,.11);tone(784,.3,'sine',.13,.22)}
  else if(t==='lv'){tone(523,.16,'triangle',.17,0);tone(659,.16,'triangle',.16,.1);tone(784,.16,'triangle',.16,.2);tone(1047,.45,'triangle',.15,.3);tone(1568,.5,'sine',.05,.3)}}catch(e){}}
// ---------- nombres de aperturas ----------
const OPN=[['e2e4','Apertura de peón de rey'],['d2d4','Apertura de peón de dama'],['c2c4','Apertura Inglesa'],['g1f3','Apertura Réti'],['f2f4','Apertura Bird'],['b2b3','Apertura Larsen'],['g2g3','Apertura del fianchetto'],['b1c3','Apertura Van Geet'],
 ['e2e4 e7e5','Juego abierto'],['e2e4 c7c5','Defensa Siciliana'],['e2e4 e7e6','Defensa Francesa'],['e2e4 c7c6','Defensa Caro-Kann'],['e2e4 d7d5','Defensa Escandinava'],['e2e4 g8f6','Defensa Alekhine'],['e2e4 d7d6','Defensa Pirc'],['e2e4 g7g6','Defensa Moderna'],['e2e4 b8c6','Defensa Nimzowitsch'],
 ['e2e4 e7e5 g1f3','Apertura del caballo de rey'],['e2e4 e7e5 g1f3 b8c6 f1c4','Apertura Italiana'],['e2e4 e7e5 g1f3 b8c6 f1c4 f8c5','Giuoco Piano'],['e2e4 e7e5 g1f3 b8c6 f1c4 g8f6','Defensa de los dos caballos'],
 ['e2e4 e7e5 g1f3 b8c6 f1b5','Ruy López (Española)'],['e2e4 e7e5 g1f3 b8c6 f1b5 a7a6','Ruy López: defensa Morphy'],['e2e4 e7e5 g1f3 b8c6 f1b5 g8f6','Ruy López: defensa Berlinesa'],['e2e4 e7e5 g1f3 b8c6 d2d4','Apertura Escocesa'],['e2e4 e7e5 g1f3 b8c6 b1c3','Apertura de los tres caballos'],['e2e4 e7e5 g1f3 b8c6 b1c3 g8f6','Apertura de los cuatro caballos'],
 ['e2e4 e7e5 g1f3 g8f6','Defensa Petrov'],['e2e4 e7e5 g1f3 d7d6','Defensa Philidor'],['e2e4 e7e5 f2f4','Gambito de Rey'],['e2e4 e7e5 f2f4 e5f4','Gambito de Rey aceptado'],['e2e4 e7e5 b1c3','Apertura Vienesa'],['e2e4 e7e5 f1c4','Apertura del alfil'],['e2e4 e7e5 d2d4 e5d4 c2c3','Gambito Danés'],['e2e4 e7e5 d1h5','Apertura Parham'],
 ['e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6','Siciliana Najdorf'],['e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 g7g6','Siciliana Dragón'],['e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g8f6 b1c3 e7e5','Siciliana Sveshnikov'],['e2e4 c7c5 c2c3','Siciliana Alapin'],['e2e4 c7c5 b1c3','Siciliana cerrada'],
 ['e2e4 e7e6 d2d4 d7d5 e4e5','Francesa: variante del avance'],['e2e4 e7e6 d2d4 d7d5 b1c3 f8b4','Francesa Winawer'],['e2e4 e7e6 d2d4 d7d5 b1d2','Francesa Tarrasch'],['e2e4 e7e6 d2d4 d7d5 e4d5','Francesa: variante del cambio'],
 ['e2e4 c7c6 d2d4 d7d5 e4e5','Caro-Kann: variante del avance'],['e2e4 c7c6 d2d4 d7d5 b1c3','Caro-Kann clásica'],['e2e4 c7c6 d2d4 d7d5 e4d5','Caro-Kann: variante del cambio'],
 ['d2d4 d7d5','Juego cerrado'],['d2d4 d7d5 c2c4','Gambito de Dama'],['d2d4 d7d5 c2c4 e7e6','Gambito de Dama Rehusado'],['d2d4 d7d5 c2c4 d5c4','Gambito de Dama Aceptado'],['d2d4 d7d5 c2c4 c7c6','Defensa Eslava'],['d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c4d5','Gambito de Dama: variante del Cambio'],
 ['d2d4 d7d5 c1f4','Sistema Londres'],['d2d4 g8f6 c1f4','Sistema Londres'],['d2d4 g8f6','Defensa india'],['d2d4 g8f6 c2c4 g7g6','Defensa India de Rey'],['d2d4 g8f6 c2c4 g7g6 b1c3 d7d5','Defensa Grünfeld'],['d2d4 g8f6 c2c4 e7e6 b1c3 f8b4','Defensa Nimzoindia'],['d2d4 g8f6 c2c4 e7e6 g1f3 b7b6','Defensa India de Dama'],['d2d4 g8f6 c2c4 c7c5','Defensa Benoni'],['d2d4 g8f6 c2c4 e7e6 g2g3','Apertura Catalana'],['d2d4 f7f5','Defensa Holandesa'],
 ['c2c4 e7e5','Inglesa: siciliana invertida']];
function openingOf(u){let best=null;for(const[k,n]of OPN){const p=k.split(' ');if(p.length<=u.length&&p.every((x,i)=>u[i]===x)&&(!best||p.length>best[0]))best=[p.length,n]}return best?best[1]:null}
// ---------- PGN ----------
const SPEN={n:'N',b:'B',r:'R',q:'Q',k:'K'};
function pgnOf(start,ucis,res,pcol,opp,date,tc,names,ev,vn){const VV=vn&&VARS[vn];
  const body=withSaved(()=>{setPos(start||START_FEN);if(VV&&VV.vr>1)VR=VV.vr;let o='',n=+(start||START_FEN).split(' ')[5]||1;
    ucis.forEach((u,i)=>{const m=uciMove(u);if(!m)return;const s=san(m,legal(),SPEN);if(T==='w')o+=n+'. ';else if(i===0)o+=n+'... ';o+=s+' ';if(T==='b')n++;make(m)});return o});
  const R=res==='w'?(pcol==='w'?'1-0':'0-1'):res==='l'?(pcol==='w'?'0-1':'1-0'):res==='d'?'1/2-1/2':'*',me='Tú',cm='Cheesmaster '+opp;const WN=names?names[0]:pcol==='w'?me:cm,BN=names?names[1]:pcol==='w'?cm:me;
  const H=[['Event',ev?ev[0]:'Partida en Cheesmaster'],['Site',ev?ev[1]:'Cheesmaster'],['Date',(date||today()).split('-').map(x=>x.padStart(2,'0')).join('.')],['White',WN],['Black',BN],['Result',R]].concat(tc?[['TimeControl',(()=>{const[a,b]=tc.split('+');return a*60+'+'+b})()]]:[]).concat(VV&&VV.pgn?[['Variant',VV.pgn]]:[]).concat(start?[['SetUp','1'],['FEN',start]]:[]);
  return H.map(([k,v])=>`[${k} "${String(v).replace(/\\/g,'\\\\').replace(/"/g,'\\"')}"]`).join('\n')+'\n\n'+body+R}
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2600)}
function copyText(t,msg,title){
  const fall=()=>{$('pgnTitle').textContent=title||'Tu partida en PGN';$('pgnBox').value=t;$('pgnDlg').hidden=false;$('pgnBox').select()};
  try{navigator.clipboard.writeText(t).then(()=>toast(msg||'Partida copiada en PGN. Pégala en Lichess o Chess.com para analizarla.'),fall)}catch(e){fall()}}
function pgnNow(){if(!game)return'';if(game.duo){const r=over?(over.indexOf('Ganan las blancas')>=0?'w':over.indexOf('Ganan las negras')>=0?'l':'d'):null;return pgnOf(game.start,moves.slice(game.base).map(uci),r,'w',0,game.date,game.tc,['Blancas','Negras'],null,game.var)}const res=over?(over.indexOf('Has ganado')>=0?'w':over.indexOf('Gana la máquina')>=0?'l':'d'):null;return pgnOf(game.start,moves.slice(game.base).map(uci),res,game.pc,game.opp,game.date,game.tc,null,null,game.var)}

// ---------- reloj ----------
const TCS=[[0,0],[180,2],[300,0],[600,0],[900,10]];
let tcI=store.get('tc',0);if(!TCS[tcI])tcI=0;
let clk=null; // {w,b: ms que quedan, inc, run: bando cuyo reloj corre, last: momento en que empezó a correr}
const tcName=i=>TCS[i][0]?`${TCS[i][0]/60}+${TCS[i][1]}`:'Sin reloj';
const clkRem=c=>!clk?0:clk[c]-(clk.run===c?Date.now()-clk.last:0);
function clkMove(mover){ // se llama justo después de una jugada de «mover»
  if(!clk||over&&clk.run==null)return;const now=Date.now();
  if(clk.run===mover){clk[mover]-=now-clk.last;clk[mover]+=clk.inc}
  clk.run=over?null:(mover==='w'?'b':'w');clk.last=now}
const fmtClk=ms=>{ms=Math.max(0,ms);if(ms<10000)return(ms/1000).toFixed(1).replace('.',',');const t=Math.ceil(ms/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const hasMate=c=>{const P=B.filter(p=>p&&cOf(p)===c&&p.toLowerCase()!=='k');return P.some(p=>'pqr'.includes(p.toLowerCase()))||P.length>=2};
function clkTick(){
  if(!clk||over||act||tab!=='play')return;
  for(const c of['w','b']){const el=$(c===boardBottom()?'clkMe':'clkOp');if(!el)continue;const r=clkRem(c);
    el.querySelector('b').textContent=fmtClk(r);el.classList.toggle('on',clk.run===c);el.classList.toggle('low',r<20000)}
  const c=clk.run;if(c&&clkRem(c)<=0){
    clk[c]=0;clk.run=null;cancel();busy=false;const other=c==='w'?'b':'w';
    if(isDuo())over=!hasMate(other)?`Tablas: se acabó el tiempo de las ${colN(c)}, pero las ${colN(other)} no tienen material para dar mate.`:`Se acabó el tiempo de las ${colN(c)}. Ganan las ${colN(other)}.`;
    else over=!hasMate(other)?(c===pc?'Tablas: se te acabó el tiempo, pero la máquina no tiene material para darte mate.':'Tablas: a la máquina se le acabó el tiempo, pero no tienes material para darle mate.')
      :(c===pc?'Se te acabó el tiempo. Gana la máquina.':'¡A la máquina se le acabó el tiempo! Has ganado.');
    if(over.indexOf('Has ganado')>=0)evalW=pc==='w'?MATE:-MATE;else if(over.indexOf('Gana la máquina')>=0)evalW=pc==='w'?-MATE:MATE;
    recordGame();sfx('end');render()}}
setInterval(clkTick,100);

// ---------- jugar desde una posición ----------
function fenError(f,end){
  const p=f.trim().split(/\s+/);if(!p[0])return 'Pega un FEN.';
  const rows=p[0].split('/');if(rows.length!==8)return 'El FEN debe tener 8 filas separadas por «/».';
  for(const r of rows){let n=0;for(const ch of r){if(/[1-8]/.test(ch))n+=+ch;else if(/[prnbqkPRNBQK]/.test(ch))n++;else return `Carácter no válido: «${ch}».`}if(n!==8)return 'Cada fila tiene que sumar 8 casillas.'}
  if(p.length<2)return 'Falta indicar quién mueve: «w» (blancas) o «b» (negras).';
  if(!/^[wb]$/.test(p[1]))return 'Quién mueve debe ser «w» (blancas) o «b» (negras).';
  return withSaved(()=>{setPos(f);
    if(B.filter(x=>x==='K').length!==1||B.filter(x=>x==='k').length!==1)return 'Tiene que haber exactamente un rey de cada color.';
    for(let i=0;i<8;i++)if(/[pP]/.test(B[i]||'')||/[pP]/.test(B[56+i]||''))return 'No puede haber peones en la primera ni en la última fila.';
    if(inCheck(T==='w'?'b':'w'))return 'El bando que no mueve está en jaque: esa posición es imposible.';
    if(!end&&!legal().length)return inCheck(T)?'Esa posición ya es jaque mate.':'Esa posición ya es tablas por ahogado.';
    return null})}
function playFrom(fen,side,label){
  if(!tourLeave())return false;
  cancel();clk=null;tab='play';act=null;gameExam=0;setHash('');
  loadStart(fen);pc=side;liveMsg=null;livePre=null;
  if(!(B[60]==='K'&&B[63]==='R'))CS&=~1;if(!(B[60]==='K'&&B[56]==='R'))CS&=~2;if(!(B[4]==='k'&&B[7]==='r'))CS&=~4;if(!(B[4]==='k'&&B[0]==='r'))CS&=~8;
  if(EP>=0&&(B[EP]||(T==='w'?!(EP>=16&&EP<24&&B[EP+8]==='p'):!(EP>=40&&EP<48&&B[EP-8]==='P'))))EP=-1;keys=[key()];
  game=newRecord(PROF[prof].elo,toFen(),0);game.from={fen:toFen(),side,label:label||'una posición'};
  render();window.scrollTo({top:0,behavior:'smooth'});if(T!==pc)engineMove();else livePreStart()}

// ---------- partida en curso: se guarda sola y se retoma ----------
// Se guarda tras cada jugada (y al salir de la app o de la pestaña). El reloj se pausa mientras no estás.
function saveCur(){
  if(bkDone||tab!=='play'||act||!game)return;
  if(over||game.saved){store.set('cur',null);return}
  const mv=moves.slice(game.base||0);
  if(!mv.length&&!game.from){store.set('cur',null);return}
  const g=Object.assign({},game);delete g.base;
  store.set('cur',{v:1,g,mv:mv.map(uci),mk:mv.map(m=>m.mark==null?0:[m.mark,m.qa]),pc,prof,gameExam,examProf,live,evalW,
    clk:clk?{w:Math.max(0,Math.round(clkRem('w'))),b:Math.max(0,Math.round(clkRem('b'))),inc:clk.inc,run:clk.run}:null})}
function resumeCur(){
  const c=store.get('cur',null);if(!c||!c.g||!Array.isArray(c.mv))return false;
  cancel();tab='play';act=null;setHash('');
  gameExam=c.gameExam||0;examProf=c.examProf||0;pc=c.pc==='b'?'b':'w';if(PROF[c.prof])prof=c.prof;if(typeof c.live==='boolean'&&c.live!==live){live=c.live;store.set('qmode',live)}
  loadStart(c.g.start);if(c.g.var&&VARS[c.g.var]&&VARS[c.g.var].vr>1){VR=VARS[c.g.var].vr;keys=[key()]}
  for(let i=0;i<c.mv.length;i++){const m=uciMove(c.mv[i]);if(!m){store.set('cur',null);newGame();return true}
    m.san=san(m,legal());make(m);moves.push(m);keys.push(key());const k=c.mk&&c.mk[i];if(k){m.mark=k[0];m.qa=k[1]}}
  if(!legal().length){store.set('cur',null);newGame();return true}
  game=Object.assign(c.g,{base:0,saved:false});if(!!c.g.duo!==duo){duo=!!c.g.duo;store.set('duo',duo)}evalW=c.evalW||0;liveMsg=null;livePre=null;
  clk=c.clk&&game.tc?{w:c.clk.w,b:c.clk.b,inc:c.clk.inc||0,run:c.clk.run,last:Date.now()}:null;
  qRecalc();render();toast('Tu partida sigue donde la dejaste.');
  if(T!==pc)engineMove();else livePreStart();
  return true}
const goPlay=()=>{if(!resumeCur())newGame()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveCur()});
addEventListener('pagehide',saveCur);

// ---------- app instalable (en la web publicada) ----------
// En GitHub Pages: service worker para funcionar sin conexión y aviso para instalar. En Claude o en un archivo local, nada.
const onPages=/github\.io$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let instEv=null;
if(onPages&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;render()});
addEventListener('appinstalled',()=>{instEv=null;store.set('instNo','x');toast('¡Cheesmaster instalada! Ya la tienes como una app.');render()});
function instCard(){
  const no=store.get('instNo','');if(!onPages||standalone()||no==='x'||(no&&dnum(today())-dnum(no)<30))return'';
  if(instEv)return`<h2>Instala Cheesmaster</h2><p class="sub">Tenla como una app: con su icono, a pantalla completa y funcionando sin conexión.</p><div class="lact"><button class="btn pri" data-a="instgo">Instalar</button><button class="btn" data-a="instno">Ahora no</button></div>`;
  if(isIOS)return`<h2>Instala Cheesmaster</h2><p class="sub">En iPhone o iPad: toca <b>Compartir</b> (el cuadrado con la flecha) y luego <b>Añadir a pantalla de inicio</b>. Funcionará como una app, también sin conexión.</p><div class="lact"><button class="btn" data-a="instno">Entendido</button></div>`;
  return''}

// ---------- variantes: Chess960, rey de la colina, tres jaques y niebla ----------
const VARS={'960':{n:'Chess960',vr:1,pgn:'Chess960',d:'Las piezas de atrás empiezan mezcladas (hay 960 posiciones posibles): se acabó la teoría de aperturas. Para enrocar, lleva el rey encima de su torre.'},
 koth:{n:'Rey de la colina',vr:2,pgn:'King of the Hill',d:'Además de con jaque mate, ganas si tu rey llega a una de las cuatro casillas del centro (d4, e4, d5 o e5).'},
 '3c':{n:'Tres jaques',vr:3,pgn:'Three-check',d:'Además de con jaque mate, ganas al dar tu tercer jaque. Cuida tu rey: cada jaque cuenta.'},
 atom:{n:'Atómico',vr:4,pgn:'Atomic',d:'Cada captura es una explosión: desaparecen la pieza que captura y todas las de alrededor menos los peones. Ganas si haces explotar al rey rival. Los reyes no capturan, y si están pegados no pueden darse jaque.'},
 anti:{n:'Pierde-gana',vr:5,pgn:'Antichess',d:'Gana quien se queda sin piezas o sin jugadas. Si puedes capturar, estás obligado. El rey es una pieza más (no hay jaque) y no se enroca.'},
 horde:{n:'Horda',vr:6,pgn:'Horde',fen:'rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1',d:'Las blancas tienen 36 peones y ningún rey; las negras, sus piezas de siempre. Las negras ganan si capturan todos los peones; las blancas, si dan jaque mate. Los peones de la primera fila también pueden avanzar dos.'},
 fog:{n:'Niebla',vr:0,d:'Solo ves las casillas a las que pueden llegar tus piezas: las del rival aparecen cuando entran en tu vista. La máquina sí lo ve todo, así que elige un nivel algo más bajo del habitual.'}};
let vari=store.get('vari','');if(!VARS[vari])vari='';
let varRec=store.get('varRec',{});if(!varRec||typeof varRec!=='object')varRec={};
// posición de Chess960 número n (0-959), con la numeración de Scharnagl (la 518 es la de siempre)
function fen960(n){const r=Array(8).fill('');let k=n;
  r[2*(k%4)+1]='b';k=Math.floor(k/4);r[2*(k%4)]='b';k=Math.floor(k/4);
  const free=()=>r.map((x,i)=>x?-1:i).filter(i=>i>=0);
  let f=free();r[f[k%6]]='q';k=Math.floor(k/6);
  const KN=[[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]][k];f=free();r[f[KN[0]]]='n';r[f[KN[1]]]='n';
  f=free();r[f[0]]='r';r[f[1]]='k';r[f[2]]='r';
  const L='abcdefgh',bk=r.join('');return `${bk}/pppppppp/8/8/8/8/PPPPPPPP/${bk.toUpperCase()} w ${L[f[2]].toUpperCase()+L[f[0]].toUpperCase()+L[f[2]]+L[f[0]]} - 0 1`}
const varOf=()=>tab==='play'&&!act&&game&&game.var?game.var:'';
// con la variante de la colina o de los tres jaques, Stockfish no sirve (no conoce esas reglas): juega el motor propio
const varProf=P=>VR>=2&&P.sf?{d:40,ms:P.elo>=2300?2500:P.elo>=2000?1800:P.elo>=1700?1200:900,noise:P.elo>=2300?0:P.elo>=2000?8:P.elo>=1700?20:35}:P;
// quién ha ganado por la variante (el que acaba de mover), o nadie
function varWin(){if(VR===2){const o=T==='w'?'b':'w';return HILL.includes(kingSq(o))?o:null}if(VR===3)return CK[0]>=3?'w':CK[1]>=3?'b':null;
  if(VR===4)return kingSq('w')<0?'b':kingSq('b')<0?'w':null;if(VR===5)return !pieceN(T)||!legal().length?T:null;if(VR===6)return !pieceN('w')?'b':null;return null}
// niebla: las casillas que ves (las tuyas y a las que pueden ir tus piezas; si te dan jaque, también quien te lo da)
const fogOn=()=>tab==='play'&&!act&&!!game&&game.var==='fog'&&!over&&!isDuo();
function fogVis(){const v=new Set(),t0=T;
  for(let s=0;s<64;s++)if(B[s]&&cOf(B[s])===pc)v.add(s);
  try{T=pc;for(const m of gen())v.add(m.t)}finally{T=t0}
  const k=kingSq(pc);if(k>=0&&inCheck(pc))for(let s=0;s<64;s++)if(B[s]&&cOf(B[s])!==pc&&attacksFrom(s).includes(k))v.add(s);
  return v}
function varCard(){const V=VARS[vari],R=vari&&varRec[vari];
  return V?`${V.d}${R&&(R.w+R.d+R.l)?` Tus partidas: +${R.w} =${R.d} −${R.l}.`:''} No cuenta para tu Elo.`:'Las reglas de siempre.'}
// ---------- partida libre ----------
function newGame(exam){
  if(!tourLeave()){render();return}
  cancel();tab='play';act=null;gameExam=exam||0;pc=exam?'w':duo?'w':cfgPc==='r'?(Math.random()<.5?'w':'b'):cfgPc;examProf=exam?eloIdx(LEVELS.find(l=>l.n===exam).examen.elo):0;setHash('');
  if(!exam&&coach.auto&&coach.elo!=null)prof=nearestProf(coach.elo);
  clearTimeout(rivMsgT);rivMsg=null;const TP=exam?null:tourPend;tourPend=null;if(TP)pc=TP.col;const JP=exam||TP?null:jefePend;jefePend=null;const CP=exam||TP||JP?null:casaPend;casaPend=null;
  const RV=JP?rivGet(REG[JP-1].jefe):TP?(rivGet(TP.opp)||Object.assign({sty:null,bk:[],s:{}},TP.snap)):rivOn&&!duo&&!exam?(rivSt.tab==='clon'&&cloneSel()?cloneSel():rivSt.tab==='odds'?oddsSel():rivSel()):null;
  const V=!exam&&!TP&&!JP&&!CP&&!(rivOn&&!duo)?(vari==='fog'&&duo?'':vari):'',n960=V==='960'?Math.floor(Math.random()*960):null;
  loadStart(RV&&RV.odds?oddsFen(RV.odds,pc==='w'?'b':'w'):n960!=null?fen960(n960):V&&VARS[V].fen?VARS[V].fen:undefined);if(V&&VARS[V].vr>1){VR=VARS[V].vr;keys=[key()]}
  liveMsg=null;livePre=null;antWait=false;antMsg=null;game=newRecord(RV?RV.elo:PROF[exam?examProf:prof].elo,(RV&&RV.odds)||n960!=null?toFen():null,0);if(V){game.var=V;game.aids=true;game.quesometro=false;if(n960!=null)game.n960=n960}if(RV){game.riv=RV.id;if(TP){game.tour=TP.round;game.tourId=tour.id}else if(RV.odds){game.odds=RV.odds;rivSt.osel=RV.id}else if(RV.clone)rivSt.csel=RV.id;else if(!JP)rivSt.sel=RV.id;rivSave();rivSay('hi',1)}if(duo&&!exam)Object.assign(game,{duo:true,aids:true,quesometro:false});else if(!V&&repMap(pc))game.rep={st:'in'};
  if(JP)Object.assign(game,{jefe:JP,aids:false,quesometro:false});if(CP)game.casa=CP;
  if(ant&&!game.duo&&!exam&&!V&&!JP)game.ant=antNew();
  clk=!exam&&((!live&&!ant)||game.duo||V)&&TCS[tcI][0]?{w:TCS[tcI][0]*1000,b:TCS[tcI][0]*1000,inc:TCS[tcI][1]*1000,run:null,last:0}:null;if(clk)game.tc=tcName(tcI);
  render();if(T!==pc)engineMove();else livePreStart()}
function newRecord(opp,start,base){const q=live&&!gameExam;return{id:Date.now(),date:today(),pc,opp,start,base,aids:q,quesometro:q,exam:gameExam,saved:false,q:{pts:0,acc:[],st:0,best:0,n:{brillante:0,mejor:0,'':0,impre:0,error:0,grave:0}}}}
const eloIdx=e=>Math.max(0,PROF.findIndex(p=>p.elo===e));
const gameProf=()=>gameExam?PROF[examProf]:rivOf()?rivProf(rivOf()):PROF[prof];
const nearestProf=e=>PROF.reduce((b,p,i)=>Math.abs(p.elo-e)<Math.abs(PROF[b].elo-e)?i:b,0);
function recordGame(){
  if(!game||game.saved)return;game.saved=true;if(game.ant)antFinish();if(game.duo){if(game.casa)casaFromGame();return}const repInfo=game.rep&&game.rep.st==='dev'?{ply:game.rep.ply,exp:game.rep.exp}:null;
  const mv=moves.slice(game.base).map(uci);if(mv.length<2)return;
  const res=over.indexOf('Has ganado')>=0?'w':over.indexOf('Gana la máquina')>=0?'l':'d';
  game.xp=rpgGame(res,mv.length,game);
  // las variantes no van a tus partidas (no se pueden analizar con Stockfish) ni cuentan para tu Elo
  if(game.var){const R=varRec[game.var]||{w:0,d:0,l:0};R[res]=(R[res]||0)+1;varRec[game.var]=R;store.set('varRec',varRec);game.eloRes={why:'es una variante'};if(clk)clk.run=null;return}
  const g={id:game.id,date:game.date,pc:game.pc,opp:game.opp,start:game.start,moves:mv,res,aids:game.aids,exam:game.exam,qm:game.quesometro,tc:game.tc||null,why:over,rep:repInfo};
  if(clk)clk.run=null;
  g.from=game.from?game.from.label:null;g.rated=!g.aids&&mv.length>=10&&!game.from&&!game.odds;
  if(g.rated){const S=res==='w'?1:res==='d'?.5:0,n=coach.n+1,old=coach.elo;const perf=old==null||(coach.seed==null&&n<=5);
    coach.hist=(coach.hist||[]).concat([{o:g.opp,s:S}]).slice(-50);
    if(perf){// sin Elo inicial elegido: Elo de rendimiento, como el Elo inicial de la FIDE: media de los rivales ± 400·(V−D)/partidas
      // con una partida virtual de tablas contra 1000 para que una sola partida no dé un Elo absurdo
      const H=coach.hist.slice(-n).concat([{o:1000,s:.5}]),ao=H.reduce((a,h)=>a+h.o,0)/H.length,sc=H.reduce((a,h)=>a+h.s,0);
      coach.elo=Math.max(100,Math.round(ao+400*(2*sc-H.length)/H.length))}
    else{const E=1/(1+Math.pow(10,(g.opp-old)/400)),K=n<15?40:20;coach.elo=Math.max(100,Math.round(old+K*(S-E)))}
    g.delta=old==null?null:coach.elo-old;coach.n=n;
    coach.eh=(coach.eh||[]).concat([{d:g.date,e:coach.elo}]).slice(-100);
    game.eloRes={old,now:coach.elo,delta:g.delta,prov:coach.seed==null&&n<5?5-n:0}}
  else if(!g.from&&!game.exam)game.eloRes={why:game.odds?'es una partida con ventaja':mv.length<10?'la partida fue muy corta':game.quesometro?'con el Catador no cuenta':'has usado deshacer, pistas o cambiado el nivel'};
  if(game.estr){const o={w:3,d:2,l:1};if(!estrB[game.estr]||o[res]>o[estrB[game.estr]]){estrB[game.estr]=res;store.set('estr',estrB)}}
  if(game.hist){const hg=GM.find(x=>x.id===game.hist);if(hg){const o={w:3,d:2,l:1};if(!histB[hg.id]||o[res]>o[histB[hg.id]]){histB[hg.id]=res;store.set('histB',histB)}game.histEnd={res,real:histRealSan(hg),los:histLN(hg)}}}
  if(game.tour&&tour&&!tour.done&&tour.round===game.tour&&(game.tourId==null||game.tourId===tour.id)){game.tourEnd=tourResult(res);g.tour=1}
  if(game.riv){g.riv=game.riv;g.rivN=game.odds?'Stockfish '+(rivOf()||{tag:''}).tag.toLowerCase():(rivOf()||{}).n||null;if(game.odds)g.odds=game.odds;rivResult(res,!g.aids)}
  if(game.jefe)rpgJefe(game.jefe,res,!g.aids);
  if(game.sop)sopResult(res,!g.aids);
  if(!g.from)coach[res]++;games.unshift(g);games=games.slice(0,GAMES_MAX);saveGames();saveCoach();
  if(g.rated&&autoFx){autoAna=g;setTimeout(()=>{if(autoAna===g&&!act&&over)analyze(g)},2000)}}
// ---------- tu Elo: inicial, previsión y evolución ----------
const ELO0=[[400,'Nunca he jugado'],[800,'Sé mover las piezas'],[1000,'Juego de vez en cuando'],[1200,'Juego a menudo (online)'],[1500,'Juego en un club']];
let eloUI=null;
const eloK=()=>coach.n<15?40:20;
function eloSet(v){v=Math.max(100,Math.min(2800,Math.round(v)));coach.elo=v;coach.seed=v;coach.eh=(coach.eh||[]).concat([{d:today(),e:v,s:1}]).slice(-100);eloUI=null;saveCoach();
  toast(`Tu Elo inicial: ${v}. Ahora sube o baja con cada partida.`);render()}
function eloPreview(opp){
  if(coach.elo==null)return null;if(coach.seed==null&&coach.n<5)return{prov:5-coach.n};
  const E=1/(1+Math.pow(10,(opp-coach.elo)/400)),K=eloK();return{w:Math.round(K*(1-E)),d:Math.round(K*(.5-E)),l:Math.round(K*E)}}
function eloChart(){
  const H=(coach.eh||[]).filter(x=>x&&typeof x.e==='number').slice(-40);if(H.length<2)return'';
  const W=300,Hh=70,es=H.map(h=>h.e),mn=Math.min(...es),mx=Math.max(...es),sp=Math.max(40,mx-mn),lo=mn-(sp-(mx-mn))/2;
  const pt=(h,i)=>[(i/(H.length-1)*(W-8)+4).toFixed(1),(Hh-6-(h.e-lo)/sp*(Hh-12)).toFixed(1)];
  const path=H.map((h,i)=>(i?'L':'M')+pt(h,i).join(' ')).join(' '),last=pt(H[H.length-1],H.length-1),d=H[H.length-1].e-H[0].e;
  return`<div class="eloch"><svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" role="img" aria-label="Evolución de tu Elo: de ${H[0].e} a ${H[H.length-1].e}"><path d="${path}" fill="none" stroke="var(--acc2)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="${last[0]}" cy="${last[1]}" r="3.5" fill="var(--acc2)"/></svg>
    <div class="elochl"><span>${H.length===(coach.eh||[]).length&&H[0].s?'Inicio':'Hace '+(H.length-1)+' partidas'}: ${H[0].e}</span><span>Máx. ${mx}</span><span>Ahora: <b>${H[H.length-1].e}</b> <b class="${d>=0?'up':'down'}">${d>=0?'+':''}${d}</b></span></div></div>`}
function eloChooser(){
  return`<p class="sub" style="margin:4px 0 10px">${coach.n?'Ajusta tu Elo. A partir de aquí sigue subiendo o bajando con cada partida.':'¿Con qué Elo empiezas? Después sube o baja con cada partida normal contra la máquina.'}</p><div class="topics elo0">${ELO0.map(([v,t])=>`<button class="topic" data-a="eloset" data-v="${v}"><span class="tick">${v}</span><span class="tt">${t}</span></button>`).join('')}</div>
    <div class="elorow"><input id="eloIn" type="number" inputmode="numeric" min="100" max="2800" placeholder="Mi Elo de Lichess, Chess.com o FIDE"><button class="btn" data-a="elonum">Usar</button></div><p class="warn" id="eloErr" hidden></p>
    <div class="lact">${coach.n||coach.elo!=null?btn('elox','Cancelar'):`<button class="chip" data-a="eloskip">No lo sé: calcúlalo con mis 5 primeras partidas</button>`}</div>`}

// ---------- Catador: valoración instantánea de cada jugada ----------
const QPTS={brillante:5,mejor:3,'':2,impre:1,error:0,grave:0,dec:0,forz:0};
// los puntos salen de las notas de las jugadas que siguen en el tablero (deshacer no deja sumar dos veces)
function qRecalc(){if(!game||!game.q)return;const q=game.q;q.pts=0;q.acc=[];q.st=0;q.best=0;q.n={brillante:0,mejor:0,'':0,impre:0,error:0,grave:0};
  for(const m of moves.slice(game.base)){if(cOf(m.p)!==pc||m.mark==null||m.mark==='dec'||m.mark==='forz')continue;q.pts+=QPTS[m.mark];q.n[m.mark]++;q.acc.push(m.qa);if(m.mark==='brillante'||m.mark==='mejor'||m.mark===''){q.st++;q.best=Math.max(q.best,q.st)}else q.st=0}}
function qFinish(){const q=game.q;game.qdone=true;const a=avg(q.acc);q.final=a;
  q.rec=a!=null&&q.acc.length>=5&&(a>qrec.acc||q.pts>qrec.pts);if(q.acc.length>=5){qrec={acc:Math.max(qrec.acc,a||0),pts:Math.max(qrec.pts,q.pts)};store.set('qrec',qrec)}}
// ---------- partida con un amigo (en el mismo móvil) ----------
let duo=store.get('duo',false),duoRot=store.get('duoRot',true);
// ---------- liga de rivales con personalidad ----------
// sty: gustos al elegir entre jugadas parecidas (q dama, cap capturas, chk jaques, pawn avanzar peones,
// trade cambiar piezas iguales, att acercarse al rey rival, dev desarrollar y enrocar). bk: sus aperturas.
// Frases: hi al empezar, cap cuando come, lost cuando pierde una pieza, win/lose cuando va ganando o perdiendo,
// endW cuando gana, endL cuando pierde, draw en tablas.
const RIV=[
 {id:'pepa',n:'Pepa',elo:400,tag:'Novata',c:'#c2185b',sty:{q:3},
  d:'Acaba de aprender. Le encanta sacar la dama muy pronto.',
  bk:['e2e4 e7e5 d1h5','e2e4 c7c5 d1h5','d2d4 d7d5 d1d3','e2e4 e7e5 g1f3 d8f6','d2d4 d7d5 c2c4 d8d6','e2e4 d7d5 e4d5 d8d5'],
  s:{hi:['¡Hola! Acabo de aprender a mover las piezas. ¡La dama es mi favorita!'],cap:['¡Ñam! Esa me la quedo.','¡Uy, qué bien!'],lost:['¡Ay! No la había visto.','¿Eso se puede hacer?'],
   win:['¿Voy ganando? ¡Qué ilusión!'],lose:['Esto se está poniendo feo…'],endW:['¡He ganado! No me lo creo.'],endL:['¡Bien jugado! Me has enseñado mucho.'],draw:['Tablas… ¡no está mal para mí!']}},
 {id:'toni',n:'Toni',elo:600,tag:'Comilón',c:'#d35400',sty:{cap:3,chk:1},
  d:'Si puede comer algo, lo come. Aunque no le convenga.',
  bk:['e2e4 e7e5 d2d4 e5d4 d1d4','e2e4 d7d5 e4d5 d8d5','d2d4 d7d5 c2c4 d5c4','e2e4 e7e5 g1f3 b8c6 d2d4 e5d4'],
  s:{hi:['Yo lo tengo claro: si se puede comer, se come.'],cap:['¡Al saco!','¡Para la colección!'],lost:['¡Eh! Que esa era mía.','Vaya, ahora comes tú.'],
   win:['Contando piezas, voy ganando yo.'],lose:['Me estoy quedando sin nada que comer…'],endW:['¡Me lo he comido todo!'],endL:['Vale, vale: a veces es mejor no comer.'],draw:['Tablas. Nos hemos comido de todo, ¿eh?']}},
 {id:'lucia',n:'Lucía',elo:800,tag:'Tramposa',c:'#7b1fa2',sty:{chk:2},
  d:'Se sabe trampas de apertura y busca jaques. No piques.',
  bk:['e2e4 e7e5 f1c4 b8c6 d1h5','e2e4 e7e5 f1c4 g8f6 d1f3','e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 f3g5','e2e4 e7e5 g1f3 b8c6 f1c4 c6d4','e2e4 e7e5 g1f3 g8f6 f3e5 b8c6','d2d4 e7e5 d4e5 b8c6 g1f3 d8e7','c2c4 e7e5'],
  s:{hi:['Te aviso: me sé unas cuantas trampas.'],cap:['¡Has caído!','Justo lo que esperaba.'],lost:['Vaya, esa trampa no ha funcionado.','Hmm, conoces el truco.'],
   win:['Te dije que tuvieras cuidado.'],lose:['Has visto mis trucos…'],endW:['¡Otra víctima de mis trampas!'],endL:['Has esquivado todas mis trampas. Te respeto.'],draw:['Tablas. La próxima vez te pillo.']}},
 {id:'ramon',n:'Ramón',elo:1000,tag:'Clásico',c:'#6d4c41',sty:{dev:2},
  d:'Juega la Italiana de toda la vida: desarrolla y enroca pronto.',
  bk:['e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3','e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6','d2d4 d7d5 c2c4 e7e6 b1c3 g8f6','d2d4 d7d5 g1f3 g8f6'],
  s:{hi:['En mis tiempos se jugaba la Italiana. Y se sigue jugando.'],cap:['Paciencia y buena letra.','Esto ya lo había visto yo.'],lost:['Ay, estos ojos…','Bien visto, joven.'],
   win:['La experiencia es un grado.'],lose:['Juegas mejor que mi nieto.'],endW:['Buena partida. Vuelve cuando quieras.'],endL:['¡Bravo! Ya me ganas a mí.'],draw:['Tablas. Como en los viejos tiempos.']}},
 {id:'nora',n:'Nora',elo:1150,tag:'Peonera',c:'#2e7d32',sty:{pawn:3},
  d:'Avanza los peones sin miedo para encerrar tus piezas.',
  bk:['f2f4 d7d5 g1f3 g8f6 e2e3','f2f4 g8f6 g1f3','e2e4 g7g6 d2d4 f8g7','d2d4 f7f5','e2e4 e7e6 d2d4 d7d5','c2c4 f7f5'],
  s:{hi:['Los peones son el alma del ajedrez. Y yo tengo ocho.'],cap:['Paso a paso.','Otro avance.'],lost:['¡Mis peones!','Eso no estaba en mis planes.'],
   win:['Mira cómo avanzan.'],lose:['Mis peones se han quedado solos…'],endW:['¡Ocho peones, una victoria!'],endL:['Me has ganado. Mis peones necesitan entrenar.'],draw:['Tablas: todo bloqueado.']}},
 {id:'marco',n:'Marco',elo:1320,tag:'Gambitero',c:'#c62828',sty:{chk:1,att:2},
  d:'Regala peones a cambio de ataque. Gambitos y a por tu rey.',
  bk:['e2e4 e7e5 f2f4','e2e4 e7e5 d2d4 e5d4 c2c3','e2e4 c7c5 d2d4 c5d4 c2c3','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b2b4','d2d4 d7d5 c2c4 e7e5','d2d4 g8f6 c2c4 e7e5','e2e4 e7e5 g1f3 b8c6 f1b5 f7f5','e2e4 e7e5 g1f3 b8c6 f1c4 g8f6'],
  s:{hi:['Un peón no es nada si a cambio tengo ataque.'],cap:['¡Al ataque!','Esto se pone interesante.'],lost:['Era un sacrificio… creo.','Bueno, el ataque sigue.'],
   win:['¡Huele a mate!'],lose:['El ataque no ha salido como esperaba.'],endW:['¡Así se juega un gambito!'],endL:['Me has refutado el gambito. Lo apunto.'],draw:['Tablas. Demasiado tranquilo para mí.']}},
 {id:'sofia',n:'Sofía',elo:1500,tag:'Muralla',c:'#455a64',sty:{trade:2},
  d:'Muy sólida: cambia piezas, se defiende y espera tu error.',
  bk:['d2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3','d2d4 g8f6 c1f4','d2d4 d7d5 c1f4','e2e4 c7c6 d2d4 d7d5','d2d4 d7d5 c2c4 c7c6','g1f3 d7d5','c2c4 c7c6'],
  s:{hi:['Para ganarme vas a tener que sudar.'],cap:['Cambiamos y simplificamos.','Una pieza menos de la que preocuparse.'],lost:['Un descuido. No volverá a pasar.'],
   win:['Paso a paso.'],lose:['Me defenderé hasta el final.'],endW:['La paciencia siempre gana.'],endL:['Has derribado la muralla. Enhorabuena.'],draw:['Tablas. Lo que yo decía: muy sólida.']}},
 {id:'dimitri',n:'Dimitri',elo:1700,tag:'Táctico',c:'#1565c0',sty:{chk:1,cap:1,att:1},
  d:'Busca posiciones afiladas, llenas de tácticas.',
  bk:['e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1e3','e2e4 e7e5 g1f3 b8c6 d2d4','e2e4 e7e6 d2d4 d7d5 b1c3','e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6','d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6'],
  s:{hi:['Calcula bien: aquí cada jugada cuenta.'],cap:['Táctica, amigo.','Lo tenía calculado.'],lost:['Interesante… muy interesante.','No esperaba esa jugada.'],
   win:['Ya lo he calculado todo.'],lose:['Me has pillado en mi propio terreno.'],endW:['Las combinaciones no perdonan.'],endL:['Me has superado en tácticas. Bravo.'],draw:['Tablas. Un buen duelo.']}},
 {id:'elena',n:'Elena',elo:1900,tag:'Estratega',c:'#00838f',sty:{dev:1},
  d:'Juego posicional: buenas casillas, peones sanos y planes largos.',
  bk:['d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5','d2d4 g8f6 c2c4 e7e6 g2g3 d7d5 f1g2','d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6','d2d4 d7d5 c2c4 e7e6 b1c3 g8f6','c2c4 e7e5'],
  s:{hi:['El ajedrez se gana con un buen plan, no con prisas.'],cap:['Todo según el plan.'],lost:['Hmm. Tendré que cambiar de plan.'],
   win:['Tu posición se va cerrando.'],lose:['Bien planteado. Muy bien.'],endW:['Un plan claro vale más que mil trucos.'],endL:['Tu plan ha sido mejor que el mío.'],draw:['Tablas: posición equilibrada.']}},
 {id:'victor',n:'Víctor',elo:2300,tag:'Maestro',c:'#212121',boss:1,sty:null,
  d:'El jefe final de la liga. Juega de todo y casi no falla.',
  bk:['e2e4 e7e5 g1f3 b8c6 f1b5','e2e4 c7c5 g1f3','d2d4 g8f6 c2c4','e2e4 c7c5','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6','d2d4 g8f6 c2c4 e7e6 b1c3 f8b4','d2d4 d7d5 c2c4 e7e6'],
  s:{hi:['Has llegado lejos. Veamos qué has aprendido.'],cap:['Correcto.'],lost:['Buena jugada. Muy buena.'],
   win:['Cuidado: aquí cada error se paga.'],lose:['Por fin, un rival de verdad.'],endW:['Sigue entrenando. Te espero aquí.'],endL:['Has ganado la liga. Eres el campeón de Cheesmaster.'],draw:['Tablas contra mí: eso dice mucho de ti.']}}];
const RIVM=Object.fromEntries(RIV.map(r=>[r.id,r]));
let rivOn=store.get('rivOn',false)&&!duo,rivSt=store.get('riv',null);
if(!rivSt||typeof rivSt!=='object'||!rivSt.r||typeof rivSt.r!=='object')rivSt={sel:null,r:{}};
const rivSave=()=>store.set('riv',rivSt);
const rivRec=R=>{const x=rivSt.r[R.id];return x&&typeof x==='object'?x:{w:0,d:0,l:0,c:0}};
const rivBeat=R=>rivRec(R).w>0;
const rivBeatN=()=>RIV.filter(rivBeat).length;
// abierto: el primero, el siguiente a uno vencido y los que no pasan de tu Elo
const rivOpen=i=>i===0||rivBeat(RIV[i-1])||(coach.elo!=null&&RIV[i].elo<=coach.elo);
function rivSel(){let i=RIV.findIndex(r=>r.id===rivSt.sel);if(i<0||!rivOpen(i)){i=RIV.findIndex((r,k)=>rivOpen(k)&&!rivBeat(r));if(i<0)i=RIV.length-1}return RIV[i]}
const rivGet=id=>RIVM[id]||ODDSM[id]||(String(id).startsWith('h:')?histR(id):cloneR(id));
const rivOf=()=>game&&game.riv?rivGet(game.riv):null;
function rivProf(R){const e=R.elo;if(R.ep&&sfState!=='failed')return{elo:Math.min(3190,e),lab:R.n,sf:1,sty:R.sty,ep:R.ep};if(e>=1320)return{elo:Math.min(3190,e),lab:R.n,sf:1,sty:R.sty,err:R.err||0};const H=PROF.filter(p=>!p.sf),b=H.reduce((x,p)=>Math.abs(p.elo-e)<Math.abs(x.elo-e)?p:x,H[0]);return Object.assign({},b,{sty:R.sty})}
// el rival juega sus aperturas mientras le sigas la línea
function rivBook(){const R=rivOf();if(!R)return null;if(R.tree)return cloneBook(R);if(game.start||moves.length>=16)return null;const h=moves.map(uci);
  const c=R.bk.map(l=>l.split(' ')).filter(l=>l.length>h.length&&h.every((u,i)=>l[i]===u)).map(l=>l[h.length]);
  return c.length?uciMove(c[Math.floor(Math.random()*c.length)]):null}
// con Stockfish: entre las 3 mejores jugadas, la que más le gusta si no es peor (25 centipeones como mucho)
function styPick(r,sty){
  if(!sty||!r||!r.lines||r.lines.length<2)return r;const u0=rUci(r),L=r.lines,l0=L.find(l=>l.u===u0),s0=l0?l0.s:Math.min(...L.map(l=>l.s));
  let best=null,bw=-1;for(const l of L){if(l.s<s0-25)continue;const m=uciMove(l.u);if(!m)continue;const w=styF(m,sty)+(l.u===u0?.5:0);if(w>bw){best=l;bw=w}}
  if(!best||best.u===u0)return r;const m=uciMove(best.u);return Object.assign({},r,{f:m.f,t:m.t,pr:m.pr||''})}
// frases: una cada poco, nunca encima de otra reciente
let rivMsg=null,rivMsgT=0;
function rivSay(k,force){const R=rivOf();if(!R||!R.s[k])return;const now=Date.now();if(!force&&rivMsg&&now-rivMsg.at<6000)return;
  const L=R.s[k];rivMsg={t:L[Math.floor(Math.random()*L.length)],at:now,k};clearTimeout(rivMsgT);
  rivMsgT=setTimeout(()=>{rivMsg=null;if(tab==='play'&&!act)renderBoard()},5200)}
function rivHook(m){// después de cada jugada de una partida contra un rival
  const R=rivOf();if(!R||over||!m)return;const rc=pc==='w'?'b':'w',byR=cOf(m.p)===rc,v=m.c?({q:9,r:5,b:3,n:3,p:1}[m.c.toLowerCase()]||0):0;
  if(game.d0==null)game.d0=withSaved(()=>{setPos(game.start||START_FEN);return capInfo().diff});const d=(rc==='w'?1:-1)*(capInfo().diff-game.d0);game.rv=game.rv||{};
  if(d>=3&&!game.rv.win){game.rv.win=1;rivSay('win',1);return}
  if(d<=-3&&!game.rv.lose){game.rv.lose=1;rivSay('lose',1);return}
  if(byR&&v>=3&&Math.random()<.6)rivSay('cap');else if(!byR&&v>=3&&Math.random()<.6)rivSay('lost')}
function rivResult(res,clean){// res desde tu punto de vista: w ganas, l pierdes, d tablas
  const R=rivOf();if(!R)return;const x=Object.assign({},rivRec(R)),first=res==='w'&&!x.w;x[res]=(x[res]||0)+1;if(res==='w'&&clean)x.c=(x.c||0)+1;rivSt.r[R.id]=x;
  const i=RIV.indexOf(R),oi=ODDS_R.indexOf(R);game.rivEnd={t:(L=>L[Math.floor(Math.random()*L.length)])(R.s[res==='w'?'endL':res==='l'?'endW':'draw']),next:first&&i>=0&&i<RIV.length-1?RIV[i+1].id:first&&oi>=0&&oi<ODDS_R.length-1?ODDS_R[oi+1].id:null,last:first&&i>=0&&i===RIV.length-1,lastT:first&&oi===ODDS_R.length-1?'¡Has ganado a Stockfish sin límite con solo un peón de ventaja!':''};
  if(game.rivEnd.next){if(oi>=0)rivSt.osel=game.rivEnd.next;else rivSt.sel=game.rivEnd.next}rivSave();clearTimeout(rivMsgT);rivMsg=null}
// ---------- el clon: una máquina con las aperturas, el nivel y el estilo de un jugador ----------
// Se saca de sus partidas: libro de aperturas (cada posición de sus 10 primeras jugadas con lo que jugó y cuántas veces),
// Elo medio, gustos (capturas, jaques, peones, dama pronto, cambios, ataque al rey, enroque) y, en tu clon, tu ritmo de errores graves.
let clones=store.get('clones',[]);if(!Array.isArray(clones))clones=[];clones=clones.filter(c=>c&&typeof c==='object'&&c.id&&c.tree);
const CLONE_MAX=6,saveClones=()=>store.set('clones',clones);
let clUI={site:store.get('clSite','lichess'),user:'',busy:false,err:'',msg:''};
const CL_COL=['#8e44ad','#16a085','#d35400','#2c3e50','#c0392b','#27ae60','#2980b9','#7f8c8d'];
const CL_TR={cap:'Le encanta capturar',chk:'Da muchos jaques',pawn:'Avanza mucho los peones',q:'Saca pronto la dama',trade:'Cambia piezas a menudo',att:'Va a por el rey',dev:'Enroca pronto',late:'Enroca tarde'};
// fase de la partida: final con poco material, apertura las 10 primeras jugadas, si no, medio juego
function phOf(ply){let np=0;for(const p of B)if(p&&!/[pk]/i.test(p))np+=VBV[p.toLowerCase()];return np<=26?'f':ply<20?'a':'m'}
const pzv=p=>p?VBV[p.toLowerCase()]:0;
// intercambio en una casilla: lo que gana el bando que mueve si empieza a capturar ahí con su pieza de menos valor (0 si no le conviene)
function seeAt(sq,d){if((d||0)>12)return 0;const L=legal().filter(m=>m.t===sq&&m.c&&m.rf==null);if(!L.length)return 0;
  const m=L.reduce((a,b)=>pzv(a.p)<=pzv(b.p)?a:b),g=pzv(m.c)+(m.pr?pzv(m.pr)-1:0);make(m);const r=g-seeAt(sq,(d||0)+1);unmake(m);return Math.max(0,r)}
// lo mejor que puede ganar ya el bando que mueve: material (capturas y coronaciones) y si tiene mate en una
function thrMax(){let g=0,mate=false,bm=null,mm=null;const op=T==='w'?'b':'w';
  for(const m of legal()){make(m);if(m.c||m.pr){const x=pzv(m.c)+(m.pr?pzv(m.pr)-1:0)-seeAt(m.t);if(x>g){g=x;bm=m}}if(!mate&&inCheck(op)&&!legal().length){mate=true;mm=m}unmake(m)}
  return{g,mate,m:mm||bm}}
// sus amenazas, una por jugada: mates en una y capturas o coronaciones que ganan al menos 2 (una pieza menor, la calidad…)
function thrList(){const op=T==='w'?'b':'w',L=legal(),M=new Map();
  for(const m of L){const k=m.f+'-'+m.t;make(m);let mate=inCheck(op)&&!legal().length,gain=0;
    if(!mate&&(m.c||m.pr))gain=pzv(m.c)+(m.pr?pzv(m.pr)-1:0)-seeAt(m.t);unmake(m);
    const o=M.get(k);if(mate){M.set(k,{f:m.f,t:m.t,k,kind:'mate',g:'mate',gain:99,san:san(m,L),p:m.p,c:m.c||''});continue}
    if(gain>=2&&(!o||o.gain<gain))M.set(k,{f:m.f,t:m.t,k,kind:'mat',g:'t'+m.t,gain,san:san(m,L),p:m.p,c:m.c||'',pr:m.pr||''})}
  return[...M.values()]}
function cloneFrom(gs,elo0){// gs: [{start,mv:[uci],me,elo,an?}]
  const tree={},S={n:0,cap:0,chk:0,pawn:0,q10:0,att:0,trade:0,cast:[],g:0},elos=[],ops={w:{},b:{}};let gr=0,own=0;const EPC={a:[0,0,0,0,0],m:[0,0,0,0,0],f:[0,0,0,0,0]};let epN=0;
  for(const g of gs){if(!g.mv||g.mv.length<8)continue;S.g++;if(g.elo)elos.push(g.elo);
    if(!g.start){const o=openingOf(g.mv.slice(0,8));if(o)ops[g.me][o]=(ops[g.me][o]||0)+1}
    withSaved(()=>{try{setPos(g.start||START_FEN)}catch(e){return}let n=0,cs=0;
      for(let i=0;i<g.mv.length;i++){const u=g.mv[i],m=uciMove(u);if(!m)break;const mine=T===g.me;
        if(mine&&g.an&&g.an.done&&g.an.ev[i]&&g.an.ev[i+1]){const e=g.an.ev,d=u===e[i].b?0:Math.max(0,Wp(cpOf(e[i].s))-Wp(cpOf(-e[i+1].s)));EPC[phOf(i)][d<2?0:d<5?1:d<10?2:d<15?3:4]++;epN++}
        if(mine&&i<20&&!g.start){const k=key(),t=tree[k]||(tree[k]={});t[u]=(t[u]||0)+1}
        if(mine&&i<80){n++;S.n++;const P=m.p.toLowerCase();
          if(m.c){S.cap++;if(VBV[m.c.toLowerCase()]===VBV[P]&&P!=='p')S.trade++}
          if(P==='p'&&i>=6)S.pawn++;if(P==='q'&&n<=10)S.q10++;if(P==='k'&&Math.abs(m.t-m.f)===2&&!cs)cs=n;
          make(m);if(inCheck(T))S.chk++;const k=B.indexOf(T==='w'?'K':'k');if(k>=0&&P!=='k'&&Math.max(Math.abs((k>>3)-(m.t>>3)),Math.abs((k&7)-(m.t&7)))<=2)S.att++;unmake(m)}
        make(m)}
      S.cast.push(cs||99)});
    if(g.an&&g.an.done){g.an.cls.forEach(c=>{if(c&&c.side===g.me){own++;if(c.c==='grave')gr++}})}}
  const r=x=>S.n?x/S.n:0,ca=S.cast.length?S.cast.slice().sort((a,b)=>a-b)[S.cast.length>>1]:99;
  const sty={};
  if(r(S.cap)>.24)sty.cap=2;else if(r(S.cap)>.2)sty.cap=1;
  if(r(S.chk)>.08)sty.chk=2;else if(r(S.chk)>.055)sty.chk=1;
  if(r(S.pawn)>.34)sty.pawn=2;else if(r(S.pawn)>.29)sty.pawn=1;
  if(S.g&&S.q10/S.g>=2)sty.q=2;else if(S.g&&S.q10/S.g>=1.2)sty.q=1;
  if(S.cap>=5&&S.trade/S.cap>=.3)sty.trade=1;
  if(r(S.att)>.18)sty.att=2;else if(r(S.att)>.13)sty.att=1;
  if(ca<=7)sty.dev=1;
  const tr=Object.keys(sty).map(k=>CL_TR[k]);if(ca>=14)tr.push(CL_TR.late);
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,2);
  // el libro, como mucho 900 posiciones (las más repetidas)
  let ks=Object.keys(tree);if(ks.length>900){ks.sort((a,b)=>Object.values(tree[b]).reduce((x,y)=>x+y,0)-Object.values(tree[a]).reduce((x,y)=>x+y,0));const T2={};ks.slice(0,900).forEach(k=>T2[k]=tree[k]);ks=T2}else ks=tree;
  const elo=elos.length?Math.round(elos.reduce((a,b)=>a+b,0)/elos.length):elo0||1200;
  return{tree:ks,sty,tr,op:{w:top(ops.w),b:top(ops.b)},elo:Math.max(400,Math.min(2800,elo)),ng:S.g,err:own>=30?Math.min(.12,gr/own):0,ep:epN>=60?EPC:null}}
// tu clon: se rehace cuando cambian tus partidas
let meClone=null,meCloneK='';
function myClone(){const gs=games.filter(g=>g.moves&&g.moves.length>=8),k=gs.length+':'+(gs[0]?gs[0].id:0)+':'+gs.filter(g=>g.an&&g.an.done).length;
  if(gs.length<3)return null;if(k===meCloneK&&meClone)return meClone;
  const c=cloneFrom(gs.map(g=>({start:g.start,mv:g.moves,me:g.pc,elo:null,an:g.an})),coach.elo!=null?coach.elo:1200);
  meClone=Object.assign(c,{id:'c:me',src:'me',user:'',n:'Tu clon',c:'#455a64'});meCloneK=k;return meClone}
const CL_S=(c)=>c.src==='me'?{hi:['Soy tu clon: tus aperturas, tu nivel y tus manías. A ver quién gana.'],cap:['Eso lo habrías hecho tú.','Te conozco: sabía que harías eso.'],lost:['Vaya… eso no lo hago nunca.'],
  win:['Así juegas tú cuando vas ganando.'],lose:['¿Desde cuándo juegas tan bien?'],endW:['Te he ganado con tus propias armas.'],endL:['Has superado a tu clon: has mejorado.'],draw:['Tablas. Lógico: somos iguales.']}
 :{hi:[`Soy el clon de ${c.user}: sus aperturas, su nivel y su estilo.`],cap:[`${c.user} también se la habría comido.`],lost:['Eso no salía en sus partidas.'],
  win:[`Así gana ${c.user}.`],lose:['Hmm, esto no lo tenía previsto.'],endW:[`Así juega ${c.user}.`],endL:[`Le has ganado al clon de ${c.user}. ¿Te atreves con el de verdad?`],draw:['Tablas. Bien defendido.']};
function cloneR(id){const c=id==='c:me'?myClone():clones.find(x=>x.id===id);if(!c)return null;
  return{id:c.id,n:c.n,elo:c.elo,tag:'Clon',c:c.c,sty:Object.keys(c.sty||{}).length?c.sty:null,tree:c.tree,err:c.err||0,clone:true,src:c.src,user:c.user,ng:c.ng,tr:c.tr||[],op:c.op||{w:[],b:[]},
    ep:c.ep||null,d:c.src==='me'?(c.ep?`Juega tus aperturas, con tu estilo y con tus fallos, sacados de ${c.ng} partidas tuyas.`:`Juega tus aperturas, a tu nivel (${c.elo} Elo) y con tu estilo, sacados de ${c.ng} partidas tuyas.`):`Juega las aperturas de ${c.user}, a su nivel (${c.elo} Elo) y con su estilo, sacados de sus ${c.ng} últimas partidas en ${SRCN[c.src]}.`,s:CL_S(c)}}
function cloneSel(){const ids=['c:me'].concat(clones.map(c=>c.id));const id=ids.includes(rivSt.csel)?rivSt.csel:null;return(id&&cloneR(id))||cloneR('c:me')||(clones[0]&&cloneR(clones[0].id))}
// libro del clon: lo que jugó en esa posición, con la misma frecuencia
function cloneBook(R){if(!R.tree||game.start||moves.length>=24)return null;const t=R.tree[key()];if(!t)return null;
  const E=Object.entries(t),tot=E.reduce((a,e)=>a+e[1],0);let x=Math.random()*tot;for(const[u,n]of E){x-=n;if(x<=0)return uciMove(u)}return uciMove(E[0][0])}
// tu clon: Stockfish a plena potencia elige entre sus 5 mejores jugadas la que pierde lo mismo que perderías tú, según cómo repartes
// tus jugadas (perfectas, pequeños fallos, errores y errores graves) en esa fase. Si le toca un error grave y ninguna de sus líneas lo es,
// deja algo colgando, como haría una persona.
const TW_LO=[0,2,5,10,15],TW_HI=[2,5,10,15,101];
function twinBin(ep){const ph=phOf(moves.length),C=ep[ph].reduce((a,b)=>a+b,0)>=15?ep[ph]:[0,1,2,3,4].map(j=>ep.a[j]+ep.m[j]+ep.f[j]);
  let x=Math.random()*C.reduce((a,b)=>a+b,0);for(let j=0;j<5;j++){x-=C[j];if(x<0)return j}return 0}
function hangPick(bin){const L=legal(),out=[],mt=[];
  for(const m of L){if(m.rf!=null)continue;const own=pzv(m.c)+(m.pr?pzv(m.pr)-1:0);make(m);const R=thrMax();unmake(m);
    if(R.mate){mt.push(m);continue}const net=R.g-own;if(bin===4?net>=3:net>=1&&net<=2)out.push(m)}
  const C=out.length?out:bin===4?mt:[];return C.length?C[Math.floor(Math.random()*C.length)]:null}
function twinPick(r,ep,sty){
  if(!r||!r.lines||!r.lines.length)return r;const bin=twinBin(ep);if(!bin)return sty?styPick(r,sty):r;
  const w0=Wp(cpOf(r.lines[0].s)),D=r.lines.map(l=>({u:l.u,d:w0-Wp(cpOf(l.s))})).filter(x=>x.d>0);
  let c=D.filter(x=>x.d>=TW_LO[bin]&&x.d<TW_HI[bin]);
  if(!c.length&&bin>=3){const h=hangPick(bin);if(h)return Object.assign({},r,{f:h.f,t:h.t,pr:h.pr||'',tw:bin})}
  if(!c.length)c=D.filter(x=>x.d<TW_HI[bin]).sort((a,b)=>b.d-a.d).slice(0,1);
  if(!c.length)return r;const m=uciMove(c[Math.floor(Math.random()*c.length)].u);return m?Object.assign({},r,{f:m.f,t:m.t,pr:m.pr||'',tw:bin}):r}
const PHN={a:'la apertura',m:'el medio juego',f:'el final'};
function epTxt(ep){const t=k=>ep[k].reduce((a,b)=>a+b,0),e=k=>ep[k][3]+ep[k][4],N=t('a')+t('m')+t('f'),E=e('a')+e('m')+e('f');if(!N)return'';
  const ph=['a','m','f'].filter(k=>t(k)>=15&&e(k)).sort((x,y)=>e(y)/t(y)-e(x)/t(x))[0];
  return E?`Se equivoca como tú: un error cada ${Math.max(1,Math.round(N/E))} jugadas${ph?`, sobre todo en ${PHN[ph]}`:''}.`:'Como tú, casi nunca comete errores.'}
// a veces, como el jugador, se equivoca: una de las otras líneas que pierde entre 0,8 y 4 peones
function errPick(r){if(!r||!r.lines||r.lines.length<2)return r;const s0=r.lines[0].s,c=r.lines.find(l=>s0-l.s>=80&&s0-l.s<=400);if(!c)return r;const m=uciMove(c.u);return m?Object.assign({},r,{f:m.f,t:m.t,pr:m.pr||''}):r}
async function cloneMake(){
  if(clUI.busy)return;const u=clUI.user.trim(),site=clUI.site;clUI.err='';clUI.msg='';
  if(!/^[\w-]{2,30}$/.test(u)){clUI.err=`Escribe el nombre de usuario de ${SRCN[site]}.`;render();return}
  clUI.busy=true;render();let list;
  try{list=site==='lichess'?await impLichess(u,30):await impChesscom(u,30)}
  catch(e){clUI.busy=false;clUI.err=e==='net'||typeof e!=='string'?`No se ha podido conectar con ${SRCN[site]}. `+(onPages?'Comprueba tu conexión.':'Esta versión no tiene acceso a internet: abre Cheesmaster en su web.'):e;render();return}
  const gs=[];for(const o of list){const mv=impGame(o);if(mv&&mv.length>=8)gs.push({start:o.start&&o.start.split(' ')[0]!==START_FEN.split(' ')[0]?o.start:null,mv,me:o.me,elo:o.me==='w'?o.welo:o.belo})}
  clUI.busy=false;if(gs.length<3){clUI.err=`Hacen falta al menos 3 partidas terminadas de «${escH(u)}» en ${SRCN[site]}.`;render();return}
  const c=cloneFrom(gs,1500),id='c:'+site+':'+u.toLowerCase(),old=clones.findIndex(x=>x.id===id);
  Object.assign(c,{id,src:site,user:String(list[0]&&(list[0].me==='w'?list[0].white:list[0].black)||u).replace(/[^\w-]/g,'').slice(0,30)||u,date:today()});c.n=c.user;c.c=CL_COL[parseInt(hashStr(id),36)%CL_COL.length];
  if(old>=0)clones.splice(old,1);clones.unshift(c);if(clones.length>CLONE_MAX)clones=clones.slice(0,CLONE_MAX);
  rivSt.csel=id;rivSave();saveClones();clUI.user='';clUI.msg=`Clon de ${c.user} listo: ${c.ng} partidas, ${c.elo} Elo.`;render()}
function cloneCard(){
  const me=myClone(),S=cloneSel(),all=(me?[cloneR('c:me')]:[]).concat(clones.map(c=>cloneR(c.id)));
  let h=`<div class="rhd"><b>Clones</b><span>juega contra un estilo</span></div>`;
  if(S){const x=rivRec(S),fo=L=>(L||[]).map(o=>`${o[0]} (${o[1]})`).join(', '),op=[S.op.w&&S.op.w.length?'Con blancas: '+fo(S.op.w)+'.':'',S.op.b&&S.op.b.length?'Con negras: '+fo(S.op.b)+'.':''].filter(Boolean);
    h+=`<div class="rsel">${rivAv(S,'rav-l')}<div><h3>${escH(S.n)} <small>${S.elo} Elo</small></h3><span class="rtag">${S.src==='me'?'Tu clon':'Clon · '+SRCN[S.src]}</span></div>
      <p class="rd">${escH(S.d)}</p>${S.tr.length?`<div class="cltr">${S.tr.map(t=>`<span>${t}</span>`).join('')}</div>`:'<div class="cltr"><span>Estilo equilibrado</span></div>'}${S.ep?`<p class="rd">${epTxt(S.ep)}</p>`:''}
      ${op.map(t=>`<p class="rd">${escH(t)}</p>`).join('')}${x.w+x.d+x.l?`<p class="rd">Contra ${escH(S.n)}: ${pl2(x.w,'victoria','victorias')}, ${pl2(x.d,'empate','empates')} y ${pl2(x.l,'derrota','derrotas')}.</p>`:''}</div>
      <button class="btn pri wide" data-a="rivgo">Jugar contra ${S.src==='me'?'tu clon':'el clon de '+escH(S.n)}</button>`}
  else h+=`<p class="note">Juega o importa al menos 3 partidas y aquí aparecerá <b>tu clon</b>: una máquina que juega tus aperturas, a tu nivel y con tu estilo.</p>`;
  if(all.length>1||(all.length===1&&S&&all[0].id!==S.id)){h+=`<div class="cllist">`;for(const R of all)h+=`<div class="clrow${S&&R.id===S.id?' on':''}"><button class="clpick" data-a="clsel" data-id="${escH(R.id)}">${rivAv(R,'')}<span><b>${escH(R.n)}</b><small>${R.elo} Elo · ${R.src==='me'?'tus partidas':SRCN[R.src]}</small></span></button>${R.src==='me'?'':`<button class="chip" data-a="cldel" data-id="${escH(R.id)}" aria-label="Borrar el clon de ${escH(R.n)}">Borrar</button>`}</div>`;h+='</div>'}
  h+=`<div class="clnew"><p class="lab">Clonar a otro jugador</p><div class="seg">${[['lichess','Lichess'],['chesscom','Chess.com']].map(([k,t])=>`<button data-a="clsite" data-v="${k}" class="${clUI.site===k?'on':''}">${t}</button>`).join('')}</div>
    <input id="clUser" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Usuario de ${SRCN[clUI.site]}" aria-label="Usuario de ${SRCN[clUI.site]} al que clonar"><div class="lact"><button class="btn" data-a="clgo"${clUI.busy?' disabled':''}>${clUI.busy?'Leyendo sus partidas…':'Crear el clon'}</button></div>
    ${clUI.err?`<p class="warn">${clUI.err}</p>`:''}${clUI.msg?`<p class="ln okt">${escH(clUI.msg)}</p>`:''}
    <p class="note">Lee sus 30 últimas partidas públicas y guarda solo el resumen en este navegador.</p></div>`;
  return h}
// ---------- torneo de rivales: suizo a 5 rondas, tú y siete rivales de tu nivel ----------
// En cada ronda juegas tu partida; las demás se resuelven solas según el Elo (con un 20 % de tablas y algo de ventaja para blancas).
let tour=store.get('tour',null),tourH=store.get('tourH',[]),tourPend=null,tourQ=false;
if(tour&&(typeof tour!=='object'||!Array.isArray(tour.p)||tour.p.length!==8))tour=null;if(!Array.isArray(tourH))tourH=[];
const TOUR_R=5,tourSave=()=>{store.set('tour',tour);store.set('tourH',tourH)},fmtPts=x=>String(x).replace('.',','),ptsL=x=>fmtPts(x)+(x===1?' punto':' puntos');
function tourNew(){const me=coach.elo!=null?coach.elo:1200,cand=[],mc=myClone();
  if(mc)cand.push({id:'c:me',n:'Tu clon',elo:mc.elo,c:mc.c});
  for(const c of clones)cand.push({id:c.id,n:c.n,elo:c.elo,c:c.c});
  const pick=cand.slice(0,1),rest=cand.slice(1).concat(RIV.map(R=>({id:R.id,n:R.n,elo:R.elo,c:R.c,boss:R.boss||0}))).sort((a,b)=>Math.abs(a.elo-me)-Math.abs(b.elo-me));
  for(const x of rest){if(pick.length>=7)break;if(!pick.some(y=>y.id===x.id))pick.push(x)}
  tour={id:Date.now(),date:today(),round:1,p:[{id:'me',n:'Tú',elo:me,c:'#2f6fed'}].concat(pick).map(x=>Object.assign({},x,{pts:0,opp:[],cols:[],res:[]})),rounds:[],pairs:null,done:false};
  tourPair();tourSave()}
function tourPair(){const T=tour,ord=T.p.map((_,i)=>i).sort((a,b)=>T.p[b].pts-T.p[a].pts||T.p[b].elo-T.p[a].elo),used=new Set(),res=[];
  const bt=allow=>{const a=ord.find(i=>!used.has(i));if(a===undefined)return true;used.add(a);
    for(const b of ord){if(used.has(b)||(!allow&&T.p[a].opp.includes(b)))continue;used.add(b);res.push([a,b]);if(bt(allow))return true;res.pop();used.delete(b)}
    used.delete(a);return false};
  if(!bt(false)){used.clear();res.length=0;bt(true)}
  const nw=i=>T.p[i].cols.filter(c=>c==='w').length,last=i=>T.p[i].cols[T.p[i].cols.length-1];
  T.pairs=res.map(([a,b])=>{const aw=nw(a)<nw(b)||(nw(a)===nw(b)&&(last(a)==='b'&&last(b)!=='b'||last(a)===last(b)&&Math.random()<.5));return aw?{w:a,b,r:null}:{w:b,b:a,r:null}})}
const tourMy=()=>tour&&tour.pairs?tour.pairs.find(x=>x.w===0||x.b===0):null;
function tourSim(x){const W=tour.p[x.w],K=tour.p[x.b],E=1/(1+Math.pow(10,(K.elo-W.elo-35)/400)),d=.2,pw=Math.max(.02,E-d/2),r=Math.random();x.r=r<pw?'1-0':r<pw+d?'½':'0-1'}
const tourBuch=i=>tour.p[i].opp.reduce((a,o)=>a+tour.p[o].pts,0);
const tourStand=()=>tour.p.map((_,i)=>i).sort((a,b)=>tour.p[b].pts-tour.p[a].pts||tourBuch(b)-tourBuch(a)||tour.p[b].elo-tour.p[a].elo);
function tourApply(){const T=tour;for(const x of T.pairs){if(!x.r)tourSim(x);const w=T.p[x.w],b=T.p[x.b],sw=x.r==='1-0'?1:x.r==='½'?.5:0;
    w.pts+=sw;b.pts+=1-sw;w.opp.push(x.b);b.opp.push(x.w);w.cols.push('w');b.cols.push('b');w.res.push(sw);b.res.push(1-sw)}
  T.rounds.push(T.pairs);T.pairs=null;
  if(T.round>=TOUR_R){T.done=true;T.place=tourStand().indexOf(0)+1;rpgGain(T.place===1?120:T.place<=3?80:50,'Torneo terminado');tourH.unshift({date:T.date,place:T.place,pts:T.p[0].pts,n:T.p.length});tourH=tourH.slice(0,10)}
  else{T.round++;tourPair()}}
// tu partida de la ronda ha terminado (res desde tu punto de vista)
function tourResult(res){const x=tourMy();if(!x)return null;const r=tour.round,meW=x.w===0;x.r=res==='d'?'½':(res==='w')===meW?'1-0':'0-1';
  tourApply();tourSave();const pos=tourStand().indexOf(0)+1;return{round:r,res,pos,pts:tour.p[0].pts,done:tour.done}}
// ¿hay una partida del torneo empezada? (en el tablero o guardada para retomarla)
function tourHalf(){if(!tour||tour.done)return false;if(tab==='play'&&!act&&game)return!!(game.tour===tour.round&&(game.tourId==null||game.tourId===tour.id)&&!over&&!game.saved&&moves.length>(game.base||0));
  const c=store.get('cur',null);return!!(c&&c.g&&c.g.tour===tour.round&&(c.g.tourId==null||c.g.tourId===tour.id)&&Array.isArray(c.mv)&&c.mv.length)}
let tourLeaveT=0;
// antes de empezar otra partida: la primera vez avisa; la segunda, la ronda cuenta como derrota
function tourLeave(){if(!tourHalf())return true;
  if(Date.now()-tourLeaveT>8000){tourLeaveT=Date.now();toast(`Tienes a medias la ronda ${tour.round} del torneo: si empiezas otra partida, la pierdes. Vuelve a pulsar para confirmarlo.`);return false}
  tourLeaveT=0;const r=tour.round;store.set('cur',null);if(tab==='play'&&!act&&game&&game.tour===r){cancel();over='Te has rendido. Gana la máquina.';recordGame()}if(!(game&&game.tourEnd)&&tour&&!tour.done&&tour.round===r)tourResult('l');
  toast(`Ronda ${r} del torneo: cuenta como derrota.`);return true}
function tourPlay(){const x=tourMy();if(!x)return;const oi=x.w===0?x.b:x.w,O=tour.p[oi];tourPend={round:tour.round,opp:O.id,snap:O,col:x.w===0?'w':'b'};
  rivOn=true;duo=false;store.set('rivOn',true);store.set('duo',false);newGame();window.scrollTo({top:0,behavior:'smooth'})}
const TROPHY=c=>`<svg class="troph" viewBox="0 0 64 64" aria-hidden="true"><path d="M20 8h24v14c0 9-5 16-12 16s-12-7-12-16z" fill="${c}"/><path d="M20 12H10c0 9 4 14 11 15M44 12h10c0 9-4 14-11 15" fill="none" stroke="${c}" stroke-width="4"/><rect x="29" y="37" width="6" height="10" fill="${c}"/><rect x="20" y="47" width="24" height="7" rx="2" fill="${c}"/></svg>`;
function tourTable(){const st=tourStand();return `<table class="ttab"><thead><tr><th>#</th><th>Jugador</th><th>Elo</th><th>Ptos.</th><th title="Desempate: suma de los puntos de tus rivales">Des.</th></tr></thead><tbody>${st.map((i,k)=>{const P=tour.p[i];
  return `<tr class="${i===0?'me':''}"><td>${k+1}</td><td><span class="tn">${i===0?'':rivAv(P,'rav-s')}<b>${escH(P.n)}</b></span><span class="tr">${P.res.map(r=>`<i class="${r===1?'w':r===0?'l':'d'}">${r===1?'1':r===0?'0':'½'}</i>`).join('')}</span></td><td>${P.elo}</td><td><b>${fmtPts(P.pts)}</b></td><td>${fmtPts(tourBuch(i))}</td></tr>`}).join('')}</tbody></table>`}
function tourCard(){
  const hist=tourH.length?`<p class="lab" style="margin-top:14px">Tus torneos</p><p class="rd">${tourH.slice(0,5).map(h=>`${h.date.split('-').reverse().slice(0,2).join('/')}: ${h.place}.º (${fmtPts(h.pts)} ptos.)`).join(' · ')}</p>`:'';
  if(!tour)return `<div class="rhd"><b>Torneo de rivales</b><span>suizo a ${TOUR_R} rondas</span></div>
    <p class="rd">Tú y siete rivales de tu nivel${myClone()?', con tu clon entre ellos':''}. En cada ronda juegas tu partida; las demás se juegan solas según el Elo de cada uno. Al final, clasificación y trofeo.</p>
    <button class="btn pri wide" data-a="tournew" style="margin-top:12px">Empezar un torneo</button>${hist}`;
  let h=`<div class="rhd"><b>Torneo de rivales</b><span>${tour.done?'terminado':`ronda ${tour.round} de ${TOUR_R}`}</span></div>`;
  if(tour.done){const pl=tour.place,col=pl===1?'#d4af37':pl===2?'#a9b1b8':pl===3?'#c17f3b':null;
    h+=`<div class="tfin">${col?TROPHY(col):''}<p><b>${pl===1?'¡Campeón del torneo!':pl<=3?`¡Podio! Has quedado ${pl}.º`:`Has quedado ${pl}.º de ${tour.p.length}`}</b><br><span class="sub">${fmtPts(tour.p[0].pts)} de ${TOUR_R} puntos</span></p></div>`+tourTable()+
      `<div class="lact">${btn('tournew','Nuevo torneo',1)}${btn('tourclose','Cerrar')}</div>`}
  else{const x=tourMy(),oi=x?(x.w===0?x.b:x.w):-1,O=oi>=0?tour.p[oi]:null;
    if(O)h+=`<div class="rsel">${rivAv(O,'rav-l')}<div><h3>Ronda ${tour.round}: contra ${escH(O.n)} <small>${O.elo} Elo</small></h3><span class="rtag">Juegas con ${x.w===0?'blancas':'negras'}</span></div></div>
      ${tourHalf()?`<p class="rd">Tu partida de esta ronda está a medias${tab==='play'&&!act?' en el tablero':`: la retomas en «Jugar»`}.</p>`:`<button class="btn pri wide" data-a="tourgo">Jugar la ronda ${tour.round}</button>`}`;
    h+=tourTable()+`<div class="cardrow" style="margin-top:8px"><button class="chip" data-a="tourquit">${tourQ?'Pulsa otra vez para abandonar':'Abandonar el torneo'}</button></div>`}
  return h+hist}
// ---------- partidas con ventaja: Stockfish sin límite, pero empieza sin algunas piezas ----------
const ODDS=[['qr','la dama y una torre','Sin dama ni torre'],['q','la dama','Sin dama'],['rn','una torre y un caballo','Sin torre ni caballo'],['r','una torre','Sin torre'],['n','un caballo','Sin caballo'],['p','un peón','Sin peón']];
const ODDS_R=ODDS.map(([k,l,t],i)=>({id:'odds:'+k,n:'Stockfish',elo:3190,tag:t,c:'#1b1b1b',boss:1,sty:null,bk:[],odds:k,lab:l,
  d:`Stockfish al máximo, pero empieza sin ${l}. Si le ganas, la ventaja baja a la siguiente.`,
  s:{hi:[`Te doy ${l} de ventaja. Aun así, pienso ganar.`],cap:['Una pieza menos de diferencia.','La ventaja se te va escapando.'],lost:['Bien cambiado: así se aprovecha una ventaja.'],
   win:['Tanta ventaja y ya la has perdido.'],lose:['Así se juega con ventaja: cambia piezas y simplifica.'],endW:['Con ventaja también hay que saber ganar. Repasa la partida.'],
   endL:['¡Me has ganado! La próxima vez, con menos ventaja.'],draw:['Tablas. Con tanta ventaja, se podía ganar.']}}));
const ODDSM=Object.fromEntries(ODDS_R.map(r=>[r.id,r]));
const oddsBeat=i=>rivRec(ODDS_R[i]).w>0,oddsOpen=i=>i===0||oddsBeat(i-1);
function oddsSel(){let i=ODDS_R.findIndex(r=>r.id===rivSt.osel);if(i<0||!oddsOpen(i)){i=ODDS_R.findIndex((r,k)=>oddsOpen(k)&&!oddsBeat(k));if(i<0)i=ODDS_R.length-1}return ODDS_R[i]}
// posición inicial sin las piezas de la máquina (color mc): torre y caballo del flanco de dama, peón f
const ODDS_SQ={q:['d8','d1'],r:['a8','a1'],n:['b8','b1'],p:['f7','f2']};
function oddsFen(k,mc){const b=START_FEN.split(' ')[0].split('/').map(r=>r.replace(/\d/g,d=>'1'.repeat(+d)).split(''));let cs='KQkq';
  for(const x of k){const sq=ODDS_SQ[x][mc==='b'?0:1],c='abcdefgh'.indexOf(sq[0]),r=8-+sq[1];b[r][c]='1';if(x==='r')cs=cs.replace(mc==='b'?'q':'Q','')}
  return b.map(r=>r.join('').replace(/1+/g,m=>m.length)).join('/')+` w ${cs||'-'} - 0 1`}
const oddsMiss=(k,mc)=>{const L=k.split('').map(x=>`${{q:'la dama',r:'la torre',n:'el caballo',p:'el peón'}[x]}${mc?` de ${ODDS_SQ[x][mc==='b'?0:1]}`:''}`);return(L.length>1?'Le faltan ':'Le falta ')+(L.length>1?L.slice(0,-1).join(', ')+' y '+L[L.length-1]:L[0])};
function oddsCard(){
  const S=oddsSel(),i=ODDS_R.indexOf(S),x=rivRec(S),mc=cfgPc==='r'?null:cfgPc==='w'?'b':'w',n=ODDS_R.filter((r,k)=>oddsBeat(k)).length;
  let h=`<div class="rhd"><b>Con ventaja</b><span>${n} de ${ODDS_R.length} superadas</span></div>
    <div class="rsel">${rivAv(S,'rav-l')}<div><h3>Stockfish <small>sin límite</small></h3><span class="rtag">${S.tag}</span></div>
    <p class="rd">${S.d}</p><p class="rd">${oddsMiss(S.odds,mc)}.</p><p class="rd"><b>Consejo:</b> con ventaja, cambia piezas (no peones): cuantas menos queden, más pesa la diferencia.</p>
    ${x.w+x.d+x.l?`<p class="rd">Así: ${pl2(x.w,'victoria','victorias')}, ${pl2(x.d,'empate','empates')} y ${pl2(x.l,'derrota','derrotas')}.</p>`:''}</div>
    <button class="btn pri wide" data-a="rivgo">Jugar este reto</button><div class="olist">`;
  ODDS_R.forEach((R,k)=>{const op=oddsOpen(k),r=rivRec(R),mk=r.c?'★':r.w?'✓':'';
    h+=`<button data-a="osel" data-id="${R.id}" class="${R===S?'on':''}"${op?'':' disabled'} aria-label="${R.tag}${op?'':', bloqueada'}${r.w?', superada':''}"><span>${R.tag}</span>${mk?`<b class="omk">${mk}</b>`:''}</button>`});
  return h+`</div><p class="note" style="margin:0 0 14px">Empiezas con ${ODDS[0][1]} de ventaja; cada victoria te sube a un reto más difícil. No cuenta para tu Elo.</p>`}
const rivName=()=>{const R=rivOf();return R?R.n:'La máquina'};
const rivOver=t=>{const R=rivOf();if(!R||!t)return t;const n=/^Tu /.test(R.n)?'t'+R.n.slice(1):R.n;return t.replace('Gana la máquina','Gana '+n).replace('¡A la máquina se le acabó el tiempo!',`¡A ${n} se le acabó el tiempo!`)};
const rivAv=(R,cl)=>`<i class="rav${cl?' '+cl:''}${R.boss?' boss':''}" style="background:${R.c}" aria-hidden="true">${R.n[0]}</i>`;
function rivCard(){const tb=['clon','odds','tour'].includes(rivSt.tab)?rivSt.tab:'liga';
  return `<div class="seg" id="segRivT" style="margin-bottom:12px"><button data-a="rivtab" data-v="liga" class="${tb==='liga'?'on':''}">Liga</button><button data-a="rivtab" data-v="clon" class="${tb==='clon'?'on':''}">Clones</button><button data-a="rivtab" data-v="odds" class="${tb==='odds'?'on':''}">Ventaja</button><button data-a="rivtab" data-v="tour" class="${tb==='tour'?'on':''}">Torneo</button></div>`+(tb==='clon'?cloneCard():tb==='odds'?oddsCard():tb==='tour'?tourCard():leagueCard())}
function leagueCard(){
  const S=rivSel(),n=rivBeatN(),x=rivRec(S),i=RIV.indexOf(S);
  let h=`<div class="rhd"><b>Liga de rivales</b><span>${n} de ${RIV.length} vencidos</span></div>
    <div class="rsel">${rivAv(S,'rav-l')}<div><h3>${S.n} <small>${S.elo} Elo</small></h3><span class="rtag">${S.tag}</span></div>
    <p class="rq">«${S.s.hi[0]}»</p><p class="rd">${S.d}</p>${x.w+x.d+x.l?`<p class="rd">Contra ${S.n}: ${pl2(x.w,'victoria','victorias')}, ${pl2(x.d,'empate','empates')} y ${pl2(x.l,'derrota','derrotas')}.</p>`:''}</div>
    <button class="btn pri wide" data-a="rivgo">Jugar contra ${S.n}</button>
    <div class="rlist">`;
  RIV.forEach((R,k)=>{const op=rivOpen(k),r=rivRec(R),mk=r.c?'★':r.w?'✓':'';
    h+=`<button data-a="rivsel" data-id="${R.id}" class="${R===S?'on':''}"${op?'':' disabled'} ><span class="vh">${R.n} ${R.elo} Elo${op?'':', bloqueado'}${r.c?', vencido sin ayudas':r.w?', vencido':''}</span>${rivAv(R,'')}${mk?`<span class="rmk" aria-hidden="true">${mk}</span>`:''}${op?'':'<svg class="rlk" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor"/></svg>'}<span aria-hidden="true">${R.n}</span><small aria-hidden="true">${R.elo}</small></button>`});
  h+=`</div><p class="note" style="margin:0 0 14px">Gana a un rival para desbloquear el siguiente. ✓ vencido · ★ vencido sin pistas ni deshacer. Los rivales hasta tu Elo están abiertos desde el principio.</p>`;
  return h}
const isDuo=()=>!act&&!!(game&&game.duo);
const colN=c=>c==='w'?'blancas':'negras';
const boardBottom=()=>act&&act.type==='amz'&&act.me?act.me:isDuo()&&!duoRot&&tab==='play'?'w':pc;
const liveOn=()=>live&&!gameExam&&!act&&!(game&&(game.duo||game.var||game.jefe));
// ---------- piensa como tu rival: antes de cada jugada de la máquina, adivinas cuál será ----------
let ant=store.get('antMode',false)&&!live,antWait=false,antMsg=null,antRec=store.get('antRec',{best:0,n:0});
if(!antRec||typeof antRec!=='object')antRec={best:0,n:0};
const antOn=()=>ant&&!gameExam&&!act&&!!game&&!game.duo&&!!game.ant;
const ANT_C=[['jaque','Jaques'],['captura','Capturas'],['amenaza','Amenazas'],['tranquila','Tranquilas']];
const antNew=()=>({n:0,ok:0,st:0,best:0,c:{jaque:[0,0],captura:[0,0],amenaza:[0,0],tranquila:[0,0]},miss:[]});
function antGuess(m){// tu predicción: no se juega, se guarda y la máquina mueve
  if(!game||!game.ant)return;game.antG=uci(m);antWait=false;sel=-1;promo=null;antMsg=null;engineMove()}
function antSkip(){if(!antWait)return;antWait=false;game.antG=null;antMsg={skip:1};engineMove()}
// la jugada real de la máquina (antes de hacerla): qué tipo es y si la habías adivinado
function antJudge(m){const A=game&&game.ant;if(!A||game.antG===undefined)return;const g=game.antG;game.antG=undefined;if(g==null)return;
  const L=legal(),gm=uciMove(g),gs=gm?san(gm,L):g,rs=san(m,L),mine=x=>B[x]&&cOf(B[x])===pc,bef=vbDanger().filter(d=>mine(d.s)).map(d=>d.s);
  make(m);const chk=inCheck(T),thr=vbDanger().some(d=>mine(d.s)&&!bef.includes(d.s));unmake(m);
  const cat=chk?'jaque':m.c?'captura':thr?'amenaza':'tranquila',ok=g===uci(m);
  A.n++;A.c[cat][1]++;if(ok){A.ok++;A.c[cat][0]++;A.st++;A.best=Math.max(A.best,A.st)}else{A.st=0;A.miss.unshift({s:rs,cat});A.miss=A.miss.slice(0,4)}
  antMsg={ok,g:gs,r:rs,cat}}
function antFinish(){const A=game.ant;if(!A||game.antDone||A.n<3)return;game.antDone=true;const p=Math.round(100*A.ok/A.n);A.pct=p;A.first=!antRec.n;A.rec=p>(antRec.best||0);A.prev=antRec.best||0;
  antRec={best:Math.max(antRec.best||0,p),n:(antRec.n||0)+1};store.set('antRec',antRec)}
function antBox(){const A=game.ant,pc0=x=>x[1]?Math.round(100*x[0]/x[1]):null,CN={jaque:'jaque',captura:'captura',amenaza:'amenaza',tranquila:'tranquila'};
  let x=`<div class="qtop"><span class="qname">Anticipa</span><div class="qmeter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${A.n?Math.round(100*A.ok/A.n):0}" aria-label="Aciertos"><i style="width:${A.n?Math.round(100*A.ok/A.n):0}%"></i></div><b class="qpct">${A.n?Math.round(100*A.ok/A.n)+'%':'—'}</b>
    <div class="qstats"><span><b>${A.ok}</b> de ${A.n}</span><span><b>${A.st}</b> racha</span><span><b>${A.best}</b> mejor racha</span></div></div>`;
  if(over&&A.n>=3){const R=ANT_C.filter(([k])=>A.c[k][1]).map(([k,t])=>[k,t,pc0(A.c[k])]);const worst=R.filter(r=>A.c[r[0]][1]>=2).sort((a,b)=>a[2]-b[2])[0];
    x+=`<p class="qfb"><b>Tu radar de amenazas</b>${A.pct!=null?` · ${A.pct} %${A.first?'':A.rec?` <b class="up">¡Récord! (antes ${A.prev} %)</b>`:` · tu récord: ${A.prev} %`}`:''}</p><div class="antr">${R.map(([k,t,p])=>`<div><span>${t}</span><span class="antb"><i style="width:${p}%"></i></span><b>${A.c[k][0]}/${A.c[k][1]}</b></div>`).join('')}</div>`+
      (worst&&worst[2]<60?`<p class="qfb">Lo que más se te escapa: <b>${{jaque:'los jaques',captura:'las capturas',amenaza:'las amenazas',tranquila:'las jugadas tranquilas'}[worst[0]]}</b>. Antes de mover, pregúntate qué ${{jaque:'jaques',captura:'capturas',amenaza:'amenazas',tranquila:'planes'}[worst[0]]} tiene tu rival.</p>`:'<p class="qfb">Buen radar: ves venir casi todo.</p>')}
  else if(over)x+='<p class="qfb">Partida terminada.</p>';
  else if(antWait)x+=`<p class="qfb"><b>¿Qué jugará ${rivOf()?rivOf().n:'la máquina'}?</b> Haz su jugada en el tablero (mueves las ${colN(T)}).</p><div class="cardrow"><button class="chip" data-a="antskip">No lo sé</button></div>`;
  else if(antMsg&&antMsg.skip)x+='<p class="qfb">Sin predicción esta vez.</p>';
  else if(antMsg)x+=`<p class="qfb">${antMsg.ok?`<b class="up">¡Leído!</b> Jugó <b>${antMsg.r}</b>, como dijiste.`:`Jugó <b>${antMsg.r}</b> <span class="sub">(${CN[antMsg.cat]})</span>; tú dijiste <b>${antMsg.g}</b>.`}</p>`;
  else x+='<p class="qfb">Haz tu jugada. Después, antes de que mueva tu rival, adivina qué jugará.</p>';
  if(!over&&A.miss.length&&!antWait)x+=`<p class="sub" style="margin:4px 0 0">Se te escaparon: ${A.miss.map(m=>`${m.s} (${CN[m.cat]})`).join(', ')}</p>`;
  return x}
const liveOpts=()=>sfState==='ready'?{sf:true,elo:0,ms:sfVer==='wasm'?300:450,mpv:1}:{d:30,ms:300,noise:0};
const rUci=r=>r?sqn(r.f)+sqn(r.t)+(r.pr?r.pr.toLowerCase():''):null;
// mientras piensas, Stockfish ya analiza la posición: así la valoración sale al instante
function livePreStart(){
  if(!liveOn()||over||T!==pc||busy)return;const k=key(),st=snap();livePre={k};
  think(liveOpts(),r=>{if(livePre&&livePre.k===k&&r)livePre={k,best:rUci(r),s:r.s}},st)}
function liveJudge(before,k,played,next){
  const after=snap();busy=true;liveMsg={wait:1};render();
  const fin=(sb,best)=>think(liveOpts(),r=>{
    const sa=r?-r.s:sb,drop=played===best?0:Math.max(0,Wp(cpOf(sb))-Wp(cpOf(sa)));
    const wb=Wp(cpOf(sb)),wa=Wp(cpOf(sa));
    // si la partida ya estaba decidida (y lo sigue), la nota no dice nada: sin puntos ni racha
    const nl=withSaved(()=>{setPos(before.fen);return legal().length});
    const c=nl<=1?'forz':wb<5&&wa<5?'dec':played===best?'mejor':wb>95&&wa>95?'dec':drop>=15?'grave':drop>=10?'error':drop>=5?'impre':'';
    let cc=c;
    // ¡brillante!: la mejor jugada y además un sacrificio (pierdes material tras la respuesta) sin estropear la posición
    if(c==='mejor'&&r&&r.lines&&r.lines[0]&&r.lines[0].pv.length>=1&&wa>=45&&wb<92){
      const mb=withSaved(()=>{setPos(before.fen);return matFor(pc)});
      const m2=withSaved(()=>{setPos(after.fen);for(const u of r.lines[0].pv.slice(0,2)){const x=uciMove(u);if(!x)break;make(x)}return matFor(pc)});
      if(m2-mb<=-2)cc='brillante'}
    const lm=moves[moves.length-1];if(lm&&cOf(lm.p)===pc)lm.mark=cc;
    if(lm&&cOf(lm.p)===pc)lm.qa=Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*drop)-3.1669));
    if(game&&game.q){qRecalc();game.q.last=QPTS[cc]}
    const bs=best&&played!==best&&c?withSaved(()=>{setPos(before.fen);const mm=uciMove(best);return mm?san(mm,legal()):''}):'';
    liveMsg={c:cc,san:lm?lm.san:'',best:bs};busy=false;render();next()},after);
  if(livePre&&livePre.k===k&&livePre.best)fin(livePre.s,livePre.best);
  else think(liveOpts(),r=>fin(r?r.s:0,rUci(r)),before)}
function bookMove(){
  const rb=repBook();if(rb)return rb;
  if(VR>=4||moves.length>=12||(game&&game.start))return null;
  const h=moves.map(uci);
  const c=LES.filter(l=>!l.fen&&l.g!=='Mates famosos'&&l.mv.length>h.length&&h.every((u,i)=>l.mv[i][0]===u)).map(l=>l.mv[h.length][0]);
  return c.length?uciMove(c[Math.floor(Math.random()*c.length)]):null}
function engineMove(){
  if(isDuo())return;
  busy=true;const P=varProf(gameProf()),t0=Date.now();
  if(P.sf&&sfState==='loading'){sfBoot();sfWait=engineMove;render();return}
  render();
  // Stockfish calibra UCI_Elo con un reloj de 60 s + 0,6 s por jugada: le damos ese mismo reloj
  if(game&&game.sfc==null)game.sfc=60000;
  const me=pc==='w'?'b':'w';
  // Con el Elo limitado, Stockfish decide su jugada al llegar a la profundidad 1+nivel (como mucho unas 12 jugadas), que alcanza
  // en una fracción de segundo: pensar más no cambia su fuerza, así que le ponemos un tope para que no haga esperar.
  // (en 2800 necesita profundidad ~19, que no alcanza rápido: ahí se mantiene su reloj sin tope)
  const cap=P.elo>=3190?2500:P.elo>=2800?0:P.elo>=2500?2000:P.elo>=2300?1200:700;
  let lv=P.sf?(sfState==='ready'?{sf:true,elo:P.elo>=3190?0:P.elo,clock:Math.max(1500,Math.round(game?game.sfc:60000)),cap,mpv:P.sty||P.err?3:1}:FALLBACK):P;
  if(clk){// con reloj real: Stockfish recibe los dos relojes; el resto piensa menos si va justo
    const mine=Math.max(100,Math.round(clkRem(me))),his=Math.max(100,Math.round(clkRem(pc)));
    if(lv.sf)lv={sf:true,elo:lv.elo,wt:me==='w'?mine:his,bt:me==='b'?mine:his,inc:clk.inc,cap,mpv:lv.mpv};
    else lv=Object.assign({},lv,{ms:Math.max(80,Math.min(lv.ms,mine/40+clk.inc*.6))})}
  if(P.ep&&lv.sf)lv={sf:true,elo:0,ms:clk?Math.max(150,Math.min(450,clkRem(me)/40)):450,mpv:5};
  const bk=P.elo<3190?(rivBook()||bookMove()):null;
  if(bk){later(()=>{busy=false;antJudge(bk);applyMove(bk);render();livePreStart()},clk?Math.min(500,clkRem(me)/20):500);return}
  think(lv,r=>{
    if(lv.clock&&game)game.sfc=game.sfc+600-(Date.now()-t0);
    if(lv.sf&&P.ep)r=twinPick(r,P.ep,P.sty);else if(lv.sf&&P.sty)r=styPick(r,P.sty);
    if(lv.sf&&P.err&&Math.random()<P.err)r=errPick(r);
    const go=()=>{busy=false;if(!r){render();return}if(!r.h&&!r.tw){evalW=T==='w'?r.s:-r.s;evSkip=true}const m=findMove(r);if(m){antJudge(m);applyMove(m)}render();livePreStart()};
    const wait=clk?0:Math.max(0,350-(Date.now()-t0));wait?later(go,wait):go()})}
function askHint(){
  if(busy||over||T!==pc||act)return;busy=true;sel=-1;if(game)game.aids=true;render();
  think(sfState==='ready'&&VR<2?{sf:true,elo:0,ms:1500}:{d:40,ms:2200,noise:0},r=>{busy=false;if(r){const m=findMove(r);if(m){hint={m,san:san(m,legal()),s:r.s,d:r.d,sf:r.sf};evalW=T==='w'?r.s:-r.s}}render()})}
function undo(){undo0();if(!act&&game&&!over)evalBg()}
function undo0(){
  if(clk)return;
  if(isDuo()){cancel();const m=moves.pop();if(!m){render();return}keys.pop();unmake(m);pc=T;over=null;hint=null;sel=-1;promo=null;render();return}
  cancel();antWait=false;antMsg=null;if(game)game.antG=undefined;if(!moves.length){render();return}
  if(game)game.aids=true;
  do{const m=moves.pop();keys.pop();unmake(m)}while(moves.length&&T!==pc);
  over=null;hint=null;sel=-1;promo=null;liveMsg=null;livePre=null;qRecalc();if(game&&game.q)game.q.last=0;render();if(T!==pc)engineMove();else livePreStart()}

// ---------- lección guiada ----------
function startLine(i,back){
  cancel();clk=null;const L=LES[i];loadStart(L.fen);pc=L.side;
  act={type:'line',li:i,step:0,note:L.intro,wrong:false,back:back||null};render();lineAuto()}
function lineAuto(){
  const L=LES[act.li];if(act.step>=L.mv.length||T===pc)return;
  busy=true;render();
  later(()=>{busy=false;const m=uciMove(L.mv[act.step][0]);if(m)lineDone(m);else render()},850)}
function lineDone(m){
  const L=LES[act.li];applyMove(m);act.note=L.mv[act.step][1];act.step++;act.wrong=false;
  if(act.step>=L.mv.length){doneLines[L.t]=1;saveLines();hoyAdd('learn');if(act.back){const tp=topicOf(act.back[0],act.back[1]);if(tp.tipo==='lecciones'&&tp.les.every(t=>doneLines[t])){prog.t[tp.id]=1;saveProg()}}}
  render();lineAuto()}
const lineExpected=()=>{const L=LES[act.li];return act.step<L.mv.length?uciMove(L.mv[act.step][0]):null};

// ---------- ejercicios, exámenes y desafíos ----------
function startEx(o){cancel();clk=null;act=Object.assign({type:'ej',i:0,res:[]},o);exLoad(0)}
function exLoad(i){
  cancel();act.i=i;const e=act.list[i];loadStart(e.fen);
  pc=e.om?(T==='w'?'b':'w'):T;
  Object.assign(act,{k:0,alt:false,altOk:null,tries:0,hinted:false,shown:false,st:e.om?'intro':'ask',msg:'',delta:null,rated:act.kind==='reto'&&(act.norate||act.puz.id in pst.seen)});
  render();
  if(e.om)later(()=>{const m=uciMove(e.om);if(m)applyMove(m);act.st='ask';render()},act.kind==='rush'?380:750)}
// ---------- contrarreloj de desafíos ----------
// 3 minutos, fuera al tercer fallo. Empieza fácil y cada acierto sube la dificultad. No cambia tu Elo de problemas.
const RUSH_MS=180000,RUSH_LIVES=3;
let rushRec=Object.assign({best:0,n:0,hist:[]},store.get('rush',{}));
// la dificultad sube por la lista ordenada de fácil a difícil: cada acierto avanza un 4,5 % de los desafíos
let RS=null;
function rushPick(R){RS=RS||PUZ.slice().sort((a,b)=>a.r-b.r);const used=new Set(R.used),c=Math.round(Math.min(.97,.02+R.score*.045)*(RS.length-1));
  for(let w=6;;w*=2){const L=RS.slice(Math.max(0,c-w),c+w+1).filter(p=>!used.has(p.id));if(L.length||w>RS.length)return L.length?L[Math.floor(Math.random()*L.length)]:RS[c]}}
function startRush(){tab='reto';setHash('desafios');const R={t0:Date.now(),score:0,miss:0,fails:[],used:[],end:null,flash:''};
  const p=rushPick(R);R.used.push(p.id);startEx({kind:'rush',list:[puzToEx(p)],puz:p,rush:R})}
function rushNext(){const R=act.rush,p=rushPick(R);R.used.push(p.id);act.puz=p;act.list.push(puzToEx(p));exLoad(act.list.length-1)}
function rushHit(){const R=act.rush;R.score++;R.flash='ok';act.st='wait';render();
  later(()=>{if(!act||act.rush!==R||R.end)return;R.flash='';rushNext()},380)}
function rushMiss(e){const R=act.rush;R.miss++;R.fails.push(act.puz.id);R.flash='bad';act.st='wait';
  const m=uciMove(e.sol[act.k*2]);hint=m?{m}:null;render();
  later(()=>{hint=null;if(!act||act.rush!==R||R.end)return;R.flash='';if(R.miss>=RUSH_LIVES)rushEnd('fallos');else rushNext()},1300)}
function rushEnd(why){const R=act.rush;if(R.end)return;R.end=why;cancel();busy=false;hint=null;act.st='end';
  R.newBest=R.score>rushRec.best;rushRec.best=Math.max(rushRec.best,R.score);rushRec.n++;rushRec.hist.unshift({d:today(),s:R.score});rushRec.hist=rushRec.hist.slice(0,10);
  store.set('rush',rushRec);sfx('end');render()}
setInterval(()=>{if(!act||act.kind!=='rush'||act.rush.end)return;const left=RUSH_MS-(Date.now()-act.rush.t0),el=$('rushT');
  if(el){el.textContent=fmtClk(left);el.classList.toggle('low',left<20000)}if(left<=0)rushEnd('tiempo')},100);
function rushPanel(){
  const R=act.rush,e=act.list[act.i];
  if(R.end){let x=`<p class="lg">Contrarreloj</p><h2>${R.end==='tiempo'?'¡Tiempo!':'Tres fallos'}</h2><div class="rushbig"><b>${R.score}</b><span>${R.score===1?'desafío resuelto':'desafíos resueltos'}</span></div>`;
    x+=R.newBest&&R.score>0?`<p class="okm">¡Nuevo récord personal!</p>`:`<p class="sub">Tu récord: ${rushRec.best}.</p>`;
    if(R.fails.length)x+=`<p class="lab" style="margin-top:12px">Los que fallaste, para intentarlos con calma</p><div class="chips">${R.fails.map(id=>{const p=PUZ.find(q=>q.id===id);return p?`<button class="chip" data-a="rushf" data-id="${id}">Dificultad ${p.r}</button>`:''}).join('')}</div>`;
    return x+`<div class="lact" style="margin-top:12px">${btn('rush','Otra vez',1)}${btn('rushx','Volver a los desafíos')}</div>`}
  const left=Math.max(0,RUSH_MS-(Date.now()-R.t0));
  let x=`<div class="rushh"><div><p class="lg">Contrarreloj</p><b id="rushT" class="rusht${left<20000?' low':''}">${fmtClk(left)}</b></div><div class="rushs"><b>${R.score}</b><span>resueltos</span></div></div>`;
  x+=`<div class="lives" aria-label="Fallos: ${R.miss} de ${RUSH_LIVES}">${[0,1,2].map(i=>`<span class="${i<R.miss?'x':''}">${i<R.miss?'✗':'●'}</span>`).join('')}</div>`;
  const N=mateOf(e);
  x+=R.flash==='bad'?`<p class="warn">✗ Fallo. La buena era la de la flecha.</p>`:R.flash==='ok'?`<p class="okm">✓ ¡Bien!</p>`:act.st==='intro'?`<p class="ask">Mira la jugada del rival…</p>`:`<p class="ask">${pc==='w'?'Juegan las blancas':'Juegan las negras'}${N?`: mate en ${N}`:''}.</p>`;
  return x+`<p class="sub">Desafío ${R.used.length} · dificultad ${e.r}</p><div class="lact">${btn('rushx','Abandonar')}</div>`}

// ---------- mazmorra: torre de 10 pisos de desafíos ----------
// Cada piso es un problema; eliges puerta (sendero o pasadizo, más difícil pero con cofre). 3 vidas; un fallo quita una
// y pasas al siguiente piso. Cofres con objetos: poción (cura), pergamino (señala la pieza) y escudo (para un fallo).
// En el piso 10 espera el guardián. No cambia tu Elo de problemas.
const MAZ_F=10,MAZ_HP=3,MAZ_IT={poc:['Poción','Recupera una vida.','♥'],pis:['Pergamino','Señala qué pieza hay que mover.','✎'],esc:['Escudo','Para el próximo fallo: puedes volver a intentarlo.','⛨']};
let mazRec=Object.assign({best:0,wins:0,n:0,hist:[]},store.get('maz',{}));
const mazSave=()=>store.set('maz',mazRec);
const mazBase=()=>Math.max(550,Math.min(2000,(pst.n>=5?pst.r:1000)-250));
function mazTarget(M,f,hard){return M.base+(f-1)*55+(hard?160:0)+(f>=MAZ_F?220:0)}
function mazPick(M,r,avoidTh){
  const used=new Set(M.used);let pool=PUZ.filter(p=>!used.has(p.id)&&!(avoidTh&&p.th[0]===avoidTh));if(pool.length<20)pool=PUZ.filter(p=>!used.has(p.id));
  const fresh=pool.filter(p=>!(p.id in pst.seen));if(fresh.length>=8)pool=fresh;
  pool=pool.slice().sort((a,b)=>Math.abs(a.r-r)-Math.abs(b.r-r));const L=pool.slice(0,6);return L[Math.floor(Math.random()*L.length)]}
const mazTh=p=>{const t=p.th[0]||'';return t.startsWith('mate')?'Mate':THN[t]||'Táctica'};
function mazDoors(M){
  if(M.f>=MAZ_F){const p=mazPick(M,mazTarget(M,M.f,false));M.doors=[{p,boss:1}]}
  else{const a=mazPick(M,mazTarget(M,M.f,false)),b=mazPick(M,mazTarget(M,M.f,true),a&&a.th[0]);M.doors=[{p:a},{p:b,hard:1}]}
  M.st='door'}
function startMaz(){
  tab='reto';setHash('desafios');cancel();clk=null;
  const M={f:1,hp:MAZ_HP,inv:{poc:0,pis:1,esc:0},log:[],used:[],base:mazBase(),st:'door',doors:null,chest:null,msg:'',t0:Date.now()};
  const g=RIV.slice().sort((a,b)=>Math.abs(a.elo-mazTarget(M,MAZ_F))-Math.abs(b.elo-mazTarget(M,MAZ_F)))[0];M.guard=g&&g.id;
  mazDoors(M);loadStart();pc='w';act={type:'ej',kind:'maz',list:[],i:0,res:[],maz:M,st:'door'};render()}
function mazEnter(k){
  const M=act&&act.maz;if(!M||M.st!=='door')return;const D=M.doors[k];if(!D||!D.p)return;
  M.cur=D;M.used.push(D.p.id);M.st='play';M.msg='';act.puz=D.p;act.list.push(puzToEx(D.p));exLoad(act.list.length-1)}
function mazHit(){
  const M=act.maz;M.log[M.f-1]='ok';sfx('ok');act.st='wait';
  const boss=M.cur&&M.cur.boss,x=rpgGain(boss?0:12+(M.cur.hard?6:0),'Piso de la mazmorra',1);M.xp=(M.xp||0)+x;
  hoyAdd('puz',act.puz);rpgEv('puz');
  if(boss)return mazEnd(true);
  M.msg=M.cur.hard?'¡Pasadizo superado! Te ganas un cofre.':'¡Piso superado!';
  const chest=M.cur.hard||M.f%3===0;M.f++;
  if(chest){const K=Object.keys(MAZ_IT).filter(k=>!(k==='poc'&&M.hp>=MAZ_HP&&M.inv.poc>=1));const a=K.splice(Math.floor(Math.random()*K.length),1)[0],b=K[Math.floor(Math.random()*K.length)];M.chest=[a,b];M.st='chest'}
  else mazDoors(M);
  render()}
function mazMiss(e){
  const M=act.maz;sel=-1;
  if(M.inv.esc>0){M.inv.esc--;M.msg='⛨ El escudo para el golpe. Inténtalo otra vez.';sfx('bad');render();return}
  M.hp--;M.log[M.f-1]='x';M.msg='✗ Te alcanza: pierdes una vida. La buena era la de la flecha.';act.st='wait';sfx('bad');
  const m=uciMove(e.sol[act.k*2]);hint=m?{m}:null;render();
  later(()=>{hint=null;if(!act||act.maz!==M)return;if(M.hp<=0)return mazEnd(false);
    if(M.cur&&M.cur.boss){M.msg='El guardián resiste. Sigue intentándolo mientras te queden vidas.';const p=mazPick(M,mazTarget(M,MAZ_F));M.doors=[{p,boss:1}];mazEnter(0);return}
    M.f++;mazDoors(M);render()},1500)}
function mazItem(k){
  const M=act&&act.maz;if(!M||!M.inv[k])return;
  if(k==='poc'){if(M.hp>=MAZ_HP){toast('Ya tienes todas las vidas.');return}M.inv.poc--;M.hp++;M.msg='♥ Recuperas una vida.';sfx('ok');render();return}
  if(k==='pis'){if(M.st!=='play'||act.st!=='ask'){toast('Úsalo cuando estés resolviendo un piso.');return}const e=act.list[act.i],m=act.alt?null:uciMove(e.sol[act.k*2]);if(!m)return;M.inv.pis--;hint={m,only:true};M.msg='✎ El pergamino señala la pieza que hay que mover.';render();return}
  if(k==='esc')toast('El escudo se usa solo: para tu próximo fallo.')}
function mazPickChest(k){const M=act&&act.maz;if(!M||M.st!=='chest'||!M.chest.includes(k))return;M.inv[k]++;M.chest=null;M.msg=`Guardas: ${MAZ_IT[k][0].toLowerCase()}.`;mazDoors(M);render()}
function mazEnd(win){
  const M=act.maz;if(M.st==='end')return;M.st='end';M.win=win;act.st='end';cancel();busy=false;hint=null;
  const cleared=M.log.filter(x=>x==='ok').length,reach=win?MAZ_F:M.f-1;
  M.newBest=reach>mazRec.best;mazRec.best=Math.max(mazRec.best,reach);mazRec.n++;M.first=win&&!mazRec.wins;if(win)mazRec.wins++;
  mazRec.hist.unshift({d:today(),f:reach,w:win?1:0});mazRec.hist=mazRec.hist.slice(0,10);mazSave();rpgEv('ser');
  if(win){M.xp=(M.xp||0)+rpgGain(150,'Torre conquistada');if(M.first&&rpg){rpg.q.push({k:'maz'});rpgSave()}}
  sfx(win?'win':'end');render()}
function mazTower(M){
  let x='<ol class="mzt" aria-label="Pisos de la torre">';
  for(let f=MAZ_F;f>=1;f--){const s=M.log[f-1],cur=f===M.f&&M.st!=='end';
    x+=`<li class="${s==='ok'?'ok':s==='x'?'x':''}${cur?' cur':''}${f===MAZ_F?' boss':''}"><span>${f===MAZ_F?'♛':f}</span><span class="vh">${f===MAZ_F?'guardián':'piso '+f}${s==='ok'?', superado':s==='x'?', fallado':cur?', estás aquí':''}</span></li>`}
  return x+'</ol>'}
function mazPanel(){
  const M=act.maz,G=M.guard&&RIVM[M.guard];
  const hearts=`<div class="mzh" role="img" aria-label="Vidas: ${M.hp} de ${MAZ_HP}">${[0,1,2].map(i=>`<span class="${i<M.hp?'':'off'}">♥</span>`).join('')}</div>`;
  const inv=`<div class="mzi">${Object.entries(MAZ_IT).map(([k,[n,d,ic]])=>`<button class="mzit${M.inv[k]?'':' none'}" data-a="mazit" data-v="${k}" title="${d}"${M.inv[k]?'':' aria-disabled="true"'}><b aria-hidden="true">${ic}</b>${n}<small>×${M.inv[k]}</small></button>`).join('')}</div>`;
  let x=`<div class="mzhead"><div><p class="lg">Mazmorra</p><h2>${M.st==='end'?(M.win?'¡Torre conquistada!':'Has caído'):M.f>=MAZ_F?'El guardián':'Piso '+M.f+' de '+MAZ_F}</h2></div>${hearts}</div><div class="mzwrap">${mazTower(M)}<div class="mzmain">`;
  if(M.msg)x+=`<p class="mzmsg ${/^✗/.test(M.msg)?'bad':'good'}">${M.msg}</p>`;
  if(M.st==='end'){
    const reach=M.win?MAZ_F:M.f-1;
    x+=M.win?`<p>Has superado los diez pisos${G?` y vencido a ${G.n}, ${RIV_F[G.id]?'la guardiana':'el guardián'} de la torre`:''}.</p>${M.first?`<p class="okm">Recompensa: título «${rpgGi()?'Señora':'Señor'} de la Torre» y marco Torre.</p>`:''}`:`<p>Llegaste hasta el piso ${reach+1}.</p>`;
    x+=`<p class="sub">${M.newBest&&reach>0?'¡Nuevo récord!':`Tu récord: piso ${mazRec.best}${mazRec.wins?` · ${pl2(mazRec.wins,'torre conquistada','torres conquistadas')}`:''}`}${M.xp&&rpgOn?` · +${M.xp} XP`:''}</p>`;
    return x+`</div></div><div class="lact" style="margin-top:12px">${btn('maz','Otra vez',1)}${btn('mazx','Volver a los desafíos')}</div>`}
  if(M.st==='door'){
    if(M.doors[0].boss)x+=`<p class="ask">${G?`${rivAv(G,'')} `:''}${G?`${G.n} guarda la cima.`:'El guardián te espera.'} Un problema más difícil: si fallas, pierdes una vida y lo intentas con otro.</p><div class="mzdoors">${mzDoor(M.doors[0],0)}</div>`;
    else x+=`<p class="ask">Elige puerta.</p><div class="mzdoors">${M.doors.map((D,i)=>mzDoor(D,i)).join('')}</div>`}
  else if(M.st==='chest')x+=`<p class="ask">Un cofre. Elige un objeto:</p><div class="mzdoors">${M.chest.map(k=>`<button class="mzdoor" data-a="mazch" data-v="${k}"><b aria-hidden="true">${MAZ_IT[k][2]}</b><span>${MAZ_IT[k][0]}<small>${MAZ_IT[k][1]}</small></span></button>`).join('')}</div>`;
  else{const e=act.list[act.i],N=mateOf(e);
    x+=act.st==='intro'?`<p class="ask">Mira la jugada del rival…</p>`:act.st==='ask'?`<p class="ask">${pc==='w'?'Juegan las blancas':'Juegan las negras'}${N?`: mate en ${N}`:''}.</p>`:'';
    x+=`<p class="sub">${M.cur&&M.cur.boss?'Guardián':M.cur&&M.cur.hard?'Pasadizo':'Sendero'} · ${mazTh(act.puz)} · dificultad ${e.r}</p>`}
  return x+`</div></div>${M.st==='end'?'':inv}<div class="lact">${btn('mazx','Abandonar')}</div>`}
function mzDoor(D,i){const p=D.p,st=D.boss?'★★★':D.hard?'★★':'★';
  return `<button class="mzdoor${D.hard?' hard':''}${D.boss?' boss':''}" data-a="mazd" data-v="${i}"><b aria-hidden="true">${D.boss?'♛':D.hard?'⚿':'⛩'}</b><span>${D.boss?'La cima':D.hard?'Pasadizo oscuro':'Sendero'}<small>${mazTh(p)} · dificultad ${p.r}${D.hard?' · cofre seguro':''}</small></span><i aria-hidden="true">${st}</i></button>`}

function exMove(m){
  const e=act.list[act.i];if(act.st!=='ask')return;
  const u=uci(m),N=mateOf(e);
  const acc=act.alt?[]:(e.acc?(e.acc[act.k]||[]):[e.sol[act.k*2]].concat(act.k===0&&e.ok1?e.ok1:[]));
  make(m);const nl=legal().length,mates=!nl&&inCheck(T),stale=!nl&&!inCheck(T);unmake(m);
  let good=acc.includes(u)||(N>0&&mates)||(act.kind==='est'&&mates);
  if(N>0&&!mates&&act.k>=N-1)good=false;
  if(!good){
    if(act.kind==='rush'){sel=-1;rushMiss(e);return}
    if(act.kind==='maz'){mazMiss(e);return}
    if(act.kind==='est'&&e.alt&&(e.alt[act.k]||[]).includes(u)){sel=-1;act.msg=e.obj==='draw'?'Esa también hace tablas, pero el estudio busca otra jugada. Prueba otra vez.':'Esa también gana, pero el estudio busca una jugada más precisa. Prueba otra vez.';render();return}
    act.tries++;sel=-1;
    act.msg=stale?'¡Eso es ahogado! El rey rival no está en jaque pero no puede moverse: serían tablas.':(N&&mates===false&&acc.includes(u)?'Buena idea, pero así ya no hay mate a tiempo.':'Esa no es la mejor jugada.');
    if(act.kind==='trp'&&e.trap===u)act.msg='¡Has caído en la trampa! '+e.why;
    if(act.tries===1){exFail();if(act.kind==='reto'&&act.delta!=null)act.msg+=` Solo puntúa el primer intento, pero sigue: resolverlo te enseña y cuenta para tu objetivo del día.`}
    if(act.kind==='repaso')srMark(e,false);
    if(act.kind==='examen'){act.st='bad';act.res[act.i]=false;hint={m:uciMove(e.sol[act.k*2])||m};}
    render();return}
  const main=!act.alt&&u===e.sol[act.k*2];if(!main)act.alt=true;
  // otra jugada que también gana (comprobada con Stockfish): el desafío queda resuelto
  const other=!main&&act.k===0&&e.ok1&&e.ok1.includes(u)?(()=>{const sm=uciMove(e.sol[0]);return sm?san(sm,legal()):'?'})():null;
  applyMove(m);act.k++;act.msg='';
  if(other&&!mates){act.altOk=other;return exSolved()}
  if(mates||(!N&&act.k*2>=e.sol.length))return exSolved();
  busy=true;render();
  const rep=main?e.sol[act.k*2-1]:null;
  if(rep)later(()=>{busy=false;const r=uciMove(rep);if(r)applyMove(r);render()},act.kind==='rush'?350:650);
  else think({d:5,ms:500,noise:0},r=>{busy=false;const mm=r&&findMove(r);if(mm)applyMove(mm);render()})}
function exFail(){
  if(act.kind==='reto'&&!act.rated&&!act.hinted)rate(false);
}
function exSolved(){
  if(act.kind==='rush'){busy=false;rushHit();return}
  if(act.kind==='maz'){busy=false;mazHit();return}
  act.st='ok';busy=false;const clean=act.tries===0&&!act.shown;
  if(act.kind==='est')estDone();
  if(act.kind==='trp')trpDone();
  if(act.kind==='examen')act.res[act.i]=clean;
  if(act.kind==='tema'){act.res[act.i]=act.res[act.i]||clean||'r';if(act.list.every((_,j)=>act.res[j])){prog.t[act.topic]=1;saveProg()}}
  if(act.kind==='reto'){rpgEv('puz');if(!act.rated&&!act.hinted&&!act.shown)rate(true);if(act.daily){pst.day=today();savePst()}hoyAdd('puz',act.puz)}
  else if(['repaso','tema','examen'].includes(act.kind))hoyAdd('learn');
  if(act.kind==='repaso')srMark(act.list[act.i],clean&&!act.hinted);
  render()}
function exShow(){
  const e=act.list[act.i];if(act.st!=='ask'&&act.st!=='bad')return;
  if(act.kind==='reto'&&!act.rated)rate(false);
  act.shown=true;act.msg='';
  if(act.kind==='repaso')srMark(e,false);
  if(act.tries>0)hoyAdd(act.kind==='reto'?'puz':'learn',act.puz);
  if(act.alt){act.st='ok';render();return}
  act.st='play';render();
  const step=()=>{if(act.k*2>=e.sol.length||!legal().length){act.st='ok';render();return}
    const m=uciMove(e.sol[act.k*2]);if(m)applyMove(m);act.k++;render();
    if(act.k*2-1<e.sol.length&&legal().length)later(()=>{const r=uciMove(e.sol[act.k*2-1]);if(r)applyMove(r);render();later(step,800)},800);else{act.st='ok';render()}};
  later(step,500)}
function rate(win){
  const p=act.puz,r0=pst.r,rep0=pst.seen[p.id]===1;act.rated=true;const E=1/(1+Math.pow(10,(p.r-pst.r)/400)),K=pst.n<10?60:pst.n<30?40:24;
  const d=Math.round(K*((win?1:0)-E));pst.r=Math.max(400,pst.r+d);pst.n++;
  if(win){pst.ok++;pst.st++;pst.best=Math.max(pst.best,pst.st)}else pst.st=0;
  pst.seen[p.id]=win?1:-1;pst.hist.unshift({id:p.id,w:win?1:0,d,r:p.r});pst.hist=pst.hist.slice(0,12);savePst();act.delta=d;if(win)act.xp=rpgPuz(p,r0,rep0)}
const matchTh=(p,th)=>th==='all'||(th==='mate'?p.th.some(t=>t.startsWith('mate')):p.th.includes(th));
function puzToEx(p){return{fen:p.fen,om:p.om,sol:p.sol,th:p.th,r:p.r,ok1:p.ok1}}
function pickPuz(){
  let pool=PUZ.filter(p=>!(p.id in pst.seen)&&matchTh(p,retoTh));if(pool.length<3)pool=PUZ.filter(p=>matchTh(p,retoTh));if(!pool.length)pool=PUZ;
  for(let w=80;;w*=1.5){const c=pool.filter(p=>Math.abs(p.r-pst.r)<=w);if(c.length>=4||w>2500)return(c.length?c:pool)[Math.floor(Math.random()*(c.length?c:pool).length)]}}
function dailyPuz(){
  const s=today();let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;
  const pool=PUZ.filter(p=>p.r>=900&&p.r<=1700);const L=pool.length?pool:PUZ;return L[h%L.length]}
function startReto(daily){
  tab='reto';setHash('desafios');const p=daily?dailyPuz():pickPuz();if(!p){act=null;render();return}
  startEx({kind:'reto',list:[puzToEx(p)],puz:p,daily:!!daily})}
function startTopic(n,id){
  const tp=topicOf(n,id);if(!tp||tp.prox)return;tab='ruta';setHash('ruta');
  if(tp.tipo==='ej')startEx({kind:'tema',list:tp.ej,topic:id,level:n,tp});
  else if(tp.tipo==='lecciones'){const t=tp.les.find(t=>!doneLines[t])||tp.les[0];startLine(lineIdx(t),[n,id])}
  else if(tp.tipo==='practica'){cancel();loadStart(tp.fen);pc=T;act={type:'prac',topic:id,level:n,tp,n:0,st:'ask',msg:''};render()}}
function startExam(n){
  const lv=LEVELS.find(l=>l.n===n),E=lv.examen;tab='ruta';setHash('ruta');
  let lo=E.rango[0],hi=E.rango[1],pool=[];
  for(let i=0;i<6&&pool.length<E.de;i++){pool=PUZ.filter(p=>p.r>=lo&&p.r<=hi&&(!E.temas||p.th.some(t=>E.temas.includes(t))));lo-=60;hi+=60}
  pool=pool.slice().sort(()=>Math.random()-.5).slice(0,E.de);
  startEx({kind:'examen',list:pool.map(puzToEx),level:n,min:Math.min(E.min,Math.ceil(pool.length*.75))})}

// ---------- práctica contra la máquina ----------
function myMaterial(){let s=0;for(const p of B)if(p&&cOf(p)===pc&&p.toLowerCase()!=='k'&&p.toLowerCase()!=='p')s++;return s}
function pracMove(m){
  if(act.st!=='ask')return;
  const tp=act.tp,goal=tp.goal||'mate',had=myMaterial(),Q=pc==='w'?'Q':'q',Pn=pc==='w'?'P':'p',Qr=pc==='w'?'q':'Q';
  applyMove(m);act.n++;
  const fin=(ok,msg)=>{act.st=ok?'ok':'bad';act.msg=msg||'';if(ok){prog.t[act.topic]=1;saveProg();hoyAdd('learn')}render()};
  const ahog='¡Ahogado! El rey rival no podía moverse pero no estaba en jaque: tablas.';
  if(goal==='mate'){
    if(over&&over.indexOf('Has ganado')>=0)return fin(true);
    if(over)return fin(false,over.indexOf('ahogado')>=0?ahog:over);
    if(act.n>=tp.max)return fin(false,`Has llegado al límite de ${tp.max} jugadas sin dar mate.`)}
  else if(goal==='corona'){
    if(over)return fin(over.indexOf('Has ganado')>=0,over.indexOf('ahogado')>=0?ahog:over);
    if(act.n>=tp.max&&!m.pr)return fin(false,`Has llegado al límite de ${tp.max} jugadas sin coronar.`)}
  else if(goal==='tablas'){
    if(over)return fin(over.indexOf('Tablas')===0,over);
    if(act.n>=tp.max)return fin(true)}
  busy=true;render();
  const go=r=>{busy=false;const mm=r&&findMove(r);if(mm)applyMove(mm);
    if(goal==='mate'){if(myMaterial()<had)return fin(false,'El rey rival se ha comido tu pieza. ¡Mantenla siempre protegida!');if(over)return fin(false,over)}
    else if(goal==='corona'){const q=B.includes(Q);
      if(m.pr)return q?fin(true):fin(false,'Has coronado, pero el rey rival se ha comido la dama nueva.');
      if(!B.includes(Pn))return fin(false,'El rey rival se ha comido tu peón: tablas.');if(over)return fin(false,over)}
    else if(goal==='tablas'){if(B.includes(Qr))return fin(false,'El peón ha coronado. Para aguantar, ponte delante del peón y toma la oposición.');if(over)return fin(over.indexOf('Tablas')===0,over)}
    render()};
  think(sfState==='ready'?{sf:true,elo:0,ms:300}:{d:6,ms:600,noise:0},go)}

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

// ---------- escuela de finales ----------
const FIN=/*FIN*/@@FIN@@/*FINFIN*/;
const FIN_LV=['Básico','Intermedio','Avanzado','Experto'];
const FIN_OF={kq:'dama',kr:'torre',kp:'peon',kpd:'peon-def',lucena:'lucena',philidor:'philidor'};
let finP=store.get('fin',{}),rutaV=['fin','estr'].includes(store.get('rutaV','niv'))?store.get('rutaV'):'niv';
const saveFin=()=>store.set('fin',finP);
const finStars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const finThr=F=>F.thr||(F.goal==='tablas'?250:200);
const FIN_AHOG='¡Ahogado! El rey rival no podía moverse pero no estaba en jaque: tablas. Deja siempre una casilla libre al rey rival hasta el jaque final.';
function finNext(id){const i=FIN.findIndex(f=>f.id===id);return FIN[i+1]||null}
function startFin(id,pi){
  const F=FIN.find(f=>f.id===id);if(!F)return;
  cancel();clk=null;tab='ruta';rutaV='fin';store.set('rutaV',rutaV);setHash('finales');
  const p=finP[id]||{};
  if(pi==null||pi<0||pi>=F.pos.length){pi=Math.floor(Math.random()*F.pos.length);if(F.pos.length>1&&pi===p.last)pi=(pi+1)%F.pos.length}
  p.last=pi;finP[id]=p;saveFin();
  loadStart(F.pos[pi].fen);pc=T;
  act={type:'fin',F,id,pi,n:0,err:0,hints:0,st:'ask',msg:'',pend:null,conf:0,stars:0,undo:false,mat0:myMaterial(),techOpen:!p.s};
  render()}
// ¿la jugada del usuario ha tirado la victoria (o las tablas)? r: búsqueda de Stockfish para el rival
function finBad(r){
  if(!r||!r.sf||!r.d)return false;const F=act.F,u=-r.s;
  return F.goal==='tablas'?u<=-finThr(F):u<finThr(F)}
function finWhy(r,mm){
  const F=act.F,rs=mm?`<b>${san(mm,legal())}</b>`:'',u=r?-r.s:0;
  if(F.goal==='tablas')return `Así se pierde: la máquina responde ${rs} y ya gana.`;
  if(mm&&mm.c)return `Así ya no se gana: la máquina responde ${rs} y se come tu ${NAME[mm.c.toLowerCase()]}.`;
  if(u<=-200)return `Así ya no se gana, y encima la máquina queda mejor: responde ${rs}.`;
  return `Así ya no se gana: con la mejor defensa (${rs}) la posición queda en tablas.`}
function finMove(m){
  if(act.st!=='ask')return;
  const F=act.F,goal=F.goal;
  applyMove(m);act.n++;act.lastPr=!!m.pr;
  if(over){
    if(goal==='tablas')return finEnd(over.indexOf('Tablas')===0,over);
    if(over.indexOf('Has ganado')>=0)return finEnd(true);
    return finEnd(false,over.indexOf('ahogado')>=0?FIN_AHOG:over,true)}
  if(goal==='mate'&&act.n>=F.max)return finEnd(false,`Has llegado al límite de ${F.max} jugadas sin dar mate.`);
  if(goal==='corona'&&act.n>=F.max&&!m.pr)return finEnd(false,`Has llegado al límite de ${F.max} jugadas sin coronar.`);
  if(goal==='tablas'&&act.n>=F.max)return finEnd(true);
  finReply()}
function finReply(){
  busy=true;render();
  const me=act,ask=ms=>think(sfState==='ready'?{sf:true,elo:0,ms}:{d:6,ms:600,noise:0},go);
  const go=r=>{
    if(act!==me)return;
    const b=finBad(r);
    if(b&&!act.conf){act.conf=1;ask(1500);return}
    act.conf=0;busy=false;
    const mm=r&&findMove(r);
    if(b){act.err++;act.st='warn';act.pend=mm||null;act.msg=finWhy(r,mm);render();return}
    finApply(mm)};
  if(sfState==='loading'){sfBoot();sfWait=()=>{if(act!==me)return;busy=true;ask(300)};return}
  ask(300)}
function finApply(mm){
  const F=act.F,goal=F.goal;
  act.st='ask';act.pend=null;
  if(mm)applyMove(mm);
  if(goal==='corona'&&act.lastPr)return myMaterial()>act.mat0?finEnd(true):finEnd(false,'Has coronado, pero la máquina se ha comido la pieza nueva.',true);
  if(over){
    if(goal==='tablas'){const ok=over.indexOf('Tablas')===0;return finEnd(ok,ok?over:'Jaque mate: esta vez gana la máquina.',!ok)}
    return finEnd(false,over,true)}
  if(goal==='corona'&&!B.includes(pc==='w'?'P':'p'))return finEnd(false,'Has perdido el peón: así ya no se puede ganar.',true);
  if(goal==='tablas'&&B.includes(pc==='w'?'q':'Q'))return finEnd(false,'El peón ha coronado: así se pierde.',true);
  render()}
function finEnd(ok,msg,canUndo){
  busy=false;act.st=ok?'ok':'bad';act.msg=msg||'';act.undo=!!canUndo&&moves.length>0;
  if(ok){const F=act.F,par=F.pos[act.pi].par;
    act.slow=F.goal==='mate'&&par&&act.n>par+Math.max(3,Math.round(par*.5))?1:0;
    act.stars=3-Math.min(2,act.err+act.hints+act.slow);
    const p=finP[act.id]||{};act.best=p.s>0&&act.stars>p.s;act.techOpen=false;p.s=Math.max(p.s||0,act.stars);p.n=(p.n||0)+1;finP[act.id]=p;saveFin();hoyAdd('learn')}
  render()}
function finUndo(){
  if(!act||act.type!=='fin'||busy)return;
  if(act.st==='warn'){const m=moves.pop();keys.pop();unmake(m);act.n--}
  else if(act.st==='bad'&&act.undo){act.err++;do{const m=moves.pop();keys.pop();unmake(m)}while(moves.length&&T!==pc);act.n--}
  else return;
  over=null;hint=null;sel=-1;promo=null;act.pend=null;act.st='ask';act.msg='';render()}
function finGoOn(){if(!act||act.type!=='fin'||act.st!=='warn')return;finApply(act.pend)}
function finHint(){
  if(!act||act.type!=='fin'||act.st!=='ask'||busy||T!==pc)return;
  const me=act;busy=true;act.hints++;render();
  think(sfState==='ready'?{sf:true,elo:0,ms:800}:{d:40,ms:1500,noise:0},r=>{if(act!==me)return;busy=false;const m=r&&findMove(r);if(m)hint={m,san:san(m,legal())};render()})}
function finPanel(){
  const F=act.F,me=pc==='w'?'blancas':'negras',par=F.pos[act.pi].par,nx=finNext(F.id),many=F.pos.length>1;
  let x=`<button class="back" data-a="finback">← Volver a los finales</button><p class="lg">Escuela de finales · ${F.lvl}</p><h2>${F.t}</h2><p class="ln">${F.obj} Juegas con las ${me}.</p><p class="sub">Jugada ${act.n} de ${F.max}${F.goal==='tablas'?' · aguanta hasta el final':' como máximo'}${par&&F.goal==='mate'?` · se puede en ${par}`:''} · errores ${act.err} · pistas ${act.hints}</p>`;
  if(act.st==='ask'){
    if(hint&&hint.san)x+=`<p class="ln">Pista: juega <b>${hint.san}</b> (la flecha azul).</p>`;
    x+=`<div class="lact">${btn('finhint','Pista')}${btn('finre','Reiniciar')}${many?btn('finother','Otra posición'):''}</div>`}
  else if(act.st==='warn')x+=`<div class="why"><p class="warn">${act.msg}</p><p class="ln">La flecha roja es su respuesta. Cuenta como un error, pero puedes deshacer la jugada y buscar otra.</p><div class="lact">${btn('finundo','Deshacer la jugada',1)}${btn('fingo','Seguir igualmente')}</div></div>`;
  else if(act.st==='ok'){
    const g=F.goal==='corona'?`¡Has coronado en ${pl2(act.n,'jugada','jugadas')}!`:F.goal==='tablas'?'¡Tablas! Has aguantado.':`¡Jaque mate en ${pl2(act.n,'jugada','jugadas')}!`;
    const lost=[act.err?`${act.err} ${act.err===1?'error':'errores'}`:'',act.hints?`${act.hints} ${act.hints===1?'pista':'pistas'}`:'',act.slow?`más jugadas de la cuenta (se podía en ${par})`:''].filter(Boolean);
    x+=`<p class="okm">${g} <span class="stars">${finStars(act.stars)}</span></p><p class="ln">${lost.length?'Te han restado estrellas: '+lost.join(', ')+'.':'Limpio: sin errores, sin pistas y sin dar vueltas.'}${act.best?' ¡Mejoras tu marca en este final!':''}</p>`+
      `<div class="lact">${nx?btn('finnext','Siguiente final',1):''}${many?btn('finother','Otra posición',!nx):''}${btn('finre','Repetir')}</div>`}
  else x+=`<p class="warn">${act.msg}</p><div class="lact">${act.undo?btn('finundo','Deshacer la última jugada',1):''}${btn('finre','Intentarlo otra vez',!act.undo)}${many?btn('finother','Otra posición'):''}</div>`;
  x+=`<details class="tech"${act.techOpen?' open':''}><summary data-a="fintech">Cómo se hace</summary><ol>${F.tech.map(t=>`<li>${t}</li>`).join('')}</ol></details>`;
  if(sfState==='failed')x+=`<p class="note">Stockfish no ha cargado: la máquina defiende algo peor y no puede avisarte de los errores.</p>`;
  return x}
function finMap(){
  let x=`<p class="lead">Los finales se ganan con técnica. Aquí tienes los ${FIN.length} que todo jugador debería saber. Stockfish defiende a la perfección y te avisa en cuanto una jugada tira la victoria (o las tablas). Cuanto más limpio lo hagas, más estrellas: hasta 3.</p>`;
  FIN_LV.forEach((lv,i)=>{const L=FIN.filter(f=>f.lvl===lv);if(!L.length)return;
    const s=L.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0);
    x+=`<article class="lvl${s===L.length*3?' done':''}"><header><span class="num">${s===L.length*3?'✓':i+1}</span><div><h2>${lv}</h2><p>${s} de ${L.length*3} estrellas</p></div></header><div class="topics">`;
    L.forEach(f=>{const n=(finP[f.id]||{}).s||0;
      x+=`<button class="topic${n?' hecho':''}" data-fin="${f.id}"><span class="tick">${n?'✓':FIN.indexOf(f)+1}</span><span class="tt">${f.t}<small>${f.obj}</small></span><span class="stars${n?'':' off'}" aria-label="${n} de 3 estrellas">${finStars(n)}</span></button>`});
    x+='</div></article>'});
  return x}
function finSide(){
  const tot=FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0);
  let x=`<h2>Escuela de finales</h2><div class="elo"><b>${tot}</b><span>de ${FIN.length*3} estrellas</span></div>`;
  for(const lv of FIN_LV){const L=FIN.filter(f=>f.lvl===lv);if(!L.length)continue;x+=`<div class="prow2"><span>${lv}</span><b>${L.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0)}/${L.length*3}</b></div>`}
  const nx=FIN.find(f=>!(finP[f.id]||{}).s)||FIN.find(f=>((finP[f.id]||{}).s||0)<3);
  if(nx&&!(act&&act.type==='fin'))x+=`<button class="btn pri wide" style="margin-top:14px" data-fin="${nx.id}">${(finP[nx.id]||{}).s?'Mejorar':'Continuar'}: ${nx.t}</button>`;
  x+=`<p class="note" style="margin-top:12px">Tu progreso se guarda en este navegador.</p>`;
  return x}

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
function anaR(g){if(act){render();return}const e=document.querySelector('#board .resum .xpb');if(!e||!g.an)return;const n=g.an.ev.length;e.setAttribute('aria-valuenow',n);e.firstElementChild.style.width=(100*n/(g.moves.length+1)).toFixed(0)+'%'}
const anaOn=g=>(act&&act.type==='review'&&act.g===g)||(autoAna===g&&!act&&!!over);
function analyze(g){
  if(!g.an)g.an={ev:[],done:false};if(g.an.done)return;
  const P=gamePos(g);
  const run=()=>{
    if(!anaOn(g))return;
    const i=g.an.ev.length;if(i>=P.length){if(act){finishAnalysis(g,P);return}
      const ae=document.activeElement,k=ae&&ae.closest&&ae.closest('#board .endb')?ae.dataset.act||ae.dataset.a:null;
      finishAnalysis(g,P);if(k){const b=document.querySelector(`#board [data-act="${k}"],#board [data-a="${k}"]`);if(b)b.focus({preventScroll:true})}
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
function openReview(g){cancel();clk=null;tab='coach';setHash('entrenador');pc=g.pc;act={type:'review',g,sel:g.moves.length,arrows:[]};gamePos(g);reviewPos();if(g.an&&g.an.auto){delete g.an.auto;rpgAna(g.id);saveGames()}render();analyze(g)}
// ---------- por qué tu jugada es mala ----------
const isM=s=>Math.abs(s)>MATE-1000,mateN=s=>Math.ceil((MATE-Math.abs(s))/2);
const PNAME={q:['la dama','las dos damas'],r:['una torre','las dos torres'],b:['un alfil','los dos alfiles'],n:['un caballo','los dos caballos'],p:['un peón','dos peones','tres peones','cuatro peones','cinco peones']};
function pieceList(ts){const c={};ts.forEach(t=>c[t]=(c[t]||0)+1);
  const parts='qrbnp'.split('').filter(t=>c[t]).map(t=>PNAME[t][Math.min(c[t],PNAME[t].length)-1]);
  return parts.length>1?parts.slice(0,-1).join(', ')+' y '+parts[parts.length-1]:parts[0]||''}
const pieceCnt=()=>{const c={w:{},b:{}};for(const x of B)if(x){const t=x.toLowerCase();c[cOf(x)][t]=(c[cOf(x)][t]||0)+1}return c};
// juega una línea desde fen y cuenta el material que cambia de manos. Modo 'loss'/'gain': corta donde más pierdes/ganas
// (más la recaptura inmediata); 'all': unas 6 jugadas; 'full': la línea entera
function lineMat(fen,ucis,U,ply0,off,mode){
  return withSaved(()=>{setPos(fen);const c0=pieceCnt(),m0=matFor(U),st=[];
    for(let j=0;j<ucis.length;j++){const m=uciMove(ucis[j]);if(!m)break;
      const q=ply0+j,w=(q+off)%2===0,n=Math.floor((q+off)/2)+1,sn=(w?n+'.':j===0?n+'...':'')+san(m,legal()),cap=!!m.c;
      make(m);st.push({s:sn,u:ucis[j],to:m.t,cap,dm:matFor(U)-m0,cnt:pieceCnt()})}
    let E=st.length;
    if((mode==='loss'||mode==='gain')&&st.length){
      const ds=st.map(x=>x.dm),ex=mode==='loss'?Math.min(...ds):Math.max(...ds),thr=mode==='loss'?Math.min(ex*.75,ex+2):Math.max(ex*.75,ex-2);
      let k=ds.findIndex(d=>mode==='loss'?d<=thr:d>=thr);if(k<0)k=ds.indexOf(ex);E=k+1;
      while(E<st.length&&st[E].cap&&st[E].to===st[E-1].to)E++;
      const rest=st.slice(E).map(x=>x.dm);
      if(rest.length&&(mode==='loss'?Math.max(...rest)>st[E-1].dm+1.5:Math.min(...rest)<st[E-1].dm-1.5))E=st.length}
    else if(mode==='all'){E=Math.min(st.length,6);while(E<st.length&&E<8&&st[E].cap)E++}
    const c1=E?st[E-1].cnt:c0,O=U==='w'?'b':'w',LU=[],LG=[];let promo=false;
    for(const t of 'qrbnp'){const du=(c1[U][t]||0)-(c0[U][t]||0),dg=(c1[O][t]||0)-(c0[O][t]||0);if(du>0||dg>0)promo=true;for(let i=0;i<-du;i++)LU.push(t);for(let i=0;i<-dg;i++)LG.push(t)}
    for(let i=LU.length-1;i>=0;i--){const k=LG.findIndex(t=>V1[t]===V1[LU[i]]);if(k>=0){LG.splice(k,1);LU.splice(i,1)}}
    return{sans:st.slice(0,E).map(x=>x.s),used:st.slice(0,E).map(x=>x.u),LU,LG,promo,dm:E?st[E-1].dm:0}})}
const EVW=cp=>cp>=150?'ganando':cp>=50?'mejor':cp>-50?'igualado':cp>-150?'peor':'perdiendo';
const EVF=cp=>(cp>0?'+':cp<0?'−':'')+(Math.abs(cp)/100).toFixed(1).replace('.',',');
const WHYC=new WeakMap(),stickyBoard=()=>matchMedia('(max-width:899px) and (min-height:560px)').matches;
function whyOf(g,p){if(!g.an||!g.an.done)return null;const c=WHYC.get(g)||{};if(!(p in c)){c[p]=whyOf0(g,p);WHYC.set(g,c)}return c[p]}
function whyOf0(g,p){
  const an=g.an;if(!an||!an.done)return null;const e0=an.ev[p-1],e1=an.ev[p];if(!e0||!e1)return null;
  const P=gamePos(g),U=g.pc,off=(g.start||START_FEN).split(' ')[1]==='b'?1:0,sb=e0.s,sa=-e1.s;
  const pv=(e1.pv||[]).slice(0,10),mate=isM(e1.s)&&e1.s>0;
  const seq=[g.moves[p-1]].concat(pv);let L=lineMat(P[p-1].fen,seq,U,p-1,off,mate?'full':'loss');
  if(!mate&&!(isM(sb)&&sb>0)&&L.dm>-1)L=lineMat(P[p-1].fen,seq,U,p-1,off,'all');
  const sans=L.sans.slice(1),ucis=L.used.slice(1);let t;
  // lo que te perdiste: si la mejor jugada ganaba material
  let M=null;
  if(e0.b&&e0.b!==g.moves[p-1]&&!(isM(sb)&&sb>0)&&e0.pv&&e0.pv[0]===e0.b){const X=lineMat(P[p-1].fen,e0.pv.slice(0,10),U,p-1,off,'gain');if(X.dm>=2&&!X.promo&&X.LG.length&&!X.LU.length)M=X}
  const evs=lead=>{const b=cpOf(sb),a=cpOf(sa);return EVW(b)!==EVW(a)?`${lead?'No pierdes material enseguida, pero pasas':'Pasas'} de estar ${EVW(b)} (${EVF(b)}) a estar ${EVW(a)} (${EVF(a)}).`:`${lead?'No pierdes material enseguida, pero tu':'Tu'} posición empeora (de ${EVF(b)} a ${EVF(a)}).`};
  const bsOf=X=>X.sans[0].replace(/^\d+\.+/,'');
  const stale=withSaved(()=>{setPos(P[p].fen);return!legal().length&&!inCheck(T)});
  if(stale)t=cpOf(sb)>50?`Ahogas al rey rival: la partida acaba en tablas cuando ibas ${EVW(cpOf(sb))} (${EVF(cpOf(sb))}).`:'Ahogas al rey rival: tablas.';
  else if(mate)t=`Permites mate en ${mateN(e1.s)}.`;
  else if(isM(sb)&&sb>0&&!(isM(sa)&&sa>0))t=`Tenías mate en ${mateN(sb)} y se te escapa.`;
  else if(L.dm<=-1){t=L.promo||!L.LU.length?`Pierdes material (${-L.dm} ${L.dm===-1?'punto':'puntos'}).`:L.LG.length?`Das ${pieceList(L.LU)} a cambio de ${pieceList(L.LG)}.`:`Pierdes ${pieceList(L.LU)}.`;
    if(sans.length)t+=' Así:'}
  else if(M)return{t:`Con ${bsOf(M)} ganabas ${pieceList(M.LG)}, y se te escapa. ${evs(false)} Así se ganaba:`,sans:M.sans,ucis:M.used,miss:'',mine:'',from:p-1};
  else{t=evs(true);if(sans.length)t+=' Lo que seguiría:'}
  const miss=M?`Además, con ${bsOf(M)} ganabas ${pieceList(M.LG)}.`:'';
  return{t,sans,ucis,miss,mine:L.sans[0]||'',from:p}}
function whyStep(d){const w=act&&act.why;if(!w)return;w.k=Math.max(0,Math.min(w.mv.length,w.k+d));reviewPos();render()}
function whyPlay(){const w=act.why;clearTimeout(w.tm);if(w.k>=w.mv.length)return;
  w.tm=setTimeout(()=>{if(!act||act.why!==w)return;whyStep(1);const m=moves[moves.length-1];sfx(m&&m.c?'capture':inCheck(T)?'check':'move');whyPlay()},w.k?1100:700)}
function whyStop(){if(act&&act.why){clearTimeout(act.why.tm);act.why=null}}

function reviewPos(){
  if(act.why){const g=act.g;loadStart(g.start);for(const u of g.moves.slice(0,act.why.from).concat(act.why.mv.slice(0,act.why.k))){const m=uciMove(u);if(!m)break;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}act.arrows=[];return}
  const g=act.g,p=act.sel,it=g.an&&g.an.done?g.an.cls[p-1]:null,bad=it&&it.side===g.pc&&['grave','error','impre'].includes(it.c),upto=bad?p-1:p;
  loadStart(g.start);for(let k=0;k<upto;k++){const m=uciMove(g.moves[k]);if(!m)break;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}
  act.arrows=[];if(bad){const pm=uciMove(g.moves[p-1]),b=g.an.ev[p-1].b,bm=b&&b!==g.moves[p-1]?uciMove(b):null;if(pm)act.arrows.push({m:pm,c:'#d0453a'});if(bm)act.arrows.push({m:bm,c:'#2f6fed'})}}
// tus fallos de una partida analizada, como número de jugada (índice + 1), en orden; tipos: grave, error, impre
const errPlies=(g,T)=>g&&g.an&&g.an.done?g.an.cls.map((c,i)=>c&&c.side===g.pc&&(T||['grave','error','impre']).includes(c.c)?i+1:0).filter(Boolean):[];
// abrir el análisis en un fallo concreto, con ese fallo y su explicación arriba del todo
function reviewErr(g,p){openReview(g);if(p){act.em=true;reviewGo(p)}
  // el tablero arriba del todo (en el móvil se queda fijo) y justo debajo el fallo con su explicación
  const f=document.querySelector('.frame');window.scrollTo({top:f?Math.max(0,f.getBoundingClientRect().top+scrollY-6):0,behavior:'smooth'})}
function reviewGo(p){if(!act||act.type!=='review')return;whyStop();act.sel=Math.max(0,Math.min(act.g.moves.length,p));reviewPos();render()}
const RES={w:'Ganaste',l:'Perdiste',d:'Tablas'},CL={grave:['Error grave','??'],error:['Error','?'],impre:['Imprecisión','?!'],mejor:['La mejor jugada',''],'':['Buena jugada','']};
function graphSvg(g){
  const ev=g.an.ev,n=Math.max(1,g.moves.length),s0=(g.start||START_FEN).split(' ')[1];
  const pts=ev.map((e,i)=>{const side=i%2===0?s0:(s0==='w'?'b':'w'),wv=Wp(cpOf(side==='w'?e.s:-e.s));return[i,100-wv]});
  const poly=pts.map(p=>p[0]+','+p[1].toFixed(1)).join(' ');
  const errs=g.an.done?g.an.cls.map((c,i)=>c.side===g.pc&&(c.c==='grave'||c.c==='error')?`<line x1="${i+1}" x2="${i+1}" y1="0" y2="100" stroke="#d0453a" stroke-width="1.5" vector-effect="non-scaling-stroke" opacity=".7"/>`:'').join(''):'';
  return `<svg class="graph" data-graph="1" viewBox="0 0 ${n} 100" preserveAspectRatio="none" role="img" aria-label="Evolución de la ventaja durante la partida"><rect width="${n}" height="100" fill="#2a2018"/>${pts.length>1?`<polygon points="0,100 ${poly} ${pts[pts.length-1][0]},100" fill="#f6ecda"/>`:''}<line x1="0" x2="${n}" y1="50" y2="50" stroke="#a8774f" stroke-width="1" vector-effect="non-scaling-stroke"/>${errs}<line x1="${act.sel}" x2="${act.sel}" y1="0" y2="100" stroke="#2f6fed" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`}
function reviewPanel(){
  const g=act.g,N=g.moves.length,an=g.an||{ev:[]},done=an.done,p=act.sel;let whyTop='';
  let x=`<button class="back" data-a="coach">← Volver al entrenador</button><p class="lg">${g.date.split('-').reverse().join('/')} · con ${g.pc==='w'?'blancas':'negras'} contra ${gOppL(g)}${g.src?' · '+(g.url?`<a href="${escH(g.url)}" target="_blank" rel="noopener">${SRCN[g.src]}</a>`:SRCN[g.src]):''} · ${RES[g.res]}${g.delta!=null?` (${g.delta>=0?'+':''}${g.delta})`:''}</p><h2>Análisis de la partida</h2>${(()=>{const S=sopFind(g);return S?`<div class="sopbox"><p><b>Segunda oportunidad.</b> En la jugada ${S.n} ibas ${sopEv(S.ev)} y jugaste ${S.san}. ¿La ganas esta vez?${sopP[g.id]?' (Ya la recuperaste.)':''}</p><button class="btn pri" data-a="sop" data-v="${g.id}">Jugar desde ahí</button></div>`:''})()}${!g.start&&openingOf(g.moves)?`<p class="sub">${openingOf(g.moves)}</p>`:''}${g.rep?`<p class="warn">Te saliste de tu repertorio en la jugada ${Math.ceil(g.rep.ply/2)}: tocaba ${g.rep.exp}.</p>`:''}`;
  const x0=x;x='';
  if(!done)x+=`<p class="ln">Stockfish está revisando cada jugada… ${an.ev.length} de ${N+1} posiciones.</p><div class="prog"><i style="width:${Math.round(100*an.ev.length/(N+1))}%"></i></div>`;
  else{const c=t=>an.cls.filter(k=>k.side===g.pc&&k.c===t).length;
    const pl=(n,a,b)=>n+' '+(n===1?a:b);
    x+=`<div class="two"><div><b>${an.acc[0]??'—'}%</b><span>tu precisión</span></div><div><b>${an.acc[1]??'—'}%</b><span>precisión de la máquina</span></div></div><p class="sub"><span class="c-impre">${pl(c('impre'),'imprecisión','imprecisiones')}</span> · <span class="c-error">${pl(c('error'),'error','errores')}</span> · <span class="c-grave">${pl(c('grave'),'error grave','errores graves')}</span></p>`}
  if(an.ev.length>1)x+=graphSvg(g);
  const xs=x;x='';
  const E=errPlies(g);
  if(E.length){const k=E.indexOf(p),pv=E.filter(e=>e<p).pop(),nx=E.find(e=>e>p);
    x+=`<div class="errnav" role="group" aria-label="Tus fallos"><button class="btn" data-a="rverrp"${pv?'':' disabled'}>‹ Anterior</button><span>${k>=0?`Fallo ${k+1} de ${E.length}`:`${E.length} ${E.length===1?'fallo tuyo':'fallos tuyos'}`}</span><button class="btn${k<0?' pri':''}" data-a="rverrn"${nx?'':' disabled'}>Siguiente ›</button></div>`}
  if(p===0)x+=`<p class="ln">Posición inicial. Usa las flechas o toca una jugada.</p>`;
  else{const it=done?an.cls[p-1]:null,mine=(p-1)%2===((g.start||START_FEN).split(' ')[1]===g.pc?0:1),who=mine?'Tú':'La máquina',nm=Math.floor((p-1+((g.start||START_FEN).split(' ')[1]==='b'?1:0))/2)+1;
    x+=`<p class="ask">${nm}. ${who}: <b>${g.sans[p-1]}</b>${it?` · <span class="c-${it.c||'ok'}">${CL[it.c][0]}</span>`:''}</p>`;
    if(it&&mine&&['grave','error','impre'].includes(it.c)){const b=an.ev[p-1].b,bs=b?withSaved(()=>{setPos(gamePos(g)[p-1].fen);const m=uciMove(b);return m?san(m,legal()):b}):'';
      x+=`<p class="ln">Lo mejor era <b class="best">${bs}</b>${act.why?'':': <span class="arw b">flecha azul</span>. Tu jugada es la <span class="arw r">flecha roja</span>'}.${it.th&&WTH[it.th]?` Tema: ${WTH[it.th].t.toLowerCase()}.`:''}</p>`;
      const W=whyOf(g,p);
      if(W){const w=act.why;let y=`<div class="why"><p class="ln"><b>¿Por qué es ${it.c==='impre'?'imprecisa':'mala'}?</b> ${W.t}</p>`;
        if(W.sans.length)y+=`<p class="pvl">${W.mine?`<span class="mine${w&&w.k===0?' on':''}">${W.mine}</span> `:''}${W.sans.map((s,j)=>`<span class="${w&&w.k===j+1?'on':''}">${s}</span>`).join(' ')}</p>`;
        if(W.miss)y+=`<p class="ln">${W.miss}</p>`;
        if(W.sans.length)y+=`<div class="lact${w?' whyc':''}">${w?btn('whyp','‹')+btn('whyn','›')+btn('whyx','Volver',1):btn('why','Ver qué pasa en el tablero',1)}</div>`;
        y+='</div>';if(w&&!stickyBoard())whyTop=y;else x+=y}}}
  if(act.em){const bk=x0.startsWith('<button class="back"')?x0.slice(0,x0.indexOf('</button>')+9):'';x=bk+x+x0.slice(bk.length)+xs}else x=x0+xs+x;
  x+=`<div class="nav">${btn('rv0','«')}${btn('rvp','‹ Anterior')}${btn('rvn','Siguiente ›',1)}${btn('rvN','»')}</div>`;
  x+=`<div class="lact">${legal().length?btn('rvplay',act.arrows&&act.arrows.length?'Jugar desde aquí (antes de tu jugada)':'Jugar desde esta posición'):''}${btn('rvana','Analizar en el tablero')}</div>`;
  let ml='';const off=(g.start||START_FEN).split(' ')[1]==='b'?1:0;
  for(let i=0;i<N;i++){const c=done?an.cls[i].c:'';if((i+off)%2===0||i===0)ml+=`${i?'</span>':''}<span class="mrow"><i>${Math.floor((i+off)/2)+1}.</i>${i===0&&off?'<b class="mv">…</b>':''}`;
    ml+=`<button class="mv${p===i+1?' on':''}${c?' c-'+c:''}" data-ply="${i+1}">${g.sans[i]}${CL[c]?CL[c][1]:''}</button>`}
  x+=`<div class="rv">${ml}</span></div>`;
  x+=`<div class="lact">${done&&coach.deck.some(d=>d.g===g.id)?btn('deck','Repasar mis errores',1):''}${btn('pgn','Copiar PGN')}</div>`;
  return whyTop?whyTop+x:x}
// ---------- tus errores vuelven: repetición espaciada ----------
// Cada error pasa por cajas: acertarlo a la primera lo manda a la siguiente (vuelve a los 1, 3, 7 y 21 días);
// fallarlo o necesitar pista lo devuelve al principio (vuelve mañana). Tras el repaso de los 21 días, dominado.
const SRI=[1,3,7,21];
const srDue=d=>!d.due||dnum(d.due)<=dnum(today());
const deckDue=()=>coach.deck.filter(srDue).sort((a,b)=>(a.due?dnum(a.due):0)-(b.due?dnum(b.due):0));
function srNext(){const f=coach.deck.filter(d=>!srDue(d)).map(d=>dnum(d.due));return f.length?Math.min(...f)-dnum(today()):null}
const enDias=n=>n===0?'hoy':n===1?'mañana':`dentro de ${n} días`;
function srMark(e,ok){
  act.srd=act.srd||{};if(act.srd[act.i])return;act.srd[act.i]=1;
  const d=coach.deck.find(x=>x.fen===e.fen);if(!d)return;
  if(!ok){d.box=0;d.due=dstr(dnum(today())+1);e.srMsg='Volverá mañana.'}
  else if(!e.due0)e.srMsg='Bien. Este error no tocaba hoy, así que su próximo repaso no cambia.';
  else{const b=d.box||0;
    if(b>=SRI.length){coach.deck=coach.deck.filter(x=>x!==d);coach.mastered=(coach.mastered||0)+1;e.srMsg='¡Dominado! Ya no volverá.'}
    else{d.box=b+1;d.due=dstr(dnum(today())+SRI[b]);e.srMsg=`Volverá ${enDias(SRI[b])} para comprobar que no se te olvida (${d.box} de ${SRI.length+1}).`}}
  saveCoach()}
function startDeck(gid){
  let L=gid?coach.deck.filter(d=>d.g===gid):deckDue();
  if(!L.length&&!gid)L=coach.deck.slice().sort((a,b)=>(a.due?dnum(a.due):0)-(b.due?dnum(b.due):0));
  if(!L.length)return;tab='coach';setHash('entrenador');
  startEx({kind:'repaso',list:L.slice(0,10).map(d=>({fen:d.fen,sol:[d.best],acc:[d.acc],th:d.th?[d.th]:[],due0:srDue(d),q:'En esta posición de tu partida había algo mejor. ¿Lo encuentras?',exp:`En la partida jugaste ${d.played}.`}))})}
function renderCoach(){
  const M=$('coach');if(tab!=='coach'||act){M.hidden=true;return}M.hidden=false;
  const W=weak(),pr=coach.seed==null&&coach.n<5;
  if(coach.elo==null&&!coach.n&&!coach.skip&&eloUI==null)eloUI='set';
  let x=`<article class="card"><h2>Tu Elo</h2>`+(eloUI==='set'?eloChooser():'')+`<div class="two"><div><b>${coach.elo!=null?coach.elo:'—'}</b><span>Elo en partidas${coach.elo!=null&&pr?' (provisional)':''}</span></div><div><b>${pst.r}</b><span>Elo de problemas${pst.n<10?' (provisional)':''}</span></div></div>
    ${eloChart()}${metaBox()}<p class="sub">${coach.w} ${coach.w===1?'victoria':'victorias'} · ${coach.d} tablas · ${coach.l} ${coach.l===1?'derrota':'derrotas'}. Para tu Elo solo cuentan las partidas normales terminadas, de al menos 5 jugadas, sin deshacer, pistas ni cambios de nivel. ${coach.seed!=null?'Empezaste en '+coach.seed+' y sube o baja con cada partida':'En las 5 primeras es tu Elo de rendimiento (como el Elo inicial de la FIDE); después sube o baja con cada partida'}: más si ganas a un nivel superior al tuyo, menos si ganas a uno inferior. Es orientativo: usa la escala de la máquina.${eloUI!=='set'?` <button class="linkb" style="color:var(--acc2)" data-a="eloadj">${coach.elo==null?'Elegir mi Elo inicial':'Ajustar mi Elo'}</button>`:''}</p>
    <button class="chip${coach.auto?' on':''}" data-a="auto" style="margin-top:10px">Nivel automático: ${coach.auto?'activado':'desactivado'}</button><p class="sub" style="margin-top:6px">Si lo activas, la máquina juega cada partida nueva con el Elo más parecido al tuyo.</p></article>`;
  x+=sesCard();
  x+=`<article class="card"><h2>Tu plan</h2><div class="topics">${plan().map((s,i)=>`<button class="topic" data-a="plan" data-i="${i}"><span class="tick">${i+1}</span><span class="tt">${s.t}<small>${s.d}</small></span></button>`).join('')}</div></article>`;
  x+=perfCard()+wrapCard()+statsCard()+expCard()+logCard();
  x+=`<article class="card"><h2>Tus puntos débiles</h2>`;
  if(!W.ng)x+=`<p class="sub">Cuando analices tus partidas, aquí verás en qué te equivocas más.</p>`;
  else if(!W.list.length)x+=`<p class="sub">En ${W.ng===1?'tu última partida analizada':'tus '+W.ng+' últimas partidas analizadas'} no hay errores importantes. ¡Sube el nivel de la máquina!</p>`;
  else{const mx=W.list[0][1];x+=`<p class="sub" style="margin-bottom:10px">Errores y errores graves de ${W.ng===1?'tu última partida analizada':'tus '+W.ng+' últimas partidas analizadas'}, por tema.</p>`+W.list.map(([k,v])=>`<div class="bar"><span>${WTH[k]?WTH[k].t:k}</span><i style="width:${Math.max(8,Math.round(100*v/mx))}%"></i><b>${Math.round(v)}</b></div>`).join('')+
      (WTH[W.list[0][0]]?`<p class="ln" style="margin-top:10px">Lo que más se repite: ${WTH[W.list[0][0]].d}.</p>`:'')}
  x+=`</article>`+sopCard()+repCard()+`<article class="card"><h2>Tus partidas</h2>`+impCard();
  x+=games.length?`<div class="topics">${games.map(g=>`<button class="topic" data-a="openg" data-g="${g.id}"><span class="tick r-${g.res}">${g.res==='w'?'1':g.res==='l'?'0':'½'}</span><span class="tt">${RES[g.res]} contra ${gOppL(g)}${g.src?' · '+SRCN[g.src]:''}${g.exam?' · examen':''}${g.qm?' · Catador':''}${g.tc?' · '+g.tc:''}${g.from?' · desde '+g.from:''}<small>${g.date.split('-').reverse().join('/')} · ${g.pc==='w'?'blancas':'negras'}${!g.start&&openingOf(g.moves)?' · '+openingOf(g.moves):''} · ${pl2(Math.ceil(g.moves.length/2),'jugada','jugadas')}${g.an&&g.an.done?` · precisión ${g.an.acc[0]}%`:' · sin analizar'}${g.delta!=null?` · ${g.delta>=0?'+':''}${g.delta}`:g.rated===false&&!g.qm&&!g.from&&!g.src?' · no cuenta para el Elo':''}</small></span></button>`).join('')}</div>`:`<p class="sub">Aún no hay partidas. Juega una completa contra la máquina en «Jugar» o importa las tuyas.</p>`;
  x+=`</article>`+trfCard()+bkCard();M.innerHTML=x}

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
// ---------- caza de amenazas: tras cada jugada del rival, ¿qué amenaza? Luego, defiéndete ----------
// Amenaza = un jaque mate o una captura (o coronación) que te gana al menos 2 puntos de material. Posiciones de tus partidas
// (te toca mover, justo después de su jugada) y, si no llegan, de los desafíos. Unas pocas no tienen ninguna amenaza.
let amzRec=store.get('amz',{});if(!amzRec||typeof amzRec!=='object')amzRec={};
function amzThr(fen){return withSaved(()=>{setPos(fen);if(VR||inCheck(T)||!legal().length)return null;const me=T;T=me==='w'?'b':'w';EP=-1;
  const L=thrList();for(const x of L)if(x.kind==='mat')x.def=attacked(x.t,me);return L})}
const amzG=L=>[...new Set(L.map(x=>x.g))];
function amzPool(){
  const TH=[],QU=[],G=games.filter(g=>g.moves&&g.moves.length>=24&&!g.start&&!g.var).sort(()=>Math.random()-.5);let bud=170;
  for(const g of G){if(bud<=0||TH.length>=14&&QU.length>=6)break;let P;try{P=gamePos(g)}catch(e){continue}
    const I=[];for(let i=10;i<g.moves.length;i++)if(P[i]&&P[i].T===g.pc)I.push(i);I.sort(()=>Math.random()-.5);
    for(const i of I.slice(0,5)){bud--;const thr=amzThr(P[i].fen);if(!thr)continue;const n=amzG(thr).length,u=g.moves[i-1];
      const e={fen:P[i].fen,me:g.pc,thr,last:u?{f:sqi(u.slice(0,2)),t:sqi(u.slice(2,4))}:null,src:'g',gl:`contra ${g.src?escH(g.on||'¿?'):g.rivN?escH(/^Tu /.test(g.rivN)?'t'+g.rivN.slice(1):g.rivN):`la máquina (${g.opp} Elo)`}, jugada ${Math.floor(i/2)+1}`};
      if(n>=1&&n<=3)TH.push(e);else if(!n)QU.push(e)}}
  const nT=Math.min(7,TH.length),nQ=Math.min(3,QU.length),out=TH.slice(0,nT).concat(QU.slice(0,nQ));
  if(out.length<10){let need=10-out.length,q=Math.max(0,3-nQ);
    for(const p of PUZ.slice().sort(()=>Math.random()-.5)){if(need<=0)break;const thr=amzThr(p.fen);if(!thr)continue;const n=amzG(thr).length,me=p.fen.split(' ')[1];
      const e={fen:p.fen,me,thr,last:null,src:'p'};if(n>=1&&n<=3&&need>q){out.push(e);need--}else if(!n&&q>0){out.push(e);need--;q--}}}
  return out.sort(()=>Math.random()-.5)}
function amzIntro(){cancel();clk=null;tab='reto';setHash('amenazas');loadStart();pc='w';act={type:'amz',st:'intro'};render()}
function amzStart(){cancel();act={type:'amz',st:'mark',list:amzPool(),i:0,ok:0,dok:0,dn:0,t0:Date.now()};if(act.list.length)amzLoad();else render()}
function amzLoad(){const e=act.list[act.i];loadStart(e.fen);act.me=e.me;Object.assign(act,{st:'mark',marks:[],r:null,tries:0,fail:null,best:null,msg:''});
  T=e.me==='w'?'b':'w';EP=-1;pc=T;render()}
function amzMove(m){// marcar: la jugada del rival no se hace, se queda como flecha (tocarla otra vez la quita)
  sel=-1;promo=null;if(act.st==='def')return amzDefMove(m);if(act.st!=='mark')return;
  const k=m.f+'-'+m.t,i=act.marks.findIndex(x=>x.k===k);
  if(i>=0){act.marks.splice(i,1);srSay('Marca quitada.')}else{const sn=san(m,legal());act.marks.push({f:m.f,t:m.t,k,san:sn,c:m.c||''});sfx('move');srSay(`Marcada: ${sn}.`)}
  render()}
function amzCheck(){if(!act||act.st!=='mark')return;const e=act.list[act.i],Gs=amzG(e.thr),fd=new Set(),bad=[];
  for(const x of act.marks){const h=e.thr.find(y=>y.k===x.k)||e.thr.find(y=>y.kind==='mat'&&y.t===x.t);if(h)fd.add(h.g);else bad.push(x)}
  act.r={ok:fd.size,miss:Gs.filter(g=>!fd.has(g)),bad,fd:[...fd]};const perf=!act.r.miss.length&&!bad.length;if(perf)act.ok++;
  // la mejor defensa (en la posición de verdad, te toca a ti)
  if(e.thr.length)act.best=withSaved(()=>{setPos(e.fen);const L=legal(),tg=new Set(e.thr.map(x=>x.t));let b=null;
    for(const m of L){const own=pzv(m.c)+(m.pr?pzv(m.pr)-1:0);make(m);const R=thrMax();unmake(m);const net=R.mate?-99:own-R.g,sc=net*10+(tg.has(m.f)?1:0);
      if(!b||sc>b.sc)b={f:m.f,t:m.t,pr:m.pr||'',net,sc,san:san(m,L)}}return b});
  act.st='res';sfx(perf?'ok':'bad');srSay(perf?(Gs.length?'Bien visto: has encontrado todas las amenazas.':'Correcto: no amenazaba nada.'):`Se te ${act.r.miss.length===1?'ha escapado una amenaza':act.r.miss.length?'han escapado '+act.r.miss.length+' amenazas':'han colado marcas que no eran amenazas'}.`);render()}
function amzDef(){if(!act||act.st!=='res'||!act.best)return;const e=act.list[act.i];loadStart(e.fen);pc=e.me;act.st='def';act.tries=0;act.fail=null;act.msg='';act.dn++;render()}
function amzDefMove(m){const e=act.list[act.i],own=pzv(m.c)+(m.pr?pzv(m.pr)-1:0);make(m);const R=thrMax();unmake(m);const net=R.mate?-99:own-R.g;
  if(net>=-1){applyMove(m);if(!act.tries)act.dok++;act.st='defok';act.fail=null;act.msg=act.tries?'Ahora sí: ya no te gana nada.':'¡Bien defendido! Ya no te gana nada.';sfx('ok');srSay(act.msg);render();return}
  act.tries++;const r=R.m,sn=r?withSaved(()=>{make(m);const L=legal();const x=L.find(y=>y.f===r.f&&y.t===r.t&&(y.pr||'')===(r.pr||''));return x?san(x,L):''}):'';
  act.fail=r?{f:r.f,t:r.t}:null;act.msg=`Así no: ${R.mate?`te da mate con <b>${sn}</b>`:`responde <b>${sn}</b> y te gana ${pl2(R.g-own,'punto','puntos')} de material`}.${act.tries>=2?'':' Prueba otra jugada.'}`;
  if(act.tries>=2){act.st='sol'}sfx('bad');srSay(act.msg.replace(/<[^>]+>/g,''));render()}
function amzEnd(){const n=act.list.length,R=amzRec;act.prev=R.n?R.best:null;act.rec=act.ok>(R.best||0);act.secs=Math.round((Date.now()-act.t0)/1000);
  amzRec={best:Math.max(R.best||0,act.ok),n:(R.n||0)+1,perf:(R.perf||0)+(act.ok===n?1:0)};store.set('amz',amzRec);hoyAdd('learn');act.st='done';render()}
function amzArrows(){if(!act||act.type!=='amz'||!act.list||!act.list[act.i])return[];const e=act.list[act.i],out=[];
  if(e.last&&act.st!=='defok')out.push({m:e.last,c:'#8a8f98'});
  if(act.st==='mark')for(const x of act.marks)out.push({m:x,c:'#2f6fed'});
  if(act.st==='res'){const r=act.r;for(const g of amzG(e.thr)){const ok=r.fd.includes(g),x=(ok&&act.marks.map(y=>e.thr.find(z=>z.k===y.k&&z.g===g)||(g[0]==='t'&&y.t===+g.slice(1)?y:null)).find(Boolean))||e.thr.find(y=>y.g===g);out.push({m:x,c:ok?'#2f9e44':'#e8890c'})}
    for(const x of r.bad)out.push({m:x,c:'#d04545'})}
  if((act.st==='def'||act.st==='sol')&&act.fail)out.push({m:act.fail,c:'#d04545'});
  if(act.st==='sol'&&act.best)out.push({m:act.best,c:'#2f6fed'});
  return out}
function amzWhy(x,me){if(x.kind==='mate')return `<b>${x.san}</b> es jaque mate.`;
  const what=x.c?`se come ${ART[x.c.toLowerCase()]} de ${sqn(x.t)}${x.def?'':' (no lo defiende nadie)'}`:'corona';
  return `<b>${x.san}</b> ${what} y te gana ${pl2(x.gain,'punto','puntos')} de material.`}
function amzSt(){const s=act.st;if(s==='intro')return 'Caza de amenazas';if(s==='done')return `Caza de amenazas · <b>${act.ok} de ${act.list.length}</b>`;
  if(s==='mark')return `Caza de amenazas · <b>¿qué amenaza el rival?</b>`;if(s==='res')return act.r&&!act.r.miss.length?(act.r.bad.length?'<b>Casi:</b> te sobra alguna marca':'<b>¡Bien visto!</b>'):'<b>Mira lo que se te escapó</b>';
  if(s==='def')return `Defiéndete · juegan las <b>${colN(act.me)}</b>`;if(s==='defok')return '<b>¡Bien defendido!</b>';return 'Mira una defensa'}
function amzPanel(){const back='<button class="back" data-a="amzx">← Volver a los desafíos</button>';
  if(act.st==='intro'){const ng=games.filter(g=>g.moves&&g.moves.length>=24&&!g.start).length;
    return `${back}<h2>Caza de amenazas</h2><p class="ln">El hábito que más partidas salva: cada vez que tu rival mueve, antes de pensar en tu plan, pregúntate <b>qué amenaza</b>.</p>
    <p class="sub">1. Te toca mover. Marca cada amenaza del rival haciendo su jugada en el tablero: se queda como flecha (tócala otra vez para quitarla). Si no amenaza nada, dilo.<br>2. Si había amenazas, defiéndete con una jugada que lo salve todo.</p>
    <p class="sub">Cuenta como amenaza un jaque mate o una captura que te gana material: una pieza, la calidad o más.</p>
    <p class="sub">${ng?'Las posiciones salen de tus partidas, justo después de la jugada del rival.':'Aún no tienes partidas guardadas: de momento uso posiciones de los desafíos.'}</p>
    <div class="lact">${btn('amzgo','Empezar',1)}</div>${amzRec.n?`<p class="sub">Tu récord: ${amzRec.best} de 10.</p>`:''}`}
  if(act.st==='done'){const n=act.list.length,v=act.ok===n?'¡No se te escapa nada!':act.ok>=n*.7?'Muy bien: lo ves casi todo.':act.ok>=n*.4?'Bien. Hazlo unos días seguidos y saldrá solo en tus partidas.':'Al principio cuesta. Tras cada jugada del rival, mira: ¿qué piezas ataca?, ¿me puede dar jaque?';
    return `${back}<h2>Caza de amenazas</h2><p class="okm">${act.ok} de ${n}</p><p class="ln">Has visto todo en ${act.ok} de ${n} posiciones${act.dn?` y te has defendido a la primera en ${act.dok} de ${act.dn}`:''}. ${act.rec?(act.prev!=null?`¡Nuevo récord! (antes ${act.prev})`:'Primer récord.'):`Tu récord: ${act.prev}.`}</p><p class="ln">${v}</p><div class="lact">${btn('amzgo','Otra serie',1)}</div>`}
  if(!act.list.length)return `${back}<p class="ln">No he encontrado posiciones. Juega alguna partida y vuelve.</p>`;
  const e=act.list[act.i],L=act.list.length;let x=`<p class="lg">Caza de amenazas · ${act.i+1} de ${L}</p>`;
  const from=e.src==='g'?`De tu partida ${e.gl}.`:'Posición de una partida real.';
  if(act.st==='mark'){x+=`<p class="ln">${from} Juegas con ${colN(e.me)}${e.last?' y la flecha gris es la última jugada del rival':''}. <b>¿Qué amenaza?</b> Haz sus jugadas peligrosas en el tablero.</p>`;
    if(act.marks.length)x+=`<p class="sub">Tus marcas: ${act.marks.map(m=>`<button class="chip" data-a="amzun" data-k="${m.k}" aria-label="Quitar la marca ${m.san}">${m.san} ✕</button>`).join(' ')}</p>`;
    return x+`<div class="lact">${act.marks.length?btn('amzcheck','Comprobar',1):btn('amzcheck','No amenaza nada',1)}${btn('amzquit','Parar')}</div>`}
  const nx=act.i+1<L?btn('amznext','Siguiente',1):btn('amznext','Ver resultado',1);
  if(act.st==='res'){const r=act.r,perf=!r.miss.length&&!r.bad.length;
    x+=`<p class="okm">${!e.thr.length?(perf?'Correcto: no amenaza nada':'No amenazaba nada'):perf?'¡Las has visto todas!':`${pl2(r.ok,'amenaza vista','amenazas vistas')}${r.miss.length?`, ${r.miss.length} sin ver`:''}`}</p>`;
    const items=amzG(e.thr).map(g=>{const T=e.thr.filter(y=>y.g===g),ok=r.fd.includes(g);return `<li class="${ok?'y':'n'}">${T[0].kind==='mate'?`${T.map(y=>`<b>${y.san}</b>`).join(' o ')} ${T.length>1?'son':'es'} jaque mate.`:amzWhy(T.sort((a,b)=>b.gain-a.gain)[0],e.me)}</li>`});
    for(const b of r.bad)items.push(`<li class="x"><b>${b.san}</b> ${b.c?'no te gana nada: lo tienes bien defendido':'no amenaza nada directo'}.</li>`);
    if(items.length)x+=`<ul class="vbl">${items.join('')}</ul>`;else x+=`<p class="ln">Puedes jugar tranquilo: no hay capturas que te ganen material ni mates.</p>`;
    if(e.thr.length&&act.best&&act.best.net>=-1)return x+`<div class="lact">${btn('amzdef','Defiéndete',1)}${act.i+1<L?btn('amznext','Saltar'):btn('amznext','Ver resultado')}</div>`;
    if(e.thr.length&&act.best)x+=`<p class="ln">Aquí ya no hay forma de salvarlo todo: lo menos malo era <b>${act.best.san}</b>.</p>`;
    return x+`<div class="lact">${nx}</div>`}
  if(act.st==='def')return x+`<p class="ln">Te toca: juega una jugada que <b>lo salve todo</b> (mover la pieza, defenderla, tapar o contraatacar con algo más gordo).</p>${act.msg?`<p class="ln">${act.msg}</p>`:''}<div class="lact">${btn('amzsol','Ver una defensa')}${btn('amzquit','Parar')}</div>`;
  if(act.st==='defok')return x+`<p class="okm">${act.msg}</p><div class="lact">${nx}</div>`;
  return x+`${act.msg?`<p class="ln">${act.msg}</p>`:''}<p class="ln">Una defensa: <b>${act.best.san}</b> (flecha azul).</p><div class="lact">${nx}</div>`}
// ---------- simultáneas: tú contra tres rivales a la vez, con blancas en los tres tableros ----------
const SIM_SETS=[['suave','Suaves',['pepa','toni','lucia']],['media','Intermedios',['ramon','nora','marco']],['fuerte','Fuertes',['sofia','dimitri','elena']]];
let simSet=store.get('simSet','media'),simQ=[],simBusy=false;
if(!SIM_SETS.some(s=>s[0]===simSet))simSet='media';
const simSave=()=>{try{if(act&&act.type==='sim'&&act.st==='run')store.set('sim',{set:act.set,cur:act.cur,boards:act.boards.map(b=>({rid:b.rid,mv:b.mv,st:b.st==='think'?'think':b.st,res:b.res,why:b.why,gid:b.gid}))});else store.set('sim',null)}catch(e){}};
function simIntro(){cancel();clk=null;tab='play';setHash('simultaneas');loadStart();pc='w';const sv=store.get('sim',null);
  act={type:'sim',st:'intro',saved:sv&&Array.isArray(sv.boards)&&sv.boards.length===3?sv:null};game=null;over=null;render()}
function simStart(sv){cancel();simQ=[];simBusy=false;const S=SIM_SETS.find(s=>s[0]===(sv?sv.set:simSet))||SIM_SETS[1];
  act={type:'sim',st:'run',set:S[0],cur:0,boards:(sv?sv.boards:S[2].map(rid=>({rid,mv:[],st:'you'}))).map(b=>Object.assign({rid:b.rid,mv:b.mv||[],st:b.st||'you',res:b.res||null,why:b.why||'',gid:b.gid||null}))};
  game=null;over=null;pc='w';const c=sv?Math.max(0,act.boards.findIndex(b=>b.st==='you')):0;act.boards.forEach((b,i)=>{if(b.st==='think')simQ.push(i)});simGo(c<0?0:c);simRun()}
// carga un tablero en el tablero de verdad (con su lista de jugadas)
function simLoad(b){loadStart();for(const u of b.mv){const m=uciMove(u);if(!m)break;m.san=san(m,legal());make(m);moves.push(m);keys.push(key())}}
// lo mismo para un tablero que no se ve (dentro de withSaved): sin tocar la selección ni lo que se ve
function simReplay(b){setPos(START_FEN);moves=[];keys=[key()];for(const u of b.mv){const m=uciMove(u);if(!m)break;make(m);moves.push(m);keys.push(key())}}
const simPos=b=>{if(b._k!==b.mv.length){b._pos=withSaved(()=>{simReplay(b);return B.slice()});b._k=b.mv.length}return b._pos};
let simTok=0;
function simGo(i){if(!act||act.type!=='sim')return;act.cur=i;const b=act.boards[i];simLoad(b);over=b.st==='over'?b.why:null;sel=-1;hint=null;promo=null;render()}
// ¿se ha acabado? (mismas reglas que una partida normal)
function simEndOf(b){const ov=over;const r=withSaved(()=>{simReplay(b);checkEnd();return over});over=ov;return r}
function simFinish(i,why){const b=act.boards[i];b.st='over';b.why=why;b.res=/Has ganado/.test(why)?'w':/Gana la máquina/.test(why)?'l':'d';
  b.why=why.replace('Gana la máquina','Gana '+RIVM[b.rid].n);
  // se guarda como una partida más (no cuenta para el Elo: en una simultánea la atención está repartida)
  if(b.mv.length>=2){const g={id:Date.now()+i,date:today(),pc:'w',opp:RIVM[b.rid].elo,start:null,moves:b.mv.slice(),res:b.res,aids:true,exam:0,qm:false,tc:null,why:b.why,rep:null,from:null,rated:false,sim:1,riv:b.rid,rivN:RIVM[b.rid].n};
    coach[b.res]++;games.unshift(g);games=games.slice(0,GAMES_MAX);saveGames();saveCoach();b.gid=g.id}
  sfx('end');if(act.boards.every(x=>x.st==='over')){act.st='done';store.set('sim',null)}}
function simMove(m){// tu jugada en el tablero que ves
  const i=act.cur,b=act.boards[i];if(b.st!=='you')return;applyMove(m);b.mv.push(uci(m));
  if(over){simFinish(i,over);simSave();render();return}
  b.st='think';simQ.push(i);simSave();render();simRun();
  const nx=simNextYou(i);if(nx>=0)later(()=>{if(act&&act.type==='sim'&&act.cur===i&&act.boards[nx].st==='you')simGo(nx)},450)}
function simNextYou(i){for(let k=1;k<=3;k++){const j=(i+k)%3;if(act.boards[j].st==='you')return j}return -1}
// los rivales piensan de uno en uno
function simRun(){
  if(simBusy&&Date.now()-simBusy<25000)return;if(!simQ.length||!act||act.type!=='sim')return;const i=simQ.shift(),b=act.boards[i],R=RIVM[b.rid],P=rivProf(R),me=act,tok=++simTok;
  const h=b.mv,bk=(()=>{if(h.length>=16)return null;const c=R.bk.map(l=>l.split(' ')).filter(l=>l.length>h.length&&h.every((u,k)=>l[k]===u)).map(l=>l[h.length]);return c.length?c[Math.floor(Math.random()*c.length)]:null})();
  simBusy=Date.now();
  const done=u=>{if(tok!==simTok)return;simBusy=false;if(act!==me)return;if(u){b.mv.push(u);if(act.cur===i){const m=uciMove(u);if(m){applyMove(m)}}else sfx('move')}
    const e=simEndOf(b);if(e)simFinish(i,e);else b.st='you';
    if(act.cur!==i&&act.boards[act.cur].st!=='you'&&b.st==='you')simGo(i);else render();
    simSave();simRun()};
  if(bk){later(()=>done(bk),300);return}
  const st=withSaved(()=>{simReplay(b);return snap()});
  const lv=P.sf?(sfState==='ready'?{sf:true,elo:P.elo,clock:60000,cap:P.elo>=2300?1200:700}:FALLBACK):P;
  if(P.sf&&sfState==='loading'){sfBoot();simBusy=false;simQ.unshift(i);sfWait=()=>simRun();return}
  think(lv,r=>done(r?rUci(r):null),st)}
function simBar(){if(!act||act.type!=='sim'||act.st==='intro')return'';
  return act.boards.map((b,i)=>{const R=RIVM[b.rid],tx=b.st==='over'?(b.res==='w'?'Ganas':b.res==='l'?'Pierdes':'Tablas'):b.st==='you'?'Te toca':'Piensa…';
    const pos=simPos(b);let g='';for(let s=0;s<64;s++){const p=pos[s];g+=`<i class="${((s>>3)+(s&7))&1?'d':''}">${p?glyph(p):''}</i>`}
    return `<button class="simb${i===act.cur?' on':''} st-${b.st}${b.res?' r-'+b.res:''}" data-a="simgo" data-i="${i}"><span class="vh">Tablero ${i+1}, contra ${R.n}: ${tx}</span><span class="simg" aria-hidden="true">${g}</span><span class="simt" aria-hidden="true">${rivAv(R,'rav-s')}<b>${R.n}</b></span><span class="sims" aria-hidden="true">${tx}</span></button>`}).join('')}
function simPanel(){
  const S=SIM_SETS.find(s=>s[0]===(act.set||simSet))||SIM_SETS[1];
  if(act.st==='intro'){
    return `<button class="back" data-a="simx">← Volver a jugar</button><h2>Simultáneas</h2><p class="ln">Juegas a la vez contra tres rivales de la liga, con blancas en los tres tableros, como los maestros en las exhibiciones. Después de cada jugada tuya pasas al siguiente tablero mientras ese rival piensa.</p>
      <p class="lab">Rivales</p><div class="seg" id="segSim">${SIM_SETS.map(([k,t])=>`<button data-a="simset" data-v="${k}" class="${simSet===k?'on':''}">${t}</button>`).join('')}</div>
      <p class="sub" style="margin-top:8px">${(SIM_SETS.find(s=>s[0]===simSet)||S)[2].map(id=>`${RIVM[id].n} (${RIVM[id].elo})`).join(' · ')}</p>
      <div class="lact">${btn('simgo0','Empezar',1)}${act.saved?btn('simres','Continuar la que dejaste'):''}</div><p class="note">Las partidas se guardan en tu historial para analizarlas, pero no cuentan para tu Elo: en una simultánea la atención está repartida.</p>`}
  const B3=act.boards,w=B3.filter(b=>b.res==='w').length,d=B3.filter(b=>b.res==='d').length,l=B3.filter(b=>b.res==='l').length;
  if(act.st==='done'){
    const v=w===3?'¡Pleno! Has ganado los tres tableros.':w>l?'Buena simultánea: ganas más de lo que pierdes.':w===l?'Simultánea igualada.':'Los rivales han ganado esta vez. Prueba con un grupo más suave.';
    return `<button class="back" data-a="simx">← Volver a jugar</button><h2>Simultáneas</h2><p class="okm">+${w} =${d} −${l}</p><p class="ln">${v}</p>
      <ul class="siml">${B3.map((b,i)=>`<li><b>${RIVM[b.rid].n}</b>: ${escH(b.why)}${b.gid?` <button class="linkb" data-a="simrev" data-g="${b.gid}">Analizar</button>`:''}</li>`).join('')}</ul>
      <div class="lact">${btn('simagain','Otra simultánea',1)}${btn('simx','Volver a jugar')}</div>`}
  const b=B3[act.cur],R=RIVM[b.rid];
  return `<p class="lg">Simultánea · tablero ${act.cur+1} de 3 · ${S[1].toLowerCase()}</p><h2>Contra ${R.n} <small class="sub">${R.elo} Elo</small></h2>
    <p class="ln">${b.st==='over'?`<b>${escH(b.why)}</b>`:b.st==='you'?'Te toca. Al mover pasarás al siguiente tablero.':`${R.n} está pensando…`}</p>
    <p class="sub">Marcador: +${w} =${d} −${l}${B3.some(x=>x.st!=='over')?` · quedan ${B3.filter(x=>x.st!=='over').length} partidas`:''}</p>
    <div class="lact">${btn('simquit','Abandonar la simultánea')}</div>`}
// ---------- reescribe la historia: juegas el bando que perdió una partida famosa, desde su error decisivo ----------
// hp (en GM) es la media jugada en la que el perdedor cometió el error que más le costó (calculado con Stockfish en build_historia.js).
const HIST_LV=[[1600,'Suave'],[2000,'Fuerte'],[2600,'Maestro']];
let histLv=store.get('histLv',2000),histB=store.get('histB',{});if(!HIST_LV.some(l=>l[0]===histLv))histLv=2000;if(!histB||typeof histB!=='object')histB={};
const HISTC={};
function histR(id){if(HISTC[id])return HISTC[id];const p=String(id).split(':'),g=GM.find(x=>x.id===p[1]);if(!g)return null;
  const win=g.res==='1-0'?g.w:g.b;
  return HISTC[id]={id,n:win,elo:+p[2]||2000,tag:'Reescribe la historia',c:'#5d4037',sty:null,bk:[],hist:g.id,
    s:{hi:[`Soy ${win}. Esta partida ya la gané una vez.`],cap:['Como en la partida original.','Esto ya lo viví.'],lost:['Esto no pasó en la partida original…'],
     win:['La historia se repite.'],lose:['Estás cambiando la historia.'],endW:['La historia se repite.'],endL:['Has cambiado la historia. Bien jugado.'],draw:['Tablas… eso no lo cuentan los libros.']}}}
const histLoser=g=>g.res==='1-0'?'b':'w',histLN=g=>g.res==='1-0'?g.b:g.w;
function histList(){cancel();clk=null;tab='reto';setHash('historia');loadStart();pc='w';act={type:'hist'};render()}
function histStart(id){const g=GM.find(x=>x.id===id);if(!g||g.hp==null)return;
  const fen=withSaved(()=>{setPos(START_FEN);for(let i=0;i<g.hp;i++){const m=uciMove(g.mv[i]);if(!m)break;make(m)}return toFen().replace(/ \d+$/,' '+(Math.floor(g.hp/2)+1))});
  if(playFrom(fen,histLoser(g),`«${g.t}»`)===false)return;game.riv='h:'+g.id+':'+histLv;game.opp=histLv;game.hist=g.id;rivSay('hi',1);render()}
function histRealSan(g){return withSaved(()=>{setPos(START_FEN);for(let i=0;i<g.hp;i++){const m=uciMove(g.mv[i]);if(!m)return'?';make(m)}const m=uciMove(g.mv[g.hp]);return m?san(m,legal()):'?'})}
function histPanel(){
  const RES={w:['¡Ganada!','up'],d:['Salvada','up'],l:['Perdida','down']};
  let x=`<button class="back" data-a="histx">← Volver a los desafíos</button><h2>Reescribe la historia</h2>
    <p class="ln">Doce partidas famosas, justo antes del error que decidió cada una. Juegas en el lugar del que perdió, contra Stockfish en el papel del ganador. ¿Lo habrías hecho mejor?</p>
    <p class="lab">Fuerza del ganador</p><div class="seg" id="segHist">${HIST_LV.map(([e,t])=>`<button data-a="histlv" data-v="${e}" class="${histLv===e?'on':''}">${t} · ${e}</button>`).join('')}</div><div class="hlist">`;
  for(const g of GM){if(g.hp==null)continue;const b=histB[g.id],L=histLoser(g);
    x+=`<div class="hcard"><div><b>${g.t}</b><span class="sub">${g.w} – ${g.b} · ${g.y}</span>
      <span class="sub">Juegas con ${L==='w'?'blancas':'negras'} desde la jugada ${Math.floor(g.hp/2)+1}, contra ${L==='w'?g.b:g.w}.</span></div>
      ${b?`<span class="hres ${RES[b][1]}">${RES[b][0]}</span>`:''}<button class="btn" data-a="histgo" data-id="${g.id}">Jugar</button></div>`}
  return x+'</div>'}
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
// ---------- adivina la valoración: ¿quién está mejor y por cuánto? ----------
// Posiciones valoradas con Stockfish (tools/build_valor.js): [fen, centipeones desde las blancas, mejor jugada, origen]
const VALP=/*VAL*/[]/*FINVAL*/;
const VAL_B=[['Ganan las negras','−−'],['Mejor las negras','−'],['Igualada','='],['Mejor las blancas','+'],['Ganan las blancas','++']];
const valBand=v=>v<=-300?0:v<=-100?1:v<100?2:v<300?3:4;
let valRec=store.get('valRec',{best:0,n:0});if(!valRec||typeof valRec!=='object')valRec={best:0,n:0};
function valIntro(){cancel();clk=null;tab='reto';setHash('valoracion');loadStart();pc='w';act={type:'val',st:'intro'};render()}
function valStart(){cancel();const by=[[],[],[],[],[]];for(const e of VALP)by[valBand(e[1])].push(e);
  const L=[];for(const b of by){const x=b.slice().sort(()=>Math.random()-.5);L.push(...x.slice(0,2))}
  act={type:'val',st:'ask',list:L.sort(()=>Math.random()-.5),i:0,pts:0,res:[]};valLoad()}
function valLoad(){const e=act.list[act.i];loadStart(e[0]);pc='w';act.st='ask';act.pick=null;render()}
function valAnswer(k){if(!act||act.type!=='val'||act.st!=='ask')return;const e=act.list[act.i],b=valBand(e[1]),d=Math.abs(k-b),p=d===0?2:d===1?1:0;
  act.pick=k;act.pts+=p;act.res.push(p);act.st='shown';sfx(p===2?'move':p?'check':'capture');render()}
function valNext(){if(act.i+1<act.list.length){act.i++;valLoad();return}
  act.st='done';act.prev=valRec.best||0;act.rec=act.pts>act.prev;valRec={best:Math.max(act.prev,act.pts),n:(valRec.n||0)+1};store.set('valRec',valRec);loadStart();render()}
function valEvalTxt(v){return Math.abs(v)>MATE-1000?`mate en ${Math.ceil((MATE-Math.abs(v))/2)} para las ${v>0?'blancas':'negras'}`:(v>0?'+':v<0?'−':'')+(Math.abs(v)/100).toFixed(1).replace('.',',')}
function valArrows(){if(!act||act.type!=='val'||act.st!=='shown')return[];const m=uciMove(act.list[act.i][2]);return m?[{m,c:'#2f9e44'}]:[]}
function valPanel(){
  if(act.st==='intro')return `<button class="back" data-a="valx">← Volver a los desafíos</button><h2>Adivina la valoración</h2>
    <p class="ln">Mira la posición y di quién está mejor y por cuánto, como haría un entrenador antes de calcular nada. Luego Stockfish te dice la verdad y la jugada clave.</p>
    <p class="sub">10 posiciones de partidas reales. Acertar la franja exacta vale 2 puntos; quedarte a una, 1. Fíjate en el material, pero también en los reyes, las piezas activas y las amenazas.</p>
    <div class="lact">${btn('valgo','Empezar',1)}</div>${valRec.best?`<p class="sub">Tu récord: ${valRec.best} de 20.</p>`:''}`;
  if(act.st==='done'){const v=act.pts>=17?'¡Ojo de analista!':act.pts>=13?'Muy buen criterio.':act.pts>=9?'Vas bien: el material no lo es todo.':'Al principio cuesta: cuenta material y luego mira qué rey está peor.';
    return `<button class="back" data-a="valx">← Volver a los desafíos</button><h2>Adivina la valoración</h2><p class="okm">${act.pts} de 20</p>
      <p class="ln">${v} ${act.rec?(act.prev?`¡Nuevo récord! (antes ${act.prev})`:'Primer récord.'):`Tu récord: ${act.prev}.`}</p>
      <div class="lact">${btn('valgo','Otra serie',1)}${btn('valx','Volver')}</div>`}
  const e=act.list[act.i],b=valBand(e[1]),mat=(()=>{let s=0;for(const p of B)if(p){const v=V1[p.toLowerCase()];s+=p<'a'?v:-v}return s})();
  let x=`<p class="lg">Adivina la valoración · ${act.i+1} de ${act.list.length} · ${pl2(act.pts,'punto','puntos')}</p><p class="ln">Mueven las <b>${colN(T)}</b>. ¿Cómo está la posición?</p>`;
  x+=`<div class="valopts">${VAL_B.map(([t,s],k)=>`<button class="valo${act.st==='shown'?(k===b?' ok':k===act.pick?' ko':''):''}" data-a="valp" data-k="${k}"${act.st==='shown'?' disabled':''}><b>${s}</b><span>${t}</span></button>`).join('')}</div>`;
  if(act.st==='shown'){const p=act.res[act.res.length-1],m=uciMove(e[2]),bs=m?san(m,legal()):e[2],pw=Math.abs(e[1])>MATE-1000?(e[1]>0?100:0):Math.round(Wp(cpOf(e[1])));
    x+=`<p class="okm">${p===2?'¡Exacto!':p===1?'Casi: te has quedado a una.':'No: era otra cosa.'}</p>
      <div class="anaev"><div class="anabar" role="img" aria-label="Valoración: ${valEvalTxt(e[1])}"><i style="width:${pw}%"></i></div><p class="ln">Stockfish: <b>${valEvalTxt(e[1])}</b> · ${VAL_B[b][0].toLowerCase()}. La jugada clave: <b>${bs}</b> (flecha verde).</p></div>
      <p class="sub">Material: ${mat===0?'igualado':`${mat>0?'blancas':'negras'} +${Math.abs(mat)}`}.${Math.abs(e[1])<MATE-1000&&Math.abs(e[1]-mat*100)>=200?' Aquí pesa más otra cosa que el material: el rey, la actividad de las piezas o una táctica.':''}</p>
      <div class="lact">${btn('valnext',act.i+1<act.list.length?'Siguiente':'Ver resultado',1)}</div>`}
  return x}
// ---------- estructuras de peones: el plan de cada bando en seis estructuras típicas ----------
// Posiciones sacadas de aperturas reales (comprobadas con Stockfish: todas cerca del equilibrio). Flechas: ideas del plan.
const ESTR=[
 {id:'iqp',t:'Peón aislado de dama',fen:'r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 b - - 5 10',side:'w',from:'Caro-Kann, ataque Panov',
  intro:'El peón de d4 no tiene peones vecinos en las columnas c y e: ningún peón puede defenderlo. En el final es una debilidad, pero en el medio juego da espacio y dos casillas muy buenas, e5 y c5, para tus piezas.',
  w:['Juega activo y ataca: un caballo en e5, el alfil apuntando a h7 y la torre por la tercera fila.','La ruptura d4-d5 abre el juego cuando tus piezas están mejor colocadas que las del rival.','Evita los cambios: cada pieza que sale del tablero acerca el final, donde el peón aislado solo es una debilidad.'],
  b:['Bloquea el peón: un caballo en d5 es la pieza ideal, porque ningún peón puede echarlo.','Cambia piezas, sobre todo las que atacan a tu rey.','En el final, ataca el peón con las torres y el rey: es tu objetivo.'],
  aw:['f3e5','d4d5','d1d3'],ab:['e7f6','b7b6']},
 {id:'carlsbad',t:'Carlsbad: el ataque de minorías',fen:'r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 b - - 5 11',side:'w',from:'Gambito de Dama, variante del cambio',
  intro:'Tras el cambio en d5, las blancas tienen dos peones contra tres en el flanco de dama (a y b contra a, b y c). Parece raro, pero atacar allí con menos peones sirve para dejarle al rival un peón débil.',
  w:['Ataque de minorías: b4 y b5 para cambiar en c6 y dejar a las negras un peón retrasado o aislado.','La torre de b1 apoya el avance; cuando se abra la columna c, llévala allí para atacar ese peón.','Otra idea: f3 y e4 para romper en el centro si las negras atacan tu rey.'],
  b:['Juega en el flanco de rey: caballo a e4, ...Cg6 y ...f5, a por el rey blanco.','Cuando llegue b5, a veces conviene responder ...c5 o recapturar con el peón de a6 para no dejar c6 débil.','Cambia tu alfil de c8 por el de d3 (por f5 o g4): es el mejor defensor blanco.'],
  aw:['b2b4','b4b5'],ab:['f6e4','f8g6','f7f5']},
 {id:'cadena',t:'La cadena de peones',fen:'r1b1kb1r/pp3ppp/1qn1p3/3pPn2/3P4/2N2N2/PP2BPPP/R1BQK2R w KQkq - 3 9',side:'b',from:'Defensa Francesa, variante del avance',
  intro:'Una cadena: los peones blancos e5 y d4 contra los negros e6 y d5. La regla clásica dice que una cadena se ataca por su base, el peón que sostiene a los demás (aquí, d4).',
  w:['Sostén d4: si cae, toda la cadena se viene abajo. Ca4 gana tiempo atacando a la dama.','Tienes más espacio en el flanco de rey: ataca allí, por ejemplo con g4 para echar al caballo de f5.','Coloca el alfil de c1 en e3 para defender d4 y meter más piezas en la lucha.'],
  b:['Presiona d4, la base de la cadena, con los caballos de c6 y f5 y la dama en b6.','Después, ...f6 golpea la cabeza de la cadena (e5) y abre la columna f para tu torre.','Tu alfil de c8 está encerrado detrás de e6: sácalo por d7 o cámbialo.'],
  aw:['g2g4','c3a4'],ab:['f7f6','f5d4']},
 {id:'sicil',t:'El pequeño centro siciliano',fen:'r1bq1rk1/1p2bppp/p1nppn2/8/3NPP2/2N1B3/PPP1B1PP/R3QRK1 b - - 4 10',side:'b',from:'Defensa Siciliana, Scheveningen',
  intro:'Las negras tienen un centro pequeño pero muy sólido (peones de d6 y e6) y la columna c semiabierta. Las blancas tienen más espacio y apuntan al rey negro.',
  w:['Ataca en el flanco de rey: Dg3, f5 o e5, y a veces g4-g5 para echar al caballo de f6.','La ruptura e4-e5 abre líneas contra el rey: prepárala bien.','Vigila tu caballo de c3: es el blanco del contraataque negro.'],
  b:['Contraataca en el flanco de dama: ...Dc7, ...b5 y ...b4 para echar al caballo de c3, y presión en la columna c.','Las rupturas ...d5 o ...e5 liberan tu juego en el momento justo.','No te quedes esperando: si solo ataca uno, su ataque llega primero.'],
  aw:['f4f5','e4e5','e1g3'],ab:['b7b5','d8c7','d6d5']},
 {id:'stonewall',t:'El Stonewall',fen:'r2q1rk1/pb3ppp/1pnbpn2/2ppN3/3P1P2/2PBP3/PP1N2PP/R1BQ1RK1 w - - 2 10',side:'w',from:'Apertura de peón de dama, sistema Stonewall',
  intro:'Las blancas levantan un muro con los peones de c3, d4, e3 y f4. La casilla e5 es un puesto fijo para el caballo; a cambio, e4 queda como un agujero para las negras.',
  w:['El caballo de e5 es la pieza clave: apóyalo y no lo cambies sin motivo.','Ataca al rey: Df3 o Tf3-h3, y g4-g5 para echar al caballo de f6.','Tu alfil de c1 es el «malo» (detrás de tus peones): sácalo por d2 y e1 hasta h4.'],
  b:['Ocupa e4 con un caballo: es tu casilla fuerte, ningún peón blanco puede echarlo.','Desafía al caballo de e5 con ...Cd7 o cámbialo en el momento justo.','Juega en el flanco de dama: ...c4 y ...b5-b4.'],
  aw:['f1f3','g2g4','d1f3'],ab:['f6e4','c5c4']},
 {id:'mayoria',t:'Mayorías en el final',fen:'2r3k1/pp3ppp/4n3/8/8/2N5/PPP2PP1/3R2K1 w - - 0 22',side:'w',from:'Final de torre y caballo',
  intro:'En el final cuentan las mayorías: las blancas tienen tres peones contra dos en el flanco de dama y las negras, tres contra dos en el de rey. Quien antes consiga un peón pasado suele ganar.',
  w:['Activa el rey: en el final es una pieza fuerte. Rf1, Re2 y Rd3.','Avanza la mayoría empezando por el peón sin rival delante (el candidato, aquí el de c) y apóyalo con los demás: b4, c4, c5…','Las torres, detrás de los peones pasados: los empujan y los defienden.'],
  b:['Haz lo mismo en tu flanco: rey al centro y avanza los peones de f, g y h.','Frena la mayoría blanca con el rey y la torre en la columna c.','Cambia piezas solo si tu peón pasado llega antes que el suyo.'],
  aw:['g1f1','b2b4','c2c4'],ab:['g8f8','f7f5']}];
let estrB=store.get('estr',{});if(!estrB||typeof estrB!=='object')estrB={};
function estrMap(){
  let x=`<p class="lead">Los peones marcan el plan. Aquí tienes seis estructuras típicas: qué busca cada bando y, cuando lo tengas claro, a jugarlas contra la máquina.</p><article class="lvl"><div class="topics">`;
  ESTR.forEach((E,i)=>{const r=estrB[E.id];
    x+=`<button class="topic${r?' hecho':''}" data-estr="${E.id}"><span class="tick">${r?'✓':i+1}</span><span class="tt">${E.t}<small>${E.from}</small></span>${r?`<span class="sub">${r==='w'?'ganada':r==='d'?'tablas':'jugada'}</span>`:''}</button>`});
  return x+'</article>'}
function estrSide(){const n=ESTR.filter(E=>estrB[E.id]).length;return `<h2>Estructuras de peones</h2><div class="elo"><b>${n}</b><span>de ${ESTR.length} jugadas</span></div><p class="sub">Elige una estructura, lee el plan de cada bando y juégala contra la máquina. Se juega al nivel que tengas elegido en «Jugar».</p>`}
function estrOpen(id){const E=ESTR.find(x=>x.id===id);if(!E)return;cancel();clk=null;tab='ruta';setHash('estructuras');loadStart(E.fen);act={type:'estr',id,side:E.side};pc=E.side;render()}
function estrArrows(){if(!act||act.type!=='estr')return[];const E=ESTR.find(x=>x.id===act.id);if(!E)return[];
  return (act.side==='w'?E.aw:E.ab).map(u=>({m:{f:sqi(u.slice(0,2)),t:sqi(u.slice(2,4))},c:act.side==='w'?'#2f6fed':'#e8890c'}))}
function estrPanel(){const E=ESTR.find(x=>x.id===act.id),P=act.side==='w'?E.w:E.b,r=estrB[E.id];
  return `<button class="back" data-a="estrx">← Volver a las estructuras</button><h2>${E.t}</h2><p class="sub">${E.from}</p><p class="ln">${E.intro}</p>
    <div class="seg" id="segEstr" style="margin:6px 0 10px">${[['w','Plan de las blancas'],['b','Plan de las negras']].map(([c,t])=>`<button data-a="estrside" data-v="${c}" class="${act.side===c?'on':''}">${t}</button>`).join('')}</div>
    <ul class="estrl">${P.map(t=>`<li>${t}</li>`).join('')}</ul><p class="note">Las flechas del tablero marcan las ideas del plan de las ${colN(act.side)}.</p>
    <div class="lact">${btn('estrplay','Jugar con '+colN(act.side),1)}${btn('estrana','Analizarla')}</div>${r?`<p class="sub">Ya la has jugado: ${r==='w'?'la ganaste':r==='d'?'acabó en tablas':'esta vez ganó la máquina'}.</p>`:''}`}
// ---------- entrenar las coordenadas ----------
let coRec=Object.assign({},store.get('coord',{})),coMode=store.get('coMode','find'),coSide=store.get('coSide','w');
const coBest=()=>Math.max(0,...Object.values(coRec).filter(v=>typeof v==='number'));
function coordIntro(){cancel();clk=null;tab='reto';setHash('coordenadas');loadStart();pc=coSide==='b'?'b':'w';act={type:'coord',st:'intro'};render()}
function coNext(prev){let t;do t=Math.floor(Math.random()*64);while(t===prev);return t}
function coOpts(t){
  const r=t>>3,c=t&7,o=new Set([t,63-t]);
  const add=x=>{if(o.size<4&&x>=0&&x<64)o.add(x)};
  add(r*8+((c+1+Math.floor(Math.random()*7))%8));add(((r+1+Math.floor(Math.random()*7))%8)*8+c);
  while(o.size<4)o.add(Math.floor(Math.random()*64));
  return [...o].sort(()=>Math.random()-.5)}
function coordStart(){
  cancel();loadStart();const side=coSide==='r'?(Math.random()<.5?'w':'b'):coSide;pc=side;
  act={type:'coord',st:'run',mode:coMode,side,score:0,miss:0,end:Date.now()+30000,target:coNext(-1),flash:null};
  if(act.mode==='name')act.opts=coOpts(act.target);
  const me=act;me.tm=setInterval(()=>{if(act!==me){clearInterval(me.tm);return}const left=me.end-Date.now();
    const el=$('coordT');if(el)el.textContent=Math.max(0,left/1000).toFixed(1).replace('.',',');if(left<=0){clearInterval(me.tm);coordEnd()}},100);
  render()}
function coFlash(sq,ok){const me=act;act.flash={sq,ok,until:Date.now()+300};setTimeout(()=>{if(act===me&&me.flash&&Date.now()>=me.flash.until){me.flash=null;renderBoard()}},320)}
function coordTap(sq){
  if(!act||act.st!=='run'||act.mode!=='find')return;
  if(sq===act.target){act.score++;coFlash(sq,true);act.target=coNext(sq);sfx('move')}
  else{act.miss++;coFlash(sq,false)}
  render()}
function coordPick(v){
  if(!act||act.st!=='run'||act.mode!=='name')return;const t=act.target;
  if(v===t){act.score++;coFlash(t,true);sfx('move')}else{act.miss++;coFlash(t,false);act.wrong={pick:v,t}}
  act.target=coNext(t);act.opts=coOpts(act.target);render()}
function coordEnd(){
  if(!act||act.type!=='coord'||act.st!=='run')return;clearInterval(act.tm);
  const k=act.mode+'_'+act.side;act.prev=coRec[k]||0;act.rec=act.score>act.prev;if(act.rec)coRec[k]=act.score;coRec.n=(coRec.n||0)+1;store.set('coord',coRec);
  act.st='done';act.flash=null;render()}
function coordPanel(){
  const recs=[['find','Encuentra la casilla'],['name','Nombra la casilla']].map(([m,t])=>`${t}: ${['w','b'].map(s=>`${coRec[m+'_'+s]||'—'} con ${s==='w'?'blancas':'negras'}`).join(' · ')}`).join('<br>');
  if(act.st==='intro')return `<button class="back" data-a="coordx">← Volver a los desafíos</button><h2>Entrena las coordenadas</h2><p class="ln">Saber al instante el nombre de cada casilla te ayuda a leer partidas, a seguir las explicaciones y a calcular. Tienes 30 segundos: ¿cuántas aciertas?</p>`+
    `<p class="lab">Modo</p><div class="seg" id="segCoM">${[['find','Encuentra la casilla'],['name','Nombra la casilla']].map(([k,t])=>`<button data-a="com" data-v="${k}" class="${coMode===k?'on':''}">${t}</button>`).join('')}</div>`+
    `<p class="lab">Ves el tablero desde</p><div class="seg" id="segCoS">${[['w','Blancas'],['b','Negras'],['r','Al azar']].map(([k,t])=>`<button data-a="cos" data-v="${k}" class="${coSide===k?'on':''}">${t}</button>`).join('')}</div>`+
    `<div class="lact">${btn('cogo','Empezar',1)}</div><p class="sub">Tus récords<br>${recs}</p>`;
  if(act.st==='run'){
    let x=`<div class="corow"><span class="cot" id="coordT">${Math.max(0,(act.end-Date.now())/1000).toFixed(1).replace('.',',')}</span><span>Aciertos <b>${act.score}</b></span><span>Fallos <b>${act.miss}</b></span></div>`;
    if(act.mode==='find')x+=`<p class="ln">Toca la casilla <b class="cotg">${sqn(act.target)}</b></p>`;
    else x+=`<p class="ln">¿Qué casilla es la marcada?</p><div class="coopts">${act.opts.map(o=>`<button class="btn" data-a="coopt" data-v="${o}">${sqn(o)}</button>`).join('')}</div>${act.wrong?`<p class="sub">La anterior era ${sqn(act.wrong.t)}, no ${sqn(act.wrong.pick)}.</p>`:''}`;
    return x+`<div class="lact">${btn('coquit','Parar')}</div>`}
  const v=act.score>=25?'¡Velocidad de maestro!':act.score>=15?'Muy bien: ya te mueves con soltura por el tablero.':act.score>=8?'Bien. Si lo repites unos días, notarás la diferencia.':'Al principio cuesta. Repítelo unos días y verás cómo mejora.';
  return `<button class="back" data-a="coordx">← Volver a los desafíos</button><h2>Entrena las coordenadas</h2><p class="okm">${act.score} ${act.score===1?'acierto':'aciertos'}</p><p class="ln">${act.miss} ${act.miss===1?'fallo':'fallos'} · ${act.mode==='find'?'Encuentra la casilla':'Nombra la casilla'} con ${act.side==='w'?'blancas':'negras'}. ${act.rec?(act.prev?`¡Nuevo récord! (antes ${act.prev})`:'¡Primer récord!'):`Tu récord: ${act.prev}.`}</p><p class="sub">${v}</p>`+
    `<div class="lact">${btn('cogo','Otra vez',1)}${btn('coint','Cambiar de modo')}</div>`}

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

// ---------- estadísticas ----------
let stF=store.get('stF','all');
const pctOf=(a,b)=>b?Math.round(100*a/b):0,fmt1=x=>(Math.round(x*10)/10).toLocaleString('es-ES');
const stGames=()=>games.filter(g=>stF==='all'||(stF==='imp')===!!g.src);
// barra fina de ganadas / tablas / perdidas (las cifras van escritas al lado)
function stSeg(w,d,l,lab){
  const s=(v,c,t)=>v?`<i class="sg-${c}" style="flex:${v}" title="${t}: ${v}"></i>`:'';
  return `<span class="sgbar" role="img" aria-label="${lab}: ${w} ganadas, ${d} tablas, ${l} perdidas">${s(w,'w','Ganadas')}${s(d,'d','Tablas')}${s(l,'l','Perdidas')}</span>`}
const stMtr=(v,max,lab)=>`<span class="mtr" role="img" aria-label="${lab}"><i style="width:${max&&v>0?Math.max(2,Math.min(100,100*v/max)):0}%"></i></span>`;
// línea de precisión de las últimas partidas analizadas (de la más antigua a la más reciente)
function stSpark(A){
  if(A.length<2)return'';const W=120,H=34,v=A.map(g=>g.an.acc[0]),lo=Math.max(0,Math.min(...v)-5),hi=Math.min(100,Math.max(...v)+5),sp=Math.max(10,hi-lo);
  const P=v.map((a,i)=>[4+i*(W-8)/(v.length-1),H-4-(a-lo)/sp*(H-8)]),last=P[P.length-1];
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Precisión de tus últimas ${v.length} partidas analizadas: de ${v[0]} % a ${v[v.length-1]} %"><path d="${P.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')}" fill="none" stroke="var(--acc2)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`+
    `<circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4" fill="var(--acc2)" stroke="var(--bg)" stroke-width="2"/>`+
    P.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="9" fill="transparent"><title>${A[i].date.split('-').reverse().join('/')}: ${v[i]} %</title></circle>`).join('')+`</svg>`}
function statsCard(){
  const hasImp=games.some(g=>g.src);if(!hasImp&&stF!=='all')stF='all';
  let x=`<article class="card"><h2>Estadísticas</h2>`;
  if(hasImp)x+=`<div class="seg" id="segSt">${[['all','Todas'],['here','Máquina'],['imp','Importadas']].map(([k,t])=>`<button data-a="stf" data-v="${k}" class="${stF===k?'on':''}">${t}</button>`).join('')}</div>`;
  const G=stGames();
  if(!G.length)x+=`<p class="sub">Cuando juegues${hasImp||stF!=='all'?'':' o importes'} partidas, aquí verás cómo te va con cada color, con cada apertura y en qué fase fallas más.</p>`;
  else{
    const cnt=L=>({w:L.filter(g=>g.res==='w').length,d:L.filter(g=>g.res==='d').length,l:L.filter(g=>g.res==='l').length,n:L.length});
    const T=cnt(G),sc=c=>pctOf(c.w+c.d/2,c.n);
    const A=G.filter(g=>g.an&&g.an.done&&g.an.acc&&g.an.acc[0]!=null).slice(0,12).reverse();
    const errs=g=>g.an.cls.filter(c=>c.side===g.pc&&(c.c==='error'||c.c==='grave')).length;
    x+=`<p class="sub">${G.length===1?`Con tu última partida${stF==='imp'?' importada':stF==='here'?' contra la máquina':''}`:`Con tus ${G.length} últimas partidas${stF==='imp'?' importadas':stF==='here'?' contra la máquina':' guardadas'}`}. Puntuación: 1 por victoria y ½ por tablas.</p><div class="kpis">`+
      `<div class="kpi"><span>Puntuación</span><b>${sc(T)} %</b><small>${T.w} G · ${T.d} T · ${T.l} P</small></div>`+
      `<div class="kpi"><span>Precisión</span><b>${A.length?Math.round(avg(A.map(g=>g.an.acc[0])))+' %':'—'}</b><small>${A.length?(A.length===1?'media de 1 analizada':'media de '+A.length+' analizadas'):'analiza alguna partida'}</small>${stSpark(A)}</div>`+
      `<div class="kpi"><span>Errores</span><b>${A.length?fmt1(A.reduce((a,g)=>a+errs(g),0)/A.length):'—'}</b><small>por partida (y graves)</small></div></div>`;
    x+=`<p class="lab st-h">Con cada color</p>`;
    for(const c of['w','b']){const C=cnt(G.filter(g=>g.pc===c));if(!C.n)continue;
      x+=`<div class="strow"><div class="strow-t"><span>Con ${colN(c)}</span><b>${sc(C)} %</b></div>${stSeg(C.w,C.d,C.l,'Con '+colN(c))}<small>${C.n===1?'1 partida':C.n+' partidas'} · ganadas ${C.w} · tablas ${C.d} · perdidas ${C.l}</small></div>`}
    x+=`<div class="stleg"><span><i class="sg-w"></i>Ganadas</span><span><i class="sg-d"></i>Tablas</span><span><i class="sg-l"></i>Perdidas</span></div>`;
    const O={};for(const g of G){if(g.start)continue;const k=openingOf(g.moves)||'Otras aperturas';(O[k]=O[k]||[]).push(g)}
    const OL=Object.entries(O).sort((a,b)=>b[1].length-a[1].length||sc(cnt(b[1]))-sc(cnt(a[1]))).slice(0,5);
    if(OL.length){x+=`<p class="lab st-h">Tus aperturas más jugadas</p>`;
      for(const[k,L]of OL){const C=cnt(L);x+=`<div class="strow"><div class="strow-t"><span>${escH(k)}</span><b>${sc(C)} %</b></div>${stMtr(sc(C),100,k+': '+sc(C)+' % de puntuación')}<small>${C.n===1?'1 partida':C.n+' partidas'} · ${C.w} G · ${C.d} T · ${C.l} P</small></div>`}}
    if(A.length){
      const PH=[['Apertura','jugadas 1 a 10',1,10],['Medio juego','jugadas 11 a 30',11,30],['Final','desde la jugada 31',31,999]].map(p=>({t:p[0],s:p[1],a:p[2],b:p[3],m:0,e:0}));
      for(const g of A)g.an.cls.forEach((c,i)=>{if(c.side!==g.pc)return;const mv=Math.floor(i/2)+1,ph=PH.find(p=>mv>=p.a&&mv<=p.b);ph.m++;if(c.c==='error'||c.c==='grave')ph.e++});
      const rate=p=>p.m?p.e/p.m*10:0,mx=Math.max(...PH.map(rate)),worst=PH.filter(p=>p.m>=10).sort((a,b)=>rate(b)-rate(a))[0];
      x+=`<p class="lab st-h">Dónde fallas más</p>`;
      for(const p of PH)x+=`<div class="strow"><div class="strow-t"><span>${p.t} <small>(${p.s})</small></span><b>${p.m?fmt1(rate(p)):'—'}</b></div>${stMtr(rate(p),mx||1,p.t+': '+fmt1(rate(p))+' errores cada 10 jugadas')}<small>${p.m?`${p.e} ${p.e===1?'error':'errores'} en ${p.m} ${p.m===1?'jugada tuya':'jugadas tuyas'}`:'aún sin jugadas en esta fase'}</small></div>`;
      x+=`<p class="note">Errores (y errores graves) cada 10 jugadas tuyas, en tus ${A.length===1?'partida analizada':A.length+' partidas analizadas'}.${worst&&rate(worst)>0?` Donde más fallas: <b>${worst.t.toLowerCase()}</b>.`:''}</p>`}}
  // desafíos: los temas en los que más fallas al primer intento
  const S={};let sn=0,sok=0;
  for(const id in pst.seen){const p=PUZ[id];if(!p)continue;sn++;const ok=pst.seen[id]>0;if(ok)sok++;for(const t of p.th){if(!THN[t])continue;const s=S[t]||(S[t]={n:0,ok:0});s.n++;if(ok)s.ok++}}
  if(sn){x+=`<p class="lab st-h">Desafíos por tema</p><p class="sub">A la primera aciertas el <b>${pctOf(sok,sn)} %</b> (${sn} ${sn===1?'desafío':'desafíos'}).</p>`;
    const TL=Object.entries(S).filter(([,s])=>s.n>=3).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n||b[1].n-a[1].n).slice(0,4);
    if(TL.length){for(const[t,s]of TL)x+=`<div class="strow"><div class="strow-t"><span>${THN[t]}</span><b>${pctOf(s.ok,s.n)} %</b></div>${stMtr(pctOf(s.ok,s.n),100,THN[t]+': '+pctOf(s.ok,s.n)+' % de aciertos')}<small>${s.ok} de ${s.n} a la primera</small></div>`;
      x+=`<p class="note">Los temas que más te cuestan primero (con 3 desafíos o más).</p>`}
    else x+=`<p class="note">Con 3 desafíos o más de un tema verás aquí en cuáles fallas más.</p>`}
  return x+'</article>'}

// ---------- logros ----------
const LOG_CAT={Partidas:'♟️',Rivales:'⚔️',Elo:'📈',Desafíos:'🧩',Aprender:'📚',Finales:'👑',Maestros:'🎓',Constancia:'🔥'};
const own=g=>!g.src&&!g.from,anyG=f=>games.some(g=>own(g)&&f(g))?1:0,eloOk=()=>coach.elo!=null&&coach.n>=5?coach.elo:0;
const repN=dom=>Object.entries(repProg).filter(([k,v])=>k[0]!=='_'&&v&&(!dom||v.box>SRI.length)).length;
const finS=f=>(finP[f.id]||{}).s||0;
// [id, categoría, título, descripción, progreso actual, meta]
const LOGROS=[
  ['p1','Partidas','Primera partida','Termina una partida contra la máquina.',()=>coach.w+coach.d+coach.l,1],
  ['w1','Partidas','Primera victoria','Gana una partida a la máquina.',()=>coach.w,1],
  ['w10','Partidas','Diez victorias','Gana 10 partidas a la máquina.',()=>coach.w,10],
  ['w50','Partidas','Cincuenta victorias','Gana 50 partidas a la máquina.',()=>coach.w,50],
  ['mate','Partidas','Jaque mate','Gana una partida dando jaque mate.',()=>anyG(g=>g.res==='w'&&/mate/i.test(g.why||'')),1],
  ['negras','Partidas','Con las negras','Gana una partida jugando con negras.',()=>anyG(g=>g.res==='w'&&g.pc==='b'),1],
  ['reloj','Partidas','Contra el reloj','Gana una partida con reloj.',()=>anyG(g=>g.res==='w'&&g.tc),1],
  ['sf','Partidas','A por Stockfish','Gana a Stockfish (de 1320 Elo en adelante).',()=>anyG(g=>g.res==='w'&&g.opp>=1320),1],
  ['sf2000','Partidas','Cazador de máquinas','Gana a Stockfish de 2000 Elo o más.',()=>anyG(g=>g.res==='w'&&g.opp>=2000),1],
  ['catador','Partidas','Catador','Termina una partida en modo Catador.',()=>anyG(g=>g.qm),1],
  ['acc90','Partidas','Precisión de maestro','Un 90 % de precisión en una partida analizada de 20 jugadas o más.',()=>games.some(g=>g.an&&g.an.done&&g.moves.length>=40&&g.an.acc[0]>=90)?1:0,1],
  ['limpia','Partidas','Partida limpia','Una partida analizada de 20 jugadas o más sin errores tuyos.',()=>games.some(g=>g.an&&g.an.done&&g.moves.length>=40&&!g.an.cls.some(c=>c.side===g.pc&&(c.c==='error'||c.c==='grave')))?1:0,1],
  ['var1','Partidas','Otras reglas','Gana una partida de una variante: 960, Colina, 3 jaques o Niebla.',()=>Object.values(varRec).reduce((a,x)=>a+((x&&x.w)||0),0),1],
  ['imp','Partidas','De visita','Importa una partida de Lichess, Chess.com o PGN.',()=>games.some(g=>g.src)?1:0,1],
  ['riv1','Rivales','Primer rival','Gana a un rival de la liga.',()=>rivBeatN(),1],
  ['riv5','Rivales','Media liga','Gana a 5 rivales de la liga.',()=>rivBeatN(),5],
  ['rivc','Rivales','Sin ayudas','Gana a un rival sin pistas ni deshacer.',()=>RIV.some(R=>rivRec(R).c>0)?1:0,1],
  ['ses1','Constancia','Sesión completa','Termina una sesión de 10 minutos.',()=>sesRec.n||0,1],
  ['nv10','Constancia','Nivel 10','Llega al nivel 10 del modo aventura.',()=>rpg?rpgLv().lv:0,10],
  ['nv25','Constancia','Nivel 25','Llega al nivel 25 del modo aventura.',()=>rpg?rpgLv().lv:0,25],
  ['jefe1','Aprender','Primera región conquistada','Vence al jefe de una región de la Ruta.',()=>rpg?Object.keys(rpg.jefes).length:0,1],
  ['jefe5','Aprender','Las cinco regiones','Conquista todas las regiones de la Ruta.',()=>rpg?Object.keys(rpg.jefes).length:0,5],
  ['meta1','Elo','Meta cumplida','Alcanza la meta de Elo que te pusiste.',()=>meta&&meta.ok?1:0,1],
  ['trp8','Aprender','Cazatrampas','Domina las ocho trampas de apertura: ponlas y no caigas en ellas.',()=>TRP.filter(t=>(trpP[t.id]||{}).p&&(trpP[t.id]||{}).n).length,8],
  ['maz1','Desafíos','La torre conquistada','Supera los diez pisos de la Mazmorra.',()=>mazRec.wins,1],
  ['gri12','Desafíos','Grimorio completo','Descubre las doce cartas del Grimorio de tácticas.',()=>{const D=griData();return GRI.filter(c=>D[c.id].lv).length},12],
  ['est8','Aprender','Estudios clásicos','Resuelve todos los estudios clásicos.',()=>EST.filter(x=>estP[x.id]).length,8],
  ['sop1','Partidas','Segunda oportunidad','Gana una partida que se te había escapado, desde el momento del error.',()=>Object.keys(sopP).length,1],
  ['casa1','Partidas','Torneo en casa','Termina un torneo en casa con familia o amigos.',()=>casaH.length,1],
  ['ses10','Constancia','Diez sesiones','Termina 10 sesiones de 10 minutos.',()=>sesRec.n||0,10],
  ['estr6','Aprender','Conoces los peones','Juega las seis estructuras de peones.',()=>ESTR.filter(E=>estrB[E.id]).length,6],
  ['val16','Desafíos','Ojo de analista','Consigue 16 de 20 puntos en «Adivina la valoración».',()=>valRec.best||0,16],
  ['cmb20','Desafíos','Ojo clínico','Consigue 20 aciertos en «¿Cuál es mejor?».',()=>cmbRec.best||0,20],
  ['hist1','Desafíos','Historia alternativa','Salva o gana una partida famosa en «Reescribe la historia».',()=>Object.values(histB).filter(r=>r!=='l').length,1],
  ['tour1','Rivales','Primer torneo','Termina un torneo de rivales.',()=>tourH.length,1],
  ['tourw','Rivales','Campeón','Gana un torneo de rivales.',()=>tourH.some(h=>h.place===1)?1:0,1],
  ['riv10','Rivales','Campeón de la liga',`Gana a los ${RIV.length} rivales de la liga.`,()=>rivBeatN(),10],
  ...[1000,1200,1500,1800,2000].map(e=>['elo'+e,'Elo',`Elo ${e}`,`Llega a ${e} de Elo en partidas (después de 5 partidas que cuenten).`,eloOk,e]),
  ['z1','Desafíos','Primer desafío','Resuelve un desafío.',()=>pst.ok,1],
  ['z50','Desafíos','50 desafíos','Resuelve 50 desafíos.',()=>pst.ok,50],
  ['z200','Desafíos','200 desafíos','Resuelve 200 desafíos.',()=>pst.ok,200],
  ['zr5','Desafíos','Racha de 5','Resuelve 5 desafíos seguidos sin fallar.',()=>pst.best,5],
  ['zr15','Desafíos','Racha de 15','Resuelve 15 desafíos seguidos sin fallar.',()=>pst.best,15],
  ['ze1500','Desafíos','Problemas: 1500','Llega a 1500 de Elo de problemas (tras 10 desafíos).',()=>pst.n>=10?pst.r:0,1500],
  ['ze1800','Desafíos','Problemas: 1800','Llega a 1800 de Elo de problemas.',()=>pst.n>=10?pst.r:0,1800],
  ['dia','Desafíos','Desafío del día','Haz el desafío del día.',()=>pst.day?1:0,1],
  ['rush10','Desafíos','Contrarreloj: 10','Resuelve 10 en una contrarreloj.',()=>rushRec.best,10],
  ['rush20','Desafíos','Contrarreloj: 20','Resuelve 20 en una contrarreloj.',()=>rushRec.best,20],
  ['vis1','Desafíos','Visión de juego','Termina una serie de desafíos a ciegas.',()=>visRec.n||0,1],
  ['vis3','Desafíos','A ciegas de verdad','Acierta 8 de 10 en el nivel de 5 jugadas a ciegas.',()=>visRec.l3||0,8],
  ['vb1','Desafíos','Buen ojo','Termina una serie de «Visión del tablero».',()=>VB_M.reduce((a,[k])=>a+((vbRec[k]&&vbRec[k].n)||0),0),1],
  ['amz1','Desafíos','Ojo avizor','Termina una serie de «Caza de amenazas».',()=>amzRec.n||0,1],
  ['amz10','Desafíos','No te pillan','Ve todas las amenazas en las 10 posiciones de una serie de «Caza de amenazas».',()=>amzRec.best||0,10],
  ['vb100','Desafíos','Nada se escapa','Consigue un 100 % en una serie de «Visión del tablero».',()=>VB_M.some(([k])=>vbRec[k]&&vbRec[k].best===100)?1:0,1],
  ['co20','Desafíos','Ojo de lince','Acierta 20 coordenadas en 30 segundos.',()=>coBest(),20],
  ['cob','Desafíos','Desde el otro lado','Acierta 15 coordenadas en 30 segundos viendo el tablero desde las negras.',()=>Math.max(coRec.find_b||0,coRec.name_b||0),15],
  ['les1','Aprender','Primera lección','Completa una lección guiada.',()=>LES.filter(l=>doneLines[l.t]).length,1],
  ['lesall','Aprender','Todas las lecciones',`Completa las ${LES.length} lecciones guiadas.`,()=>LES.filter(l=>doneLines[l.t]).length,LES.length],
  ...LEVELS.filter(l=>l.examen).map(l=>['ex'+l.n,'Aprender',`Región ${l.n}: examen aprobado`,`Aprueba las dos partes del examen de la región ${l.n}: ${l.t}.`,()=>{const e=prog.ex[l.n]||{};return(e.p?1:0)+(e.g?1:0)},2]),
  ['rep1','Aprender','Mi repertorio','Aprende tu primera línea de repertorio.',()=>repN(0),1],
  ['rep10','Aprender','Repertorio sólido','Domina 10 líneas de tu repertorio.',()=>repN(1),10],
  ['err1','Aprender','Error corregido','Domina uno de tus errores en el repaso.',()=>coach.mastered||0,1],
  ['err10','Aprender','Aprender de los errores','Domina 10 de tus errores.',()=>coach.mastered||0,10],
  ['fin1','Finales','Primer final','Completa un final de la escuela.',()=>FIN.filter(finS).length,1],
  ['fin3','Finales','Técnica perfecta','Consigue 3 estrellas en un final.',()=>FIN.some(f=>finS(f)>=3)?1:0,1],
  ['finall','Finales','Escuela terminada',`Completa los ${FIN.length} finales.`,()=>FIN.filter(finS).length,FIN.length],
  ['fin27','Finales','Maestro de finales',`Consigue las ${FIN.length*3} estrellas.`,()=>FIN.reduce((a,f)=>a+finS(f),0),FIN.length*3],
  ['gm1','Maestros','En la piel de un maestro','Termina una partida de «Adivina la jugada».',()=>GM.filter(g=>gmP[g.id]).length,1],
  ['gm80','Maestros','Mente de campeón','Consigue un 80 % o más en «Adivina la jugada».',()=>GM.some(g=>gmP[g.id]&&gmP[g.id].best>=80)?1:0,1],
  ['gmall','Maestros','Historia del ajedrez',`Termina las ${GM.length} partidas de maestros.`,()=>GM.filter(g=>gmP[g.id]).length,GM.length],
  ['d1','Constancia','Buen día','Cumple todos tus objetivos de un día.',()=>racha.best,1],
  ['d3','Constancia','Tres días seguidos','Cumple tus objetivos 3 días seguidos.',()=>racha.best,3],
  ['d7','Constancia','Una semana','Cumple tus objetivos 7 días seguidos.',()=>racha.best,7],
  ['d30','Constancia','Un mes entero','Cumple tus objetivos 30 días seguidos.',()=>racha.best,30]];
let logP=store.get('logros',null),logUI=false,logT=0;
const logCur=L=>{try{return +L[4]()||0}catch(e){return 0}};
function logCheck(force){
  const now=Date.now();if(!force&&now-logT<1500)return;logT=now;
  const first=logP==null;if(first)logP={};const nw=[];
  for(const L of LOGROS)if(!logP[L[0]]&&logCur(L)>=L[5]){logP[L[0]]=today();nw.push(L)}
  if(!nw.length&&!first)return;store.set('logros',logP);
  // la primera vez se apuntan en silencio los que ya tenías
  if(first){if(nw.length)toast(`Ya tienes ${nw.length} ${nw.length===1?'logro':'logros'}: míralos en el Entrenador.`);return}
  toast(`${LOG_CAT[nw[0][1]]} Logro: ${nw[0][2]}${nw.length>1?` (y ${nw.length-1} más)`:''}`)}
function logItem(L){
  const d=logP&&logP[L[0]],c=Math.min(logCur(L),L[5]),pc=Math.round(100*c/L[5]),num=L[5]>1&&L[1]!=='Elo'&&!/^ze/.test(L[0]);
  return `<div class="lo-it${d?' on':''}"><span class="lo-ic" aria-hidden="true">${LOG_CAT[L[1]]}</span><span class="lo-tx"><b>${L[2]}</b><small>${L[3]}</small>`+
    (d?`<small class="lo-ok">Conseguido el ${d.split('-').reverse().join('/')}</small>`:`<span class="lo-bar"><i style="width:${pc}%"></i></span><small>${num?`${c} de ${L[5]}`:L[1]==='Elo'||/^ze/.test(L[0])?(c?`Ahora: ${c}`:'Aún sin Elo'):pc?'Casi':'Pendiente'}</small>`)+`</span></div>`}
function logCard(){
  const got=LOGROS.filter(L=>logP&&logP[L[0]]).length;
  let x=`<article class="card"><h2>Logros</h2><p class="sub">Tienes <b>${got}</b> de ${LOGROS.length}.</p>`;
  if(!logUI){
    const cand=LOGROS.filter(L=>!(logP&&logP[L[0]])).map(L=>[L,logCur(L)/L[5]]).sort((a,b)=>b[1]-a[1]),seen=new Set(),next=[];
    for(const[L]of cand)if(!seen.has(L[1])&&next.length<3){seen.add(L[1]);next.push(L)}
    const last=LOGROS.filter(L=>logP&&logP[L[0]]).sort((a,b)=>dnum(logP[b[0]])-dnum(logP[a[0]])).slice(0,2);
    if(last.length)x+=`<p class="lab" style="margin-top:10px">Los últimos</p>`+last.map(logItem).join('');
    if(next.length)x+=`<p class="lab" style="margin-top:10px">Los más cercanos</p>`+next.map(logItem).join('');
    x+=`<button class="btn wide" data-a="logall" style="margin-top:12px">Ver todos los logros</button>`}
  else{for(const c in LOG_CAT){const L=LOGROS.filter(l=>l[1]===c);x+=`<p class="lab" style="margin-top:12px">${LOG_CAT[c]} ${c} · ${L.filter(l=>logP&&logP[l[0]]).length}/${L.length}</p>`+L.map(logItem).join('')}
    x+=`<button class="btn wide" data-a="logall" style="margin-top:12px">Ver menos</button>`}
  return x+'</article>'}

// ---------- importar partidas (Lichess, Chess.com o PGN) ----------
const GAMES_MAX=40,SRCN={lichess:'Lichess',chesscom:'Chess.com',pgn:'PGN'};
let imp=Object.assign({site:'lichess',user:'',me:'w'},store.get('imp',{})),impUI={open:false,busy:false,msg:'',err:'',text:''};
const saveImp=()=>store.set('imp',{site:imp.site,user:imp.user,me:imp.me});
const gOppL=g=>g.src?escH(g.on||'¿?')+(g.opp?` (${g.opp})`:''):g.riv&&(g.rivN||RIVM[g.riv])?`${escH(g.rivN||RIVM[g.riv].n)} (${g.opp})`:g.opp+' Elo';
const ymd=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const hashStr=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
// una jugada en notación algebraica (inglés o español) -> jugada legal de la posición actual
function sanFind(tok){
  const s=tok.replace(/[+#!?]+$/,'').replace(/e\.p\.$/,'').replace(/^0-0-0$/,'O-O-O').replace(/^0-0$/,'O-O'),L=legal();
  if(s==='O-O'||s==='O-O-O'){const c=L.filter(m=>m.fl===(s==='O-O'?3:4));return c.length===1?c[0]:null}
  const x=s.match(/^([A-Z])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([A-Za-z]))?$/);if(!x)return null;
  const tryMap=map=>{const[,pc,ff,fr,to,pr]=x,P=pc?map[pc]:'p',PR=pr?map[pr.toUpperCase()]:'';if(!P||(pr&&!PR))return null;const t=sqi(to);
    const c=L.filter(m=>m.t===t&&m.p.toLowerCase()===P&&(!ff||'abcdefgh'[m.f&7]===ff)&&(!fr||String(8-(m.f>>3))===fr)&&(m.pr||'').toLowerCase()===PR);
    return c.length===1?c[0]:null};
  return tryMap({K:'k',Q:'q',R:'r',B:'b',N:'n'})||tryMap({R:'k',D:'q',T:'r',A:'b',C:'n'})}
function pgnSplit(txt){
  const out=[];let cur=null,mv=false;
  for(const raw of String(txt||'').replace(/\r/g,'').split('\n')){const l=raw.trim();
    const hm=l.match(/^\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]$/);
    if(hm){if(!cur||mv){cur={h:{},mt:''};out.push(cur);mv=false}cur.h[hm[1]]=hm[2];continue}
    if(!l||l[0]==='%')continue;if(!cur){cur={h:{},mt:''};out.push(cur)}mv=true;cur.mt+=' '+l}
  return out.filter(g=>g.mt.trim())}
function pgnToks(mt){
  let s=mt.replace(/\{[^}]*\}/g,' '),p;do{p=s;s=s.replace(/\([^()]*\)/g,' ')}while(s!==p);
  s=s.replace(/;[^{}]*$/,' ').replace(/\$\d+/g,' ').replace(/\d+\.(\.\.)?/g,' ');
  return s.split(/\s+/).filter(t=>t&&!/^(1-0|0-1|1\/2-1\/2|½-½|\*)$/.test(t))}
function pgnObj(P,src,user,meDef){
  const h=P.h,W=h.White||'Blancas',Bk=h.Black||'Negras',u=(user||'').toLowerCase();
  const me=u&&W.toLowerCase()===u?'w':u&&Bk.toLowerCase()===u?'b':meDef||null;if(!me)return null;
  if(h.Variant&&!/^(standard|from position)$/i.test(h.Variant))return null;
  if(!['1-0','0-1','1/2-1/2'].includes(h.Result))return null;
  const ds=(h.UTCDate||h.Date||'').match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/),tm=(h.UTCTime||'').match(/(\d+):(\d+):(\d+)/);
  const tcm=(h.TimeControl||'').match(/^(\d+)(?:\+(\d+))?$/);
  return{src,white:W,black:Bk,welo:+h.WhiteElo||null,belo:+h.BlackElo||null,result:h.Result,date:ds?`${+ds[1]}-${+ds[2]}-${+ds[3]}`:today(),
    tc:tcm?`${+tcm[1]/60}+${+(tcm[2]||0)}`:null,start:h.FEN||null,toks:pgnToks(P.mt),me,
    t:ds?Date.UTC(+ds[1],+ds[2]-1,+ds[3],tm?+tm[1]:12,tm?+tm[2]:0,tm?+tm[3]:0):Date.now()}}
async function impLichess(user,max=10){
  let r;try{r=await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(user)}?max=${max}&moves=true&tags=true&clocks=false&evals=false&opening=false`,{headers:{Accept:'application/x-ndjson'}})}catch(e){throw 'net'}
  if(r.status===404)throw `No encuentro a «${escH(user)}» en Lichess.`;if(r.status===429)throw 'Lichess pide esperar un minuto antes de volver a pedir partidas.';if(!r.ok)throw `Lichess ha respondido con un error (${r.status}).`;
  const out=[],nm=p=>p&&p.user?p.user.name:p&&p.aiLevel?'Stockfish nivel '+p.aiLevel:'Anónimo',u=user.toLowerCase();
  for(const line of (await r.text()).split('\n')){if(!line.trim())continue;let j;try{j=JSON.parse(line)}catch(e){continue}
    if(!['standard','fromPosition'].includes(j.variant)||!j.moves||['created','started','aborted','noStart','unknownFinish'].includes(j.status))continue;
    const W=nm(j.players.white),Bk=nm(j.players.black),me=W.toLowerCase()===u?'w':Bk.toLowerCase()===u?'b':null;if(!me)continue;
    out.push({t:j.createdAt,src:'lichess',ext:'li:'+j.id,url:'https://lichess.org/'+j.id,start:j.initialFen||null,toks:j.moves.split(' '),white:W,black:Bk,
      welo:j.players.white.rating||null,belo:j.players.black.rating||null,result:j.winner==='white'?'1-0':j.winner==='black'?'0-1':'1/2-1/2',
      date:ymd(new Date(j.createdAt)),tc:j.clock?`${j.clock.initial/60}+${j.clock.increment}`:null,me})}
  return out}
async function impChesscom(user,max=10){
  const get=async url=>{let r;try{r=await fetch(url)}catch(e){throw 'net'}return r};
  const r=await get(`https://api.chess.com/pub/player/${encodeURIComponent(user.toLowerCase())}/games/archives`);
  if(r.status===404)throw `No encuentro a «${escH(user)}» en Chess.com.`;if(r.status===429)throw 'Chess.com pide esperar un poco antes de volver a pedir partidas.';if(!r.ok)throw `Chess.com ha respondido con un error (${r.status}).`;
  const A=(await r.json()).archives||[],out=[];
  // de una en una (Chess.com bloquea las peticiones en paralelo), empezando por el mes más reciente
  for(let i=A.length-1;i>=0&&i>=A.length-(max>10?6:3)&&out.length<max;i--){
    const rr=await get(A[i]);if(!rr.ok)break;const gs=((await rr.json()).games||[]).filter(g=>g.rules==='chess'&&g.pgn);
    for(let k=gs.length-1;k>=0&&out.length<max;k--){const g=gs[k],P=pgnSplit(g.pgn)[0],o=P&&pgnObj(P,'chesscom',user);if(!o)continue;
      if(g.end_time)o.t=g.end_time*1000;o.ext='cc:'+g.url;o.url=g.url;out.push(o)}}
  return out}
function impGame(o){return withSaved(()=>{try{setPos(o.start||START_FEN)}catch(e){return null}const mv=[];
  for(const t of o.toks){const m=sanFind(t);if(!m)return null;mv.push(uci(m));make(m)}return mv})}
function impRecord(o,mv){const me=o.me,res=o.result==='1-0'?(me==='w'?'w':'l'):o.result==='0-1'?(me==='w'?'l':'w'):'d';
  return{id:o.t,date:o.date,pc:me,opp:(me==='w'?o.belo:o.welo)||null,on:me==='w'?o.black:o.white,names:[o.white,o.black],src:o.src,ext:o.ext,url:o.url||null,
    start:o.start&&o.start.split(' ')[0]!==START_FEN.split(' ')[0]?o.start:null,moves:mv,res,aids:false,exam:0,tc:o.tc,rated:false}}
function impAdd(recs){
  let nw=0,dup=0;const added=[];
  for(const g of recs){if(games.some(x=>x.ext===g.ext)){dup++;continue}while(games.some(x=>x.id===g.id))g.id++;games.push(g);added.push(g);nw++}
  games.sort((a,b)=>b.id-a.id);games=games.slice(0,GAMES_MAX);saveGames();
  return{nw,dup,kept:added.filter(g=>games.includes(g)).length}}
async function impRun(){
  if(impUI.busy)return;impUI.err='';impUI.msg='';let list=[];
  const site=imp.site,u=imp.user.trim();
  if(site==='pgn'){const P=pgnSplit(impUI.text);if(!P.length){impUI.err='Pega el PGN de una o más partidas.';render();return}
    P.forEach((p,i)=>{const o=pgnObj(p,'pgn',u,imp.me);if(o){o.t+=i;o.ext='pgn:'+hashStr(o.white+'|'+o.black+'|'+o.date+'|'+o.toks.join(' '));list.push(o)}});
    if(!list.length){impUI.err='No he podido leer ninguna partida terminada en ese PGN.';render();return}}
  else{if(!/^[\w-]{2,30}$/.test(u)){impUI.err='Escribe tu nombre de usuario de '+SRCN[site]+'.';render();return}
    saveImp();impUI.busy=true;render();
    try{list=site==='lichess'?await impLichess(u):await impChesscom(u)}
    catch(e){impUI.busy=false;impUI.err=e==='net'||typeof e!=='string'?`No se ha podido conectar con ${SRCN[site]}. `+(onPages?'Comprueba tu conexión e inténtalo de nuevo.':'Esta versión no tiene acceso a internet: abre Cheesmaster en su web (isaugar.github.io/CheesMaster) o pega aquí el PGN de tus partidas.'):e;render();return}
    impUI.busy=false;if(!list.length){impUI.err=`No he encontrado partidas terminadas de «${escH(u)}» en ${SRCN[site]}.`;render();return}}
  const recs=[];let bad=0;for(const o of list){const mv=impGame(o);if(!mv||mv.length<2){bad++;continue}recs.push(impRecord(o,mv))}
  const r=impAdd(recs);
  impUI.msg=r.nw?`${r.nw===1?'Importada 1 partida':'Importadas '+r.nw+' partidas'}${r.dup?` (${r.dup} ya las tenías)`:''}${r.kept<r.nw?`; solo caben ${GAMES_MAX} partidas, así que se han quedado fuera las más antiguas`:''}. Toca una para que Stockfish la analice.`:r.dup?'Ya tenías todas esas partidas.':'';
  if(bad)impUI.err=`${bad===1?'Una partida no se ha podido leer':bad+' partidas no se han podido leer'} (variante rara o jugadas que no entiendo).`;
  if(r.nw&&site==='pgn')impUI.text='';render()}
function impCard(){
  if(!impUI.open)return `<button class="btn wide" data-a="impopen" style="margin-bottom:12px">Importar partidas de Lichess, Chess.com o PGN</button>`;
  const s=imp.site;
  let x=`<div class="impbox"><p class="lab">Importar partidas</p><div class="seg" id="segImp">${[['lichess','Lichess'],['chesscom','Chess.com'],['pgn','Pegar PGN']].map(([k,t])=>`<button data-a="impsite" data-v="${k}" class="${s===k?'on':''}">${t}</button>`).join('')}</div>`;
  if(s!=='pgn')x+=`<label class="lab" for="impUser">Tu usuario en ${SRCN[s]}</label><input id="impUser" value="${escH(imp.user)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="por ejemplo, ${s==='lichess'?'DrNykterstein':'hikaru'}"><div class="lact"><button class="btn pri" data-a="impgo"${impUI.busy?' disabled':''}>${impUI.busy?'Buscando partidas…':'Traer las 10 últimas'}</button><button class="btn" data-a="impclose">Cerrar</button></div>`;
  else x+=`<textarea id="impText" rows="5" spellcheck="false" placeholder="Pega aquí una o varias partidas en PGN">${escH(impUI.text)}</textarea><p class="lab">Tú jugabas con</p><div class="seg" id="segImpMe"><button data-a="impme" data-v="w" class="${imp.me==='w'?'on':''}">Blancas</button><button data-a="impme" data-v="b" class="${imp.me==='b'?'on':''}">Negras</button></div><div class="lact"><button class="btn pri" data-a="impgo">Importar</button><button class="btn" data-a="impclose">Cerrar</button></div>${imp.user?`<p class="note">Si en el PGN sale «${escH(imp.user)}», tu color se detecta solo.</p>`:''}`;
  if(impUI.err)x+=`<p class="warn">${impUI.err}</p>`;
  if(impUI.msg)x+=`<p class="ln okt">${impUI.msg}</p>`;
  x+=`<p class="note">Se guardan en este navegador junto a tus partidas (como mucho ${GAMES_MAX}) y no cuentan para tu Elo. Al abrir una, Stockfish la analiza: tus errores pasan al repaso y a tus puntos débiles.</p></div>`;
  return x}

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
function startExp(col){cancel();clk=null;tab='coach';setHash('aperturas');const c=col||(store.get('expCol','w')==='b'?'b':'w');act={type:'exp',col:c,line:[],sf:null};pc=c;expLoad()}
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
// ---------- tu perfil de jugador: seis habilidades de 0 a 100, sacadas de lo que haces en la app ----------
const PERF_K=[['tac','Táctica'],['calc','Cálculo'],['vis','Visión'],['juic','Juicio'],['aper','Aperturas'],['fin','Finales']];
let perfH=store.get('perfH',[]);if(!Array.isArray(perfH))perfH=[];
function perfData(){const cl=x=>x==null||isNaN(x)?null:Math.max(0,Math.min(100,Math.round(x)));
  const avg=L=>{const v=L.filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
  const vl=VIS_LV.filter(l=>visRec['l'+l.n]!=null);
  const ch=repChosen(),lines=ch.flatMap(r=>r.lines.map((_,i)=>lineSt(r,i)));
  const fs=Object.keys(finP).length?FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0):null;
  const v={tac:pst.n>=5?cl((pst.r-600)/16):null,
    calc:vl.length||rushRec.best?cl(Math.max(VIS_LV.reduce((a,l)=>a+(visRec['l'+l.n]||0)*(l.n===3?4:3),0),(rushRec.best||0)*4)):null,
    vis:cl(avg([...VB_M.map(([k])=>vbRec[k]&&vbRec[k].n?vbRec[k].best:null),antRec.n?antRec.best:null,cmbRec.n?Math.min(100,(cmbRec.best||0)*5):null])),
    juic:valRec.n?cl((valRec.best||0)*5):null,
    aper:lines.length&&lines.some(Boolean)?cl(100*lines.reduce((a,s)=>a+(s?Math.min(s.box||0,SRI.length+1):0),0)/(lines.length*(SRI.length+1))):null,
    fin:fs!=null?cl(100*fs/(FIN.length*3)):null};
  const an=games.filter(g=>g.an&&g.an.done&&g.an.acc&&g.an.acc[0]!=null).slice(0,10);
  return{v,acc:an.length?Math.round(avg(an.map(g=>g.an.acc[0]))):null,accN:an.length}}
// una foto por semana para ver cómo cambias
function perfSnap(v){const t=today(),last=perfH[perfH.length-1];if(last&&dnum(t)-dnum(last.d)<7){if(last.d===t){last.v=v;store.set('perfH',perfH)}return}
  perfH=perfH.concat([{d:t,v}]).slice(-26);store.set('perfH',perfH)}
function perfPrev(){const t=dnum(today());for(let i=perfH.length-1;i>=0;i--)if(t-dnum(perfH[i].d)>=7)return perfH[i];return null}
function perfRadar(v,pv){const W=300,H=250,cx=150,cy=128,R=88,n=PERF_K.length,ang=i=>-Math.PI/2+i*2*Math.PI/n;
  const pt=(i,x)=>[cx+Math.cos(ang(i))*R*x/100,cy+Math.sin(ang(i))*R*x/100],poly=f=>PERF_K.map(([k],i)=>pt(i,f(k)).map(z=>z.toFixed(1)).join(',')).join(' ');
  let g='';for(const r of[25,50,75,100])g+=`<polygon points="${PERF_K.map((_,i)=>pt(i,r).map(z=>z.toFixed(1)).join(',')).join(' ')}" class="pfg"/>`;
  PERF_K.forEach((_,i)=>{const[x,y]=pt(i,100);g+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="pfg"/>`});
  if(pv)g+=`<polygon points="${poly(k=>pv[k]||0)}" class="pfp"/>`;
  g+=`<polygon points="${poly(k=>v[k]||0)}" class="pfn"/>`;
  PERF_K.forEach(([k,t],i)=>{const[x,y]=pt(i,v[k]||0);if(v[k]!=null)g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="pfd"><title>${t}: ${v[k]}</title></circle>`;
    const[lx,ly]=pt(i,122),a=Math.abs(lx-cx)<8?'middle':lx<cx?'end':'start';g+=`<text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" text-anchor="${a}" class="pft${v[k]==null?' off':''}">${t}</text>`});
  return `<svg class="pfr" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de tu perfil: ${PERF_K.map(([k,t])=>`${t} ${v[k]==null?'sin datos':v[k]}`).join(', ')}">${g}</svg>`}
const PERF_GO={tac:['reto','Desafíos'],calc:['vis','A ciegas'],vis:['vb','Visión'],juic:['val','Valoración'],aper:['perfrep','Repertorio'],fin:['perffin','Finales']};
const PERF_TIP={tac:'tu Elo de desafíos',calc:'a ciegas y contrarreloj',vis:'visión del tablero, Anticipa y ¿Cuál es mejor?',juic:'Adivina la valoración',aper:'las líneas de tu repertorio que dominas',fin:'las estrellas de la escuela de finales'};
function perfCard(){const D=perfData(),v=D.v,have=PERF_K.filter(([k])=>v[k]!=null);
  if(have.length<2&&D.acc==null)return `<article class="card"><h2>Tu perfil de jugador</h2><p class="sub">Haz unos cuantos desafíos y algún entrenamiento (a ciegas, visión del tablero, finales…) y aquí verás tus seis habilidades en un gráfico, con cómo cambian cada semana.</p></article>`;
  perfSnap(v);const P=perfPrev(),pv=P&&P.v;
  const rows=PERF_K.map(([k,t])=>{const x=v[k],d=pv&&x!=null&&pv[k]!=null?x-pv[k]:null;
    return `<div class="pfrow"><span class="pfn2">${t}</span><span class="pfbar" aria-hidden="true"><i style="width:${x||0}%"></i></span><b>${x==null?'—':x}</b><span class="pfd2${d>0?' up':d<0?' down':''}">${d?(d>0?'+':'−')+Math.abs(d):''}</span></div>`}).join('');
  const best=have.slice().sort((a,b)=>v[b[0]]-v[a[0]])[0],worst=have.slice().sort((a,b)=>v[a[0]]-v[b[0]])[0],none=PERF_K.filter(([k])=>v[k]==null);
  return `<article class="card"><h2>Tu perfil de jugador</h2><p class="sub">Seis habilidades de 0 a 100, sacadas de lo que haces en Cheesmaster.${pv?` En gris, cómo estabas el ${P.d.split('-').reverse().slice(0,2).join('/')}.`:' Cada semana se guarda una foto para que veas cómo cambias.'}</p>
    ${perfRadar(v,pv)}<div class="pfl">${rows}</div>
    ${best&&worst&&best!==worst?`<p class="ln">Tu punto fuerte: <b>${best[1].toLowerCase()}</b>. Lo que más te conviene entrenar: <b>${worst[1].toLowerCase()}</b>.</p><div class="lact"><button class="btn pri" data-a="perfgo" data-k="${worst[0]}">Entrenar ${worst[1].toLowerCase()}</button></div>`:''}
    ${none.length?`<p class="note">Sin datos todavía: ${none.map(([k,t])=>`${t.toLowerCase()} (sale de ${PERF_TIP[k]})`).join('; ')}.</p>`:''}
    ${D.acc!=null?`<p class="ln">Precisión media en tus últimas ${pl2(D.accN,'partida analizada','partidas analizadas')}: <b>${D.acc} %</b>.</p>`:''}</article>`}
// ---------- sesión de 10 minutos: tres pasos cortos elegidos según lo que más necesitas ----------
const SES_N={cmb:'¿Cuál es mejor?',deck:'Tus errores',puz:'Desafíos',vis:'A ciegas',vb:'Visión del tablero',val:'Adivina la valoración',rep:'Tu repertorio',fin:'Un final'};
let ses=null,sesTick=0,sesRec=store.get('sesRec',{n:0,last:''});if(!sesRec||typeof sesRec!=='object')sesRec={n:0,last:''};
function sesPlan(){const S=[{k:'cmb',min:2,why:'para calentar la vista'}],W=weak(),D=perfData().v;
  if(coach.deck.some(srDue))S.push({k:'deck',min:4,why:'los errores de tus partidas que toca repasar'});
  else{const th=W.list.length&&WTH[W.list[0][0]]?WTH[W.list[0][0]].reto:null;S.push({k:'puz',min:4,th,why:th?'del tema en el que más fallas en tus partidas':'para mantener la táctica'})}
  const MAP={tac:'puz',calc:'vis',vis:'vb',juic:'val',aper:'rep',fin:'fin'},ks=PERF_K.map(([k])=>k);
  const order=ks.filter(k=>D[k]!=null).sort((a,b)=>D[a]-D[b]).concat(ks.filter(k=>D[k]==null));
  for(const k of order){const m=MAP[k];if(S.some(x=>x.k===m))continue;if(m==='rep'&&!(repChosen().length&&repToday().length))continue;
    S.push({k:m,min:4,why:D[k]!=null?`tu habilidad más floja ahora mismo (${PERF_K.find(x=>x[0]===k)[1].toLowerCase()}, ${D[k]})`:`aún no tienes datos de ${PERF_K.find(x=>x[0]===k)[1].toLowerCase()}`});break}
  return S}
const sesBase=()=>({pst:pst.n,ok:pst.ok,cmb:cmbRec.n||0,vb:VB_M.reduce((a,[k])=>a+((vbRec[k]&&vbRec[k].n)||0),0),val:valRec.n||0,vis:visRec.n||0,due:coach.deck.filter(srDue).length,
  fin:FIN.reduce((a,f)=>a+((finP[f.id]||{}).s||0),0),rep:Object.values(repProg).reduce((a,v)=>a+((v&&v.n)||0),0)});
function sesStart(){ses={steps:sesPlan(),i:0,t0:0,b0:sesBase(),b:null,done:false,start:Date.now()};sesGo();clearInterval(sesTick);sesTick=setInterval(sesUpd,1000)}
function sesGo(){const st=ses.steps[ses.i];ses.t0=Date.now();ses.b=sesBase();st.hit=false;const k=st.k;
  if(k==='cmb'){cmbIntro();cmbStart()}
  else if(k==='deck')startDeck();
  else if(k==='puz'){if(st.th){retoTh=st.th;store.set('retoTh',retoTh)}loadStart();startReto()}
  else if(k==='vis'){visIntro();visStart()}
  else if(k==='vb'){vbIntro();vbStart()}
  else if(k==='val'){valIntro();valStart()}
  else if(k==='rep')startRepTrain(repToday());
  else if(k==='fin'){const f=FIN.find(f=>((finP[f.id]||{}).s||0)<3)||FIN[0];startFin(f.id)}
  window.scrollTo({top:0,behavior:'smooth'});render()}
// ¿ha cumplido ya el paso su objetivo?
function sesHit(st,b){const n=sesBase();return st.k==='cmb'?n.cmb>b.cmb:st.k==='deck'?n.due===0||n.pst-b.pst>=4:st.k==='puz'?n.pst-b.pst>=5:st.k==='vis'?n.vis>b.vis:st.k==='vb'?n.vb>b.vb:st.k==='val'?n.val>b.val:st.k==='fin'?n.fin>b.fin:st.k==='rep'?n.rep-b.rep>=3:false}
const sesLeft=()=>ses.steps[ses.i].min*60000-(Date.now()-ses.t0);
function sesUpd(){if(!ses){clearInterval(sesTick);return}if(ses.done)return;const st=ses.steps[ses.i];
  if(!st.hit&&sesHit(st,ses.b)){st.hit=true;renderSes()}const el=$('sesTime');if(el){const l=sesLeft();el.textContent=l>0?fmtClk(l):'¡tiempo!';if(l<=0&&!st.up){st.up=true;renderSes()}}}
function sesNext(){if(!ses)return;if(ses.i+1<ses.steps.length){ses.i++;sesGo();return}
  ses.done=true;const a=ses.b0,n=sesBase();ses.sum={min:Math.max(1,Math.round((Date.now()-ses.start)/60000)),puz:n.ok-a.ok,steps:ses.steps.length};
  const t=today();sesRec={n:(sesRec.n||0)+1,last:t,days:Object.assign({},sesRec.days||{},{[t]:1})};store.set('sesRec',sesRec);clearInterval(sesTick);renderSes()}
function sesEnd(){ses=null;clearInterval(sesTick);renderSes()}
function renderSes(){const el=$('sesBar');if(!el)return;if(!ses){el.hidden=true;el.innerHTML='';return}el.hidden=false;
  if(ses.done){el.innerHTML=`<div class="sesin"><b>¡Sesión completada!</b><span>${ses.sum.min} min · ${pl2(ses.steps.length,'paso','pasos')}${ses.sum.puz>0?` · ${pl2(ses.sum.puz,'desafío resuelto','desafíos resueltos')}`:''}</span><button class="chip" data-a="sesx">Cerrar</button></div>`;return}
  const st=ses.steps[ses.i],l=sesLeft();
  el.innerHTML=`<div class="sesin"><span class="sesdots" aria-hidden="true">${ses.steps.map((_,i)=>`<i class="${i<ses.i?'done':i===ses.i?'cur':''}"></i>`).join('')}</span>
    <span class="sest"><b>${ses.i+1}/${ses.steps.length} · ${SES_N[st.k]}</b><small>${st.hit?'¡Hecho!':st.why}</small></span><b class="sestime" id="sesTime">${l>0?fmtClk(l):'¡tiempo!'}</b>
    <button class="btn${st.hit||l<=0?' pri':''}" data-a="sesnext">${ses.i+1<ses.steps.length?'Siguiente':'Terminar'}</button><button class="sesx" data-a="sesx" aria-label="Dejar la sesión">✕</button></div>`}
function sesCard(){const S=sesPlan();
  return `<article class="card"><h2>Sesión de 10 minutos</h2><p class="sub">Tres pasos cortos según lo que más necesitas hoy: ${S.map(s=>`<b>${SES_N[s.k].toLowerCase()}</b>`).join(', ').replace(/, ([^,]*)$/,' y $1')}. Una barra arriba te lleva el tiempo y te dice cuándo pasar al siguiente.</p>
    <div class="lact">${btn('ses',ses&&!ses.done?'Seguir con la sesión':'Empezar la sesión',1)}</div>${sesRec.n?`<p class="note">Sesiones hechas: ${sesRec.n}${sesRec.last===today()?' (hoy ya has hecho una)':''}.</p>`:''}</article>`}
// ---------- tu resumen del ajedrez: diapositivas al estilo «Wrapped» con tus datos ----------
let wrapS=null,wrapI=0,wrapT=0;
const WRAP_BG=['#3b2f7a','#0f5c4d','#7a2f3b','#1f4e79','#6d4c41','#2e7d32','#8e3b5f','#00606b','#5b3f8c','#9a4f12','#263238','#4a3b8f','#1b5e20'];
const fmtD=d=>{const p=String(d||'').split('-');if(p.length<3)return d||'';const M=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];return `${+p[2]} de ${M[+p[1]-1]} de ${p[0]}`};
const wrapOpp=g=>g.rivN?escH(g.rivN):'la máquina';
function wrapData(){
  const G=games.filter(g=>g.moves&&g.moves.length),tot=coach.w+coach.d+coach.l,S=[],PN={p:['El peón','peón'],n:['El caballo','caballo'],b:['El alfil','alfil'],r:['La torre','torre'],q:['La dama','dama'],k:['El rey','rey']};
  const first=[...G.map(g=>g.date),...(coach.eh||[]).map(x=>x.d)].filter(x=>typeof x==='string'&&/^\d+-\d+-\d+$/.test(x)).sort((a,b)=>dnum(a)-dnum(b))[0];
  S.push({k:'intro',big:'Tu ajedrez',t:'en Cheesmaster',s:first?`Desde el ${fmtD(first)}. Toca para seguir.`:'Toca para seguir.'});
  if(tot)S.push({k:'part',big:pl2(tot,'partida','partidas'),t:`+${coach.w} =${coach.d} −${coach.l}`,s:`Ganas el ${Math.round(100*coach.w/tot)} % de tus partidas.`,sh:`${pl2(tot,'partida','partidas')} (+${coach.w} =${coach.d} −${coach.l})`});
  const H=(coach.eh||[]).filter(x=>x&&typeof x.e==='number');
  if(coach.elo!=null&&H.length>=2){const e0=H[0].e,pk=Math.max(...H.map(x=>x.e)),df=coach.elo-e0;S.push({k:'elo',big:`${coach.elo}`,t:'de Elo',s:`Empezaste con ${e0}: ${df>=0?'+':''}${df}. Tu máximo: ${pk}.`,sh:`Elo ${coach.elo} (máximo ${pk})`})}
  if(rpg&&rpg.xp>0){const L=rpgLv().lv,n=Object.keys(rpg.jefes).length;S.push({k:'lv',big:`Nivel ${L}`,t:rpgTitle(),s:`${fmtN(rpg.xp)} puntos de experiencia${n?` y ${pl2(n,'región conquistada','regiones conquistadas')}`:''}.`,sh:`Nivel ${L} (${rpgTitle()})`})}
  // apertura favorita
  const op={};for(const g of G){if(g.start)continue;const o=openingOf(g.moves.slice(0,10));if(!o)continue;const x=op[o]||(op[o]={n:0,p:0});x.n++;x.p+=g.res==='w'?1:g.res==='d'?.5:0}
  const fo=Object.entries(op).sort((a,b)=>b[1].n-a[1].n)[0];if(fo&&fo[1].n>=2)S.push({k:'op',big:fo[0],t:'tu apertura',s:`La has jugado ${fo[1].n} veces y puntúas un ${Math.round(100*fo[1].p/fo[1].n)} %.`,sh:`Apertura favorita: ${fo[0]}`});
  // pieza favorita, jaques mate, mejor jugada y remontada (repasando tus partidas)
  const pc={},bestM={gap:0},mates=[],cb={d:0};let mine=0;
  withSaved(()=>{for(const g of G){try{setPos(g.start||START_FEN)}catch(e){continue}const an=g.an&&g.an.done?g.an:null;
    for(let i=0;i<g.moves.length;i++){const m=uciMove(g.moves[i]);if(!m)break;const my=T===g.pc;
      if(my){mine++;const t=m.p.toLowerCase();pc[t]=(pc[t]||0)+1;
        if(an&&an.ev[i]&&an.cls[i]&&an.cls[i].c==='mejor'&&an.ev[i].l&&an.ev[i].l.length>1){const L=an.ev[i].l.map(x=>x[1]).sort((a,b)=>b-a),gap=L[0]-L[1];if(gap>bestM.gap&&gap>=150&&Math.abs(L[0])<MATE-1000){bestM.gap=gap;bestM.san=san(m,legal());bestM.B=B.slice();bestM.f=m.f;bestM.t=m.t;bestM.g=g;bestM.n=Math.floor(i/2)+1}}
        if(an&&an.ev[i]&&(g.res==='w'||g.res==='d')){const s=an.ev[i].s;if(s<cb.d&&Math.abs(s)<MATE-1000){cb.d=s;cb.g=g}}}
      make(m)}
    if(g.res==='w'&&/Jaque mate/.test(g.why||''))mates.push(Math.ceil(g.moves.length/2))}});
  const fp=Object.entries(pc).sort((a,b)=>b[1]-a[1])[0];if(fp&&mine>=20)S.push({k:'pz',big:PN[fp[0]][0],t:'tu pieza favorita',s:`La has movido ${fp[1]} veces: el ${Math.round(100*fp[1]/mine)} % de tus jugadas.`,piece:fp[0],sh:`Pieza favorita: ${PN[fp[0]][1]}`});
  if(pst.n)S.push({k:'puz',big:pl2(pst.ok,'desafío resuelto','desafíos resueltos'),t:`de ${pst.n} intentados`,s:`Tu Elo de desafíos: ${pst.r}. Mejor racha: ${pst.best}.`,sh:`${pl2(pst.ok,'desafío resuelto','desafíos resueltos')}`});
  if(racha.best>=2)S.push({k:'racha',big:pl2(racha.best,'día','días'),t:'seguidos',s:'Tu mejor racha cumpliendo tu objetivo diario.',sh:`Racha de ${pl2(racha.best,'día','días')}`});
  if(bestM.san){const g=bestM.g;S.push({k:'best',big:bestM.san,t:'tu mejor jugada',s:`En la jugada ${bestM.n}, contra ${wrapOpp(g)} (${fmtD(g.date)}): la única que ganaba.`,board:bestM.B,hl:[bestM.f,bestM.t],pc:g.pc,sh:`Mejor jugada: ${bestM.san}`})}
  if(cb.g&&cb.d<=-300){const g=cb.g;S.push({k:'rem',big:'La gran remontada',t:`ibas ${fmtEval(cb.d)}`,s:`Contra ${wrapOpp(g)} (${fmtD(g.date)}) estabas perdido y acabaste ${g.res==='w'?'ganando':'con tablas'}.`,sh:`Mayor remontada: desde ${fmtEval(cb.d)}`})}
  if(mates.length)S.push({k:'mate',big:pl2(mates.length,'jaque mate','jaques mate'),t:mates.length===1?'dado':'dados',s:`El más rápido, en ${Math.min(...mates)} jugadas.`,sh:`${pl2(mates.length,'jaque mate dado','jaques mate dados')}`});
  const rv={};for(const g of G){if(!g.rivN||g.odds)continue;const x=rv[g.rivN]||(rv[g.rivN]={n:0,w:0,d:0,l:0});x.n++;x[g.res]++}
  const fr=Object.entries(rv).sort((a,b)=>b[1].n-a[1].n)[0];if(fr&&fr[1].n>=2){const x=fr[1];S.push({k:'rfav',big:escH(fr[0]),t:'tu rival favorito',s:`${pl2(x.n,'partida','partidas')} entre los dos: +${x.w} =${x.d} −${x.l}. ${x.w>x.l?'Le tienes tomada la medida.':x.w<x.l?'Todavía te la tiene jurada.':'Muy igualados.'}`,sh:`Rival favorito: ${escH(fr[0])}`})}
  const rb=rivBeatN(),tw=tourH.filter(h=>h.place===1).length;if(rb||tourH.length)S.push({k:'riv',big:`${rb} de ${RIV.length}`,t:'rivales de la liga vencidos',s:tourH.length?`Has jugado ${pl2(tourH.length,'torneo','torneos')}${tw?` y has ganado ${tw}`:''}.`:'Sigue subiendo en la liga.',sh:[rb?`${rb} de ${RIV.length} rivales vencidos`:'',tw?pl2(tw,'torneo ganado','torneos ganados'):tourH.length?pl2(tourH.length,'torneo jugado','torneos jugados'):''].filter(Boolean).join(' · ')});
  const nl=LOGROS.filter(L=>{try{return L[4]()>=L[5]}catch(e){return false}}).length;if(nl)S.push({k:'log',big:`${nl} de ${LOGROS.length}`,t:'logros',s:nl>=LOGROS.length/2?'¡Más de la mitad!':'Te quedan unos cuantos por conseguir.',sh:`${nl} de ${LOGROS.length} logros`});
  S.push({k:'fin',big:'¡Sigue así!',t:'tu resumen',s:'',sum:S.filter(x=>x.sh).map(x=>x.sh)});
  return S}
function wrapShareText(){const S=wrapS||wrapData(),L=S.filter(x=>x.sh).map(x=>'· '+x.sh.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'"));
  return `Mi ajedrez en Cheesmaster:\n${L.join('\n')}\nhttps://isaugar.github.io/CheesMaster/`}
let wrapRet=null;
function wrapOpen(){wrapS=wrapData();wrapI=0;wrapRet=document.activeElement;let o=$('wrapDlg');
  if(!o){o=document.createElement('div');o.id='wrapDlg';o.className='wrapdlg';o.tabIndex=-1;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Tu resumen del ajedrez');
    o.innerHTML='<div class="wrapbars" aria-hidden="true"></div><button class="wrapx" data-wrap="x" aria-label="Cerrar">✕</button><div class="wrapsl" aria-live="polite"></div><button class="wrapnav prev" data-wrap="prev" aria-label="Anterior"></button><button class="wrapnav next" data-wrap="next" aria-label="Siguiente"></button>';
    document.body.appendChild(o)}
  o.hidden=false;document.body.classList.add('wrapon');wrapShow();o.focus({preventScroll:true})}
function wrapClose(){clearTimeout(wrapT);const o=$('wrapDlg');if(o)o.hidden=true;document.body.classList.remove('wrapon');if(wrapRet&&wrapRet.isConnected)try{wrapRet.focus({preventScroll:true})}catch(e){}wrapRet=null}
function wrapGo(d){const n=wrapI+d;if(n<0)return;if(n>=wrapS.length){wrapClose();return}wrapI=n;wrapShow()}
function wrapMini(Bd,side,hl){let g='';for(let k=0;k<64;k++){const s=side==='b'?63-k:k,p=Bd[s];g+=`<i class="${((s>>3)+(s&7))&1?'d':''}${hl&&hl.includes(s)?' h':''}">${p?glyph(p):''}</i>`}return `<span class="simg wrapb">${g}</span>`}
function wrapShow(){const o=$('wrapDlg'),S=wrapS[wrapI];clearTimeout(wrapT);
  o.style.background=`linear-gradient(160deg,${WRAP_BG[wrapI%WRAP_BG.length]},#111)`;
  o.querySelector('.wrapbars').innerHTML=wrapS.map((_,i)=>`<i class="${i<wrapI?'done':i===wrapI?'cur':''}"><b></b></i>`).join('');
  o.querySelector('.wrapsl').innerHTML=`<div class="wrapin">${S.piece?`<span class="wrappc">${glyph(S.piece.toUpperCase())}</span>`:''}${S.board?wrapMini(S.board,S.pc,S.hl):''}
      <p class="wrapt">${S.k==='fin'?'Tu resumen':S.t}</p><h2 class="wrapbig">${S.big}</h2><p class="wraps">${S.s}</p>
      ${S.sum?`<ul class="wrapsum">${S.sum.map(x=>`<li>${x}</li>`).join('')}</ul><div class="wrapact"><button class="btn pri" data-wrap="share">Compartir</button><button class="btn" data-wrap="x">Cerrar</button></div>`:''}</div>`;
  if(S.k!=='fin')wrapT=setTimeout(()=>wrapGo(1),6000)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-wrap]');if(!b)return;e.stopPropagation();const w=b.dataset.wrap;
  if(w==='x')wrapClose();else if(w==='prev')wrapGo(-1);else if(w==='next')wrapGo(1);
  else if(w==='share'){const t=wrapShareText();if(navigator.share)navigator.share({title:'Mi ajedrez en Cheesmaster',text:t}).catch(()=>{});else copyText(t,'Resumen copiado.','Tu resumen')}},true);
document.addEventListener('keydown',e=>{const o=$('wrapDlg');if(!o||o.hidden)return;if(e.key==='Escape')wrapClose();else if(e.key==='ArrowRight')wrapGo(1);else if(e.key==='ArrowLeft')wrapGo(-1)});
function wrapCard(){const tot=coach.w+coach.d+coach.l;if(tot<3&&pst.n<10)return'';
  return `<article class="card wrapcard"><h2>Tu resumen</h2><p class="sub">Tu ajedrez en diapositivas: partidas, Elo, tu apertura, tu pieza favorita, tu mejor jugada… listo para compartir.</p><div class="lact">${btn('wrap','Ver tu resumen',1)}</div></article>`}
// ---------- copia de seguridad ----------
let bk={mode:null,text:'',err:'',pend:null,busy:false},bkDone=false;
const bkKeys=()=>{const ks=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(cm-|ajedrez-)/.test(k))ks.push(k)}}catch(e){}return ks};
// en la versión corta (código y enlace) no van los clones ni las partidas añadidas al explorador: pesan mucho y se vuelven a traer en un momento
function bkData(light){const d={};for(const k of bkKeys()){if(light&&(k==='cm-clones'||k==='cm-expG'))continue;let v=localStorage.getItem(k);
  if(light&&k==='cm-games'){try{v=JSON.stringify(JSON.parse(v).map(g=>{const x=Object.assign({},g);delete x.an;return x}))}catch(e){}}d[k]=v}
  return{app:'cheesmaster',v:1,date:new Date().toISOString(),data:d}}
const b64e=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const b64d=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function gz(u8,pack){const cs=pack?new CompressionStream('gzip'):new DecompressionStream('gzip');return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(cs)).arrayBuffer())}
async function bkCode(){const j=new TextEncoder().encode(JSON.stringify(bkData(true)));
  if(typeof CompressionStream==='function'){try{return 'CM1.'+b64e(await gz(j,1))}catch(e){}}return 'CM0.'+b64e(j)}
async function bkParse(t){
  t=(t||'').trim();if(!t)throw 'Pega el código o elige el archivo.';
  {const mm=t.match(/#p=([01][A-Za-z0-9_-]+)/);if(mm)t='CM'+mm[1][0]+'.'+u64(mm[1].slice(1))}
  const bad='Eso no parece una copia de Cheesmaster.';let j;
  if(t[0]==='{')j=t;
  else if(/^CM[01]\./.test(t)){try{const u=b64d(t.slice(4).replace(/\s+/g,''));j=new TextDecoder().decode(t[2]==='1'?await gz(u,0):u)}catch(e){throw 'El código está incompleto o dañado. Cópialo entero.'}}
  else throw bad;
  let o;try{o=JSON.parse(j)}catch(e){throw 'El código está incompleto o dañado. Cópialo entero.'}
  if(!o||o.app!=='cheesmaster'||!o.data||typeof o.data!=='object')throw bad;
  for(const k in o.data)if(!/^(cm-|ajedrez-)/.test(k)||typeof o.data[k]!=='string')throw 'La copia está dañada.';
  // ninguna copia buena lleva < ni > (así un enlace preparado no puede colar código en la página)
  for(const k in o.data){if(/[<>]/.test(o.data[k]))throw 'La copia tiene datos que no son válidos.';if(k.startsWith('cm-'))try{JSON.parse(o.data[k])}catch(e){throw 'La copia está dañada.'}}
  return o}
function bkSummary(o){const g=k=>{try{return JSON.parse(o.data['cm-'+k])}catch(e){return null}};
  const c=g('coach')||{},gs=g('games')||[],r=g('racha')||{},p=g('puz')||{},pr=g('prog')||{},d=new Date(o.date);
  return `Copia del ${isNaN(d)?'¿?':d.toLocaleDateString('es-ES')}: Elo ${c.elo!=null?c.elo:'aún sin calcular'}, ${pl2(gs.length,'partida','partidas')}, Elo de problemas ${p.r||1000}, ${pl2(Object.keys(pr.t||{}).length,'tema','temas')} de la Ruta, ${pl2(Object.values(g('fin')||{}).reduce((a,x)=>a+((x&&x.s)||0),0),'estrella','estrellas')} de finales, ${pl2(Object.keys(g('logros')||{}).length,'logro','logros')} y racha de ${pl2(r.cur||0,'día','días')}.`}
function bkRestore(o){
  const old={};for(const k of bkKeys())old[k]=localStorage.getItem(k);
  try{for(const k in old)localStorage.removeItem(k);for(const k in o.data)localStorage.setItem(k,o.data[k])}
  catch(e){for(const k of bkKeys())localStorage.removeItem(k);for(const k in old)try{localStorage.setItem(k,old[k])}catch(e2){}
    bk.err='No se ha podido restaurar (falta espacio en el navegador). Tu progreso sigue como estaba.';bk.mode='restore';render();return}
  bkDone=true;location.reload()}
// dentro del visor de Claude las descargas pasan por su permiso «downloads»; fuera (GitHub Pages, archivo local) un enlace normal
const dlP=(window.claude&&typeof window.claude.use==='function')?Promise.resolve().then(()=>window.claude.use('downloads')).catch(()=>null):Promise.resolve(undefined);
async function bkDownload(){
  const dl=await dlP;
  if(dl!==undefined){
    if(!dl){toast('Aquí no se pueden descargar archivos: usa «Copiar código».');return}
    try{await dl.save({filename:`cheesmaster-copia-${today()}.json`,data:JSON.stringify(bkData(false))});store.set('bkLast',today());toast('Copia guardada. Guárdala en un sitio seguro: Drive, correo…');render()}
    catch(e){const c=e&&e.code;if(c==='declined')return;toast(c==='host_unavailable'?'Esta app no puede guardar archivos: usa «Copiar código» o abre Cheesmaster en el navegador.':c==='rate_limited'?'Espera un momento y vuelve a intentarlo.':'No se ha podido descargar aquí: usa «Copiar código».')}
    return}
  const s=JSON.stringify(bkData(false)),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));a.download=`cheesmaster-copia-${today()}.json`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000);
  store.set('bkLast',today());toast('Copia descargada. Guárdala en un sitio seguro: Drive, correo…');render()}
const escH=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
// ---------- pasar el progreso a otro dispositivo (enlace y QR) ----------
const QRGEN=(()=>{try{@@QR@@;return qrcode}catch(e){return null}})();
const TRF_BASE=()=>onPages?location.origin+location.pathname:'https://isaugar.github.io/CheesMaster/';
let trf={st:'',link:'',qr:'',ess:false,big:false};
const b64u=s=>s.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),u64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return s};
async function trfCodeOf(o){const j=new TextEncoder().encode(JSON.stringify(o));if(typeof CompressionStream==='function'){try{return '1'+b64u(b64e(await gz(j,1)))}catch(e){}}return '0'+b64u(b64e(j))}
// el QR, como dibujo SVG nítido (con su margen blanco de 4 módulos)
function qrSvg(text){
  if(!QRGEN)return null;let q;try{q=QRGEN(0,'L');q.addData(text,'Byte');q.make()}catch(e){return null}
  const n=q.getModuleCount(),M=4;let d='';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){if(!q.isDark(r,c))continue;let w=1;while(c+w<n&&q.isDark(r,c+w))w++;d+=`M${c+M} ${r+M}h${w}v1h-${w}z`;c+=w-1}
  return `<svg viewBox="0 0 ${n+2*M} ${n+2*M}" shape-rendering="crispEdges" role="img" aria-label="Código QR con el enlace"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
async function trfMake(){
  trf.st='busy';render();
  const full=bkData(true),link=TRF_BASE()+'#p='+await trfCodeOf(full);
  let qr=qrSvg(link),ess=false;const mods=v=>v?+v.match(/viewBox="0 0 (\d+)/)[1]:1e9;
  if(!qr||mods(qr)>125){// para el QR, solo lo esencial: sin la lista de partidas ni el historial de desafíos
    const o=bkData(true);delete o.data['cm-games'];try{const p=JSON.parse(o.data['cm-puz']||'{}');delete p.seen;o.data['cm-puz']=JSON.stringify(p)}catch(e){}
    const q2=qrSvg(TRF_BASE()+'#p='+await trfCodeOf(o));if(q2&&mods(q2)<mods(qr)){qr=q2;ess=true}}
  trf={st:'ok',link,qr:qr||'',ess,big:false};render()}
function trfCard(){
  let x=`<article class="card"><h2>Pasar a otro dispositivo</h2><p class="sub">Lleva tu progreso a otro móvil, tableta u ordenador con un enlace, sin descargar archivos.</p>`;
  if(trf.st!=='ok')return x+`<div class="lact"><button class="btn pri" data-a="trfgo"${trf.st==='busy'?' disabled':''}>${trf.st==='busy'?'Preparando…':'Preparar enlace'}</button></div></article>`;
  if(trf.qr)x+=`<button class="qrbox" data-a="trfbig" aria-label="Ampliar el código QR">${trf.qr}</button><p class="note">Escanéalo con la cámara del otro dispositivo (tócalo para verlo más grande).${trf.ess?' El QR lleva lo esencial, sin la lista de partidas ni el historial de desafíos; para pasarlo todo, usa el enlace.':''}</p>`;
  else x+=`<p class="note">Tu progreso no cabe en un código QR: envíate el enlace.</p>`;
  x+=`<div class="lact">${navigator.share?btn('trfshare','Compartir enlace',1):''}${btn('trfcopy','Copiar enlace',!navigator.share)}</div>`;
  if(clones.length||expG.length)x+=`<p class="note">Los clones y las partidas añadidas al explorador no van en el enlace: en el otro dispositivo se vuelven a traer en un momento.</p>`;
  x+=`<p class="note">En el otro dispositivo, abre el enlace: te enseñará lo que trae y te preguntará antes de sustituir su progreso. Tus datos van dentro del propio enlace, así que no lo compartas con otras personas. En iPhone, si tienes Cheesmaster en la pantalla de inicio, abre la app y pega el enlace en «Restaurar», en la copia de seguridad.</p>`;
  if(trf.big)x+=`<div class="qrbig" data-a="trfbig" role="dialog" aria-label="Código QR ampliado">${trf.qr}<p>Toca para cerrar</p></div>`;
  return x+'</article>'}
// al abrir un enlace con progreso (#p=…): enseñar lo que trae y preguntar antes de sustituir nada
let trfIn=null;
async function trfReceive(code){
  try{const o=await bkParse('CM'+code[0]+'.'+u64(code.slice(1)));trfIn=o}catch(e){toast(typeof e==='string'?e.replace('código','enlace'):'Ese enlace está incompleto o dañado.');return}
  trfShow()}
function trfShow(){
  let ov=$('trfOv');if(!trfIn){if(ov)ov.remove();return}
  if(!ov){ov=document.createElement('div');ov.id='trfOv';ov.className='trfov';document.body.appendChild(ov)}
  const here=bkKeys().some(k=>/cm-(games|coach|puz|prog)/.test(k))?bkSummary(bkData(true)).replace(/^Copia del [^:]*: /,''):'';
  ov.innerHTML=`<div class="trfsheet" role="dialog" aria-modal="true" aria-labelledby="trfT"><h2 id="trfT">¿Cargar este progreso?</h2><p class="ln">Has abierto un enlace con progreso de Cheesmaster.</p><p class="ln"><b>Trae:</b> ${escH(bkSummary(trfIn).replace(/^Copia del /,'del '))}</p>${here?`<p class="ln"><b>Ahora aquí:</b> ${escH(here)}</p><p class="warn">Cargarlo sustituye todo el progreso de este dispositivo.</p>`:''}<div class="lact"><button class="btn pri" data-a="trfyes">Cargar este progreso</button><button class="btn" data-a="trfno">Ahora no</button></div></div>`;
  try{ov.querySelector('[data-a=trfno]').focus()}catch(e){}}

function bkCard(){
  const last=store.get('bkLast',''),days=last?dnum(today())-dnum(last):null;
  let x=`<article class="card"><h2>Copia de seguridad</h2><p class="sub">Tu progreso (Elo, racha, partidas, errores, Ruta, rivales…) solo está guardado en este navegador: si borras sus datos o cambias de móvil, se pierde.</p>`;
  if(days==null&&games.length>=3||days>30)x+=`<p class="warn">${days==null?'Aún no has guardado ninguna copia.':`Tu última copia es de hace ${days} días.`}</p>`;
  if(iosWeb())x+=`<p class="warn">En iPhone y iPad, añade Cheesmaster a la pantalla de inicio (Compartir → Añadir a pantalla de inicio): si la usas solo en Safari, puede borrar tus datos tras unos días sin abrirla.</p>`;
  else if(persistOK)x+=`<p class="sub">Este navegador protege tus datos: no los borrará aunque le falte espacio.</p>`;
  x+=`<div class="lact"><button class="btn pri" data-a="bkfile">Descargar copia</button><button class="btn" data-a="bkcode">Copiar código</button></div>`;
  x+=`<p class="note">El archivo lo guarda todo. El código es más corto, sin los análisis de las partidas${clones.length||expG.length?', los clones ni las partidas añadidas al explorador':''}, para enviártelo por mensaje.${days!=null&&days<=30?` Última copia: ${days===0?'hoy':days===1?'ayer':'hace '+days+' días'}.`:''}</p>`;
  if(bk.mode==='confirm'&&bk.pend)x+=`<div class="tipbox"><p class="ln">${escH(bkSummary(bk.pend))}</p><p class="ln"><b>Esto sustituirá todo tu progreso actual en este navegador.</b></p><div class="lact"><button class="btn pri" data-a="bkyes">Sí, restaurar</button><button class="btn" data-a="bkx">Cancelar</button></div></div>`;
  else if(bk.mode==='restore')x+=`<div class="bkr"><div class="lact"><button class="btn" data-a="bkpick">Elegir archivo</button></div><textarea id="bkIn" rows="3" spellcheck="false" placeholder="…o pega aquí el código o el enlace">${escH(bk.text)}</textarea><div class="lact"><button class="btn pri" data-a="bkgo"${bk.busy?' disabled':''}>Restaurar</button><button class="btn" data-a="bkx">Cancelar</button></div>${bk.err?`<p class="warn">${escH(bk.err)}</p>`:''}</div>`;
  else if(bk.mode==='wipe')x+=`<div class="tipbox wipe"><p class="ln"><b>¿Borrar todo tu progreso en este navegador?</b></p><p class="ln">Se borrarán tu Elo estimado, tus partidas y análisis, tus errores, la racha y los objetivos, la Ruta, los desafíos, tu repertorio y los ajustes. No se puede deshacer.</p><p class="ln">Si quieres conservar una copia, descárgala antes con el botón de arriba.</p><div class="lact"><button class="btn danger" data-a="wipeyes">Sí, borrar todo</button><button class="btn" data-a="bkx">Cancelar</button></div></div>`;
  else x+=`<button class="chip" data-a="bkrest">Restaurar una copia</button>`;
  if(bk.mode!=='wipe')x+=`<p class="note" style="margin-top:14px">Tu progreso se guarda solo en este dispositivo, dentro del navegador: no se envía a ningún sitio. <button class="linkb" data-a="wipe">Borrar todo mi progreso</button></p>`;
  return x+`</article>`}
async function bkLoad(t){bk.busy=true;bk.err='';render();try{bk.pend=await bkParse(t);bk.mode='confirm'}catch(e){bk.err=typeof e==='string'?e:'No se ha podido leer la copia.';bk.mode='restore'}bk.busy=false;render()}

// ---------- tu repertorio de aperturas ----------
// Seis repertorios revisados con Stockfish (tools/rep_src.js → tools/build_rep.js). Cada línea se aprende con flechas,
// se repite sin ellas y vuelve a los 1, 3, 7 y 21 días. En las partidas, la máquina sigue tus líneas y te avisa si te sales.
const REP=/*REP*/@@REP@@/*FINREP*/;
const REPG=[{k:'w',t:'Con blancas',ids:['w-e4','w-d4']},{k:'be4',t:'Con negras contra 1.e4',ids:['b-e4-ck','b-e4-e5']},{k:'bd4',t:'Con negras contra 1.d4',ids:['b-d4-qgd','b-d4-kid']}];
let repSel=Object.assign({w:null,be4:null,bd4:null},store.get('rep',{})),repProg=store.get('repProg',{}),repUI=null;
const saveRep=()=>{store.set('rep',repSel);store.set('repProg',repProg)};
const repById=id=>REP.find(r=>r.id===id);
const repChosen=()=>['w','be4','bd4'].map(k=>repSel[k]&&repById(repSel[k])).filter(Boolean);
const lineSt=(r,i)=>repProg[r.id+':'+i]||null;
let RMC={};const LSC={};
// posición → tu jugada y las del rival previstas
function repMap(side){const ids=side==='w'?[repSel.w]:[repSel.be4,repSel.bd4],ck=side+ids.join();if(ck in RMC)return RMC[ck];
  const M=new Map();
  withSaved(()=>{for(const id of ids){const R=id&&repById(id);if(!R)continue;
    for(const L of R.lines){setPos(START_FEN);moves=[];for(const u of L.m.split(' ')){const k=key(),m=uciMove(u);if(!m)break;
      const n=M.get(k)||{my:null,mySan:'',opp:new Set()};M.set(k,n);if(T===side){n.my=u;n.mySan=san(m,legal())}else n.opp.add(u);make(m)}}}});
  return RMC[ck]=M.size?M:null}
function lineSan(r,i){const k=r.id+':'+i;if(LSC[k])return LSC[k];
  return LSC[k]=withSaved(()=>{setPos(START_FEN);moves=[];let o='';r.lines[i].m.split(' ').forEach((u,j)=>{const m=uciMove(u);if(!m)return;o+=(j%2?'':(j/2+1)+'.')+san(m,legal())+' ';make(m)});return o.trim()})}
function repToday(){
  const all=repChosen().flatMap(r=>r.lines.map((L,i)=>({r,i,L})));
  const due=all.filter(x=>{const s=lineSt(x.r,x.i);return s&&srDue(s)}).sort((a,b)=>dnum(lineSt(a.r,a.i).due)-dnum(lineSt(b.r,b.i).due));
  const nw=all.filter(x=>!lineSt(x.r,x.i)).sort((a,b)=>a.i-b.i),used=repProg._newDay===today()?repProg._newN||0:0;
  const d=due.slice(0,8);return d.concat(nw.slice(0,Math.max(0,Math.min(3-used,8-d.length))))}
function repMark(x,ok){
  const k=x.r.id+':'+x.i,isNew=!repProg[k],s=repProg[k]||{box:0,due:today()};
  if(isNew){if(repProg._newDay===today())repProg._newN=(repProg._newN||0)+1;else{repProg._newDay=today();repProg._newN=1}}
  let msg;
  if(!ok){s.box=0;s.due=dstr(dnum(today())+1);msg='Volverá mañana para que la fijes.'}
  else if(!isNew&&!srDue(s))msg='Bien. Esta línea no tocaba hoy, así que su próximo repaso no cambia.';
  else{const b=s.box||0;
    if(b>=SRI.length){s.box=SRI.length+1;s.due=dstr(dnum(today())+60);msg='¡Dominada! Volverá dentro de dos meses, para que no se te olvide.'}
    else{s.box=b+1;s.due=dstr(dnum(today())+SRI[b]);msg=`Volverá ${enDias(SRI[b])}.`}}
  repProg[k]=s;saveRep();return msg}
function startRepTrain(list){
  if(!list.length)return;cancel();clk=null;tab='coach';setHash('entrenador');
  act={type:'rep',list:list.map(x=>Object.assign({},x,{learn:!lineSt(x.r,x.i)})),i:0};repLoad(0)}
function repLoad(i){const x=act.list[i];Object.assign(act,{i,x,mv:x.L.m.split(' '),k:0,bad:0,st:'opp',msg:'',res:''});loadStart();pc=x.r.side;hint=null;render();repStep()}
function repStep(){
  if(!act||act.type!=='rep')return;
  if(act.k>=act.mv.length){repEnd();return}
  if(T!==pc){act.st='opp';busy=true;render();later(()=>{busy=false;if(!act||act.type!=='rep')return;const m=uciMove(act.mv[act.k]);if(m)applyMove(m);act.k++;repStep()},act.k?450:650);return}
  act.st='ask';const em=uciMove(act.mv[act.k]);hint=act.x.learn&&em?{m:em}:null;render()}
function repMove(m){
  if(act.st!=='ask')return;const exp=act.mv[act.k];
  if(uci(m)===exp){applyMove(m);act.k++;act.msg='';hint=null;repStep();return}
  sel=-1;const em=uciMove(exp);if(!act.x.learn)act.bad++;
  act.msg=`En tu repertorio aquí se juega <b>${em?san(em,legal()):exp}</b>: la de la flecha. Juégala para seguir.`;hint=em?{m:em}:null;render()}
function repEnd(){
  act.st='ok';hint=null;const x=act.x;
  if(x.learn){act.res='Ahora repítela tú, sin flechas.';act.list.splice(act.i+1,0,Object.assign({},x,{learn:false}))}
  else{act.res=repMark(x,act.bad===0);hoyAdd('learn')}
  render()}
function repPanel(){
  const x=act.x,n=act.list.length;
  let h=`<button class="back" data-a="coach">← Volver al entrenador</button><p class="lg">Tu repertorio · ${act.i+1} de ${n}</p><h2>${x.L.n}</h2>`;
  const done=moves.map((m,j)=>(j%2?'':(j/2+1)+'.')+m.san).join(' ');
  if(act.st==='ok'){
    h+=`<p class="okm">${x.learn?'Así se juega esta línea.':act.bad?`Terminada, con ${act.bad===1?'un fallo':act.bad+' fallos'}.`:'¡Perfecta, sin fallos!'}</p><p class="pvl" style="font-weight:500">${done}</p><p class="ln">${x.L.idea}</p><p class="ln"><b>${act.res}</b></p>`;
    h+=`<div class="lact">${act.i<n-1?btn('repnext',x.learn?'Repetirla sin flechas':'Siguiente línea',1):btn('coach','Volver al entrenador',1)}${!x.learn&&legal().length?btn('fromhere','Seguir jugando desde aquí'):''}</div>`}
  else{
    h+=`<p class="ask">${x.learn?'Línea nueva: juega la jugada de la flecha y fíjate en el plan.':act.st==='opp'?'Juega el rival…':'Te toca. ¿Qué juegas en tu repertorio?'}</p>`;
    if(x.learn)h+=`<p class="ln">${x.L.idea}</p>`;
    if(act.msg)h+=`<p class="warn">${act.msg}</p>`;
    if(done)h+=`<p class="pvl" style="font-weight:500">${done}</p>`;
    if(!x.learn&&act.st==='ask'&&!act.msg)h+=`<div class="lact">${btn('rephint','No me acuerdo')}</div>`}
  return h}
// en las partidas: ¿sigues tu repertorio?
function repTrack(m){
  if(act||!game||game.duo||game.start)return;const R=game.rep;if(!R||R.st!=='in')return;
  const M=repMap(game.pc);if(!M){R.st='none';return}
  const n=M.get(keys[keys.length-2]),u=uci(m),mine=cOf(m.p)===game.pc;
  if(!n){R.st='end';return}
  if(mine){if(n.my&&u!==n.my){R.st='dev';R.ply=moves.length;R.exp=n.mySan;toast(`Te has salido de tu repertorio: aquí juegas ${n.mySan}.`);return}if(!n.my){R.st='end';return}}
  else if(!n.opp.has(u)){R.st=moves.length===1?'none':'opp';R.ply=moves.length;if(R.st==='opp')toast('La máquina se sale de tu repertorio: a partir de aquí, piensa tú.');return}
  if(!M.get(keys[keys.length-1])){R.st='end';R.ply=moves.length;toast('Fin de tu preparación en esta línea: ¡a jugar!')}}
function repBook(){
  if(!game||game.duo||game.start||act||!game.rep||game.rep.st!=='in')return null;
  const M=repMap(pc),n=M&&M.get(key());if(!n||!n.opp.size||Math.random()<.2)return null;
  const o=[...n.opp];return uciMove(o[Math.floor(Math.random()*o.length)])}
function repCard(){
  const ch=repChosen();let x=`<article class="card" id="repCardEl"><h2>Tu repertorio de aperturas</h2>`;
  if(repUI==='choose'){
    x+=`<p class="sub">Elige qué quieres jugar. Cada línea se aprende con flechas, luego la repites tú y vuelve a los 1, 3, 7 y 21 días. En tus partidas la máquina seguirá tus líneas.</p>`;
    for(const g of REPG){x+=`<p class="lab" style="margin-top:14px">${g.t}</p><div class="topics">`;
      for(const id of g.ids.concat([''])){const r=id&&repById(id),on=(repSel[g.k]||'')===id;
        x+=`<button class="topic${on?' hecho':''}" data-a="repsel" data-g="${g.k}" data-id="${id}"><span class="tick">${on?'✓':''}</span><span class="tt">${r?r.name:'Ninguno'}${r?`<small>${r.desc} ${r.lines.length} líneas.</small>`:''}</span></button>`}
      x+='</div>'}
    return x+`<div class="lact" style="margin-top:12px">${btn('repok','Listo',1)}</div></article>`}
  if(!ch.length)return x+`<p class="sub">Aprende qué jugar en la apertura con blancas y con negras: líneas cortas, revisadas con Stockfish, que se te quedan si las repasas de vez en cuando.</p><div class="lact">${btn('repch','Elegir mi repertorio',1)}</div></article>`;
  const T0=repToday();
  for(const r of ch){const st=r.lines.map((_,i)=>lineSt(r,i)),ok=st.filter(s=>s&&s.box>=1).length,ms=st.filter(s=>s&&s.box>SRI.length).length;
    x+=`<div class="repr"><b>${r.side==='w'?'Blancas':'Negras'}: ${r.name}</b><span>${ok} de ${r.lines.length} líneas aprendidas${ms?` · ${ms} dominadas`:''}</span><div class="rbar"><i style="width:${Math.round(100*ok/r.lines.length)}%"></i></div></div>`}
  x+=`<div class="lact" style="margin-top:12px">${T0.length?btn('reptrain',`Entrenar (${T0.length})`,1):''}${btn('replist',repUI==='list'?'Ocultar líneas':'Ver líneas')}${btn('repch','Cambiar')}</div>`;
  if(!T0.length)x+=`<p class="note">Todo al día por hoy. Mañana vuelve lo que toque repasar.</p>`;
  if(repUI==='list')for(const r of ch){x+=`<p class="lab" style="margin-top:14px">${r.name}</p><div class="topics">`;
    r.lines.forEach((L,i)=>{const s=lineSt(r,i),tk=!s?'·':s.box>SRI.length?'✓':s.box||'!';
      x+=`<button class="topic${s&&s.box>SRI.length?' hecho':''}" data-a="repone" data-id="${r.id}" data-i="${i}"><span class="tick" title="${!s?'Nueva':s.box>SRI.length?'Dominada':'Aprendiendo'}">${tk}</span><span class="tt">${L.n}<small>${lineSan(r,i)}</small></span></button>`});
    x+='</div>'}
  return x+'</article>'}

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
  if(msg){saveHoy();toast(msg)}}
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
  e.innerHTML=`<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="rb"/>${f>0?'':'<!--'}<circle cx="18" cy="18" r="15" class="rf${hoy.done?' ok':''}" stroke-dasharray="${(C*f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 18 18)"/>${f>0?'':'-->'}</svg><b class="pn">${hoy.done?'✓':ok+'/'+st.length}</b> <span>${R.cur?'racha '+R.cur:'hoy'}</span><span class="vh">: misiones de hoy, ${ok} de ${st.length} cumplidas${R.cur?'. Racha de '+pl2(R.cur,'día','días'):''}</span>`;e.removeAttribute('aria-label')}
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
  n=Math.round(n);const L0=rpgLv().lv;rpg.xp+=n;const L1=rpgLv().lv;
  const h=rpg.log[0];if(h&&h.t===t&&h.d===d){h.n+=n;h.k=(h.k||1)+(k||1)}else{rpg.log.unshift({d,t,n,k:k||1});rpg.log=rpg.log.slice(0,24)}
  if(L1>L0){const q=rpg.q.find(x=>x.k==='lv');if(q)q.to=L1;else rpg.q.push({k:'lv',from:L0,to:L1})}
  if(!rpg.tip&&rpgOn&&!rpgQuiet){rpg.tip=1;setTimeout(()=>toast('Has ganado experiencia: toca tu nivel, arriba, para ver tu personaje.'),2800)}
  rpgSave();rpgFx(n);return n}
const rpgEv=(k,d)=>{if(rpg){rpg.ev[k]=(rpg.ev[k]||0)+(d||1);rpgSave()}};
// «+12 XP» que sube desde tu nivel (o desde la esquina si la cabecera no se ve)
function rpgFx(n){if(!rpgOn)return;rpgFx.n=(rpgFx.n||0)+n;clearTimeout(rpgFx.t);
  rpgFx.t=setTimeout(()=>{const e=$('lvPill'),v=rpgFx.n;rpgFx.n=0;if(!e||e.hidden||!e.offsetParent)return;const r=e.getBoundingClientRect(),off=r.bottom<8;
    const s=document.createElement('span');s.className='xpfx';s.setAttribute('aria-hidden','true');s.textContent='+'+v+' XP';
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
  if(v>=M.n&&!rpg.wk.done){rpg.wk.done=today();rpgSave();const x=rpgGain(RPG_WK,'Misión de la semana');if(rpgOn)toast(`¡Misión de la semana cumplida! +${x} XP`)}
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
  if(first){rpg.jefes[n]=today();rpgGain(RPG_JEFE,'Jefe vencido: '+J.c);rpg.q.push({k:'jefe',n});rpgSave()}}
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
// ---------- cabecera: tu nivel ----------
function lvPill(){
  const e=$('lvPill');if(!e)return;e.hidden=!rpgOn||!rpg;if(e.hidden)return;const P=rpgLv(),C=2*Math.PI*15;
  const h=`<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="rb"/>${P.f>0?`<circle cx="18" cy="18" r="15" class="rf" stroke-dasharray="${(C*P.f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 18 18)"/>`:''}</svg><b class="pn">${P.lv}</b> <span>nivel</span><span class="vh">: tu personaje, ${rpgTitle()}. ${P.lv<RPG_MAX?`${fmtN(P.in)} de ${fmtN(P.need)} puntos de experiencia para el nivel ${P.lv+1}.`:'Nivel máximo.'}</span>`;
  if(h!==e.dataset.h){e.innerHTML=h;e.dataset.h=h}}
// ---------- hoja del personaje ----------
let rpgUI={open:false,tab:'ficha',eq:'tab',ret:null};
const RPG_AB={tac:'TÁC',calc:'CÁL',vis:'VIS',juic:'JUI',aper:'APE',fin:'FIN'};
function rpgDay(d){const t=dnum(today()),x=dnum(d);return x===t?'hoy':x===t-1?'ayer':fmtD(d).replace(/ de \d{4}$/,'')}
function rpgCard(){
  const P=rpgLv(),t=rpgUI.tab;
  let x=`<div class="rpgh">${rpgEmb(P.lv,60)}<div class="rpgw"><h2 id="rpgT">Tu personaje</h2><label class="vh" for="rpgName">Nombre de tu personaje</label><input id="rpgName" class="rpgnm" maxlength="20" placeholder="Ponle nombre" autocomplete="off" spellcheck="false"><p class="rpgt"><b>Nivel ${P.lv}</b> · ${rpgTitle()}</p></div><button class="xbtn" data-a="rpgclose" aria-label="Cerrar">✕</button></div>
    <div class="xpb" role="progressbar" aria-label="Experiencia para el nivel ${Math.min(RPG_MAX,P.lv+1)}" aria-valuemin="0" aria-valuemax="${P.need||1}" aria-valuenow="${P.need?P.in:1}"><i style="width:${(100*P.f).toFixed(1)}%"></i></div>
    <p class="xpl">${P.lv<RPG_MAX?`<span>${fmtN(P.in)} / ${fmtN(P.need)} XP</span><span>${fmtN(rpg.xp)} XP en total</span>`:`<span>Nivel máximo</span><span>${fmtN(rpg.xp)} XP en total</span>`}</p>
    <div class="seg rpgtabs" role="group" aria-label="Secciones">${[['ficha','Ficha'],['mis','Misiones'],['eq','Equipo'],['gri','Grimorio']].map(([k,l])=>`<button data-a="rpgtab" data-v="${k}" class="${t===k?'on':''}" aria-pressed="${t===k}">${l}</button>`).join('')}</div>`;
  if(t==='ficha'){
    const D=perfData(),v=D.v;
    x+=`<h3 class="lab">Atributos</h3><div class="pfl rpga">${PERF_K.map(([k,n])=>`<div class="pfrow"><span class="pfn2"><abbr title="${n}" aria-hidden="true">${RPG_AB[k]}</abbr><span>${n}</span></span><span class="pfbar" aria-hidden="true"><i style="width:${v[k]||0}%"></i></span><b>${v[k]==null?'—':v[k]}</b></div>`).join('')}</div>
      <p class="note">Salen de cómo juegas y entrenas, como tu perfil del Entrenador: suben cuando mejoras de verdad, no con la experiencia. Tu fuerza la mide tu Elo${coach.elo!=null?` (${coach.elo})`:''}; el nivel mide tu constancia.</p>
      <h3 class="lab">Regiones</h3><div class="rgl">${REG.map(J=>{const w=rpg.jefes[J.n];return `<span class="rgc${w?' won':''}">${w?'<i aria-hidden="true">⚑</i>':''}${J.c}<span class="vh">${w?': conquistada':': sin conquistar'}</span></span>`}).join('')}</div>
      <div class="lact"><button class="btn" data-a="rpgmap">Ver el mapa de la Ruta</button></div>`;
    if(rpg.log.length)x+=`<h3 class="lab">Últimas ganancias</h3><ul class="xpls">${rpg.log.slice(0,6).map(h=>`<li><span>${h.t}${h.k>1?` <small>×${h.k}</small>`:''}</span><small>${rpgDay(h.d)}</small><b>+${fmtN(h.n)}</b></li>`).join('')}</ul>`;
    x+=`<details class="rpgd"><summary>Cómo se gana experiencia</summary><ul>
      <li><b>Desafíos:</b> de 4 a 25, más cuanto más difícil sea para ti (2 si ya lo habías resuelto).</li>
      <li><b>Partidas:</b> ganar da de 10 a 100, más cuanto más fuerte sea el rival; tablas, hasta 50; perder, 8. Las de menos de 10 jugadas no cuentan, y con deshacer o pistas, la mitad.</li>
      <li><b>Aprender:</b> cada ejercicio o repaso, 6; cada tema de la Ruta, 30; cada parte de un examen, 75; cada estrella de finales, 20; analizar una partida, 10.</li>
      <li><b>Misiones:</b> 30 cada misión de hoy y 60 más si las cumples todas; la de la semana, 300; cada jefe de región, 300.</li>
      <li><b>Mazmorra:</b> 12 por piso (18 en un pasadizo) y 150 por conquistar la torre. <b>Estudios clásicos:</b> 30, o 50 a la primera. <b>Grimorio:</b> 25 por cada nivel que sube una carta. <b>Segunda oportunidad:</b> 40 por partida recuperada.</li>
      <li><b>Otros:</b> cada logro, 40; cada sesión de 10 minutos, 50; cada serie de entrenamiento, 10.</li>
      <li>Para premiar la constancia y no el atracón, a partir de ${RPG_CAP} XP de práctica en un día lo que ganas rinde la mitad (y la cuarta parte desde ${2*RPG_CAP}). Las misiones, los exámenes, los logros y los jefes siempre cuentan enteros.</li></ul></details>
      <p class="lab" style="margin-top:14px">Títulos en</p><div class="seg" id="segRpgG"><button data-a="rpgg" data-v="m" class="${rpg.g!=='f'?'on':''}" aria-pressed="${rpg.g!=='f'}">Masculino</button><button data-a="rpgg" data-v="f" class="${rpg.g==='f'?'on':''}" aria-pressed="${rpg.g==='f'}">Femenino</button></div>
      <button class="chip on" data-a="rpgon" style="margin-top:12px">Modo aventura: sí</button><p class="sub" style="margin-top:6px">Si lo desactivas, desaparecen tu nivel de la cabecera, la experiencia y las misiones semanales. Lo que ganes se sigue guardando.</p>`}
  else if(t==='mis'){
    hoyGet();const R=rachaNow();
    x+=`<h3 class="lab">Misiones de hoy <span class="rch${R.cur?' on':''}"><b>${R.cur}</b> ${R.cur===1?'día':'días'} de racha</span></h3><div class="topics">${hoy.goals.map(g=>{const G=goalText(g);return`<button class="topic${G.s.ok?' hecho':''}" data-a="hoy" data-k="${g.k}"><span class="tick">${G.s.ok?'✓':G.s.v+'/'+G.s.n}</span><span class="tt">${G.t}<small>${G.d}</small></span><span class="xpt">${G.s.ok?'✓ ':''}+${RPG_MIS}</span></button>`}).join('')}</div>
      <p class="sub" style="margin-top:6px">${hoy.done?'¡Todas cumplidas! Mañana, más.':`Si las cumples todas, ${RPG_MALL} XP más y un día más de racha.`}</p>${rpgWeekRow()}`}
  else if(t==='gri')x+=griTab();
  else{
    const k=rpgUI.eq,L=rwList(k),cur=k==='tit'?rpg.eq.tit:rwFind(k,rpg.eq[k]).id,B='r..k.pp..N..P..K'.split('');
    x+=`<div class="rpgpv"><div class="rpgfr"><div class="rpgmb" aria-hidden="true">${B.map((p,i)=>`<i class="${((i>>2)+(i&3))&1?'d':''}">${p!=='.'?glyph(p):''}</i>`).join('')}</div></div><div><p class="rpgt"><b>${rpg.name?rpg.name.replace(/[<>&"]/g,''):'Tú'}</b></p><p class="sub">${rpgTitle()}</p><p class="sub">${['tab','pcs','frm'].map(q=>`${RWK[q]}: ${rwFind(q,rpg.eq[q]).n.toLowerCase()}`).join(' · ')}</p></div></div>
      <div class="seg" id="segEq" role="group" aria-label="Qué equipar">${Object.entries(RWK).map(([q,l])=>`<button data-a="rpgeqt" data-v="${q}" class="${k===q?'on':''}" aria-pressed="${k===q}">${l}</button>`).join('')}</div>
      <div class="rwg">${L.map(it=>{const has=rpgHas(it),on=it.id===cur,req=it.maz?'Conquista la Mazmorra':it.reg?`Jefe ${regDe(REG[it.reg-1])}`:`Nivel ${it.lv}`;
        return `<button class="rwi${on?' on':''}${has?'':' lock'}" data-a="rpgeq" data-k="${k}" data-v="${it.id}" aria-pressed="${on}"${has?'':' aria-disabled="true"'}>${rwSw(k,it)}<span class="rwn">${it.n}<small>${on?'Equipado':has?(it.maz?'Mazmorra':it.reg?REG[it.reg-1].c:'Disponible'):'🔒 '+req}</small></span></button>`}).join('')}</div>
      <p class="note">Subiendo de nivel y venciendo a los jefes de las regiones consigues más tableros, piezas, marcos y títulos.</p>`}
  return x}
function rpgSheet(){const d=$('rpgDlg');if(!d)return;const on=rpgUI.open&&!!rpg;d.hidden=!on;if(!on){rpgSheet.last=null;return}
  document.body.classList.add('noscroll');const In=$('rpgIn'),h='<div class="grab" aria-hidden="true"></div>'+rpgCard();
  if(h!==rpgSheet.last){const sc=In.scrollTop;In.innerHTML=h;In.scrollTop=sc;rpgSheet.last=h}
  const i=$('rpgName');if(i&&document.activeElement!==i)i.value=rpg.name||''}
function rpgShow(v,tab){if(tab)rpgUI.tab=tab;if(v===rpgUI.open){if(v)render();return}rpgUI.open=v;
  if(v){if(hoyOpen)hoyOpen=false;rpgUI.ret=document.activeElement}render();
  if(v){const x=document.querySelector('#rpgIn .xbtn');if(x)x.focus()}else if(rpgUI.ret&&rpgUI.ret.isConnected&&rpgUI.ret.focus)rpgUI.ret.focus()}
const rpgRefocus=sel=>{const b=document.querySelector(sel);if(b)b.focus()};
// ---------- ventana de «¡Subes de nivel!», bienvenida y región conquistada ----------
let rpgMod=false,rpgModRet=null;
function rpgIdle(){
  if(rpgUI.open||hoyOpen||rpgMod)return false;if(document.querySelector('.sheet:not([hidden]),.dlg:not([hidden]),.wrapdlg:not([hidden]),.trfov,.qrbig'))return false;
  if(ses&&!ses.done)return false;if(act&&act.kind==='rush')return false;
  if(tab==='play'&&!act&&game&&!over&&moves.length>(game.base||0))return false;return true}
const rpgT0=Date.now();
// espera a que no haya nada a medias (partida, contrarreloj, otra ventana) y a que la app termine de arrancar
function rpgModalTick(){if(!rpg||!rpg.q.length||rpgQuiet&&!rpgModalTick.on)return;if(!rpgOn){rpg.q=[];rpgSave();return}
  if(Date.now()-rpgT0<1500||!rpgIdle()){clearTimeout(rpgModalTick.t);rpgModalTick.t=setTimeout(rpgModalTick,1000);return}const it=rpg.q.shift();rpgSave();rpgModalOpen(it)}
function rpgModalOpen(it){
  const P=rpgLv();let h='',eq=false;
  if(it.k==='ini')h=`<p class="lvk">Modo aventura</p><h2 id="lvT">Empiezas en el nivel ${P.lv}</h2>${rpgEmb(P.lv,92)}<p class="lvt">${rpgTitleOf(P.lv)}</p>
    <p class="sub">Lo que ya habías hecho cuenta: ${fmtN(rpg.ini)} puntos de experiencia por tus desafíos, partidas, la Ruta, tus logros… Desde ahora, todo lo que entrenes te hace subir de nivel y desbloquea tableros, piezas, marcos y títulos.</p>`;
  else if(it.k==='lv'){const t0=rpgTitleOf(it.from),t1=rpgTitleOf(it.to),U=rpgUnl(it.from,it.to);eq=U.length>0;rpgModalOpen.eq=U.length?U[0][0]:null;
    h=`<p class="lvk">¡Subes de nivel!</p><h2 id="lvT">Nivel ${it.to}</h2>${rpgEmb(it.to,92)}<p class="lvt">${t1!==t0?`Nuevo título: <b>${t1}</b>`:t1}</p>${U.length?`<p class="lab">Desbloqueas</p><div class="lvu">${U.map(rwChip).join('')}</div>`:''}`}
  else if(it.k==='jefe'){const J=REG[it.n-1],R=J&&RIVM[J.jefe];if(!J||!R)return;const rk=J.rw[0],ri=RWD[rk].find(x=>x.id===J.rw[1]);eq=true;rpgModalOpen.eq=rk;
    h=`<p class="lvk">¡Región conquistada!</p><h2 id="lvT">${J.nm}</h2><div class="lvav">${rivAv(R,'')}</div><p class="lvt">Has vencido a ${R.n}, ${RIV_F[R.id]?'la jefa':'el jefe'} de la región.</p>
      <p class="lab">Recompensas</p><div class="lvu">${rwChip(['tit',{n:J.tit[rpgGi()]}])}${ri?rwChip([rk,ri]):''}<span class="rwc"><i class="sw swx" aria-hidden="true">XP</i><span><small>Experiencia</small>+${RPG_JEFE}</span></span></div>`}
  else if(it.k==='maz'){const F=RWD.frm.find(x=>x.id==='torre');eq=true;rpgModalOpen.eq='frm';
    h=`<p class="lvk">¡Torre conquistada!</p><h2 id="lvT">La Mazmorra</h2>${rpgEmb(P.lv,80)}<p class="lvt">Has superado los diez pisos de la torre.</p><p class="lab">Recompensas</p><div class="lvu">${rwChip(['tit',{n:rpgGi()?'Señora de la Torre':'Señor de la Torre'}])}${rwChip(['frm',F])}<span class="rwc"><i class="sw swx" aria-hidden="true">XP</i><span><small>Experiencia</small>+150</span></span></div>`}
  if(!h)return;
  let o=$('lvDlg');if(!o){o=document.createElement('div');o.id='lvDlg';o.className='lvdlg';o.innerHTML='<div class="lvin" role="dialog" aria-modal="true" aria-labelledby="lvT"></div>';document.body.appendChild(o)}
  o.querySelector('.lvin').innerHTML=`<div class="lvray" aria-hidden="true"></div>${h}<div class="lact">${it.k==='ini'?'<button class="btn" data-a="lvok">Seguir</button><button class="btn pri" data-a="lvgo">Ver mi personaje</button>':eq?'<button class="btn" data-a="lvok">Seguir</button><button class="btn pri" data-a="lveq">Equipar</button>':'<button class="btn pri" data-a="lvok">¡Bien!</button>'}</div>`;
  rpgModRet=document.activeElement;rpgMod=true;o.hidden=false;document.body.classList.add('noscroll');sfx('lv');
  const b=o.querySelector('.btn.pri');if(b)b.focus({preventScroll:true})}
function rpgModalClose(){const o=$('lvDlg');if(o)o.hidden=true;rpgMod=false;if(!hoyOpen&&!rpgUI.open)document.body.classList.remove('noscroll');
  if(rpgModRet&&rpgModRet.isConnected)try{rpgModRet.focus({preventScroll:true})}catch(e){}rpgModRet=null;setTimeout(()=>{if(!rpgMod)rpgModalTick()},350)}
// ---------- mapa de la Ruta: cinco regiones ----------
const REG_P=[[13,79],[34,47],[54,75],[73,42],[89,16]];
function regMap(rec){
  const W=340,H=220,pt=REG_P.map(([x,y])=>[x*W/100,y*H/100]),f=p=>p.map(v=>v.toFixed(1)).join(',');
  const seg=i=>{const p0=pt[i-1]||pt[i],p1=pt[i],p2=pt[i+1],p3=pt[i+2]||p2;return `C${f([p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6])} ${f([p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6])} ${f(p2)}`};
  let all='M'+f(pt[0]),dn='M'+f(pt[0]);for(let i=0;i<pt.length-1;i++){all+=seg(i);if(i<rec-1)dn+=seg(i)}
  const tree=(x,y,s)=>`<path d="M${x} ${y-14*s}l${7*s} ${11*s}h-${3*s}l${5*s} ${8*s}h-${18*s}l${5*s} -${8*s}h-${3*s}z" class="mt"/><rect x="${x-1.2*s}" y="${y+5*s}" width="${2.4*s}" height="${4*s}" class="mtk"/>`;
  const svg=`<svg class="rmsvg" viewBox="0 0 ${W} ${H}" aria-hidden="true" preserveAspectRatio="none">
    <defs><clipPath id="rmclip"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs><rect width="${W}" height="${H}" rx="16" class="mbg"/><g clip-path="url(#rmclip)">
    <path d="M0 ${H}V176Q34 156 74 168T150 182Q132 204 110 ${H}Z" class="mg"/><path d="M0 ${H}V196Q50 182 96 198T168 ${H}Z" class="mg2"/>
    ${tree(62,92,1)}${tree(80,76,1.2)}${tree(150,92,.9)}${tree(166,80,1.1)}${tree(136,68,.8)}
    <path d="M150 ${H}l14-30 10 8 12-22 14 26 8-6 16 24Z" class="mr"/><path d="M196 ${H}l10-16 9 6 9-12 12 22Z" class="mr2"/>
    <path d="M268 118v-26h6v6h5v-6h6v6h5v-6h6v26Z" class="mc"/><path d="M279 92v-10h12v10" class="mc"/><path d="M285 82v-8l7 3-7 3" class="mcf"/>
    <path d="M238 70 296 2 ${W} 52V70Z" class="mm"/><path d="M286 14 296 2 306 14l-5 4-5-5-5 6Z" class="ms"/>
    </g><path d="${all}" class="mp"/><path d="${dn}" class="mpd"/></svg>`;
  const nodes=REG.map((J,i)=>{const lv=LEVELS.find(l=>l.n===J.n);if(!lv)return'';const s=levelStats(lv),w=rpg&&rpg.jefes[J.n],cur=J.n===rec&&!w,boss=s.examOk&&!w;
    return `<button class="rnode${w?' won':''}${cur?' cur':''}${boss?' boss':''}" style="left:${REG_P[i][0]}%;top:${REG_P[i][1]}%" data-a="regto" data-v="${J.n}"><span class="rn" aria-hidden="true">${w?'⚑':J.n}</span><span class="rl">${J.c}</span><span class="vh">: región ${J.n}, ${J.nm}${w?', conquistada':cur?', estás aquí':boss?', jefe esperando':''}</span>${boss?'<i class="rbadge" aria-hidden="true">⚔</i>':''}</button>`}).join('');
  return `<div class="rmapv">${svg}${nodes}</div>`}
function jefeBox(lv,s){
  const J=REG[lv.n-1],R=J&&RIVM[J.jefe];if(!R)return'';const w=rpg&&rpg.jefes[J.n],f=RIV_F[R.id],rk=J.rw[0],ri=RWD[rk].find(x=>x.id===J.rw[1]);
  const rw=`título «${J.tit[rpgGi()]}»${ri?`, ${RWK[rk].toLowerCase()} ${ri.n}`:''} y ${RPG_JEFE} XP`;
  return `<div class="jefe${w?' won':''}">${rivAv(R,'')}<div class="jt"><p class="lab">${f?'Jefa':'Jefe'} de la región</p><b>${R.n} · ${R.elo} Elo</b><small>${w?`Conquistada el ${fmtD(w)}. Recompensa: ${rw}.`:s.examOk?`Gána${f?'la':'le'} sin deshacer ni pistas para conquistar la región. Recompensa: ${rw}.`:`Aprueba el examen para desafiar${f?'la':'le'}. Recompensa: ${rw}.`}</small></div>${w?'<span class="jok" aria-hidden="true">⚑</span>':`<button class="btn${s.examOk?' pri':''}" data-a="jefe" data-v="${J.n}"${s.examOk?'':' aria-disabled="true"'}>Desafiar</button>`}</div>`}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='rpgName'&&rpg){rpg.name=e.target.value.replace(/[<>&"]/g,'').trim().slice(0,20);rpgSave();render()}});
rpgApply();
// ---------- grimorio de tácticas: una carta por motivo, que sube de nivel con los desafíos resueltos de ese tema ----------
const GRI=[
  {id:'mate1',n:'Mate en 1',th:['mate1'],ra:0,pc:'k',d:'Dar jaque mate en una jugada. Repasa todos los jaques: casi siempre está en uno de ellos.'},
  {id:'colgada',n:'Pieza colgada',th:['colgada'],ra:0,pc:'p',d:'Una pieza sin defensa, o mal defendida, que se puede capturar gratis. Antes de jugar, pregúntate qué ha dejado sin proteger tu rival.'},
  {id:'mate2',n:'Mate en 2',th:['mate2'],ra:1,pc:'k',d:'Una jugada que obliga (jaque, captura o amenaza) y después, el mate. Busca la jugada que no deja respirar al rey.'},
  {id:'material',n:'Ganar material',th:['material'],ra:1,pc:'r',d:'Una secuencia que acaba con más material para ti: cambios que te favorecen, piezas atrapadas o amenazas dobles.'},
  {id:'horquilla',n:'Horquilla',th:['horquilla'],ra:1,pc:'n',d:'Una pieza ataca a dos a la vez. El caballo es el rey de las horquillas, pero cualquier pieza, hasta un peón, puede darlas.'},
  {id:'final',n:'Finales y coronación',th:['final','coronacion'],ra:1,pc:'p',d:'Llevar un peón a la última fila o ganar un final con técnica: rey activo, peón pasado y cuidado con el ahogado.'},
  {id:'mate3',n:'Mate en 3',th:['mate3'],ra:2,pc:'q',d:'Hay que calcular la respuesta del rival a cada jugada forzada. Jaques primero, capturas después, amenazas al final.'},
  {id:'sacrificio',n:'Sacrificio',th:['sacrificio'],ra:2,pc:'q',d:'Entregar material a propósito para abrir al rey, desviar a un defensor o ganar más después.'},
  {id:'clavada',n:'Clavada',th:['clavada'],ra:2,pc:'b',d:'Una pieza no puede moverse sin dejar expuesta otra más valiosa detrás. Ataca a la pieza clavada: no puede escapar.'},
  {id:'descubierta',n:'Descubierta',th:['descubierta'],ra:2,pc:'b',d:'Al mover una pieza destapas el ataque de otra que estaba detrás. Si la que mueves también amenaza algo, el rival no llega a todo.'},
  {id:'enfilada',n:'Enfilada',th:['enfilada'],ra:3,pc:'r',d:'Como una clavada al revés: atacas a una pieza valiosa que, al apartarse, deja otra detrás a tiro.'},
  {id:'matelargo',n:'Mate largo',th:['mate4','mate5'],ra:3,pc:'k',d:'Mates en cuatro o más: una cadena de jugadas forzadas que el rival no puede romper. Paciencia y cálculo.'}];
const GRI_RA=[['Común','#7d8794'],['Rara','#2f6fed'],['Épica','#8a4fd1'],['Legendaria','#c58b00']],GRI_B=[1,3,8,20,40];
let griCache=null;
function griData(){
  const key=Object.keys(pst.seen).length+':'+pst.ok;if(griCache&&griCache.key===key)return griCache.D;const D={};
  for(const c of GRI){let pool=0,ok=0,ko=0;for(const p of PUZ)if(p.th.some(t=>c.th.includes(t))){pool++;const s=pst.seen[p.id];if(s===1)ok++;else if(s===-1)ko++}
    const T=[];for(let k=0;k<5;k++)T.push(Math.min(pool,Math.max(k+1,(T[k-1]||0)+1,Math.round(GRI_B[k]*Math.min(1,pool/100)))));
    let lv=0;while(lv<5&&ok>=T[lv])lv++;D[c.id]={pool,ok,ko,lv,next:lv<5?T[lv]:null}}
  griCache={key,D};return D}
const griLvls=()=>{const D=griData(),L={};for(const c of GRI)L[c.id]=D[c.id].lv;return L};
function griSync(){if(!rpg)return;const L=griLvls();if(!rpg.gl){rpg.gl=L;rpgSave();return}const up=[];
  for(const c of GRI){const a=rpg.gl[c.id]||0,b=L[c.id]||0;if(b>a)up.push([c,b,b-a])}
  if(!up.length)return;for(const[,,d]of up)rpgGain(25*d,'Carta del grimorio',0,d);rpg.gl=L;rpgSave();
  const[c,b]=up[0];if(rpgOn)toast(b===1?`Grimorio: nueva carta, ${c.n}.`:`Grimorio: ${c.n} sube a nivel ${b}.`)}
function griCardH(c,D,on){
  const R=GRI_RA[c.ra],lk=!D.lv;
  return `<button class="gcard${lk?' lock':''}${on?' on':''}" style="--ra:${R[1]}" data-a="gric" data-v="${c.id}" aria-pressed="${!!on}"><span class="gra">${R[0]}</span>
    <span class="gart" aria-hidden="true">${lk?'<b>?</b>':`<svg class="pc w" viewBox="3.5 2 38 38"><use href="#pc-${c.pc}"/></svg>`}</span><b class="gn">${c.n}</b>
    <span class="gst" aria-label="Nivel ${D.lv} de 5">${'★'.repeat(D.lv)}<span>${'★'.repeat(5-D.lv)}</span></span><small>${lk?'Sin descubrir':`${D.ok} ${D.ok===1?'resuelto':'resueltos'}`}</small></button>`}
function griTab(){
  const D=griData(),n=GRI.filter(c=>D[c.id].lv).length,tot=GRI.reduce((a,c)=>a+D[c.id].lv,0),sel=GRI.find(c=>c.id===rpgUI.gc);
  let x=`<p class="sub" style="margin-top:12px">${n} de ${GRI.length} cartas descubiertas · ${tot} de ${GRI.length*5} estrellas. Cada carta sube de nivel con los desafíos que resuelves de su tema.</p>`;
  if(sel){const d=D[sel.id],ac=d.ok+d.ko?Math.round(100*d.ok/(d.ok+d.ko)):null;
    x+=`<div class="gdet" style="--ra:${GRI_RA[sel.ra][1]}"><div class="gdh"><b>${sel.n}</b><span>${GRI_RA[sel.ra][0]} · nivel ${d.lv} de 5</span></div><p>${sel.d}</p>
      <p class="sub">${d.ok} de ${d.pool} desafíos resueltos${ac!=null?` · ${ac} % a la primera`:''}${d.next?` · siguiente nivel: ${d.next}`:' · ¡nivel máximo!'}</p>
      <div class="lact"><button class="btn pri" data-a="grigo" data-v="${sel.id}">Entrenar ${sel.n.toLowerCase()}</button></div></div>`}
  else{const w=GRI.filter(c=>D[c.id].pool>=5).sort((a,b)=>(D[a.id].lv-D[b.id].lv)||(D[b.id].ko-D[a.id].ko))[0];if(w)x+=`<p class="note">Tu carta más floja: <b>${w.n}</b>. Tócala para entrenarla.</p>`}
  return x+`<div class="ggrid">${GRI.map(c=>griCardH(c,D[c.id],c.id===rpgUI.gc)).join('')}</div>`}
function griGo(id){const c=GRI.find(x=>x.id===id);if(!c)return;rpgShow(false);retoTh=c.th[0];store.set('retoTh',retoTh);startReto();window.scrollTo({top:0,behavior:'smooth'})}
// ---------- segunda oportunidad: vuelve al momento en que se te escapó una victoria ----------
// En tus partidas analizadas busca la primera jugada tuya que bajó una ventaja ganadora (≥ +3) a menos de +1,2
// en una partida que no ganaste. Juegas desde ahí contra la máquina, con tu nivel actual.
let sopP=store.get('sop',{});
function sopFind(g){
  if(!g||g.from||g.var||g.res==='w'||!g.an||!g.an.done||!g.an.cls)return null;const ev=g.an.ev,cls=g.an.cls;let P;try{P=gamePos(g)}catch(e){return null}
  for(let i=0;i<g.moves.length;i++){if(!P[i]||P[i].T!==g.pc||!ev[i]||!ev[i+1])continue;
    const a=cpOf(ev[i].s),b=-cpOf(ev[i+1].s);
    if(a>=300&&b<120&&cls[i]&&(cls[i].c==='grave'||cls[i].c==='error')){
      const f=P[i].fen.split(' '),n=+f[5]||Math.floor(i/2)+1;let s='';try{s=(g.sans&&g.sans[i])||withSaved(()=>{setPos(P[i].fen);const L=legal(),m=uciMove(g.moves[i]);return m?san(m,L):g.moves[i]})}catch(e){s=g.moves[i]}
      return{i,fen:P[i].fen,ev:a,n,san:(g.pc==='b'?n+'… ':n+'. ')+s}}}
  return null}
const sopEv=cp=>cp>=1000?'ganando':(cp>=0?'+':'−')+(Math.abs(cp)/100).toFixed(1).replace('.',',');
function sopList(){return games.filter(g=>sopFind(g))}
function sopGo(id){const g=games.find(x=>String(x.id)===String(id)),S=sopFind(g);if(!S){toast('Esa partida ya no está.');return}
  if(playFrom(S.fen,g.pc,`la jugada ${S.n} de tu partida contra ${gOppL(g)}`)===false)return;game.sop=g.id;render()}
function sopResult(res,clean){const id=game.sop,won=res==='w'&&clean,first=won&&!sopP[id];
  if(won){sopP[id]=today();store.set('sop',sopP)}if(first)rpgGain(40,'Segunda oportunidad');game.sopEnd={won,res,first}}
function sopCard(){
  const L=sopList();if(!L.length)return'';const n=L.filter(g=>sopP[g.id]).length;
  return `<article class="card"><h2>Segunda oportunidad</h2><p class="sub">Partidas en las que tuviste la victoria en la mano y se te escapó. Vuelve a ese momento y gánala esta vez${n?` · ${n} de ${L.length} recuperadas`:''}.</p><div class="topics" style="margin-top:10px">${L.slice(0,8).map(g=>{const S=sopFind(g),ok=sopP[g.id];
    return `<button class="topic${ok?' hecho':''}" data-a="sop" data-v="${g.id}"><span class="tick">${ok?'✓':'↺'}</span><span class="tt">Contra ${gOppL(g)} · jugada ${S.n}<small>${ok?'Recuperada. Puedes volver a jugarla.':`Ibas ${sopEv(S.ev)} y jugaste ${S.san}`}</small></span></button>`}).join('')}</div></article>`}
// ---------- torneo en casa: liguilla o eliminatoria para jugar en el mismo móvil ----------
let casa=store.get('casa',null),casaH=store.get('casaH',[]),casaPend=null;
let casaUI={open:false,ret:null,names:['','',''],fmt:'liga',v:1,pick:null,end:false};
if(casa&&(!Array.isArray(casa.P)||!Array.isArray(casa.R)))casa=null;
const casaSave=()=>store.set('casa',casa);
const casaNm=i=>i<0?'':casa.P[i];
function casaRR(n,v){
  const ids=[...Array(n).keys()];if(n%2)ids.push(-1);const m=ids.length,R=[];let a=ids.slice();
  for(let r=0;r<m-1;r++){const pr=[];for(let k=0;k<m/2;k++){const x=a[k],y=a[m-1-k];if(x===-1||y===-1){pr.push({w:x===-1?y:x,b:-1,res:'bye'});continue}
      const sw=k===0?r%2===1:k%2===1;pr.push(sw?{w:y,b:x,res:null}:{w:x,b:y,res:null})}
    R.push(pr.sort((p,q)=>(p.b===-1)-(q.b===-1)));a=[a[0],a[m-1]].concat(a.slice(1,m-1))}
  if(v===2)R.push(...R.map(pr=>pr.map(p=>p.b===-1?{w:p.w,b:-1,res:'bye'}:{w:p.b,b:p.w,res:null})));return R}
function casaKO0(n){let S=1;while(S<n)S*=2;const pr=[];for(let k=0;k<S/2;k++){const x=k,y=S-1-k;pr.push(y>=n?{w:x,b:-1,res:'bye'}:{w:x,b:y,res:null})}return[pr]}
const casaWin=p=>p.res==='bye'?p.w:p.res==='1-0'?p.w:p.res==='0-1'?p.b:p.res==='½'&&p.pass!=null?p.pass:null;
function casaStand(){
  const S=casa.P.map((nm,i)=>({i,nm,pts:0,pj:0,w:0,sb:0})),res=[];
  for(const R of casa.R)for(const p of R){if(p.b<0||!p.res)continue;const a=p.res==='1-0'?1:p.res==='0-1'?0:.5;S[p.w].pts+=a;S[p.b].pts+=1-a;S[p.w].pj++;S[p.b].pj++;if(a===1)S[p.w].w++;if(a===0)S[p.b].w++;res.push([p.w,p.b,a])}
  for(const[x,y,a]of res){S[x].sb+=a*S[y].pts;S[y].sb+=(1-a)*S[x].pts}
  return S.sort((a,b)=>b.pts-a.pts||b.sb-a.sb||b.w-a.w||a.i-b.i)}
function casaCheck(){
  if(casa.fmt==='liga'){if(casa.R.every(R=>R.every(p=>p.res))){casa.done=true;casa.champ=casaStand()[0].i}}
  else{const L=casa.R[casa.R.length-1];if(L.some(p=>casaWin(p)==null))return;const W=L.map(casaWin);
    if(W.length===1){casa.done=true;casa.champ=W[0]}else{const pr=[];for(let k=0;k<W.length;k+=2)pr.push(casa.R.length%2?{w:W[k+1],b:W[k],res:null}:{w:W[k],b:W[k+1],res:null});casa.R.push(pr)}}
  if(casa.done&&!casa.hist){casa.hist=1;casaH.unshift({d:today(),fmt:casa.fmt,n:casa.P.length,champ:casa.P[casa.champ]});casaH=casaH.slice(0,10);store.set('casaH',casaH)}}
function casaSet(r,k,res,pass){
  const p=casa&&casa.R[r]&&casa.R[r][k];if(!p||p.b<0)return;
  if(casa.fmt==='ko'&&r<casa.R.length-1&&casaWin(p)!=null){toast('Esa eliminatoria ya cuenta para la ronda siguiente.');return}
  p.res=res;p.pass=res==='½'&&casa.fmt==='ko'?(pass!=null?pass:null):undefined;casaUI.pick=res==='½'&&casa.fmt==='ko'&&pass==null?r+'-'+k:null;casaCheck();casaSave()}
function casaStart(){
  const N=[...document.querySelectorAll('#casaIn .casain')].map((e,i)=>e.value.replace(/[<>&"]/g,'').trim().slice(0,16)||'Jugador '+(i+1));
  if(N.length<2){toast('Hacen falta al menos dos jugadores.');return}
  if(new Set(N.map(s=>s.toLowerCase())).size<N.length){toast('Hay dos jugadores con el mismo nombre.');return}
  casaUI.names=N.slice();casa={id:Date.now(),d:today(),fmt:casaUI.fmt,v:casaUI.fmt==='liga'?casaUI.v:1,P:N,R:casaUI.fmt==='liga'?casaRR(N.length,casaUI.v):casaKO0(N.length),done:false};
  casaCheck();casaSave();render();const h=$('casaT');if(h)h.focus()}
function casaPlay(r,k){
  const p=casa&&casa.R[r]&&casa.R[r][k];if(!p||p.b<0)return;casaShow(false);
  duo=true;rivOn=false;store.set('duo',true);store.set('rivOn',false);casaPend={id:casa.id,r,k,w:p.w,b:p.b};newGame();window.scrollTo({top:0,behavior:'smooth'})}
function casaFromGame(){
  const C=game.casa,p=casa&&casa.id===C.id&&casa.R[C.r]&&casa.R[C.r][C.k];if(!over||!p||p.w!==C.w||p.b!==C.b||p.res)return;
  const res=over.indexOf('Ganan las blancas')>=0?'1-0':over.indexOf('Ganan las negras')>=0?'0-1':'½';casaSet(C.r,C.k,res);game.casaEnd={res}}
const casaRN=(r)=>{if(casa.fmt==='liga')return `Ronda ${r+1}`;const n=casa.R[r].length;return n===1?'Final':n===2?'Semifinales':n===4?'Cuartos de final':`Ronda ${r+1}`};
function casaCard(){
  let x=`<div class="rpgh"><div class="rpgw"><h2 id="casaT" tabindex="-1" class="casat">Torneo en casa</h2></div><button class="xbtn" data-a="casaclose" aria-label="Cerrar">✕</button></div>`;
  if(!casa){
    const N=casaUI.names,np=N.length,ng=casaUI.fmt==='liga'?np*(np-1)/2*casaUI.v:np-1;
    x+=`<p class="sub">Para jugar en familia o con amigos en este mismo móvil: os pasáis el teléfono en cada jugada, o jugáis en un tablero de verdad y apuntáis el resultado.</p><p class="lab" style="margin-top:14px">Jugadores</p><div class="casaps">`;
    N.forEach((v,i)=>{x+=`<div class="casap"><span class="casan" aria-hidden="true">${i+1}</span><label class="vh" for="cp${i}">Jugador ${i+1}</label><input id="cp${i}" class="casain" data-i="${i}" maxlength="16" placeholder="Jugador ${i+1}" autocomplete="off" value="${v.replace(/"/g,'')}">${np>2?`<button class="xbtn" data-a="casadel" data-v="${i}" aria-label="Quitar al jugador ${i+1}">✕</button>`:''}</div>`});
    x+=`</div>${np<8?'<button class="chip" data-a="casaadd" style="margin-top:8px">+ Añadir jugador</button>':''}
      <p class="lab" style="margin-top:14px">Formato</p><div class="seg" role="group" aria-label="Formato"><button data-a="casafmt" data-v="liga" class="${casaUI.fmt==='liga'?'on':''}" aria-pressed="${casaUI.fmt==='liga'}">Liguilla</button><button data-a="casafmt" data-v="ko" class="${casaUI.fmt==='ko'?'on':''}" aria-pressed="${casaUI.fmt==='ko'}">Eliminatoria</button></div>
      ${casaUI.fmt==='liga'?`<p class="lab" style="margin-top:12px">Vueltas</p><div class="seg" role="group" aria-label="Vueltas"><button data-a="casav" data-v="1" class="${casaUI.v===1?'on':''}" aria-pressed="${casaUI.v===1}">Una</button><button data-a="casav" data-v="2" class="${casaUI.v===2?'on':''}" aria-pressed="${casaUI.v===2}">Ida y vuelta</button></div>`:''}
      <p class="sub" style="margin-top:10px">${casaUI.fmt==='liga'?`Todos contra todos: ${pl2(ng,'partida','partidas')}. Victoria, 1 punto; tablas, medio. Desempate: Sonneborn-Berger.`:`Quien pierde, fuera: ${pl2(ng,'partida','partidas')}. Si hay tablas, decidís quién pasa (otra partida rápida, por ejemplo).`}</p>
      <button class="btn pri wide" data-a="casago" style="margin-top:12px">Empezar el torneo</button>`;
    if(casaH.length)x+=`<p class="lab" style="margin-top:16px">Torneos anteriores</p><ul class="xpls">${casaH.slice(0,5).map(h=>`<li><span>🏆 ${h.champ}<small> · ${h.fmt==='liga'?'liguilla':'eliminatoria'} de ${h.n}</small></span><small>${rpgDay(h.d)}</small></li>`).join('')}</ul>`;
    return x}
  const tot=casa.R.reduce((a,R)=>a+R.filter(p=>p.b>=0).length,0),jug=casa.R.reduce((a,R)=>a+R.filter(p=>p.b>=0&&p.res).length,0);
  x+=`<p class="sub">${casa.fmt==='liga'?(casa.v===2?'Liguilla a ida y vuelta':'Liguilla'):'Eliminatoria'} · ${casa.P.length} jugadores${casa.fmt==='liga'?` · ${jug} de ${tot} partidas jugadas`:''}</p>`;
  if(casa.done)x+=`<div class="casachamp"><b aria-hidden="true">🏆</b><div><p class="lab">Campeón del torneo</p><strong>${casa.P[casa.champ]}</strong></div></div>`;
  if(casa.fmt==='liga'){const S=casaStand();
    x+=`<table class="casatb"><caption class="vh">Clasificación</caption><thead><tr><th scope="col">#</th><th scope="col">Jugador</th><th scope="col" title="Partidas jugadas">PJ</th><th scope="col">Puntos</th><th scope="col" title="Desempate Sonneborn-Berger">SB</th></tr></thead><tbody>${S.map((s,j)=>`<tr${j===0&&s.pj?' class="top1"':''}><td>${j+1}</td><th scope="row">${s.nm}</th><td>${s.pj}</td><td><b>${String(s.pts).replace('.5','½').replace(/^0½$/,'½')}</b></td><td>${s.sb.toLocaleString('es-ES',{maximumFractionDigits:2})}</td></tr>`).join('')}</tbody></table>`}
  casa.R.forEach((R,r)=>{x+=`<p class="lab" style="margin-top:14px">${casaRN(r)}</p><div class="casars">`;
    R.forEach((p,k)=>{
      if(p.b<0){x+=`<div class="casar bye"><span>${casaNm(p.w)} ${casa.fmt==='liga'?'descansa':'pasa directamente'}</span></div>`;return}
      const key=r+'-'+k,pick=casaUI.pick===key,res=p.res,wn=casaWin(p),lock=casa.fmt==='ko'&&r<casa.R.length-1;
      x+=`<div class="casar${res?' hecho':''}"><div class="casam"><span class="${wn===p.w?'cw':''}">${casaNm(p.w)}</span><b>${res?res.replace('½','½–½'):'–'}</b><span class="${wn===p.b?'cw':''}">${casaNm(p.b)}</span></div>`;
      if(pick){x+=res==='½'&&casa.fmt==='ko'?`<p class="sub">Tablas. ¿Quién pasa?</p><div class="casab"><button class="btn" data-a="casapass" data-r="${r}" data-k="${k}" data-v="${p.w}">${casaNm(p.w)}</button><button class="btn" data-a="casapass" data-r="${r}" data-k="${k}" data-v="${p.b}">${casaNm(p.b)}</button></div>`
        :`<div class="casab">${[['1-0','Ganan blancas'],['½','Tablas'],['0-1','Ganan negras']].map(([v,l])=>`<button class="btn${res===v?' pri':''}" data-a="casares" data-r="${r}" data-k="${k}" data-v="${v}">${v==='½'?'½–½':v}<small>${l}</small></button>`).join('')}</div>`}
      else if(!res&&!casa.done)x+=`<div class="casab"><button class="btn pri" data-a="casaplay" data-r="${r}" data-k="${k}">Jugar aquí</button><button class="btn" data-a="casapick" data-v="${key}">Apuntar resultado</button></div>`;
      else if(!lock&&!casa.done)x+=`<div class="casab"><button class="btn sm" data-a="casapick" data-v="${key}">Cambiar</button></div>`;
      if(p.pass!=null&&res==='½')x+=`<p class="sub">Pasa ${casaNm(p.pass)} tras el desempate.</p>`;
      x+='</div>'});x+='</div>'});
  x+=`<div class="lact" style="margin-top:16px">${casaUI.end?`<button class="btn" data-a="casaend0">No</button><button class="btn pri" data-a="casaend">${casa.done?'Sí, nuevo torneo':'Sí, borrar el torneo'}</button>`:`<button class="btn" data-a="casaend1">${casa.done?'Nuevo torneo':'Terminar el torneo'}</button>`}</div>${casaUI.end&&!casa.done?'<p class="sub">Se perderán los resultados de este torneo.</p>':''}`;
  return x}
function casaSheet(){const d=$('casaDlg');if(!d)return;d.hidden=!casaUI.open;if(!casaUI.open){casaSheet.last=null;return}
  document.body.classList.add('noscroll');const In=$('casaIn'),h='<div class="grab" aria-hidden="true"></div>'+casaCard();
  if(h!==casaSheet.last){const sc=In.scrollTop,f=document.activeElement&&In.contains(document.activeElement)?document.activeElement.id:null;In.innerHTML=h;In.scrollTop=sc;casaSheet.last=h;if(f&&$(f))$(f).focus()}}
function casaShow(v){if(v===casaUI.open){if(v)render();return}casaUI.open=v;if(v){hoyOpen=false;rpgUI.open=false;casaUI.ret=document.activeElement}render();
  if(v){const x=document.querySelector('#casaIn .xbtn');if(x)x.focus()}else if(casaUI.ret&&casaUI.ret.isConnected&&casaUI.ret.focus)casaUI.ret.focus()}
function casaKeep(){const I=[...document.querySelectorAll('#casaIn .casain')];if(I.length)casaUI.names=I.map(e=>e.value)}
const EST=[{"id":"saavedra","t":"La coronación en torre","aut":"Fernando Saavedra","an":1895,"obj":"win","fen":"8/8/1KP5/3r4/8/8/8/k7 w - - 0 1","sol":["c6c7","d5d6","b6b5","d6d5","b5b4","d5d4","b4b3","d4d3","b3c2","d3d4","c7c8r","d4a4","c2b3"],"alt":{"2":["b5b6"],"3":["b4c3","b4b5"],"5":["c2c3","c2b3"]},"i":"Fernando Saavedra, un cura sevillano que vivía en Glasgow, encontró en 1895 la idea que hizo famoso este final. El peón llega a coronar… pero piensa bien en qué.","f":"Si coronas dama, las negras juegan Tc4+ y, tras Dxc4, el rey negro queda ahogado: tablas. Con torre no hay ahogado, y Rb3 amenaza a la vez Tc1 mate y la torre de a4. Ganas."},{"id":"reti","t":"El rey que persigue dos liebres","aut":"Richard Réti","an":1921,"obj":"draw","fen":"7K/8/k1P5/7p/8/8/8/8 w - - 0 1","sol":["h8g7","h5h4","g7f6","a6b6","f6e5","b6c6","e5f4"],"alt":{"3":["e5e4"]},"i":"Parece imposible: el peón de h5 corona y tu rey está lejísimos. Richard Réti demostró en 1921 que no lo es. Juegan las blancas y hacen tablas.","f":"El rey va en diagonal hacia los dos peones a la vez. Si las negras toman c6, el rey alcanza al peón de h; si corren con el peón, el rey apoya al de c6 y también corona. Tablas."},{"id":"lasker","t":"Casillas conjugadas","aut":"Emanuel Lasker y Gustavus Reichhelm","an":1901,"obj":"win","fen":"8/k7/3p4/p2P1p2/P2P1P2/8/8/K7 w - - 0 1","sol":["a1b1","a7b7","b1c1"],"alt":{},"i":"Todo está bloqueado y parece que nadie puede avanzar. Emanuel Lasker, campeón del mundo, y Gustavus Reichhelm lo publicaron en 1901. Juegan las blancas y ganan, pero solo hay una primera jugada que lo consigue.","f":"Cada casilla de tu rey «corresponde» a una del rey negro: si llegas tú primero, él se queda sin jugadas buenas. Con esta maniobra el rey blanco acaba entrando por el flanco de rey y gana un peón. Stockfish lo da ganado."},{"id":"bolton","t":"Dos caballos y un peón","aut":"Horatio Bolton","an":1840,"obj":"win","fen":"8/8/8/5K2/7k/7p/7N/7N w - - 0 1","sol":["h1f2","h4h5","f2g4","h5h4","f5g6","h4g3","g6g5","g3g2","g5f4","g2h1","f4f3","h1g1","f3g3","g1h1","h2f3","h3h2","g4f2"],"alt":{"0":["f5f6","h2f3","f5f4"],"1":["f5f6","f2d1","f2e4"],"2":["g4e3","f5f4","f5f6"],"3":["g6f5"],"4":["g5h4","g5f5","g5g6"],"5":["f4g3","f4f5","f4e5"],"6":["g4e3","f3e4","f3e3"],"7":["g3f3","g4e5","g4e3"]},"i":"Con dos caballos solos no se puede dar mate a un rey… salvo que el rival tenga un peón que le quite el ahogado. Horatio Bolton lo mostró en 1840. Juegan las blancas y dan mate.","f":"Mientras el peón negro puede moverse, el rey negro no está ahogado: un caballo bloquea el peón, el rey blanco encierra al negro y el otro caballo da el mate."},{"id":"tro1895","t":"La dama atrapada","aut":"Alexéi Troitzky","an":1895,"obj":"win","fen":"8/1p3pp1/3k2p1/7P/pq3P2/3B3P/P1PN2P1/3K4 w - - 0 1","sol":["h5h6","g7h6","c2c3","b4f4","g2g3","f4d2","d1d2"],"alt":{},"i":"Alexéi Troitzky, el padre del estudio moderno, lo publicó en 1895. La dama negra parece muy activa, pero mira cuántas casillas tiene de verdad. Juegan las blancas y ganan.","f":"Tras g3 la dama negra no tiene ninguna casilla segura y tiene que entregarse por el caballo. Con alfil de más, el final está ganado."},{"id":"tro1896","t":"El caballo que tapa","aut":"Alexéi Troitzky","an":1896,"obj":"win","fen":"2k5/1p5p/3p1P1P/4P3/r7/8/4K3/1N6 w - - 0 1","sol":["b1c3","a4a5","f6f7","a5e5","c3e4","c8d7","f7f8q"],"alt":{},"i":"Troitzky, 1896. Tu peón de f6 quiere coronar, pero la torre negra lo vigila todo. Juegan las blancas y ganan.","f":"El caballo tapa el jaque en e4 y el peón corona: dama contra torre, un final ganado."},{"id":"tro1901","t":"La horquilla final","aut":"Alexéi Troitzky","an":1901,"obj":"win","fen":"5b2/1k1p1P2/p1R5/8/8/1NP5/K1P4p/8 w - - 0 1","sol":["b3a5","b7a7","c6c7","a7a8","c7c8","a8a7","c8f8","h2h1q","f8b8","h1d5","a2b2","d5f7","b8b7","a7a8","a5c6","a8b7","c6d8"],"alt":{"3":["c8c7"]},"i":"Troitzky, 1901. Las negras van a coronar en h1; las blancas tienen que darse prisa a base de jaques. Juegan y ganan.","f":"Tras Cc6 la torre se deja tomar para que el caballo dé jaque en d8 y gane la dama con una horquilla. El final de caballo y peones está ganado."},{"id":"tro1935","t":"Dos damas al final","aut":"Alexéi Troitzky","an":1935,"obj":"win","fen":"3k4/3p4/P2P2P1/p1p1P3/K3p3/3P3B/P3p2P/3N3b w - - 0 1","sol":["d1c3","e2e1q","g6g7","e1g1","a6a7","e4d3","h3g2","g1d4","a4b5","d4b4","b5a6","b4c4","a6b6","h1g2","c3d5","c4d5","a7a8q","d5a8","g7g8q"],"alt":{"8":["a7a8r"]},"i":"Troitzky, primer premio en 1935. Todos los peones quieren coronar y las negras van a tener dama antes. Juegan las blancas y ganan.","f":"El caballo se sacrifica en d5 para desviar a la dama negra, y las dos coronaciones blancas acaban en mate."}];
// ---------- estudios clásicos: finales compuestos famosos, comprobados con Stockfish ----------
// Juegas las jugadas del estudio y la máquina responde con la mejor defensa. Si juegas otra que también gana
// (las «duales»), se te avisa y puedes volver a intentarlo sin que cuente como fallo.
let estP=store.get('est',{}),estUI=false;
function estEx(S){return{fen:S.fen,sol:S.sol,alt:S.alt,est:S.id,obj:S.obj,q:`Juegan las blancas y ${S.obj==='draw'?'hacen tablas':'ganan'}.`,th:[]}}
function startEst(id){const S=EST.find(s=>s.id===id);if(!S)return;estUI=false;tab='reto';setHash('desafios');startEx({kind:'est',list:[estEx(S)],est:S});window.scrollTo({top:0,behavior:'smooth'})}
function estDone(){const S=act.est,clean=act.tries===0&&!act.shown&&!act.hinted,old=estP[S.id];
  if(!act.shown){const v=clean?2:1;if(!old||v>old){if(!old)rpgGain(clean?50:30,'Estudio clásico');else rpgGain(20,'Estudio clásico');estP[S.id]=v;store.set('est',estP)}}
  hoyAdd('learn')}
function estNext(){const i=EST.findIndex(s=>s.id===act.est.id),L=EST.slice(i+1).concat(EST.slice(0,i+1));return L.find(s=>!estP[s.id])||EST[(i+1)%EST.length]}
function estPanel(){
  const S=act.est,e=act.list[act.i],back=`<button class="back" data-a="estl">← Estudios clásicos</button>`;
  let x=`${back}<p class="lg">Estudio clásico · ${S.aut}, ${S.an}</p><h2>${S.t}</h2>`;
  if(act.st!=='ok')x+=`<p class="ln">${S.i}</p>`;
  if(act.st==='intro')x+=`<p class="ask">Mira la jugada del rival…</p>`;
  else if(act.st==='ask'){x+=`<p class="ask">${e.q}</p>`;if(act.msg)x+=`<p class="warn">${act.msg}</p>`;x+=`<div class="lact">${btn('hint','Pista')}${btn('show','Ver solución')}</div>`}
  else if(act.st==='play')x+='<p class="ask">Así se resolvía…</p>';
  else if(act.st==='ok'){const ok=act.tries===0&&!act.shown&&!act.hinted;
    x+=`<p class="okm">${act.shown?'Esta era la solución.':ok?'¡Resuelto a la primera!':'¡Resuelto!'}</p><p class="ln">${S.f}</p>${hoyLine()}<div class="lact">${btn('estgo:'+estNext().id,'Siguiente estudio',1)}${btn('estl','Ver todos')}</div>`}
  return x}
function estList(){
  const n=EST.filter(s=>estP[s.id]).length;
  return `<button class="back" data-a="estx">← Desafíos</button><h2>Estudios clásicos</h2><p class="sub">Finales compuestos por grandes autores, de 1840 a 1935: cada uno esconde una idea sorprendente. ${n} de ${EST.length} resueltos.</p><div class="topics" style="margin-top:10px">${EST.map((s,j)=>{const v=estP[s.id];
    return `<button class="topic${v?' hecho':''}" data-a="estgo:${s.id}"><span class="tick">${v===2?'★':v?'✓':j+1}</span><span class="tt">${s.t}<small>${s.aut}, ${s.an} · ${s.obj==='draw'?'tablas':'ganan las blancas'}${v===2?' · a la primera':''}</small></span></button>`}).join('')}</div>`}

const TRP=[{"id":"pastor","n":"Mate del pastor","ap":"Apertura de alfil","lado":"w","om":null,"sol":["e2e4","e7e5","f1c4","b8c6","d1h5","g8f6","h5f7"],"guide":3,"pre":"r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 1","best":"g7g6","safe":["g7g6","d8e7","d8f6","g8h6"],"trap":"g8f6","i":"La dama y el alfil apuntan a f7, la casilla más débil de las negras: solo la defiende el rey.","c":"Si las negras se olvidan de f7 y atacan la dama con Cf6, Dxf7 es mate.","e":"Defiende f7: g6 tapa a la dama (De7, Df6 y Ch6 también valen). Ojo después con Dxe5+ o con Dxf7 si vuelves a descuidarte."},{"id":"legal","n":"Trampa de Légal","ap":"Defensa Philidor","lado":"w","om":null,"sol":["e2e4","e7e5","g1f3","d7d6","f1c4","c8g4","b1c3","g7g6","f3e5","g4d1","c4f7","e8e7","c3d5"],"guide":5,"pre":"rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P1b1/2N5/PPPP1PPP/R1BQK2R b KQkq - 0 1","best":"d6e5","safe":["d6e5"],"trap":"g4d1","i":"Las blancas parecen regalar la dama con Cxe5: el alfil de g4 la está atacando.","c":"Si las negras se comen la dama, Axf7+ y Cd5 dan mate solo con las piezas menores.","e":"No te comas la dama: dxe5 pierde un peón, pero evita el mate. Las negras ya estaban mal tras g6."},{"id":"carokann","n":"Mate ahogado en la Caro-Kann","ap":"Defensa Caro-Kann","lado":"w","om":null,"sol":["e2e4","c7c6","d2d4","d7d5","b1c3","d5e4","c3e4","b8d7","d1e2","g8f6","e4d6"],"guide":5,"pre":"r1bqkbnr/pp1npppp/2p5/8/3PN3/8/PPP1QPPP/R1B1KBNR b KQkq - 2 1","best":"d7f6","safe":["d7f6","d8c7","d7b6","e7e6","d8a5"],"trap":"g8f6","i":"La dama blanca en e2 está delante del rey negro: el peón de e7 está clavado.","c":"Si las negras juegan Cgf6, el caballo da mate ahogado en d6: nadie puede capturarlo.","e":"Antes de desarrollar el caballo de g8, mira la columna e: Cdf6 o e6 no dejan d6 sin defender."},{"id":"blackburne","n":"Trampa de Blackburne","ap":"Apertura italiana","lado":"b","om":"e2e4","sol":["e7e5","g1f3","b8c6","f1c4","c6d4","f3e5","d8g5","e5f7","g5g2","h1f1","g2e4","c4e2","d4f3"],"guide":4,"pre":"r1b1kbnr/pppp1ppp/8/4N1q1/2BnP3/8/PPPP1PPP/RNBQK2R w KQkq - 1 1","best":"c4f7","safe":["c4f7","e1g1"],"trap":"e5f7","i":"Cd4 parece dejar caer el peón de e5, pero prepara una trampa con la dama.","c":"Si las blancas toman en e5 y luego atacan f7, Dxg2 y la dama y el caballo dan mate en f3.","e":"Con la dama negra mirando a g2, no ataques f7 con el caballo: Axf7+ o el enroque cubren g2."},{"id":"elefante","n":"Trampa del elefante","ap":"Gambito de dama declinado","lado":"b","om":"d2d4","sol":["d7d5","c2c4","e7e6","b1c3","g8f6","c1g5","b8d7","c4d5","e6d5","c3d5","f6d5","g5d8","f8b4"],"guide":5,"pre":"r1bqkb1r/pppn1ppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR w KQkq - 0 1","best":"e2e3","safe":["e2e3","d1c2","g1f3","a1c1","a2a3","g5h4","g5f4","d1b3"],"trap":"c3d5","i":"Parece que Cxd5 gana un peón porque el caballo de f6 está clavado a la dama… pero no lo está de verdad.","c":"Cxd5 y, si las blancas se comen la dama, Ab4+ gana la dama blanca: las negras se quedan con una pieza de más.","e":"El caballo de f6 no está clavado de verdad: no tomes en d5 y sigue desarrollando, con e3 o Cf3."},{"id":"englund","n":"Trampa del gambito Englund","ap":"Gambito Englund","lado":"b","om":"d2d4","sol":["e7e5","d4e5","b8c6","g1f3","d8e7","c1f4","e7b4","f4d2","b4b2","d2c3","f8b4","d1d2","b4c3","d2c3","b2c1"],"guide":5,"pre":"r1b1kbnr/pppp1ppp/2n5/4P3/8/5N2/PqPBPPPP/RN1QKB1R w KQkq - 0 1","best":"b1c3","safe":["b1c3"],"trap":"d2c3","i":"Las negras sacrifican un peón y llevan pronto la dama a b4 a por el peón de b2.","c":"Si las blancas defienden con Ac3, Ab4 clava, y tras los cambios Dc1 es mate.","e":"Cc3 cubre a la vez b1 y c1: así la dama negra no tiene mate."},{"id":"lasker","n":"Trampa de Lasker","ap":"Contragambito Albin","lado":"b","om":"d2d4","sol":["d7d5","c2c4","e7e5","d4e5","d5d4","e2e3","f8b4","c1d2","d4e3","d2b4","e3f2","e1e2","f2g1n"],"guide":5,"pre":"rnbqk1nr/ppp2ppp/8/4P3/1bP5/4p3/PP1B1PPP/RN1QKBNR w KQkq - 0 1","best":"f2e3","safe":["f2e3"],"trap":"d2b4","i":"En el contragambito Albin, el peón negro de d4 molesta mucho.","c":"Si las blancas toman el alfil de b4, exf2+ y el peón corona en caballo con jaque (¡no en dama!) y gana material.","e":"fxe3 devuelve el peón y evita el desastre: el peón negro no llega a coronar."},{"id":"noe","n":"El arca de Noé","ap":"Apertura española","lado":"b","om":"e2e4","sol":["e7e5","g1f3","b8c6","f1b5","a7a6","b5a4","d7d6","d2d4","b7b5","a4b3","c6d4","f3d4","e5d4","d1d4","c7c5","d4d5","c8e6","d5c6","e6d7","c6d5","c5c4"],"guide":7,"pre":"r1bqkbnr/2p2ppp/p2p4/1p6/3pP3/1B6/PPP2PPP/RNBQK2R w KQkq - 0 1","best":"a2a4","safe":["a2a4","c2c3","e1g1","b3d5","d1f3","c1f4"],"trap":"d1d4","i":"Las negras dejan un peón en d4 como cebo para la dama blanca.","c":"Si la dama se lo come, c5 y c4 encierran al alfil de b3: es el arca de Noé.","e":"No tomes en d4 con la dama: c3 o a4 mantienen a salvo el alfil de b3."}];
// ---------- trampas de apertura: ponlas (con la línea guiada hasta el error del rival) y no caigas en ellas ----------
let trpP=store.get('trp',{}),trpUI=false;
const trpSide=t=>t.lado==='w'?'blancas':'negras',trpVic=t=>t.lado==='w'?'negras':'blancas';
function trpEx(t,mode){
  if(mode==='pon')return{fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',om:t.om,sol:t.sol,guide:t.guide,th:[]};
  return{fen:t.pre,sol:[t.best],ok1:t.safe.filter(x=>x!==t.best),trap:t.trap,why:t.c,th:[]}}
function startTrp(id,mode){const t=TRP.find(x=>x.id===id);if(!t)return;trpUI=false;tab='reto';setHash('desafios');startEx({kind:'trp',list:[trpEx(t,mode)],trp:t,mode});window.scrollTo({top:0,behavior:'smooth'})}
function trpDone(){const t=act.trp,ok=!act.shown,clean=act.tries===0&&!act.hinted&&!act.shown,P=trpP[t.id]||{},k=act.mode==='pon'?'p':'n';
  if(ok){const v=clean?2:1;if(!P[k])rpgGain(30,'Trampa de apertura');if(!P[k]||v>P[k]){P[k]=v;trpP[t.id]=P;store.set('trp',trpP)}}hoyAdd('learn')}
// en «Ponla», la flecha guía las jugadas de la trampa hasta que el rival se equivoca; el castigo lo encuentras tú
function trpGuide(){if(!act||act.kind!=='trp'||act.mode!=='pon')return;const e=act.list[act.i];
  if(act.st==='ask'&&!act.alt&&act.k<e.guide){const m=uciMove(e.sol[act.k*2]);if(m&&!(hint&&hint.trp&&uci(hint.m)===uci(m)))hint={m,trp:1}}
  else if(hint&&hint.trp)hint=null}
function trpPanel(){
  const t=act.trp,e=act.list[act.i],pon=act.mode==='pon',back=`<button class="back" data-a="trpl">← Trampas de apertura</button>`;
  let x=`${back}<p class="lg">${t.ap} · ${pon?`juegas con ${trpSide(t)}`:`juegas con ${trpVic(t)}`}</p><h2>${t.n}</h2>`;
  if(act.st!=='ok')x+=`<p class="ln">${t.i}</p>`;
  if(act.st==='intro')x+='<p class="ask">Mira la jugada del rival…</p>';
  else if(act.st==='ask'){
    if(pon)x+=act.k<e.guide?`<p class="ask">Juega la jugada de la flecha: así se prepara la trampa.</p>`:`<p class="ask">¡Ha caído! Encuentra el castigo.</p>`;
    else x+=`<p class="ask">Juegan las ${trpVic(t)}. Cuidado: aquí hay una trampa. ¿Qué juegas?</p>`;
    if(act.msg)x+=`<p class="warn">${act.msg}</p>`;
    x+=`<div class="lact">${pon&&act.k<e.guide?'':btn('hint','Pista')}${btn('show','Ver solución')}</div>`}
  else if(act.st==='play')x+='<p class="ask">Así se jugaba…</p>';
  else if(act.st==='ok'){const ok=act.tries===0&&!act.shown&&!act.hinted;
    x+=`<p class="okm">${act.shown?'Esta era la solución.':pon?(ok?'¡Trampa cazada a la primera!':'¡Trampa cazada!'):(ok?'¡No has caído!':'¡Esquivada!')}</p>${act.altOk?`<p class="sub">También valía ${act.altOk}.</p>`:''}<p class="ln">${pon?t.c:t.e}</p>${hoyLine()}
      <div class="lact">${pon?btn('trpgo:'+t.id+':evi','Ahora, no caigas',1):btn('trpgo:'+t.id+':pon','Ahora, ponla tú',1)}${btn('trpl','Ver todas')}</div>`}
  return x}
function trpList(){
  const n=TRP.filter(t=>(trpP[t.id]||{}).p&&(trpP[t.id]||{}).n).length;
  return `<button class="back" data-a="trpx">← Desafíos</button><h2>Trampas de apertura</h2><p class="sub">Ocho trampas clásicas, comprobadas con Stockfish. En «Ponla» juegas la línea con ayuda hasta que el rival se equivoca, y el castigo lo encuentras tú. En «No caigas» estás en el otro lado. ${n} de ${TRP.length} dominadas.</p>
    <div class="trpl">${TRP.map(t=>{const P=trpP[t.id]||{};return `<div class="trpr${P.p&&P.n?' hecho':''}"><div class="trpt"><b>${t.n}</b><small>${t.ap} · la ponen las ${trpSide(t)}</small></div><div class="trpb"><button class="btn${P.p?' ok':''}" data-a="trpgo:${t.id}:pon">${P.p?'✓ ':''}Ponla</button><button class="btn${P.n?' ok':''}" data-a="trpgo:${t.id}:evi">${P.n?'✓ ':''}No caigas</button></div></div>`}).join('')}</div>`}

// ---------- meta de Elo: objetivo con fecha, ritmo necesario, previsión y misiones que se ajustan ----------
let meta=store.get('meta',null),metaUI=false;
const metaSave=()=>store.set('meta',meta);
function metaRate(){ // puntos de Elo por semana en las últimas 4 semanas (regresión lineal); null si no hay datos
  const t=dnum(today()),P=(coach.eh||[]).filter(h=>h.d&&t-dnum(h.d)<=28).map(h=>[dnum(h.d),h.e]);if(P.length<4)return null;
  const span=P[P.length-1][0]-P[0][0];if(span<7)return null;const n=P.length,mx=P.reduce((a,p)=>a+p[0],0)/n,my=P.reduce((a,p)=>a+p[1],0)/n;
  const sxx=P.reduce((a,p)=>a+(p[0]-mx)**2,0);return sxx?7*P.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0)/sxx:null}
function metaSt(){
  if(!meta||coach.elo==null)return null;const t=dnum(today()),left=Math.max(0,dnum(meta.f)-t),need=meta.e-coach.elo,r=metaRate(),wk=left/7;
  const proj=r==null?null:Math.round(coach.elo+r*wk),onTrack=need<=0||(proj!=null&&proj>=meta.e);
  return{left,need,r,proj,onTrack,done:need<=0,late:left<=0&&need>0,pct:Math.max(0,Math.min(100,100*(coach.elo-meta.e0)/Math.max(1,meta.e-meta.e0))),perWk:wk>0?need/wk:need}}
function metaCheck(){if(!meta||meta.ok||coach.elo==null||coach.elo<meta.e)return;meta.ok=today();metaSave();const x=rpgGain(200,'Meta de Elo cumplida');toast(`¡Meta cumplida: ${meta.e} de Elo!${x&&rpgOn?` +${x} XP`:''}`)}
function metaBox(){
  if(coach.elo==null)return'';const S=metaSt();
  if(metaUI||!meta){
    if(!metaUI)return `<div class="metab"><p class="lab">Tu meta</p><p class="sub">Ponte un objetivo de Elo con fecha: te digo el ritmo que necesitas, si vas en camino y ajusto tus misiones.</p><button class="btn" data-a="metaed" style="margin-top:6px">Ponerme una meta</button></div>`;
    const def=meta&&!meta.ok?meta.e:Math.round((coach.elo+150)/50)*50,dl=meta&&!meta.ok?Math.max(7,dnum(meta.f)-dnum(today())):90;
    return `<div class="metab"><p class="lab">Tu meta</p><div class="metaf"><label for="metaE">Elo que quieres alcanzar</label><input id="metaE" type="number" inputmode="numeric" min="${coach.elo+25}" max="2800" step="25" value="${def}">
      <label for="metaP">Plazo</label><select id="metaP">${[[30,'1 mes'],[90,'3 meses'],[180,'6 meses'],[365,'1 año']].map(([d,l])=>`<option value="${d}"${Math.abs(d-dl)<15?' selected':''}>${l}</option>`).join('')}</select></div>
      <div class="lact"><button class="btn pri" data-a="metago">Guardar meta</button><button class="btn" data-a="metax">Cancelar</button></div></div>`}
  const fe=fmtD(meta.f).replace(/ de \d{4}$/,'');
  let x=`<div class="metab${S.done?' ok':S.onTrack?'':' late'}"><div class="metah"><p class="lab">Tu meta: ${meta.e} de Elo</p><span>${S.done?'¡Cumplida!':S.late?'Plazo terminado':`quedan ${pl2(S.left,'día','días')}`}</span></div>
    <div class="xpb sm" role="progressbar" aria-label="Progreso hacia tu meta" aria-valuemin="${meta.e0}" aria-valuemax="${meta.e}" aria-valuenow="${coach.elo}"><i style="width:${S.pct.toFixed(1)}%"></i></div>
    <p class="metal"><span>Empezaste en ${meta.e0}</span><span>Ahora: <b>${coach.elo}</b></span><span>Meta: ${meta.e} (${fe})</span></p>`;
  if(S.done)x+=`<p class="mzmsg good">¡Lo has conseguido${meta.ok?` el ${fmtD(meta.ok).replace(/ de \d{4}$/,'')}`:''}! ¿A por la siguiente?</p><div class="lact"><button class="btn pri" data-a="metaed">Nueva meta</button></div>`;
  else if(S.late)x+=`<p class="sub">Llegaste a ${coach.elo}. Ponte otra fecha o una meta nueva.</p><div class="lact"><button class="btn pri" data-a="metaed">Cambiar la meta</button><button class="btn" data-a="metadel">Quitarla</button></div>`;
  else{x+=`<p class="sub">Te faltan <b>${S.need}</b> puntos: unos <b>${Math.max(1,Math.round(S.perWk))}</b> por semana.</p>`;
    x+=S.r==null?`<p class="sub">Aún no sé a qué ritmo subes: juega partidas normales unos días y te diré si vas en camino.</p>`
      :S.onTrack?`<p class="mzmsg good">Vas en camino: a tu ritmo (${S.r>=0?'+':''}${Math.round(S.r)} por semana) llegarías a unos ${S.proj} el ${fe}.</p>`
      :`<p class="mzmsg bad">A tu ritmo (${S.r>=0?'+':''}${Math.round(S.r)} por semana) te quedarías en unos ${S.proj}. Tus misiones de hoy añaden una partida y se centran en tu punto más débil.</p>`;
    x+=`<div class="lact"><button class="btn" data-a="metaed">Cambiar</button><button class="btn" data-a="metadel">Quitar</button></div>`}
  return x+'</div>'}
const metaBehind=()=>{const S=metaSt();return!!S&&!S.done&&!S.late&&S.r!=null&&!S.onTrack};

function resumH(){
  const g=autoAna;if(!g||!over||act||games[0]!==g)return'';
  if(!g.an||!g.an.done){const n=g.an?g.an.ev.length:0,N=g.moves.length+1;
    return `<div class="resum"><p class="lab">Cómo has jugado</p><div class="xpb sm" role="progressbar" aria-label="Analizando tu partida" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${n}"><i style="width:${(100*n/N).toFixed(0)}%"></i></div><p class="sub">Analizando tu partida…</p></div>`}
  const cls=g.an.cls,ev=g.an.ev,me=cls.map((c,i)=>[c,i]).filter(([c])=>c.side===g.pc),cnt=k=>me.filter(([c])=>c.c===k).length;
  const G=cnt('grave'),E=cnt('error'),I=cnt('impre'),Bm=cnt('mejor'),acc=Math.round(g.an.acc[0]||0),accM=Math.round(g.an.acc[1]||0);
  const v=acc>=90?'¡Partidón!':acc>=80?'Muy bien jugada.':acc>=70?'Bien jugada, con algún despiste.':acc>=55?'Partida irregular.':'Partida difícil: mira tus errores con calma.';
  let x=`<div class="resum"><p class="lab">Cómo has jugado</p><div class="resg"><div><b>${acc} %</b><small>precisión</small></div>${G?'<button class="resb" data-act="reserr" data-k="grave"><span class="vh">Ver en el tablero: </span>':'<div>'}<b>${G}</b><small>${G===1?'error grave':'errores graves'}</small>${G?'</button>':'</div>'}${E+I?'<button class="resb" data-act="reserr" data-k="menor"><span class="vh">Ver en el tablero: </span>':'<div>'}<b>${E+I}</b><small>${E+I===1?'fallo menor':'fallos menores'}</small>${E+I?'</button>':'</div>'}<div><b>${Bm}</b><small>${Bm===1?'jugada perfecta':'jugadas perfectas'}</small></div></div><p class="sub">${v} ${g.riv==='c:me'?`Tu clon: ${accM} %. ${acc>=accM+3?'Has jugado mejor que tu versión de siempre.':accM>=acc+3?'Hoy tu clon ha estado más fino que tú.':'Igualados, como era de esperar.'}`:`La máquina: ${accM} %.`}</p>`;
  const W=me.find(([c])=>c.c==='grave')||me.find(([c])=>c.c==='error');
  if(W){const i=W[1];let P;try{P=gamePos(g)}catch(e){P=null}
    if(P&&P[i]&&ev[i]&&ev[i].b){const f=P[i].fen.split(' '),n=+f[5]||1,bs=withSaved(()=>{setPos(P[i].fen);const m=uciMove(ev[i].b);return m?san(m,legal()):ev[i].b});
      x+=`<p class="sub">Momento clave: jugada ${n}${g.pc==='b'?'…':''}, <b>${g.sans[i]}</b>; era mejor <b>${bs}</b>. <button class="linkb" data-act="reserr" data-k="p" data-p="${i+1}">Verlo en el tablero</button></p>`}}
  const T={};for(const[c]of me)if(c.th&&WTH[c.th])T[c.th]=(T[c.th]||0)+1;const th=Object.keys(T).sort((a,b)=>T[b]-T[a])[0];
  if(th)x+=`<p class="sub">A practicar: ${WTH[th].reto?`<button class="linkb" data-act="resreto" data-v="${WTH[th].reto}">${WTH[th].t.toLowerCase()}</button>`:`<b>${WTH[th].t.toLowerCase()}</b>`} (${WTH[th].d}).</p>`;
  else if(!G&&!E)x+=`<p class="sub">Sin errores de verdad: ¡así se juega!</p>`;
  return x+'</div>'}

// ---------- acerca de: privacidad, créditos y licencias ----------
let aboutUI={open:false,ret:null};
const APP_VER='@@VERSION@@';
function aboutCard(){return `<div class="grab" aria-hidden="true"></div><div class="rpgh"><div class="rpgw"><h2 id="aboutT" class="casat">Acerca de Cheesmaster</h2></div><button class="xbtn" data-a="aboutclose" aria-label="Cerrar">✕</button></div>
  <p>Ajedrez para aprender jugando, en español. Gratis, sin anuncios y sin cuentas.</p>
  <p class="sub">Versión ${APP_VER} · <a href="https://github.com/isaugar/CheesMaster/blob/main/CHANGELOG.md" target="_blank" rel="noopener">novedades</a></p>
  <h3 class="lab">Privacidad</h3><ul>
  <li>No hay cuentas ni servidor propio: tu progreso se guarda solo en este navegador. Por eso conviene hacer copias de seguridad (en el Entrenador).</li>
  <li>No usa cookies ni herramientas de analítica, y no envía tus datos a nadie.</li>
  <li>Solo se conecta a otros sitios cuando hace falta: a Lichess o Chess.com si importas tus partidas, y a una copia pública de Stockfish si tu navegador no puede usar la que trae la app.</li></ul>
  <h3 class="lab">Créditos y licencias</h3><ul>
  <li><b>Stockfish</b>, el motor de ajedrez, con licencia GPL v3: <a href="https://github.com/official-stockfish/Stockfish" target="_blank" rel="noopener">código de Stockfish</a> y versión para navegador de <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">stockfish.js</a>.</li>
  <li>Letras <b>Inter</b> y <b>Archivo</b>, con licencia SIL Open Font License 1.1.</li>
  <li>Los desafíos salen de partidas de práctica analizadas con Stockfish. Los estudios clásicos y las partidas históricas son de dominio público.</li>
  <li>Cheesmaster © 2026 Iván Saugar Peinado (isaugar). Todos los derechos reservados: la app se puede usar gratis, pero su código no se puede copiar ni reutilizar sin permiso (<a href="https://github.com/isaugar/CheesMaster/blob/main/LICENSE" target="_blank" rel="noopener">licencia</a>).</li></ul>`}
function aboutSheet(){const d=$('aboutDlg');if(!d)return;d.hidden=!aboutUI.open;if(!aboutUI.open){aboutSheet.last=null;return}document.body.classList.add('noscroll');
  const h=aboutCard();if(h!==aboutSheet.last){$('aboutIn').innerHTML=h;aboutSheet.last=h}}
function aboutShow(v){if(v===aboutUI.open)return;aboutUI.open=v;if(v){hoyOpen=false;rpgUI.open=false;casaUI.open=false;aboutUI.ret=document.activeElement}render();
  if(v){const x=document.querySelector('#aboutIn .xbtn');if(x)x.focus()}else if(aboutUI.ret&&aboutUI.ret.isConnected)aboutUI.ret.focus()}
// que el navegador no borre el progreso cuando le falte espacio: se pide una vez, cuando ya hay algo que perder
let persistOK=null;
function persistAsk(){if(persistOK!==null||!navigator.storage||!navigator.storage.persisted)return;persistOK=false;
  navigator.storage.persisted().then(p=>{persistOK=p;if(p||store.get('persistAsk',false))return;
    if(games.length>=1||(pst.n||0)>=5||(rpg&&rpg.xp>=150)){store.set('persistAsk',true);navigator.storage.persist().then(q=>{persistOK=q}).catch(()=>{})}}).catch(()=>{})}
const iosWeb=()=>/iP(hone|ad|od)/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;

// ---------- pintado ----------
const xy=sq=>{let r=sq>>3,c=sq&7;if(boardBottom()==='b'){r=7-r;c=7-c}return[c+.5,r+.5]};
const glyph=p=>`<svg class="pc ${p<'a'?'w':'b'}" viewBox="3.5 2 38 38" aria-hidden="true"><use href="#pc-${p.toLowerCase()}"/></svg>`;
function canMove(){if(act&&(act.type==='cmb'||act.type==='hist'||act.type==='val'||act.type==='estr'))return false;
  if(act&&act.type==='exp')return!busy&&!over&&!promo;
  if(act&&act.type==='sim')return act.st==='run'&&act.boards[act.cur].st==='you'&&!over&&!promo&&T===pc;
  if(act&&act.type==='ana')return!busy&&!over&&!promo&&!act.draw;// en el análisis se mueven los dos bandos
  if(busy||over||promo)return false;if(T!==pc&&!(antWait&&!act))return false;if(!act)return true;if(act.type==='amz')return act.st==='mark'||act.st==='def';if(act.type==='vb')return act.st==='run'&&!act.shown&&act.mode!=='peligro';if(act.type==='rep')return act.st==='ask';if(act.type==='ej')return act.st==='ask';if(act.type==='prac')return act.st==='ask';if(act.type==='fin')return act.st==='ask';if(act.type==='gm')return act.st==='ask';if(act.type==='ana')return true;if(act.type==='vis')return false;if(act.type==='line')return act.step<LES[act.li].mv.length;return false}
// Piezas comidas: lo que falta de cada bando respecto a un juego completo (las coronaciones cuentan como peones que siguen vivos)
const CAPV={q:9,r:5,b:3,n:3,p:1},CAPN={q:['dama','damas'],r:['torre','torres'],b:['alfil','alfiles'],n:['caballo','caballos'],p:['peón','peones']};
function capInfo(){
  const n={w:{q:0,r:0,b:0,n:0,p:0},b:{q:0,r:0,b:0,n:0,p:0}},g=act?(act.type==='review'?act.g:null):tab==='play'?game:null,od=g&&g.odds||'',oc=g&&g.pc==='w'?'b':'w';
  for(const p of B)if(p&&!/k/i.test(p))n[p<'a'?'w':'b'][p.toLowerCase()]++;
  const lost={};for(const c of['w','b']){const k=n[c],STD={q:1,r:2,b:2,n:2,p:8};if(c===oc)for(const t of od)STD[t]--;let pr=0;const L={};for(const t of'qrbn'){pr+=Math.max(0,k[t]-STD[t]);L[t]=Math.max(0,STD[t]-k[t])}L.p=Math.max(0,STD.p-k.p-pr);lost[c]=L}
  const mat=c=>Object.keys(CAPV).reduce((a,t)=>a+n[c][t]*CAPV[t],0);
  return{lost,diff:mat('w')-mat('b')}}
function capOn(){return(tab==='play'&&!act)||!!(act&&(['review','ana','gm'].includes(act.type)||act.type==='sim'&&act.st!=='intro'))}
function capRow(side,ci){
  const o=side==='w'?'b':'w',L=ci.lost[o],adv=(side==='w'?1:-1)*ci.diff;let g='',d=[];
  for(const t of'pnbrq')if(L[t]){g+=`<span class="cg">${glyph(side==='w'?t:t.toUpperCase()).repeat(L[t])}</span>`;d.push(L[t]+' '+CAPN[t][L[t]>1?1:0])}
  const lab=(d.length?`Las ${colN(side)} han comido ${d.length>1?d.slice(0,-1).join(', ')+' y '+d[d.length-1]:d[0]}`:`Las ${colN(side)} aún no han comido nada`)+(adv>0?`; van ganando por ${adv}`:'');
  return`<span class="tray"${g?'':' hidden'} role="img" aria-label="${lab}" title="${lab}">${g}</span>${adv>0?`<b aria-hidden="true">+${adv}</b>`:''}`}
function renderCaps(){
  const on=capOn(),ci=on?capInfo():null;for(const id of['capOp','capMe']){const el=$(id);if(!el)continue;el.hidden=!on;if(!on)continue;
    const bb=boardBottom(),side=id==='capMe'?bb:(bb==='w'?'b':'w'),RR=id==='capOp'?(tab==='play'&&!act?rivOf():act&&act.type==='sim'&&act.boards?RIVM[act.boards[act.cur].rid]:null):null,h=(RR?`<span class="rvn">${rivAv(RR,'rav-s')}<b>${RR.n}</b><small>${RR.elo}</small></span>`:'')+capRow(side,ci);
    if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}}
function renderBoard(){
  const my=canMove(),L=my?legal():[],flip=boardBottom()==='b',last=moves[moves.length-1],fog=fogOn()?fogVis():null;
  const chk=inCheck(T)?kingSq(T):-1,tg=sel>=0?L.filter(m=>m.f===sel):[];
  const SYM={brillante:'!!',mejor:'!','':'✓',impre:'?!',error:'?',grave:'??'};
  let bq=null;if(!act&&tab==='play'&&liveOn()){for(let i=moves.length-1;i>=0;i--){const m=moves[i];if(cOf(m.p)===pc){if(m.mark!=null&&SYM[m.mark]!=null&&B[m.t]&&cOf(B[m.t])===pc)bq={sq:m.t,c:m.mark};break}}}
  let h='',cg='';const bTab=bFoc>=0?bFoc:sel>=0?sel:flip?11:52,bHad=!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#board [data-sq]'));
  for(let di=0;di<64;di++){
    const sq=flip?63-di:di,r=sq>>3,c=sq&7,fh=fog&&!fog.has(sq),p=fh&&B[sq]&&cOf(B[sq])!==pc?'':B[sq],t=tg.find(m=>m.t===sq);
    const cl='sq'+((r+c)&1?' d':'')+(fh?' fog':'')+(VR===2&&tab==='play'&&!act&&HILL.includes(sq)?' hill':'')+(last&&(last.f===sq||last.t===sq)&&!fh?' last':'')+(hint&&(hint.m.f===sq||(!hint.only&&hint.m.t===sq))?' hl':'')+(sq===sel?' sel':'')+(boom&&boom.sq.includes(sq)&&Date.now()-boom.t<700?' boom':'')+(sq===chk?' chk':'')+(t?' tg'+(p||t.fl===1?' cap':''):'')+(act&&act.type==='vb'?vbClass(sq):'')+(act&&act.type==='coord'?(act.flash&&act.flash.sq===sq&&Date.now()<act.flash.until?(act.flash.ok?' cok':' cbad'):'')+(act.st==='run'&&act.mode==='name'&&sq===act.target?' ctg':''):'');
    let co='';if(act&&act.type==='coord'){}else if((di>>3)===7)co+=`<span class="co f" aria-hidden="true">${'abcdefgh'[c]}</span>`;if((di&7)===0&&!(act&&act.type==='coord'))co+=`<span class="co r" aria-hidden="true">${8-r}</span>`;cg+=`<i class="${(r+c)&1?'d':''}${fh?' fog':''}">${co}</i>`;
    h+=`<button class="${cl}" data-sq="${sq}" tabindex="${sq===bTab?0:-1}" aria-label="${sqn(sq)}${p?' '+NAME[p.toLowerCase()]+(/[qr]/i.test(p)?(p<'a'?' blanca':' negra'):(p<'a'?' blanco':' negro')):''}">${p?glyph(p):''}${bq&&bq.sq===sq?`<span class="mk sym-${bq.c}" aria-label="${bq.c||'buena'}">${SYM[bq.c]}</span>`:''}</button>`}
  h+=`<div class="cog" aria-hidden="true">${cg}</div>`;
  const AR=act&&act.type==='cmb'?cmbArrows():act&&act.type==='val'?valArrows():act&&act.type==='estr'?estrArrows():act&&act.type==='vb'?vbArrows():act&&act.type==='amz'?amzArrows():hint&&!hint.only?[{m:hint.m,c:'#2f6fed'}]:act&&act.type==='review'?act.arrows:act&&act.type==='fin'&&act.st==='warn'&&act.pend?[{m:act.pend,c:'#d0453a'}]:act&&act.type==='gm'&&act.fb&&act.fb.gm?[{m:act.fb.gm,c:'#8a8f98'}]:act&&act.type==='ana'?(anaEng&&act.lines&&act.lines[0]&&!over?[uciMove(act.lines[0].u)].filter(Boolean).map(m=>({m,c:'#2f6fed'})):[]).concat(((anaNode(act.path)||{}).sh||[]).filter(x=>x.f!==x.t).map(x=>({m:{f:x.f,t:x.t},c:x.c}))):act&&act.type==='vis'&&act.shown?[uciMove(act.ans)].filter(Boolean).map(m=>({m,c:act.pick===act.ans?'#2f9e44':'#2f6fed'})):[];
  const CI=act&&act.type==='ana'?((anaNode(act.path)||{}).sh||[]).filter(x=>x.f===x.t):[];
  if(AR.length||CI.length){h+='<svg class="arrow" viewBox="0 0 8 8" aria-hidden="true">';for(const c of CI){const[cx,cy]=xy(c.f);h+=`<circle cx="${cx}" cy="${cy}" r=".43" fill="none" stroke="${c.c}" stroke-opacity=".9" stroke-width=".08"/>`}for(const a of AR){const[x1,y1]=xy(a.m.f),[x2,y2]=xy(a.m.t),dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;
    const ex=x2-ux*.18,ey=y2-uy*.18,bx=ex-ux*.42,by=ey-uy*.42,px=-uy*.27,py=ux*.27;
    h+=`<line x1="${x1+ux*.15}" y1="${y1+uy*.15}" x2="${bx}" y2="${by}" stroke="${a.c}" stroke-opacity=".88" stroke-width=".2" stroke-linecap="round"/><polygon points="${ex},${ey} ${bx+px},${by+py} ${bx-px},${by-py}" fill="${a.c}" fill-opacity=".88"/>`}h+='</svg>'}
  if(act&&act.type==='coord'&&act.st==='run'&&act.mode==='find')h+=`<div class="coordov" aria-live="polite">${sqn(act.target)}</div>`;
  if(promo){const w=T==='w';h+=`<div class="ov"><div class="pbox"><p>¿En qué quieres coronar?</p><div class="prow">${['q','r','b','n'].map(x=>`<button data-pr="${x}" aria-label="${NAME[x]}">${glyph(w?x.toUpperCase():x)}</button>`).join('')}</div><button class="btn" data-act="nopromo">Cancelar</button></div></div>`}
  if(over&&!act){const R=game&&game.eloRes;var eloL=!R?'':R.why?`<span class="elod">No cuenta para tu Elo: ${R.why}.</span>`:R.old==null||R.prov?`<span class="elod">Elo provisional: <b>${R.now}</b>${R.prov?` · ${R.prov===1?'falta 1 partida':'faltan '+R.prov+' partidas'} para fijarlo`:''}</span>`:`<span class="elod">Tu Elo: ${R.old} → <b>${R.now}</b> <b class="${R.delta>=0?'up':'down'}">${R.delta>=0?'+':''}${R.delta}</b></span>`}
  {const R=rivOf();if(R&&rivMsg&&!over&&tab==='play'&&!act&&!antWait)h+=`<div class="rmsg" role="status">${rivAv(R,'rav-s')}<span><b>${R.n}:</b> ${rivMsg.t}</span></div>`}
  const RE=over&&!act&&rivOf()&&game.rivEnd?rivOf():null,REN=RE&&game.rivEnd.next?rivGet(game.rivEnd.next):null;
  const HE=over&&!act&&game&&game.histEnd,histEndH=HE?`<p class="rnew">${HE.res==='w'?'¡Has reescrito la historia! Ganas donde él perdió.':HE.res==='d'?'¡Has salvado la partida! En la historia, perdió.':'La historia se repite: también pierdes.'} En la partida real se jugó <b>${HE.real}</b>.</p>`:'',TE=over&&!act&&game&&game.tourEnd,tourEndH=TE?`<p class="rnew">Torneo, ronda ${TE.round}: ${TE.res==='w'?'ganas':TE.res==='l'?'pierdes':'tablas'} · ${TE.done?'terminas':'vas'} ${TE.pos}.º (${ptsL(TE.pts)})</p>`:'';
  const JE=over&&!act&&game&&game.jefeEnd,JEJ=JE&&REG[JE.n-1],xpB=over&&!act&&game&&game.xp&&rpgOn?`<b class="xpd">+${game.xp} XP</b>`:'',xpL=!xpB?eloL:eloL&&eloL.endsWith('</span>')?eloL.slice(0,-7)+` · ${xpB}</span>`:eloL+`<span class="elod">${xpB}</span>`;
  const jefeEndH=JE&&JEJ?`<p class="rnew">${JE.won?(JE.first?`¡Has conquistado ${JEJ.a} ${JEJ.nm}!`:'¡Vuelves a vencer al jefe de la región!'):JE.res==='w'?'Has ganado, pero con ayudas: para conquistar la región, gana sin deshacer ni pedir pistas.':`${RIVM[JEJ.jefe].n} sigue invict${RIV_F[JEJ.jefe]?'a':'o'}. Repasa la región y vuelve a intentarlo.`}</p>`:'';
  const rivEndH=RE?`<div class="rend">${rivAv(RE,'')}<p><b>${RE.n}:</b> «${game.rivEnd.t}»</p></div>${TE||JE?'':REN?(REN.odds?`<p class="rnew">Siguiente reto: <b>${REN.tag.toLowerCase()}</b>.</p>`:`<p class="rnew">¡Has desbloqueado a <b>${REN.n}</b>!</p>`):game.rivEnd.last?'<p class="rnew">¡Has ganado la liga de rivales!</p>':game.rivEnd.lastT?`<p class="rnew">${game.rivEnd.lastT}</p>`:''}`:'';
  const ES=over&&!act?endShow():'';
  if(ES==='full')h+=`<div class="endb${RE?' riv':''}"><button class="endtog" data-act="endmin">Ver el tablero</button><strong>${rivOver(over)}</strong>${xpL}${resumH()}${rivEndH}${jefeEndH}${over&&!act&&game&&game.casaEnd&&casa?`<p class="rnew">Apuntado en el torneo: ${casa.P[game.casa.w]} ${game.casaEnd.res.replace('½','½–½')} ${casa.P[game.casa.b]}.</p>`:''}${over&&!act&&game&&game.sopEnd?`<p class="rnew">${game.sopEnd.won?(game.sopEnd.first?'¡Partida recuperada! Esta vez sí la has ganado.':'¡La vuelves a ganar!'):game.sopEnd.res==='w'?'Has ganado, pero con ayudas: para recuperarla, gana sin deshacer ni pistas.':'Se te ha vuelto a escapar. Prueba otra vez.'}</p>`:''}${tourEndH}${histEndH}<div class="lact">${over&&!act&&game&&game.casa&&casa?'<button class="btn pri" data-act="casa">Volver al torneo</button>':''}${over&&!act&&game&&game.sopEnd&&!game.sopEnd.won?`<button class="btn pri" data-act="sop" data-v="${game.sop}">Otra vez</button>`:''}${game&&game.saved&&games[0]&&games[0].id===game.id?'<button class="btn" data-act="analyze">'+(autoAna&&autoAna===games[0]&&autoAna.an&&autoAna.an.done?(errPlies(autoAna).length?'Ver mis fallos':'Ver el análisis'):'Analizar')+'</button>':''}<button class="btn" data-act="pgn">PGN</button>${JE?(JE.won?'<button class="btn pri" data-act="rpgmap">Ver el mapa</button>':`<button class="btn" data-act="rpgmap">Ver el mapa</button><button class="btn pri" data-act="jefe" data-v="${JE.n}">Revancha</button>`):TE?(TE.done?'<button class="btn pri" data-act="tourv">Clasificación final</button>':`<button class="btn" data-act="tourv">Clasificación</button><button class="btn pri" data-act="tourgo">Ronda ${tour?tour.round:''}</button>`):game&&game.from?'<button class="btn pri" data-act="replaypos">Repetir posición</button>':REN?`<button class="btn" data-act="rivre">Revancha</button><button class="btn pri" data-act="new">${REN.odds?REN.tag:'Contra '+REN.n}</button>`:RE?'<button class="btn pri" data-act="rivre">Revancha</button>':'<button class="btn pri" data-act="new">Jugar otra</button>'}</div></div>`;
  $('board').innerHTML=h;if(bHad){const f=$('board').querySelector(`[data-sq="${bTab}"]`);if(f)f.focus({preventScroll:true})}}
const btn=(a,t,pri)=>`<button class="btn${pri?' pri':''}" data-a="${a}">${t}</button>`;
function dots(){return `<div class="dots">${act.list.map((_,j)=>`<span class="${act.res[j]===true?'y':act.res[j]===false?'n':act.res[j]?'y':''}${j===act.i?' cur':''}"></span>`).join('')}</div>`}
function renderPanel(){
  const P=$('panel');if(!act){P.hidden=true;return}P.hidden=false;let x='';
  if(act.type==='review'){P.innerHTML=reviewPanel();return}
  const back=act.kind==='reto'?'':act.kind==='repaso'?`<button class="back" data-a="coach">← Volver al entrenador</button>`:`<button class="back" data-a="ruta">← Volver a la ruta</button>`;
  if(act.type==='line'){
    const L=LES[act.li],N=L.mv.length,done=act.step>=N,ex=!done&&T===pc&&!busy?lineExpected():null;
    x=`${act.back?back:''}<p class="lg">${L.g} · ${Math.min(act.step,N)} de ${N} jugadas</p><h2>${L.t}</h2><div class="prog"><i style="width:${(act.step/N*100).toFixed(0)}%"></i></div><p class="ln">${act.note}</p>`;
    if(act.wrong)x+='<p class="warn">Esa no es la jugada de la lección. Prueba otra vez o pulsa «Ver flecha».</p>';
    if(done){x+=`<p class="ln done">${L.end}</p><div class="lact">`;
      if(act.back){const tp=topicOf(act.back[0],act.back[1]),nx=tp.les?tp.les.find(t=>!doneLines[t]):null;if(tp.tipo==='ej')x+=btn('totopic','Volver a los ejercicios',1);else if(nx)x+=btn('nextline','Siguiente: '+nx,1);else x+=btn('ruta','Volver a la ruta',1)}
      x+=btn('again','Repetir')+(over?'':btn('free','Seguir contra la máquina'))+'</div>'}
    else if(ex)x+=`<p class="ask">Ahora juega: <b>${san(ex,legal())}</b></p><div class="lact">${btn('arrow','Ver flecha',1)}${btn('again','Reiniciar')}</div>`;
    else x+='<p class="ask">El rival está pensando su jugada…</p>';
    if(act.back){const tp=topicOf(act.back[0],act.back[1]);const others=(tp.les||tp.lecciones||[]);if(others.length>1)x+=`<div class="llist sm">${others.map(t=>`<button class="lbtn${LES[act.li].t===t?' on':''}" data-line="${lineIdx(t)}"><span>${t}</span><small>${doneLines[t]?'Hecha':(LES[lineIdx(t)].side==='w'?'Con blancas':'Con negras')}</small></button>`).join('')}</div>`}}
  else if(act.type==='rep')x=repPanel();
  else if(act.type==='ej'&&act.kind==='rush')x=rushPanel();
  else if(act.type==='ej'&&act.kind==='maz')x=mazPanel();
  else if(act.type==='ej'&&act.kind==='est')x=estPanel();
  else if(act.type==='ej'&&act.kind==='trp')x=trpPanel();
  else if(act.type==='ej'){
    const e=act.list[act.i],N=mateOf(e),side=pc==='w'?'Juegan las blancas':'Juegan las negras';
    const q=e.q||(N?`${side}: mate en ${N}.`:`${side}. Encuentra la mejor jugada.`);
    if(act.kind==='repaso')x=`${back}<p class="lg">Repaso de tus errores · ${act.i+1} de ${act.list.length}</p><h2>¿Qué había que jugar?</h2>${dots()}`;
    if(act.kind==='tema'){const tp=act.tp;
      x=`${back}<p class="lg">Región ${act.level} · ejercicio ${act.i+1} de ${act.list.length}</p><h2>${tp.t}</h2>${act.i===0&&act.st!=='ok'?`<p class="ln">${tp.intro}</p>`:''}${dots()}`}
    else if(act.kind==='examen')x=`${back}<p class="lg">Examen de la región ${act.level} · problema ${act.i+1} de ${act.list.length}</p><h2>Demuestra lo que sabes</h2><p class="ln">Necesitas ${act.min} aciertos a la primera. Sin pistas.</p>${dots()}`;
    else if(act.kind!=='repaso')x=`<p class="lg">${act.daily?'Desafío del día':'Desafío'}${act.st==='ok'||act.shown||act.rated?` · dificultad ${e.r}`:''}</p>`;
    if(act.st==='intro')x+=`<p class="ask">Mira la última jugada del rival…</p>`;
    else if(act.st==='ask'){x+=`<p class="ask">${q}</p>`;if(act.msg)x+=`<p class="warn">${act.msg}${act.kind==='reto'&&act.delta!=null?` (${act.delta} puntos)`:''}</p>`;
      x+='<div class="lact">';
      if(act.kind!=='examen')x+=btn('hint',act.kind==='reto'?'Pista':'Ver flecha')+btn('show','Ver solución');
      x+='</div>'}
    else if(act.st==='play')x+='<p class="ask">Así se resolvía…</p>';
    else if(act.st==='bad'){x+=`<p class="warn">${act.msg} La buena era la de la flecha.</p><div class="lact">${act.i<act.list.length-1?btn('next','Siguiente problema',1):btn('finish','Ver resultado',1)}</div>`}
    else if(act.st==='ok'){
      const ok=act.tries===0&&!act.shown;
      if(act.kind==='reto'){x+=`<p class="okm">${ok?(act.hinted?'¡Resuelto con pista!':'¡Correcto!'):act.shown?'Esta era la solución.':'¡Resuelto! Aunque no a la primera.'}${act.delta!=null?` <b class="${act.delta>=0?'up':'down'}">${act.delta>=0?'+':''}${act.delta}</b>`:''}</p>${act.altOk?`<p class="sub">Tu jugada también ${mateOf(e)?'lleva al mate':'gana'}. La del problema era <b>${act.altOk}</b>.</p>`:''}${!ok&&!act.shown&&act.delta<0?'<p class="sub">Tu Elo de problemas solo cuenta el primer intento, como en Lichess o Chess.com: mide lo que ves a la primera, que es lo que importa en una partida.</p>':''}<p class="sub">Temas: ${e.th.map(t=>THN[t]||t).join(', ')}</p>${hoyLine()}<div class="lact">${btn('nextreto','Siguiente desafío',1)}${legal().length?btn('fromhere','Seguir jugando desde aquí'):''}${btn('ejana','Analizar')}</div>`}
      else if(act.kind==='repaso'){x+=`<p class="okm">${ok?'¡Eso es!':'¡Resuelto!'}</p><p class="ln">${e.exp} ${e.srMsg||''}</p>${hoyLine()}<div class="lact">${act.i<act.list.length-1?btn('next','Siguiente',1):btn('coach','Volver al entrenador',1)}${legal().length?btn('fromhere','Seguir jugando desde aquí'):''}</div>`}
      else if(act.kind==='tema'){x+=`<p class="okm">${ok?'¡Correcto!':'¡Resuelto!'}</p>${e.exp?`<p class="ln">${e.exp}</p>`:''}${hoyLine()}<div class="lact">`;
        const pend=act.list.findIndex((_,j)=>!act.res[j]);
        if(act.i<act.list.length-1)x+=btn('next','Siguiente ejercicio',1);else if(pend>=0)x+=btn('goto'+pend,'Ejercicio pendiente',1);else x+=btn('ruta','Volver a la ruta',1);
        x+=btn('retry','Repetir')+(legal().length?btn('fromhere','Seguir jugando desde aquí'):'')+'</div>';
        if(act.list.every((_,j)=>act.res[j]))x+=`<p class="ln done">${act.tp.end}</p>`}
      else{x+=`<p class="okm">${ok?'¡Correcto!':'Resuelto, pero no a la primera.'}</p><div class="lact">${act.i<act.list.length-1?btn('next','Siguiente problema',1):btn('finish','Ver resultado',1)}</div>`}}
    if(act.kind==='tema'){const tp=act.tp;const ls=tp.lecciones||[];const extra=ls.map(t=>`<button class="lbtn" data-line="${lineIdx(t)}" data-back="1"><span>Lección guiada: ${t}</span><small>${doneLines[t]?'Hecha':'Ver'}</small></button>`).join('');
      const more=tp.tema?`<button class="lbtn" data-a="morereto" data-th="${tp.tema}"><span>Más práctica en Desafíos</span><small>${THN[tp.tema]||''}</small></button>`:'';
      if(extra||more)x+=`<div class="llist sm">${extra}${more}</div>`}
    if(act.kind==='examen'&&act.st==='done'){}
  }
  else if(act.type==='fin')x=finPanel();
  else if(act.type==='gm')x=gmPanel();
  else if(act.type==='ana')x=anaPanel();
  else if(act.type==='coord')x=coordPanel();
  else if(act.type==='vis')x=visPanel();
  else if(act.type==='vb')x=vbPanel();
  else if(act.type==='amz')x=amzPanel();
  else if(act.type==='sim')x=simPanel();
  else if(act.type==='exp')x=expPanel();
  else if(act.type==='hist')x=histPanel();
  else if(act.type==='cmb')x=cmbPanel();
  else if(act.type==='val')x=valPanel();
  else if(act.type==='estr')x=estrPanel();
  else if(act.type==='prac'){const tp=act.tp;
    x=`${back}<p class="lg">Región ${act.level} · práctica contra la máquina</p><h2>${tp.t}</h2><p class="ln">${tp.intro}</p><p class="sub">Jugada ${act.n} de ${tp.max}${(tp.goal||'mate')==='tablas'?'':' como máximo'}. La máquina juega lo mejor posible.</p>`;
    if(act.st==='ok')x+=`<p class="okm">${(tp.goal||'mate')==='corona'?`¡Has coronado en ${pl2(act.n,'jugada','jugadas')}!`:(tp.goal||'mate')==='tablas'?'¡Tablas! Has aguantado.':`¡Jaque mate en ${pl2(act.n,'jugada','jugadas')}!`}</p><p class="ln">${tp.end}</p><div class="lact">${btn('ruta','Volver a la ruta',1)}${btn('retry','Repetir')}</div>`;
    else if(act.st==='bad')x+=`<p class="warn">${act.msg}</p><div class="lact">${btn('retry','Intentarlo otra vez',1)}</div>`;
    else x+=`<div class="lact">${btn('retry','Reiniciar')}</div>`;
    const fo=FIN.find(f=>f.id===FIN_OF[act.topic]);if(fo)x+=`<div class="llist sm"><button class="lbtn" data-fin="${fo.id}"><span>Más práctica en la Escuela de finales</span><small>${finStars((finP[fo.id]||{}).s||0)}</small></button></div>`}
  if(act.type==='ej'&&act.kind==='examen'&&act.st==='result'){
    const ok=act.res.filter(r=>r===true).length,pass=ok>=act.min,e=prog.ex[act.level]||{};
    x=`${back}<p class="lg">Examen de la región ${act.level}</p><h2>${pass?'¡Aprobado!':'Casi…'}</h2>${dots()}<p class="ln">Has acertado ${ok} de ${act.list.length} a la primera${pass?'.':`; necesitabas ${act.min}. Repasa los temas del nivel y vuelve a intentarlo.`}</p>`+
      (pass&&!e.g?`<p class="ln">Te falta la segunda parte: ganar una partida a la máquina de ${LEVELS.find(l=>l.n===act.level).examen.elo} Elo.</p>`:'')+
      `<div class="lact">${pass&&!e.g?btn('examgame','Jugar la partida del examen',1):''}${pass?'':btn('examagain','Repetir el examen',1)}${btn('ruta','Volver a la ruta')}</div>`}
  P.innerHTML=x;{const ei=$('expUser');if(ei)ei.value=expUI.user}}
function levelStats(lv){
  const avail=lv.temas.filter(t=>!t.prox),done=avail.filter(t=>prog.t[t.id]).length,e=prog.ex[lv.n]||{};
  const examOk=lv.examen?(e.p&&e.g):false;return{avail:avail.length,done,e,examOk,complete:lv.examen?examOk:false}}
function recLevel(){for(const lv of LEVELS){const s=levelStats(lv);if(!s.complete)return lv.n}return LEVELS[LEVELS.length-1].n}
function renderMap(){
  const M=$('rmap');if(tab!=='ruta'||act){M.hidden=true;return}M.hidden=false;
  let x0=`<div class="seg" id="segRuta"><button data-a="rv" data-v="niv" class="${rutaV==='niv'?'on':''}">Regiones</button><button data-a="rv" data-v="fin" class="${rutaV==='fin'?'on':''}">Finales</button><button data-a="rv" data-v="estr" class="${rutaV==='estr'?'on':''}">Estructuras</button></div>`;
  if(rutaV==='fin'){M.innerHTML=x0+finMap();return}
  if(rutaV==='estr'){M.innerHTML=x0+estrMap();return}
  const rec=recLevel();let x=x0+regMap(rec)+`<p class="lead">Recorre las regiones en orden: cada una prepara la siguiente. Termina sus temas, aprueba su examen y vence a su jefe para conquistarla. Si ya tienes experiencia, puedes ir directamente al examen.</p>`;
  for(const lv of LEVELS){const s=levelStats(lv),pct=s.avail?Math.round(100*(s.done+(s.e.p?1:0)+(s.e.g?1:0))/(s.avail+(lv.examen?2:0))):0;
    const J=REG[lv.n-1],jw=J&&rpg&&rpg.jefes[lv.n];
    x+=`<article class="lvl${lv.n===rec?' cur':''}${s.complete?' done':''}" id="reg-${lv.n}" tabindex="-1"><header><span class="num">${jw?'⚑':s.complete?'✓':lv.n}</span><div><h2>${J?J.nm:lv.t}</h2><p>${J?`Región ${lv.n} · ${lv.t} · `:''}${lv.rango} Elo</p></div>${jw?'<span class="badge won">Conquistada</span>':lv.n===rec?'<span class="badge">Estás aquí</span>':''}</header>
      <p class="lintro">${lv.intro}</p>${s.avail?`<div class="prog"><i style="width:${pct}%"></i></div>`:''}<div class="topics">`;
    lv.temas.forEach((t,j)=>{const d=prog.t[t.id];const kind=t.prox?'Próximamente':t.tipo==='ej'?(t.ej.length===1?'1 ejercicio':`${t.ej.length} ejercicios`)+(t.lecciones?' + lección':''):t.tipo==='practica'?'Práctica contra la máquina':(t.les.length===1?'1 lección guiada':`${t.les.length} lecciones guiadas`);
      x+=`<button class="topic${d?' hecho':''}${t.prox?' prox':''}" ${t.prox?'disabled':''} data-lv="${lv.n}" data-tp="${t.id}"><span class="tick">${d?'✓':j+1}</span><span class="tt">${t.t}<small>${kind}</small></span></button>`});
    x+='</div>';
    if(lv.examen){const g=lv.examen.elo;
      x+=`<div class="exam"><p><b>Examen de la región</b></p><div class="ex2"><button class="topic${s.e.p?' hecho':''}" data-exam="${lv.n}"><span class="tick">${s.e.p?'✓':'1'}</span><span class="tt">Problemas<small>${lv.examen.min} de ${lv.examen.de} a la primera</small></span></button>
        <button class="topic${s.e.g?' hecho':''}" data-examg="${lv.n}"><span class="tick">${s.e.g?'✓':'2'}</span><span class="tt">Partida<small>Gana a la máquina de ${g} Elo</small></span></button></div></div>`+jefeBox(lv,s)}
    else x+=`<p class="sub">Examen: próximamente.</p>`;
    x+='</article>'}
  M.innerHTML=x}
function renderSide(){
  const anaOn=!!(act&&act.type==='ana'),simOn=!!(act&&act.type==='sim');$('cardPlay').hidden=tab!=='play'||anaOn||simOn;$('cardMoves').hidden=tab!=='play'||anaOn;$('cardReto').hidden=tab!=='reto';$('cardRuta').hidden=tab!=='ruta';$('cardCoach').hidden=tab!=='coach';
  if(tab==='reto'){
    const pr=pst.n<10;
    let x=`<h2>Tu Elo de problemas</h2><div class="elo"><b>${pst.r}</b><span>${pr?'provisional':'tras '+pst.n+' desafíos'}</span></div>
      <div class="stats"><div><b>${pst.st}</b><span>racha</span></div><div><b>${pst.best}</b><span>mejor racha</span></div><div><b>${pst.ok}/${pst.n}</b><span>resueltos</span></div></div>
      <button class="btn${pst.day===today()?'':' pri'} wide" data-a="daily">${pst.day===today()?'Desafío del día: hecho ✓':'Desafío del día'}</button>
      <button class="btn wide" data-a="rush" style="margin-top:8px">Contrarreloj · 3 minutos${rushRec.best?` · récord ${rushRec.best}`:''}</button>
      <button class="btn wide mzbtn" data-a="maz" style="margin-top:8px">Mazmorra · torre de 10 pisos${mazRec.wins?` · ${pl2(mazRec.wins,'conquista','conquistas')}`:mazRec.best?` · récord: piso ${mazRec.best}`:''}</button>
      <button class="btn wide" data-a="gri" style="margin-top:8px">Grimorio de tácticas · ${(()=>{const D=griData();return GRI.filter(c=>D[c.id].lv).length})()} de ${GRI.length} cartas</button>
      <button class="btn wide" data-a="trpl" style="margin-top:8px">Trampas de apertura · ${TRP.filter(t=>(trpP[t.id]||{}).p&&(trpP[t.id]||{}).n).length} de ${TRP.length}</button>
      <button class="btn wide" data-a="estl" style="margin-top:8px">Estudios clásicos · ${Object.keys(estP).filter(k=>EST.some(s=>s.id===k)).length} de ${EST.length}</button>
      <button class="btn wide" data-a="gmlist" style="margin-top:8px">Adivina la jugada · partidas de maestros</button>
      <button class="btn wide" data-a="vis" style="margin-top:8px">A ciegas · visualización</button>
      <button class="btn wide" data-a="cmb" style="margin-top:8px">¿Cuál es mejor?${cmbRec.best?` · récord ${cmbRec.best}`:' · 60 segundos'}</button>
      <button class="btn wide" data-a="val" style="margin-top:8px">Adivina la valoración${valRec.best?` · récord ${valRec.best} de 20`:' · ojo posicional'}</button>
      <button class="btn wide" data-a="hist" style="margin-top:8px">Reescribe la historia${(()=>{const n=Object.values(histB).filter(r=>r!=='l').length;return n?` · ${n} de ${GM.filter(g=>g.hp!=null).length}`:' · partidas famosas'})()}</button>
      <button class="btn wide" data-a="vb" style="margin-top:8px">Visión del tablero${(()=>{const b=Math.max(0,...VB_M.map(([k])=>vbRec[k]&&vbRec[k].n?vbRec[k].best:0));return b?` · récord ${b} %`:' · jaques y peligros'})()}</button>
      <button class="btn wide" data-a="amz" style="margin-top:8px">Caza de amenazas${amzRec.n?` · récord ${amzRec.best} de 10`:' · ¿qué amenaza?'}</button>
      <button class="btn wide" data-a="coord" style="margin-top:8px">Coordenadas · 30 segundos${coBest()?` · récord ${coBest()}`:''}</button>
      <p class="lab" style="margin-top:16px">Temas</p><div class="chips">`;
    for(const[k,t]of FILT){const n=PUZ.filter(p=>matchTh(p,k)).length;if(!n)continue;x+=`<button class="chip${retoTh===k?' on':''}" data-th="${k}">${t} <small>${n}</small></button>`}
    x+='</div>';
    const PH=(pst.hist||[]).filter(h=>h&&typeof h.d==='number').slice(0,12);
    if(PH.length)x+=`<p class="lab" style="margin-top:16px">Últimos desafíos</p><div class="hist">${PH.map(h=>`<span class="${h.w?'y':'n'}" title="${h.r}">${h.d>=0?'+':''}${h.d}</span>`).join('')}</div>`;
    $('cardReto').innerHTML=trpUI&&!act?trpList():estUI&&!act?estList():x}
  if(tab==='ruta'&&(rutaV==='fin'||act&&act.type==='fin'))$('cardRuta').innerHTML=finSide();
  else if(tab==='ruta'&&(rutaV==='estr'&&!act||act&&act.type==='estr'))$('cardRuta').innerHTML=estrSide();
  else if(tab==='ruta'){
    const rec=recLevel(),lv=LEVELS.find(l=>l.n===rec),s=levelStats(lv);
    const next=lv.temas.find(t=>!t.prox&&!prog.t[t.id]);
    let x=`<h2>Tu progreso</h2>`;
    for(const l of LEVELS){const st=levelStats(l),J=REG[l.n-1],w=J&&rpg&&rpg.jefes[l.n];x+=`<div class="prow2"><span>${J?J.c:'Región '+l.n} · ${l.t}</span><b>${w?'⚑ Conquistada':st.complete?'Falta el jefe':st.avail?st.done+'/'+st.avail:'—'}</b></div>`}
    if(next)x+=`<button class="btn pri wide" style="margin-top:14px" data-lv="${rec}" data-tp="${next.id}">Continuar: ${next.t}</button>`;
    else if(lv.examen&&!s.complete)x+=`<button class="btn pri wide" style="margin-top:14px" ${s.e.p?`data-examg="${rec}"`:`data-exam="${rec}"`}>Hacer el examen de la región ${rec}</button>`;
    {const pj=LEVELS.find(l=>REG[l.n-1]&&levelStats(l).examOk&&!(rpg&&rpg.jefes[l.n]));if(pj){const J=REG[pj.n-1],R=RIVM[J.jefe];x+=`<button class="btn wide" style="margin-top:10px" data-a="jefe" data-v="${pj.n}">Desafiar a ${R.n}, ${RIV_F[R.id]?'jefa':'jefe'} ${regDe(J)}</button>`}}
    x+=`<p class="note" style="margin-top:12px">Tu progreso se guarda en este navegador.</p>`;
    $('cardRuta').innerHTML=x}}
// en pantallas anchas, el tablero de análisis pone su panel en la columna de la derecha
const panelHome={p:null,n:null},wideMQ=matchMedia('(min-width:900px)');
function placePanel(){const P=$('panel'),side=document.querySelector('.side');if(!P||!side)return;if(!panelHome.p){panelHome.p=P.parentNode;panelHome.n=P.nextSibling}
  const toSide=!!(act&&act.type==='ana')&&wideMQ.matches;
  if(toSide&&P.parentNode!==side)side.prepend(P);else if(!toSide&&P.parentNode!==panelHome.p)panelHome.p.insertBefore(P,panelHome.n)}
try{wideMQ.addEventListener('change',()=>render())}catch(e){}
function render(){trpGuide();
  if(!drag)clearGhosts();
  document.body.classList.toggle('coachw',tab==='coach'&&!act);
  placePanel();renderBoard();renderCaps();renderPanel();renderMap();renderSide();
  metaCheck();hoyCheck();logCheck();rpgSync();griSync();persistAsk();hoyPill();lvPill();hoySheet();rpgSheet();casaSheet();aboutSheet();rpgModalTick();renderCoach();renderSes();saveCur();
  {const el=$('instBox');if(el){const h=tab==='play'&&!act?instCard():'';el.hidden=!h;if(h!==el.dataset.h){el.innerHTML=h;el.dataset.h=h}}}
  document.body.classList.toggle('rev',!!(act&&act.type==='review'));
  $('boardWrap').hidden=(tab==='ruta'||tab==='coach')&&!act;
  const play=!act&&tab==='play';
  $('evalrow').hidden=!play;$('actPlay').hidden=!play;
  let st;const chk=inCheck(T);
  if(act&&act.type==='rep')st=`Tu repertorio · <b>${act.x.L.n}</b>`+(act.st==='ask'?' · te toca':act.st==='ok'?' · ¡línea terminada!':'');
  else if(act&&act.type==='line'){const L=LES[act.li];st=act.step>=L.mv.length?'<b>¡Lección completada!</b>':busy?'Mueve el rival…':`Lección: <b>${L.t}</b>`}
  else if(act&&act.type==='ej'&&!act.list[act.i])st='<b>Mazmorra</b> · elige puerta';
  else if(act&&act.type==='ej'){const e=act.list[act.i],N=mateOf(e),side=pc==='w'?'Juegan las blancas':'Juegan las negras';
    const pre=act.kind==='trp'?`Trampa · ${act.trp.n}`:act.kind==='maz'?`Mazmorra · ${act.maz.f>=MAZ_F?'el guardián':'piso '+act.maz.f}`:act.kind==='est'?`Estudio clásico · ${act.est.aut}`:act.kind==='rush'?`Contrarreloj · ${act.rush.score} resueltos`:act.kind==='reto'?`Tu Elo de problemas: ${pst.r}`:act.kind==='examen'?`Examen de la región ${act.level}`:act.kind==='repaso'?'Repaso de tus errores':`Región ${act.level}`;
    st=act.st==='ask'?`${pre} · <b>${e.q||(N?side+': mate en '+N+'.':side+'.')}</b>`:act.st==='intro'?`${pre} · mira la jugada del rival…`:act.st==='ok'?`${pre} · <b>¡Bien!</b>`:pre}
  else if(act&&act.type==='cmb')st=act.st==='run'?`¿Cuál es mejor? · <b>${pl2(act.pts,'acierto','aciertos')}</b> · quedan <b id="cmbT2">${Math.max(0,Math.ceil(cmbLeft()/1000))}</b> s`:'¿Cuál es mejor?';
  else if(act&&act.type==='hist')st='Reescribe la historia';
  else if(act&&act.type==='estr')st=`Estructuras de peones · <b>${(ESTR.find(x=>x.id===act.id)||{}).t||''}</b>`;
  else if(act&&act.type==='val')st=act.st==='intro'?'Adivina la valoración':act.st==='done'?`Adivina la valoración · <b>${act.pts} de 20</b>`:`Adivina la valoración · ${act.st==='ask'?`mueven las <b>${colN(T)}</b>`:'<b>la respuesta</b>'}`;
  else if(act&&act.type==='exp')st='Explorador de tus aperturas';
  else if(act&&act.type==='sim')st=act.st==='intro'?'Simultáneas':act.st==='done'?'Simultánea terminada':(()=>{const b=act.boards[act.cur];return `Simultánea · tablero ${act.cur+1} · ${b.st==='you'?'<b>te toca</b>':b.st==='over'?escH(b.why):RIVM[b.rid].n+' piensa…'}`})();
  else if(act&&act.type==='amz')st=amzSt();
  else if(act&&act.type==='vb')st=act.st==='intro'?'Visión del tablero':act.st==='done'?`Visión del tablero · <b>${act.pct} %</b>`:act.shown?`Visión del tablero · <b>${act.r&&!act.r.miss&&!act.r.bad?'¡todas!':'mira la solución'}</b>`:`Visión del tablero · <b>${VB_M.find(m=>m[0]===act.mode)[1]}</b>`;
  else if(act&&act.type==='vis')st=act.st==='intro'?'A ciegas: entrena la visualización':act.st==='done'?`A ciegas · <b>${act.ok} de ${act.list.length}</b>`:act.st==='ask'?`Imagina las jugadas · juegan las <b>${colN(pc)}</b>`:(act.pick===act.ans?'<b>¡Correcto!</b>':'<b>Casi.</b> Mira la posición real.');
  else if(act&&act.type==='coord')st=act.st==='run'?(act.mode==='find'?`Coordenadas · toca <b>${sqn(act.target)}</b>`:'Coordenadas · <b>¿qué casilla es?</b>'):act.st==='done'?`Coordenadas · <b>${pl2(act.score,'acierto','aciertos')}</b>`:'Entrena las coordenadas';
  else if(act&&act.type==='ana')st='<b>Tablero de análisis</b> · '+(over?over.indexOf('mate')>=0?`Jaque mate: ganan las ${colN(T==='w'?'b':'w')}.`:over:`Juegan las ${colN(T)}.`);
  else if(act&&act.type==='gm')st=act.st==='pick'?'Elige una partida famosa.':act.st==='done'?'<b>Partida terminada.</b>':act.st==='eval'?'Stockfish valora tu jugada…':(act.fb&&act.st!=='eval'?`<b>${act.fb.same?'¡Igual que '+act.M+'!':act.M+' jugó '+act.fb.sanM}</b> +${act.fb.p} · `:'')+(act.st==='ask'?`¿Qué jugó ${act.fb?'ahora':'<b>'+act.M+'</b>'}?`:act.st==='eval'?'Stockfish valora tu jugada…':'responde el rival…');
  else if(act&&act.type==='fin')st=busy?'La máquina defiende…':act.st==='warn'?'<b>Cuidado:</b> esa jugada lo estropea.':act.st==='ok'?'<b>¡Conseguido!</b> '+finStars(act.stars):act.st==='bad'?'<b>Esta vez no ha salido.</b> Prueba otra vez.':({corona:'Te toca: corona el peón.',tablas:'Te toca: aguanta las tablas.'}[act.F.goal]||'Te toca: da mate.');
  else if(act&&act.type==='prac')st=busy?'La máquina defiende…':act.st==='ok'?'<b>¡Conseguido!</b>':act.st==='bad'?'<b>Esta vez no ha salido.</b> Prueba otra vez.':({corona:'Te toca: corona el peón.',tablas:'Te toca: aguanta las tablas.'}[act.tp.goal]||'Te toca: da mate.');
  else if(act&&act.type==='review')st=act.g.an&&act.g.an.done?'Análisis de la partida':'Analizando la partida…';
  else if(tab==='ruta')st='Tu ruta para mejorar el Elo, paso a paso.';
  else if(tab==='coach')st='Tu entrenador: análisis, puntos débiles y plan.';
  else if(tab==='reto')st='Desafíos';
  else if(over)st=`<b>${rivOver(over)}</b>`+(!act&&endV.g===game&&endV.min?' <button class="linkb" data-a="endmax">Ver el resultado</button>':'');
  else if(busy&&sfWait)st='Cargando Stockfish…';
  else if(isDuo())st=(game.casa&&casa&&casa.id===game.casa.id?`<b>Torneo en casa</b> · ${casa.P[game.casa.w]} (blancas) contra ${casa.P[game.casa.b]} (negras) · `:'<b>Con un amigo</b> · ')+(game.var?`${VARS[game.var].n} · `+(VR===3?`jaques: blancas ${CK[0]}, negras ${CK[1]} · `:''):'')+(()=>{const o=!game.start&&moves.length&&moves.length<=40?openingOf(moves.map(uci)):null;return o?`<span class="opn">${o}</span> · `:''})()+(chk?'<b>¡Jaque!</b> ':'')+`Mueven las ${colN(T)}.`;
  else if(antWait&&!act)st='<b>Anticipa</b> · ¿Qué jugará tu rival?';
  else if(busy)st=(game&&game.from&&!act?`<b>Práctica</b> · `:'')+(T===pc?'Buscando la mejor jugada…':rivName()+' está pensando…');
  else st=(gameExam?`<b>Examen de la región ${gameExam}:</b> gana a la máquina de ${PROF[examProf].elo} Elo. `:game&&game.jefe&&REG[game.jefe-1]?`<b>Jefe ${regDe(REG[game.jefe-1])}</b> · gana sin deshacer ni pistas · `:game&&game.casa&&casa&&casa.id===game.casa.id?`<b>${casa.P[game.casa.w]}</b> (blancas) contra <b>${casa.P[game.casa.b]}</b> (negras) · `:game&&game.sop?'<b>Segunda oportunidad</b> · ':liveOn()?'<b>Catador</b> · ':'')+(varOf()?`<b>${VARS[varOf()].n}</b> · `+(VR===3?`jaques: ${CK[pc==='w'?0:1]} tuyos y ${CK[pc==='w'?1:0]} de la máquina · `:''):'')+(game&&game.hist?'<b>Reescribe la historia</b> · ':game&&game.from?`<b>Práctica</b> desde ${game.from.label} · `:'')+(()=>{const o=game&&!game.start&&!fogOn()&&moves.length&&moves.length<=40?openingOf(moves.map(uci)):null;return o?`<span class="opn">${o}</span> · `:''})()+(T===pc?(chk?'<b>¡Estás en jaque!</b> Te toca mover.':'Te toca mover.'):'Turno de la máquina.');
  $('status').innerHTML=st;
  const adv=pc==='w'?evalW:-evalW,mate=Math.abs(adv)>MATE-1000;
  const pct=mate?(adv>0?100:0):50+50*Math.tanh(adv/600);
  $('efill').style.width=pct.toFixed(1)+'%';$('ebar').classList.toggle('inv',pc==='b');
  $('etxt').textContent=over&&over.indexOf('Tablas')===0?'0,0':(mate?(adv>0?'Ganas':'Pierdes'):fmtEval(adv));
  const LV={brillante:['brillante','!!'],mejor:['la mejor','!'],'':['buena','✓'],impre:['imprecisión','?!'],error:['error','?'],grave:['error grave','??'],dec:['la partida ya está decidida: no puntúa',''],forz:['forzada: no había otra','']};
  const lb=$('live');
  if(play&&liveOn()&&game&&game.q){const q=game.q,a=avg(q.acc);lb.hidden=false;lb.className='live'+(liveMsg&&!liveMsg.wait?' lv-'+(liveMsg.c||'ok'):'');
    let x=`<div class="qtop"><span class="qname">Catador</span><div class="qmeter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${a??0}" aria-label="Precisión"><i style="width:${a??0}%"></i></div><b class="qpct">${a!=null?a+'%':'—'}</b></div>
      <div class="qstats"><span><b>${q.pts}</b> puntos</span><span><b>${q.st}</b> racha</span><span><b>${q.n.mejor+q.n.brillante}</b> <i class="sym sym-mejor">!</i></span>${q.n.brillante?`<span><b>${q.n.brillante}</b> <i class="sym sym-brillante">!!</i></span>`:''}</div>`;
    if(over&&game.qdone)x+=`<p class="qfb">Fin de la partida: precisión <b>${q.final??'—'}%</b>, <b>${q.pts}</b> puntos y una racha máxima de <b>${q.best}</b>.${q.rec?' <b class="up">¡Nuevo récord!</b>':''} Tu récord: ${qrec.acc}% y ${qrec.pts} puntos.</p>`;
    else if(!liveMsg)x+=`<p class="qfb">Haz tu jugada: el Catador la prueba al instante. <i class="sym sym-brillante">!!</i> +5 · <i class="sym sym-mejor">!</i> +3 · <i class="sym sym-">✓</i> +2 · <i class="sym sym-impre">?!</i> +1 · <i class="sym sym-error">?</i> <i class="sym sym-grave">??</i> 0</p>`;
    else if(liveMsg.wait)x+='<p class="qfb">Valorando tu jugada…</p>';
    else x+=`<p class="qfb">${LV[liveMsg.c][1]?`<i class="sym sym-${liveMsg.c}">${LV[liveMsg.c][1]}</i> `:''}<b>${liveMsg.san}</b> <span class="sub">${LV[liveMsg.c][0]}</span>${q.last&&liveMsg.c!=='dec'&&liveMsg.c!=='forz'?` <span class="qplus">+${q.last}</span>`:''}${liveMsg.best?` · lo mejor era <b>${liveMsg.best}</b>`:''}</p>${(liveMsg.c==='error'||liveMsg.c==='grave')&&!over?'<button class="btn" data-a="liveundo">Deshacer y probar otra</button>':''}`;
    lb.innerHTML=x}
  else if(play&&antOn()){lb.hidden=false;lb.className='live ant';lb.innerHTML=antBox()}
  else lb.hidden=true;
  const hb=$('hint');
  if(hint&&play&&hint.san){hb.hidden=false;hb.innerHTML=`<div><p class="big">Mejor jugada: <b>${hint.san}</b></p><p class="sub">${Math.abs(hint.s)>MATE-1000?fmtEval(hint.s):'Evaluación '+fmtEval(hint.s)+' para ti'} · ${hint.sf?'Stockfish, ':''}profundidad ${hint.d}</p></div><button class="btn pri" data-act="play">Jugarla</button>`}
  else hb.hidden=true;
  const mk=m=>m.mark!=null&&m.mark!==''&&LV[m.mark]&&LV[m.mark][1]?`<i class="c-${m.mark}">${LV[m.mark][1]}</i>`:'';
  // al acabar la partida, cada jugada abre el análisis en esa posición
  const canRev=!act&&over&&game&&game.saved&&games[0]&&games[0].id===game.id,gb=game?game.base||0:0;
  const fogM=fogOn();
  const cell=i=>{const m=moves[i];if(!m)return'<span></span>';const cur=i===moves.length-1;if(fogM&&cOf(m.p)!==pc)return`<span${cur?' class="cur"':''} aria-label="Jugada oculta por la niebla">?</span>`;
    return canRev&&i>=gb?`<button class="mvb${cur?' cur':''}" data-a="mvrev" data-ply="${i-gb+1}">${m.san}${mk(m)}</button>`:`<span${cur?' class="cur"':''}>${m.san}${mk(m)}</span>`};
  const bo=moves.length&&cOf(moves[0].p)==='b'?1:0;
  let ml='';for(let i=-bo;i<moves.length;i+=2)ml+=`<li>${i<0?'<span>…</span>':cell(i)}${cell(i+1)}</li>`;
  $('mvNote').hidden=!canRev;
  $('moves').innerHTML=ml;$('empty').hidden=moves.length>0;const ol=$('moves');ol.scrollTop=ol.scrollHeight;
  $('bHint').disabled=!(play&&canMove())||!!gameExam||antWait||fogOn();$('bUndo').disabled=!moves.some(m=>cOf(m.p)===pc)||!!gameExam||!!clk;
  $('bHint').textContent=busy&&T===pc&&play?'Analizando…':'Mejor jugada';
  {const sb=$('simBar'),on=!!(act&&act.type==='sim'&&act.st!=='intro');sb.hidden=!on;if(on){const h=simBar();if(sb.dataset.h!==h){sb.innerHTML=h;sb.dataset.h=h}}}
  const showClk=!!clk&&play;$('clkOp').hidden=!showClk;$('clkMe').hidden=!showClk;
  if(showClk){for(const c of['w','b']){const el=$(c===boardBottom()?'clkMe':'clkOp'),r=clkRem(c);el.querySelector('b').textContent=fmtClk(r);el.classList.toggle('on',clk.run===c&&!over);el.classList.toggle('low',r<20000)}
    if(isDuo()){const bb=boardBottom();$('clkMe').querySelector('span').textContent=bb==='w'?'Blancas':'Negras';$('clkOp').querySelector('span').textContent=bb==='w'?'Negras':'Blancas'}
    else{$('clkOp').querySelector('span').textContent=(rivOf()?rivOf().n:'Máquina')+' · '+gameProf().elo;$('clkMe').querySelector('span').textContent='Tú'}}
  document.querySelectorAll('#segVs button').forEach(b=>b.classList.toggle('on',+b.dataset.vs===(duo?1:rivOn?2:0)));
  {const rv=rivOn&&!duo;$('vsRiv').hidden=!rv;$('eloBox').hidden=rv;if(rv){const h=rivCard();if($('vsRiv').dataset.h!==h){$('vsRiv').innerHTML=h;$('vsRiv').dataset.h=h;const ci=$('clUser');if(ci)ci.value=clUI.user}}
   $('evalrow').children[2].textContent=tab==='play'&&!act&&rivOf()?rivOf().n:'Máquina'}
  $('vsMach').hidden=duo;$('vsMach2').hidden=duo;$('vsNote').hidden=!duo;$('rotBtn').hidden=!duo;$('rotBtn').classList.toggle('on',duoRot);$('rotBtn').textContent='Girar el tablero en cada jugada: '+(duoRot?'sí':'no');
  {const fb=document.querySelector('.fenbox');if(fb)fb.hidden=duo||rivOn}$('helpNote').textContent=duo?'Toca una pieza y luego la casilla de destino, o arrástrala. Al acabar la partida, «PGN» la copia para analizarla en Lichess o Chess.com.':'Toca una pieza y luego la casilla de destino. «Mejor jugada» analiza la posición unos segundos y te dibuja la flecha; puedes jugarla con un toque.';$('engNote').hidden=duo;if(duo)$('autoNote').hidden=true;
  $('bHint').hidden=isDuo();if(isDuo())$('bUndo').disabled=!moves.length||!!clk;$('evalrow').hidden=$('evalrow').hidden||isDuo()||fogOn();
  document.querySelectorAll('#segTc button').forEach(b=>{b.classList.toggle('on',+b.dataset.tc===tcI);b.disabled=(live||ant)&&!duo});
  $('tcNote').textContent=duo?(TCS[tcI][0]?`Cada uno tiene ${TCS[tcI][0]/60} min${TCS[tcI][1]?` y suma ${TCS[tcI][1]} s por jugada`:''}. Si a uno se le acaba el tiempo, gana el otro.`:'Sin prisas.'):live||ant?'El reloj solo está en las partidas normales.':TCS[tcI][0]?`Cada uno tiene ${TCS[tcI][0]/60} min${TCS[tcI][1]?` y suma ${TCS[tcI][1]} s por jugada`:''}. Si se acaba tu tiempo, pierdes. No se puede deshacer.`:'Piensa todo lo que quieras.';
  $('autoNote').hidden=!(coach.auto&&coach.elo!=null)||rivOn;
  {const el=$('eloNote'),P=eloPreview(PROF[prof].elo);let t='';
    if(!duo){if(coach.elo==null)t=`Tu Elo: sin calcular. <button class="linkb" style="color:var(--acc2)" data-a="elogo">Elige tu Elo inicial</button> o juega 5 partidas.`;
      else if(P&&P.prov)t=`Tu Elo: <b>${coach.elo}</b> (provisional: ${P.prov===1?'falta 1 partida':'faltan '+P.prov+' partidas'}).`;
      else if(P)t=`Tu Elo: <b>${coach.elo}</b> · contra ${PROF[prof].elo}: si ganas <b class="up">+${P.w}</b>, tablas <b class="${P.d>=0?'up':'down'}">${P.d>=0?'+':''}${P.d}</b>, si pierdes <b class="down">−${P.l}</b>${live?'. Con el Catador no cuenta':''}.`}
    el.hidden=!t;if(el.dataset.t!==t){el.innerHTML=t;el.dataset.t=t}}
  $('sndBtn').classList.toggle('on',snd);$('sndBtn').textContent='Sonido: '+(snd?'sí':'no');{const c=$('casaBtn');if(c){c.hidden=!duo;c.textContent=casa&&!casa.done?'Torneo en casa · en curso':'Torneo en casa'}}{const b=$('rpgBtn');if(b){b.classList.toggle('on',rpgOn);b.textContent='Modo aventura: '+(rpgOn?'sí':'no')}}$('pgnNowBtn').hidden=!moves.length||!game;
  {const vb=$('varBox'),vOn=!!vari&&!(rivOn&&!duo);if(vb){vb.hidden=rivOn&&!duo;document.querySelectorAll('#segVar button').forEach(b=>{b.classList.toggle('on',b.dataset.var===vari);b.disabled=b.dataset.var==='fog'&&duo});
    $('varNote').textContent=duo&&vari==='fog'?'La niebla es para jugar contra la máquina: con un amigo, en el mismo móvil, los dos lo veríais todo.':varCard()}
   document.querySelectorAll('#segQ button').forEach(b=>{if(b.dataset.q!=='0')b.disabled=vOn})}
  document.querySelectorAll('#segQ button').forEach(b=>b.classList.toggle('on',+b.dataset.q===(live?1:ant?2:0)));$('qNote').textContent=vari&&!(rivOn&&!duo)?'Con una variante se juega en modo normal, sin Catador ni Anticipa, y no cuenta para tu Elo.':live?'Catador: cada jugada tuya recibe su nota al instante (!!, !, ✓, ?!, ?, ??). Puedes deshacer. No cuenta para tu Elo.':ant?`Anticipa: antes de cada jugada de tu rival, adivina cuál será. Al final ves tu radar de amenazas: qué jugadas rivales se te escapan. Cuenta para tu Elo.${antRec.n?` Tu récord: ${antRec.best} %.`:''}`:'Partida normal: sin ayudas, cuenta para tu Elo estimado.';
  const P=PROF[prof];$('eloR').max=PROF.length-1;$('eloR').value=prof;$('eloN').textContent=P.elo;
  $('eloL').textContent=P.lab+(P.sf?'':' · Elo estimado');
  $('engNote').textContent=P.sf?(sfState==='ready'?'Motor: Stockfish 19'+(sfVer==='wasm'?'':' (versión JavaScript)')+' con su limitador oficial de Elo.':sfState==='loading'?'Cargando Stockfish 19…':'No se pudo cargar Stockfish aquí: juega el motor básico (unos 1500 Elo como mucho).'):'Por debajo de 1320 juega un rival «humano»: a veces no calcula y deja piezas colgadas, como un jugador de ese nivel. Elo aproximado.';
  $('examNote').hidden=!gameExam;if(gameExam)$('examNote').textContent=`Partida de examen contra ${PROF[examProf].elo} Elo. Si sales a otra pestaña, al volver sigue donde la dejaste. Para dejarla y jugar a tu nivel normal, pulsa «Nueva partida».`;
  document.querySelectorAll('#segMode button').forEach(b=>b.classList.toggle('on',b.dataset.m===tab));
  document.querySelectorAll('#segCol button').forEach(b=>b.classList.toggle('on',b.dataset.c===(cfgPc==='r'?'r':pc)));
  {const cn=$('colNote'),t=cfgPc==='r'&&game&&!gameExam?`En esta partida te han tocado las ${pc==='w'?'blancas':'negras'}.`:'';cn.hidden=!t;cn.textContent=t}
  {const ab=$('autoBtn'),on=coach.auto&&coach.elo!=null;ab.classList.toggle('on',on);ab.disabled=coach.elo==null;ab.setAttribute('aria-pressed',on?'true':'false');
   ab.textContent=coach.elo==null?'Según tu Elo: aún no lo tienes':`Según tu Elo (${coach.elo}): ${on?'sí':'no'}`}}

// ---------- eventos ----------
let drag=null,noClickUntil=0;
const clearGhosts=()=>document.querySelectorAll('.ghost').forEach(g=>g.remove());
// arrastrar piezas: sin redibujar el tablero mientras se arrastra (en Android el toque queda enganchado
// a la casilla donde empezó) y limpiando cualquier figura flotante que pudiera quedar suelta
$('board').addEventListener('pointerdown',e=>{
  if(act&&act.type==='ana'&&(act.draw||e.button===2)&&e.isPrimary!==false){const b=e.target.closest('[data-sq]');if(b){e.preventDefault();anaDraw={from:+b.dataset.sq,id:e.pointerId}}return}
  if(e.button>0||e.isPrimary===false)return;
  if(act&&act.type==='coord'){const b=e.target.closest('[data-sq]');if(b){e.preventDefault();coordTap(+b.dataset.sq)}return}
  if(act&&act.type==='vb'&&act.mode==='peligro'){const b=e.target.closest('[data-sq]');if(b){e.preventDefault();vbTap(+b.dataset.sq)}return}
  if(act&&act.type==='cmb'){const b=e.target.closest('[data-sq]');if(b){e.preventDefault();cmbTapSq(+b.dataset.sq)}return}
  if(drag){clearGhosts();drag=null}
  const b=e.target.closest('[data-sq]');if(!b||!canMove())return;const sq=+b.dataset.sq;
  if(!B[sq]||cOf(B[sq])!==T)return;drag={from:sq,x:e.clientX,y:e.clientY,on:false,id:e.pointerId}});
document.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;if(!canMove()){drag=null;return}
    drag.on=true;sel=drag.from;clearGhosts();
    const bd=$('board'),r=bd.getBoundingClientRect(),w=r.width/8,g=document.createElement('div');
    g.className='ghost';g.style.width=g.style.height=w+'px';g.innerHTML=glyph(B[drag.from]);document.body.appendChild(g);drag.g=g;drag.w=w;
    const f=bd.querySelector(`[data-sq="${drag.from}"]`);if(f)f.classList.add('sel','dragfrom');
    for(const m of legal().filter(m=>m.f===drag.from)){const t=bd.querySelector(`[data-sq="${m.t}"]`);if(t){t.classList.add('tg');if(B[m.t]||m.fl===1)t.classList.add('cap')}}}
  drag.g.style.transform=`translate(${e.clientX-drag.w/2}px,${e.clientY-drag.w*.62}px) scale(1.12)`;e.preventDefault()},{passive:false});
document.addEventListener('pointerup',e=>{if(!anaDraw||e.pointerId!==anaDraw.id)return;const d=anaDraw;anaDraw=null;noClickUntil=Date.now()+200;
  const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest('#board [data-sq]');if(act&&act.type==='ana')anaShape(d.from,t?+t.dataset.sq:d.from)});
document.addEventListener('pointercancel',()=>{anaDraw=null});
$('board').addEventListener('contextmenu',e=>{if(act&&act.type==='ana')e.preventDefault()});
const endDrag=e=>{
  if(!drag||(e&&e.pointerId!=null&&e.pointerId!==drag.id))return;const d=drag;drag=null;clearGhosts();
  if(!d.on)return;noClickUntil=Date.now()+150;
  const el=e&&e.type==='pointerup'?document.elementFromPoint(e.clientX,e.clientY):null,t=el&&el.closest('#board [data-sq]');
  if(t&&canMove()){const to=+t.dataset.sq,c=movesTo(legal(),d.from,to);if(c.length){if(c.length>1){promo=c;render()}else userMove(c[0]);return}}
  sel=-1;render()};
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);
window.addEventListener('blur',()=>{if(drag)endDrag({type:'cancel'})});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&drag)endDrag({type:'cancel'})});
$('board').addEventListener('click',e=>{
  if(Date.now()<noClickUntil||act&&act.type==='ana'&&act.draw||act&&act.type==='coord'||act&&act.type==='vb'&&act.mode==='peligro')return;
  const a=e.target.closest('[data-act]');
  if(a){if(a.dataset.act==='resreto'){retoTh=a.dataset.v;store.set('retoTh',retoTh);autoAna=null;startReto();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a.dataset.act==='endmin'){endV.min=true;render();const b=document.querySelector('[data-a="endmax"]');if(b)b.focus();return}
  if(a.dataset.act==='casa'){casaShow(true);return}if(a.dataset.act==='sop'){sopGo(a.dataset.v);return}if(a.dataset.act==='jefe'){jefeGo(+a.dataset.v);return}if(a.dataset.act==='rpgmap'){rpgShow(false);cancel();clk=null;act=null;tab='ruta';rutaV='niv';store.set('rutaV',rutaV);setHash('ruta');render();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a.dataset.act==='analyze'&&games[0]){const g=games[0],E=autoAna===g?errPlies(g):[];if(E.length)reviewErr(g,E[0]);else openReview(g);return}
  if(a.dataset.act==='reserr'&&games[0]){const g=games[0],k=a.dataset.k,E=errPlies(g,k==='grave'?['grave']:k==='menor'?['error','impre']:null);reviewErr(g,k==='p'?+a.dataset.p:E[0]);return}if(a.dataset.act==='pgn'){copyText(pgnNow());return}if(a.dataset.act==='replaypos'&&game&&game.hist){histStart(game.hist);return}if(a.dataset.act==='replaypos'&&game&&game.from){const f=game.from;playFrom(f.fen,f.side,f.label);return}if(a.dataset.act==='tourgo'){tourPlay();return}if(a.dataset.act==='tourv'){rivOn=true;store.set('rivOn',true);rivSt.tab='tour';rivSave();render();const v=$('vsRiv');if(v)v.scrollIntoView({behavior:'smooth',block:'start'});return}if(a.dataset.act==='rivre'&&game&&game.riv){rivSt.sel=game.riv;rivSave();newGame();return}if(a.dataset.act==='new')newGame(gameExam&&over&&over.indexOf('Has ganado')<0?gameExam:0);if(a.dataset.act==='nopromo'){promo=null;sel=-1;render()}return}
  const pb=e.target.closest('[data-pr]');
  if(pb&&promo){const m=promo.find(x=>x.pr.toLowerCase()===pb.dataset.pr);if(m)userMove(m);return}
  const b=e.target.closest('[data-sq]');if(!b||!canMove())return;
  const sq=+b.dataset.sq,L=legal();
  if(sel>=0){const c=movesTo(L,sel,sq);if(c.length){if(c.length>1){promo=c;render()}else userMove(c[0]);return}}
  sel=(B[sq]&&cOf(B[sq])===T&&sel!==sq)?sq:-1;render()});
// en Chess960 el enroque se hace llevando el rey encima de su torre; también vale soltarlo en su casilla final
const movesTo=(L,f,t)=>{const c=L.filter(m=>m.f===f&&m.t===t);return c.length?c:L.filter(m=>m.f===f&&m.rf!=null&&m.kd===t)};
function userMove(m){
  promo=null;
  if(!act&&antWait&&T!==pc){antGuess(m);return}
  if(!act){
    if(isDuo()){applyMove(m);if(!over)pc=T;render();return}
    const before=snap(),k=key(),played=uci(m);applyMove(m);render();
    const next=()=>{if(!over&&T!==pc){if(antOn()){antWait=true;antMsg=null;render()}else engineMove()}};
    if(liveOn()&&!over)liveJudge(before,k,played,next);else{liveMsg=null;next()}
    return}
  if(act.type==='line'){const ex=lineExpected();if(ex&&ex.f===m.f&&ex.t===m.t)lineDone(ex);else{act.wrong=true;sel=-1;render()}return}
  if(act.type==='ej')return exMove(m);
  if(act.type==='rep')return repMove(m);
  if(act.type==='prac')return pracMove(m);
  if(act.type==='fin')return finMove(m);
  if(act.type==='gm')return gmMove(m);
  if(act.type==='ana')return anaMove(m);
  if(act.type==='vb')return vbMove(m);
  if(act.type==='amz')return amzMove(m);
  if(act.type==='sim')return simMove(m);
  if(act.type==='exp')return expMove(m)}
$('hint').addEventListener('click',e=>{if(e.target.closest('[data-act="play"]')&&hint&&!busy){const m=hint.m;applyMove(m);render();if(!over&&T!==pc)engineMove()}});
$('bHint').addEventListener('click',askHint);
$('bUndo').addEventListener('click',undo);
$('bNew').addEventListener('click',()=>newGame());
document.addEventListener('input',e=>{if(e.target.id==='bkIn')bk.text=e.target.value;if(e.target.id==='impUser')imp.user=e.target.value;if(e.target.id==='impText')impUI.text=e.target.value;if(e.target.id==='clUser')clUI.user=e.target.value;if(e.target.id==='expUser')expUI.user=e.target.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='impUser'){e.preventDefault();impRun()}if(e.key==='Enter'&&e.target.id==='clUser'){e.preventDefault();cloneMake()}if(e.key==='Enter'&&e.target.id==='expUser'){e.preventDefault();expFetch()}});
$('bkFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>8e6){bk.err='Ese archivo es demasiado grande para ser una copia.';render();return}f.text().then(bkLoad,()=>{bk.err='No se ha podido leer el archivo.';render()})});
$('eloR').addEventListener('input',e=>{prof=+e.target.value;if(coach.auto){coach.auto=false;saveCoach()}if(game&&!over&&moves.length>game.base)game.aids=true;saveCfg();render()});
$('segTc').addEventListener('click',e=>{const b=e.target.closest('[data-tc]');if(!b||b.disabled)return;const v=+b.dataset.tc;if(v===tcI&&tab==='play'&&!act&&!moves.length)return;tcI=v;store.set('tc',tcI);newGame()});
$('segQ').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const v=+b.dataset.q;if(v===(live?1:ant?2:0)&&tab==='play'&&!act)return;live=v===1;ant=v===2;store.set('qmode',live);store.set('antMode',ant);newGame()});
$('segVar').addEventListener('click',e=>{const b=e.target.closest('[data-var]');if(!b||b.disabled)return;const v=b.dataset.var;if(v===vari&&tab==='play'&&!act&&!moves.length)return;vari=v;store.set('vari',vari);newGame()});
$('segVs').addEventListener('click',e=>{const b=e.target.closest('[data-vs]');if(!b)return;const v=+b.dataset.vs;if(v===(duo?1:rivOn?2:0)&&tab==='play'&&!act)return;duo=v===1;rivOn=v===2;store.set('duo',duo);store.set('rivOn',rivOn);newGame()});
$('segCol').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;cfgPc=b.dataset.c;saveCfg();newGame()});
$('segMode').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;saveCur();
  if(m==='play'){if(tab!=='play'||act)goPlay()}
  else if(m==='ruta'){cancel();clk=null;tab='ruta';act=null;setHash('ruta');render()}
  else if(m==='reto'){if(!(tab==='reto'&&act))startReto()}
  else if(m==='coach'){cancel();clk=null;tab='coach';act=null;setHash('entrenador');render()}});
document.addEventListener('click',e=>{
  saveCur();
  if(hoyOpen&&e.target.id==='hoyDlg'){hoyShow(false);return}
  if(rpgUI.open&&e.target.id==='rpgDlg'){rpgShow(false);return}
  if(casaUI.open&&e.target.id==='casaDlg'){casaShow(false);return}
  if(aboutUI.open&&e.target.id==='aboutDlg'){aboutShow(false);return}
  if(rpgMod&&e.target.id==='lvDlg'){rpgModalClose();return}
  const g0=e.target.closest('[data-graph]');if(g0&&act&&act.type==='review'){const r=g0.getBoundingClientRect();reviewGo(Math.round((e.clientX-r.left)/r.width*act.g.moves.length));return}
  const pl=e.target.closest('[data-ply]');if(pl&&act&&act.type==='review'){reviewGo(+pl.dataset.ply);return}
  const t=e.target.closest('[data-tp],[data-exam],[data-examg],[data-a],[data-line],[data-th],[data-fin],[data-gm],[data-estr]');if(!t||t.closest('#board'))return;
  if(t.dataset.estr){estrOpen(t.dataset.estr);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.gm){startGm(t.dataset.gm);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.fin){startFin(t.dataset.fin);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.tp){startTopic(+t.dataset.lv,t.dataset.tp);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.exam){startExam(+t.dataset.exam);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.examg){newGame(+t.dataset.examg);window.scrollTo({top:0,behavior:'smooth'});return}
  if(t.dataset.line){const back=act&&act.type==='ej'?[act.level,act.topic]:act&&act.back?act.back:null;startLine(+t.dataset.line,back);return}
  if(t.dataset.th&&!t.dataset.a){retoTh=t.dataset.th;store.set('retoTh',retoTh);startReto();return}
  const a=t.dataset.a;
  if(a==='rpg'){rpgShow(!rpgUI.open);return}
  if(a==='about'){aboutShow(true);return}
  if(a==='metaed'){metaUI=true;render();const i=$('metaE');if(i)i.focus();return}
  if(a==='metax'){metaUI=false;render();return}
  if(a==='metago'){const e=Math.round(+($('metaE')||{}).value||0),d=+($('metaP')||{}).value||90;if(!(e>coach.elo)||e>2800){toast(`La meta tiene que estar por encima de tu Elo actual (${coach.elo}).`);return}
    const f=new Date();f.setDate(f.getDate()+d);meta={e,e0:coach.elo,d0:today(),f:`${f.getFullYear()}-${f.getMonth()+1}-${f.getDate()}`,ok:''};metaSave();metaUI=false;hoy&&(hoy.min=-1);render();toast(`Meta guardada: ${e} de Elo.`);return}
  if(a==='metadel'){meta=null;metaSave();metaUI=false;render();return}
  if(a==='aboutclose'){aboutShow(false);return}
  if(a==='endmax'){endV.min=false;render();const b=document.querySelector('[data-act="endmin"]');if(b)b.focus();return}
  if(a==='maz'){startMaz();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='mazx'){startReto();return}
  if(a==='mazd'){mazEnter(+t.dataset.v);return}
  if(a==='mazch'){mazPickChest(t.dataset.v);return}
  if(a==='mazit'){mazItem(t.dataset.v);return}
  if(a==='gri'){rpgShow(true,'gri');return}
  if(a==='gric'){rpgUI.gc=rpgUI.gc===t.dataset.v?null:t.dataset.v;render();rpgRefocus(`#rpgIn [data-a="gric"][data-v="${t.dataset.v}"]`);return}
  if(a==='grigo'){griGo(t.dataset.v);return}
  if(a==='sop'){sopGo(t.dataset.v);return}
  if(a==='estl'){cancel();clk=null;act=null;estUI=true;trpUI=false;tab='reto';setHash('desafios');const S=EST.find(s=>!estP[s.id])||EST[0];loadStart(S.fen);pc='w';render();const c=$('cardReto');if(c)c.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
  if(a==='estx'){estUI=false;startReto();return}
  if(a==='trpl'){cancel();clk=null;act=null;trpUI=true;estUI=false;tab='reto';setHash('desafios');loadStart();pc='w';render();const c=$('cardReto');if(c)c.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
  if(a==='trpx'){trpUI=false;startReto();return}
  if(a&&a.startsWith('trpgo:')){const[,id,md]=a.split(':');startTrp(id,md==='evi'?'evi':'pon');return}
  if(a&&a.startsWith('estgo:')){startEst(a.slice(6));return}
  if(a==='casa'){casaShow(true);return}
  if(a==='casaclose'){casaShow(false);return}
  if(a==='casaadd'){casaKeep();if(casaUI.names.length<8)casaUI.names.push('');render();const i=$('cp'+(casaUI.names.length-1));if(i)i.focus();return}
  if(a==='casadel'){casaKeep();casaUI.names.splice(+t.dataset.v,1);render();return}
  if(a==='casafmt'){casaKeep();casaUI.fmt=t.dataset.v==='ko'?'ko':'liga';render();rpgRefocus(`#casaIn [data-a="casafmt"][data-v="${casaUI.fmt}"]`);return}
  if(a==='casav'){casaKeep();casaUI.v=t.dataset.v==='2'?2:1;render();rpgRefocus(`#casaIn [data-a="casav"][data-v="${casaUI.v}"]`);return}
  if(a==='casago'){casaStart();return}
  if(a==='casaplay'){casaPlay(+t.dataset.r,+t.dataset.k);return}
  if(a==='casapick'){casaUI.pick=casaUI.pick===t.dataset.v?null:t.dataset.v;render();return}
  if(a==='casares'){casaSet(+t.dataset.r,+t.dataset.k,t.dataset.v);render();return}
  if(a==='casapass'){casaSet(+t.dataset.r,+t.dataset.k,'½',+t.dataset.v);render();return}
  if(a==='casaend1'){casaUI.end=true;render();return}
  if(a==='casaend0'){casaUI.end=false;render();return}
  if(a==='casaend'){casa=null;store.set('casa',null);casaUI.end=false;casaUI.pick=null;render();const h=$('casaT');if(h)h.focus();return}
  if(a==='rpgclose'){rpgShow(false);return}
  if(a==='rpgtab'){rpgUI.tab=t.dataset.v;render();rpgRefocus(`#rpgIn [data-a="rpgtab"][data-v="${rpgUI.tab}"]`);return}
  if(a==='rpgeqt'){rpgUI.eq=t.dataset.v;render();rpgRefocus(`#rpgIn [data-a="rpgeqt"][data-v="${rpgUI.eq}"]`);return}
  if(a==='rpgeq'){const k=t.dataset.k,it=rwList(k).find(x=>x.id===t.dataset.v);if(!it||!rpg)return;if(!rpgHas(it)){toast(it.reg?`Se consigue venciendo al jefe ${regDe(REG[it.reg-1])}.`:`Se desbloquea en el nivel ${it.lv}.`);return}
    rpg.eq[k]=it.id;rpgSave();rpgApply();render();rpgRefocus(`#rpgIn [data-a="rpgeq"][data-k="${k}"][data-v="${it.id}"]`);return}
  if(a==='rpgg'){rpg.g=t.dataset.v==='f'?'f':'m';rpgSave();render();rpgRefocus(`#rpgIn [data-a="rpgg"][data-v="${rpg.g}"]`);return}
  if(a==='rpgon'){rpgOn=!rpgOn;store.set('rpgOn',rpgOn);if(!rpgOn&&rpgUI.open)rpgShow(false);toast(rpgOn?'Modo aventura activado.':'Modo aventura desactivado. Lo puedes activar de nuevo en Jugar.');render();return}
  if(a==='rpgmap'){rpgShow(false);cancel();clk=null;act=null;tab='ruta';rutaV='niv';store.set('rutaV',rutaV);setHash('ruta');render();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='regto'){const el=$('reg-'+t.dataset.v);if(el){el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});el.focus({preventScroll:true})}return}
  if(a==='jefe'){if(t.getAttribute('aria-disabled')==='true'){toast('Primero aprueba el examen de la región.');return}jefeGo(+t.dataset.v);return}
  if(a==='lvok'){rpgModalClose();return}
  if(a==='lvgo'){rpgModalClose();rpgShow(true,'ficha');return}
  if(a==='lveq'){const q=rpgModalOpen.eq;rpgModalClose();if(q)rpgUI.eq=q;rpgShow(true,'eq');return}
  if(a==='ruta'){cancel();act=null;tab='ruta';rutaV='niv';store.set('rutaV',rutaV);setHash('ruta');render();return}
  if(a==='rv'){rutaV=['fin','estr'].includes(t.dataset.v)?t.dataset.v:'niv';store.set('rutaV',rutaV);setHash(rutaV==='fin'?'finales':rutaV==='estr'?'estructuras':'ruta');render();return}
  if(a==='estrx'){cancel();act=null;loadStart();tab='ruta';rutaV='estr';setHash('estructuras');render();return}
  if(a==='estrside'&&act&&act.type==='estr'){act.side=t.dataset.v==='b'?'b':'w';pc=act.side;render();return}
  if(a==='estrplay'&&act&&act.type==='estr'){const E=ESTR.find(x=>x.id===act.id),sd=act.side;if(playFrom(E.fen,sd,`la estructura «${E.t}»`)===false)return;game.estr=E.id;render();return}
  if(a==='estrana'&&act&&act.type==='estr'){const E=ESTR.find(x=>x.id===act.id);startAna(E.fen,[],0,act.side);return}
  if(a==='finback'){cancel();act=null;tab='ruta';rutaV='fin';store.set('rutaV',rutaV);setHash('finales');render();return}
  if(a==='fintech'&&act&&act.type==='fin'){e.preventDefault();act.techOpen=!act.techOpen;render();return}
  if(act&&act.type==='fin'){if(a==='finhint')finHint();else if(a==='finundo')finUndo();else if(a==='fingo')finGoOn();else if(a==='finre')startFin(act.id,act.pi);else if(a==='finother')startFin(act.id,(act.pi+1+Math.floor(Math.random()*(act.F.pos.length-1)))%act.F.pos.length);else if(a==='finnext'){const nx=finNext(act.id);if(nx){startFin(nx.id);window.scrollTo({top:0,behavior:'smooth'})}}if(/^fin/.test(a))return}
  if(a==='morereto'){retoTh=t.dataset.th;store.set('retoTh',retoTh);startReto();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='daily'){startReto(true);return}
  if(a==='rush'){startRush();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='gmlist'){gmList();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='gmx'){startReto();return}
  if(a==='gmhint'){gmHint();return}
  if(a==='gmre'&&act&&act.type==='gm'&&act.id){startGm(act.id);return}
  if(a==='fromhere'&&act&&act.type==='gm'&&act.G){playFrom(toFen(),pc,'la partida de '+act.M);return}
  if(a==='rushx'){if(act&&act.kind==='rush')act.rush.end='x';startReto();return}
  if(a==='antskip'){antSkip();return}
  if(a==='expw'||a==='expb'){startExp(a==='expb'?'b':'w');window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='exp'){
    if(a==='expx'){cancel();act=null;tab='coach';setHash('entrenador');loadStart();render();return}
    if(a==='expcol'){const c=t.dataset.v==='b'?'b':'w';store.set('expCol',c);act.col=c;pc=c;act.line=[];expLoad();return}
    if(a==='expmv'){act.line=moves.map(uci).concat(t.dataset.u);expLoad();return}
    if(a==='expto'){act.line=act.line.slice(0,+t.dataset.i||0);expLoad();return}
    if(a==='expsf'){expAsk();return}
    if(a==='expmore'){e.preventDefault();expUI.open=!expUI.open;render();return}
    if(a==='expsite'){expUI.site=t.dataset.v==='chesscom'?'chesscom':'lichess';expUI.err='';render();return}
    if(a==='expgo'){expFetch();return}
    if(a==='expclr'){expG=[];store.set('expG',expG);expIdx=null;expUI.msg='';render();return}}
  if(a==='wrap'){wrapOpen();return}
  if(a==='ses'){if(ses&&!ses.done){sesGo();return}sesStart();return}
  if(a==='sesnext'){sesNext();return}
  if(a==='sesx'){sesEnd();return}
  if(a==='perfgo'){const k=t.dataset.k,g=PERF_GO[k]&&PERF_GO[k][0];
    if(g==='reto'){loadStart();startReto()}else if(g==='vis')visIntro();else if(g==='vb')vbIntro();else if(g==='val')valIntro();
    else if(g==='perffin'){cancel();act=null;loadStart();tab='ruta';rutaV='fin';setHash('finales');render()}
    else if(g==='perfrep'){if(repChosen().length&&repToday){startRepTrain(repToday())}else{const el=$('repCardEl');if(el)el.scrollIntoView({behavior:'smooth'});return}}
    window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='cmb'){cmbIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='cmb'){
    if(a==='cmbx'){clearInterval(cmbTick);cancel();startReto();return}
    if(a==='cmbgo'){cmbStart();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='cmbp'){cmbAnswer(t.dataset.g==='1');return}}
  if(a==='val'){valIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='val'){
    if(a==='valx'){cancel();startReto();return}
    if(a==='valgo'){valStart();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='valp'){valAnswer(+t.dataset.k);return}
    if(a==='valnext'){valNext();return}}
  if(a==='hist'){histList();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='hist'){
    if(a==='histx'){cancel();startReto();return}
    if(a==='histlv'){const v=+t.dataset.v;if(HIST_LV.some(l=>l[0]===v)){histLv=v;store.set('histLv',v)}render();return}
    if(a==='histgo'){histStart(t.dataset.id);return}}
  if(a==='sim'){simIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='sim'){
    if(a==='simx'||a==='simquit'){simSave();cancel();act=null;simQ=[];simBusy=false;goPlay();return}
    if(a==='simset'){simSet=SIM_SETS.some(x=>x[0]===t.dataset.v)?t.dataset.v:'media';store.set('simSet',simSet);render();return}
    if(a==='simgo0'){simStart(null);window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='simres'&&act.saved){simStart(act.saved);window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='simgo'){simGo(+t.dataset.i);return}
    if(a==='simagain'){simIntro();return}
    if(a==='simrev'){const g=games.find(x=>x.id===+t.dataset.g);if(g){act=null;openReview(g)}return}}
  if(a==='rivtab'){rivSt.tab=['clon','odds','tour'].includes(t.dataset.v)?t.dataset.v:'liga';rivSave();render();return}
  if(a==='tournew'){tourNew();tourQ=false;render();return}
  if(a==='tourgo'){tourPlay();return}
  if(a==='tourquit'){if(!tourQ){tourQ=true;render();return}tour=null;tourQ=false;tourSave();render();return}
  if(a==='tourclose'){tour=null;tourSave();render();return}
  if(a==='osel'){if(ODDSM[t.dataset.id]){rivSt.osel=t.dataset.id;rivSave();render()}return}
  if(a==='clsel'){rivSt.csel=t.dataset.id;rivSave();render();return}
  if(a==='cldel'){clones=clones.filter(c=>c.id!==t.dataset.id);saveClones();if(rivSt.csel===t.dataset.id){rivSt.csel=null;rivSave()}render();return}
  if(a==='clsite'){clUI.site=t.dataset.v==='chesscom'?'chesscom':'lichess';store.set('clSite',clUI.site);clUI.err='';render();return}
  if(a==='clgo'){cloneMake();return}
  if(a==='rivsel'){const R=RIVM[t.dataset.id];if(R){rivSt.sel=R.id;rivSave();render()}return}
  if(a==='rivgo'){newGame();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='rushf'){const p=PUZ.find(q=>q.id===+t.dataset.id||q.id===t.dataset.id);if(p){tab='reto';startEx({kind:'reto',list:[puzToEx(p)],puz:p,norate:true})}return}
  if(a==='liveundo'){undo();return}
  if(a==='snd'){snd=!snd;store.set('snd',snd);if(snd)sfx('move');render();return}
  if(a==='pgnnow'){copyText(pgnNow());return}
  if(a==='instgo'&&instEv){const ev=instEv;instEv=null;ev.prompt();ev.userChoice.then(c=>{if(c&&c.outcome==='accepted')store.set('instNo','x');render()},()=>render());return}
  if(a==='instno'){store.set('instNo',today());render();return}
  if(a==='eloset'){eloSet(+t.dataset.v);return}
  if(a==='elonum'){const v=+($('eloIn').value||0);if(!(v>=100&&v<=2800)){$('eloErr').hidden=false;$('eloErr').textContent='Escribe un número entre 100 y 2800.';return}eloSet(v);return}
  if(a==='eloskip'){coach.skip=true;eloUI=null;saveCoach();render();return}
  if(a==='eloadj'){eloUI='set';render();return}
  if(a==='elox'){eloUI=null;render();return}
  if(a==='elogo'){cancel();clk=null;act=null;tab='coach';setHash('entrenador');eloUI='set';render();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='repch'){repUI='choose';render();return}
  if(a==='repok'){repUI=null;render();return}
  if(a==='replist'){repUI=repUI==='list'?null:'list';render();return}
  if(a==='repsel'){repSel[t.dataset.g]=t.dataset.id||null;RMC={};saveRep();render();return}
  if(a==='reptrain'){startRepTrain(repToday());window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='repone'){const r=repById(t.dataset.id),i=+t.dataset.i;if(r){startRepTrain([{r,i,L:r.lines[i]}]);window.scrollTo({top:0,behavior:'smooth'})}return}
  if(a==='repnext'&&act&&act.type==='rep'){repLoad(act.i+1);return}
  if(a==='rephint'&&act&&act.type==='rep'&&act.st==='ask'){act.bad++;const em=uciMove(act.mv[act.k]);hint=em?{m:em}:null;act.msg=`Se juega <b>${em?san(em,legal()):''}</b>: la de la flecha.`;render();return}
  if(a==='bkfile'){bkDownload();return}
  if(a==='vb'||a==='vbint'){vbIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='amz'){amzIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='amz'){
    if(a==='amzx'||a==='amzquit'){cancel();startReto();return}
    if(a==='amzgo'){amzStart();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='amzcheck'){amzCheck();return}
    if(a==='amzun'&&act.st==='mark'){act.marks=act.marks.filter(x=>x.k!==t.dataset.k);srSay('Marca quitada.');render();return}
    if(a==='amzdef'){amzDef();return}
    if(a==='amzsol'&&act.st==='def'){act.st='sol';loadStart(act.list[act.i].fen);pc=act.me;render();return}
    if(a==='amznext'&&['res','defok','sol'].includes(act.st)){act.i++;if(act.i<act.list.length)amzLoad();else amzEnd();return}}
  if(act&&act.type==='vb'){
    if(a==='vbx'||a==='vbquit'){cancel();startReto();return}
    if(a==='vbm'){vbMode=VB_M.some(m=>m[0]===t.dataset.v)?t.dataset.v:'peligro';store.set('vbMode',vbMode);render();return}
    if(a==='vbgo'){vbStart();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='vbcheck'){vbCheck();return}
    if(a==='vbnext'&&act.shown){act.i++;vbLoad();return}
    if(a==='vbend'&&act.shown){vbEnd();return}}
  if(a==='vis'||a==='visint'){visIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='vis'){
    if(a==='visx'){cancel();startReto();return}
    if(a==='visl'){visL=+t.dataset.v||1;store.set('visL',visL);render();return}
    if(a==='visgo'){visStart();window.scrollTo({top:0,behavior:'smooth'});return}
    if(a==='visp'){visPick(t.dataset.v);return}
    if(a==='visno'){visPick(null);return}
    if(a==='visnext'){if(act.i+1<act.list.length){act.i++;act.shown=false;visLoad()}else visEnd();return}}
  if(a==='coord'||a==='coint'){coordIntro();window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='coord'){
    if(a==='coordx'){cancel();clearInterval(act.tm);startReto();return}
    if(a==='com'){coMode=t.dataset.v==='name'?'name':'find';store.set('coMode',coMode);render();return}
    if(a==='cos'){coSide=['w','b','r'].includes(t.dataset.v)?t.dataset.v:'w';store.set('coSide',coSide);if(coSide!=='r')pc=coSide;render();return}
    if(a==='cogo'){clearInterval(act.tm);coordStart();return}
    if(a==='coquit'){act.end=Date.now();coordEnd();return}
    if(a==='coopt'){coordPick(+t.dataset.v);return}}
  if(a==='ana'){startAna(over&&!act&&moves.length?fen0():null,over&&!act?moves.map(uci):[],null,pc);window.scrollTo({top:0,behavior:'smooth'});return}
  if(act&&act.type==='ana'){
    if(a==='anaback'){cancel();act=null;goPlay();return}
    if(a==='anap'){act.path=t.dataset.p?t.dataset.p.split('.').map(Number):[];anaSync();anaGo(act.path.length);return}
    if(a==='anaprom'){anaPromote();return}if(a==='anadel'){anaDelete();return}
    if(a==='anadraw'){act.draw=!act.draw;sel=-1;render();return}if(a==='anacol'){act.col=Math.max(0,Math.min(ANA_COL.length-1,+t.dataset.i||0));render();return}if(a==='anaclr'){const n=anaNode(act.path);if(n)n.sh=[];render();return}
    if(a==='anago'){anaGo(+t.dataset.i);return}if(a==='anago0'){anaGo(0);return}if(a==='anaprev'){anaGo(act.cur-1);return}if(a==='ananext'){anaGo(act.cur+1);return}if(a==='anaend'){anaGo(act.line.length);return}
    if(a==='analine'){const l=act.lines&&act.lines[+t.dataset.i],m=l&&uciMove(l.u);if(m)anaMove(m);return}
    if(a==='anaflip'){pc=pc==='w'?'b':'w';render();return}
    if(a==='anaeng'){anaEng=!anaEng;store.set('anaEng',anaEng);cancel();anaRun();return}
    if(a==='anafen'){copyText(toFenN(),'FEN copiado.','FEN de la posición');return}
    if(a==='anapgn'){copyText(anaPgnTree(),'PGN copiado, con las variantes.','El análisis en PGN');return}
    if(a==='anaplay'){playFrom(toFenN(),T,'el tablero de análisis');return}
    if(a==='anaset'){e.preventDefault();act.setup=!act.setup;render();return}
    if(a==='anaload'){anaLoad(($('anaIn')||{}).value);return}
    if(a==='ana0'){startAna(null,[],0,'w');return}}
  if(a==='rvana'&&act&&act.type==='review'){const g=act.g;startAna(g.start,g.moves,act.sel,g.pc);window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='ejana'&&act&&act.type==='ej'){startAna(fen0(),moves.map(uci),moves.length,pc);window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='stf'){stF=t.dataset.v;store.set('stF',stF);render();return}
  if(a==='logall'){logUI=!logUI;render();return}
  if(a==='trfgo'){trfMake();return}
  if(a==='trfbig'){trf.big=!trf.big;render();return}
  if(a==='trfcopy'){copyText(trf.link,'Enlace copiado. Envíatelo y ábrelo en el otro dispositivo.','Tu enlace');return}
  if(a==='trfshare'){navigator.share({title:'Mi progreso en Cheesmaster',text:'Ábrelo en el otro dispositivo para cargar mi progreso de Cheesmaster.',url:trf.link}).catch(()=>{});return}
  if(a==='trfyes'&&trfIn){const o=trfIn;trfIn=null;trfShow();bkRestore(o);return}
  if(a==='trfno'){trfIn=null;trfShow();return}
  if(a==='impopen'){impUI.open=true;impUI.msg='';impUI.err='';render();const el=$('impUser');if(el)el.focus();return}
  if(a==='impclose'){impUI.open=false;render();return}
  if(a==='impsite'){imp.site=t.dataset.v;impUI.err='';impUI.msg='';saveImp();render();return}
  if(a==='impme'){imp.me=t.dataset.v;saveImp();render();return}
  if(a==='impgo'){impRun();return}
  if(a==='bkcode'){bkCode().then(c=>{copyText(c,'Código copiado. Pégalo en una nota o envíatelo para guardarlo.','Tu copia de seguridad');store.set('bkLast',today());render()});return}
  if(a==='bkrest'){bk.mode='restore';bk.err='';render();return}
  if(a==='bkx'){bk={mode:null,text:'',err:'',pend:null,busy:false};render();return}
  if(a==='bkpick'){$('bkFile').value='';$('bkFile').click();return}
  if(a==='bkgo'){bkLoad(bk.text);return}
  if(a==='bkyes'&&bk.pend){bkRestore(bk.pend);return}
  if(a==='wipe'){bk={mode:'wipe',text:'',err:'',pend:null,busy:false};render();return}
  if(a==='wipeyes'){for(const k of bkKeys())localStorage.removeItem(k);bkDone=true;location.reload();return}
  if(a==='mvrev'){const g=games[0];if(g){openReview(g);reviewGo(+t.dataset.ply);window.scrollTo({top:0,behavior:'smooth'})}return}
  if(a==='rot'){duoRot=!duoRot;store.set('duoRot',duoRot);render();return}
  if(a==='hoy'){hoyShow(false);rpgShow(false);hoyGo(t.dataset.k);return}
  if(a==='hoymin'){hoyMin=+t.dataset.v;store.set('hoyMin',hoyMin);render();return}
  if(a==='hoygo'){hoyShow(true);return}
  if(a==='hoyclose'){hoyShow(false);return}
  if(a==='fromhere'&&act&&act.type==='rep'){playFrom(toFen(),pc,'tu repertorio');return}
  if(a==='fromhere'&&act&&act.type==='ej'){const L=act.kind==='reto'?'este desafío':act.kind==='repaso'?'tu error':'el ejercicio';playFrom(toFen(),pc,L);return}
  if(a==='rvplay'&&act&&act.type==='review'){playFrom(toFen(),act.g.pc,'tu partida');return}
  if(a==='fenw'||a==='fenb'){const f=$('fenIn').value.trim(),err=fenError(f);$('fenErr').hidden=!err;$('fenErr').textContent=err||'';if(!err)playFrom(f,a==='fenw'?'w':'b','tu FEN');return}
  if(a==='pgnclose'){$('pgnDlg').hidden=true;return}
  if(a==='pgn'&&act&&act.type==='review'){const g=act.g;copyText(pgnOf(g.start,g.moves,g.res,g.pc,g.opp,g.date,g.tc,g.names,g.src?[SRCN[g.src],g.url||SRCN[g.src]]:null));return}
  if(a==='coach'){cancel();act=null;tab='coach';setHash('entrenador');render();return}
  if(a==='auto'){if(coach.elo==null)return;coach.auto=!coach.auto;saveCoach();
    if(coach.auto){if(game&&!over&&!act&&moves.length>game.base)toast('Desde la próxima partida, la máquina jugará a tu Elo.');else{prof=nearestProf(coach.elo);saveCfg()}}render();return}
  if(a==='deck'){startDeck(act&&act.type==='review'?act.g.id:0);window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='openg'){const g=games.find(g=>String(g.id)===t.dataset.g);if(g){openReview(g);window.scrollTo({top:0,behavior:'smooth'})}return}
  if(a==='plan'){const s=plan()[+t.dataset.i];if(!s)return;window.scrollTo({top:0,behavior:'smooth'});
    if(s.a==='play')newGame();else if(s.a==='openg'){const g=games.find(g=>g.id===s.g);if(g)openReview(g)}else if(s.a==='deck')startDeck();else if(s.a==='rep')startRepTrain(repToday());
    else if(s.a==='deckplay'){const d=coach.deck[0];if(d)playFrom(d.fen,d.fen.split(' ')[1],'tu último error')}else if(s.a==='topic')startTopic(s.lv,s.tp);else if(s.a==='retoth'){retoTh=s.th;store.set('retoTh',retoTh);startReto()}else if(s.a==='playlv'){prof=s.i;saveCfg();newGame()}return}
  if(act&&act.type==='review'&&a&&a.startsWith('why')){
    if(a==='why'){const W=whyOf(act.g,act.sel);if(W&&W.ucis.length){act.why={mv:W.ucis,k:0,from:W.from};reviewPos();render();whyPlay();const fr=document.querySelector('.frame');if(fr&&!stickyBoard()&&(fr.getBoundingClientRect().top<0||fr.getBoundingClientRect().bottom>innerHeight))fr.scrollIntoView({behavior:'smooth',block:'start'})}}
    else if(a==='whyx'){whyStop();reviewPos();render()}
    else if(act.why){clearTimeout(act.why.tm);whyStep(a==='whyn'?1:-1)}
    return}
  if(act&&act.type==='review'&&(a==='rverrp'||a==='rverrn')){const E=errPlies(act.g),q=a==='rverrp'?E.filter(e=>e<act.sel).pop():E.find(e=>e>act.sel);
    if(q){act.em=true;reviewGo(q);const it=act.g.an.cls[q-1];srSay(`Fallo ${E.indexOf(q)+1} de ${E.length}. ${CL[it.c][0]}: ${act.g.sans[q-1]}.`)}return}
  if(act&&act.type==='review'){if(a==='rv0')reviewGo(0);if(a==='rvp')reviewGo(act.sel-1);if(a==='rvn')reviewGo(act.sel+1);if(a==='rvN')reviewGo(act.g.moves.length);return}
  if(!act)return;
  if(act.type==='line'){
    if(a==='arrow'){const ex=lineExpected();if(ex){hint={m:ex};render()}}
    if(a==='again')startLine(act.li,act.back);
    if(a==='nextline'){const tp=topicOf(act.back[0],act.back[1]);const nx=tp.les.find(t=>!doneLines[t]);if(nx)startLine(lineIdx(nx),act.back)}
    if(a==='totopic'){startTopic(act.back[0],act.back[1]);return}
    if(a==='free'){act=null;tab='play';gameExam=0;hint=null;setHash('');game=newRecord(PROF[prof].elo,toFen(),moves.length);render();if(!over&&T!==pc)engineMove()}
    return}
  if(act.type==='ej'){const ex=act.list[act.i];
    if(a==='hint'&&act.st==='ask'){act.hinted=true;const m=act.alt?null:uciMove(ex.sol[act.k*2]);if(m)hint={m,only:act.kind==='reto'||act.kind==='est'||act.kind==='trp'};render()}
    if(a==='show')exShow();
    if(a==='next')exLoad(act.i+1);
    if(a&&a.startsWith('goto'))exLoad(+a.slice(4));
    if(a==='retry')exLoad(act.i);
    if(a==='nextreto')startReto();
    if(a==='finish'){act.st='result';const ok=act.res.filter(r=>r===true).length;if(ok>=act.min){const e=prog.ex[act.level]||{};e.p=1;prog.ex[act.level]=e;saveProg()}render()}
    if(a==='examagain')startExam(act.level);
    if(a==='examgame')newGame(act.level);
    return}
  if(act.type==='prac'&&a==='retry')startTopic(act.level,act.topic)});
if(/[?&]test\b/.test(location.search))window.__cm={x:s=>eval(s),ses:()=>ses?{i:ses.i,n:ses.steps.length,k:ses.steps.map(s=>s.k),hit:ses.steps[ses.i]&&ses.steps[ses.i].hit,done:ses.done,act:act&&act.type}:null,val:()=>act&&act.type==='val'?{st:act.st,i:act.i,n:act.list&&act.list.length,pts:act.pts,band:act.list&&act.list[act.i]?valBand(act.list[act.i][1]):null,rec:valRec}:null,wrap:()=>({open:!!($('wrapDlg')&&!$('wrapDlg').hidden),i:wrapI,keys:(wrapS||wrapData()).map(x=>x.k),cur:wrapS&&wrapS[wrapI]&&{big:wrapS[wrapI].big,t:wrapS[wrapI].t,s:wrapS[wrapI].s},share:wrapShareText()}),cmb:()=>act&&act.type==='cmb'?{st:act.st,pts:act.pts,bad:act.bad,i:act.i,n:act.list&&act.list.length,left:act.st==='run'?cmbLeft():0,cur:act.cur&&{gs:act.cur.gs,bs:act.cur.bs,left:act.cur.left},ans:act.ans,rec:cmbRec,gm:act.list&&act.list.filter(x=>x.gm).length}:null,cmbEnd:()=>cmbEnd(),hist:()=>({act:act&&act.type,game:game&&game.hist,riv:game&&game.riv,fen:game&&game.start,pc,he:game&&game.histEnd,best:histB,prof:gameProf()}),tour:()=>tour&&{round:tour.round,done:tour.done,place:tour.place,p:tour.p.map(x=>({id:x.id,n:x.n,elo:x.elo,pts:x.pts,opp:x.opp,cols:x.cols})),pairs:tour.pairs,game:game&&game.tour,te:game&&game.tourEnd,h:tourH},expl:()=>act&&act.type==='exp'?(()=>{const I=expIndex(act.col),k=key();return{col:act.col,line:act.line.slice(),n:I.n,add:I.add,here:I.N.get(k)||null,next:I.E.get(k)||null,sf:act.sf&&{san:act.sf.san,wait:act.sf.wait},ui:expUI,expG:expG.length}})():null,odds:()=>({sel:oddsSel().id,fen:game&&game.start,odds:game&&game.odds,riv:game&&game.riv,st:ODDS_R.map(r=>rivRec(r).w),prof:gameProf()}),simForce:(i,why)=>{simFinish(i,why);simSave();render()},sim:()=>act&&act.type==='sim'?{st:act.st,cur:act.cur,boards:act.boards&&act.boards.map(b=>({rid:b.rid,n:b.mv.length,st:b.st,res:b.res,why:b.why})),q:simQ.slice(),busy:simBusy}:null,ant:()=>({on:ant,wait:antWait,msg:antMsg,st:game&&game.ant,rec:antRec,clk:!!clk}),clon:()=>({me:myClone()&&{elo:meClone.elo,ng:meClone.ng,sty:meClone.sty,tr:meClone.tr,op:meClone.op,err:meClone.err,nk:Object.keys(meClone.tree).length},list:clones.map(c=>({id:c.id,n:c.n,elo:c.elo,ng:c.ng,sty:c.sty,tr:c.tr,nk:Object.keys(c.tree).length})),sel:cloneSel()&&cloneSel().id,ui:clUI,game:game&&game.riv}),ana2:()=>act&&act.type==='ana'?{path:act.path.slice(),line:act.line.slice(),cur:act.cur,tree:JSON.parse(JSON.stringify(act.tree)),draw:act.draw,col:act.col,pgn:anaPgnTree()}:null,vb:()=>act&&act.type==='vb'?{st:act.st,mode:act.mode,i:act.i,n:act.list&&act.list.length,shown:act.shown,ans:act.list&&act.list[act.i]?act.list[act.i].ans:null,marks:act.marks,found:act.found,wrong:act.wrong,r:act.r,pct:act.pct,ok:act.ok,miss:act.miss,bad:act.bad}:null,riv:()=>({on:rivOn,sel:rivSel().id,st:rivSt,game:game&&game.riv,msg:rivMsg&&rivMsg.t,end:game&&game.rivEnd,prof:gameProf()}),rivForce:res=>{for(const u of['e2e4','e7e5']){const m=uciMove(u);if(m)applyMove(m)}over=res==='w'?'¡Jaque mate! Has ganado.':res==='l'?'Jaque mate. Gana la máquina.':'Tablas por triple repetición.';recordGame();render()},rivUnlock:n=>{RIV.slice(0,n).forEach(R=>rivSt.r[R.id]={w:1,d:0,l:0,c:0});rivSave();render()},retoId:id=>{const p=PUZ[id];tab='reto';startEx({kind:'reto',list:[puzToEx(p)],puz:p,norate:true});render()},exSt:()=>act&&{st:act.st,altOk:act.altOk,k:act.k,tries:act.tries,ok1:act.list&&act.list[act.i]&&act.list[act.i].ok1},puzN:()=>PUZ.length,puzAlt:()=>PUZ.filter(p=>p.ok1).map(p=>[p.id,p.th.join(' '),p.sol.length,p.ok1.join(' '),p.sol.join(' ')]),caps:()=>({op:$('capOp').hidden?null:$('capOp').textContent+'|'+($('capOp').querySelector('.tray')||{}).ariaLabel,me:$('capMe').hidden?null:$('capMe').textContent+'|'+($('capMe').querySelector('.tray')||{}).ariaLabel,nop:$('capOp').querySelectorAll('.pc').length,nme:$('capMe').querySelectorAll('.pc').length}),vis:()=>act&&act.type==='vis'?{st:act.st,i:act.i,n:act.list&&act.list.length,ok:act.ok,ans:act.ans,opts:act.opts&&act.opts.map(o=>o.u+'='+o.s),txt:act.txt,hid:act.hid,shown:!!act.shown,fen:toFen(),pc,L:act.L&&act.L.n,rec:act.rec}:null,visRec:()=>visRec,visCheck:()=>VIS_LV.map(L=>{const P=PUZ.filter(p=>p.sol.length>=L.h);let bad=0,few=0;for(const p of P){const all=[p.om,...p.sol],o=visOpts(p.fen,all.slice(0,L.h),all[L.h]);if(!o)bad++;else if(o.opts.length<4)few++}return[P.length,bad,few]}),trf:()=>({st:trf.st,link:trf.link,qr:!!trf.qr,ess:trf.ess,inc:!!trfIn}),trfMake:()=>trfMake(),co:()=>act&&act.type==='coord'?{st:act.st,mode:act.mode,side:act.side,score:act.score,miss:act.miss,target:act.target!=null?sqn(act.target):null,opts:act.opts&&act.opts.map(sqn),rec:act.rec,pc}:null,coRec:()=>coRec,coEnd:()=>{if(act&&act.type==='coord'){act.end=Date.now();coordEnd()}},ana:()=>act&&act.type==='ana'?{cur:act.cur,n:act.line.length,line:act.line.slice(),lines:act.lines&&act.lines.map(l=>[l.u,l.s]),d:act.d,err:act.err,fen:toFenN(),pc}:null,anaStart:(f,l,c)=>startAna(f,l,c),log:{p:()=>logP,check:()=>logCheck(true),list:()=>LOGROS.map(L=>[L[0],logCur(L),L[5]])},imp:{run:()=>impRun(),ui:()=>impUI,set:o=>Object.assign(imp,o),split:t=>pgnSplit(t),toks:t=>pgnToks(t)},gm:()=>act&&act.type==='gm'?{st:act.st,p:act.p,n:act.n,N:act.N,pts:act.pts,max:act.max,hit:act.hit,exp:act.G&&act.G.mv[act.p],fb:act.fb&&{p:act.fb.p,lab:act.fb.lab,same:act.fb.same,key:act.fb.key,sanG:act.fb.sanG,sanM:act.fb.sanM},pct:act.pct,busy}:null,gmStart:id=>startGm(id),gmP:()=>gmP,GM:()=>GM.map(g=>({id:g.id,an:Object.keys(g.an).length,from:g.from,n:g.mv.length})),fin:()=>act&&act.type==='fin'?{id:act.id,pi:act.pi,st:act.st,n:act.n,err:act.err,hints:act.hints,stars:act.stars,msg:act.msg,undo:act.undo,pend:act.pend&&uci(act.pend),hint:hint&&uci(hint.m),busy,sf:sfState}:null,finP:()=>finP,finStart:(id,pi)=>startFin(id,pi),FIN:()=>FIN,eloPrev:o=>eloPreview(o),gameElo:()=>game&&game.eloRes,inst:()=>({onPages,standalone:standalone(),ev:!!instEv,card:instCard()}),rep:()=>act&&act.type==='rep'?{st:act.st,k:act.k,mv:act.mv,bad:act.bad,learn:act.x.learn,i:act.i,n:act.list.length}:null,repSel:()=>repSel,repProg:()=>repProg,gameRep:()=>game&&game.rep,rush:()=>act&&act.rush&&Object.assign({st:act.st,sol:act.list[act.i].sol,left:RUSH_MS-(Date.now()-act.rush.t0)},act.rush),rushT0:ms=>{if(act&&act.rush)act.rush.t0=Date.now()-RUSH_MS+ms},rec:()=>rushRec,bk:{code:()=>bkCode(),parse:t=>bkParse(t),data:l=>bkData(l)},hoy:()=>(hoyGet(),{hoy,racha,frac:hoyFrac(),st:hoy.goals.map(goalSt)}),clk:()=>clk&&{w:clkRem('w'),b:clkRem('b'),run:clk.run},setClk:(c,ms)=>{if(clk){clk[c]=ms+(clk.run===c?Date.now()-clk.last:0)}},puz:i=>{tab='reto';startEx({kind:'reto',list:[puzToEx(PUZ[i])],puz:PUZ[i],daily:false})},npuz:()=>PUZ.length,fenPlay:(f,c)=>{cancel();tab='play';act=null;gameExam=0;loadStart(f);pc=c||T;liveMsg=null;livePre=null;game=newRecord(PROF[prof].elo,f,0);render();if(T!==pc)engineMove();else livePreStart()},state:()=>({tab,act:act&&act.type,kind:act&&act.kind,st:act&&act.st,promo:!!promo}),lv:()=>LEVELS.map(l=>({n:l.n,t:l.temas.map(t=>({id:t.id,tipo:t.tipo,n:t.ej?t.ej.length:t.les?t.les.length:1}))})),wth:()=>Object.entries(WTH).map(([k,v])=>[k,v.ruta,v.ruta?!!topicOf(v.ruta[0],v.ruta[1]):null]),exp:()=>act&&act.type==='line'?(lineExpected()?uci(lineExpected()):null):act&&act.type==='ej'?act.list[act.i].sol[act.k*2]:null,legal:()=>legal().map(uci),over:()=>over,busy:()=>busy,turn:()=>T===pc,coach:()=>coach,games:()=>games,inject:g=>{games.unshift(g);saveGames()},review:i=>openReview(games[i]),act:()=>act,tab:()=>tab,pst:()=>pst,prog:()=>prog,fen:()=>toFen(),uci:u=>{const m=uciMove(u);if(m)userMove(m);return !!m}};
document.addEventListener('keydown',e=>{if(rpgMod){if(e.key==='Escape'){e.preventDefault();rpgModalClose();return}if(e.key==='Tab'){const B=[...document.querySelectorAll('#lvDlg .btn')];if(B.length){e.preventDefault();const i=B.indexOf(document.activeElement);B[(i+(e.shiftKey?-1:1)+B.length)%B.length].focus()}return}return}
  {const sqB=e.target.closest&&e.target.closest('#board [data-sq]');if(sqB&&/^Arrow(Up|Down|Left|Right)$/.test(e.key)){e.preventDefault();const fl=boardBottom()==='b',sq=+sqB.dataset.sq,di=fl?63-sq:sq,r=(di>>3)+(e.key==='ArrowDown')-(e.key==='ArrowUp'),c=(di&7)+(e.key==='ArrowRight')-(e.key==='ArrowLeft');if(r<0||r>7||c<0||c>7)return;const ns=fl?63-(r*8+c):r*8+c;bFoc=ns;for(const b of $('board').querySelectorAll('[data-sq]'))b.tabIndex=+b.dataset.sq===ns?0:-1;const t=$('board').querySelector(`[data-sq="${ns}"]`);if(t)t.focus();return}}
  if(aboutUI.open&&e.key==='Escape'){aboutShow(false);return}if(casaUI.open&&e.key==='Escape'){casaShow(false);return}if(rpgUI.open&&e.key==='Escape'){rpgShow(false);return}if(hoyOpen&&e.key==='Escape'){hoyShow(false);return}if(!e.target.closest('input,textarea')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&cmbKey(e.key)){e.preventDefault();return}if(act&&act.type==='ana'&&!e.target.closest('input,textarea')){if(e.key==='ArrowLeft'){anaGo(act.cur-1);e.preventDefault();return}if(e.key==='ArrowRight'){anaGo(act.cur+1);e.preventDefault();return}}if(act&&act.type==='review'&&!e.target.closest('input,textarea')){if(e.key==='ArrowLeft'){reviewGo(act.sel-1);e.preventDefault()}if(e.key==='ArrowRight'){reviewGo(act.sel+1);e.preventDefault()}}});
if(/^#p=[01]/.test(location.hash)){const c=location.hash.slice(3);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}trfReceive(c)}
$('board').addEventListener('focusin',e=>{const b=e.target.closest('[data-sq]');if(b)bFoc=+b.dataset.sq});$('board').setAttribute('role','group');$('board').setAttribute('aria-label','Tablero de ajedrez. Usa las flechas para moverte por las casillas e Intro para elegir.');
const H=location.hash;
if(H==='#ruta'||H==='#aprender'){loadStart();tab='ruta';rutaV='niv';render()}
else if(H==='#finales'){loadStart();tab='ruta';rutaV='fin';render()}
else if(H==='#estructuras'){loadStart();tab='ruta';rutaV='estr';render()}
else if(H==='#adivina')gmList();
else if(H==='#analisis')startAna(null,[],0,'w');
else if(H==='#coordenadas')coordIntro();
else if(H==='#ciegas')visIntro();
else if(H==='#vision')vbIntro();
else if(H==='#amenazas')amzIntro();
else if(H==='#simultaneas')simIntro();
else if(H==='#aperturas')startExp();
else if(H==='#historia')histList();
else if(H==='#cualesmejor')cmbIntro();
else if(H==='#valoracion')valIntro();
else if(H==='#desafios'){loadStart();startReto()}
else if(H==='#entrenador'){loadStart();tab='coach';render()}
else if(H==='#personaje'){loadStart();render();rpgShow(true)}
else if(H==='#mazmorra'){loadStart();startMaz()}
else if(H==='#trampas'){loadStart();tab='reto';trpUI=true;render()}
else if(H==='#estudios'){loadStart();tab='reto';estUI=true;render()}
else if(H==='#torneo'){loadStart();render();casaShow(true)}
else if(H==='#sesion'){loadStart();tab='coach';render();sesStart()}
else if(H==='#resumen'){loadStart();tab='coach';render();wrapOpen()}
else goPlay();
// Stockfish (más de 1 MB) se descarga cuando la página ya se ve y el navegador está libre, o antes si algo lo necesita
function sfBoot(){if(sfBoot.on)return;sfBoot.on=true;sfLoad(0)}
addEventListener('load',()=>{window.requestIdleCallback?requestIdleCallback(sfBoot,{timeout:2000}):setTimeout(sfBoot,300)},{once:true});
if(document.readyState==='complete')setTimeout(sfBoot,300);
}
