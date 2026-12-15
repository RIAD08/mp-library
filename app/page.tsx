import type { Metadata } from "next";
import Link from "next/link";
import { GlobalSearch } from "@/components/GlobalSearch";
import { HomePersonalSummary } from "@/components/HomePersonalSummary";
import { contests, getAvailableMathsDocumentCount, getChaptersBySubject } from "@/data/placeholders";
import { getLibraryCounts } from "@/data/search-index";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "CPGE MP Library — Cours et fiches CPGE MP/MP* au Maroc",
  description:
    "Bibliothèque gratuite pour les étudiants marocains en CPGE MP/MP* : cours de physique et fiches de maths (analyse, algèbre) en PDF, sans inscription.",
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  const counts = getLibraryCounts();
  const physiqueCount = getChaptersBySubject("physique").length;
  const mathsDocumentCount = getAvailableMathsDocumentCount();
  const mathsDocumentLabel =
    mathsDocumentCount === 0
      ? "Aucun document disponible"
      : `${mathsDocumentCount} document${mathsDocumentCount > 1 ? "s" : ""} disponible${mathsDocumentCount > 1 ? "s" : ""}`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Hero Section — Design F : dégradé violet/bleu sobre, illustration académique */}
      <section className="hero-surface rounded-3xl border border-line p-6 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="text-center sm:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent-soft px-3.5 py-1 text-xs font-semibold text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              CPGE Maroc · Filière MP & MP*
            </div>
            <h1 className="mt-4 text-[2rem] font-extrabold leading-tight tracking-tight text-heading sm:text-5xl sm:leading-tight">
              L&apos;excellence académique pour les préparationnaires
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">
              <strong className="text-foreground font-semibold">CPGE MP Library</strong>{" "}
              rassemble les cours, les résumés et les fiches de révision pour les
              étudiants marocains en classes préparatoires. Un accès 100% libre,
              gratuit et sans distraction.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              <Link
                href="/physique"
                className="gradient-brand inline-flex min-h-12 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-on-brand shadow-sm transition-all hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
              >
                Explorer la Physique ({physiqueCount} cours)
              </Link>
              <Link
                href="/maths"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line bg-surface px-5 text-sm font-semibold text-foreground transition-all hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
              >
                Consulter les Mathématiques
              </Link>
            </div>
            <dl className="mt-8 grid max-w-xl grid-cols-3 gap-2 text-left">
              {[
                {
                  label: "Ressources",
                  value: counts.total,
                  hint: "71 cours et résumés + 142 annales CCP référencées (Maths et Physique PC)",
                },
                { label: "Cours essentiels", value: counts.maths.cours + counts.physique.cours },
                { label: "Résumés de cours", value: counts.maths.resume + counts.physique.resume },
              ].map((stat) => (
                <div
                  key={stat.label}
                  title={"hint" in stat ? stat.hint : undefined}
                  className="rounded-xl border border-line bg-surface/80 px-3 py-2.5"
                >
                  <dt className="text-[11px] font-medium text-muted">{stat.label}</dt>
                  <dd className="text-xl font-bold text-heading">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <svg
            aria-hidden="true"
            viewBox="0 0 300 220"
            className="mx-auto hidden w-full max-w-[300px] lg:block"
          >
            <defs>
              <linearGradient id="heroGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" style={{ stopColor: "var(--brand)" }} />
                <stop offset="100%" style={{ stopColor: "var(--accent)" }} />
              </linearGradient>
            </defs>
            <g fill="none" stroke="url(#heroGrad)" strokeWidth="1.6" opacity="0.85">
              <ellipse cx="150" cy="110" rx="118" ry="46" />
              <ellipse cx="150" cy="110" rx="118" ry="46" transform="rotate(38 150 110)" />
              <ellipse cx="150" cy="110" rx="118" ry="46" transform="rotate(-38 150 110)" />
            </g>
            <circle cx="150" cy="110" r="9" fill="url(#heroGrad)" />
            <circle cx="226" cy="68" r="5" fill="url(#heroGrad)" />
            <circle cx="76" cy="150" r="4" fill="url(#heroGrad)" />
            <text
              x="150"
              y="196"
              textAnchor="middle"
              fontSize="30"
              fontFamily="Georgia, Times, serif"
              fill="var(--heading)"
              opacity="0.75"
            >
              Σ · π · ∞
            </text>
          </svg>
        </div>
      </section>

      <GlobalSearch />

      {/* Note d'intégrité académique */}
      <aside className="mt-12 rounded-2xl border border-line bg-notice p-5 sm:p-6 transition-colors">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 rounded-lg bg-accent/20 p-1.5 text-accent shrink-0">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-semibold text-heading">
              Transparence sur les ressources disponibles
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              La section <strong className="text-foreground">Physique</strong> propose {physiqueCount} cours
              complets au format PDF, téléchargeables et consultables. La section{" "}
              <strong className="text-foreground">Mathématiques</strong> propose des documents
              réels au format PDF, et d’autres chapitres seront ajoutés progressivement.
            </p>
          </div>
        </div>
      </aside>

      {/* Section : Choisir une matière */}
      <section aria-labelledby="matieres-titre" className="mt-14">
        <div className="flex items-end justify-between border-b border-line pb-4">
          <div>
            <h2 id="matieres-titre" className="text-2xl font-bold tracking-tight text-heading">
              Bibliothèques par matière
            </h2>
            <p className="mt-1 text-sm text-muted">
              Sélectionnez une discipline pour accéder aux chapitres et documents.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {/* Carte Physique */}
          <article className="group relative flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-xs transition-all hover:border-brand/50 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand dark:bg-brand/20 dark:text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand dark:bg-accent" />
                  {physiqueCount} cours disponibles
                </span>
                <span className="text-xs font-medium text-muted">Programme MP</span>
              </div>
              <h3 className="mt-4 text-2xl font-bold text-heading group-hover:text-brand transition-colors">
                Physique
              </h3>
              <p className="mt-3 text-sm leading-6 text-muted">
                Mécanique des référentiels non-galiléens, Électromagnétisme, Ondes lumineuses,
                Interférences, Électronique, Thermodynamique des systèmes ouverts et Mécanique quantique.{" "}
                {counts.physique.cours} cours essentiels · {counts.physique.resume} résumés.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-line/60 flex items-center justify-between">
              <span className="text-xs text-muted">PDF téléchargeables & consultables</span>
              <Link
                href="/physique"
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-brand px-4 text-xs font-semibold text-on-brand transition-colors hover:bg-brand-strong"
              >
                Ouvrir la Physique →
              </Link>
            </div>
          </article>

          {/* Carte Mathématiques */}
          <article className="group relative flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-xs transition-all hover:border-accent/50 hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {mathsDocumentLabel}
                </span>
                <span className="text-xs font-medium text-muted">Programme MP / MP*</span>
              </div>
              <h3 className="mt-4 text-2xl font-bold text-heading group-hover:text-accent transition-colors">
                Mathématiques
              </h3>
              <p className="mt-3 text-sm leading-6 text-muted">
                Deux catégories claires — Algèbre et Analyse — avec des fiches de
                révision réelles au format PDF. {counts.maths.cours} cours
                essentiels · {counts.maths.resume} résumés.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-line/60 flex items-center justify-between">
              <span className="text-xs text-muted">Fiches PDF consultables et téléchargeables</span>
              <Link
                href="/maths"
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-line bg-surface-alt px-4 text-xs font-semibold text-foreground transition-colors hover:bg-surface"
              >
                Ouvrir les Maths →
              </Link>
            </div>
          </article>
        </div>
      </section>

      <HomePersonalSummary />

      {/* Section : POV */}
      <section aria-labelledby="pov-titre" className="mt-14">
        <article className="relative overflow-hidden rounded-2xl border border-line bg-surface p-6 shadow-xs sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1 bg-accent sm:w-1.5"
          />

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Nouvelle section
              </span>
              <h2
                id="pov-titre"
                className="mt-3 text-2xl font-bold tracking-tight text-heading"
              >
                POV
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Un espace indépendant dédié à des contenus complémentaires et à
                de nouveaux formats. La page est prête ; les premières
                ressources seront publiées prochainement, sans contenu fictif.
              </p>
            </div>

            <div className="shrink-0 md:text-right">
              <Link
                href="/pov"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-on-brand shadow-sm transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand md:w-auto"
              >
                Découvrir POV →
              </Link>
              <p className="mt-2 text-xs font-medium text-muted">
                Aucune ressource publiée pour le moment
              </p>
            </div>
          </div>
        </article>
      </section>

      {/* Section : Concours ciblés */}
      <section aria-labelledby="concours-titre" className="mt-14">
        <h2 id="concours-titre" className="text-2xl font-bold tracking-tight text-heading">
          Préparation aux concours CPGE
        </h2>
        <p className="mt-1 text-sm text-muted">
          Ressources et repères liés aux concours suivis par les préparationnaires MP/MP*, selon les contenus effectivement publiés.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {contests.map((contest) => (
            <Link
              key={contest.id}
              href={contest.href}
              className="group rounded-2xl border border-line bg-surface p-5 transition-all hover:border-brand/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-brand"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-heading group-hover:text-brand transition-colors">{contest.label}</h3>
                <span className="rounded-md border border-line px-2 py-0.5 text-[11px] font-semibold text-muted">
                  Filière MP
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-muted">{contest.fullLabel}</p>
              <p className="mt-3 text-xs leading-5 text-muted">
                {contest.description}
              </p>
              <span className="mt-4 inline-flex text-xs font-semibold text-brand">
                Voir les ressources →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Section : Méthode & Engagement */}
      <section aria-labelledby="mission-titre" className="mt-14">
        <div className="rounded-2xl border border-line bg-surface-alt/70 p-6 sm:p-8">
          <h2 id="mission-titre" className="text-2xl font-bold tracking-tight text-heading">
            L&apos;esprit CPGE MP Library
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand dark:bg-brand/20 dark:text-accent font-bold">
                1
              </div>
              <h3 className="mt-3 text-base font-semibold text-heading">
                Rigueur scientifique
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-muted">
                Des énoncés clairs, des théorèmes précis et aucun contenu approximatif inventé.
              </p>
            </div>

            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand dark:bg-brand/20 dark:text-accent font-bold">
                2
              </div>
              <h3 className="mt-3 text-base font-semibold text-heading">
                Accès libre & universel
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-muted">
                Accessible à chaque étudiant, quel que soit son lycée d&apos;origine au Maroc, sans abonnement.
              </p>
            </div>

            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand dark:bg-brand/20 dark:text-accent font-bold">
                3
              </div>
              <h3 className="mt-3 text-base font-semibold text-heading">
                Confort de lecture
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-muted">
                Typographie étudiée, thèmes clair et sombre reposants pour limiter la fatigue visuelle.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
