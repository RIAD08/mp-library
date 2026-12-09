# PHASE 2.53 — VÉRIFICATION SCIENTIFIQUE DES PILOTES (AUTO-CONTRÔLE, PAS VALIDATION INDÉPENDANTE)

Statut global des deux pilotes : **rédigés et auto-vérifiés par l'auteur ; NON validés scientifiquement** (aucune relecture indépendante effectuée). Ne pas publier en l'état comme contenus validés.

## Maths 02 — Réduction des endomorphismes (`content-pilots/maths-02-…`)
| Point de contrôle | Résultat de l'auto-vérification |
|---|---|
| Compatibilité programme | Périmètre limité aux objets usuels du chapitre (valeurs propres, polynôme caractéristique/minimal, diagonalisable, trigonalisable sur C, Cayley–Hamilton, projecteurs spectraux, cas symétrique) ; à recouper ligne à ligne avec le texte officiel avant publication |
| Preuves | Somme directe des espaces propres (preuve complète), critère de diagonalisation (complet), triangularisation sur C (récurrence complète), Cayley–Hamilton (preuve par triangularisation + comatrice, complète), polynôme minimal (schéma complet via Bézout/interpolation), cas symétrique (existence d'une valeur propre par compacité esquissée) |
| Calculs des exemples/exercices | Recalculés à la rédaction : exemple 1 et exercice 3 vérifiés (`PD = AP`) ; **une erreur d'entrée de matrice détectée et corrigée en relecture de contrôle** (projecteur Π₁, exercice 4) |
| Notation | Convention `χ_A(X) = det(XI − A)` déclarée et constante ; corps `K = R ou C` explicité |
| Références | Programme officiel uniquement en cadrage ; aucun théorème attribué à une source externe précise |

Reste à faire par un humain qualifié : relecture complète indépendante (chaque preuve refaite), validation du périmètre exact vs programme officiel en vigueur, decides sur le niveau de détail du cas symétrique.

## Physique 11 — Champ électrostatique (`content-pilots/physique-11-…`)
| Point de contrôle | Résultat de l'auto-vérification |
|---|---|
| Compatibilité programme | Périmètre borné au champ/potentiel/Gauss/distributions usuelles ; dipôle renvoyé au chapitre 13 du catalogue (frontière explicite) |
| Dérivations | Théorème de Gauss démontré (angle solide + superposition), forme locale par divergence ; cas fil/plan/sphère dérivés par symétrie + Gauss avec vérifications de continuité aux raccords |
| Calculs des exercices | Recalculés : fil, sphère volumique (continuité en R vérifiée), plan (saut σ/ε₀), deux charges (champ nul au centre, composante axiale en (0,0,h)) |
| Limites/hypothèses | Vide, charges immobiles, invariances énoncées avant chaque application de Gauss |
| Références | Programme officiel uniquement en cadrage |

Reste à faire par un humain qualifié : relecture complète indépendante, validation du périmètre vs programme officiel, contrôle des conventions de signe/orientation.

## Indépendance / provenance
- Aucun passage repris des Tout-en-un : structure propre (définitions → théorèmes prouvés → méthode → exemples → exercices → erreurs fréquentes → fiche), exemples/exercices créés pour ce pilote.
- Risque résiduel assumé et documenté : familiarité de l'auteur avec les ouvrages de référence usuels — d'où l'exigence de relecture humaine avant toute publication (voir standard de production).
