export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-16" aria-busy="true" aria-live="polite">
      <div className="max-w-3xl space-y-4">
        <div className="h-5 w-40 rounded-full bg-surface-alt motion-safe:animate-pulse" />
        <div className="h-10 w-full max-w-xl rounded-xl bg-surface-alt motion-safe:animate-pulse" />
        <div className="h-4 w-full max-w-2xl rounded-lg bg-surface-alt motion-safe:animate-pulse" />
        <div className="h-4 w-full max-w-lg rounded-lg bg-surface-alt motion-safe:animate-pulse" />
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <div className="h-48 rounded-2xl border border-line bg-surface-alt/60 motion-safe:animate-pulse" />
        <div className="h-48 rounded-2xl border border-line bg-surface-alt/60 motion-safe:animate-pulse" />
      </div>
      <span className="sr-only">Chargement du contenu…</span>
    </div>
  );
}
