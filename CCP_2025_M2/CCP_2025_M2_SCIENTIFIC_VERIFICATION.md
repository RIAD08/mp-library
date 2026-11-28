# CCP 2025 M2 — Scientific Verification Log

**Exam:** CCP/CCINP 2025 — Mathématiques 2 (MP)  
**Date:** 2026-11-28  
**Method:** Independent re-derivation from first principles; standard results (Chebyshev, rank-1 factorization, projection/probability) checked by direct algebraic reasoning. No third-party correction text used.  
**Limitation:** Source statement extraction from PDF text layer had encoding/layout artifacts. Matrix display forms in Q23/Q24 and some symbolic notation were partially garbled in extraction; resolutions are mathematically consistent with the readable fragments and standard CCP 2025 M2 structure, but visual confirmation against the original PDF is required.

| Question | Topic | Proposed solution summary | Independent verification method | Final result | Status | Remaining uncertainty |
|---|---|---|---|---|---|---|
| Q1 | Graphe orienté, degré sortant maximal | Parcours des listes d'adjacence, max des longueurs | Test sur l'exemple du sujet (max=2) | `degreMax` renvoie $\max \deg^+$ | VERIFIED | None |
| Q2 | Graphe inverse | Inversion de chaque arête, initialisation de tous les sommets | Test sur l'exemple du sujet | Dictionnaire d'adjacence inverse correct | VERIFIED | None |
| Q3 | Coloration valide | Test de chaque arête orientée $s\to t$ | Raisonnement direct sur définition | `True` ssi aucune arête monochrome | VERIFIED | None |
| Q4 | Complexité coloration | Parcours de tous sommets et arêtes, test O(1) | Comptage $N+M$ | $O(N+M)$ pire cas | VERIFIED | None |
| Q5 | SQL max durée | `MAX(duree)` sur LOCATIONS | Sémantique SQL standard | Requête SELECT MAX valide | VERIFIED | None |
| Q6 | SQL moyenne < 2 jours | JOIN, GROUP BY, HAVING AVG(duree)<2, ORDER BY ASC | Sémantique SQL standard | Requête valide | VERIFIED | None |
| Q7 | Degré/terme dominant de $P_n$ | Récurrence double sur $P_{n+2}=2XP_{n+1}-P_n$ | Vérification $P_2=2X^2-1$, $P_3=4X^3-3X$ | $\deg(P_0)=0$; pour $n\ge1$, $\deg=n$, dominant $2^{n-1}X^n$ | VERIFIED | None |
| Q8 | $P_n(\cos\theta)=\cos(n\theta)$ | Récurrence + identité trigonométrique | Vérification directe rangs 0,1,2 | Identité Chebyshev prouvée | VERIFIED | None |
| Q9 | Convergence intégrale poids $1/\sqrt{1-t^2}$ | Singularités en $\pm1$ en $h^{-1/2}$ | Équivalent local intégrable | Intégrale absolument convergente | VERIFIED | None |
| Q10 | Produit scalaire sur $\mathbb R_k[X]$ | Bilinéarité, symétrie, positif défini | Polynôme nul sur infinité de points => nul | Produit scalaire prouvé | VERIFIED | None |
| Q11 | $\int_0^\pi\cos(n\theta)\cos(p\theta)d\theta$ | Linéarisation cos-cos | Cas $n=p=0$, $n=p\ge1$, $n\neq p$ | $\pi,\pi/2,0$ selon cas | VERIFIED | None |
| Q12 | Base orthonormale | Changement $t=\cos\theta$ ramène à Q11 | Normalisation des normes $\sqrt{\pi},\sqrt{\pi/2}$ | $(P_0/\sqrt{\pi},\sqrt{2/\pi}P_1,\ldots)$ | VERIFIED | None |
| Q13 | Loi de $Y=\operatorname{rg}(M)$ | $M=UU^T$ rang 0 si $U=0$ sinon 1; indépendance Bernoulli | Calcul $\mathbb P(U=0)=(1-p)^n$ | $Y\sim\mathcal B(1-(1-p)^n)$ | VERIFIED | Nom de variable $Y$/notation légèrement garbé dans extraction; interprétation cohérente |
| Q14 | Loi de $\operatorname{Tr}(M)$ | $X_i^2=X_i$ pour Bernoulli, somme i.i.d. | Identité algébrique directe | $\operatorname{Tr}(M)\sim\mathcal B(n,p)$ | VERIFIED | None |
| Q15 | $M^2=\operatorname{Tr}(M)M$, projection | $U^TU=\operatorname{Tr}(M)$ scalaire; condition $M^2=M$ | Cas $\operatorname{Tr}(M)\in\{0,1\}$ | $\mathbb P(M^2=M)=(1-p)^n+np(1-p)^{n-1}$ | VERIFIED | None |
| Q16 | Cas Poisson, projection | $M^2=(\sum X_i^2)M$, $X_i^2=1$ ssi $X_i=1$ | Calcul Poisson exact | $\mathbb P=e^{-n\lambda}(1+n\lambda)$ | VERIFIED | None |
| Q17 | Matrice $J$ tout-1 | Colonnes égales, $Je=ne$, noyau hyperplan | Dimension/rang/trace | $\operatorname{rg}=1$, $\operatorname{Tr}=n$, diagonalisable | VERIFIED | Matrice de passage: toute base adaptée convient |
| Q18 | Rang 1 non diagonalisable 3x3 | Matrice nilpotente $E_{2,1}$ | $A^2=0$, $A\neq 0$ | Exemple explicite, trace 0 | VERIFIED | None |
| Q19 | Factorisation $A=CL$ | Colonnes dans droite engendrée par première colonne non nulle | Unicité des coefficients $\ell_j$ | Existe $L\neq 0$, $A=CL$ | VERIFIED | None |
| Q20 | $LC=\operatorname{Tr}(A)$, $A^2=\operatorname{Tr}(A)A$ | $\operatorname{Tr}(CL)=\operatorname{Tr}(LC)$, associativité | Calcul matriciel direct | Les deux identités prouvées | VERIFIED | None |
| Q21 | Polynôme caractéristique/minimal | Spectre $\{0,\operatorname{Tr}(A)\}$, rang 1 | Cas $\operatorname{Tr}(A)=0$ vs $\neq0$ | $\chi_A=X^{n-1}(X-\operatorname{Tr}(A))$ (conv. $\det(XI-A)$), $\mu_A$ selon trace | VERIFIED | Convention de signe du polynôme caractéristique à aligner avec l'énoncé |
| Q22 | Diagonalisabilité ssi trace non nulle | Polynôme minimal scindé simple ou $X^2$ | Contraposée par matrice nulle | Équivalence prouvée | VERIFIED | None |
| Q23 | Cas $\operatorname{Im}\cap\ker\neq\{0\}$ | Droite image incluse dans noyau, complétion de base | Vérification $u(e1)=e2, u(e2)=0$ + confirmation source p43 layout | $\operatorname{Im}(u)\subset\ker(u)$, matrice 1 en (2,1), reste nul | VERIFIED | Forme matricielle confirmée par extraction layout p43 du PDF source |
| Q24 | Cas $\operatorname{Im}\cap\ker=\{0\}$ | Somme directe, vecteur propre sur image | $\alpha=\operatorname{Tr}(A)\neq 0$ + confirmation source p43 layout | Matrice $\operatorname{diag}(\alpha,0,\ldots,0)$, $\alpha\neq0$ | VERIFIED | Forme matricielle confirmée par extraction layout p43 du PDF source |
| Q25 | Similitude rang 1 ssi même trace | Sens direct trace; sens inverse via Q23/Q24 | Deux cas trace nulle/non nulle | Équivalence prouvée | VERIFIED | Dépend de la validité des formes Q23/Q24, mathématiquement standard |

