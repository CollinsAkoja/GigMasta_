-- GIGMASTA ALL-IN-ONE SUPABASE SETUP (R1 + R2)
-- Paste this entire file into your Supabase SQL Editor and click Run.

-- >>>>>> BEGIN schema.sql <<<<<<
-- GIGMASTA Release 1 (Abuja MVP) — Core Supabase PostgreSQL Schema
-- Covers all 36 Nigerian states + FCT from day one with RLS enabled.

create extension if not exists "pgcrypto";

-- 1. Locations (Nigeria -> State -> LGA)
create table if not exists public.states (
  id smallserial primary key,
  name text not null unique,
  code text not null unique,
  is_active boolean not null default false
);

create table if not exists public.lgas (
  id serial primary key,
  state_id smallint not null references public.states(id) on delete cascade,
  name text not null,
  unique (state_id, name)
);

-- Seed FCT Abuja as active launch market (add remaining 36 states via seed script)
insert into public.states (name, code, is_active) values
  ('Federal Capital Territory (Abuja)', 'FCT', true),
  ('Lagos', 'LA', false),
  ('Rivers', 'RI', false),
  ('Enugu', 'EN', false),
  ('Kaduna', 'KD', false)
on conflict (code) do nothing;

-- 2. Profiles, Multi-Roles & Multi-Skills (FR-001, FR-003, FR-021)
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  stage_name text,
  phone text,
  bio text,
  state_id smallint references public.states(id),
  lga_id integer references public.lgas(id),
  city_area text,
  email_verified boolean not null default false,
  phone_verified boolean not null default false,
  identity_verified boolean not null default false,
  portfolio_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  role text not null check (role in ('musician','producer','organiser','listener','moderator','state_coordinator','admin','superadmin')),
  primary key (user_id, role)
);

create table if not exists public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  category text not null,
  instrument_or_skill text not null,
  skill_level text not null,
  years_experience numeric(4,1) default 0,
  genres text[] default '{}',
  booking_rate_ngn integer,
  created_at timestamptz not null default now()
);

create table if not exists public.user_social_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  platform text not null check (platform in (
    'Instagram','TikTok','YouTube','X','Facebook',
    'Spotify','Audiomack','Apple Music','SoundCloud'
  )),
  url text not null check (url ~* '^https?://'),
  created_at timestamptz not null default now(),
  unique (user_id, platform)
);

-- 3. Venues with confirmed Google Places entrance pins (FR-010)
create table if not exists public.event_venues (
  id uuid primary key default gen_random_uuid(),
  google_place_id text,
  venue_name text not null,
  formatted_address text not null,
  city_area text,
  lat double precision not null,
  lng double precision not null,
  gate_instructions text,
  pin_confirmed boolean not null default false,
  created_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now()
);

