// «Reescribe la historia»: en cada partida de maestros busca la jugada que decidió la derrota del bando perdedor
// (la que más empeoró su posición cuando aún no estaba perdido) y guarda en maestros.json: hp (media jugada),
// hev (evaluación antes, desde el perdedor, en centipeones) y hdrop (lo que perdió con su jugada).
// Uso: node build_historia.js   (lee y reescribe maestros.json; no toca el resto de campos)
const fs = require('fs'), path = require('path'), C = require('./chess'), G = C.G, {createSF} = require('./sf');
const P = path.join(__dirname, 'maestros.json'), START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', MATE = 100000;
const S = x => x.mate != null ? (x.mate > 0 ? MATE - x.mate : -MATE - x.mate) : x.cp;
(async () => {
  const M = JSON.parse(fs.readFileSync(P, 'utf8')), sf = await (createSF()).init();
  for (const g of M) {
    const loser = g.res === '1-0' ? 'b' : g.res === '0-1' ? 'w' : null; if (!loser) { console.log(g.id, 'sin perdedor'); continue; }
    C.setFen(START); let best = null;
    for (let p = 0; p < g.mv.length; p++) {
      const side = p % 2 === 0 ? 'w' : 'b';
      if (side === loser && p >= 6 && G.legal().length > 1) {
        const fen = C.getFen(), b = (await sf.analyse(fen, {movetime: 400}))[0], before = b ? S(b) : 0;
        C.play(g.mv[p]); let after;
        if (C.isMate()) after = -MATE; else { const a = (await sf.analyse(C.getFen(), {movetime: 400}))[0]; after = a ? -S(a) : 0; }
        C.setFen(fen);
        const drop = before - after;
        if (before >= -150 && (!best || drop > best.drop)) best = {p, before, after, drop};
      }
      C.play(g.mv[p]);
    }
    if (best) { g.hp = best.p; g.hev = Math.max(-MATE, Math.min(MATE, best.before)); g.hdrop = Math.min(MATE, best.drop); }
    console.log(g.id.padEnd(14), loser, best ? `media jugada ${best.p} (jugada ${Math.floor(best.p / 2) + 1}${best.p % 2 ? '…' : '.'} ${g.mv[best.p]}) antes ${best.before} después ${best.after}` : 'nada');
  }
  fs.writeFileSync(P, JSON.stringify(M)); sf.quit(); process.exit(0);
})().catch(e => { console.error('ERROR', e.message); process.exit(1); });
