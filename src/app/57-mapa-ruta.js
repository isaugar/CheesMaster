// ---------- mapa de la Ruta: cinco regiones ----------
const REG_P=[[13,79],[34,47],[54,75],[73,42],[89,16]];
function regMap(rec){
  const W=340,H=220,pt=REG_P.map(([x,y])=>[x*W/100,y*H/100]),f=p=>p.map(v=>v.toFixed(1)).join(',');
  const seg=i=>{const p0=pt[i-1]||pt[i],p1=pt[i],p2=pt[i+1],p3=pt[i+2]||p2;return `C${f([p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6])} ${f([p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6])} ${f(p2)}`};
  let all='M'+f(pt[0]),dn='M'+f(pt[0]);for(let i=0;i<pt.length-1;i++){all+=seg(i);if(i<rec-1)dn+=seg(i)}
  const tree=(x,y,s)=>`<path d="M${x} ${y-14*s}l${7*s} ${11*s}h-${3*s}l${5*s} ${8*s}h-${18*s}l${5*s} -${8*s}h-${3*s}z" class="mt"/><rect x="${x-1.2*s}" y="${y+5*s}" width="${2.4*s}" height="${4*s}" class="mtk"/>`;
  const svg=`<svg class="rmsvg" viewBox="0 0 ${W} ${H}" aria-hidden="true" preserveAspectRatio="none">
    <defs><clipPath id="rmclip"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs><rect width="${W}" height="${H}" rx="16" class="mbg"/><g clip-path="url(#rmclip)">
    <path d="M0 ${H}V176Q34 156 74 168T150 182Q132 204 110 ${H}Z" class="mg"/><path d="M0 ${H}V196Q50 182 96 198T168 ${H}Z" class="mg2"/>
    ${tree(62,92,1)}${tree(80,76,1.2)}${tree(150,92,.9)}${tree(166,80,1.1)}${tree(136,68,.8)}
    <path d="M150 ${H}l14-30 10 8 12-22 14 26 8-6 16 24Z" class="mr"/><path d="M196 ${H}l10-16 9 6 9-12 12 22Z" class="mr2"/>
    <path d="M268 118v-26h6v6h5v-6h6v6h5v-6h6v26Z" class="mc"/><path d="M279 92v-10h12v10" class="mc"/><path d="M285 82v-8l7 3-7 3" class="mcf"/>
    <path d="M238 70 296 2 ${W} 52V70Z" class="mm"/><path d="M286 14 296 2 306 14l-5 4-5-5-5 6Z" class="ms"/>
    </g><path d="${all}" class="mp"/><path d="${dn}" class="mpd"/></svg>`;
  const nodes=REG.map((J,i)=>{const lv=LEVELS.find(l=>l.n===J.n);if(!lv)return'';const s=levelStats(lv),w=rpg&&rpg.jefes[J.n],cur=J.n===rec&&!w,boss=s.examOk&&!w;
    const fly=J.n===rec&&rpgOn&&casStage()?`<span class="rdrag" aria-hidden="true">${casDragon(24,false,true,petLook())}</span>`:'';
    return `<button class="rnode${w?' won':''}${cur?' cur':''}${boss?' boss':''}" style="left:${REG_P[i][0]}%;top:${REG_P[i][1]}%" data-a="regto" data-v="${J.n}">${fly}<span class="rn" aria-hidden="true">${w?'⚑':J.n}</span><span class="rl">${J.c}</span><span class="vh">: región ${J.n}, ${J.nm}${w?', conquistada':cur?', estás aquí':boss?', jefe esperando':''}</span>${boss?'<i class="rbadge" aria-hidden="true">⚔</i>':''}</button>`}).join('');
  return `<div class="rmapv">${svg}${nodes}</div>`}
function jefeBox(lv,s){
  const J=REG[lv.n-1],R=J&&RIVM[J.jefe];if(!R)return'';const w=rpg&&rpg.jefes[J.n],f=RIV_F[R.id],rk=J.rw[0],ri=RWD[rk].find(x=>x.id===J.rw[1]);
  const tr=typeof casTr==='function'&&casTr(J.n),rw=`título «${J.tit[rpgGi()]}»${ri?`, ${RWK[rk].toLowerCase()} ${ri.n}`:''}, ${RPG_JEFE} XP${tr?` y, para tu castillo, el tesoro: ${tr.n.toLowerCase()} y ${CAS_TRM(J.n)} monedas`:''}`;
  return `<div class="jefe${w?' won':''}">${rivAv(R,'')}<div class="jt"><p class="lab">${f?'Jefa':'Jefe'} de la región</p><b>${R.n} · ${R.elo} Elo</b><small>${w?`Conquistada el ${fmtD(w)}. Recompensa: ${rw}.`:s.examOk?`Gána${f?'la':'le'} sin deshacer ni pistas para conquistar la región. Recompensa: ${rw}.`:`Aprueba el examen para desafiar${f?'la':'le'}. Recompensa: ${rw}.`}</small></div>${w?'<span class="jok" aria-hidden="true">⚑</span>':`<button class="btn${s.examOk?' pri':''}" data-a="jefe" data-v="${J.n}"${s.examOk?'':' aria-disabled="true"'}>Desafiar</button>`}</div>`}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='rpgName'&&rpg){rpg.name=e.target.value.replace(/[<>&"]/g,'').trim().slice(0,20);rpgSave();render()}});
rpgApply();
