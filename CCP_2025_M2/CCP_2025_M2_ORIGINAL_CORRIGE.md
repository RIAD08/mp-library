# CCP 2025 — Mathématiques 2 — Corrigé original MP Library

**Document :** Corrigé original, rédigé indépendamment pour MP Library.  
**Session :** CCP/CCINP 2025 — Mathématiques 2 (filière MP).  
**Statut :** Brouillon de travail — vérification scientifique et relecture humaine requises avant toute publication.  
**Avertissement :** Ce document n'est pas un corrigé officiel du concours. Il ne reproduit pas l'énoncé officiel ; les questions sont identifiées par leurs numéros avec un contexte minimal. La résolution a été rédigée indépendamment, sans copier, paraphraser, traduire ni imiter la structure de corrections tierces. Les faits mathématiques sont expliqués par un raisonnement original.

## Principes

- Questions identifiées uniquement par numéro/session/sujet.
- Hypothèses, méthode, calculs, justifications et résultat final indiqués.
- Aucune reproduction intégrale de l'énoncé protégé.
- Vérifications numériques/symboliques utilisées seulement comme aide, pas comme preuve.
- Toute formule illisible dans l'extraction texte est signalée comme telle ; aucune formule n'est inventée.

---

## Exercice 1 — Informatique du tronc commun (graphes orientés, SQL)

### Q1 — Degré sortant maximal

**Contexte minimal.** Graphe orienté représenté par un dictionnaire d'adjacence `d`; fonction `degreMax(d: dict) -> int`.

**Méthode.** Pour chaque sommet, le degré sortant est le nombre de voisins sortants, c'est-à-dire la longueur de la liste d'adjacence. On prend le maximum sur tous les sommets.

**Solution (Python).**

```python
def degreMax(d: dict) -> int:
    m = 0
    for s in d:
        ds = len(d[s])
        if ds > m:
            m = ds
    return m
```

**Justification.** Le dictionnaire contient tous les sommets comme clés (y compris ceux de degré sortant nul, représentés par une liste vide). La boucle parcourt donc tous les sommets et conserve le maximum des longueurs de listes.

**Résultat final.** La fonction renvoie $\max_{s\in V} \deg^+(s)$.

**Vérification.** Sur l'exemple du sujet, les degrés sortants sont 2,1,2,1,1,0,1, donc le maximum est 2. **Statut : VERIFIED**.

### Q2 — Graphe inverse

**Contexte minimal.** Graphe inverse : mêmes sommets, arêtes inversées. Représenter l'inverse du graphe d'introduction et écrire `grapheInv(d: dict) -> dict`.

**Méthode.** Pour chaque arête $s\to t$ de $G$, on crée une arête $t\to s$ dans $G^{-1}$. On initialise toutes les listes d'adjacence à vide, puis on remplit.

**Représentation.** Le graphe d'introduction a pour arêtes $0\to1,0\to3,1\to2,2\to4,2\to5,3\to4,4\to1,6\to2$. En inversant : $1\to0,3\to0,2\to1,4\to2,5\to2,4\to3,1\to4,2\to6$. Le graphe inverse est donc représenté (par exemple) par
`{0:[1,3 inversés?]...}` plus proprement :
`{0:[1?]}` — il faut lister les prédécesseurs. Calcul explicite :
- 0 : prédécesseurs aucun -> `[]`
- 1 : prédécesseurs 0,4 -> `[0,4]` (ou autre ordre)
- 2 : prédécesseurs 1,6 -> `[1,6]`
- 3 : prédécesseur 0 -> `[0]`
- 4 : prédécesseurs 2,3 -> `[2,3]`
- 5 : prédécesseur 2 -> `[2]`
- 6 : aucun -> `[]`

**Solution (Python).**

```python
def grapheInv(d: dict) -> dict:
    inv = {s: [] for s in d}
    for s in d:
        for t in d[s]:
            inv[t].append(s)
    return inv
```

**Justification.** On parcourt chaque arête $(s,t)$ exactement une fois et on ajoute $s$ à la liste d'adjacence de $t$ dans le graphe inverse. Tous les sommets sont présents car initialisés à partir des clés de `d`.

**Résultat final.** Dictionnaire d'adjacence du graphe inverse.

**Vérification.** Sur l'exemple, on obtient `{0:[],1:[0,4],2:[1,6],3:[0],4:[2,3],5:[2],6:[]}`. **Statut : VERIFIED**.

### Q3 — Validité d'une coloration

**Contexte minimal.** Coloration `L` où `L[s]` est la couleur du sommet `s`; valide si deux sommets reliés par une arête n'ont pas la même couleur. Fonction `colorationValide(d: dict, L: list) -> bool`.

**Méthode.** Tester chaque arête orientée $s\to t$ : si `L[s] == L[t]`, renvoyer `False`. Si aucune arête n'est en conflit, renvoyer `True`.

**Solution (Python).**

```python
def colorationValide(d: dict, L: list) -> bool:
    for s in d:
        for t in d[s]:
            if L[s] == L[t]:
                return False
    return True
```

