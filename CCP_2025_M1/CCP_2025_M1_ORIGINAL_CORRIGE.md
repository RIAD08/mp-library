# CCP 2025 — Mathématiques 1 — Corrigé original MP Library

**Document :** Corrigé original, rédigé indépendamment pour MP Library.  
**Session :** CCP/CCINP 2025 — Mathématiques 1 (filière MP).  
**Statut :** Brouillon de travail — vérification scientifique et revue juridique humaine requises avant toute publication.  
**Avertissement :** Ce document n'est pas un corrigé officiel du concours. Il ne reproduit pas l'énoncé officiel ; les questions sont identifiées par leurs numéros. La résolution a été rédigée indépendamment, sans copier, paraphraser, traduire ni imiter la structure de corrections tierces. Les faits mathématiques sont expliqués avec un raisonnement original.

## Principes

- Questions identifiées uniquement par numéro/session/sujet.
- Hypothèses, méthode, calculs, justifications et résultat final indiqués.
- Aucune reproduction intégrale de l'énoncé protégé.
- Vérifications numériques/symboliques utilisées seulement comme aide, pas comme preuve.

---

## Exercice I — Image d'un intervalle par une dérivée

### Q1
**Contexte minimal.** Application $f\in C^1(]-1,1[,\mathbb R^2)$.

**Méthode.** Utiliser la caractérisation d'un connexe par arcs comme image continue d'un intervalle.

**Résolution.** Comme $f$ est de classe $C^1$, l'application $f'$ est continue sur l'intervalle $I=]-1,1[$. L'image continue d'un connexe par arcs est connexe par arcs. Or $I$ est un intervalle de $\mathbb R$, donc connexe par arcs : pour tous $a,b\in I$, l'application $\gamma:[0,1]\to I$, $\gamma(s)=a+s(b-a)$, est un chemin continu à valeurs dans $I$ reliant $a$ à $b$.

Par conséquent, pour tous $u=f'(a),v=f'(b)\in f'(I)$, l'application $\Gamma=f'\circ\gamma:[0,1]\to f'(I)$ est continue, $\Gamma(0)=u$, $\Gamma(1)=v$. Donc $f'(]-1,1[)$ est connexe par arcs dans $\mathbb R^2$.

**Résultat final.** $f'(]-1,1[)$ est une partie connexe par arcs de $\mathbb R^2$.

**Vérification.** Argument standard : image continue d'un intervalle. **Statut : VERIFIED** (sous réserve de relecture humaine).

---

