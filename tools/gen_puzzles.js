// Genera desafíos tácticos a partir de partidas de práctica entre jugadores imperfectos.
// Uso: node gen_puzzles.js <partidas> <salida.jsonl> <semilla>   (FUERTES=1 para jugadores de 1320 a 2300)
const fs = require('fs');
const C = require('./chess');
const { createSF, score } = require('./sf');
const G = C.G;

const N = +process.argv[2] || 50, OUT = process.argv[3] || 'puz.jsonl';
let seed = +process.argv[4] || 1;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
Math.random = rnd; // el ruido del motor propio también usa esta semilla

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const PLAYERS = process.env.FUERTES === '3' ? [{ k: 'sf', elo: 2000 }, { k: 'sf', elo: 2200 }, { k: 'sf', elo: 2400 }, { k: 'sf', elo: 2600 }] : process.env.FUERTES === '2' ? [{ k: 'sf', elo: 1900 }, { k: 'sf', elo: 2100 }, { k: 'sf', elo: 2300 }, { k: 'sf', elo: 2500 }, { k: 'mine', d: 3, ms: 500, noise: 30 }] : process.env.FUERTES ? [{ k: 'mine', d: 3, ms: 400, noise: 35 }, { k: 'sf', elo: 1320 }, { k: 'sf', elo: 1500 }, { k: 'sf', elo: 1700 }, { k: 'sf', elo: 1900 }, { k: 'sf', elo: 2100 }, { k: 'sf', elo: 2300 }] : [
  { k: 'mine', d: 1, ms: 200, noise: 260 }, { k: 'mine', d: 2, ms: 300, noise: 90 }, { k: 'mine', d: 3, ms: 400, noise: 35 },
  { k: 'sf', elo: 1320 }, { k: 'sf', elo: 1500 }, { k: 'sf', elo: 1700 }, { k: 'sf', elo: 1900 }, { k: 'sf', elo: 2100 }, { k: 'sf', elo: 2300 },
];

function attacksFrom(sq) { // casillas atacadas por la pieza en sq (sin comprobar legalidad)
  const p = G.B[sq]; if (!p) return [];
  const r = sq >> 3, c = sq & 7, t = p.toLowerCase(), w = p < 'a', out = [];
  const on = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  if (t === 'p') { const rr = r + (w ? -1 : 1); for (const dc of [-1, 1]) if (on(rr, c + dc)) out.push(rr * 8 + c + dc); return out; }
  if (t === 'n' || t === 'k') { for (const [dr, dc] of (t === 'n' ? G.KN : G.KG)) if (on(r + dr, c + dc)) out.push((r + dr) * 8 + c + dc); return out; }
  const D = t === 'b' ? G.DB : t === 'r' ? G.DR : G.DQ;
  for (const [dr, dc] of D) { let rr = r + dr, cc = c + dc; while (on(rr, cc)) { out.push(rr * 8 + cc); if (G.B[rr * 8 + cc]) break; rr += dr; cc += dc; } }
  return out;
}
function rayBehind(sq) { // para alfiles/torres/damas: pares [primera pieza, la de detrás] en cada dirección
  const p = G.B[sq], r = sq >> 3, c = sq & 7, t = p.toLowerCase(), res = [];
  const D = t === 'b' ? G.DB : t === 'r' ? G.DR : t === 'q' ? G.DQ : [];
  for (const [dr, dc] of D) {
    let rr = r + dr, cc = c + dc, first = -1;
    while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const x = rr * 8 + cc; if (G.B[x]) { if (first < 0) first = x; else { res.push([first, x]); break; } } rr += dr; cc += dc; }
  }
  return res;
}
function themes(sol, mateN) {
  const th = [];
  if (mateN) return ['mate' + mateN];
  const me = G.T; const enemy = x => G.B[x] && G.cOf(G.B[x]) !== me;
  const before = {}; for (let s = 0; s < 64; s++) if (G.B[s] && G.cOf(G.B[s]) === me && 'brq'.includes(G.B[s].toLowerCase())) before[s] = attacksFrom(s).filter(enemy).map(x => G.B[x].toLowerCase());
  const m = C.play(sol[0]);
  const to = m.t, mv = VAL[m.p.toLowerCase()];
  const hit = attacksFrom(to).filter(enemy).map(x => G.B[x].toLowerCase());
  const big = hit.filter(t => VAL[t] > mv || t === 'k' || (VAL[t] >= 3 && t !== 'p'));
  if (big.length >= 2 && (hit.includes('k') || big.some(t => VAL[t] > mv))) th.push('horquilla');
  if ('brq'.includes(m.p.toLowerCase())) for (const [a, b] of rayBehind(to)) {
    if (!enemy(a) || !enemy(b)) continue;
    const ta = G.B[a].toLowerCase(), tb = G.B[b].toLowerCase();
    if ((ta === 'k' || ta === 'q') && VAL[tb] < VAL[ta] && tb !== 'p') th.push('enfilada');
    if ((tb === 'k' || tb === 'q' || tb === 'r') && VAL[tb] > VAL[ta]) th.push('clavada');
  }
  for (let s = 0; s < 64; s++) {
    if (s === to || !G.B[s] || G.cOf(G.B[s]) !== me || !'brq'.includes(G.B[s].toLowerCase())) continue;
    const now = attacksFrom(s).filter(enemy).map(x => G.B[x].toLowerCase());
    const was = before[s] || [];
    if (now.some(t => (t === 'k' || t === 'q') && !was.includes(t))) { th.push('descubierta'); break; }
  }
  if (m.pr) th.push('coronacion');
  G.unmake(m);
  let npm = 0; for (const p of G.B) if (p && !'pk'.includes(p.toLowerCase())) npm += VAL[p.toLowerCase()];
  if (npm <= 14) th.push('final');
  return [...new Set(th)];
}

