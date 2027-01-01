---
name: security-hardening
description: Audits and hardens a repository for secrets, dependency risk and unsafe defaults. Use when asked about security, leaked keys, vulnerabilities, or before making a repo public or going to production.
---

# Security hardening
1. Scan the files and the whole git history for secrets (gitleaks or similar). Never print a secret value; name the file and commit.
2. A leaked secret must be revoked and reissued first. Deleting the file or rewriting history does not undo exposure. Ask before rewriting history.
3. Run the ecosystem's dependency audit. Fix high and critical issues that are reachable; explain any left.
4. Add Dependabot, and enable secret scanning and code scanning where the plan allows.
5. Check auth on every server route, input validation, CORS, security headers, and database row-level access rules.
6. Report findings by severity with a concrete fix. Say what was not checked.
