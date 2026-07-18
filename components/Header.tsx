"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui";

export function Header() {
  const [user, setUser] = useState<User | null>(null);
  const supabase = getSupabaseBrowser();

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [supabase]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="container-app flex h-14 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 font-mono text-sm text-white">
            R
          </span>
          Rentimo
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/simulateur" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900">
            Simulateur
          </Link>
          <Link href="/comparateur" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900">
            Comparateur
          </Link>
          <Link href="/tarifs" className="hidden rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:block">
            Tarifs
          </Link>
          {user ? (
            <>
              <Link href="/simulations" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                Mes simulations
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await supabase?.auth.signOut();
                  window.location.href = "/";
                }}
              >
                Déconnexion
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button size="sm">Connexion</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
