import type { TypeBien } from "./types";

/**
 * Estimation des frais d'acquisition ("frais de notaire").
 *
 * Composition :
 *  - Droits de mutation : 5,80665 % dans l'ancien (taux majoritaire des
 *    départements), 0,71498 % (taxe de publicité foncière) dans le neuf.
 *  - Émoluments du notaire : barème proportionnel réglementé (arrêté 2020,
 *    inchangé depuis), soumis à TVA 20 %.
 *  - Contribution de sécurité immobilière : 0,10 %.
 *  - Débours et frais divers : forfait ~800 €.
 *
 * C'est une estimation (les frais réels varient légèrement selon le
 * département et le dossier) mais suffisante pour un prévisionnel.
 */

const BAREME_EMOLUMENTS: Array<{ plafond: number; taux: number }> = [
  { plafond: 6_500, taux: 0.0387 },
  { plafond: 17_000, taux: 0.01596 },
  { plafond: 60_000, taux: 0.01064 },
  { plafond: Infinity, taux: 0.00799 },
];

export function emolumentsNotaire(prix: number): number {
  let total = 0;
  let plancher = 0;
  for (const { plafond, taux } of BAREME_EMOLUMENTS) {
    if (prix <= plancher) break;
    const assiette = Math.min(prix, plafond) - plancher;
    total += assiette * taux;
    plancher = plafond;
  }
  return total * 1.2; // TVA 20 %
}

export function fraisNotaire(prix: number, typeBien: TypeBien): number {
  if (prix <= 0) return 0;
  const droits = prix * (typeBien === "ancien" ? 0.0580665 : 0.0071498);
  const csi = prix * 0.001;
  const debours = 800;
  return Math.round(droits + emolumentsNotaire(prix) + csi + debours);
}
