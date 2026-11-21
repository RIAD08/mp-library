# Final publication report — MP Library

**Date:** 2026-11-21
**Repository:** `RIAD08/mp-library` (private)
**Production:** https://mp-library-riad08.vercel.app/
**Execution branch:** `exec/final-publication-record`
**Published merge:** `e159fba1677c250f09b08ddf5ca2cfbe89e24ee7`

## 1. Initial state

| Item | Verified state |
|---|---|
| Branch | `exec/monitoring-activation` at `da8a112` |
| PR #10 | open, draft, mergeable/clean, head `da8a112` |
| GitHub secrets / variables | `0` / `0` |
| Daily workflow | active, `0` runs |
| Local credentials | none; `psql`, `clasp`, `gh`, `vercel` absent |
| External browser sessions | Vercel, Neon, UptimeRobot, Apps Script all logged out |
| Production probes | `429` Bot Protection on `/`, `/robots.txt`, `/sitemap.xml`, `/api/health` |
| Untracked file | `error'` present (402 bytes) |

## 2. Changes made

| File | Change |
|---|---|
| `scripts/report/preflight.ts` | New read-only activation preflight (`--live`, `--json`) |
| `tests/monitoring/preflight.test.ts` | 28 tests, including placeholder rejection and secret-output assertions |
| `package.json` | Added `report:preflight` script; no dependency change |
| `docs/monitoring/SETUP_AND_RECOVERY.md` | Added §9.0 preflight gate and checklist entry |
| `.mece/PLAN.md` | Wave-2 activation cell map |
| `.mece/SYNTHESIS.md` | Decision, evidence, and post-merge status |
| `.mece/cells/00-…/REPORT.md` through `.mece/cells/95-…/REPORT.md` | MECE evidence |
| `.mece/FINAL-PUBLICATION-REPORT.md` | This report |

No application, API, workflow, permission, database, or production setting was changed.

## 3. Commits

| Commit | Message | CI |
|---|---|---|
| `b38645c` | `feat(monitoring): add read-only activation preflight` | `44900545521` success |
| `da8a112` | `docs(mece): record activation preflight and NO-GO decision` | `44900694813` success |
| `1a18bc7` | `fix(monitoring): reject placeholder credentials in preflight` | `44901833934` success |
| `082870d` | `docs(mece): finalize validation evidence before publication` | `44901977709` success |
| `e159fba` | Merge PR #10 into `main` | `44902133962` success |

## 4. PR status

| Item | Value |
|---|---|
| PR | #10 — https://github.com/RIAD08/mp-library/pull/10 |
| State | **MERGED** |
| Merged at | 2026-11-21T12:05:00Z |
| Head | `082870d307eef402cd03369a4b96536938a53039` |
| Merge commit | `e159fba1677c250f09b08ddf5ca2cfbe89e24ee7` |
| Merge method | normal merge commit, no force, no history rewrite |
| Files | 20 (docs, MECE, preflight, tests, one npm script) |

## 5. Tests and exact results

| Check | Command | Result |
|---|---|---|
| Full suite | `npm.cmd test` | **384/384 pass**, 78 suites, exit `0` |
| Preflight only | `node --test tests/monitoring/preflight.test.ts` | **28/28 pass**, 7 suites |
| Security subset | sign + apps-script + neon + guardrails | **98/98 pass**, 15 suites |
| Lint | `npm.cmd run lint` | exit `0` |
| TypeScript | `tsc --noEmit` | exit `0` |
| Build | `npm.cmd run build` | exit `0`; 13 routes; `/api/health` dynamic |
| Dry-run report | `node scripts/report/index.ts --dry-run` | exit `0`; 13 parts; status `BLOCKED`; no delivery |

## 6. Security audit

| Check | Status | Evidence |
|---|---|---|
| Production dependency audit | **DONE** | `npm audit --omit=dev`: 0 vulnerabilities |
| Full audit | **DONE** | 7 moderate, all development-only (`typescript-eslint` → `minimatch`); 0 high/critical |
| Secret scan | **DONE** | Only deliberate fake fixtures in existing tests (`ghp_tres_secret…`, `motdepasse`, `db.example`) |
| Credential URL scan | **DONE** | No real credential URL in source/docs |
| HMAC negative tests | **DONE** | Invalid signature, expired, replay, weak secret rejected |
| Apps Script receiver tests | **DONE** | HMAC, timestamp window, nonce cache, dedupe, dead-man behaviour |
| Neon guard tests | **DONE** | Write statements rejected; role check fails closed |
| Workflow guardrails | **DONE** | Read-only permissions, no job-level secrets, no deploy/destructive command |
| Privileged DB role in monitoring | **DONE** | Monitoring never reads `DATABASE_URL`; owner role not used |

## 7. Neon configuration status

