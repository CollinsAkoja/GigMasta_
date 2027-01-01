-- GIGMASTA Release 3 Schema — Bands, Studios, Equipment Marketplace, Education & State Coordinators
-- Run after schema.sql, seed_nigeria_states.sql, schema_payments.sql, schema_admin.sql, schema_notifications.sql, schema_r2.sql.

-- 1. Bands & Music Teams (Sec. 19A)
create table if not exists public.musician_bands (
  id uuid primary key default gen_random_uuid(),
  leader_id uuid not null references public.user_profiles(id) on delete cascade,
  name text not null,
  city_area text not null,
  genres text[] default '{}',
  booking_rate_ngn integer not null check (booking_rate_ngn > 0),
  bio text,
  available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.band_members (
  band_id uuid not null references public.musician_bands(id) on delete cascade,
  user_id uuid references public.user_profiles(id) on delete set null,
  display_name text not null,
  instrument_role text not null,
  primary key (band_id, display_name)
);

-- 2. Recording Studios & Rehearsal Spaces (Sec. 19D)
create table if not exists public.studios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.user_profiles(id) on delete cascade,
  name text not null,
  studio_type text not null check (studio_type in ('Recording Studio','Rehearsal Room','Mixing & Mastering','Live Sound Rental')),
  city_area text not null,
  hourly_rate_ngn integer not null check (hourly_rate_ngn > 0),
  equipment_summary text,
  venue_id uuid references public.event_venues(id),
  created_at timestamptz not null default now()
);

-- 3. Equipment Marketplace (Sec. 19E)
create table if not exists public.equipment_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.user_profiles(id) on delete cascade,
  title text not null,
  category text not null check (category in ('Drums','Keyboards','Guitars','Microphones','Mixers & PA','Amplifiers','Accessories')),
  listing_type text not null check (listing_type in ('For Sale','For Rent')),
  condition text not null check (condition in ('New','Like New','Good','Fair')),
  price_ngn integer not null check (price_ngn > 0),
  city_area text not null,
  status text not null default 'active' check (status in ('active','sold','rented','removed')),
  created_at timestamptz not null default now()
);

-- 4. Music Education & Mentorship (Sec. 19F)
create table if not exists public.music_lessons (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.user_profiles(id) on delete cascade,
  title text not null,
  instrument text not null,
  level text not null check (level in ('Beginner','Intermediate','Advanced','All Levels')),
  format text not null check (format in ('In-Person (Abuja)','Online / Remote','Hybrid')),
  price_per_session_ngn integer not null check (price_per_session_ngn > 0),
  created_at timestamptz not null default now()
);

-- 5. Nationwide State Coordinators (Sec. 3.7)
create table if not exists public.state_coordinators (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  state_id smallint not null references public.states(id) on delete cascade,
  assigned_by uuid references public.user_profiles(id),
  active boolean not null default true,
  assigned_at timestamptz not null default now(),
  unique (user_id, state_id)
);

-- Row Level Security
alter table public.musician_bands enable row level security;
alter table public.band_members enable row level security;
alter table public.studios enable row level security;
alter table public.equipment_listings enable row level security;
alter table public.music_lessons enable row level security;
alter table public.state_coordinators enable row level security;

create policy "Public read bands" on public.musician_bands for select using (true);
create policy "Leader manage bands" on public.musician_bands for all using (auth.uid() = leader_id);
create policy "Public read band members" on public.band_members for select using (true);

create policy "Public read studios" on public.studios for select using (true);
create policy "Owner manage studios" on public.studios for all using (auth.uid() = owner_id);

create policy "Public read equipment" on public.equipment_listings for select using (status = 'active' or auth.uid() = seller_id);
create policy "Seller manage equipment" on public.equipment_listings for all using (auth.uid() = seller_id);

create policy "Public read lessons" on public.music_lessons for select using (true);
create policy "Tutor manage lessons" on public.music_lessons for all using (auth.uid() = tutor_id);

create policy "Staff read state coordinators" on public.state_coordinators for select using (public.is_staff() or auth.uid() = user_id);
create policy "Admin manage state coordinators" on public.state_coordinators for all using (
  exists (select 1 from public.user_roles where user_id = auth.uid() and role in ('superadmin','admin'))
);