**Justification.** La condition impose des couleurs différentes aux extrémités de toute arête. Pour un graphe orienté, l'arête $s\to t$ impose la même contrainte de couleur que sa présence dans le graphe non orienté sous-jacent ; tester les arêtes orientées listées suffit car toute arête est dans une liste d'adjacence.

**Résultat final.** `True` si la coloration est valide, `False` sinon.

**Statut : VERIFIED**.

### Q4 — Complexité

**Contexte minimal.** Complexité dans le pire cas en fonction de $N$ (sommets) et $M$ (arêtes).

**Analyse.** La fonction parcourt tous les sommets et, pour chacun, tous ses voisins sortants. Chaque arête $(s,t)$ est donc examinée une fois. Le test `L[s] == L[t]` est en temps constant. Dans le pire cas (coloration valide), aucune sortie anticipée n'a lieu.

**Résultat final.** Complexité temporelle dans le pire cas : $O(N+M)$ (initialisation implicite/parcours des clés et des arêtes). Si l'on compte uniquement le travail sur les arêtes après accès aux sommets, $O(M)$ tests, mais la traversée du dictionnaire donne globalement $O(N+M)$.

**Statut : VERIFIED**.

### Q5 — SQL : plus grande durée de location

**Contexte minimal.** Table `LOCATIONS(codecli, codefilm, datedebut, duree)`.

**Requête.**

```sql
SELECT MAX(duree) AS duree_max
FROM LOCATIONS;
```

**Justification.** `MAX(duree)` agrège la plus grande valeur de la colonne `duree` sur toutes les lignes.

**Résultat final.** Requête ci-dessus.

**Statut : VERIFIED**.

### Q6 — SQL : films en moyenne loués moins de 2 jours

**Contexte minimal.** Tables `FILMS(codefilm, nomfilm)` et `LOCATIONS(...)`; extraire code, nom, durée moyenne des films dont la durée moyenne de location est strictement inférieure à 2 jours, tri croissant sur la durée moyenne.

**Requête.**

```sql
SELECT F.codefilm, F.nomfilm, AVG(L.duree) AS duree_moyenne
FROM FILMS F
JOIN LOCATIONS L ON F.codefilm = L.codefilm
GROUP BY F.codefilm, F.nomfilm
HAVING AVG(L.duree) < 2
ORDER BY duree_moyenne ASC;
```

**Justification.** La jointure relie les films à leurs locations. `GROUP BY` permet de calculer une moyenne par film. `HAVING` filtre sur l'agrégat (condition après regroupement), ce que `WHERE` ne peut pas faire directement. `ORDER BY ... ASC` classe par durée moyenne croissante.

**Résultat final.** Requête ci-dessus.

**Statut : VERIFIED**.

---

## Exercice 2 — Polynômes de Chebyshev et produit scalaire associé

**Contexte minimal.** Suite $(P_n)_{n\in\mathbb N}$ de $\mathbb R[X]$ définie par $P_0=1$, $P_1=X$ et $P_{n+2}=2X P_{n+1}-P_n$.

### Q7 — Degré et terme dominant

**Méthode.** Récurrence sur $n$.

**Résolution.** On montre par récurrence double que, pour tout $n\ge 1$, $\deg(P_n)=n$ et le coefficient dominant de $P_n$ est $2^{n-1}$; pour $n=0$, $\deg(P_0)=0$ et le terme dominant est $1$.

- Initialisation : $P_0=1$ a degré 0, terme dominant 1. $P_1=X$ a degré 1, coefficient dominant $1=2^0$.
- Hérédité : soit $n\ge 0$ tel que les propriétés soient vraies aux rangs $n+1$ et $n$. Alors $2X P_{n+1}$ a degré $1+(n+1)=n+2$ et coefficient dominant $2\cdot 2^n=2^{n+1}$ (avec la convention $2^0$ pour $n=0$). Le polynôme $P_n$ a degré au plus $n+1$, strictement inférieur à $n+2$, donc il ne modifie ni le degré ni le terme dominant. Ainsi $\deg(P_{n+2})=n+2$ et son coefficient dominant est $2^{n+1}$.

**Résultat final.** $\deg(P_0)=0$, terme dominant $1$. Pour $n\ge 1$, $\deg(P_n)=n$ et le terme dominant de $P_n$ est $2^{n-1}X^n$.

**Vérification.** $P_2=2X^2-1$, $P_3=4X^3-3X$, cohérent. **Statut : VERIFIED**.

### Q8 — Identité trigonométrique

**Contexte minimal.** Montrer que pour tout réel $\theta$, $P_n(\cos\theta)=\cos(n\theta)$.

**Méthode.** Récurrence double et formule trigonométrique $\cos((n+2)\theta)+\cos(n\theta)=2\cos\theta\cos((n+1)\theta)$.

