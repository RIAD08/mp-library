"use client";

import { useMemo, useState } from "react";
import { ExerciseCard } from "@/components/ExerciseCard";
import { SearchBar } from "@/components/SearchBar";
import {
  exerciseCompetitions,
  physicsChapterTitles,
  type Exercise,
  type MathCategory,
} from "@/data/exercises";
import {
  applyExerciseFilters,
  initialExerciseFilters,
  isFiltering,
  sortExercises,
  type ExerciseFilterState,
} from "@/lib/exercise-filter";

const mathCategories: MathCategory[] = ["Analyse", "Algèbre"];

const subjectOptions = [
  { id: "tous", label: "Toutes les matières" },
  { id: "maths", label: "Mathématiques" },
  { id: "physique", label: "Physique (PC)" },
] as const;

const competitionOptions = [
  { id: "tous", label: "Tous les concours" },
  ...exerciseCompetitions.map((competition) => ({
    id: competition,
    label: competition,
  })),
];

const selectClass =
  "mt-1.5 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-foreground shadow-xs focus:border-brand focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

function uniqueSorted(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, "fr"));
}

/** Identifiant DOM valide (sans espaces ni accents) pour les ancres. */
function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function countLabel(count: number) {
  if (count === 0) return "Aucun exercice affiché.";
  if (count === 1) return "1 exercice affiché.";
  return `${count} exercices affichés.`;
}

