# PHASE 2.56 — AUTO-VÉRIFICATION DES DEUX NOUVEAUX BROUILLONS

Nature : passe de vérification séparée de la rédaction (même agent). **Ce n'est pas une validation humaine indépendante.** Statut final des deux chapitres : **`DRAFT`** (maths-10) / **`DRAFT`** (physique-06) — en attente de relecture humaine.

## Maths 10 — Suites et séries de fonctions
| Affirmation | Classe | Note |
|---|---|---|
| Définitions (simple/uniforme/normale, Cauchy uniforme) | PASS | Critère de Cauchy : passage à la limite `q→∞` précisé |
| Continuité de la limite uniforme (§3.1) | PASS | Preuve 3ε complète |
| Interversion intégrale (§3.2) | PASS | Cadre continu sur segment explicité (pas de version dominée hors périmètre) |
| Normale ⇒ uniforme + reste (§3.3) | PASS | Majorant de queue démontré |
| Interversion dérivation (§3.4) | PASS | Preuve par formule fondamentale complète ; hypothèse ponctuelle en `x₀` soulignée |
| Exemple `x^n` non uniforme | PASS | Double argument (discontinuité limite + sup = 1) |
| Exercice 1 (`x^n(1−x)`) | PASS | Borne `1/(n+1)` revérifiée (maximum en `n/(n+1)`) |
| Exercice 2 (exp) | PASS_WITH_CORRECTION | Preuve de non-uniformité sur R resserrée en auto-relecture (reste ≥ 1 en `x=N+1`) |
| Exercice 3 (dérivation de `∑x^n/n`) | PASS | Convergence normale des dérivées sur `[0,a]` vérifiée |
| Exercice 4 (`sin(nx)/n`) | PASS | Contre-exemple de dérivation terme à terme correctement borné (condition suffisante seulement) |

## Physique 06 — Modèle scalaire des ondes lumineuses
| Affirmation | Classe | Note |
|---|---|---|
| Définitions/conventions (OPPH, notation complexe, intensité ∝\|a\|²) | PASS | Partie réelle rappelée ; approximation scalaire explicitée |
| Dérivation de l'équation d'onde depuis Maxwell | PASS | Identité `rot(rot E)` + `div E = 0` (vide) ; domaine sans sources précisé |
| Dispersion `ω=c\|k\|` | PASS | Vérification par substitution complète |
| Superposition cohérente / intensité | PASS | Terme croisé dérivé ; incohérence renvoyée aux chapitres suivants |
| Onde sphérique harmonique | PASS | `Δ(f/r)=f_rr/r` recalculé ; validité `r>0` explicite |
| Exercices 1-4 | PASS | Ex. 2 : `4a₀²cos²(δ/2)` revérifié ; ex. 4 numérique (λ=633 nm → ν≈4,74×10¹⁴ Hz, ω≈2,98×10¹⁵ rad/s, \|k\|≈9,93×10⁶ rad/m) recalculé |
| Unités/signes/cas limites | PASS | Homogénéité et limites (δ=0, π) contrôlées |

## Erreurs détectées et corrigées avant finalisation
1. Maths ex. 2 : argument de non-uniformité remplacé par une minoration propre du reste (≥ 1 en `x=N+1`).
2. Aucune erreur de formule/signe détectée en physique après recalcul.

## Restant à vérifier humainement
Périmètre exact vs programme officiel (texte absent du dépôt), relecture indépendante des preuves et des solutions, conventions de signe en physique — packages de relecture à créer sur le même modèle que ceux de 2.55 avant toute publication.
