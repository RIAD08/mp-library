# Final publication report — MP Library

**Date:** 2026-11-21 (initial); evidence updated 2026-11-22
**Repository:** `RIAD08/mp-library` (private)
**Production:** https://mp-library-riad08.vercel.app/
**Execution branch:** `exec/final-publication-record`; addendum on `exec/schedule-evidence`
**Published merges:** `e159fba1677c250f09b08ddf5ca2cfbe89e24ee7` (PR #10), `251c24617bdb07a1185018f9d2b8dbbda7c22895` (PR #11)
**Last evidence update:** 2026-11-22, after checking the second day of scheduled execution

## 1. Initial state

| Item | Verified state |
|---|---|
| Branch | `exec/monitoring-activation` at `da8a112` |
| PR #10 | open, draft, mergeable/clean, head `da8a112` |
| GitHub secrets / variables | `0` / `0` |
| Daily workflow | active, `0` runs at audit start; one off-slot scheduled run later skipped by design, and no send-hour run on 2026-11-22 (§12) |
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
| `.mece/SYNTHESIS.md`, `.mece/FINAL-PUBLICATION-REPORT.md` (PR #11) | Post-merge publication evidence |

No application, API, workflow, permission, database, or production setting was changed. PR #11 and this addendum change documentation only.

## 3. Commits

| Commit | Message | CI |
|---|---|---|
| `b38645c` | `feat(monitoring): add read-only activation preflight` | `44900545521` success |
| `da8a112` | `docs(mece): record activation preflight and NO-GO decision` | `44900694813` success |
| `1a18bc7` | `fix(monitoring): reject placeholder credentials in preflight` | `44901833934` success |
| `082870d` | `docs(mece): finalize validation evidence before publication` | `44901977709` success |
| `e159fba` | Merge PR #10 into `main` | `44902133962` success |
| `0d1f7ff` | `docs(mece): record final publication and deployment evidence` | `44936747544` success |
| `251c246` | Merge PR #11 into `main` | `44936844354` success |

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
| Reviews | 0 recorded |
| Checks | CI `Lint, types, tests, build` success; branch-protection/required-check settings unreadable (`403`) |
| Production impact | documentation, MECE, read-only preflight, tests, one npm script; no application route, API, workflow, or dependency change |

### Follow-up record PR

| Item | Value |
|---|---|
| PR | #11 — https://github.com/RIAD08/mp-library/pull/11 |
| State | **MERGED** |
| Merged at | 2026-11-21T18:40:52Z |
| Head | `0d1f7ffda854a1fe9f71bfc4cb8c3669f1f75223` |
| Merge commit | `251c24617bdb07a1185018f9d2b8dbbda7c22895` |
| Files | 2 documentation files |
| Reviews | 0 recorded |
| Production impact | documentation only |
| CI on head | `44936747544` success |
| CI on merge | `44936844354` success |
| Vercel for merge | `Vercel - mp-library=success`, `Vercel - mp-library-b1hq=success` |

## 5. Tests and exact results

| Check | Command | Result |
|---|---|---|
| Full suite | `npm.cmd test` | **384/384 pass**, 78 suites, exit `0` |
| Preflight only | `node --test tests/monitoring/preflight.test.ts` | **28/28 pass**, 7 suites |
| Security subset | sign + apps-script + neon + guardrails | **98/98 pass**, 15 suites |
| Lint | `npm.cmd run lint` | exit `0` |
| TypeScript | `tsc --noEmit` | exit `0` |
| Build | `npm.cmd run build` | exit `0`; 11 app routes in the route table; 13 static pages generated; `/api/health` dynamic |
| Dry-run report | `node scripts/report/index.ts --dry-run` | exit `0`; status `BLOCKED`; 8 sections / 25 checks; no delivery |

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
| CI (PR #11 head `0d1f7ff`) | **DONE** — run `44936747544` success |
| CI (`main` merge `251c246`) | **DONE** — run `44936844354` success |
| Daily report (scheduled `44914240056`) | **OBSERVED / NO DELIVERY** — `success` because the script skipped before collection (`report.skip`, `outside_local_hour`, local hour `14`, expected `7`) |
| Real test email | **BLOCKED** — no webhook/HMAC |
| Scheduled 07:00 report (2026-11-22) | **BLOCKED / NOT OBSERVED** — no workflow run at `06:00Z` or `07:00Z`; total scheduled runs remains `1` |
| GitHub schedule reliability | **BLOCKED / UNPROVEN** — only one scheduled run, at an off-slot time; no send-hour run observed |

Observed log line (no secrets):

```json
{"ts":"2026-11-21T14:30:25.843Z","level":"info","event":"report.skip","reason":"outside_local_hour","local_hour":14,"expected_hour":7,"local_date":"2026-11-21"}
```

The run produced no report artifact and sent no email. GitHub recorded it as `event=schedule` at `14:30Z`, outside the two configured `06:00`/`07:00Z` slots; the available data does not establish why it was triggered then. The runtime guard is what matters: it skipped before any collector ran.

Morocco has observed permanent UTC+0 since 2026-09-20, so `07:00Z` is `07:00 Africa/Casablanca`; the `06:00Z` cron occurrence is expected to skip through the same guard. The workflow comment still describes the historical UTC+1/Ramadan rule; the runtime guard reads `Africa/Casablanca` directly, so this is a comment-only inconsistency. The workflow is active with `0` secrets and `0` variables, so a run at the send hour would collect a `BLOCKED` report, write artifacts, and exit `2` with `report.delivery_not_configured` rather than sending.

Checked again at `2026-11-22T13:01Z`: total scheduled runs was still `1`. No run appeared at `06:00Z` or `07:00Z` on 2026-11-22. GitHub's public status API showed no active Actions incident on 2026-11-21 or 2026-11-22 (the last Actions incident was 2026-11-16 and was resolved). The cause of the missed slots is therefore not established. Do not treat the cron as operational until a send-hour run is observed.

## 13. Merge status

**DONE.** PR #10 merged with a normal merge commit `e159fba`; PR #11 merged with a normal merge commit `251c246`. No force push or history rewrite. At the time of this audit, `origin/main` was `251c246`.

## 14. Deployment status and production URL

**DONE.** Vercel reported `success` for `e159fba` and for `251c246` on both projects. Through the owner’s normal browser session (not a protection bypass), re-verified on 2026-11-22:

- homepage rendered the expected CPGE Library content;
- maths page rendered;
- `/api/health` returned `{"status":"ok"}`.

Production URL: https://mp-library-riad08.vercel.app/

The Vercel dashboard session itself is logged out and no `VERCEL_TOKEN` exists, so the dashboard could not be inspected. Deployment success is evidenced by the commit statuses, and production behavior by the browser checks above.

## 15. Remaining blockers

1. Neon read-only role and connection string not created/verified.
2. Vercel Viewer token not created.
3. UptimeRobot read-only key not created; monitors not verified.
4. Shared HMAC secret not generated/configured.
5. Apps Script receiver not deployed; dead-man trigger absent.
6. GitHub secrets/variables all absent.
7. No real test email. One scheduled run was observed but skipped outside the send hour, so scheduled delivery remains unproven.
8. Branch protection/rulesets and secret scanning could not be read (`403`/`404`).
9. GitHub Actions schedule reliability is unproven: no run occurred at `06:00Z` or `07:00Z` on 2026-11-22, and the only scheduled run was off-slot and skipped. No active GitHub Actions incident explained it.

## 16. Exact human actions still required

1. Create `mp_library_monitor` with `CONNECT`, `USAGE`, and `SELECT` only on `public.feedback` and `public.feedback_attempt`.
2. Export `NEON_READONLY_DATABASE_URL` privately and run `npm run report:preflight -- --live`; require exit `0`.
3. Create a Vercel Viewer token and a UptimeRobot read-only key.
4. Generate a 64-hex HMAC secret.
5. Deploy `docs/monitoring/apps-script/Code.gs` with `REPORT_HMAC_SECRET`, `/exec` access, and the `checkDailyReport` trigger in `Africa/Casablanca`.
6. Add the six required GitHub secrets.
7. Re-run `npm run report:preflight -- --live`, then dispatch the workflow in `test` mode.
8. Confirm one real email, then confirm the next scheduled 07:00 `Africa/Casablanca` report (`07:00Z` while Morocco remains UTC+0).
9. If no send-hour run appears, treat the GitHub cron as unreliable: add off-peak/redundant slots (for example `5,35 6,7 * * *`) or an external trigger, then verify an actual send-hour run. Do not count a green skipped run as delivery evidence.

## 17. Residual risks

- Monitoring is **not operational**. Until `REPORT_WEBHOOK_URL` and `REPORT_HMAC_SECRET` exist, a run in the 07:00 send hour exits `2` with `report.delivery_not_configured` after writing artifacts; runs outside that hour exit `0` with `report.skip`. A green skipped run is not delivery evidence.
- The 7 moderate development-only `minimatch` findings remain; Dependabot alert 1 is open (medium, development).
- Runner probes cannot distinguish Bot Protection `429` from an outage; UptimeRobot is the intended source of truth once configured.
- GitHub Actions schedule reliability is unproven. The only scheduled run was off-slot and skipped, and no run appeared at the configured `06:00Z`/`07:00Z` slots on 2026-11-22. GitHub's status API showed no active Actions incident. Until a send-hour run is observed, the cron is not operational.
- Branch protection and secret scanning are unreadable with current permissions, so their state is unknown, not confirmed absent.
- A real end-to-end delivery test remains the only proof that Apps Script, HMAC, and email work together.

## Publication summary

| Area | Status |
|---|---|
| Local implementation | **DONE** |
| Tests and validation | **DONE** |
| Security review | **DONE** |
| Official PR publication | **DONE** |
| Post-merge record publication | **DONE** — PR #11, merge `251c246` |
| Production deployment | **DONE** |
| Monitoring activation | **BLOCKED** — external credentials required |
| Scheduled delivery | **BLOCKED / UNPROVEN** — one off-slot schedule skipped; no `06:00Z`/`07:00Z` run on 2026-11-22; no email |

No secret value was read, printed, committed, or transmitted. No database write, permission change, Bot Protection bypass, force push, or destructive Git command was performed. The untracked `error'` file remains untouched.
