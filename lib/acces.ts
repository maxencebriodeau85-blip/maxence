import { getPlan } from "@/lib/plan";
import { getSupabaseServer } from "@/lib/supabase/server";

export interface Acces {
  ok: boolean;
  status: number;
  error?: string;
}

/**
 * Vérifie l'accès aux fonctionnalités premium (exports PDF/Excel).
 * En mode démo local (Supabase non configuré), tout est ouvert pour
 * faciliter le développement et les tests.
 */
export async function verifierAccesPremium(): Promise<Acces> {
  const supabase = getSupabaseServer();
  if (!supabase) return { ok: true, status: 200 };

  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return {
      ok: false,
      status: 401,
      error: "Connectez-vous pour exporter vos simulations.",
    };
  }
  const plan = await getPlan(supabase, data.user.id);
  if (plan !== "pro") {
    return {
      ok: false,
      status: 402,
      error:
        "Les exports PDF et Excel « prévisionnel bancaire » sont réservés à Rentimo Pro (12 €/mois, sans engagement).",
    };
  }
  return { ok: true, status: 200 };
}
