import {
  courseLabel,
  fictionLabel,
  type LibraryChapter,
} from "@/data/placeholders";
import { DocumentCard } from "@/components/DocumentCard";

export function ChapterCard({ chapter }: { chapter: LibraryChapter }) {
  const headingId = `${chapter.id}-titre`;

  return (
    <article
      aria-labelledby={headingId}
      className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">
        {chapter.fictional ? fictionLabel : courseLabel}
      </p>
      <h2 id={headingId} className="mt-2 text-2xl font-semibold tracking-tight">
        {chapter.title}
      </h2>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted">
        {chapter.description}
      </p>
      <ul className="mt-5 grid gap-3">
        {chapter.documents.map((document) => (
          <li key={document.id}>
            <DocumentCard document={document} />
          </li>
        ))}
      </ul>
    </article>
  );
}
