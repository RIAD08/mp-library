import {
  physiqueCourses,
  type PhysicsChapter,
} from "./physique-courses.ts";

export type { PhysicsChapter };

/**
 * Catalogue des exercices.
 *
 * Règle éditoriale : aucun exercice n'est déclaré ici tant qu'un énoncé réel
 * n'est pas présent dans `public/documents/exercices/`. Aucune correction n'est
 * annoncée si le fichier correspondant n'existe pas.
 *
 * Pour publier un exercice : ajouter le PDF dans `public/documents/exercices/`
 * puis un objet `Exercise` dans le tableau `exercises` ci-dessous. Le typage et
 * la validation au build refusent toute catégorie, tout concours ou tout
 * chemin PDF invalide.
 */

export const exerciseCompetitions = ["CNC", "CCINP", "CCP"] as const;
export type ExerciseCompetition = (typeof exerciseCompetitions)[number];

export const mathCategories = ["Analyse", "Algèbre"] as const;
export type MathCategory = (typeof mathCategories)[number];

/** Parties de mathématiques : identiques aux catégories, exposées comme filtre. */
export const mathParts = mathCategories;
export type MathPart = MathCategory;

/**
 * Parties de physique. Ce découpage regroupe les 27 chapitres existants sans
 * créer de nouveau chapitre : il sert uniquement au filtre « Partie ».
 */
export const physicsParts = [
  "Mécanique",
  "Signaux et électronique",
  "Optique",
  "Électromagnétisme",
  "Thermodynamique",
  "Physique quantique",
] as const;
export type PhysicsPart = (typeof physicsParts)[number];

export type ExercisePart = MathPart | PhysicsPart;

export type ExerciseFiliere = "MP" | "MP*";

/** Chapitres de physique alignés sur les 27 cours réellement publiés. */
export const physicsChapterTitles: PhysicsChapter[] = physiqueCourses.map(
  (course) => course.title,
);

/**
 * Rattachement de chaque chapitre de physique à une partie. La table est
 * volontairement exhaustive : une omission ferait échouer le typage.
 */
export const physicsChapterParts: Record<PhysicsChapter, PhysicsPart> = {
  "01 Changements de référentiels": "Mécanique",
  "02 Dynamique en référentiel non galiléen": "Mécanique",
  "03 Frottement solide": "Mécanique",
  "04 Signaux périodiques et filtrage": "Signaux et électronique",
  "05 Électronique numérique": "Signaux et électronique",
  "06 Modèle scalaire des ondes lumineuses": "Optique",
  "07 Interférences à 2 ondes": "Optique",
  "08 Trous d'Young": "Optique",
  "09 Interféromètre de Michelson": "Optique",
  "10 Interférences à N ondes": "Optique",
  "11 Champ électrostatique": "Électromagnétisme",
  "12 Exemples de champs électrostatiques": "Électromagnétisme",
  "13 Dipôle électrostatique": "Électromagnétisme",
  "14 Champ magnétostatique": "Électromagnétisme",
  "15 Dipôle magnétique": "Électromagnétisme",
  "16 Équations de Maxwell": "Électromagnétisme",
  "17 Énergie du champ électromagnétique": "Électromagnétisme",
  "18 Ondes électromagnétiques dans le vide": "Électromagnétisme",
  "19 Dispersion des ondes électromagnétiques dans un plasma": "Électromagnétisme",
  "20 Réflexion des ondes électromagnétiques sur un conducteur":
    "Électromagnétisme",
  "21 Rayonnement dipolaire": "Électromagnétisme",
  "22 Systèmes ouverts en régime stationnaire": "Thermodynamique",
  "23 Transferts thermiques": "Thermodynamique",
  "24 Introduction à la mécanique quantique": "Physique quantique",
  "25 Particule quantique libre": "Physique quantique",
  "26 Particule quantique dans un potentiel": "Physique quantique",
  "27 Thermodynamique statistique": "Thermodynamique",
};

export type ExercisePdf = {
  /** Chemin public, par exemple `/documents/exercices/maths/...pdf`. */
  href: string;
  fileName: string;
};

type ExerciseFields = {
  id: string;
  title: string;
  /** Concours principal, affiché en premier. */
  competition: ExerciseCompetition;
  /** Concours réellement couverts quand le document en mélange plusieurs. */
  competitions?: ExerciseCompetition[];
  /** Année unique, réservée aux fiches qui n'en couvrent qu'une. */
  year?: number;
  /** Années couvertes quand la fiche regroupe plusieurs sessions. */
  years?: number[];
  filiere?: ExerciseFiliere;
  /** Chapitre précis (utile surtout en mathématiques). */
  chapter?: string;
  statement: ExercisePdf;
  /** À ne renseigner que si un corrigé réel est disponible. */
  correction?: ExercisePdf;
  description?: string;
  /**
   * Nature réelle du PDF d'énoncé, affichée comme badge sur la carte.
   * Utile quand le document ne contient pas que des énoncés (indications,
   * solutions condensées) : le libellé « Énoncé » seul serait trompeur.
   */
  statementNote?: string;
};

