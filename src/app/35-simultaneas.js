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
