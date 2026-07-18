import type { Metadata } from "next";
import { Simulateur } from "@/components/simulateur/Simulateur";

export const metadata: Metadata = {
  title: "Simulateur de rentabilité locative",
  description:
    "Calculez rendement brut, net, net-net, cash-flow et TRI d'un investissement locatif — LMNP, location nue ou SCI à l'IS.",
};

export default function PageSimulateur() {
  return (
    <div>
      <div className="border-b border-slate-200 bg-white">
        <div className="container-app py-6">
          <h1 className="text-2xl font-bold text-slate-900">Simulateur de rentabilité</h1>
          <p className="mt-1 text-sm text-slate-600">
            Tous les calculs sont instantanés et se font sans compte. Créez un
            compte uniquement pour sauvegarder.
          </p>
        </div>
      </div>
      <Simulateur />
    </div>
  );
}
