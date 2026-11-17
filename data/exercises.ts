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

export type ExerciseFiliere = "MP" | "MP*";

/** Chapitres de physique alignés sur les 27 cours réellement publiés. */
export const physicsChapterTitles: PhysicsChapter[] = physiqueCourses.map(
  (course) => course.title,
);

export type ExercisePdf = {
  /** Chemin public, par exemple `/documents/exercices/maths/...pdf`. */
  href: string;
  fileName: string;
};

type ExerciseFields = {
  id: string;
  title: string;
  competition: ExerciseCompetition;
  year?: number;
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
};

export type PhysicsExercise = ExerciseFields & {
  subject: "physique";
  category: PhysicsChapter;
};

export type Exercise = MathsExercise | PhysicsExercise;
export type ExerciseSubject = Exercise["subject"];

/**
 * Exercices publiés : cinq documents d'analyse, tous présents dans
 * `public/documents/exercices/maths/analyse/`.
 *
 * Les PDF fournis sont des compilations (de 2 à 20 exercices par fichier) :
 * une entrée décrit donc un document avec son titre réel, et non un exercice
 * isolé. Le schéma ne permet pas de viser une page précise à l'intérieur d'un
 * PDF (`href` désigne le fichier entier) : aucune fiche ne prétend donc
 * extraire un exercice particulier. `correction` n'est renseigné que lorsqu'un
 * corrigé réel est fourni — fichier séparé, ou même PDF lorsque les corrigés
 * y figurent. Les mentions « type CCINP » ou « niveau CCINP » signalent des
 * exercices d'entraînement qui ne sont pas des annales officielles.
 *
 * Ce drapeau pilote l'indexation et le sitemap : la page reste accessible et
 * suivie, et devient indexable dès qu'un exercice réel existe.
 */
export const exercises: Exercise[] = [
  {
    id: "maths-analyse-ccinp-suites-series-fonctions",
    subject: "maths",
    category: "Analyse",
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
    title:
      "Préparation CCINP MP Analyse — 9 extraits authentiques d'annales et corrections détaillées",
    competition: "CCINP",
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
];

export const hasPublishedExercises = exercises.length > 0;
