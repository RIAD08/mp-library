import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { SubjectLibrary } from "@/components/SubjectLibrary";
import { chapterPath, chapterProfiles } from "@/data/chapter-profiles";
import {
  courseLabel,
  getSubjectLibraryChapters,
  type SubjectId,
} from "@/data/placeholders";
import { getLibraryCounts } from "@/data/search-index";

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
      "Cours essentiels de physique au format PDF, complétés par des résumés de cours distincts. Chaque document peut être consulté dans le navigateur ou téléchargé.",
    filters:
      "Ces cours essentiels couvrent l'intégralité du programme général. Le filtre Tous affiche les cours essentiels et les résumés de cours, présentés séparément ci-dessous.",
    fictional: false,
  },
};

export function SubjectPage({ subject }: { subject: SubjectId }) {
  const info = copy[subject];
  const counts = getLibraryCounts();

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

      {subject === "maths" && (
        <section
          aria-labelledby="maths-types-documents-titre"
          className="mt-6 rounded-2xl border border-line bg-surface p-5 sm:p-6"
        >
          <h2
            id="maths-types-documents-titre"
            className="text-lg font-bold tracking-tight text-heading"
          >
            Résumés de cours et cours essentiels
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            <strong className="text-foreground">Résumés de cours :</strong> les
            fiches de l&apos;onglet « Résumés » ci-dessous (badge « Résumé »,
            groupes Algèbre et Analyse) sont des documents de synthèse
            consultables et téléchargeables.
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            <strong className="text-foreground">Cours essentiels :</strong> les{" "}
            {counts.maths.cours} chapitres complets de Mathématiques de l&apos;onglet « Cours »
            ci-dessous forment une collection distincte des résumés ; ils ne se
            confondent pas avec ces fiches de synthèse.
          </p>
        </section>
      )}

      {subject === "physique" && (
        <section
          aria-labelledby="physique-types-documents-titre"
          className="mt-6 rounded-2xl border border-line bg-surface p-5 sm:p-6"
        >
          <h2
            id="physique-types-documents-titre"
            className="text-lg font-bold tracking-tight text-heading"
          >
            Cours essentiels et résumés de cours
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            <strong className="text-foreground">Cours essentiels :</strong> les{" "}
            {counts.physique.cours} cours complets de physique de l&apos;onglet « Cours » ci-dessous
            (badge « Cours ») restent inchangés, consultables et téléchargeables.
          </p>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            <strong className="text-foreground">Résumés de cours :</strong> des
            fiches de synthèse distinctes des cours complets, présentées dans
            l&apos;onglet « Résumés » ci-dessous (badge « Résumé »).
          </p>
        </section>
      )}

      <section
        aria-labelledby="pages-chapitres-titre"
        className="mt-6 rounded-2xl border border-line bg-surface p-5 sm:p-6"
      >
        <h2
          id="pages-chapitres-titre"
          className="text-lg font-bold tracking-tight text-heading"
        >
          Pages dédiées par chapitre
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
          Chaque chapitre dispose d&apos;une page documentant son cours
          essentiel en PDF, ses résumés associés et ses exercices du
          catalogue.
        </p>
        <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
          {chapterProfiles
            .filter((p) => p.subject === subject)
            .sort((a, b) => a.num - b.num)
            .map((profile) => (
              <li key={profile.id}>
                <Link
                  href={chapterPath(profile)}
                  className="font-semibold text-brand hover:underline"
                >
                  {String(profile.num).padStart(2, "0")} {profile.title}
                </Link>
                <span className="text-xs text-muted">
                  {" "}
                  — {profile.subjectLabel} MP/MP*
                </span>
              </li>
            ))}
        </ul>
      </section>

      <SubjectLibrary
          chapters={getSubjectLibraryChapters(subject)}
          fictional={info.fictional}
          subject={subject}
        />
    </div>
  );
}
