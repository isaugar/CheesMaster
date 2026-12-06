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

