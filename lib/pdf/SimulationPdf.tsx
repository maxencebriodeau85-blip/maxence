import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import { REGIME_LABELS, type Resultats, type SimulationInput } from "@/lib/simulateur";

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica", color: "#1e293b" },
  h1: { fontSize: 18, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  sub: { fontSize: 10, color: "#64748b", marginBottom: 16 },
  section: { marginBottom: 14 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#1d4ed8",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 0.5,
    borderBottomColor: "#e2e8f0",
    paddingVertical: 3,
  },
  label: { color: "#475569" },
  value: { fontFamily: "Helvetica-Bold" },
  kpiRow: { flexDirection: "row", gap: 8, marginBottom: 14 },
  kpi: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    borderRadius: 6,
    padding: 10,
    alignItems: "center",
  },
  kpiLabel: { fontSize: 8, color: "#64748b", marginBottom: 3, textTransform: "uppercase" },
  kpiValue: { fontSize: 14, fontFamily: "Helvetica-Bold" },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 40,
    right: 40,
    fontSize: 7,
    color: "#94a3b8",
    textAlign: "center",
  },
});

const eur = (v: number) =>
  `${Math.round(v).toLocaleString("fr-FR").replace(/ /g, " ")} €`;
const eur2 = (v: number) =>
  `${v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ /g, " ")} €`;
const pct = (v: number | null, d = 2) =>
  v === null ? "—" : `${v.toLocaleString("fr-FR", { maximumFractionDigits: d, minimumFractionDigits: d }).replace(/ /g, " ")} %`;

function Ligne({ label, valeur }: { label: string; valeur: string }) {
  return (
    <View style={s.row}>
      <Text style={s.label}>{label}</Text>
      <Text style={s.value}>{valeur}</Text>
    </View>
  );
}

export function SimulationPdf({
  input,
  resultats: r,
}: {
  input: SimulationInput;
  resultats: Resultats;
}) {
  const localisation = [input.ville, input.codePostal].filter(Boolean).join(" — ");
  return (
    <Document
      title={`Rentimo — ${input.nom ?? "Simulation"}`}
      author="Rentimo"
    >
      <Page size="A4" style={s.page}>
        <Text style={s.h1}>{input.nom ?? "Simulation locative"}</Text>
        <Text style={s.sub}>
          {localisation || "Localisation non renseignée"} · {REGIME_LABELS[input.regimeFiscal]} · généré le{" "}
          {new Date().toLocaleDateString("fr-FR")} par Rentimo
        </Text>

        <View style={s.kpiRow}>
          <View style={s.kpi}>
            <Text style={s.kpiLabel}>Rendement brut</Text>
            <Text style={s.kpiValue}>{pct(r.rendementBrutPct)}</Text>
          </View>
          <View style={s.kpi}>
            <Text style={s.kpiLabel}>Rendement net</Text>
            <Text style={s.kpiValue}>{pct(r.rendementNetPct)}</Text>
          </View>
          <View style={s.kpi}>
            <Text style={s.kpiLabel}>Rendement net-net</Text>
            <Text style={s.kpiValue}>{pct(r.rendementNetNetPct)}</Text>
          </View>
          <View style={s.kpi}>
            <Text style={s.kpiLabel}>Cash-flow / mois</Text>
            <Text style={s.kpiValue}>{eur2(r.cashflowMensuelApresImpot)}</Text>
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Acquisition</Text>
          <Ligne label="Prix d'achat" valeur={eur(input.prixAchat)} />
          <Ligne label={`Frais de notaire (${input.typeBien})`} valeur={eur(r.fraisNotaire)} />
          <Ligne label="Travaux" valeur={eur(input.travaux)} />
          {(input.mobilier ?? 0) > 0 && <Ligne label="Mobilier" valeur={eur(input.mobilier!)} />}
          <Ligne label="Coût total de l'opération" valeur={eur(r.coutTotal)} />
          {input.surface > 0 && (
            <Ligne label="Prix au m² (hors travaux)" valeur={eur(input.prixAchat / input.surface)} />
          )}
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Financement</Text>
          <Ligne label="Apport" valeur={eur(input.apport)} />
          <Ligne label="Montant emprunté" valeur={eur(r.montantEmprunte)} />
          <Ligne
            label={`Crédit ${input.tauxCredit} % sur ${input.dureeCredit} ans`}
            valeur={`${eur2(r.mensualiteCredit)} / mois`}
          />
          <Ligne label="DSCR (couverture de la dette)" valeur={r.dscr === null ? "— (comptant)" : r.dscr.toFixed(2)} />
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Exploitation (année 1)</Text>
          <Ligne
            label={`Loyers encaissés (vacance ${input.vacancePct} %)`}
            valeur={`${eur(r.loyerAnnuelEffectif)} / an`}
          />
          <Ligne label="Charges (copro, TF, PNO, gestion)" valeur={`${eur(r.chargesAnnuelles)} / an`} />
          <Ligne label="Impôt annuel estimé (moyenne 3 ans)" valeur={eur(r.impotAnnuel)} />
          <Ligne label="Cash-flow mensuel avant impôt" valeur={eur2(r.cashflowMensuelAvantImpot)} />
          <Ligne label="Cash-flow mensuel après impôt" valeur={eur2(r.cashflowMensuelApresImpot)} />
          <Ligne label="Effort d'épargne mensuel" valeur={eur2(r.effortEpargneMensuel)} />
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Performance long terme (revente incluse)</Text>
          <Ligne label="TRI 10 ans" valeur={pct(r.tri10Pct, 1)} />
          <Ligne label="TRI 15 ans" valeur={pct(r.tri15Pct, 1)} />
          <Ligne label="TRI 20 ans" valeur={pct(r.tri20Pct, 1)} />
        </View>

        {r.avertissements.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Points d&apos;attention</Text>
            {r.avertissements.map((a) => (
              <Text key={a} style={{ color: "#b45309", marginBottom: 2 }}>
                • {a}
              </Text>
            ))}
          </View>
        )}

        <Text style={s.footer}>
          Document généré par Rentimo — outil d&apos;aide à la décision. Les montants sont des estimations
          fondées sur vos hypothèses et ne constituent ni un conseil en investissement, ni un conseil fiscal.
          Prix de marché : base DVF, data.gouv.fr (Licence Ouverte).
        </Text>
      </Page>
    </Document>
  );
}
