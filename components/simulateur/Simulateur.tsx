"use client";

import { fmtEur, fmtEurPrecis, fmtNombre, fmtPct } from "@/lib/format";
import {
  REGIME_LABELS,
  simuler,
  type RegimeFiscal,
  type SimulationInput,
  type TMI,
} from "@/lib/simulateur";
import { ajouterScenario } from "@/lib/storage";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { AlertTriangle, Columns3, Download, FileSpreadsheet, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
} from "@/components/ui";

const INPUT_DEFAUT: SimulationInput = {
  nom: "Mon projet",
  prixAchat: 150_000,
  typeBien: "ancien",
  travaux: 0,
  mobilier: 0,
  surface: 50,
  ville: "",
  codePostal: "",
  loyerMensuel: 650,
  chargesCopro: 600,
  taxeFonciere: 800,
  assurancePno: 150,
  vacancePct: 5,
  fraisGestionPct: 0,
  apport: 15_000,
  tauxCredit: 3.5,
  tauxAssuranceCredit: 0.34,
  dureeCredit: 20,
  regimeFiscal: "lmnp_reel",
  tmi: 30,
};

interface DvfStats {
  prixM2Moyen: number;
  nbTransactions: number;
  periode: string;
}

export function Simulateur({ inputInitial }: { inputInitial?: SimulationInput }) {
  const router = useRouter();
  const [input, setInput] = useState<SimulationInput>(inputInitial ?? INPUT_DEFAUT);
  const [dvf, setDvf] = useState<DvfStats | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [exportEnCours, setExportEnCours] = useState<string | null>(null);

  const resultats = useMemo(() => simuler(input), [input]);

  // Reprise d'une simulation sauvegardée ("Ouvrir" depuis Mes simulations)
  useEffect(() => {
    const brut = window.sessionStorage.getItem("rentimo.load");
    if (!brut) return;
    window.sessionStorage.removeItem("rentimo.load");
    try {
      setInput({ ...INPUT_DEFAUT, ...(JSON.parse(brut) as SimulationInput) });
    } catch {
      // contenu corrompu : on garde les valeurs par défaut
    }
  }, []);

  // Enrichissement DVF quand le code postal est complet
  useEffect(() => {
    setDvf(null);
    const cp = input.codePostal;
    if (!cp || !/^\d{5}$/.test(cp)) return;
    const ctrl = new AbortController();
    fetch(`/api/dvf?codePostal=${cp}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.prixM2Moyen && setDvf(d))
      .catch(() => {});
    return () => ctrl.abort();
  }, [input.codePostal]);

  const setNum =
    (champ: keyof SimulationInput) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = e.target.value === "" ? 0 : Number(e.target.value);
      setInput((p) => ({ ...p, [champ]: isNaN(v) ? 0 : v }));
    };

  async function exporter(format: "pdf" | "excel") {
    setExportEnCours(format);
    setMessage(null);
    try {
      const res = await fetch(`/api/export/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      });
      if (res.status === 401 || res.status === 402) {
        const { error } = await res.json().catch(() => ({ error: null }));
        setMessage(error ?? "Fonctionnalité réservée aux abonnés Rentimo Pro.");
        return;
      }
      if (!res.ok) throw new Error(`Erreur ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `rentimo-${(input.nom ?? "simulation").replace(/\s+/g, "-").toLowerCase()}.${format === "pdf" ? "pdf" : "xlsx"}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage("L'export a échoué. Réessayez dans quelques instants.");
    } finally {
      setExportEnCours(null);
    }
  }

  async function sauvegarder() {
    setMessage(null);
    const supabase = getSupabaseBrowser();
    if (!supabase) {
      setMessage("Sauvegarde cloud indisponible (Supabase non configuré). Le scénario reste dans le comparateur local.");
      ajouterScenario(input.nom ?? "Simulation", input);
      return;
    }
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      router.push("/login?next=/simulateur");
      return;
    }
    const res = await fetch("/api/simulations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input, resultats }),
    });
    if (res.status === 402) {
      const { error } = await res.json();
      setMessage(error);
      return;
    }
    if (!res.ok) {
      setMessage("La sauvegarde a échoué.");
      return;
    }
    setMessage("Simulation sauvegardée ✓");
  }

  const cf = resultats.cashflowMensuelApresImpot;

  return (
    <div className="container-app grid gap-6 py-8 lg:grid-cols-[1fr_400px]">
      {/* ---------------- Formulaire ---------------- */}
      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Le bien</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="nom">Nom du projet</Label>
              <Input
                id="nom"
                value={input.nom ?? ""}
                onChange={(e) => setInput((p) => ({ ...p, nom: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="prix">Prix d&apos;achat (€)</Label>
              <Input id="prix" type="number" min={0} value={input.prixAchat || ""} onChange={setNum("prixAchat")} />
            </div>
            <div>
              <Label htmlFor="type">Ancien / neuf</Label>
              <Select
                id="type"
                value={input.typeBien}
                onChange={(e) => setInput((p) => ({ ...p, typeBien: e.target.value as "ancien" | "neuf" }))}
              >
                <option value="ancien">Ancien (notaire ≈ 7,5 %)</option>
                <option value="neuf">Neuf (notaire ≈ 2,5 %)</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="travaux">Travaux (€)</Label>
              <Input id="travaux" type="number" min={0} value={input.travaux || ""} onChange={setNum("travaux")} />
            </div>
            <div>
              <Label htmlFor="mobilier">Mobilier (€) — LMNP</Label>
              <Input id="mobilier" type="number" min={0} value={input.mobilier || ""} onChange={setNum("mobilier")} />
            </div>
            <div>
              <Label htmlFor="surface">Surface (m²)</Label>
              <Input id="surface" type="number" min={0} value={input.surface || ""} onChange={setNum("surface")} />
            </div>
            <div>
              <Label htmlFor="cp">Code postal</Label>
              <Input
                id="cp"
                inputMode="numeric"
                maxLength={5}
                placeholder="85000"
                value={input.codePostal ?? ""}
                onChange={(e) => setInput((p) => ({ ...p, codePostal: e.target.value.replace(/\D/g, "") }))}
              />
            </div>
            <div>
              <Label htmlFor="ville">Ville</Label>
              <Input
                id="ville"
                value={input.ville ?? ""}
                onChange={(e) => setInput((p) => ({ ...p, ville: e.target.value }))}
              />
            </div>
            {dvf && (
              <div className="sm:col-span-2 rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-900">
                <strong>Marché ({input.codePostal})</strong> : prix moyen constaté{" "}
                <strong>{fmtEur(dvf.prixM2Moyen)}/m²</strong> sur {dvf.nbTransactions} ventes ({dvf.periode}
                ) — source DVF, data.gouv.fr.{" "}
                {input.surface > 0 && input.prixAchat > 0 && (
                  <>
                    Votre bien : {fmtEur(input.prixAchat / input.surface)}/m² (
                    {input.prixAchat / input.surface > dvf.prixM2Moyen ? "au-dessus" : "en dessous"} du marché).
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Location &amp; charges</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="loyer">Loyer mensuel HC (€)</Label>
              <Input id="loyer" type="number" min={0} value={input.loyerMensuel || ""} onChange={setNum("loyerMensuel")} />
            </div>
            <div>
              <Label htmlFor="copro">Charges copro / an (€)</Label>
              <Input id="copro" type="number" min={0} value={input.chargesCopro || ""} onChange={setNum("chargesCopro")} />
            </div>
            <div>
              <Label htmlFor="tf">Taxe foncière / an (€)</Label>
              <Input id="tf" type="number" min={0} value={input.taxeFonciere || ""} onChange={setNum("taxeFonciere")} />
            </div>
            <div>
              <Label htmlFor="pno">Assurance PNO / an (€)</Label>
              <Input id="pno" type="number" min={0} value={input.assurancePno || ""} onChange={setNum("assurancePno")} />
            </div>
            <div>
              <Label htmlFor="vacance">Vacance locative (%)</Label>
              <Input id="vacance" type="number" min={0} max={100} step={0.5} value={input.vacancePct || ""} onChange={setNum("vacancePct")} />
            </div>
            <div>
              <Label htmlFor="gestion">Frais de gestion (%)</Label>
              <Input id="gestion" type="number" min={0} max={100} step={0.5} value={input.fraisGestionPct || ""} onChange={setNum("fraisGestionPct")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Financement</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-4">
            <div>
              <Label htmlFor="apport">Apport (€)</Label>
              <Input id="apport" type="number" min={0} value={input.apport || ""} onChange={setNum("apport")} />
            </div>
            <div>
              <Label htmlFor="taux">Taux crédit (%)</Label>
              <Input id="taux" type="number" min={0} step={0.05} value={input.tauxCredit || ""} onChange={setNum("tauxCredit")} />
            </div>
            <div>
              <Label htmlFor="assCredit">Assurance emprunteur (%)</Label>
              <Input id="assCredit" type="number" min={0} step={0.01} value={input.tauxAssuranceCredit || ""} onChange={setNum("tauxAssuranceCredit")} />
            </div>
            <div>
              <Label htmlFor="duree">Durée (années)</Label>
              <Input id="duree" type="number" min={0} max={30} value={input.dureeCredit || ""} onChange={setNum("dureeCredit")} />
            </div>
            <p className="sm:col-span-4 text-sm text-slate-500">
              Emprunt : <strong className="text-slate-700">{fmtEur(resultats.montantEmprunte)}</strong> — mensualité{" "}
              <strong className="text-slate-700">{fmtEurPrecis(resultats.mensualiteCredit)}</strong>
              {resultats.mensualiteAssurance > 0 && <> (dont assurance {fmtEurPrecis(resultats.mensualiteAssurance)})</>}
              . Durée 0 = achat comptant.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fiscalité</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="regime">Régime fiscal</Label>
              <Select
                id="regime"
                value={input.regimeFiscal}
                onChange={(e) => setInput((p) => ({ ...p, regimeFiscal: e.target.value as RegimeFiscal }))}
              >
                {Object.entries(REGIME_LABELS).map(([v, label]) => (
                  <option key={v} value={v}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="tmi">Tranche marginale d&apos;imposition</Label>
              <Select
                id="tmi"
                value={input.tmi}
                disabled={input.regimeFiscal === "sci_is"}
                onChange={(e) => setInput((p) => ({ ...p, tmi: Number(e.target.value) as TMI }))}
              >
                {[0, 11, 30, 41, 45].map((t) => (
                  <option key={t} value={t}>
                    {t} %
                  </option>
                ))}
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ---------------- Résultats ---------------- */}
      <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Résultats</CardTitle>
            <Badge tone={cf >= 0 ? "green" : "red"}>
              {cf >= 0 ? "Cash-flow positif" : "Effort d'épargne"}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                ["Brut", resultats.rendementBrutPct],
                ["Net", resultats.rendementNetPct],
                ["Net-net", resultats.rendementNetNetPct],
              ].map(([label, v]) => (
                <div key={label as string} className="rounded-lg bg-slate-50 py-3">
                  <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
                  <div className="font-mono text-lg font-semibold text-slate-900">
                    {fmtPct(v as number)}
                  </div>
                </div>
              ))}
            </div>

            <dl className="divide-y divide-slate-100 text-sm">
              {(
                [
                  ["Coût total de l'opération", fmtEur(resultats.coutTotal)],
                  ["dont frais de notaire", fmtEur(resultats.fraisNotaire)],
                  ["Cash-flow mensuel avant impôt", fmtEurPrecis(resultats.cashflowMensuelAvantImpot)],
                  ["Cash-flow mensuel après impôt", fmtEurPrecis(resultats.cashflowMensuelApresImpot)],
                  ["Impôt annuel estimé (moy. 3 ans)", fmtEur(resultats.impotAnnuel)],
                  ["Effort d'épargne mensuel", fmtEurPrecis(resultats.effortEpargneMensuel)],
                  ["DSCR", resultats.dscr === null ? "— (comptant)" : fmtNombre(resultats.dscr, 2)],
                  ["TRI 10 ans (revente incluse)", fmtPct(resultats.tri10Pct, 1)],
                  ["TRI 15 ans", fmtPct(resultats.tri15Pct, 1)],
                  ["TRI 20 ans", fmtPct(resultats.tri20Pct, 1)],
                ] as const
              ).map(([label, valeur]) => (
                <div key={label} className="flex items-center justify-between py-2">
                  <dt className="text-slate-600">{label}</dt>
                  <dd className="font-mono font-medium text-slate-900">{valeur}</dd>
                </div>
              ))}
            </dl>

            {resultats.avertissements.map((a) => (
              <p key={a} className="flex gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {a}
              </p>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 py-4">
            <Button className="w-full" onClick={sauvegarder}>
              <Save className="h-4 w-4" /> Sauvegarder la simulation
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                ajouterScenario(input.nom ?? "Simulation", input);
                router.push("/comparateur");
              }}
            >
              <Columns3 className="h-4 w-4" /> Ajouter au comparateur
            </Button>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" disabled={exportEnCours !== null} onClick={() => exporter("pdf")}>
                <Download className="h-4 w-4" /> {exportEnCours === "pdf" ? "…" : "PDF"}
              </Button>
              <Button variant="outline" disabled={exportEnCours !== null} onClick={() => exporter("excel")}>
                <FileSpreadsheet className="h-4 w-4" /> {exportEnCours === "excel" ? "…" : "Excel banque"}
              </Button>
            </div>
            {message && (
              <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">{message}</p>
            )}
            <p className="text-xs text-slate-400">
              Estimations indicatives — ne constitue pas un conseil en investissement.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
