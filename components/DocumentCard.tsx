import { courseLabel, fictionLabel, type LibraryDocument } from "@/data/placeholders";

export function DocumentCard({ document }: { document: LibraryDocument }) {
  if (document.href && document.fileName) {
    return (
      <article className="rounded-xl border border-line bg-background p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">
          {courseLabel}
        </p>
        <h3 className="mt-2 text-base font-semibold text-foreground">
          {document.fileName}
        </h3>
        <p className="mt-3 text-sm leading-6 text-muted">
          Aucun concours. Vous pouvez consulter le PDF ou le télécharger.
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <a
            href={document.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-on-brand hover:bg-brand-strong"
          >
            Consulter
          </a>
          <a
            href={document.href}
            download={document.fileName}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-foreground hover:bg-background"
          >
            Télécharger
          </a>
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-xl border border-line bg-background p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-accent">
        {fictionLabel}
      </p>
      <h3 className="mt-2 text-base font-semibold text-foreground">
        {document.title}
      </h3>
      <p className="mt-3 inline-flex min-h-8 items-center rounded-full border border-line bg-surface px-3 text-sm font-semibold">
        {document.contest}
      </p>
      <p className="mt-3 text-sm leading-6 text-muted">
        Fiche d&apos;exemple. Ceci n&apos;est pas un document réel : il n&apos;y
        a ni énoncé, ni correction.
      </p>
    </article>
  );
}
