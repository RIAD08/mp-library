"use client";

import { useEffect } from "react";

import { ACCENT_STORAGE_KEY, applyStoredAccent } from "@/lib/appearance";

/**
 * Applique l'accent personnalisé stocké au chargement, le réapplique
 * à chaque changement de thème résolu, et suit les changements
 * d'accent depuis d'autres onglets. Aucun rendu visuel propre.
 */
export function AppearanceBootstrap() {
  useEffect(() => {
    applyStoredAccent();
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.attributeName === "data-theme") applyStoredAccent();
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const onStorage = (event: StorageEvent) => {
      if (event.key === ACCENT_STORAGE_KEY) applyStoredAccent();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      observer.disconnect();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return null;
}
