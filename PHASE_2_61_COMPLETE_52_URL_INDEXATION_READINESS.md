# PHASE 2.61 — COMPLETE 52-URL INDEXATION READINESS & CONTENT REPAIR (local, non déployé)

## 1. Identité vérifiée et HEAD de départ

- Dépôt : `C:\Users\hourm\Desktop\MP LIBRARY` (toplevel Git confirmé), remote `origin https://github.com/RIAD08/mp-library.git`, branche `main`.
- **HEAD de départ : `ea86962e74ed1d7dfc8b34903d5bcfa2d7b25d3e`** (= baseline attendue, distant identique au démarrage et à la fin — aucun push).
- Vercel : projet `riad08/mp-library` (`prj_ZjGjgE9I5daEP0ro62TJhrqxNnPs`), production `https://mp-library-omega.vercel.app`.
- Arbre suivi propre au départ ; les seules modifications sont listées au §9. HABITUS/AI DEV BRIDGE/duplicate Vercel non touchés ; le chantier HABITUS interrompu à la bascule de mission n'a pas été poursuivi dans cette phase.

## 2. Tableau exact des 52 URLs (statut après réparation)

Toutes : HTTP 200 direct (Phase 2.60), canonical auto-référent, `index, follow`, titre/description uniques, 1 H1, JSON-LD valide, au sitemap — inchangés par cette phase sauf contenus signalés.

