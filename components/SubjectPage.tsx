import { SubjectLibrary } from "@/components/SubjectLibrary";
import {
  courseLabel,
  fictionLabel,
  getChaptersBySubject,
  type SubjectId,
} from "@/data/placeholders";

const copy: Record<
  SubjectId,
  { eyebrow: string; title: string; intro: string; filters: string; fictional: boolean }
> = {
  maths: {
    eyebrow: fictionLabel,
    title: "Maths",
    intro:
      "Cette page reste une maquette. Les chapitres et les documents sont fictifs : il n'y a aucun cours de mathématiques.",
    filters:
      "Les boutons CNC, CCINP et CCP trient seulement ces cartes d'exemple. Le bouton Tous les réaffiche.",
    fictional: true,
  },
  physique: {
    eyebrow: courseLabel,
    title: "Physique",
    intro:
      "Cette page contient 27 cours réels. Chaque carte reprend le nom du fichier d'origine et propose de le consulter ou de le télécharger.",
    filters:
      "Ces cours n'ont ni CNC, ni CCINP, ni CCP. Le bouton Tous les affiche tous. Un filtre de concours les masque.",
    fictional: false,
  },
};

export function SubjectPage({ subject }: { subject: SubjectId }) {
  const info = copy[subject];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-sm font-semibold uppercase tracking-wide text-accent">
        {info.eyebrow}
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight text-heading">
        {info.title}
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">{info.intro}</p>
      <p className="mt-4 max-w-2xl text-base leading-7">{info.filters}</p>
      <SubjectLibrary
        chapters={getChaptersBySubject(subject)}
        fictional={info.fictional}
      />
    </div>
  );
}
