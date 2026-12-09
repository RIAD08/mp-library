# Pilote maths — Chapitre 02 Réduction des endomorphismes

Document pilote interne (contenu intégral ci-dessous, identique à content-pilots/maths-02-reduction-des-endomorphismes.md). Non publié, hors navigation et sitemap, en attente de relecture scientifique indépendante.

---

# PILOTE INTERNE — NE PAS PUBLIER

**Statut : rédigé, en attente de relecture scientifique indépendante. Non publié, hors navigation et hors sitemap.**
Provenance : texte rédigé indépendamment pour MP Library, sans reprise des ouvrages Tout-en-un. Référence de cadrage : programme officiel de la classe MP (Bulletin officiel), chapitre « Réduction des endomorphismes ».

# Chapitre 2 — Réduction des endomorphismes

## 1. Cadre et objectifs

On considère un espace vectoriel `E` de dimension finie `n ≥ 1` sur un corps commutatif `K` (`R` ou `C`) et un endomorphisme `u` de `E`, ou une matrice `A` de `M_n(K)`.

À l'issue du chapitre, l'étudiant sait :

1. déterminer les valeurs propres et les espaces propres d'un endomorphisme ou d'une matrice ;
2. décider si l'endomorphisme est diagonalisable et, si oui, expliciter une base de diagonalisation et le polynôme de changement de base ;
3. trigonaliser une matrice sur `C` et exploiter la forme triangulaire ;
4. appliquer le théorème de Cayley–Hamilton et le polynôme minimal pour calculer des suites de matrices ou des puissances ;
5. construire les projecteurs spectraux et décomposer un vecteur selon les espaces propres ;
6. reconnaître le cas des matrices symétriques réelles, diagonalisables en base orthonormée.

*Prérequis du catalogue (ordre de lecture, non des prérequis officiels)* : chapitre 1 (structures, polynômes), chapitre 14 (espaces préhilbertiens) pour le cas symétrique.

## 2. Définitions fondamentales

- **Valeur propre et vecteur propre.** `λ ∈ K` est une valeur propre de `u` s'il existe `x ≠ 0` dans `E` tel que `u(x) = λx` ; `x` est alors un vecteur propre associé. Pour une matrice : `λ` est valeur propre de `A` s'il existe `X ≠ 0` avec `AX = λX`.
- **Espace propre** `E_λ(u) = Ker(u − λ Id)`. C'est un sous-espace vectoriel non réduit à `{0}` si et seulement si `λ` est valeur propre.
- **Spectre** : ensemble des valeurs propres.
- **Polynôme caractéristique** : `χ_A(X) = det(X I_n − A)`. C'est un polynôme unitaire de degré `n` ; ses racines (dans `K` ou dans une extension) sont exactement les valeurs propres.
- **Endomorphisme diagonalisable** : admet une base formée de vecteurs propres. Équivalent matriciel : `A` est semblable sur `K` à une matrice diagonale.
- **Polynôme minimal** : plus petit polynôme unitaire `μ_A` tel que `μ_A(A) = 0` (au sens `μ_A(u) = 0`). Existence : le polynôme caractéristique annule `A` (Cayley–Hamilton, §3.4) ; l'ensemble des degrés des annulateurs unitaires est donc non vide et admet un minimum. Il est unique et divise tout polynôme annulateur de `A` (division euclidienne).
- **Projecteurs spectraux** (cas diagonalisable) : si `E = ⊕_{i=1}^r E_{λ_i}` est la décomposition en espaces propres pour des valeurs propres deux à deux distinctes `λ_i`, le projecteur sur `E_{λ_i}` parallèlement à la somme des autres est polynomial en `u` (interpolation de Lagrange).

## 3. Résultats — énoncés et démonstrations

### 3.1 Somme directe des espaces propres

Des vecteurs propres associés à des valeurs propres deux à deux distinctes forment une famille libre ; en particulier la somme des espaces propres est directe.

*Démonstration.* Par récurrence sur le nombre de valeurs propres. Pour deux valeurs `λ ≠ μ` et `x ∈ E_λ`, `y ∈ E_μ` non nuls, si `ax + by = 0`, alors en appliquant `u` puis en combinant avec `λ(ax + by) = 0`, on obtient `(λ − μ)by = 0`, d'où `a = b = 0`. Le cas général suit par récurrence : une combinaison nulle des espaces propres, projetée par les polynômes d'interpolation prenant la valeur `1` en une valeur propre et `0` aux autres, force chaque composante à être nulle. ∎

### 3.2 Critère de diagonalisation

`u` est diagonalisable si et seulement si `E = ⊕_λ E_λ(u)` (somme de ses espaces propres).

*Démonstration.* Si une base de vecteurs propres existe, chaque vecteur propre est dans l'un des espaces propres, donc la somme des espaces propres est `E` tout entier ; elle est directe par 3.1. Réciproquement, si la somme est directe et égale à `E`, la réunion de bases de chaque espace propre est une base de `E` formée de vecteurs propres. ∎