(async () => {
  const sf = await createSF().init();
  let limit = -1;
  const setLimit = async e => { if (e === limit) return; if (e) { await sf.opt('UCI_LimitStrength', 'true'); await sf.opt('UCI_Elo', e); } else await sf.opt('UCI_LimitStrength', 'false'); limit = e; };
  const analyse = async (fen, mpv = 2, depth = 12) => { await setLimit(0); return sf.analyse(fen, { depth, multipv: mpv }); };
  const seen = new Set(fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l).fen) : []);
  let found = 0;

  for (let g = 0; g < N; g++) {
    const pw = PLAYERS[Math.floor(rnd() * PLAYERS.length)], pb = PLAYERS[Math.floor(rnd() * PLAYERS.length)];
    C.setFen(START);
    let prev = null, cool = 0; // {fen, best} de la posición anterior
    for (let ply = 0; ply < 160; ply++) {
      if (!G.legal().length || G.HM >= 100) break;
      const fen = C.getFen(Math.floor(ply / 2) + 1);
      if (ply < 8) { // apertura rápida, sin análisis
        await setLimit(1500 + Math.floor(rnd() * 4) * 200); const mv0 = rnd() < 0.3 ? C.uci(G.legal()[Math.floor(rnd() * G.legal().length)]) : await sf.bestmove(fen, 20);
        C.play(mv0); prev = null; continue; }
      const lines = await analyse(fen, 2, +(process.env.SCAN || 10));
      if (!lines.length) break;
      const bestS = score(lines[0]);
      // ¿la última jugada del rival ha regalado algo?
      if (cool > 0) cool--;
      if (prev && ply > 6 && !cool) {
        const swing = bestS + prev.best;
        const sec = lines[1] ? score(lines[1]) : -1e9;
        const MAXM = +(process.env.MAXM || 3), isMate = lines[0].mate > 0 && lines[0].mate <= MAXM;
        const unique = isMate ? (lines[0].mate === 1 || !(lines[1] && lines[1].mate > 0)) : sec <= bestS - 180;
        const F2 = process.env.FUERTES >= '2', skip = isMate && (lines[0].mate === 1 ? rnd() < (F2 ? 1 : 0.93) : rnd() < (F2 ? 0.6 : 0.5));
        if (!skip && !seen.has(prev.fen) && unique && (isMate || (bestS >= 180 && bestS < 2500 && swing >= 150 && prev.best > -500))) {
          const p = await buildPuzzle(fen, lines, analyse);
          if (p) {
            const rec = { fen: prev.fen, om: prev.move, sol: p.sol, r: p.r, d: p.d, th: p.th };
            if (p.r >= +(process.env.MIN_R || 0)) { seen.add(prev.fen); fs.appendFileSync(OUT, JSON.stringify(rec) + '\n'); found++; } cool = 8;
          }
          C.setFen(fen);
        }
      }
      // elegir jugada del jugador que mueve
      const pl = G.T === 'w' ? pw : pb;
      let mv;
      if (ply < 4 + Math.floor(rnd() * 6)) { const L = G.legal(); const top = lines.slice(0, 2).map(l => l.move); mv = rnd() < 0.5 ? top[Math.floor(rnd() * top.length)] : C.uci(L[Math.floor(rnd() * L.length)]); if (rnd() < 0.7) mv = top[0]; }
      else if (pl.k === 'sf') { await setLimit(pl.elo); mv = await sf.bestmove(fen, 40); }
      else { const r = G.root(pl.d, pl.ms, pl.noise); C.setFen(fen); mv = C.sqn(r.f) + C.sqn(r.t) + (r.pr ? r.pr.toLowerCase() : ''); }
      prev = { fen, best: bestS, move: mv };
      C.play(mv);
    }
    console.log(`partida ${g + 1}/${N}: ${found} desafíos`);
  }
  sf.quit();
})();

