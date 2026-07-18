/**
 * Taux de rentabilité interne (TRI) annuel d'une série de flux.
 * flux[0] = investissement initial (négatif), flux[i] = flux de l'année i.
 * Résolution par bissection sur [-99 %, +100 %].
 * @returns TRI en % ou null si non défini (ex. tous les flux du même signe).
 */
export function tri(flux: number[]): number | null {
  if (flux.length < 2) return null;
  const hasNeg = flux.some((f) => f < 0);
  const hasPos = flux.some((f) => f > 0);
  if (!hasNeg || !hasPos) return null;

  const van = (taux: number) =>
    flux.reduce((acc, f, i) => acc + f / Math.pow(1 + taux, i), 0);

  let lo = -0.99;
  let hi = 1.0;
  let vLo = van(lo);
  const vHi = van(hi);
  if (vLo * vHi > 0) return null;

  for (let iter = 0; iter < 200; iter++) {
    const mid = (lo + hi) / 2;
    const vMid = van(mid);
    if (Math.abs(vMid) < 1e-7 || hi - lo < 1e-9) {
      return mid * 100;
    }
    if (vLo * vMid < 0) {
      hi = mid;
    } else {
      lo = mid;
      vLo = vMid;
    }
  }
  return ((lo + hi) / 2) * 100;
}
