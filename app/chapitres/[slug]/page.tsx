import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { ChapterJsonLd } from "@/components/ChapterJsonLd";
import {
  chapterPath,
  chapterProfiles,
  chapterSlug,
  getChapterProfileBySlug,
  type ChapterProfile,
} from "@/data/chapter-profiles";
import { chapterGuides } from "@/data/chapter-guides";
import { curriculumNodes } from "@/data/curriculum-map";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return chapterProfiles.map((profile) => ({ slug: chapterSlug(profile) }));
}

function partFor(profile: ChapterProfile): string | null {
  return curriculumNodes.find((n) => n.profile.id === profile.id)?.part ?? null;
}

/**
 * Chapitres voisins dans le même regroupement du catalogue : même partie
 * (Physique, `physicsChapterParts`) ou même bloc de numérotation
 * (Mathématiques, présentation uniquement). Provenance affichée telle
 * quelle dans la page — jamais présentée comme programme officiel.
 */
function catalogueNeighbours(profile: ChapterProfile): ChapterProfile[] {
  const node = curriculumNodes.find((n) => n.profile.id === profile.id);
  if (node?.part) {
    return (node.relatedIds ?? [])
      .map((id) => chapterProfiles.find((p) => p.id === id))
      .filter((p): p is ChapterProfile => Boolean(p));
  }
  // Bloc de numérotation : réservé aux mathématiques (les parties de
  // physique sont couvertes ci-dessus ; sans partie mappée, aucun voisin).
  if (profile.subject !== "maths") return [];
  const bloc = profile.num <= 9 ? [1, 9] : [10, 18];
  return chapterProfiles
    .filter(
      (p) =>
        p.subject === profile.subject &&
        p.id !== profile.id &&
        p.num >= bloc[0] &&
        p.num <= bloc[1],
    )
    .sort((a, b) => a.num - b.num);
}

function detailFor(profile: ChapterProfile): string {
  const resumeCount = profile.summaries.length;
  const exerciseCount = profile.exercises.length;
  const part = partFor(profile);
  return `${profile.subjectLabel} MP/MP* — ${profile.title} : ${profile.essential.detail}${
    part ? `, regroupé dans la partie « ${part} » du catalogue du site` : ""
  }. ${
    resumeCount > 0
      ? `${resumeCount} résumé${resumeCount > 1 ? "s" : ""} associé${resumeCount > 1 ? "s" : ""} au catalogue`
      : "Aucun résumé associé dans le catalogue"
  } ; ${
    exerciseCount > 0
      ? `${exerciseCount} exercice${exerciseCount > 1 ? "s" : ""} associé${exerciseCount > 1 ? "s" : ""}`
      : "aucun exercice associé dans le catalogue"
  }.`;
}

