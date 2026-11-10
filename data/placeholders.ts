import { physiqueCourses } from "@/data/physique-courses";

/**
 * Types et structures de données pour les chapitres de Mathématiques.
 * Nous introduisons deux catégories principales du programme MP :
 *   - Analyse
 *   - Algèbre
 *
 * Les chapitres réels ne sont pas fournis dans le dépôt ; nous créons
 * uniquement des placeholders marqués comme `fictional: true`. Chaque
 * placeholder possède la catégorie correspondante et aucun document
 * (PDF) n'est associé, ce qui entraîne l'affichage du badge « En préparation »
 * dans l'interface.
 */
export type MathCategory = "Analyse" | "Algèbre" | "Probabilités";

export const fictionLabel = "Exemple fictif";
export const courseLabel = "Cours";

export const contests = ["CCP"] as const;

export type Contest = (typeof contests)[number];
export type SubjectId = "maths" | "physique";

export type LibraryDocument = {
  id: string;
  title: string;
  contest: Contest | null;
  href?: string;
  fileName?: string;
};

export type LibraryChapter = {
  id: string;
  subject: SubjectId;
  /**
   * For Mathématiques chapters we now indicate the curriculum category.
   * It is either "Analyse" or "Algèbre". For Physique chapters the field is undefined.
   */
  category?: MathCategory;
  title: string;
  description: string;
  fictional: boolean;
  documents: LibraryDocument[];
};

const fictionalDescription = "Carte fictive pour la maquette. Elle ne décrit aucun chapitre de cours.";

// Example fictitious chapters (kept for backward compatibility – they are marked as fictional)
const fictionalChapters: LibraryChapter[] = [];

// Placeholder chapters for Mathématiques – official MP curriculum.
const mathsPlaceholders: LibraryChapter[] = [
  // Probabilités
  {
    id: "maths-probabilites-1",
    subject: "maths",
    category: "Probabilités",
    title: "Probabilités élémentaires",
    description: "Chapitre de probabilités (placeholder). Aucun document disponible pour le moment.",
    fictional: true,
    documents: [],
  },
  {
    id: "maths-probabilites-2",
    subject: "maths",
    category: "Probabilités",
    title: "Variables aléatoires",
    description: "Chapitre de probabilités (placeholder). Aucun document disponible pour le moment.",
    fictional: true,
    documents: [],
  },

  // Analyse
  {
    id: "maths-analyse-1",
    subject: "maths",
    category: "Analyse",
    title: "Suites numériques et séries",
    description: "Chapitre d'analyse (placeholder). Aucun document disponible pour le moment.",
    fictional: true,
    documents: [],
  },
  {
    id: "maths-analyse-2",
    subject: "maths",
    category: "Analyse",
    title: "Intégrales et primitives",
    description: "Chapitre d'analyse (placeholder). Aucun document disponible pour le moment.",
    fictional: true,
    documents: [],
  },
  // Algèbre
  {
    id: "maths-algebre-1",
    subject: "maths",
    category: "Algèbre",
    title: "Espaces vectoriels",
    description: "Chapitre d'algèbre (placeholder). Aucun document disponible pour le moment.",
    fictional: true,
    documents: [],
  },
  {
    id: "maths-algebre-2",
    subject: "maths",
    category: "Algèbre",
    title: "Formes quadratiques",
    description: "Chapitre d'algèbre (placeholder). Aucun document disponible pour le moment.",
    fictional: true,
    documents: [],
  },
];

// Physique chapters come from the actual PDF list.
const physiqueChapters: LibraryChapter[] = physiqueCourses.map((course) => ({
  id: course.fileName.replace(/\.pdf$/, ""),
  subject: "physique",
  title: course.title,
  description: `Fichier d'origine : ${course.fileName}. Ce cours n'est pas classé CCP.`,
  fictional: false,
  documents: [
    {
      id: course.fileName,
      title: course.title,
      contest: null,
      href: course.href,
      fileName: course.fileName,
    },
  ],
}));

export const chapters: LibraryChapter[] = [
  ...fictionalChapters,
  ...mathsPlaceholders,
  ...physiqueChapters,
];

export function getChaptersBySubject(subject: SubjectId) {
  return chapters.filter((chapter) => chapter.subject === subject);
}
