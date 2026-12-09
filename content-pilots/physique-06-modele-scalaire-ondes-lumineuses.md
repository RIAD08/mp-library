# PILOTE INTERNE — NE PAS PUBLIER

**Statut : `DRAFT` — rédigé, auto-vérifié par l'auteur, en attente de relecture scientifique indépendante. Non publié, hors navigation et hors sitemap.**
Provenance : texte rédigé indépendamment pour MP Library, sans reprise des ouvrages Tout-en-un. Cadrage : programme officiel MP (optique ondulatoire — cadre scalaire), à recouper avec le texte officiel avant publication.

# Chapitre 6 — Modèle scalaire des ondes lumineuses

## 1. Périmètre et objectifs

On décrit la lumière, dans le vide, comme une onde progressive scalaire (on néglige la polarisation dans ce cadre, justifiée aux interfaces par les lois de Fresnel du chapitre ultérieur). Les équations de Maxwell dans le vide sont admises comme lois de départ du programme.

À l'issue du chapitre, l'étudiant sait :

1. écrire l'équation de propagation du champ électrique dans le vide et la déduire des équations de Maxwell ;
2. reconnaître une onde progressive harmonique (OPPH) et lire ses paramètres (pulsation, vecteur d'onde, phase, longueur d'onde) ;
3. appliquer la relation de dispersion `ω = c|k|` avec `c = 1/√(ε₀μ₀)` ;
4. superposer deux ondes de même fréquence et calculer l'intensité résultante dans le modèle scalaire ;
5. vérifier qu'une fonction donnée est solution de l'équation d'onde (ondes planes, sphérique harmonique hors source).

*Prérequis du catalogue (ordre de lecture)* : chapitre 11 (champ électrostatique, pour les équations de Maxwell locales déjà rencontrées), analyse vectorielle (divergence, rotationnel), équations différentielles du second ordre.

## 2. Définitions et conventions

- **Onde progressive scalaire** : champ `s(M, t)` (composante du champ électrique lue dans une polarisation fixée) satisfaisant l'équation de propagation dans le vide :
  `∂²s/∂t² = c² Δs`, avec `c = 1/√(ε₀μ₀)` célérité dans le vide.
- **OPPH (onde plane progressive harmonique)** de direction unitaire `u`, pulsation `ω > 0`, vecteur d'onde `k = (ω/c) u` :
  `s(M,t) = s₀ cos(ωt − k·r + φ)`.
  `ω` en rad·s⁻¹, `|k| = ω/c` en rad·m⁻¹, `φ` phase à l'origine.
- **Longueur d'onde** : `λ = 2π/|k| = c/ν` où `ν = ω/(2π)` est la fréquence en Hz. La phase vaut `ωt − k·r + φ` ; les surfaces d'égale phase sont les plans `k·r = ωt + const`.
- **Notation complexe** : on écrit souvent `s = Re[ a e^{i(ωt − k·r)} ]` avec amplitude complexe `a` ; l'intensité (proportionnelle à la moyenne temporelle de `s²`) s'écrit alors `I ∝ |a|²/2`. La partie réelle est toujours le champ physique.
- **Interférence (aperçu, détaillée aux chapitres 7-10)** : pour deux ondes scalaires cohérentes de même `ω`, l'intensité résultante contient un terme croisé fonction de leur différence de phase.

*Approximations du modèle scalaire.* On traite chaque composante indépendamment et on néglige, dans ce chapitre, la nature vectorielle de la lumière et la polarisation ; les phénomènes d'interférence qui en dépendent sont étudiés aux chapitres suivants avec leurs hypothèses propres.

## 3. Résultats — énoncés et dérivations

### 3.1 Équation de propagation dans le vide

Dans le vide (sans charge ni courant), les équations de Maxwell locales s'écrivent :

`div E = 0`, `div B = 0`, `rot E = −∂B/∂t`, `rot B = μ₀ε₀ ∂E/∂t`.

Alors `E` (et `B`) satisfait `∂²E/∂t² = c² ΔE` avec `c² = 1/(ε₀μ₀)`.

*Dérivation.* Appliquer le rotationnel à la troisième équation :
`rot(rot E) = −∂/∂t (rot B) = −μ₀ε₀ ∂²E/∂t²`.
Or l'identité vectorielle `rot(rot E) = grad(div E) − ΔE` et `div E = 0` donnent `rot(rot E) = −ΔE`. Donc `−ΔE = −μ₀ε₀ ∂²E/∂t²`, soit `∂²E/∂t² = (1/(μ₀ε₀)) ΔE = c²ΔE`. ∎

