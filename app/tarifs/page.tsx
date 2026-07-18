import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui";
import { BoutonAbonnement } from "@/components/tarifs/BoutonAbonnement";

export const metadata: Metadata = {
  title: "Tarifs",
  description: "Rentimo gratuit ou Pro à 12 €/mois : simulations illimitées, comparateur 5 biens, exports PDF et Excel bancaire.",
};

const GRATUIT = [
  "Simulateur complet, calculs illimités",
  "3 simulations sauvegardées",
  "Comparateur limité à 2 biens",
  "Prix DVF de la zone (données publiques)",
];

const PRO = [
  "Simulations sauvegardées illimitées",
  "Comparateur jusqu'à 5 biens + export CSV",
  "Export PDF de synthèse (pour banquier ou associé)",
  "Export Excel « prévisionnel bancaire » : plan de financement, compte de résultat, trésorerie, DSCR — formules natives éditables",
  "Support prioritaire",
];

export default function PageTarifs() {
  return (
    <div className="container-app py-14">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Tarifs simples, sans surprise</h1>
        <p className="mt-2 text-slate-600">
          Commencez gratuitement sans carte bancaire. Passez à Pro quand vous préparez un dossier.
        </p>
      </div>

      <div className="mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
        <Card>
          <CardContent className="flex h-full flex-col py-6">
            <h2 className="text-lg font-semibold text-slate-900">Gratuit</h2>
            <p className="mt-1 text-3xl font-bold text-slate-900">
              0 €<span className="text-sm font-normal text-slate-500"> / mois</span>
            </p>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-600">
              {GRATUIT.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> {f}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-brand-500 ring-1 ring-brand-500">
          <CardContent className="flex h-full flex-col py-6">
            <h2 className="text-lg font-semibold text-brand-700">Rentimo Pro</h2>
            <p className="mt-1 text-3xl font-bold text-slate-900">
              12 €<span className="text-sm font-normal text-slate-500"> / mois, sans engagement</span>
            </p>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-600">
              {PRO.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" /> {f}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <BoutonAbonnement />
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="mx-auto mt-8 max-w-2xl text-center text-xs text-slate-400">
        Paiement sécurisé par Stripe. Résiliable à tout moment depuis votre espace.
        L&apos;export Excel « prévisionnel bancaire » est le document que vous
        apportez concrètement en rendez-vous banque — c&apos;est lui qui paye
        l&apos;abonnement.
      </p>
    </div>
  );
}
