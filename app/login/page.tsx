"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import { Mail } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, Card, CardContent, Input, Label } from "@/components/ui";

function FormulaireLogin() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/simulations";
  const [email, setEmail] = useState("");
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const supabase = getSupabaseBrowser();

  const redirectTo = () =>
    `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function loginEmail(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    if (!supabase) {
      setErreur("Authentification indisponible : Supabase n'est pas configuré.");
      return;
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo() },
    });
    if (error) setErreur(error.message);
    else setEnvoye(true);
  }

  async function loginGoogle() {
    setErreur(null);
    if (!supabase) {
      setErreur("Authentification indisponible : Supabase n'est pas configuré.");
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo() },
    });
    if (error) setErreur(error.message);
  }

  return (
    <div className="container-app flex justify-center py-16">
      <Card className="w-full max-w-md">
        <CardContent className="space-y-5 py-8">
          <div className="text-center">
            <h1 className="text-xl font-bold text-slate-900">Connexion à Rentimo</h1>
            <p className="mt-1 text-sm text-slate-600">
              Sans mot de passe : recevez un lien magique par e-mail.
            </p>
          </div>

          {envoye ? (
            <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              Lien envoyé à <strong>{email}</strong>. Vérifiez votre boîte mail
              (et vos spams) puis cliquez sur le lien pour vous connecter.
            </p>
          ) : (
            <>
              <form onSubmit={loginEmail} className="space-y-3">
                <div>
                  <Label htmlFor="email">Adresse e-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    placeholder="vous@exemple.fr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <Button type="submit" className="w-full">
                  <Mail className="h-4 w-4" /> Recevoir le lien de connexion
                </Button>
              </form>

              <div className="flex items-center gap-3 text-xs text-slate-400">
                <div className="h-px flex-1 bg-slate-200" /> ou <div className="h-px flex-1 bg-slate-200" />
              </div>

              <Button variant="outline" className="w-full" onClick={loginGoogle}>
                Continuer avec Google
              </Button>
            </>
          )}

          {erreur && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PageLogin() {
  return (
    <Suspense>
      <FormulaireLogin />
    </Suspense>
  );
}
