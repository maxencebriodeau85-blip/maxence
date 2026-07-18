import { describe, expect, it } from "vitest";
import { mensualite, tableauAmortissement } from "../pret";

describe("mensualite", () => {
  it("calcule la mensualité d'un prêt classique (200 000 € à 3,5 % sur 20 ans)", () => {
    expect(mensualite(200_000, 3.5, 20)).toBeCloseTo(1159.92, 0);
  });

  it("gère un taux à 0 %", () => {
    expect(mensualite(120_000, 0, 10)).toBeCloseTo(1000, 5);
  });

  it("retourne 0 sans emprunt ou sans durée", () => {
    expect(mensualite(0, 3, 20)).toBe(0);
    expect(mensualite(100_000, 3, 0)).toBe(0);
  });
});

describe("tableauAmortissement", () => {
  const lignes = tableauAmortissement(200_000, 3.5, 20, 0.34);

  it("a une ligne par année et un CRD final nul", () => {
    expect(lignes).toHaveLength(20);
    expect(lignes[19].crd).toBeCloseTo(0, 4);
  });

  it("le capital remboursé total égale le capital emprunté", () => {
    const totalCapital = lignes.reduce((s, l) => s + l.capitalRembourse, 0);
    expect(totalCapital).toBeCloseTo(200_000, 2);
  });

  it("les intérêts décroissent dans le temps", () => {
    expect(lignes[0].interets).toBeGreaterThan(lignes[10].interets);
    expect(lignes[10].interets).toBeGreaterThan(lignes[19].interets);
  });

  it("annuité = capital + intérêts + assurance chaque année", () => {
    for (const l of lignes) {
      expect(l.annuite).toBeCloseTo(l.capitalRembourse + l.interets + l.assurance, 0);
    }
  });

  it("assurance sur capital initial : 200 000 × 0,34 % = 680 €/an", () => {
    expect(lignes[0].assurance).toBeCloseTo(680, 2);
    expect(lignes[15].assurance).toBeCloseTo(680, 2);
  });
});
