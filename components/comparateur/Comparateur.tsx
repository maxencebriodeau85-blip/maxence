"use client";

import { fmtEur, fmtEurPrecis, fmtNombre, fmtPct } from "@/lib/format";
import { REGIME_LABELS, simuler, type Resultats } from "@/lib/simulateur";
import {
  chargerScenarios,
  supprimerScenario,
  type ScenarioLocal,
} from "@/lib/storage";
import { ArrowUpDown, Download, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Card, CardContent } from "@/components/ui";

const LIMITE_GRATUIT = 2;
const LIMITE_PRO = 5;

type Critere = keyof Pick<
  Resultats,
  | "rendementBrutPct"
  | "rendementNetPct"
  | "rendementNetNetPct"
  | "cashflowMensuelApresImpot"
  | "tri20Pct"
  | "coutTotal"
>;

const CRITERES: Array<{ id: Critere; label: string }> = [
  { id: "rendementNetNetPct", label: "Rendement net-net" },
  { id: "rendementBrutPct", label: "Rendement brut" },
  { id: "rendementNetPct", label: "Rendement net" },
  { id: "cashflowMensuelApresImpot", label: "Cash-flow après impôt" },
  { id: "tri20Pct", label: "TRI 20 ans" },
  { id: "coutTotal", label: "Coût total" },
];

