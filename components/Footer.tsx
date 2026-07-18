import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="container-app flex flex-col gap-4 py-8 text-sm text-slate-500">
        <p className="max-w-3xl">
          Rentimo est un outil d&apos;aide à la décision. Les résultats sont des
          estimations fondées sur vos hypothèses et ne constituent ni un conseil
          en investissement, ni un conseil fiscal ou financier. Rapprochez-vous
          d&apos;un professionnel avant toute décision.
        </p>
        <p>
          Données de prix immobiliers : base « Demandes de valeurs foncières »
          (DVF), Ministère de l&apos;Économie —{" "}
          <a
            href="https://www.data.gouv.fr/fr/datasets/demandes-de-valeurs-foncieres/"
            className="underline hover:text-slate-700"
            target="_blank"
            rel="noreferrer"
          >
            data.gouv.fr
          </a>
          , Licence Ouverte.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link href="/mentions-legales" className="hover:text-slate-700">
            Mentions légales &amp; confidentialité
          </Link>
          <Link href="/tarifs" className="hover:text-slate-700">
            Tarifs
          </Link>
          <span>© {new Date().getFullYear()} Rentimo</span>
        </div>
      </div>
    </footer>
  );
}
