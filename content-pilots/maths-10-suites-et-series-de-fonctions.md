# PILOTE INTERNE — NE PAS PUBLIER

**Statut : `DRAFT` — rédigé, auto-vérifié par l'auteur, en attente de relecture scientifique indépendante. Non publié, hors navigation et hors sitemap.**
Provenance : texte rédigé indépendamment pour MP Library, sans reprise des ouvrages Tout-en-un. Cadrage : programme officiel MP (analyse) — à recouper avec le texte officiel avant publication.

# Chapitre 10 — Suites et séries de fonctions

## 1. Périmètre et objectifs

Soient `I` un intervalle (ou une partie) de `R` et des fonctions `f_n : I → R` (ou à valeurs complexes).

À l'issue du chapitre, l'étudiant sait :

1. distinguer convergence simple, convergence uniforme et convergence normale ;
2. utiliser le critère de Cauchy uniforme pour prouver ou réfuter la convergence uniforme ;
3. énoncer et appliquer les théorèmes d'interversion limite/intégrale et limite/dérivation, en citant leurs hypothèses ;
4. exploiter la convergence normale pour obtenir la convergence uniforme de séries de fonctions sur des segments ;
5. produire des contre-exemples standards quand une hypothèse manque.

*Prérequis du catalogue (ordre de lecture)* : chapitre 5 (limites, continuité), chapitre 8 (séries numériques), chapitre 12 pour les intégrales dépendant d'un paramètre (utilisation, pas prérequis logique du présent chapitre).

## 2. Définitions

