/**
 * Types du moteur de simulation Rentimo.
 * Toute la logique métier (rendements, fiscalité, TRI, projections)
 * vit dans /lib/simulateur — un seul moteur alimente web, PDF et Excel.
 */

export type TypeBien = "ancien" | "neuf";

export type RegimeFiscal =
  | "lmnp_micro"
  | "lmnp_reel"
  | "nu_micro"
  | "nu_reel"
  | "sci_is";

export const REGIME_LABELS: Record<RegimeFiscal, string> = {
  lmnp_micro: "LMNP micro-BIC",
  lmnp_reel: "LMNP réel",
  nu_micro: "Location nue micro-foncier",
  nu_reel: "Location nue réel",
  sci_is: "SCI à l'IS",
};

/** Tranche marginale d'imposition de l'investisseur (en %). */
export type TMI = 0 | 11 | 30 | 41 | 45;

export interface SimulationInput {
  nom?: string;
  /** Prix d'achat FAI (€) */
  prixAchat: number;
  typeBien: TypeBien;
  /** Montant de travaux (€) */
  travaux: number;
  /** Mobilier (€) — utile en LMNP réel (amorti) */
  mobilier?: number;
  surface: number;
  ville?: string;
  codePostal?: string;

  /** Loyer mensuel hors charges (€) */
  loyerMensuel: number;
  /** Charges de copropriété annuelles non récupérables (€) */
  chargesCopro: number;
  /** Taxe foncière annuelle (€) */
  taxeFonciere: number;
  /** Assurance propriétaire non occupant, annuelle (€) */
  assurancePno: number;
  /** Vacance locative en % du loyer annuel (ex. 5 = 5 %) */
  vacancePct: number;
  /** Frais de gestion locative en % des loyers (0 si gestion en direct) */
  fraisGestionPct?: number;

  /** Apport (€) */
  apport: number;
  /** Taux nominal annuel du crédit (%) */
  tauxCredit: number;
  /** Taux annuel d'assurance emprunteur sur capital initial (%) */
  tauxAssuranceCredit?: number;
  /** Durée du crédit (années). 0 = achat comptant */
  dureeCredit: number;

  regimeFiscal: RegimeFiscal;
  /** TMI de l'investisseur (%) — inutile en SCI IS */
  tmi: TMI;

  /** Hypothèses de projection (défauts raisonnables si absents) */
  hypotheses?: Partial<Hypotheses>;
}

export interface Hypotheses {
  /** Revalorisation annuelle du bien (%) */
  revalorisationBienPct: number;
  /** Revalorisation annuelle du loyer (%) */
  revalorisationLoyerPct: number;
  /** Inflation annuelle des charges (%) */
  inflationChargesPct: number;
  /** Part du terrain (non amortissable) dans le prix, LMNP réel / SCI IS */
  partTerrainPct: number;
  /** Durée d'amortissement du bâti (années) */
  dureeAmortBati: number;
  /** Durée d'amortissement des travaux (années) */
  dureeAmortTravaux: number;
  /** Durée d'amortissement du mobilier (années) */
  dureeAmortMobilier: number;
}

export const HYPOTHESES_DEFAUT: Hypotheses = {
  revalorisationBienPct: 1,
  revalorisationLoyerPct: 1,
  inflationChargesPct: 1.5,
  partTerrainPct: 15,
  dureeAmortBati: 30,
  dureeAmortTravaux: 15,
  dureeAmortMobilier: 7,
};

/** Ligne annuelle du tableau d'amortissement du prêt. */
export interface LigneAmortissement {
  annee: number;
  interets: number;
  assurance: number;
  capitalRembourse: number;
  /** Capital restant dû en fin d'année */
  crd: number;
  annuite: number;
}

/** Ligne annuelle de la projection d'exploitation. */
export interface LigneProjection {
  annee: number;
  loyersEncaisses: number;
  chargesExploitation: number;
  interets: number;
  assuranceCredit: number;
  amortissementsDeduits: number;
  baseImposable: number;
  impot: number;
  annuiteCredit: number;
  cashflowAvantImpot: number;
  cashflowApresImpot: number;
  /** Valeur estimée du bien en fin d'année */
  valeurBien: number;
  crd: number;
}

export interface Resultats {
  /** Coût total de l'opération : prix + notaire + travaux + mobilier */
  coutTotal: number;
  fraisNotaire: number;
  montantEmprunte: number;
  mensualiteCredit: number;
  /** dont assurance emprunteur */
  mensualiteAssurance: number;

  loyerAnnuelBrut: number;
  loyerAnnuelEffectif: number;
  chargesAnnuelles: number;

  rendementBrutPct: number;
  rendementNetPct: number;
  rendementNetNetPct: number;

  /** Impôt estimé année 1 (moyenne des 3 premières années pour lisser) */
  impotAnnuel: number;
  cashflowMensuelAvantImpot: number;
  cashflowMensuelApresImpot: number;
  /** Effort d'épargne mensuel (0 si cash-flow positif) */
  effortEpargneMensuel: number;

  /** DSCR = revenus locatifs nets de charges / service annuel de la dette */
  dscr: number | null;

  tri10Pct: number | null;
  tri15Pct: number | null;
  tri20Pct: number | null;

  tableauAmortissement: LigneAmortissement[];
  projection: LigneProjection[];

  /** Avertissements métier (plafonds micro dépassés, etc.) */
  avertissements: string[];
}

export interface Simulation {
  input: SimulationInput;
  resultats: Resultats;
}
