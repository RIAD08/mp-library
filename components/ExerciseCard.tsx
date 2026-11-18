import type { Exercise } from "@/data/exercises";
import {
  correctionLocation,
  correctionLocationLabel,
} from "@/lib/exercise-documents";

const subjectLabel: Record<Exercise["subject"], string> = {
  maths: "Mathématiques",
  physique: "Physique (PC)",
};

function DownloadIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
      />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );
}

export function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const years =
    exercise.years && exercise.years.length > 0
      ? [...exercise.years].sort((a, b) => a - b)
      : exercise.year !== undefined
        ? [exercise.year]
        : [];
  const competitions = [
    ...new Set([exercise.competition, ...(exercise.competitions ?? [])]),
  ];
  const meta = [
    exercise.filiere,
    years.length > 0 ? years.join(", ") : null,
  ].filter(Boolean);
  const correctionPlace = correctionLocation(exercise);

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-xs transition-colors hover:border-brand/40 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand dark:bg-brand/20 dark:text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-brand dark:bg-accent" aria-hidden="true" />
          {subjectLabel[exercise.subject]}
        </span>
        <span className="inline-flex items-center rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-muted">
          {exercise.category}
        </span>
        {exercise.part !== exercise.category && (
          <span
            className="inline-flex items-center rounded-full border border-line bg-surface-alt px-2.5 py-0.5 text-[11px] font-semibold text-foreground/80"
            title="Partie du programme"
          >
            {exercise.part}
          </span>
        )}
        <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent">
          {competitions.join(" · ")}
        </span>
        {meta.map((value) => (
          <span
            key={value}
            className="inline-flex items-center rounded-full border border-line bg-surface-alt px-2.5 py-0.5 text-[11px] font-medium text-muted"
          >
            {value}
          </span>
        ))}
        {exercise.chapter && exercise.chapter !== exercise.category && (
          <span className="text-[11px] font-medium text-muted">
            {exercise.chapter}
          </span>
        )}
        {exercise.statementNote && (
          <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent">
            {exercise.statementNote}
          </span>
        )}
        {correctionPlace !== "none" && (
          <span className="inline-flex items-center rounded-full border border-dashed border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-muted">
            {correctionLocationLabel(correctionPlace)}
          </span>
        )}
      </div>

      <div>
        <h3 className="break-words text-base font-bold text-heading sm:text-lg">
          {exercise.title}
        </h3>
        {exercise.description && (
          <p className="mt-1.5 max-w-3xl text-sm leading-6 text-muted">
            {exercise.description}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={exercise.statement.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Consulter l'énoncé de ${exercise.title} (PDF, nouvel onglet)`}
            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-on-brand shadow-xs transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
          >
            <EyeIcon />
            <span>Énoncé</span>
          </a>
          <a
            href={exercise.statement.href}
            download={exercise.statement.fileName}
            aria-label={`Télécharger l'énoncé de ${exercise.title} (PDF)`}
            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
          >
            <DownloadIcon />
            <span>Télécharger</span>
          </a>
          {exercise.correction ? (
            <a
              href={exercise.correction.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Consulter le corrigé de ${exercise.title} (PDF, nouvel onglet)`}
              className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-semibold text-on-accent shadow-xs transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-accent"
            >
              <EyeIcon />
              <span>Corrigé</span>
            </a>
          ) : (
            <span className="inline-flex min-h-9 items-center rounded-lg border border-dashed border-line bg-surface-alt/60 px-3 text-xs font-medium text-muted">
              Corrigé non disponible
            </span>
          )}
        </div>
        <p className="break-all text-[11px] text-muted">
          Énoncé PDF · {exercise.statement.fileName}
        </p>
      </div>
    </article>
  );
}
