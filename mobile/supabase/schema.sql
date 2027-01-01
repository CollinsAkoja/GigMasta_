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
