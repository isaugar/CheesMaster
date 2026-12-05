// Busca entre los desafíos generados posiciones claras para ampliar los temas de la Ruta y les escribe
// el enunciado y la explicación a partir de lo que pasa en el tablero (qué pieza ataca qué, qué queda clavado…).
// Uso: node build_ruta_extra.js [más archivos .jsonl]  → escribe ruta_extra.json (luego se revisa y se pasa a ruta_src.js)
const fs = require('fs'), path = require('path'), C = require('./chess'), G = C.G;
const {rateOf, depthFromLegacy} = require('./rating');
const files = [path.join(__dirname, 'puzzles.jsonl'), ...process.argv.slice(2)];
const ruta = require('./ruta_src.js'), used = new Set();
for (const L of ruta) for (const t of L.temas) for (const e of t.ej || []) used.add(e.fen.split(' ').slice(0, 2).join(' '));
const VAL = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 100};
const NOM = {p: 'su peón', n: 'su caballo', b: 'su alfil', r: 'su torre', q: 'su dama', k: 'su rey'};
const TU = {p: 'tu peón', n: 'tu caballo', b: 'tu alfil', r: 'tu torre', q: 'tu dama', k: 'tu rey'};
const ACU = {p: 'a su peón', n: 'a su caballo', b: 'a su alfil', r: 'a su torre', q: 'a su dama', k: 'a su rey'};
const FEM = {r: 1, q: 1}, LET = {k: 'R', q: 'D', r: 'T', b: 'A', n: 'C'};
const col = t => t === 'w' ? 'blancas' : 'negras', cOf = p => p < 'a' ? 'w' : 'b', ty = p => p.toLowerCase();
const sqn = C.sqn;
// notación en español (R, D, T, A, C), con desambiguación, capturas, coronación y jaque o mate
function san(m) {
  const L = G.legal(), p = ty(m.p);
  let s;
  if (m.fl === 3) s = 'O-O'; else if (m.fl === 4) s = 'O-O-O';
  else {
    const cap = m.c || m.fl === 1;
    if (p === 'p') s = (cap ? sqn(m.f)[0] + 'x' : '') + sqn(m.t) + (m.pr ? '=' + LET[ty(m.pr)] : '');
    else {
      const o = L.filter(x => x !== m && x.p === m.p && x.t === m.t && x.f !== m.f); let d = '';
      if (o.length) { const sf = o.some(x => (x.f & 7) === (m.f & 7)), sr = o.some(x => (x.f >> 3) === (m.f >> 3)); d = !sf ? sqn(m.f)[0] : !sr ? sqn(m.f)[1] : sqn(m.f); }
      s = LET[p] + d + (cap ? 'x' : '') + sqn(m.t);
    }
  }
  G.make(m); const chk = G.inCheck(G.T), mate = chk && !G.legal().length; G.unmake(m);
  return s + (mate ? '#' : chk ? '+' : '');
}
const mv = u => G.legal().find(m => C.uci(m) === u);
// casillas que ataca la pieza de sq (en la posición actual)
function att(sq) {
  const p = G.B[sq]; if (!p) return []; const t = ty(p), w = cOf(p) === 'w', r = sq >> 3, c = sq & 7, out = [];
  const add = (rr, cc) => { if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) out.push(rr * 8 + cc); };
  if (t === 'p') { add(r + (w ? -1 : 1), c - 1); add(r + (w ? -1 : 1), c + 1); }
  else if (t === 'n') for (const [a, b] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) add(r + a, c + b);
  else if (t === 'k') { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) add(r + a, c + b); }
  else { const D = t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [a, b] of D) { let rr = r + a, cc = c + b; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { out.push(rr * 8 + cc); if (G.B[rr * 8 + cc]) break; rr += a; cc += b; } } }
  return out;
}
// la primera y la segunda pieza que hay en cada dirección desde un alfil, torre o dama
function rays(sq) {
  const p = G.B[sq], t = ty(p), r = sq >> 3, c = sq & 7, res = [];
  const D = t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : t === 'q' ? [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]] : [];
  for (const [a, b] of D) { let rr = r + a, cc = c + b; const hit = []; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && hit.length < 2) { const s = rr * 8 + cc; if (G.B[s]) hit.push(s); rr += a; cc += b; } if (hit.length === 2) res.push(hit); }
  return res;
}
const pron = t => FEM[t] ? 'la' : 'lo';
const lista = a => a.length === 2 ? `${a[0]} y ${a[1]}` : a.join(', ');
function texts(th, p, fen) {
  C.setFen(fen); const me = G.T, them = me === 'w' ? 'b' : 'w', m1 = mv(p.sol[0]); if (!m1) return null;
  const s1 = san(m1), P = ty(m1.p), J = `Juegan las ${col(me)}`;
  if (th === 'mates1') return {q: `${J}: da jaque mate en una jugada.`, exp: `${s1}: el rey no tiene ninguna casilla libre ni nada que pueda taparle el jaque.`};
  if (th === 'mates2') {
    if (p.sol.length !== 3) return null; G.make(m1); const r = mv(p.sol[1]), s2 = san(r); G.make(r); const m3 = mv(p.sol[2]), s3 = san(m3);
    return {q: `${J}: mate en dos.`, exp: `Empieza con ${s1}. Por ejemplo, si responde ${s2}, ${s3} es mate.`, mate: 2};
  }
  if (th === 'colgadas') {
    if (!m1.c) return null; const x = ty(m1.c); if (VAL[x] < 3) return null;
    G.make(m1); const back = G.legal().some(r => r.t === m1.t); G.unmake(m1); if (back) return null; // que de verdad sea gratis
    return {q: `${J}. Hay una pieza rival sin defender: ¿la ves?`, exp: `${s1}: te comes ${NOM[x]} gratis, porque nadie ${pron(x)} defendía.`};
  }
  if (th === 'horquilla' || th === 'doble') {
    if (th === 'doble' && P !== 'q') return null; if (th === 'horquilla' && (P === 'q' || m1.c)) return null;
    G.make(m1); const tg = att(m1.t).filter(s => G.B[s] && cOf(G.B[s]) === them && VAL[ty(G.B[s])] >= 3).map(s => ty(G.B[s])); G.unmake(m1);
    if (tg.length < 2) return null; tg.sort((a, b) => VAL[b] - VAL[a]); const k = tg[0] === 'k', rest = k ? tg.slice(1, 3) : tg.slice(0, 3);
    const objs = lista(rest.map(t => ACU[t])), cap = m1.c ? `se come ${NOM[ty(m1.c)]}, ` : '';
    const what = k ? `${cap}da jaque y, a la vez, ataca ${objs}` : `${cap}ataca a la vez ${objs}`;
    const end = k ? `El rey tiene que apartarse y ${rest.length === 1 ? NOM[rest[0]] + ' cae' : 'ganas material'}.` : 'El rival solo puede salvar una.';
    return th === 'doble'
      ? {q: `${J}. Con un solo movimiento de la dama puedes atacar dos cosas a la vez.`, exp: `${s1}: tu dama ${what}. ${end}`}
      : {q: `${J}. Busca una jugada que ataque dos piezas a la vez.`, exp: `${s1}: ${TU[P]} ${what}. ${end}`};
  }
  if (th === 'clavada') {
    // a) la jugada clava algo; b) la jugada ataca una pieza que ya estaba clavada
    G.make(m1); let ok = null;
    if ('brq'.includes(P)) for (const [a, b] of rays(m1.t)) { const A = G.B[a], Bp = G.B[b]; if (cOf(A) === them && cOf(Bp) === them && VAL[ty(Bp)] > VAL[ty(A)] && VAL[ty(A)] >= 3 && ty(A) !== 'k') { ok = {x: ty(A), y: ty(Bp)}; break; } }
    G.unmake(m1);
    if (ok) return {q: `${J}. Busca una clavada: una pieza que no pueda apartarse sin dejar algo más valioso detrás.`, exp: `${s1} clava ${NOM[ok.x]} contra ${ok.y === 'k' ? 'su rey: no puede moverse' : NOM[ok.y] + ': si se aparta, pierde ' + NOM[ok.y]}.`};
    for (let s = 0; s < 64; s++) { const p0 = G.B[s]; if (!p0 || cOf(p0) !== me || !'brq'.includes(ty(p0))) continue;
      for (const [a, b] of rays(s)) { const A = G.B[a], Bp = G.B[b]; if (cOf(A) === them && cOf(Bp) === them && VAL[ty(Bp)] > VAL[ty(A)] && VAL[ty(A)] >= 3 && ty(A) !== 'k') {
        G.make(m1); const hits = att(m1.t).includes(a); G.unmake(m1);
        if (hits) return {q: `${J}. Una pieza rival está clavada: aprovéchalo.`, exp: `${NOM[ty(A)][0].toUpperCase() + NOM[ty(A)].slice(1)} está clavad${FEM[ty(A)] ? 'a' : 'o'} contra ${ty(Bp) === 'k' ? 'su rey' : NOM[ty(Bp)]}: no puede escapar, y ${s1} va a por ${FEM[ty(A)] ? 'ella' : 'él'}.`}; } } }
    return null;
  }
  if (th === 'enfilada') {
    if (!'brq'.includes(P)) return null; G.make(m1); let ok = null;
    for (const [a, b] of rays(m1.t)) { const A = G.B[a], Bp = G.B[b]; if (cOf(A) === them && cOf(Bp) === them && VAL[ty(A)] > VAL[ty(Bp)] && VAL[ty(Bp)] >= 3) { ok = {x: ty(A), y: ty(Bp)}; break; } }
    G.unmake(m1); if (!ok) return null;
    return {q: `${J}. Busca una enfilada: ataca una pieza valiosa que tenga otra detrás.`, exp: `${s1}: atacas ${ACU[ok.x]}${ok.x === 'k' ? ' (es jaque)' : ''} y, cuando se aparte, ${NOM[ok.y]}, que estaba detrás, queda a tiro.`};
  }
  if (th === 'descubierta') {
    const before = {}; for (let s = 0; s < 64; s++) if (G.B[s] && cOf(G.B[s]) === me && s !== m1.f) before[s] = new Set(att(s));
    G.make(m1); let ok = null;
    for (const s in before) { if (!'brq'.includes(ty(G.B[s] || 'p'))) continue; for (const t of att(+s)) if (!before[s].has(t) && G.B[t] && cOf(G.B[t]) === them && VAL[ty(G.B[t])] >= 3) { ok = {s: ty(G.B[s]), t: ty(G.B[t])}; break; } if (ok) break; }
    const chk = G.inCheck(G.T); G.unmake(m1); if (!ok) return null;
    return {q: `${J}. Una de tus piezas tapa a otra: muévela con una amenaza.`, exp: `Al jugar ${s1}, ${TU[P]} se aparta y destapa ${TU[ok.s]}, que ahora ataca ${ACU[ok.t]}${ok.t === 'k' ? ' (¡jaque a la descubierta!)' : ''}${chk && ok.t !== 'k' ? ', y encima con jaque' : ''}: dos amenazas a la vez.`};
  }
  if (th === 'comb') {
    if (p.sol.length < 3) return null; const S = []; for (const u of p.sol.slice(0, 5)) { const m = mv(u); if (!m) return null; S.push(san(m)); G.make(m); }
    return {q: `${J}: hay una combinación que gana. A veces hay que entregar algo primero.`, exp: `La clave es ${S[0]}. Sigue así: ${S.join(' ')}.`};
  }
  return null;
}
// qué tema de la Ruta sale de cada tema de desafío, cuántos queremos y hasta qué dificultad
const PLAN = [['mates1', 'mate1', 3, 900], ['colgadas', 'colgada', 3, 900], ['horquilla', 'horquilla', 4, 1400], ['doble', 'horquilla', 3, 1700], ['clavada', 'clavada', 4, 1700],
  ['enfilada', 'enfilada', 3, 1500], ['descubierta', 'descubierta', 3, 1900], ['mates2', 'mate2', 4, 1400], ['comb', 'sacrificio', 3, 1800]];
