# Security Policy

## Reporting

Report suspected vulnerabilities privately to the project owner or designated security contact. Do not open a public issue containing credentials, exploit details, or personal data.

## Required controls

- Use only public anon keys in mobile/browser environment variables.
- Keep Supabase service-role keys and payment-provider secrets server-side.
- Verify payment webhooks server-side and write entitlements/ledger rows atomically.
- Keep financial tables append-only; use reversal entries for corrections.
- Enforce and test Supabase Row Level Security for every user-facing table.
- Validate file types and sizes; scan uploaded archives/installers before distribution.
- Restrict admin routes to verified `admin`, `moderator`, or `state_coordinator` roles.
- Rotate any exposed credential immediately; deleting a committed secret is not sufficient.

## Pre-production checklist

- Run dependency audits and address reachable high/critical findings.
- Enable secret scanning and code scanning in the repository host.
- Review auth, storage, CORS, CSP, permissions, and webhook signing.
- Confirm logging excludes passwords, tokens, keys, and personal data.
