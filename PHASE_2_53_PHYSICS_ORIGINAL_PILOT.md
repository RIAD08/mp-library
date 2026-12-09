# Pilote physique — Chapitre 11 Champ électrostatique

Document pilote interne (contenu intégral ci-dessous, identique à content-pilots/physique-11-champ-electrostatique.md). Non publié, hors navigation et sitemap, en attente de relecture scientifique indépendante.

---

# PILOTE INTERNE — NE PAS PUBLIER

**Statut : rédigé, en attente de relecture scientifique indépendante. Non publié, hors navigation et hors sitemap.**
Provenance : texte rédigé indépendamment pour MP Library, sans reprise des ouvrages Tout-en-un. Référence de cadrage : programme officiel de la classe MP (Bulletin officiel), électromagnétisme — champ électrostatique.

# Chapitre 11 — Champ électrostatique

## 1. Cadre et objectifs

On étudie les champs créés par des distributions de charges immobiles (électrostatique), dans le vide, en régime stationnaire des charges.

À l'issue du chapitre, l'étudiant sait :

1. calculer le champ et le potentiel créés par des charges ponctuelles et des distributions usuelles (fil, plan, sphère) ;
2. utiliser les symétries et invariances pour prévoir la direction du champ ;
3. appliquer le théorème de Gauss et déterminer quand il est utile (et quand il ne l'est pas) ;
4. passer du champ au potentiel et réciproquement (`E = −grad V`), et utiliser les équations de Poisson et Laplace ;
5. discuter les discontinuités du champ et du potentiel à travers une distribution surfacique.

*Prérequis du catalogue (ordre de lecture)* : analyse vectorielle usuelle (gradient, divergence), intégrales multiples, théorème de la divergence (admis comme outil).

## 2. Définitions et lois fondamentales

- **Charge ponctuelle et loi de Coulomb.** La force exercée par une charge `q` placée en `O` sur une charge `q'` test en `M` vaut
  `F = (1/(4πε₀)) · q q' / r² · e_r`, où `r = OM` et `e_r` est le vecteur unitaire de `O` vers `M`.
- **Champ électrostatique.** `E(M) = F/q'` (force par unité de charge test), soit pour une charge ponctuelle en `O` :
  `E(M) = (1/(4πε₀)) · q / |OM|² · (OM)/|OM|`.
- **Superposition.** Le champ de plusieurs charges (ou d'une distribution) est la somme des champs élémentaires : pour une densité volumique `ρ`, surfacique `σ` ou linéique `λ`,
  `E(M) = (1/(4πε₀)) ∫ ρ(M') (M−M')/|M−M'|³ d³M'` (et analogues).
- **Potentiel.** Le champ électrostatique est à circulation conservative, donc dérive d'un potentiel scalaire :
  `E = −grad V`, avec `V(M) − V(M₀) = −∫_{M₀}^{M} E·dl`. Pour une charge ponctuelle en `O`, `V(M) = (1/(4πε₀)) · q/|OM|` (avec `V → 0` à l'infini).
- **Énergie potentielle de `q'`** dans le potentiel `V` : `E_p = q' V(M)`.

## 3. Résultats — énoncés et démonstrations

### 3.1 Théorème de Gauss

Le flux du champ électrostatique à travers toute surface fermée `S` orientée vers l'extérieur vaut la charge intérieure totale divisée par `ε₀` :

`∮_S E·dS = Q_int / ε₀`.

*Démonstration.* Étape 1 : une charge ponctuelle `q` en `O`. Pour une surface élémentaire `dS` vue depuis `O` sous l'angle solide `dΩ`, `E·dS = (q/(4πε₀ r²)) dS cosθ = (q/(4πε₀)) dΩ` car `dS cosθ = r² dΩ`. Le flux total est `(q/(4πε₀)) · 4π = q/ε₀` si `O` est dans `S` (angle solide total `4π`), et `0` sinon (les contributions positives et négatives se compensent, ou angle solide signé nul). Étape 2 : par superposition, le flux d'une distribution complète est la somme des flux élémentaires, soit `Q_int/ε₀`. ∎

**Forme locale.** Par le théorème de la divergence, `div E = ρ/ε₀` en tout point où `ρ` est définie ; comme `E = −grad V`, on obtient l'**équation de Poisson** `ΔV = −ρ/ε₀`, et Laplace `ΔV = 0` hors des charges.

### 3.2 Exploitation par symétrie

Si la distribution est invariante par translations le long d'un axe, rotations autour d'un axe, etc., le champ l'est aussi : `E` ne dépend pas des coordonnées décrivant le mouvement de symétrie et ses composantes orthogonales peuvent être annulées par symétrie de réflexion. Le théorème de Gauss appliqué à une surface adaptée (cylindre, sphère, parallélépipède) donne alors le module du champ par `E × (aire utile) = Q_int/ε₀`.

### 3.3 Trois distributions de référence (calculées)

- **Fil infini de densité linéique `λ`** : par symétrie `E = E(r) e_r` (invariance par translation le long du fil et rotation autour du fil ; réflexions ⇒ aucune composante axiale ni azimutale). Cylindre de rayon `r`, hauteur `h` : flux `E(r)·2πrh = λh/ε₀`, donc `E = λ/(2πε₀ r) e_r`.
- **Plan infini de densité surfacique `σ`** : `E = σ/(2ε₀) n` de chaque côté, dirigé depuis le plan vers l'extérieur si `σ > 0` (parallélépipède traversant le plan : flux `2 E A = σ A/ε₀`). Le champ est **discontinu** à la traversée : `E₂ − E₁ = (σ/ε₀) n`.
- **Sphère de rayon `R`, charge totale `Q`** (surface ou volume à symétrie sphérique) : pour `r > R`, `E = (1/(4πε₀)) (Q/r²) e_r` (comme une charge ponctuelle). Pour une **coquille sphérique** (`σ` surfacique), `E = 0` pour `r < R`. Pour un **volume uniforme** (`ρ` constante), `Q_int(r) = ρ (4/3)πr³` donne `E = (ρ r)/(3ε₀) e_r` pour `r < R`.

## 4. Méthode de résolution

1. **Symétries d'abord** : lister les invariances et les réflexions de la distribution ; en déduire la forme de `E` (variable(s) dont il dépend, directions interdites).
2. **Choisir Gauss si pertinent** : surface fermée adaptée à la géométrie (sphère, cylindre, boîte) sur laquelle `E` est constant ou nul aux endroits utiles.
3. **Vérifier** : dimensions (homogénéité), limites (continuité, comportement à grande distance = charge ponctuelle totale), signe physique.
4. **Potentiel si demandé** : intégrer `E = −grad V` le long d'un trajet simple, fixer la constante par la condition à l'infini ou en un point imposé.

## 5. Exemples

**Exemple 1.** Deux charges `+q` en `x = −a` et `−q` en `x = +a`. Au centre `O` : les deux champs valent `(1/(4πε₀)) q/a²`, dirigés vers la charge négative (à droite) : `E(O) = (1/(2πε₀)) (q/a²) e_x`. Le potentiel au centre est nul par compensation (`+q/a` et `−q/a`).

**Exemple 2.** Sphère de rayon `R`, densité volumique uniforme `ρ`. Pour `r < R` : `E(r) = (ρ r/(3ε₀)) e_r` (croît linéairement). À `r = R` : `(ρ R/(3ε₀)) = Q/(4πε₀ R²)` avec `Q = (4/3)πR³ρ` — continuité vérifiée.

## 6. Exercices originaux (avec solutions)

**Exercice 1.** Fil rectiligne infini de densité linéique `λ` uniforme. Déterminer `E(r)` et justifier chaque étape.
*Solution.* Invariances : translation le long du fil ⇒ `E` indépendant de `z` ; rotation autour du fil ⇒ indépendant de `θ` ; réflexion `z → −z` ⇒ composante axiale nulle ; réflexion dans un plan contenant le fil ⇒ composante azimutale nulle au point considéré. Donc `E = E(r) e_r`. Cylindre coaxial de rayon `r` et longueur `h` : flux latéral `E(r)·2πrh`, flux nul sur les bases (champ radial) ; charge intérieure `λh`. Gauss ⇒ `E(r) = λ/(2πε₀r)`. ∎

**Exercice 2.** Sphère de rayon `R` portant une densité volumique uniforme `ρ`. Calculer `E` pour `r < R` et `r > R`, puis le potentiel pour `r ≥ R` (référence nulle à l'infini).
*Solution.* Symétrie sphérique : `E = E(r) e_r`. Pour `r > R` : `Q = (4/3)πR³ρ`, `E = Q/(4πε₀r²)`. Pour `r < R` : charge intérieure `(4/3)πr³ρ`, `E = ρr/(3ε₀)`. Potentiel extérieur : `V(r) = ∫_r^∞ E dr' = Q/(4πε₀r)`. ∎

**Exercice 3.** Plan infini portant `σ` uniforme. Déterminer `E` de chaque côté et la discontinuité à la traversée.
*Solution.* Par symétrie, `E = E(z) n` (normale au plan), pair en `z` (signe selon le côté) : `E = (σ/(2ε₀))` sortant du plan du côté `z>0`, entrant du côté `z<0` si `σ>0`. Parallélépipède coupant le plan, aire `A` : flux `2EA = σA/ε₀` ⇒ `E = σ/(2ε₀)`. Saut : `E(z>0) − E(z<0) = (σ/ε₀)` dans la direction `n`. ∎

**Exercice 4.** Deux charges ponctuelles `+q` en `(−a,0)` et `+q` en `(+a,0)`. Calculer `E` et `V` au centre, puis `E` en un point de l'axe `Oz` à hauteur `h`.
*Solution.* Au centre, les champs des deux charges s'annulent (directions opposées, même module) : `E = 0`. `V(centre) = 2 · (1/(4πε₀)) q/a = q/(2πε₀a)`. En `(0,0,h)` : distance `√(a²+h²)` à chaque charge ; composantes horizontales opposées (s'annulent), composantes verticales identiques : `E_z = 2 · (1/(4πε₀)) (q/(a²+h²)) · (h/√(a²+h²)) = (q h)/(2πε₀ (a²+h²)^{3/2})`, `E = E_z e_z`. `V = (1/(4πε₀)) · 2q/√(a²+h²)`. ∎

## 7. Erreurs fréquentes

- Appliquer Gauss sans symétrie permettant de sortir `E` du flux (le théorème est toujours vrai, mais inutilisable seul dans ce cas).
- Oublier que le flux est une intégrale : sur une surface non adaptée, `E` n'est pas constant et le produit `E×S` est faux.
- Confondre discontinuité de `E` (réelle à travers une couche surfacique, `σ/ε₀`) et continuité de `V` (toujours continu ici, sa dérivée saute).
- Fixer la constante du potentiel sans condition de référence énoncée.

## 8. Fiche résumé

| Situation | Champ obtenu |
|---|---|
| Charge ponctuelle `q` | `E = (1/4πε₀) q/r² e_r`, `V = (1/4πε₀) q/r` |
| Fil infini `λ` | `E = λ/(2πε₀r) e_r` |
| Plan infini `σ` | `E = σ/(2ε₀) n` (saut `σ/ε₀`) |
| Sphère (extérieur) | Comme une charge ponctuelle `Q` |
| Sphère volume uniforme (intérieur) | `E = ρr/(3ε₀) e_r` |
| Équation locale | `div E = ρ/ε₀` ; `ΔV = −ρ/ε₀` |

## 9. Références et provenance

- Cadrage : programme officiel de la classe MP, partie électromagnétisme (Bulletin officiel) — à recouper avant publication.
- Rédaction indépendante MP Library (ce pilote), sans reprise des ouvrages Tout-en-un.
- **Statut : non relu par un relecteur scientifique indépendant — ne pas publier en l'état comme contenu validé.**
