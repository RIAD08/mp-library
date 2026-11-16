"use client";

import { useSyncExternalStore } from "react";

import { readConsent, subscribeConsent, type ConsentValue } from "@/lib/consent";

/**
 * « unknown » : le choix n'est pas encore lisible (rendu serveur / hydratation).
 * `null` : aucun choix enregistré.
 * Sinon : choix courant.
 */
export type ConsentSnapshot = "unknown" | ConsentValue | null;

function subscribe(onStoreChange: () => void) {
  return subscribeConsent(() => onStoreChange());
}

function getSnapshot(): ConsentSnapshot {
  return readConsent();
}

function getServerSnapshot(): ConsentSnapshot {
  return "unknown";
}

/**
 * Lit le consentement stocké dans le navigateur en restant synchronisé avec
 * les changements (même onglet et autres onglets), sans `setState` dans un
 * effet. Le rendu serveur renvoie « unknown » afin d'éviter toute divergence
 * d'hydratation.
 */
export function useConsent(): ConsentSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
