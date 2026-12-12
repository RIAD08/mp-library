import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { PersonalSpace } from "@/components/PersonalSpace";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Mon espace — Favoris, progression et minuteurs d'étude",
  description:
    "Espace personnel local MP Library : favoris, consultations récentes, progression par chapitre, planificateur et double compteur de temps d'étude. Sans compte, données uniquement dans ce navigateur.",
  path: "/espace",
  // Page-outil personnelle (données locales au navigateur, aucun contenu
  // éditorial serveur) : hors indexation, comme /feedback et /pov.
  index: false,
});

export default function EspacePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: "Mon espace", path: "/espace" },
        ]}
      />

      <nav aria-label="Fil d'Ariane" className="mb-4">
        <ol className="flex items-center gap-2 text-xs text-muted">
          <li>
            <Link href="/" className="hover:text-brand transition-colors">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-foreground" aria-current="page">
            Mon espace
          </li>
        </ol>
      </nav>

      <div className="border-b border-line pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Espace personnel local
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          Mon espace
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted">
          Favoris, consultations récentes, progression, parcours d&apos;étude,
          planificateur et double compteur de temps — sans compte, avec des
          données stockées uniquement dans ce navigateur.
        </p>
      </div>

      <Suspense
        fallback={
          <p className="mt-6 text-sm text-muted">
            Chargement de votre espace personnel…
          </p>
        }
      >
        <PersonalSpace />
      </Suspense>
    </div>
  );
}
