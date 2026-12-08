// ---------- copia de seguridad ----------
let bk={mode:null,text:'',err:'',pend:null,busy:false},bkDone=false;
const bkKeys=()=>{const ks=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^(cm-|ajedrez-)/.test(k))ks.push(k)}}catch(e){}return ks};
// en la versión corta (código y enlace) no van los clones ni las partidas añadidas al explorador: pesan mucho y se vuelven a traer en un momento
function bkData(light){const d={};for(const k of bkKeys()){if(light&&(k==='cm-clones'||k==='cm-expG'))continue;let v=localStorage.getItem(k);
  if(light&&k==='cm-games'){try{v=JSON.stringify(JSON.parse(v).map(g=>{const x=Object.assign({},g);delete x.an;return x}))}catch(e){}}d[k]=v}
  return{app:'cheesmaster',v:1,date:new Date().toISOString(),data:d}}
const b64e=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const b64d=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function gz(u8,pack){const cs=pack?new CompressionStream('gzip'):new DecompressionStream('gzip');return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(cs)).arrayBuffer())}
async function bkCode(){const j=new TextEncoder().encode(JSON.stringify(bkData(true)));
  if(typeof CompressionStream==='function'){try{return 'CM1.'+b64e(await gz(j,1))}catch(e){}}return 'CM0.'+b64e(j)}
async function bkParse(t){
  t=(t||'').trim();if(!t)throw 'Pega el código o elige el archivo.';
  {const mm=t.match(/#p=([01][A-Za-z0-9_-]+)/);if(mm)t='CM'+mm[1][0]+'.'+u64(mm[1].slice(1))}
  const bad='Eso no parece una copia de Ajedraco.';let j;
  if(t[0]==='{')j=t;
  else if(/^CM[01]\./.test(t)){try{const u=b64d(t.slice(4).replace(/\s+/g,''));j=new TextDecoder().decode(t[2]==='1'?await gz(u,0):u)}catch(e){throw 'El código está incompleto o dañado. Cópialo entero.'}}
  else throw bad;
  let o;try{o=JSON.parse(j)}catch(e){throw 'El código está incompleto o dañado. Cópialo entero.'}
  if(!o||(o.app!=='cheesmaster'&&o.app!=='ajedraco')||!o.data||typeof o.data!=='object')throw bad;
  for(const k in o.data)if(!/^(cm-|ajedrez-)/.test(k)||typeof o.data[k]!=='string')throw 'La copia está dañada.';
  // ninguna copia buena lleva < ni > (así un enlace preparado no puede colar código en la página)
  for(const k in o.data){if(/[<>]/.test(o.data[k]))throw 'La copia tiene datos que no son válidos.';if(k.startsWith('cm-'))try{JSON.parse(o.data[k])}catch(e){throw 'La copia está dañada.'}}
  return o}
function bkSummary(o){const g=k=>{try{return JSON.parse(o.data['cm-'+k])}catch(e){return null}};
  const c=g('coach')||{},gs=g('games')||[],r=g('racha')||{},p=g('puz')||{},pr=g('prog')||{},d=new Date(o.date);
  return `Copia del ${isNaN(d)?'¿?':d.toLocaleDateString('es-ES')}: Elo ${c.elo!=null?c.elo:'aún sin calcular'}, ${pl2(gs.length,'partida','partidas')}, Elo de problemas ${p.r||1000}, ${pl2(Object.keys(pr.t||{}).length,'tema','temas')} de la Ruta, ${pl2(Object.values(g('fin')||{}).reduce((a,x)=>a+((x&&x.s)||0),0),'estrella','estrellas')} de finales, ${pl2(Object.keys(g('logros')||{}).length,'logro','logros')} y racha de ${pl2(r.cur||0,'día','días')}.`}
function bkRestore(o){
  const old={};for(const k of bkKeys())old[k]=localStorage.getItem(k);
  try{for(const k in old)localStorage.removeItem(k);for(const k in o.data)localStorage.setItem(k,o.data[k])}
  catch(e){for(const k of bkKeys())localStorage.removeItem(k);for(const k in old)try{localStorage.setItem(k,old[k])}catch(e2){}
    bk.err='No se ha podido restaurar (falta espacio en el navegador). Tu progreso sigue como estaba.';bk.mode='restore';render();return}
  bkDone=true;location.reload()}
// dentro del visor de Claude las descargas pasan por su permiso «downloads»; fuera (GitHub Pages, archivo local) un enlace normal
const dlP=(window.claude&&typeof window.claude.use==='function')?Promise.resolve().then(()=>window.claude.use('downloads')).catch(()=>null):Promise.resolve(undefined);
async function bkDownload(){
  const dl=await dlP;
  if(dl!==undefined){
    if(!dl){toast('Aquí no se pueden descargar archivos: usa «Copiar código».');return}
    try{await dl.save({filename:`ajedraco-copia-${today()}.json`,data:JSON.stringify(bkData(false))});bkMark();toast('Copia guardada. Guárdala en un sitio seguro: Drive, correo…');render()}
    catch(e){const c=e&&e.code;if(c==='declined')return;toast(c==='host_unavailable'?'Esta app no puede guardar archivos: usa «Copiar código» o abre Ajedraco en el navegador.':c==='rate_limited'?'Espera un momento y vuelve a intentarlo.':'No se ha podido descargar aquí: usa «Copiar código».')}
    return}
  const s=JSON.stringify(bkData(false)),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));a.download=`ajedraco-copia-${today()}.json`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000);
  bkMark();toast('Copia descargada. Guárdala en un sitio seguro: Drive, correo…');render()}
