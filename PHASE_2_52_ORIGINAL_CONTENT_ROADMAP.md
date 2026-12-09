# PHASE 2.52 — STRATÉGIE DE CONTENU ORIGINAL (REMPLACEMENT PROGRESSIF DES ESSENTIELS)

Principe directeur : écrire indépendamment, à partir des programmes officiels CPGE MP/MP* et de sources ouvertes vérifiables — **jamais en paraphrasant les Tout-en-un** (Maths : Deschamps et al. ; Physique : Salamito et al.). Les objectifs ci-dessous sont au niveau des intitulés de chapitres du catalogue existant ; chaque chapitre doit être validé contre le texte officiel du programme avant rédaction (le programme officiel n'est pas dans le dépôt : étape préalable obligatoire).

## Phasage réaliste
- **Phase 0 (propriétaire)** : obtenir le texte officiel du programme MP/MP* et arbitrer la stratégie droits sur les essentiels actuels (permission ou remplacement).
- **Phase A — Pilotes (3 chapitres, ~2-3 semaines/chapitre en rédaction + relecture)** : maths-02 Réduction des endomorphismes, maths-11 Séries entières, physique-11 Champ électrostatique (classes A actuelles : ressources complémentaires déjà vérifiées pour servir de contrôle de cohérence, sans les copier).
- **Phase B — Maths restants (15)** : par blocs (algèbre puis analyse), 1 chapitre ≈ 40-80 pages rédigées, 15-25 exercices originaux.
- **Phase C — Physique (27)** : par parties du catalogue (mécanique, signaux/optique, électromagnétisme, ondes, systèmes ouverts/thermique, quantique), schémas originaux refaits.
- **Gates qualité à chaque chapitre** : relecture scientifique indépendante (ou double rédaction des exercices), cohérence notation/programme, relecture typeset, génération PDF depuis source versionnée (LaTeX), hash + dépôt de la source dans le repo.

## Détail par chapitre (objectifs au niveau du titre catalogue — à valider contre le programme officiel)

### Mathématiques (18)
| # | Chapitre | Objectifs essentiels à rédiger | Démonstrations/méthodes | Exercices types à créer | Effort estimé |
|---|---|---|---|---|---|
| 01 | Groupes, anneaux, arithmétique, algèbres | Structures usuelles, arithmétique de Z, polynômes | Isomorphismes classiques, divisibilité, euclidien | Calculs de structures, congruences | 6-10 j |
| 02 | Réduction des endomorphismes | Diagonalisation, trigonalisation, projecteurs spectraux | Polynôme caractéristique, sous-espaces propres, Dunford élémentaire | Réduire des matrices types, cas limites | 8-12 j (pilote) |
| 03 | Fonctions convexes | Convexité, inégalités, optimisation | Caractérisations, dérivée seconde | Inégalités classiques | 5-8 j |
| 04 | Espaces vectoriels normés | Normes, ouverts/fermés, complétude, compacts | Convergence, suites de Cauchy | Topologie métrique standard | 8-12 j |
| 05 | Limites, continuité | Limites usuelles, prolongements, continuité uniforme | Théorèmes de passage à la limite | Études locales/globales | 5-8 j |
| 06 | Compacité, connexité, dimension finie | Compacts usuels, connexité, équivalence des normes | Heine, Borsuk-Ulam (admis selon programme), dimension | Topologie de R^n | 6-10 j |
| 07 | Fonctions vectorielles de la variable réelle | Dérivation, développements limités vectoriels | Taylor, règles de dérivation | Calculs différentiels usuels | 6-10 j |
| 08 | Séries numériques et vectorielles | Convergence, comparaisons, sommes | Critères usuels, séries entières de référence | Nature et somme de séries | 6-10 j |
| 09 | Familles sommables | Sommabilité, arrangements de termes | Théorèmes de réarrangement (selon programme) | Familles positives/doubles | 5-8 j |
| 10 | Suites et séries de fonctions | Convergence simple/uniforme/normale | Échange limite/intégrale/somme | Convergence et régularité | 8-12 j |
| 11 | Séries entières | Rayon, régularité de la somme, développements | Abel, dérivation/intégration terme à terme | DL usuels, équations différentielles | 6-10 j (pilote) |
| 12 | Intégration sur un intervalle quelconque | Intégrales généralisées, convergence dominée | Comparaisons, intégration par parties généralisée | Nature et calcul d'intégrales | 8-12 j |
| 13 | Convergence dominée et applications | Théorème de convergence dominée, applications | Interversions limite/intégrale | Paramétrées, Laplace/Fourier élémentaires | 6-10 j |
| 14 | Espaces préhilbertiens et euclidiens | Produit scalaire, projections, Gram-Schmidt | Projection sur convexe, bases orthonormées | Géométrie euclidienne calculatoire | 8-12 j |
| 15 | Espaces probabilisés | Tribus, variables aléatoires, espérance | Indépendance, lois usuelles | Modèles discrets/continus | 8-12 j |
| 16 | Variables aléatoires discrètes | Lois discrètes, moments, convergences | Génératrices, lois de probabilité classiques | Calculs de lois et moments | 8-12 j |
| 17 | Équations différentielles linéaires | Systèmes, variation de la constante, Cauchy-Lipschitz | Exponentielle de matrice (selon programme) | Résolution complète guidée | 8-12 j |
| 18 | Calcul différentiel | Dérivées partielles, extrema, Taylor multivariable | Théorème des accroissements finis, Hessien | Optimisation sous contrainte (selon programme) | 8-12 j |

### Physique (27)
| # | Chapitre | Objectifs essentiels à rédiger | Démonstrations/méthodes | Travaux dirigés types | Effort |
|---|---|---|---|---|---|
| 01 | Changements de référentiels | Cinématique galiléenne/non galiléenne | Composition des vitesses/accélérations | Cinématique du point | 5-8 j |
| 02 | Dynamique en référentiel non galiléen | Forces d'inertie, équilibre relatif | PFD en référentiel variable | Pendules, statique relative | 6-10 j |
| 03 | Frottement solide | Lois de Coulomb, adhérence/glissement | Conditions géométriques | Statique avec frottement | 5-8 j |
| 04 | Signaux périodiques et filtrage | Séries de Fourier, fonctions de transfert | Filtres linéaires, réponse fréquentielle | Filtrage analogique | 8-12 j |
| 05 | Électronique numérique | Portes logiques, algèbre de Boole | Circuits combinatoires de base | Conception logique simple | 5-8 j |
| 06 | Modèle scalaire des ondes lumineuses | Onde progressive, intensité, cohérence | Superposition scalaire | Interférences élémentaires | 6-10 j |
| 07 | Interférences à 2 ondes | Différence de marche, trous d'Young (approche) | Somme de deux ondes | Figures d'interférences | 5-8 j |
| 08 | Trous d'Young | Éclairement, interfrange | Approximation paraxiale | Mesures d'interfrange | 4-7 j |
| 09 | Interféromètre de Michelson | Réglages, lame d'air compensée | Différence de marche Michelson | Spectroscopie élémentaire | 6-10 j |
| 10 | Interférences à N ondes | Réseaux, pouvoir de résolution | Somme géométrique | Réseaux par transmission/réflexion | 6-10 j |
| 11 | Champ électrostatique | Théorème de Gauss, potentiels | Symétries, équations locales | Champs de distributions usuelles | 8-12 j (pilote) |
| 12 | Exemples de champs électrostatiques | Conducteurs, condensateurs | Résolution par symétries | Calculs de champs usuels | 6-10 j |
| 13 | Dipôle électrostatique | Moment dipolaire, énergie | Développement multipolaire | Interaction dipôle-champ | 6-10 j |
| 14 | Champ magnétostatique | Théorème d'Ampère, potentiel vecteur | Symétries des courants | Fils, solénoïdes, toroïdes | 8-12 j |
| 15 | Dipôle magnétique | Moment magnétique, énergie | Analogie électrostatique | Couples et forces | 6-10 j |
| 16 | Équations de Maxwell | Forme locale/intégrale, conditions aux limites | Passage intégral↔local | Ondes dans le vide/matériaux simples | 8-12 j |
| 17 | Énergie du champ électromagnétique | Densité d'énergie, vecteur de Poynting | Bilans d'énergie | Puissances rayonnées | 5-8 j |
| 18 | Ondes EM dans le vide | Polarisation, ondes planes, dispersion nulle | Solutions de d'Alembert vectorielles | Propriétés des ondes planes | 6-10 j |
| 19 | Dispersion dans un plasma | Modèle de Drude-Lorentz plasma | Fréquence plasma, propagation | Filtrage plasma (selon programme) | 6-10 j |
| 20 | Réflexion sur un conducteur | Conditions aux limites, effet de peau | Ondes dans les conducteurs | Réflexion/absorption | 6-10 j |
| 21 | Rayonnement dipolaire | Dipôle oscillant, champs rayonnés | Puissance rayonnée Larmor | Antennes élémentaires | 6-10 j |
| 22 | Systèmes ouverts en régime stationnaire | Bilans, transferts thermiques stationnaires | Résistance thermique | Conduction stationnaire | 6-10 j |
| 23 | Transferts thermiques | Diffusion de la chaleur, régimes transitoires | Équation de la chaleur (selon programme) | Profils de température | 6-10 j |
| 24 | Introduction à la mécanique quantique | État, observables, incertitudes | Postulats (selon programme) | Paquets d'ondes usuels | 8-12 j |
| 25 | Particule quantique libre | Équation de Schrödinger libre, propagation | Paquets gaussiens | Vitesse de groupe | 6-10 j |
| 26 | Particule quantique dans un potentiel | Puits, barrières, spectres simples | Confinement, états stationnaires | Puits rectangulaire | 8-12 j |
| 27 | Thermodynamique statistique | Microcanonique, entropie, température | Dénombrement, gaz parfait | Facteur de Boltzmann (selon programme) | 8-12 j |

## Exigences de vérification (chaque chapitre)
- Relecture scientifique par une personne qualifiée distincte du rédacteur (ou double rédaction des résultats clés).
- Exercices : solutions rédigées indépendamment puis confrontées (calcul refait), pièges classiques documentés.
- Sources : uniquement programme officiel et références ouvertes ; journal des sources en tête de chaque chapitre produit.
- Publication : PDF régénérés depuis sources versionnées ; les anciens fichiers F ne sont retirés qu'après décision propriétaire explicite et remplacement effectif chapitre par chapitre.