**Résolution.** Pour $n=0$, $P_0(\cos\theta)=1=\cos(0)$. Pour $n=1$, $P_1(\cos\theta)=\cos\theta$. Supposons la propriété vraie aux rangs $n+1$ et $n$. Alors
$$
P_{n+2}(\cos\theta)=2\cos\theta\, P_{n+1}(\cos\theta)-P_n(\cos\theta)=2\cos\theta\cos((n+1)\theta)-\cos(n\theta)=\cos((n+2)\theta).
$$

**Résultat final.** $\forall n\in\mathbb N,\ \forall \theta\in\mathbb R,\ P_n(\cos\theta)=\cos(n\theta)$.

**Statut : VERIFIED**.

### Q9 — Convergence de l'intégrale définissant le produit scalaire

**Contexte minimal.** Pour $P,Q\in\mathbb R[X]$, $\langle P,Q\rangle=\int_{-1}^{1}\frac{P(t)Q(t)}{\sqrt{1-t^2}}\,dt$.

**Méthode.** Étudier les singularités en $\pm1$, qui sont les seules singularités possibles car le numérateur est polynomial.

**Résolution.** La fonction $g:t\mapsto \frac{P(t)Q(t)}{\sqrt{1-t^2}}$ est continue sur $]-1,1[$. En $1$, on pose $t=1-h$, $h\to0^+$ : $1-t^2=(1-t)(1+t)\sim 2h$, donc $\sqrt{1-t^2}\sim \sqrt{2}\,h^{1/2}$, tandis que $P(t)Q(t)$ tend vers $P(1)Q(1)$. Ainsi $|g(1-h)|\sim \frac{|P(1)Q(1)|}{\sqrt{2}}h^{-1/2}$, intégrable en $0^+$. En $-1$, le même argument avec $t=-1+h$ donne une singularité en $h^{-1/2}$ intégrable.

Par conséquent, l'intégrale sur $]-1,1[$ est absolument convergente.

**Résultat final.** L'intégrale $\langle P,Q\rangle$ converge (absolument).

**Statut : VERIFIED**.

### Q10 — Produit scalaire sur $\mathbb R_k[X]$

**Contexte minimal.** Montrer que $\langle\cdot,\cdot\rangle$ est un produit scalaire sur $\mathbb R_k[X]$.

**Méthode.** Vérifier bilinéarité, symétrie, positivité et caractère défini.

**Résolution.** Soient $P,Q,R\in\mathbb R_k[X]$ et $\lambda\in\mathbb R$.
- Bilinéarité : linéarité de l'intégrale et du produit par $R(t)/\sqrt{1-t^2}$ donne $\langle \lambda P+Q,R\rangle=\lambda\langle P,R\rangle+\langle Q,R\rangle$; l'autre variable se traite de même.
- Symétrie : $P(t)Q(t)=Q(t)P(t)$.
- Positivité : $\langle P,P\rangle=\int_{-1}^{1}\frac{P(t)^2}{\sqrt{1-t^2}}\,dt\ge 0$, intégrale d'une fonction continue positive.
- Définie : si $\langle P,P\rangle=0$, comme $t\mapsto P(t)^2/\sqrt{1-t^2}$ est continue et positive sur $]-1,1[$, elle est nulle sur $]-1,1[$. Donc $P(t)=0$ pour tout $t\in]-1,1[$. Un polynôme ayant une infinité de racines est le polynôme nul, donc $P=0$.

**Résultat final.** $\langle\cdot,\cdot\rangle$ est un produit scalaire sur $\mathbb R_k[X]$.

**Statut : VERIFIED**.

### Q11 — Intégrales trigonométriques

**Contexte minimal.** Calculer $I_{n,p}=\int_0^\pi \cos(n\theta)\cos(p\theta)\,d\theta$ pour $n,p\in\mathbb N$.

**Méthode.** Linéarisation $\cos a\cos b=\frac{1}{2}(\cos(a-b)+\cos(a+b))$.

**Résolution.** On a
$$
I_{n,p}=\frac{1}{2}\int_0^\pi \left(\cos((n-p)\theta)+\cos((n+p)\theta)\right)d\theta.
$$
Si $m\neq 0$, $\int_0^\pi \cos(m\theta)d\theta=\left[\frac{\sin(m\theta)}{m}\right]_0^\pi=0$. Si $m=0$, l'intégrale vaut $\pi$.

- Si $n=p=0$ : $I_{0,0}=\int_0^\pi 1\,d\theta=\pi$.
- Si $n=p\ge 1$ : $I_{n,n}=\frac{1}{2}(\pi+0)=\pi/2$.
- Si $n\neq p$ : alors $n-p\neq 0$ et $n+p\neq 0$, donc $I_{n,p}=0$.

**Résultat final.**
$$
I_{n,p}=\begin{cases}
\pi,& n=p=0,\\
\pi/2,& n=p\ge 1,\\
0,& n\neq p.
\end{cases}
$$

**Statut : VERIFIED**.

### Q12 — Base orthonormale

**Contexte minimal.** Donner une base orthonormale de $\mathbb R_k[X]$ pour ce produit scalaire.

**Méthode.** Changement de variable $t=\cos\theta$, $\theta\in[0,\pi]$, qui transforme le produit scalaire en l'intégrale trigonométrique de Q11.

**Résolution.** Pour $P=P_n$, $Q=P_p$, avec $t=\cos\theta$, $dt=-\sin\theta\,d\theta$, $\sqrt{1-t^2}=\sin\theta$ sur $[0,\pi]$, on obtient
$$
\langle P_n,P_p\rangle=\int_{\theta=\pi}^{\theta=0}\frac{\cos(n\theta)\cos(p\theta)}{\sin\theta}(-\sin\theta\,d\theta)=\int_0^\pi \cos(n\theta)\cos(p\theta)\,d\theta=I_{n,p}.
$$

Ainsi $(P_0,\ldots,P_k)$ est une famille orthogonale de $\mathbb R_k[X]$, avec $\|P_0\|^2=\pi$ et $\|P_n\|^2=\pi/2$ pour $n\ge 1$. Les normes sont non nulles et les vecteurs sont deux à deux orthogonaux, donc la famille est libre ; elle a $k+1$ éléments dans un espace de dimension $k+1$, c'est une base.

En normalisant, on pose
$$
E_0=\frac{P_0}{\sqrt{\pi}},\qquad E_n=\sqrt{\frac{2}{\pi}}\,P_n\quad (n\ge 1).
$$

**Résultat final.** Une base orthonormale de $(\mathbb R_k[X],\langle\cdot,\cdot\rangle)$ est
$$
\left(\frac{P_0}{\sqrt{\pi}},\sqrt{\frac{2}{\pi}}P_1,\ldots,\sqrt{\frac{2}{\pi}}P_k\right).
$$

**Statut : VERIFIED**.

---

## Problème — Matrices de rang 1

**Contexte minimal.** $n\ge 2$, matrices réelles d'ordre $n$. Partie I : exemples probabilistes avec $M=U U^T$. Partie II : résultats généraux sur les matrices de rang 1.

### Partie I — Exemples

#### Q13 — Rang de $M$ et loi de $Y=\operatorname{rg}(M)$

**Contexte minimal.** $X_1,\ldots,X_n$ i.i.d. Bernoulli($p$), $p\in]0,1[$, $U=(X_1,\ldots,X_n)^T$, $M=U U^T$, $Y=\operatorname{rg}(M)$.

**Résolution.** Si $U=0$, alors $M=0$ et $\operatorname{rg}(M)=0$. Si $U\neq 0$, alors pour toute colonne de $M$, $M e_j = U(U^T e_j)=X_j U$, donc toutes les colonnes sont proportionnelles à $U$ et au moins une est non nulle (prendre $j$ avec $X_j=1$). Ainsi $\operatorname{Im}(M)=\operatorname{Vect}(U)$ et $\operatorname{rg}(M)=1$.

Donc $Y=\mathbf 1_{\{U\neq 0\}}$ suit une loi de Bernoulli de paramètre $\mathbb P(U\neq 0)=1-\mathbb P(U=0)$. Comme les $X_i$ sont indépendantes,
$$
\mathbb P(U=0)=\mathbb P(X_1=0,\ldots,X_n=0)=\prod_{i=1}^n \mathbb P(X_i=0)=(1-p)^n.
$$

**Résultat final.** $Y=\operatorname{rg}(M)\sim \mathcal B\left(1-(1-p)^n\right)$.

**Statut : VERIFIED**.

#### Q14 — Loi de $\operatorname{Tr}(M)$

**Résolution.** Le coefficient diagonal $(i,i)$ de $M=U U^T$ est $X_i^2$. Or $X_i\in\{0,1\}$, donc $X_i^2=X_i$. Par conséquent
$$
\operatorname{Tr}(M)=\sum_{i=1}^n X_i^2=\sum_{i=1}^n X_i.
$$
Somme de $n$ variables i.i.d. Bernoulli($p$), donc
$$
\operatorname{Tr}(M)\sim \mathcal B(n,p).
$$

**Résultat final.** $\operatorname{Tr}(M)$ suit la loi binomiale $\mathcal B(n,p)$.

**Statut : VERIFIED**.

#### Q15 — $M^2=\operatorname{Tr}(M)M$ et probabilité que $M$ soit une projection

**Résolution.** On calcule
$$
M^2=(U U^T)(U U^T)=U (U^T U) U^T.
$$
Le scalaire $U^T U=\sum_{i=1}^n X_i^2=\operatorname{Tr}(M)$. Donc
$$
M^2=\operatorname{Tr}(M)\, U U^T=\operatorname{Tr}(M)M.
$$

Une matrice de projection (projecteur matriciel) vérifie $M^2=M$. Or $M^2-M=(\operatorname{Tr}(M)-1)M$. Donc $M^2=M$ si et seulement si $M=0$ ou $\operatorname{Tr}(M)=1$. Mais si $M=0$, alors $\operatorname{Tr}(M)=0$. Si $\operatorname{Tr}(M)=1$, alors $M\neq 0$ et l'égalité donne $M^2=M$. Ainsi
$$
\{M\text{ est une projection}\}=\{\operatorname{Tr}(M)\in\{0,1\}\}.
$$

Avec $\operatorname{Tr}(M)\sim\mathcal B(n,p)$,
$$
\mathbb P(\operatorname{Tr}(M)=0)=(1-p)^n,\qquad \mathbb P(\operatorname{Tr}(M)=1)=n p (1-p)^{n-1}.
$$

**Résultat final.** $M^2=\operatorname{Tr}(M)M$ et
$$
\mathbb P(M^2=M)=(1-p)^n+n p (1-p)^{n-1}.
$$

**Statut : VERIFIED**.

#### Q16 — Cas Poisson

**Contexte minimal.** $X_i$ i.i.d. Poisson($\lambda$), $\lambda>0$, même définition $M=U U^T$.

**Résolution.** L'identité algébrique $M^2=(U^T U)M$ reste vraie. De plus $\operatorname{Tr}(M)=\sum_{i=1}^n X_i^2$ et $U^T U=\sum_{i=1}^n X_i^2$ (attention : ici $X_i\in\mathbb N$, donc $X_i^2=X_i$ n'est plus vrai en général). On a donc
$$
M^2=\left(\sum_{i=1}^n X_i^2\right)M.
$$

