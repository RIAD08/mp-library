/**
 * Regroupement et état d'affichage de la bibliothèque d'exercices.
 *
 * Ce module reste pur (aucun import) pour être testable isolément avec
 * `node --test`, sans React ni Next.js.
 */

/** Forme minimale nécessaire au regroupement. */
export type CategorizedExercise = {
  subject: "maths" | "physique";
  category: string;
};

export type ExerciseGroup<T> = {
  category: string;
  items: T[];
};

export type ExerciseSections<T> = {
  maths: ExerciseGroup<T>[];
  physics: ExerciseGroup<T>[];
};

/** Trois états distincts : aucun contenu publié, aucun résultat, résultats. */
export type ExerciseViewState = "no-exercises" | "no-matches" | "results";

export function getExerciseViewState(
  totalCount: number,
  filteredCount: number,
): ExerciseViewState {
  if (totalCount <= 0) return "no-exercises";
  if (filteredCount <= 0) return "no-matches";
  return "results";
}

function orderedCategories(
  items: readonly CategorizedExercise[],
  canonicalOrder: readonly string[],
): string[] {
  const rank = new Map(canonicalOrder.map((value, index) => [value, index]));
  const categories = [...new Set(items.map((item) => item.category))];
  return categories.sort((a, b) => {
    const rankA = rank.get(a) ?? Number.MAX_SAFE_INTEGER;
    const rankB = rank.get(b) ?? Number.MAX_SAFE_INTEGER;
    if (rankA !== rankB) return rankA - rankB;
    return a.localeCompare(b, "fr");
  });
}

/**
 * Regroupe les exercices déjà filtrés par matière et par catégorie.
 *
 * Seuls les groupes non vides sont renvoyés : l'interface ne peut donc pas
 * afficher une rubrique vide. Une catégorie inconnue n'est jamais masquée :
 * elle est ajoutée à la fin, par ordre alphabétique, afin que le problème reste
 * visible plutôt que de faire disparaître un exercice silencieusement.
 */
export function groupExerciseResults<T extends CategorizedExercise>(
  filtered: readonly T[],
  ordering: {
    mathCategories: readonly string[];
    physicsChapters: readonly string[];
  },
): ExerciseSections<T> {
  const groupBy = (
    subject: T["subject"],
    canonicalOrder: readonly string[],
  ): ExerciseGroup<T>[] => {
    const subjectItems = filtered.filter((item) => item.subject === subject);
    return orderedCategories(subjectItems, canonicalOrder).map((category) => ({
      category,
      items: subjectItems.filter((item) => item.category === category),
    }));
  };

  return {
    maths: groupBy("maths", ordering.mathCategories),
    physics: groupBy("physique", ordering.physicsChapters),
  };
}
