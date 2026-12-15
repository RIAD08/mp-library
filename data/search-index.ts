/**
 * Index de recherche global (client-side, métadonnées uniquement).
 *
 * Ressources couvertes (213 uniques) :
 * - Mathématiques essentielles : 18 chapitres (`data/maths-essentiels`)
 * - Mathématiques résumés : 13 fiches (`data/placeholders`, kind « Résumé »)
 * - Physique essentiels : 27 cours (`data/physique-courses`)
 * - Physique résumés : 13 fiches (`data/physique-resumes`)
 * - Annales CCP MP 2000–2024 : 100 documents individuels (`data/ccp-sessions`, Phases 2.38/2.40)
 * - Annales CCP Physique PC 2000–2026 : 42 énoncés (`data/ccp-physique-pc-sessions`, récolte PC)
 *
 * Aucune recherche dans le contenu des PDFs : seuls titre, nom de fichier,
 * description, matière et type sont interrogés. Les URLs proviennent
 * directement des catalogues existants (aucune URL inventée).
 */
import {
  getChaptersBySubject,
  physiqueResumeChapters,
  type SubjectId,
} from "./placeholders.ts";
import { physiqueCourses } from "./physique-courses.ts";
import { physiqueResumes } from "./physique-resumes.ts";
import { mathsEssentials } from "./maths-essentials.ts";
import { ccpSessions } from "./ccp-sessions.ts";
import { ccpPcSessions } from "./ccp-physique-pc-sessions.ts";

export type SearchSubjectFilter = "all" | SubjectId;
export type SearchTypeFilter = "all" | "cours" | "resume" | "annale";

export interface SearchResource {
  id: string;
  title: string;
  subject: SubjectId;
  subjectLabel: string;
  type: "cours" | "resume" | "annale";
  typeLabel: string;
  href: string;
  /** Lien de téléchargement direct si différent de `href` (annales CCP : href = section Concours, downloadHref = PDF). */
  downloadHref?: string;
  fileName: string;
  description: string;
  /** Texte normalisé interrogeable (titre + matière + type + description + fichier). */
  searchText: string;
}

/**
 * Normalise pour la recherche : minuscules, sans accents, espaces réduits.
 * «  ÉlectroSTATique   des  » → « electrostatique des ».
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’‘]/g, "'")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildEntry(partial: Omit<SearchResource, "searchText">): SearchResource {
  return {
    ...partial,
    searchText: normalizeSearchText(
      [
        partial.title,
        partial.subjectLabel,
        partial.typeLabel,
        partial.description,
        partial.fileName,
      ].join(" "),
    ),
  };
}

const mathsEssentialsEntries: SearchResource[] = mathsEssentials.map(
  (chapter) =>
    buildEntry({
      id: `maths-essentiel-${chapter.num}`,
      title: `${String(chapter.num).padStart(2, "0")} ${chapter.title}`,
      subject: "maths",
      subjectLabel: "Mathématiques",
      type: "cours",
      typeLabel: "Cours essentiel",
      href: chapter.href,
      fileName: chapter.fileName,
      description: `Chapitre essentiel complet — ${chapter.pages} pages.`,
    }),
);

const mathsResumeEntries: SearchResource[] = getChaptersBySubject("maths")
  .filter((chapter) => chapter.kind === "Résumé")
  .flatMap((chapter) =>
    chapter.documents
      .filter((doc) => doc.href)
      .map((doc) =>
        buildEntry({
          id: `maths-resume-${doc.id}`,
          title: doc.title,
          subject: "maths",
          subjectLabel: "Mathématiques",
          type: "resume",
          typeLabel: "Résumé de cours",
          href: doc.href as string,
          fileName: doc.fileName ?? doc.id,
          description: chapter.description,
        }),
      ),
  );

const physiqueEssentialEntries: SearchResource[] = physiqueCourses.map(
  (course) =>
    buildEntry({
      id: `physique-essentiel-${course.fileName}`,
      title: course.title,
      subject: "physique",
      subjectLabel: "Physique",
      type: "cours",
      typeLabel: "Cours essentiel",
      href: course.href,
      fileName: course.fileName,
      description: "Cours essentiel complet de physique.",
    }),
);

const physiqueResumeEntries: SearchResource[] = physiqueResumes.map(
  (resume) =>
    buildEntry({
      id: `physique-resume-${resume.fileName}`,
      title: resume.title,
      subject: "physique",
      subjectLabel: "Physique",
      type: "resume",
      typeLabel: "Résumé de cours",
      href: resume.href,
      fileName: resume.fileName,
      description: resume.essentialCourse
        ? `Résumé associé au cours essentiel : ${resume.essentialCourse}.`
        : "Résumé transversal, sans correspondance directe avec un cours essentiel unique.",
    }),
);

const ccpAnnaleEntries: SearchResource[] = ccpSessions.flatMap((session) =>
  session.subjects.flatMap((subject) => [
    buildEntry({
      id: `ccp-${session.year}-${subject.id}-enonce`,
      title: `CCP MP ${session.year} — ${subject.label} · Énoncé`,
      subject: "maths",
      subjectLabel: "Mathématiques",
      type: "annale",
      typeLabel: "Annale CCP",
      href: `/ccp-enonces-corriges#ccp-${session.year}-${subject.id}-enonce`,
      downloadHref: subject.enonce.href,
      fileName: `CCP_MP_MATHS_${subject.id === "maths1" ? 1 : 2}_ENONCE_${session.year}.pdf`,
      description: `Annale CCP MP ${session.year} (${subject.label.toLowerCase()}), énoncé — lien officiel externe CCINP (page CCP énoncés et corrigés).`,
    }),
    buildEntry({
      id: `ccp-${session.year}-${subject.id}-corrige`,
      title: `CCP MP ${session.year} — ${subject.label} · Corrigé`,
      subject: "maths",
      subjectLabel: "Mathématiques",
      type: "annale",
      typeLabel: "Annale CCP",
      href: `/ccp-enonces-corriges#ccp-${session.year}-${subject.id}-corrige`,
      downloadHref: subject.corrige.href,
      fileName: `CCP_MP_MATHS_${subject.id === "maths1" ? 1 : 2}_CORRIGE_${session.year}.pdf`,
      description: `Annale CCP MP ${session.year} (${subject.label.toLowerCase()}), corrigé secondaire non officiel — PDF direct chez ${subject.corrige.sourceName ?? "l'auteur"} (source vérifiée, page CCP énoncés et corrigés).`,
    }),
  ]),
);

// Annales CCP/CCINP Physique PC 2000-2026 : énoncés seuls (aucun corrigé
// public direct trouvé lors de la récolte du 2026-12-15). Entrées distinctes
// des annales Maths (préfixe ccp-pc-), même type « annale ».
const ccpPcEntries: SearchResource[] = ccpPcSessions.flatMap((session) =>
  session.subjects.map((subject) =>
    buildEntry({
      id: `ccp-pc-${session.year}-${subject.id}-enonce`,
      title: `CCP PC ${session.year} — ${subject.label} · Énoncé`,
      subject: "physique",
      subjectLabel: "Physique",
      type: "annale",
      typeLabel: "Annale CCP",
      href: `/ccp-physique-pc#ccp-pc-${session.year}-${subject.id}-enonce`,
      downloadHref: subject.enonce.href,
      fileName: `CCP_PC_PHYSIQUE_${session.year}.pdf`,
      description: `Annale CCP/CCINP PC ${session.year} (${subject.label.toLowerCase()}), énoncé vérifié — lien externe ${subject.enonce.sourceName} (page CCP Physique PC). Corrigé non trouvé lors de la récolte du 2026-12-15.`,
    }),
  ),
);

/** Index complet (213 ressources uniques), dans un ordre stable et déterministe. */
export const searchResources: SearchResource[] = [
  ...mathsEssentialsEntries,
  ...mathsResumeEntries,
  ...physiqueEssentialEntries,
  ...physiqueResumeEntries,
  ...ccpAnnaleEntries,
  ...ccpPcEntries,
];

