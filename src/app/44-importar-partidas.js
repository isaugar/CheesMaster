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

