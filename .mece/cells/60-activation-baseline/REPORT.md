# Cell 60 — Activation baseline

**Status:** PASS for inspection; activation still BLOCKED externally
**Date:** 2026-11-21
**Owner:** execution agent

## Objective

Re-establish the exact starting point for the activation wave before changing anything: branch, commit, pull request, GitHub configuration, workflow history, local credentials, and external reachability.

## Evidence

| Check | Source | Result |
|---|---|---|
| Branch | `git status --short --branch` | `exec/monitoring-activation`, clean except untracked `error'` |
| HEAD | `git rev-parse HEAD` | `9c3e8f61eb0d74a4998a6ce4f13066fa79cf5d38` |
| Remote branch | `git rev-parse origin/exec/monitoring-activation` | `9c3e8f61eb0d74a4998a6ce4f13066fa79cf5d38` |
| `origin/main` | `git rev-parse origin/main` | `754fd2ae668f1e7cd7c065551693a8211efb8ff8` |
| Untracked | `git ls-files --others --exclude-standard` | `error'` only |
| PR #10 | GitHub API | `state=open`, `draft=true`, `merged=false`, head `9c3e8f6` |
| Repository secrets | GitHub API `/actions/secrets` | `total_count=0` |
| Repository variables | GitHub API `/actions/variables` | `total_count=0` |
| Daily workflow | GitHub API `/actions/workflows/daily-report.yml` | `state=active` |
| Daily workflow runs | GitHub API `/runs?per_page=5` | `total_count=0` |
| Local credential-like env names | `Get-ChildItem Env:` filtered | none present |
| Local CLIs | `Get-Command` | `psql`, `clasp`, `gh`, `vercel` all absent |
| Site root | `curl.exe` | HTTP `429` (Bot Protection challenge) |
| `/api/health` | `curl.exe` | HTTP `429` (Bot Protection challenge) |
| Commit statuses for head | GitHub API | `Vercel - mp-library=success`, `Vercel - mp-library-b1hq=success` |
| Check runs for head | GitHub API | `Lint, types, tests, build=success`, `Vercel Preview Comments=success` |

## Classification

| Dependency | Status | Why |
|---|---|---|
| GitHub secrets/variables | **BLOCKED** | Verified absent (0/0); owner/admin write access required |
| Neon read-only role | **BLOCKED** | No `NEON_READONLY_DATABASE_URL`; no `psql`; no confirmed console session |
| Apps Script receiver | **BLOCKED** | No deployment URL and no Google session/`clasp` |
| Vercel read-only token | **BLOCKED** | No `VERCEL_TOKEN` locally or as a secret |
| UptimeRobot read-only key | **BLOCKED** | No key locally or as a secret |
| Real email delivery | **BLOCKED** | No webhook and no HMAC secret configured |
| Scheduled report | **BLOCKED** | Workflow has never run (`total_count=0`) |
| Runtime site health | **UNKNOWN** | Bot Protection returns `429`; it was not bypassed or disabled |

## Commands actually run

```powershell
git status --short --branch
git rev-parse HEAD origin/exec/monitoring-activation origin/main
git ls-files --others --exclude-standard
# GitHub REST API with the existing git credential (names and states only)
# curl.exe -s -o NUL -w "%{http_code}" https://mp-library-riad08.vercel.app/
# curl.exe -s -o NUL -w "%{http_code}" https://mp-library-riad08.vercel.app/api/health
```

## What remains blocked

Every activation dependency that needs an owner credential. No external setting was changed in this cell.

## Next safe action

Run cell 70: add a read-only preflight so the owner can verify configuration and the Neon role without `psql` and without printing a secret.