export function ExerciseLibrary({ items }: { items: Exercise[] }) {
  const [filters, setFilters] = useState<ExerciseFilterState>(
    initialExerciseFilters,
  );

  const years = useMemo(
    () =>
      [...new Set(items.map((item) => item.year).filter((year): year is number => typeof year === "number"))]
        .sort((a, b) => b - a)
        .map(String),
    [items],
  );

  const chapters = useMemo(
    () =>
      uniqueSorted(
        items
          .map((item) => item.chapter ?? (item.subject === "physique" ? item.category : undefined))
          .filter((chapter): chapter is string => Boolean(chapter)),
      ),
    [items],
  );

  const categoryOptions = useMemo(() => {
    const physicsCategories = uniqueSorted(
      items
        .filter((item) => item.subject === "physique")
        .map((item) => item.category),
    );
    if (filters.subject === "maths") return [...mathCategories];
    if (filters.subject === "physique") return physicsCategories;
    return [...mathCategories, ...physicsCategories];
  }, [items, filters.subject]);

  const filtered = useMemo(
    () => sortExercises(applyExerciseFilters(items, filters)),
    [items, filters],
  );

  const mathsCounts = useMemo(
    () =>
      Object.fromEntries(
        mathCategories.map((category) => [
          category,
          items.filter(
            (item) => item.subject === "maths" && item.category === category,
          ).length,
        ]),
      ) as Record<MathCategory, number>,
    [items],
  );

  const physicsCount = useMemo(
    () => items.filter((item) => item.subject === "physique").length,
    [items],
  );

  const mathGroups = mathCategories
    .filter((category) => filters.category === "tous" || filters.category === category)
    .map((category) => ({
      category,
      items: filtered.filter(
        (item) => item.subject === "maths" && item.category === category,
      ),
    }));

  const physicsOrder = (category: string) => {
    const index = physicsChapterTitles.indexOf(category as (typeof physicsChapterTitles)[number]);
    return index === -1 ? Number.MAX_SAFE_INTEGER : index;
  };

  const physicsGroups = uniqueSorted(
    filtered.filter((item) => item.subject === "physique").map((item) => item.category),
  )
    .sort((a, b) => physicsOrder(a) - physicsOrder(b))
    .map((category) => ({
      category,
      items: filtered.filter(
        (item) => item.subject === "physique" && item.category === category,
      ),
    }));

  const showMaths = filters.subject !== "physique";
  const showPhysics = filters.subject !== "maths";
  const hasResults = filtered.length > 0;

  function update(patch: Partial<ExerciseFilterState>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function reset() {
    setFilters(initialExerciseFilters);
  }

  return (
    <div className="mt-8">
      {/* Accès rapide aux catégories */}
      <section aria-labelledby="categories-exercices-titre">
        <h2
          id="categories-exercices-titre"
          className="text-lg font-bold tracking-tight text-heading"
        >
          Parcourir par catégorie
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {mathCategories.map((category) => (
            <a
              key={category}
              href="#resultats-exercices"
              aria-current={
                filters.subject === "maths" && filters.category === category
                  ? "true"
                  : undefined
              }
              onClick={() => update({ subject: "maths", category, chapter: "tous" })}
              className="flex min-h-16 flex-col items-start justify-center rounded-xl border border-line bg-surface px-4 py-3 text-left shadow-xs transition-colors hover:border-brand/50 hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span className="text-sm font-semibold text-heading">
                Mathématiques · {category}
              </span>
              <span className="mt-0.5 text-xs text-muted">
                {mathsCounts[category]} exercice{mathsCounts[category] > 1 ? "s" : ""}
              </span>
            </a>
          ))}
          <a
            href="#resultats-exercices"
            aria-current={filters.subject === "physique" ? "true" : undefined}
            onClick={() => update({ subject: "physique", category: "tous", chapter: "tous" })}
            className="flex min-h-16 flex-col items-start justify-center rounded-xl border border-line bg-surface px-4 py-3 text-left shadow-xs transition-colors hover:border-brand/50 hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
          >
            <span className="text-sm font-semibold text-heading">
              Physique (PC)
            </span>
            <span className="mt-0.5 text-xs text-muted">
              {physicsCount} exercice{physicsCount > 1 ? "s" : ""} ·{" "}
              {physicsChapterTitles.length} chapitres du programme
            </span>
          </a>
        </div>
      </section>

      {/* Recherche et filtres */}
      <section aria-labelledby="filtres-exercices-titre" className="mt-8 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2
          id="filtres-exercices-titre"
          className="text-lg font-bold tracking-tight text-heading"
        >
          Rechercher un exercice
        </h2>

        <SearchBar
          id="exercise-search"
          label="Mot-clé"
          placeholder="Titre, chapitre, concours, année…"
          value={filters.query}
          onChange={(query) => update({ query })}
        />

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="exercise-subject" className="text-sm font-semibold text-heading">
              Matière
            </label>
            <select
              id="exercise-subject"
              className={selectClass}
              value={filters.subject}
              onChange={(event) =>
                update({
                  subject: event.target.value as ExerciseFilterState["subject"],
                  category: "tous",
                  chapter: "tous",
                })
              }
            >
              {subjectOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="exercise-category" className="text-sm font-semibold text-heading">
              Catégorie / chapitre
            </label>
            <select
              id="exercise-category"
              className={selectClass}
              value={filters.category}
              onChange={(event) => update({ category: event.target.value })}
            >
              <option value="tous">Toutes les catégories</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="exercise-year" className="text-sm font-semibold text-heading">
              Année
            </label>
            <select
              id="exercise-year"
              className={selectClass}
              value={filters.year}
              onChange={(event) => update({ year: event.target.value })}
            >
              <option value="toutes">Toutes les années</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="exercise-chapter" className="text-sm font-semibold text-heading">
              Chapitre
            </label>
            <select
              id="exercise-chapter"
              className={selectClass}
              value={filters.chapter}
              onChange={(event) => update({ chapter: event.target.value })}
            >
              <option value="tous">Tous les chapitres</option>
              {chapters.map((chapter) => (
                <option key={chapter} value={chapter}>
                  {chapter}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="mt-4">
          <legend className="text-sm font-semibold text-heading">Concours</legend>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {competitionOptions.map((option) => {
              const selected = filters.competition === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update({ competition: option.id })}
                  className={`min-h-9 rounded-lg px-3.5 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-brand ${
                    selected
                      ? "bg-brand text-on-brand shadow-xs"
                      : "border border-line bg-surface text-foreground/80 hover:bg-surface-alt hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-3">
          <p aria-live="polite" className="text-xs font-medium text-muted">
            {items.length === 0
              ? "Aucun exercice publié pour le moment."
              : countLabel(filtered.length)}
          </p>
          {isFiltering(filters) && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-9 items-center rounded-lg border border-line bg-surface px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      </section>

      {/* Résultats */}
      <div id="resultats-exercices" className="mt-8">
        {!hasResults ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-8 text-center">
            <p className="text-sm font-semibold text-foreground">
              {items.length === 0
                ? "Aucun exercice n'est encore publié"
                : "Aucun exercice ne correspond à cette sélection"}
            </p>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-muted">
              {items.length === 0
                ? "La banque d'exercices est en cours de constitution. Les énoncés et corrigés seront ajoutés progressivement, uniquement à partir de documents réels. Aucun contenu fictif n'est affiché."
                : "Modifiez la recherche ou les filtres pour afficher d'autres exercices."}
            </p>
            {items.length > 0 && isFiltering(filters) && (
              <button
                type="button"
                onClick={reset}
                className="mt-4 inline-flex min-h-9 items-center justify-center rounded-lg bg-brand px-4 text-xs font-semibold text-on-brand hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-10">
            {showMaths && (
              <section aria-labelledby="section-maths">
                <div className="border-b border-line pb-2">
                  <h2 id="section-maths" className="text-xl font-bold tracking-tight text-heading">
                    Mathématiques
                  </h2>
                </div>
                <div className="mt-6 space-y-8">
                  {mathGroups.map((group) => (
                    <section key={group.category} aria-labelledby={`section-${slugify(group.category)}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/70 pb-1.5">
                        <h3 id={`section-${slugify(group.category)}`} className="text-base font-bold text-heading">
                          {group.category}
                        </h3>
                        <span className="text-xs font-medium text-muted">
                          {group.items.length} exercice{group.items.length > 1 ? "s" : ""}
                        </span>
                      </div>
                      {group.items.length === 0 ? (
                        <p className="mt-3 text-sm text-muted">
                          Aucun exercice de {group.category.toLowerCase()} publié pour le moment.
                        </p>
                      ) : (
                        <div className="mt-4 space-y-4">
                          {group.items.map((exercise) => (
                            <ExerciseCard key={exercise.id} exercise={exercise} />
                          ))}
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              </section>
            )}

            {showPhysics && physicsGroups.length > 0 && (
              <section aria-labelledby="section-physique">
                <div className="border-b border-line pb-2">
                  <h2 id="section-physique" className="text-xl font-bold tracking-tight text-heading">
                    Physique (PC)
                  </h2>
                </div>
                <div className="mt-6 space-y-8">
                  {physicsGroups.map((group) => (
                    <section key={group.category} aria-labelledby={`section-${slugify(group.category)}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/70 pb-1.5">
                        <h3 id={`section-${slugify(group.category)}`} className="text-base font-bold text-heading">
                          {group.category}
                        </h3>
                        <span className="text-xs font-medium text-muted">
                          {group.items.length} exercice{group.items.length > 1 ? "s" : ""}
                        </span>
                      </div>
                      <div className="mt-4 space-y-4">
                        {group.items.map((exercise) => (
                          <ExerciseCard key={exercise.id} exercise={exercise} />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </section>
            )}

            {showPhysics && physicsGroups.length === 0 && items.some((item) => item.subject === "physique") && (
              <section aria-labelledby="section-physique-vide">
                <div className="border-b border-line pb-2">
                  <h2 id="section-physique-vide" className="text-xl font-bold tracking-tight text-heading">
                    Physique (PC)
                  </h2>
                </div>
                <p className="mt-3 text-sm text-muted">
                  Aucun exercice de physique publié pour le moment.
                </p>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
