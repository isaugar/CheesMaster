// «Adivina la valoración»: posiciones variadas valoradas con Stockfish, repartidas por igual entre cinco franjas
// (ganan blancas, mejor blancas, igualada, mejor negras, ganan negras). Se descartan las que caen cerca del borde
// entre dos franjas y las que están a mitad de un cambio de piezas (la valoración engaña a simple vista).
// Uso: node build_valor.js   → escribe valor.json: [[fen, valoración en centipeones desde las blancas (o ±mate), mejor jugada uci], …]
const fs = require('fs'), path = require('path'), C = require('./chess'), G = C.G, {createSF} = require('./sf');
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', MATE = 100000;
const VAL = {p: 100, n: 300, b: 300, r: 500, q: 900, k: 0};
const PER = +(process.env.PER || 40), DEPTH = +(process.env.DEPTH || 16);
// franjas (centipeones, desde las blancas): <=-300 | -300..-100 | -100..100 | 100..300 | >=300; margen de 30 a cada lado del borde
const BANDS = [-300, -100, 100, 300], MARGIN = 30;
const band = v => v <= -300 ? 0 : v <= -100 ? 1 : v < 100 ? 2 : v < 300 ? 3 : 4;
const nearEdge = v => Math.abs(v) < 2000 && BANDS.some(b => Math.abs(v - b) < MARGIN);
const material = fen => { let s = 0; for (const ch of fen.split(' ')[0]) { const t = ch.toLowerCase(); if (VAL[t] != null) s += ch === t ? -VAL[t] : VAL[t]; } return s; };
(async () => {
  const cand = [];
  // 1) posiciones de los desafíos, antes del fallo (suelen estar equilibradas o con ventaja pequeña)
  for (const l of fs.readFileSync(path.join(__dirname, 'puzzles.jsonl'), 'utf8').split('\n')) { if (!l.trim()) continue; const p = JSON.parse(l); cand.push({fen: p.fen, src: 'puz'}); }
  // 2) partidas de maestros, cada 5 medias jugadas desde la 14
  for (const g of JSON.parse(fs.readFileSync(path.join(__dirname, 'maestros.json'), 'utf8'))) {
    C.setFen(START); for (let p = 0; p < g.mv.length; p++) { if (p >= 14 && p % 5 === 0 && p < g.mv.length - 4) cand.push({fen: C.getFen(), src: 'gm:' + g.id}); C.play(g.mv[p]); }
  }
  // 3) posiciones de la escuela de finales
  try { for (const f of JSON.parse(fs.readFileSync(path.join(__dirname, 'finales.json'), 'utf8'))) if (f.fen) cand.push({fen: f.fen, src: 'fin'}); } catch (e) {}
  // orden determinista pero mezclado
  let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
  const sf = await (createSF()).init(), out = [[], [], [], [], []], seen = new Set();
  let n = 0;
  for (const c of cand) {
    if (out.every(b => b.length >= PER)) break;
    const k = c.fen.split(' ').slice(0, 2).join(' '); if (seen.has(k)) continue; seen.add(k);
    C.setFen(c.fen); const L = G.legal(); if (L.length < 2 || G.inCheck(G.T)) continue;
    const r = (await sf.analyse(c.fen, {depth: DEPTH}))[0]; n++; if (!r) continue;
    let v = r.mate != null ? (r.mate > 0 ? MATE - r.mate : -MATE - r.mate) : r.cp; if (G.T === 'b') v = -v;
    if (nearEdge(v)) continue;
    // a mitad de un cambio: la mejor jugada recupera material y la valoración se aleja mucho del material que se ve
    const best = r.move, to = best.slice(2, 4), sq = 'abcdefgh'.indexOf(to[0]) + (8 - +to[1]) * 8, cap = G.B[sq];
    if (cap && VAL[cap.toLowerCase()] >= 300 && Math.abs(v) < 2000 && Math.abs(v - material(c.fen)) > 250) continue;
    const b = band(v); if (out[b].length >= PER) continue;
    out[b].push([c.fen.split(' ').slice(0, 4).join(' ') + ' 0 1', Math.max(-MATE, Math.min(MATE, v)), best, c.src.startsWith('gm') ? 1 : c.src === 'fin' ? 2 : 0]);
    if (n % 20 === 0) console.log(n, out.map(b => b.length).join(' '));
  }
  console.log('analizadas', n, 'por franja', out.map(b => b.length).join(' '));
  fs.writeFileSync(path.join(__dirname, 'valor.json'), JSON.stringify(out.flat()));
  sf.quit(); process.exit(0);
})().catch(e => { console.error('ERROR', e.message); process.exit(1); });