/**
 * Un exercice de mathématiques ne peut utiliser qu'une catégorie de
 * mathématiques, un exercice de physique qu'un chapitre de physique existant.
 * L'union discriminée rend ces combinaisons invalides impossibles à compiler.
 */
export type MathsExercise = ExerciseFields & {
  subject: "maths";
  category: MathCategory;
  /** En mathématiques, la partie est identique à la catégorie. */
  part: MathPart;
};

export type PhysicsExercise = ExerciseFields & {
  subject: "physique";
  category: PhysicsChapter;
  /** Partie déduite du chapitre via `physicsChapterParts`. */
  part: PhysicsPart;
};

export type Exercise = MathsExercise | PhysicsExercise;
export type ExerciseSubject = Exercise["subject"];

/**
 * Exercices publiés : 21 fiches réparties entre mathématiques (analyse et
 * algèbre) et physique (mécanique, optique, signaux).
 *
 * Les PDF fournis sont des compilations (de 1 à 22 exercices par fichier) :
 * une entrée décrit un document et un chapitre, pas une page précise. Un même
 * PDF peut donc porter plusieurs fiches (documents multi-chapitres) ; les
 * énoncés ne sont jamais dupliqués entre deux fiches de même chapitre.
 * `correction` n'est renseigné que lorsqu'un corrigé réel est fourni —
 * fichier séparé, ou même PDF lorsque les corrigés y figurent. Les mentions
 * « type CCINP » ou « niveau CCINP » signalent des exercices d'entraînement
 * qui ne sont pas des annales officielles. Les recueils qui reprennent des
 * exercices identiques sont conservés et le recoupement est indiqué dans la
 * description, sans supprimer aucun contenu.
 *
 * Ce drapeau pilote l'indexation et le sitemap : la page reste accessible et
 * suivie, et devient indexable dès qu'un exercice réel existe.
 */