| # | URL canonique | Statut Google (GSC, inchangé) | Résumés / Exercices catalogue | Guide 2.61 | Classe 2.61 |
|---:|---|---|---|---|---|
| 1 | `https://mp-library-omega.vercel.app` | Inconnue (hors des 3 pages connues GSC) | — (page principale) | — | **READY FOR INDEXATION REQUEST** |
| 2 | `https://mp-library-omega.vercel.app/maths` | Inconnue, jamais crawlée (inspection directe 2.59/2.60) | — (page principale) | — | **READY FOR INDEXATION REQUEST** |
| 3 | `https://mp-library-omega.vercel.app/physique` | Inconnue, jamais crawlée (inspection directe 2.59/2.60) | — (page principale) | — | **READY FOR INDEXATION REQUEST** |
| 4 | `https://mp-library-omega.vercel.app/exercices` | Inconnue (hors des 3 pages connues GSC) | — (page principale) | — | **READY FOR INDEXATION REQUEST** |
| 5 | `https://mp-library-omega.vercel.app/ccp-enonces-corriges` | Indexée (inspection directe 2.59) | — (page principale) | — | **READY (déjà indexée)** |
| 6 | `https://mp-library-omega.vercel.app/cartographie` | Inconnue (hors des 3 pages connues GSC) | — (page principale) | — | **READY FOR INDEXATION REQUEST** |
| 7 | `https://mp-library-omega.vercel.app/sources` | Inconnue (hors des 3 pages connues GSC) | — (page principale) | — | **READY FOR INDEXATION REQUEST** |
| 8 | `https://mp-library-omega.vercel.app/chapitres/maths-01-groupes-anneaux-arithmetique-algebres` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 0 | — | **READY FOR INDEXATION REQUEST** |
| 9 | `https://mp-library-omega.vercel.app/chapitres/maths-02-reduction-des-endomorphismes` | Inconnue, jamais crawlée (inspection 2.59) | Résumés: 1 · Exercices: 2 | — | **READY FOR INDEXATION REQUEST** |
| 10 | `https://mp-library-omega.vercel.app/chapitres/maths-03-fonctions-convexes` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 11 | `https://mp-library-omega.vercel.app/chapitres/maths-04-espaces-vectoriels-normes` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 1 | — | **READY FOR INDEXATION REQUEST** |
| 12 | `https://mp-library-omega.vercel.app/chapitres/maths-05-limites-continuite` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 13 | `https://mp-library-omega.vercel.app/chapitres/maths-06-compacite-connexite-dimension-finie` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 14 | `https://mp-library-omega.vercel.app/chapitres/maths-07-fonctions-vectorielles-de-la-variable-reelle` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 15 | `https://mp-library-omega.vercel.app/chapitres/maths-08-series-numeriques-et-vectorielles` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 16 | `https://mp-library-omega.vercel.app/chapitres/maths-09-familles-sommables` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 17 | `https://mp-library-omega.vercel.app/chapitres/maths-10-suites-et-series-de-fonctions` | Crawlée, non indexée (09/12/2026) | Résumés: 1 · Exercices: 1 | — | **GOOGLE DECISION / ALREADY CRAWLED** |
| 18 | `https://mp-library-omega.vercel.app/chapitres/maths-11-series-entieres` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 1 | — | **READY FOR INDEXATION REQUEST** |
| 19 | `https://mp-library-omega.vercel.app/chapitres/maths-12-integration-sur-un-intervalle-quelconque` | Inconnue (hors des 3 pages connues GSC) | Résumés: 2 · Exercices: 1 | — | **READY FOR INDEXATION REQUEST** |
| 20 | `https://mp-library-omega.vercel.app/chapitres/maths-13-convergence-dominee-et-applications` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 21 | `https://mp-library-omega.vercel.app/chapitres/maths-14-espaces-prehilbertiens-et-euclidiens` | Inconnue (hors des 3 pages connues GSC) | Résumés: 2 · Exercices: 2 | — | **READY FOR INDEXATION REQUEST** |
| 22 | `https://mp-library-omega.vercel.app/chapitres/maths-15-espaces-probabilises` | Crawlée, non indexée (09/12/2026) | Résumés: 1 · Exercices: 0 | — | **GOOGLE DECISION / ALREADY CRAWLED** |
| 23 | `https://mp-library-omega.vercel.app/chapitres/maths-16-variables-aleatoires-discretes` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 1 | — | **READY FOR INDEXATION REQUEST** |
| 24 | `https://mp-library-omega.vercel.app/chapitres/maths-17-equations-differentielles-lineaires` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 1 | — | **READY FOR INDEXATION REQUEST** |
| 25 | `https://mp-library-omega.vercel.app/chapitres/maths-18-calcul-differentiel` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 26 | `https://mp-library-omega.vercel.app/chapitres/physique-01-changements-de-referentiels` | Inconnue (hors des 3 pages connues GSC) | Résumés: 3 · Exercices: 0 | — | **READY FOR INDEXATION REQUEST** |
| 27 | `https://mp-library-omega.vercel.app/chapitres/physique-02-dynamique-en-referentiel-non-galileen` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 1 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 28 | `https://mp-library-omega.vercel.app/chapitres/physique-03-frottement-solide` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 1 | — | **READY FOR INDEXATION REQUEST** |
| 29 | `https://mp-library-omega.vercel.app/chapitres/physique-04-signaux-periodiques-et-filtrage` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 1 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 30 | `https://mp-library-omega.vercel.app/chapitres/physique-05-electronique-numerique` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 0 | — | **READY FOR INDEXATION REQUEST** |
| 31 | `https://mp-library-omega.vercel.app/chapitres/physique-06-modele-scalaire-des-ondes-lumineuses` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 1 | — | **READY FOR INDEXATION REQUEST** |
| 32 | `https://mp-library-omega.vercel.app/chapitres/physique-07-interferences-a-2-ondes` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 33 | `https://mp-library-omega.vercel.app/chapitres/physique-08-trous-d-young` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 0 | — | **READY FOR INDEXATION REQUEST** |
| 34 | `https://mp-library-omega.vercel.app/chapitres/physique-09-interferometre-de-michelson` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 0 | — | **READY FOR INDEXATION REQUEST** |
| 35 | `https://mp-library-omega.vercel.app/chapitres/physique-10-interferences-a-n-ondes` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 1 | — | **READY FOR INDEXATION REQUEST** |
| 36 | `https://mp-library-omega.vercel.app/chapitres/physique-11-champ-electrostatique` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 0 | — | **READY FOR INDEXATION REQUEST** |
| 37 | `https://mp-library-omega.vercel.app/chapitres/physique-12-exemples-de-champs-electrostatiques` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 38 | `https://mp-library-omega.vercel.app/chapitres/physique-13-dipole-electrostatique` | Inconnue (hors des 3 pages connues GSC) | Résumés: 1 · Exercices: 0 | — | **READY FOR INDEXATION REQUEST** |
| 39 | `https://mp-library-omega.vercel.app/chapitres/physique-14-champ-magnetostatique` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 40 | `https://mp-library-omega.vercel.app/chapitres/physique-15-dipole-magnetique` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 41 | `https://mp-library-omega.vercel.app/chapitres/physique-16-equations-de-maxwell` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 42 | `https://mp-library-omega.vercel.app/chapitres/physique-17-energie-du-champ-electromagnetique` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 43 | `https://mp-library-omega.vercel.app/chapitres/physique-18-ondes-electromagnetiques-dans-le-vide` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 44 | `https://mp-library-omega.vercel.app/chapitres/physique-19-dispersion-des-ondes-electromagnetiques-dans-un-plasma` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 45 | `https://mp-library-omega.vercel.app/chapitres/physique-20-reflexion-des-ondes-electromagnetiques-sur-un-conducteur` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 46 | `https://mp-library-omega.vercel.app/chapitres/physique-21-rayonnement-dipolaire` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 47 | `https://mp-library-omega.vercel.app/chapitres/physique-22-systemes-ouverts-en-regime-stationnaire` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 48 | `https://mp-library-omega.vercel.app/chapitres/physique-23-transferts-thermiques` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 49 | `https://mp-library-omega.vercel.app/chapitres/physique-24-introduction-a-la-mecanique-quantique` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 50 | `https://mp-library-omega.vercel.app/chapitres/physique-25-particule-quantique-libre` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 51 | `https://mp-library-omega.vercel.app/chapitres/physique-26-particule-quantique-dans-un-potentiel` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |
| 52 | `https://mp-library-omega.vercel.app/chapitres/physique-27-thermodynamique-statistique` | Inconnue (hors des 3 pages connues GSC) | Résumés: 0 · Exercices: 0 | Oui (2.61) | **READY FOR INDEXATION REQUEST** |

