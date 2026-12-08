// ---------- guardado ----------
const store={get(k,d){try{const v=localStorage.getItem('cm-'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('cm-'+k,JSON.stringify(v))}catch(e){if(!store.full){store.full=1;setTimeout(()=>{try{toast('No queda espacio en este navegador para guardar tu progreso. Haz una copia de seguridad y borra partidas antiguas.')}catch(e2){}},0)}}}};
// La app abierta en dos sitios a la vez (dos pestañas, o la app instalada y el navegador): cada una guarda lo suyo y la
// última pisaría lo que hiciste en la otra (monedas, partidas, progreso). Si la otra guarda algo, esta se pone al día
// al volver a ella (recargando, sin guardar encima) o, si estás mirando las dos, te avisa.
let storeStale=false;
function storeResync(){storeStale=false;try{bkDone=true}catch(e){}location.reload()}
addEventListener('storage',e=>{if(!e.key||!e.key.startsWith('cm-')||e.storageArea!==localStorage)return;if(/[?&]test\b/.test(location.search)&&!window.__cmMulti)return;
  if(!storeStale){storeStale=true;if(!document.hidden)try{toast('Has usado Ajedraco en otra ventana: al volver aquí se pondrá al día.')}catch(e2){}}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&storeStale)storeResync()});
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

let prof=6,sf=null,sfState='loading',sfCur=null,sfQueue=null,sfLimit=-1,sfWait=null,lt=0,cfgPc=/[?&]test\b/.test(location.search)?'w':'r';// color: al azar si no eliges (las pruebas, blancas)
const OLD=[600,900,1100,1320,1500,1700,1900,2100,2300,2500,2800,3190];
const near=e=>PROF.reduce((b,x,i)=>Math.abs(x.elo-e)<Math.abs(PROF[b].elo-e)?i:b,0);
try{const e=store.get('profElo',null);if(e!=null)prof=near(+e);else{const p=localStorage.getItem('ajedrez-perfil');if(p!==null&&OLD[+p])prof=near(OLD[+p]);else if(!/[?&]test\b/.test(location.search)&&!localStorage.getItem('cm-games')&&!localStorage.getItem('cm-coach'))prof=near(800)}}catch(e){prof=6}
let pc='w',moves=[],keys=[],sel=-1,hint=null,busy=false,over=null,evalW=0,promo=null,reqId=0,pending=null,worker=null;
try{const s=JSON.parse(localStorage.getItem('ajedrez-cfg')||'{}');if(s.pc==='w'||s.pc==='b'||s.pc==='r'){cfgPc=s.pc;
  // antes de la v2, «blancas» era lo predeterminado: pasa a «al azar» (si de verdad eliges blancas, se guarda con v2 y se respeta)
  if(!s.v&&s.pc==='w'&&!/[?&]test\b/.test(location.search))cfgPc='r';pc=cfgPc==='b'?'b':'w'}}catch(e){}
function saveCfg(){store.set('profElo',PROF[prof].elo);try{localStorage.setItem('ajedrez-cfg',JSON.stringify({pc:cfgPc,v:2}))}catch(e){}}
let tab='play',act=null,gameExam=0,examProf=0;

