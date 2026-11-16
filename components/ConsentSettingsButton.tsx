"use client";

import { isAnalyticsEnabled } from "@/lib/analytics";
import { openConsentBanner } from "@/lib/consent";

/**
 * Permet de modifier un choix de consentement déjà exprimé.
 * Rendu uniquement si Analytics est configuré sur le build.
 */
export function ConsentSettingsButton() {
  if (!isAnalyticsEnabled) return null;

  return (
    <button
      type="button"
      data-consent-settings
      onClick={openConsentBanner}
      className="rounded transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      Cookies
    </button>
  );
}
