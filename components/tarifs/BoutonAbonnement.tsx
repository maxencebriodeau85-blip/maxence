"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui";

export function BoutonAbonnement() {
  const router = useRouter();
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function souscrire() {
    setChargement(true);
    setErreur(null);
    try {
      const supabase = getSupabaseBrowser();
      const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
      if (!data.user) {
        router.push("/login?next=/tarifs");
        return;
      }
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.url) {
        setErreur(json.error ?? "Le paiement est momentanément indisponible.");
        return;
      }
      window.location.href = json.url;
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button className="w-full" size="lg" disabled={chargement} onClick={souscrire}>
        {chargement ? "Redirection…" : "Passer à Pro"}
      </Button>
      {erreur && <p className="text-sm text-red-600">{erreur}</p>}
    </div>
  );
}
