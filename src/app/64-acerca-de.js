// ---------- acerca de: privacidad, créditos y licencias ----------
let aboutUI={open:false,ret:null};
const APP_VER='@@VERSION@@';
function aboutCard(){return `<div class="grab" aria-hidden="true"></div><div class="rpgh"><div class="rpgw"><h2 id="aboutT" class="casat">Acerca de Ajedraco</h2></div><button class="xbtn" data-a="aboutclose" aria-label="Cerrar">✕</button></div>
  <p>Ajedrez para aprender jugando, en español. Gratis, sin anuncios y sin cuentas.</p>
  <p class="sub">Versión ${APP_VER} · <a href="https://github.com/isaugar/CheesMaster/blob/main/CHANGELOG.md" target="_blank" rel="noopener">novedades</a></p>
  <h3 class="lab">Privacidad</h3><ul>
  <li>No hay cuentas ni servidor propio: tu progreso se guarda solo en este navegador. Por eso conviene hacer copias de seguridad (en el Entrenador).</li>
  <li>No usa cookies ni herramientas de analítica, y no envía tus datos a nadie.</li>
  <li>Solo se conecta a otros sitios cuando hace falta: a Lichess o Chess.com si importas tus partidas, y a una copia pública de Stockfish si tu navegador no puede usar la que trae la app.</li></ul>
  <h3 class="lab">Créditos y licencias</h3><ul>
  <li><b>Stockfish</b>, el motor de ajedrez, con licencia GPL v3: <a href="https://github.com/official-stockfish/Stockfish" target="_blank" rel="noopener">código de Stockfish</a> y versión para navegador de <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">stockfish.js</a>.</li>
  <li>Letras <b>Inter</b> y <b>Archivo</b>, con licencia SIL Open Font License 1.1.</li>
  <li>Los desafíos salen de partidas de práctica analizadas con Stockfish. Los estudios clásicos y las partidas históricas son de dominio público.</li>
  <li>Ajedraco (antes Cheesmaster) © 2026 Iván Saugar Peinado (isaugar). Todos los derechos reservados: la app se puede usar gratis, pero su código no se puede copiar ni reutilizar sin permiso (<a href="https://github.com/isaugar/CheesMaster/blob/main/LICENSE" target="_blank" rel="noopener">licencia</a>).</li></ul>`}
function aboutSheet(){const d=$('aboutDlg');if(!d)return;d.hidden=!aboutUI.open;if(!aboutUI.open){aboutSheet.last=null;return}document.body.classList.add('noscroll');
  const h=aboutCard();if(h!==aboutSheet.last){$('aboutIn').innerHTML=h;aboutSheet.last=h}}
function aboutShow(v){if(v===aboutUI.open)return;aboutUI.open=v;if(v){hoyOpen=false;rpgUI.open=false;casaUI.open=false;aboutUI.ret=document.activeElement}render();
  if(v){const x=document.querySelector('#aboutIn .xbtn');if(x)x.focus()}else if(aboutUI.ret&&aboutUI.ret.isConnected)aboutUI.ret.focus()}
// que el navegador no borre el progreso cuando le falte espacio: se pide una vez, cuando ya hay algo que perder
let persistOK=null;
function persistAsk(){if(persistOK!==null||!navigator.storage||!navigator.storage.persisted)return;persistOK=false;
  navigator.storage.persisted().then(p=>{persistOK=p;if(p||store.get('persistAsk',false))return;
    if(games.length>=1||(pst.n||0)>=5||(rpg&&rpg.xp>=150)){store.set('persistAsk',true);navigator.storage.persist().then(q=>{persistOK=q}).catch(()=>{})}}).catch(()=>{})}
const iosWeb=()=>/iP(hone|ad|od)/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;

