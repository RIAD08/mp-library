"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect } from "react";

import {
  GA_MEASUREMENT_ID,
  buildGtagSrc,
  gaDisableKey,
  isAnalyticsEnabled,
} from "@/lib/analytics";
import { clearAnalyticsCookies } from "@/lib/consent";
import { useConsent } from "@/lib/use-consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * État partagé au niveau du module : il survit aux remontages de composants
 * (StrictMode en développement) et garantit qu'une même page n'est comptée
 * qu'une fois par chargement.
 */
let configSent = false;
let lastPageViewPath: string | null = null;

/**
 * Coupe ou rétablit l'envoi de données pour l'identifiant configuré. gtag.js
 * lit la propriété `ga-disable-<id>` : à `true`, plus rien n'est émis, même
 * après un retrait de consentement sans rechargement de page.
 */
function setCollectionDisabled(disabled: boolean) {
  if (!GA_MEASUREMENT_ID) return;

  const target = window as unknown as Record<string, unknown>;
  if (disabled) {
    target[gaDisableKey(GA_MEASUREMENT_ID)] = true;
  } else {
    delete target[gaDisableKey(GA_MEASUREMENT_ID)];
  }
}

/**
 * Charge gtag.js uniquement après consentement explicite, puis envoie un seul
 * `page_view` par navigation (y compris les navigations côté client de
 * l'App Router).
 *
 * `send_page_view: false` désactive le page_view automatique de la
 * configuration : le seul page_view envoyé est celui produit ci-dessous.
 * Aucun autre composant n'envoie d'événement page_view sur le site.
 */
export function GoogleAnalytics() {
  const pathname = usePathname();
  const consent = useConsent();

  useEffect(() => {
    if (consent === "unknown") return;
    if (!isAnalyticsEnabled || !GA_MEASUREMENT_ID || !window.gtag) return;

    if (consent !== "granted") {
      // Retrait du consentement après un accord : on refuse le stockage, on
      // coupe l'envoi de données et on supprime les cookies de mesure.
      if (consent === "denied" && configSent) {
        window.gtag("consent", "update", { analytics_storage: "denied" });
        setCollectionDisabled(true);
        clearAnalyticsCookies();
        configSent = false;
        lastPageViewPath = null;
      }
      return;
    }

    if (!configSent) {
      setCollectionDisabled(false);
      window.gtag("consent", "update", { analytics_storage: "granted" });
      window.gtag("config", GA_MEASUREMENT_ID, { send_page_view: false });
      configSent = true;
    }

    if (lastPageViewPath === pathname) return;

    window.gtag("event", "page_view", {
      page_location: window.location.href,
      page_title: document.title,
    });
    lastPageViewPath = pathname;
  }, [consent, pathname]);

  if (!isAnalyticsEnabled || !GA_MEASUREMENT_ID || consent !== "granted") {
    return null;
  }

  return (
    <Script
      id="ga4-gtag"
      src={buildGtagSrc(GA_MEASUREMENT_ID)}
      strategy="afterInteractive"
    />
  );
}
