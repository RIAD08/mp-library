# Cell 80 — Owner handoff

**Status:** BLOCKED on owner credentials; instructions complete
**Date:** 2026-11-21
**Owner:** execution agent

## Objective

Reduce every remaining activation blocker to one owner action with one observable proof. Nothing in this cell was executed against an external service.

## What the agent could not do, and why

| Action | Why it was not possible |
|---|---|
| Create the Neon role | No `NEON_READONLY_DATABASE_URL`, no `psql`, no confirmed Neon console session |
| Create Vercel / UptimeRobot tokens | No `VERCEL_TOKEN`, `UPTIMEROBOT_API_KEY`, or logged-in CLI |
| Deploy Apps Script | No Google session, no deployment URL, no `clasp` |
| Write GitHub secrets | Repository API reports `0` secrets and `0` variables; write access is owner/admin |
| Run the workflow | Running with `0` secrets would fail before delivery and would not produce evidence |
| Disable Bot Protection | Explicitly forbidden; `429` is a challenge, not an outage |

## Ordered activation steps

### 1. Neon read-only role

In the Neon SQL editor, connected as an administrator to the production database, run once (replace placeholders; never reuse the owner role):

```sql
CREATE ROLE mp_library_monitor LOGIN PASSWORD '<strong-unique-password>';
GRANT CONNECT ON DATABASE <database_name> TO mp_library_monitor;
GRANT USAGE ON SCHEMA public TO mp_library_monitor;
GRANT SELECT ON TABLE public.feedback, public.feedback_attempt TO mp_library_monitor;
```

Build the connection string privately:

```text
postgresql://mp_library_monitor:<password>@<neon-host>/<database>?sslmode=require
```

**Proof:** export it as `NEON_READONLY_DATABASE_URL` in a private terminal and run `npm run report:preflight -- --live`. Expect `[OK] Neon — rôle vérifié en direct` and `[OK] Neon — SELECT 1 en direct`. The probe reads `has_table_privilege` for INSERT/UPDATE/DELETE and fails closed.

### 2. Vercel read-only token

Vercel → Account Settings → Tokens → Create. Scope: team `riad08` only. Choose the most restrictive role available (**Viewer**). Copy it once into `VERCEL_TOKEN`.

**Proof:** preflight reports `[OK] Vercel — jeton Viewer`.

### 3. UptimeRobot read-only key

UptimeRobot → My Settings → API Settings → create a **Read-Only** key. Place it in `UPTIMEROBOT_API_KEY`.

Recommended monitors: `https://mp-library-riad08.vercel.app/` and `/api/health`, 5-minute interval, email alerts on.

**Proof:** preflight reports `[OK] UptimeRobot — clé lecture seule`; the first report shows monitors rather than `BLOCKED`.

### 4. Shared HMAC secret

Generate 32 random bytes as 64 hex characters. Do not paste it into a shared terminal or commit it.

```powershell
node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"
```

Store the **same** value in GitHub `REPORT_HMAC_SECRET` and in Apps Script script properties `REPORT_HMAC_SECRET`.

**Proof:** preflight reports `[OK] Secret HMAC partagé` and `[OK] Cohérence signature/vérification`.

### 5. Apps Script receiver

1. Open <https://script.google.com> → New project → name it `MP Library — Daily Report`.
2. Replace `Code.gs` with `docs/monitoring/apps-script/Code.gs`.
3. Project Settings → Script properties:
   - `REPORT_HMAC_SECRET` = the value from step 4;
   - `REPORT_TO_EMAIL` = `hourmatriad07@gmail.com` (optional; default).
4. Deploy → New deployment → Web app:
   - Execute as **Me**;
   - Who has access **Anyone** (required for anonymous POST from Actions);
   - Authorize the Google account.
5. Copy the URL ending in `/exec` into GitHub `REPORT_WEBHOOK_URL`.

**Proof:** preflight reports `[OK] Webhook Apps Script`; after the test run, Apps Script → Executions shows a successful execution.

### 6. Dead-man trigger

Run `checkDailyReport` once from the editor, then Triggers → Add Trigger:

- function `checkDailyReport`;
- Time-driven → Day timer → 09:00–10:00;
- project timezone `Africa/Casablanca`.

**Proof:** a trigger exists in the Apps Script Triggers panel; after 09:00 local the property `deadman:<date>` is created only if an alert was actually sent.

### 7. GitHub secrets

Use the UI (Settings → Secrets and variables → Actions) or, if `gh` is installed:

```powershell
gh secret set VERCEL_TOKEN --repo RIAD08/mp-library
gh secret set UPTIMEROBOT_API_KEY --repo RIAD08/mp-library
gh secret set NEON_READONLY_DATABASE_URL --repo RIAD08/mp-library
gh secret set NEON_API_KEY --repo RIAD08/mp-library
gh secret set REPORT_WEBHOOK_URL --repo RIAD08/mp-library
gh secret set REPORT_HMAC_SECRET --repo RIAD08/mp-library
```

`REPORT_ADMIN_TOKEN` is optional and only enables branch-protection/ruleset checks.

**Proof:** the repository API reports exactly the expected names (values are never readable). The agent can re-verify names on request.

### 8. Local preflight gate

With all values exported in the same private terminal:

```powershell
npm run report:preflight -- --live
```

**Proof:** exit code `0` and `Résultat : PRÊT`. Do not continue on exit code `2`.

### 9. Test run

Actions → **Rapport quotidien MP Library** → Run workflow → mode **test**.

**Proof:** job succeeds; artifact `daily-report-<run_id>` exists; `.report/` contains 13 sections; no secret in logs; exactly one email arrives with subject `[MP LIBRARY] Rapport quotidien — YYYY-MM-DD — STATUT`; Apps Script execution succeeds.

### 10. Scheduled run

The cron `0 6,7 * * *` is already active. After the next **07:00 Africa/Casablanca**:

- exactly one email (no duplicate);
- one run sent, the other skipped by the local-hour guard;
- `sent:daily:<date>` exists in Apps Script properties;
- no dead-man alert for that date.

## Acceptance evidence still missing

| Gate | Current | Required proof |
|---|---|---|
| Neon role | BLOCKED | Live preflight role check `OK` |
| GitHub secrets | 0 | Names present; preflight `PRÊT` |
| Apps Script | Not deployed | `/exec` URL + successful execution |
| Dead-man trigger | Absent | Trigger listed; property behaviour observed |
| Real email | None | One received test email |
| Scheduled report | 0 runs | One successful scheduled delivery |
| Vercel / UptimeRobot | No tokens | Preflight `OK` and report sections not `BLOCKED` |

## Safety rules for the owner

- Never paste a secret into an issue, PR, chat, or commit.
- Never reuse the owner `DATABASE_URL` for monitoring.
- Do not disable Bot Protection to make probes pass.
- Do not merge PR #10 until the evidence gate above is satisfied.
- Keep `error'` untracked; do not run destructive Git commands.
