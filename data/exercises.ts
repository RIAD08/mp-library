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
 */
export const exercises: Exercise[] = [];

export function countExercisesBySubject(items: Exercise[] = exercises) {
  return {
    total: items.length,
    maths: items.filter((item) => item.subject === "maths").length,
    physique: items.filter((item) => item.subject === "physique").length,
  };
}

export function countByMathCategory(
  category: MathCategory,
  items: Exercise[] = exercises,
) {
  return items.filter(
    (item) => item.subject === "maths" && item.category === category,
  ).length;
}
