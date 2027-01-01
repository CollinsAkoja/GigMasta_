# GIGMASTA — Mobile App Brief (Release 1: Abuja MVP)

> **Core Proposition:** *Discover talent. Get booked. Make music. Build connections. Earn.*
> **Brand Mark:** Approved Signal G (Electric Purple `#8515F5` + Vibrant Orange `#FF9F00` on Deep Black `#080808`)
> **Launch Market:** Abuja, FCT (Kubwa, Gwarinpa, Wuse II, Maitama, Asokoro, Garki, Lugbe, Lokogoma, Apo, Jabi, Life Camp, Kuje, Bwari, Nyanya, Karu)
> **Geographic Schema:** All **36 Nigerian states + FCT** from day one (`Nigeria → State → LGA → City/Town → Community`)

---

## 1. Brand & Design System Tokens

| Token | Hex | Usage |
| --- | --- | --- |
| `brand.purple` | `#8515F5` | Identity, active tabs, selected chips, headers |
| `brand.orange` | `#FF9F00` | High-value CTAs (`Apply`, `Book`, `Publish`, `Navigate`, `Upgrade`) |
| `surface.bg` | `#080808` | Deep black primary app background |
| `surface.card` | `#17151D` | Soft charcoal cards & sheets |
| `surface.elevated` | `#211E29` | Inputs, secondary buttons, nested pills |
| `border.default` | `#2E2A38` | Hairline borders & dividers |
| `text.primary` | `#FFFFFF` | High-contrast body & headings |
| `text.muted` | `#A7A3AE` | Secondary labels & metadata |
| `status.success` | `#22C55E` | Verified badges, confirmed bookings, available |
| `status.danger` | `#EF4444` | Unavailable, disputes, errors |

- **Typography:** `Space Grotesk` (headings) · `Inter` (body, UI, tabular metrics) · fallbacks: system geometric sans.
- **Usage ratio:** 60% dark neutral · 25% crisp white/light content · 10% purple identity · 5% orange CTAs.
- **Accessibility:** Pair status colors with text/icon labels; keep UI body ≥ 12 px; enforce WCAG contrast.

---

## 2. Recommended Tech Stack

- **Mobile:** React Native + Expo + TypeScript + Expo Router
- **Styling / Motion:** NativeWind (Tailwind CSS), Reanimated, Gesture Handler, `lucide-react-native`, `react-native-svg`
- **State & Server Cache:** Zustand + TanStack Query
- **Backend:** Supabase (PostgreSQL + Auth + Storage + Realtime + Row Level Security)
- **Integrations:** Google Maps Platform (Places Autocomplete, Maps SDK, Routes / Google Maps handoff), Paystack / Flutterwave, Expo Notifications
- **Testing & Ops:** Jest, React Native Testing Library, Maestro/Detox, Sentry, PostHog, EAS Build

---

## 3. Release 1 Screen Map (Expo Router)

```text
app/
├── _layout.tsx              # Root Stack + dark status bar + SafeAreaProvider
├── index.tsx                # Splash / Welcome + Role Entry (Musician | Organiser)
├── (tabs)/
│   ├── _layout.tsx          # 5-tab bar (Discover, Bookings, Center Action, Chat, Profile)
│   ├── discover.tsx         # Abuja-first Gig Feed (Musician) / Talent Feed (Organiser)
│   ├── bookings.tsx         # Active/Completed Bookings OR Organiser Applicant Desk
│   ├── center.tsx           # Availability Calendar (Musician) OR Post Gig + Pin (Organiser)
│   ├── messages.tsx         # 1-to-1 Conversations list + unread badges
│   └── profile.tsx          # Multi-skill profile, + Add Skill, audio demos, links
├── gig/[id].tsx             # Gig detail, venue entrance pin preview, Apply + Quote sheet
├── chat/[id].tsx            # Live 1-to-1 chat with Audio Demo / Quotation quick actions
└── digital-id.tsx           # Verified Digital Musician ID card with QR code
```

*(Future Release 2 routes: `(tabs)/feed.tsx`, `music/index.tsx`, `music/publish.tsx`, `communities/index.tsx`, `collab/[id].tsx`, `wallet.tsx`.)*

---

## 4. Core User Roles & Multi-Skill Model

- **One account, multiple roles & skills** (FR-003): a single user can be a Drummer, Keyboardist, Producer, Event Organiser, and Listener without creating separate logins.
- **Verification honesty** (FR-021): badges explicitly state *what* is verified (`Email Verified`, `Phone Verified`, `ID Pending`, `Portfolio Verified`).
- **Booking lifecycle** (FR-009): `Draft → Awaiting confirmation → Awaiting payment → Confirmed → In progress → Completed / Cancelled / Disputed / Refunded` (every change written to `booking_status_history`).
- **Privacy & safety:** never expose residential addresses or personal phone numbers publicly; organisers must confirm exact event entrance pin + gate notes before publishing (FR-010).

---

## 5. MVP Supabase PostgreSQL Schema (Summary)

Full DDL is provided in [`mobile/supabase/schema.sql`](mobile/supabase/schema.sql):
- **Identity & Profiles:** `user_profiles`, `user_roles`, `user_verifications`, `user_skills`, `user_social_links` *(R1: Instagram, TikTok, YouTube, X/Twitter, Spotify, Audiomack, Apple Music, SoundCloud)*
- **Locations (36 States + FCT):** `states`, `lgas`, `event_venues` (stores `google_place_id`, `lat`, `lng`, `gate_instructions`, `pin_confirmed`)
- **Gigs & Bookings:** `gigs`, `gig_positions`, `gig_applications`, `bookings`, `booking_status_history`, `booking_reviews`, `availability_days`
- **Messaging & Notifications:** `conversations`, `conversation_members`, `messages`, `notifications`
- **Finance (R1 ledger / R2 expansion):** `payment_transactions`, `payment_webhook_events`, `musician_earnings`
- **R2–R3 Expansion Entities:** `music_tracks`, `music_access_entitlements`, `listening_events`, `live_listening_rooms` *(real-time sessions)*, `digital_products` *(loops, stems, sample packs, beats, plugins + license tiers)*, `product_orders`
- **Security:** Row Level Security (RLS) enabled on all user-facing tables; financial records are append-only (no destructive edits/deletes).

