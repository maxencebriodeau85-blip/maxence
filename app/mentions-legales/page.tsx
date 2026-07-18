import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mentions légales & confidentialité" };

export default function PageMentionsLegales() {
  return (
    <div className="container-app max-w-3xl space-y-8 py-12 text-sm leading-relaxed text-slate-700">
      <h1 className="text-2xl font-bold text-slate-900">
        Mentions légales, CGU &amp; politique de confidentialité
      </h1>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">Éditeur</h2>
        <p>
          Rentimo — [Raison sociale à compléter], [adresse], [SIREN].
          Directeur de la publication : [nom]. Hébergement : Vercel Inc.,
          340 S Lemon Ave #4133, Walnut, CA 91789, USA. Base de données :
          Supabase (données hébergées dans l&apos;Union européenne).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">
          Nature du service — avertissement
        </h2>
        <p>
          Rentimo est un <strong>outil d&apos;aide à la décision</strong> qui
          produit des estimations à partir des hypothèses saisies par
          l&apos;utilisateur et de données publiques. Les résultats (rendements,
          cash-flow, TRI, estimations fiscales) sont fournis à titre purement
          indicatif et <strong>ne constituent ni un conseil en investissement,
          ni un conseil fiscal, ni un conseil financier</strong> au sens de la
          réglementation applicable. L&apos;utilisateur reste seul responsable
          de ses décisions d&apos;investissement et est invité à consulter des
          professionnels qualifiés (notaire, expert-comptable, conseiller en
          gestion de patrimoine).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">Données de marché</h2>
        <p>
          Les prix au m² affichés proviennent de la base « Demandes de valeurs
          foncières » (DVF) publiée par la Direction générale des finances
          publiques sur data.gouv.fr, réutilisée sous Licence Ouverte 2.0.
          Rentimo ne collecte aucune donnée d&apos;annonces immobilières ni
          aucune donnée personnelle de tiers.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">
          Données personnelles (RGPD)
        </h2>
        <p>
          Données collectées : adresse e-mail (compte), simulations
          sauvegardées, informations de facturation traitées par Stripe (Rentimo
          ne stocke aucun numéro de carte). Finalités : fourniture du service,
          facturation, support. Base légale : exécution du contrat. Durée :
          jusqu&apos;à suppression du compte. Vous disposez d&apos;un droit
          d&apos;accès, de rectification, d&apos;effacement et de portabilité —
          contact : [email de contact]. Vous pouvez introduire une réclamation
          auprès de la CNIL.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">Abonnement</h2>
        <p>
          L&apos;abonnement Rentimo Pro est mensuel, sans engagement, résiliable
          à tout moment depuis le portail de gestion (Stripe). Le paiement est
          traité par Stripe Payments Europe Ltd.
        </p>
      </section>
    </div>
  );
}
