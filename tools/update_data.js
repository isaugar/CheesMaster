// Mete en ../index.html los ejercicios de la Ruta (ruta.json) y los desafíos (puzzles.jsonl)
// Uso: node update_data.js [más archivos .jsonl]
const fs = require('fs'), path = require('path');
const C = require('./chess'); const G = C.G;
const HTML = process.env.CM_TARGET || path.join(__dirname, '..', 'index.html');  // el montaje lo usa sobre el archivo de la app
const files = [path.join(__dirname, 'puzzles.jsonl'), ...process.argv.slice(2)];
const ruta = JSON.parse(fs.readFileSync(path.join(__dirname, 'ruta.json'), 'utf8'));
for (const n of ruta) for (const t of n.temas) for (const e of t.ej || []) { delete e.umbral; delete e.alt; }

// validar: jugadas legales, sin repetidos, los mates acaban en mate
// (y sin las posiciones que ya salen como ejercicio en la Ruta)
const enRuta = new Set(); for (const n of ruta) for (const t of n.temas) for (const e of t.ej || []) enRuta.add(e.fen.split(' ').slice(0, 2).join(' '));
let puz = [], seen = new Set(), bad = 0, rutaN = 0;
for (const f of files) for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
  if (!l.trim()) continue; const p = JSON.parse(l);
  const k = p.fen.split(' ').slice(0, 2).join(' '); if (seen.has(k)) { bad++; continue; }
  try {
    C.setFen(p.fen); if (G.inCheck(G.T === 'w' ? 'b' : 'w')) throw 0;
    C.play(p.om); if (enRuta.has(C.getFen(1).split(' ').slice(0, 2).join(' '))) { rutaN++; continue; } for (const u of p.sol) C.play(u);
    if (p.th.some(t => /^mate\d/.test(t)) && !C.isMate()) throw 0;
    if (p.sol.length % 2 === 0) throw 0;
    seen.add(k); puz.push(p);
  } catch (e) { bad++; }
}
// dificultad aproximada a escala humana (tipo de problema + profundidad que necesita Stockfish + longitud)
const { rateOf, depthFromLegacy } = require('./rating');
for (const p of puz) { const d = p.d || depthFromLegacy(p); p.r = rateOf(p.th, Math.ceil(p.sol.length / 2), d); }
// cada desafío tiene una clave fija (su posición y la jugada del rival): así lo que ya has hecho no se pierde al añadir más
const fenN = p => p.fen.split(' ').slice(0, 4).join(' ') + ' 0 1';
const puzKey = p => { let h = 2166136261; for (const ch of fenN(p) + ' ' + p.om) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
// los que ya estaban publicados (puzzles_v1.txt, en su orden de entonces) se quedan siempre
// y también los de la última versión publicada (puzzles_publicados.txt): al añadir desafíos no se quita ninguno
const leerClaves = f => fs.existsSync(path.join(__dirname, f)) ? fs.readFileSync(path.join(__dirname, f), 'utf8').trim().split(',') : [];
const V1 = new Set([...leerClaves('puzzles_v1.txt'), ...leerClaves('puzzles_publicados.txt')]);
// equilibrar: los mates en 1 y las piezas colgadas salen muchísimo; nos quedamos con un máximo de cada
function cap(th, MAX) {
  const L = puz.filter(p => p.th.includes(th)); if (L.length <= MAX) return;
  const keep = new Set(L.filter(p => V1.has(puzKey(p)))), rest = L.filter(p => !keep.has(p)).sort((a, b) => a.fen < b.fen ? -1 : 1), room = Math.max(0, MAX - keep.size);
  if (room) { const st = Math.max(1, Math.floor(rest.length / room)); rest.filter((_, i) => i % st === 0).slice(0, room).forEach(p => keep.add(p)); }
  puz = puz.filter(p => !p.th.includes(th) || keep.has(p));
}
cap('mate1', 150);
cap('colgada', 180);
puz.sort((a, b) => a.r - b.r);
{ const K = new Set(); for (const p of puz) { const k = puzKey(p); if (K.has(k)) throw new Error('dos desafíos con la misma clave: ' + k); K.add(k); }
  const lost = [...V1].filter(k => !K.has(k)); if (lost.length) console.log(`aviso: ${lost.length} desafíos publicados ya no están`); }
// otras primeras jugadas que también ganan (comprobadas con Stockfish en puzzles_alt.json): la app las da por buenas
const ALTJ = path.join(__dirname, 'puzzles_alt.json'), ALT = fs.existsSync(ALTJ) ? JSON.parse(fs.readFileSync(ALTJ, 'utf8')) : {};
const arr = puz.map(p => { const f = p.fen.split(' ').slice(0, 4).join(' ') + ' 0 1', a = [f, p.om, p.sol.join(' '), p.r, p.th.join(' ')]; const alt = ALT[f + ' ' + p.om]; if (alt && alt.length) a.push(alt.join(' ')); return a; });
let s = fs.readFileSync(HTML, 'utf8');
s = s.replace(/\/\*RUTA\*\/[\s\S]*?\/\*FINRUTA\*\//, '/*RUTA*/' + JSON.stringify(ruta) + '/*FINRUTA*/');
s = s.replace(/\/\*PUZ\*\/[\s\S]*?\/\*FINPUZ\*\//, '/*PUZ*/' + JSON.stringify(arr) + '/*FINPUZ*/');
// escuela de finales (posiciones ya comprobadas por build_finales.js)
const FINJ = path.join(__dirname, 'finales.json');
const GMJ = path.join(__dirname, 'maestros.json');
if (fs.existsSync(GMJ)) s = s.replace(/\/\*GM\*\/[\s\S]*?\/\*FINGM\*\//, () => '/*GM*/' + JSON.stringify(JSON.parse(fs.readFileSync(GMJ, 'utf8'))) + '/*FINGM*/');
// «Adivina la valoración» (posiciones valoradas por build_valor.js)
const VALJ = path.join(__dirname, 'valor.json');
if (fs.existsSync(VALJ)) s = s.replace(/\/\*VAL\*\/[\s\S]*?\/\*FINVAL\*\//, () => '/*VAL*/' + JSON.stringify(JSON.parse(fs.readFileSync(VALJ, 'utf8'))) + '/*FINVAL*/');
if (fs.existsSync(FINJ)) s = s.replace(/\/\*FIN\*\/[\s\S]*?\/\*FINFIN\*\//, () => '/*FIN*/' + JSON.stringify(JSON.parse(fs.readFileSync(FINJ, 'utf8'))) + '/*FINFIN*/');
fs.writeFileSync(HTML, s);
const th = {}; for (const p of puz) for (const t of p.th) th[t] = (th[t] || 0) + 1;
console.log(`${puz.length} desafíos (${bad} descartados, ${rutaN} en la Ruta)`, th);
