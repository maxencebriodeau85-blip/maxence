import { getStripe, siteUrl } from "@/lib/stripe";
import { getSupabaseServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Crée une session Stripe Checkout pour l'abonnement Rentimo Pro. */
export async function POST() {
  const stripe = getStripe();
  const priceId = process.env.STRIPE_PRICE_ID;
  if (!stripe || !priceId) {
    return NextResponse.json(
      { error: "Paiement indisponible : Stripe n'est pas configuré." },
      { status: 503 }
    );
  }

  const supabase = getSupabaseServer();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  const user = data.user;
  if (!user) {
    return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  }

  // Réutilise le customer Stripe existant si présent
  const { data: sub } = await supabase!
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    customer: sub?.stripe_customer_id ?? undefined,
    customer_email: sub?.stripe_customer_id ? undefined : user.email,
    client_reference_id: user.id,
    subscription_data: { metadata: { user_id: user.id } },
    allow_promotion_codes: true,
    success_url: `${siteUrl()}/simulations?abonnement=ok`,
    cancel_url: `${siteUrl()}/tarifs`,
  });

  return NextResponse.json({ url: session.url });
}
