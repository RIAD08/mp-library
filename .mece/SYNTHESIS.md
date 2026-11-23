# Synthesis — monitoring activation and publication decision

**Date:** 2026-11-21 (evidence updated 2026-11-23)
**Repository:** `RIAD08/mp-library`
**Execution branch:** `exec/monitoring-activation`; later branches `exec/schedule-evidence`, `exec/build-count-fix`, `exec/record-final-merges`, `exec/schedule-guard-fix`
**Baseline:** `754fd2ae668f1e7cd7c065551693a8211efb8ff8` (PR #2 merged)
**Wave 2 activation-preflight commit:** `b38645c90775f313b082305608971f67315d55e2`, hardened in `1a18bc7`
**Publication merge:** `e159fba1677c250f09b08ddf5ca2cfbe89e24ee7` (PR #10)
**Post-merge record merges:** `251c246` (PR #11), `ad586d0` (PR #12), `fdf2776` (PR #13)
**Schedule repair:** `fea17df` (PR #14), merge `ce49836`

## Decision

| Question | Answer |
|---|---|
| Is the monitoring code published? | **Yes** — PR #2 merged in `754fd2a` |
| Is the merged code validated? | **Yes** — 384 tests, lint, TypeScript, and build pass |
| Is an activation preflight available? | **Yes** — `b38645c`, read-only and fail-closed |
| Is the documentation package ready for review? | **Yes** — PR #10, merged |
| Is the documentation package merged? | **Yes** — merge `e159fba` |
| Is official publication complete? | **Yes** — merge, main CI, Vercel deployment, and production verified |
| Is the schedule able to send at all? | **Repaired, unverified** — two runs fired near `14:26Z`; the old exact-hour guard skipped both. PR #14 opens the window at 07:00 local and adds a `14Z` slot |
| Is scheduled delivery verified? | **No** — two off-slot runs skipped; no send-window run or email yet |
| Is monitoring operationally active? | **No** |
| Is production activation approved? | **NO-GO** — external configuration and delivery evidence are missing |

The code milestone is complete. Operational monitoring is not. No email delivery, Neon role, Apps Script deployment, or dead-man trigger has been verified. Two scheduled runs were observed, both 7.5-8.5 hours late and both skipped before collection; the guard is repaired but no post-repair send-window run exists yet.

## What changed in this execution cycle

| Commit | Scope | Result |
|---|---|---|
| `c2858f9fc6823cf461c8cc62a23385f4498c8136` | 4 documentation files + `.mece` plan and cell reports | Pushed to `exec/monitoring-activation`; draft PR #10 |
| Final MECE report commit | `.mece/cells/40-publication-package/REPORT.md`, `.mece/cells/50-synthesis/REPORT.md`, `.mece/SYNTHESIS.md` | Documentation only |

Wave 1 changed no application code, workflow, test, dependency, permission, database, or production setting.

## Wave 2 — activation preflight

Wave 2 adds the missing safe verification step between "credentials created" and "workflow dispatched". It does not configure any external service.

| Item | Result |
|---|---|
| Commit | `b38645c90775f313b082305608971f67315d55e2`, hardened in `1a18bc7` |
| Scope | 9 files: new preflight + 28 tests + docs/plan/cell reports |
| Application behaviour | unchanged; no API, workflow, permission, database, or deployment change |
| New dependency | none |
| Preflight offline | presence and shape checks only; rejects placeholders; never prints a value |
| Preflight live | reuses the constant `SELECT` statements; fails closed on a non-read-only role |
| CI | `b38645c`: `44900545521`; `1a18bc7`: `44901833934` — both **success** |
| PR #10 head | `1a18bc7`, draft, mergeable/clean |

The new command is `npm run report:preflight -- [--live] [--json]`. It exits `0` only when every required credential is present and well-formed; with `--live`, it also requires the Neon role identity probe to prove SELECT-only access. Tests assert that five distinctive fake credentials never appear in text or JSON output.

## Verification evidence

| Check | Result |
|---|---|
| `npm test` | 384 / 384 pass, 0 fail, 78 suites |
| Preflight tests | 28 / 28 pass, 7 suites |
| `npm run lint` | exit 0 |
| `tsc --noEmit` | exit 0 |
| `npm run build` | exit 0; 11 app routes in the route table; 13 static pages generated; `/api/health` dynamic |
| `git diff --check` | exit 0 |
| Secret-like pattern scan of the diff | only deliberate fake fixtures in existing tests |
| `npm audit --omit=dev` | 0 vulnerabilities |
| `npm audit` (full) | 7 moderate, development-only `typescript-eslint`/`minimatch` chain |
| PR #10 CI at `b38645c` / `da8a112` / `1a18bc7` | `44900545521` / `44900694813` / `44901833934`: **success** |
| Schedule repair CI at `fea17df` (PR #14) | `45196106055`: **success** |
| Local `main` | `fdf2776`; repair branch `exec/schedule-guard-fix` is based on it |

The full-audit findings are development-only and are already represented by the open Dependabot alert for `minimatch` (medium, development scope). No automatic `npm audit fix` was run because it would change dependency resolution outside this documentation package.

## Merged PR #10

- URL: https://github.com/RIAD08/mp-library/pull/10
- State: **merged**
- Merged at: 2026-11-21T12:05:00Z
- Head: `082870d` (wave 2 preflight + placeholder hardening + final evidence)
- Merge commit: `e159fba1677c250f09b08ddf5ca2cfbe89e24ee7`
- Base: `754fd2a` (`main`)
- Method: normal merge commit; no force push or history rewrite
- CI on head: **success** (`44901977709`)
- CI on merge: **success** (`44902133962`)
- Vercel for merge: `Vercel - mp-library=success`, `Vercel - mp-library-b1hq=success`
- Production: homepage, maths page, and `/api/health` (`{"status":"ok"}`) verified after merge

Official publication is complete. Operational monitoring is still blocked by external credentials; merging the documentation and preflight did not activate it.

### Post-merge record (PR #11)

PR #11 merged the post-merge evidence as `251c246` at 2026-11-21T18:40:52Z. Head `0d1f7ff` passed CI `44936747544`; the merge passed CI `44936844354`; both Vercel projects reported `success`. Changes were limited to `.mece/SYNTHESIS.md` and `.mece/FINAL-PUBLICATION-REPORT.md`.

### Schedule-evidence and correction merges (PR #12, #13)

PR #12 (`0805886`, merge `ad586d0`, CI `45026070899`) recorded that no send-hour run occurred on 2026-11-22. PR #13 (`cd1b3f3`, merge `fdf2776`, CI `45026426474`) corrected the build claim from “13 routes” to 11 app routes / 13 static pages. Both were documentation-only, merged normally, and deployed successfully.

### Schedule repair (PR #14)

Two scheduled runs exist (`44914240056` at 2026-11-21T14:30Z and `45032844509` at 2026-11-22T14:26Z). Both fired 7.5-8.5 hours after the requested `06:00`/`07:00Z` slots and both skipped at `report.skip` because the guard required `local_hour === 7`. PR #14 (`fea17df`, CI `45196106055`) changes the guard to `hour >= 7`, adds a `14:00Z` cron slot, and makes the guardrail test reader CRLF-safe. The Apps Script receiver's permanent `daily:<date>` key preserves one-email-per-day. This makes delivery possible; it does not prove it.

The record is current through `fdf2776` plus PR #14; later documentation-only merges are not individually tracked.

## External readiness

| Dependency | State | Evidence |
|---|---|---|
| GitHub secrets | **0** | GitHub API `total_count=0` |
| GitHub variables | **0** | GitHub API `total_count=0` |
| Workflow | **active; schedule repaired, unverified** | runs `44914240056`/`45032844509` fired near `14:26Z` and skipped; PR #14 opens the window at 07:00 local and adds `14Z` |
| Neon read-only role | **not verified** | no local URL, no `psql` |
| Apps Script receiver | **not verified** | no `/exec` URL, no `clasp`, no Google session |
| Dead-man trigger | **not verified** | no Google Apps Script access |
| Vercel token | **absent** | no local environment variable |
| UptimeRobot key | **absent** | no local environment variable |
| Real email | **not confirmed** | no delivery evidence |
| Scheduled report | **not confirmed** | two off-slot runs skipped; guard repaired; no send-window run or delivery yet |
| Site probes | **429 challenge** | `x-vercel-mitigated=challenge` |
| `/api/health` | **ok via owner browser; 429 to runner** | browser session on 2026-11-22 returned `{"status":"ok"}`; runner gets challenge |
| Branch protection / rulesets | **unknown / blocked** | API `403` |
| Secret scanning | **unknown / blocked** | API `404` |
| Dependabot | 1 medium, development | `minimatch` |

## Exact next action — Neon read-only role

This is the first activation step. It requires your Neon console access. Do not paste the password or connection string into chat or a tracked file.

### 1. Check whether the role exists

```sql
SELECT rolname, rolsuper, rolcreatedb, rolcreaterole, rolcanlogin
FROM pg_roles
WHERE rolname = 'mp_library_monitor';
```

### 2. Create or harden the role

Prefer Neon Console → **Roles** → **Create role**, with a unique strong password.

If using SQL, use your own placeholder locally:

```sql
CREATE ROLE mp_library_monitor
  LOGIN
  PASSWORD '<MOT_DE_PASSE_UNIQUE>'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
```

If it already exists:

```sql
ALTER ROLE mp_library_monitor
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
```

### 3. Grant only read access

Replace `<BASE>` with the Neon database name (often `neondb`):

```sql
GRANT CONNECT ON DATABASE <BASE> TO mp_library_monitor;
GRANT USAGE ON SCHEMA public TO mp_library_monitor;
GRANT SELECT ON TABLE public.feedback, public.feedback_attempt TO mp_library_monitor;
```

### 4. Verify

```sql
SELECT rolname, rolsuper, rolcreatedb, rolcreaterole, rolcanlogin
FROM pg_roles
WHERE rolname = 'mp_library_monitor';

SELECT tablename, tableowner
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('feedback', 'feedback_attempt');

SELECT
  has_table_privilege('mp_library_monitor', 'public.feedback', 'SELECT') AS feedback_select,
  has_table_privilege('mp_library_monitor', 'public.feedback', 'INSERT') AS feedback_insert,
  has_table_privilege('mp_library_monitor', 'public.feedback', 'UPDATE') AS feedback_update,
  has_table_privilege('mp_library_monitor', 'public.feedback', 'DELETE') AS feedback_delete,
  has_table_privilege('mp_library_monitor', 'public.feedback_attempt', 'SELECT') AS attempt_select,
  has_table_privilege('mp_library_monitor', 'public.feedback_attempt', 'INSERT') AS attempt_insert,
  has_table_privilege('mp_library_monitor', 'public.feedback_attempt', 'UPDATE') AS attempt_update,
  has_table_privilege('mp_library_monitor', 'public.feedback_attempt', 'DELETE') AS attempt_delete;
```

Expected: `SELECT=true` on both tables; all `INSERT/UPDATE/DELETE=false`; role is not owner, superuser, or creator. If a write privilege is true:

```sql
REVOKE INSERT, UPDATE, DELETE
ON TABLE public.feedback, public.feedback_attempt
FROM mp_library_monitor;
```

Then store the connection string directly as GitHub secret `NEON_READONLY_DATABASE_URL`.

### 5. Verify with the preflight (no `psql` required)

Export the connection string in a private terminal and run:

```powershell
npm run report:preflight -- --live
```

Expected: `[OK] Neon — rôle vérifié en direct`, `[OK] Neon — SELECT 1 en direct`, and `Résultat : PRÊT`. The probe checks superuser, CREATEDB/CREATEROLE, table ownership, and INSERT/UPDATE/DELETE on `feedback` and `feedback_attempt`. It never prints the URL. A `BLOCKED` result means do not continue the activation.

## Remaining owner actions, in order

1. **Neon** — create/verify `mp_library_monitor` as above and store `NEON_READONLY_DATABASE_URL`.
2. **HMAC** — generate a shared secret of at least 32 characters; keep it only in GitHub and Apps Script properties.
3. **Apps Script** — deploy `docs/monitoring/apps-script/Code.gs`, set `REPORT_HMAC_SECRET` and `REPORT_TO_EMAIL`, authorize `MailApp`, create the daily `checkDailyReport` trigger in `Africa/Casablanca`, and store the `/exec` URL as `REPORT_WEBHOOK_URL`.
4. **Vercel / UptimeRobot** — create a Viewer token and a read-only UptimeRobot key; store them as `VERCEL_TOKEN` and `UPTIMEROBOT_API_KEY`.
5. **GitHub** — add the secrets/variables listed in `SETUP_AND_RECOVERY.md` §8. Do not add `administration: read` to the workflow.
6. **Preflight gate** — run `npm run report:preflight -- --live`; require exit `0` and `Résultat : PRÊT` before any workflow dispatch.
7. **Test delivery** — run `workflow_dispatch` in `test` mode; confirm one real email and the `sent:test:<date>:<run>` marker.
8. **Scheduled delivery** — after secrets exist, confirm a scheduled run inside the send window (`hour >= 7` local) and one email without duplicate. GitHub fired the two observed runs near `14:26Z`; if the early slots slip again, the `14Z` slot and the window guard should still deliver. If a full day passes with no run, add an external trigger.
9. **Final review** — verify the external evidence, then enable `/api/health` monitoring once the read-only role is configured.

## Immediate operational note

The daily workflow is active with **0 secrets and 0 variables**. Two scheduled runs (`44914240056`, `45032844509`) completed `success` only because the script skipped before collection (`report.skip`, local hour 14 vs required 7). No report was generated and no email was sent. PR #14 repairs this: the guard now opens at 07:00 local, the cron includes `14Z`, and the receiver's permanent `daily:<date>` key prevents a second email. Until the webhook and HMAC secret exist, a run inside the window writes artifacts and exits `2` with `report.delivery_not_configured`; that red run is expected, not an outage. I did not disable the workflow because that is a production setting change. If you want to avoid failed runs during activation, disable **Rapport quotidien MP Library** in the GitHub Actions UI; re-enable it after configuration.

## Security statement

No real secret value was read, printed, committed, or transmitted. The preflight tests use fake fixtures only. No credential was invented. No database write, permission change, deployment, or Bot Protection bypass was performed. The untracked file `error'` remains untouched.

## Publication report

**Code publication:** complete and deployed (`754fd2a`).
**Documentation publication:** merged in PR #10 (`e159fba`); main CI `44902133962` green.
**Activation preflight:** published in `b38645c`, hardened in `1a18bc7`, merged in `e159fba`; CI green.
**Post-merge records:** PR #11 (`251c246`), PR #12 (`ad586d0`), PR #13 (`fdf2776`); all main CI runs green; Vercel green.
**Schedule repair:** `fea17df` (PR #14), merged as `ce49836`; CI `45196106055` (head) and `45197015596` (merge) green; window guard, `14Z` slot, CRLF-safe tests.
**Production deployment:** Vercel succeeded for `e159fba` and `251c246`; homepage, maths page, and `/api/health` re-verified on 2026-11-22.
**Scheduled execution:** two runs near `14:26Z` skipped; guard repaired; no send-window run or delivery yet. Schedule reliability remains unproven.
**Operational activation:** **not approved**. The next safe step is the Neon read-only role verification and `npm run report:preflight -- --live` gate above.
