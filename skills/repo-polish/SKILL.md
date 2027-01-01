---
name: repo-polish
description: Makes a GitHub repository look and work like a finished product (README, license, contributor files, folder hygiene). Use when asked to polish, professionalize or make a repo premium, or to prepare it for clients or release.
---

# Repo polish
Work from what the code really does. Invented features, badges or metrics damage trust.
1. Read the manifest files, entry points and recent commits. State the stack and what is missing before editing.
2. README, in order: what it is and for whom (two sentences), screenshot or demo link, quick start that works from a clean clone, configuration table of environment variables, scripts, deployment, license.
3. Add .env.example (names only, no values), .gitignore, .editorconfig.
4. Add CONTRIBUTING.md, SECURITY.md, and issue and PR templates when others will contribute.
5. LICENSE: ask the owner. Never pick one for them; client work may be proprietary.
6. Verify the quick start by running it. Report anything you could not run.
