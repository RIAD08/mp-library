import { physiqueCourses } from "@/data/physique-courses";

/**
 * Types et structures de données pour les chapitres du site.
 * Les Mathématiques sont organisées en deux catégories principales :
 *   - Analyse
 *   - Algèbre
 *
 * Les chapitres Mathématiques actuellement intégrés pointent vers des
 * documents réels au format PDF.
 */
export type MathCategory = "Analyse" | "Algèbre";

export const fictionLabel = "Exemple fictif";
export const courseLabel = "Cours";

export const contests = ["CCP"] as const;

export type Contest = (typeof contests)[number];
export type SubjectId = "maths" | "physique";
export type DocumentKind = "Cours" | "Résumé" | "Exercice" | "Correction";

export type LibraryDocument = {
  id: string;
  title: string;
  contest: Contest | null;
  href?: string;
  fileName?: string;
  /** Nature réelle du document, vérifiée dans le PDF. */
  kind?: DocumentKind;
};

export type LibraryChapter = {
  id: string;
  subject: SubjectId;
  /**
   * Catégorie de programme pour les chapitres de Mathématiques :
   * "Analyse" ou "Algèbre". Le champ reste indéfini pour la Physique.
   */
  category?: MathCategory;
  title: string;
  description: string;
  fictional: boolean;
  /** Nature dominante des documents du chapitre. */
  kind?: DocumentKind;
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
    description:
      "Fiche de révision rigoureuse sur la réduction des endomorphismes (CPGE MP).",
    fictional: false,
    kind: "Résumé",
    // Le PDF indique « Préparation CNC & CCINP » : aucun badge CCP n'est revendiqué.
    documents: [
      {
        id: "REDUCTION_DES_ENDOMORPHISME.pdf",
        title: "Réduction des endomorphismes",
        contest: null,
        href: "/documents/maths/Alg%C3%A8bre/REDUCTION_DES_ENDOMORPHISME.pdf",
        fileName: "REDUCTION_DES_ENDOMORPHISME.pdf",
        kind: "Résumé",
      },
    ],
  },
  {
    id: "maths-algebre-algebre-lineaire",
    subject: "maths",
    category: "Algèbre",
    title: "Algèbre linéaire",
    description:
      "Résumé de cours d'algèbre linéaire pour la filière MP.",
    fictional: false,
    kind: "Résumé",
    // Le PDF ne mentionne aucun concours : aucun badge n'est revendiqué.
    documents: [
      {
        id: "Resume_-_Algebre_lineaire.pdf",
        title: "Algèbre linéaire",
        contest: null,
        href: "/documents/maths/Alg%C3%A8bre/Resume_-_Algebre_lineaire.pdf",
        fileName: "Resume_-_Algebre_lineaire.pdf",
        kind: "Résumé",
      },
    ],
  },
  // Analyse PDF chapters (real documents)
  {
    id: "maths-analyse-integrales-parametre",
    subject: "maths",
    category: "Analyse",
    title: "Intégrales à paramètre",
    description:
      "Résumé de cours sur les intégrales à paramètre pour la filière MP.",
    fictional: false,
    kind: "Résumé",
    // Le PDF ne mentionne aucun concours : aucun badge n'est revendiqué.
    documents: [
      {
        id: "Résumé_-_Intégrales_à_paramètre.pdf",
        title: "Intégrales à paramètre",
        contest: null,
        href: "/documents/maths/Analyse/R%C3%A9sum%C3%A9_-_Int%C3%A9grales_%C3%A0_param%C3%A8tre.pdf",
        fileName: "Résumé_-_Intégrales_à_paramètre.pdf",
        kind: "Résumé",
      },
    ],
  },
  // Algèbre PDF chapters (real documents – reclassified)
  {
    id: "maths-algebre-espaces-prehilbertiens",
    subject: "maths",
    category: "Algèbre",
    title: "Espaces préhilbertiens réels",
    description:
      "Résumé structuré sur les espaces préhilbertiens réels (CPGE MP/MP*).",
    fictional: false,
    kind: "Résumé",
    // Le PDF indique « Préparation CCP/CCINP » : le badge CCP est donc attesté.
    documents: [
      {
        id: "RESUME_Espaces_préhilbertiens_réels.pdf",
        title: "Espaces préhilbertiens réels",
        contest: "CCP",
        href: "/documents/maths/Alg%C3%A8bre/RESUME_Espaces_pr%C3%A9hilbertiens_r%C3%A9els.pdf",
        fileName: "RESUME_Espaces_préhilbertiens_réels.pdf",
        kind: "Résumé",
      },
    ],
  },
  {
    id: "maths-algebre-geometrie-euclidienne",
    subject: "maths",
    category: "Algèbre",
    title: "Géométrie euclidienne",
    description:
      "Version condensée et corrigée de géométrie euclidienne (MP/MP*).",
    fictional: false,
    kind: "Résumé",
    // Le PDF cite « MP/MP*, CNC, CCINP » : aucun badge CCP n'est revendiqué.
    documents: [
      {
        id: "RESUME_GEOMETRIE_EUCLIDIENNE.pdf",
        title: "Géométrie euclidienne",
        contest: null,
        href: "/documents/maths/Alg%C3%A8bre/RESUME_GEOMETRIE_EUCLIDIENNE.pdf",
        fileName: "RESUME_GEOMETRIE_EUCLIDIENNE.pdf",
        kind: "Résumé",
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
  kind: "Cours",
  documents: [
    {
      id: course.fileName,
      title: course.title,
      contest: null,
      href: course.href,
      fileName: course.fileName,
      kind: "Cours",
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
