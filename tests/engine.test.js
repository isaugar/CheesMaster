// Pruebas del motor propio y de las lecciones.
// Uso: node tests/engine.test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const dir = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
// la página (con el motor) y la aplicación con sus datos, que va aparte en app.<huella>.js
const appFile = (page.match(/<script src="(app\.[0-9a-f]+\.js)"/) || [])[1];
const html = page + (appFile ? '\n' + fs.readFileSync(path.join(dir, appFile), 'utf8') : '');
const engine = html.match(/<script id="eng">([\s\S]*?)<\/script>/)[1];
const lessons = html.match(/\/\*LES\*\/([\s\S]*?)\/\*END\*\//)[1].replace('const LES', 'var LES');
(0, eval)(engine + '\n' + lessons);

function init() {
  B = 'rnbqkbnrpppppppp'.split('').concat(Array(32).fill(''), 'PPPPPPPPRNBQKBNR'.split(''));
  T = 'w'; CS = 15; EP = -1; HM = 0; ST = [];
}
function fen(f) {
  const p = f.split(' ');
  B = [];
  for (const ch of p[0].replace(/\//g, '')) {
    if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) B.push(''); else B.push(ch);
  }
  T = p[1];
  const c = p[2] || '-';
  CS = (c.includes('K') ? 1 : 0) | (c.includes('Q') ? 2 : 0) | (c.includes('k') ? 4 : 0) | (c.includes('q') ? 8 : 0);
  EP = !p[3] || p[3] === '-' ? -1 : 'abcdefgh'.indexOf(p[3][0]) + (8 - +p[3][1]) * 8;
  HM = 0; ST = [];
}
function perft(d) {
  if (!d) return 1;
  let n = 0;
  for (const m of legal()) { make(m); n += perft(d - 1); unmake(m); }
  return n;
}
const sqi = s => 'abcdefgh'.indexOf(s[0]) + (8 - +s[1]) * 8;
const sq = i => 'abcdefgh'[i & 7] + (8 - (i >> 3));
let ok = 0;
const check = (name, fn) => { fn(); ok++; console.log('✓ ' + name); };

check('perft posición inicial (profundidad 4)', () => {
  init();
  assert.deepStrictEqual([1, 2, 3, 4].map(perft), [20, 400, 8902, 197281]);
});
check('perft Kiwipete (enroques, al paso, coronación)', () => {
  fen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -');
  assert.deepStrictEqual([1, 2, 3].map(perft), [48, 2039, 97862]);
});
check('encuentra mate del pasillo en 1', () => {
  fen('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - -');
  const r = root(10, 1000, 0);
  assert.strictEqual(sq(r.f) + sq(r.t), 'd1d8');
});
check('todas las lecciones son legales y los mates son mate', () => {
  for (const L of LES) {
    L.fen ? fen(L.fen) : init();
    for (const [u] of L.mv) {
      const m = legal().find(m => m.f === sqi(u.slice(0, 2)) && m.t === sqi(u.slice(2, 4)));
      assert.ok(m, `${L.t}: jugada ilegal ${u}`);
      make(m);
    }
    if (L.g === 'Mates famosos') assert.ok(!legal().length && inCheck(T), `${L.t}: no termina en mate`);
  }
});
const RUTA = JSON.parse(html.match(/\/\*RUTA\*\/([\s\S]*?)\/\*FINRUTA\*\//)[1]);
const PUZ = JSON.parse(html.match(/\/\*PUZ\*\/([\s\S]*?)\/\*FINPUZ\*\//)[1]);
const play = u => {
  const m = legal().find(m => m.f === sqi(u.slice(0, 2)) && m.t === sqi(u.slice(2, 4)) && (!m.pr || m.pr.toLowerCase() === (u[4] || 'q')));
  assert.ok(m, 'jugada ilegal ' + u); make(m);
};
// ilegal si el bando que NO mueve está en jaque
const oppIllegal = () => inCheck(T === 'w' ? 'b' : 'w');
check('ejercicios de la Ruta: posiciones legales y soluciones correctas', () => {
  let n = 0;
  for (const nivel of RUTA) for (const tema of nivel.temas) {
    if (tema.tipo === 'lecciones' || tema.lecciones) for (const t of (tema.les || tema.lecciones)) assert.ok(LES.some(l => l.t === t), 'falta la lección ' + t);
    if (tema.tipo === 'practica') { fen(tema.fen); assert.ok(!oppIllegal(), tema.t + ': posición ilegal'); }
    for (const e of tema.ej || []) {
      fen(e.fen); assert.ok(!oppIllegal(), tema.t + ': posición ilegal ' + e.fen);
      e.sol.forEach((u, i) => { if (i % 2 === 0) assert.ok(e.acc[i / 2].includes(u), tema.t + ': la solución no está entre las aceptadas'); play(u); });
      if (e.mate) assert.ok(!legal().length && inCheck(T), tema.t + ': no acaba en mate');
      n++;
    }
  }
  assert.ok(n >= 20);
});
check(`los ${PUZ.length} desafíos son legales y los mates acaban en mate`, () => {
  assert.ok(PUZ.length >= 100);
  for (const [f, om, sol, r, th] of PUZ) {
    fen(f); assert.ok(!oppIllegal(), 'desafío ilegal ' + f);
    play(om); sol.split(' ').forEach(play);
    if (/mate\d/.test(th)) assert.ok(!legal().length && inCheck(T), 'el desafío no acaba en mate ' + f);
    assert.ok(r >= 400 && r <= 2600);
  }
});
check('los repertorios de aperturas son legales y coherentes', () => {
  const REP = JSON.parse(html.match(/\/\*REP\*\/([\s\S]*?)\/\*FINREP\*\//)[1]);
  assert.ok(REP.length >= 6);
  for (const R of REP) {
    const mine = new Map();
    for (const L of R.lines) {
      fen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
      for (const u of L.m.split(' ')) {
        const k = B.join(',') + T, me = T === R.side;
        if (me) { assert.ok(!mine.has(k) || mine.get(k) === u, `${R.id} «${L.n}»: dos jugadas tuyas distintas en la misma posición`); mine.set(k, u); }
        play(u);
      }
      assert.ok(T !== R.side, `${R.id} «${L.n}» debe acabar con una jugada tuya`);
    }
  }
});
check('las posiciones de la escuela de finales son legales', () => {
  const FIN = JSON.parse(html.match(/\/\*FIN\*\/([\s\S]*?)\/\*FINFIN\*\//)[1]);
  assert.ok(FIN.length >= 9);
  for (const F of FIN) {
    assert.ok(['mate', 'corona', 'tablas'].includes(F.goal) && F.max > 0 && F.tech.length >= 3, F.id);
    assert.ok(F.pos.length >= 2, F.id + ': pocas posiciones');
    for (const {fen: f} of F.pos) {
      fen(f);
      assert.strictEqual(B.filter(x => x === 'K').length, 1, 'rey blanco ' + f);
      assert.strictEqual(B.filter(x => x === 'k').length, 1, 'rey negro ' + f);
      assert.ok(!oppIllegal() && legal().length > 0, 'posición ilegal ' + f);
    }
  }
});
check('las partidas de «Adivina la jugada» son legales', () => {
  const GM = JSON.parse(html.match(/\/\*GM\*\/([\s\S]*?)\/\*FINGM\*\//)[1]);
  assert.ok(GM.length >= 10);
  for (const g of GM) {
    fen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    const keys = Object.keys(g.an).map(Number);
    assert.ok(keys.length >= 5, g.id + ': pocas jugadas para adivinar');
    g.mv.forEach((u, p) => {
      if (g.an[p]) { assert.strictEqual(T, g.side, g.id + ': la jugada ' + p + ' no es del maestro'); assert.ok(g.an[p][0].length >= 1); }
      play(u);
    });
  }
});
// Variantes: Chess960 (comparado con el perft de Stockfish en modo 960), rey de la colina y tres jaques
function fen960(f) { fen(f); parseCS(f.split(' ')[2]); CK = [0, 0]; }
check('perft de Chess960 (enroques con la torre en cualquier columna)', () => {
  const P = [['bqnb1rkr/pp3ppp/3ppn2/2p5/5P2/P2P4/NPP1P1PP/BQ1BNRKR w HFhf - 2 9', [21, 528, 12189]],
    ['2nnrbkr/p1qppppp/8/1ppb4/6PP/3PP3/PPP2P2/BQNNRBKR w HEhe - 1 9', [21, 807, 18002]],
    ['qnbnr1kr/ppp1b1pp/4p3/3p1p2/8/2NPP3/PPP1BPPP/QNB1R1KR w HEhe - 1 9', [29, 899, 26578]],
    ['rbbkqrnn/pppppppp/8/8/8/8/PPPPPPPP/RBBKQRNN w FAfa - 0 1', [19, 361, 7710]]];
  for (const [f, n] of P) { fen960(f); assert.strictEqual(VR, 1); assert.deepStrictEqual([1, 2, 3].map(perft), n, f); }
  // con el rey en f1 y la torre en g1, el enroque corto los intercambia (rey a g1, torre a f1) y se deshace bien
  fen960('nrbbqkrn/pppppppp/8/8/8/8/PPPPPPPP/NRBBQKRN w GBgb - 0 1');
  const o = legal().find(m => m.rf != null && m.fl === 3); assert.ok(o, 'enroque corto posible');
  const before = B.join(','); make(o); assert.strictEqual(B[62], 'K'); assert.strictEqual(B[61], 'R'); assert.strictEqual(CS & 3, 0); unmake(o); assert.strictEqual(B.join(','), before);
  VR = 0; CRS = [63, 56, 7, 0];
});
check('rey de la colina y tres jaques: fin de partida para el motor', () => {
  fen('8/8/8/8/8/4K3/8/k7 w - - 0 1'); VR = 2;
  const r = root(4, 2000, 0); assert.ok(r && r.s > MATE - 1000, 'el rey blanco sube a la colina'); assert.ok([35, 36, 28, 27].includes(r.t) || r.s > MATE - 1000);
  fen('4k3/8/8/8/8/8/3Q4/4K3 w - - 0 1'); VR = 3; CK = [2, 0];
  const m = legal().find(x => sq(x.f) === 'd2' && sq(x.t) === 'd8'); make(m); assert.strictEqual(CK[0], 3); assert.ok(varLost()); unmake(m); assert.strictEqual(CK[0], 2);
  const r2 = root(3, 2000, 0); assert.ok(r2.s > MATE - 1000, 'el motor ve el tercer jaque');
  VR = 0; CK = [0, 0];
});
// variantes: atómico (4), pierde-gana (5) y horda (6). Valores de perft de referencia (python-chess / Fairy-Stockfish)
const withVR = (v, fn) => { const o = VR; VR = v; try { fn(); } finally { VR = o; CK = [0, 0]; } };
check('perft atómico (profundidad 4)', () => withVR(4, () => { init(); CK = [0, 0];
  assert.deepStrictEqual([1, 2, 3, 4].map(perft), [20, 400, 8902, 197326]); }));
check('perft pierde-gana (profundidad 4)', () => withVR(5, () => { init(); CK = [0, 0];
  assert.deepStrictEqual([1, 2, 3, 4].map(perft), [20, 400, 8067, 153299]); }));
check('perft horda (profundidad 4)', () => withVR(6, () => { fen('rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq -'); CK = [0, 0];
  assert.deepStrictEqual([1, 2, 3, 4].map(perft), [8, 128, 1274, 23310]); }));
check('atómico: la explosión se lleva al rey y el rey no captura', () => withVR(4, () => {
  fen('4k3/3p4/8/8/8/8/8/3QK3 w - -'); CK = [0, 0];
  const m = legal().find(m => sq(m.f) + sq(m.t) === 'd1d7'); assert.ok(m, 'Dxd7 es legal'); make(m);
  assert.strictEqual(kingSq('b'), -1, 'el rey negro ha explotado'); assert.strictEqual(B[sqi('d7')], '', 'la dama también explota'); unmake(m);
  assert.strictEqual(B[sqi('d1')], 'Q'); assert.strictEqual(B[sqi('e8')], 'k');
  fen('8/8/8/8/8/8/3q4/4K2k w - -'); CK = [0, 0];
  assert.ok(!legal().some(m => sq(m.t) === 'd2'), 'el rey no puede capturar'); }));
check('pierde-gana: capturar es obligatorio y quedarse sin piezas gana', () => withVR(5, () => {
  fen('8/8/8/3p4/4P3/8/8/8 w - -'); assert.deepStrictEqual(legal().map(m => sq(m.f) + sq(m.t)), ['e4d5']);
  fen('8/8/8/8/8/8/8/7p w - -'); assert.strictEqual(ab(2, -MATE - 1, MATE + 1, 0, false) > MATE - 100, true); }));
check('horda: peones de la primera fila avanzan dos y sin peones blancos ganan las negras', () => withVR(6, () => {
  fen('4k3/8/8/8/8/8/8/P7 w - -'); assert.ok(legal().some(m => sq(m.f) + sq(m.t) === 'a1a3'));
  fen('4k3/8/8/8/8/8/8/8 w - -'); assert.strictEqual(varLost(), true); }));

console.log(`\n${ok} pruebas superadas`);
