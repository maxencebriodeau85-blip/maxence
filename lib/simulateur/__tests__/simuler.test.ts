import { describe, expect, it } from "vitest";
import { DUREE_PROJECTION, simuler } from "../index";
import type { SimulationInput } from "../types";

const bienType: SimulationInput = {
  prixAchat: 150_000,
  typeBien: "ancien",
  travaux: 10_000,
  surface: 50,
  codePostal: "85000",
  ville: "La Roche-sur-Yon",
  loyerMensuel: 700,
  chargesCopro: 800,
  taxeFonciere: 900,
  assurancePno: 150,
  vacancePct: 5,
  apport: 20_000,
  tauxCredit: 3.5,
  tauxAssuranceCredit: 0.34,
  dureeCredit: 20,
  regimeFiscal: "lmnp_reel",
  tmi: 30,
};

describe("simuler — intégration", () => {
  const r = simuler(bienType);

  it("coût total = prix + notaire + travaux", () => {
    expect(r.coutTotal).toBeCloseTo(150_000 + r.fraisNotaire + 10_000, 2);
    expect(r.fraisNotaire).toBeGreaterThan(10_000); // ~7,5 % de 150 k€
  });

  it("emprunt = coût total − apport", () => {
    expect(r.montantEmprunte).toBeCloseTo(r.coutTotal - 20_000, 2);
  });

  it("rendement brut = loyers bruts / coût total", () => {
    expect(r.rendementBrutPct).toBeCloseTo((700 * 12 / r.coutTotal) * 100, 4);
  });

  it("hiérarchie des rendements : brut > net ≥ net-net", () => {
    expect(r.rendementBrutPct).toBeGreaterThan(r.rendementNetPct);
    expect(r.rendementNetPct).toBeGreaterThanOrEqual(r.rendementNetNetPct);
  });

  it("en LMNP réel sur ce profil, l'impôt des premières années est nul (amortissements)", () => {
    expect(r.projection[0].impot).toBe(0);
    expect(r.rendementNetNetPct).toBeCloseTo(r.rendementNetPct, 1);
  });

  it("cash-flow après impôt ≤ avant impôt, effort d'épargne cohérent", () => {
    expect(r.cashflowMensuelApresImpot).toBeLessThanOrEqual(r.cashflowMensuelAvantImpot);
    if (r.cashflowMensuelApresImpot < 0) {
      expect(r.effortEpargneMensuel).toBeCloseTo(-r.cashflowMensuelApresImpot, 6);
    } else {
      expect(r.effortEpargneMensuel).toBe(0);
    }
  });

  it("projection complète et TRI définis aux 3 horizons", () => {
    expect(r.projection).toHaveLength(DUREE_PROJECTION);
    expect(r.tri10Pct).not.toBeNull();
    expect(r.tri15Pct).not.toBeNull();
    expect(r.tri20Pct).not.toBeNull();
    // Avec effet de levier et revalorisation, un TRI 20 ans > 0 est attendu ici
    expect(r.tri20Pct!).toBeGreaterThan(0);
  });

  it("le CRD est nul après la fin du crédit", () => {
    expect(r.projection[19].crd).toBeCloseTo(0, 2);
    expect(r.projection[20].crd).toBe(0);
  });

  it("DSCR calculé quand il y a un crédit", () => {
    expect(r.dscr).not.toBeNull();
    expect(r.dscr!).toBeGreaterThan(0);
  });
});

describe("simuler — cas particuliers", () => {
  it("achat comptant : pas de mensualité, DSCR null, TRI sur le coût total", () => {
    const r = simuler({ ...bienType, dureeCredit: 0, apport: 0 });
    expect(r.montantEmprunte).toBe(0);
    expect(r.mensualiteCredit).toBe(0);
    expect(r.dscr).toBeNull();
    expect(r.tri10Pct).not.toBeNull();
  });

  it("les 5 régimes produisent des impôts différents sur un même bien imposable", () => {
    const gros = { ...bienType, loyerMensuel: 1200, travaux: 0 };
    const impots = (["lmnp_micro", "lmnp_reel", "nu_micro", "nu_reel", "sci_is"] as const).map(
      (regime) => simuler({ ...gros, regimeFiscal: regime }).projection[9].impot
    );
    // Tous définis, et au moins 4 valeurs distinctes (les régimes se distinguent)
    expect(new Set(impots.map((i) => Math.round(i))).size).toBeGreaterThanOrEqual(4);
    // Le nu micro (abattement 30 %) taxe plus que le LMNP micro (50 %)
    const [lmnpMicro, , nuMicro] = impots;
    expect(nuMicro).toBeGreaterThan(lmnpMicro);
  });

  it("vacance locative : 10 % de vacance réduit les loyers encaissés de 10 %", () => {
    const sans = simuler({ ...bienType, vacancePct: 0 });
    const avec = simuler({ ...bienType, vacancePct: 10 });
    expect(avec.loyerAnnuelEffectif).toBeCloseTo(sans.loyerAnnuelEffectif * 0.9, 2);
  });
});
