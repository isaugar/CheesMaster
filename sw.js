// Ajedraco (antes Cheesmaster): funcionamiento sin conexión. La caché se sigue llamando «cheesmaster-» para que se limpien las antiguas.
// - La página (index.html) va primero a la red, para recibir siempre la última versión; si no hay conexión, sale de la caché.
// - La aplicación (app.<huella>.js), Stockfish, letras, iconos y logo salen de la caché: el nombre de la app cambia
//   con cada versión, así que nunca se mezcla una página nueva con una app vieja.
// VERSION la actualiza tools/sw_version.js con una huella de los archivos: al cambiar, se borra la caché antigua.
const VERSION = '01e0ba74d4';
const CACHE = 'cheesmaster-' + VERSION;
const APP = './app.1a62571009.js';
const CORE = [
  './', APP, './manifest.webmanifest', './logo.svg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './stockfish/stockfish-19-lite-single.js', './stockfish/stockfish-19-lite-single.wasm',
  './fonts/inter-latin-wght.woff2', './fonts/archivo-latin-wght.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(CORE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => null))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('cheesmaster-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // el CDN de respaldo de Stockfish va directo a la red
  const page = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (page) {
    // red primero (con un límite de espera), caché si no hay conexión
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 6000);
        const res = await fetch(req, { signal: ctl.signal, cache: 'no-cache' });
        clearTimeout(t);
        if (res.ok) cache.put('./', res.clone());
        return res;
      } catch (err) {
        return (await cache.match('./')) || (await cache.match(req)) || Response.error();
      }
    })());
    return;
  }
  // resto: caché primero y, si no está, red (y se guarda)
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') cache.put(req, res.clone());
    return res;
  })());
});
