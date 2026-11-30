// Dificultad de un desafío en una escala parecida a la de Lichess.
// Es una estimación: lo ideal sería recalibrarla con los resultados de los jugadores.
function rateOf(th, nMine, minD) {
  let r = th.includes('mate1') ? 550 : th.includes('mate2') ? 1050 : th.includes('mate3') ? 1350 : th.includes('mate4') ? 1650 : th.includes('mate5') ? 1900
    : th.includes('colgada') ? 600 : 900 + 250 * (nMine - 1);
  r += 70 * (Math.min(minD, 12) - 1);
  if (th.includes('sacrificio')) r += 200;
  if (th.includes('final')) r += 80;
  if (th.some(t => t === 'descubierta' || t === 'clavada' || t === 'enfilada')) r += 100;
  return Math.max(500, Math.min(2300, Math.round(r / 5) * 5));
}
// Los primeros desafíos se guardaron solo con la fórmula antigua: recuperamos la profundidad de ahí.
function depthFromLegacy(p) {
  const n = Math.ceil(p.sol.length / 2), th = p.th;
  const d = (p.r - 450 - 230 * (n - 1) - (th.includes('final') ? 60 : 0) + (th.includes('mate1') ? 80 : 0) - (th.includes('sacrificio') ? 150 : 0)) / 95;
  return Math.max(1, Math.min(12, Math.round(d)));
}
module.exports = { rateOf, depthFromLegacy };
