import { getPlan, LIMITE_SIMULATIONS_GRATUIT } from "@/lib/plan";
import { simuler, type SimulationInput } from "@/lib/simulateur";
import { getSupabaseServer } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

async function utilisateur() {
  const supabase = getSupabaseServer();
  if (!supabase) return { supabase: null, user: null };
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user };
}

export async function GET() {
  const { supabase, user } = await utilisateur();
  if (!supabase || !user) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }
  const { data, error } = await supabase
    .from("simulations")
    .select("id, nom, created_at, ville, code_postal, regime_fiscal, input_json, resultats_json")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ simulations: data });
}

export async function POST(request: NextRequest) {
  const { supabase, user } = await utilisateur();
  if (!supabase || !user) {
    return NextResponse.json({ error: "Connexion requise pour sauvegarder." }, { status: 401 });
  }

  const body = (await request.json()) as { input?: SimulationInput };
  const input = body.input;
  if (!input || typeof input.prixAchat !== "number") {
    return NextResponse.json({ error: "Simulation invalide." }, { status: 400 });
  }

  // Limite freemium : 3 simulations sauvegardées
  const plan = await getPlan(supabase, user.id);
  if (plan === "free") {
    const { count } = await supabase
      .from("simulations")
      .select("id", { count: "exact", head: true });
    if ((count ?? 0) >= LIMITE_SIMULATIONS_GRATUIT) {
      return NextResponse.json(
        {
          error: `Plan gratuit limité à ${LIMITE_SIMULATIONS_GRATUIT} simulations sauvegardées. Passez à Rentimo Pro pour un nombre illimité.`,
        },
        { status: 402 }
      );
    }
  }

  // Les résultats sont recalculés côté serveur (source de vérité unique)
  const resultats = simuler(input);

  const { data, error } = await supabase
    .from("simulations")
    .insert({
      user_id: user.id,
      nom: input.nom ?? "Simulation",
      prix_achat: input.prixAchat,
      type_bien: input.typeBien,
      frais_notaire: resultats.fraisNotaire,
      travaux: input.travaux,
      mobilier: input.mobilier ?? 0,
      surface: input.surface,
      code_postal: input.codePostal ?? null,
      ville: input.ville ?? null,
      loyer_mensuel: input.loyerMensuel,
      charges_copro: input.chargesCopro,
      taxe_fonciere: input.taxeFonciere,
      assurance_pno: input.assurancePno,
      vacance_pct: input.vacancePct,
      apport: input.apport,
      taux_credit: input.tauxCredit,
      duree_credit: input.dureeCredit,
      regime_fiscal: input.regimeFiscal,
      tmi_utilisateur: input.tmi,
      input_json: input,
      resultats_json: resultats,
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const { supabase, user } = await utilisateur();
  if (!supabase || !user) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id manquant." }, { status: 400 });
  const { error } = await supabase.from("simulations").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
