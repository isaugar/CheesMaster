// Pone en sw.js una huella de los archivos de la app: cuando cambian, el navegador renueva la caché sin conexión.
// Uso: node tools/sw_version.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const files = ['index.html', 'manifest.webmanifest', 'logo.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'icons/apple-touch-icon.png', 'stockfish/stockfish-19-lite-single.js', 'stockfish/stockfish-19-lite-single.wasm',
  'fonts/inter-latin-wght.woff2', 'fonts/archivo-latin-wght.woff2'];
const h = crypto.createHash('sha1');
for (const f of files) h.update(fs.readFileSync(path.join(root, f)));
const v = h.digest('hex').slice(0, 10);
const p = path.join(root, 'sw.js');
const s = fs.readFileSync(p, 'utf8').replace(/const VERSION = '[^']*';/, `const VERSION = '${v}';`);
fs.writeFileSync(p, s);
console.log('sw.js versión', v);