- **Convergence simple.** `(f_n)` converge simplement vers `f` sur `I` si pour tout `x ∈ I`, `f_n(x) → f(x)`. La limite `f` est définie sur `I`.
- **Convergence uniforme.** `(f_n)` converge uniformément vers `f` sur `I` si
  `sup_{x∈I} |f_n(x) − f(x)| → 0`.
  On note `||f_n − f||_∞` ce sup (éventuellement `+∞` si la différence n'est pas bornée).
- **Critère de Cauchy uniforme.** `(f_n)` converge uniformément ssi pour tout `ε > 0` il existe `N` tel que `p, q ≥ N ⇒ ∀x ∈ I, |f_p(x) − f_q(x)| ≤ ε`.
  *(Suffisance : pour `x` fixé, `(f_n(x))` est de Cauchy dans `R` ou `C`, donc convergente vers une limite `f(x)` ; l'inégalité passe à la limite `q → ∞` et donne l'uniformité.)*
- **Convergence normale.** `(f_n)` converge normalement si `∑ ||f_n||_∞ < ∞`. La convergence normale implique la convergence uniforme (voir §3.3), mais la réciproque est fausse.
- **Série de fonctions.** Pour `∑ f_n`, les sommes partielles `S_N = ∑_{n≤N} f_n` ; convergence simple/uniforme/normale de la série = celles de `(S_N)`. On écrit aussi `∑ ||f_n||_∞ < ∞` pour la convergence normale de la série.

## 3. Théorèmes fondamentaux

### 3.1 Continuité de la limite uniforme

Si chaque `f_n` est continue sur `I` et si `(f_n)` converge uniformément vers `f`, alors `f` est continue.

*Démonstration.* Fixons `x₀ ∈ I` et `ε > 0`. Choisissons `N` tel que `||f_N − f||_∞ ≤ ε`. Par continuité de `f_N` en `x₀`, il existe `δ > 0` tel que `|x − x₀| ≤ δ ⇒ |f_N(x) − f_N(x₀)| ≤ ε`. Alors
`|f(x) − f(x₀)| ≤ |f(x) − f_N(x)| + |f_N(x) − f_N(x₀)| + |f_N(x₀) − f(x₀)| ≤ 3ε`.
Donc `f` est continue en `x₀`. ∎

*Usage en contre-exemple.* Fiabilité : si des fonctions continues convergent simplement vers une fonction discontinue, la convergence ne peut pas être uniforme (contraposée immédiate).

### 3.2 Interversion limite et intégrale

Si `(f_n)` converge uniformément vers `f` sur un segment `[a, b]` et si chaque `f_n` est continue (plus généralement : intégrable avec une majoration intégrable commune — ici on reste au cadre continu du programme), alors

`lim ∫_a^b f_n = ∫_a^b f`.

*Démonstration.* `|∫_a^b (f_n − f)| ≤ ∫_a^b |f_n − f| ≤ (b−a)||f_n − f||_∞ → 0`. ∎

### 3.3 Convergence normale ⇒ uniforme ; séries

Si `∑ ||f_n||_∞ < ∞`, alors `∑ f_n` converge uniformément (et normalement) vers sa somme `S` ; de plus `|S(x) − S_N(x)| ≤ ∑_{n>N} ||f_n||_∞` pour tout `x`.

*Démonstration.* Pour `p > q`, `|S_p(x) − S_q(x)| ≤ ∑_{q<n≤p} ||f_n||_∞ ≤ ∑_{n>q} ||f_n||_∞`, indépendant de `x` et arbitrairement petit quand `q` est grand (reste d'une série convergente) : critère de Cauchy uniforme pour `(S_N)`. Le majorant du reste s'obtient en passant `p → ∞`. ∎

### 3.4 Interversion limite et dérivation

Soient `f_n` de classe `C¹` sur `[a, b]`. Supposons que `(f_n(x₀))` converge en un point `x₀` et que `(f_n')` converge uniformément vers `g`. Alors `(f_n)` converge uniformément vers une fonction `f` de classe `C¹` et `f' = g`.

*Démonstration.* Par la formule fondamentale : `f_n(x) = f_n(x₀) + ∫_{x₀}^x f_n'(t) dt`. Le membre de droite converge uniformément (constante convergente + intégrale uniformément convergente par 3.2 appliquée aux primitives) vers `f(x) = f(x₀)_lim + ∫_{x₀}^x g`. Donc `f` est `C¹` de dérivée `g`. ∎

*Versions séries.* Si `∑ f_n` converge simplement en un point et si `∑ f_n'` converge normalement, alors `∑ f_n` converge uniformément vers une somme `C¹` de dérivée `∑ f_n'`. (Même preuve appliquée aux sommes partielles.)

## 4. Méthodes standard

1. **Pour prouver l'uniformité** : majorer `sup |f_n − f|` par une quantité qui tend vers 0 (monotonie en `x` fréquente : sup atteint en un bord), ou établir la convergence normale.
2. **Pour réfuter l'uniformité** : exhiber `x_n` (dépendant de `n`) avec `|f_n(x_n) − f(x_n)|` ne tendant pas vers 0 ; ou utiliser 3.1 (limite discontinue de fonctions continues).
3. **Avant toute interversion** : écrire les hypothèses une à une et les vérifier séparément (continuité, convergence uniforme des dérivées pour dériver, etc.).

## 5. Exemples

**Exemple 1 (non-uniforme).** `f_n(x) = x^n` sur `[0,1]`. Convergence simple vers `f(x)=0` si `x<1`, `f(1)=1`. `f` est discontinue en `1` alors que les `f_n` sont continues : par contraposée de 3.1, convergence non uniforme. Directement : `||f_n − f||_∞ = 1` (sup atteint en `x=1`).

**Exemple 2 (uniforme sur tout segment `[0,a]`, `a<1`).** `∑ x^n` sur `[0,a]` : `||x^n||_∞ = a^n`, série géométrique convergente ⇒ convergence normale (3.3), somme `1/(1−x)`. Sur `[0,1[`, la convergence n'est pas uniforme : le reste `∑_{n>N} x^n = x^{N+1}/(1−x)` n'est pas borné uniformément (sup `+∞` quand `x → 1⁻`).

## 6. Exercices originaux (avec solutions)

**Exercice 1.** Étudier la convergence de `f_n(x) = x^n (1−x)` sur `[0,1]`.
*Solution.* Pour `x ∈ [0,1]`, `f_n(x) → 0` (si `x<1`, `x^n → 0` et `(1−x)` est borné ; en `x=1`, `f_n(1)=0`). De plus `0 ≤ f_n(x) ≤ 1/(n+1)` car `x^n(1−x)` est maximal en `x = n/(n+1)` (dérivation : maximum en `x=n/(n+1)`, valeur `(n/(n+1))^n · 1/(n+1) ≤ 1/(n+1)`) et tend vers 0. Donc convergence uniforme vers `0`. ∎

**Exercice 2.** Montrer que `∑_{n≥0} x^n/n!` converge uniformément sur tout segment `[−A, A]`, mais pas sur `R` tout entier.
*Solution.* Sur `[−A,A]`, `||x^n/n!||_∞ = A^n/n!` et `∑ A^n/n!` converge (exponentielle) : convergence normale ⇒ uniforme. Sur `R` entier, la convergence n'est pas uniforme : pour tout `N`, en `x = N+1 > 0`, tous les termes du reste sont positifs, donc `S(x) − S_N(x) ≥ x^{N+1}/(N+1)! = (N+1)^{N+1}/(N+1)! ≥ 1` car `(N+1)! ≤ (N+1)^{N+1}`. Le sup sur `R` du reste est donc `≥ 1` pour tout `N` : pas de convergence uniforme. ∎

**Exercice 3.** Soit `S(x) = ∑_{n≥1} x^n/n` pour `x ∈ [0,a]`, `a < 1`. Montrer que `S` est dérivable sur `[0,a]` et calculer `S'(x)`.
*Solution.* Sur `[0,a]`, `∑ x^n/n` converge (comparaison à la géométrique `a^n`). La série dérivée terme à terme est `∑ x^{n−1}` ; `||x^{n−1}||_∞ = a^{n−1}` sur `[0,a]`, série géométrique convergente : convergence normale des dérivées. Par 3.4 (version séries), `S'(x) = ∑_{n≥1} x^{n−1} = 1/(1−x)`. ∎

**Exercice 4 (contre-exemple à surveiller).** `f_n(x) = sin(nx)/n` sur `R`. Que dire de la convergence de `(f_n)` et de `(f_n')` ?
*Solution.* `|f_n| ≤ 1/n` : convergence uniforme vers `0`, donc `f = 0` est `C¹` de dérivée nulle. Mais `f_n'(x) = cos(nx)` ne converge simplement en aucun point sauf multiples de `π` (et même là pas uniformément : `||cos(nx) − 0||_∞ = 1`). Les hypothèses de 3.4 ne sont pas remplies — ce qui n'empêche pas `f` d'être dérivable : 3.4 est une condition suffisante, pas nécessaire. ∎

## 7. Erreurs fréquentes

- Croire que la convergence simple suffit pour intervertir limite et intégrale/dérivée : faux sans hypothèse uniforme (voir §5-6).
- Confondre convergence normale et uniforme : la normale est strictement plus forte.
- Appliquer 3.4 sans vérifier la convergence uniforme des **dérivées** (la convergence simple des `f_n` ne suffit pas).
- Négliger le point de convergence ponctuelle exigé dans 3.4 (sans lui, la primitive n'est déterminée qu'à une constante près par point).

## 8. Fiche résumé

| Outil | Condition à vérifier | Conclusion |
|---|---|---|
| Limite continue | Convergence uniforme + `f_n` continues | `f` continue |
| `∫ lim = lim ∫` | Convergence uniforme sur le segment | Égalité des intégrales |
| `(lim f_n)' = lim f_n'` | `f_n(x₀)` convergent + `f_n' → g` uniformément | `f` C¹, `f' = g` |
| Série normale | `∑ ||f_n||_∞ < ∞` | Uniforme, reste borné par la queue de série |

## 9. Sources et provenance

- Cadrage : programme officiel MP, partie analyse (suites et séries de fonctions) — à recouper avec le texte officiel avant publication.
- Rédaction indépendante MP Library (ce pilote), sans reprise des ouvrages Tout-en-un.
- **Statut : `DRAFT` auto-vérifié (Phase 2.56), en attente de relecture scientifique indépendante. Ne pas publier en l'état.**