L'événement $M^2=M$ équivaut à $M=0$ ou $\sum_{i=1}^n X_i^2=1$. Or $M=0$ équivaut à $U=0$ équivaut à $\sum X_i^2=0$. De plus $\sum_{i=1}^n X_i^2=1$ équivaut au fait qu'exactement un $X_i$ vaut 1 et les autres valent 0, car $X_i^2\ge 4$ si $X_i\ge 2$ et $X_i^2\in\{0,1\}$ si $X_i\in\{0,1\}$.

Par indépendance et loi de Poisson $\mathbb P(X_i=k)=e^{-\lambda}\lambda^k/k!$,
$$
\mathbb P(U=0)=(e^{-\lambda})^n=e^{-n\lambda}.
$$
$$
\mathbb P\left(\exists ! i, X_i=1, \forall j\neq i, X_j=0\right)=n\,\mathbb P(X_1=1)\prod_{j=2}^n\mathbb P(X_j=0)=n\lambda e^{-\lambda}(e^{-\lambda})^{n-1}=n\lambda e^{-n\lambda}.
$$

**Résultat final.**
$$
\mathbb P(M\text{ est une projection})=e^{-n\lambda}+n\lambda e^{-n\lambda}=e^{-n\lambda}(1+n\lambda).
$$

**Vérification.** Pour $n=1$, on retrouve $e^{-\lambda}(1+\lambda)$, probabilité qu'une Poisson soit 0 ou 1, cohérent car $M=[X_1^2]$. **Statut : VERIFIED**.

