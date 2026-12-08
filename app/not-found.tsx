import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="rounded-2xl border border-line bg-surface p-8 text-center shadow-xs sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Erreur 404</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          Page introuvable
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted sm:text-base">
          La page que vous cherchez n&apos;existe pas, a été déplacée, ou l&apos;adresse saisie est incorrecte.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-on-brand transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
          >
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/maths"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface-alt px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-brand"
          >
            Mathématiques
          </Link>
          <Link
            href="/physique"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface-alt px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-brand"
          >
            Physique
          </Link>
        </div>
      </div>
    </div>
  );
}
