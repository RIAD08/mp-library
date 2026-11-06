import { SubjectLibrary } from "@/components/SubjectLibrary";
import {
  fictionLabel,
  getChaptersBySubject,
  type SubjectId,
} from "@/data/placeholders";

const copy: Record<SubjectId, { title: string; intro: string }> = {
  maths: {
    title: "Maths",
    intro:
      "Cette page montre des chapitres et des documents d'exemple pour les mathématiques. Rien ici n'est un cours, un sujet ou une correction.",
  },
  physique: {
    title: "Physique",
    intro:
      "Cette page montre des chapitres et des documents d'exemple pour la physique. Rien ici n'est un cours, un sujet ou une correction.",
  },
};

export function SubjectPage({ subject }: { subject: SubjectId }) {
  const info = copy[subject];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">
        {fictionLabel}
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-heading">
        {info.title}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{info.intro}</p>
      <p className="mt-4 max-w-2xl text-base leading-7">
        Utilisez les boutons CNC, CCINP et CCP pour afficher seulement les
        cartes d&apos;exemple de ce concours. Le bouton Tous les réaffiche.
      </p>
      <SubjectLibrary chapters={getChaptersBySubject(subject)} />
    </div>
  );
}
