import type { SupabaseClient } from "@supabase/supabase-js";

export type Plan = "free" | "pro";

/** Nombre de simulations sauvegardées incluses dans le plan gratuit. */
export const LIMITE_SIMULATIONS_GRATUIT = 3;

const STATUTS_ACTIFS = ["active", "trialing"];

/** Plan effectif d'un utilisateur, d'après la table subscriptions. */
export async function getPlan(
  supabase: SupabaseClient,
  userId: string
): Promise<Plan> {
  const { data } = await supabase
    .from("subscriptions")
    .select("status, plan")
    .eq("user_id", userId)
    .maybeSingle();
  if (data && STATUTS_ACTIFS.includes(data.status) && data.plan === "pro") {
    return "pro";
  }
  return "free";
}
