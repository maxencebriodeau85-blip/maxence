const eur = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const eurPrecis = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

export function fmtEur(v: number): string {
  return eur.format(v);
}

export function fmtEurPrecis(v: number): string {
  return eurPrecis.format(v);
}

export function fmtPct(v: number | null, decimales = 2): string {
  if (v === null || !isFinite(v)) return "—";
  return `${v.toLocaleString("fr-FR", {
    maximumFractionDigits: decimales,
    minimumFractionDigits: decimales,
  })} %`;
}

export function fmtNombre(v: number, decimales = 0): string {
  return v.toLocaleString("fr-FR", { maximumFractionDigits: decimales });
}
