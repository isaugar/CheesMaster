// ---------- pasar el progreso a otro dispositivo (enlace y QR) ----------
const QRGEN=(()=>{try{@@QR@@;return qrcode}catch(e){return null}})();
const TRF_BASE=()=>onPages?location.origin+location.pathname:'https://isaugar.github.io/CheesMaster/';
let trf={st:'',link:'',qr:'',ess:false,big:false};
const b64u=s=>s.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),u64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return s};
async function trfCodeOf(o){const j=new TextEncoder().encode(JSON.stringify(o));if(typeof CompressionStream==='function'){try{return '1'+b64u(b64e(await gz(j,1)))}catch(e){}}return '0'+b64u(b64e(j))}
// el QR, como dibujo SVG nítido (con su margen blanco de 4 módulos)
function qrSvg(text){
  if(!QRGEN)return null;let q;try{q=QRGEN(0,'L');q.addData(text,'Byte');q.make()}catch(e){return null}
  const n=q.getModuleCount(),M=4;let d='';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){if(!q.isDark(r,c))continue;let w=1;while(c+w<n&&q.isDark(r,c+w))w++;d+=`M${c+M} ${r+M}h${w}v1h-${w}z`;c+=w-1}
  return `<svg viewBox="0 0 ${n+2*M} ${n+2*M}" shape-rendering="crispEdges" role="img" aria-label="Código QR con el enlace"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
async function trfMake(){
  trf.st='busy';render();
  const full=bkData(true),link=TRF_BASE()+'#p='+await trfCodeOf(full);
  let qr=qrSvg(link),ess=false;const mods=v=>v?+v.match(/viewBox="0 0 (\d+)/)[1]:1e9;
  if(!qr||mods(qr)>125){// para el QR, solo lo esencial: sin la lista de partidas ni el historial de desafíos
    const o=bkData(true);delete o.data['cm-games'];try{const p=JSON.parse(o.data['cm-puz']||'{}');delete p.seen;o.data['cm-puz']=JSON.stringify(p)}catch(e){}
    const q2=qrSvg(TRF_BASE()+'#p='+await trfCodeOf(o));if(q2&&mods(q2)<mods(qr)){qr=q2;ess=true}}
  trf={st:'ok',link,qr:qr||'',ess,big:false};render()}
function trfCard(){
  let x=`<article class="card"><h2>Pasar a otro dispositivo</h2><p class="sub">Lleva tu progreso a otro móvil, tableta u ordenador con un enlace, sin descargar archivos.</p>`;
  if(trf.st!=='ok')return x+`<div class="lact"><button class="btn pri" data-a="trfgo"${trf.st==='busy'?' disabled':''}>${trf.st==='busy'?'Preparando…':'Preparar enlace'}</button></div></article>`;
  if(trf.qr)x+=`<button class="qrbox" data-a="trfbig" aria-label="Ampliar el código QR">${trf.qr}</button><p class="note">Escanéalo con la cámara del otro dispositivo (tócalo para verlo más grande).${trf.ess?' El QR lleva lo esencial, sin la lista de partidas ni el historial de desafíos; para pasarlo todo, usa el enlace.':''}</p>`;
  else x+=`<p class="note">Tu progreso no cabe en un código QR: envíate el enlace.</p>`;
  x+=`<div class="lact">${navigator.share?btn('trfshare','Compartir enlace',1):''}${btn('trfcopy','Copiar enlace',!navigator.share)}</div>`;
  if(clones.length||expG.length)x+=`<p class="note">Los clones y las partidas añadidas al explorador no van en el enlace: en el otro dispositivo se vuelven a traer en un momento.</p>`;
  x+=`<p class="note">En el otro dispositivo, abre el enlace: te enseñará lo que trae y te preguntará antes de sustituir su progreso. Tus datos van dentro del propio enlace, así que no lo compartas con otras personas. En iPhone, si tienes Cheesmaster en la pantalla de inicio, abre la app y pega el enlace en «Restaurar», en la copia de seguridad.</p>`;
  if(trf.big)x+=`<div class="qrbig" data-a="trfbig" role="dialog" aria-label="Código QR ampliado">${trf.qr}<p>Toca para cerrar</p></div>`;
  return x+'</article>'}
// al abrir un enlace con progreso (#p=…): enseñar lo que trae y preguntar antes de sustituir nada
let trfIn=null;
async function trfReceive(code){
  try{const o=await bkParse('CM'+code[0]+'.'+u64(code.slice(1)));trfIn=o}catch(e){toast(typeof e==='string'?e.replace('código','enlace'):'Ese enlace está incompleto o dañado.');return}
  trfShow()}
function trfShow(){
  let ov=$('trfOv');if(!trfIn){if(ov)ov.remove();return}
  if(!ov){ov=document.createElement('div');ov.id='trfOv';ov.className='trfov';document.body.appendChild(ov)}
  const here=bkKeys().some(k=>/cm-(games|coach|puz|prog)/.test(k))?bkSummary(bkData(true)).replace(/^Copia del [^:]*: /,''):'';
  ov.innerHTML=`<div class="trfsheet" role="dialog" aria-modal="true" aria-labelledby="trfT"><h2 id="trfT">¿Cargar este progreso?</h2><p class="ln">Has abierto un enlace con progreso de Cheesmaster.</p><p class="ln"><b>Trae:</b> ${escH(bkSummary(trfIn).replace(/^Copia del /,'del '))}</p>${here?`<p class="ln"><b>Ahora aquí:</b> ${escH(here)}</p><p class="warn">Cargarlo sustituye todo el progreso de este dispositivo.</p>`:''}<div class="lact"><button class="btn pri" data-a="trfyes">Cargar este progreso</button><button class="btn" data-a="trfno">Ahora no</button></div></div>`;
  try{ov.querySelector('[data-a=trfno]').focus()}catch(e){}}

function bkCard(){
  const last=store.get('bkLast',''),days=last?dnum(today())-dnum(last):null;
  let x=`<article class="card"><h2>Copia de seguridad</h2><p class="sub">Tu progreso (Elo, racha, partidas, errores, Ruta, rivales…) solo está guardado en este navegador: si borras sus datos o cambias de móvil, se pierde.</p>`;
  if(days==null&&games.length>=3||days>30)x+=`<p class="warn">${days==null?'Aún no has guardado ninguna copia.':`Tu última copia es de hace ${days} días.`}</p>`;
  if(iosWeb())x+=`<p class="warn">En iPhone y iPad, añade Cheesmaster a la pantalla de inicio (Compartir → Añadir a pantalla de inicio): si la usas solo en Safari, puede borrar tus datos tras unos días sin abrirla.</p>`;
  else if(persistOK)x+=`<p class="sub">Este navegador protege tus datos: no los borrará aunque le falte espacio.</p>`;
  x+=`<div class="lact"><button class="btn pri" data-a="bkfile">Descargar copia</button><button class="btn" data-a="bkcode">Copiar código</button></div>`;
  x+=`<p class="note">El archivo lo guarda todo. El código es más corto, sin los análisis de las partidas${clones.length||expG.length?', los clones ni las partidas añadidas al explorador':''}, para enviártelo por mensaje.${days!=null&&days<=30?` Última copia: ${days===0?'hoy':days===1?'ayer':'hace '+days+' días'}.`:''}</p>`;
  if(bk.mode==='confirm'&&bk.pend)x+=`<div class="tipbox"><p class="ln">${escH(bkSummary(bk.pend))}</p><p class="ln"><b>Esto sustituirá todo tu progreso actual en este navegador.</b></p><div class="lact"><button class="btn pri" data-a="bkyes">Sí, restaurar</button><button class="btn" data-a="bkx">Cancelar</button></div></div>`;
  else if(bk.mode==='restore')x+=`<div class="bkr"><div class="lact"><button class="btn" data-a="bkpick">Elegir archivo</button></div><textarea id="bkIn" rows="3" spellcheck="false" placeholder="…o pega aquí el código o el enlace">${escH(bk.text)}</textarea><div class="lact"><button class="btn pri" data-a="bkgo"${bk.busy?' disabled':''}>Restaurar</button><button class="btn" data-a="bkx">Cancelar</button></div>${bk.err?`<p class="warn">${escH(bk.err)}</p>`:''}</div>`;
  else if(bk.mode==='wipe')x+=`<div class="tipbox wipe"><p class="ln"><b>¿Borrar todo tu progreso en este navegador?</b></p><p class="ln">Se borrarán tu Elo estimado, tus partidas y análisis, tus errores, la racha y los objetivos, la Ruta, los desafíos, tu repertorio y los ajustes. No se puede deshacer.</p><p class="ln">Si quieres conservar una copia, descárgala antes con el botón de arriba.</p><div class="lact"><button class="btn danger" data-a="wipeyes">Sí, borrar todo</button><button class="btn" data-a="bkx">Cancelar</button></div></div>`;
  else x+=`<button class="chip" data-a="bkrest">Restaurar una copia</button>`;
  if(bk.mode!=='wipe')x+=`<p class="note" style="margin-top:14px">Tu progreso se guarda solo en este dispositivo, dentro del navegador: no se envía a ningún sitio. <button class="linkb" data-a="wipe">Borrar todo mi progreso</button></p>`;
  return x+`</article>`}
async function bkLoad(t){bk.busy=true;bk.err='';render();try{bk.pend=await bkParse(t);bk.mode='confirm'}catch(e){bk.err=typeof e==='string'?e:'No se ha podido leer la copia.';bk.mode='restore'}bk.busy=false;render()}

