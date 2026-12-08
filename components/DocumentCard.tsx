import { FavoriteButton } from "@/components/FavoriteButton";
import { courseLabel, fictionLabel, type LibraryDocument } from "@/data/placeholders";
import { recordRecentView } from "@/lib/personal";

export function DocumentCard({
  document,
  hideTitle = false,
}: {
  document: LibraryDocument;
  /** Évite la répétition du titre du chapitre lorsque les deux sont identiques. */
  hideTitle?: boolean;
}) {
  const kind = document.kind ?? courseLabel;
  const downloadHref = document.href?.startsWith("/api/maths-essentiels/")
    ? `${document.href}?download=1`
    : document.href;
  // Assets hébergés via GitHub Releases : réponse en pièce jointe (download),
  // pas de visionneuse inline — le libellé honnête est donc « Télécharger ».
  const isReleaseAsset = Boolean(document.href?.includes("/releases/download/"));

  if (document.href && document.fileName) {
    return (
      <article className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface-alt/50 p-4 transition-all hover:bg-surface-alt/80 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-brand/10 p-2 text-brand dark:bg-brand/20 dark:text-accent shrink-0 mt-0.5">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                {kind} PDF
              </span>
              {document.contest && (
                <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold text-muted">
                  {document.contest}
                </span>
              )}
            </div>
            {!hideTitle && (
              <h3
                className="mt-0.5 break-words text-sm font-semibold text-foreground"
                title={document.fileName}
              >
                {document.title}
              </h3>
            )}
            <p className="mt-1 text-xs text-muted">
              {isReleaseAsset
                ? "Document PDF en téléchargement direct (hébergement GitHub Releases)."
                : "Document PDF à consulter ou télécharger."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:shrink-0">
          <a
            href={document.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              recordRecentView({
                href: document.href as string,
                title: document.title,
                ts: Date.now(),
              })
            }
            aria-label={
              isReleaseAsset
                ? `Télécharger ${document.title} (PDF)`
                : `Consulter ${document.title} (PDF, nouvel onglet)`
            }
            download={isReleaseAsset ? document.fileName : undefined}
            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-on-brand shadow-xs transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span>{isReleaseAsset ? "Télécharger" : "Consulter"}</span>
          </a>
          <a
            href={downloadHref}
            download={document.fileName}
            aria-label={`Télécharger ${document.title} (PDF)`}
            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Télécharger</span>
          </a>
          <FavoriteButton resourceId={document.href} title={document.title} />
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-xl border border-line bg-surface-alt/40 p-4">
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
          {fictionLabel}
        </span>
        {document.contest && (
          <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold text-muted">
            {document.contest}
          </span>
        )}
      </div>
      <h3 className="mt-1 text-sm font-semibold text-foreground">
        {document.title}
      </h3>
      <p className="mt-1 text-xs leading-5 text-muted">
        Document d&apos;exemple pour la maquette.
      </p>
    </article>
  );
}
