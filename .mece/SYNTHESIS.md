# Synthesis — monitoring activation and publication decision

**Date:** 2026-11-21
**Repository:** `RIAD08/mp-library`
**Execution branch:** `exec/monitoring-activation`
**Baseline:** `754fd2ae668f1e7cd7c065551693a8211efb8ff8` (PR #2 merged)
**Wave 2 activation-preflight commit:** `b38645c90775f313b082305608971f67315d55e2`, hardened in `1a18bc7`

## Decision

| Question | Answer |
|---|---|
| Is the monitoring code published? | **Yes** — PR #2 merged in `754fd2a` |
| Is the merged code validated? | **Yes** — 384 tests, lint, TypeScript, and build pass |
| Is an activation preflight available? | **Yes** — `b38645c`, read-only and fail-closed |
| Is the documentation package ready for review? | **Yes** — draft PR #10 |
| Is the documentation package merged? | **No** — deliberately held as draft |
| Is monitoring operationally active? | **No** |
| Is production activation approved? | **NO-GO** — external configuration and delivery evidence are missing |

The code milestone is complete. Operational monitoring is not. No email delivery, Neon role, Apps Script deployment, dead-man trigger, or scheduled report has been verified.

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
| `npm run build` | exit 0; 13 routes; `/api/health` dynamic |
| `git diff --check` | exit 0 |
| Secret-like pattern scan of the diff | only deliberate fake fixtures in existing tests |
| `npm audit --omit=dev` | 0 vulnerabilities |
| `npm audit` (full) | 7 moderate, development-only `typescript-eslint`/`minimatch` chain |
| PR #10 CI at `b38645c` / `da8a112` / `1a18bc7` | `44900545521` / `44900694813` / `44901833934`: **success** |
| Local `main` | unchanged at `610b50a`; execution branch is based on `origin/main` |

The full-audit findings are development-only and are already represented by the open Dependabot alert for `minimatch` (medium, development scope). No automatic `npm audit fix` was run because it would change dependency resolution outside this documentation package.

## Draft PR #10

- URL: https://github.com/RIAD08/mp-library/pull/10
- State: **open**
- Draft: **yes**
- Mergeable: **yes / clean**
- Base: `754fd2a` (`main`)
- Head: `1a18bc7` (wave 2 preflight + placeholder hardening)
- CI: **success** (`44901833934`); earlier commits `b38645c`, `da8a112`, `9c3e8f6`, and `c2858f9` also passed

The PR must remain draft and unmerged until the external gate below is satisfied and reviewed. Merging documentation is not the same as activating monitoring, but it is still a production push and is therefore held behind the same authorization gate.

## External readiness

| Dependency | State | Evidence |
|---|---|---|
| GitHub secrets | **0** | GitHub API `total_count=0` |
| GitHub variables | **0** | GitHub API `total_count=0` |
| Workflow | **active** | GitHub API `state=active` |
| Neon read-only role | **not verified** | no local URL, no `psql` |
| Apps Script receiver | **not verified** | no `/exec` URL, no `clasp`, no Google session |
| Dead-man trigger | **not verified** | no Google Apps Script access |
| Vercel token | **absent** | no local environment variable |
| UptimeRobot key | **absent** | no local environment variable |
| Real email | **not confirmed** | no delivery evidence |
| Scheduled report | **not confirmed** | next run not observed |
| Site probes | **429 challenge** | `x-vercel-mitigated=challenge` |
| `/api/health` | **unknown** | same challenge |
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
8. **Scheduled delivery** — confirm the next 07:00 `Africa/Casablanca` run and one email without duplicate.
9. **Final review** — verify the external evidence, then decide whether to merge PR #10 and whether to enable `/api/health` monitoring.

## Immediate operational note

The daily workflow is active with **0 secrets and 0 variables**. Its next scheduled run will fail before sending. I did not disable it because that is a production setting change. If you want to avoid failed runs during activation, disable **Rapport quotidien MP Library** in the GitHub Actions UI; re-enable it after configuration.

## Security statement

No real secret value was read, printed, committed, or transmitted. The preflight tests use fake fixtures only. No credential was invented. No database write, permission change, deployment, or Bot Protection bypass was performed. The untracked file `error'` remains untouched.

## Publication report

**Code publication:** complete and deployed (`754fd2a`).
**Documentation publication:** prepared in draft PR #10; CI green; not merged.
**Activation preflight:** published to `exec/monitoring-activation` in `b38645c`; CI `44900545521` green; not merged.
**Operational activation:** **not approved**. The next safe step is the Neon read-only role verification and `npm run report:preflight -- --live` gate above.
