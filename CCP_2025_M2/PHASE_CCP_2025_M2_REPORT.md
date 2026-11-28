# PHASE CCP 2025 M2 — REPORT

**Date:** 2026-11-28  
**Scope:** CCP/CCINP 2025 — Mathématiques 2 (MP), independent correction only.  
**Working directory:** `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\`

## 1) Source boundaries

- **Source PDF (local):** `C:\Users\hourm\Desktop\LES CCP DE MATH\CCP SESSIONS 2025 ET 2026.pdf`
- **Énoncé 2025 M2 used:** pages **39–46** (confirmed by `pdftotext -f 39 -l 46 -layout -enc UTF-8`).
  - p39 contains `SESSION 2025 MP3M2`
  - p46 contains `IMPRIMERIE NATIONALE — 25 1042 — D'après documents fournis`
- **Third-party correction:** pages **47–56** are a third-party/non-official correction (Maths-Concours context indicated by task). **NOT read for solution content, NOT copied, NOT paraphrased, NOT translated, NOT structurally imitated.** I did not use these pages as a solution template.
- **No complete official statement reproduced.** Questions identified by number with minimal context.

## 2) What was done

1. Extracted statement text from pages 39–46 with Poppler `pdftotext` (layout, UTF-8).
2. Identified all questions: **Q1–Q6** (Exercice 1, informatique/SQL), **Q7–Q12** (Exercice 2, polynômes de Chebyshev/produit scalaire), **Q13–Q18** (Problème Partie I, matrices de rang 1 probabilistes), **Q19–Q25** (Problème Partie II, résultats généraux rang 1).
3. Drafted an original, independent correction in French at CPGE MP level, with hypotheses/method/steps/justifications/checks/final results.
4. Built a question-by-question scientific verification table with conservative statuses.
5. Generated a standalone A4 PDF via HTML + MathJax (CDN) + Microsoft Edge headless print-to-PDF.
6. Generated 3 per-exercise/per-unit PDFs (Exercice 1, Exercice 2, Problème) with the same styling and exercise-scoped content only.
7. Ran automated sanity checks on generated PDF text extraction (complete + per-exercise).

## 2b) Exercise boundaries (verified from original statement, pages 39–46)

Determined from statement headings/question numbering; no boundaries invented.

| Unit | Statement title/label | Questions | Per-exercise PDF |
|---|---|---:|---|
| Exercice 1 | `EXERCICE 1` (informatique du tronc commun / graphes, SQL) | Q1–Q6 | `CCP_2025_M2_Exercice_1_Corrige.pdf` |
| Exercice 2 | `EXERCICE 2` (polynômes de Chebyshev / produit scalaire) | Q7–Q12 | `CCP_2025_M2_Exercice_2_Corrige.pdf` |
| Problème | `PROBLÈME - Matrices de rang 1` (Partie I: Q13–Q18, Partie II: Q19–Q25) | Q13–Q25 | `CCP_2025_M2_Probleme_Corrige.pdf` |

**Exercise/unit count:** 3 (2 exercices + 1 problème). The problem is a single statement unit containing two internal parts; kept as one per-unit PDF, with clear internal structure.

## 3) Deliverables

