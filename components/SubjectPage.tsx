import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { SubjectLibrary } from "@/components/SubjectLibrary";
import { physiqueCourses } from "@/data/physique-courses";
import {
  courseLabel,
  getChaptersBySubject,
  type SubjectId,
} from "@/data/placeholders";

const physiqueCourseCount = physiqueCourses.length;

const copy: Record<
  SubjectId,
  { eyebrow: string; title: string; intro: string; filters: string; fictional: boolean }
> = {
  maths: {
    eyebrow: "Fiches & résumés",
    title: "Mathématiques",
    intro:
      "Les documents de Mathématiques sont organisés en deux catégories : Algèbre et Analyse. Chaque fiche de révision peut être consultée dans le navigateur ou téléchargée.",
    filters:
      "Les boutons Algèbre et Analyse filtrent par catégorie. Utilisez la recherche pour retrouver rapidement une fiche ou un chapitre.",
    fictional: false,
  },
  physique: {
    eyebrow: courseLabel,
    title: "Physique",
    intro:
      `${physiqueCourseCount} cours de physique au format PDF. Chaque document peut être consulté dans le navigateur ou téléchargé.`,
    filters:
      `Ces cours couvrent l'intégralité du programme général. Utilisez la recherche pour retrouver rapidement un chapitre parmi les ${physiqueCourseCount} cours disponibles.`,
    fictional: false,
  },
};

export function SubjectPage({ subject }: { subject: SubjectId }) {
  const info = copy[subject];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <BreadcrumbJsonLd
        items={[
          { name: "Accueil", path: "/" },
          { name: info.title, path: `/${subject}` },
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
            {info.title}
          </li>
        </ol>
      </nav>

      {/* Header section */}
      <div className="border-b border-line pb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {info.eyebrow}
        </div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          {info.title}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted">{info.intro}</p>
        <p className="mt-2 text-xs text-muted/80">{info.filters}</p>
      </div>

      <SubjectLibrary
          chapters={getChaptersBySubject(subject)}
          fictional={info.fictional}
          subject={subject}
        />
    </div>
  );
}
