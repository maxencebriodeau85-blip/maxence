import { describe, expect, it } from "vitest";
import { amortissementAnnuel, creerCalculateurFiscal } from "../fiscalite";
import { HYPOTHESES_DEFAUT, type SimulationInput } from "../types";

/** Bien type : 150 000 € ancien, 650 €/mois, TMI 30 %. */
function baseInput(overrides: Partial<SimulationInput> = {}): SimulationInput {
  return {
    prixAchat: 150_000,
    typeBien: "ancien",
    travaux: 0,
    surface: 50,
    loyerMensuel: 650,
    chargesCopro: 800,
    taxeFonciere: 900,
    assurancePno: 150,
    vacancePct: 0,
    apport: 20_000,
    tauxCredit: 3.5,
    dureeCredit: 20,
    regimeFiscal: "nu_micro",
    tmi: 30,
    ...overrides,
  };
}

const H = HYPOTHESES_DEFAUT;

describe("nu micro-foncier", () => {
  it("abattement 30 %, imposition TMI + 17,2 % de PS", () => {
    const calc = creerCalculateurFiscal(baseInput(), H);
    const r = calc.annee({ loyers: 7800, charges: 1850, interets: 4000, assuranceCredit: 0 });
    expect(r.baseImposable).toBeCloseTo(7800 * 0.7, 2);
    expect(r.impot).toBeCloseTo(7800 * 0.7 * (0.3 + 0.172), 2);
  });

  it("avertit si les loyers dépassent le plafond de 15 000 €", () => {
    const calc = creerCalculateurFiscal(baseInput({ loyerMensuel: 1500 }), H);
    expect(calc.avertissements.some((a) => a.includes("15000") || a.includes("15 000"))).toBe(true);
  });
});

describe("LMNP micro-BIC", () => {
  it("abattement 50 %", () => {
    const calc = creerCalculateurFiscal(baseInput({ regimeFiscal: "lmnp_micro" }), H);
    const r = calc.annee({ loyers: 7800, charges: 1850, interets: 4000, assuranceCredit: 0 });
    expect(r.baseImposable).toBeCloseTo(3900, 2);
    expect(r.impot).toBeCloseTo(3900 * 0.472, 2);
  });
});

describe("nu réel", () => {
  it("déduit charges et intérêts", () => {
    const calc = creerCalculateurFiscal(baseInput({ regimeFiscal: "nu_reel" }), H);
    const r = calc.annee({ loyers: 7800, charges: 1850, interets: 3000, assuranceCredit: 200 });
    expect(r.baseImposable).toBeCloseTo(7800 - 1850 - 3000 - 200, 2);
    expect(r.impot).toBeCloseTo(2750 * 0.472, 2);
  });

  it("reporte le déficit foncier sur les années suivantes", () => {
    const calc = creerCalculateurFiscal(baseInput({ regimeFiscal: "nu_reel" }), H);
    // Année 1 : déficit de 2 200 €
    const a1 = calc.annee({ loyers: 6000, charges: 5000, interets: 3000, assuranceCredit: 200 });
    expect(a1.impot).toBe(0);
    expect(a1.baseImposable).toBe(0);
    // Année 2 : bénéfice 4 000 € − report 2 200 € = 1 800 €
    const a2 = calc.annee({ loyers: 8000, charges: 2000, interets: 2000, assuranceCredit: 0 });
    expect(a2.baseImposable).toBeCloseTo(1800, 2);
  });
});

describe("LMNP réel", () => {
  const input = baseInput({ regimeFiscal: "lmnp_reel", travaux: 15_000, mobilier: 7_000 });

  it("amortissement annuel : bâti 85 %/30 ans + travaux/15 ans + mobilier/7 ans", () => {
    const attendu = (150_000 * 0.85) / 30 + 15_000 / 15 + 7_000 / 7;
    expect(amortissementAnnuel(input, H)).toBeCloseTo(attendu, 2);
  });

  it("l'amortissement efface l'impôt tant que le résultat le permet (cas typique : 0 € d'impôt)", () => {
    const calc = creerCalculateurFiscal(input, H);
    const r = calc.annee({ loyers: 7800, charges: 1850, interets: 4000, assuranceCredit: 300 });
    // Résultat avant amortissement : 1 650 € < amortissement disponible (6 250 €)
    expect(r.baseImposable).toBe(0);
    expect(r.impot).toBe(0);
    expect(r.amortissementsDeduits).toBeCloseTo(1650, 2);
  });

  it("l'amortissement non utilisé est reporté (art. 39 C)", () => {
    const calc = creerCalculateurFiscal(input, H);
    calc.annee({ loyers: 7800, charges: 1850, interets: 4000, assuranceCredit: 300 });
    // Report : 6 250 − 1 650 = 4 600. Année 2 avec gros résultat :
    const a2 = calc.annee({ loyers: 20_000, charges: 1850, interets: 3800, assuranceCredit: 300 });
    const resultatAvantAmort = 20_000 - 1850 - 3800 - 300; // 14 050
    const amortDispo = 6250 + 4600; // 10 850
    expect(a2.amortissementsDeduits).toBeCloseTo(amortDispo, 0);
    expect(a2.baseImposable).toBeCloseTo(resultatAvantAmort - amortDispo, 0);
  });

  it("l'amortissement ne crée jamais de déficit", () => {
    const calc = creerCalculateurFiscal(input, H);
    const r = calc.annee({ loyers: 3000, charges: 4000, interets: 2000, assuranceCredit: 0 });
    expect(r.baseImposable).toBe(0);
    expect(r.amortissementsDeduits).toBe(0);
  });
});

describe("SCI à l'IS", () => {
  const input = baseInput({ regimeFiscal: "sci_is" });

  it("IS à 15 % sous 42 500 € après amortissements, pas de prélèvements sociaux", () => {
    const calc = creerCalculateurFiscal(input, H);
    const amort = amortissementAnnuel(input, H); // 4 250 €
    const r = calc.annee({ loyers: 12_000, charges: 1850, interets: 1000, assuranceCredit: 0 });
    const benefice = 12_000 - 1850 - 1000 - amort;
    expect(r.baseImposable).toBeCloseTo(benefice, 2);
    expect(r.impot).toBeCloseTo(benefice * 0.15, 2);
  });

  it("IS à 25 % au-delà de 42 500 €", () => {
    const gros = baseInput({ regimeFiscal: "sci_is", prixAchat: 600_000, loyerMensuel: 8000 });
    const calc = creerCalculateurFiscal(gros, H);
    const amort = amortissementAnnuel(gros, H); // 17 000 €
    const r = calc.annee({ loyers: 96_000, charges: 5000, interets: 8000, assuranceCredit: 0 });
    const benefice = 96_000 - 5000 - 8000 - amort; // 66 000
    expect(r.impot).toBeCloseTo(42_500 * 0.15 + (benefice - 42_500) * 0.25, 2);
  });

  it("les déficits (amortissements compris) sont reportables", () => {
    const calc = creerCalculateurFiscal(input, H);
    // Année 1 : loyers faibles → déficit
    const a1 = calc.annee({ loyers: 2000, charges: 1850, interets: 4000, assuranceCredit: 0 });
    expect(a1.impot).toBe(0);
    // Déficit = 2000 − 1850 − 4000 − 4250 = −8 100
    const a2 = calc.annee({ loyers: 20_000, charges: 1850, interets: 3800, assuranceCredit: 0 });
    const benefice2 = 20_000 - 1850 - 3800 - 4250 - 8100;
    expect(a2.baseImposable).toBeCloseTo(benefice2, 0);
  });
});