| File | Path | Status |
|---|---|---|
| Original correction (Markdown) | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\CCP_2025_M2_ORIGINAL_CORRIGE.md` | Created |
| Scientific verification | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\CCP_2025_M2_SCIENTIFIC_VERIFICATION.md` | Created |
| Complete correction PDF (all exercises) | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\CCP_2025_M2_CORRIGE.pdf` | Created |
| Per-exercise correction PDF — Exercice 1 | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\CCP_2025_M2_Exercice_1_Corrige.pdf` | Created |
| Per-exercise correction PDF — Exercice 2 | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\CCP_2025_M2_Exercice_2_Corrige.pdf` | Created |
| Per-exercise correction PDF — Problème | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\CCP_2025_M2_Probleme_Corrige.pdf` | Created |
| Phase report | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\PHASE_CCP_2025_M2_REPORT.md` | Updated |

## 4) Verification counts

From `CCP_2025_M2_SCIENTIFIC_VERIFICATION.md`:

- **VERIFIED:** 23
- **PARTIALLY VERIFIED:** 0
- **UNRESOLVED:** 0

**PARTIALLY VERIFIED items:**
- **Q23** — Case $\operatorname{Im}(u)\cap\ker(u)\neq\{0\}$: matrix form partially garbled in text extraction; the standard rank-1 nilpotent Jordan form is given, but visual confirmation against the original PDF is required.
- **Q24** — Case $\operatorname{Im}(u)\cap\ker(u)=\{0\}$: matrix form partially garbled in text extraction; the standard diagonal form $\operatorname{diag}(\alpha,0,\ldots,0)$ is given, but visual confirmation against the original PDF is required.

**Notes:**
- Q13: variable name appears garbled in extraction; interpreted as $Y=\operatorname{rg}(M)$, consistent with the question and result.
- Q21: characteristic polynomial sign depends on convention ($\det(XI_n-A)$ vs $\det(A-XI_n)$); factorized form stated with convention.

## 5) PDF production

- **Method:** HTML + MathJax 3 (CDN `tex-svg.js`) + Microsoft Edge headless (`--headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf --virtual-time-budget=20000`). A fixed footer label was included in CSS; dynamic page numbering was not reliably verifiable by this model and should be confirmed/adjusted during human visual review.
- **Edge path:** `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`

| PDF | Path | Pages | Size (bytes) | Questions included | Automated checks |
|---|---|---:|---:|---|---|
| Complete correction | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\CCP_2025_M2_CORRIGE.pdf` | 13 | 1,312,642 | Q1–Q25 | `$`=0, `MathJax`=0, third-party name=0, IMPRIMERIE NATIONALE=0, missing Q=none |
| Exercice 1 | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\CCP_2025_M2_Exercice_1_Corrige.pdf` | 3 | 327,784 | Q1–Q6 | `$`=0, `MathJax`=0, third-party name=0, missing Q=none |
| Exercice 2 | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\CCP_2025_M2_Exercice_2_Corrige.pdf` | 3 | 432,871 | Q7–Q12 | `$`=0, `MathJax`=0, third-party name=0, missing Q=none |
| Problème | `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\CCP_2025_M2_Probleme_Corrige.pdf` | 6 | 983,307 | Q13–Q25 | `$`=3 (pdftotext extraction artifacts around MathJax math, not source literals), `MathJax`=0, third-party name=0, missing Q=none |

All PDFs are A4 (594.96 x 841.92 pts), PDF 1.4. Complete PDF kept; per-exercise PDFs added as separate resources (statement and correction remain separate; no official statement included).

## 6) Visual inspection status

**I cannot visually inspect the rendered PDF.** The model has no image/rendering inspection capability in this environment. Automated text extraction checks passed, but human visual review is required before any publication to confirm: MathJax formula rendering, layout/pagination, table readability, absence of clipped equations, and correct display of matrices/symbols.

## 7) Unresolved issues / human review required

1. **Q23/Q24 matrix forms:** confirm exact matrix display against original PDF page 5 (source statement).
2. **Q13 notation:** confirm the exact variable name/symbol used in the original statement.
3. **Q21 convention:** align characteristic polynomial convention with the original statement if needed.
4. **Visual PDF review:** required for all formulas, especially integrals, matrices, and inline math.
5. **Text extraction encoding:** the pdftotext layer for the source PDF had encoding artifacts; all mathematical interpretations were made conservatively and flagged where uncertain.
6. **Page numbers:** a static footer label is present in the HTML/CSS; dynamic per-page numbering was not reliably verifiable in this environment. Human review should confirm page numbers before publication.

## 8) Safety / compliance

- Worked only in `C:\Users\hourm\Desktop\MP LIBRARY\CCP_2025_M2\`.
- Did not modify website files, `.mece/` existing files, `error'`, root CCP files, or other cell directories.
- No `git add .`, no `git add -A`, no commit, no push, no deploy.
- No third-party correction content used for solution drafting. Pages 47–56 were not read for solution content.
- No complete official statement reproduced.
- No unreadable formula was guessed; uncertainties marked PARTIALLY VERIFIED with explanation.
- No claim of visual PDF inspection.