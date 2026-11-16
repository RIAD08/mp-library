/**
 * Configuration Google Analytics 4 (GA4).
 *
 * L'identifiant de mesure est fourni exclusivement par la variable
 * d'environnement publique `NEXT_PUBLIC_GA_MEASUREMENT_ID` (voir `.env.local`
 * en développement et les variables d'environnement du projet Vercel
 * `riad08/mp-library` en production). Il n'est jamais écrit en dur dans le code.
 *
 * Un identifiant de mesure GA4 commence par « G- ». Un identifiant de conteneur
 * Google Tag Manager commence par « GTM- » et ne doit jamais être utilisé ici :
 * GTM et gtag.js installés ensemble provoqueraient un double comptage.
 */

export const GA_MEASUREMENT_ID_ENV = "NEXT_PUBLIC_GA_MEASUREMENT_ID";

/**
 * Format attendu : « G- » suivi d'au moins 6 caractères alphanumériques
 * majuscules (les identifiants réels en comportent une dizaine).
 */
const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{6,}$/;

/** Vrai si la valeur est un identifiant de mesure GA4 plausible. */
export function isValidMeasurementId(
  value: string | null | undefined,
): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!MEASUREMENT_ID_PATTERN.test(trimmed)) return false;
  // Garde-fou explicite : un conteneur GTM n'est jamais un ID de mesure.
  return !trimmed.startsWith("GTM-");
}

const rawMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

/**
 * Identifiant de mesure validé, ou `null` si la variable est absente ou
 * malformée. Dans ce cas, aucun script Analytics, aucune bannière et aucun
 * événement ne sont produits : le site reste strictement inchangé.
 */
export const GA_MEASUREMENT_ID: string | null = isValidMeasurementId(
  rawMeasurementId,
)
  ? rawMeasurementId.trim()
  : null;

/** Analytics configuré au build (variable présente et valide). */
export const isAnalyticsEnabled = GA_MEASUREMENT_ID !== null;

/** URL officielle du script gtag.js pour un identifiant donné. */
export function buildGtagSrc(measurementId: string) {
  return `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
    measurementId,
  )}`;
}

/**
 * Nom de la propriété `window` qui coupe tout envoi de données pour un
 * identifiant donné (mécanisme officiel de gtag.js). Utilisé lors d'un retrait
 * de consentement : le script déjà chargé cesse alors d'émettre des événements,
 * sans qu'un rechargement de page soit nécessaire.
 */
export function gaDisableKey(measurementId: string) {
  return `ga-disable-${measurementId}`;
}

/**
 * Amorce du Consent Mode v2, exécutée dans le `<head>` avant tout chargement de
 * gtag.js. Ce script ne contacte aucun serveur et ne dépose aucun cookie : il
 * déclare uniquement les consentements par défaut à « refusé ».
 */export const ANALYTICS_CONSENT_BOOTSTRAP_SCRIPT = [
  "window.dataLayer=window.dataLayer||[];",
  "function gtag(){dataLayer.push(arguments);}",
  "window.gtag=window.gtag||gtag;",
  'gtag("consent","default",{',
  'ad_storage:"denied",',
  'ad_user_data:"denied",',
  'ad_personalization:"denied",',
  'analytics_storage:"denied",',
  "wait_for_update:500",
  "});",
  'gtag("js",new Date());',
].join("");
