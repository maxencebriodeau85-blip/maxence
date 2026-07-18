import ExcelJS from "exceljs";
import {
  HYPOTHESES_DEFAUT,
  REGIME_LABELS,
  type Hypotheses,
  type Resultats,
  type SimulationInput,
} from "@/lib/simulateur";

/**
 * Export Excel « prévisionnel bancaire » — 5 onglets, formules natives.
 *
 * Principe : l'onglet Hypothèses contient les entrées (cellules nommées).
 * Tout le reste (plan de financement, tableau d'amortissement, loyers,
 * charges, trésorerie, ratios) est recalculé par Excel via des formules
 * (PMT, CUMIPMT, CUMPRINC…) : le banquier peut modifier le taux, la durée
 * ou le loyer et voir le dossier se recalculer.
 *
 * Seules exceptions (valeurs figées, signalées en italique gris dans le
 * fichier) : les colonnes fiscales (amortissements déduits, impôt) et les
 * TRI, car les règles de report (art. 39 C, déficits) ne s'expriment pas en
 * une formule de cellule. Elles proviennent du même moteur que le web.
 */

const NB_ANNEES = 20;

// Styles
const COULEUR_TITRE = "FF1E3A5F";
const COULEUR_BANDEAU = "FF2563EB";
const COULEUR_ZONE_SAISIE = "FFFFF7E6";
const FMT_EUR = '#,##0" €"';
const FMT_EUR2 = '#,##0.00" €"';
const FMT_PCT = "0.00%";

const bordureFine: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "FFD8DEE9" } },
  bottom: { style: "thin", color: { argb: "FFD8DEE9" } },
  left: { style: "thin", color: { argb: "FFD8DEE9" } },
  right: { style: "thin", color: { argb: "FFD8DEE9" } },
};

function titreOnglet(ws: ExcelJS.Worksheet, titre: string, sousTitre: string, largeur: number) {
  ws.mergeCells(1, 1, 1, largeur);
  const t = ws.getCell(1, 1);
  t.value = titre;
  t.font = { bold: true, size: 14, color: { argb: "FFFFFFFF" } };
  t.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COULEUR_TITRE } };
  t.alignment = { vertical: "middle", indent: 1 };
  ws.getRow(1).height = 26;

  ws.mergeCells(2, 1, 2, largeur);
  const st = ws.getCell(2, 1);
  st.value = sousTitre;
  st.font = { size: 9, italic: true, color: { argb: "FF64748B" } };
  st.alignment = { vertical: "middle", indent: 1 };
}

function enteteTableau(ws: ExcelJS.Worksheet, ligne: number, entetes: string[]) {
  entetes.forEach((h, i) => {
    const c = ws.getCell(ligne, i + 1);
    c.value = h;
    c.font = { bold: true, size: 9, color: { argb: "FFFFFFFF" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COULEUR_BANDEAU } };
    c.alignment = { horizontal: "center", wrapText: true, vertical: "middle" };
    c.border = bordureFine;
  });
  ws.getRow(ligne).height = 24;
}

function noteFiscale(ws: ExcelJS.Worksheet, ligne: number, texte: string, largeur: number) {
  ws.mergeCells(ligne, 1, ligne, largeur);
  const c = ws.getCell(ligne, 1);
  c.value = texte;
  c.font = { size: 8, italic: true, color: { argb: "FF94A3B8" } };
  c.alignment = { wrapText: true, vertical: "top" };
}

