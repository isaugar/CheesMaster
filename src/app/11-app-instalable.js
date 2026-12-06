// ---------- app instalable (en la web publicada) ----------
// En GitHub Pages: service worker para funcionar sin conexión y aviso para instalar. En Claude o en un archivo local, nada.
const onPages=/github\.io$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let instEv=null;
if(onPages&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;render()});
addEventListener('appinstalled',()=>{instEv=null;store.set('instNo','x');toast('¡Cheesmaster instalada! Ya la tienes como una app.');render()});
function instCard(){
  const no=store.get('instNo','');if(!onPages||standalone()||no==='x'||(no&&dnum(today())-dnum(no)<30))return'';
  if(instEv)return`<h2>Instala Cheesmaster</h2><p class="sub">Tenla como una app: con su icono, a pantalla completa y funcionando sin conexión.</p><div class="lact"><button class="btn pri" data-a="instgo">Instalar</button><button class="btn" data-a="instno">Ahora no</button></div>`;
  if(isIOS)return`<h2>Instala Cheesmaster</h2><p class="sub">En iPhone o iPad: toca <b>Compartir</b> (el cuadrado con la flecha) y luego <b>Añadir a pantalla de inicio</b>. Funcionará como una app, también sin conexión.</p><div class="lact"><button class="btn" data-a="instno">Entendido</button></div>`;
  return''}

