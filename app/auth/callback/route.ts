import { getSupabaseServer } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

/** Échange le code OAuth/OTP Supabase contre une session (PKCE). */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/simulations";

  if (code) {
    const supabase = getSupabaseServer();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(`${origin}${next.startsWith("/") ? next : "/"}`);
      }
    }
  }
  return NextResponse.redirect(`${origin}/login?erreur=auth`);
}
