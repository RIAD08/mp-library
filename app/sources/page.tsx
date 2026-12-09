import type { Metadata } from "next";
import Link from "next/link";

import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sources, provenance et droits — MP Library",
  description:
    "Origine et mode de publication des ressources de MP Library : cours essentiels, résumés, exercices et annales CCP (liens officiels, corrections externes, contenus originaux MP Library).",
  path: "/sources",
});

export default function SourcesPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: "Sources et droits", path: "/sources" },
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
            Sources et droits
          </li>
        </ol>
      </nav>

      <h1 className="text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
        Sources, provenance et droits
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-muted">
        Cette page décrit factuellement d&apos;où viennent les ressources publiées
        sur MP Library et comment elles sont diffusées. Elle ne constitue pas un avis juridique. Pour toute question de droits, contactez le responsable du
        projet via la page{" "}
        <Link href="/feedback" className="font-semibold text-brand hover:underline">
          Feedback
        </Link>
        .
      </p>

      <div className="mt-8 space-y-4">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold text-heading">Cours essentiels</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
            <li>
              <strong className="text-foreground">Mathématiques (18 chapitres)</strong> :
              chapitres issus de l&apos;ouvrage <em>Mathématiques MP-MP*. Tout-en-un</em>{" "}
              (Deschamps, Moulin, Warusfel et collab.), hébergés comme fichiers de
              release du dépôt GitHub du projet.
            </li>
            <li>
              <strong className="text-foreground">Physique (27 chapitres)</strong> :
              chapitres issus de l&apos;ouvrage <em>Physique. Tout-en-un MP/MP*</em>{" "}
              (Salamito, Sanz, Vandenbrouck, Tuloup), hébergés dans le dossier public
              du site.
            </li>
          </ul>
          <p className="mt-2 text-sm leading-6 text-muted">
            Aucune licence de redistribution de ces ouvrages n&apos;est reproduite
            dans le dépôt : le projet documente ce point dans ses rapports
            d&apos;audit des droits et invite les ayants droit à se manifester.
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold text-heading">Résumés de cours</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Fiches de synthèse hébergées sur le site (13 en mathématiques, 13 en
            physique). Plusieurs sont explicitement des synthèses établies
            d&apos;après des cours d&apos;enseignant (par exemple Mickaël Prost en
            mathématiques) ; les métadonnées des fichiers indiquent ces sources
            lorsque disponibles. Aucune licence explicite n&apos;est attachée aux
            fichiers.
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold text-heading">Exercices</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Recueils et entraînements hébergés sur le site, composés de contenus
            originaux du projet et d&apos;extraits d&apos;annales officielles
            reproduits avec leurs mentions dans les documents. Chaque fiche de la
            banque d&apos;exercices indique la nature du document et la présence
            éventuelle d&apos;un corrigé.
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold text-heading">Annales CCP (2000–2026)</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Les énoncés sont reliés vers les sources officielles CCINP/CCP (liens
            directs vérifiés à partir de 2014, archive officielle avant) ; les
            corrigés 2000–2024 sont des corrections secondaires non officielles
            reliées vers les pages de leurs auteurs. Seuls les corrigés originaux
            MP Library (sessions 2025–2026) sont hébergés, avec leurs avertissements
            de statut. Voir{" "}
            <Link href="/ccp-enonces-corriges" className="font-semibold text-brand hover:underline">
              CCP énoncés et corrigés
            </Link>
            .
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold text-heading">Contenus originaux du projet</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            La plateforme (code, organisation, cartographie, outils d&apos;étude) et
            les corrigés originaux identifiés comme tels sont des créations du projet
            MP Library. Leur statut de vérification scientifique est indiqué sur
            chaque document concerné.
          </p>
        </section>
      </div>
    </div>
  );
}
