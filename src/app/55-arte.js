// ---------- el dibujo de tus dragones y de tu castillo ----------
// Todo vectorial y a mano: una luz que viene de arriba a la izquierda (degradados), contorno del color del dragón más
// oscuro y las mismas posiciones de siempre (sombreros, adornos de cada especie, el nido…).
const artHex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#4fa65b';
function artMix(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(artHex(h).slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const artL=(c,t)=>artMix(c,'#ffffff',t),artD=(c,t)=>artMix(c,'#000000',t);
let artN=0;const artId=()=>'d'+(++artN).toString(36);
// el huevo
function casEgg(sz,c,id){const ol='#9c845a';
  return`<svg class="dragon egg" viewBox="0 0 60 60" width="${sz}" height="${sz}" aria-hidden="true"><defs><radialGradient id="${id}e" cx="23" cy="20" r="34" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffdf6"/><stop offset=".55" stop-color="#f2e7cd"/><stop offset="1" stop-color="#d6c29a"/></radialGradient></defs>
    <ellipse cx="30" cy="55" rx="15" ry="3.4" fill="rgba(0,0,0,.16)"/>
    <path d="M30 7.5c11 0 18.5 18 18.5 29.5S40.3 54.5 30 54.5 11.5 48.5 11.5 37 19 7.5 30 7.5z" fill="url(#${id}e)" stroke="${ol}" stroke-width="1.5"/>
    <g fill="${c}" stroke="${artD(c,.35)}" stroke-width=".9"><path d="M22 24.5c2.6-1.6 5.6.6 5 3.4-.6 2.6-4.4 3.2-5.8 1.2-1-1.4-.8-3.6.8-4.6z"/><path d="M35 34c3.4-1.6 6.6 1.4 5.6 4.6-1 3.2-5.6 3.6-7.2 1-1-1.8-.4-4.6 1.6-5.6z"/><circle cx="26.5" cy="44" r="2.6"/><circle cx="37.5" cy="21.5" r="1.8"/><circle cx="19.5" cy="36" r="2"/></g>
    <ellipse cx="22.5" cy="18" rx="2.6" ry="5" fill="#fff" opacity=".65" transform="rotate(-24 22.5 18)"/></svg>`}
// o: otro dragón (de tu colección): {st: etapa, col: color, dec: adorno de su especie}
function casDragon(sz,happy,fit,o){o=o||{};const s=o.st!=null?o.st:casStage(),c=artHex(o.col||casCol()),H=o.hat!=null?o.hat:o.st!=null?'':cas.pet.hat,id=artId();
  if(!s)return casEgg(sz,c,id);
  const k=fit?1:[0,.62,.74,.86,.95,1][s],big=s>=5,adult=s>=4,wing=s>=2;
  const sad=happy==='sad';if(sad)happy=false;
  const ol=artD(c,.5),sh=artD(c,.28),sw=`stroke="${ol}" stroke-width="1.3" stroke-linejoin="round"`,B=`url(#${id}b)`,W=`url(#${id}w)`,V=`url(#${id}v)`,Hh=`url(#${id}h)`;
  const ice=o.dec==='ice',spF=ice?'#e6f6ff':'#f3d896',spS=ice?'#76a9cd':ol;
  const rx=big?22:18,ry=big?17:15,hr=s>=3?15:16,ws=[0,0,.72,.95,1.12,1.36][s];
  // las crestas del lomo: triángulos que salen del contorno del cuerpo (la base queda escondida detrás)
  const spike=(a,L)=>{a*=Math.PI/180;const px=46+rx*Math.cos(a),py=56+ry*Math.sin(a);let nx=Math.cos(a)/rx,ny=Math.sin(a)/ry;const n=Math.hypot(nx,ny);nx/=n;ny/=n;
    const tx=-ny,ty=nx,b=ice?3.2:2.8;L*=ice?1.5:1;return`M${(px-tx*b-nx).toFixed(1)} ${(py-ty*b-ny).toFixed(1)}L${(px+nx*L).toFixed(1)} ${(py+ny*L).toFixed(1)}L${(px+tx*b-nx).toFixed(1)} ${(py+ty*b-ny).toFixed(1)}Z`};
  const L=adult?5.5:4.5,spikes=[252,230,208,188].slice(0,s>=3?4:3).map(a=>spike(a,L)).join('');
  // y dos en la nuca
  const nape=[198,218].map((a,i)=>{a*=Math.PI/180;const px=57+hr*Math.cos(a),py=32+hr*Math.sin(a),nx=Math.cos(a),ny=Math.sin(a),tx=-ny,ty=nx,b=2.6,l=(adult?5:4)-i*.6;
    return`M${(px-tx*b-nx).toFixed(1)} ${(py-ty*b-ny).toFixed(1)}L${(px+nx*l).toFixed(1)} ${(py+ny*l).toFixed(1)}L${(px+tx*b-nx).toFixed(1)} ${(py+ty*b-ny).toFixed(1)}Z`}).join('');
  const wingP='M0 0C-6-12-14-22-26-28C-25-22-27-17-30-12C-24-12-21-9-20-4C-15-6-10-4-8 1Z',wingR='M0 0L-26-28M-1.5-1L-30-12M-3 0L-20-4';
  const eye=happy?`<path d="M55.6 30.4q4.6-5.4 9.4 0" stroke="#2b1d14" stroke-width="2.3" fill="none" stroke-linecap="round"/>`
    :`<ellipse cx="60.3" cy="29.6" rx="4.7" ry="5.3" fill="#fff" stroke="${ol}" stroke-width="1"/><circle cx="${sad?61:61.4}" cy="${sad?31.4:30.2}" r="3.4" fill="#2b1d14"/><circle cx="${sad?62:62.5}" cy="${sad?30:28.8}" r="1.25" fill="#fff"/><circle cx="60.3" cy="31.8" r=".6" fill="#fff" opacity=".8"/>`;
  const brow=sad?`<path d="M55.4 23.4l9.6 3.2" stroke="${ol}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`:happy?'':`<path d="M55.6 24.6q4.6-2.8 9.6-.4" stroke="${ol}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  const mouth=sad?`<path d="M65.2 45.2q4.2-2.8 8.6 0" stroke="${ol}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
    :happy?`<path d="M64.6 42.4q4.6 6 9.4 0z" fill="#7a2c2c" stroke="${ol}" stroke-width="1.1" stroke-linejoin="round"/><path d="M66.6 45q2.6 1.8 5 0" fill="#e8787a"/><path d="M69.4 42.6l1.2 2 1.1-2z" fill="#fff"/>`
    :`<path d="M65 43.4q4.4 2.8 8.8 0" stroke="${ol}" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M70 43.9l1.1 2 1.1-2.1z" fill="#fff" stroke="${ol}" stroke-width=".5"/>`;
  const hO=`stroke="#7a1f1f" stroke-width="1" stroke-linejoin="round"`;
  const hat=H==='h-gorro'?`<path d="M38.5 14q7.5-15 17 0z" fill="#d4523f" ${hO}/><path d="M42 9q4-3 9 0" stroke="#e8786a" stroke-width="1.4" fill="none"/><circle cx="47" cy="3.2" r="3.2" fill="#fff" stroke="#c9b9a6" stroke-width=".8"/><rect x="37" y="11.4" width="19.6" height="4.6" rx="2.3" fill="#fff" stroke="#c9b9a6" stroke-width=".8"/>`
    :H==='h-mago'?`<path d="M36.5 15l10-23 10 23z" fill="#3b3fa3" stroke="#22256b" stroke-width="1" stroke-linejoin="round"/><path d="M40.5 10.5l12 0" stroke="#5257c4" stroke-width="2"/><circle cx="44.5" cy="4" r="1.4" fill="#ffd54a"/><path d="M50 9.6l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="#ffd54a"/><ellipse cx="46.5" cy="15.2" rx="13.5" ry="3.2" fill="#2c2f80" stroke="#1c1e5a" stroke-width=".8"/>`
    :H==='h-corona'?`<path d="M37 14.5l2-10.5 5 6.2 3-8.4 3 8.4 5-6.2 2 10.5z" fill="#f2c230" stroke="#9c7210" stroke-width="1" stroke-linejoin="round"/><rect x="37" y="12.6" width="20" height="2.6" rx="1" fill="#e0a91e" stroke="#9c7210" stroke-width=".7"/><circle cx="47" cy="9.6" r="1.6" fill="#d4523f"/><circle cx="41.4" cy="11" r="1" fill="#3f7fd8"/><circle cx="52.6" cy="11" r="1" fill="#3f7fd8"/>`
    :H==='h-pirata'?`<path d="M34.5 14.6q12.5-16 25 0q-12.5-4.4-25 0z" fill="#23232b" stroke="#000" stroke-width="1" stroke-linejoin="round"/><path d="M33 14.4q14-5 28 0l-1.4 2.2q-12.6-4-25.2 0z" fill="#33333d" stroke="#000" stroke-width=".8"/><circle cx="47" cy="8.6" r="2.4" fill="#fff"/><path d="M45.2 11.6l3.6 0M45.6 10.8l2.8 2.2M48.4 10.8l-2.8 2.2" stroke="#fff" stroke-width=".8"/><path d="M36.5 12.6q10.5-3.6 21 0" stroke="#d9a520" stroke-width=".8" fill="none"/>`
    :H==='h-lazo'?`<path d="M47 11.4l-9-5.4v10.6zM47 11.4l9-5.4v10.6z" fill="#ff7fae" stroke="#b8436f" stroke-width="1" stroke-linejoin="round"/><circle cx="47" cy="11.4" r="2.6" fill="#ff5c95" stroke="#b8436f" stroke-width=".9"/>`
    :H==='h-laurel'?`<path d="M37 14q10 4 20 0" stroke="#4f8a3a" stroke-width="1.4" fill="none"/>${[38.5,42,45.5,49,52.5,56].map((x,i)=>`<ellipse cx="${x}" cy="${13.6-(i===2||i===3?0:.8)}" rx="2.2" ry="1.2" transform="rotate(${i<3?-30:30} ${x} 13.4)" fill="#6dbb52" stroke="#3f7a2e" stroke-width=".6"/>`).join('')}`
    :H==='h-halo'?`<ellipse cx="47" cy="5" rx="10" ry="3" fill="none" stroke="#f2c230" stroke-width="2.4"/><ellipse cx="47" cy="5" rx="10" ry="3" fill="none" stroke="#fff3a8" stroke-width=".8"/>`
    :H==='h-gafas'?`<path d="M54.6 27.6h11.6q.6 6-3.6 7-5.4.8-7.4-2.2z" fill="#1c1c26" stroke="#000" stroke-width=".9"/><path d="M57 28.6l3 0" stroke="#fff" stroke-width="1" opacity=".6"/><path d="M54.8 28.2L46 26.4" stroke="#1c1c26" stroke-width="1.4" stroke-linecap="round"/>`
    :H==='h-flores'?`<path d="M37 14q10 4 20 0" stroke="#4f8a3a" stroke-width="1.4" fill="none"/>${[[38.6,13,'#f26d6d'],[42.6,14.6,'#ffd54a'],[47,15.2,'#c890f0'],[51.4,14.6,'#fff'],[55.4,13,'#f28cab']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="2.3" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width=".6"/><circle cx="${x}" cy="${y}" r=".8" fill="#f5c542"/>`).join('')}`
    :H==='h-vaquero'?`<path d="M33.5 14.4q13.5-4.4 27 0q-1.4 2.6-13.5 2.6t-13.5-2.6z" fill="#a0612f" stroke="#5e3416" stroke-width="1"/><path d="M40 13.6q-1-9 3.4-10 3.6 2.4 3.6 2.4t3.6-2.4q4.4 1 3.4 10z" fill="#b8743a" stroke="#5e3416" stroke-width="1" stroke-linejoin="round"/><path d="M40.4 11.4q6.6 2 13.2 0" stroke="#5e3416" stroke-width="1.4" fill="none"/>`
    :H==='h-bufanda'?`<path d="M33.5 40.5q13 6.5 26 0l1.2 5.2q-14.2 6.6-28.4 0z" fill="#d4523f" ${hO}/><path d="M37 43.4q11 4 22 0" stroke="#f0d0c8" stroke-width="1.2" fill="none" stroke-dasharray="2 2"/><path d="M52.4 44.6l3.2 10.4-5.2 1-2.2-10.2z" fill="#b8432f" ${hO}/>`:'';
  return`<svg class="dragon${happy?' happy':''}${sad?' sad':''}" viewBox="0 0 100 80" width="${sz*1.25}" height="${sz}" aria-hidden="true"><defs>
    <radialGradient id="${id}b" cx="40" cy="26" r="56" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${artL(c,.38)}"/><stop offset=".48" stop-color="${c}"/><stop offset="1" stop-color="${sh}"/></radialGradient>
    <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${artL(c,.42)}"/><stop offset="1" stop-color="${artD(c,.08)}"/></linearGradient>
    <linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcf3d8"/><stop offset="1" stop-color="#e6c784"/></linearGradient>
    <linearGradient id="${id}h" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#cdb27e"/><stop offset="1" stop-color="#fffaf0"/></linearGradient></defs>
    <g transform="translate(50 76) scale(${k}) translate(-50 -76)">
    <ellipse cx="48" cy="76.4" rx="${big?30:24}" ry="3.6" fill="rgba(0,0,0,.17)"/>
    ${wing&&s>=3?`<g transform="translate(50 41) scale(${(ws*.82).toFixed(2)}) rotate(10)"><path d="${wingP}" fill="${artD(c,.22)}" ${sw}/></g>`:''}
    <path d="M33 64C22 71 9 66 6.5 53.5C9.5 57.5 15 59 21 58.6C26 58.3 30 56.6 32.6 54.6Z" fill="${B}" ${sw}/>
    <path d="M8.6 54.4L1.6 47.6 4.4 56.4 .8 61z" fill="${spF}" stroke="${spS}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="${spikes}" fill="${spF}" stroke="${spS}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="52" y="62.5" width="8.4" height="13.5" rx="4.2" fill="${sh}" ${sw}/>
    <ellipse cx="46" cy="56" rx="${rx}" ry="${ry}" fill="${B}" ${sw}/>
    <ellipse cx="49.5" cy="61" rx="${big?13:11}" ry="${big?10.5:9}" fill="${V}" stroke="#d8b46a" stroke-width=".8"/>
    <path d="M41.4 57.6q8.1 2.6 16.2 0M40.6 61.6q8.9 3 17.8 0M42.4 65.6q7.1 2.4 14.2 0" stroke="#d2ab5e" stroke-width=".9" fill="none" opacity=".85"/>
    <rect x="35" y="63" width="9" height="13" rx="4.5" fill="${B}" ${sw}/><path d="M36.4 76.2q.6-2 1.6 0M39 76.4q.6-2 1.6 0M41.6 76.2q.6-2 1.6 0" stroke="#f6ead0" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    ${s>=2?`<path d="M55 52.5q7.4 1 7.4 8.6q-1.2 2-3.4 1q-.6-5.2-5-5.4z" fill="${B}" ${sw}/>`:''}
    ${wing?`<g transform="translate(45 42) scale(${ws})"><path d="${wingP}" fill="${W}" ${sw}/><path d="${wingR}" stroke="${ol}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/><path d="M-26-28l-3.4-2.6 1.2 4z" fill="#f6ead0" stroke="${ol}" stroke-width=".7"/></g>`:''}
    <path d="${nape}" fill="${spF}" stroke="${spS}" stroke-width="1.1" stroke-linejoin="round"/>
    ${adult?`<path d="M50.4 21.4C46.4 15.4 45.2 10 46.2 3.8 49.2 9 52.4 13 56.4 18.4Z" fill="${Hh}" stroke="#9c8152" stroke-width="1" stroke-linejoin="round"/><path d="M59.4 18.2C60.4 12 63.4 7.2 68.4 4.8 66.6 10 65.6 14.2 64.4 19.4Z" fill="${Hh}" stroke="#9c8152" stroke-width="1" stroke-linejoin="round"/>`
      :`<path d="M50.6 19.6l-2.2-6.4 5.6 4.2zM60 17.8l2.2-6.6 3.2 6.6z" fill="${Hh}" stroke="#9c8152" stroke-width=".9" stroke-linejoin="round"/>`}
    <g fill="${ol}" stroke="${ol}" stroke-width="2.6"><circle cx="57" cy="32" r="${hr}"/><ellipse cx="68.4" cy="38.2" rx="9.6" ry="7.3"/></g>
    <g fill="${B}"><circle cx="57" cy="32" r="${hr}"/><ellipse cx="68.4" cy="38.2" rx="9.6" ry="7.3"/></g>
    <ellipse cx="70.2" cy="40.6" rx="6.2" ry="3.8" fill="${artL(c,.3)}" opacity=".35"/>
    <ellipse cx="74.4" cy="35.6" rx="1.2" ry=".85" fill="${ol}"/><ellipse cx="76.4" cy="38" rx="1" ry=".75" fill="${ol}"/>
    ${eye}${brow}${mouth}<ellipse cx="54.6" cy="38.6" rx="3.2" ry="2" fill="#ff9aa8" opacity=".7"/>
    ${o.dec?casDec(o.dec):''}${H==='h-bufanda'||H==='h-gafas'?hat:hat?`<g transform="translate(7.5 4.2)">${hat}</g>`:''}</g></svg>`}
// adornos de cada especie, en las coordenadas del dibujo
function casDec(d){
  if(d==='flame')return'<path d="M3.6 47.6C-1.4 43 -.4 36.4 4.4 33c-.4 3.6 1.4 5.4 3.4 5.2 0 3.6-.8 6.8-4.2 9.4z" fill="#f2a53a" stroke="#b85e1a" stroke-width=".9" stroke-linejoin="round"/><path d="M4.2 45c-2.2-2.4-1.8-5.2 0-6.8 0 1.8.8 2.6 2 2.6-.2 1.8-.8 3.2-2 4.2z" fill="#ffe07a"/>';
  if(d==='ice')return'<path d="M66 20.4l1.6-3.6 1.4 3.4M70.6 24l2.8-2 .2 3" stroke="#9fd2f0" stroke-width="1.2" fill="none" stroke-linecap="round"/><circle cx="38" cy="62" r="1" fill="#fff" opacity=".8"/><circle cx="31" cy="58" r=".8" fill="#fff" opacity=".8"/>';
  if(d==='leaf')return'<path d="M50.4 20.4q-8.4-10 2-16.4q3.2 9.2-2 16.4z" fill="#8fd16a" stroke="#3f7a2e" stroke-width=".9"/><path d="M50.6 19.4q.4-7 1.6-14" stroke="#3f7a2e" stroke-width=".6" fill="none"/><path d="M58.4 18.2q-2-11.2 9.4-12.4q-2.2 9.4-9.4 12.4z" fill="#7cc35a" stroke="#3f7a2e" stroke-width=".9"/><path d="M59.2 17.4q3-6 7.6-10.8" stroke="#3f7a2e" stroke-width=".6" fill="none"/>';
  if(d==='bolt')return'<path d="M48.4 50.4l-5.4 8.4h4.2l-2.2 8.2 8.6-11.4h-4.4l2.4-5.2z" fill="#ffd54a" stroke="#9c7a12" stroke-width=".8" stroke-linejoin="round"/>';
  if(d==='rock')return'<g fill="rgba(0,0,0,.16)" stroke="rgba(0,0,0,.18)" stroke-width=".6"><path d="M35 50.4l3-1.6 2.8 1.6-.6 3-3.4.6z"/><path d="M51 45.6l2.4-1 2 1.4-.6 2.2-2.8.2z"/><path d="M30.6 60.4l2.2-.8 1.8 1.4-.8 2-2.4-.2z"/><path d="M60 25.4l2-1 1.8 1.2-.4 2-2.4.2z"/></g>';
  if(d==='shine')return'<path d="M81 13l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#fff3a8" stroke="#d9b42a" stroke-width=".5"/><path d="M24 22l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#fff3a8" stroke="#d9b42a" stroke-width=".5"/><path d="M87 50l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#fff3a8" stroke="#d9b42a" stroke-width=".5"/>';
  return''}
// la cara (el círculo del nivel, arriba): de frente
function casHead(sz){if(petAway())return petAwayIco().replace('width="34" height="30"',`width="${sz}" height="${sz}"`);const P=petComp(),s=P?3:casStage(),c=artHex(P?P.col:casCol()),id=artId(),ol=artD(c,.5);
  if(!s)return`<svg viewBox="0 0 40 40" width="${sz}" height="${sz}" aria-hidden="true"><defs><radialGradient id="${id}e" cx="15" cy="12" r="26" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffdf6"/><stop offset=".6" stop-color="#f2e7cd"/><stop offset="1" stop-color="#d6c29a"/></radialGradient></defs><path d="M20 5.5c7 0 11.5 11 11.5 18.4S26.4 35 20 35 8.5 31.3 8.5 23.9 13 5.5 20 5.5z" fill="url(#${id}e)" stroke="#9c845a" stroke-width="1.4"/><g fill="${c}" stroke="${ol}" stroke-width=".7"><circle cx="16" cy="18" r="2.6"/><circle cx="24" cy="26" r="3.2"/><circle cx="17" cy="29" r="1.6"/></g></svg>`;
  return`<svg viewBox="0 0 40 40" width="${sz}" height="${sz}" aria-hidden="true"><defs><radialGradient id="${id}f" cx="14" cy="11" r="26" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${artL(c,.4)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${artD(c,.26)}"/></radialGradient><linearGradient id="${id}h" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#cdb27e"/><stop offset="1" stop-color="#fffaf0"/></linearGradient></defs>
    <path d="M11.6 12.6 7.4 2.6l8.4 6.2zM28.4 12.6l4.2-10-8.4 6.2z" fill="url(#${id}h)" stroke="#9c8152" stroke-width=".9" stroke-linejoin="round"/>
    <circle cx="20" cy="20.5" r="13.2" fill="url(#${id}f)" stroke="${ol}" stroke-width="1.3"/><ellipse cx="20" cy="27.4" rx="8.4" ry="5.2" fill="${artL(c,.42)}" opacity=".7"/>
    <ellipse cx="17.2" cy="26.6" rx="1.1" ry=".8" fill="${ol}"/><ellipse cx="22.8" cy="26.6" rx="1.1" ry=".8" fill="${ol}"/>
    <ellipse cx="14.6" cy="18.4" rx="3.4" ry="3.9" fill="#fff" stroke="${ol}" stroke-width=".8"/><ellipse cx="25.4" cy="18.4" rx="3.4" ry="3.9" fill="#fff" stroke="${ol}" stroke-width=".8"/>
    <circle cx="15.3" cy="19" r="2.2" fill="#2b1d14"/><circle cx="26.1" cy="19" r="2.2" fill="#2b1d14"/><circle cx="16.1" cy="18" r=".85" fill="#fff"/><circle cx="26.9" cy="18" r=".85" fill="#fff"/>
    <path d="M16.8 30.4q3.2 2.2 6.4 0" stroke="${ol}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <ellipse cx="10.4" cy="23.6" rx="2.2" ry="1.4" fill="#ff9aa8" opacity=".75"/><ellipse cx="29.6" cy="23.6" rx="2.2" ry="1.4" fill="#ff9aa8" opacity=".75"/></svg>`}
