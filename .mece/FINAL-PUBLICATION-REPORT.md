# Final publication report — MP Library

**Date:** 2026-11-21 (initial); evidence updated 2026-11-23
**Repository:** `RIAD08/mp-library` (private)
**Production:** https://mp-library-riad08.vercel.app/
**Execution branches:** `exec/final-publication-record`, `exec/schedule-evidence`, `exec/build-count-fix`, `exec/record-final-merges`, `exec/schedule-guard-fix`
**Published merges:** `e159fba` (PR #10), `251c246` (PR #11), `ad586d0` (PR #12), `fdf2776` (PR #13)
**Last evidence update:** 2026-11-23, after a second off-slot scheduled run and the send-window repair

## 1. Initial state

| Item | Verified state |
|---|---|
| Branch | `exec/monitoring-activation` at `da8a112` |
| PR #10 | open, draft, mergeable/clean, head `da8a112` |
| GitHub secrets / variables | `0` / `0` |
| Daily workflow | active, `0` runs at audit start; two scheduled runs later fired near `14:26Z`, outside the configured send slots (§12) |
| Local credentials | none; `psql`, `clasp`, `gh`, `vercel` absent |
| External browser sessions | Vercel, Neon, UptimeRobot, Apps Script all logged out (re-checked 2026-11-23) |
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
| `.mece/SYNTHESIS.md`, `.mece/FINAL-PUBLICATION-REPORT.md` (PR #12, #13) | Scheduled-run evidence and build count correction |
| `scripts/report/time.ts` | Send guard is now a window (`hour >= 7`), not an exact-hour match |
| `scripts/report/index.ts` | Uses the window guard; skip reason `before_local_hour`, `earliest_hour` |
| `.github/workflows/daily-report.yml` | Cron `0 6,7,14 * * *`; `14Z` covers the observed dispatch window |
| `tests/monitoring/time.test.ts` | Window semantics, including 8/14/23 allowed and 0/6 rejected |
| `tests/monitoring/guardrails.test.ts` | Cron assertion updated; CRLF normalized in the file reader |
| `docs/monitoring/README.md`, `docs/monitoring/SETUP_AND_RECOVERY.md` | Schedule and guard documentation updated |

No application route, API, permission, database, or deployment setting was changed. PRs #11-#13 were documentation-only. PR #14 changes the monitoring guard, its tests, the workflow schedule, and monitoring docs; it does not touch the website or its data.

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
| `0805886` | `docs(mece): record scheduled-run miss and post-merge evidence` | `45025932774` success |
| `ad586d0` | Merge PR #12 into `main` | `45026070899` success |
| `cd1b3f3` | `docs(mece): correct build route count` | `45026332531` success |
| `fdf2776` | Merge PR #13 into `main` | `45026426474` success |
| `fea17df` | `fix(monitoring): send on first scheduled run after 07:00 local` | `45196106055` success |
| `83d66e9` | `docs(mece): reconcile merges and record the schedule repair` | `45196783510` success |
| `ce49836` | Merge PR #14 into `main` | `45197015596` success |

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

### Post-publication documentation merges

| PR | Content | Merge commit | CI on merge | Vercel |
|---|---|---|---|---|
| #12 | Scheduled-run miss and post-merge evidence | `ad586d0` | `45026070899` success | both projects `success` |
| #13 | Build route-count correction | `fdf2776` | `45026426474` success | both projects `success` |

Both were merged with a normal merge commit. Neither changed application code, API routes, workflows, permissions, database settings, or deployment configuration.

### Reconciliation and repair PR #14

| Item | Value |
|---|---|
| PR | #14 — https://github.com/RIAD08/mp-library/pull/14 |
| State at record snapshot | **MERGED** (normal merge) |
| Head | `fea17df84cd46deb35bb6e1409e28198d493962c` |
| Merge commit | `ce49836befcf1fbfdcc24f052566ae34c33c7b63` |
| CI on head / merge | `45196106055` / `45197015596` success |
| Vercel for merge | both projects `success` |
| Scope | monitoring send guard, workflow cron, three test files, monitoring docs, MECE record |
| Production impact | none on the website; changes when and whether the daily report runs |

**Stopping rule:** this report is current through `fdf2776` plus PR #14. Any later documentation-only merge is not individually enumerated; the operational status and blockers below remain authoritative until the external credentials are supplied and a send-hour run is observed.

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
| CI (PR #12 head `0805886`) | **DONE** — run `45025932774` success |
| CI (`main` merge `ad586d0`) | **DONE** — run `45026070899` success |
| CI (PR #13 head `cd1b3f3`) | **DONE** — run `45026332531` success |
| CI (`main` merge `fdf2776`) | **DONE** — run `45026426474` success |
| CI (PR #14 head `fea17df`) | **DONE** — run `45196106055` success |
| Daily report (scheduled `44914240056`) | **OBSERVED / NO DELIVERY** — `success` because the script skipped before collection (`report.skip`, `outside_local_hour`, local hour `14`, expected `7`) |
| Daily report (scheduled `45032844509`) | **OBSERVED / NO DELIVERY** — 2026-11-22T14:26:40Z, same off-slot skip; no artifact, no email |
| Real test email | **BLOCKED** — no webhook/HMAC |
| Scheduled send-hour report | **BLOCKED / NOT OBSERVED** — no run at `06:00Z`/`07:00Z` on 2026-11-22; still no run at 2026-11-23T14:33Z; total scheduled runs `2`, both near `14:26Z` |
| GitHub schedule reliability | **FAILED as configured** — two runs both fired 7.5-8.5 h late, so the exact-hour guard could never send. Guard and cron repaired in PR #14; send-hour behavior is unverified until the next scheduled run |

Observed log line (no secrets):

```json
{"ts":"2026-11-21T14:30:25.843Z","level":"info","event":"report.skip","reason":"outside_local_hour","local_hour":14,"expected_hour":7,"local_date":"2026-11-21"}
```

The run produced no report artifact and sent no email. GitHub recorded it as `event=schedule` at `14:30Z`, outside the configured `06:00`/`07:00Z` slots. A second run (`45032844509`, 2026-11-22T14:26:40Z) behaved the same way: `success`, skipped before collection, no artifact, no email. Both scheduled runs therefore started 7.5-8.5 hours after the requested times, which is inconsistent with a few-minutes delay; the exact cause is not established, but the observed behavior is consistent with GitHub's best-effort scheduler heavily delaying this repository.

Morocco has observed permanent UTC+0 since 2026-09-20, so `07:00Z` is `07:00 Africa/Casablanca`. With the old exact-hour guard, a delayed run always skipped and the daily report could never be sent. PR #14 replaces the guard with a window (`hour >= 7`) and adds a `14:00Z` cron slot; the receiver's permanent `daily:<date>` key keeps delivery to at most one email per local day. The workflow is active with `0` secrets and `0` variables, so a run inside the window still exits `2` with `report.delivery_not_configured` after writing artifacts instead of sending.

Checked at `2026-11-22T13:01Z`: total scheduled runs was `1`; no `06:00Z`/`07:00Z` run that day. Checked at `2026-11-23T14:33Z`: total scheduled runs was `2`, still none at `06:00Z`/`07:00Z`, and no 2026-11-23 run yet. GitHub's public status API showed no active Actions incident on 2026-11-21 or 2026-11-22 (the last Actions incident was 2026-11-16 and was resolved). Do not treat the cron as operational until a send-hour run is observed after the repair.

## 13. Merge status

**DONE.** PR #10 merged with a normal merge commit `e159fba`; PR #11 with `251c246`; PR #12 with `ad586d0`; PR #13 with `fdf2776`; PR #14 with `ce49836`. No force push or history rewrite. At the time this evidence was collected, `origin/main` was `fdf2776`; the PR #14 merge is `ce49836`, with main CI `45197015596` and both Vercel statuses green. PR #14 carries this record; any later documentation-only merge is not individually enumerated.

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
7. No real test email. Two scheduled runs were observed, both skipped before the send window, so scheduled delivery remains unproven.
8. Branch protection/rulesets and secret scanning could not be read (`403`/`404`).
9. GitHub Actions schedule is unreliable as configured: both scheduled runs fired near `14:26Z`, 7.5-8.5 h after the requested slots, and a run inside the send window has not yet been observed. The exact-hour guard and cron were repaired in PR #14; the repair is not yet proven by a scheduled run.

## 16. Exact human actions still required

1. Create `mp_library_monitor` with `CONNECT`, `USAGE`, and `SELECT` only on `public.feedback` and `public.feedback_attempt`.
2. Export `NEON_READONLY_DATABASE_URL` privately and run `npm run report:preflight -- --live`; require exit `0`.
3. Create a Vercel Viewer token and a UptimeRobot read-only key.
4. Generate a 64-hex HMAC secret.
5. Deploy `docs/monitoring/apps-script/Code.gs` with `REPORT_HMAC_SECRET`, `/exec` access, and the `checkDailyReport` trigger in `Africa/Casablanca`.
6. Add the six required GitHub secrets.
7. Re-run `npm run report:preflight -- --live`, then dispatch the workflow in `test` mode.
8. Confirm one real email.
9. After the secrets exist, confirm one scheduled run inside the send window (`hour >= 7` local) and exactly one daily email. With the observed GitHub delay, expect the send near `14:26Z` if the early slots slip again; the permanent `daily:<date>` key prevents a second email.
10. If no scheduled run appears for a whole day, add an external trigger (Apps Script `workflow_dispatch` with a fine-grained token) because GitHub cron alone is demonstrably unreliable here. Do not count a green skipped run as delivery evidence.

## 17. Residual risks

- Monitoring is **not operational**. Until `REPORT_WEBHOOK_URL` and `REPORT_HMAC_SECRET` exist, a run inside the send window exits `2` with `report.delivery_not_configured` after writing artifacts; runs before 07:00 local exit `0` with `report.skip`. A green skipped run is not delivery evidence.
- The repaired window means a delayed report can arrive hours after 07:00 local. That is a deliberate trade-off: a late report beats a report that is never sent.
- The 7 moderate development-only `minimatch` findings remain; Dependabot alert 1 is open (medium, development).
- Runner probes cannot distinguish Bot Protection `429` from an outage; UptimeRobot is the intended source of truth once configured.
- GitHub Actions scheduled runs fired 7.5-8.5 h late twice, and no 2026-11-23 run appeared by `14:33Z`. The cause is not established and an external trigger may be required.
- Branch protection and secret scanning are unreadable with current permissions, so their state is unknown, not confirmed absent.
- A real end-to-end delivery test remains the only proof that Apps Script, HMAC, and email work together.

## Publication summary

| Area | Status |
|---|---|
| Local implementation | **DONE** |
| Tests and validation | **DONE** |
| Security review | **DONE** |
| Official PR publication | **DONE** |
| Post-merge record publication | **DONE** — PR #11 `251c246`, PR #12 `ad586d0`, PR #13 `fdf2776`, PR #14 `ce49836` |
| Production deployment | **DONE** |
| Schedule guard repair | **DONE** — code and tests pass; merged normally in PR #14 (`ce49836`) |
| Monitoring activation | **BLOCKED** — external credentials required |
| Scheduled delivery | **BLOCKED / UNPROVEN** — two off-slot runs skipped; guard repaired; no send-window run or email yet |

No secret value was read, printed, committed, or transmitted. No database write, permission change, Bot Protection bypass, force push, or destructive Git command was performed. The untracked `error'` file remains untouched.
