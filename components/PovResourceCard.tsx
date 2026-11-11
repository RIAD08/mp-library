import Link from "next/link";
import type { PovResource } from "@/data/pov";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function isExternal(href: string) {
  return /^https?:\/\//i.test(href);
}

export function PovResourceCard({ resource }: { resource: PovResource }) {
  const linkClassName =
    "inline-flex min-h-10 items-center justify-center rounded-lg bg-brand px-4 text-xs font-semibold text-on-brand transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand";
  const external = isExternal(resource.href);
  const publishedAt = resource.publishedAt
    ? dateFormatter.format(new Date(`${resource.publishedAt}T00:00:00`))
    : null;

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-xs transition-all hover:border-brand/40 hover:shadow-md sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {resource.category}
        </span>
        <span className="rounded-md border border-line px-2 py-0.5 text-[11px] font-semibold text-muted">
          {resource.format}
        </span>
      </div>

      <h2 className="mt-3 break-words text-lg font-bold tracking-tight text-heading">
        {resource.title}
      </h2>
      <p className="mt-2 flex-1 break-words text-sm leading-6 text-muted">
        {resource.description}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-4">
        <span className="text-xs text-muted">
          {publishedAt ? `Publié le ${publishedAt}` : "Ressource POV"}
        </span>
        {external ? (
          <a
            href={resource.href}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
          >
            Consulter
            <span className="sr-only"> (nouvel onglet)</span>
          </a>
        ) : (
          <Link href={resource.href} className={linkClassName}>
            Consulter
          </Link>
        )}
      </div>
    </article>
  );
}
