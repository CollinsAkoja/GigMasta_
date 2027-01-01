-- GIGMASTA Identity, Email & NIN Verification Schema (FR-021, NDPA 2023 compliant)
-- IMPORTANT: Never store raw 11-digit NIN numbers in plaintext.
-- Store only masked last 4 digits + SHA-256 hash (for duplicate prevention) + explicit consent.

create table if not exists public.user_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  verification_type text not null check (
    verification_type in ('email','phone','identity_nin','portfolio','organiser_business')
  ),
  masked_reference text,
  reference_hash text,
  consent_given boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewer_note text,
  reviewed_by uuid references public.user_profiles(id),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (user_id, verification_type)
);

alter table public.user_verifications enable row level security;

create policy "Self read own verifications"
  on public.user_verifications for select using (auth.uid() = user_id);

create policy "Self submit verification"
  on public.user_verifications for insert with check (auth.uid() = user_id and status = 'pending');

create policy "Staff read verifications"
  on public.user_verifications for select using (public.is_staff());

create policy "Staff review verifications"
  on public.user_verifications for update using (public.is_staff());
