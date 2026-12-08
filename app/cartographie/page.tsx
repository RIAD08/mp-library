import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { CurriculumMap } from "@/components/CurriculumMap";
import { curriculumNodes } from "@/data/curriculum-map";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cartographie du programme MP/MP* — Mathématiques et Physique",
  description:
    "Carte interactive du programme MP/MP* : chapitres de mathématiques et de physique, cours essentiels, résumés, exercices associés et progression personnelle. Relations issues des catalogues du site, sans prérequis officiels inventés.",
  path: "/cartographie",
});

export default function CartographiePage() {
  const mathsCount = curriculumNodes.filter((n) => n.profile.subject === "maths").length;
  const physiqueCount = curriculumNodes.filter((n) => n.profile.subject === "physique").length;

  return (
    <div className="carto-sans mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: "Cartographie du programme", path: "/cartographie" },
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
            Cartographie du programme
          </li>
        </ol>
      </nav>

      <div className="border-b border-line pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Programme MP / MP*
        </div>
        <h1 className="mt-3 font-sans text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          Cartographie du programme
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted">
          Explorez les chapitres de Mathématiques et de Physique, consultez les
          ressources disponibles et suivez votre progression.
        </p>
        <p className="mt-1 text-sm text-muted">
          {mathsCount} chapitres de mathématiques · {physiqueCount} chapitres de physique.
        </p>
        <aside className="mt-4 rounded-xl border border-line bg-notice p-4">
          <p className="text-sm leading-6 text-muted">
            <strong className="font-semibold text-foreground">Provenance des relations :</strong>{" "}
            les associations cours/résumés/exercices viennent des catalogues du
            site ; les regroupements par partie sont une inférence de la
            plateforme. Aucun prérequis officiel n&apos;est revendiqué faute de
            source programme vérifiée dans le dépôt — ils sont affichés
            « Non disponible ».
          </p>
        </aside>
      </div>

      <CurriculumMap />
    </div>
  );
}
