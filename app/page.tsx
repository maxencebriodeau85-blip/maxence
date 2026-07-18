import Link from "next/link";
import { ArrowRight, Calculator, Columns3, FileSpreadsheet, MapPin } from "lucide-react";
import { Button, Card, CardContent } from "@/components/ui";

const FEATURES = [
  {
    icon: Calculator,
    titre: "Simulateur complet",
    texte:
      "Rendement brut, net de charges, net-net après fiscalité (LMNP, nu, SCI IS), cash-flow, effort d'épargne et TRI à 10/15/20 ans.",
  },
  {
    icon: Columns3,
    titre: "Comparateur multi-biens",
    texte:
      "Jusqu'à 5 scénarios côte à côte, triables par indicateur, exportables en CSV. Fini les onglets Excel bricolés.",
  },
  {
    icon: MapPin,
    titre: "Prix réels DVF",
    texte:
      "Le prix moyen au m² réellement payé dans la zone sur 24 mois, issu des données publiques DVF (data.gouv.fr) — pas des prix d'annonces.",
  },
  {
    icon: FileSpreadsheet,
    titre: "Prévisionnel bancaire",
    texte:
      "Export Excel structuré façon dossier de financement : plan de financement, compte de résultat, trésorerie, DSCR. À déposer tel quel en rendez-vous banque.",
  },
];

export default function LandingPage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-app py-20 text-center">
          <p className="mb-4 inline-block rounded-full bg-brand-50 px-4 py-1 text-sm font-medium text-brand-700">
            Pour investisseurs locatifs qui veulent des chiffres, pas des promesses
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            La rentabilité réelle d&apos;un bien locatif, en 30 secondes
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Croiser prix DVF, loyers, crédit, charges et fiscalité dans un Excel
            bricolé, c&apos;est terminé. Rentimo calcule rendement net-net,
            cash-flow et TRI — et compare vos scénarios côte à côte.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/simulateur">
              <Button size="lg">
                Simuler un bien — sans inscription
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/tarifs">
              <Button size="lg" variant="outline">
                Voir les tarifs
              </Button>
            </Link>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            Première simulation gratuite, sans compte ni carte bancaire.
          </p>
        </div>
      </section>

      <section className="container-app py-16">
        <div className="grid gap-5 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <Card key={f.titre}>
              <CardContent className="py-6">
                <f.icon className="mb-3 h-6 w-6 text-brand-600" />
                <h2 className="mb-2 font-semibold text-slate-900">{f.titre}</h2>
                <p className="text-sm leading-relaxed text-slate-600">{f.texte}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="container-app pb-16">
        <Card className="bg-brand-900 text-white">
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <h2 className="text-2xl font-semibold">
              Le vendeur vous annonce « 7 % de rentabilité » ?
            </h2>
            <p className="max-w-xl text-brand-100">
              Vérifiez en 30 secondes ce qu&apos;il en reste après charges,
              vacance, crédit et impôts. Souvent, la moitié.
            </p>
            <Link href="/simulateur">
              <Button size="lg" className="bg-white text-brand-900 hover:bg-brand-50">
                Lancer le simulateur
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
