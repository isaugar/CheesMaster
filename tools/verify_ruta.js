// Verifica los ejercicios con Stockfish y escribe ruta.json con soluciones completas y jugadas aceptadas.
const fs = require('fs');
const C = require('./chess');
const { createSF, score } = require('./sf');
const G = C.G;
const RUTA = require('./ruta_src');

(async () => {
  const sf = await createSF().init();
  let problems = 0;
  for (const niv of RUTA) for (const tema of niv.temas) {
    if (tema.tipo === 'practica') { C.setFen(tema.fen); if (G.inCheck(G.T === 'w' ? 'b' : 'w')) { console.log('⚠ práctica ilegal'); problems++; } const l = await sf.analyse(tema.fen, { depth: 18 }); console.log(`[${tema.id}] práctica: ${l[0].mate ? 'mate en ' + l[0].mate : l[0].cp}`); continue; }
    if (tema.tipo !== 'ej') continue;
    for (const [i, e] of tema.ej.entries()) {
      C.setFen(e.fen);
      const ilegal = G.inCheck(G.T === 'w' ? 'b' : 'w');
      if (ilegal || G.B.filter(x => x === 'K').length !== 1 || G.B.filter(x => x === 'k').length !== 1) { console.log(`[${tema.id} ${i + 1}] ⚠ POSICIÓN ILEGAL`); problems++; continue; }
      const me = G.T, sol = [], acc = [];
      const want = e.mate || 1;
      for (let k = 0; k < want; k++) {
        const fen = C.getFen();
        const L = await sf.analyse(fen, { depth: e.umbral ? 14 : 18, multipv: e.umbral ? 60 : 6 });
        const b = score(L[0]);
        let ok;
        if (L[0].mate > 0) ok = L.filter(l => l.mate > 0 && l.mate <= L[0].mate + (e.mate ? 0 : 1));
        else if (e.umbral) ok = L.filter(l => score(l) >= e.umbral);
        else ok = L.filter(l => !(l.mate < 0) && score(l) >= b - Math.max(60, Math.abs(b) * 0.1));
        const rest = L.filter(l => !ok.includes(l));
        const gap = rest.length ? b - score(rest[0]) : 9999;
        acc.push([...new Set(ok.map(l => l.move).concat(k === 0 && e.alt ? e.alt : []))]);
        const tag = `[${tema.id} ${i + 1}.${k + 1}]`;
        console.log(`${tag} mejor ${L[0].move} (${L[0].mate ? 'M' + L[0].mate : L[0].cp}) aceptadas ${ok.map(l => l.move).join(',')} ventaja sobre la siguiente ${gap}`);
        if (e.mate && !(L[0].mate > 0 && L[0].mate <= want - k)) { console.log('  ⚠ no es mate en ' + (want - k)); problems++; }
        if (!e.mate && gap < 150 && !(e.alt && k === 0) && !e.umbral) { console.log('  ⚠ poco margen'); problems++; }
        if (b < 150 && !L[0].mate && tema.id !== 'valor' && !e.tablas) { console.log('  ⚠ la solución no gana claramente'); problems++; }
        sol.push(L[0].move); C.play(L[0].move);
        if (C.isMate() || k === want - 1) break;
        const R = await sf.analyse(C.getFen(), { depth: 16 });
        sol.push(R[0].move); C.play(R[0].move);
      }
      e.sol = sol; e.acc = acc; e.side = me;
    }
  }
  sf.quit();
  fs.writeFileSync(require('path').join(__dirname, 'ruta.json'), JSON.stringify(RUTA));
  console.log(problems ? `\n${problems} avisos` : '\nTodo correcto');
})();
