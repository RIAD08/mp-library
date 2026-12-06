import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { PovResourceCard } from "@/components/PovResourceCard";
import { povResources, hasPublishedPovResources } from "@/data/pov";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "POV — Ressources complémentaires CPGE MP/MP*",
  description:
    "POV, l'espace indépendant de CPGE MP Library pour des contenus complémentaires et de nouveaux formats destinés aux préparationnaires MP/MP*.",
  path: "/pov",
  // Page d'attente tant qu'aucune ressource réelle n'est publiée : elle reste
  // explorable (`follow`) mais n'est pas indexée. Le drapeau repasse à `true`
  // dès l'ajout d'une ressource dans `data/pov.ts`.
  index: hasPublishedPovResources,
});

const resourceCount = povResources.length;

export default function PovPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: "POV", path: "/pov" },
        ]}
      />
      {/* Breadcrumb */}
      <nav aria-label="Fil d'Ariane" className="mb-4">
        <ol className="flex items-center gap-2 text-xs text-muted">
          <li>
            <Link href="/" className="transition-colors hover:text-brand">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-foreground" aria-current="page">
            POV
          </li>
        </ol>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-brand/10 blur-3xl dark:bg-brand/20"
        />

        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent-soft px-3.5 py-1 text-xs font-semibold text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Section indépendante
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-heading sm:text-5xl">
            POV
          </h1>
          <p className="mt-4 text-base leading-7 text-muted sm:text-lg sm:leading-8">
            Un espace dédié à des contenus complémentaires et à de nouveaux
            formats, en marge des bibliothèques de cours. Cette section est
            pensée pour accueillir des ressources POV vérifiées, ajoutées
            progressivement.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-background/70 p-4">
              <p className="text-2xl font-extrabold tabular-nums text-heading">
                {resourceCount}
              </p>
              <p className="mt-1 text-xs font-medium text-muted">
                Ressource{resourceCount > 1 ? "s" : ""} publiée
                {resourceCount > 1 ? "s" : ""}
              </p>
            </div>
            <div className="rounded-xl border border-line bg-background/70 p-4">
              <p className="text-sm font-bold text-heading">Ajout progressif</p>
              <p className="mt-1 text-xs font-medium text-muted">
                Aucun contenu de remplissage
              </p>
            </div>
            <div className="rounded-xl border border-line bg-background/70 p-4">
              <p className="text-sm font-bold text-heading">Accès libre</p>
              <p className="mt-1 text-xs font-medium text-muted">
                Sans inscription ni publicité
              </p>
            </div>
          </div>
        </div>
      </section>

      {resourceCount === 0 ? (
        <>
          {/* Empty state */}
          <section aria-labelledby="pov-etat-vide" className="mt-10">
            <div className="relative overflow-hidden rounded-3xl border border-dashed border-line bg-surface-alt/60 p-8 text-center sm:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 h-40 w-72 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"
              />

              <div className="relative">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/30 bg-accent-soft text-accent">
                  <svg
                    className="h-7 w-7"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"
                    />
                  </svg>
                </div>

                <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  En préparation
                </span>

                <h2
                  id="pov-etat-vide"
                  className="mt-4 text-2xl font-bold tracking-tight text-heading sm:text-3xl"
                >
                  Les ressources POV arrivent bientôt
                </h2>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
                  La page est déjà en place et prête à recevoir ses premiers
                  contenus. Aucune ressource n&apos;est publiée pour le moment,
                  et aucun document fictif n&apos;est affiché pour remplir
                  l&apos;interface.
                </p>

                <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link
                    href="/maths"
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-on-brand shadow-sm transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand sm:w-auto"
                  >
                    Explorer les Mathématiques
                  </Link>
                  <Link
                    href="/physique"
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-line bg-surface px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand sm:w-auto"
                  >
                    Explorer la Physique
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* How the section is prepared */}
          <section aria-labelledby="pov-structure" className="mt-10">
            <div className="border-b border-line pb-3">
              <h2
                id="pov-structure"
                className="text-xl font-bold tracking-tight text-heading"
              >
                Une section prête pour la suite
              </h2>
              <p className="mt-1 text-sm text-muted">
                L&apos;infrastructure éditoriale est en place ; seuls les contenus
                réels manquent.
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <article className="rounded-2xl border border-line bg-surface p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand dark:bg-brand/20 dark:text-accent">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5z"
                    />
                    <path strokeLinecap="round" d="M8 9h8M8 13h8M8 17h5" />
                  </svg>
                </div>
                <h3 className="mt-3 text-base font-semibold text-heading">
                  Une page dédiée
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">
                  POV dispose de sa propre page, accessible depuis la navigation
                  principale et le plan du site.
                </p>
              </article>

              <article className="rounded-2xl border border-line bg-surface p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand dark:bg-brand/20 dark:text-accent">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h10M4 18h7"
                    />
                  </svg>
                </div>
                <h3 className="mt-3 text-base font-semibold text-heading">
                  Une structure claire
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">
                  Chaque future ressource précisera sa catégorie, son format, sa
                  description et son lien de consultation.
                </p>
              </article>

              <article className="rounded-2xl border border-line bg-surface p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand dark:bg-brand/20 dark:text-accent">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 8v5l3 2"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="mt-3 text-base font-semibold text-heading">
                  Un ajout progressif
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-muted">
                  Les contenus seront publiés au fur et à mesure de leur
                  vérification, sans précipitation ni remplissage.
                </p>
              </article>
            </div>
          </section>
        </>
      ) : (
        <section aria-labelledby="pov-ressources" className="mt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
            <h2
              id="pov-ressources"
              className="text-xl font-bold tracking-tight text-heading"
            >
              Ressources POV
            </h2>
            <span className="text-xs font-medium text-muted">
              {resourceCount} ressource{resourceCount > 1 ? "s" : ""}
            </span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {povResources.map((resource) => (
              <PovResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
