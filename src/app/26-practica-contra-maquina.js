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

