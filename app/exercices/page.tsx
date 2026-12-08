import type { Metadata } from "next";
import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { ExerciseLibrary } from "@/components/ExerciseLibrary";
import {
  exerciseCompetitions,
  exercises,
  hasPublishedExercises,
  mathCategories,
  mathParts,
  physicsChapterParts,
  physicsChapterTitles,
  physicsParts,
} from "@/data/exercises";
import { assertExerciseDocuments } from "@/lib/exercise-documents.server";
import { assertExerciseSchema } from "@/lib/exercise-schema";
import { pageMetadata } from "@/lib/seo";

/**
 * Validations exécutées à la génération statique de la page :
 * une catégorie, un concours ou un chemin de PDF invalide fait échouer le build
 * avec un message nommant l'exercice concerné, au lieu de faire disparaître
 * l'exercice de l'interface.
 */
assertExerciseSchema(exercises, {
  mathCategories,
  physicsChapters: physicsChapterTitles,
  competitions: exerciseCompetitions,
  mathParts,
  physicsParts,
  physicsChapterParts,
});
assertExerciseDocuments(exercises);

export const metadata: Metadata = pageMetadata({
  title: "Exercices CPGE MP/MP* — CNC, CCINP, CCP",
  description:
    "Exercices par chapitre pour la CPGE MP/MP* : extraits CNC, CCINP et CCP classés par partie, catégorie, concours et année. Les annales complètes par session sont dans CCP énoncés et corrigés.",
  path: "/exercices",
  // La page devient indexable dès qu'un exercice réel est publié ; elle reste
  // sinon accessible et suivie, mais hors index pour éviter une page vide.
  index: hasPublishedExercises,
});

export default function ExercicesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: "Exercices", path: "/exercices" },
        ]}
      />

      {/* Breadcrumb */}
      <nav aria-label="Fil d'Ariane" className="mb-4">
        <ol className="flex items-center gap-2 text-xs text-muted">
          <li>
            <Link href="/" className="hover:text-brand transition-colors">
              Accueil
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-foreground" aria-current="page">
            Exercices
          </li>
        </ol>
      </nav>

      {/* Header section */}
      <div className="border-b border-line pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Banque d&apos;exercices
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          Exercices
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted">
          Exercices par chapitre : extraits classés par matière, partie,
          catégorie, concours et année. Chaque fiche indique clairement si un
          corrigé réel est disponible. Les sujets complets de concours
          (annales CCP par session) sont dans{" "}
          <Link href="/ccp-enonces-corriges" className="font-semibold text-brand hover:underline">
            CCP énoncés et corrigés
          </Link>
          .
        </p>
      </div>

      <aside className="mt-6 rounded-xl border border-line bg-notice p-4">
        <p className="text-sm leading-6 text-muted">
          <strong className="font-semibold text-foreground">
            Transparence sur le contenu :
          </strong>{" "}
          seuls des énoncés et corrigés réellement disponibles sont publiés.
          Aucun exercice fictif n&apos;est affiché et aucun corrigé n&apos;est
          annoncé sans fichier correspondant. Chaque fiche correspond à un PDF
          réel, qui peut regrouper plusieurs exercices : le nombre d&apos;exercices
          contenu dans chaque document est indiqué dans sa description.
        </p>
      </aside>

      <section id="exercices-par-chapitre" aria-labelledby="exercices-par-chapitre-titre" className="mt-10 scroll-mt-24">
        <h2 id="exercices-par-chapitre-titre" className="text-2xl font-bold tracking-tight text-heading">
          Exercices par chapitre
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
          Extraits et entraînements de type concours, à travailler par
          chapitre ou par thème. Les annales complètes par session sont dans
          CCP énoncés et corrigés.
        </p>
      </section>

      <ExerciseLibrary items={exercises} />
    </div>
  );
}
