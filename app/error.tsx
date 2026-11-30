"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app-error]", error instanceof Error ? error.name : "error");
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <div
        className="rounded-2xl border border-line bg-surface p-8 text-center shadow-xs sm:p-10"
        role="alert"
        aria-live="assertive"
      >
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Erreur</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          Un problème est survenu
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted sm:text-base">
          La page n&apos;a pas pu être affichée correctement. Vous pouvez réessayer ou revenir à l&apos;accueil.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-on-brand transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
          >
            Réessayer
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface-alt px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-brand"
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
