// Comprueba las posiciones de finales_src.js con Stockfish y escribe finales.json.
// Ganar (mate/corona): debe estar ganada para el que mueve. Tablas: el que mueve debe aguantar (valoración cercana a 0).
// Uso: node build_finales.js [--movetime 4000]
const C = require('./chess.js'), G = C.G, SRC = require('./finales_src.js');
const {createSF, score} = require('./sf.js');
const MATE = 30000;
(async () => {
  // --meta: solo actualiza textos y opciones (sin volver a analizar las posiciones)
  if (process.argv.includes('--meta')) {
    const fs = require('fs'), p = require('path').join(__dirname, 'finales.json'), old = JSON.parse(fs.readFileSync(p, 'utf8'));
    const out = SRC.map(F => { const o = old.find(x => x.id === F.id); if (!o) throw new Error('falta analizar ' + F.id); const {fens, ...rest} = F; return {...rest, pos: o.pos.filter(x => fens.includes(x.fen))}; });
    fs.writeFileSync(p, JSON.stringify(out)); console.log('finales.json (meta):', out.map(f => `${f.id} ${f.pos.length}`).join(' · ')); process.exit(0);
  }
  const sf = await (createSF()).init();
  const mt = +(process.argv[process.argv.indexOf('--movetime') + 1]) || 4000;
  const out = [];
  for (const F of SRC) {
    const ok = [];
    for (const fen of F.fens) {
      C.setFen(fen);
      if (G.B.filter(x => x === 'K').length !== 1 || G.B.filter(x => x === 'k').length !== 1) { console.log('  ILEGAL (reyes)', fen); continue; }
      if (!G.legal().length) { console.log('  sin jugadas', fen); continue; }
      if (G.inCheck(G.T === 'w' ? 'b' : 'w')) { console.log('  ILEGAL (jaque al que no mueve)', fen); continue; }
      const r = await sf.analyse(fen, {movetime: mt});
      const line = r[0], mate = line.mate, cp = line.cp;
      let good, par = null, why;
      if (F.goal === 'tablas') { good = mate == null && Math.abs(cp) <= 60; why = mate != null ? `mate ${mate}` : `${cp} cp`; }
      else { good = (mate != null && mate > 0) || (mate == null && (cp >= 500 || (F.known && cp >= 150))); if (mate > 0) par = mate; why = mate != null ? `mate en ${mate}` : `${cp} cp`; }
      console.log(`${good ? 'OK  ' : 'NO  '} ${F.id.padEnd(14)} ${why.padEnd(12)} ${fen}`);
      if (good) ok.push(par != null ? {fen, par} : {fen});
    }
    if (!ok.length) { console.log('¡' + F.id + ' sin posiciones válidas!'); process.exit(1); }
    const {fens, ...rest} = F; out.push({...rest, pos: ok});
  }
  require('fs').writeFileSync(require('path').join(__dirname, 'finales.json'), JSON.stringify(out));
  console.log('finales.json:', out.map(f => `${f.id} ${f.pos.length}`).join(' · '));
  sf.quit(); process.exit(0);
})();
