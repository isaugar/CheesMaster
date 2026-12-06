// ---------- grimorio de tácticas: una carta por motivo, que sube de nivel con los desafíos resueltos de ese tema ----------
const GRI=[
  {id:'mate1',n:'Mate en 1',th:['mate1'],ra:0,pc:'k',d:'Dar jaque mate en una jugada. Repasa todos los jaques: casi siempre está en uno de ellos.'},
  {id:'colgada',n:'Pieza colgada',th:['colgada'],ra:0,pc:'p',d:'Una pieza sin defensa, o mal defendida, que se puede capturar gratis. Antes de jugar, pregúntate qué ha dejado sin proteger tu rival.'},
  {id:'mate2',n:'Mate en 2',th:['mate2'],ra:1,pc:'k',d:'Una jugada que obliga (jaque, captura o amenaza) y después, el mate. Busca la jugada que no deja respirar al rey.'},
  {id:'material',n:'Ganar material',th:['material'],ra:1,pc:'r',d:'Una secuencia que acaba con más material para ti: cambios que te favorecen, piezas atrapadas o amenazas dobles.'},
  {id:'horquilla',n:'Horquilla',th:['horquilla'],ra:1,pc:'n',d:'Una pieza ataca a dos a la vez. El caballo es el rey de las horquillas, pero cualquier pieza, hasta un peón, puede darlas.'},
  {id:'final',n:'Finales y coronación',th:['final','coronacion'],ra:1,pc:'p',d:'Llevar un peón a la última fila o ganar un final con técnica: rey activo, peón pasado y cuidado con el ahogado.'},
  {id:'mate3',n:'Mate en 3',th:['mate3'],ra:2,pc:'q',d:'Hay que calcular la respuesta del rival a cada jugada forzada. Jaques primero, capturas después, amenazas al final.'},
  {id:'sacrificio',n:'Sacrificio',th:['sacrificio'],ra:2,pc:'q',d:'Entregar material a propósito para abrir al rey, desviar a un defensor o ganar más después.'},
  {id:'clavada',n:'Clavada',th:['clavada'],ra:2,pc:'b',d:'Una pieza no puede moverse sin dejar expuesta otra más valiosa detrás. Ataca a la pieza clavada: no puede escapar.'},
  {id:'descubierta',n:'Descubierta',th:['descubierta'],ra:2,pc:'b',d:'Al mover una pieza destapas el ataque de otra que estaba detrás. Si la que mueves también amenaza algo, el rival no llega a todo.'},
  {id:'enfilada',n:'Enfilada',th:['enfilada'],ra:3,pc:'r',d:'Como una clavada al revés: atacas a una pieza valiosa que, al apartarse, deja otra detrás a tiro.'},
  {id:'matelargo',n:'Mate largo',th:['mate4','mate5'],ra:3,pc:'k',d:'Mates en cuatro o más: una cadena de jugadas forzadas que el rival no puede romper. Paciencia y cálculo.'}];
const GRI_RA=[['Común','#7d8794'],['Rara','#2f6fed'],['Épica','#8a4fd1'],['Legendaria','#c58b00']],GRI_B=[1,3,8,20,40];
let griCache=null;
function griData(){
  const key=Object.keys(pst.seen).length+':'+pst.ok;if(griCache&&griCache.key===key)return griCache.D;const D={};
  for(const c of GRI){let pool=0,ok=0,ko=0;for(const p of PUZ)if(p.th.some(t=>c.th.includes(t))){pool++;const s=pst.seen[p.id];if(s===1)ok++;else if(s===-1)ko++}
    const T=[];for(let k=0;k<5;k++)T.push(Math.min(pool,Math.max(k+1,(T[k-1]||0)+1,Math.round(GRI_B[k]*Math.min(1,pool/100)))));
    let lv=0;while(lv<5&&ok>=T[lv])lv++;D[c.id]={pool,ok,ko,lv,next:lv<5?T[lv]:null}}
  griCache={key,D};return D}
const griLvls=()=>{const D=griData(),L={};for(const c of GRI)L[c.id]=D[c.id].lv;return L};
function griSync(){if(!rpg)return;const L=griLvls();if(!rpg.gl){rpg.gl=L;rpgSave();return}const up=[];
  for(const c of GRI){const a=rpg.gl[c.id]||0,b=L[c.id]||0;if(b>a)up.push([c,b,b-a])}
  if(!up.length)return;for(const[,,d]of up)rpgGain(25*d,'Carta del grimorio',0,d);rpg.gl=L;rpgSave();
  const[c,b]=up[0];if(rpgOn)toast(b===1?`Grimorio: nueva carta, ${c.n}.`:`Grimorio: ${c.n} sube a nivel ${b}.`)}
function griCardH(c,D,on){
  const R=GRI_RA[c.ra],lk=!D.lv;
  return `<button class="gcard${lk?' lock':''}${on?' on':''}" style="--ra:${R[1]}" data-a="gric" data-v="${c.id}" aria-pressed="${!!on}"><span class="gra">${R[0]}</span>
    <span class="gart" aria-hidden="true">${lk?'<b>?</b>':`<svg class="pc w" viewBox="3.5 2 38 38"><use href="#pc-${c.pc}"/></svg>`}</span><b class="gn">${c.n}</b>
    <span class="gst" aria-label="Nivel ${D.lv} de 5">${'★'.repeat(D.lv)}<span>${'★'.repeat(5-D.lv)}</span></span><small>${lk?'Sin descubrir':`${D.ok} ${D.ok===1?'resuelto':'resueltos'}`}</small></button>`}
function griTab(){
  const D=griData(),n=GRI.filter(c=>D[c.id].lv).length,tot=GRI.reduce((a,c)=>a+D[c.id].lv,0),sel=GRI.find(c=>c.id===rpgUI.gc);
  let x=`<p class="sub" style="margin-top:12px">${n} de ${GRI.length} cartas descubiertas · ${tot} de ${GRI.length*5} estrellas. Cada carta sube de nivel con los desafíos que resuelves de su tema.</p>`;
  if(sel){const d=D[sel.id],ac=d.ok+d.ko?Math.round(100*d.ok/(d.ok+d.ko)):null;
    x+=`<div class="gdet" style="--ra:${GRI_RA[sel.ra][1]}"><div class="gdh"><b>${sel.n}</b><span>${GRI_RA[sel.ra][0]} · nivel ${d.lv} de 5</span></div><p>${sel.d}</p>
      <p class="sub">${d.ok} de ${d.pool} desafíos resueltos${ac!=null?` · ${ac} % a la primera`:''}${d.next?` · siguiente nivel: ${d.next}`:' · ¡nivel máximo!'}</p>
      <div class="lact"><button class="btn pri" data-a="grigo" data-v="${sel.id}">Entrenar ${sel.n.toLowerCase()}</button></div></div>`}
  else{const w=GRI.filter(c=>D[c.id].pool>=5).sort((a,b)=>(D[a.id].lv-D[b.id].lv)||(D[b.id].ko-D[a.id].ko))[0];if(w)x+=`<p class="note">Tu carta más floja: <b>${w.n}</b>. Tócala para entrenarla.</p>`}
  return x+`<div class="ggrid">${GRI.map(c=>griCardH(c,D[c.id],c.id===rpgUI.gc)).join('')}</div>`}
function griGo(id){const c=GRI.find(x=>x.id===id);if(!c)return;rpgShow(false);retoTh=c.th[0];store.set('retoTh',retoTh);startReto();window.scrollTo({top:0,behavior:'smooth'})}
