"use client";

import { useMemo, useState } from "react";
import { ChapterCard } from "@/components/ChapterCard";
import {
  contests,
  type Contest,
  type PlaceholderChapter,
} from "@/data/placeholders";

type Filter = "tous" | Contest;

const filters: { id: Filter; label: string }[] = [
  { id: "tous", label: "Tous" },
  ...contests.map((contest) => ({ id: contest, label: contest })),
];

function countLabel(count: number) {
  if (count === 0) {
    return "Aucun document d'exemple pour ce filtre.";
  }
  if (count === 1) {
    return "1 document d'exemple affiché.";
  }
  return `${count} documents d'exemple affichés.`;
}

export function SubjectLibrary({
  chapters,
}: {
  chapters: PlaceholderChapter[];
}) {
  const [filter, setFilter] = useState<Filter>("tous");

  const visibleChapters = useMemo(() => {
    if (filter === "tous") {
      return chapters;
    }
    return chapters
      .map((chapter) => ({
        ...chapter,
        documents: chapter.documents.filter(
          (document) => document.contest === filter,
        ),
      }))
      .filter((chapter) => chapter.documents.length > 0);
  }, [chapters, filter]);

  const documentCount = visibleChapters.reduce(
    (total, chapter) => total + chapter.documents.length,
    0,
  );

  return (
    <div className="mt-8">
      <div
        role="group"
        aria-label="Filtrer les documents d'exemple par concours"
        className="flex flex-wrap gap-2"
      >
        {filters.map((item) => {
          const selected = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setFilter(item.id)}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold ${
                selected
                  ? "bg-brand text-on-brand"
                  : "border border-line bg-surface text-foreground hover:bg-background"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-4 text-sm text-muted">
        {countLabel(documentCount)}
      </p>
      {visibleChapters.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line bg-surface p-6 text-base">
          Aucun document d&apos;exemple pour ce filtre.
        </p>
      ) : (
        <div className="mt-6 space-y-5">
          {visibleChapters.map((chapter) => (
            <ChapterCard key={chapter.id} chapter={chapter} />
          ))}
        </div>
      )}
    </div>
  );
}