export async function genererPrevisionnelBancaire(
  input: SimulationInput,
  resultats: Resultats
): Promise<Buffer> {
  const h: Hypotheses = { ...HYPOTHESES_DEFAUT, ...input.hypotheses };
  const wb = new ExcelJS.Workbook();
  wb.creator = "Rentimo";
  wb.created = new Date();
  wb.calcProperties.fullCalcOnLoad = true;

  // =========================================================================
  // Onglet 1 — Hypothèses
  // =========================================================================
  const wsH = wb.addWorksheet("Hypotheses", { properties: { defaultRowHeight: 18 } });
  wsH.columns = [{ width: 42 }, { width: 16 }, { width: 34 }];
  titreOnglet(
    wsH,
    `${input.nom ?? "Projet locatif"} — Hypothèses`,
    `${[input.ville, input.codePostal].filter(Boolean).join(" ")} · ${REGIME_LABELS[input.regimeFiscal]} · généré par Rentimo le ${new Date().toLocaleDateString("fr-FR")}`,
    3
  );

  interface LigneHyp {
    label: string;
    nom?: string;
    valeur?: number | string;
    formule?: string;
    fmt?: string;
    note?: string;
    saisie?: boolean;
  }

  const lignesHyp: LigneHyp[] = [
    { label: "ACQUISITION" },
    { label: "Prix d'achat", nom: "PrixAchat", valeur: input.prixAchat, fmt: FMT_EUR, saisie: true },
    { label: "Frais de notaire (estimés)", nom: "FraisNotaire", valeur: resultats.fraisNotaire, fmt: FMT_EUR, saisie: true, note: input.typeBien === "ancien" ? "Ancien ≈ 7,5 %" : "Neuf ≈ 2,5 %" },
    { label: "Travaux", nom: "Travaux", valeur: input.travaux, fmt: FMT_EUR, saisie: true },
    { label: "Mobilier", nom: "Mobilier", valeur: input.mobilier ?? 0, fmt: FMT_EUR, saisie: true },
    { label: "Coût total de l'opération", nom: "CoutTotal", formule: "PrixAchat+FraisNotaire+Travaux+Mobilier", fmt: FMT_EUR },
    { label: "FINANCEMENT" },
    { label: "Apport", nom: "Apport", valeur: input.apport, fmt: FMT_EUR, saisie: true },
    { label: "Taux nominal du crédit", nom: "TauxCredit", valeur: input.tauxCredit / 100, fmt: FMT_PCT, saisie: true },
    { label: "Taux assurance emprunteur (capital initial)", nom: "TauxAssurance", valeur: (input.tauxAssuranceCredit ?? 0) / 100, fmt: FMT_PCT, saisie: true },
    { label: "Durée du crédit (années)", nom: "DureeCredit", valeur: input.dureeCredit, saisie: true, note: "0 = achat comptant" },
    { label: "EXPLOITATION" },
    { label: "Loyer mensuel hors charges", nom: "LoyerMensuel", valeur: input.loyerMensuel, fmt: FMT_EUR, saisie: true },
    { label: "Vacance locative", nom: "VacancePct", valeur: input.vacancePct / 100, fmt: FMT_PCT, saisie: true },
    { label: "Charges de copropriété (an)", nom: "ChargesCopro", valeur: input.chargesCopro, fmt: FMT_EUR, saisie: true },
    { label: "Taxe foncière (an)", nom: "TaxeFonciere", valeur: input.taxeFonciere, fmt: FMT_EUR, saisie: true },
    { label: "Assurance PNO (an)", nom: "AssurancePNO", valeur: input.assurancePno, fmt: FMT_EUR, saisie: true },
    { label: "Frais de gestion locative (% loyers)", nom: "FraisGestion", valeur: (input.fraisGestionPct ?? 0) / 100, fmt: FMT_PCT, saisie: true },
    { label: "PROJECTION" },
    { label: "Revalorisation annuelle des loyers", nom: "RevaloLoyer", valeur: h.revalorisationLoyerPct / 100, fmt: FMT_PCT, saisie: true },
    { label: "Inflation annuelle des charges", nom: "InflationCharges", valeur: h.inflationChargesPct / 100, fmt: FMT_PCT, saisie: true },
    { label: "Revalorisation annuelle du bien", nom: "RevaloBien", valeur: h.revalorisationBienPct / 100, fmt: FMT_PCT, saisie: true },
    { label: "FISCALITÉ" },
    { label: "Régime fiscal", valeur: REGIME_LABELS[input.regimeFiscal] },
    { label: "Tranche marginale d'imposition", valeur: input.tmi / 100, fmt: FMT_PCT },
  ];

  let ligne = 4;
  for (const l of lignesHyp) {
    if (!l.valeur && l.valeur !== 0 && !l.formule) {
      // Intitulé de section
      const c = wsH.getCell(ligne, 1);
      c.value = l.label;
      c.font = { bold: true, size: 9, color: { argb: "FF1D4ED8" } };
      ligne++;
      continue;
    }
    wsH.getCell(ligne, 1).value = l.label;
    const cv = wsH.getCell(ligne, 2);
    cv.value = l.formule ? { formula: l.formule } : l.valeur!;
    if (l.fmt) cv.numFmt = l.fmt;
    if (l.nom) cv.name = l.nom;
    cv.border = bordureFine;
    if (l.saisie) {
      cv.fill = { type: "pattern", pattern: "solid", fgColor: { argb: COULEUR_ZONE_SAISIE } };
    } else {
      cv.font = { bold: true };
    }
    if (l.note) {
      const cn = wsH.getCell(ligne, 3);
      cn.value = l.note;
      cn.font = { size: 8, italic: true, color: { argb: "FF94A3B8" } };
    }
    ligne++;
  }
  noteFiscale(
    wsH,
    ligne + 1,
    "Les cellules sur fond jaune pâle sont modifiables : le classeur se recalcule automatiquement (formules natives).",
    3
  );

  // =========================================================================
  // Onglet 2 — Plan de financement + tableau d'amortissement
  // =========================================================================
  const wsF = wb.addWorksheet("Financement");
  wsF.columns = [
    { width: 10 }, { width: 16 }, { width: 14 }, { width: 14 },
    { width: 13 }, { width: 14 }, { width: 16 },
  ];
  titreOnglet(wsF, "Plan de financement", "Tableau d'amortissement recalculé par Excel — modifiez le taux dans l'onglet Hypothèses.", 7);

  // Besoins / ressources
  const plan: Array<[string, string, string]> = [
    ["Besoins", "", ""],
    ["Prix d'achat", "PrixAchat", FMT_EUR],
    ["Frais de notaire", "FraisNotaire", FMT_EUR],
    ["Travaux", "Travaux", FMT_EUR],
    ["Mobilier", "Mobilier", FMT_EUR],
    ["Total des besoins", "CoutTotal", FMT_EUR],
    ["Ressources", "", ""],
    ["Apport personnel", "Apport", FMT_EUR],
    ["Emprunt bancaire", "MAX(0,IF(DureeCredit=0,0,CoutTotal-Apport))", FMT_EUR],
  ];
  let lf = 4;
  for (const [label, formule, fmt] of plan) {
    if (!formule) {
      const c = wsF.getCell(lf, 1);
      wsF.mergeCells(lf, 1, lf, 2);
      c.value = label;
      c.font = { bold: true, size: 9, color: { argb: "FF1D4ED8" } };
      lf++;
      continue;
    }
    wsF.getCell(lf, 1).value = label;
    wsF.mergeCells(lf, 1, lf, 1);
    const cv = wsF.getCell(lf, 2);
    cv.value = { formula: formule };
    cv.numFmt = fmt;
    cv.border = bordureFine;
    if (label === "Emprunt bancaire") cv.name = "Emprunt";
    if (label.startsWith("Total")) cv.font = { bold: true };
    lf++;
  }

  lf++;
  wsF.getCell(lf, 1).value = "Mensualité (hors assurance)";
  const cMens = wsF.getCell(lf, 2);
  cMens.value = { formula: "IF(OR(DureeCredit=0,Emprunt=0),0,IF(TauxCredit=0,Emprunt/(DureeCredit*12),-PMT(TauxCredit/12,DureeCredit*12,Emprunt)))" };
  cMens.numFmt = FMT_EUR2;
  cMens.name = "Mensualite";
  cMens.font = { bold: true };
  lf++;
  wsF.getCell(lf, 1).value = "Assurance emprunteur / mois";
  const cAss = wsF.getCell(lf, 2);
  cAss.value = { formula: "Emprunt*TauxAssurance/12" };
  cAss.numFmt = FMT_EUR2;
  cAss.name = "MensAssurance";

  // Tableau d'amortissement annuel
  const debutAmort = lf + 2;
  enteteTableau(wsF, debutAmort, [
    "Année", "CRD début", "Intérêts", "Capital remboursé", "Assurance", "Annuité totale", "CRD fin",
  ]);
  const maxDuree = Math.max(input.dureeCredit, NB_ANNEES);
  for (let a = 1; a <= maxDuree; a++) {
    const r = debutAmort + a;
    const hors = `$A${r}>DureeCredit`;
    wsF.getCell(r, 1).value = a;
    wsF.getCell(r, 2).value = { formula: a === 1 ? "Emprunt" : `G${r - 1}` };
    wsF.getCell(r, 3).value = {
      formula: `IF(OR(${hors},Emprunt=0,TauxCredit=0),0,-CUMIPMT(TauxCredit/12,DureeCredit*12,Emprunt,($A${r}-1)*12+1,$A${r}*12,0))`,
    };
    wsF.getCell(r, 4).value = {
      formula: `IF(OR(${hors},Emprunt=0),0,IF(TauxCredit=0,Emprunt/DureeCredit,-CUMPRINC(TauxCredit/12,DureeCredit*12,Emprunt,($A${r}-1)*12+1,$A${r}*12,0)))`,
    };
    wsF.getCell(r, 5).value = { formula: `IF(${hors},0,Emprunt*TauxAssurance)` };
    wsF.getCell(r, 6).value = { formula: `C${r}+D${r}+E${r}` };
    wsF.getCell(r, 7).value = { formula: `B${r}-D${r}` };
    for (let col = 2; col <= 7; col++) {
      const c = wsF.getCell(r, col);
      c.numFmt = FMT_EUR;
      c.border = bordureFine;
    }
    wsF.getCell(r, 1).alignment = { horizontal: "center" };
    wsF.getCell(r, 1).border = bordureFine;
  }
  const ligneAmort = (annee: number) => debutAmort + annee; // -> ligne Excel de l'année n

  // =========================================================================
  // Onglet 3 — Compte de résultat prévisionnel locatif
  // =========================================================================
  const wsR = wb.addWorksheet("Resultat");
  wsR.columns = [
    { width: 8 }, { width: 14 }, { width: 14 }, { width: 13 },
    { width: 13 }, { width: 14 }, { width: 15 }, { width: 15 }, { width: 13 },
  ];
  titreOnglet(
    wsR,
    "Compte de résultat prévisionnel locatif",
    `Sur ${NB_ANNEES} ans — régime ${REGIME_LABELS[input.regimeFiscal]}. Loyers, charges et intérêts : formules. Colonnes fiscales : moteur Rentimo (voir note).`,
    9
  );
  const enteteR = 4;
  enteteTableau(wsR, enteteR, [
    "Année", "Loyers encaissés", "Charges courantes", "Frais de gestion",
    "Intérêts d'emprunt", "Assurance emprunteur", "Amortissements déduits *",
    "Résultat imposable *", "Impôt estimé *",
  ]);
  for (let a = 1; a <= NB_ANNEES; a++) {
    const r = enteteR + a;
    const proj = resultats.projection[a - 1];
    wsR.getCell(r, 1).value = a;
    wsR.getCell(r, 2).value = { formula: `LoyerMensuel*12*(1-VacancePct)*(1+RevaloLoyer)^($A${r}-1)` };
    wsR.getCell(r, 3).value = { formula: `(ChargesCopro+TaxeFonciere+AssurancePNO)*(1+InflationCharges)^($A${r}-1)` };
    wsR.getCell(r, 4).value = { formula: `B${r}*FraisGestion` };
    wsR.getCell(r, 5).value = { formula: `Financement!C${ligneAmort(a)}` };
    wsR.getCell(r, 6).value = { formula: `Financement!E${ligneAmort(a)}` };
    // Colonnes fiscales : valeurs du moteur (règles de report non exprimables en formule simple)
    wsR.getCell(r, 7).value = Math.round(proj.amortissementsDeduits);
    wsR.getCell(r, 8).value = Math.round(proj.baseImposable);
    wsR.getCell(r, 9).value = Math.round(proj.impot);
    for (let col = 2; col <= 9; col++) {
      const c = wsR.getCell(r, col);
      c.numFmt = FMT_EUR;
      c.border = bordureFine;
      if (col >= 7) c.font = { italic: true, color: { argb: "FF64748B" } };
    }
    wsR.getCell(r, 1).alignment = { horizontal: "center" };
    wsR.getCell(r, 1).border = bordureFine;
  }
  noteFiscale(
    wsR,
    enteteR + NB_ANNEES + 2,
    "* Colonnes calculées par le moteur Rentimo selon le régime fiscal choisi (reports de déficits, plafonnement des amortissements art. 39 C, barème IS) : elles ne se recalculent pas si vous modifiez les hypothèses. Régénérez le fichier depuis Rentimo pour les mettre à jour.",
    9
  );

  const ligneResultat = (annee: number) => enteteR + annee;

  // =========================================================================
  // Onglet 4 — Trésorerie / cash-flow
  // =========================================================================
  const wsT = wb.addWorksheet("Tresorerie");
  wsT.columns = [
    { width: 8 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 15 },
    { width: 14 }, { width: 12 }, { width: 15 }, { width: 14 }, { width: 15 },
  ];
  titreOnglet(
    wsT,
    "Trésorerie prévisionnelle",
    "Cash-flow avant/après impôt et effort d'épargne résiduel — la ligne clé d'un dossier de financement.",
    10
  );
  const enteteT = 4;
  enteteTableau(wsT, enteteT, [
    "Année", "Loyers encaissés", "Charges totales", "Annuité crédit",
    "Cash-flow annuel avant impôt", "CF mensuel avant impôt", "Impôt *",
    "Cash-flow annuel après impôt", "CF mensuel après impôt", "Cumul après impôt",
  ]);
  for (let a = 1; a <= NB_ANNEES; a++) {
    const r = enteteT + a;
    wsT.getCell(r, 1).value = a;
    wsT.getCell(r, 2).value = { formula: `Resultat!B${ligneResultat(a)}` };
    wsT.getCell(r, 3).value = { formula: `Resultat!C${ligneResultat(a)}+Resultat!D${ligneResultat(a)}` };
    wsT.getCell(r, 4).value = { formula: `Financement!F${ligneAmort(a)}` };
    wsT.getCell(r, 5).value = { formula: `B${r}-C${r}-D${r}` };
    wsT.getCell(r, 6).value = { formula: `E${r}/12` };
    wsT.getCell(r, 7).value = { formula: `Resultat!I${ligneResultat(a)}` };
    wsT.getCell(r, 8).value = { formula: `E${r}-G${r}` };
    wsT.getCell(r, 9).value = { formula: `H${r}/12` };
    wsT.getCell(r, 10).value = { formula: `SUM($H$${enteteT + 1}:H${r})` };
    for (let col = 2; col <= 10; col++) {
      const c = wsT.getCell(r, col);
      c.numFmt = col === 6 || col === 9 ? FMT_EUR2 : FMT_EUR;
      c.border = bordureFine;
    }
    wsT.getCell(r, 1).alignment = { horizontal: "center" };
    wsT.getCell(r, 1).border = bordureFine;
  }

  const ligneTreso = (annee: number) => enteteT + annee;

  // =========================================================================
  // Onglet 5 — Indicateurs de synthèse
  // =========================================================================
  const wsS = wb.addWorksheet("Synthese");
  wsS.columns = [{ width: 46 }, { width: 16 }, { width: 40 }];
  titreOnglet(wsS, "Indicateurs de synthèse", "Les ratios que les banques regardent pour scorer un dossier locatif.", 3);

  const y1 = ligneTreso(1);
  const synthese: Array<{ label: string; formule?: string; valeur?: number | string; fmt: string; note?: string }> = [
    { label: "Coût total de l'opération", formule: "CoutTotal", fmt: FMT_EUR },
    { label: "Emprunt / apport", formule: `TEXT(Emprunt,"# ##0 €")&" / "&TEXT(Apport,"# ##0 €")`, fmt: "@" },
    { label: "Rendement brut", formule: "LoyerMensuel*12/CoutTotal", fmt: FMT_PCT },
    { label: "Rendement net de charges", formule: `(Tresorerie!B${y1}-Tresorerie!C${y1})/CoutTotal`, fmt: FMT_PCT },
    {
      label: "Rendement net-net (après fiscalité)",
      formule: `(Tresorerie!B${y1}-Tresorerie!C${y1}-AVERAGE(Resultat!I${ligneResultat(1)}:I${ligneResultat(3)}))/CoutTotal`,
      fmt: FMT_PCT,
      note: "Impôt lissé sur les 3 premières années",
    },
    { label: "Cash-flow mensuel avant impôt (année 1)", formule: `Tresorerie!F${y1}`, fmt: FMT_EUR2 },
    { label: "Cash-flow mensuel après impôt (année 1)", formule: `Tresorerie!I${y1}`, fmt: FMT_EUR2 },
    { label: "Effort d'épargne mensuel", formule: `MAX(0,-Tresorerie!I${y1})`, fmt: FMT_EUR2 },
    {
      label: "DSCR (couverture du service de la dette)",
      formule: `IF(Tresorerie!D${y1}=0,"n/a (comptant)",(Tresorerie!B${y1}-Tresorerie!C${y1})/Tresorerie!D${y1})`,
      fmt: "0.00",
      note: "> 1 : les loyers nets couvrent la dette. Les banques visent ≥ 1,0-1,2",
    },
    {
      label: "Part du loyer absorbée par la dette",
      formule: `IF(Tresorerie!B${y1}=0,0,Tresorerie!D${y1}/Tresorerie!B${y1})`,
      fmt: FMT_PCT,
      note: "Indicateur du poids de la mensualité dans le taux d'endettement",
    },
    { label: "TRI 10 ans (revente incluse) *", valeur: resultats.tri10Pct !== null ? resultats.tri10Pct / 100 : "n/a", fmt: FMT_PCT },
    { label: "TRI 15 ans *", valeur: resultats.tri15Pct !== null ? resultats.tri15Pct / 100 : "n/a", fmt: FMT_PCT },
    { label: "TRI 20 ans *", valeur: resultats.tri20Pct !== null ? resultats.tri20Pct / 100 : "n/a", fmt: FMT_PCT },
  ];

  let ls = 4;
  for (const s of synthese) {
    wsS.getCell(ls, 1).value = s.label;
    const cv = wsS.getCell(ls, 2);
    cv.value = s.formule ? { formula: s.formule } : s.valeur!;
    cv.numFmt = s.fmt;
    cv.font = { bold: true };
    cv.border = bordureFine;
    if (s.label.includes("*")) cv.font = { bold: true, italic: true, color: { argb: "FF64748B" } };
    if (s.note) {
      const cn = wsS.getCell(ls, 3);
      cn.value = s.note;
      cn.font = { size: 8, italic: true, color: { argb: "FF94A3B8" } };
    }
    ls++;
  }
  noteFiscale(
    wsS,
    ls + 1,
    "* TRI calculé par le moteur Rentimo (flux de trésorerie après impôt + valeur de revente − capital restant dû). Document généré par Rentimo — outil d'aide à la décision, ne constitue pas un conseil en investissement. Prix de marché : base DVF, data.gouv.fr.",
    3
  );

  const buffer = await wb.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
