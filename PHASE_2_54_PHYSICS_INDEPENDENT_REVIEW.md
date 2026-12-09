# PHASE 2.54 — REVUE INDÉPENDANTE PHYSIQUE : CHAPITRE 11 « CHAMP ÉLECTROSTATIQUE »

**Nature de la revue : re-dérivation séparée (nouvel examen complet du texte par le même agent). Ce n'est PAS une validation humaine indépendante.**

Document relu : `content-pilots/physique-11-champ-electrostatique.md` (version corrigée 2.54 intégrée).

| # | Élément | Conventions vérifiées | Revérification | Classe |
|---|---|---|---|---|
| 1 | Définitions/hypothèses | Vide, charges immobiles énoncées en tête ; `E` force par unité de charge test | Domaine de validité explicite ; superposition énoncée avant usage | PASS |
| 2 | Coulomb et potentiel ponctuel | `E = (1/4πε₀)·q/r²·e_r`, `V = (1/4πε₀)·q/r`, `V(∞)=0` | Homogénéité : `[ε₀]=F/m`, `q/(ε₀r²)` bien en N/C ; signe du potentiel cohérent avec `E=−grad V` | PASS |
| 3 | Théorème de Gauss (§3.1) | Surface fermée orientée vers l'extérieur | Dérivation par angle solide correcte pour le cas intérieur ; cas extérieur : formulation 2.53 (« compensent ») imprécise → **corrigée en 2.54** en angle solide signé nul ; superposition ⇒ `Q_int/ε₀` | PASS_WITH_CORRECTION |
| 4 | Forme locale | `div E = ρ/ε₀`, Poisson `ΔV=−ρ/ε₀`, Laplace | Signes revérifiés via `E=−grad V` et divergence | PASS |
| 5 | Symétries (§3.2) | Invariances et réflexions avant tout calcul | Règle correctement énoncée (directions interdites par réflexion) | PASS |
| 6 | Fil infini | Cylindre coaxial, flux latéral seul | `E=λ/(2πε₀r)` recalculé ; potentiel non calculé (divergence logarithmique à l'infini évitée honnêtement, non affirmée) | PASS |
| 7 | Plan infini | Saut de `E` à travers `σ` | `E=σ/(2ε₀)` de chaque côté, saut `σ/ε₀` recalculé par parallélépipède ; `V` continu non contredit | PASS |
| 8 | Sphères | Coquille (E=0 intérieur), volume uniforme | Extérieur = charge ponctuelle totale ; intérieur volumique `ρr/(3ε₀)` recalculé ; continuité en `r=R` vérifiée (`ρR/3ε₀ = Q/(4πε₀R²)`) | PASS |
| 9 | Exemple 1 (dipôle de charges ±q au centre) | — | Recalculé : champs additifs vers la charge négative, `E(O)=q/(2πε₀a²)e_x`, `V(O)=0` | PASS |
| 10 | Exemple 2 (sphère volumique) | Raccord en R | Conforme (voir #8) | PASS |
| 11 | Exercice 1 (fil) | Justification symétrie complète | Étapes présentes et suffisantes | PASS |
| 12 | Exercice 2 (sphère volumique + V extérieur) | `V=Q/(4πε₀r)` pour r≥R | Intégration depuis l'infini correcte | PASS |
| 13 | Exercice 3 (plan) | Saut de champ | Recalculé conforme | PASS |
| 14 | Exercice 4 (deux charges +q) | `E(centre)=0`, `V=q/(2πε₀a)` ; axe Oz : composante axiale double | Formule axiale recalculée : `E_z = qh/(2πε₀(a²+h²)^{3/2})` ✓ ; `V=(1/4πε₀)·2q/√(a²+h²)` ✓ | PASS |

## Cas limites et unités
- Limite `r → ∞` : champ d'une distribution bornée → charge totale ponctuelle (cohérent avec les cas sphère/fil radial dans leur géométrie).
- Discontinuités : seul le champ normal peut sauter (couche σ) ; le potentiel reste continu — énoncé correctement dans le pilote.
- Aucune erreur de signe, d'unité ou de facteur 2/4π détectée après recalcul indépendant.

## Conclusion physique
Formules et dérivations correctes après la correction de précision sur l'angle solide extérieur. **Décision : READY_FOR_HUMAN_REVIEW** — pas publiable sans relecteur humain qualifié distinct et approbation du propriétaire.
