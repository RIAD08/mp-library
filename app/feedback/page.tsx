import type { Metadata } from "next";
import { FeedbackForm } from "@/components/FeedbackForm";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Votre avis sur la bibliothèque",
  description:
    "Partagez votre opinion, vos suggestions ou signalez un problème sur CPGE MP Library. Chaque retour aide à améliorer la bibliothèque des préparationnaires MP/MP*.",
  path: "/feedback",
  // Page utilitaire : accessible aux visiteurs et suivie, mais exclue de l'index.
  index: false,
});

export default function FeedbackPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Header */}
      <section className="text-center sm:text-left">
        <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent-soft px-3.5 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Votre voix compte
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
          Partagez votre avis
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Que vous souhaitiez partager une opinion, suggérer une amélioration ou
          signaler un problème, chaque retour nous aide à construire une
          meilleure bibliothèque pour les préparationnaires.
        </p>
      </section>

      {/* Form */}
      <section className="mt-10">
        <FeedbackForm />
      </section>

      {/* Commitment note */}
      <aside className="mt-10 rounded-2xl border border-line bg-notice p-5 sm:p-6 transition-colors">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 rounded-lg bg-accent/20 p-1.5 text-accent shrink-0">
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-semibold text-heading">
              Confidentialité
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Vos informations personnelles (nom, email) sont facultatives et ne
              seront jamais partagées ni utilisées à des fins commerciales.
              Votre message est uniquement destiné à améliorer CPGE MP Library.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
