/**
 * État de consentement pour la mesure d'audience.
 *
 * Le choix est stocké dans le navigateur (localStorage) et partagé entre les
 * composants via un événement personnalisé, sans dépendance externe.
 * Aucun consentement n'est accordé par défaut.
 */

export const CONSENT_STORAGE_KEY = "mp-library-consent-v1";
export const CONSENT_CHANGED_EVENT = "mp-library:consent-changed";
export const CONSENT_OPEN_EVENT = "mp-library:consent-open";

export type ConsentValue = "granted" | "denied";

type StoredConsent = {
  value: ConsentValue;
  version: 1;
  updatedAt: string;
};

export function isConsentValue(value: unknown): value is ConsentValue {
  return value === "granted" || value === "denied";
}

/**
 * Lit une valeur stockée. Tolère une entrée absente, corrompue, d'une ancienne
 * version ou d'un format inattendu : dans tous ces cas, `null` est renvoyé et
 * la bannière est de nouveau présentée.
 */
export function parseStoredConsent(raw: string | null): ConsentValue | null {
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      "value" in parsed &&
      isConsentValue((parsed as { value: unknown }).value)
    ) {
      return (parsed as { value: ConsentValue }).value;
    }
  } catch {
    // Ancien format éventuel : une simple chaîne « granted » / « denied ».
    if (isConsentValue(raw)) return raw;
  }

  return null;
}

/** Choix enregistré, ou `null` si l'utilisateur n'a pas encore décidé. */
export function readConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;

  try {
    return parseStoredConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    // localStorage indisponible (navigation privée stricte, quota, etc.).
    return null;
  }
}

/** Enregistre le choix et notifie les composants abonnés. */
export function writeConsent(value: ConsentValue): void {
  if (typeof window === "undefined") return;

  const payload: StoredConsent = {
    value,
    version: 1,
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Le choix reste appliqué pour la session en cours même sans stockage.
  }

  window.dispatchEvent(
    new CustomEvent<ConsentValue>(CONSENT_CHANGED_EVENT, { detail: value }),
  );
}

/**
 * Abonne un composant aux changements de consentement (même onglet et autres
 * onglets). Renvoie la fonction de désabonnement.
 */
export function subscribeConsent(
  listener: (value: ConsentValue | null) => void,
): () => void {
  if (typeof window === "undefined") return () => {};

  const onCustom = (event: Event) => {
    const detail = (event as CustomEvent<unknown>).detail;
    if (isConsentValue(detail)) listener(detail);
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== CONSENT_STORAGE_KEY) return;
    listener(parseStoredConsent(event.newValue));
  };

  window.addEventListener(CONSENT_CHANGED_EVENT, onCustom);
  window.addEventListener("storage", onStorage);

  return () => {
    window.removeEventListener(CONSENT_CHANGED_EVENT, onCustom);
    window.removeEventListener("storage", onStorage);
  };
}

/** Rouvre la bannière pour modifier un choix déjà exprimé. */
export function openConsentBanner(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

/**
 * Supprime les cookies de mesure GA4 (`_ga`, `_ga_*`) lors d'un retrait du
 * consentement. Les cookies HttpOnly éventuels ne sont pas accessibles ici.
 */
export function clearAnalyticsCookies(): void {
  if (typeof document === "undefined" || !document.cookie) return;

  const names = document.cookie
    .split(";")
    .map((cookie) => cookie.split("=")[0]?.trim())
    .filter((name): name is string => Boolean(name));

  const hostname = window.location.hostname;

  for (const name of names) {
    if (name !== "_ga" && !name.startsWith("_ga_")) continue;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${hostname}`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${hostname}`;
  }
}
