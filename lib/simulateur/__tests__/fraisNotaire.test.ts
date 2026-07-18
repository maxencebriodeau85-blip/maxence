import { describe, expect, it } from "vitest";
import { fraisNotaire } from "../fraisNotaire";

describe("fraisNotaire", () => {
  it("ancien : environ 7,5-8 % du prix pour un bien à 200 000 €", () => {
    const frais = fraisNotaire(200_000, "ancien");
    expect(frais / 200_000).toBeGreaterThan(0.07);
    expect(frais / 200_000).toBeLessThan(0.085);
  });

  it("neuf : environ 2-3 % du prix", () => {
    const frais = fraisNotaire(200_000, "neuf");
    expect(frais / 200_000).toBeGreaterThan(0.015);
    expect(frais / 200_000).toBeLessThan(0.035);
  });

  it("le taux effectif décroît avec le prix (barème dégressif)", () => {
    const petit = fraisNotaire(80_000, "ancien") / 80_000;
    const grand = fraisNotaire(500_000, "ancien") / 500_000;
    expect(petit).toBeGreaterThan(grand);
  });

  it("retourne 0 pour un prix nul", () => {
    expect(fraisNotaire(0, "ancien")).toBe(0);
  });
});
