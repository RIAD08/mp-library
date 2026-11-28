# PHASE CCP 2025–2026 — PUBLICATION RESTRUCTURE REPORT

**Date:** 2026-11-28  
**Repo:** `C:\Users\hourm\Desktop\MP LIBRARY`  
**Base commit before restructure:** `6395a43` (main, origin/main)  
**Update 2026-11-28:** 2025 M1/M2 complete corrections published after ambiguity resolution.  
**Scope:** Restructure CCP public page to subject-based 2-document layout. No restart of CCP work.

## 1. Required structure (8 expected subject-level documents)

| Session | Subject | Énoncé complet | Corrigé complet |
|---:|---|---|---|
| 2025 | Mathématiques 1 | Official CCINP link (external) | Original MP Library PDF (1 file) |
| 2025 | Mathématiques 2 | Official CCINP link (external) | Original MP Library PDF (1 file) |
| 2026 | Mathématiques 1 | Official CCINP link (external) | Original MP Library PDF (1 file) |
| 2026 | Mathématiques 2 | Official CCINP link (external) | Original MP Library PDF (1 file) |

## 2. Actual availability

| Session | Subject | Énoncé complet | Corrigé complet | Status |
|---:|---|---|---|---|
| 2025 | Maths 1 | https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2025/MP/Maths1_2025.pdf?download=true | `/documents/ccp/2025/m1/CCP_2025_M1_Corrige_Complet.pdf` | **Available** |
| 2025 | Maths 2 | https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2025/MP/Maths%202_2025.pdf?download=true | `/documents/ccp/2025/m2/CCP_2025_M2_Corrige_Complet.pdf` | **Available** |
| 2026 | Maths 1 | https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2026/MP/2026_MP1M1.pdf?download=true | `/documents/ccp/2026/m1/CCP_2026_M1_Corrige_Complet.pdf` (11 pp, 302,400 B) | **Available** |
| 2026 | Maths 2 | https://www.concours-commun-inp.fr/_resource/annales%20%C3%A9crits/2026/MP/2026_MP3M2.pdf?download=true | `/documents/ccp/2026/m2/CCP_2026_M2_Corrige_Complet.pdf` (8 pp, 906,984 B) | **Available** |

**Published now:** 4 official statement links + 4 complete original correction PDFs = 8 subject-level resources visible. 0 corrections excluded by scientific gate (2025 M1 Q11b and 2025 M2 Q23/Q24/Q13/Q21 resolved by source layout extraction + mathematical verification; limits documented).

## 3. Exclusions (scientific/legal gates)

| Document | Gate | Reason |
|---|---|---|
| 2025 M1 Énoncé hosted PDF | Legal | CCINP reproduction rights reserved; no express redistribution authorization documented. External official link provided. |
| 2025 M2 Énoncé hosted PDF | Legal | Same. |
| 2026 M1 Énoncé hosted PDF | Legal | Same. |
| 2026 M2 Énoncé hosted PDF | Legal | Same. |
| 2025 M1 Corrigé complet | Scientific (resolved) | Q11b resolved: layout p8 confirms 2/π, floor(x)-1, bounds 1..x, sin(2πt); absolute-value bars inferred by mathematical consistency ($\int_k^{k+1}|\sin(2\pi t)|dt=2/\pi$). Published with documented limitation. |
| 2025 M2 Corrigé complet | Scientific (resolved) | Q23/Q24 confirmed by pdftotext layout p43 (Q23: 1 at (2,1), rest 0; Q24: diag(alpha,0,...,0), alpha!=0). Q13 Y=rg(M) confirmed. Q21 convention noted (not an error). Published with documented limitation. |

## 4. UI/structure changes

- Public CCP page now shows **only 2 documents per subject**: Énoncé complet + Corrigé complet.
- Individual exercise/problem PDF links removed from public page.
- Per-exercise PDFs previously in `public/documents/ccp/...` moved to `PHASE_CCP_2025_2026_QA_ARTIFACTS/published-pdfs-archive/...` (internal QA artifacts; not deleted).
- 2026 complete correction PDFs remain in public and linked.
- Page remains simple, responsive, consistent with MP Library design.

## 5. Data/file preservation

- No source files deleted. No existing correction/source materials overwritten.
- No database/config/credentials/env changes.
- No unrelated concours sections modified.
- Existing individual exercise PDFs preserved as internal artifacts (moved out of public).

## 6. Tests

| Check | Result |
|---|---|
| `npm run lint` | PASS |
| `npm run build` | PASS (Next.js 16.4.5, `/ccp-enonces-corriges` static) |
| `npm test` | PASS (388 tests, 79 suites, 0 fail) |
| `npx tsc --noEmit` | PASS (prior run) |

## 7. Deployment

- Staged only explicitly relevant files (no `git add .`/`-A`).
- Commit/push: pending in this step (see final message for hash/status).
- Production verification: pending after push.

## 8. Remaining work

1. Resolve 2025 M1 Q11b and 2025 M2 Q23/Q24/Q13/Q21 by human visual source confirmation; then publish their complete corrections.
2. Human visual QA of 2026 M1/M2 complete PDFs.
3. If CCINP express redistribution authorization obtained, replace external statement links with hosted PDFs with documented evidence.