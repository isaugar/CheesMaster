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
