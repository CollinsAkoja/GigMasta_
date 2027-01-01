---
name: release-automation
description: Sets up versioning, changelogs and releases on GitHub. Use when asked to release, tag, version, publish a package or keep a changelog.
---

# Release automation
1. Use semantic versioning and a CHANGELOG written for users.
2. If commits follow Conventional Commits, automate with release-please or semantic-release; otherwise use GitHub's generated release notes.
3. Release only from a tag or the default branch after CI passes.
4. Prefer trusted publishing (OIDC) over long-lived registry tokens.
5. Ask before creating a tag, release or publish: these are public and hard to undo.
6. Document how to roll back to the previous version.