*Remarque de domaine.* La présence de charges/courants modifie le second membre (sources) : l'équation homogène ci-dessus vaut dans les régions sans charge ni courant — c'est le régime de propagation étudié ici.

### 3.2 Vérification des OPPH et dispersion

Toute OPPH `s = s₀ cos(ωt − k·r + φ)` est solution de l'équation d'onde **si et seulement si** `ω² = c²|k|²`.

*Vérification.* `∂²s/∂t² = −ω² s`. Pour un terme en `cos(ωt − k·r + φ)`, `Δ` agit comme multiplication par `−|k|²` (chaque dérivée spatiale introduit un facteur `−k_i` ou `+k_i` selon l'axe ; au second ordre : `−k_i²` par axe, somme `−|k|²`). Donc `c²Δs = −c²|k|² s`, égal à `∂²s/∂t²` ssi `ω² = c²|k|²`. ∎

### 3.3 Superposition et intensité de deux ondes cohérentes

L'équation d'onde est linéaire : toute somme de solutions est solution. Pour deux ondes scalaires de même pulsation `ω`, d'amplitudes complexes `a₁, a₂` (même `|k|`, directions éventuellement distinctes mais on suppose ici les points d'observation assez éloignés pour identifier leurs phases locales `ψ₁, ψ₂`), l'amplitude complexe résultante est `a = a₁e^{iψ₁} + a₂e^{iψ₂}` et

`I ∝ |a|² = |a₁|² + |a₂|² + 2|a₁a₂| cos(ψ₁ − ψ₂)`.

*Justification.* `|a₁e^{iψ₁} + a₂e^{iψ₂}|² = (a₁e^{iψ₁} + a₂e^{iψ₂})(a₁e^{−iψ₁} + a₂e^{−iψ₂})` (en notant `a₁, a₂` les modules réels) `= a₁² + a₂² + 2a₁a₂ cos(ψ₁−ψ₂)`. ∎

Le terme croisé est nul en moyenne spatiale/temporelle si les sources sont incohérentes (différence de phase non stable) : le détail des conditions de cohérence est l'objet des chapitres suivants.

### 3.4 Onde sphérique harmonique

Pour `r > 0`, `s(r,t) = (A/r) cos(ωt − kr + φ)` est solution de l'équation d'onde hors de l'origine, avec `ω = ck`.

*Vérification.* Pour une fonction radiale `s(r,t)`, `Δs = s_rr + (2/r) s_r` (coordonnées sphériques, fonction de `r` seul). Posant `s = f(r,t)/r` avec `f = A cos(ωt − kr + φ)`, on calcule `s_r = f_r/r − f/r²` et `s_rr = f_rr/r − 2f_r/r² + 2f/r³`, d'où `Δs = (f_rr)/r`. Or `f` satisfait l'équation d'onde monodimensionnelle `f_tt = c² f_rr` (vérifié comme en 3.2). Donc `Δs = f_tt/(c² r) = s_tt/c²` pour `r > 0`. ∎

L'amplitude décroît en `1/r` : la puissance totale à travers une sphère centrée à l'origine est indépendante du rayon (surface en `r²` × intensité en `1/r²`), cohérent avec la conservation de l'énergie hors sources.

## 4. Méthode de résolution

1. **Identifier le régime** : vide sans charges locales ⇒ équation homogène ; sinon, les sources doivent être traitées aux conditions aux limites (chapitres ultérieurs).
2. **Écrire la phase** `Φ = ωt − k·r + φ` et vérifier `ω = c|k|` avant tout calcul d'intensité.
3. **Superposer les amplitudes complexes** (jamais les intensités directement) quand les ondes sont cohérentes de même `ω` ; les intensités ne s'additionnent qu'en incohérence (terme croisé moyenné nul).
4. **Contrôles** : homogénéité, limites (points de phase `±π` ⇒ destruction dans le terme croisé), cas `a₂ = 0` (retour à une seule onde).

## 5. Exemples

