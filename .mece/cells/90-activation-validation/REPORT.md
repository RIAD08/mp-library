# Cell 90 — Activation validation

**Status:** PASS for publication; activation still blocked externally
**Date:** 2026-11-21
**Owner:** execution agent

## Objective

Prove that the activation wave introduces no regression and no secret, using the same checks as CI plus a targeted security review of the new preflight.

## Commands and results

| Check | Command | Result |
|---|---|---|
| Tests | `npm.cmd test` | **380 tests, 380 pass, 0 fail**, 77 suites, exit `0` |
| Preflight tests only | `node --test "tests/monitoring/preflight.test.ts"` | **24 tests, 24 pass**, 6 suites, exit `0` |
| Lint | `npm.cmd run lint` | exit `0` |
| TypeScript | `node node_modules/typescript/bin/tsc --noEmit` | exit `0` |
| Build | `npm.cmd run build` | exit `0`; 13 routes; `/api/health` remains dynamic (`ƒ`) |
| Whitespace | `git diff --check` | exit `0` (only LF→CRLF warnings on Windows) |
| Production audit | `npm.cmd audit --omit=dev --audit-level=moderate` | `found 0 vulnerabilities`, exit `0` |
| Full audit | `npm.cmd audit --audit-level=moderate` | `7 moderate severity vulnerabilities`, exit `1` |
| Secret-token scan | regex scan of changed/new files | no GitHub, AWS, Google, `sk-`, or private-key pattern |
| Credential URL scan | non-test source/docs | none |

The test count moved from 356 to **380** (+24 preflight tests). No existing test changed or was removed.

## Full-audit finding (unchanged, development-only)

All 7 moderate findings are in the `typescript-eslint` → `@typescript-eslint/*` → `minimatch` development chain. Production dependencies are clean. `npm audit fix --force` was **not** run: it would change the ESLint toolchain outside this wave's scope and risk breaking lint. This is documented, not hidden.

## Security review of the new code

| Property | Evidence |
|---|---|
| No secret is printed | 2 tests assert five distinctive fake values never appear in text or JSON output |
| No network by default | `preflight()` only calls the collector when `--live` is passed |
| Read-only SQL only | `--live` reuses `collectNeon`, whose statements are constants and pass `assertReadOnlySql` |
| Fail closed | Missing/unreadable role, owner role, `postgres`, or write privilege → `BLOCKED`; no further SQL |
| No side effect | No file write, no email, no webhook POST |
| No new dependency | `package.json` only gains one script; no dependency change |

## Files changed

| File | Change |
|---|---|
| `scripts/report/preflight.ts` | new |
| `tests/monitoring/preflight.test.ts` | new |
| `package.json` | `report:preflight` script |
| `docs/monitoring/SETUP_AND_RECOVERY.md` | §9.0 preflight + checklist update |
| `.mece/PLAN.md` | wave 2 cell map |
| `.mece/cells/60-activation-baseline/REPORT.md` | new |
| `.mece/cells/70-activation-preflight/REPORT.md` | new |
| `.mece/cells/80-owner-handoff/REPORT.md` | new |

No application, API, workflow, permission, database, or deployment setting changed. `error'` remains untracked.

## What remains blocked

Every external activation dependency listed in cell 80. Local validation cannot substitute for credentials, an Apps Script deployment, a real email, or a scheduled run.