export function Comparateur() {
  const [scenarios, setScenarios] = useState<ScenarioLocal[]>([]);
  const [plan, setPlan] = useState<"free" | "pro">("free");
  const [critere, setCritere] = useState<Critere>("rendementNetNetPct");

  useEffect(() => {
    const maj = () => setScenarios(chargerScenarios());
    maj();
    window.addEventListener("rentimo:scenarios", maj);
    return () => window.removeEventListener("rentimo:scenarios", maj);
  }, []);

  useEffect(() => {
    fetch("/api/me/plan")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.plan === "pro" && setPlan("pro"))
      .catch(() => {});
  }, []);

  const limite = plan === "pro" ? LIMITE_PRO : LIMITE_GRATUIT;

  const lignes = useMemo(() => {
    const calcules = scenarios.map((s) => ({ scenario: s, resultats: simuler(s.input) }));
    calcules.sort((a, b) => {
      const va = a.resultats[critere] ?? -Infinity;
      const vb = b.resultats[critere] ?? -Infinity;
      // Coût total : le moins cher d'abord ; sinon le plus rentable d'abord
      return critere === "coutTotal" ? (va as number) - (vb as number) : (vb as number) - (va as number);
    });
    return calcules;
  }, [scenarios, critere]);

  const visibles = lignes.slice(0, limite);
  const masques = lignes.length - visibles.length;

  function exporterCsv() {
    const sep = ";";
    const colonnes = visibles.map(({ scenario }) => scenario.nom);
    const rows: string[][] = [
      ["Indicateur", ...colonnes],
      ["Ville", ...visibles.map(({ scenario }) => scenario.input.ville ?? "")],
      ["Régime fiscal", ...visibles.map(({ scenario }) => REGIME_LABELS[scenario.input.regimeFiscal])],
      ["Prix d'achat (€)", ...visibles.map(({ scenario }) => String(scenario.input.prixAchat))],
      ["Coût total (€)", ...visibles.map(({ resultats }) => resultats.coutTotal.toFixed(0))],
      ["Loyer mensuel (€)", ...visibles.map(({ scenario }) => String(scenario.input.loyerMensuel))],
      ["Rendement brut (%)", ...visibles.map(({ resultats }) => resultats.rendementBrutPct.toFixed(2))],
      ["Rendement net (%)", ...visibles.map(({ resultats }) => resultats.rendementNetPct.toFixed(2))],
      ["Rendement net-net (%)", ...visibles.map(({ resultats }) => resultats.rendementNetNetPct.toFixed(2))],
      ["Cash-flow mensuel après impôt (€)", ...visibles.map(({ resultats }) => resultats.cashflowMensuelApresImpot.toFixed(2))],
      ["Effort d'épargne mensuel (€)", ...visibles.map(({ resultats }) => resultats.effortEpargneMensuel.toFixed(2))],
      ["TRI 10 ans (%)", ...visibles.map(({ resultats }) => resultats.tri10Pct?.toFixed(2) ?? "")],
      ["TRI 20 ans (%)", ...visibles.map(({ resultats }) => resultats.tri20Pct?.toFixed(2) ?? "")],
      ["DSCR", ...visibles.map(({ resultats }) => resultats.dscr?.toFixed(2) ?? "")],
    ];
    const csv = "﻿" + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(sep)).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "rentimo-comparateur.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (scenarios.length === 0) {
    return (
      <div className="container-app py-16 text-center">
        <p className="mb-4 text-slate-600">
          Aucun scénario à comparer pour l&apos;instant.
        </p>
        <Link href="/simulateur">
          <Button>
            <Plus className="h-4 w-4" /> Créer un premier scénario
          </Button>
        </Link>
      </div>
    );
  }

  const INDICATEURS: Array<{
    label: string;
    valeur: (r: Resultats) => string;
    classe?: (r: Resultats) => string;
  }> = [
    { label: "Coût total", valeur: (r) => fmtEur(r.coutTotal) },
    { label: "dont notaire", valeur: (r) => fmtEur(r.fraisNotaire) },
    { label: "Mensualité crédit", valeur: (r) => fmtEurPrecis(r.mensualiteCredit) },
    { label: "Rendement brut", valeur: (r) => fmtPct(r.rendementBrutPct) },
    { label: "Rendement net", valeur: (r) => fmtPct(r.rendementNetPct) },
    { label: "Rendement net-net", valeur: (r) => fmtPct(r.rendementNetNetPct) },
    {
      label: "Cash-flow / mois (après impôt)",
      valeur: (r) => fmtEurPrecis(r.cashflowMensuelApresImpot),
      classe: (r) => (r.cashflowMensuelApresImpot >= 0 ? "text-emerald-700" : "text-red-600"),
    },
    { label: "Effort d'épargne / mois", valeur: (r) => fmtEurPrecis(r.effortEpargneMensuel) },
    { label: "Impôt annuel estimé", valeur: (r) => fmtEur(r.impotAnnuel) },
    { label: "TRI 10 ans", valeur: (r) => fmtPct(r.tri10Pct, 1) },
    { label: "TRI 15 ans", valeur: (r) => fmtPct(r.tri15Pct, 1) },
    { label: "TRI 20 ans", valeur: (r) => fmtPct(r.tri20Pct, 1) },
    { label: "DSCR", valeur: (r) => (r.dscr === null ? "—" : fmtNombre(r.dscr, 2)) },
  ];

  return (
    <div className="container-app space-y-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <ArrowUpDown className="h-4 w-4 text-slate-500" />
          <label htmlFor="critere" className="text-slate-600">
            Trier par
          </label>
          <select
            id="critere"
            className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm"
            value={critere}
            onChange={(e) => setCritere(e.target.value as Critere)}
          >
            {CRITERES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <Link href="/simulateur">
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4" /> Ajouter un scénario
            </Button>
          </Link>
          <Button size="sm" onClick={exporterCsv}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      {masques > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm text-amber-900">
            <span>
              {masques} scénario{masques > 1 ? "s" : ""} masqué{masques > 1 ? "s" : ""} — le plan
              gratuit compare {LIMITE_GRATUIT} biens, Rentimo Pro jusqu&apos;à {LIMITE_PRO}.
            </span>
            <Link href="/tarifs">
              <Button size="sm">Passer à Pro</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left">
              <th className="px-4 py-3 font-medium text-slate-500">Indicateur</th>
              {visibles.map(({ scenario }, i) => (
                <th key={scenario.id} className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {scenario.nom}
                        {i === 0 && visibles.length > 1 && (
                          <Badge tone="green" className="ml-2">
                            Meilleur
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs font-normal text-slate-500">
                        {scenario.input.ville || scenario.input.codePostal || "—"} ·{" "}
                        {REGIME_LABELS[scenario.input.regimeFiscal]}
                      </div>
                    </div>
                    <button
                      title="Supprimer"
                      className="ml-auto text-slate-400 hover:text-red-600"
                      onClick={() => supprimerScenario(scenario.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {INDICATEURS.map((ind) => (
              <tr key={ind.label} className="hover:bg-slate-50">
                <td className="px-4 py-2.5 text-slate-600">{ind.label}</td>
                {visibles.map(({ scenario, resultats }) => (
                  <td
                    key={scenario.id}
                    className={`px-4 py-2.5 font-mono font-medium text-slate-900 ${ind.classe?.(resultats) ?? ""}`}
                  >
                    {ind.valeur(resultats)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
