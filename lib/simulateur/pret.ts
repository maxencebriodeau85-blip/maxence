import type { LigneAmortissement } from "./types";

/**
 * Mensualité d'un prêt amortissable à taux fixe (hors assurance).
 * @param capital capital emprunté (€)
 * @param tauxAnnuelPct taux nominal annuel (%)
 * @param dureeAnnees durée (années)
 */
export function mensualite(
  capital: number,
  tauxAnnuelPct: number,
  dureeAnnees: number
): number {
  if (capital <= 0 || dureeAnnees <= 0) return 0;
  const n = dureeAnnees * 12;
  const t = tauxAnnuelPct / 100 / 12;
  if (t === 0) return capital / n;
  return (capital * t) / (1 - Math.pow(1 + t, -n));
}

/**
 * Tableau d'amortissement agrégé par année.
 * L'assurance emprunteur est calculée sur le capital initial (pratique
 * bancaire la plus courante pour les prêts immobiliers).
 */
export function tableauAmortissement(
  capital: number,
  tauxAnnuelPct: number,
  dureeAnnees: number,
  tauxAssuranceAnnuelPct = 0
): LigneAmortissement[] {
  if (capital <= 0 || dureeAnnees <= 0) return [];
  const m = mensualite(capital, tauxAnnuelPct, dureeAnnees);
  const t = tauxAnnuelPct / 100 / 12;
  const assuranceMensuelle = (capital * tauxAssuranceAnnuelPct) / 100 / 12;

  const lignes: LigneAmortissement[] = [];
  let crd = capital;
  for (let annee = 1; annee <= dureeAnnees; annee++) {
    let interets = 0;
    let capitalRembourse = 0;
    for (let mois = 0; mois < 12; mois++) {
      const i = crd * t;
      const k = Math.min(m - i, crd);
      interets += i;
      capitalRembourse += k;
      crd -= k;
    }
    lignes.push({
      annee,
      interets,
      assurance: assuranceMensuelle * 12,
      capitalRembourse,
      crd: Math.max(0, crd),
      annuite: m * 12 + assuranceMensuelle * 12,
    });
  }
  return lignes;
}
