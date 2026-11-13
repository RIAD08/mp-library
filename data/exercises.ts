import { physiqueCourses, type PhysicsChapter } from "@/data/physique-courses";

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
 * Aucun énoncé n'est encore publié : le tableau reste vide volontairement.
 * L'interface affiche alors des états vides explicites, sans contenu fictif.
 *
 * Ce drapeau pilote l'indexation et le sitemap : la page reste accessible et
 * suivie, mais n'est ni indexée ni annoncée tant qu'aucun exercice réel
 * n'existe. Il bascule automatiquement dès qu'un exercice est ajouté.
 */
export const exercises: Exercise[] = [];

export const hasPublishedExercises = exercises.length > 0;
