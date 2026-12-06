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
// equilibrar: los mates en 1 salen muchísimo; nos quedamos con un máximo
const MAX_MATE1 = 70;
let m1 = puz.filter(p => p.th.includes('mate1'));
if (m1.length > MAX_MATE1) { m1.sort((a, b) => a.fen < b.fen ? -1 : 1); const keep = new Set(m1.filter((_, i) => i % Math.ceil(m1.length / MAX_MATE1) === 0)); puz = puz.filter(p => !p.th.includes('mate1') || keep.has(p)); }
// las piezas colgadas también abundan: dejamos un máximo para que no dominen
const MAX_COLGADA = 90;
let cg = puz.filter(p => p.th.includes('colgada'));
if (cg.length > MAX_COLGADA) { cg.sort((a, b) => a.fen < b.fen ? -1 : 1); const keep = new Set(cg.filter((_, i) => i % Math.ceil(cg.length / MAX_COLGADA) === 0)); puz = puz.filter(p => !p.th.includes('colgada') || keep.has(p)); }
puz.sort((a, b) => a.r - b.r);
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