// ---------- copias sin pensar ----------
// Guardar la copia con un toque: el menú de compartir del móvil (Guardar en Archivos / iCloud, Drive, enviártela…);
// donde no lo hay, o no admite archivos, se descarga. Android solo comparte ciertos tipos: si no acepta .json, va como .txt.
// Un aviso arriba recuerda guardarla: cada semana si has avanzado (dos si el navegador protege tus datos) y, en iPhone o iPad
// sin instalar, desde el primer día, porque Safari puede borrar los datos de una web tras 7 días sin abrirla.
let bkShareFx=!/[?&]test\b/.test(location.search),bkNagFx=bkShareFx;
const actSig=()=>`${games.length}|${pst.n||0}|${(rpg&&rpg.xp)||0}`;
function bkMark(){store.set('bkLast',today());store.set('bkSig',actSig());store.set('bkSnooze',0)}
async function bkShare(){
  if(bkShareFx&&navigator.share&&navigator.canShare){
    const s=JSON.stringify(bkData(false)),n=`ajedraco-copia-${today()}`;let f=null;
    try{for(const [ext,ty] of [['json','application/json'],['txt','text/plain']]){const x=new File([s],`${n}.${ext}`,{type:ty});if(navigator.canShare({files:[x]})){f=x;break}}}catch(e){}
    if(f)try{await navigator.share({files:[f],title:'Copia de Ajedraco'});bkMark();toast('Copia guardada.');render();return}
      catch(e){if(e&&e.name==='AbortError')return}}
  return bkDownload()}
function bkNagH(){
  if(!bkNagFx||store.get('bkSnooze',0)>dnum(today()))return'';
  if(tab==='play'&&game&&!over&&moves.length>(game.base||0))return'';  // nunca a mitad de partida
  if(act&&act.type!=='review')return'';  // ni a mitad de un ejercicio
  const xp=(rpg&&rpg.xp)||0,prog=games.length>=1||(pst.n||0)>=3||xp>=60;if(!prog)return'';
  const last=store.get('bkLast',''),days=last?dnum(today())-dnum(last):null,moved=store.get('bkSig','')!==actSig(),ios=iosWeb();
  if(last&&!moved)return'';
  if(!(ios&&!last||days!=null&&days>=(persistOK&&!ios?14:7)||days==null&&(games.length>=3||(pst.n||0)>=10||xp>=150)))return'';
  const t=ios?`<b>Guarda tu progreso.</b> En el iPhone y el iPad, Safari puede borrarlo si pasas 7 días sin abrir Ajedraco. Guarda una copia${last?' (la última es de hace '+days+' días)':''} o añádela a la pantalla de inicio: Compartir → Añadir a pantalla de inicio.`
    :last?`<b>Guarda una copia de tu progreso.</b> La última es de hace ${days} días y has avanzado desde entonces.`
    :`<b>Guarda una copia de tu progreso.</b> Solo vive en este navegador: si borras sus datos o cambias de móvil, se pierde.`;
  return `<p>${t}</p><div class="lact"><button class="btn pri" data-a="bknow">Guardar copia</button><button class="btn" data-a="bklater">Ahora no</button></div>`}
function bkNagR(){const el=$('bkNag');if(!el)return;const h=bkNagH();el.hidden=!h;if(h!==el.dataset.h){el.innerHTML=h;el.dataset.h=h}}
const escH=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
