import { physiqueCourses } from "@/data/physique-courses";

/**
 * Catalogue des exercices.
 *
 * Règle éditoriale : aucun exercice n'est déclaré ici tant qu'un énoncé réel
 * n'est pas présent dans `public/documents/exercices/`. Aucune correction n'est
 * annoncée si le fichier correspondant n'existe pas.
 *
 * Pour publier un exercice : ajouter le PDF dans `public/documents/exercices/`
 * puis un objet `Exercise` dans le tableau `exercises` ci-dessous.
 */

export const exerciseCompetitions = ["CNC", "CCINP", "CCP"] as const;
export type ExerciseCompetition = (typeof exerciseCompetitions)[number];

export type ExerciseSubject = "maths" | "physique";
export type MathCategory = "Analyse" | "Algèbre";
export type ExerciseFiliere = "MP" | "MP*";

/** Chapitres de physique repris des 27 cours réellement présents sur le site. */
export type PhysicsChapter = (typeof physiqueCourses)[number]["title"];

export const physicsChapterTitles: PhysicsChapter[] = physiqueCourses.map(
  (course) => course.title,
);

export type ExercisePdf = {
  /** Chemin public, par exemple `/documents/exercices/maths/...pdf`. */
  href: string;
  fileName: string;
};

export type Exercise = {
  id: string;
  title: string;
  subject: ExerciseSubject;
  /** « Analyse » ou « Algèbre » pour les maths, chapitre de physique sinon. */
  category: MathCategory | PhysicsChapter;
  competition: ExerciseCompetition;
  year?: number;
  filiere?: ExerciseFiliere;
  /** Chapitre précis (utile surtout en mathématiques). */
  chapter?: string;
  statement: ExercisePdf;
  /** À ne renseigner que si un corrigé réel est disponible. */
  correction?: ExercisePdf;
  description?: string;
};

/**
 * Aucun énoncé n'est encore publié : le tableau reste vide volontairement.
 * L'interface affiche alors des états vides explicites, sans contenu fictif.
 *
 * Ce drapeau pilote l'indexation et le sitemap : la page reste accessible et
 * suivie, mais n'est ni indexée ni annoncée tant qu'aucun exercice réel
 * n'existe. Il bascule automatiquement dès qu'un exercice est ajouté.
 */
export const exercises: Exercise[] = [];

export const hasPublishedExercises = exercises.length > 0;
