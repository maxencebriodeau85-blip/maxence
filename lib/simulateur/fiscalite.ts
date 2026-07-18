import type { Hypotheses, RegimeFiscal, SimulationInput } from "./types";

/** Prélèvements sociaux sur revenus du patrimoine. */
export const PRELEVEMENTS_SOCIAUX_PCT = 17.2;
/** Plafond de revenus du micro-foncier (location nue). */
export const PLAFOND_MICRO_FONCIER = 15_000;
/** Plafond de recettes du micro-BIC meublé longue durée. */
export const PLAFOND_MICRO_BIC = 77_700;
/** Abattement micro-foncier. */
export const ABATTEMENT_MICRO_FONCIER_PCT = 30;
/** Abattement micro-BIC meublé classique. */
export const ABATTEMENT_MICRO_BIC_PCT = 50;
/** IS : taux réduit PME jusqu'à 42 500 € de bénéfice, 25 % au-delà. */
export const IS_SEUIL_TAUX_REDUIT = 42_500;
export const IS_TAUX_REDUIT_PCT = 15;
export const IS_TAUX_NORMAL_PCT = 25;

export interface AnneeFiscale {
  loyers: number;
  /** Charges d'exploitation déductibles (copro, TF, PNO, gestion) */
  charges: number;
  interets: number;
  assuranceCredit: number;
}

export interface ResultatFiscal {
  baseImposable: number;
  impot: number;
  amortissementsDeduits: number;
}

export interface CalculateurFiscal {
  regime: RegimeFiscal;
  /** Calcule l'impôt d'une année. À appeler dans l'ordre chronologique :
   * le calculateur porte les reports (déficits, amortissements). */
  annee(a: AnneeFiscale): ResultatFiscal;
  avertissements: string[];
}

function impotSocieteIS(benefice: number): number {
  if (benefice <= 0) return 0;
  const reduit = Math.min(benefice, IS_SEUIL_TAUX_REDUIT);
  const normal = Math.max(0, benefice - IS_SEUIL_TAUX_REDUIT);
  return reduit * (IS_TAUX_REDUIT_PCT / 100) + normal * (IS_TAUX_NORMAL_PCT / 100);
}

/** Base amortissable annuelle (linéaire) en LMNP réel / SCI IS. */
export function amortissementAnnuel(
  input: SimulationInput,
  h: Hypotheses
): number {
  const bati = input.prixAchat * (1 - h.partTerrainPct / 100);
  const amortBati = h.dureeAmortBati > 0 ? bati / h.dureeAmortBati : 0;
  const amortTravaux =
    h.dureeAmortTravaux > 0 ? input.travaux / h.dureeAmortTravaux : 0;
  const amortMobilier =
    h.dureeAmortMobilier > 0 ? (input.mobilier ?? 0) / h.dureeAmortMobilier : 0;
  return amortBati + amortTravaux + amortMobilier;
}

/**
 * Crée un calculateur fiscal avec état (reports de déficits et
 * d'amortissements) pour dérouler une projection pluriannuelle.
 *
 * Simplifications assumées (outil d'aide à la décision, pas de conseil fiscal) :
 *  - Location nue au réel : le déficit foncier est intégralement reporté sur
 *    les revenus fonciers des années suivantes (l'imputation partielle sur le
 *    revenu global, plafonnée à 10 700 €/an, n'est pas modélisée — hypothèse
 *    prudente).
 *  - LMNP réel : les amortissements ne peuvent pas créer de déficit
 *    (art. 39 C) ; l'excédent est reporté sans limite de durée. Les travaux
 *    sont amortis plutôt que passés en charge.
 *  - SCI IS : IS au niveau de la société uniquement (la fiscalité de la
 *    distribution des dividendes n'est pas incluse). Déficits reportables
 *    en avant sans limite.
 */
export function creerCalculateurFiscal(
  input: SimulationInput,
  h: Hypotheses
): CalculateurFiscal {
  const tmi = input.tmi / 100;
  const ps = PRELEVEMENTS_SOCIAUX_PCT / 100;
  const avertissements: string[] = [];

  const loyerAnnuelBrut = input.loyerMensuel * 12;
  if (input.regimeFiscal === "nu_micro" && loyerAnnuelBrut > PLAFOND_MICRO_FONCIER) {
    avertissements.push(
      `Micro-foncier : vos loyers annuels (${Math.round(loyerAnnuelBrut)} €) dépassent le plafond de ${PLAFOND_MICRO_FONCIER} € — le régime réel s'appliquera obligatoirement.`
    );
  }
  if (input.regimeFiscal === "lmnp_micro" && loyerAnnuelBrut > PLAFOND_MICRO_BIC) {
    avertissements.push(
      `Micro-BIC : vos recettes annuelles (${Math.round(loyerAnnuelBrut)} €) dépassent le plafond de ${PLAFOND_MICRO_BIC} €.`
    );
  }

  const amortTheorique = amortissementAnnuel(input, h);

  // État des reports
  let deficitReportable = 0; // nu réel et SCI IS
  let amortissementReporte = 0; // LMNP réel (art. 39 C)

  function annee(a: AnneeFiscale): ResultatFiscal {
    switch (input.regimeFiscal) {
      case "nu_micro": {
        const base = a.loyers * (1 - ABATTEMENT_MICRO_FONCIER_PCT / 100);
        return { baseImposable: base, impot: base * (tmi + ps), amortissementsDeduits: 0 };
      }
      case "lmnp_micro": {
        const base = a.loyers * (1 - ABATTEMENT_MICRO_BIC_PCT / 100);
        return { baseImposable: base, impot: base * (tmi + ps), amortissementsDeduits: 0 };
      }
      case "nu_reel": {
        const resultat =
          a.loyers - a.charges - a.interets - a.assuranceCredit - deficitReportable;
        if (resultat <= 0) {
          deficitReportable = -resultat;
          return { baseImposable: 0, impot: 0, amortissementsDeduits: 0 };
        }
        deficitReportable = 0;
        return { baseImposable: resultat, impot: resultat * (tmi + ps), amortissementsDeduits: 0 };
      }
      case "lmnp_reel": {
        const resultatAvantAmort =
          a.loyers - a.charges - a.interets - a.assuranceCredit;
        const amortDisponible = amortTheorique + amortissementReporte;
        const amortDeduit = Math.max(0, Math.min(amortDisponible, resultatAvantAmort));
        amortissementReporte = amortDisponible - amortDeduit;
        const base = Math.max(0, resultatAvantAmort - amortDeduit);
        return { baseImposable: base, impot: base * (tmi + ps), amortissementsDeduits: amortDeduit };
      }
      case "sci_is": {
        const resultat =
          a.loyers -
          a.charges -
          a.interets -
          a.assuranceCredit -
          amortTheorique -
          deficitReportable;
        if (resultat <= 0) {
          deficitReportable = -resultat;
          return { baseImposable: 0, impot: 0, amortissementsDeduits: amortTheorique };
        }
        deficitReportable = 0;
        return {
          baseImposable: resultat,
          impot: impotSocieteIS(resultat),
          amortissementsDeduits: amortTheorique,
        };
      }
    }
  }

  return { regime: input.regimeFiscal, annee, avertissements };
}
