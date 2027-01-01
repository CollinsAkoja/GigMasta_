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