export const exercises: Exercise[] = [
  {
    id: "maths-analyse-ccinp-suites-series-fonctions",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title:
      "Extraits d'entraînement CCINP — Suites et séries de fonctions, intégrales généralisées",
    competition: "CCINP",
    filiere: "MP",
    description:
      "Trois extraits d'entraînement originaux inspirés des thèmes classiques du CCINP MP : série de fonctions en cos(nx)/n², intégrale généralisée à paramètre, suite d'intégrales. Les énoncés et des solutions condensées figurent dans le PDF d'énoncés ; les corrections rédigées complètes sont dans le PDF de corrections. Ces exercices ne sont pas extraits d'annales officielles.",
    statementNote: "Énoncé + indications + solutions condensées",
    statement: {
      href: "/documents/exercices/maths/analyse/ccinp-suites-series-integrales-extraits.pdf",
      fileName: "ccinp-suites-series-integrales-extraits.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/ccinp-suites-series-integrales-corrections.pdf",
      fileName: "ccinp-suites-series-integrales-corrections.pdf",
    },
  },
  {
    id: "maths-analyse-ccinp-series-entieres-integrales",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title:
      "Sujet d'entraînement type CCINP — Séries entières, séries de fonctions, intégrales généralisées et à paramètre",
    competition: "CCINP",
    filiere: "MP",
    description:
      "Quatre exercices : série entière et série de fonctions, suites de fonctions et intégrales généralisées, intégrale dépendant d'un paramètre, développement en série entière et équation différentielle. Synthèse type CCINP reconstituée ; le document de correction précise qu'il ne reproduit pas une annale officielle. Énoncés et corrigés condensés dans le PDF « sujet », correction détaillée dans le PDF « correction ».",
    statement: {
      href: "/documents/exercices/maths/analyse/ccinp-series-entieres-integrales-sujet.pdf",
      fileName: "ccinp-series-entieres-integrales-sujet.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/ccinp-series-entieres-integrales-correction.pdf",
      fileName: "ccinp-series-entieres-integrales-correction.pdf",
    },
  },
  {
    id: "maths-analyse-recueil-ccinp-mp",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title: "Recueil d'analyse — niveau CCINP MP (20 exercices corrigés)",
    competition: "CCINP",
    filiere: "MP",
    description:
      "Vingt exercices répartis en cinq chapitres — suites et séries de fonctions, intégrales généralisées, intégrales dépendant d'un paramètre, séries entières, équations différentielles — avec fiches de méthodes, corrigés détaillés et bilan. Exercices de type CCINP MP, non extraits d'annales officielles ; énoncés, corrigés et rappels de cours dans le même PDF.",
    statement: {
      href: "/documents/exercices/maths/analyse/recueil-analyse-ccinp-mp.pdf",
      fileName: "recueil-analyse-ccinp-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/recueil-analyse-ccinp-mp.pdf",
      fileName: "recueil-analyse-ccinp-mp.pdf",
    },
  },
  {
    id: "maths-analyse-cnc-maths1-mp-2017",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title: "CNC Maths 1 MP 2017 — Exercice et problème d'analyse",
    competition: "CNC",
    year: 2017,
    filiere: "MP",
    description:
      "Énoncé intégral de l'exercice (somme de séries de fonctions, intégration par parties, lemme de Riemann-Lebesgue) et du problème (transformée de Laplace, intégrales généralisées et à paramètre, équations différentielles linéaires) du sujet CNC Mathématiques 1 MP 2017. Énoncés et corrigés dans le même PDF ; les corrigés sont rédigés par l'auteur du document et le corrigé officiel n'a pas été consulté.",
    statement: {
      href: "/documents/exercices/maths/analyse/cnc-maths1-mp-2017.pdf",
      fileName: "cnc-maths1-mp-2017.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/cnc-maths1-mp-2017.pdf",
      fileName: "cnc-maths1-mp-2017.pdf",
    },
  },
  {
    id: "maths-analyse-ccinp-annales-extraits",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title:
      "Préparation CCINP MP Analyse — 9 extraits authentiques d'annales et corrections détaillées",
    competition: "CCINP",
    years: [2019, 2024, 2025, 2026],
    filiere: "MP",
    description:
      "Neuf extraits de sujets officiels CCINP MP (sessions 2019, 2024, 2025 et 2026) couvrant cinq chapitres : suites et séries de fonctions, séries entières, intégrales généralisées, intégrales à paramètre, équations différentielles linéaires. Énoncés reproduits depuis les sujets officiels ; corrections, analyses et rédactions originales, le CCINP ne publiant pas de corrigé. Énoncés et corrections dans le même PDF.",
    statement: {
      href: "/documents/exercices/maths/analyse/ccinp-analyse-neuf-extraits-annales.pdf",
      fileName: "ccinp-analyse-neuf-extraits-annales.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/ccinp-analyse-neuf-extraits-annales.pdf",
      fileName: "ccinp-analyse-neuf-extraits-annales.pdf",
    },
  },
  {
    id: "maths-algebre-ccinp-recueil-espaces-euclidiens",
    subject: "maths",
    category: "Algèbre",
    part: "Algèbre",
    title:
      "Recueil CCINP MP — Espaces euclidiens et préhilbertiens (chapitre 1)",
    competition: "CCINP",
    competitions: ["CCINP"],
    years: [2020, 2022, 2023, 2024, 2025],
    filiere: "MP",
    chapter: "Espaces euclidiens et préhilbertiens",
    description:
      "Chapitre 1 du recueil d'entraînement CCINP MP : 17 exercices progressifs (niveaux 1 à 4) sur le produit scalaire, la norme, l'orthogonalité, Gram–Schmidt, la projection, la distance, l'adjoint, les isométries et le théorème spectral, avec rappels de cours et corrigés rédigés. Les énoncés proviennent de sujets officiels CCINP des sessions 2020 à 2025 et d'exercices originaux explicitement signalés comme tels ; les corrigés sont ceux de l'auteur du recueil, pas des corrigés officiels. Plusieurs exercices de la banque orale CCINP sont repris à l'identique dans d'autres fiches du catalogue : le doublon est signalé, aucun contenu n'est supprimé.",
    statementNote: "Énoncés + rappels + corrigés",
    statement: {
      href: "/documents/exercices/maths/algebre/recueil-algebre-espaces-euclidiens-ccinp-mp.pdf",
      fileName: "recueil-algebre-espaces-euclidiens-ccinp-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/algebre/recueil-algebre-espaces-euclidiens-ccinp-mp.pdf",
      fileName: "recueil-algebre-espaces-euclidiens-ccinp-mp.pdf",
    },
  },
  {
    id: "maths-algebre-ccinp-recueil-reduction-positivite",
    subject: "maths",
    category: "Algèbre",
    part: "Algèbre",
    title:
      "Recueil CCINP MP — Réduction des endomorphismes et positivité (problèmes 1 et 2)",
    competition: "CCINP",
    competitions: ["CCINP"],
    years: [2022, 2025],
    filiere: "MP",
    chapter: "Réduction des endomorphismes",
    description:
      "Problèmes de synthèse 1 et 2 du recueil : exponentielle d'une matrice symétrique (CCINP 2022, questions Q8–Q10 et Q14) et matrices de rang 1 (CCINP 2025, partie II, Q19–Q22 et Q25 ; partie B issue du CCINP 2022, Q12–Q13). Le problème 2 reste dans une seule fiche : sa partie A mobilise la réduction des endomorphismes (rang, trace, polynôme caractéristique, diagonalisabilité) et sa partie B la positivité dans les espaces euclidiens (formes quadratiques, stabilité de l'ensemble des matrices symétriques positives). Corrigés rédigés par l'auteur du recueil, non officiels. Des recoupements partiels avec le recueil de réduction (CCINP 2023 Maths 2 et 2024 Maths 2) sont signalés sans suppression.",
    statementNote: "Énoncés + corrigés rédigés",
    statement: {
      href: "/documents/exercices/maths/algebre/recueil-algebre-espaces-euclidiens-ccinp-mp.pdf",
      fileName: "recueil-algebre-espaces-euclidiens-ccinp-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/algebre/recueil-algebre-espaces-euclidiens-ccinp-mp.pdf",
      fileName: "recueil-algebre-espaces-euclidiens-ccinp-mp.pdf",
    },
  },
  {
    id: "maths-algebre-reduction-endomorphismes-ccinp-cnc",
    subject: "maths",
    category: "Algèbre",
    part: "Algèbre",
    title:
      "Réduction des endomorphismes — 15 exercices et extraits CNC / CCINP corrigés",
    competition: "CCINP",
    competitions: ["CCINP", "CNC"],
    years: [2022, 2023, 2024],
    filiere: "MP",
    chapter: "Réduction des endomorphismes",
    description:
      "Recueil de 15 exercices et extraits classés par difficulté, complétés par deux exercices d'entraînement originaux : diagonalisation et puissances, polynôme annulateur, lemme des noyaux, Cayley–Hamilton, projecteurs spectraux, endomorphismes cycliques et nilpotents, blocs de Jordan. Énoncés authentiques CNC (2022, 2024) et CCINP (2023, 2024), reproduits avec référence ; corrigés rédigés au niveau MP/MP*, non officiels. Certains énoncés recoupent le recueil d'algèbre CCINP (problème CCINP 2023 Maths 2, exercice CCINP 2024 Maths 2) : doublons signalés, contenu conservé.",
    statementNote: "Énoncés + corrigés rédigés",
    statement: {
      href: "/documents/exercices/maths/algebre/reduction-endomorphismes-ccinp-cnc-mp.pdf",
      fileName: "reduction-endomorphismes-ccinp-cnc-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/algebre/reduction-endomorphismes-ccinp-cnc-mp.pdf",
      fileName: "reduction-endomorphismes-ccinp-cnc-mp.pdf",
    },
  },
  {
    id: "maths-algebre-espaces-euclidiens-recueil-cpge",
    subject: "maths",
    category: "Algèbre",
    part: "Algèbre",
    title:
      "Espaces euclidiens — recueil CPGE MP/MP* (18 exercices et problèmes corrigés)",
    competition: "CCINP",
    competitions: ["CCINP", "CNC"],
    years: [2014, 2016, 2018, 2019, 2022],
    filiere: "MP",
    chapter: "Espaces euclidiens",
    description:
      "Recueil de 18 exercices et problèmes sur les espaces euclidiens : orthogonaux emboîtés, Cauchy–Schwarz, produit scalaire de Frobenius, Gram–Schmidt, projection et distance, quotient de Rayleigh, groupe orthogonal, déterminant de Gram, racine carrée symétrique, décomposition polaire et inégalité de Hadamard. Quatorze énoncés sont des extraits authentiques CNC et CCINP (2014–2022) ; les autres ont été rédigés pour le recueil. Tous les corrigés sont rédigés et vérifiés par l'auteur, non officiels. Des extraits CCINP 2018 recoupent le recueil d'espaces préhilbertiens : recoupement signalé, aucune suppression.",
    statementNote: "Énoncés + corrigés rédigés",
    statement: {
      href: "/documents/exercices/maths/algebre/espaces-euclidiens-recueil-cpge-mp.pdf",
      fileName: "espaces-euclidiens-recueil-cpge-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/algebre/espaces-euclidiens-recueil-cpge-mp.pdf",
      fileName: "espaces-euclidiens-recueil-cpge-mp.pdf",
    },
  },
  {
    id: "maths-algebre-espaces-prehilbertiens-reels-ccinp",
    subject: "maths",
    category: "Algèbre",
    part: "Algèbre",
    title:
      "Espaces préhilbertiens réels — 8 sujets et extraits CCINP corrigés",
    competition: "CCINP",
    competitions: ["CCINP"],
    filiere: "MP",
    chapter: "Espaces préhilbertiens réels",
    description:
      "Huit sujets et extraits authentiques CCINP MP (sessions 2018 à 2026) sur les produits scalaires, Cauchy–Schwarz, l'orthogonalité en dimension finie et infinie, Gram–Schmidt, les projections, l'adjoint et les endomorphismes normaux, avec des approfondissements sur les polynômes de Legendre, Tchebychev et Laguerre. Le dossier comprend rappels méthodologiques, énoncés, corrigés détaillés de professeur et fiches de synthèse. Corrigés indépendants, non officiels. Les extraits CCINP 2018 recoupent le recueil d'espaces euclidiens : recoupement signalé, contenu conservé.",
    statementNote: "Énoncés + corrigés rédigés",
    statement: {
      href: "/documents/exercices/maths/algebre/espaces-prehilbertiens-reels-ccinp-mp.pdf",
      fileName: "espaces-prehilbertiens-reels-ccinp-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/algebre/espaces-prehilbertiens-reels-ccinp-mp.pdf",
      fileName: "espaces-prehilbertiens-reels-ccinp-mp.pdf",
    },
  },
  {
    id: "maths-algebre-projecteurs-symetries-ccinp",
    subject: "maths",
    category: "Algèbre",
    part: "Algèbre",
    title:
      "Algèbre linéaire — projecteurs, symétries et sous-espaces stables (extrait type CCINP)",
    competition: "CCINP",
    competitions: ["CCINP"],
    filiere: "MP",
    chapter: "Algèbre linéaire — projecteurs et symétries",
    description:
      "Extrait type CCINP MP composé de trois exercices (projecteurs qui commutent, projecteur explicite dans R³, symétrie explicite) et d'un problème sur les sous-espaces stables et la décomposition en somme directe. Sujet de synthèse reconstitué, non extrait d'une annale officielle ; énoncé et corrigé intégral dans le même PDF. Les corrigés sont ceux de l'auteur.",
    statementNote: "Énoncés + corrigés rédigés",
    statement: {
      href: "/documents/exercices/maths/algebre/algebre-lineaire-projecteurs-symetries-ccinp.pdf",
      fileName: "algebre-lineaire-projecteurs-symetries-ccinp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/algebre/algebre-lineaire-projecteurs-symetries-ccinp.pdf",
      fileName: "algebre-lineaire-projecteurs-symetries-ccinp.pdf",
    },
  },
  {
    id: "maths-analyse-series-entieres-ccinp",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title:
      "Séries entières — exercice d'arctangente lacunaire (type CCINP MP)",
    competition: "CCINP",
    competitions: ["CCINP"],
    filiere: "MP",
    chapter: "Séries entières",
    description:
      "Exercice type CCINP MP sur la série entière lacunaire de terme général (−1)^n x^(2n+1)/(2n+1) : rayon et domaine de convergence, convergence normale et uniforme, continuité sur [−1, 1], dérivation terme à terme et calcul de la somme, avec la valeur π/4 en 1. Énoncé et corrigé détaillé de niveau professeur dans le même PDF. Synthèse type CCINP reconstituée, non extraite d'une annale officielle.",
    statementNote: "Énoncé + corrigé détaillé",
    statement: {
      href: "/documents/exercices/maths/analyse/analyse-series-fonctions-integrales-ccinp.pdf",
      fileName: "analyse-series-fonctions-integrales-ccinp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/analyse-series-fonctions-integrales-ccinp.pdf",
      fileName: "analyse-series-fonctions-integrales-ccinp.pdf",
    },
  },
  {
    id: "maths-analyse-suites-series-fonctions-ccinp",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title:
      "Suites et séries de fonctions — convergence simple et uniforme (type CCINP MP)",
    competition: "CCINP",
    competitions: ["CCINP"],
    filiere: "MP",
    chapter: "Suites et séries de fonctions",
    description:
      "Exercice type CCINP MP sur la suite de fonctions f_n(x) = nx/(1 + n²x²) sur [0, 1] : convergence simple, recherche de convergence uniforme, maximum de la fonction et limite de l'intégrale. Énoncé et corrigé détaillé de niveau professeur dans le même PDF. Synthèse type CCINP reconstituée, non extraite d'une annale officielle.",
    statementNote: "Énoncé + corrigé détaillé",
    statement: {
      href: "/documents/exercices/maths/analyse/analyse-series-fonctions-integrales-ccinp.pdf",
      fileName: "analyse-series-fonctions-integrales-ccinp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/analyse-series-fonctions-integrales-ccinp.pdf",
      fileName: "analyse-series-fonctions-integrales-ccinp.pdf",
    },
  },
  {
    id: "maths-analyse-integrales-generalisees-parametre-ccinp",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title:
      "Intégrales généralisées et à paramètre — Frullani et convergence (type CCINP MP)",
    competition: "CCINP",
    competitions: ["CCINP"],
    filiere: "MP",
    chapter: "Intégrales généralisées et à paramètre",
    description:
      "Exercices type CCINP MP sur la nature d'intégrales généralisées (1/(1+t³), 1/√(t(1−t)), cos t/t) et sur l'intégrale de Frullani F(x) = ∫(e^(−t) − e^(−xt))/t dt, avec étude de continuité, dérivabilité et calcul de F(x) = ln x. Énoncés et corrigés détaillés de niveau professeur dans le même PDF. Synthèse type CCINP reconstituée, non extraite d'une annale officielle.",
    statementNote: "Énoncés + corrigés détaillés",
    statement: {
      href: "/documents/exercices/maths/analyse/analyse-series-fonctions-integrales-ccinp.pdf",
      fileName: "analyse-series-fonctions-integrales-ccinp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/analyse-series-fonctions-integrales-ccinp.pdf",
      fileName: "analyse-series-fonctions-integrales-ccinp.pdf",
    },
  },
  {
    id: "maths-analyse-equations-differentielles-lineaires-ccinp",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title:
      "Équations différentielles linéaires — solution développable en série entière (type CCINP MP)",
    competition: "CCINP",
    competitions: ["CCINP"],
    filiere: "MP",
    chapter: "Équations différentielles linéaires",
    description:
      "Exercice type CCINP MP sur l'équation y'' + y = 0 avec y(0) = 1 et y'(0) = 0 : recherche d'une solution développable en série entière, relation de récurrence, rayon de convergence, somme et lien avec les développements de cosinus et sinus. Énoncé et corrigé détaillé de niveau professeur dans le même PDF. Synthèse type CCINP reconstituée, non extraite d'une annale officielle.",
    statementNote: "Énoncé + corrigé détaillé",
    statement: {
      href: "/documents/exercices/maths/analyse/analyse-series-fonctions-integrales-ccinp.pdf",
      fileName: "analyse-series-fonctions-integrales-ccinp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/analyse-series-fonctions-integrales-ccinp.pdf",
      fileName: "analyse-series-fonctions-integrales-ccinp.pdf",
    },
  },
  {
    id: "maths-algebre-hyperplans-differences-finies-ccinp",
    subject: "maths",
    category: "Algèbre",
    part: "Algèbre",
    title:
      "Algèbre linéaire — projecteurs, hyperplans et différences finies (sujet CCINP type)",
    competition: "CCINP",
    competitions: ["CCINP"],
    filiere: "MP",
    chapter: "Algèbre linéaire — hyperplans et différences finies",
    description:
      "Sujet type CCINP MP en deux exercices et un problème : matrices circulantes et projecteurs, intersection d'hyperplans de R⁴, puis opérateur de différences finies en trois parties. Énoncé complet et corrigé entièrement détaillé dans le même PDF. Sujet reconstitué, non extrait d'une annale officielle ; corrections de l'auteur.",
    statementNote: "Énoncé + corrigé détaillé",
    statement: {
      href: "/documents/exercices/maths/algebre/algebre-lineaire-hyperplans-differences-finies-ccinp.pdf",
      fileName: "algebre-lineaire-hyperplans-differences-finies-ccinp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/algebre/algebre-lineaire-hyperplans-differences-finies-ccinp.pdf",
      fileName: "algebre-lineaire-hyperplans-differences-finies-ccinp.pdf",
    },
  },
  {
    id: "physique-optique-modele-scalaire-ondes-lumineuses",
    subject: "physique",
    category: "06 Modèle scalaire des ondes lumineuses",
    part: "Optique",
    title:
      "Modèle scalaire des ondes lumineuses — 22 extraits CCP / CCINP corrigés",
    competition: "CCINP",
    competitions: ["CCINP", "CCP"],
    filiere: "MP",
    description:
      "Vingt-deux extraits authentifiés de CCP et CCINP MP (sessions 2000 à 2026) sur le modèle scalaire : phase et chemin optique, fronts d'onde, spectres et trains d'onde, Malus–Dupin, ondes sphériques, cohérence et mesures interférométriques. Énoncés reformulés avec fidélité, corrections détaillées et contrôles indépendants ; document pédagogique non officiel, sans validation du concours ni relecture humaine externe. Aucun corrigé officiel intégral n'a été retrouvé : les solutions sont des reconstructions originales.",
    statementNote: "Énoncés reformulés + corrections",
    statement: {
      href: "/documents/exercices/physique/optique/modele-scalaire-ondes-lumineuses-ccp-ccinp.pdf",
      fileName: "modele-scalaire-ondes-lumineuses-ccp-ccinp.pdf",
    },
    correction: {
      href: "/documents/exercices/physique/optique/modele-scalaire-ondes-lumineuses-ccp-ccinp.pdf",
      fileName: "modele-scalaire-ondes-lumineuses-ccp-ccinp.pdf",
    },
  },
  {
    id: "physique-mecanique-contact-solides-frottement",
    subject: "physique",
    category: "03 Frottement solide",
    part: "Mécanique",
    title:
      "Contact entre solides — lois de Coulomb et frottement (CCINP MP 2020–2021)",
    competition: "CCINP",
    competitions: ["CCINP"],
    years: [2020, 2021],
    filiere: "MP",
    description:
      "Trois exercices extraits d'épreuves écrites CCINP MP (sessions 2020 et 2021) sur les lois d'Amontons–Coulomb, la distinction adhérence/glissement, le frottement dynamique avec fil et poulie, l'angle de frottement et le moment cinétique d'un contact étendu. Énoncés et numéros de questions vérifiés sur les PDF officiels ; corrigés personnels de l'auteur, non publiés par le jury.",
    statementNote: "Énoncés + corrigés rédigés",
    statement: {
      href: "/documents/exercices/physique/mecanique/contact-solides-frottement-ccinp-mp.pdf",
      fileName: "contact-solides-frottement-ccinp-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/physique/mecanique/contact-solides-frottement-ccinp-mp.pdf",
      fileName: "contact-solides-frottement-ccinp-mp.pdf",
    },
  },
  {
    id: "physique-signaux-signaux-periodiques-filtrage",
    subject: "physique",
    category: "04 Signaux périodiques et filtrage",
    part: "Signaux et électronique",
    title:
      "Signaux périodiques et filtrage — analyse harmonique 2020 et radar 2025 (hors périodique strict)",
    competition: "CCINP",
    competitions: ["CCINP"],
    years: [2020, 2025],
    filiere: "MP",
    description:
      "Dossier CCINP MP sur les signaux périodiques : analyse harmonique du sujet 2020 (partie IV.2, série de Fourier, valeur moyenne, valeur efficace, spectre) et étude de l'impulsion radar du sujet 2025 (partie II.1). Le sujet 2025 porte sur un signal non périodique : il est classé ici pour la compétence « largeur spectrale / durée caractéristique », avec la mention explicite « hors périodique strict ». Énoncés reproduits depuis les sujets officiels ; corrections de l'auteur, non officielles.",
    statementNote: "Énoncés + corrections",
    statement: {
      href: "/documents/exercices/physique/signaux/signaux-periodiques-filtrage-ccinp-mp.pdf",
      fileName: "signaux-periodiques-filtrage-ccinp-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/physique/signaux/signaux-periodiques-filtrage-ccinp-mp.pdf",
      fileName: "signaux-periodiques-filtrage-ccinp-mp.pdf",
    },
  },
  {
    id: "physique-optique-interferences-n-ondes-reseau-talbot",
    subject: "physique",
    category: "10 Interférences à N ondes",
    part: "Optique",
    title:
      "Interférences à N ondes — réseau de diffraction et effet Talbot (CCINP MP 2024)",
    competition: "CCINP",
    competitions: ["CCINP"],
    year: 2024,
    filiere: "MP",
    description:
      "Extrait du sujet CCINP MP 2024 (Physique, partie III) sur la diffraction par un réseau et l'effet Talbot. Le signal périodique y est spatial : l'analyse de Fourier est transposée du domaine temporel au domaine spatial, ce qui justifie le classement en interférences à N ondes. Énoncé reproduit depuis le sujet officiel ; correction de l'auteur, non officielle.",
    statementNote: "Énoncé + correction",
    statement: {
      href: "/documents/exercices/physique/signaux/signaux-periodiques-filtrage-ccinp-mp.pdf",
      fileName: "signaux-periodiques-filtrage-ccinp-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/physique/signaux/signaux-periodiques-filtrage-ccinp-mp.pdf",
      fileName: "signaux-periodiques-filtrage-ccinp-mp.pdf",
    },
  },
  {
    id: "physique-mecanique-referentiels-non-galileens",
    subject: "physique",
    category: "02 Dynamique en référentiel non galiléen",
    part: "Mécanique",
    title:
      "Référentiels non galiléens — annales CCINP MP 2021–2022 et problème Hyperion",
    competition: "CCINP",
    competitions: ["CCINP"],
    years: [2021, 2022],
    filiere: "MP",
    description:
      "Dossier sur les référentiels non galiléens : deux extraits d'annales CCINP MP (Physique-Chimie 2022, partie I, Q1–Q3 sur la préparation des cosmonautes ; Physique 2021, partie V.1, Q22–Q25 sur le stabilisateur d'image) et un problème original « Station à gravité artificielle Hyperion ». Les énoncés sont dans un PDF séparé, les corrections pédagogiques dans un second PDF ; ce ne sont pas des corrigés officiels du concours.",
    statementNote: "Énoncés + corrigés séparés",
    statement: {
      href: "/documents/exercices/physique/mecanique/referentiels-non-galileens-enonces-ccinp-mp.pdf",
      fileName: "referentiels-non-galileens-enonces-ccinp-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/physique/mecanique/referentiels-non-galileens-corriges-ccinp-mp.pdf",
      fileName: "referentiels-non-galileens-corriges-ccinp-mp.pdf",
    },
  },
  {
    id: "maths-analyse-probabilites-moments-variable-aleatoire",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title:
      "Recueil CCINP MP — Moments d'une variable aléatoire (espérance, variance, covariance, fonctions génératrices, concentration)",
    competition: "CCINP",
    competitions: ["CCINP"],
    years: [2017, 2020, 2022, 2024, 2026],
    filiere: "MP",
    chapter: "Moments d'une variable aléatoire",
    description:
      "Quatorze exercices et problèmes sur les moments d'une variable aléatoire : espérance, variance, covariance, fonctions génératrices, inégalités de concentration. Énoncés authentiques issus du CCINP (écrits MP 2020, 2024, 2026 ; banque orale MP-MPI), du CNC Maroc (MP 2017), de Mines-Ponts (MP 2024) et de Centrale-Supélec (MP 2022). Toutes les corrections sont fournies et tracées. Énoncés reproduits d'après les sujets officiels ; corrections rédigées par l'auteur du recueil (non officielles).",
    statementNote: "Énoncés + corrigés détaillés",
    statement: {
      href: "/documents/exercices/maths/analyse/recueil-probabilites-moments-variable-aleatoire-ccinp-mp.pdf",
      fileName: "recueil-probabilites-moments-variable-aleatoire-ccinp-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/recueil-probabilites-moments-variable-aleatoire-ccinp-mp.pdf",
      fileName: "recueil-probabilites-moments-variable-aleatoire-ccinp-mp.pdf",
    },
  },
  {
    id: "maths-analyse-topologie-espaces-vectoriels-normes",
    subject: "maths",
    category: "Analyse",
    part: "Analyse",
    title:
      "Topologie des espaces vectoriels normés — 10 exercices authentiques CCINP/CCP corrigés",
    competition: "CCINP",
    competitions: ["CCINP", "CCP"],
    years: [2001, 2003, 2012, 2020, 2022],
    filiere: "MP",
    chapter: "Topologie des espaces vectoriels normés",
    description:
      "Dix exercices authentiques issus de la banque orale CCINP (MP/MPI) et des sujets CCINP (2001, 2003, 2012, 2020, 2022) sur la topologie des espaces vectoriels normés : normes et normes équivalentes, ouverts/fermés, adhérence, continuité linéaire, compacité, dimension finie, connexité. Énoncés reproduits d'après les sujets officiels ; corrections intégrales et commentées selon une méthode en 7 étapes. Rédaction : professeur de mathématiques en CPGE MP/MP* ; conforme au programme officiel CPGE MP/MP* 2026-2027.",
    statementNote: "Énoncés + corrigés intégraux",
    statement: {
      href: "/documents/exercices/maths/analyse/topologie-espaces-vectoriels-normes-ccinp-ccp-mp.pdf",
      fileName: "topologie-espaces-vectoriels-normes-ccinp-ccp-mp.pdf",
    },
    correction: {
      href: "/documents/exercices/maths/analyse/topologie-espaces-vectoriels-normes-ccinp-ccp-mp.pdf",
      fileName: "topologie-espaces-vectoriels-normes-ccinp-ccp-mp.pdf",
    },
  },
];

export const hasPublishedExercises = exercises.length > 0;