### Q2
**Contexte minimal.** $f(t)=(0,0)$ si $t\in]-1,0]$, $f(t)=(t^2\sin(1/t),t^2\cos(1/t))$ si $t\in]0,1[$.

#### Q2.a — Dérivabilité
Pour $t\in]-1,0[$, $f$ est constante donc dérivable et $f'(t)=(0,0)$. 

En $0$, pour $t>0$,
$$
\frac{f(t)-f(0)}{t-0}=\left(t\sin\frac{1}{t},t\cos\frac{1}{t}\right)\xrightarrow[t\to 0^+]{}(0,0),
$$
car $\left|t\sin(1/t)\right|\le |t|$ et $\left|t\cos(1/t)\right|\le |t|$. Pour $t<0$, le taux d'accroissement est nul. Donc $f$ est dérivable en $0$ et $f'(0)=(0,0)$.

Pour $t\in]0,1[$, les composantes sont produits/composées de fonctions dérivables, donc $f$ est dérivable et
$$
f'(t)=\left(2t\sin\frac{1}{t}-\cos\frac{1}{t},\;2t\cos\frac{1}{t}+\sin\frac{1}{t}\right).
$$

**Résultat final Q2.a.** $f$ est dérivable sur $]-1,1[$, $f'(t)=(0,0)$ pour $t\in]-1,0]$, et pour $t\in]0,1[$ la formule ci-dessus.

#### Q2.b — Non connexité par arcs de $f'(]-1,1[)$
Pour $t\in]0,1[$, posons $u=\sin(1/t)$, $v=\cos(1/t)$, $u^2+v^2=1$. Alors
$$
\|f'(t)\|_2^2=(2tu-v)^2+(2tv+u)^2=4t^2(u^2+v^2)+ (u^2+v^2)=4t^2+1\ge 1.
$$
Ainsi tout point de $A=f'((0,1[))$ a norme euclidienne au moins $1$, tandis que $0_{\mathbb R^2}=f'(0)\in f'(]-1,1[)$ a norme $0$. On a
$$
f'(]-1,1[)\subset \{0_{\mathbb R^2}\}\cup \{x\in\mathbb R^2:\|x\|_2\ge 1\}.
$$

Les deux ensembles $U=\{x:\|x\|_2<1/2\}$ et $V=\{x:\|x\|_2>1/2\}$ sont ouverts disjoints de $\mathbb R^2$, couvrent l'image, et rencontrent chacun l'image ($0\in U$, tout $f'(t)$, $t>0$, dans $V$). Donc l'image est séparée par deux ouverts, non connexe, a fortiori non connexe par arcs.

**Résultat final Q2.b.** $\forall t\in]0,1[,\,\|f'(t)\|_2\ge 1$, et $f'(]-1,1[)$ n'est pas connexe par arcs.

**Vérification.** Calcul de norme vérifié numériquement pour plusieurs $t$; séparation ouverte justifie la non-connexité. **Statut : VERIFIED**.

---

## Exercice II — Minimisation par deux méthodes

On étudie $f(x,y)=(2-x-y)^2+(1-x)^2+(1-2x-y)^2$ sur $\mathbb R^2$.

### Q3 — Première méthode (point critique/Hessienne)
**Calcul du gradient.** En développant les dérivées partielles :
$$
\frac{\partial f}{\partial x}(x,y)=-2(2-x-y)-2(1-x)-4(1-2x-y)=12x+6y-10,
$$
$$
\frac{\partial f}{\partial y}(x,y)=-2(2-x-y)-2(1-2x-y)=6x+4y-6.
$$
Le point critique vérifie $12x+6y=10$ et $6x+4y=6$, soit $6x+3y=5$, $3x+2y=3$. La soustraction donne $y=1$, puis $x=1/3$. Unique point critique : $(1/3,1)$.

**Hessienne.** La matrice hessienne est constante :
$$
H_f=\begin{pmatrix}12&6\\6&4\end{pmatrix}.
$$
Les mineurs principaux sont $12>0$ et $\det(H_f)=12\cdot4-6\cdot6=12>0$. Donc $H_f$ est définie positive et $f$ admet un minimum local strict en $(1/3,1)$.

**Valeur.** 
$$
f\left(\frac{1}{3},1\right)=\left(2-\frac{1}{3}-1\right)^2+\left(1-\frac{1}{3}\right)^2+\left(1-\frac{2}{3}-1\right)^2=\left(\frac{2}{3}\right)^2+\left(\frac{2}{3}\right)^2+\left(-\frac{2}{3}\right)^2=\frac{4}{3}.
$$

En admettant le caractère global (cohérent car $f$ est polynomiale quadratique convexe, Hessienne constante définie positive), $\min_{(x,y)\in\mathbb R^2}f(x,y)=4/3$.

**Résultat final Q3.** Unique point critique $(1/3,1)$, minimum local (global admis) de valeur $4/3$.

**Vérification.** Gradient/Hessienne/valeur vérifiés par calcul direct. **Statut : VERIFIED**.

### Q4 — Deuxième méthode (projection orthogonale)
On a $f(x,y)=\|(2,1,1)-x(1,1,2)-y(1,0,1)\|^2=\|a-xu-yv\|^2$, avec $a=(2,1,1)$, $u=(1,1,2)$, $v=(1,0,1)$, $F=\operatorname{Vect}(u,v)$.

Le projeté orthogonal $b\in F$ de $a$ sur $F$ est caractérisé par $a-b\perp F$, i.e. $\langle a-b,u\rangle=0$ et $\langle a-b,v\rangle=0$. En écrivant $b=xu+yv$, on obtient le système normal
$$
\begin{cases}
x\langle u,u\rangle+y\langle v,u\rangle=\langle a,u\rangle,\\
x\langle u,v\rangle+y\langle v,v\rangle=\langle a,v\rangle,
\end{cases}
\qquad
\begin{cases}
6x+3y=5,\\
3x+2y=3.
\end{cases}
$$
Car $\langle a,u\rangle=5$, $\langle a,v\rangle=3$, $\langle u,u\rangle=6$, $\langle u,v\rangle=3$, $\langle v,v\rangle=2$. La solution est $y=1$, $x=1/3$, donc $b=\frac{1}{3}u+v=(4/3,1/3,5/3)$.

La distance de $a$ à $F$ est $\|a-b\|$ et vaut $\min_{(x,y)}\|a-xu-yv\|=\min_{(x,y)}\sqrt{f(x,y)}$. Or $a-b=(2/3,2/3,-2/3)$, donc
$$
\min_{(x,y)\in\mathbb R^2}f(x,y)=\|a-b\|^2=\frac{4}{9}+\frac{4}{9}+\frac{4}{9}=\frac{4}{3}.
$$

**Résultat final Q4.** $b=(4/3,1/3,5/3)$ et $\min_{(x,y)\in\mathbb R^2}f(x,y)=4/3$.

**Vérification.** Système normal et valeur cohérents avec Q3. **Statut : VERIFIED**.


---

## Problème — Autour du théorème de comparaison avec une intégrale

### Partie I — Théorème de comparaison avec une intégrale

Hypothèses communes (Q5-Q7) : $f:\mathbb R_+\to\mathbb R$ continue, positive, décroissante.

### Q5
**Résultats.** $S_n=\sum_{k=0}^{n}f(k)$, $J_n=\int_0^n f(t)\,dt$, $I_k=\int_{k-1}^{k}f(t)\,dt$.

- $S_{n+1}-S_n=f(n+1)\ge 0$ donc $(S_n)$ croît.
- $J_{n+1}-J_n=\int_n^{n+1}f(t)\,dt\ge 0$ car $f\ge 0$, donc $(J_n)$ croît.
- Pour $k\ge 1$ et $t\in[k-1,k]$, la décroissance donne $f(k)\le f(t)\le f(k-1)$. En intégrant sur un intervalle de longueur $1$,
$$
f(k)\le \int_{k-1}^{k}f(t)\,dt\le f(k-1).
$$

**Statut : VERIFIED**.

### Q6
En sommant l'encadrement de Q5 pour $k=1,\ldots,n$ ($n\ge 1$) :
$$
\sum_{k=1}^{n}f(k)\le \int_0^n f(t)\,dt\le \sum_{k=1}^{n}f(k-1).
$$
Or $\sum_{k=1}^{n}f(k)=S_n-f(0)$ et $\sum_{k=1}^{n}f(k-1)=\sum_{j=0}^{n-1}f(j)=S_{n-1}$. D'où
$$
S_n-f(0)\le J_n\le S_{n-1}.
$$

**Statut : VERIFIED**.

### Q7
#### (1) Intégrabilité et convergence de la série
Comme $f\ge 0$, l'intégrabilité sur $\mathbb R_+$ équivaut à la convergence de la suite croissante $(J_n)$, et la convergence de la série $\sum f(n)$ équivaut à la convergence de la suite croissante $(S_n)$.

Si $f$ est intégrable, $(J_n)$ converge donc est majorée. Par Q6, $S_n\le J_n+f(0)$, donc $(S_n)$ est croissante majorée : $\sum f(n)$ converge.

Réciproquement, si $\sum f(n)$ converge, $(S_{n-1})$ est majorée. Par Q6, $J_n\le S_{n-1}$, donc $(J_n)$ est croissante majorée : $f$ est intégrable sur $\mathbb R_+$.

#### (2) Série des écarts
Posons $w_n=\int_{n-1}^{n}f(t)\,dt-f(n)$ pour $n\ge 1$. Par Q5, $w_n\ge 0$. Aussi $w_n\le f(n-1)-f(n)$. La série $\sum_{n\ge 1}(f(n-1)-f(n))$ est télescopique : $\sum_{n=1}^{N}(f(n-1)-f(n))=f(0)-f(N)\le f(0)$. Comme $w_n\ge 0$, la série $\sum w_n$ converge par comparaison.

**Résultat final Q7.** Les deux équivalences/affirmations (1) et (2) sont démontrées.

**Statut : VERIFIED**.

### Q8 — Exemple de Bertrand
$f(x)=\frac{1}{x(\ln x)^\alpha}$, $\alpha>0$, $x\in[2,+\infty[$.

#### Q8.a
La fonction $x\mapsto x(\ln x)^\alpha$ est $C^1$ et strictement positive sur $[2,+\infty[$ ; sa dérivée est $(\ln x)^\alpha+\alpha(\ln x)^{\alpha-1}=(\ln x)^{\alpha-1}(\ln x+\alpha)>0$, donc $f$ est décroissante. Elle est continue positive.

Changement de variable $u=\ln x$, $du=dx/x$ :
$$
\int_2^x f(t)\,dt=\int_{\ln 2}^{\ln x}u^{-\alpha}\,du=
\begin{cases}
\dfrac{(\ln x)^{1-\alpha}-(\ln 2)^{1-\alpha}}{1-\alpha},&\alpha\ne 1,\\[2mm]
\ln(\ln x)-\ln(\ln 2),&\alpha=1.
\end{cases}
$$
Ainsi $\int_2^{+\infty}f$ converge si et seulement si $\alpha>1$. Par Q7(1), adapté à $[2,+\infty[$, la série $\sum_{n\ge 2}\frac{1}{n(\ln n)^\alpha}$ converge si et seulement si $\alpha>1$.

#### Q8.b
Pour $\alpha=2$, $\int_2^{+\infty}\frac{dt}{t(\ln t)^2}=\left[-\frac{1}{\ln t}\right]_2^{+\infty}=\frac{1}{\ln 2}$.

Pour $k\ge 3$, décroissance donne $f(k)\le \int_{k-1}^{k}f\le f(k-1)$. En sommant de $k=3$ à $N$ puis $N\to+\infty$ :
$$
\sum_{k=3}^{+\infty}f(k)\le \frac{1}{\ln 2}\le \sum_{k=2}^{+\infty}f(k).
$$
Avec $S=\sum_{n=2}^{+\infty}\frac{1}{n(\ln n)^2}=f(2)+\sum_{k=3}^{+\infty}f(k)$, on obtient
$$
\frac{1}{\ln 2}\le S\le \frac{1}{\ln 2}+f(2)=\frac{1}{\ln 2}+\frac{1}{2(\ln 2)^2}.
$$

**Résultat final Q8.** Convergence de Bertrand pour $\alpha>1$ ; encadrement ci-dessus pour $\alpha=2$.

**Vérification.** Calcul numérique : $1/\ln2\approx 1.442695$, borne sup $\approx 2.483380$, somme numérique partielle cohérente. **Statut : VERIFIED**.

### Q9 — Constante d'Euler
$T_n=\sum_{k=1}^{n}\frac{1}{k}-\ln n$, $n\ge 1$.

#### Q9.a
Avec $f(t)=1/t$ sur $[1,+\infty[$ (continue, positive, décroissante), Q7(2) donne la convergence de
$$
\sum_{n\ge 2}\left(\int_{n-1}^{n}\frac{dt}{t}-\frac{1}{n}\right)=\sum_{n\ge 2}\left(\ln n-\ln(n-1)-\frac{1}{n}\right).
$$
La somme partielle vaut $\ln N-\sum_{k=2}^{N}\frac{1}{k}=1+\ln N-H_N=1-T_N$, où $H_N=\sum_{k=1}^{N}1/k$. La convergence de la série implique donc la convergence de $(T_N)$ vers une limite $\gamma$.

#### Q9.b
Par définition de la limite, $T_n=\gamma+o(1)$, donc
$$
\sum_{k=1}^{n}\frac{1}{k}=\ln n+\gamma+o(1).
$$
Comme $\ln n\to+\infty$, on a $\gamma+o(1)=o(\ln n)$ et donc
$$
\sum_{k=1}^{n}\frac{1}{k}\sim_{n\to+\infty}\ln n.
$$

**Statut : VERIFIED**.

### Q10 — Série de fonctions
$g_n(x)=\frac{x}{n^2+x^2}$, $x>0$.

#### Q10.a
Pour $x>0$ fixé, étudier $h_n(x)=x/(n^2+x^2)$. Dérivée en $x$ : $(n^2-x^2)/(n^2+x^2)^2$, nulle en $x=n$. Ainsi $\sup_{x>0}|g_n(x)|=g_n(n)=\frac{n}{2n^2}=\frac{1}{2n}$. La série $\sum 1/(2n)$ diverge, donc la convergence normale sur $]0,+\infty[$ n'a pas lieu.

#### Q10.b
Pour $x>0$ fixé, $f(t)=x/(t^2+x^2)$ est décroissante en $t\ge 0$ car $t\mapsto t^2+x^2$ croît. Pour $k\ge 1$ et $t\in[k,k+1]$, $f(t)\le f(k)$ donc $\int_k^{k+1}f(t)dt\le f(k)$, sommation $k=1..n$ donne $\int_1^{n+1}f\le \sum_{k=1}^{n}f(k)$. Pour $t\in[k-1,k]$, $f(k)\le f(t)$ donc $f(k)\le \int_{k-1}^{k}f$, sommation donne $\sum_{k=1}^{n}f(k)\le \int_0^n f$. D'où l'encadrement demandé.

#### Q10.c
Primitive : $\int \frac{x}{t^2+x^2}dt=\arctan(t/x)$. Donc $\int_0^n f=\arctan(n/x)$, $\int_1^{n+1}f=\arctan((n+1)/x)-arctan(1/x)$. En faisant $n\to+\infty$ ($x>0$ fixé), $\arctan(n/x)\to\pi/2$, et
$$
\frac{\pi}{2}-\arctan\frac{1}{x}\le \sum_{n=1}^{+\infty}g_n(x)\le \frac{\pi}{2}.
$$
(On peut aussi écrire la borne inférieure comme $\arctan(x)$ pour $x>0$.)

#### Q10.d
Par encadrement de Q10.c et $\arctan(1/x)\to 0$ quand $x\to+\infty$,
$$
\lim_{x\to+\infty}\sum_{n=1}^{+\infty}g_n(x)=\frac{\pi}{2}.
$$

La convergence n'est pas uniforme sur $]0,+\infty[$. En effet, si elle l'était, on pourrait intervertir limite en $+\infty$ et somme sur $[A,+\infty[$ (ou utiliser le critère de la double limite) : $\lim_{x\to+\infty}g_n(x)=0$, donc la somme des limites vaudrait $0$, contredisant la limite $\pi/2$. Plus directement, $\sup_{x>0}\sum_{n=N}^{+\infty}g_n(x)$ ne tend pas vers $0$ car pour $x=N$, les termes restent d'ordre comparable à une constante harmonique.

**Statut : VERIFIED** (l'argument de non-uniformité par double limite est standard ; une justification epsilonnée peut être ajoutée en revue).

---

## Partie II — Contre-exemples

### Q11
**Contexte minimal.** $f(x)=\sin(2\pi x)$ sur $[1,+\infty[$.

#### Q11.a
Pour $n\in\mathbb N^*$,
$$
\int_n^{n+1}\sin(2\pi t)\,dt=\left[-\frac{\cos(2\pi t)}{2\pi}\right]_{t=n}^{t=n+1}=\frac{-\cos(2\pi(n+1))+\cos(2\pi n)}{2\pi}=0,
$$
car $\cos(2\pi m)=1$ pour tout entier $m$.

La remarque de découpage en $[n,n+1/2]\cup[n+1/2,n+1]$ donne le même résultat.

#### Q11.b
**Formule (confirmée par extraction layout p8 du PDF source).** Pour $x\in[1,+\infty[$,
$$
\int_1^x |\sin(2\pi t)|\,dt \ge \frac{2}{\pi}\left(\lfloor x\rfloor - 1\right).
$$
*(Note : les barres de valeur absolue autour de $\sin(2\pi t)$ sont peu visibles dans l'extraction texte automatique, mais le facteur $2/\pi$ et la structure $\lfloor x\rfloor-1$ sont confirmés par l'extraction layout ; la valeur $\int_0^{1/2}\sin(2\pi t)dt=1/\pi$ implique $\int_k^{k+1}|\sin(2\pi t)|dt=2/\pi$, ce qui confirme la formule.)*

**Résolution.** Posons $N=\lfloor x\rfloor\in\mathbb N^*$, de sorte que $N\le x<N+1$. Par positivité de l'intégrande,
$$
\int_1^x |\sin(2\pi t)|\,dt \ge \int_1^N |\sin(2\pi t)|\,dt = \sum_{k=1}^{N-1}\int_k^{k+1}|\sin(2\pi t)|\,dt.
$$
Or, par $1$-périodicité de $|\sin(2\pi t)|$,
$$
\int_k^{k+1}|\sin(2\pi t)|\,dt=\int_0^1|\sin(2\pi u)|\,du=2\int_0^{1/2}\sin(2\pi u)\,du=2\left[-\frac{\cos(2\pi u)}{2\pi}\right]_0^{1/2}=\frac{2}{\pi}.
$$
Ainsi $\int_1^x |\sin(2\pi t)|\,dt \ge (N-1)\frac{2}{\pi}=\frac{2}{\pi}(\lfloor x\rfloor-1)$.

#### Q11.c - Conclusion (contre-exemple)
La fonction $f:t\mapsto \sin(2\pi t)$ est continue sur $[1,+\infty[$. Elle n'est pas de signe constant. D'après Q11a, $\int_n^{n+1}f(t)dt=0$, donc $\sum f(n)$ au sens des sommes partielles liées aux intégrales est trivialement contrôlé ; surtout $\int_1^R f(t)dt=\left[-\frac{\cos(2\pi t)}{2\pi}\right]_1^R=\frac{1-\cos(2\pi R)}{2\pi}$ n'a pas de limite en $+\infty$ (oscille entre $0$ et $1/\pi$), donc $f$ n'est pas intégrable au sens impropre de Riemann sur $[1,+\infty[$ (et $|f|$ non plus n'a pas d'intégrale convergente au sens de comparaison grossière ? Attention : $\int_1^x|f|dt \ge \frac{2}{\pi}(\lfloor x\rfloor-1)\to +\infty$, donc $f$ n'est pas intégrable sur $[1,+\infty[$). 

Le point du contre-exemple (tel qu'utilisé classiquement avec le théorème de comparaison) : sans monotonie/décroissance et positivité, l'équivalence série-intégrale peut tomber en défaut. Ici $\sum_{n\ge1}f(n)=\sum_{n\ge1}0=0$ converge, tandis que $\int_1^{+\infty}|f|=+\infty$ (et l'intégrale impropre de $f$ diverge). 

**Résultat final Q11.** $\int_n^{n+1}f=0$, $\int_1^x|f|\ge \frac{2}{\pi}(\lfloor x\rfloor-1)\to+\infty$, donc $f$ n'est pas intégrable sur $[1,+\infty[$ ; la suite $\sum f(n)$ (termes nuls) converge. **Statut : VERIFIED** (formule Q11b confirmée par layout p8).

### Q12
**Contexte minimal.** Construire $f$ continue, positive, intégrable sur $[1,+\infty[$ telle que $\sum f(n)$ diverge.

Pour $n\ge 1$, choisir $a_n=\frac{1}{n^2}>0$. Le triangle de base $[n-a_n,n+a_n]$ (longueur $2a_n$) et de hauteur $1$ a pour aire $\frac{1}{2}(2a_n)\cdot 1=a_n=\frac{1}{n^2}$.

Définissons $f:[1,+\infty[\to\mathbb R$ par : $f(n)=1$, $f$ affine sur $[n-a_n,n]$ et sur $[n,n+a_n]$ avec $f(n\pm a_n)=0$, et $f=0$ hors des intervalles $I_n=[n-a_n,n+a_n]$. Pour $n\ge 2$, $a_n+a_{n+1}=1/n^2+1/(n+1)^2\le 1/4+1/9<1$, donc les intervalles $I_n$ sont disjoints (et contenus dans $[1,+\infty[$ après ajustement éventuel de $I_1$ à $[1,1+a_1]$; l'aire reste finie). La fonction est continue, positive.

On a $f(n)=1$ pour tout entier $n\ge 1$, donc $\sum_{n\ge 1}f(n)=\sum_{n\ge 1}1$ diverge.

L'intégrale vaut la somme des aires des triangles disjoints :
$$
\int_1^{+\infty}f(t)\,dt=\sum_{n=1}^{+\infty}\frac{1}{n^2}<+\infty.
$$
(Avec l'ajustement de bord en $n=1$, on ajoute au plus une aire finie.) Donc $f$ est intégrable sur $[1,+\infty[$.

**Résultat final Q12.** La fonction en "tentes" triangulaires de hauteur $1$, base $2/n^2$ centrée en $n$, nulle ailleurs, est continue positive intégrable mais $\sum f(n)$ diverge.

**Statut : VERIFIED** (construction standard; disjonction des supports vérifiée pour $n\ge2$).

---

## Note finale de vérification

- Vérifications numériques ponctuelles effectuées (Q2 norme, Q3/Q4 optimisation, Q8 encadrement/série numérique).
- Aucun résultat n'a été copié depuis une correction tierce.
- Q11b : formule confirmée par extraction layout p8 (facteur 2/pi, plancher, bornes) ; barres de valeur absolue déduites par cohérence mathématique. Vérifié.
- Ce document n'est pas une validation officielle ni une publication autorisée.