// ---------- la escena del castillo (340 × 220): crece con cada mejora ----------
const CS_DEFS=`<defs>
  <linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86c6ee"/><stop offset=".62" stop-color="#cfe9f8"/><stop offset="1" stop-color="#f1f7ef"/></linearGradient>
  <radialGradient id="cs-sun"><stop offset="0" stop-color="#fff6c4"/><stop offset=".35" stop-color="#ffe58a" stop-opacity=".9"/><stop offset="1" stop-color="#ffe58a" stop-opacity="0"/></radialGradient>
  <linearGradient id="cs-mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c4da"/><stop offset="1" stop-color="#c9dbe6"/></linearGradient>
  <linearGradient id="cs-h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8d483"/><stop offset="1" stop-color="#8fc46a"/></linearGradient>
  <linearGradient id="cs-h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc565"/><stop offset="1" stop-color="#6aa64b"/></linearGradient>
  <linearGradient id="cs-st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1e8d6"/><stop offset=".7" stop-color="#d9ccb2"/><stop offset="1" stop-color="#bfae90"/></linearGradient>
  <linearGradient id="cs-wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2d6bf"/><stop offset="1" stop-color="#c3b496"/></linearGradient>
  <linearGradient id="cs-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2c22"/><stop offset="1" stop-color="#5a4535"/></linearGradient>
  <linearGradient id="cs-lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd877"/><stop offset="1" stop-color="#f0a948"/></linearGradient>
  <linearGradient id="cs-wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a34"/><stop offset="1" stop-color="#6a4226"/></linearGradient>
  <linearGradient id="cs-roof" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a64bc"/><stop offset="1" stop-color="#6a3c88"/></linearGradient>
  <linearGradient id="cs-tile" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9704e"/><stop offset="1" stop-color="#9c4c31"/></linearGradient>
  <radialGradient id="cs-dome" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9cc3ea"/><stop offset="1" stop-color="#3f6ea6"/></radialGradient>
  <linearGradient id="cs-wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6f7"/><stop offset="1" stop-color="#6fb8de"/></linearGradient>
  <pattern id="cs-bk" width="12" height="8" patternUnits="userSpaceOnUse"><path d="M0 .5h12M0 4.5h12M3 .5v4M9 4.5v4" stroke="#8c7a5a" stroke-opacity=".22" stroke-width=".7" fill="none"/></pattern>
</defs>`;
function csCloud(x,y,s){return`<g transform="translate(${x} ${y}) scale(${s})" opacity=".95"><ellipse cx="0" cy="3" rx="26" ry="7" fill="#dbe8f1"/><circle cx="-12" cy="-1" r="9" fill="#fff"/><circle cx="2" cy="-5" r="12" fill="#fff"/><circle cx="15" cy="0" r="8" fill="#fff"/><ellipse cx="0" cy="2" rx="25" ry="6" fill="#fff"/></g>`}
// una pieza de piedra con su sombra a la derecha, ladrillos y almenas
function csStone(x,y,w,h,cren){let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cs-st)" stroke="#8f7f63" stroke-width="1"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cs-bk)"/><rect x="${x+w-Math.max(4,w*.16)}" y="${y}" width="${Math.max(4,w*.16)}" height="${h}" fill="#000" opacity=".07"/>`;
  if(cren){const n=Math.max(2,Math.round(w/9)),mw=w/(2*n-1);for(let i=0;i<n;i++){const mx=x+i*2*mw;s+=`<rect x="${mx.toFixed(1)}" y="${y-5}" width="${mw.toFixed(1)}" height="5.5" fill="url(#cs-st)" stroke="#8f7f63" stroke-width=".8"/>`}
    s+=`<rect x="${x-1.5}" y="${y-1}" width="${w+3}" height="3" fill="#cdbd9f" stroke="#8f7f63" stroke-width=".8"/>`}
  return s}