async function buildPuzzle(fen, lines, analyse) {
  C.setFen(fen);
  const me = G.T, mat0 = C.material() * (me === 'w' ? 1 : -1);
  const mateN = lines[0].mate > 0 ? lines[0].mate : 0;
  const th = themes([lines[0].move], mateN);
  const sol = [];
  let cur = lines;
  const MAXK = +(process.env.MAXM || 3);
  for (let k = 0; k < MAXK; k++) {
    sol.push(cur[0].move); C.play(cur[0].move);
    if (C.isMate()) break;
    if (mateN && k === mateN - 1) return null;
    const rep = await analyse(C.getFen(), 1);
    if (!rep.length) return null;
    const gainNow = C.material() * (me === 'w' ? 1 : -1) - mat0;
    if (!mateN && gainNow >= 2) {
      // comprobar que la ganancia se mantiene tras la mejor respuesta
      const rm = C.play(rep[0].move); const g2 = C.material() * (me === 'w' ? 1 : -1) - mat0; G.unmake(rm);
      if (g2 >= 2) break;
    }
    if (k === MAXK - 1) return null;
    sol.push(rep[0].move); C.play(rep[0].move);
    cur = await analyse(C.getFen(), 2);
    if (!cur.length) return null;
    const b = score(cur[0]), s2 = cur[1] ? score(cur[1]) : -1e9;
    const uniq = mateN ? (cur[0].mate === 1 || !(cur[1] && cur[1].mate > 0)) : s2 <= b - 180;
    if (!uniq || (mateN && !(cur[0].mate > 0))) return null;
  }
  if (!mateN) {
    const gain = C.material() * (me === 'w' ? 1 : -1) - mat0;
    if (gain < 2) return null;
  }
  // ¿sacrificio? material peor que al empezar tras la primera jugada y la respuesta
  C.setFen(fen);
  let sac = false;
  if (sol.length >= 2) { const a = C.play(sol[0]), b = C.play(sol[1]); sac = C.material() * (me === 'w' ? 1 : -1) - mat0 < 0; G.unmake(b); G.unmake(a); }
  if (sac) th.push('sacrificio');
  if (!mateN && sol.length === 1 && C.find(sol[0]).c) { th.length = 0; th.push('colgada'); }
  // dificultad: profundidad mínima a la que Stockfish encuentra la primera jugada
  C.setFen(fen);
  let minD = 12;
  for (let d = 1; d <= 12; d++) { const l = await analyse(fen, 1, d); if (l[0] && l[0].move === sol[0]) { minD = d; break; } }
  const nMine = Math.ceil(sol.length / 2);
  const T2 = th.length ? [...new Set(th)] : ['material'];
  return { sol, r: require('./rating').rateOf(T2, nMine, minD), d: minD, th: T2 };
}
