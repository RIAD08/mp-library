# Cell 20 — External readiness

**Status:** BLOCKED for activation; inspection PASS
**Date:** 2026-11-21
**Owner:** execution agent

## Objective

Verify external prerequisites without reading, printing, or transmitting secrets. Classify each dependency as verified, blocked, or unknown. Produce the exact owner actions needed for the next safe step.

## Verified state

| Dependency | Evidence | Status |
|---|---|---|
| GitHub PR #2 | API: `state=closed`, `merged=true`, merge `754fd2ae668f1e7cd7c065551693a8211efb8ff8` | Verified |
| `main` CI | API run `44756500929`, SHA `754fd2a`: `completed/success` | Verified |
| Vercel deployment | Commit status `Vercel - mp-library=success`, “Deployment has completed” | Verified |
| Vercel second project status | `Vercel - mp-library-b1hq=success` | Verified (status only) |
| GitHub secrets | API `total_count=0`; no names returned | Verified absent |
| GitHub variables | API `total_count=0`; no names returned | Verified absent |
| Daily workflow | API: `state=active` | Verified active |
| Direct site probe | `GET /` → `429`, `x-vercel-mitigated=challenge` | Verified challenge |
| `/api/health` probe | `GET /api/health` → `429`, `x-vercel-mitigated=challenge` | Verified challenge; endpoint behaviour unknown |
| Dependabot alerts | API: 1 open, severity `medium`, scope `development`, package `minimatch` | Verified, development-only |
| Branch protection | API `403` | Unknown / blocked |
| Rulesets | API `403` | Unknown / blocked |
| Secret scanning | API `404` | Unknown / blocked; not asserted absent |

## Local access check

Only environment variable **names** were inspected. No values were printed.

- No `REPORT_*`, `NEON_*`, `VERCEL_*`, `UPTIMEROBOT*`, `UPTIME_ROBOT*`, `GITHUB_TOKEN`, or `GH_TOKEN` variables are present in the local environment.
- `.env.local` contains only `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
- `psql`, `clasp`, `gh`, and `vercel` CLIs are absent.
- GitHub API access was possible through the existing Git credential, but this is not a monitoring secret and was used read-only for metadata.

## Blockers and exact owner actions

### 1. Neon read-only role — first activation step

**Missing:** a verified PostgreSQL role and its connection string.

**Owner action:** in the Neon console, as administrator:

1. Run:
   ```sql
   SELECT rolname, rolsuper, rolcreatedb, rolcreaterole, rolcanlogin
   FROM pg_roles
   WHERE rolname = 'mp_library_monitor';
   ```
2. If absent, create `mp_library_monitor` with a unique password (prefer Neon’s Roles UI).
3. Grant only:
   ```sql
   GRANT CONNECT ON DATABASE <BASE> TO mp_library_monitor;
   GRANT USAGE ON SCHEMA public TO mp_library_monitor;
   GRANT SELECT ON TABLE public.feedback, public.feedback_attempt TO mp_library_monitor;
   ```
4. Verify `SELECT=true` and `INSERT/UPDATE/DELETE=false` on both tables, and that the role is not owner/superuser.
5. Store the connection string directly in the GitHub secret `NEON_READONLY_DATABASE_URL`; never paste it into chat or a tracked file.

### 2. Apps Script receiver and dead-man trigger

**Missing:** deployment evidence, `/exec` URL, matching `REPORT_HMAC_SECRET`, and a daily `checkDailyReport` trigger.

**Owner action:** deploy `docs/monitoring/apps-script/Code.gs`, set `REPORT_HMAC_SECRET` and `REPORT_TO_EMAIL` in Script Properties, authorize `MailApp`, then create the trigger in `Africa/Casablanca`. Store the `/exec` URL in `REPORT_WEBHOOK_URL`.

### 3. Vercel and UptimeRobot read-only credentials

**Missing:** `VERCEL_TOKEN` and `UPTIMEROBOT_API_KEY`.

**Owner action:** create a Vercel token with the **Viewer** role and an UptimeRobot API key with read-only scope. Store both directly in GitHub Actions secrets.

### 4. GitHub secrets and variables

**Missing:** all repository secrets and variables required by `.github/workflows/daily-report.yml`.

**Owner action:** add the names listed in `docs/monitoring/SETUP_AND_RECOVERY.md` §8. Do not add `administration: read` to the workflow; it is not a `GITHUB_TOKEN` permission.

### 5. Bot Protection decision

**Missing:** a deliberate access policy for monitoring probes.

**Owner action:** either allow the documented monitoring identity through a narrow Vercel Firewall rule or rely on UptimeRobot. Do **not** disable Bot Protection. Until then, direct probes remain `BLOCKED`.

## Gate result

**BLOCKED.** Code and deployment are verified, but no operational monitoring credential or external receiver is configured. Production publication of the documentation branch may be prepared, but activation cannot be declared.

## Next cell

`30-validation` — validate the documentation branch with the full local test/lint/typecheck/build suite and inspect the complete diff for security regressions.