/** Vrai si chaque mot de la requête normalisée figure dans le texte indexé. */
export function matchesSearchQuery(resource: SearchResource, rawQuery: string): boolean {
  const tokens = normalizeSearchText(rawQuery).split(" ").filter(Boolean);
  if (tokens.length === 0) return true;
  return tokens.every((token) => resource.searchText.includes(token));
}

export function filterSearchResources(
  resources: SearchResource[],
  options: {
    query?: string;
    subject?: SearchSubjectFilter;
    type?: SearchTypeFilter;
  },
): SearchResource[] {
  const { query = "", subject = "all", type = "all" } = options;
  return resources.filter((resource) => {
    if (subject !== "all" && resource.subject !== subject) return false;
    if (type !== "all" && resource.type !== type) return false;
    return matchesSearchQuery(resource, query);
  });
}

/**
 * Lien de téléchargement : pour les essentiels Maths servis par l'API
 * locale, `?download=1` force l'enregistrement sous le nom intégré.
 */
export function searchDownloadHref(resource: SearchResource): string {
  if (resource.downloadHref) return resource.downloadHref;
  return resource.href.startsWith("/api/maths-essentiels/")
    ? `${resource.href}?download=1`
    : resource.href;
}

export { physiqueResumeChapters };

export interface LibraryCounts {
  total: number;
  maths: { cours: number; resume: number; annale: number; total: number };
  physique: { cours: number; resume: number; annale: number; total: number };
}

/**
 * Totaux bibliothèque dérivés de la liste de ressources fournie
 * (source de vérité unique : `searchResources` par défaut).
 * Les filtres de recherche ne modifient jamais ces totaux : ils
 * s'appliquent à la liste filtrée affichée, pas au catalogue.
 */
export function getLibraryCounts(resources: SearchResource[] = searchResources): LibraryCounts {
  const count = (subject: SubjectId, type: SearchResource["type"]) =>
    resources.filter((r) => r.subject === subject && r.type === type).length;
  const mathsCours = count("maths", "cours");
  const mathsResume = count("maths", "resume");
  const mathsAnnale = count("maths", "annale");
  const physiqueCours = count("physique", "cours");
  const physiqueResume = count("physique", "resume");
  const physiqueAnnale = count("physique", "annale");
  return {
    total: resources.length,
    maths: {
      cours: mathsCours,
      resume: mathsResume,
      annale: mathsAnnale,
      total: mathsCours + mathsResume + mathsAnnale,
    },
    physique: {
      cours: physiqueCours,
      resume: physiqueResume,
      annale: physiqueAnnale,
      total: physiqueCours + physiqueResume + physiqueAnnale,
    },
  };
}
