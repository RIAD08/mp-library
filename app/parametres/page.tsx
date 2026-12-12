import type { Metadata } from "next";
import Link from "next/link";
import { AppearanceSettings } from "@/components/AppearanceSettings";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Paramètres — Personnalisation de l'apparence",
  description:
    "Personnalisez MP Library : thème clair, sombre ou système, et couleur d'accent libre (spectre complet, HEX, RGB, HSL) avec aperçu en direct. Préférences locales, sans compte.",
  path: "/parametres",
  // Page-outil de préférences locales (aucun contenu éditorial) : hors
  // indexation, comme /espace, /feedback et /pov.
  index: false,
});

export default function ParametresPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: "Paramètres", path: "/parametres" },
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
            Paramètres
          </li>
        </ol>
      </nav>

      <div className="border-b border-line pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Paramètres
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          Personnalisation de l&apos;apparence
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted">
          Thème et couleur d&apos;accent, indépendants et persistés dans ce
          navigateur — aucune connexion requise.
        </p>
      </div>

      <AppearanceSettings />
    </div>
  );
}
