import { mathsEssentials } from "./maths-essentials.ts";
import { physiqueCourses } from "./physique-courses.ts";
import { physiqueResumes } from "./physique-resumes.ts";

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

export const contests = [
  {
    id: "CNC",
    label: "CNC",
    fullLabel: "Concours National Commun (Maroc)",
    href: "/exercices",
    description:
      "Extraits et ressources CNC disponibles dans la banque d'exercices, selon les documents publiés.",
  },
  {
    id: "CCINP",
    label: "CCINP",
    fullLabel: "Concours Commun INP (France)",
    href: "/exercices",
    description:
      "Extraits et ressources CCINP disponibles dans la banque d'exercices, selon les documents publiés.",
  },
  {
    id: "CCP",
    label: "CCP",
    fullLabel: "Concours Communs Polytechniques (France)",
    href: "/ccp-enonces-corriges",
    description:
      "Section dédiée avec énoncés officiels (liens CCINP) et corrigés originaux MP Library publiés lorsque vérifiés.",
  },
] as const;

export type Contest = (typeof contests)[number]["id"];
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
  // Analyse PDF chapters (real documents), in the pedagogical order of the MP
  // programme: intégrales généralisées, intégrales à paramètre, séries
  // entières, équations différentielles linéaires.
  {
    id: "maths-analyse-integrales-generalisees",
    subject: "maths",
    category: "Analyse",
    title: "Intégrales généralisées",
    description:
      "Fiche de cours complète sur les intégrales généralisées : convergence, critères de comparaison et fonctions intégrables (CPGE MP).",
    fictional: false,
    kind: "Résumé",
    // Le PDF ne mentionne aucun concours : aucun badge n'est revendiqué.
    documents: [
      {
        id: "RESUME_Integrales_generalisees.pdf",
        title: "Intégrales généralisées",
        contest: null,
        href: "/documents/maths/Analyse/RESUME_Integrales_generalisees.pdf",
        fileName: "RESUME_Integrales_generalisees.pdf",
        kind: "Résumé",
      },
    ],
  },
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
  {
    id: "maths-analyse-series-entieres",
    subject: "maths",
    category: "Analyse",
    title: "Séries entières",
    description:
      "Résumé détaillé sur les séries entières : rayon de convergence, régularité de la somme et développements en série entière (CPGE MP).",
    fictional: false,
    kind: "Résumé",
    // Le PDF ne mentionne aucun concours : aucun badge n'est revendiqué.
    documents: [
      {
        id: "RESUME_Series_entieres.pdf",
        title: "Séries entières",
        contest: null,
        href: "/documents/maths/Analyse/RESUME_Series_entieres.pdf",
        fileName: "RESUME_Series_entieres.pdf",
        kind: "Résumé",
      },
    ],
  },
  {
    id: "maths-analyse-suites-series-fonctions",
    subject: "maths",
    category: "Analyse",
    title: "Suites et séries de fonctions",
    description:
      "Fiche de synthèse sur les suites et séries de fonctions : convergences simple, uniforme et normale, continuité, dérivation et intégration terme à terme (MP).",
    fictional: false,
    kind: "Résumé",
    // Le PDF ne mentionne aucun concours : aucun badge n'est revendiqué.
    documents: [
      {
        id: "RESUME_Suites_et_series_de_fonctions.pdf",
        title: "Suites et séries de fonctions",
        contest: null,
        href: "/documents/maths/Analyse/RESUME_Suites_et_series_de_fonctions.pdf",
        fileName: "RESUME_Suites_et_series_de_fonctions.pdf",
        kind: "Résumé",
      },
    ],
  },
  {
    id: "maths-analyse-equations-differentielles",
    subject: "maths",
    category: "Analyse",
    title: "Équations différentielles linéaires",
    description:
      "Fiche de révision sur les équations différentielles linéaires : ordre 1 et 2, systèmes, Cauchy–Lipschitz et variation des constantes (Analyse MP).",
    fictional: false,
    kind: "Résumé",
    // Le PDF cite « CNC/CCINP 2027 » ; le site ne délivre un badge que pour
    // CCP, donc aucun badge n'est revendiqué ici.
    documents: [
      {
        id: "RESUME_Equations_differentielles_lineaires.pdf",
        title: "Équations différentielles linéaires",
        contest: null,
        href: "/documents/maths/Analyse/RESUME_Equations_differentielles_lineaires.pdf",
        fileName: "RESUME_Equations_differentielles_lineaires.pdf",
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
  {
    id: "maths-analyse-topologie-evn",
    subject: "maths",
    category: "Analyse",
    title: "Topologie des espaces vectoriels normés",
    description:
      "Résumé de cours et méthodes de concours sur la topologie des espaces vectoriels normés (CPGE MP/MP*). Source : Mickaël Prost, Topologie d'un espace vectoriel normé, chapitre 12, cours de Mathématiques MP, Lycée Louis-le-Grand, 2025-2026 (19 pages). Édition 2026-2027.",
    fictional: false,
    kind: "Résumé",
    documents: [
      {
        id: "RESUME_Topologie_MP.pdf",
        title: "Topologie des espaces vectoriels normés",
        contest: null,
        href: "/documents/maths/Analyse/RESUME_Topologie_MP.pdf",
        fileName: "RESUME_Topologie_MP.pdf",
        kind: "Résumé",
      },
    ],
  },
  {
    id: "maths-analyse-moments-variable-aleatoire",
    subject: "maths",
    category: "Analyse",
    title: "Moments d'une variable aléatoire",
    description:
      "Résumé rigoureux de cours sur les moments d'une variable aléatoire (CPGE MP/MP*). Chapitre 11 : espérance, variance, covariance, fonctions génératrices, inégalités de concentration.",
    fictional: false,
    kind: "Résumé",
    documents: [
      {
        id: "RESUME_Moments_variable_aleatoire.pdf",
        title: "Moments d'une variable aléatoire",
        contest: null,
        href: "/documents/maths/Analyse/RESUME_Moments_variable_aleatoire.pdf",
        fileName: "RESUME_Moments_variable_aleatoire.pdf",
        kind: "Résumé",
      },
    ],
  },
  {
    id: "maths-analyse-fondements-probabilites",
    subject: "maths",
    category: "Analyse",
    title: "Fondements des probabilités",
    description:
      "Cours de révision sur les fondements des probabilités (CPGE MP/MP*). Chapitre 10 : dénombrement, espaces probabilisés, conditionnement et indépendance, variables aléatoires discrètes, lois usuelles. Source : chapitre 10 de Mickaël Prost, Lycée Louis-le-Grand, 2025-2026.",
    fictional: false,
    kind: "Résumé",
    documents: [
      {
        id: "RESUME_Fondements_probabilites.pdf",
        title: "Fondements des probabilités",
        contest: null,
        href: "/documents/maths/Analyse/RESUME_Fondements_probabilites.pdf",
        fileName: "RESUME_Fondements_probabilites.pdf",
        kind: "Résumé",
      },
    ],
  },
  {
    id: "maths-algebre-structures-algebriques",
    subject: "maths",
    category: "Algèbre",
    title: "Structures algébriques et arithmétique",
    description:
      "Édition condensée du cours de Mickaël Prost (Lycée Louis-le-Grand, 2025-2026) sur les structures algébriques et l'arithmétique (CPGE MP/MP*). Chapitre 19.",
    fictional: false,
    kind: "Résumé",
    documents: [
      {
        id: "RESUME_Structures_algebriques.pdf",
        title: "Structures algébriques et arithmétique",
        contest: null,
        href: "/documents/maths/Alg%C3%A8bre/RESUME_Structures_algebriques.pdf",
        fileName: "RESUME_Structures_algebriques.pdf",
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

/**
 * Résumés de cours de physique (documents de synthèse distincts des cours
 * essentiels). Conservés hors de `chapters` afin que
 * `getChaptersBySubject("physique")` continue de désigner uniquement les
 * 27 cours essentiels (compteurs page d'accueil inchangés).
 */
export const physiqueResumeChapters: LibraryChapter[] = physiqueResumes.map(
  (resume) => ({
    id: `physique-resume-${resume.fileName.replace(/\.pdf$/i, "")}`,
    subject: "physique",
    title: resume.title,
    description: resume.essentialCourse
      ? `Résumé associé au cours essentiel : ${resume.essentialCourse}.`
      : "Résumé transversal, sans correspondance directe avec un cours essentiel unique.",
    fictional: false,
    kind: "Résumé",
    documents: [
      {
        id: resume.fileName,
        title: resume.title,
        contest: null,
        href: resume.href,
        fileName: resume.fileName,
        kind: "Résumé",
      },
    ],
  }),
);

/**
 * Cours essentiels de Mathématiques (18 chapitres complets, phase 2.31A.1).
 * Servis en lecture seule par `/api/maths-essentiels/<fileName>` ;
 * conservés hors de `chapters` comme les résumés de physique.
 */
export const mathsEssentialChapters: LibraryChapter[] = mathsEssentials.map(
  (chapter) => {
    const label = `${String(chapter.num).padStart(2, "0")} ${chapter.title}`;
    return {
      id: `maths-essentiel-${String(chapter.num).padStart(2, "0")}`,
      subject: "maths",
      title: label,
      description: `Chapitre essentiel complet (${chapter.pages} pages).`,
      fictional: false,
      kind: "Cours",
      documents: [
        {
          id: chapter.fileName,
          title: label,
          contest: null,
          href: chapter.href,
          fileName: chapter.fileName,
          kind: "Cours",
        },
      ],
    };
  },
);

/**
 * Chapitres affichés par la bibliothèque d'une matière : cours essentiels
 * et résumés de cours y sont distingués par `kind` dans l'interface.
 * Mathématiques : 18 cours essentiels + 13 résumés existants.
 * Physique : 27 cours essentiels + résumés intégrés.
 */
export function getSubjectLibraryChapters(
  subject: SubjectId,
): LibraryChapter[] {
  if (subject === "maths") {
    return [...mathsEssentialChapters, ...getChaptersBySubject("maths")];
  }
  return [...getChaptersBySubject("physique"), ...physiqueResumeChapters];
}

/**
 * Nombre de documents Maths réellement disponibles (source de vérité : catalogue).
 * Exclut les chapitres fictifs et les documents sans lien/fichier.
 */
export function getAvailableMathsDocumentCount(): number {
  return [...mathsEssentialChapters, ...getChaptersBySubject("maths")]
    .filter((chapter) => !chapter.fictional)
    .flatMap((chapter) => chapter.documents)
    .filter((doc) => Boolean(doc.href || doc.fileName)).length;
}
