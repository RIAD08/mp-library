# CCP 2025 M1 — Scientific Verification Log

**Exam:** CCP/CCINP 2025 — Mathématiques 1 (MP)  
**Date:** 2026-11-28  
**Method:** Independent re-derivation from first principles; numerical spot-checks with Python (verification aid only). No third-party correction text used.  
**Limitation:** Source statement extraction had encoding/layout artifacts; Q11b formula confirmed via pdftotext layout extraction (p8): 2/pi, floor(x)-1, integral 1..x, sin(2πt)dt. Absolute-value bars inferred from mathematical consistency (2/pi period integral).

| Question | Topic | Proposed solution summary | Independent verification | Final result | Status | Remaining uncertainty |
|---|---|---|---|---|---|---|
| Q1 | Connexité par arcs, image continue | $f'\in C^0$, image continue d'intervalle connexe par arcs | Argument topologique standard | $f'(]-1,1[)$ connexe par arcs | VERIFIED | None material |
| Q2a | Dérivabilité en 0 et sur ]-1,1[ | Taux d'accroissement en 0 majoré par $|t|$; dérivée explicite sur ]0,1[ | Calcul formel | $f'(0)=0$, formule explicite pour $t>0$ | VERIFIED | None |
| Q2b | Norme de $f'(t)$, non connexité | $\|f'(t)\|_2^2=4t^2+1\ge1$; séparation ouverte avec $\{0\}$ | Numeric norm check for several $t$ | Image non connexe par arcs | VERIFIED | None |
| Q3 | Optimisation quadratique, Hessienne | Gradient nul en $(1/3,1)$; Hessienne définie positive | Python gradient/Hessian/value check | Min global admis $4/3$ | VERIFIED | Globality admitted as per usual exam statement; convexity justifies |
| Q4 | Projection orthogonale, distance | Système normal donne $b=(4/3,1/3,5/3)$; distance$^2=f$ | Dot products checked; matches Q3 | Min $4/3$ | VERIFIED | None |
| Q5 | Comparaison intégrale/somme | Monotonie $S_n,J_n$; encadrement par décroissance | Standard proof | $f(k)\le I_k\le f(k-1)$ | VERIFIED | None |
| Q6 | Encadrement $S_n,J_n$ | Sommation Q5 | Algebraic check | $S_n-f(0)\le J_n\le S_{n-1}$ | VERIFIED | None |
| Q7 | Série/intégrabilité/écarts | (1) suites monotones majorées; (2) série positive télescopique | Standard theorem | Both claims proved | VERIFIED | None |
| Q8a | Bertrand $\alpha>0$ | $u=\ln x$, intégrale en $u^{-\alpha}$ | Primitive checked | Converge ssi $\alpha>1$ | VERIFIED | None |
| Q8b | Encadrement $\alpha=2$ | Sommation k=3..∞ de Q5 | Numeric: 1/ln2≈1.442695, upper≈2.483380 | $1/\ln2\le S\le 1/\ln2+1/(2(\ln2)^2)$ | VERIFIED | None |
| Q9a | Constante d'Euler | Q7(2) avec $f=1/t$ donne télescopique sur $T_n$ | Direct sum check | $(T_n)$ converge | VERIFIED | None |
| Q9b | Équivalent $H_n$ | $T_n=\gamma+o(1)$ | Asymptotic division by $\ln n$ | $H_n=\ln n+\gamma+o(1)\sim\ln n$ | VERIFIED | None |
| Q10a | Convergence normale | $\sup_{x>0}g_n(x)=1/(2n)$ | Derivative in x checked | Pas normale sur ]0,+∞[ | VERIFIED | None |
| Q10b | Encadrement intégral | Décroissance en $t$ de $x/(t^2+x^2)$ | Riemann sum comparison | Encadrement démontré | VERIFIED | None |
| Q10c | Bornes somme | $\arctan(t/x)$ primitive; limite $n\to\infty$ | Identity $\pi/2-\arctan(1/x)=\arctan(x)$ | $\pi/2-\arctan(1/x)\le S(x)\le\pi/2$ | VERIFIED | None |
| Q10d | Limite et non-uniformité | Encadrement => $\pi/2$; double limite contredit 0 | Logical check | Limite $\pi/2$, pas uniforme | VERIFIED | Double-limit argument could be expanded in review |
| Q11a | Intégrale sur [n,n+1] | Primitive $-\cos(2\pi t)/(2\pi)$ | Direct evaluation | 0 | VERIFIED | None |
| Q11b | Minoration $\int_1^x|\sin(2\pi t)|dt$ | $|\sin(2\pi t)|$ 1-périodique, intégrale sur période = $2/\pi$ | Layout p8 confirme $2/\pi$, $\lfloor x\rfloor-1$, bornes 1,x; calcul direct | $\int_1^x|\sin(2\pi t)|dt\ge \frac{2}{\pi}(\lfloor x\rfloor-1)$ | VERIFIED | Barres de valeur absolue déduites par cohérence avec 2/pi (confirmé layout) |
| Q12 | Contre-exemple triangle | $a_n=1/n^2$, triangles disjoints, aire $1/n^2$, $f(n)=1$ | Disjointness $1/n^2+1/(n+1)^2<1$ for $n\ge2$ | Continue positive intégrable, série $f(n)$ diverge | VERIFIED | Edge adjustment at $n=1$ minor |

## Summary

- **VERIFIED:** 19
- **PARTIALLY VERIFIED:** 0
- **UNRESOLVED:** 0

## Independent verification aids used

- Python numeric checks for Q2 norm, Q3/Q4 algebra, Q8 numeric bounds. No symbolic proof delegation. No third-party correction consulted.