**Exemple 1 (paramètres d'une lumière).** Une radiation de longueur d'onde `λ = 600 nm` dans le vide : `ν = c/λ ≈ 3,00×10⁸ / 600×10⁻⁹ = 5,00×10¹⁴ Hz`, `ω = 2πν ≈ 3,14×10¹⁵ rad/s`, `|k| = 2π/λ ≈ 1,05×10⁷ rad/m`. Contrôle : `ω/|k| ≈ 3,00×10⁸ m/s = c`. ∎

**Exemple 2 (destruction interférentielle limite).** Deux ondes cohérentes de même amplitude `a₀` et de différence de phase `ψ₁ − ψ₂ = π` en un point : `I ∝ 2a₀² + 2a₀²cos π = 0`. En différence de phase nulle : `I ∝ 4a₀²` (quadruple de l'intensité d'une seule onde — l'énergie est redistribuée spatialement, pas créée).

## 6. Exercices originaux (avec solutions)

**Exercice 1.** On donne `E(x,t) = E₀ cos(ωt − kx)` dans le vide. Montrer que c'est une solution de l'équation de propagation et déterminer la condition sur `(ω, k)`.
*Solution.* `∂²E/∂t² = −ω²E` ; `ΔE = ∂²E/∂x² = −k²E` (dérivées en `y, z` nulles). L'équation `E_tt = c²ΔE` impose `ω² = c²k²`, soit `|ω| = c|k|` : c'est la relation de dispersion 3.2 avec `u = e_x` si `k > 0`. ∎

**Exercice 2.** Deux OPPH cohérentes de même pulsation, même direction, amplitudes `a₁, a₂` et phases locales `ψ, ψ+δ` en un point. Calculer l'intensité résultante en fonction de `δ`.
*Solution.* Par 3.3 : `I ∝ a₁² + a₂² + 2a₁a₂ cos δ`. Cas `a₁ = a₂ = a₀` : `I ∝ 2a₀²(1 + cos δ) = 4a₀²cos²(δ/2)` ; maximum `4a₀²` en `δ = 0`, nul en `δ = π`. ∎

**Exercice 3.** Vérifier que `s(r,t) = (A/r) cos(ωt − kr)` est solution de l'équation d'onde pour `r > 0` si `ω = ck`.
*Solution.* C'est 3.4 : avec `f = A cos(ωt − kr)`, `Δ(f/r) = f_rr/r = f_tt/(c²r)` car `f` vérifie `f_tt = −ω²f` et `f_rr = −k²f` (et `ω² = c²k²`). Le calcul radial complet : voir la démonstration de 3.4. ∎

**Exercice 4 (numérique).** Un laser émet dans le vide à `λ = 633 nm`. Calculer `ν`, `ω` et `|k|`.
*Solution.* `ν = c/λ = 3,00×10⁸ / 633×10⁻⁹ ≈ 4,74×10¹⁴ Hz` ; `ω = 2πν ≈ 2,98×10¹⁵ rad/s` ; `|k| = 2π/λ ≈ 9,93×10⁶ rad/m`. Vérification : `ω/|k| ≈ 3,00×10⁸ m/s`. ∎

## 7. Erreurs fréquentes

- Additionner les intensités d'ondes cohérentes : il faut additionner les amplitudes complexes, puis seulement éliminer le module au carré.
- Confondre célérité de phase `c` (celle du chapitre, `ω/|k|`) avec une vitesse de groupe : la notion de groupe est hors périmètre ici et ne doit pas être invoquée.
- Oublier la partie réelle à la fin d'un calcul en notation complexe (le champ physique est `Re[...]`).
- Appliquer `ω = ck` hors du vide (dans un milieu dispersif, la relation est modifiée — hors cadre de ce chapitre).

## 8. Fiche résumé

| Objet | Formule clé |
|---|---|
| Équation d'onde (vide) | `s_tt = c² Δs`, `c = 1/√(ε₀μ₀)` |
| Dispersion | `ω = c|k|`, `λ = 2π/|k| = c/ν` |
| OPPH | `s₀ cos(ωt − k·r + φ)` |
| Intensité (cohérent) | `I ∝ |a₁|² + |a₂|² + 2|a₁a₂|cos Δψ` |
| Onde sphérique | `(A/r) cos(ωt − kr + φ)`, `r > 0` |

## 9. Sources et provenance

- Cadrage : programme officiel MP, partie optique ondulatoire (modèle scalaire) — à recouper avec le texte officiel avant publication.
- Rédaction indépendante MP Library (ce pilote), sans reprise des ouvrages Tout-en-un.
- **Statut : `DRAFT` auto-vérifié (Phase 2.56), en attente de relecture scientifique indépendante. Ne pas publier en l'état.**