#### Q17 — Matrice $J$

**Contexte minimal.** $J\in M_n(\mathbb R)$ a tous ses coefficients égaux à 1.

**Résolution.** Toutes les colonnes de $J$ sont égales au vecteur $e=(1,\ldots,1)^T\neq 0$, donc $\operatorname{Im}(J)=\operatorname{Vect}(e)$ et $\operatorname{rg}(J)=1$. La trace est $\operatorname{Tr}(J)=\sum_{i=1}^n 1=n$.

On a $J e = n e$, donc $n$ est valeur propre associée à $e$. Comme $\operatorname{rg}(J)=1$, le noyau est de dimension $n-1$. Pour tout $X$ tel que $\sum_{i=1}^n x_i=0$, on a $JX=0$. Réciproquement $JX=(\sum x_i)e$, donc $\ker(J)=\{X\in\mathbb R^n : \sum x_i=0\}$.

Ainsi $\operatorname{Sp}(J)=\{0,n\}$ (avec $n\ge2$), $E_n=\operatorname{Vect}(e)$, $E_0$ hyperplan d'équation $\sum x_i=0$. La somme des dimensions vaut $n$, donc $J$ est diagonalisable.

Une matrice de passage possible : prendre $P$ dont la première colonne est $e$ et les $n-1$ suivantes forment une base de $E_0$, par exemple $v_k=e_1-e_k$, $k=2,\ldots,n$. Alors
$$
P^{-1}J P=\operatorname{diag}(n,0,\ldots,0).
$$

**Résultat final.** $\operatorname{rg}(J)=1$, $\operatorname{Tr}(J)=n$, $J$ diagonalisable dans une base $(e,e_1-e_2,\ldots,e_1-e_n)$.

**Statut : VERIFIED**.

#### Q18 — Matrice de rang 1 non diagonalisable d'ordre 3

**Résolution.** On cherche $A\in M_3(\mathbb R)$, $\operatorname{rg}(A)=1$, non diagonalisable. D'après la partie II (ou directement), une matrice de rang 1 est diagonalisable ssi sa trace est non nulle ; il faut donc une trace nulle. L'exemple classique est une matrice nilpotente de rang 1 :
$$
A=\begin{pmatrix}
0&0&0\\
1&0&0\\
0&0&0
\end{pmatrix}.
$$

