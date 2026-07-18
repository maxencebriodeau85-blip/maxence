"use client";

import { fmtEurPrecis, fmtPct } from "@/lib/format";
import { REGIME_LABELS, type Resultats, type SimulationInput } from "@/lib/simulateur";
import { ajouterScenario } from "@/lib/storage";
import { Columns3, ExternalLink, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Card, CardContent } from "@/components/ui";

interface SimulationSauvegardee {
  id: string;
  nom: string;
  created_at: string;
  ville: string | null;
  code_postal: string | null;
  regime_fiscal: keyof typeof REGIME_LABELS;
  input_json: SimulationInput;
  resultats_json: Resultats;
}

export function MesSimulations() {
  const router = useRouter();
  const [simulations, setSimulations] = useState<SimulationSauvegardee[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/simulations")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/login?next=/simulations");
          return null;
        }
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => d && setSimulations(d.simulations))
      .catch(() => setErreur("Impossible de charger vos simulations."));
  }, [router]);

  async function supprimer(id: string) {
    await fetch(`/api/simulations?id=${id}`, { method: "DELETE" });
    setSimulations((s) => s?.filter((x) => x.id !== id) ?? null);
  }

  function ouvrir(sim: SimulationSauvegardee) {
    window.sessionStorage.setItem("rentimo.load", JSON.stringify(sim.input_json));
    router.push("/simulateur");
  }

  if (erreur) return <p className="container-app py-12 text-red-600">{erreur}</p>;
  if (simulations === null)
    return <p className="container-app py-12 text-slate-500">Chargement…</p>;

  if (simulations.length === 0) {
    return (
      <div className="container-app py-16 text-center">
        <p className="mb-4 text-slate-600">Aucune simulation sauvegardée pour l&apos;instant.</p>
        <Link href="/simulateur">
          <Button>Créer ma première simulation</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container-app grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-3">
      {simulations.map((sim) => {
        const r = sim.resultats_json;
        return (
          <Card key={sim.id}>
            <CardContent className="space-y-3 py-4">
              <div>
                <h2 className="font-semibold text-slate-900">{sim.nom}</h2>
                <p className="text-xs text-slate-500">
                  {sim.ville || sim.code_postal || "—"} · {REGIME_LABELS[sim.regime_fiscal]} ·{" "}
                  {new Date(sim.created_at).toLocaleDateString("fr-FR")}
                </p>
              </div>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Rendement net-net</dt>
                  <dd className="font-mono font-medium">{fmtPct(r.rendementNetNetPct)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Cash-flow / mois</dt>
                  <dd
                    className={`font-mono font-medium ${r.cashflowMensuelApresImpot >= 0 ? "text-emerald-700" : "text-red-600"}`}
                  >
                    {fmtEurPrecis(r.cashflowMensuelApresImpot)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">TRI 20 ans</dt>
                  <dd className="font-mono font-medium">{fmtPct(r.tri20Pct, 1)}</dd>
                </div>
              </dl>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => ouvrir(sim)}>
                  <ExternalLink className="h-4 w-4" /> Ouvrir
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    ajouterScenario(sim.nom, sim.input_json);
                    router.push("/comparateur");
                  }}
                >
                  <Columns3 className="h-4 w-4" /> Comparer
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto text-slate-400 hover:text-red-600"
                  onClick={() => supprimer(sim.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
