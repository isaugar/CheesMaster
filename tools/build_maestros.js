// Comprueba las partidas de maestros_src.js con el motor del juego y las analiza con Stockfish.
// Para cada jugada que adivinas guarda las mejores alternativas con su valoración, la de la jugada del maestro
// y si es una «jugada clave» (la única buena). Escribe maestros.json.
// Uso: node build_maestros.js [--movetime 800] [ids...]  (con ids, solo vuelve a analizar esas; las demás se reutilizan si no han cambiado)
const C = require('./chess.js'), G = C.G, SRC = require('./maestros_src.js');
const {createSF} = require('./sf.js');
const MATE = 100000, START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const S = r => r.mate != null ? (r.mate > 0 ? MATE - (2 * r.mate - 1) : -(MATE - 2 * Math.abs(r.mate))) : r.cp;
const wp = s => { const c = Math.max(-1500, Math.min(1500, s)); return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * c)) - 1); };
function sanToUci(san) {
  const s = san.replace(/[+#!?]/g, '');
  const L = G.legal();
  if (s === 'O-O' || s === 'O-O-O') { const m = L.filter(m => m.p.toLowerCase() === 'k' && Math.abs((m.t & 7) - (m.f & 7)) === 2 && ((m.t & 7) > (m.f & 7)) === (s === 'O-O')); if (m.length !== 1) throw new Error('enroque ' + san); return C.uci(m[0]); }
  const x = s.match(/^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBN]))?$/); if (!x) throw new Error('SAN rara ' + san);
  const [, pc, ff, fr, to, pr] = x, t = C.sqi(to);
  const c = L.filter(m => m.t === t && m.p.toLowerCase() === (pc ? pc.toLowerCase() : 'p') && (!ff || 'abcdefgh'[m.f & 7] === ff) && (!fr || String(8 - (m.f >> 3)) === fr) && ((m.pr || '').toLowerCase() === (pr || '').toLowerCase()));
  if (c.length !== 1) throw new Error(`${san}: ${c.length} candidatas en ${C.getFen()}`);
  return C.uci(c[0]);
}
(async () => {
  const mt = +(process.argv[process.argv.indexOf('--movetime') + 1]) || 800;
  const only = process.argv.slice(2).filter(a => !/^--|^\d+$/.test(a));
  const fs = require('fs'), P = require('path').join(__dirname, 'maestros.json');
  const old = fs.existsSync(P) ? JSON.parse(fs.readFileSync(P, 'utf8')) : [];
  const sf = await (createSF()).init();
  const out = [];
  for (const g of SRC) {
    C.setFen(START); const mv = [];
    for (const tok of g.pgn.split(/\s+/)) { const san = tok.replace(/^\d+\.+/, ''); if (!san) continue; const u = sanToUci(san); mv.push(u); C.play(u); }
    if (/#$/.test(g.pgn) && !C.isMate()) throw new Error(g.id + ': no acaba en mate');
    const from = (g.from - 1) * 2 + (g.side === 'b' ? 1 : 0);
    if (from >= mv.length) throw new Error(g.id + ': from fuera de la partida');
    const {pgn, ...meta} = g, prev = old.find(o => o.id === g.id);
    if (only.length && !only.includes(g.id) && prev && prev.mv.join() === mv.join() && prev.from === from) { out.push({...meta, from, mv, an: prev.an}); console.log(g.id, '(sin cambios)'); continue; }
    const an = {}; let nk = 0, ng = 0;
    C.setFen(START);
    for (let p = 0; p < mv.length; p++) {
      if (p >= from && (p % 2 === 0) === (g.side === 'w') && G.legal().length > 1) {
        const fen = C.getFen(), r = await sf.analyse(fen, {movetime: mt, multipv: 6});
        const c = r.map(x => [x.move, S(x)]);
        let ms = (c.find(x => x[0] === mv[p]) || [])[1];
        if (ms == null) { C.play(mv[p]); if (C.isMate()) ms = MATE - 1; else { const o = (await sf.analyse(C.getFen(), {movetime: mt}))[0]; ms = o ? -S(o) : 0; } C.setFen(fen); }
        const last = p > 0 ? mv[p - 1].slice(2, 4) : '', recap = mv[p].slice(2, 4) === last;
        const key = c[0][0] === mv[p] && c.length > 1 && wp(c[0][1]) - wp(c[1][1]) >= 15 && !recap ? 1 : 0;
        an[p] = [c, ms, key]; ng++; nk += key;
      }
      C.play(mv[p]);
    }
    out.push({...meta, from, mv, an});
    console.log(`${g.id.padEnd(14)} ${mv.length} medias jugadas · ${ng} para adivinar · ${nk} clave`);
  }
  fs.writeFileSync(P, JSON.stringify(out));
  console.log('maestros.json', (fs.statSync(P).size / 1024).toFixed(1), 'KB');
  sf.quit(); process.exit(0);
})().catch(e => { console.error('ERROR', e.message); process.exit(1); });