---

## 6. REST / API Checklist (v1)

| Group | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `/login`, `/logout`, `/recover`, `/verify` |
| Profiles | `GET /profiles/:id`, `PATCH /profiles/me`, `POST/PATCH/DELETE /profiles/me/skills` |
| Discovery | `GET /musicians`, `/producers`, `/vocalists`, `/discovery/recommendations` |
| Gigs | `POST /gigs`, `GET /gigs`, `GET /gigs/:id`, `PATCH /gigs/:id`, `POST /gigs/:id/applications`, `/invitations` |
| Bookings | `POST /bookings`, `GET /bookings`, `GET /bookings/:id`, `POST /bookings/:id/confirm\|cancel\|complete` |
| Messaging | `GET /conversations`, `POST /conversations`, `POST /messages` |
| Payments | `POST /payments/initialize`, `/verify`, `/webhooks/:provider`, `GET /wallet`, `POST /wallet/withdrawals` |
| R2 Music | `POST /music/tracks`, `GET /music/tracks`, `POST /music/tracks/:id/purchase`, `/listen` |
| R2–R3 Creator Store | `GET/POST /store/products`, `GET /store/products/:id`, `POST /store/products/:id/purchase` *(signed download URLs)* |
| R2.5–R3 Live Listening | `POST /live-rooms`, `GET /live-rooms`, `POST /live-rooms/:id/join\|leave` |
| R2 Social | `GET/POST /communities`, `POST /communities/:id/join\|leave` |

---

## 7. Weak-Network & Acceptance Checklist

- [ ] Local draft persistence for gig creation, applications, and chat messages
- [ ] Retryable media/portfolio uploads & clear offline banner
- [ ] Idempotency keys on bookings and payments to prevent duplicate submissions
- [ ] Google Places Autocomplete + confirmed entrance pin + one-tap Maps handoff
- [ ] All 36 states + FCT seeded in `states` / `lgas` (Abuja actively marketed first)
- [ ] **Security action:** Remove page 64 (exposed Vercel token) from `GigMastaProject proposal.pdf` and rotate the token immediately.

---

## 8. Open Pre-Launch Product Decisions

1. **Booking protection policy:** Confirm Paystack/Flutterwave split/delayed settlement structure compliant with Nigerian regulations.
2. **R2 Music monetisation split:** Finalize artist vs. platform % for **₦500 single-track access** and **₦300 weekly subscription** (keep entitlements separate from payment records).
3. **Copyright workflow:** External links/embeds only (Spotify, Audiomack, Apple Music) + mandatory ownership declaration on uploads.

---

## 9. Scope Additions & Release Placement (Social Links, Live Listening, Digital Store)

| Feature | Release | Decision & Guardrails |
| --- | --- | --- |
| **Social Media & External Music Links** | **R1 (Abuja MVP)** | Editable links on every profile (`user_social_links`): Instagram, TikTok, YouTube, X, Facebook, Spotify, Audiomack, Apple Music, SoundCloud. **Links & authorised embeds only** — never scrape or download external media. |
| **On-Demand Audio Portfolio Previews** | **R1 (Abuja MVP)** | Short audio/video clips uploaded directly by the musician for booking evaluation. |
| **Paid On-Demand Listening** | **R2** | Full track publishing, ₦500 single-track access, and ₦300 weekly listening subscription with separate entitlement records. |
| **Real-Time Live Listening / Listening Parties** | **R2.5 / R3** | Deferred past R1 to protect launch timeline and streaming/egress costs. Requires low-latency audio infra (e.g., LiveKit/Agora/Mux), host moderation, reporting, and copyright enforcement. |
| **Digital Producer Store (Loops, Stems, Sample Packs, Beats)** | **R2** | Natural extension of the R2 Music Store using the same Paystack/Flutterwave ledger. Include **license type** (Personal / Commercial / Exclusive), watermarked preview clips, copyright declaration, and expiring signed download URLs. |
| **Audio Plugins / Software Store (VST/AU/Presets)** | **R3** | Keep out of R1/early R2 until ready for **security & ops**: file size/CDN costs, mandatory virus/malware scanning on archives/installers, version updates, refund/dispute policy, and developer verification. |

---

## 10. Immediate Next Steps (Execution Order)

1. **Security cleanup:** Rotate and remove the exposed token on page 64 of `GigMastaProject proposal.pdf`.
2. **Boot & verify mobile starter:** Run `npm.cmd install && npm.cmd run typecheck && npx.cmd expo start` inside `mobile/`.
3. **Add editable Social & DSP Links in R1:** Extend `profile.tsx` and `user_social_links` so musicians can paste & verify their Instagram/YouTube/Spotify/Audiomack links before launch.
4. **Provision Supabase:** Run `mobile/supabase/schema.sql`, configure Auth (Email + Phone OTP), and seed all 36 states + FCT LGAs.
5. **Integrate live services:** Google Places/Maps SDK (venue pin confirmation), Paystack test mode (booking protection flow), and Expo Notifications.
6. **Abuja beta launch → R2 build:** Validate real bookings in Abuja first, then ship Social Feed, Communities, Music Store (including **loops/stems/beats**), Wallets, and later **Live Listening + Plugins**.
