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
