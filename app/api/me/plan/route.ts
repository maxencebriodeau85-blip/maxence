import { getPlan } from "@/lib/plan";
import { getSupabaseServer } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabaseServer();
  if (!supabase) return NextResponse.json({ authenticated: false, plan: "free" });
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.json({ authenticated: false, plan: "free" });
  const plan = await getPlan(supabase, data.user.id);
  return NextResponse.json({ authenticated: true, plan });
}