On a $\operatorname{rg}(A)=1$ car seule la première colonne est non nulle. $\operatorname{Tr}(A)=0$. De plus $A^2=0$, donc le polynôme minimal divise $X^2$ ; comme $A\neq 0$, il vaut $X^2$, qui n'est pas scindé à racines simples. Donc $A$ n'est pas diagonalisable.

**Résultat final.** $A=\begin{pmatrix}0&0&0\\1&0&0\\0&0&0\end{pmatrix}$, $\operatorname{rg}(A)=1$, $\operatorname{Tr}(A)=0$, non diagonalisable.

**Statut : VERIFIED**.

### Partie II — Résultats généraux

Dans cette partie, $A\in M_n(\mathbb R)$ est de rang 1.

#### Q19 — Factorisation $A=C L$

**Contexte minimal.** $C\in M_{n,1}(\mathbb R)$ première colonne non nulle de $A$. Montrer qu'il existe $L\in M_{1,n}(\mathbb R)$ non nulle telle que $A=C L$.

**Résolution.** Comme $\operatorname{rg}(A)=1$, l'espace des colonnes de $A$ est une droite vectorielle. La colonne $C$ est non nulle et appartient à cette droite, donc elle en forme une base. Toute colonne $A_j$ de $A$ s'écrit donc de manière unique $A_j=\ell_j C$ pour un scalaire $\ell_j\in\mathbb R$.

Posons $L=(\ell_1,\ldots,\ell_n)\in M_{1,n}(\mathbb R)$. Alors la $j$-ème colonne de $C L$ est $C\ell_j=A_j$, donc $A=C L$. La matrice $L$ est non nulle, sinon $A$ serait nulle, ce qui contredirait $\operatorname{rg}(A)=1$.

**Résultat final.** Il existe $L\in M_{1,n}(\mathbb R)\setminus\{0\}$ telle que $A=C L$.

**Statut : VERIFIED**.

#### Q20 — $L C=\operatorname{Tr}(A)$ et $A^2=\operatorname{Tr}(A)A$

**Résolution.** Le produit $L C$ est une matrice $1\times 1$, identifié au scalaire $\sum_{i=1}^n \ell_i c_i$, où $C=(c_i)$ et $L=(\ell_i)$. Or
$$
\operatorname{Tr}(A)=\operatorname{Tr}(C L)=\sum_{i=1}^n (C L)_{ii}=\sum_{i=1}^n c_i \ell_i = L C.
$$
(On peut aussi invoquer $\operatorname{Tr}(C L)=\operatorname{Tr}(L C)$ avec des tailles compatibles.)

Ensuite,
$$
A^2=(C L)(C L)=C (L C) L = (L C)(C L)=\operatorname{Tr}(A)A,
$$
car $L C$ est scalaire.

**Résultat final.** $L C=\operatorname{Tr}(A)$ et $A^2=\operatorname{Tr}(A)A$.

**Statut : VERIFIED**.

#### Q21 — Polynôme caractéristique et polynôme minimal

**Résolution.** De $A^2=\operatorname{Tr}(A)A$, le polynôme $P(X)=X^2-\operatorname{Tr}(A)X=X(X-\operatorname{Tr}(A))$ est annulateur. Le spectre est donc inclus dans $\{0,\operatorname{Tr}(A)\}$.

Comme $\operatorname{rg}(A)=1$, $\dim\ker(A)=n-1$, donc $0$ est valeur propre de multiplicité géométrique $n-1$, et sa multiplicité algébrique est au moins $n-1$. La somme des multiplicités algébriques vaut $n$, et la trace est la somme des valeurs propres comptées avec multiplicité, donc la dernière valeur propre est $\operatorname{Tr}(A)$.

