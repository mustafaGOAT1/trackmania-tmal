# Operations checklist

TMAL is a static site: Eleventy builds HTML once, GitHub Pages serves it from a CDN.
There is no server, database, user account, form or payment. That decides which
"production engineering" concepts apply. Reviewed 2026-12-07.

## In place

| Concept | How TMAL does it |
|---|---|
| CI/CD | `.github/workflows/deploy.yml`: every push builds, validates, lints, runs 100+ Playwright/axe tests, then deploys |
| Health checks, monitoring | `smoke` job fetches the live EN/AR pages after each deploy and fails if the new build is not served |
| Alerts | GitHub emails the repo owner when any workflow run fails (build, invite check, smoke check) |
| Timeouts, retries, exponential backoff, rate limiting (client side) | `scripts/lib/fetch-retry.mjs`: per-try timeout, backoff with jitter, honours Discord's `Retry-After`; 404 is never retried |
| Data validation | `scripts/validate-data.mjs` (EN/AR key parity, no em dashes, results/maps fields) in CI and as a Claude Code hook |
| Feature flags | `site.race.status` ("paused"/"active") switches the race UI without code changes |
| Caching, cache invalidation | CSS/JS URLs carry a content hash (`?v=`), so a deploy is picked up at once; images and fonts are immutable files |
| Build caching | `actions/setup-node` with `cache: npm` |
| Dependency hell, semantic versioning | Lockfile + `npm ci`; Dependabot opens weekly grouped PRs. npm PRs are fully tested by CI. Actions PRs only test build steps (deploy and smoke run on `main`), so after merging one, watch that main run and revert if it goes red |
| XSS | CSP `default-src 'self'` with no inline scripts; JSON-LD escapes `< > &`; all copy is first-party data |
| Secrets management | No secrets needed (Discord counts come from the public invite API). If one is ever needed: GitHub Actions secrets + `.env.example`, never in code |
| TLS, encryption in transit, HTTP/2, DNS | Provided by GitHub Pages (HTTPS enforced, HTTP/2, github.io DNS) |
| DDoS protection, load balancing, reverse proxy | Provided by the GitHub Pages CDN |
| Idempotency | A build is a pure function of the repo + Discord counts; re-running a deploy is safe |
| Backup, disaster recovery | The git repo is the full backup. To recover: re-run the workflow, or fork and enable Pages |
| Observability (performance) | Lighthouse runs recorded in `AUDIT.md` (mobile: Perf 100/90, A11y 100, LCP 1.5s/1.8s, CLS 0) |
| API versioning | Discord API pinned to `v10` |

## Not applicable, and why

| Group | Concepts | Reason |
|---|---|---|
| No server | API gateways, service discovery, circuit breakers, Docker, Kubernetes, Helm, liveness/readiness probes, cold starts, serverless limits, autoscaling | Nothing runs after the build; Pages serves files |
| No database | N+1 queries, connection pooling, read replicas, indexing, query optimisation, locking, deadlocks, partitioning, replication, leader election, CAP, eventual consistency, encryption at rest | All data is JSON in the repo |
| No accounts or forms | JWT/OAuth, IAM, CSRF, SQL injection, WAF | Nothing to log in to or submit |
| No background work | Message queues, pub/sub, event-driven architecture, sagas, distributed transactions, dead-letter queues, distributed locks, webhooks | One build job per push/day |
| No live updates | WebSockets, long polling, server-sent events, gRPC | Content changes only on rebuild |
| Hosting decides it | Blue-green, canary, rolling deploys, multi-region, failover, load balancing | Pages swaps the whole site atomically on a global CDN |
| Not worth it at this size | Terraform/IaC, distributed tracing, SLOs/error budgets, P99/tail latency, chaos engineering, on-call | One static site, no traffic SLA. Analytics/logging also skipped: the site promises no trackers |

## If something breaks

1. **Site down or old?** Check the Actions tab. A red `smoke` job means the deploy did not go live; re-run it.
2. **Invite check red?** The Discord invite expired or was deleted. Make a permanent invite, update `src/_data/site.js`, push.
3. **Build red after a Dependabot PR?** Don't merge it; the failing test names the problem.
4. **Need to undo a change?** `git revert <commit>` and push. The previous version redeploys in about 2 minutes.

Write a short note in this file after any real incident: what broke, how it was noticed, the fix, and what prevents it next time.
