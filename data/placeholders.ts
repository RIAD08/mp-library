import { physiqueCourses } from "@/data/physique-courses";

/**
 * Types et structures de données pour les chapitres du site.
 * Les Mathématiques utilisent des catégories du programme MP :
 *   - Analyse
 *   - Algèbre
 *   - Probabilités
 *
 * Les chapitres Mathématiques actuellement intégrés pointent vers des
 * documents réels au format PDF.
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
   * It can be "Analyse", "Algèbre" or "Probabilités". For Physique chapters the field is undefined.
   */
  category?: MathCategory;
  title: string;
  description: string;
  fictional: boolean;
  documents: LibraryDocument[];
};

// Maths chapters backed by real PDF documents.
const mathsChapters: LibraryChapter[] = [
  // Algèbre PDF chapters (real documents)
  {
    id: "maths-algebre-red-endo",
    subject: "maths",
    category: "Algèbre",
    title: "Réduction des endomorphismes",
    description: "Cours d'Algèbre – Réduction des endomorphismes (CCP).",
    fictional: false,
    documents: [
      {
        id: "REDUCTION_DES_ENDOMORPHISME.pdf",
        title: "Réduction des endomorphismes",
        contest: "CCP",
        href: "/documents/maths/Alg%C3%A8bre/REDUCTION_DES_ENDOMORPHISME.pdf",
        fileName: "REDUCTION_DES_ENDOMORPHISME.pdf",
      },
    ],
  },
  {
    id: "maths-algebre-algebre-lineaire",
    subject: "maths",
    category: "Algèbre",
    title: "Algèbre linéaire",
    description: "Cours d'Algèbre – Algèbre linéaire (CCP).",
    fictional: false,
    documents: [
      {
        id: "Resume_-_Algebre_lineaire.pdf",
        title: "Algèbre linéaire",
        contest: "CCP",
        href: "/documents/maths/Alg%C3%A8bre/Resume_-_Algebre_lineaire.pdf",
        fileName: "Resume_-_Algebre_lineaire.pdf",
      },
    ],
  },
  // Analyse PDF chapters (real documents)
  {
    id: "maths-analyse-integrales-parametre",
    subject: "maths",
    category: "Analyse",
    title: "Intégrales à paramètre",
    description: "Cours d'Analyse – Intégrales à paramètre (CCP).",
    fictional: false,
    documents: [
      {
        id: "Résumé_-_Intégrales_à_paramètre.pdf",
        title: "Intégrales à paramètre",
        contest: "CCP",
        href: "/documents/maths/Analyse/R%C3%A9sum%C3%A9_-_Int%C3%A9grales_%C3%A0_param%C3%A8tre.pdf",
        fileName: "Résumé_-_Intégrales_à_paramètre.pdf",
      },
    ],
  },
  // Algèbre PDF chapters (real documents – reclassified)
  {
    id: "maths-algebre-espaces-prehilbertiens",
    subject: "maths",
    category: "Algèbre",
    title: "Espaces préhilbertiens réels",
    description: "Cours d'Algèbre – Espaces préhilbertiens réels (CCP).",
    fictional: false,
    documents: [
      {
        id: "RESUME_Espaces_préhilbertiens_réels.pdf",
        title: "Espaces préhilbertiens réels",
        contest: "CCP",
        href: "/documents/maths/Alg%C3%A8bre/RESUME_Espaces_pr%C3%A9hilbertiens_r%C3%A9els.pdf",
        fileName: "RESUME_Espaces_préhilbertiens_réels.pdf",
      },
    ],
  },
  {
    id: "maths-algebre-geometrie-euclidienne",
    subject: "maths",
    category: "Algèbre",
    title: "Géométrie euclidienne",
    description: "Cours d'Algèbre – Géométrie euclidienne (CCP).",
    fictional: false,
    documents: [
      {
        id: "RESUME_GEOMETRIE_EUCLIDIENNE.pdf",
        title: "Géométrie euclidienne",
        contest: "CCP",
        href: "/documents/maths/Alg%C3%A8bre/RESUME_GEOMETRIE_EUCLIDIENNE.pdf",
        fileName: "RESUME_GEOMETRIE_EUCLIDIENNE.pdf",
      },
    ],
  },
];

// Physique chapters come from the actual PDF list.
const physiqueChapters: LibraryChapter[] = physiqueCourses.map((course) => ({
  id: course.fileName.replace(/\.pdf$/i, ""),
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
  ...mathsChapters,
  ...physiqueChapters,
];

export function getChaptersBySubject(subject: SubjectId) {
  return chapters.filter((chapter) => chapter.subject === subject);
}
