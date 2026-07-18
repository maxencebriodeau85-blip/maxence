import { getStripe, siteUrl } from "@/lib/stripe";
import { getSupabaseServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Ouvre le Customer Portal Stripe (gestion / résiliation de l'abonnement). */
export async function POST() {
  const stripe = getStripe();
  const supabase = getSupabaseServer();
  if (!stripe || !supabase) {
    return NextResponse.json({ error: "Stripe non configuré." }, { status: 503 });
  }
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!sub?.stripe_customer_id) {
    return NextResponse.json({ error: "Aucun abonnement trouvé." }, { status: 404 });
  }
  const session = await stripe.billingPortal.sessions.create({
    customer: sub.stripe_customer_id,
    return_url: `${siteUrl()}/simulations`,
  });
  return NextResponse.json({ url: session.url });
}
