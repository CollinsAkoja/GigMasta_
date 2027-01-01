---
name: deploy-observability
description: Plans safe deployment, monitoring, backups and rollback for an app. Use when asked to deploy, go live, add monitoring or logging, set up Docker, or prepare for real users.
---

# Deploy and observe
1. Ask where it runs and the budget. Prefer the platform already in use.
2. Separate preview and production, with secrets in the platform's store, never in the repo.
3. If containerizing: multi-stage build, pinned base image, non-root user, health check, .dockerignore.
4. Add error tracking, structured logs without personal data, an uptime check and one alert a human will act on.
5. Back up the database automatically and test a restore.
6. Make migrations backward compatible and write the rollback steps before deploying.
7. Confirm with the owner before touching production or anything that adds cost.
