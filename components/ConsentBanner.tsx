"use client";

import { useEffect, useRef, useState } from "react";

import { isAnalyticsEnabled } from "@/lib/analytics";
import {
  CONSENT_OPEN_EVENT,
  writeConsent,
  type ConsentValue,
} from "@/lib/consent";
import { SITE_NAME } from "@/lib/seo";
import { useConsent } from "@/lib/use-consent";

/**
 * Bannière de consentement réellement fonctionnelle.
 *
 * - Elle n'apparaît que si un identifiant GA4 valide est configuré.
 * - Aucun choix n'est pré-coché : sans action de l'utilisateur, rien n'est
 *   mesuré (le script gtag.js n'est même pas chargé).
 * - Le choix est conservé dans le navigateur et peut être modifié à tout
 *   moment via le bouton « Cookies » du pied de page.
 */
export function ConsentBanner() {
  const consent = useConsent();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOpen = () => setSettingsOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
  }, []);

  // Ouverte d'office tant qu'aucun choix n'est enregistré, ou sur demande
  // explicite via le bouton « Cookies ».
  const open = settingsOpen || consent === null;

  // Le focus va au panneau, jamais à l'un des deux boutons : cela évite
  // d'orienter le choix de l'utilisateur.
  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Échap ferme la bannière uniquement lorsqu'un choix existe déjà : on ne
  // peut pas la faire disparaître sans avoir décidé.
  useEffect(() => {
    if (!open || consent === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSettingsOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, consent]);

  if (!isAnalyticsEnabled || consent === "unknown" || !open) return null;

  function choose(value: ConsentValue) {
    setSettingsOpen(false);
    writeConsent(value);
    document
      .querySelector<HTMLButtonElement>("[data-consent-settings]")
      ?.focus({ preventScroll: true });
  }

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-titre"
      aria-describedby="consent-description"
      className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative mx-auto w-full max-w-3xl rounded-2xl border border-line bg-surface p-4 shadow-lg outline-none sm:p-5"
      >
        {consent !== null && (
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            aria-label="Fermer la bannière de mesure d’audience"
            className="absolute right-2 top-2 inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-alt hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        <h2
          id="consent-titre"
          className="text-base font-semibold tracking-tight text-heading"
        >
          Mesure d’audience
        </h2>

        <p
          id="consent-description"
          className="mt-1.5 max-w-2xl pr-8 text-sm leading-6 text-muted"
        >
          {SITE_NAME} utilise Google Analytics pour compter les visites et
          savoir quelles pages et quels PDF sont consultés. Aucun cookie de
          mesure n’est déposé et aucun événement n’est envoyé à Google avant
          votre accord. Aucune donnée saisie dans le formulaire de feedback
          n’est transmise. Refuser ne limite pas l’accès aux documents.
        </p>

        <details className="mt-2 max-w-2xl text-xs leading-5 text-muted">
          <summary className="cursor-pointer font-semibold text-foreground marker:text-accent">
            En savoir plus
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              Données mesurées : pages consultées, source de trafic, type
              d’appareil, langue du navigateur et clics sur les fichiers PDF.
            </li>
            <li>
              Finalité : statistiques d’usage pour améliorer la bibliothèque.
              Aucune publicité personnalisée ni profilage publicitaire.
            </li>
            <li>
              Votre choix est conservé dans ce navigateur jusqu’à modification,
              via le bouton « Cookies » en bas de page.
            </li>
          </ul>
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block font-medium text-accent underline underline-offset-2 hover:text-brand"
          >
            Politique de confidentialité de Google
          </a>
        </details>

        {consent !== null && (
          <p className="mt-3 text-xs font-medium text-muted">
            Choix actuel :{" "}
            {consent === "granted" ? "mesure activée" : "mesure désactivée"}.
          </p>
        )}

        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-surface-alt focus-visible:outline-2 focus-visible:outline-brand"
          >
            Refuser
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-on-brand shadow-xs transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-brand"
          >
            Accepter
          </button>
        </div>
      </div>
    </aside>
  );
}
