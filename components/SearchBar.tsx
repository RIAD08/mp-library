"use client";
import React, { useState, useMemo } from "react";
import Fuse from "fuse.js";
import { LibraryChapter, getChaptersBySubject, type SubjectId } from "@/data/placeholders";
import { ChapterCard } from "./ChapterCard";

type Props = {
  subject: SubjectId;
};

export function SearchBar({ subject }: Props) {
  const [query, setQuery] = useState("");
  // Results are computed directly; no state needed
  const chapters = getChaptersBySubject(subject);

  const results = useMemo(() => {
    if (!query) return [];
    const fuse = new Fuse(chapters, {
      keys: ["title", "description"],
      includeScore: true,
      threshold: 0.4,
    });
    return fuse.search(query).map(r => r.item);
  }, [query, chapters]);

  return (
    <div className="my-4">
      <input
        type="text"
        placeholder="Rechercher un chapitre…"
        className="w-full rounded border p-2"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {query && (
        <div className="mt-4 space-y-4">
          {results.length > 0 ? (
            results.map((ch) => <ChapterCard key={ch.id} chapter={ch} />)
          ) : (
            <p className="text-muted">Aucun résultat trouvé.</p>
          )}
        </div>
      )}
    </div>
  );
}
