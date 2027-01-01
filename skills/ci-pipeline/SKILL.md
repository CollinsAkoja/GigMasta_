---
name: ci-pipeline
description: Sets up GitHub Actions continuous integration (lint, type check, test, build). Use when asked for CI, a pipeline, automated checks, a failing workflow, or to make a project production ready.
---

# CI pipeline
1. Detect the stack and use the commands the project already defines. Run them locally first; a pipeline that starts red gets ignored.
2. One workflow on pull_request and on push to the default branch: install from the lockfile, lint, type check, test, build.
3. Set `permissions: contents: read`, a `concurrency` group that cancels superseded runs, and `timeout-minutes` on every job.
4. Cache dependencies. Add a version matrix only if the project supports several versions.
5. Look up current major versions of actions; do not rely on memory. Pin third-party actions to a full commit SHA.
6. Never expose secrets to code from forks; avoid pull_request_target with a checkout of the PR head.
7. Tell the owner which checks to mark as required in branch protection.
