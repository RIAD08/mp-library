# Cell 70 — Activation preflight

**Status:** PASS
**Date:** 2026-11-21
**Owner:** execution agent

## Objective

Give the owner a safe way to prove that activation credentials are present, well-formed, and genuinely read-only **before** dispatching the workflow. The tool must work without `psql` and must never print, log, or persist a secret value.

## Why this is needed

- The repository has no `psql`, so the Neon role could not be verified locally.
- GitHub exposes secret **names** but never values, so presence alone is not enough.
- A report run can finish with `BLOCKED` sources and still exit `0`; without a fail-closed preflight, a misconfigured role could look like a successful activation.
- The existing runtime collector already proves the role, but only after a run has started and potentially sent an email.

## Deliverables

| File | Change |
|---|---|
| `scripts/report/preflight.ts` | New read-only evaluator and CLI (`--live`, `--json`, `--help`) |
| `tests/monitoring/preflight.test.ts` | New tests: 24 cases across 6 suites |
| `package.json` | Added `report:preflight` script |
| `docs/monitoring/SETUP_AND_RECOVERY.md` | Added §9.0 preflight and inserted it into the activation checklist |

## Behaviour

| Check | Required | Fail condition |
|---|---|---|
| `VERCEL_TOKEN` | yes | absent, shorter than 8 chars, or contains whitespace |
| `UPTIMEROBOT_API_KEY` | yes | same |
| `NEON_READONLY_DATABASE_URL` | yes | unparsable, non-PostgreSQL protocol, no role, no password, no host, role `postgres` or `*_owner` |
| `NEON_API_KEY` | no | absent → `WARNING` only |
| `REPORT_WEBHOOK_URL` | yes | non-HTTPS, `/dev` URL, or unparsable |
| `REPORT_HMAC_SECRET` | yes | shorter than 32 chars |
| HMAC round-trip | yes | sign/verify self-test fails |
| `REPORT_TO_EMAIL`, `REPORT_TARGET_URL` | no | malformed → `WARNING` |
| `REPORT_ADMIN_TOKEN` | no | absent is accepted |
| Neon live role + `SELECT 1` (`--live`) | yes when run | role not provably SELECT-only, credentials refused, or database unreachable |

Exit codes: `0` ready (warnings allowed), `2` not ready, `1` internal error.

## Security properties

- No detail string contains a credential. Tests assert that five distinctive fake values never appear in the text or JSON output.
- `--live` reuses `collectNeon`, so it can only send the existing constant `SELECT` statements; the static guard still rejects writes.
- No email is sent, no webhook POST is made, and no file is written.
- The live probe fails closed: a missing/unreadable role check blocks activation.
- Owner-role detection refuses `postgres` and any role ending in `owner`, which covers Neon's default `neondb_owner`.

## Evidence

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --test "tests/monitoring/preflight.test.ts"
```

Result: **24 tests, 24 pass, 0 fail**, 6 suites, exit `0`.

```powershell
node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/report/preflight.ts
```

Result with the current empty environment: `NON PRÊT — 6 point(s) bloquant(s), 1 avertissement(s)`, exit `2`. This matches the independently verified 0/0 GitHub configuration and the absence of local credentials.

## What remains blocked

The preflight proves configuration shape and, with `--live`, the Neon role. It cannot prove that Apps Script accepts the HMAC or that an email arrives; a real `test` run remains mandatory.

## Next safe action

Cell 80: record the exact owner actions and the proof required for each.
