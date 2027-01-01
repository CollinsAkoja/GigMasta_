# GIGMASTA

GIGMASTA is a music-career marketplace and operations platform for musicians, organisers, creators, and staff. The monorepo contains an Expo/React Native client and a Next.js staff console.

## Project layout

- [`mobile/`](mobile/) - Expo Router mobile app, Supabase schemas, services, stores, and Release 1-3 feature surfaces.
- [`admin/`](admin/) - authenticated Next.js operations console for moderation, verifications, payments, gigs, and audits.
- [`skills/`](skills/) - locally packaged project delivery and quality skills.

## Prerequisites

- Node.js 20+
- npm
- A Supabase project for live authentication and data
- Expo-compatible Android/iOS tooling for device builds

## Quick start

```powershell
cd mobile
copy .env.example .env
npm.cmd install
npm.cmd run typecheck
npm.cmd run test:logic
npm.cmd run start

cd ..\admin
copy .env.example .env.local
npm.cmd install
npm.cmd run typecheck
npm.cmd run dev
```

On Windows PowerShell, use `npm.cmd` when local script execution policy blocks `npm.ps1`.

## Environment

Never commit real environment values. Copy the provided examples and supply values through the deployment platform or local `.env` files.

| Variable | App | Purpose |
| --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | mobile | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | mobile | Supabase public anon key |
| `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` | mobile | Google Maps integration |
| `EXPO_PUBLIC_API_URL` | mobile | Payment/backend API base URL |
| `NEXT_PUBLIC_SUPABASE_URL` | admin | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | admin | Supabase public anon key |

## Database setup

Apply the SQL files in `mobile/supabase/` in dependency order using the Supabase SQL Editor. Start with `schema.sql`, the Nigeria location seed, payments/admin/notifications schemas, then R2/R3 schemas as the corresponding releases are enabled.

Live payment and media operations require server-side verification, webhook signing, entitlement writes, storage policies, and provider credentials. Client-side success callbacks must never grant access.

## Validation

```powershell
npm.cmd --prefix mobile run typecheck
npm.cmd --prefix mobile run test:logic
npm.cmd --prefix admin run typecheck
npm.cmd --prefix admin run build
```

## Security

Review [SECURITY.md](SECURITY.md) before production deployment. Never commit secrets, payment-provider credentials, or service-role keys.
