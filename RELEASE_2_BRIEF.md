# GIGMASTA — Release 2 Brief: Community & Monetisation

> **Objective:** Grow Abuja's validated Release 1 booking marketplace into a sticky **music-career network and revenue engine** — enabling collaboration, music publishing, digital creator asset sales (loops, stems, sample packs, beats), and transparent earnings withdrawals.

---

## 1. In-Scope Release 2 Modules

| Module | Capabilities | SRS / Brief Ref |
| --- | --- | --- |
| **Professional Social Feed** | Post text, photos, short videos, music links, availability blasts, gig promos & collab asks; follow, like, comment, share & report | FR-014 |
| **Communities & Group Chats** | Join multiple groups by State, LGA/Area (e.g., *Kubwa Music Network*), Instrument, Genre, or Category; band/church/rehearsal group chats with admin moderation | FR-011, FR-012 |
| **Collaboration Rooms** | Project spaces (e.g., *"Afro Gospel Project"*) with member roles, invitations, messages, file sharing & audio demos | FR-013 |
| **Music Publishing & Paid Store** | Upload originals, live sessions & instrumentals with artwork, genre, release date & mandatory **copyright declaration**. **Two separate commercial models:** **₦500 single-track access** vs. **₦300 weekly listening pass** (+ artist subscriptions & premium plans) | FR-015, FR-016 |
| **Digital Creator Store (Loops, Stems, Sample Packs, Beats)** | Extension of the Music Store sharing the Paystack/Flutterwave engine. Supports **Personal / Commercial / Exclusive license tiers**, watermarked preview clips, and expiring signed download URLs | Mobile App Brief Sec. 9 |
| **Musician Wallet & Payouts** | Earnings dashboard showing **Gross**, **Platform Commission**, **Gateway Fees**, **Pending Hold**, **Available Balance**, **Withdrawals** & transaction history (booking + music + asset income) | FR-017, FR-018 |
| **Premium Memberships & Analytics** | Clearly labelled featured profiles & pro tools (never secretly overriding genuine search relevance) + plays, unique listeners, sales & conversion metrics | SRS Sec. 13, 21 |

---

## 2. Deliberately Deferred (R2.5 / R3)

- **Real-Time Live Listening / Listening Parties** — requires low-latency audio streaming infra (LiveKit/Agora/Mux), egress cost controls, host moderation & real-time copyright takedowns.
- **Audio Plugins / Software Store (VST/AU/Presets)** — requires malware/archive scanning, developer verification, update versioning & software refund rules.
- **Nationwide State Coordinators** — R3 rollout across all 36 states + FCT.

---

## 3. Non-Negotiable Safety & Architecture Rules

1. **Separate entitlements from payments:** Verified payments write a row into `music_access_entitlements` or `product_orders`; never unlock audio or downloads from client-side success callbacks alone.
2. **Prevent double-charging:** Enforce idempotency keys + unique entitlement constraints (`user_id, track_id` or active subscription window).
3. **Append-only financial ledger:** Never edit or delete `payment_transactions` or `musician_earnings` — handle corrections with auditable reversal rows.
4. **Copyright & ownership:** Require creator ownership declarations on every upload, route complaints to Admin Moderation (`/moderation`), and keep Spotify/Audiomack/Apple Music as **external links/authorised embeds only**.
5. **Weak-network resilience:** Draft caching, retryable uploads, and watermarked preview clips.

---

## 4. Database Schema

Implemented in [`mobile/supabase/schema_r2.sql`](mobile/supabase/schema_r2.sql) (run after `schema.sql`, `seed_nigeria_states.sql`, `schema_payments.sql`, and `schema_admin.sql`):
- **Social:** `posts`, `comments`, `post_reactions`, `user_follows`, `communities`, `community_members`, `collaboration_rooms`, `collaboration_members`, `collaboration_files`
- **Music & Creator Store:** `music_tracks`, `music_ownership_declarations`, `subscription_plans`, `music_access_entitlements`, `listening_events`, `digital_products`, `product_orders`
- **Finance:** `payout_accounts`, `withdrawal_requests`

---

## 5. Open Commercial Decisions Before Live Billing

1. **Revenue split:** Final % for **₦500 single-track**, **₦300 weekly pass** (pro-rata play pool vs. platform share), and **loops/stems/beats** (currently previewed at 20% platform / 80% creator).
2. **What ₦500 buys:** Permanent streaming + offline cache, fixed play count, or download rights.
3. **Payout policy:** Minimum withdrawal (e.g., ₦5,000), settlement delay after gig/sale, and Paystack transfer fee bearer.

---

## 6. Mobile App Routes (R2 Preview Hub)

Accessible from the **Release 2 Preview** card inside `Profile` while keeping the R1 5-tab bar clean:
- `mobile/app/feed.tsx` — Social Feed (post updates, availability blasts, like, report)
- `mobile/app/communities.tsx` — Communities & Collaboration Rooms
- `mobile/app/music.tsx` — Music Store (₦500 single-track vs. ₦300 weekly pass) & Loops/Stems/Beats Store + copyright-gated Upload
- `mobile/app/wallet.tsx` — Wallet & Earnings (balances, append-only ledger, withdrawal request)
