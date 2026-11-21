# MECE execution plan — monitoring activation and publication

**Repository:** `C:\Users\hourm\Desktop\MP LIBRARY`
**Execution branch:** `exec/monitoring-activation`
**Baseline:** `754fd2ae668f1e7cd7c065551693a8211efb8ff8` (`origin/main`, PR #2 merged)
**Plan date:** 2026-11-21
**Status:** wave 1 complete; wave 2 (operational activation) in progress.

## Objective

Carry the monitoring work from the merged code milestone to a truthful, reviewable publication package. Production activation is allowed only after tests, security checks, configuration verification, and a final deployment review. External configuration that requires owner credentials is explicitly out of scope for automated execution.

## MECE rules

- Each cell owns a distinct output and a distinct set of files.
- Cells are executed one at a time, in order; no overlapping edits or commands are run concurrently.
- A cell cannot silently consume another cell's unfinished output. Dependencies are explicit.
- No cell may print, commit, transmit, or invent a secret.
- No cell may merge to `main`, deploy, modify production settings, change database permissions, or disable Bot Protection.
- The untracked file `error'` is preserved exactly and is never staged.
- Any failed gate blocks downstream publication; the failure is recorded rather than hidden.

## Cell map

| Cell | Scope | Owned files / outputs | Depends on | Exit gate |
|---|---|---|---|---|
| `00-baseline` | Confirm branch, commit, status, local toolchain, and preserve the untracked file | `.mece/cells/00-baseline/REPORT.md` | none | Branch is dedicated and based on `origin/main`; only `error'` is untracked |
| `10-docs` | Reconcile project and monitoring documentation with the merged state and current evidence | `README.md`, `docs/monitoring/README.md`, `docs/monitoring/MP_LIBRARY_AUDIT_REPORT.md`, `docs/monitoring/SETUP_AND_RECOVERY.md`, `.mece/cells/10-docs/REPORT.md` | `00-baseline` | No stale claim that the PR is unmerged or that the cron is inactive; no false activation claim |
| `20-external-readiness` | Verify GitHub/Vercel/Neon/Apps Script readiness without secrets; produce exact owner actions | `.mece/cells/20-external-readiness/REPORT.md` | `00-baseline` | Every external dependency is classified as verified, blocked, or unknown with evidence |
| `30-validation` | Run tests, lint, typecheck, build, workflow guardrails, and secret/diff checks | `.mece/cells/30-validation/REPORT.md` | `10-docs` | All required local checks pass; no secret or unintended file in the diff |
| `40-publication-package` | Commit owned files, push the execution branch, open a PR, record CI and review state | `.mece/cells/40-publication-package/REPORT.md` | `10-docs`, `30-validation` | Commit and PR exist; PR is not merged while external configuration gate is blocked |
| `50-synthesis` | Consolidate evidence, blockers, and the final publication decision | `.mece/cells/50-synthesis/REPORT.md`, `.mece/SYNTHESIS.md` | all prior cells | Final report distinguishes code publication from operational activation |

## File ownership (non-overlap)

| File / area | Owner cell |
|---|---|
| `.mece/PLAN.md` | planning (this document) |
| `.mece/cells/00-baseline/**` | `00-baseline` |
| `README.md`, `docs/monitoring/README.md`, `docs/monitoring/MP_LIBRARY_AUDIT_REPORT.md`, `docs/monitoring/SETUP_AND_RECOVERY.md` | `10-docs` |
| `.mece/cells/20-external-readiness/**` | `20-external-readiness` |
| `.mece/cells/30-validation/**` | `30-validation` |
| `.mece/cells/40-publication-package/**` | `40-publication-package` |
| `.mece/cells/50-synthesis/**`, `.mece/SYNTHESIS.md` | `50-synthesis` |
| `scripts/**`, `tests/**`, `.github/**`, `app/**`, `lib/**` | no changes planned; any change requires a new cell and explicit justification |

## Publication gate

Production publication remains blocked until all of the following are true:

1. `npm test`, `npm run lint`, TypeScript, and `npm run build` pass on the exact commit.
2. Security checks pass: no secret in the diff, no new permission, read-only SQL guard intact, HMAC and Bot Protection untouched.
3. GitHub repository secrets and variables required by `.github/workflows/daily-report.yml` are present and verified by name only.
4. Neon read-only role `mp_library_monitor` is verified with `SELECT` only on `public.feedback` and `public.feedback_attempt`.
5. Apps Script receiver is deployed, its `REPORT_HMAC_SECRET` matches GitHub, and the dead-man trigger is verified in `Africa/Casablanca`.
6. A real test email and a subsequent scheduled-report delivery are confirmed.
7. A final deployment review is documented.

Current evidence already shows gates 3–6 are not met. Cell `40-publication-package` may create a PR, but it must not merge it. Cell `50-synthesis` must state the publication decision explicitly.

## Expected external blockers

- GitHub Actions secrets: 0; variables: 0 (as last verified).
- Neon read-only role and connection string: not verified locally.
- Apps Script deployment, script property, and trigger: not verifiable without Google account access.
- Vercel and UptimeRobot read-only tokens: not available locally.
- Bot Protection continues to challenge unauthenticated probes; it must not be disabled.
- Branch protection/rulesets may remain `UNKNOWN/BLOCKED` without `REPORT_ADMIN_TOKEN`.

## Execution record

Cell reports are written under `.mece/cells/<cell>/REPORT.md` and must include:

- commands actually run;
- files changed;
- test or inspection evidence;
- what remains blocked;
- the next safe action.

The final decision and owner instructions belong in `.mece/SYNTHESIS.md`.

---

# Wave 2 — operational activation

**Plan date:** 2026-11-21
**Status:** wave defined; execution starts with cell 60.
**Baseline:** `9c3e8f61eb0d74a4998a6ce4f13066fa79cf5d38` on `exec/monitoring-activation`.

## Objective

Reduce the distance between the merged monitoring code and a verified operational report without inventing credentials or claiming external actions. This wave adds a read-only preflight that the owner can run before dispatching the workflow, records the exact human steps, and re-validates the branch. It does **not** create external resources and does **not** merge to `main`.

## Wave 2 cell map

| Cell | Scope | Owned files / outputs | Depends on | Exit gate |
|---|---|---|---|---|
| `60-activation-baseline` | Re-verify branch, PR #10, secrets/variables, workflow runs, and local credential/tool presence | `.mece/cells/60-activation-baseline/REPORT.md` | wave 1 | Every claim is backed by current evidence; no secret value read or printed |
| `70-activation-preflight` | Add a read-only preflight for credential presence/shape and the live Neon role probe; document it | `scripts/report/preflight.ts`, `tests/monitoring/preflight.test.ts`, `package.json`, `docs/monitoring/SETUP_AND_RECOVERY.md`, `.mece/cells/70-activation-preflight/REPORT.md` | `60-activation-baseline` | Preflight fails closed, never prints a value, and is covered by tests; documentation matches behavior |
| `80-owner-handoff` | Record the exact human steps, prerequisites, and verification evidence still required | `.mece/cells/80-owner-handoff/REPORT.md` | `70-activation-preflight` | Each blocked dependency has one owner action and one observable proof |
| `90-activation-validation` | Run tests, lint, TypeScript, build, audit, whitespace, and secret scans on the exact commit | `.mece/cells/90-activation-validation/REPORT.md` | `70-activation-preflight` | All required checks pass; no secret or unintended file in the diff |
| `95-activation-synthesis` | Update the decision, commit, push, refresh PR #10, and record CI | `.mece/cells/95-activation-synthesis/REPORT.md`, `.mece/SYNTHESIS.md` | `80-owner-handoff`, `90-activation-validation` | PR #10 reflects the wave; merge remains withheld while activation is blocked |

## Wave 2 file ownership (non-overlap)

| File / area | Owner cell |
|---|---|
| `.mece/cells/60-activation-baseline/**` | `60-activation-baseline` |
| `scripts/report/preflight.ts`, `tests/monitoring/preflight.test.ts`, `package.json`, `docs/monitoring/SETUP_AND_RECOVERY.md` | `70-activation-preflight` |
| `.mece/cells/80-owner-handoff/**` | `80-owner-handoff` |
| `.mece/cells/90-activation-validation/**` | `90-activation-validation` |
| `.mece/cells/95-activation-synthesis/**`, `.mece/SYNTHESIS.md` | `95-activation-synthesis` |
| `.mece/PLAN.md` | planning (this document) |

## Wave 2 rules

- The preflight must never print, log, or persist a credential value.
- The live probe may only execute the existing constant `SELECT` statements.
- No workflow, permission, database, Vercel, Apps Script, or UptimeRobot setting may be changed by this wave.
- The untracked file `error'` stays untouched and unstaged.
- A blocked external dependency is recorded as blocked; it is never described as configured.
