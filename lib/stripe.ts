import Stripe from "stripe";

let client: Stripe | null | undefined;

/** Client Stripe serveur. Retourne null si non configuré. */
export function getStripe(): Stripe | null {
  if (client !== undefined) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  client = key ? new Stripe(key, { apiVersion: "2024-06-20" }) : null;
  return client;
}

export function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}