function siblingsFor(profile: ChapterProfile) {
  const siblings = chapterProfiles
    .filter((p) => p.subject === profile.subject)
    .sort((a, b) => a.num - b.num);
  const index = siblings.findIndex((p) => p.id === profile.id);
  return {
    previous: index > 0 ? siblings[index - 1] : undefined,
    next: index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : undefined,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const profile = getChapterProfileBySlug(slug);
  if (!profile) return {};
  return pageMetadata({
    title: `${profile.title} — Cours ${profile.subjectLabel} MP/MP* en PDF`,
    description: detailFor(profile),
    path: chapterPath(profile),
  });
}

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = getChapterProfileBySlug(slug);
  if (!profile) notFound();

  const subjectPath = profile.subject === "maths" ? "/maths" : "/physique";
  const subjectName = profile.subject === "maths" ? "Mathématiques" : "Physique";
  const { previous, next } = siblingsFor(profile);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: subjectName, path: subjectPath },
          { name: profile.title, path: chapterPath(profile) },
        ]}
      />
      <ChapterJsonLd
        title={profile.title}
        description={detailFor(profile)}
        path={chapterPath(profile)}
        subjectLabel={profile.subjectLabel}
        essentialTitle={profile.essential.title}
        essentialHref={profile.essential.href}
      />

      <nav aria-label="Fil d'Ariane" className="mb-4">
        <ol className="flex items-center gap-2 text-xs text-muted">
          <li>
            <Link href="/" className="hover:text-brand transition-colors">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={subjectPath} className="hover:text-brand transition-colors">
              {subjectName}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-foreground" aria-current="page">
            {profile.title}
          </li>
        </ol>
      </nav>

      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        {profile.subjectLabel} · Chapitre {String(profile.num).padStart(2, "0")}
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
        {profile.title}
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-muted">{detailFor(profile)}</p>

      <div className="mt-8 space-y-4">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold text-heading">Cours essentiel</h2>
          <p className="mt-2 text-sm leading-6 text-muted">{profile.essential.detail}</p>
          <p className="mt-1 text-xs text-muted">
            {profile.subject === "maths"
              ? "Source : Mathématiques MP-MP*. Tout-en-un (Deschamps, Moulin, Warusfel et collab.) — voir Sources et droits."
              : "Source : Physique. Tout-en-un MP/MP* (Salamito, Sanz, Vandenbrouck, Tuloup) — voir Sources et droits."}{" "}
            <Link href="/sources" className="font-semibold text-brand hover:underline">
              Sources et droits
            </Link>
          </p>
          <p className="mt-3">
            <a
              href={profile.essential.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center rounded-full bg-brand px-4 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-brand"
            >
              Ouvrir le cours ({profile.essential.title})
            </a>
          </p>
        </section>

        {chapterGuides[profile.id] && (
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-lg font-bold text-heading">Repères du chapitre</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {chapterGuides[profile.id].intro}
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted">
              {chapterGuides[profile.id].notions.map((notion) => (
                <li key={notion.slice(0, 48)}>{notion}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm leading-6 text-muted">
              {chapterGuides[profile.id].exemple}
            </p>
          </section>
        )}

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold text-heading">Résumés de cours associés</h2>
          {profile.summaries.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              Non disponible pour ce chapitre dans le catalogue.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {profile.summaries.map((summary) => (
                <li key={summary.href} className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-semibold text-success">Disponible</span>
                  <a
                    href={summary.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-brand hover:underline"
                  >
                    {summary.title}
                  </a>
                  <span className="text-xs text-muted">({summary.detail})</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold text-heading">Exercices associés</h2>
          {profile.exercises.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              Non disponible pour ce chapitre dans le catalogue. Voir les{" "}
              <Link href="/exercices" className="font-semibold text-brand hover:underline">
                exercices par chapitre
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-3 space-y-3 text-sm">
              {profile.exercises.map(({ exercise }) => (
                <li key={exercise.id}>
                  <p className="font-semibold text-foreground">{exercise.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    {exercise.competition}
                    {exercise.year ? ` ${exercise.year}` : ""}
                    {exercise.years ? ` ${exercise.years.join(", ")}` : ""} —{" "}
                    {exercise.correction ? "corrigé disponible" : "sans corrigé publié"}
                  </p>
                  <p className="mt-1.5 flex flex-wrap gap-2">
                    <a
                      href={exercise.statement.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center rounded-full bg-brand px-3.5 text-xs font-semibold text-on-brand transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-brand"
                    >
                      Ouvrir l&apos;énoncé
                    </a>
                    {exercise.correction && (
                      <a
                        href={exercise.correction.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center rounded-full border border-line bg-surface px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
                      >
                        Ouvrir le corrigé associé
                      </a>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold text-heading">Organisation dans le catalogue</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            {partFor(profile)
              ? `Partie « ${partFor(profile)} » du regroupement de physique du catalogue MP Library (inférence de la plateforme, non présentée comme programme officiel).`
              : profile.subject === "maths"
                ? `Chapitre ${String(profile.num).padStart(2, "0")} du catalogue ${subjectName} de MP Library, dans le bloc de numérotation ${profile.num <= 9 ? "01–09" : "10–18"} (présentation du catalogue uniquement, aucune classification officielle revendiquée).`
                : `Chapitre ${String(profile.num).padStart(2, "0")} du catalogue ${subjectName} de MP Library.`}
          </p>
          {catalogueNeighbours(profile).length > 0 && (
            <ul className="mt-3 space-y-1.5 text-sm">
              {catalogueNeighbours(profile).map((neighbour) => (
                <li key={neighbour.id}>
                  <Link
                    href={chapterPath(neighbour)}
                    className="font-semibold text-brand hover:underline"
                  >
                    {String(neighbour.num).padStart(2, "0")} {neighbour.title}
                  </Link>
                  <span className="text-xs text-muted">
                    {" "}
                    — même regroupement du catalogue
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold text-heading">Prérequis et notions associées</h2>
          <p className="mt-2 text-sm text-muted">
            Non disponible — aucun prérequis officiel vérifié n&apos;est publié dans le
            catalogue de MP Library.
          </p>
        </section>
      </div>

      {(previous || next) && (
        <nav aria-label="Chapitres voisins dans le catalogue" className="mt-8 flex flex-wrap gap-2">
          {previous && (
            <Link
              href={chapterPath(previous)}
              className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
            >
              ← Chapitre précédent : {previous.title}
            </Link>
          )}
          {next && (
            <Link
              href={chapterPath(next)}
              className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
            >
              Chapitre suivant : {next.title} →
            </Link>
          )}
        </nav>
      )}

      <nav aria-label="Liens associés au chapitre" className="mt-8 flex flex-wrap gap-2">
        <Link
          href={subjectPath}
          className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
        >
          Tous les chapitres de {subjectName}
        </Link>
        <Link
          href="/cartographie"
          className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
        >
          Voir dans la cartographie
        </Link>
        <Link
          href="/exercices"
          className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
        >
          Exercices par chapitre
        </Link>
        <Link
          href="/ccp-enonces-corriges"
          className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
        >
          Annales CCP MP par session
        </Link>
      </nav>
    </div>
  );
}
