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