const all = [], seen = new Set();
for (const f of files) for (const l of fs.readFileSync(f, 'utf8').split('\n')) { if (!l.trim()) continue; const p = JSON.parse(l);
  try { C.setFen(p.fen); C.play(p.om); } catch (e) { continue; } const fen = C.getFen(1), k = fen.split(' ').slice(0, 2).join(' ');
  if (used.has(k) || seen.has(k)) continue; seen.add(k); p.r = rateOf(p.th, Math.ceil(p.sol.length / 2), p.d || depthFromLegacy(p)); p.fen2 = fen;
  p.n = fen.split(' ')[0].replace(/[^a-zA-Z]/g, '').length; all.push(p); }
const out = {}, taken = new Set();
for (const [tid, th, n, maxr] of PLAN) {
  const C2 = all.filter(p => p.th.includes(th) && p.r <= maxr && !taken.has(p.fen2)).sort((a, b) => a.n - b.n || a.r - b.r);
  out[tid] = [];
  for (const p of C2) { if (out[tid].length >= n) break; const t = texts(tid, p, p.fen2); if (!t) continue;
    out[tid].push(Object.assign({fen: p.fen2}, t, {_r: p.r, _n: p.n, _sol: p.sol})); taken.add(p.fen2); }
}
fs.writeFileSync(path.join(__dirname, 'ruta_extra.json'), JSON.stringify(out, null, 1));
for (const k in out) { console.log(`== ${k} (${out[k].length})`); for (const e of out[k]) console.log(`  [${e._r} · ${e._n} piezas] ${e.fen}\n     ${e.q}\n     ${e.exp}`); }
if (false) { for (const th of ['descubierta', 'horquilla']) { const L = all.filter(p => p.th.includes(th)); console.log(th, L.length, L.slice(0, 5).map(p => p.r + ' ' + p.n + ' ' + p.fen2 + ' ' + p.sol.join(','))); } }
