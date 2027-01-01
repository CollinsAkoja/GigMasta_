# GIGMASTA Mobile App (Expo + React Native + TypeScript)

Release 1 (Abuja MVP) starter implementing the approved Signal G brand system (`#8515F5`, `#FF9F00`, `#080808`), Expo Router, NativeWind, Zustand, TanStack Query, and Supabase PostgreSQL schema.

## Quick Start

PowerShell blocks `npm.ps1` on this machine, so use `npm.cmd` / `npx.cmd` (or run from Command Prompt):

```powershell
cd mobile
copy .env.example .env
npm.cmd install
npx.cmd expo start
```

## Database Setup
Run [`supabase/schema.sql`](supabase/schema.sql) inside your Supabase SQL Editor to create all core tables with RLS enabled.