**BLOCKED.** No `NEON_READONLY_DATABASE_URL`, no `psql`, no authenticated Neon console session. The read-only role and effective privileges were not verified. `report:preflight --live` was therefore not executed against Neon.

## 8. Vercel configuration status

| Item | Status | Evidence |
|---|---|---|
| Monitoring token configured | **BLOCKED** | No `VERCEL_TOKEN`; dashboard session logged out |
| Production deployment for merge | **DONE** | Commit status `Vercel - mp-library=success` for `e159fba` |
| Secondary project status | **DONE** | `Vercel - mp-library-b1hq=success` |
| Bot Protection | **DONE (unchanged)** | Still returns `429` to runner probes; not disabled or bypassed |

## 9. UptimeRobot status

**BLOCKED.** No `UPTIMEROBOT_API_KEY` and the dashboard session is logged out. Monitor coverage could not be configured or verified.

## 10. Apps Script status

**BLOCKED.** No Google session, no deployment URL, no `clasp`. HMAC receiver and dead-man trigger were not deployed or verified. No email was sent.

## 11. GitHub secrets and variables status

| Name | Present |
|---|---|
| `VERCEL_TOKEN` | no |
| `UPTIMEROBOT_API_KEY` | no |
| `NEON_READONLY_DATABASE_URL` | no |
| `NEON_API_KEY` | no |
| `REPORT_WEBHOOK_URL` | no |
| `REPORT_HMAC_SECRET` | no |
| `REPORT_ADMIN_TOKEN` | no |
| Repository variables | `0` |

API `total_count`: secrets `0`, variables `0`. No value was read or printed.

## 12. Workflow execution evidence

| Workflow | Status |
|---|---|
| CI (PR #10 head `082870d`) | **DONE** — run `44901977709` success |
| CI (`main` merge `e159fba`) | **DONE** — run `44902133962` success |
| Daily report | **BLOCKED** — workflow active, `0` runs, no secrets |
| Real test email | **BLOCKED** — no webhook/HMAC |
| Scheduled 07:00 report | **BLOCKED** — not observed |

## 13. Merge status

**DONE.** PR #10 merged with a normal merge commit `e159fba`; no force push or history rewrite. `origin/main` was fast-forwarded locally to `e159fba`.

## 14. Deployment status and production URL

**DONE.** Vercel reported `success` for `e159fba` on both projects. Through the owner’s normal browser session (not a protection bypass):

- homepage rendered the expected CPGE Library content;
- maths page rendered;
- `/api/health` returned `{"status":"ok"}`.

Production URL: https://mp-library-riad08.vercel.app/

## 15. Remaining blockers

1. Neon read-only role and connection string not created/verified.
2. Vercel Viewer token not created.
3. UptimeRobot read-only key not created; monitors not verified.
4. Shared HMAC secret not generated/configured.
5. Apps Script receiver not deployed; dead-man trigger absent.
6. GitHub secrets/variables all absent.
7. No real test email and no scheduled delivery observed.
8. Branch protection/rulesets and secret scanning could not be read (`403`/`404`).

## 16. Exact human actions still required

1. Create `mp_library_monitor` with `CONNECT`, `USAGE`, and `SELECT` only on `public.feedback` and `public.feedback_attempt`.
2. Export `NEON_READONLY_DATABASE_URL` privately and run `npm run report:preflight -- --live`; require exit `0`.
3. Create a Vercel Viewer token and a UptimeRobot read-only key.
4. Generate a 64-hex HMAC secret.
5. Deploy `docs/monitoring/apps-script/Code.gs` with `REPORT_HMAC_SECRET`, `/exec` access, and the `checkDailyReport` trigger in `Africa/Casablanca`.
6. Add the six required GitHub secrets.
7. Re-run `npm run report:preflight -- --live`, then dispatch the workflow in `test` mode.
8. Confirm one real email, then confirm the next scheduled 07:00 report.

## 17. Residual risks

- Monitoring is **not operational**; the active daily workflow will fail before delivery until configured.
- The 7 moderate development-only `minimatch` findings remain; Dependabot alert 1 is open (medium, development).
- Runner probes cannot distinguish Bot Protection `429` from an outage; UptimeRobot is the intended source of truth once configured.
- Branch protection and secret scanning are unreadable with current permissions, so their state is unknown, not confirmed absent.
- A real end-to-end delivery test remains the only proof that Apps Script, HMAC, and email work together.

## Publication summary

| Area | Status |
|---|---|
| Local implementation | **DONE** |
| Tests and validation | **DONE** |
| Security review | **DONE** |
| Official PR publication | **DONE** |
| Production deployment | **DONE** |
| Monitoring activation | **BLOCKED** — external credentials required |

No secret value was read, printed, committed, or transmitted. No database write, permission change, Bot Protection bypass, force push, or destructive Git command was performed. The untracked `error'` file remains untouched.