-- 4. Gigs, Positions, Applications & Bookings (FR-006..FR-009, FR-019)
create table if not exists public.gigs (
  id uuid primary key default gen_random_uuid(),
  organiser_id uuid not null references public.user_profiles(id),
  venue_id uuid not null references public.event_venues(id),
  title text not null,
  description text,
  category text not null,
  event_date date not null,
  start_time time not null,
  end_time time not null,
  budget_ngn integer not null,
  status text not null default 'open' check (status in ('draft','open','closed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.gig_positions (
  id uuid primary key default gen_random_uuid(),
  gig_id uuid not null references public.gigs(id) on delete cascade,
  role_name text not null,
  quantity_needed smallint not null default 1,
  quantity_filled smallint not null default 0
);

create table if not exists public.gig_applications (
  id uuid primary key default gen_random_uuid(),
  gig_id uuid not null references public.gigs(id) on delete cascade,
  musician_id uuid not null references public.user_profiles(id),
  position_name text not null,
  quoted_fee_ngn integer not null,
  message text,
  status text not null default 'submitted' check (status in ('submitted','viewed','shortlisted','negotiating','accepted','rejected','withdrawn','expired')),
  created_at timestamptz not null default now(),
  unique (gig_id, musician_id, position_name)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  gig_id uuid not null references public.gigs(id),
  organiser_id uuid not null references public.user_profiles(id),
  musician_id uuid not null references public.user_profiles(id),
  agreed_fee_ngn integer not null,
  commission_pct numeric(5,2) not null default 10.00,
  status text not null default 'awaiting_confirmation'
    check (status in ('draft','awaiting_confirmation','awaiting_payment','confirmed','in_progress','completed','cancelled','disputed','refunded')),
  created_at timestamptz not null default now()
);

create table if not exists public.booking_status_history (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  status text not null,
  changed_by uuid references public.user_profiles(id),
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.availability_days (
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  available_date date not null,
  status text not null check (status in ('available','selected_hours','unavailable','booked')),
  primary key (user_id, available_date)
);

-- 5. Enable Row Level Security (RLS)
alter table public.states enable row level security;
alter table public.lgas enable row level security;
alter table public.user_profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_skills enable row level security;
alter table public.user_social_links enable row level security;
alter table public.event_venues enable row level security;
alter table public.gigs enable row level security;
alter table public.gig_positions enable row level security;
alter table public.gig_applications enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_status_history enable row level security;
alter table public.availability_days enable row level security;

create policy "Public read states" on public.states for select using (true);
create policy "Public read lgas" on public.lgas for select using (true);
create policy "Public read profiles" on public.user_profiles for select using (true);
create policy "Self insert profile" on public.user_profiles for insert with check (auth.uid() = id);
create policy "Self update profile" on public.user_profiles for update using (auth.uid() = id);
create policy "Public read roles" on public.user_roles for select using (true);
create policy "Self insert role" on public.user_roles for insert with check (auth.uid() = user_id);
create policy "Public read skills" on public.user_skills for select using (true);
create policy "Self manage skills" on public.user_skills for all using (auth.uid() = user_id);
create policy "Public read social links" on public.user_social_links for select using (true);
create policy "Self manage social links" on public.user_social_links for all using (auth.uid() = user_id);
create policy "Public read venues" on public.event_venues for select using (true);
create policy "Auth create venues" on public.event_venues for insert with check (auth.uid() = created_by);
create policy "Public read open gigs" on public.gigs for select using (status = 'open' or auth.uid() = organiser_id);
create policy "Organiser create gigs" on public.gigs for insert with check (auth.uid() = organiser_id);
create policy "Organiser update gigs" on public.gigs for update using (auth.uid() = organiser_id);
create policy "Public read gig positions" on public.gig_positions for select using (true);
create policy "Organiser manage gig positions" on public.gig_positions for insert with check (
  exists (select 1 from public.gigs g where g.id = gig_id and g.organiser_id = auth.uid())
);
create policy "Participants read applications" on public.gig_applications for select using (
  auth.uid() = musician_id or exists (select 1 from public.gigs g where g.id = gig_id and g.organiser_id = auth.uid())
);
create policy "Musician apply" on public.gig_applications for insert with check (auth.uid() = musician_id);
create policy "Participants read bookings" on public.bookings for select using (auth.uid() = organiser_id or auth.uid() = musician_id);
create policy "Participants read booking history" on public.booking_status_history for select using (
  exists (select 1 from public.bookings b where b.id = booking_id and (b.organiser_id = auth.uid() or b.musician_id = auth.uid()))
);
create policy "Self manage availability" on public.availability_days for all using (auth.uid() = user_id);
-- >>>>>> END schema.sql <<<<<<

-- >>>>>> BEGIN seed_nigeria_states.sql <<<<<<
-- All 36 Nigerian states + Federal Capital Territory (Abuja active for MVP)
insert into public.states (name, code, is_active) values
  ('Abia', 'AB', false), ('Adamawa', 'AD', false), ('Akwa Ibom', 'AK', false),
  ('Anambra', 'AN', false), ('Bauchi', 'BA', false), ('Bayelsa', 'BY', false),
  ('Benue', 'BE', false), ('Borno', 'BO', false), ('Cross River', 'CR', false),
  ('Delta', 'DE', false), ('Ebonyi', 'EB', false), ('Edo', 'ED', false),
  ('Ekiti', 'EK', false), ('Enugu', 'EN', false), ('Federal Capital Territory (Abuja)', 'FCT', true),
  ('Gombe', 'GO', false), ('Imo', 'IM', false), ('Jigawa', 'JI', false),
  ('Kaduna', 'KD', false), ('Kano', 'KN', false), ('Katsina', 'KT', false),
  ('Kebbi', 'KE', false), ('Kogi', 'KO', false), ('Kwara', 'KW', false),
  ('Lagos', 'LA', false), ('Nasarawa', 'NA', false), ('Niger', 'NI', false),
  ('Ogun', 'OG', false), ('Ondo', 'ON', false), ('Osun', 'OS', false),
  ('Oyo', 'OY', false), ('Plateau', 'PL', false), ('Rivers', 'RI', false),
  ('Sokoto', 'SO', false), ('Taraba', 'TA', false), ('Yobe', 'YO', false),
  ('Zamfara', 'ZA', false)
on conflict (code) do update set is_active = excluded.is_active;

-- Seed FCT Abuja Area Councils
insert into public.lgas (state_id, name)
select s.id, lga_name
from public.states s
cross join (values
  ('Abaji'), ('Bwari'), ('Gwagwalada'), ('Kuje'), ('Kwali'), ('Municipal Area Council (AMAC)')
) as v(lga_name)
where s.code = 'FCT'
on conflict (state_id, name) do nothing;
-- >>>>>> END seed_nigeria_states.sql <<<<<<

-- >>>>>> BEGIN schema_payments.sql <<<<<<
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
-- >>>>>> END schema_payments.sql <<<<<<

-- >>>>>> BEGIN schema_admin.sql <<<<<<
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
-- >>>>>> END schema_admin.sql <<<<<<

-- >>>>>> BEGIN schema_notifications.sql <<<<<<
-- GIGMASTA Push & In-App Notifications Schema (FR-020)
-- Run after schema.sql. Supports targeted alerts by skill, location & availability.

create table if not exists public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  expo_push_token text not null unique,
  platform text check (platform in ('ios','android','web')),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  category text not null check (category in (
    'gig_match','gig_invite','booking_update','message','payment','community','system'
  )),
  title text not null,
  body text not null,
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notification_preferences (
  user_id uuid primary key references public.user_profiles(id) on delete cascade,
  gig_alerts boolean not null default true,
  booking_updates boolean not null default true,
  messages boolean not null default true,
  payment_alerts boolean not null default true,
  community_updates boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.push_tokens enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;

create policy "Self manage push tokens" on public.push_tokens for all using (auth.uid() = user_id);
create policy "Self read own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Self update own notifications" on public.notifications for update using (auth.uid() = user_id);
create policy "Self manage notification prefs" on public.notification_preferences for all using (auth.uid() = user_id);
-- >>>>>> END schema_notifications.sql <<<<<<

-- >>>>>> BEGIN schema_r2.sql <<<<<<
-- GIGMASTA Release 2 Schema — Community, Music Store, Loops/Stems Store & Payouts
-- Run after schema.sql, seed_nigeria_states.sql, schema_payments.sql, and schema_admin.sql.

-- ============================================================
-- 1. SOCIAL FEED & FOLLOW GRAPH (FR-014)
-- ============================================================
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.user_profiles(id) on delete cascade,
  tag text not null default 'Update' check (tag in ('Update','Availability','Gig Promo','Collab Request','Release')),
  body text not null,
  media_urls text[] default '{}',
  external_link text check (external_link is null or external_link ~* '^https?://'),
  like_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.user_profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.post_reactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  reaction text not null default 'like',
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.user_follows (
  follower_id uuid not null references public.user_profiles(id) on delete cascade,
  following_id uuid not null references public.user_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- ============================================================
-- 2. COMMUNITIES & COLLABORATION ROOMS (FR-012, FR-013)
-- ============================================================
create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  scope_type text not null check (scope_type in ('State','LGA','City','Instrument','Genre','Category')),
  state_id smallint references public.states(id),
  city_area text,
  created_by uuid references public.user_profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  member_role text not null default 'member' check (member_role in ('member','moderator','admin')),
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

create table if not exists public.collaboration_rooms (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  owner_id uuid not null references public.user_profiles(id) on delete cascade,
  status text not null default 'In Progress' check (status in ('Planning','In Progress','Rehearsing','Completed','Archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.collaboration_members (
  room_id uuid not null references public.collaboration_rooms(id) on delete cascade,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  project_role text not null,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists public.collaboration_files (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.collaboration_rooms(id) on delete cascade,
  uploaded_by uuid references public.user_profiles(id),
  file_name text not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 3. MUSIC PUBLISHING, SUBSCRIPTIONS & ENTITLEMENTS (FR-015, FR-016)
-- ============================================================
create table if not exists public.music_tracks (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.user_profiles(id) on delete cascade,
  title text not null,
  genre text not null,
  description text,
  cover_url text,
  audio_storage_path text,
  external_url text check (external_url is null or external_url ~* '^https?://'),
  price_ngn integer not null default 500 check (price_ngn >= 0),
  explicit_content boolean not null default false,
  status text not null default 'pending_review' check (status in ('draft','pending_review','published','taken_down')),
  release_date date default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.music_ownership_declarations (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null unique references public.music_tracks(id) on delete cascade,
  declarant_id uuid not null references public.user_profiles(id),
  owns_or_authorised boolean not null check (owns_or_authorised = true),
  license_note text,
  declared_at timestamptz not null default now()
);

create table if not exists public.subscription_plans (
  id text primary key,
  name text not null,
  price_ngn integer not null check (price_ngn > 0),
  duration_days integer not null check (duration_days > 0),
  scope text not null check (scope in ('platform_weekly','platform_monthly','artist_specific','premium_member')),
  is_active boolean not null default true
);

insert into public.subscription_plans (id, name, price_ngn, duration_days, scope, is_active) values
  ('weekly_listen', 'Weekly Listening Pass', 300, 7, 'platform_weekly', true),
  ('monthly_listen', 'Monthly Listening Pass', 1000, 30, 'platform_monthly', true)
on conflict (id) do nothing;

-- Entitlements are stored independently from payment records (no double charging).
create table if not exists public.music_access_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  entitlement_type text not null check (entitlement_type in ('single_track','platform_subscription','artist_subscription')),
  track_id uuid references public.music_tracks(id) on delete cascade,
  plan_id text references public.subscription_plans(id),
  payment_reference text not null references public.payment_transactions(reference),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, track_id, entitlement_type)
);

create table if not exists public.listening_events (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.music_tracks(id) on delete cascade,
  listener_id uuid references public.user_profiles(id) on delete set null,
  seconds_played integer not null default 0,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 4. DIGITAL CREATOR STORE — LOOPS, STEMS, SAMPLE PACKS & BEATS
-- (Plugins/VST software store deferred to R3 pending malware scanning.)
-- ============================================================
create table if not exists public.digital_products (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.user_profiles(id) on delete cascade,
  title text not null,
  asset_type text not null check (asset_type in ('Loop Pack','Stems','Sample Pack','Beat')),
  license_tier text not null default 'Commercial' check (license_tier in ('Personal','Commercial','Exclusive')),
  price_ngn integer not null check (price_ngn > 0),
  preview_url text,
  storage_path text not null,
  copyright_declared boolean not null check (copyright_declared = true),
  status text not null default 'pending_review' check (status in ('draft','pending_review','published','taken_down')),
  created_at timestamptz not null default now()
);

create table if not exists public.product_orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.user_profiles(id) on delete cascade,
  product_id uuid not null references public.digital_products(id),
  payment_reference text not null unique references public.payment_transactions(reference),
  license_tier text not null,
  created_at timestamptz not null default now(),
  unique (buyer_id, product_id)
);

-- ============================================================
-- 5. PAYOUT ACCOUNTS & WITHDRAWAL REQUESTS (FR-018)
-- ============================================================
create table if not exists public.payout_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  bank_name text not null,
  account_number_last4 text not null,
  account_name text not null,
  paystack_recipient_code text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.withdrawal_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  payout_account_id uuid references public.payout_accounts(id),
  amount_ngn integer not null check (amount_ngn >= 5000),
  status text not null default 'pending' check (status in ('pending','approved','processing','paid','rejected')),
  created_at timestamptz not null default now()
);

-- ============================================================
-- 6. ROW LEVEL SECURITY
-- ============================================================
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.post_reactions enable row level security;
alter table public.user_follows enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.collaboration_rooms enable row level security;
alter table public.collaboration_members enable row level security;
alter table public.collaboration_files enable row level security;
alter table public.music_tracks enable row level security;
alter table public.music_ownership_declarations enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.music_access_entitlements enable row level security;
alter table public.digital_products enable row level security;
alter table public.product_orders enable row level security;
alter table public.payout_accounts enable row level security;
alter table public.withdrawal_requests enable row level security;

create policy "Public read posts" on public.posts for select using (true);
create policy "Self create posts" on public.posts for insert with check (auth.uid() = author_id);
create policy "Self delete posts" on public.posts for delete using (auth.uid() = author_id);

create policy "Public read comments" on public.comments for select using (true);
create policy "Auth create comments" on public.comments for insert with check (auth.uid() = author_id);

create policy "Public read reactions" on public.post_reactions for select using (true);
create policy "Self react" on public.post_reactions for all using (auth.uid() = user_id);

create policy "Public read follows" on public.user_follows for select using (true);
create policy "Self follow" on public.user_follows for all using (auth.uid() = follower_id);

create policy "Public read communities" on public.communities for select using (true);
create policy "Auth join community" on public.community_members for all using (auth.uid() = user_id);

create policy "Members read collab rooms" on public.collaboration_rooms for select using (
  auth.uid() = owner_id or exists (
    select 1 from public.collaboration_members m where m.room_id = id and m.user_id = auth.uid()
  )
);
create policy "Owner create collab rooms" on public.collaboration_rooms for insert with check (auth.uid() = owner_id);

create policy "Public read published tracks" on public.music_tracks for select using (status = 'published' or auth.uid() = artist_id);
create policy "Artist upload tracks" on public.music_tracks for insert with check (auth.uid() = artist_id);
create policy "Self declare ownership" on public.music_ownership_declarations for insert with check (auth.uid() = declarant_id);
create policy "Public read subscription plans" on public.subscription_plans for select using (true);
create policy "Self read entitlements" on public.music_access_entitlements for select using (auth.uid() = user_id);

create policy "Public read published digital products" on public.digital_products for select using (status = 'published' or auth.uid() = creator_id);
create policy "Creator create digital products" on public.digital_products for insert with check (auth.uid() = creator_id);
create policy "Buyer read own orders" on public.product_orders for select using (auth.uid() = buyer_id);

create policy "Self manage payout accounts" on public.payout_accounts for all using (auth.uid() = user_id);
create policy "Self read withdrawals" on public.withdrawal_requests for select using (auth.uid() = user_id);
create policy "Self request withdrawal" on public.withdrawal_requests for insert with check (auth.uid() = user_id);
-- >>>>>> END schema_r2.sql <<<<<<

