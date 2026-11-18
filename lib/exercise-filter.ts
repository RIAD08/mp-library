/**
 * Filtrage et recherche des exercices.
 *
 * Ce module est volontairement pur (aucun import) afin de rester testable
 * isolément et de ne dépendre ni de React ni de Next.js.
 */

export type ExerciseFilterState = {
  /** Matière sélectionnée. */
  subject: "tous" | "maths" | "physique";
  /** « tous », « Analyse », « Algèbre » ou un chapitre de physique. */
  category: string;
  /** « toutes », « Analyse », « Algèbre » ou une partie de physique. */
  part: string;
  /** « tous », « CNC », « CCINP » ou « CCP ». */
  competition: string;
  /** « toutes » ou une année au format chaîne (« 2024 »). */
  year: string;
  /** « tous » ou un chapitre précis. */
  chapter: string;
  /** Texte libre de recherche. */
  query: string;
};

export const initialExerciseFilters: ExerciseFilterState = {
  subject: "tous",
  category: "tous",
  part: "toutes",
  competition: "tous",
  year: "toutes",
  chapter: "tous",
  query: "",
};

/** Forme minimale attendue : compatible avec `Exercise` de `data/exercises`. */
export type FilterableExercise = {
  title: string;
  subject: "maths" | "physique";
  category: string;
  part?: string;
  chapter?: string;
  competition: string;
  competitions?: string[];
  year?: number;
  years?: number[];
  description?: string;
  statement: { fileName: string };
  correction?: { fileName: string };
};

/**
 * Années couvertes par une fiche, triées. Une fiche mono-année utilise `year`,
 * une fiche multi-années `years` ; les deux ne doivent pas coexister.
 */
export function exerciseYears(
  item: Pick<FilterableExercise, "year" | "years">,
): number[] {
  if (item.years && item.years.length > 0) {
    return [...item.years].sort((a, b) => a - b);
  }
  return item.year === undefined ? [] : [item.year];
}

/** Concours d'une fiche, concours principal inclus et sans doublon. */
export function exerciseCompetitions(item: FilterableExercise): string[] {
  return [...new Set([item.competition, ...(item.competitions ?? [])])];
}

/** Année la plus récente, utilisée pour le tri. */
export function latestExerciseYear(
  item: Pick<FilterableExercise, "year" | "years">,
): number {
  const years = exerciseYears(item);
  return years.length > 0 ? years[years.length - 1] : 0;
}

/** Minuscules + suppression des accents, pour une recherche tolérante. */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function matchesQuery(
  item: FilterableExercise,
  query: string,
): boolean {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const haystack = normalizeText(
    [
      item.title,
      item.category,
      item.part ?? "",
      item.chapter ?? "",
      ...exerciseCompetitions(item),
      ...exerciseYears(item).map(String),
      item.description ?? "",
      item.statement.fileName,
      item.correction?.fileName ?? "",
    ].join(" "),
  );

  return tokens.every((token) => haystack.includes(token));
}

export function applyExerciseFilters<T extends FilterableExercise>(
  items: T[],
  filters: ExerciseFilterState,
): T[] {
  return items.filter((item) => {
    if (filters.subject !== "tous" && item.subject !== filters.subject) {
      return false;
    }
    if (filters.category !== "tous" && item.category !== filters.category) {
      return false;
    }
    if (filters.part !== "toutes" && item.part !== filters.part) {
      return false;
    }
    if (
      filters.competition !== "tous" &&
      !exerciseCompetitions(item).includes(filters.competition)
    ) {
      return false;
    }
    if (
      filters.year !== "toutes" &&
      !exerciseYears(item).includes(Number(filters.year))
    ) {
      return false;
    }
    if (filters.chapter !== "tous") {
      const chapter = item.chapter ?? (item.subject === "physique" ? item.category : "");
      if (chapter !== filters.chapter) return false;
    }
    return matchesQuery(item, filters.query);
  });
}

/** Année la plus récente d'abord, puis titre alphabétique. */
export function sortExercises<T extends FilterableExercise>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const yearA = latestExerciseYear(a);
    const yearB = latestExerciseYear(b);
    if (yearA !== yearB) return yearB - yearA;
    return a.title.localeCompare(b.title, "fr");
  });
}

export function isFiltering(filters: ExerciseFilterState): boolean {
  return (
    filters.subject !== "tous" ||
    filters.category !== "tous" ||
    filters.part !== "toutes" ||
    filters.competition !== "tous" ||
    filters.year !== "toutes" ||
    filters.chapter !== "tous" ||
    filters.query.trim() !== ""
  );
}
