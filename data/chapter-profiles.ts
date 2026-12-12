/**
 * Profils de chapitre construits uniquement à partir des catalogues vérifiés :
 * cours essentiels (Maths 18, Physique 27), résumés (Maths 13, Physique 13)
 * et banque d'exercices (`data/exercises.ts`, PDF réels assertés au build).
 *
 * Aucune association inventée : un exercice n'est associé à un chapitre
 * essentiel que s'il le désigne explicitement (Physique : `category` =
 * titre du cours ; Maths : `chapter` normalisé égal au titre essentiel).
 * Prérequis et concepts (définitions/théorèmes) : aucune donnée vérifiée
 * n'existe dans le dépôt — les champs restent `null` (« Non disponible »).
 */
import { exercises, type Exercise } from "./exercises.ts";
import { mathsEssentials } from "./maths-essentials.ts";
import { physiqueCourses } from "./physique-courses.ts";
import { physiqueResumes } from "./physique-resumes.ts";
import { normalizeSearchText } from "./search-index.ts";
import { getChaptersBySubject } from "./placeholders.ts";

export interface ProfileResource {
  title: string;
  href: string;
  detail: string;
}

export interface ChapterProfile {
  id: string;
  subject: "maths" | "physique";
  subjectLabel: string;
  num: number;
  title: string;
  essential: ProfileResource;
  summaries: ProfileResource[];
  exercises: { exercise: Exercise }[];
  /** Prérequis / définitions : aucune donnée vérifiée disponible. */
  prerequisites: null;
  concepts: null;
}

/**
 * Correspondances résumé Maths → chapitre essentiel, relevées dans
 * `Mathematics/Resumes_de_cours/INDEX_DES_RESUMES.md` (phase 2.31A.2).
 * Clé : nom de fichier du résumé ; valeur : numéros essentiels + statut.
 */
const mathsSummaryAssociations: Record<
  string,
  { chapters: number[]; status: "confirmée" | "partielle" }
> = {
  "REDUCTION_DES_ENDOMORPHISME.pdf": { chapters: [2], status: "confirmée" },
  "RESUME_Integrales_generalisees.pdf": { chapters: [12], status: "partielle" },
  "Résumé_-_Intégrales_à_paramètre.pdf": { chapters: [12], status: "partielle" },
  "RESUME_Series_entieres.pdf": { chapters: [11], status: "confirmée" },
  "RESUME_Suites_et_series_de_fonctions.pdf": { chapters: [10], status: "confirmée" },
  "RESUME_Equations_differentielles_lineaires.pdf": { chapters: [17], status: "confirmée" },
  "RESUME_Espaces_préhilbertiens_réels.pdf": { chapters: [14], status: "partielle" },
  "RESUME_GEOMETRIE_EUCLIDIENNE.pdf": { chapters: [14], status: "partielle" },
  "RESUME_Topologie_MP.pdf": { chapters: [4], status: "partielle" },
  "RESUME_Moments_variable_aleatoire.pdf": { chapters: [16], status: "partielle" },
  "RESUME_Fondements_probabilites.pdf": { chapters: [15], status: "partielle" },
  "RESUME_Structures_algebriques.pdf": { chapters: [1], status: "partielle" },
};

/**
 * Alias explicites étiquette `chapter` d'exercice → numéro d'essentiel,
 * pour les étiquettes qui ne sont pas le titre essentiel exact mais dont
 * le rattachement est déjà établi dans ce dépôt (associations de résumés
 * ci-dessus, Phase 2.31A.2) :
 * - « Espaces euclidiens et préhilbertiens » : mêmes mots que le titre du
 *   chapitre 14 (« Espaces préhilbertiens et euclidiens »), ordre différent.
 * - « Espaces préhilbertiens réels » : dénomination du résumé déjà associé
 *   (partiellement) au chapitre 14.
 * - « Moments d'une variable aléatoire » : dénomination du résumé déjà
 *   associé (partiellement) au chapitre 16.
 * - « Topologie des espaces vectoriels normés » : contient le titre exact
 *   du chapitre 4 ; le résumé de topologie est déjà associé au chapitre 4.
 * - « Intégrales généralisées et à paramètre » : reprend les thèmes des
 *   deux résumés déjà associés (partiellement) au chapitre 12.
 * Volontairement NON associées (ambiguës entre plusieurs essentiels) :
 * « Algèbre linéaire — projecteurs et symétries » et « Algèbre linéaire —
 * hyperplans et différences finies ». Les exercices sans `chapter` le
 * restent également.
 */
