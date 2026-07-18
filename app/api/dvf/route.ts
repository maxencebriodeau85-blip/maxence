import { getSupabaseServer } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Prix moyen au m² constaté (base DVF, data.gouv.fr — Licence Ouverte)
 * sur les 24 derniers mois disponibles pour un code postal.
 * Alimenté par scripts/ingest-dvf.mjs.
 */
export async function GET(request: NextRequest) {
  const codePostal = new URL(request.url).searchParams.get("codePostal");
  if (!codePostal || !/^\d{5}$/.test(codePostal)) {
    return NextResponse.json({ error: "codePostal invalide." }, { status: 400 });
  }

  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ error: "Données DVF indisponibles." }, { status: 404 });
  }

  const depuis = new Date();
  depuis.setMonth(depuis.getMonth() - 24);

  const { data, error } = await supabase
    .from("dvf_transactions")
    .select("prix_m2, date_mutation")
    .eq("code_postal", codePostal)
    .gte("date_mutation", depuis.toISOString().slice(0, 10))
    // Filtre grossier des valeurs aberrantes (ventes de garages, erreurs de saisie)
    .gte("prix_m2", 300)
    .lte("prix_m2", 20_000)
    .limit(5000);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data || data.length < 5) {
    return NextResponse.json(
      { error: "Pas assez de transactions sur cette zone." },
      { status: 404 }
    );
  }

  // Médiane, plus robuste que la moyenne sur des petits échantillons
  const valeurs = data.map((d) => Number(d.prix_m2)).sort((a, b) => a - b);
  const mediane = valeurs[Math.floor(valeurs.length / 2)];
  const dates = data.map((d) => d.date_mutation).sort();

  return NextResponse.json({
    codePostal,
    prixM2Moyen: Math.round(mediane),
    nbTransactions: data.length,
    periode: `${dates[0]?.slice(0, 7)} → ${dates[dates.length - 1]?.slice(0, 7)}`,
    source: "DVF — data.gouv.fr, Licence Ouverte",
  });
}
