import { fictionLabel, type PlaceholderDocument } from "@/data/placeholders";

export function DocumentCard({ document }: { document: PlaceholderDocument }) {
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
