-- GIGMASTA Admin, Moderation & Immutable Audit Log Schema (SRS Sec. 6.8 & FR-022)
-- Run after schema.sql and schema_payments.sql.

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  report_code text not null unique default ('R-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  report_type text not null check (report_type in ('Copyright Claim','Spam / Scam','Harassment','Wrong Venue Pin','Other')),
  target_label text not null,
  target_entity text,
  target_id uuid,
  reporter_id uuid references public.user_profiles(id),
  severity text not null default 'Medium' check (severity in ('High','Medium','Low')),
  status text not null default 'Open' check (status in ('Open','Escalated','Resolved')),
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references public.reports(id) on delete set null,
  moderator_id uuid not null references public.user_profiles(id),
  action text not null,
  authorised_reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.user_profiles(id),
  actor_label text not null,
  actor_role text not null,
  action text not null,
  target text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.user_profiles(id),
  updated_at timestamptz not null default now()
);

insert into public.platform_settings (key, value) values
  ('booking_commission_pct', '10'::jsonb),
  ('music_commission_pct', '20'::jsonb),
  ('launch_state_code', '"FCT"'::jsonb)
on conflict (key) do nothing;

-- Enable RLS
alter table public.reports enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.audit_logs enable row level security;
alter table public.platform_settings enable row level security;

-- Helper check: is current user an authorised admin/moderator?
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid()
      and role in ('superadmin','admin','moderator','state_coordinator')
  );
$$;

create policy "Users create reports" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "Staff read reports" on public.reports for select using (public.is_staff() or auth.uid() = reporter_id);
create policy "Staff update reports" on public.reports for update using (public.is_staff());

create policy "Staff read moderation actions" on public.moderation_actions for select using (public.is_staff());
create policy "Staff insert moderation actions" on public.moderation_actions for insert with check (public.is_staff() and auth.uid() = moderator_id);

-- Audit logs are append-only: staff may read & insert, never update/delete.
create policy "Staff read audit logs" on public.audit_logs for select using (public.is_staff());
create policy "Staff append audit logs" on public.audit_logs for insert with check (public.is_staff());

create policy "Public read platform settings" on public.platform_settings for select using (true);
create policy "Admin update platform settings" on public.platform_settings for update using (
  exists (select 1 from public.user_roles where user_id = auth.uid() and role in ('superadmin','admin'))
);
