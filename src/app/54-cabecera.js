// ---------- cabecera: tu nivel ----------
function lvPill(){
  const e=$('lvPill');if(!e)return;e.hidden=!rpgOn||!rpg;if(e.hidden)return;const P=rpgLv(),C=2*Math.PI*15;
  const h=`<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="rb"/>${P.f>0?`<circle cx="18" cy="18" r="15" class="rf" stroke-dasharray="${(C*P.f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 18 18)"/>`:''}</svg><b class="pn ph">${casHead(24)}</b><span>nivel ${P.lv}</span>${casChestOk()?'<i class="pdot" aria-hidden="true"></i>':''}<span class="vh">: tu personaje y tu castillo, ${rpgTitle()}.${casChestOk()?' Tienes el cofre del día sin abrir.':''} ${P.lv<RPG_MAX?`${fmtN(P.in)} de ${fmtN(P.need)} puntos de experiencia para el nivel ${P.lv+1}.`:'Nivel máximo.'}</span>`;
  if(h!==e.dataset.h){e.innerHTML=h;e.dataset.h=h}}
