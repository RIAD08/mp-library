"use client";

import { useMemo, useState } from "react";
import Fuse from "fuse.js";
import { ChapterCard } from "@/components/ChapterCard";
import { SearchBar } from "@/components/SearchBar";
import {
  contests,
  type Contest,
  type LibraryChapter,
  type SubjectId,
  type MathCategory,
} from "@/data/placeholders";

type Filter = "tous" | Contest;

const filters: { id: Filter; label: string }[] = [
  { id: "tous", label: "Tous les chapitres" },
  ...contests.map((contest) => ({ id: contest.id, label: contest.label })),
];

/** Short factual summaries of the two maths categories, based on the PDFs present. */
const mathCategoryIntros: Record<MathCategory, string> = {
  Algèbre:
    "Fiches de révision d'algèbre pour la CPGE MP/MP* : réduction des endomorphismes, algèbre linéaire, espaces préhilbertiens réels et géométrie euclidienne.",
  Analyse:
    "Fiches de révision d'analyse pour la CPGE MP/MP* : intégrales, séries entières et de fonctions, et équations différentielles.",
};

function countLabel(count: number, fictional: boolean, subject?: SubjectId) {
  if (fictional) {
    if (count === 0) return "Aucun document d'exemple pour ce filtre.";
    if (count === 1) return "1 document d'exemple affiché.";
    return `${count} documents d'exemple affichés.`;
  }

  if (count === 0) {
    if (subject === "maths") {
      return "Aucun document disponible pour cette sélection pour le moment.";
    }
    return "Aucun cours pour ce filtre. Les 27 cours restent visibles sous « Tous les chapitres ».";
  }
  if (count === 1) {
    return subject === "maths" ? "1 document disponible." : "1 cours disponible.";
  }
  return subject === "maths" ? `${count} documents disponibles.` : `${count} cours disponibles.`;
}

export function SubjectLibrary({
  chapters,
  fictional,
  subject,
}: {
  chapters: LibraryChapter[];
  fictional: boolean;
  subject: SubjectId;
}) {
  const [filter, setFilter] = useState<Filter>("tous");
  const [query, setQuery] = useState("");
  // Category filter for Mathématiques (Analyse / Algèbre). "tous" means no filter.
  const [category, setCategory] = useState<"tous" | MathCategory>("tous");

  const visibleChapters = useMemo(() => {
    const normalizedQuery = query.trim();
    const searched = normalizedQuery
      ? new Fuse(chapters, {
          keys: ["title", "description", "documents.title", "documents.fileName"],
          threshold: 0.4,
        })
          .search(normalizedQuery)
          .map((result) => result.item)
      : chapters;

    // Contest filter
    let filtered: LibraryChapter[] =
      filter === "tous"
        ? searched
        : searched
            .map((ch) => ({
              ...ch,
              documents: ch.documents.filter((doc) => doc.contest === filter),
            }))
            .filter((ch) => ch.documents.length > 0);

    // Category filter for maths only
    if (subject === "maths" && category !== "tous") {
      filtered = filtered.filter((ch) => ch.category === category);
    }
    return filtered;
  }, [chapters, filter, category, subject, query]);

  const documentCount = visibleChapters.reduce((total, ch) => total + ch.documents.length, 0);

  return (
    <div className="mt-8">
      <SearchBar value={query} onChange={setQuery} />

      {/* Filters bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label={fictional ? "Filtrer les documents d'exemple par concours" : "Filtrer les cours"} className="flex flex-wrap items-center gap-1.5">
          {filters.map((item) => {
            const selected = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(item.id)}
                className={`min-h-9 rounded-lg px-3.5 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-brand ${
                  selected ? "bg-brand text-on-brand shadow-xs" : "border border-line bg-surface text-foreground/80 hover:bg-surface-alt hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className="text-xs font-medium text-muted">
          {countLabel(documentCount, fictional, subject)}
        </p>
      </div>

      {/* Category tabs – only for Mathématiques */}
      {subject === "maths" && (
        <div className="mt-2 flex flex-wrap gap-2">
          {(["tous", "Analyse", "Algèbre"] as const).map((cat) => {
            const selected = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={selected}
                onClick={() => setCategory(cat)}
                className={`min-h-8 rounded px-3 text-xs font-medium transition ${
                  selected ? "bg-brand text-on-brand" : "border border-line bg-surface text-foreground/80 hover:bg-surface-alt"
                }`}
              >
                {cat === "tous" ? "Toutes les catégories" : cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Chapters list */}
      {visibleChapters.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-surface p-8 text-center">
          <p className="text-sm font-medium text-foreground">
            {fictional
              ? "Aucun document d'exemple pour ce filtre."
              : subject === "maths"
                ? "Aucun document disponible pour cette sélection pour le moment."
                : "Aucun cours classé spécifiquement sous ce concours."}
          </p>
          <p className="mt-1 text-xs text-muted">
            {fictional
              ? "Cliquez sur Tous les chapitres pour afficher l'ensemble du contenu de démonstration."
              : subject === "maths"
                ? "Cliquez sur « Toutes les catégories » pour réafficher l'ensemble des chapitres disponibles."
                : "Cliquez sur Tous les chapitres pour afficher les 27 cours."}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter("tous");
              setCategory("tous");
              setQuery("");
            }}
            className="mt-4 inline-flex min-h-9 items-center justify-center rounded-lg bg-brand px-4 text-xs font-semibold text-on-brand hover:bg-brand-strong"
          >
            Réafficher tous les cours
          </button>
        </div>
      ) : subject === "maths" ? (
        <div className="mt-6 space-y-10">
          {(["Algèbre", "Analyse"] as const).map((mathCategory) => {
            const group = visibleChapters.filter(
              (chapter) => chapter.category === mathCategory,
            );
            if (group.length === 0) return null;

            const groupDocumentCount = group.reduce(
              (total, chapter) => total + chapter.documents.length,
              0,
            );
            const headingId = `categorie-${mathCategory.toLowerCase()}`;

            return (
              <section key={mathCategory} aria-labelledby={headingId}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
                  <h2
                    id={headingId}
                    className="text-lg font-bold tracking-tight text-heading"
                  >
                    {mathCategory}
                  </h2>
                  <span className="text-xs font-medium text-muted">
                    {groupDocumentCount} document
                    {groupDocumentCount > 1 ? "s" : ""}
                  </span>
                </div>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
                  {mathCategoryIntros[mathCategory]}
                </p>
                <div className="mt-4 space-y-4">
                  {group.map((chapter) => (
                    <ChapterCard
                      key={chapter.id}
                      chapter={chapter}
                      headingLevel={3}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {visibleChapters.map((chapter) => (
            <ChapterCard key={chapter.id} chapter={chapter} />
          ))}
        </div>
      )}
    </div>
  );
}
