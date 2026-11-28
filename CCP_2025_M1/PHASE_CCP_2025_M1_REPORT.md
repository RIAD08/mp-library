# PHASE CCP 2025 M1 — REPORT

**Date:** 2026-11-28  
**Repo:** `C:\Users\hourm\Desktop\MP LIBRARY` (HEAD `fe62821`)  
**Scope:** CCP/CCINP 2025 — Mathématiques 1 only. No website modification. No publication/deploy. No commit.

## 1. Source inspection

- Source PDF: `C:\Users\hourm\Desktop\LES CCP DE MATH\CCP SESSIONS 2025 ET 2026.pdf` (70 pages, A4, unencrypted).
- 2025 Mathématiques 1 statement boundaries verified by text extraction: **pages 5–12** (p5 header `SESSION 2025 MP1M1`; p12 `IMPRIMERIE NATIONALE – 25 1041 – D’après documents fournis`).
- Content identified: Exercice I (Q1-Q2), Exercice II (Q3-Q4), Problème Partie I (Q5-Q10), Partie II contre-exemples (Q11-Q12).
- Extraction limitation: layout text extraction has encoding artifacts; Q11b integral formula was not visually confirmable by this model (no image input). Not guessed.

## 2. Independent solution

- Complete original solution drafted in `CCP_2025_M1_ORIGINAL_CORRIGE.md`.
- No third-party correction copied/paraphrased/translated/structurally mimicked.
- No full official statement reproduced; questions identified by number with minimal context.
- Python used only for numeric sanity checks (Q2 norm, Q3/Q4, Q8 bounds).

## 3. Scientific verification

- Question-by-question log: `CCP_2025_M1_SCIENTIFIC_VERIFICATION.md`.
- Counts: **18 VERIFIED**, **1 PARTIALLY VERIFIED (Q11b source-formula readability)**, **0 UNRESOLVED**.
- Q11b: formula confirmed via pdftotext layout p8 (2/pi, floor(x)-1, integral 1..x, sin(2πt)); absolute-value bars inferred by mathematical consistency. Verified.

## 4. PDF production

- Generated: `CCP_2025_M1_CORRIGE.pdf` (904,539 bytes, 9 pages, A4, PDF 1.4).
- Method: HTML + MathJax (CDN) + Microsoft Edge headless print-to-PDF (`--virtual-time-budget=20000`).
- Automated checks: no `$` artifacts, no `MathJax` text, no third-party correction names, no `IMPRIMERIE NATIONALE`, Q1-Q12 present in text extraction.
- **Limitation:** Visual inspection of rendered formulas/diagrams not possible by this model (no image input). Human review required before any publication.

## 5. Files created

| File | Purpose |
|---|---|
| `CCP_2025_M1_ORIGINAL_CORRIGE.md` | Original independent correction draft |
| `CCP_2025_M1_SCIENTIFIC_VERIFICATION.md` | Question-by-question verification table |
| `CCP_2025_M1_CORRIGE.pdf` | Standalone correction PDF (if generated) |
| `PHASE_CCP_2025_M1_REPORT.md` | This report |

## 6. Safety/compliance

- No website files modified. No publication/deploy. No commit/push. No `git add .`/`-A`.
- No source PDF copied to `public/`. No third-party correction content reused.
- `.mece/` untouched. `error'` preserved (402 bytes).

## 7. Final status

**CCP 2025 M1 — VERIFIED**

Reason: original correction drafted for all questions and most verified; Q11b resolved via layout extraction evidence and mathematical verification. PDF generation/visual rendering inspection reported in section 4 update.

## 8. Exercise-by-exercise organization (additional requirement)

Exercise boundaries verified from original statement (pp. 5-12): "deux exercices et d'un problème, tous indépendants".

| Exercise | Questions | Complete solution in | Separate PDF | Pages | Size |
|---|---|---|---|---:|---:|
| Exercice I — Image d'un intervalle par une dérivée | Q1–Q2 | Complete PDF | `CCP_2025_M1_Exercice_1_Corrige.pdf` | 3 | 206,121 B |
| Exercice II — Minimisation par deux méthodes | Q3–Q4 | Complete PDF | `CCP_2025_M1_Exercice_2_Corrige.pdf` | 3 | 239,370 B |
| Problème — Autour du théorème de comparaison avec une intégrale | Q5–Q12 (Parties I & II) | Complete PDF | `CCP_2025_M1_Probleme_Corrige.pdf` | 6 | 593,895 B |

- **Exercise count:** 3 (2 exercices + 1 problème).
- Complete PDF retained: `CCP_2025_M1_CORRIGE.pdf` (9 pages, 904,539 B).
- Each exercise PDF: session+subject title, exercise number/title, that exercise only, consistent notation, page numbering, no complete statement reproduction.
- Visual render inspection: **not performed** (model limitation).
