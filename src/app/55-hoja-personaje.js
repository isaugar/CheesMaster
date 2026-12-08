// ---------- hoja del personaje ----------
let rpgUI={open:false,tab:'cas',eq:'tab',ret:null};
const RPG_AB={tac:'TÁC',calc:'CÁL',vis:'VIS',juic:'JUI',aper:'APE',fin:'FIN'};
function rpgDay(d){const t=dnum(today()),x=dnum(d);return x===t?'hoy':x===t-1?'ayer':fmtD(d).replace(/ de \d{4}$/,'')}
function rpgCard(){
  const P=rpgLv(),t=rpgUI.tab;
  let x=`<div class="rpgh">${rpgEmb(P.lv,60)}<div class="rpgw"><h2 id="rpgT">Tu personaje</h2><label class="vh" for="rpgName">Nombre de tu personaje</label><input id="rpgName" class="rpgnm" maxlength="20" placeholder="Ponle nombre" autocomplete="off" spellcheck="false"><p class="rpgt"><b>Nivel ${P.lv}</b> · ${rpgTitle()}</p></div><button class="xbtn" data-a="rpgclose" aria-label="Cerrar">✕</button></div>
    <div class="xpb" role="progressbar" aria-label="Experiencia para el nivel ${Math.min(RPG_MAX,P.lv+1)}" aria-valuemin="0" aria-valuemax="${P.need||1}" aria-valuenow="${P.need?P.in:1}"><i style="width:${(100*P.f).toFixed(1)}%"></i></div>
    <p class="xpl">${P.lv<RPG_MAX?`<span>${fmtN(P.in)} / ${fmtN(P.need)} XP</span><span>${fmtN(rpg.xp)} XP en total</span>`:`<span>Nivel máximo</span><span>${fmtN(rpg.xp)} XP en total</span>`}</p>
    <div class="seg rpgtabs" role="group" aria-label="Secciones">${[['cas','Castillo'],['ficha','Ficha'],['mis','Misiones'],['eq','Equipo'],['gri','Grimorio']].map(([k,l])=>`<button data-a="rpgtab" data-v="${k}" class="${t===k?'on':''}" aria-pressed="${t===k}">${l}</button>`).join('')}</div>`;
  if(t==='cas')x+=casTab();
  else if(t==='ficha'){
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
      <p class="sub" style="margin-top:6px">${hoy.done?'¡Todas cumplidas! Mañana, más.':`Si las cumples todas, ${RPG_MALL} XP más y un día más de racha.`}</p>${rpgWeekRow()}${rkLine()}${ligCard()}`}
  else if(t==='gri')x+=griTab();
  else{
    const k=rpgUI.eq,L=rwList(k),cur=k==='tit'?rpg.eq.tit:rwFind(k,rpg.eq[k]).id,B='r..k.pp..N..P..K'.split('');
    x+=`<div class="rpgpv"><div class="rpgfr"><div class="rpgmb" aria-hidden="true">${B.map((p,i)=>`<i class="${((i>>2)+(i&3))&1?'d':''}">${p!=='.'?glyph(p):''}</i>`).join('')}</div></div><div><p class="rpgt"><b>${rpg.name?rpg.name.replace(/[<>&"]/g,''):'Tú'}</b></p><p class="sub">${rpgTitle()}</p><p class="sub">${['tab','pcs','frm'].map(q=>`${RWK[q]}: ${rwFind(q,rpg.eq[q]).n.toLowerCase()}`).join(' · ')}</p></div></div>
      <div class="seg" id="segEq" role="group" aria-label="Qué equipar">${Object.entries(RWK).map(([q,l])=>`<button data-a="rpgeqt" data-v="${q}" class="${k===q?'on':''}" aria-pressed="${k===q}">${l}</button>`).join('')}</div>
      <div class="rwg">${L.map(it=>{const has=rpgHas(it),on=it.id===cur,req=it.maz?'Conquista la Mazmorra':it.reg?`Jefe ${regDe(REG[it.reg-1])}`:`Nivel ${it.lv}`;
        return `<button class="rwi${on?' on':''}${has?'':' lock'}" data-a="rpgeq" data-k="${k}" data-v="${it.id}" aria-pressed="${on}"${has?'':' aria-disabled="true"'}>${rwSw(k,it)}<span class="rwn">${it.n}<small>${on?'Equipado':has?(it.maz?'Mazmorra':it.reg?REG[it.reg-1].c:'Disponible'):ico('lock','mut')+' '+req}</small></span></button>`}).join('')}</div>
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