Totaux : **READY FOR INDEXATION REQUEST 49** (dont les 26 chapitres réparés), **GOOGLE DECISION / ALREADY CRAWLED 2**, **déjà indexée 1** (`/ccp-enonces-corriges`), **NEEDS CONTENT REPAIR 0**, **BLOCKED 0**.

## 3. Racine du problème d'association des exercices et réparations

Diagnostic data-level (script Node sur les catalogues réels) :

- Le catalogue contient **23 exercices** (18 maths, 5 physique). L'association de `data/chapter-profiles.ts` exigeait, côté maths, `normalize(exercise.chapter) === normalize(titre essentiel)` : seuls les titres **exactement égaux** se rattachaient (5 exercices maths). Côté physique, `category === titre du cours` fonctionnait déjà pour les 5 exercices (aucun changement nécessaire ni fait).
- Le constat « 0 exercice visible » de la Phase 2.60 était en outre **surévalué** : ma mesure du texte visible cherchait une apostrophe réelle là où le HTML sert `&#x27;` — le rendu production de maths-02/physique-02 montrait bien leurs exercices. Vérité data-level avant réparation : exercices rattachés sur **9 chapitres** (maths-2 ×2, maths-10, maths-11, maths-17 ; physique-2, 3, 4, 6, 10).
- **Réparation (Phase B)** : table d'alias explicites et documentée dans `chapter-profiles.ts`, limitée aux étiquettes dont le rattachement est déjà établi dans le dépôt (associations de résumés de la Phase 2.31A.2) :
  - « Espaces euclidiens et préhilbertiens » → maths-14 (mêmes mots que le titre essentiel, ordre différent) ·
  - « Espaces préhilbertiens réels » → maths-14 (dénomination du résumé déjà associé au chapitre 14) ·
  - « Moments d'une variable aléatoire » → maths-16 (dénomination du résumé déjà associé au chapitre 16) ·
  - « Topologie des espaces vectoriels normés » → maths-4 (contient le titre exact ; résumé de topologie déjà associé au chapitre 4) ·
  - « Intégrales généralisées et à paramètre » → maths-12 (thèmes des deux résumés déjà associés au chapitre 12).