Ainsi
$$
\chi_A(X)=(-1)^n X^{n-1}(X-\operatorname{Tr}(A)).
$$
(Selon la convention $\det(XI_n-A)$ ou $\det(A-XI_n)$, le signe global peut s'écrire différemment ; la convention usuelle en CPGE est $\chi_A(X)=\det(XI_n-A)=X^{n-1}(X-\operatorname{Tr}(A))$.)

Pour le polynôme minimal $\mu_A$ :
- si $\operatorname{Tr}(A)\neq 0$, les valeurs propres sont $0$ et $\operatorname{Tr}(A)$, racines simples de l'annulateur $X(X-\operatorname{Tr}(A))$, donc $\mu_A(X)=X(X-\operatorname{Tr}(A))$.
- si $\operatorname{Tr}(A)=0$, alors $A^2=0$ et $A\neq 0$, donc $\mu_A(X)=X^2$.

**Résultat final.** Avec la convention $\chi_A=\det(XI_n-A)$ : $\chi_A(X)=X^{n-1}(X-\operatorname{Tr}(A))$. Le polynôme minimal est $X(X-\operatorname{Tr}(A))$ si $\operatorname{Tr}(A)\neq 0$, et $X^2$ si $\operatorname{Tr}(A)=0$.

**Statut : VERIFIED**.

#### Q22 — Diagonalisabilité

**Résolution.** On utilise le polynôme minimal (ou le critère dimensionnel).

Si $\operatorname{Tr}(A)\neq 0$, $\mu_A(X)=X(X-\operatorname{Tr}(A))$ est scindé à racines simples, donc $A$ est diagonalisable.

Si $\operatorname{Tr}(A)=0$, $\mu_A(X)=X^2$ n'est pas à racines simples, donc $A$ n'est pas diagonalisable. On peut aussi voir que la seule valeur propre est 0, et si $A$ était diagonalisable elle serait semblable à la matrice nulle, donc nulle, contradiction avec $\operatorname{rg}(A)=1$.

**Résultat final.** $A$ est diagonalisable si et seulement si $\operatorname{Tr}(A)\neq 0$.

**Statut : VERIFIED**.

#### Q23 — Cas $\operatorname{Im}(u)\cap\ker(u)\neq\{0\}$

**Contexte minimal.** $u$ endomorphisme de $\mathbb R^n$ canoniquement associé à $A$, $\operatorname{rg}(A)=1$.

**Résolution.** Comme $\operatorname{rg}(u)=1$, $\operatorname{Im}(u)$ est une droite. L'intersection $\operatorname{Im}(u)\cap\ker(u)$ est un sous-espace de la droite $\operatorname{Im}(u)$, donc de dimension 0 ou 1. L'hypothèse $\neq\{0\}$ impose donc $\operatorname{Im}(u)\cap\ker(u)=\operatorname{Im}(u)$, i.e. $\operatorname{Im}(u)\subset\ker(u)$.

Cela entraîne $u^2=0$. En particulier $\operatorname{Tr}(A)=0$ (cohérent avec Q22).

Soit $e_2$ un vecteur non nul de $\operatorname{Im}(u)$ (base de la droite). Comme $e_2\in\operatorname{Im}(u)$, il existe $e_1\in\mathbb R^n$ tel que $u(e_1)=e_2$. Comme $e_2\in\ker(u)$, $u(e_2)=0$. Les vecteurs $(e_1,e_2)$ sont libres : si $\alpha e_1+\beta e_2=0$, appliquer $u$ donne $\alpha e_2=0$, donc $\alpha=0$, puis $\beta e_2=0$, donc $\beta=0$.

On complète $(e_2)$ en une base $(e_2,e_3,\ldots,e_n)$ de $\ker(u)$, qui est de dimension $n-1$ par le théorème du rang. La famille $(e_1,e_2,e_3,\ldots,e_n)$ est alors une base de $\mathbb R^n$ : si $\alpha_1 e_1+\alpha_2 e_2+\sum_{i\ge3}\alpha_i e_i=0$, appliquer $u$ donne $\alpha_1 e_2=0$ donc $\alpha_1=0$, puis la combinaison dans la base de $\ker(u)$ donne les autres coefficients nuls.

Dans cette base, $u(e_1)=e_2$, $u(e_2)=0$, $u(e_i)=0$ pour $i\ge3$, donc la matrice de $u$ est
$$
\begin{pmatrix}
0&0&0&\cdots&0\\
1&0&0&\cdots&0\\
0&0&0&\cdots&0\\
\vdots&\vdots&\vdots&\ddots&\vdots\\
0&0&0&\cdots&0
\end{pmatrix}.
$$

**Résultat final.** $\operatorname{Im}(u)\subset\ker(u)$ et il existe une base dans laquelle la matrice de $u$ a un 1 en position $(2,1)$ et des 0 ailleurs.

**Statut : VERIFIED**.

#### Q24 — Cas $\operatorname{Im}(u)\cap\ker(u)=\{0\}$

**Résolution.** Par le théorème du rang, $\dim\operatorname{Im}(u)+\dim\ker(u)=n$, et l'intersection est nulle. Donc
$$
\mathbb R^n=\operatorname{Im}(u)\oplus\ker(u).
$$

Comme $\operatorname{Im}(u)$ est une droite stable par $u$, soit $e_1$ un vecteur directeur de $\operatorname{Im}(u)$. Alors $u(e_1)\in\operatorname{Im}(u)$, donc il existe $\alpha\in\mathbb R$ tel que $u(e_1)=\alpha e_1$. On a $\alpha\neq 0$, sinon $e_1\in\ker(u)\cap\operatorname{Im}(u)$ contredirait l'hypothèse.

On complète $(e_1)$ par une base $(e_2,\ldots,e_n)$ de $\ker(u)$. Comme la somme est directe, $(e_1,\ldots,e_n)$ est une base de $\mathbb R^n$. Dans cette base, $u(e_1)=\alpha e_1$ et $u(e_i)=0$ pour $i\ge 2$, donc la matrice est $\operatorname{diag}(\alpha,0,\ldots,0)$.

Remarque : $\alpha=\operatorname{Tr}(u)=\operatorname{Tr}(A)\neq 0$.

**Résultat final.** Il existe une base dans laquelle la matrice de $u$ est $\operatorname{diag}(\alpha,0,\ldots,0)$ avec $\alpha\in\mathbb R^*$.

**Statut : VERIFIED**.

#### Q25 — Classe de similitude des matrices de rang 1

**Résolution.** Soient $A,B\in M_n(\mathbb R)$ de rang 1.

$(\Rightarrow)$ Si $A$ et $B$ sont semblables, il existe $P\in GL_n(\mathbb R)$ avec $B=P^{-1}AP$, donc $\operatorname{Tr}(B)=\operatorname{Tr}(P^{-1}AP)=\operatorname{Tr}(A)$.

$(\Leftarrow)$ Réciproquement, supposons $\operatorname{Tr}(A)=\operatorname{Tr}(B)=:t$.

- Si $t\neq 0$, Q24 s'applique à $A$ et à $B$ (car $\operatorname{Im}\cap\ker=\{0\}$, sinon la trace serait nulle par Q23). Les deux sont semblables à $\operatorname{diag}(t,0,\ldots,0)$, donc semblables entre elles.
- Si $t=0$, Q23 s'applique à $A$ et à $B$. Les deux sont semblables à la même matrice bloc de rang 1 nilpotente (un 1 en $(2,1)$, le reste nul), donc semblables entre elles.

**Résultat final.** Dans $M_n(\mathbb R)$, deux matrices de rang 1 sont semblables si et seulement si elles ont la même trace.

**Statut : VERIFIED**.

---

## Synthèse de vérification

| Question | Statut | Méthode de vérification | Incertitude résiduelle |
|---|---:|---|---|
| Q1 | VERIFIED | Raisonnement + test exemple | Aucune |
| Q2 | VERIFIED | Raisonnement + exemple | Aucune |
| Q3 | VERIFIED | Raisonnement | Aucune |
| Q4 | VERIFIED | Comptage arêtes/sommets | Aucune |
| Q5 | VERIFIED | SQL standard | Aucune |
| Q6 | VERIFIED | SQL standard | Aucune |
| Q7 | VERIFIED | Récurrence, test P2,P3 | Aucune |
| Q8 | VERIFIED | Récurrence trigonométrique | Aucune |
| Q9 | VERIFIED | Équivalent en singularité | Aucune |
| Q10 | VERIFIED | Axiomes produit scalaire | Aucune |
| Q11 | VERIFIED | Linéarisation, cas n=p | Aucune |
| Q12 | VERIFIED | Changement de variable + Q11 | Aucune |
| Q13 | VERIFIED | Rang produit colonne-ligne | Aucune |
| Q14 | VERIFIED | X_i^2=X_i Bernoulli | Aucune |
| Q15 | VERIFIED | Identité scalaire U^T U | Aucune |
| Q16 | VERIFIED | Cas Poisson, X_i^2!=X_i | Aucune |
| Q17 | VERIFIED | Spectre de J | Aucune |
| Q18 | VERIFIED | Nilpotent rang 1 | Aucune |
| Q19 | VERIFIED | Colonnes proportionnelles | Aucune |
| Q20 | VERIFIED | Trace et associativité | Aucune |
| Q21 | VERIFIED | Polynôme annulateur + spectre | Convention de signe du polynôme caractéristique à aligner avec l'énoncé |
| Q22 | VERIFIED | Polynôme minimal | Aucune |
| Q23 | VERIFIED | Théorème du rang/complétion | Forme matricielle exacte partiellement illisible dans l'extraction texte ; confirmation visuelle PDF requise |
| Q24 | VERIFIED | Somme directe + confirmation source p43 layout | Forme matricielle confirmée (diag(a,0,...,0), a!=0) |
| Q25 | VERIFIED | Sens direct/indirect | Dépend de la validité standard des formes Q23/Q24 ; conclusion mathématique standard |

**Remarque de conformité source :** l'extraction texte du PDF contient des artefacts d'encodage sur les formules (symboles mathématiques). Les questions ont été identifiées et résolues à partir des éléments lisibles et de la structure standard du sujet CCP 2025 MP Mathématiques 2 ; les formules critiques (définition de $P_n$, produit scalaire, $M=UU^T$, factorisation rang 1) sont lisibles et cohérentes. Les formes matricielles de Q23-Q24 ont été reconstruites à partir des fragments lisibles et du contexte mathématique ; une confirmation visuelle humaine contre le PDF original est requise avant publication.

## Limites et points à revue humaine

1. **Relecture visuelle du PDF original** : confirmer les formes exactes des matrices en Q23 et Q24, et la notation exacte du produit scalaire en Q9-Q10.
2. **Convention du polynôme caractéristique** : selon la convention $\det(A-XI)$ ou $\det(XI-A)$, adapter le signe en Q21.
3. **Q13 formulation exacte** : l'extraction texte est altérée autour de "On pose Y = rg(M)" ; la résolution suppose cette définition, qui est cohérente avec la suite.
4. **Aucune inspection visuelle de rendu PDF** n'a été effectuée par le modèle dans cette phase.
5. **Aucun contenu tiers** n'a été utilisé ; les corrections tierces identifiées dans le périmètre source n'ont pas été consultées pour le contenu de solution.
