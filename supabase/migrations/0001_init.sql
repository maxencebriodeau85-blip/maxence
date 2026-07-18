-- Rentimo — schéma initial
-- À exécuter dans l'éditeur SQL Supabase ou via `supabase db push`.

-- =====================
-- Abonnements (alimenté par le webhook Stripe, jamais par le client)
-- =====================
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text,
  status text not null default 'inactive', -- active | trialing | past_due | canceled | inactive
  plan text not null default 'free',       -- free | pro
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

create policy "subscriptions: lecture par le propriétaire"
  on public.subscriptions for select
  using (auth.uid() = user_id);
-- Pas de policy insert/update/delete : seul le service role (webhook) écrit.

-- =====================
-- Simulations sauvegardées
-- =====================
create table if not exists public.simulations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nom text not null default 'Simulation',
  created_at timestamptz not null default now(),

  prix_achat numeric not null,
  type_bien text not null default 'ancien',
  frais_notaire numeric not null default 0,
  travaux numeric not null default 0,
  mobilier numeric not null default 0,
  surface numeric not null default 0,
  code_postal text,
  ville text,

  loyer_mensuel numeric not null default 0,
  charges_copro numeric not null default 0,
  taxe_fonciere numeric not null default 0,
  assurance_pno numeric not null default 0,
  vacance_pct numeric not null default 0,

  apport numeric not null default 0,
  taux_credit numeric not null default 0,
  duree_credit numeric not null default 0,

  regime_fiscal text not null default 'lmnp_reel',
  tmi_utilisateur numeric not null default 30,

  -- Snapshot complet des entrées et des résultats à la date de sauvegarde
  input_json jsonb not null,
  resultats_json jsonb not null
);

create index if not exists simulations_user_idx on public.simulations (user_id, created_at desc);

alter table public.simulations enable row level security;

create policy "simulations: CRUD par le propriétaire"
  on public.simulations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- =====================
-- Transactions DVF (données publiques — lecture pour tous)
-- =====================
create table if not exists public.dvf_transactions (
  id bigint generated always as identity primary key,
  code_postal text not null,
  commune text,
  section text,
  type_local text,             -- Maison | Appartement
  date_mutation date not null,
  prix numeric not null,
  surface numeric not null,
  prix_m2 numeric generated always as (prix / nullif(surface, 0)) stored
);

create index if not exists dvf_cp_date_idx on public.dvf_transactions (code_postal, date_mutation desc);

alter table public.dvf_transactions enable row level security;

create policy "dvf: lecture publique"
  on public.dvf_transactions for select
  using (true);
-- Écriture réservée au service role (script d'ingestion).