- **Non associées volontairement** (ambiguës entre plusieurs essentiels — aucun rattachement par simple similarité) : « Algèbre linéaire — projecteurs et symétries », « Algèbre linéaire — hyperplans et différences finies » ; et les 5 exercices maths sans champ `chapter` (ils restent publiés sur `/exercices`, simplement non rattachés à un chapitre).
- Résultat : exercices rattachés sur **13 chapitres** (maths-2 ×2, maths-4, maths-10, maths-11, maths-12, maths-14 ×2, maths-16, maths-17 ; physique-2, 3, 4, 6, 10), soit 15 exercices rattachés sur 23, sans doublon (testé), sans modification d'aucune donnée d'exercice existante.

## 4. Changements détaillés par chapitre réparé (Phase C)

Nouveau fichier `data/chapter-guides.ts` : un guide **original** par chapitre visé (introduction propre, 4 notions standard du niveau MP/MP*, une méthode ou un exemple élémentaire vérifié), rendu dans une nouvelle section « Repères du chapitre » de la page chapitre (après « Cours essentiel »). Aucun paragraphe générique dupliqué entre chapitres (unicité des introductions testée), aucun théorème inventé : seuls des résultats standard du programme MP sont énoncés, avec les précautions usuelles (conditions de validité incluses).

Chapitres réparés (26) et cœur de leur guide :

| Chapitre | Apport spécifique du guide |
|---|---|
| maths-3 Fonctions convexes | Définition par l'inégalité de convexité, critère C² (f''≥0), épigraphe convexe, continuité sur intervalle ouvert ; exemple e^x convexe et e^x ≥ 1+x |
| maths-5 Limites, continuité | Définition ε-η de la limite, continuité, valeurs intermédiaires, croissances comparées ; exemple (1-cos x)/x² → 1/2 |
| maths-6 Compacité, connexité, dimension finie | Heine-Borel, image continue d'un compact (bornes atteintes), image d'un connexe, équivalence des normes ; exemple max sur [0,1] |
| maths-7 Fonctions vectorielles | Dérivation composante par composante, produits scalaire/vectoriel dérivés, vitesse/accélération ; exemple cercle (cos t, sin t) |
| maths-8 Séries numériques et vectorielles | Géométriques, Riemann, critère du quotient, coordonnées en dimension finie ; exemple série alternée semi-convergente |
| maths-9 Familles sommables | Sommabilité ⇔ convergence absolue (ℝ/ℂ), indépendance de l'ordre, sous-familles ; exemple famille géométrique de somme 2 |
| maths-13 Convergence dominée | Énoncé DCT, rôle du dominant, continuité sous le signe intégral ; exemple I(a) → 0 par domination par la constante 1 |
| maths-18 Calcul différentiel | Définition par l'approximation linéaire, lien dérivées partielles/différentielle, chaînage, piège des dérivées partielles seules ; exemple df de x²y+sin y |
| physique-2 Dynamique en référentiel non galiléen | Composition des accélérations, forces d'entraînement et de Coriolis, force centrifuge ; exemple déviation azimutale dans un manège |
| physique-4 Signaux périodiques et filtrage | Séries de Fourier, fonction de transfert, passe-bas et -3 dB, linéarité ; exemple RC : gain 1/√(1+(ωτ)²) |
| physique-7 Interférences à 2 ondes | δ = kλ constructif, (k+1/2)λ destructif, interfrange i=λD/a, cohérence ; exemple numérique 2,4 mm |
| physique-12 Exemples de champs électrostatiques | Fil, plan, condensateur plan, sphère : champs par Gauss ; exemple fil λ=1 μC/m → ≈1,8×10⁵ V/m à 10 cm |
| physique-14 Champ magnétostatique | Biot-Savart, Ampère, fil infini, solénoïde ; exemple B = 40 μT à 5 cm pour 10 A |
| physique-15 Dipôle magnétique | Moment m=ISn, champ axial ∝2m/r³, U=-m·B, Γ=m∧B ; exemple spire R=5 cm, 2 A |
| physique-16 Équations de Maxwell | Les 4 équations et le terme de courant de déplacement Maxwell ; célérité 1/√(ε₀μ₀) (lecture condensateur) |
| physique-17 Énergie du champ électromagnétique | u=ε₀E²/2 + B²/(2μ₀), vecteur de Poynting S=E∧B/μ₀, bilan local ; exemple onde plane (|S|=c·u) |
| physique-18 Ondes électromagnétiques dans le vide | Onde plane transverse, ω=ck sans dispersion, |B|=|E|/c ; exemple ω≈3,1×10¹⁵ rad/s à 600 nm |
| physique-19 Dispersion des ondes dans un plasma | ωp²=ne²/(ε₀m_e), indice n²=1-ωp²/ω², réflexion sous la coupure ; doublement de densité → ωp×√2 |
| physique-20 Réflexion sur un conducteur | E tangentiel nul, déphasage π, nœud de E à la surface, épaisseur de peau δ=√(2/(μ₀σω)) ; doublement de fréquence → δ/√2 |
| physique-21 Rayonnement dipolaire | p̈∝ω²p₀, champ ∝sinθ/r en zone lointaine, P̄=ω⁴p₀²/(12πε₀c³) ; doublement de fréquence → ×16 |
| physique-22 Systèmes ouverts en régime stationnaire | Bilans matière/énergie, temps de séjour τ=V/D, production d'entropie ; exemple réservoir 200 L à 20 L/min → τ=10 min |
| physique-23 Transferts thermiques | Fourier, paroi plane, convection hSΔT, Stefan-Boltzmann σT⁴ ; exemple doublement de T → flux radiatif ×16 |
| physique-24 Introduction à la mécanique quantique | État ψ et |ψ|², superposition/mesure, λ=h/p, incertitude ΔxΔp≥ħ/2 ; exemple photon 550 nm |
| physique-25 Particule quantique libre | Onde plane, E=p²/2m, dispersion ω=ħk²/2m, v_g=p/m ; célérité de phase = v_g/2 |
| physique-26 Particule quantique dans un potentiel | Schrödinger indépendante du temps, puits infini E_n=n²h²/(8mL²), point zéro ; L/2 → énergies ×4 |
| physique-27 Thermodynamique statistique | S=k_B ln Ω, 1/T=∂S/∂U, facteur de Boltzmann, équipartition ; exemple (3/2)k_B T de translation |

