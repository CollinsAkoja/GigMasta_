# GIGMASTA Admin & Operations Dashboard (Next.js)

Web companion for **Super Admins**, **Moderators**, and **State Coordinators** matching the approved Signal G brand palette (`#8515F5`, `#FF9F00`, `#080808`).

## Pages
- `/` — Operations Overview & Abuja Area Coverage
- `/verifications` — Specific badge approval queue (NIN/ID, Portfolio, Organiser Business)
- `/gigs` — Gigs, entrance pin status, and 10% commission oversight
- `/moderation` — Copyright claims, wrong venue pins & spam escalation
- `/payments` — Append-only Paystack booking & store ledger
- `/audit` — Immutable system audit log

## Quick Start
```powershell
cd admin
copy .env.example .env.local
npm.cmd install
npm.cmd run dev
```
Runs at `http://localhost:3000` (alongside the Expo mobile web preview at `http://localhost:8081`).
