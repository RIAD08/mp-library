import Link from "next/link";
import { contests, courseLabel, fictionLabel } from "@/data/placeholders";

const subjects = [
  {
    href: "/maths" as const,
    title: "Maths",
    label: fictionLabel,
    text: "Ouvrir la maquette. Les cartes de mathématiques sont fictives.",
  },
  {
    href: "/physique" as const,
    title: "Physique",
    label: courseLabel,
    text: "Ouvrir les 27 cours réels et leurs liens de consultation.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">
        CPGE Maroc · filière MP
      </p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-heading sm:text-5xl sm:leading-tight">
        Une bibliothèque pour les étudiants de MP
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        La page Physique contient des cours réels. La page Maths reste une
        maquette, avec des cartes fictives et des filtres de démonstration.
      </p>

      <aside className="mt-8 rounded-2xl border border-accent/40 bg-notice p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-heading">
          Cours réels et exemples fictifs
        </h2>
        <p className="mt-2 max-w-2xl leading-7">
          Les 27 cours de Physique portent le nom de leur fichier d&apos;origine.
          Ils ne sont ni CNC, ni CCINP, ni CCP. En Maths, aucune carte n&apos;est
          un cours, un sujet ou une correction.
        </p>
      </aside>

      <section aria-labelledby="matieres-titre" className="mt-12">
        <h2
          id="matieres-titre"
          className="text-2xl font-semibold text-heading"
        >
          Choisir une matière
        </h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {subjects.map((subject) => (
            <li key={subject.href}>
              <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                  {subject.label}
                </p>
                <h3 className="mt-2 text-2xl font-semibold">{subject.title}</h3>
                <p className="mt-2 flex-1 leading-7 text-muted">{subject.text}</p>
                <Link
                  href={subject.href}
                  className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-4 font-semibold text-on-brand hover:bg-brand-strong"
                >
                  Voir {subject.title}
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="filtres-titre" className="mt-12">
        <h2
          id="filtres-titre"
          className="text-2xl font-semibold text-heading"
        >
          Filtres de la maquette Maths
        </h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {contests.map((contest) => (
            <li
              key={contest}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <h3 className="text-xl font-semibold">{contest}</h3>
              <p className="mt-2 leading-7 text-muted">
                Utilisé seulement pour trier les cartes fictives de Maths.
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="utilisation-titre" className="mt-12">
        <h2
          id="utilisation-titre"
          className="text-2xl font-semibold text-heading"
        >
          Comment utiliser le site
        </h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {[
            "Ouvrez Physique pour les cours, ou Maths pour la maquette.",
            "Sur Physique, laissez Tous pour voir les 27 cours.",
            "Consultez ou téléchargez le PDF depuis sa carte.",
          ].map((step, index) => (
            <li
              key={step}
              className="rounded-2xl border border-line bg-surface p-5 leading-7"
            >
              <span className="font-semibold text-heading">{index + 1}.</span>{" "}
              {step}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
