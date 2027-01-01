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