Note de périmètre : physique-2 et physique-4 figuraient dans la liste « FIX REQUIRED » de la Phase 2.60 sur la base de la mesure du texte visible erronée (§3) alors qu'elles ont chacune un exercice rattaché ; elles reçoivent néanmoins un guide (elles n'ont aucun résumé), ce qui les enrichit sans rien retirer.

## 5. Qualité avant/après et similarité (mesures sur le build local)

- Mots visibles par chapitre réparé : **+111 à +183 mots** (ex. maths-03 : 424 → 607).
- Similarité Jaccard inter-chapitres (textes visibles du build) : médiane **0,683 → 0,542** ; 90ᵉ percentile **0,909 → 0,678** ; maximum **1,0 → 0,978** ; paires >0,90 : **120 → 17**.
- Paire emblématique maths-03 ↔ maths-05 : **1,0 → 0,616**.
- Les 17 paires restantes >0,90 concernent surtout des chapitres **non** dotés d'un guide (déjà porteurs de résumés/exercices distincts, ex. physique-08/09 à 0,978) : le gabarit commun subsiste ; une extension des guides aux 45 chapitres reste une piste future si Google refuse encore ces pages — ce n'est pas présenté comme résolu ici.
- Vitrine /espace et /parametres (Phase D) : pages-outils **personnelles et locales** (favoris/progression sur localStorage ; préférences d'apparence), sans contenu éditorial servi — déterminées **non destinées à l'indexation**. Mise en `noindex, follow` (`index: false`) avec justification dans le code des deux pages ; elles étaient déjà absentes du sitemap et le restent. Vérifié sur le build : meta robots `noindex, follow` sur les deux.

## 6. Tests et build

- `npm test` : **504/504** (497 antérieurs + 7 nouveaux dans `tests/chapter-guides-mapping.test.ts` : alias valides, étiquettes ambiguës/sans chapitre non associées, unicité des rattachements, inchangement des rattachements physique, complétude/unicité des 26 guides, rendu de la section, noindex des pages-outils). Aucun test existant affaibli ou retiré (un faux échec initial de mon nouveau test — confusion `chapter`/`category` — a été corrigé dans le test, pas dans les données).
- `npm run lint` : exit 0. `npm run build` : **exit 0** (65 pages ; une erreur de typage intermédiaire sur le narrowing du label d'exercice a été corrigée avant le build vert final).
- Validations sur artefacts du build : 26/26 sections « Repères du chapitre » présentes exactement sur les chapitres visés (0 manquant, 0 inattendu) ; JSON-LD de tous les chapitres parsable ; sitemap généré toujours **52 locs** ; canonicals inchangés (aucune modification de routes/URLs).

## 7. Blocages restants (limites honnêtes)

- **Découverte Google** : seuls le propriétaire peut lancer les demandes d'indexation (§8) ; les 49 URLs inconnues le resteront jusqu'à crawl effectif de Google. Aucune garantie d'indexation pour aucune URL.
- **maths-10 / maths-15 (GOOGLE DECISION)** : déjà crawlées et non indexées ; leur contenu n'a pas été modifié dans cette phase (résumés présents, exercices : maths-10 en a 1 depuis les rattachements exacts, maths-15 toujours 0 faute d'exercice étiqueté dans le catalogue). Réévaluation après délai + signaux internes/externes, pas de demande répétée immédiate.
- **Exercices toujours non rattachés (8)** : 2 étiquettes ambiguës + 5 sans `chapter` + (comptage data-level) — ils restent publiés sur `/exercices` et honnêtement non associés.
- **Similarité résiduelle** : 17 paires de chapitres >0,90 (gabarit commun) — voir §5.
- Bing toujours inaccessible (aucune session/clé) ; P2 (robots d'entraînement) et le reste de P3/P4 inchangés.

## 8. Plan d'action Search Console pour les 52 URLs (à exécuter par le propriétaire — rien n'a été soumis)

Ordre proposé (quota GSC limité, à adapter) :

1. **Lot A — pages principales inconnues (6)** : `https://mp-library-omega.vercel.app/`, `/maths`, `/physique`, `/exercices`, `/cartographie`, `/sources`.
2. **Lot B — 26 chapitres réparés** (ceux du §4, dans l'ordre du tableau §2) : requête d'indexation ciblée par URL dans GSC.
3. **Lot C — 17 chapitres READY préexistants** (tableau §2) : même démarche.
4. **`/ccp-enonces-corriges`** : aucune action (déjà indexée).
5. **maths-10, maths-15** : aucune demande maintenant ; surveiller le rapport d'indexation, ne ré-inspecter qu'après enrichissement/signaux supplémentaires et un délai raisonnable.

Le sitemap (déjà lu le 11/12/2026, 52 découvertes) reste la voie passive en parallèle. La découverte via sitemap ne vaut pas indexation.

## 9. Fichiers modifiés (locaux, non commités)

- `data/chapter-profiles.ts` — alias explicites d'association exercices→chapitres (maths) + commentaire de provenance.
- `data/chapter-guides.ts` — **nouveau** : guides originaux des 26 chapitres.
- `app/chapitres/[slug]/page.tsx` — section « Repères du chapitre » conditionnelle au guide.
- `app/espace/page.tsx`, `app/parametres/page.tsx` — `index: false` (noindex) justifié en commentaire.
- `tests/chapter-guides-mapping.test.ts` — **nouveau** : 7 tests de régression.
- `PHASE_2_61_COMPLETE_52_URL_INDEXATION_READINESS.md` — le présent rapport.
- Aucune donnée d'exercice, aucun PDF, aucune route/URL, aucun sitemap modifié. Détail du diff suivi : 4 fichiers, +64/-3 lignes hors nouveaux fichiers (guides ≈ 2 400 mots de contenu).

## 10. Confirmations de sécurité

**Aucun commit, aucun push, aucun déploiement, aucune demande d'indexation Google/Bing, aucune resoumission de sitemap, aucun changement DNS/domaine n'a eu lieu pendant cette phase.** HEAD distant inchangé (`ea86962…`) ; production toujours sur le déploiement Phase 2.58. Les modifications ci-dessus sont locales, réversibles par `git checkout --` ciblé ou suppression des deux nouveaux fichiers, et attendent une autorisation distincte avant tout versionnage.
