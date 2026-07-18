import { describe, expect, it } from "vitest";
import { tri } from "../tri";

describe("tri", () => {
  it("doubler sa mise en 10 ans ≈ 7,18 %/an", () => {
    const flux = [-1000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2000];
    expect(tri(flux)).toBeCloseTo((Math.pow(2, 1 / 10) - 1) * 100, 2);
  });

  it("flux constants : -1000 puis 5 × 300 ≈ 15,24 %", () => {
    expect(tri([-1000, 300, 300, 300, 300, 300])).toBeCloseTo(15.24, 1);
  });

  it("TRI négatif quand on perd de l'argent", () => {
    const r = tri([-1000, 100, 100, 100]);
    expect(r).not.toBeNull();
    expect(r!).toBeLessThan(0);
  });

  it("null si les flux sont tous du même signe", () => {
    expect(tri([-100, -50, -20])).toBeNull();
    expect(tri([100, 50, 20])).toBeNull();
  });
});
