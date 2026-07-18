import { fraisNotaire } from "./fraisNotaire";
import { creerCalculateurFiscal } from "./fiscalite";
import { mensualite, tableauAmortissement } from "./pret";
import { tri } from "./tri";
import {
  HYPOTHESES_DEFAUT,
  type Hypotheses,
  type LigneProjection,
  type Resultats,
  type Simulation,
  type SimulationInput,
} from "./types";

export * from "./types";
export { fraisNotaire } from "./fraisNotaire";
export { mensualite, tableauAmortissement } from "./pret";
export { tri } from "./tri";
export {
  amortissementAnnuel,
  creerCalculateurFiscal,
  PLAFOND_MICRO_BIC,
  PLAFOND_MICRO_FONCIER,
} from "./fiscalite";

export const DUREE_PROJECTION = 25;

/**
 * Point d'entrée du moteur : calcule tous les indicateurs d'un investissement.
 * Fonction pure — mêmes entrées, mêmes sorties — alimentant l'UI, le PDF
 * et l'export Excel.
 */
export function simuler(input: SimulationInput): Resultats {
  const h: Hypotheses = { ...HYPOTHESES_DEFAUT, ...input.hypotheses };
  const avertissements: string[] = [];

  const notaire = fraisNotaire(input.prixAchat, input.typeBien);
  const mobilier = input.mobilier ?? 0;
  const coutTotal = input.prixAchat + notaire + input.travaux + mobilier;

  const montantEmprunte = Math.max(
    0,
    input.dureeCredit > 0 ? coutTotal - input.apport : 0
  );
  if (input.dureeCredit > 0 && input.apport > coutTotal) {
    avertissements.push("Votre apport dépasse le coût total : achat comptant.");
  }

  const mensualiteHorsAssurance = mensualite(
    montantEmprunte,
    input.tauxCredit,
    input.dureeCredit
  );
  const tauxAssurance = input.tauxAssuranceCredit ?? 0;
  const mensualiteAssurance = (montantEmprunte * tauxAssurance) / 100 / 12;
  const amortissement = tableauAmortissement(
    montantEmprunte,
    input.tauxCredit,
    input.dureeCredit,
    tauxAssurance
  );

  const loyerAnnuelBrut = input.loyerMensuel * 12;
  const tauxOccupation = 1 - input.vacancePct / 100;
  const fraisGestionPct = input.fraisGestionPct ?? 0;
  const loyerAnnuelEffectif = loyerAnnuelBrut * tauxOccupation;

  const chargesAnnuellesAnnee1 =
    input.chargesCopro +
    input.taxeFonciere +
    input.assurancePno +
    loyerAnnuelEffectif * (fraisGestionPct / 100);

  // ---- Projection pluriannuelle -------------------------------------------
  const fiscal = creerCalculateurFiscal(input, h);
  avertissements.push(...fiscal.avertissements);

  const projection: LigneProjection[] = [];
  for (let annee = 1; annee <= DUREE_PROJECTION; annee++) {
    const revaloLoyer = Math.pow(1 + h.revalorisationLoyerPct / 100, annee - 1);
    const revaloCharges = Math.pow(1 + h.inflationChargesPct / 100, annee - 1);
    const loyers = loyerAnnuelBrut * tauxOccupation * revaloLoyer;
    const charges =
      (input.chargesCopro + input.taxeFonciere + input.assurancePno) *
        revaloCharges +
      loyers * (fraisGestionPct / 100);

    const pret = amortissement[annee - 1];
    const interets = pret?.interets ?? 0;
    const assuranceCredit = pret?.assurance ?? 0;
    const annuiteCredit = pret?.annuite ?? 0;
    const crd = pret?.crd ?? amortissement[amortissement.length - 1]?.crd ?? 0;

    const { baseImposable, impot, amortissementsDeduits } = fiscal.annee({
      loyers,
      charges,
      interets,
      assuranceCredit,
    });

    const cashflowAvantImpot = loyers - charges - annuiteCredit;
    projection.push({
      annee,
      loyersEncaisses: loyers,
      chargesExploitation: charges,
      interets,
      assuranceCredit,
      amortissementsDeduits,
      baseImposable,
      impot,
      annuiteCredit,
      cashflowAvantImpot,
      cashflowApresImpot: cashflowAvantImpot - impot,
      valeurBien:
        (input.prixAchat + input.travaux) *
        Math.pow(1 + h.revalorisationBienPct / 100, annee),
      crd: annee <= input.dureeCredit ? crd : 0,
    });
  }

  // ---- Indicateurs de synthèse --------------------------------------------
  const annee1 = projection[0];
  // L'impôt "représentatif" est lissé sur les 3 premières années (en LMNP
  // réel / nu réel, l'année 1 est souvent atypique).
  const impotAnnuel =
    projection.slice(0, 3).reduce((s, l) => s + l.impot, 0) / 3;

  const rendementBrutPct = coutTotal > 0 ? (loyerAnnuelBrut / coutTotal) * 100 : 0;
  const rendementNetPct =
    coutTotal > 0
      ? ((loyerAnnuelEffectif - chargesAnnuellesAnnee1) / coutTotal) * 100
      : 0;
  const rendementNetNetPct =
    coutTotal > 0
      ? ((loyerAnnuelEffectif - chargesAnnuellesAnnee1 - impotAnnuel) / coutTotal) * 100
      : 0;

  const annuite = annee1.annuiteCredit;
  const cashflowMensuelAvantImpot = annee1.cashflowAvantImpot / 12;
  const cashflowMensuelApresImpot = (annee1.cashflowAvantImpot - impotAnnuel) / 12;

  const dscr =
    annuite > 0 ? (loyerAnnuelEffectif - chargesAnnuellesAnnee1) / annuite : null;

  // ---- TRI ------------------------------------------------------------------
  // Flux initial : capitaux propres investis (apport, ou coût total si comptant).
  const investissementInitial = input.dureeCredit > 0 ? Math.min(input.apport, coutTotal) : coutTotal;
  const triHorizon = (horizon: number): number | null => {
    const flux = [-investissementInitial];
    for (let i = 0; i < horizon; i++) {
      const l = projection[i];
      let f = l.cashflowApresImpot;
      if (i === horizon - 1) {
        // Revente en fin d'horizon : valeur du bien − capital restant dû.
        // (La fiscalité de la plus-value n'est pas modélisée — voir docs.)
        f += l.valeurBien - l.crd;
      }
      flux.push(f);
    }
    return tri(flux);
  };

  return {
    coutTotal,
    fraisNotaire: notaire,
    montantEmprunte,
    mensualiteCredit: mensualiteHorsAssurance + mensualiteAssurance,
    mensualiteAssurance,
    loyerAnnuelBrut,
    loyerAnnuelEffectif,
    chargesAnnuelles: chargesAnnuellesAnnee1,
    rendementBrutPct,
    rendementNetPct,
    rendementNetNetPct,
    impotAnnuel,
    cashflowMensuelAvantImpot,
    cashflowMensuelApresImpot,
    effortEpargneMensuel: Math.max(0, -cashflowMensuelApresImpot),
    dscr,
    tri10Pct: triHorizon(10),
    tri15Pct: triHorizon(15),
    tri20Pct: triHorizon(20),
    tableauAmortissement: amortissement,
    projection,
    avertissements,
  };
}

export function creerSimulation(input: SimulationInput): Simulation {
  return { input, resultats: simuler(input) };
}