const csWin=(x,y,w,h,lit)=>`<path d="M${x} ${y+h}v-${h-w/2}a${w/2} ${w/2} 0 0 1 ${w} 0v${h-w/2}z" fill="${lit?'url(#cs-lit)':'url(#cs-win)'}" stroke="#7d6b50" stroke-width="1.2"/>${lit?`<path d="M${x+w/2} ${y+1}v${h-1}" stroke="#c98a2e" stroke-width=".8"/>`:''}`;
function csFlag(x,y,c){return`<line x1="${x}" y1="${y}" x2="${x}" y2="${y-19}" stroke="#5b4a3a" stroke-width="1.6" stroke-linecap="round"/><circle cx="${x}" cy="${y-19.5}" r="1.3" fill="#e0ad2c"/><path d="M${x+.8} ${y-18}q7-2.4 14 1.2q-2.4 2.6 0 5.2q-7-3.4-14-1.2z" fill="${c}" stroke="${artD(artHex(c),.35)}" stroke-width=".8" stroke-linejoin="round"/>`}
function csTree(x,y,s,c1,c2){return`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2.4 0h4.8l-.8-20h-3.2z" fill="#7a5030"/><circle cx="0" cy="-26" r="14" fill="${c2}"/><circle cx="-7" cy="-20" r="9" fill="${c2}"/><circle cx="7" cy="-21" r="9.5" fill="${c2}"/><circle cx="-3" cy="-30" r="9" fill="${c1}"/><circle cx="5" cy="-27" r="6" fill="${c1}"/><circle cx="-6" cy="-31" r="3" fill="#fff" opacity=".18"/></g>`}
function casScene(){const T=casLv('torre'),M=casLv('mur'),N=casLv('nido'),Bi=casLv('bib'),J=casLv('jar'),Ba=casLv('band'),bc=casBan();
  const th=66+T*18,tx=150,tw=46,ty=168-th;
  let x=`<svg class="casscene" viewBox="0 0 340 220" role="img" aria-label="Tu castillo: torre nivel ${T}, murallas ${M}, nido ${N}, biblioteca ${Bi}, jardín ${J}, estandartes ${Ba}${casLv('trof')?', sala de trofeos '+casLv('trof'):''}${Object.keys(cas.dec||{}).filter(decoOn).length?', '+Object.keys(cas.dec).filter(decoOn).length+' decoraciones':''}${Object.keys(cas.drs||{}).length?', y '+Object.keys(cas.drs).length+' dragones de tu colección en el jardín':''}">${CS_DEFS}
    <rect width="340" height="220" fill="url(#cs-sky)"/><circle cx="292" cy="38" r="34" fill="url(#cs-sun)"/><circle cx="292" cy="38" r="14" fill="#ffe27a" stroke="#f5c548" stroke-width="1.2"/>
    ${csCloud(78,40,1)}${csCloud(206,26,.75)}${csCloud(330,70,.6)}
    <path d="M232 24q3-3 6 0q3-3 6 0M250 33q2-2 4 0q2-2 4 0" stroke="#5d6f7c" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".6"/>
    ${decoLayer('cielo')}
    <path d="M0 150L34 118 58 134 98 100 136 132 176 108 214 136 262 104 300 128 340 112V180H0Z" fill="url(#cs-mt)"/><path d="M98 100l-9 8 6-1 3 4 4-5 6 2zM262 104l-8 7 5-1 3 4 3-4 6 1z" fill="#f4f8fb"/>
    <path d="M0 170q60-24 130-14t130 0 80 4v60H0z" fill="url(#cs-h1)"/>${decoLayer('colina')}
    <path d="M0 188q86-18 170-8t170-2v42H0z" fill="url(#cs-h2)"/>
    <path d="M158 220q6-18 12-28h10q6 10 14 28z" fill="#e6d4a6" stroke="#c9b27e" stroke-width="1"/>`;
  // jardín (derecha): flores, árboles y, al final, una fuente (izquierda)
  if(J>=2)x+=csTree(298,174,1,'#6dbb52','#4f9a3e')+csTree(322,178,.74,'#79c75c','#58a845');
  if(J>=1)for(const[fx,fy,fc]of[[252,195,'#f26d6d'],[262,190,'#ffd54a'],[272,194,'#c890f0'],[284,189,'#f26d6d'],[242,191,'#ffffff']])x+=`<path d="M${fx} ${fy+6}v-5" stroke="#3f7a2e" stroke-width="1.2"/><circle cx="${fx}" cy="${fy}" r="2.8" fill="${fc}" stroke="rgba(0,0,0,.18)" stroke-width=".6"/><circle cx="${fx}" cy="${fy}" r="1" fill="#f5c542"/>`;
  if(J>=3)x+=`<ellipse cx="40" cy="206" rx="18" ry="5.5" fill="#a8a196" stroke="#7e776b" stroke-width="1.2"/><ellipse cx="40" cy="205" rx="14.5" ry="3.8" fill="url(#cs-wat)"/><rect x="37.6" y="190" width="4.8" height="14" rx="1.5" fill="#bdb6a9" stroke="#7e776b" stroke-width=".9"/><ellipse cx="40" cy="190" rx="6" ry="2" fill="#bdb6a9" stroke="#7e776b" stroke-width=".9"/><path d="M40 189q-7-10-12-1M40 189q7-10 12-1M40 189v-7" stroke="#8fd0ef" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  // biblioteca (izquierda)
  if(Bi>=1){const by=150-(Bi>=3?14:0),bh=30+(Bi>=3?14:0);x+=csStone(70,by,52,bh,false)+csWin(88,164,14,16,false).replace('url(#cs-win)','url(#cs-wood)');
    x+=Bi>=2?`<path d="M72 ${by}q24-32 48 0z" fill="url(#cs-dome)" stroke="#2f5584" stroke-width="1.1"/><path d="M96 ${by-16}v-6" stroke="#2f5584" stroke-width="1.4"/><circle cx="96" cy="${by-22.5}" r="1.8" fill="#e0ad2c"/><path d="M80 ${by}q16-22 32 0" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.2"/>`
      :`<path d="M65 ${by+1}l31-17 31 17z" fill="url(#cs-tile)" stroke="#7a3a24" stroke-width="1.1" stroke-linejoin="round"/><path d="M75 ${by-4}h42M84 ${by-9}h24" stroke="#7a3a24" stroke-opacity=".35" stroke-width=".8"/>`;
    if(Bi>=3)x+=`<circle cx="96" cy="152" r="6.5" fill="#ffd54a" stroke="#8f7f63" stroke-width="1.1"/><path d="M96 145.5v13M89.5 152h13M91.4 147.4l9.2 9.2M100.6 147.4l-9.2 9.2" stroke="#d98a2e" stroke-width=".7"/>${csWin(76,150,8,12,true)}${csWin(108,150,8,12,true)}`}
  x+=casTrofScene();
  // torre del homenaje
  x+=`<rect x="${tx-3}" y="164" width="${tw+6}" height="6" fill="#bfae90" stroke="#8f7f63" stroke-width=".9"/>`+csStone(tx,ty,tw,th,T<3)+csWin(tx+16,ty+16,14,20,T>=1);
  if(T>=2)x+=csWin(tx+7,ty+50,8,13,false)+csWin(tx+31,ty+50,8,13,true);
  if(T>=3)x+=`<path d="M${tx-5} ${ty+1}L${tx+tw/2} ${ty-30}L${tx+tw+5} ${ty+1}z" fill="url(#cs-roof)" stroke="#4c2a63" stroke-width="1.1" stroke-linejoin="round"/><path d="M${tx+tw/2} ${ty-30}L${tx+tw/2-8} ${ty+1}M${tx+tw/2} ${ty-30}L${tx+tw/2+9} ${ty+1}" stroke="#fff" stroke-opacity=".18" stroke-width="1"/><rect x="${tx-6}" y="${ty}" width="${tw+12}" height="3.4" rx="1" fill="#5d3577"/>`;
  if(Ba)x+=csFlag(tx+tw/2,T>=3?ty-30:ty-5,bc);
  // murallas
  if(M>=1){const wh=M>=2?22:12;x+=csStone(108,170,130,wh,true)}
  if(M>=2){for(const wx of[100,230])x+=csStone(wx,146,18,46,true)+csWin(wx+6,158,6,10,false);if(Ba>=2)x+=csFlag(109,141,bc)+csFlag(239,141,bc)}
  if(M>=3)x+=`<path d="M159 192v-14q14-15 28 0v14z" fill="url(#cs-wood)" stroke="#4a2f1a" stroke-width="1.1"/><path d="M165 192v-17M173 192v-20M181 192v-17M160 182h26M161 187h24" stroke="#3a2718" stroke-width="1" opacity=".8"/><path d="M157 178q16-18 32 0" fill="none" stroke="#8f7f63" stroke-width="2"/>`;
  if(Ba>=3)for(const bx of[124,208])x+=`<rect x="${bx-1}" y="171" width="14" height="2" rx="1" fill="#6a4a2e"/><path d="M${bx} 172v17l6-4 6 4v-17z" fill="${bc}" stroke="${artD(artHex(bc),.35)}" stroke-width=".8"/><path d="M${bx+6} 176l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" fill="#ffe7a0" opacity=".85"/>`;
  // nido
  const nx=270,ny=212;
  if(N>=1){const rw=18+N*6,rh=6+N;x+=`<ellipse cx="${nx}" cy="${ny-5}" rx="${rw}" ry="${rh}" fill="#7d5532" stroke="#55381f" stroke-width="1"/><ellipse cx="${nx}" cy="${ny-8}" rx="${rw-4}" ry="${rh-2}" fill="#a87b4a"/>`;
    for(let i=0;i<7;i++){const a=-rw+6+i*(2*rw-12)/6;x+=`<path d="M${nx+a-5} ${ny-4+(i%2)}q5-${3+i%3} 10 0" stroke="#5e3d20" stroke-width="1" fill="none" opacity=".7"/>`}}
  // juguetes
  if(cas.pet.toy==='t-pelota')x+=`<circle cx="228" cy="205" r="6.5" fill="#e85d5d" stroke="#a83a3a" stroke-width="1"/><path d="M221.6 205h12.8M228 198.6q-4 6.4 0 12.8" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="225.6" cy="202.4" r="1.6" fill="#fff" opacity=".6"/>`;
  if(cas.pet.toy==='t-cometa')x+=`<path d="M300 98q-8 36-30 82" stroke="#6b5a4a" stroke-width=".9" fill="none" stroke-dasharray="3 2.4"/><path d="M300 68l11 15-11 15-11-15z" fill="#f2a53a" stroke="#b8701e" stroke-width="1" stroke-linejoin="round"/><path d="M300 68v30M289 83h22" stroke="#b8701e" stroke-width=".8"/><path d="M300 98l-4 6 5 1-4 6" stroke="#d4523f" stroke-width="1.4" fill="none"/>`;
  if(cas.pet.toy==='t-tesoro')x+=`<rect x="213" y="197" width="20" height="12" rx="2" fill="#9a5c2c" stroke="#5e3416" stroke-width="1"/><path d="M213 199q10-8 20 0v2h-20z" fill="#c47a3a" stroke="#5e3416" stroke-width="1"/><path d="M213 202h20M218 197v12M228 197v12" stroke="#e0ad2c" stroke-width="1.2"/><rect x="221" y="201" width="4" height="4.4" rx="1" fill="#f2c230" stroke="#8c6510" stroke-width=".6"/>`;
  x+=decoLayer('suelo');
  // matas de hierba
  x+=`<path d="M20 214l2-6 2 6M60 218l2-5 2 5M120 212l1.6-5 1.8 5M206 216l2-6 2 6M318 214l2-5 2 5" stroke="#4f8a3a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  x+=casDrScene()+`</svg>`;return x}
// la sala de trofeos (izquierda): un pequeño templo; con las mejoras, la copa y un estandarte
function casTrofScene(){const l=casLv('trof');if(!l)return'';
  let x=`<rect x="6" y="180" width="56" height="4" fill="#cdbd9f" stroke="#8f7f63" stroke-width=".8"/><rect x="9" y="177" width="50" height="4" fill="#ddd0b6" stroke="#8f7f63" stroke-width=".8"/>`;
  x+=`<rect x="10" y="150" width="48" height="27" fill="url(#cs-st)" stroke="#8f7f63" stroke-width="1"/>`;
  for(const cx of[15,25,35,45,54])x+=`<rect x="${cx-2.4}" y="152" width="4.8" height="25" fill="#fbf6ea" stroke="#b9a98d" stroke-width=".7"/><path d="M${cx-2.4} 157h4.8M${cx-2.4} 172h4.8" stroke="#d9ccb2" stroke-width=".6"/>`;
  x+=`<rect x="8" y="147" width="52" height="4" fill="#ddd0b6" stroke="#8f7f63" stroke-width=".8"/><path d="M5 147.5L34 132 63 147.5z" fill="url(#cs-wl)" stroke="#8f7f63" stroke-width="1" stroke-linejoin="round"/><circle cx="34" cy="141.5" r="3" fill="#f2c230" stroke="#a87a12" stroke-width=".7"/>`;
  if(l>=2)x+=`<path d="M28.4 120h11.2v4.6a5.6 5.6 0 0 1-11.2 0z" fill="#f2c230" stroke="#a87a12" stroke-width=".9"/><path d="M28.4 121.4h-2.4a2.6 2.6 0 0 0 2.8 3.4M39.6 121.4h2.4a2.6 2.6 0 0 1-2.8 3.4" fill="none" stroke="#a87a12" stroke-width=".9"/><rect x="32.6" y="130" width="2.8" height="2.4" fill="#a87a12"/>`;
  if(l>=3)x+=csFlag(57,147,casBan());
  return x}
// ---------- decoraciones del castillo (se compran en «Construir») ----------
// Cada una con su sitio en la escena; capa: 'cielo' (detrás de las montañas), 'colina' (entre las colinas) o 'suelo'.
const DECO_ART={
  arcoiris:['cielo','0 80 140 80',()=>['#e8574a','#f2a53a','#f5d547','#6cbf4a','#4f9bd9','#7a5cc9'].map((c,i)=>`<path d="M${4+i*5} 152A${62-i*5} ${62-i*5} 0 0 1 ${128-i*5} 152" fill="none" stroke="${c}" stroke-width="5" opacity=".6"/>`).join('')],
  globo:['cielo','204 44 48 52',()=>`<g transform="translate(78 30)"><path d="M150 18c-9 0-14 7-14 14 0 8 8 14 11 20h6c3-6 11-12 11-20 0-7-5-14-14-14z" fill="#e8574a" stroke="#8a2a22" stroke-width="1"/><path d="M150 18c-4 0-6 7-6 14 0 8 3 14 4 20h4c1-6 4-12 4-20 0-7-2-14-6-14z" fill="#f5d547"/><path d="M147 52l-2 6M153 52l2 6" stroke="#6b4a2e" stroke-width=".8"/><rect x="144.5" y="58" width="11" height="7" rx="1.5" fill="#a0612f" stroke="#5e3416" stroke-width=".8"/></g>`],
  molino:['colina','246 100 48 70',()=>`<g transform="translate(-46 0)"><path d="M308 168l3-34h10l3 34z" fill="#efe3cf" stroke="#8f7f63" stroke-width="1"/><path d="M309 136l7-9 7 9z" fill="#c9704e" stroke="#7a3a24" stroke-width="1"/><rect x="313.5" y="154" width="5" height="14" rx="2" fill="#6a4226"/><g stroke="#6b5a4a" stroke-width="1" fill="#f8f3e8"><path d="M316 134l-2-18 4 0z"/><path d="M316 134l18-2 0 4z"/><path d="M316 134l2 18-4 0z"/><path d="M316 134l-18 2 0-4z"/></g><circle cx="316" cy="134" r="2" fill="#5e3416"/></g>`],
  estanque:['suelo','0 196 56 24',()=>`<ellipse cx="25" cy="213" rx="24" ry="6.5" fill="#6fb8de" stroke="#4f8a3a" stroke-width="1.6"/><ellipse cx="22" cy="211.6" rx="15" ry="3" fill="#bfe6f7" opacity=".6"/><g><ellipse cx="16" cy="211" rx="4" ry="2.4" fill="#fff" stroke="#9a9a9a" stroke-width=".6"/><circle cx="19" cy="208.4" r="1.9" fill="#fff" stroke="#9a9a9a" stroke-width=".6"/><path d="M20.6 208.4l2 .5-2 .6z" fill="#f2a53a"/></g><g><ellipse cx="33" cy="213.4" rx="3.4" ry="2" fill="#f5d547" stroke="#b8901a" stroke-width=".6"/><circle cx="35.4" cy="211.2" r="1.6" fill="#f5d547" stroke="#b8901a" stroke-width=".6"/><path d="M36.8 211.2l1.6.4-1.6.5z" fill="#f2a53a"/></g>`],
  tablero:['suelo','84 198 72 22',()=>{let s='';for(let r=0;r<2;r++)for(let c=0;c<6;c++){const x=92+c*9-r*4,y=206+r*6;s+=`<path d="M${x} ${y}h9l-4 6h-9z" fill="${(r+c)&1?'#8a5a34':'#f0dcb4'}"/>`}
    return`<path d="M92 206h54l-8 12h-54z" fill="none" stroke="#5e3d20" stroke-width="1.2"/>${s}<path d="M119 204c0-2.4 1.4-4 3-4s3 1.6 3 4c1.6.6 2.4 2 2.4 3.6h-10.8c0-1.6.8-3 2.4-3.6z" fill="#fbf6ea" stroke="#5e3d20" stroke-width=".9"/><circle cx="122" cy="198.6" r="2.2" fill="#fbf6ea" stroke="#5e3d20" stroke-width=".9"/>`}],
  farol:['suelo','144 186 64 30',()=>[154,199].map(x=>`<path d="M${x} 214v-20" stroke="#3a3a44" stroke-width="1.8"/><path d="M${x-3.4} 194h6.8l-1.2-6h-4.4z" fill="#ffe08a" stroke="#3a3a44" stroke-width="1"/><path d="M${x-4} 188h8l-4-3z" fill="#3a3a44"/><circle cx="${x}" cy="191" r="7" fill="#ffe08a" opacity=".25"/>`).join('')],
  estatua:['suelo','112 164 28 34',()=>`<rect x="117" y="186" width="18" height="10" fill="url(#cs-st)" stroke="#8f7f63" stroke-width="1"/><rect x="115.5" y="184" width="21" height="3" fill="#cdbd9f" stroke="#8f7f63" stroke-width=".8"/><path d="M120 184c0-5 2-7 3-9-2-1-3-3-2-5 2-3 6-5 9-4 3 1 4 5 3 9-1 3-1 6 1 9z" fill="#bfb3a0" stroke="#6f6553" stroke-width="1" stroke-linejoin="round"/><circle cx="127.4" cy="170.6" r=".9" fill="#6f6553"/>`],
  arco:['suelo','150 160 46 34',()=>{let s=`<path d="M156 193v-14a17 17 0 0 1 34 0v14" fill="none" stroke="#4f8a3a" stroke-width="3"/>`;for(let i=0;i<=10;i++){const a=Math.PI*(1-i/10),x=173+17*Math.cos(a),y=179-17*Math.sin(a);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="${['#f26d6d','#ffd54a','#c890f0','#fff'][i%4]}" stroke="rgba(0,0,0,.2)" stroke-width=".5"/>`}
    for(const y of[184,189])for(const x of[156,190])s+=`<circle cx="${x}" cy="${y}" r="1.8" fill="#f26d6d"/>`;return s}],
  columpio:['suelo','292 150 40 52',()=>`<path d="M306 158v30M318 158v30" stroke="#6b5a4a" stroke-width="1"/><rect x="303" y="187" width="18" height="3.4" rx="1" fill="#a0612f" stroke="#5e3416" stroke-width=".8"/>`]};
const decoOn=id=>!!(cas.dec&&cas.dec[id]===1);
const decoLayer=k=>Object.entries(DECO_ART).filter(([id,a])=>a[0]===k&&decoOn(id)).map(([,a])=>a[2]()).join('');
// el dibujo pequeño (para la tienda): la misma decoración, recortada
function decoPrev(id){const a=DECO_ART[id];if(!a)return'';return`<svg viewBox="${a[1]}" width="64" height="40" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${CS_DEFS}<rect x="-10" y="-10" width="400" height="300" fill="#e9f4f9"/>${a[0]==='suelo'?'<rect x="0" y="196" width="340" height="30" fill="#8cc565"/>':''}${a[2]()}</svg>`}