const mathsExerciseChapterAliases: Record<string, number> = {
  "Espaces euclidiens et préhilbertiens": 14,
  "Espaces préhilbertiens réels": 14,
  "Moments d'une variable aléatoire": 16,
  "Topologie des espaces vectoriels normés": 4,
  "Intégrales généralisées et à paramètre": 12,
};

function exerciseMatchesMathsChapter(
  exercise: Exercise,
  essentialTitle: string,
  essentialNum: number,
): boolean {
  if (exercise.subject !== "maths" || !exercise.chapter) return false;
  const chapterLabel: string = exercise.chapter;
  const aliasNum = Object.entries(mathsExerciseChapterAliases).find(
    ([label]) => normalizeSearchText(label) === normalizeSearchText(chapterLabel),
  )?.[1];
  if (aliasNum !== undefined) return aliasNum === essentialNum;
  return normalizeSearchText(chapterLabel) === normalizeSearchText(essentialTitle);
}

function exerciseMatchesPhysiqueChapter(exercise: Exercise, essentialTitle: string): boolean {
  if (exercise.subject !== "physique") return false;
  return exercise.category === essentialTitle;
}

function mathsProfile(num: number, title: string, href: string, pages: number): ChapterProfile {
  const summaries: ProfileResource[] = [];
  for (const chapter of getChaptersBySubject("maths")) {
    for (const doc of chapter.documents) {
      const assoc = doc.fileName ? mathsSummaryAssociations[doc.fileName] : undefined;
      if (assoc && assoc.chapters.includes(num) && doc.href) {
        summaries.push({
          title: doc.title,
          href: doc.href,
          detail: `Correspondance ${assoc.status}`,
        });
      }
    }
  }
  return {
    id: `maths-${num}`,
    subject: "maths",
    subjectLabel: "Mathématiques",
    num,
    title,
    essential: {
      title: `${String(num).padStart(2, "0")} ${title}`,
      href,
      detail: `Cours essentiel complet — ${pages} pages`,
    },
    summaries,
    exercises: exercises
      .filter((e) => exerciseMatchesMathsChapter(e, title, num))
      .map((exercise) => ({ exercise })),
    prerequisites: null,
    concepts: null,
  };
}

function physiqueProfile(num: number, title: string, href: string): ChapterProfile {
  const prefix = `${String(num).padStart(2, "0")} `;
  const summaries: ProfileResource[] = physiqueResumes
    .filter((r) => r.essentialCourse?.startsWith(prefix))
    .map((r) => ({
      title: r.title,
      href: r.href,
      detail:
        r.matching === "confirmée"
          ? "Correspondance confirmée"
          : "Correspondance partielle",
    }));
  return {
    id: `physique-${num}`,
    subject: "physique",
    subjectLabel: "Physique",
    num,
    title: title.replace(prefix, ""),
    essential: {
      title,
      href,
      detail: "Cours essentiel complet",
    },
    summaries,
    exercises: exercises
      .filter((e) => exerciseMatchesPhysiqueChapter(e, title))
      .map((exercise) => ({ exercise })),
    prerequisites: null,
    concepts: null,
  };
}

export const chapterProfiles: ChapterProfile[] = [
  ...mathsEssentials.map((c) =>
    mathsProfile(c.num, c.title, c.href, c.pages),
  ),
  ...physiqueCourses.map((c) => {
    const num = Number.parseInt(c.title.slice(0, 2), 10);
    return physiqueProfile(num, c.title, c.href);
  }),
];

export function getChapterProfile(id: string): ChapterProfile | undefined {
  return chapterProfiles.find((p) => p.id === id);
}

/**
 * URL publique stable d'un chapitre (Phase 2.49) :
 * /chapitres/{maths|physique}-{NN}-{slug-titre-normalise}
 * Le slug est dérivé du titre du catalogue (accents/casse ignorés),
 * sans dépendance à l'ordre d'affichage.
 */
export function chapterSlug(profile: ChapterProfile): string {
  const slug = normalizeSearchText(profile.title).replace(/ /g, "-");
  return `${profile.subject}-${String(profile.num).padStart(2, "0")}-${slug}`;
}

export function chapterPath(profile: ChapterProfile): string {
  return `/chapitres/${chapterSlug(profile)}`;
}

export function getChapterProfileBySlug(slug: string): ChapterProfile | undefined {
  return chapterProfiles.find((p) => chapterSlug(p) === slug);
}