**Corollaire.** Si `u` admet `n` valeurs propres deux à deux distinctes (dans `K`), alors `u` est diagonalisable : chaque espace propre est de dimension au moins `1`, leur somme directe est donc de dimension au moins `n`, donc égale à `E`.

### 3.3 Existence d'une triangularisation sur `C`

Tout endomorphisme de `C^n` est trigonalisable : il existe une base dans laquelle sa matrice est triangulaire supérieure.

*Démonstration.* Par récurrence sur `n`. Pour `n = 1` c'est clair. Si `n ≥ 2`, le polynôme caractéristique (degré `n ≥ 1`) a une racine `λ ∈ C` (théorème fondamental de l'algèbre) ; soit `e_1` un vecteur propre associé. Compléter en une base, jeter la première colonne : la matrice est triangulaire par blocs avec le bloc `1×1` `[λ]` en haut à gauche. Le bloc inférieur `B` (taille `n−1`) est trigonalisable par hypothèse de récurrence ; le changement de base triangulaire sur le bloc se prolonge par l'identité sur `e_1` et donne le résultat. ∎

### 3.4 Théorème de Cayley–Hamilton

Tout endomorphisme annule son polynôme caractéristique : `χ_A(A) = 0`, i.e. `χ_u(u) = 0`.

*Démonstration.* On peut travailler sur `C` : si l'égalité vaut dans `M_n(C)` pour une matrice à coefficients réels, elle vaut dans `M_n(R)` (les coefficients sont réels). Par 3.3, quitte à changer de base, `A = T` triangulaire supérieure de diagonale `t_1, …, t_n`. Posons `B(X) = X I_n − T` : matrice à coefficients polynomiaux, triangulaire supérieure de diagonale `X − t_i`, donc `det B(X) = ∏(X − t_i) = χ_T(X)`. Soit `C(X)` la matrice des cofacteurs de `B(X)` (à coefficients polynomiaux) : l'identité classique donne `C(X) B(X) = χ_T(X) I_n` dans `M_n(C[X])`. L'évaluation entrée par entrée `X ↦ T` est compatible aux produits (les polynômes en `T` commutent entre eux) ; elle envoie `B(X)` sur `T − T = 0` et `χ_T(X)` sur `χ_T(T)`. Donc `χ_T(T) = 0`. ∎

### 3.5 Critère par le polynôme minimal

