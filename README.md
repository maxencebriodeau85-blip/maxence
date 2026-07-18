# Rentimo — Comparateur de rentabilité immobilière

SaaS B2C qui permet à un investisseur locatif de calculer et comparer en
quelques secondes la rentabilité de plusieurs biens : rendement brut / net /
net-net, cash-flow avant et après impôt, effort d'épargne, TRI à 10/15/20 ans —
avec enrichissement par les prix réels DVF (data.gouv.fr).

## Stack

- **Next.js 14** (App Router) · TypeScript · Tailwind CSS
- **Supabase** : Postgres + Auth (e-mail magic link + Google) + RLS
- **Stripe** : abonnement Rentimo Pro (Checkout + Customer Portal + webhook)
- **exceljs** : export Excel « prévisionnel bancaire » à formules natives
- **@react-pdf/renderer** : export PDF de synthèse
- **Vitest** : tests unitaires du moteur de calcul

## Architecture

```
lib/simulateur/        ← LE cœur : moteur de calcul pur TypeScript, testé
  fraisNotaire.ts        (barème émoluments + droits de mutation)
  pret.ts                (mensualité, tableau d'amortissement)
  fiscalite.ts           (5 régimes : LMNP micro/réel, nu micro/réel, SCI IS,
                          avec reports de déficits et amortissements art. 39 C)
  tri.ts                 (TRI par bissection)
  index.ts               (simuler() : projection 25 ans, tous les indicateurs)
lib/excel/previsionnel.ts  ← Excel 5 onglets, formules natives (PMT, CUMIPMT…)
lib/pdf/SimulationPdf.tsx  ← PDF de synthèse
app/                   ← pages (simulateur, comparateur, tarifs, auth…)
app/api/               ← exports, simulations, Stripe, DVF
supabase/migrations/   ← schéma SQL + RLS
scripts/ingest-dvf.mjs ← ingestion DVF (département test : 85)
```

Un seul moteur de calcul alimente le web, le PDF et l'Excel — aucune logique
dupliquée. Le simulateur et le comparateur fonctionnent **sans compte**
(localStorage) ; le compte ne sert qu'à sauvegarder (3 simulations en gratuit,
illimité en Pro).

## Démarrage

```bash
npm install
npm run test        # 40 tests du moteur de calcul
npm run dev         # http://localhost:3000 — fonctionne sans aucune config
```

Sans variables d'environnement, l'app tourne en mode démo local : simulateur,
comparateur et exports fonctionnent ; auth, sauvegarde cloud et paiement sont
désactivés proprement.

## Configuration complète

1. Copier `.env.example` vers `.env.local` et remplir.
2. **Supabase** : créer un projet, exécuter `supabase/migrations/0001_init.sql`
   dans l'éditeur SQL, activer le provider Google dans Auth si souhaité.
3. **Stripe** : créer un produit « Rentimo Pro » avec un prix mensuel récurrent,
   renseigner `STRIPE_PRICE_ID`, puis créer un webhook vers
   `/api/stripe/webhook` (événements : `checkout.session.completed`,
   `customer.subscription.updated`, `customer.subscription.deleted`).
4. **DVF** (optionnel) :
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
     npm run dvf:ingest              # département 85 (Vendée), 2023-2024
   node scripts/ingest-dvf.mjs 44 2023,2024   # autre département
   ```
5. Déployer sur Vercel (`NEXT_PUBLIC_SITE_URL` = URL de prod).

## Modèle économique

- **Gratuit** : calculs illimités, 3 simulations sauvegardées, comparateur 2 biens.
- **Pro (12 €/mois)** : sauvegarde illimitée, comparateur 5 biens + CSV,
  export PDF, export Excel « prévisionnel bancaire » (plan de financement,
  compte de résultat, trésorerie, DSCR — formules éditables par le banquier).

## Avertissement

Rentimo est un outil d'aide à la décision : les résultats sont des estimations
et ne constituent pas un conseil en investissement. Données de prix : base DVF,
data.gouv.fr, Licence Ouverte.
