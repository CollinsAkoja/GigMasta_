-- GIGMASTA Payment & Append-Only Ledger Schema (SRS Sec. 6.7 & 9.4)
-- Financial records must never be edited or deleted to correct errors;
-- use auditable reversal/adjustment rows instead.

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  idempotency_key text not null unique,
  user_id uuid not null references public.user_profiles(id),
  amount_ngn integer not null check (amount_ngn > 0),
  currency text not null default 'NGN',
  purpose text not null check (purpose in ('booking','track_purchase','weekly_subscription','store_asset')),
  related_id text not null,
  gateway text not null default 'paystack',
  commission_pct numeric(5,2) not null default 10.00,
  status text not null default 'pending' check (status in ('pending','verified','failed','refunded')),
  created_at timestamptz not null default now()
);

create table if not exists public.payment_webhook_events (
  id uuid primary key default gen_random_uuid(),
  gateway text not null default 'paystack',
  event_id text not null unique,
  reference text,
  event_type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now()
);

create table if not exists public.musician_earnings (
  id uuid primary key default gen_random_uuid(),
  musician_id uuid not null references public.user_profiles(id),
  payment_reference text not null references public.payment_transactions(reference),
  entry_type text not null check (entry_type in ('credit','commission_debit','reversal','withdrawal')),
  amount_ngn integer not null,
  status text not null default 'pending' check (status in ('pending','available','paid')),
  note text,
  created_at timestamptz not null default now()
);

alter table public.payment_transactions enable row level security;
alter table public.payment_webhook_events enable row level security;
alter table public.musician_earnings enable row level security;

create policy "Users read own transactions"
  on public.payment_transactions for select using (auth.uid() = user_id);

create policy "Musicians read own earnings"
  on public.musician_earnings for select using (auth.uid() = musician_id);
-- Inserts/updates for payment tables happen exclusively via service-role Edge Functions.
