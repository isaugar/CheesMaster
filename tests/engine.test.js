// Pruebas del motor propio y de las lecciones.
// Uso: node tests/engine.test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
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
console.log(`\n${ok} pruebas superadas`);
