import type { Metadata } from "next";
import { Comparateur } from "@/components/comparateur/Comparateur";

export const metadata: Metadata = {
  title: "Comparateur multi-biens",
  description:
    "Comparez jusqu'à 5 scénarios d'investissement locatif côte à côte : rendements, cash-flow, TRI, DSCR.",
};

export default function PageComparateur() {
  return (
    <div>
      <div className="border-b border-slate-200 bg-white">
        <div className="container-app py-6">
          <h1 className="text-2xl font-bold text-slate-900">Comparateur multi-biens</h1>
          <p className="mt-1 text-sm text-slate-600">
            Ajoutez des scénarios depuis le simulateur, puis comparez-les côte à
            côte. 2 scénarios en gratuit, 5 avec Rentimo Pro.
          </p>
        </div>
      </div>
      <Comparateur />
    </div>
  );
}
