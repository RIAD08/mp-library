/**
 * Repères de chapitre — contenus originaux rédigés pour MP Library
 * (Phase 2.61), destinés aux chapitres sans résumé ni exercice associé
 * dans les catalogues vérifiés. Chaque entrée donne une introduction
 * propre au chapitre, des notions standard du niveau CPGE MP/MP* et
 * une méthode ou un exemple élémentaire vérifiable. Aucune revendication
 * de couverture officielle du programme : il s'agit d'un contenu
 * éditorial du site, à relire comme tel (voir /sources).
 */
export interface ChapterGuide {
  intro: string;
  notions: string[];
  exemple: string;
}

export const chapterGuides: Record<string, ChapterGuide> = {
  "maths-3": {
    intro:
      "Une fonction convexe est une fonction dont le graphe se situe sous tout segment joignant deux de ses points : ses valeurs intermédiaires ne dépassent pas l'interpolation linéaire des valeurs aux extrémités.",
    notions: [
      "Définition : f est convexe sur un intervalle I si, pour tous x, y dans I et tout t dans [0,1], f((1-t)x + t y) ≤ (1-t)f(x) + t f(y).",
      "Critère pour les fonctions deux fois dérivables : sur un intervalle, une fonction de classe C² est convexe si et seulement si sa dérivée seconde est partout ≥ 0.",
      "L'épigraphe d'une fonction convexe (l'ensemble des points situés au-dessus de son graphe) est un ensemble convexe.",
      "Sur un intervalle ouvert, une fonction convexe est continue ; sa dérivée, là où elle existe, est croissante.",
    ],
    exemple:
      "Méthode : pour montrer que x → e^x est convexe sur ℝ, on dérive deux fois et l'on obtient f''(x) = e^x > 0. Le critère ci-dessus donne la convexité, et l'inégalité e^x ≥ 1 + x s'obtient en comparant la courbe à sa tangente en 0, dès que la fonction est dérivable en ce point : une fonction convexe dérivable en a vérifie f(x) ≥ f(a) + f′(a)(x − a) pour tout x du domaine (inégalité au-dessus de la tangente). Pour e^x, dérivable partout, au point 0 : e^x ≥ e⁰ + e⁰·x = 1 + x.",
  },
  "maths-5": {
    intro:
      "Limites et continuité formalisent le comportement d'une fonction au voisinage d'un point ou à l'infini, avec le langage quantifié en ε et η qui sert de base à tout le programme d'analyse.",
    notions: [
      "Limite en un point : f tend vers ℓ en a si, pour tout ε > 0, il existe η > 0 tel que |x-a| < η (x ≠ a) implique |f(x)-ℓ| < ε.",
      "Continuité en a : f est continue en a si elle y admet pour limite f(a). Toute fonction dérivable en a est continue en a.",
      "Théorème des valeurs intermédiaires : soit f une fonction continue sur un intervalle I de ℝ et à valeurs dans ℝ. Alors l'image f(I) est un intervalle de ℝ : pour tous a, b dans I, tout réel compris entre f(a) et f(b) est atteint, c'est-à-dire qu'il existe c entre a et b tel que f(c) est ce réel.",
      "Croissances comparées usuelles : ln x = o(x) et x = o(e^x) quand x → +∞, puisque l'exponentielle domine les puissances.",
    ],
    exemple:
      "Exemple de lecture : (1 - cos x)/x² → 1/2 quand x → 0, car 1 - cos x est équivalent à x²/2 au voisinage de 0 ; on remplace l'expression par son équivalent avant de conclure.",
  },
  "maths-6": {
    intro:
      "En dimension finie, compacité et connexité décrivent les propriétés topologiques stables par image continue : atteindre ses bornes, et ne pas se séparer en deux morceaux disjoints.",
    notions: [
      "Théorème de Heine-Borel : dans ℝⁿ, ou tout espace vectoriel de dimension finie muni d'une norme fixée, un ensemble est compact si et seulement s'il est fermé et borné.",
      "L'image d'un ensemble compact par une application continue est compacte ; en particulier, une fonction réelle continue sur un compact non vide atteint ses maximum et minimum.",
      "L'image d'un ensemble connexe par une application continue (entre espaces topologiques) est connexe — la réciproque est fausse en général.",
      "En dimension finie, toutes les normes d'un même espace vectoriel sont équivalentes : elles définissent la même topologie, donc les mêmes notions de convergence, continuité et compacité.",
    ],
    exemple:
      "Exemple : toute fonction continue sur le segment [0,1] atteint son maximum. Pour l'exhiber, on invoque le théorème des bornes atteintes plutôt qu'une recherche point par point.",
  },
  "maths-7": {
    intro:
      "Une fonction vectorielle se dérive composante par composante : les règles de dérivation des fonctions scalaires s'étendent aux produits qui la composent.",
    notions: [
      "Dérivation composante par composante : si f = (f₁,…,fₙ), alors f' = (f₁',…,fₙ'), dans toute norme équivalente.",
      "Produit scalaire : (f·g)' = f'·g + f·g' ; produit vectoriel : (f∧g)' = f'∧g + f∧g'.",
      "Pour une courbe paramétrée, le vecteur dérivé est le vecteur vitesse et la dérivée seconde est le vecteur accélération.",
      "Indépendance par rapport à la base : pour une base fixe (e₁,…,eₙ) de l'espace d'arrivée, f est dérivable en t si et seulement si chacune de ses coordonnées dans cette base est dérivable en t, et f'(t) est le vecteur de coordonnées (f₁'(t),…,fₙ'(t)) dans cette même base. Changer de base fixe revient à appliquer une même matrice de passage constante P : (P∘f)'(t) = P(f'(t)).",
    ],
    exemple:
      "Exemple : pour f(t) = (cos t, sin t), on obtient f'(t) = (-sin t, cos t) et f''(t) = -f(t) : la trajectoire est un cercle parcouru à vitesse constante.",
  },
  "maths-8": {
    intro:
      "Une série converge lorsque la suite de ses sommes partielles converge ; les critères de comparaison ramènent sa nature à celle des séries géométriques ou des séries de Riemann.",
    notions: [
      "Série géométrique de raison q : convergente si et seulement si |q| < 1, de somme 1/(1-q) à partir du rang 0.",
      "Séries de Riemann Σ 1/n^α : convergentes si et seulement si α > 1.",
      "Critère de d'Alembert (du quotient) : soit (u_n) une suite de nombres complexes, non nulle à partir d'un certain rang, telle que |u_{n+1}/u_n| converge vers ℓ. Si ℓ < 1, la série Σu_n converge absolument ; si ℓ > 1, elle diverge car son terme général ne tend pas vers 0 ; si ℓ = 1, le critère ne conclut pas : la série peut converger (ex. Σ 1/n²) comme diverger (ex. Σ 1/n, série harmonique).",
      "En dimension finie, la convergence d'une série vectorielle équivaut à la convergence de chaque série de coordonnées.",
    ],
    exemple:
      "Exemple : Σ (-1)^n/n converge (critère spécial des séries alternées) mais pas absolument, puisque la série harmonique diverge : c'est une convergence conditionnelle.",
  },
  "maths-9": {
    intro:
      "Une famille sommable est une famille dont la somme ne dépend pas de l'ordre de sommation : sa sommabilité se teste, en pratique, par la convergence absolue.",
    notions: [
      "Dans ℝ ou ℂ, une famille dénombrable (aᵢ) est sommable si et seulement si la série des modules Σᵢ |aᵢ| converge. Plus généralement, dans un espace vectoriel normé de dimension finie, une famille (aᵢ) est sommable si et seulement si Σᵢ ‖aᵢ‖ converge. Sa somme est alors indépendante de l'ordre de sommation.",
      "La somme d'une famille sommable est indépendante de toute bijection de l'ensemble d'indices : les termes peuvent être réordonnés librement.",
      "Une sous-famille d'une famille sommable est sommable, et sa somme est majorée en module par la somme des modules.",
      "En dimension finie, une famille est sommable si et seulement si chaque famille de coordonnées l'est.",
    ],
    exemple:
      "Exemple : avec la convention ℕ = {0, 1, 2, …} du programme, la famille (1/2^n)_{n∈ℕ} est sommable, de somme 2 (le terme d'indice 0 vaut 1) ; réordonner ses termes ne change pas cette somme, contrairement à une série semi-convergente.",
  },
  "maths-13": {
    intro:
      "La convergence dominée permet de passer la limite sous le signe intégral dès que les fonctions sont dominées par une fonction intégrable fixe.",
    notions: [
      "Énoncé : si f_n converge vers f (partout ou presque partout) et si |f_n| ≤ g avec g intégrable, alors les intégrales de f_n convergent vers celle de f.",
      "La domination est la condition clé : sans dominant intégrable, la limite des intégrales peut différer de l'intégrale de la limite.",
      "La continuité sous le signe intégral (version paramétrée) se démontre par le même schéma de domination, lorsque l'intégrande est continu en le paramètre et dominé localement par une fonction intégrable indépendante du paramètre.",
      "En pratique, on exhibe explicitement le dominant g avant de conclure ; sur un segment, la domination par une constante suffit souvent.",
    ],
    exemple:
      "Exemple de méthode : pour I(a) = ∫₀¹ e^{-ax} dx avec a ≥ 0, l'intégrande converge vers 0 pour tout x > 0 (en x = 0 il vaut 1, sans effet sur l'intégrale) et est dominé par la fonction constante 1 (intégrable sur [0,1]) ; la convergence dominée autorise donc le passage à la limite a → +∞ sous le signe intégral, et I(a) → 0.",
  },
  "maths-18": {
    intro:
      "La différentielle est l'application linéaire qui approche localement une fonction de plusieurs variables : c'est l'approximation linéaire optimale au voisinage d'un point.",
    notions: [
      "Définition : f est différentiable en a s'il existe une application linéaire L telle que f(a+h) = f(a) + L(h) + o(|h|) quand h → 0.",
      "Les dérivées partielles sont les composantes de la différentielle dans la base canonique ; si elles existent au voisinage du point et y sont continues en ce point, f est différentiable en ce point.",
      "La différentielle se calcule par les règles usuelles : somme, produit, composition (chaînage des applications linéaires).",
      "Attention : l'existence des dérivées partielles ne suffit pas, en général, à garantir la différentiabilité.",
    ],
    exemple:
      "Exemple : pour f(x,y) = x²y + sin y, on lit la différentielle sur les dérivées partielles : df = 2xy dx + (x² + cos y) dy.",
  },
  "physique-2": {
    intro:
      "Dans un référentiel non galiléen, la relation fondamentale de la dynamique se complète par des forces d'inertie, qui rendent compte de l'accélération du référentiel lui-même.",
    notions: [
      "Composition des accélérations : a = a_rel + a_e + a_c, avec l'accélération de Coriolis a_c = 2 Ω ∧ v_rel.",
      "Force d'inertie d'entraînement : F_ie = -m a_e, où a_e est l'accélération d'entraînement du point coïncident.",
      "Force de Coriolis : F_ic = -2m (Ω ∧ v_rel) ; elle ne travaille pas, car elle est orthogonale à la vitesse relative.",
      "Dans un référentiel en rotation uniforme à la vitesse Ω, apparaît aussi une force centrifuge d'intensité mΩ²ρ, dirigée vers l'extérieur, où ρ est la distance du point à l'axe de rotation.",
    ],
    exemple:
      "Exemple : dans un manège tournant à vitesse angulaire constante Ω, une masse qui glisse radialement vers l'extérieur à la vitesse v_r subit une déviation azimutale due à la force de Coriolis -2mΩ v_r e_θ.",
  },
  "physique-4": {
    intro:
      "Un signal périodique se décompose en harmoniques sinusoïdales ; un filtre linéaire modifie l'amplitude et la phase de chaque harmonique selon sa fonction de transfert.",
    notions: [
      "Décomposition en série de Fourier : un signal T-périodique raisonnable (par exemple continu par morceaux sur une période) s'écrit comme somme de sinusoïdes de fréquences multiples de 1/T, la série convergeant alors vers le signal aux points de continuité.",
      "Fonction de transfert H(jω) : le gain |H| et le déphasage décrivent la réponse à une entrée sinusoïdale de pulsation ω.",
      "Filtre passe-bas : il atténue les hautes fréquences ; la fréquence de coupure correspond au gain -3 dB (facteur 1/√2).",
      "Pour un système linéaire permanent, la réponse à une somme est la somme des réponses à chaque harmonique.",
    ],
    exemple:
      "Exemple : un filtre RC passe-bas de constante de temps τ = RC a pour gain |H| = 1/√(1+(ωτ)²) ; pour ω = 1/τ, le gain vaut 1/√2, soit -3 dB.",
  },
  "physique-7": {
    intro:
      "Deux ondes cohérentes interfèrent en chaque point selon leur différence de marche : constructive quand elle vaut un nombre entier de longueurs d'onde, destructive sinon.",
    notions: [
      "Différence de marche δ = r₂ - r₁ : interférence constructive pour δ = kλ, destructive pour δ = (k + 1/2)λ (k entier).",
      "Aux trous de Young, l'interfrange (distance entre deux franges) vaut i = λD/a, où D est la distance à l'écran et a l'écartement des fentes (approximation des petits angles, D ≫ a).",
      "L'éclairement résultant est la somme des éclairements des deux ondes plus un terme d'interférence proportionnel à cos(2πδ/λ) (facteur 2√(I₁I₂) dans le cas général).",
      "La cohérence des deux sources est indispensable : sans phase relative stable, les franges disparaissent.",
    ],
    exemple:
      "Exemple numérique : avec λ = 600 nm, D = 2 m et a = 0,5 mm, l'interfrange des trous de Young vaut i = λD/a = 2,4 mm.",
  },
  "physique-12": {
    intro:
      "Les symétries imposent la direction des champs électrostatiques usuels, et le théorème de Gauss (ou le calcul du potentiel) en donne l'amplitude en quelques lignes.",
    notions: [
      "Fil infini de densité linéique λ : E = λ/(2πε₀r) dans la direction radiale, par le théorème de Gauss sur un cylindre coaxial.",
      "Plan infini de densité surfacique σ : E = σ/(2ε₀) de part et d'autre, perpendiculaire au plan.",
      "Condensateur plan idéal (deux armatures ±σ) : entre les armatures, E = σ/ε₀, perpendiculaire aux plaques.",
      "Sphère isolée de charge Q : à l'extérieur, E = Q/(4πε₀r²) e_r, comme une charge ponctuelle au centre.",
    ],
    exemple:
      "Exemple : pour un fil de densité λ = 1,0 μC·m⁻¹, le champ à r = 10 cm vaut environ 1,8×10⁵ V·m⁻¹, par la formule λ/(2πε₀r).",
  },
  "physique-14": {
    intro:
      "Le champ magnétostatique est créé par des courants permanents : la loi de Biot-Savart le calcule élément par élément, le théorème d'Ampère l'obtient des symétries.",
    notions: [
      "Biot-Savart : dB = (μ₀/4π) · I dl ∧ e_r / r² pour un élément de courant I dl vu depuis le point d'observation.",
      "Théorème d'Ampère : la circulation ∮ B·dl le long d'un contour fermé vaut μ₀ fois le courant enlacé.",
      "Fil infini parcouru par I : B = μ₀I/(2πr), tangentiel, de sens donné par la règle du tire-bouchon.",
      "À l'intérieur d'un solénoïde idéal, le champ est uniforme : B = μ₀ n I, parallèle à l'axe (n = nombre de spires par unité de longueur).",
    ],
    exemple:
      "Exemple : un fil rectiligne infini portant I = 10 A crée à r = 5 cm un champ B = μ₀I/(2πr) = 40 μT.",
  },
  "physique-15": {
    intro:
      "Une boucle de courant plane équivaut, de loin, à un dipôle magnétique dont le moment est proportionnel à l'intensité du courant et à la surface de la boucle.",
    notions: [
      "Moment magnétique : m = I·S·n, où S est la surface de la boucle et n la normale orientée par la convention du tire-bouchon.",
      "Sur l'axe du dipôle, à grande distance : B = (μ₀/4π)·(2m/r³), parallèle au moment m.",
      "Énergie d'interaction avec un champ extérieur : U = -m·B ; le couple subi vaut Γ = m ∧ B et tend à aligner m sur B.",
      "Le champ lointain d'un dipôle magnétique a la même structure spatiale que celui d'un dipôle électrique.",
    ],
    exemple:
      "Exemple : une spire circulaire de rayon 5 cm parcourue par 2 A a pour moment m = I·πR² ≈ 1,6×10⁻² A·m².",
  },
  "physique-16": {
    intro:
      "Les quatre équations de Maxwell couplent les champs électrique et magnétique aux charges et aux courants, et prédisent l'existence des ondes électromagnétiques.",
    notions: [
      "Gauss électrique : div E = ρ/ε₀. Flux magnétique : div B = 0 (aucune charge magnétique).",
      "Faraday : rot E = -∂B/∂t — un champ magnétique variable induit un champ électrique tourbillonnaire.",
      "Ampère-Maxwell : rot B = μ₀ j + μ₀ε₀ ∂E/∂t — un champ électrique variable est aussi source de champ magnétique.",
      "Dans le vide sans charges ni courants, ces équations donnent des ondes de célérité c = 1/√(ε₀μ₀).",
    ],
    exemple:
      "Lecture : dans un condensateur alimenté en alternatif, le terme μ₀ε₀ ∂E/∂t entre les armatures assure la continuité du courant au sens du théorème d'Ampère-Maxwell.",
  },
  "physique-17": {
    intro:
      "Le champ électromagnétique stocke de l'énergie en chaque point de l'espace et la transporte : densité volumique et vecteur de Poynting quantifient ces deux aspects.",
    notions: [
      "Densité d'énergie électrique : u_e = ε₀E²/2. Densité d'énergie magnétique : u_m = B²/(2μ₀).",
      "Vecteur de Poynting : S = E ∧ B/μ₀, densité de flux de puissance (en W·m⁻²), perpendiculaire à E et à B.",
      "L'énergie totale contenue dans un volume est l'intégrale de u = u_e + u_m sur ce volume.",
      "Le bilan local (théorème de Poynting) relie variation d'énergie, travail des courants et flux sortant du volume.",
    ],
    exemple:
      "Exemple : pour une onde plane dans le vide, les densités électrique et magnétique sont égales à chaque instant, et le module du vecteur de Poynting vaut c·u, où u est la densité totale.",
  },
  "physique-18": {
    intro:
      "Dans le vide, les champs électrique et magnétique voyagent couplés sans dispersion : l'onde se propage à la célérité c dans toutes les directions.",
    notions: [
      "Onde plane sinusoïdale : E = E₀ cos(ωt - kx), transversale — E et B sont perpendiculaires à la direction de propagation.",
      "Relation de dispersion dans le vide : ω = ck (pas de dispersion), avec λ = 2πc/ω.",
      "Les amplitudes vérifient |B| = |E|/c, et E, B et le sens de propagation forment un trièdre direct.",
      "La lumière visible correspond à des longueurs d'onde comprises (≈ 400 à 700 nm) dans le vide.",
    ],
    exemple:
      "Exemple : une onde de longueur d'onde λ = 600 nm a pour pulsation ω = 2πc/λ ≈ 3,1×10¹⁵ rad·s⁻¹.",
  },
  "physique-19": {
    intro:
      "Un plasma — un gaz d'électrons libres — se comporte comme un milieu dispersif : selon la fréquence, l'onde électromagnétique y est transmise ou réfléchie.",
    notions: [
      "Pulsation plasma (modèle des électrons libres) : ωp² = n e²/(ε₀ m_e), où n est la densité électronique.",
      "Indice de réfraction du modèle simple : n² = 1 - ωp²/ω² ; pour ω > ωp, l'indice est réel et inférieur à 1.",
      "Pour ω < ωp, l'indice devient imaginaire : l'onde est réfléchie à la frontière du plasma — c'est le principe de la réflexion ionosphérique des ondes radio.",
      "La célérité de phase dépasse c dans le plasma, mais la célérité de groupe reste inférieure à c : aucun signal ne dépasse c.",
    ],
    exemple:
      "Lecture quantitative : doubler la densité électronique multiplie ωp par √2, donc déplace la fréquence de coupure du même facteur.",
  },
  "physique-20": {
    intro:
      "À la surface d'un bon conducteur, le champ électrique tangentiel s'annule presque : l'onde incidente se réfléchit avec un déphasage qui fixe nœuds et ventres juste devant l'obstacle.",
    notions: [
      "Conducteur parfait : le champ électrique tangentiel à la surface est nul ; la composante normale de B est aussi nulle à la surface.",
      "Une onde plane en incidence normale se réfléchit avec inversion de phase du champ électrique (déphasage de π) à la surface.",
      "L'onde stationnaire résultante présente un nœud de E (et un ventre de B) exactement à la surface du conducteur.",
      "Dans un conducteur réel, le champ pénètre sur une épaisseur de peau δ = √(2/(μ₀σω)), qui diminue quand la fréquence augmente.",
    ],
    exemple:
      "Exemple : doubler la fréquence divise l'épaisseur de peau par √2, à conductivité σ constante.",
  },
  "physique-21": {
    intro:
      "Un dipôle électrique oscillant rayonne une onde électromagnétique dont la puissance croît très vite avec la fréquence — c'est la même dépendance qui explique la diffusion de Rayleigh de la lumière bleue.",
    notions: [
      "Dipôle oscillant : p(t) = p₀ cos(ωt) ; son accélération est proportionnelle à ω²p₀, ce qui fixe l'échelle du champ rayonné.",
      "En zone lointaine, les champs rayonnés décroissent en 1/r et sont proportionnels à sin θ (θ : angle à l'axe du dipôle) : nuls sur l'axe, maximaux dans le plan équatorial.",
      "Puissance moyenne rayonnée : P̄ = ω⁴p₀²/(12πε₀c³) — la dépendance en ω⁴ (donc en λ⁻⁴) est celle de la diffusion de Rayleigh.",
      "Le rayonnement lointain est polarisé dans le plan contenant l'axe du dipôle et la direction d'observation.",
    ],
    exemple:
      "Exemple d'échelle : doubler la fréquence multiplie la puissance rayonnée par 16, à amplitude p₀ constante.",
  },
  "physique-22": {
    intro:
      "Un système ouvert échange matière et énergie avec l'extérieur ; en régime stationnaire, ses bilans se réduisent à des égalités algébriques entre flux entrants et sortants.",
    notions: [
      "Bilan stationnaire : sans accumulation, les entrées égalent les sorties plus les consommations internes (matière), ou les productions (espèces chimiques).",
      "On écrit un bilan par espèce chimique (avec la stœchiométrie de la réaction) et un bilan global d'énergie.",
      "Temps de séjour moyen d'un réservoir : τ = V/D, volume divisé par le débit volumique qui le traverse.",
      "L'entropie suit son propre bilan : elle peut être produite à l'intérieur par les irréversibilités, même en régime stationnaire.",
    ],
    exemple:
      "Exemple : un réservoir de 200 L traversé par un débit de 20 L·min⁻¹ a un temps de séjour moyen de 10 min.",
  },
  "physique-23": {
    intro:
      "La chaleur se transmet par conduction dans la matière, par convection au contact d'un fluide, et par rayonnement sans contact — trois lois de flux complémentaires.",
    notions: [
      "Conduction (loi de Fourier) : la densité de flux thermique vérifie q = -λ ∇T, où λ est la conductivité thermique du matériau.",
      "Paroi plane d'épaisseur L, en régime permanent unidimensionnel : le flux vaut Φ = -λS (T₂ - T₁)/L.",
      "Convection : le flux échangé avec un fluide s'écrit Φ = hS (T_surface - T_fluide), où h est un coefficient d'échange lié à l'écoulement.",
      "Rayonnement du corps noir : puissance surfacique σT⁴ (loi de Stefan-Boltzmann), σ ≈ 5,67×10⁻⁸ W·m⁻²·K⁻⁴.",
    ],
    exemple:
      "Exemple d'ordre de grandeur : doubler l'écart de température double le flux conductif à géométrie fixée ; doubler la température absolue multiplie le flux radiatif par 16.",
  },
  "physique-24": {
    intro:
      "La mécanique quantique décrit l'état d'une particule par une fonction d'onde dont le carré du module donne la densité de probabilité de présence, et dont l'évolution est régie par l'équation de Schrödinger.",
    notions: [
      "État quantique : une fonction d'onde ψ normalisée (∫|ψ|² dx = 1) ; |ψ(x)|² dx est la probabilité de présence dans l'intervalle dx.",
      "Superposition : toute combinaison linéaire d'états est un état possible ; la mesure d'une observable peut donner des résultats quantifiés (spectres discrets).",
      "Dualité onde-corpuscule : à une quantité de mouvement p est associée la longueur d'onde de de Broglie λ = h/p.",
      "Incertitude d'Heisenberg : pour les écarts-types de deux mesures conjuguées, Δx·Δp ≥ ħ/2.",
    ],
    exemple:
      "Exemple : un photon vert de longueur d'onde 550 nm a une quantité de mouvement p = h/λ ≈ 1,2×10⁻²⁷ kg·m·s⁻¹.",
  },
  "physique-25": {
    intro:
      "Une particule libre délocalisée est décrite par une onde plane sinusoïdale : son énergie et sa quantité de mouvement fixent la pulsation et le vecteur d'onde.",
    notions: [
      "Onde plane : ψ(x,t) = A e^{i(kx-ωt)} ; pour une particule libre, E = p²/2m avec p = ħk.",
      "Dispersion quantique libre : ω = ħk²/(2m) — contrairement au vide électromagnétique, l'onde se disperse.",
      "Vitesse de groupe : v_g = ∂ω/∂k = ħk/m = p/m, la vitesse de la particule portée par le paquet d'ondes.",
      "Un paquet d'ondes localisé est une superposition d'ondes planes ; sa largeur s'étale au cours du temps libre.",
    ],
    exemple:
      "Exemple : pour une particule de quantité de mouvement p, la vitesse de groupe vaut p/m alors que la célérité de phase (ω/k) vaut la moitié de la vitesse de groupe.",
  },
  "physique-26": {
    intro:
      "Confinée par un potentiel, la particule quantique n'admet que des états stationnaires d'énergie quantifiée, solutions de l'équation de Schrödinger indépendante du temps.",
    notions: [
      "Équation indépendante du temps : -(ħ²/2m) ψ'' + V(x)ψ = Eψ, avec les conditions aux limites imposées par le potentiel.",
      "Puits infini de largeur L : fonctions propres sinusoïdales nulles aux bords, énergies E_n = n²h²/(8mL²) pour n = 1, 2, 3…",
      "L'énergie de l'état fondamental est strictement positive (énergie de point zéro), sans équivalent classique au repos.",
      "L'espacement des niveaux du puits infini vaut E_{n+1} - E_n = (2n+1)h²/(8mL²) : les niveaux se resserrent en valeur relative quand n grandit.",
    ],
    exemple:
      "Exemple : diviser par deux la largeur du puits infini multiplie toutes les énergies propres par quatre.",
  },
  "physique-27": {
    intro:
      "La thermodynamique statistique relie les grandeurs macroscopiques — température, entropie — au comptage des microétats accessibles à un système microscopique.",
    notions: [
      "Entropie de Boltzmann : S = k_B ln Ω, où Ω est le nombre de microétats compatibles avec l'état macroscopique considéré.",
      "Température définie par 1/T = (∂S/∂U), à volume et nombre de particules fixés.",
      "Probabilité canonique : un microétat d'énergie E a un poids proportionnel à e^{-E/(k_B T)} (facteur de Boltzmann).",
      "Équipartition classique : chaque degré de liberté quadratique porte en moyenne (1/2)k_B T d'énergie à l'équilibre thermique.",
    ],
    exemple:
      "Exemple : l'énergie cinétique moyenne de translation d'une particule de gaz parfait classique vaut (3/2)k_B T — trois degrés quadratiques.",
  },
};