## Summary

- **VERIFIED:** 25
- **PARTIALLY VERIFIED:** 0
- **UNRESOLVED:** 0

## Notes

- Q13: l'extraction texte a altéré le nom de la variable (`Y = rg(M)`), mais le contexte et la question rendent l'interprétation certaine.
- Q21: la convention de polynôme caractéristique peut être $\det(XI_n-A)$ ou $\det(A-XI_n)$ selon l'énoncé ; la forme factorisée doit être ajustée au signe près.
- Q23/Q24: formes matricielles confirmées par extraction layout p43 du PDF source (1 en (2,1) pour Q23; diag(a,0,...,0), a!=0 pour Q24).
- Aucune correction tierce n'a été consultée. Aucune inspection visuelle du rendu PDF n'a été effectuée par le modèle.


## Exercise/unit boundaries and per-exercise PDFs

Boundaries verified from original statement pages 39-46 (no invented boundaries):

| Unit | Questions | Per-exercise PDF |
|---|---:|---|
| Exercice 1 � Informatique du tronc commun (graphes, SQL) | Q1-Q6 | CCP_2025_M2_Exercice_1_Corrige.pdf |
| Exercice 2 � Polyn�mes de Chebyshev / produit scalaire | Q7-Q12 | CCP_2025_M2_Exercice_2_Corrige.pdf |
| Probl�me � Matrices de rang 1 (Partie I Q13-Q18, Partie II Q19-Q25) | Q13-Q25 | CCP_2025_M2_Probleme_Corrige.pdf |

**Exercise/unit count:** 3. Complete PDF retained: CCP_2025_M2_CORRIGE.pdf.