`u` est diagonalisable si et seulement si son polynôme minimal est produit de facteurs linéaires deux à deux distincts sur `K` (c'est-à-dire scindé à racines simples).

*Démonstration (schéma complet).* Si `u` est diagonalisable de valeurs propres `λ_1, …, λ_r` distinctes, `∏(X − λ_i)` annule `u` et aucun facteur ne peut être omis (appliquer à un vecteur propre de la valeur correspondante) : c'est le polynôme minimal. Réciproquement, si `μ_u = ∏_{i=1}^r (X − λ_i)` à racines distinctes, on dispose par interpolation (ou Bézout sur les facteurs deux à deux premiers entre eux) de polynômes `P_i` tels que `∑ P_i ∏_{j≠i}(X − λ_j) = 1` ; en évaluant en `u`, tout vecteur `x` se décompose en `x = ∑ P_i(u) ∏_{j≠i}(u − λ_j Id) x`, et chaque terme est dans `Ker(u − λ_i Id)` car `(u − λ_i Id)` annule le facteur correspondant. Donc `E = ∑ E_{λ_i}`, somme directe par 3.1 : `u` est diagonalisable. ∎

### 3.6 Cas symétrique réel

Une matrice symétrique réelle est diagonalisable par une matrice orthogonale : il existe une base orthonormée de vecteurs propres.

*Esquisse de démonstration.* La forme quadratique `x ↦ x^T A x` atteint un maximum sur la sphère unité (compacte) en un point `x_0` non nul ; en égalant les gradients sous la contrainte `x^T x = 1` (multiplicateur de Lagrange), on obtient `2A x_0 = 2λ x_0` où `λ` est la valeur extrémale : `x_0` est vecteur propre. Son orthogonal est stable (si `y ⊥ x_0`, alors `⟨Ay, x_0⟩ = ⟨y, A x_0⟩ = λ⟨y, x_0⟩ = 0`) ; on conclut par récurrence sur la dimension, ce qui produit une base orthonormée de vecteurs propres. ∎

## 4. Méthode de diagonalisation (matrice)

1. Calculer `χ_A(X) = det(XI − A)` et ses racines dans le corps choisi.
2. Pour chaque valeur propre `λ`, résoudre `(A − λI)X = 0` et déterminer une base de `E_λ` (dimension = multiplicité géométrique).
3. Comparer somme des dimensions géométriques et `n` : égalité ⇔ diagonalisable (critère 3.2).
4. Assembler la matrice de passage `P` (vecteurs propres en colonnes), `D = diag(λ_i)`, vérifier `A = P D P^{−1}`.

## 5. Exemples

**Exemple 1.** `A = [[2,1],[1,2]]`. `χ_A(X) = (X−2)² − 1 = (X−3)(X−1)`. Valeurs propres `3` (vecteur `(1,1)`) et `1` (vecteur `(1,−1)`), deux valeurs distinctes : diagonalisable, `P = [[1,1],[1,−1]]`, `A = P diag(3,1) P^{−1}`.

**Exemple 2.** `A = [[1,1],[0,1]]`. `χ_A = (X−1)²`, valeur propre unique `1` de multiplicité algébrique `2` ; `E_1 = Ker(A−I) = Vect(e_1)` est de dimension `1 < 2` : non diagonalisable (pourtant trigonalisable sur `R` déjà).

## 6. Exercices originaux (avec solutions)

**Exercice 1.** Diagonaliser `A = [[5,4],[1,2]]` sur `R`.
*Solution.* `χ_A(X) = (X−5)(X−2) − 4 = X² − 7X + 6 = (X−6)(X−1)`. Pour `λ=6` : `(A−6I)X=0` donne `−x+4y=0`, vecteur `(4,1)`. Pour `λ=1` : `4x+4y=0`, vecteur `(1,−1)`. Deux valeurs propres distinctes ⇒ diagonalisable : `P = [[4,1],[1,−1]]`, `D = diag(6,1)`. Vérification : `PD = [[24,1],[6,−1]] = AP`. ∎

**Exercice 2.** Montrer que `A = [[2,1],[0,2]]` n'est pas diagonalisable.
*Solution.* `χ_A = (X−2)²` ; `E_2 = Ker([[0,1],[0,0]]) = Vect(e_1)`, dimension `1 ≠ 2`. Par le critère 3.2, non diagonalisable. ∎

**Exercice 3.** Soit `A = [[2,1],[1,2]]` (exemple 1). Calculer `A^k` pour `k ≥ 1` via la diagonalisation.
*Solution.* `P = [[1,1],[1,−1]]`, `P^{−1} = (1/2)[[1,1],[1,−1]]`. `A^k = P diag(3^k,1) P^{−1} = (1/2)[[3^k+1, 3^k−1],[3^k−1, 3^k+1]]`. Contrôle pour `k=1` : `(1/2)[[4,2],[2,4]] = A`. ∎

**Exercice 4.** Déterminer les projecteurs spectraux de `A = [[5,4],[1,2]]` et décomposer `e_1` selon les espaces propres.
*Solution.* Avec `P` de l'exercice 1, `Π_6 = P diag(1,0) P^{−1}` et `Π_1 = P diag(0,1) P^{−1}`. Calcul : `P^{−1} = (−1/5)[[−1,−1],[−1,4]] = [[1/5,1/5],[1/5,−4/5]]`. Donc `Π_6 = (1/5)[[4,4],[1,1]]`, `Π_1 = [[1/5,−4/5],[−1/5,4/5]]` (somme = `I`, vérifié). Et `e_1 = Π_6 e_1 + Π_1 e_1 = (4/5, 1/5) + (1/5, −1/5)`. ∎

## 7. Erreurs fréquentes

- Confondre multiplicité algébrique (racine de `χ`) et géométrique (dimension de l'espace propre) : l'égalité des deux pour chaque valeur propre est nécessaire mais la condition suffisante pratique est la somme des dimensions géométriques égale à `n`.
- Oublier le corps de base : diagonalisable sur `C` n'implique pas diagonalisable sur `R` (valeurs propres non réelles).
- Croire qu'une matrice à valeurs propres distinctes dans `C` est diagonalisable sur `R` : faux, la base de diagonalisation doit rester dans le corps.
- Appliquer Cayley–Hamilton avec la mauvaise convention de signe de `χ` (ici `det(XI − A)`, unitaire).

## 8. Fiche résumé

| Objet | Test décisif |
|---|---|
| Valeurs propres | Racines de `det(XI − A) = 0` |
| Diagonalisable ssi | `∑ dim E_λ = n` |
| n valeurs propres distinctes | ⇒ diagonalisable |
| Polynôme minimal | Scindé à racines simples ⇔ diagonalisable |
| Cayley–Hamilton | `χ_A(A) = 0` (toujours vrai) |
| Symétrique réelle | Diagonalisable en base orthonormée |

## 9. Références et provenance

- Cadrage : programme officiel de la classe MP, partie algèbre linéaire (Bulletin officiel de l'Éducation nationale) — à recouper avant publication.
- Rédaction indépendante MP Library (ce pilote), sans reprise de texte des ouvrages Tout-en-un.
- **Statut : non relu par un relecteur scientifique indépendant — ne pas publier en l'état comme contenu validé.**
