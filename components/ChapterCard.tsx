import { courseLabel, fictionLabel, type LibraryChapter } from "@/data/placeholders";
import { DocumentCard } from "@/components/DocumentCard";

export function ChapterCard({
  chapter,
  headingLevel = 2,
}: {
  chapter: LibraryChapter;
  headingLevel?: 2 | 3;
}) {
  const headingId = `${chapter.id}-titre`;
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const kindLabel = chapter.fictional ? fictionLabel : (chapter.kind ?? courseLabel);

  return (
    <article aria-labelledby={headingId} className="rounded-2xl border border-line bg-surface p-5 shadow-xs transition-all hover:border-line/80 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {kindLabel}
        </span>
        {chapter.fictional && chapter.documents.length === 0 && (
          <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-yellow-200 px-2.5 py-0.5 text-[11px] font-medium text-yellow-900">
            En préparation
          </span>
        )}
        <span className="text-[11px] font-medium text-muted">
          {chapter.documents.length} document{chapter.documents.length > 1 ? "s" : ""}
        </span>
      </div>

      <Heading id={headingId} className="mt-3 text-xl font-bold tracking-tight text-heading">
        {chapter.title}
      </Heading>
      <p className="mt-1.5 max-w-3xl break-words text-sm leading-6 text-muted">
        {chapter.description}
      </p>

      <ul className="mt-5 grid gap-3">
        {chapter.documents.map((document) => (
          <li key={document.id}>
            <DocumentCard document={document} hideTitle={document.title === chapter.title} />
          </li>
        ))}
      </ul>
    </article>
  );
}
