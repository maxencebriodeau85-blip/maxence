import type { Metadata } from "next";
import { MesSimulations } from "@/components/simulations/MesSimulations";

export const metadata: Metadata = { title: "Mes simulations" };

export default function PageSimulations() {
  return (
    <div>
      <div className="border-b border-slate-200 bg-white">
        <div className="container-app py-6">
          <h1 className="text-2xl font-bold text-slate-900">Mes simulations</h1>
          <p className="mt-1 text-sm text-slate-600">
            Vos simulations sauvegardées dans le cloud, avec le snapshot des
            résultats à la date de sauvegarde.
          </p>
        </div>
      </div>
      <MesSimulations />
    </div>
  );
}
